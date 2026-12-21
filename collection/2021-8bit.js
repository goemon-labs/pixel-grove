window.pixelBatch("2021-8bit",[
function(){
const workbench_8bit = (() => {
  // 作業台　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#565576", A: "#afc3e2",
    H: "#562536", J: "#8e4326", O: "#be662a",
    T: "#e79340", I: "#fed580"
  };

  const table = [
    "...ITIIIIIIIIIIIIT",
    "..IOOOOOOOOOOOOOOH",
    ".ITHIHTIHTIHTIITOH",
    "ITTTTTTTTTTTTTTTHJ",
    "IOOOOHJJJOOOOHJJHH",
    "HHHHHHHHHHHHHHHHH.",
    ".HO.OHJJ..HH.HO.H.",
    ".HT.OH....HH.HT.H.",
    ".HT.OHTTTTTH.HT.H.",
    ".HO.OHOOOOOH.HO.H.",
    ".HO.OJJJJJJH.HO.H.",
    ".HO.OHHHHHHH.HO.H.",
    ".HH.HH.......HH.H."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const loose = pulse(t, 4, 25, 34, 54);
    const sh = Math.round(loose * 1.1);

    // 作業台本体（角材・丸穴・棚板）
    for (let j = 0; j < table.length; j++) {
      for (let i = 0; i < table[j].length; i++) dot(2 + i, 5 + j, table[j][i]);
    }

    // 手前の木製締め具（開閉するあごと回転する横棒）
    const vx = 5 - sh;
    const vy = 8 + sh;
    dot(vx, vy, "I"); dot(vx + 1, vy, "T"); dot(vx + 2, vy, "A"); dot(vx + 3, vy, "T");
    dot(vx, vy + 1, "O"); dot(vx + 1, vy + 1, "B"); dot(vx + 2, vy + 1, "A"); dot(vx + 3, vy + 1, "O");
    dot(vx, vy + 2, "H"); dot(vx + 1, vy + 2, "J"); dot(vx + 2, vy + 2, "B"); dot(vx + 3, vy + 2, "H");

    const ph = Math.floor(loose * 4) % 4;
    if (ph === 0 || ph === 2) {
      dot(vx + 2, vy - 1, "J"); dot(vx + 2, vy, "T"); dot(vx + 2, vy + 1, "T"); dot(vx + 2, vy + 2, "T"); dot(vx + 2, vy + 3, "O");
    } else if (ph === 1) {
      dot(vx, vy + 2, "O"); dot(vx + 1, vy + 1, "T"); dot(vx + 2, vy + 1, "T"); dot(vx + 3, vy, "J");
    } else {
      dot(vx, vy, "J"); dot(vx + 1, vy + 1, "T"); dot(vx + 2, vy + 1, "T"); dot(vx + 3, vy + 2, "O");
    }
    return canvas;
  };
})();
return workbench_8bit;
},
function(){
const smelter_8bit = (() => {
  // 溶鉱炉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#403047", B: "#62566a", S: "#8e8192", A: "#c5b7b0",
    E: "#cb2324", R: "#ff5022", J: "#97452b",
    G: "#ffad16", Y: "#fff069", F: "#fff1ca"
  };

  const furnace = [
    ".....AAAAAAAB.....",
    ".....BSSSSSSB.....",
    "......SSBBDD......",
    "....DDDDDDDDDD....",
    "...JJDJAJJJJDJD...",
    "...DDDDDDDDDDDD...",
    "..ABAAABAAABAAAB..",
    "..DSDDSSDDSSDDDB..",
    "..DDDDDDDDDDDDDD..",
    ".DJDJDDSSSSDDJDDD.",
    ".DDDDDSEEEESDDJDD.",
    ".AAAADSEEEESAAAA..",
    ".DSSDDSEEEESDSSDB.",
    ".DDDDDSDDDDDDDDDD.",
    "DJJJJDSDBBBBDJDJD.",
    "ABAAADSBDDDDAAAB..",
    "DSDDDSBBDDDDSSBD..",
    ".DDDDBBBBBBBDDD..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;

    for (let j = 0; j < furnace.length; j++) {
      for (let i = 0; i < furnace[j].length; i++) dot(2 + i, 2 + j, furnace[j][i]);
    }

    // 炉口の赤い炎の明滅
    const flare = Math.sin(5 * a) + Math.cos(7 * a) * 0.6;
    const fh = flare > 0.6 ? 1 : 0;
    dot(10, 12 - fh, "R"); dot(11, 12 - fh, "E");
    dot(9, 13, "R"); dot(10, 13, flare > 0 ? "G" : "R"); dot(11, 13, "R"); dot(12, 13, "E");
    dot(9, 14, "G"); dot(10, 14, "Y"); dot(11, 14, "G"); dot(12, 14, "R");
    dot(9, 15, "Y"); dot(10, 15, "F"); dot(11, 15, "Y"); dot(12, 15, "G");

    // 樋に流れる溶けた金属
    const stream = [
      [10, 16, "E"], [11, 16, "G"], [12, 16, "G"], [13, 16, "E"],
      [12, 17, "E"], [13, 17, "G"], [14, 17, "G"], [15, 17, "E"],
      [14, 18, "E"], [15, 18, "G"], [16, 18, "G"], [17, 18, "E"]
    ];
    for (const [x, y, c] of stream) dot(x, y, c);
    // 光の筋が流れる
    const step = t % 12;
    const p1 = Math.floor(step / 2);
    const sx = 10 + p1;
    const sy = 16 + Math.floor(p1 / 2);
    if (sx <= 16 && sy <= 18) {
      dot(sx, sy, p1 < 3 ? "F" : "Y");
      if (sx + 1 <= 17) dot(sx + 1, sy, "Y");
    }
    return canvas;
  };
})();
return smelter_8bit;
},
function(){
const cauldron_8bit = (() => {
  // 大釜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1427", D: "#30243e", B: "#433952", S: "#636482",
    A: "#9192bf", V: "#114d35", N: "#1e942c", U: "#70d622",
    L: "#c0ff2b", Y: "#fcff8b"
  };

  const pot = [
    "...BBSSSSSSSSBB...",
    "..SBBBBBBBBBBBBD..",
    ".DSBB.NNNNNN.BBD..",
    "BKBKBSSBBBBSSBKDKB",
    "BBKKBBBBBBBBBBKKBB",
    ".BSSAAASSSBBBBBDK.",
    ".BSAAASSSSBBBBBDD.",
    ".BSSASSSBBBBBBBDD.",
    "..BSSBBBBBBBBBBDD.",
    "..DDBBBBBBBBBBDDD.",
    "...DDDBBBBBDDDDD..",
    "...DDBDD..DDDBDD..",
    "...DDKK....KKDD..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const ph = t * Math.PI / 24;

    // 鋳鉄の大釜
    for (let j = 0; j < pot.length; j++) {
      for (let i = 0; i < pot[j].length; i++) dot(2 + i, 7 + j, pot[j][i]);
    }

    // 開いた口の黄緑の液面（波打ち）
    for (let x = 5; x <= 16; x++) {
      const w = Math.round(Math.sin(x * 0.6 + ph * 3) * 0.45);
      const c1 = (x >= 7 && x <= 10) || (x >= 13 && x <= 14) ? "L" : "U";
      dot(x, 8 + w, c1);
      dot(x, 9, x === 5 || x === 16 ? "V" : x === 10 || x === 11 ? "Y" : "N");
    }
    dot(6, 7, "V"); dot(7, 7, "U"); dot(8, 7, "U"); dot(9, 7, "L");
    dot(10, 7, "U"); dot(11, 7, "U"); dot(12, 7, "U"); dot(13, 7, "U");
    dot(14, 7, "U"); dot(15, 7, "V");

    // 膨らんではじける泡（3個時間差）
    const bubbles = [[8, 0], [14, 16], [11, 32]];
    for (const [bx, start] of bubbles) {
      const k = (t + 48 - start) % 48;
      if (k < 10) {
        dot(bx, 6, k > 5 ? "L" : "U");
        if (k > 3) { dot(bx + 1, 6, "N"); dot(bx, 5, "Y"); dot(bx + 1, 5, "U"); }
      } else if (k < 16) {
        const lift = Math.floor((k - 10) / 2);
        dot(bx - 1, 4 - lift, "U");
        dot(bx + 1, 3 - lift, "L");
      }
    }
    return canvas;
  };
})();
return cauldron_8bit;
},
function(){
const crystalball_8bit = (() => {
  // 水晶玉　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  // 不透明色のみ使用（alpha 0 または 255）
  const palette = {
    H: "#783725", G: "#ffbd32", Y: "#fff38b",
    a: "#28227d", b: "#2953c9", c: "#4691fe",
    d: "#6adfff", g: "#7042c2", i: "#edc5ff", W: "#fffcf5"
  };

  const orb = [
    "....gcccg.....",
    "..gcddWWddg...",
    ".gcdWaaabbcg..",
    ".gcWaaabbbicg.",
    "gcWWabbbgggdcg",
    "gcWbbggggggidg",
    "gdggcgggggggdg",
    "gdgggggggcccig",
    ".gdgggccccddg.",
    ".gbbccdddddgg.",
    "..gbbddWWddg..",
    "...agbbddga..."
  ];

  const stand = [
    "..HGGGGGGGGH..",
    ".HGGYYGGGGGHH.",
    "HGGYGGHGGHGGGH",
    "HGGYYYYGGGGGGH",
    ".HGGGGGGGGGGH.",
    "..HHHHHHHHHH.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;

    // 水晶玉
    for (let j = 0; j < orb.length; j++) {
      for (let i = 0; i < orb[j].length; i++) dot(4 + i, 2 + j, orb[j][i]);
    }

    // 中で渦を巻くもや（完全不透明）
    for (let s = 0; s < 2; s++) {
      const p = a + s * Math.PI;
      const mx = 10 + Math.round(Math.cos(p) * 3.1);
      const my = 7 + Math.round(Math.sin(p) * 1.9);
      dot(mx, my, "i");
      dot(mx + (s === 0 ? 1 : -1), my, "W");
      dot(mx + (s === 0 ? -1 : 1), my + 1, "d");
    }

    // 表面にまたたく白い光
    const sparks = [[7, 5, 18], [13, 8, 34], [14, 5, 52], [7, 10, 62]];
    for (const [sx, sy, st] of sparks) {
      const d = Math.abs(t - st);
      if (d <= 3) {
        dot(sx, sy, "W");
        if (d <= 1) {
          dot(sx - 1, sy, "W"); dot(sx + 1, sy, "W");
          dot(sx, sy - 1, "W"); dot(sx, sy + 1, "W");
        }
      }
    }

    // 低い金色の受け台
    for (let j = 0; j < stand.length; j++) {
      for (let i = 0; i < stand[j].length; i++) dot(4 + i, 14 + j, stand[j][i]);
    }
    return canvas;
  };
})();
return crystalball_8bit;
},
function(){
const cranehook_8bit = (() => {
  // 吊りフック　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565476", S: "#8795ae",
    A: "#acbed4", C: "#dfefff", O: "#e47e13", G: "#ffbc15", Y: "#fff176"
  };

  const block = [
    ".AS.....SA.",
    ".SBKKKKKBS.",
    "KYGKKGGKKGK",
    "KGKKGGKKGGK",
    "KKKGGBBKKGK",
    "KKGGSBBSKKG",
    "KGGKGBBKKGK",
    "KOOOGGGOOOK",
    ".DBSSSSSBD."
  ];

  const hookBase = [
    "...BB...",
    "...SS...",
    "..DSS...",
    ".DSAA...",
    "DSWWSS..",
    "DSWAS...",
    "DSWSS..D",
    "DSACS.SD",
    ".DSACCCD",
    "..DDSSD."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const sway = Math.sin(t * Math.PI / 30);
    const open = pulse(t, 6, 17, 24, 36);
    const sdx = Math.round(sway * 0.9);

    // 吊り鉤（大きく銀色・上を軸に揺れる）
    for (let j = 0; j < hookBase.length; j++) {
      const shift = Math.round(sdx * (j / 9));
      for (let i = 0; i < hookBase[j].length; i++) {
        dot(7 + i + shift, 10 + j, hookBase[j][i]);
      }
    }

    // 右の口の外れ止め（開閉）
    const gShift = Math.round(sdx * 0.65);
    const ox = Math.round(open * 1.6);
    dot(11 + gShift, 13, "Y");
    dot(12 + gShift - ox, 14, "G");
    dot(13 + gShift - ox, 15, "O");

    // 黒と黄色の斜線入り滑車枠
    for (let j = 0; j < block.length; j++) {
      for (let i = 0; i < block[j].length; i++) dot(6 + i, 2 + j, block[j][i]);
    }
    return canvas;
  };
})();
return cranehook_8bit;
},
function(){
const winch_8bit = (() => {
  // ウインチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", M: "#781c31",
    E: "#b42632", R: "#e94637", P: "#ff9285"
  };

  const drum = [
    ".DD......SSB...",
    "DBBSASASASBSM..",
    "DBSCASACASBMRM.",
    "DBSSASASASBMRAM",
    "DBBSDSBSDSBMRMM",
    "EBBSDSBSDSBMRRM",
    "ERBDDDDDDDDPRRM",
    "MEEERRRRRMMRRRM",
    "MEEPPPPEEMMRRRM",
    "MMMMMMMMMMMMMMM"
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wind = pulse(t, 2, 19, 25, 44);
    const angle = Math.PI * 2 * wind;

    // 固定枠とワイヤーが巻かれた横軸
    for (let j = 0; j < drum.length; j++) {
      for (let i = 0; i < drum[j].length; i++) dot(2 + i, 5 + j, drum[j][i]);
    }
    const shineX = 5 + (Math.floor(wind * 6) % 6);
    dot(shineX, 7, "C");
    dot(shineX, 8, "A");

    // 手前に下がるワイヤーと丸い輪（短くなって戻る）
    const endY = 18 - Math.round(wind * 4);
    for (let y = 10; y <= endY - 1; y++) {
      dot(7, y, y % 2 === 0 ? "C" : "S");
      dot(8, y, "D");
    }
    dot(7, endY, "A"); dot(8, endY, "S");
    if (endY + 1 <= 19) {
      dot(6, endY + 1, "S"); dot(7, endY + 1, "D"); dot(8, endY + 1, "D"); dot(9, endY + 1, "S");
    }

    // 右の手回しハンドル（回転）
    const cx = 15, cy = 9;
    const hx = cx + Math.round(Math.cos(angle) * 3.1);
    const hy = cy + Math.round(Math.sin(angle) * 3.1);
    for (let s = 0; s <= 3; s++) {
      dot(cx + Math.round((hx - cx) * s / 3), cy + Math.round((hy - cy) * s / 3), s === 3 ? "A" : "S");
    }
    dot(hx + 1, hy, "B"); dot(hx + 1, hy + 1, "D");
    dot(cx, cy, "C");

    return canvas;
  };
})();
return winch_8bit;
},
function(){
const shippingcontainer_8bit = (() => {
  // 貨物コンテナ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", M: "#7f1e31",
    E: "#b32a30", R: "#e74632", P: "#ff8665"
  };

  const box = [
    "......PPPPM.......",
    "...PPPRRRRPPPPM...",
    "AARREEREERRRRPRRMM",
    "BBPPRRRRRRPRRRMMDM",
    "ERPRPRPRPRPPMDDBEM",
    "ERPRPRPRPRPMMDKBEM",
    "ERPRPRPRPRPMMDKBEM",
    "ERPRPRPRPRPMMDKBEM",
    "ERPRPRPRPRPMMDKCAM",
    "ERPRPRPRPRPMMDKBEM",
    "ERPRPRPRPRPMMDKBEM",
    "AAMMEEEMMEEMMDBBMM",
    "BBEEEPPPPMMEEDMM..",
    "...MMMEEEEPPBM....",
    ".......MMMEEM....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, s, p, r, e) {
    return Math.max(0, Math.min(1, (t - s) / (p - s), (e - t) / (e - r)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const rel = pulse(t, 4, 14, 54, 65);
    const open = pulse(t, 15, 34, 38, 54);

    for (let j = 0; j < box.length; j++) {
      for (let i = 0; i < box[j].length; i++) dot(2 + i, 4 + j, box[j][i]);
    }

    // 右の扉（片側が少し開いて閉じる）
    const w = open > 0.65 ? 1 : open > 0.25 ? 2 : 3;
    for (let j = 0; j < 7; j++) {
      for (let i = 0; i < w; i++) {
        dot(14 + i, 8 + j, i === 1 ? "C" : "E");
      }
      for (let i = w; i < 3; i++) {
        dot(14 + i, 8 + j, "K");
      }
    }
    const ly = 11 - (rel > 0.5 ? 1 : 0);
    dot(15, ly, "A");
    if (rel > 0.5) dot(16, ly, "C");
    else dot(16, ly + 1, "S");

    return canvas;
  };
})();
return shippingcontainer_8bit;
},
function(){
const handcart_8bit = (() => {
  // 荷車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", S: "#8393b4", A: "#afc3e2",
    H: "#602b28", J: "#984520", O: "#d5752b",
    T: "#f6a847", I: "#fce199"
  };

  const bed = [
    ".OIIIIIIIIIIOH..",
    "HOOOOOOOOOOOJJ..",
    "JJTTTTTTTTTTJH..",
    "JOBOOOOOOOOBJH..",
    "JOHOOOOOOOOHJH..",
    "JJTJJJJJJJJJJH..",
    ".JOBOOOOOOOBJH..",
    "..HHHHHHHHHHH..."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const bob = Math.round(Math.sin(a * 2) * 0.55);

    // 荷台（しっかりした木の板張り・鉄金具）
    for (let j = 0; j < bed.length; j++) {
      for (let i = 0; i < bed[j].length; i++) dot(2 + i, 5 + j + bob, bed[j][i]);
    }

    // 右へ伸びる長い二本の引き棒
    const tipDy = Math.round(Math.sin(a * 2) * 0.9);
    dot(15, 11 + bob, "O"); dot(16, 10 + tipDy, "T"); dot(17, 10 + tipDy, "T"); dot(18, 9 + tipDy, "I");
    dot(14, 13 + bob, "H"); dot(15, 13 + bob, "O"); dot(16, 12 + tipDy, "O");
    dot(17, 12 + tipDy, "T"); dot(18, 11 + tipDy, "T"); dot(19, 11 + tipDy, "H");

    // 荷台下の頑丈な車軸
    dot(6, 12 + bob, "H"); dot(7, 12 + bob, "H"); dot(8, 12 + bob, "H");
    dot(7, 13, "H"); dot(8, 13, "H");

    // 大きなスポーク車輪（回転・荷台にしっかり重なる）
    const cx = 7, cy = 15;
    // 奥の車輪の縁
    dot(11, 14, "H"); dot(12, 15, "H"); dot(12, 16, "D"); dot(11, 17, "D");

    const wheelRim = [
      "..TTTD..",
      ".TOHHOB.",
      "TO.HH.JB",
      "J..AA.JD",
      "O..SS.OD",
      ".JJJJDD.",
      "..DDDD.."
    ];
    for (let j = 0; j < wheelRim.length; j++) {
      for (let i = 0; i < wheelRim[j].length; i++) {
        const c = wheelRim[j][i];
        if (c !== ".") dot(4 + i, 12 + j, c);
      }
    }
    // 回転する4本スポーク
    for (let s = 0; s < 4; s++) {
      const ang = a + s * Math.PI / 2;
      for (let r = 1; r <= 2; r++) {
        dot(cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r), r === 1 ? "T" : "H");
      }
    }
    dot(cx, cy, "A");

    return canvas;
  };
})();
return handcart_8bit;
},
function(){
const golfcart_8bit = (() => {
  // ゴルフカート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302a40", B: "#545974", S: "#8393b4", A: "#afc3e2",
    C: "#dfefff", W: "#fffcf5", R: "#f53a49", Y: "#fff38b",
    N: "#087553", U: "#1ebc72"
  };

  const roof = [
    ".SWWWWWWWWWWWS.",
    "SACCCCCCCCCCCAS",
    ".BBBBBBBBBBBBB."
  ];

  const body = [
    "...S........C..",
    "...S.......CC..",
    "...S..B....SC..",
    "...S.BB...B.C..",
    ".UUUUCCWWWW.C..",
    "RRUNNCCCCC.UUUU",
    "RRUNUUDDDDUUNYW",
    ".NNDDDDDDDDDNN.",
    "..SSSSSSSSSSS.."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const dy = Math.round(Math.sin(a * 2) * 0.65);
    const rdy = Math.round(Math.sin(a * 2 - 0.55) * 0.85);

    // 車体と座席・ハンドル
    for (let j = 0; j < body.length; j++) {
      for (let i = 0; i < body[j].length; i++) dot(3 + i, 6 + j + dy, body[j][i]);
    }
    // 平たい屋根（車体より少し遅れて弾む）
    for (let j = 0; j < roof.length; j++) {
      for (let i = 0; i < roof[j].length; i++) dot(3 + i, 3 + j + rdy, roof[j][i]);
    }

    // 太いタイヤ2つ（回転する白いハイライト）
    const rot = Math.floor(t / 6) % 4;
    const ox = [0, 1, 1, 0][rot];
    const oy = [0, 0, 1, 1][rot];
    for (const wx of [5, 14]) {
      const wy = 14;
      dot(wx + 1, wy, "B"); dot(wx + 2, wy, "B");
      dot(wx, wy + 1, "B"); dot(wx + 1, wy + 1, "S"); dot(wx + 2, wy + 1, "S"); dot(wx + 3, wy + 1, "D");
      dot(wx, wy + 2, "D"); dot(wx + 1, wy + 2, "S"); dot(wx + 2, wy + 2, "S"); dot(wx + 3, wy + 2, "D");
      dot(wx + 1, wy + 3, "D"); dot(wx + 2, wy + 3, "D");
      dot(wx + 1 + ox, wy + 1 + oy, "W");
    }
    return canvas;
  };
})();
return golfcart_8bit;
},
function(){
const spaceshuttle_8bit = (() => {
  // スペースシャトル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#161425", D: "#2d253b", B: "#535677", S: "#878eae",
    A: "#afbfd6", C: "#deedfa", W: "#fffdf4",
    Q: "#104566", Z: "#177be2", X: "#4ecefd"
  };

  const shuttle = [
    "..............KK..",
    ".............KDDK.",
    "............CWKKK.",
    "...KK......CWWDDK.",
    "..KSSK....CWDKWWK.",
    "..KBSK...CWWDDCAK.",
    "...KBBK.CWWWWCCAK.",
    "...DBBKCWWWWCCSDK.",
    "...DBBWWWWWWCSSD..",
    "...DBWWWWWWCSSDD..",
    "...BWWWWWWCCSSDD..",
    "..DWWWWWWCCSSDDD..",
    "...DCCCWCCSSDDD...",
    "....DCCCCSSDDD....",
    ".....DDSSDDDD....."
  ];

  function dot(x, y, c) {
    if (c === ".") return;
    ctx.fillStyle = palette[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const dy = Math.round(Math.cos(a) * 0.75);
    const pulse = Math.sin(a * 6) > 0 ? 1 : 0;

    // 有翼宇宙機本体
    for (let j = 0; j < shuttle.length; j++) {
      for (let i = 0; i < shuttle[j].length; i++) dot(2 + i, 3 + j + dy, shuttle[j][i]);
    }

    // 青い噴射炎（後部の噴射口にしっかり接続）
    dot(5, 13 + dy, "Z"); dot(6, 13 + dy, "X");
    dot(4, 14 + dy, "X"); dot(5, 14 + dy, "W"); dot(6, 14 + dy, "X");
    dot(4, 15 + dy, "Q"); dot(5, 15 + dy, "X"); dot(6, 15 + dy, "Z");
    dot(3, 15 + dy, pulse ? "X" : "Z");
    dot(3, 16 + dy, pulse ? "W" : "X");
    dot(4, 16 + dy, "Z");
    if (pulse) {
      dot(2, 17 + dy, "X");
      dot(3, 17 + dy, "Q");
    }
    return canvas;
  };
})();
return spaceshuttle_8bit;
}
]);
