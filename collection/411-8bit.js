window.pixelBatch("411-8bit",[
function(){
const baker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", I: "#ffdf9e", H: "#733828", t: "#ffdab3",
    W: "#fffefd", C: "#daeaff", K: "#251728", P: "#ff8980",
    R: "#f43c49", d: "#64ceff", c: "#258ee8", O: "#ca7026",
    F: "#fff2ce"
  };
  const baker = [
    "...WWW...",
    ".WWWWWWW.",
    "WWWWWWWWW",
    ".WWWWWWW.",
    ".CCCCCCC.",
    "..HHtttt.",
    ".HHtKttK.",
    ".HttPtttt",
    "..tttHHtt",
    ".RRRRRRR.",
    ".WdWWdcWW",
    ".Wddddc.W",
    "..cdddc..",
    "..ccccc..",
    "..O..OO..",
    ".OO..OOO."
  ];
  const loaf = [
    "..TT..",
    ".TFIT.",
    "TITITT",
    ".OOOO."
  ];
  const flying = [
    "...TT.",
    "..TIFT",
    ".TTITT",
    "TOOOO.",
    ".O...."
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
    const k = (frame + 13) % 48;
    const flick = Math.max(0, 1 - Math.abs(k - 9) / 6);
    const air = Math.max(0, 1 - ((k - 16) / 9) ** 2);
    const settle = k > 25 && k < 32 ? Math.sin((k - 25) * Math.PI / 7) : 0;
    paint(baker, 0, 1);
    const angle = -.14 * flick + .09 * settle;
    for (let x = 1; x < 17; x++) {
      const y = 12 - Math.round((x - 4) * (.16 - angle));
      dot(x, y, x < 10 ? "H" : "T");
      if (x >= 10) dot(x, 9 + Math.round(10 * angle), "I", 1, 2);
      if (x === 3 || x === 8) dot(x, y - 1, "t", 2, 2);
    }
    paint(air > .5 ? flying : loaf, 11 - Math.round(air), 5 - Math.round(5 * air - settle));
    return canvas;
  };
})();
return baker_8bit;
},
function(){
const hauntedmirror_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", i: "#cbb7ff",  Y: "#fff28a",
    G: "#ffbf2f", p: "#ff90b5", h: "#9c6cfa", O: "#ca7026",
    g: "#7241b1", f: "#49266a", K: "#251728", F: "#fff2ce",
    P: "#ff8980"
  };
  const mirror = [
    "......GGGG......",
    "....GGGppGGG....",
    "...GGhhGGhhOG...",
    "GGGGhhhhhhggOGGG",
    "G.GhggggggggfO.G",
    ".GGggffffffffOG.",
    "..GgfffffffffO..",
    "..GgfffffffffO..",
    "..GgfffffffffO..",
    "..GgfffffffffO..",
    ".GGggfffffffggG.",
    "GG.GggggggggO.GG",
    "G..GGggggggOG..G",
    ".GG.OGGGiGGO.GG.",
    "....G..GO..G....",
    "......G..G......"
  ];
  const eyes = [
    "YYK.YYK",
    ".YK.YK."
  ];
  const grin = [
    "F...F",
    ".FPF."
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
    const t = frame % 72, k = (t + 35) % 72;
    paint(mirror, 0, 0);
    if (k < 23) {
      for (let j = 2; j < 13; j++) {
        for (let x = 3; x < 13; x++) {
          if (!"fgh".includes(mirror[j][x])) continue;
          const light = x + Math.round(.64 * j) - Math.round(.93 * k);
          if (light === 1 || light === 2) dot(x, j, light === 1 ? "W" : "i");
        }
      }
    }
    const open = Math.min(1, Math.max(0, (k - 14) / 5), Math.max(0, (64 - k) / 6));
    if (open > .3) paint(open < .75 ? [eyes[0]] : eyes, 6, 6);
    else {
      dot(6, 7, "K", 3);
      dot(10, 7, "K", 3);
    }
    if (k > 24 && k < 58) paint(grin, 7, 9 + Math.round(.6 * Math.sin(t * Math.PI / 9)));
    return canvas;
  };
})();
return hauntedmirror_8bit;
},
function(){
const tapir_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#bcf4ff", W: "#fffefd", B: "#59587b", D: "#453049",
    K: "#251728", C: "#daeaff", P: "#ff8980", S: "#8893b6",
    Z: "#10959a"
  };
  const tapir = [
    "...WWWW....",
    ".BBWWWWWD..",
    "BBBWWWWWDD.",
    "KBBWWWWCDD.",
    "KKBBCCCDBBD",
    ".DBBCCCDDDD",
    "..KK...KK.."
  ];
  const head = [
    "WW..W.",
    "WPDDPW",
    ".DDDDD",
    ".DBDDD",
    ".DDKKD",
    "..DDDD",
    "..BDD."
  ];
  const snout = [
    "BB...",
    ".BB.S",
    ".DDBS"
  ];
  const small = [
    ".n.",
    "nWn",
    ".n."
  ];
  const large = [
    ".nnn.",
    "nW..Z",
    "n...Z",
    "Z...Z",
    ".ZZZ."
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
    const t = frame % 60, k = (t + 29) % 60;
    const a = t * Math.PI / 30, y = Math.round(.65 * Math.sin(a));
    paint(tapir, 0, 6);
    paint(head, 6, 4 + y);
    paint(snout, 11, 8 + y - Math.round(.62 * Math.cos(a)));
    if (k < 46) {
      if (k < 8) dot(14, 8 + y, "n");
      else if (k < 27) paint(small, 13, 5 + y);
      else paint(large, 12, 2 + y);
    } else if (k < 53) {
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * .4, r = k < 49 ? 2 : 3;
        dot(13 + Math.round(r * Math.cos(a)), 6 + Math.round(r * Math.sin(a)), "n");
      }
    }
    return canvas;
  };
})();
return tapir_8bit;
},
function(){
const emberhammer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    o: "#ff6b22", Y: "#fff28a", W: "#fffefd", D: "#453049",
    S: "#8893b6", G: "#ffbf2f", B: "#59587b", R: "#f43c49",
    P: "#ff8980", O: "#ca7026", T: "#ea9647", J: "#aa5128"
  };
  const hammer = [
    "......DD.......",
    ".....DSSDGG....",
    "....DSSBBBDD...",
    "...DSSDDGGBBD..",
    "..DSSDGGRRGBBD.",
    "...DDGGRPRRGDDO",
    "....DDGGRRGOOSS",
    ".....DDDGGOOSS.",
    ".....TJDDOOSS..",
    "....TJT.DOSS...",
    "...TJT...SS....",
    "..TJT..........",
    ".GJT...........",
    "GGJ............",
    ".GG............",
    "..G............"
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
    const k = (frame + 20) % 60;
    const reach = Math.min(1, Math.max(0, (k - 4) / 20), Math.max(0, (48 - k) / 12));
    paint(hammer, 0, 0);
    if (reach > 0) {
      dot(8, 5, "o", 2);
      if (reach > .45) dot(8, 5, "Y");
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < Math.round(reach * 4); j++) {
        const x = 8 + s * (j + 1), y = 5 + s * Math.min(j + 1, 3);
        dot(x, y, j % 2 ? "Y" : "o");
      }
    }
    if (k > 25 && k < 34) {
      dot(4, 2, "W", 3);
      dot(5, 1, "W", 1, 3);
    }
    return canvas;
  };
})();
return emberhammer_8bit;
},
function(){
const pho_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    L: "#adec55", U: "#4db349", s: "#f39964", J: "#aa5128",
    N: "#237942", H: "#733828", O: "#ca7026", C: "#daeaff",
    A: "#acbfe0"
  };
  const noodles = [
    "....LL.........",
    "..UULFL...UUU..",
    ".UULLLLFFsJUNN.",
    "WNHssHFFOJJJJWW",
    "WWHJJJHHOOOOWWW"
  ];
  const bowl = [
    "N.............N",
    ".WNUUUUUUUUUNW.",
    ".WWWNWWNWWNWWW.",
    "..WWWWWWWWWWC..",
    "...WWWWWWWWC...",
    "....CCCCCCC....",
    ".....AAAAA....."
  ];
  const sticks = [
    "........HH",
    "......HH..",
    "....HH....",
    "..HH...HHH",
    "HH..HHH...",
    "..HH......"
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
    const t = frame % 60, a = t * Math.PI / 30;
    const lift = (1 + Math.cos(a)) / 2;
    const y = Math.round(3 * (1 - lift));
    paint(noodles, 0, 5);
    for (let i = 0; i < 3; i++) {
      for (let j = 4 + y; j <= 10; j++) {
        const x = 6 + i + Math.round(.61 * Math.sin(a + j * .8));
        dot(x, j, i === 1 ? "T" : i === 0 ? "W" : "F");
      }
    }
    paint(sticks, 6, y);
    paint(bowl, 0, 9);
    if (t < 13) dot(10, 4 + Math.round(t * .42), "I");
    return canvas;
  };
})();
return pho_8bit;
},
function(){
const clocktower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", H: "#733828", O: "#ca7026", R: "#f43c49",
    G: "#ffbf2f", X: "#3bd7bf", Z: "#10959a", Q: "#0b5263",
    K: "#251728", J: "#aa5128", F: "#fff2ce", Y: "#fff28a"
  };
  const tower = [
    "......G......",
    "......X......",
    ".....XXZ.....",
    "....XXZZZ....",
    "...XXZZQZZ...",
    "..XXZKKKZZZ..",
    ".ZZZZKKKZZZZ.",
    "QQQQQKKKQQQQQ",
    "..JJGGGGGJJ..",
    "..JGFFFFFGJ..",
    "..JFFFFFFFJ..",
    "..JFFFFFFFJ..",
    "..JFFFFFFFJ..",
    "..JGFFFFFGJ..",
    "..JJGGGGGJJ..",
    ".OOOOOOOOOOO.",
    ".HHHHHHHHHHH."
  ];
  const bird = [
    "...GG.",
    "G.GGKR",
    ".GYYG.",
    "..O..."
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
    const reach = Math.min(1, Math.max(0, (k - 20) / 10), Math.max(0, (57 - k) / 10));
    const angle = Math.round(k / 3) * Math.PI / 12;
    paint(tower, 0, 0);
    for (let r = 1; r <= 2; r++) {
      dot(6 + Math.round(r * Math.sin(angle)), 11 - Math.round(r * Math.cos(angle)), "D");
    }
    dot(5, 10, "H");
    dot(4, 9, "H");
    dot(6, 11, "O");
    if (reach > 0) {
      const y = k >= 30 && k < 48 ? Math.round(.6 * Math.sin(k * Math.PI / 3)) : 0;
      bird.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = 1 + i + Math.round(8 * reach);
          if (x >= 6) dot(x, y + 4 + j, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return clocktower_8bit;
},
function(){
const cotton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", T: "#ea9647", L: "#adec55", H: "#733828",
    N: "#237942", J: "#aa5128", W: "#fffefd", C: "#daeaff",
    A: "#acbfe0"
  };
  const branch = [
    "...U...T.....U..",
    "U.ULU..H...ULUUU",
    "NUULUN.H..ULUUN.",
    ".NNNUUJHJUNNN...",
    ".....HHH........",
    ".......H........",
    ".......JH.......",
    "........H.......",
    "........H......."
  ];
  const cotton = [
    ".....WWW.....",
    "....WWWWW....",
    "....WWWWW....",
    ".WWWCWWWCWWW.",
    "WWWWWCACWWWWW",
    "WWWWWWCWWWWWW",
    ".WWWWWCWWWWW.",
    "...CC.C.CC..."
  ];
  const puff = [
    "..WWW..",
    ".WWWWW.",
    "WWWCCWW",
    "WWWWWWW",
    ".CWWWC."
  ];
  const seed = [
    ".WW.",
    "WWWW",
    ".CC."
  ];
  const husk = [
    "...N....",
    "..ULUN..",
    ".NULUNN.",
    "NUULUNUN",
    "NUUNUNUN",
    ".NNNNNN.",
    "..JHHJ.."
  ];
  const split = [
    "U......N",
    "LU....UN",
    "NUN..NUN",
    ".NNNNNN.",
    "..JHHJ.."
  ];
  const open = [
    "UN.......NU",
    ".NUUN.NUUN.",
    "...NJHJN..."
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
    const k = (frame + 29) % 60;
    const burst = Math.max(0, Math.min(1, (k - 7) / 13, (55 - k) / 10));
    const swell = Math.max(0, Math.min(1, (k - 10) / 17, (53 - k) / 11));
    paint(branch, 0, 7);
    if (swell > .75) paint(cotton, 1, 0);
    else if (swell > .36) paint(puff, 4, 3);
    else if (swell > 0) paint(seed, 6, 5);
    const stage = Math.round(2 * burst);
    paint([husk, split, open][stage], stage === 2 ? 2 : 4, 1 + 2 * stage);
    return canvas;
  };
})();
return cotton_8bit;
},
function(){
const safetyrazor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", M: "#7e1933", G: "#ffbf2f", E: "#bf1c39",
    P: "#ff8980", Y: "#fff28a", B: "#59587b", C: "#daeaff",
    A: "#acbfe0", S: "#8893b6"
  };
  const handle = [
    ".....MGG",
    "....EPMG",
    "..EEPMM.",
    ".EEPMM..",
    "GGPM....",
    "GEM.....",
    "MM......"
  ];
  const pin = [
    ".G.",
    "GYG",
    ".G."
  ];
  const closed = [
    ".....B",
    "...WWB",
    "..WWCB",
    ".WWCB.",
    "WWCB..",
    "WAB..."
  ];
  const dipped = [
    "..B.",
    ".WB.",
    ".WCB",
    "WWCB",
    "WWCB",
    "WCB.",
    "WA.."
  ];
  const down = [
    "B...",
    ".BB.",
    "WCB.",
    "WWCB",
    "WWCB",
    "WWCB",
    "WWCB",
    "WWCB",
    ".WW."
  ];
  const swing = [
    "B.......",
    ".BB.....",
    ".WSB....",
    ".WWAB...",
    "..WWAB..",
    "...WWAS.",
    "....WWAS",
    ".....WW."
  ];
  const slant = [
    "BB......",
    ".BBB....",
    "..WASS..",
    "..WWAASS",
    "...WWCCA",
    ".....WWA",
    ".......W"
  ];
  const flat = [
    "...SSSSSS.",
    ".BBBAAAAAA",
    ".BCCCCCCWA",
    "...WWWWWWW"
  ];
  const lift = [
    "......SS.",
    "....SSAAW",
    "..BBAACCW",
    ".BBCCWWW.",
    "BB..WW..."
  ];
  const openBlade = [
    ".....SS.",
    "....SAAW",
    "...SACWW",
    "..SACWW.",
    ".BCWWW..",
    ".BWW....",
    "B......."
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

  const poses = [
    [closed, 1, 7], [dipped, 4, 7], [down, 6, 7], [swing, 6, 7],
    [slant, 6, 7], [flat, 6, 6], [lift, 6, 3], [openBlade, 6, 1]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const k = (frame + 29) % 60;
    const open = Math.min(1, Math.max(0, (k - 5) / 16), Math.max(0, (56 - k) / 14));
    const stage = Math.round(7 * open);
    paint(handle, 0, 7);
    const [blade, x, y] = poses[stage];
    paint(blade, x, y);
    paint(pin, 5, 6);
    if (k > 23 && k < 39) {
      const x = 9 + Math.round((k - 24) * .26), y = 15 - x;
      dot(x, y, "W");
      if (k > 27 && k < 36) {
        dot(x - 1, y, "W", 3);
        dot(x, y - 1, "W", 1, 3);
      }
    }
    return canvas;
  };
})();
return safetyrazor_8bit;
},
function(){
const manawell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", X: "#3bd7bf",
    W: "#fffefd", G: "#ffbf2f", a: "#202e63", b: "#2a56ae",
    Y: "#fff28a", O: "#ca7026"
  };
  const cup = [
    "...GGGGGGGGG...",
    "..GaaaaaaaaaG..",
    ".GGbbbbbbbbbGG.",
    "G.bbbbbbbbbbb.G",
    "G.GbbbbbbbbbG.G",
    ".GGbbbbbbbbbGG.",
    "..GGbbbbbbbGG..",
    "....GGGGGGG....",
    "......aba......",
    "......GGG......",
    "....GGYYGGG....",
    "...OOOOOOOOO..."
  ];
  const moon = [
    ".YY..",
    "YY...",
    "YY..Y",
    ".YYY."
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
    const k = (frame + 21) % 48;
    const fill = Math.max(0, Math.min(1, (k - 5) / 27, (46 - k) / 7));
    paint(cup, 0, 4);
    const h = Math.round(5 * fill);
    for (let j = 0; j < h; j++) {
      const w = j > 1 ? 4 : 3;
      dot(7 - w, 10 - j, j === h - 1 ? "n" : j >= h - 3 ? "d" : "c", 2 * w + 1);
      if (j > 1) dot(8 - w, 10 - j, "X");
    }
    paint(moon, 5, 7);
    for (let i = 0; i < 4; i++) {
      const age = k - 6 * i;
      if (age < 0 || age > 15) continue;
      const x = 7 + Math.round((i - 1.5) * (3 - .13 * age));
      const y = 1 + Math.round(age * .32);
      dot(x, y, "c");
      dot(x, y - 1, "n");
    }
    if (k >= 30 && k < 41) {
      const r = k % 3 ? 1 : 0;
      dot(6, 9 - r, "W", 1, 1 + 2 * r);
      dot(6 - r, 9, "W", 1 + 2 * r);
    }
    return canvas;
  };
})();
return manawell_8bit;
},
function(){
const copydocs_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#2a56ae", W: "#fffefd", A: "#acbfe0", c: "#258ee8",
    n: "#bcf4ff", U: "#4db349"
  };
  const original = [
    "bbbbbbbb...",
    "bWWWWWWbA..",
    "bWWWWWWbAA.",
    "bWWWWWWbbbb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bWWWWWWWWWb",
    "bbbbbbbbbbb"
  ];
  const copy = [
    "cccccccc...",
    "cnnnnnncW..",
    "cnnnnnncWW.",
    "cnnnnnncccc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "cnnnnnnnnnc",
    "ccccccccccc"
  ];
  const plus = [
    "..UU..",
    "..UU..",
    "UUUUUU",
    "UUUUUU",
    "..UU..",
    "..UU.."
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
    const k = (frame + 28) % 60;
    const u = Math.max(0, Math.min(1, (k - 6) / 16, (54 - k) / 12));
    paint(original, 0, 0);
    if (u > 0) paint(copy, Math.round(5 * u), Math.round(3 * u));
    if (k >= 21 && k < 44) {
      const y = k < 30 ? Math.round(-1.4 * Math.sin((k - 21) * Math.PI / 9)) : 0;
      paint(plus, 7, 7 + y);
    }
    return canvas;
  };
})();
return copydocs_8bit;
}
]);
