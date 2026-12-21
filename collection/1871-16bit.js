window.pixelBatch("1871-16bit",[
function(){
const fruitjelly_16bit = (() => {
  // ゼリー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#42162c", W: "#fffcf5", M: "#950b36", E: "#cf0934ed",
    R: "#fc253edf", P: "#ff7489f5", I: "#ffdc98", p: "#ff90b5",
    u: "#ffcedc"
  };

  const jelly = { x: -26, y: -21, rows: [
    "....................KKKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKRRRRRRRRRMKKKKKKKKK.............",
    "..........KKKKKKRRRRPPPPPPPPPRRRRRRMKKKKKK...........",
    ".........KKKKRRPPPPPPPPPPPPPPPPPPPRRRRMKKKK..........",
    ".........KKRRPPPPPPPPPPPPRRRRRRRPuuuuRRRMKKK.........",
    "........KKKRPPPPPPPPPRRRRRRRRRRRRuuuuRRRMMKKK........",
    ".......KKKRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRMMKK........",
    ".......KKMMRRRRPPPPPPRRRRRRRRRRRRRRRRRRRMMMKKK.......",
    "......KKKMMRRRRRRRRRPPPPPRRRRRRRRRRRRRRRMMMMKK.......",
    "......KKMERMMRRRRRRRRRRRRRRRRRRRRRRRRRMMMMPMKK.......",
    "......KKMERRMMMMRRRRRRRRRRRRRRRRRRRMMMMMMPPMKKK......",
    "......KKMPPPPPMMMMMMMRRRRRRRRRMMMMMMMMMMMPPPMKK......",
    ".....KKKEPuuuPRRMMMMMMMMMMMMMMMMMMMMEMMMMPPPMKK......",
    ".....KKMEPuuuPRMMRPWWPMMMMMMMMMRREEEEMMMMPPPMKK......",
    ".....KKMPuuuPRRMMRPWWPPRRRREERRRREEEEMMMMMPPMKKK.....",
    ".....KKEPuuuPRRMMRPIIPPRRRREERRRRREEEMMMMMPPPMKK.....",
    "....KKKEPuuuPRRMMPPIIPRRRRREERRRRREEEMMMMMPPPMKK.....",
    "....KKMEuWWPPRMMRPPPPPRRRRREERRRRREEEMMMMMPPPMKKK....",
    "....KKMEuWWPPRMMRPPPPPRRRRREERRRRREEEEMMMMMPPMMKK....",
    "....KKERuWWPPRMMRPPPPPRRRRREERRRRRREEEMMMMMPPPMKK....",
    "...KKKEuuuPPRRMMRPPPPRRRRRREEERRRRREEEMMMMMPPPMKKK...",
    "...KKMEuuPPPRRMMRPPPPRRRRRREEERRRRREEEMMMMMMPPMMKK...",
    "...KKEEPPPPPRMMMPPPPRRRRRRREEERRRRREEEMMMMMMMREMKK...",
    "...KKERPPPPPRMMMPPPRRRRRRRREEERRRRREEEEMMMMMRREMKK...",
    "..KKKERPPPPRRMMMPPRRRRRRRRREEERRRRRREEEMMMMMRRRMKKK..",
    "..KKEEPPPPRRRMMMPRRRRRRRRMREEERRRRRREEEMMMMRRRREMKK..",
    "..KKEEPPRRRRRMMMRRRRRRRRMMREEERRRRRREEEMMMMRRRRRMKK..",
    ".KKKERPRRRRRMMMMRRRRRRRMMMREEERRRRREEEEMMMRRRRRRMKKK.",
    ".KKMERRRRRRRMMMMRRRRRRMMMMREEEERRRREEEEMMMRRRRRRMMKK.",
    "KKKEERRRRRRRMMMRRRRRRMMMMMREEEERRREEEEEEMMRRRRRRRMKKK",
    "KKMEERPPRRRRMMMRRRRRRMMMMMREEEEERREEEEEEMMRPPPPRRMMKK",
    "KKMMERPPPPRMMMMRRRRRMMMMMRREEEEEREEEEEEEMMRPPPPREMMKK",
    "KKKMMRRPPPPMMMMRRPPPMMMMMRREEEEEEEEEEEEEEMMMRREEMMKKK",
    ".KKKMMMRRPPMMMMRRPPPPPPMMRREEEEEEEEEEEEEEMMMEEEMMMKK.",
    "..KKKMMMEERREMMRRRRPPPPMMRREEEEpppppEEEEEEMEEMMMMKKK.",
    "...KKKMMMMMMMMMRRRRMMMMMMRMMMEEEEEEEEEEMMMMMMMMMKKK..",
    "....KKKKKKMMMMMMMRRMMMRRRMMMMEEEEEEEEEMMMMMMKKKKKK...",
    ".....KKKKKKKKKKMMMMMMRRMMMMMMMMMMEEEEMMMKKKKKKKKK....",
    ".........KKKKKKKKMMMMMMMMMMMMMMMMMMMMMMKKKKKK........",
    "..............KKKKKMMMMMKKKKKKKKMMMMMKKKK............",
    "................KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..................KKKKKKK......KKKKKKK..............."
  ] };

  const gloss = { x: -12, y: -16, rows: [
    "..WWWWWW",
    "WWWWWWWW",
    "WWW.....",
    "uuu....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    const wobble = .65 + .35 * Math.cos(a);
    const shift = y => Math.max(0, 16 - y) * .105 * wobble * Math.sin(3 * a + y * .09);
    bend(jelly, (_, y) => shift(y));
    paint(gloss, Math.round(shift(-15) + 1.6 * Math.cos(3 * a)));
    return canvas;
  };
})();
return fruitjelly_16bit;
},
function(){
const applepie_16bit = (() => {
  // アップルパイ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#41202a", S: "#be897480", A: "#ffead8a0", W: "#fffcf5",
    H: "#772d20", J: "#a84418", O: "#e3731d", T: "#ffa539",
    G: "#ffc53a", Y: "#fff692", I: "#ffe390"
  };

  const pie = { x: -27, y: -18, rows: [
    "..................KKKKK................................",
    ".................KKKKKKK...............................",
    "............KKKKKKKOOOKKK..............................",
    "...........KKKKKKKTTTOOKKK.............................",
    "..........KKKOOOKTIITTOOKKK............................",
    "........KKKKTTTOOOTTTOOOHKK............................",
    "......KKKKKTIITTOOOOOOOOHKKKK..........................",
    ".....KKKKJHOTTTOOOHOOOOHHJKKKKK........................",
    "....KKKOOOHOOOOOOOHOOOHHTJJJKKKKK......................",
    "...KKKTTTOOHOOOOOHHHHHHITTOJJJKKKKK....................",
    "..KKKTIITTOOHOOOHHIHHHTTITTOOJJJKKKKK..................",
    "..KKHOTTTOOOHHHHHTTTTTJTTIITTTTJJJKKKKK................",
    "..KKHOOOOOOOHHHHITTTTJOJTTTITTTITTJJKKKKK..............",
    "..KKHHOOOOOHHOJTTITTJOOOJTTTITTTIITTJJKKKKK............",
    "..KKHOOOOOHHOOOJTTITTOOOOJJTTITTTTITTTJJKKKKK..........",
    ".KKKTTTOOHHJOOITJTTITTOOITTJTTIJTTTIITTJJJKKKKK........",
    "KKKTIITTOOJJJITTTJTTITTITTTTJTTIJJTTTITTOJJJKKKKK......",
    "KKHOTTTOOOHJITTTTJJTTITTTTTJOJTTITJTTTIITTOJJJKKKKK....",
    "KKHOOOOOOOHJTTTTJOOJTTITTTJOOOJTTIIJJTTTIITTTJJJKKKKK..",
    "KKHHOOOOOOHJTTTJOOOOJTTITTOOOOIJTTTITJTTTTITTOOJJJKKKK.",
    "KKKHHOTTTOOJJJJJOOOITJTTITTOOITTJTTTITJJTTTIITTOOJJJKKK",
    ".KKKHTIITTOOOOOJOOITTTJTTITTITTTTJJTTITTJJTTTITTOOJJJKK",
    ".KKHHOTTTOOTTTOOJOTTTTJJTTTTTTTTJOJJTTTTTTJTTTTTJJJJJKK",
    ".KKHHOOOOOTIITTOOJTTTJJJJTTTTTTJJJJJJTTTTTJJGGGGGGJJHKK",
    ".KKHHHOOOHOTTTOOTTIIIIIIIIIIIIIIIITTTTTTTTTTGGGGGGTTHKK",
    ".KKHJHHOOHOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKKK",
    ".KKHJOHHHHHOOOOOHHTTYYYYYYGGIIIIIIGGHOGGGGGGGOJJJIJHKK.",
    ".KKHJOOHHHHHOOOHHOYYYYYYYYTGGGIIIGGGGHOGGGGGGGOOJOJHKK.",
    ".KKHJOOTHHTHHHHHJOYYYYYYTTTTGGGGGGGHHHHGGGGGGGOOOOHHKK.",
    ".KKHJOOTHHTTHHHIJOYYYYTTTTTOOHGGHHOOOOOOOOOJIIIIIOOKKK.",
    ".KKHJJOOTTTTTTTIJOOOTTTTTOOOOOOOOJJJIIIIIIIIIIIIIOOKK..",
    ".KKKHHJJOOTTTTTIJOOOOTTJJJJJIIIIIIIIIIIIIIIIOOOOOOOKK..",
    "..KKKKHHJOIIITTIJJJJIIIIIIIIIIIIIIIIOOOOOOOOOOOHKKKKK..",
    "...KKKKHHHOOOOTIIIIIIJJJIIIIOOOOOOOOOOOOHHHKKKKKKKKK...",
    ".....KKKKHHHOOOIIIIIOOOOOOOOOOOOOHHHHHKKKKKKKKKKK......",
    "......KKKKKHHOOOOOOOOOOOOOHHHHHHHKKKKKKKKKKK...........",
    "........KKKKHHHOOOOHHHHHHHHKKKKKKKKKKKK................",
    "..........KKKKHHHHHKKKKKKKKKKKKKKK.....................",
    "...........KKKKKKKKKKKKKKKKK...........................",
    ".............KKKKKKK..................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const t = frame % 68;
    paint(pie);
    for (const [x, lag] of [[-7, 0], [5, 22]]) {
      const age = (t + lag) % 34;
      if (age > 25) continue;
      const h = Math.round(9 * Math.sin(age * Math.PI / 26));
      for (let j = 0; j < h; j++) {
        const y = (x > 0 ? -6 : -12) - Math.round(age * .45) - j;
        const u = x + Math.round(Math.sin((j - age) * .45) * 1.6);
        if (j % 2 || h > 4) dot(u - 1, y, "S");
        span(u, y, j < h / 2 ? 2 : 1, age > 16 ? "A" : "W");
      }
    }
    return canvas;
  };
})();
return applepie_16bit;
},
function(){
const peas_16bit = (() => {
  // グリーンピース　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", Y: "#eff986", F: "#fff1ca", V: "#124630",
    N: "#217d39", U: "#62b631", L: "#b0e748", v: "#98e443"
  };

  const upper = { x: -26, y: -18, rows: [
    "................................................KKK....",
    "...................................KKKKKKKK....KKKKKK..",
    "..........................KKKKKKKKKKKKKKKKKKKKKKKVKKKK.",
    "....................KKKKKKKKKKKKKKKKVVVVVVKKKKKKVVVNKKK",
    "..................KKKKKKKKKVVVVVVVVVVNNNNVVVKKVVVVNVVKK",
    "................KKKKKVVVVVVVVVNNNNNNNUUUUUUUVVVVNNVVKKK",
    "..............KKKKKVVVVVVNNNUUUULLLLLLLLUUUUUUVNNVKKKK.",
    "............KKKKKVVVVVNNUUUULLLYYYLLLLUUUUUUUUUNVKKKK..",
    "...........KKKKVVVVNUUUULLLYYYYLLLUUUUUUUUUNNNNKKKK....",
    "..........KKKVVVVNUULLLLLLLLLLUUUUUUNNNNNNNNNNNKKK.....",
    ".........KKKVVVNUULLLLLLLLUUUUUNNNNNNNNNNNNNNNVKK......",
    ".......KKKKVVNNLLLLLLLLUUUUUNNNNNNNNNNNNNNNNNVKKK......",
    "......KKKKVNNLLLLLLLLUUUUNNNNNNNNNNNNNNNNNVVVVKK.......",
    ".....KKKVNNULLLLLLLUUUNNNNNNNNNNNNNNNNVVVVVVVVKK.......",
    "....KKKVNNULLLLLLUUUNNNNNNNNNNNNNNVVVVVVVVVKKKKK.......",
    "...KKKVVNULLLLLUUUNNNNNNNNNNNNVVVVVVVVKKKKKKKKK........",
    "..KKKVVNNLLLLUUUNNNNNNNNNNVVVVVVKKKKKKKKKKKK...........",
    "..KKVVVNLLLUUUUNNNNNNNNVVVVKKKKKKKKKKKK................",
    "..KKVVNLLUUUUNNNNNNNVVVKKKKKKKKKK......................",
    ".KKKVVNUUUUNNNNNNVVVVKKKKKKK...........................",
    ".KKVVNUUUUNNNNNVVVKKKKKK...............................",
    ".KKVVNUUNNNNVVVVKKKKKK.................................",
    ".KKVNUNNNVVVVVKKKKK....................................",
    "KKKVNNVVVVVKKKKKK......................................",
    "KKVVVVVVVKKKKKK........................................",
    "KKVVVVKKKKKK...........................................",
    "KKVVKKKKKK.............................................",
    "KKKKKKK................................................",
    ".KKKK.................................................."
  ] };

  const pod = { x: -28, y: -11, rows: [
    "..............................................KKKKK...",
    "........................................KKKKKKKKKKKK..",
    "...................................KKKKKKKKKKKKVVVKKK.",
    "................................KKKKKKKKKVVVVVVVVVVKKK",
    ".............................KKKKKKKVVVVVVVVVVVVLLNNKK",
    ".........................KKKKKKKKVVVVVVVVVVVNNLLLNNVKK",
    "......................KKKKKKKKVVVVVVVVVVNNNLLLLLLNNVKK",
    "...................KKKKKKKVVVVVVVVVVNNNNLLLLLLLLNNVKKK",
    ".................KKKKKKVVVVVVVVVVNNNNLLLLLLLLLLUNNVKK.",
    "...............KKKKKVVVVVVVVVNNNNNLLLLLLLLLLLUUNNVKKK.",
    ".............KKKKKVVVVVVVNNNNNNLLLLLLLLLLLLUUUUNNVKK..",
    "...........KKKKKVVVVVVNNNNNLLLLLLLLLLLLLLUUUUUNNVKKK..",
    ".........KKKKKVVVVVNNNNNLLLLLLLYYLLLLLUUUUUUUNNNKKK...",
    ".......KKKKKVVVNNNNNNLLLLLLLYYYLLLLLUUUUUUUNNNNVKK....",
    "......KKKKVVNNNNNNLLLLLLLYYYLLLLLLUUUUUUULNNNNVKKK....",
    ".....KKKVVNNNNNNLLLLLLYYYLLLLLLUUUUUUUULLNNNVVKKK.....",
    ".....KKVVNNNNNLLLLLYYYLLLLLLLUUUUUUUUNLNNNVVKKKK......",
    "....KKKVNNNNLLLLYYYLLLLLLLUUUUUUUUUNNNNNVVVKKKK.......",
    "...KKKVNNNNLLYYYLLLLLLLUUUUUUUUUNNNNNVVVVKKKK.........",
    "...KKVNNNLLYYLLLLLLLLUUUUUUUUNNNNNVVVVVKKKKK..........",
    "..KKKVNLLLLLLLLLUUUUUUUUUUNNNNNVVVVVKKKKKK............",
    ".KKKVNLLLLUUUUUUUUUUUNNNNNNVVVVVVKKKKKKK..............",
    ".KKVNNNNUUUUUNNNNNNNNNNNVVVVVKKKKKKKK.................",
    "KKKNNNNNNNNNNNNNNNNNNVVVVVKKKKKKKK....................",
    "KKNNNNNNNNNVVVVVVVVVVVVKKKKKKK........................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKK...........................",
    ".KKKKKKKKKKKKKKKKKKKKKKK.............................."
  ] };

  const pea = { x: -6, y: -6, rows: [
    ".....VVV.....",
    "..VVVNNNVV...",
    ".VUUUUUUUNV..",
    ".VUvFFvvUNNV.",
    "VUUvYYvvUUNV.",
    "VUUvvvvvUUNVV",
    "VUUUUUUUUUNVV",
    "VVUUUUUUUNNVV",
    ".VUUUUUUUNVV.",
    ".VVVVNNNVVVV.",
    "..VVVVVVVVV..",
    "...VVVVVVV...",
    ".....VVV....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 38, 1, 1);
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
    const t = frame % 72;
    const open = pulse(t, 4, 25, 41, 64);
    tilt(upper, 20, -10, .125 * open + .02);
    for (let j = 0; j < 4; j++) {
      const up = pulse(t - j * 4, 6, 18, 26, 47);
      paint(pea, -14 + 9 * j, -1 - j * 3 - Math.round(up * 2 + 1.5 * open));
    }
    paint(pod);
    return canvas;
  };
})();
return peas_16bit;
},
function(){
const beetroot_16bit = (() => {
  // ビーツ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291526", M: "#620e37", P: "#f2577b", V: "#144832",
    N: "#1a7c42", U: "#45b547", L: "#aced55", f: "#4d183e",
    m: "#98134d", r: "#ce2256", u: "#ffaaa1"
  };

  const leaves = { x: -25, y: -33, rows: [
    "............................KKKK...................",
    "........................KKKKKKKKK..................",
    "......................KKKKKKKVVKKKK................",
    ".....................KKKKVVVVNNVKKKK...............",
    ".....................KKVVVNNNNNNVVKKK..............",
    ".....KKKK...........KKKVNNNNNUUUNVVKKK.............",
    "....KKKKKKKKK.......KKVVNUUULUUUNNVVKK.............",
    "..KKKKVVKKKKKKKK....KKVNNULLUUUUNNVVKK.............",
    ".KKKKVVNNVVVKKKKK..KKKVNULUmmUUUNNVVKKKKKKKK.......",
    "KKKVUUUUNNNNNVVKKK.KKVNNUUUmmUUUNNVVKKKKKKKKKKKK...",
    "KKVNULLLLLUUUNNVKKKKKVNUUUUmmUUNNNVKKKKVVVVKKKKKK..",
    "KKKVNUUmUUUUUUNNVKKKVNNUUUUrmUUNNNVKKKVVVNNVVVVKKK.",
    ".KKVNUUUmmUUUUUNNVVKVNUUUUUrmUNNNNVKKVVVNUUNNVVVKK.",
    ".KKKVUUUUUmUUUUNNVVVKVNUUUUrmNNNNNVKVVVUUUUUUNNVKKK",
    "..KKVNNUUUUmmUUUNNVVVVNUUUUrmNNNNVKVVUUUUUUUUUUVVKK",
    "..KKKVVVNNUUUmmUUNNVVKVNUUUrmNNNVVVVUUUUUrrUUNNVVKK",
    "...KKVVVVVVVNNNmMUNVVVVNUUUrmNNNVVVNUUUrrUNNNNNVKKK",
    "...KKKKKVVVVVVVMMUNVVVKVNUUrmNNVVVNNUrrUNNNNNNNVKK.",
    "....KKKKKKKKKVVMMMUNVVVVNUNrmNVVVVmrrUNNNNNNNVVKKK.",
    ".......KKKKKKKKKMMNNVVVKVNmrmNVVVmmmNNNNNNVVVVKKK..",
    "............KKKKMMMNVVVVVNmmNVVVVmmNNNNVVVVKKKKK...",
    "..............KKKMMNVVVVKVmmNVVVmmmNNVVKKKKKKKK....",
    "...............KKMMMNVVVVVmmVVVmmmNVKKKKKKKK.......",
    "...............KKKMMNVVVVKmmVVVmmVVKKKKK...........",
    "................KKMMMVVVVKmmKVmmmVKKK..............",
    "................KKKMMVVVKKmmKmmmVKKK...............",
    ".................KKMMMVVKKmmKmmKKKK................",
    ".................KKKMMVKKKmmmmmKKK.................",
    "..................KKMMMKKKmmmmKKK..................",
    "..................KKKMMKKKmmKKKK...................",
    "...................KKMMMKKmmKKK....................",
    "...................KKKMMKKKKKK.....................",
    "....................KKMMKKKKK......................",
    "....................KKKKKK.........................",
    ".....................KKKK.........................."
  ] };

  const root = { x: -20, y: -11, rows: [
    "..............KKKKK......KKKK............",
    "..........KKKKKKKKKK...KKKKKKKKK.........",
    ".......KKKKKKKKMMMKKKKKKKKMMKKKKKKK......",
    "......KKKKKMMMMMMMMKKKKKMMMMMMMKKKKKK....",
    ".....KKKMMMMMmmmmfMMMKMMMMMMmmMMMMKKKK...",
    "....KKKMMmmrrrrrrrmfMMMMMMmrrmmmMMMMKK...",
    "...KKKMMmmrrrPPPrrrPPfMmmrrrrrrrmMMMKKK..",
    "...KKMMmmrPPPPPPPPrrrPPPrrrrrrrrrrmMMKK..",
    "..KKKMmrrPPPPPPPPPPPrrrrrrrrrrMMrrmmMKKK.",
    ".KKKMmrrrPPuuPPPPPPPPrrrrrrMMMrrrrrmMMKK.",
    "KKKMmrrrPPuuuPPPPPPPPPrrrMMrrrrrrrrmmMKKK",
    "KKMMmrrrPuuuPPrrrrrrrrrrrrrrrrrrrrrrmMMKK",
    "KKMMmrrPPuuPPrrrrrrrrrrrrrrrrrrrrrrrmfMKK",
    "KKMMmrrrPPPPrrrrrrrrrrrrrrrrrrrrrrrmmfMKK",
    "KKMMmmrrPPPrrrrrrrrrrrrrrrrrrrrrrrmmmmMKK",
    "KKMMmmrrrPrrrrrrrrrrrrrrrrrrrrrrrmmmmmMKK",
    "KKMMmmrrrrmmmrrrrrrrrrrrrrrrrrrrrmmmmmMKK",
    "KKMMmmrrrrrrrmmmrrrrrrrrrrrrrrrrmmmmmMKKK",
    "KKMMfmmMMrrrrrrrrrrrrrrrrrrrrrrmmmmmmMKK.",
    "KKMMMmmmrMMMMrrrrrrrrrrrrrrrrrmmmMmmfMKK.",
    "KKKMMfmmmrrrrMMMrrrrrrrrrrrrmmmMMmmmfMKK.",
    ".KKKMMfmmmmrrrrrrrrrrrrrrrmmmMMmmmmffKKK.",
    "..KKMMfmmmmmrrrrrrrrrrrrmmmMMmmmmmmfKKK..",
    "..KKKMMfmmmmmmmmmmmmmmmmmmmmmmmmmmfKKK...",
    "...KKKMffmmmmrrmmmmmmmmmmmmmmmmmffMKK....",
    "....KKKMfffmmmmrrrrmmmmmmmmmmmffMMKKK....",
    ".....KKMMffffmmmmmmrrmmmmmmmfffMMKKK.....",
    ".....KKKMMMffffmmmmmmmmmffffffMMKKK......",
    "......KKKMMMfffffmmmffffffffMMMKKK.......",
    ".......KKKKMMffffrffffffffMMMKKKK........",
    "........KKKKKMMffrffffffMMMKKKKK.........",
    "..........KKKKKMffrfffMMMKKKKK...........",
    "............KKKKMMrMMMMMKKKK.............",
    "..............KKMMrMMMMKKK...............",
    "..............KKMMMrMMMKK................",
    "..............KKKMMrMMKKK................",
    "...............KKMMMMKKK.................",
    "...............KKMMMMMKK.................",
    "...............KKMMMMMKKK................",
    "...............KKKMMMMMKKKKK.............",
    "................KKKMMMMMKKKKKK...........",
    ".................KKKKMMMMMMKKKK..........",
    "..................KKKKMMMMMMMKK..........",
    "....................KKKKKKKKKKK..........",
    ".....................KKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 42, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const roll = Math.sin(a) * .07;
    bend(leaves, (_, y) => (12 - y) * roll + Math.sin(a - 1.1 + y * .08) * Math.max(0, -y - 8) * .16);
    tilt(root, 0, 12, roll);
    return canvas;
  };
})();
return beetroot_16bit;
},
function(){
const shimeji_16bit = (() => {
  // しめじ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#311c25", B: "#86716a", A: "#b9a18c", C: "#eed6b0",
    W: "#fffcf5", H: "#673324", J: "#97512f", O: "#be7a49",
    T: "#dca676", I: "#f5d3a1", F: "#fff0cf", y: "#9d806d",
    w: "#dec4a2"
  };

  const rear = { x: -14, y: -24, rows: [
    ".......KKKKKKKKKK....................",
    ".....KKKKKKKKKKKKKK..................",
    "....KKKKOOOOOOOJKKKKK................",
    "...KKKOTTTTTOOOOOJKKKK...............",
    "..KKKTTTTTTTTTOOOOJJKKK..............",
    ".KKKOTTTTTTTTTOOOOOJJKK..............",
    ".KKOTTTIIIITTTTOOOOOJKKK.............",
    ".KKOOTTIJJITTTOOOOOOJJKK.............",
    "KKKOOTTTJJTTTTOHHHHOJJKKKKKKKK.......",
    "KKHOOOOTJJTTOOOHHHHOJJHKKKKKKKKKK....",
    "KKHOOOOOOOOOOOOOOOOOJJHKJJJJJKKKKK...",
    "KKHJOOOOOHHHHHOOOOOJJOTTTTTOOOJJKKK..",
    "KKKHJHHHHHHHHHHHHHJJOTTTTTTTOOOJJKKK.",
    ".KKHHHHHIIIIIIIHHHHOTTIIIITJJJOOJJKK.",
    ".KKHHIIIIIIIIIIIIIHOOTIIIITJJJOOJJKKK",
    ".KKKIIIIIIIIIIIIIIOOOOTTTTTOOOOOOJHKK",
    "..KKKIIIIIIIIIIIIIHOOOOOOOOOOOOOJJHKK",
    "...KKKKHIIIIIIIHHHHOOOOOOOOOOOOOJJHKK",
    "....KKKKBBHHHHHBKKKHOOOOOOOOOOOJJHKKK",
    "......KKBBAACCABKKKHHOOOOOOOOOJJHHKK.",
    "......KKBBACCCABKKKKHHHHJJJJJHHHHKKK.",
    "......KKBAACCAABKKKKKKHHHHHHHHHKKKK..",
    "......KKBAACCAAKKK.KKKKBHHHHHBKKKK...",
    ".....KKKBAACCAAKK...KKBBBBAAABKK.....",
    ".....KKBBAACCAAKK...KKBBAAAAABKK.....",
    ".....KKBBAACCABKK...KKBBAACCBKKK.....",
    ".....KKBBACCCABKK..KKKBAACCCBKK......",
    ".....KKBAACCAABKK..KKBBAACCABKK......",
    ".....KKBAACCAAKKK..KKBAACCCABKK......",
    ".....KKBAACCAAKK..KKKBAACCABBKK......",
    ".....KKBAACCAAKK..KKBAACCCABBKK......",
    ".....KKBAACCAAKKK.KKBAACCAABKKK......",
    "....KKKBACCCABBKKKKKBACCCAABKK.......",
    "....KKBAACCAABBKKKKBACCCAABBKK.......",
    "....KKBAACCAABBBKKKBACCAAABBKK.......",
    "....KKBAACCAABBBBKKACCCAAABKKK.......",
    "....KKBAAAAAAABBBBKACCAAABBKK........",
    "....KKBBAAAAAAABBBACCCAAABKKK........",
    "....KKBBAAAAAAAABBACCAAABBKK.........",
    "....KKKBBAAAAAAAAAAAAAABBKKK.........",
    ".....KKBBAAAAAAAAAAAAABBBKK..........",
    ".....KKKBBAAAAAAAAAAAABBKKK..........",
    "......KKBBAAAAAAAAAAABBBKK...........",
    "......KKKBBBBBBBBBBBBBBKKK...........",
    ".......KKBBBBBBBKKKKKKKKK............",
    ".......KKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKK...................."
  ] };

  const left = { x: -26, y: -13, rows: [
    "........KKKKK...........",
    ".....KKKJJJJJKKK........",
    "....KJOOOOOOOJJJK.......",
    "...KOTTTTTTTOOOJJK......",
    "..KOTTIIIITTTOOOJJK.....",
    ".KOOTFFFIJJTTOHHHJJK....",
    ".KOOTFFFTJJTTOHHHJJK....",
    "KHOOOTTTTTTTOOOOOJJHK...",
    "KHOOOOOOOHHHHHOOOJJHK...",
    "KHOOOHHHIIIIIIIHHHJHK...",
    ".KHOHIIIIIIIIIIIIIHK....",
    ".KHHIIIIIIIIIIIIIIIHK...",
    "..KHHIIIIIIIIIIIIIHK....",
    "...KHHHHIIIIIIIHHHK.....",
    "....KHHHHHHHHHHHKK......",
    ".....KKKHHHHHFwwyK......",
    "........KyywFFFwyK......",
    ".........KyywFFwwyK.....",
    ".........KyywFFFwyK.....",
    "..........KywwFFwyyK....",
    "..........KywwFFFwyK....",
    "...........KywwFFwyyK...",
    "...........KywwFFFwyK...",
    "............KywwFFwyyK..",
    "............KywwFFFyyK..",
    ".............KywwFFwyK..",
    ".............KywwFFwyyK.",
    "..............KywwwwwyK.",
    "...............KwwwwwyK.",
    "...............KywwwwwyK",
    "................KwwwwwyK",
    "................KywwyyK.",
    ".................KyyKK..",
    "..................KK...."
  ] };

  const right = { x: 0, y: -7, rows: [
    "...............KKKKK.......",
    "............KKKJJJJJKKK....",
    "...........KOTTTTTOOOJJK...",
    "..........KOTTTTTTTOOOJJK..",
    ".........KOTTJJIITTTOOOJJK.",
    ".........KOOTJJIITHHOOOJJK.",
    "........KOOOOTTTTTHHOOOOJHK",
    "........KHOOOOOOOOOOOOOJJHK",
    "........KHOOOOOOOOOOOOOJJHK",
    ".........KHOOJJJJJJJOOJJHK.",
    ".........KJJJIIIIIIIJJJHHK.",
    "........KJIIIIIIIIIIIIIJK..",
    ".........KJJJIIIIIIIJJJK...",
    ".........KyywJJJJJJJKKK....",
    ".........KywwwFFFwyK.......",
    "........KywwwFFFwwyK.......",
    ".......KyywwFFFwwyyK.......",
    ".......KywwwFFwwwyK........",
    "......KywwwFFFwwyK.........",
    ".....KywwwFFFwwyK..........",
    "....KywwwFFFwyyK...........",
    "...KyywwFFFwyyK............",
    "...KywwwFFyyyK.............",
    "..KywwwwyyyyK..............",
    ".KywwwyyyyyK...............",
    "KywwyyyyyyK................",
    ".KKyyyyyKK.................",
    "...KKyyK...................",
    ".....KK...................."
  ] };

  const front = { x: -16, y: -14, rows: [
    ".......KKKKKKKK.................",
    ".....KKOOOOOOOJKK...............",
    "....KOTTTTTOOOOOJKK.............",
    "...KTTTTTTTTTOOOOJJK............",
    "..KOTTTTTTTTTOOOOOJJK...........",
    ".KOTTFFFIITTTTOHHHOJK...........",
    ".KOOTTIIIIJJTOOHHHOJJK..........",
    ".KOOTTTTTTJJTOOOOOOJJK..........",
    "KHOOOOTTTTTOOOOOOOOJJHK.........",
    "KHOOOOOOOHHHHHOOOOOJJHKKKK......",
    "KHJOOHHHHIIIIIHHHHJJJJJJJJKK....",
    ".KHHHIIITIIIITIIIIHTTTTTOOJJK...",
    ".KHHIIIIITIIITIIIITTTTJJTOOJJK..",
    ".KHIIIIIIITITIIIIOTTIIJJTOOOJJK.",
    "..KHIIIIIIITIIIIOOTTIIITTOOOOJK.",
    "..KHHIIIIIIIIIIIOOOTTTTTOOOOOJHK",
    "...KKHHHHIIIIIHHOOOOOOOOOOHHOJHK",
    ".....KKywHHHHHwyHOOOOOOOOOHHJJHK",
    "......KywFFFFFyyKHOOHHHHHOOJJHK.",
    "......KywFFFFFyyKHHIIIIIIIHHHHK.",
    "......KywFFFFwyyHIIIIIIIIIIIHK..",
    "......KywFFFFwyyyHHIIIIIIIHHK...",
    "......KywFFFFwyyyyyyHHHHHwyK....",
    "......KywFFFFwyyyyyywwWWwwyK....",
    "......KywFFFFwyyyyywwWWWwwyK....",
    "......KywFFFFwwyyyywwWWwwyyK....",
    "......KywFFFFFwyyywwWWWwwyyK....",
    "......KywFFFFFwwyywwWWwwwyK.....",
    "......KywFFFFFwwywwWWWwwyyK.....",
    ".......KwFFFFFwwwwwWWwwwyK......",
    ".......KwwFFFFFwwwWWWwwyyK......",
    "........KwFFFFFwwwWWwwwyK.......",
    "........KwFFFFwwwwwwwwyyK.......",
    "........KywFFwwwwwwwwwyK........",
    ".........KwFwwwwwwwwwyyK........",
    "........KIIIIIIIIIIIIyK.........",
    ".........KKKKKKKKKKKKK.........."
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
    const t = frame % 72;
    paint(rear);
    tilt(left, -4, 18, .18 * pulse(t, 2, 22, 26, 49));
    tilt(right, 4, 18, -.19 * pulse(t, 10, 29, 34, 56));
    bend(front, (_, y) => Math.max(0, 19 - y) * .061 * pulse(t, 18, 37, 41, 64));
    return canvas;
  };
})();
return shimeji_16bit;
},
function(){
const cornflakes_16bit = (() => {
  // コーンフレーク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241c32", A: "#afc3e2", C: "#dfefff", W: "#fffcf5",
    H: "#954f19", J: "#9a531e", O: "#bf6c1a", T: "#ef8a1d",
    G: "#ffba28", Y: "#ffea6c", I: "#ffdc98", a: "#243164",
    b: "#2351ae", c: "#238be9", d: "#64ddff", n: "#bffbff"
  };

  const bowl = { x: -28, y: -18, rows: [
    "......................KKKKKKKKKKKKK......................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKKKKKKdddddddddddKKKKKKKKKKKKK..........",
    "........KKKKKKKddddddddWWWWWWWWWWWddddddddKKKKKKK........",
    ".....KKKKKKdddddWWWWWWWWWWWWWWWWWWWWWWWWWdddddKKKKKK.....",
    "....KKKKKdddWWWWWWWWWWWAAAAAAAAAAAWWWWWWWWWWWdddKKKKK....",
    "...KKKdddWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWdddKKK...",
    "..KKKddWWWWWAAAAAAAAAACCCCCCCCCCCAAAAAAAAAAAAWWWWWddKKK..",
    ".KKKddWWWAAAAACCCCCCCCWWWWWWWWWWWCCCCCCCCAAAAAAAWWWddKKK.",
    "KKKddWWAAACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAAWWddKKK",
    "KKddWWAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAAWWddKK",
    "KKddWACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAWddKK",
    "KKddWACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAAWddKK",
    "KKaddCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAddaKK",
    "KKKaddCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAddaKKK",
    ".KKaadCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAddaaKK.",
    ".KKKaaddCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAdddaaaKK.",
    "..KKabaaadCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCdddaaabaaKK.",
    "..KKabbaaaadddCCCCCCCCWWWWWWWWWWWCCCCCCCCdddddaaaabbaKKK.",
    "..KKabbddaaaaaadddddddCCCCCCCCCCCAddddddddaaaaaabbbbaKK..",
    "..KKabbbddddaaaaaaaaaaadddddddddddaaaaaaaaaaacccbbbaaKK..",
    "..KKaabbddddddddaaaaaaaaaaaaaaaaaaaaaaaaaccccccbbbbaaKK..",
    "..KKKabbcdddddddddcccccaaaaaaaaaaacccccccccccccbbbbaKKK..",
    "...KKabbbdnndddddddcccccccccccccccccccccccccccbbbbaaKK...",
    "...KKaabbcnnnddddddcccccccccccccccccccccccccccbbbaaKKK...",
    "...KKKaabbcnnnddddddcccccccccccccccccccccccccbbbaaaKK....",
    "....KKKaabccnnndddddccccccccccccccccccccccccbbbbaaKKK....",
    ".....KKKabbccnnddddddccccccccccccccccccccccbbbbaaaKK.....",
    "......KKKabbbcccdddddccccccccccccccccccccbbbbbaaaKKK.....",
    ".......KKaabbbbcccccddccccccccccccccccccbbbbbaaaKKK......",
    ".......KKKaabbbbbccccccccccccccccccccccbbbbbaaaKKK.......",
    "........KKKaaabbbbbccccccccccccccccccbbbbbbaaKKKK........",
    ".........KKKaaaabbbbbbbbbccccccccbbbbbbbbaaaKKKK.........",
    "..........KKKKaaaabbbbbbbbbbbbbbbbbbbbbaaaaKKK...........",
    "...........KKKKKaaaabbbbbbbbbbbbbbbbbaaaaKKKK............",
    ".............KKKKaaaaaaaaaaaaaaaaaaaaaaaKKKK.............",
    "...............KKKbbaaaaaaaaaaaaaaabbbbKKK...............",
    "................KKKaaaaaaaaaaaaaaaaaaaKKK................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKKKKKKKKK.................."
  ] };

  const flakes = { x: -20, y: -17, rows: [
    "...............JJJJJ.....................",
    ".........JJJJJJYYYYGJJ......JJJJ.........",
    "........JYYYYGOYITTGGHJJJ..JYYYGJ........",
    ".......JHYYYYGGGGTTYYYYYGJJOITTGHJ.......",
    ".......JGGITTHHGGGHYYYYYGGHGGTTGHJJJJJ...",
    "...JJJJHGGGTTGHHHHGGGITTGGHGGGGHHYYYYGJJ.",
    "..JYYYYHHGGGYYYYGHGGGGTTGGHHJHHHHYYYYGGHJ",
    ".JOYITTGHHHOYITTGGHGGGGGHHYYYYGJGGITTGGHJ",
    ".JGGGTTGHHHGGGTTGHHHHHHHHOYITTGGHGGTTGHHJ",
    "JHHGGGYYYYGHGGGGHHHJJHHHHGGGTTGHHGGGGHHHJ",
    ".JJJHOYITTGGHHHHHJJ..JJJHHGGGGHHHHHHHHHJ.",
    "....JGGGTTGHHJJJJ.....JYYYGHHHHJYYYGHJJ..",
    "...JHHGGGGHHHJ.......JOITTGHJJJOITTGHJ...",
    "....JJJHHHHJJ........JGGTTGHJ.JGGTTGHJ...",
    ".......JJJJ.........JHGGGGHHJJHGGGGHHJ...",
    ".....................JJJHHHJ..JJJHHHJ....",
    "........................JJJ......JJJ....."
  ] };

  const flake = { x: -7, y: -8, rows: [
    ".......HHH.....",
    "....HHHHHHH....",
    "...HHHHYYOHHH..",
    "..HHGYYYYGGHHH.",
    "..HYYYYYGGGGHHH",
    ".HHYYYGGGGGOOHH",
    "HHGGGOOGGOOOHHH",
    ".HHHOOOOOOHHHH.",
    "..HHHHHHHHHHH..",
    "...HHHHHHHH....",
    "......HHH......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 34, 1, 1);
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
    const t = frame % 60;
    const sink = pulse(t, 8, 20, 24, 42);
    paint(bowl);
    paint(flakes);
    tilt(flake, 0, -4, sink * .3, -4, Math.round(sink * 2) - 2);
    const spread = pulse(t, 16, 34, 36, 51);
    if (spread > 0) {
      const w = Math.round(10 * spread);
      for (let i = -w; i <= w; i++) {
        const y = Math.round(1 + 2 * spread - 2 * (i / Math.max(1, w)) ** 2);
        dot(i - 3, y, "C");
        dot(i - 3, y - 1, "W");
      }
    }
    return canvas;
  };
})();
return cornflakes_16bit;
},
function(){
const yogurt_16bit = (() => {
  // ヨーグルト　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#4a506c", S: "#7988a5", A: "#acbcda",
    C: "#dfedff", W: "#fffcf5", a: "#243c75", b: "#1b60bc",
    c: "#199aec", d: "#70dbff"
  };

  const cup = { x: -24, y: -18, rows: [
    "..................KKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKK.......",
    ".....KKKKKKKCCCCCCCCCCCCCCCCCCCCCCCCCKKKKKKK.....",
    "...KKKKKCCCCCCCCCCCBBBBBBBBBBBCCCCCCCCCCCKKKKK...",
    "..KKKKCCCCCCCBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCKKKK..",
    ".KKKCCCCCCBBBBBBBBBSSSSSSSSSSSBBBBBBBBBCCCCCCKKK.",
    "KKKCCCCCBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBBCCCCCKKK",
    "KKCCCCBBBBSSSSSSSSWWWWWWWWWWWSSSSSSSSSSBBBBCCCCKK",
    "KKCCCCBBSSSWWWWWWCCCCCCCCCWWWWWWWWWWSSSSSBBCCCCKK",
    "KKCCCBBSWWWCCCCCCCCCCCCCCCCCCCCCWWWWWWWSSSBBCCCKK",
    "KKACCCSWWWCCCCCCCCCCCCCCCCCCCCCCCWWWWWWWSSSCCCAKK",
    "KKSACCWWWWWCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWSBCCASKK",
    "KKKSAACWWWWWWWWWWCCCCCCCCCWWWWWWWWWWWWWWSCCAASKKK",
    ".KKKSSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAASSKKK.",
    "..KKabWWAWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAAAaKKK..",
    "..KKKbWWWWWWAAAAAAWWWWWWWWWWWSAAAAAAAAAAAAAaKK...",
    "...KKaCWWWWWWWWWWWWAAAAAAAAAAAWWWWWWAAAAAAbaKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAaaKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAaaKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAaaKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAaaKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAaKKK...",
    "...KKabWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAbaKK....",
    "...KKKaCWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAcbaKK....",
    "....KKaCccWWWWWWWWWWWWWWWWWWWWWWWWWAAAcccbaKK....",
    "....KKabddCCCWWWWWWWWWWWWWWWWWWWWWWAAccccaaKK....",
    "....KKabddCCCcWWWWWWWWWWWWWWWWWWWWAccccccaaKK....",
    "....KKabddCCCdccWWWWWWWWWWWWWWWWWccccccccaaKK....",
    "....KKabCdddddddccccccWWWWWWWcccccccccccbaKKK....",
    "....KKabCddddddddddddcccccccccccccccccccbaKK.....",
    "....KKabbddddddddddddddddcccccccccccccccbaKK.....",
    "....KKaabcdddddddddddddddcccccccccccccccbaKK.....",
    "....KKKabccdddddddddddddcccccccccccccccbbaKK.....",
    ".....KKabbbccdddddddddddcccccccccccccbbbaaKK.....",
    ".....KKabbbbbcccccdddddccccccccccccbbbbbaaKK.....",
    ".....KKaabbbbbbccccccccccccccccccbbbbbbbaKKK.....",
    ".....KKaabbbbbbbbcccccccccbbbbbbbbbbbbbbaKK......",
    ".....KKKaabbbCCCCCCCCCCCCCCCCCCbbbbbbbbbaKK......",
    "......KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKK......",
    ".......KKaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaKKK......",
    ".......KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKK.......",
    "........KKKaaaaaaaaaaaaaaaaaaaaaaaaaKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const cream = { x: -11, y: -15, rows: [
    "...........C.........",
    "..........AWA........",
    "..........CWA........",
    ".........ACWWA.......",
    "........ACWWWAA......",
    "......ACCWWWWWAAA....",
    ".....CCWWWWWWWWWCAA..",
    "...CCWWWWWWWWWWWWWCAA",
    ".CCWWWWWWWWWWWCCCCAAA",
    "AAAAAAAACCCCCCCCAAAA.",
    "..AAAAAAAAAAAAAAAAAA.",
    "......AAAAAAAA......."
  ] };

  const foil = { x: -22, y: -29, rows: [
    ".....................KKKK..................",
    ".................KKKKSSSSK.................",
    "................KSSSSSSSSSK................",
    "................KSCCCCCCSSK................",
    "................KSCCCCCCSSSKKKK............",
    ".............KKKSSCCCCCCSSSBBBBKK..........",
    "..........KKKBBBSSSSSSSSSSSSBBBBBKK........",
    "........KKBBBBBSSSSSSSSSSSSSSSSSBBBKK......",
    "......KKBBBSSSAAWWCCCCCCCCAAAASSSSSBBKK....",
    "....KKBBBSSACCWWWWCCCCCBBAAAAAACCCCCBBBK...",
    "...KBBBSSAACWWWSWCCCCAABBAAAAAACCCCCAABBK..",
    "..KBBBSSAAWWWWWSCCAAAAABBAAAAAAAAAAAASBBK..",
    "..KBBSSAACWWWCCASAAAAASBBSSAAAAAAAAAASSBBK.",
    "..KBBSAACCCCCAAASASSSSSBBSSSSSSSSAAASSSSBK.",
    ".KBBSSACCCAAAASSSSSSSSSSSSSSSSSSSSSSSSSSBBK",
    ".KBBSACCAASSSSSSSSSSSSBBBBBBBBBBSSSSSSSSSBK",
    ".KBSAAAASSSBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSBK",
    ".KBAASSSBBBBBKKKKKKKKKKKKKKKKKKKKKKBBBBSSBK",
    "KBSSBBBBBKKKK......................KKBBBBBK",
    "KBBBKKKKK............................KKKBBK",
    ".KKK....................................KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 37, 1, 1);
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
    const t = frame % 72;
    const peel = pulse(t, 4, 27, 34, 59);
    paint(cup);
    stretch(foil, 0, -11, 1 - .05 * peel, .62 + .42 * peel);
    bend(cream, (_, y) => Math.max(0, -6 - y) * .27 * Math.sin((t - 6) * Math.PI / 18));
    return canvas;
  };
})();
return yogurt_16bit;
},
function(){
const bubbletea_16bit = (() => {
  // タピオカミルクティー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291b26", D: "#48303c", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#8d4f37",
    J: "#b3774c", T: "#d39461", I: "#f7cf98", f: "#4b2760",
    g: "#7037ade0", h: "#a368f9d0", i: "#cfabff", u: "#cd9394",
    k: "#774e53", y: "#976477", w: "#e5ac77"
  };

  const cup = { x: -22, y: -13, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKDSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK",
    "KKKSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASKKK",
    ".KKDSJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADKK.",
    ".KKDSJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASDKK.",
    ".KKDSJTTTTTIIIwwwwwwwwwwwwwwwwwwwwwJJJJCSDKK.",
    ".KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwwwwwJJJJCSDKK.",
    ".KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwwwwwJJJHCSDKK.",
    ".KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwwwwJJJJHCSDKK.",
    ".KKDSCJTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJHCSDKK.",
    ".KKKSSJTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJHCSKKK.",
    "..KKDSJTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJCSDKK..",
    "..KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJCSDKK..",
    "..KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJCSDKK..",
    "..KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwwwJJJJCSDKK..",
    "..KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwwwJJJHCSDKK..",
    "..KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwwJJJJHCSDKK..",
    "..KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwwJJJJHCSDKK..",
    "..KKDSSCTTTTIIIIwwwwwwwwwwwwwwwwwJJJJHCSDKK..",
    "..KKKDSCTTTTIIIIwwwwwwwwwwwwwwwwwJJJJCSDKKK..",
    "...KKDSCTTTTIIIIwwwwwwwwwwwwwwwwwJJJJCSDKK...",
    "...KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwJJJJCSDKK...",
    "...KKDSCTTTTTIIIwwwwwwwwwwwwwwwwwJJJJCSDKK...",
    "...KKDSCJTTTTIIIIwwwwwwwwwwwwwwwwJJJHCSDKK...",
    "...KKDSCHTTTTIIIIwwwwwwwwwwwwwwwJJJJHCSDKK...",
    "...KKDSCHTTTTIIIIwwwwwwwwwwwwwwwJJJJHCSDKK...",
    "...KKDSSCTTTTIIIIwwwwwwwwwwwwwwwJJJJHCSDKK...",
    "...KKKDSCJwIIIIIIwwwwwwwwwwwwwwwJJJHCSDKKK...",
    "....KKDSCHwwwwwwwwwwwwwwwwwwwwwwJJHHCSDKK....",
    "....KKDSCHHHJJJJJJJJJJJJJJJJJJJJJHHHCSDKK....",
    "....KKDSCCHHHHHHHHHHHHHHHHHHHHHHHHHHCSDKK....",
    "....KKDSSCCCHHHHHHHHHHHHHHHHHHHHHHCCCSDKK....",
    "....KKKDSSSCCCCCCCCCCCCCCCCCCCCCCCCSSDKKK....",
    ".....KKKDDSSSSSSSSSSSSSSSSSSSSSSSSSDDKKK.....",
    "......KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const tea = { x: -16, y: -9, rows: [
    "...........JJJJJJJJJJJ...........",
    ".....JJJJJTTTTTTTTTTTJJJJJJJ.....",
    "..JJTTTTwwwwwwwwwwwTTTTTTTTJJJJ..",
    ".TTIIIIIwwwwwwwwwwwwwwwwTTTTTTJJ.",
    "TwwIIIIIwwwwwwwwwwwwwwwwwwTTTTTJJ",
    ".TTwwwwwwwwwwwwwwwwwwwwwTTTTTTJJ.",
    "..JJTTTTwwwwwwwwwwwTTTTTTTTJJJJ..",
    ".....JJJJJTTTTTTTTTTTJJJJJJJ.....",
    "...........JJJJJJJJJJJ..........."
  ] };

  const rim = { x: -23, y: -18, rows: [
    ".................KKKKKKKKKKKKK.................",
    ".........KKKKKKKKCCCCCCCCCCCCCKKKKKKKK.........",
    ".....KKKKCCCCCCCCAAAAAAAAAAAAACCCCCCCCKKKK.....",
    "...KKCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCKK...",
    "..KCCCCAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWACCCCK..",
    ".KCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCK.",
    "KBBCCWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAACCCCBBK",
    "KBBAAWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAACCCCCAABBK",
    ".KBBAAAAACCCCCCCCAAAAAAAAAAAAACCCCCCCCAAAAABBK.",
    "..KBBBBBBBBBBBBBBCCCCCCCCCCCCCBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const pearls = { x: -13, y: 8, rows: [
    "..DKK..............DKK......",
    ".DyyKK............DyyKK.....",
    "DDDDDKK.DKK......DDDDDKK....",
    "KDDDKKKDyyKK.....KDDDKKK....",
    "KKDKKKDDDDDKK....KKDKKKDKK..",
    ".KKKKKKDDDKKK...DKKKKKDyyKK.",
    "..KKK.KKDKKKK..DyyKKKDDDDDKK",
    "..DKK..KKKKK..DDDDDKKKDDDKKK",
    ".DyyKK..KDKK..KDDDKKKKKDKKKK",
    "DDDDDKK.DyyKK.KKDKKKKDKKKKK.",
    "KDDDKKKDDDDDKDKKKKKKDyyKKK..",
    "KKDKKKKKDDDKDyyKKKKDDDDDKK..",
    ".KKKKK.KKDKDDDDDKK.KDDDKKK..",
    "..KKK...KKKKDDDKKK.KKDKKKK..",
    ".........KKKKDKKKK..KKKKK...",
    "............KKKKK....KKK....",
    ".............KKK............"
  ] };

  const straw = { x: -5, y: -31, rows: [
    "................KKK....",
    "..............KKDDDKK..",
    ".............KDDDDDDDK.",
    "............KDDDDDDDDDK",
    "............KfDDDDDDDfK",
    "............KfggDDDhgfK",
    "............KfgghhhhfK.",
    "............KfighhhgfK.",
    "...........KfgighhhgfK.",
    "...........KfighhhhfK..",
    "...........KfighhhgfK..",
    "..........KffighhhgfK..",
    "..........KfgihhhhfK...",
    "..........KfighhhgfK...",
    ".........KffighhhgfK...",
    ".........KfgighhhfK....",
    ".........KfighhhgfK....",
    ".........KfighhhgfK....",
    "........KfgighhhfK.....",
    "........KfgihhhgfK.....",
    "........KfighhhgfK.....",
    ".......KfgighhhfK......",
    ".......KfgghhhgfK......",
    ".......KfgghhhgfK......",
    ".......KfgghhhfK.......",
    "......KfgghhhhfK.......",
    "......KfgghhhgfK.......",
    "......KfgghhhffK.......",
    ".....KfgghhhhfK........",
    ".....KfgghhhgfK........",
    ".....KfgghhhffK........",
    "....KfgghhhhfK.........",
    "....KfgghhhgfK.........",
    "....KfgghhhffK.........",
    "....KgghhhhfK..........",
    "...KfgghhhgfK..........",
    "...KfgghhhffK..........",
    "...KggghhhfK...........",
    "..KfgghhhgfK...........",
    "..KfgghhhffK...........",
    "..KfgghhhfK............",
    ".KfgghhhgfK............",
    ".KfgghhhffK............",
    ".KfgghhhfK.............",
    ".KgghhhgfK.............",
    "KfgghhhffK.............",
    "KfffgggfK..............",
    ".KKKffffK..............",
    "....KKKK..............."
  ] };

  const reflection = { x: -17, y: -7, rows: [
    "WW................................",
    "WW................................",
    "WW...............................C",
    "WW...............................C",
    "WWW..............................C",
    ".WW..............................C",
    ".WW.............................C.",
    ".WW.............................C.",
    ".WW.............................C.",
    ".WW.............................C.",
    ".WW.............................C.",
    ".WW.............................C.",
    ".WWW............................C.",
    "..WW...........................C..",
    "..WW...........................C..",
    "..WW...........................C..",
    "..WW...........................C..",
    "...CC.............................",
    "...CC.............................",
    "...CC.............................",
    "...CC..........................CC.",
    "...............................CC.",
    "...............................CC.",
    "...............................CC.",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    "..................................",
    ".....WWWWWWW......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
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

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    paint(cup);
    wave(tea, x => x * .079 * Math.sin(a * 3));
    paint(rim);
    straw.rows.forEach((row, j) => {
      const y = straw.y + j;
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const submerged = c === "K" || c === "f" ? "k" : c === "g" ? "y" : "u";
        dot(straw.x + i, y, y < -5 ? c : submerged);
      }
    });
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 36) % 72) / 72;
      const y = 15 - Math.round(u * 42), x = Math.round(-.5 + 12.5 * u);
      disk(x, y, 2, "D");
      dot(x, y - 1, "i");
    }
    paint(pearls);
    paint(reflection);
    return canvas;
  };
})();
return bubbletea_16bit;
},
function(){
const cola_16bit = (() => {
  // コーラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#261724", B: "#443148", S: "#857690", A: "#b3b8d0",
    C: "#deeafc", W: "#fffcf5", M: "#691d1a", j: "#441421",
    H: "#7b261e", J: "#ae4825", O: "#df752b", T: "#eb9c4d",
    I: "#ffd897", F: "#fff1c4"
  };

  const glassCup = { x: -20, y: -27, rows: [
    "..............KKKKKKKKKKKKK..............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKCCCCCCCCCCCKKKKKKKKKK.....",
    "...KKKKKKCCCCCCCCCCCCCCCCCCCCCCCKKKKKK...",
    "..KKKKCCCCCCCCCSSSSSSSSSSSCCCCCCCCCKKKK..",
    ".KKKCCCCCSSSSSSHHHHHHHHHHHSSSSSSCCCCCKKK.",
    "KKKCCCSSSHHHHHHHHHHHHHHHHHHHHHHHSSSCCCKKK",
    "KKCCCSSHHHHHHHHHHHHHHHHHHHHHHHHHHHSSCCCKK",
    "KKKCCCHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCKKK",
    "KKBBCCCHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCBBKK",
    "KKBACCCCCHHHHHHHHHHHHHHHHHHHHHHHCCCCCABKK",
    "KKBACCCHHCCCCCCHHHHHHHHHHHCCCCCCHHCCCABKK",
    "KKBACCHHHHHHHHHCCCCCCCCCCCHHHHHHHHHCCABKK",
    "KKBACHHHHjjjjjjjjjjjjjjjjjjjjjjjHHHHCABKK",
    "KKBACHHHjjjjjjjjjjjjjjjjjjjjjJJJjHHHCABKK",
    "KKBACHHjjjjjjjjjjjjjjjjjjjjjjJJJJJJHCABKK",
    "KKBACHHMMMMMjjjjjjjjjjjjjjjjjJJJJJJHCABKK",
    "KKBACHHMMMMMjjjjjjjjjjjjjjjjjJJJJJJHCABKK",
    "KKBACHHMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjJJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjjJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjjJJJJHCABKK",
    "KKBACHOMMMMMjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHOMMMMjjjjjjjjjjjjjjjjjjjjjJOJHCABKK",
    "KKBACHHMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHHMMMMjjjjjjjjjjjjjjjjjjjjJJOJHCABKK",
    "KKBACHHMMjjjjjjjjjjjjjjjjjjjjjjJJJJHCABKK",
    "KKBACHHjjjjjjjjjjjjjjjjjjjjjjjjJJJJHCABKK",
    "KKBACHHjjjjjjjjjjjjjjjjjjjjjjjJJJJHHCABKK",
    "KKBACHHHjjjjjjjjjjjjjjjjjjjjjjJJjHHHCABKK",
    "KKBACCHHHCCCCCCCCCjjjjjjjjjjjjjjHHHCCABKK",
    "KKBACCCHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCABKK",
    "KKBACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABKK",
    "KKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKK",
    "KKKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCAABBKKK",
    ".KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK.",
    "..KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const froth = { x: -15, y: -24, rows: [
    "................I..............",
    "........I..IIIIFFIII...........",
    "......IFFIIIIIIIIIIIIIIII......",
    "...IIIIIIIIFFFTIIITIIFFIIIII...",
    ".IIIFFTIIITFFFFTITFFIIIIIIIIII.",
    ".IFFFFFTITFFFFFFTFFFTIIITIIIII.",
    "IFFFFFFFTFFFFFFFFFFIITITIIIIIII",
    ".IIFFFFFFIIIFFFFFFIIIITIIIIFFI.",
    "TFFIFIIIIIIIIFFFFIIIFFIIIIIIIII",
    "IIIIIIIIIFFIIIFFFIIIIIIIIITIIIT",
    "TIIIIFFIIIIIIIIIIIIIIIIIIIITITT",
    "TTIIIIIIIIIIIIIFFTIIIIIIIFFITTT",
    ".TTIIIITIIIIITIIIITIIIIIIIIIIT.",
    "..TTIIIITIIITTTIIITTIIITTIIIT..",
    "....TIIITTTTOOOTITOOTTT..TIT...",
    ".....TTT........T.........T...."
  ] };

  const glints = { x: -16, y: -20, rows: [
    "..WWW............................",
    "..WWW............................",
    ".................................",
    "WW...............................",
    "WW...............................",
    "WW.............................WW",
    "WW.............................WW",
    "WW.............................WW",
    "WW.............................WW",
    "WW.............................WW",
    "WW.............................WW",
    "WW..C............................",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW..C..........................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW.............................AA",
    "WW...............................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "......WWWWW........WWWW..........",
    "......WWWWW......................"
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(glassCup);
    for (let i = 0; i < 17; i++) {
      const age = (t + 11 * i) % 30;
      const y = 14 - Math.round(age * (i % 3 === 0 ? 1.2 : .97));
      const x = i * 7 % 23 - 11 + Math.round(Math.sin((age + i) * .5));
      if (y < -12) continue;
      if (i % 4 === 0) disk(x, y, 1, "J");
      dot(x, y, i % 3 ? "T" : "I");
    }
    wave(froth, x => Math.sin(x * .39 + t * Math.PI / 10) * .72);
    paint(glints);
    return canvas;
  };
})();
return cola_16bit;
},
function(){
const blacktea_16bit = (() => {
  // 紅茶　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#ae776584", B: "#545170", S: "#8990b2",
    A: "#c0c7dd", C: "#eaedf5", W: "#fffdf1", H: "#671d1e",
    J: "#9c3310", O: "#cf540a", T: "#ef8820", I: "#ffd876",
    F: "#fff1ca", n: "#ffefd3bd", q: "#d6937270"
  };

  const cup = { x: -28, y: -16, rows: [
    "..................KKKKKKKKKKKKK..............................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    ".......KKKKKKKKKKKKWWWWWWWWWWWKKKKKKKKKKKK...................",
    ".....KKKKKKKWWWWWWWAAAAAAAAAAAWWWWWWWKKKKKKK.................",
    "...KKKKKWWWWAAAAAAAAAAAAAAAAAAAAAAAAAWWWWKKKKK...............",
    "..KKKKWWWAAAAAAAAAAHHHHHHHHHHHAAAAAAAAAAWWWKKKK..............",
    ".KKKWWWAAAAAHHHHHHHHHHHHHHHHHHHHHHHHHAAAAAWWWKKK.............",
    "KKKWWAAFFFFFHHHHHHHJJJJJJJJJJJHHHHHHHHHHAAAAWWKKKK...........",
    "KKWWWAAFFFFFJJJJJJJJJJJJOOOOOOOOOJJJJHHHHHAAWWWKKKKKK........",
    "KKWWAAHHJJJJJJJJJJOOOOOOOOOOOTTTTTTTOOOJJHHAAWWBBKKKKKK......",
    "KKWWWHHJJJJJJJJJOOOOOOOOOTTTTTTTTTTIIIITOJHHWWWCCCBBKKKKK....",
    "KKBWWAJJJJJJJJJOOOOOOOOOTTTTTTTTTTTTTTTTTOJAWWBAACCCBBKKKK...",
    "KKBBWWWJJJJJJJJJOOOOOOOOOTTTTTTTTTTTTTTTOJWWWBBAAAAACCBBKK...",
    "KKBCBBWWJJJJJJJJJJOOOOOOOOOOOTTTTTTTOOOJJWWBBBBBBAAAACCBKKK..",
    "KKKSCBBBWWWWJJJJJJJJJJJJOOOOOOOOOJJJJWWWWBBBSBKKKBBBAACCBKKK.",
    ".KKBCCWBBBBBWWWWWWWJJJJJJJJJJJWWWWWWWBBBBBASSBKKKKKBBAACABKK.",
    ".KKBCCWWWBBBBBBBBBBWWWWWWWWWWWBBBBBBBBBBAAASSBKKKKKKKBACABKKK",
    ".KKBCCWWWWWWWBBBBBBBBBBBBBBBBBBBBBBBCCCCAASSSBKK..KKKBAAWABKK",
    ".KKBCCCWWWWWWWWWWWWBBBBBBBBBBBWWWWCCCCCCAAAABKKK...KKKBAWABKK",
    ".KKBSCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAABKK.....KKBAWABKK",
    ".KKKSCCFFWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAAABKK....KKKBAWABKK",
    "..KKBSCFFFWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAASBKK...KKKBAAWABKK",
    "..KKBSACFFFWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAAABKKK.KKKKKBAWABKKK",
    "..KKBBACCFFFWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASBKKKKKKKBBAWWABKK.",
    "..KKKBSACWFFFWWWWWWWWWWWWWWWWWWWCCCCCCAAAASBKKKKKBBBAWWABKKK.",
    "...KKBBACCWFFFWWWWWWWWWWWWWWWWWWCCCCCAAAASBBBBBBBAAAWWABKKK..",
    "...KKKBAACCWFFWWWWWWWWWWWWWWWWWWCCCCAAAAABBAAAAAAAAAAABBKK...",
    "....KKBBAACCCWWWWWWWWWWWWWWWWWCCCCCAAAAASBBAAAAAAAAABBKKKK...",
    "....KKKBSAAACCWWWWWWWWWWWWCCCCCCCAAAASSSBBBBAAAAABBBKKKKK....",
    ".....KKBBSAAAACCCCCCCCCCCCCCCCCCAAAASSSBBBKKBBBBBKKKKKK......",
    ".....KKKBBSAAAACCCCCCCCCCCCCCCCAAAAASSBBBKKKKKKKKKKKK........",
    "......KKBBBSAAAAACCCCCCCCCCCCCAAAAASSSBBBKKKKKKKKK...........",
    "......KKKBBSSAAAAAACCCCCCAAAAAAAAASSSBBBKKK..................",
    ".......KKKBBSSAAAAAAAAAAAAAAAAASSSSSBBBKKK...................",
    "........KKKKBSSSSSSAAAAAAAASSSSSSSBBBBKKK....................",
    ".........KKKKBSSSSSSSSSSSSSSSSSSBBBBBKKK.....................",
    "...........KKBBBBBBBBBBBBBBBBBBBBBBBKKK......................",
    "...........KKBSSBBBBBBBBBBBBBBBBBBSBKK.......................",
    "...........KKBBSSCCWWWWWWWWWWCCSSSBBKK.......................",
    "...........KKKBBSCCCCCCCCCCCCCCSSBBKKK.......................",
    "............KKKBBBBBBBBBBBBBBBBBBBKKK........................",
    ".............KKKKKKKKKKKKKKKKKKKKKKK.........................",
    "..............KKKKKKKKKKKKKKKKKKKKK.........................."
  ] };

  const wavelets = { x: -14, y: -7, rows: [
    ".........TTTTT",
    ".....IIII.....",
    "..............",
    "OOOOOO........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 38, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(cup);
    wave(wavelets, x => Math.sin(t * Math.PI / 18 + x * .35) * .7, Math.round(3 * Math.sin(t * Math.PI / 36)));
    for (let i = 0; i < 2; i++) {
      const age = (t + i * 18) % 36;
      for (let j = 0; j < 12; j++) {
        const h = age - j;
        if (h < 1 || h > 17) continue;
        const x = -10 + 10 * i + Math.round(2 * Math.sin(h * .45 - t * Math.PI / 18));
        span(x, -10 - h, h < 14 ? 2 : 1, i ? "q" : "D");
        dot(x, -10 - h, "n");
      }
    }
    return canvas;
  };
})();
return blacktea_16bit;
}
]);
