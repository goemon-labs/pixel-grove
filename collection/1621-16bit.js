window.pixelBatch("1621-16bit",[
function(){
const escalator_16bit = (() => {
  // エスカレーター　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", T: "#f6a454",
    G: "#ffbf24", Q: "#104a64", Z: "#008c9a", X: "#1adac3",
    n: "#a6f2ff"
  };

  const structure = { x: -26, y: -24, rows: [
    ".................................KKKKKKKKKKKKKKK...",
    "................................KKKKKKKKKKKKKKKKK..",
    "...............................KKKKKKKKKKKKKKKKKKK.",
    "..............................KKKKKKKKKKKKKKKKKDKKK",
    ".............................KKKKSKZZZZZZZZZZZZDDKK",
    "............................KKKKSKZZZnnnnnnnnnnDDKK",
    "...........................KKKKSKZZZnnnnnnnnnnnQDKK",
    "..........................KKKKSKZZZnnnnnnnnnnnnQDKK",
    ".........................KKKKSKZZZnnnZZZZZZZZZZQDKK",
    "........................KKKKSKZZZnnnZZZZZZZZZZZQDKK",
    ".......................KKKKSKZZZnnnZBBBBBBBBBBZQDKK",
    "......................KKKKSKZZZnnnZBBSSSSSSSSSSSSKK",
    ".....................KKKKSKZZZnnnZBBBSSSSSSSSSSSSKK",
    "....................KKKKSKZZZnnnZBBBBSSSSSSSSSSSSKK",
    "...................KKKKSKZZZnnnZBBBBBBBBBBBBBBBBDKK",
    "..................KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBKK",
    ".................KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBBKK",
    "................KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBBBKK",
    "...............KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBBBBKK",
    "..............KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBBBBBKK",
    ".............KKKKSKZZZnnnZBBBBBBBBBBBBBBBBBBBBBBBKK",
    "............KKKKSKZZZnnnZBBBBBBBBBBBBBBBKKKKKKKKKKK",
    ".....KKKKKKKKKKSKZZZnnnZBBBBBBBBBBBBBBBKKKKKKKKKKK.",
    "....KKKKKKKKKKSKZZZnnnZBBBBBBBBBBBBBBBKKK..........",
    "....KKKKKKKKKSKZZZnnnZBBBBBBBBBBBBBBBKKK...........",
    "...KKKKKKKKKKKZZZnnnZBBBBBBBBBBBBBBBKKK............",
    "..KKKDDQQQQQQZZZnnnZBBBBBBBBBBBBBBBKKK.............",
    ".KKKDDQQQQQZZZZnnnZBBBBBBBBBBBBBBBKKK..............",
    "KKKDDQQZZZZZZZnnnZBBBBBBBBBBBBBBBKKK...............",
    "KKDDZZZZZZnnnnnnZBBBBBBBBBBBBBBBKKK................",
    "KKDQZnnnnnnnnnnZBBBBBBBBBBBBBBBKKK.................",
    "KKDQZnnnnnnnnnZBBBBBBBBBBBBBBBKKK..................",
    "KKDQZnnnnnZZZZBBBBBBBBBBBBBBBKKK...................",
    "KKDQZZZZZZZZZBBBBBBBBBBBBBBBKKK....................",
    "KKDQZZZZZZZZBBBBBBBBBBBBBBBKKK.....................",
    "KKDQZBBBBBBBBBBBBBBBBBBBBBKKK......................",
    "KKDQZBSSSSSSSSBBBBBBBBBBBKKK.......................",
    "KKDQBBSSSSSSSSBBBBBBBBBBKKK........................",
    "KKDQBBSSSSSSSSBBBBBBBBBKKK.........................",
    "KKDQBBBBBBBBBBBBBBBBBBKKK..........................",
    "KKDQBBBBBBBBBBBBBBBBBKKK...........................",
    "KKDBBBBBBBBBBBBBBBBBKKK............................",
    "KKDBBBBBBBBBBBBBBBBKKK.............................",
    "KKDBBBBBBBBBBBBBBBKKK..............................",
    "KKBBBBBBBBBBBBBBBKKK...............................",
    "KKBBBBBBBBBBBBBBKKK................................",
    "KKKKKKKKKKKKKKKKKK.................................",
    ".KKKKKKKKKKKKKKKK.................................."
  ] };

  const rail = { x: -25, y: -11, rows: [
    "......................................KKKKKKKKKKKKK.",
    ".....................................KKKKKKKKKKKKKKK",
    "....................................KKKAWWWWWWWWSSKK",
    "...................................KKKAAWWWWWWWWSSKK",
    "..................................KKKAAASSSSSSSSSSKK",
    ".................................KKKAAASSSGGGGGSSSKK",
    "................................KKKAAASSSSGGGGGSSSKK",
    "...............................KKKAAASDDDDDDDDDDDDKK",
    "..............................KKKAAASDDDDDDDDDDDDDKK",
    ".............................KKKAAASDDDDDDDDDDDDDDKK",
    "............................KKKAAASDDDKKKKKKKKKKKKKK",
    "...........................KKKAAASDDDKKKKKKKKKKKKKK.",
    "..........................KKKAAASDDDKKK.............",
    ".........................KKKAAASDDDKKK..............",
    "........................KKKAAASDDDKKK...............",
    ".......................KKKAAASDDDKKK................",
    "......................KKKAAASDDDKKK.................",
    ".....................KKKAAASDDDKKK..................",
    "....................KKKAAASDDDKKK...................",
    "...................KKKAAASDDDKKK....................",
    "..................KKKAAASDDDKKK.....................",
    ".................KKKAAASDDDKKK......................",
    "................KKKAAASDDDKKK.......................",
    "...............KKKAAASDDDKKK........................",
    ".KKKKKKKKKKKKKKKKAAASDDDKKK.........................",
    "KKKKKKKKKKKKKKKKAAASDDDKKK..........................",
    "KKDCCCCCCCCCCCCCAASDDDKKK...........................",
    "KKDSSSSSSSSSSSSSSSDDDKKK............................",
    "KKSSSSSSSSSSSSSSSDDDKKK.............................",
    "KKSSSSTTTTTTSSSSDDDKKK..............................",
    "KKDDDDTTTTTTDDDDDDKKK...............................",
    "KKDDDDDDDDDDDDDDDKKK................................",
    "KKDDDDDDDDDDDDDDKKK.................................",
    "KKKKKKKKKKKKKKKKKK..................................",
    ".KKKKKKKKKKKKKKKK..................................."
  ] };

  const handle = { x: -16, y: -19, rows: [
    ".............................KKKKKKKKKKKK...",
    "............................KSSSSSSSSSSKKK..",
    "...........................KBKKKKKKKKKKKKKK.",
    "..........................KBKKKKKKKKKKKKKKK.",
    ".........................KBKKKKXXXXXXXQKKKKK",
    "........................KBKKKKCXXXXXXXXKKKKK",
    ".......................KBKKKKCXXXXXXXXXQKKKK",
    "......................KBKKKKCXXXXXXXXXXXQKK.",
    ".....................KBKKKKCXXXXQQQQQQQQQK..",
    "....................KBKKKKCXXXXQQQQQQQQQQK..",
    "...................KBKKKKCXXXXQQQQQQQQQQQK..",
    "..................KBKKKKCXXXXQKKKKKKKKKKK...",
    ".................KBKKKKCXXXXQK..............",
    "................KBKKKKCXXXXQK...............",
    "...............KBKKKKCXXXXQK................",
    "..............KBKKKKCXXXXQK.................",
    ".............KBKKKKCXXXXQK..................",
    "............KBKKKKCXXXXKK...................",
    "...........KBKKKKCXXXXK.....................",
    "..........KBKKKKCXXXQK......................",
    ".........KBKKKKCXXXQK.......................",
    "........KBKKKKCXXXQK........................",
    ".......KBKKKKCXXXQK.........................",
    "..KKKKKBKKKKCXXXQK..........................",
    ".KKSSSSKKKKXXXXQK...........................",
    "KDDDKKKKKKXXXXQK............................",
    "KKDDKKKKKXXXXQK.............................",
    "KKDDQQKQQXXXQK..............................",
    "KKDDQQQQQXXKK...............................",
    "KKDDKQQQQXK.................................",
    "KKDDKQQQQK..................................",
    "KKKDKKQQK...................................",
    "KKKKKKQK....................................",
    "KDKKKKK.....................................",
    ".KKKKKK.....................................",
    "....KK......................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 36, 1, 1);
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
    const t = frame % 36;
    paint(structure, 0, -4);
    const advance = Math.floor(t / 3) % 4;
    for (let step = -1; step <= 7; step++) {
      const x = -18 + step * 4 + advance;
      const y = Math.max(-19, Math.min(7, -x - 10));
      for (let j = 0; j < 11; j++) span(x, y + j, 6, j === 0 ? "G" : j === 1 ? "W" : j < 5 ? "S" : "B");
      stroke(x + 5, y, x + 5, y + 7, 1, "D");
    }
    paint(handle, 0, 3);
    const x = -9 + Math.floor(t * 23 / 36);
    stroke(x, -x - 1, x + 2, -x - 3, 1, "A");
    paint(rail);
    return canvas;
  };
})();
return escalator_16bit;
},
function(){
const crosswalk_16bit = (() => {
  // 横断歩道　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#42475f", S: "#7586ac",
    A: "#abc7ea", C: "#d3e4f6", W: "#ffffff", d: "#4dcfff"
  };

  const paving = { x: -27, y: -16, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK.......",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    "......KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK......",
    "......KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK......",
    "......KKBBBBBBBBBBBBBBBBBBBBBBSSSBBBBBSSSBBBBBBKK......",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    "....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    "....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    "...KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    "...KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    ".KKBBBBBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.",
    "KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBSSSSSSSSSSSSSSSSAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const band0 = { x: -18, y: -8, rows: [
    ".....WWWC",
    ".....CCCC",
    "....CCCC.",
    "....CCCC.",
    "....CCCC.",
    "...CCCCC.",
    "...CCCC..",
    "...CCCC..",
    "..CCCCC..",
    "..CCCCS..",
    ".CCCCC...",
    ".CCCCC...",
    ".CCCCC...",
    "CCCCCS...",
    "CCCCC....",
    "SSSSS...."
  ] };

  const band1 = { x: -10, y: -8, rows: [
    "...WWWC",
    "...CCCC",
    "...CCCC",
    "..CCCCC",
    "..CCCC.",
    "..CCCC.",
    "..CCCC.",
    "..CCCC.",
    ".CCCCC.",
    ".CCCCC.",
    ".CCCCC.",
    ".CCCCS.",
    "CCCCC..",
    "CCCCC..",
    "CCCCC..",
    "SSSSS.."
  ] };

  const band2 = { x: -2, y: -8, rows: [
    ".WWWC",
    ".CCCC",
    ".CCCC",
    ".CCCC",
    ".CCCC",
    ".CCCC",
    ".CCCC",
    ".CCCC",
    "CCCCC",
    "CCCCC",
    "CCCCC",
    "CCCCC",
    "CCCCC",
    "CCCCC",
    "CCCCC",
    "SSSSS"
  ] };

  const band3 = { x: 5, y: -8, rows: [
    "WWWC..",
    "CCCC..",
    "CCCC..",
    "CCCC..",
    "CCCCC.",
    "CCCCC.",
    "CCCCC.",
    "SCCCC.",
    ".CCCC.",
    ".CCCC.",
    ".CCCC.",
    ".CCCCC",
    ".CCCCC",
    ".CCCCC",
    ".CCCCC",
    ".SSSSS"
  ] };

  const band4 = { x: 11, y: -8, rows: [
    "WWWC....",
    "CCCC....",
    "CCCCC...",
    ".CCCC...",
    ".CCCC...",
    ".CCCC...",
    ".CCCCC..",
    ".SCCCC..",
    "..CCCC..",
    "..CCCCC.",
    "..CCCCC.",
    "..CCCCC.",
    "..SCCCC.",
    "...CCCCC",
    "...CCCCC",
    "...SSSSS"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(paving);
    [band0, band1, band2, band3, band4].forEach((band, i) => {
      paint(band);
      const front = t - i * 3;
      if (front < 3 || front > 23) return;
      band.rows.forEach((row, j) => {
        if (Math.abs(front - 18 + j) > 3) return;
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          dot(k + band.x, j + band.y, row[k] === "S" ? "d" : "W");
        }
      });
    });
    return canvas;
  };
})();
return crosswalk_16bit;
},
function(){
const parkingmeter_16bit = (() => {
  // パーキングメーター　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", N: "#167341", U: "#43b746",
    L: "#b1ed58", Q: "#104967", n: "#bdffff"
  };

  const meter = { x: -18, y: -26, rows: [
    "...............KKKKKKK...............",
    "..........KKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKSSSSSKKKKKKKK........",
    ".......KKKKWWWWWWAAASSSSSKKKKK.......",
    "......KKKBSAAAAAAAAAAAAASSSBKKK......",
    ".....KKKSADDDDDDDDDDDDDDDDDSSKKK.....",
    "....KKKSADDQQQQQQQQQQQQQQQDDSSKKK....",
    "...KKKSADDQQnnNNNNRRRRRnnQQDDSSKKK...",
    "..KKKSADDQQnNNNNNNDRRRRRRnQQDDSSKKK..",
    ".KKKBADDQQNNNDNNNNDRRRDRRRRQQDDSBKKK.",
    ".KKBSDDQQNNNNNDNNWDWRRDRRRRRQQDDSBKK.",
    ".KKBSDQQNNNNNNWDWWWWWDWRRRDRRQQDSBKK.",
    "KKKSCDQnNNDNNWWWWWWWWWWWDDRRRnQDSSKKK",
    "KKBSCDQNNNNDDWWWWWWWWWWDWRRRRRQDSSBKK",
    "KKBSCDQNNNNWWWWWWWWWWWWWWWRRRRQDSSBKK",
    "KKBSCDDNDDNWWWWWWWWWWWWWWDDDDRDDSSBKK",
    "KKBSSADNNNDDWWWWWWWWWWWWWWWRRRDSSSBKK",
    "KKBBSAANNNQQQQQQQQQQQQQQQQQRRRSSSBBKK",
    "KKKBSSAQQQQQQQQQQQQQQQQQQQQQQQSSSBKKK",
    ".KKBBSSQQQQQQQQQQQQQQQQQQQQQQQSSBBKK.",
    ".KKBBSSQQQQQQQQQQQQQQQQQQQQQQQSSBBKK.",
    ".KKKBBSSAWWWWWWWWWWWWWWWWWAASSSBBKKK.",
    "..KKKBBSAWAWWWWWWWWWWWWWAAAASSBBKKK..",
    "...KKKBSAWDDDDDDDDDDDDWADDDASSBKKK...",
    "....KKDSAWDBKKKKKKKKBDADDDDDSSDKK....",
    "....KKDSAWDBKKKKKKKKBDDDDDDDDSDKK....",
    "....KKDSAWDBBBBBBBBBBDDDDDDDDSDKK....",
    "....KKDSAWDBWWWWWWWWBDDDDDDDDSDKK....",
    "....KKDSAWDDDDDDDDDDDDADDDDDSSDKK....",
    "....KKDSSAAAAAAAAAAAAAAADDDSSSDKK....",
    "....KKKDSSSSSSSSSSSSSSSSSSSSSDKKK....",
    ".....KKKDSSSSSSSSSSSSSSSSSSSDKKK.....",
    "......KKKDSSSSSSSSSSSSSSSSSDKKK......",
    ".......KKKDDDDDDDDDDDDDDDDDKKK.......",
    "........KKKKDAAAAAAAAAAADKKKK........",
    ".........KKKDDBBBBBBBBBDDKKK.........",
    "..........KKKDDDDDDDDDDDKKK..........",
    "...........KKKDSAAASSBDKKK...........",
    "............KKDSAAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDSWAASSBDKK............",
    "............KKDBAAASBBDKK............",
    "............KKKDAAABBDKKK............",
    ".............KKKDDDDDKKK.............",
    "..............KKKKKKKKK..............",
    "...............KKKKKKK..............."
  ] };

  const hub = { x: -2, y: -11, rows: [
    "..D..",
    ".AAD.",
    "DAADD",
    ".DDD.",
    "..D.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const elapsed = pulse(t, 3, 24, 29, 48);
    const a = Math.PI * (1.21 + .62 * elapsed);
    const x = Math.round(8 * Math.cos(a)), y = -9 + Math.round(8 * Math.sin(a));
    paint(meter);
    stroke(0, -9, x, y, 3, "M");
    stroke(0, -9, x, y, 1, "R");
    paint(hub);
    disk(7, 0, 2, elapsed > .6 ? "R" : "U");
    span(6, -1, 2, elapsed > .6 ? "P" : "L");
    return canvas;
  };
})();
return parkingmeter_16bit;
},
function(){
const waterfountain_16bit = (() => {
  // 水飲み場　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Q: "#104967",
    Z: "#098d9d", X: "#2dd1c5", z: "#9dffeb", c: "#198be8",
    d: "#55cdff", n: "#bdffff"
  };

  const basin = { x: -23, y: -13, rows: [
    "................KKKKKKKKKKKKKK.................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKWWWWWWWWWCCCKKKKKKKKKKKK......",
    "....KKKKKKKWWWWWWWWWWWWWWWWWWWWWCCCCKKKKKKK....",
    "..KKKKKCWWWWWWWWWWBBBSSSSSSSSSWWWWWCCCCCKKKKK..",
    ".KKKKCWWWWWBBBBSSSSSSSSSSSSSSSSSSSSSWCCCCCKKKK.",
    ".KKCWWWWBBBBSSSSSSSSSAAAAAAAAASSSSSSSSSCCCCCKK.",
    "KKKWWWWBBBBSSSSAAAAAAAAAADDDDDAAAAAASSSSCCCCKKK",
    "KKCWWWBBBBSSSAAAAAAAAAADDDCDDCDDAAAAAASSSCCCCKK",
    "KKDWWWWBBBBSAAAAAAAAAADDSSCSSCSDDAAAAAASCCCCDKK",
    "KKDCWWWWBBBBSAAAAAAAAAADDDCDDCDDAAAAAASCCCCCDKK",
    "KKKDDCWWWWWWWWBAAAAAAAAAADDDDDAAAAAAWCCCCCDDKKK",
    ".KKBDDDCWWWWWWWWWWBBBAAAAAAAAAWWWWWCCCCCDDDKKK.",
    ".KKBBADDDDDWWWWWWWWWWWWWWWWWWWWWCCCCDDDDDBBKK..",
    ".KKBBBACDDDDDDDDDWWWWWWWWWCCCDDDDDDDDDDBBBBKK..",
    ".KKKBBACCCCADDDDDDDDDDDDDDDDDDDDDDDAAABBBBKKK..",
    "..KKKBBACCCCCAAAAADDDDDDDDDDDAAAAAAAAABBBKKK...",
    "...KKKBBBACCCCCAAAAAAAAAAAAAAAAAAAAABBBBKKK....",
    "....KKKKBBBBCCCAAAAAAAAAAAAAAAAAABBBBBBKKK.....",
    ".....KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK......",
    ".......KKKKKDBBBBBBBBBBBBBBBBBBBBBDKKKKK.......",
    ".........KKKDQQQQQQQQQQQQQQQQQQBBBDKKK.........",
    "..........KKDQZZZZZZZZZZZZZZZZQBBBDKK..........",
    "..........KKDQZZZZZZZZZZZZZZZZQBBBDKK..........",
    "..........KKDQZZzXXXZZZZZZZZZZQBBBDKK..........",
    "..........KKDQZZzXXXZZZZZZZZZZQBBBDKK..........",
    "..........KKDQZZzXXXZZZZZZZZZZQBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    "..........KKDSZZzXXXZZZZZZZZZZSBBBDKK..........",
    ".........KKKDBBBBBBBBBBBBBBBBBBBBBDKKK.........",
    ".........KKDAAAAAAAAAAAAAAAAAAAAAAADKK.........",
    ".........KKDBSSSSSSSSSSSSSSSSSSSSBBDKK.........",
    ".........KKDDBBBBBBBBBBBBBBBBBBBBBDDKK.........",
    ".........KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const nozzle = { x: -21, y: -19, rows: [
    ".............K....",
    ".....KKKKKKKKBK...",
    "....KDZXXZDBQQBK..",
    "...KDZZXXBCWQQQBK.",
    "...KDBZZCWWCCQQQK.",
    "...KDDBCCCCCCCQQQK",
    "...KSDDDCCCCCCCQQK",
    "..KBAAAAACCCCBBKK.",
    "..KBAAAAABCBBBK...",
    "..KBAAAAAABBKK....",
    "..KBAAAAAABBK.....",
    "..KBAAAAAASBK.....",
    "..KBSAAAASSBK.....",
    ".KDDBSSSSSBDDK....",
    "KDDDDBBBBBDDDDK...",
    ".KDDDDDDDDDDDK....",
    "..KDDDDDDDDDK.....",
    "...KKDDDDDKK......",
    ".....KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 28, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 58;
    const flow = pulse(t, 3, 16, 28, 45);
    paint(basin);
    if (flow > 0) {
      for (let layer = 0; layer < 2; layer++) {
        for (let i = 0; i <= 30; i++) {
          const u = i / 30;
          const x = Math.round(-8 + u * (6 + flow * 11));
          const y = Math.round(-15 + 11 * u - 4 * u * (1 - u) * (3 + flow * 9));
          if (layer === 0) disk(x, y, 1, "c");
          else span(x - 1, y, 2, (i + 30 - t % 30) % 8 < 3 ? "W" : "n");
          if (i === 30) {
            span(x - 3, y, 7, "d");
            span(x - 1, y - 1, 3, "W");
          }
        }
      }
    }
    paint(nozzle);
    return canvas;
  };
})();
return waterfountain_16bit;
},
function(){
const wellpump_16bit = (() => {
  // 手押しポンプ　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76",
    I: "#ffe1ab", F: "#fffbd0", V: "#103b37", N: "#087154",
    U: "#17b575", L: "#b1ed58", X: "#88ef9c", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const pump = { x: -13, y: -23, rows: [
    ".........KKKKKKKK......................",
    "........KKKKKKKKKK.....................",
    ".......KKKDBBBBDKKK....................",
    ".......KKDAAAAAADKK....................",
    "......KKKVVVVVVVVKKK...................",
    ".....KKKUXXUUUUUVVKKK..................",
    ".....KKVUXXUUUUUVVVKK..................",
    ".....KKVVVVVVVVVVVVKK..................",
    ".....KKKVVVVVVVVVVKKKK.................",
    "....KKKKVVVVVVVVVVVKKKK................",
    "...KKKDVVVVVVVVVVVVVDKKK...............",
    "...KKDUUUUUUUUUUUUUUUDKK...............",
    "...KKDDVVVVVVVVVVVVVDDKK...............",
    "...KKKDDDDDDDDDDDDDDDKKK...............",
    "....KKKVNXUUNNNNNNVVKKK..KKKKKKKKK.....",
    ".....KKVNXUUNNNNNNVVKK..KKKKKKKKKKK....",
    ".....KKVNXUUNNNNNNVVKKKKKKVNNNVVVKKK...",
    ".....KKVNXUUNNNNNNVVKKKKKUUUXXNNNVKKK..",
    ".....KKVNXUUNNNNNNVVKKUUUUUUNNXXNNVKKK.",
    ".....KKVNXUUNNNVNNNNUUUUUUNNNNUUNNNVKK.",
    ".....KKVNXUUNNNNVNNNUUUNNNNNNNUUNNNVKK.",
    ".....KKVNXUUNNNNVNNNNNNNNNNNVNUUNNNVKK.",
    ".....KKVNXUUNNNNNVNNNNNNNVVVVVUUNNNVKK.",
    ".....KKVNXUUNNNNNVNNNVVVVVKKVVUUNNNVKK.",
    ".....KKVNXUUNNNNNNVVVVVVKKKKDVVVVVVDKKK",
    ".....KKVNXUUNNNNNNVVKKKKKKKDUUUUUUUUDKK",
    "....KKKVNXUUNNNNNNVVKKKKKKKDDVVVVVVDDKK",
    "...KKKDVVVVVVVVVVVVVDKKK.KKKDDDDDDDDKKK",
    "...KKDULLLUUUUUUUUUUUDKK..KKKKKKKKKKKK.",
    "...KKDDVVVVVVVVVVVVVDDKK...KKKKKKKKKK..",
    "...KKKDDDDDDVVVDDDDDDKKK...............",
    "....KKKVNXUVVVVVNNVVKKK................",
    ".....KKVNXVVVVVVVNVVKK.................",
    ".....KKVNXUVVVVVNNVVKK.................",
    ".....KKVNXUUVVVNNNVVKK.................",
    "....KKKVNXUUNNNNNNVVKKK................",
    "....KKDVVXUUNNNNNVVVDKK................",
    "....KKDNVXUUNNNNVVVVDKK................",
    "...KKKDNNUUUNNNVVVNVDKKK...............",
    "..KKKKDVNNVVVVVVVNVVDKKKK..............",
    ".KKKVVDDVVVVVVVVVVVDDVVKKK.............",
    "KKKVUUUDDDDDDDDDDDDDUUUVKKK............",
    "KKDVNNNNNNNNNNNNNNNNNNVVDKK............",
    "KKKDVVVVVVVVVVVVVVVVVVVDKKK............",
    ".KKKDDDDDDDDDDDDDDDDDDDKKK.............",
    "..KKKKKKKKKKKKKKKKKKKKKKK..............",
    "...KKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const lever = { x: -26, y: -25, rows: [
    "........................KKKKK....",
    ".......................KKKKKKK...",
    "......................KKKSSSKKK..",
    "..................KKKKKKAAASSKKK.",
    "................KKKKKKKACGAASSKKK",
    "..............KKKKKDDDDSFFGSSSDKK",
    "............KKKKKDDNNNDGGGGGSSDKK",
    "...........KKKKDDNNXNNDDGGGSSDDKK",
    "..........KKKDDNNXXNNNDDDGSSDDKKK",
    ".........KKKDDNXXNDDKKKKDDDDDKKK.",
    ".........KKDNXXNDDDKKKKKKDDDKKK..",
    "........KKKUNNNDDDKKK..KKKKKKK...",
    ".......KKKUNNNNDKKKK....KKKKK....",
    ".......KKDUNNNDKKKK..............",
    "......KKKUNNNDKKK................",
    ".....KKKDUNNDDKK.................",
    ".....KKDUNNDDKKK.................",
    "....KKKUNNNDDKK..................",
    "....KKDUNNDDKKK..................",
    "...KKKUNNNDKKK...................",
    "...KKDUNNDDKK....................",
    "..KKKUNNNDKKK....................",
    ".KKKHHNNDDKK.....................",
    "KKKTTHHDDKKK.....................",
    "KKHITHHHDKK......................",
    "KKHITHHHKKK......................",
    "KKHITHHHKK.......................",
    "KKHTTHHHKK.......................",
    "KKHTTHHHKK.......................",
    "KKKTTHHKKK.......................",
    ".KKKHHKKK........................",
    "..KKKKKK.........................",
    "...KKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 36, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    const down = pulse(t, 3, 15, 17, 29);
    tilt(lever, 0, -19, .34 * (1 - down), 1, Math.round(2 * down));
    paint(pump);
    disk(0, -18, 3, "D");
    disk(0, -18, 2, "O");
    span(-1, -19, 2, "Y");
    const flow = pulse(t, 10, 18, 21, 32);
    if (flow > 0) {
      const length = Math.round(16 * flow);
      for (let j = 0; j <= length; j++) {
        const x = 18 + Math.round(.6 * Math.sin((t - j) * .6));
        span(x - 2, 5 + j, 4, "b");
        span(x - 1, 5 + j, 2, (t - j + 16) % 5 < 2 ? "W" : "d");
      }
    } else if (t >= 32 && t <= 39) {
      const y = 7 + Math.floor((t - 32) ** 2 * .27);
      disk(18, y, 2, "c");
      disk(18, y - 1, 1, "n");
    }
    return canvas;
  };
})();
return wellpump_16bit;
},
function(){
const ticketgate_16bit = (() => {
  // 自動改札機　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", U: "#43b746",
    L: "#b1ed58", Q: "#104a64", X: "#1adac3", z: "#9effe4",
    a: "#15295e", b: "#1552af", d: "#4dcfff"
  };

  const gate = { x: -24, y: -24, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKK.....",
    ".............KKKKKKKKKKKKKKKKKKKKKKK....",
    "............KKKbbbbbbbAAAAAAAAAAAAKKK...",
    "..........KKKKbbbbbbbAAAAAAAAAAAWAAKKK..",
    ".........KKKKbbbbbbbBBBBBBBBBBBBAWAAKKK.",
    "........KKKbbbbbbbbBBBBBBBBBBBBAAAWADKKK",
    "......KKKKbbbbbbQQQQQBBBBBBBBBAAAAAAADKK",
    ".....KKKKbbbbQQQXXXXXQQQBBBBAAAAAAAABDKK",
    "....KKKDbbbbQXXXdddddXXXQBBAAAAAAAABBDKK",
    "..KKKKDbbbbQXXdddddddddXXQAAAAAAABSBdDKK",
    ".KKKKbbbbbbbQXXXdddddXXXQAAAAAAASSdddDKK",
    "KKKDbbbbbbbbBQQQXXXXXQQQAAAAAAASSddddDKK",
    "KKDbbbbbbbbBBBBBQQQQQBAAAAAAABSddddddDKK",
    "KKAAABBBBBBBBBBBBBBBBAAAAAAASSddddddbDKK",
    "KKDDBWWWWWWWWAAAAAAAABAAAAASSdddddbbbDKK",
    "KKDBSSSSSSSSSSSSSSSSSBBAABSddddddbbbbDKK",
    "KKDSSaaaaaaaaaaaaaaaaSBDSSdddddbbbbbbDKK",
    "KKDSaaQQQQQQQQQQQQQQaaBDddddddbbbbbbBDKK",
    "KKDaaQQQQQQQQQQQQQQQQaaDdddddbbbbbABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDdddbbbbbbAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDddbbbbbAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDbbbbbbAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDbbbbbAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDbbbAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDbbAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaQQKKKKKKKKKKKKKKQQaDAAAAAAAAAAABBDKK",
    "KKDaaQQQQQQQQQQQQQQQQaaDAAAAAAAAAAABBDKK",
    "KKDaaaQQQQQQQQQQQQQQaaaDAAAAAAAAAASBBDKK",
    "KKDSaaaaaaaaaaaaaaaaaaBDAAAAAAAASSBBBDKK",
    "KKDSSaaaaaaaaaaaaaaaaSBDAAAAAAASBBBBDKKK",
    "KKDSSSSSSSSSSSSSSSSSSSBDAAAAAASBBBBDKKK.",
    "KKDSCCCCCCCCCCCCCSSSSSBDAAAASSBBBDDKKK..",
    "KKDSCSSSSSSSSSSSSSSSSSBDAAASBBBBDKKKK...",
    "KKDSCSSSSSSSSSSSSSSSSSBDAASBBBBDKKKK....",
    "KKDSSSSSSSSSSSSSSSSSSSBDSSBBBDDKKK......",
    "KKDSBBBBBBBBBBBBBBBBBBBDBBBBDDKKK.......",
    "KKDBBBBBBBBBBBBBBBBBBBBDBBBDDKKK........",
    "KKKDBSSSSSSSSSSSSSSSBBDBBDDKKKK.........",
    ".KKKDBBBBBBBBBBBBBBBBDDBDDKKKK..........",
    "..KKDDDDDDDDDDDDDDDDDDDDDKKK............",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...KKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const door = { x: -1, y: -10, rows: [
    "...................KKKK....",
    ".................KKDDEDKK..",
    "...............KKDDEEEEMDK.",
    ".............KKDDEERREEEMDK",
    "...........KKDDEERPPRRREMDK",
    ".........KKDDEERPPRRRRREMDK",
    ".......KKDDEERPPRRRRRRREMDK",
    ".....KKDDEERPPRRRRRRRRREMDK",
    "...KKDDEERPPRRRRRRRRRRREMDK",
    ".KKDDEERPPRRRRRRRRRRRRREMDK",
    "KDDEERPPRRRRRRRRRRRRRRREMDK",
    "KDDRPPRRRRRRRRRRRRRRREEEMDK",
    "KDDRRRRRRPRRRRRRRRREEEEEMDK",
    "KDDRRRRPPRRRRRRRREEEEEEEMDK",
    ".KDRRPPRRRRRRRREEEEEEEEEMDK",
    ".KDRRRRRRRRRREEEEEEEEEMMMDK",
    ".KDRRRRRRRREEEEEEEEEMMMMDK.",
    ".KDRRRRRREEEEEEEEMMMMMDDDK.",
    ".KDRRRREEEEEEEEMMMMMDDDDK..",
    ".KDRREEEEEEEMMMMMMDDDDKK...",
    ".KDEEEEEEEMMMMMDDDDDKK.....",
    ".KDEEEEMMMMMMDDDDKKK.......",
    "..KEEMMMMMDDDDDKK..........",
    "..KMMMMDDDDDKKK............",
    "..KMMDDDDDKK...............",
    "..KDDDDKKK.................",
    "..KDDKK....................",
    "...KK......................"
  ] };

  const arrow = { x: -17, y: -4, rows: [
    ".....U......",
    ".....UU.....",
    ".....ULU....",
    "UUUUUULLUU..",
    "ULLLLLLLLUU.",
    "ULLLLLLLLLUU",
    "UUUUUULLLUU.",
    "UUUUUULLUU..",
    ".....ULUU...",
    ".....UU.....",
    ".....U......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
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
    const t = frame % 50;
    const open = pulse(t, 8, 18, 28, 38);
    paint(gate);
    if (t >= 3 && t <= 38) {
      disk(-6, -15, 2, "L");
      span(-9, -15, 7, "z");
      paint(arrow, Math.round(open));
    } else {
      paint(arrow);
    }
    stretch(door, 1, 10, 1 - open, 1 - .5 * open);
    return canvas;
  };
})();
return ticketgate_16bit;
},
function(){
const beaconlight_16bit = (() => {
  // 回転灯　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 59;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    W: "#fffefb", M: "#7a1536", E: "#bd1734", R: "#f33743",
    P: "#ff7f7d", G: "#ffc523", Y: "#ffed76", F: "#fffbd0",
    o: "#ec5632"
  };

  const lens = { x: -23, y: -23, rows: [
    "...................KKKKKKKKK...................",
    "...............KKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKMMMMMMMKKKKKKKK............",
    "...........KKKKKMMMEEEEEEEMMMMMKKKKK...........",
    ".........KKKKMMEERRRRRRREEEEEEMMMMKKKK.........",
    "........KKKKMERRRRRRRRRRRRREEEEEMMMKKKK........",
    ".......KKKMRRRRRRRRRRRRRRRRRRREEEEMMMKKK.......",
    "......KKKMRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK......",
    ".....KKKMRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK.....",
    ".....KKMRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK.....",
    "....KKKERRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMKKK....",
    "....KKMRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK....",
    "...KKKMRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK...",
    "...KKMERRRRRRRRRRRREEEEEEEEERRRRRREEEEEMMMKK...",
    "...KKMEERRRRRRRRRREooooooooEERRRRRREEEEMMMKK...",
    "...KKMEERRRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "...KKMMEERRRRRRRRMooooooooooEMRRRRREEEEMMMKK...",
    "..KKKMMEERRREEEEEMEooooooooEEMEEEEEEEEEMMMKKK..",
    ".KKKSMMMEEEEEEEMMMMEEEEEEEEEMMMMEEEEEEMMMMKKKK.",
    "KKKSSMMMEEEEEEMMMMMMMMMMMMMMMMMMMEEEEEEMMMBBKK.",
    "KKSSSMMMMEEEEEEMMMMMMMMMMMMMMMMMEEEEEEMMMMSBKKK",
    "KKBSSSMMMMMMEEEEEEEMMMMMMMMMEEEEEEEMMMMMMSBBBKK",
    "KKKBSSSMMMMMMMMMMMEEEEEEEEEEEMMMMMMMMMMMSBBBKKK",
    "KKDBPPPSKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKBBBBBDKK",
    "KKDDPPPBBSSKMMMMMMMMMMMMMMMMMMMMMMMKBBBBBBDDDKK",
    "KKDDDDDBBBBBBBBBBSMMMMMMMMMMMBBBBBBBBBBBDDDDDKK",
    "KKDDDBBBBWWWWWWWBBBBBBBBBBBBBBBBBBBBSSSSSDDDDKK",
    "KKKDDBBBBWWWWWWWDDBBBBBBBBBBBDDDDDDDSSSSSDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "...KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK...",
    ".....KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDKKKKKKK.....",
    ".......KKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".................KKKKKKKKKKKKK................."
  ] };

  const glass = { x: -15, y: -18, rows: [
    ".........PPPP.................",
    ".....PPPPPPPP.................",
    ".....PPPPP....................",
    "....PWWP......................",
    "...PWWWP......................",
    "...PWWP.......................",
    "..PWWW........................",
    ".PWWWP........................",
    ".PWWP.........................",
    "PPPP..........................",
    "PPP...........................",
    "PWWW..........................",
    "PWWW..........................",
    "PWWW..........................",
    "PWWW..........................",
    "PPP...........................",
    "PPP...........................",
    "PPP...........................",
    "PPP...........................",
    "PPP...........................",
    "PPP...........................",
    "...........................PPP",
    "...........................PPP",
    "...........................PPP",
    "..............................",
    "..............................",
    "..............................",
    ".......PPPP...................",
    ".........RRRRRRRRRRRRR........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 30, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    paint(lens);
    const phase = t * Math.PI / 16;
    const x = Math.round(-10 * Math.sin(phase));
    const front = (1 - Math.cos(phase)) / 2;
    const radius = 3 + Math.round(6 * front);
    disk(x, -2, radius, front > .35 ? "o" : "R");
    disk(x, -3, radius - 1, front > .35 ? "G" : "R");
    if (front > .47) {
      disk(x, -3, radius - 3, "Y");
      disk(x - 1, -4, radius - 5, "F");
      shine(x - 1, -4, radius, "W");
    }
    paint(glass);
    return canvas;
  };
})();
return beaconlight_16bit;
},
function(){
const cashmachine_16bit = (() => {
  // ATM　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffbf24",
    Y: "#fff18b", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", Q: "#104a64", X: "#1adac3", z: "#9effe4",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const consoleBox = { x: -21, y: -25, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK..",
    ".KKKbcCCCCCCCCCccccccccccccccXXXXXXccbbKKK.",
    ".KKDcccccccccccccccccccccccccXXXXXXcccbDKK.",
    ".KKDbccccccccccccccccccccccccccccccccbbDKK.",
    ".KKDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDKK.",
    ".KKDSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK.",
    ".KKDSDaQQQQQQQQQQQQQQQQQQQQQQQaaaaaaaDBDKK.",
    ".KKDSDaQQQQdddddddddddddccQQQQaaaaaaaDBDKK.",
    ".KKDSDaQQQnWWWWndddddddccccQQQaaaaaaaDBDKK.",
    ".KKDSDaQQnnWWWWdddddddcccnccQQaBSSSBaDBDKK.",
    ".KKDSDaQQnnnnndddddddcccncccQQBSAASSBDBDKK.",
    ".KKDSDaQQnnnndddddddcccnccccQQBKKKKKBDBDKK.",
    ".KKDSDaQQnnndddddddcccncccccQQBKKKKKBDBDKK.",
    ".KKDSDaQQnnddddddccccnccccccQQBSAASSBDBDKK.",
    ".KKDSDaQQnddddddccccncccccccQQBBSSSBBDBDKK.",
    ".KKDSDaQQddddddccccnccccccccQQaBBBBBaDBDKK.",
    ".KKDSDaQQdddddccccncccccccccQQaaaaaaaDBDKK.",
    ".KKDSDaQQddddccccccccccccccQQQaUUUUaaDBDKK.",
    ".KKDSDaQQQQcccccccccccccccQQQQaUUUUaaDBDKK.",
    ".KKDSDaQQQQQQQQQQQQQQQQQQQQQQQaaaaaaaDBDKK.",
    ".KKDSDDaQQQQQQQQQQQQQQQQQQQQQaaaaaaaDDBDKK.",
    ".KKDSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBDKK.",
    ".KKDSCCCCDDDDDDDDDDDDCCCCCBSSSSSSBCCCCBDKK.",
    ".KKDCCCCDAAADAAADAAADDCCCBKKKKKKKKBCCCCDKK.",
    ".KKDCCCCDDDDDDDDDDDDDDCCCBKKKKKKKKBCCCCDKK.",
    ".KKCCCCCDAAADAAADAAADDCCCBUUUUUASSBCCCCCKK.",
    "KKKCCCCCDDDDDDDDDDDDDDCCCBBSSSSSSBBCCCCCKKK",
    "KKCCCCCCCAAADAAADGGGDCCCCCBBBBBBBBCCCCCCCKK",
    "KKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSKK",
    "KKSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKDSWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKDSWBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDKK.",
    ".KKDSWBBDDKKKKKKKKKKKKKKKKKKKKKKKDDBBBBDKK.",
    ".KKDSWBBDDKKKKKKKKKKKKKKKKKKKKKKKDDBBBBDKK.",
    ".KKDSWBBDDKKKKKKKKKKKKKKKKKKKKKKKDDBBBBDKK.",
    ".KKDSWBBDDKKKKKKKKKKKKKKKKKKKKKKKDDBBBBDKK.",
    ".KKDSWBBDDDSSSSSSSSSSSSSSSSSSSSSDDDBBBBDKK.",
    ".KKDSBBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDKK.",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKKDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDKKK.",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const paper = { x: -12, y: 9, rows: [
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KVVVVVVVVVVVVVVVVVVVK..",
    "..KVULLLLLLNNNLLLLLLUVK..",
    ".KVNNLLLLLNNLLNLLLLLNNVK.",
    ".KVNNLLLLNNNLLNNLLLLNNVK.",
    ".KVNNLLLLLNNNNNLLLLLNNVK.",
    ".KUUULYYYYYYYYYYYYYLUUUK.",
    "KVUUUUUUUUUUUUUUUUUUUUUVK",
    "KVVVVVVVVVVVVVVVVVVVVVVVK",
    ".KKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const shutter = { x: -11, y: 12, rows: [
    ".DBBBBBBBBBBBBBBBBBBBD.",
    "DAAAAAAAAAAAAAAAAAAAAAD",
    "DSSSSSSSSSSSSSSSSSSSSBD",
    "DBSSSSSSSSSSSSSSSSSSBBD",
    "DDBBBBBBBBBBBBBBBBBBBDD",
    ".DDDDDDDDDDDDDDDDDDDDD."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 60;
    const raise = pulse(t, 6, 13, 34, 41);
    const cash = pulse(t, 13, 22, 25, 33);
    paint(consoleBox);
    if (raise > 0 && t % 8 < 6) {
      span(10, -6, 4, "L");
      span(10, -5, 4, "z");
    }
    if (cash > 0) stretch(paper, 0, 10, 1, .95 * cash, 0, 4);
    stretch(shutter, 0, 12, 1, 1 - raise);
    return canvas;
  };
})();
return cashmachine_16bit;
},
function(){
const gasometer_16bit = (() => {
  // ガスメーター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 59;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", L: "#b1ed58", Q: "#104967"
  };

  const unit = { x: -23, y: -21, rows: [
    "......KKKKKKKKKKKKK.........KKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKK.......KKKKKKKKKKKKKKK.....",
    "....KKKDBBBBBBBBBDKKK.....KKKDBBBBBBBBBDKKK....",
    "....KKDAAABAAAAAAADKK.....KKDAAAAAAABAAADKK....",
    "....KKDSSSBSSSSSSBDKK.....KKDSSSSSSSBSSBDKK....",
    "....KKDBSSBSSSSSBBDKK.....KKDBSSSSSSBSBBDKK....",
    "....KKDDBBBBBBBBBDDKK.....KKDDBBBBBBBBBDDKK....",
    "....KKKDDDDDDDDDDDKKK.....KKKDDDDDDDDDDDKKK....",
    ".....KKKDSSSSSSBDKKK.......KKKDSSSSSSBDKKK.....",
    ".....KKKDSSSSSSBDKKK.......KKKDSSSSSSBDKKK.....",
    "....KKKDBBBBBBBBBDKKK.....KKKDBBBBBBBBBDKKK....",
    "....KKDAAAAAAAAAAADKK.....KKDAAAAAAAAAAADKK....",
    "....KKDBSSSSSSSSBBDKKKKKKKKKDBSSSSSSSSBBDKK....",
    "....KKDDBBBBBBBBBDDKKKKKKKKKDDBBBBBBBBBDDKK....",
    "....KKKDSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSDKKK....",
    "....KKKSAAWWWWWWWWWWWWWWWWCCCCCCCCCAAASSKKK....",
    "...KKKSAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSKKK...",
    "..KKKSAACCCAAAAAAAAAAAAAAAAAAAAAAAAACAAASSKKK..",
    ".KKKSAACCCQQQQQQQQQQQQQQQQQQQQQQQQQQQCAAASSKKK.",
    "KKKSAACCCQQDDDDDDDDDDDDDDDDDDDDDDDDDQQCAAASSKKK",
    "KKDSWCCCQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQCAASSDKK",
    "KKDSWCCAQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQAAASSDKK",
    "KKDSWCCAQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQAAASSDKK",
    "KKDSWCCAQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQAAASSDKK",
    "KKDSWCCAQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQAAASSDKK",
    "KKDSWCCAQQDKKKKKKKKKKKKKKKKKKKKKKKKKDQQAAASSDKK",
    "KKDSWCCAAQQDDDDDDDDDDDDDDDDDDDDDDDDDQQAAAASSDKK",
    "KKDSACCAAAQQQQQQQQQQQQQQQQQQQQQQQQQQQAAAAASSDKK",
    "KKDSACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSDKK",
    "KKDSACCAAAAAAAAAAAAAAAAAAAAAAAAARRRAAAAAAASSDKK",
    "KKDSACCCAAAAADAAAAAAAAAAAAAAAAAPPPRRAAACAASSDKK",
    "KKDSAACCCAAACCDAAABBBBBBBBAAAAMPPPRRMACAAASSDKK",
    "KKDSAAACCCADDDDDAACCCCCCCCAAADMPPPRRMDAAAASSDKK",
    "KKDSSAAACCCADDDAAAAAAAAAAAAAADMMRRRMMDAAASSSDKK",
    "KKDSSSAAACCCCDCCCCCCCCCCCCCCCDDMMMMMDDAASSSSDKK",
    "KKKDSSSAAACCCCCCCCCCCCCCCCCCCCDDMMMDDAASSSSDKKK",
    ".KKKDSSSAAAAAAAAAAAAAAAAAAAAAAADDDDDAASSSSDKKK.",
    "..KKKDSSSASSSSSSSSSSSSSSSSSSSSSSSSSSASSSSDKKK..",
    "...KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK...",
    "....KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const joint = { x: 6, y: -24, rows: [
    "...KKKKKKKKKKKK.",
    "..KBBBBBBBBBDDBK",
    ".KBBAAAAAAAADDAK",
    "KBBAWWWWWWWWDDAK",
    "KBBAAAAAAAAADDAK",
    "KBAAAAAAAAAADDAK",
    "KBAAAAAAAAAADDAK",
    "KBAAAAAABBBBDDBK",
    "KBAAAAABBBBBDDBK",
    "KBAAAAABBKKKKKK.",
    "KBBBBBBBBK......",
    ".KKKKKKKK......."
  ] };

  const jointLeft = { x: -21, y: -24, rows: [
    ".KKKKKKKKKKKK...",
    "KBBDDBBBBBBBBK..",
    "KAADDAAAAAAABBK.",
    "KAADDWWWWWWWABBK",
    "KAADDAAAAAAAABBK",
    "KAADDAAAAAAAAABK",
    "KAADDAAAAAAAAABK",
    "KBBDDBBBAAAAAABK",
    "KBBDDBBBBAAAAABK",
    ".KKKKKKBBAAAAABK",
    "......KBBBBBBBBK",
    ".......KKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(jointLeft);
    paint(joint);
    paint(unit);
    for (let n = 0; n < 5; n++) {
      const x = 10 - 5 * n;
      const tick = Math.round(6 * pulse(t, 2 + n * 4, 10 + n * 4, 11 + n * 4, 19 + n * 4));
      for (let k = 0; k < 6; k++) {
        const y = (k + tick) % 6;
        const color = n === 0 ? (y === 5 ? "M" : "P") : y === 5 ? "B" : y < 2 ? "A" : "C";
        span(x - 1, k - 1, 3, color);
      }
    }
    if (t % 13 < 5) disk(-10, 11, 1, "L");
    return canvas;
  };
})();
return gasometer_16bit;
},
function(){
const bollard_16bit = (() => {
  // 車止めポール　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", H: "#883b20",
    J: "#ad531d", O: "#d97a12", T: "#f79f2a", G: "#ffc523",
    Y: "#ffed76"
  };

  const ringBase = { x: -19, y: 9, rows: [
    ".............KKKKKKKKKKK...............",
    "........KKKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKAAAAAAAAAKKKKKKKKK.......",
    "...KKKKKKAAAAAAKKKKKKKKKAAAAKKKKKKK....",
    "..KKKKAAAAKKKKKKKKKKKKKKKKKKKAAKKKKK...",
    "..KKAAAAKKKKKKKKKKKKKKKKKKKKKKKAASKKK..",
    ".KKKAWAKKKKKKKKKKKKKKKKKKKKKKKKKAWSKKK.",
    "KKKAWWWKKKKKKKKKKKKKKKKKKKKKKKKKWWWSKKK",
    "KKSSAWAKKKKKKKKKKKKKKKKKKKKKKKKKAWSSSKK",
    "KKDSAAAAKKKKKKKKKKKKKKKKKKKKKKKAASSSDKK",
    "KKDDSSAAAAKKKKKKKKKKKKKKKKKKKAASSSSDDKK",
    "KKKDDSSSSAAAAAAKKKKKKKKKAAAASSSSSSDDKKK",
    ".KKKDDDDSSSSSSAAAAAAAAASSSSSSSSDDDDKKK.",
    "..KKKKDDDDDDDDDSSSSSSSSSDDDDDDDDDKKKK..",
    "...KKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKK...",
    ".....KKKKKKKKKKDDDDDDDDDKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKK.............."
  ] };

  const post = { x: -13, y: -26, rows: [
    "........KKKKKKKKKK.........",
    "....KKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKCCCCCCCSKKKKKKK...",
    "..KKKCCCCCCCCCCCCCCCSKKKK..",
    ".KKKCCCWWWWWWCCCCCCCCSSKKK.",
    "KKKCCCCWWWWWWCCCCCCCCCSSKKK",
    "KKSSCCCCCCCCCCCCCCCCCSSSSKK",
    "KKDSSCCCCCCCCCCCCCCCSSSSDKK",
    "KKDDSSSSSCCCCCCCSSSSSSSDDKK",
    "KKDDDDSSSSSSSSSSSSSSSDDDDKK",
    "KKDSDDDDDDSSSSSSSDDDDDDBDKK",
    "KKDSACDDDDDDDDDDDDDDDBBBDKK",
    "KKDSACWWCADDDDDDDAAASBBBDKK",
    "KKOSACWWCAAAAAAAAAAASBBBOKK",
    "KKHSACWWCAAAAAAAAAAASBBBHKK",
    "KKHOOCWWCAAAAAAAAAAASBOOHKK",
    "KKHHGOOOOOAAAAAAAOOOOOHHHKK",
    "KKHHGGGGGTOOOOOOOGGOOOHHHKK",
    "KKHHGYYYGTGGGGGGGOOOOOHHHKK",
    "KKHHGYYYGTTTTTTTOOOOOOHHHKK",
    "KKHHGYYYGTTTTTTTOOOOOOHHHKK",
    "KKHHGYYYGTTTTTTTOOOOOOHHHKK",
    "KKHHGYYYGTTTTTTTOOOOOOHHHKK",
    "KKJHGYYYGTTTTTTTOOOOOOHHJKK",
    "KKDHGGGGGTTTTTTTOOOOOOHHDKK",
    "KKDJJGGGGTTTTTTTOOOOOOJJDKK",
    "KKDSAJJJJJTTTTTTOJJJJJBBDKK",
    "KKDSACWWCAJJJJJJJAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKDSACWWCAAAAAAAAAAASBBBDKK",
    "KKBSACWWCAAAAAAAAAAASBBBBKK",
    "KKBSACWWCAAAAAAAAAAASBBBBKK",
    "KKDBBCWWCAAAAAAAAAAASBBBDKK",
    "KKDBBBBBBBAAAAAAABBBBBBBDKK",
    "KKDSABBBBBBBBBBBBBBBBBBBDKK",
    "KKDSACWWCABBBBBBBAAASBBBDKK",
    "KKDDDCWWCAAAAAAAAAAASBDDDKK",
    "KKDDDDDDDDAAAAAAADDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const down = pulse(t, 4, 22, 30, 49);
    const offset = Math.round(31 * down);
    paint(ringBase);
    post.rows.forEach((row, j) => {
      const y = post.y + j + offset;
      for (let i = 0; i < row.length; i++) {
        const x = post.x + i;
        if (y <= 16 + Math.round(3.6 * Math.sqrt(1 - (x / 13) ** 2))) dot(x, y, row[i]);
      }
    });
    if (t > 49 && t < 59) shine(2 * (t - 54), -5, 3, "Y");
    return canvas;
  };
})();
return bollard_16bit;
}
]);
