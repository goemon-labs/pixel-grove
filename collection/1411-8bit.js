window.pixelBatch("1411-8bit",[
function(){
const testtube_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf3ff", W: "#fffffc", n: "#9af5ff", A: "#9ecbf4",
    b: "#0b61bb", Y: "#c8ff96", N: "#0b753c", U: "#0faf4a",
    L: "#80f36b"
  };
  const tube = [
    "..........CC...",
    ".........CWnn..",
    "........CWnnnnA",
    "........CnnnnnA",
    ".......CWnnnnA.",
    "......CWnnnnA..",
    ".....CWnnnnnA..",
    ".....CnnnnnA...",
    "....CWnnnnA....",
    "...CWnnnnnA....",
    "..CWnnnnnA.....",
    "..CnnnnnA......",
    ".CWnnnnnA......",
    ".CnnnnnA.......",
    ".CnnnnA........",
    "..CAAA........."
  ];
  const lip = [
    ".CCC....",
    "CAbbCC..",
    ".CAbbbC.",
    "..CCAbbb",
    "....CCAA",
    "......C."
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
    const a = t * Math.PI / 24;
    const level = 8 + Math.round(.61 * Math.sin(a));
    tube.forEach((row, j) => {
      const y = j + 1;
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        const depth = y - level - Math.round(.67 * Math.sin(a * 2 + x * .93));
        if (ink === "n" && depth >= 0) {
          ink = depth === 0 ? "Y" : row[x + 1] === "A" ? "N" : "U";
        }
        dot(x, y, ink);
      }
    });
    for (const [delay, x, y] of [[0, 3, 14], [10, 4, 13], [17, 6, 12]]) {
      const age = (t + delay) % 24;
      const h = y - Math.round(age * .23);
      if (h <= level || age > 17) continue;
      const u = x + Math.round(age * .14 + .35 * Math.sin(age * .33));
      dot(u, h, age < 3 ? "L" : "W");
    }
    paint(lip, 9, 0);
    return canvas;
  };
})();
return testtube_8bit;
},
function(){
const conicalflask_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf3ff", A: "#9ecbf4", B: "#526291", n: "#9af5ff",
    W: "#fffffc", i: "#de9cff", g: "#7a20c9", h: "#ac4cfd"
  };
  const neck = [
    ".CCCCC.",
    "CABBBAA",
    ".CCCCC.",
    ".CnnnA.",
    ".CnnnA.",
    ".CnnnA."
  ];
  const glass = [
    "......CnnnA.....",
    ".....CWnnnnA....",
    ".....CnnnnnA....",
    "....CWnnnnnnA...",
    "...CWnnnnnnnnA..",
    "...CnnnnnnnnnA..",
    "..CWnnnnnnnnnnA.",
    ".CWnnnnnnnnnnnnA",
    ".CnnnnnnnnnnnnnA",
    ".CCnnnnnnnnnnnAA",
    "..AAAAAAAAAAAAA."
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
    const t = frame % 52;
    const a = t * Math.PI / 26;
    paint(neck, 5, 0);
    glass.forEach((row, j) => {
      const y = j + 6;
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        const wave = (x - 8) * Math.sin(a * 2) * .28 + .57 * Math.cos(x * .72 + a * 2);
        const depth = y - 10 - Math.round(wave);
        if (ink === "n" && depth >= 0) {
          ink = depth === 0 ? "i" : j === 9 ? "g" : "h";
        }
        dot(x, y, ink);
      }
    });
    for (const [side, delay] of [[1, 0], [-1, 13]]) {
      const fall = (t + delay) % 26;
      if (fall < 5 || fall > 17) continue;
      const y = 8 + Math.round((fall - 5) * .23);
      const x = 8 + side * Math.round(2 + (y - 8) * .6);
      dot(x, y, "g");
      dot(x, y - 1, "i");
    }
    return canvas;
  };
})();
return conicalflask_8bit;
},
function(){
const beaker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf3ff", A: "#9ecbf4", n: "#9af5ff", W: "#fffffc",
    c: "#1095ee", b: "#0b61bb", d: "#39d9ff", B: "#526291"
  };
  const cup = [
    "...CCCCCCCC.....",
    ".CCAAAAAAAACC...",
    "CAnnnnnnnnnnAACC",
    ".CCCCCCCCCCCCCC.",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CWnnnnnnnnnCA..",
    ".CCAAAAAAAAACA..",
    "..AAAAAAAAAAA..."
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
    const t = frame % 54;
    paint(cup, 0, 0);
    const level = 8 - Math.round(.76 * Math.sin(t * Math.PI / 27));
    for (let y = level; y < 15; y++) {
      dot(3, y, "c", 9);
      dot(11, y, "b");
    }
    dot(4, level - 1, "d", 7);
    dot(3, level, "n", 9);
    dot(4, level + 1, "d", 7);
    const ripple = (t % 27) / 27;
    if (ripple > .1 && ripple < .93) {
      const width = Math.ceil(4 * ripple);
      for (let x = -width; x <= width; x++) {
        const h = Math.round(ripple * Math.sqrt(1 - (x / width) ** 2));
        dot(7 + x, level - h, "d");
        dot(7 + x, level + h, "W");
      }
    }
    for (let j = 0; j < 5; j++) {
      const w = j % 2 ? 2 : 3;
      dot(12 - w, 5 + 2 * j, j < 2 ? "B" : "W", w);
    }
    return canvas;
  };
})();
return beaker_8bit;
},
function(){
const microscope_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", A: "#99bce6", S: "#6888b9", B: "#4a537e",
    D: "#35314b", W: "#fffef9", R: "#f43c49", G: "#ffbf2f",
    c: "#128fea", Y: "#fff28a"
  };
  const stand = [
    "...CCCCC......",
    "..CCCASS......",
    ".CCCSS........",
    ".CCS..........",
    "CCS...........",
    "CCS...........",
    "CCS...........",
    "CCS...........",
    ".CCSBBBBBBBBBB",
    ".CSSSSSSSSSSSS",
    "..CSS.........",
    "...CSS........",
    "..CCCCCSBBCCC.",
    "CCCCCCCCCCCCCC",
    ".SSSSSSSSSSSS."
  ];
  const scope = [
    "......DD..",
    ".....DDDD.",
    "....WCDDDD",
    "...WWCCDD.",
    "..CCCSS...",
    ".DDDDSS...",
    "DD.CCBSS..",
    "D..RR.GS.."
  ];
  const knob = [
    ".DD.",
    "DccD",
    "DccD",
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const focus = pulse(t, 4, 17, 22, 35) + .5 * pulse(t, 34, 40, 44, 51);
    paint(stand, 1, 2);
    paint(scope, 6, Math.round(focus * 1.35));
    paint(knob, 3, 4);
    const angle = focus * 4 - 2.6;
    dot(Math.round(4.5 + 1.25 * Math.cos(angle)), Math.round(5.5 + 1.25 * Math.sin(angle)), "C");
    dot(9, 13, focus < .3 ? "c" : focus < .75 ? "G" : "Y", 3);
    if (focus > .55) {
      dot(10, 12, "W");
      dot(10, 14, "Y");
    }
    if (focus > .86) dot(9, 10, "W", 2);
    return canvas;
  };
})();
return microscope_8bit;
},
function(){
const balance_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", G: "#ffbd19", T: "#ef9516", O: "#db7510",
    R: "#f43c49"
  };
  const central = [
    "....Y....",
    "...YGG...",
    "....G....",
    "....G....",
    "....G....",
    "....T....",
    "....G....",
    "....G....",
    "....G....",
    "....G....",
    "....G....",
    "....G....",
    "...YGG...",
    "...TGO...",
    "..GGGGG..",
    ".YGGGGGG.",
    "OOOOOOOOO"
  ];
  const pan = [
    "YYYYYYY",
    ".GGGGG.",
    "..OOO.."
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
    const t = frame % 72;
    paint(central, 4, 0);
    const swing = Math.sin(t * Math.PI / 18) * (1 - t / 72) ** 1.18;
    const shift = Math.round(swing * 2.35);
    for (const side of [-1, 1]) {
      const x = 8 + side * 5, y = 4 + side * shift;
      line(x, y, x - 3, y + 5, "T");
      line(x, y, x + 3, y + 5, "T");
      paint(pan, x - 3, y + 5);
      line(8, 4, x - side, y - 1, "G");
      dot(x, y - 1, "Y", 1, 2);
    }
    dot(7, 3, "G", 3, 3);
    dot(8, 4, "R");
    return canvas;
  };
})();
return balance_8bit;
},
function(){
const atom_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    n: "#9af5ff", d: "#39d9ff", R: "#f43c49", G: "#ffbf2f",
    P: "#ff8980", c: "#1095ee", a: "#153b84"
  };
  const orbits = [
    "....dd...nn....",
    "...n..d.n..d...",
    "...n...n...d...",
    "..n..ddndd..d..",
    "..nddn...nddd..",
    ".d.n.n...n.d.d.",
    "d..nn.....dd..d",
    "d..n.......d..d",
    "n..nn.....dd..n",
    ".n.n.d...d.d.n.",
    "..nnnd...dnnd..",
    "..n..nndnn..d..",
    "...n...d...d...",
    "...n..d.n..d...",
    "....dd...nn...."
  ];
  const core = [
    ".RRG.",
    "RPRGG",
    "RRGGR",
    "GGRRR",
    ".GRR."
  ];
  const electron = [
    ".c.",
    "caa",
    ".a."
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
    paint(orbits, 1, 1);
    const balls = [];
    for (let i = 0; i < 3; i++) {
      const axis = i * Math.PI / 3;
      const c = Math.cos(axis), s = Math.sin(axis);
      const a = t * Math.PI / 30 + i * 2.2;
      const u = 7 * Math.cos(a), v = 3.55 * Math.sin(a);
      const x = 7 + Math.round(u * c - v * s);
      const y = 7 + Math.round(v * c + u * s);
      balls.push({x, y, front: v >= 0});
    }
    for (const p of balls) if (!p.front) paint(electron, p.x, p.y);
    paint(core, 6, 6);
    for (const p of balls) if (p.front) paint(electron, p.x, p.y);
    return canvas;
  };
})();
return atom_8bit;
},
function(){
const dna_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", R: "#fc3342", E: "#c21734", c: "#178ada",
    b: "#125195"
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
    const strands = [];
    for (let j = 0; j <= 45; j++) {
      const a = phase + j * Math.PI / 15;
      const x = Math.round(4.6 * Math.cos(a));
      const y = Math.round(j / 3);
      if (j % 6 === 2 && Math.abs(x) > 1) dot(8 - Math.abs(x), y, "C", 2 * Math.abs(x) + 1);
      for (const side of [-1, 1]) {
        strands.push({x: 8 + x * side, y, red: side === 1, front: Math.sin(a) * side >= 0});
      }
    }
    for (const near of [false, true]) {
      for (const p of strands) {
        if (p.front !== near) continue;
        const ink = p.red ? (near ? "R" : "E") : (near ? "c" : "b");
        dot(p.x - 1, p.y, ink, 2, 2);
      }
    }
    return canvas;
  };
})();
return dna_8bit;
},
function(){
const bacterium_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    U: "#39ad32", L: "#91df38", Y: "#f1fb80", N: "#18733a"
  };
  const cell = [
    "......ULLLU..",
    "....ULYYLLUU.",
    "...ULLLLYNLLU",
    "..ULLLNNNNLLU",
    ".ULYLNLLULUU.",
    "ULYLNNLLLUU..",
    "ULLNLLLYUU...",
    "ULNLULUU.....",
    "ULLLUU.......",
    ".UUU........."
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
    const t = frame % 48;
    const wave = t * Math.PI / 24;
    const rise = Math.round(Math.sin(wave));
    for (const [i, point] of [[14, 3], [15, 6], [13, 8], [11, 9], [9, 11], [6, 12], [4, 10], [5, 7], [7, 5], [9, 4], [11, 3]].entries()) {
      const angle = -.8 + i * Math.PI * 2 / 11 + .53 * Math.sin(wave * 2 - i * 1.15);
      const x = point[0], y = point[1] + rise;
      line(x, y, x + Math.round(1.5 * Math.cos(angle)), y + Math.round(1.5 * Math.sin(angle)), "U");
    }
    let x = 6, y = 11 + rise;
    for (let i = 1; i <= 6; i++) {
      const nx = 6 - i;
      const ny = 11 + rise + Math.round(.56 * i + .8 * Math.sin(wave * 2 - i * 1.19));
      line(x, y, nx, ny, "L");
      x = nx;
      y = ny;
    }
    paint(cell, 4, 3 + rise);
    return canvas;
  };
})();
return bacterium_8bit;
},
function(){
const planet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd977", Y: "#ffeb67", G: "#f7a038", T: "#dc7027",
    O: "#db7510", F: "#fff3bb", W: "#fffeff"
  };
  const rear = [
    "...........IYYYY.",
    ".........IY.....Y",
    ".......IY........",
    ".....IY..........",
    "...IY............",
    "..Y..............",
    ".Y...............",
    "Y................",
    "Y................"
  ];
  const front = [
    "................Y",
    "...............FY",
    "..............FY.",
    "............FFY..",
    "..........FFY....",
    "........FFY......",
    ".....FFFY........",
    "..FFFY...........",
    "YYY.............."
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

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(rear, 0, 4);
    const travel = t * Math.PI / 36;
    for (let y = -5; y <= 5; y++) {
      for (let x = -5; x <= 5; x++) {
        if (x * x + y * y > 29) continue;
        const z = Math.sqrt(30 - x * x - y * y);
        const a = Math.atan2(x - .38 * y, z) - travel;
        const h = y + .37 * x + z * .19;
        const band = Math.floor(h + .47 * Math.sin(3 * a + h * .33));
        const ink = ["G", "T", "G", "I", "G"][(band + 15) % 5];
        dot(8 + x, 8 + y, h > 3 ? "O" : ink);
      }
    }
    dot(5, 5, "F", 2);
    paint(front, 0, 5);
    const h = (t % 36) / 36;
    if (h > .1 && h < .85) {
      const a = (1 - h) * Math.PI;
      const x = Math.round(7 * Math.cos(a));
      const y = Math.round(-.42 * x + 2.5 * Math.sin(a));
      if (h > .4 && h < .58) spark(8 + x, 8 + y);
      else dot(8 + x, 8 + y, "W");
    }
    return canvas;
  };
})();
return planet_8bit;
},
function(){
const fullmoon_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe884", F: "#fff7bc", G: "#f6ad3b", I: "#ffd564",
    W: "#fffeff"
  };
  const moon = [
    "......YYYYY......",
    "....FFFFFFFFY....",
    "...FFFFFFGGFFY...",
    "..FFFFFFFYIFFYY..",
    ".FFFGGGFFFFFFFFY.",
    ".FFGIIIGFFFFGGYY.",
    "YFFFGGGFFFFFYIYYY",
    "YFFFFFFFFFYYYYYYY",
    "YFFFFFFGGFYYYGGGI",
    "YFFFFFGIIYYYYYGGI",
    "YFFYFFFYYYYYYYYII",
    ".YIGGYYYYGGGYYYI.",
    ".YYIGYYYYGIIGYII.",
    "..YYIIYYYYIIIII..",
    "...IIYYIYYYYII...",
    "....IIIIIIIII....",
    "......IIIII......"
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    moon.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        const r = Math.hypot(x - 8, y - 8);
        if (ink !== "." && r > 6.55) {
          const light = Math.cos(Math.atan2(y - 8, x - 8) - a + 2.42);
          if (light > .88 && r > 7) ink = "W";
          else if (light > .56) ink = "F";
          else if (light > .1) ink = "Y";
        }
        dot(x, y, ink);
      }
    });
    return canvas;
  };
})();
return fullmoon_8bit;
}
]);
