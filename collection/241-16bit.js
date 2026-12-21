window.pixelBatch("241-16bit",[
function(){
const scientist_16bit = (() => {
  // 発明博士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", d: "#64ceff",
    n: "#bcf4ff", r: "#de4180", s: "#f39964", t: "#ffdab3"
  };

  const doc = { x: -3, y: -3, rows: [
    "...................KKK...................",
    "..................KKKKK..................",
    ".......KKK.......KKKSKKK......KKKK.......",
    "......KKKKKK.....KKSSSKKK...KKKKKKK......",
    "......KKSKKKKK..KKKSCSSKKKKKKKKSSKK......",
    "......KKSSSKKKKKKKSSCCSSKKKKKSSSSKK......",
    "......KKKSSSSKKKKSSCCCCSSKKSSSCCSKK......",
    ".......KKSCSSSSKKSSCCWCSSSSSCCCCSKKKKKKK.",
    ".......KKSCCCSSSSSSCCWCCSSCCCCCSKKKKKKKKK",
    ".......KKSSCCCCSSSSCWWWCCCCCCCCSKKKSSSSKK",
    "..KKKKKKKKSCWCCCCSCCtttttCCWWCSSSSSSSSSKK",
    ".KKKKKKKKKSSWWWCCtttttttttttWCSSSSCCSSKKK",
    ".KKSSSSSSSSSCWWtttttttttttttttbbbCCSSSKK.",
    ".KKKSCCCCSSSSWtbbbbbttttttttdddddbbSSKKK.",
    "..KKSSCWWWWCCbdddddbbbtttttnnnnnddbbSKK..",
    "..KKKSSCWWWWdnnnnndddbbtttdnnnnndddbbKK..",
    "...KKKSCCWWdnnnnnWWdddbattnnnnnWWddbbKK..",
    ".KKKKKSSCCCdnnnnWWWdddbbtddnnnWWWdddbKKK.",
    "KKKKKSSSCtddnnnWWWnddddbtddnnWWWddddbaKK.",
    "KKSSSSCCDDdddnWWWndddddbadddWWWdddddbaKK.",
    "KKKSCCCtDDdddWWWdddddddbaaddWWdddddbbaKK.",
    ".KKSSCHtDDaddWWdddddddbbaDdddddddddbbKKK.",
    ".KKKSSHttttdddddddddddbaPPPdddddddbbaSKK.",
    "..KKSSHHtttadddddddddbbPPPPPdddddbbaaSKK.",
    "..KKKSSHHttaabdddddbWWWPPPPPPCCCbaaaSKKK.",
    "...KKSSSHHHHaaabbbWWWWWWWPPCCCCCCCaSKKK..",
    "...KKKSSSHHHsaaaaWWWWWWWWWCCCCCCCCCKKK...",
    "....KKKSSSSsssttaaWWWWWWWHHCCCCCCCKKK....",
    ".....KKKKSSSssstttttWWWHHrrrHCCCsKKK.....",
    "......KKKKSSSssssttttttHrrrrrsssKKK......",
    "......KKKKBBCCssssssttttHrrrsssBKK.......",
    "......KKBCCWWWWWsssssssssssssCCCKKK......",
    "......KKBCCWWWWWWRRRsssssRRRRCCCBKK......",
    "......KKBCCWWWWWWRRRRRRRRRRRRCCCBKK......",
    ".....KKKBCWWWWWWWWRRRRRRRRRRRCCCCKK......",
    ".....KKBBCWWWWWWWCRRRRRRRRRRRCCCCKKK.....",
    ".....KKBCCWWWWWWCCRRRRaaRRRRRCCCCBKK.....",
    "....KKKBCCWWWRRWWCRRaaaaaaaRRCCCCBKK.....",
    "...KKKtttWWWWRRWWWWCaaaaaaCCCCCCCBKK.....",
    "..KKKtttttWWWRRWWWWWCaaaaaCCCCCCCBKKK....",
    ".KKKtttttttSSRRSSWWWCaaaaCCCCCCCCCBKK....",
    ".KKHtttttttHSSSSSWWCCCaaaCCCCCCCCCBKK....",
    ".KKHtttttttHWWWWWWWCCCaaaCCCCCCCCCBKK....",
    ".KKHHtttttHHWWWWWWWCCCCaCCSSSSSSCCBKKK...",
    ".KKKHHtttHHWWWWWWWCCCCCaCCSSSSSSCCBBKK...",
    "..KKKHHHHHWWWWWWWWCCCCBCCCCCCCCCCCBBKK...",
    "...KKKHHHWWWWWWWWCCCCBBCCCCCCCCCCCCBKK...",
    "...KKBBWWWWWWWWWWCCCBBBBCCCCCCCCCCCBKKK..",
    "...KKBBCCCCCCCCCCCCBBBKBBCCCCCCCCCCBBKK..",
    "...KKBBBBBBBCCCCCCBBBBKKBCCCCCCCCBBBBKK..",
    "...KKBBBBBBBBBBBBBBBBKKKBBCCCBBBBBBBBKK..",
    "...KKKKKKKKBBBBBBBBBKKKKKBBBBBBBBBDKKKK..",
    "....KKKKKKKDBBBBBDDKKK.KKKKDBBBBBDDKKK...",
    "........KKKKDBBBDDKKKK..KKKKDBBBDDKKKK...",
    ".........KKKKDDDDKKKK....KKKKDDDDKKKK....",
    "..........KKKKKKKKKK......KKKKKKKKKK.....",
    "...........KKKKKKKK........KKKKKKKK......",
    "............KKKKKK..........KKKKKK......."
  ] };

  const lamp = { x: 33, y: 8, rows: [
    "......KKKKKK.......",
    "....KKGGGGGOKK.....",
    "...KGGYYYYGGGOK....",
    "..KGYYYYYYYYGGOK...",
    ".KGGYFFFYYYYYGGOK..",
    ".KGYFFFFFYYYYYGOOK.",
    ".KGFFFFFFFYYYYGOOK.",
    "KGYFFFFFFFYYYYYGOK.",
    "KHYFFFFFFFYYYYYOOHK",
    "KHYYFFFFFYYYYYYOOHK",
    "KHGYYFOOOOOOOYGOOHK",
    ".KOYYYOYYYYYOYOOOK.",
    ".KHOYYOYYYYOYOOOHK.",
    ".KHHOYYOYYYOOOOHHK.",
    "..KHHOOOYYOOOOHHK..",
    "..KOHHHOOOOOHHHK...",
    "...KOHHHHHHHHHK....",
    "...KOOOOHHHOOOK....",
    "...KDSSSSSSSBDK....",
    "...KDtttssCCBDK....",
    "..KtttttttsSBDK....",
    ".KtttttttttsBDK....",
    ".KtttttttttsHDK....",
    ".KtttttttttsHK.....",
    ".KHtttttttsHHK.....",
    "..KHHtttssHHK......",
    "...KHHHHHHHK.......",
    "....KKHHHKK........",
    "......KKK.........."
  ] };

  const rays = { x: 30, y: 0, rows: [
    "...........HHH................",
    "..........HYOOH...............",
    "..........HYOOH...............",
    "..........HYOOH........HH.....",
    "..........HYOOH.......HGGH....",
    ".HH.......HYOOH......HGGGH....",
    "HYYH......HOOOH.....HGGGH.....",
    "HYYYHH....HOOOH....HGGGH......",
    ".HYYYYH....HHH....HGGGH.......",
    "..HYYYYH..........HGGH........",
    "...HHYYH...........HH.........",
    ".....HH.......................",
    "..............................",
    "..........................HHH.",
    ".......................HHHGGGH",
    "......................HGGGGGGH",
    "......................HGGGGHH.",
    ".......................HHHH...",
    "..............................",
    "..............................",
    "..............................",
    "..............................",
    ".....................HH.......",
    "....................HGGH......",
    "....................HGGGHH....",
    ".....................HGGGGH...",
    "......................HGGGGH..",
    ".......................HHGGH..",
    ".........................HH..."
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
    const t = frame % 48;
    const age = (t + 19) % 48;
    const h = Math.round(11 * Math.max(0, 1 - Math.min(1, Math.min(age - 3, 34 - age) / 9)));
    paint(doc);
    for (let r = 5; r >= 3; r -= 2) {
      for (let j = 0; j < 11; j++) {
        disk(28 + j, 33 + Math.round(j * (Math.min(11, h) - 2) / 10), r, r === 5 ? "D" : "C");
      }
    }
    paint(lamp, 0, Math.min(11, h));
    if (age > 12 && age < 33) {
      paint(rays);
      shine(40, 14, age % 6 < 3 ? 3 : 1);
    }
    return canvas;
  };
})();
return scientist_16bit;
},
function(){
const thornsnail_16bit = (() => {
  // とげ殻カタツムリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", f: "#49266a", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const foot = { x: -1, y: 23, rows: [
    "........................................KKKKKK..........",
    "......................................KKUUUUUNKKK.......",
    "....................................KKUUUUUUUUUNNK......",
    "...................................KUULLLLLUUUUUUNK.....",
    "..................................KULLLLLLLLLUUUUUNK....",
    "..................................KULLLLLLLLLUUUUUNNK...",
    ".................................KULLLLLLLLLLLUUUUUNNK..",
    ".................................KUULLLLLLLLLUUUUUUNNK..",
    ".................................KUULLLLLLLLLUUUUUUNNK..",
    "................................KVUUUULLLLLUUUUUUUUNNVK.",
    "..............................KKKVUUUUUUUUUUUUUUUUUNNVK.",
    "..........................KKKKVVVVNUUPPPPUUUUUUUUPPPPVK.",
    "......................KKKKVVVVVVVVNUUPPPPUUUUUUUUPPPPVK.",
    ".................KKKKKVVVVVVVVVUUUVNUUUUUUUUUUUUUNNNVVK.",
    ".............KKKKVVVVVVVVVVUUUUUUUVVNNUUUUUHHHHHNNNVVVK.",
    ".........KKKKVVVVVVVVVVUUUUUUUUUUUUVVNNNUUUUUNNNNNVVVVVK",
    ".......KKVVVVVVVVVVUUUUUUUUUUUUUUUUUVVNNNNNNNNNNNVVUVVVK",
    ".....KKVVVVVVVUUUUUUUUUUUUUUUUUUUUUUUVVVVNNNNNVVVVUUVVK.",
    "...KKVVVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVVVVVVVVUUVVK..",
    ".KKVVVUUUUUUUUUUUULLLLLLLLLLUUUUUUUUULLLLVVVVVLLLVVVK...",
    "KVVUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLVVVK....",
    ".KVVVULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUVVVVK.....",
    "..KKVVVVUUUVLLLLLLLLLLLLLLLLLLLLLLLLLLLVVVVVVVVVVK......",
    "....KVVVVVVVVVKKKVVVVVVVLLLLLLLLLVVVVVVVVVVVVVVVK.......",
    ".....KKVVVKKKK...KKKKVVVVVVVVVVVVVVVKKKKKKKKKKKK........",
    ".......KKK...........KKKKKKKKKKKKKKK...................."
  ] };

  const house = { x: -6, y: -1, rows: [
    ".....................KKK...........................",
    "....................KKKKK..........................",
    "....................KKJKKK.........................",
    "....................KKFJKK...........KKK...........",
    "...................KKKFJKKK.........KKKKK..........",
    "...................KKJFFJKK........KKKJKK..........",
    "...................KKJFFJKKK......KKKFJKK..........",
    "...................KKJFFJJKK....KKKKFFJKK..........",
    ".......KKKK........KKFFFJJKKKKKKKKKFFJKKK..........",
    "......KKKKKKKK....KKKFFFFJJKKKKKKJFFFJKK...........",
    "......KKJFKKKKKKKKKKJFFmmmmmmmKKJFFFFJKK...........",
    "......KKKJFJJKKKKKKKrrrrrrrrrmmmmFFFFJKK...........",
    ".......KKJFFJJJJJrrrrrrrrrrrrrrrmmmFJJKK...........",
    ".......KKKJFFFJrrrrrppppfffffrrrrrmmmKKK...........",
    "........KKJFFFrrrppppfuufrrrrrffrrrmmmKKK..........",
    "........KKKJFrrrpppfuuuurrrrrrrrrfrrmmmKKKKKKKKKKK.",
    ".........KKJrrrpppuuuuurrrrrrrrrrrfrrmrrKKKKKKKKKKK",
    ".........KKKrrpppuuuurrrrrrrrrrrrrrfrmrrmJJJFFFFJKK",
    ".........KKrrrppfuurrrrrrrrrrrrrrrrrfrrrmFFFFFFJKKK",
    "........KKKrrrpfffrrrrrrrrmmmmmrrrrrrrrrmmFFFJJKKK.",
    ".......KKKrrrrpffrrrrrrrmmmmmmmmmrrrrrrmmmfFJJKKK..",
    "...KKKKKKKrrrrfffrrrrrmmmmfffmmmmmmrrrrmmmmJJKKK...",
    ".KKKKKKKJJrrrrfffrrrrmmfffpppfffmmmmrrrmmmmJKKK....",
    "KKKKJJJJJJrrrrffrrrrrmffpppppppffmmmrrrmmmmKKK.....",
    "KKJFFFFFFfrrrfffrrrrmffpppppmmmpffmmrrrfmmmfKK.....",
    "KKKJJFFFFfrrrfffrrrrmffppppmmmmmffmmrrrfmmmfKK.....",
    ".KKKKJJFFfrrrfffrrrmmfppppmmmmmmmfmmrrrfmmmfKK.....",
    "..KKKKKJJfmrrfffrrrmffpppmmmmmmmmmfmmmrfmmmfKK.....",
    "....KKKKKfmrrffffrrmffpppmmmmmmmmmfmmmffmmmfKK.....",
    "......KKKKmmrrfffrrmfffppmmmmmmmmmfmmmfmmmmKKK.....",
    "........KKfmrrfffrrmmffpppmmmmmmmfmmmmfmmmfKK......",
    "........KKfmmrffffrrmfffpppmmmmmffmmmffmmmfKK......",
    "........KKffmmrffffrmfffffppmmmfffmmmfmmmffKK......",
    "........KKKfmmmfffffrmfffffffffffmmmffmmmfKKK......",
    ".........KKKfmmmfffffmmfffffffffmmmmfmmmfKKK.......",
    "..........KKffmmmfffffmmmmfffmmmmmmfmmmffKK........",
    "..........KKKffmmmffffffmmmmmmmmmffmmmffKKK........",
    "...........KKKffmmmfffffffmmmmmfffmmmffKKK.........",
    "............KKKfffmmmfffffffffffmmmfffKKK..........",
    ".............KKKffffmmmmfffffmmmmffffKKK...........",
    "..............KKKKfffffmmmmmmmfffffKKKK............",
    "...............KKKKKfffffffffffffKKKKK.............",
    ".................KKKKKKKfffffKKKKKKK...............",
    "...................KKKKKKKKKKKKKKK.................",
    ".......................KKKKKKK....................."
  ] };

  const pupil = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "..KKKNNNKK...",
    ".KUUUUFFFNK..",
    ".KULLFFKKKNK.",
    "KUULFFKKWWKK.",
    "KUUFFKKKWWKKK",
    "KUUFFKKKKKKKK",
    "KVUFFKKKKKKKK",
    ".KUUFFKKKKKK.",
    ".KVVVFFKKKVK.",
    "..KVVVFFFVK..",
    "...KKVVVKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const x = Math.round(1.5 * Math.sin(phase));
    bend(foot, (_, y) => x + 1.4 * Math.sin(phase * 2 - y / 4));
    tilt(house, 21, 33, 0.08 * Math.sin(phase * 2), -x, 0);
    for (const [i, u] of [38, 49].entries()) {
      const y = 18 + Math.round(4 * Math.cos(phase + i * 0.8));
      for (let j = y; j <= 29; j++) {
        span(u - 1 + x, j, 4, "V");
        span(u + x, j, 2, "U");
      }
      paint(pupil, u + x, y);
    }
    return canvas;
  };
})();
return thornsnail_16bit;
},
function(){
const alpaca_16bit = (() => {
  // もこもこアルパカ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", Q: "#0b5263", Z: "#10959a", d: "#64ceff",
    p: "#ff90b5", t: "#ffdab3", w: "#dec0a1"
  };

  const fluff = { x: 0, y: 0, rows: [
    "..............................KKK....KKK...........",
    "............................KKWWWKKKKWWWKK.........",
    "...........................KWWWWWWWWWWWWWWKKKK.....",
    "..........................KWWWWWWWWWWWWWWWWWWWKK...",
    ".........................KWWWWWWWWWWWWWWWWWWWWWWK..",
    ".........................KWWWWWWWWWWWWWWWWWWWWWWWK.",
    "........................KWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".......................KWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "......................KWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "......................KWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    ".....................KWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    ".....................KWWWWWWWWWWWWKKtWWWWWWWWKKWWK.",
    ".....................KWWWWWWWWWWWKWWKttttWWWKWWKK..",
    "......................KWWWWWWWWWWKWWKttttttWKWWKwK.",
    "......................KWWWWWWWWWtKHHKtIIIIItKHHKtK.",
    "......................KSWWWWWWWtttKIIIIIHHHIIIKttK.",
    "......................KSACWWWwPPPPIIIIIHHHHHIIIttK.",
    ".......................KSACCCwPPPPIIIIIIHHHIIIIIK..",
    ".......................KSSAACCwttIIIIIIIIIIIIIIIK..",
    "........................KSSAACwwtIIIIIIIIIIIIIIIK..",
    ".........................KSSAAAAwwIIIIIIIIIIIIIK...",
    ".....KKKKK................KSSAAAAwwIIIIIIIIIIIK....",
    "...KKAAAAAK....KKKKKK.....KWSSSSAAAAwwIIIIIKKK.....",
    "..KCWWWCCCAK.KKWWWWWCKK.KKQdddSSSSSSSSSSSCKK.......",
    ".KCWWWWWCCCAKWWWWWWWWWCKWWQdddddQSSSSSAACZZZK......",
    ".KWWWWWWWCCAWWWWWWWWWWWWWWQQQddddddQAAAWZZZZK......",
    "KCCWWWWWCCCWWWWWWWWWWWWWWWQQQQQddddddGGGZZZZK......",
    "KCCCWWWCCCWWWWWWWWWWWWWWWWWCQQQQQQddYYYGGZZK.......",
    "KCCCCCCWWWWWWWWWWWWWWWWWWWWACWWQQQQHYYYGGHK........",
    "KSCCCWWWWWWWWWWWWWWWWWWWWWWAACCWWQQHYYYGGHK........",
    ".KCWWWWWWAWWWWWWWWWWWWWWWWAWAACCCCCHHGGGHHAK.......",
    ".KSWWWWWWAWWWWWWWWAWWWWWWWAWWAAACCCCHHHHHCAK.......",
    ".KWWWWWWWAWWWWWWWWAWWWWWWWAWWWAAAAAAAHHHCCAK.......",
    ".KWWWWWWWAWWWWWWWWACWWWWWWWCWWWWWAAAWWWCCCK........",
    ".KWWWWWWWACWWWWWWWWACWWWWWWACWWWWWWWWWCCCAK........",
    "KAWWWWWWWWACWWWWWWWACCWWWWWAACCWWWWWCCCCAAK........",
    "KAWWWWWWWWAACWWWWWWWACCCWWWWAACCCCCCCCCAACK........",
    "KACWWWWWWWWACCCWWWWWAAACCCAWWAAACCCCCAAACCAK.......",
    ".KAWWWWWWWWAAACCCCCCCCAAACAWWWAAAAAAAAAWCCAK.......",
    ".KACCWWWWWWWAAAACCCCCAAAAAAWWWWWWAAAWWWWCCAK.......",
    ".KAACCCWWWWWCCAAAAAAAAACCCACWWWWWWWWWWWCCCK........",
    "..KAACCCCCCCCCCCAAAAAAAAAAAACWWWWWWWWWCCCAK........",
    "...KAAAACCCCCAAAAAAAAAAAAAAAACCWWWWWCCCCAAK........",
    "....KKAAAAAAAAASAAAAAAAAAAASAACCCCCCCCCAAK.........",
    "......KHAAAAASSSSSSSSSSSSSSSSAAACCCCCAAAHK.........",
    "......KHTTTTJHKKHTSSSSSSSKKKHTAAAAAAAAAJHK.........",
    "......KHTTTTJHKKHTTTJHKKK..KHTTTJAAATTTJHK.........",
    "......KHTTTTJHKKHTTTJHK....KHTTTJHKHTTTJHK.........",
    "......KHTTTTJHKKHHHHHHK....KHTTTJHKHHHHHHK.........",
    "......KHHHHHHHKKHHHHHHK....KHHHHHHKHHHHHHK.........",
    "......KHHHHHHHKKHHHHHHK....KHHHHHHKHHHHHHK.........",
    "......KHHHHHHHKKHHHHHHK....KHHHHHHKHHHHHHK.........",
    "......KHHHHHHHK.KKKKKK.....KHHHHHHKKKKKKK..........",
    ".......KKKKKKK..............KKKKKK................."
  ] };

  const ear = { x: 22, y: -4, rows: [
    "..KK........",
    ".KBBKKK.....",
    ".KBCBBBK....",
    ".KBCCCBBK...",
    ".KBCCCCBK...",
    "KBCCppCCBK..",
    "KBCCpppCBBK.",
    "KBCCCpppCBK.",
    ".KBCCCppCBBK",
    "..KBCCpppCBK",
    "...KBCCppCBK",
    "...KBCCCCBBK",
    "....KBCCCBBK",
    ".....KBCBBBK",
    "......KKBBBK",
    "........KKK."
  ] };

  const far = { x: 38, y: -4, rows: [
    "......KK...",
    "...KKKSSK..",
    "..KSSSCSSK.",
    "..KSSCCCSK.",
    "..KSCCppSSK",
    ".KSSCCppCSK",
    ".KSCCpppCSK",
    ".KSCCppCSK.",
    ".KSCpppCSK.",
    ".KCCppCCSK.",
    "KSCCppCSK..",
    "KSSSCCCSK..",
    "KSSSSSSK...",
    ".KKKSSSK...",
    "....KKK...."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const flick = [0.15,0.4,0.22,-0.1][t - 10] || 0;
    tilt(far, 42, 7, -flick);
    paint(fluff);
    tilt(ear, 30, 8, flick);
    const chewing = t % 8 < 4;
    span(39, 19, chewing ? 4 : 6, "H");
    if (chewing) span(40, 20, 3, "P");
    return canvas;
  };
})();
return alpaca_16bit;
},
function(){
const snowstaff_16bit = (() => {
  // 雪女の錫杖　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const rod = { x: -1, y: 3, rows: [
    "...........................K.........................",
    ".........................KKbK........................",
    "........................KabbK........................",
    ".......................KabcK.........................",
    "......................KacnK..........................",
    ".....................KacnnK..........................",
    "....................KacnnnK..........................",
    "....................KbnnnnK..........................",
    "...................KannnnK...........................",
    "...................KbnnnnK...........................",
    "..................KannnnnK...........................",
    "..................KannnnnK...........................",
    "..................KannnnnK...........................",
    "..................KnnnnnnnK..........................",
    ".................KannnnnnnK..........................",
    ".................KannnnnnnK..........................",
    ".................KannnnnnnK..........................",
    ".................KannOOnnnnK.........................",
    ".................KaanOOnnnnnK........................",
    "..................KanOOWnnnnK........................",
    "..................KanOOWnnnnnK.....................K.",
    "..................KabOOWWnnOOOKK..................KaK",
    "..................KaaOOWGGGGGGGOK...............KKaaK",
    "...................KaOOnGYYcccGOOKK...........KKbbaK.",
    "...................KaOOGGYWWWccGOnnKKK.....KKKbbbaaK.",
    "....................KOOGGaWWWccaOHnnnnKKKKKcbbbbOOK..",
    "....................KOOGGaWWWccaOHnnnnnncccbbbbaOOK..",
    ".....................KaHGaacccaaOHnnnncccbbbbbaaOOK..",
    ".....................KWaGGaaaaaOHnnccccbbbbbbaaaOOK..",
    "....................KWAAHHHaaaHHHcccbbbbbbbbaaaKOOK..",
    "...................KWAAAAHHHHHHHbbbbbbbbbbaaaaKKOOK..",
    "..................KWAAAABBBHHHaaabbbbbaaaaaaKK.KOOK..",
    ".................KWAAAABBBBKKaaaaaaaaaaaaaKK...KOOK..",
    "................KWAAAABBBBK..KKKKaaaaaKKKK......KK...",
    "..............KKWAAAABBBBK.......KKKKK...............",
    ".............KGGccAABBBBK............................",
    ".............KGGGcaBBBBK.............................",
    "............KccGGGaBBBK..............................",
    "...........KccccGGGBBK...............................",
    "..........KcccccaGGGK................................",
    "........KKcccccaaaGGK................................",
    ".......KYYccccaaaaKK.................................",
    ".......KYYYccaaaaK...................................",
    "......KWaYYYaaaaK....................................",
    "....KKWAaaYYYaaK.....................................",
    "...KdddAaaaYYYK......................................",
    "..KnnnddaaaaYYK......................................",
    ".KnnnnnddBBBKK.......................................",
    "KadnnndddaBK.........................................",
    "KadddddddaK..........................................",
    "KaadddddaaK..........................................",
    ".KaadddaaK...........................................",
    "..KaaaaaK............................................",
    "...KaaaK.............................................",
    "....KKK.............................................."
  ] };

  const bell = { x: -6, y: -5, rows: [
    ".....KKK.....",
    "....KGGGK....",
    "...KYYGGGK...",
    "..KGYYGGGGK..",
    ".KJGGGGGGGJK.",
    ".KJGGGGGGGJK.",
    ".KHHHHHHHHHK.",
    "KGGGGGGGGGGGK",
    "KGGGGGOGGGGGK",
    ".KKKKOOOKKKK.",
    ".....KOK.....",
    "......K......"
  ] };

  const snow = { x: 29, y: 2, rows: [
    "..........bb..........",
    ".........bnnb.........",
    ".......b.bWnbb........",
    ".....bbWbbWnbWbb......",
    "....bWbbWbWnWbbWb.....",
    ".bb.bWb.bWWWb.bWb..bb.",
    "bnWbbbWb.bWnb.bWbbbnnb",
    "bnnWWbWb.bWnbbWbbnWnnb",
    ".bnnnWWbbbWnbbWnWWnnb.",
    "..bbWWWWnbWnbnWWnnbb..",
    ".bWWbbnnWWWWWWnnWWWb..",
    "..bb..bbWWWWWnbbbbb...",
    ".bWbb.bbWWWWWnbbbbWb..",
    "..bWWbnWnnWnnWnnWWb...",
    "..bbnWWnnbWnbnWWnnbb..",
    ".bnWWnWbbbWnbbWnWWnnb.",
    "bnWnnbWb.bWnb.bWbnWnnb",
    "bnnbbWb.bWWWb.bWbbbnnb",
    ".bb.bWbbWbWnWbbWb..bb.",
    ".....bbWbbWnbWbb......",
    ".......b.bWnbb........",
    ".........bnnb.........",
    ".........bnnb.........",
    "..........bb.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const phase = t * Math.PI / 24;
    paint(rod);
    tilt(snow, 39, 13, phase);
    tilt(bell, 0, -6, 0.36 * Math.sin(phase * 2), 21, 32);
    tilt(bell, 0, -6, 0.36 * Math.sin(phase * 2 - 1), 47, 38);
    if (t % 24 < 5) shine(39, 13, 3 - Math.abs(t % 24 - 2));
    return canvas;
  };
})();
return snowstaff_16bit;
},
function(){
const takoyaki_16bit = (() => {
  // 舟盛りのたこ焼き　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", s: "#f39964"
  };

  const boat = { x: -1, y: 7, rows: [
    ".........................KKKK...........................",
    "......................KKKHHHHKKKK.......................",
    "....................KKHHHHHHHHHHHKKKKK..................",
    ".................KKKHHHHTTTTHHHHHHHHHHKKKKK.............",
    "..............KKKHHHHTTTIIIITTTTTTHHHHHHHHHKKKK.........",
    "...........KKKHHHHTTTIIIIIIIIIIIITTTTTTHHHHHHHHKKKKK....",
    "........KKKHHHHTTTIIIIIIIIIIIIIIIIIIIITTTTTTTHHHHHHHKKK.",
    "......KKHHHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTHHHHK",
    "...KKKHHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTHK",
    ".KKHHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK",
    "KHHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK",
    "KHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK",
    "KHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK.",
    "KHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK.",
    "KHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK.",
    "KHHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK.",
    "KHHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK.",
    ".KHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK.",
    ".KHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTHK.",
    ".KHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTHK.",
    ".KHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK..",
    ".KHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHK..",
    ".KHTTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTHK..",
    ".KHTTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTHK..",
    ".KHHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTHK...",
    "..KHHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTHK....",
    "...KHHTTTTIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTHK.....",
    "....KHHHTTTIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTHHK......",
    ".....KHHHTTIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTHHK.......",
    "......KHHHTTIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTHHK........",
    ".......KHHHTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHK.........",
    "........KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHK..........",
    "..........KHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHK...........",
    "...........KHHHTTTTTTTTTTTTTTTTTTTTTTTTTHHHK............",
    "............KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.............",
    ".............KHHHHHHHHHHHHHHHHHHHHHHHHHHHK..............",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const balls = { x: 1, y: 0, rows: [
    ".............................KKK....................",
    "......................KKKKKKKIIIK...................",
    "....................KKOjjFFIIIIIK...................",
    "...................KOIFFFIIIIIKK....................",
    "..............KKK.KIFFIIIIUUUHjjK...........KKK.....",
    ".......KKKKKKKIIIKHIIIJJHHUUUIIIjK...KKKKKKKIIIK....",
    ".....KKOjjFFIIIIIHHJJJJHHFFIIIIIjK.KKOjjFFIIIIIK....",
    "....KOIFFFIIIIIKKHHJJIFFFIIIIIHHjjKOIFFFIIIIIKK.....",
    "...KIFFIIIIUUUHjjHHIFFNNIIHHHHHHjjIFFIIIIUUUHjjK....",
    "..KHIIIJJHHUUUIIHjHIIINNHHHHHIIIjHIIIJJHHUUUIIIjK...",
    ".KHHJJJJHHFFIIIIHOjHHHHHHFFIIVVIHHJJJJHHFFIIIIIjK...",
    ".KHHJJIFFFIIIIIHHOjjjIFFFIIIIVVjHHJJIFFFIIIIIHHjjK..",
    ".KHHIFFNNIIHHHHHHOOIFFIIIIjjjjjjHHIFFNNIIHHHHHHjjK..",
    "KHjHIIINNHHHHHIIHJOIIIjjjjjjjjOHjHIIINNHHHHHIIIjjHK.",
    "KHOjHHHHHHFFIIVVIHJOOOOjjjjjOJIIIjHHHHHHFFIIVVIjJHK.",
    "KHOjjjIFFFIIIIVVjHHJOOOOjjFFIIIIIjjjIFFFIIIIVVjjJHK.",
    "KHOOIFFIIIIjjjjjjJHJJOIFFFIIIIIHOOIFFIIIIjjjjIIIJHK.",
    "KHJOIIIjjjjjjjjIIIHHIFFIIIIUUUHjjOIIIjOjjFFIIIIIJHK.",
    ".KHJOOOOOjjFFIIIIIHHIIIJJHHUUUIIIjOOOIFFFIIIIIJJHK..",
    ".KHHJOOIFFFIIIIIJHHHJJJJHHFFIIIIIjJIFFIIIIUUUHjjHK..",
    "..KHJIFFIIIIUUUHjjHHJJIFFFIIIIIHHjHIIIJJHHUUUIIIjK..",
    "..KHHIIIJJHHUUUIIIHHIFFNNIIHHHHHHHHJJJJHHFFIIIIIjK..",
    "..KHHJJJJHHFFIIIIHjHIIINNHHHHHIIIHHJJIFFFIIIIIHHjjK.",
    "..KHHJJIFFFIIIIIHHOjHHHHHHFFIIVVIHHIFFNNIIHHHHHHjjK.",
    "..KHHIFFNNIIHHHHHHOjjjIFFFIIIIVVHjHIIINNHHHHHIIIjjHK",
    ".KHjHIIINNHHHHHIIHOOIFFIIIIjjjjjHOjHHHHHHFFIIVVIjJHK",
    ".KHOjHHHHHHFFIIVVHJOIIIjjjjjjjjOHOjjjIFFFIIIIVVjjJHK",
    ".KHOjjjIFFFIIIIVVjHJOOOOjjjjjOJJHOOIFFIIIIjjjjjjJJHK",
    ".KHOOIFFIIIIjjjjjjHHJOOOOOOOOJJJHJOIIIjjjjjjjjOJJJHK",
    ".KHJOIIIjjjjjjjjOJJHJJJOOOOOJJJJJHJOOOOjjjjjOJJJJHK.",
    "..KHJOOOOjjjjjOJJJJHHHJJJJJJJJJHHHHJOOOOOOOOJJJJHHK.",
    "..KHHJOOOOOOOOJJJJHHHHHHJJJJJHHHHKHJJJOOOOOJJJJJHK..",
    "...KHJJJOOOOOJJJJJHKKKHHHHHHHHHKKKHHHJJJJJJJJJHHHK..",
    "...KHHHJJJJJJJJJHHHK..KKHHHHHKK...KHHHHJJJJJHHHHK...",
    "....KHHHHJJJJJHHHHK.....KKKKK......KKHHHHHHHHHKK....",
    ".....KKHHHHHHHHHKK...................KKHHHHHKK......",
    ".......KKHHHHHKK.......................KKKKK........",
    ".........KKKKK......................................"
  ] };

  const rim = { x: -1, y: 21, rows: [
    "......................................................K.",
    ".K...................................................KJK",
    "KJK.................................................KJJK",
    "KJJK...............................................KJOK.",
    ".KOJK.............................................KJOOK.",
    ".KOOJK...........................................KJOOJK.",
    ".KJOOJK.........................................KJOOOJK.",
    "..KOOOJK.......................................KJOOOJK..",
    "..KJOIIJK.....................................KJOOOOJK..",
    "..KJOIIIIKK..................................KJOOOTOJK..",
    "...KOOIIIIIKK............................KKKKJOOTTOJJK..",
    "...KJOOTIIIIIKKKKK.................KKKKKKJJJIIITTOOJK...",
    "...KJOOOTTIIIIIJJJKKKKK......KKKKKKJJJJJIIIIIIITOOJJK...",
    "....KOOOOTTTIIIIIIIIJJJKKKKKKJJJJJJJIIIIIIIIITTOOOJJK...",
    "....KJOOOOTTTTIIIIIIIIIIIIIIJJOOOIIIIIIIITTTTTOOOJJJK...",
    "....KJOOOOOTTTTTTTTIIIIIIIIIIIIIIIIIITTTTTTTTOOOOJJK....",
    ".....KJOOOOOOTTTTTTTTTTTTTTIIIIIITTTTTTTTTTTOOOOJJJK....",
    ".....KJOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJJK.....",
    "......KJOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJKK......",
    ".......KKJOOOOOOTTTTTTTTTTTTTTTTTTTTOOOOOOOJJJJK........",
    ".........KJOOOOOOTTTTTTTOOOOOOOOOOOOOOOOOOJJJJK.........",
    "..........KKJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJKK..........",
    "............KJJOOOOOOOOOOOOOJJJJJJJJJJJJJJJK............",
    ".............KKJJJJJJJJJJJJJJJJJJJJJJJJJJKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const flake = { x: 0, y: -3, rows: [
    "....sJ..",
    "..sssssJ",
    ".sssssJ.",
    "JJssJJ..",
    "..JJ...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const t = frame % 36;
    paint(boat);
    paint(balls);
    paint(rim);
    for (const [i, x, y] of [[0, 6, 10], [1, 24, 8], [2, 36, 10], [3, 12, 24], [4, 27, 22], [5, 39, 26]]) {
      const flutter = Math.sin(t * Math.PI / 6 + i * 1.8);
      tilt(flake, 2, 0, 0.49 * flutter, x, y - Math.round(2 * flutter));
    }
    return canvas;
  };
})();
return takoyaki_16bit;
},
function(){
const helicopter_16bit = (() => {
  // 救助ヘリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", n: "#bcf4ff"
  };

  const chopper = { x: -1, y: 3, rows: [
    "...............................KKKKK......................",
    "..............................KKKKKKK.....................",
    ".............................KKKBBBKKK....................",
    "............................KKKBSSBBKKK...................",
    ".KKKKKKKK...................KKDSSSSBDKK...................",
    "KKKKKKKKKK..................KKDSSSSBDKK...................",
    "KKOOOOOOKK..................KKDSSSSBDKKKK.................",
    "KKOGGGGOKKK...............KKKKDSSSSBDKKKKKKKK.............",
    "KKKGGGGOOKK............KKKKKKKDOOOOOOOOOKKKKKKKK..........",
    ".KKOGEEEOKKK..........KKKKKIIIIIGGGQQQQQOOOOKKKKK.........",
    ".KKOGEEEOOKK........KKKKOIIIIIIGGGGQQZZZZQQQQOOKKKK.......",
    ".KKOGEEEGOKKK......KKKKIIIIIIYYYYYYQQZZXXXZZZQOOKKKK......",
    ".KKKGEEEGOOKK.....KKKIIIIIIYYYYYYYYQQZZXXXXXnnQQOOKKK.....",
    "..KKOEEEGGOKKKK..KKKGIIIIYYYYYYYYYQQQZZXXXXnnnXZQOOKKK....",
    "..KKOGGGGGOOKKKKKKKGGIIYZZZZZZYYYYQQQZZXXXXnnXXnZQOOKKK...",
    "..KKKGGGGGGOOOKKKKGGGYYZWWWXXZZYYYQQQZZXXXnnnXnXXZQQOKK...",
    "...KKGGGGGGGGOOOOOGGGYQXWWWXXXZQYYQQQZZXXnnnXXnXXXZZQKKK..",
    "...KKOGGGGGGGGGGGGGGGGQXWWWXXXZQYYQQZZZXXnnXXnXXXXXZZOKK..",
    "...KKOGGGGGGGGGGGGGGGGQXWWWXXXZQYYQQZZZXnnnXnXXXXXXXZQKKK.",
    "...KKKOOGGGGGGGGJGGGGGQXXXXXXXZQYYQQZZZXnnXXnXXXXXXXZQJKK.",
    "....KKOOOOOOGGGGJGGGGGQXXXXXXXZQGGQQZZZXXXXnXXXXXXXZZZJKK.",
    "....KKKKOOOOOOOOJGGGGGQZXXXXXZZQGQQQZZZZZZZZZXXXXXXZZZJKK.",
    ".....KKKKKKOOOOOJOGGGGGQZZZZZZQGGQQQZZZZZZZZZZZZZZZZZZQKK.",
    ".......KKKKKKOOOJOGGGGGGQQQQQQGGGQQQQQQQQQQQQZZZZZZZZZQKK.",
    "..........KKKKKKOJRRRRRRRRRREEGGGQQQQQQQQQQQQQQQQQQQQQKKK.",
    "............KKKKKJRRRRRRRRRRRRRRRRRRRRRRRRRRREEQQQQQOJKKKK",
    "...............KKKEEEEEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "................KKEEEEEEEEEEEEEEEEEEEEEEEEEERRRRRRRRRREEKK",
    "................KKKJJOOOOGGEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKK",
    ".................KKKJJJDDDDDDDGGGGGGGGOOOOOOEEEEEEEEEEEEKK",
    "..................KKKJJDDDDDDDOOOOOOOOOOOOOOOOOJJJKKKKKKKK",
    "..................KKDDDJJJJOOOOOOOOOOOOOOOOOJJJJKKKKKKKKK.",
    "..................KKDDDDKJJJJJJOOOOOOOOOJJJJJJKKKKKKK.....",
    "..................KKDDDDDKKJJJJJJJJJJJJJJJJJDDKKKKKKKK....",
    ".................KKKKDDDDDKKKKKKJJJJJJJKKKDDDDKKKKSSKK....",
    "................KKKKKKDDDDDKKKKKKKKKKKKKKDDDDKKKSSSSKK....",
    "................KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSKKK....",
    "................KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSKKKK.....",
    "................KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const tailrotor = { x: -1, y: 10, rows: [
    ".KK........KK.",
    "KCDK......KADK",
    "KDCDK....KADDK",
    ".KDCDK..KADDK.",
    "..KDCDKKKADK..",
    "...KCOOOADDK..",
    "...KDGGGDDK...",
    "...KJGGGJK....",
    "....KGGGDK....",
    "...KADJDCDK...",
    "...KADKKDCDK..",
    "..KADDK.KCDK..",
    ".KADDK..KDCDK.",
    "KADDK....KDCDK",
    "KDDK......KDDK",
    ".KK........KK."
  ] };

  const hook = { x: 28, y: 41, rows: [
    "....KK.....",
    "..KKBBK....",
    ".KDDBBK....",
    ".KDDBBK....",
    "KDDKBBK.KK.",
    "KDDKBBKKDDK",
    "KDDSBBKKDDK",
    ".KDDSSKDDK.",
    ".KDDDDSDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const bob = Math.round(Math.sin(t * Math.PI / 12));
    const drop = Math.round(4 - 4 * Math.cos(t * Math.PI / 24));
    for (let y = 35; y < 44 + drop; y++) span(32, y + bob, 2, "D");
    paint(hook, 0, bob + drop);
    paint(chopper, 0, bob);
    tilt(tailrotor, 5, 17, t * Math.PI / 6, 0, bob);
    const half = [25, 17, 5, 17][t % 4];
    for (let j = -half; j <= half; j++) {
      span(32 + j, 3 + bob, 1, "K");
      span(32 + j, 4 + bob, 1, Math.abs(j) >= half - 3 ? "G" : "S");
      span(32 + j, 5 + bob, 1, "D");
    }
    disk(32, 4 + bob, 3, "D");
    disk(32, 4 + bob, 2, "A");
    return canvas;
  };
})();
return helicopter_16bit;
},
function(){
const coral_16bit = (() => {
  // サンゴと小魚　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", G: "#ffbf2f",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const kelp = { x: -1, y: 7, rows: [
    "........KKKKK.......................................",
    ".KKKK..KRRRRRK......................................",
    "KRRRRK.KRRRRRK......................................",
    "KRRRRK.KRPPRRK......................................",
    "KRRRRK.KRPPRRK......................................",
    "KRRRRK.KRPPRRK......................................",
    "KRRRRK.KRPPRRK......................................",
    "KRRRRKKKRPPRRK......................................",
    "KRRRRRRKRPPRRK......................................",
    "KRRRRRRRRPPRRK......................................",
    "KRRRRRRRRPPRRK......................................",
    ".KRRRRRRRPPRRK......................................",
    "..KKRRRRRPPRRK......................................",
    "....KKRRRPPRRK......................................",
    "......KKRPPRRK......................................",
    ".......KRPPRRRK.....................................",
    ".......KRPPRRRK.....................K...............",
    ".......KRRRRRRRK...................KVK..............",
    "......KKRRRRRRRK..................KVVK..............",
    ".....KVKKRRRRRRK..................KVVVK.............",
    ".....KVKKRRRRRRRK................KVVNVK.............",
    "....KVVVKKRRRRRRK...............KVVNNNVK............",
    "....KVUVKKRRRRRRRK.............KVVVNNNVK..........K.",
    "...KVVUVKKRRRRRRRK.............KVVNLLNNVK.......KKVK",
    "...KVUUVK.KRRRRRRK............KVVNNLLNNVK.....KKVVVK",
    "..KVVUUUVKKRRRRRRRK...........KVVNNLLNNNVK...KVVVVVK",
    "..KVUUUUVK.KRRRRRRK............KVVNLLLNNVK...KVVVVVK",
    ".KVVUUUUVVKKRRRRRRRK...........KVVNNLLNNVK..KVVVVNVK",
    ".KVVVUUUVVVKRRRRRRRK............KVVNLLNNVK..KVVNNNVK",
    "..KVVUUUUUVVVRRRRRRK............KVVNLLNNVK..KVVNNVVK",
    "...KVVUUUUUUVRRRRRRK.............KVVLLNVK..KVVNNNVVK",
    "...KVVVUUUUUUURRRRRK.............KVVNNNVK..KVVNNNVVK",
    "....KVVUUUUUUURRRRRK.............KVVNNNVK.KVVVNNVVVK",
    ".....KVVUUUUUUUVKKK.............KVVNNNNVK.KVVNNNVVK.",
    ".....KVVUUUUUUUVVK..............KVVNNNNVK.KVVNNNVVK.",
    ".....KVVVUUUUUUVVK..............KVNNNNNVKKVVVNNVVK..",
    ".....KVVVUUUUUUUVK..............KVNNNNNKKKVVNNNVVK..",
    ".....KVVVUUUUUUUVVK............KVNNNNNVKVVVNNNVVK...",
    "......KVVUUUUUUUVVK............KVNNNNNVVVNNNNVVK....",
    "......KVVUUUUUUUVVK............KNNNNNNVNNNNNNVVK....",
    "......KVVUUUUUUUVVK......KKKKKKVNNNNNNNNNNNNVVK.....",
    "......KVVVVVVVVVVVVKKKKKKVVVVVVVVVVVVNNNNNNVVVK.....",
    "......KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const reef = { x: 0, y: 3, rows: [
    ".......................K.........................",
    "......................KPK........................",
    ".....................KPPPKKK...K.................",
    "....................KPPPPPMMK.KPK................",
    "....................KPPPPRMMKKPPPK...............",
    "....................KPPPRRMMKPPPPPK..............",
    "...................KPPPRRRMMKKPPPRK..............",
    "...................KPPRRRRMMKKRPRRK..............",
    "...................KPPRRRRMMKKRRRRK..............",
    "...................KPPRRRRMMKKRRRRK..............",
    "...................KPPRRRMMMKKRPPRK..............",
    "...................KPPRRRMMMKPPPPRK..............",
    "..................KPPPRRRMMKPPPPRREK.............",
    ".........KKKK.....KPPRRRRMPPPPRRRREK.............",
    "........KRPRRK....KPPRRRRPPPPRRRRREK.............",
    "........KRPRRK....KPPRRRRPPRRRRRRREK.............",
    "........KRPRRK....KPPRRRRRRRRRREEEEK.............",
    "........KRPRRK...KRPPRRRRRRRRREEEEK..............",
    "........KRPRRK...KPPPRRRRRRREEEEKK...............",
    "........KRPRRK...KPPRRRRRREEEEEKK................",
    "........KRPRRK...KPPRREEEEEEERRRRK...............",
    "........KRPRRRKK.KPPRREEEEEKKRRRRKKKKK...........",
    "........KRRRRRRRKKPPRRRMMMK.KRRRRKRRRRK..........",
    "........KRRRRRRRRRPPRRRMMMK.KRRRRRRRRRK..........",
    "........KRRRRRRRRRRRRRRMMK..KRRRRRRRRRK..........",
    "........KRRRRRRRRRRRRRRMMK..KRRRRRRRKK...........",
    "........KEEEERRRRRRRRREEMK..KRRRRRKK.............",
    "........KEEEEEERRRRRRREEMK..KRRRRK...............",
    ".........KKEEEEEERRRRREEMK.KKRRRRKK..............",
    "...........KKEEEEEEEEEEEMKKRRRRRRMMK.............",
    ".............KKEEEEEEEEEKKRRRRRRRMMK.............",
    "...............KPEEEEEEERRRRRRRRRMMK.............",
    "...............KPPRRRMRRRRRRRRRRMMMK.............",
    "..............KRPPRRRRRRRRRRRRMMMMMK.............",
    "..............KRPPRRRRRRRRRRRMMMMMMK.............",
    "..............KRPPRRRRRRRRRMMMMMMMK..............",
    "..............KPPPRRRRRRRMMMMMMMKK...............",
    "..............KPPRRRRRRRMMMMMMMK.................",
    "..............KPPRRRRRMMMMMMMKK..................",
    ".............KRPPRMMMMMMMMMKKKK..................",
    "......KKKKKKKKRRRRMMSSSSSSSSSSSKKKK..............",
    "....KKBBBBBBBKRRSAAAAAAAAAAAAAAASSSKKKKKKKK......",
    "..KKSSSSSSSSSBBAACCCCCCCCCCCAAAAAASAAAAAAASKKK...",
    ".KSSAAAAAAASSSSBCCCCCCCCCCCCCAAAAACCCCCCCAAASSK..",
    ".KSAAAAAAAAASSSBBCCCCCCCCCCCAAAAACCCCCCCCCAAASSK.",
    "KSSSAAAAAAASSSSSBDAAAAAAAAAAAAAAAACCCCCCCAAAAASBK",
    "KDSSSSSSSSSSSSSBBDAAAAAAAAAAAAABAAAAAAAAAAAAASSBK",
    "KDSSSSSSSSSSSSSBDDAAAAAAAAAAAAABBAAAAAAAAAAASSBBK",
    ".KDDSSSSSSSSSBBDDBBBSSSSSSSSSSSBBBBAAAAAAASBBBBK.",
    "..KDDDBBBBBBBDDDMBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..",
    "...KDDDDDDDDDDDKKKKKKKBBBBBBBKKKKKKKKBBBBBKKK....",
    "....KKKDDDDDKKK.......KKKKKKK........KKKKK.......",
    ".......KKKKK....................................."
  ] };

  const fish = { x: -1, y: -1, rows: [
    "...............K.........",
    ".K............KaK........",
    "KaKK........KKaaaK.......",
    "KaaaK....KKKbbbbbaKK.....",
    ".KGaaK..KcdddddcccbbK....",
    ".KGGGaKKcddGGdddcccbbK...",
    ".KaGGGacdddGGddddcKWbbK..",
    ".KaGGGGccddGGdddcKWWWbK..",
    "..KaGGccccdGGddcKKKWKbaK.",
    "..KaGGaccccGGccccKKKbbaK.",
    "..KaGGaccccGGcccccKnnnaK.",
    ".KaGGGGacccGGnnnnnnnnaaaK",
    ".KaGGGGaannGGnnnnnnnnaaK.",
    ".KGGGaKKaanGGnnnnnnnaKK..",
    ".KGaaK..KKaannnnnnnKK....",
    "KaaaK.....KKaannnKK......",
    "KaKK........KKKKK........",
    ".K......................."
  ] };

  const bubble = { x: -2, y: -2, rows: [
    ".nnd.",
    "dd.dd",
    "d...d",
    "dd.dd",
    ".ddd."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    paint(kelp);
    const x = Math.round(20 + 14 * Math.cos(phase));
    paint(fish, x, 9 + Math.round(3 * Math.sin(phase * 2)));
    paint(reef);
    for (const n of [0, 14]) {
      const age = (t + n) % 28;
      paint(bubble, 49 + Math.round(2 * Math.sin(age / 4)), 17 - Math.floor(age * 0.72));
    }
    return canvas;
  };
})();
return coral_16bit;
},
function(){
const handbellows_16bit = (() => {
  // 炉のふいご　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff"
  };

  const nozzle = { x: 29, y: 17, rows: [
    ".KKK.................",
    "KHHHKKKKKK....KKKKK..",
    "KHOOOHHHHHKKKKHOOOHK.",
    "KHGGGGGOOOHHHHYYYYYHK",
    "KHGGGGGGGGGGGHGGGGDDK",
    "KHOOOOGGGGGGGHGGGGDDK",
    "KHOOOOOOOOOOOHGGGGDDK",
    "KHOOOOOOOOOOOHGGGGDDK",
    "KHOOOOOOOOOOOHGGGGDDK",
    "KHOOOOOOOOOOOHGGGGDDK",
    "KHOOOOOOOOOOOHOGGODDK",
    "KHOOOOOHHHHHHHHOOOHHK",
    "KHHHHHHHHHHKKKHHHHHK.",
    "KHHHHKKKKKK...KKKKK..",
    ".KKKK................"
  ] };

  const folds = { x: 5, y: 7, rows: [
    ".....KK........................",
    "....KMMKK......................",
    "...KMMEEMKK....................",
    "..KMMEEEEEMKKK.................",
    ".KMMEEEEEEEEMMKK...............",
    "KMMEEEEEEEEEEEMMKKK............",
    ".KMMRRREEEEEEEEEMMMKK..........",
    ".KMMRRRRRRREEEEEEEEMMKK........",
    "..KMMERRRRRRRREEEEEEEMMKKK.....",
    "..KMMMMMEERRRRRRRREEEEEMMMKK...",
    "..KMMMMMMMMMERRRRRRREEEEEMMMKK.",
    ".KMMEEEMMMMMMMMMERRREEEEEEEMMMK",
    ".KMMEEEEEEEMMMMMMMMMMEEEEEEMMMK",
    "KMMEPPPPEEEEEEEMMMMMMMMMMEEMMMK",
    ".KMMPPPPPPPPPPEEEEEEMMMMMMMMMMK",
    ".KMMEEEPPPPPPPPPPPEEEEEEMMMMMMK",
    "..KMMEEEEEEEEPPPPPEEEEEEEEEEMMK",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KMMEEEEEEEEEEEEEEEEEEEEEEEEMMK",
    ".KMMEEEEEEERRRRRRREEEEEEMMMMEMK",
    "KMMERRRRRRRRRRRRRRMMMMMMMMMMEMK",
    ".KMMRRRRRRRREMMMMMMMMMMMMEEEEMK",
    ".KMMEEEMMMMMMMMMMMMEEEEEEEEEEMK",
    "..KMMMMMMMMMMMEEEEEEEEEEEEEMMMK",
    "..KMMMMMEEEEEEEEEEEEEEEEEMMMKK.",
    ".KMMEEEEEEEEEEEEEEEEEEMMMMKK...",
    ".KMMEEEEEEEEEEEEEEEEMMMKKK.....",
    "KMMEEEEEEEEEEEEEEEMMKKK........",
    "KMMEEEEEEEEEEEEMMMKK...........",
    ".KMMEEEEEEEEEMMKKK.............",
    "..KMMEEEEEMMKKK................",
    "...KMMEEMMKK...................",
    "....KMMKKK.....................",
    ".....KK........................"
  ] };

  const top = { x: -1, y: 2, rows: [
    ".KKKKKK................................",
    "KOOIIHHKK..............................",
    "KOOOOIIHHKKK...........................",
    "KOOOOOOIIIHHKKK........................",
    "KHHOOOOOOOIIIHHKK......................",
    "KHHHHOOOOOOOOIGGGKKK...................",
    ".KKHHHHHOOOOOGGGGGHHKKK................",
    "...KKHHHHHHOHGGGGGHIIHHKK..............",
    ".....KKKHHHHHGGGGGHOOIIHHKKK...........",
    "........KKKHHHGGGHHOOOOIIIHHKKK........",
    "...........KKHHHHHHOOOOOOOIIIHHKK......",
    ".............KHHHHHHHOOOOOOOOIIHHKKK...",
    "..............KKKKKHHHHHOOOOOOOIIOHHKK.",
    "...................KKHHHHHHOOOOOOOOOHHK",
    ".....................KKKHHHHHOOOOOOOHHK",
    "........................KKKHHHHHOOOOHHK",
    "...........................KKHHHHHHHHHK",
    ".............................KKKHHHHHHK",
    "................................KKKKKK."
  ] };

  const base = { x: -1, y: 28, rows: [
    "................................KKKKKK.",
    "..............................KKTTOOHHK",
    "...........................KKKTTOOOOHHK",
    "........................KKKTTTOOOOOOHHK",
    "......................KKTTTOOOOOOOHHHHK",
    "...................KKKTTOOOOOOOOHHHHHHK",
    "..............KKKKKTTTOOOOOOOHHHHHHHKK.",
    ".............KGGGTTOOOOOOOHHHHHHHHKK...",
    "...........KKGGGGGOOOOOOHHHHHHHKKK.....",
    "........KKKTHGGGGGHOOHHHHHHHKKK........",
    "......KKTTTOHGGGGGHHHHHHHHKK...........",
    "...KKKTTOOOOHHGGGHHHHHHKKK.............",
    ".KKTTTOOOOOOOHHHHHHHKKK................",
    "KTTOOOOOOOHHHHHHHHKK...................",
    "KOOOOOOOHHHHHHHKKK.....................",
    "KOOOOHHHHHHHKKK........................",
    "KHHHHHHHHHKK...........................",
    "KHHHHHHKKK.............................",
    ".KKKKKK................................"
  ] };

  const hinge = { x: 27, y: 18, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYYSSSGOOK.",
    "KGGYSSSSSGOK.",
    "KGGDSSSSSDOHK",
    "KGGDSSSSSDOHK",
    "KHGDDSSSDDOHK",
    ".KGGDDDDDOHK.",
    ".KHHHDDDHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const wind = { x: 49, y: 19, rows: [
    ".......bb.",
    ".....bbndb",
    "...bbnnddb",
    ".bbnndddb.",
    "bdndddbb..",
    "bdddbb....",
    ".bbb......",
    "bndbb.....",
    "bdnndbb...",
    ".bddnndbb.",
    "..bbddnndb",
    "....bbdddb",
    "......bbb."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const t = frame % 36;
    const age = (t + 6) % 36;
    const press = (1 - Math.cos(age * Math.PI / 9)) / 2;
    const h = Math.round(folds.rows.length - 15 * press);
    for (let j = 0; j < h; j++) {
      const row = folds.rows[Math.floor(j * folds.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(folds.x + i, 24 + j - Math.floor(h / 2), row[i]);
    }
    paint(nozzle);
    tilt(top, 33, 20, -0.27 * press);
    tilt(base, 33, 28, 0.27 * press);
    paint(hinge);
    if (age % 18 > 3 && age % 18 <= 12) paint(wind, Math.floor((age % 18 - 4) / 4));
    return canvas;
  };
})();
return handbellows_16bit;
},
function(){
const questscroll_16bit = (() => {
  // 依頼の巻き紙　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const paper = { x: 4, y: 4, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHIIIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFTTTFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFTTTFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFTTTFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFTTTFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFTTTFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFTTIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFTTIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFTTIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFTTIIITJHKK",
    "KKHTTIFIIIFFFFFFFFFFFFFFFFFFFFFFTTIIITJHKK",
    "KKHTTIFIIIFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFIIIFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFIIIFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFIIIFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHTTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITJHKK",
    "KKHJTIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIJJHKK",
    "KKHHJIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIJHHKK",
    "KKKHHIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIHHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const roller = { x: -1, y: -2, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKKK...",
    "..KHHHHOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHHHHK..",
    ".KHTTTOGIIIYYYYYYYYYYYYYYYYYYYYYYIIIIIIIIIIIOOTTTHK.",
    "KjJJJHGGIIIYYYYYYYYYYYYYYYYYYYYYYIIIIIIIIIIIGOHJJHjK",
    "KjJJJHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHJJHjK",
    "KjJJJHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHJJHjK",
    "KjJJJHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHJJHjK",
    "KjHJJHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHJHHjK",
    ".KjHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjK.",
    "..KjjjjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjjjK..",
    "...KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK...",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const print = { x: 10, y: 12, rows: [
    "..........KKK................",
    ".........KGGGK....KKK........",
    "........KYYYGGK..KGGGK.......",
    "........KYYYGGK.KYYYGGK......",
    "...KKK.KHYYYGGHKKYYYGGK......",
    "..KGGGKKHGGGGGHKHYYYGGHK.....",
    ".KYYYGGKHGGGGGHKHGGGGGHK.....",
    ".KYYYGGKKHGGGHKKHGGGGGHKKK...",
    "KHYYYGGHKHHHHHK.KHGGGHKGGGK..",
    "KHGGGGGHKKHHHK..KHHHHHYYYGGK.",
    "KHGGGGGHK.KKKKK..KHHHKYYYGGK.",
    ".KHGGGHKKKOOOOOKKKKKKHYYYGGHK",
    ".KHHHHHGYYYYYGGGOOK.KHGGGGGHK",
    "..KHHHGYYYYYYYGGGOOKKHGGGGGHK",
    "...KKGYYYYYYYYYGGGOOKKHGGGHK.",
    "....KGGYYYYYYYGGGGOOKKHHHHHK.",
    "...KGGGGYYYYYGGGGGGOHKKHHHK..",
    "...KHGGGGGGGGGGGGGOOHK.KKK...",
    "...KHGGGGGGGGGGGGGOOHK.......",
    "....KHGGGGGGGGGGGOOHK........",
    "....KHHGGGGGGGGGOOHHK........",
    ".....KHHHHOOOOOHHHHK.........",
    "......KKHHHHHHHHHKK..........",
    "........KKHHHHHKK............",
    "..........KKKKK.............."
  ] };

  const seal = { x: 29, y: 29, rows: [
    "......KKKKKK.......",
    "....KKRRRRREKK.....",
    "...KRRPPPRRRREK....",
    "..KRPPPPPPPRRREK...",
    ".KRRPPPPMMMRRRREK..",
    ".KRPPPMMPPPMMRREEK.",
    ".KRRPMPPPGPRRMREEK.",
    "KRRRPMPPGGGRRMRREK.",
    "KMRRMRPGGGGGRRMEEMK",
    "KMRRMRGGGGGGGRMEEMK",
    "KMRRMRRGGGGGRRMEEMK",
    ".KERRMRRGGGRRMEEEK.",
    ".KMERMRRRGRRRMEEMK.",
    ".KMMEEMMRRRMMEEMMK.",
    "..KMMEEEMMMEEEMMK..",
    "...KMMMEEEEEMMMK...",
    "....KMMMMMMMMMMK...",
    ".....KKMMMMRRRMK...",
    "......KMMRRRRMMK...",
    "......KMMRRMMMMMK..",
    "......KMMMMMMMMMK..",
    "......KMMMMKMMMMK..",
    ".......KMMMKKKMMMK.",
    ".......KMMK...KKMK.",
    ".......KMK......K..",
    "........K.........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const age = (t + 29) % 56;
    const drop = Math.round(34 * Math.min(1, Math.max(0, Math.min(age - 3, 52 - age) / 10)));
    paint(roller);
    paper.rows.slice(0, drop + 3).forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(paper.x + i, 8 + j, row[i]);
    });
    if (drop >= 33) {
      const y = [0, -2, -3, -3, -2, 0, 1][age - 13] || 0;
      paint(print, 0, y);
    }
    paint(roller, 0, 9 + drop);
    if (age >= 20 && age <= 40) paint(seal, 0, -Math.max(0, 24 - age) * 2);
    return canvas;
  };
})();
return questscroll_16bit;
},
function(){
const share_16bit = (() => {
  // 共有する　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const paths = { x: 8, y: 5, rows: [
    ".............................KKKKKKK.",
    "...........................KKbccbbaaK",
    "..........................KbccccbbaaK",
    "........................KKbccccbbbaaK",
    ".......................KbccccbbbbbaaK",
    ".....................KKbccccbbbbbbaaK",
    "...................KKbccccbbbbbbbaaaK",
    "..................KbcccccbbbbbbaaaaaK",
    "................KKbccccbbbbbbbaaaaaK.",
    "...............KbccccbbbbbbbaaaaaKK..",
    ".............KKbccccbbbbbbbaaaaaK....",
    "............KbccccbbbbbbbaaaaaKK.....",
    "..........KKbccccbbbbbbaaaaaaK.......",
    ".........KbccccbbbbbbbaaaaaKK........",
    ".......KKbccccbbbbbbaaaaaKK..........",
    ".....KKbccccbbbbbbbaaaaaK............",
    "....KbcccccbbbbbbaaaaaKK.............",
    "..KKbccccbbbbbbbaaaaaK...............",
    ".KbccccbbbbbbbaaaaaKK................",
    "KbccbbaabbbbbaaaaaK..................",
    "KbccccbbaabaaaaaKK...................",
    "KbbccccbbaaaaaaK.....................",
    "KbbbbccccbbaaKK......................",
    "KbbbbbccccbbaaKK.....................",
    "KabbbbbbccccbbaaKK...................",
    "KaaabbbbbcccccbbaaK..................",
    ".KaaabbbbbbccccbbaaKK................",
    "..KKaaabbbbbbccccbbaaK...............",
    "....KaaabbbbbbccccbbaaKK.............",
    ".....KKaaabbbbbbccccbbaaK............",
    ".......KaaaabbbbbccccbbaaKK..........",
    "........KKaaabbbbbbccccbbaaK.........",
    "..........KKaaabbbbbccccbbaaKK.......",
    "............KaaabbbbbbccccbbaaKK.....",
    ".............KKaaabbbbbcccccbbaaK....",
    "...............KaaabbbbbbccccbbaaKK..",
    "................KKaaabbbbbbccccbbaaK.",
    "..................KaaabbbbbbccccbbaaK",
    "...................KKaaabbbbbbccbbaaK",
    ".....................KaaaabbbbbbbbaaK",
    "......................KKaaabbbbbbbaaK",
    "........................KKaaabbbbbaaK",
    "..........................KaaaaaaaaaK",
    "...........................KKaaaaaaaK",
    ".............................KKKKKKK."
  ] };

  const node = { x: -1, y: 16, rows: [
    ".......KKKKKKKK........",
    ".....KKKKKKKKKKKK......",
    "....KKKKcccccbKKKKK....",
    "...KKKcccccccccbKKKK...",
    "..KKKccdnnndccccbbKKK..",
    ".KKKccnnnnnnnccccbaKK..",
    ".KKccnnWWWWnnnccccbKKK.",
    ".KKccnnWWWWnnnccccbbKK.",
    "KKKccnnnnnnnnnccccbbKKK",
    "KKacccnnnnnnncccccbbaKK",
    "KKaccccdnnndccccccbbaKK",
    "KKacccccccccccccccbbaKK",
    "KKacccccccccccccccbbaKK",
    "KKabcccccccccccccbbbaKK",
    "KKKabcccccccccccXXbaKKK",
    ".KKaabcccccccccXXXaaKK.",
    ".KKKabbbcccccbXXXbaKKK.",
    "..KKaaabbbbbbXXXaaaKK..",
    "..KKKaaaabbbbXXaaaKKK..",
    "...KKKKaaaaaaaaaKKKK...",
    "....KKKKKaaaaaKKKKK....",
    "......KKKKKKKKKKK......",
    "........KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 36;
    paint(paths);
    for (const [x, y] of [[0, 0], [30, -18], [30, 18]]) paint(node, x, y);
    if (t < 15) {
      for (const dir of [-1, 1]) {
        const x = 10 + Math.round(30 * t / 14);
        const y = 27 + dir * Math.round(18 * t / 14);
        disk(x, y, 3, "d");
        disk(x, y, 2, "W");
      }
    } else if (t < 23) {
      const r = 5 - Math.abs(t - 19);
      shine(40, 9, r);
      shine(40, 45, r);
    }
    return canvas;
  };
})();
return share_16bit;
}
]);
