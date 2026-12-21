window.pixelBatch("421-8bit",[
function(){
const shepherd_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", N: "#237942", O: "#ca7026", J: "#aa5128",
    H: "#733828", t: "#ffdab3", V: "#154336", K: "#251728",
    P: "#ff8980", W: "#fffefd", C: "#daeaff", U: "#4db349",
    G: "#ffbf2f", T: "#ea9647"
  };
  const shepherd = [
    "....NNNN...",
    "..NNOOOOO..",
    ".NOOJOJOOO.",
    ".NOHHttttt.",
    "VNJttKtttK.",
    "VNHttPtttt.",
    "VVWWtttttW.",
    ".WWWWWWWWWW",
    ".WWCHWCCHW.",
    "..UUUHNHN..",
    "..UNNNGNNN.",
    "..HHHHGGHH.",
    ".VNNNNNNNNV",
    "..JJJ..JJJ.",
    "..HHH..HHHH"
  ];
  const crook = [
    "..TTT.",
    ".T...T",
    ".T.T.T",
    "..TT.T",
    ".....O",
    "....O.",
    "....O.",
    "....O.",
    "...ttt",
    "UUUUtT",
    "...O..",
    "...O..",
    "...O..",
    "...O..",
    "...O.."
  ];
  const whistle = [
    "....GG",
    "..ttYG",
    ".Wtt..",
    "UNW..."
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
    const lift = Math.min(1, Math.max(0, (t - 4) / 12), Math.max(0, (50 - t) / 10));
    paint(shepherd, 0, 1);
    crook.forEach((row, j) => {
      const dx = Math.round((8 - j) * (.1 - .24 * lift));
      paint([row], 10 + dx, 2 + j - Math.round(2 * lift));
    });
    paint(whistle, 4 + Math.round(lift), 9 - Math.round(2 * lift));
    for (const start of [18, 29]) {
      const age = t - start;
      if (age >= 0 && age < 8) {
        const x = 11 + Math.round(age / 4), y = 7 - Math.round(age / 3);
        dot(x, y, "Y");
        if (age < 4) dot(x, y - 1, "Y");
      }
    }
    return canvas;
  };
})();
return shepherd_8bit;
},
function(){
const shellknight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", S: "#8893b6", I: "#ffdf9e",
    K: "#251728", A: "#acbfe0", X: "#3bd7bf", G: "#ffbf2f",
    Z: "#10959a", P: "#ff8980", Q: "#0b5263"
  };
  const shell = [
    "....WOOOW....",
    "..OWWOOOWWO..",
    ".OWOOOOOOSS..",
    ".WOOIIIISSSS.",
    "WWOIOOOSKKKKS",
    "OOOIOIOAKKKKS",
    "OOOIIIOSKKKKK",
    ".OOOOOSAKKKKS",
    ".WOOOOSSKKKKS",
    "..WWOOOWSASS.",
    "....WOOWWS..."
  ];
  const face = [
    "..XXGG..",
    "XXGGKKK.",
    "XXXGGKG.",
    ".ZZPPQQO",
    "..QQQQ.."
  ];
  const tendrils = [
    "..ZXXZX.",
    ".ZX.X.ZX",
    "XZ..X..X",
    "X..XZ...",
    "...X...."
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
    const t = frame % 60, k = (t + 50) % 60;
    const hide = Math.min(1, Math.max(0, (k - 8) / 10), Math.max(0, (44 - k) / 16));
    paint(shell, 0, 1);
    const length = Math.round(5 * Math.max(0, 1 - 1.33 * hide));
    for (let j = 0; j < length; j++) {
      const dx = Math.round(j / length * Math.sin(t * Math.PI / 10 + j * .7));
      paint([tendrils[Math.floor(j * 5 / length)]], 8 + dx - Math.round(hide), 9 + j);
    }
    face.forEach((row, j) => {
      if (hide > .48 && (j === 0 || j > 2)) return;
      for (let i = 0; i < row.length; i++) {
        const x = 8 + i - Math.round(7 * hide);
        if (x >= 8) dot(x, 5 + j, row[i]);
      }
    });
    return canvas;
  };
})();
return shellknight_8bit;
},
function(){
const kiwi_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", R: "#f43c49", O: "#ca7026", H: "#733828",
    T: "#ea9647", J: "#aa5128", K: "#251728", I: "#ffdf9e",
    P: "#ff8980"
  };
  const feet = [
    "...OO..OO..",
    "...HH..HH..",
    "...HH..HH..",
    "..HTTT.HTTT"
  ];
  const kiwi = [
    ".......OOO.....",
    ".....OOOTOO....",
    "..OOOJOOKIO....",
    ".OOOOOOOPOII...",
    "OOJOJJJJJJ.II..",
    "OJJJJJJJJ...II.",
    "JJJJHHHH.....II",
    ".HHHHHH.......I",
    "..HHH.........."
  ];
  const dip = [
    "..OOOO........",
    ".OOOOOOOOO....",
    "OOOOOOOJOJO...",
    "JJJJJJJOOOKO..",
    "JJJHJJJJPOOI..",
    ".HHHHHHJJJ.II.",
    "..HHHHH.....I.",
    "............II",
    ".............I",
    ".............I"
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
    const t = frame % 60, k = (t + 12) % 60;
    const down = Math.max(0, Math.min(1, (k - 4) / 13, (31 - k) / 10));
    paint(feet, 0, 9);
    if (down < .6) {
      kiwi.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          dot(i, 2 + j + Math.round((i - 4) * down * .3), row[i]);
        }
      });
    } else paint(dip, 0, 2 + Math.round(down * .52));
    if (k < 45) {
      const up = Math.max(0, Math.min(1, (k - 21) / 11));
      const x = 11 + Math.round(up), y = 12 - Math.round(up * 3);
      dot(x, y + (Math.sin(t * Math.PI / 6) > 0 ? 1 : 0), "R", 2);
      dot(x + 1, y + 1, "p", 2);
      dot(x + 3, y, "R");
    }
    return canvas;
  };
})();
return kiwi_8bit;
},
function(){
const firearrow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    o: "#ff6b22", Y: "#fff28a", W: "#fffefd", C: "#daeaff",
    A: "#acbfe0", B: "#59587b", T: "#ea9647", G: "#ffbf2f",
    H: "#733828", R: "#f43c49"
  };
  const arrow = [
    "...............C",
    ".............CCW",
    "...........CCWWA",
    ".........AWWWAA.",
    "..........BWAA..",
    ".........TG.AA..",
    "........TH..A...",
    ".......TH.......",
    "...RR.TH........",
    "..RRGTHR........",
    ".RRGTHRR........",
    ".RGTHGR.........",
    "RGTHGGR.........",
    "RTHGRR..........",
    "THRR............",
    "H..............."
  ];
  const fire = [
    "..o...o",
    "..oo.oo",
    "o.oGoYo",
    "ooGGYY.",
    ".oGYYGo",
    ".oGGGo.",
    "..oo..."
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
    const t = frame % 48, k = (t + 10) % 48;
    if (k >= 19 && k < 40) {
      fire.forEach((row, j) => {
        const sway = Math.round((5 - j) * .18 * Math.sin(t * Math.PI / 3 + j * .6));
        paint([row], 8 + sway, j);
      });
    }
    paint(arrow, 0, 0);
    if (k < 29) {
      for (let i = 6; i >= 0; i--) {
        if (k < i) continue;
        const x = 2 + Math.round((k - i) * .44);
        dot(x, 15 - x, i < 3 ? "Y" : "o");
        if (!i) dot(x - 1, 15 - x, "W");
      }
    }
    if (k > 27 && k < 37) {
      dot(13, 2, "Y", 3);
      dot(14, 1, "Y", 1, 3);
    }
    return canvas;
  };
})();
return firearrow_8bit;
},
function(){
const melonpan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", O: "#ca7026", F: "#fff2ce",
    W: "#fffefd", J: "#aa5128", Y: "#fff28a", G: "#ffbf2f"
  };
  const bun = [
    ".....IIIIII.....",
    "...IFOFFFOTFI...",
    "..IFFFOFOFFFTI..",
    ".TFFWFFOFFWFFOI.",
    ".TOFFFOFOFFFOFI.",
    "OTIOFOFFFOFOFIIO",
    "OTIIOIIIIIOIIIIO",
    ".OTOIOIIIOIOITO.",
    ".OOIIIOIOIIIOOJ.",
    "..OTIIIOIIITOJ..",
    "...OOIOIOOOOJ...",
    ".....JJJJJJ....."
  ];
  const bite = [
    ".....IIIIY......",
    "...IFOFFYG......",
    "..IFFFOFOYY.....",
    ".TFFWFFOFFYG....",
    ".TOFFFOFOFFYY...",
    "OTIOFOFFFOFOFY..",
    "OTIIOIIIIIOIIYGG"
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
    const k = (frame + 6) % 60;
    const bitten = k > 16 && k < 54;
    bun.forEach((row, i) => paint([bitten && i < bite.length ? bite[i] : row], 0, i + 2));
    if (k > 16 && k < 35) {
      const age = k - 17;
      for (let i = 0; i < 4; i++) {
        const x = 10 + i + Math.round(age * .12);
        const y = 4 + i + Math.round(.027 * age * age - .21 * age);
        dot(x, y, i % 2 ? "T" : "I");
      }
    }
    return canvas;
  };
})();
return melonpan_8bit;
},
function(){
const snowplow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#fff28a", d: "#64ceff", W: "#fffefd", n: "#bcf4ff",
    G: "#ffbf2f", R: "#f43c49", B: "#59587b", Q: "#0b5263",
    c: "#258ee8", P: "#ff8980", K: "#251728", S: "#8893b6"
  };
  const machine = [
    "....GG..........",
    ".RRRRRRRR.BBBB..",
    ".RnnQnnR....BBB.",
    ".RddQddR....BB..",
    ".RddQddR....BB..",
    "RRRRRRRRR.ccccc.",
    "RRRPRRRRRcQQQQQc",
    "BBBBBBBBBcQQQQQc",
    ".KSSK.SSKcQQQQQc",
    ".KKKK.KKKcQQQQQc",
    "..........ccccc."
  ];
  const snow = [
    ".....nnnWWW.",
    "WWWWnnWWWWWW"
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
    const t = frame % 48, phase = t * Math.PI / 24;
    paint(machine, 0, 3);
    for (let i = 0; i < 4; i++) {
      const a = phase * 3 + i * Math.PI / 2;
      for (let r = 1; r <= 2; r++) {
        const x = 12 + Math.round(r * Math.cos(a)), y = 11 + Math.round(r * Math.sin(a));
        dot(x, y, r === 1 ? "d" : "n");
      }
    }
    dot(12, 11, "G");
    paint(snow, 3 + Math.round(Math.cos(phase * 4)), 14);
    dot(4 + Math.round(Math.sin(phase * 4)), 3, "Y");
    if (t % 12 < 3) dot(5, 2, "W");
    for (let i = 0; i < 7; i++) {
      const age = (t + 3 * i) % 16;
      const x = 10 - Math.round(age * .65);
      const y = 4 - Math.round(3.6 * Math.sin(Math.PI * age / 16)) + i % 2;
      dot(x, y, i % 2 ? "n" : "W");
    }
    return canvas;
  };
})();
return snowplow_8bit;
},
function(){
const anemone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc",
    M: "#7e1933", R: "#f43c49", E: "#bf1c39", P: "#ff8980",
    S: "#8893b6", A: "#acbfe0", Q: "#0b5263", B: "#59587b",
    o: "#ff6b22", W: "#fffefd", K: "#251728"
  };
  const rock = [
    "....MMMMMMM....",
    "...MMMMMMMMM...",
    "..MMMMMMMMMMM..",
    "...RREERRRRE...",
    "....RRRERRE....",
    "....RRPPRRE....",
    "....RPPRRRE....",
    "..SSRRPPRRRESA.",
    ".SSSSRRRRRAAAS.",
    "SSQSSBBBBBBBBBB",
    ".BBBBBB..BBBBB."
  ];
  const fish = [
    "...oWoo..",
    "RoWoWoWoK",
    ".oWoWoWoo",
    "R..oWoo.."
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
    const t = frame % 48, a = t * Math.PI / 24;
    const hide = (1 - Math.cos(a)) / 2;
    function wave(x, y, i) {
      for (let j = 5; j >= 0; j--) {
        const dx = Math.round((5 - j) * .28 * Math.sin(2 * a + .65 * i + .23 * j));
        dot(x + dx, y + j, j === 5 ? "m" : j === 0 ? "p" : "r");
        if (j === 0) dot(x + dx + 1, y, "u");
      }
    }
    paint(rock, 0, 5);
    for (let i = 0; i < 5; i++) wave(2 + 2 * i, i % 2, i);
    paint(fish, 7 - Math.round(4 * hide), 1 + Math.round(3 * hide));
    for (let i = 0; i < 6; i++) wave(2 + 2 * i, 4 + Math.round(Math.sin(i)), i + 2);
    return canvas;
  };
})();
return anemone_8bit;
},
function(){
const peppermill_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", S: "#8893b6", K: "#251728", j: "#482333",
    A: "#acbfe0", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", H: "#733828"
  };
  const mill = [
    "...AA....",
    "..OTTOO..",
    ".OTIITOO.",
    "OTTTTOOOJ",
    ".OOOOOOJ.",
    "..JOOOJ..",
    ".JHHHHHJ.",
    "...OOO...",
    "..OTOOJ..",
    "..OTOOJ..",
    ".JOOOOOJ.",
    "HHHHHHHHH"
  ];
  const knob = [
    ".I.",
    "OOO",
    ".H."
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
    const t = frame % 48, a = t * Math.PI / 24;
    paint(mill, 3, 2);
    const dx = Math.round(6 * Math.cos(a)), dy = Math.round(.65 * Math.sin(a));
    for (let i = 0; i <= 6; i++) {
      const x = 7 + Math.round(i * dx / 6), y = 1 + Math.round(i * dy / 6);
      dot(x, y, "C");
      dot(x, y + 1, "S");
    }
    paint(knob, 6 + dx, Math.max(0, dy));
    for (let i = 0; i < 5; i++) {
      const age = (t + i * 5) % 12;
      if (age < 7) dot(3 + 2 * i + Number(age % 3 === 2), 14 + Math.round(age / 6), i % 2 ? "j" : "K");
    }
    return canvas;
  };
})();
return peppermill_8bit;
},
function(){
const revive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", B: "#59587b", W: "#fffefd",
    Y: "#fff28a", G: "#ffbf2f", C: "#daeaff", R: "#f43c49",
    P: "#ff8980", E: "#bf1c39"
  };
  const halo = [
    ".YYYYY.",
    "G.....G",
    ".GGGGG."
  ];
  const wing = [
    "W.....",
    "WW....",
    "WWW...",
    ".WWWW.",
    "WWWWWW",
    ".CWWWW",
    "..CCWW",
    "...CCC"
  ];
  const heart = [
    ".RR...RR.",
    "RPRR.RRRR",
    "RWRRRRRRR",
    "RRRRRRRRR",
    ".ERRRRRE.",
    "..ERRRE..",
    "...ERE...",
    "....E...."
  ];
  const turn = [
    "....RR.",
    "..RRRPR",
    ".RRRWWR",
    "RRRRRR.",
    ".RRRRRR",
    ".ERRRRR",
    "..ERRR.",
    "..EE..."
  ];
  const rest = [
    "...RRR.",
    "..RPRRR",
    ".RWRRRR",
    "ERRRRR.",
    ".ERRRRR",
    "..RRRRR",
    "...RRR."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60, k = (t + 33) % 60;
    const rise = Math.max(0, Math.min(1, (k - 6) / 17, (56 - k) / 11));
    const dy = Math.round(4 * (1 - rise)), spread = Math.round(3 * (1 - rise));
    const flap = Math.round(Math.sin(t * Math.PI / 8) * rise);
    if (rise > .08) {
      wing.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const y = j + 3 + dy + (i < 3 ? flap : 0);
          dot(i + spread, y, row[i]);
          dot(16 - i - spread, y, row[i]);
        }
      });
    }
    const gray = { E: "B", R: "S", P: "A" };
    const part = rise < .25 ? rest : rise < .65 ? turn : heart;
    part.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ink = row[i];
        dot((part === heart ? 4 : 5) + i, 5 + dy + j, j < 8 * (1 - rise) ? gray[ink] || ink : ink);
      }
    });
    if (rise >= .7) {
      halo.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          dot(5 + i, 1 + dy + j + Math.round(.22 * (i - 3) * Math.cos(t * Math.PI / 15)), row[i]);
        }
      });
      if (k > 23 && k < 34) dot(6, 1, "W");
    }
    return canvas;
  };
})();
return revive_8bit;
},
function(){
const addressbook_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", Z: "#10959a", R: "#f43c49", C: "#daeaff",
    A: "#acbfe0", G: "#ffbf2f", c: "#258ee8", Q: "#0b5263",
    W: "#fffefd"
  };
  const book = [
    "..XXXXXXXXXX..",
    ".XZZZZZZZZZX..",
    ".XZZZZZZZZZXRR",
    "CCCZZZZZZZZXRR",
    ".AZZZZZZZZZX..",
    ".XZZZZZZZZZX..",
    "CCCZZZZZZZZXGG",
    ".AZZZZZZZZZXGG",
    ".XZZZZZZZZZX..",
    "CCCZZZZZZZZXcc",
    ".AZZZZZZZZZXcc",
    ".XZZZZZZZZZX..",
    "..QQQQQQQQQQ.."
  ];
  const card = [
    ".GGGGGG.",
    "GGGWWGGG",
    "GGGWWGGG",
    "GGGGGGGG",
    "GGWWWWGG",
    "GWWWWWWG",
    ".GGGGGG."
  ];
  const pocket = [
    "X......X",
    "ZXX..XXZ",
    "ZZZXXZZZ",
    "ZZZZZZZZ",
    "ZZZZZZZZ",
    "QQQQQQQQ"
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
    const k = (frame + 25) % 54;
    const u = Math.max(0, Math.min(1, (k - 4) / 14, (48 - k) / 16));
    paint(book, 0, 3);
    card.forEach((row, j) => {
      const x = 4 + Math.round((3.25 - .25 * (j - 3)) * u);
      paint([row], x, 7 + j - Math.round(7 * u));
    });
    paint(pocket, 4, 9);
    return canvas;
  };
})();
return addressbook_8bit;
}
]);
