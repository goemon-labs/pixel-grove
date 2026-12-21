window.pixelBatch("2441-8bit",[
function(){
const orcwarrior_8bit = (() => {
  // オーク戦士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181c1a", d: "#324735", m: "#52704d", g: "#799e68", l: "#a8cc8d",
    i: "#3c4359", I: "#6d7694", s: "#adb7d1", W: "#e0e6f5",
    b: "#45271d", B: "#734229", t: "#a3643e",
    w: "#e0dcd2", c: "#fffdf5", e: "#ff5533"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".iIIIs..",
    "gmgglgd.",
    ".mgekgd.",
    ".dmkwcw.",
    "..dmmmd."
  ];
  const torso = [
    "..dgglggd.",
    ".dggllgmd.",
    ".dmgglmmd.",
    ".dmmggmmd.",
    ".bBBBBBBb.",
    ".iIIsIIIi."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.4 ? -1 : 0;
    const ax = Math.sin(a - 0.3) > 0.35 ? -1 : 0;
    const blink = t >= 34 && t <= 36;

    // 脚と革ブーツ（y=15..19）
    dot(11, 15, "m"); dot(12, 15, "d");
    dot(11, 16, "b"); dot(12, 16, "B"); dot(13, 16, "t");
    dot(11, 17, "b"); dot(12, 17, "B"); dot(13, 17, "b");
    dot(11, 18, "b"); dot(12, 18, "b"); dot(13, 18, "b"); dot(14, 18, "k");
    dot(6, 15, "g"); dot(7, 15, "m");
    dot(5, 16, "b"); dot(6, 16, "B"); dot(7, 16, "t");
    dot(5, 17, "b"); dot(6, 17, "B"); dot(7, 17, "b");
    dot(5, 18, "b"); dot(6, 18, "b"); dot(7, 18, "b"); dot(8, 18, "k");

    // 胴体と革ベルト
    paint(torso, 4, 10 + sy);
    // 頭と牙（y=4..9）
    paint(head, 6, 5 + sy);
    dot(5, 7 + sy, "l"); // 左耳
    if (blink) {
      dot(9, 7 + sy, "k"); dot(10, 7 + sy, "k");
    } else {
      dot(9, 7 + sy, "e"); dot(10, 7 + sy, "k");
    }
    dot(10, 8 + sy, "c"); dot(12, 8 + sy, "c");

    // 大きな鉄斧（両手で斜めに構える・外縁を濃い鉄色でくっきり）
    const ay = 4 + ax;
    dot(8, 14 + sy, "b"); dot(9, 13 + sy, "B"); dot(10, 12 + sy, "t");
    dot(11, 11 + sy, "B"); dot(12, 10 + sy, "t"); dot(13, 9 + sy, "B");
    dot(14, 8 + ay, "t"); dot(15, 7 + ay, "B"); dot(16, 6 + ay, "b");
    if (ax === -1 && sy === 0) dot(14, 8, "B");
    if (ax === 0 && sy === -1) dot(13, 9, "B");
    // 鉄斧の刃（濃い縁で背景にくっきり）
    dot(14, 6 + ay, "i"); dot(15, 5 + ay, "i"); dot(16, 4 + ay, "i");
    dot(15, 6 + ay, "I"); dot(16, 5 + ay, "s"); dot(17, 5 + ay, "i");
    dot(16, 7 + ay, "I"); dot(17, 6 + ay, "W"); dot(18, 6 + ay, "i");
    dot(17, 7 + ay, "W"); dot(18, 7 + ay, "I");
    dot(17, 8 + ay, "s"); dot(18, 8 + ay, "i");
    dot(16, 8 + ay, "I"); dot(15, 8 + ay, "i"); dot(16, 9 + ay, "i");

    // 鉄の片肩当てと腕
    dot(3, 10 + sy, "i"); dot(4, 9 + sy, "s"); dot(4, 10 + sy, "W"); dot(5, 10 + sy, "I");
    dot(4, 8 + sy, "s"); dot(5, 9 + sy, "s"); // 肩棘
    dot(4, 11 + sy, "g"); dot(4, 12 + sy, "m"); dot(5, 13 + sy, "g"); dot(6, 13 + sy, "m"); dot(7, 13 + sy, "l");
    dot(11, 11 + sy, "g"); dot(12, 11 + sy, "l"); // 奥の手
    return canvas;
  };
})();
return orcwarrior_8bit;
},
function(){
const darkmage_8bit = (() => {
  // 闇魔導士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#110a1a", d: "#231238", m: "#422066", p: "#6c38a3", l: "#a66ae0",
    g: "#8c5a18", G: "#cf9323", y: "#ffd44a",
    v: "#0e0814", e: "#ffdd33", W: "#fffef0",
    o: "#1b0830", O: "#7020c4", q: "#cc6bff", w: "#fff2ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const hood = [
    "..dmmpl..",
    ".dmmplpl.",
    "dmmplvvvy",
    ".dmmvvevy",
    "..dmvvvvv",
    "...dmmmd."
  ];
  const robe = [
    "..lmppyd.",
    ".lmpGygd.",
    ".dmmGygd.",
    "dmmpGygmd",
    "dmmppGmm.",
    "dmppGymd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.sin(a) > 0.45 ? -1 : 0;
    const hem = Math.sin(a) > 0.35 ? 1 : (Math.sin(a) < -0.35 ? -1 : 0);
    const orbY = 11 + Math.round(Math.cos(a * 2) * 1.1);
    const big = Math.sin(a * 3) > 0.25;

    // 深い紫のフードローブ
    paint(robe, 5, 9 + bob);
    // 裾（金縁と揺れ）
    dot(4 + hem, 15, "d"); dot(5 + hem, 16, "m"); dot(6 + hem, 16, "G");
    dot(7 + hem, 16, "G"); dot(8, 16, "y"); dot(9, 16, "G");
    dot(10, 16, "p"); dot(11, 16, "G"); dot(12, 16, "m"); dot(13, 15, "d");
    // フードと暗い顔奥の黄色い目
    paint(hood, 5, 3 + bob);
    dot(10, 6 + bob, "e"); dot(11, 6 + bob, "W");
    dot(13, 6 + bob, "e"); dot(14, 6 + bob, "W");
    // 前に伸ばした袖
    dot(11, 11 + bob, "p"); dot(12, 11 + bob, "l"); dot(13, 11 + bob, "y");
    dot(11, 12 + bob, "m"); dot(12, 12 + bob, "p");
    // 宙に浮かぶ黒紫の魔力球（脈打って回る）
    dot(16, orbY, "o"); dot(17, orbY, "o");
    dot(16, orbY - 1, "O"); dot(17, orbY - 1, "q");
    dot(16, orbY + 1, "O"); dot(17, orbY + 1, "O");
    dot(15, orbY, "O"); dot(18, orbY, "q");
    if (big) dot(16, orbY - 1, "w");
    // 回転するエネルギー粒
    for (let k = 0; k < 2; k++) {
      const ang = a * 2 + k * Math.PI;
      const sx = Math.round(16.5 + Math.cos(ang) * 2.5);
      const sy = Math.round(orbY + Math.sin(ang) * 2.3);
      if (sx >= 13 && sx <= 20 && sy >= 5 && sy <= 17) dot(sx, sy, k === 0 ? "w" : "q");
    }
    return canvas;
  };
})();
return darkmage_8bit;
},
function(){
const hellhound_8bit = (() => {
  // ヘルハウンド　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#140c1a", d: "#241d33", m: "#3d3152", l: "#5c4a78", h: "#826ba6",
    r: "#8c1524", R: "#e03024", o: "#ff7426", y: "#ffc833", Y: "#fff7a8",
    e: "#e6293d", W: "#fff0e6"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const body = [
    ".dmllmmllm..",
    "dmllmmllhmd.",
    "dmmllmmllmd.",
    ".dm.d...m.m."
  ];
  const head = [
    ".m..d..",
    "dmlhmd.",
    "dmleWlk",
    ".dmmWWd",
    "..ddmm."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const f1 = (t % 12) < 6 ? 1 : 0;
    const f2 = ((t + 4) % 12) < 6 ? 1 : 0;

    // 勢いよく揺らめく背と尾の炎
    // 尾の炎
    dot(3, 12, "R"); dot(3, 11, "o"); dot(2, 10, "o"); dot(3, 10, "y");
    dot(2 + f1, 9, "y"); dot(3 + f1, 8, "Y"); dot(2 + f2, 7, "R");
    dot(4, 11, "o"); dot(4, 10, "y");
    // 背筋の炎
    dot(6, 11 + sy, "R"); dot(6, 10 + sy, "o"); dot(6 + f2, 9 + sy, "y"); dot(6 + f1, 8 + sy, "R");
    dot(8, 11 + sy, "R"); dot(8, 10 + sy, "o"); dot(9, 10 + sy, "y");
    dot(8 + f1, 9 + sy, "Y"); dot(9 + f2, 8 + sy, "o"); dot(8 + f1, 7 + sy, "R");
    dot(11, 11 + sy, "R"); dot(11, 10 + sy, "o"); dot(11 + f2, 9 + sy, "y"); dot(12, 10 + sy, "R");
    // 尾（漆黒）
    dot(5, 13, "d"); dot(4, 13, "m"); dot(3, 12, "l");
    // 低い姿勢の漆黒の胴体と4本脚
    paint(body, 5, 12 + sy);
    dot(8, 16, "d"); dot(8, 17, "d"); dot(8, 18, "k"); dot(9, 18, "d");
    dot(5, 16, "m"); dot(5, 17, "m"); dot(5, 18, "k"); dot(6, 18, "d");
    dot(14, 16, "d"); dot(15, 17, "d"); dot(15, 18, "k"); dot(16, 18, "d");
    dot(12, 16, "m"); dot(12, 17, "m"); dot(12, 18, "k"); dot(13, 18, "d");
    // 猛犬の頭と赤い眼光・牙
    paint(head, 13, 9 + sy);
    dot(16, 11 + sy, "e"); dot(17, 11 + sy, "Y");
    dot(18, 12 + sy, "W"); dot(19, 12 + sy, "W");
    return canvas;
  };
})();
return hellhound_8bit;
},
function(){
const bonedragon_8bit = (() => {
  // ボーンドラゴン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#191724", d: "#3d425c", s: "#646b8a", a: "#9fa7c2", c: "#d9deed", W: "#fffef8",
    b: "#1a68e0", B: "#58c4ff", n: "#d4f8ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const skull = [
    "dW.......",
    ".sWda....",
    ".dcWWcWa.",
    ".dsWkkWcs",
    "..dsWWWs.",
    "...a.c.s."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const flap = Math.sin(a);
    const wy = flap > 0.35 ? -1 : (flap < -0.35 ? 1 : 0);
    const hy = Math.sin(a - 0.4) > 0.4 ? -1 : 0;
    const tw = Math.sin(a * 1.5) > 0.35 ? -1 : (Math.sin(a * 1.5) < -0.35 ? 1 : 0);
    const fl = (t % 12) < 6 ? 1 : 0;

    // 奥の骨翼フレーム（濃い青灰の陰色で背景に埋もれない）
    dot(11, 10, "d"); dot(11, 9 + wy, "s"); dot(10, 8 + wy, "d"); dot(10, 7 + wy, "s");
    dot(9, 6 + wy, "d"); dot(11, 7 + wy, "a"); dot(12, 7 + wy, "d");

    // 長くカールする節のある骨尾（途切れなし）
    dot(8, 15, "s"); dot(7, 15, "a"); dot(7, 16, "d"); dot(6, 16, "W");
    dot(5, 16, "s"); dot(4, 16, "a"); dot(4, 15, "d"); dot(3, 15, "W");
    dot(3, 14, "s"); dot(3, 13, "a"); dot(3, 12 + tw, "W"); dot(3, 11 + tw, "s");
    dot(4, 11 + tw, "d"); dot(4, 10 + tw, "W"); dot(3, 9 + tw, "d");
    if (tw === 1) dot(3, 12, "a");
    if (tw === -1) dot(3, 13, "a");

    // 背骨と露出した肋骨（明確な隙間・陰色つき）
    dot(8, 14, "W"); dot(8, 13, "s"); dot(9, 13, "a"); dot(9, 12, "d");
    dot(10, 12, "W"); dot(10, 11, "s"); dot(11, 11, "a"); dot(11, 10, "d");
    dot(12, 10 + hy, "W"); dot(13, 10 + hy, "s"); dot(13, 9 + hy, "a");
    // 肋骨3本（1px間隔で骨らしい隙間）
    dot(9, 14, "W"); dot(9, 15, "d"); dot(10, 15, "a"); dot(10, 16, "s");
    dot(11, 13, "W"); dot(11, 14, "d"); dot(12, 14, "a"); dot(12, 15, "s");
    dot(13, 12, "W"); dot(13, 13, "d"); dot(14, 13, "a"); dot(14, 14, "s");

    // 後ろ脚・前脚（骨・濃い陰色で接地感）
    dot(10, 16, "d"); dot(10, 17, "s"); dot(10, 18, "d"); dot(11, 18, "s"); dot(12, 18, "d");
    dot(8, 16, "s"); dot(7, 16, "d"); dot(7, 17, "a"); dot(7, 18, "W"); dot(8, 18, "s"); dot(9, 18, "d");
    dot(14, 15, "W"); dot(15, 15, "d"); dot(15, 16, "a"); dot(15, 17, "W");
    dot(15, 18, "W"); dot(16, 18, "a"); dot(17, 18, "d"); dot(18, 18, "s");

    // 角のある竜の頭蓋骨と眼窩の青白い炎
    paint(skull, 12, 4 + hy);
    dot(16, 7 + hy, "B"); dot(16, 6 + hy + fl, "n"); dot(17, 7 + hy, "k");
    if (fl) dot(16, 5 + hy, "b");
    dot(20, 7 + hy, "d"); // 口先の陰色

    // 手前の大きな骨翼（膜なし・関節から指骨3本が伸びる）
    dot(9, 11, "d"); dot(8, 11, "a"); dot(8, 10 + wy, "W"); dot(7, 9 + wy, "d");
    dot(7, 8 + wy, "W"); dot(6, 8 + wy, "s"); dot(6, 7 + wy, "W"); dot(5, 6 + wy, "d");
    dot(5, 5 + wy, "W"); dot(4, 5 + wy, "a"); dot(3, 5 + wy, "s");
    // 3本の指骨（関節から途切れず伸びる）
    dot(5, 7 + wy, "a"); dot(4, 8 + wy, "d"); dot(4, 9 + wy, "W"); dot(3, 10 + wy, "d");
    dot(6, 9 + wy, "a"); dot(5, 10 + wy, "d"); dot(5, 11 + wy, "W"); dot(4, 12 + wy, "d");
    dot(7, 10 + wy, "a"); dot(6, 11 + wy, "d"); dot(6, 12 + wy, "W");
    return canvas;
  };
})();
return bonedragon_8bit;
},
function(){
const irongolem_8bit = (() => {
  // 鉄のゴーレム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181822", d: "#323747", m: "#596178", l: "#8c96ad", h: "#c8d1e3",
    a: "#262936", A: "#4a5063",
    r: "#7d1020", R: "#de2134", q: "#ff6e5e", y: "#fff299"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".dhlhd.",
    ".dkkkd.",
    ".dmrmd.",
    ".dmmmd."
  ];
  const chest = [
    ".dhllllhd.",
    "dmllkkllmd",
    "dmllkRklmd",
    "dmmmkRkmm.",
    ".dAAkkAAd.",
    ".aAAAAAAa."
  ];
  const legs = [
    ".dmld.dmd.",
    ".dmld.dmd.",
    ".dmld.dmd.",
    "aAAAa.aAAa"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.4 ? -1 : 0;
    const arm = Math.sin(a - 0.4) > 0.35 ? 1 : (Math.sin(a - 0.4) < -0.35 ? -1 : 0);
    const pulse = Math.sin(a * 2) > 0.2;

    // 太い柱脚（y=15..19）
    paint(legs, 6, 15);
    // 奥の鉄腕
    dot(15, 9 + sy, "m"); dot(16, 9 + sy, "l"); dot(17, 9 + sy, "d");
    dot(16, 10 + sy - arm, "m"); dot(17, 10 + sy - arm, "l");
    dot(16, 11 + sy - arm, "d"); dot(17, 11 + sy - arm, "m");
    dot(16, 12 + sy - arm, "h"); dot(17, 12 + sy - arm, "m"); dot(18, 12 + sy - arm, "d");
    dot(16, 13 + sy - arm, "d"); dot(17, 13 + sy - arm, "d");

    // 角張ったリベット留め装甲胴体
    paint(chest, 6, 8 + sy);
    // 胸の赤い動力核（規則的に明滅）
    dot(11, 10 + sy, pulse ? "y" : "q");
    dot(10, 10 + sy, "R"); dot(12, 10 + sy, "R");
    dot(11, 11 + sy, pulse ? "q" : "r");
    // 四角い鉄頭と赤いスリット（y=4..7）
    paint(head, 8, 4 + sy);
    dot(10, 5 + sy, "R"); dot(11, 5 + sy, pulse ? "y" : "q"); dot(12, 5 + sy, "R");

    // 手前の重い鉄肩と腕（x=2..5）
    dot(2, 8 + sy, "d"); dot(3, 8 + sy, "l"); dot(4, 8 + sy, "h"); dot(5, 8 + sy, "l");
    dot(2, 9 + sy, "d"); dot(3, 9 + sy, "m"); dot(4, 9 + sy, "l"); dot(5, 9 + sy, "m");
    dot(2, 10 + sy + arm, "m"); dot(3, 10 + sy + arm, "h"); dot(4, 10 + sy + arm, "l"); dot(5, 10 + sy + arm, "m");
    dot(2, 11 + sy + arm, "d"); dot(3, 11 + sy + arm, "m"); dot(4, 11 + sy + arm, "l"); dot(5, 11 + sy + arm, "d");
    dot(2, 12 + sy + arm, "d"); dot(3, 12 + sy + arm, "m"); dot(4, 12 + sy + arm, "d"); dot(5, 12 + sy + arm, "d");
    dot(2, 13 + sy + arm, "k"); dot(3, 13 + sy + arm, "h"); dot(4, 13 + sy + arm, "m"); dot(5, 13 + sy + arm, "k");
    return canvas;
  };
})();
return irongolem_8bit;
},
function(){
const crystalgolem_8bit = (() => {
  // 水晶ゴーレム　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#18142b", d: "#322270", m: "#5941b0", p: "#8a73e8", l: "#c2b8ff",
    b: "#3898e0", c: "#80e0ff", n: "#e8ffff", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    "..c..",
    ".lcp.",
    ".pnn.",
    ".mpm."
  ];
  const body = [
    "..lppcpm..",
    ".lppccbpm.",
    ".mpccWcpm.",
    ".dmpccpmd.",
    "..dmmmm..."
  ];
  const legs = [
    ".mpl..mpd.",
    ".mpb..mpb.",
    ".mpl..mpd.",
    "dmmd..dmmd"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.sin(a) > 0.4 ? 1 : 0;
    const gi = Math.floor((t / 48) * 5);

    // 結晶の柱脚（y=15..19）
    paint(legs, 6, 15);
    // 奥の水晶肩と腕（しっかり接続）
    dot(14, 9 + bob, "m"); dot(15, 8 + bob, "p"); dot(15, 7 + bob, "c");
    dot(15, 9 + bob, "m"); dot(16, 8 + bob, "p"); dot(16, 9 + bob, "l"); dot(17, 9 + bob, "b");
    dot(16, 10 + bob, "p"); dot(17, 10 + bob, "m"); dot(16, 11 + bob, "p"); dot(17, 11 + bob, "m");
    dot(16, 12 + bob, "d"); dot(17, 12 + bob, "p"); dot(16, 13 + bob, "m");

    // 多面体の胸と白い光芯
    paint(body, 6, 9 + bob);
    // 尖った水晶冠の頭（y=3..7）
    paint(head, 9, 4 + bob);
    dot(11, 3 + bob, "c");

    // 手前の大きな水晶肩と腕
    dot(4, 6 + bob, "c"); dot(4, 7 + bob, "l"); dot(5, 7 + bob, "l"); dot(6, 8 + bob, "p");
    dot(3, 8 + bob, "l"); dot(4, 8 + bob, "p"); dot(5, 8 + bob, "c"); dot(6, 9 + bob, "m");
    dot(3, 9 + bob, "p"); dot(4, 9 + bob, "m"); dot(5, 9 + bob, "p");
    dot(3, 10 + bob, "d"); dot(4, 10 + bob, "l"); dot(5, 10 + bob, "p");
    dot(4, 11 + bob, "p"); dot(5, 11 + bob, "m");
    dot(4, 12 + bob, "c"); dot(5, 12 + bob, "p");
    dot(4, 13 + bob, "m"); dot(5, 13 + bob, "d");
    // 結晶の角を順に渡る白い煌めき
    const glints = [[4, 6 + bob], [11, 3 + bob], [16, 8 + bob], [4, 12 + bob], [14, 13 + bob]];
    const [gx, gy] = glints[gi % glints.length];
    dot(gx, gy, "W");
    return canvas;
  };
})();
return crystalgolem_8bit;
},
function(){
const livingarmor_8bit = (() => {
  // 動く鎧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#181a28", d: "#3d445c", m: "#6b7594", s: "#b2bdd9", W: "#eef3ff",
    v: "#141e36", b: "#1e70e8", c: "#62c8ff", n: "#d4f8ff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const helm = [
    ".dmWmd.",
    ".dWWsm.",
    ".dvccv.",
    ".dWmWm.",
    "..dvv.."
  ];
  const cuirass = [
    ".dmccmd.",
    "dsWsmWsd",
    "dsWmWsmd",
    ".dvbbvd.",
    ".dsm.md."
  ];
  const legs = [
    ".dsm.dmd",
    ".dcb.dcd",
    ".dsm.dmd",
    ".dsm.dmd",
    "dWWd.dsd"
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const sy = Math.sin(a) > 0.45 ? -1 : 0;
    const arm = Math.sin(a) > 0.35 ? 1 : (Math.sin(a) < -0.35 ? -1 : 0);
    const pulse = Math.sin(a * 2) > 0 ? "n" : "c";

    // 脚と膝の隙間から漏れる青い光（y=14..18）
    paint(legs, 7, 14);
    dot(9, 15, pulse); dot(13, 15, pulse);
    // 銀甲冑の胴体（空洞に青い光）
    paint(cuirass, 7, 9 + sy);
    dot(10, 9 + sy, pulse); dot(11, 9 + sy, "c");
    // 奥の腕
    dot(14, 9 + sy, "d"); dot(15, 10 + sy, "s"); dot(15, 11 + sy, pulse);
    dot(16, 11 + sy, "d");
    dot(15, 12 + sy - arm, "m"); dot(16, 12 + sy - arm, "d");
    dot(15, 13 + sy - arm, "s"); dot(16, 13 + sy - arm, "d");
    dot(15, 14 + sy - arm, "d");
    // 兜とスリットの青い光（y=3..7）
    dot(10, 3 + sy, "d"); dot(11, 3 + sy, "m"); dot(12, 3 + sy, "d");
    paint(helm, 7, 4 + sy);
    dot(11, 6 + sy, pulse); dot(12, 6 + sy, "c");
    // 手前の肩鎧と腕
    dot(5, 9 + sy, "d"); dot(6, 9 + sy, "W"); dot(7, 9 + sy, "s");
    dot(5, 10 + sy, "d"); dot(6, 10 + sy, pulse);
    dot(5, 11 + sy + arm, "d"); dot(6, 11 + sy + arm, "s");
    dot(5, 12 + sy + arm, "d"); dot(6, 12 + sy + arm, "m");
    dot(5, 13 + sy + arm, "d"); dot(6, 13 + sy + arm, "s");
    dot(6, 14 + sy + arm, "d");
    return canvas;
  };
})();
return livingarmor_8bit;
},
function(){
const shadowstalker_8bit = (() => {
  // 影の魔物　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#0a0812", d: "#141021", m: "#231d36", l: "#382f54", h: "#56497d",
    c: "#dce6ff", W: "#ffffff"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }

  const head = [
    ".m.l.m.",
    ".dmllmd",
    "dmllkkk",
    "dmmkkkk",
    ".dmmmd."
  ];
  const body = [
    "..mllmd.",
    ".dmlmmd.",
    ".dmllmd.",
    "dmlmmmd.",
    "dmlmmmd.",
    "dmm.m.d."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a) * 1.0);
    const s1 = Math.sin(a * 2) > 0.35 ? 1 : (Math.sin(a * 2) < -0.35 ? -1 : 0);
    const narrow = (t >= 18 && t <= 26);

    // 縁が黒い煙のようにほつれる影の体（y=9..18）
    paint(body, 6, 9 + bob);
    // 揺れる煙の裾（途切れなし）
    dot(6, 15 + bob, "m"); dot(5 + s1, 15 + bob, "m"); dot(6 + s1, 16 + bob, "k"); dot(6 + s1, 17 + bob, "d");
    dot(8, 15 + bob, "l"); dot(8 - s1, 16 + bob, "l"); dot(9 - s1, 17 + bob, "d");
    dot(11, 15 + bob, "m"); dot(11 + s1, 16 + bob, "m"); dot(12 + s1, 17 + bob, "k");
    // 伸ばした影の腕
    dot(13, 10 + bob, "d"); dot(14, 10 + bob, "m"); dot(14, 11 + bob + s1, "m");
    dot(15, 11 + bob + s1, "k"); dot(16, 12 + bob + s1, "d");
    dot(6, 10 + bob, "l"); dot(5, 10 + bob, "l"); dot(4, 11 + bob - s1, "m");
    dot(3, 12 + bob - s1, "d"); dot(3, 11 + bob - s1, "l");
    // 浮かぶ影の粒
    dot(4 + s1, 5 + bob, "l"); dot(16 - s1, 6 + bob, "m");
    dot(16 + s1, 14 + bob, "k"); dot(4 - s1, 15 + bob, "l");
    // 頭と鋭い白い両目（すっと細まって開く）
    paint(head, 7, 4 + bob);
    if (narrow) {
      dot(11, 7 + bob, "c"); dot(12, 7 + bob, "W");
      dot(14, 7 + bob, "c");
    } else {
      dot(10, 6 + bob, "c"); dot(11, 7 + bob, "W");
      dot(13, 6 + bob, "W"); dot(14, 7 + bob, "c");
    }
    return canvas;
  };
})();
return shadowstalker_8bit;
},
function(){
const giantspider_8bit = (() => {
  // 大クモ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#160d1c", d: "#291638", m: "#4a2661", p: "#754091", l: "#ab70c4",
    r: "#9e1129", R: "#ed293c", q: "#ff7070", W: "#d8d0e0"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  function paint(rows, x, y) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]);
    }
  }
  function seg(pts, c1, c2, c3) {
    // 8本の節脚が途中で切れないよう4近傍で繋ぐ
    for (let i = 0; i < pts.length - 1; i++) {
      let [x, y] = pts[i];
      const [nx, ny] = pts[i + 1];
      const col = i === 0 ? c1 : (i === 1 ? c2 : c3);
      dot(x, y, col);
      while (x !== nx || y !== ny) {
        if (Math.abs(nx - x) >= Math.abs(ny - y)) {
          x += nx > x ? 1 : -1;
        } else {
          y += ny > y ? 1 : -1;
        }
        dot(x, y, col);
      }
    }
  }

  const abdomen = [
    "..dpppm..",
    ".dplRppm.",
    "dppRqRpmd",
    "dpppRppmd",
    "dmmRRRmm.",
    ".dmrRrmd.",
    "..ddddd.."
  ];
  const head = [
    ".dmpm.",
    "dpqqm.",
    "dmRqR.",
    ".dmWd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, 23, 23);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const dip = Math.sin(a * 2) > 0.35 ? 1 : 0;
    const l1 = Math.sin(a * 2) > 0.35 ? -2 : 0;
    const l2 = Math.sin(a * 2) < -0.35 ? -2 : 0;

    // 奥の4本の節脚（途切れず胴体へ接続）
    seg([[11, 11 + dip], [11, 7 + dip], [13, 4]], "m", "p", "d");
    seg([[12, 11 + dip], [14, 8 + dip], [17, 6]], "m", "p", "d");
    seg([[13, 12 + dip], [16, 10 + dip], [19, 11]], "m", "p", "d");
    seg([[14, 13 + dip], [17, 13 + dip + l2], [20, 15 + l2]], "m", "p", "d");

    // 黒紫の丸い腹（赤い砂時計模様）
    paint(abdomen, 4, 8 + dip);
    // 頭と赤い複眼・牙
    paint(head, 11, 10 + dip);
    dot(15, 13 + dip, "W"); dot(16, 12 + dip, "k");

    // 手前の4本の節脚（前の脚が交互にわずかに上がる）
    seg([[8, 11 + dip], [5, 10 + dip], [2, 13]], "l", "p", "m");
    seg([[9, 13 + dip], [6, 14 + dip], [4, 17]], "l", "p", "m");
    seg([[11, 14 + dip], [9, 16 + dip], [8, 19]], "l", "p", "m");
    seg([[13, 14 + dip], [16, 15 + dip + l1], [19, 18 + l1]], "l", "p", "m");
    return canvas;
  };
})();
return giantspider_8bit;
},
function(){
const carnivorousplant_8bit = (() => {
  // 人食い花　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c121e", d: "#194d2c", m: "#2b823f", g: "#52ba50", l: "#96e86b",
    r: "#591432", R: "#9e2348", p: "#d94563", q: "#ff8095", v: "#380c24",
    w: "#d8d6e0", W: "#fffef7", y: "#ffe870"
  };

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = P[c];
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, 22, 22);
    const t = ((frame % 48) + 48) % 48;
    const a = t * Math.PI * 2 / 48;
    const snap = Math.sin(a * 2) > 0.25 ? 1 : (Math.sin(a * 2) < -0.45 ? -1 : 0);
    const lw = Math.sin(a) > 0.35 ? -1 : (Math.sin(a) < -0.35 ? 1 : 0);
    const sw = Math.sin(a - 0.5) > 0.4 ? 1 : (Math.sin(a - 0.5) < -0.4 ? -1 : 0);

    // ギザギザの葉（鉢や地面なし・y=14..18）
    dot(9, 17, "d"); dot(10, 17, "g"); dot(11, 17, "m");
    dot(9, 18, "d"); dot(10, 18, "m"); dot(11, 18, "d");
    // 左葉
    dot(8, 16, "g"); dot(7, 15 + lw, "l"); dot(6, 15 + lw, "g"); dot(5, 14 + lw, "m");
    dot(4, 15 + lw, "d"); dot(5, 16 + lw, "g"); dot(7, 16, "m"); dot(6, 17 + lw, "d");
    // 右葉
    dot(12, 16, "m"); dot(13, 15 - lw, "g"); dot(14, 15 - lw, "m"); dot(15, 14 - lw, "g");
    dot(16, 15 - lw, "d"); dot(15, 16 - lw, "m"); dot(13, 16, "d"); dot(14, 17 - lw, "d");

    // 太い2pxの緑の茎とガク（首元の細りなし）
    dot(9, 16, "m"); dot(10, 16, "d");
    dot(8, 15, "g"); dot(9, 15, "m");
    dot(8, 14, "l"); dot(9, 14, "m");
    dot(7, 13, "g"); dot(8, 13, "m");
    dot(8, 12, "g"); dot(9, 12, "d");
    dot(8 + sw, 11, "g"); dot(9 + sw, 11, "m");
    dot(9 + sw, 10, "g"); dot(10 + sw, 10, "d");
    dot(9 + sw, 9, "l"); dot(10 + sw, 9, "m");
    if (sw !== 0) { dot(8, 11, "m"); dot(9, 11, "d"); }
    // ガク葉
    dot(7 + sw, 8, "l"); dot(8 + sw, 8, "g"); dot(6 + sw, 8, "m");
    dot(7 + sw, 10, "g"); dot(6 + sw, 11, "d");

    // 赤紫の斑点つき大口の怪植物ヘッド（開閉する！）
    const hx = 9 + sw;
    const hy = 7;
    const jaw = snap > 0 ? 1 : (snap < 0 ? -1 : 0);
    // 暗い口の中と舌
    for (let y = hy - 1 - jaw; y <= hy + 1 + jaw; y++) {
      for (let x = hx + 1; x <= hx + 5; x++) dot(x, y, "v");
    }
    dot(hx + 2, hy, "q"); dot(hx + 3, hy, "p"); dot(hx + 4, hy + (jaw > 0 ? 1 : 0), "q");
    // 上あご
    dot(hx, hy - 2 - jaw, "R"); dot(hx + 1, hy - 3 - jaw, "p"); dot(hx + 2, hy - 3 - jaw, "q");
    dot(hx + 3, hy - 4 - jaw, "p"); dot(hx + 4, hy - 4 - jaw, "y"); dot(hx + 5, hy - 3 - jaw, "R");
    dot(hx + 1, hy - 2 - jaw, "y"); dot(hx + 2, hy - 2 - jaw, "p"); dot(hx + 3, hy - 2 - jaw, "p");
    dot(hx + 4, hy - 2 - jaw, "R"); dot(hx + 5, hy - 2 - jaw, "p"); dot(hx + 6, hy - 2 - jaw, "R");
    // 上の白い牙
    dot(hx + 2, hy - 1 - jaw, "W"); dot(hx + 4, hy - 1 - jaw, "W"); dot(hx + 6, hy - 1 - jaw, "w");
    // 下あご
    dot(hx, hy + 1 + jaw, "R"); dot(hx + 1, hy + 2 + jaw, "p"); dot(hx + 2, hy + 2 + jaw, "R");
    dot(hx + 3, hy + 2 + jaw, "y"); dot(hx + 4, hy + 2 + jaw, "p"); dot(hx + 5, hy + 2 + jaw, "R");
    dot(hx + 1, hy + 3 + jaw, "r"); dot(hx + 2, hy + 3 + jaw, "r"); dot(hx + 3, hy + 3 + jaw, "r");
    // 下の白い牙
    dot(hx + 2, hy + 1 + jaw, "W"); dot(hx + 4, hy + 1 + jaw, "W"); dot(hx + 5, hy + 1 + jaw, "w");
    return canvas;
  };
})();
return carnivorousplant_8bit;
}
]);
