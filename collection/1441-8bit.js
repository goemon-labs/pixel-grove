window.pixelBatch("1441-8bit",[
function(){
const peeler_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", A: "#98b0d6", B: "#424560", R: "#fc3342",
    P: "#ff8478", E: "#c21734", S: "#6b769b", W: "#fffef9"
  };
  const fork = [
    "CC.........CA",
    "CA.........CA",
    "CA.........CA",
    "CA.........CA",
    "CA.........CA",
    ".CA.......CA.",
    "..CA.....CA..",
    "...CCCCCCA...",
    "....AAAAA...."
  ];
  const blade = [
    "AAAAAAAAA",
    "CBBBBBBBC",
    "CCCCCCCCC"
  ];
  const handle = [
    ".RRRRR.",
    "RPRRRRE",
    ".RPRRE.",
    ".RPRRE.",
    ".RRRRE.",
    ".RRRRE.",
    ".RRERE.",
    ".RE.ER.",
    "..EEE.."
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
    paint(fork, 2, 0);
    paint(handle, 5, 8);
    const turn = pulse(t, 4, 12, 14, 20) + pulse(t, 23, 28, 30, 36) * .69;
    if (turn < .37) paint(blade, 4, 1);
    else {
      dot(4, 2, "S", 9);
      dot(4, turn > .78 ? 2 : 3, "C", 9);
    }
    if (t > 5 && t < 19) {
      const x = 4 + Math.round((t - 6) * .58);
      dot(x, 3 - Math.round(turn), "W", 2);
    }
    return canvas;
  };
})();
return peeler_8bit;
},
function(){
const measuringcup_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf3ff", A: "#9ecbf4", n: "#bce9ff", W: "#fffffc",
    E: "#db243c", S: "#7994c5"
  };
  const cup = [
    "......CCCCCCC...",
    "....CCAAAAAAACCC",
    "...CnnnnnnnnnnnC",
    "....CCCCCCCCCCC.",
    ".CCCWnnnnnnnnA..",
    "CC..WnnnnEEECA..",
    "CA..WnnnnnnnCA..",
    "CA..WnnnnnEECA..",
    "CA..WnnnnnnnCA..",
    ".CAAWnnnnEEECA..",
    "....CnnnnnnnCA..",
    "....CnnnnnEECA..",
    "....CCCCCCCCCA..",
    ".....AAAAAAAS..."
  ];
  const pour = [
    "......CCCC.......",
    ".....CnnnnCCCC...",
    "..CCCWCCnnnnnnCCC",
    ".CA..WnnCCCCnnnnC",
    ".CA..WnnnnnnCCC..",
    ".CA..WnnnnEEEnA..",
    ".CA..WnnnnnnnCA..",
    "..CAAWnnnnnEECA..",
    "....CWnnnnnnnCA..",
    "....CWnnnEEECA...",
    "....CnnnnnnnCA...",
    "....CnnnnnEECA...",
    "....CCCCCCCCCA...",
    ".....AAAAAAAS...."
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
    const angle = Math.round(5 * pulse(t, 6, 23, 30, 48));
    paint(angle < 3 ? cup : pour, 0, 1);
    dot(6 + angle, 13, "W", 2);
    return canvas;
  };
})();
return measuringcup_8bit;
},
function(){
const ovenmitt_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#fa3745", P: "#ff7371", E: "#cd1737", F: "#fff0c7",
    I: "#ffd397", T: "#ef9c63"
  };
  const mitt = [
    "...RRRR...",
    ".RRPRRRPR.",
    ".RPRPRPRPE",
    "RPRRRPRRRE",
    "RRPRPRPRRE",
    "RRRPRRRPRE",
    "RRPRPRPRPE",
    "RPRRRPRRRE",
    "RRPRPRPRRE",
    ".RRPRRRPRE",
    ".RPRPRPRPE",
    ".RRRRPRRRE",
    ".RRRRRRREE",
    "..EEEEEEE."
  ];
  const thumb = [
    ".....RRR.",
    "....RPRRR",
    "...RPRRRE",
    "..RRRRRE.",
    ".RRRRRE..",
    ".RERRE...",
    "EERE.....",
    ".EE......"
  ];
  const cuff = [
    "...FFFFFFFFF",
    ".RRFFIIIIIII",
    "R.RRTTTTTTTT",
    ".RR........."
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const grip = pulse(t, 5, 14, 19, 28) + .56 * pulse(t, 29, 33, 36, 42);
    stretch(mitt, 4, 13, 1 - grip * .055, 1 - grip * .065, 6, 13);
    bend(thumb, 8, 5 + Math.round(grip * 1.35), j => Math.min(j - 6, 0) * grip * .36);
    paint(cuff, 0, 13);
    return canvas;
  };
})();
return ovenmitt_8bit;
},
function(){
const mixingbowl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    A: "#abc2df", C: "#daefff", S: "#778bb2", D: "#35314b",
    B: "#515778", W: "#fffef9"
  };
  const outside = [
    "AAAAAAAAAAAAAAA",
    "CAAAAAAAAAAAAAS",
    "CAAAAAAAAAAAAAS",
    ".AAAAAAAAAAASS.",
    ".AAAAAAAAAAASS.",
    "..AAAAAAAAASS..",
    "...AAAAAAASS...",
    "....SSSSSSS...."
  ];
  const inside = [
    "....CCCCCCC....",
    "..CCDDDDDDDCC..",
    ".CDBBBBBBBBBDC.",
    "CDBSSSSSSSSSBDC",
    "CBSSAAAAAAASSBC",
    ".CSAAAAAAAAASC.",
    "..CCAAAAAAACC..",
    "....CCCCCCC...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const motion = Math.sin(t * Math.PI / 28);
    for (const part of [outside, inside]) {
      const inner = part === inside;
      part.forEach((row, j) => {
        const y = j + (inner ? 0 : 4);
        const offset = Math.round(motion * (11 - y) * .079);
        const line = inner ? 9 - motion * 2.65 - y * .39 : 3 + motion * 1.8 + (y - 6) * .66;
        for (let x = 0; x < row.length; x++) {
          let ink = row[x];
          if (ink !== "." && ink !== "D") {
            const d = Math.abs(line - x);
            if (d < .54) ink = "W";
            else if (d < 1.15) ink = "C";
          }
          dot(x + 1 + offset, y + 2, ink);
        }
      });
    }
    return canvas;
  };
})();
return mixingbowl_8bit;
},
function(){
const stovetop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dcf1ff", A: "#98b0d6", S: "#6b769b", B: "#424560",
    D: "#2b263a", E: "#c21734", W: "#fffef9", c: "#178ada",
    n: "#9ceeff", Y: "#ffec76"
  };
  const unit = [
    "..CCCCCCCCCCCCC..",
    ".AAAAAAASAAAAAAA.",
    ".CCCCBBBBBBBCCCC.",
    ".CCBBDDDDDDDBBCC.",
    ".CCDDSSSSSSSDDCC.",
    "CCCDDSBBBBBSDDCCC",
    "CCCBBDDDDDDDBBCCC",
    "CCCCCBBBBBBBCCCCC",
    "CCCCCCCCCCCCCCCCC",
    "AAAAAAADDDAAAAAAA",
    "AAAAAADDDDDAEEAAA",
    "AAAAAADDDDDAAAAAA",
    ".SSSSSSDDDSSSSSS.",
    "..BB.........BB.."
  ];
  const back = [
    "DD.....DD",
    ".DD...DD."
  ];
  const front = [
    "DD.........DD",
    "DD.........DD",
    "...DD...DD...",
    "..DD.....DD.."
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
    paint(unit, 0, 2);
    paint(back, 4, 3);
    const on = pulse(t, 4, 12, 39, 49);
    const a = -1.65 + 2.3 * on;
    line(8, 12, 8 + Math.round(Math.cos(a) * 1.5), 12 + Math.round(Math.sin(a) * 1.5), "W");
    if (on > .1) {
      for (let i = 0; i < 12; i++) {
        const b = i * Math.PI / 6;
        const x = 8 + Math.round(Math.cos(b) * 4);
        const y = 6 + Math.round(Math.sin(b) * 1.7);
        const h = Math.max(1, Math.round((2.1 + .78 * Math.sin(i * 2.6 + t * Math.PI / 3)) * on));
        dot(x, y - h + 1, "c", 1, h);
        if (h > 1) dot(x, y - h + 1, "n");
      }
      dot(12, 12, "Y", 2);
    }
    paint(front, 2, 6);
    return canvas;
  };
})();
return stovetop_8bit;
},
function(){
const ovencooker_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", S: "#778bb2", D: "#35314b",
    B: "#515778", W: "#fffef9", G: "#ffbf2f", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", J: "#aa5128", j: "#482333",
    Y: "#fff28a"
  };
  const frameBody = [
    ".CCCCCCCCCCCCCCC.",
    "CCCAACCCCCCCAACCC",
    "CCSDSCDDDDDCSDSCC",
    "CCAASCCCCCCCAASCC",
    "ADDDDDDDDDDDDDDDA",
    "ABWWWWCCCCCCCCCBA",
    "ADBBBBBBBBBBBBBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBDDDDDDDDDDDBDA",
    "ADBBBBBBBBBBBBBDA",
    "ADDDDDDDDDDDDDDDA",
    ".SSSSSSSSSSSSSSS.",
    "..DDD.......DDD.."
  ];
  const rack = [
    "S.S.S.S.S.S",
    "AAAAAAAAAAA"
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
    const t = frame % 72;
    paint(frameBody, 0, 0);
    const warm = pulse(t, 4, 22, 43, 64);
    const level = Math.floor(4 * warm);
    for (let i = 0; i < 5; i++) dot(6 + i, 2, warm * 5 > i ? "G" : "D");
    const heat = ["B", "M", "E", "R", "G"][level];
    if (warm > .15) dot(3, 7, level > 2 ? "J" : "j", 11, 6);
    for (const y of [7, 11]) {
      dot(3, y, heat, 11);
      dot(4, y + 1, level === 4 ? "Y" : heat, 9);
    }
    paint(rack, 3, 9);
    return canvas;
  };
})();
return ovencooker_8bit;
},
function(){
const kitchensink_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", D: "#35314b", A: "#99bce6", B: "#4a537e",
    S: "#6888b9", X: "#55c5bf", Z: "#23858d", Q: "#174552",
    W: "#fffef9", d: "#48d4fc", n: "#9afaff"
  };
  const counter = [
    ".CCCCCCCCCCCCCCC.",
    ".CDDDDDDDDCAAAAC.",
    "CCBSSSSSSBCCCCCCC",
    "CCBAAADAABCAAAACC",
    "CCCCCCCCCCCCCCCCC",
    "ASSSSSSSSSSSSSSSA",
    ".XZZZZZZQZZZZZZZ.",
    ".XXXXXXXQXXXXXXZ.",
    ".XXXCCXXQXXCCXXZ.",
    ".XXXXXXXQXXXXXXZ.",
    ".XXXXXXXQXXXXXXZ.",
    ".XXXXXXXQXXXXXXZ.",
    ".ZZZZZZZQZZZZZZZ.",
    ".DDDDDDDDDDDDDDD."
  ];
  const faucet = [
    ".WWCC.",
    "CA..CC",
    "CA..AA",
    "WCA..."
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
    paint(counter, 0, 3);
    const run = pulse(t, 6, 12, 26, 31);
    if (run > 0) {
      const top = 3 + Math.round(3 * pulse(t, 26, 31, 32, 33));
      const end = 3 + Math.round(3 * pulse(t, 6, 12, 35, 36));
      if (end >= top) {
        dot(6, top, "d", 1, end - top + 1);
        const drop = 3 + Math.floor((t % 7) / 2);
        if (drop >= top && drop <= end) dot(6, drop, "W");
      }
      if (end === 6) dot(5, 6, "n", 2 + t % 2);
    }
    paint(faucet, 2, 0);
    return canvas;
  };
})();
return kitchensink_8bit;
},
function(){
const mop_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#d8e3ff", A: "#afbde0", S: "#8189b7", b: "#2340a2",
    a: "#1c296a", W: "#fffffa", d: "#6f9fff", c: "#336ad7"
  };
  const clamp = [
    "....CC....",
    ".AAAACAAAS",
    "bbbbbbbbbb",
    ".aaaaaaaa."
  ];
  const threads = [
    "...CCCCCC...",
    "..WCWCACWC..",
    "..WCWCACWCC.",
    ".WCWCWAACWCA",
    ".WCWCWCCAWCA",
    "WCACCWAACAWC",
    ".W.AW.W.C..A"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const x = 14 + Math.round(Math.sin(a) * 1.4);
    line(x, 0, 7, 10, "b", 2);
    line(x, 0, 7, 10, "d");
    dot(x, 0, "c", 2, 2);
    bend(threads, 2, 10, j => Math.max(0, j - 1) * Math.sin(a - .24 * j) * -.315);
    paint(clamp, 2, 8);
    return canvas;
  };
})();
return mop_8bit;
},
function(){
const flowerpot_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#a34125", O: "#c95932", H: "#722b21", T: "#e97a45",
    I: "#ffa86d", j: "#461d23", F: "#ffd499"
  };
  const body = [
    "JOOOOOOOOOOOJ",
    "JHHHHHHHHHHHJ",
    ".JTOOOOOOOOJ.",
    ".JTOOOOOOOOJ.",
    ".JTOOOOOOOOJ.",
    "..TOOOOOOOJ..",
    "..TOOOOOOOJ..",
    "..TOOOOOOOJ..",
    "..TOOOOOOOJ..",
    "...OOOOOOJ...",
    "...JJJJJJJ..."
  ];
  const rim = [
    "....IIIIIII....",
    "..TTjjjjjjjTT..",
    ".TjjjjjjjjjjjT.",
    "TOHHHHHHHHHHHOT",
    "TOOOJJJJJJJOOOT",
    "OTTTTTTTTTTTTTO",
    ".OOOOOOOOOOOOO.",
    "...JJJJJJJJJ..."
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
    const t = frame % 60;
    const motion = Math.sin(t * Math.PI / 30);
    bend(body, 2, 6, j => motion * (10 - j) * .092);
    const x = Math.round(.86 * motion);
    paint(rim, 1 + x, 0);
    const shine = Math.round(6 + 2.7 * motion) + x;
    dot(shine - 1, 5, "I", 3);
    dot(shine, 5, "F");
    return canvas;
  };
})();
return flowerpot_8bit;
},
function(){
const vase_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    z: "#77f3d0", Q: "#11465a", Z: "#027977", X: "#0dbea9",
    W: "#fffef9"
  };
  const vessel = [
    "....zzzzz....",
    "..zQQQQQQQz..",
    "...ZXXXXXZ...",
    "....zXXXZ....",
    "....zXXXZ....",
    "....zXXXZ....",
    "...zXXXXZZ...",
    "..zXXXXXXZZ..",
    ".zXXXXXXXXZZ.",
    "zXXXXXXXXXXZZ",
    "zXXXXXXXXXXZZ",
    "XXXXXXXXXXXZZ",
    "ZXXXXXXXXXzZZ",
    ".ZXXXXXXXZZZ.",
    "..ZZXXXXXZZ..",
    "...ZZZZZZZ...",
    "...QQQQQQQ..."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = t * Math.PI / 36;
    const y0 = Math.round(.6 + t * .26);
    vessel.forEach((row, y) => {
      const center = Math.round(4.5 + Math.sin(phase) * .65 - 2 * Math.exp(-((y - 9) ** 2) / 8));
      for (let x = 0; x < row.length; x++) {
        let ink = row[x];
        if (ink !== "." && ink !== "Q") {
          const d = (x - center) ** 2 / .65 + (y - y0) ** 2 / 4;
          if (d < 1) ink = "W";
          else if (d < 3) ink = "z";
          if (y > 6 && y < 14 && Math.abs(x - (9 + Math.sin(phase))) < .7 && Math.abs(y + y0 - 22) < 2) ink = "X";
        }
        dot(x + 2, y, ink);
      }
    });
    return canvas;
  };
})();
return vase_8bit;
}
]);
