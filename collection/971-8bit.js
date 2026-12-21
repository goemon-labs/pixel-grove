window.pixelBatch("971-8bit",[
function(){
const wardrobe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    T: "#e99147", J: "#9c4926", H: "#703422", j: "#49212b",
    O: "#c36b32", G: "#ffbf2f"
  };
  const frameWood = [
    "TTTTTTTTTTTTTTT",
    "JJJJJJJJJJJJJJJ",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHjjjjjJ.",
    ".JHHHHHHHHHHHJ.",
    ".JJJJJJJJJJJJJ.",
    ".JJ.........JJ."
  ];
  const door = [
    "TTTTT",
    "OJJJO",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "JOOOJ",
    "OJJJO",
    "OOOOO"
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
    const swing = pulse(t, 7, 21, 35, 53);
    paint(frameWood, 1, 0);
    paint(door, 3, 2);
    dot(7, 6, "G", 1, 4);
    const width = Math.round(5 * (1 - .36 * swing));
    const left = 14 - width;
    door.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const drop = Math.round(swing * (1 - i / width));
        const column = Math.round(4 * i / (width - 1));
        dot(left + i, 2 + j + drop, row[column]);
      }
    });
    dot(left, 6 + Math.round(swing), "G", 1, 4);
    return canvas;
  };
})();
return wardrobe_8bit;
},
function(){
const stool_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffc779", T: "#e99147", O: "#c36b32", J: "#9c4926"
  };
  const seat = [
    "....IIIIIII....",
    "..IITTTTTTTII..",
    ".ITTTTTTTTTTTI.",
    "OTTTTTTTTTTTTTO",
    "OOTTTTTTTTTTTOO",
    "JOOOOOOOOOOOOOJ",
    ".JJOOOOOOOOOJJ.",
    "...JJJJJJJJJ..."
  ];
  const tilt = [
    "...IIIII.......",
    ".ITTTTTTIII....",
    "ITTTTTTTTTTII..",
    "OTTTTTTTTTTTTI.",
    "OOTTTTTTTTTTTTO",
    "JOOOTTTTTTTTTOO",
    ".JJOOOOOOOOOOOJ",
    "...JJOOOOOOOJJ.",
    "......JJJJJJ..."
  ];
  const front = [
    "OTO",
    "OTO",
    "OTO",
    "OTO",
    "OTO",
    "OTO",
    "OTO",
    "OTO",
    "OJO",
    "JJJ"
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

  function bend(rows, x, y, offset) {
    rows.forEach((row, j) => {
      const shift = Math.round(offset(j));
      for (let i = 0; i < row.length; i++) dot(x + i + shift, y + j, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const rock = pulse(t, 3, 10, 12, 18) - .76 * pulse(t, 13, 21, 23, 31) + .37 * pulse(t, 27, 35, 36, 43);
    const side = Math.round(rock);
    const lift = Math.abs(side);
    for (const s of [-1, 1]) {
      const dx = 8 + s * 6;
      const y = 13 + side * s - lift;
      line(7 + s * 4 + side, 5, dx - 1, y + 1, "J", 2);
      line(7 + s * 4 + side, 5, dx - 1, y + 1, "O");
    }
    line(2, 11 - side - lift, 13, 11 + side - lift, "J");
    bend(front, 7, 7 - 2 * lift, j => (6 - j) * side * .14);
    if (side > 0) paint(tilt, 2, 0);
    else if (side < 0) paint(tilt.map(row => [...row].reverse().join("")), 0, 0);
    else paint(seat, 1, 1);
    return canvas;
  };
})();
return stool_8bit;
},
function(){
const bench_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#282438", T: "#e99147", I: "#ffc779", O: "#c36b32",
    J: "#9c4926", F: "#ffe6a9"
  };
  const metal = [
    "..DD.........DD..",
    "..DD.........DD..",
    "..DD.........DD..",
    "..DD.........DD..",
    "..DD.........DD..",
    "..DD.........DD..",
    ".DDD.........DDD.",
    ".DDD.........DDD.",
    ".DDD.........DDD.",
    ".DDDDDDDDDDDDDDD.",
    ".DDD.........DDD.",
    ".DDD.........DDD.",
    "DDD...........DDD"
  ];
  const back = [
    "TTTTTTTIIITTTTTTT",
    "OOOOTTOOOOOOTOOOO",
    "JJJJJJJJJJJJJJJJJ",
    ".................",
    "TTTTITTTTTTTTTTTT",
    "OOOOOOOOOTTOOOOOO",
    "JJJJJJJJJJJJJJJJJ"
  ];
  const seat = [
    ".TTTTTTTITTTTTTT.",
    "TTTTTTTTOOOOTTTTT",
    "OOOOOOOOOOOOOOOOO",
    "JJJJJJJJJJJJJJJJJ"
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
    const t = frame % 64;
    paint(metal, 0, 3);
    paint(back, 0, 1);
    paint(seat, 0, 9);
    function light(part, top, elapsed) {
      if (elapsed < 0 || elapsed > 34) return;
      const focus = Math.round(elapsed * .61 - 1);
      part.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (Math.abs(i + Math.round(j / 2) - focus) > 1) continue;
          if (row[i] === "T") dot(i, top + j, "I");
          if (row[i] === "I") dot(i, top + j, "F");
        }
      });
    }
    light(back, 1, t);
    light(seat, 9, t - 13);
    return canvas;
  };
})();
return bench_8bit;
},
function(){
const floorlamp_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    G: "#ffbc2c", O: "#b56325", I: "#ffd387", F: "#fff5c2",
    W: "#fffefd", Y: "#ffed68"
  };
  const stand = [
    "...GGG...",
    "....O....",
    "....G....",
    "....G....",
    "....G....",
    "....G....",
    "....G....",
    "...OGO...",
    ".GGGGGGG.",
    "OOOOOOOOO",
    "..OOOOO.."
  ];
  const shade = [
    "...IIIIIII...",
    "...IFFFFFI...",
    "..IFFFFFFFI..",
    "..IFFFFFFFI..",
    ".IFFFFFFFFFI.",
    ".IFFFFFFFFFI.",
    "IFFFFFFFFFFFI",
    "OOOOGGGGGOOOO"
  ];
  const light = [
    "...GFFFFFG...",
    "..GFFWWWFFG..",
    "..YFWWWWWFI..",
    ".GYFWWWWWYYG.",
    ".GYYFFFFFYYG.",
    "GGYYYYYYYYYGG",
    "...GGYYYGG..."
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
    paint(stand, 4, 6);
    paint(shade, 2, 0);
    const power = pulse(t, 7, 14, 47, 57);
    if (power) {
      light.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (Math.abs(i - 6) + Math.abs(j - 5) * .44 < 7 * power) dot(2 + i, j + 1, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return floorlamp_8bit;
},
function(){
const mirror_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#c36b32", T: "#e99147", J: "#9c4926", A: "#8fc3ee",
    C: "#cfedff", n: "#a6d8fa", W: "#fcffff"
  };
  const wood = [
    "....OOOOO....",
    "..OTTTTTTTO..",
    "..OTTTTTTTO..",
    ".OOTTTTTTTOO.",
    ".OOTTTTTTTOO.",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    "OOTTTTTTTTTOO",
    ".OOTTTTTTTOO.",
    ".OOTTTTTTTOO.",
    "..OOTTTTTOO..",
    "..JOOOOOOOJ..",
    "....JJJJJ...."
  ];
  const glass = [
    "...AAA...",
    "..ACCCC..",
    ".ACCCCCC.",
    ".ACCCnnn.",
    "ACCCnnnCC",
    "ACnnnnCCC",
    "nnnnCCCCn",
    "nnCCCCnnn",
    "nCCCnnnnn",
    "ACCnnnnCA",
    ".nnnnnCC.",
    ".nnnCCCn.",
    "..nnnnn..",
    "...AAA..."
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
    paint(wood, 2, 0);
    paint(glass, 4, 1);
    if (t >= 5 && t < 38) {
      const stripe = Math.round(2 + .46 * (t - 5));
      glass.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const d = 4 + i + Math.round((1 + j) / 2) - stripe;
          if (row[i] !== "." && (d === 0 || d === 2)) dot(4 + i, 1 + j, "W");
        }
      });
    }
    return canvas;
  };
})();
return mirror_8bit;
},
function(){
const carpet_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#fde38f", E: "#961331", G: "#f3b842", R: "#bc1d3b"
  };
  const rug = [
    "..I.I.I.I.I.I.I..",
    "..EEEEEEEEEEEEE..",
    "..EGGGGGGGGGGGE..",
    "..EGRRRRRRRRRGE..",
    ".EGGRRRRRRRRRGGE.",
    ".EGRRRRRRRRRRRGE.",
    ".EGRRRRRRRRRRRGE.",
    ".EGRRRRRRRRRRRGE.",
    "EGGRRRRRRRRRRRGGE",
    "EGRRRRRRRRRRRRRGE",
    "EGGGGGGGGGGGGGGGE",
    "EEEEEEEEEEEEEEEEE",
    ".I.I.I.I.I.I.I.I."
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
    const t = frame % 56;
    const wave = Math.PI * (t - 8) / 12;
    const strength = pulse(t, 1, 8, 23, 37);
    for (let x = 0; x < rug[0].length; x++) {
      const rise = strength * Math.sin(wave - x * .48);
      const shift = Math.round(.9 * rise);
      for (let j = 0; j < rug.length; j++) {
        dot(x, j + 2 + (j < 9 ? 0 : shift), rug[j][x]);
      }
      if (shift > 0) dot(x, 11, rug[9][x]);
    }
    return canvas;
  };
})();
return carpet_8bit;
},
function(){
const television_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    D: "#262137", S: "#555c80", B: "#343657", d: "#5dcaff",
    c: "#1f91f4", C: "#deefff", b: "#1959be", K: "#231931",
    R: "#fe5543", W: "#fffefd", L: "#7cfb98"
  };
  const feet = [
    "..DD.........DD..",
    ".DD...........DD.",
    "DDD...........DDD"
  ];
  const off = [
    "SSSSSSBBBDDDDDD",
    "SSSSSBBBDDDDDDD",
    "SSSSBBBDDDDDDDD",
    "SSSBBBDDDDDDDDD",
    "SSBBBDDDDDDDDDD",
    "SBBBDDDDDDDDDBB",
    "BBBDDDDDDDDBBBB",
    "BBDDDDDDDBBBBBB"
  ];
  const screen = [
    "ddddccCccccbbbb",
    "dddccCccccbbbbb",
    "ddccCccccbbbbbb",
    "dccCccccbbbbbbc",
    "ccCccccbbbbbbcc",
    "cCccccbbbbbbccc",
    "Cccccbbbbbbcccc",
    "ccccbbbbbbccccc"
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
    const t = frame % 80;
    dot(0, 2, "K", 17, 11);
    paint(feet, 0, 13);
    dot(14, 12, "R");
    paint(off, 1, 3);
    const power = pulse(t, 5, 11, 58, 66);
    if (power) {
      screen.forEach((row, j) => {
        if (Math.abs(j - 3.5) > power * 4) return;
        for (let i = 0; i < row.length; i++) {
          const x = 1 + i, y = 3 + j;
          const shine = t > 15 && t < 51 && x + Math.round(y / 2) === Math.round((t - 16) * .61);
          dot(x, y, shine ? "W" : row[i]);
        }
      });
      dot(14, 12, "L");
    }
    return canvas;
  };
})();
return television_8bit;
},
function(){
const fridge_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefa", C: "#dcecf8", A: "#adc4dc", S: "#7e92af",
    D: "#38384c", B: "#51617f"
  };
  const cabinet = [
    ".WWWWWWWWC.",
    "WWWWWWWWWCA",
    "WSWWWWWWWCA",
    "WSWWWWWWWCA",
    "CCCCCCCCCCA",
    "DDDDDDDDDDB",
    "BAAAAAAAAAB",
    "BCCCCCCCCAB",
    "BCCCCCCCCAB",
    "BSSSSSSSSAB",
    "BCCCCCCCCAB",
    "BCCCCCCCCAB",
    "BSSSSSSSSAB",
    "BCCCCCCCCAB",
    "BAAAAAAAAAB",
    "BBBBBBBBBBB",
    ".BB.....BB."
  ];
  const door = [
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "WWWWWWWWWC",
    "CCCCCCCCCA"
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
    const t = frame % 68;
    paint(cabinet, 3, 0);
    const ease = pulse(t, 7, 19, 34, 49);
    const open = .5 - .5 * Math.cos(ease * Math.PI);
    const width = Math.round(10 * (1 - .31 * open));
    door.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const x = 13 - width + i;
        const y = 6 + j + Math.round(open * (1 - i / width));
        dot(x, y, row[Math.round(i * 9 / (width - 1))]);
      }
    });
    dot(14 - width, 7 + Math.round(open * (1 - 1 / width)), "S", 1, 4);
    return canvas;
  };
})();
return fridge_8bit;
},
function(){
const washer_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", A: "#abc2df", B: "#515778", C: "#daefff",
    S: "#778bb2", L: "#7cf591", b: "#21519f", c: "#217dcc",
    d: "#5ec2f4", a: "#142957"
  };
  const washer = [
    ".WWWWWWWWWWWW.",
    "WAAAAWWAWWBBBW",
    "WCCCCWAASWBLBW",
    "CCCCCCCCCCCCCC",
    "WWWWAAAAAAWWWC",
    "WWWASSSSSSAWWC",
    "WWASBbbbbBSAWC",
    "WASBccccccBSAC",
    "WASbccccccbSAC",
    "WASbccccccbSAC",
    "WASBccccccBSAC",
    "WWASBbbbbBSAWC",
    "WWWASSSSSSAWWC",
    "WWWWAAAAAAWWWC",
    "WWWWWWWWWWWWWC",
    "CCCCCCCCCCCCCA",
    ".BB........BB."
  ];
  const gloss = [
    ".CW",
    "CW.",
    "d.."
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
    paint(washer, 1, 0);
    const u = Math.min(1, t / 48);
    const spin = 2 * Math.PI * (u - Math.sin(u * Math.PI * 2) / (2 * Math.PI));
    for (let i = 0; i < 3; i++) {
      const a = spin + i * Math.PI * 2 / 3;
      for (let j = 0; j < 5; j++) {
        const p = a + j * .33;
        const r = j < 3 ? 2.6 : 2;
        dot(Math.round(7.5 + r * Math.cos(p)), Math.round(8.5 + r * Math.sin(p)), j < 3 ? "d" : "a");
      }
    }
    dot(7, 8, "b", 2, 2);
    paint(gloss, 5, 6);
    return canvas;
  };
})();
return washer_8bit;
},
function(){
const bathtub_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", C: "#daeaff", S: "#758bb4", B: "#4d587a",
    A: "#a9c5e5"
  };
  const tub = [
    ".WWWW............",
    "WWCCCWWWW........",
    "WCSBBSSSCWWWWWW..",
    "WCSBAAAASSSSSSWW.",
    ".CWSSAAAAAAAAASCW",
    ".CCWWCCSSSSSCCWC.",
    "..CCCWWWWWWWWCC..",
    "..CWWCCCCCCCCCA..",
    "...CWWWWWWWWCA...",
    "...CCWWWWWWWCA...",
    "....ACCCCCCCA....",
    ".....AAAAAAA.....",
    "....AS.....SA....",
    "...SSS.....SSS..."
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
    const t = frame % 60;
    paint(tub, 0, 1);
    if (t < 44) {
      const x = 1 + Math.round(t * .32);
      const y = Math.round(3 + 4 * Math.sin(.115 * x)) - (x >= 14 ? 1 : 0);
      spark(x, y, "C");
      dot(x, y, "W");
      if (x > 3 && x < 14) dot(x - 1, y, "W");
    }
    return canvas;
  };
})();
return bathtub_8bit;
}
]);
