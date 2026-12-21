window.pixelBatch("1781-8bit",[
function(){
const tamagoyaki_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    Y: "#ffe765", T: "#ffa01c", G: "#ffc537", F: "#fff2c8",
    I: "#fff29c", O: "#e67418"
  };
  const roll = [
    ".....YYYY........",
    "...YYTTTTGGG.....",
    ".YYTTTTTYTTYYY...",
    "GGFFFFYYYTTTTTYY.",
    "GYYYYTTTTTYYIITTY",
    "GGGGYYYTTIITOOOTY",
    "YYTTGGGIIYTOYIYOY",
    "YIYYYGGGOTOTYOTOY",
    "TTIIYYTGOTOTYOTOY",
    ".TTTIIYGOTTOOOTY.",
    "...TTTTGOYTTTYY..",
    ".....TTTOTIII....",
    ".......TOY......."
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
    const t = frame % 50;
    const puff = pulse(t, 1, 12, 16, 31);
    const lower = pulse(t, 9, 20, 23, 39);
    for (let y = -2; y < roll.length; y++) {
      const lift = Math.round(Math.max(0, 11 - y) * .095 * puff
        + Math.max(0, 1 - Math.abs(y - 7) / 4.5) * .86 * lower);
      const row = roll[y + lift];
      if (row) paint([row], 0, 3 + y);
    }
    return canvas;
  };
})();
return tamagoyaki_8bit;
},
function(){
const salmonroe_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    R: "#ff3a0c", W: "#fffefa", P: "#ff9653", o: "#fe6011",
    E: "#da1c16", T: "#ff9926", Y: "#ffe579", M: "#9c131f"
  };
  const egg = [
    ".RRR.",
    "RWPPR",
    "RoEER",
    "ETYoE",
    ".MEE."
  ];
  const large = [
    "..RR..",
    ".RWPoE",
    "RPEEoR",
    "RoEEoE",
    ".ETToE",
    "..MME."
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

  function disc(x, y, r, ink) {
    for (let j = -r; j <= r; j++) {
      const w = Math.floor(Math.sqrt(r * r + r * .5 - j * j));
      dot(x - w, y + j, ink, 2 * w + 1);
    }
  }

  function spark(x, y, ink = "W") {
    dot(x - 1, y, ink, 3);
    dot(x, y - 1, ink, 1, 3);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const wave = Math.sin(t * Math.PI / 20);
    disc(3, 10, 2, "M");
    paint(egg, 0, 7);
    paint(large, 4, 5);
    dot(6, 4, "E", 4, 2);
    paint(large, 9, 5);
    paint(egg, 12, 9);
    disc(3, 11, 2, "E");
    paint(egg, 0, 10);
    paint(large, 2 - Math.round(wave * .65), 4);
    paint(egg, 9 + Math.round(wave * .65), 4);
    paint(egg, 6 + Math.round(.84 * wave), 2 + Math.round(.63 * Math.sin(t * Math.PI / 10)));
    paint(large, 8, 9);
    paint(large, 3, 10);
    paint(egg, 6, 6 + Math.round(.64 * wave));
    for (const [x, y, delay] of [[4, 5, 0], [7, 3, 7], [10, 5, 14], [7, 7, 21], [9, 10, 28]]) {
      const heat = pulse(t - delay, 0, 4, 5, 9);
      if (heat > .5) spark(x, y);
      else if (heat) dot(x, y, "W");
    }
    return canvas;
  };
})();
return salmonroe_8bit;
},
function(){
const driedplum_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    m: "#811329", E: "#aa182c", R: "#df2c3a", F: "#fff2c8",
    P: "#f96b63", M: "#5f1026"
  };
  const plum = [
    "......mmmmmm.....",
    "....mERRRRRREm...",
    "..mRRFFPRRRREEm..",
    ".mRRPmERRRRREmmm.",
    ".mRRRREEmEEEmmMm.",
    "mEEmmmMMMMMMMmmMm",
    "mRPEmEMMMmEMEEmMm",
    "mEERRRREmERmEmMMm",
    "mEEEREEmMMEmmmMMM",
    "MmmEmMMMMmmmEmMMm",
    ".mmmEmmmEEEmmmMM.",
    ".MMmmEEEmmEmmMMM.",
    "..MMMmmmmmmmMMM..",
    "....MMMMMMMMM....",
    "......MMMMM......"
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
    const t = frame % 52;
    const pucker = pulse(t, 4, 14, 18, 36);
    for (let y = 0; y < 17; y++) {
      const row = plum[7 + Math.round((y - 8) * (1 - .05 * pucker))];
      if (!row) continue;
      for (let x = -8; x <= 8; x++) {
        const gather = Math.sign(x) * Math.max(0, 1 - Math.abs(x) / 5) * pucker;
        const i = 8 + Math.round(x / (1 - .08 * pucker) + gather);
        if (row[i]) dot(x + 8, y, row[i]);
      }
    }
    if (pucker > .5) dot(5, 3, "F", 2);
    return canvas;
  };
})();
return driedplum_8bit;
},
function(){
const hamburgsteak_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    J: "#ae421f", O: "#d96529", H: "#7d291a", j: "#581620",
    I: "#ffcf78", T: "#f59330", D: "#351121", F: "#fff2c8",
    G: "#ffbb37"
  };
  const patty = [
    "......JJJJJ......",
    "...OJJHHHHHJJJ...",
    "..JJHjjjjJHHHJO..",
    ".OJjjJJOHHHITHjJ.",
    ".JjJIHHHHHHHHjjJO",
    "OJjHHHJHHHjOOjjJO",
    "JOOjjJHHHjjjjjjJH",
    "jHOOOjjjjjjjjOOJH",
    "jHHHJOjjDDDOOHHHj",
    ".jjJHHJJHHHHJHjj.",
    "..jjjHHHHHHHjjj..",
    "....jjjjjjjjj...."
  ];
  const juice = [
    ".T.",
    "IFI",
    ".J."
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
    const t = frame % 48;
    paint(patty, 0, 3);
    for (const [x, y, delay] of [[6, 6, 0], [11, 7, 11], [8, 10, 26]]) {
      const age = t - delay;
      const heat = pulse(age, 0, 6, 8, 11);
      if (heat > .23) stretch(juice, 1, 2, heat, heat, x, y);
      if (age > 9 && age <= 16) {
        const dx = Math.round((age - 8) * .24);
        const dy = Math.round(2.3 - (age - 13) ** 2 * .14);
        dot(x - dx, y - dy, "I");
        dot(x + dx, y - dy, "G");
      }
    }
    return canvas;
  };
})();
return hamburgsteak_8bit;
},
function(){
const soba_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffcf78", T: "#f59330", H: "#8e3920", O: "#d9711a",
    J: "#b2501e", w: "#dfc297", D: "#553429", y: "#a87b5c",
    F: "#fff3c8", W: "#fffefa"
  };
  const basket = [
    "......IIIII......",
    "...IIITHITHIII...",
    "..IHTHITHITHIHI..",
    ".IHTHITHITHITHHI.",
    "IHTHITHITHITHITHI",
    "IHTHITHITHITHITHI",
    "OTITHITHITHITHITO",
    ".JTIHITHITHIHITJ.",
    "..JOIITTTTTIIOJ..",
    "...JOTTTTTTTOJ...",
    "......JJJJJ......"
  ];
  const noodles = [
    "....wwwww....",
    "..wwDDyyyww..",
    ".wDDwwwDDDyw.",
    ".wyyDyywwwDw.",
    "wyDDwwwwDDyww",
    "wDwwDDyyywwDw",
    ".ywDwwwwwDwy.",
    "..ywwwDDwwy..",
    "....DDDDD...."
  ];
  const strand = [
    "wD.......Dw",
    "DwyyDDDwywD",
    "..DwFwwwD..",
    "....DDD...."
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
    const t = frame % 62;
    paint(basket, 0, 4);
    paint(noodles, 2, 2);
    const slide = pulse(t, 3, 18, 25, 49);
    bend(strand, 3, 7 + Math.round(slide), j => j * .27 * slide);
    if (t < 34) {
      const x = 3 + Math.round(t * .31);
      const y = 6 + Math.round(Math.sin(t * Math.PI / 17));
      if (Math.abs(Math.sin(t / 4)) > .68) spark(x, y, "F");
      else dot(x, y, "F");
    }
    return canvas;
  };
})();
return soba_8bit;
},
function(){
const kamaboko_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    p: "#ff80a2", u: "#ffccd5", W: "#fffefd", r: "#d03c6a",
    F: "#fff6df", t: "#ffdaaf"
  };
  const slice = [
    "......pppppp.....",
    "....uuuppppppp...",
    "...uWWppprrrrpp..",
    "..uppuuuuppprrpp.",
    ".puuWWWWWWuuprrr.",
    ".puWWWWWWWWFuprr.",
    "puWWWWWWWWWWFurr.",
    "puWWWWWWWWWWWFurr",
    "puWWWWWWWWWWWFurr",
    "ruFWWWWWWWWWWFurr",
    "ruFFFFFFFFFFFurr.",
    "ruFtttttttttFur.."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 44;
    const wobble = Math.sin(t * Math.PI / 17) * pulse(t, 0, 6, 12, 41);
    bend(slice, 0, 2, j => Math.max(0, 10 - j) * .105 * wobble);
    return canvas;
  };
})();
return kamaboko_8bit;
},
function(){
const porkbun_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffdeb3", w: "#dda77d", F: "#fff6df", W: "#fffefa",
    C: "#ddc6aa"
  };
  const bun = [
    ".......IwI.......",
    ".....IIFFwFI.....",
    "....FIwwwWwIF....",
    "..FIwwIWFWWIwIF..",
    ".FIwFWIWWIWWFIIw.",
    ".FWWWIWWWWIWWFIw.",
    "FWWWWIWWWWWWFFFIw",
    "IFFFWWWWWWFFFFIIw",
    "wIIIFFFFFFFFIIIww",
    ".wIIIIIIIIIIIIww.",
    "..wwwwwwwwwwwww..",
    "....wwwwwwwww...."
  ];
  const vapor = [
    ".W",
    ".W",
    "C.",
    "W."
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
    const t = frame % 60;
    const fluff = pulse(t, 2, 17, 21, 39);
    stretch(bun, 8, 12, 1 + .025 * fluff, 1 + .08 * fluff, 8, 17);
    for (const start of [5, 32]) {
      const age = t - start;
      const steam = pulse(age, 0, 8, 12, 24);
      if (steam < .28) continue;
      const x = 8 + Math.round(Math.sin(age / 4)) + (start < 20 ? -1 : 1);
      stretch(vapor, 0, 3, 1, steam, x, 5 - Math.round(age * .15));
    }
    return canvas;
  };
})();
return porkbun_8bit;
},
function(){
const creambun_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    O: "#d9711a", T: "#f59330", F: "#fff2c8", I: "#ffcf78",
    J: "#b2501e", G: "#ffbb37", Y: "#ffe579"
  };
  const bread = [
    "......OTTT.......",
    ".....TFFIIT......",
    ".....IITTTTO.IIT.",
    "..IO.TTTTTTJTIIIT",
    ".IFFIOTTTTOJTTTTT",
    "ITIIIOOTTTOTTTTJO",
    "ITTTTJTTTTTTTOJTO",
    "OTTTTTTTTTTTTTTTO",
    ".OOTTTGTTTTTTTOO.",
    ".IOOOOTTTTTOOOOJ.",
    "..IIIIOOOOIIIIJ..",
    "....IIIIIIIII...."
  ];
  const custard = [
    ".G..",
    "GYG.",
    "FYGG",
    ".GG."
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
    const t = frame % 54;
    const show = pulse(t, 3, 17, 21, 37);
    paint(bread, 0, 2);
    if (show > .08) stretch(custard, 1, 2, show, show, 5, 7 + Math.round(.8 * show));
    return canvas;
  };
})();
return creambun_8bit;
},
function(){
const yokan_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    r: "#aa3c48", R: "#ce6163", m: "#812339", M: "#621630",
    P: "#de8584", u: "#ffe1b9", E: "#962940", j: "#421024"
  };
  const block = [
    ".....rrrrrrrrrrr",
    "....rRmmmmmmmmrM",
    "...rRmmmmmmmmrMM",
    "..PPPPPPPPPPrMMM",
    "..uEmmmmmmmEMMMM",
    "..REmmmmmmmEMMMM",
    "..REmmmmmmmEMMMM",
    "..EEmmmmmmmEMMMM",
    "..mmmmmmmmmEMMMj",
    "..mmmmmmmmmEMMj.",
    "..mrrmmmmmmEMj..",
    "..mMMMMMMMMEj...",
    "..MMMMMMMMMM...."
  ];

  function dot(x, y, ink, w = 1, h = 1) {
    if (ink === ".") return;
    ctx.fillStyle = palette[ink];
    ctx.fillRect(x + 2, y + 2, w, h);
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
    const t = frame % 48;
    const shake = pulse(t, 1, 9, 13, 31) * Math.sin(t * Math.PI / 8);
    const shift = j => (11 - j) * .091 * shake;
    bend(block, 0, 2, shift);
    const pos = t * 2 - 28;
    if (pos < 24) {
      for (let j = 1; j <= 3; j++) {
        const x = 8 + Math.round(pos * .31) - (j - 2);
        if (x > 5 - j && x < 15 - j) dot(x + Math.round(shift(j)), j + 2, "u", 2);
      }
    }
    return canvas;
  };
})();
return yokan_8bit;
},
function(){
const flatbread_8bit = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 21;
  const ctx = canvas.getContext("2d");
  const palette = {
    I: "#ffce85", F: "#ffe9ac", T: "#faad4d", O: "#db832f",
    J: "#b45a22"
  };
  const bread = [
    ".............III.",
    "...........IFFFFI",
    ".........IFFTTFFI",
    ".......IFFTOJOTFI",
    "......IFFIIJJIFI.",
    "....IFFOJJOIIIFI.",
    "...IFFIIOOIIIFI..",
    "..IFFIIIIIIIIFI..",
    ".IFFIJJIIIIIIF...",
    ".FFIIIOIIJJIIF...",
    "IFJJIIIIIOTFF....",
    "IFOOIIIOOIII.....",
    ".IFIIIJJTII......",
    "..IFFFFFII.......",
    "...IIIIII........"
  ];
  const air = [
    ".TT.",
    "TOJO",
    "IITI",
    ".OO."
  ];
  const crust = [
    ".III.",
    "IFFOO",
    ".OII."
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
    const t = frame % 56;
    const dough = pulse(t, 1, 13, 20, 32);
    const edge = pulse(t, 15, 27, 33, 48);
    paint(bread, 0, 1);
    stretch(air, 2, 2, .55 + dough * .55, .5 + dough * .6, 7, 9);
    stretch(crust, 2, 2, .7 + edge * .4, .55 + edge * .7, 9, 13);
    return canvas;
  };
})();
return flatbread_8bit;
}
]);
