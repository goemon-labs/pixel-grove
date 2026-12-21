window.pixelBatch("851-8bit",[
function(){
const broadleaf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", O: "#ca7026", N: "#23723b",
    L: "#86d735", U: "#45ad39"
  };
  const trunk = [
    ".J....JJ.....H",
    ".JJ...JJ....HH",
    ".JJJ..JJ...JH.",
    "..JJ..JJ..JH..",
    "...JJ.JJ.JH...",
    "....JJOJJH....",
    ".....JOJH.....",
    "....JOOJH.....",
    "...JJOJJHH....",
    "..JJJHH..HH..."
  ];
  const back = [
    "....NNNNNNN......",
    "..NNNNNNNNNNNN...",
    ".NNNNNNNNNNNNNN..",
    "NNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNN",
    ".NNNNNNNNNNNNNNN.",
    "..NNN......NNNN.."
  ];
  const left = [
    "..LLUU..",
    ".LLLLUU.",
    "LLUUUUUN",
    "UUUUUUUN",
    "UUUUUUN.",
    ".NUUUN.."
  ];
  const right = [
    "..UUU..",
    ".UULUU.",
    "UULLUUU",
    "UUUUUUU",
    "NUUUUUN",
    ".NNNNN."
  ];
  const crown = [
    "...LLLL...",
    "..LLLLLLL.",
    ".LLLLUUUUU",
    "LLLUUUULUU",
    "UUUUUULLUU",
    ".UUUUUUUUN",
    "..NUUUNN.."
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
    const t = frame % 72;
    const wind = t * Math.PI / 36;
    paint(trunk, 2, 7);
    paint(back, 0, 4);
    paint(right, 9 + Math.round(Math.sin(wind - .8)), 4 + Math.round(.6 * Math.cos(wind - .8)));
    paint(left, 1 + Math.round(Math.sin(wind + .65)), 4 + Math.round(.7 * Math.cos(wind)));
    bend(crown, 3, 1 + Math.round(.65 * Math.cos(2 * wind)), j => Math.sin(wind) * (7 - j) * .12);
    return canvas;
  };
})();
return broadleaf_8bit;
},
function(){
const bush_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#117143", V: "#0e3f30", L: "#89d83c", U: "#2cab4b"
  };
  const base = [
    "..NNNNNNNNNNNN...",
    ".NNNNNNNNNNNNNNN.",
    "NNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNN",
    ".NNNNNNNNNNNNNNN.",
    "..NNNNVVVNNNNNN..",
    "....VV...VVV....."
  ];
  const back = [
    "...LL.L...",
    "..ULLLUUU.",
    ".LLLUUUUUU",
    "ULLUUULLUU",
    "UUUUUULUUU",
    "NUUUUUUUUN",
    ".NNNUUUNN."
  ];
  const left = [
    "..LLL..",
    ".LLLUUU",
    "ULUUUUN",
    "UUULUUN",
    "UUUUUNN",
    ".NUNNN."
  ];
  const right = [
    "..UU..",
    ".LLUUU",
    "ULUUUL",
    "UUUULL",
    "UNUUUU",
    ".NNNU."
  ];
  const front = [
    "...LL.L..",
    "..ULLLLL.",
    ".UUUUULUU",
    "UUULLUUUU",
    "NUUUUUUNN",
    ".NNUNNN.."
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
    const t = frame % 56;
    const a = t * Math.PI / 28;
    paint(base, 0, 7);
    bend(back, 3, 3, j => (7 - j) * Math.sin(a) / 8);
    bend(left, 1, 6, j => .133 * (5 - j) * Math.sin(a + .9));
    bend(right, 10, 5, j => .136 * (5 - j) * Math.sin(a - 1.15));
    paint(front, 4 + Math.round(.65 * Math.sin(a - .35)), 8);
    return canvas;
  };
})();
return bush_8bit;
},
function(){
const grass_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#4cb93f", N: "#20773a", L: "#9fe639"
  };
  const rear = [
    ".........U..",
    "........UN..",
    ".......UUN..",
    "NN....UUN...",
    ".NNN..UN...N",
    "..NNNUN..NNN",
    "...NNUN.NNN.",
    "...NNUNNNN..",
    "....NNNNN...",
    "....NNNNN...",
    ".....NNN...."
  ];
  const left = [
    "L.......",
    "LL......",
    ".LLU....",
    "..LUU...",
    "..ULUU..",
    "...ULU..",
    "...ULUU.",
    "....UUU.",
    "....NUUN",
    ".....NNN"
  ];
  const blade = [
    "L....",
    "LL...",
    ".LU..",
    ".LLU.",
    ".ULU.",
    ".ULLU",
    "..ULU",
    "..ULU",
    "..ULU",
    "..UUU",
    "..NUU",
    "...NU",
    "...NN"
  ];
  const right = [
    ".....L",
    "....LU",
    "...LLU",
    "..LLU.",
    "..LUU.",
    ".ULU..",
    ".ULU..",
    ".ULU..",
    ".UU...",
    "NUU...",
    "NN...."
  ];
  const tips = [
    "L......L",
    "LL....LL",
    ".LU..LU.",
    "..UL.LU.",
    "...ULU..",
    "...UU..."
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
    paint(rear, 2, 4);
    bend(left, 1, 5, j => Math.sin(a + .7) * (9 - j) * .087);
    bend(blade, 5, 2, j => Math.sin(a) * (12 - j) * .131);
    bend(right, 10, 4, j => Math.sin(a - .75) * (10 - j) * .088);
    bend(tips, 4, 10, j => Math.sin(a - 1) * (5 - j) * .11);
    return canvas;
  };
})();
return grass_8bit;
},
function(){
const rock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#98b0c2", C: "#bccedc", B: "#525d79", D: "#2b304e",
    S: "#7186a1", W: "#f5fbff"
  };
  const stone = [
    ".......AAAAA.....",
    ".....CCCAAAAA....",
    "....CCCAAAAAAB...",
    "...CCAAAADSSAB...",
    "..CCAAADDSSSSBB..",
    ".CCCAADASSSSSBBB.",
    "AAAAADDSSSSSBBBBB",
    "ASAADSSSSSSBBBBBB",
    "SSSDSSSSSBBBBBDDD",
    ".BSSSBBBBBBBBBDD.",
    "..BBBBBDDDDDDD...",
    ".....DDDDDD......"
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(stone, 0, 2);
    const light = pulse(t, 9, 14, 15, 22);
    const second = pulse(t, 38, 42, 43, 49);
    if (light > .4) spark(9, 9, light > .6 ? "W" : "C");
    else if (light) dot(9, 9, "C");
    if (second > .65) spark(3, 7);
    else if (second) dot(3, 7, "W");
    return canvas;
  };
})();
return rock_8bit;
},
function(){
const stump_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c56328", I: "#ffda88", T: "#e89944", J: "#9a4323",
    H: "#692a22", F: "#fffad6", Y: "#fff6b3"
  };
  const trunk = [
    "......OOOOO......",
    "....OIIIIIIIO....",
    "...OIITTTTTIIO...",
    "..OIITIIIIITIIO..",
    "..OIIITTTTTIIIO..",
    "..JOOIIIIIIIOOJ..",
    "..JOJOOOOOOOHHJ..",
    "..JOHOOJHJJJHHJ..",
    "..JOHOOJHJJJHHJ..",
    "..JOHOOJHJOJHHJ..",
    "..OOHOOJHJOJHHJ..",
    ".JOJOOOJHHOOJHHJ.",
    "JOJJOOJJJHHJJJHHH",
    "JJH.JJJJJH..HH...",
    "......JHH........"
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
    paint(trunk, 0, 1);
    if (t >= 8 && t <= 45) {
      const angle = (t - 8) * Math.PI / 37;
      for (let i = 0; i < 3; i++) {
        const u = angle + .09 * i;
        const x = Math.round(8 - Math.cos(u) * 4.6);
        const y = Math.round(4 + Math.sin(u) * 1.5);
        dot(x, y, i ? "F" : "Y");
      }
    }
    return canvas;
  };
})();
return stump_8bit;
},
function(){
const log_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#eba04f", O: "#cd6c2c", J: "#9c4b25", H: "#6b311e",
    I: "#ffda8f"
  };
  const bark = [
    "...TOOO.......",
    "..TTTTTOOO....",
    ".OTTTTTTTTOOO.",
    ".OTTTOOOOOOOOO",
    "OOOOOOOOOOOOO.",
    "OOOOOOOOOOOOO.",
    "JJOOOOOOOOOOO.",
    "JJJJJJJJJOOO..",
    ".HJJJJJJJJJJ..",
    ".HHJJJJJJJJJ..",
    "..HHHJJJJJJJ..",
    "....HHHHJJJJ..",
    ".......HHHH..."
  ];
  const knot = [
    "....TJ.",
    "OOOJJTJ",
    ".....J.",
    "HHH....",
    "...HHH."
  ];
  const cut = [
    "...OTT...",
    "..TIIITO.",
    ".TIIIIIIO",
    ".TIIIIIIO",
    "TIIIIIIIO",
    "TIIIIIIIO",
    "TIIIIIIIO",
    ".TIIIIIIJ",
    ".TIIIIIJ.",
    "..OTTTO..",
    "...JJJ..."
  ];
  const rings = [
    ".TTT.",
    "T...T",
    "T.T.T",
    "T.T.T",
    "T...T",
    ".TTT."
  ];
  const turned = [
    "..TT.",
    ".T..T",
    "T..TT",
    "T.T.T",
    "T..T.",
    ".TT.."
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
    const t = frame % 54;
    const roll = pulse(t, 8, 20, 25, 40) - .2 * pulse(t, 35, 40, 41, 48);
    const dx = Math.round(-roll);
    const dy = Math.round(roll);
    paint(bark, 1 + dx, 1 + dy);
    paint(knot, 2 + dx, 5 + dy + Math.round(.8 * roll));
    paint(cut, 8 + dx, 4 + dy);
    paint(roll > .58 ? turned : rings, 10 + dx, 6 + dy);
    return canvas;
  };
})();
return log_8bit;
},
function(){
const crate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffce7b", T: "#eaa452", O: "#c37438", J: "#964d2a",
    H: "#652f21", S: "#8893b6"
  };
  const crate = [
    "....IIIIIIIIIII",
    "..IITTTTTTTTTTO",
    ".ITOOOOOOOOOTJO",
    "IIIIIIIIIIIHTJO",
    "TSTTTTTTTSTHJJO",
    "TTOOOOOOTITHJJO",
    "TTJJJJJTITHHJJO",
    "TTOOOOTITOTHHJO",
    "TTOOOTITOOTHHJO",
    "TTJJTITJJJTHHJO",
    "TTOTITOOOOTJHJO",
    "TTTITOOOOOTJHJO",
    "TSTTTTTTTSTJJO.",
    "TTTTTTTTTTTJO..",
    "HHHHHHHHHHHJ..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const rock = pulse(t, 10, 20, 22, 26) + .32 * pulse(t, 26, 28, 29, 32);
    crate.forEach((row, j) => {
      const dx = Math.round((14 - j) * .1 * rock);
      for (let i = 0; i < row.length; i++) {
        const dy = Math.round(i * .1 * rock + (t >= 26 ? .22 * rock : 0));
        dot(i + dx, 2 + j - dy, row[i]);
      }
    });
    return canvas;
  };
})();
return crate_8bit;
},
function(){
const barrel_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#bf692c", T: "#ea983a", J: "#894222", A: "#acbfe0",
    S: "#8893b6", B: "#59587b", H: "#592926", W: "#fffefd"
  };
  const cask = [
    "....OOOOO....",
    "..OTTTTTTTO..",
    ".OTJOJOJOJTO.",
    ".JOTTOTTOOOJ.",
    ".JJOOOOOOOJJ.",
    "ASSSSSSSSSSSB",
    "BBAAAAAAAAABB",
    "OJTOHOOOHOJJO",
    "OJTOHOOOHOJJO",
    "OJTOHOOOHOJJO",
    "OJTOHOOOHOJJO",
    "BBAAAAAAAAABB",
    "BSSSSSSSSSSSB",
    ".JTOHOOOHOJJ.",
    ".JTOHOOOHOJJ.",
    "..JJOOOOOJJ..",
    "....HHHHH...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const shift = .057 * Math.sin(a);
    bend(cask, 2, 0, j => (15 - j) * shift);
    for (const y of [6, 11]) {
      const x = 5 + Math.round((15 - y) * shift) + Math.round(Math.cos(a));
      dot(x, y, "W", 2);
    }
    return canvas;
  };
})();
return barrel_8bit;
},
function(){
const signpost_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9d4d2b", O: "#cb783a", H: "#703424", T: "#e9a859",
    I: "#ffd58a", S: "#8893b6"
  };
  const post = [
    "JOOH",
    "JTOH",
    "JTOH",
    "JTOH",
    "JTOH",
    "JTOH",
    "JOOH",
    ".JJ."
  ];
  const board = [
    ".IIIIIIIIIIIIIII.",
    "TTTTTTTTTTTTTTTTT",
    "TTTTTTOOOTTTOOTTT",
    "TTTTTTTTTTTTTTTTT",
    "THSTTTTTTTTTTTSHT",
    "TTTTTTTTTTTTTTTTT",
    "TTTOOOOTTTTTTTTTT",
    "OOOOOOOOOOOOOOOOO",
    ".JJJJJJJJJJJJJJJ."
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
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 32);
    const breeze = pulse(t, 7, 19, 36, 55);
    const angle = wave * .029 + .059 * breeze * Math.sin(t * Math.PI / 16);
    const tilt = Math.abs(angle) < .028 ? 0 : Math.sign(angle);
    const edge = Math.abs(angle) > .06 ? 5 : 3;
    paint(post, 6, 8);
    board.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const dy = i < edge ? -tilt : i >= 17 - edge ? tilt : 0;
        dot(i, j + 1 + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return signpost_8bit;
},
function(){
const fence_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c37336", J: "#8f4022", H: "#652a19", T: "#eca456",
    S: "#8893b6", W: "#fffefd", C: "#daeaff"
  };
  const rail = [
    "OOOOOOOOOOOOOOOOO",
    "JJJJJJJJJJJJJJJJJ",
    "HHHHHHHHHHHHHHHHH"
  ];
  const post = [
    ".T.",
    ".TO",
    "TOJ",
    "TOJ",
    "TOJ",
    "TSJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TSJ",
    "TOJ",
    "TOJ",
    "TOJ",
    "TOJ"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const flex = y => (15 - y) * .048 * Math.sin(a);
    for (const top of [5, 10]) paint(rail, 0, top);
    for (let k = 0; k < 3; k++) {
      const x = 1 + k * 6;
      bend(post, x, 1, j => flex(1 + j));
      const light = pulse(t, 10 + k * 8, 15 + k * 8, 18 + k * 8, 24 + k * 8);
      if (light > .2) {
        for (const y of [6, 11]) {
          const u = x + 1 + Math.round(flex(y));
          dot(u, y, light > .6 ? "W" : "C");
        }
      }
    }
    return canvas;
  };
})();
return fence_8bit;
}
]);
