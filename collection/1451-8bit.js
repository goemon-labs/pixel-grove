window.pixelBatch("1451-8bit",[
function(){
const ladder_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", O: "#c36b32", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd"
  };
  const wood = [
    "TO........TO",
    "TO........TO",
    "TATTTTTTTTAT",
    "TOOOOOOOOOOO",
    "TO........TO",
    "TATTTTTTTTAT",
    "TOOOOOOOOOOO",
    "TO........TO",
    "TATTTTTTTTAT",
    "TOOOOOOOOOOO",
    "TO........TO",
    "TATTTTTTTTAT",
    "TOOOOOOOOOOO",
    "TO........TO",
    "TATTTTTTTTAT",
    "TOOOOOOOOOOO",
    "TO........TO"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const flex = Math.sin(t * Math.PI / 30);
    const slide = y => Math.round(flex * (16 - y) * .063);
    bend(wood, 2, 0, slide);
    for (let i = 0; i < 5; i++) {
      const y = 2 + 3 * i, start = 2 + i * 6;
      const light = pulse(t, start, start + 4, start + 6, start + 11);
      for (const x of [3, 12]) {
        if (light === 1) spark(x + slide(y), y);
        else if (light > 0) dot(x + slide(y), y, "C");
      }
    }
    return canvas;
  };
})();
return ladder_8bit;
},
function(){
const hammock_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9c4926", I: "#ffc779", X: "#16dabd", W: "#fffef9",
    Z: "#008ba8", T: "#e99147"
  };
  const ends = [
    ".J.............J.",
    "J.J...........J.J",
    ".JII.........IIJ.",
    "..I.II.....II.I..",
    "..I.I.......I.I..",
    "..II.........II.."
  ];
  const taut = [
    "..XX.....XX..",
    ".XWXXXXXXXWX.",
    "XWWXWWWWWXWWX",
    ".ZXXWWWWWXXZ.",
    "..ZZXXXXXZZ..",
    "....ZZZZZ...."
  ];
  const cloth = [
    "..XX.....XX..",
    ".XWWX...XWWX.",
    "XWWXXXXXXXWWX",
    ".ZXXWWWWWXXZ.",
    "..ZZXWWWXZZ..",
    "...ZXXXXXZ...",
    ".....ZZZ....."
  ];
  const low = [
    "..XX.....XX..",
    ".XWW.....WWX.",
    "XWWXX...XXWWX",
    ".ZXXXXXXXXXZ.",
    "..ZXWWWWWXZ..",
    "...ZXWWWXZ...",
    "....ZXXXZ....",
    ".....ZZZ....."
  ];
  const bars = [
    "..T.......T..",
    ".T.........T.",
    "T...........T"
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
    const t = frame % 60;
    const pose = Math.round(3 * Math.sin(t * Math.PI / 30));
    paint(ends, 0, 2);
    paint(pose > 1 ? low : pose < -1 ? taut : cloth, 2, 6);
    paint(bars, 2, 6);
    return canvas;
  };
})();
return hammock_8bit;
},
function(){
const birdcage_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", d: "#5dcaff", b: "#1959be",
    a: "#143478"
  };
  const cage = [
    "......Y......",
    ".....G.G.....",
    ".....G.G.....",
    "....GGGGG....",
    "..GG.Y.Y.GG..",
    ".G..Y...Y..G.",
    ".G.G..G..G.G.",
    "YGGGGGGGGGGGG",
    "Y.G.G.G.G.G.G",
    "Y.G.......G.G",
    "Y.G.......G.G",
    "Y.G.......G.G",
    "Y.G.......G.G",
    "Y.G.......G.G",
    "ddddddddddddd",
    ".bbbbbbbbbbb.",
    "..aaaaaaaaa.."
  ];
  const door = [
    "GGGGGGG",
    "G.Y.Y.G",
    "G.Y.Y.G",
    "G.Y.Y.G",
    "YYYYGGG"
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
    paint(cage, 2, 0);
    const slide = Math.round(4 * pulse(t, 8, 20, 31, 46));
    paint(door, 5, 9 - slide);
    return canvas;
  };
})();
return birdcage_8bit;
},
function(){
const aquarium_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#35314b", B: "#4a537e", A: "#99bce6", C: "#dbf1ff",
    n: "#9af5ff", d: "#39d9ff", c: "#1095ee", b: "#0b61bb",
    W: "#fffef9"
  };
  const tank = [
    "..DDDDDDDDDDDDD..",
    ".BACCCCCCCCCCCAB.",
    "DDDDDDDDDDDDDDDDD",
    "DAnnnnnnnnnnnnnAB",
    "DAnnnnnnnnnnnnnAB",
    "DAnnnnnnnnnnnnnAB",
    "DAdddddddddddddAB",
    "DAdddddddddddddAB",
    "DAdddddddddddddAB",
    "DAcccccccccccccAB",
    "DAcccccccccccccAB",
    "DbcccccccccccccbB",
    "DDDDDDDDDDDDDDDDD",
    ".BBBBBBBBBBBBBBB."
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
    paint(tank, 0, 1);
    const a = t * Math.PI / 28;
    for (let x = 1; x < 16; x++) {
      const wave = Math.sin(x * .9 - 2 * a) + .6 * Math.sin(x * 1.5 - a);
      const surface = 6 + Math.round(.63 * wave);
      for (let y = surface; y < 12; y++) {
        const depth = y - surface;
        const edge = x <= 2 || x >= 14;
        const ink = depth === 0 ? "W" : depth === 1 ? "n" : edge || depth > 3 ? "c" : "d";
        dot(x, y, ink);
      }
      if (x > 2 && x < 14 && wave > 0) {
        dot(x, 12, wave > .95 ? "W" : "n");
      }
    }
    dot(2, 5, "C", 1, 6);
    dot(14, 6, "C", 1, 4);
    return canvas;
  };
})();
return aquarium_8bit;
},
function(){
const trafficgate_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", B: "#424560", G: "#ffb91d", O: "#ca7026",
    Y: "#c8ff96", W: "#fffef9", R: "#fc3342", C: "#dcf1ff",
    S: "#6b769b", A: "#98b0d6", U: "#0faf4a", L: "#80f36b",
    P: "#ff8478"
  };
  const box = [
    ".DDD.",
    "BDDDB",
    "GGGGO",
    "GYGGO",
    "GYGGO",
    "GYGGO",
    "GYGGO",
    "GYGGO",
    "GYGGO",
    "GDDGO",
    "BBBBB",
    ".DDD."
  ];
  const pole = [
    "WWWRRWWWRRWWWRR",
    "CCRRRCCRRRCCRRR"
  ];
  const pivot = [
    ".SS.",
    "SCCB",
    "SABB",
    ".BB."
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

  function turn(rows, pivotX, pivotY, angle, x, y) {
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let v = 0; v < canvas.height - 4; v++) {
      for (let u = 0; u < canvas.width - 4; u++) {
        const i = pivotX + Math.round((u - x) * c + (v - y) * s);
        const j = pivotY + Math.round((v - y) * c - (u - x) * s);
        const ink = rows[j]?.[i];
        if (ink) dot(u, v, ink);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const open = pulse(t, 10, 24, 41, 57);
    const angle = Math.round(open * open * (3 - 2 * open) * 11) * .058;
    paint(box, 0, 5);
    turn(pole, 0, 0, -angle, 2, 9);
    paint(pivot, 0, 8);
    const go = t > 5 && t < 57;
    dot(1, 6, go ? "U" : "R", 3);
    dot(2, 6, go ? "L" : "P");
    return canvas;
  };
})();
return trafficgate_8bit;
},
function(){
const pylon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#f43c49", S: "#839abe", A: "#99bce6", B: "#51587b",
    C: "#dbf1ff", Z: "#027c89", X: "#24cab9", P: "#ff8980",
    Y: "#fff28a"
  };
  const tower = [
    ".......R.......",
    "......SAS......",
    "......A.S......",
    ".....A.S.S.....",
    ".....AS.AS.....",
    ".....A.B.S.....",
    "....A.A.S.S....",
    "....AA...SS....",
    "....A.S.A.S....",
    "....A..A..S....",
    "...A.AA.AS.S...",
    "...AA.....SS...",
    "...AC.....SS...",
    "..AC.A...S.SS..",
    "..A...A.S...S..",
    ".A.....A.....S.",
    "BBB.........BBB"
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(tower, 1, 0);
    const a = t * Math.PI / 28;
    for (let j = 0; j < 3; j++) {
      const y = 2 + 3 * j;
      for (const side of [-1, 1]) {
        const x = 8 + side * (5 + j);
        const lag = Math.round(Math.sin(a + j * .58) * .63);
        dot(x, y + 1, "Z");
        dot(x + lag, y + 2, "X");
        line(x, y, 8 + side * 2, y, "C");
      }
    }
    if (t % 28 < 10) {
      dot(7, 0, "P", 3);
      dot(8, 0, "Y");
      if (t % 28 >= 5) dot(8, 1, "Y");
    }
    return canvas;
  };
})();
return pylon_8bit;
},
function(){
const watertower_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#98b0d6", B: "#424560", S: "#6b769b", R: "#fc3342",
    P: "#ff8478", E: "#c21734", c: "#178ada", n: "#9ceeff",
    d: "#54c4f7", b: "#125195", W: "#fffef9", a: "#122545",
    C: "#dcf1ff"
  };
  const legs = [
    "..AA...BS...SS..",
    "..AA...BS...SS..",
    "..ABBBBBBBBBBS..",
    "..AA.A.BS.S.SS..",
    ".AA...ABSS...SS.",
    ".AA...SBSA...SS.",
    ".AA..S.BS.A..SS.",
    ".AASS..BS..AASS.",
    "BBB....BS....BBB"
  ];
  const tank = [
    "......RRR......",
    "....RPRRRRR....",
    "..RPRRRRRRRRE..",
    "RRRRRRRRRRRRREE",
    ".EEEEEEEEEEEEE.",
    "..cnddddddddc..",
    "..cnddddddddc..",
    "..cddddddcccb..",
    "..ccccccccccb..",
    "...bcccccccb...",
    ".....bbbbb....."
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
    paint(legs, 0, 8);
    paint(tank, 1, 0);
    const a = t * Math.PI / 36;
    const level = 2 + Math.round(1.35 * Math.sin(a));
    for (let i = 0; i < 4; i++) {
      dot(11, 8 - i, i === level - 1 ? "W" : i < level ? "d" : "a");
      dot(12, 8 - i, i % 2 ? "C" : "b");
    }
    const gleam = Math.round(6 + 2.7 * Math.sin(a));
    dot(gleam, 5, "W", 1, 2);
    dot(gleam + 1, 5, "n");
    return canvas;
  };
})();
return watertower_8bit;
},
function(){
const garbagetruck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fc3342", L: "#71dc62", W: "#fffef9", U: "#23ab4b",
    N: "#096435", d: "#54c4f7", C: "#dcf1ff", b: "#125195",
    D: "#2b263a", V: "#133e31", Y: "#fff574", S: "#6b769b",
    B: "#424560", A: "#98b0d6", G: "#ffb91d"
  };
  const truck = [
    "...........RR....",
    "..LLLLLLLL.WWWW..",
    ".LUUUNUUUUNWddWC.",
    "UUUUNUUUUUNWbbWb.",
    "UUNNUUUUUUNWbbWbb",
    "DDVNUUUUUUNWWWWWW",
    "DDVNNNNNNNNWWWWYY",
    "RRVNNNNNNNNSCCCCS",
    "BBBBBBBBBBBBBBBBB"
  ];
  const wheel = [
    ".DD.",
    "DAAD",
    "DAAD",
    ".DD."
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
    paint(truck, 0, 3);
    paint(wheel, 2, 10);
    paint(wheel, 11, 10);
    const lift = pulse(t, 5, 16, 23, 37);
    const h = 2 - Math.round(lift * 1.4);
    dot(0, 7, "U", 2, h);
    dot(0, 7 + h, "A", 2);
    const lamp = t % 12;
    if (lamp < 8) {
      dot(11, 3, "G", 2);
      dot(11 + Math.floor(lamp / 4), 3, "Y");
      if (lamp === 3) spark(12, 3);
    }
    return canvas;
  };
})();
return garbagetruck_8bit;
},
function(){
const tankertruck_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", B: "#424560", R: "#fc3342", d: "#54c4f7",
    b: "#125195", Y: "#ffec76", E: "#c21734", C: "#dcf1ff",
    A: "#98b0d6", S: "#6b769b", P: "#ff8478", W: "#fffef9"
  };
  const cab = [
    "....DDD..........",
    "...BBBBB...RRRR..",
    "...........RdddR.",
    "...........RdbbR.",
    "...........RbbbbR",
    "...........RRRRRR",
    "...........RRRRYY",
    "RRDDDDDDDDDEEEECC"
  ];
  const tank = [
    ".CCCCCCCCC.",
    "ACCCCCCCCCA",
    "AAAAAAAAAAA",
    "ARRRRRRRRRR",
    "SSSSSSSSSSS",
    ".BBBBBBBBB."
  ];
  const wheel = [
    ".DD.",
    "DAAD",
    "DAAD",
    ".DD."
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
    paint(cab, 0, 3);
    paint(tank, 0, 5);
    const light = t - 7;
    if (light >= 0 && light < 31) {
      for (let y = 5; y <= 9; y++) {
        const x = Math.round((light + 1.2 * (7 - y)) * .32);
        if (x < 1 || x > 9) continue;
        dot(x, y, y === 8 ? "P" : y < 7 ? "W" : "C");
      }
    }
    for (const x of [2, 8]) dot(x, 5, "B", 1, 6);
    const spin = t * Math.PI / 8;
    for (const x of [1, 6, 13]) {
      paint(wheel, x - 1, 10);
      dot(x + Math.round(.5 + .59 * Math.cos(spin)), 11 + Math.round(.5 + .59 * Math.sin(spin)), "W");
    }
    return canvas;
  };
})();
return tankertruck_8bit;
},
function(){
const freightwagon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#be4042", j: "#482333", M: "#64152a", O: "#d55142",
    T: "#e78468", H: "#842132", J: "#b2353b", B: "#515778",
    D: "#35314b", A: "#abc2df", S: "#778bb2"
  };
  const bed = [
    ".EEEEEEEEEEEEE.",
    "EjMMMMMMMMMMMjE",
    "OTTTTTTTTTTTTTO",
    "OHJJOMJJOMJJOHJ",
    "OHJJOMJJOMJJOHJ",
    "OHJJOMJJOMJJOHJ",
    ".HMMMMMMMMMMMH."
  ];
  const bogie = [
    "..BBBBBBBBBBBBB..",
    "DDDDDDDDDDDDDDDDD",
    "..DDDDDD.DDDDDD.."
  ];
  const wheel = [
    ".D.",
    "DDD",
    ".D."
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
    paint(bogie, 0, 8);
    const shift = Math.round(.72 * Math.sin(t * Math.PI / 5));
    paint(bed, 1, 3 + shift);
    const angle = t * Math.PI / 10;
    for (const x of [3, 6, 10, 13]) {
      paint(wheel, x - 1, 10);
      for (const sign of [-1, 1]) {
        const dx = Math.round(sign * Math.cos(angle));
        const dy = Math.round(sign * Math.sin(angle));
        dot(x + dx, 11 + dy, "A");
      }
    }
    dot(3, 11, "S", 4);
    dot(10, 11, "S", 4);
    return canvas;
  };
})();
return freightwagon_8bit;
}
]);
