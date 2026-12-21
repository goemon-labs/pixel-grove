window.pixelBatch("2611-8bit",[
function(){
const cathedral_spire_8bit = (() => {
  // 大聖堂　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    r: "#7785a6", R: "#545f7d", D: "#3a4159", U: "#26293a", K: "#18182b",
    G: "#ffc844", Y: "#fff099", y: "#fff7ba", O: "#de982b",
    B: "#3a62ab", b: "#1d4d75", c: "#b8f0ff", Z: "#ffffff"
  };

  const base = [
    "..G.............G...",
    "..rR...........rR...",
    "..rR...........rR...",
    ".rRRD...rR....rRRD..",
    ".rRRD..rRRD...rRRD..",
    "rRRRD..rRRD..rRRRD..",
    ".LWA...LMMMA..LWAS..",
    ".LKA..LWWLMA..LKAS..",
    ".LMA..LMGGMA..LMAS..",
    ".LWA..LGBGMA..LWAS..",
    ".LKA..LMGGMA..LKAS..",
    ".LMA..LWWLMA..LMAS..",
    ".LWAAAMMMMMMAAAWAS..",
    ".LWWALAWWWWALAWWAS..",
    ".LWKAALWKKWAALWKAS..",
    ".LWKAALWKKWAALWKAS..",
    ".LMMALLWKKWALLMMAS..",
    ".SSSMMMMMMMMSMMSSS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const spk = Math.floor(t / 6) % 4;
    const bell = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.9);

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }

    // 尖塔の小さな金の十字架
    dot(4, 2, "Y"); dot(3, 3, "G"); dot(5, 3, "O");
    dot(18, 2, "Y"); dot(17, 3, "G"); dot(19, 3, "O");
    // 尖塔の屋根の輪郭強化
    dot(3, 8, "U"); dot(6, 8, "U"); dot(17, 8, "U"); dot(20, 8, "U");

    // 塔の奥で揺れる小さな鐘（中央アーチ奥）
    dot(10 + bell, 18, "G");
    dot(11, 18, "K");
    dot(10, 17, bell < 0 ? "Y" : "O");
    dot(11, 17, bell > 0 ? "Y" : "G");

    // ステンドグラスの丸窓（青と金が順にきらめく）
    const colors = spk === 0
      ? ["Z", "G", "B", "c"]
      : spk === 1
      ? ["G", "Z", "c", "B"]
      : spk === 2
      ? ["c", "B", "Z", "G"]
      : ["B", "c", "G", "Z"];
    dot(10, 11, colors[0]); dot(11, 11, colors[1]);
    dot(9, 12, colors[2]); dot(10, 12, "y"); dot(11, 12, "B"); dot(12, 12, colors[3]);
    dot(10, 13, colors[3]); dot(11, 13, colors[2]);

    // 入り口扉の石のハイライト
    dot(10, 16, "W"); dot(11, 16, "L");
    return canvas;
  };
})();
return cathedral_spire_8bit;
},
function(){
const colosseum_arena_8bit = (() => {
  // 円形闘技場　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#fcf0c0", S: "#f5d7a8", s: "#edd08e", M: "#e0b37e", D: "#d4a66a",
    B: "#bf8a5c", b: "#976444", T: "#5c2f2a", K: "#2e1d1c", d: "#4a2e25",
    R: "#f25750", E: "#c92a38", H: "#ff9c8a", P: "#8d1930"
  };

  const base = [
    ".....MMMMMMMMMMMM...",
    "...MMSSSSSSSSSSSSMM.",
    "..MSSDDDDDDDDDDDDSSM",
    ".MSDBbbbTTTTbbbbBDSS",
    ".MSBbTTBDDDDTTbbBbSS",
    "MSSBbDDBLLLLBBDDbBSM",
    "MSMbDDDLSsSsLDDDbMSM",
    "MSMbBBBLSsSSsBBBMMSM",
    "MSMMBBBBLLLLBBBBMSMM",
    "MBbBBBBBBBBBBBBBBbBM",
    ".BKBMKBKBMKBKBMKBKB.",
    ".BBBBBBBBBBBBBBBBBB.",
    ".bKBMKbKBMKbKBMKbKb.",
    "..bBBBBBBBBBBBBBBb..",
    "...bKbMbKbKbMbKbK...",
    "....bbbbbbbbbbbb...."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flap = Math.floor(t / 6) % 4;
    const dust = Math.floor(t / 8) % 6;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 上縁に立つ3本の赤い小旗が一斉に右へなびく
    const flags = [[6, 5], [11, 4], [16, 5]];
    for (let k = 0; k < flags.length; k++) {
      const [fx, fy] = flags[k];
      dot(fx, fy, "T");
      dot(fx, fy - 1, "T");
      dot(fx, fy - 2, "T");
      const dy = (flap + k) % 4 === 1 ? -1 : 0;
      dot(fx + 1, fy - 2, "H");
      dot(fx + 2, fy - 2 + dy, "R");
      dot(fx + 1, fy - 1, "E");
      if (flap !== 2) dot(fx + 2, fy - 1 + dy, "P");
    }

    // 中央の砂場から舞う淡い砂塵
    dot(10 + (dust % 2), 11, "L");
    dot(12, 11 - (dust > 3 ? 1 : 0), "L");
    if (dust % 2 === 0) {
      dot(11, 10, "S");
    } else {
      dot(13, 12, "L");
    }
    if (dust === 2 || dust === 3) dot(9, 10, "L");

    // 闘技場下段アーチの明るい砂色強調
    dot(6, 15, "M"); dot(10, 15, "M"); dot(14, 15, "M");
    dot(8, 17, "D"); dot(12, 17, "D");
    return canvas;
  };
})();
return colosseum_arena_8bit;
},
function(){
const bell_tower_8bit = (() => {
  // 鐘楼　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    H: "#ff8c78", R: "#e8514d", r: "#c22d3e", E: "#8e1f36", d: "#5e192d",
    W: "#fff4d6", C: "#f0d8b2", M: "#d6b694", S: "#ab8b76", D: "#7a6159",
    G: "#ffc844", Y: "#fff099", y: "#fff7ba", O: "#bd8c59", b: "#8f6241", K: "#261522"
  };

  const base = [
    "....G.....",
    "...HRr....",
    "..HRRRr...",
    ".HRRRRrr..",
    "HRRRRRrEd.",
    ".dCCCCCCd.",
    ".CW....MD.",
    ".CW....MD.",
    ".CW....MD.",
    ".CMMMMMMD.",
    ".CWMCMCMD.",
    ".CWCMCMMD.",
    ".CWMCMMMD.",
    ".CWCKKMMD.",
    ".CMMKKSMD.",
    ".CWMCMMMD.",
    ".CMMSMSMD.",
    "CCMMKKMMSS",
    "WMMMKKMMMD",
    "DSSSSSSSSD"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const phase = Math.sin((t / 48) * Math.PI * 4);
    const sw = phase > 0.35 ? 1 : phase < -0.35 ? -1 : 0;
    const ring = (t % 24);

    // 塔本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(7 + i, 2 + j, r[i]);
    }

    // 吹き抜けアーチ内の大きな青銅の鐘（左右へ大きく振れる）
    const bx = 11 + sw;
    dot(11, 8, "K");
    dot(bx, 9, "O"); dot(bx + 1, 9, "b");
    dot(bx - 1, 10, "G"); dot(bx, 10, "O"); dot(bx + 1, 10, "b"); dot(bx + 2, 10, "K");
    dot(bx - 1, 11, "Y"); dot(bx, 11, "G"); dot(bx + 1, 11, "O"); dot(bx + 2, 11, "b");
    if (sw !== 0) {
      dot(bx + (sw > 0 ? 1 : 0), 11, "y");
    }

    // 鐘の縁から広がって消える淡い金の光の輪
    if (ring >= 2 && ring < 14) {
      const dist = ring < 6 ? 1 : ring < 10 ? 2 : 3;
      const col = ring < 6 ? "y" : ring < 10 ? "Y" : "G";
      const lx = Math.max(2, 9 - dist);
      const rx = Math.min(21, 14 + dist);
      dot(lx, 9, col); dot(lx, 11, col);
      dot(rx, 9, col); dot(rx, 11, col);
      if (dist <= 2) {
        dot(lx - 1, 10, col);
        dot(rx + 1, 10, col);
      } else {
        dot(lx, 8, "Y");
        dot(rx, 12, "Y");
      }
    }
    return canvas;
  };
})();
return bell_tower_8bit;
},
function(){
const royal_palace_8bit = (() => {
  // 王宮　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#fff7ba", Y: "#fff099", G: "#ffc844", O: "#de982b", o: "#ab6424",
    W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    c: "#9cd4ff", B: "#55a0eb", N: "#306bc4", U: "#21458c", d: "#1d284c",
    r: "#578cd6", b: "#3a62ab", K: "#1a1a2e"
  };

  const base = [
    "........GGO.........",
    ".......YGGGO........",
    "......YGOGGOo.......",
    "......YGGOGOo.......",
    "......GGGGGOo.......",
    "......GGGGGOo.......",
    "......WWWWLLA.......",
    ".rBB..WWWWLLA..bBN..",
    "rBBBBNWWLLLLA.BBBNU.",
    "UUNNUUWWLGLMAUUUNNU.",
    "WKWKWLWGLGLMLWKWKWA.",
    "WWWWWLWGLGLMLWWWWLA.",
    "WLKLLLWLOOOLMWLKLLA.",
    "WWWWWLWLdKdMLWWWWLA.",
    "WLKLLLWKdKKMLWLKLLA.",
    "WWLLAAALKKKMAAAALMS.",
    "SSSSSSSSSSSSSSSSSSS."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const shine = Math.floor(t / 4) % 12;
    const flap = Math.floor(t / 6) % 4;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 頂上の青い旗（右へなびく）
    for (let y = 2; y <= 5; y++) dot(11, y, "S");
    const dy = flap === 1 ? -1 : flap === 3 ? 1 : 0;
    dot(12, 2, "c"); dot(13, Math.max(2, 2 + dy), "B");
    dot(12, 3, "B"); dot(13, 3, "N");
    dot(14, Math.max(2, 2 + dy), flap === 2 ? "N" : "B");
    if (flap !== 2) dot(14, Math.max(2, 3 + dy), "U");

    // 金のドームを斜めに横切る光沢
    for (let y = 5; y <= 10; y++) {
      const xMin = y === 5 ? 10 : y === 6 ? 9 : 8;
      const xMax = y === 5 ? 12 : y === 6 ? 13 : 14;
      for (let x = xMin; x <= xMax; x++) {
        if ((x - 8) + (y - 5) === shine) {
          dot(x, y, "y");
        }
      }
    }

    // 窓の反射と王宮の扉飾り
    dot(11, 17, "d");
    dot(12, 17, "K");
    dot(10, 14, "G"); dot(13, 14, "G");
    dot(10, 15, "O"); dot(13, 15, "O");
    return canvas;
  };
})();
return royal_palace_8bit;
},
function(){
const witch_cottage_8bit = (() => {
  // 魔女の隠れ家　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#84a2d4", B: "#5470a8", N: "#384c80", D: "#253159", U: "#181d36",
    G: "#9a9ab3", M: "#797791", S: "#5c5870", s: "#444056", g: "#618f47",
    W: "#a86240", w: "#824632", T: "#5c2f2a", o: "#cf895a", K: "#3b1f23",
    e: "#ddffdf", E: "#8cf0ac", n: "#49b880", t: "#184237",
    p: "#ebd4fa", P: "#c496e3", v: "#9362ba", V: "#643d87"
  };

  const base = [
    "..............LB..",
    ".............LBND.",
    "............LBNU..",
    "...........LBBNU..",
    "..GGG.....LBBBNU..",
    "..gSM....LBBBBNU..",
    "..GMM...LBBNBBNNU.",
    "..MSs..LBBNNBNNNU.",
    "..GMM.LBBNBBNNNNU.",
    "..sSS.LBNNBBNNNUU.",
    "..GMMLBBBNNBNNNU..",
    ".UUUUUUUUUUUUUUUUU",
    "..GSSWWTWWBWWBWW..",
    "..GMMWTTWwtEEtWW..",
    "..GSSWoTwtEeeEtW..",
    "..GMMWoTWwtEEtWW..",
    "..GSSWTTWWBttBWW..",
    "..gMMSwTWwwwwwwT..",
    "..sSSSTTTTTTTTTT.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flick = Math.floor(t / 6) % 4;

    // 煙突からふわりと昇る紫色の煙
    const s1 = Math.floor(t / 12) % 4;
    const drawSmoke = (px, py, big) => {
      if (py < 2 || py > 6) return;
      dot(px, py, "p");
      dot(px + 1, py, big ? "P" : "v");
      if (big && py > 2) {
        dot(px, py - 1, "P");
        dot(px + 1, py - 1, "V");
      }
    };
    drawSmoke(4 + (s1 % 2), 6 - s1, s1 >= 2);
    const s2 = (s1 + 2) % 4;
    drawSmoke(5 - (s2 % 2), 6 - s2, s2 >= 1);

    // 小屋本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 3 + j, r[i]);
    }

    // 丸窓の緑がかった灯りが明滅する
    const bright = flick === 0 || flick === 1;
    const mid = flick === 2;
    dot(13, 17, bright ? "e" : mid ? "E" : "n");
    dot(14, 17, bright ? "e" : "E");
    dot(12, 17, bright ? "E" : "n");
    dot(13, 16, bright ? "E" : "n");
    dot(14, 16, "E");
    dot(13, 18, "E");
    dot(14, 18, bright ? "E" : "n");
    if (bright) {
      dot(13, 17, "e");
    }

    // 煙突の苔アクセントと屋根の曲がり先ハイライト
    dot(17, 3, "L");
    dot(4, 10, "g");
    dot(9, 17, "E");
    return canvas;
  };
})();
return witch_cottage_8bit;
},
function(){
const bandit_camp_8bit = (() => {
  // 山賊の砦　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#f5da8c", S: "#e6b46e", s: "#b88644",
    W: "#fbf0dc", C: "#e6d6c3", c: "#c6b8b8", A: "#988b9b",
    B: "#a86240", b: "#824632", o: "#cf895a", T: "#5c2f2a", K: "#3b1f23",
    R: "#f25750", E: "#c92a38", H: "#ff9c8a", P: "#8d1930",
    O: "#eb5e28", G: "#ffa834", Y: "#fff49c", r: "#b8252b"
  };

  const base = [
    "...LLL..............",
    "..LSSSs...T.........",
    ".LSSSSs...T.........",
    ".TKKKKT...T....W....",
    "..B..B....T...WCc...",
    "..T..T....T..WCCcA..",
    "..BbbB....T.WCCccAA.",
    "..boob....TWCCKccAA.",
    ".o.bb.o.o.TWCKKKcAA.",
    ".BoBoBbbbbWWKKKKcAAo",
    ".BbbobbbTTbWKKKKcAoB",
    ".BoBbbob...bKKKKbBoB",
    ".Bbbobob...KKKKKboob",
    ".BoBbbob...KKKKKBoBB",
    ".Bbbobob...KKKKKboob",
    ".TTTTTTT...TTTT.TTTT"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const flap = Math.floor(t / 6) % 4;
    const fire = Math.floor(t / 4) % 4;

    // 砦本体（見張り台・三角布テント・丸太柵）
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 高い竿の赤い布旗（風にはためく）
    for (let y = 2; y <= 6; y++) dot(12, y, "T");
    const dy = flap === 1 ? -1 : flap === 3 ? 1 : 0;
    dot(13, 2, "H"); dot(14, Math.max(2, 2 + dy), "R");
    dot(13, 3, "R"); dot(14, 3, "E");
    dot(15, Math.max(2, 3 + dy), flap === 2 ? "P" : "R");
    dot(13, 4, "E");
    if (flap !== 0) dot(14, 4, "P");

    // 入口の篝火が赤く燃えて火の粉を飛ばす
    const fx = 12, fy = 18;
    dot(fx, fy - 1 - (fire % 2), fire % 2 === 0 ? "Y" : "G");
    dot(fx - 1, fy, "O"); dot(fx, fy, "Y"); dot(fx + 1, fy, fire === 2 ? "r" : "O");
    dot(fx - 1, fy + 1, "r"); dot(fx, fy + 1, "G"); dot(fx + 1, fy + 1, "O");
    dot(fx - 1, fy + 2, "K"); dot(fx, fy + 2, "T"); dot(fx + 1, fy + 2, "K");
    const sp1 = 15 - (t % 4);
    dot(fx + ((t >> 1) % 3) - 1, sp1, t % 2 === 0 ? "Y" : "G");
    // 丸太柵の尖り先端
    dot(3, 12, "L"); dot(5, 12, "L"); dot(7, 12, "L"); dot(19, 12, "L"); dot(21, 12, "L");
    return canvas;
  };
})();
return bandit_camp_8bit;
},
function(){
const stable_barn_8bit = (() => {
  // 馬小屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#eba869", o: "#cf895a", W: "#a86240", w: "#824632", T: "#5c2f2a",
    K: "#261522", D: "#1d1118",
    h: "#f5da8c", H: "#deb45e", s: "#b88644",
    M: "#928284", C: "#ddd0c6", S: "#4a3f4a",
    Y: "#fff7ba", G: "#ffc844", O: "#cc7a44"
  };

  const base = [
    "........LL........",
    "......LLWWww......",
    ".....LWWwwTTw.....",
    "....LWwWThhHww....",
    "...LWWwWTHHhsTw...",
    "..LWWwwWTTssTTww..",
    ".LWWwwWWTTTTTTwww.",
    "LWWwwWWwwWWwwWWwwT",
    "TToWWoWTooooTWoWTT",
    "..oWWoWTDKKDTWoW..",
    "..oWWoWTDKKDTWoW..",
    "..oWWoWTDKKDTWoW..",
    "..oWWoWTWTTWTWoW..",
    "..oWWoWTWoOWTWoW..",
    "..oWWoWTWOOwTWoW..",
    "..MCCCCWWTTWWCCM..",
    "..SDDDDTTTTTTDDS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const isOpen = t >= 10 && t < 36;
    const sway = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.8);

    // 馬小屋本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 4 + j, r[i]);
    }

    // 軒先の干し草のはみ出し
    dot(11, 7, "h"); dot(12, 7, "H");
    dot(10, 8, "H"); dot(11, 8, "h"); dot(12, 8, "H"); dot(13, 8, "s");
    dot(10, 9, "s"); dot(12, 9, "s");

    // 上下分割の木扉（上の扉が少し開いて奥の暗がりが見える）
    if (isOpen) {
      for (let y = 13; y <= 15; y++) {
        dot(10, y, "T");
        dot(11, y, "D"); dot(12, y, "D");
        dot(13, y, "W");
      }
      dot(14, 13, "o"); dot(14, 14, "W"); dot(14, 15, "w");
      dot(10, 15, "h");
    } else {
      for (let y = 13; y <= 15; y++) {
        dot(10, y, "T");
        dot(11, y, "o"); dot(12, y, "W");
        dot(13, y, "T");
      }
      dot(12, 14, "H");
    }

    // 右の軒先に吊るされたランプ（小さく揺れる）
    dot(16, 12, "S");
    dot(16 + sway, 13, "G");
    dot(16 + sway, 14, "Y");
    dot(15 + sway, 14, "O");
    return canvas;
  };
})();
return stable_barn_8bit;
},
function(){
const stone_crypt_8bit = (() => {
  // 地下墓所の入口　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c5cad9", G: "#9a9ab3", M: "#7b7892", D: "#5c5870", S: "#444056",
    U: "#2f2b3d", K: "#0e0f1c",
    B: "#8190ab", A: "#586480",
    g: "#92bf61", E: "#618f47", e: "#3c6138",
    O: "#f28c28", Y: "#ffca4d", y: "#fff7ba", r: "#c45424",
    c: "#dcf7ff", C: "#78ccff", b: "#3d8cf0"
  };

  const base = [
    ".........GG.........",
    ".......GMMMMD.......",
    ".....GMMgEDMMDS.....",
    "...GMMMDgEDMMMMDS...",
    ".GMMMDMMMMDMMgEMMDS.",
    "LDDDDDDDDDDDDDDDDDDS",
    "..GMDMBBBBBBBMDMMg..",
    "..DMDMKBKBKBKDMDMS..",
    "..GMDMKBKBKBKDMDMD..",
    "..DMDMKBKBKBKDMDMS..",
    "..gMDMKBKBKBKDMDMe..",
    ".GMDMMKBKBKBKDMgMM..",
    ".gEMMMKBKBKBKDMMMM..",
    ".LDDMMDDDDDDDMMMMD..",
    ".GMMMMGMMgEMMMDMMS..",
    ".SSSSSMSSSSSSSMSSS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ph = Math.floor(t / 6) % 4;
    const mist = Math.floor(t / 8) % 6;

    // 霊廟本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 鉄格子の奥から流れ出す淡い青い霧
    const dx = mist % 2;
    for (let x = 9; x <= 14; x++) {
      dot(x, 16, (x + mist) % 2 === 0 ? "C" : "b");
    }
    dot(8 + dx, 17, "c"); dot(10, 17, "C"); dot(12, 17, "c"); dot(14 - dx, 17, "C");
    dot(9, 18, "b"); dot(11, 18, "c"); dot(13, 18, "C");
    dot(10, 19, "C"); dot(12, 19, "c");
    if (mist >= 3) {
      dot(7, 17, "C");
      dot(14, 18, "b");
    } else {
      dot(15, 17, "C");
      dot(8, 18, "b");
    }

    // 鉄格子を一部上から重ねて奥行きを出す
    for (let y = 12; y <= 17; y++) {
      dot(9, y, y < 16 ? "B" : "A");
      dot(11, y, y < 16 ? "B" : "A");
      dot(13, y, y < 16 ? "B" : "A");
    }
    dot(9, 14, "B"); dot(10, 14, "B"); dot(11, 14, "B"); dot(12, 14, "B"); dot(13, 14, "B"); dot(14, 14, "A");

    // 左右の石燭台の小さな炎（揺らめく）
    const drawCandle = (cx, cy, p) => {
      dot(cx, cy + 1, "L");
      dot(cx, cy + 2, "M");
      dot(cx, cy + 3, "S");
      dot(cx, cy, p % 2 === 0 ? "y" : "Y");
      dot(cx, cy - 1, p === 1 ? "r" : "O");
      if (p === 2) dot(cx - 1, cy, "O");
    };
    drawCandle(5, 13, ph);
    drawCandle(18, 13, (ph + 2) % 4);
    return canvas;
  };
})();
return stone_crypt_8bit;
},
function(){
const five_story_pagoda_8bit = (() => {
  // 五重塔　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#fff7ba", Y: "#fff099", G: "#ffc844", O: "#de982b",
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    R: "#ed5b3e", r: "#c9332e", E: "#8a1e2a", d: "#4f1622",
    W: "#dfe6f2", M: "#7b7892", S: "#5c5872", C: "#c5cad9"
  };

  const base = [
    "........G.........",
    "........O.........",
    ".......YGO........",
    "........O.........",
    ".....LLBBNDD......",
    "....LBBBBNNDD.....",
    "......RWRERE......",
    "....LLBBBNBNDD....",
    "...LBBBBBNNNDDD...",
    ".....RWRERERE.....",
    "...LLBBBBNBNBNDD..",
    "..LBBBBBBNNNNDDDD.",
    "....RWRERERERE....",
    "..LLBBBBBNBNBNBNDD",
    ".LBBBBBBBNNNNNNDDD",
    "...RWRERERERERE...",
    ".LLBBBBBBNBNBNBNDD",
    "LBBBBBBBBNNNNNNDDD",
    "..RWRERERERERERE..",
    "..CCMMMMMSSSSSSM.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const gleam = Math.floor(t / 6) % 4;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.7);

    // 塔本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 2 + j, r[i]);
    }

    // 頂上の金の相輪が順にきらめく
    dot(11, 2, gleam === 0 ? "y" : "G");
    dot(11, 3, gleam === 1 ? "y" : "O");
    dot(10, 4, gleam === 2 ? "y" : "Y");
    dot(11, 4, gleam === 2 ? "y" : "G");
    dot(12, 4, "O");
    dot(11, 5, gleam === 3 ? "y" : "O");

    // 各層の反り屋根先の小さな鈴（風に揺れる）
    const bells = [
      [7, 8], [16, 8],
      [6, 11], [17, 11],
      [5, 14], [18, 14],
      [4, 17], [19, 17]
    ];
    for (let k = 0; k < bells.length; k++) {
      const [bx, by] = bells[k];
      const off = k % 2 === 0 ? sw : -sw;
      dot(bx + off, by, gleam === k % 4 ? "y" : "G");
    }

    // 反りの先端をシャープに見せる
    dot(6, 7, "L"); dot(16, 7, "D");
    dot(5, 10, "L"); dot(17, 10, "D");
    dot(4, 13, "L"); dot(18, 13, "D");
    dot(3, 16, "L"); dot(19, 16, "D");
    // 1階の中央扉の強調
    dot(10, 20, "d"); dot(11, 20, "d");
    return canvas;
  };
})();
return five_story_pagoda_8bit;
},
function(){
const onsen_ryokan_8bit = (() => {
  // 温泉旅館　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f2f6fc", L: "#d4dce8", A: "#adb7cc", S: "#828da6",
    G: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    T: "#5c2f2a", w: "#a35432", o: "#cc7a44", t: "#753828", b: "#824632",
    C: "#fbf0dc", c: "#e6d6c3", Y: "#fff7ba", g: "#ffca4d",
    n: "#384c80", l: "#84a2d4", K: "#1f1419", M: "#7b7892"
  };

  const base = [
    "....GBBBBBBBNNDDD...",
    "...GBBBNNNBBBNNDDD..",
    "..GBBNNNBBBNNNDDDD..",
    "..UUUUUUUUUUUUUUUU..",
    "...TCcCTwCwTCcCTT...",
    "...TCgCTwCwTCgCTT...",
    "...TTTTTwwwTTTTTT...",
    "..GBBNNNBBBNNNDDDD..",
    ".UUUUUUUUUUUUUUUUUU.",
    "..oTwTwTnnnlTwTwTt..",
    "..oTwTwTnlnlTwTwTt..",
    "..oTwTwTKKKtTwTwTt..",
    "..oTwTwTKKKtTwTwTt..",
    "..GMMCMMCCCMMCMMMS..",
    "..DDMMDDDDDDMMDDDS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const warm = Math.sin((t / 48) * Math.PI * 2) > 0;
    const steam = Math.floor(t / 8) % 6;

    // 裏手の湯殿から白い湯気がもくもく立ち上る
    const drawCloud = (cx, cy, size) => {
      if (cy < 1 || cy > 11) return;
      dot(cx, cy, "W");
      dot(cx + 1, cy, "S");
      if (size >= 2) {
        dot(cx - 1, cy, "W");
        dot(cx, cy - 1, "W");
        dot(cx + 1, cy - 1, "A");
      }
      if (cy > 8) dot(cx + 1, cy + 1, "S");
    };
    drawCloud(3 + (steam % 2), 10 - steam, steam < 4 ? 2 : 1);
    const st2 = (steam + 3) % 6;
    drawCloud(4 - (st2 % 2), 10 - st2, st2 < 3 ? 2 : 1);

    // 旅館本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // 二階の障子窓が温かく揺らぐ
    dot(6, 11, warm ? "Y" : "C"); dot(7, 11, warm ? "g" : "c");
    dot(10, 11, warm ? "g" : "C");
    dot(14, 11, warm ? "Y" : "C"); dot(15, 11, warm ? "g" : "c");

    // 玄関の紺の暖簾（すそがわずかに揺れる）
    const sw = Math.floor(t / 12) % 2;
    dot(10, 15, "n"); dot(11, 15, "l"); dot(12, 15, "n"); dot(13, 15, "n");
    dot(10 + (sw ? 1 : 0), 16, "l"); dot(11, 16, "n"); dot(12, 16, "l"); dot(13, 16, "n");

    // 右の石垣と屋根の反り
    dot(2, 13, "G"); dot(20, 13, "D");
    return canvas;
  };
})();
return onsen_ryokan_8bit;
}
]);
