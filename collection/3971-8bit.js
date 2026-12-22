window.pixelBatch("3971-8bit",[
function(){
const risotto_mushroom_8bit = (() => {
  // きのこリゾット 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#ceae6c", m: "#eed698", l: "#fceec2", w: "#fffce8",
    M: "#623a22", b: "#98623a", c: "#cea276",
    G: "#2a802a", g: "#5ec044",
    e: "#e2ecf6", W: "#ffffff"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const dish = [
    "......MMlMM.......",
    ".....MbcgMbMl.....",
    "...MMmlcbllMMm....",
    "..MbcglldmmMbcm...",
    ".lMmlcbmmMblllmld.",
    ".mllmdmMbcgmMbcmm.",
    "mlmdlmdmlclmmlcbmd",
    "mdmldmmdgdmmdmldmd",
    ".ddmmddmmddmmddmd.",
    "..dddddddddddddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    for (let j = 0; j < dish.length; j++) {
      const r = dish[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 8 + j, r[i]);
    }

    // 黄金色の表面をゆっくり渡るつやめき
    const sx = 4 + Math.round((t / N) * 13);
    if (sx >= 5 && sx <= 16) {
      px(sx, 13, "w");
      px(sx + 1, 13, "l");
    }

    // ふわりと立ち上る白い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 7 : 14;
      for (let j = 0; j < 5; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.2) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 4 ? "e" : "W");
      }
    }
    return canvas;
  };
})();
return risotto_mushroom_8bit;
},
function(){
const biryani_plate_8bit = (() => {
  // ビリヤニ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e2e8",
    y: "#face38", Y: "#d69a18",
    o: "#f47622", O: "#c24816",
    k: "#8a3416", c: "#c05822", l: "#ee9442",
    G: "#22762a", g: "#58bc42",
    e: "#e2ecf6"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const mound = [
    ".......ggGG.......",
    ".....gGyywwGG.....",
    "....oyyYwwwsoo....",
    "...oyyYwwwooOoo...",
    "..gGcllywwswwsGg..",
    ".ooclcckwswyywwoo.",
    ".OckcckkswwyyYsOo.",
    "wscckkkOoywwssYoOo",
    "OskkkOOOOoyoooOOOo",
    ".OOsssYYYYOOYYOOO."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    for (let j = 0; j < mound.length; j++) {
      const r = mound[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 8 + j, r[i]);
    }
    if (Math.sin(ph) > 0.15) {
      px(6, 12, "w"); px(7, 12, "l");
    }

    // ゆるやかに立ち上る白い湯気
    for (let i = 0; i < 3; i++) {
      const bx = 6 + i * 5;
      for (let j = 0; j < 5; j++) {
        const p = ((t / N) + i * 0.34 + j * 0.2) % 1;
        const y = (i === 1 ? 6 : 7) - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 4 ? "e" : "w");
      }
    }
    return canvas;
  };
})();
return biryani_plate_8bit;
},
function(){
const croffle_plate_8bit = (() => {
  // クロッフル 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#7a3612", b: "#b05c20", m: "#e0903a", l: "#f8c266",
    w: "#ffffff", s: "#dee2ee",
    S: "#c27210", y: "#f6ae22", g: "#ffe46c"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const base = [
    "..........w.......",
    ".........wws......",
    "........wwwss.....",
    "........wwsss.....",
    ".......wwwwsss....",
    "......wwwsssss....",
    "...llggyyyySSbml..",
    ".lmdmySyySyyyybmdl",
    "bmmbmmySSyySmmbmbm",
    "dmdbyybSyySbyydmdm",
    ".bmbmSbmSbmbbmbmb.",
    "..dddbddbdddbddd.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const drip = Math.round((Math.sin(ph) * 0.5 + 0.5) * 2);

    for (let j = 0; j < base.length; j++) {
      const r = base[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 4 + j, r[i]);
    }

    // 黄金シロップがゆっくり垂れる
    for (let k = 0; k <= drip; k++) {
      px(10, 15 + k, k === drip ? "S" : "y");
      if (k === drip - 1) px(9, 15 + k, "w");
    }
    // つやめき移動
    const gx = 7 + Math.round((t / N) * 8);
    px(gx, 11, "w");
    return canvas;
  };
})();
return croffle_plate_8bit;
},
function(){
const opera_cake_8bit = (() => {
  // オペラケーキ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#2a1614", d: "#44241e", c: "#76442a", m: "#a87244",
    s: "#e0b87a", t: "#c29256",
    w: "#ffffff", r: "#b0c2d4",
    G: "#d6981c", g: "#ffda48", f: "#fffab2"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenPos = -4 + ((t / N) * 22);

    const layersL = ["k", "s", "m", "d", "s", "m", "d", "s", "k"];
    const layersR = ["k", "t", "c", "k", "t", "c", "k", "t", "k"];

    // 手前左の層状断面
    for (let u = 0; u <= 12; u++) {
      const x = 3 + u;
      const topY = 9 + Math.round((u / 12) * 3);
      for (let k = 0; k < layersL.length; k++) px(x, topY + k, layersL[k]);
    }
    // 右側面の層状断面
    for (let s = 1; s <= 4; s++) {
      const x = 15 + s;
      const topY = 12 - s;
      for (let k = 0; k < layersR.length; k++) px(x, topY + k, s === 1 ? "k" : layersR[k]);
    }
    // 艶やかな黒チョコの鏡面天面
    for (let s = 0; s <= 4; s++) {
      for (let u = 0; u <= 12; u++) {
        const x = 3 + u + s;
        const y = 9 + Math.round((u / 12) * 3) - s;
        let col = (s === 0 || u === 0) ? "d" : "k";
        const dist = Math.abs((u + s * 1.4) - sheenPos);
        if (dist < 1.0) col = "w";
        else if (dist < 1.9) col = "r";
        px(x, y, col);
      }
    }
    // 上面の小さな金箔一片（きらりと輝く）
    const gBright = t >= 10 && t <= 26;
    px(10, 8, gBright ? "f" : "g");
    px(11, 8, gBright ? "g" : "G");
    px(10, 9, "g");
    px(11, 9, "G");
    if (gBright && t >= 15 && t <= 23) {
      px(10, 6, "f"); px(10, 7, "g");
      px(8, 8, "f"); px(12, 8, "w");
    }
    return canvas;
  };
})();
return opera_cake_8bit;
},
function(){
const sacher_torte_8bit = (() => {
  // ザッハトルテ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#2e1614", c: "#4c261e", m: "#76402e", l: "#a46042",
    a: "#c26c26", w: "#ffffff", s: "#e0e4f0", g: "#bac2d6"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheen = -3 + ((t / N) * 19);

    // 上面の三角チョココーティング
    for (let u = 0; u <= 11; u++) {
      const f = u / 11;
      const x = 3 + u;
      const yTop = Math.round(10 - f * 5);
      const yBot = Math.round(10 + f * 2);
      for (let y = yTop; y <= yBot; y++) {
        let col = (u > 9 || y === yTop) ? "m" : "c";
        const dist = Math.abs(u + (y - 6) * 0.6 - sheen);
        if (dist < 0.9) col = "w";
        else if (dist < 1.8) col = "l";
        px(x, y, col);
      }
    }
    // 側面（アプリコットジャムの薄い筋つき）
    for (let u = 0; u <= 11; u++) {
      const f = u / 11;
      const x = 3 + u;
      const y0 = Math.round(10 + f * 2);
      for (let k = 0; k <= 7; k++) {
        let col = k === 0 ? "d" : k === 4 ? "a" : k === 1 ? "c" : "d";
        if (k >= 1 && k <= 6 && k !== 4 && Math.abs(u - sheen * 0.85) < 0.9) col = "m";
        px(x, y0 + k, col);
      }
    }
    // 奥の丸み側面
    for (let k = 0; k <= 7; k++) px(15, 11 + k, "d");
    px(15, 5, "m"); px(15, 6, "m"); px(15, 7, "c"); px(15, 8, "c"); px(15, 9, "c"); px(15, 10, "c");

    // 脇に添えた真っ白な生クリーム
    const cream = [
      "..w...",
      ".wws..",
      ".wwss.",
      "wwwssg",
      "wwssgg",
      ".sggg."
    ];
    for (let j = 0; j < cream.length; j++) {
      for (let i = 0; i < cream[j].length; i++) {
        if (cream[j][i] !== ".") px(14 + i, 13 + j, cream[j][i]);
      }
    }
    return canvas;
  };
})();
return sacher_torte_8bit;
},
function(){
const panna_cotta_8bit = (() => {
  // パンナコッタ 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e8e8f0", g: "#c2c6d8",
    R: "#9a102a", r: "#d61c3e", h: "#fc5c72",
    G: "#20762e", m: "#52bc48", l: "#90e876"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph * 2) * 1.1;

    const cx = 10, botY = 19, topY = 7;
    // 真っ白で滑らかなパンナコッタ本体（ぷるんと小さく揺れて戻る）
    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / (botY - topY);
      const sh = Math.round((1 - v) * wob);
      const hw = Math.round(5 + v * 2.6) - (y === botY ? 1 : 0);
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "w";
        if (dx > hw * 0.35 || y >= botY - 1) c = "s";
        if (dx > hw * 0.65 || y === botY) c = "g";
        px(cx + sh + dx, y, c);
      }
    }

    const tsh = Math.round(wob);
    // 真っ赤なベリーソースととろりとした垂れ
    for (let dx = -5; dx <= 5; dx++) {
      px(cx + tsh + dx, topY, dx < -1 ? "h" : dx > 3 ? "R" : "r");
      px(cx + tsh + dx, topY + 1, dx < -2 ? "h" : dx > 2 ? "R" : "r");
    }
    px(cx + tsh - 3, topY, "w"); px(cx + tsh - 2, topY, "w");
    const drips = [[-4, 4], [-2, 7], [0, 4], [2, 8], [4, 4]];
    for (const [ox, len] of drips) {
      for (let k = 0; k < len; k++) {
        const y = topY + 2 + k;
        const v = (y - topY) / (botY - topY);
        const sh = Math.round((1 - v) * wob);
        px(cx + sh + ox, y, k === len - 1 ? "R" : k === len - 2 && ox === 2 ? "w" : "r");
        if (k < len - 1 && ox !== 4) px(cx + sh + ox + 1, y, "R");
      }
    }

    // 頂上の緑のミント二枚と赤い実（y=3..6）
    px(cx + tsh - 4, topY - 2, "l"); px(cx + tsh - 3, topY - 2, "m"); px(cx + tsh - 3, topY - 1, "G");
    px(cx + tsh + 3, topY - 2, "m"); px(cx + tsh + 4, topY - 2, "l"); px(cx + tsh + 3, topY - 1, "G");
    px(cx + tsh - 1, topY - 4, "h"); px(cx + tsh, topY - 4, "r");
    px(cx + tsh - 2, topY - 3, "h"); px(cx + tsh - 1, topY - 3, "w");
    px(cx + tsh, topY - 3, "r"); px(cx + tsh + 1, topY - 3, "r");
    px(cx + tsh - 1, topY - 2, "r"); px(cx + tsh, topY - 2, "R");
    px(cx + tsh + 1, topY - 2, "r"); px(cx + tsh + 2, topY - 2, "R");
    px(cx + tsh - 1, topY - 1, "r"); px(cx + tsh + 1, topY - 1, "R");
    return canvas;
  };
})();
return panna_cotta_8bit;
},
function(){
const focaccia_bread_8bit = (() => {
  // ローズマリーフォカッチャ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    d: "#88481a", b: "#bc722a", m: "#e4a244", l: "#f8cc72",
    c: "#f4daa4", p: "#d6ae70", o: "#ffe044",
    G: "#20622a", g: "#4c9e3e", w: "#ffffff", s: "#e2ecf6"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const loaf = [
    ".lllllllllllllllb.",
    "lmmmommGmmmommmmb.",
    "lmmmggGmmmGgGommb.",
    "lmmommmgmommggmmb.",
    "lmwmmmGommmmommwb.",
    "bbbbbbbbbbbbbbbbb.",
    "lccccpcccccpccccb.",
    "cccpccccpcccccccb.",
    "lcccccccpcccpcccb.",
    ".bbbbbbbbbbbbbbb.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    for (let j = 0; j < loaf.length; j++) {
      const r = loaf[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 8 + j, r[i]);
    }

    // オリーブ油くぼみのきらめき
    const dimples = [[6, 9], [13, 9], [10, 11], [15, 11]];
    const idx = Math.floor(t / 12) % dimples.length;
    px(dimples[idx][0], dimples[idx][1], "w");

    // 細く立ち上る白い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 7 : 14;
      for (let j = 0; j < 5; j++) {
        const p = ((t / N) + i * 0.48 + j * 0.2) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 4 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return focaccia_bread_8bit;
},
function(){
const kouign_amann_8bit = (() => {
  // クイニーアマン 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#622610", d: "#9a4418", m: "#ce7226", l: "#eea244",
    h: "#ffd67a", w: "#fffce8"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenDiag = -12 + ((t / N) * 24);
    const cx = 10.5, cy = 10, rx = 8, ry = 6;

    // 深い琥珀色の側面壁
    for (let y = 11; y <= 17; y++) {
      const v = (y - 11) / 6;
      const w = Math.round(rx * (1 - v * 0.14));
      for (let dx = -w; dx <= w; dx++) {
        const pleat = Math.sin(dx * 1.1) > 0.1;
        let col = pleat ? "d" : "k";
        if (v > 0.72 || dx > w - 2) col = "k";
        else if (dx < -w + 3 && pleat) col = "m";
        px(Math.round(cx + dx), y, col);
      }
    }

    // 幾層ものパイが花びらのように重なる上面
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const ang = Math.atan2(dy / ry, dx / rx);
        const bump = 0.08 * Math.sin(ang * 8 + 0.4);
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0 + bump) continue;
        const spiral = Math.sin(d * 11 - ang * 3.5);
        const light = -dx / rx * 0.25 - dy / ry * 0.35 + spiral * 0.55 - (d > 0.85 ? 0.4 : 0);
        let col = light > 0.65 ? "h" : light > 0.28 ? "l" : light > -0.1 ? "m" : light < -0.4 ? "k" : "d";
        if (d < 0.2 && spiral < 0.2) col = "k";
        const dist = Math.abs((dx + dy) - sheenDiag);
        if (dist < 1.0 && d < 0.9 && light > -0.25) col = "w";
        else if (dist < 1.8 && d < 0.9 && (col === "l" || col === "h")) col = "h";
        px(Math.round(cx + dx), Math.round(cy + dy), col);
      }
    }
    // 左上の飴色ハイライト
    px(6, 7, "w"); px(7, 7, "h");
    return canvas;
  };
})();
return kouign_amann_8bit;
},
function(){
const kugelhopf_cake_8bit = (() => {
  // クグロフ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#622c12", d: "#9a4e1e", m: "#ce7a32", l: "#eeae56",
    w: "#ffffff", s: "#e0e4f0",
    a: "#ba7638", A: "#80421a", g: "#fff6cc"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const cake = [
    "....swwkkwws....",
    "...wwswwwwssw...",
    "..wwawwwswwaws..",
    "..wsAswmwwsAsw..",
    "..wsllkmdkllsk..",
    ".dmlklmdkdlkmdk.",
    ".dmlkmdkdlkmdkd.",
    ".mklkmdkdlkmdkd.",
    "dmlkmdkdlkmdkdk.",
    "dmlkmdkdlkmdkdkk",
    "mklkmdkdlkmdkdkk",
    "mlkmdkdlkmdkdkkk",
    ".dkkdkkdkkdkkkk.",
    "..kkkkkkkkkkkk.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const glow = Math.sin(ph) * 0.5 + 0.5;
    for (let j = 0; j < cake.length; j++) {
      const r = cake[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(3 + i, 4 + j, r[i]);
    }
    // 頂上の粉砂糖に差し込む淡い光
    if (glow > 0.4) {
      const gx = 7 + Math.round((t / N) * 6);
      px(gx, 4, "g");
      px(gx, 5, "w");
      if (glow > 0.72) {
        px(gx - 1, 5, "g"); px(gx + 1, 5, "g");
        px(gx, 3, "g");
      }
    }
    return canvas;
  };
})();
return kugelhopf_cake_8bit;
},
function(){
const tarte_tatin_8bit = (() => {
  // タルトタタン 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#6c2a10", d: "#a44a18", m: "#d67624", l: "#f4a83e", h: "#ffe07c",
    c: "#c28e48", p: "#eac072",
    w: "#ffffff", s: "#e2ecf6"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const tart = [
    "........lhl..d...",
    "......hlmmdhlmd..",
    "...hlmmdmmdlmmdk.",
    "..lmmdmmdhlmmdmk.",
    ".lmdhlmmdlmmdmdk.",
    "dmmmdmmdkmmdmdkk.",
    "ppppppppppppppcc.",
    ".cpcppppcppcpcc.."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const sheenX = 3 + Math.round((t / N) * 14);
    for (let j = 0; j < tart.length; j++) {
      const r = tart[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") px(2 + i, 9 + j, r[i]);
    }
    // 飴色りんごの表面をゆっくり滑る白い光沢
    if (sheenX >= 5 && sheenX <= 16) {
      px(sheenX, 11, "w");
      px(sheenX + 1, 12, "h");
    }
    // ほのかに立つ湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 8 : 13;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.52 + j * 0.22) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
        px(x, y, j >= 3 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return tarte_tatin_8bit;
}
]);
