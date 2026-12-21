window.pixelBatch("101-8bit",[
function(){
const pirate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", a: "#202e63", R: "#f43c49", G: "#ffbf2f",
    J: "#aa5128", F: "#fff2ce", t: "#ffdab3", H: "#733828"
  };
  const coat = [
    "..RRRFFFRR...",
    ".RRGRFFRGRRR.",
    ".RRGRFFRGRRRR",
    ".ttKKGGKKRRRR",
    ".RRRRRRRRR...",
    "RRHHH.HHHRR..",
    "..HHH.HHH....",
    "..HHHH.HHH..."
  ];
  const face = [
    ".....aaaa....",
    "....aaGGaa...",
    "G..aaaFFaaa.G",
    "aaaaaaaaaaaaa",
    ".GGGGGGGGGGG.",
    ".JJJJKKKttKJ.",
    ".JGJtKKKttKt.",
    "..JJttttHttt.",
    "....tttttt..."
  ];
  const plume = [
    "RRR.",
    ".RRR",
    "..RR",
    "...R"
  ];
  const hook = [
    ".GGG.",
    "GG.GG",
    "G....",
    "GGG..",
    ".G...",
    "GGG..",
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
    const t = frame % 36;
    const lift = Math.max(0, Math.sin(t * Math.PI / 18));
    paint(coat, 0, 8);
    paint(face, 0, 1);
    const sway = Math.sin(t * Math.PI / 9);
    plume.forEach((row, j) => {
      const y = j + Math.round((3 - j) / 3 * (0.5 + 0.5 * sway));
      for (let i = 0; i < row.length; i++) dot(i, y, row[i]);
    });
    paint(hook, 11, 6 - Math.round(2 * lift));
    return canvas;
  };
})();
return pirate_8bit;
},
function(){
const slimeking_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    L: "#adec55", K: "#251728", U: "#4db349", G: "#ffbf2f",
    R: "#f43c49", W: "#fffefd", P: "#ff8980"
  };
  const round = [
    ".....LLLLLL.....",
    "...LLLLLLLLLL...",
    "..LLLLLLLLLLLL..",
    "..LLLLLKLLLKLL..",
    ".LLLWLLKLLLKLLL.",
    "LLLLLLLLLLLLLLLL",
    ".LLLLLPKKKKKPLL.",
    ".ULLLLLWLLWLLLU.",
    ".UULLLLLLLLLLUU.",
    "..UUUUUUUUUUUU.."
  ];
  const flat = [
    "....LLLLLLLL....",
    "..LLLLLLLLLLLL..",
    ".LLLLLLKLLLKLLL.",
    "LLLLWLLKLLLKLLLL",
    "LLLLLLPKKKKKPLLL",
    "ULLLLLLWLLWLLLLU",
    "UULLLLLLLLLLLLUU",
    ".UUUUUUUUUUUUUU."
  ];
  const crown = [
    "G...G...G",
    "GG.GGG.GG",
    "GGGGRGGGG",
    ".GGGGGGG."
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
    const bounce = [0,0,1,2,2,0,-3,-5,-6,-6,-5,-3,0,3,4,3,1][t] || 0;
    const lag = [0,0,1,1,2,0,-2,-4,-6,-7,-7,-6,-4,-1,2,4,3][t] || 0;
    const squash = bounce > 1;
    paint(squash ? flat : round, 0, squash ? 8 : 6 + Math.round(bounce / 3));
    paint(crown, 3, 3 + Math.round(lag / 2.7));
    return canvas;
  };
})();
return slimeking_8bit;
},
function(){
const panda_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", C: "#daeaff", P: "#ff8980",
    L: "#adec55", N: "#237942", U: "#4db349"
  };
  const panda = [
    ".KKK....KKK.",
    "KKKKWWWWKKKK",
    "KKWWWWWWWWKK",
    ".WWWWWWWWWW.",
    ".WWWKKWWWKKW",
    ".WWKKKWWWKKW",
    ".WWPKWWKWWPW",
    "..WWWWWWWWW.",
    "..KKKKKKKK..",
    ".KKKWWWWWKK.",
    "KKKWWWWWWWK.",
    "KKWWWWWWWWK.",
    "KKWWWWWWWKK.",
    "KKKCCCCCKKK.",
    ".KKK...KKK.."
  ];
  const bamboo = [
    "..........U..",
    ".........UUU.",
    ".......UUNUU.",
    ".......UNN...",
    "......NN.UUU.",
    ".....NL....UU",
    "....UN.......",
    "...UN........",
    "..NL.........",
    ".NN..........",
    "N............"
  ];
  const paws = [
    "........KK",
    ".KKK...KKK",
    "KKKK...KK.",
    ".KKK......"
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
    const bite = [0,0,0,1,2,3,4,5,5,5,4,3,5,5,4,3,5,5,4,3,2,1][t] || 0;
    const lift = Math.round(bite / 2.5);
    paint(panda, 0, 1);
    bamboo.forEach((row, j) => {
      const wave = j < 5 ? Math.round(bite * (5 - j) / 35) : -Math.round(bite / 5);
      for (let i = 0; i < row.length; i++) dot(3 + Math.min(12, i + wave), 4 + j - lift, row[i]);
    });
    paint(paws, 2 - Math.round(bite / 5), 10 - lift);
    dot(5 - Math.round(bite / 5), 12 - lift, "L");
    return canvas;
  };
})();
return panda_8bit;
},
function(){
const trident_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", Z: "#10959a", Q: "#0b5263", b: "#2a56ae",
    c: "#258ee8", W: "#fffefd"
  };
  const trident = [
    ".............GG",
    ".......GG...GGG",
    "......GGG..GGG.",
    ".....GG...GGG..",
    "....GG...GG....",
    "....GG..GG.....",
    ".....GGGG....GG",
    ".....GccGG..GGG",
    "....ZZbbGG.GGG.",
    "...ZZQ..GGGG...",
    "..ZZQ....GG....",
    ".ZZQ...........",
    "GGQ............",
    "ZG.............",
    "Q.............."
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
    paint(trident, 0, 0);
    const t = frame % 40;
    if (t < 10) {
      const x = 2 + Math.round(t / 2);
      dot(x, 14 - x, "W");
    } else if (t < 22) {
      const a = (t - 10) / 11;
      for (const [u,v] of [[8,1],[14,0],[14,6]]) {
        const x = 7 + Math.round((u - 7) * a);
        const y = 7 + Math.round((v - 7) * a);
        const r = t === 20 ? 1 : 0;
        dot(x - r, y, "W", 1 + 2 * r);
        dot(x, y - r, "W", 1, 1 + 2 * r);
      }
    } else if (t < 26) dot(6, 7, "W");
    return canvas;
  };
})();
return trident_8bit;
},
function(){
const burgerset_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#ea9647", G: "#ffbf2f", F: "#fff2ce", U: "#4db349",
    R: "#f43c49", H: "#733828", J: "#aa5128"
  };
  const lower = [
    ".TTTTTTTTTTTTTT",
    ".TTTTTTTTTTTTTT",
    "..JJJJJJJJJJJJ."
  ];
  const beef = [
    ".GGGGGGGGGGGGGG.",
    "HHHGGGHHHHHGGHHH",
    "HHHHGHHHHHHHHHHH",
    ".HHHHHHHHHHHHHH."
  ];
  const greens = [
    ".UUUUUUUUUUUUUU.",
    "UUUURRUUUUURRUUU",
    ".RRRRRRRRRRRRRR."
  ];
  const bun = [
    ".....TTTTTT.....",
    "...TTTTTFTTTT...",
    "..TFTTFTTTTFTT..",
    ".TTTTTTTTTTTTTT.",
    "TTTTTTTTTTTTTTTT"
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
    function rise(delay, height) {
      const age = t - delay;
      if (age < 0 || age > 20) return 0;
      return Math.round(height * Math.sin(age * Math.PI / 20));
    }
    paint(lower, 0, 13);
    paint(beef, 0, 10 - rise(3, 1));
    paint(greens, 0, 8 - rise(5, 2));
    paint(bun, 0, 3 - rise(7, 3));
    return canvas;
  };
})();
return burgerset_8bit;
},
function(){
const igloo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", A: "#acbfe0", W: "#fffefd", Q: "#0b5263",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };
  const home = [
    ".....WWWWW......",
    "...WWWWAWWWW....",
    "..WCCCCACCCCW...",
    ".CAAAAAAAAAAAC..",
    ".CWACCCCCACCCC..",
    "CWWACCCCCACCCCC.",
    "CAAAAAAAWWWWWWC.",
    "WCCCCACWWQQQQWW.",
    "WCCCCACWQOOOOQW.",
    "AAAAAACWQOOOOQWC",
    "CCAAAAAWQOOOOQWC",
    ".CCCCCCWQOOOOQW.",
    ".......CC....CC."
  ];
  const fire = [
    ".GG.",
    "GYGG",
    "GYYG",
    "OYYO"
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
    paint(home, 0, 1);
    const t = frame % 36;
    const pulse = Math.sin(t * Math.PI / 6) + Math.sin(t * Math.PI / 18);
    fire.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let ink = row[i];
        if (ink === "Y" && pulse < -0.25 || ink === "O" && pulse > 1) ink = "G";
        dot(9 + i, 9 + j, ink);
      }
    });
    return canvas;
  };
})();
return igloo_8bit;
},
function(){
const acorn_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    N: "#237942", U: "#4db349"
  };
  const twig = [
    "............HHHH",
    "H.......HHHH....",
    ".HHHHHHHHHUUUU..",
    "....H....HNUUUU.",
    "....H....H..NNUU",
    "....H....H......"
  ];
  const big = [
    "..HHHH..",
    ".HJHJHJ.",
    "HHHHHHHH",
    "HHHHHHHH",
    ".TOOOOO.",
    ".TOOOOO.",
    ".OOOOOO.",
    "..OOOO..",
    "...OO..."
  ];
  const small = [
    ".HHHH.",
    "HJHJHH",
    "HHHHHH",
    ".OTTO.",
    ".OOOO.",
    "..OO.."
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
    const phase = frame % 56 * Math.PI / 28;
    paint(twig, 0, 1);
    const sway = (nut, x, y, angle) => {
      nut.forEach((row, j) => {
        const shift = -Math.round(j * angle);
        for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
      });
    };
    sway(small, 7, 5, 0.2 * Math.sin(phase - 1.1));
    sway(big, 1, 6, 0.14 * Math.sin(phase));
    return canvas;
  };
})();
return acorn_8bit;
},
function(){
const dice_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", A: "#acbfe0", W: "#fffefd",
    R: "#f43c49"
  };
  const cube = [
    ".....CCCC....",
    "...CCCCCCCC..",
    ".CCCCCCCCCCCA",
    "CCCCCCCCCCAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWAAAA",
    "..WWWWWWWAA..",
    ".....WWWA...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const turn = Math.max(0, Math.min(1, (t % 24 - 3) / 14));
    const theta = turn * Math.PI * 2;
    const c = Math.cos(theta), s = Math.sin(theta);
    const y0 = 9 - Math.round(2 * Math.sin(theta / 2));
    const six = t >= 10 && t < 34;
    for (let y = -8; y <= 8; y++) {
      for (let x = -8; x <= 8; x++) {
        const u = 6 + Math.round(c * x + s * y);
        const v = 6 + Math.round(c * y - s * x);
        let ink = cube[v]?.[u];
        if (!ink) continue;
        if (!six && (u - 4) ** 2 + (v - 7) ** 2 <= 2) ink = "R";
        dot(8 + x, y0 + y, ink);
      }
    }
    function pip(u, v) {
      const x = Math.round((u - 6) * c - (v - 6) * s);
      const y = Math.round((u - 6) * s + (v - 6) * c);
      dot(8 + x, y0 + y, "K");
    }
    pip(3, 2);
    pip(8, 1);
    for (const y of [5, 8]) {
      pip(10, y + 1);
      pip(12, y);
    }
    if (six) {
      for (const y of [5, 7, 9]) {
        pip(2, y);
        pip(6, y);
      }
    }
    return canvas;
  };
})();
return dice_8bit;
},
function(){
const trashbin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", B: "#59587b", S: "#8893b6", C: "#daeaff",
    K: "#251728", W: "#fffefd"
  };
  const can = [
    ".AAAAAAAAA.",
    "AKKKKKKKKKA",
    "AAAAAAAAAAA",
    ".CACACACAA.",
    ".CABABABAA.",
    ".CABABABAA.",
    ".CABABABAA.",
    ".CABABABAA.",
    ".CABABABAA.",
    ".AAAAAAAAA.",
    "..SSSSSSS.."
  ];
  const ball = [
    ".WWW.",
    "WWCWW",
    "WCWWW",
    ".WWC."
  ];
  const lid = [
    ".....AAA.....",
    "....A...A....",
    "CCCCCCCCCCCCC",
    "SSSSSSSSSSSSS"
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
    const up = Math.max(0, Math.min(1, (t - 3) / 7, (35 - t) / 6));
    paint(can, 4, 5);
    if (t >= 9 && t < 24) {
      const fall = Math.floor((t - 9) ** 2 / 20);
      ball.forEach((row, j) => {
        if (fall + j > 6) return;
        for (let i = 0; i < row.length; i++) dot(10 + i - Math.round(fall / 3), fall + j, row[i]);
      });
    }
    lid.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(3 + i - Math.round(3 * up), 3 + j - Math.round((1 + i / 3) * up), row[i]);
      }
    });
    return canvas;
  };
})();
return trashbin_8bit;
},
function(){
const bookmark_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", A: "#acbfe0", R: "#f43c49", c: "#258ee8",
    G: "#ffbf2f"
  };
  const sheet = [
    "WWWWWWWWWA...",
    "WWWWWWWWWAA..",
    "WWWWWWWWWAAA.",
    "WWWWWWWWWAAAA",
    "WWWWWWWWWWWWW",
    "WWcccccccWWWW",
    "WWWWWWWWWWWWW",
    "WWcccccccccWW",
    "WWWWWWWWWWWWW",
    "WWcccccccccWW",
    "WWWWWWWWWWWWW",
    "WWcccccccccWW",
    "WWWWWWWWWWWWW",
    "WWWWWWWWWWWWW",
    "AAAAAAAAAAAAA"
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
    paint(sheet, 1, 1);
    const progress = (frame + 22) % 48;
    const h = Math.min(9, 1 + Math.floor(progress / 2));
    dot(3, 0, "G", 6, 2);
    for (let i = 0; i < 5; i++) {
      const length = Math.max(0, h - 2 + Math.abs(2 - i));
      if (length) dot(3 + i, 2, "R", 1, length);
    }
    if (progress >= 17 && progress <= 25) {
      const r = Math.abs(progress - 21) <= 2 ? 1 : 0;
      dot(7, 1 - r, "W", 1, 2 * r + 1);
      dot(7 - r, 1, "W", 2 * r + 1);
    }
    return canvas;
  };
})();
return bookmark_8bit;
}
]);
