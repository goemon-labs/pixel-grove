window.pixelBatch("1201-16bit",[
function(){
const usbcable_16bit = (() => {
  // USBケーブル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9"
  };

  const cord = { x: 4, y: 24, rows: [
    ".KKKKKKK..................................",
    "KKKKKKKKK.........................KKKKKKK.",
    "KKSSSSSKK........................KKKKKKKKK",
    "KKSSSSSKK........................KKSSSSSKK",
    "KKSSSSSKK........................KKSCCCCKK",
    "KKCCCCSKK........................KKSCCCCKK",
    "KKCCCCSKK........................KKSCCCCKK",
    "KKCWWCSKK........................KKSCCCCKK",
    "KKCWWCSKK........................KKSCCCCKK",
    "KKCWWCSKK.......................KKKSCCCSKK",
    "KKCWWCSKKK......................KKSSCCCSKK",
    "KKKWWCSSKK......................KKSCCCCSKK",
    ".KKCCCCSKKK....................KKKSCCCCKKK",
    ".KKCCCCSSKK....................KKSSCWCCKK.",
    ".KKSCWWCSKKK..................KKKSCWCCSKK.",
    ".KKKCWWWCSKKK................KKKSSCWCCKKK.",
    "..KKSCWWWSKKKK..............KKKSSCWCCSKK..",
    "..KKKSCWWCSSKKKK..........KKKKSSCWCCCKKK..",
    "...KKSSWWWCCSKKKKKKK...KKKKKKSSCWCCCKKK...",
    "...KKKSCWWCCCSSKKKKKKKKKKKKSSSCCWCCSKK....",
    "....KKSSCCCWWCCSSSSKKKKKSSSSCCCWCCSKKK....",
    "....KKKSSCCCCWWWCCCSSSSSCCCCCCCCCSKKK.....",
    ".....KKKSSCCCCCCWWCCCCCCCCCCCCCSSKKK......",
    "......KKKKSSCCCCCCCCCCCCCCCCCCSSKKK.......",
    ".......KKKKSSSCCCCCCCCCCCCCCSSKKKK........",
    ".........KKKKSSSSSSCCCCCSSSSKKKKK.........",
    "..........KKKKKKKSSSSSSKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKK.................."
  ] };

  const usb = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKK..",
    "..KKAWWWWWWWWWWABKK..",
    "..KKAWWWWWWWWWWABKK..",
    "..KKACCCAAAAAAAABKK..",
    "..KKACCCAAAAAAAABKK..",
    "..KKACKKKAAAKKKABKK..",
    "..KKACKKKAAAKKKABKK..",
    "..KKACKKKAAAKKKABKK..",
    "..KKACCCAAAAAAAABKK..",
    "..KKACCCAAAAAAAABKK..",
    ".KKKSSSSSSSSSSSSBKKK.",
    "KKKKSSSSSSSSSSSSBKKKK",
    "KKBBBBBBBBBBBBBBBBBKK",
    "KKKSWWWWWWWWWWWWWSKKK",
    "KKBCWWWWWWWWWWWCASBKK",
    "KKBCWWWCCCCCCCCCASBKK",
    "KKBCWWWCCCCCCCCCASBKK",
    "KKBCWWWCAAAAACCCASBKK",
    "KKBCWWWCAAAAACCCASBKK",
    "KKBCWWWCCCCCCCCCASBKK",
    "KKBCWWWCAAAAACCCASBKK",
    "KKBCWWWCAAAAACCCASBKK",
    "KKBCCCCCCCCCCCCCASBKK",
    "KKBACCCCCCCCCCCAASBKK",
    "KKBSAAAAAAAAAAAASSBKK",
    "KKKBSSSSSSSSSSSSSBKKK",
    ".KKKBBBBBBBBBBBBBKKK.",
    "..KKKKKAAAAABBKKKKK..",
    "...KKKKCCCCCBBKKKK...",
    ".....KKAAAAABBKK.....",
    ".....KKAAAAABBKK.....",
    ".....KKKBBBBBKKK.....",
    "......KKKKKKKKK......",
    ".......KKKKKKK......."
  ] };

  const small = { x: 33, y: 6, rows: [
    "....KKKKKKKK.....",
    "...KKKKKKKKKK....",
    "...KKAWWWWWKKK...",
    "...KKAWWWWWBKK...",
    "...KKACCAAABKK...",
    "...KKACCAAABKK...",
    "...KKACCAAABKK...",
    "...KKSSSSSSSKK...",
    "..KKKSSSSSSSKKK..",
    ".KKKKSSSSSSSKKKK.",
    ".KKBBBBBBBBBBBKK.",
    "KKKSWWWWWWWWWSKKK",
    "KKBCWWWWWWWWASBKK",
    "KKBCWWWCCCCCASBKK",
    "KKBCWWWCCCCCASBKK",
    "KKBCWWWCCCCCASBKK",
    "KKBCWWWCCCCCASBKK",
    "KKBCCCCCCCCCASBKK",
    "KKBACCCCCCCAASBKK",
    "KKBSAAAAAAAASSBKK",
    "KKKBSSSSSSSSSBKKK",
    ".KKKBBBBBBBBBKKK.",
    "..KKKBCCAAABKKK..",
    "...KKBCCAAABKK...",
    "...KKKCCAAAKKK...",
    "....KKKBBBKKK....",
    ".....KKKKKKK.....",
    "......KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = pulse(t, 3, 15, 17, 31) - .4 * pulse(t, 30, 34, 35, 41);
    const slack = Math.round(2 * open);
    cord.rows.forEach((row, j) => {
      const y = j + cord.y;
      const spread = Math.round(open * Math.max(0, Math.min(2, (43 - y) / 6)));
      for (let i = 0; i < row.length; i++) {
        const x = i + cord.x;
        dot(x + (x < 24 ? -spread : spread), y - slack, row[i]);
      }
    });
    paint(usb, -slack, 0);
    paint(small, slack, 0);
    if (t >= 8 && t <= 15) {
      const y = 15 - t;
      span(2 - slack, y, 11, "W");
      span(39 + slack, y + 8, 5, "W");
    }
    return canvas;
  };
})();
return usbcable_16bit;
},
function(){
const computermouse_16bit = (() => {
  // パソコン用マウス　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const body = { x: -2, y: -2, rows: [
    ".......................KKKKKKK.............",
    ".....................KKKKKKKKKKKKKK........",
    "..................KKKKKKKKKKKKKKKKKK.......",
    "................KKKKKKKKKKKAAAKKKKKKK......",
    "...............KKKKKKKKKKKKACCAAAAKKKK.....",
    "..............KKKKKKKKKKKKAAWWWWCAAKKKK....",
    "............KKKKKKKKKKKKKKACWWWWWCAAKKKK...",
    "...........KKKKKKKKKKKKKKKAWWWWWWCCAAKKKK..",
    "..........KKKKKKKKKKKKKKKKAWWWWWWWCAAAKKK..",
    ".........KKKKKKKKKKKKKKKKACWWWWWWWCCAAKKKK.",
    "........KKKKKKKKKKKKKKKKKACWWWWWWWCCCAAKKK.",
    "........KKKKKKKKKKKKKKKKKAWWWWWWWWWCCAAKKK.",
    ".......KKKKKKKKKKKKKKKKKKAWWWWWWWWWCCAAKKK.",
    ".......KKKKKKKKKKKKKKKKKACWWWWWWWWWCCCAAKKK",
    "......KKKKKKKKKKKKKKKKKKAWWWWWWWWWWCCCAAKKK",
    "......KKKKKKKKKKKKKKKKKKAWWWWWWWWWCCCCAAKKK",
    ".....KKKKKKKKKKKKKKKKKKACWWWWWWWWWCCCCAAKKK",
    "....KKKKKKKKKKKKKKKKKKKACWWWWWWWWCCCCCAAKKK",
    "....KKAKKKKKKKKKKKKKKKKAWWWWWWWWWCCCCCAAKKK",
    "...KKKKKKKKKKKKKKKKKKKKCWWWWWWWWCCCCCCAAKKK",
    "...KKCKKKKKKKKKKKKKKKKACCCCCCCCCCCCCCAAKKKK",
    "..KKKKKKKKKKKKKKKKKKKKAAACCCCCCCCCCCCAAKKKK",
    "..KKSSSSSSSSSSSSSKKKKKKKKKAAAACCCCCCCAAKDKK",
    "..KKAAAAAAAAAAAAABBBBBKKKKKKKKKAAACCCAAKDKK",
    "..KKCCCWWWWWWWWWWWWWWWBBBBBBKKKKKKAAAAAKDKK",
    "..KKCCCWWWWWWWWWWWWWWWWWWWWWWWCCCKKKKAAKDKK",
    ".KKKCCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCKKKKKDKK",
    ".KKACCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAKKDKK",
    ".KKACCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAABBDKK",
    ".KKACCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAABBDKK",
    "KKKACCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABBDKK",
    "KKAACCWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAABBDKK",
    "KKACCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABBBDKK",
    "KKACCCWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAABBBDKK",
    "KKACCCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAABBDDKK",
    "KKACCCCWWWWWWWWWWWWWWWWWWCCCCCCCAAAAABBDKKK",
    "KKAACCCCWWWWWWWWWWWWWWWWWCCCCCCCAAAABBDDKK.",
    "KKBACCCCCWWWWWWWWWWWWWWWCCCCCCCAAAAABBDDKK.",
    "KKBAACCCCCWWWWWWWWWWWWWCCCCCCCAAAAABBBDDKK.",
    "KKKAACCCCCCWWWWWWWWWWCCCCCCCCCAAAAABBDDKKK.",
    ".KKAAACCCCCCCCWWWWWCCCCCCCCCCAAAAABBBDDKK..",
    ".KKBAACCCCCCCCCCCCCCCCCCCCCCAAAAABBBDDDKK..",
    ".KKBBAACCCCCCCCCCCCCCCCCCCCAAAAABBBBDDKKK..",
    ".KKDBAAAACCCCCCCCCCCCCCCCAAAAAAABBBDDDKK...",
    ".KKKDBAAAAACCCCCCCCCCCCAAAAAAAABBBDDDKKK...",
    "..KKDBBAAAAAAAAACCCCCAAAAAAAAABBBDDDKKK....",
    "..KKKDBBBAAAAAAAAAAAAAAAAAAAABBBDDDDKK.....",
    "...KKKDBBBBAAAAAAAAAAAAAAAABBBBDDDDKKK.....",
    "....KKDDDBBBBAAAAAAAAAAAABBBBDDDDDKKK......",
    "....KKKDDDDBBBBBBBBBBBBBBBBDDDDDDKKK.......",
    ".....KKKKDDDDBBBBBBBBBBBBDDDDDDKKKK........",
    "......KKKKKDDDDDDDDDDDDDDDDDDKKKKK.........",
    "........KKKKKDDDDDDDDDDDDDKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKK.............",
    "............KKKKKKKKKKKKKKK................"
  ] };

  const leftKey = { x: 4, y: 1, rows: [
    "..................CC",
    "...............CCCCC",
    ".............CCCCCC.",
    "...........CCCCWWWC.",
    ".........CCCWWWWWWC.",
    "........CCCWWWWWWCC.",
    ".......CCCWWWWWWWC..",
    ".......CWWWWWWWWWC..",
    "......CWWWWWWWWWCC..",
    ".....CWWWWWWWWWWC...",
    "....CWWWWWWWWWWWC...",
    "...CCWWWWWWWWWWWC...",
    "...CWWWWWWWWWWWC....",
    "..CCWWWWWWWWWWWC....",
    "..CWWWWWWWWWWWWC....",
    ".CCWWWWWWWWWWWCC....",
    ".CWWWWWWWWWWWWC.....",
    "AAAAAAAAAAAAAAA....."
  ] };

  const wheel = { x: 16, y: 5, rows: [
    ".....KK...",
    "...KKKDKK.",
    "...KBSSDDK",
    "..KKBBDDDK",
    "..KBBBDDK.",
    "..KBBDDDK.",
    "..KBBDDDK.",
    ".KDBBDDKK.",
    ".KBBBDDK..",
    ".DBBDDDK..",
    "KDBBDDKK..",
    "KKDDDDK...",
    ".KKDDKK...",
    ".KKKKK....",
    "...KK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(body);
    const click = pulse(t, 24, 26, 29, 32) + pulse(t, 33, 35, 37, 40);
    if (click < .5) {
      paint(leftKey);
    } else {
      leftKey.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          if (c !== ".") dot(leftKey.x + i, leftKey.y + j + 1, c === "W" ? "C" : c === "A" ? "B" : "A");
        }
      });
    }
    paint(wheel);
    const turn = Math.round(14 * pulse(t, 2, 16, 39, 47));
    for (let i = 0; i < 10; i++) {
      if ((i + turn) % 3 === 0) {
        const x = 20 - Math.floor(i / 3);
        span(x, 7 + i, 4, "B");
        span(x, 7 + i, 2, "A");
      }
    }
    return canvas;
  };
})();
return computermouse_16bit;
},
function(){
const pctower_16bit = (() => {
  // デスクトップパソコン本体　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2d2b46", B: "#404a69", S: "#768ab6",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    X: "#3bd7bf"
  };

  const tower = { x: -2, y: -2, rows: [
    "..................KKKKKK....................",
    "..............KKKKKKKKKKKKKK................",
    "...........KKKKKKKKAAASKKKKKKKKK............",
    ".......KKKKKKKKAAAAAAAAAAASKKKKKKKKK........",
    "...KKKKKKKKKAAAAAABBBBAAAAAAASSKKKKKKKKK....",
    ".KKKKKKKSAAAAABBBBBBBBBBBBAAAAAAASSKKKKKKKK.",
    "KKKKSAAAAABBBBBBBBBBBBBBBBBBBBAAAAAAASSKKKKK",
    "KKSCCAABBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAASKKKK",
    "KKBBSCCCCABBBBBBBBBBBBBBBBBBBBBAAAAAKKKKKKKK",
    "KKBBBBBSSCCCAABBBBBBBBBBBBBAAAAASKKKKKKBBKKK",
    "KKBBBBBBBBBSCCCCAAABBBBAAAAASKKKKKKBBBSSBKKK",
    "KKBBDDBBBBBBBBSSCCCCAAAASCKKKKKKBBSSSSDBBKKK",
    "KKBBDDDDDBBBBBBBBSSSCCKKKKKKBBSSSSDDDDDBBKKK",
    "KKBBAADDDDDDDBBBBBBBKKKKBBSSSSDDDKKKDDDBBKKK",
    "KKBBAADDDDDDDDDDBBBBKKBSSSDDDDDDKCCCKDDBBKKK",
    "KKBBDDDDDDDDDDDDDDBBKKBDDDDDDDDKWWQCCKDBBKKK",
    "KKBBDDDDDDDDDDDDDDBBKKBDDDDDKKKBWQXQCBKBBKKK",
    "KKBBDDDDDKKKDDDSSDBBKKBDKKKDSSKBQXXXQBKBBKKK",
    "KKBBDDDKKDDDKKDSSDBBKKBDSSKDKKKBBQXQBBKBBKKK",
    "KKBBDDKDDKKKDDKDDDBBKKBDKKKDKKKKBBQBBKDBBKKK",
    "KKBBDKDDKKKKKDDKDDBBKKBDKKKDKKKDKBBBKDDBBKKK",
    "KKBBKKDKKKKKKKDKKDBBKKBDKKKDKKKDDKKKDDDBBKKK",
    "KKBBKDKKKKKKKKKDKDBBKKBDKKKDDDDDDDDDDDDBBKKK",
    "KKBBKDKKKKKKKKKDKDBBKKBDDDDDDDDDDDDDKKKKBKKK",
    "KKBKDKKKKKKKKKKKDKBBKKBDDDDDDDDKKKKKKKKKBKKK",
    "KKBKDKKKKKKKKKKKDKBBKKBDDDKKKKKKKKKKBBBBBKKK",
    "KKBKDKKKKKKKKKKKDKBBKKBKKKKKKKKKBBBBDDDBBKKK",
    "KKBKDKKKKKKKKKKKDKBBKKBKKKKBBBBBDDDKKKDBBKKK",
    "KKBKDKKKKKKKKKKKDKBBKKBDBBBDDDDKKKKDDDDBBKKK",
    "KKBBKDKKKKKKKKKDKDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBKDKKKKKKKKKDKDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBKKDKKKKKKKDKKDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBDKDDKKKKKDDKDDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBDDKDDKKKDDKDDDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBDDDKKDDDKKDDDDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBDDBBDKKKDDDDDDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBDDDDBBBDDDDDDDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBDDBBDDDBBBDDDDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBDDKKBBBDDDBBDDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBDDDDKKKBBBDDDDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBDDDDDDDKKKBBDDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKBBDDDDDDDDDDKKDDBBKKBDDDDKKKKDDDDKKKDBBKKK",
    "KKBBBBDDDDDDDDDBBDBBKKBDKKKDDDDKKKKDDDDBBKKK",
    "KKDDBBBBBDDDDDDBBDBBKKBDDDDKKKKDDDDDDDDBBKKK",
    "KKDDDDDBBBBBBDDDDDBBKKBDKKKDDDDDDDDDDDDBBKKK",
    "KKKKDDDDDDBBBBBBDDBBKKBDDDDDDDDDDDDDBBBBBKKK",
    ".KKKKKKDDDDDBBBBBBBBKKBDDDDDDDDBBBBBBBKKKKKK",
    "...KKKKKKDDDDDDBBBBBKKBDDDBBBBBBBBKKKKKKKKKK",
    "....KKKKKKKKDDDDDDBBKKBBBBBBBKKKKKKKKKKKKKKK",
    "........KKKKKKKDDDDDKKBBBKKKKKKKKKKKKKKKKKK.",
    "...........KKKKKKDDDKKKKKKKKDKKKKKKKKKKKK...",
    "..............KKKKKKKKKDKKKKKKKKKKKKKKKKK...",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...................KKKKKKKKK...KKKKKKKKK....",
    "....................KKKKKKK.....KKKKKKK....."
  ] };

  const bars = { x: 4, y: 17, rows: [
    "....D....",
    "D...D...D",
    "D...D...D",
    "D...D...D",
    "D...K...D",
    "D..KBK..D",
    "D.KBBBK.D",
    "D.KBBBK.D",
    "D.KBBBK.D",
    "D..KBK..D",
    "D...K...D",
    "D...D...D",
    "D...D...D",
    "D...D...D",
    "....D...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(tower);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (i * .4 + t / 8);
      const x = Math.round(8 + 4 * Math.cos(a));
      const y = Math.round(24 + 6 * Math.sin(a));
      stroke(8, 24, x, y, 2, "B");
      stroke(x, y, Math.round(8 + 4 * Math.cos(a + .4)), Math.round(24 + 5 * Math.sin(a + .4)), 2, "S");
    }
    paint(bars);
    const on = t % 16 < 10;
    span(31, 20, 3, on ? "L" : "V");
    span(31, 21, 3, on ? "U" : "N");
    return canvas;
  };
})();
return pctower_16bit;
},
function(){
const tablet_16bit = (() => {
  // タブレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", W: "#fffef9", Q: "#0b679b", Z: "#0b9bb7",
    X: "#13cabc", z: "#6df6db", b: "#2441a4", c: "#1164c9",
    d: "#439aff", n: "#9be7ff"
  };

  const casework = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK....",
    "..KKKSDDDDDDDDDDDDDDDDBDDDDDDDDDDDDDDDSKKK...",
    ".KKKSDDKKKKKKKKKKKKKKBWBKKKKKKKKKKKKKDDSKKK..",
    "KKKSDDKKKKKKKKKKKKKKKKBKKKKKKKKKKKKKKKDDSKKK.",
    "KKBDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKKK",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBDDKKKKKKKKKKKKKKKSSSSKKKKKKKKKKKKKKKDDBKK.",
    "KKBSDDKKKKKKKKKKKKKBBBBBBKKKKKKKKKKKKKDDSBKK.",
    "KKKBSDDKKKKKKKKKKKKKBBBBKKKKKKKKKKKKKDDSBKKK.",
    ".KKKBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBKKK..",
    "..KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK...",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const screen = { x: 4, y: 5, rows: [
    ".zzzzzzzzzzzzzzXXXXXXXXXXZZZZZZ.",
    "zWWWWWWzzzzzzzXXXXXXXXXXZZZZZZZZ",
    "zWWWWWWzzzzzXXXXXXXXXXZZZZZZZZZZ",
    "zWWzzzzzzzXXXXXXXXXXZZZZZZZZZZZZ",
    "zWWzzzzzXXXXXXXXXXZZZZZZZZZZZZZZ",
    "zWWzzzXXXXXXXXXXXZZZZZZZZZZZZZZZ",
    "zzzzzXXXXXXXXXXZZZZZZZZZZZZZZZZQ",
    "zzzzXXXXXXXXXZZZZZZZZZZZZZZZZQQQ",
    "zzzXXXXXXXXZZZZZZZZZZZZZZZZZQQQQ",
    "zzXXXXXXXZZZZZZZZZZZZZZZZZQQQQQc",
    "zXXXXXXXZZZZZZZZZZZZZZZZZQQQQQcc",
    "XXXXXXXZZZZZZZZZZZZZZZZQQQQQQccc",
    "XXXXXXZZZZZZZZZZZZZZZZQQQQQQcccc",
    "XXXXXZZZZZZZZZZZZZZZQQQQQQQccccc",
    "XXXXZZZZZZZZZZZZZZZQQQQQQQcccccc",
    "XXXZZZZZZZZZZZZZZQQQQQQQQccccccc",
    "XXZZZZZZZZZZZZZZQQQQQQQQcccccccd",
    "XZZZZZZZZZZZZZZQQQQQQQQcccccccdd",
    "ZZZZZZZZZZZZZQQQQQQQQQcccccccddd",
    "ZZZZZZZZZZZZQQQQQQQQQcccccccdddd",
    "ZZZZZZZZZZQQQQQQQQQccccccccddddd",
    "ZZZZZZZZZQQQQQQQcccccccccccddddd",
    "ZZZZZZZQQQQQQQccccccccccccdddddd",
    "ZZZZZZQQQQQccccccccccccccddddddd",
    "ZZZZQQQQQcccccccccccccccdddddddd",
    "ZZZQQQQQccccccccccccccdddddddddd",
    "ZQQQQQQccccccccccccddddddddddddd",
    "QQQQQQQcccccccccdddddddddddddddd",
    "QQQQQQcccccccddddddddddddddddddd",
    "QQQQQcccccddddddddddddddddddddbn",
    "QQQQccccddddddddddddddddddddbnnn",
    "QQQccccddddddddddddddddddbbnnnnn",
    "QQQcccdddddddddddddddddbbnnnnnnn",
    "Qbcccdddddddddddddddddbbnnnnnnnn",
    "bcccdddddddddddddddddbnnnnnnnnbb",
    "bccdddddddddddddddddbnnnnnnbbbbb",
    "bcddddddddddddddddbbnnnnnbbbbbbb",
    "bddddddddddddddddbnnnnnnbbbbbbbb",
    ".dddddddddddddddbnnnnnnbbbbbbbb."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(casework);
    const glow = pulse(t, 3, 16, 25, 42);
    const line = 2 * t - 11;
    screen.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = screen.x + i, y = screen.y + j;
        let c = row[i];
        if (c === ".") continue;
        const k = x + Math.round(y * .5) - line;
        if (glow > .4) {
          if (c === "Q") c = "Z";
          else if (c === "b") c = "c";
          else if (glow > .87 && c === "Z") c = "X";
        }
        if (k === 6 || (k >= 0 && k <= 3)) c = k < 2 ? "W" : "n";
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return tablet_16bit;
},
function(){
const speaker_16bit = (() => {
  // スピーカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const cabinet = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJTTTTTTTTTTTIIIIIIIIIIIIIIIIIIJKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOHHHHHHHHHHKKKKKHHHHHHHHHHOOJHKK",
    "KKHTOHHKJJJJJJKKKBBBKKKJJJJJJKHHOJHKK",
    "KKHTOHKCKJJJKKBBSDDDBBBKKJJJKCKHOJHKK",
    "KKHTIHJKJJJKKBSSDKKKDDDBKKJJJKJHOJHKK",
    "KKHTIHJOJJJKSSDKKKKKKKDDBKJJJJJHOJHKK",
    "KKHTIHJOJJKBDDKKKKKKKKKDDBKJJJJHOJHKK",
    "KKHTIHJOJJKBDKKKKKKKKKKKDBKJJJJHOJHKK",
    "KKHTIHJOJKKBDKKKKKKKKKKKDBKKJJJHOJHKK",
    "KKHTIHJOJKBDKKKKKKKKKKKKKDBKJJJHOJHKK",
    "KKHTIHJOJKBDKKKKKKKKKKKKKDBKJJJHOJHKK",
    "KKHTIHJOJKBDKKKKKKKKKKKKKDBKJJJHOJHKK",
    "KKHTIHJOJKKBDKKKKKKKKKKKDBKKJJJHOJHKK",
    "KKHTIHJOJJKBDKKKKKKKKKKKDBKJJJJHOJHKK",
    "KKHTIHJOJJKBDDKKKKKKKKKDDBKJJJJHOJHKK",
    "KKHTIHJOJJJKBDDKKKKKKKDDBKJJJJJHOJHKK",
    "KKHTIHJOJJJKKBDDDKKKDDDBKKJJJOJHOJHKK",
    "KKHTOHJOJJJJKKBBKKKKKBBKKJJJJOJHOJHKK",
    "KKHTOHJOJJJJJKKKBBBBBKKKJJJJJOJHOJHKK",
    "KKHTOHJOJJJKKBSSDDDDDBBBKKJJJOJHOJHKK",
    "KKHTOHJJJKKBSSDDKKKKKDDDBBKKJOJHOJHKK",
    "KKHTOHJJKKBAAKKKKKKKKKKKDDBKKOJHOJHKK",
    "KKHTOHJKKBAAAKKKKKKKKKKKKDDBKKJHOJHKK",
    "KKHTOHJKBAAAKKKKKKKKKKKKKKDDBKJHOJHKK",
    "KKHTOHKBAAAKKKKKKKKKKKKKKKKDDBKHOJHKK",
    "KKHTOHKAAAKKKKKKKKKKKKKKKKKKDBKHOJHKK",
    "KKHTOKBAAKKKKKKKKKKKKKKKKKKKKDBKOJHKK",
    "KKHTOKBDKKKKKKKKKKKKKKKKKKKKKDBKOJHKK",
    "KKHTOKBDKKKKKKKKKKKKKKKKKKKKKDBKOJHKK",
    "KKHTKBDKKKKKKKKKKKKKKKKKKKKKKKDBKJHKK",
    "KKHTKBDKKKKKKKKKKKKKKKKKKKKKKKDBKJHKK",
    "KKHTKBDKKKKKKKKKKKKKKKKKKKKKKKDBKJHKK",
    "KKHTKBDKKKKKKKKKKKKKKKKKKKKKKKDBKJHKK",
    "KKHTKBDKKKKKKKKKKKKKKKKKKKKKKKDBKJHKK",
    "KKHTOKBDKKKKKKKKKKKKKKKKKKKKKDSKOJHKK",
    "KKHTOKBDKKKKKKKKKKKKKKKKKKKKKSBKOJHKK",
    "KKHTOKBDKKKKKKKKKKKKKKKKKKKKKSBKOJHKK",
    "KKHTOHKBDKKKKKKKKKKKKKKKKKKKSBKHOJHKK",
    "KKHTOHKBDDKKKKKKKKKKKKKKKKKSDBKHOJHKK",
    "KKHTOHJKBDDKKKKKKKKKKKKKKKDSBKJHOJHKK",
    "KKHTOHJKKBDDKKKKKKKKKKKKKDSBKKJHOJHKK",
    "KKHOOHJJKKBDDKKKKKKKKKKKDDBKKOJHOJHKK",
    "KKHOOHJKJKKBBDDDKKKKKDDDBBKKJKJHOJHKK",
    "KKHOOHKAKJJKKBBBDDDDDBBBKKJJKAKHOJHKK",
    "KKHOOHHKJJJJJKKKBBBBBKKKJJJJJKHHOJHKK",
    "KKHOOOTTTTTTTTTTKKKKKTTTTTTTTTHOOJHKK",
    "KKHJOOOOJJJJJJJJJJOOOOOOOOOHHHHHJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const tweeter = { x: 11, y: 7, rows: [
    "....DDD....",
    ".BBBBBBBD..",
    ".BSSAAABDD.",
    "BBSCWWAABD.",
    "BBBCWWAABDK",
    "BBBCCCAABDK",
    "KBBBAAABBDK",
    ".BBBBBBBDK.",
    ".KKKBBBKKK.",
    "..KKKKKKK..",
    "....KKK...."
  ] };

  const woofer = { x: 6, y: 23, rows: [
    "........KKKKK........",
    "......KKKKKKKKK......",
    "....KKKKDDDDDKKKK....",
    "...KKKDDDDDDDDDKKK...",
    "..KKDDDDDKKKDDDDDKK..",
    "..KDDDBKKSSSKKDDDBK..",
    ".KKDDBAAAAAAASKDBBBK.",
    ".KDDBKAWWWCCASSKBBBK.",
    "KKDBBAAWWWCCAASKBBBBK",
    "KDDBKAACCCCCAASBKBBBK",
    "KDDBKAAAAAAAAASBKBBDK",
    "KDBBKBAAAAAAASSBKBBDK",
    "KDBBSKAAAAAAASBKBBBDK",
    ".DBBSKBBBSSCCBBKBBBD.",
    ".KDBSSKBBBBBBBKSBBDK.",
    "..DBBSSKKBBBKKSSBBD..",
    "..KBBSSSSKKKSSSSBBK..",
    "...DBBSSSSSSSSSBBD...",
    "....DBBSSSSSSSBBD....",
    "......BBBSSSBBB......",
    "........DBBBD........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = Math.max(pulse(t, 0, 2, 3, 8), pulse(t, 8, 10, 10, 15) * .65, pulse(t, 17, 20, 21, 27), pulse(t, 23, 25, 26, 31) * .8);
    paint(cabinet);
    const low = 1 + .17 * beat;
    stretch(woofer, 16, 33, low, low);
    const high = Math.round(beat * Math.sin(t * 2.3));
    paint(tweeter, 0, high);
    return canvas;
  };
})();
return speaker_16bit;
},
function(){
const router_16bit = (() => {
  // 無線ルーター　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", V: "#183531",
    U: "#0ca156", L: "#6bff65", Q: "#174455"
  };

  const shell = { x: -2, y: -3, rows: [
    ".......KKK...................................KKK.......",
    "......KKKKK.................................KKKKK......",
    ".....KKKDKKK...............................KKKDKKK.....",
    "....KKKDSDKKK.............................KKKDSDKKK....",
    "....KKKBBDKKK.............................KKKBBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "....KKKSBDKKK.............................KKKSBDKKK....",
    "...KKKKKKKKKKK...........................KKKKKKKKKKK...",
    "..KKKBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBKKK..",
    "..KKKBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBKKK..",
    "..KKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKKKK..",
    "..KKKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCKKKK..",
    "..KKKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKKKK..",
    "..KKKCCWWWWWWWWWWSWWSWWSWWSWWSWWSWWSWWSWWWWWWWWCCCKKK..",
    "..KKKCWWWWWWWWWWWSWWSWWSWWSWWSWWSWWSWWSWWWWWWWWWCCCKK..",
    ".KKKCWWWWWWWWAAWWAWWAWWAWWAWWAWWAWWAWWAWWWWWWWWWCCCKKK.",
    ".KKCWWWWWWWWWAAWWAWWAWWAWWAWWAWWAWWAWWAWWWWWWWWWWCCCKK.",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCKKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSKK",
    "KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSSCSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSKK",
    "KKBACDKKKKKKSSKKKKKKKKKKKKKKKKKKKKKKKKKSSSSSSSKKKDASBKK",
    "KKBACDKKKKKKSSKKKKKKKKKKKKKKKKKKKKKKKKKSSSSSSSKKKDASBKK",
    "KKBSCDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSBKK",
    "KKKBSADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKK.........................KKKKKKKKKK.....",
    "......KKKKKKKK...........................KKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(shell);
    const rhythm = [0xffff, 0xe5f4, 0xd958, 0xb462, 0x9f5b];
    rhythm.forEach((bits, i) => {
      const on = bits & (1 << Math.floor(t / 3));
      const x = i * 6 + 6;
      span(x, 34, 3, on ? "L" : "V");
      span(x, 35, 3, on ? "U" : "Q");
      if (on) dot(x, 34, "W");
    });
    return canvas;
  };
})();
return router_16bit;
},
function(){
const powerplug_16bit = (() => {
  // 電源プラグ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9"
  };

  const wire = { x: -2, y: 32, rows: [
    ".................KKK....",
    "................KKKKK...",
    "..............KKKKDKKK..",
    "............KKKKKBBBKKK.",
    ".........KKKKKKDBBBBDKKK",
    ".......KKKKKKDDBBBBBDDKK",
    "......KKKKDDDSSBBBBDDKKK",
    ".....KKKDDBSSBBBBBDDKKK.",
    "....KKKDSSSBBBBBBDDDKK..",
    "...KKKDSBBBBBBBDDDDKKK..",
    "..KKKDSBBBBBDDDDDDKKK...",
    ".KKKDSBBBBDDDDDDKKKK....",
    "KKKDBBBBBDDDKKKKKKK.....",
    "KKDBBBBBDDKKKKKKK.......",
    "KKDBBBBDDKKKK...........",
    "KKDBBBDDDKK.............",
    "KKDDDDDDKKK.............",
    "KKDDDDDKKK..............",
    "KKKKKKKKK...............",
    ".KKKKKKK................"
  ] };

  const prongs = { x: 18, y: -2, rows: [
    "...............KKKKKKK..............",
    "..............KKKKKKKKK.............",
    ".............KKKAAAABKKK............",
    "............KKKAWCAAABKKK...........",
    "...........KKKAWWWCAAABKK...........",
    "..........KKKAWWWAACAAAKKK..........",
    ".........KKKAWWWBBAACABBKK..........",
    "........KKKAWWWABBAAABBKKK..........",
    ".......KKKAWWWAAAAAABBKKK...........",
    "......KKKBWWWAAAAAABBKKK............",
    ".....KKKBWWWAAAAAABBKKK......KKK....",
    "....KKKBWWWAAAAAABBKKK......KKKKK...",
    "...KKKBWWWAAAAAABBKKK......KKKBKKK..",
    "..KKKBWWWAAAAAABBKKK......KKKWWBKKK.",
    ".KKKBWWWAAAAAABBKKK......KKKWWWABKKK",
    "KKKBWWWAAAAAABBKKK......KKKWWWAAABKK",
    "KKBAWWAAAAAABBKKK......KKKWWWAAAABKK",
    "KKKBAAAAAAABBKKK......KKKWWBBAAAABKK",
    ".KKBAAAAAABBKKK......KKKWWWBBAAAABKK",
    ".KKKBAAAABBKKK......KKKWWWAAAAAABBKK",
    "..KKBAAABBKKK......KKKWWWAAAAAABBKKK",
    "..KKKBABBKKK......KKKWWWAAAAAABBKKK.",
    "...KKBBBKKK......KKKWWWAAAAAABBKKK..",
    "...KKKBKKK......KKKWWWAAAAAABBKKK...",
    "....KKKKK......KKKWWWAAAAAABBKKK....",
    ".....KKK......KKKWWWAAAAAABBKKK.....",
    ".............KKKWWWAAAAAABBKKK......",
    ".............KKBWWAAAAAABBKKK.......",
    ".............KKKBAAAAAABBKKK........",
    "..............KKBBAAAABBKKK.........",
    "..............KKKBAAABBKKK..........",
    "...............KKKBABBKKK...........",
    "................KKBBBKKK............",
    "................KKKBKKK.............",
    ".................KKKKK..............",
    "..................KKK..............."
  ] };

  const plug = { x: 8, y: 7, rows: [
    "..............KKKKKKK................",
    ".............KKKKKKKKK...............",
    "............KKKDDDDDKKK..............",
    "...........KKKDCCDBBDKKK.............",
    "..........KKKDDCCCBBBDKKK............",
    ".........KKKKKSBCCCBBBDKKK...........",
    "........KKKDKKKSSCCCBBBDKKK..........",
    ".......KKKDDSKKKSSCCCBBBDKKK.........",
    "......KKKDDSAAKKKSSCCSBBBDKKK........",
    ".....KKKDDSAAASKKKSSSSSBBBDKKK.......",
    "....KKKDDSAAASSSKKKSBSSSBBBDKKK......",
    "...KKKDDSAAASSSSSKKKBBSSSBBBDKKK.....",
    "...KKDDSAAADSSSSSSKKKBBSSSBBBDKKK....",
    "..KKKDSAAADDDSSSSBBKKKBBSSSBBBDKKK...",
    "..KKDSAAADDDDDSSBBBBKKKBBSSSBBBDKKK..",
    ".KKKSAAADDDDDDDBSSBBBKKKBBSSSBBBDKKK.",
    ".KKBSAASSDDDDDDSSSBBBBKKKBBSSSBBBDKKK",
    "KKKSSSSSSSDDDDSSSBDDBBBKKKBBSSSBBDDKK",
    "KKDSSSSSSSSDDSSSDDDDBBBBKKKBBSSSBDDKK",
    "KKDDSSSSSSSSSSSDDDDBSSBBBKKKBBSSSDDKK",
    "KKKDBSSSSSSBSSDDDDDSSSBBBBKKKBBSSSDKK",
    ".KKDBBBSSSBBBBDDDDSSSBBBBBBKKKBDSSDKK",
    ".KKDDBBBSBBBBBDDDSSSDDBBBBBBKKKDDDKKK",
    ".KKKDDBBBBBBBBBBSSSDDDDBBBBBBKKKDKKK.",
    "KKKSKDDDBBBBBBBBSSDDDDBBBBBBDDKKKKK..",
    "KKSSSKDDDBBBBBBBBBDDDBBBBBBDDDDKKK...",
    "KKSSSSKDDDBBBBBBBBBDBBBBBDDDDDKKK....",
    "KKSSSDDKDDDBBBBBBBBBBBBBDDDDDKKK.....",
    "KKKDDDDDKDDDBBBBBBBBBBBDDDDDKKK......",
    ".KKKDDDDDKDDDDBBBBBBBBDDDDDKKK.......",
    "..KKDDDDDDKDDDDBBBBDDDDDDDKKK........",
    "..KKKDDDDDDKDDDDDDDDDDDDDKKK.........",
    "...KKDDDDDDDKKDDDDDDDDDDKKK..........",
    "...KKKDDDDDKKKKKDDDDDKKKKK...........",
    "....KKKKDDKKKKKKKKKKKKKKK............",
    ".....KKKKKKK...KKKKKKK...............",
    ".......KKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const step = Math.round(3 * pulse(t, 4, 12, 18, 32));
    bend(wire, (j, y) => step * (49 - y) / 12, -Math.round(step * .5));
    paint(prongs, step, -step);
    paint(plug, step, -step);
    return canvas;
  };
})();
return powerplug_16bit;
},
function(){
const memorycard_16bit = (() => {
  // メモリーカード　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#20243c", B: "#3d5482", S: "#778bb2",
    A: "#abc2df", W: "#fffef9", J: "#9f4b17", T: "#e89519",
    G: "#ffbf23", Y: "#fff28a", a: "#203a6f"
  };

  const card = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKK........",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBSKKKK.......",
    "KKKaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBSKKKK......",
    "KKKaKTTTKTTTKKKKKTTTKTTTKTTTKKKKKaBSKKKK.....",
    "KKKaKYYTKYYTKKKKKYYTKYYTKYYTKKKKKaaBSKKKK....",
    "KKKaKYYTKYYTKTTTKYYTKYYTKYYTKTTTKaaaBSKKKK...",
    "KKKaKYYTKYYTKYYTKYYTKYYTKYYTKYYTKaaaaBSKKKK..",
    "KKKaKGGTKGGTKYYTKGGTKGGTKGGTKYYTKKKKKaBSKKKK.",
    "KKBaKGGTKGGTKYYTKGGTKGGTKGGTKYYTKTTTKaaBSKKKK",
    "KKBaKGGTKGGTKGGTKGGTKGGTKGGTKGGTKYYTKaaaBSKKK",
    "KKBaKGGTKGGTKGGTKGGTKGGTKGGTKGGTKYYTKaaaaBKKK",
    "KKBaKGGTKGGTKGGTKGGTKGGTKGGTKGGTKYYTKKKaaBKKK",
    "KKBaKGGTKGGTKGGTKGGTKGGTKGGTKGGTKGGTKKKaaBKKK",
    "KKBaKGGTKGGTKGGTKGGTKGGTKGGTKGGTKGGTKKKaaBKKK",
    "KKBBKTTTKTTTKTTTKTTTKTTTKTTTKTTTKTTTKKKaaBKKK",
    "KKKKKJJJKJJJKJJJKJJJKJJJKJJJKJJJKJJJKKKaaBKKK",
    "KKKKKJJJKJJJKJJJKJJJKJJJKJJJKJJJKJJJKKKaaBKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaBKKK",
    "KKKKKKKaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaBKKK",
    "KKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK",
    "KKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK",
    "KKKKKKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK",
    "KKKKKKKaaaaDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaBKKK",
    "KKKKKKKaaaDSSSSSSSSSSSSSSSSSSSSSSSSSDaaaaBKKK",
    "KKKKKKKaaKBDDDDDDDDDDDDDDDDDDDDDDDDBDKaaaBKKK",
    "KKKKKKKaaKDDDDDDDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKKKKKKaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKKKKKKaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKKKKKKaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBBBBBaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDDDDDDDDDDBBBBBBBBBBBBDDDKaaaBKKK",
    "KKBaaaaaaKDDDDDDDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKDDDBBBBBBBBBBBBBBBBBBBBBDDDKaaaBKKK",
    "KKBaaaaaaKDDDDDDDDDDDDDDDDDDDDDDDDDDDKaaaBKKK",
    "KKBaaaaaaKBDDDDDDDDDDDDDDDDDDDDDDDDBDKaaaBKKK",
    "KKBaaaaaaKDBBBBBBBBBBBBBBBBBBBBBBBBDDKaaaBKKK",
    "KKBaaaaaaaKDDDDDDDDDDDDDDDDDDDDDDDDDKaaaaBKKK",
    "KKBaaaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaBKKK",
    "KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK",
    "KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK",
    "KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK",
    "KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const lock = { x: -2, y: 16, rows: [
    "..KKK..",
    ".KBSBK.",
    "KBWWWBK",
    "KAAAAAK",
    "KBSSSBK",
    "KBBSBBK",
    ".KBBBK.",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(card);
    paint(lock, 0, Math.round(6 * pulse(t, 3, 8, 36, 42)));
    for (let i = 0; i < 8; i++) {
      const y = 1 + t - 2 * i - 7;
      const start = i === 7 ? 8 : i % 4 === 2 ? 5 : 3;
      for (let j = start; j <= 16; j++) {
        const d = Math.abs(j - y);
        if (d < 4) span(3 + i * 4, j, 3, d < 2 ? "W" : "Y");
      }
    }
    return canvas;
  };
})();
return memorycard_16bit;
},
function(){
const compactdisc_16bit = (() => {
  // 光ディスク　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#8892bb", A: "#aeb9dd",
    C: "#dadff7", W: "#fffef9", F: "#fff6b3", Z: "#b5e5ff95",
    z: "#91eed9", d: "#c1c7ff", n: "#bdedff", i: "#aca2ef"
  };

  const disc = { x: -2, y: -2, rows: [
    ".......................KKKKKKKKK.......................",
    "...................KKKKKKKKKKKKKKKKK...................",
    "................KKKKKKKKAAAAAAAKKKKKKKK................",
    "..............KKKKKKAAAACCCCCCCAAAAKKKKKK..............",
    "............KKKKKAAACCCCCCCCCCCCCCCAAAKKKKK............",
    "...........KKKKAAACCCCCCCCCCCCCCCCCCCAAAKKKK...........",
    "..........KKKSAACCCCCCCCCCCCCCCCCCCCCCCAASKKK..........",
    ".........KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK.........",
    "........KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK........",
    ".......KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK.......",
    "......KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK......",
    ".....KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK.....",
    "....KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKKK....",
    "....KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK....",
    "...KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK...",
    "...KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK...",
    "..KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK..",
    "..KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK..",
    ".KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKKK.",
    ".KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK.",
    ".KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK.",
    ".KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK.",
    "KKKSACCCCCCCCCCCCCCCCCCCCCKKKCCCCCCCCCCCCCCCCCCCCCASKKK",
    "KKSACCCCCCCCCCCCCCCCCCCCKKKKKKKCCCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCCKKKK.KKKKCCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCCKK.....KKCCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCKKK.....KKKCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCKK.......KKCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCKKK.....KKKCCCCCCCCCCCCCCCCCCASKK",
    "KKSACCCCCCCCCCCCCCCCCCCKK.....KKCCCCCCCCCCCCCCCCCCCASKK",
    "KKBSACCCCCCCCCCCCCCCCCCKKKK.KKKKCCCCCCCCCCCCCCCCCCASBKK",
    "KKKSACCCCCCCCCCCCCCCCCCCKKKKKKKCCCCCCCCCCCCCCCCCCCASKKK",
    ".KKSACCCCCCCCCCCCCCCCCCCCCKKKCCCCCCCCCCCCCCCCCCCCCASKK.",
    ".KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKK.",
    ".KKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK.",
    ".KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASKKK.",
    "..KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK..",
    "..KKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK..",
    "..KKKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKKK..",
    "...KKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKK...",
    "...KKKBSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASBKKK...",
    "....KKKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKKK....",
    ".....KKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKK.....",
    ".....KKKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKKK.....",
    "......KKKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKKK......",
    ".......KKKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKKK.......",
    "........KKKBBSAACCCCCCCCCCCCCCCCCCCCCCCAASBBKKK........",
    ".........KKKBBBAAACCCCCCCCCCCCCCCCCCCAAABBBKKK.........",
    "..........KKKKBBBAAACCCCCCCCCCCCCCCAAABBBKKKK..........",
    "...........KKKKBBBBBAAAACCCCCCCAAAABBBBBKKKK...........",
    ".............KKKKBBBBBBBAAAAAAABBBBBBBKKKK.............",
    "..............KKKKKKBBBBBBBBBBBBBBBKKKKKK..............",
    "................KKKKKKKKBBBBBBBKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    ".......................KKKKKKKKK......................."
  ] };

  const hub = { x: 15, y: 15, rows: [
    "........BBBBB........",
    "......BBCCCCCBB......",
    "....BBWCCWWWCCCBB....",
    "...BCWAWWWWWAAACCB...",
    "..BCWAZWWWSSZZZACCB..",
    "..BWAZZSSKKKSSZZACB..",
    ".BCAZZSKK...KKSZZACB.",
    ".BCAZSKK.....KKSZACB.",
    "BCCAZSK.......KSZACCB",
    "BCAZSK.........KSZACB",
    "BCAZSK.........KSZACB",
    "BCAZSK.........KSZACB",
    "BCCAZSK.......KSZACCB",
    ".BCAZSKK.....KKSZCCB.",
    ".BCAZZSKK...KKSZCACB.",
    "..BCAZZSSKKKSSZZCCB..",
    "..BCCAZZZSSSZZZCCCB..",
    "...BCCAAAZZZAAACCB...",
    "....BBCCCAAACCCBB....",
    "......BBCCCCCBB......",
    "........BBBBB........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const turn = t * Math.PI / 36;
    disc.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = disc.x + i, y = disc.y + j;
        const dx = x - 25, dy = y - 25;
        const r = Math.hypot(dx, dy);
        if (r < 7) continue;
        let c = row[i];
        if (r < 23.5 && r > 9) {
          const a = Math.atan2(dy, dx) - turn;
          const sector = Math.abs(Math.sin(a + .56));
          const sheen = Math.cos(a * 2 + 2.15);
          c = sector < .085 ? "W" : sector < .23 ? "n" :
            sector < .39 ? "d" : sheen < -.8 ? "i" :
            sheen > .87 ? "z" : sheen < -.22 ? "A" : "C";
          if (Math.abs(Math.cos(a - .32)) < .16) c = "F";
          if (r >= 22) c = c === "W" ? "W" : "S";
        }
        dot(x, y, c);
      }
    });
    paint(hub);
    return canvas;
  };
})();
return compactdisc_16bit;
},
function(){
const solarpanel_16bit = (() => {
  // 太陽光パネル　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#4768b1", A: "#8eb1e1",
    C: "#dbf1ff", W: "#fffef9", a: "#192349", b: "#1b4daa",
    c: "#225dcc", d: "#48d4fc", n: "#9afaff", g: "#1b357c"
  };

  const panel = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCKK......",
    "......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCKK......",
    ".....KKKCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK.....",
    ".....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.....",
    ".....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.....",
    ".....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK.....",
    ".....KKWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK.....",
    "....KKKWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK....",
    "....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK....",
    "....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK....",
    "....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK....",
    "....KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK....",
    "...KKKWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK...",
    "...KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK...",
    "...KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK...",
    "...KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK...",
    "...KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK...",
    "...KKWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK...",
    "..KKKWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK..",
    "..KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK..",
    "..KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK..",
    "..KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK..",
    "..KKWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKK..",
    ".KKKWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK.",
    ".KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.",
    ".KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.",
    ".KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.",
    ".KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK.",
    "KKKWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCKKK",
    "KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK",
    "KKCWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSCCKK",
    "KKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBBSCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const cells = { x: 2, y: 2, rows: [
    ".....AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.....",
    ".....AbbbbbbbAbbbbbbAbbbbbbbAbbbbbbAbbbbbbb.....",
    ".....AccSccccAccScccAccgSgggAggSgggAgggSggg.....",
    ".....AccSccccAccScccAcggSgggAggSgggAgggSggg.....",
    ".....AccSccccAccScccAgggSgggAggSgggAgggSggg.....",
    "....AcccScccAcccScccAgggSgggAgggSgggAgggSggg....",
    "....AaaaaaaaAaaaaaaaAaaaaaaaAaaaaaaaAaaaaaaa....",
    "....AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA....",
    "....AbbbbbbbAbbbbbbbAbbbbbbbAbbbbbbbAbbbbbbb....",
    "....AcccScccAcccScggAgggSgggAgggSgggAgggSggg....",
    "...AcccScccAcccScgggAgggSgggAgggSggggAggSgggg...",
    "...AcccScccAcccSggggAgggSgggAgggSggggAggSgggg...",
    "...AcccScccAcccSggggAgggSgggAgggSggggAggSgggg...",
    "...AaaaaaaaAaaaaaaaaAaaaaaaaAaaaaaaaaAaaaaaaa...",
    "...AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA...",
    "..AbbbbbbbbAbbbbbbbbAbbbbbbbAbbbbbbbbAbbbbbbbb..",
    "..AcccSccccAgggSggggAgggSgggAgggSSgggAgggSgggg..",
    "..AcccSccccAgggSggggAgggSgggAgggSSgggAgggSgggg..",
    "..AcccSccccAgggSggggAgggSgggAgggSSgggAgggSgggg..",
    "..AcccScccgAgggSggggAgggSgggAgggSSgggAgggSgggg..",
    ".AaaaaaaaaAaaaaaaaaAaaaaaaaaaAaaaaaaaaAaaaaaaaa.",
    ".AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.",
    ".AbbbbbbbbAbbbbbbbbAbbbbbbbbbAbbbbbbbbAbbbbbbbb.",
    ".AcccScgggAgggSSgggAggggSggggAgggSggggAgggSgggg.",
    ".AcccSggggAgggSSgggAggggSggggAgggSggggAgggSgggg.",
    "AcccSSggggAgggSggggAggggSggggAgggSggggAggggSgggg",
    "AcccSSggggAgggSggggAggggSggggAgggSggggAggggSgggg",
    "AaaaaaaaaaAaaaaaaaaAaaaaaaaaaAaaaaaaaaAaaaaaaaaa"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(panel);
    const front = 2 * t - 16;
    cells.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = cells.x + i, y = cells.y + j;
        const d = x + Math.round(y / 2) - front;
        let c = row[i];
        if (c === ".") continue;
        if (Math.abs(d) < 5 || d === 8) {
          c = (c === "A" || c === "S") ? "W" : Math.abs(d) < 2 ? "n" : "d";
        } else if (d < -4 && d > -14 && c === "g") {
          c = "c";
        }
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return solarpanel_16bit;
}
]);
