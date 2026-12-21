window.pixelBatch("1171-8bit",[
function(){
const tennisball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#abcd0d", Y: "#ebff42", L: "#d3f51c", W: "#fffff5"
  };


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
    const t = frame % 48;
    const air = Math.max(0, 1 - ((t - 14) / 12) ** 2);
    const squash = pulse(t, 24, 27, 28, 32);
    const center = 9 - Math.round(1.75 * air) + Math.round(squash);
    const angle = -.5 + Math.PI * (1 - Math.cos(t * Math.PI / 48)) / 2;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let j = -7; j <= 7; j++) {
      const y = j / (1 - .12 * squash);
      for (let i = -8; i <= 8; i++) {
        const x = i / (1 + .1 * squash);
        if (x*x + y*y > 56) continue;
        const u = c * x + s * y, v = c * y - s * x;
        const seam = Math.abs(u) - 2.2 - .104 * v * v;
        const shade = (x + 1.7) ** 2 + (y + 2) ** 2;
        const felt = shade > 68 ? "U" : shade < 22 ? "Y" : "L";
        dot(8 + i, center + j, Math.abs(seam) < .78 ? "W" : felt);
      }
    }
    return canvas;
  };
})();
return tennisball_8bit;
},
function(){
const volleyball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    b: "#1949ac", c: "#187be1", G: "#ffbd15", Y: "#ffdc29",
    C: "#dbf1ff", W: "#fffef9"
  };


  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const height = 8 - Math.round((1 - Math.cos(phase)) * .65);
    const sector = Math.PI * 2 / 3;
    for (let j = -7; j <= 7; j++) {
      for (let i = -8; i <= 7; i++) {
        const u = i + .5, v = j;
        const r = Math.hypot(u, v);
        if (r > 7.6) continue;
        const a = (Math.atan2(v, u) - phase / 3 + .27 + .82 * (r / 7.5) ** 1.8 + 4 * sector) % sector;
        const width = r * Math.sin(Math.min(a, Math.PI / 2));
        const shade = (u + 1.6) ** 2 + (v + 2.1) ** 2 > 69;
        const blue = shade ? "b" : "c";
        const gold = shade ? "G" : "Y";
        const white = shade ? "C" : "W";
        dot(8 + i, height + j, width < 2.45 ? blue : width < 4.86 ? gold : white);
      }
    }
    return canvas;
  };
})();
return volleyball_8bit;
},
function(){
const rugbyball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffaf2", T: "#ce6330", O: "#af4621", F: "#fff3bc",
    J: "#842e1d", C: "#f4e4d8"
  };
  const oval = [
    "..........WWTTTO.",
    ".......TTTTWWWTTO",
    ".....TTTTTTTOWWWO",
    "....TTTTTTFOOOOWW",
    "...WTTTTFJJFOOOOO",
    "..TWWTFJJFOOOOOOJ",
    ".TTTWWJFOOOOOOOOJ",
    ".TTTOWWOOOOOOOOJ.",
    "TTTOOOWWOOOOOOJ..",
    "OOOOOOOWWOOOJJ...",
    "OOOOOOOWCOJJ.....",
    "JOOOOOOCCJ.......",
    ".JJJJJC.........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bounce = Math.max(0, 1 - ((t - 13) / 10) ** 2);
    const tap = Math.max(0, 1 - ((t - 29) / 6) ** 2);
    oval.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const up = Math.round(bounce * (.64 + x * .073) + tap * (1.27 - x * .055));
        dot(x, 3 + j - up, row[x]);
      }
    });
    return canvas;
  };
})();
return rugbyball_8bit;
},
function(){
const tabletennis_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffc779", T: "#e99147", O: "#c36b32", R: "#fb283a",
    P: "#ff766a", E: "#ca142e", B: "#45394e", S: "#655d73",
    D: "#2e2136"
  };
  const grip = [
    ".....II.",
    "....IITO",
    "...IITO.",
    "..IITO..",
    ".IITO...",
    "IITO....",
    ".TO.....",
    ".O......"
  ];
  const rubber = [
    "....RRRR....",
    "..RPPPRRRR..",
    ".RPPRRRRRRR.",
    ".PRRRRRRRRE.",
    "RRRRRRRRRRRE",
    "RRRRRRRRRRET",
    "RRRRRRRRRRET",
    "ERRRRRRRREET",
    ".ERRRRRREET.",
    "..EEEEEETT..",
    "...IITTTT...",
    "....TO......"
  ];
  const edge = [
    ".........R",
    "........RT",
    ".......RT.",
    "......RT..",
    ".....RT...",
    "....RT....",
    "...RT.....",
    "..RT......",
    ".RT.......",
    ".T........"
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
    const turn = pulse(t, 6, 23, 30, 47);
    const width = Math.abs(Math.cos(Math.PI * turn));
    paint(grip, 0, 9);
    if (width < .33) {
      paint(edge, 5, 1);
    } else {
      const back = { R: "B", P: "S", E: "D" };
      for (let y = 0; y <= 12; y++) {
        for (let x = 4; x <= 16; x++) {
          const offset = Math.round((x + y - 16) * (.5 / width - .5));
          const ink = rubber[y + offset]?.[x - 5 + offset];
          if (ink && ink !== ".") dot(x, y, turn < .5 ? ink : (back[ink] || ink));
        }
      }
    }
    return canvas;
  };
})();
return tabletennis_8bit;
},
function(){
const dumbbell_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#979db9", B: "#45425e", S: "#686981", D: "#30263b",
    C: "#daefff"
  };
  const plates = [
    "...AB",
    "..ASB",
    "..SBB",
    ".ADDB",
    ".BDBB",
    ".BDBB",
    ".BDBB",
    ".BDBB",
    ".BDBD",
    ".DBBD",
    "..DDD",
    "...DD"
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
    const t = frame % 48;
    const lift = pulse(t, 6, 16, 26, 41);
    const y = 4 - Math.round(2 * lift);
    const shake = t >= 16 && t < 27 ? [1, 0, -1, 0][t % 4] : 0;
    dot(1 + shake, y + 5, "A", 15, 2);
    dot(1 + shake, y + 5, "C", 15);
    dot(8 + shake, y + 5, "S", 1, 2);
    plates.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(1 + i + shake, y + j, row[i]);
        dot(15 - i + shake, y + j, row[i]);
      }
    });
    return canvas;
  };
})();
return dumbbell_8bit;
},
function(){
const whistle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", B: "#515778", C: "#daefff", D: "#35314b",
    W: "#fffef9", S: "#778bb2"
  };
  const pipe = [
    "......AAABBBBBBBA",
    ".....ACBDDDCCCCCC",
    "....CCCBBBCCCCCCA",
    "...CWWWWWCAAAAAAA",
    "...WWBAABWCSSSSBB",
    ".CCWBAAAACSBB....",
    "C..CAWWWWCAS.....",
    "A..SWWCCCAAS.....",
    "CAAAACCCAAAS.....",
    ".SSSAAAAAAS......",
    "....SSSSSS.......",
    ".....SSSS........"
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
    const t = frame % 48;
    const blow = pulse(t, 3, 5, 10, 13) + pulse(t, 16, 19, 24, 27);
    const offset = Math.round(Math.sin(t * Math.PI / 2) * 1.4 * blow);
    paint(pipe, 0, 2 + offset);
    const light = pulse(t, 19, 25, 26, 34);
    if (light > .56) spark(8, 10 + offset);
    else if (light > 0) dot(8, 10 + offset, "W");
    return canvas;
  };
})();
return whistle_8bit;
},
function(){
const bowlingpin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefe", C: "#eeeef7", A: "#ccc8dc", R: "#f43c49"
  };
  const pin = [
    "...WWW...",
    "..WWWWC..",
    "..WWWWC..",
    "..WWWCA..",
    "...WCA...",
    "...RRR...",
    "...WWC...",
    "...RRR...",
    "..WWWWC..",
    "..WWWWC..",
    ".WWWWWCC.",
    ".WWWWWCA.",
    "WWWWWWCCA",
    "WWWWWWCCA",
    ".WWWWCCA.",
    ".WWCCCCA.",
    "..AAAAA.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 56;
    const rock = Math.sin(t * Math.PI / 10) * pulse(t, 0, 6, 10, 45);
    bend(pin, 4, 0, j => (16 - j) * rock * .097);
    return canvas;
  };
})();
return bowlingpin_8bit;
},
function(){
const guitar_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#482426", A: "#acbfe0", H: "#703422",
    T: "#e99147", I: "#ffc779", y: "#795142"
  };
  const wood = [
    ".............A...",
    "...........A.DTT.",
    ".........A.DDTTT.",
    "..........DDTTTDA",
    ".........DDDTTD..",
    ".....IIITDDIDDA..",
    "....IITTDDID.....",
    "....ITTDDDTTA....",
    "..IIITKKDDTT.....",
    ".IITTKKKKTTT.....",
    "IITTTKKKKTTT.....",
    "ITTTTKKKTTH......",
    "ITTHTTITTH.......",
    "TTTTHHTTT........",
    ".TTTTTTTT........",
    "..TTTTTH.........",
    "....HH..........."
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
    paint(wood, 0, 0);
    for (let i = 0; i < 6; i++) {
      const wave = pulse(t, 3 + i * 4, 5 + i * 4, 7 + i * 4, 17 + i * 4);
      if (i !== 0 && i !== 5 && wave <= .3) continue;
      const side = Math.round(i / 5);
      for (let j = 1; j <= 9; j++) {
        const bend = Math.round(wave * Math.sin(j * Math.PI / 10) * Math.sin(t * 2.1 + i));
        const ink = wave > .32 && j < 6 ? "I" : "y";
        if (j < 2 || j > 4 || wave > .32) dot(3 + side + j, 12 + side - j + bend, ink);
      }
    }
    return canvas;
  };
})();
return guitar_8bit;
},
function(){
const violin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#32202c", J: "#922517", O: "#bf3616", T: "#e96422",
    I: "#ffae55", F: "#ffe7a4", y: "#94755f"
  };
  const wood = [
    "..............OO.",
    ".............OTJO",
    "............DTOO.",
    "..........D.DDD..",
    "...........DDD.D.",
    ".......OTTDDD....",
    "......OTTDDDOT...",
    ".......TDDDOOO...",
    "...O..TDDDTOOJ...",
    "..OTTTDDTOOOJ....",
    ".OTTDDTTOJJ......",
    "TTITTTOOD........",
    "TOODDDODTO.......",
    "OODDDDOTJ........",
    ".DDDDOOJ.........",
    ".DDDOJ...........",
    "..JJ............."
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
    paint(wood, 0, 0);
    for (let s = 0; s < 4; s++) {
      const chord = pulse(t, s * 4, 5 + s * 4, 15 + s * 4, 29 + s * 4);
      const ink = chord > .55 && s === Math.floor(t / 6) % 4 ? "I" : "y";
      for (let i = 0; i <= 8; i++) {
        const vibration = Math.round(chord * Math.sin(i * Math.PI / 8) * Math.sin(t * 2.3 - s));
        const offset = Math.round(s / 3);
        dot(3 + i + offset, 12 + offset - i + vibration, ink);
      }
    }
    dot(4, 9, "D", 2);
    dot(5, 8, "D");
    dot(9, 10, "D");
    dot(8, 11, "D", 2);
    const glow = pulse(t, 17, 25, 28, 40);
    if (glow > 0) {
      const move = Math.round(2 * glow);
      dot(1 + move, 11 - move, "F", 2);
    }
    return canvas;
  };
})();
return violin_8bit;
},
function(){
const saxophone_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbd19", D: "#352033", O: "#db7510", Y: "#ffeb67",
    H: "#6d2f1a", W: "#fffeff", I: "#fff0a1"
  };
  const brass = [
    "...GG............",
    ".DDGGGG..........",
    "DDDDOGYG.........",
    ".....OGY.........",
    ".....OGG..YYYY...",
    "....OGY..YHHHHYG.",
    "....OGY..YWHHHHHY",
    "....OGG...GYGHHHY",
    "...OGY....GGGYYY.",
    "...OGG....GYGGO..",
    "..OGYO....GYGO...",
    "..OGYO....GGO....",
    "..OGG....GGGO....",
    "..OGY...GGGO.....",
    "..OGYYGGGGO......",
    "...OGGGGOO.......",
    "....OOOO........."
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
    paint(brass, 0, 0);
    for (let i = 0; i < 4; i++) {
      const press = pulse(t, 3 + i * 6, 6 + i * 6, 10 + i * 6, 14 + i * 6);
      const x = 6 - Math.round(i * .56), y = 5 + 2 * i;
      if (press > .6) {
        dot(x - 1, y + 1, "Y");
      } else {
        dot(x, y, press > .25 ? "Y" : "I", 2);
        dot(x + 1, y + 1, "O");
      }
    }
    return canvas;
  };
})();
return saxophone_8bit;
}
]);
