window.pixelBatch("3611-8bit",[
function(){
const marionette_8bit = (() => {
  // 操り人形 12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    w: "#925430", W: "#cc8a52", h: "#f2c488", d: "#58301e",
    r: "#88182a", R: "#da2c3a", p: "#ff706c",
    b: "#163888", B: "#2c72e0", c: "#6cb8fc",
    y: "#f8c42e", Y: "#fff298",
    s: "#d69e76", f: "#f6cca4",
    t: "#ece8f6", T: "#ffffff", k: "#1a1224"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  function line(x0, y0, x1, y1, k) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    let sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy;
    for (;;) {
      px(x0, y0, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const sway = Math.sin(u * Math.PI * 2);
    const tilt = Math.round(sway * 1.2);
    const lArmUp = sway > 0.15 ? -2 : sway < -0.15 ? 1 : 0;
    const rArmUp = -lArmUp;
    const lLegUp = sway < -0.15 ? -2 : 0;
    const rLegUp = sway > 0.15 ? -2 : 0;
    const bodyX = 12 + Math.round(sway * 0.8);

    // 手足の座標
    const lhx = bodyX - 6, lhy = 14 + lArmUp;
    const rhx = bodyX + 5, rhy = 14 + rArmUp;
    const lfx = bodyX - 3, lfy = 20 + lLegUp;
    const rfx = bodyX + 2, rfy = 20 + rLegUp;

    // 細い吊り糸
    line(6, 4 + tilt, lhx, lhy, "t");
    line(17, 4 - tilt, rhx, rhy, "t");
    line(9, 3 + Math.round(tilt * 0.5), bodyX - 2, 10, "T");
    line(14, 3 - Math.round(tilt * 0.5), bodyX + 1, 10, "T");

    // 十字の木枠コントローラー
    line(6, 4 + tilt, 17, 4 - tilt, "w");
    line(6, 3 + tilt, 17, 3 - tilt, "W");
    px(11, 2, "h"); px(12, 2, "W");
    px(11, 5, "d"); px(12, 5, "d");

    // 道化帽と鈴
    px(bodyX - 3, 7, "R"); px(bodyX - 2, 7, "p"); px(bodyX - 4, 8, "y");
    px(bodyX + 2, 7, "B"); px(bodyX + 3, 7, "c"); px(bodyX + 3, 8, "y");
    px(bodyX - 1, 7, "R"); px(bodyX, 7, "B"); px(bodyX - 1, 8, "p"); px(bodyX, 8, "c");

    // 顔
    px(bodyX - 2, 9, "f"); px(bodyX - 1, 9, "f"); px(bodyX, 9, "f"); px(bodyX + 1, 9, "s");
    px(bodyX - 2, 10, "k"); px(bodyX - 1, 10, "f"); px(bodyX, 10, "f"); px(bodyX + 1, 10, "k");
    px(bodyX - 1, 11, "s"); px(bodyX, 11, "R");

    // 襟
    px(bodyX - 2, 12, "y"); px(bodyX - 1, 12, "Y"); px(bodyX, 12, "Y"); px(bodyX + 1, 12, "y");

    // 赤と青の道化師胴体
    for (let y = 13; y <= 16; y++) {
      px(bodyX - 2, y, y % 2 ? "R" : "B");
      px(bodyX - 1, y, y % 2 ? "p" : "B");
      px(bodyX, y, y % 2 ? "B" : "R");
      px(bodyX + 1, y, y % 2 ? "b" : "r");
    }

    // 両腕・手
    line(bodyX - 3, 13, lhx, lhy, "B");
    px(lhx, lhy, "f");
    line(bodyX + 2, 13, rhx, rhy, "R");
    px(rhx, rhy, "f");

    // 両足・靴
    line(bodyX - 2, 17, lfx, lfy, "R");
    px(lfx - 1, lfy, "b"); px(lfx, lfy, "B");
    line(bodyX + 1, 17, rfx, rfy, "B");
    px(rfx, rfy, "r"); px(rfx + 1, rfy, "R");
    return canvas;
  };
})();
return marionette_8bit;
},
function(){
const handpuppet_8bit = (() => {
  // パペット人形 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    g: "#285e26", G: "#58a836", l: "#90da4e",
    r: "#7e182a", R: "#d82e3c", p: "#ff767c",
    y: "#ffba44", o: "#e07428", Y: "#ffee90",
    W: "#ffffff", k: "#181822"
  };

  const openMouth = [
    "....o.o...........",
    "...oGGGGG.........",
    "..oGGGGWWGlG......",
    ".oGGGGWWkWGGlGG...",
    ".oGGGGGGWWGGGGGG..",
    "..oGGGGGGGGW.W.W..",
    "..GGGGGrrrrrrrrr..",
    "..GGGGGrrRRRRRr...",
    "...GGGGGrrppRr....",
    "...GGGGGRRRRR.....",
    "...GGGGGGW.W.W....",
    "...GGGGGGGGGGGG...",
    "...GGGGGgggggg....",
    "...GGlGGGGG.......",
    "...oYooYooY.......",
    "...oYYYYYYo......."
  ];

  const closedMouth = [
    "....o.o...........",
    "...oGGGGG.........",
    "..oGGGGWWGlG......",
    ".oGGGGWWkWGGlGG...",
    ".oGGGGGGWWGGGGGG..",
    "..oGGGGGGGGGGGGG..",
    "..GGGGGGGGW.W.W...",
    "..GGGGGGrrrrrrrr..",
    "...GGGGGGGGGGGGG..",
    "...GGGGGgggggg....",
    "...GGlGGGGG.......",
    "...oYooYooY.......",
    "...oYYYYYYo......."
  ];

  const midMouth = [
    "....o.o...........",
    "...oGGGGG.........",
    "..oGGGGWWGlG......",
    ".oGGGGWWkWGGlGG...",
    ".oGGGGGGWWGGGGGG..",
    "..oGGGGGGGGW.W.W..",
    "..GGGGGrrrrrrrrr..",
    "...GGGGGRRpRRr....",
    "...GGGGGGW.W.W....",
    "...GGGGGGGGGGGG...",
    "...GGGGGgggggg....",
    "...GGlGGGGG.......",
    "...oYooYooY.......",
    "...oYYYYYYo......."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const us = (u + 0.11) % 1;
    let open = 0;
    if (us < 0.24) open = Math.sin((us / 0.24) * Math.PI);
    else if (us >= 0.34 && us < 0.58) open = Math.sin(((us - 0.34) / 0.24) * Math.PI);

    const art = open > 0.6 ? openMouth : open > 0.2 ? midMouth : closedMouth;
    const ox = 3;
    const oy = 19 - art.length;
    const finShift = open > 0.5 ? -1 : 0;

    for (let j = 0; j < art.length; j++) {
      const row = art[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dx = ch === "o" && j < 6 ? finShift : 0;
        ctx.fillStyle = P[ch];
        ctx.fillRect(ox + i + dx, oy + j, 1, 1);
      }
    }
    return canvas;
  };
})();
return handpuppet_8bit;
},
function(){
const actionfigure_8bit = (() => {
  // 可動ヒーローフィギュア 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    r: "#7e1628", R: "#d62634", p: "#ff6060",
    s: "#444e6c", m: "#7c8aa8", l: "#c2cee4", W: "#f8fcff",
    b: "#1458a8", c: "#34acf8", C: "#b8f2ff",
    y: "#fcce34", Y: "#fff8ac", d: "#262838"
  };

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let raise = 0;
    if (u < 0.25) raise = u / 0.25;
    else if (u < 0.58) raise = 1;
    else if (u < 0.85) raise = 1 - (u - 0.58) / 0.27;
    const flash = u >= 0.34 && u < 0.50;

    // 頭部（銀トサカ付きレトロヒーロー）
    px(10, 2, "l"); px(11, 2, "W");
    px(9, 3, "p"); px(10, 3, "l"); px(11, 3, "R"); px(12, 3, "r");
    px(8, 4, "R"); px(9, 4, "R"); px(10, 4, "W"); px(11, 4, "W"); px(12, 4, "R"); px(13, 4, "r");
    px(9, 5, "l"); px(10, 5, "m"); px(11, 5, "m"); px(12, 5, "s");
    px(10, 6, "m"); px(11, 6, "s");

    // 銀の胸部装甲＋中央の青い宝石
    for (let x = 8; x <= 13; x++) px(x, 7, x < 12 ? "l" : "m");
    for (let x = 8; x <= 13; x++) px(x, 8, x === 8 || x === 13 ? "R" : "l");
    px(9, 8, "W"); px(12, 8, "m");
    px(10, 8, flash ? "C" : "c"); px(11, 8, flash ? "C" : "b");
    if (flash) {
      px(9, 8, "W"); px(12, 8, "W");
      px(10, 7, "Y"); px(11, 9, "C");
    }
    for (let x = 8; x <= 13; x++) px(x, 9, x === 8 ? "p" : x === 13 ? "r" : "R");
    px(10, 9, "m"); px(11, 9, "s");

    // 腰・ベルト
    px(8, 10, "p"); px(9, 10, "R"); px(10, 10, "y"); px(11, 10, "Y"); px(12, 10, "R"); px(13, 10, "r");
    px(8, 11, "R"); px(9, 11, "R"); px(10, 11, "r"); px(11, 11, "r"); px(12, 11, "R"); px(13, 11, "r");

    // 左腕（画面右）
    px(14, 7, "l"); px(15, 7, "m");
    px(14, 8, "R"); px(15, 8, "r");
    px(14, 9, "m"); px(15, 9, "s");
    px(15, 10, "R"); px(15, 11, "p"); px(15, 12, "l"); px(15, 13, "r");

    // 右腕（画面左）：肘から上へ力強く掲げる
    px(6, 7, "m"); px(7, 7, "l");
    if (raise > 0.65) {
      px(5, 7, "m"); px(6, 7, "R");
      px(5, 6, "R"); px(5, 5, "p"); px(5, 4, "l"); px(5, 3, "W");
      px(4, 5, "r"); px(4, 4, "m");
    } else if (raise > 0.25) {
      px(5, 8, "m"); px(6, 8, "R");
      px(4, 7, "R"); px(4, 6, "p"); px(4, 5, "l");
    } else {
      px(6, 8, "R"); px(7, 8, "r");
      px(6, 9, "m"); px(7, 9, "s");
      px(6, 10, "R"); px(6, 11, "p"); px(6, 12, "l"); px(6, 13, "r");
    }

    // しっかりした両脚と丸い銀の関節・ブーツ
    px(8, 12, "R"); px(9, 12, "m"); px(12, 12, "m"); px(13, 12, "r");
    px(8, 13, "p"); px(9, 13, "R"); px(12, 13, "R"); px(13, 13, "r");
    px(8, 14, "l"); px(9, 14, "m"); px(12, 14, "m"); px(13, 14, "s");
    px(8, 15, "R"); px(9, 15, "r"); px(12, 15, "R"); px(13, 15, "r");
    px(8, 16, "R"); px(9, 16, "r"); px(12, 16, "R"); px(13, 16, "r");
    px(7, 17, "R"); px(8, 17, "p"); px(9, 17, "r");
    px(12, 17, "r"); px(13, 17, "R"); px(14, 17, "d");
    px(7, 18, "d"); px(8, 18, "r"); px(9, 18, "d");
    px(12, 18, "d"); px(13, 18, "r"); px(14, 18, "d");
    return canvas;
  };
})();
return actionfigure_8bit;
},
function(){
const windupduck_8bit = (() => {
  // ぜんまいアヒル 12fps・24コマ
  const S = 20, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    y: "#eeb01a", Y: "#ffda38", h: "#fff69e", o: "#ac6e10",
    b: "#ec681c", B: "#ffa84e", r: "#9c3612",
    k: "#1e1422", p: "#e05e74",
    s: "#6c7894", m: "#aebcd6", l: "#e8f0ff", W: "#ffffff"
  };

  // 右向きの丸っこい黄色いアヒル（11x11）
  const duck = [
    ".....YYh...",
    "....YYYYY..",
    "....YYkYB..",
    "....YBpYBB.",
    "....YYYYb..",
    "..YYYYYY...",
    ".YhYYYYYY..",
    ".YYYYhYYY..",
    ".yYYYoYYy..",
    "..yyyyyy...",
    "...oooo...."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const rock = Math.round(Math.sin(u * Math.PI * 4) * 0.8);
    const step = Math.sin(u * Math.PI * 4);
    const span = Math.round(Math.abs(Math.cos(u * Math.PI * 4)) * 2);
    const ox = 6, oy = 4 + rock;

    // 橙色のパタパタ動く足
    const lf = step > 0 ? 0 : 1;
    const rf = step > 0 ? 1 : 0;
    px(ox + 2, oy + 11 + lf, "b"); px(ox + 3, oy + 11 + lf, "B"); px(ox + 4, oy + 11 + lf, "r");
    px(ox + 5, oy + 11 + rf, "b"); px(ox + 6, oy + 11 + rf, "B"); px(ox + 7, oy + 11 + rf, "r");

    // ぜんまいねじ（背面でくるくる回転）
    const ky = oy + 6;
    px(ox, ky, "s"); px(ox - 1, ky, "m"); px(ox - 2, ky, "s");
    px(ox - 3, ky, "W");
    for (let dy = -span - 1; dy <= span + 1; dy++) {
      if (dy === 0) continue;
      const ady = Math.abs(dy);
      px(ox - 3, ky + dy, ady === span + 1 ? "l" : "m");
      px(ox - 4, ky + dy, dy < 0 ? "W" : "s");
    }

    // 本体
    for (let j = 0; j < duck.length; j++) {
      const row = duck[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }
    return canvas;
  };
})();
return windupduck_8bit;
},
function(){
const windupmouse_8bit = (() => {
  // ぜんまいネズミ 12fps・24コマ
  const S = 20, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#585c72", g: "#888ea6", l: "#b8c0d8", h: "#e4eaf8",
    p: "#ea7498", P: "#ffb4cc", r: "#a4425e",
    s: "#687490", m: "#aab8d4", W: "#ffffff", k: "#1a1422"
  };

  // 右向きの丸い灰色ネズミ本体（12x7）
  const body = [
    "...ggllgg...",
    "..gllhllgg..",
    ".gllllllkgg.",
    ".gggggggggP.",
    "ggggggggggp.",
    ".dggdggdgd..",
    "..dd...dd..."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const jitter = Math.round(Math.sin(u * Math.PI * 8) * 0.8);
    const earBob = Math.round(Math.sin(u * Math.PI * 6) * 0.6);
    const tailWave = Math.sin(u * Math.PI * 4);
    const span = Math.round(Math.abs(Math.cos(u * Math.PI * 4)) * 2);
    const ox = 6, oy = 9 + jitter;

    // ぴょこぴょこ弾む長いピンクのしっぽ
    px(ox, oy + 4, "p");
    px(ox - 1, oy + 4 + Math.round(tailWave * 0.6), "P");
    px(ox - 2, oy + 3 + Math.round(tailWave * 1.1), "p");
    px(ox - 3, oy + 2 + Math.round(tailWave * 1.4), "r");
    px(ox - 4, oy + 3 + Math.round(tailWave * 1.4), "p");

    // 背中から伸びる銀のぜんまいねじ
    const kx = ox + 3;
    px(kx, oy - 1, "s");
    px(kx, oy - 2, "m");
    for (let dx = -span - 1; dx <= span + 1; dx++) {
      if (dx === 0) continue;
      px(kx + dx, oy - 3, Math.abs(dx) === span + 1 ? "W" : "m");
      px(kx + dx, oy - 4, dx < 0 ? "h" : "s");
    }

    // 丸いピンクの耳
    px(ox + 7, oy - 1 + earBob, "g"); px(ox + 8, oy - 1 + earBob, "P"); px(ox + 9, oy - 1 + earBob, "g");
    px(ox + 7, oy + earBob, "P"); px(ox + 8, oy + earBob, "p");

    // 本体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }
    return canvas;
  };
})();
return windupmouse_8bit;
},
function(){
const plushcat_8bit = (() => {
  // ネコのぬいぐるみ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    w: "#f8f4ee", W: "#fffcf8", c: "#e2dad2", s: "#b0a49e",
    b: "#b26c36", B: "#dc9856", d: "#744222",
    k: "#302c3a", g: "#4a4658",
    R: "#e03040", r: "#8c1a2c", p: "#e88ca2",
    y: "#face38", Y: "#fff4a6"
  };

  // お座り姿の三毛ネコ頭（11x8）
  const head = [
    ".kk.....bb.",
    "kpkk...bBBb",
    "kWWkkwwbBBb",
    "WWWWWWWWbbc",
    "cWWkWWWWkWs",
    "cWWWwpwWWcs",
    ".cWWWWWWcs.",
    "..ssccccs.."
  ];

  // 胴体と赤い鈴リボン（10x7）
  const body = [
    ".rRRYyRRr.",
    "..cWWwwb..",
    ".ccWWWBBb.",
    ".cWWWWkggs",
    ".sWWWWkggs",
    "sWcWccWcs.",
    "sWWcssWcs."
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
    const tailSway = Math.sin(u * Math.PI * 2 + 0.6);

    // 後ろの短くつやのないしっぽが左右に揺れる
    const ts = Math.round(tailSway * 1.4);
    px(6, 17, "b"); px(5, 16, "B");
    px(4 + Math.round(ts * 0.5), 15, "k");
    px(3 + ts, 14, "g");
    px(3 + ts, 13, "k");
    px(4 + ts, 13, "b");

    // 胴体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(7 + i, 12 + j, ch);
      }
    }

    // わずかに右へ傾く丸い頭
    const hdx = Math.round(tilt * 0.6 + 0.4);
    for (let j = 0; j < head.length; j++) {
      const row = head[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const shear = j < 4 ? hdx : 0;
        px(6 + i + shear, 4 + j, ch);
      }
    }
    return canvas;
  };
})();
return plushcat_8bit;
},
function(){
const plushdino_8bit = (() => {
  // 恐竜のぬいぐるみ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#2a602a", g: "#5cac3e", l: "#94da5c", h: "#c4f294",
    y: "#f8cc34", Y: "#ffee88", o: "#b07c14",
    c: "#f2e8c4", C: "#fffae8", s: "#c2b48c",
    p: "#e88496", k: "#181a20"
  };

  // やや右向きのお座り恐竜ぬいぐるみ（15x16）
  const dino = [
    ".......oY......",
    "......gYllgg...",
    ".....gglllhlg..",
    ".....ggllklgg..",
    "....oYlllgpgg..",
    ".....gggggggg..",
    "....oYllllg....",
    "....gglllCCc...",
    "...ggllCCssCc..",
    "...oYllCCssCc..",
    ".d.ggllCCCsCc..",
    "YggglggCCsCcd..",
    ".dgggggggCCdd..",
    "..ddggddggdd...",
    "...dgg..dgg....",
    "...ddd..ddd...."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const breathe = Math.sin(u * Math.PI * 2);
    const puff = breathe > 0.35 ? 1 : 0;
    const armBob = Math.round(Math.sin(u * Math.PI * 4) * 0.9);
    const headBob = breathe > 0.45 ? -1 : 0;
    const ox = 4, oy = 3;

    for (let j = 0; j < dino.length; j++) {
      const row = dino[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        const dy = j < 6 ? headBob : 0;
        const dx = puff && j >= 8 && j <= 11 && i >= 9 ? 1 : 0;
        px(ox + i + dx, oy + j + dy, ch);
      }
    }

    // 弾む丸いお腹（膨らみ時）
    if (puff) {
      px(ox + 12, oy + 9, "c");
      px(ox + 12, oy + 10, "C");
    }

    // 上下に小さく揺れる短い両手
    px(ox + 12, oy + 8 + armBob, "l");
    px(ox + 13, oy + 8 + armBob, "g");
    px(ox + 9, oy + 9 - armBob, "g");
    px(ox + 10, oy + 9 - armBob, "l");
    return canvas;
  };
})();
return plushdino_8bit;
},
function(){
const plushwhale_8bit = (() => {
  // クジラのぬいぐるみ 12fps・48コマ
  const S = 20, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#4480b0", b: "#76bce8", l: "#acdefa", h: "#d8f4ff",
    w: "#f8faff", W: "#ffffff", c: "#e4eaf4", s: "#aebacc",
    p: "#ee8ea8", k: "#181a2c"
  };

  // 右向きのころんと丸いクジラぬいぐるみ（12x8）
  const body = [
    "...bllhllb..",
    "..blllllllb.",
    ".blllllllllb",
    "dbblllblkllb",
    "ddbbbbllplbb",
    ".dcWWWwwwWcd",
    "..scWWWWWWs.",
    "...sssssss.."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    const bob = Math.round(Math.sin(u * Math.PI * 2) * 1.4);
    const finFlap = Math.round(Math.sin(u * Math.PI * 4) * 1.1);
    const tailFlap = Math.round(Math.sin(u * Math.PI * 4 - 0.6) * 1.3);
    const ox = 5, oy = 6 + bob;

    // 左の二股尾びれ（上下にパタパタ揺れる）
    px(ox - 1, oy + 4, "b");
    px(ox - 2, oy + 3 + tailFlap, "l");
    px(ox - 3, oy + 2 + tailFlap, "h");
    px(ox - 3, oy + 3 + tailFlap, "b");
    px(ox - 2, oy + 5 + tailFlap, "d");
    px(ox - 3, oy + 5 + tailFlap, "b");

    // 奥側の小さな胸びれ
    px(ox + 9, oy + 7 + finFlap, "d");

    // 本体
    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // 手前の小さな胸びれ（上下に揺れる）
    px(ox + 6, oy + 5 + Math.round(finFlap * 0.6), "b");
    px(ox + 5, oy + 6 + finFlap, "l");
    px(ox + 6, oy + 6 + finFlap, "d");
    return canvas;
  };
})();
return plushwhale_8bit;
},
function(){
const squishytoy_8bit = (() => {
  // ぷにぷにスクイーズ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    d: "#9a6030", t: "#d4944e", l: "#f2c478", h: "#ffe8ae",
    m: "#b05276", p: "#f28ab0", P: "#ffbed6", w: "#ffe8f0",
    r: "#e03442", y: "#fcd034", g: "#38c48e", b: "#4caef8", W: "#ffffff"
  };

  const sprinkles = [
    [-0.55, -0.35, "r"], [-0.15, -0.60, "y"], [0.42, -0.45, "g"],
    [0.65, -0.10, "b"], [0.35, 0.42, "y"], [-0.30, 0.48, "b"],
    [-0.68, 0.12, "g"], [0.05, 0.56, "r"]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;
    let sq = 0;
    if (u < 0.20) sq = Math.sin((u / 0.20) * Math.PI * 0.5);
    else if (u < 0.38) sq = 1;
    else if (u < 0.88) {
      const k = (u - 0.38) / 0.50;
      sq = (1 - k) * (1 - k);
    }

    const cx = 10.5;
    const baseY = 16;
    const rx = 7.4 + sq * 1.4;
    const ry = 5.4 - sq * 1.5;
    const thick = 3.2 - sq * 1.0;
    const topY = baseY - thick;

    // 黄金色のドーナツ下部スポンジ
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - baseY) / ry;
        const d = dx * dx + dy * dy;
        const hd = (x - cx) * (x - cx) / (rx * 0.34 * rx * 0.34) + (y - baseY) * (y - baseY) / (ry * 0.34 * ry * 0.34);
        if (d <= 1.0 && hd >= 1.0 && y >= topY) {
          let k = "t";
          if (dy > 0.45) k = "d";
          else if (dx < -0.4 && dy < 0.1) k = "l";
          ctx.fillStyle = P[k];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // 桃色アイシング（上部）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const drip = Math.sin((x - cx) * 0.95) * 0.14;
        const dx = (x - cx) / rx;
        const dy = (y - topY) / ry - drip;
        const d = dx * dx + dy * dy;
        const hd = (x - cx) * (x - cx) / (rx * 0.30 * rx * 0.30) + (y - topY) * (y - topY) / (ry * 0.30 * ry * 0.30);
        if (d <= 1.0 && hd >= 1.0) {
          let k = "p";
          if (dy > 0.52) k = "m";
          else if (dy < -0.42 && dx < 0.2) k = "P";
          if (dx > -0.55 && dx < -0.15 && dy > -0.78 && dy < -0.42) k = "W";
          if (dx < -0.1 && dy > -0.35 && dy < -0.05 && hd < 1.8) k = "w";
          ctx.fillStyle = P[k];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    // カラフルな粒飾り（スプリンクル）
    for (const [sx, sy, col] of sprinkles) {
      const x = Math.round(cx + sx * rx);
      const y = Math.round(topY + sy * ry);
      ctx.fillStyle = P[col];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return squishytoy_8bit;
},
function(){
const toykitchen_8bit = (() => {
  // おままごとキッチン 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");

  const P = {
    p: "#ee80a6", P: "#ffb8d0", m: "#b04870", w: "#c2884e", W: "#e8b87a",
    d: "#885830", r: "#dc2c38", R: "#ff6c68", k: "#861828",
    y: "#facc2c", Y: "#fff294", o: "#ba8010",
    g: "#30364a", s: "#606c88", l: "#b8c4de", h: "#f4f8ff"
  };

  // ピンクと木目のおままごとコンロ台（16x11）
  const stove = [
    ".WggggggggggggW.",
    ".wPPPPPPPPPPPPw.",
    ".wppppoPPoppppw.",
    ".wpppoYPPYopppw.",
    ".wppmmmmmmmmppw.",
    ".wppmggggggmppw.",
    ".wppmgsllhsmppw.",
    ".wppmgssssgmppw.",
    ".wppmmmmmmmmppw.",
    ".dmmmmmmmmmmmmw.",
    "..dd........dd.."
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const u = t / N;

    // ダイヤルがカチッと4段階に回る
    const step = Math.floor(u * 4);
    let lidHop = 0, lidTilt = 0;
    if (u >= 0.25 && u < 0.72) {
      const k = (u - 0.25) / 0.47;
      lidHop = Math.round(Math.abs(Math.sin(k * Math.PI * 4)) * 1.4);
      lidTilt = Math.sin(k * Math.PI * 6) > 0.35 ? 1 : Math.sin(k * Math.PI * 6) < -0.35 ? -1 : 0;
    }

    // コンロ台
    const ox = 3, oy = 9;
    for (let j = 0; j < stove.length; j++) {
      const row = stove[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== ".") px(ox + i, oy + j, ch);
      }
    }

    // オーブンの銀色バー取っ手
    for (let x = ox + 5; x <= ox + 10; x++) px(x, oy + 4, x < ox + 10 ? "h" : "l");

    // ダイヤルの回転マーカー
    const offs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const [dx, dy] = offs[step];
    px(ox + 6, oy + 2, "y"); px(ox + 6 + dx, oy + 2 + dy, "Y");
    px(ox + 9, oy + 2, "y"); px(ox + 9 + dx, oy + 2 + dy, "Y");

    // コンロ上の赤い小さな鍋
    px(7, 7, "r"); px(8, 7, "R"); px(9, 7, "R"); px(10, 7, "r"); px(11, 7, "r");
    px(7, 8, "k"); px(8, 8, "r"); px(9, 8, "r"); px(10, 8, "r"); px(11, 8, "k");
    px(6, 7, "s"); px(12, 7, "s");

    // カタカタ踊る鍋蓋
    const ly = 5 - lidHop;
    px(9 + lidTilt, ly - 1, "Y");
    px(7, ly, "R"); px(8, ly, "R"); px(9, ly + (lidTilt > 0 ? 1 : 0), "h");
    px(10, ly, "r"); px(11, ly + (lidTilt < 0 ? 1 : 0), "k");
    return canvas;
  };
})();
return toykitchen_8bit;
}
]);
