window.pixelBatch("481-8bit",[
function(){
const mountaineer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", W: "#fffefd", C: "#daeaff", A: "#acbfe0",
    B: "#59587b", R: "#f43c49", P: "#ff8980", D: "#453049",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", t: "#ffdab3",
    T: "#ea9647", M: "#7e1933", H: "#733828", S: "#8893b6"
  };
  const ridge = [
    ".........WW",
    "......WWWC.",
    "......CWCC.",
    "....WWCCCA.",
    "...WWCCAA..",
    "..WWCCAAB..",
    "WWCCAAAB...",
    ".CAAABB...."
  ];
  const climber = [
    "...RRRR...",
    "..RRPPRR..",
    "..RRDDDDDD",
    ".RRDGYDDGY",
    "GRRDGOttGO",
    "GGRWtttttt",
    "GTMRWWWWR.",
    "GTRRRRMRR.",
    "GGMRRRMRM.",
    "GGGRRMMRR.",
    ".OOMMMDDD.",
    "...BBB....",
    "...BBB....",
    "...HTTT...",
    "...HHHH..."
  ];
  const knee = [
    ".BBBB.",
    "BBBDDD",
    "..HTTT"
  ];
  const axe = [
    ".....CCCC.",
    "......S.BB",
    ".....S...B",
    "....S.....",
    ".RRS......",
    "RRHH......",
    "..S......."
  ];
  const raised = [
    ".....CCCC.",
    "......S.BB",
    "......S..B",
    ".....S....",
    "....S.....",
    "RRHH......",
    "..S......."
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
    const k = (frame + 26) % 60;
    const climb = Math.max(0, Math.min(1, (k - 17) / 13, (52 - k) / 12));
    const stroke = Math.max(0, Math.min(1, (k - 8) / 5, (56 - k) / 10));
    const x = Math.round(climb);
    paint(ridge, 6, 9);
    paint(climber, x, 2 - Math.round(2 * climb));
    paint(knee, 6 + x, 12 - Math.round(3 * climb));
    const cut = Math.round(2 * stroke);
    paint(stroke < .5 ? raised : axe, 6 + x, 4 + cut);
    if (k >= 13 && k < 18) {
      dot(13, 9, "n", 3);
      dot(14, 8, "n", 1, 3);
    }
    return canvas;
  };
})();
return mountaineer_8bit;
},
function(){
const cannonfrog_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", G: "#ffbf2f", K: "#251728", N: "#237942",
    L: "#adec55", P: "#ff8980", I: "#ffdf9e", V: "#154336",
    O: "#ca7026", J: "#aa5128", H: "#733828", Y: "#fff28a",
    F: "#fff2ce", n: "#bcf4ff", d: "#64ceff", W: "#fffefd",
    c: "#258ee8"
  };
  const frog = [
    "..UUU..UUU..",
    ".UGGKUUGGKU.",
    ".UGGKUUGGGU.",
    ".NUULULUUNN.",
    "UUPPUUUUUNNN",
    "UUUNUUUUNNUU",
    "UNNNIIIIIIVV",
    "NNUNIIIIUIIN",
    "NULNNIINUNNN",
    "UUUNNNNVNNNN"
  ];
  const gun = [
    "..OGGGG.",
    "OGGGOGGK",
    "OOOJOOKK",
    "...HOOG."
  ];
  const small = [
    ".YY.",
    "YYFY",
    ".OO."
  ];
  const full = [
    "..YYY..",
    ".YFFFY.",
    "YFFFFYY",
    "YYFFYYY",
    ".OYYYO.",
    "..OOO.."
  ];
  const ball = [
    ".nd.",
    "nWdc",
    "dddc",
    ".cc."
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
    const k = (frame + 26) % 48;
    const charge = Math.max(0, Math.min(1, (k - 3) / 17, (25 - k) / 5));
    const recoil = Math.max(0, 1 - Math.abs(k - 26) / 7);
    const x = 1 - Math.round(recoil), y = 3 - Math.round(1.55 * Math.sin(recoil * Math.PI));
    paint(frog, x, y);
    if (charge > .52) paint(full, x + 3, y + 5);
    else paint(small, x + 5, y + 5);
    paint(gun, x + 5 - Math.round(.72 * recoil), y + 4);
    if (k >= 22 && k < 31) {
      const u = 12 + Math.round(.31 * (k - 25));
      const v = 7 - Math.round(Math.sin((k - 22) * Math.PI / 10));
      paint(ball, u, v);
    }
    return canvas;
  };
})();
return cannonfrog_8bit;
},
function(){
const hammerhead_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", S: "#8893b6", c: "#258ee8",
    A: "#acbfe0", B: "#59587b", D: "#453049", C: "#daeaff",
    K: "#251728"
  };
  const tail = [
    ".a....",
    ".ab...",
    ".aSS..",
    "..abS.",
    "..abcS",
    "...abc",
    "..aAcc",
    ".abba.",
    "aa...."
  ];
  const shark = [
    "...b........",
    "...bb.......",
    "...abb...aa.",
    ".SSSSSSbbb..",
    "SBBSSSSSSSa.",
    ".aBBAAAAASSa",
    ".SDCCCCCCA..",
    "SS..aaaa....",
    "S..........."
  ];
  const hammer = [
    ".......SS.",
    "......SKKS",
    ".....ASSCC",
    "....SSSCC.",
    "...SSACC..",
    "..SAACC...",
    ".SAACC....",
    "SKKAC.....",
    ".SSC......"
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
    tail.forEach((row, j) => {
      const x = Math.round(1 + .2 * (5 - j) * Math.sin(2 * a));
      paint([row], x, 2 + j);
    });
    paint(shark, 3, 4);
    hammer.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dx = Math.round(.15 * Math.sin(a) * (4 - j));
        dot(6 + i + dx, 5 + j + Math.round(.65 * Math.cos(a)), row[i]);
      }
    });
    return canvas;
  };
})();
return hammerhead_8bit;
},
function(){
const starcloak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", b: "#2a56ae", c: "#258ee8",
    a: "#202e63", g: "#7241b1", f: "#49266a", i: "#cbb7ff",
    G: "#ffbf2f", Y: "#fff28a"
  };
  const cloak = [
    ".........bbbb..",
    ".......bcbbbbb.",
    "......bccbbbbba",
    ".....bbbbaaagg.",
    ".....bcbcbbag..",
    "....bcbaabbgg..",
    "....ccaaabbgf..",
    "...bcaaaabgg...",
    "...baabbabgg...",
    "..bbaabbaagg...",
    "..babbbbaggfi..",
    ".bbabbbaaggffi.",
    ".bbbabbaggfffi.",
    "bbbbbbaagggffi.",
    ".GGbbbbG..fff..",
    "...GG.G........"
  ];
  const moon = [
    ".YY..",
    "YY..G",
    "YY.YG",
    ".GYYG",
    "..GG."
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

  const stars = [[4, 12], [6, 13], [8, 12], [9, 10], [10, 7]];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72, a = t * Math.PI / 36;
    const wave = y => Math.round(Math.sin(a - .38 * y) * (y / 14) ** 2);
    cloak.forEach((row, j) => paint([row], 1 + wave(j), j));
    paint(moon, 11, 0);
    stars.forEach(([x, y], i) => {
      const age = (t + 72 - 9 * i) % 72;
      const u = x + wave(y);
      dot(u, y, age < 13 ? "W" : "A");
      if (age > 2 && age < 10) {
        dot(u - 1, y, "W", 3);
        dot(u, y - 1, "W", 1, 3);
      }
    });
    return canvas;
  };
})();
return starcloak_8bit;
},
function(){
const custardtart_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", M: "#7e1933", R: "#f43c49", I: "#ffdf9e",
    P: "#ff8980", T: "#ea9647", F: "#fff2ce", Y: "#fff28a", O: "#ca7026",
    J: "#aa5128", H: "#733828", C: "#daeaff"
  };
  const tart = [
    ".....MRRRM......",
    "...RRIPRRIIRR...",
    ".TRPRRIRRIRRPRT.",
    ".TRRIIFFFFIIRRT.",
    "OIIIFFFFFFFFIIIO",
    "OIRRPFFFFFFPRRIO",
    "OTRRRIRPPRIRRRTO",
    ".OTMIRRYYRRIMTO.",
    ".JOTTRRRRRRTTOJ.",
    "..JOOOTTTTOOOJ..",
    "...HJHJOOJHJH...",
    "......HHHH......"
  ];
  const cream = [
    "....W..",
    "...WW..",
    "..WWWC.",
    ".WWCWW.",
    ".WCWWWC",
    "CWWWCWW",
    ".WCCWW."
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
    const k = (frame + 31) % 60;
    paint(tart, 0, 4);
    const count = Math.round(cream.length * Math.min(1, k / 28, (60 - k) / 13));
    for (let j = cream.length - count; j < cream.length; j++) {
      const edge = count - cream.length + j;
      const x = edge === 0 ? Math.round(Math.cos(k * Math.PI / 6)) : 0;
      paint([cream[j]], 4 + x, j + 1);
    }
    if (k >= 29 && k < 39) {
      dot(4, 5, "W", 3);
      dot(5, 4, "W", 1, 3);
    }
    return canvas;
  };
})();
return custardtart_8bit;
},
function(){
const forklift_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", B: "#59587b", S: "#8893b6",
    K: "#251728", D: "#453049", T: "#ea9647", H: "#733828",
    O: "#ca7026", o: "#ff6b22", J: "#aa5128", I: "#ffdf9e"
  };
  const truck = [
    "........KD",
    ".BBBBBBBKD",
    ".DDDDDDDKS",
    ".D....D.KS",
    ".D.B..D.TT",
    ".D.B.DD.KS",
    ".D.BB.H.KS",
    ".D..BBHHOO",
    "TTTTTTToKS",
    "oooooooOKS",
    "ooDDooDDKS",
    "oDDDoDDDDK",
    "DBAD.DBAD.",
    ".DD...DD.."
  ];
  const crate = [
    "HHHHH",
    "HITTJ",
    "HTITJ",
    "HTTIJ",
    "JJJJJ"
  ];
  const tilted = [
    "...HH",
    "HHHTJ",
    "HITTJ",
    "HTIIJ",
    "HTTJ.",
    "JJJ.."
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
    const lift = (1 + Math.cos((frame % 48) * Math.PI / 24)) / 2;
    const y = 13 - Math.round(lift * 5);
    paint(truck, 0, 1);
    dot(9, y - 2, "A", 1, 3);
    if (lift > .82) {
      paint(tilted, 10, y - 6);
      dot(10, y, "C", 3);
      dot(13, y - 1, "C", 3);
      dot(10, y + 1, "B", 2);
      dot(12, y, "S", 3);
    } else {
      paint(crate, 10, y - 5);
      dot(10, y, "C", 6);
      dot(10, y + 1, "B", 5);
    }
    return canvas;
  };
})();
return forklift_8bit;
},
function(){
const iris_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", n: "#bcf4ff", W: "#fffefd", Q: "#0b5263",
    U: "#4db349", N: "#237942", L: "#adec55", V: "#154336",
    h: "#9c6cfa", i: "#cbb7ff", g: "#7241b1", b: "#2a56ae",
    Y: "#fff28a", G: "#ffbf2f", f: "#49266a"
  };
  const leaves = [
    "....U..........N",
    "...NU...N.....N.",
    "...NU..UN....LU.",
    "...NU..UN....UN.",
    "N..NU..UN...UN..",
    ".N.NU..UN..LUN.N",
    ".NUNUU.UN.UNN.U.",
    "..NLUU.UN.UN.UN.",
    "...NLUNUNUNNUN..",
    "....NULNUNUUN...",
    ".....NNVUNNN....",
    ".......VV......."
  ];
  const standards = [
    ".....hh.....",
    "....hihg....",
    ".hh.ihhg.gh.",
    "ghihhhhghihg",
    ".gghhggghgg.",
    "...gggggg..."
  ];
  const west = [
    "...bbbhb",
    ".hhiYYYY",
    "hhbbbhhb",
    "bbabbba.",
    ".aab...."
  ];
  const east = [
    ".ggghgg..",
    "GGGGGihgg",
    ".ghgggghg",
    "..gggfggf",
    ".....ff.."
  ];
  const fall = [
    "...iY...",
    "..iWYhi.",
    ".iiWGGih",
    "hhihhghh",
    "ghhhgggg",
    ".ggag.g."
  ];
  const bud = [
    "..bbb",
    ".bihh",
    "bhhhh",
    "bhhiY",
    ".abbh"
  ];
  const budR = [
    ".gg..",
    "hihg.",
    "hhihg",
    "Gihhg",
    "gggg."
  ];
  const budF = [
    ".hhg.",
    "hWYih",
    "hiGih",
    ".ghgg",
    "..gg."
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
    const k = (frame + 33) % 72;
    const open = delay => Math.max(0, Math.min(1, (k - delay) / 9, (72 - k) / 12));
    const left = open(3), right = open(11), front = open(19);
    paint(leaves, 0, 4);
    paint(standards, 2, 0);
    paint(left < .5 ? bud : west, left < .5 ? 3 : 0, 1 + Math.round(left * 3));
    paint(right < .5 ? budR : east, right < .5 ? 8 : 7, 1 + Math.round(right * 3));
    paint(front < .5 ? budF : fall, front < .5 ? 6 : 4, 3 + Math.round(front * 2));
    if (k >= 28 && k < 50) {
      const y = 10 + Math.round(Math.max(0, k - 40) ** 2 * .05);
      dot(6, y, "n", 1, 2);
      dot(5, y + 1, "Q");
      dot(6, y + 2, "a");
      if (k >= 33 && k < 39) {
        dot(5, y, "W", 3);
        if (k === 36) dot(6, y - 1, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return iris_8bit;
},
function(){
const flashlight_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", W: "#fffefd",
    B: "#59587b", K: "#251728", Y: "#fff28a", S: "#8893b6",
    A: "#acbfe0", G: "#ffbf2f", C: "#daeaff", D: "#453049",
    O: "#ca7026", F: "#fff2ce"
  };
  const torch = [
    ".........BBK.",
    ".......YYBKSA",
    ".GYYYYGYGBKAC",
    "BGDBDBDYYDKCW",
    "BGDKDKDGGDKCC",
    "DGDKDKDGGDKAA",
    "DGDKDKDGGDKAA",
    ".GGGGGGGGBKAS",
    ".......OOBKS.",
    ".........DD.."
  ];
  const lit = [
    ".Y",
    "YF",
    "FW",
    "FW",
    "FW",
    "YF",
    ".Y"
  ];
  const beam = [
    "...Y",
    ".YYY",
    "YFFY",
    "FFYY",
    "WWWF",
    "FFYY",
    "YFFY",
    ".YYY",
    "...Y"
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
    const k = (frame + 17) % 54;
    const slide = Math.max(0, Math.min(5, k - 5, 43 - k));
    const x = 3 + Math.round(slide * .4);
    paint(torch, 0, 4);
    dot(x, 4, "R", 3);
    dot(x, 4, "P");
    dot(x, 5, "E", 3);
    if (k >= 10 && k < 41) {
      paint(lit, 11, 5);
      const reach = Math.min(4, Math.ceil((k - 9) * .8), 41 - k);
      for (let j = 0; j < beam.length; j++) {
        for (let i = 0; i < reach; i++) dot(13 + i, 4 + j, beam[j][i]);
      }
      if (k < 18 || (k >= 25 && k <= 30)) {
        const [sx, sy] = k < 18 ? [13, 7] : [15, 10];
        dot(sx - 1, sy, "W", 3);
        dot(sx, sy - 1, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return flashlight_8bit;
},
function(){
const stonecup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", W: "#fffefd", S: "#8893b6", B: "#59587b",
    T: "#ea9647", K: "#251728", H: "#733828", I: "#ffdf9e",
    O: "#ca7026", J: "#aa5128", D: "#453049", C: "#daeaff",
    A: "#acbfe0"
  };
  const cup = [
    "..TTTTT..",
    ".TKKKKKH.",
    "IKKKKKKKH",
    "TKKKKKKKH",
    "OTIIIIITO",
    "OHHHHHHHO",
    "HTTGOGTOH",
    "HTGOTOOGH",
    ".OGTGGOJ.",
    ".TOGOGOJ.",
    ".HHHHHHH.",
    ".OTTTTOJ.",
    "..HHHHH.."
  ];
  const lean = [
    ".......ITT.",
    ".....TTKKKH",
    "...HTTKKKKH",
    ".TTGOTKKKKH",
    "TTTOGGOTTH.",
    "HOOGOOGOH..",
    "JOTGTTOH...",
    ".HOOJOH....",
    "..JJHH.....",
    "...H......."
  ];
  const side = [
    "...TTTTTT...",
    ".HOTHTTGITH.",
    "HTOOHGOTIKKH",
    "HOOGHTGTIKKH",
    "HOOGHTGTIKKH",
    ".HOJHOOGTHH.",
    "...JHHHHH..."
  ];
  const pour = [
    ".TTTH......",
    "TTOTTTH....",
    "JOOHOGTTH..",
    "HOOHGTGTTH.",
    ".JOTHOGHTI.",
    "...OOHHIKKK",
    "....JJOIKKK",
    "......HTKK.",
    "........H.."
  ];
  const black = [
    ".BBB.",
    "BBDDK",
    "BDDDK",
    ".KKK."
  ];
  const white = [
    ".CCC.",
    "CWWWA",
    "AWCCA",
    ".SAA."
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
    const k = (frame + 42) % 72;
    const tip = Math.max(0, Math.min(1, (k - 11) / 11, (42 - k) / 10));
    const shake = k < 12 ? Math.round(Math.sin(k * Math.PI / 3)) : 0;
    if (tip < .22) paint(cup, 1 + shake, 2 - shake);
    else if (tip < .57) paint(lean, 0, 2 - Math.round(3 * tip));
    else if (tip < .83) paint(side, 0, 4);
    else paint(pour, 0, 3);
    if (k >= 20 && k < 66) {
      const age = Math.min(1, (k - 20) / 14);
      const hop = Math.round(2 * Math.abs(Math.sin(age * 2 * Math.PI)) * (1 - age));
      const x = 11 - Math.round(4 * (1 - age));
      paint(black, x, 10 - hop);
      dot(x + 1 + Math.round((1 - age) * 2), 11 - hop, "S");
    }
    if (k >= 28 && k < 62) {
      const age = Math.min(1, (k - 28) / 10);
      paint(white, 7 - Math.round(2 * (1 - age)), 12 - Math.round(2 * (1 - age) + Math.sin(age * Math.PI)));
    }
    if (k >= 40 && k < 60) {
      for (const [x, y] of [[10, 9], [14, 8], [14, 14]]) {
        const radius = k >= 44 && k < 57 && y < 14 ? 1 : 0;
        dot(x - radius, y, "G", 1 + 2 * radius);
        dot(x, y - radius, "G", 1, 1 + 2 * radius);
      }
    }
    return canvas;
  };
})();
return stonecup_8bit;
},
function(){
const nodegraph_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#59587b", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    d: "#64ceff", n: "#bcf4ff", c: "#258ee8", b: "#2a56ae",
    L: "#adec55", U: "#4db349", F: "#fff2ce", N: "#237942",
    G: "#ffbf2f", T: "#ea9647", O: "#ca7026"
  };
  const parent = [
    "..ddddddd..",
    ".dnnnnnddc.",
    "cnWddddddcc",
    "ccccccccccc",
    ".ccccccccc.",
    "..bbbbbbb.."
  ];
  const left = [
    ".LLLLL.",
    "ULFLLUU",
    "UUUUUUU",
    "UUUUUUU",
    ".NNNNN."
  ];
  const right = [
    ".GGGGG.",
    "TGFGGTT",
    "TTTTTTT",
    "TTTTTTT",
    ".OOOOO."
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
    const k = (frame + 36) % 60;
    const reach = Math.max(0, Math.min(27, k * 2, (60 - k) * 5));
    const end = Math.round(Math.max(0, Math.min(15, reach - 8)) * 4 / 15);
    dot(7, 5, "B", 1, 1 + Math.round(Math.min(reach, 8) / 4));
    if (reach > 8) {
      dot(7 - end, 7, "B", 2 * end + 1);
      dot(6, 7, "A", 3);
      dot(7, 6, "C", 1, 3);
      dot(7, 7, "W");
    }
    if (reach > 23) {
      const h = Math.ceil((reach - 23) / 2);
      dot(3, 8, "B", 1, h);
      dot(11, 8, "B", 1, h);
    }
    paint(parent, 2, 0);
    function reveal(box, x, start, end) {
      const count = Math.min(5, Math.ceil(.75 * (k - start)), end - k);
      for (let i = 0; i < count; i++) {
        paint([box[count === 1 ? 0 : Math.round(i * 4 / (count - 1))]], x, 10 + i);
      }
      if (k >= start + 7 && k < start + 12) {
        dot(x + 1, 11, "W", 3);
        dot(x + 2, 10, "W", 1, 3);
      }
    }
    reveal(left, 0, 13, 54);
    reveal(right, 8, 21, 49);
    return canvas;
  };
})();
return nodegraph_8bit;
}
]);
