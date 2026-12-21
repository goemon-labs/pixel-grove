window.pixelBatch("121-8bit",[
function(){
const gardener_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", J: "#aa5128", t: "#ffdab3", c: "#258ee8",
    W: "#fffefd", R: "#f43c49", K: "#251728", L: "#adec55",
    V: "#154336", F: "#fff2ce", Y: "#fff28a", H: "#733828"
  };
  const florist = [
    "....GGGGG....",
    "..GGGGGGGGG..",
    "..RRRRRRRRR..",
    "GGGGGGGGGGGGG",
    ".JJJJJJJJJJJ.",
    ".JJJJttttttJ.",
    ".JJJttKtttKJ.",
    ".JJJttKtttKJ.",
    "..JJttttttt..",
    "..WWcWWWcWW..",
    ".WWWcGGGcWWW.",
    ".WWccccccWW..",
    "...ccccccc...",
    "..ccccccccc..",
    "..HHH..HHH...",
    ".HHHH..HHHH.."
  ];
  const bouquet = [
    "..R..Y.L.",
    ".RYRYYYV.",
    "..RY.Y.R.",
    "V.YYY.RYR",
    ".V.YFRFR.",
    "..FFFFtt.",
    "...ttFV..",
    "...VV...."
  ];
  const sleeve = [
    "WWWtt",
    "WWWtt",
    ".WW.."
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
    const hug = Math.max(0, Math.sin(t * Math.PI / 20));
    const y = Math.round(hug);
    paint(florist, 0, 0);
    bouquet.forEach((row, j) => {
      const swing = Math.round((6 - j) / 8 * Math.sin(t * Math.PI / 10));
      for (let i = 0; i < row.length; i++) dot(7 + i - y + swing, 8 + j - y, row[i]);
    });
    paint(sleeve, 2, 10 - y);
    return canvas;
  };
})();
return gardener_8bit;
},
function(){
const manta_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", W: "#fffefd", C: "#daeaff", Y: "#fff28a"
  };
  const tail = [
    "aaaaa...",
    "...aaaaa"
  ];
  const back = [
    "......a",
    "....baa",
    "..bbbaa",
    ".bbbbaa",
    "bbbbbba"
  ];
  const ray = [
    "........d...aa",
    "...bbbbdWdbaa.",
    ".bbbbbbdddbb..",
    "abbWbbcbbaYaba",
    "..aCCCCbbbbCCb",
    "....aaaaaaa..."
  ];
  const fin = [
    "abcccccbb",
    "aabbWcbb.",
    ".aanbbc..",
    "..aabbc..",
    "....aab..",
    "......a.."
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
    const y = 5 + Math.round(Math.sin(phase));
    tail.forEach((row, j) => {
      const x = Math.round(0.5 + 0.5 * Math.sin(phase + j));
      for (let i = 0; i < row.length; i++) dot(x + i, y + 2 + j, row[i]);
    });
    back.forEach((row, j) => {
      const x = 6 + Math.round((4 - j) * Math.sin(phase) / 3);
      for (let i = 0; i < row.length; i++) dot(x + i, y - 4 + j, row[i]);
    });
    paint(ray, 3, y);
    let prev = 0;
    fin.forEach((row, j) => {
      const lift = Math.round(j / 3 * Math.sin(phase - j / 3));
      for (let i = 0; i < row.length; i++) {
        for (let k = Math.min(lift, prev); k <= lift; k++) dot(5 + i, y + 4 + j + k, row[i]);
      }
      prev = lift;
    });
    return canvas;
  };
})();
return manta_8bit;
},
function(){
const flamingo_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff90b5", r: "#de4180", I: "#ffdf9e", K: "#251728",
    M: "#7e1933"
  };
  const body = [
    "...ppppp..",
    ".ppppppppp",
    "prrrrppppp",
    "..rrrrrrr.",
    "....rrr...",
    ".....r.rr.",
    ".....r...r",
    ".....rrrr.",
    ".....r....",
    ".....r....",
    ".....MMM.."
  ];
  const neck = [
    "..pp",
    ".pp.",
    "pp..",
    "pp..",
    ".pp.",
    "..pp",
    "..pp"
  ];
  const curve = [
    ".ppp",
    "..pp",
    "...p",
    "..pp",
    "..pp",
    "..p."
  ];
  const head = [
    ".ppp..",
    "ppKpI.",
    "pppIIK",
    ".pp.KK",
    ".....K"
  ];
  const tilt = [
    ".ppp.",
    "ppppp",
    "ppKp.",
    ".pII.",
    "..IK.",
    ".KK.."
  ];
  const down = [
    ".ppp.",
    "ppKpp",
    ".ppp.",
    "IIpp.",
    "KK...",
    "K...."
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
    const dip = Math.max(0, Math.sin((t - 5) * Math.PI / 28));
    const peck = Math.max(0, Math.min(1, (dip - 0.74) * 5));
    const bob = Math.round(peck * (0.55 + 0.45 * Math.cos((t - 19) * Math.PI / 4)));
    paint(body, 1, 5);
    if (dip < 0.5) paint(neck, 8, 2);
    else paint(curve, 8, 2);
    if (dip < 0.25) paint(head, 9, 0);
    else if (dip < 0.7) paint(tilt, 7, 0);
    else paint(down, 6, 1 + bob);
    return canvas;
  };
})();
return flamingo_8bit;
},
function(){
const harp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbf2f", O: "#ca7026", d: "#64ceff", c: "#258ee8",
    W: "#fffefd", Y: "#fff28a"
  };
  const frameGold = [
    ".GGG..GGG........",
    "GddGGGGGGGG......",
    "GccGG....GGGGG..G",
    ".GGG.......GGGGGG",
    ".GG...........GG.",
    ".GG..........GG..",
    ".GG.........GG...",
    ".GG........GG....",
    ".GG.......GG.....",
    ".GG......GG......",
    ".GG.....GG.......",
    ".GG....GG........",
    ".GG...GG.........",
    ".GG..GG..........",
    ".GGGGG...........",
    "GGGGGGGG.........",
    "OOOOOOOO........."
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
    for (let i = 0; i < 6; i++) {
      const x = 14 - i * 2;
      const top = [3,3,2,1,1,1][i];
      const end = 4 + 2 * i;
      const age = t - i * 5;
      for (let y = top; y <= end; y++) {
        const bend = age >= 0 && age < 6 && y > top && y < end;
        dot(x + (bend ? (age % 2 ? -1 : 1) : 0), y, "W");
      }
      if (age > 0 && age < 10 && end > Math.ceil(age / 2)) dot(x, end - Math.ceil(age / 2), "Y");
    }
    paint(frameGold, 0, 0);
    return canvas;
  };
})();
return harp_8bit;
},
function(){
const onigiri_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", V: "#154336", Q: "#0b5263"
  };
  const rice = [
    "......WWW......",
    ".....WWWWW.....",
    "....WWWRWWW....",
    "...WWWRRRWWW...",
    "...WWWRRRWWW...",
    "..WWWWWRWWWWW..",
    ".WWWWWWWWWWWWW.",
    ".WWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWW",
    ".WWWWWWWWWWWWW.",
    "..WWWWWWWWWWW.."
  ];
  const seaweed = [
    "VVVVVVV",
    "VVVVVVV",
    "VVVVVVV",
    "VVVVVVV",
    "VVVVVVV",
    "QQQQQQQ"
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
    const press = [0,0,1,2,3,3,2,1,0,0,1,2,3,2,1][t] || 0;
    rice.forEach((row, j) => {
      const inset = (press >= 2 && j > 1) || (press === 1 && j >= 8 && j <= 10) ? 1 : 0;
      for (let i = 0; i < row.length; i++) {
        const x = i < 5 ? i + inset : i > 9 ? i - inset : i;
        dot(x, 1 + j, row[i]);
      }
    });
    paint(seaweed, 4, 8);
    return canvas;
  };
})();
return onigiri_8bit;
},
function(){
const fountain_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", S: "#8893b6",
    c: "#258ee8", d: "#64ceff"
  };
  const stone = [
    ".......W.......",
    "......ACA......",
    "..AdddAAAdddA..",
    "..WCCCCCCCCCW..",
    "...AAAAAAAAA...",
    "......ACA......",
    "......ACA......",
    ".ddddCAAACdddd.",
    "WCCCCCCCCCCCCCW",
    ".AAAAAAAAAAAAA.",
    "...SSSSSSSSS...",
    ".....AAAAA.....",
    "....CCCCCCC...."
  ];
  const jet = [
    "..ddd..",
    ".d..cd.",
    "c....cd"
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
    const rise = Math.round(Math.sin(t * Math.PI / 9));
    paint(stone, 0, 2);
    for (const side of [-1,1]) {
      jet.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) dot(7 + (6 - i) * side, 1 + j - side * rise, row[i]);
      });
      for (const span of [3,5]) {
        for (let j = 0; j < 5; j++) {
          const x = 7 + side * (span + Math.floor((j + 1) / 4));
          dot(x, 5 + j, (t + span + side - 2 * j) % 7 === 0 ? "W" : "d");
        }
      }
      dot(7 + side * 6, 4 + (t + 2 * side + 9) % 3, "d");
    }
    return canvas;
  };
})();
return fountain_8bit;
},
function(){
const maple_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#733828", J: "#aa5128", o: "#ff6b22", R: "#f43c49",
    G: "#ffbf2f"
  };
  const branch = [
    "HH.............",
    ".HHHH..........",
    "...JHHHHHH.....",
    "...J...JHHHHHH.",
    "...J...J....JHH",
    ".......J....J.."
  ];
  const maple = [
    "..R...R..",
    "..RR.RR..",
    "R.RRRRR.R",
    ".RRRRRRR.",
    "..RRRRR..",
    ".RR.R.RR.",
    "....R....",
    "....R...."
  ];
  const gold = [
    ".G...G.",
    ".GG.GG.",
    "GGGGGGG",
    ".GGGGG.",
    "G.GGG.G",
    "...G...",
    "...G..."
  ];
  const leaf = [
    "o.o.o",
    ".ooo.",
    "ooooo",
    ".ooo.",
    "..o.."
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
    const wind = Math.sin(t * Math.PI / 28);
    paint(branch, 0, 1);
    for (const [rows, x, y, sway] of [[maple,0,4,-wind],[gold,9,5,wind]]) {
      rows.forEach((row, j) => {
        const shift = Math.round((j - 1) * sway / 7);
        for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
      });
    }
    const fall = Math.max(0, t - 16);
    const cx = 7 + Math.round(1.3 * Math.sin(fall / 6));
    const cy = 7 + Math.round(fall * 0.15);
    const c = Math.cos(0.07 * fall), s = Math.sin(0.07 * fall);
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        const ink = leaf[2 + Math.round(y * c - x * s)]?.[2 + Math.round(x * c + y * s)];
        if (ink) dot(cx + x, cy + y, ink);
      }
    }
    return canvas;
  };
})();
return maple_8bit;
},
function(){
const coin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", W: "#fffefd"
  };
  const face = [
    "....GGGGG....",
    "..GGYYYYYGG..",
    ".GYGGGGGGGYG.",
    ".GGGGGYGGGGG.",
    "GYGGGYOYGGGYG",
    "GYGGYOOOYGGYG",
    "GYGYOOOOOYGYG",
    "GYGGYOOOYGGYG",
    "GYGGGYOYGGGYG",
    ".GGGGGYGGGGG.",
    ".GYGGGGGGGYG.",
    "..GGYYYYYGG..",
    "....GGGGG...."
  ];
  const rim = [
    ".G.",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    "GGO",
    ".O."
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
    const top = 2 - Math.round(2 * Math.sin(t * Math.PI / 36) ** 2);
    const span = Math.round(6 * Math.abs(Math.cos(t * Math.PI / 18)));
    paint(rim, 6, top);
    if (span > 1) {
      face.forEach((row, j) => {
        for (let i = -span; i <= span; i++) {
          dot(7 + i, top + j, row[6 + Math.round(6 * i / span)]);
        }
      });
    }
    if (t >= 15 && t <= 21) {
      const r = Math.abs(18 - t) < 2 ? 1 : 0;
      dot(10 - r, top + 2, "W", r * 2 + 1);
      dot(10, top + 2 - r, "W", 1, r * 2 + 1);
    }
    return canvas;
  };
})();
return coin_8bit;
},
function(){
const microphone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#202e63", A: "#acbfe0", B: "#59587b", R: "#f43c49",
    M: "#7e1933", d: "#64ceff"
  };
  const mic = [
    "....AAA...",
    "...AAAAA..",
    "...ABABA..",
    "...BABAB..",
    "...ABABA..",
    "...AAAAA..",
    ".a.AAAAA.a",
    ".a.AARAA.a",
    ".a.AAAAA.a",
    ".a..AAA..a",
    "..a.....a.",
    "...aaaaa..",
    ".....a....",
    ".....a....",
    "..aaaaaaa."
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
    paint(mic, 3, 1);
    if (t % 18 >= 10) dot(8, 8, "M");
    const pulse = t % 12;
    for (const side of [-1,1]) {
      for (let i = 0; i < 2; i++) {
        if (pulse < 4 * i || pulse > 7 + i * 3) continue;
        for (let j = -2 - i; j <= 2 + i; j++) {
          const offset = 6 + 2 * i - (Math.abs(j) === 2 + i ? 1 : 0);
          dot(8 + offset * side, 5 + j, "d");
        }
      }
    }
    return canvas;
  };
})();
return microphone_8bit;
},
function(){
const umbrella_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 19;
  const ctx = canvas.getContext("2d");
  const palette = {
    c: "#258ee8", W: "#fffefd", b: "#2a56ae", d: "#64ceff",
    H: "#733828"
  };
  const canopy = [
    ".......b.......",
    ".....ccWcc.....",
    "...ccWWccWWc...",
    "..ccWWWccWWcc..",
    ".cccWWcccWWWcc.",
    ".ccWWWcccWWWcc.",
    "cccWWWcccWWWccc",
    "cc..W..c..W..cc"
  ];
  const cane = [
    "...H",
    "...H",
    "...H",
    "...H",
    "H..H",
    "H..H",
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
    const t = frame % 48;
    const angle = Math.sin(t * Math.PI / 24);
    paint(cane, 4, 8);
    canopy.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const tilt = Math.round((i - 7) * angle / 9);
        dot(i, j + tilt, row[i]);
      }
    });
    for (const [x,start] of [[0,0],[14,12],[2,24],[11,36]]) {
      const age = (t + start) % 48;
      if (age < 12) {
        const y = 8 + Math.round((x - 7) * angle / 9 + age * age / 24);
        dot(x, y, "d");
        if (age < 5) dot(x, y - 1, "d");
      }
    }
    return canvas;
  };
})();
return umbrella_8bit;
}
]);
