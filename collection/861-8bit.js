window.pixelBatch("861-8bit",[
function(){
const house_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#9d522c", O: "#cf7436", R: "#f43c49", F: "#fff3d5",
    E: "#bf1c39", H: "#743b29", M: "#7e1933", c: "#258ee8",
    Y: "#fff28a", w: "#c9afa0", n: "#bcf4ff", d: "#64ceff",
    G: "#ffbf2f"
  };
  const cottage = [
    "..........JJJJ...",
    "..........JOOJ...",
    ".....RRRRRRRRJ...",
    "....RRRRRRRRRR...",
    "...RRFRRRRRRRRR..",
    "..RRFFFERRRRRRRR.",
    ".RRFFHFFERRRRRRR.",
    "RRFHHHHHFEMMMMMMM",
    "MMFFFFFFFMMMMMMMM",
    ".HFFFFHHHHFFFFFH.",
    ".HcccFHOOHFcccFH.",
    ".HcccFHOOHFcccFH.",
    ".HcccFHOYHFcccFH.",
    ".HFFFFHOOHFFFFFH.",
    ".HHHHHHOOHHHHHHH.",
    ".wwwwwwwwwwwwwww."
  ];
  const night = [
    "ndc",
    "dcc",
    "ccc"
  ];
  const lit = [
    "YYY",
    "YYG",
    "GGG"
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
    const t = frame % 84;
    paint(cottage, 0, 0);
    paint(t >= 14 && t < 54 ? lit : night, 2, 10);
    paint(t >= 25 && t < 68 ? lit : night, 11, 10);
    return canvas;
  };
})();
return house_8bit;
},
function(){
const shop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#ca7026", H: "#713727", R: "#f43c49", W: "#fffefd",
    F: "#fff1c9", d: "#64ceff", C: "#daeaff", c: "#258ee8",
    G: "#ffbf2f", E: "#bf1c39"
  };
  const store = [
    "..OOOOOOOOOOOOO..",
    "..HHHHHHHHHHHHH..",
    ".RRWWRRWWWRRWWRR.",
    ".RRWWRRWWWRRWWRR.",
    "RRRWWRRWWWRRWWRRR",
    "RRRWWRRWWWRRWWRRR",
    ".OHHHHHHHFOHHHHO.",
    ".OdddHdddFOdddHO.",
    ".OdWdHddWFOCddHO.",
    ".OWddHdWdFOddcHO.",
    ".OdddHWddFOcccHO.",
    ".OcccHcccFOHHGHO.",
    ".OOOOOOOOOHOOOHO.",
    ".OHHHHHHHOHOOOHO.",
    ".HHHHHHHHHHHHHHH."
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
    paint(store, 0, 1);
    const wave = t * Math.PI / 24;
    const widths = [3, 2, 2, 3, 2, 2, 3];
    let x = 0;
    widths.forEach((width, i) => {
      const dy = Math.round(.8 * Math.sin(wave - i * .82));
      dot(x, 6, i % 2 ? "W" : "R", width, 2 + dy);
      dot(x, 7 + dy, i % 2 ? "C" : "E", width);
      x += width;
    });
    return canvas;
  };
})();
return shop_8bit;
},
function(){
const door_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    H: "#683122", J: "#994722", D: "#453049", O: "#be6828",
    K: "#251728", Y: "#fff28a", G: "#ffbf2f"
  };
  const frameWood = [
    "....HHHHHH....",
    "..HHHHHHHHHH..",
    ".HHJDDDDDDJHH.",
    ".HJDDDDDDDDJH.",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH",
    "HJDDDDDDDDDDJH"
  ];
  const panel = [
    "...OOOO...",
    ".OOJOOJOO.",
    ".OOJOOJOO.",
    "OOOJOOJOOO",
    "KKKKOOJOOO",
    "OOOJOOJOOO",
    "OOOJOOJOOO",
    "OOOJOOJYGO",
    "OOOJOOJGGO",
    "OOOJOOJOOO",
    "KKKKOOJOOO",
    "OOOJOOJOOO",
    "OOOJOOJOOO",
    "OOOJOOJOOO"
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
    const t = frame % 68;
    const open = pulse(t, 10, 26, 34, 55);
    paint(frameWood, 1, 0);
    stretch(panel, 0, 0, 1 - open * .34, 1, 3, 2);
    return canvas;
  };
})();
return door_8bit;
},
function(){
const window_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d17638", T: "#efa754", H: "#733828", n: "#bbf2ff",
    d: "#80d3ff", D: "#453049", c: "#5aa9e6", W: "#fffefd"
  };
  const windowFrame = [
    "OOOOOOOOOOOOOOOO",
    "OTTTTTTTTTTTTTTH",
    "OTnnnndODDDDDDTH",
    "OTnndddODDDDDDTH",
    "OTnddddODDDDDDTH",
    "OTddddcODDDDDDTH",
    "OTdddccODDDDDDTH",
    "OTTTTTTODDDDDDTH",
    "OTOOOOOHDDDDDDTH",
    "OTnnnndODDDDDDTH",
    "OTnndddODDDDDDTH",
    "OTnddddODDDDDDTH",
    "OTddddcODDDDDDTH",
    "OTdddccODDDDDDTH",
    "OTTTTTTTTTTTTTTH",
    "HHHHHHHHHHHHHHHH"
  ];
  const right = [
    "Tnnnnd",
    "Tnnddd",
    "Tndddd",
    "Tddddc",
    "Tdddcc",
    "TTTTTT",
    "OOOOOO",
    "Tnnnnd",
    "Tnnddd",
    "Tndddd",
    "Tddddc",
    "Tdddcc"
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
    const t = frame % 72;
    const open = pulse(t, 12, 25, 36, 56);
    paint(windowFrame, 0, 0);
    const width = Math.round(6 * (1 - open * .39));
    stretch(right, 6, 0, width / 6, 1, 14, 2);
    if (t >= 10 && t <= 48) {
      for (let y = 2; y <= 13; y++) {
        if (y === 7 || y === 8) continue;
        const x = Math.round(.31 * t - y / 2);
        if ((x >= 2 && x < 7) || (x > 14 - width && x < 14)) dot(x, y, "W");
      }
    }
    return canvas;
  };
})();
return window_8bit;
},
function(){
const table_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e7a05d", O: "#c77734", J: "#985329", I: "#ffd68b",
    H: "#61301f", F: "#fff1bc"
  };
  const table = [
    "...TTTTTTTTTTTTTT",
    "..TTTTTTOOOOTTTTJ",
    ".TTTTTTTTTTTTTTJJ",
    "TTTOOOTTTTTTTTJJJ",
    "IIIIIIIIIIIIIIJJH",
    "OOOOOOOOOOOOOOJHH",
    "JJJJJJJJJJJJJJHHH",
    ".OTJ.JJ....OTJ.JJ",
    ".OTJ.JJ....OTJ.JJ",
    ".OTJ.JJ....OTJ.JJ",
    ".OTJ.......OTJ...",
    ".OOJ.......OOJ...",
    ".JJJ.......JJJ..."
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
    const pass = pulse(t, 7, 50, 51, 62);
    paint(table, 0, 2);
    if (t >= 7 && t < 51) {
      for (let row = 0; row < 3; row++) {
        const x = Math.round(13 * pass) + 1 - row;
        const y = 2 + row * 2;
        for (let j = 0; j < 4; j++) {
          if (x + j > 3 - row && x + j < 16 - row) dot(x + j, y, j === 1 ? "F" : "I");
        }
      }
    }
    return canvas;
  };
})();
return table_8bit;
},
function(){
const chair_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#f19b49", O: "#cd722c", J: "#9b4d28", I: "#ffcf79",
    H: "#633222"
  };
  const chair = [
    "....TOJ........",
    "..TTTOJ........",
    "TTOOJOJ........",
    "TOJJ.OJ........",
    "OJ.O.OJ........",
    "OJ.O.OJ........",
    "OJ.O.OJ........",
    "OJ.OTOJTTTTTTT.",
    "OJ.TTTTTTTTTTJJ",
    "OITTTTTTTTTTJJJ",
    "OOOOOOOOOOOJJHJ",
    "JJJJJJJJJJHH.HJ",
    "TO..HJ...TO..HJ",
    "TO..HJ...TO..HJ",
    "TO..HJ...TO....",
    "JJ.......JJ...."
  ];
  const tilted = [
    ".....TT.........",
    "...TTOJ.........",
    ".TTOJOJ.........",
    ".TJJ.OJ.........",
    ".OJ.O.OJ........",
    ".OJ.O.OJ........",
    ".OJ.O.OJ........",
    ".OJ.OTOJTTT.....",
    ".OJ.TTTTTTTTTTT.",
    ".OITTTTTTTTTTTJJ",
    ".OOOOOOOTTTTTJJJ",
    ".JJJJJJOOOOOJJHJ",
    ".TO..HJJJJJH.HJ.",
    ".TO..HJ...TO.HJ.",
    "TO..HJ....TO.HJ.",
    "JJ........TO....",
    "..........JJ...."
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
    const t = frame % 60;
    const lift = pulse(t, 8, 23, 28, 43);
    if (lift > .69) paint(tilted, 0, 0);
    else bend(chair, 0, 1, j => lift * .1 * (15 - j));
    return canvas;
  };
})();
return chair_8bit;
},
function(){
const bed_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#cc7433", J: "#9d502d", H: "#702f1e", W: "#fffefd",
    C: "#daeaff", A: "#acbfe0", d: "#5bb8ff", c: "#337ce2",
    b: "#1d4eab", T: "#ea9c48"
  };
  const frameWood = [
    "...OJ............",
    ".OOOJ............",
    "OOOOJ............",
    "OOHOJ............",
    "OOHWWWW..........",
    "OOHWWWCCWWWWWWWW.",
    "OOWWWCCWWWWWWWWWC",
    "OOCCCWWWWWWWWWWWC",
    "OOCCCCCCCCCCCCCCA",
    "OOOOOOOOOOOOOOOJJ",
    "JJJJJJJJJJJJJJJH.",
    "OJ..........OJ...",
    "OJ..........OJ..."
  ];
  const quilt = [
    "...WWddddddd",
    "..WWdddddddd",
    ".WWddddddddc",
    "WWcccccccccc",
    "WCcccccccccb",
    ".Cbbbbbbbbbb",
    "..bbbbbbbb.."
  ];
  const endPost = [
    ".TT",
    ".OJ",
    ".OJ",
    ".OJ",
    ".OJ",
    ".HJ"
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
    const t = frame % 60;
    const puff = pulse(t, 9, 21, 23, 38);
    paint(frameWood, 0, 2);
    bend(quilt, 5, 5 - Math.round(.74 * puff), j => Math.min(0, 3 - j) * .34 * puff);
    paint(endPost, 11, 9);
    return canvas;
  };
})();
return bed_8bit;
},
function(){
const bookshelf_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#efa54e", O: "#cb7130", H: "#74351f", J: "#9e5227",
    R: "#f43c49", b: "#2a56ae", c: "#258ee8", U: "#4db349",
    g: "#7241b1", E: "#bf1c39"
  };
  const caseWood = [
    "TTTTTTTTTTTTTT",
    "OHHHHHHHHHHHHJ",
    "OHRRbcHHHHbbHJ",
    "OHRRbcHHHHbcHJ",
    "OHRRbcUHHHbcUJ",
    "OTTTTTTTTTTTTJ",
    "OHHHHHHHHHHHHJ",
    "OHUUHRRgHccRHJ",
    "ObUUcRRgUccRHJ",
    "ObUUcRRgUccRHJ",
    "OTTTTTTTTTTTTJ",
    "OHHHHHHHHHHHHJ",
    "ORHHggHRbHHUUJ",
    "ORcUggHRbcgUUJ",
    "ORcUggHRbcgUUJ",
    "OTTTTTTTTTTTTJ",
    "JJJJJJJJJJJJJJ"
  ];
  const book = [
    "RR",
    "RE",
    "RE",
    "RE"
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
    const read = pulse(t, 9, 23, 29, 46);
    paint(caseWood, 1, 0);
    bend(book, 8, 1 + Math.round(.78 * read), j => (3 - j) * .4 * read);
    return canvas;
  };
})();
return bookshelf_8bit;
},
function(){
const sofa_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    P: "#ff7970", E: "#bb173b", R: "#ea384a", M: "#801634",
    H: "#733828"
  };
  const sofa = [
    "...PPPPPEPPPPP..",
    "..PRRRRRERRRRRP.",
    ".RRRRRRRERRRRRRR",
    ".RRRRRRRERRRRRRR",
    ".RRRRRRRERRRRRRR",
    ".REEEEEEMEEEEEER",
    ".RMMMMMMMMMMMMMR",
    ".RMMMMMMMMMMMMMR",
    ".REEEEEEEEEEEEER",
    ".EEEEEEEEEEEEEEE",
    "..MMMMMMMMMMMMM.",
    "..HH.........HH.",
    "..HH.........HH."
  ];
  const seat = [
    ".PPPP",
    "PRRRR",
    "RRRRR",
    "EEEEE"
  ];
  const arms = [
    ".PP...........PP.",
    "PRRR.........RRRP",
    "RRRE.........ERRR",
    "RRRE.........ERRR",
    "RRRE.........ERRR",
    ".REE.........EER."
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
    const t = frame % 60;
    const sink = pulse(t, 7, 14, 20, 29) - .35 * pulse(t, 24, 29, 30, 36);
    paint(sofa, 0, 2);
    paint(seat, 9, 7);
    stretch(seat, 0, 4, 1, 1 - .4 * sink, 3, 11);
    paint(arms, 0, 6);
    return canvas;
  };
})();
return sofa_8bit;
},
function(){
const desk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e89748", O: "#c26a34", I: "#ffd78b", J: "#914322",
    H: "#693021", j: "#482333"
  };
  const desk = [
    "..TTTTTTTTTTTTTTT",
    ".TTTTTTTTTTTTTTTO",
    "TTTTTTTTTTTTTTTOO",
    "IIIIIIIIIIIIIIIOJ",
    "OOOOOOOOOOOOOOOJH",
    ".JJJJJJJTjjjjjTHH",
    ".TOHHHHHTjjjjjTHH",
    ".TO.JJ..TjjjjjTHH",
    ".TO.JJ..TOOOOOTHH",
    ".TO.JJ..TOOjOOTHH",
    ".TO.JJ..TJJJJJTHH",
    ".TO.....TOOOOOTHH",
    ".TO.....TOOjOOTH.",
    ".TO.....TJJJJJT..",
    ".JJ.....JJJJJJJ.."
  ];
  const drawer = [
    "OOOOO",
    "OOjOO",
    "JJJJJ"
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
    const t = frame % 66;
    const slide = pulse(t, 9, 24, 34, 53);
    const dx = -Math.round(slide);
    const dy = Math.round(1.65 * slide);
    paint(desk, 0, 1);
    for (let j = 0; j < dy; j++) {
      const x = 9 + Math.round(j * dx / dy);
      dot(x, 6 + j, "T", 5);
      dot(x + 1, 6 + j, "j", 3);
      dot(x + 4, 8 + j, "H");
    }
    paint(drawer, 9 + dx, 6 + dy);
    return canvas;
  };
})();
return desk_8bit;
}
]);
