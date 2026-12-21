window.pixelBatch("1391-16bit",[
function(){
const smokepuff_16bit = (() => {
  // 煙　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#34324b", B: "#535272", S: "#7d84a2", A: "#afb9ce",
    C: "#dee6f1", W: "#fffcf3"
  };

  const plume = { x: 18, y: 30, rows: [
    ".......KKKKKKK.",
    "......KBBBBBBBK",
    "......KBBBBBBBK",
    "......KBBBBBBBK",
    "......KBBABBBBK",
    ".....KBBAAABBBK",
    ".....KBBAAABBBK",
    ".....KBAAAAABBK",
    "....KBBAAAABBBK",
    "...KBBAAAABBBK.",
    "..KBBBCAABBKK..",
    ".KBBBACABBK....",
    ".KBBBCABKK.....",
    ".KBBAAABK......",
    "KBBBAABK.......",
    "KBBAABBK.......",
    ".KBAABK........",
    ".KBBABK........",
    "..KBABK........",
    "..KBABK........",
    "...KBK.........",
    "...KBK.........",
    "....K.........."
  ] };

  const cloud = { x: -10, y: -10, rows: [
    "........KKKKK........",
    "......KKAAAAAKK......",
    "....KKAWWCAAAAAKK....",
    "...KCWWWWWWWCAAASK...",
    "..KCWWWWWWCCCCAAASK..",
    ".KSCWWWCCCCCCCAAAASK.",
    ".KCWWWWCCCCCCCCAAASK.",
    ".KCWWWCCCCCCCCCAAAAK.",
    "KSCCWCCCCCCCCCCAAAASK",
    "KSACCCCCCCCCAAASAAASK",
    "KSSCCCCCCAAAAAAAAASSK",
    "KBSACCCCCAAAAAAAAASBK",
    ".KSSAAACAAAAAAAAAAASK",
    ".KSSSAAAAAAAAAAAAASSK",
    ".KBSSSAAAAAAAAAAAASSK",
    "..KBSSSSAASSAAASSSSK.",
    "...KBBSSSSSSSSSSSSK..",
    "....KKBBSSSSSSSSKK...",
    "......KKBBBBBKKK.....",
    "........KKKKK........"
  ] };

  const curl = { x: -8, y: -8, rows: [
    "......KKKK......",
    "....KKAAABKK....",
    "...KACCCAAABK...",
    "..KAWWWCCAAABK..",
    ".KSCWWWCCCAASBK.",
    ".KCCCCCCCCCAABK.",
    "KSCCCCCCCCCAASK.",
    "KSCCCCCCCCCAASBK",
    "KSSCCCCCCCAASSBK",
    ".KSACCCCCAAASBBK",
    ".KSSACCCAAASSBK.",
    "..KSSSAAASSSBBK.",
    "..KBSSSSSSSBBBK.",
    "...KBBSSSBBBBK..",
    "....KBBBBBBBK...",
    ".....KKBBBKK....",
    ".......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    bend(plume, (j, y) => Math.sin(phase * 3) * (50 - y) * .08);
    for (let i = 0; i < 6; i++) {
      const age = t % 10 + i * 10;
      const shape = (i + 6 - Math.floor(t / 10)) % 2;
      const x = 25 + Math.round((3 + age * .085) * Math.sin(age * .14 + phase));
      const y = 39 - Math.round(age * .68);
      const size = (.54 + .8 * pulse(age, 0, 33, 37, 60)) * Math.min(1, (60 - age) / 13);
      stretch(shape ? curl : cloud, 0, 0, size, size, x, y);
      if (age > 35 && age < 55) {
        const s = .44 * (55 - age) / 20;
        stretch(curl, 0, 0, s, s, x + (shape ? 9 : -10), y - 4);
      }
    }
    return canvas;
  };
})();
return smokepuff_16bit;
},
function(){
const explosion_16bit = (() => {
  // 爆発　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#4c1029", W: "#fffdeb", M: "#951028", E: "#cd1914",
    R: "#ef360e", T: "#ff8000", G: "#ffac0c", Y: "#ffec40",
    o: "#ff5b05"
  };

  const blast = { x: -1, y: -1, rows: [
    "...........................K..........................",
    "..........................KMK.........................",
    ".........................KMMK.........................",
    ".........................KMMMK........................",
    ".........K..............KMMRMK........................",
    "........KMKK............KMMRMMK.......................",
    "........KMMMKK.........KMMRRRMK...............KK......",
    ".........KMMMMKK......KMMMRRRMMK............KKMMK.....",
    ".........KMMRMMMKK....KMMRRRRMMK.........KKKMMMMK.....",
    ".........KMMRRRMMMKK.KMMMRRRRRMK.......KKMMMMMMK......",
    ".........KMMMRRRMMMMKKMMRRRRRRMMK...KKKMMMMRRMMK......",
    "..........KMMRRRRMMMMMMMRRRRRRMMK.KKMMMRRRRRMMK.......",
    "..........KMMRRRRRRMMMMRRRRRRRMMMKMMRRRRRRRRMMK.......",
    "..........KMMMRRRRRRMMMRRRRRRRRMRRRRRRRRRRRMMK........",
    "...........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK........",
    "...........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK.........",
    "...........KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK.........",
    "...........KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRMMK..........",
    "...........KKMMRRRRRRRRRRRRRRRRRRRRRRRRRMMMK..........",
    ".....KKKKKKMMMMMRRRRRRRRRRRRRRRRRRRRRRRRMMK...........",
    ".KKKKMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKKK........",
    "KMMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK......",
    ".KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKKK...",
    "..KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK.",
    "...KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "....KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK.",
    "......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK..",
    ".......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK...",
    "......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK.....",
    ".....KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK......",
    "....KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMKK.......",
    "....KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK.........",
    "...KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK........",
    "..KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK........",
    ".KMMMRRRRRRMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK.......",
    "KMMMMMMKKKKKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK.......",
    ".KKKKKK...KMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK......",
    "..........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK......",
    "..........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMK.....",
    "..........KMMRRRRRRRRRRRRRRRRRRRRRRMMRRRRRRRRRRMK.....",
    ".........KMMRRRRRRRRRRMMRRRRRRRRRRMMMMMMMRRRRRRMMK....",
    ".........KMMRRRRRRRRMMMMMRRRRRRRRRMMKMMMMMMMMRRRMK....",
    ".........KMRRRRRRRMMMMMMMRRRRRRRRMMK.KKKKMMMMMMMMMK...",
    "........KMMRRRRRMMMMMMKKMMRRRRRRRMMK.....KKKKMMMMMK...",
    "........KMRRRRMMMMMMKK..KMMRRRRRRMK..........KKKKMMK..",
    "........KMRRMMMMMKKK....KMMMRRRRMMK..............KK...",
    "........KMMMMMMKK........KMMRRRRMK....................",
    ".......KMMMMKKK...........KMMRRMMK....................",
    ".......KMMKK...............KMMRMK.....................",
    "........KK.................KMMMMK.....................",
    "............................KMMK......................",
    ".............................KMK......................",
    "..............................K......................."
  ] };

  const flame = { x: -9, y: -10, rows: [
    "........MMM........",
    ".....MMMEEEMMM.....",
    "....MEoooREEEEM....",
    "...MooooTToRREEM...",
    "..MoooTTTTToRREEM..",
    ".MooTTGGGTTTTRREEM.",
    ".MooTGGYYGTTTTREEM.",
    "MoooGYYYYGGoooREEM.",
    "MooGYYYYGGGGooRREEM",
    "MooGYYGGGGGGooRREEM",
    "MRoGGGGGGGGGoRRREEM",
    "MMooGGGGGGGooRREEMM",
    ".MRoTGGGGGooRRREEM.",
    ".MRRooGGGooRRRREEM.",
    ".MMRRRoooRRRRREEMM.",
    "..MMRRRRRRRRREEMM..",
    "...MMEERRREEEEMM...",
    "....MMMMEEEMMMM....",
    ".....MMMMMMMMM.....",
    "........MMM........"
  ] };

  const core = { x: 6, y: 7, rows: [
    "........................Y...............",
    ".......................YY...............",
    ".........Y.............YY...............",
    ".........YY...........YWY...............",
    "..........YY.....GGGGGYWY...............",
    "..........YYY.GGGYYYYYWWY...............",
    "..........YWYYYYYYYYYYWWYYG.............",
    "..........GWWWYYYYYYYWWWYYYGG...........",
    ".........GGYWWWYYYYYYWWWYYYYGG..........",
    "........GGYYWWWWWWWWWWWWYYYYYGG....YY...",
    "........GYYYYWWWWWWWWWWWYYYYYYGYYYYY....",
    ".......GGYYYYWWWWWWWWWWWWWYYYYYYWWY.....",
    ".......GYYYYWWWWWWWWWWWWWWWYYWWWWYY.....",
    "YYYYYYYYYYWWWWWWWWWWWWWWWWWWWWWWYY......",
    ".YYYYWWWWWWWWWWWWWWWWWWWWWWWWWWYY.......",
    "...YYYWWWWWWWWWWWWWWWWWWWWWWWWWYG.......",
    "....YYYWWWWWWWWWWWWWWWWWWWWWWWYYGG......",
    ".....GYYYWWWWWWWWWWWWWWWWWWWWYYYGG......",
    ".....GGYYYWWWWWWWWWWWWWWWWWWWYYYGG......",
    ".....GGYYWWWWWWWWWWWWWWWWWWWWWYYGG......",
    ".....GYYYWWWWWWWWWWWWWWWWWWWWWWWYY......",
    ".....YYYWWWWWWWWWWWWWWWWWWWWWWWWWWY.....",
    "....YYYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWY...",
    "...YYYYWWWWWWWWWWWWWWWWWWWWYYYYYYYYYYYY.",
    "..YYYYWWWYYYWWWWWWWWWWWWWWWYYYGGYYYYYYYY",
    ".YYYYYYYYYYYYWWWWWWWWWWWWWYYYGGG........",
    "YYYY....GGGYYWWWWWWWWWWWWWYYGGG.........",
    "........GGGYYWWWWWWWWWWWWWYGGGG.........",
    ".........GGYYWWWWYYYYYWWWWYGGG..........",
    "..........GYWWWYYYYYYYYWWWWYG...........",
    "...........YWWYYGGGGGGYYYWWY............",
    "...........YWYYGGGGGGGGYYYWW............",
    "..........YYYY...GGGGG...YYW............",
    "..........YY..............YYY...........",
    "..........Y................YY...........",
    "............................Y..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 36;
    const age = (t + 9) % 36;
    const pop = pulse(age, 0, 6, 9, 21);
    const bloom = .24 + .76 * pop;
    if (age > 3 && age < 20) disk(25, 25, Math.round(20 * pulse(age, 3, 9, 16, 20)), "E");
    stretch(blast, 25, 25, bloom, bloom);
    for (let i = 0; i < 9; i++) {
      const lag = (i * 5) % 4, life = age - lag;
      if (life <= 0 || life >= 27) continue;
      const a = i * 2 * Math.PI / 9 + .2;
      const distance = Math.min(21, 4 + life * 1.23);
      const x = 25 + Math.round(Math.cos(a) * distance);
      const y = 25 + Math.round(Math.sin(a) * distance);
      const size = .16 + pulse(life, 0, 7, 10, 26) * (i % 2 ? 1.11 : .86);
      stretch(flame, 0, 0, size, size, x, y);
      if (life > 17 && life < 24) {
        const r = life < 20 ? 2 : 1;
        const sparkX = 25 + Math.round(26 * Math.cos(a + .24));
        const sparkY = 25 + Math.round(26 * Math.sin(a + .24));
        disk(sparkX, sparkY, r, "o");
        disk(sparkX, sparkY, r - 1, "Y");
      }
    }
    const flash = .18 + .89 * pulse(age, 0, 4, 6, 20) + .13 * pulse(age, 25, 30, 32, 36);
    stretch(core, 25, 25, flash, flash);
    return canvas;
  };
})();
return explosion_16bit;
},
function(){
const fireball_16bit = (() => {
  // 火の玉　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#661128", W: "#ffffed", M: "#9f112e", E: "#d7161c",
    R: "#fa3419", T: "#ff8412", G: "#ffac0b", Y: "#ffe933",
    F: "#fffa9c", o: "#ff5b09"
  };

  const fire = { x: -1, y: -1, rows: [
    ".......................KK.............................",
    "......................KMMKKK..........................",
    ".......................KMMMMKKK.......................",
    ".......................KMMMMMMMKKK....................",
    "........................KMMEEMMMMMKKKKK...............",
    "..........KK.............KMMEEEEEMMMMMMKKKKK..........",
    ".........KMMKKK...........KMMEEEEEEEEMMMMMMMK.........",
    "..........KMMMMKKK........KMMEEoooEEEEEEEMMMMK........",
    "...........KMMEEMMKKK...KKKMMMEEooooooEEEEEEMMK.......",
    "............KMMEEEMMMKKKMMMMMMEEoooooooooEEEEMMK......",
    ".............KMMMEEEMMMMMMMMEEEEEooooooooooEEEMMK.....",
    "..............KMMMEEEEMMMEEEEEEEoooGGGGGGoooEEEMMK....",
    "...............KMMMMEEEEEEEEEGGGGGGGGGGGGGoooEEEMMK...",
    "...............KKMMMoooooEEEEEGGGGGGGGGGGGGooooEEMMK..",
    ".KKKKKK......KKMMMMMEoooooooooGGGGGGGGGGGGGGooooEEMK..",
    "KMMMMMMKKKKKKMMMMMMEEEoooooooooGGGGGGGYYGGGGGoooEEMMK.",
    ".KKMEEEEEEMMMMMMMEEEEEooooooooGGGGGYYYYYGGGGGGooEEEMK.",
    "...KKMEEEEEEEEEEEoooooooooooGGGGGGYYYYYYGGGGGGGooEEMK.",
    ".....KKKMEooGGGGGGooooooooGGGGGGYYYYYYYYYGGGGGGGoEEMK.",
    "........KKMMooGGGGGYYYYYYGGGGGGYYYYYYYYYYGGGGGGGoEEMMK",
    "..........KKMMooGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGoEEEMK",
    "............KKKMooGGGGYYYYYYYYYYYYYYYYYYYGGGGGGGooEEMK",
    ".........KKKKKKMMMMoGGGYYYYYYYYYYYYYYYYYYGGGGGGoooEEMK",
    ".....KKKKMMMMMEEEEEEEooooYYYYYYYYYYYYYYYYYGGGGGoooEMK.",
    "....KMMMMMEEEEEEEEEEEooooooYYYYYYYYYYYYYYYGGGGGooEEMK.",
    ".....KKMMMMMMEEEEEEoooooooGGGGGGGGYYYYYYYYGGGGGooEMK..",
    ".......KKKKMMMMEEEooooooEGGGGGGGGGGGGGGGGGGGGGooEEMK..",
    "..........KMMMEEEoooEEEEGGGGooooGGGGGGGGGGGGoooEEMK...",
    "..........KMMEEEEEEEEEEEoooooooooooGGGGGGGGoooEEEMK...",
    ".........KMMEEEEEEMMMMEEooooooEEoooooooGGoooooEEMK....",
    "........KMMMMMMMMMMMMMEoooEEEEEEEooooooooooooEEMMK....",
    ".........KKKKKKKKKKMMEEEEEEEEEEEEEooooooooEEEMMMK.....",
    "..................KMEEEEEMMMEEEEEEEoooEEEEEEMMKK......",
    ".................KMMEEEMMMMMMMMMEEEEEEEEEEMMKK........",
    "................KMMEEMMMMKKKKKMMMMMMMEEEMMKK..........",
    "................KMMMMMKKK.....KKKKKKMMMMKK............",
    "...............KMMKKKK..............KKKK..............",
    "................KK...................................."
  ] };

  const heart = { x: 24, y: 9, rows: [
    "..........GYYYYYG.........",
    "........YYYYFFFFFYG.......",
    "......YYYYFFFFFFFFFYG.....",
    ".....YYYFFFFFFFFFFFFFG....",
    "....YYYFFFFFWWWWWWFFFFG...",
    "...YYYYFFFFWWWWWWWWFFFGG..",
    "...YYYFFFFWWWWWWWWWWFFFG..",
    "..YYYYFFFFWWWWWWWWWWWFFGG.",
    "..YYYFFFFWWWWWWWWWWWWFFFG.",
    ".TYYYWWWWWWWWWWWWWWWWWFFGT",
    "WWWWWWWWWWWWWWWWWWWWWWFFGT",
    ".TWWWWWWWWWWWWWWWWWWWWFFGT",
    ".TGYWWWWWWWWWWWWWWWWWFFFGT",
    ".TGYYYFWWWWWWWWWWWWWWFFGGT",
    "..TGYYFFFWWWWWWWWWWWWFFGT.",
    "..TGGYYFFFWWWWWWWWWWFFGGT.",
    "...TGYYFFFFWWWWWWWWFFYYT..",
    "...TTGYYFFFFFFWWWFFFFYYT..",
    "....TTGYYYFFFFFFFFFYGTT...",
    ".....TTTGYYYFFFFFYGTTT....",
    "......TTTTGYYYYYGTTTT.....",
    "........TTTTTTTTTTT.......",
    "...........TTTTT.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const phase = t * Math.PI / 16;
    fire.rows.forEach((row, j) => {
      const y = fire.y + j;
      const drift = 3.2 * Math.sin(phase * 2 + .36 * y);
      for (let i = -3; i < row.length; i++) {
        const x = i + fire.x;
        const dx = Math.max(0, (32 - x) / 32) * drift;
        const k = i - Math.round(dx);
        if (k >= 0 && k < row.length) dot(x, y, row[k]);
      }
    });
    const pulseSize = 1 + .09 * Math.sin(phase * 2);
    stretch(heart, 37, 20, pulseSize, pulseSize);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 5) % 16;
      const x = 21 - Math.round(age * 1.33);
      const y = [7,21,30][i] + Math.round(Math.sin(phase * 2 + i) * 2);
      span(x, y, age < 10 ? 4 : 2, age < 9 ? "G" : "R");
    }
    return canvas;
  };
})();
return fireball_16bit;
},
function(){
const slash_16bit = (() => {
  // 斬撃　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", a: "#153b84", b: "#0b61bb", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };



  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 7, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const u = (t + 14) % 36;
    const head = Math.min(1, .085 + u * .07);
    const tail = Math.min(.94, Math.max(0, (u - 16) / 20));
    const bright = 1 - Math.min(1, Math.max(0, (u - 14) / 8));
    for (let along = -50; along <= 50; along++) {
      const progress = (along + 50) / 100;
      if (progress < tail || progress > head) continue;
      const length = Math.sin(Math.PI * progress);
      const mid = 50 - 19.5 * length;
      const taper = Math.min(1, (head - progress) * 6, (progress - tail) * 5);
      const half = 2.05 + 10.3 * length * taper * (1 - tail);
      for (let x = 0; x <= 50; x++) {
        const y = x - along;
        if (y < 0 || y > 50) continue;
        const offset = (x + y - mid) / half;
        if (Math.abs(offset) > 1) continue;
        const gleam = bright * Math.max(0, 1 - (head - progress) * 3);
        const band = Math.abs(offset + .28);
        let c = band < .24 + gleam * .22 ? "W" : band < .45 ? "n" : band < .7 ? "d" : "c";
        if (offset > .62) c = "b";
        if (offset < -.83 || offset > .86) c = "a";
        if (half < 3.1) c = Math.abs(offset) < .5 ? "W" : "d";
        dot(x, y, c);
      }
    }
    return canvas;
  };
})();
return slash_16bit;
},
function(){
const sparkle_16bit = (() => {
  // きらめき　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffeff", H: "#c55417", J: "#e37712", T: "#ef9516",
    G: "#ffbd19", Y: "#ffeb67"
  };

  const glint = { x: -1, y: -1, rows: [
    ".......................H.......................",
    "......................HJH......................",
    "......................HJH......................",
    ".....................HJTJH.....................",
    ".....................HJTJH.....................",
    ".....................HJGJH.....................",
    ".....................HTYTH.....................",
    "....................HJTYGJH....................",
    "....................HJGYGJH....................",
    "....................HJGYYJH....................",
    "....................HJYYYTH....................",
    "...................HJTYYYGJH...................",
    "...................HJGYYYGJH...................",
    "...................HJGYYYGJH...................",
    "...................HJGYYYGJH...................",
    "..................HJTGYYYYGJH..................",
    "..................HJGYYYYYGJH..................",
    ".................HJJGYYYYYGJJH.................",
    "................HJJTGYYYYYYGJJH................",
    "................HJTGYYYYYYYGGJH................",
    "..............HHJTTYYYYYYYYYGTJHH..............",
    "...........HHHJJTTGYYYYYYYYYYGTJJHHH...........",
    ".........HHJJJTTGGYYYYYYYYYYYGGGTJJJHH.........",
    "......HHHJJTTGGGYYYYYYYYYYYYYYYGGGGTJJHHH......",
    "...HHHJJTTGGYYYYYYYYYYYYYYYYYYYYYYGGGGTJJHHH...",
    ".HHJJTTGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGTJJHH.",
    "HJJTTGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGTJJH",
    ".HHJJTTGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGTJJHH.",
    "...HHHJJTTGGYYYYYYYYYYYYYYYYYYYYYYYGGGTJJHHH...",
    "......HHJJJTTGGGYYYYYYYYYYYYYYYGGGTTJJJHH......",
    "........HHHJJJTTGGYYYYYYYYYYYGGTTJJJHHH........",
    "...........HHHJJTTGYYYYYYYYYGTTJJHHH...........",
    "..............HHJTTYYYYYYYYYGTJHH..............",
    "................HJTGYYYYYYYGTJH................",
    "................HJJTGYYYYYGTJJH................",
    ".................HJJGYYYYYGJJH.................",
    "..................HJGYYYYYGJH..................",
    "..................HJTGYYYGTJH..................",
    "...................HJGYYYGJH...................",
    "...................HJGYYYGJH...................",
    "...................HJGYYYGJH...................",
    "...................HJTYYYTJH...................",
    "....................HJYYYTH....................",
    "....................HJGYGJH....................",
    "....................HJGYGJH....................",
    "....................HJTYTJH....................",
    ".....................HTGTH.....................",
    ".....................HJGJH.....................",
    ".....................HJTJH.....................",
    ".....................HJTJH.....................",
    "......................HJH......................",
    "......................HJH......................",
    ".......................H......................."
  ] };

  const light = { x: 8, y: 9, rows: [
    "..............W..............",
    "..............W..............",
    "..............W..............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    "............WWWWW............",
    "............WWWWW............",
    "............WWWWW............",
    "...........WWWWWWW...........",
    "..........WWWWWWWWW..........",
    ".......WWWWWWWWWWWWWWW.......",
    "...WWWWWWWWWWWWWWWWWWWWWWW...",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "...WWWWWWWWWWWWWWWWWWWWWWW...",
    ".......WWWWWWWWWWWWWWW.......",
    "..........WWWWWWWWW..........",
    "...........WWWWWWW...........",
    "............WWWWW............",
    "............WWWWW............",
    "............WWWWW............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    ".............WWW.............",
    "..............W..............",
    "..............W..............",
    "..............W.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 48;
    const u = (t + 15) % 48;
    const vertical = pulse(u, 0, 11, 18, 39);
    const width = pulse(u, 5, 16, 21, 43);
    const shine = pulse(u, 9, 17, 21, 35);
    stretch(glint, 22, 25, .42 + .58 * width, .42 + .58 * vertical);
    stretch(light, 22, 25, .29 + .77 * shine, .29 + .77 * shine);
    return canvas;
  };
})();
return sparkle_16bit;
},
function(){
const openhand_16bit = (() => {
  // 手のひら　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", O: "#df7414",
    T: "#f2911d", G: "#ffbf32", Y: "#ffdf72", I: "#fff0a1",
    F: "#fff8cd"
  };

  const hand0 = { x: 0, y: -1, rows: [
    "...................KK..........................",
    "................KKKHHK.........................",
    "...............KHHYGGHK........................",
    "...............KHYYGGGHK.......................",
    "..............KHHYYWWGHHK.....KKKK.............",
    "..............KHYWWWWGGHK...KKHGHHK............",
    "........KK....KHYWWWYGGHK..KHHOFGHHK...........",
    "......KKHHK...KHYYYYYGGHK.KHHOFGGGHK...........",
    ".....KHGYGGK...KGYYYYGGHK.KHOFGGGGHHK..........",
    ".....KHWYGGHK..KHYYYYGGHHKKHOGGYYGHHK..........",
    "....KHGYWYGGHK.KHYYYYGGHHKKHOGGYYGHHK..........",
    "....KHGYYWGGHHKKHYYYYGGOHKHHOGYYYOHHK..........",
    ".....KHGYYYGGHKKHYYYYGGOHKHHGGYYGOHK...........",
    ".....KHGYYYGGHHKHYYYYGGOHKHOGGYYGHHK...........",
    ".....KHHYYYGGGHKKOYYYGGGHKHOGGYYGHHK...........",
    "......KHGYYYGGHHKHYYYGGGHKHOGYYYGHHK...........",
    "......KHGYYYGGGHKHYYYGGGHKHOGYYGGHHK...........",
    ".KKKK.KHOYYYGGGHHHYYYGGGHKHOGYYGGHHK...........",
    "KHHHHK.KOGYYYGGOHHYYYGGGHHHGGYYGOHK............",
    "KHHHGHKKHOYYYGGGHHYYYGGGOHHGYYYGOHK.......KK...",
    "KHGGGGHKHOGYYYGGOHOYYGGGOHHGYYGGOHK.....KKHHKK.",
    "KHGGGYGKHOGYYYGGGHHYYGGGOHOGYYGGOHK...KKHHHHHHK",
    "KHOGGYYHKOOYYYYGGOHYGGGGOHOGGGGGOHK..KHHIIGHHHK",
    "KHHGGYYYHOOGYYYGGGHYGGGGOHGGGGGGHHK.KHHIIIGGOHK",
    ".KHGYYYYGOOGYYYYGGGGGGGGGGGGGGGOHKKKHHIIIGGGGHK",
    ".KHGYYYYYGOOYYYYGGGGGGGGGGGGGGGOHKHHHIIIGGGGOHK",
    ".KHOYYYYYYOOGYYYYGGGGGGGGGGGGGGOHHHIIIIGGGGOOK.",
    ".KHHGYYYYYYOOYYYYGGGGGGGGGGGGGGOHHIIIIGGGGOOK..",
    "..KHGYYYYYYGGYYYYYGGGGGGGGGGGGGGOITTGGGGGOHK...",
    "..KHOGYYYYYYYGYYYYGGGGGGGGGGGGGTTTTGGGGGOHK....",
    "..KHHGYYYYYYYYYYYGTTTTTTTGGGGGTTTTGGGGGOHHK....",
    "...KHOYYYYYYYYYYTTGGGGGGGGGGGTTTGGGGGGGOHK.....",
    "...KHHGYYYYYYYGGGGGGGGGGGGGGGTTGGGGGGGOHHK.....",
    "....KHOYYYYYYGGGGGGGGGGGGGGGTTGGGGGGGGOHHK.....",
    "....KHHYYYYYYYGGGGGGGGGGGGGTOTGGGGGGGOOHK......",
    ".....KHOYYYYYYGGGGGGGGGGGGGTOGGGGGGGGOHHK......",
    ".....KHHYYYYYYYGGGGGGGGGGGGOTGGGGGGGOOHK.......",
    "......KHOYYYYYYGGGGGGGGGGGTOGGGGGGGGOHHK.......",
    "......KHHYYYYYYYGGGGGGGGGGOTGGGGGGGOOHHK.......",
    ".......KHOGYYYYYGGGGGGGGGGOGGGGGGGOOHHK........",
    "........KHOGGYYYYGGGGGGGGGGGGGGGGOOOHHK........",
    "........KHHOGGGYYGGGGGGGGGGGGGGGOOOHHK.........",
    ".........KHHOGGGGGGGGGGGGGGGGGGOOOHHK..........",
    ".........KHHHOOGGGGGGGGGGGGGGGOOHHKK...........",
    "..........KHHHOOGGGGGGGGGGGGGGOHHK.............",
    "..........KHHHHOOGYYYYYGGGGGGGGHHK.............",
    "...........KKHHHOOYYYYYYYYYYGGGOHK.............",
    ".............KKHHOGGGGYYYYYYGGGOHK.............",
    "...............KHOOGGGGGGGGGOOOOHK.............",
    "................KHOGGGOOOOOOHHHHHK.............",
    "................KHOOOOHHHHHHHKKKK..............",
    "................KHHHHKKKKKKKK..................",
    ".................KKKK.........................."
  ] };

  const hand1 = { x: 1, y: -1, rows: [
    "..................KKKKK.........................",
    ".................KHHHHHK........................",
    ".................KHGYGGHK.......................",
    "................KHYYYGGHK.......................",
    "................KYWWWWGGHK.....KK...............",
    ".........KK....KHYWWWWGGHK....KHHKK.............",
    ".......KKHHK...KHYYYYYGGHK...KHHGHHK............",
    "......KHGYGGKK.KHYYYYYGGHK..KHHGGFGHK...........",
    "......KHGWGGHHKKHYYYYYGGHK..KHOFFGGGK...........",
    ".....KHGYYWGGOHKKHYYYYGGHK.KHHGGYYGGHK..........",
    ".....KHGYYWGGOHKKHYYYYGGHK.KHHGGYYGGHK..........",
    ".....KHHYYYYGOOHKHYYYYGGHK.KHOGYYYGOHK..........",
    "......KHGYYYGGOHKHYYYYGGHK.KHGGYYGGHHK..........",
    "......KHOYYYGGOHKHYYYYGGHHKHHGGYYGGHK...........",
    "......KHOYYYYGOHHHYYYYGGHHKHHGGYYGGHK...........",
    "......KHHGYYYGGOHHYYYYGGOHKHOGYYYGGHK...........",
    "..KKKK.KHOYYYGGOHHYYYYGGOHKHGGYYGGOHK...........",
    ".KHHHHKKHOYYYYGGHHYYYYGGOHHHGGYYGGOHK...........",
    ".KHHGGHKHOOYYYGGOHOYYYGGOHHHGGYYGGHHK...........",
    ".KGGGGGKHOOYYYYGOHHYYYGGOHHOGYYYGGHK............",
    "KHGGGYGGKOOYYYYGGHHYYYGGOHHGGYYGGOHK.....KK.....",
    "KHOGGYYGHOOYYYYGGHHYYGGGOHHGGYYGGOHK..KKKHHKK...",
    "KHHGGYYYGOOOYYYYGOHYGGGGOHHGGGGGGOHK.KHHHHHHHK..",
    ".KHGGYYYGGOOYYYYGGOGGGGGOHOGGGGGGOHKKHHHIIGHHHK.",
    ".KHGGYYYYGGOYYYYGGGGGGGGGGGGGGGGGHHKHHHIIIGGOHK.",
    ".KHOGYYYYYGOOYYYYGGGGGGGGGGGGGGGOHKHHIIIIGGGGHHK",
    ".KHHGGYYYYYGOYYYYGGGGGGGGGGGGGGGOHHHIIIIGGGGOOHK",
    "..KHGGYYYYYGGYYYYGGGGGGGGGGGGGGGOHHIIIGGGGGOOOHK",
    "..KHOGYYYYYYYGYYYYGGGGGGGGGGGGGGOIIIIGGGGGOOHHK.",
    "..KHHGGYYYYYYYYYYYGTTTGGGGGGGGGTTTTTGGGGOOHHKK..",
    "...KHOGYYYYYYYYYYTTGGGTTTGGGGGTTTTTGGGGOOHKK....",
    "...KHHGYYYYYYYYGTGGGGGGGGGGGGTTTTGGGGGGOHHK.....",
    "....KHOYYYYYYGGGGGGGGGGGGGGGTTTGGGGGGGOOHK......",
    "....KHHGYYYYYGGGGGGGGGGGGGGTTTGGGGGGGGOHHK......",
    ".....KHOYYYYYYGGGGGGGGGGGGTTTTGGGGGGGOOHK.......",
    ".....KHHYYYYYYGGGGGGGGGGGGTOTGGGGGGGGOHHK.......",
    "......KHOYYYYYGGGGGGGGGGGGTOTGGGGGGGOOHK........",
    "......KHHYYYYYYGGGGGGGGGGGTOGGGGGGGGOHHK........",
    ".......KHOYYYYYGGGGGGGGGGGOTGGGGGGGOOHK.........",
    ".......KHHOGYYYGGGGGGGGGGGOGGGGGGGGOHHK.........",
    "........KHHOGYYYGGGGGGGGGGGGGGGGGGOOHK..........",
    "........KHHHOGGYGGGGGGGGGGGGGGGGOOOHHK..........",
    "........KHHHHOGGGGGGGGGGGGGGGGGOOOHHK...........",
    ".........KHHHOOGGGGGGGGGGGGGGOOOOHHK............",
    ".........KHHHHOOGGGGGGGGGGGGGOOHHKK.............",
    "..........KHHHHOOYYYYYYGGGGGGGOHHK..............",
    "...........KKHHHOYYYYYYYYYYYGGOHHK..............",
    ".............KKHOOGGGGYYYYYYGGOHK...............",
    "..............KHHOGGGGGGGGGOOOOHK...............",
    "...............KHOGGGOOOOOOHHHHHK...............",
    "...............KHOOOOHHHHHHHKKKK................",
    "...............KHHHHKKKKKKKK....................",
    "................KKKK............................"
  ] };

  const hand2 = { x: 3, y: -1, rows: [
    "..................KKKKK........................",
    ".................KHHHHHK.......................",
    ".................KHGYGGHK......................",
    "................KHHYYGGGHK.....................",
    "................KHYWWWWGHHK.....KK.............",
    "........KKKKK...KHYWWWWGGHK....KHHKK...........",
    ".......KHHHGGK..KHYYYYYGGHK...KHHGHHK..........",
    "......KHHGYGGHK.KHYYYYYGGHK..KHHGFGHK..........",
    "......KHGWYGGGHKKHYYYYYGGHK.KHHFFGGGHK.........",
    ".....KHGYYWYGGHKKHYYYYYGGHK.KHOGYYGGHK.........",
    ".....KHGYYWYGGOKKHYYYYYGGHKKHHGGYYGGHK.........",
    "......KHGYYYGGOHKHYYYYGGGHKKHOGYYYGHHK.........",
    "......KHGYYYGGGHKHYYYYGGGHKKHGGYYGGHK..........",
    "......KHGYYYYGGHKHOYYYGGGHKKHGGYYGGHK..........",
    "......KHHYYYYGGOKHHYYYGGGHKHHGYYYGGHK..........",
    ".KKKK..KHGYYYGGGHHHYYYGGOHKHOGYYGGOHK..........",
    "KHHHHK.KHGYYYGGGHHHYYYGGOHKHGGYYGGHK...........",
    "KHHHGHKKHOYYYYGGOHHYYGGGOHHHGYYYGGHK...........",
    "KHGGGGKKHOYYYYGGGHHYYGGGOHHHGYYGGGHK...........",
    "KHGGGYHKKOOYYYGGGHHYYGGGOHHOGYYGGOHK...........",
    "KHGGGYYHKOOYYYGGGHHYYGGGOHHGYYYGGHHK...........",
    "KHGGGYYGKOOYYYYGGOHYYGGGOHHGYYGGGHK......KK....",
    "KHOGYYYYGHOYYYYGGGHYGGGGOHHGYYGGGHK...KKKHHKK..",
    "KHHGYYYYGHOOYYYGGGGGGGGGOHOGGGGGOHK.KKHHHHHHHK.",
    ".KHGYYYYYGOOYYYYGGGGGGGGGGGGGGGGOHKKHHHHIIGHHHK",
    ".KHGYYYYYGGOYYYYGGGGGGGGGGGGGGGGHKKHHHIIIIGGOHK",
    ".KHGGYYYYYGOYYYYGGGGGGGGGGGGGGGGHHHHIIIIIGGGGHK",
    ".KHGGYYYYYGGGYYYYGGGGGGGGGGGGGGOHHIIIIIGGGGGOHK",
    ".KHOGYYYYYYYYYYYYGGGGGGGGGGGGGGOIIIIIGGGGGOOOHK",
    ".KHHGYYYYYYYYYYYGTTTTGGGGGGGGGGIITTGGGGGGOOHHK.",
    "..KHGGYYYYYYYYYTTGGGGTTTGGGGGGTTTTGGGGGGOHHKK..",
    "..KHOGYYYYYYYGGGGGGGGGGGGGGGGTTTTGGGGGOHHKK....",
    "...KHGYYYYYYGGGGGGGGGGGGGGGTTTTGGGGGGOOHHK.....",
    "...KHOYYYYYYGGGGGGGGGGGGGGTTTTGGGGGGGOHHK......",
    "...KHHYYYYYYYGGGGGGGGGGGGTTTTGGGGGGGOOHHK......",
    "....KHGYYYYYYGGGGGGGGGGGGTOTGGGGGGGGOHHK.......",
    "....KHOYYYYYYYGGGGGGGGGGGTOTGGGGGGGOOHHK.......",
    ".....KHYYYYYYYGGGGGGGGGGTOTGGGGGGGOOHHK........",
    ".....KHOGYYYYYGGGGGGGGGGTOGGGGGGGGOOHHK........",
    "......KHOGGYYYYGGGGGGGGGOGGGGGGGGOOHHK.........",
    "......KHHOGGGYYGGGGGGGGGGGGGGGGGOOOHHK.........",
    ".......KHHOGGGGGGGGGGGGGGGGGGGGOOOHHK..........",
    ".......KHHHOOGGGGGGGGGGGGGGGGGOOOHHK...........",
    "........KHHHOOGGGGGGGGGGGGGGGOOOHHK............",
    "........KHHHHOOGYYYGGGGGGGGGOOHHKK.............",
    ".........KHHHHOGYYYYYYYGGGGGOHHK...............",
    "..........KKHHOOGGYYYYYYYYGGOHHK...............",
    "............KHHOGGGGGGYYYYGGOHHK...............",
    ".............KHOGGGGGGGGGGGGOHK................",
    ".............KHOOOOOOOOOOOOOOHK................",
    ".............KHHHHHHHHHHHHHHHHK................",
    "..............KKKKKKKKKKKKKKKK................."
  ] };

  const hand3 = { x: 4, y: -1, rows: [
    "....................KKKKK......................",
    "...................KHHHHHK.....................",
    "..................KHHGYGGHK....................",
    "..................KHYYYGGHK....................",
    ".........KKKK....KHYWWWWGGHK...................",
    "........KHHHHK...KHYWWWWGGHK.....KK............",
    ".......KHHGYGGK..KHYYYYYGGHK...KKHHKK..........",
    ".......KHGWYGGHK.KHYYYYYGGHK..KHHHGHHK.........",
    "......KHGYYWGGOHKKHYYYYYGGHK.KHHOGFGHK.........",
    "......KHGYYWYGGHKKHYYYYYGGHK.KHOFFGGGHK........",
    "......KHHYYYYGGHKKHYYYYYGOHKKHHGGYYGGHK........",
    ".......KHGYYYGGOHKHYYYYGGOHKKHOGGYYGHHK........",
    ".......KHGYYYGGOHKHYYYYGGOHKKHGGYYYGHK.........",
    ".......KHGYYYYGGHKHYYYYGGOHKHHGGYYGGHK.........",
    "..KKKK.KHOYYYYGGHKHYYYYGGOKKHOGGYYGOHK.........",
    ".KHHHHKKHOYYYYGGOHHYYYYGGHKKHGGYYYGHHK.........",
    ".KHHGGHKKOGYYYGGOHHYYYYGGHKHHGGYYGGHK..........",
    ".KGGGGGKKHOYYYYGGHHYYYGGGHKHOGYYYGOHK..........",
    "KHGGGYGHKHOYYYYGGHHYYYGGGHHHGGYYGGOHK..........",
    "KHGGGYYGKHOYYYYGGHHYYYGGOHHHGGYYGGHHK..........",
    "KHGGGYYGHHOYYYYGGOHYYYGGOHHOGYYYGGHK...........",
    "KHOGYYYYGHOOYYYGGGHYYGGGOHHGGYYGGOHK...........",
    "KHHGYYYYGGOOYYYYGGHYGGGGOHHGGYYGGOHK.....KK....",
    ".KHGYYYYYGOOYYYYGGGGGGGGOHOGGGGGGHK...KKKHHKK..",
    ".KHGYYYYYGGOYYYYGGGGGGGGGGGGGGGGOHK.KKHHHHHHHK.",
    ".KHGGYYYYYGOYYYYGGGGGGGGGGGGGGGGOHKKHHHHIIGHHHK",
    ".KHGGYYYYYGGGYYYYGGGGGGGGGGGGGGGOHKHHHIIIIGGOHK",
    ".KHOGYYYYYYYGYYYYGGGGGGGGGGGGGGOHHHHIIIIIGGGGHK",
    ".KHHGYYYYYYYYYYYYGGGGGGGGGGGGGGOHHIIIIIGGGGGOHK",
    "..KHGGYYYYYYYYYYGTTTTGGGGGGGGGGOIIIIIGGGGGOOOHK",
    "..KHOGYYYYYYYYGTTGGGGTTTGGGGGGTTTTTGGGGGGOOHHK.",
    "...KHGYYYYYYGGGGGGGGGGGGGGGGGTTTTTGGGGGGOHHKK..",
    "...KHOYYYYYYGGGGGGGGGGGGGGGTTTTTGGGGGGOHHKK....",
    "...KHHYYYYYYGGGGGGGGGGGGGGTTTTGGGGGGGOOHK......",
    "....KHGYYYYYYGGGGGGGGGGGGTTTTGGGGGGGGOHHK......",
    "....KHOYYYYYYGGGGGGGGGGGGTOTGGGGGGGGOHHK.......",
    ".....KHYYYYYYGGGGGGGGGGGGTOTGGGGGGGGOHHK.......",
    ".....KHOYYYYYGGGGGGGGGGGTOTGGGGGGGGOHHK........",
    ".....KHHOGYYYYGGGGGGGGGGTOGGGGGGGGOOHK.........",
    "......KHHOGYYYGGGGGGGGGGOGGGGGGGGGOHHK.........",
    "......KHHOOGGYGGGGGGGGGGGGGGGGGGGOHHK..........",
    "......KHHHOGGGGGGGGGGGGGGGGGGGGGOOHHK..........",
    ".......KHHHOGGGGGGGGGGGGGGGGGGOOOHHK...........",
    ".......KHHHHOGGGGGGGGGGGGGGGGOOOHHK............",
    "........KHHHOOGYYYGGGGGGGGGOOOHHKK.............",
    ".........KHHHOGYYYYYYYGGGGGOHHKK...............",
    "..........KKHOOGGYYYYYYYYGGOHHK................",
    "...........KHHOGGGGGGYYYYGGOHHK................",
    "............KHOGGGGGGGGGGGGOHK.................",
    "............KHOOOOOOOOOOOOOOHK.................",
    "............KHHHHHHHHHHHHHHHHK.................",
    ".............KKKKKKKKKKKKKKKK.................."
  ] };

  const hand4 = { x: 5, y: -1, rows: [
    "......................KKKKK....................",
    ".....................KHHHHHK...................",
    "....................KHHGYGGK...................",
    "..........KK.......KHOYYYGGHK..................",
    ".........KHHKK....KHYWWWWGGHK..................",
    "........KHHGGHK...KHYWWWWGGHK..................",
    "........KHGWYGGK..KHYYYYYGGHK.....KK...........",
    ".......KHGYWYGGHK.KHYYYYYGGHK...KKHHKK.........",
    ".......KHGYYWGGOHKKHYYYYYGGHK..KHHHGHHK........",
    ".......KHGYYWYGGHKKHYYYYYGOK..KHHOGFGHK........",
    ".......KHHYYYYGGHKKHYYYYYGOK..KHOFFGGGHK.......",
    "........KHGYYYGGHHKHYYYYGGHK.KHHGGYYGGHK.......",
    "........KHGYYYGGOHKHYYYYGGHK.KHOGGYYGHHK.......",
    "...KKKK.KHGYYYYGOHKHYYYYGGHKKHHGGYYYGHK........",
    "..KHHHHKKHGYYYYGOHKYYYYYGGHKKHOGGYYGGHK........",
    "..KHHGGKKHOYYYYGGHHYYYYYGOHKHHGGYYYGHHK........",
    ".KHGGGGGKHOYYYYGGHHYYYYYGOHKHOGGYYGGHK.........",
    ".KHGGYGGKHOYYYYYGHHYYYYGGOHHHGGYYYGOHK.........",
    "KHHGGYYGGHOGYYYYGHHYYYYGGOKHHGGYYGGHHK.........",
    "KHHGGYYGGKOOYYYYGOHYYYYGGHHHOGYYYGGHK..........",
    "KHHGYYYYGGOOYYYYGOHYYYYGGHHHGGYYGGOHK..........",
    "KHHGYYYYGGOOYYYYGGHYYYGGOHHOGYYYGGOHK..........",
    ".KHGYYYYYGGOYYYYGGHYGGGGOHHGGYYGGGHK...........",
    ".KHGYYYYYGGOYYYYGGGGGGGGOHOGGGGGGOHK.....KK....",
    ".KHGGYYYYYGGYYYYYGGGGGGGGGGGGGGGGOHK..KKKHHKK..",
    ".KHGGYYYYYGGOYYYYGGGGGGGGGGGGGGGOHK.KKHHHHHHHK.",
    ".KHOGYYYYYYGGYYYYGGGGGGGGGGGGGGGOHKKHHHHIIGHHHK",
    ".KHHGYYYYYYYYYYYYGGGGGGGGGGGGGGGOHKHHHIIIIGGOHK",
    "..KHGGYYYYYYYYYYYGGGGGGGGGGGGGGOHHHHIIIIIGGGGHK",
    "..KHOGYYYYYYYYYGGTTTTGGGGGGGGGGOHHIIIIIGGGGGOHK",
    "...KHGYYYYYYYGGTTGGGGTTTGGGGGGGOIIIIIGGGGGOOOHK",
    "...KHOYYYYYYGGGGGGGGGGGGGGGGGGTTTTTGGGGGGOOHHK.",
    "...KHHYYYYYYGGGGGGGGGGGGGGGGTTTTTGGGGGGGOHHKK..",
    "....KHGYYYYYGGGGGGGGGGGGGGTTTTTGGGGGGGOHHKK....",
    "....KHOYYYYYGGGGGGGGGGGGGTTTTGGGGGGGGOOHK......",
    ".....KHYYYYYYGGGGGGGGGGGGTOTGGGGGGGGGOHHK......",
    ".....KHOYYYYYGGGGGGGGGGGGTOTGGGGGGGGOHHK.......",
    ".....KHHGYYYYGGGGGGGGGGGTOTGGGGGGGGOHHK........",
    ".....KHHOGYYYGGGGGGGGGGGTOGGGGGGGGOOHHK........",
    "......KHHOGYYGGGGGGGGGGGOGGGGGGGGGOHHK.........",
    "......KHHOGGYGGGGGGGGGGGGGGGGGGGGOHHK..........",
    "......KHHHOGGGGGGGGGGGGGGGGGGGGGOHHK...........",
    "......KHHHOOGGGGGGGGGGGGGGGGGGGOOHHK...........",
    ".......KHHHOGGGGGGGGGGGGGGGGGOOOHHK............",
    "........KHHOOGYYYGGGGGGGGGGOOOHHKK.............",
    ".........KHHOGYYYYYYYGGGGGOOHHKK...............",
    "..........KHOOGGYYYYYYYYGGOHHK.................",
    "..........KHHOGGGGGGYYYYGGOHHK.................",
    "...........KHOGGGGGGGGGGGGOHK..................",
    "...........KHOOOOOOOOOOOOOOHK..................",
    "...........KHHHHHHHHHHHHHHHHK..................",
    "............KKKKKKKKKKKKKKKK..................."
  ] };

  const hand5 = { x: 7, y: -1, rows: [
    "......................KK......................",
    ".....................KHHKKK...................",
    "....................KHHGYHHK..................",
    "...........KKKK.....KHYYYGGHK.................",
    "..........KHHHHK...KHYWWWWGHK.................",
    ".........KHHGYGGK..KHYWWWWGGHK................",
    "........KHGYWYGGK..KHYYYYYGGHK................",
    ".......KHGYYWYGGHK.KHYYYYYGGHK....KK..........",
    ".......KHGYYWYGGHK.KHYYYYYGGHK.KKKHHKK........",
    ".......KHGYYYYGGHKKHYYYYYGGOK.KHHHOGHHK.......",
    ".......KHHYYYYGGGKKHYYYYYGGHK.KHOFFFGHK.......",
    "........KHYYYYGGGKKHYYYYYGGHKKHHGGGGGGHK......",
    "..KK....KHGYYYYGGHKHYYYYGGGHKKHOGGYYGGHK......",
    ".KHHKK..KHGYYYYGGHKHYYYYGGOHKHHGGGYYGHHK......",
    ".KHHHHK.KHOYYYYGGHKHYYYYGGOHKHOGGYYYGHK.......",
    ".KGGGGHKKHOYYYYGGHKHYYYYGGOKHHGGGYYGHHK.......",
    "KHGGGGGKKHOYYYYGGHKHYYYGGGHKHHGGYYYGHK........",
    "KHGGGYGHKHOYYYYGGHHHYYYGGOHKHOGGYYGOHK........",
    "KHGGGYGGKHOYYYYGGHHYYYYGGOHHHGGYYYGHHK........",
    "KHGGGYYGHKOYYYYGGGHYYYGGGOHHOGGYYGOHK.........",
    "KHGGYYYGGKOYYYYGGGHYYYGGGOHHGGYYYGOHK.........",
    "KHGGYYYYGGOYYYYGGGHYYGGGOHHHGGYYGGHK..........",
    "KHGGYYYYGGOOYYYGGGHYGGGGOHHOGYYYGOHK..........",
    "KHGGYYYYYGGOYYYYGGGGGGGGOHHGGYYGGHK...........",
    "KHGGYYYYYGGOYYYYGGGGGGGGGOOGGGGGOHK......KK...",
    "KHOGYYYYYYGGYYYYGGGGGGGGGGGGGGGGOHK..KKKKHHK..",
    "KHHGYYYYYYYGYYYYGGGGGGGGGGGGGGGOHK.KKHHHHHHHK.",
    ".KHGYYYYYYYYYYYYGGGGGGGGGGGGGGGOHKKHHHIIIGHHK.",
    ".KHGGYYYYYYYYYYYGGGGGGGGGGGGGGOHKHHHIIIIIGGHHK",
    ".KHOGYYYYYYYYYTTTTTTGGGGGGGGGGOHHHIIIIIGGGGOHK",
    ".KHHGYYYYYYYGGGGGGGGTTTGGGGGGGOOIIIIIGGGGGGGHK",
    "..KHGYYYYYYGGGGGGGGGGGGGGGGGGTTIIIIGGGGGGGGOHK",
    "..KHGYYYYYYGGGGGGGGGGGGGGGGGTTTTTTGGGGGGGOOOHK",
    "..KHOYYYYYYGGGGGGGGGGGGGGGTTTTTTGGGGGGGOOHHKK.",
    "..KHHYYYYYYGGGGGGGGGGGGGGTTTTTGGGGGGGOHHHKK...",
    "...KHYYYYYYYGGGGGGGGGGGGTTTTGGGGGGGGOHHKK.....",
    "...KHOYYYYYYGGGGGGGGGGGGOTTGGGGGGGGOOHK.......",
    "...KHHOGYYYYGGGGGGGGGGGOTTGGGGGGGGOOHHK.......",
    "....KHOOGYYYGGGGGGGGGGGOGGGGGGGGGGOHHK........",
    "....KHHOOGGYGGGGGGGGGGOGGGGGGGGGGOHHK.........",
    "....KHHHOGGGGGGGGGGGGGGGGGGGGGGGOHHK..........",
    ".....KHHOOGGGGGGGGGGGGGGGGGGGGGOOHHK..........",
    ".....KHHHOOGGGGGGGGGGGGGGGGGGGOOHHK...........",
    "......KHHOOOGYYYGGGGGGGGGGGGOOOHHK............",
    ".......KHHOOGYYYYYGGGGGGGGGOOOHHK.............",
    "........KHOOGGGYYYYYGGGGGOOOHHKK..............",
    "........KHHOGGGGGYYYYYGGGOHHKK................",
    ".........KHOGGGGGGGYYYGGGHHK..................",
    ".........KHOOOOGGGGGGGGGOHHK..................",
    ".........KHHHHHOOOOOOGGGOHK...................",
    "..........KKKKHHHHHHHOOOOHK...................",
    "..............KKKKKKKKHHHHK...................",
    "......................KKKK...................."
  ] };

  const hand6 = { x: 8, y: -1, rows: [
    "........................KK.....................",
    ".......................KHHKKK..................",
    "......................KHHHHHHK.................",
    "............KKKK.....KHHOYYGGK.................",
    "..........KKHHHHK...KHYWWYYGGHK................",
    ".........KHHHGYGGK..KHYWWWWGGHK................",
    "........KHHGGWYGGHK.KHYYWWWGGHK................",
    "........KHGGYYWGGOK.KHYYYYYGGHK.....K..........",
    "........KHGGYYWGGOHKKYYYYYYGOK....KKHKK........",
    "........KHGGYYYGGOHKHYYYYYYGOK..KKHHHHHK.......",
    "........KHHGYYYGGOHKHYYYYYGGHK.KHHHHOGHHK......",
    "........KHHGYYYGGOHKHYYYYYGGHKKHHOFFFGGHK......",
    "...KKKK.KHHGYYYYGOHKHYYYYYGOKKKHHGGYYGGHK......",
    "..KHHHHKKHHGYYYYGOHKHYYYYGGOKKHHOGYYYGGHK......",
    ".KHHHGGKKHHGYYYYGGHKYYYYYGGHKKHHGGYYGGHHK......",
    ".KHGGGGHKKHGYYYYGGHHYYYYYGGHKHHOGYYYGGHK.......",
    "KHHGGGYGKKHOYYYYGGHHYYYYGGOHKHHGGYYGGHHK.......",
    "KHHGGGYGHKHOYYYYGGHHYYYYGGOKHHOGYYYGGHK........",
    "KHHGGYYYGKHOYYYYGGHHYYYYGGHKHHGGYYGGHHK........",
    "KHHGGYYYGKHOYYYYGGHHYYYGGOHHHOGYYYGGHK.........",
    "KHOGYYYYYGHOYYYYGGHYYYYGGOHHHGGYYGGHHK.........",
    "KHOGYYYYYGOOYYYYGGHYYYGGGOHHOGYYYGGHK..........",
    "KHOGYYYYYGGOYYYYGGHYGGGGGHHHGGYYGGOHK..........",
    "KHOGYYYYYYGOYYYYGGGGGGGGOHHOGYYYGGHK...........",
    "KHOGYYYYYYGGYYYYGGGGGGGGOHHGGYYGGOHK...........",
    "KHOGYYYYYYYGYYYYGGGGGGGGGGOGGGGGGHK............",
    "KHHOYYYYYYYGYYYYGGGGGGGGGGGGGGGGOHK..KKKKKK....",
    ".KHOGYYYYYYYYYYYGGGGGGGGGGGGGGGGHK.KKHHHHHHKK..",
    ".KHOGYYYYYYYYYYGGGGGGGGGGGGGGGGOHKKHHHHIIIHHHK.",
    ".KHOGYYYYYYYYGTTTTTGGGGGGGGGGGGHKHHHHIIIIIGHHHK",
    "..KHGYYYYYYGGGGGGGGTTGGGGGGGGGOHHHIIIIIIGGGGHHK",
    "..KHGYYYYYYGGGGGGGGGGTTGGGGGGGOOIIIIIIGGGGGGHHK",
    "..KHOYYYYYYGGGGGGGGGGGGGGGGGGTTTTTIGGGGGGGGOHK.",
    "..KHOYYYYYYGGGGGGGGGGGGGGGGTTTTTIGGGGGGGGOOOHK.",
    "...KHYYYYYYGGGGGGGGGGGGGGTTTTGGGGGGGGGGOOHHKK..",
    "...KHOYYYYYYGGGGGGGGGGGTTTTGGGGGGGGGGOHHKKK....",
    "...KHHGYYYYYGGGGGGGGGGGTOTGGGGGGGGGGOHKK.......",
    "...KHHOGYYYYGGGGGGGGGGGTOTGGGGGGGGGOHK.........",
    "....KHHOGGYYGGGGGGGGGGTOTGGGGGGGGGOHHK.........",
    "....KHHOGGGYGGGGGGGGGGTOGGGGGGGGGOOHK..........",
    "....KHHHOGGGGGGGGGGGGGOGGGGGGGGGOOHK...........",
    "....KHHHOOGGGGGGGGGGGGGGGGGGGGGOOHK............",
    ".....KHHHOGGGGGGGGGGGGGGGGGGGGOOHHK............",
    "......KHHOOGYYYGGGGGGGGGGGGGGOOHHK.............",
    ".......KHHOGYYYYYGGGGGGGGGGOOOHHK..............",
    "........KHOGGGYYYYYGGGGGGOOOHHKK...............",
    "........KHOGGGGGYYYYYGGGOOHHKK.................",
    "........KHOGGGGGGGYYYGGGOHHK...................",
    "........KHOOOOGGGGGGGGGOOHK....................",
    "........KHHHHHOOOOOOGGGOHHK....................",
    ".........KKKKHHHHHHHOOOOHK.....................",
    ".............KKKKKKKKHHHHK.....................",
    ".....................KKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wave = Math.sin(t * Math.PI / 16) * pulse(t, 1, 8, 48, 62);
    const pose = 3 + Math.round(wave * 3);
    const palm = [hand0, hand1, hand2, hand3, hand4, hand5, hand6][pose];
    const lag = Math.sin((t - 2) * Math.PI / 16) * pulse(t, 3, 10, 50, 64);
    palm.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = i + palm.x, y = j + palm.y;
        const pinky = x < 13 + Math.round(4 * wave) && y < 26;
        const shift = pinky ? Math.round((lag - wave) * 2) : 0;
        if (y === 25 && shift < 0) dot(x, y, row[i]);
        dot(x, y + shift, row[i]);
      }
    });
    return canvas;
  };
})();
return openhand_16bit;
},
function(){
const bootprint_16bit = (() => {
  // 靴跡　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20172a", D: "#372638", B: "#594459", S: "#806477",
    A: "#9f8492", C: "#bda4aa", n: "#dcc2bc"
  };

  const sole = { x: 7, y: 0, rows: [
    "....................KKKKKKKKK...........",
    "..................KKKKKKKKKKKKK.........",
    "................KKKKKKDDBBDDDDKKK.......",
    "..............KKKKKKDDBBBBSSBDDKKKK.....",
    ".............KKKKKDDBBSSSSSSSBBDKKKK....",
    "............KKKKDDKBSSSSSSSSSBBBDDKKK...",
    "...........KKKKDKKKKKSSSSSSBBBBBBDDKK...",
    "..........KKKKKKKKKKKKSSSBBBBBBBBBDDKK..",
    ".........KKKKKKKKKKKKKKKBBBBBBBBBBBDDK..",
    ".........KKKDDKKKBKKKKKKKBBKBBBBBBBBDKK.",
    "........KKKDDSSBBBBBKKKKKKBKKKBBBBBBDKK.",
    ".......KKKKKKSBBBBBBBKKKKKKKKKKKBBBBDKKK",
    "......KKKKKKKKSBBBBBBBBKKKKKKKKBBBBBDDKK",
    ".....KKKKKKKKKKKBBBBBBBBKKKKKKKBBBBBDDKK",
    ".....KKKKKBKKKKKKBBBBBBKKKKKKKKKBBBBDDKK",
    "....KKKDDBBBBKKKKKBBBBBBKKKKBKKKKKBBDDKK",
    "....KKDDBSBBBBBKKKKBBBBKKKKBBBBKKKKBDDK.",
    "...KKDDBBBSSBBBBBKKKBBKKKKKBBBBBBKKDDKK.",
    "...KKDBBBBBBSSBBBBKKKKKKKKBBBBBBBBDDKKK.",
    "..KKDKKBBBBBBBSBBKKKKKKKKBBBBBBBBKDKKKK.",
    "..KKKKKKKBBBBBBBBKKKKKKKKKBBBBBBBDDKKK..",
    ".KKKKKKKKKBBBBBBBBBKKBKKKKKBBBBBDDKKK...",
    ".KKKKKKKKKKKBBBBBBBKBBSBKKKKKBBDDKKKK...",
    ".KKDDBKKKKKKKKBKKBKKBBBSBKKKKKDDKKKK....",
    ".KKDDBBBKKKKKKKKKKKBBBBBSSBKKKDKKKK.....",
    "KKKDDDBBBKKKKKKKKKKBBBBBBBSBKKKKKK......",
    "KKKDDDDDBBBKKKKKKKBBBBBBBBBDKKKKK.......",
    "KKDDDDDDDBBBBKKKKKKKBBBBBBKKKKKK........",
    "KKDDDDDDDDBBBBBKKKKKKKBBKKKKKK..........",
    ".KKKDDDDDDDDBBBBKKKKKKKKKKKKK...........",
    "...KKKKDDDDDDDDDDDKKKKKKKKK.............",
    ".....KKKKKDDDDDDDDDDKKKKKK..............",
    ".......KKKKKKDDDDDDDDKKK................",
    ".........KKKKKKDDDDDKKK.................",
    "...........KKKKKKDDKKK..................",
    ".............KKKKKKKK...................",
    ".................KKK...................."
  ] };

  const heel = { x: -1, y: 30, rows: [
    "..........KK..............",
    ".......KKKKKKK............",
    "......KKBDKKKKKK..........",
    ".....KKBSSBDKKKKK.........",
    "....KKKBSSSSBDKKKKK.......",
    "...KKKBBBSSSSSDKKKKK......",
    "..KKKBKKBBBSSSSSDKKKKK....",
    "..KKKDKKKKBBBSSSSDKKKKKK..",
    ".KKKDDDKKKKKBBBSSBBDKKKKK.",
    ".KKDBDDDDKKKKBBBBBBBBDKKKK",
    "KKDDBBBDDDDKKKKBBBBBBBDKKK",
    "KKDDBBBBBDDDKKKKBBBBBBKKK.",
    "KKKBBBBBBBDDDDKKKKBBBDKKK.",
    "KKKBBBBBBBBBDDDKKKKKBKKK..",
    ".KKBBBBBBBBBBBDDDKKKKKKK..",
    ".KKKBBBBBBBBBBBBDDDKKKK...",
    ".KKKDDBBBBBBBBBBBDDKKK....",
    "..KKKKDBBBBBBBBDDKKKK.....",
    "...KKKKKDBBDDDDKKKKK......",
    ".....KKKKKDDDKKKKK........",
    ".......KKKKKKKKKK.........",
    ".........KKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 7, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const cycle = (t + 16) % 48;
    for (const part of [heel,sole]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i, y = part.y + j;
          const delay = Math.round((x - y + 51) / 6);
          const ink = pulse(cycle, delay, delay + 6, delay + 16, delay + 29);
          const c = row[i];
          if (c === ".") continue;
          const index = ["K","D","B","S"].indexOf(c);
          const tone = Math.min(6, index + Math.round(3 * (1 - ink)));
          dot(x, y + (part === heel ? 3 : 0), ["K","D","B","S","A","C","n"][tone]);
        }
      });
    }
    return canvas;
  };
})();
return bootprint_16bit;
},
function(){
const brokenheart_16bit = (() => {
  // 割れたハート　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0"
  };

  const left = { x: -1, y: -1, rows: [
    "...........KKKK...........",
    ".......KKKKMMMMKK.........",
    "......KMMMMRREMMMKK.......",
    ".....KMMERRRRRREMMMK......",
    "....KMERRPPPPPPPREMMK.....",
    "...KMRRRPPPWWWWPPPEMMK....",
    "..KMERRPPWWWWWWPPPPREMK...",
    ".KMMRRPWWWWWWWWRRRRRREMK..",
    ".KMERPPWWWWWWWWRRRRREMK...",
    ".KERPPWWWWWWWRRRRRREMK....",
    ".KERPPWWWWRRRRRRRREEMK....",
    ".KRRPWWWWWRRRRRRREEMK.....",
    "KMRRPPPWWRRRRRRRREMK......",
    "KMRRPPPPPRRRRRRREMK.......",
    "KMERPPPPRRRRRRREEMK.......",
    "KMERPWWWRRRRRREEMK........",
    "KMERRWWWRRRRREEMPK........",
    ".KMERWWWRRRRRRREEPKK......",
    ".KMERRRRRRRRRRRREEPMKK....",
    "..KMERRRRRRRRRRRRREPPMKK..",
    "..KMEERRRRRRRRRRRRRREPEMK.",
    "...KMERRRRRRRRRRRRRRREPEMK",
    "...KMEERRRRRRRRRRRRREEEMK.",
    "....KMEERRRRRRRRRRREEMMK..",
    ".....KMEEERRRRRRRRREMMK...",
    ".....KMMEEERRRRRRRMMKK....",
    "......KMMEEEERRRRMMK......",
    ".......KMMEEEEERMMK.......",
    "........KMMEEEEEMMK.......",
    "........KMMMEEEEEMMK......",
    ".........KMMEEEEEMMK......",
    "..........KMMEEEEMMK......",
    "...........KMMEEEMMMK.....",
    "............KMMEEEMMK.....",
    ".............KMMEEMMK.....",
    "..............KMMEMMK.....",
    "...............KMMMMMK....",
    "................KKMMMK....",
    "..................KMMK....",
    "...................KMMK...",
    "....................KMK...",
    ".....................K...."
  ] };

  const right = { x: 20, y: -1, rows: [
    "...............KKKK...........",
    "............KKKMMMMKKKK.......",
    "..........KKMMMEEEEMMMMK......",
    ".........KMMMRRRRRRRREEMK.....",
    "........KMMRPPPPPPPRRREEMK....",
    ".......KMMRPPWWPPPRRRRRREMK...",
    ".......KERPWWWWPRRRRRRRRRMMK..",
    "......KRPPWWWWRRRRRRRRRRRRMMK.",
    ".....KRPPPWWPRRRRRRRRRRRRREMK.",
    "....KEPPIIPPRRRRRRRRRRRRRREMK.",
    "....KPPPIIPRRRRRRRRRRRRRRREMK.",
    "...KEPPPPPRRRRRRRRRRRRRRRRREMK",
    "..KMRPPPPRRRRRRRRRRRRRRRRRREMK",
    ".KMERRPPPRRRRRRRRRRRRRRRRRREMK",
    ".KMRRRPPRRRRRRRRRRRRRRRRRRREMK",
    "KMEERRPRRRRRRRRRRRRRRRRRRRRMMK",
    ".KMEERRRRRRRRRRRRRRRRRRRRREMMK",
    "..KMMEERRRRRRRRRRRRRRRRRREEMK.",
    "...KKMEERRRRRRRRRRRRRRRREEEMK.",
    ".....KMMERRRRRRRRRRRRRREEEMMK.",
    "......KMMEERRRRRRRRRRREEEEMMK.",
    ".......KKMMERRRRRRRRRREEEMMK..",
    ".......KMMERRRRRRRRRREEEEMMK..",
    "......KMMERRRRRRRRRREEEEMMK...",
    ".....KMMERRRRRRRRRREEEEMMK....",
    "....KMERRRRRRRRRRRREEEMMK.....",
    "...KMERRRRRRRRRRRRREEEMMK.....",
    "..KMERRRRRRRRRRRRREEEMMK......",
    ".KMERRRRRRRRRRRREEEEMMK.......",
    "KMPRRRRRRRRRRRREEEEMMK........",
    "KMPRRRRRRRRRRREEEEMMK.........",
    "KMMPRRRRRRRRREEEEMMK..........",
    ".KMPRRRRRRREEEEEMMK...........",
    ".KMPRRRRREEEEEMMMK............",
    ".KMPRREEEEEEEMMKK.............",
    ".KMMPEEEEEEEMMK...............",
    "..KMPEEEEEEMMK................",
    "..KMEEEEEEMMK.................",
    "..KMEEEEMMMK..................",
    "..KMMEEMMMK...................",
    "..KMMEMMMK....................",
    "...KMMMKK.....................",
    "...KMMK.......................",
    "...KMK........................",
    "....K........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 52;
    const split = pulse(t, 6, 14, 28, 45);
    const shake = t > 13 && t < 27 ? [0,1,0,-1][t % 4] : 0;
    const dx = 1 + Math.round(1.1 * split), dy = Math.round(2 * split);
    paint(left, -dx - shake, -dy);
    paint(right, dx + shake, dy);
    return canvas;
  };
})();
return brokenheart_16bit;
},
function(){
const rssfeed_16bit = (() => {
  // フィード配信　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#8d3218", J: "#c5490c",
    O: "#f0650b", T: "#ff8614", G: "#ffb530", Y: "#ffe17a",
    I: "#fff0a1"
  };

  const dotMark = { x: -2, y: 33, rows: [
    ".....KKKKKKK.....",
    "...KKKKKKKKKK....",
    "..KKKKGGGOOKKK...",
    ".KKKGYYYGGGOKKK..",
    ".KKGYWWWYGGGOKKK.",
    "KKKYYWWWYYGGOOKK.",
    "KKGYYWWWYYGGGOKKK",
    "KKGYYYYYYYGGGOJKK",
    "KKGGYYYYYGGGGOJKK",
    "KKJGGYYYGGGGOOJKK",
    "KKKGGGGGGGGGOJKKK",
    ".KKJGGGGGGGOJJKK.",
    ".KKKJJGGGOOJJKKK.",
    "..KKKJJJJJJJKKK..",
    "...KKKKJJJKKKK...",
    "....KKKKKKKKK....",
    "......KKKKK......"
  ] };

  const inner = { x: -2, y: 14, rows: [
    ".KKK................................",
    "KKKKKKKKKKK.........................",
    "KKOKKKKKKKKKKK......................",
    "KKOOOOOOOOKKKKKKK...................",
    "KKOOIWWWWWOOOKKKKKK.................",
    "KKOOIIIWWWIIIOOOKKKK................",
    "KKOOTTTTTTIIIGGGOOKKKK..............",
    "KKOOTTTTTTTTTTGGGOOKKKK.............",
    "KKOOTTTTTTTTTTTTGGGOOKKK............",
    "KKOOOOOOOOTTTTTTTTGGGOKKK...........",
    "KKOOOOOOOOOOTTTTTTTGGGOKKK..........",
    "KKKKKKKKKOOOOOTTTTTTTGGOKKK.........",
    ".KKKKKKKKKKKOOOOTTTTTTGGOKKK........",
    "........KKKKKKOOOOTTTTTGGOKKK.......",
    "...........KKKKOOOOTTTTTGGOKKK......",
    ".............KKKKOOOTTTTTGGOKK......",
    "..............KKKKOOOTTTTGGOKKK.....",
    "................KKKOOOTTTTGGOKKK....",
    ".................KKKOOOTTTTGOOKK....",
    "..................KKKOOTTTTGGOKKK...",
    "...................KKOOOTTTTGGOKK...",
    "...................KKKOOTTTTGGOKK...",
    "....................KKKOOTTTTGOKKK..",
    ".....................KKOOTTTTGGOKK..",
    ".....................KKKOOTTTTGOKK..",
    "......................KKOOTTTTGOKKK.",
    "......................KKOOOTTTGGOKK.",
    "......................KKKOOTTTGGOKK.",
    ".......................KKOOTTTTGOKK.",
    ".......................KKOOTTTTGOKK.",
    ".......................KKOOTTTTGOKK.",
    ".......................KKOOTTTTGOKK.",
    ".......................KKOOOOOOOOKKK",
    ".......................KKOOOOOOOOOKK",
    ".......................KKKKKKKKKKKKK",
    "........................KKKKKKKKKKK."
  ] };

  const outer = { x: -2, y: -2, rows: [
    ".KKK................................................",
    "KKKKKKKKKKKKK.......................................",
    "KKOKKKKKKKKKKKKKK...................................",
    "KKOOOOOOOOOOKKKKKKKK................................",
    "KKOOIWWWWWIIOOOOKKKKKK..............................",
    "KKOOIIIIWWIIIGGGOOOKKKKKK...........................",
    "KKOOTTTTTTTTITGGGGGOOKKKKK..........................",
    "KKOOTTTTTTTTTTTTTGGGGOOOKKKK........................",
    "KKOOTTTTTTTTTTTTTTTTGGGOOKKKKK......................",
    "KKOOOOOOOOOOTTTTTTTTTTGGGOOKKKK.....................",
    "KKOOOOOOOOOOOOOTTTTTTTTTGGGOOKKK....................",
    "KKKKKKKKKKKOOOOOOOTTTTTTTTGGOOKKKK..................",
    ".KKKKKKKKKKKKKKOOOOOTTTTTTTGGGOKKKK.................",
    "..........KKKKKKKJOOOOTTTTTTTGGOOKKK................",
    "..............KKKKKKOOOOTTTTTTGGOOKKK...............",
    "................KKKKKKOOOTTTTTTGGOOKKK..............",
    "...................KKKKOOOOTTTTTGGGOKKK.............",
    ".....................KKKKOOOTTTTTGGGOKKK............",
    "......................KKKKOOOTTTTTGGOOKKK...........",
    "........................KKKOOOTTTTTGGOOKK...........",
    ".........................KKKKOOTTTTTGGOKKK..........",
    "..........................KKKKOOTTTTTGGOKKK.........",
    "............................KKKOOTTTTTGGOKKK........",
    ".............................KKKOOTTTTTGOOKK........",
    "..............................KKOOOTTTTGGOKKK.......",
    "..............................KKKOOOTTTTGGOKK.......",
    "...............................KKKOOTTTTTGOKKK......",
    "................................KKKOOTTTTGGOKKK.....",
    ".................................KKOOOTTTTGOOKK.....",
    ".................................KKKOOTTTTGGOKK.....",
    "..................................KKKOOTTTTGOKKK....",
    "...................................KKOOTTTTGGOKK....",
    "...................................KKKOOTTTTGOKKK...",
    "....................................KKOOTTTTGGOKK...",
    "....................................KKJOOTTTGGOKK...",
    "....................................KKKOOTTTTGOKKK..",
    ".....................................KKOOTTTTGGOKK..",
    ".....................................KKKOOTTTGGOKK..",
    "......................................KKOOTTTTGOKK..",
    "......................................KKOOTTTTGOKKK.",
    "......................................KKOOOTTTGGOKK.",
    "......................................KKKOOTTTGGOKK.",
    ".......................................KKOOTTTGGOKK.",
    ".......................................KKOOTTTTGOKK.",
    ".......................................KKOOTTTTGOKK.",
    ".......................................KKOOTTTTGOKK.",
    ".......................................KKOOTTTTGOKK.",
    ".......................................KKOOTTTTGOKK.",
    ".......................................KKOOOOOOOOKKK",
    ".......................................KKOOOOOOOOOKK",
    ".......................................KKKKKKKKKKKKK",
    "........................................KKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const pop = pulse(t, 2, 7, 9, 16);
    stretch(dotMark, 6, 41, 1 + .075 * pop, 1 + .075 * pop, 0, -Math.round(pop * 2));
    for (const [arc, lag] of [[inner,8],[outer,20]]) {
      const flash = pulse(t, lag, lag + 6, lag + 9, lag + 22);
      arc.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = arc.x + i, y = arc.y + j;
          const c = row[i];
          if (c === ".") continue;
          const travel = (t - lag) * .092;
          const d = Math.abs(Math.atan2(x, 47 - y) - travel);
          if (flash > 0 && d < .23 && c !== "K" && c !== "H") dot(x, y, d < .11 ? "W" : "Y");
          else if (flash > .5 && c === "T") dot(x, y, "G");
          else dot(x, y, c);
        }
      });
    }
    return canvas;
  };
})();
return rssfeed_16bit;
},
function(){
const eject_16bit = (() => {
  // 取り出し　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const triangle = { x: -2, y: -1, rows: [
    "........................KKKKKK........................",
    ".......................KKKKKKKK.......................",
    "......................KKKaaaaKKK......................",
    ".....................KKKadddcaKKK.....................",
    "....................KKKadnnnncaKKK....................",
    "...................KKKadnnnnddcaKKK...................",
    "..................KKKadnnnnddddcaKKK..................",
    ".................KKKadnnWWddddddcaKKK.................",
    "................KKKadnnWWWdddddddcaKKK................",
    "...............KKKadnnWWWdddddddddbaKKK...............",
    "..............KKKadnnWWWdddddddddddbaKKK..............",
    ".............KKKadnnnWWddddddddddddcbaKKK.............",
    "............KKKadnWWWWddddddddddddddcbaKKK............",
    "............KKadnWWWWddddddddddddddddcbaKKK...........",
    "...........KKKcnWWWWddddddddddddddddddcbaKK...........",
    "..........KKKadWWWWddddddddddddddddddddcaKKK..........",
    ".........KKKadWWWWddddddddddddddddddddddcaKKK.........",
    "........KKKadWWWWddddddddddddddddddddddddcaKKK........",
    ".......KKKadWWWWdddddddddddddcccccccddddddcaKKK.......",
    "......KKKadWWWWdddddddddddccccccccccccccccccaKKK......",
    ".....KKKadnnnndddddddddccccccccccccccccccccccaKKK.....",
    "....KKKadnnnnddddddddccccccccccccccccccccccccbaKKK....",
    "...KKKadnnnnddddddccccccccccccccccccccccccccccbaKKK...",
    "..KKKadnnnnddddccccccccccccccccccccccccccccccccbaKKK..",
    ".KKKadnnnddcccccccccccccccccccccccccccccccccccccbaKKK.",
    "KKKadnnccccccccccccccccccccccccccccccccccccccccccbaKKK",
    "KKaccddddddddddddddddddddcccccccccccccccccccccccccbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const bar = { x: -2, y: 35, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.",
    "KKKbnnWWWWWWWWWWWWWnnWWWWnnnnnnnnnnnnnnnnnnnndddddbKKK",
    "KKacdnWWWWWWWWWWWWWnnWWWWnnnnnnnnnnnnnnnnnnnnddddcbaKK",
    "KKacdddddddddddddddddddddddddddddddddddddddddddddcbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccdcbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 52;
    const press = pulse(t, 4, 8, 11, 16);
    const jump = pulse(t, 10, 16, 17, 27);
    const settle = pulse(t, 27, 29, 30, 34);
    const dy = Math.round(2 * press - 5 * jump * (2 - jump) + 2 * settle);
    paint(bar, 0, 1 + Math.round(2 * press));
    paint(triangle, 0, dy);
    return canvas;
  };
})();
return eject_16bit;
}
]);
