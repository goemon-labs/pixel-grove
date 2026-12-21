window.pixelBatch("1051-16bit",[
function(){
const towel_16bit = (() => {
  // タオル　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#283359", C: "#dbf1ff", W: "#fffef9",
    b: "#1563ac", c: "#229adc", d: "#52c9f2", n: "#9fe8ff"
  };

  const back = { x: 1, y: 0, rows: [
    "......................KKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".KKKKKKKKKKKKKKKKKKKKKKBBBBBBBKKKK......",
    "KKKKKKKKKBBBBBBBBBBBBBBbbbbbbbBBKKK.....",
    "KKBBBBBBBBBbbbbbbbbbbbbbbbbbbbbBBKKKK...",
    "KKBBbbbbbbbbbbbbbbbbbbbccccbbbbbBBKKKK..",
    "KKKBbbbbbbbbbbbbbccccccccccccbbbbbBBKKK.",
    ".KKBBbbbbbbcccccccccccccccccccccbbbBBKK.",
    ".KKKBbbbccccccccccccccccccccccbbccbbBKK.",
    "..KKBBbbccccccccccccccccccccccbbccbbBKK.",
    "..KKKBbbccccccccccccccccccccccbbccbbBKK.",
    "...KKBBbccccccccccccccccccccccbbccbbBKK.",
    "...KKBBbccccccccccccccccccccccbbccbbBKK.",
    "...KKKBBccccccccccccccccccccccbbccbbBKK.",
    "....KKBBccccccccccccccccccccccbbccbbBKK.",
    "....KKKBbcccccccccccccccccccccbbccbbBKK.",
    ".....KKBbcccccccccccccccccccccbbccbbBKK.",
    ".....KKBbcccccccccccccccccccccbbccbbBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbccbBBKK.",
    ".....KKBbcccccccccccccccccccccbbbcbBBKK.",
    ".....KKbbccccccccccccccccccccccbbcbBBKK.",
    "....KKKbbccccccccccccccccccccccbbcbBBKK.",
    "....KKBbbccccccccccccccccccccccbbcbBBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbBBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbBBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbBBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbbBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbbBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbbBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbbBKK.",
    "....KKBbbbcccccccccccccccccccccbbcbbBKKK",
    "....KKBbbbcccccccccccccccccccccbbcbbBBKK",
    "....KKBbbbcccccccccccccccccccccbbcbbBBKK",
    "....KKBbbbcccccccccccccccccccccbbcbbBBKK",
    "....KKBbbbcccccccccccccccccccccbbccbBBKK",
    "....KKBBbbcccccccccccccccccccccbbccbBBKK",
    "....KKKBbbcccccccccccccccccccccbbccbBBKK",
    ".....KKBbbbcccccccccccccccccdddbbdddbBKK",
    ".....KKBbbbcccccddddddddddddddddddddbBKK",
    ".....KKBbdddddddddddddddddddnnnnnnnbbBKK",
    ".....KKBbdddddddnnnnnnnnnnnncccccccbbBKK",
    ".....KKBBnnnnnnncccccccccccccccccccbbBKK",
    ".....KKKBbbcccbbbbbccccccccccbbbbbbbbBKK",
    "......KKBbbbbbcccbbbbbbbbbbbbbBBBBBBBBKK",
    "......KKBbbbbbbbBBBBBBBBBBBBBBKKKKKKKKKK",
    "......KKBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKKKKK......................."
  ] };

  const front = { x: -2, y: -2, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKBbbbbbbbbbbbbcccccccccccccbbBBKKK.",
    "..KKKBcdddddddddddddnnnnnnnnnndcccbBBKK.",
    "..KKBbcddnnWWWWWWWWWWWWnnnnnnddddccBBKKK",
    ".KKKBcddWWWWWWnnnnnnnnnnnnnddddddccbBBKK",
    "KKKBbcdnWWWWnnnnnnnnnnnnndddddddccbbBKKK",
    "KKBbcddnnnnnnnnnnnnnnnddddddddddccbBBKK.",
    "KKBbcdnnnnnnnnnnnnddddddddccdddccbbBKKK.",
    "KKBcdnnnnnnnnnndddddddddddccdddccbbBKK..",
    "KKBcdnnnnnnnnnndddddddddddccddccbbBKKK..",
    "KKBcdnnnnnnnnnddddddddddddccddccbbBKK...",
    "KKBcdnnnnnnnndddddddddddddccddccbbBKK...",
    "KKBcdnnnnnnnddddcdddddddddccddccbbBKK...",
    "KKBcdnnnnnnnddddccddddddddccddccbbBKK...",
    "KKKccnnnnnndddddcccdddddddccddccbbBKK...",
    ".KKccnnnnnndddddcccdddddddcccdccbbBKK...",
    ".KKccnnnnnndddddccccdddddddccdccbbBKKK..",
    ".KKbcnnnnnndddddcccccddddddccdccbbbBKK..",
    ".KKbcnnnnnnddddddccccddddddccdccbbbBKK..",
    ".KKbcnnnnnnddddddccccddddddccdcccbbBKK..",
    ".KKbcnnnnnnddddddccccddddddccdcccbbBKK..",
    ".KKbcdnnnnnddddddccccddddddccdcccbbBKK..",
    ".KKbcdnnnnnddddddccccddddddccddccbbBKK..",
    ".KKbcdnnnnnddddddccccddddddccddccbbBKK..",
    ".KKBccnnnndddddddcccccdddddddddccbbBKK..",
    ".KKBccnnnndddddddcccccdddddddddccbbBKK..",
    ".KKBccnnnnddddddddccccdddddddddccbbBKK..",
    ".KKBccnnnnddddddddccccdddddddddccbbBKK..",
    ".KKBccnnnnddddddddccccdddddddddccbbBKK..",
    ".KKBccnnnndddddddddcccdddddddddccbbBKK..",
    ".KKBccnnnndddddddddcccdddddddddccbbBKK..",
    "KKKBccnnnndddddddddcccdddddddddccbbBKK..",
    "KKBBccnnnndddddddddcccdddddddddccbbbKKK.",
    "KKBBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBKK.",
    "KKBBnCCCCCCCCCCCnnnnnnnnnnnnnnnnnnnbBKK.",
    "KKBBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnbBKK.",
    "KKBBbccddddddddddddddddddddddcccccbbBKK.",
    "KKBBnCCCCCCCnnnnnnnnnnnnnnnnnnnnnnnbBKK.",
    "KKBBnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnbBKK.",
    "KKBBbccddddddddddddddddddddcccccccbbBKK.",
    "KKBBddddddddddddddddddddddddddccccbbBKK.",
    "KKBBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBBBKK.",
    "KKKBbbbbbbbbbbbbbbbbbbbbbbbbbbbBBBBKKKK.",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    bend(back, (i, y) => 2.4 * Math.sin(phase - .7) * Math.max(0, (y - 21) / 30));
    bend(front, (i, y) => Math.max(0, y - 16) * (.105 * Math.sin(phase) + .025 * Math.sin(phase * 2)));
    return canvas;
  };
})();
return towel_16bit;
},
function(){
const hairdryer_16bit = (() => {
  // ドライヤー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", R: "#f43c49",
    P: "#ff8980", Z: "#027c89", X: "#24cab9"
  };

  const dryer = { x: -2, y: -2, rows: [
    "............KKKKKKKKKK..................................",
    "..........KKKKKKKKKKKKKKKKKKKK..........................",
    "........KKKKKBBBBBBBBKKKKKKKKKKKK.......................",
    "......KKKKKBAAAAAAAAABBBBBBBBKKKKKK.....................",
    ".....KKKKBAAACCCAAAWWWWWWCCSBBBBKKKKKK..................",
    "....KKKBAACCCCCCCCCAAWWWWWWWCCBBBBKKKKKKK...............",
    "....KKBAACCCCDDDCCCCAAWWWWWWWWWWABBBBKKKKKKKKKK....KKKK.",
    "...KKKAACCDDDKKKDDDCCAAWWWWWWWWWWWWZZBBBKKKKKKKKKKKKKKKK",
    "..KKKBACCDDKKKKKKKDDCCABWWWWWWWWWWWZZZDDDBBBBBKKKKKKDDKK",
    ".KKKBACCDKKKKKKKKKKKDCCABWWWWWWWWWWXZZCDBBBDDDBBBBDDDDKK",
    ".KKBAACDKKKKKKKKKKKKKDCAAWWWWWWWWWWXZZZDBSSSBBBBDDDDBDKK",
    "KKKBACCDKKKKKKKKKKKKKDCCABWWWWWWWWWXWZZWBSSSSSSSBBBBBDKK",
    "KKBBACDKKKKKKKKKKKKKKKDCABWWWWWWWWWXWZZWBACCCCSSSSSBBDKK",
    "KKBBACDKKKKKKKKKKKKKKKDCABWWWWWWWWWXWZZCBAAAAAAASSSBBDKK",
    "KKBACCDKKKKKKKKKKKKKKKDCCAWWWWWWWWWWXZZCBSSAAAAAAAABBDKK",
    "KKBACDKKKKKKKKKKKKKKKKKDCABWWWWWWWWWXZZCBSSSSSSAAAABBDKK",
    "KKBACDKKKKKKKKKKKKKKKKKDCABWWWWWWWWWXZZCBBSSSSSSSSSBBDKK",
    "KKBACDKKKKKKKKKKKKKKKKKDCABWWWWWWWWWXZZCDBSSSSSSSSSBBDKK",
    "KKBACDKKKKKKKKKKKKKKKKKDCABWWWWWWWWWXZZCDBSSSSSSSSSBBDKK",
    "KKBBADKKKKKKKKKKKKKKKKKDABBWWWWWCCCCXZZCDBSSSSSSSSSBBDKK",
    "KKBBACDKKKKKKKKKKKKKKKDCABWWCCCCCCCCXZZCDBSSSSSSSSSBBDKK",
    "KKBBACDKKKKKKKKKKKKKKKDCABCCCCCCCCCCXZZCDBSSSSSSSBBBBDKK",
    "KKKBAADKKKKKKKKKKKKKKKDAABCCCCCCCCCXCZZDDBSSSBBBBBBBBDKK",
    ".KKBBACDKKKKKKKKKKKKKDCABBCCCCCCCCCXZZZDDBBBBBBBBBBBBDKK",
    ".KKKBBADKKKKKKKKKKKKKDABBCCCCCCCAAAXZZSDDBBBBBBDDDDDDDKK",
    "..KKBBAADKKKKKKKKKKKDAABBCCCCAAAASSZZZDDDDDDDDDDBBBKDDKK",
    "..KKKBBAADDKKKKKKKDDAABBAAAAAAASSSSZZBDDDDBBBKKKKKKKKKKK",
    "...KKKBBAADDDKKKDDDAABBAAAAAASSSSBBZZKKKKKKKKKKKKKKKKKK.",
    "....KKKBBBAAADDDAAABBBAAAAASSSSBBBBKKKKKKKKKKK..........",
    ".....KKKBBBBAAAAABBBBSSSSSSSBBBBKKKKKK..................",
    "......KKKKBBBBBBBBBSSSSSSBBBBBKKKKKK....................",
    ".......KKKKKBBBBBBBBBBBBBBBSBBKKK.......................",
    ".........KKKKKKSSCWWCCCAASSBBKKK........................",
    "...........KKKKSSCWWCCCASSBBKKK.........................",
    ".............KKSSWWWCCCASBBKKK..........................",
    ".............KKSAWWCCCBBBBBKK...........................",
    ".............KKSAWWCCCBPPPRKK...........................",
    "............KKKSCWWCCCBPPPRKK...........................",
    "............KKSSCWWCCCBRRRRKK...........................",
    "............KKSSWWWCCCBRRRRKK...........................",
    "............KKSSWWCCCCBBBBBKK...........................",
    "............KKSSWWCCCABBBBBKK...........................",
    "...........KKKSCWWCCCABBBBBKK...........................",
    "...........KKBSCWWCCCAASSBBKK...........................",
    "...........KKBSWWWCCCAASSBBKK...........................",
    "...........KKSSWWCCCCAASSSBKK...........................",
    "..........KKKSSSSSSSSSSSSSBKK...........................",
    "..........KKBSCWWCCCAAAASSBKK...........................",
    "..........KKBSCCCCCCAAAASSBKK...........................",
    "..........KKBBCCCCCCAAAASBKKK...........................",
    "..........KKKBSAAAAASSSSBBKK............................",
    "...........KKBBSSSSSSSSBBKKK............................",
    "...........KKKBBBBBBBBBBKKK.............................",
    "............KKKKKKKKKKKKKK..............................",
    ".............KKKKKKKKKKKK..............................."
  ] };

  const blades = { x: 4, y: 6, rows: [
    ".....AAAAAA......",
    "....AABBBA.......",
    "...AABBBBA.......",
    "..AABBBBA...A....",
    "..ABBBBBAA..AAA..",
    "..AABBBBAA.ABAA..",
    "..AABBBBAAAABBAA.",
    "...AABBBAAABBBBA.",
    "AAAAAAABAAABBBBAA",
    "AAAAAAAA.ABBBBBBA",
    ".AAAAAA.A.AAABBBA",
    ".AAAAAAABA..AAAB.",
    ".AAAAAAABBA..AAA.",
    "..AAA.ABBBB..AA..",
    "...A..ABBBBA..A..",
    "...AAABBBBBBA....",
    "....AABBBBBA.....",
    ".....AABBAAA.....",
    "......AAAAA......"
  ] };

  const grille = { x: 4, y: 5, rows: [
    ".......BBB.......",
    "....BBB...BBB....",
    "...BB.......BB...",
    "..BB.........BB..",
    "..B....BBB....B..",
    ".B...BB...BB...B.",
    ".B..BB.....BB..B.",
    ".B..B..AAA..B..B.",
    "B..BB.CWWAA.BB..B",
    "B..B.BCWWAAB.B..B",
    "B..B.BCCCAAB.B..B",
    "B..B.BBAAABB.B..B",
    "B..BB.BBBBB.BB..B",
    ".B..B..BBB..B..B.",
    ".B..BB.....BB..B.",
    ".B...BB...BB...B.",
    "..B....BBB....B..",
    "..BB.........BB..",
    "...BB.......BB...",
    "....BBB...BBB....",
    ".......BBB......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(dryer);
    const a = t < 30 ? Math.PI * 4 * t / 30 : 0;
    tilt(blades, 12, 15, a);
    paint(grille);
    return canvas;
  };
})();
return hairdryer_16bit;
},
function(){
const comb_16bit = (() => {
  // くし　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0"
  };

  const comb = { x: -1, y: 0, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........KKKKKKKK....",
    "...KMRRRRRRRRRRRRRRRRRRRRRRRRREEMMKKKKKKKKKMMMMMMMMK...",
    "..KMRRRPPPPPPPPPPPPPPPPPPPPPPPRRRRMMMMMMMMMRRRRRRRRMK..",
    "..KMRRIWWWWWWIIIIIIPPPPPPPPPPPPPPPPRRRRRRRRRPPPPPPPEMK.",
    ".KMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPIIIIIIPPREMK",
    "KMRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPPPPPPPPPPPPPPPREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEERRRRRRRRREEMK",
    "KPMEEERMEEERMEEERMEEERMEEERMEEEPMEMMMEEEEEEEEEEEEEEEMMK",
    "KPEEEERMEEERMEEERMEEERMEEERMEEEPEMKKKMMMMMEEEEEEEEEMMK.",
    "KPEMMMRMMMMRMMMMRMMMMRMMMMRMMMMPEK...KKKKKMMMMMEEEMMK..",
    "KPEKKKRMKKKRMKKKRMKKKRMKKKRMKKKPEK........KKKKKKMMMK...",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK..............KKK....",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KRMK.KRMK.KRMK.KRMK.KRMK.KPEK.....................",
    "KPEK.KMMK.KMMK.KMMK.KMMK.KMMK.KPEK.....................",
    "KEEK..KK...KK...KK...KK...KK..KEEK.....................",
    "KMMK..........................KMMK.....................",
    ".KK............................KK......................"
  ] };

  const tips = { x: 0, y: 10, rows: [
    "P....P....P....P....P....P....P",
    "P....P....P....P....P....P....P",
    "P....P....P....P....P....P....P",
    "P....P....P....P....P....P....P",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R",
    "R....R....R....R....R....R....R"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 21, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = Math.sin(t * Math.PI / 24) * .105;
    const slope = Math.tan(angle);
    for (const part of [comb, tips]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i, y = part.y + j;
          const dy = Math.round((x - 34) * slope);
          const mirror = part === tips && (t >= 4 && t < 28) && Math.abs(x + y / 2 - 1.9 * (t - 3)) < 2.5;
          const color = mirror && row[i] !== "." ? "W" : row[i];
          dot(x, y + dy, color);
        }
      });
    }
    return canvas;
  };
})();
return comb_16bit;
},
function(){
const toilet_16bit = (() => {
  // トイレ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#505472", S: "#7b8db0", A: "#a2b9da",
    C: "#deecfc", W: "#fffef9"
  };

  const bowl = { x: -2, y: -8, rows: [
    "...KKKKKKKKKKKKKKKKKKK.................................",
    "..KKKKKKKKKKKKKKKKKKKKK................................",
    ".KKKSSSSSSSSSSSSSSSSSKKK...............................",
    "KKKSWWWWWWWWWWWWWWWCCSKKK..............................",
    "KKBAAAAAAAAAAAAAAAAAASBKK..............................",
    "KKBAAAAAAAAAAAAAAAAAASBKK..............................",
    "KKBSAAAAAAAAAAAAAAAASSBKK..............................",
    "KKKBSSSSSSSSSSSSSSSSSBKKK..............................",
    ".KKKBBBBBBBBBBBBBBBBBKKK...............................",
    ".KKSACCWWWWWWWWCCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWCCCAACAASKK...............................",
    ".KKSACWWWWWWSAAAAASAASKK...............................",
    ".KKSACWWWWWWSSSSSSSAASKK...............................",
    ".KKSACWWWWWWWSSSSSCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK...............................",
    ".KKSACWWWWWWWWWWCCCAASKK.....KKKKKKKKKKK...............",
    ".KKSACWWWWWWWWWWCCCAASKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKSACWWWWWWWWWWCCCAASKKKKKKKKWWWWWWWWWKKKKKKKKKKK.....",
    ".KKSACWWWWWWWWWWCCCAASKWWWWWWWBBBBBBBBBWWWWWWWKKKKK....",
    ".KKSACWWWWWWWWWWCCCAWWWWWBBBBBBBBBBBBBBBBBBBWWWWWKKKK..",
    ".KKSACWWWWWWWWWWCCCWWWWBBBBBBBBBBBBBBBBBBBBBBBWWWWKKKK.",
    ".KKSACCWWWWWWWWCCAWWWWBBBBBBBBAAAAAAAAABBBBBBBBWWWWAKKK",
    ".KKSACCCWWWWWWCCAWWWWSSBBAAAAAAAAAAAAAAAAAAABBSSWWWWAKK",
    ".KKSSACCCCCCCCCCAAWWWWSSAAAAAACCCCCCCCCAAAAAASSWWWWAAKK",
    ".KKKSSACCCCCCCCCAAAWWWWSSACCCCCCCCCCCCCCCCCASSWWWWAAAKK",
    "..KKKSSAAAAAAAAABAAAWWWWWSSSSSCCCCCCCCCSSSSSWWWWWAAABKK",
    "...KKKSSSSSSSSSSSBBAAAAWWWWWWWSSSSSSSSSWWWWWWWAAAABBBKK",
    "....KKKSSSSSSSSSSSWBBAAAAAAAAAWWWWWWWWWAAAAAAAAABBSBKKK",
    ".....KKKKBAAAAAAAAAWWBBBAAAAAAAAAAAAAAAAAAAAABBBAAABKK.",
    "......KKKBBSAAAAAAAAAAAABBBBBBAAAAAAAAABBBBBBAAAAAABKK.",
    ".......KKBBSSACCCWAAAAAAAAAAAABBBBBBBBBAAAAAAWWWCCBKKK.",
    ".......KKKBSSACCCCWWWWWAAAAAAAAAAWWWWWWWWWWWWWWCCSBKK..",
    "........KKKBSAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSKKK..",
    ".........KKKSSAACCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCSBKK...",
    "..........KKKSAAACCCCCCWWWWWWWWWWWWWWWWWWWWCCCSSBKKK...",
    "...........KKSAAACWCCCCCCWWWWWWWWWWWWWWWWWCCCSSBKKK....",
    "...........KKBAAACWWWCCCCCCWWWWWWWWWWWWWCCCCSBBKKK.....",
    "...........KKBSAACWWWWWCCCCCCCCWWWWWCCCCCCSSBBKKK......",
    "...........KKKBAAAWWWWWCCCCCCCCCCCCCCCCCSSSBBKKK.......",
    "............KKBAAAWWWWCCCCAAAAACCCCCSSSSSBBBKKK........",
    "............KKBBAAWWWWCCCAAAAAASSSSSSSSBBBKKKK.........",
    "...........KKKBBAAWWWWCCCAAAAASSSSSSSBBBKKKKK..........",
    "...........KKBBBAAWWWCCCAAAAAASSSBBBBBKKKKK............",
    "..........KKKBBAACWWWCCCCAAAAAABBBBKKKKKK..............",
    "..........KKBBBAAWWWWWCCCCAAAAASBKKKKKK................",
    ".........KKKBBAACWWWWWCCCCCAAAAABBKK...................",
    ".........KKBBBAAWWWWWWWCCCCCAAAASBKK...................",
    "........KKKBBAACWWWWWWWCCCCCCAAAABKKK..................",
    "........KKBBBAAAAAAAAAAAAAAAAAAAASBKK..................",
    "........KKKBSSSSSSSSSSSSSSSSSSSSSSBKK..................",
    ".........KKBBBBBBBBBBBBBBBBBBBBBBBKKK..................",
    ".........KKKBBBBBBBBBBBBBBBBBBBBKKKK...................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "...........KKKKKKKKKKKKKKKKKKKKKK......................"
  ] };

  const lid = { x: 14, y: 13, rows: [
    "..............KKKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKKKKKKKWWWWWWWWWKKKKKKKKKKK....",
    "...KKKKKCWWWWWWWWWWWWWWWWWWWWWCKKKKK...",
    "..KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK..",
    ".KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCKK",
    "KKACCCWCCCWWWWWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKAACCCCCWCCCCCCWWWWWWWWWWWWWWCCCCCAAKK",
    "KKBAACCCCCCCCCCWCCCCWWWWCCCCCCCCCCAABKK",
    "KKKBAAAACCCCCCCCCCCCCCCCCCCCCCCAAAABKKK",
    ".KKKBBAAAAAAAAACCCCCCCCCAAAAAAAAABBKKK.",
    "..KKKKBBBAAAAAAAAAAAAAAAAAAAAABBBKKKK..",
    "...KKKKKKBBBBBBAAAAAAAAABBBBBBKKKKKK...",
    ".....KKKKKKKKKKBBBBBBBBBKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(bowl);
    const open = pulse(t, 7, 25, 37, 59);
    tilt(lid, 21, 22, -1.35 * open);
    return canvas;
  };
})();
return toilet_16bit;
},
function(){
const tissuebox_16bit = (() => {
  // ティッシュ箱　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const carton = { x: -2, y: 13, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "........KKKdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndKK.",
    ".......KKKdnnCCCCCCCCCCbbbbbbbbbbbCCCCCCCnnnnnnnnnndbKK.",
    "......KKKdnnnnnnnbbbbbbaaaaaaaaaaabbbbbbnnnnnnnnnndbcKK.",
    ".....KKKdnnnnnbbbaaaaaaaaaaaaaaaaaaaaaaabbbnnnnnnddcbKK.",
    "....KKKdnnnnnbbaaaaaaaaaaaaaaaaaaaaaaaaaaabbnnnnddcbbKK.",
    "...KKKdnnnnnbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbnnndcbbbKK.",
    "..KKKdnnnnnnnbbaaaaaaaaaaaaaaaaaaaaaaaaaaabbnnndcbbbbKK.",
    ".KKKdnnnnnnnnnbbbaaaaaaaaaaaaaaaaaaaaaaabbbnnndcbbbbbKK.",
    "KKKdnnnnnnnnnnnnnbbbbbbaaaaaaaaaaabbbbbbnnnnnddbbbbbbKKK",
    "KKdCCCCCCCCCCCCCCCCCCnnbbbbbbbbbbbnnnnnnnnnnddbbbddbbaKK",
    "KKdddddddddddddddddddddddddddddddddddddddddddbbbdddbbaKK",
    "KKaadddddddddddddddddddddddddddddddddddddddcbbbdddbbbaKK",
    "KKaadWnnnddddddddddddddddddddddddddddddddddcbbdddbbccaKK",
    "KKaadWnnnddddddddddddddddddddddddddddddddddcbdddbbcccaKK",
    "KKaadWnnnddddddddddddddddddddddddddddddddddcbddbbcccbaKK",
    "KKaadWnnnddddddddddddddddddddddddddddddddddcbbbbbccbbaKK",
    "KKaadnWnnddddddddddddddddddddddddddddddddddcbbbbbbbbbaKK",
    "KKaadnWnnddddddddddddddddddddddddddddddddddcbbbbbbbbaaKK",
    "KKKadnWnnddddddddddddddddddddddddddddddddddcbbbbbbbaaKKK",
    ".KKadnWnnddddddddddddddddddddddddddddddddddcbbbbbbaaKKK.",
    ".KKadnnnnddddddddddddddddddddddddddddddddddcbbbbbaaKKK..",
    ".KKadnnnnddddddddddddddddddddddddddddddddddcbbbbbaKKK...",
    ".KKadddddddddddddddddddddddddddddddddddddddcbbbbaaKK....",
    ".KKadddddddddddddddddddddddddddddddddddddddcbbbaaKKK....",
    ".KKaccccccccccccccccccccccccccccccccccccccccbbaaKKK.....",
    ".KKaccccccccccccccccccccccccccccccccccccccccbaaKKK......",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK.......",
    ".KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const paper = { x: 8, y: -1, rows: [
    "............KKK.............KK.....",
    "..........KKBBBKKKK.....KKKKBBK....",
    ".....KKKKKCWWWBBBBBKKKKKBBCWWBBK...",
    ".KKKKBBACWWWWWWWCABBBBCCCWWWWWBBK..",
    "KBBBAACWWWWWWWWWWWWCCCWWWWWWWWWBK..",
    ".KAACWWWWWWWWWWWWWWWWWWWWWWWWWWABK.",
    ".KBAACWWWWWWWWWWWWWWWWWWWWWWWWWWABK",
    "..KAACCWWWWWWWWWWWWWWWWWWWWWWWWABBK",
    "..KBAACWWWWCWWWWWWWWWWWWWWWWWWCABK.",
    "...KBACCWWWCCWWWWWWWWWWWWWWWWCABBK.",
    "...KBAACWWWCCWWWWWWWWWWWWWWWWCABK..",
    "....KBACWWWCCAWWWWWWWWWAWWWWCABBK..",
    "....KBACWWWCCAWWWWWWWWAAWWWCAABK...",
    "....KBCCWWWCCCWWWWWWAAAWWWCCABBK...",
    "....KBCCCWCCCCAWWWWAAAAWWCCAABK....",
    "....KBCCCWCCCCAWWWWAAAWWWCCAABK....",
    "....KBACCWCCCCAWWWAAAAWWWCCAABK....",
    "....KBBCCWCCCAAWWCAAAWWWCCCAABK....",
    ".....KBACCCAAAAAWAAAACWWCCCAABK....",
    "......KBACWAAAAACAAAAACWCCCAABK....",
    "......KBACCAAAAAAAAAAAACCCCABK.....",
    ".......KBACCCCCCCCCCCCCACABKK......",
    "........KKBBBBBAAAAACCCABKK........",
    "..........KKBBBBBBBKKKKKK..........",
    "............KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(carton);
    const phase = t * Math.PI / 28;
    const sink = Math.round(3 * pulse(t, 12, 21, 24, 42));
    paper.rows.forEach((row, j) => {
      const y = paper.y + j;
      const amount = Math.max(0, 20 - y) / 20;
      const x = paper.x + Math.round(2.7 * amount * Math.sin(phase * 2 - .1 * y));
      const v = y + Math.round(sink * amount);
      for (let i = 0; i < row.length; i++) dot(x + i, v, row[i]);
    });
    return canvas;
  };
})();
return tissuebox_16bit;
},
function(){
const pillow_16bit = (() => {
  // 枕　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#515170", S: "#8495b5", A: "#aabed8",
    C: "#dae8fb", W: "#fffefc"
  };

  const cushion0 = { x: -2, y: -2, rows: [
    "..................................................KKKK..",
    ".......................KKKKKKKKKKKK.............KKKKKKK.",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKK...KKKKKBBKK.",
    ".KKKKK........KKKKKKKKKKBBBBBBBBBBKKKKKKKKKKKKKKKBSABKK.",
    "KKKKKKKKKK..KKKKKBBBBBCCCCCCCCCSSBBBBBBBBBKKKKKBSCCABKK.",
    "KKBBBKKKKKKKKKKBBBSCCCCCCCCWWWWWWWCCCCCAABBBBSSCWWCABKK.",
    "KKBAABBBBKKKKBBBCCCCWWWWWWWWWWWWWWWWWCCCCAASCCWWWAASBKK.",
    "KKKAAAACABBBBCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWACASKKK.",
    ".KKBAAAAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACCASKK..",
    ".KKBAWAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACAABKK..",
    ".KKBSAWCCAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACCASBKK..",
    ".KKKBAWWCCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWCAASBKKK.",
    "..KKBAAWWCCCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWCCAASBBKK.",
    "..KKBSAWWCCCCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWAAAWCCAASBBKK.",
    ".KKKBSCCWWCCCCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAABBKK.",
    ".KKBSSCCWWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASBKKK",
    ".KKBSCCCWWWWWWCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWAWWCCAASBBKK",
    "KKKBSCCWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWAWWCCAASSBKK",
    "KKBBSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCCAASBKK",
    "KKBSACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWCCAAASBKK",
    "KKBSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAAASBKK",
    "KKBSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKKK",
    "KKBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWCCCAASBKK.",
    "KKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASBKK.",
    "KKBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAASBKK.",
    "KKBSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSBKK.",
    "KKBSAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSBKK.",
    "KKBBSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWCCCCCCAAASSBKKK.",
    "KKKBSAACWWWWWAAWWWWWWWWWWWWWWWWWWWWWWWWSSCCCCCAAASSBKK..",
    ".KKBSSACWWWAAAWWWWWWWWWWWWWWWWWWWWWWWWCCSSSCCAAASSBKKK..",
    ".KKBBSACWAAAAAWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSSCASSBBKK...",
    ".KKKBSCWAAAAACCCCCWWWWWWWWCCCCCCCCCCCCCCCSSSSSAASBKKK...",
    "..KKBSCWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSSSASSKKK...",
    "..KKBAWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSSASBKK...",
    ".KKKSAAACCAAAAACCCCWWWWWWWWWWWCCCCCAAAACCCSSSSSSASBKK...",
    ".KKBSCAASSCCCCAAAACCCCCCCCCAAAAAAAACCCCSSSSSSSSSSABKK...",
    ".KKBSAASSSSSSSCCAAAAAAAAAAAAAAAACCCASSSSSSBBBSSSSSSKKK..",
    ".KKBAASSBBSSSSSSSSCCCCCCCCCCCCCSSSSSSSSBBBKKKBBBBSSBKK..",
    "KKKSASBBKKKBBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKKKKKKKKBBBKK..",
    "KKBSBBKKKKKKKKKBBBSSSSSSSSSSBBBBBBBKKKKKKKK.KKKKKKKKKK..",
    "KKBBKKKKK.KKKKKKKKKBBBBBBBBBKKKKKKKKKKKK........KKKKK...",
    "KKKKKKK.......KKKKKKKKKKKKKKKKKKKKKK....................",
    ".KKKK.............KKKKKKKKKKK..........................."
  ] };

  const cushion1 = { x: -2, y: -2, rows: [
    "..................................................KKKK..",
    "................................................KKKKKKK.",
    "..............................................KKKKKBBKK.",
    ".KKKK..................KKKKKKKKKKKKKKKKKKKKKKKKKKBBABKK.",
    "KKKKKKKK........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBACABKK.",
    "KKBBKKKKKKK.KKKKKKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBACWCABKK.",
    "KKBAABBKKKKKKKKKKBBBBBCCCCCCCCCAAAAAAAAAAABBBACWWAASBKK.",
    "KKKAAAABBBKKKBBBBBCCCCCCCCCWWWWWWWWCCCCCAAAACWWWACASKKK.",
    ".KKBAAAACCBBBBCCCCCWWWWWWWWWWWWWWWWWWWWWCCCWWWWACCASKK..",
    ".KKBAWAAAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACAABKK..",
    ".KKBSAWCAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACCASBKK..",
    ".KKKBAWWCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAWCAASBKKK.",
    "..KKBAAWWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAWCCAASBBKK.",
    "..KKBSAWWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWCCAASBBKK.",
    ".KKKBSCCWWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWWCCAABBKK.",
    ".KKBSSCCWWWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASBKKK",
    ".KKBSCCCWWWWWCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASBBKK",
    "KKKBSCCWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWAWWCCAASSBKK",
    "KKBBSCCWWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSSCCWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCCAASBKK",
    "KKBSACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWCCAAASBKK",
    "KKBSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAAASBKK",
    "KKBSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKKK",
    "KKBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCCAASBKK.",
    "KKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASBKK.",
    "KKBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASBKK.",
    "KKBSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSBKK.",
    "KKBSAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSBKK.",
    "KKBBSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWCCCCCCAAASSBKKK.",
    "KKKBSAACWWWWWAAWWWWWWWWWWWWWWWWWWWWWWWWSSCCCCCAAASSBKK..",
    ".KKBSSACWWWAAAWWWWWWWWWWWWWWWWWWWWWWWWCCSSSCCAAASSBKKK..",
    ".KKBBSACWAAAAAWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSSCASSBBKK...",
    ".KKKBSCWAAAAACCCCCWWWWWWWWCCCCCCCCCCCCCCCSSSSSAASBKKK...",
    "..KKBSCWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSSSASSKKK...",
    "..KKBAWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSSASBKK...",
    ".KKKSAAACCAAAAACCCCWWWWWWWWWWWCCCCCAAAACCCSSSSSSASBKK...",
    ".KKBSCAASSCCCCAAAACCCCCCCCCAAAAAAAACCCCSSSSSSSSSSABKK...",
    ".KKBSAASSSSSSSCCAAAAAAAAAAAAAAAACCCASSSSSSBBBSSSSSSKKK..",
    ".KKBAASSBBSSSSSSSSCCCCCCCCCCCCCSSSSSSSSBBBKKKBBBBSSBKK..",
    "KKKSASBBKKKBBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKKKKKKKKBBBKK..",
    "KKBSBBKKKKKKKKKBBBSSSSSSSSSSBBBBBBBKKKKKKKK.KKKKKKKKKK..",
    "KKBBKKKKK.KKKKKKKKKBBBBBBBBBKKKKKKKKKKKK........KKKKK...",
    "KKKKKKK.......KKKKKKKKKKKKKKKKKKKKKK....................",
    ".KKKK.............KKKKKKKKKKK..........................."
  ] };

  const cushion2 = { x: -2, y: -2, rows: [
    "..................................................KKKK..",
    "................................................KKKKKKK.",
    "..............................................KKKKKBBKK.",
    ".KKKK......................................KKKKKKBBABKK.",
    "KKKKKKKK................................KKKKKKKBBACABKK.",
    "KKBBKKKKKKK......................KKKKKKKKKKKBBBSCWCABKK.",
    "KKBAABBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBSSWWAASBKK.",
    "KKKAAAABBBKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBSSSSSCWWACASKKK.",
    ".KKBAAACCCBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCAAACCWWAACASKK..",
    ".KKBAWAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWACAABKK..",
    ".KKBSAWCAACCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWACCASBKK..",
    ".KKKBAWWCCAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAWCAASBKKK.",
    "..KKBAAWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACCAASBBKK.",
    "..KKBSAWWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAWCCAASBBKK.",
    ".KKKBSCCWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAABBKK.",
    ".KKBSSCCWWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWWCCAASBKKK",
    ".KKBSCCCWWWCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASBBKK",
    "KKKBSCCWWWWWCCCCWAWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASSBKK",
    "KKBBSCCWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWAWWWCCAASBKK",
    "KKBSSCCWWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSACCWWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCCAASBKK",
    "KKBSACWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWCWCCAAASBKK",
    "KKBSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAAASBKK",
    "KKBSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASSKKK",
    "KKBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCCAASBKK.",
    "KKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASBKK.",
    "KKBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASBKK.",
    "KKBSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSBKK.",
    "KKBSAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSBKK.",
    "KKBBSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSBKKK.",
    "KKKBSAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSCCCCCCAAASSBKK..",
    ".KKBSSACWWWWAAAWWWWWWWWWWWWWWWWWWWWWWWWSSSCCCAAASSBKKK..",
    ".KKBBSACWAAAAAWWWWWWWWWWWWWWWWWWWWWWWWCCSSSSCCASSBBKK...",
    ".KKKBSCWAAAAACCCCCWWWWWWWWWWWWWWWWCCCCCCCSSSSSAASBKKK...",
    "..KKBSCWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSSSASSKKK...",
    "..KKBAWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSSASBKK...",
    ".KKKSAAACCAAAAACCCCWWWWWWWWWWWCCCCCAAAACCCSSSSSSASBKK...",
    ".KKBSCAASSCCCCAAAACCCCCCCCCAAAAAAAACCCCSSSSSSSSSSABKK...",
    ".KKBSAASSSSSSSCCAAAAAAAAAAAAAAAACCCASSSSSSBBBSSSSSSKKK..",
    ".KKBAASSBBSSSSSSSSCCCCCCCCCCCCCSSSSSSSSBBBKKKBBBBSSBKK..",
    "KKKSASBBKKKBBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKKKKKKKKBBBKK..",
    "KKBSBBKKKKKKKKKBBBSSSSSSSSSSBBBBBBBKKKKKKKK.KKKKKKKKKK..",
    "KKBBKKKKK.KKKKKKKKKBBBBBBBBBKKKKKKKKKKKK........KKKKK...",
    "KKKKKKK.......KKKKKKKKKKKKKKKKKKKKKK....................",
    ".KKKK.............KKKKKKKKKKK..........................."
  ] };

  const cushion3 = { x: -2, y: -2, rows: [
    "..................................................KKKK..",
    "................................................KKKKKKK.",
    "..............................................KKKKKBBKK.",
    ".KKKK.......................................KKKKKBBABKK.",
    "KKKKKKK...................................KKKKKBBACABKK.",
    "KKBBKKKKK...............................KKKKKBBBCWCABKK.",
    "KKBABBKKKKK.........................KKKKKKKBBBSWWAASBKK.",
    "KKKAAABBKKKKKKKK..............KKKKKKKKKKKBBBSCWWACASKKK.",
    ".KKBAAACBBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBSACCWWAACASKK..",
    ".KKBAWAAACBBBBBKKKKKKKKKKKKKKKKBBBBBAAAAACCWWWWACAABKK..",
    ".KKBSAWCAACCCCCCCBBBBBBBBBBBAAACCCCCCCCCWWWWWWACCASBKK..",
    ".KKKBAWWCAAACCCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWWAWCAASBKKK.",
    "..KKBAAWCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACCAASBBKK.",
    "..KKBSAWWCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAWCCAASBBKK.",
    ".KKKBSCCWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAABBKK.",
    ".KKBSSCCWWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWWCCAASBKKK",
    ".KKBSCCCWWWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASBBKK",
    "KKKBSCCWWWWWCCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCAASSBKK",
    "KKBBSCCWWWWWWCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWAWWWCCAASBKK",
    "KKBSSCCWWWWWWWCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASBKK",
    "KKBSACCWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCCAASBKK",
    "KKBSACWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCAAASBKK",
    "KKBSCCWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAAASBKK",
    "KKBSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAASSKKK",
    "KKBACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCCAASBKK.",
    "KKBACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCCAAASBKK.",
    "KKBAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASBKK.",
    "KKBSACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSBKK.",
    "KKBSAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSBKK.",
    "KKBBSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAASSBKKK.",
    "KKKBSAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSCWCCCCAAASSBKK..",
    ".KKBSSACWWWWAAAWWWWWWWWWWWWWWWWWWWWWWWWSSSCCCAAASSBKKK..",
    ".KKBBSACWAAAAAWWWWWWWWWWWWWWWWWWWWWWWWCCSSSSCCASSBBKK...",
    ".KKKBSCWAAAAACCCCCWWWWWWWWWWWWWWWWCCCCCCCSSSSSAASBKKK...",
    "..KKBSCWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAASSSSSASSKKK...",
    "..KKBAWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSSASBKK...",
    ".KKKSAAACCAAAAACCCCWWWWWWWWWWWCCCCCAAAACCCSSSSSSASBKK...",
    ".KKBSCAASSCCCCAAAACCCCCCCCCAAAAAAAACCCCSSSSSSSSSSABKK...",
    ".KKBSAASSSSSSSCCAAAAAAAAAAAAAAAACCCASSSSSSBBBSSSSSSKKK..",
    ".KKBAASSBBSSSSSSSSCCCCCCCCCCCCCSSSSSSSSBBBKKKBBBBSSBKK..",
    "KKKSASBBKKKBBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKKKKKKKKBBBKK..",
    "KKBSBBKKKKKKKKKBBBSSSSSSSSSSBBBBBBBKKKKKKKK.KKKKKKKKKK..",
    "KKBBKKKKK.KKKKKKKKKBBBBBBBBBKKKKKKKKKKKK........KKKKK...",
    "KKKKKKK.......KKKKKKKKKKKKKKKKKKKKKK....................",
    ".KKKK.............KKKKKKKKKKK..........................."
  ] };

  const fold = { x: 11, y: 15, rows: [
    "...........................C",
    "..........................CC",
    "........................CCC.",
    "CC....................CCCCC.",
    ".CCCCC............CCCCCAAC..",
    "..CCAAAACCCCCCCCCCCCCAAACC..",
    "...CCCAAAAAAAAAAAAAAAAACC...",
    ".....CCCAAAAAAAAAAAAAAC.....",
    "........CCCAAAAAACCCC.......",
    ".............CCCCCC........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const press = pulse(t, 5, 15, 20, 36);
    paint([cushion0, cushion1, cushion2, cushion3][Math.round(3 * press)]);
    if (press > .26) stretch(fold, 25, 20, press, .65 + .35 * press, 0, Math.round(2 * press));
    return canvas;
  };
})();
return pillow_16bit;
},
function(){
const hanger_16bit = (() => {
  // ハンガー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", j: "#49212b", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };

  const hook = { x: 16, y: -1, rows: [
    "......KKKKKKKK.......",
    "....KKDDDDDDDDKK.....",
    "...KDDDDDSSSSDDDKK...",
    "..KDDSSWWWWWWASDDDK..",
    "..KDSSCCSSSSSSASSDDK.",
    ".KDSSCCCDDDDDSSAASDK.",
    "KDSSCCCDKKKKKDDSSASDK",
    "KDSCCCDK.....KDSSSSDK",
    "KDSCCSDK.....KDDSSSDK",
    "KDSCSSDK......KDSSSDK",
    "KDSSCSDKK.....KDDDDDK",
    ".KDSSCDDDKK....KKKKK.",
    "..KDSSCSDDDK.........",
    "..KDDSSCSSDDK........",
    "...KDDDSCSSDK........",
    "....KKDDCSSDK........",
    "......KDCSSDK........",
    "......KDCSSDK........",
    "......KDCSSDK........",
    "......KDCSSDK........",
    "......KDCSSDK........",
    "......KDCSSDK........",
    "......KDSSSDK........",
    "......KDDDDDK........",
    ".......KKKKK........."
  ] };

  const wood0 = { x: 0, y: 15, rows: [
    "...........................KKKKK........................",
    "......................KKKKKKKKKKK.......................",
    "...................KKKKKKKKKjjjKKK......................",
    "..................KKKKKjjjjjjjjjKKK.....................",
    ".................KKKjOOTTTTTTJjjjKKK....................",
    "................KKKjOIIIIIIITTTJjjKKKK..................",
    "...............KKKjOOTTTTTTTTTTTTjjKKKKK................",
    "..............KKKjJOTTTTTTTTTTTTTTJjjKKKKK..............",
    "............KKKKjJOTTTTTTTTTTTTTTTTTjjjKKKKK............",
    "...........KKKKjJIITTTOOOOOOOOOOTTTTTJjjjKKKKK..........",
    "..........KKKjHJIIITOOOOOOOOOOOOOOOTTTTJHjjKKKKK........",
    "........KKKKjJIIFITOOOOOJJJJJJJJJOOOOTTTTJHjjKKKKK......",
    ".......KKKKjJIIFITOOOOHHHHHHHHHHJJJOOOOTTTJJHHjKKKKK....",
    "......KKKjHJIFFTOOOOHHHjjjjjjjjHHHHHJOOOOTOOJJHHjKKKK...",
    "....KKKKjHOIFITOOOJHHjjKKKKKKKKjjjjHHHHOOOTTOOJJHHjKKK..",
    "...KKKKjJOIFIOOOOHHjjKKKKKKKKKKKKjjjjjjHHOOOTTOOJJHjKKK.",
    "..KKKjHJIIIIOOOJHHjjKKKK......KKKKKKjjjjjHHOOOTOOJHjjKK.",
    ".KKKjHJIIIIOOJHHjjjKKK..........KKKKKKjjjjjHHOOOOOJHjKKK",
    ".KKjHJIIIOOJJHHjjKKKK..............KKKKKjjjjHHOOOOOHjjKK",
    ".KKjHJIIOOJHHjjjKKKK.................KKKKKjjjHHOOOOJHjKK",
    ".KKjJTOOOJHjjjjKKK...........KKKKKKKKKKKKKKKjjjHOOJJHjKK",
    "KKKHIOOOOHjjjKKKK...KKKKKKKKKKKKKKKKKKKKOTTTTTjHJOJHjjKK",
    "KKjOIOOOJHjjKKKKKKKKKKKKKKKKKKHTIIIIITTTTTTTTTjHJJHHjjKK",
    "KKjOIOOJHjjKKKKKKKKKKOTIIIIIIIIITTTTTTTTTTOOOOjjJHHjjKKK",
    "KKjJOOJHjjKHTTIIIIIIIIITTTTTTTTTOOOOOOOOOOOOOOjjHHjjKKK.",
    "KKjJOJJHjIIIIITTTTTTTTTOOOOOOOOOOOOOOOOOOOOHHHHHHjKKKK..",
    "KKjJJJHHjTTTTOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHKKKKKKKKK...",
    "KKjHJJHjjOOOOOOOOOOOOOOOHHHHHHHHHHKKKKKKKKKKKKKKKKK.....",
    "KKjjjHHjjOOOOOOHHHHHHHHHHKKKKKKKKKKKKKKKKKKKK...........",
    "KKKKjjjjjHHHHHHKKKKKKKKKKKKKKKKKKKK.....................",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK..............................",
    "...KKKKKKKKKKKKK........................................"
  ] };

  const wood1 = { x: -1, y: 16, rows: [
    "....................KKKKKKKKKKKKK.......................",
    "...................KKKKKKKKKKKKKKK......................",
    "..................KKKjjjjjjjjjjjKKKK....................",
    ".................KKKjjOOTTTTTTJjjKKKK...................",
    ".................KKjjOIIIIIIITTTJjjKKK..................",
    "................KKKjOOTTTTTTTTTTTJjjKKKK................",
    "...............KKKjJOTTTTTTTTTTTTTTJjKKKKK..............",
    ".............KKKKjJTTTTTTTTTTTTTTTTTJjjKKKKK............",
    "............KKKKjJIITTTOOOOTTTTTTTTTTJJjjKKKKK..........",
    "...........KKKjJIIIITOOOOOOOOOOOOTTTTTTJJjjKKKKK........",
    ".........KKKKjJIFIITOOOOJJJJOOOOOOOOTTTTOJJjjKKKKK......",
    "........KKKKjOIFITOOOOHHHHHHHHHHJOOOOOTTTTOJHjjKKKKK....",
    ".......KKKjJIFFITOOOHHHHjjjjjjjHHHHOOOOOTTTOOJHjjKKKK...",
    ".....KKKKjOIFIIOOOJHHHjjKKKKKKKKjjHHHOOOOOTTOOOJHjjKKK..",
    "....KKKKJOIIITOOJHHHjjKKKKKKKKKKKKjjjHHHOOOOTOOOOJHjKKK.",
    "...KKKjJIIIIOOJHHHjjKKKKK......KKKKKKjjjHHOOOTTOOOJjjKK.",
    "..KKKjJIIIIOJJHHjjjKKKK..........KKKKKKjjjHHOOOTOOJHjKKK",
    "..KKjHOIIOOJHHjjjKKKK...............KKKKKjjHHHOOOOOHjjKK",
    ".KKKjOTTOOJHjjjKKKKK..................KKKKjjHHHOOOOJHjKK",
    ".KKjOTOOOJHjjKKKKK...........KKKKKKKKKKKKKKjjjHHOOOJHjKK",
    "KKKOIOOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjHJOJJHjKK",
    "KKjOIOOJHjjKKKKKKKKKKKKKKKKKKKIIIIIIITTTTTTTTTjjJJJHjjKK",
    "KKjJIOJHjjKKKKKKIIIIIIIIIIIIIITTTTTTTTTTTTTTTTjjJHHHjjKK",
    "KKjJOOJHjIIIIIIITTTTTTTTTTTTTTTTTTTTTOOOOOOOOOjjjHHjjKKK",
    "KKKJOJJHjTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjjHjKKKK.",
    ".KKJJJHHjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHKKKKK..",
    ".KKjJJHHjjOOOOOOOOOOHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKK....",
    ".KKKjjjjjjHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "..KKKjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "...KKKKKKKKKKKKKKKKKK...................................",
    "....KKKKK..............................................."
  ] };

  const wood2 = { x: -1, y: 16, rows: [
    "....................KKKKKKKKKKKKK.......................",
    "...................KKKKKKKKKKKKKKK......................",
    "..................KKKjjjjjjjjjjjKKK.....................",
    ".................KKKjjOOTTTTTTJjjKKK....................",
    "................KKKjjOIIIIIIITTJjjKKK...................",
    "..............KKKKjJOTTTTTTTTTTTTjjKKK..................",
    ".............KKKKjJOTTTTTTTTTTTTTTJjKKKK................",
    "............KKKjHJIITTTTTTTTTTTTTTTJjKKKKK..............",
    "..........KKKKjJOIIITTTOOOOTTTTTTTTTTjjKKKKK............",
    ".........KKKKjJIFIITTOOOOOOOOOOOOTTTTTJjjKKKK...........",
    ".......KKKKjHJIFIITOOOOOJJJJOOOOOOOTTTTJJjjKKKK.........",
    "......KKKKjJOFFITOOOOOHHHHHHHHHHJOOOOTTTTJjjKKKKK.......",
    ".....KKKjHJIFIITOOOOHHHjjjjjjjjHHHHOOOOTTTOJjjKKKKK.....",
    "...KKKKjHOIFIIOOOOHHHjjKKKKKKKjjjjHHHOOOOTOOOHjjKKKK....",
    "..KKKKjJOIIIOOOOJHHjjKKKKKKKKKKKjjjjHHHOOOTTOOOHjjKKK...",
    ".KKKjHJIIIIOOOJHHjjjKKKK.....KKKKKjjjjjHHOOOTTOOJHjKKK..",
    ".KKjHJIIIIOOJHHjjjKKKK.........KKKKKjjjjjHHOOOTOOJHjKKK.",
    ".KKjHTIIOOJHHjjjKKKKK............KKKKKjjjjjHHOOOOOHjjKK.",
    "KKKjTOOOOJHjjjjKKKK................KKKKKjjjjHHOOOOJHjKKK",
    "KKjOIOOOOHjjjKKKK.................KKKKKKKKjjjHHOOOOHjjKK",
    "KKjOIOOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjjHOOOJHjKK",
    "KKjJIOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKOTTTTTTTTTTjHJOJJHjKK",
    "KKjJOOJHjjKKKKKKHTTTTTTIIIIIIIIIIIIIITTTTTTTTTjHJJJHjjKK",
    "KKjJOJJHjIIIIIIIIIIIIIITTTTTTTTTTTTTTOOOOOOOOOjjJHHHjjKK",
    "KKjJJJHHjTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjHHHjjKKK",
    "KKjHJJHjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHjjKKKK.",
    "KKKjjHHjjOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKK..",
    ".KKKjjjjjHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "...KKKKKKKKKKKKKKKKKK..................................."
  ] };

  const wood3 = { x: -2, y: 16, rows: [
    ".....................KKKKKKKKKKKKK......................",
    "....................KKKKKKKKKKKKKKK.....................",
    "...................KKKjjjjjjjjjjjKKK....................",
    "..................KKKjjOOTTTTTTJjjKKK...................",
    ".................KKKjjOIIIIIIITTJjjKKK..................",
    "...............KKKKjJOTTTTTTTTTTTJjjKKK.................",
    "..............KKKKjJOTTTTTTTTTTTTTTJjKKKK...............",
    "............KKKKjHJIITTTTTTTTTTTTTTTJjKKKK..............",
    "...........KKKKjJIIIITTTOOOOTTTTTTTTTJjjKKKK............",
    ".........KKKKjHOIFIITTOOOOOOOOOOOTTTTTJJjKKKK...........",
    ".......KKKKKjJIFFITTOOOOJJJJJOOOOOOTTTTOJjjKKKK.........",
    "......KKKKjJOFFIITOOOOJHHHHHHHHHHOOOOTTTTJJjKKKKK.......",
    "....KKKKjHOIFIITOOOOJHHjjjjjjjjjHHHOOOOTTTOJjjKKKK......",
    "...KKKKjJOIIIIOOOJJHHjjjKKKKKKKjjjHHHOOOOTTOJHjjKKKK....",
    "..KKKjHJIIIIOOOJJHHjjjKKKKKKKKKKKjjjHHHOOOTTOOJHjKKKK...",
    "..KKjHJIIIIOOJJHHjjjKKKKK.....KKKKKjjjHHHOOOTOOOHHjKKK..",
    ".KKKjOTIIOOJJHHjjjKKKKK.........KKKKKjjjHHHOOTTOOJHjKKK.",
    ".KKjOTOOOOJHHjjjKKKKK.............KKKKKjjjHHJOOTOOJjjKK.",
    "KKKOIOOOOJHjjjKKKKK.................KKKKKjjHHJOOOOJHjKKK",
    "KKjOIOOOJHjjKKKKK.....................KKKKjjHHHOOOOHjjKK",
    "KKjJIOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjjHOOOOJHjKK",
    "KKjJOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjHOOOJHjKK",
    "KKjJOJJHjIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTjHJOJJHjKK",
    "KKjJJJHHjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjHJJJHjjKK",
    "KKjHJJHjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjJHHHjjKK",
    "KKKjjHHjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjHHHjjKKK",
    ".KKKjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wood4 = { x: -3, y: 16, rows: [
    "......................KKKKKKKKKKKKK.....................",
    ".....................KKKKKKKKKKKKKKK....................",
    "....................KKKjjjjjjjjjjjKKK...................",
    "...................KKKjjOOTTTTTTJjjKKK..................",
    "..................KKKjjOIIIIIIITTJjjKKK.................",
    "................KKKKjJOTTTTTTTTTTTJjjKKK................",
    "..............KKKKKjJOTTTTTTTTTTTTTJJjKKKK..............",
    "............KKKKKjHJIITTTTTTTTTTTTTTJJjKKKK.............",
    "...........KKKKjHJIIIITTOOOOOTTTTTTTTJJjjKKK............",
    ".........KKKKjHJIFFIITOOOOOOOOOOOOTTTTTJjjKKKK..........",
    ".......KKKKKjJOFFIITOOOOOJJJJJOOOOOOTTTTJJjKKKK.........",
    ".....KKKKKjJOFFIITOOOOJHHHHHHHHHHJOOOOTTTOJjjKKKK.......",
    "....KKKKjJOIIIIIOOOOJHHHjjjjjjjjjHHJOOOTTTOJjjKKKK......",
    "...KKKjHJIIIIIOOOJJHHHjjKKKKKKKKjjjHHJOOOTTOJJjjKKK.....",
    "..KKKjHJIIIIOOJJHHHjjjKKKKKKKKKKKKjjjHHOOOOTOOJHjKKKK...",
    "..KKjHOTIIOOJJHHjjjjKKKKK......KKKKKjjjHHOOOTOOJHjKKKK..",
    ".KKKjOTTOOOJHHjjjKKKKKK..........KKKKKjjjHOOOTTOOJHjKKK.",
    ".KKjOIOOOOJHjjjKKKKKK..............KKKKKjjjHOOOTOOJHjKK.",
    "KKKJOIOOJJHjjKKKKK...................KKKKKjjHJOOTOJJjKKK",
    "KKjJIOOJHjjjKKKKKKKKKKKK...............KKKKjjHJOOOOJjjKK",
    "KKjJOOJHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.KKKjHHOOOOJHjKK",
    "KKjJOJJHjIIIIIIIIIIIIIIKKKKKKKKKKKKKKKKKKKKKjjHHOOOJHjKK",
    "KKjJJJHHjTTTTTTTTTTTTTTIIIIIIIIIIIIIIOHKKKKKKjjHOOOJHjKK",
    "KKjHJJHjjOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjHJOJJHjKK",
    "KKKjjHHjjOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTjHJJJHjjKK",
    ".KKKjjjjjHHHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjJHHHjjKK",
    "..KKKKKKKKKKKKKKHHHHHHHHHHHHHHHHHHHOOOOOOOOOOOjjHHHjjKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHHHHHjjKKKK.",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..................................KKKKKKKKKKKKKKKKKK...."
  ] };

  const wood5 = { x: -3, y: 16, rows: [
    "......................KKKKKKKKKKKKK.....................",
    ".....................KKKKKKKKKKKKKKK....................",
    "...................KKKKjjjjjjjjjjjKKK...................",
    "..................KKKKjjOOTTTTTTJjjKKK..................",
    "................KKKKjjJOIIIIIIITTJjjKKK.................",
    "..............KKKKKjJOOTTTTTTTTTTTJjjKK.................",
    "............KKKKKjHJIITTTTTTTTTTTTTJjKKK................",
    "..........KKKKKjHJIIIITTTTTTTTTTTTTTJjKKK...............",
    "........KKKKKjHJIIFIITTTOOOOOTTTTTTTTJjKKKK.............",
    "......KKKKKjHHOIFFITTTOOOOOOOOOOOOTTTTJjKKKK............",
    "....KKKKKjHHOIFFITTOOOOOOJJJJJOOOOOOTTTJjjKKK...........",
    "...KKKKjHHOOFFIITOOOOOJHHHHHHHHHHJOOOTTTJjjKKKK.........",
    "..KKKjHHJOIIIIOOOOOJJHHHjjjjjjjHHHHJOOOTTOJjKKKK........",
    "..KKjHHOIIIIIOOOJJHHHjjKKKKKKKKjjHHHHOOOTTOJjjKKK.......",
    ".KKKjHTIIIIOOJJHHHHjjKKKKKKKKKKKKjjHHHJOOOTOOjjKKKK.....",
    ".KKjOTTIIOOJJHHHjjjKKKKK......KKKKKjjHHHOOOTOOHjKKKK....",
    "KKKOIOOOOOJHHjjjKKKKKK..........KKKKjjjHHHOOTTOOjjKKK...",
    "KKjOIOOOJJHjjjKKKKKK..............KKKKjjjHHOOOTOOHjKKK..",
    "KKjJIOOJHHjjKKKKKK.................KKKKKjjHHJOOTOJHjKKK.",
    "KKjJOOJHHjjKKKKKKKKKKKKKKKKKKK.......KKKKjjHHJOOOOJjjKK.",
    "KKjJOJJHjjHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKjjHHOOOOJHjKKK",
    "KKjJJJHHjIIIIIIITTOOHHHHHHHHHKKKKKKKKKKKKKKjjjHOOOOHjjKK",
    "KKjHJJHjjTTTTTTTIIIIIIIIIIIIIITTTTTTTOHHHHKKKjjHOOOJHjKK",
    "KKKjjHHjjOOOOOOOOTTTTTTTTTTTTTIIIIIIITTTTTTTTTjHOOOJHjKK",
    ".KKjjjjjOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTTjHJOJJjjKK",
    ".KKKKjjjKKKKKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOjjHJJHHjKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHHHOOOOOOOOOOjjHHHHjjKK.",
    "....KKKKK...KKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHHjHHjjjKKK.",
    "........................KKKKKKKKKKKKKKKKKKKKKKKKjjKKKK..",
    ".....................................KKKKKKKKKKKKKKKK...",
    "...............................................KKKK....."
  ] };

  const wood6 = { x: -4, y: 15, rows: [
    ".......................KKKKK............................",
    "......................KKKKKKKKKKK.......................",
    ".....................KKKjjjKKKKKKKKK....................",
    "....................KKKjjjjjjjjjKKKKK...................",
    "..................KKKKjjjOOTTTTTTJjKKK..................",
    "................KKKKKjjJOIIIIIIITTJjKKK.................",
    "..............KKKKKjjJOOTTTTTTTTTTTJjKKK................",
    "............KKKKKjjHOIITTTTTTTTTTTTTJjKKK...............",
    "..........KKKKKjjHOIIIITTTTTTTTTTTTTTJjKKK..............",
    "........KKKKKjjHOIFFIITTTOOOTTTTTTTTTTJjKKK.............",
    "......KKKKKjjHOFFFIITTTOOOOOOOOOTTTTTTTJjKKKK...........",
    "....KKKKKjjHOFFIIITTOOOOOJJJOOOOOOOTTTTJJjKKKK..........",
    "...KKKKjjHOIIIIITTOOOJJHHHHHHHHHOOOOOTTTOJjjKKK.........",
    "..KKKjjHOIIIIITOOOJJHHHHjjjjjjjjHHOOOOTTTOJHjKKK........",
    "..KKjjHOIIIITOJJJHHHHjjjKKKKKKKKjjHHOOOOTTOJHjKKK.......",
    ".KKKjOOTIIOOJJHHHjjjjKKKKKKKKKKKKKjjHOOOOTTOOJjKKKK.....",
    ".KKjOITTOOOJHHjjjjKKKKKKK......KKKKKjjHOOOTTOOJHKKKK....",
    "KKKjOIOOOOJHjjjKKKKKKK...........KKKKjjjOOOOTOOJHjKKK...",
    "KKjjIOOOJJHjjKKKKKK................KKKKjjjOOOTOOOHHKKK..",
    "KKjjOOOJHjjjKKKK....................KKKKKjjOOOTOOOHHKKK.",
    "KKjJOOJHjjKKKKKKKKKKKKKKKK............KKKKjjHOOTOOJHjKK.",
    "KKjJJJJHjIIIIIOKKKKKKKKKKKKKKKKKKKK.....KKKjjHOOOOOHjKKK",
    "KKjHJJHHjTTTTTIIIIIIIIIOHKKKKKKKKKKKKKKKKKKKjHHOOOOHHjKK",
    "KKKjHJHjjOOOTTTTTTTTTTTIIIIIIIIIOOKKKKKKKKKKjjHOOOOJHjKK",
    ".KKKjjHjjOOOOOOOOOOOOOTTTTTTTTTTIIIIITTTTTOHKjjHOOOJHjKK",
    "..KKKKjjjHHHOOOOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTjHJOJJHjKK",
    "...KKKKKKKKHHHHHHHHHHOOOOOOOOOOOOOOOOOOOOTTTTTjHJJJHHjKK",
    ".....KKKKKKKKKKKKKKKKHHHHHHHHHHOOOOOOOOOOOOOOOjjJHHHjjKK",
    "..........KKKKKKKKKKKKKKKKKKKKHHHHHHHHHHOOOOOOjjHHHjjjKK",
    "....................KKKKKKKKKKKKKKKKKKKKHHHHHHHHHjjjKKKK",
    ".............................KKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".......................................KKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(hook);
    paint([wood0, wood1, wood2, wood3, wood4, wood5, wood6][3 + Math.round(3 * Math.sin(t * Math.PI / 30))]);
    return canvas;
  };
})();
return hanger_16bit;
},
function(){
const tshirt_16bit = (() => {
  // Tシャツ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", a: "#142955", b: "#114aaa", c: "#1978df",
    d: "#42aefe", n: "#81e0ff"
  };

  const tee = { x: -2, y: -2, rows: [
    ".................KKKK.............KKKKK.................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "..............KKKKaaKKKKKKKKKKKKKKKaaaKKKKK.............",
    "............KKKKaaaaaaaaaaaaaaaaaaabbaaaKKKKK...........",
    "..........KKKKKabbaabbbaaabbbabbbbabccbaaaKKKKK.........",
    ".........KKKKabbbcdaabaaaaaaaaaaabaaccccbaaaKKKK........",
    "........KKKabbbcdnnaabbbbbbbbbbbbbaaccdcccbaaaKKK.......",
    ".......KKKabbcdnnnnaaabbbbbbbbbbbaaacdnndcccbaaKK.......",
    ".......KKabcdnnnnnddaabbcccccccbbaaccdddnnnccbaKKK......",
    "......KKKacnnnnnddddaaabbbbbbbbbaaacdddddddddbaaKK......",
    ".....KKKabdnnndddddddaaaabbbbbaaaacddddddcccccbaKKK.....",
    ".....KKabcddddddddddddaadddddddaadddcbcccccccccbaKKK....",
    "....KKKbcdddddddddddddddaaaaaaaddddccbccccccccccbaKK....",
    "...KKKabcdddddbddccdddddddddddddddcccbccccccccccbaKKK...",
    "...KKabcddddddbbccccccdddddddddddccccbcccccccccccbaKKK..",
    "..KKKbccdddddbbbccdccccccccccccccccccbbcccccccccccbaKK..",
    ".KKKdbcdddddcbbbbcddcccccccccccccccccbbcccccccccccdbKKK.",
    ".KKabddbddcccbbbbcddcccccccccccccccccbbcccccccccddbbaKK.",
    "KKKbcbbddcccbbbbbbdddcccccccccccccccbbbbccccccddbbbbbKKK",
    "KKaabccbbddcbbbbbbdddcccccccccccccccbbbbbcccddbbbbbbaaKK",
    "KKKaaabcbbbdbbbbbbbdddccccccccccccccbbbbbbbdbbbbbbaaaKKK",
    ".KKKKaabbcbbbbabbbbdddccccccccccccccbbbbabbbbbbbbaaKKKK.",
    "..KKKKaaabbbbbabbbddddccccccccccccccbbbbaaabbbbaaaKKKK..",
    "....KKKKaaabaaabbbcdddccccccccccccccbbbbaaaabaaaKKKK....",
    ".....KKKKaaaaKabbccdddccccccccccccccbbbbaaKaaaaKKKK.....",
    ".......KKKKaKKabcccdddcccccccccccccbbbbbaaKKaKKKK.......",
    "........KKKKKKabcccdddcccccccccccbbbbbbbbaKKKKKK........",
    "..........KKKKabcccdddccccccccccbbbbbbbbbaKKKK..........",
    "............KKabcccddccccccccccccccbbbbbbaKK............",
    "............KKabcccddccccccccccccccbbbbbbaKK............",
    "............KKabcccddccccccccccccccbbbbbbaKK............",
    "............KKabcccddccccccccccccccbbbbbbaKK............",
    "............KKabcccddccccccccccccccbbbbbbaKK............",
    "............KKabcccddcccccccccccccccbbbbbaKK............",
    "............KKbbcccddcccccccccccccccbbbbbaKKK...........",
    "...........KKKbbccdddcccccccccccccccbbbbbaaKK...........",
    "...........KKabbccddddccccccccccccccbbbcbaaKK...........",
    "...........KKabbccddddccccccccccccccbbbcbaaKK...........",
    "...........KKabbccdddddcccccccccccccbbbcbaaKK...........",
    "...........KKabbccdddddcccccccccccccbbbcbaaKK...........",
    "...........KKabcccddddddccccccccccccbbbcbbaKK...........",
    "...........KKabcccddddddcccccccccccccbbcbbaKK...........",
    "...........KKabcccdddddddccccccccccccbbcbbaKK...........",
    "...........KKabccddddddddcccccccccccccbcbbaKK...........",
    "...........KKabccddddddcccccccccccccccbcbbaKK...........",
    "...........KKabbbbdddccccccccccccccccccbbbaKK...........",
    "...........KKabcddbbbbccccccccccccccbbbcbbaKK...........",
    "...........KKabcccddddbbbbbbbbbbbbbbccbbbbaKK...........",
    "...........KKabbbbccccddcddddddddcccbbbbbaaKK...........",
    "...........KKaaabbbbbbbbbbbbbbbbbbbbbbbaaKKKK...........",
    "...........KKKKaaaabbbbbbbbbbbbbbbbbbaaKKKKK............",
    "............KKKKKKKaaaaaaaaaaaaaaaaaaKKKKK..............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "..................KKKKKKKKKKKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const breeze = Math.sin(t * Math.PI / 27);
    tee.rows.forEach((row, j) => {
      const y = tee.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = tee.x + i;
        const hem = Math.max(0, (y - 23) / 25);
        const cuff = Math.max(0, (Math.abs(x - 25) - 13) / 12);
        const dx = Math.round(2.4 * hem * Math.sin(t * Math.PI / 27 - .9));
        const dy = Math.round(1.6 * cuff * breeze * Math.sign(x - 25));
        dot(x + dx, y + dy, row[i]);
      }
    });
    return canvas;
  };
})();
return tshirt_16bit;
},
function(){
const jeans_16bit = (() => {
  // ジーンズ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#81b7e4", H: "#733828",
    O: "#ca7026", T: "#cd852f", G: "#ffc45c", Y: "#fff28a",
    a: "#142446", b: "#1d4082", c: "#245ea7", d: "#3885ca"
  };

  const pants = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKaaaaaaBBBaaaaaaaaaaaaaaaBBBaaaaaKK.....",
    "....KKabccccBdBccccccOOOccccccBdBcccbaKK.....",
    "....KKabbbbbBdBbbbbbYYYGbbbbbbBdBbbbbaKK.....",
    "....KKabccccBdBcccccHGGGHcccccBdBccbbaKKK....",
    "...KKKabccccBdBccccccGGGccccccBdBccbbaaKK....",
    "...KKaaaaaaaBdBGGGGGGaHGGGGGGGBdBaaaaaaKK....",
    "...KKabaaaaaBdBaaaaaaaaaaaaaaaBdBaaaaaaKK....",
    "...KKabbbbbbBBBaTdcccacTccccTaBBBbbbbaaKK....",
    "...KKabbbbbbbbaTddcccacTcccccTabbbbbbaaKK....",
    "...KKabbbbbbbbTaddcccacTcccdddTabbbbbaaKK....",
    "...KKaabbbbbbaTddddccacTcccdddTabbbbbbaKKK...",
    "...KKaabbbbaaTdddddccacTcccddddTabbbbbaaKK...",
    "...KKaabGGaTTddddddccacTccccddddTTaGGbaaKK...",
    "...KKaaaGGTdddccdddccacTccccddddddTGGaaaKK...",
    "..KKKbaTTdddcccccdddcacTccccdddddddcTTaaKK...",
    "..KKabbccdcccccccdddcacTccccdddddddccbbaKK...",
    "..KKabbccdccccccccddcacTcccccddddddccbbaKK...",
    "..KKabTccdcccccccddccaTbcccccddddddccbTaKK...",
    "..KKabTcdddccccddddbbTbbbccccddddddccbTaKKK..",
    "..KKabTcdddcccddddbbbabbbbccccdddddccbTaaKK..",
    "..KKabTcdddcdddddcbbbbbbbbbcccddddddcbTbaKK..",
    "..KKabTcdddddddddbbbbbbbbbbbcccdddddcbTbaKK..",
    "..KKabTcddddddddbbbbbbbbbbbbbccdddddccTbaKK..",
    "..KKabTcdddddddcbbbbbbabbbbbbcccddddccTbaKK..",
    "..KKaTbcddddddccbbbbbbKbbbbbbcccddddccbTaKK..",
    "..KKaTbcddddddccbbbbbbKbbbbbbcccddddccbTaKK..",
    "..KKaTccdddddcccbbbbbbKbbbbbbccccddddcbTaKK..",
    ".KKKbTccdddddccbbbbbbaKbbcbbbbcccddddcbTaKK..",
    ".KKabTccdddddccbbbbbbaKabcbbbbcccddddcbTaKK..",
    ".KKabTccddddcccbbbbbbKKabcbbbbcccddddcbTaKKK.",
    ".KKabTccddddcccbbbbbbKKKbbbbbbccccdddcbTbaKK.",
    ".KKabTccddddcccbbbbbaKKKbbcbbbccccdddccTbaKK.",
    ".KKabTcdddddccbbbbbbaKKKbbcbbbccccdddccTbaKK.",
    ".KKabTcddddcccbbbbbbaKKKabcbbbbcccddcccTbaKK.",
    ".KKabTcdbbdccbbbcbbbKKKKabcbbbbccccdcbcTbaKK.",
    ".KKabTcdddbbbbbbcbbbKKKKabbcbbbbcccbbccTbaKK.",
    ".KKabTcddddcbbbccbbaKKKKKbbcbbbbcbbccccTbaKK.",
    ".KKabTcdddccbbbccbbaKK.KKbbcbbbbbccccccTbaKK.",
    ".KKaTbcdddcbbbbccbbaKK.KKabcbbbbbccccccbTaKK.",
    ".KKaTbcddccbSSbcbbbKKK.KKabccbbbbbcccccbTaKK.",
    ".KKaTbcccSSSbbccbbaKK..KKabbcbbdddcccccbTaKK.",
    ".KKaTccSScbbbbccbbaKK..KKabbcbbbbbddddcbTaKK.",
    ".KKaTccccbbbbbccbbaKK..KKKbbcbbbbbbccccbTaKK.",
    "KKKbTccccbbbbbccbbaKK...KKabccbbbbccccccTaKKK",
    "KKabTcccbbbcccccbaKKK...KKabccbbbcccccccTbaKK",
    "KKaaaaaaaaaaaaaabaKK....KKabcaaaaaaaaaaaaaaKK",
    "KKabcddddddddddbaaKK....KKabaddddddddddccbaKK",
    "KKabcddddddddddbaaKK....KKabaddddddddddccbaKK",
    "KKabcccccccccccbaaKK....KKKaabcccccccccccbaKK",
    "KKabcccccccccccbaKKK.....KKaabcccccccccccbaKK",
    "KKaTTTTTTTTTTTTTaKK......KKaaTTTTTTTTTTTTTaKK",
    "KKaaaaaaaaaaaaaaaKK......KKaaaaaaaaaaaaaaaaKK",
    "KKKaaaaaaaaaaaaaKKK......KKKKaaaaaaaaaaaaaKKK",
    ".KKKKKKKKKKKKKKKKK........KKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKK...........KKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    pants.rows.forEach((row, i) => {
      const y = pants.y + i;
      const amount = Math.max(0, y - 20) / 32;
      const left = Math.round(1.6 * amount * Math.sin(phase));
      const right = Math.round(1.6 * amount * Math.sin(phase - 2.4));
      for (let j = 0; j < row.length; j++) {
        const x = pants.x + j;
        dot(x + (x < 20 ? left : right), y, row[j]);
      }
    });
    return canvas;
  };
})();
return jeans_16bit;
},
function(){
const sneaker_16bit = (() => {
  // スニーカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#9d1030",
    E: "#c91631", R: "#ff3543", P: "#ff7564", j: "#501025",
    H: "#781632", p: "#ff90b5"
  };

  const shoe = { x: -2, y: -2, rows: [
    "........................KKKK.............................",
    ".....................KKKKKKKK............................",
    "......KKK...........KKKKKjjKKK...........................",
    "....KKKKKK.........KKKjjjDDjKKK..........................",
    "...KKKKjKKKK......KKKjDDDDMMjKKK.........................",
    "..KKKjjjjKKKK.....KKjDDDDDMMMjKKK........................",
    "..KKjMDDDDjKKKKKKKKKDDDDDMMMMMjKKK.......................",
    "..KKjMCCDBBBKKKKKKKDDDDDDMMMMMMjKKK......................",
    ".KKKjMCCCCBBBBjjjDDDDDDDMMMMMMMMjKKK.....................",
    ".KKjMMECCCCCBBBBDDDDDDDMMMMMMMMMMjKKK....................",
    ".KKjMEEEECCCCCBBBBDDDDDMMMMMMMMMMjjKKK...................",
    ".KKjMEEEEEDCCWWWWWWWDDMMMMMMMMMMMMjjKKK..................",
    ".KKjERRPPEEDDWWWWWWWMMMMMMMMMMMMMMMjjKKKK................",
    "KKKjEPPRRPPEEEDDDDEEMMMMMMMMMMMMMMMMjjKKKKKKK............",
    "KKjjEPPPPPPPPRRpppppRMMMMMMMMMMMMMMMMjjjKKKKKKKK.........",
    "KKjMEPPPPPPPPPRRRRRRRRRMMMMMMMMMMMMMMMMMjjjjKKKKKK.......",
    "KKjMEPPPPPPPRPPPPPPPPRRRMMMMMMMMMMMMMMMMMMMMjjjKKKK......",
    "KKjMRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMMMMEEEEESSSjjKKKK....",
    "KKjMRRRRRRRRRPRRRRRRRRRRRRRMMMMMMMMMMRRRRRSSSCCSSjKKKK...",
    "KKjMRRRRRRRRRRPRRRRRRRRRRRRRRRRMMMMRRRRRSSCCCWWCCSSjKKK..",
    "KKjjMMMRRRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRSSCCWWWWWWCSjKK..",
    "KKjjEEMMMMMRRRRRRPRRRRRRRRRRRRRRRRRRRRRSSCCWWWWWWWWCSKKK.",
    "KKjjEEEEEMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRSSCWWWWWWWWWWSjKK.",
    "KKjjEEEEEEEMMMRRRRRRRRRRRRRRRRRRRRRRRRSSCCCWWWWWWWCCCSKKK",
    "KKjEEEEEEEEEMMMMRRRRRRRRRRRRRRRRRRRRRRSSCCCCCWWCWWWWBBjKK",
    "KKBBBBBEEEEEEMMMMMRRRRRRRRRRRRRRRRRRRSCCCCWWWWWWWWWWCAjKK",
    "KKBCWWWWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWWWWWWWWWWCCWCAjKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAjKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCABjKK",
    "KKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCABKKK",
    "KKBACCCCAAACCCCAAACCCCAAACCCCAAACCCCCCCCCCCCCCCCCCSSABKK.",
    "KKBACCCCAAACCCCAAACCCCAAACCCCAAACCCCCCCCCCCCCCSSSSABBBKK.",
    "KKBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABBBjjKK.",
    "KKKBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBjjKKKK.",
    ".KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const laces = { x: 14, y: 4, rows: [
    "..........WWA.........",
    "..CCCC...WWWA.........",
    ".WWWWWC.WWWAA.........",
    "CWWWWWCCWWAAH.WWA.....",
    "CCCCCCCCWAAH.WWWA.....",
    ".CCWWCCWAAH.WWWAA.....",
    "..WWWCWAAH.WWWAAH..WWA",
    "..WWAAAAH.WWWAAH..WWWA",
    ".WWW.HHH.WWWAAH..WWWAA",
    ".WWA.....WWAAH..WWWAAH",
    "WWW......AAAH..WWWAAH.",
    "WWA......HHH..WWWAAH..",
    "AA............WWAAH...",
    "..............AAAH....",
    "..............HHH....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 21, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 3, 11, 13, 22);
    const jump = Math.round(2 * pulse(t, 16, 21, 22, 27));
    for (const part of [shoe, laces]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i, y = part.y + j;
          const dy = Math.round(.14 * lift * Math.max(0, x - 6));
          dot(x, y - dy - (part === laces ? jump : 0), row[i]);
        }
      });
    }
    return canvas;
  };
})();
return sneaker_16bit;
}
]);
