window.pixelBatch("2601-8bit",[
function(){
const fortress_citadel_8bit = (() => {
  // 石造りの城塞　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c5cad9", G: "#9a9ab3", M: "#7b7892", D: "#5c5872", S: "#433e54",
    K: "#1a1a2e", I: "#2f2b3d", B: "#586480", W: "#b5c4db",
    R: "#f25750", E: "#c92a38", H: "#ff9c8a", P: "#8d1930",
    Y: "#ffca4d", g: "#3c6138"
  };

  const base = [
    "..LL.L.........L.LL..",
    "..GM.M.........M.GM..",
    "..MDMD.L.L.L.L.MDMD..",
    "..GMDMGGMGMMGMDGMDM..",
    "..MDMDMDMDMDMDMDMDM..",
    "..GMLMGLGMMGLGMLGDM..",
    "...DMDMDMDMDMDMDMD...",
    "...MGLGGKDDKGGMGLD...",
    "...DMGMDDDDDDGMDMD...",
    "...GMDMDDKKDDMDMGD...",
    "...MDMGDKIIKDGDMDM...",
    "...DMGDDKIIKDDMDMD...",
    "...GMDMDKIIKDMDMGD...",
    "...MDMGDKIIKDGDMDM...",
    "...gMDMDKIIKDMDMDg...",
    "..LLDDDDSKKSDDDDLL...",
    "..MMMMMMMMMMMMMMMM..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const gateLift = Math.round(1.0 * (0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2)));
    const flap = Math.floor(t / 6) % 4;

    paint(base, 2, 5);

    // 城壁の狭間と小さな明かり
    dot(6, 12, "K");
    dot(17, 12, "K");
    dot(6, 9, "Y");
    dot(17, 9, "Y");

    // 塔の旗ざおと右になびく赤い小旗
    for (let y = 2; y <= 5; y++) {
      dot(5, y, "S");
      dot(18, y, "S");
    }
    const drawFlag = (px, py, ph) => {
      const dy = ph === 1 ? -1 : ph === 3 ? 1 : 0;
      dot(px + 1, py, "H");
      dot(px + 2, py, "R");
      dot(px + 1, py + 1, "R");
      dot(px + 2, py + 1, "E");
      if (ph !== 2) {
        dot(px + 3, Math.max(2, py + dy), "R");
        dot(px + 3, Math.max(2, py + 1 + Math.min(0, dy)), "P");
      } else {
        dot(px + 3, py, "E");
      }
    };
    drawFlag(5, 2, flap);
    drawFlag(18, 2, (flap + 2) % 4);

    // 中央の鉄門（上下にわずかに動く）
    for (let y = 14; y <= 19; y++) {
      for (let x = 10; x <= 13; x++) {
        dot(x, y, "K");
      }
    }
    const barEnd = 19 - gateLift;
    for (let y = 14; y <= barEnd; y++) {
      const col = y % 2 === 0 ? "B" : "W";
      dot(10, y, col);
      dot(12, y, col);
      if (y === 14 || y === 17 || y === barEnd) {
        dot(11, y, "B");
        dot(13, y, "I");
      } else {
        dot(13, y, "B");
      }
    }
    // 鉄門下のわずかな隙間と石アーチハイライト
    if (gateLift > 0) {
      for (let x = 10; x <= 13; x++) dot(x, 19, "I");
    }
    dot(10, 13, "W"); dot(11, 13, "L"); dot(12, 13, "L"); dot(13, 13, "W");
    return canvas;
  };
})();
return fortress_citadel_8bit;
},
function(){
const wizard_tower_8bit = (() => {
  // 魔導師の尖塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c5cad9", G: "#9a9ab3", M: "#7b7892", D: "#5c5872", S: "#433e54",
    K: "#2f2b3d",
    b: "#78ccff", B: "#578cd6", N: "#3a62ab", U: "#294077", d: "#1d284c",
    Y: "#ffc844", y: "#fff099",
    p: "#f6dcff", v: "#d48cff", V: "#9e47e0", q: "#6529a8",
    c: "#dcf7ff", C: "#3d8cf0", W: "#ffffff"
  };

  const roof = [
    "....bB.....",
    "...bBBN....",
    "..bBByNU...",
    "..bBBBNU...",
    ".bBBBNBUU..",
    ".bBBNBNUd..",
    "bBBBBNNUUd.",
    ".YYYYYYYY..",
    "..UUUUUU..."
  ];

  const body = [
    "..GMMMDD...",
    "..MMNDDD...",
    "..MDbDDDL..",
    "..MbcBDLML.",
    "..MDbDDMDS.",
    "..MMDMLLD..",
    "..GMDLLMD..",
    "..LLMDDDD..",
    ".GLMMKSDDD.",
    ".MMMDKKKDD.",
    ".GMDDKKKDD."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const pulse = Math.sin((t / 48) * Math.PI * 2);
    const blueGlow = (t >= 10 && t < 24) || (t >= 34 && t < 42);

    // 塔本体と青い円錐屋根（y=2..21 の20pxで占有率83.3%）
    paint(body, 6, 10);
    paint(roof, 7, 4);

    // 頂上の紫水晶（脈打って光る）
    dot(11, 2, pulse > 0.1 ? "p" : "v");
    dot(10, 3, pulse > 0.1 ? "W" : "v");
    dot(11, 3, pulse > 0 ? "p" : "V");
    dot(12, 3, "q");
    dot(11, 4, "Y");
    if (pulse > 0.45) {
      dot(9, 2, "p");
      dot(13, 3, "v");
    } else if (pulse < -0.45) {
      dot(10, 3, "V");
      dot(11, 3, "q");
    }

    // 丸型（星形）の青い灯り
    if (blueGlow) {
      dot(10, 13, "W"); dot(11, 13, "c");
      dot(10, 12, "c"); dot(10, 14, "c");
      dot(9, 13, "b"); dot(11, 12, "C"); dot(11, 14, "C");
    } else {
      dot(10, 13, "c"); dot(11, 13, "b");
      dot(10, 12, "b"); dot(10, 14, "C");
      dot(9, 13, "B");
    }

    // 扉の取っ手と下部石段
    dot(12, 19, "Y");
    for (let x = 6; x <= 16; x++) dot(x, 21, x < 10 ? "G" : x < 14 ? "M" : "S");
    // 屋根の星飾り
    dot(11, 7, blueGlow ? "y" : "Y");
    return canvas;
  };
})();
return wizard_tower_8bit;
},
function(){
const guild_hall_8bit = (() => {
  // 冒険者ギルド会館　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    R: "#e8514d", r: "#c22d3e", H: "#ff8c78", E: "#8e1f36",
    W: "#f2f6fc", C: "#ddd0c6", A: "#b9a8a4", S: "#828da6",
    B: "#5c2f2a", b: "#824632", o: "#cc7a44",
    G: "#ffca4d", y: "#fff7ba", K: "#261522",
    c: "#54b7e8", d: "#b8f0ff", g: "#9ea0b6", M: "#5c5872", L: "#c5cad9"
  };

  const base = [
    ".......HRR......LL..",
    "......HRRRr.....MM..",
    ".....HRRRRRr....gM..",
    "....HRRGRRRRrr..gM..",
    "...HRRRrRRRRrr..gM..",
    "..HRRRRrRRRRrEr.gM..",
    ".HRRRRRrRRRRrEErgM..",
    "BEEEEEEEEEEEEEEEEEE.",
    "..BWBBWCWWWCWBBWCB..",
    "..BWcBWBcBBWBWcWCB..",
    "..BWdBWBdBBWBWdWCB..",
    "..BBBBBBBBBBBBBBBB..",
    "..BWWBWWBBBBWWBWCB..",
    "..BWcBWBboobWBWcCB..",
    "..BWWBWWboKbWWBWCB..",
    "..BBBBBBboobBBBBBB..",
    "..SSAAAABBBBAAAASS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;

    // 煙突から昇る白い煙の輪（y=2以上、青灰の陰つき）
    const s1 = Math.floor(t / 12) % 4;
    const drawPuff = (px, py, big) => {
      if (py < 2 || py > 5) return;
      dot(px, py, "W");
      dot(px + 1, py, "g");
      if (big && py > 2) {
        dot(px, py - 1, "W");
        dot(px + 1, py - 1, "S");
      }
    };
    drawPuff(18 + (s1 % 2), 4 - Math.min(2, s1), s1 >= 2);
    const s2 = (s1 + 2) % 4;
    drawPuff(19 - (s2 % 2), 4 - Math.min(2, s2), s2 >= 2);

    // 建物本体（y=5..21 の17px、煙と合わせてy=2..21で20px=83.3%）
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 屋根中央の紋章
    dot(9, 8, "G"); dot(10, 8, "y"); dot(9, 9, "G");

    // 窓の暖かなきらめき
    if (t >= 8 && t < 30) {
      dot(5, 14, "y"); dot(16, 14, "G"); dot(5, 18, "G");
    }

    // 玄関脇の盾形看板（小さく揺れる）
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.8);
    dot(11, 16, "M");
    dot(12 + sw, 17, "G"); dot(13 + sw, 17, "R");
    dot(12 + sw, 18, "R"); dot(13 + sw, 18, "G");
    dot(12 + sw, 19, "E");
    return canvas;
  };
})();
return guild_hall_8bit;
},
function(){
const blacksmith_shop_8bit = (() => {
  // 鍛冶屋の工房　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c5cad9", G: "#9a9ab3", M: "#7b7892", D: "#5c5872", S: "#433e54",
    K: "#1f1018",
    b: "#a7b6d4", B: "#7785a6", N: "#545f7d", U: "#3a4159",
    W: "#a86240", w: "#824632", T: "#5c2f2a",
    r: "#b8252b", O: "#eb5e28", A: "#ffa834", Y: "#fff49c",
    s: "#f2f6fc", a: "#adb7cc", c: "#828da6"
  };

  const base = [
    "..............LLLL..",
    "..............GMMD..",
    "..............MGGD..",
    "..............GMMD..",
    ".........bbbB.MGGD..",
    "......bbbBBBN.GMMD..",
    "...bbbBBBNNNN.MGGD..",
    ".bbBBBNNNNUUUMGGMMD.",
    ".UUUNNNNNUUUUGMDDGD.",
    "..GMMDGMMLGGDMGGMMD.",
    "..MDWWLMGGMMDDGGDDD.",
    "..MwwWDMGGMMDBBBBND.",
    "..MWWWDGMMGGMBKKKKD.",
    "..MwwWDMGLLGMBKKKKD.",
    "..LMMMDGMGGMDMKKKKD.",
    "..SSSSSSMMMMMDSSSSD."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flick = Math.floor(t / 4) % 4;

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // 炉口の中で明滅する赤い火種
    const cTop = flick === 0 ? "O" : flick === 1 ? "A" : flick === 2 ? "r" : "O";
    const cMid = flick === 1 ? "Y" : flick === 2 ? "O" : "A";
    dot(15, 19, "r");
    dot(16, 19, cTop);
    dot(17, 19, cTop);
    dot(18, 19, "r");
    dot(15, 20, "O");
    dot(16, 20, cMid);
    dot(17, 20, "Y");
    dot(18, 20, "O");
    // 炉前の照り返し
    dot(15, 21, flick === 1 ? "A" : "O");
    dot(16, 21, flick === 1 ? "Y" : "A");
    dot(17, 21, flick === 1 ? "A" : "O");
    dot(18, 21, "r");

    // 煙突から昇る煙と橙の火の粉
    const step1 = Math.floor(t / 8) % 4;
    const drawSmoke = (px, py, light) => {
      if (py < 2) return;
      dot(px, py, light ? "s" : "a");
      dot(px + 1, py, "c");
      if (py < 5) dot(px, py - 1, "s");
    };
    drawSmoke(16 + (step1 > 1 ? 1 : 0), 5 - step1, step1 % 2 === 0);
    const step2 = (step1 + 2) % 4;
    drawSmoke(17 + (step2 > 2 ? 1 : 0), 5 - step2, true);

    // 舞い上がる火の粉
    const spY1 = 5 - (t % 5);
    if (spY1 >= 2) dot(16 + ((t >> 1) % 3), spY1, t % 2 === 0 ? "Y" : "A");
    const spY2 = 5 - ((t + 2) % 4);
    if (spY2 >= 2) dot(18 - ((t >> 2) % 2), spY2, "O");

    // 小窓の明かり
    dot(9, 16, flick === 2 ? "Y" : "A");
    dot(10, 16, "O");
    return canvas;
  };
})();
return blacksmith_shop_8bit;
},
function(){
const tavern_inn_8bit = (() => {
  // 酒場兼宿屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#928284", M: "#6d5e64", D: "#4a3f4a",
    H: "#eba869", R: "#cc6754", r: "#a64742", E: "#783238", d: "#4d222e",
    C: "#e9d8c4", c: "#c8b8b6", W: "#fff2df",
    T: "#5c2f2a", w: "#a86240", b: "#824632", o: "#cc7a44",
    Y: "#fff7ba", G: "#ffca4d", O: "#f28c28", K: "#261522",
    S: "#586480"
  };

  const base = [
    "..MM.....H........",
    "..LM....HRr.......",
    "..DM...HRRRr......",
    "..LMRRRHRRRrRRR...",
    ".RRRRRHRRRRRrRrr..",
    ".rrrRHHRGGRRrRrr..",
    ".EErRRHRGGORrEEE..",
    "TddddTdTTTTTTddddT",
    ".TCcCTCWGGWCTCcCT.",
    ".TCcCTCWGGWCTCcCT.",
    ".TTTTTTTTTTTTTTTT.",
    ".TwwCTwwTTwwTCwwT.",
    ".TGGCTobbbbTCTGGCT",
    ".TOOCTGGbbbCTOOOCT",
    ".TTTTTobbbbTTTTTT.",
    ".MLLMMTTTTTTMMLLM.",
    ".SDDDSTTTTTTSDDDS."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const warm = Math.sin((t / 48) * Math.PI * 2);
    const bright = warm > 0;

    // 煙突からわずかに昇る湯気・煙
    const s = Math.floor(t / 12) % 4;
    if (s < 3) {
      dot(5, 4 - s, "W");
      dot(6, 4 - s, "c");
    }

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 二階の切妻窓の橙の灯り
    const u1 = bright ? "Y" : "G";
    const u2 = bright ? "G" : "O";
    dot(10, 10, u1); dot(11, 10, u2);
    dot(10, 11, u2); dot(11, 11, "O");

    // 一階の格子窓の橙の灯り（揺らぐ）
    dot(4, 17, bright ? "Y" : "G"); dot(5, 17, "O");
    dot(4, 18, "O"); dot(5, 18, bright ? "G" : "O");
    dot(15, 17, bright ? "G" : "O"); dot(16, 17, bright ? "Y" : "G");
    dot(15, 18, "O"); dot(16, 18, "G");

    // 入口扉の丸取っ手
    dot(9, 18, "K");
    dot(10, 18, "b");
    dot(11, 18, "G");

    // 右の軒先に吊るされた丸い看板（左右に揺れる）
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.9);
    dot(19, 13, "T"); dot(20, 13, "T"); dot(21, 13, "K");
    dot(20, 14, "S");
    dot(19 + sw, 15, "G"); dot(20 + sw, 15, "Y");
    dot(19 + sw, 16, "O"); dot(20 + sw, 16, "G");
    // 影と下部
    dot(19, 21, "S");
    dot(18, 21, "D");
    return canvas;
  };
})();
return tavern_inn_8bit;
},
function(){
const alchemy_shop_8bit = (() => {
  // 魔法薬屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#cc92eb", V: "#995dc4", v: "#6d3d99", D: "#48286b",
    S: "#5c5872", G: "#9a9ab3", M: "#7b7892", A: "#c5cad9",
    C: "#e9d8c4", c: "#c8b8b6", W: "#fff2df",
    T: "#5c2f2a", w: "#a86240", b: "#824632", o: "#e6b46e",
    k: "#123845", d: "#dcf7ff", B: "#78ccff", R: "#e3494a", r: "#ff8578",
    g: "#8cf0ac", n: "#ddffdf", e: "#4d8c70",
    Y: "#fff099", Z: "#ffffff"
  };

  const base = [
    "........V......GG.",
    ".......LVL....GMM.",
    "......LVVVD....GM.",
    ".....LVVVVVD..GM..",
    "....LVVVVVVVD.MM..",
    "...LVVLVVVVVVDMM..",
    "..LVVVVVVVVVVVDM..",
    ".LVVVVVLVVVVVVVD..",
    "DDDDDDDDDDDDDDDDD.",
    "..CCWWCCGGGGGGGC..",
    "..CTbbTCkBBBBkkC..",
    "..CWwbWckBrrggkC..",
    "..CwoowckBRBggkC..",
    "..CTbbTCkGGGGGGc..",
    "..CTbbTCCwwwwwwc..",
    "..cSSSccccAAAAAc.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;

    // 曲がった煙突から昇る淡い緑の煙の輪
    const p1 = Math.floor(t / 12) % 4;
    const drawSmoke = (px, py, big) => {
      if (py < 1 || py > 6) return;
      dot(px, py, "g");
      dot(px + 1, py, big ? "n" : "e");
      if (big && py > 1) {
        dot(px, py - 1, "n");
        dot(px + 1, py - 1, "g");
      }
    };
    drawSmoke(17 + (p1 === 2 ? 1 : 0), 5 - p1, p1 >= 1);
    const p2 = (p1 + 2) % 4;
    drawSmoke(18 - (p2 === 1 ? 1 : 0), 5 - p2, p2 >= 2);

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 6 + j, r[i]);
    }

    // 出窓に並ぶ小瓶（赤・青・緑が順にきらめく）
    const active = Math.floor(t / 16) % 3;
    for (let x = 11; x <= 17; x++) {
      dot(x, 16, "k");
      dot(x, 17, "k");
      dot(x, 18, "k");
    }
    // 赤い瓶
    dot(12, 16, active === 0 ? "Z" : "d");
    dot(12, 17, active === 0 ? "r" : "R");
    dot(12, 18, "R");
    // 青い瓶
    dot(14, 16, active === 1 ? "Z" : "d");
    dot(14, 17, active === 1 ? "d" : "B");
    dot(14, 18, "B");
    // 緑の瓶
    dot(16, 16, active === 2 ? "Z" : "d");
    dot(16, 17, active === 2 ? "n" : "g");
    dot(16, 18, "e");
    // ガラス上端の反射と扉の取っ手
    dot(11, 16, "d");
    dot(7, 18, "Y");
    // 基礎の陰
    for (let x = 5; x <= 18; x++) dot(x, 21, x < 11 ? "M" : "S");
    return canvas;
  };
})();
return alchemy_shop_8bit;
},
function(){
const weapon_shop_8bit = (() => {
  // 武器屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#84a2d4", B: "#5470a8", N: "#384c80", D: "#253159", U: "#181d36",
    G: "#c5cad9", g: "#9ea0b6", M: "#7b7892", S: "#5c5872", K: "#2f2b3d",
    W: "#a35432", w: "#753828", T: "#4d2424", o: "#cc7a44",
    c: "#b8f0ff", C: "#54b7e8", s: "#edf4ff", a: "#586480",
    Y: "#fff7ba", A: "#ffca4d", O: "#f28c28"
  };

  const base = [
    "...LBBBBBBBBBBNN..",
    "..LBNNBBNBBBNNND..",
    "..BNNBBNBBNNBBDD..",
    ".LLBBNBBBNNBBNDDD.",
    ".BNNBBNNBBBBNNDDD.",
    ".UUDDDDDDDDDDDDDU.",
    "...GgMGGGGGMGgM...",
    "...gMWWWWWMGccM...",
    "...GMwoooWMGCsM...",
    "...gMWWWWWMGCCM...",
    "...GMwoooWMgMMM...",
    "...GMWWWWWMGggM...",
    "...gMwoooWMGGgM...",
    "...SMMMMMMMSMMM...",
    "...KSSSSSSSKSSS..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const open = t >= 10 && t < 36;
    const sway = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);
    const glow = Math.floor(t / 6) % 2 === 0;

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 半開きの木の扉と暖かな光
    if (open) {
      for (let y = 11; y <= 16; y++) {
        dot(7, y, "T");
        dot(8, y, glow ? "Y" : "A");
        dot(9, y, glow ? "A" : "O");
        dot(10, y, "W");
      }
      dot(8, 17, "A");
      dot(9, 17, "O");
      dot(8, 18, "Y");
    } else {
      for (let y = 11; y <= 16; y++) {
        dot(7, y, "W");
        dot(8, y, y % 2 === 0 ? "o" : "w");
        dot(9, y, y === 14 ? "A" : "W");
        dot(10, y, "T");
      }
    }

    // 左の軒下に下げた剣の形の鉄看板（かすかに揺れる）
    dot(4, 10, "a"); dot(3, 10, "a"); dot(2, 10, "K");
    dot(3 + sway, 11, "A");
    dot(2 + sway, 12, "K"); dot(3 + sway, 12, "s"); dot(4 + sway, 12, "K");
    dot(3 + sway, 13, "a");
    dot(3 + sway, 14, "s");
    dot(3 + sway, 15, "K");

    // 屋根の上端と右下影
    dot(15, 12, glow ? "Y" : "c");
    dot(14, 12, glow ? "A" : "C");
    return canvas;
  };
})();
return weapon_shop_8bit;
},
function(){
const armor_shop_8bit = (() => {
  // 防具屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a7b6d4", B: "#8190ab", N: "#545f7d", D: "#3a4159", U: "#26293a",
    R: "#cc6754", r: "#a64742", E: "#783238", H: "#e89376", d: "#4d222e",
    T: "#824632", t: "#5c2f2a", K: "#261522",
    S: "#c2cfe3", W: "#edf4ff", Z: "#ffffff",
    G: "#ffca4d", Y: "#fff7ba", O: "#f28c28"
  };

  const base = [
    "...LBBBBBBBBBBNN..",
    "..LBNNBBNBBBNNND..",
    "..BNNBBNBBNNBBDD..",
    ".LLBBNBBBNNBBNDDD.",
    ".BNNBBNNBBBBNNDDD.",
    ".UUDDDDDDDDDDDDDU.",
    "...BRRHNRRHNHRN...",
    "...NErRNTTTNREr...",
    "...NRrRNTKTNSSr...",
    "...NHRRNTtTNSBN...",
    "...NErRNTGTNBSN...",
    "...NRrRNTTTNSSN...",
    "...NHRRNTtTNBTN...",
    "...UNNNNTTTNUNU...",
    "...DDDDDDDDDDDD..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sway = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);
    const sheen = Math.floor(t / 5) % 9;

    // 建物本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 鉄鋲の補強帯（アクセント）
    dot(5, 10, "S"); dot(9, 10, "S"); dot(13, 10, "S");
    dot(5, 16, "S"); dot(13, 16, "S");

    // 左の軒下の盾形看板（風に揺れる）
    dot(4, 10, "D");
    dot(3, 10, "B");
    dot(2, 10, "U");
    dot(2 + sway, 11, "G"); dot(3 + sway, 11, "Y"); dot(4 + sway, 11, "G");
    dot(2 + sway, 12, "B"); dot(3 + sway, 12, "W"); dot(4 + sway, 12, "N");
    dot(3 + sway, 13, "B");

    // 入口脇の金属の鎧掛け
    const standX = 14, standY = 12;
    dot(standX, standY, "S"); dot(standX + 1, standY, "B");
    dot(standX - 1, standY + 1, "B"); dot(standX, standY + 1, "W"); dot(standX + 1, standY + 1, "S");
    dot(standX, standY + 2, "S"); dot(standX + 1, standY + 2, "N");
    dot(standX, standY + 3, "N"); dot(standX + 1, standY + 3, "D");
    dot(standX, standY + 4, "T"); dot(standX + 1, standY + 4, "t");
    // 斜めの光沢が走る
    for (let sy = 0; sy < 4; sy++) {
      for (let sx = -1; sx <= 1; sx++) {
        if (sx + sy === sheen - 1) {
          if (sy === 1 || sx >= 0) dot(standX + sx, standY + sy, "Z");
        }
      }
    }
    return canvas;
  };
})();
return armor_shop_8bit;
},
function(){
const ancient_shrine_ruin_8bit = (() => {
  // 古代神殿の遺跡　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    D: "#444056", K: "#2f2b3d",
    g: "#92bf61", G: "#618f47", d: "#3c6138",
    c: "#dcf7ff", B: "#78ccff", b: "#3d8cf0", U: "#2852b8", Z: "#ffffff"
  };

  const base = [
    ".......WW...........",
    ".....WWLLMM.........",
    "...WWLLLLMMMS.......",
    "..WLLLLLLMMMSg......",
    "..AAMMMMMSSSSd......",
    "...WM..WM...........",
    "...WM..WM...W.......",
    "...WM..WM..WM...W...",
    "...WS..WS..WM..WM...",
    "...WS..WS..WS..WS...",
    "...WS..WM..WS..WS...",
    "...WS..WSSSSS..WM...",
    "...WS..SbbbMS..WS...",
    "...WS..SbbbMS..WSg..",
    "..gWS..SbbbMS..WSG..",
    "..LLAAAMMMMMAAAMMG..",
    "..gLLLLAAAAgMMMSSd..",
    ".GLLAAALLLgAMMMSSd..",
    ".dSSSSSSSSSSSSSSSd.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const wave = 0.5 - 0.5 * Math.cos((t / 48) * Math.PI * 2);

    // 遺跡本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }

    // 中央の祭壇石に浮かんで消える淡い水色の紋様
    const ax = 10, ay = 15;
    if (wave > 0.72) {
      dot(ax + 1, ay, "Z");
      dot(ax, ay + 1, "c"); dot(ax + 1, ay + 1, "Z"); dot(ax + 2, ay + 1, "c");
      dot(ax + 1, ay + 2, "B");
      dot(ax + 1, ay - 2, "c");
      dot(ax - 1, ay, "B"); dot(ax + 3, ay, "B");
    } else if (wave > 0.42) {
      dot(ax + 1, ay, "c");
      dot(ax, ay + 1, "B"); dot(ax + 1, ay + 1, "c"); dot(ax + 2, ay + 1, "B");
      dot(ax + 1, ay + 2, "b");
    } else if (wave > 0.16) {
      dot(ax + 1, ay + 1, "B");
      dot(ax + 1, ay, "b");
      dot(ax, ay + 1, "U"); dot(ax + 2, ay + 1, "U");
    } else {
      dot(ax + 1, ay + 1, "M");
      dot(ax, ay, "S"); dot(ax + 2, ay, "S");
    }

    // 苔のアクセントと石段の明るい縁
    dot(11, 18, "L");
    dot(12, 18, "g");
    dot(4, 19, "G");
    dot(16, 17, "g");
    return canvas;
  };
})();
return ancient_shrine_ruin_8bit;
},
function(){
const dungeon_gate_8bit = (() => {
  // ダンジョンの石門　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c5cad9", G: "#9a9ab3", M: "#797791", D: "#5c5870", S: "#444056",
    U: "#2f2b3d", K: "#100f1b",
    B: "#8190ab", A: "#3a4159",
    r: "#b8252b", O: "#eb5e28", Y: "#ffa834", W: "#fff49c",
    c: "#dcf7ff", C: "#78ccff", b: "#3d8cf0", g: "#3c6138"
  };

  const base = [
    "......DDDDMMMS......",
    "....DDDMMMDGMMS.....",
    "...DDMDGMMSDDMMS....",
    "..DMGMDSSSSSDDMMS...",
    "..DMDSGGMMMMGSDMS...",
    ".DDMSGLKKKKKLGSMMS..",
    ".DMDSGKKKKKKKKGSMD..",
    ".DGMSKKKKKKKKKKSMMS.",
    ".DMDMKKKKKKKKKKDSMS.",
    ".DMDSKKKKKKKKKKDSMS.",
    ".DDSAKKKKKKKKKKADMS.",
    ".DMDSKKKKKKKKKKDSMS.",
    "gDDDAKKKKKKKKKKADMS.",
    "SMMMKKKKKKKKKKKKMMMS",
    "DSSSSKKKKKKKKKKSSSSD",
    "UUDDDMMMMMMMMMMDDDUU"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = Math.floor(t / 4) % 4;
    const mist = Math.floor(t / 6) % 8;

    // 岩肌の門本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 暗い開口部から流れ出す淡い冷気
    const drift = mist % 3;
    for (let x = 9; x <= 14; x++) {
      dot(x, 19, (x + mist) % 2 === 0 ? "C" : "b");
    }
    dot(8 + drift, 18, "C"); dot(9 + drift, 18, "c");
    dot(11 + (drift === 2 ? 1 : 0), 17, "b");
    dot(12, 18, "c"); dot(13, 18, "C");
    dot(10, 20, "c"); dot(11, 20, "C"); dot(12, 20, "c"); dot(13, 20, "C");
    if (mist >= 4) {
      dot(7, 19, "b");
      dot(15, 20, "C");
      dot(9, 17, "C");
    } else {
      dot(8, 20, "C");
      dot(14, 19, "b");
      dot(13, 17, "C");
    }
    // 縁を少し明るくして背景からの可読性を保つ
    dot(9, 21, "C"); dot(12, 21, "c");

    // 左右の鉄のたいまつと激しく揺れる炎
    const drawTorch = (tx, ty, p) => {
      dot(tx, ty + 2, "A");
      dot(tx, ty + 3, "B");
      dot(tx, ty + 4, "U");
      const sway = p === 1 ? -1 : p === 3 ? 1 : 0;
      dot(tx + sway, ty - 1, p % 2 === 0 ? "Y" : "O");
      dot(tx, ty, "W");
      dot(tx - 1, ty + 1, "O");
      dot(tx, ty + 1, "Y");
      dot(tx + 1, ty + 1, p === 2 ? "r" : "O");
      dot(tx, ty - 2 + (p % 2), "r");
    };
    drawTorch(6, 13, ph);
    drawTorch(17, 13, (ph + 2) % 4);
    return canvas;
  };
})();
return dungeon_gate_8bit;
}
]);
