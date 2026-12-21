window.pixelBatch("1521-8bit",[
function(){
const yarnball_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff789b", u: "#ffbed1", r: "#de3169"
  };
  const wool = [
    "....ppppp....",
    "..puupprprp..",
    ".puppprpprpp.",
    ".ppprrpprppr.",
    "ppprppprpprpp",
    "prrppprpprppr",
    "pppprrpppprrp",
    "prrrpppprrppr",
    "rpprpprrpprrr",
    ".rprrrppprrp.",
    ".rrpppprrprr.",
    "..rrprrprrr..",
    "....rrrrr...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const pull = pulse(t, 1, 23, 31, 56);
    let u = 10, v = 11;
    for (let i = 1; i <= 6; i++) {
      const x = 9 + i + Math.round(pull * i / 6);
      const y = 13 + Math.round(Math.sin(i * 1.12 + pull) - Math.max(0, 3 - i));
      line(u, v, x, y, "p");
      u = x;
      v = y;
    }
    turn(wool, 6, 6, -.34 * pull, 7 - Math.round(pull), 8);
    return canvas;
  };
})();
return yarnball_8bit;
},
function(){
const threadspool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffd588", T: "#ec9345", H: "#7e3823", O: "#cd702f",
    X: "#2acebd", z: "#91ffdb", Z: "#008690", J: "#ab4e27"
  };
  const spool = [
    "...IIIIIII...",
    ".IIITTTTTIII.",
    "ITTTTHHHTTTTT",
    "OTTTTTTTTTTTO",
    ".OOOOOOOOOOO.",
    ".XzXXXXXXXXZ.",
    ".ZZZZZXXXXZZ.",
    ".XXzzXZZZZZZ.",
    ".XXXXXzXXXXZ.",
    ".ZZZZZXXXXZZ.",
    ".XXzzXZZZZZZ.",
    ".XXXXXXXXXXZ.",
    ".ZZZZZZXXZZZ.",
    "TZZZXXXXZZZZT",
    "ITTTTTTTTTTTO",
    ".OTTTTTTTTTO.",
    "...OOOOOOO..."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(spool, 0, 0);
    const unwind = pulse(t, 3, 22, 31, 51);
    for (let i = 0; i < 3; i++) {
      const x = 1 + (i * 4 + Math.round(3 * unwind)) % 11;
      dot(x, Math.abs(x - 6) > 3 ? 3 : 4, i === 1 ? "I" : "J");
    }
    const y = 9 - Math.round(3 * unwind);
    line(2, y + 2, 11, y, "z");
    line(12, y, 14, y, "X");
    dot(15, y + 1, "X", 1, 3 + Math.round(5 * unwind));
    return canvas;
  };
})();
return threadspool_8bit;
},
function(){
const thimble_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", W: "#fffefb", A: "#abc4e5", B: "#505478",
    S: "#788eb7"
  };
  const silver = [
    "....CCCCC....",
    "...CWCCCCA...",
    "..CCAAAAAAA..",
    "..ABABABABA..",
    "..ACAAAAAAS..",
    "..BABABABAS..",
    ".AACAAAAAAAS.",
    ".AABABABABAS.",
    ".ACAAAAAAAAS.",
    ".ABABABABAAS.",
    ".ACAAAAAAAAS.",
    ".AABABABABAS.",
    ".SSSSSSSSSSS.",
    "CWWCCCCCCCCCA",
    "AAAAAAAAAAAAS",
    "..SSSSSSSSS.."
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
    const t = frame % 60;
    const a = pulse(t, 7, 20, 24, 37) - .4 * pulse(t, 37, 41, 43, 49);
    const y = 1 - Math.round(Math.abs(a));
    bend(silver, 2, y, j => (j - 14) * .091 * a);
    if (t > 12 && t < 43) {
      const row = Math.floor((t - 13) / 5);
      const x = (t - 13) % 5 * 2 + 4;
      dot(x, 3 + row * 2 + y, "W");
    }
    return canvas;
  };
})();
return thimble_8bit;
},
function(){
const zipper_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc7ea", C: "#daefff", W: "#ffffff", B: "#485184",
    D: "#302d4f", b: "#1552af", c: "#148cef", S: "#778fbf"
  };
  const slider = [
    ".AAA.",
    "ACWCA",
    "BAAAB",
    ".ADA.",
    ".CDA.",
    ".CAA."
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
    const closed = pulse(t, 2, 22, 29, 52);
    const latch = 9 - Math.round(6 * closed);
    for (let y = 0; y <= 16; y++) {
      const gap = Math.round(Math.max(0, latch - y) * .48);
      for (const sign of [-1, 1]) {
        const x = 8 + sign * gap;
        dot(x + sign, y, "D");
        dot(x + sign * 2, y, "b");
        dot(x + sign * 3, y, "c");
        if (y === 0 || y === 16) continue;
        const tooth = (y & 1) === (sign > 0 ? 1 : 0);
        dot(x + sign, y, tooth ? "C" : "B");
        if (tooth) dot(x, y, "A");
      }
      if (!gap) dot(8, y, y % 2 ? "S" : "C");
    }
    paint(slider, 6, latch - 1);
    return canvas;
  };
})();
return zipper_8bit;
},
function(){
const sewbutton_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    E: "#c91138", P: "#ff8383", R: "#fd3048", M: "#7d1635",
    W: "#fffefa"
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
    const t = frame % 52;
    const rock = pulse(t, 4, 15, 18, 32) - .46 * pulse(t, 31, 36, 38, 46);
    const y = 8 - Math.round(Math.abs(rock) * 1.1);
    const a = rock * .16;
    const holes = [];
    for (const i of [-2.5, 2.5]) {
      for (const j of [-2.5, 2.5]) {
        holes.push([Math.round(i - 1.5 * a * j - .5), Math.round(j + 1.5 * a * i - .5)]);
      }
    }
    for (let j = -7; j <= 7; j++) {
      for (let i = -8; i <= 8; i++) {
        const d = i * i + j * j * 1.23;
        if (d > 68) continue;
        if (holes.some(([u, v]) => (i === u || i === u + 1) && (j === v || j === v + 1))) continue;
        const rim = d > 34;
        const color = rim ? (j > 4 ? "E" : i + j < -5 ? "P" : "R") : d < 23 ? "R" : j < 1 ? "M" : "P";
        dot(i + 8, y + j, color);
      }
    }
    if (t >= 8 && t < 26) {
      const turn = 3.35 + (t - 8) / 12;
      const x = 8 + Math.round(6 * Math.cos(turn) + rock * .3);
      dot(x, y + Math.round(6 * Math.sin(turn)), "W", t < 12 || t > 22 ? 1 : 2);
    }
    return canvas;
  };
})();
return sewbutton_8bit;
},
function(){
const safetypin_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeefe", A: "#abc4e5", W: "#fffefb", B: "#505478"
  };
  const spring = [
    ".CCA.",
    "CA..C",
    "C...C",
    "AC.CA",
    ".AAA."
  ];
  const hood = [
    "..CCC..",
    ".CWCCA.",
    "ACCCCAA",
    "..BCCA.",
    "..ACA..",
    "..BA..."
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

  function line(x, y, u, v, ink, width = 1) {
    const steps = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= steps; i++) {
      dot(Math.round(x + (u - x) * i / steps), Math.round(y + (v - y) * i / steps), ink, width, width);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const open = pulse(t, 5, 19, 25, 35);
    const pressure = pulse(t, 3, 6, 8, 12) + pulse(t, 34, 36, 37, 40);
    line(1, 12, 9, 2, "A", 2);
    line(1, 12, 9, 2, "W");
    paint(spring, 0, 11);
    const angle = .34 * open - .05 * pressure;
    const x = 4 + Math.round(9 * Math.cos(angle) + 10 * Math.sin(angle));
    const y = 13 + Math.round(9 * Math.sin(angle) - 10 * Math.cos(angle));
    line(4, 13, x, y, "C");
    paint(hood, 8, 0);
    return canvas;
  };
})();
return safetypin_8bit;
},
function(){
const binderclip_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", B: "#454761",
    D: "#302d45"
  };
  const back = [
    "....AAAA....",
    "...A....A...",
    "..A......A..",
    "..A......A..",
    "...A....A...",
    "...A....A...",
    "...A....A...",
    "..A......A..",
    "AAA......AAA"
  ];
  const front = [
    "....CCCC....",
    "...C....C...",
    "..W......C..",
    "..C......C..",
    "...C....C...",
    "...C....C...",
    "...C....C...",
    "..C......C..",
    "CCC......CCC"
  ];
  const clip = [
    "BBBBBDDDDDBBBBB",
    "DDDDDDDDDDDDDDD",
    "DBBBDDDDDDDDDDD",
    ".BBBBDDDDDDDDD.",
    ".BBBDDDDDDDDDD.",
    "..BDDDDDDDDDD..",
    "..DDDDDDDDDDD.."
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
    const fold = Math.PI * pulse(t, 5, 21, 33, 51);
    paint(back, 4, 0);
    paint(clip, 1, 8);
    const height = Math.cos(fold);
    front.forEach((row, j) => {
      const y = 9 + Math.round((j - 8) * height * (height < 0 ? .86 : 1));
      for (let i = 0; i < row.length; i++) dot(2 + i, y, row[i]);
    });
    return canvas;
  };
})();
return binderclip_8bit;
},
function(){
const painttube_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#ffffff", A: "#abc7ea", c: "#148cef",
    d: "#4dcfff", b: "#1552af", n: "#a6f2ff", S: "#778fbf"
  };
  const tube = [
    ".........CC..",
    ".......CWCAA.",
    "......cCCCAAA",
    ".....ddcbCCAA",
    "....cdcccbcA.",
    "...cndcccbbc.",
    "..CCccccbb...",
    ".ACWCCcbb....",
    "AWCCCCCbb....",
    "AASCCCAA.....",
    ".AASCAA......",
    "...ASA.......",
    "....AA......."
  ];
  const lid = [
    "..WW.",
    ".WWCA",
    "CWCAW",
    ".AWA.",
    "..A.."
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
    const t = frame % 52;
    const push = pulse(t, 5, 15, 24, 35);
    const move = Math.round(pulse(t, 10, 19, 23, 36));
    dot(11, 3, "A", 2, 3);
    dot(10, 4, "C", 2, 2);
    bend(tube, 0, 4, j => Math.max(0, 1 - Math.abs(j - 5) / 4) * push);
    paint(lid, 11 + move, 1 - move);
    return canvas;
  };
})();
return painttube_8bit;
},
function(){
const postagestamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#ffffff", n: "#a6f2ff", d: "#4dcfff", Y: "#fff18b",
    c: "#148cef", A: "#abc7ea", C: "#daefff"
  };
  const paper = [
    "W.W.W.W.W.W.W.W",
    ".WWWWWWWWWWWWW.",
    "WWnnnnnnnnnnnWW",
    ".WnnnnnnnnnnnW.",
    "WWnnnWnnnnnnnWW",
    ".WdddWWddddddW.",
    "WWdddWWWddWWdWW",
    ".WddddWWWWWWYW.",
    "WWdWWWWWWWWddWW",
    ".WddWWWWWddddW.",
    "WWdWWcccWccccWW",
    ".WcccccccccccW.",
    "WWcccccccccccWW",
    ".WcccccccccccW.",
    "WWcccccccccccWW",
    ".WWWWWWWWWWWWW.",
    "W.W.W.W.W.W.W.W"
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
    const t = frame % 54;
    const peel = Math.round(5 * pulse(t, 5, 18, 24, 40));
    paper.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const j = 16 - y, i = 14 - x;
        if (peel && i + j < peel) continue;
        const fold = peel && i <= peel && j <= peel;
        dot(x + 1, y, fold ? (i === peel || j === peel ? "A" : "C") : row[x]);
      }
    });
    return canvas;
  };
})();
return postagestamp_8bit;
},
function(){
const holepunch_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc4e5", B: "#505478", C: "#daeefe", D: "#35314e",
    b: "#1a54b2", a: "#1b2b61", P: "#ff7f7d", W: "#fffefb",
    R: "#f33743", E: "#bd1734", S: "#788eb7"
  };
  const stand = [
    "..ABBB.....ABBB..",
    "..ABBBBBBBBABBB..",
    "..ABBB.....ABBB..",
    "..BBBB.....BBBB..",
    "..ABBB.....ABBB..",
    ".CCCCCCCCCCCCCCC.",
    "CCCDDDCCCCCDDDCCC",
    "bbbbbbBAAABbbbbbb",
    ".aaaaaaaaaaaaaaa."
  ];
  const press = [
    "...PPPPPPPPP...",
    ".PPWWPPPPPPPPR.",
    "RRRRRRRRRRRRRRE",
    "RRRRRRRRRRRRRRE",
    ".EEEEEEEEEEEEE.",
    "..WAS.....WAS..",
    "..WAS.....WAS..",
    "..ABS.....ABS.."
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
    const t = frame % 46;
    const push = pulse(t, 6, 15, 19, 25);
    const spring = pulse(t, 24, 27, 28, 34);
    paint(stand, 0, 6);
    paint(press, 1, 2 + Math.round(2 * push - .7 * spring));
    return canvas;
  };
})();
return holepunch_8bit;
}
]);
