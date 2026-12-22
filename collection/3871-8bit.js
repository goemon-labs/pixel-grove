window.pixelBatch("3871-8bit",[
function(){
const veiled_lady_fungus_8bit = (() => {
  // キヌガサタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#343218", b: "#585224", c: "#847a3c",
    h: "#767c8e", s: "#bac0d2", m: "#e0e4f0", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;
    const sheenY = 7 + (t / N) * 11;

    // 白い太い柄と丸い根元のツボ（地面なし）
    for (let y = 7; y <= 19; y++) {
      px(10, y, "W"); px(11, y, "m"); px(12, y, "s");
    }
    px(9, 18, "m"); px(13, 18, "s");
    px(9, 19, "s"); px(13, 19, "s");

    // 濃い緑茶色の小さな傘
    const cap = [
      "...ccb...",
      "..ccbb...",
      ".ccbbba..",
      ".cbbaaa..",
      "cbbaaaaa."
    ];
    for (let j = 0; j < cap.length; j++) {
      for (let i = 0; i < cap[j].length; i++) px(7 + i, 2 + j, cap[j][i]);
    }

    // 繊細な白いレース網のマント（すそがゆらりと揺れる）
    for (let y = 7; y <= 16; y++) {
      const f = (y - 7) / 9;
      const hw = Math.round(2.5 + f * 4.5);
      const sx = Math.round(sway * f * f);
      const lit = Math.abs(y - sheenY) < 1.3;
      for (let dx = -hw; dx <= hw; dx++) {
        const mesh = (dx + y) % 2 === 0;
        let col = mesh ? (lit || dx < 0 ? "W" : "m") : (y > 14 ? "s" : "h");
        if (!mesh && Math.abs(dx) === hw) col = "m";
        if (mesh && dx > hw - 2) col = "s";
        px(11 + dx + sx, y, col);
      }
    }
    return canvas;
  };
})();
return veiled_lady_fungus_8bit;
},
function(){
const morel_mushroom_8bit = (() => {
  // アミガサタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#b0a296", m: "#ded4c6", w: "#fcf6ec",
    k: "#3c2214", d: "#623a20", b: "#98663a", l: "#c6945c", g: "#f4daaa"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const bend = Math.sin(ph) * 0.9;
    const sheenY = 12 - (t / N) * 10;

    // 太く白い柄（土なし）
    for (let y = 13; y <= 19; y++) {
      const f = (19 - y) / 6;
      const sx = Math.round(bend * f * 0.4);
      const hw = y >= 18 ? 3 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        px(11 + dx + sx, y, dx <= -1 ? "w" : dx >= 2 ? "s" : "m");
      }
    }

    // 蜂の巣状の深い茶色のくぼみが並ぶ円錐形の傘
    const cap = [
      "....lb....",
      "...lkdl...",
      "..bkdkdb..",
      "..lkblkb..",
      ".bkdlkdlb.",
      ".lkdkdkdb.",
      ".bkblbkdb.",
      ".lkdkdkdd.",
      ".bkdkdkdd.",
      ".lkbbkbdd.",
      "..dddddd.."
    ];
    for (let j = 0; j < cap.length; j++) {
      const y = 2 + j;
      const f = (13 - y) / 11;
      const sx = Math.round(bend * f);
      const lit = Math.abs(y - sheenY) < 1.2;
      for (let i = 0; i < cap[j].length; i++) {
        let ch = cap[j][i];
        if (ch === ".") continue;
        if (lit && (ch === "l" || ch === "b")) ch = "g";
        px(6 + i + sx, y, ch);
      }
    }
    return canvas;
  };
})();
return morel_mushroom_8bit;
},
function(){
const blue_entoloma_8bit = (() => {
  // ソライロタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#1652a2", b: "#2688e2", l: "#58c0fa", a: "#a4e6ff", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function shroom(cx, topY, hw, capH, stemH, sw, sheenX) {
    const sx = Math.round(sw);
    // 細い柄
    for (let y = topY + capH; y < topY + capH + stemH; y++) {
      const f = (topY + capH + stemH - y) / stemH;
      const x = Math.round(cx + sw * f);
      px(x, y, "l");
      if (hw >= 4) px(x + 1, y, "d");
    }
    // 丸い三角帽の傘
    for (let j = 0; j < capH; j++) {
      const f = (j + 1) / capH;
      const rw = Math.max(0, Math.round(hw * f));
      for (let dx = -rw; dx <= rw; dx++) {
        const x = cx + dx + sx;
        const y = topY + j;
        let col = dx < -1 ? "a" : dx > 1 ? "d" : dx === 0 ? "l" : "b";
        if (j === capH - 1) col = dx <= 0 ? "b" : "d";
        if (dx < 1 && Math.abs(x - sheenX) < 1.0) col = "W";
        px(x, y, col);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.sin(ph) * 0.85;
    const sw2 = Math.sin(ph - 0.8) * 0.85;
    const sheenX = 2 + (t / N) * 18;

    // 二本のソライロタケ（右は少し小さく奥、左は高く手前）
    shroom(15, 7, 4, 5, 7, sw2, sheenX - 2);
    shroom(8, 3, 5, 6, 10, sw1, sheenX);
    return canvas;
  };
})();
return blue_entoloma_8bit;
},
function(){
const coral_fungus_8bit = (() => {
  // ホウキタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    B: "#ce9e5c", b: "#eec88c",
    d: "#a44216", o: "#e0701a", l: "#fcac2a", y: "#ffde5e", W: "#fffac0"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const coral = [
    ".yy..yy..yy..yy.",
    ".yl..yl..yl..yl.",
    "yllo.ylloylo.ylo",
    "yloo.ylooylooylo",
    "loooolooyloooloo",
    ".oooolooolooood.",
    ".oooolooolooood.",
    "..ooodooodoodd..",
    "..oodooodoood...",
    "...odddddddd....",
    "...odddddddd....",
    "...bbbbBBBB.....",
    "..bbbbBBBBBB....",
    "..bbbBBBBBBB....",
    "...bbBBBBBB.....",
    "....BBBBBB......"
  ];

  const tips = [
    [4, 3], [8, 3], [12, 3], [16, 3], [3, 6], [17, 6]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sw = Math.round(Math.sin(ph) * 0.7);
    const lit = Math.floor((t / N) * tips.length);

    // 珊瑚のように幾重にも枝分かれする黄橙色のホウキタケ（地面なし）
    for (let j = 0; j < coral.length; j++) {
      const dx = j < 5 ? sw : 0;
      for (let i = 0; i < coral[j].length; i++) {
        px(3 + i + dx, 3 + j, coral[j][i]);
      }
    }

    // 先端が順に明るく光る
    const [tx, ty] = tips[lit];
    px(tx + sw, ty, "W");
    px(tx + sw + 1, ty, "y");
    const [tx2, ty2] = tips[(lit + 1) % tips.length];
    px(tx2 + sw, ty2, "y");
    return canvas;
  };
})();
return coral_fungus_8bit;
},
function(){
const lions_mane_fungus_8bit = (() => {
  // ヤマブシタケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    s: "#a4aec6", m: "#ced6e8", w: "#eef2fa", W: "#ffffff"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sheenX = 3 + (t / N) * 16;

    // 丸くふんわりした白い本体
    const dome = [
      ".....WWWWwwm.....",
      "...WWWWwwwwmms...",
      "..WWwwwwwwmmmss..",
      ".WWwwwwmmmmmmsss.",
      ".Wwwwwmmmmmmssss."
    ];
    for (let j = 0; j < dome.length; j++) {
      for (let i = 0; i < dome[j].length; i++) {
        let ch = dome[j][i];
        if (ch === ".") continue;
        if (Math.abs((2 + i) - sheenX) < 1.2) ch = "W";
        px(2 + i, 3 + j, ch);
      }
    }

    // 氷柱のように幾重にも垂れ下がる白い針（波打って揺れる）
    const lens = [5, 7, 8, 9, 10, 11, 11, 11, 10, 10, 9, 8, 7, 5];
    for (let i = 0; i < lens.length; i++) {
      const bx = 4 + i;
      const h = lens[i];
      const wave = Math.sin(ph - i * 0.45) * 0.9;
      for (let j = 0; j < h; j++) {
        const f = j / h;
        const x = bx + Math.round(wave * f);
        const y = 7 + j;
        let col = i % 2 === 0 ? "W" : "w";
        if (j > h - 3) col = i % 2 === 0 ? "m" : "s";
        else if (bx > 13) col = "m";
        if (Math.abs(x - sheenX) < 1.2) col = "W";
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return lions_mane_fungus_8bit;
},
function(){
const ammonite_fossil_8bit = (() => {
  // アンモナイトの化石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#52463e", b: "#7a6a5c", c: "#a08e7a",
    d: "#664e38", e: "#9a7e5a", f: "#caae84", g: "#ead6b2", W: "#fffaec"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.1;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const waveR = (t / N) * 8.5;
    const cx = 10.5, cy = 10.5;

    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x - cx, dy = y - cy;
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const r = Math.hypot(rx, ry);
        const ang = Math.atan2(ry, rx);
        const stoneR = 8.2 + 0.5 * Math.sin(ang * 4 + 0.3);
        if (r > stoneR) continue;

        let col = rx + ry < -2 ? "c" : rx + ry > 3.5 ? "a" : "b";
        // 内側のらせん模様と細かな肋線
        if (r < 6.4) {
          const sp = ((ang + Math.PI) / (Math.PI * 2) + r * 0.38) % 1;
          const rib = Math.sin(ang * 14 + r * 0.5);
          if (sp < 0.22) col = "d";
          else if (rib > 0.2) col = Math.abs(r - waveR) < 1.1 ? "W" : "g";
          else if (rib > -0.3) col = "f";
          else col = "e";
          if (r < 1.4) col = Math.abs(waveR - 1) < 1.2 ? "W" : "d";
        }
        px(x, y, col);
      }
    }
    return canvas;
  };
})();
return ammonite_fossil_8bit;
},
function(){
const dino_footprint_8bit = (() => {
  // 恐竜の足跡化石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#52241c", b: "#8a4430", c: "#b66648", d: "#d48a64",
    k: "#341614", m: "#622a20",
    s: "#eec894", W: "#ffe8be"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const slab = [
    "...ddddcccccbb...",
    "..ddcccccccccbb..",
    ".ddcccdccccccbba.",
    ".dcccdcccdcccbba.",
    "ddcccddccdcccbba.",
    "dccccddccdcccbba.",
    "dcccccdccdcccbbba",
    "dcccbccdccbbbbbba",
    ".ccbbbmkmkmmbbba.",
    ".cbbbmkkkkmmbba..",
    "..bbbmkkmkmbbba..",
    "..bbbmmkkmbbba...",
    "...bbbmmmmbbaa...",
    "...aaabbbbaaa....",
    "....aaaaaaaa....."
  ];
  const rim = [
    [6, 6], [7, 5], [10, 4], [11, 5], [14, 6],
    [13, 9], [12, 12], [10, 14], [8, 12], [7, 9]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sh = Math.sin(ph) > 0.25 ? 1 : 0;

    // 赤褐色の乾いた岩片
    for (let j = 0; j < slab.length; j++) {
      for (let i = 0; i < slab[j].length; i++) {
        px(3 + i, 3 + j, slab[j][i]);
      }
    }

    // 鋭い三本指の巨大な恐竜の足跡（くっきりV字）
    const deep = sh ? "k" : "m";
    const mid = sh ? "m" : "k";
    const toes = [
      // 左指
      [5, 7, "m"], [6, 7, "k"], [6, 8, "k"], [7, 9, deep], [8, 10, "k"], [8, 11, "k"],
      // 中央の長い指
      [10, 5, "m"], [10, 6, "k"], [11, 6, "m"], [10, 7, "k"], [11, 7, deep],
      [10, 8, deep], [11, 8, "k"], [10, 9, "k"], [11, 9, "k"], [10, 10, "k"], [10, 11, "k"],
      // 右指
      [15, 7, "m"], [14, 7, "k"], [14, 8, deep], [13, 9, "k"], [12, 10, "k"], [12, 11, "k"],
      // かかとへのくぼみ
      [9, 11, "k"], [11, 11, "k"], [9, 12, mid], [10, 12, "k"], [11, 12, mid],
      [9, 13, "k"], [10, 13, deep], [11, 13, "k"], [10, 14, "m"]
    ];
    for (const [tx, ty, col] of toes) px(tx, ty, col);

    // 乾いた砂粒が一つ舞う
    const [sx, sy] = rim[Math.floor((t / N) * rim.length)];
    px(sx, sy, t % 6 < 3 ? "W" : "s");
    return canvas;
  };
})();
return dino_footprint_8bit;
},
function(){
const fern_fossil_8bit = (() => {
  // シダ植物の化石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#3c404a", b: "#5e6470", c: "#868e9c",
    s: "#bac4d6", W: "#e8f0fc",
    k: "#1a1a22", d: "#2c2c36"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const band = (t / N) * 36 - 4;

    // 平たい暗灰色の頁岩
    for (let y = 3; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if (x === 3 && y === 3) continue;
        if (x === 18 && y === 3) continue;
        if (x === 18 && y === 18) continue;
        if (x === 3 && y === 18) continue;
        let col = (x <= 5 || y <= 5) ? "c" : (x >= 16 || y >= 16) ? "a" : "b";
        if (x === 18 && y < 7) col = "a";
        const d = Math.abs((x + y) - band);
        if (d < 1.1) col = "W";
        else if (d < 2.2) col = "s";
        px(x, y, col);
      }
    }

    // 炭のように黒く焼き付いた古代シダの羽状葉脈
    const stem = [
      [6, 16], [7, 15], [8, 14], [9, 13], [10, 12],
      [11, 11], [12, 10], [13, 9], [14, 8], [15, 7], [16, 6]
    ];
    for (let i = 0; i < stem.length; i++) {
      const [sx, sy] = stem[i];
      px(sx, sy, "k");
      if (i >= 1 && i <= 8) {
        const len = i === 1 || i === 8 ? 2 : i === 2 || i === 7 ? 3 : 4;
        for (let k = 1; k <= len; k++) {
          px(sx - k, sy - (k > 2 ? 1 : 0), k === len ? "d" : "k");
          px(sx + (k > 2 ? 1 : 0), sy + k, k === len ? "d" : "k");
        }
      }
    }
    return canvas;
  };
})();
return fern_fossil_8bit;
},
function(){
const petrified_wood_8bit = (() => {
  // 珪化木　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#4c3a34", b: "#765c50", c: "#9c8070",
    d: "#7e2622", r: "#ba4a2c", o: "#e48834", y: "#f4d2a2", W: "#fffcf0"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = (t / N) * 28 - 4;

    // 右下へ伸びる粗い石化した樹皮の丸太本体
    for (let s = 0; s <= 6; s++) {
      const cx = 8 + s * 1.1;
      const cy = 9 + s * 1.1;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (Math.hypot(dx / 5.1, dy / 4.4) > 1) continue;
          const col = dy < -1 ? "c" : dx + dy > 2.5 ? "a" : "b";
          px(cx + dx, cy + dy, col);
        }
      }
    }

    // 左上の斜め切り口：瑪瑙のような赤茶・琥珀・白の年輪断面
    const fcx = 8, fcy = 9;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx / 5.2, dy / 4.6);
        if (d > 1) continue;
        let col = "b";
        if (d > 0.85) col = dx + dy < 0 ? "c" : "a";
        else if (d > 0.68) col = "d";
        else if (d > 0.50) col = "r";
        else if (d > 0.34) col = "o";
        else if (d > 0.16) col = "y";
        else col = "d";
        if (d <= 0.84 && Math.abs((fcx + dx + fcy + dy) - sheen) < 1.1) col = "W";
        px(fcx + dx, fcy + dy, col);
      }
    }
    return canvas;
  };
})();
return petrified_wood_8bit;
},
function(){
const desert_rose_stone_8bit = (() => {
  // 砂漠のバラ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#886044", b: "#b88e66", c: "#dcba90", d: "#f4e0bc", W: "#fffff4"
  };

  function px(x, y, c) {
    if (!c || c === ".") return;
    x = Math.round(x); y = Math.round(y);
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const base = [
    "......ddddc.......",
    "....ddcccbbda.....",
    "..ddccbbddbcbda...",
    ".dccbbddcccbbdda..",
    ".ccbbdccaaacdbbda.",
    "dcbddcabbddacbbda.",
    "cbbdccabcccbabbaa.",
    "abbccbabccbbabbaa.",
    ".abbbabbbbbbabba..",
    ".aabbbabbaabbba...",
    "..aaabbbaabbaa....",
    "...aaaaaaaaaa....."
  ];
  const edges = [
    [8, 4], [12, 5], [16, 7], [17, 10], [14, 13],
    [10, 14], [5, 13], [2, 10], [3, 7], [5, 5]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const dy = Math.sin(ph) > 0.45 ? 1 : 0;
    const dx = Math.cos(ph) > 0.55 ? 1 : 0;
    const gIdx = Math.floor((t / N) * edges.length);

    // 幾重にも重なった淡い砂色の結晶板の花びら
    for (let j = 0; j < base.length; j++) {
      for (let i = 0; i < base[j].length; i++) {
        px(2 + i + (dy && j < 4 ? dx : 0), 4 + j + (j > 6 ? 0 : 0), base[j][i]);
      }
    }
    // 縁を順にきらりと白く光らせる
    const [ex, ey] = edges[gIdx];
    px(ex, ey, "W");
    const [ex2, ey2] = edges[(gIdx + 1) % edges.length];
    px(ex2, ey2, "d");
    return canvas;
  };
})();
return desert_rose_stone_8bit;
}
]);
