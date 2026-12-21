window.pixelBatch("341-8bit",[
function(){
const sheriff_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", Y: "#fff28a", J: "#aa5128",
    O: "#ca7026", H: "#733828", G: "#ffbf2f", t: "#ffdab3",
    K: "#251728", R: "#f43c49", s: "#f39964", b: "#2a56ae",
    c: "#258ee8"
  };
  const sheriff = [
    "...JJJJJJ...",
    "..JTOOOOJJ..",
    "H.HHHHGHHH.H",
    ".OOOOOOOOOO.",
    "..HttHHtttt.",
    "..HHttKttKt.",
    "..RHstttttt.",
    ".RRROORGHb..",
    ".OOOOHGYGbb.",
    ".OttOHbGcc..",
    "..HHHHGGHH..",
    "..JJJJ..JJJ.",
    "..JTTJ..JTT.",
    "..HHHH..HHHH"
  ];
  const glove = [
    "...tt",
    ".OOtt",
    "HHHH."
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
    const k = (frame % 60 + 7) % 60;
    const spin = k * Math.PI / 10;
    const out = Math.max(0, Math.min(1, (k - 32) / 8, (59 - k) / 10));
    const cx = 6 + out * 8 + 0.7 * Math.cos(spin) * (1 - out);
    const cy = 1.4 + out * 5.6 + 0.22 * Math.sin(spin) * (1 - out);
    const rx = 5 - 3 * out, ry = 1.1 + 2.65 * out;
    const strand = a => [
      Math.round(cx + rx * Math.cos(a)),
      Math.round(cy + ry * Math.sin(a) + 0.7 * Math.sin(spin) * Math.cos(a) * (1 - out))
    ];
    for (let i = 0; i < 48; i++) {
      const [x, y] = strand(i * Math.PI / 24);
      dot(x, y, (i + k) % 6 < 3 ? "T" : "Y");
    }
    paint(sheriff, 0, 3);
    const hx = 11 + Math.round(out), hy = 9 + Math.round(0.8 * Math.sin(spin));
    const [x, y] = strand(Math.PI * out);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      dot(x + Math.round((hx - x) * u + Math.sin(Math.PI * u)), y + Math.round((hy - y) * u), "I");
    }
    paint(glove, hx - 2, hy - 1);
    return canvas;
  };
})();
return sheriff_8bit;
},
function(){
const frostmoth_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    W: "#fffefd", K: "#251728", Q: "#0b5263", P: "#ff8980",
    C: "#daeaff", X: "#3bd7bf", a: "#202e63"
  };
  const back = [
    ".....bbc",
    "...bcdn.",
    "c.......",
    "..bcdncb",
    ".bcdccb.",
    ".bbbb...",
    "bccc....",
    "bbbdd...",
    ".bbdWd..",
    "..bbbb.."
  ];
  const bug = [
    ".WW....WW",
    "...W..W..",
    "..ndddd..",
    ".ndddKWQ.",
    ".nnnPddC.",
    "XXCCCCC..",
    "XCCCCC...",
    "CCXXQ....",
    "CQQ......"
  ];
  const lower = [
    "...ccbbb",
    ".bbdddcc",
    "bcQnnQcc",
    "bdnWWndb",
    "bbdnncb.",
    "..bbb..."
  ];
  const upper = [
    "aa........",
    "abbaa.....",
    "abddbaa...",
    ".abQWQba..",
    ".abWWWnda.",
    "..bQWQdnnb",
    "...abddbbb",
    ".....aaa.."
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
    const flap = (1 - Math.cos(2 * a)) / 2;
    const y = 2 + Math.round(Math.sin(a) * 0.67);
    paint(back, 8 - Math.round(2 * flap), y - Math.round(flap));
    paint(bug, 7, y + 1);
    for (const wing of [lower, upper]) {
      const front = wing === upper;
      wing.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const dy = Math.round((i - 6) * 0.28 * flap);
          const dx = Math.round((front ? 6 - j : -j) * 0.33 * flap);
          dot((front ? 0 : 2) + i + dx, y + (front ? 0 : 7) + j + dy, row[i]);
        }
      });
    }
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 11) % 24;
      if (k >= 20) continue;
      const x = 2 + 3 * i + Math.round(Math.cos(k / 4) * 0.7);
      const v = 8 + y + Math.round(k * 0.23);
      dot(x, v, "n");
      if (k > 9 && k < 16) dot(x - 1, v, "n", 3);
    }
    return canvas;
  };
})();
return frostmoth_8bit;
},
function(){
const boar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", D: "#453049", O: "#ca7026", J: "#aa5128",
    H: "#733828", P: "#ff8980", K: "#251728", p: "#ff90b5",
    W: "#fffefd", M: "#7e1933"
  };
  const boar = [
    ".......D.......",
    ".....D.DD.D....",
    "...DDDDDDDD....",
    "..OOOJHHJJHH...",
    "HHOOOJPPJJJJH..",
    "H.OOOHJPJKKOK..",
    ".HOOOJHJJJpppp.",
    ".OOOOJHWWJpMpMW",
    ".JJOJHHHWWpppWW",
    "..HHHHHHHHHHH..",
    "..JJ.....JJ....",
    "..DD.....DD...."
  ];
  const foot = [
    "JJ",
    "JJ",
    "HD",
    "DD"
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
    const scratch = t < 24 ? Math.sin(t % 12 * Math.PI / 6) : 0;
    const pounce = Math.max(0, Math.min(1, (t - 24) / 5, (48 - t) / 14));
    const x = Math.round(2 * pounce);
    const lift = Math.abs(scratch) + 2 * Math.sin(pounce * Math.PI);
    paint(boar, x, 3 - Math.round(lift * 0.6));
    foot.forEach((row, j) => {
      const dx = Math.round((0.42 * pounce - 0.47 * scratch) * j);
      const y = 11 + j + Math.min(0, Math.round(scratch));
      for (let i = 0; i < row.length; i++) dot(5 + i + x + dx, y, row[i]);
    });
    if (t < 24 && t % 12 > 4) {
      const k = t % 12 - 5;
      dot(5 - Math.round(k * 0.6), 14 - Math.round(Math.sin(k / 2)), "T");
    }
    return canvas;
  };
})();
return boar_8bit;
},
function(){
const parasolblade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980", M: "#7e1933", K: "#251728", D: "#453049",
    C: "#daeaff", S: "#8893b6"
  };
  const brolly = [
    "..........GG.",
    ".........REGG",
    ".......RGEERR",
    ".....RRPGRRME",
    "...RRPERRGG..",
    "..RPRERRRRG..",
    "..MERERRME...",
    "...KEERRM....",
    "..DK..RE.....",
    ".KKD...M.....",
    "GDK..........",
    "KG...........",
    "K............"
  ];
  const blade = [
    "....C",
    "...CW",
    "..CWS",
    ".CWS.",
    "CS..."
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
    const k = (frame % 48 + 16) % 48;
    const reach = Math.min(1, Math.max(0, (k - 8) / 6), Math.max(0, (39 - k) / 7));
    const shift = Math.round((1 - reach) * 4);
    paint(blade, 11 - shift, shift);
    paint(brolly, 0, 3);
    if (k > 14 && k < 24) {
      const x = 12 + Math.round((k - 15) / 3);
      const r = k < 17 || k > 21 ? 0 : 1;
      dot(x - r, 16 - x, "W", 2 * r + 1);
      dot(x, 16 - x - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return parasolblade_8bit;
},
function(){
const pineapple_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", J: "#aa5128",
    F: "#fff2ce"
  };
  const leaves = [
    ".....V.....",
    "..N..NU..N.",
    "..UN.NU.NN.",
    "NNNUULUNULU",
    "..NULUUUN..",
    "...NNUUN..."
  ];
  const fruit = [
    "...GGGGG..",
    "..OGGOGGO.",
    ".GYOGGYOGG",
    ".OGGOGGOGO",
    "GGOGGOGGOG",
    "GYGGOGYGGJ",
    ".OGGGOOGOJ",
    ".GYOGGGOGJ",
    "..OOGOGOJ.",
    "...JJJJJ.."
  ];
  const slice = [
    "..YYYY..",
    ".YFFGGFY",
    "GY....YG",
    "GY....YG",
    ".OGYYGO.",
    "..OOOO.."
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
    leaves.forEach((row, j) => {
      const dx = Math.round((5 - j) * 0.27 * Math.sin(a));
      for (let i = 0; i < row.length; i++) dot(i + dx, j, row[i]);
    });
    paint(fruit, 0, 6);
    const lift = (1 + Math.cos(a)) / 2;
    slice.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const tilt = Math.round((i - 3) * 0.23 * Math.sin(a));
        dot(7 + Math.round(lift) + i, 9 + j - Math.round(lift * 6) + tilt, row[i]);
      }
    });
    return canvas;
  };
})();
return pineapple_8bit;
},
function(){
const fishinghut_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Z: "#10959a", A: "#acbfe0", R: "#f43c49",
    M: "#7e1933", d: "#64ceff", c: "#258ee8", Y: "#fff28a",
    O: "#ca7026", J: "#aa5128", T: "#ea9647", I: "#ffdf9e",
    H: "#733828", n: "#bcf4ff"
  };
  const stilt = [
    "......WWO.......",
    "...WAAWW........",
    "....RRR.........",
    "...RRMRR........",
    "..RRdddRR.......",
    ".RRdddddRR......",
    "RRdddddddRR.....",
    ".cYYdOJOdc..T...",
    ".cYYdOJOdc..O...",
    ".cdddOJOdc..O...",
    ".cdddOJOdc..O...",
    "IIIIIIHHIIIIIIII",
    "OOOOOOOOOOOOOOOO",
    ".HO..HO..HO..HO.",
    ".HO..HO..HO..HO.",
    ".HH..HH..HH..HH."
  ];
  const buoy = [
    ".RWWR.",
    "RR..RR",
    "W....W",
    "RR..RR",
    ".RWWR."
  ];
  const ripples = [
    "WWWZZ....WWZZ",
    "..ZZnnnnZZ..."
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
    paint(stilt, 0, 0);
    buoy.forEach((row, j) => {
      const swing = Math.round((2 - j) * 0.42 * Math.sin(a));
      for (let i = 0; i < row.length; i++) dot(10 + i + swing, 7 + j, row[i]);
    });
    ripples.forEach((row, j) => {
      const x = 1 + Math.round(0.7 * Math.sin(2 * a + j));
      const y = 14 + j + (Math.sin(2 * a) < -0.5 ? -1 : 0);
      for (let i = 0; i < row.length; i++) dot(x + i, y, row[i]);
    });
    return canvas;
  };
})();
return fishinghut_8bit;
},
function(){
const fireflyjar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", Y: "#fff28a", G: "#ffbf2f", C: "#daeaff",
    Z: "#10959a", J: "#aa5128", H: "#733828", T: "#ea9647",
    Q: "#0b5263", O: "#ca7026", V: "#154336", U: "#4db349",
    N: "#237942", L: "#adec55"
  };
  const cage = [
    "......TTT......",
    ".....T...T.....",
    "....T.....T....",
    "...GYYYYYYYG...",
    "..JHHHHHHHHHJ..",
    ".HQOJVTVTVJOQH.",
    ".JVOVVTVTVVOVJ.",
    "HJVOVVTVTVVOVJH",
    "HJVOVVTVTVVOVJH",
    "HJUOVVTVTVVONJH",
    "HJNOUVTVTVUNOJH",
    ".HVOUNTVTULONH.",
    "..JOUNNUNUVOJ..",
    "..HJJJJJJJJJH..",
    "...GGGGGGGGG...",
    ".....HHHHH....."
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
    const a = frame % 60 * Math.PI / 30;
    paint(cage, 0, 0);
    for (let i = 0; i < 2; i++) {
      const phase = i ? 2 * a + 1 : a;
      const x = 7 + Math.round(Math.cos(phase) * (i ? 3 : 4));
      const y = (i ? 10 : 7) + Math.round(1.4 * Math.sin(phase * 2));
      const light = Math.cos(phase * 2 + i);
      dot(x - 1, y - 1, "Z");
      dot(x + 1, y - 1, "C");
      dot(x, y - 1, "H");
      dot(x, y, light > 0.3 ? "Y" : light > -0.6 ? "G" : "J");
      if (light > 0.3) {
        dot(x - 1, y, "Y", 3);
        dot(x, y, "W");
        dot(x, y + 1, "Y");
      }
      if (light > 0.8) dot(x + (i ? -2 : 2), y - 2, "Y");
    }
    return canvas;
  };
})();
return fireflyjar_8bit;
},
function(){
const hourbell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", B: "#59587b", D: "#453049",
    A: "#acbfe0", G: "#ffbf2f", S: "#8893b6", Y: "#fff28a"
  };
  const foot = [
    ".BBBBBBBBBBBBBB.",
    "DBBBBBBBBBBBBBBD",
    "BAAAAAAGGAAAAAAB",
    ".DDDDDDDDDDDDDD."
  ];
  const button = [
    ".WWAAAA",
    ".ASSSSS",
    "...SS..",
    "...SS..",
    "...SS.."
  ];
  const bell = [
    ".....YYYY.....",
    "...GYYGGGGG...",
    "..YYWGGGGGGG..",
    "..YWGGGGGGGO..",
    ".GGGGGGGGGGGO.",
    ".GGGGGGGGGGGO.",
    "GGGGGGGGGGGGGO",
    ".OOOOOOOOOOOO."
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
    const k = (frame % 48 + 8) % 48;
    const press = Math.max(0, Math.min(1, (k - 4) / 4, (14 - k) / 6));
    const shake = k >= 9 && k <= 29
      ? Math.round(2.6 * Math.sin((k - 9) * Math.PI / 2) * (29 - k) / 20) : 0;
    const dx = Math.round(shake / 2);
    paint(foot, 0, 11);
    paint(button, 4, 1 + Math.round(2 * press));
    paint(bell, 1 + dx, 5);
    if (k >= 10 && k < 24) {
      const x = 4 + Math.round((k - 10) * 0.64);
      const y = 6 + Math.round((x - 8) ** 2 / 8);
      dot(x + dx - 1, y, "W", 3);
      dot(x + dx, y - 1, "W", 1, 3);
    }
    if (k >= 9 && k < 17) {
      for (const sign of [-1, 1]) {
        const x = sign < 0 ? 1 : 14;
        dot(x, 6, "O");
        dot(x + sign, 5, "O");
      }
    }
    return canvas;
  };
})();
return hourbell_8bit;
},
function(){
const snowboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", O: "#ca7026", G: "#ffbf2f", F: "#fff2ce",
    D: "#453049", a: "#202e63", H: "#733828"
  };
  const board = [
    "..........bbb.",
    ".........bccWb",
    "........bccWcb",
    ".......dGGOcbb",
    "......dGFGDOa.",
    ".....dcWHODa..",
    "....ddWWWba...",
    "...ddWWcba....",
    "..dOGOWba.....",
    ".dGFGDOa......",
    "bdWHOOG.......",
    "bWWcba........",
    "bcbba.........",
    ".aaa.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const turn = 0.18 * Math.sin(a);
    const c = Math.cos(turn), s = Math.sin(turn);
    for (let y = -8; y < 8; y++) {
      for (let x = -8; x < 8; x++) {
        const i = Math.round(6.5 + c * (x + 0.5) + s * (y + 0.5));
        const j = Math.round(6.5 - s * (x + 0.5) + c * (y + 0.5));
        const row = board[j];
        if (row && row[i]) dot(8 + x, 8 + y, row[i]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const k = (t + 4 * i) % 36;
      if (k > 16) continue;
      const y = 13 - Math.round(Math.sin(a) + (3 + i / 2) * Math.sin(k * Math.PI / 16));
      const x = 3 - Math.round(k * 0.13 + Math.sin(a)) + i % 2;
      dot(x, y, "n");
      dot(x, y - 1, "W");
    }
    return canvas;
  };
})();
return snowboard_8bit;
},
function(){
const redo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", U: "#4db349", L: "#adec55", N: "#237942",
    A: "#acbfe0", S: "#8893b6", c: "#258ee8", b: "#2a56ae",
    d: "#64ceff"
  };
  const arc = [
    "...........U....",
    "....UUUU...UU...",
    "..ULLLLUU..ULU..",
    ".ULLUUUUUUUULUU.",
    ".UUN.....NUUUUUU",
    "UUN.......UUUUU.",
    "UN.......UUNNN..",
    "N........N......"
  ];
  const target = [
    ".AAAAA.",
    "A.....S",
    "A.....S",
    "A.....S",
    "A.....S",
    "S.....S",
    ".SSSSS."
  ];
  const tile = [
    ".ccccc.",
    "cWWcccb",
    "cddcccb",
    "ccccccb",
    "ccccccb",
    "bcccccb",
    ".bbbbb."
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
    const k = (frame % 48 + 5) % 48;
    const progress = Math.max(0, Math.min(1, (k - 10) / 16, (48 - k) / 9));
    const x = Math.round(9 * progress * progress * (3 - 2 * progress));
    const y = 9 - Math.round(1.5 * Math.sin(progress * Math.PI));
    paint(arc, 0, k < 16 ? 1 - Math.round(Math.sin(k * Math.PI / 16)) : 1);
    paint(target, 9, 9);
    paint(tile, x, y);
    if (k >= 26 && k < 34) {
      const r = k < 31 ? 1 : 0;
      dot(13 - r, 10, "W", 2 * r + 1);
      dot(13, 10 - r, "W", 1, 2 * r + 1);
    }
    return canvas;
  };
})();
return redo_8bit;
}
]);
