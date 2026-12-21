window.pixelBatch("1071-8bit",[
function(){
const monitor_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#231f30", d: "#359af5", c: "#1a6edf", b: "#1543a8",
    A: "#919aba", C: "#dbf1ff", W: "#fffef9", z: "#92ffdc"
  };
  const monitor = [
    "DDDDDDDDDDDDDDDDD",
    "DddddddddccccccbD",
    "DdddddddccccccbbD",
    "DddddddccccccbbbD",
    "DddddcccccccbbbbD",
    "DddcccccccbbbbbbD",
    "DccccccccbbbbbbbD",
    "DccccccbbbbbbbbbD",
    "DccccbbbbbbbbbbbD",
    "DDDDDDDDDDDDDDDDD",
    "DDDDDDDDDDDDDDDDD",
    ".......AAA.......",
    ".......CAA.......",
    ".......CAA.......",
    "....CCCCAAAAA....",
    "...AAAAAAAAAAA..."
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
    paint(monitor, 0, 0);
    if (t >= 4 && t < 35) {
      const sweep = Math.round((t - 4) * .63);
      for (let y = 1; y <= 8; y++) {
        const x = sweep - Math.round(y / 2);
        if (x > 0 && x < 16) dot(x, y, "W");
      }
    }
    if (t >= 13 && t < 54) dot(14, 9, "z");
    return canvas;
  };
})();
return monitor_8bit;
},
function(){
const keyboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    a: "#232039", S: "#716b92", A: "#979dba", C: "#d2dbef",
    G: "#ffbf2f", X: "#3bd7bf"
  };
  const deck = [
    ".aaaaaaaaaaaaaaa.",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    "aaaaaaaaaaaaaaaaa",
    ".SSSSSSSSSSSSSSS."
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
    paint(deck, 0, 3);
    const taps = [[2, 6], [16, 12], [12, 17], [25, 22], [18, 29], [29, 36], [9, 43]];
    let index = 0;
    function cap(x, y, width = 1) {
      const down = taps.some(([id, at]) => id === index && t >= at && t < at + 3);
      if (down) dot(x, y + 1, "A", width);
      else dot(x, y, "C", width);
      index++;
    }
    for (let i = 0; i < 9; i++) cap(i * 2, 4);
    cap(0, 6, 2);
    for (let i = 0; i < 8; i++) cap(3 + i * 2 - (i === 7 ? 1 : 0), 6);
    cap(0, 8, 2);
    for (let i = 0; i < 7; i++) cap(3 + i * 2, 8);
    cap(16, 8);
    cap(0, 10, 2);
    cap(3, 10);
    cap(5, 10, 6);
    cap(12, 10);
    cap(14, 10);
    cap(16, 10);
    dot(14, 12, "G");
    dot(15, 12, "X");
    return canvas;
  };
})();
return keyboard_8bit;
},
function(){
const handheld_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    X: "#08c5b3", D: "#211f33", c: "#128fea", b: "#1957b7",
    Z: "#027b83", R: "#f43c49", G: "#ffbf2f", W: "#fffef9"
  };
  const body = [
    "..XXX.......XXX..",
    ".XXXXXXXXXXXXXXX.",
    "XXXXXDDDDDDDDXXXX",
    "XXXXXDcccccbDXXXX",
    "XXDXXDcccccbDXXXX",
    "XDDDXDcccbbbDXXXX",
    "XXDXXDccbbbbDXXXX",
    "XXXXXDDDDDDDDXXXX",
    "XXXXXXXXXXXXXXXXX",
    ".XXXXXXXXXXXXXXX.",
    "..ZZZZZZZZZZZZZ.."
  ];
  const red = [
    "RR",
    "RR"
  ];
  const gold = [
    "GG",
    "GG"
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
    paint(body, 0, 3);
    const first = pulse(t, 4, 6, 10, 13);
    const second = pulse(t, 16, 18, 21, 24);
    paint(red, 14, 6 + Math.round(first));
    paint(gold, 13, 9 + Math.round(second));
    if (t >= 23 && t <= 40) {
      const beam = Math.round((t - 23) * .45);
      for (let i = 0; i < 4; i++) {
        const x = 6 + beam - Math.round(i / 2);
        if (x >= 6 && x < 12) dot(x, i + 6, "W");
      }
    }
    return canvas;
  };
})();
return handheld_8bit;
},
function(){
const usbdrive_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", C: "#dbf1ff", D: "#35314b", A: "#99bce6",
    d: "#48d4fc", c: "#128fea", b: "#1957b7", L: "#adec55"
  };
  const plug = [
    "....W....",
    "...WWC...",
    "..WDDCC..",
    ".WCCCCCA.",
    "WCCCCDDCA",
    ".CCCCCCAA",
    "..CCCAAA.",
    "...CAAA..",
    "....AA..."
  ];
  const shell = [
    ".......C.....",
    "......dWC....",
    ".....dddAC...",
    "....dddddAC..",
    "...dddcddcAC.",
    "..dddccdccbAC",
    ".dddcccccbbb.",
    "ddbbbcbbbbb..",
    "dcb..bbbbb...",
    "bcb..bbb.....",
    ".bcbbbb......",
    "..bcbb.......",
    "...bb........"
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
    const slide = Math.round(4 * pulse(t, 18, 29, 38, 50));
    plug.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (y - x + 2 * slide <= 4) dot(8 + x - slide, y + slide, row[x]);
      }
    });
    paint(shell, 0, 4);
    if (slide === 0 && (t < 10 || t > 50)) {
      dot(8, 8, "L", 2);
      dot(8, 8, "W");
    }
    return canvas;
  };
})();
return usbdrive_8bit;
},
function(){
const headset_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#201c2b", B: "#39384f", A: "#828eae", C: "#bfcfe4",
    S: "#595e7a"
  };
  const band = [
    ".....DDDDDDD.....",
    "...DDDDDDDDDDD...",
    "..DDD.......DDD..",
    ".BDD.........DDB.",
    ".BD...........DB.",
    "DBD...........DBD",
    "DAD...........DAD",
    "DAD...........DAD",
    "DDD...........DDD",
    ".D.............D."
  ];
  const left = [
    "...DA.",
    "..DDAC",
    ".DBDAC",
    "DBBDAC",
    "DSBDAC",
    "DBBDAC",
    ".DBDAC",
    "..DDA.",
    "...DD."
  ];
  const right = [
    ".AD...",
    "CADD..",
    "CADBD.",
    "CADBBD",
    "CADBSD",
    "CADBBD",
    "CADBD.",
    ".ADD..",
    ".DD..."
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
    const t = frame % 54;
    const fold = pulse(t, 5, 16, 20, 34) + .4 * pulse(t, 34, 39, 41, 49);
    paint(band, 0, 0);
    bend(left, 0, 8, j => (j - 1) * .22 * fold);
    bend(right, 11, 8, j => (1 - j) * .22 * fold);
    return canvas;
  };
})();
return headset_8bit;
},
function(){
const pen_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", A: "#99bce6", c: "#128fea", d: "#48d4fc",
    n: "#9afaff", b: "#1957b7", a: "#183783", D: "#35314b"
  };
  const click = [
    ".C.",
    "CAC",
    ".AA"
  ];
  const shaft = [
    "...c...........",
    "..cdc..........",
    ".cndcc.........",
    "cndcdcc........",
    ".cbbcdcc.......",
    "..ccccdcc......",
    "...bcccdcc.....",
    "....bcccdcc....",
    ".....bcccdcc...",
    "......bcccbba..",
    ".......bbbaaC..",
    "........bbaAAC.",
    "..........aACC.",
    "...........AAA.",
    ".............AA"
  ];
  const clip = [
    "CC....",
    ".AC...",
    "..AC..",
    "...AC.",
    "....AC",
    ".....C"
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
    const knock = pulse(t, 4, 7, 9, 14) + pulse(t, 33, 36, 38, 43);
    const push = Math.round(knock);
    const out = t >= 7 && t < 36;
    paint(click, push, push);
    if (out) dot(16, 16, "D");
    paint(shaft, 1, 1);
    paint(clip, 5, 1);
    return canvas;
  };
})();
return pen_8bit;
},
function(){
const eraser_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", d: "#48d4fc", c: "#128fea", A: "#99bce6",
    b: "#1957b7", a: "#183783", C: "#dbf1ff"
  };
  const rubber = [
    ".........WWW...",
    ".......ddWWWWW.",
    ".....ddccdWWWWW",
    "...ddccccccdWWC",
    ".WdcccccccccdCA",
    "WWbcccccdddbbCA",
    "WWbbccddccbbCAA",
    "CCbbbbccbbaaA..",
    "CCabbbbbbba....",
    ".CCaaabba......",
    "...CCaa........"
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
    const t = frame % 42;
    const scrub = pulse(t, 3, 7, 8, 13) + pulse(t, 14, 18, 19, 24);
    const dx = Math.round(2 * scrub);
    paint(rubber, dx, 3 - Math.round(scrub));
    return canvas;
  };
})();
return eraser_8bit;
},
function(){
const ruler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffeb67", H: "#78311a", I: "#fff0a1", G: "#ffbd19",
    O: "#db7510", W: "#fffeff"
  };
  const rule = [
    "............YY...",
    "...........HYYY..",
    "..........YYHYYG.",
    ".........HYYYYIGG",
    "........YYYYYIGG.",
    ".......HYYYYIGG..",
    "......YYHYYIGG...",
    ".....HYYYYIGG....",
    "....YYYYYIGG.....",
    "..HYYYYYIGG......",
    ".YYHYYYIGG.......",
    "YYOOYYIGG........",
    "YO..OIGG.........",
    ".YOOYGG..........",
    "..YYGG..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const slope = .088 * Math.sin(t * Math.PI / 30);
    rule.forEach((row, j) => {
      for (let x = 0; x < row.length; x++) {
        const flash = row[x] === "I" && t <= 28 && Math.abs(x - 3 - t * .45) < 1;
        const tilt = x <= 4 ? -6 : x >= 12 ? 6 : x - 8;
        const y = 1 + j + Math.round(tilt * slope);
        dot(x, y, flash ? "W" : row[x]);
      }
    });
    return canvas;
  };
})();
return ruler_8bit;
},
function(){
const tape_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#f6cc78", W: "#fffefd", C: "#dddfe7", G: "#dfad53",
    T: "#c99246", I: "#ffdd92"
  };
  const roll = [
    "....YYYYYY....",
    "..YYYYYYYYYY..",
    ".YYYWWWWWWYYY.",
    "YYYWWCCCCWWYYY",
    "YYWC......CWYG",
    "YYWC......CWYG",
    "GYYWC....CWYYG",
    "GGYYYYYYYYYYGG",
    "TGGYYYYYYYYGGT",
    "TITGGGGGGGGTTT",
    "TIIGGGGGGGGTTT",
    "TIIGGGGGGGGTTT",
    ".TIGGGGGGGGTT.",
    "..TGGGGGGGTT..",
    "....TTTTTT...."
  ];
  const tail = [
    "...GGI.",
    "..GGGII",
    ".TGGGII",
    ".TGGGII",
    ".TGGGII",
    ".TGGGII",
    ".TGGGTT",
    ".TTTT..",
    "T......"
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
    paint(roll, 0, 1);
    const peel = pulse(t, 6, 19, 22, 36) + .38 * pulse(t, 36, 41, 42, 50);
    tail.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const lift = Math.round(2 * peel * Math.max(0, i - 1) / 5);
        dot(10 + i, 5 + j - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return tape_8bit;
},
function(){
const briefcase_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9c4926", O: "#c36b32", T: "#e99147", H: "#703422",
    G: "#ffbe24", Y: "#ffed6f", W: "#fffefd"
  };
  const bag = [
    "......JJJJJ......",
    ".....JOOOOOJ.....",
    ".....JJ...JJ.....",
    ".....JJ...JJ.....",
    ".JJJJJJJJJJJJJJJ.",
    "OTTTTTTTTTTTTTTTO",
    "OOOOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOOOO",
    "OOOOOOOOOOOOOOOOO",
    "JOOOOOOOOOOOOOOOJ",
    "JHHHHHHHHHHHHHHHJ",
    "JJJHHHJJJJJHHHJJJ",
    "JJJHHHJJJJJHHHJJJ",
    "JJJOOOJJJJJOOOJJJ",
    "JJJJJJJJJJJJJJJJJ",
    ".HHHHHHHHHHHHHHH."
  ];
  const lock = [
    "GYG",
    "GYG",
    "GJG",
    "HHH"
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
    const t = frame % 54;
    paint(bag, 0, 0);
    const left = pulse(t, 5, 10, 14, 20), right = pulse(t, 22, 27, 31, 37);
    paint(lock, 3, 9 - Math.round(2 * left));
    paint(lock, 11, 9 - Math.round(2 * right));
    if (left === 1) spark(4, 7);
    if (right === 1) spark(12, 7);
    return canvas;
  };
})();
return briefcase_8bit;
}
]);
