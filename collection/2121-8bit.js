window.pixelBatch("2121-8bit",[
function(){
const schoolbag_8bit = (() => {
  // ランドセル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#781935", E: "#bb1531", R: "#fa3a48", P: "#ff827e",
    W: "#fffefa", H: "#773520", J: "#af5126", G: "#ffbf24",
    Y: "#fff18b"
  };

  const bag = [
    ".....RRRRR......",
    "....RMR.MRM.....",
    "..MMMMMMMMMMM...",
    ".MEEEEEEEEEEEMM.",
    ".MEEEEEEEEEEEMRM",
    ".MEEEEEEEEEEEMRM",
    ".MMMMMMMMMMRMMPM",
    ".MMRRRRRRMMRMMPM",
    ".MMRRRRRRMMGMMPM",
    ".MMRRRRRRMMRMMRM",
    ".MMRRRRRRMMRMMRM",
    ".MMRRRRRRMMRRRM.",
    ".MMRRYYRRMMMRRM.",
    ".MMRRGGRRMMMMM..",
    ".MMRRGGRRMMEMM..",
    ".MMRRHHRRMEEM...",
    "..MMMMMMMMMM....",
    "...MMMMMMMM....."
  ];

  const cover = [
    ".RRRRRRRRRR.",
    "RPPWWWPPPPRE",
    "RPRRRRRRRREE",
    "RPRRRRRRRREE",
    "RPRRRRRRRREE",
    "RRRRRRRRRREE",
    "RRRRRRRRRREE",
    "RRRRRRRRRREE",
    "REEEEEEEEEEM",
    ".MEEEEEEEEM.",
    "..MMMMMMMM.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const open = pulse(t, 4, 14, 16, 30);
    const lift = open > 0.5 ? 2 : open > 0.2 ? 1 : 0;
    const sway = Math.round(Math.sin((t - 7) * Math.PI / 9) * pulse(t, 6, 12, 28, 40));
    for (let j = 0; j < bag.length; j++) {
      const row = bag[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    // かぶせ（下端が少し浮き上がる）
    for (let j = 0; j < cover.length - (lift > 0 ? 1 : 0); j++) {
      const row = cover[j];
      const y = 4 + j - (lift === 2 && j > 5 ? 1 : 0);
      for (let i = 0; i < row.length; i++) dot(3 + i, y, row[i]);
    }
    // 金の留め具（揺れて少し上がる）
    const cx = 7 + sway;
    const cy = 14 - lift;
    dot(cx, cy, "Y"); dot(cx + 1, cy, "G");
    dot(cx, cy + 1, "J"); dot(cx + 1, cy + 1, "H");
    return canvas;
  };
})();
return schoolbag_8bit;
},
function(){
const boarderaser_8bit = (() => {
  // 黒板消し　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    H: "#883b20", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    a: "#1b2b61", b: "#1a54b2"
  };

  const felt = [
    "..........BB......",
    "........BBSSBB....",
    "......BBSSSSSSBB..",
    "....BBSSSSSSSSSSBB",
    "..BBSSSSSSSSSSSSSB",
    "BBSSSSSSSSSSSSSSSB",
    "BAAAASSSSSSSSSSSSB",
    "BAAAAAASSSSSSSBBBB",
    "BSAAACAAASSSBBBB..",
    "BBBSSAAAASBBBB....",
    "..BBBSSSBBBB......",
    "....BBBBBB........"
  ];

  const board = [
    "..........OO......",
    "........OOGGOO....",
    "......OOGGGGTTOO..",
    "....OOGGGGTTTTTTOO",
    "..OOGGGGTTTTTTTTTH",
    "OOGGGGTTTTTTTTTOHH",
    "OGGTTTTTTTTTTOOH..",
    "HHOITTTTTTTOOHH...",
    "..HHOITTTTOOH.....",
    "....HHOOOOHH......",
    "......HHHH........"
  ];

  const strap = [
    "...bbbb...",
    ".bbSSaabb.",
    "bb.aa..aab",
    "b........a"
  ];

  const pal = { ...palette, C: "#daeefe", I: "#ffe1ab" };

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = pal[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const press = Math.round(2 * pulse(t, 5, 16, 20, 30));
    // フェルト底（軽く押されると上が縮む）
    for (let j = 0; j < felt.length; j++) {
      if (press >= 2 && j === 4) continue;
      const y = 7 + j + (j < 5 ? press : 0);
      if (y > 19) continue;
      const row = felt[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, y, row[i]);
    }
    // オレンジの板
    for (let j = 0; j < board.length; j++) {
      const row = board[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 5 + j + press, row[i]);
    }
    // 紺の布の持ち手
    for (let j = 0; j < strap.length; j++) {
      const row = strap[j];
      for (let i = 0; i < row.length; i++) dot(6 + i, 3 + j + press, row[i]);
    }
    return canvas;
  };
})();
return boarderaser_8bit;
},
function(){
const inkstone_8bit = (() => {
  // 硯　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151322", D: "#242235", B: "#35374f", S: "#555b7b",
    A: "#99a0b1"
  };

  const stone = [
    "..BAAAASSSSSBB..",
    ".BSABBBBBBBBBBB.",
    "BSABKKKKKKKKKBBD",
    "BSABKKKKKKKKKBBD",
    "BSABKKKKKKKKKBBD",
    "BSABKKKKKKKKKBBD",
    "BSABKKKKKKKBBBBD",
    "BSABBBBBBBBBBDBD",
    "BSABDDDDDDDDDBBD",
    "BSABDDDDDDDDDBBD",
    "BSABDBBDDDDDDBBD",
    "BSABDBBBDDDDDBBD",
    "BSABDBBDDDDDDBBD",
    "BSABDDDDDDDDDBBD",
    "BSSBBBBBBBBBBBDD",
    "DBBSSSSSSSSBBBDD",
    ".DBBBBBBBBBBBDD.",
    "..DDDDDDDDDDDD.."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const swell = pulse(t, 1, 18, 20, 39);
    for (let j = 0; j < stone.length; j++) {
      const row = stone[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    // 奥のくぼみにたまった墨の小さな波
    for (let x = 7; x <= 14; x++) {
      const y = 6 + Math.round(swell * Math.sin((x - 7) * 0.9 + t * Math.PI / 11));
      dot(x, y, x < 11 ? "B" : "D");
      if (Math.abs(x - (6 + t * 0.25)) < 1.3) dot(x, y - 1, "A");
    }
    if (swell > 0.55) {
      dot(10, 5, "S");
      dot(11, 5, "A");
    }
    return canvas;
  };
})();
return inkstone_8bit;
},
function(){
const calligraphybrush_8bit = (() => {
  // 毛筆　12fps・38コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    W: "#fffefa", H: "#7e3823", O: "#cd702f", T: "#ec9345",
    I: "#ffd588"
  };

  const handle = [
    "..............OO.",
    ".............O..H",
    ".............OH.H",
    "............BSOH.",
    "...........TIOD..",
    "..........TIOD...",
    ".........TIOD....",
    "........TIOD.....",
    ".......TIOD......",
    "......TIOD.......",
    ".....BSOD........",
    "....SSBD.........",
    "...BDD..........."
  ];

  const tuftRest = [
    "....WWW.",
    "...WWWWB",
    "..WWSWDB",
    ".SWWDKK.",
    ".KDDKK..",
    "KKKKK...",
    "KKK....."
  ];

  const tuftFlex = [
    "....WWW.",
    "...WWWWB",
    "..WWSWDB",
    ".SWWDKK.",
    "KDDKK...",
    "KKKK....",
    "KK......"
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 38;
    const dab = pulse(t, 3, 14, 19, 31);
    const dy = dab > 0.5 ? 1 : 0;
    const tuft = dab > 0.45 ? tuftFlex : tuftRest;
    for (let j = 0; j < handle.length; j++) {
      const row = handle[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j + dy, row[i]);
    }
    for (let j = 0; j < tuft.length; j++) {
      const row = tuft[j];
      const bend = dab > 0.7 && j >= 4 ? -1 : 0;
      for (let i = 0; i < row.length; i++) dot(2 + i + bend, 12 + j + dy, row[i]);
    }
    return canvas;
  };
})();
return calligraphybrush_8bit;
},
function(){
const easel_8bit = (() => {
  // イーゼル　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    I: "#ffd588", S: "#818db3", A: "#acbfdf", W: "#fffefa"
  };

  const frameRows = [
    ".......IH.......",
    "...IIIITTTTTH...",
    "...OJJJJJJJJH...",
    "...TO..OJ..OH...",
    "...TO..OH..OH...",
    "...TO..OJ..OH...",
    "..TO...OH...OH..",
    "..TO...OJ...OH..",
    "..TO...OH...OH..",
    "..TO...OJ...OH..",
    "..TO...OH...OH..",
    ".HTTTTTTTIITTTH.",
    ".HHHHHHHHHHHHHH.",
    ".TO....OH....OH.",
    ".TO....OH....OH.",
    "TOH....OH....OJH",
    "TOH....HH....OJH",
    "HH............HH"
  ];

  const stopper = [
    ".WSS.",
    "TIOTH",
    ".HHH."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const slide = pulse(t, 4, 18, 26, 39);
    const sy = 3 + Math.round(5 * slide);
    for (let j = 0; j < frameRows.length; j++) {
      const row = frameRows[j];
      for (let i = 0; i < row.length; i++) dot(3 + i, 2 + j, row[i]);
    }
    for (let j = 0; j < stopper.length; j++) {
      const row = stopper[j];
      for (let i = 0; i < row.length; i++) dot(8 + i, sy + j, row[i]);
    }
    if (t >= 15 && t <= 22) {
      dot(10, sy, "W");
      if (t === 18) {
        dot(9, sy, "W"); dot(11, sy, "W");
        dot(10, sy - 1, "W"); dot(10, sy + 1, "W");
      }
    }
    return canvas;
  };
})();
return easel_8bit;
},
function(){
const paletteknife_8bit = (() => {
  // ペインティングナイフ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", H: "#883b20", O: "#d97a12",
    G: "#ffc523"
  };

  const handle = [
    ".......AB.",
    "......CSB.",
    ".....CB...",
    "....GGH...",
    "...OOGH...",
    "..OOOH....",
    ".OOOH.....",
    "OOHH......",
    "HHH......."
  ];

  const bladeRest = [
    ".......CC",
    ".....CCCA",
    "...WWCSAB",
    ".WWCCSAAB",
    "WWCCAAABD",
    "CSAAABBD.",
    ".DDDBD..."
  ];

  const bladeFlex = [
    ".........",
    "......CCC",
    "...WWCSAB",
    ".WWCCSAAB",
    "WWCCAAABD",
    "CSAAABBD.",
    ".DDDBD..."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const flex = pulse(t, 2, 13, 16, 28);
    const blade = flex > 0.45 ? bladeFlex : bladeRest;
    for (let j = 0; j < handle.length; j++) {
      const row = handle[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 11 + j, row[i]);
    }
    for (let j = 0; j < blade.length; j++) {
      const row = blade[j];
      for (let i = 0; i < row.length; i++) dot(11 + i, 3 + j, row[i]);
    }
    if (t > 3 && t < 16) {
      const k = t - 3;
      const sx = 12 + Math.round(k * 0.55);
      const sy = 7 - Math.round(k * 0.36) + (flex > 0.45 ? 1 : 0);
      dot(sx, sy, "W");
      dot(sx + 1, sy, "W");
      dot(sx, sy - 1, "C");
    }
    return canvas;
  };
})();
return paletteknife_8bit;
},
function(){
const sketchbook_8bit = (() => {
  // スケッチブック　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#575677", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", H: "#7e3823", J: "#ab4e27", O: "#cd702f"
  };

  const pad = [
    "..S..S..S..S..S...",
    ".WS.WS.WS.WS.WS...",
    ".JB.JB.JB.JB.JB.J.",
    "OACCCCCCCCCCCCCCAO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OAWWWWWWWWWWWWWWJO",
    "OACCCCCCCCCCCCCAJO",
    "OSSSSSSSSSSSSSSSJO",
    "HOOOOOOOOOOOOOOOJH",
    ".HHHHHHHHHHHHHHHH."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const turn = Math.round(5 * pulse(t, 5, 21, 25, 43));
    for (let j = 0; j < pad.length; j++) {
      const row = pad[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 3 + j, row[i]);
    }
    // 右下の用紙の角がめくれて戻る（折り目に密着）
    if (turn > 0) {
      const ex = 17, ey = 14;
      for (let dy = 0; dy < turn; dy++) {
        for (let dx = 0; dx < turn - dy; dx++) {
          dot(ex - dx, ey - dy, dx === 0 || dy === 0 ? "J" : "O");
        }
      }
      for (let dy = 0; dy < turn; dy++) {
        for (let dx = 0; dx < turn - dy; dx++) {
          const x = ex - turn + 1 + dx;
          const y = ey - turn + 1 + dy;
          const edge = dx + dy === turn - 1;
          dot(x, y, edge ? "S" : dx === 0 || dy === 0 ? "A" : "W");
        }
      }
    }
    return canvas;
  };
})();
return sketchbook_8bit;
},
function(){
const stampinkpad_8bit = (() => {
  // スタンプ台　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    W: "#ffffff", M: "#7a1536", E: "#bd1734", R: "#f33743",
    b: "#1552af", c: "#148cef"
  };

  const base = [
    ".BBBBBBBBBBBBBBBB.",
    "BDSSSSSSSSSSSSSSDB",
    "BDSMMERRRRRRRREMDB",
    "BDSMRRWRRRRRRRRMDB",
    "BDSMRRRRRRRRRRRMDB",
    "BDSMEEEEEEEEEEEMDB",
    "BDSSSSSSSSSSSSSSDB",
    "BDSSSBWWWWSSSBSSDB",
    ".DDDDDDDDDDDDDDDD."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.PI * pulse(t, 4, 20, 24, 41);
    const scale = Math.cos(angle);
    const dy = -Math.round(2 * Math.min(1, 1 - scale));
    // 本体の朱色のインクパッド
    for (let j = 0; j < base.length; j++) {
      const row = base[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 10 + j + dy, row[i]);
    }
    // ふた（奥から手前に閉じてまた開く）
    const hingeY = 10 + dy;
    const lidH = Math.max(1, Math.round(7 * Math.abs(scale)));
    if (scale >= 0) {
      for (let j = 0; j < lidH; j++) {
        const y = hingeY - 1 - j;
        for (let i = 0; i < 18; i++) {
          let col = "D";
          if (i === 0 || i === 17 || j === lidH - 1) col = "B";
          else if (j === lidH - 2 && i < 8) col = "W";
          else if (i >= 2 && i <= 15 && j >= 1 && j < lidH - 1) {
            const stripe = (i + j) % 6;
            col = stripe < 2 ? "S" : "B";
          }
          dot(2 + i, y, col);
        }
      }
    } else {
      for (let j = 0; j < lidH; j++) {
        const y = hingeY + j;
        for (let i = 0; i < 18; i++) {
          let col = "c";
          if (i === 0 || i === 17 || j === lidH - 1) col = "D";
          else if (j === 0 && i < 10) col = "A";
          else if (i > 10 || j === lidH - 2) col = "b";
          dot(2 + i, y, col);
        }
      }
    }
    for (const hx of [4, 5, 16, 17]) dot(hx, hingeY, "W");
    return canvas;
  };
})();
return stampinkpad_8bit;
},
function(){
const filingbinder_8bit = (() => {
  // リングファイル　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    Q: "#104a64", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff"
  };

  const cover = [
    ".NNNNNNNNNNNNNNNN.",
    "NLLLLLLQQQQQQLLLLN",
    "VUUNUUUQDAABQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDSBBQUUUUV",
    "VUNLUNUQDBBBQUUUUV",
    "VUNNUUUQDDDDQUUUUV",
    "VUUNUUUQQQQQQUUUUV",
    "VNNNNNNNNNNNNNNNNV",
    ".VVVVVVVVVVVVVVVV."
  ];

  const paper = [
    "CWWWWWWA",
    "DWWWWWWA",
    "CWWWWWWA",
    "CWWWWWWA",
    "CWWWWWWA",
    "CWWWWWWA",
    "DWWWWWWA",
    "CWWWWWWA",
    "BSSSSSSA",
    ".BBBBBB."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const release = pulse(t, 5, 12, 23, 32);
    const gap = release > 0.45 ? 1 : 0;
    const lift = pulse(t, 11, 18, 21, 28) > 0.5 ? 1 : 0;
    for (let j = 0; j < cover.length; j++) {
      const row = cover[j];
      for (let i = 0; i < row.length; i++) dot(2 + i, 4 + j, row[i]);
    }
    // 穴あき白い用紙（右のページ）
    for (let j = 0; j < paper.length; j++) {
      const row = paper[j];
      for (let i = 0; i < row.length; i++) dot(11 + i, 6 + j - lift, row[i]);
    }
    // 二つの銀の金具（左右へ開くアーチ形）
    for (const ry of [7, 12]) {
      dot(8 - gap, ry, "D"); dot(9 - gap, ry, "W");
      dot(8 - gap, ry + 1, "B"); dot(9 - gap, ry + 1, "S");
      dot(12 + gap, ry, "W"); dot(13 + gap, ry, "D");
      dot(12 + gap, ry + 1, "S"); dot(13 + gap, ry + 1, "B");
      if (!gap) {
        dot(10, ry, "W"); dot(11, ry, "A");
        dot(10, ry + 1, "D"); dot(11, ry + 1, "D");
      }
    }
    return canvas;
  };
})();
return filingbinder_8bit;
},
function(){
const postcard_8bit = (() => {
  // はがき　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 22;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", F: "#fff1c0", I: "#ffd588", T: "#ec9345",
    J: "#ab4e27", E: "#bd1734", P: "#ff7f7d", u: "#ffced5"
  };

  const card = [
    "WWWWWWWWWWWWWWWWWW",
    "WFFFFFFFFFFFEEEEFW",
    "WFFFFFFFFTFFEuuEFW",
    "WFFFFFFFFTFFEPEEFW",
    "WFFFFFFFFTFFEEEEFW",
    "WFFFFFFFFTFFFFFFFI",
    "WFFFFFFFFTFFJJJFFI",
    "WFFFFFFFFTFFFFFFFI",
    "WFFFFFFFFTFFJJJFFI",
    "WFFFFFFFFFFFFFFFFI",
    "WTITTTTTTFFFFFFFFI",
    "ITIIIIIIIIIIIIIIIT",
    ".JJJJJJJJJJJJJJJJ."
  ];

  function dot(x, y, ink) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = Math.PI * t / 24;
    for (let i = 0; i < card[0].length; i++) {
      const dx = i - 8.5;
      const curl = Math.round(Math.sin(phase - dx / 3.8) * (dx * dx) / 48);
      for (let j = 0; j < card.length; j++) {
        dot(2 + i, 4 + j + curl, card[j][i]);
      }
    }
    return canvas;
  };
})();
return postcard_8bit;
}
]);
