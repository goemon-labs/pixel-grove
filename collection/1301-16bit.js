window.pixelBatch("1301-16bit",[
function(){
const vendingmachine_16bit = (() => {
  // 自動販売機　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", J: "#aa5128",
    G: "#ffb91d", Y: "#ffec76", I: "#ffdf9e", N: "#237942",
    U: "#4db349", L: "#adec55", b: "#125195", c: "#178ada",
    g: "#7241b1", h: "#9c6cfa"
  };

  const casework = { x: -2, y: -2, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMKKK.",
    ".KKKKPPPPEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK.",
    "KKKPPPPPEWWWWWWWWPPPPPPPPPPPPPPPPPPPPEKKK",
    "KKMMPPPMRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKEEEEKMPRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKEEEEKMPRMKKKKKKKKKKKKKKKKKKKKKKKKMREMKK",
    "KKEEEEKMPMKAAAAAAAAAAAAAAAAAAAAAAAAKMEMKK",
    "KKEEEEKMPMKCRRCCCSSCCCGGCCCSSCCChhAKMEMKK",
    "KKEEEEKMPMKRWRECcWcbCGWGJCUWUNChWhgKMEMKK",
    "KKEEEEKMPMKRWRECcWcbCGWGJCUWUNChWhgKMEMKK",
    "KKEEEEKMPMKIIIECIIIbCIIIJCIIINCIIIgKMEMKK",
    "KKEEEEKMPMKRRRECcccbCGGGJCUUUNChhhgKMEMKK",
    "KKEEEEKMPMKEEEECbbbbCJJJJCNNNNCggggKMEMKK",
    "KKEEEEKMPMKBBBBBBBBBBBBBBBBBBBBBBBBKMEMKK",
    "KKEEEEKMPMKDDDDDDDDDDDDDDDDDDDDDDDDKMEMKK",
    "KKEEEEKMPMKDDDDDDDDDDDDDDDDDDDDDDDDKMEMKK",
    "KKEEEEKMPMKCCCCCCCCCCCCCCCCCCCCCCCAKMEMKK",
    "KKEEEEKMPMKCUUCCCSSCCCRRCCCSSCCCGGAKMEMKK",
    "KKEEEEKMPMKUWUNChWhgCRWRECcWcbCGWGJKMEMKK",
    "KKEEEEKMPMKUWUNChWhgCRWRECcWcbCGWGJKMEMKK",
    "KKEEEEKMPMKIIINCIIIgCIIIECIIIbCIIIJKMEMKK",
    "KKEEEEKMPMKUUUNChhhgCRRRECcccbCGGGJKMEMKK",
    "KKEEEEKMPMKNNNNAggggAEEEEAbbbbAJJJJKMEMKK",
    "KKEEEEKMPMKBBBBBBBBBBBBBBBBBBBBBBBBKMEMKK",
    "KKMEEEKMPMKDDDDDDDDDDDDDDDDDDDDDDDDKMEMKK",
    "KKMEEEKMPMKDDDDDDDDDDDDDDDDDDDDDDDDKMEMKK",
    "KKMEEEKMRMMKKKKKKKKKKKKKKKKKKKKKKKKMMEMKK",
    "KKMEEEKMRRMMMMMMMMMMMMMMMMMMMMMMMMMMREMKK",
    "KKMEEEKMRRRRRRRRRRRRRRRRRRDBBBBBBBDRREMKK",
    "KKMEEEKMRRMKKKKKKKMRRRRRRDCCCCCKKCCDREMKK",
    "KKMEEEKMRRMKLLLLKKMRRRRRRDDDDAKKSKBDREMKK",
    "KKMEEEKMRRMMMMMMMMMRRRRRRDAAAAKKSKBDREMKK",
    "KKMEEEKMRRRRRRRRRRRRRRRRRDGGGAAKKABDREMKK",
    "KKMEEEKMRRRRRRRRRRRRRRRRRDGGGAAAABBDREMKK",
    "KKMEEEKMRRRRRRRRRRRRRRRRRDDBBBBBBBDDREMKK",
    "KKMEEEKMRRRRRRRRRRRRRRRRRRDDDDDDDDDRREMKK",
    "KKMEEEKMRRRRKKKKKKKKKKKKKKKKKKKKKRRRREMKK",
    "KKMEEEKMRRRKKKKKKKKKKKKKKKKKKKKKKKRRREMKK",
    "KKMEEEKMRRMKKKKKKKKKKKKKKKKKKKKKKKMRREMKK",
    "KKMKKKKMRRMKKKKKKKKKKKKKKKKKKKKKKKMRREMKK",
    "KKMEEEKMRRMKKKKKKKKKKKKKKKKKKKKKKKMRREMKK",
    "KKMKKKKMRRMKKBAAAAAAAAAAAAAABBBBKKMRREMKK",
    "KKMEEEKMRRRMKKKKKKKKKKKKKKKKKKKKKMRRREMKK",
    "KKMEEEKMRRRRMMMMMMMMMMMMMMMMMMMMMRRRREMKK",
    "KKKMMEKMERRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    ".KKKMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK",
    "..KKDDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKDDDDDDDKKKKKKKKKKKKKKKKKKDDDDDDDKKK..",
    "..KKKDDDDDKKKKKKKKKKKKKKKKKKKKDDDDDKKK...",
    "...KKKKKKKKK................KKKKKKKKK....",
    "....KKKKKKK..................KKKKKKK....."
  ] };

  const flap = { x: 10, y: 36, rows: [
    ".DDDDDDDDDDDDDDDDDDD.",
    "DSAAAAAAASSSSSSSSSSBD",
    "DBBBBBBBBBBBBBBBBBBBD",
    "DBBBBBBBBBBBBBBBBBBBD",
    ".DDDDDDDDDDDDDDDDDDD."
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
    const t = frame % 54;
    paint(casework);
    const selection = Math.floor(t / 3);
    for (let i = 0; i < 10; i++) {
      const x = 10 + (i % 5) * 5, y = i < 5 ? 14 : 24;
      const lit = selection === i || (i === 9 && t >= 30 && t < 39 && t % 4 < 2);
      span(x, y, 2, lit ? "W" : "c");
      span(x, y + 1, 2, lit ? "Y" : "b");
      if (lit) span(x - 1, y, 1, "G");
    }
    const open = pulse(t, 32, 37, 42, 48);
    stretch(flap, 20, 36, 1, 1 - .78 * open);
    return canvas;
  };
})();
return vendingmachine_16bit;
},
function(){
const fuelpump_16bit = (() => {
  // 給油機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", T: "#ea9647",
    G: "#ffb91d", I: "#ffdf9e", F: "#fff2ce", N: "#237942",
    U: "#4db349"
  };

  const hose = { x: 25, y: 5, rows: [
    ".KKKKKKKKKK.........",
    "KDDDDDDDDDDKK.......",
    "KDDDDDDDDDDSDKK.....",
    "KDDDDDDDDDDDSDDK....",
    "KDDDDDDDDDDDDSDDK...",
    ".KKKKKKKKKDDDDSDK...",
    "..........KKDDDSDK..",
    "............KDDDDK..",
    "............KDDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDBDK.",
    ".............KDDDBK.",
    ".............KDDDBK.",
    "......KKK....KDDDBDK",
    ".....KDDDK...KDDDBDK",
    ".....KDDDK....KDDBDK",
    ".....KDDDK....KDDBDK",
    ".....KDDDK....KDDBDK",
    ".....KDBDK....KDDBDK",
    ".....KDBDK....KDDDDK",
    ".....KDBDK....KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK...KDDDDK",
    ".....KDBDDK..KDDDDK.",
    ".....KDDDDK..KDDDDK.",
    ".....KDDDDDKKKDDDDK.",
    "......KDDDDKDDDBDK..",
    "......KDDDDDDDBDDK..",
    "......KDDDDDDBDDK...",
    ".......KDDDDDDDK....",
    "........KKDDDKK.....",
    "..........KKK......."
  ] };

  const tank = { x: -2, y: -2, rows: [
    "........KKKKKKKKKKKKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKKKK.............",
    "......KKKEEEEEEEEEEEEEEEEEEKKK............",
    ".....KKKEWWWWWWWWWPPPPPPPPPEKKK...........",
    "....KKKERRRRRRRRRRRRRRRRRRREEKKK..........",
    "...KKKERRMDDDDDDDDDDDDDDDDMREEKKK.........",
    "..KKKERRMDAAAAAAAAAAAAAAAADMREEKKK........",
    "..KKMRRMDAAWWWWWWWWWWWWWWAADMREMKK........",
    "..KKMRMDAAWWWWWWWWWWWWWWWWAADMEMKK........",
    "..KKMPMDAWWWWWWUUUUAAAWWWWWADMEMKK........",
    "..KKMPMDAWWWAAAUUUUAAAAAWWWADMEMKK........",
    "..KKMPMDAWWANNAAAAAAAARRAWWADMEMKK........",
    "..KKMPMDAWWNNNAWWWWWWARRRWWADMEMKKKKKK....",
    "..KKMPMDAWANNWWWWWWWWWWRRAWADMEMKKKKKKK...",
    "..KKMPMDAWWAWWWWWWWWWWWWAWWADKKKKKKKKKKK..",
    "..KKMPMDAWWWWWWWWWWWWWWWWWWADSWWWWSKKKKK..",
    "..KKMPMDAWWWWWWWWWWWWWWWWWWADSSSSSSSKKKKK.",
    "..KKMPMDAWWWWWWWWWWWWWWWWWWADSSSSSSSSKKKK.",
    "..KKMPMDAAWWWWWWWWWWWWWWWWAADSSSSSSSSKKKKK",
    "..KKMPMMDAAWWWWWWWWWWWWWWAADMMKKKSSSSSKKKK",
    "..KKMPPMMDAAAAAAAAAAAAAAAADMMRKKKKSBBSSKKK",
    "..KKMPPRMMDDDDDDDDDDDDDDDDMMRRKKKBBBBBKKKK",
    "..KKMPPRRMMMMMMMMMMMMMMMMMMRRRKKKKBBBBKKKK",
    "..KKMPPRRRRRRRRRRRRRRRRRRRRRRRKGGKKBBBKKKK",
    "..KKMPPRKKKKKKKKKKKKKKKKKKKKRRKGGKKBBBKKKK",
    "..KKMPPRKKKKKKKKKKKKKKKKKKKKRRKGGKKBBBKKKK",
    "..KKMPPRIIIIIIIIIIIIIIIIIIIIRRKKKBBBBKKKK.",
    "..KKMPPRRRRRRRRRRRRRRRRRRRRRRRKKKBBBBKKKK.",
    "..KKMPPRRRRRRRRRRRFRRRRRRRRRRREKKBBBBKKKK.",
    "..KKMPPRRRRRRRRRRFFFRRRRRRRRRREMKKKKKKKKK.",
    "..KKMPPRRRRRRRRRFFFFMRRRRRRRRREMKKKKKKKKK.",
    "..KKMPPRRPRRRRRRFFFFFMRRRRRRRREMKKKKKKKK..",
    "..KKMPPRRPRRRRRFFFFFFFRRRRRRRREMKKKKK.....",
    "..KKMPPRRPRRRRFFFFFFFFMRRRRRRREMKK........",
    "..KKMPPRRPRRRFFFFFFFFFTMRRRRRREMKK........",
    "..KKMPPRRPRRRFFFFFFFFTTMMRRRRREMKK........",
    "..KKMPPRRPRRMFTFFFFFTTTMMRRRRREMKK........",
    "..KKMPPRRPRRMFFTTTTTTTFMMRRRRREMKK........",
    "..KKMRRRRRRRRMFFTTTTTFMMMRRRRREMKK........",
    "..KKMRRRRRRRRMMMFFFFFMMMRRRRRREMKK........",
    "..KKMRRRRRRRRRMMMMMMMMMRRRRRRREMKK........",
    "..KKMERRRRRRRRRRMMMMMMRRRRRRREEMKK........",
    "..KKKMEREEEEEEEEEEEEEEEEEEEEEEMKKK........",
    "..KKKKMERRRRRRRRRRRRRRRRRRREEMKKKK........",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.......",
    "KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK......",
    "KKDBAAAAAAAAAAAAAAAAAAAAAAAAAAABBDKK......",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK......",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 48;
    const fill = pulse(t, 3, 22, 29, 43);
    bend(hose, (j, y) => 1.4 * Math.sin(t * Math.PI / 24) * Math.max(0, y - 22) / 21);
    paint(tank);
    const a = -2.65 + 2.08 * fill;
    stroke(15, 15, 15 + Math.round(6 * Math.cos(a)), 15 + Math.round(6 * Math.sin(a)), 2, "M");
    disk(15, 15, 2, "D");
    dot(14, 14, "W");
    return canvas;
  };
})();
return fuelpump_16bit;
},
function(){
const utilitypole_16bit = (() => {
  // 電柱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const wire = { x: 4, y: 3, rows: [
    "................................KK.",
    ".KK............................KDDK",
    "KDDK...........................KDDK",
    "KDDK...........................KDDK",
    "KDDK...........................KDDK",
    "KDDK...........................KDDK",
    "KDDK..........................KDDDK",
    "KDDDK.........................KDDDK",
    ".KDDK.........................KDDDK",
    ".KDDK.........................KDDDK",
    ".KDDK........................KDDDDK",
    ".KDDK..........KK..........KKDDDDK.",
    ".KDDK.........KDDK........KDDDDDK..",
    ".KDSDK.......KDDDK.......KDDDDDK...",
    "..KDSK......KDDDK.......KDDDDDK....",
    "..KDDSK....KDDDK.........KDDDK.....",
    "...KDDSKKKKDDDK...........KDK......",
    "...KDDDDSSSDDK.............K.......",
    "....KDDDDDDDK......................",
    ".....KKKKKKK......................."
  ] };

  const pole = { x: -2, y: -3, rows: [
    "....KKKKK...KKKKK............KKKKK...KKKKK....",
    "...KKKKKKK.KKKKKKK.KKKKKKKK.KKKKKKK.KKKKKKK...",
    "..KKKCCCKKKKKCCCKKKKKKKKKKKKKKCCCKKKKKCCCKKK..",
    "..KKAWWAAKKKAWWAAKKKSCCCBBKKKAWWAAKKKAWWAAKK..",
    "..KKKDDDKKKKKDDDKKKKACCCBBKKKKDDDKKKKKDDDKKK..",
    "..KKKCCCKKKKKCCCKKKKAASSBBKKKKCCCKKKKKCCCKKK..",
    "..KKAWWAAKKKAWWAAKKKAASSBBKKKAWWAAKKKAWWAAKK..",
    ".KKKKDDDKKKKKDDDKKKKAASSBBKKKKDDDKKKKKDDDKKKK.",
    "KKKDBBBBBBBBBBBBBBBDDDDDDDDBBBBBBBBBBBBBBBDKKK",
    "KKDAAAAAAAAAAAAAAAADSWWSSSDAAAAAAAAAAAAAAAADKK",
    "KKDDBBBBBBBBBBBBBBBDSSSSSSDBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKDDDBKKKAASSBBKKBBBBDDKBBBKKKKKKK.",
    "..KKKKKKKKKKKKKDDBBKAASSBBBBDBBBKKKBBBKKKKKK..",
    "............KKKKDDDBBASSBBDDDBBBCCCBBBKKKK....",
    "..............KKKKDDDBSSBDDCCWWWWCCCCCCCKKK...",
    "...............KKKKBDDSSBDSSSSCCCCCCCSSSSKK...",
    ".................KKBAASSBBBSSSSSSSSSSSSSKKK...",
    ".................KKDDDDDDDDDDDSSSSSSSDDDKK....",
    ".................KKDDDDDDDDDACCCAAAASSSDKK....",
    ".................KKDDDDDDDDDAWWCAAAASSSDKK....",
    ".................KKBAASSBBBDAWWCAAAASSSDKK....",
    ".................KKBAASSBBBDAWWCAAAASSSDKK....",
    ".................KKBAASSBBBDAWWCAAAASSSDKK....",
    ".................KKBAASSBBBDAWWCAAAASSSDKK....",
    ".................KKBAASSBBBDACCCAAAASSSDKK....",
    ".................KKBAASSBBBDACCAAAAASSSDKK....",
    ".................KKAAASSSBBDAAAAAAAASSSDKK....",
    ".................KKAASSSSBBDAAAAAAAAABBDKK....",
    ".................KKAASSSSBBBBAAAAAAABBBBKK....",
    ".................KKDDDDDDDDDBBBAAABBBBBKKK....",
    ".................KKDDDDDDDDDDDDBBBBBDDKKK.....",
    ".................KKDDDDDDDDDDDDDDDDDDKKK......",
    "...............KKKKAASSSSBBKKKKKKKKKKKK.......",
    "..............KKKKKAASSSSBBKKKKKKKKKKK........",
    "..............KKAAABASSSSBBKK.................",
    "..............KKBBBBASSSSBBKK.................",
    "..............KKKKKAASSSSBBKKKK...............",
    "...............KKKKAASSSSBBKKKKK..............",
    "................KKKBCCCBBBAAABKK..............",
    "................KKBBBBBBBBBBBBKK..............",
    "...............KKKBDDDDDDDDBKKKK..............",
    "..............KKKKBAASSSSBBBKKK...............",
    "..............KKAAABASSSSBBBKK................",
    "..............KKBBBBASSSSBBBKK................",
    "..............KKKKBAASSSSBBBKKK...............",
    "...............KKKBAASSSSBBBKKKK..............",
    "................KKBAASSSSBAAABKK..............",
    "................KKBAASSSSBBBBBKK..............",
    "................KKBAASSSSBBBKKKK..............",
    "................KKBSSSSSSBBBKKK...............",
    "................KKBSSSSSSBBBKK................",
    "................KKBBBBBBBBBBKK................",
    "................KKKKKKKKKKKKKK................",
    ".................KKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    bend(wire, (j, y) => Math.sin(phase) * Math.max(0, y - 7) / 7, Math.round(Math.sin(phase * 2)));
    paint(pole);
    [4,12,29,37].forEach((x, i) => {
      const flash = pulse(t, i * 8, i * 8 + 5, i * 8 + 6, i * 8 + 11);
      if (flash > 0) shine(x + 1, 0, Math.round(2 * flash));
    });
    return canvas;
  };
})();
return utilitypole_16bit;
},
function(){
const roadmirror_16bit = (() => {
  // カーブミラー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", H: "#87331e",
    J: "#b44610", O: "#d85a0d", T: "#ff7a16", G: "#ffa532",
    Y: "#ffdb74", n: "#9afaff"
  };

  const rim = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKJGGGGGGGGGGGKKKKK..........",
    ".........KKKKKKGGGGGGGYYYYYYYGGKKKKK........",
    ".......KKKKKJGGYYYYYYYDDDDDYYYYYGKKKKK......",
    "......KKKKJGGYWWYYDDDDDDDDDDDDDYYYGKKKK.....",
    ".....KKKJGYYWWWWDDDDDDDDDDDDDDDDDGGGGKKK....",
    "....KKKGYYWWWWWDDDDDDDDDDDDDDDDDDDGGGGKKK...",
    "....KKGYYYWWWDDDDDDDDDDDDDDDDDDDDDDDGGGKK...",
    "...KKKGYYYYGDDDDDDDDDDDDDDDDDDDDDDDDDGGKKK..",
    "..KKKGYYYGGDDDDDDDDDDDDDDDDDDDDDDDDDDDGGKKK.",
    "..KKGYYGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDGGGKK.",
    ".KKKGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGKKK",
    ".KKGGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGGKK",
    ".KKGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJGKK",
    "KKKGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKK",
    "KKGGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDTKK.",
    "KKGGGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKJGGGGTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKJOTGTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKJOTTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKKOOTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKJOTTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKK.",
    ".KKJOTTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKK.",
    ".KKJOOTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKK.",
    ".KKKJOTTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKK.",
    "..KKJOOTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJKK..",
    "..KKKJOOTTTDDDDDDDDDDDDDDDDDDDDDDDDDDDJKKK..",
    "...KKKJOOTTDDDDDDDDDDDDDDDDDDDDDDDDDDDJKK...",
    "....KKKJOOTTDDDDDDDDDDDDDDDDDDDDDDDDDJKKK...",
    ".....KKKJOOTTDDDDDDDDDDDDDDDDDDDDDDDJJKK....",
    "......KKKJOOOTTDDDDDDDDDDDDDDDDDDDJJJKKK....",
    ".......KKHJJOOOTDDDDDDDDDDDDDDDDDJJJKKK.....",
    ".......KKHTTJJOOOODDDDDDDDDDDDDJJJKKKK......",
    "......KKKDBBBDJJJJOOOODDDDDJJJJJKKKKK.......",
    "......KKDAAAAADKJJJJJJJJJJJJJJKKKKK.........",
    "......KKDDBBBDDKKKKKKKKKKKKKKKKKK...........",
    "......KKKDDDDDKKKKKKKKKKKKKKKKK.............",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKHYTTHKK............................",
    ".......KKKYTTKKK............................",
    "........KKKKKKK.............................",
    ".........KKKKK.............................."
  ] };

  const glass = { x: 7, y: 3, rows: [
    ".............BBBBB.............",
    ".........BBBBBAAAAABBB.........",
    ".......BBBBSSSSSSSSSSABB.......",
    "......BBBSSSSCCCCCSSSSSAB......",
    ".....BBSSCCCWWWWWCCCCCSSSA.....",
    "....BBSSCCWWWWWWCCCCCCCSSSS....",
    "...BBSCCWWWWWWWCCCCCCCCCCSSS...",
    "..BBACCWWWWWWWCCCCCCCCCCCCSSA..",
    "..BBCCCWWWWWWCCCCCCCCCCCCCCSS..",
    ".BBSCCWWWWWWCCCCCCCCCCCCCCCSSA.",
    ".BSCCWWWWWWCCCCCCCCCCCCCCCCCSS.",
    ".BBCCWWWWWCAAAAAAAAAAAACCCCCAA.",
    "BBCCCWWWAAAAAAAAAAAAAAAAACCCCAA",
    "BBCCAAAAAAAAAAAAAAAAAAAAAAACCAA",
    "BBAAWWWAAAAAAAAAAAAAAAAAAAAAAAA",
    "BBAAWWWAAAAAAAAAAAAAAAAAAAAAAAA",
    "BBCAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    ".BBAAAAAAAAAAAAAAAAAAAAAAAAAAA.",
    ".BBAAAAAAAAAAAAAAAAAAAAAAWWAAA.",
    ".BBASSAAAAAAAAAAAAAAAAAAWWWAAA.",
    "..BBCSSSSSAAAAAAAAAAAASSWWAAA..",
    "..BBASSSSSSSSSSSSSSSSSCCCCAAA..",
    "...BBASSSSSSSSSSSSSSCCCCCAAA...",
    "....BBASSSSSSSSSSSSCCCCAAAA....",
    ".....BBAASSSSSSSSSSCCAAAAA.....",
    "......BBBAASSSSSSSSAAAAAB......",
    ".......BBBBAAAAAAAAAAABB.......",
    ".........BBBBBAAAAABBB.........",
    ".............BBBBB............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(rim);
    paint(glass);
    const sweep = t * 1.2 - 11;
    glass.rows.forEach((row, j) => {
      const y = j + glass.y;
      for (let i = 0; i < row.length; i++) {
        const x = glass.x + i;
        const d = x + .55 * y + (y - 16) ** 2 * .026 - sweep;
        if (row[i] === "." || (x - 22) ** 2 / 192 + (y - 17) ** 2 / 158 > 1) continue;
        if (Math.abs(d) < 1.9 || Math.abs(d - 5) < .6) dot(x, y, "W");
        else if (Math.abs(d) < 3.2 && row[i] !== "W") dot(x, y, "n");
      }
    });
    return canvas;
  };
})();
return roadmirror_16bit;
},
function(){
const barricade_16bit = (() => {
  // バリケード　12fps・30コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", W: "#fffef9", M: "#86122b", E: "#c21734",
    J: "#aa5128", O: "#e95108", T: "#ff8912", G: "#ffb91d",
    Y: "#ffec76", I: "#ffdf9e", F: "#fff2ce"
  };

  const works = { x: -3, y: 4, rows: [
    "........KKKKKKKK.......................KKKKKKKK........",
    ".......KKKKKKKKKK.....................KKKKKKKKKK.......",
    "......KKKBBBBBBKKK...................KKKBBBBBBKKK......",
    ".....KKKBAAAAAABKKK.................KKKBAAAAAABKKK.....",
    "...KKKKDSSSSSSSBDKKKKKKKKKKKKKKKKKKKKKDSSSSSSSBDKKKK...",
    "..KKKKKDSSSSSSSBDKKKKKKKKKKKKKKKKKKKKKDSSSSSSSBDKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKBBYYYYYYYBBBBBBBYYYYYYYBBBBBBBYYYYYYYBBBBBBBYYYKKK.",
    ".KKKBYYYYYYYBBBBBBBYYYYYYYBBBBBBBYYYYYYYBBBBBBBYYYYKKK.",
    ".KKKGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGKKK.",
    ".KKKGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGGKKK.",
    ".KKKGGGGGDBBBDDDGGGGGGGDDDDDDDGGGGGGGDDDDBBBGGGGGGGKKK.",
    ".KKKGGGGDWWWSDDGGGGGGGDDDDDDDGGGGGGGDDDDWWWSGGGGGGDKKK.",
    ".KKKGGGDDKSSSKGGGGGGGDDDDDDDGGGGGGGDDDDDKSSSKGGGGDDKKK.",
    ".KKKGGDDDDSSSGGGGGGGDDDDDDDGGGGGGGDDDDDDDSSSGGGGDDDKKK.",
    ".KKKGDDDDDDKGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGKGGGGDDDDKKK.",
    ".KKKDDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDKKK.",
    ".KKKDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDDDGGGGGGGDDDDDDKKK.",
    ".KKKKKKKKGGGGGGGKKKKKKKGGGGGGGKKKKKKKGGGGGGGKKKKKKKKKK.",
    ".KKKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJKKK.",
    ".KKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJJJJJJKKKKKKKJJKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKGYGGGJJSSSSBKKKKKKKKKKKKKKKKKKGYGGGJJBSSSBKKKKK..",
    "...KKKGYGGGJJBSSSBBKKKKKKKKKKKKKKKKKGYGGGJJBSSSBBKKK...",
    "...KKJGYGGJJKBSSSBBKK............KKJGYGGJJKBSSSBBKK....",
    "...KKJGYGGJJKBSSSSBKKK...........KKJGYGGJJKBBSSSBKKK...",
    "...KKJYGGGJJKKBSSSBBKK...........KKJYGGGJJKKBSSSBBKK...",
    "...KKGYGGGJJKKBSSSBBKK...........KKGYGGGJJKKBSSSBBKK...",
    "..KKKGYGGGJJKKBSSSSBKKK.........KKKGYGGGJJKKBBSSSBKKK..",
    "..KKJGYGGJJKKKKBSSSBBKK.........KKJGYGGJJKKKKBSSSBBKK..",
    "..KKJGYGGJJKKKKBSSSBBKK.........KKJGYGGJJKKKKBSSSBBKK..",
    "..KKJGYGGJJKKKKBSSSBBKK.........KKJGYGGJJKKKKBSSSBBKK..",
    "..KKJYGGGJJKKKKBBSSSBKKK........KKJYGGGJJKKKKBBSSSBKKK.",
    ".KKKGYGGJJJKKKKKDDDDDDKKK......KKKGYGGJJJKKKKKBDDDDDKKK",
    "KKKBBBBBBJKKKKKDDDDDDDDKK.....KKKBBBBBBJKKK.KKDDDDDDDKK",
    "KKDDDDDDDDKK.KKKDDDDDDKKK.....KKDDDDDDDDKK..KKKDDDDDKKK",
    "KKDDDDDDDDKK..KKKKKKKKKK......KKDDDDDDDDKK...KKKKKKKKK.",
    "KKKDDDDDDKKK...KKKKKKKK.......KKKDDDDDDKKK....KKKKKKK..",
    ".KKKKKKKKKK....................KKKKKKKKKK..............",
    "..KKKKKKKK......................KKKKKKKK..............."
  ] };

  const lens = { x: 4, y: -2, rows: [
    "....KKK....",
    "...KEEEK...",
    "..KOOOOOK..",
    ".KOIIIOOOK.",
    ".KIIGGIOOK.",
    "KMOTGGTTOMK",
    "KMOTGGTTOMK",
    "KMOTTTTTOMK",
    ".KMOOOOOMK.",
    ".KMMEEEMMK.",
    "..KMMMMMK..",
    "...KMMMK...",
    "....KKK...."
  ] };

  const lit = { x: 4, y: -2, rows: [
    "....KKK....",
    "...KTTTK...",
    "..KGGGGGK..",
    ".KGWWFGGGK.",
    ".KFWWFFGGK.",
    "KJGFWWWGGJK",
    "KJYYWWWYYJK",
    "KJYYWWWYYJK",
    ".KYYYYYYYK.",
    ".KJJTTTJJK.",
    "..KJJJJJK..",
    "...KJJJK...",
    "....KKK...."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    paint(works);
    for (let i = 0; i < 2; i++) {
      const u = (t + i * 15) % 30, x = 31 * i;
      paint(u < 11 ? lit : lens, x);
      if (u < 11) {
        span(6 + x, 7, 7, "G");
        if (u > 1 && u < 9) shine(x + 9, 4, 3);
      }
    }
    return canvas;
  };
})();
return barricade_16bit;
},
function(){
const manhole_16bit = (() => {
  // マンホールのふた　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#31354e", B: "#4d6079", S: "#8698ad",
    A: "#afc7d3", C: "#daefff"
  };

  const rim = { x: -2, y: 3, rows: [
    "......................KKKKKKKKK......................",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKKKDDDDDDDKKKKKKKKKK.............",
    "...........KKKKKKDDDDDDDDDDDDDDDDDDDKKKKKK...........",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.........",
    "........KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK........",
    "......KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK......",
    ".....KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.....",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDSSSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKDDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK.",
    ".KKKDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBKKK.",
    "..KKKDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBKKK..",
    "...KKDDDDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKK...",
    "...KKKDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKKK....",
    ".....KKKKDDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDDBBKKKK.....",
    "......KKKKDDDDDDBBBBBBBBBBBBBBBBBDDDDDDDDDDKKKK......",
    "........KKKKDDDDBBBBBSSSSSSBBBBBBDDDDDDDDKKKK........",
    ".........KKKKKDDBBBBBSSSSSSBBBBBBDDDDDDKKKKK.........",
    "...........KKKKKKDDDDSSSSSSDDDDDDDDDKKKKKK...........",
    ".............KKKKKKKKKKDDDDDDDKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKK......................"
  ] };

  const lid = { x: -2, y: -1, rows: [
    ".....................KKKKKKKKKK......................",
    "...............KKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKKAAAAAAASKKKKKKKKKK.............",
    "..........KKKKKKAAACCCCCCCCAAAAAAAASKKKKKK...........",
    "........KKKKKAAACCCAAAADDDDDDDAAAAAAAASKKKKK.........",
    ".......KKKKAAACCCCCDDDDDDDDDDDDDDDDBAAAASKKKK........",
    "......KKKAACCCCCCDDDDDDBBBBBBBDDDDDDDDAAAASKKKK......",
    ".....KKKACCCCCCDDDBBBBBBDDAADDBBBBBDDDDDBAASKKKK.....",
    "....KKKAACCCDDDBBABBBBBBAADDAABBBBBBBBDDDDAASSKKK....",
    "...KKKAAABDDDBBBDDAABBAADDBBDDAABBAADDBBDDDBASSKKK...",
    "..KKKAAADDDBBBBBBBDDAADDBBBBBBDDAADDBBBBBBDDDASSKK...",
    "..KKAAABDDBABBBBBBAADDAABBBBBBAADDAABBBBBBBDDBASKKK..",
    ".KKKAABDDBDDAABBAADDBBDDDDDDDADDBBDDAABBAADBDDBSSKKK.",
    ".KKAAADDBBBBDDAADDBBBBDDDSSSDDDBBBBBDDAADDBBBDDASSKK.",
    "KKKAABDBKKKBSSDDSSBBBDSSSSSSSSSDBBBBSSDDSSKKKBDBSSKK.",
    "KKAAABDKKKKKDDBBDDSSDSSSSBBBSSSSDBSSDDBBDKKKKKDBASKKK",
    "KKAABDDKKDDKBBBBBBDDSSBBBDDDBBBSSDDDBBBBBKKDDKDDBSSKK",
    "KKAABDBKKDDKBBBBBBSDSSBBDDDDDBBSSDSSBBBBBKKDDKBDBSSKK",
    "KKAABDBKKDDKSSBBSSDDSBBDDDDDDDBBSDDDSSBBSKKDDKBDBSSKK",
    "KKAABBBKKKKKDDSSDDBBDSBBDDDDDBBSDBBBDDSSDKKKKKBBBSSKK",
    "KKSABBDSKKKSSSDDSSBBBDBBBDDDBBBDBBBBSSDDSSKKKSDBBSSKK",
    "KKKAABDBSSSSDDBBDDSSBBDDDBBBDDDSBBSSDDBBDDSSSBDBSSKKK",
    ".KKSABBBBSDDBBBBBBDDSSDDDDDDDBDDSSDDBBBBBBDDBBBBSSKK.",
    ".KKSAABBBDSSBBBBBBSSDDSSBBBBBBSSDDSSBBBBBBSSBBBSSSKK.",
    ".KKKSABBDBDDSSBBSSDDBBDDSSBBSSDDBBDDSSBBSSDBDBBSSKKK.",
    "..KKKSABBBBBDDSSDDBBBBBBDDSSDDBBBBBBDDSSDDBBBBSSKKK..",
    "...KKSSABBBBBSDDSSBBBBBBSSDDSSBBBBBBSSDDBBBBBSCSKK...",
    "...KKKSSABBBBBBBDDSSBBSSDDBBDDSSBBSSDDBBBBBBSCSKKK...",
    "....KKKSSAABBBBBBBDDSSDDBBBBBBDDSSDDBBBBBBSCCSKKK....",
    ".....KKKKSSABBBBBBBBBDSSBBBBBBSSBBBBBBBBBSCSKKKK.....",
    "......KKKKSSSAABBBBBBBBBBBBBBBBBBBBBBBSSSSSKKKK......",
    "........KKKKSSSSABBBBBBBBBBBBBBBBBBBSSSSSKKKK........",
    ".........KKKKKSSSSSSSSABBBBBBBSSSSSSSSSKKKKK.........",
    "...........KKKKKKSSSSSSSSSSSSSSSSSSSKKKKKK...........",
    ".............KKKKKKKKKKSSSSSSSKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 54;
    paint(rim);
    const lift = 4 * pulse(t, 7, 14, 17, 21) + 2 * pulse(t, 21, 23, 24, 27) + pulse(t, 30, 33, 33, 35);
    lid.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = lid.x + i, y = lid.y + j;
        const rise = Math.round(lift * (1 - x / 48));
        if (rise && row[i] !== ".") {
          for (let h = 0; h < rise; h++) dot(x, y - h, "D");
        }
        dot(x, y - rise, row[i]);
      }
    });
    return canvas;
  };
})();
return manhole_16bit;
},
function(){
const guardrail_16bit = (() => {
  // ガードレール　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const rail = { x: -2, y: 4, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK.",
    ".KKWSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBWKK.",
    "KKKASSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBKKK",
    "KKSAASSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBCSBKK",
    "KKSAASSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBCSBKK",
    "KKSAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBCBBKK",
    "KKSSASSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBKK",
    "KKSSASSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBKK",
    "KKSSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBKK",
    "KKSSASSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBKK",
    "KKSSSSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBBBBKK",
    "KKSASSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBKK",
    "KKBSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBKK",
    "KKBBSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBKK",
    "KKKBBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBKKK",
    ".KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const post11 = { x: 5, y: -3, rows: [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKWWWKKKK.",
    "KKKWWWWWWWKKK",
    "KKSSSWWWSSSKK",
    "KKKSSSSSSSKKK",
    ".KKACSSSBBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKAAAAABKKK.",
    ".KKKKBBBKKK..",
    "..KKKKKKKK...",
    "....KKKKK...."
  ] };

  const post39 = { x: 33, y: -3, rows: [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKWWWKKKK.",
    "KKKWWWWWWWKKK",
    "KKSSSWWWSSSKK",
    "KKKSSSSSSSKKK",
    ".KKACSSSBBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKSSSSSSBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKACCAABBKK.",
    ".KKAAAAABKKK.",
    ".KKKKBBBKKK..",
    "..KKKKKKKK...",
    "....KKKKK...."
  ] };

  const bolts = { x: 9, y: 8, rows: [
    ".BBB.........................BBB.",
    "CWWS........................CWWS.",
    "DSSSD.......................DSSSD",
    ".SSS.........................SSS.",
    "..D...........................D..",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".BBB.........................BBB.",
    "AAAS........................AAAS.",
    "DSSSD.......................DSSSD",
    ".SSS.........................SSS.",
    "..D...........................D.."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(post11);
    paint(post39);
    paint(rail);
    for (let y = 7; y < 12; y++) {
      const x = Math.round(1.55 * t - 10 - (y - 7) * .7);
      for (let d = 0; d < 9; d++) {
        if (x + d >= 5 && x + d <= 45 && (d < 5 || d > 6)) dot(x + d, y, "W");
      }
    }
    paint(bolts);
    if (t >= 14 && t < 18) shine(10, 9, 2);
    if (t >= 32 && t < 36) shine(38, 9, 2);
    return canvas;
  };
})();
return guardrail_16bit;
},
function(){
const swing_16bit = (() => {
  // ブランコ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", J: "#aa5128", G: "#ffac20",
    I: "#ffdf9e", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };

  const bars = { x: -3, y: -3, rows: [
    "................KKKKK...........KKKKK.................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKKKKKKKKKJJJKKKKKKKKKKKKKJJJKKKKKKKKKKKK......",
    "......KKKBBBbbbbJWWGJbbbbbbbbbbbJWWGJbbbbBBBbbKKK.....",
    ".....KKKCCCAnnnnJWWGJnndddddddddJWWGJdddCCCAddbKKK....",
    ".....KKaDAAADcccJGGGJcccccccccccJGGGJcccDAAADbbaKK....",
    ".....KKKaAAAbbbbJGGGJbbbbbbbbbbbJGGGJbbbbAAAbbaKKK....",
    "......KKKaDaaaaaJGGGJaaaaaaaaaaaJGGGJaaaaaDaaaKKK.....",
    "......KKKdcccbKKJJJJJKKKKKKKKKKKJJJJJKKKKdcccbKKK.....",
    "......KKcdccbbbKKJJJKKKKKKKKKKKKKJJJKKKKcdccbbbKK.....",
    "......KKcdccbbbKKKKKKK.........KKKKKKKKKcdccbbbKK.....",
    "......KKcdccbbbKKKKKK...........KKKKK.KKcdccbbbKK.....",
    "......KKdcccbbbKK.....................KKdcccbbbKK.....",
    "......KKdcccbbbKK.....................KKdcccbcbKK.....",
    "......KKdcccbcbKKK....................KKdcccbcbKKK....",
    ".....KKKdcccbcbbKK...................KKKdcccbcbbKK....",
    ".....KKcdccbbcbbKK...................KKcdccbbcbbKK....",
    ".....KKcdccbbcbbKK...................KKcdccbbcbbKK....",
    ".....KKcdccbbcbbKK...................KKcdccbbcbbKK....",
    ".....KKcdccbbcbbKK...................KKcdccbbbcbKK....",
    ".....KKdcccbbbcbKKK..................KKdcccbbbcbKKK...",
    ".....KKdcccbbbcbbKK..................KKdcccbbbcbbKK...",
    "....KKKdcccbbbcbbKK.................KKKdcccbbbcbbKK...",
    "....KKcdccbKbbcbbKK.................KKcdccbKbbcbbKK...",
    "....KKcdccbKKbcbbKK.................KKcdccbKKbcbbKK...",
    "....KKcdccbKKbcbbKK.................KKcdccbKKbbcbKK...",
    "....KKcdccbKKbbcbKK.................KKcdccbKKbbcbKK...",
    "....KKdcccbKKbbcbKKK................KKdcccbKKbbcbKKK..",
    "....KKdcccbKKbbcbbKK................KKdcccbKKbbcbbKK..",
    "...KKKdcccbKKbbcbbKK...............KKKdcccbKKbbcbbKK..",
    "...KKcdccbbKKKbcbbKK...............KKcdccbbKKKbcbbKK..",
    "...KKcdccbDDDDDDDDKK...............KKcdccbDDDDDDDbKK..",
    "...KKcdccbDDDDDDDDKK...............KKcdccbDDDDDDDbKK..",
    "...KKcdccbDDDDDDDDKKK..............KKcdccbDDDDDDDbKKK.",
    "...KKdcccbKKKKbbcbbKK..............KKdcccbKKKKbbcbbKK.",
    "...KKdcccbKKKKKbcbbKK..............KKdcccbKKKKKbcbbKK.",
    "..KKKdcccbKK.KKbcbbKK.............KKKdcccbKK.KKbcbbKK.",
    "..KKcdccbbKK.KKbcbbKK.............KKcdccbbKK.KKbcbbKK.",
    "..KKcdccbKKK.KKbbcbKK.............KKcdccbKKK.KKbbcbKK.",
    "..KKcdccbKK..KKbbcbKKK............KKcdccbKK..KKbbcbKKK",
    "..KKcdccbKK..KKbbcbbKK............KKcdccbKK..KKbbcbbKK",
    "..KKcdccbKK..KKKbcbbKK............KKcdccbKK..KKKbcbbKK",
    "..KKdcccbKK...KKbbbbKK............KKdcccbKK...KKbbbbKK",
    ".KKKdcccbKK...KKbbbbKK...........KKKdcccbKK...KKbbbbKK",
    ".KKcdccbbKK...KKKKKKKK...........KKcdccbbKK...KKKKKKKK",
    ".KKcdccbKKK....KKKKKK............KKcdccbKKK....KKKKKK.",
    "KKKDDDDDKKK.....................KKKDDDDDKKK...........",
    "KKDDDDDDDKK.....................KKDDDDDDDKK...........",
    "KKDDDDDDDKK.....................KKDDDDDDDKK...........",
    "KKKDDDDDKKK.....................KKKDDDDDKKK...........",
    ".KKKKKKKKK.......................KKKKKKKKK............",
    "..KKKKKKK.........................KKKKKKK............."
  ] };

  const upright = { x: 30, y: 7, rows: [
    ".......KKKKK.",
    "......KdcccDK",
    "......KdcccDK",
    "......KdcccDK",
    "......KdcccDK",
    ".....KcdccDK.",
    ".....KdcccDK.",
    ".....KdcccDK.",
    ".....KdcccDK.",
    ".....KdcccDK.",
    ".....KdcccDK.",
    ".....KdcccDK.",
    "....KcdccDDK.",
    "....KcdccDK..",
    "....KdcccDK..",
    "....KdcccDK..",
    "....KdcccDK..",
    "....KdcccDK..",
    "....KdcccDK..",
    "....KdcccDK..",
    "...KcdccDK...",
    "...KcdccDK...",
    "...KcdccDK...",
    "...KdcccDK...",
    "...KdcccDK...",
    "...KdcccDK...",
    "...KdcccDK...",
    "..KcdccDK....",
    "..KcdccDK....",
    "..KcdccDK....",
    "..KcdccDK....",
    "..KdcccDK....",
    "..KdcccDK....",
    "..KdcccDK....",
    ".KcdccDDK....",
    ".KcdccDK.....",
    ".KDDDDDK.....",
    "KDDDDDDDK....",
    "KDDDDDDDK....",
    ".KDDDDDK.....",
    "..KKKKK......"
  ] };

  const seat = { x: 11, y: 31, rows: [
    ".....KKKKKKKKKKKKKKKKKKK.",
    "....KRRRRRRRRRRRRRRRRRRRK",
    "..KKRRRRRRRRRRRRRRRRRREMK",
    ".KRRRRRRRRRRRRRRRRRRREMMK",
    "KRPPIIIIIIPPPPPPPPPPEMMMK",
    "KRRRRRRRRRRRRRRRRRREMMMK.",
    "KMEEEEEEEEEEEEEEEEEMMMK..",
    "KMEEEEEEEEEEEEEEEEEMMK...",
    "KMMMMMMMMMMMMMMMMMMMK....",
    ".KKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const a = t * Math.PI / 20, swing = Math.sin(a);
    const dx = Math.round(-4 * swing), dy = Math.round(3 * swing - 4 * swing ** 2);
    paint(bars);
    for (const x of [15,31]) {
      stroke(x, 5, x + dx, 34 + dy, 3, "K");
      stroke(x, 5, x + dx, 34 + dy, 1, "A");
      for (let i = 1; i < 8; i++) {
        const u = x + Math.round(dx * i / 8), v = 5 + Math.round((29 + dy) * i / 8);
        span(u - 1, v, 3, "B");
        dot(u, v - 1, "W");
      }
    }
    stretch(seat, 23, 34, 1, 1 - .24 * swing, dx, dy);
    paint(upright);
    return canvas;
  };
})();
return swing_16bit;
},
function(){
const playgroundslide_16bit = (() => {
  // 滑り台　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", J: "#aa5128",
    G: "#ffb91d", Y: "#ffec76", I: "#ffdf9e"
  };

  const steps = { x: -2, y: -3, rows: [
    "........................KKKKKKK.......................",
    "......................KKKKKKKKKK......................",
    "............KKKKKKK..KKKKJJJJJKKK.....................",
    "...........KKKKKKKKKKKKGGGGGGGGKKK....................",
    "..........KKKJJJJJKKKKKJJJJJJJJJKKK...................",
    ".........KKKWWWWYYYYKKJJKKKKKKJJJKKK..................",
    "........KKKJYYYYYYYYKYYKKKKKKKKJGJKK..................",
    ".......KKKJJJJKKKJJGJYYKK....KKJGJKK..................",
    ".......KKJGGJKKKKKJGJJYKK....KKJGJKK..................",
    ".......KKJGGKKK.KKKGJJYKK....KKJGJKK..................",
    ".......KKJGGKK...KKGJJYKKKKKKKKJGJKK..................",
    ".......KKJGGKK...KKGJJYKKKKKKKKJGJKK..................",
    ".......KKJGGKK...KKGJJEEEEEEKKKJGJKK..................",
    ".......KKJGGKKK.KKKGJJEERRREEKKJGJKK..................",
    ".......KKJGGJKKKKKJGJJRRRRRRPEMJJJKK..................",
    ".......KKJGGJJKKKJJGJJPPPRRRRPEMJKKK..................",
    ".......KKKBBBJJJJJBBBPPPPPRRRRPEMKKK..................",
    ".......KKCCCAJJJJCCCAPRPPIPPRRREEMKK..................",
    ".......KKDAAADJJJDAAADPRPPIPPRRREMKKK.................",
    ".......KKKAAAJJJJJAAAPPRRPIPPPRREEMKK.................",
    "........KKSDRRRRRRRDRPPPRPPIPPRRREMKKK................",
    "........KKSCMMMMRRRRRRPPPRPPIPPRREEMKK................",
    ".......KKKCSSSAWMMMMMRRPPRPPPIPRRREEKKK...............",
    ".......KKSCAWWWAAADDMRRPPPRPPIPPRREEMKK...............",
    ".......KKSCAAADDDDDDMMRRPPPRPPIPRRREEKKK..............",
    "......KKKCDDDDDDDDDDSMMRRPPRPPPPPRREEMKK..............",
    "......KKSCDDDDDKKKKDSMMRRPPPRPPPPRRREEKKK.............",
    "......KKSCSSDDKKKKKDSSMMRRPPPMPPPPRRREMKK.............",
    ".....KKKCSSSDDKKKKKDSSSMMRRPPRPPPPPRREEKKK............",
    ".....KKSCSSDDDKKKKKAADSMMRRPPPRPPPPRRREEKK............",
    ".....KKSCSSDDKKAAAAAADDKMMRRPPRPPPPPRREEKKK...........",
    ".....KKSCSSAWWAAAAADDDDKKMMRPPPRPPPPRRREEKK...........",
    "....KKKCAWWWAAADDDDDDDDKKMMRRPPPMPPPPRREEKKKK.........",
    "....KKSCAAADDDDDDDDSSSDKKKMMRRPPRPPPPRRREEKKKKK.......",
    "....KKSDDDDDDDDKKKKSSSDKKKMMRRPPPRPPPPRREEEMKKKKKKKKK.",
    "...KKKCDDDDDKKKKKKKSSSDKKKKMMRRPPPMPPPRRREEEMMKKKKKKKK",
    "...KKSCSSDDKKKKKKKDSSSDKKKKKMMRRPPRPPPPRRREEEMMMMMMMKK",
    "...KKSCSSDDKKKKKKKDSSSDKK.KKMMRRPPPMPPPPRRRREEEEEEEMKK",
    "..KKKCSSSDDKKKKKKKAAASDKK.KKKMMRRPPRPPPPPRRRREEERRRMKK",
    "..KKSCSSDDDKKAAAAAAAASDKK..KKKMMRRRRRPPPPPRRRRRRRREMKK",
    "..KKSCSSAWWAAAAAAADDDSDKK...KKMMRRRRRRRPPPPPPRRRREEMKK",
    ".KKKCAWWWAAAADDDDDDDDSDKK...KKKMMRRRRRRRMPPPPPPPREEMKK",
    ".KKSCAAADDDDDDDDDDDDDDDKK....KKMMMRRRRIIIRRRRRRMEEMMKK",
    ".KKSCDDDDDDDDKKKKKKKKKKKK....KKKMMMMRRRRRIIIIRRMEMMKKK",
    "KKKCSDDDDKKKKKKKKKKKKKKK......KKKMMMMRRRRRRRRRRMMMKKK.",
    "KKSCSSDDDKKKKK.................KKKKMMMMRRRRMMMMMMKKK..",
    "KKSSSSDDKKK.....................KKKKKMMMMMMMMMMKKKK...",
    "KKDDDDDDKK........................KKKKKMMMMMMKKKKK....",
    "KKKKKKKKKK..........................KKKKKKKKKKKK......",
    ".KKKKKKKK.............................KKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 44;
    paint(steps);
    if (t < 30) {
      for (let j = 0; j < 4; j++) {
        const u = t - j;
        if (u < 0 || u > 26) continue;
        const x = Math.round(20 + .55 * u + Math.max(0, u - 21) * 1.1);
        const y = Math.round(14 + u - Math.max(0, u - 21) ** 2 / 8);
        stroke(x, y, x + (u > 22 ? 1 : 3), y - 1, 1, u > 23 || j > 1 ? "I" : "W");
      }
    }
    return canvas;
  };
})();
return playgroundslide_16bit;
},
function(){
const seesaw_16bit = (() => {
  // シーソー　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779", F: "#ffe6a9",
    a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
  };

  const foot = { x: 17, y: 19, rows: [
    "......KKKKK.......",
    ".....KDDDDDK......",
    ".....KDDDDDK......",
    "....KDDDDDDDK.....",
    "....KDDDDDDDK.....",
    "....KDDDDDDDK.....",
    "....KDDDDDDDDK....",
    "...KDDDDDDDDDK....",
    "...KDDDDDDDDDDK...",
    "...KDDDDDDDDDDK...",
    "..KDDDDDDDDDDDK...",
    "..KDDDDDDDDDDDDK..",
    "..KDDDDDDDDDDDDK..",
    "..KBBBBBBBBBBBBK..",
    ".KBSSSSSSSSSSSBBK.",
    "KBBSSSSSSSSSSSBBBK",
    ".KBBBBBBBBBBBBBBK.",
    "..KBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKK..."
  ] };

  const plank = { x: -2, y: 14, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK",
    "KKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJKK",
    "KKTIIFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITJJKK",
    "KKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJKK",
    "KKJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJKK",
    "KKJOTTTTTTTTTTOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJKK",
    "KKJOTTJJJJJJJTTTTTTTTTTTTTTTTTTTTOOOOOOOOOTTTTTOOJJJKK",
    "KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKKK",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const leftSeat = { x: -1, y: 13, rows: [
    "...KKKKKK...",
    "..KMMMMMMK..",
    ".KRPPPPPRRK.",
    "KMRRRRRRRRMK",
    "KMRRRRRRRRMK",
    ".KEEEEEEEMK.",
    "..KMMMMMMK..",
    "...KKKKKK..."
  ] };

  const rightSeat = { x: 39, y: 13, rows: [
    "...KKKKKK...",
    "..KMMMMMMK..",
    ".KRPPPPPRRK.",
    "KMRRRRRRRRMK",
    "KMRRRRRRRRMK",
    ".KEEEEEEEMK.",
    "..KMMMMMMK..",
    "...KKKKKK..."
  ] };

  const handle = { x: 7, y: 5, rows: [
    "..KKKKKKK..",
    ".KMEEEEEMK.",
    "KMWWWPPPPMK",
    "KMERRRREEMK",
    "KMMEEEEEMMK",
    ".KMMMMMMMK.",
    "..KKDAADK..",
    "...KDAADK..",
    "...KDAADK..",
    "...KDAADK..",
    "...KDAADK..",
    "...KDAADK..",
    "...KDDDDDK.",
    "...KDDDDDK.",
    "....KKKKK.."
  ] };

  const front = { x: 13, y: 19, rows: [
    "..........KKKKK..........",
    ".........KbAAAbK.........",
    "........KbCCCAAbK........",
    ".......KbCWWCCAABK.......",
    "......KbDACCCAAADBK......",
    "......KbDAAAAAAADBK......",
    ".....KbcDDAAAAADDbBK.....",
    ".....KbccDDAAADDcbBK.....",
    ".....KbccdDDDDDccbBK.....",
    "....KbccdddDDDcccbBBK....",
    "....KbccddcccccccbbBK....",
    "....KcccddccccccccbBK....",
    "....KccdddccccccccbBK....",
    "...KbccddcccccccccbBBK...",
    "...KcccddccccccccccbBK...",
    "..KbbbbbbbbbbbbbbbbbbbK..",
    ".KbnnnnnnnndddddddddddbK.",
    "KabccccccccccccccccccbbaK",
    ".KabbbbbbbbbbbbbbbbbbbaK.",
    "..KaaaaaaaaaaaaaaaaaaaK..",
    "...KKKKKKKKKKKKKKKKKKK..."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(foot);
    const tiltY = .36 * Math.sin(t * Math.PI / 32);
    for (const part of [plank, leftSeat, rightSeat]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          dot(x, j + part.y + Math.round((x - 25) * tiltY), row[i]);
        }
      });
    }
    for (const x of [12, 36]) {
      bend(handle, (j, y) => x - 12 + (18 - y) * tiltY * .6, Math.round((x - 25) * tiltY));
    }
    paint(front);
    return canvas;
  };
})();
return seesaw_16bit;
}
]);
