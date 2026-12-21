window.pixelBatch("2621-8bit",[
function(){
const tea_house_8bit = (() => {
  // 茶室　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#eba869", o: "#cc7a44", R: "#a35432", r: "#753828", d: "#4d2424",
    W: "#fbf0dc", C: "#e6d6c3", c: "#c6b8b8", A: "#988b9b",
    B: "#a86240", b: "#824632", T: "#5c2f2a", K: "#3b1f23",
    g: "#618f47", G: "#3c6138", M: "#928284", S: "#4a3f4a",
    Y: "#fff7ba", y: "#ffca4d", O: "#f28c28",
    q: "#c4f0ff", Q: "#63c0eb", Z: "#ffffff"
  };

  const base = [
    "...LoRRRRRrrrrrr..",
    "..LoRRRRRrrrrrddd.",
    ".LoRRRRRRrrrrdddd.",
    "LoRRRRRRrrrrdddddd",
    "dTTTTTTTTTTTTTTTTd",
    "..CWCWCCWCCWCCWC..",
    "..CWCBBBBBWCCWCW..",
    "..CWCbTTbWCWYyWW..",
    "..CWCBKKBWCyYOWW..",
    "..CWCBKKBWCWYyWW..",
    "..CWCBTTBWCCWWCW..",
    "..CWCBBBBBWCCWCW..",
    "..AMAMMMAMgGMSMA..",
    "..SDDDDDDDGGSDDS.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const glow = Math.sin((t / 48) * Math.PI * 2);
    const drop = Math.floor(t / 6) % 8;

    // 茶室本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 6 + j, r[i]);
    }

    // 丸窓の障子がほのかに明るくなる
    const hi = glow > 0.2 ? "Y" : glow > -0.3 ? "y" : "W";
    const mid = glow > 0.2 ? "y" : "O";
    dot(14, 13, hi); dot(15, 13, mid);
    dot(13, 14, hi); dot(14, 14, glow > 0 ? "Y" : "y"); dot(15, 14, mid); dot(16, 14, "b");
    dot(14, 15, mid); dot(15, 15, "b");
    // 竹格子の縦筋
    dot(14, 13, "b");
    dot(14, 15, "b");

    // 軒先から落ちる一滴の雨粒
    if (drop < 6) {
      const ry = 10 + drop * 2;
      if (ry <= 20) {
        dot(20, ry, drop === 0 ? "Z" : "q");
        if (ry + 1 <= 20) dot(20, ry + 1, "Q");
      }
    } else if (drop === 6) {
      // 小さな波紋
      dot(19, 20, "q"); dot(21, 20, "q"); dot(20, 21, "Q");
    } else {
      dot(20, 20, "Q");
    }

    // 右の石基礎・苔
    dot(11, 19, "g"); dot(12, 19, "G");
    dot(5, 19, "S");
    return canvas;
  };
})();
return tea_house_8bit;
},
function(){
const castle_gatehouse_8bit = (() => {
  // 城の大手門　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    y: "#fff099", G: "#ffc844",
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    W: "#f7faff", C: "#dfe6f2", A: "#bcc6dc", M: "#929db8",
    g: "#9ea0b6", m: "#7b7892", s: "#5c5872", d: "#444056", u: "#2f2b3d",
    T: "#5c2f2a", w: "#a86240", o: "#cf895a", K: "#14111d", Z: "#ffffff"
  };

  const base = [
    "..G..............G..",
    "..LBBBBBBBBBBBBNND..",
    ".LBBBNNNBBBNNNBBDDD.",
    "LBBNNNBBBNNNBBBDDDDD",
    "UUUUUUUUUUUUUUUUUUUU",
    "..CWWCWWWCWWWCWWAM..",
    "..CWUWCWUWACWUWASM..",
    "..CWWCWWWCWWWCWWAM..",
    "..CCCCCCCCCCCCCCAM..",
    ".ggmsmsdKKKKdsmssdg.",
    ".mgsmdsdKKKKdsdmsmd.",
    ".gmsmsdsKKKKdsdsmgs.",
    ".mgsdsmwKKKKwmdsmsd.",
    ".gmssmdwKKKKwmsdsmd.",
    ".mgsmdswKKKKwsmsdsm.",
    ".dudddudKKKKduududu."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const open = t >= 10 && t < 34 ? (t >= 16 && t < 28 ? 2 : 1) : 0;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.9);

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 屋根両端の金飾り（しゃちほこ風）
    dot(4, 4, "y"); dot(4, 5, "G");
    dot(19, 4, "y"); dot(19, 5, "G");

    // 中央の大きな木の門扉（左右に開いて閉じる）
    const lx0 = 10, rx0 = 13;
    for (let y = 14; y <= 19; y++) {
      dot(10, y, "K"); dot(11, y, "K"); dot(12, y, "K"); dot(13, y, "K");
      if (open === 0) {
        dot(10, y, "w"); dot(11, y, "o");
        dot(12, y, "w"); dot(13, y, "T");
      } else if (open === 1) {
        dot(10, y, "w");
        dot(13, y, "w");
      }
    }
    if (open === 0) {
      dot(11, 17, "G"); dot(12, 17, "G");
    } else if (open === 1) {
      dot(lx0, 17, "G"); dot(rx0, 17, "G");
    } else {
      dot(9, 14, "o"); dot(9, 15, "w"); dot(9, 16, "o"); dot(9, 17, "G"); dot(9, 18, "w"); dot(9, 19, "T");
      dot(14, 14, "w"); dot(14, 15, "o"); dot(14, 16, "w"); dot(14, 17, "G"); dot(14, 18, "o"); dot(14, 19, "T");
    }

    // 軒下に下がる白い提灯（風に揺れる）
    dot(8, 13, "T");
    dot(8 + sw, 14, "Z");
    dot(8 + sw, 15, "A");
    dot(15, 13, "T");
    dot(15 + sw, 14, "Z");
    dot(15 + sw, 15, "A");

    // 基礎の青灰影
    dot(3, 20, "u"); dot(20, 20, "u");
    return canvas;
  };
})();
return castle_gatehouse_8bit;
},
function(){
const machiya_townhouse_8bit = (() => {
  // 京町家　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    P: "#8d87a6", p: "#655f7d", s: "#48435e", d: "#302c40", k: "#1f1c2b",
    W: "#fbf0dc", C: "#e6d6c3", c: "#c6b8b8", A: "#988b9b",
    T: "#5c2f2a", w: "#753828", o: "#cc7a44", K: "#24181a",
    Y: "#ffca4d", O: "#f28c28", g: "#9ea0b6", M: "#7b7892", S: "#433e54"
  };

  const base = [
    "...LBBBBBBBBBBNNDD..",
    "..LBBBNNNBBBBNNDDD..",
    ".LBBBNNNBBBBNNDDDDD.",
    ".UUUUUUUUUUUUUUUUUU.",
    "..psdkpsssskpssspd..",
    "..pdkWCWCWCWCsCspd..",
    "..pdkWOBOBOWCsOspd..",
    "..pdkssssssskssspd..",
    "..LBBBBBBBBBBNNDDD..",
    ".LBBNNNBBBBNNNDDDDD.",
    "UUUUUUUUUUUUUUUUUUUU",
    "..oTwTwTwTwToTTTTT..",
    "..oTwTwTwTwToTwwwT..",
    "..oTwTwTwTwToTwwwT..",
    "..oTwTwTwTwToTKKKT..",
    "..oTwTwTwTwToTKKKT..",
    "..gMMMgMMMgMMMgMMS..",
    "..SSSMSSSSMSSSSMSS.."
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
    const sw = Math.floor(t / 12) % 2;

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 格子越しにともる柔らかな橙の灯り
    for (let x = 5; x <= 11; x += 2) {
      dot(x, 16, warm ? "Y" : "O");
      dot(x, 17, "O");
      dot(x, 18, warm ? "O" : "w");
    }
    // 二階虫籠窓のほんのり灯り
    dot(7, 10, warm ? "Y" : "C");
    dot(9, 10, warm ? "O" : "C");
    dot(11, 10, warm ? "Y" : "C");
    dot(15, 10, warm ? "O" : "C");

    // 玄関の茶色の暖簾（ふわりと揺れる）
    dot(15, 15, "o"); dot(16, 15, "w"); dot(17, 15, "o");
    dot(15, 16, "w"); dot(16, 16, "T"); dot(17, 16, "w");
    if (sw === 0) {
      dot(15, 17, "o"); dot(16, 17, "w"); dot(17, 17, "o");
    } else {
      dot(15, 17, "w"); dot(16, 17, "o"); dot(17, 17, "o");
      dot(18, 16, "w");
    }
    // 漆喰アクセント
    dot(4, 8, "C"); dot(19, 8, "A");
    return canvas;
  };
})();
return machiya_townhouse_8bit;
},
function(){
const ramen_shop_8bit = (() => {
  // ラーメン屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    W: "#eba869", o: "#cc7a44", b: "#a35432", T: "#753828", K: "#4d2424",
    R: "#f25750", r: "#c92a38", H: "#ff9c8a", E: "#8d1930",
    Y: "#fff49c", G: "#ffca4d", C: "#fff2df",
    s: "#f2f6fc", a: "#d4dce8", A: "#adb7cc", S: "#828da6",
    M: "#91a1bd", m: "#586480", d: "#3a4159"
  };

  const base = [
    "...LBBBBBBBNNDDD..",
    "..LBBBNNNBBBNNDDD.",
    ".UUUUUUUUUUUUUUUU.",
    "..KWbWbWbWbWbWbo..",
    "..KWbRRRRRRRREbo..",
    "..KWbRrrRrrRrEboM.",
    "..KWbRbWbWbWbbboMd",
    "..KWbRbTbTbTbbo.m.",
    "..KWbRbTbTbTbbo...",
    "..KWbRbWbWbWbbo...",
    "..KWbRbTbTbTbbo...",
    "..KWbGGGGGGGGbo...",
    "..KMMmMMMMMMMmM...",
    "..dSSdSSSSSSSdS..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const lift = Math.floor(t / 12) % 2;
    const st = Math.floor(t / 6) % 6;
    const lantern = Math.floor(t / 8) % 2 === 0;

    // 店舗本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 7 + j, r[i]);
    }

    // 赤い暖簾（風で下から持ち上がる）
    for (let x = 7; x <= 14; x++) {
      dot(x, 11, x % 3 === 0 ? "H" : "R");
      if (lift === 0) {
        dot(x, 12, x % 2 === 0 ? "R" : "r");
        dot(x, 13, x % 3 === 1 ? "b" : "E");
      } else {
        dot(x, 12, x % 2 === 0 ? "H" : "R");
        // 下から持ち上がって隙間が見える
        dot(x, 13, x % 2 === 0 ? "K" : "Y");
      }
    }

    // 引き戸越しの暖かな光
    dot(8, 15, "Y"); dot(10, 15, "G"); dot(12, 15, "Y");
    dot(8, 16, "G"); dot(12, 16, "G");

    // 軒下の赤提灯
    dot(16, 10, "K");
    dot(16, 11, "H"); dot(17, 11, "R");
    dot(16, 12, lantern ? "Y" : "R"); dot(17, 12, "r");
    dot(16, 13, "r"); dot(17, 13, "E");
    dot(16, 14, "K");

    // 脇の排気口から白い湯気がもくもく立ち上る
    const drawPuff = (px, py, big) => {
      if (py < 2 || py > 13) return;
      dot(px, py, "s");
      dot(px + 1, py, big ? "a" : "A");
      if (big && py > 2) {
        dot(px, py - 1, "s");
        dot(px + 1, py - 1, "a");
      }
    };
    drawPuff(19 + (st % 2), 11 - st * 1, st < 4);
    const st2 = (st + 3) % 6;
    drawPuff(20 - (st2 % 2), 11 - st2 * 1, st2 < 3);

    // 排気口本体
    dot(18, 12, "M"); dot(19, 12, "m");
    dot(18, 13, "m"); dot(19, 13, "d");
    return canvas;
  };
})();
return ramen_shop_8bit;
},
function(){
const sushi_shop_8bit = (() => {
  // 寿司屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    H: "#fae09e", W: "#e6b46e", o: "#c4864b", b: "#965c36", T: "#693b2a",
    n: "#384c80", l: "#84a2d4", u: "#253159",
    Z: "#fffdf0", C: "#f2ebd4", A: "#dfe6f2", S: "#91a1bd",
    Y: "#ffca4d", O: "#f28c28", K: "#2b1e1b",
    g: "#c5cad9", M: "#7b7892", s: "#5c5872"
  };

  const base = [
    "..LBBBBBBBBNNDDD..",
    ".LBBBNNNBBBNNDDDD.",
    ".UUUUUUUUUUUUUUUU.",
    "..oWHoWHnnnnWHoT..",
    "..oWHoWHnnnnWHoT..",
    "..oWHoWHnlnnWHoT..",
    "..oWHoWHWWWWWHoT..",
    "..oWHoWHbTbTbHoT..",
    "..oWHoWHbWbWbHoT..",
    "..oWHoWHbTbTbHoT..",
    "..oWHoWHbWbWbHoT..",
    "..gMMMMgMMMMgMMs..",
    "..sSSSSsSSSSsSSs.."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const sw = Math.floor(t / 12) % 2;
    const warm = Math.sin((t / 48) * Math.PI * 2) > 0;

    // 22x22 店舗本体（幅16→屋根を左右1px広げて18px = 81.8%）
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }
    dot(2, 6, "L"); dot(2, 7, "U");
    dot(19, 6, "D"); dot(19, 7, "U");

    // 格子窓の奥の温かな灯り
    for (let y = 9; y <= 14; y += 2) {
      dot(5, y, warm ? "Y" : "H");
      dot(14, y, warm ? "O" : "Y");
    }

    // 16bit準拠：左寄りの紺色暖簾（すそが柔らかく揺れる）
    for (let x = 7; x <= 11; x++) {
      dot(x, 8, x === 8 || x === 10 ? "l" : "n");
      dot(x, 9, x % 2 === 0 ? "n" : "u");
    }
    // 右側は白木の格子戸で塗り戻し
    for (let x = 10; x <= 13; x++) {
      dot(x, 10, x % 2 === 0 ? "W" : "H");
    }
    if (sw === 0) {
      dot(7, 10, "l"); dot(8, 10, "n"); dot(9, 10, "l"); dot(10, 10, "n"); dot(11, 10, "u");
    } else {
      dot(7, 10, "n"); dot(8, 10, "l"); dot(9, 10, "n"); dot(10, 10, "l"); dot(11, 10, "n");
      dot(12, 10, "u");
    }

    // 軒下に下がる丸い白提灯（右側）
    dot(16, 8, "K");
    dot(16, 9, "Z"); dot(17, 9, "C");
    dot(16, 10, warm ? "Z" : "C"); dot(17, 10, "A");
    dot(16, 11, "S"); dot(17, 11, "S");
    dot(16, 12, "K");

    // 暖簾と中央入口の木格子のコントラスト
    dot(8, 12, "T"); dot(9, 12, "W"); dot(10, 12, "T");
    dot(8, 13, "T"); dot(9, 13, "Y"); dot(10, 13, "T");
    dot(8, 14, "T"); dot(9, 14, "O"); dot(10, 14, "T");
    return canvas;
  };
})();
return sushi_shop_8bit;
},
function(){
const izakaya_pub_8bit = (() => {
  // 居酒屋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    P: "#8d87a6", p: "#655f7d", s: "#48435e", d: "#302c40", k: "#1f1c2b",
    K: "#211417", T: "#5c2f2a", w: "#a35432",
    R: "#f25750", r: "#c92a38", O: "#f28c28", Y: "#ffca4d", y: "#fff7ba",
    H: "#deb45e", h: "#b88644", S: "#444056"
  };

  const base = [
    "..LBBBBBBBBBBNNDDD..",
    ".LBBBNNNBBBBBNNDDDD.",
    ".UUUUUUUUUUUUUUUUUU.",
    "..psdkpsdkpsdkpsdp..",
    "..psdkpsHdkpsdkpsp..",
    "..psdkpdHdkpsdkpsp..",
    "..psYOdKhhKdOYkpsp..",
    "..psOwdKhhKdOwkpsp..",
    "..psdkpKhhKdskpdsp..",
    "..psdkpKhhKdskpdsp..",
    "..psdkpKTTKdskpdsp..",
    "..HHHHHHHHHHHHHHHh..",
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
    const active = Math.floor(t / 16) % 3;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 4) * 0.7);

    // 店舗本体（x=2..19 の18px = 81.8%）
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(1 + i, 5 + j, r[i]);
    }

    // 三つの赤提灯（均等配置、交互に温かく明滅）
    const lanterns = [
      [5, 8],
      [10, 8],
      [15, 8]
    ];
    for (let k = 0; k < 3; k++) {
      const [lx, ly] = lanterns[k];
      const lit = k === active;
      dot(lx, ly, "K");
      dot(lx, ly + 1, lit ? "y" : "R");
      dot(lx + 1, ly + 1, lit ? "Y" : "r");
      dot(lx, ly + 2, lit ? "Y" : "r");
      dot(lx + 1, ly + 2, lit ? "O" : "r");
      dot(lx, ly + 3, "K");
    }

    // 入口の縄暖簾（風にかすかに揺れる）
    for (let x = 9; x <= 12; x++) {
      dot(x, 12, "H");
      dot(x + (x % 2 === 0 ? 0 : sw), 13, x % 2 === 0 ? "h" : "H");
      dot(x + sw, 14, "h");
    }
    // 格子窓の暖かな反射
    dot(6, 12, active === 0 ? "y" : "O");
    dot(15, 12, active === 2 ? "y" : "O");
    return canvas;
  };
})();
return izakaya_pub_8bit;
},
function(){
const kura_storehouse_8bit = (() => {
  // 土蔵　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#5c5870",
    B: "#a1b0cc", b: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    K: "#18141f", k: "#302c40", g: "#48435e",
    G: "#fff099", O: "#ffca4d", Z: "#ffffff"
  };

  const base = [
    "..LLBBBBBBBBNNDD..",
    ".LBBBNNNBBBNNDDDD.",
    ".UUUUUUUUUUUUUUUU.",
    "..AWWWWWWLLWWWM...",
    "..AWWKKWWLLKKWM...",
    "..AWWKKWWLLKKWM...",
    "..AWWWWWWLLWWWM...",
    "..AWWWkkkkkWWWM...",
    "..AWWWkDDDkWWWM...",
    "..ALALkDKDkLALM...",
    "..ALkLkDKDkLkLM...",
    "..AkLkKDKDkKLkM...",
    "..ALkLkDKDkLkLM...",
    "..AkLkKDDDkKLkM...",
    "..SMMMMMMMMSMMM...",
    "..SSSSSSSSSSSSS..."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const shutter = t >= 12 && t < 36 ? 1 : 0;
    const shine = Math.floor(t / 3) % 16;

    // 土蔵本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }

    // 上部の両端の鬼瓦・飾りと白光沢の走る瓦屋根稜線
    dot(4, 4, "B"); dot(5, 4, "N");
    dot(18, 4, "B"); dot(19, 4, "N");
    const sx = 4 + shine;
    if (sx <= 18) {
      dot(sx, 5, "Z");
      if (sx + 1 <= 18) dot(sx + 1, 5, "W");
    }

    // 上部の小窓の鎧戸（少し開いて閉じる）
    if (shutter) {
      dot(7, 9, "g"); dot(8, 9, "O"); dot(9, 9, "k");
      dot(7, 10, "k"); dot(8, 10, "G"); dot(9, 10, "g");
      dot(14, 9, "k"); dot(15, 9, "O"); dot(16, 9, "g");
      dot(14, 10, "g"); dot(15, 10, "G"); dot(16, 10, "k");
    } else {
      dot(7, 9, "K"); dot(8, 9, "k");
      dot(7, 10, "k"); dot(8, 10, "K");
      dot(15, 9, "K"); dot(16, 9, "k");
      dot(15, 10, "k"); dot(16, 10, "K");
    }

    // 海鼠壁（白と黒のひし形模様を明快に）
    const nmk = [[5, 14], [7, 14], [5, 16], [7, 16], [15, 14], [17, 14], [15, 16], [17, 16]];
    for (const [nx, ny] of nmk) {
      dot(nx, ny, "K");
      dot(nx + 1, ny, "W");
      dot(nx, ny + 1, "W");
      dot(nx + 1, ny + 1, "k");
    }

    // 観音扉の金取っ手
    dot(11, 15, "G"); dot(12, 15, "O");
    return canvas;
  };
})();
return kura_storehouse_8bit;
},
function(){
const water_shrine_8bit = (() => {
  // 水上の社　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#a1b0cc", B: "#6e7c9c", N: "#4c5775", D: "#333a52", U: "#212333",
    R: "#ed5b3e", r: "#c9332e", E: "#4f1622",
    W: "#f7faff", C: "#dfe6f2", A: "#bcc6dc", M: "#929db8",
    G: "#ffc844", Y: "#fff099", T: "#5c2f2a",
    q: "#c4f0ff", Q: "#63c0eb", c: "#2d8ac4", b: "#1e5b8f", d: "#16385e", Z: "#ffffff"
  };

  const base = [
    "...LBBBBBBNNNDD...",
    "..LBBNNNBBBNNDDD..",
    ".LBBNNNBBBNNNDDDD.",
    ".UUUUUUUUUUUUUUUU.",
    "....RWCRGGCRWM....",
    "....RWCRTTCRWM....",
    "....RWCRTTCRWM....",
    "..RRRRRRRRRRRRRR..",
    "..r...R....R...r..",
    "..r...R....R...r..",
    "..r...R....R...r..",
    ".ccQQQRQQQQRQQQcc.",
    "cQQQQQQQQQQQQQQQQc",
    ".bccQQQQQQQQQQccb.",
    "..bbbccccccccbbb..",
    "....dddddddddd...."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const wave = Math.floor(t / 8) % 6;
    const sw = Math.round(Math.sin((t / 48) * Math.PI * 2) * 0.8);

    // 社殿本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(3 + i, 5 + j, r[i]);
    }

    // 屋根の両端の金飾り
    dot(5, 5, "Y"); dot(6, 5, "G");
    dot(17, 5, "G"); dot(18, 5, "Y");

    // 軒に下がる白い紙垂（風にかすかに揺れる）
    dot(7, 9, "W"); dot(7 + sw, 10, "C");
    dot(16, 9, "W"); dot(16 + sw, 10, "C");
    dot(11, 9, "W"); dot(12 + sw, 10, "A");

    // 柱の根元の狭い水面に広がる二重の白い波紋
    const r1 = wave % 3;
    const r2 = (wave + 1) % 3;
    const drawRipple = (cx, cy, rad) => {
      if (rad === 0) {
        dot(cx - 1, cy, "Z"); dot(cx + 1, cy, "Z");
      } else if (rad === 1) {
        dot(cx - 2, cy, "q"); dot(cx + 2, cy, "q");
        dot(cx - 1, cy + 1, "Z"); dot(cx + 1, cy + 1, "Z");
      } else {
        dot(cx - 2, cy + 1, "q"); dot(cx + 2, cy + 1, "q");
        dot(cx, cy + 2, "q");
      }
    };
    drawRipple(9, 16, r1);
    drawRipple(14, 16, r2);
    // 渡り廊下の赤手すり
    dot(5, 11, "R"); dot(18, 11, "R");
    return canvas;
  };
})();
return water_shrine_8bit;
},
function(){
const art_museum_8bit = (() => {
  // 美術館　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    Z: "#ffffff", W: "#f7faff", L: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#6a738d",
    c: "#b8f0ff", B: "#54b7e8", b: "#2a7bb0", d: "#1d4d75", K: "#132c47",
    G: "#edf4ff", g: "#c2cfe3"
  };

  const base = [
    ".ZZZZZZZZZZZZZZZZZZ.",
    ".LLLLLLLLLLLLLLLLLL.",
    ".AAAAAAAAAAAAAAAAAA.",
    "..WLLWLLbbbbbLLWLM..",
    "..WLLWLBcBBBcBLWLM..",
    "..WLLWLBcBBBcBLWLM..",
    "..WLLWLBbBBBbBLWLM..",
    "..WAAWLBBBBBBBLWAM..",
    "..WAAWLBBBBBBBLWAM..",
    "..WAAWLbBBbBBbLWAM..",
    "..WLLWLbBBdBBbLWLM..",
    "..WLLWLbBBKBBbLWLM..",
    "..WLLWLbBBKBBbLWLM..",
    "..AAAAAAAAAAAAAAAA..",
    ".MMMMMMMMMMMMMMMMMM.",
    ".SSSSSSSSSSSSSSSSSS."
  ];

  function dot(x, y, c) {
    if (c === "." || !P[c]) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const sheen = Math.floor(t / 4) % 12;
    const spotOn = t >= 8 && t < 38;

    // 美術館本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 4 + j, r[i]);
    }

    // 内部の白い展示照明が点く
    if (spotOn) {
      dot(10, 8, "Z"); dot(13, 8, "Z");
      dot(10, 9, "c"); dot(13, 9, "c");
      dot(11, 12, "G"); dot(12, 12, "G");
    }

    // ガラス面を斜めに横切る白い光沢
    for (let y = 8; y <= 16; y++) {
      for (let x = 9; x <= 14; x++) {
        if ((x - 9) + (y - 8) === sheen) {
          dot(x, y, (x + y) % 2 === 0 ? "Z" : "c");
        }
      }
    }

    // 展示パネルの控えめなグレー縁
    dot(5, 8, "g"); dot(6, 8, "G"); dot(5, 9, "M"); dot(6, 9, "g");
    dot(17, 8, "g"); dot(18, 8, "G"); dot(17, 9, "M"); dot(18, 9, "g");
    // 入口の軒の白ハイライトと影
    dot(9, 7, "Z"); dot(14, 7, "A");
    return canvas;
  };
})();
return art_museum_8bit;
},
function(){
const aquarium_building_8bit = (() => {
  // 水族館　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#8ec2f5", B: "#578cd6", N: "#3a62ab", D: "#294077",
    W: "#f7faff", C: "#dfe6f2", A: "#bcc6dc", M: "#929db8", S: "#3a4159",
    q: "#c4f0ff", Q: "#63c0eb", c: "#2d8ac4", b: "#1e5b8f", d: "#16385e", K: "#0d192b",
    Z: "#ffffff"
  };

  const base = [
    "....LLLLBBBB........",
    "..LLBBBBBBNNN...LL..",
    ".LBBBBBBBBNNNNLBNN..",
    ".LBBNNNNBBBBBBBBNND.",
    ".DNNNNBBBBBBNNNNNND.",
    "..CCWWWWqQQqWWWMCM..",
    "..CWWWMQccccQMCMCM..",
    "..CWWMQccbbccQCMCM..",
    "..CWWMQccbcccQCMCM..",
    "..CWWMQccbbccQCMCM..",
    "..CWWWMQccccQMWMCM..",
    "..CMMMMWQQQQWMMMSM..",
    "..LBBCCCCCCCCCCNND..",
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
    const fx = 14 - Math.floor(t / 8) % 6;
    const shimmer = Math.floor(t / 6) % 4;

    // 水族館本体
    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) dot(2 + i, 5 + j, r[i]);
    }

    // 巨大な丸い水槽窓の揺らめく青い水光
    for (let x = 9; x <= 14; x++) {
      for (let y = 11; y <= 14; y++) {
        if ((x === 9 || x === 14) && (y === 11 || y === 14)) continue;
        const ray = (x + y + shimmer) % 3 === 0;
        dot(x, y, y === 11 ? (ray ? "q" : "Q") : y === 14 ? "b" : ray ? "Q" : "c");
      }
    }

    // 右から左へ静かに横切る小さな魚の影（尾びれつき）
    const fy = 12 + (t % 24 < 12 ? 0 : 1);
    if (fx >= 10 && fx <= 12) {
      dot(fx, fy, "K");
      dot(fx + 1, fy, "d");
      dot(fx + 2, fy, "K");
      dot(fx + 2, fy - 1, "d");
    } else if (fx === 9) {
      dot(10, fy, "K"); dot(11, fy, "d");
    } else {
      dot(13, fy, "K");
    }

    // ガラス上のきらめく反射
    dot(10, 10, "Z");
    dot(11, 10, "q");
    dot(12, 15, "q");
    return canvas;
  };
})();
return aquarium_building_8bit;
}
]);
