window.pixelBatch("571-8bit",[
function(){
const archivist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    H: "#733828", t: "#ffdab3", D: "#453049", K: "#251728",
    P: "#ff8980", X: "#3bd7bf", Z: "#10959a", G: "#ffbf2f",
    I: "#ffdf9e", Q: "#0b5263", R: "#f43c49", E: "#bf1c39",
    F: "#fff2ce", M: "#7e1933", s: "#f39964"
  };
  const reader = [
    "...JJJJJ...",
    "..JOTOOJJ..",
    ".JJOJJJJJJ.",
    ".HJttDDtDD.",
    ".OOtDWWDWWD",
    ".HHtDWKDWKD",
    ".OOtPDDtDD.",
    ".HH.ttttt..",
    ".OO.XXWWX..",
    ".PP.XXZZZ..",
    ".OOXXXZZZ..",
    "..HXXZZZZ..",
    "..XXZZZZZZ.",
    ".ZZZZZZZZZZ",
    ".ZZZZZZZZZZ",
    "..HHH..HHH.",
    "..JJJ..JJJ."
  ];
  const books = [
    "...GGGGGGGG",
    "XX.GIIIIIII",
    "XXttHHHHHHH",
    ".QtttIIIIII",
    "..QQQQQQQQQ"
  ];
  const top = [
    "REEEEEE",
    "RGFFFFF",
    "MEEEEEE"
  ];
  const fingers = [
    ".t",
    "tt",
    "ss"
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
    const k = (frame + 14) % 60;
    const slide = Math.max(0, Math.min(1, (k - 6) / 19, (39 - k) / 7));
    const x = Math.round(2 * slide);
    paint(reader, 0, 0);
    paint(books, 3, 10);
    top.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(6 + x + i, 8 + j + Math.round(.2 * (i - 4) * slide), row[i]);
      }
    });
    paint(fingers, 13 + x, 9 - Math.round(slide));
    if (k >= 34 && k < 41) {
      dot(3, 4, "W", 3);
      dot(4, 3, "W", 1, 3);
    }
    return canvas;
  };
})();
return archivist_8bit;
},
function(){
const rockettail_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", J: "#aa5128", C: "#daeaff",
    D: "#453049", H: "#733828", S: "#8893b6", O: "#ca7026",
    B: "#59587b", a: "#202e63", I: "#ffdf9e", K: "#251728",
    F: "#fff2ce", P: "#ff8980", T: "#ea9647", Y: "#fff28a",
    G: "#ffbf2f", c: "#258ee8", n: "#bcf4ff"
  };
  const raccoon = [
    ".......R....",
    "......RRR...",
    "....JCCCCCO.",
    "...HSCCCCCSH",
    "...HOBBBBBBJ",
    "...JOaaIIaaa",
    "...IIaKIFaWK",
    ".DDJJPFFFDDI",
    "TDJDJJIIYIFF",
    "TDJDJGYYYYGJ",
    ".DDHHJJGGGHH",
    "....HHGHHGH.",
    ".....HH....."
  ];
  const plume = [
    "..cc.",
    "ccnnc",
    ".cccc",
    "..ca."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 9) % 72;
    const flip = Math.max(0, Math.min(1, (k - 17) / 32));
    const angle = -Math.PI * (1 - Math.cos(flip * Math.PI));
    const y = 9 - Math.round(1.6 * Math.sin(flip * Math.PI) + .55 * Math.sin(t * Math.PI / 18));
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let v = 0; v < 17; v++) {
      for (let u = 0; u < 17; u++) {
        const x = Math.round(6 + (u - 9) * cos + (v - y) * sin);
        const h = Math.round(6 - (u - 9) * sin + (v - y) * cos);
        const ink = raccoon[h]?.[x];
        const fire = k < 27 || k >= 67 ? plume[h - 6]?.[x + 3] : null;
        dot(u, v, ink && ink !== "." ? ink : fire || ".");
      }
    }
    if (k >= 49 && k < 61) {
      dot(10, y + 3, "W", 3);
      dot(11, y + 2, "W", 1, 3);
    }
    return canvas;
  };
})();
return rockettail_8bit;
},
function(){
const clownfish_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", o: "#ff6b22", D: "#453049", W: "#fffefd",
    K: "#251728", P: "#ff8980", G: "#ffbf2f", T: "#ea9647",
    Y: "#fff28a"
  };
  const fish = [
    ".....OOO.....",
    "...ooDoWDo...",
    "..oDWDoWDoO..",
    ".DoDWDoWDooK.",
    "DWDWWDoWDooKo",
    "DWDWWDoWDooPo",
    ".DoDWDoWDooO.",
    "...oDDooDO...",
    ".....OO......"
  ];
  const tail = [
    ".O..",
    "OGo.",
    "OooO",
    "OGo.",
    ".O.."
  ];
  const fin = [
    ".TYT",
    "OOO."
  ];
  const stop = [
    "..T",
    ".OY",
    "OT.",
    "O.."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const brake = Math.max(0, Math.min(1, (t - 17) / 7, (39 - t) / 9));
    const x = Math.round(.72 * Math.sin(a - 1.25));
    const y = 4 + Math.round(.8 * Math.sin(a));
    const sweep = Math.sin(4 * a) * (1 - .86 * brake);
    tail.forEach((row, j) => {
      const u = Math.max(0, 1 + x + Math.round((2 - j) * sweep * .5));
      paint([row], u, y + 2 + j - Math.round(.75 * sweep));
    });
    paint(fish, 3 + x, y);
    paint(brake < .55 ? fin : stop, 8 + x, y + 5 + Math.round(brake));
    return canvas;
  };
})();
return clownfish_8bit;
},
function(){
const beadstaff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    M: "#7e1933", P: "#ff8980", W: "#fffefd", n: "#bcf4ff",
    i: "#cbb7ff", Y: "#fff28a", R: "#f43c49", h: "#9c6cfa",
    g: "#7241b1", G: "#ffbf2f", O: "#ca7026"
  };
  const purple = [
    ".i.",
    "ihh",
    ".gg"
  ];
  const parent = [
    ".GG.",
    "GYOG",
    ".GG."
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
    const shock = Math.max(0, Math.min(1, (k - 26) / 4, (49 - k) / 12));
    for (let i = -2; i <= 2; i++) {
      const a = i * (.29 + .38 * shock);
      for (let j = 0; j < 4; j++) {
        const x = 8 - Math.round(j * Math.sin(a));
        const y = 12 + Math.round(j * Math.cos(a));
        dot(x, y, i === 0 ? "P" : i % 2 ? "R" : "M");
      }
    }
    for (let j = 0; j < 36; j++) {
      const theta = j * Math.PI / 18;
      dot(Math.round(7.5 + 6 * Math.sin(theta)), 6 - Math.round(5 * Math.cos(theta)), "g");
    }
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      const x = Math.round(7.5 + 6 * Math.sin(a));
      const y = Math.round(6 - 5 * Math.cos(a));
      paint(purple, x - 1, y - 1);
    }
    paint(parent, 6, 10);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const age = k - j * 4;
        if (age < 0 || age > 8) continue;
        const a = j * Math.PI / 7;
        const x = Math.round(7.5 + side * 6 * Math.sin(a));
        const y = 6 - Math.round(5 * Math.cos(a));
        if (age < 6) {
          dot(x, y, "i");
          dot(x + 1, y - 1, "W");
          dot(x, y, "W");
          dot(x - 1, y + 1, "W");
        } else {
          dot(x - 1, y, "n", 3);
          dot(x, y - 1, "n", 1, 3);
        }
      }
    }
    if (shock > .35) {
      dot(6, 10, "W", 4);
      dot(8, 9, "W", 1, 3);
    }
    return canvas;
  };
})();
return beadstaff_8bit;
},
function(){
const cheesecake_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", Y: "#fff28a", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", O: "#ca7026", J: "#aa5128", H: "#733828",
    W: "#fffefd", C: "#daeaff", S: "#8893b6", A: "#acbfe0"
  };
  const cake = [
    ".....TTT.....",
    "...YYGGGG....",
    ".IYGGGGGGGT..",
    "IGGGGGGGGGGT.",
    "TIIYYYYYYYYT.",
    "TFFIIIIIIIII.",
    "IFFFFFFFFFF..",
    "OFFFFFFFFFI..",
    ".JIIIIIIIII..",
    "..JJOOOOOJ...",
    "....HHHH....."
  ];
  const lemon = [
    "..GGG..",
    ".GYFYG.",
    "GYFYFYG",
    "GFFWFFG",
    "GYFYFYG",
    ".GYFYG.",
    "..GGG.."
  ];
  const slice = [
    "YT..",
    "YYTT",
    "IFFF",
    "FFFI",
    "FIIO",
    "JO.."
  ];
  const fork = [
    "...C",
    "..CS",
    "..CS",
    ".SS.",
    "AAA.",
    "C.C.",
    "A.A."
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
    const k = (frame + 8) % 54;
    const fall = Math.max(0, Math.min(1, (k - 8) / 11, (48 - k) / 9));
    const take = Math.max(0, Math.min(1, (k - 22) / 10, (47 - k) / 9));
    paint(cake, 0, 5);
    lemon.forEach((row, j) => {
      const y = 7 - Math.round((6 - j) * (1 - .6 * fall));
      paint([row], 1 + Math.round(fall), y);
    });
    const x = 11 + Math.round(2 * take), y = 8 - Math.round(take);
    paint(slice, x, y);
    const cut = Math.max(0, Math.min(1, (k - 10) / 13, (53 - k) / 9));
    fork.forEach((row, j) => {
      const dx = Math.round((j - 6) * .23 * take);
      paint([row], x + dx, y - 8 + Math.round(cut * 3) + j);
    });
    return canvas;
  };
})();
return cheesecake_8bit;
},
function(){
const drawers_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", J: "#aa5128", O: "#ca7026", D: "#453049",
    H: "#733828", Y: "#fff28a", G: "#ffbf2f", p: "#ff90b5",
    W: "#fffefd", C: "#daeaff", K: "#251728", P: "#ff8980",
    A: "#acbfe0"
  };
  const dresser = [
    ".TTTTTTTTTTT.",
    "JOOOOOOOOOOOJ",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    "JDDDDDDDDDDDH",
    ".HHHHHHHHHHH.",
    ".HH.......HH."
  ];
  const drawer = [
    "JJJJOOOJJJJ",
    "JJJJYGGJJJJ",
    "JJJJJHJJJJJ"
  ];
  const mouse = [
    "..pp....",
    ".WppWW..",
    "WWCWWKW.",
    "CWWWWWWP",
    ".CCAAA.."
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
    const k = (frame + 45) % 72;
    paint(dresser, 0, 0);
    for (let i = 0; i < 3; i++) {
      const age = k - 16 * i;
      const hold = i === 2 ? 31 : 12;
      const slide = Math.max(0, Math.min(1, age / 5, (hold - age) / 5));
      paint(drawer, 1 + Math.round(slide), 2 + 4 * i + Math.round(2 * slide));
    }
    if (k >= 36 && k < 61) {
      const peek = Math.min(1, (k - 36) / 6, (61 - k) / 5);
      const x = 4 + Math.round(4 * peek);
      const y = 8 + Math.round(2 * (1 - peek));
      mouse.forEach((row, j) => {
        if (y + j < 12 || peek === 1) paint([row], x, y + j);
      });
    }
    return canvas;
  };
})();
return drawers_8bit;
},
function(){
const osmanthus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", T: "#ea9647", Y: "#fff28a", O: "#ca7026",
    N: "#237942", U: "#4db349", L: "#adec55", H: "#733828",
    V: "#154336", J: "#aa5128"
  };
  const branch = [
    ".....N..........",
    "....NUU......UN.",
    "....NULN..NULUN.",
    "....NULUNULUNN..",
    "U....NUNNUN.....",
    "NUU...NHN...NU..",
    ".NULU.NH..NUUUNN",
    ".NUUNNHHNULUNN..",
    "..NNNHNNNUUN....",
    ".NNNHHNVVN......",
    "...HHNUN........",
    "..HHNNUULUU.....",
    ".HJ..VNNNNNNU...",
    "HJ......NN......",
    "H..............."
  ];
  const bloom = [
    ".G.",
    "GYT",
    ".T."
  ];
  const side = [
    "G.T",
    ".Y.",
    "G.T"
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
    const k = (frame + 36) % 72;
    paint(branch, 0, 1);
    const spots = [[9,5],[6,6],[11,7],[4,8],[8,8],[9,11],[4,11]];
    spots.forEach(([x, y], i) => {
      const age = k - 4 * i;
      dot(x, y, "O");
      if (age > 1 && k < 69 - i * 2) paint(i % 2 ? side : bloom, x - 1, y - 1);
    });
    for (let i = 0; i < 2; i++) {
      const age = k - 25 - i * 8;
      if (age < 0 || age > 28) continue;
      const x = 5 + 4 * i + Math.round(1.2 * Math.sin(.26 * age));
      const y = 8 - Math.round(age * .28);
      dot(x, y, "Y");
      if (age >= 6) dot(x - 1, y + 2, "G");
    }
    return canvas;
  };
})();
return osmanthus_8bit;
},
function(){
const stapler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", S: "#8893b6", W: "#fffefd", B: "#59587b",
    A: "#acbfe0", C: "#daeaff", a: "#202e63", b: "#2a56ae",
    R: "#f43c49", P: "#ff8980", E: "#bf1c39", M: "#7e1933"
  };
  const base = [
    ".BBBB.........",
    ".BAAB.........",
    ".BBBB.........",
    ".DDBB..SSSSSS.",
    ".DDBBCCCCCCCCC",
    "abbbbbbbbbbbbb",
    ".aaaaaaaaaaaa."
  ];
  const paper = [
    "...WWWWWWW",
    ".WWWWWWWWW",
    "WWWWWWWWWW",
    ".CCCCCCCCC",
    "..SSSSSSSS"
  ];
  const arm = [
    "..RPPPPPRRRR..",
    ".RRRRRRRRRRRR.",
    "ERRRRRRRRRRRRR",
    ".ABMMMMMMMMMMM",
    ".SABAAAAAAAAS.",
    "..BB.........S"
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
    const k = (frame + 24) % 54;
    const press = Math.max(0, Math.min(1, (k - 15) / 6, (31 - k) / 7));
    const dx = Math.round(Math.max(0, 13 - k, k - 38) * .75);
    paint(base, 0, 7);
    if (k > 3 && k < 50) {
      paper.forEach((row, j) => {
        for (let i = 0; i < row.length && i + dx < 10; i++) dot(6 + i + dx, 7 + j, row[i]);
      });
      if (k > 21 && dx < 5) {
        dot(10 + dx, 9, "D", 2);
        dot(10 + dx, 10, "S", 2);
        dot(10 + dx, 8, "W", 2);
      }
    }
    arm.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const angle = -.45 + .5 * press;
        dot(i, 5 + j + Math.round((i - 2) * angle), row[i]);
      }
    });
    return canvas;
  };
})();
return stapler_8bit;
},
function(){
const fishingnet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Y: "#fff28a", c: "#258ee8", d: "#64ceff",
    S: "#8893b6", C: "#daeaff", b: "#2a56ae", I: "#ffdf9e",
    O: "#ca7026", H: "#733828", D: "#453049"
  };
  const net = [
    "....cccc....",
    "..ccd..dcc..",
    ".c..S.C...c.",
    ".c.C.S.C..c.",
    "b.S.C.S.C..c",
    "bC.S.C.S.C.c",
    "b.C.S.C.S.Cc",
    "b..C.S.C.S.c",
    ".b..C.S.C.c.",
    ".b....C..bc.",
    "..bb....bc..",
    "....bbbb...."
  ];
  const handle = [
    "......G",
    ".....IG",
    "....OO.",
    "...HO..",
    "..HO...",
    ".HO....",
    "HO.....",
    "H......"
  ];
  const wing = [
    ".YY.",
    "YGGG",
    ".GGO",
    "YYGG",
    ".GO."
  ];
  const fold = [
    ".Y",
    "GG",
    ".G",
    "YG",
    ".G"
  ];
  const small = [
    ".Y",
    "GG",
    "GO"
  ];
  const insect = [
    "..D",
    ".DD",
    "DD.",
    "D.."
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
    const k = (frame + 29) % 54;
    const caught = Math.max(0, Math.min(1, (k - 7) / 12, (50 - k) / 10));
    const flap = Math.sin(k * Math.PI / 3);
    const y = 2 - Math.round(1 - caught + .65 * flap);
    const x = 8 + Math.round(Math.sin(k * Math.PI / 9));
    const lift = Math.round(3 * (1 - caught));
    paint(handle.slice(Math.round(lift * .67)), 0, 8 + Math.round(lift * .67));
    net.forEach((row, j) => {
      const dx = Math.round((3 - j) * .12 * (1 - caught));
      paint([row], 4 + dx, j + lift);
    });
    paint(small, x + 2, y + Math.round(flap));
    paint(flap > .5 ? fold : wing, x - (flap > .5 ? 1 : 3), y);
    paint(insect, x, y + 1);
    if (k >= 19 && k < 37) {
      dot(12, 2, "G", 3);
      dot(13, 1, "G", 1, 3);
      dot(5, 8, "Y", 3);
      dot(6, 7, "Y", 1, 3);
    }
    return canvas;
  };
})();
return fishingnet_8bit;
},
function(){
const lockscreen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", D: "#453049", a: "#202e63", B: "#59587b",
    d: "#64ceff", n: "#bcf4ff", c: "#258ee8", b: "#2a56ae",
    A: "#acbfe0", G: "#ffbf2f", Y: "#fff28a", C: "#daeaff",
    O: "#ca7026"
  };
  const phone = [
    ".DDDDDDD.",
    "DaaBBBaaD",
    "DadnnncaD",
    "DanddWcaD",
    "DddWWccaD",
    "DdWcccbbD",
    "DdccbbbbD",
    "DcccbbbbD",
    "DccbbbbbD",
    "DcbbbbbbD",
    "DbbbbbbbD",
    "DbbbbbbbD",
    "DaaaaaaaD",
    "DBBBABBBD",
    ".DDDDDDD."
  ];
  const lock = [
    "..CCC..",
    ".C...C.",
    ".C...C.",
    "OGGGGGO",
    "GYGDGGG",
    "GGGDGGG",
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
    const k = (frame + 42) % 72;
    const turn = Math.max(0, Math.min(1, (k - 8) / 15, (66 - k) / 12));
    const angle = .25 * Math.PI * (1 + Math.cos(turn * Math.PI));
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = 4 + Math.round(x * c + y * s);
        const v = 7 + Math.round(y * c - x * s);
        const ink = phone[v]?.[u];
        if (ink) dot(8 + x, 8 + y, ink);
      }
    }
    if (k >= 20 && k < 54) {
      const a = -.13 * Math.max(0, 30 - k);
      // 回転中も矢印の弧が切れないよう、円周に沿って打つ。
      for (let i = 0; i <= 32; i++) {
        const b = a + Math.PI * (1 + 1.5 * i / 32);
        dot(12 + Math.round(4 * Math.cos(b)), 9 + Math.round(4 * Math.sin(b)), "G");
      }
      const x = 12 - Math.round(4 * Math.cos(a));
      const y = 9 - Math.round(4 * Math.sin(a));
      for (const side of [-1, 1]) {
        dot(x + side * Math.round(Math.cos(a)), y + side * Math.round(Math.sin(a)), "G");
      }
      dot(x - Math.round(Math.sin(a)), y + Math.round(Math.cos(a)), "Y");
    }
    if (k >= 28 && k < 52) {
      paint(lock, 10, 9 - Math.round(Math.max(0, 35 - k) * .26));
      if (k >= 36 && k <= 42) {
        dot(9, 12, "W", 3);
        dot(10, 11, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return lockscreen_8bit;
}
]);
