window.pixelBatch("1231-8bit",[
function(){
const ricebowl_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffffa", b: "#2340a2", A: "#afbde0", C: "#d8e3ff",
    c: "#336ad7"
  };
  const bowl = [
    "....WWWWWWW....",
    "..WWbbAAAbbWW..",
    ".WbbCCCCCCCbbW.",
    "WbCCCWWWWWWCCbW",
    "WWCCCCCCCCCCCWW",
    "CCWAAAAAAACCCCA",
    "bccWWWWWWWWCcbb",
    ".bbbbbbbbbbbbb.",
    ".CCbbbbbbbbbAA.",
    "..WWWWWWWWCCA..",
    "...WWWWWWWCA...",
    ".....CCCAA.....",
    ".....AAAAA....."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const phase = t * Math.PI / 26;
    const swing = Math.round(2 * Math.sin(phase));
    bend(bowl, 1, 2, j => .5 * swing * Math.min(1, (12 - j) / 9));
    const x = 4 + Math.round(.5 * swing) + Math.round(2 * Math.sin(phase + .4));
    dot(x, 7, "W", 2);
    dot(x + 1, 8, "W");
    return canvas;
  };
})();
return ricebowl_8bit;
},
function(){
const chopsticks_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", M: "#8a112e", T: "#e99147", R: "#df2435",
    I: "#ffc779"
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
    const open = 3 + 3 * pulse(t, 3, 10, 12, 15) - 3 * pulse(t, 12, 16, 18, 25)
      + 2 * pulse(t, 19, 25, 26, 31) - 3 * pulse(t, 28, 32, 34, 42);
    const spread = Math.max(0, Math.min(6, Math.round(open)));
    for (let i = 0; i < 2; i++) {
      const endX = i ? 15 + Math.round(spread / 6) : 14 - Math.round(spread / 3);
      const endY = i ? 2 + spread : 2 - Math.round(spread / 3);
      const gripX = i ? 4 : 0, gripY = i ? 15 : 12;
      const steps = Math.max(endX - gripX, gripY - endY);
      for (let j = 0; j <= steps; j++) {
        const x = gripX + Math.round((endX - gripX) * j / steps);
        const y = gripY + Math.round((endY - gripY) * j / steps);
        const band = j === Math.round(.4 * steps);
        const grip = j < steps * .4;
        if (j < steps * .76) dot(x, y + 1, band ? "K" : grip ? "M" : "T");
        dot(x, y, band ? "K" : grip ? "R" : "I");
      }
    }
    return canvas;
  };
})();
return chopsticks_8bit;
},
function(){
const ladle_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", O: "#c36b32", I: "#ffc779", A: "#abc2df",
    C: "#daefff", W: "#fffef9", B: "#515778", S: "#778bb2"
  };
  const ladle = [
    ".............TT.",
    "............TTOO",
    "...........ITOO.",
    "..........ITOO..",
    ".........ITOO...",
    "........AAOO....",
    ".......AA.......",
    "...CCCWA........",
    ".CCBBBBCC.......",
    "CBAAAAAACC......",
    "CBAACCCCAC......",
    "ACCCCCCCCA......",
    ".AAAAAAAS.......",
    ".SAAASSS........",
    "..SSSSS.........",
    "....SS.........."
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const nod = Math.round(2 * Math.sin(phase));
    bend(ladle, 1, 0, j => Math.min(1, j / 10) * nod * .5);
    const x = 5 + Math.round(nod * .5) + Math.round(2 * Math.cos(phase));
    dot(x, 9, "W");
    dot(x - 1, 10, "C", 2);
    const flash = pulse(t, 26, 31, 31, 36);
    if (flash > .55) spark(4 + Math.round(nod * .5), 12);
    else if (flash) dot(4 + Math.round(nod * .5), 12, "W");
    return canvas;
  };
})();
return ladle_8bit;
},
function(){
const whisk_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#99bce6", c: "#128fea", d: "#48d4fc",
    b: "#1957b7"
  };
  const loops = [
    ".....WWWW..",
    "...WW....A.",
    "..W.......A",
    ".W........A",
    ".W........A",
    ".A........A",
    "A........A.",
    "A........A.",
    "A......AA..",
    "A....AA....",
    "AAAAA......"
  ];
  const front = [
    "....AA..",
    "...A..A.",
    "..W....A",
    "..W....A",
    ".W.....A",
    ".W....A.",
    ".W...A..",
    ".A..A...",
    ".AAA...."
  ];
  const grip = [
    "......AA.",
    ".....WcAA",
    "....ddcbb",
    "...dcccb.",
    "..dcccb..",
    ".dcccb...",
    "dcccb....",
    ".bbb.....",
    "..b......"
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
    const t = frame % 48;
    const twist = Math.round(8 * (1 - Math.cos(t * Math.PI / 24))) % 8;
    paint(loops, 6, 0);
    const phase = twist * Math.PI / 4;
    bend(front, 6, 1, j => (8 - j) * Math.cos(phase) * .22);
    line(7, 9, 13 + Math.round(Math.sin(phase)), 1 + Math.round(Math.cos(phase)), "A");
    paint(grip, 0, 8);
    return canvas;
  };
})();
return whisk_8bit;
},
function(){
const turner_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffffb", A: "#abc2df", R: "#fa3745",
    P: "#ff7371", E: "#cd1737", B: "#515778", S: "#778bb2"
  };
  const blade = [
    "...CCC....",
    "..CWCCC...",
    ".CC.CCCC..",
    "CC.CC.CCA.",
    "C.CC.CC.AA",
    "CCC.CC.CAA",
    "ACCAC.CAA.",
    ".ACAACAA..",
    "..AAAAA...",
    "...AA....."
  ];
  const stem = [
    ".......AC",
    "......ACA",
    ".....ACA.",
    "....RRA..",
    "...PRRE..",
    "..PRRE...",
    ".PRRE....",
    "PRRE.....",
    ".EE......"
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
    const t = frame % 56;
    const flip = pulse(t, 7, 20, 28, 44);
    const plane = 4 + Math.round(4 * Math.cos(flip * Math.PI));
    const width = Math.abs(plane - 4) / 4;
    if (width < .3) {
      line(7, 9, 14, 2, "B", 2);
    } else {
      for (let y = 0; y <= 10; y++) {
        for (let x = 6; x < 17; x++) {
          const offset = Math.round((x + y - 16) * (.5 / width - .5));
          const ink = blade[y + offset]?.[x - 7 + offset];
          if (!ink || ink === ".") continue;
          dot(x, y, plane > 4 ? ink : ink === "C" ? "A" : ink === "A" ? "S" : ink);
        }
      }
    }
    paint(stem, 0, 8);
    return canvas;
  };
})();
return turner_8bit;
},
function(){
const colander_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", W: "#fffef9", B: "#515778", A: "#abc2df",
    D: "#35314b"
  };
  const bowl = [
    ".....CCCCC.....",
    "...CWBBBBBWC...",
    "..CAAAAAAAAAC..",
    "CCCAACCCCCAACCC",
    "C.CCAAAAAAACC.C",
    ".CCAWWWWWWWACC.",
    "..AWDCCDCCDCA..",
    "...ACCCCCCCA...",
    "...CDCCDCCDA...",
    "....AACCCAA....",
    ".....AAAAA....."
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
    const t = frame % 44;
    const shake = pulse(t, 3, 8, 27, 35);
    const dx = Math.round(.83 * Math.sin(t * Math.PI / 5) * shake);
    paint(bowl, 1 + dx, 3);
    if (t > 8 && t < 26) {
      const x = 3 + Math.round((t - 9) * .62);
      const y = 8 - Math.round((x - 8) ** 2 / 17);
      dot(x + dx, y, "W", 2);
      dot(x + dx, y + 1, "W");
    }
    return canvas;
  };
})();
return colander_8bit;
},
function(){
const cuttingboard_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffb960", F: "#ffda8e", T: "#dd8843", J: "#9c4926",
    O: "#c36b32"
  };
  const board = [
    "...IIIIIIIIIII...",
    "..IFFIIIIITTTTI..",
    "..IFJJTTTTTTTTI..",
    ".IIJ..JIIIIIIIII.",
    ".FIJ..JIIIIIITTI.",
    ".FIIJJTTTTTTTTII.",
    "IFIIIIIIIIIIIIIII",
    "IFFFFFFFFTIIIIIII",
    "TIIIIIIIITTTTTTTT",
    "JIIIIIIIIIIIIIIIJ",
    ".OOOOOOOOOOOOOOO.",
    "..JJJJJJJJJJJJJ.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 52;
    const lift = pulse(t, 5, 16, 20, 31) + .25 * pulse(t, 32, 35, 36, 41);
    stretch(board, 8, 11, 1, 1 + .115 * lift, 8, 14);
    return canvas;
  };
})();
return cuttingboard_8bit;
},
function(){
const grater_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daefff", A: "#abc2df", B: "#515778", W: "#fffef9"
  };
  const plate = [
    "........CC.....",
    ".......CAAC....",
    "......CAAAAC...",
    ".....CAAAAAAC..",
    "....CAAAAAAAAC.",
    "...CAAAAAAAAAAC",
    "..CAAAAAAAAAAAB",
    "..CCAAAAAAAAAB.",
    ".AACCAAAAAAAB..",
    "A...CCAAAAAB...",
    "A....CCAAAB....",
    "A....ACCAB.....",
    ".A..A..CB......",
    "..AA..........."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const phase = t * Math.PI / 24;
    const sway = Math.round(Math.sin(phase) * 2);
    const shift = j => sway * Math.max(0, (13 - j) / 23);
    bend(plate, 1, 1, shift);
    for (let u = 0; u < 5; u++) {
      const lit = Math.abs(t - 7 - u * 4) <= 3;
      for (let v = 0; v < 4; v++) {
        const y = 6 - u + v;
        const x = 5 + u + v + Math.round(shift(y));
        dot(x, y + 1, lit ? "W" : "B");
        if (lit) dot(x, y, "W");
      }
    }
    return canvas;
  };
})();
return grater_8bit;
},
function(){
const blender_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#2b263a", A: "#98b0d6", E: "#c21734", R: "#fc3342",
    C: "#dcf1ff", B: "#424560", W: "#fffef9", x: "#91ddff84",
    L: "#adec55"
  };
  const motor = [
    "..DDDDDDDD..",
    ".DAAAAAAAAD.",
    ".ERRRRRRRRE.",
    "ERRRRCCRRRRE",
    "ERRRCAACRRRE",
    "ERRRRCCRRRRE",
    ".EEEEEEEEEE.",
    ".DDDDDDDDDD."
  ];
  const jar = [
    "......DDD......",
    "..DDDDDDDDDDD..",
    "..BCCCCCCCCCCCC",
    "CAACWxxxxxxCBC.",
    "C.ACWxxxxxxCB..",
    "C.ACWxxxxxxCA..",
    "C..CWxxxxxxA...",
    "C..CWxxxxxxA...",
    ".CCCWxxxxxxA...",
    "....CxxxxCA....",
    "....AAAAAAA...."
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
    const t = frame % 64;
    const speed = pulse(t, 6, 18, 39, 51);
    const turn = pulse(t, 3, 9, 44, 50) * 2.6;
    const dx = speed > .6 && t % 3 === 0 ? 1 : 0;
    paint(motor, 2, 9);
    line(8, 13, 8 + Math.round(Math.sin(turn)), 13 - Math.round(Math.cos(turn)), "D");
    if (speed > .25) dot(11, 13, "L");
    paint(jar, 1 + dx, 0);
    const angle = Math.PI * 8 * (1 - Math.cos(pulse(t, 6, 51, 65, 66) * Math.PI));
    const w = Math.round(2 * Math.cos(angle)), h = Math.round(Math.sin(angle));
    line(8 - w + dx, 8 - h, 8 + w + dx, 8 + h, "B");
    line(8 - w + dx, 7 - h, 8 + w + dx, 7 + h, "W");
    dot(8 + dx, 8, "D");
    return canvas;
  };
})();
return blender_8bit;
},
function(){
const kitchenscale_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#dbf1ff", A: "#99bce6", W: "#fffef9", B: "#4a537e",
    X: "#24cab9", D: "#35314b", Z: "#027c89", Q: "#104362",
    R: "#f43c49", M: "#7e1933"
  };
  const pan = [
    "CCCCCCCCCCCCCCC",
    ".AWWWWAAAAAAAA.",
    "..AAAAAAAAAAA..",
    "....BBBBBBB....",
    "......AAA......",
    "......AAA......",
    "......AAA......"
  ];
  const body = [
    "....XXXXX....",
    "..XXXCCCXXX..",
    ".XXCWWDWWCXZ.",
    ".XCDWWWWWDCZ.",
    "XXCWWWWWWWCZZ",
    "XXDWWWWWWWDZZ",
    "XXCWWWWWWWCZZ",
    ".XCDWWWWWDCZ.",
    ".XXCWWDWWCZZ.",
    "..ZZCCCCCZZ..",
    ".ZZZZZZZZZZZ.",
    "QQQQQQQQQQQQQ"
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
    const load = pulse(t, 5, 12, 29, 37);
    const angle = 2.15 * load - .45 * pulse(t, 12, 16, 16, 23)
      - .44 * pulse(t, 35, 38, 38, 42) + .2 * pulse(t, 41, 44, 45, 50);
    paint(pan, 1, Math.round(1.32 * load));
    paint(body, 2, 5);
    line(8, 10, 8 + Math.round(3 * Math.sin(angle)), 10 - Math.round(3 * Math.cos(angle)), "R");
    dot(8, 10, "M");
    return canvas;
  };
})();
return kitchenscale_8bit;
}
]);
