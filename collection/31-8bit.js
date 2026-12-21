window.pixelBatch("31-8bit",[
function(){
const ranger_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#1b6746", U: "#36a95d", G: "#ffbf2f", Y: "#fff28a",
    K: "#251728", I: "#ffdaac", J: "#8d4627", W: "#fffefd"
  };
  const hero = [
    "YWW..NNNN......",
    ".YYYNNNNNN.....",
    "..YGNNNNNNN....",
    "..NNNNGGGGNN...",
    ".WNNNGGGIGGN...",
    "WWNNGGIKIIKN...",
    ".WGNNGIKIIKN...",
    "..JJNNIIIIN....",
    "..JJUNNNGN.....",
    "...NUUJUUUUG...",
    "...NUUUJUUUUJII",
    "...GIJJGGJ.....",
    "...NUUUUUUN....",
    "....JJ..JJ.....",
    "....JJ..JJ.....",
    "....JJJ.JJJ...."
  ];
  const bow = [
    ".G..",
    ".KJ.",
    "K.JJ",
    "K..J",
    "K..G",
    "K.II",
    "K..J",
    "K..J",
    "K.JJ",
    ".KJ.",
    ".G.."
  ];
  const cape = [
    "....NNN",
    "..NNNNN",
    ".NNNNNN",
    "NNNNNNN",
    "NN..NNN"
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
    const wave = frame % 28 * Math.PI / 14;
    cape.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const flex = 1 - i / row.length;
        const lift = Math.round(flex * Math.sin(wave - 3 * flex));
        dot(i, 9 + j + lift, row[i]);
      }
    });
    paint(hero, 0, 0);
    paint(bow, 12, 5);
    return canvas;
  };
})();
return ranger_8bit;
},
function(){
const golem_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    S: "#9b9193", A: "#beb3aa", B: "#716875", D: "#4b4147",
    G: "#ffbf2f", N: "#458436", U: "#83be43"
  };
  const stone = [
    ".....AAAAAA....",
    "....AAASAAAA...",
    "....AAAAAAAA...",
    ".SSSSDDDDDDDSS.",
    "SSSSSDGGDGGDSSS",
    "SSSSBSSSSSSBSSS",
    ".BBBBSBBBBSBBB.",
    "....SSSGSSSS...",
    "....BBGGGBBB...",
    "....BBBGBBBB...",
    "...SSSS..SSSS..",
    "...BBBB..BBBB..",
    "..SSSSS..SSSSS.",
    "..BBBBB..BBBBB."
  ];
  const left = [
    ".AAA.",
    "ASSSS",
    "SSSSS",
    "BBBSB",
    ".BBB."
  ];
  const right = [
    ".AAA.",
    "ASSSS",
    "SSSSS",
    "BSBBB",
    ".BBB."
  ];
  const moss = [
    "..UU........UU.",
    ".NNNN......NNNN",
    "..N.N........N."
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
    const t = frame % 40;
    const raise = [0,0,1,2,4,6,8,9,9,9,9,8,7,5,3,2,1][t] || 0;
    paint(stone, 0, 1);
    paint(left, 0, 8);
    const sway = Math.sin(t * Math.PI / 10);
    paint(["U.U", ".N."], 1 + Math.round(sway), 1);
    paint(moss, Math.round(sway), 3);
    paint(right, 10 + Math.round(raise / 9), 7 - Math.round(raise / 4));
    return canvas;
  };
})();
return golem_8bit;
},
function(){
const penguin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#22202f", W: "#fffefd", B: "#585972", A: "#bbc3d4",
    P: "#e3e8f0", R: "#ffaca0"
  };
  const chick = [
    "..K.K......",
    "..KKKKKK...",
    ".KKKKKKKK..",
    "KKKWWWKWWK.",
    "KKWWKWWWKW.",
    "KKWWKWWWKW.",
    ".KWRWWWKKKK",
    "..KKWWWWWK.",
    "...KKKKK..."
  ];
  const body = [
    "..AAAAAA..",
    ".AAAAAAAA.",
    "AAAAPPPPPA",
    "AAAPPPPPPP",
    "AAAPPPPPPP",
    ".AAAPPPPP.",
    ".AAAAAAA..",
    "..KK..KK..",
    ".KKK..KKK."
  ];
  const down = [
    "..BB",
    ".BBB",
    "BBB.",
    "BB..",
    "B..."
  ];
  const out = [
    "..BBB",
    "BBBBB",
    "BBB..",
    "B...."
  ];
  const up = [
    "BB...",
    "BBBBB",
    ".BBBB"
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
    const beat = [0,1,2,2,1,0,1,2,2,1,0,1,2,1][frame % 32] || 0;
    const wing = [down, out, up][beat];
    const x = beat === 0 ? 1 : 0;
    const y = [9,9,7][beat];
    wing.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(15 - x - i, y + j, row[i]);
    });
    paint(body, 3, 7);
    paint(wing, x, y);
    paint(chick, 3, beat === 2 ? 0 : 1);
    return canvas;
  };
})();
return penguin_8bit;
},
function(){
const rubyblade_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#95e7ff", U: "#509cef", G: "#ffbf2f", R: "#f43c49",
    E: "#bf1c39", H: "#733828", W: "#fffefd", C: "#d3f6ff"
  };
  const blade = [
    "..........L",
    "........LLU",
    ".......LLUU",
    "......LLLU.",
    ".....LLLU..",
    "....LLLU...",
    "...LLLU....",
    "..LLLU.....",
    ".LLLU......",
    "LLLU.......",
    "LU........."
  ];
  const grip = [
    "....H",
    "...HH",
    "..HH.",
    ".HH..",
    "GG...",
    "GG..."
  ];
  const guard = [
    "...G.......",
    "..GG.......",
    ".GGG.......",
    "GGGGG......",
    ".GGGGGG....",
    "..GGRGGG...",
    "...RRRGGG..",
    "....EGGGGGG",
    ".....GGGGG.",
    ".....GGGG..",
    "......G...."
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
    paint(grip, 0, 9);
    const t = frame % 36;
    const sweep = Math.round(((t - 4) * 6 - 32) / 4);
    blade.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const d = Math.abs(i - j - sweep);
        dot(4 + i, j, d === 0 ? "W" : d === 1 ? "C" : row[i]);
      }
    });
    paint(guard, 1, 4);
    if (t >= 12 && t <= 16) {
      const x = t < 14 ? 11 : 12;
      dot(x, 14 - x, "W");
      if (t === 14 || t === 15) paint([".W.", "WWW", ".W."], x - 1, 13 - x);
    }
    return canvas;
  };
})();
return rubyblade_8bit;
},
function(){
const maproll_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffebac", T: "#e8a758", H: "#733b28", Q: "#73cdf1",
    R: "#f43c49", D: "#453049"
  };
  const map = [
    ".TT..........TT.",
    "THHTIIIIIIIITHHT",
    "TTTTIIIQQIIITTTT",
    "TITIIIQQIIIIITIT",
    "TITIIIQQIIIIITIT",
    "TITIIIIQQIIIITIT",
    "TITIIIIIQQQIITIT",
    "TITIIIIIIQQQITIT",
    "TITIIIIIIIIQITIT",
    "TITIRIIIIIIIITIT",
    "TITIIQQQIIIIITIT",
    "TITIQQQQQIIIITIT",
    "TTTIIIIIIIIIITTT",
    ".TT..........TT."
  ];
  const target = [
    "R.R",
    ".R.",
    "R.R"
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
    paint(map, 0, 1);
    const path = [[4,8],[4,6],[5,5],[6,6],[6,8],[7,9],[9,9],[10,7]];
    const count = Math.floor(((frame + 24) % 48) / 3);
    for (const [x, y] of path.slice(0, count)) dot(x, y, "D");
    paint(target, 9, 4);
    return canvas;
  };
})();
return maproll_8bit;
},
function(){
const bakery_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#603123", J: "#9c4c29", R: "#f35c37", I: "#ffe6b5",
    G: "#ffbf2f", O: "#ff912d", W: "#fffefd", U: "#75d6ef"
  };
  const shop = [
    "...........JJJ..",
    "...RRRRRRRRJJJ..",
    "..RRRRRRRRRRRR..",
    "..RRRRRRRRRRRR..",
    ".RRRRRRRRRRRRRR.",
    ".RRRRRRRRRRRRRR.",
    "RRRRRRRRRRRRRRRR",
    ".HHHHHHHHHHHHHH.",
    ".HIIIIIIHIIIIIH.",
    ".HIIIIIIHIIIIIH.",
    ".HHHHHHHHIHHHIH.",
    ".HUUHUUHHHJJJHH.",
    ".HUUHUUHHHJJJHH.",
    ".HGGHGGHHHJJGHH.",
    ".HHHHHHHHHJJJHH.",
    ".JIIJIIJHHJJJHH."
  ];
  const bread = [
    "......HHHHH.",
    ".HHHHHGGIGGH",
    "HGGIGGIGGGGH",
    "HGGGGGGHHHH.",
    ".HHHHHH....."
  ];
  const awning = [
    "OOOWWWOOOOWWWOOO",
    "OOOWWWOOOOWWWOOO",
    ".OO.WW.OO.WW.OO."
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
    const wave = Math.sin(frame % 32 * Math.PI / 16);
    const swing = Math.round(wave);
    const lift = Math.round(Math.abs(wave));
    paint(shop, 0, 0);
    for (const x of [5, 10]) {
      dot(x, 1, "H");
      dot(x + swing, 2, "H", 1, 2);
    }
    paint(bread, 2 + swing, 2 - lift);
    paint(awning, 0, 7);
    return canvas;
  };
})();
return bakery_8bit;
},
function(){
const sunflower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    Z: "#ffde1e", G: "#ffbd0d", H: "#582627", J: "#8b4022",
    N: "#37983b", U: "#8bcc3f"
  };
  const stem = [
    "......NN......",
    "......NN....U.",
    "UU....NN..UUU.",
    "UUUU..NN.UUUN.",
    ".UUUN.NNUUNNN.",
    "..NNNNNNNN....",
    "......NN......"
  ];
  const flower = [
    "....ZZZ....",
    ".ZZ.ZZZ.ZZ.",
    ".ZZGZZZGZZ.",
    "..GZHHHZG..",
    "ZZZHHJHHZZZ",
    "ZZZHJHJHZZZ",
    "ZZZHHJHHZZZ",
    "..GZHHHZG..",
    ".ZZGZZZGZZ.",
    ".ZZ.ZZZ.ZZ.",
    "....ZZZ...."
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
    const breeze = Math.sin(frame % 36 * Math.PI / 18);
    stem.forEach((row, j) => {
      const bend = Math.round(breeze * (6 - j) / 6);
      for (let i = 0; i < row.length; i++) dot(i + 1 + bend, 8 + j, row[i]);
    });
    paint(flower, 2 + Math.round(breeze), Math.round(breeze * breeze));
    return canvas;
  };
})();
return sunflower_8bit;
},
function(){
const lifebar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", W: "#fffefd", S: "#acbfe0", B: "#59587b",
    Q: "#271e3e", N: "#1fd659", G: "#ffbf2f"
  };
  const bar = [
    "SSSSSSSSSSS",
    "SQQQQQQQQSS",
    "SQQQQQQQQGS",
    "SQQQQQQQQSS",
    "BBBBBBBBBBB"
  ];
  const heart = [
    ".RR.RR.",
    "RWRRRRR",
    "RRRRRRR",
    "RRRRRRR",
    ".RRRRR.",
    "..RRR..",
    "...R..."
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
    const full = Math.min(7, 2 + Math.floor(t / 6));
    paint(bar, 5, 6);
    dot(7, 7, "N", full, 3);
    if (t >= 6 && t < 33 && t % 6 < 3) {
      const x = 6 + full;
      const y = 7 - (t % 6);
      dot(x, y - 1, "W", 1, 3);
      dot(x - 1, y, "W", 3);
    }
    paint(heart, 0, t >= 30 && t < 34 ? 4 : 5);
    return canvas;
  };
})();
return lifebar_8bit;
},
function(){
const gift_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    F: "#fff1c2", T: "#ffda90", R: "#fd3649", E: "#cf1638",
    P: "#ff9381"
  };
  const box = [
    "FFFFRRRRFFFF",
    "FFFFRRRRFFFF",
    "RRRRRRRRRRRR",
    "RRRRRRRRRRRR",
    "FFFFRRRRFFFF",
    "FFFFRRRRFFFF",
    "FFFFRRRRFFFF"
  ];
  const lid = [
    ".TTTTTRRRRTTTTT.",
    "FFFFFFRRRRFFFFFF",
    "TTTTTTEEEETTTTTT"
  ];
  const left = [
    ".PRR..",
    "RR..R.",
    "R....R",
    ".RRRRR"
  ];
  const right = [
    "..RRP.",
    ".R..RR",
    "R....R",
    "RRRRR."
  ];
  const tails = [
    "..EE..EE..",
    ".EE....EE.",
    "EE......EE"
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
    const t = frame % 36;
    const lift = [0,0,0,1,1,2,2,1,1,0,1,1][t] || 0;
    const spring = [0,1,1,0,0,-1,-1,-1,-1,1,1,0,-1][t] || 0;
    const y = 6 - lift;
    paint(box, 2, 9);
    paint(lid, 0, y);
    paint(tails, 3, y - 1);
    paint(left, 2 + spring, y - 3 + Math.min(0, spring));
    paint(right, 8 - spring, y - 3 + Math.min(0, spring));
    dot(6, y - 1, "R", 4, 2);
    return canvas;
  };
})();
return gift_8bit;
},
function(){
const cloudsync_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#2aa9fc", L: "#63d5ff", W: "#fffefd", A: "#b9f2ff"
  };
  const cloud = [
    ".....LLLL......",
    "....LLLLLL.....",
    "...LLLLLLLL....",
    "...LLLLLLLLLL..",
    ".LLLLLLLLLLLLL.",
    "LLLLLLLLLLLLLLL",
    "LLLUUUUUUUUULLL",
    "LUUUUUUUUUUUUUL",
    ".UUUUUUUUUUUUU.",
    "..UUUUUUUUUUU.."
  ];
  const arrow = [
    "...W...",
    "..WWW..",
    ".WWWWW.",
    "WWWWWWW",
    "..WWW..",
    "..WWW..",
    "..WWW..",
    "..AAA.."
  ];
  const middle = [
    "..W..",
    ".WWW.",
    "WWWWW",
    "..W..",
    "..W..",
    "..A.."
  ];
  const small = [
    ".W.",
    "WWW",
    ".W.",
    ".A."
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
    const t = frame % 36;
    paint(cloud, 0, 0);
    if (t < 11) {
      const lift = [0,0,0,0,0,1,1,1,2,2,3][t];
      paint(arrow, 4, 7 - lift);
    } else if (t < 17) {
      if (t <= 13) paint(middle, 5, t === 13 ? 3 : 4);
      else paint(small, 6, t === 16 ? 3 : 4);
    } else if (t <= 20) {
      paint([".W.", "WWW", ".W."], 6, 3 - Math.floor((t - 17) / 2));
    } else if (t >= 24) {
      if (t <= 26) paint(small, 6, 11 - Math.floor((t - 24) / 2));
      else if (t <= 30) paint(middle, 5, 9 - Math.floor((t - 27) / 3));
      else paint(arrow, 4, 7);
    }
    return canvas;
  };
})();
return cloudsync_8bit;
}
]);
