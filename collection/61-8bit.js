window.pixelBatch("61-8bit",[
function(){
const diver_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", C: "#258ee8", L: "#64ceff", W: "#bcf4ff",
    T: "#ea9647", H: "#733828", G: "#ffbf2f", B: "#59587b"
  };
  const hose = [
    ".TTTT",
    "TH...",
    "TH...",
    "TH...",
    ".TH..",
    "..TH.",
    "...TT"
  ];
  const suit = [
    "..AAAAAAAA..",
    ".TGGGGGGGGT.",
    "AACAAAAAACAA",
    "AACAACCAACAA",
    "TTTHHHGGHTTT",
    "BBBBAAAABBBB",
    "..AAA..AAA..",
    ".BBBB..BBBB.",
    ".BBBB..BBBB."
  ];
  const helmet = [
    "...TTTT....",
    ".TTTTTTTT..",
    "TTTTTGGGGT.",
    "THHTGLCCCG.",
    "HHTTGLWCCCG",
    "HHTTGLCCCCG",
    ".TTTGACCCG.",
    "..HHHGGGG..",
    "...TTTTT..."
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
    const wave = t * Math.PI / 24;
    hose.forEach((row, j) => {
      const bend = Math.round(Math.sin(j / 2) * Math.sin(wave));
      for (let i = 0; i < row.length; i++) dot(1 + i + bend, 4 + j, row[i]);
    });
    paint(suit, 2, 7);
    paint(helmet, 3, 1 + Math.round(0.65 * Math.sin(wave)));
    for (const start of [0,10]) {
      const age = t - start;
      if (age < 0 || age > 32) continue;
      const x = 14 + Math.round(0.5 + 0.45 * Math.sin(age * Math.PI / 10) + (start ? 0.2 : 0));
      const y = 6 - Math.floor(age / 5);
      if (start && age > 2 && age < 30) dot(x - 1, y, "W");
      dot(x, y, start ? "C" : "L");
    }
    return canvas;
  };
})();
return diver_8bit;
},
function(){
const wyvern_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", O: "#ff6b22", Y: "#fff28a",
    G: "#ffbf2f", W: "#fffefd", K: "#251728"
  };
  const body = [
    ".....RRRRR...",
    "....RRRYYYY..",
    "...RRRRYYYYY.",
    "E..RRRRYYYYY.",
    "ERRRRRRGGGYR.",
    ".EERRRRRGRRR.",
    "...RRRR..RRR.",
    "...RRRWW.RRWW"
  ];
  const wing = [
    "E......",
    "EEE....",
    "EOEE...",
    "EOOEE..",
    ".EOOEE.",
    ".EEEEEE",
    "..E..EE"
  ];
  const face = [
    ".Y....Y....",
    ".YYRRRY....",
    "ERYRRRRR...",
    ".RRRWKRRRR.",
    ".RRRKKRRRKR",
    "..RRRRRGGGG",
    "...RYYYYW.."
  ];
  const fire = [
    "..O..",
    ".OGO.",
    "GYYGO",
    ".GOO.",
    "...O."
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
    const breath = Math.min(1, Math.max(0, (t - 3) / 7), Math.max(0, (15 - t) / 5));
    const inhale = Math.round(breath);
    paint(body, 0, 8);
    paint(wing, 1 - inhale, 6 - inhale);
    paint(face, 2 - inhale, 2 - Math.round(1.4 * breath));
    if (t >= 15 && t <= 29) {
      const length = Math.min(5, t - 14, 30 - t);
      fire.forEach((row, j) => {
        for (let i = 0; i < length; i++) {
          const flutter = Math.round(i / 5 * Math.sin(t + i * 0.7));
          dot(12 + i, 5 + j + flutter, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return wyvern_8bit;
},
function(){
const kingfisher_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#3bd7bf", Z: "#10959a", A: "#202e63", K: "#251728",
    W: "#fffefd", O: "#ff6b22", H: "#ea9647", J: "#733828",
    N: "#237942"
  };
  const bird = [
    "....ZZZ........",
    "..ZXXXXXZ......",
    ".ZZXXXXXXZ.....",
    "ZZZOOOWKAZ.....",
    ".ZOOZWKKKKKKKK.",
    "..ZZWWZZWWKKK..",
    "..ZXZZZAWW.....",
    ".ZXXZAOOHH.....",
    ".ZZZAOOOHH.....",
    "ZZZAAOOOH......",
    "AAAAOOOO.......",
    "....H.H........"
  ];
  const branch = [
    "...........JJJJ",
    ".NN.JJJJJJJJ...",
    ".NJJJJ.........",
    "JJ............."
  ];
  const down = [
    "...ZXZZ",
    "..XZZA.",
    ".ZAAA..",
    "AA....."
  ];
  const flat = [
    "XXZZZZ",
    "ZZZAAA",
    "AAA..."
  ];
  const up = [
    "X.....",
    "ZXZZ..",
    "ZZXZZ.",
    "AAAAAA"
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
    const flick = [0,0,0,0,1,3,5,6,5,3,1,0,1,2,1][t] || 0;
    paint(branch, 0, 12);
    if (!flick) paint(down, 0, 9);
    else if (flick < 4) paint(flat, 0, 8);
    else paint(up, 0, 6);
    paint(bird, 2, 1);
    return canvas;
  };
})();
return kingfisher_8bit;
},
function(){
const pickaxe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", B: "#59587b", J: "#aa5128",
    H: "#733828", G: "#ffbf2f", Y: "#fff28a"
  };
  const rest = [
    "...CCCCCC......",
    "..AAAAAAAGG....",
    "......ABBAGG...",
    "........GGGAA..",
    ".......JJGGAAA.",
    "......JJJ...AA.",
    ".....JJJ.....AA",
    "....JJJ......AA",
    "...JJJ........A",
    "..HGG.........B",
    ".HHH..........B",
    "HHH............",
    "HH............."
  ];
  const raised = [
    "..CCCCCGGG....",
    "AAAAAAAAGGG...",
    ".....BBGGAAA..",
    "......JJGGAAA.",
    ".....JJJ...AA.",
    ".....JJ....AAA",
    "....JJJ.....AA",
    "...JJJ.......A",
    "...JJ........B",
    "..HGG.........",
    ".HHH..........",
    ".HH...........",
    "HH............",
    "H............."
  ];
  const halfway = [
    "....CCCCCC....",
    "....AAAAAAG...",
    ".......BAGGG..",
    ".........GGAA.",
    "........JJGAAA",
    "......JJJJ..AA",
    ".....JJJ....AA",
    "...JJJJ......A",
    "..JGG.......AA",
    ".HHH........AB",
    "HHH.........B.",
    "HH..........B."
  ];
  const hit = [
    "....CC.......",
    ".....ACC.....",
    "......AAAC...",
    ".......AAAC..",
    "........BAAG.",
    ".........GGGA",
    ".........JGGA",
    ".......JJJAAA",
    "....JJJJJ..AA",
    "..JGGJ.....AA",
    "HHHH.......AA",
    "HH.........AA",
    "..........AB.",
    "..........AB.",
    ".........BB.."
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
    const strike = [0,0,-1,-1,-1,-1,-1,0,1,2,2,2,2,2,2,2,2,1,1,0,0][t] || 0;
    if (strike < 0) paint(raised, 1, 1);
    if (strike === 0) paint(rest, 0, 2);
    if (strike === 1) paint(halfway, 0, 2);
    if (strike === 2) paint(hit, 1, 0);
    const age = t - 10;
    if (age >= 0 && age < 6) {
      for (const [dx,dy] of [[-2,-1],[1,-2],[2,-1]]) {
        const x = 11 + Math.round(dx * age / 3);
        const y = 14 + Math.round((dy * age - Math.min(age, 3)) / 3);
        dot(x, y, age < 2 ? "Y" : "G");
      }
    }
    return canvas;
  };
})();
return pickaxe_8bit;
},
function(){
const ramen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", R: "#f43c49", W: "#fffefd", O: "#ff6b22",
    T: "#ca7026", P: "#f39964", H: "#733828", Y: "#fff28a",
    C: "#daeaff"
  };
  const bowl = [
    "..VVV.VV.......",
    "..VVVVVV.......",
    ".RVVVVVVWRRRR..",
    "RWWWWWTTTWPPPWR",
    "RWOOOWTTPPHPPTR",
    "RWWWWWTTPPPPHTR",
    "WRRTTTTTTTTTRRW",
    ".WWRRRRRRRRRWW.",
    ".CWWWWWWWWWWW..",
    "..CWWWWWWWWW...",
    "...CCWWWWWW....",
    ".....RRRRR....."
  ];
  const sticks = [
    "........HH",
    "......HHH.",
    "....HHH.HH",
    "..HHH.HHH.",
    "HH..HHH...",
    "..HHH.....",
    "HH........"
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
    const lift = Math.round(1.5 - 1.5 * Math.cos(t * Math.PI / 24));
    paint(bowl, 0, 4);
    paint(sticks, 6, 3 - lift);
    for (let y = 6 - lift; y <= 9; y++) {
      if (y > 6 - lift) dot(6, y, "Y");
      dot(8, y, "Y");
      if (y <= 8) dot(10, y, "Y");
    }
    return canvas;
  };
})();
return ramen_8bit;
},
function(){
const rocker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", T: "#ea9647", R: "#f43c49",
    M: "#7e1933"
  };
  const level = [
    ".JJJJJJJJ........",
    "..J.J.J.J........",
    "..J.J.J.J........",
    "..J.J.J.J........",
    "...J.J.J.J.......",
    "...J.J.J.J.......",
    "...JJJJJJJJJJ....",
    "...H.......J.....",
    "...HRRRRRRRJRR...",
    "...HMMMMMMMJMM...",
    "...JJJJJJJJJJJ...",
    "....J.J....J.J...",
    "....J.J....J.J.HH",
    ".T..JJHHHHHJ.JTT.",
    "..TTTJJJJJJJTT..."
  ];
  const forward = [
    "..JJJJ...........",
    "...JJJJJJJ.......",
    "...J.J.J.J.......",
    "...J.J.J.J.......",
    "...J.J.J.J.......",
    "...J.J.J.J.......",
    "...JJJJJJJ.......",
    "...H....JJJJJJ...",
    "...HRRRR...J.....",
    "...HMMMRRRRJRR...",
    "...JJJJMMMMJMM...",
    "....J.JJJJJJJJ...",
    ".T..J.J....J.J...",
    "..TTJJHHHHHJ.JHHH",
    "....TTTJJJJJJJTT."
  ];
  const backward = [
    "....JJJJ.........",
    "JJJJJJ.J.........",
    ".J.J.J.J.........",
    ".J.J.J.J.........",
    "..J.J.J.J........",
    "..J.J.J.J........",
    "...J.J.JJJJJJ....",
    "...JJJJJ...J.....",
    "...H...RRRRJRR...",
    "...HRRRMMMMJMM...",
    "...HMMMJJJJJJJ...",
    "...JJJJJ...J.J...",
    "....J.J....J.J.TT",
    "....J.JHHHHJTTT..",
    ".TTTTJJJJJTT....."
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
    const wave = Math.sin(frame % 48 * Math.PI / 24);
    const lean = Math.round(wave);
    paint([backward, level, forward][lean + 1], 0, lean > 0 ? 0 : 1);
    return canvas;
  };
})();
return rocker_8bit;
},
function(){
const tram_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", K: "#251728", B: "#59587b", N: "#237942",
    V: "#154336", F: "#fff2ce", L: "#64ceff", Y: "#fff28a",
    W: "#fffefd", R: "#f43c49"
  };
  const car = [
    ".....AAAAA.......",
    ".....A...A.......",
    "....A.....A......",
    ".AAAAAAAAAAAAAAA.",
    "VVVVVVVVVVVVVVVVV",
    "FFFFFFFFFFFFVFFFF",
    "FLLFLLFLLFLLVLLLF",
    "FLLFLLFLLFLLVLLLF",
    "FFFFFFFFFFFFVFFFF",
    "NNNNVNNNNNNNNNYYN",
    "RNNNVNNNNNNNNNYYN",
    "VVVVVVVVVVVVVVVVV"
  ];
  const wheel = [
    ".K.",
    "KBK",
    ".K."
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
    const angle = t * Math.PI / 8;
    for (const x of [2,5,11,14]) {
      paint(wheel, x - 1, 13);
      for (const side of [-1,1]) {
        dot(x + side * Math.round(Math.cos(angle)), 14 + side * Math.round(Math.sin(angle)), "A");
      }
    }
    paint(car, 0, 1);
    for (let j = 0; j < 2; j++) {
      const x = 18 - Math.floor(t * 0.42) - j;
      if (car[6 + j][x] === "L") dot(x, 7 + j, "W");
    }
    return canvas;
  };
})();
return tram_8bit;
},
function(){
const lotus_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", L: "#adec55", R: "#de4180",
    P: "#ff90b5", F: "#ffcedc", Y: "#fff28a", G: "#ffbf2f"
  };
  const leaf = [
    "....LLLLUUU....",
    "..LLLLLLLLUUU..",
    ".LLLUULLLLLLUU.",
    "ULULLLLLLUUUUUU",
    "UUUULLLUU......",
    ".NUUUUUUUUU....",
    "..NNNNNUUUUUU..",
    "....NNNNNNN...."
  ];
  const rear = [
    "....P....",
    "...PFP...",
    "R..PPP..R",
    "RRPPPPPRR",
    ".RRRRRRR.",
    "..RRRRR.."
  ];
  const seeds = [
    ".YYY.",
    "GGGGG"
  ];
  const closed = [
    "..F",
    ".FP",
    ".PP",
    "PRP",
    "PRP",
    ".PR"
  ];
  const budding = [
    "F...",
    "FP..",
    ".PP.",
    ".PRP",
    "..PR",
    "..RR"
  ];
  const wide = [
    "FPP...",
    ".FPP..",
    ".PPRP.",
    "..RRRP"
  ];
  const center = [
    "F...",
    "FP..",
    "FPP.",
    ".PPP",
    ".RRP"
  ];
  const half = [
    "F...",
    "FF..",
    ".PP.",
    ".PPP",
    "..PP"
  ];
  const open = [
    "FP...",
    ".FP..",
    ".FPP.",
    "..PPP"
  ];
  const front = [
    ".R..P..R",
    ".RPPFPPR",
    "..RRRRR."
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

  function pair(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(x + i, y + j, row[i]);
        dot(14 - x - i, y + j, row[i]);
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave = (1 - Math.cos((t + 32) * Math.PI / 32)) / 2;
    const outer = Math.round(2 * Math.min(1, wave * 1.55));
    const inner = Math.round(2 * Math.max(0, (wave - 0.25) / 0.75));
    paint(leaf, 0, 5);
    paint(rear, 3, 1);
    paint(seeds, 5, 5);
    pair([closed, budding, wide][outer], [4,2,0][outer], [3,3,5][outer]);
    pair([center, half, open][inner], [4,3,1][inner], [2,2,3][inner]);
    dot(5, 7, "R", 5);
    paint(front, 3, 7);
    return canvas;
  };
})();
return lotus_8bit;
},
function(){
const healburst_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4db349", L: "#adec55", W: "#fffefd", Y: "#fff28a"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age = (frame + 12) % 40;
    if (age < 26) {
      const span = [2,3,4,5][Math.floor(age / 3)] || 4;
      const arm = span < 5 ? 1 : 2;
      for (let j = -span; j <= span; j++) {
        for (let i = -span; i <= span; i++) {
          if (Math.min(Math.abs(i), Math.abs(j)) > arm) continue;
          const fade = ((7 + i) * 7 + (7 + j) * 13) % 8;
          if (age < 19 + fade) dot(7 + i, 7 + j, age >= 16 ? "W" : "U");
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      const climb = (age + 9 * i) % 40;
      const x = (i % 2 ? 13 : 1) + Math.round(0.7 * Math.cos(climb * Math.PI / 10));
      const y = 14 - Math.round(0.35 * climb);
      if (climb > 4 && climb < 35 && i % 3 === 0 && x > 0 && x < 14) {
        dot(x, y - 1, "L", 1, 3);
        dot(x - 1, y, "L", 3);
        dot(x, y, "Y");
      } else dot(x, y, "L");
    }
    if (age >= 20) {
      const k = age - 20;
      for (let i = 0; i < 13; i++) {
        const x = 7 + Math.round((1.6 + k * 0.17) * Math.cos(2.4 * i));
        const y = 8 + Math.round(3 * Math.sin(2.4 * i) - k * 0.3);
        if (y >= 0 && k < 14 + i % 6) dot(x, y, i % 2 ? "L" : "W");
      }
    }
    return canvas;
  };
})();
return healburst_8bit;
},
function(){
const download_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", B: "#258ee8", G: "#4db349", W: "#fffefd"
  };
  const tray = [
    "AA...........AA",
    "AA...........AA",
    "AA...........AA",
    "AAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAA"
  ];
  const arrow = [
    "....BBB....",
    "....BBB....",
    "....BBB....",
    "....BBB....",
    "....BBB....",
    "BBBBBBBBBBB",
    ".BBBBBBBBB.",
    "..BBBBBBB..",
    "...BBBBB...",
    "....BBB....",
    ".....B....."
  ];
  const check = [
    "...........G.",
    "..........GGG",
    ".........GGG.",
    ".G......GGG..",
    "GGG....GGG...",
    ".GGG..GGG....",
    "..GGGGGG.....",
    "...GGGG......",
    "....GG......."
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
    const drop = [0,0,0,0,0,1,2,3,4,5,6,5,4,3,3,3][t] || 0;
    const bounce = [1,2,3,2,1][t - 8] || 0;
    paint(tray, 0, 9 + Math.round(bounce / 3));
    if (t < 16 || t >= 44) {
      paint(arrow, 2, Math.round(drop / 2.5));
    } else {
      const spring = [1,0,0,-1,-1][t - 16] || 0;
      paint(check, 1, 2 + spring);
      if (t > 18 && t < 26) {
        const r = Math.abs(t - 22) <= 1 ? 1 : 0;
        dot(12 - r, 3, "W", 1 + r * 2);
        dot(12, 3 - r, "W", 1, 1 + r * 2);
      }
    }
    return canvas;
  };
})();
return download_8bit;
}
]);
