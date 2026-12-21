window.pixelBatch("2631-8bit",[
function(){
const flower_shop_8bit = (() => {
  // 花屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#b4ebc0", g: "#74cc8c", G: "#459c6c", D: "#2c6b4d", d: "#1d4234",
    W: "#fff2df", C: "#fbf0dc", c: "#e9d8c4", A: "#c8b8b6", S: "#968696",
    q: "#ccfaff", Q: "#65d1d4", b: "#2e95a1",
    T: "#a35432", t: "#753828",
    R: "#f25750", Y: "#ffd147", P: "#f799b4", p: "#ffd4e1", e: "#3a874d", Z: "#ffffff"
  };

  const base = [
    ".GGGGLLLLGGGGLLLL.",
    ".ggggWWWWggggWWWW.",
    ".DDDDWWWWDDDDWWWW.",
    "..CWCCCCCCCCCCCA..",
    "..CWZqqqqQQTbTTA..",
    "..CWqQqqQQQTbTTA..",
    "..CWQQQQQQQTbTTA..",
    "..CWRPYYRPeTTTTA..",
    "..CWeGGGGGeTTtTA..",
    "..CWTTTTTTTttttA..",
    "..CSTTTTTTTSSSSS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const breeze = Math.sin((t / 48) * Math.PI * 2) > 0.25 ? 1 : 0;
    const petal = Math.floor(t / 6) % 8;

    // 上部の淡いクリーム色のパラペット壁（明るい背景対策で右下に青灰影）
    for (let x = 4; x <= 19; x++) {
      dot(x, 6, x < 16 ? "W" : "S");
      dot(x, 7, x < 14 ? "C" : "A");
    }
    dot(19, 6, "S"); dot(19, 7, "S");

    // 店舗本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 8 + j, r[i]);
    }

    // 縞ひさしの端が風にそよぐ
    if (breeze) {
      dot(3, 10, "D"); dot(4, 11, "g"); dot(5, 11, "G");
      dot(19, 10, "L"); dot(20, 11, "S");
    }
    // 木棚の赤と黄の花鉢（くっきり可愛く）
    dot(7, 15, "R"); dot(8, 15, "P"); dot(9, 15, "Y"); dot(10, 15, "Y"); dot(11, 15, "R");
    dot(7, 16, "e"); dot(8, 16, "G"); dot(9, 16, "e"); dot(10, 16, "G"); dot(11, 16, "e");

    // 窓のドアのガラスハイライト
    dot(15, 12, "q"); dot(15, 13, "Q"); dot(16, 15, "Y");

    // 花棚から舞う小さな桃色の花びら一枚
    const pPts = [
      [8, 14], [9, 13], [10, 14], [11, 15],
      [12, 16], [13, 17], [14, 18], [13, 19]
    ];
    const [px, py] = pPts[petal];
    dot(px, py, petal % 2 === 0 ? "p" : "P");
    return canvas;
  };
})();
return flower_shop_8bit;
},
function(){
const cafe_bistro_8bit = (() => {
  // 街角のカフェ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#928284", S: "#3a4159",
    T: "#5c2f2a", w: "#a86240", b: "#824632", o: "#cc7a44", t: "#3b1f23",
    W: "#fff2df", C: "#fbf0dc", c: "#e9d8c4", D: "#c8b8b6", d: "#968696",
    G: "#ffca4d", Y: "#fff7ba", O: "#f28c28",
    s: "#f2f6fc", a: "#d4dce8", u: "#adb7cc"
  };

  const base = [
    "......ASSSSM......",
    "......ZLLLLMAM....",
    "......MSSSSMAM....",
    "..TTTTTTbbbbTTTT..",
    ".oWCoWCoWCoWCoWCo.",
    ".TCbTCbTCbTCbTCbT.",
    "..CWWCWWCWWCWWCA..",
    "..CTYGTWWTwwWCLA..",
    "..CTOGTWWTwwWCDA..",
    "..CTTTTWWToWwCLA..",
    "..CooOWWWTwwWCDA..",
    "..CTTTWWWTwwWCLA..",
    "..SSSSSSSSSSSSSS.."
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
    const st = Math.floor(t / 8) % 6;

    // 屋根上カップ形看板から昇る白い湯気
    const sy1 = 6 - (st % 5);
    if (sy1 >= 2) {
      dot(10 + (st % 2), sy1, "s");
      dot(11 + (st % 2), sy1, "a");
    }
    const sy2 = 6 - ((st + 2) % 5);
    if (sy2 >= 2) {
      dot(12 - (st % 2), sy2, "s");
      if (sy2 > 2) dot(12 - (st % 2), sy2 - 1, "u");
    }

    // 店舗本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 7 + j, r[i]);
    }

    // 暖色窓の灯りの揺らぎ
    dot(6, 14, warm ? "Y" : "G"); dot(7, 14, warm ? "G" : "O");
    dot(6, 15, warm ? "G" : "O"); dot(7, 15, "O");

    // 扉の取っ手
    dot(11, 16, "G");

    // 店先の小さな丸テーブル（右側）
    dot(16, 16, "Z"); dot(17, 16, "L"); dot(18, 16, "A");
    dot(17, 17, "T"); dot(17, 18, "T");
    dot(16, 18, "t"); dot(18, 18, "t");
    // 椅子とカップ
    dot(17, 15, "w");
    return canvas;
  };
})();
return cafe_bistro_8bit;
},
function(){
const used_bookstore_8bit = (() => {
  // 古書店　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#cf895a", o: "#cc7a44", W: "#a86240", w: "#824632", T: "#5c2f2a", K: "#3b1f23",
    g: "#8cd9b2", G: "#4fb08a", E: "#2d826c", D: "#1f594f", U: "#183736",
    C: "#e6d6c3", c: "#fbf0dc",
    R: "#f25750", Y: "#ffd147", B: "#578cd6", V: "#995dc4", Z: "#fff7ba",
    S: "#3a4159", M: "#6d5e64"
  };

  const base = [
    "...LWWWWWWWWWWwwT...",
    "..LWWwwWWwwWWwwTTT..",
    ".LWWwwWWwwWWwwTTTTT.",
    ".DDDDDDDDDDDDDDDDDD.",
    "..GEEEEGEEEEEEEEED..",
    "..GECCCGEEEEEEEEEU..",
    "..GEcTcGEEZZZZZEEU..",
    "..GEcTcGEEZZZZZEEU..",
    "..GECCCGEEEEEEEEEU..",
    "..GEEEEGTRBYRVBGEU..",
    "..GEEEEGTBVRBYRGEU..",
    "..GEEEEGTTTTTTTTTU..",
    "..DUUUUDUUUUUUUUUD..",
    "..SSSSSSSSSSSSSSSS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);
    const glow = Math.floor(t / 12) % 2 === 0;

    // 店舗本体（x=2..19 の18px = 81.8%）
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(1 + i, 5 + j, r[i]);
    }

    // 深い緑の扉に掛かる小さな吊り札（左右に揺れる）
    dot(6, 11, "K");
    dot(5 + sw, 12, "Y");
    dot(6 + sw, 12, "c");
    dot(5 + sw, 13, "o");
    dot(6 + sw, 13, "Y");

    // 店内の黄色いランプが温かく点く
    for (let y = 11; y <= 12; y++) {
      for (let x = 11; x <= 15; x++) {
        dot(x, y, glow ? (y === 11 && x < 15 ? "Z" : "Y") : "c");
      }
    }
    dot(13, 11, glow ? "Z" : "Y");
    dot(14, 12, "Y");

    // 木棚のカラフルな背表紙
    dot(10, 14, "R"); dot(11, 14, "Y"); dot(12, 14, "B"); dot(13, 14, "V"); dot(14, 14, "R"); dot(15, 14, "Y"); dot(16, 14, "B");
    dot(10, 15, "B"); dot(11, 15, "V"); dot(12, 15, "R"); dot(13, 15, "Y"); dot(14, 15, "B"); dot(15, 15, "g"); dot(16, 15, "R");
    return canvas;
  };
})();
return used_bookstore_8bit;
},
function(){
const convenience_store_8bit = (() => {
  // コンビニエンスストア　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#1a1a2e",
    G: "#459c6c", g: "#74cc8c", D: "#2c6b4d",
    O: "#f28c28", Y: "#ffca4d",
    q: "#ccfaff", Q: "#65d1d4", c: "#54b7e8", b: "#2a7bb0", d: "#1c3b4a"
  };

  const base = [
    "WWWWWWWWWWWWWWWWWWWW",
    "LLLLLLLLLLLLLLLLLLLL",
    "ggggGGGGGGGGGGGGGGDD",
    "OOOOOOOOOOOOOOOOOOOO",
    "WWWWWWWWWWWWWWWWWWWW",
    ".LQZqqQcQqqQcZqQqQL.",
    ".LQqqQQcQqqQcQqqQQL.",
    ".LQZQQQcQqqQcZQQQQL.",
    ".LQQQQQbQqqQbQQQQQL.",
    ".LcYYYYbQqqQbYYYYcL.",
    ".LcYYYYbQqqQbYYYYcL.",
    ".LMMMMMMAAAAAMMMMML.",
    "AAAAAAAAAAAAAAAAAAAA"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const open = t >= 12 && t < 36 ? (t >= 18 && t < 30 ? 2 : 1) : 0;
    const spark = Math.floor(t / 6) % 4;

    // 店舗本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // 上端の明るい青灰エッジ（白背景に埋もれないよう左右下に陰）
    for (let x = 2; x <= 21; x++) dot(x, 6, x < 18 ? "Z" : "A");

    // 店内の白い照明がきらめく
    dot(5 + spark * 1, 11, "Z");
    dot(18 - spark * 1, 11, "Z");
    if (spark % 2 === 0) {
      dot(7, 12, "Z"); dot(16, 12, "Z");
    }

    // 中央の自動ドアが左右にすっと開いて閉じる
    for (let y = 11; y <= 16; y++) {
      if (open === 0) {
        dot(10, y, "Q"); dot(11, y, "b"); dot(12, y, "b"); dot(13, y, "Q");
      } else if (open === 1) {
        dot(10, y, "b"); dot(11, y, "W"); dot(12, y, "W"); dot(13, y, "b");
      } else {
        dot(9, y, "b"); dot(10, y, "W"); dot(11, y, "Z"); dot(12, y, "Z"); dot(13, y, "W"); dot(14, y, "b");
      }
    }
    // 自動ドア上枠
    dot(10, 11, "d"); dot(11, 11, "d"); dot(12, 11, "d"); dot(13, 11, "d");
    // 縁の影
    for (let x = 2; x <= 21; x++) dot(x, 19, "M");
    return canvas;
  };
})();
return convenience_store_8bit;
},
function(){
const train_station_building_8bit = (() => {
  // 木造駅舎　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    H: "#ff8c78", R: "#e8514d", r: "#c22d3e", E: "#8e1f36", d: "#5e192d",
    W: "#fffdf5", C: "#fbf0dc", c: "#e6d6c3", A: "#c6b8b8", M: "#988b9b", S: "#6e6073",
    T: "#5c2f2a", K: "#2b1e24",
    q: "#b8f0ff", B: "#54b7e8", b: "#2a7bb0",
    Y: "#fff7ba", G: "#ffca4d", O: "#f28c28", Z: "#ffffff", g: "#91a1bd"
  };

  const base = [
    ".........RR.........",
    "........HRRr........",
    "..HHHHHHRRRrRRRRRR..",
    ".HRRRRRRWWWWRRRRRr..",
    ".RRRRRRWWWWWWRRRrrE.",
    "HRRRRRrWWWWWWrRRrrEE",
    "dEEEEEErWWWWrEEEEEEd",
    "..CCACCCCCCCCCCCAM..",
    "..TCqCTCYGGYCTqBCT..",
    "..TCBCTCYOOYCTbBCT..",
    "..TCCCTCYOOYCTCCCT..",
    "..TCcCTCGKKGCTcCCT..",
    "..TCTCTCKKKKCTCTCT..",
    "..gMMMMMMMMMMMMMMg..",
    "..SSSSSSSSSSSSSSSS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const hand = Math.floor(t / 12) % 4;
    const warm = Math.sin((t / 48) * Math.PI * 2) > 0;

    // 駅舎本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 中央の大きな丸時計（長針が少し進む）
    const cx = 11, cy = 10;
    dot(cx, cy - 1, "g"); dot(cx + 1, cy - 1, "g");
    dot(cx - 1, cy, "W"); dot(cx, cy, "Z"); dot(cx + 1, cy, "Z"); dot(cx + 2, cy, "A");
    dot(cx - 1, cy + 1, "W"); dot(cx, cy + 1, "Z"); dot(cx + 1, cy + 1, "W"); dot(cx + 2, cy + 1, "A");
    dot(cx, cy + 2, "M"); dot(cx + 1, cy + 2, "M");
    // 中心軸と長針
    dot(cx, cy, "K");
    if (hand === 0) dot(cx, cy - 1, "K");
    else if (hand === 1) dot(cx + 1, cy, "K");
    else if (hand === 2) dot(cx + 1, cy + 1, "K");
    else dot(cx - 1, cy, "K");

    // 改札口の丸い電灯が温かくともる
    dot(11, 13, warm ? "Y" : "G");
    dot(12, 13, warm ? "G" : "O");
    // 改札口の内側光
    dot(11, 14, warm ? "G" : "O");
    dot(12, 14, warm ? "Y" : "G");

    // 屋根の上端と右下影
    dot(4, 7, "H"); dot(19, 10, "d");
    return canvas;
  };
})();
return train_station_building_8bit;
},
function(){
const airport_terminal_8bit = (() => {
  // 空港ターミナル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#edf4ff", L: "#dfe6f2", A: "#c2cfe3", M: "#91a1bd", S: "#667491",
    c: "#b8f0ff", B: "#54b7e8", b: "#2a7bb0", N: "#3a62ab", d: "#132c47",
    Y: "#fff7ba", G: "#ffca4d", K: "#1a1a2e"
  };

  const base = [
    ".....WWLLLLAA.......",
    "...WWLLLLAAAMM......",
    "..WLLAAAMMMMAAAM....",
    ".WLAAAMSSSSSSMAAM...",
    "WLLAMMMMMMMMMMMMAAM.",
    ".SBBBBBBbBBBBBBBS...",
    ".SBcBBBcBbBBcBBBS...",
    ".SBBBBBBbBBBBBBBSAAA",
    ".SBbBBBbBbBBbBBBSMMM",
    ".SBBBBBBbBBBBBBBSAA.",
    ".SbBBdBBbBBdBBBbSM..",
    ".SBBBBBBbBBBBBBBS...",
    ".SSSSSSSSSSSSSSSS..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const guide = Math.floor(t / 6) % 8;
    const sheen = Math.floor(t / 4) % 14;

    // 空港ターミナル本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // 屋根縁の誘導灯（左から右へ順に点滅）
    for (let i = 0; i < 8; i++) {
      const lx = 4 + i * 2;
      const on = i === guide || i === (guide + 1) % 8;
      dot(lx, 10, on ? (i === guide ? "Y" : "G") : "S");
    }

    // ガラス面に斜めに走る光沢
    for (let y = 11; y <= 17; y++) {
      for (let x = 4; x <= 17; x++) {
        if ((x - 4) + (y - 11) === sheen) {
          dot(x, y, (x + y) % 2 === 0 ? "Z" : "c");
        }
      }
    }

    // 右へ伸びる搭乗橋の窓と支脚
    dot(19, 13, "Z"); dot(20, 13, "L"); dot(21, 13, "M");
    dot(19, 14, "b"); dot(20, 14, "b"); dot(21, 14, "S");
    dot(20, 15, "M"); dot(20, 16, "S"); dot(20, 17, "S"); dot(20, 18, "d");
    return canvas;
  };
})();
return airport_terminal_8bit;
},
function(){
const power_plant_8bit = (() => {
  // 火力発電所　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f7faff", L: "#d4dce8", A: "#c2cfe3", M: "#8190ab", S: "#586480", D: "#3a4159", U: "#232638",
    R: "#c92a38", H: "#ff9c8a", r: "#541428",
    c: "#dcffff", C: "#6ef5ff", b: "#1fc2db", B: "#1d4d75",
    G: "#c5cad9", g: "#7b7892", Z: "#ffffff"
  };

  const base = [
    "............LW...LW.",
    "............HR...HR.",
    "............LW...LW.",
    "............HR...HR.",
    "............LW...LW.",
    "............HR...HR.",
    "..AAAAAAAAAAAALWAWLA",
    "..AMMMMMMMMMMMMSMSMS",
    "..AMBMAMBMAMBMMMSMS.",
    "..AMSMAMSMAMSMMMSMS.",
    ".DMMMMMBMBMBMMMMSMS.",
    ".DUCCUMMMMMMMMSMSMS.",
    ".DUMMUMBMAMBMMMSMS..",
    ".DUCCUMSMAMSMMMSMS..",
    ".DSSSSSSSSSSSSSSSD.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const st = Math.floor(t / 8) % 6;
    const pulse = Math.floor(t / 6) % 2 === 0;

    // 2本の赤白煙突から白い水蒸気がゆっくり昇る
    const drawSteam = (sx, sy, big) => {
      if (sy < 1 || sy > 7) return;
      dot(sx, sy, "Z");
      dot(sx + 1, sy, "A");
      if (big && sy > 1) {
        dot(sx, sy - 1, "W");
        dot(sx + 1, sy - 1, "M");
      }
    };
    const y1 = 6 - (st % 5);
    const y2 = 6 - ((st + 2) % 5);
    drawSteam(14 + (st % 2), y1, st < 4);
    drawSteam(19 + ((st + 1) % 2), y2, ((st + 2) % 6) < 4);

    // 建屋と煙突本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // 煙突の赤白縞模様をはっきり描き直す
    for (let y = 7; y <= 12; y++) {
      const isRed = (y - 7) % 2 === 1;
      dot(14, y, isRed ? "H" : "W");
      dot(15, y, isRed ? "R" : "A");
      dot(19, y, isRed ? "H" : "W");
      dot(20, y, isRed ? "R" : "A");
    }

    // 左の変圧鉄枠部が青く光る
    dot(4, 18, pulse ? "c" : "C"); dot(5, 18, pulse ? "C" : "b");
    dot(4, 20, pulse ? "C" : "b"); dot(5, 20, pulse ? "c" : "C");
    dot(4, 19, "S"); dot(5, 19, pulse ? "b" : "B");
    return canvas;
  };
})();
return power_plant_8bit;
},
function(){
const solar_power_station_8bit = (() => {
  // 太陽光発電所　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#8ec2f5", B: "#5470a8", b: "#3a62ab", N: "#253159", D: "#1a1a2e",
    W: "#f7faff", C: "#dfe6f2", A: "#c2cfe3", M: "#929db8", S: "#3a4159",
    g: "#ddffdf", G: "#8cf0ac", e: "#23593d",
    c: "#dcf7ff", Z: "#ffffff"
  };

  const base = [
    "...ABBBBBBBBBBB.....",
    "..ALBLBLBLBLBLBD....",
    "..ANBNBNBNBNBNBD....",
    "...S..........S.....",
    "..ABBBBBBBBBBBB.WWWW",
    ".ALBLBLBLBLBLBD.WCCM",
    ".ANBNBNBNBNBNBD.WCCM",
    "..S..........S..WCgM",
    ".ABBBBBBBBBBBBB.WCCM",
    "ALBLBLBLBLBLBLD.WASM",
    "ANBNBNBNBNBNBBD.WASM",
    "SSSSSSSSSSSSSSSSSSSS"
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sweep = Math.floor(t / 3) % 16;
    const blink = (t % 24) < 12;

    // 太陽電池パネル3列と白い制御小屋
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // パネル表面を斜めに横切る白い光沢帯
    const bands = [
      [4, 16, 7, 8],
      [3, 15, 11, 12],
      [2, 15, 15, 16]
    ];
    for (const [x0, x1, y0, y1] of bands) {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if ((x - 2) + (y - 7) === sweep) {
            dot(x, y, (x + y) % 2 === 0 ? "Z" : "c");
          }
        }
      }
    }

    // 制御小屋の緑ランプが規則的に点滅
    dot(20, 12, blink ? "g" : "e");
    dot(20, 13, blink ? "G" : "e");
    if (blink) dot(19, 12, "G");

    // 制御小屋の屋根エッジ影
    dot(18, 9, "C"); dot(19, 9, "A"); dot(20, 9, "A"); dot(21, 9, "M");
    // 接地陰
    for (let x = 2; x <= 21; x++) dot(x, 18, x < 17 ? "M" : "S");
    return canvas;
  };
})();
return solar_power_station_8bit;
},
function(){
const zoo_entrance_8bit = (() => {
  // 動物園の正門　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#b4ebc0", g: "#74cc8c", G: "#459c6c", D: "#2c6b4d", d: "#1f594f",
    Y: "#ffd147", y: "#fff29c", O: "#dba127",
    S: "#f5d7a8", s: "#e0b37e", M: "#bf8a5c", B: "#976444", T: "#6c4333",
    b: "#2a7bb0", W: "#edf4ff", A: "#c2cfe3", m: "#8190ab", U: "#586480",
    R: "#f25750", r: "#c92a38", H: "#ff9c8a"
  };

  const base = [
    ".....LLLLGGGGGG.....",
    "...LLggGGYYGGggDD...",
    "..LggGGDDDDDDGGggD..",
    ".LgGD..........DgGD.",
    ".SssM..........MssB.",
    ".sMBS..........SBMB.",
    ".SssM.AWWW.....MssB.",
    ".sMBS.AbBb.....SBMB.",
    ".SssM.AWWW.....MssB.",
    ".sMBS.SSSS..m..SBMB.",
    ".SssM.SSSS.mUm.MssB.",
    ".BBBBBBBBBBBBBBBBBB."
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
    const spin = Math.floor(t / 12) % 4;

    // 門本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // アーチ中央の黄の丸紋章
    dot(11, 7, "y"); dot(12, 7, "Y");
    dot(11, 8, "Y"); dot(12, 8, "O");

    // アーチ両脇の赤・黄の小旗（風にはためく）
    const drawFlag = (fx, fy, c1, c2, ph) => {
      dot(fx, fy, "T"); dot(fx, fy + 1, "T"); dot(fx, fy + 2, "T");
      const dy = ph === 1 ? -1 : 0;
      dot(fx + 1, fy, c1);
      dot(fx + 2, Math.max(3, fy + dy), c2);
      if (ph !== 2) dot(fx + 1, fy + 1, c2);
    };
    drawFlag(6, 4, "H", "R", flap);
    drawFlag(16, 4, "y", "Y", (flap + 2) % 4);

    // 入口中央の回転バー（ゆっくり一回転）
    const gx = 14, gy = 16;
    dot(gx, gy, "U");
    dot(gx, gy + 1, "U");
    if (spin === 0) {
      dot(gx - 1, gy, "W"); dot(gx + 1, gy, "A");
    } else if (spin === 1) {
      dot(gx - 1, gy - 1, "W"); dot(gx + 1, gy + 1, "A");
    } else if (spin === 2) {
      dot(gx, gy - 1, "W");
    } else {
      dot(gx + 1, gy - 1, "W"); dot(gx - 1, gy + 1, "A");
    }

    // 切符売り場の青い小窓とカウンター
    dot(9, 13, "b"); dot(10, 13, "W"); dot(11, 13, "b");
    return canvas;
  };
})();
return zoo_entrance_8bit;
},
function(){
const concert_hall_8bit = (() => {
  // コンサートホール　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    c: "#b8f0ff", B: "#54b7e8", b: "#2a7bb0", d: "#132c47",
    y: "#fff7ba", G: "#ffca4d", O: "#de982b"
  };

  const base = [
    ".......AAMMMM.......",
    "....AALLLMMAAAM.....",
    "..AALLLLAAAAMMMMS...",
    ".WWLLLLAAAAMMMMMMS..",
    "WLAAAMMMMAAAAMMMMMS.",
    "ASSSSSSSSSSSSSSSSSS.",
    "..SBBbBBbGGbBBbBBS..",
    "..SBcBccBGYBccBcBS..",
    "..SBBbBBbOObBBbBBS..",
    "..SBbBbbBddBbbBbBS..",
    "..SBBbBBbBBbBBbBBS..",
    "..LLLLLLLLLLLLLLLL..",
    ".MMMMMMMMMMMMMMMMMM."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const ch = Math.floor(t / 8) % 6;
    const bright = ch % 2 === 0;

    // ホール本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 6 + j, r[i]);
    }

    // 屋根縁の灯りが左から右へ順にともる
    const lights = [3, 6, 9, 12, 15, 18];
    for (let i = 0; i < lights.length; i++) {
      const on = i === ch || i === (ch + 1) % 6;
      dot(lights[i], 11, on ? "y" : "S");
    }

    // ガラス奥の金のシャンデリア光が柔らかく明滅
    dot(11, 13, bright ? "y" : "G"); dot(12, 13, bright ? "Z" : "G");
    dot(10, 14, bright ? "G" : "O"); dot(11, 14, bright ? "y" : "G");
    dot(12, 14, bright ? "G" : "O");
    dot(6, 13, bright ? "G" : "c"); dot(17, 13, bright ? "G" : "c");

    // 扇形の白屋根ハイライト
    dot(9, 6, "Z"); dot(10, 6, "Z"); dot(13, 6, "A");
    return canvas;
  };
})();
return concert_hall_8bit;
}
]);
