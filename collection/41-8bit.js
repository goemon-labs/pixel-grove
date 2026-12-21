window.pixelBatch("41-8bit",[
function(){
const alchemist_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", O: "#ca7026", J: "#aa5128", G: "#ffbf2f",
    I: "#ffdab3", K: "#251728", C: "#bcf4ff", W: "#fffefd",
    Z: "#10959a", U: "#4db349", L: "#adec55"
  };
  const coat = [
    "..ZWWWWWZ.",
    ".ZZWJJJWZZ",
    ".ZZJJJJJZZ",
    ".HHWJJJWHH",
    ".HHJGGGJHH",
    ".ZJJJJJJJZ",
    ".WJJJJJJJW",
    "..HHH.HHH.",
    "..HHH.HHH."
  ];
  const head = [
    ".....H.......",
    "...HHHHHH....",
    ".HHOOOOOHH...",
    "HOOOHHHHHOH..",
    "HHHHHIIIIIH..",
    "HHHHGGGIIGGG.",
    ".HIGWCKGGWCKG",
    ".HIGCCKGIGCKG",
    "..HIGGGIIGGG.",
    "....IIIIII..."
  ];
  const flask = [
    ".CCC.",
    "..C..",
    "..C..",
    ".CCC.",
    "CCLLC",
    "CUUUC",
    ".UUU."
  ];
  const hand = [
    "GHJH",
    "HJJJ",
    ".HH."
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
    const lift = t >= 5 && t <= 20 ? 1 : 0;
    paint(coat, 0, 8);
    dot(9, 10 - lift, "Z", 4, 2);
    paint(head, 0, 0);
    paint(flask, 12, 5 - lift);
    paint(hand, 10, 10 - lift);
    for (const [start, x] of [[7,14],[12,15],[17,13]]) {
      const age = t - start;
      if (age < 0 || age >= 11) continue;
      const y = 3 - Math.floor(age / 3);
      dot(x + Math.round(0.6 * Math.sin(age / 2)), y, age < 8 ? "U" : "L");
    }
    return canvas;
  };
})();
return alchemist_8bit;
},
function(){
const wisp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#7241b1", H: "#9c6cfa", B: "#258ee8", L: "#64ceff",
    W: "#fffefd"
  };
  const fire = [
    "...P.........",
    "...PP......P.",
    "...PHP....PP.",
    "P..PHHHPPPHP.",
    "PPHHHBHHHHP..",
    ".PHHBBBHHPHP.",
    ".PHBBLLBBBHP.",
    "PHBBLLLLLLBHP",
    "PHBLLLLLLLLBP",
    "PHBLLLLLLLLBP",
    ".PBBLLLLLLBBP",
    ".PHBBLLLLBBP.",
    "..PPBBBBBBP..",
    "....PPPPP...."
  ];
  const eyes = [
    "W...W",
    "W...W",
    "W...W"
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
    const phase = frame % 36 * Math.PI / 18;
    const x = 2 + Math.round(0.65 * Math.cos(phase));
    const y = 1 + Math.round(0.8 * Math.sin(phase));
    fire.forEach((row, j) => {
      const tail = Math.round(Math.max(0, 7 - j) / 5 * Math.sin(j / 2 - 2 * phase));
      for (let i = 0; i < row.length; i++) dot(x + i + tail, y + j, row[i]);
    });
    paint(eyes, x + 6, y + 8);
    dot(x - 1, 6 + Math.round(Math.cos(phase)), "H");
    dot(x + 13, y + 3 + Math.round(Math.sin(2 * phase)), "P");
    return canvas;
  };
})();
return wisp_8bit;
},
function(){
const turtle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    I: "#ffdf9e", K: "#251728", P: "#ff8980"
  };
  const turtle = [
    "....NNNN.......",
    "...NUUUNN..UUU.",
    "..UNUUUNUULUKUU",
    ".UUUNNNUUULUKUU",
    ".UUNUUUNUUNPUUU",
    ".NNNUUUNNNIIII.",
    ".LLLLLLLLN.....",
    "UUUIIIIIII.....",
    "VN............."
  ];
  const far = [
    "VVVV...",
    ".VVVV..",
    ".VVVVV.",
    "...VVVV"
  ];
  const back = [
    "....UNN",
    "..UUUNN",
    ".UUNNN.",
    "UUNN...",
    "NN....."
  ];
  const middle = [
    "...UNN",
    "..UUUN",
    ".UUNN.",
    ".UNN..",
    "UN....",
    "N....."
  ];
  const front = [
    ".UNN.",
    ".UUNN",
    ".UUNN",
    ".UUN.",
    ".UN..",
    ".N...",
    ".N..."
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
    const phase = frame % 40 * Math.PI / 20;
    const stroke = Math.round(Math.sin(phase));
    const x = 1 + stroke;
    const y = 3 + Math.round(0.65 * Math.cos(phase));
    paint(far, x + 7, y + 6 - Math.round(Math.sin(phase + 0.6)));
    paint(turtle, x, y);
    paint([front, middle, back][stroke + 1], x + 4 - stroke, y + 6);
    return canvas;
  };
})();
return turtle_8bit;
},
function(){
const gauntlet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", G: "#ffbf2f", A: "#acbfe0",
    C: "#daeaff", B: "#59587b", U: "#2a56ae"
  };
  const cuff = [
    "...JJJ....",
    "..JJJJJJ..",
    ".JJJJJJJJ.",
    "JGJJJJJJJJ",
    "HHGGJJJJJ.",
    "...HGGJJH.",
    ".....HGGH.",
    ".......H.."
  ];
  const palm = [
    "....CCC....",
    "...CCCAAA..",
    "..CAAAAAAA.",
    ".CAAAGGAAAA",
    ".AAAGUUGAAA",
    "..AAAGGAAAB",
    "...BAAAABB.",
    ".....BBB..."
  ];
  const open = [
    "...CC........",
    "..CAA.CC.....",
    "..BB.CAA.CC..",
    ".AA..BB.CAA..",
    "CCB.AA..BB.CC",
    "AABCCB.AA.CAA",
    ".B.AABCCB.BB.",
    "...BB.AABCA..",
    "......BBBAB.."
  ];
  const bend = [
    "..CC........",
    ".CAA.CC.....",
    ".BB.CAA.CC..",
    "CCB.BB.CAA..",
    "AABCCB.BB.CC",
    "..BAABCCBCAB",
    "....BBAABBB.",
    ".......BB..."
  ];
  const closed = [
    ".CC.........",
    "CCA.CC......",
    "AABCCA.CC...",
    ".BBAABCCA.CC",
    "...BBAABCAC.",
    ".......BABB."
  ];
  const thumb = [
    "....CC",
    "...CAA",
    "..ABB.",
    ".CAA..",
    "AAB..."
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
    const grip = t < 5 || t >= 20 ? 0 : t < 7 || t >= 18 ? 1 : 2;
    paint(cuff, 0, 8);
    paint(palm, 1, 4);
    paint([open, bend, closed][grip], 4, grip);
    paint(thumb, 10 - grip, 7 + Math.floor(grip / 2));
    return canvas;
  };
})();
return gauntlet_8bit;
},
function(){
const coffee_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", J: "#aa5128", H: "#733828",
    F: "#fff2ce"
  };
  const cup = [
    "...WWWWWW...",
    ".WWJJJJJJWW.",
    "WJJFFJJFFJJW",
    "WJJFFFFFFJJW",
    "WJJJFFFFJJJW",
    "WWJJJFFJJJWW",
    "WWWWHHHHWWWW",
    "CWWWWWWWWWWW",
    ".CWWWWWWWWW.",
    ".CWWWWWWWWW.",
    "..CWWWWWWW..",
    "...CCCCCC..."
  ];
  const handle = [
    "WWWWW.",
    "W...WW",
    "W...WW",
    "W..WC.",
    "WWWC.."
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
    paint(handle, 10, 8);
    paint(cup, 0, 4);
    const t = frame % 32;
    for (const [x, delay] of [[4,0],[7,16]]) {
      const age = (t + delay) % 32;
      for (let j = 0; j < 4; j++) {
        if (j * 3 < 8 - age || j * 3 > 30 - age) continue;
        const wave = Math.round(0.7 * Math.sin((age + 6 * j) * Math.PI / 16));
        const y = 2 + j - Math.floor(age / 9);
        if (y >= 0 && y < 4) dot(x + wave, y, "C");
      }
    }
    return canvas;
  };
})();
return coffee_8bit;
},
function(){
const piano_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", D: "#482333", K: "#251728",
    G: "#ffbf2f", W: "#fffefd", S: "#acbfe0"
  };
  const piano = [
    "JJJJJJJJJJJJJJJJJ",
    ".HHHHHHHHHHHHHHH.",
    ".HJDDHHHHHHHDDJH.",
    ".HJHHHHHHHHHHHJH.",
    ".HHHHHHHGGHHHHHH.",
    "HHDDDDDDDDDDDDDHH",
    "JJDDDDDDDDDDDDDJJ",
    "JJDDDDDDDDDDDDDJJ",
    "JJDDDDDDDDDDDDDJJ",
    "JJJJJJJJJJJJJJJJJ",
    ".JJDDHHHHHHHDDJJ.",
    ".JJDDHHHHHHHDDJJ.",
    ".JJDDDDDDDDDDDJJ.",
    ".HH...G.G.G...HH.",
    ".HH...G.G.G...HH."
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
    paint(piano, 0, 1);
    const t = frame % 48;
    const note = [2,4,6,9,8,6,4,5][Math.floor(t / 6)];
    for (let i = 0; i < 13; i++) {
      const down = note === i && t % 6 < 4;
      dot(2 + i, down ? 8 : 7, down ? "S" : "W", 1, 3);
    }
    for (const i of [1,3,6,8,10]) dot(2 + i, 7, "K", 1, 2);
    return canvas;
  };
})();
return piano_8bit;
},
function(){
const scooter_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", E: "#bf1c39", J: "#aa5128", H: "#482333",
    C: "#daeaff", K: "#251728", B: "#59587b", Y: "#fff28a"
  };
  const wheel = [
    ".KKK.",
    "KCCCK",
    "KCBCK",
    "KCCCK",
    ".KKK."
  ];
  const body = [
    "..........RRRYY.",
    ".......KCCRRRYYY",
    "..........RRCYY.",
    ".JJJJJJ...RR....",
    ".HHHHHH...RRR...",
    "..RRRR.....RR...",
    ".RRRRRR....RR...",
    "RRRRRRRR..RRRRR.",
    "RRCCCCRREERRRRRR",
    ".EEEEEECCCC..C.."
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
    const t = frame % 24;
    for (const x of [3, 13]) {
      paint(wheel, x - 2, 10);
      for (let i = 0; i < 3; i++) {
        const angle = (t + i * 8) * Math.PI / 12;
        dot(x + Math.round(Math.cos(angle)), 12 + Math.round(Math.sin(angle)), "B");
      }
    }
    const bounce = [0,0,1,1,0,0,-1,-1][t % 8];
    paint(body, 0, 1 + bounce);
    return canvas;
  };
})();
return scooter_8bit;
},
function(){
const portal_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#202e63", B: "#258ee8", L: "#64ceff", H: "#7241b1",
    P: "#9c6cfa", K: "#251728", W: "#fffefd", C: "#bcf4ff"
  };
  const loop = [
    "....BLLLB....",
    "..BLLAAALLB..",
    ".BLAAAAAAALB.",
    ".LAAAAAAAAAL.",
    "BLAAAAAAAAALB",
    "BLAAAAAAAAALB",
    "LAAAAAAAAAAAL",
    "LAAAAAKAAAAAL",
    "LAAAAAAAAAAAL",
    "BLAAAAAAAAALB",
    "BLAAAAAAAAALB",
    ".LAAAAAAAAAL.",
    ".BLAAAAAAALB.",
    "..BLLAAALLB..",
    "....BLLLB...."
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
    const phase = t * Math.PI / 24;
    paint(loop, 1, 0);
    for (let arm = 0; arm < 3; arm++) {
      const angle = phase + arm * Math.PI * 2 / 3;
      for (let j = 0; j < 18; j++) {
        const r = 1 - j / 23;
        const a = angle - r * 3.5;
        const x = 7 + Math.round(4 * r * Math.cos(a));
        const y = 7 + Math.round(5 * r * Math.sin(a));
        dot(x, y, j < 6 ? "P" : "H");
      }
    }
    for (let i = 0; i < 7; i++) {
      const r = 1 - (t + i * 7) % 48 / 48;
      if (r <= 0.12) continue;
      const a = phase + 2.4 * i - 3 * r;
      dot(7 + Math.round(4 * r * Math.cos(a)), 7 + Math.round(5 * r * Math.sin(a)), i % 2 ? "W" : "C");
    }
    const drift = Math.round(Math.sin(phase));
    paint([".W.", "WWW", ".W."], 1, 2 + drift);
    paint([".W.", "WWW", ".W."], 11, 10 - drift);
    return canvas;
  };
})();
return portal_8bit;
},
function(){
const snowglobe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#bcf4ff", B: "#202e63", W: "#fffefd", G: "#ffbf2f",
    N: "#237942", X: "#3bd7bf", R: "#f43c49"
  };
  const glass = [
    "....AAAAA....",
    "..AABBBBBAA..",
    ".ABBBBGBBBBA.",
    ".ABBBGGGBBBA.",
    "ABBBBBNBBBBBA",
    "ABBBBXNNBBBBA",
    "ABBBXXNNNBBBA",
    "ABBBBXNNBBBBA",
    ".ABBXXNNNBBA.",
    ".AWXXXNNNNWA.",
    "..AWWWWWWWA..",
    "...AAAAAAA..."
  ];
  const base = [
    ".RRRRRRRRR.",
    "RRRRRGRRRRR",
    "RRRRGGGRRRR",
    "GGGGGGGGGGG"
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
    paint(glass, 1, 0);
    for (let i = 0; i < 10; i++) {
      const fall = (t + i * 17) % 72;
      const y = 1 + Math.floor(fall / 8);
      const x = 3 + i * 5 % 9 + Math.round(Math.sin((fall + 4 * i) * Math.PI / 18));
      if ((x - 7) ** 2 + (y - 6) ** 2 < 23 && glass[y][x - 1] !== "G") dot(x, y, "W");
    }
    dot(3, 3, "W", 1, 2);
    dot(11, 7, "A");
    paint(base, 2, 11);
    return canvas;
  };
})();
return snowglobe_8bit;
},
function(){
const settings_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", S: "#8893b6", C: "#daeaff"
  };
  const ring = [
    "....AAA....",
    "..AAAAAAA..",
    ".AAAAAAAAA.",
    ".AAA...AAA.",
    "AAA.....AAA",
    "AAA.....AAA",
    "AAA.....AAA",
    ".AAA...AAA.",
    ".AAAAAAAAA.",
    "..AAAAAAA..",
    "....AAA...."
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

  // 上の歯と右上の歯を一組にして、四方に配置する。
  const teeth = [
    [[-1,-7,3],[-1,-6,3],[-1,-5,3],[4,-6,1],[3,-5,3],[3,-4,4],[4,-3,2]],
    [[0,-7,3],[0,-6,3],[0,-5,3],[4,-5,2],[4,-4,3],[4,-3,3],[5,-2,1]],
    [[1,-7,2],[0,-6,4],[0,-5,3],[5,-5,1],[4,-4,3],[4,-3,3],[5,-2,2]],
    [[2,-7,2],[1,-6,3],[1,-5,3],[5,-3,3],[5,-2,3],[5,-1,2]]
  ];

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = Math.floor(frame % 24 / 4);
    const step = t <= 3 ? t : 6 - t;
    for (let q = 0; q < 4; q++) {
      for (const [u, v, width] of teeth[step]) {
        for (let i = 0; i < width; i++) {
          let x = (u + i) * (t > 3 ? -1 : 1);
          let y = v;
          for (let k = 0; k < q; k++) [x, y] = [-y, x];
          dot(7 + x, 7 + y, x + y <= -5 ? "C" : x + y >= 5 ? "S" : "A");
        }
      }
    }
    paint(ring, 2, 2);
    return canvas;
  };
})();
return settings_8bit;
}
]);
