window.pixelBatch("91-8bit",[
function(){
const miko_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#bf1c39",
    I: "#ffdab3", G: "#ffbf2f", H: "#733828", X: "#3bd7bf",
    P: "#9c6cfa", V: "#7241b1"
  };
  const hair = [
    ".WWWW",
    "WWKWW",
    ".KKKK",
    ".KKKK",
    ".KKKK",
    "KKKK.",
    "KKKK.",
    "KK..."
  ];
  const dress = [
    "...WRWRWW..",
    "..WWWRWWWW.",
    ".WWWWWWWWWW",
    ".WWIRRRRWWW",
    ".WWRRRRR.WW",
    "...RMRRRR..",
    "..RRMRRMRR.",
    "..RRMRRMRR.",
    ".RRRMRRMRRR",
    "...HH..HH.."
  ];
  const face = [
    "...KKKKK...",
    ".KKKKKKKK..",
    "KKKKKKKKKK.",
    "KKKKIIIIII.",
    "KWWKIIKIIKI",
    "KKKKIIKIIKI",
    ".KKKIRIIIR.",
    "..KKIIIII..",
    "...K......."
  ];
  const bells = [
    "..G..",
    ".GHG.",
    ".GHG.",
    "HHHHH",
    "GHGHG",
    "..H..",
    "..H..",
    ".III.",
    "..H.."
  ];
  const silk = [
    "..V..",
    ".XGP.",
    "RXGPV",
    "RXGPV",
    "R.G.V"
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
    const shake = t < 19 ? Math.sin(t * Math.PI / 3) : 0;
    paint(hair, 0, 5);
    paint(dress, 1, 7);
    paint(face, 1, 0);
    silk.forEach((row, j) => {
      const sway = Math.round(j * 0.32 * Math.sin(t * Math.PI / 6 - j / 2));
      for (let i = 0; i < row.length; i++) dot(11 + i + sway, 11 + j, row[i]);
    });
    bells.forEach((row, j) => {
      const tilt = Math.round((7 - j) * (0.1 + 0.17 * shake));
      for (let i = 0; i < row.length; i++) dot(11 + i + tilt, 2 + j, row[i]);
    });
    return canvas;
  };
})();
return miko_8bit;
},
function(){
const hermit_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", T: "#ea9647", H: "#733828", J: "#aa5128",
    W: "#fffefd", L: "#64ceff", K: "#251728", R: "#f43c49",
    E: "#bf1c39", C: "#daeaff"
  };
  const shell = [
    "..RRR......",
    "..HJHGG....",
    ".GGGGGGGG..",
    ".GGHHHGTGG.",
    "GGHLHLHGJGG",
    "GGHHHHHGJGG",
    "GGHLHLHGJJH",
    ".GGHHHGGJJH",
    ".JGGGGGJJJH",
    "..JJTTTJJJ.",
    "....JJJ...."
  ];
  const crab = [
    "....RRRRRRRR.",
    "..RRRRRRRE.RR",
    ".RREERRRERRRR",
    "RREEREERERRR.",
    "R..R..R..EE.."
  ];
  const eyes = [
    "WW..WW",
    "WK..WK",
    "ER..ER",
    ".R...R",
    ".R...R"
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
    const stretch = Math.min(1, Math.max(0, (t - 5) / 7), Math.max(0, (31 - t) / 6));
    paint(shell, 0, 3);
    if (t >= 9 && t <= 25) {
      const age = t - 9;
      const x = 3 - Math.round(age / 6);
      const y = 2 - Math.floor(age / 7);
      if (age < 13) paint([".W", "CCW"], x, y - 1);
      else dot(x, y, "C");
    }
    paint(eyes, 9, 9 - Math.round(2 * stretch));
    paint(crab, 3, 11);
    return canvas;
  };
})();
return hermit_8bit;
},
function(){
const whale_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    B: "#258ee8", A: "#2a56ae", L: "#64ceff", K: "#251728",
    W: "#fffefd", S: "#acbfe0", P: "#ff8980"
  };
  const body = [
    ".....BBBBBB..",
    "...BBBBBBBBB.",
    "..BBBBBBBBBBB",
    "..BBBBBBBKBBB",
    "BBBBBBBBBKBBB",
    ".BBBBBBBPPBBW",
    ".AAABAAWWWWW.",
    "..AAAAWSWWSW.",
    "....AWWWWW...",
    "......SSS...."
  ];
  const tail = [
    "....B.",
    "L..BB.",
    "LL.BB.",
    "BBBB..",
    ".AAA..",
    "..AA..",
    "...AAA"
  ];
  const splash = [
    ".LL...LL.",
    "L..L.L..L",
    "...LLL...",
    "....L....",
    "....L...."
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
    const swing = Math.sin(t * Math.PI / 20);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const tilt = Math.round((i - 5) * 0.29 * swing);
        dot(i, 4 + j + tilt, row[i]);
      }
    });
    paint(body, 3, 5);
    const spray = (t + 9) % 40;
    if (spray < 20) {
      const height = Math.min(5, spray + 1, 20 - spray);
      if (height < 3) dot(9, 5 - height, "L", 1, height);
      else if (height < 5) paint(["LL.LL", ".LLL.", "..L.."], 7, 5 - height);
      else paint(splash, 5, 0);
      if (height === 4) dot(9, 4, "L");
    }
    if (spray >= 7 && spray < 19) {
      const y = 2 + Math.floor((spray - 7) ** 2 / 35);
      dot(5, y, "L");
      dot(13, y, "L");
    }
    return canvas;
  };
})();
return whale_8bit;
},
function(){
const shuriken_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", S: "#8893b6", G: "#ffbf2f",
    R: "#f43c49", W: "#fffefd"
  };
  const core = [
    ".GGG.",
    "GRRRG",
    "GRRRG",
    "GRRRG",
    ".GGG."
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

  // 一枚の刃が四分の一周する間の、各段の左端と幅。
  const blades = [
    [[-1,1],[-1,3],[-1,4],[-1,4],[-2,5],[-2,5]],
    [[0,1],[0,3],[0,4],[0,4],[-1,5],[-2,6],[3,1]],
    [[1,1],[1,3],[1,4],[1,4],[0,5],[-1,6],[2,2]],
    [[2,1],[2,3],[2,4],[1,5],[1,5],[0,5],[2,3],[3,1]],
    [[0,0],[4,1],[3,3],[2,4],[2,4],[1,5],[2,3],[3,2]],
    [[0,0],[0,0],[5,1],[4,3],[3,4],[1,5],[2,4],[2,4],[3,2]],
    [[0,0],[0,0],[0,0],[6,1],[4,3],[3,4],[2,5],[2,4],[2,4],[2,2]],
    [[0,0],[0,0],[0,0],[0,0],[6,2],[4,4],[2,5],[2,5],[2,4],[2,3]]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase = frame % 32 % 8;
    const tip = blades[phase];
    tip.forEach(([start, width], j) => {
      for (let i = 0; i < width; i++) {
        let x = start + i, y = j - 7;
        for (let turn = 0; turn < 4; turn++) {
          dot(7 + x, 7 + y, i === 0 ? "C" : i === width - 1 ? "S" : "A");
          [x,y] = [-y,x];
        }
      }
    });
    paint(core, 5, 5);
    if (phase >= 1 && phase <= 5) {
      const angle = phase * Math.PI / 16 - 0.24;
      const x = 7 + Math.round(6 * Math.sin(angle));
      const y = 7 - Math.round(6 * Math.cos(angle));
      const r = phase >= 2 && phase <= 4 ? 1 : 0;
      dot(x - r, y, "W", r * 2 + 1);
      dot(x, y - r, "W", 1, r * 2 + 1);
    }
    return canvas;
  };
})();
return shuriken_8bit;
},
function(){
const melonsoda_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", H: "#733828", W: "#fffefd", F: "#fff2ce",
    U: "#4db349", L: "#adec55", B: "#64ceff", C: "#9cffe7"
  };
  const cup = [
    "BLLLLLLLLLB",
    "BLLLLLLLLLB",
    "BLLLLLLLLLB",
    "BLLLLLLLLLB",
    ".BLLLLLLLB.",
    ".BULLLLLUB.",
    "..BUUUUUB..",
    "...BBBBB...",
    ".....B.....",
    ".....B.....",
    "...BBBBB..."
  ];
  const straw = [
    "....R",
    "...W.",
    "...R.",
    "..W..",
    "..R..",
    ".W...",
    ".R...",
    "W...."
  ];
  const ice = [
    "......H",
    "...RRH.",
    ".WWRRR.",
    "WWWWWWW",
    "FWWWWWF",
    ".FFFFF."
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
    paint(cup, 2, 5);
    for (let i = 0; i < 9; i++) {
      const y = 11 - Math.floor(((t + i * 7) % 24) / 3);
      const x = 4 + (i * 5) % 7 + Math.round(0.6 * Math.sin((t + i * 8) * Math.PI / 12));
      if (y >= 6 && /[LU]/.test(cup[y - 5][x - 2])) dot(x, y, i % 3 ? "C" : "W");
    }
    paint(straw, 10, 1);
    paint(ice, 4, 1 + Math.round(0.7 * Math.sin(t * Math.PI / 24)));
    return canvas;
  };
})();
return melonsoda_8bit;
},
function(){
const excavator_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#acbfe0", L: "#64ceff",
    A: "#202e63", G: "#ffbf2f", O: "#ca7026", R: "#f43c49"
  };
  const cab = [
    "..GGGGG...",
    "..GLLALG..",
    "..GLLALG..",
    "..GLLALG..",
    ".GAAAAAG..",
    "RGOGOGGGG.",
    "GGGGGGGGG.",
    ".OOOOOOO..",
    "..KKKKK...",
    ".KKKKKKKK.",
    "KSKSKSKSKK",
    ".KKKKKKKK."
  ];
  const reach = [
    "....GGG....",
    "...GGOGG...",
    "..GGG.SGG..",
    "..GG...GG..",
    ".GGS....GG.",
    "GGS.....SGG",
    "GG.......SG",
    "O.........."
  ];
  const rising = [
    "...GGG....",
    "..GGOGG...",
    "..GG.SGG..",
    ".GG...GG..",
    ".GGS...GG.",
    "GGS....GG.",
    "GGS....SGG",
    "GO......SG",
    "O........."
  ];
  const upright = [
    "..GGG...",
    "..GOGG..",
    ".GGS.GG.",
    ".GGS.GG.",
    ".GGS.SG.",
    "GGS...GG",
    "GGS...GG",
    "GG....SG",
    "O......."
  ];
  const down = [
    "....SS",
    "...SBB",
    "B..SBB",
    ".BBBB.",
    "..BB.."
  ];
  const cupped = [
    "...SS",
    "B.SBB",
    "BBSBB",
    ".BBB."
  ];
  const curl = [
    "B..SS",
    "B.SBB",
    "BBSBB",
    ".BBB."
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
    const t = frame % 56;
    const lift = Math.sin(t * Math.PI / 56) ** 2;
    const curlAmount = Math.max(0, Math.sin((t + 2) * Math.PI / 56));
    const pose = Math.round(2 * lift);
    const scoop = Math.round(2 * curlAmount);
    paint(cab, 0, 3);
    paint([reach, rising, upright][pose], 6, pose ? 1 : 2);
    paint([down, cupped, curl][scoop], [11,10,8][pose] + (scoop ? 1 : 0), 9 - (scoop === 2 ? 1 : 0));
    return canvas;
  };
})();
return excavator_8bit;
},
function(){
const gramophone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", R: "#f43c49", S: "#8893b6"
  };
  const player = [
    "....GGGG........",
    "..GGGO..........",
    ".GG.............",
    ".G..KKKKKK......",
    ".GKKKKKKKKKK....",
    ".KKKKRRRKKKKK...",
    "JJKKKKKKKKKKJJ..",
    "JJJJKKKKKKJJJJ..",
    "HGHHHHHHHHHHGH..",
    "HGHJJGGGGJJHGH.G",
    "HGHJJJJJJJJHGHGG",
    "JJJJJJJJJJJJJJ..",
    ".HH........HH..."
  ];
  const horn = [
    ".....GGG....",
    "...GGYYGGG..",
    "..GGYOOOOGG.",
    ".GGYOHHHHOOG",
    "GGGGOHHHHHOG",
    "OOGGGOJHHJOG",
    "...OGGOJJOGG",
    ".....GGGGGG."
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
    const t = frame % 64;
    paint(player, 0, 3);
    const phase = t * Math.PI / 8;
    for (const side of [-1,1]) {
      const x = 6 + side * Math.round(3 * Math.cos(phase));
      const y = 8 + side * Math.round(Math.sin(phase));
      dot(x, y, "S", 2);
    }
    const inward = Math.min(t / 54, (64 - t) / 10);
    const x = 10 - Math.round(2 * inward);
    const y = t > 54 ? 8 : 9;
    dot(x, y, "O", 13 - x);
    dot(x, y, "S");
    dot(12, 8, "G", 2, 2);
    paint(horn, 4, 0);
    return canvas;
  };
})();
return gramophone_8bit;
},
function(){
const rating_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", S: "#8893b6", G: "#ffbf2f", W: "#fffefd"
  };
  const empty = [
    "..A..",
    "AAAAA",
    ".ASA.",
    ".A.A."
  ];
  const full = [
    "..G..",
    "GGGGG",
    ".GGG.",
    ".G.G."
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
    const stage = (frame + 38) % 60;
    for (let i = 0; i < 3; i++) {
      const age = stage - (6 + i * 10);
      const hop = [0,-1,-1,-2,-1,-1,0,1,0][age] || 0;
      const x = i * 6;
      const y = (i === 1 ? 5 : 7) + hop;
      paint(age >= 0 ? full : empty, x, y);
      if (age > 2 && age < 9) {
        dot(x + 3, y + 1, "W");
        if (age === 5) {
          dot(x + 3, y, "W", 1, 3);
          dot(x + 2, y + 1, "W", 3);
        }
      }
    }
    return canvas;
  };
})();
return rating_8bit;
},
function(){
const paintbrush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", O: "#ea9647", H: "#733828", S: "#acbfe0",
    C: "#daeaff", Z: "#10959a", X: "#3bd7bf", Q: "#0b5263"
  };
  const brush = [
    "..........JJ",
    ".........JOJ",
    "........JOJ.",
    ".......JOJ..",
    "......JOJ...",
    ".....CCJ....",
    "....CCSS....",
    "...HOSS.....",
    "..HOJH......",
    "..XZHH......",
    ".XXZQ.......",
    "ZXZQ........"
  ];
  const stroke = [
    "..ZZZZZ..",
    ".XXXXXXX.",
    "ZZZZZZZZZ"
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
    const phase = (frame + 23) % 48;
    const draw = Math.min(1, phase / 23);
    const lift = Math.max(0, Math.min(1, (phase - 23) / 6, (48 - phase) / 7));
    const retreat = Math.max(0, Math.min(1, (phase - 32) / 12));
    const x = Math.round(5 * (draw - retreat));
    const limit = Math.round(draw * 9);
    const erase = Math.max(0, phase - 37);
    stroke.forEach((row, j) => {
      for (let i = erase; i < limit; i++) dot(i, 12 + j, row[i]);
    });
    paint(brush, x, 3 - Math.round(2 * lift + 0.55 * Math.sin(draw * Math.PI)));
    return canvas;
  };
})();
return paintbrush_8bit;
},
function(){
const paperplane_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", L: "#64ceff", B: "#258ee8"
  };
  const plane = [
    ".............W",
    "..........WWWL",
    "........WWWWLL",
    ".....WWWWWLWWL",
    "...WWWWWCLWWL.",
    "WWWWWWCCLWWWL.",
    ".WWWCCLLWWWCL.",
    "...CLLWWWWCC..",
    "....BLCCWWCL..",
    "....BLCCCLL...",
    "....BLC..CL...",
    "....BC....L..."
  ];
  const wake = [
    ".LLL.",
    ".....",
    "LLL..",
    ".....",
    "..LL."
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
    const arc = t * Math.PI / 20;
    const rush = Math.max(0, Math.sin(arc));
    const x = 2 + Math.round(rush * rush);
    const y = 3 + Math.round(-1.4 * rush * rush + 0.7 * Math.sin(2 * arc));
    if (t < 22 || t > 34) {
      paint(wake, 1 - Math.round(rush), 11 - Math.round(rush));
    }
    paint(plane, x, y);
    return canvas;
  };
})();
return paperplane_8bit;
}
]);
