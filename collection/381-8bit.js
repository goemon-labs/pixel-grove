window.pixelBatch("381-8bit",[
function(){
const diva_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7e1933", p: "#ff90b5", r: "#de4180", u: "#ffcedc",
    Y: "#fff28a", t: "#ffdab3", K: "#251728", P: "#ff8980",
    C: "#daeaff", c: "#258ee8", G: "#ffbf2f", d: "#64ceff",
    W: "#fffefd", b: "#2a56ae", Z: "#10959a", X: "#3bd7bf",
    A: "#acbfe0", B: "#59587b"
  };
  const near = [
    ".ppp.",
    "pruup",
    "rpppr",
    "rppp.",
    "rpr..",
    "rr...",
    ".r..."
  ];
  const far = [
    ".rrr",
    "rrpp",
    ".rpr",
    ".rpr",
    "..rr",
    "..rr"
  ];
  const starlet = [
    "...rrrrr...",
    ".Yrpppppr..",
    "YYGYpppppr.",
    "rYrrprtrrr.",
    "rrrttKttKt.",
    ".rrtPttttt.",
    "..rtttttt..",
    "..CCcGYdc..",
    ".CCccdWcdc.",
    "tt..ccWccct",
    "...bbbbbb..",
    "...ZZ..ZZ..",
    "...ZW..ZW..",
    "...XX..XX..",
    "..ZZZ..ZZZ."
  ];
  const skirt = [
    "...ddddd..",
    "..ccdcdcc.",
    ".ccddcddcc",
    ".CCccCccCC"
  ];
  const mic = [
    ".CAA",
    ".WBB",
    ".BBB",
    ".ZAt",
    "ttZt",
    ".Z.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48, a = t * Math.PI / 12;
    const y = 1 + Math.round(.65 * Math.cos(a));
    const swing = Math.sin(a);
    near.forEach((row, i) => paint([row], 1 + Math.round(.2 * i * swing), y + i + 2));
    far.forEach((row, i) => paint([row], 12 - Math.round(.2 * i * swing), y + i + 2));
    paint(starlet, 3, y);
    paint(skirt, 3, 9 + y + Math.round(.6 * swing));
    const sing = Math.max(0, Math.min(1, (t - 8) / 5, (43 - t) / 5));
    dot(12, y + 9, "c", 2);
    paint(mic, 12 - Math.round(sing), 7 + y - Math.round(2 * sing));
    if (sing > .5) dot(10, 6 + y, "M", 1 + (Math.sin(2 * a) > .4 ? 1 : 0));
    return canvas;
  };
})();
return diva_8bit;
},
function(){
const onimask_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", W: "#fffefd", F: "#fff2ce", g: "#7241b1",
    h: "#9c6cfa", G: "#ffbf2f", f: "#49266a", R: "#f43c49",
    E: "#bf1c39", K: "#251728", P: "#ff8980", M: "#7e1933"
  };
  const cords = [
    ".ggg.......ggg.",
    "g...g.....g...g",
    "g...g.....g...g",
    ".ggg.......ggg.",
    ".hh.........hh.",
    ".hh.........hh.",
    ".GG.........GG.",
    ".hgh.......hgh.",
    "fghg.......hggf",
    "f.f.........f.f"
  ];
  const mask = [
    "W..........",
    "WW........W",
    ".WW......WW",
    ".WWWGGGGWWW",
    "GRWWRRYRWWG",
    "GERRRRGERRR",
    "GERRRRRRRRR",
    "GEEKKRRRRRK",
    ".GEEKKRPKKR",
    ".GERRRRRPRG",
    "..GEWKRRKWG",
    "..GEWWKKWM.",
    "...GEMRMG..",
    "....GGGG..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a = frame % 48 * Math.PI / 24;
    const y = Math.round(Math.sin(a));
    cords.forEach((row, j) => {
      const sway = Math.round(Math.max(0, j - 1) * .14 * Math.cos(a * 2 + j / 3));
      paint([row], 1 + sway, 6 + j - y);
    });
    paint(mask, 3, 1 + y);
    if (Math.cos(a) > -.6) {
      dot(6, 8 + y, "Y", 2);
      dot(7, 9 + y, "Y", 2);
      dot(11, 9 + y, "Y", 2);
      dot(13, 8 + y, "Y");
      if (Math.cos(a) > .65) {
        dot(7, 8 + y, "F");
        dot(12, 9 + y, "F");
      }
    }
    return canvas;
  };
})();
return onimask_8bit;
},
function(){
const pelican_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", M: "#7e1933", Y: "#fff28a", O: "#ca7026",
    W: "#fffefd", K: "#251728", C: "#daeaff", S: "#8893b6",
    d: "#64ceff", c: "#258ee8", a: "#202e63", b: "#2a56ae"
  };
  const body = [
    "......WWW..",
    ".....WWWWW.",
    "....WWWYKY.",
    "....WWWWYY.",
    ".....CCWW..",
    ".....SCCW..",
    "....WWWCC..",
    "...CCCCWWW.",
    "WWWWWWSCWWW",
    ".SWWWWWCCWW",
    "..SSSWWWWWW",
    "...CCCCCWW.",
    "...O...O...",
    "..OOO..OOO."
  ];
  const fish = [
    ".dd.c",
    "cKcc.",
    ".bb.c"
  ];
  const fishTurn = [
    "..c.c",
    ".dcc.",
    "aKb.b",
    ".b..."
  ];
  const billOpen = [
    ".......G",
    "......GG",
    "....GYG.",
    "..GYG...",
    ".GG.....",
    "GG......"
  ];
  const billMid = [
    ".....GGG",
    "..GYYG..",
    "GGG....."
  ];
  const billClosed = [
    "GGYYYYGG",
    ".GGGGGGG"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 12) % 60;
    const open = Math.min(1, Math.max(0, k / 10), Math.max(0, (31 - k) / 7));
    const gulp = Math.max(0, Math.min(1, (k - 23) / 7, (47 - k) / 12));
    paint(body, 0, 2);
    const h = Math.round(3 + 2 * gulp + open);
    dot(8, 7, "M", 8);
    for (let i = 1; i <= h; i++) {
      const gap = Math.floor(i * 2.2 / h);
      dot(8 + Math.floor(gap / 2), 7 + i, i === h ? "O" : "G", 8 - gap - Math.floor(gap / 2));
    }
    dot(9, 8, "Y", 3);
    if (k < 27) {
      const u = Math.min(1, k / 24);
      const dive = u > .68;
      paint(dive ? fishTurn : fish, dive ? 10 - Math.round(2 * u) : 11,
        Math.min(6, Math.round(7 * u)));
    }
    const stage = Math.round(2 * open);
    paint([billClosed, billMid, billOpen][stage], 8, [5, 4, 1][stage]);
    return canvas;
  };
})();
return pelican_8bit;
},
function(){
const rapier_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", P: "#ff8980", C: "#daeaff",
    S: "#8893b6", G: "#ffbf2f", U: "#4db349", N: "#237942",
    M: "#7e1933", H: "#733828"
  };
  const blade = [
    ".............C",
    "............WS",
    "...........WS.",
    "..........WS..",
    ".........WS...",
    "........WS....",
    ".......WS.....",
    "..GGG.WS......",
    ".GUNRRRU......",
    "G..RPMRU......",
    "G.GRMRRG......",
    ".GH.G..G......",
    "GH.G..G.......",
    "RG..GG........"
  ];
  const petal = [
    "RP",
    ".R"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 5) % 48;
    const thrust = Math.round(2 * Math.max(0, Math.min(1, (k - 10) / 3, (23 - k) / 8)));
    paint(blade, thrust, 2 - thrust);
    if (k > 10 && k < 17) {
      const x = 12 + thrust, y = 3 - thrust;
      dot(x, y, "W");
      if (k === 13) {
        dot(x - 1, y, "W", 3);
        dot(x, y - 1, "W", 1, 3);
      }
    }
    if (k >= 21 && k < 43) {
      const h = k - 21;
      const x = 6 + Math.round(h * .18 + Math.sin(h / 3));
      const y = 11 + Math.round(h * .15);
      if (h < 6 || h >= 15) paint(petal, x, y);
      else {
        dot(x + 1, y, "P");
        dot(x, y, "R", 1, 2);
      }
    }
    return canvas;
  };
})();
return rapier_8bit;
},
function(){
const waffle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", F: "#fff2ce", G: "#ffbf2f", J: "#aa5128",
    O: "#ca7026", c: "#258ee8", i: "#cbb7ff", f: "#49266a",
    b: "#2a56ae", a: "#202e63"
  };
  const waffle = [
    ".....GGGGGG.....",
    "...GGGGGGGGGG...",
    "..GOGJJGJJGJOG..",
    ".GOOGOOGOOGOOGJ.",
    ".GGGGGGGGGGGGGG.",
    "GGJJGJJGJJGJJGGG",
    "GGOOGOOGOOGOOGOG",
    "GGGGGGGGGGGGGGGG",
    "GGJJGJJGJJGJJGOJ",
    ".GOOGOOGOOGOOGJ.",
    ".GGGGGGGGGGGGGJ.",
    "..JGGOOGOOGGGJ..",
    "...JJGGGGGGJJ...",
    ".....JJJJJJ....."
  ];
  const berries = [
    ".cc.....",
    "cifb.cc.",
    "cbbaicfb",
    ".aa.cbbf",
    ".....aa."
  ];
  const butter = [
    ".FFF.",
    "FYYYY",
    "YYYYY",
    "YYYYO",
    ".OOO."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  const flows = [[5, 6, 3, 0], [5, 8, 0, 3], [8, 7, 3, 0], [9, 7, 0, 3], [5, 7, -3, 0]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 25) % 72;
    const melt = Math.min(1, k / 47, (72 - k) / 14);
    paint(waffle, 0, 1);
    for (const [x, y, dx, dy] of flows) {
      const n = Math.round((Math.abs(dx) + Math.abs(dy)) * melt);
      if (!n) continue;
      for (let j = 0; j <= n; j++) {
        dot(x + Math.sign(dx) * j, y + Math.sign(dy) * j, j === n ? "F" : "Y");
      }
    }
    paint(berries, 8, 2);
    paint(butter, 4, 3 + Math.round(melt));
    return canvas;
  };
})();
return waffle_8bit;
},
function(){
const paddleboat_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", J: "#aa5128", Y: "#fff28a", n: "#bcf4ff",
    d: "#64ceff", W: "#fffefd", K: "#251728", R: "#f43c49",
    D: "#453049", C: "#daeaff", Z: "#10959a"
  };
  const swan = [
    "...........WW...",
    "..GGGGGGG.WWWW..",
    ".GYYYYYYYGWWKW..",
    "GGGGGGGGGGWWWRRR",
    "..D.....D.WC..RR",
    "..Dd....D.WW....",
    "..Ddd...D.WW....",
    ".WDdddddD.WWW...",
    ".WWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWW..",
    "..CCCCCCCCCCC...",
    "...CCCCCCCC....."
  ];
  const rim = [
    "..GGG..",
    ".GJJJG.",
    "GJJJJJG",
    "GJJJJJG",
    "GJJJJJG",
    ".GJJJG.",
    "..GGG.."
  ];
  const wake = [
    "WWWWnnnWWWnn",
    "..ZZZZZZZZ.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36, a = t * Math.PI / 18;
    const y = 1 + Math.round(.7 * Math.sin(2 * a));
    paint(swan, 0, y);
    paint(rim, 2, 6 + y);
    for (let i = 0; i < 4; i++) {
      const dir = 2 * a + i * Math.PI / 2;
      for (let r = 1; r <= 2; r++) {
        dot(5 + Math.round(r * Math.cos(dir)), y + 9 + Math.round(r * Math.sin(dir)), r === 2 ? "Y" : "G");
      }
    }
    dot(5, 9 + y, "Y");
    paint(wake, 2 + Math.round(Math.sin(3 * a)), 14);
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 4) % 12 / 12;
      dot(4 - Math.round(4 * u), 14 - Math.round(2 * Math.sin(Math.PI * u)), i === 1 ? "d" : "n");
    }
    return canvas;
  };
})();
return paddleboat_8bit;
},
function(){
const firtree_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", U: "#4db349", N: "#237942",
    V: "#154336", O: "#ca7026", J: "#aa5128"
  };
  const pine = [
    ".......W.......",
    "......WWW......",
    "......WWW......",
    ".....WWWWW.....",
    "....UNWWWNU....",
    "...VVNNVNNVV...",
    ".....WWVWW.....",
    "....WWWWWWW....",
    "...NNWWWWNNN...",
    "..VVNNNVNNNVV..",
    "....WWWWWWW....",
    "...WWWNWWWWW...",
    "..NNWWWWWWNNN..",
    "VVVVNNNVNNNVVVV",
    "......OJO......",
    "......JJJ......"
  ];
  const snow = [
    "WW",
    ".C"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wind = t < 40 ? Math.sin(t * Math.PI / 20) : 0;
    pine.forEach((row, j) => {
      const x = Math.round(-wind * 2 * Math.max(0, 1 - j / 13) ** 2);
      paint([row], x, j);
    });
    if (t < 28 || t > 55) paint(snow, 10 - Math.round(.6 * wind), 4);
    else if (t <= 49) {
      const h = t - 28;
      const x = 11 + Math.round(.14 * h), y = 4 + Math.round(.019 * h * h);
      paint(snow, x, y);
      dot(x, y - 1, "C");
      dot(x + 1, y + 1, "W");
    }
    return canvas;
  };
})();
return firtree_8bit;
},
function(){
const typewriter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", C: "#daeaff", B: "#59587b",
    D: "#453049", Z: "#10959a", Q: "#0b5263", X: "#3bd7bf"
  };
  const paper = [
    "...WWWWWWWW..",
    "...WWWWWWWW..",
    "...WWWWWWWW..",
    "...WWWWWWWW..",
    "ACDWWWWWWWWDA",
    "BBDDDDDDDDDBB",
    "...BBBBBBBB.."
  ];
  const type = [
    "..ZZZZBBBBZZZZ..",
    ".ZZZZQBBBBQZZZZ.",
    ".ZZZZZQQQQZZZZZ.",
    ".XXXXXXXXXXXXXX.",
    ".XXXXXXXXXXXXXX.",
    "XXXXXXXXXXXXXXXX",
    "XXXXXXXXXXXXXXXX",
    "ZZZZZZZZZZZZZZZZ",
    "QQQQBBBBBBBBQQQQ",
    ".QQQQQQQQQQQQQQ."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60, k = t % 10;
    const index = Math.floor(t / 10);
    const offset = t < 55 ? 3 - Math.round(index * .6) : 3 - Math.round(.6 * (59 - t));
    paint(paper, offset, 0);
    paint(type, 0, 6);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 7; i++) {
        const strike = j * 7 + i === [3, 9, 2, 11, 4, 8][index] && k >= 2 && k < 6;
        dot(2 - j + i * 2, 9 + j * 2 + (strike ? 1 : 0), strike ? "A" : "W");
      }
    }
    if (k > 0 && k < 8) {
      const a = (index % 2 ? -1 : 1) * .32 * Math.abs(k - 4);
      for (let i = 0; i < 5; i++) {
        const x = 7 + Math.round(i * Math.sin(a)), y = 7 - Math.round(i * Math.cos(a));
        if (i < 4) dot(x, y, "C");
        else dot(x, y, "B", 2);
      }
    }
    return canvas;
  };
})();
return typewriter_8bit;
},
function(){
const bossbar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", Y: "#fff28a", M: "#7e1933", P: "#ff8980",
    W: "#fffefd", K: "#251728", G: "#ffbf2f", C: "#daeaff",
    S: "#8893b6", D: "#453049", A: "#acbfe0"
  };
  const gauge = [
    "K.....K........",
    "KK...KK........",
    ".KWGWK.........",
    ".WWWWWC........",
    "WWWWWWCSSSSSSSS",
    "WKKWKKCDDDDDDDD",
    "CKKCKKCDDDDDDDD",
    ".CAKACCSSSSSSSS",
    "..CKC..........",
    "..WCW.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const hits = Math.min(3, Math.floor((t + 6) / 18)), shake = (t + 6) % 18;
    const x = 1 + (hits && t < 60 && shake < 4 ? [1, -1, 1, 0][shake] : 0);
    paint(gauge, x, 3);
    for (let i = 0; i < 3 - hits; i++) {
      dot(x + 7 + i * 3, 8, "P", 2);
      dot(x + 7 + i * 3, 9, "R", 2);
    }
    if (hits < 3) {
      dot(x + 1, 8, "R", 2);
      dot(x + 4, 8, "R", 2);
    }
    if (hits && shake < 5 && t < 60) {
      for (let j = 0; j < 9; j++) {
        const u = 10 - j - Math.round(shake / 2), v = 3 + j + shake;
        dot(u, v, "W");
        if (j > 1 && j < 7) dot(u + 1, v, "M");
      }
      const hit = 16 - hits * 3;
      dot(hit, 7, "Y", 1, 3);
      dot(hit - 1, 8, "Y", 3);
    }
    return canvas;
  };
})();
return bossbar_8bit;
},
function(){
const package_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", O: "#ca7026", T: "#ea9647",
    c: "#258ee8", d: "#64ceff", b: "#2a56ae"
  };
  const box = [
    "..IIIIIIIIII..",
    ".JjjjjjjjjjjJ.",
    "JjjjjjjjjjjjjJ",
    "JJJJJJJJJJJJJJ",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    "OTTTTTTTTTTTTO",
    ".JJJJJJJJJJJJ."
  ];
  const arrow = [
    ".....c...",
    ".....dc..",
    "dddddddc.",
    "ccccccccc",
    "bbbbbbbc.",
    ".....bc..",
    ".....b..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(x + i, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 40) % 72;
    const close = start => Math.min(1, Math.max(0, (k - start) / 12), Math.max(0, (72 - k) / 10));
    paint(box, 1, 3);
    for (const side of [0, 1]) {
      const angle = (1 - close(side ? 7 : 2)) * 1.07;
      const reach = Math.round(6 * Math.cos(angle));
      for (let i = 0; i <= reach; i++) {
        const x = side ? 14 - i : i + 1;
        const y = 6 - Math.round(i * Math.tan(angle));
        dot(x, y - 1, "I", 1, 2);
        if (i > 0) dot(x, Math.max(0, y - 2), "F");
        if (i === 0 && reach < 6) dot(x, 4, "I");
      }
    }
    const length = Math.round(11 * Math.max(0, Math.min(1, (k - 19) / 15, (64 - k) / 9)));
    for (let i = 0; i < length; i++) dot(7, 4 + i, i < 3 ? "Y" : "G", 2);
    if (k >= 34 && k < 56) paint(arrow, 4 + Math.min(0, Math.round((k - 40) / 3)), 7);
    return canvas;
  };
})();
return package_8bit;
}
]);
