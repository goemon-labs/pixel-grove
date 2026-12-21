window.pixelBatch("351-16bit",[
function(){
const astralmonk_16bit = (() => {
  // 山寺の僧　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const monk = { x: 1, y: -1, rows: [
    ".....................KKKKKKKKK....................",
    ".................KKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKHstttttKKKKKK...............",
    ".............KKKKKHsstttttttttttKKKKK.............",
    "............KKKKHssIIIIIttttttttttKKKK............",
    "...........KKKHHIIIIIIIIIIItttttttttKKK...........",
    "..........KKKHHIIIIFFFIIIIIItttttttttKKK..........",
    ".........KKKHHIIIFFFFFFFIIIIItttttttttKKK.........",
    "........KKKHHsIIIIIFFFIIIIIIIttttttttttKK.........",
    "........KKHHssIIIIIIIIIIIIIIIttttttttttKKK........",
    ".......KKKHHsttIIIIIIIIIIIIIttttttttttttKK........",
    ".......KKHHsstttIIIIIIIIIIItttttttttttttKK........",
    ".......KKHHssttttttIIIIIttttRtttttttttttKKK.......",
    "......KKKHHstttttttttttttttRRRtttttttttttKK.......",
    "....KKKKHHsstttttttttHHHHtttRtttHHHHtttttKK.......",
    "...KKKKKssssttttttHHHHHHHtttttttHHHHHHHttKKK......",
    "...KKtttttssttttttHHHHtttttttttttttHHHHtttKKK.....",
    "..KKKtttttsstttttttttttttttttttttttttttttttKKK....",
    "..KKttttttssstttttttttttttttttttttttttttsttHKK....",
    "..KKtttttttsstttttKttttKKttttttKttttKKtttttHKK....",
    "..KKtttttttssttttttKKKKtttttttttKKKKttttttHHKK....",
    "..KKHttttttsssttPPPPPtttttttttttttPPPPtstHHKKK....",
    "..KKKtttttttssttPPPPPtttttttttttttPPPPtHHHKKK.....",
    "...KKHHHsssHsOOOttttttttttttttttttttttsHHKKK......",
    "...KKKHHHHHHOOOOOtttttttttHtttHHttttOOOKKKK.......",
    "....KKKKHHHHOOOOOHtttttttttHHHtttttOOOOOKKK.......",
    ".....KKKKKKHOOOOOHstttttttttttttttHOOOOOHKK.......",
    ".......KKKKHHOOOHOOOstttttttttttssHOOOOOHKK.......",
    "........KKEEHHHHOOOOOssstttttssssOHHOOOHHKK.......",
    "........KKEEEHHHOOOOOHssssssssssOOOHHHHHKKK.......",
    "........KKEEGGEHOOOOOHOOOsssOOOHOOOOHHHKKK........",
    ".......KKKEEGGGHHOOOHOOOOOOOOOOHOOOOOHKKK.........",
    ".......KKEEEEGGGHHHHHOOOOOHOOOOHHOOOHHKK..........",
    ".....KKKKEEEEEGGGHHHHOOOOOHOOOOOHHHHHMKK..........",
    "...KKKKKOMEEEEEGGGGEHHOOOHHOOOOOHHHHMMKKKKK.......",
    "..KKKKOOOOGGEEEEGGGGEHHHHHHHOOOHHOOOMMMKKKKKK.....",
    "..KKOOOOMOGGGGEEEEGGGEHHHEEHHHHHGGGOOMMJJJKKKKK...",
    ".KKKOOOOMOOOOGGEEEEGGGEEEEEEHHHGGGGGOMMMOOJJKKKK..",
    ".KKOOOOMMOOOOOOOOEEEGGGEEEEEEEEGGGGOOMMMOOOJJJKKK.",
    "KKKOOOOMOOOOOOOOtttttssEEEEEEEtttttsOOMMMOOOJJJKK.",
    "KKHOOOOOOOOOOOtttttttttssEEGtttttttttsMMMOOOOJJKKK",
    "KKHJOOGGGOOOOtttttttttttssOtttttttttttsOOOOOOJJHKK",
    "KKHJOOGGGGGOtttttttttttttsHtttttttttttsHOOOOOJJHKK",
    "KKKHJJOOGGGGHtttttttttttssHtttttttttttsHTTTOJJJHKK",
    ".KKHHJJJOOGGHHtttttttttssHHHtttttttttsHHTTTJJJHKKK",
    ".KKKHHHJJJJJGHHHtttttssHHHMMHHtttttsHHHTTOJJHHHKK.",
    "..KKKKHHHHJJJJHHHHHHHHHHHMMMOHHHHHHHHHTJJJHHHHKKK.",
    "...KKKKKHHHHHHJJJHHHHHJMMMHHHHJTHHHTJJJHHHHHKKKK..",
    ".....KKKKKHHHHHHHHHHHHHHHHHHHHHTTTHHHHHHHHKKKKK...",
    ".......KKKKKKKKKHHHHHHHKKKKKKKKHHHHHHHKKKKKKK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "...............KKKKKKKKK......KKKKKKKKK..........."
  ] };

  const left = { x: 9, y: 23, rows: [
    "..................KK....",
    ".................KHHKK..",
    ".................KHsHHK.",
    ".................KHttsK.",
    ".................KHttsK.",
    "................KHHttsK.",
    ".....KKKKK......KHsttsK.",
    "...KKJJJJJKK....KHsttsHK",
    "..KOOOOOOOJJK..KHHsttsHK",
    ".KOTTTTTOOOJJKKHsstttsHK",
    "KOTTTTTTTOOOJHHstttttsHK",
    "KOOTTTTTOOOOHHtttttsssHK",
    "KOOOOOOOOOOHtttttssssHHK",
    "KHOOOOOOOOHstttssssHHHK.",
    ".KHOOOOOOOJHssssssHHKK..",
    ".KHHHJJJJJHHHHssHHKK....",
    "..KHHHHHHHHHKKKHKK......",
    "...KKKHHHKKK...K........",
    "......KKK..............."
  ] };

  const right = { x: 30, y: 23, rows: [
    "...K...............",
    "..KsK..............",
    ".KsssK.............",
    "KHttsHK............",
    "KHttsHK............",
    "KHttsHK....KKK.....",
    "KHttsHK.KKKJJJKK...",
    "KHttsHKKOOOOOOOJK..",
    "KHttttKKOOOOOOOJJK.",
    "KHtttttOOOOOOOOOJK.",
    "KHttttttOOOOOOOOJHK",
    "KHsHttttttOOOOOOJHK",
    ".KHHHttttttOOOOJJHK",
    "..KHHHttttttOOOJHK.",
    "...KKHHHttttHJHHHK.",
    ".....KHHHtttHHHHK..",
    "......KKHHHHHHKK...",
    "........KHHHHK.....",
    ".........KKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const t = frame % 60;
    const beat = t * Math.PI / 30;
    const y = Math.round(2 * Math.sin(beat));
    const k = (t + 26) % 60;
    const gap = Math.round(5 * (1 - Math.min(1, k / 11, (60 - k) / 9)));
    paint(monk, 0, y);
    paint(right, gap, y);
    paint(left, -gap, y);
    if (k >= 10 && k < 52) {
      for (let i = 0; i < 5; i++) {
        const angle = (k - 10 - i) * Math.PI / 20;
        const x = 26 + Math.round(25 * Math.cos(angle)), v = 25 + Math.round(23 * Math.sin(angle)) + y;
        if (i === 0) shine(x, v, 3, "Y");
        else disk(x, v, i < 3 ? 1 : 0, "G");
      }
    }
    return canvas;
  };
})();
return astralmonk_16bit;
},
function(){
const candlebeast_16bit = (() => {
  // ろうの小悪魔　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", L: "#adec55",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const imp = { x: -2, y: 8, rows: [
    "...........KKK.............KKKKK...........KKK..........",
    "..........KKKKK...........KKKKKKK.........KKKKK.........",
    ".........KKKgKKK..........KKKKKKK........KKKgKK.........",
    ".........KKgggKK.........KKKKKKKKK......KKKggKKK........",
    "........KKKgggKKK...KKKKKKKKKKKKKKKKKKKKKKggggKK........",
    ".......KKKgigggKK..KKKKKKKiiKKKiiKKKKKKKKgggigKKK.......",
    ".......KKggiiigKKKKKKiiiiiiiKKKiiiiiiiKKggggiggKK.......",
    ".......KKgggiiggKKKKiiiiiiiiKKKiiiiiiiiggggiiigKK.......",
    ".......KKgggiiigKKKiiiiiiiiiKKKiiiiiiiiigggiiigKK.......",
    ".......KKKggiiiggKKDiiiiiiiiiiiiiiiiiiiDggiiiigKK.......",
    "........KKggiiiiggghDiiiiiiiiiiiiiiiiiDgggiiiggKK.......",
    "........KKgggiiighhhDDDDDDiiiiiiiDDDDDDgggiiigKKK.......",
    "........KKgggiiiiiihhhDDDDDDDDDDDDDDDhhggggiggKK........",
    "........KKKggggiiiiDDhhhhhDDDDDDDhhhhhhgggDDggKK........",
    ".........KKgggghiiiDDDDhhhhhhhhhhhhhhhhhDDDDggKK........",
    ".........KKgggghiiiDDDDDDDhhhhhhhhhhhhDDDDDDgKKK........",
    ".........KKKKgghiiiDLLDDDDDDhhhhhhhhDDDDDLLDKKK.........",
    "..........KKKKfhiiiDLLLLLLDDDDhhhhhhDDDLLLLDfKK.........",
    ".......KKKK.KKfhiiiDDLLWWLLLDDhhhhhhDLLWWLLDfKK.........",
    "......KKKKKKKKfhiiiDDLLWWLLLDDhhhhhDDLLWWLDDfKK.........",
    "....KKKKDDKKKKfhiiihDDLLLLLDDDhhhhhDDDLLLLDDfKK.........",
    "...KKKKDDDDDDDfgiiihDDLLLLLDDhhhhhhDDDLLDDDDfKK.........",
    "..KKKDDDDhhhDDDfiiihhDDDDDDDDhhhhhhhDDDDDDgfKKKKKKKKKKK.",
    "..KKDDDhhhhhhhhfgihhhhDDDDDDDhhhhhhhhhDDgggfKKKKKKKKKKKK",
    "..KKDDhhhhhhhhhhfgghhhhhhhhhKKhhhhhhgKKgggfKKhhhiiDDDDKK",
    "..KKDDDhhhDhhhhhffgghhhhhhhhhWWKhhhKKKgggffhhhhhhhiDDDKK",
    ".KKKKDDDDDDDhhhhhffgggghhhhhhKWWWKKKKgggffhhhhhhhhhiDDKK",
    ".KKDKDDDDKDDhhhhhhfffgggggggggWWWKKKKgfffDhhhhhhhhhigDKK",
    ".KKDKDDDKKDDDhhhhDDffffgggggggKWKKKKffffDDhhhhhhhhhigDKK",
    ".KKDDDKKKKKDDhhDDDgggfffffggggggKKKfffDDDDghhhhhhhiggDKK",
    ".KKDDKKKKKKDDDDDgggggggfffffffffffffggDDDDDgghhhiiggKKKK",
    "KKKDDKK..KKKDDKfgggggggggggfffffggggggDDDDDDgggggggKKKK.",
    "KKDDDKKKK.KKKKKKfgggggggggggggggggggggfKKKKKKKgggKKKK...",
    "KKDDggKKKKKKKKKKffgggggggggggggggggggffKKKKKKKKKKKKK....",
    "KKDDDgggKKKKKggggffgggggggggggggghhhhhggKKKK.KKKKK......",
    "KKDDDgggggggggggggggggggggggggghhhhhhhhhggKKK...........",
    "KKKDDDgggggggggggggggggggggggghhhhhhhhhhhggKKK..........",
    ".KKKDDgggggggggfggggggggggggghhhhhhhhhhhhhgfKK..........",
    "..KKKDDDDDDggggfgggggggggggggfhhhhhhhhhhhggfKK..........",
    "...KKKDDDDDDDDDffgggggggggggfffhhhhhhhhhggffKK..........",
    "....KKKDDDDDDDDDfffgggggggfffKfffhhhhhggfffKKK..........",
    ".....KKKKKKKKKKKKfffffffffffKKKfffffffffffKKK...........",
    "......KKKKKKKKKKKKKKfffffKKKKKKKKKfffffKKKKK............",
    "................KKKKKKKKKKKKK.KKKKKKKKKKKKK.............",
    "...................KKKKKKK.......KKKKKKK................"
  ] };

  const flame = { x: 19, y: -5, rows: [
    ".......K..........",
    "......KaKK........",
    "......KaaaK.......",
    "......KaaaaK......",
    ".......KaaaaKK....",
    ".......KaaaaaaK...",
    ".......KaaacaaaK..",
    ".......KaacccaaK..",
    "......KaaaccccaaK.",
    "..K...KaaccdccaaK.",
    ".KaKKKaaccddcccaK.",
    ".KaaaKaccddddccaK.",
    ".KaacaacddnddccaaK",
    "KaaccccddnnndcaaaK",
    "KaccccdddnnnddaaK.",
    "KaaccdddnWWnndaaK.",
    ".KaaacddnWWnnaaK..",
    "..KKaacnnWWnaaaK..",
    "....KKaacnnaaaK...",
    "......KKaaaKKK....",
    "........KKK......."
  ] };

  const wax = { x: 43, y: 35, rows: [
    "...K....",
    "..KhK...",
    "..KhK...",
    ".KhhhK..",
    ".KhihK..",
    ".KhihhK.",
    ".KhihhK.",
    "KhhihhhK",
    "KhhihhhK",
    ".KhhhhK.",
    "..KhhhK.",
    "...KhK..",
    "....K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(imp);
    const h = Math.round(15 + 5 * Math.cos(a) + Math.sin(a * 4));
    for (let j = 0; j < h; j++) {
      const row = flame.rows[Math.floor(j * flame.rows.length / h)];
      const shift = Math.round(3 * Math.sin(a * 3 + j * .18) * (1 - j / h));
      for (let i = 0; i < row.length; i++) dot(flame.x + i + shift, 15 - h + j, row[i]);
    }
    const age = t % 24;
    if (age < 14) paint(wax, 0, Math.round(age * .3) - 4);
    else if (age < 22) {
      const y = 44 + Math.round((age - 14) ** 2 * .18);
      disk(46, y, 2, "f");
      disk(46, y, 1, "i");
    }
    return canvas;
  };
})();
return candlebeast_16bit;
},
function(){
const macaw_16bit = (() => {
  // 宝石色のコンゴウインコ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", V: "#154336", U: "#4db349",
    a: "#202e63", c: "#258ee8", d: "#64ceff"
  };

  const roost = { x: 6, y: 36, rows: [
    "..............................KKKKKKKKKKKKKKKKK.",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOOOOOOOOOHHHHKK",
    "KKKKKKKKKKKKOOOOOOOOOOOOOOOTTTTTTTOOOOOOOOHHHHKK",
    "KKOOOOOOOOOOOOOOOOOOTTTTTTTOOOOOVVVVHHHHHHHHHHKK",
    "KKOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHVUUVVVVVHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHVUUUVVVVHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHVUUUUUVVVKKKK",
    "KKHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKVUUUUUVVKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVVVVVVVVKK",
    ".KKKKKKKKKKKKKKKK...................KKKKKKKKKKKK",
    ".....................................KKKKKKKKKK."
  ] };

  const parrot = { x: 5, y: 8, rows: [
    "......................KKKKK...........",
    "...................KKKEEEEEKK.........",
    "..................KRRRRRRRRREKK.......",
    ".................KRRRRRRRRRRREEK......",
    "................KRPPPPPPPRRRRREEK.....",
    "...............KRPPPPPPPPPRRRRREEK....",
    "..............KRPPPPPPPPPPPRRRRREEK...",
    ".............KRRPPPPPPPPPPPRRRRRREK...",
    ".............KRPPPPPPPPPPPPPRRRRREEK..",
    ".............KRPPPPPPPPPPPPPRRRRREEK..",
    "............KRRPPPPPPPPPPPPPRRRRRREMK.",
    "............KRRRPPPPPPPPPPPRRRRRRREEK.",
    "............KRRRPPPPPPPPPPPRRRRRRREEK.",
    "............KRRRRPPPPPPPPPRRRRRRRREEK.",
    "...........KMRRRRRPPPPPPPRRRRRRRRREEMK",
    "...........KMRRRRRRRRRRRRRRRRRRRRREEMK",
    "...........KMRRRRRRRRRRRRRRRRRRRRREEMK",
    "...........KMERRRRRRRRRRRRRRRRRRREEEMK",
    "...........KMERRRRRRRRRRRRRRRRRRREEEMK",
    "............KERRRRRRRRRRRRRRRRRRREEEK.",
    "............KMERRRRRRRRRRRRRRRRREEEMK.",
    "............KMEERRRRRRRRRRROOOREEEEMK.",
    "............KMEEERRRRRRROOOOOOOOOEEMK.",
    "............KaMEEERRRRROOOOOOOOOOOMK..",
    "............KaMEEEERRROOOOOOOOOOOOOK..",
    "...........KaaaMEEEEEEOOOOOOOOOOOOOK..",
    "..........KaaaaMMEEEEEOOOOOOOOOOOOOK..",
    "..........KaaacdMMEEDDEOOOOOOODDOOK...",
    ".........KaaacddMMMMDDEEDDOOOODDOK....",
    ".........KaaacdMRRMMDDEEDDEOOODDK.....",
    "........KaaaccdMRRRRSSMMDDMMMKSSDK....",
    ".......KaaaccddMRRRRSSMMDDMKKKSSDK....",
    ".......KaaaccdMMRRRaDDaKDDK...KDDK....",
    "......KaaaccddMRRRaaDDKKDDK...KDDK....",
    ".....KaaaaccddMRRaaaDDK.KK....KDDK....",
    ".....KaaaccddMMRRaaaaK.........KK.....",
    "....KaaacccdcMRRaaaaaK................",
    "....KaaaccccaMRKKaaaK.................",
    "...KaaacccaaMMK.KaaK..................",
    "..KaaacccaaaMK.KaaK...................",
    "..KaaaccaaaKK..KaaK...................",
    ".KaaacaaaaK....KaK....................",
    ".KaaaaaaKK......K.....................",
    "KaaaaKKK..............................",
    ".KKKK................................."
  ] };

  const head = { x: 17, y: 0, rows: [
    "...........KKKKKKK..................",
    "........KKKEEEEEEEKKK...............",
    ".......KEERRRRRRREEEEK..............",
    ".....KKRRRRRRRRRRRRREEKK............",
    "....KERRPPPPPPPRRRRRREEEK...........",
    "...KMRPPPPPPPPPPPRRRRREEMK..........",
    "...KRPPPPPPPPPPPPCWWWWWEEK..........",
    "..KRRPPPPPPPPPPCWWWWWWWWWEK.........",
    ".KMRRPPPPPPPPCCWWWWWWWWWWWMK........",
    ".KRRRPPPPPPPCCWWWWWKKKKWWWWK........",
    ".KRRRPPPPPPCCWWWWWKKKWWKKKKWKKK.....",
    "KMRRRRPPPPPCCWWWWWKKKWWKKBBKKKKK....",
    "KMRRRRRRPPPCWWWWWWKKKKKKKBCCBBKKK...",
    "KMRRRRRRRRCCWWWWWWKKKKKKKBCCCCBKKK..",
    "KMERRRRRRRCCWWWWWWKHHHHKKBBCCCCCKKK.",
    "KMERRRRRRRCCCWWWWWWKKKKWKBBBBCCCKKKK",
    ".KMERRRRRRRCCPPPWWWWWWWWKBBBBBBBBKKK",
    ".KMEERRRRRRCCCWWPPPWWWWWKKKKBBBBBKKK",
    ".KMMEERRRRRCCCCWWWWWWWWWKKKKKKKBBKKK",
    "..KMMEERRRRRCCCRRWWWWWWWKKKKKKKBBKKK",
    "...KMEEEEERRRCCCCRRRWWWCKKKKKKKKBKKK",
    "...KMMMEEEEEEEECCCCCCCCCKKKKKKKKKKKK",
    "....KKMMEEEEEEEEECCCCCMKKKKK.KKKKKKK",
    "......KMMMMEEEEEEEMMMMK......KKKKKK.",
    ".......KKMMMMMMMMMMMKK......KKKKKK..",
    ".........KKKMMMMMKKK........KKKKK...",
    "............KKKKK...........KKK.....",
    ".............................K......"
  ] };

  const wing = { x: 9, y: 14, rows: [
    "..........KKKKK......",
    "........KKEEEEEKK....",
    ".......KPPPPPRREEK...",
    "......KPPPPPPPRREEK..",
    ".....KRPPPPPPPRRREEK.",
    "....KRRPPPPPPPRRRREK.",
    "....KRRRPPPPPRRRRREMK",
    "....KRRRRRRRRRRRRREMK",
    "....KMRRRRRRRRRRREEMK",
    ".....KMRRRRRRRRREEMK.",
    ".....KMMRRRRRRREEMMK.",
    ".....KOMMMEEEEEMMMaK.",
    "....KOOGMMMMMMMMMOK..",
    "....KOGGGGGMMMGGOOK..",
    "....KOGOOGGGOGGOOOK..",
    "...KOOOOOGOOOGOOOK...",
    "...KOOOcdOOccOOOK....",
    "....KccddOcccOaaK....",
    "...KacdddccccaaK.....",
    "...KccddcccccaaK.....",
    "...KcdddccccaaK......",
    "..KacddacccaaaK......",
    "..KccaacccaaaK.......",
    ".KacaaacaaaaK........",
    ".KaaaaaaaaaK.........",
    "KaaaaKKaaKK..........",
    "KaaKKKaaK............",
    ".KK..KaK.............",
    "......K.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 8, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const spread = Math.max(0, Math.sin(a + .6));
    paint(roost);
    paint(parrot);
    tilt(wing, 23, 21, .89 * spread);
    tilt(head, 31, 20, .21 * Math.sin(a - .9));
    return canvas;
  };
})();
return macaw_16bit;
},
function(){
const caltrop_16bit = (() => {
  // 忍びのまきびし　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Q: "#0b5263", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const pouch = { x: 2, y: 1, rows: [
    "..................KKKKK.............",
    "................KKKKKKKKKKK.........",
    ".............KKKKKKaaaKKKKKKK.......",
    "...........KKKKKKaaaaaaaaaKKKK......",
    "........KKKKKKaaaaaaaaaaaaaaKK......",
    "......KKKKKKaaaaaaaaaaaaaaaaKKK.....",
    "....KKKKKaaaaaaaaaabbaaaaaaaaKK.....",
    "...KKKKaaaaaaaaabbbbbbaaaaaaaKK.....",
    "...KKaaaaaaaaabbbbbbbbaaaaaaaKK.....",
    "..KKKaaaaaabbbbbbbbbbbbaaaaaaKKK....",
    "..KKaaaabbbbbbcccbbbbbbaaaaaaaKK....",
    "..KKaabbbbcccccccbbbbbbbaaaaaaKK....",
    "..KKaabbbbccccccbbbbbbbbaaaaaKKK....",
    ".KKKabbbbcccccccbbbbbbbbbaaaaKK.....",
    ".KKaabbbbcccccccbbbbbbbbbaaaKKK.....",
    ".KKaabbbcccccccbbbbbbbbQGGQaKK......",
    ".KKabbbbcccccccbbbbbbQGGGGQKKK......",
    "KKKabbbccccccccbbbbbQGGGGQQKK.......",
    "KKaabbbcccccccbbbbQGGGGQQQQKKKK.....",
    "KKabbbccccccccbbbQGGGGQQQQDDKKKK....",
    "KKabbbccccccccbQGGGGQQQQDDDDDDKKKK..",
    "KKKbbbcccccccbQGGGGQQQDDDDKDDDDKKKK.",
    ".KKabbbcccccQGGGGQQQDDDDKKKKDDDDDKKK",
    ".KKabbbccccQGGGGQQDDDDSKKKKKKKDDDDKK",
    ".KKKabbccQGGGGQQQDDDDKSSKKKKKKKDDDKK",
    "..KKabbcQGGGGQQQDDDKKKSSSKKKKKKDDDKK",
    "..KKabbcQGGQQQQbDDKKKKSSSKKKSSSDDDKK",
    "..KKaabbQQQQQQcDDKKKKKSWWSSSSSKDDKKK",
    "..KKKabbQQQQccDDDKKKKKSWWWSSSSKDDKK.",
    "...KKabbcccccDDDKKKKKSSSWWSSSKKDDKK.",
    "...KKaabbbbbbDDKKKKKSSSSWWWSKKKDDKK.",
    "...KKKabbbbbDDDKKKKSSSSSSWWSKKDDKKK.",
    "....KKaabbbDDDKKKKSSSSKKKSSSSDDKKK..",
    "....KKKabbbbDDDKKKKKKKKKKKKSSDKKK...",
    ".....KKKaaaaaDDDKKKKKKKKKKKDDDKK....",
    "......KKKaaaaaDDDKKKKKKKKKDDDKKK....",
    ".......KKKaaaaaDDDKKKKDDDDDDKKK.....",
    "........KKKaaaaaaDDDDDDDDDDKKK......",
    ".........KKKaaaaaaDDDDDDDKKKK.......",
    "..........KKKaaaaKKDDKKKKKKK........",
    "...........KKKKKKKKKKKKKKK..........",
    "............KKKKKKKKKK.............."
  ] };

  const spike = { x: -8, y: -9, rows: [
    "........K.........",
    ".......KDK........",
    ".......KSDK.......",
    "......KDSDK.......",
    ".KKK..KDCSDK......",
    "KDDDKKDSCSDK..KKK.",
    ".KDSSDDSCSDDKKDDDK",
    "..KDSSSCWWSDDSSSK.",
    "...KDSSCWWSSSSSK..",
    "....KDDCWWSSSDK...",
    "...KDDCCCCSDDK....",
    "...KDCCCSSSSDDK...",
    "..KDCCSDDDSSSDDK..",
    "..KSSDDDKKKDSSDK..",
    ".KDDKKKK...KKKDDK.",
    "..KK..........KK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 37) % 72;
    const tip = Math.min(1, k / 14, (72 - k) / 20);
    tilt(pouch, 16, 21, -.5 * tip, 0, -Math.round(3 * tip));
    for (let i = 0; i < 2; i++) {
      const age = k - 10 - i * 11;
      if (age < 0 || age > 49) continue;
      const roll = Math.min(1, age / 21, (49 - age) / 12);
      const x = Math.round(26 + (23 - 16 * i) * roll);
      const y = Math.round(22 + 16 * Math.min(1, roll * 2) - 4 * Math.abs(Math.sin(roll * 2 * Math.PI)));
      tilt(spike, 0, 0, roll * Math.PI * 2, x, y);
    }
    return canvas;
  };
})();
return caltrop_16bit;
},
function(){
const chocolate_16bit = (() => {
  // 板チョコレート　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a"
  };

  const bar = { x: 4, y: 3, rows: [
    "...KKKKKKKKKK..KKKKKKKKKK...............",
    "..KKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".KKKHHHHHHHHKKKKHHHHHHHHKKK.............",
    "KKKHTTTTOOOOHKKHTTTTOOOOHKKK............",
    "KKjJJJJJJJJJHjjJJJJJJJJJHjKK............",
    "KKjJJJOOOOJJHjjJJJOOOOJJHjKK............",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjKK............",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjKK............",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjKK............",
    "KKjJJJHHHHJJHjjJJJHHHHJJHjKK............",
    "KKjHJJJJJJJHHjjHJJJJJJJHHjKK............",
    "KKKjHHHHHHHHjKKjHHHHHHHHjKKKKKKKKKKKK...",
    ".KKKjjjjjjjjKKKKjjjjjjjjKKKKKKKKKKKKKK..",
    ".KKKHHHHHHHHKKKKHHHHHHHHKKKKHHHHHHHHKKK.",
    "KKKHTTTTOOOOHKKHTTTTOOOOHKKHTTTTOOOOHKKK",
    "KKjJJJJJJJJJHjjJJJJJJJJJHjjJJJJJJJJJHjKK",
    "KKjJJJOOOOJJHjjJJJOOOOJJHjjJJJOOOOJJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJJHHHHJJHjjJJJHHHHJJHjjJJJHHHHJJHjKK",
    "KKjHJJJJJJJHHjjHJJJJJJJHHjjHJJJJJJJHHjKK",
    "KKKjHHHHHHHHjKKjHHHHHHHHjKKjHHHHHHHHjKKK",
    ".KKKjjjjjjjjKKKKjjjjjjjjKKKKjjjjjjjjKKK.",
    ".KKKHHHHHHHHKKKKHHHHHHHHKKKKHHHHHHHHKKK.",
    "KKKHTTTTOOOOHKKHTTTTOOOOHKKHTTTTOOOOHKKK",
    "KKjJJJJJJJJJHjjJJJJJJJJJHjjJJJJJJJJJHjKK",
    "KKjJJJOOOOJJHjjJJJOOOOJJHjjJJJOOOOJJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJJHHHHJJHjjJJJHHHHJJHjjJJJHHHHJJHjKK",
    "KKjHJJJJJJJHHjjHJJJJJJJHHjjHJJJJJJJHHjKK",
    "KKKjHHHHHHHHjKKjHHHHHHHHjKKjHHHHHHHHjKKK",
    ".KKKjjjjjjjjKKKKjjjjjjjjKKKKjjjjjjjjKKK.",
    ".KKKHHHHHHHHKKKKHHHHHHHHKKKKHHHHHHHHKKK.",
    "KKKHTTTTOOOOHKKHTTTTOOOOHKKHTTTTOOOOHKKK",
    "KKjJJJJJJJJJHjjJJJJJJJJJHjjJJJJJJJJJHjKK",
    "KKjJJJOOOOJJHjjJJJOOOOJJHjjJJJOOOOJJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJHHHHHHJHjjJJHHHHHHJHjjJJHHHHHHJHjKK",
    "KKjJJJHHHHJJHjjJJJHHHHJJHjjJJJHHHHJJHjKK",
    "KKjHJJJJJJJHHjjHJJJJJJJHHjjHJJJJJJJHHjKK",
    "KKKjHHHHHHHHjKKjHHHHHHHHjKKjHHHHHHHHjKKK",
    ".KKKjjjjjjjjKKKKjjjjjjjjKKKKjjjjjjjjKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKK..KKKKKKKKKK..KKKKKKKKKK..."
  ] };

  const chip = { x: 29, y: 4, rows: [
    "...KKKKKKKK...",
    "..KHHHHHHHHK..",
    ".KHTTTTOOOOHK.",
    "KjJJJJJJJJJHjK",
    "KjJJJOOOOJJHjK",
    "KjJJHHHHHHJHjK",
    "KjJJHHHHHHJHjK",
    "KjJJHHHHHHJHjK",
    "KjJJJHHHHJJHjK",
    "KjHJJJJJJJHHjK",
    ".KjHHHHHHHHjK.",
    "..KjjjjjjjjK..",
    "...KKKKKKKK..."
  ] };

  const foil = { x: 0, y: 22, rows: [
    ".............................................K.",
    "...............K............................KBK",
    "..............KBK.........................KKBBK",
    "..K..........KBBBKK......................KBBBBK",
    ".KBKK.......KBBCBBBK....................KBBBCBK",
    ".KBBBKK.....KBCCWBBBK.........KK......KKBBBCCBK",
    ".KBCABBKK..KBCCCWWCBBK.......KBBKKK..KBBBCCCCBK",
    ".KBCAAABBKKBCCCCCWWCBBKK...KKBCBBBBKKBBBCCCCBBK",
    ".KBCCAAACBBCCCCCCWWWCBBBK.KBBCCCCBBBBBBCWWCCBBK",
    "..KCCAAAAACCCCCCCWWWWWBBBKBBCCCCCCCBBCWWWCCCMMK",
    "..KCCCAAAAACCCCCCCWWWWWCBBBCCWWWCCCCWWWWWMMEEMK",
    "..KCCCAAAAAMMMMMCCWWWWWWCBCCCCWWWWWWWWWMMEEEEMK",
    ".KKCCMMMMMMEEEEMMMCWWWWWWCCCCCWWWWWWMMEEEEEEEMK",
    "KMMMMMEEERRRRRREEMMMWWWWCCCCCCCWWMMMERREEEEEEMK",
    "KMMERRRRRRRRRRRRRREEMMOCCCCCCCCMMRRRRREEEEEEEMK",
    "KMMERRPPRRRRRRRRRRRREOOOMCCCMMRRRRRRRREMMEEEEMK",
    "KMMERRPPRRRRRRRRRRRROOYOOORRRRRRRRRRREEMMEEEEMK",
    ".KMERRPPRRRRRRRRRRROYYYYYOORRRRRRRRRREMMMEEEEMK",
    ".KMERRPPRRRRRRRRRROYYYYYYYOORRRRRRRREEMMEEEEMMK",
    ".KMEERPPPRRRRRRRRRROYYYYYOORRRRRRRRREMMMEEEEMMK",
    ".KMMERRPPRRRRRRRRRRROYYYOORRRRRRRRREEMMEEEEEMMK",
    ".KMMERRPPRRRRRRRRRRROOYOORRRRRRRRRREEMMEEEEEMMK",
    ".KMMERRPPRRRRRRRRRRRROOORRRRRRRRRREEEEEEEEEEMMK",
    ".KMMERRPPRRRRRRRRRRRRRORRRRRRRRRRREEEEEEEEEEMMK",
    "..KGGGGYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGMK",
    "..KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMK",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 20) % 60;
    const pop = Math.min(1, Math.max(0, (k - 9) / 5), Math.max(0, (48 - k) / 12));
    paint(bar);
    paint(foil);
    tilt(chip, 36, 10, pop * .46, Math.round(6 * pop), -Math.round(6 * pop + 2 * Math.sin(pop * Math.PI)));
    if (k >= 10 && k < 23) {
      const h = k - 10;
      for (let i = 0; i < 4; i++) disk(31 + Math.round(h * (i - 1) * .7), Math.round(12 - 8 * Math.sin(h / 4) + i), 1, i % 2 ? "H" : "O");
    }
    return canvas;
  };
})();
return chocolate_16bit;
},
function(){
const monowheel_16bit = (() => {
  // 一輪バイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const wheel = { x: 0, y: 1, rows: [
    ".....................KKKKKKK......................",
    ".................KKKKDKKDDDDKKKK..................",
    "..............KKKDDDDKKKDDDDDDKKKKK...............",
    ".............KKKDDDDKKKBBBBBKKKKDDDK..............",
    "...........KKDKKDBBBKKSSBBBBKKKBDDDDKKK...........",
    "..........KDDKKKBBBBBSSSSSSSBSSBBBDDKKKK..........",
    ".........KDDDKKSSBSSSSSSBBBSSSSBBBKKKKKK..........",
    "........KDDDBKKSSSBBBSSDDDDSSSBSSSKKKDDDK.........",
    ".......KKKBBBBSSSBDDDKKKKKKKDDDBBSSSSBBDDK........",
    "......KDKKBBSSBSSDKKK.......KKKDDSSSSBBBDDK.......",
    ".....KDDKKSSSBDDKK.............KKDDBSSBBBDDKK.....",
    "....KDDDKKSSBDDK.................KDDBSSBKKKKKK....",
    "....KDDBKKSSDKK...................KKDBSSSSKKKK....",
    "...KDDBBBSSSK.......................KDSSSSBDDK....",
    "..KKKDBBSBDDK.......................KDDBSBBDDDK...",
    "..KKKBBSSBDK.........................KDBSSBBDDK...",
    "..KKKKSSBDK...........................KDBSBBDDK...",
    ".KDDKKSSSDK...........................KDBSBBKKDK..",
    ".KDDKKSSSK.............................KDSSBKKKKK.",
    ".KDDBBSSSK.............................KDSSSSKKKK.",
    ".KDDBBSBDK.............................KDBSSSDDK..",
    "KDDBBSBDK...............................KDBSBBDDK.",
    "KKKBSSBDK...............................KDBSBBDDK.",
    "KKKKSSSDK...............................KDBSBBDDK.",
    "KDKKKSSSK...............................KDSSBKKDK.",
    "KDDKKSSSK...............................KDSSSKKKK.",
    "KDDBBSBDK...............................KDBSSSKKKK",
    "KDDBBSBDK...............................KDBSSSDKKK",
    ".KDDBBSBDK.............................KDBSBBDDKK.",
    ".KDDBSSBDK.............................KDBSBBDDK..",
    ".KKKBSSSSK.............................KDSSBBDDK..",
    ".KKKKKSSSDK...........................KDBSSSKKDK..",
    "..KKKKBSBDK...........................KDBSSSKKK...",
    "..KDDBBSSBDK.........................KDBSSSSKKKK..",
    "..KDDDBBSBDDK.......................KDDBSBBDDKKK..",
    "...KDDBBBSBDK.......................KDBSBBBDDKKK..",
    "....KDDBSSSSDKK...................KKDBSSBBDDKKK...",
    "....KKKKSSSSBDDK.................KDDBSSSKKDDK.....",
    "....KKKKKKBSSBDDKK.............KKDDBSSSSKKDK......",
    ".....KKDDBBBSSBBDDKKK.......KKKDDBBSSBSSKKK.......",
    ".......KDDBBBSSSSBDDDKKKKKKKDDDBBSSBBBBDKKK.......",
    "........KDDDBSSSSSBBBDDDDDDDBBBSSSSBBDDDKKK.......",
    ".........KDDDKKKBBSSSSSBBBBSSSSBBSSKKDDKKK........",
    "..........KKKKKKBBBSSSSSSSSSSBBBBSSKKDK...........",
    "..........KKKKDDDBBSSSBBBBSSSBBBDDKKKK............",
    "...........KKKDDDDDDKKBBBBSSKKDDDDKKK.............",
    "..............KKKDKKKKDDDDDKKKDDKKKKK.............",
    ".................KKKKDDDDDKKKKKK..KK..............",
    "..................KKKKKKKKKKK.....................",
    "..........................KK......................"
  ] };

  const seat = { x: 9, y: 14, rows: [
    "........KK.....................",
    "....KKKKaaK.........KKKKKKKK...",
    "..KKaaaccaK........KKDDDDDDKK..",
    ".KaaaccccaaK......KKDBBBBBDDKK.",
    ".KacccccccaK......KKKDDDDDDKKK.",
    ".KaccddcccaaK......KKKKKKKKKDK.",
    "..KacddcccaaK.......KKKKKDSDDK.",
    "..KacdddcccaaK..........KDSDK..",
    "..KaacddcccaaK.........KDSDDK..",
    "..KaacdddccaaaK........KDSDDK..",
    "..KaaacddcccaaK.......KDDSDK...",
    "..KaaacdddccaaaKKKKKKKKDSDDK...",
    "...KaaacddccaaaaaaaaaaaDSDK....",
    "...KaaacdddccaaaaaccccDDSDK....",
    "...KaaaacddcccccccccccDSDDK....",
    "....KaaacnnnnnnnnnccccDSDK.....",
    ".....KaaannnnnnnnncccDDSDK.....",
    ".....KaaaccccccccccccDSDDaK....",
    "......KaaacccccGGGccDDSDaaK....",
    ".......KaaccccGGGGGaDDDDKK.....",
    "........KaaaaGGGGGGGDDDK.......",
    ".KKKKKKKKaaaHGGGGGGGHDDK.......",
    "KHHHGGGGGKaaHGGGGGGGHKK........",
    "KHHHGGGGGGGGHHGGGGGHHKKK.......",
    "KHHHHHHHGGGGGHHGGGHHGGGGKKKK...",
    ".KKKKHHHHHHHHHHHHHHGGGGGGGGGKK.",
    ".....KKKKKKHHHHHHHHHHHHGGGGGHHK",
    "...........KKKKKKKHHHHHHHHHHHHK",
    "..................KKKKKKHHHHHHK",
    "........................KKKKKK."
  ] };

  const fairing = { x: 2, y: -1, rows: [
    "..................KKKKKKKKKKKK......................",
    "................KKMMMMMMMMMMMMKK....................",
    "..............KKMMRRRRRRRRRRRRMMKK..................",
    "............KKMMRRRYYYYYYYYYRRRRMMKK................",
    "..........KKMMRRRPPPRRRRRRRRRRRRRRMMKK..............",
    "........KKMMRRRPPPPPRRRRRRRRRRRRRRRMMMKK............",
    "......KKMMRRRPPPPPRRRRRRRRRRRRRRRRRRRMMMK...........",
    ".....KMMRRRPPPPPRMMMMMMMMMMRRRRRRRRRRRRMMK..........",
    "....KMMRRPPPPPRMMMMKKKKMMMMMMMRRRRRRRRRRMMK.........",
    "....KMRRRPPPRMMMKKK....KKKKKMMMMRRRRRRRRRMK.........",
    "...KMMRRRRRMMKKK............KKKMMMMRRRRRRRMK........",
    "...KMRRRRMKKK..................KKMMMMRRRRRMMK.......",
    "..KMRRRMKK.......................KMMMMRRRRRMMK......",
    ".KMRRMKK..........................KKMMMRRRRRMK......",
    ".KMMKK..............................KKMMRRRRRMK.....",
    "KMKK..................................KMMRRROOOKK...",
    ".K.....................................KMMGYYYGOOK..",
    "........................................KGYYYYYGOHK.",
    ".......................................KGGYFFYYGGOK.",
    ".......................................KGGYFFYYGGOK.",
    ".......................................KGGGYYYGGGOHK",
    ".......................................KGGGGGGGGGOHK",
    ".......................................KGGGGGGGGGOHK",
    "........................................KGGGGGGGOHK.",
    "........................................KHGGGGGOOHK.",
    "........................................KHHHOOOHHHK.",
    ".........................................KHHHHHHHK..",
    "..........................................KKHHHKK...",
    "............................................KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    tilt(wheel, 24, 25, a);
    tilt(seat, 25, 35, .1 * Math.sin(a * 2), 0, Math.round(Math.sin(a * 3)));
    paint(fairing);
    if (t % 24 < 5) shine(49, 18, 2);
    return canvas;
  };
})();
return monowheel_16bit;
},
function(){
const strawberryplant_16bit = (() => {
  // いちごの苗　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const leaf = { x: -1, y: -1, rows: [
    "........................K.............................",
    "......................KKVKK...KKK.....................",
    ".....................KVVVVVKKKVVVK....................",
    "....................KVVVVVUVVVVVVVK...................",
    "..................KKVVVVUUUUUVVVVVK...................",
    ".................KVVVVUUUUUUUUUVVVVK..................",
    "................KVVVVUUUUUUUUUUUVVVK...........K......",
    "................KVVVUUUUUUNNUUUUUVVVK........KKVK.....",
    ".......K........KVVVUUUUUUNNUUUUUVVVK......KKVVVVK....",
    ".....KKVKK....KKKVVUULUUUUNNUUUUUUVVVK...KKVVVVNVVK...",
    "...KKVVVVVKKKKVVVVVUUULUUUNNUUUUUUVVVK.KKVVVVNNNNVVK..",
    ".KKVVVVVVVVVVVVVVVUUUUULUUNNUUULUUVVKKKVVVVNNNNNNNVK..",
    "KVVVVVVVVNNNVVVVVVVUUUUULUNNUULUUVVVKVVVVNNNNNNNNNVVK.",
    "KVVVUUUUUUUUNNNVVVVUUUUUULNNULUUUVVVVVVNNNNNNNLNNNNVVK",
    ".KVNNUUUUUUUUUUNNVVVUUUUUULNLUUUUVVVVVNNNNNNLLNNNNVVVK",
    ".KVVNNLUUUUUUUUUUVVVUUUUUUNLUUUUUVVVVNNNNNLLNNNNNNVVK.",
    ".KVVNNNLLUUUUUUUUUVVVUUUUULNUUUUVVVVNNNNLLNNNNNNNVVVK.",
    ".KVVVNNNNLLUUUUUUUNVVVUUUUNNUUUUVVVNNNLLNNNNNNNNNVVVK.",
    "..KVVNNNNNNLLUUUUUUNVVUUUUNNUUUVVVNNLLNNNNNNNNNNVVVK..",
    "..KVVVNNNNNNNLLUUUUUVVVUUUNNUVVVVNLLNNNNNNNNNNNNVVVK..",
    "...KVVNNNNNNNNNLLUUUNVVUUUNNVVVVLLNNNNNNNNNNNNNVVVK...",
    "...KVVVNNNNNNNNNNLLUUNVVUVNNVVVLNNNNNNNNNNNNNVVVVVK...",
    "....KVVNNNNNNNNNNNNLLNVVUVVNVVNNNNNNNNNNNNNVVVVVVK....",
    "....KVVVVVVVCCCNNNNNNLLUVVVVVVVVVVVVVVVVVVVVVVVKK.....",
    ".....KVVVWWWWWWWCNNNNVUVVVVVKKKVVVVVVVVVVVVVVKK.......",
    ".....KVVVWWWWWWWCCVVVUVVVVKK...KKKKKKKVVVVVKK.........",
    "......KKWWWWWWWWWCVVUVVVVK............KKKKK...........",
    "......KKWWWWWWWWWCAUVVVVK.............................",
    "...KKKCCCWWWWWWWWCCCCVVK..............................",
    "..KWWWWWWWCWWWWWWWWWWWCK..............................",
    "..KWWWWWWWCCWWWWWWWWWWCCK.............................",
    ".KWWWWWWWWWCGGGWWWWWWWWCK.............................",
    ".KWWWWWWWWWYYYGGWWWWWWWCAK............................",
    ".KWWWWWWWWYYYYYGGWWWWWWCAK............................",
    ".KAWWWWWWHGYYYGGGHWWWWCCAK............................",
    "..KWWWWWWHGGGGGGGHCWWWCAK.............................",
    "..KAAACCCHHGGGGGHHWWCAAAK.............................",
    "...KAAAAAAHHGGGHHWWWCCAK..............................",
    "...KWWAAAWWHHHHHWWWWWCK...............................",
    "...KWWWWWWWWHHHWWWWWWCAK..............................",
    "...KWWWWWWWWWCAWWWWWWCAK..............................",
    "...KAWWWWWWWCCAWWWWWCCAK..............................",
    "....KWWWWWWWCAWWWWWWCAK...............................",
    "....KAAACCCAAAAACCCAAAK...............................",
    ".....KAAAAAAAKAAAAAAAK................................",
    "......KKAAAKK.KKAAAKK.................................",
    "........KKK.....KKK..................................."
  ] };

  const berry = { x: 20, y: 22, rows: [
    "....KK................KK.....",
    "...KVVKK............KKVVK....",
    "...KVVVVKK.......KKKVVVK.....",
    "....KVVVVVKKKKKKKVVVVVVK.....",
    "....KVVVUUVVMMMVVVUUVVK......",
    "....KKVVVUUUUVVVUUUUUKK......",
    "...KMVVVVVUUUUUUUUUUUUVK.....",
    ".KKVVVVVVVVUUUUUUVVUUUUVKK...",
    "KVVVVVVVVVVVUUUUVVVVVVVVVVK..",
    ".KKMMEVVVVVVVUUURRRRRVVVVVVK.",
    ".KMMMRPPPPPVVVUVRRRRRREEMMK..",
    ".KMMEPPPPPPPVVVRRRRRRREEEMMK.",
    "KMMEPPPPPPPPVVVRRRRRRRREEEMK.",
    "KMEEPYYPPPPPPVPRRRRYYRRREEMMK",
    ".KERPYYPPPPPPPPRRRRYYRRREEMMK",
    ".KMERPPPPPPYYPRRRRRRRRREEMMK.",
    ".KMERRPPPPPYYRRRRRRRRRREEMMK.",
    "..KMERRRPPPRRRRRRRRRRREEEMMK.",
    "..KMERRRRRRRRRRRRRRRRREEEMK..",
    "..KMEERIIRRRRRRRIIRRREEEMMK..",
    "..KMMERIIRRRRRRRIIRRREEEMK...",
    "...KMEERRRRRRRRRRRRREEEMMK...",
    "...KMMEEERRRRRRRRRREEEMMK....",
    "....KMMEEERRRRRRREEEEMMK.....",
    ".....KMMEEERRYYREEEEEMK......",
    "......KMMEEEEYYEEEEEMMK......",
    ".......KMMEEEEEEEEEMMK.......",
    "........KKMEEEEEEEMMK........",
    "..........KMEEEMMMMK.........",
    "...........KMMMMMMK..........",
    "............KKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const k = (t + 47) % 84;
    const ripe = Math.min(1, k / 47, (84 - k) / 17);
    paint(leaf);
    const rise = Math.round(6 * ripe);
    for (let i = 0; i <= 13; i++) {
      const y = Math.round(21 - 4 * Math.sin(i * Math.PI / 13) + rise * i / 13);
      disk(23 + i, y, 1, "V");
      dot(23 + i, y, "U");
    }
    const w = Math.round(15 + 14 * ripe), h = Math.round(16 + 15 * ripe);
    const green = { M: "V", E: "N", R: "U", P: "L" };
    for (let j = 0; j < h; j++) {
      const row = berry.rows[Math.floor(j * berry.rows.length / h)];
      for (let i = 0; i < w; i++) {
        const color = row[Math.floor(i * row.length / w)];
        dot(34 + i - Math.floor(w / 2), 17 + rise + j, j / h < 2 - 2 * ripe ? green[color] || color : color);
      }
    }
    return canvas;
  };
})();
return strawberryplant_16bit;
},
function(){
const toolbox_16bit = (() => {
  // 大工の工具箱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    I: "#ffdf9e", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const lid = { x: -1, y: 6, rows: [
    "..................KKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKKKKK.................",
    "................KKKDDDDDDDDDDDDDDDDKKK................",
    "...............KKKDBBBBBBBBBBBBBBBDDKKK...............",
    "..............KKKDBBBBBBBBBBBBBBBBBDDKKK..............",
    "..............KKKBBBBBBBBBBBBBBBBBBBDKKK..............",
    "..............KKKBBBBBKKKKKKKKKKBBBBDKKK..............",
    "..............KKKBBBBKKKKKKKKKKKKBBBDKKK..............",
    "..............KKKBBBBKK........KKBBBDKKK..............",
    "....KKKKKKKKKKKKKBBBBKKKKKKKKKKKKBBBDKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKBBBBKKKKKKKKKKKKBBBDKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK..",
    ".KKKbnnnnnnnnnnnnnnnnndddddddddddddddddddddddddddbKKK.",
    "KKKbcccccccccccccccccccccccccccccccccccccccccccccbbKKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKaccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDcbaKK",
    "KKaccDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDcbaKK",
    "KKaccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDcbaKK",
    "KKaccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDcbaKK",
    "KKaccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDcbaKK",
    "KKaccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDcbaKK",
    "KKaccDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDcbaKK",
    "KKabcDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDbbaKK",
    "KKKabDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDbaKKK",
    ".KKKaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tools = { x: 3, y: 1, rows: [
    "................KKKKKK.......................",
    "..............KKSSSDDDK......................",
    "...........KKKSSSSSSSSDK.............KKKKKKK.",
    "........KKKSSSSWWWSSSSSSK...........KMPPRRRMK",
    "......KKSSSSSWWWWWSSSSSSSK..........KMPPRRRMK",
    "...KKKSSSSWWWWWWSSDDDDDDDDK........KMPPPRRRMK",
    ".KKSSSSWWWWWWWSSSDDDKKKKKK.........KMPPRRRRMK",
    "KSSSSWWWWWWSSSSSDDDK...............KPPPRRRRMK",
    "KSSWWWWWSSSSSSSSDKK...............KMPPRRRRRMK",
    "KDSWWWSSSSSSSSSDDK................KMPPRRRRMMK",
    ".KSSSSSSSSSAAASDK.................KPPPRRRRMMK",
    ".KSSSSSSSAAAAADDK................KMPPRRRRRMK.",
    ".KSSSSSAAAAADDDHHK...............KMPPRRRRMMK.",
    ".KDSSAAAAADDDOOHHK...............KPPPRRRRMMK.",
    "..KSSAAADDKHOIOOHK..............KMPPRRRRRMK..",
    "..KDDDDDKKKHOIOOHHK.............KPPPRRRRMMK..",
    "..KDDKKK...KHOIOHHK...........KKKPPRRRRRMMK..",
    "...KK......KHOIOOHK..........KDAADPRRRRMMK...",
    "...........KHOIOOHHK.........KDDDAAAARRMMK...",
    "............KHOIOHHK.........KDDDDDDDAAMMK...",
    "............KHOIOOHK..........KKDDDDDDDDDK...",
    "............KHOIOOHHK..........KMRDDDDDDDK...",
    ".............KHOIOHHK.........KCMMMMMDDDDK...",
    ".............KHOIOOHK.........KCMMMMMMMKK....",
    ".............KHOIOOHHK........KCMMMMMMMK.....",
    "..............KHOIOHHK.......KCDDDKKKKK......",
    "..............KHOIOHHK.......KCDDDK..........",
    "..............KHOIOOHHK......KCDDK...........",
    "...............KOOIOHHK.....KCDDDK...........",
    "...............KHOIOHHK.....KCDDDK...........",
    "...............KHOIOOHHK....KCDDK............",
    "................KOOIOHHK...KCDDDK............",
    "................KHOIOHHK...KCDDDK............",
    "................KHOOOOHHK..KCDDK.............",
    ".................KOOOOHHK.KCDDDK.............",
    ".................KHOOOHHK.KCDDDK.............",
    ".................KHOOOOHHKKDDDK..............",
    "..................KOOOOHHKKDDDK..............",
    "..................KHOOOHHK.KKK...............",
    "..................KHOOOHHK...................",
    "...................KHHHHHK...................",
    "...................KHHHHHK...................",
    "....................KKKKK...................."
  ] };

  const chest = { x: -1, y: 27, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK..",
    ".KKKbnnnnnnnnnnnnnnnnndddddddddddddddddddddddddddbKKK.",
    "KKKbccccccSSSSSccccccccccccccccccccccccSSSSScccccbbKKK",
    "KKaccccccSWWWCCSccccccccccccccccccccccSWWWCCScccccbaKK",
    "KKacccccBAAAAAASBcccccKDDDDDDDDKcccccBAAAAAASBccccbaKK",
    "KKaaaaaaBAAAAAASBaaaaKDBBBBBBBDDKaaaaBAAAAAASBaaaaaaKK",
    "KKaaaaaaBABBBBBSBaaaaKBSSSSSSSSDKaaaaBABBBBBSBaaaaaaKK",
    "KKacccccBABBBBBSBccccKDBBBBBBBDDKccccBABBBBBSBccccbaKK",
    "KKaccdddBABBBBBSBddddKKDDDDDDDDKKddddBABBBBBSBddccbaKK",
    "KKacccccBSAAAASSBcccccKKKKKKKKKKcccccBSAAAASSBccccbaKK",
    "KKaccccccBSSSSSBccccccccccccccccccccccBSSSSSBcccccbaKK",
    "KKacccbcccBBBBBccccccccccccccccccccccccBBBBBcccbccbaKK",
    "KKacccbccccccccccccccccccccccccccccccccccccccccbccbaKK",
    "KKacccbccccccccccccccccccccccccccccccccccccccccbccbaKK",
    "KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbaKK",
    "KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbccbaKK",
    "KKacccccccccccccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcccccccccccccccccccccccccccccccccccccccccccccbbaKK",
    "KKKabcccccccccccccccccccccccccccccccccccccccccccbbaKKK",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const open = Math.min(1, Math.max(0, (k - 5) / 9), Math.max(0, (55 - k) / 11));
    const rise = Math.min(1, Math.max(0, (k - 12) / 11), Math.max(0, (46 - k) / 9));
    paint(lid, 0, Math.round(7 * (1 - open)));
    if (rise > 0) {
      const shift = Math.round(27 * (1 - rise));
      tools.rows.forEach((row, j) => {
        const y = j + tools.y + shift;
        if (y < 32) for (let i = 0; i < row.length; i++) dot(tools.x + i, y, row[i]);
      });
    }
    paint(chest);
    if (k >= 23 && k < 32) shine(7 + 2 * (k - 23), 9 - Math.round((k - 23) * .7), 2);
    return canvas;
  };
})();
return toolbox_16bit;
},
function(){
const aimreticle_16bit = (() => {
  // 照準を合わせる　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    Q: "#0b5263", X: "#3bd7bf"
  };

  const corner = { x: -1, y: -1, rows: [
    "....KKKKKKKKKKKKK.",
    "...KSSSSSSSSSSSSDK",
    "..KSWWWWWCCCCCCSDK",
    ".KSCWWWWWCCCCCCSDK",
    "KSWWCCCCCCCCCCCSDK",
    "KSWWCCSSSSSSSSSSDK",
    "KSWWCCSDDDDDDDDDDK",
    "KSWWCCSDDDDDDDDDDK",
    "KSWWCCSDDKKKKKKKK.",
    "KSWWCCSDDK........",
    "KSCCCCSDDK........",
    "KSCCCCSDDK........",
    "KSCCCCSDDK........",
    "KSCCCCSDDK........",
    "KSSSSSSDDK........",
    "KSSSSSSDDK........",
    "KDDDDDDDDK........",
    ".KKKKKKKK........."
  ] };

  const cross = { x: 9, y: 9, rows: [
    "................K................",
    "...............KQK...............",
    "..............KXXXK..............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    "...KKKKKKKKKKKQWXXQKKKKKKKKKKK...",
    "..KQQQQQQQQQQQQWXXQQQQQQQQQQQQK..",
    ".KXWWWWWWWWWWWWWWWWWWWWWWWWWWWXK.",
    "KQXXXXXXXXXXXXXWXXXXXXXXXXXXXXXQK",
    ".KXXXXXXXXXXXXXWXXXXXXXXXXXXXXXK.",
    "..KQQQQQQQQQQQQWXXQQQQQQQQQQQQK..",
    "...KKKKKKKKKKKQWXXQKKKKKKKKKKK...",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    ".............KQWXXQK.............",
    "..............KXXXK..............",
    "...............KQK...............",
    "................K................"
  ] };

  const lock = { x: 11, y: 11, rows: [
    "............KKKKK............",
    ".........KKKRRRRRKKK.........",
    ".......KKRPPPPPPPPRRKK.......",
    "......KRRPPPPPPPPPRRRRK......",
    ".....KRRPPPRMMMMMRRRRRRK.....",
    "....KRRPPPMMMMJMMMMRRRRRK....",
    "...KRRPPPMMMKJYJKMMMMRRRRK...",
    "..KMRPPPMMKKJYYGJKKMMMRRRMK..",
    "..KRPPPMMKKJYYYGGJKKMMRRRRK..",
    ".KMRPPMMKKJYYYFFGGJKKMMRRRMK.",
    ".KMRRRMK.KJYYFFFGGGK.KMRRRMK.",
    ".KRRRMMKKJYYFFFGGGGJKKMMRRRK.",
    "KMRRRMKKJYYFFFYGGGGGJKKMRRRMK",
    "KMRRRMKJYYFFFYYGGGGGGJKMRRRMK",
    "KMRRRMJYYYFFYYYGGGGGGGJMRRRMK",
    "KMRRRMKJGGGGGGGGGGGGGJKMRRRMK",
    "KMMRRRKKJGGGGGGGGGGGJKKRRRMMK",
    ".KMRRRMKKJGGGGGGGGGJKKMRRRMK.",
    ".KMRRRRK.KJJGGGGGJJK.KRRRRMK.",
    ".KMMRRRMKKJJJGGGJJJKKMRRRMMK.",
    "..KMRRRRMKKJJJGJJJKKMRRRRMK..",
    "..KMMRRRRRKKJJJJJKKRRRRRMMK..",
    "...KMMRRRRRRKJJJKRRRRRRMMK...",
    "....KMMRRRRRRRJRRRRRRRMMK....",
    ".....KMMMRRRRRRRRRRRMMMK.....",
    "......KMMMMMRRRRRMMMMMK......",
    ".......KKMMMMMMMMMMMKK.......",
    ".........KKKMMMMMKKK.........",
    "............KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 25) % 48;
    const pinch = Math.round(4 * Math.max(0, Math.min(1, (k - 4) / 13, (46 - k) / 10)));
    paint(cross);
    for (let i = 0; i < 4; i++) {
      tilt(corner, 25, 25, Math.PI * i / 2, [1, -1, -1, 1][i] * pinch, [1, 1, -1, -1][i] * pinch);
    }
    if (k >= 16 && k < 37) {
      paint(lock);
      if (k < 24) shine(24, 23, k < 20 ? 3 : 1);
    }
    return canvas;
  };
})();
return aimreticle_16bit;
},
function(){
const wallet_16bit = (() => {
  // 電子財布　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const back = { x: -1, y: 12, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "...KKKHTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK..",
    ".KKKHJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHHKKK.",
    "KKKHJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHHKKK",
    "KKjJJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHJHjKK",
    "KKjJJHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHjKK",
    "KKjJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJHjKK",
    "KKjJJJJHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHJJHjKK",
    "KKjJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK",
    ".KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK.",
    "..KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK..",
    "...KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK...",
    "....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const credit = { x: 9, y: 2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK...",
    "..KbnnnnnnnnnnnndddddddddddddddddbK..",
    ".KbccccccccccccccccccccccccccccccbbK.",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KaccccJOOOOJccccccccccccGGGcRRRcccbaK",
    "KacccJYYOYYYJccccccccccGGGGGRRRRccbaK",
    "KacccOOOOOOOOcccccccccGGGGGGGRRRRcbaK",
    "KacccJOGOGOOJcccccccccGGGGGGGRRRRcbaK",
    "KacccJJOOOOJJcccccccccGGGGGGGRRRRcbaK",
    "KaccccJJOJJJcccccccccccGGGGGRRRRccbaK",
    "KaccccccccccccccccccccccGGGcRRRcccbaK",
    "KaccccccccccccccccccccccccccccccccbaK",
    "KabccccccccccccccccccccccccccccccbbaK",
    ".KabccccccccccccccccccccccccccccbbaK.",
    "..KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK..",
    "...KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wallet = { x: -1, y: 21, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "...KKKHTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOHKKK...",
    "..KKKHJJTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOJJHHKKK..",
    ".KKKHJTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOJJHHKKK.",
    "KKKHJTTTTTHHTTTTTTTTTTJJJJJJJJJJJJJJJJJJJJJOOOJJHHKKK",
    "KKjJJOTTTTHHTTTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJOOOJJHjKK",
    "KKjJJOTTTTHHTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJHjKK",
    "KKjJJOOJTTHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJHjKK",
    "KKjJJOOJTTHHJJJJJJJJJJJJJJJJJJJJJJJJGGGJJJJJJOOJJHjKK",
    "KKjJJOOJTTHHJJJJJJJJJJJJJJJJJJJJJJJYYYGGJJJJJOOJJHjKK",
    "KKjJJOOJTTHHJJJJJJJJJJJJJJJJJJJJJJYYYYYGGJJJJOOJJHjKK",
    "KKjJJOOJTTHHJJJJJJJJJJJJJJJJJJJJJHGYYYGGGHJJJOOJJHjKK",
    "KKjJJOOJTTHHHJJJJJJJJJJJJJJJJJJJJHGGGGGGGHJJJOOJJHjKK",
    "KKjJJOOJTTJHHJJJJJJJJJJJJJJJJJJJJHHGGGGGHHJJJOOJJHjKK",
    "KKjJJOOJTTJHHJJJJJJJJJJJJJJJJJJJJJHHGGGHHJJJJOOJJHjKK",
    "KKjJJOOJTTJHHJJJJJJJJJJJJJJJJJJJJJJHHHHHJJJJJOOJJHjKK",
    "KKjJJOOJTTJHHJJJJJJJJJJJJJJJJJJJJJJJHHHJJJJJJOOJJHjKK",
    "KKjJJOOJJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJHjKK",
    "KKjJJOOOJJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJHjKK",
    "KKjJJJOOOJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJJHjKK",
    "KKjHJJJOOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHjKK",
    "KKKjHJJJOOOOOOOOIIIIOOIIIIOOIIIIOOIIIIOOOOOOJJJHHjKKK",
    ".KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK.",
    "..KKKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKKK..",
    "...KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK...",
    "....KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const clasp = { x: 27, y: 27, rows: [
    "......KKKKKKKKKKKKKKK......",
    ".....KHHHHHHHHHHHHHHHK.....",
    "....KHTTOOOTTTTOOOOOOHK....",
    "...KHGGGGGGGOJJJJJJJJHHK...",
    "..KHJGYFFYYGOOJJJIIIIIHHK..",
    ".KHJGGYFFYYGGOJJJJJJJJJHHK.",
    "KjJJGGYYYYYGGOHJJJJJJJJJHjK",
    "KjJJGGGGGGGGGOHJJJJJJJJJHjK",
    "KjJJHGGGGGGGOOHJJJJJJJJJHjK",
    "KjHJJGGGGGGGOHJJJJJJJJJHHjK",
    ".KjHJHHHOOOHHHJJJJJJJJHHjK.",
    "..KjHJHHHHHHHJJJJJJJJHHjK..",
    "...KjHJJHHHJJJJJJJJJHHjK...",
    "....KjHHHHHHHHHHHHHHHjK....",
    ".....KjjjjjjjjjjjjjjjK.....",
    "......KKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 23) % 60;
    const out = Math.min(1, Math.max(0, (k - 9) / 13), Math.max(0, (45 - k) / 10));
    const lift = Math.min(1, k / 8, Math.max(0, (51 - k) / 7));
    paint(back);
    paint(credit, 0, Math.round(20 * (1 - out)));
    paint(wallet);
    tilt(clasp, 48, 35, lift * .72);
    if (k >= 51 && k < 56) shine(35, 32, 2, "F");
    return canvas;
  };
})();
return wallet_16bit;
}
]);
