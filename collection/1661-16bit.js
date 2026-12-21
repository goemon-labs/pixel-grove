window.pixelBatch("1661-16bit",[
function(){
const jumprope_16bit = (() => {
  // なわとび　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", W: "#fffefb", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#883b20", J: "#ad531d",
    O: "#d97a12", T: "#f79f2a", G: "#ffc523", Y: "#ffed76"
  };

  const grip = { x: -7, y: -24, rows: [
    "....KKKKKKK....",
    "...KKKKKKKKK...",
    "..KKKMMMMMKKK..",
    ".KKKERRREEMKKK.",
    "KKKERPRRREEMKKK",
    "KKERWWPRRREEMKK",
    "KKERWWPRRREEMKK",
    "KKERWWPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKERPPPRRREEMKK",
    "KKEEEEEEEEEEMKK",
    "KKEEEEEEEEEEMKK",
    "KKEERRRRREEEMKK",
    "KKMMMMMMMMMMMKK",
    "KKKMDBBBBBDMKKK",
    ".KKDWWWAAAADKK.",
    ".KKDBSSSSBBDKK.",
    ".KKDDBBBBBDDKK.",
    ".KKKDHJJJHDKKK.",
    "..KKHGGGGGHKK..",
    "..KKHHJJJHHKK..",
    "..KKKHHHHHKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const phase = 2 * Math.PI * t / 52;
    const wave = Math.sin(phase);
    const bounce = Math.round(2 * wave);
    const rope = [];
    for (let i = 0; i <= 66; i++) {
      const u = i / 66;
      const x = Math.round(-17 * Math.cos(Math.PI * u) + 3 * wave * Math.sin(u * Math.PI));
      const y = Math.round(2 + 19 * Math.sin(Math.PI * u) + 2.35 * Math.sin(2 * Math.PI * u + phase) - 1.7 * wave);
      rope.push([x, y]);
    }
    for (const [x, y] of rope) disk(x, y, 3, "K");
    for (const [x, y] of rope) disk(x, y, 1, "O");
    for (let i = 0; i < rope.length; i++) {
      const [x, y] = rope[i];
      disk(x, y - 1, 1, i % 9 === 3 ? "T" : "G");
      if (i % 8 < 4) dot(x, y - 1, "Y");
    }
    tilt(grip, 0, 0, .17 + .115 * wave, -17, bounce);
    tilt(grip, 0, 0, -.19 - .115 * Math.sin(phase - 1), 17, -bounce);
    return canvas;
  };
})();
return jumprope_16bit;
},
function(){
const soccergoal_16bit = (() => {
  // サッカーゴール　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#445379", S: "#8ea4c4",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const frameGoal = { x: -26, y: -18, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBKK",
    "KKBSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK",
    "KKDWWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDWWBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDWWBDKK",
    "KKDWWBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWWBDKK",
    "KKDWWBDKK...........................KKDWABDKK",
    "KKDWCBDKK...........................KKDWABDKK",
    "KKDWCBDKK...........................KKDWABDKK",
    "KKDWCBDKK...........................KKDWABDKK",
    "KKDSCBDKK...........................KKDSABDKK",
    "KKDBCBDKK...........................KKDBABDKK",
    "KKDDBDDKK...........................KKDDBDDKK",
    "KKKDDDKKK...........................KKKDDDKKK",
    ".KKKKKKK.............................KKKKKKK.",
    "..KKKKK...............................KKKKK.."
  ] };

  const rearGoal = { x: -23, y: -12, rows: [
    ".....................................KK...........",
    "....................................KBBK..........",
    "....................................KABK..........",
    "....................................KBABK.........",
    ".....................................KABK.........",
    ".....................................KBABK........",
    "......................................KABK........",
    "......................................KBABK.......",
    ".......................................KABK.......",
    ".......................................KBABK......",
    "........................................KABK......",
    "........................................KBABK.....",
    ".........................................KABK.....",
    ".........................................KBAK.....",
    ".........................................KBABK....",
    "..........................................KBAK....",
    "..........................................KBABK...",
    "...........................................KBAK...",
    "...........................................KBABK..",
    "............................................KBAK..",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBABK.",
    "....KBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBK",
    "....KBWBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "...KBWBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBWWBK.",
    "..KWWBK.................................KKBWWBBK..",
    ".KWBBK................................KKBWWBBKK...",
    "KWBBK...............................KKBWWBBKK.....",
    "KBBK...............................KBWWBBKK.......",
    ".KK................................KBBBKK.........",
    "....................................KKK..........."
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
    const t = frame % 52;
    paint(rearGoal);
    function knot(i, j) {
      const timing = t - Math.abs(3.5 - i) * 1.5;
      const tension = pulse(timing, 3, 12, 13, 24) - .38 * pulse(timing, 21, 28, 29, 36);
      const shift = Math.round(3 * tension * Math.sin(Math.PI * i / 7) * Math.sin(Math.PI * j / 5));
      return [-20 + Math.round(5 * i + 1.58 * j) + shift, -12 + Math.round(j * 4.2) - Math.round(shift * .63)];
    }
    for (let j = 0; j <= 5; j++) {
      for (let i = 0; i <= 7; i++) {
        const [x, y] = knot(i, j);
        if (i < 7) stroke(x, y, ...knot(i + 1, j), 1, "S");
        if (j < 5) stroke(x, y, ...knot(i, j + 1), 1, "B");
        dot(x, y, "A");
      }
    }
    paint(frameGoal);
    return canvas;
  };
})();
return soccergoal_16bit;
},
function(){
const basketballhoop_16bit = (() => {
  // バスケットゴール　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", Q: "#104a64",
    a: "#15295e", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const board = { x: -25, y: -23, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSBBKKK",
    "KKDSSaacccccccccccccccccccccccccccccccccccccaaSBDKK",
    "KKDSaannnnnnnnnddddnnddddddddddddddddddddddccaaBDKK",
    "KKDSacnnnnnnnnddddnnndddddddddddddddddddddccccaBDKK",
    "KKDSacnnnnnnnddddnnndddddddddddddddddddddcccccaBDKK",
    "KKDSacnnnnnnddddnnndddddddddddddddddddddccccccaBDKK",
    "KKDSacnnnnndddQWWWWWWWWWWWWWWWWWWWWWQddcccccccaBDKK",
    "KKDSacnnnnddddQWWWWWWWWWWWWWWWWWWWWWQdccccccccaBDKK",
    "KKDSacnnnddddnQWWddddddddddddddcccWWQcccccccccaBDKK",
    "KKDSacnnddddnnQWWdddddddddddddccccWWQcccccccccaBDKK",
    "KKDSacnddddnnnQWWddddddddddddcccccWWQcccccccccaBDKK",
    "KKDSacddddnnndQWWddddddddddcccccccWWQcccccccccaBDKK",
    "KKDSacdddnnnddQWWdddddddddccccccccWWQcccccccccaBDKK",
    "KKDSacdddnndddQWWddddddddcccccccccWWQcccccccccaBDKK",
    "KKDSacddddddddQWWdddddddccccccccccWWQcccccccccaBDKK",
    "KKDSacddddddddQWWddddddcccccccccccWWQcccccccccaBDKK",
    "KKDSacddddddddQWWddddcccccccccccccWWQcccccccccaBDKK",
    "KKDSacddddddddQWWdddccccccccccccccWWQcccccccccaBDKK",
    "KKDSacddddddddQWWWWWWWWWWWWWWWWWWWWWQcccccccccaBDKK",
    "KKDSacddddddddQQQQQQBDDDDDDDDDBQQQQQQcccccccccaBDKK",
    "KKDSacddddddddddddddBDDDDDDDDDBcccccccccccccccaBDKK",
    "KKDSaaddddddddddddddBDDDDDDDDDBccccccccccccccaaBDKK",
    "KKDBSaAAAAAAAAAAAAAABDDDDDDDDDBAAAAAAAAAAAAAAaBBDKK",
    "KKKDBSaaaaaaaaaaaaaaBDDDDDDDDDBaaaaaaaaaaaaaaBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const rim = { x: -16, y: -3, rows: [
    "............KKKKKKKKK............",
    ".......KKKKKEEEEEEEEEKKKKK.......",
    ".....KKEEEEPPPPPPPPPRREEEEKK.....",
    "...KKERRRRRMMMMMMMMMMMRRRRREKK...",
    "..KMRREMMMMMMMMMMMMMMMMMMMERRMK..",
    ".KMMMMMMMMKKKKKKKKKKKKKMMMMMMMMK.",
    "KMMMMMKKKK.............KKKKMMMMMK",
    "KMMMMKK...................KKMMMMK",
    "KMMMRREKKKK...........KKKKERRMMMK",
    ".KMMMERRRRRKKKKKKKKKKKRRRRREMMMK.",
    "..KKMMMEEEERRRRRRRRRRREEEEMMMKK..",
    "....KKMMMMMMEEEEEEEEEMMMMMMKK....",
    "......KKKKKMMMMMMMMMMMKKKKK......",
    "...........KKKKKKKKKKK..........."
  ] };

  const netting = { x: -14, y: 4, rows: [
    ".B.........................B.",
    "BWB.......................BWB",
    "BWB.B...................B.BWB",
    ".BWBCB.................BCBWB.",
    ".BWBBCB...B.B...B.B...BCBBWB.",
    ".BWBBCB..BCBCB.BCBCB..BCBBWB.",
    "..BWBBCB..BCCB..BCB..BCBBWB..",
    "..BWB.BCB.BCCB.BCCB..BCBBWB..",
    "..BWB.BCBBBCCBBBCBCBBCB.BWB..",
    "...BWB.BCBCBBCBCBBCBCB.BWB...",
    "...BWB.BCBCB.BCB..BCCB.BWB...",
    "...BWB..BCB.BCBCB.BCB..BWB...",
    "...BWB.BCBCBBCBCBBCBCB.BWB...",
    "...BWB.BCBBCCB.BCCBBCB.BWB...",
    "....BWBCB..BCB.BCCB.BCBBWB...",
    "....BWCB..BCCB.BCCB..BCWB....",
    "....BWCB..BCBCBCBCB..BCWB....",
    "....BCBBBBCBBBCBBBCBBBBCB....",
    "....BCCCCCCCCCCCCCCCCCCCB....",
    ".....BBBBBBBBBBBBBBBBBBB....."
  ] };

  const lip = { x: -16, y: 1, rows: [
    ".KKK.........................KKK.",
    "KRRRK.......................KRRRK",
    "KRRRRK.....................KRRRRK",
    "KRRRRRKK.................KKRRRRRK",
    "KRRPPRRRKKKK.........KKKKRRRRRRRK",
    "KMRRPPPRRRRRKKKKKKKKKRRRRRRRRRRMK",
    ".KMRRRPPPPPRRRRRRRRRRRRRRRRRRRMK.",
    "..KMMRRRRRPPPPPRRRRRRRRRRRRRMMK..",
    "...KKMMMMRRRRRRRRRRRRRRRMMMMKK...",
    ".....KKKKMMMMMMMMMMMMMMMKKKK.....",
    ".........KKKKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const t = frame % 50;
    const hit = pulse(t, 6, 12, 14, 22);
    const wind = pulse(t, 9, 17, 19, 29) - .48 * pulse(t, 25, 31, 33, 42);
    const y = Math.round(2 * hit);
    paint(board);
    paint(rim, 0, y);
    bend(netting, (_, row) => (row - 6) * .22 * wind, y);
    paint(lip, 0, y);
    return canvas;
  };
})();
return basketballhoop_16bit;
},
function(){
const vaultingbox_16bit = (() => {
  // 跳び箱　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#594035", S: "#7081a7",
    A: "#9fb7dc", C: "#dbecff", W: "#fffefa", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", T: "#ec9345", I: "#ffd588"
  };

  const tiers = { x: -26, y: -13, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKOAATTTTTTTTTTTTTTTTTTTTTTTTTTTTAAHDKK.......",
    ".......KKBWABTTTTTTTTJKKKKKKJTTTTTTTTTTBWABDKK.......",
    "......KKKBAABOIIIIIIJKKKKKKKKJOOOOOOOOOBAABDKKK......",
    "......KKDBDABOOOOOOOJKKKKKKKKJOOOOOOOOOBDABHDKK......",
    "......KKDBAABOOOOOOOJJKKKKKKJJOJJJJJJJOBAABHDKK......",
    "......KKDOBBOOOOOOOOOJTTTTTTJOOOOOOOOOOOBBHHDKK......",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".....KKOAATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAAHDKK.....",
    ".....KKBWABTTTTTTTTTTJKKKKKKJTTTTTTTTTTTTBWABDKK.....",
    "....KKKBAABOIIIIIIIIJKKKKKKKKJOOOOOOOOOOOBAABDKKK....",
    "....KKDBDABOOOOOOOOOJKKKKKKKKJOOOOOOOOOOOBDABHDKK....",
    "....KKDBAABOOOOOOOOOJJKKKKKKJJOJJJJJJJJJOBAABHDKK....",
    "....KKDOBBOOOOOOOOOOOJTTTTTTJOOOOOOOOOOOOOBBHHDKK....",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "...KKOAATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAAHDKK...",
    "...KKBWABTTTTTTTTTTTTJKKKKKKJTTTTTTTTTTTTTTBWABDKK...",
    "..KKKBAABOIIIIIIIIIIJKKKKKKKKJOOOOOOOOOOOOOBAABDKKK..",
    "..KKDBDABOOOOOOOOOOOJKKKKKKKKJOOOOOOOOOOOOOBDABHDKK..",
    "..KKDBAABOOOOOOOOOOOJJKKKKKKJJOJJJJJJJJJJJOBAABHDKK..",
    "..KKDOBBOOOOOOOOOOOOOJTTTTTTJOOOOOOOOOOOOOOOBBHHDKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKOAATTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTAAHDKK.",
    ".KKBWABTTTTTTTTTTTTTTJKKKKKKJTTTTTTTTTTTTTTTTBWABDKK.",
    "KKKBAABOIIIIIIIIIIIIJKKKKKKKKJOOOOOOOOOOOOOOOBAABDKKK",
    "KKDBDABOOOOOOOOOOOOOJKKKKKKKKJOOOOOOOOOOOOOOOBDABHDKK",
    "KKDBAABOOOOOOOOOOOOOJJKKKKKKJJOJJJJJJJJJJJJJOBAABHDKK",
    "KKDOBBOOOOOOOOOOOOOOOJTTTTTTJOOOOOOOOOOOOOOOOOBBHHDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const pad = { x: -19, y: -24, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK.....",
    "...KKKWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK....",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK...",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAKKK..",
    "KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAKKK.",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAKKK",
    "KKAAWWCWWWWWWWWWWWWWWWWWWWWWWWWCCCSSABKK",
    "KKAAACCWWWWWWWWWWWWWWWWWCCCCCCCCCSSSABKK",
    "KKBAAACCCCCCCCCCCCCCCCCCCCCCCCCCSSSABBKK",
    "KKBBAAAAAAAAAAAAAAAAAAAAAAAAAAASSSABBBKK",
    "KKKBBAASSSSSSSSSSSSSSSSSSSSSSAASSABBBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 44;
    const recoil = pulse(t, 5, 14, 15, 21) - .25 * pulse(t, 21, 25, 26, 32);
    paint(tiers);
    stretch(pad, 0, -10, 1 + .05 * recoil, 1 - .32 * recoil);
    return canvas;
  };
})();
return vaultingbox_16bit;
},
function(){
const gymrings_16bit = (() => {
  // つり輪　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#1c1f3e", B: "#344978", S: "#5376a9",
    A: "#9bb8e4", H: "#7e3823", O: "#cd702f", T: "#ec9345",
    Y: "#fff393", I: "#ffd588", F: "#fff1c0", a: "#1b2b61"
  };

  const strap = { x: -5, y: -23, rows: [
    "...KKKKK...",
    "..KDBBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    ".KAAAAAADK.",
    "KDAaaaaaADK",
    "KDSaaaaaBDK",
    "KDBaaaaaBDK",
    "KDDBBBBBDDK",
    ".KDDDDDDDK.",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDSBBDK..",
    "..KDBBBDK..",
    "..KDBBBDK..",
    "..KDDDDDK..",
    "...KKKKK..."
  ] };

  const loop = { x: -11, y: 1, rows: [
    ".......KKKKKKKKK.......",
    ".....KKIIIIIIIIIK......",
    "....KIIIIIIIIIIIOK.....",
    "...KIIFIIIIIIIIIOOK....",
    "..KIIFFIIIHHHIIITTOK...",
    ".KIIFFIIHHHHHHHHTTTOK..",
    ".KIFFIIHHHKKKHHHHTTOOK.",
    "KIIIIIHHKK...KKHHHTTOK.",
    "KIIIIHHK.......KHHTTOK.",
    "KIIIIHK.........KHHTTOK",
    "KIIIHHK.........KHHTTOK",
    "KIIIHK...........KHTTOK",
    "KOTTHK...........KHTTOK",
    "KOTTHK...........KHTTOK",
    "KHOTTHK.........KHTTOHK",
    ".KOTTHK.........KHTTOK.",
    ".KOOTTHK.......KHTYYOK.",
    ".KHOTTTHKK...KKHTYYOHK.",
    "..KHOTTTTHKKKHTTYYOHK..",
    "...KHOOTTTTTTTYYYOHK...",
    "....KHOOOTTTTTOOOHK....",
    ".....KHHHOOOOOHHHK.....",
    "......KKKHHHHHKKK......",
    ".........KKKKK........."
  ] };

  const tie = { x: -4, y: -2, rows: [
    "..KKKKK..",
    ".KDaaaDK.",
    "KDAAAASDK",
    "KDBBBBaDK",
    "KDBBBBaDK",
    "KDaBBaaDK",
    "KDDaaaDDK",
    ".KDDDDDK.",
    "..KKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 52;
    for (const side of [-1, 1]) {
      const f = Math.sin(t * Math.PI / 26 - side * .19);
      const dx = side * 14;
      const shift = Math.round(f * 2.5);
      bend(strap, (_, y) => dx + (y + 22) * f * .10, 0);
      paint(loop, dx + shift, -Math.round(f * f));
      paint(tie, dx + Math.round(2.6 * f));
    }
    return canvas;
  };
})();
return gymrings_16bit;
},
function(){
const startingblock_16bit = (() => {
  // スターティングブロック　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffbf24",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff"
  };

  const track = { x: -25, y: -8, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".....KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "....KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "..KKKKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKK",
    ".KKKKBSCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKKBSSCCCADDDADDDADDDADDDADDDADDDADDDADDDADDDAAABBKK",
    "KKBSCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKK",
    "KKSCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBBBBKK",
    "KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSBBBKKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK.",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBBKK..",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBKKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const rear = { x: -6, y: -22, rows: [
    "............KKKKKKKKKKKKKKKKKK.",
    "...........KKKKKKKKKKKKKKKKKKKK",
    "..........KKKBBBBBBBBBBBBBBBBKK",
    "..........KKBAAAAAAAAAAAAAAABKK",
    ".........KKKAADDDDDDDDDDDAABDKK",
    "........KKKBADaccccccccaDAABDKK",
    "........KKBAAaccdddddcaDAABSDKK",
    ".......KKKAADaccccccccaDAABSDKK",
    "......KKKAAAaccccccccaDAABSSDKK",
    "......KKBAAaccbbbbbbbaDAABSSDKK",
    ".....KKKAADaccccccccaDAABSSSDKK",
    "....KKKAAAaccccccccaaDABBSSSDKK",
    "...KKKBAADccbbbbbbSSSAABSSSSDKK",
    "...KKBAADccccccccAAASSBBSSSSDKK",
    "..KKKAAAacccccccAAAAASSSSSSSDKK",
    ".KKKAAADcccccccDSAGGGSSDSSSSDKK",
    ".KKBAAAaaaaaaaaDSSGGGSSDSSSSDKK",
    "KKKAAADDDDDDDDDDDSSSSSDDDDDDDKK",
    "KKBBBBBBBBBBBBBBDDSSSDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKDDDDDKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKDDDKKKKKKKKK.",
    "................KKKKKKK........",
    ".................KKKKK........."
  ] };

  const pedal = { x: -22, y: -2, rows: [
    ".........KKKKKKKKKKKKKKK..",
    "........KKKKKKKKKKKKKKKKK.",
    ".......KKKDDDDDDDDDSSSDKK.",
    ".......KKDAAAAAAAAAAASSKKK",
    "......KKKAABcccccDAGGSSDKK",
    "......KKDAABcccccDAGGSSDKK",
    ".....KKKAABddddddDDSSSDDKK",
    ".....KKDAABcccccccDDDDDKKK",
    "....KKKAABcccccccbBDDDDKK.",
    "....KKDAABbbbbbbcbAASSDKK.",
    "...KKKAABccccccccBADSSDKK.",
    "...KKDAABcccccccbBADSSDKK.",
    "..KKKAABbbbbbbbcBAASSSDKK.",
    "..KKDAABcccccccbBADSSSDKK.",
    ".KKKAABccccccccBBADSSSDKK.",
    ".KKDAABbbbbbbbbBADSSSSDKK.",
    "KKKAABBBBBBBBBBBADSSSSDKK.",
    "KKDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 52;
    const advance = pulse(t, 3, 18, 22, 40);
    paint(rear);
    paint(track);
    tilt(pedal, -2, 3, -.18 * advance, Math.round(12 * advance));
    return canvas;
  };
})();
return startingblock_16bit;
},
function(){
const hulahoop_16bit = (() => {
  // フラフープ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", M: "#7a1536", R: "#f33743",
    P: "#ff7f7d", J: "#ad531d", G: "#ffc523", Y: "#ffed76",
    V: "#124135", U: "#43b746", L: "#b1ed58", a: "#1b2b61",
    c: "#198be8", d: "#55cdff"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const turn = 2 * Math.PI * t / 52;
    const tilt = .32 * Math.sin(turn);
    const radius = 15 + Math.cos(turn) * 2;
    const bands = [["M", "R", "P"], ["J", "G", "Y"], ["a", "c", "d"], ["V", "U", "L"]];
    for (let y = -24; y <= 24; y++) {
      for (let x = -26; x <= 26; x++) {
        const v = (y - x * tilt) / radius;
        const u = x / 21;
        const dist = Math.hypot(u, v);
        const width = (dist - 1) * (radius + (21 - radius) * Math.abs(u));
        if (Math.abs(width) > 4.65) continue;
        const a = Math.atan2(v, u);
        const index = Math.floor((a - turn) * 4 / Math.PI + 16);
        let color = "K";
        if (Math.abs(width) < 3) {
          const light = -width * (u * .55 + v * .85);
          const tube = bands[index % 4];
          color = light < -.93 || Math.abs(width) > 2.5 ? tube[0] : light > 1.15 || (Math.abs(width) < .58 && y < -7) ? tube[2] : tube[1];
          if (light > 1.3 && (x + y < -21 || x + y > 25)) color = "W";
        }
        dot(x, y, color);
      }
    }
    return canvas;
  };
})();
return hulahoop_16bit;
},
function(){
const kettlebell_16bit = (() => {
  // ケトルベル　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#151835", B: "#24335b", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Q: "#284575",
    Z: "#3c6999"
  };

  const body = { x: -20, y: -26, rows: [
    "............KKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKKKKKKKKKKKK...........",
    "..........KKKSSSSSSSSSSSSSSBKKK..........",
    ".........KKKWWWWWWWCCCCCCCCSBKKK.........",
    "........KKKSWWWWWWWCCCCCCCCCSBKKK........",
    ".......KKKSCWWWWWWWCCCCCCCCCCSBKKK.......",
    "......KKKSCCCCCCCCCCCCCCCCCCCCSBKKK......",
    ".....KKKSCCCCCCDDDDDDDDDDDCCCCCSBKKK.....",
    "....KKKSACCCCCDKKKKKKKKKKKDCCCCASBKKK....",
    "...KKKSAACCCCDKKKKKKKKKKKKKDCCCAASBKKK...",
    "...KKBSAACCCDKKK.........KKKDCCAASBBKK...",
    "...KKBSAACCDKKK...........KKKDCAASBBKK...",
    "...KKBCCCCDKKK.............KKKDAASBBKK...",
    "...KKBCCCCDKK...............KKDAASBBKK...",
    "...KKBCCCCDKK...............KKDAASBBKK...",
    "...KKBCCCCDKK...............KKSSSSBBKK...",
    "...KKBCCCCDKK..KKKKKKKKK....KKSSSSBBKK...",
    "...KKBCCCCDKKKKKKKKKKKKKKKKKKKSSSSBBKK...",
    "...KKBCCCCDKKKKKQQQQQBBKKKKKKKSSSSBBKK...",
    "...KKBSAACDKQQQQQQQQQQQQQBBKKKSSSSBBKK...",
    "...KKBSAACQQQQQQQQQQQQQQQQQBBDSSSSBBKK...",
    "...KKBSAAQQQQZZZZZQQQQQQQQQQBBBSAABBKK...",
    "...KKBSQQZZZZWWWZZZZZZQQQQQQQQBBDABBKK...",
    "...KKBQQZZZSWWWWWZZZZZZQQQQQQQQBBDBBKK...",
    "...KKKQZSSSSCWWWSZZZZZZZQQQQQQQBBBDKKK...",
    "..KKKQZZSSSCCCSSSZZZZZZZZQQQQQQQBBBDKK...",
    "..KKQZZSSSCCCSSSSSZZZZZZZZQQQQQQQBBBKKK..",
    "..KKQZZZSCCCSSSSSZZZDDDDDZQQQQQQQBBBDKK..",
    ".KKKQZZZSCCSSSSSSZDDDDDDDDDQQQQQQBBBBKKK.",
    ".KKQQQZZZZZSSSZZDDDDQQQQQDDDDQQQQQBBBDKK.",
    ".KKQQQQAZZZZZZZDDDQQQQQQQQQDDDQQQQBBBDKK.",
    "KKKQQQAAAZZZZZDDDQQQQQQQQQQQDDDQQQBBBBKKK",
    "KKDQQQQAQZZZZZDDQQQQQQQQQQQQQDDQQQBBBBDKK",
    "KKDQQQQQQQQQQZDQQQQQQQQQQQQQQQDQQQBBBBDKK",
    "KKDBQQQQQQQQQDDQQQQQQQQQQQQQQQDDQBBBBBDKK",
    "KKDBQQQQQQQQQDQQQQQQQQQQQQQQQQQDQBBBBBDKK",
    "KKDDQQQQQQQQQDQQQQQQQQQQQQQQQQQDQBBBBDDKK",
    "KKKDBQQQQQQQQQQQQQQQQQQQQQQQQQQQBBBBBDKKK",
    ".KKDBBQQQQQQQQDQQQQQQQQQQQQQQQDBBBBBBDKK.",
    ".KKDDBQQQQQQQQDQQQQQQQQQQQQQQQDBBBBBDDKK.",
    ".KKKDBBQQQQQQQQDQQQQQQQQQQQQQDBBBBBBDKKK.",
    "..KKDDBBBQQQQQQQDQQQQQQQQQQQDBBBBBBDDKK..",
    "..KKKDDBBBQQQQQQQQQQQQQQQQQBBBBBBBDDKKK..",
    "...KKDDDBBBBQQQQQQQQQQQQQBBBBBBBBDDDKK...",
    "...KKKDDDBBBBBBBQQQQQBBBBBBBBBBBDDDKKK...",
    "....KKKDDDBBBBBBBBBBBBBBBBBBBBBDDDKKK....",
    ".....KKKDDBBBBBBBBBBBBBBBBBBBBBDDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const angle = .17 * Math.sin(t * Math.PI / 27);
    tilt(body, 0, -19, angle);
    return canvas;
  };
})();
return kettlebell_16bit;
},
function(){
const punchingbag_16bit = (() => {
  // サンドバッグ　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffc523"
  };

  const chains = { x: -11, y: -27, rows: [
    "..........KKK..........",
    ".........KWWDK.........",
    "........KDWWSDK........",
    "........KSDKDSK........",
    ".......KDSK.KSDK.......",
    ".......KDSK.KSDK.......",
    ".......KDDSKSDDK.......",
    "........KBASCBK........",
    "......KKBABDBCBKK......",
    ".....KSBABDDDBCBSK.....",
    "....KSDSBKKKKKBSDSK....",
    "...KSDDDSK...KSDDDSK...",
    "...KBSDSK.....KSDSBK...",
    "..KBABSK.......KSBCBK..",
    ".KBABKK.........KKBCBK.",
    "KBABK.............KBCBK",
    "KBBK...............KBBK",
    ".KK.................KK."
  ] };

  const punchbag = { x: -15, y: -17, rows: [
    "....KKKKKKK.........KKKKKKK....",
    "...KKKKKKKKK.......KKKKKKKKK...",
    "...KKDDDDDKK.......KKDDDDDKK...",
    "..KKKDBBDDKKKKKKKKKKKDBBDDKKK..",
    ".KKKKDBBDDKKKKKKKKKKKDBBDDKKKK.",
    ".KKBBDBBDDBBBBBBBBBBBDBBDDBBKK.",
    ".KKBBDBBDDSSSSSSSSSSBDBBDDBBKK.",
    ".KKDDDBBDDDDDDDDDDDDDDBBDDDDKK.",
    "KKKDDDBBDDDDDDDDDDDDDDBBDDDDKKK",
    "KKMDDDGGDDDDDDDDDDDDDDGGDDDDMKK",
    "KKMDDDGGDDDDDDDDDDDDDDGGDDDDMKK",
    "KKMEEDDDDDPRRRRRRRRRRDDDDDMMMKK",
    "KKMEEDDDDDPPPPPRRRRRRDDDDDMMMKK",
    "KKMEERPWWPPPPPPRRRRRRREEMMMMMKK",
    "KKMEERPWWPPPPPPRRRRRRREEMMMMMKK",
    "KKMEERPWWPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERPWWPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERPPPPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERPRRRRRRRRRRRRRRREEMMMMMKK",
    "KKMEERPRRRRRRRRRRRRRRREEMMMMMKK",
    "KKMEERPRRRRRRRRRRRRRRREEMMMMMKK",
    "KKMEERPPPPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERPPPPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRRRREEMMMMMKK",
    "KKMEERRRRPPRRRRRRRREEREEMMMMMKK",
    "KKMEERRRRPPRRRRRRRREEEEEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRREEEEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRREEEEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRRREEEMMMMMKK",
    "KKMEERRRRPPRRRRRRRRRREEEMMMMMKK",
    "KKMEERRRRPRRRRRRRRRRRREEMMMMMKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDBBSSSSSSBBBBBBBBBBDDDDDDDKK",
    "KKDDBBSSSSSSBBBBBBBBBBDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKMMMEEERRRRRRRRREEEEEMMMMMKKK",
    ".KKKMMMEEEEEEEEEEEEEMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKMMMMMMMMMMMMMMMMMMMKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 34, 1, 1);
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
    const t = frame % 58;
    const hit = pulse(t, 3, 13, 15, 25) - .53 * pulse(t, 23, 30, 32, 40) + .18 * pulse(t, 39, 45, 46, 52);
    const lag = Math.sin(t * Math.PI / 29) * pulse(t, 3, 11, 29, 45);
    bend(chains, (_, y) => (y + 22) * .24 * hit);
    tilt(punchbag, 0, -12, -.22 * hit - .028 * lag, Math.round(2.4 * hit));
    return canvas;
  };
})();
return punchingbag_16bit;
},
function(){
const golfball_16bit = (() => {
  // ゴルフボール　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 61;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#52567c", S: "#7e91b0", A: "#a7bdd9",
    C: "#d2e6ff", W: "#fffefb"
  };

  const ball = { x: -23, y: -23, rows: [
    ".................KKKKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKKCCCCCAAASKKKKKKK.............",
    ".........KKKKKCCCCCCCCCCCCCAAASKKKKK...........",
    ".......KKKKCCCWWWWWCCCCCCCCCCCAASKKKK..........",
    "......KKKKCWWWWWWWWWWWCCCCCCCCCAAASKKKK........",
    ".....KKKCWWWWWWWWWWWWWWWCCCCCCCCCAASKKKK.......",
    "....KKKCWWWWWWWWWWWWWWWWWCCCCCCCCCAAASKKK......",
    "...KKKCWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASKKK.....",
    "...KKCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASKKK....",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAASSKK....",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASKKK...",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASKKK..",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAASSKK..",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASKK..",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAASKKK.",
    "KKCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAASSKK.",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAASSKK.",
    "KKCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAASKKK",
    "KKCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAASSKK",
    "KKCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAASSKK",
    "KKACCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAASSKK",
    "KKACCCCCCWWWWWWWWWWWWWWWCCCCCCCCCCCCCCAAAAASSKK",
    "KKSCCCCCCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAASSSKK",
    "KKSACCCCCCCCCCWWWWWCCCCCCCCCCCCCCCCCCAAAAASSSKK",
    "KKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSKK",
    "KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSBKK",
    "KKKSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSKKK",
    ".KKSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSKK.",
    ".KKBSAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSBKK.",
    ".KKBSSAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSSBKK.",
    ".KKKSSAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSKKK.",
    "..KKBSSAAAACCCCCCCCCCCCCCCCCCCAAAAAAAASSSSBKK..",
    "..KKKBSSAAAAAACCCCCCCCCCCCCAAAAAAAAAASSSSBKKK..",
    "...KKBSSSSAAAAAAAACCCCCAAAAAAAAAAAASSSSSSBKK...",
    "...KKKBSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSBKKK...",
    "....KKKBSSSSSAAAAAAAAAAAAAAAAAAASSSSSSSBKKK....",
    ".....KKKBSSSSSSAAAAAAAAAAAAAAASSSSSSSSBKKK.....",
    "......KKBBBSSSSSSSSAAAAAAASSSSSSSSSSBBBKK......",
    "......KKKKBBSSSSSSSSSSSSSSSSSSSSSSSBBKKKK......",
    ".......KKKKBBBSSSSSSSSSSSSSSSSSSSBBBKKKK.......",
    ".........KKKBBBBSSSSSSSSSSSSSSSBBBBKKK.........",
    "..........KKKKBBBBBBSSSSSSSBBBBBBKKKK..........",
    "...........KKKKKBBBBBBBBBBBBBBBKKKKK...........",
    ".............KKKKKKKBBBBBBBKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const turn = pulse(t, 4, 18, 22, 40) - .14 * pulse(t, 38, 43, 44, 49);
    const dx = Math.round(3 * turn);
    paint(ball, dx);
    for (let band = -4; band <= 4; band++) {
      const lat = band * .28;
      const radius = Math.cos(lat) * 19;
      const count = Math.round(Math.cos(lat) * 19);
      for (let i = 0; i < count; i++) {
        const a = (i + (band % 2) * .5) * 2 * Math.PI / count + turn * .48;
        const depth = Math.cos(a);
        if (depth < .2) continue;
        const x = Math.round(radius * Math.sin(a));
        const y = Math.round(19 * Math.sin(lat) - 1.2 * depth);
        const w = depth < .58 ? 1 : 2;
        const u = x + dx - w + 1;
        const light = x + y;
        const color = light < -10 ? "A" : light < 9 ? "S" : "B";
        span(u, y, w + 1, color);
        if (w === 2 && band < 3 && band > -4) {
          span(u, y + 1, 2, light < -6 ? "C" : "A");
          dot(u, y, light < -10 ? "C" : color);
        }
        span(u + 1, y + 1, w, light < 4 ? "W" : "C");
      }
    }
    return canvas;
  };
})();
return golfball_16bit;
}
]);
