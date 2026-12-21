window.pixelBatch("831-8bit",[
function(){
const slime_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    d: "#4ee3ff", c: "#15b2ea", b: "#1863bd", W: "#fffefd",
    K: "#251728", p: "#ff99ad"
  };
  const gel = [
    "........d......",
    ".......ddd.....",
    "......ddddd....",
    ".....ddddddd...",
    "...dddddddddd..",
    "..dddddddddddd.",
    ".dddddddddddddd",
    ".dddddddddddddd",
    "ddddddddddddddd",
    "ddddddddddddddd",
    "cdddddddddddddc",
    ".ccdddddddddcc.",
    "..ccccccccccc..",
    "....bbbbbbb...."
  ];
  const gloss = [
    ".WW",
    "WW.",
    "W.."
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

  function stretch(rows, px, py, sx, sy, x, y) {
    const width = Math.max(1, Math.round(rows[0].length * sx));
    const height = Math.max(1, Math.round(rows.length * sy));
    const left = x - Math.round(px * sx), top = y - Math.round(py * sy);
    for (let j = 0; j < height; j++) {
      const row = rows[Math.floor((j + .5) * rows.length / height)];
      for (let i = 0; i < width; i++) {
        dot(left + i, top + j, row[Math.floor((i + .5) * row.length / width)]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const squeeze = pulse(t, 2, 6, 7, 11);
    const stretchUp = pulse(t, 7, 11, 12, 17);
    const wobble = pulse(t, 13, 17, 18, 22) - .5 * pulse(t, 18, 22, 23, 27);
    const scale = 1 - .14 * squeeze + .10 * stretchUp - .05 * wobble;
    const width = 1 + (1 - scale) * .59;
    stretch(gel, 7, 13, width, scale, 8, 15);
    const y = 15 - Math.round(6.4 * scale);
    dot(8, y - 1, "K", 1, 2);
    dot(13, y - 1, "K", 1, 2);
    dot(9, y + 1, "K");
    dot(10, y + 2, "K", 2);
    dot(12, y + 1, "K");
    dot(6, y + 1, "p", 2);
    dot(13, y + 1, "p");
    const slip = Math.round(pulse(t, 6, 10, 11, 14) - pulse(t, 11, 14, 15, 20));
    paint(gloss, 4 + Math.round((scale - 1) * 4), 6 + Math.round((1 - scale) * 8) + slip);
    return canvas;
  };
})();
return slime_8bit;
},
function(){
const goblin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#74b636", O: "#ca7026", N: "#3a802e", V: "#1b482c",
    K: "#251728", T: "#ea9647", F: "#fff2ce", H: "#733828",
    G: "#ffbf2f", J: "#aa5128"
  };
  const ear = [
    "U.....",
    "UUU...",
    ".UUUU.",
    ".UOOUU",
    "..NNUU",
    "...NN."
  ];
  const face = [
    "....UU....",
    "..UUUUUU..",
    ".UUUUUUUU.",
    "UUUUUUUUUU",
    "UUVVVUUUVV",
    "UUKTOUUNKT",
    ".UUUNNNNNU",
    "..UUFKKKFU",
    "...NNNNNN."
  ];
  const trunk = [
    "..UUUUUUUU...",
    ".UUUUUNUUUU..",
    "UUUNUUUUUNUU.",
    "UUNHHHHGHHNUU",
    "UN.JJJJHHJ.NU",
    "...HJJJHH...."
  ];
  const feet = [
    ".NNN...NNN.",
    ".UU....UU..",
    "UUU....UUU.",
    "UUUU...UUUU"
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
    const t = frame % 48;
    const lift = Math.round(Math.sin(t * Math.PI / 12));
    const twitch = pulse(t, 9, 12, 13, 17) + .55 * pulse(t, 17, 19, 20, 23);
    paint(feet, 3, 13);
    paint(trunk, 2, 8 + lift);
    const far = pulse(t, 29, 32, 34, 39);
    paint(["...U", ".UUU", "UON", "UN"], 12 + lift, 2 + lift + Math.round(far));
    paint(face, 5 + lift, 1 + lift);
    if (twitch > .73) paint(["U","UU","UOUU",".UOUU",".NUUU","..NN"], 2 + lift, 1 + lift);
    else paint(ear, 1 + lift, 3 + lift - Math.round(twitch));
    return canvas;
  };
})();
return goblin_8bit;
},
function(){
const orc_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#aa5128", H: "#733828", U: "#799865", N: "#466355",
    D: "#453049", L: "#acca7b", V: "#223938", K: "#251728",
    G: "#ffbf2f", F: "#fff2ce", s: "#de9977"
  };
  const waist = [
    ".JJJJJJJJJJ.",
    ".HHHHHHHHHH.",
    ".HHHH..HHHH.",
    ".UUU....UUU.",
    ".NNN....NNN.",
    "UUUU....UUUU"
  ];
  const muscle = [
    "..UUUUUUUUUUUU...",
    ".UUUUUUUUUUUUUUU.",
    "UUUUUUUUUUUUUUUUU",
    "UUUNUUUUUUUUUNUUU",
    "UUUNUUUNNNNUUNUUU",
    "UUUUNNNNNNNNNUUUU",
    "UUUU.........UUUU",
    ".NNN.........NNN."
  ];
  const head = [
    ".....DDDD.....",
    "....DDDDDD....",
    "U.UUULLLLUUU.U",
    "NUUUVVUUUVVVUU",
    ".NUUKGUUUKGUU.",
    "..UUUUUUUUUUU.",
    "..UFUUUUUUUFU.",
    "..UFFKKKKKFFU.",
    "...NNNNNNNNN.."
  ];
  const snout = [
    ".sss.",
    "sHsHs"
  ];
  const belt = [
    "HHHHGGGHHH",
    "HHHHGHGHHH",
    "....GGG..."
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
    const t = frame % 56;
    const sniff = pulse(t, 10, 13, 16, 21) + pulse(t, 20, 23, 25, 30);
    const up = Math.round(2 * sniff);
    paint(waist, 2, 11);
    paint(muscle, 0, 7 - up);
    paint(belt, 4, 11);
    paint(head, 3, 1 - Math.round(sniff));
    paint(snout, 8 + Math.round(sniff), 6 - Math.round(sniff));
    return canvas;
  };
})();
return orc_8bit;
},
function(){
const skeleton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    w: "#dfc6a3", F: "#fff4d6", K: "#251728"
  };
  const body = [
    "....w....",
    "FFFFFFFFF",
    "..F.F.F..",
    ".FFFFFF..",
    "....F....",
    "..FFFFF..",
    "..F...F..",
    "..w...w..",
    "..FF..FF."
  ];
  const skull = [
    "...FFFFFF...",
    ".FFFFFFFFFF.",
    "FFFFFFFFFFFF",
    "FFFFKKKFFKKF",
    "FFFFKKKFFKKF",
    ".FFFKKFFKFFF",
    "...FFFFFFFF.",
    "....F.F.F.F."
  ];
  const jaw = [
    "FFFFFFF"
  ];
  const arm = [
    ".FF",
    ".F.",
    ".F.",
    ".w.",
    ".F.",
    ".F.",
    ".FF",
    "..F"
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
    const t = frame % 36;
    const swing = Math.sin(t * Math.PI / 18);
    const open = [0, 1, 2, 2, 1, 0][t % 6];
    bend(arm, 12, 8, j => -swing * j * .14);
    paint(body, 4, 8);
    bend(arm, 1, 8, j => swing * j * .18);
    paint(skull, 2, 0);
    const gap = t < 18 ? open : 0;
    paint(jaw, 6, 8 + gap);
    if (gap) dot(6, 8, "F", 1, gap);
    return canvas;
  };
})();
return skeleton_8bit;
},
function(){
const zombie_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#453049", B: "#59587b", Z: "#469687", g: "#7241b1",
    h: "#9c6cfa", f: "#49266a", X: "#77c9a8", W: "#fffefd",
    Q: "#24575b", K: "#251728", F: "#fff2ce"
  };
  const legs = [
    ".DDDDDDDD.",
    ".DDD.DDDD.",
    ".BB...BB..",
    "ZZZ...ZZ..",
    "DDD...DDD.",
    "DDDD..DDDD"
  ];
  const coat = [
    "..gggggg.",
    ".gghhgggg",
    "ggggggggg",
    ".ggggggg.",
    ".ggggfgg.",
    "ggfggggfg",
    ".g..g.f.."
  ];
  const skull = [
    "...DDD..D..",
    ".DDDDDDDDD.",
    "DDDDDDDDDDD",
    "DDZZZDDZZXX",
    ".DZXWWXXXWW",
    ".ZZXWWXXXWW",
    "..ZQQXXXXXX",
    "...ZZZKKFK.",
    ".....ZZZZZ."
  ];
  const arm = [
    "ggggg......",
    "gggggXXXXX.",
    ".gg....ZZXX",
    "........Z.Z"
  ];
  const far = [
    "gggZZZZZZ",
    ".gg....ZZ",
    "........Z"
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
    const t = frame % 64;
    const s = t * Math.PI / 32;
    paint(legs, 1, 11);
    const back = Math.round(Math.sin(s - 1.2));
    paint(far, 8, 10 + back);
    paint(coat, 1, 7);
    const lean = Math.sin(s);
    bend(skull, 3 + Math.round(lean), 1 + Math.round(Math.cos(s)), j => (6 - j) * .12 * lean);
    const reach = Math.sin(s + 1.5);
    arm.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(3 + i, 9 + j + Math.round((i - 2) * .13 * reach), row[i]);
      }
    });
    return canvas;
  };
})();
return zombie_8bit;
},
function(){
const dragon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#43bb49", N: "#248340", T: "#ea9647", Y: "#fff28a",
    G: "#ffbf2f", F: "#fff2ce", K: "#251728"
  };
  const tail = [
    ".UU.....",
    "UU......",
    "UU.UUUU.",
    ".UNUUUUU",
    "..NNUU..",
    "....NN.."
  ];
  const farWing = [
    "...NN..",
    "..NTNN.",
    ".NTTNN.",
    "NTTTNN.",
    "NNTTNNN",
    "N.NNNNN"
  ];
  const wing = [
    "...UUU..",
    "..UYYUU.",
    ".UYYYYU.",
    ".UYYNNYU",
    "UYYN..NN",
    "UNN....N"
  ];
  const dragon = [
    ".....UUU...",
    "....UUUUGG.",
    "....UUUGYYG",
    "...UUUUGYYG",
    "..UUUUGYYYG",
    ".UUUUUGYYYG",
    ".UUNUUUYYG.",
    ".NNN.UUNN..",
    "..UU..UUU.."
  ];
  const head = [
    "F...F......",
    ".F...F.....",
    "..FUUUF....",
    "..UUUUUU...",
    ".UUUUKUU...",
    ".UUUUKUUUUU",
    ".UUUUUUUUNU",
    "..UUUUUUUUU",
    "...UUGGGG.."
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
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(breath);
    const flap = Math.sin(t * Math.PI / 12);
    bend(tail, 1, 11, j => Math.max(0, 3 - j) * Math.sin(t * Math.PI / 24 - .7) * .3);
    bend(farWing, 2, 2, j => (5 - j) * .11 * flap);
    paint(wing, 0, 4 - Math.round(flap * .78));
    paint(dragon, 3, 8);
    paint(head, 6, 1 + y);
    return canvas;
  };
})();
return dragon_8bit;
},
function(){
const treasurechest_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffcc34", E: "#bc1830", M: "#78132c", T: "#ffae26",
    R: "#fc3847", Y: "#fff58b", F: "#fff2ce", K: "#281425",
    W: "#fffefd"
  };
  const chest = [
    "GGEEEEEEEEGGMMMMT",
    "GGRRRRRRRRGGMMEMT",
    "GGRRRRRRRRGGMMEMT",
    "GGRRRRRRRRGGMMMMT",
    "GGRRRRRRRRGGMMMMT",
    "GGGGGGGGGGGGTTTTT"
  ];
  const light = [
    ".GYYYYYYYYYYYYYG",
    ".YFFFFFFFFFFFFFY",
    ".YYYYYYYYYYYYYYG"
  ];
  const lid = [
    "..GGGGGGGGGGGGG..",
    ".GGRRRRRRRGGMMTT.",
    "GGGRRRRRRRGGMEMTT",
    "GGRRRRRRRRGGMMMET",
    "GGRRRRRRRRGGMMMMT",
    "GGGGGGGGGGGGTTTTT",
    "....GGGGG........",
    "....GKKKG.........",
    "....GGGGG........"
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
    const t = frame % 60;
    const open = pulse(t, 13, 20, 29, 39);
    const lift = Math.round(3 * open);
    paint(chest, 0, 10);
    if (lift) paint(light, 0, 7);
    if (lift >= 2) {
      dot(1 + Math.floor(t % 8 / 3), 9, "W", 2);
      dot(10 + Math.floor(t % 4 / 2), 8, "W", 2);
    }
    paint(lid, 0, 4 - lift);
    dot(6, 11 - lift, "K", 1, 2);
    return canvas;
  };
})();
return treasurechest_8bit;
},
function(){
const healthpotion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", C: "#c2dfff", A: "#97c1f5", R: "#d9103c",
    E: "#bd1036", W: "#fffefd", P: "#ff6583", F: "#fff2ce"
  };
  const bottle = [
    "....OOOO....",
    "....OOOO....",
    "...CCCCCC...",
    "...AAAAAA...",
    "....ACCA....",
    "....ACCA....",
    "...AACCAA...",
    "..ACCCCCCA..",
    ".ACCCCCCCCA.",
    "ACCCCCCCCCCA",
    "ACCCCCCCCCCA",
    "ACCCCCCCCCCA",
    "ACCCCCCCCCCA",
    ".ACCCCCCCCA.",
    "..ACCCCCCA..",
    "...AAAAAA..."
  ];
  const elixir = [
    "RRRRRRRRRR",
    "RRRRRRRRRR",
    "RRRRRRRRRR",
    ".RRRRRRRR.",
    "..EEEEEE.."
  ];
  const glint = [
    ".W",
    "W.",
    "W."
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
    paint(bottle, 2, 0);
    paint(elixir, 3, 10);
    for (let i = 0; i < 10; i++) {
      const y = 9 + Math.round(.56 * Math.sin(phase * 2 + i * .54) + .026 * (i - 4.5) ** 2);
      dot(i + 3, y, "P");
      if (y < 10) dot(i + 3, y + 1, "R", 1, 10 - y);
    }
    const bubble = t % 24;
    if (bubble < 21) {
      const x = (t < 24 ? 9 : 6) + Math.round(.63 * Math.sin(bubble * .36));
      const y = 13 - Math.floor(.17 * bubble);
      if (bubble >= 6 && bubble <= 17) dot(x, y, "P", 2);
      dot(x, y - 1, "F");
    }
    paint(glint, 4, 7);
    return canvas;
  };
})();
return healthpotion_8bit;
},
function(){
const manapotion_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", T: "#ea9647", A: "#95bfff",
    C: "#caf5ff", W: "#fffefd", d: "#48cdff", c: "#127fee",
    b: "#1c43ba", n: "#9affff"
  };
  const flask = [
    "......OOOOO.....",
    "......OOOOO.....",
    ".....GGGGGGG....",
    ".....TGGGGGT....",
    "......ACCCA.....",
    "......ACCCA.....",
    ".....ACCCCCA....",
    "....AWCCCCCCA...",
    "..AAWCCCCCCCCAA.",
    ".AAWCCCCCCCCCCAA",
    ".AWCCCCCCCCCCCCA",
    "..AACCCCCCCCCAA.",
    "...AACCCCCCCAA..",
    "....AACCCCCAA...",
    ".....AACCCAA....",
    "......AACAA.....",
    ".......AAA......"
  ];
  const mana = [
    "..ddddddddddd.",
    ".ccccccccccccc",
    "..ccccccccccc.",
    "...ccccccbbb..",
    "....ccccbbb...",
    ".....ccbbb....",
    "......bbb....."
  ];
  const facet = [
    "W.",
    "W."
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
    const rise = t % 24;
    const x = 8 + Math.round(.68 * Math.sin(t * Math.PI / 12));
    const y = 13 - Math.round(rise * .18);
    paint(flask, 0, 0);
    paint(mana, 1, 9);
    if (rise > 1 && rise < 22) {
      if (rise > 3 && rise < 20) {
        dot(x - 1, y, "n", 3);
        dot(x, y - 1, "n", 1, 3);
      }
      dot(x, y, "W");
    }
    paint(facet, 3, 8);
    if (t < 26) {
      const sweep = 5 + Math.round(t * .61);
      mana.forEach((row, j) => {
        const u = sweep - Math.round((9 + j) / 2);
        if (row[u] && row[u] !== ".") dot(1 + u, 9 + j, "W");
      });
    }
    return canvas;
  };
})();
return manapotion_8bit;
},
function(){
const herb_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39ae38", N: "#13703a", L: "#96e044"
  };
  const stem = [
    "..UN",
    "..UN",
    "..UN",
    ".NUN",
    ".NL.",
    ".NN."
  ];
  const middle = [
    ".....U..",
    "....LUU.",
    "...LLUUN",
    "..LLLUUN",
    ".ULLNUUN",
    ".ULNUUUN",
    "ULNUUUN.",
    "UNUUUN..",
    ".NUUN...",
    "..NN...."
  ];
  const left = [
    "LLLL....",
    "ULLLLU..",
    "UNNLLLU.",
    ".UNNNLLU",
    "..UUUNNU",
    "...NNNNU"
  ];
  const right = [
    "......LL",
    "....LLLU",
    "..LLLLNU",
    ".ULLLNUU",
    ".ULNNUU.",
    ".UNUUUN.",
    "UNNNN..."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wind = t * Math.PI / 32;
    paint(stem, 5, 11);
    const lift = pulse(t, 9, 25, 28, 44);
    bend(middle, 5, 1 - Math.round(lift), j => -.16 * (9 - j) * lift);
    paint(left, 0, 7 - Math.round(Math.sin(wind)));
    paint(right, 9, 6 + Math.round(Math.sin(wind - 1.4)));
    dot(8, 10, "N", 2, 3);
    return canvas;
  };
})();
return herb_8bit;
}
]);
