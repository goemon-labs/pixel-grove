window.pixelBatch("2591-8bit",[
function(){
const goldtiara_8bit = (() => {
  // 黄金のティアラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    m: "#5b668c", s: "#c3cde6", a: "#e6ecf7", w: "#fffefb",
    t: "#0f7291", b: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff"
  };

  const tiara = [
    "........waw.......",
    "........smm.......",
    ".......ccggj......",
    "......cygyggj.....",
    ".....cyggngggj....",
    ".....cggblngggj...",
    ".wa..aggenngaa.wa.",
    ".sm.asgtnnntsa.sm.",
    ".gj.smgtttttsm.gj.",
    "gyyjffggbtbggfjgyj",
    "gggggggggggffggggj",
    ".uuugggggggjjjjjj.",
    "...uuuuuuuuuuuo..."
  ];

  const pts = [[2, 6], [9, 6], [16, 6], [9, 0]];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const ox = 2, oy = 5;

    for (let j = 0; j < tiara.length; j++) {
      const row = tiara[j];
      const topShift = j < 5 && tilt > 0.55 ? 1 : j < 5 && tilt < -0.55 ? -1 : 0;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i + topShift, oy + j, row[i]);
      }
    }

    // 水色宝石と真珠・金のアーチが順に輝く
    const topShift = tilt > 0.55 ? 1 : tilt < -0.55 ? -1 : 0;
    pts.forEach(([sx, sy], i) => {
      const k = (t - i * 10 + 48) % 48;
      if (k < 9) {
        const px = ox + sx + (sy < 5 ? topShift : 0);
        const py = oy + sy;
        dot(px, py, "w");
        if (k >= 2 && k <= 6) {
          const glow = i === 1 ? "e" : "c";
          if (px - 1 >= 1) dot(px - 1, py, glow);
          if (px + 1 <= 20) dot(px + 1, py, glow);
          if (py - 1 >= 1) dot(px, py - 1, glow);
          if (py + 1 <= 20) dot(px, py + 1, glow);
        }
      }
    });
    return canvas;
  };
})();
return goldtiara_8bit;
},
function(){
const royalcrown_8bit = (() => {
  // 宝石の王冠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    p: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d",
    q: "#1d3880", B: "#2661bf", b: "#389cf0", n: "#85daff", e: "#d4f5ff",
    k: "#241c38", m: "#8996ba", s: "#c3cde6", a: "#e6ecf7", w: "#fffefb"
  };

  const crown = [
    "........gg........",
    ".......yggj.......",
    "......ygyyjj......",
    "...yygggyyggfjj...",
    "..yPPRggyygRPfjj..",
    ".yPPRRRgygRRRrjjj.",
    ".yPRRRRgygRRRrrjj.",
    ".yRRRRRgygRRRrrpj.",
    ".yRRRrrgygRRRrrpj.",
    ".yrrrrrgygrrrpppj.",
    ".cyyyyyygggggfffj.",
    ".gguugggguuggguuj.",
    ".ggeneugrPrugenuj.",
    ".gjbBBufRPrujBBuj.",
    "wwwwwwwwwwwwwwwwww",
    "aaakaaakaaakaaakss",
    ".ssssssssssssssss."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, rel, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - rel)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const dy = Math.round(Math.sin(t * Math.PI / 24) * 0.85);
    const ox = 2, oy = 3 + dy;

    for (let j = 0; j < crown.length; j++) {
      const row = crown[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 中央の赤宝石と両脇の青宝石が交互にきらめく
    const k = t % 24;
    if (k < 10) {
      const p = pulse(k, 0, 4, 5, 10);
      dot(ox + 9, oy + 12, "w");
      if (p > 0.5) {
        dot(ox + 8, oy + 12, "w"); dot(ox + 10, oy + 12, "w");
        dot(ox + 9, oy + 11, "w"); dot(ox + 9, oy + 13, "w");
      }
    } else if (k >= 12 && k < 22) {
      dot(ox + 4, oy + 12, "w");
      dot(ox + 14, oy + 12, "w");
      if (k >= 15 && k < 19) {
        dot(ox + 4, oy + 11, "e");
        dot(ox + 14, oy + 11, "e");
      }
    }
    if (t >= 34 && t < 44) dot(ox + 8, oy, "c");
    return canvas;
  };
})();
return royalcrown_8bit;
},
function(){
const pearlearring_8bit = (() => {
  // 真珠のイヤリング　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#ad531d", o: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    d: "#8a86a8", m: "#c3bfd6", a: "#e8e5ef", w: "#fffefb", p: "#ffe0eb", e: "#e0ffff"
  };

  const hoop = [
    ".yygg.",
    "yg..gf",
    "yf..fo",
    "gf..ou",
    ".ggou."
  ];

  const pearl = [
    "...ggf...",
    "..yggfo..",
    ".wwaaam..",
    "wwaaammd.",
    "waaaammmd",
    "waaammmmd",
    "aaammmmpd",
    "aammmpddd",
    ".mmmmpdd.",
    "..mmpdd..",
    "...ddd..."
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
    const pdx = sway > 0.5 ? 1 : sway < -0.5 ? -1 : 0;

    paint(hoop, 8, 3);
    paint(pearl, 6 + pdx, 8);

    const lx = 9 + pdx + Math.round(sway * 1.4);
    const ly = 12;
    ctx.fillStyle = palette.w;
    ctx.fillRect(lx, ly, 1, 1);
    ctx.fillStyle = palette.e;
    ctx.fillRect(lx + 1, ly, 1, 1);

    if (t >= 8 && t < 18) {
      const sx = 8 + pdx, sy = 11;
      ctx.fillStyle = palette.w;
      ctx.fillRect(sx, sy, 1, 1);
      if (t >= 11 && t < 15) {
        ctx.fillRect(sx - 1, sy, 1, 1);
        ctx.fillRect(sx + 1, sy, 1, 1);
        ctx.fillRect(sx, sy - 1, 1, 1);
        ctx.fillRect(sx, sy + 1, 1, 1);
      }
    }
    return canvas;
  };
})();
return pearlearring_8bit;
},
function(){
const crystalbrooch_8bit = (() => {
  // 水晶のブローチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", w: "#fffefb",
    q: "#0a435c", t: "#0f7291", c: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff"
  };

  const brooch = [
    "......wg......",
    ".....wgbs.....",
    "...g.mggm.g...",
    "..gbskwwkbsm..",
    "..msbeellbsm..",
    ".wgseelllcbsm.",
    ".gbeelwwlnbmk.",
    "wgbeellllncsmk",
    ".gbeellllncsm.",
    "wgbellnllncsmk",
    ".gbslnnllncsm.",
    ".mbscnnccctmk.",
    "..msbcccttbm..",
    "..sbmkbssmbs..",
    "...m.mbbk.m...",
    ".....gbbk.....",
    "......ss......"
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 4, oy = 2;
    const pos = 3 + ((t * 0.56) % 24);

    for (let j = 0; j < brooch.length; j++) {
      const row = brooch[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const d = Math.abs((i + j * 0.72) - pos);
        if (ch !== "k" && ch !== "m" && d < 1.2) {
          ch = d < 0.55 ? "w" : "e";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    if (t >= 12 && t < 24) {
      const sx = ox + 7, sy = oy + 1;
      dot(sx, sy, "w");
      if (t >= 15 && t < 21) {
        dot(sx - 1, sy, "e"); dot(sx + 1, sy, "e");
        dot(sx, sy - 1, "e"); dot(sx, sy + 1, "e");
      }
    }
    return canvas;
  };
})();
return crystalbrooch_8bit;
},
function(){
const arcanewatch_8bit = (() => {
  // 懐中時計型魔具　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4f2419", u: "#7a3b22", o: "#a85a2d", j: "#d68846", f: "#f79f2a",
    g: "#ffc523", y: "#ffed76", c: "#fffbd0", p: "#f5be76",
    d: "#161730", m: "#22284f", B: "#389cf0", t: "#18a9c9", n: "#38dcf5", l: "#99f4ff", e: "#e0ffff", w: "#fffefb"
  };

  // 上に開いた真鍮の蓋と、くっきり分かれた文字盤
  const watch = [
    "...ccyyyygg...",
    "..cyyjjjjffo..",
    ".cyjjjjoooouu.",
    ".cyjjoooouuuu.",
    "..ggjooouuuu..",
    "...gggjjjoo...",
    "....ukfffu....",
    "..ppccggccoo..",
    ".ppcdddddddoo.",
    "ppcdmmmmmmmdoo",
    "pcdmmdmmmmdmdo",
    "pcdmmmmmmmmdmo",
    "pcdmmmmmmmmdmo",
    "pcdmmmmmmmmdmo",
    "pcdmmmmmmmmdmo",
    "pcdmmdmmmmdmdo",
    "ppcdmmmmmmmdoo",
    ".ppoddddddooo.",
    "..oooffffjuu..",
    "...oouuuukk..."
  ];

  // 青い魔法陣の円環
  const ringPts = [
    [5, 10], [6, 10], [7, 10], [8, 10],
    [10, 11], [10, 12], [10, 13], [10, 14],
    [8, 15], [7, 15], [6, 15], [5, 15],
    [3, 14], [3, 13], [3, 12], [3, 11]
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ox = 5, oy = 2;

    for (let j = 0; j < watch.length; j++) {
      const row = watch[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 規則正しく脈打つ青い魔法陣
    const glow = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
    const rc = glow > 0.55 ? "l" : "t";
    ringPts.forEach(([rx, ry], i) => {
      dot(ox + rx, oy + ry, (i + Math.floor(t / 3)) % 4 === 0 ? "e" : rc);
    });

    // 回転する細い金の針
    const cx = ox + 7, cy = oy + 12;
    const mAng = -Math.PI / 2 + t * (Math.PI * 2 / 48);
    const hAng = -Math.PI / 6 + t * (Math.PI * 2 / 48) * 0.25;
    for (let s = 1; s <= 3; s++) {
      dot(cx + Math.cos(mAng) * s, cy + Math.sin(mAng) * s, s === 3 ? "c" : "y");
    }
    for (let s = 1; s <= 2; s++) {
      dot(cx + Math.cos(hAng) * s, cy + Math.sin(hAng) * s, "g");
    }
    dot(cx, cy, "w");
    return canvas;
  };
})();
return arcanewatch_8bit;
},
function(){
const guildbadge_8bit = (() => {
  // 冒険者バッジ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76",
    r: "#f33743", P: "#ffc7c2",
    q: "#121d4a", d: "#1d3880", B: "#2661bf", b: "#389cf0", c: "#85daff",
    m: "#505478", s: "#abc4e5", w: "#fffefb"
  };

  // くっきり交差する銀剣と赤い星
  const badge = [
    "cyyyyyggggfffjj",
    "ybbbbbbRbbbbBBo",
    "ybbbbbRPRbbbBBo",
    "ybbbbbRRRbbbBBo",
    "ybwbbbbRbbbbwBo",
    "ybbwbbbbbbbwBBo",
    "ybbbwBBBBBwbBBo",
    "gBBBBwBBBwBBBBo",
    "gBBBBBwBwBBBBBj",
    "gBBBBBBwBBBBBBj",
    ".gBBBwBdwBBBBj.",
    ".gBsfBdddBfsBj.",
    "..ggoBdddBogj..",
    "...gooBBBoou...",
    "....gjuuuuj....",
    ".....juuuj.....",
    "......uuu......"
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
    const ox = 3 + dx, oy = 3;
    const pos = Math.abs(tilt) < 0.6 ? 2 + ((t * 0.56) % 24) : -99;

    for (let j = 0; j < badge.length; j++) {
      const row = badge[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        const d = Math.abs((i + j * 0.72) - pos);
        if ((ch === "b" || ch === "B" || ch === "s" || ch === "w") && d < 0.95) ch = "w";
        dot(ox + i, oy + j, ch);
      }
    }

    // 交差剣の峰を1px青銀で補強して立体感を出す
    dot(ox + 3, oy + 5, "s"); dot(ox + 11, oy + 5, "s");
    dot(ox + 4, oy + 6, "s"); dot(ox + 10, oy + 6, "s");
    dot(ox + 5, oy + 7, "s"); dot(ox + 9, oy + 7, "s");
    dot(ox + 6, oy + 8, "s"); dot(ox + 8, oy + 8, "s");

    if (t >= 18 && t < 28) {
      const sx = ox + 7, sy = oy + 2;
      dot(sx, sy, "w");
      if (t >= 20 && t < 26) {
        dot(sx - 1, sy, "P"); dot(sx + 1, sy, "P");
        dot(sx, sy - 1, "P"); dot(sx, sy + 1, "P");
      }
    }
    return canvas;
  };
})();
return guildbadge_8bit;
},
function(){
const goldbracelet_8bit = (() => {
  // 黄金の腕輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    u: "#883b20", o: "#ad531d", j: "#d97a12", f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0",
    k: "#4d0f24", r: "#f33743", P: "#ffc7c2", w: "#fffefb"
  };

  const cuff = [
    "......ffjjjjoo....",
    "....ffffjjjjjoo...",
    "...fffjjuuuuujjo..",
    "..ffjju......ooju.",
    ".ggfju........ojgf",
    ".ggju.......fjogfg",
    "ggfj.....ffygjygfg",
    "ggfo...ffygjrPygfg",
    "ggjo.fygjygjrkggfg",
    ".ggfygjygjygfjgfjo",
    ".fygjygjygfjgfju..",
    "..ygjygfjgfjuoo...",
    "...jjgfjuooo......",
    "....oooo.........."
  ];

  const pts = [[3, 9], [6, 9], [9, 8], [12, 7], [15, 6]];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const tilt = Math.sin(t * Math.PI / 24);
    const dy = tilt > 0.65 ? -1 : tilt < -0.65 ? 1 : 0;
    const ox = 2, oy = 4 + dy;

    for (let j = 0; j < cuff.length; j++) {
      const row = cuff[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(ox + i, oy + j, row[i]);
      }
    }

    // 縄目の山と赤い石が順に光る
    pts.forEach(([sx, sy], i) => {
      const k = (t - i * 8 + 48) % 48;
      if (k < 8) {
        dot(ox + sx, oy + sy, i === 2 ? "w" : "c");
        if (k >= 2 && k <= 5) {
          dot(ox + sx - 1, oy + sy, "c");
          dot(ox + sx + 1, oy + sy, "c");
        }
      }
    });
    return canvas;
  };
})();
return goldbracelet_8bit;
},
function(){
const anklet_8bit = (() => {
  // 鈴のアンクレット　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#35314e", m: "#505478", s: "#788eb7", b: "#abc4e5", g: "#daeefe", a: "#daeefe", w: "#fffefb"
  };

  // 途切れず繋がった細い銀鎖の輪
  const chain = [
    "......bsbmsmb....",
    "....bms.....kms..",
    "...ms.........kmb",
    "..bs...........ks",
    ".mk.............k",
    ".sm............bs",
    ".b............ms.",
    "sk...........ms..",
    ".bms.......bms...",
    "..bmskmskmsmk...."
  ];

  const bell = [
    ".bg.",
    "wags",
    "kkkk",
    "bms."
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
    const sway = Math.round(Math.sin(t * Math.PI / 24) * 0.8);
    const ox = 2, oy = 4 + sway;

    paint(chain, ox, oy);

    const hop = (phase) => Math.round(-Math.abs(Math.sin((t + phase) * Math.PI / 24)) * 1.1);
    const h1 = hop(0), h2 = hop(8), h3 = hop(16);
    paint(bell, ox + 2, oy + 9 + h1);
    paint(bell, ox + 7, oy + 10 + h2);
    paint(bell, ox + 12, oy + 8 + h3);

    if (t % 24 < 6) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(ox + 3, oy + 10 + h1, 1, 1);
    }
    if ((t + 16) % 24 < 6) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(ox + 8, oy + 11 + h2, 1, 1);
      ctx.fillRect(ox + 8, oy + 10 + h2, 1, 1);
    }
    if ((t + 8) % 24 < 6) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(ox + 13, oy + 9 + h3, 1, 1);
    }
    return canvas;
  };
})();
return anklet_8bit;
},
function(){
const hairpin_8bit = (() => {
  // 蝶のかんざし　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#141021", d: "#241c38", m: "#594582",
    q: "#4d0f24", p: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d", L: "#ffc7c2",
    u: "#883b20", g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb"
  };

  const stick = [
    "...........mk",
    "..........mdk",
    ".........mdk.",
    "........mdk..",
    ".......mdk...",
    "......mdk....",
    ".....mdk.....",
    "....mdk......",
    "...mdk.......",
    "..mdk........",
    ".mdk.........",
    "mdk..........",
    "kk..........."
  ];

  const bfOpen = [
    ".RR..m.m..rr.",
    "RPLR.m.m.rrgr",
    "RRRR.ggg.rrrp",
    ".pRR.ggg.rpp.",
    "..RR.ggg.RR..",
    "..rR.uuu.rp.."
  ];

  const bfMid = [
    "..RR.m.m.rr..",
    ".RPL.m.m.rgr.",
    ".RRR.ggg.rrp.",
    "..pR.ggg.rp..",
    "..RR.ggg.RR..",
    "...r.uuu.p..."
  ];

  const tassel = [
    ".g.",
    ".y.",
    "gyg",
    "gcg",
    "gug"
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
    const shut = Math.sin(t * Math.PI / 12) > 0.4;
    const w = Math.sin(t * Math.PI / 24);
    const t1dx = w > 0.55 ? 1 : w < -0.55 ? -1 : 0;
    const w2 = Math.sin(t * Math.PI / 24 - 0.7);
    const t2dx = w2 > 0.55 ? 1 : w2 < -0.55 ? -1 : 0;

    paint(stick, 2, 6);

    // 蝶から離して見やすく揺らす金の房飾り二本
    for (let j = 0; j < tassel.length; j++) {
      const sh1 = j >= 2 ? t1dx : 0;
      const sh2 = j >= 2 ? t2dx : 0;
      const row = tassel[j];
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") {
          ctx.fillStyle = palette[row[i]];
          ctx.fillRect(11 + i + sh1, 9 + j, 1, 1);
          ctx.fillRect(16 + i + sh2, 10 + j, 1, 1);
        }
      }
    }

    paint(shut ? bfMid : bfOpen, 7, 2);

    if (t >= 8 && t < 18) {
      ctx.fillStyle = palette.w;
      ctx.fillRect(13, 4, 1, 1);
    }
    return canvas;
  };
})();
return hairpin_8bit;
},
function(){
const royalchalice_8bit = (() => {
  // 黄金の秘宝杯　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    k: "#4f2419", u: "#7a3b22", o: "#883b20", a: "#ad531d", j: "#d97a12",
    f: "#f79f2a", g: "#ffc523", y: "#ffed76", c: "#fffbd0", w: "#fffefb",
    p: "#7a1536", r: "#bd1734", R: "#f33743", P: "#ff7f7d",
    q: "#1d3880", B: "#2661bf", b: "#389cf0", n: "#85daff", e: "#d4f5ff"
  };

  const cup = [
    "...ccyyyyyggf...",
    ".ccyuuuuuuukffj.",
    "ccyyyyggggfffjja",
    "ccggggggggfffjja",
    "yyguuuyyyuuuuuja",
    "ygnebujRPrujnbua",
    ".gBbBujRrrujBBa.",
    ".ygqqogrrpojqqa.",
    "..ggffggffjjaa..",
    "...gggffjjaao...",
    ".....cyggjo.....",
    ".....yggfja.....",
    "....yyggffjo....",
    "...yygggfffjo...",
    "..cyyggffffjjo..",
    ".cyyggffffjjjao.",
    "..ggggjjjjaaao..",
    "...oooooooooo..."
  ];

  function dot(x, y, c) {
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const ox = 3, oy = 2;
    const pos = 2 + ((t * 0.56) % 24);

    for (let j = 0; j < cup.length; j++) {
      const row = cup[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        // 杯の縁と宝石の上を白い光沢がゆっくり巡る
        if (j <= 8 && (ch === "g" || ch === "y" || ch === "f")) {
          const d = Math.abs((i + j * 0.85) - pos);
          if (d < 0.7) ch = "w";
          else if (d < 1.35) ch = "c";
        }
        dot(ox + i, oy + j, ch);
      }
    }

    // 中央の赤石が輝く
    if (t >= 10 && t < 24) {
      const sx = ox + 8, sy = oy + 6;
      dot(sx, sy, "w");
      if (t >= 13 && t < 21) {
        dot(sx - 1, sy, "w"); dot(sx + 1, sy, "w");
        dot(sx, sy - 1, "w"); dot(sx, sy + 1, "w");
      }
    }
    if (t >= 28 && t < 38) {
      dot(ox + 3, oy + 2, "w");
      if (t >= 31 && t < 35) dot(ox + 2, oy + 2, "c");
    }
    return canvas;
  };
})();
return royalchalice_8bit;
}
]);
