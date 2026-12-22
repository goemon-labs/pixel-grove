window.pixelBatch("3981-8bit",[
function(){
const espresso_tonic_8bit = (() => {
  // エスプレッソトニック 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    t: "#d6ecfa", s: "#a4ceee", g: "#76a8d6", w: "#ffffff",
    k: "#361a10", e: "#663018", a: "#a85c2a",
    o: "#f48622", p: "#ffc04e", r: "#da5c16", i: "#e0f6ff"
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

    // 右上にのぞく橙オレンジ輪切り
    const sl = [
      ".rr.",
      "rppo",
      "rpop",
      ".rr."
    ];
    for (let j = 0; j < sl.length; j++) {
      for (let i = 0; i < sl[j].length; i++) if (sl[j][i] !== ".") px(12 + i, 3 + j, sl[j][i]);
    }

    // 円柱グラス（下層トニック・上層エスプレッソ）
    const xL = 6, xR = 14, yTop = 4, yBot = 19;
    for (let y = yTop; y <= yBot; y++) {
      const inset = y === yBot ? 1 : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        const u = (x - xL) / (xR - xL);
        let c = "t";
        if (y >= yBot - 1) c = y === yBot ? "g" : (u < 0.35 ? "w" : "s");
        else if (y === yTop) c = u > 0.7 ? "s" : "w";
        else {
          const splitY = 10 + Math.round(Math.sin(ph + u * 5) * 0.7);
          if (y < splitY) c = y === yTop + 1 ? "a" : (u > 0.7 ? "k" : "e");
          else if (y === splitY) c = "a";
          else c = u > 0.7 ? "g" : u < 0.25 ? "t" : "s";
        }
        px(x, y, c);
      }
    }

    // 上層の角氷
    const b1 = Math.sin(ph) > 0.3 ? 1 : 0;
    px(7, 6 + b1, "w"); px(8, 6 + b1, "i"); px(7, 7 + b1, "i"); px(8, 7 + b1, "s");
    px(11, 6 + (1 - b1), "w"); px(12, 6 + (1 - b1), "i"); px(11, 7 + (1 - b1), "s");

    // 縁のオレンジ片
    px(12, 5, "p"); px(13, 5, "o"); px(13, 6, "r");

    // 底から昇る細かい白い気泡
    const bubs = [[8, 0], [10, 12], [12, 24], [9, 36], [11, 18]];
    for (const [bx, off] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = Math.round(17 - p * 6);
      if (by > 10 && by <= 17) px(bx, by, "w");
    }

    // 左のガラス光沢
    for (let y = yTop + 2; y <= yBot - 3; y++) px(xL + 1, y, y % 2 === 0 ? "w" : "t");
    return canvas;
  };
})();
return espresso_tonic_8bit;
},
function(){
const dalgona_coffee_8bit = (() => {
  // ダルゴナコーヒー 12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e8f4", g: "#b0c0d6",
    d: "#7a4220", m: "#a86634", l: "#da9e60", h: "#f8d298"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const glass = [
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    "swwwwwwwwwwwssg",
    ".sswwsssssssgg.",
    "..ggggggggggg.."
  ];

  const foam = [
    "....hhllllm....",
    "..hhhllllmmd...",
    ".hhlllllmmdmd..",
    "hllllllmmddmmd.",
    "llllllmmmmmdddd",
    ".mmmmmmmdddddd."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.round(Math.sin(ph) * 0.7);

    // 透明な短いグラスと真っ白な冷たいミルク
    for (let j = 0; j < glass.length; j++) {
      for (let i = 0; i < glass[j].length; i++) {
        if (glass[j][i] !== ".") px(3 + i, 10 + j, glass[j][i]);
      }
    }
    // ふわふわの濃い茶色コーヒークリーム（ぷるんと揺れる）
    for (let j = 0; j < foam.length; j++) {
      const sh = j < 5 ? wob : 0;
      for (let i = 0; i < foam[j].length; i++) {
        if (foam[j][i] !== ".") px(3 + i + sh, 4 + j, foam[j][i]);
      }
    }
    // クリーム表面のつやめき
    const sx = 6 + Math.round((t / N) * 6) + wob;
    px(sx, 5, "w");
    px(sx + 1, 5, "h");
    return canvas;
  };
})();
return dalgona_coffee_8bit;
},
function(){
const vienna_coffee_8bit = (() => {
  // ウインナーコーヒー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    w: "#ffffff", s: "#e0e4f0", g: "#b0b8ce",
    k: "#301a14", c: "#5e3422", e: "#cedaea"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  const mug = [
    ".ckkkkkkkkkc...",
    "wwwwwwssssggww.",
    "wwwwwwssssg..gg",
    "wwwwwwssssg...g",
    "wwwwwwssssg...g",
    "wwwwwwssssg...g",
    "wwwwwwssssggwg.",
    ".wwwwwssssgggg.",
    "..sssssssssgg..",
    "...ggggggggg..."
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.round(Math.sin(ph) * 0.7);

    // 白いマグカップと黒いコーヒー
    for (let j = 0; j < mug.length; j++) {
      for (let i = 0; i < mug[j].length; i++) {
        if (mug[j][i] !== ".") px(3 + i, 10 + j, mug[j][i]);
      }
    }

    // 渦巻き状に高く絞った真っ白なホイップクリーム
    const tiers = [
      { y: 9, w: 4, sh: 0 },
      { y: 8, w: 4, sh: 0 },
      { y: 7, w: 3, sh: 0 },
      { y: 6, w: 2, sh: sway },
      { y: 5, w: 2, sh: sway },
      { y: 4, w: 1, sh: sway },
      { y: 3, w: 0, sh: sway }
    ];
    for (const tr of tiers) {
      for (let dx = -tr.w; dx <= tr.w; dx++) {
        let col = "w";
        if (dx > tr.w * 0.4) col = "s";
        if (dx === tr.w && tr.w >= 2) col = "g";
        px(9 + tr.sh + dx, tr.y, col);
      }
    }
    for (let dx = -3; dx <= 3; dx++) px(9 + dx, 8, dx === 3 ? "g" : "s");

    // 脇から立ち昇る温かい細い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 3 : 15;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.22) % 1;
        const y = 8 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
        px(x, y, j >= 3 ? "e" : "w");
      }
    }
    return canvas;
  };
})();
return vienna_coffee_8bit;
},
function(){
const butterfly_pea_tea_8bit = (() => {
  // バタフライピーティー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#1c2a8a", b: "#364ec6", c: "#6c48ce", d: "#ac3ec2", e: "#e04498",
    g: "#a4c6e8", i: "#e4f6ff", w: "#ffffff",
    y: "#fce044", Y: "#d6b222", l: "#fff6b6"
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
    const bob = Math.sin(ph) > 0.35 ? 1 : 0;
    const shift = Math.sin(ph) * 0.08;

    // 輪切りレモン（右上）
    const lemon = [
      ".YY.",
      "Ylly",
      "Ylyl",
      ".YY."
    ];
    for (let j = 0; j < lemon.length; j++) {
      for (let i = 0; i < lemon[j].length; i++) {
        if (lemon[j][i] !== ".") px(12 + i, 2 + j + bob, lemon[j][i]);
      }
    }

    // 細長グラス（深い群青→赤紫のグラデーション）
    const xL = 7, xR = 14, yTop = 4, yBot = 19;
    for (let y = yTop; y <= yBot; y++) {
      const inset = y === yBot ? 1 : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        let c = "g";
        if (y === yTop) c = x === xR ? "g" : "w";
        else if (y === yBot) c = "a";
        else if (y === yBot - 1) c = x < 10 ? "w" : "g";
        else {
          const g = Math.max(0, Math.min(1, (y - 5) / 12 + shift));
          const ck = ((x + y) & 1) === 0;
          if (g < 0.22) c = "a";
          else if (g < 0.36) c = ck ? "a" : "b";
          else if (g < 0.50) c = "b";
          else if (g < 0.62) c = ck ? "b" : "c";
          else if (g < 0.72) c = "c";
          else if (g < 0.82) c = ck ? "c" : "d";
          else if (g < 0.92) c = "d";
          else c = ck ? "d" : "e";
        }
        px(x, y, c);
      }
    }

    // 氷が小さく上下に揺れる
    px(8, 6 + bob, "w"); px(9, 6 + bob, "i"); px(8, 7 + bob, "i"); px(9, 7 + bob, "g");
    px(11, 8 - bob, "w"); px(12, 8 - bob, "i"); px(11, 9 - bob, "g");

    // 左のガラスハイライト
    for (let y = yTop + 1; y <= yBot - 2; y++) px(xL + 1, y, y % 2 === 0 ? "w" : "i");
    return canvas;
  };
})();
return butterfly_pea_tea_8bit;
},
function(){
const sangria_glass_8bit = (() => {
  // サングリア 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#e0f0fc", s: "#a4c0da", w: "#ffffff",
    d: "#620e22", r: "#a41630", b: "#e03a4c",
    o: "#f48622", p: "#ffce62", a: "#f8e8ba"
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
    const bobA = Math.sin(ph) > 0.35 ? 1 : 0;
    const bobB = Math.sin(ph + 2.2) > 0.35 ? 1 : 0;
    const cx = 10;

    // 脚と台座
    for (let dx = -3; dx <= 3; dx++) px(cx + dx, 18, dx < -1 ? "w" : dx > 1 ? "s" : "g");
    for (let y = 13; y <= 17; y++) px(cx, y, "g");
    px(cx - 1, 13, "s"); px(cx + 1, 13, "s");

    // 丸いワイングラスと深いルビー色ワイン
    for (let y = 3; y <= 12; y++) {
      const v = (y - 3) / 9;
      const hw = Math.round(3.5 + 2.5 * Math.sin(v * Math.PI * 0.85));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / Math.max(1, hw);
        const surfY = 6 + (Math.sin(ph + u * 4) > 0.5 ? 1 : 0);
        let c = "g";
        if (y === 3) c = dx < 0 ? "w" : "g";
        else if (y < surfY) c = dx > hw - 2 ? "s" : "g";
        else {
          c = "r";
          if (dx > hw - 2 || y >= 11) c = "d";
          else if (dx < -hw + 2 && y < 10) c = "b";
        }
        px(cx + dx, y, c);
      }
    }

    // 浮かぶ果物（オレンジ・りんご・ベリー）
    px(cx - 3, 7 + bobA, "p"); px(cx - 2, 7 + bobA, "o"); px(cx - 3, 8 + bobA, "o");
    px(cx + 2, 7 + bobB, "w"); px(cx + 3, 7 + bobB, "a"); px(cx + 2, 8 + bobB, "a");
    px(cx, 7 + bobA, "b"); px(cx - 1, 10 + bobB, "b");

    // ガラス左の反射光
    for (let y = 5; y <= 10; y++) px(cx - 4, y, y === 6 ? "w" : "g");
    const sx = cx - 3 + Math.round((t / N) * 6);
    if (sx >= cx - 3 && sx <= cx + 3) px(sx, 6, "w");
    return canvas;
  };
})();
return sangria_glass_8bit;
},
function(){
const kombucha_bottle_8bit = (() => {
  // コンブチャ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#30303a", c: "#525662",
    g: "#d6e8f6", s: "#a4c0d6", w: "#ffffff",
    d: "#a85618", m: "#e08622", l: "#fcc248"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const gleamY = 7 + Math.round((t / N) * 10);
    const cx = 10;

    // 黒いキャップ
    for (let y = 2; y <= 4; y++) {
      for (let dx = -2; dx <= 2; dx++) px(cx + dx, y, dx < 0 || y === 2 ? "c" : "k");
    }

    // 丸肩の透明ガラス瓶と琥珀色の微発泡ドリンク
    for (let y = 5; y <= 19; y++) {
      let hw = 2;
      if (y >= 7 && y <= 9) hw = y === 7 ? 3 : 4;
      else if (y > 9 && y <= 18) hw = 4;
      else if (y === 19) hw = 3;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "g";
        if (y <= 7) c = dx < 0 ? "w" : dx === hw ? "s" : "g";
        else if (y >= 18) c = y === 19 ? "d" : "s";
        else {
          c = "m";
          if (dx >= hw - 1 || y === 17) c = "d";
          else if (dx <= -1) c = "l";
        }
        px(cx + dx, y, c);
      }
    }

    // 底から昇る細かい白い気泡
    const bubs = [[cx - 2, 0], [cx, 12], [cx + 2, 24], [cx - 1, 36], [cx + 1, 18]];
    for (const [bx, off] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = Math.round(16 - p * 8);
      if (by >= 8 && by <= 16) px(bx, by, "w");
    }

    // 瓶のガラス面がきらりと光る
    for (let y = 8; y <= 16; y++) {
      px(cx - 3, y, Math.abs(y - gleamY) <= 1 ? "w" : (y % 2 === 0 ? "g" : "l"));
    }
    return canvas;
  };
})();
return kombucha_bottle_8bit;
},
function(){
const aperol_spritz_8bit = (() => {
  // アペロールスプリッツ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#e0f0fc", s: "#a4c0da", w: "#ffffff",
    d: "#d64418", o: "#f87222", y: "#ffae3a", p: "#ffe086", i: "#e0f8ff"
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
    const bob = Math.sin(ph) > 0.35 ? 1 : 0;
    const cx = 10;

    // 長い脚と台座
    for (let dx = -3; dx <= 3; dx++) px(cx + dx, 18, dx < -1 ? "w" : dx > 1 ? "s" : "g");
    for (let y = 13; y <= 17; y++) px(cx, y, "g");

    // 右上にのぞくオレンジ輪切り
    px(13, 3 + bob, "d"); px(14, 3 + bob, "d");
    px(13, 4 + bob, "p"); px(14, 4 + bob, "o");
    px(14, 5 + bob, "d");

    // 丸い透明ワイングラスと夕焼け橙カクテル
    for (let y = 3; y <= 12; y++) {
      const v = (y - 3) / 9;
      const hw = Math.round(3.5 + 2.5 * Math.sin(v * Math.PI * 0.88));
      for (let dx = -hw; dx <= hw; dx++) {
        const surfY = 5 + (Math.sin(ph + dx * 0.6) > 0.5 ? 1 : 0);
        let c = "g";
        if (y === 3) c = dx < 0 ? "w" : "g";
        else if (y < surfY) c = dx > hw - 2 ? "s" : "g";
        else {
          c = y >= 10 ? "d" : y >= 7 ? "o" : "y";
          if (dx > hw - 2) c = "d";
        }
        px(cx + dx, y, c);
      }
    }

    // 角氷と輪切りオレンジ
    px(cx - 3, 6 + bob, "w"); px(cx - 2, 6 + bob, "i"); px(cx - 3, 7 + bob, "i");
    px(cx + 1, 7 - bob, "w"); px(cx + 2, 7 - bob, "i");
    px(cx + 3, 6 + bob, "p"); px(cx + 4, 6 + bob, "o");

    // 底から昇る炭酸泡
    const bubs = [[cx - 1, 0], [cx + 1, 8], [cx, 16], [cx + 2, 4]];
    for (const [bx, off] of bubs) {
      const p = ((t + off) % 24) / 24;
      const by = Math.round(11 - p * 5);
      if (by >= 6 && by <= 11) px(bx, by, "w");
    }

    // 左のガラス光沢
    for (let y = 5; y <= 10; y++) px(cx - 4, y, y === 6 ? "w" : "g");
    return canvas;
  };
})();
return aperol_spritz_8bit;
},
function(){
const margarita_glass_8bit = (() => {
  // マルガリータ 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#e0f0fa", s: "#a4c0d6", w: "#ffffff",
    d: "#7ac648", m: "#b0ec76", l: "#defcb2",
    R: "#267c2a", f: "#58b83a"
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
    const cx = 10;

    // 脚と台座
    for (let dx = -4; dx <= 4; dx++) px(cx + dx, 18, dx < -1 ? "w" : dx > 1 ? "s" : "g");
    for (let y = 12; y <= 17; y++) px(cx, y, "g");

    // 広い二段構造のカクテルグラス
    for (let y = 5; y <= 12; y++) {
      let hw = 7;
      if (y <= 8) hw = 7 - (y - 5);
      else if (y <= 10) hw = 4 - (y - 8);
      else hw = 1;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "m";
        if (y >= 11) c = "s";
        else if (dx > hw - 2 || y === 10) c = "d";
        else if (y === 6 && Math.sin(ph + dx * 0.7) > 0.35) c = "l";
        else if (dx < -hw + 2) c = "l";
        px(cx + dx, y, c);
      }
    }

    // 縁に飾った白い塩の輪
    for (let dx = -7; dx <= 7; dx++) {
      px(cx + dx, 5, "w");
      if (Math.abs(dx) % 2 === 0) px(cx + dx, 4, "w");
    }

    // 右縁のライム一片
    px(cx + 7, 4, "R"); px(cx + 8, 4, "R");
    px(cx + 7, 5, "f"); px(cx + 8, 5, "R");
    px(cx + 7, 6, "m"); px(cx + 8, 6, "R");
    px(cx + 7, 3, "w");

    // 白い塩の縁がきらりと光る
    const spts = [[cx - 6, 4], [cx - 2, 4], [cx + 2, 4], [cx + 5, 5]];
    const [sx, sy] = spts[Math.floor(t / 12) % spts.length];
    px(sx, sy - 1, "w");
    px(sx - 1, sy, "w"); px(sx + 1, sy, "w");
    return canvas;
  };
})();
return margarita_glass_8bit;
},
function(){
const mulled_wine_8bit = (() => {
  // ホットワイン 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#e0f0fa", s: "#a4c0d6", w: "#ffffff", e: "#d8e8f4",
    d: "#62101e", r: "#a41c2a", b: "#de3e42",
    c: "#7a3e1c", n: "#b06230",
    o: "#f48622", p: "#ffce62"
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

    // 左上から飛び出すシナモンスティック
    px(5, 5, "n"); px(6, 5, "c");
    px(6, 6, "n"); px(7, 6, "c");
    px(7, 7, "n"); px(8, 7, "c");

    // 透明耐熱ガラスマグ本体
    const xL = 5, xR = 13, yTop = 8, yBot = 18;
    for (let y = yTop; y <= yBot; y++) {
      const inset = y === yBot ? 1 : 0;
      for (let x = xL + inset; x <= xR - inset; x++) {
        let c = "g";
        if (y === yTop) c = x > 11 ? "s" : "w";
        else if (y === yBot) c = "s";
        else if (y === yBot - 1) c = x < 9 ? "w" : "g";
        else if (y === yTop + 1) c = Math.sin(ph + x * 0.8) > 0.35 ? "b" : "r";
        else {
          c = x >= xR - 1 || y >= yBot - 2 ? "d" : (x <= xL + 2 ? "b" : "r");
        }
        px(x, y, c);
      }
    }
    // 右の取っ手
    px(14, 10, "w"); px(15, 10, "g"); px(16, 11, "g");
    px(16, 12, "s"); px(16, 13, "s"); px(16, 14, "s");
    px(15, 15, "s"); px(14, 15, "g");

    // 輪切りオレンジと星形の八角
    px(10, 10, "p"); px(11, 10, "o"); px(10, 11, "o"); px(11, 11, "o");
    px(7, 11, "c"); px(8, 10, "n"); px(8, 12, "n"); px(9, 11, "c"); px(8, 11, "p");

    // 左のガラス反射
    for (let y = yTop + 1; y <= yBot - 2; y++) px(xL + 1, y, y % 2 === 0 ? "w" : "g");

    // 立ち上る温かい白い湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 8 : 12;
      for (let j = 0; j < 5; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.2) % 1;
        const y = 7 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.8);
        px(x, y, j >= 4 ? "e" : "w");
      }
    }
    return canvas;
  };
})();
return mulled_wine_8bit;
},
function(){
const irish_coffee_8bit = (() => {
  // アイリッシュコーヒー 12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    g: "#e0f0fa", s: "#a4c0d6", w: "#ffffff", c: "#e2e4ee",
    k: "#181010", b: "#36221c", l: "#623e2a"
  };

  function px(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1 || !c) return;
    ctx.fillStyle = P[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, S, S);
    const t = ((frame % N) + N) % N;
    const gleamY = 7 + Math.round((t / N) * 8);
    const cx = 9;

    // 脚と台座
    for (let dx = -3; dx <= 3; dx++) px(cx + dx, 18, dx < -1 ? "w" : dx > 1 ? "s" : "g");
    for (let y = 16; y <= 17; y++) { px(cx - 1, y, "g"); px(cx, y, "w"); px(cx + 1, y, "s"); }

    // 脚付き透明耐熱グラス（上部に分厚い白い生クリーム層、下に漆黒コーヒー）
    for (let y = 6; y <= 15; y++) {
      const hw = y <= 11 ? 4 : 3;
      for (let dx = -hw; dx <= hw; dx++) {
        let c = "k";
        if (y <= 8) c = (dx >= hw - 1 || y === 8) ? "c" : "w";
        else if (y === 15) c = dx < 0 ? "w" : "s";
        else {
          c = dx <= -hw + 1 ? "l" : dx === -hw + 2 ? "b" : "k";
        }
        px(cx + dx, y, c);
      }
    }

    // 右の取っ手
    px(14, 9, "w"); px(15, 9, "g"); px(16, 10, "g");
    px(16, 11, "s"); px(16, 12, "s"); px(15, 13, "s"); px(14, 13, "g");

    // ガラス面の光沢
    for (let y = 7; y <= 14; y++) {
      const gx = y <= 11 ? cx - 3 : cx - 2;
      px(gx, y, Math.abs(y - gleamY) <= 1 ? "w" : (y % 2 === 0 ? "g" : "c"));
    }

    // クリーム上から細く立つ湯気
    for (let i = 0; i < 2; i++) {
      const bx = i === 0 ? 7 : 11;
      for (let j = 0; j < 4; j++) {
        const p = ((t / N) + i * 0.5 + j * 0.22) % 1;
        const y = 5 - j;
        if (y < 2) continue;
        const x = bx + Math.round(Math.sin(p * Math.PI * 2) * 0.7);
        px(x, y, j >= 3 ? "s" : "w");
      }
    }
    return canvas;
  };
})();
return irish_coffee_8bit;
}
]);
