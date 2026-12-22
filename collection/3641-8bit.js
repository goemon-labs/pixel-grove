window.pixelBatch("3641-8bit",[
function(){
const drinkingbird_8bit = (() => {
  // 水飲み鳥のおもちゃ 12fps・48コマ
  const S = 20, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#881628", R: "#e02e3c", p: "#ff706e", h: "#ffc4c0",
    g: "#8abad6", G: "#caecfc", w: "#f2fcff",
    b: "#123a94", B: "#2a7ee8", c: "#7acaff",
    o: "#a47818", y: "#f4c430", Y: "#fff49e", k: "#282a3c"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let bow = 0, liq = 0.28;
    if (u < 0.55) {
      const k = u / 0.55;
      bow = Math.pow(k, 1.35);
      liq = 0.25 + k * 0.72;
    } else if (u < 0.68) {
      bow = 1;
      liq = 0.97;
    } else if (u < 0.84) {
      const k = (u - 0.68) / 0.16;
      bow = 1 - Math.sin(k * Math.PI * 0.5);
      liq = 0.97 - k * 0.72;
    }

    const pivX = 8.5, pivY = 11.0;
    const ang = bow * 1.12;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (lx, ly) => [
      Math.round(pivX + lx * ca - ly * sa),
      Math.round(pivY + lx * sa + ly * ca)
    ];

    // 青い台座と金の脚（静止）
    for (let x = 4; x <= 13; x++) {
      px(x, 16, x < 9 ? "c" : x < 12 ? "B" : "b");
      px(x, 17, x < 10 ? "B" : "b");
    }
    px(7, 11, "y"); px(7, 12, "y"); px(7, 13, "o"); px(7, 14, "o"); px(7, 15, "o");
    px(10, 11, "Y"); px(10, 12, "y"); px(10, 13, "y"); px(10, 14, "o"); px(10, 15, "o");

    // ガラス管と赤液
    for (let s = -4; s <= 4; s++) {
      const [gx, gy] = pt(0, s);
      const frac = (4 - s) / 8;
      const fill = frac <= liq;
      px(gx, gy, fill ? "R" : "G");
      px(gx + 1, gy, fill ? "r" : "g");
    }

    // 尾羽
    const [tx, ty] = pt(-2, 4);
    px(tx, ty, "p"); px(tx - 1, ty, "R");

    // 下の赤い丸フラスコ
    const [bx, by] = pt(0, 4);
    px(bx - 1, by - 1, "p"); px(bx, by - 1, "R"); px(bx + 1, by - 1, "R");
    px(bx - 1, by, "h"); px(bx, by, "R"); px(bx + 1, by, "r");
    px(bx, by + 1, "r"); px(bx + 1, by + 1, "r");

    // 上のガラスの頭＋くちばし＋赤い帽子
    const [hx, hy] = pt(0, -5);
    px(hx - 1, hy - 1, "w"); px(hx, hy - 1, liq > 0.85 ? "p" : "G"); px(hx + 1, hy - 1, liq > 0.85 ? "R" : "g");
    px(hx - 1, hy, "G"); px(hx, hy, liq > 0.72 ? "R" : "w"); px(hx + 1, hy, "k");
    px(hx - 1, hy + 1, "g"); px(hx, hy + 1, "G"); px(hx + 1, hy + 1, "g");

    const [kx, ky] = pt(2.5, -4.5);
    px(kx, ky, "R"); px(kx + 1, ky, "p");

    const [cx, cy] = pt(0, -7);
    px(cx - 2, cy + 1, "r"); px(cx - 1, cy + 1, "R"); px(cx, cy + 1, "R"); px(cx + 1, cy + 1, "p");
    px(cx - 1, cy, "p"); px(cx, cy, "R"); px(cx + 1, cy, "r");
    px(cx - 1, cy - 1, "h"); px(cx, cy - 1, "R");

    px(8, 11, "Y"); px(9, 11, "o");
    return canvas;
  };
})();
return drinkingbird_8bit;
},
function(){
const sandcastlekit_8bit = (() => {
  // 砂場バケツセット 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#8a182a", R: "#de2e3c", p: "#ff706e", h: "#ffc4c0",
    o: "#ac7610", y: "#facc2a", Y: "#fff07e", W: "#ffffff",
    b: "#1c70ae", B: "#46b2f0", c: "#9ae4ff",
    g: "#167442", G: "#34c662", l: "#92f6a2"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const handleSway = Math.sin(u * Math.PI * 2) > 0.3 ? 1 : Math.sin(u * Math.PI * 2) < -0.3 ? -1 : 0;
    const sh = Math.sin(u * Math.PI * 2) > 0.35 ? -1 : 0;
    const sheenX = Math.round(7 + (Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 6);

    // 黄色いシャベル（くっきり太めの柄と刃）
    px(4 + sh, 3, "Y"); px(5 + sh, 3, "Y"); px(6 + sh, 3, "y");
    px(4 + sh, 4, "y"); px(5 + sh, 4, "o"); px(6 + sh, 4, "o");
    px(5 + sh, 5, "Y"); px(6 + sh, 5, "y");
    px(6, 6, "Y"); px(7, 6, "y");
    px(6, 7, "Y"); px(7, 7, "o");
    px(7, 8, "y"); px(8, 8, "o");

    // 水色の熊手（右上）
    px(14, 3, "c"); px(15, 3, "B"); px(16, 3, "c"); px(17, 3, "B");
    px(14, 4, "B"); px(15, 4, "b"); px(16, 4, "B"); px(17, 4, "b");
    px(15, 5, "c"); px(16, 5, "b");
    px(14, 6, "B"); px(15, 6, "b");
    px(13, 7, "B"); px(14, 7, "b");
    px(12, 8, "B"); px(13, 8, "b");

    // 赤いバケツ本体
    for (let y = 9; y <= 17; y++) {
      const inset = Math.floor((y - 9) / 4);
      for (let x = 5 + inset; x <= 14 - inset; x++) {
        let k = "R";
        if (y === 9) k = x < 12 ? "p" : "R";
        else if (y === 10) k = "r";
        else if (y === 17 || x === 14 - inset) k = "r";
        else if (x === 5 + inset) k = "p";
        px(x, y, k);
      }
    }
    for (let y = 11; y <= 15; y++) {
      if (sheenX >= 7 && sheenX <= 12) px(sheenX, y, y === 11 ? "W" : "h");
    }

    // 少し揺れるバケツの持ち手
    px(4, 10, "y"); px(15, 10, "o");
    px(4, 11 + handleSway, "Y"); px(15, 11 + handleSway, "o");
    for (let x = 5; x <= 14; x++) {
      const curve = Math.abs(x - 9.5) < 3.2 ? 1 : 0;
      px(x, 12 + handleSway + curve, x < 10 ? "Y" : x < 13 ? "y" : "o");
    }

    // 緑の星型砂型（右下手前）
    px(16, 13, "l");
    px(14, 14, "l"); px(15, 14, "G"); px(16, 14, "G"); px(17, 14, "G"); px(18, 14, "g");
    px(15, 15, "l"); px(16, 15, "G"); px(17, 15, "g");
    px(14, 16, "G"); px(15, 16, "G"); px(16, 16, "g"); px(17, 16, "G"); px(18, 16, "g");
    px(15, 17, "g"); px(17, 17, "g");
    return canvas;
  };
})();
return sandcastlekit_8bit;
},
function(){
const bathduck_8bit = (() => {
  // お風呂のアヒル玩具 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    o: "#ac6e10", y: "#eeb016", Y: "#ffdc34", h: "#fff8a2", W: "#ffffff",
    b: "#a43a12", B: "#f26e1c", l: "#ffb056",
    c: "#3694e0", C: "#90daff", k: "#1c1422"
  };

  // 右向きのつやある黄色いゴムアヒル（16x12）
  const duck = [
    ".........YYhY...",
    "........YYYYWY..",
    ".......YYYYYkYB.",
    ".......YYYYYYYBl",
    "........YYYYYbb.",
    "YY......YYYYY...",
    "YhhYY..YYYYYYY..",
    ".YYYYYYYYYhhYY..",
    ".YYYyyyYYYYYYY..",
    ".yYYyyyYYYYYYy..",
    "..yyyyYYYYyyy...",
    "...ooooooooo...."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const tilt = Math.sin(u * Math.PI * 2);
    const bob = Math.round(Math.sin(u * Math.PI * 2 + 0.6) * 0.9);
    const ox = 3, oy = 6 + bob;

    for (let j = 0; j < duck.length; j++) {
      const row = duck[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dy = Math.round((i - 8) * tilt * 0.14);
        px(ox + i, oy + j + dy, ch);
      }
    }

    // 背中からぴょんと跳ねて消える小さな水滴1粒
    if (u >= 0.18 && u < 0.72) {
      const k = (u - 0.18) / 0.54;
      const dx = Math.round(7 - k * 2.5);
      const dy = Math.round(10 - Math.sin(k * Math.PI) * 5.2);
      px(dx, dy, "C");
      if (k < 0.65) px(dx, dy + 1, "c");
      if (k > 0.18 && k < 0.55) px(dx - 1, dy, "W");
    }
    return canvas;
  };
})();
return bathduck_8bit;
},
function(){
const playtent_8bit = (() => {
  // キッズティピーテント 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    s: "#a69072", c: "#dbcaa9", C: "#f2e5c8", w: "#fffaf0",
    b: "#2a699e", B: "#5cb0e8", l: "#c2ecff",
    d: "#764826", m: "#ac7240", M: "#dea66c",
    k: "#363044", g: "#564e68", r: "#c2445e", R: "#f47e94"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const open = Math.sin(u * Math.PI * 2) > 0.15 ? 1 : 0;
    const shineX = 4 + Math.floor(u * 14);

    // 上から交差して覗く木の支柱
    px(8, 2, "M"); px(9, 3, "m"); px(10, 4, "d"); px(11, 5, "m");
    px(13, 2, "M"); px(12, 3, "m"); px(11, 4, "m"); px(10, 5, "d");
    px(10, 2, "m"); px(11, 3, "d");

    // クリーム色の三角テント布（縁をしっかり陰影付け）
    for (let y = 5; y <= 18; y++) {
      const k = (y - 5) / 13;
      const hw = Math.round(1.0 + k * 7.2);
      for (let x = 10 - hw; x <= 11 + hw; x++) {
        let col = x < 9 ? "C" : x < 12 ? "c" : "s";
        if (x === 10 - hw) col = "w";
        if (x === 11 + hw || y === 18) col = "s";
        px(x, y, col);
      }
    }

    // 暗い入口
    for (let y = 11; y <= 18; y++) {
      const half = Math.round(((y - 11) / 7) * (2.2 + open * 0.9));
      for (let x = 10 - half; x <= 11 + half; x++) {
        px(x, y, y < 14 ? "k" : "g");
      }
    }

    // 入口の垂れ布＋赤いリボン留め
    for (let y = 11; y <= 18; y++) {
      const half = Math.round(((y - 11) / 7) * (2.2 + open * 0.9));
      px(10 - half, y, y === 14 ? "R" : "w");
      px(11 + half, y, y === 14 ? "r" : "c");
    }

    // 水色のミニ星模様（十字のきらめき）
    const stars = [[7, 13], [14, 13], [10, 8]];
    for (const [sx, sy] of stars) {
      const lit = Math.abs(sx - shineX) <= 2;
      const col = lit ? "l" : sx < 11 ? "B" : "b";
      px(sx, sy, col);
      if (sx !== 10) { px(sx - 1, sy, col); px(sx + 1, sy, col); px(sx, sy - 1, col); }
    }
    px(5, 16, "B"); px(16, 16, "b");
    return canvas;
  };
})();
return playtent_8bit;
},
function(){
const diecastcar_8bit = (() => {
  // ダイキャストミニカー 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#761020", d: "#c41e2c", R: "#ee363e", p: "#ff7e78", h: "#ffccc8", W: "#ffffff",
    t: "#202436", g: "#404a68", m: "#7e90b0", s: "#cedef4",
    b: "#3c7ec4", c: "#8ed2fc", y: "#fcd84a", Y: "#fff8b2"
  };

  // 右向きの真っ赤な流線型ミニカー（18x7）
  const car = [
    ".....pWWWWpp......",
    "....pWbbccbcR.....",
    "..pRRRRRRRRRRpp...",
    ".RWWWWWWWWWWWWWRY.",
    ".RRRRRRRRRRRRRRRY.",
    ".dRddRRRRRRRRddRd.",
    "..kk..kkkkkk..kk.."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function wheel(cx, cy, ph) {
    px(cx, cy, "t"); px(cx + 1, cy, "t"); px(cx + 2, cy, "t");
    px(cx, cy + 1, "t"); px(cx + 1, cy + 1, "s"); px(cx + 2, cy + 1, "g");
    px(cx, cy + 2, "t"); px(cx + 1, cy + 2, "g"); px(cx + 2, cy + 2, "t");
    if (ph === 0) px(cx + 1, cy + 1, "W");
    else if (ph === 1) px(cx + 1, cy + 1, "m");
    else if (ph === 2) px(cx + 2, cy + 1, "s");
    else px(cx, cy + 1, "s");
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const by = Math.round(Math.sin(u * Math.PI * 4) * 0.8);
    const sheenX = 5 + Math.round((Math.sin(u * Math.PI * 2) * 0.5 + 0.5) * 10);
    const ph = t % 4;

    const ox = 2, oy = 8 + by;
    for (let j = 0; j < car.length; j++) {
      const row = car[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 屋根の上を前後に滑る白い光沢
    if (sheenX >= 7 && sheenX <= 12) {
      px(sheenX, oy, "W");
      px(sheenX + 1, oy, "h");
    }

    // 前照灯の小さなきらめき
    if (u < 0.5) px(19, oy + 3, "Y");

    // くるくる回る銀ホイール
    wheel(4, 13, ph);
    wheel(13, 13, (ph + 1) % 4);
    return canvas;
  };
})();
return diecastcar_8bit;
},
function(){
const coinpusher_8bit = (() => {
  // メダルプッシャー機 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#123486", B: "#246cd6", c: "#58a8f8", s: "#b8e6ff",
    o: "#a67012", g: "#eeb220", y: "#ffde4a", Y: "#fffab0",
    m: "#525e7a", l: "#8898b6", w: "#c6d4ec", W: "#f6faff",
    k: "#2a344e", n: "#4a5e84", a: "#7aa6d6", r: "#e23858"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const push = Math.sin(u * Math.PI * 2) * 0.5 + 0.5;
    const shelfY = 10 + Math.round(push * 2.2);
    const tip = push > 0.65;
    const blink = (t % 12) < 6;

    // 青と金のアーケード筐体（斜め正面）
    for (let y = 2; y <= 19; y++) {
      for (let x = 4; x <= 17; x++) {
        let k = "B";
        if (y === 2 || y === 3) k = x < 14 ? "y" : "g";
        else if (x === 4 || x === 17) k = y < 14 && (x === 4 ? true : false) ? "c" : x === 17 ? "d" : "B";
        else if (y >= 15) k = x === 17 || y === 19 ? "d" : "B";
        px(x, y, k);
      }
    }
    // 金装飾フレーム（上部と両脇）
    for (let x = 5; x <= 16; x++) px(x, 4, x % 2 ? "Y" : "g");
    px(5, 3, blink ? "Y" : "r"); px(16, 3, blink ? "r" : "Y");
    for (let y = 5; y <= 14; y++) {
      px(5, y, "y"); px(16, y, "o");
    }

    // 暗いガラス内部
    for (let y = 5; y <= 14; y++) {
      for (let x = 6; x <= 15; x++) {
        px(x, y, y < 8 ? "k" : "n");
      }
    }
    // 上部のガラス反射
    px(7, 6, "a"); px(8, 5, "a"); px(7, 7, "n");

    // 滑らかに奥と手前へ往復する銀プッシャーテーブル
    for (let x = 6; x <= 15; x++) {
      px(x, shelfY, x < 12 ? "W" : "w");
      px(x, shelfY + 1, x < 13 ? "l" : "m");
    }

    // テーブル上の金メダル列
    px(7, shelfY - 1, "y"); px(9, shelfY - 1, "Y");
    px(11, shelfY - 1, "g"); px(13, shelfY - 1, "y");

    // 手前の縁に並ぶ金メダル（端の一枚が傾く）
    px(7, 13, "y"); px(9, 13, "g"); px(11, 13, "Y"); px(13, 13, "y");
    if (tip) {
      px(10, 14, "Y"); px(10, 15, "g");
    } else {
      px(10, 13, "o");
    }

    // 下のメダル取り出し口
    for (let x = 7; x <= 14; x++) {
      px(x, 16, "k"); px(x, 17, "k");
    }
    px(8, 17, "y"); px(12, 17, "g");
    return canvas;
  };
})();
return coinpusher_8bit;
},
function(){
const whackamole_8bit = (() => {
  // もぐらたたき台 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#88182a", R: "#de2e3c", p: "#ff706e",
    o: "#ac7810", y: "#face2c", Y: "#fff6a2",
    g: "#166c3a", G: "#30ba56", l: "#70e880",
    k: "#162432", d: "#222430",
    b: "#623822", B: "#9e5e36", h: "#ce9058",
    n: "#ee849e"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function mole(cx, baseY, pop) {
    if (pop <= 0.08) return;
    const ht = pop > 0.65 ? 5 : pop > 0.35 ? 3 : 2;
    for (let j = 0; j < ht; j++) {
      const y = baseY - j;
      px(cx - 1, y, j === ht - 1 ? "h" : "B");
      px(cx, y, j === ht - 1 ? "h" : "B");
      px(cx + 1, y, j === ht - 1 ? "B" : "b");
    }
    if (ht >= 3) {
      px(cx - 1, baseY - ht + 2, "d");
      px(cx + 1, baseY - ht + 2, "d");
      px(cx, baseY - ht + 2, "n");
      px(cx - 1, baseY - ht + 3, "h");
      px(cx, baseY - ht + 3, "h");
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let popL = 0, popR = 0;
    if (u < 0.45) popL = Math.sin((u / 0.45) * Math.PI);
    if (u >= 0.48 && u < 0.94) popR = Math.sin(((u - 0.48) / 0.46) * Math.PI);

    // 赤と黄の筐体背部
    for (let x = 4; x <= 17; x++) {
      px(x, 6, x < 14 ? "p" : "R");
      px(x, 7, x % 2 ? "y" : "Y");
      px(x, 8, "r");
    }

    // 緑の盤面
    for (let y = 9; y <= 14; y++) {
      const x0 = y < 11 ? 4 : 3;
      const x1 = y < 11 ? 17 : 18;
      for (let x = x0; x <= x1; x++) {
        px(x, y, y === 9 ? "l" : x === x1 || y === 14 ? "g" : "G");
      }
    }

    // 5つの丸い穴
    const holes = [[7, 10], [14, 10], [10, 11], [6, 13], [15, 13]];
    for (const [hx, hy] of holes) {
      px(hx - 1, hy, "k"); px(hx, hy, "d"); px(hx + 1, hy, "k");
    }

    // 赤い前面筐体と黄トリム
    for (let y = 15; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if (y === 15) px(x, y, x < 14 ? "y" : "o");
        else px(x, y, x === 18 || y === 18 ? "r" : x === 3 ? "p" : "R");
      }
    }
    px(10, 17, "k"); px(11, 17, "k");

    // 交互にぴょこっと飛び出す茶色いもぐら（奥左・手前右）
    mole(7, 10, popL);
    mole(15, 13, popR);
    return canvas;
  };
})();
return whackamole_8bit;
},
function(){
const racingcabinet_8bit = (() => {
  // レースゲーム筐体 12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#821628", R: "#d82a38", p: "#ff6c68",
    k: "#242638", d: "#404662", g: "#747e9c", w: "#c6d2e8",
    b: "#1c70d8", c: "#58bafc", s: "#c4f0ff",
    G: "#289842", l: "#5cd060", a: "#303244", y: "#fcd644", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const steer = Math.sin(u * Math.PI * 2);
    const scroll = t % 6;

    // 暗い頑丈な台座ベース
    for (let y = 16; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        px(x, y, y === 18 ? "k" : y === 16 ? "g" : "d");
      }
    }

    // 左側の赤いバケットシート
    px(3, 8, "p"); px(4, 8, "R");
    px(3, 9, "R"); px(4, 9, "r");
    px(4, 10, "R"); px(5, 10, "r");
    px(4, 11, "R"); px(5, 11, "r");
    px(4, 12, "R"); px(5, 12, "R"); px(6, 12, "p");
    px(4, 13, "r"); px(5, 13, "R"); px(6, 13, "R"); px(7, 13, "p");
    px(5, 14, "r"); px(6, 14, "r"); px(7, 14, "r"); px(8, 14, "r");
    px(5, 15, "r"); px(6, 15, "r");

    // 右側のモニター筐体
    for (let y = 4; y <= 15; y++) {
      for (let x = 10; x <= 18; x++) {
        if (y === 4 && x === 10) continue;
        px(x, y, y === 4 ? "p" : x === 18 || y === 15 ? "r" : x === 10 ? "p" : "R");
      }
    }

    // 大型モニター画面（青い空・緑の丘・流れる路面ライン）
    for (let y = 6; y <= 11; y++) {
      for (let x = 11; x <= 16; x++) {
        if (y <= 7) px(x, y, y === 6 ? "b" : "c");
        else if (y === 8) px(x, y, x < 14 ? "l" : "G");
        else {
          const half = y === 9 ? 1 : y === 10 ? 2 : 3;
          const dist = Math.abs(x - 13.5);
          if (dist < half) {
            const dash = ((y + scroll) % 3 === 0) && dist < 0.7;
            px(x, y, dash ? "y" : "a");
          } else {
            px(x, y, (y + scroll) % 2 ? "G" : "l");
          }
        }
      }
    }
    px(12, 6, "s"); px(15, 6, "W");

    // 黒いダッシュボードと左右に切れるハンドル
    px(8, 12, "d"); px(9, 12, "g"); px(10, 12, "k");
    px(9, 13, "d"); px(10, 13, "k");
    px(9, 14, "k"); px(10, 14, "k");
    const tilt = steer > 0.35 ? 1 : steer < -0.35 ? -1 : 0;
    px(7, 10 - tilt, "w");
    px(8, 10, "k");
    px(9, 10 + tilt, "w");
    px(7, 11 - tilt, "g");
    px(8, 11, "d");
    return canvas;
  };
})();
return racingcabinet_8bit;
},
function(){
const rhythmcabinet_8bit = (() => {
  // 音楽ゲーム筐体 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#12101e", d: "#202232", g: "#343852", m: "#545c7e", l: "#8490b2",
    b: "#1884e2", c: "#60d8ff", C: "#d6faff",
    p: "#d62a8a", P: "#ff72c4", h: "#ffd4ee",
    y: "#fcd842", G: "#4ae476", W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;

    // 黒い縦型筐体本体
    for (let y = 2; y <= 19; y++) {
      for (let x = 5; x <= 16; x++) {
        let col = "d";
        if (y === 2) col = "m";
        else if (y === 19) col = "k";
        else if (x === 5 || x === 16) col = "g";
        px(x, y, col);
      }
    }

    // 左右を縁取る青と桃のネオン
    for (let y = 3; y <= 18; y++) {
      px(5, y, (y + t) % 6 < 2 ? "C" : "c");
      px(16, y, (y + t + 3) % 6 < 2 ? "h" : "P");
    }

    // 画面上部の飾りライト
    px(7, 3, "c"); px(8, 3, "C"); px(10, 3, "W"); px(11, 3, "W"); px(13, 3, "h"); px(14, 3, "P");

    // 画面エリア
    for (let y = 5; y <= 12; y++) {
      for (let x = 7; x <= 14; x++) {
        px(x, y, y === 12 ? "l" : "k");
      }
    }

    // 色とりどりの光バーが画面を降りる
    const lanes = [
      [7, "c", 0],
      [9, "P", 3],
      [11, "y", 6],
      [13, "G", 9],
      [14, "c", 1]
    ];
    const active = [0, 0, 0, 0, 0];
    for (let i = 0; i < 5; i++) {
      const [lx, col, off] = lanes[i];
      const ny = 5 + ((Math.floor(t / 1.5) + off) % 8);
      px(lx, ny, col);
      if (ny === 11 || ny === 12) active[i] = 1;
    }

    // 手前の鍵盤デッキと光る5つのボタン
    for (let x = 6; x <= 15; x++) {
      px(x, 13, "g");
      px(x, 14, "m");
      px(x, 15, "d");
    }
    const btnCols = ["C", "h", "y", "G", "C"];
    const dimCols = ["b", "p", "m", "g", "b"];
    for (let i = 0; i < 5; i++) {
      const bx = 6 + i * 2;
      px(bx, 14, active[i] ? "W" : btnCols[i]);
      px(bx + 1, 14, active[i] ? btnCols[i] : dimCols[i]);
    }

    // 下部のスピーカー格子
    px(7, 17, "k"); px(8, 17, "k"); px(13, 17, "k"); px(14, 17, "k");
    px(10, 17, "g"); px(11, 17, "g");
    return canvas;
  };
})();
return rhythmcabinet_8bit;
},
function(){
const dancepad_8bit = (() => {
  // ダンスゲームマット 12fps・32コマ
  const S = 22, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    k: "#4c546c", g: "#7a84a0", l: "#b0bad2", w: "#dee6f6",
    ub: "#1652a8", U: "#38a2f8", UH: "#b8eeff",
    lb: "#b02a66", L: "#f860aa", LH: "#ffcce6",
    db: "#b07e12", D: "#fcd430", DH: "#fff8a8",
    rb: "#18763e", R: "#3ad068", RH: "#b0fcc4",
    W: "#ffffff"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const beat = Math.floor(t / 8); // 0=上(青) 1=右(緑) 2=下(黄) 3=左(桃)

    // 斜め上から見た灰色の台形ダンスマット
    for (let y = 5; y <= 17; y++) {
      const f = (y - 5) / 12;
      const hw = Math.round(5.0 + f * 3.0);
      for (let x = 10 - hw; x <= 11 + hw; x++) {
        let k = "g";
        if (y === 5) k = "w";
        else if (y === 17 || x === 10 - hw || x === 11 + hw) k = "k";
        else if (y < 8) k = "l";
        px(x, y, k);
      }
    }

    // 中央の金属パネル
    for (let y = 10; y <= 12; y++) {
      for (let x = 9; x <= 12; x++) px(x, y, y === 10 ? "w" : "k");
    }

    // 上（青）▲
    const uBg = beat === 0 ? "U" : "ub";
    const uAr = beat === 0 ? "W" : "UH";
    for (let y = 6; y <= 9; y++) for (let x = 9; x <= 12; x++) px(x, y, uBg);
    px(10, 6, uAr);
    px(9, 7, uAr); px(10, 7, uAr); px(11, 7, uAr);
    px(10, 8, uAr); px(10, 9, uAr);

    // 右（緑）▶
    const rBg = beat === 1 ? "R" : "rb";
    const rAr = beat === 1 ? "W" : "RH";
    for (let y = 10; y <= 12; y++) for (let x = 13; x <= 16; x++) px(x, y, rBg);
    px(15, 10, rAr);
    px(13, 11, rAr); px(14, 11, rAr); px(15, 11, rAr); px(16, 11, rAr);
    px(15, 12, rAr);

    // 下（黄）▼
    const dBg = beat === 2 ? "D" : "db";
    const dAr = beat === 2 ? "W" : "DH";
    for (let y = 13; y <= 16; y++) for (let x = 9; x <= 12; x++) px(x, y, dBg);
    px(10, 13, dAr); px(10, 14, dAr);
    px(9, 15, dAr); px(10, 15, dAr); px(11, 15, dAr);
    px(10, 16, dAr);

    // 左（桃）◀
    const lBg = beat === 3 ? "L" : "lb";
    const lAr = beat === 3 ? "W" : "LH";
    for (let y = 10; y <= 12; y++) for (let x = 5; x <= 8; x++) px(x, y, lBg);
    px(6, 10, lAr);
    px(5, 11, lAr); px(6, 11, lAr); px(7, 11, lAr); px(8, 11, lAr);
    px(6, 12, lAr);
    return canvas;
  };
})();
return dancepad_8bit;
}
]);
