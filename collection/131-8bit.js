window.pixelBatch("131-8bit",[
function(){
const chef_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", R: "#f43c49", H: "#733828",
    B: "#59587b", t: "#ffdab3", K: "#251728", T: "#ea9647",
    G: "#ffbf2f"
  };
  const cook = [
    "...WWWW...",
    ".WWWWWWWW.",
    "WWWWWWWWWW",
    ".WWWWWWWW.",
    ".CCCCCCCC.",
    ".HHHHHttH.",
    ".HHttKttK.",
    "..HttKttKt",
    "...tttttt.",
    "..RRRRRRW.",
    ".WWWWKWRWW",
    "WWttWWWWWW",
    "WWWWWKWWW.",
    ".WWWWWWWWW",
    "..BB..BB..",
    ".BBB..BBB."
  ];
  const pan = [
    "KBKKKKKK",
    "...BBBB."
  ];
  const cake = [
    ".GGG.",
    "TTTTT"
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
    const age = t - 6;
    const height = age >= 0 && age < 16 ? Math.round(age * (16 - age) / 14) : 0;
    paint(cook, 0, 0);
    const tilt = t < 5 || t > 23 ? 0 : -Math.round(0.8 * Math.cos((age + 1) * Math.PI / 9));
    pan.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(9 + i, 11 + j + Math.round(tilt * i / 7), row[i]);
    });
    if (height && age >= 5 && age < 12) {
      dot(14, 7 - height, "T", 1, 5);
      dot(age < 9 ? 15 : 13, 8 - height, "G", 1, 3);
    } else paint(cake, 12, 9 + tilt - height);
    dot(9, 10, "t", 2, 2);
    return canvas;
  };
})();
return chef_8bit;
},
function(){
const treant_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", I: "#ffdf9e",
    U: "#4db349", N: "#237942", L: "#adec55", G: "#ffbf2f",
    K: "#251728"
  };
  const elder = [
    ".....OOOO.....",
    ".LLUOIIIIIO...",
    "UUUOJOOOOOIO..",
    ".NNHJJJJJJJH..",
    "...HUUUUHUUU..",
    "...HNNNUJUNN..",
    "..HHKGGKKKGG..",
    ".JOJKKKJHKKK..",
    "HJOJJOOJHOJH..",
    "HJOJJJJOJJJHH.",
    ".HHJJJJJJJJHH.",
    "...HJOOJOJJH..",
    "..JJJHHHHJJJJ.",
    ".HJJHH..HHJJH.",
    "HHH..H..H..HHH"
  ];
  const arm = [
    "...UUL",
    "..UUUN",
    "...J..",
    ".J.J..",
    ".JJJ..",
    "..J...",
    "JJJ...",
    "JH...."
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
    const stretch = Math.max(0, Math.sin(t * Math.PI / 36));
    paint(elder, 0, 1);
    dot(11, 7, "J", 2, 3);
    arm.forEach((row, j) => {
      const lean = Math.round((7 - j) * (0.06 - 0.25 * stretch));
      for (let i = 0; i < row.length; i++) {
        dot(11 + i + lean, 2 + j - Math.round(2 * stretch), row[i]);
      }
    });
    if (t >= 13 && t <= 44) {
      const age = t - 13;
      const x = 14 + Math.round(Math.sin(age / 3));
      const y = 4 + Math.round(age / 3);
      dot(x, y, "L");
      dot(x + Math.round(Math.cos(age / 6)), y + Math.round(Math.sin(age / 6)), "N");
    }
    return canvas;
  };
})();
return treant_8bit;
},
function(){
const otterhound_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", J: "#aa5128", H: "#733828", F: "#fff2ce",
    W: "#fffefd", c: "#258ee8", K: "#251728", R: "#f43c49",
    Y: "#fff28a", A: "#acbfe0"
  };
  const dog = [
    ".....OOOFO...",
    "...JOOOFFOJJ.",
    "..JJOOOFFOJJ.",
    ".JJJJOOKFFKJ.",
    ".JJJJOOOFFFK.",
    "..JJJFFFFFKFF",
    ".OOHHccFFOOO.",
    "OOOOccccccc..",
    "OOOOOOFYFF...",
    "OJOOOOFFFF...",
    "OOOOOOFFFF...",
    ".JJOOO.FFF...",
    ".FF.OF.FFF...",
    "FFF.FF.FFF..."
  ];
  const paper = [
    ".WWRWWWA",
    "WAWRWWAA",
    ".WWRWWWW"
  ];
  const tail = [
    "FF...",
    "FFO..",
    ".OOO.",
    "..OO.",
    "...OO"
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
    const t = frame % 32;
    const beat = Math.sin(t * Math.PI / 4);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(i, 5 + j - Math.round((4 - i) * beat / 3), row[i]);
      }
    });
    paint(dog, 3, 1);
    const twitch = Math.round(0.6 * Math.sin(t * Math.PI / 8));
    paper.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(8 + i, 8 + j + Math.round((i - 4) * twitch / 6), row[i]);
    });
    return canvas;
  };
})();
return otterhound_8bit;
},
function(){
const boomerang_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", G: "#ffbf2f", W: "#fffefd"
  };
  const wood = [
    ".RRR........",
    "RRRRRG......",
    ".RRGGWRR....",
    "...GGWWRRR..",
    ".....WRRRRR.",
    ".......RRRRG",
    "........RRGG",
    ".......RRRRG",
    ".....WRRRRR.",
    "...GGWWRRR..",
    ".RRGGWRR....",
    "RRRRRG......",
    ".RRR........"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const turn = Math.min(1, Math.max(0, (frame % 36 - 4) / 25));
    const angle = turn * Math.PI * 4;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -7; y <= 7; y++) {
      for (let x = -7; x <= 7; x++) {
        const u = 5 + Math.round(c * x + s * y);
        const v = 6 + Math.round(c * y - s * x);
        const ink = wood[v]?.[u];
        if (ink) dot(7 + x, 7 + y, ink);
      }
    }
    return canvas;
  };
})();
return boomerang_8bit;
},
function(){
const pear_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", N: "#237942", L: "#adec55", U: "#4db349",
    Y: "#fff28a", d: "#64ceff", W: "#fffefd"
  };
  const fruit = [
    "........HH......",
    "...NNNNNH.......",
    ".NNNUUUNNH......",
    "NNUUNN..LLL.....",
    ".......LLLLL....",
    ".......LLLLL....",
    "......LLLLLLL...",
    ".....LYYLLLLLL..",
    "....LYYLLLLLLLU.",
    "...LYYLLLLLLLLLU",
    "...LLLLLLLLLLLLU",
    "...LLLLLLLLLLLLU",
    "...ULLLLLLLLLLLU",
    "....UULLLLLLLUU.",
    ".....UUUUUUUUU..",
    "......UUU.UUU..."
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
    paint(fruit, 0, 0);
    if (t < 36) {
      const fall = Math.round(Math.max(0, t - 22) ** 2 / 20);
      const y = 4 + fall;
      dot(1, y, "d");
      if (t >= 7) dot(1, y + 1, "d");
      if (t >= 14) {
        dot(0, y + 2, "d", 2);
        dot(0, y + 1, "W");
      }
    }
    return canvas;
  };
})();
return pear_8bit;
},
function(){
const submarine_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", S: "#8893b6", a: "#202e63",
    R: "#f43c49", d: "#64ceff", n: "#bcf4ff"
  };
  const boat = [
    ".....GGGGG....",
    "...GGGGGGGGG..",
    ".GGGGGGGGGGGG.",
    "GGGddGGddGGddG",
    "GGGaaGGaaGGaaG",
    ".GGGGGGGGGGGGG",
    "..OOOOOOOOOOO.",
    "....OOOOOOO..."
  ];
  const tube = [
    "SSSd",
    "S..d",
    "S...",
    "S...",
    "S...",
    "S..."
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
    const wave = Math.sin(t * Math.PI / 24);
    const y = Math.round(0.75 * wave);
    paint(tube, 8, 3 + y - Math.round(2 * Math.max(0, wave)));
    paint(boat, 3, 6 + y);
    const spin = Math.sin(t * Math.PI / 2);
    for (let j = -2; j <= 2; j++) dot(2 - Math.round(j * 0.45 * spin), 10 + j + y, "R");
    const age = t % 12;
    if (age > 1) dot(2 - Math.floor(age / 4), 9 - Math.round(age / 3), age < 7 ? "d" : "n");
    return canvas;
  };
})();
return submarine_8bit;
},
function(){
const cherryblossom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    N: "#237942", U: "#4db349", p: "#ff90b5", u: "#ffcedc",
    G: "#ffbf2f", r: "#de4180", W: "#fffefd"
  };
  const leaves = [
    ".....UUUN",
    "..UUUUUUN",
    "NUUUUUUN.",
    ".NNNNNNN.",
    "..UUUNN..",
    "..NUUN...",
    "...NN...."
  ];
  const bud = [
    "..rrr..",
    ".rppup.",
    "rpppuup",
    "rpppuup",
    "rppuppp",
    ".rpppp.",
    ".NrrrN.",
    "..NNN.."
  ];
  const top = [
    "uu.uu",
    "uWuuu",
    "uuuuu",
    ".upu.",
    ".ppp."
  ];
  const left = [
    ".uuu..",
    "uuuup.",
    ".uWppp",
    "uuupp.",
    ".uu..."
  ];
  const lower = [
    "..ppp",
    ".uuup",
    "uuuu.",
    "uuuuu",
    "uu.uu"
  ];
  const right = [
    "..uuu.",
    ".ppuuu",
    "pppuu.",
    ".ppuuu",
    "...uu."
  ];
  const falling = [
    ".ppp.",
    ".uppu",
    ".uuuu",
    "uuuuu",
    "uu.uu"
  ];
  const heart = [
    ".G.G.",
    "GrprG",
    ".pGp.",
    "GrprG",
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
    const time = (frame + 24) % 64;
    paint(leaves, 7, 9);
    if (time < 7) {
      paint(bud, 4, 3);
    } else {
      const spread = Math.min(1, (time - 7) / 13);
      const side = Math.round(5 * spread);
      const lowerY = 3 + Math.round(5 * spread);
      const fall = Math.max(0, time - 47);
      paint(top, 5, 1);
      paint(left, 5 - side, 2 + Math.round(2 * spread));
      paint(right, 5 + side, 2 + Math.round(2 * spread));
      paint(lower, 5 - Math.round(3 * spread), lowerY);
      falling.forEach((row, j) => {
        const drift = Math.round(fall / 7 + (j - 2) * fall / 32);
        for (let i = 0; i < row.length; i++) dot(5 + Math.round(3 * spread) + drift + i, lowerY + j + Math.round(fall / 4), row[i]);
      });
      paint(heart, 5, 4);
    }
    return canvas;
  };
})();
return cherryblossom_8bit;
},
function(){
const bonfirework_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age = (frame + 30) % 48;
    if (age < 16) {
      const height = 15 - Math.round(age * 0.6);
      dot(8, height, "G", 1, Math.min(4, 17 - height));
      dot(8, height, "W");
      if (height < 13) dot(8, height + 3, "o");
    } else {
      const u = age - 16;
      if (u < 18) {
        dot(7, 7, "Y", 3);
        dot(8, 6, "Y", 1, 3);
        dot(8, 7, "W");
      }
      for (let j = 0; j < 18; j++) {
        const angle = j * Math.PI / 9;
        const radius = (j % 2 ? 7.5 : 5) * (1 - (1 - u / 32) ** 3);
        for (let k = 2; k >= 0; k--) {
          if (k > 0 && u >= 31 - k * 5) continue;
          const r = Math.max(0, radius - k);
          const x = 8 + Math.round(r * Math.cos(angle));
          const y = 7 + Math.round(r * Math.sin(angle) + u * u / 355);
          const ink = j % 2 ? "R" : "G";
          if (y <= 16) dot(x, y, k === 0 && u < 21 ? "Y" : ink);
        }
      }
    }
    return canvas;
  };
})();
return bonfirework_8bit;
},
function(){
const trophy_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", Y: "#fff28a", R: "#f43c49",
    H: "#733828", J: "#aa5128", W: "#fffefd"
  };
  const cup = [
    "...YYYYYYYYY...",
    "...GGGGGGGGG...",
    "GGGGGGGRGGGGGGG",
    "G..GGGRRRGGG..G",
    "G..GGGRRRGGG..G",
    ".G..GGGRGGG..G.",
    "..GGGGGGGGGGG..",
    ".....OGGGO.....",
    "......GGG......",
    "......GGG......",
    "....GGGGGGG....",
    "...HHHHHHHHH...",
    "...JJJYYYJJJ...",
    "...HHHHHHHHH..."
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
    const y = 1 - Math.round(Math.max(0, Math.sin(t * Math.PI / 24)));
    paint(cup, 0, y);
    if (t >= 6 && t <= 21) {
      const x = 2 + Math.round((t - 6) * 2 / 3);
      const r = t % 4 === 2 ? 1 : 0;
      dot(x - r, 1 + y, "W", r * 2 + 1);
      dot(x, 1 + y - r, "W", 1, r * 2 + 1);
    }
    return canvas;
  };
})();
return trophy_8bit;
},
function(){
const linkchain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", d: "#64ceff", W: "#fffefd"
  };
  const navy = [
    "....aaa..",
    "...aaaaa.",
    "..aa..aaa",
    ".aa....aa",
    "aa....aa.",
    "aa...aa..",
    "aaa.aa...",
    ".aaaa....",
    "..aa....."
  ];
  const blue = [
    "....ddd..",
    "...ddddd.",
    "..dd..ddd",
    ".dd....dd",
    "dd....dd.",
    "dd...dd..",
    "ddd.dd...",
    ".dddd....",
    "..dd....."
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
    const apart = Math.round(2 * Math.max(0, Math.sin((t - 19) * Math.PI / 20)));
    paint(navy, 2 - apart, 6 + apart);
    paint(blue, 6 + apart, 2 - apart);
    if (apart < 2) {
      navy.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (i + j > 8) dot(2 - apart + i, 6 + apart + j, row[i]);
        }
      });
      if (t > 4 && t < 12) {
        const r = Math.abs(t - 8) < 2 ? 1 : 0;
        dot(9 - r, 6, "W", 1 + r * 2);
        dot(9, 6 - r, "W", 1, 1 + r * 2);
      }
    }
    return canvas;
  };
})();
return linkchain_8bit;
}
]);
