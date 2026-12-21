window.pixelBatch("911-8bit",[
function(){
const swallow_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#161e49", T: "#ea9647", b: "#29469b", K: "#251728",
    G: "#ffbf2f", R: "#d64322", W: "#fffefd"
  };
  const body = [
    "a..........aaa...",
    ".aaaa.....aaaTa..",
    "...aaabaaaaaKaaGG",
    ".....aaaaaaRRRa..",
    "....aaWWWWWRRR...",
    "..aa...WWWWW.....",
    ".a...............",
    "a................"
  ];
  const far = [
    "..a......",
    "..aa.....",
    "...aa....",
    "...aa....",
    "....aa...",
    "....aaa..",
    ".....aaa.",
    ".....aaaa"
  ];
  const up = [
    "a.........",
    "aa........",
    ".abbb.....",
    "..abbbb...",
    "...abbbba.",
    "....aabbbb",
    "......aaaa"
  ];
  const mid = [
    "...aa.....",
    "....abbba.",
    ".....abbba",
    "......aaaa"
  ];
  const low = [
    "......abba",
    "....aabbb.",
    "..aabbb...",
    ".aaa......"
  ];
  const down = [
    "......aaa.",
    ".....aabbb",
    "....aabbb.",
    "....abbb..",
    "...abb....",
    "..aa......",
    "..a......."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    const flutter = t < 18 ? Math.cos(t * Math.PI / 3) : 1;
    const y = Math.round(.75 * Math.sin(t * Math.PI / 15));
    stretch(far, 7, 7, 1, .76 + flutter * .24, 10, 8 + y);
    paint(body, 0, 6 + y);
    if (flutter > 0) paint(flutter > .75 ? up : mid, 1, (flutter > .75 ? 2 : 4) + y);
    else paint(flutter < -.75 ? down : low, 1, 9 + y);
    return canvas;
  };
})();
return swallow_8bit;
},
function(){
const eagle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#623329", C: "#daeaff", G: "#ffbf2f", K: "#251728",
    J: "#904c2d", j: "#381d22", W: "#fffefd", T: "#ef9714",
    D: "#453049"
  };
  const body = [
    ".....HHHHH..",
    "....HHHHHHH.",
    "...HHHHHHHHH",
    "..HHHHHHHHHH",
    "..HHHHHHHHHH",
    ".HHHHHHHHHHH",
    ".HHHHHHHHHH.",
    ".CCCHHHHHH..",
    "CCCCCGG.GG..",
    "CC.GGGG.GGGG",
    "...K.KK.K.KK",
    "...K..K...K."
  ];
  const wing = [
    "....JJJJ.",
    "...JJJJJH",
    "..JJJHHHH",
    ".HHHHHHHH",
    ".HHHHHjH.",
    ".HHHjjH..",
    ".HjjjH...",
    "jjj.j....",
    "j........"
  ];
  const head = [
    ".......WWWWW.....",
    ".....WWWWWWWW....",
    "....WWWWWWWWWW...",
    "...WWWWWWWWWWW...",
    "..WWWWWWWWWWGGGG.",
    "..WWWWWWWWWGGGGGG",
    ".WWWWWWWWWWTTT.GG",
    "CWWWCWWCWWC.....G",
    "..CC.CC..C......."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const tense = pulse(t, 8, 16, 24, 38);
    paint(body, 0, 5);
    paint(wing, 1 - Math.round(.6 * tense), 5 - Math.round(1.25 * tense));
    paint(head, 0, 0);
    if (tense > .74) paint(["DDD", "..D"], 9, 3);
    else paint(["DD..", ".GKD", "..G."], 8, 2);
    return canvas;
  };
})();
return eagle_8bit;
},
function(){
const penguin_plain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ee7422", D: "#28253e", W: "#fffefd", K: "#19172b",
    G: "#ffb624", P: "#ffb29e", C: "#daeaf4", B: "#3e4364"
  };
  const feet = [
    ".OOO..OOO..",
    "OOOOO.OOOOO"
  ];
  const torso = [
    "...DDDDD.....",
    "..DDDDDDD....",
    ".DDDDWWDDD...",
    ".DDDWWWWWW...",
    ".DDWWWWKWGGG.",
    ".DDWWWWKWGGGG",
    ".DDWWPWWWWG..",
    "DDDWWWWWWW...",
    "DDDWWWWWWWW..",
    "DDDWWWWWWWW..",
    "DDDWWWWWWWW..",
    "DDDWWWWWWWW..",
    ".DDWWWWWWWW..",
    ".DDDWWWWWW...",
    "..DDDCCCC...."
  ];
  const far = [
    "DD..",
    ".DD.",
    ".DDD",
    "..DD",
    "..DD",
    "...D"
  ];
  const spread = [
    "DD...",
    ".DDD.",
    "..DDD",
    "...DD",
    "....D"
  ];
  const near = [
    "..BB",
    ".BBB",
    ".BBD",
    "DBD.",
    "DD..",
    "DD..",
    "D..."
  ];
  const open = [
    "....BB",
    "..BBBB",
    ".BBBD.",
    "DBDD..",
    "DD....",
    "D....."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const x = Math.sin(t * Math.PI / 24);
    const flap = pulse(t, 5, 13, 16, 25) + pulse(t, 25, 31, 32, 40);
    const dx = Math.round(.8 * x);
    paint(feet, 3, 15);
    paint(flap > .55 ? spread : far, 11 + dx, 7);
    bend(torso, 3, 0, j => x * (14 - j) / 11);
    if (flap > .55) paint(open, 1 + dx, 7);
    else paint(near, 2 + dx - Math.round(flap), 7);
    return canvas;
  };
})();
return penguin_plain_8bit;
},
function(){
const dolphin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#3e547d", S: "#528dcc", A: "#85c8ed", K: "#251728",
    W: "#fffefd", C: "#cceeff"
  };
  const body = [
    "..BB...........",
    "...BBB.........",
    "....BSSSSS.....",
    "...SSSAAAASS...",
    "..SSASSSSSSSS..",
    ".SSSSSSSSKSSS..",
    ".SSSSSSSSSSSSSS",
    "BSSSWWWWWWWWBB.",
    "BSWWWWWWWWW....",
    "BSCCCCC........"
  ];
  const fluke = [
    "....B.",
    "..SS..",
    "BBBBB.",
    "BB..BB",
    ".....B"
  ];
  const tipUp = [
    "B.....",
    "BB....",
    ".BS...",
    "..BB..",
    "...BBB"
  ];
  const tipDown = [
    "....B.",
    "..BB..",
    "..SS..",
    ".BBBB.",
    "BB..BB",
    "B....B"
  ];
  const fin = [
    "..BB",
    "..BB",
    ".BB.",
    "BB.."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const y = Math.round(.75 * Math.sin(a));
    const beat = Math.sin(a - .58);
    if (beat > .45) paint(tipUp, 0, 10 + y);
    else if (beat < -.45) paint(tipDown, 0, 11 + y);
    else paint(fluke, 0, 11 + y);
    paint(body, 2, 3 + y);
    turn(fin, 3, 0, .14 * Math.sin(a + .6), 10, 10 + y);
    return canvas;
  };
})();
return dolphin_8bit;
},
function(){
const goldfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#ff9845a0", s: "#ffb060da", o: "#f9601c", R: "#fb3c20",
    T: "#ff9b1f", G: "#ffbf2f", F: "#fff2ce", M: "#84162d",
    K: "#251728", E: "#ca2024", I: "#ffda94", P: "#ff8980",
    p: "#ff90b5"
  };
  const tail = [
    "ZZs.....",
    ".Zoos...",
    ".ZZoos..",
    "..Zooos.",
    "...Zooos",
    "...ooooo",
    "..Zooos.",
    ".ZZoos..",
    ".Zoos...",
    "ZZs....."
  ];
  const fish = [
    ".....R......",
    "..RRRRR.....",
    "..RRRRRRR...",
    ".RRRTTTRRR..",
    ".RRTGTGFFFR.",
    "RRGTTTFFMKF.",
    "RRRTGTFFKKF.",
    "RGRRRRRFFFRE",
    "RRRRRRRRRRR.",
    ".RRRRIIIIIR.",
    "..RRIIFII...",
    "..RR..R.....",
    "..R........."
  ];
  const fin = [
    "..TTT",
    ".TTT.",
    "TT..."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const a = t * Math.PI / 21;
    const y = Math.round(.68 * Math.cos(a));
    stretch(tail, 6, 5, .92 + .13 * Math.sin(2 * a), 1 + .07 * Math.cos(2 * a), 6, 8 + y);
    paint(fish, 4, 2 + y);
    turn(fin, 4, 0, .21 * Math.sin(3 * a), 10, 9 + y);
    if (t % 14 >= 5 && t % 14 < 9) paint(["PP", "M.", "PP"], 15, 8 + y);
    else paint(["pp", "ER"], 15, 8 + y);
    return canvas;
  };
})();
return goldfish_8bit;
},
function(){
const octopus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#bd1530", R: "#ef3543", I: "#ffdf9e", P: "#ff8187",
    K: "#251728", p: "#ffb198", M: "#731634"
  };
  const rear = [
    ".....EEEEEEE.....",
    "...EEEEEEEEEEE...",
    "..EEEEEE.EEEEEE..",
    "..E...EE.EE...E..",
    ".EE....E.E....EE.",
    "EE....EE.EE....EE"
  ];
  const left = [
    "....RRR",
    ".RR.RR.",
    "R.I.RR.",
    "R..RR..",
    ".RIR..."
  ];
  const curl = [
    ".RR....",
    "R.I..RR",
    "R...RR.",
    ".RRRR..",
    "..II..."
  ];
  const loose = [
    "....RR",
    "....RR",
    ".RR.RR",
    "R.I.RR",
    "R..RR.",
    ".RIR.."
  ];
  const right = [
    "RR.....",
    ".RR..RR",
    ".RR.I.R",
    "..RR..R",
    "...RIR."
  ];
  const roll = [
    "RR...RR",
    ".RR.I.R",
    ".RR...R",
    "..RR.RR",
    "...RI.."
  ];
  const low = [
    "RR.....",
    ".RR....",
    ".RR..RR",
    "..RR.IR",
    "...RR.R",
    "....RI."
  ];
  const front = [
    "...RRRRRRR..",
    "..RRR...RRR.",
    "..RR.....RR.",
    "..RR.....RR.",
    ".RR.......RR",
    ".IR.......RI"
  ];
  const head = [
    "...RRRRR...",
    ".RRRRRRRRR.",
    ".RPPRRRRRR.",
    "RPRRRRRRRRR",
    "RRRRRRRRRRR",
    "RRRRKRRRRKR",
    "RRRRKRRRRKR",
    ".RRpRRRPPPP",
    ".RRRRRPPRMM",
    "..ERRRRPPPP",
    "....EEE...."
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


  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(.7 * Math.sin(a));
    const l = Math.round(Math.sin(a)), r = Math.round(Math.sin(a - .6));
    paint(rear, 0, 11 - Math.max(0, y));
    paint([loose, left, curl][l + 1], 0, 8 + y - l);
    paint([roll, right, low][r + 1], 10, 9 + y);
    bend(front, 2, 10 + Math.max(0, y), j => .19 * (5 - j) * Math.sin(2 * a));
    paint(head, 3, 1 + y);
    return canvas;
  };
})();
return octopus_8bit;
},
function(){
const butterfly_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", W: "#fffefd", o: "#ff6712",
    T: "#ff9815"
  };
  const far = [
    ".KKKK.",
    ".KKOWK",
    "KOOOOK",
    "KOOKOK",
    "KOKOK.",
    "KOKK..",
    "KKK...",
    "KK...."
  ];
  const body = [
    ".............K.",
    "............K..",
    "............K.K",
    "..........KKKK.",
    "........KKWK...",
    ".......KKKK....",
    "......KKK......",
    ".....KKK.K.....",
    "....KK..K.K....",
    "...KK...K......",
    "..KK...........",
    ".KK............"
  ];
  const lower = [
    "....KKKKK.",
    "..KKooooK.",
    ".KWoooKooK",
    "KKooKooKK.",
    "KWoKooKK..",
    ".KKWWKK...",
    "..KKKK...."
  ];
  const folded = [
    "...KKKK.",
    "..KooooK",
    ".KWooKoK",
    "KKooKoK.",
    "KWoKKK..",
    ".KKK...."
  ];
  const upper = [
    ".KKKKK.....",
    "KKWKKWKK...",
    "KKKTTTTKK..",
    "KWoKTTTTKK.",
    ".KooKKKKTK.",
    ".KWooKTTTKK",
    "..KKooKTTTK",
    "...KWKKKooK",
    "....KKWKKKK",
    "......KKKK."
  ];
  const closed = [
    ".KKKK..",
    "KKWKWK.",
    "KKTTTK.",
    "KWKTTKK",
    ".KoKKTK",
    ".KWoKTK",
    ".KKoKTK",
    "..KWKoK",
    "...KKKK",
    "....KKK"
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const wing = .5 - .5 * Math.cos(t * Math.PI / 9);
    const y = 1 + Math.round(.7 * Math.sin(t * Math.PI / 18));
    stretch(far, 1, 7, 1 - .12 * wing, 1 - .23 * wing, 8, 8 + y);
    if (wing > .7) paint(folded, 2, 9 + y);
    else stretch(lower, 9, 0, 1 - .31 * wing, 1 - .24 * wing, 10, 9 + y);
    paint(body, 2, 3 + y);
    if (wing > .7) paint(closed, 4, y);
    else stretch(upper, 10, 8, 1 - .36 * wing, 1 + .07 * wing, 10, 9 + y);
    return canvas;
  };
})();
return butterfly_8bit;
},
function(){
const bee_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#cdf4ffd9", A: "#87cff4ca", D: "#302033", G: "#ffba12",
    K: "#251728", P: "#ff8980", W: "#fffefd"
  };
  const far = [
    "..CCC.",
    ".ACCCA",
    ".CCCCA",
    "CCCCA.",
    "CCCA..",
    "AAA..."
  ];
  const limbs = [
    "........DD..DD",
    ".........D..D.",
    "..........D.D.",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..............",
    "..D..D...D.D..",
    ".D..D...D...D.",
    "DD..DD..DD..DD"
  ];
  const bee = [
    "..........GGGGG..",
    ".....GGDGGGGGGGG.",
    "...DGGDDGGGGGGGGG",
    "..DDGGDDGGGGKGGKG",
    "KDDDGGDDGGGGKGGKG",
    "...DGGDDGGGPGGDGG",
    "....GGDDGGGGGGGG.",
    "......DGG.GGGGG.."
  ];
  const wing = [
    ".CCC....",
    "CCCCCC..",
    "CWWCCCC.",
    "ACCCCCCC",
    ".AACCCCC",
    "...AAAAA"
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const buzz = .5 - .5 * Math.cos(t * Math.PI / 2);
    const y = Math.round(.7 * Math.sin(t * Math.PI / 9));
    stretch(far, 2, 5, 1, 1 - .48 * buzz, 8, 6 + y);
    paint(limbs, 2, 3 + y);
    dot(9, 5 + y, "G");
    paint(bee, 0, 5 + y);
    stretch(wing, 7, 5, 1 + .15 * buzz, 1 - .6 * buzz, 8, 7 + y);
    return canvas;
  };
})();
return bee_8bit;
},
function(){
const ant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#47303d", H: "#624045", B: "#926260", K: "#211526",
    O: "#dc8762", W: "#fffefd"
  };
  const abdomen = [
    "..DDDD..",
    ".DHBBHD.",
    "DHHHDDD.",
    "DDDDDDDD",
    ".DDDDD..",
    "..DDD..."
  ];
  const chest = [
    ".HHH.",
    "DDDDD",
    ".DDD."
  ];
  const head = [
    "..DDD..",
    ".HHDDD.",
    "DHHDDDD",
    "DDDDDKD",
    "DDOBWKD",
    ".DDDDDK",
    "..DDDK."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const phase = t * Math.PI / 8;
    const lift = Math.round(.65 * Math.cos(phase * 2));
    function leg(hip, knee, toe, step, far) {
      const x = toe + Math.round(.95 * Math.cos(step));
      const y = (far ? 14 : 16) - Math.round(1.35 * Math.max(0, Math.sin(step)));
      const k = knee + Math.round(.52 * Math.cos(step));
      const c = far ? "K" : "H";
      line(hip, 9 + lift, k, y - 4, c);
      line(k, y - 4, x, y, c);
      dot(x, y, far ? "K" : "D", 2);
    }
    leg(8, 5, 4, phase + Math.PI, true);
    leg(9, 10, 9, phase, true);
    leg(10, 13, 14, phase + Math.PI, true);
    paint(abdomen, 0, 5 - lift);
    dot(6, 8, "D", 3);
    paint(chest, 6, 7 + lift);
    const near = Math.round(Math.sin(phase)), far = Math.round(Math.sin(phase + .8));
    line(12, 5 + lift, 9 + near, 1 + lift, "D");
    line(14, 5 + lift, 15 + far, 2 + lift, "D");
    dot(8 + near, 1 + lift, "D", 2);
    paint(head, 10, 4 + lift);
    leg(8, 2, 1, phase, false);
    leg(8, 7, 7, phase + Math.PI, false);
    leg(10, 11, 12, phase, false);
    return canvas;
  };
})();
return ant_8bit;
},
function(){
const snail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffda87", K: "#251728", T: "#eda24b", O: "#c86a31",
    H: "#672732", J: "#9c4826", F: "#fff0c0", P: "#fa967b"
  };
  const eye = [
    ".I.",
    "IKK",
    "IKK"
  ];
  const shell = [
    "...TTTTT...",
    "..TTIIIOO..",
    ".TTOHHHHOO.",
    ".TOHHOOOHO.",
    "OOHOOTTOOHO",
    "OOHOTTHHOHO",
    "OOHOOOHOOHO",
    ".OOHHHOOHO.",
    ".OOOOOOHH..",
    "..JHHHHJ...",
    "...JJJJ...."
  ];
  const foot = [
    "............III.",
    "...........IIIII",
    "..........IIFIII",
    ".........IIIPII.",
    "........IIIIII..",
    "...IIIIIIIIIII..",
    ".IIIIIIIIIIIIII.",
    "TTTTTTTTTTTTTTTT"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const near = Math.round(2 * pulse(t, 6, 13, 15, 24));
    const far = Math.round(1.5 * pulse(t, 12, 18, 21, 30));
    line(14, 9, 15, 3 + far, "I");
    line(12, 9, 12, 4 + near, "I");
    paint(eye, 14, 1 + far);
    paint(eye, 11, 2 + near);
    paint(foot, 0, 7);
    dot(11, 6, "I", 1, 2);
    for (let x = 0; x < 16; x++) {
      if (Math.sin(x * .67 + 2 * phase) > .2) dot(x, 15, "T");
    }
    paint(shell, 0, 2);
    return canvas;
  };
})();
return snail_8bit;
}
]);
