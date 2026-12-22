window.pixelBatch("3701-8bit",[
function(){
const synthesizer_8bit = (() => {
  // アナログシンセサイザー 12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#121420", d: "#1e2030", m: "#30344a", l: "#484e6a", h: "#6e7698",
    w: "#885c36", W: "#ba8048", Y: "#e0ae6c",
    g: "#0e3026", G: "#18563e", b: "#44e88a", B: "#c2ffd4",
    r: "#e84454", o: "#f8b234", c: "#3eacf6", p: "#e45cc6",
    I: "#f8f6ee", S: "#d6dae6", D: "#9ca4ba"
  };

  const base = [
    "...llllllllllllll...",
    "..YmddddddddddddmW..",
    ".YWmdggggggdmdmdmWw.",
    ".YWmdgGGGGgdrocpdmw.",
    ".YWmdgGGGGgdboyoWmw.",
    ".YWmdggggggdmdmdmWw.",
    ".YWmhhhhhhhhhhhhmWw.",
    ".YWmdmIdIdIImIdImWw.",
    ".YWmdmIdIdIImIdImWw.",
    ".YWmdmIdIdIImIdImWw.",
    ".YWmdmIdIdIImIdImWw.",
    ".YWmdmSSSSSSSSSSmWw.",
    ".YWmdkdkdkdkdkdkmWw.",
    "..wmdmmmmmmmmmmmdw.."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 36) + 36) % 36;
    const ox = 1, oy = 4;

    // 筐体と側板
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 鍵盤の白黒配置を上書きして見やすく整形
    const whiteX = [5, 7, 9, 11, 13, 15, 17];
    const pressIdx = Math.floor(t / 6) % 3;
    const phase = (t % 6) < 4;
    for (let i = 0; i < whiteX.length; i++) {
      const kx = whiteX[i];
      const down = phase && (i === pressIdx);
      for (let y = 11; y <= 15; y++) {
        const col = down ? (y === 11 ? "D" : y === 15 ? "m" : "S") : (y === 15 ? "S" : "I");
        px(kx, y, col);
        px(kx + 1, y, down ? "D" : (y === 15 ? "S" : "I"));
      }
      // 鍵盤間の細い影
      px(kx, 15, down ? "m" : "D");
    }
    // 黒鍵
    const blacks = [6, 8, 12, 14, 16];
    for (const bx of blacks) {
      for (let y = 11; y <= 13; y++) px(bx, y, "k");
    }
    // 緑の波形表示
    const phaseW = (t / 36) * Math.PI * 2;
    for (let i = 0; i < 6; i++) {
      const wx = 6 + i;
      const wy = 7 + Math.round(Math.sin(phaseW + i * 1.15) * 1.2);
      px(wx, wy, i % 2 === 0 ? "B" : "b");
    }
    // つまみ・ランプのさりげない明滅
    const hi = Math.floor(t / 9) % 4;
    const knobs = [[13, 7, "r"], [14, 7, "o"], [15, 7, "c"], [16, 7, "p"]];
    for (let i = 0; i < knobs.length; i++) {
      const [kx, ky, c] = knobs[i];
      px(kx, ky, i === hi ? "I" : c);
    }
    px(13, 8, "b");
    px(14, 8, "o");
    px(15, 8, "p");
    px(16, 8, "c");
    return canvas;
  };
})();
return synthesizer_8bit;
},
function(){
const keytar_8bit = (() => {
  // ショルダーキーボード 12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2e", s: "#363a52", g: "#5e6686",
    d: "#8a162a", r: "#ce2638", R: "#f4484a", p: "#ff928a",
    I: "#f8f6f0", S: "#ccd2e2", c: "#42c0ff", W: "#fffffa"
  };

  const shape = [
    "..............pRRr..",
    "............pRRRRrr.",
    "..........pRRRRRRrrd",
    "........pRRRIIIIIRrd",
    "......pRRRIIIkIkIRrd",
    "....sgRRIIkIkIIIIRd.",
    "..ssskRIIkIkIIIRRd..",
    ".kskkRRIIIIIRRRdd...",
    ".kssgRRRRRRRddd.....",
    "..ddgRRRdddd........"
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 36) + 36) % 36;
    const bob = Math.round(Math.sin((t / 36) * Math.PI * 2) * 0.9);
    const ox = 1, oy = 6 + bob;

    for (let j = 0; j < shape.length; j++) {
      const row = shape[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 鍵盤の波打つ押し込み
    const keys = [
      [13, 3], [12, 4], [11, 4], [10, 5], [9, 5], [8, 6], [7, 6]
    ];
    const wave = Math.floor(t / 3) % keys.length;
    for (let i = 0; i < keys.length; i++) {
      const [kx, ky] = keys[i];
      if (i === wave) {
        px(ox + kx, oy + ky, "S");
        px(ox + kx, oy + ky + 1, "g");
      }
    }
    // 左ネックの青いランプ明滅
    const led = (t % 12) < 6;
    px(ox + 2, oy + 7, led ? "W" : "c");
    px(ox + 3, oy + 7, led ? "c" : "s");
    return canvas;
  };
})();
return keytar_8bit;
},
function(){
const electricbass_8bit = (() => {
  // エレキベース 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#161224", n: "#18224e", b: "#263a7e", B: "#4262b6", a: "#86aef0",
    I: "#ffffff", S: "#d6e0f2", g: "#8a96b0",
    w: "#58382e", W: "#92623a", Y: "#ce985e", y: "#f0c88e"
  };

  const sprite = [
    "................yw.",
    "...............yYW.",
    "..............yYW..",
    ".............yYW...",
    "............yYW....",
    "...........yYW.....",
    "..........yYW......",
    ".........yYW.......",
    "........yYW........",
    "..nb...yYW.........",
    ".nbBb.yYW..........",
    ".nbBSWSSb..........",
    ".nBSSISbn.b........",
    ".nBSSISbbb.........",
    ".nBSSIbbn..........",
    ".nbBSbbn...........",
    "..nnnnn............",
    "...nnn............."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 1, oy = 2;

    for (let j = 0; j < sprite.length; j++) {
      const row = sprite[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 糸巻き（シルバー）
    px(ox + 17, oy + 0, "g");
    px(ox + 18, oy + 1, "g");
    px(ox + 16, oy + 2, "S");
    // 4本の太い銀弦がぶるんと震える
    const strIdx = Math.floor(t / 6) % 4;
    const vib = (t % 2 === 0) ? 0 : 1;
    const pts = [[15, 2], [13, 4], [11, 6], [9, 8], [7, 10], [5, 12], [4, 13]];
    for (let p = 0; p < pts.length; p++) {
      const [sx, sy] = pts[p];
      const off = (p >= 2 && p <= 5 && strIdx >= 2) ? vib : 0;
      px(ox + sx + off, oy + sy, p % 2 === strIdx % 2 ? "I" : "g");
    }
    // 白いピックガードを走る光沢
    const sPts = [[5, 12], [5, 13], [4, 14], [3, 14], [4, 12]];
    const [gx, gy] = sPts[Math.floor((t / 24) * sPts.length) % sPts.length];
    px(ox + gx, oy + gy, "I");
    // ブリッジとピックアップ
    px(ox + 3, oy + 15, "g");
    px(ox + 4, oy + 15, "a");
    return canvas;
  };
})();
return electricbass_8bit;
},
function(){
const djdeck_8bit = (() => {
  // デュアルDJデッキ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#10121c", d: "#1a1c2c", m: "#2e3248", l: "#4c5272", s: "#8a96b2",
    c: "#2494ec", C: "#90e0ff", p: "#e242a4", P: "#ffa4de",
    g: "#5cea86", y: "#ffe058", r: "#ff5662", W: "#fffffc"
  };

  const base = [
    ".llllllllllllllll.",
    "lmmCCmmmmmmmmPPmml",
    "lmCccCmmkmmkPppPml",
    "lmCckCmmkmmkPkpPml",
    "lmCccCmmkmmkPppPml",
    "lmmCCmmmmmmmmPPmml",
    "lmmddmmdmsdmmddmml",
    "dmmmmmmmmmmmmmmmmd",
    "dkkddddddddddddkkd",
    ".dddddddddddddddd."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 6;

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 左右ターンテーブルの回転マーカー
    const ring = [[0, -2], [1, -2], [2, -1], [2, 0], [1, 1], [0, 1], [-1, 0], [-1, -1]];
    const li = Math.floor(t / 3) % ring.length;
    const ri = (ring.length - (Math.floor(t / 3) % ring.length)) % ring.length;
    px(ox + 3 + ring[li][0], oy + 3 + ring[li][1], "W");
    px(ox + 13 + ring[ri][0], oy + 3 + ring[ri][1], "W");
    // 中央フェーダーと交互に躍る音量灯
    const lvlL = 1 + (Math.floor(t / 3) % 4);
    const lvlR = 1 + ((Math.floor(t / 3) + 2) % 4);
    for (let k = 0; k < 4; k++) {
      const col = k === 3 ? "r" : k === 2 ? "y" : "g";
      px(ox + 8, oy + 5 - k, k < lvlL ? col : "k");
      px(ox + 11, oy + 5 - k, k < lvlR ? col : "k");
    }
    // クロスフェーダーつまみの揺れ
    const fx = 8 + Math.round(Math.sin((t / 24) * Math.PI * 2) * 1.2);
    px(ox + fx, oy + 7, "W");
    // 前面LED装飾
    px(ox + 3, oy + 8, "C");
    px(ox + 14, oy + 8, "P");
    return canvas;
  };
})();
return djdeck_8bit;
},
function(){
const drummachine_8bit = (() => {
  // リズムマシン 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1a1a26", d: "#2a2c3a", g: "#626878", l: "#989eae", s: "#c6ccda", w: "#e8ecf6",
    lG: "#2c6056", B: "#6eecb2",
    r: "#d63436", R: "#ff3844", p: "#ffc6c4",
    o: "#ec7e24", y: "#eec630", W: "#ffffff"
  };

  const base = [
    ".ssssssssssssssss.",
    "slllllggggggllllls",
    "sllddddddddddddlls",
    "slldBBBBBgddgddlls",
    "slldlGGGgdgdgdglls",
    "sllddddddddddddlls",
    "sggggggggggggggggs",
    "sgrrrrooooyyyywwgs",
    "sgrrrrooooyyyywwgs",
    "sggggggggggggggggs",
    ".dddddddddddddddd."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const ox = 2, oy = 6;

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 16連ステップ上を走る赤い光点（2コマごとに1ステップ）
    const active = Math.floor(t / 2) % 16;
    const bx = ox + 1 + active;
    px(bx, oy + 7, "R");
    px(bx, oy + 8, "p");
    // 上部の緑LCDバーがテンポに合わせて点滅
    const beat = (t % 8) < 3;
    px(ox + 4 + (active % 5), oy + 3, beat ? "W" : "B");
    px(ox + 12, oy + 3, beat ? "R" : "d");
    px(ox + 14, oy + 3, (active % 4 === 0) ? "y" : "g");
    return canvas;
  };
})();
return drummachine_8bit;
},
function(){
const theremin_8bit = (() => {
  // テルミン 12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#282a3a", d: "#522a18", w: "#884a26", W: "#ba703a", Y: "#e4a662",
    s: "#7e8aa6", S: "#c2d0e8", I: "#ffffff",
    g: "#e2ba4a", G: "#ffe884", r: "#e03a48",
    c: "#4cc6f8", C: "#a4eaff", A: "#e2faff"
  };

  const body = [
    ".............S...",
    ".............I...",
    ".............S...",
    ".............S...",
    ".............S...",
    ".............S...",
    ".............S...",
    ".............S...",
    ".SSS.YYYYYYYYY...",
    "S...sYWWWWWWWw...",
    "S...sYWrWgWgWw...",
    ".SSS.YWWWWWWWw...",
    ".....dwwwwwwwd...",
    "......k.....k...."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 36) + 36) % 36;
    const ox = 2, oy = 5;

    // 縦アンテナ周囲に広がる淡い水色の同心円光輪
    const ax = ox + 13, ay = oy + 2;
    for (let wave = 0; wave < 2; wave++) {
      const p = ((t / 36) + wave * 0.5) % 1;
      const rad = 1.2 + p * 3.0;
      const col = p < 0.35 ? "A" : p < 0.7 ? "C" : "c";
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        if (p > 0.7 && (i % 2 === 1)) continue;
        const a = (i / steps) * Math.PI * 2;
        const rx = Math.round(ax + Math.cos(a) * rad);
        const ry = Math.round(ay + Math.sin(a) * rad);
        if (rx >= 2 && rx <= 19 && ry >= 2 && ry <= 19) px(rx, ry, col);
      }
    }

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    px(ox + 7, oy + 10, (t % 18) < 9 ? "r" : "G");
    px(ox + 9, oy + 10, (t % 18) >= 9 ? "G" : "g");
    return canvas;
  };
})();
return theremin_8bit;
},
function(){
const samplerpad_8bit = (() => {
  // パッドサンプラー 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#1c1e2c", d: "#30344a", m: "#565c72", l: "#7e869e", s: "#a4acc6",
    p: "#e2449e", P: "#ffa2e0",
    c: "#2cb0f0", C: "#a2eaff",
    g: "#36ce76", G: "#a4ffc4",
    y: "#f4c830", Y: "#fff490",
    W: "#ffffff"
  };

  const padColors = [
    ["p", "P"], ["c", "C"], ["g", "G"], ["y", "Y"]
  ];
  const patterns = [
    [0, 5, 10, 15],
    [1, 6, 8, 14],
    [3, 6, 9, 12],
    [2, 4, 11, 13]
  ];

  function px(x, y, k) {
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const patIdx = Math.floor(t / 8) % patterns.length;
    const active = patterns[patIdx];
    const peak = (t % 8) < 4;

    // 筐体（x=2..19, y=2..19 = 18px）
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        if ((y === 2 || y === 19) && (x === 2 || x === 19)) continue;
        let col = "d";
        if (y === 2) col = "l";
        else if (y === 19 || y === 18) col = "k";
        else if (x === 2) col = "m";
        else if (x === 19) col = "k";
        px(x, y, col);
      }
    }
    // 上部ミニ操作バー
    px(4, 3, "p"); px(6, 3, "c"); px(8, 3, "g");
    px(11, 3, "s"); px(12, 3, "s"); px(13, 3, "s"); px(15, 3, "y"); px(17, 3, "l");

    // 4×4のシリコン製パッド
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const idx = r * 4 + c;
        const px0 = 4 + c * 4;
        const py0 = 6 + r * 3;
        const isLit = active.includes(idx);
        const [mid, hi] = padColors[(r + c) % 4];
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 3; dx++) {
            let col = "l";
            if (isLit) col = peak && dy === 0 && dx === 1 ? "W" : (dy === 0 ? hi : mid);
            else col = dy === 0 ? "s" : "m";
            px(px0 + dx, py0 + dy, col);
          }
        }
      }
    }
    return canvas;
  };
})();
return samplerpad_8bit;
},
function(){
const grandpiano_8bit = (() => {
  // グランドピアノ 12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#12121c", d: "#181828", m: "#2c2e46", l: "#4c5274", h: "#8690b6",
    g: "#a47424", G: "#e0b03c", Y: "#fce076",
    I: "#f8f6ee", S: "#ced4e4", W: "#fffffa", r: "#b02e3e"
  };

  const base = [
    "............lhhhh.",
    "..........lhmmmm..",
    "........lhmmdmG...",
    "......lhmmddGGG...",
    "....lhmmddGGGGg...",
    "...lmmmdGGGGGGg...",
    "..lmmddGGGGGGgdm..",
    ".lmmmdmmGGGGdmdm..",
    ".lmmmmmmmmmmmmdm..",
    ".drrrrrrrrrrrrdm..",
    ".dIIIIIIIIIIIIdm..",
    ".dmImImIImImImdm..",
    ".dIIIIIIIIIIIIdd..",
    "..dddddmmddddd.d..",
    "...dk..dm...d..d..",
    "...dk..dm...d..d..",
    "...dg..dg......g.."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 36) + 36) % 36;
    const ox = 2, oy = 3;

    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 屋根を支える金棒
    px(ox + 15, oy + 1, "g");
    px(ox + 15, oy + 2, "G");
    px(ox + 15, oy + 3, "g");
    px(ox + 15, oy + 4, "g");
    // 屋根裏の金弦に流れる柔らかな光
    const sheen = Math.floor((t / 36) * 6);
    const gPts = [[13, 3], [12, 4], [11, 5], [10, 5], [9, 6], [8, 6]];
    const [gx, gy] = gPts[sheen % gPts.length];
    px(ox + gx, oy + gy, "Y");
    px(ox + gx + 1, oy + gy, "W");
    // 中央付近で小さく波打つ白鍵
    const keyX = [5, 6, 7, 8, 9, 10];
    const kIdx = Math.floor(t / 6) % keyX.length;
    px(ox + keyX[kIdx], oy + 10, "S");
    px(ox + keyX[kIdx], oy + 12, "h");
    // ペダル
    px(ox + 7, oy + 15, "g");
    px(ox + 8, oy + 15, "G");
    return canvas;
  };
})();
return grandpiano_8bit;
},
function(){
const ukulele_8bit = (() => {
  // ウクレレ 12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#422418", b: "#6c3e26", d: "#8a4818", m: "#c67a2c", Y: "#eeae4e", y: "#ffe08e",
    I: "#e0e4ee", W: "#fffff6", G: "#fff2b0"
  };

  const body = [
    "..............kY..",
    ".............kYk..",
    "............kYk...",
    "...........kYk....",
    "..........kYk.....",
    ".........kYk......",
    ".....YY.kYk.......",
    "....YyyYYk........",
    "...YyyYkkYY.......",
    "..YyyYkkYyyY......",
    "..YyyYkkYyyY......",
    ".YyyYYkkYym.......",
    ".YyyYmmYymd.......",
    ".YymkmmYmd........",
    "..YmmYYmd.........",
    "...mYmmd..........",
    "....ddd..........."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 24) + 24) % 24;
    const ox = 2, oy = 3;

    for (let j = 0; j < body.length; j++) {
      const row = body[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 響孔の縁にふわっと差し込む光
    const glow = (t % 12) < 6;
    px(ox + 6, oy + 7, glow ? "G" : "y");
    px(ox + 8, oy + 10, glow ? "G" : "Y");
    // 4本の細い弦の振動きらめき
    const vib = Math.floor(t / 3) % 4;
    const sPts = [[12, 3], [10, 5], [8, 7], [6, 9], [5, 10]];
    for (let i = 0; i < sPts.length; i++) {
      const [sx, sy] = sPts[i];
      px(ox + sx, oy + sy, i === vib ? "W" : "I");
    }
    return canvas;
  };
})();
return ukulele_8bit;
},
function(){
const doublebass_8bit = (() => {
  // コントラバス 12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const P = {
    k: "#22181e", s: "#48363e", d: "#581c16", r: "#903420", R: "#c2562e", o: "#ee9456",
    I: "#e2eaf8", W: "#fffffc", g: "#8a96ae", w: "#a46c38", Y: "#e0ac66"
  };

  const bass = [
    "....k.....",
    "...kkk....",
    "....k.....",
    "....k.....",
    "....k.....",
    "..oRkrR...",
    ".oRRkrRR..",
    ".oRRkrRRd.",
    "..oRkrRd..",
    "..oRkrRd..",
    ".oRRkrRRd.",
    "oRRRkrRRRd",
    "oRRRkrRRRd",
    "oRrkIrkRRd",
    ".RRRkrRRd.",
    "..ddddd...",
    "....g.....",
    "....I....."
  ];

  function px(x, y, k) {
    if (k === ".") return;
    ctx.fillStyle = P[k];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = ((frame % 32) + 32) % 32;
    const ox = 6, oy = 2;

    for (let j = 0; j < bass.length; j++) {
      const row = bass[j];
      for (let i = 0; i < row.length; i++) px(ox + i, oy + j, row[i]);
    }
    // 糸巻き
    px(ox + 3, oy + 1, "s");
    px(ox + 6, oy + 1, "s");
    // f字孔
    px(ox + 2, oy + 11, "d");
    px(ox + 7, oy + 11, "d");
    // 振動する太い弦の光
    const strV = (t % 4) < 2;
    px(ox + 4, oy + 5, strV ? "W" : "I");
    px(ox + 5, oy + 8, strV ? "I" : "g");
    // 左右へゆったり往復する白い弓
    const slide = Math.round(Math.sin((t / 32) * Math.PI * 2) * 2.5);
    const bx = 5 + slide;
    for (let i = 0; i < 12; i++) {
      px(bx + i, oy + 10, i === 0 || i === 11 ? "Y" : "w");
      px(bx + i, oy + 11, "W");
    }
    return canvas;
  };
})();
return doublebass_8bit;
}
]);
