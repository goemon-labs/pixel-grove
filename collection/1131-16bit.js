window.pixelBatch("1131-16bit",[
function(){
const spinach_16bit = (() => {
  // ほうれん草　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", M: "#972648", R: "#df5366", P: "#ffadb1",
    V: "#0f3f33", N: "#136539", U: "#2b9d36", L: "#87d344"
  };

  const base = { x: 15, y: 32, rows: [
    ".K......KKKK..",
    "KNK.KKKKNUUUK.",
    ".KNKUULUNUUUK.",
    "KUNUULLUNUUUK.",
    "KUUNLLLNUUULK.",
    ".KUNLLLNUULKK.",
    ".KULNLLNUULMMK",
    ".KULNLUNULUMMK",
    ".KULLNNUULUMK.",
    ".KMLLNNULUMMK.",
    ".KMLLLNUUUMMK.",
    ".KMULLUUUUMMK.",
    ".KMRPRRRRMMK..",
    "..KMRPRRRMMK..",
    "..KMRPRRRMMK..",
    "..KMRPRRMMK...",
    "..KMRRRRMMK...",
    "..KMRRRRMK....",
    "...KMMMMK.....",
    "....KKMK......",
    "......K......."
  ] };

  const east = { x: 18, y: 4, rows: [
    ".....................KKKKKK........",
    ".................KKKKKKKKKKK.......",
    "................KKKKKKNNNNKKKK.....",
    "...............KKKNNNNNUUUNKKKK....",
    ".............KKKKNNNUUUUUUUNNKKK...",
    "............KKKKNNUUULLLUUUUNNKKK..",
    "...........KKKNNNUULLLLLLLLUUNNKK..",
    "..........KKKNNUULLLLLLLLLUUUUNKK..",
    "..........KKNNUUULLLLLLLUVUUUUNKKK.",
    "..........KKNNUULLLLLLLUVVUUUUNNKK.",
    "..........KKNNUULLNLLLUVVUUUUUNNKK.",
    "..........KKNUUULLNLUUVVVUUUUUUNKK.",
    "..........KKNUULLLNUUVVVUUUUUUUNKKK",
    "..........KKNUULUUNUUVVUUUUUUUUNNKK",
    "..........KKNUUUUUNUVVUUUNNNUUUNNKK",
    "..........KKNUUUUUUVVNNNNNNNUUNNNKK",
    "..........KKNUUUUUNNNNNNNNUUUNNNKKK",
    "..........KKUUUUULNNNNUUUUUUNNNNKK.",
    ".........KKKUUULLLVUUUUUUUUNNNNKKK.",
    ".........KKNUUULLVVUUUUUUUNNNNKKK..",
    "........KKKNNULLLVUUUUUUNNNNNKKK...",
    "........KKNNNLLLVUUUUUNNNNNKKKK....",
    ".......KKKNNNLLVNUUUNNNNNNKKKK.....",
    ".......KKNNNLLLVNNNNNNNNKKKK.......",
    "......KKKNNLLLVKKNNNNNKKKKK........",
    "......KKNNNLLVKKKKKKKKKKK..........",
    ".....KKKNNLLLKKKKKKKKKK............",
    "....KKKNNLLLVKK....................",
    "....KKNNNLLVKKK....................",
    "...KKKNNLLLKKK.....................",
    "...KKNNLLLNKK......................",
    "..KKKNNLLVKKK......................",
    "..KKNNLLLNKK.......................",
    ".KKKNLLLNKKK.......................",
    ".KKNNLLNNKK........................",
    "KKKNLLLNKKK........................",
    "KKNNLLNNKK.........................",
    "KKKKNNNKKK.........................",
    ".KKKKKKKK..........................",
    "...KKKKK..........................."
  ] };

  const west = { x: -2, y: 3, rows: [
    "..........KKKKK...........",
    "......KKKKKKKKKK..........",
    ".....KKKKKKVVVKKK.........",
    "....KKKVVVVVVVVKKK........",
    "...KKKVVNNUNNNNVKKKK......",
    "..KKKVVNNUUUUNNNNKKKKK....",
    ".KKKVVVNUULUUUUNNNVKKKK...",
    "KKKVVVNULLLLUUUNNNNNVKK...",
    "KKVVVNULLLLLLUUNNNNNNKKK..",
    "KKVVVNULLVVLUUUNNNNNNVKK..",
    "KKVVNULLLVVUUUUUNNNNNVKKK.",
    "KKKVNULLLVVVUUUUUUNNNVVKK.",
    ".KKVNULLUUVLUUUUUUUUNNVKK.",
    ".KKVULLUUUVLVUUUVUUUNNVKKK",
    "KKKVULUUUUUVLUUVUUUUNNVVKK",
    "KKVVUUUUUUUVLUUVUUUUUNVVKK",
    "KKVNNUUUUUUVVLVUUUUUUNVVKK",
    "KKVNNUUUUUUUVLUUUUUUUVVKKK",
    "KKVNNUUUVVUUVVLUUUUUNVVKK.",
    "KKVNNNUUVVVVUVLUUUUNVVKKK.",
    "KKKNNNUUUVVVVVLVUUNNVVKK..",
    ".KKVNNNNUUUVVVVLUNNVVKKK..",
    ".KKVNNNNNNUUUVVLNNNVVKK...",
    ".KKVVNNNNNNNNUVVLNVVKKK...",
    ".KKKVVNNNNNNNNNVLUVVKK....",
    "..KKKVNNNNNNNNNVULVKKK....",
    "...KKKVNNNNNNNNVULUKKK....",
    "....KKKVVNNNNNVVVUUVKK....",
    ".....KKKVVVNNVVVVUUUKKK...",
    "......KKKKKVVVVVVVUUVKK...",
    ".......KKKKKKKVVVVUUUKKK..",
    "..........KKKKVVVVVUUVKK..",
    "............KKKVVVVUUVKKK.",
    ".............KKKVVVUUUVKK.",
    "..............KKVVVVUUVKKK",
    "..............KKKVVVUUUVKK",
    "...............KKVVVVUUVKK",
    "...............KKKVVVUUKKK",
    "................KKKKKKKKK.",
    ".................KKKKKKK.."
  ] };

  const north = { x: 12, y: -2, rows: [
    ".............KKKKKK.........",
    "............KKKKKKKKKKK.....",
    "...........KKKVVVVKKKKKK....",
    "..........KKKVVVNNNVVVKKK...",
    ".....KKKKKKKVVVNUUUNNNVKKK..",
    "....KKKKKKKVVNNUUUUUUUNVKK..",
    "...KKKVVVVVVNNULLLLLUUNVKKK.",
    "..KKKVVVVVVNNLLLLLLUUUUNVKKK",
    "..KKVVVVVNNULLLLLUUVVUUNVVKK",
    ".KKKVVVNNULLLLLUUUUVVUUNNVKK",
    "KKKVVNNNULLLLUUUUUVVVUUNNVKK",
    "KKVVVNNNULLLLUUUUUVVUUNNNVKK",
    "KKVVVNNULLLLLUUUUVVVUUNNVVKK",
    "KKVVVNNULLLLVVUUUVVUUNNNVKKK",
    "KKVVVNULLLLLVVVUUVVUUNNNVKK.",
    "KKKVVNUUUUUUUVVUVVVUNNNNVKK.",
    ".KKVVNNUUUUUUVVVVVUUNNNNVKK.",
    ".KKVVVNNUUUUUUVVVVUNVVNVVKK.",
    ".KKVVVNNNUUUUUVVVUVVVVNVKKK.",
    ".KKKVVVNNUUUUUUVVVVVVNNVKK..",
    "..KKKVVVNNUUUUVVVVVNNNVVKK..",
    "...KKKVVNNNUUVVUUNNNNVVKKK..",
    "....KKVVVNNNUVVUUNNNVVVKK...",
    "....KKKVVNNNNLUUUNNVVVKKK...",
    ".....KKKVVNNNLUUNNVVVVKK....",
    "......KKKVVVLUUUNVVVVKKK....",
    "......KKKVVVLUUVVVVKKKK.....",
    "......KKVVVVLUUVVKKKKK......",
    "......KKVVVVLUUVKKKK........",
    "......KKVVVLUUVKKK..........",
    ".....KKKVVVLUUVKK...........",
    ".....KKVVVVLUVVKK...........",
    ".....KKVVVULUVVKK...........",
    ".....KKVVVLUVVKKK...........",
    "....KKKVVVLUVVKK............",
    "....KKVVVULUVVKK............",
    "....KKVVVULVVVKK............",
    "....KKKKULUVVKKK............",
    ".....KKKULKVVKK.............",
    "......KKUUKKKKK.............",
    "......KKKKKKKK..............",
    ".......KKKK................."
  ] };

  const front = { x: 21, y: 21, rows: [
    ".................KKK......",
    "...............KKVVVKKK...",
    ".............KKVVNNVVVVK..",
    "...........KKVVNNNUUNVVK..",
    "..........KVVNUUUUUUUNNVK.",
    "..........KNUUUUUUUUUUNVK.",
    ".........KVUUUUUUUUVVUUNK.",
    ".........KNUVUUUUUVVVUUNVK",
    "........KVUUVUUUUVVVUUNNVK",
    "........KVUUVUUVVVUUUUNNVK",
    ".......KVUUUVUVVVUUUUNNVVK",
    "......KVVNUULLVVUUUUUNNVVK",
    ".....KVVNNLLLLNNNNNNNNVVK.",
    "....KVVNNLLLLUUUUUNNNNVVK.",
    "....KVNNLLLUUUUUNNNNNVVVK.",
    "...KVVLLLLNNUUNNNNNNNVVVK.",
    "..KVVLLLLNNNNNNNNNNVVVVK..",
    ".KVVLLLKVVNNNNNNNVVVVKK...",
    "KVLLLLK.KVVVNNVVVVVKK.....",
    "KLLLLVK..KKVVVVKKKK.......",
    "KLLVVK.....KKKK...........",
    ".KKVK.....................",
    "...K......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const phase = t * Math.PI / 32;
    [west, east, north, front].forEach((leaf, i) => {
      const angle = .085 * Math.sin(phase - i * .58);
      bend(leaf, (j, y) => (39 - y) * angle);
    });
    paint(base);
    return canvas;
  };
})();
return spinach_16bit;
},
function(){
const chili_16bit = (() => {
  // 唐辛子　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", M: "#931433", E: "#c61427",
    R: "#ff3022", P: "#ff8370", I: "#ffdf9e", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const pod = { x: 5, y: 6, rows: [
    ".........KKKKKKKKKKKK..............................",
    ".......KKKKKKKKKKKKKKKK............................",
    "......KKKKMMMMMMMMMMKKKK...........................",
    "....KKKKMMMEEERREEEEMMKKK..........................",
    "...KKKKMMEEERRRRRRRREEMKKKK........................",
    "..KKKMMMEEERRRRRPPPRRREMKKKK.......................",
    "..KKMMEEERRRRPPPPPPPPRREEMKKK......................",
    ".KKKMEEERRRRRPPPPPPPPPPREEMKKK.....................",
    ".KKMMEEERRRRRRPPPPPPPPPPREEMKK.....................",
    ".KKMEEERRRRRRRPPPPPPPPPPPREMKKK....................",
    ".KKMEEERRRRRRRRPPPPPPPPPPRREMKKK...................",
    "KKKMEERRRRRRRRRPPPPPPPPPPPRREMKK...................",
    "KKMMEERRRRRRRRRRRPPPPPPPPPPRREKKK..................",
    "KKMEERRRRRRRRRRRRRRRPPPPPPPRREMKKK.................",
    "KKMEERRRRRRRRRRRRRRRRRPPPPPPRREMKK.................",
    "KKKMRRRRRRRRRRRRRRRRRRRPPPPPRREMKKK................",
    ".KKMERRRRRRRRRRRRRRRRRRRPPPPPREMMKK................",
    ".KKMMERRRRRRRRRRRRRRRRRRRPPPPRREMKK................",
    ".KKKMEERRRPPRRRRRRRRRRRRRRPPPRREMKK................",
    "..KKMMERRRRPPPRRRRRRRRRRRRPPPRREMKKK...............",
    "..KKMMEERRRRPPPPRRRRRRRRRRRPPPRRMMKK...............",
    "..KKKMMEERRRRPPPPPRRRRRRRRRRPPRRMMKK...............",
    "...KKMMEEEERRRPPPPPPRRRRRRRRPPRRMMKK...............",
    "...KKKMMMEEEEEERPPPPPRRRRRRRRPRREMKK...............",
    "....KKKKMMMEEEEEEPPPPRRRRRRRRRRREMKK...............",
    ".....KKKKKMMMEEEEEPPPPRRRRRRRRRRRMKKK..............",
    ".......KKKKKMMMEEEEPPPRRRRRRRRRRRMMKK..............",
    ".........KKKKMMMMEERRPPRRRRRRRRRREMKKK.............",
    "...........KKKKMMMEERRRRRRRRRRRPREMMKK.............",
    "............KKKKKMMEERRRRRRRRRRRPEEMKK.............",
    "..............KKKKMMEERRRRRRRRRRPREMKKK............",
    "................KKKMMEERRRRRRRRRRPEMMKKK...........",
    ".................KKKMMEEERRRRRRRRPREMKKKK..........",
    "..................KKKMMEEEERRRRRRRPEMMMKKK.........",
    "...................KKKMMEEEEERRRRRPREMMMKKKK.......",
    "....................KKKMMMEEEEERRRRREEMMMKKKKK.....",
    ".....................KKKMMMEEEEERRRRRREMMMMKKKKK...",
    "......................KKKKMMMEEEEERRRRRREMMMMKKKKK.",
    ".......................KKKKKMMMEEEEERRRRRREEEMMKKKK",
    ".........................KKKKKMMMMEEEERRRRREEEEMMKK",
    "...........................KKKKKMMMMMMEEEEEEMMMKKKK",
    ".............................KKKKKKKKKMMMMMMKKKKKK.",
    "...............................KKKKKKKKKKKKKKKKK...",
    ".....................................KKKKKKKK......"
  ] };

  const stem = { x: -1, y: -1, rows: [
    "...KKK.....................",
    "..KVVVKKKK.................",
    ".KVLLNVVVVK................",
    "KVVNULLLNVVKK..............",
    ".KNNNUUUUUVVVK.............",
    ".KVNNNUUUUUNVVK............",
    "..KVVNNNUUUUNVK............",
    "...KVVVNUUUUNNVK...........",
    "....KKVVNUUUUNVK...KKK.....",
    "......KVVUUUUNVVKKKVVVK....",
    ".......KVNUUUNNVVVVVNNVKK..",
    ".......KVNUUUUNVNNUUNNNVVK.",
    ".......KVVNUUUNUUUUUUUNNVVK",
    "........KVNUUUUUUUUUNNVVVK.",
    "........KVLLUUUUNNNNNVVKK..",
    "........KVLLUUNNNNNNNVVK...",
    ".......KVNLLLNNNVVNNNNVK...",
    ".......KVNULLNNNVVVVVVVVK..",
    ".......KVNULLNNVVVVVVVVVK..",
    ".......KVUULLNNVVKKKKKKK...",
    "......KVNUNNNNNVVK.........",
    "......KVNNNNVVVVK..........",
    ".......KVNNNVKVVK..........",
    "........KVNVVKKVK..........",
    "........KVVVK..K...........",
    ".........KVK...............",
    "..........K................"
  ] };

  const glint = { x: 23, y: 14, rows: [
    "WW.......",
    "WWWW.....",
    ".WWWWW...",
    "...WWWW..",
    ".....WW..",
    ".....WW..",
    ".........",
    ".........",
    ".......II",
    ".......II"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 48;
    const snap = Math.sin(t * Math.PI / 3) * pulse(t, 0, 5, 9, 21);
    bend(pod, (j, row) => Math.max(0, row - 23) * snap * .13);
    paint(stem);
    const trail = pulse(t, 10, 24, 24.5, 40);
    paint(glint, Math.round(3 * trail), Math.round(4 * trail));
    if (t >= 23 && t < 33) span(33, 28 + t - 23, 2, "P");
    return canvas;
  };
})();
return chili_16bit;
},
function(){
const coconut_16bit = (() => {
  // ココナッツ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", S: "#a396ac", A: "#c3bacd", C: "#ede7f2",
    W: "#fffefb", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const shell = { x: -2, y: -2, rows: [
    "......................KKKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKKJJJJJJJJJKKKKKKKKK...............",
    "...........KKKKKKKJJJJJOOOOOOOOOJJJJJKKKKKKK............",
    "..........KKKKKJJJOOOOOCCCCCCCCCOOOOOJJJKKKKK...........",
    "........KKKKHJJOOOCCCCCWWWWWWWWWCCCCCOOOJJHKKKK.........",
    ".......KKKKJJOOCCCWWWWWWWWWWWWWWWWWWWCCCOOJJKKKK........",
    "......KKKJJOCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCOJJKKK.......",
    ".....KKKJJOCCWWWWWWWWWWWSSSSSSSWWWWWWWWWWWCCOJJKKK......",
    "....KKKJOCCWWWWWWWWWSSSSAAAAAAASSSSWWWWWWWWWCCOJKKK.....",
    "...KKKJOCCWWWWWWWSSSAAAAAAAAAAAAAAASSSWWWWWWWCCOJKKK....",
    "..KKKJOCCWWWWWWSSAAAAAAAAAAAAAAAAAAAAASSWWWWWWCCOJKKK...",
    ".KKKHJCCWWWWWWSAAAAAAAAAAAAAAAAAAAAAAAAASWWWWWWCCJHKKK..",
    ".KKHJOCWWWWWWSAAAAAAAAAACCCCCCCAAAAAAAAAASWWWWWWCOJHKK..",
    ".KKHJOCWWWWWWAAAAAACCCCCCCCCCCCCCCCCAAAAAAWWWWWWCOJHKK..",
    "KKKJOCCWWWWWSAAAACCCCCCCCCCCCCCCCCCCCCAAAASWWWWWCCOJKKK.",
    "KKHJOCWWWWWWAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAWWWWWWCOJHKK.",
    "KKHJOCWWWWWWAACCCCCCCCCCCCCCCCCCCCCCWWCCCAAWWWWWWCOJHKK.",
    "KKHJOIWWWWWWACCCCCCCCWWWWWCCCCCCWWWWWWWWCCAWWWWWWIOJHKK.",
    "KKHJOOCWWWWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCOOJHKK.",
    "KKHHJOCWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWCOJHHKK.",
    "KKHHJOIWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWCCCWWWWWWWIOJHHKK.",
    "KKHHHJOIWWWWWWWCCCCWWWWWWWWWWWWWWWWWCCCCWWWWWWWIOJHHHKKK",
    "KKHHHJOOIWWWWWWWWCCCWWWWWWWWWWWWCCCCCCWWWWWWWWIOOJHHHHKK",
    "KKHHHHJOOIWWWWWWWWWCCCWWWWCCCCCCCCCCWWWWWWWWWIOOJHHHHHKK",
    "KKHHHHHJOOIWWWWWWWWWWWWWCCCCCCCWWWWWWWWWWWWWIOOJHHHHHKKK",
    "KKHHHJHHJJOIIIWWFFWWWWWWWWWWWWWWWWWWWWWIIIIIOJJHHHHHKKK.",
    "KKHHHJOHHJJOOIIIIWFFFFIIWWWWWWWWWWWIIIIIIIOOJJHHJHHHKKK.",
    "KKHHHHOOHHHJJOIIIIIIIIFFFIIWWWWIIIIIIIIIOOJJHHHJHHHHHKK.",
    "KKKHHHOOTHHHHJJOIIIIIIIIIIIIIIIIIIIIIIOOJJHHHHHJHHHHHKK.",
    ".KKKHHJOOTHHHHHJJJOOIIIIIIIIIIIIIIIIOJJJHHHHHHJHHHHHHKK.",
    "..KKHHHJOTTTHHHHHHJJJJJOOOIIIIIIJJJJJHHHHHHHHHJHHHHKKKK.",
    "..KKKHHJOOTTOTOHHHHHHHHJJJJJJJJJHHHHHHHHHJHHHJHHHHKKKK..",
    "...KKHHHJOTTTOTOOOHHHHHHHHHHHHHHHHHHHHHHJHHHHJHHHHKK....",
    "...KKHHHHJOTTOTOOOOHOHOHHHHHHHHHJHJHHHHHJHHHHHHJHHKK....",
    "...KKKKHHJJJOOOTOOOOHOHJOOOJJJJHHHJHHHHHJHHHHHJHHHKK....",
    "....KKKKHHJJJJJOTOOOHOHOJOJJJJHHHHJHHHHJHHHHJJHHHKKK....",
    "......KKKHHHJJJJJOOOOHOHJJJJJHHHHHJHHHHJHHJJHHHKKKK.....",
    ".......KKHHHHHHJJJJOOOOHJJJHHJHHHHJHHHHHJJHHHKKKKK......",
    ".......KKHHHHHJJJJJJJOOJHJJHHJHHHHJHHHHJHHHHHKKK........",
    ".......KKKKHHHHHJJJJJJJJJHJHHHJHHHHHHHHHHHHHKKK.........",
    "........KKKKKKHHHHJJJJJHHHHJHHJHHHHHHHHKKKKKKK..........",
    "..........KKKKHHHHHHJJHHHHHHHHHHHHHHHHKKKKKKK...........",
    "............KKKHHHHHHHHHHHHHHHHHHHHHHKKK................",
    ".............KKKKHHHHHHHHHHHHHHHHHHHKKK.................",
    "..............KKKKKHHHHKKHHHHHHKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKKK........................"
  ] };

  const gleam = { x: 14, y: 10, rows: [
    "..........WWWW..WWW",
    ".....WWWWWWWWW..WWW",
    "...WWWWWWWW........",
    ".WWWWW.............",
    "WWWW...............",
    "WW................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const rock = Math.sin(t * Math.PI / 30);
    const shift = (x) => Math.round((x - 25) * .09 * rock);
    shell.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = shell.x + i;
        dot(x, shell.y + j + shift(x), row[i]);
      }
    });
    paint(gleam, Math.round(4 * rock), -Math.round(rock));
    return canvas;
  };
})();
return coconut_16bit;
},
function(){
const mango_16bit = (() => {
  // マンゴー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", E: "#bb162b", R: "#f13422",
    P: "#ff7962", H: "#792e22", J: "#ae4621", O: "#d76622",
    T: "#ff9128", G: "#ffd132", Y: "#ffeb72", I: "#ffd18b",
    F: "#fff3bc", N: "#237942", U: "#4db349"
  };

  const fruit = { x: -2, y: -2, rows: [
    ".....................KKKK.........................",
    "....................KKKKKKK.......................",
    "...................KKKHHKKKK......................",
    "..................KKKHUUHHKKK.....................",
    "..................KKHHUUUUHKK.....................",
    "..................KKKHUUUUHKKK....................",
    "...................KKHUUUUHHKKKKKK................",
    "...................KKKUUUUHHKKKKKKKK..............",
    "...............KKKKKKHUUUUHJJJJJJKKKKK............",
    "............KKKKKKKKJEEJJJJJJOEEEJJKKKKK..........",
    "..........KKKKKKJEEEEEEEEOOEEEEERREJJKKKK.........",
    ".........KKKKJJEEERRREEEEEEEERRRRRRREJJKKK........",
    "........KKKJJEEERRRRRRREEERRRRRRRRRRREEJKKK.......",
    "......KKKKJJEERRRRRRRRRRRRRRRRRRRRRRRREEJKKK......",
    ".....KKKKJEERRRPPPPPPRRRRRRRRRRRRRRRRRRREJKK......",
    "....KKKJEERRRPPPPPPPPRRRRRRRRRRRRRRRRRRRROKKK.....",
    "....KKJEERRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRREJKKK....",
    "...KKKJEERPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRROJKKK...",
    "...KKJEERPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRROOJKK...",
    "..KKKJERRPPPPPPPPPPRRRRRRRRRRRRRRTTRRRRRRRTOOKKK..",
    "..KKJEERPPPPPPPPPPRRRRRRRRRRRRRTTTTTTRRRRRTOOJKK..",
    ".KKKJERRPPPPPPPPPRRRRRRRRRRRRRTTTTTTTTTRRRRTOJKKK.",
    ".KKJEERRPPPPPPPRRRRRRRRRRRRRRTTTTTTTTGGRRRRTOOJKK.",
    "KKKJEERPPPPPPPRRRRRRRRRRRRRTTTTTTTGGGGGGGGGTTOJKK.",
    "KKJEERRPPPPPPRRRRRRRRRRRTTTTTTTGGGGGGGGGGGGTTOJKKK",
    "KKJEERRPPPPPPRRRRRRRRTTTTTTTTGGGGGGGGGGGGGGGTTJJKK",
    "KKJEERPPPPPPRRRRRRRRTTTTTTTTGGGGGGGGGGGGGGGGTTOJKK",
    "KKJEERPPPPPPRRRRRRRTTTTTTTTGGGGGGGGGIIGGGGGGTTOJKK",
    "KKJEERRRPPPRRRRRRRRTTTTTTTGGGGGGGGGGIIGGGGGGTTOJKK",
    "KKJEERRRRRRRRRRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGTTOJKK",
    "KKJERRRRRRRRRRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGGTTOJKK",
    "KKJERRRRRRRRRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGGTTTOJKK",
    "KKJERRRRRRRRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGYGTTOOJKK",
    "KKJOERRRRRRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGYYTTTOOJKK",
    "KKJOEEERRRRRRRTTTTTGGGGGGGGGGGGGGGGGGGGYYGTTTOOJKK",
    "KKJJOEEEERRRGTTTTGGGGGGGGGGGGGGGGGGGGYYYYGTTTOOJKK",
    "KKKJOOEEEGGGTTTGGGGGGGGGGGGGGGGGGGGGYYYYYTTTTOOJKK",
    ".KKJOOEETGGTTGGGGGGGGGGGGGGGGGGGGGGYYYYYYTTTOOJJKK",
    ".KKKOOOETGGGGGGGYYYGGGGGGGGGGGGGYYYYYYYYTTTTOOJKKK",
    "..KKJOOTTTGRRGGGYYYGGGGGGGGGYYYYYYYYYYYYTTTONJJKK.",
    "..KKJOOOTTGRRGGGGGGGGGGGGYYYYYYYYYYYYYYTTTONOJKKK.",
    "..KKKJOOOTTGGGGGGGGGGGGYYYYYYYYYYYYYYGTTTNNNJJKK..",
    "...KKJJOOOTGGGGGGGGGGGYYYYYYYYYYYYYYGTTTNNNOJKKK..",
    "...KKKJJOOTTTGGGGGGGYYYYYYYYYYYYYYYGTTTNNNOJJKK...",
    "....KKKJOOOTTTTTGGGYYYYYYYYYYYYYYGGTTTNNNNJJKKK...",
    ".....KKKJOOOTTTTTGGGGYYYYYYYYYYGGTTTNNNNNJJKKK....",
    "......KKKJOOOTTTGGGGGGGGGYYYGGTTTTTNNNNNJJKKK.....",
    ".......KKJOOOTTTGGGGGGGGGGGTTTTTTONNNNNJJKKK......",
    ".......KKJOOOTTTTTTGGGGGTTTTTTTONNNNNJJKKKK.......",
    ".......KKJOOTTTTTTTTTTTTTTTTTOONNNOOJJKKKK........",
    ".......KKJOOTTTTTTTTTTTTTTTOOOOOOOJJJKKK..........",
    ".......KKJJOOOOOOTTTTTTTOOOOOOOJJJJKKKK...........",
    ".......KKKJJJOOOOOOOOOOOOOOJJJJJKKKKKK............",
    "........KKKKJJJJJJJJJJJJJJJJKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKK....................."
  ] };

  const glint = { x: 6, y: 13, rows: [
    ".......IIIII",
    "......IIIIII",
    "....IIIWWWI.",
    "...IIIWWWWI.",
    "..IIWWWWWW..",
    "..IWWWWWW...",
    ".IIWWWWW....",
    ".IIWWW......",
    ".IIIII......",
    ".IIII.......",
    "IWWWI.......",
    "IWWW........",
    ".WWW........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 48;
    const roll = Math.sin(t * Math.PI / 24);
    paint(fruit);
    paint(glint, Math.round(roll * 2), Math.round((1 - Math.cos(t * Math.PI / 24)) * 2));
    const sparkle = pulse(t, 15, 20, 21, 26);
    if (sparkle) shine(26, 39, Math.round(2 * sparkle), "F");
    return canvas;
  };
})();
return mango_16bit;
},
function(){
const chestnut_16bit = (() => {
  // 栗　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", H: "#652321", J: "#913017",
    O: "#bc501b", T: "#e79244", I: "#ffc773"
  };

  const nut = { x: -2, y: -2, rows: [
    "........................KKK...........................",
    ".......................KKKKK..KKK.....................",
    ".......................KKHKKKKKKKK....................",
    ".......................KKHHKKKKHKK....................",
    ".......................KKHHHKKHHKK....................",
    "......................KKKHJHKHHHKKK...................",
    "......................KKHHJHHHHJHKK...................",
    ".....................KKKHJIJHHJJHKK...................",
    "....................KKKKHIIJJJJJHKKK..................",
    "..................KKKKHJIIIOJJJJHKKKKK................",
    ".................KKKKHJIIIOOJOJHHHHKKKKK..............",
    "...............KKKKHHJIIIIOOJJOOHJHHHKKKK.............",
    "..............KKKKHJOOIIITOOJJOOHHJHHHHKKK............",
    "............KKKKHHOOOIITTOOOJJJOTHHJJHHHKKK...........",
    "...........KKKKHJOOTITTTOOOJJJJOOTHHJJHHHKKK..........",
    "..........KKKHHJOTTTTTTTOOOJJJJJOOTHOOJJHHKKK.........",
    "........KKKKHJJOTTTTTTTOOOOJJJJJJOTHHOOJJHHKKK........",
    ".......KKKKHJOTTTTTTTTOOOOOJJJJJJOOTHHOOOJHHKKK.......",
    "......KKKHJJOTTTTTTTTOOOOOOJJJJJJJOHTHHOOOJHHKKK......",
    ".....KKKHJJTTTTTTTTOOOOOOOOJJJJJJJOOHHHOOOOJHHKKK.....",
    ".....KKHJJTTTTTTTTOOOOJOOOOJJJJJJJJOHHHHOOOJJHHKKK....",
    "....KKKHJOTTTTTTOOOOOOJOOOOJJJJJJJJOOHHHOOOOJJHHKKK...",
    "....KKHJJTTTTTTTOOOTOOJOOOOJJJJJJJJOOHHHHOOOOJJHHKK...",
    "...KKKHJOTTTTTTOOOOTOOJOOOOJJJJJJJJOOOHHHOOOOJJJHKKK..",
    "..KKKHJJOTTTTTTOOOOTOOJOOOOJJJJJJJJOOOHHHHOOOOJJHHKK..",
    "..KKHJJOTTTTTTOOOOOTOJOOOOJJJJJJJJJOOOOHHHOOOOJJJHKKK.",
    ".KKKHJOOTTTTTTOOOOTOOJOOOOJJJJJJJJJOOOOHHHHOOOOJJHHKK.",
    ".KKHJJOTTTTTTOOOOOTOOJOOOOJJJJJJJJJOOOOHHHHOOOOJJHHKKK",
    ".KKHJOOTTTTTTOOOOOTOOJOOOOJJJJJJJJJOOOOHHHHOOOOJJHHHKK",
    ".KKHJOOOOTTTOOOOOOOOOJOOOOJJJJJJJJJOOOOHHHHOOOOJJJHHKK",
    "KKKHJJOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJOOOHHHHOOOOJJJHHKK",
    "KKHJJJOOOJHHHHOOOOOOOOOOOOJJJJJJJJJJOOHHHHHOOOOJJJHHKK",
    "KKHJJJHHOOOOOOHHHOOOOOOOOOOJJJJJJHHHHHHOOOOOHHHHJJHHKK",
    "KKHOTTIIIIIIIIITTOHHOOOOOOHHHHHHHHHTTTTTTTOOOOOOHHHHKK",
    "KKHHTTTIIIIIIIIIIITTTTHHHHHHTTTTTTTTTTTTTTTTTTTOOOOHKK",
    "KKHHOTTTOOOIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTOOOOOHKK",
    "KKKHHTTTOOOIIIIIIIIIIIIIIIIIIIITTTTIIIITTTTTTTOOOOHHKK",
    ".KKHHTTTTIIIIIOOIIIIIIIIIIIITTTTTTTIIIITTTTTTOOOOOHHKK",
    ".KKHHHTTTTTTTTOOIIIIIIIITTTOOOTTTTTTTTTTTTTTTOOOOOHKKK",
    ".KKHHHTTTTTTTTOOTTTTTTTIIITOOOTTTTTTTTTTJJJTOOOOOHHKK.",
    ".KKKHHHTTTTTTTTTTTTTTTTIIITTTTTTOOTTTTTTJJJTOOOOOHKKK.",
    "..KKHHHOTTTTTTTIIITTJJTTTTTTTTTTOOTTTTTTTTTOOOOOHHKK..",
    "..KKKHHHOOTTTTTIIITTJJTTTTTTTTTTTTTTTTTTTOOOOOHHHKKK..",
    "...KKKHHOOOOTTTTTTTTTTTTTTTTTTTTTJJJTTTOOOOOOHHHHKK...",
    "....KKKHHOOOOOTTTTTTTTTTTTTTTTTTTJJJTOOOOOOHHHHHKKK...",
    ".....KKKHHHOOOOOOTTTTTTTTTTTTTTTTTTOOOOOOOHHHHKKKK....",
    "......KKKHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHKKKK.....",
    ".......KKKHHHHHOOOOOOOOOOOOOOOOOOOOOOHHHHHHHKKK.......",
    "........KKKKHHHHHHHHHHHOOOOOOOOOOHHHHHHHHHKKKK........",
    ".........KKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK.........",
    "...........KKKKKKKHHHHHHHHHHHHHHHHHHKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".................KKKKKKKKKKKKKKKKKKKK................."
  ] };

  const reflection = { x: 8, y: 14, rows: [
    "..........I..",
    "........IIIII",
    "......IWWWII.",
    "....IIWWWWII.",
    "...IWWWWWWI..",
    "...WWWWWWI...",
    "..IWWWWW.....",
    "..IWWW.......",
    ".IIII........",
    ".IIII........",
    "WWWII........",
    "WWW..........",
    "WWW.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const sway = Math.sin(t * Math.PI / 28);
    const lean = (j, y) => (44 - y) * .068 * sway;
    bend(nut, lean);
    bend(reflection, (j, y) => lean(j, y) - sway * 3, Math.round(1 - Math.cos(t * Math.PI / 28)));
    return canvas;
  };
})();
return chestnut_16bit;
},
function(){
const peanut_16bit = (() => {
  // 落花生　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#824321", J: "#b26428", O: "#da8e40",
    T: "#f6b95a", I: "#ffdb8b", F: "#fff2bd"
  };

  const hull = { x: -2, y: -2, rows: [
    ".......................................KKKKKK...........",
    "..................................KKKKKKKKKKKKK.........",
    "...............................KKKKKKKKKHHHHKKKKK.......",
    ".............................KKKKKKHHHHHOOOHHHKKKKK.....",
    "............................KKKKHHHHOOOOOTTTTHHHKKKK....",
    "..........................KKKKHHHOOOTTIIIIIITTOHHHKKK...",
    ".........................KKKKHHOOOTTIIIFFIIIITTOOHHKK...",
    "........................KKKHHOOOTTIIFFFFIIIIIITTOOHKKK..",
    "........................KKHOOOTTIIFFTTOIIIIIIIITOOHHKK..",
    ".......................KKKHOTTIIIFTTFOOOIIIIIIIIOTOHKKK.",
    ".......................KKHOOTTIITTFFFFOOOIIIIIIIOTTHHKK.",
    "......................KKKHOTTIIITFFFFIIOOOIIIIIOTTTOHKKK",
    "......................KKHHOTTIIFTFFIIIIIOOOOOOOJOTTOHHKK",
    ".....................KKKHOOTIIFTIIIIFFIIIOOOOOOOJTTOOHKK",
    ".....................KKHHOOTIIITIFFFIIIIOOOIIIITTJTOOHKK",
    "....................KKKHOOTIIITIIIIIIIIIOOIIIITTTTJOOHKK",
    "...................KKKHHOTTTTTTOIIIIIIIOOOIITTTTTTTJOHKK",
    ".................KKKKHHOOTTTTTOOOIIIIIOOOITTTTTTTTTOOHKK",
    "...............KKKKKHHOOTIIIIIIOOOIOOOOOOOTTTTTTTTOOOHKK",
    "............KKKKKKHHHOOTIIIIIIIIOJOOOOOTOOOTTTTJJJOOOHKK",
    "..........KKKKKKHHHOOTTIIIIIIIIOOJOOTTTTTOOOTJJJJJOOHHKK",
    ".........KKKKHHOOTIIIITIIIIIIOOOOOJTTTTTTTOJJJJJOOOOHKKK",
    "........KKKHHOOTIIIIIITIIIIIOOOOTTJTTTTTTTJJJJTTOOOHHKK.",
    "......KKKKHOOTIIIIITTITIIIIOOOTTTTTJTTTTTTJTTTTOOOOHKKK.",
    ".....KKKKTOTIIFFIITTTITIIIOOOTJTTTTJTTTTTJTTTOOOOOHHKK..",
    "....KKKHHTTIFFFIIITTIITIIOOOTTTJTTTTTTTTTJTOOOOOOOHKKK..",
    "...KKKHOIIFTFFFIITTTIIIIOOOTTTTTJTTTTTTTJOOOOOOOOHHKK...",
    "...KKHOTIIFTFFIIITTIIIIOOOTTTTTTTTTTOOOOOOOOOOOOHHKKK...",
    "..KKKHOIIFFFTIIITOOOOIIOOTTTTTTOOOOOOOOOOOOOOOHHHKKK....",
    "..KKHOTIIFFFFIOOTOOOOOOOTTTTTTTOOOOOOOOOOOOOHHHKKKK.....",
    ".KKKHOOOOOFFOOOOOIIIOOOJTTTTTTOOOOOOHHHHHHHHHKKKKK......",
    ".KKHOTOOOOOOOOOIIIIIITOOJJTTTOOOOOHHHKKKKKKKKKKK........",
    "KKKHOIIFFOOOOIIIIIFFITOOTTJJOOOOHHHKKKKKKKKKKK..........",
    "KKHOTIIIIFFOOOIFFFIITOOOTTTTOOOOHKKKKK..................",
    "KKHOTIIIIIIIOOIIIIIITOOTTTTOOOOHHKKK....................",
    "KKHOTTIFIIIIOOOIIIITTOOTTTOOOOOHKKK.....................",
    "KKHOTTIIFIIIIOOIIIOOOOOTTTOOOOHHKK......................",
    "KKHHTTTIIFIIIOOOOOOOOJJJTOOOOOHKKK......................",
    "KKKHTTTIIIIIIOOOOOOTTTJJJOOOOHHKK.......................",
    ".KKHOTTTIIIIIOOTTTTTTTTJJOOOOHKKK.......................",
    ".KKHOOTTTTIIOOOTTTTTTTTJJJOOHHKK........................",
    ".KKHHOTTTTTTOOTTTTTTTTTOJJOHHKKK........................",
    ".KKKHHOTTTTOOOTTTTTTTTTOOOHHKKK.........................",
    "..KKKHHOOTTOOTTTTTTTTOOOOHHKKK..........................",
    "...KKKHHOOOTTTTTTTTOOOOOHHKKK...........................",
    "....KKKHHOOOOTTTOOOOOOOHHKKK............................",
    ".....KKKKHHOOOOOOOOOOHHHKKK.............................",
    "......KKKKKHHOOOOHHHHHHKKK..............................",
    "........KKKKKHHHHHHKKKKKK...............................",
    "..........KKKKKKKKKKKKKK................................",
    "............KKKKKKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll = pulse(t, 3, 8, 9, 14) - .8 * pulse(t, 14, 19, 20, 26);
    const lift = Math.round(2 * Math.abs(roll));
    hull.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = hull.x + i;
        dot(x + Math.round(1.5 * roll), hull.y + j + Math.round((x - 25) * .09 * roll) - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return peanut_16bit;
},
function(){
const friedegg_16bit = (() => {
  // 目玉焼き　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", A: "#c7b6b7", C: "#eee5dc", W: "#fffef8",
    H: "#792e22", J: "#b04d18", O: "#e37413", T: "#ff9621",
    G: "#ffbe06", Y: "#ffe138", I: "#ffd18b", F: "#fff3bc"
  };

  const white = { x: -2, y: -2, rows: [
    "...............................KKKKK......................",
    "...........................KKKKKKKKKKKKK..................",
    "........................KKKKKKKKJJJKKKKKKK................",
    ".......................KKKKKJJJJJTTTJJJKKKK...............",
    ".....................KKKKJJJJTTTCCCCTTTJJKKK..............",
    "....................KKKKJJTCCCCCCWWCCCATTJKKK.............",
    "................KKKKKKJJJACCCWWWWWWWWCCCATJKK.............",
    "............KKKKKKKKKJJTACCWWWWWWWWWWWCCCATKKKK...........",
    "..........KKKKKKKJJJJJTCCCWWWWWWWWWWWWWCCCAJKKKKK.........",
    ".........KKKKJJJJJTTTTCCCWWWWWWWWWWWWWWWWCCTJJKKKKK.......",
    ".......KKKKJJJTTTAAAACCWWWWWWWWWWWWWWWWIIWCATJJJKKKK......",
    "......KKKKJJAAAAACCCCCWWWWWWWWWWWWWWWWWIIWWWAATJJJKKK.....",
    ".....KKKJJTACCCWWWWWWWWWWWCCCCCWWWWWWWWWWWWWWWAATJJKK.....",
    ".....KKJTIIICWWWWWWWWWCCCCCCCCCCCCCWWWWWWWWWWWWWAAJKKK....",
    ".....KKJTIIIWWWWWWWWCCCCCCCCCCCCCCCCCWWWWWWWWWWWWAAJKK....",
    ".....KKJACWWWWWWWWCCCCCCCCAAAAACCCCCCCCWWWWWWWWWWCAJKKK...",
    ".....KKJACWWWWWWWCCCCCAAAAAAAAAAAAACCCCCWWWWWWWWWWAAJKK...",
    ".....KKJACCWWWWWCCCCAAAAAAAAAAAAAAAAACCCCWWWWCCWWWAAJKK...",
    ".....KKJTCCWWWWCCCAAAAAAAAAAAAAAAAAAAAACCCWWWCCWWWAAJKK...",
    ".....KKJTCCWWWWCCAAAAAAAAAAAAAAAAAAAAAAACCWWWWWWWCATJKK...",
    "....KKKJCCWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAACCWWWWWWAATKKK...",
    "...KKKJTCWWWWWCAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWAAJKK....",
    "..KKKTACWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCWWWWCAAJKKK...",
    ".KKKTACWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCWWWWCATJJKKK..",
    ".KKJTAWWWWWWWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWATTJJKKK.",
    ".KKJTAWWWWWWWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWAATJJKKK",
    ".KKJTACWWWWWWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWCCAAJJKK",
    "KKKTACCWWWCCCWCAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWCCATJKK",
    "KKJTACCWWWCCCWCAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWCCCATJKK",
    "KKJTACCWWWCCCWWAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWCCCCATJKK",
    "KKJTACCCWWWWWWWCAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWCCCCAATJKK",
    "KKJJTACCWWWWWWWWCAAAAAAAAAAAAAAAAAAAAAAACWWWCCCCCCCCAATJKK",
    "KKKJTAACWWWWWWWWWCAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCCCCATTJKK",
    ".KKJJTAACCWWWWWWWWCCAAAAAAAAAAAAAAAAACCCCCCCCCCCCAAATTJKKK",
    ".KKKJTAAAACCWWWWWWWWCCAAAAAAAAAAAAACCCCCCCCCAAAAAATTTJKKK.",
    "..KKJJJTAAACCCWWWWWWWWCCCCAAAAACCCCWCCCCCAAAAAAAATTTJKKK..",
    "..KKKKJJJTAAOCCCWWWWWWWWCCCCCCCWWWCCCCCAAAAAOOOTTTTJKKK...",
    "...KKKKKJJJOOOCCCCWWCCCCCCCCCCCCCCCCCCAATTTTTTTJJJJKKK....",
    ".....KKKKJJTOAACCCCCCCAAAACCCCCCCCCCCAATTTJJJJJKKKKKK.....",
    ".......KKKJJTAAAACCAAAAAAAAAAAAACCCAAAATTJJKKKKKKKKK......",
    "........KKJJTTAAAAAAAATTTAAAAAAAAAAAAATTJJKKKKKK..........",
    "........KKKKJJTAAATTTTTTTTTTAAAAAAAAATTJJKKK..............",
    ".........KKKKKJJTTTTTJJJJJTTTTTTTTTTTTJJKKK...............",
    "...........KKKKKJJJJJKKKKJJJJJTTTTTJJJJKKK................",
    ".............KKKKKKKKKKKKKKKKJJJJJJKKKKKK.................",
    "...............KKKKKKK..KKKKKKKKKKKKKKKK..................",
    "............................KKKKKKKK......................"
  ] };

  const yolk = { x: 12, y: 6, rows: [
    "...........HHHHHH............",
    ".......HHHHGYYYGOHHHH........",
    "......HGGYYYYYYYYYGGOH.......",
    "....HHGYYYYYYYYYYYYYGOHH.....",
    "...HGGYYYWWWWWYYYYYYYGGOH....",
    "..HGGYYYYWWWWWYYYYYYYYGGOH...",
    ".HGGYYYWWWWWWWYYGGGYYYGGGOH..",
    ".HGYYYWWWWWWWWGGGGGGGYYGGOH..",
    ".HGYYYWWWWWWGGGGGGGGGGGGGOOH.",
    "HGGYYYWWWWWWGGGGGGGGGGGGGGOH.",
    "HGYYYYYWWWWGGGGGGGGGGGGGGGOOH",
    "HGYYYYYYGGGGGGGGGGGGGGGGGGOOH",
    "HTYYFFFYGGGGGGGGGGGGGGGGGTOOH",
    "HTGGFFFGGGGGGGGGGGGGGGGGGTOOH",
    "HOGGGGGGGGGGGGGGGGGGGGIGGOOOH",
    "HJTGGGGGGGGGGGGGGGGGIIIGTOOJH",
    ".HOTGGGGGGGGGGGGGGGIIIIIOOOH.",
    ".HJOTTGGGGGGGGGGGIIIIIIIOOJH.",
    ".HJOOTTGGGGGGGGGIIIIIIIOOOJH.",
    "..HJOOTTTTTGGGGGIIIIIOOOOJH..",
    "...HJOOOTTTTTTTIIITOOOOOJH...",
    "...HJJJOOOOTTTTTOOOOOOJJJH...",
    "....HHJJOOOOOOOOOOOOOJJHH....",
    "......HJJJJJOOOOOJJJJJH......",
    ".......HHJJJJJJJJJJJHH.......",
    ".........HHHJJJJJHHH.........",
    "............HHHHH............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 40;
    const jiggle = Math.sin(t * Math.PI / 4) * pulse(t, 1, 4, 6, 23);
    paint(white);
    stretch(yolk, 26, 30, 1 + jiggle * .1, 1 - jiggle * .12, Math.round(jiggle), 0);
    return canvas;
  };
})();
return friedegg_16bit;
},
function(){
const sausage_16bit = (() => {
  // ソーセージ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", M: "#7e1933", E: "#ac2a1b",
    R: "#d94020", P: "#ff8550", H: "#571b20", J: "#881e1a",
    O: "#d76622", T: "#ff9260", I: "#ffd18b", F: "#fff3bc"
  };

  const casing = { x: -2, y: -2, rows: [
    "............................KKKKKKK.......................",
    "......................KKKKKKKKKKKKKKKK....................",
    "....................KKKKKKKKKHHHHHKKKKKKK.................",
    "..................KKKKKHHJJEEEEJJHHHHKKKKKK...............",
    "................KKKKKHHJJEERRRREEEEEHHHHKKKKK.............",
    "..............KKKKKHHJEEHHRRPPPPPRHHEEEJHHKKKK............",
    ".............KKKKHHJERRRTHHHHPPPPPTHHHREEJHHKKK...........",
    "............KKKHHJERRPPPPTHHHHPPPPTTHHHHREJJHKKKK.........",
    "..........KKKKHHJEHHPPPPPTTHHHHPPPPTHHHHHREEJHKKKK........",
    ".........KKKKHJHHHHHHPPPPHTTHHHHPPPTTHHHHPPREEHHKKK.......",
    "........KKKHHJETHHHHHHPPPPTTHHHHPPPPTTHHHHPPRREJHKKK......",
    ".......KKKHHJEPPTHHHHHHPPPRTTHHHHRRRTTHHHHPPPRREJHKK......",
    "......KKKHJERPPPTTTHHHHHRRRTTTHHHHRRRTTHHHHPRRRRJHKKK.....",
    "......KKHJERRPPPPTTTHHHHRRRRTTTHHHRRRTTTHHHRRRRREJHKK.....",
    ".....KKKHJERPPPPPPTTTHHHHRRRTTTHHHHRRRTTHHHHRRRRREHKKK....",
    ".....KKHJERPPPPPPPPTTTHHHRRRRTTTHHHRRRTTTHHHRRRRREJHKK....",
    ".....KKHJEPPPPPPPPRTTTHHHRRRRRRTRHHRRRRTTHHHRRRRRREHKKK...",
    ".....KKJERPPPPPPRRRRTTTHHHRRRRRRRRRRRRRRTTHHRRRRRREJHKK...",
    "....KKKJEPPPPPPRRRRRRRTTHHEEEEEEEERRRRRRRTRHRRRIIREJHKK...",
    "....KKJERRPPPPRRRRRRRREEEEEEEEEEEEEEERRRRRRRRRRIIREJHKK...",
    "....KKJERRRPRRRRRRRREEEEEEEJJJEEEEEEEEERRRRRRRRIIEEJHKK...",
    "....KKJJERRRRRRRRRREEEEEJJJJJJJJJJEEEEEERRPPRRRRREEJKKK...",
    "....KKJJERRRRRRRRREEEEJJJJJJJJJJJJJJEEEEERRRPPPRREJHKKKKK.",
    "....KKHJJERRRRRREEEEJJJJJHHHHHHHHHJJJJEEEEERRRRREEJHKKKKKK",
    ".KKKKKHJJEEEEEEEEEEJJJJHHKKKKKKKKKHHJJJEEEEERREEEJJHMMMMKK",
    "KKKKKKHJJJEEEEEEEEJJJHHKKKKKKKKKKKKHHJJJEEEEEEEEEJHMMMRMKK",
    "KKMMMMMHJOOEEEEEJJJHHKKKKK.......KKKKHHJJJEEEEEEJHHMRRRMKK",
    "KKMMRRRRJJJOOOJJJJHKKKKK..........KKKKHHHJJJJJJHHHRRRRRMKK",
    "KKKMRRRRHJJJJJJJJHKKKK..............KKKKHHHHHHHHHMRRRRMKKK",
    ".KKMMRRRRHHHJJJHHKKK.................KKKKKHHHHKKMMRRRRMKK.",
    ".KKMMRRRMMMKHHHHKKK....................KKKKKKKKKKMRRMMMKK.",
    ".KKKMMRRMMKKKKKKKK.......................KKKKKKKKMMMMMMKK.",
    "..KKMMMMMMKKKKKKK..............................KKKMMMKKKK.",
    "..KKKKKMMMKK....................................KKKKKKKK..",
    "...KKKKKKKKK.....................................KKKKK....",
    "......KKKKK..............................................."
  ] };

  const gloss = { x: 7, y: 7, rows: [
    "...........IIII",
    "...........IIII",
    "...............",
    ".......F.......",
    ".....FFFF......",
    "...FFFFFF......",
    "..WWWFFF.......",
    "..WWWFF........",
    ".FWWWF.........",
    "FFFFF..........",
    ".FFF..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 22, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const puff = pulse(t, 2, 11, 13, 26) + .55 * pulse(t, 27, 33, 34, 44);
    function arc(layer, offset) {
      layer.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = layer.x + i + offset;
          const y = layer.y + j;
          const bow = Math.max(0, 1 - ((x - 27) / 24) ** 2);
          dot(x, y - Math.round(bow * puff * 3), row[i]);
        }
      });
    }
    arc(casing, 0);
    arc(gloss, Math.round(2 * puff));
    return canvas;
  };
})();
return sausage_16bit;
},
function(){
const salmonfillet_16bit = (() => {
  // 鮭の切り身　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", E: "#e6442b",
    R: "#ff6243", P: "#ff9163", J: "#bb3429", I: "#ffd2a8",
    F: "#fff4da"
  };

  const fillet = { x: -2, y: -2, rows: [
    "...............KKKKKKK....................................",
    "...........KKKKKKKKKKKKKK.................................",
    ".........KKKKKKKJJJJJKKKKKKKK.............................",
    "........KKKKJEEEERRRREJJKKKKKKKK..........................",
    ".......KKKJJERPPFFFFPPRRJJJJKKKKKK........................",
    ".....KKKKJJRRFFFFFFFPPPPPRRJJJJKKKKKK.....................",
    "....KKKKJERRPFFFFPIIPPPPPPPPPRJJJKKKKKK...................",
    "...KKKJJERPPPPPIIIIRRRPPPPIIIPPPJJJJKKKKKK................",
    "...KKJJRRPPPPIFFFIRRRRRRIIIIIIIPPPPJJJKKKKKKKK............",
    "..KKKJRRPPPPIFFFIRRRRRIIFIIIIRRPPPPPPEJJJKKKKKKKKK........",
    "..KKJJRRPPPFFFFIRRRRIIFFFFIRRRRRIIIIIPPPEJJJJKKKKKKK......",
    ".KKKJRRPPPFFFFIRRRIIIFFFFRRRRRRIIIIIPPPIIPREJJJJJKKKK.....",
    ".KKJJRRPPFFFFIIRRRIFFFFRRRRRRRIIFIRRPPIIIIIIPRRRJJJKKKK...",
    "KKKJERPPPFFFIIRRRIFFFFRRRRRRIIIFIRRRRIIIIIIPPPPPRRRJKKKK..",
    "KKJJERPPFFFFIIRRRIIFIRRRRRRIIFFFRRRRRIIIIIRPPPIIIIPPEJKKK.",
    "KKJERPPRFFFIIRRRIIIIRRRRRRIIFFFRRRRRIIIIRRRRRRIIIIPPPPJKKK",
    "KKJERPRFFFFIIRRRIIIIRRRRRRIFFFRRRRRIIIIRRRRRRIIIIRPPPPJJKK",
    "KKJERRIFFIIIIIRRIIIIRRRRRRIIFRRRRRIIIIIRRRRRRIIIIRRRPRRJKK",
    "KKJERRIIIIIIIIRRRIIIIRRRRIIIIRRRRRIIIIIRRRRRIIIIRRPPPREDKK",
    "KKDERIIIIRRIIIIRRIIIIRRRRIIIIIRRRRIIIIIRRRRRRIIIIPPPRDDDKK",
    "KKDDDRRIIRRRIIIIRRIIIRRRRRIIIIRRRRRIIIIIRRRRRIIIIIRDDDBDKK",
    "KKDBDDRPPPRRIIIIIRRIIIRRRRRIIIIRRRRRIIIIIRRPPPIIRDDDSSBDKK",
    "KKDBBBDDRPPPRIIIIRRIIIIRRRRIIIIPPPPPPIIIIIRRRDDDAAASSSBDKK",
    "KKDBBSSBDDRRPPPIIIRRIIIIPPPPIIIIIPRRRRRRRDDCCAAAAASSSSBDKK",
    "KKDBBBSAAABDDRRPPPPPPIIIIRRRRRRRRRRRRDDCCCCAAAAASSSSSSBDKK",
    "KKDBBBBSAAAAAAADDRRRRRRRRRRDDDDDDDDCCCCAAAAAAASSSSSSBBDDKK",
    "KKKDBBBBSSAAAAAACCCCCCCCCCAAAAAAACCAAAABBAASSSSSBBBBDDDKKK",
    ".KKKDBBBBDDSAAAAAAAAAAAAAAAAAAAAAAAAASSBBSSSBBBBBBDDDDKKK.",
    "..KKKDBBBDDSSSAAAABBAAAAAAABBAASSSSSSSSSBBBBBBBBDDDDDKKK..",
    "...KKKDDBBBSSSSSAABBAASSSSSBBSSSDDSSBBBBBBBBDDDDDDDDKKK...",
    "....KKKDDBBBBBSDDSSSSSSDDSSSSSBBDDBBBBBBBDDDDDDDDKKKKK....",
    ".....KKKDDDBBBBDDBBSSSSDDBBBBBBBBBBBBDDDDDDDKKKKKKKKK.....",
    "......KKKKDDDBBBBBBBBBBBBBBBBBBBBDDDDDDDKKKKKKKKKK........",
    ".......KKKKKDDDDBBBBBBBBBDDDDDDDDDDKKKKKKKKKK.............",
    ".........KKKKKKDDDDDDDDDDKKKKKKKKKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK......................",
    "..............KKKKKKKKKKKK................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const t = frame % 48;
    paint(fillet);
    const sweep = t * 2 - 3;
    fillet.rows.forEach((row, j) => {
      const y = fillet.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = fillet.x + i;
        const d = x + Math.round(y / 2) - sweep;
        if (d < 0 || d > 4 || !"BSAC".includes(row[i])) continue;
        dot(x, y, d < 3 ? "W" : "C");
      }
    });
    const glint = pulse(t, 23, 27, 28, 33);
    if (glint) shine(38, 11, Math.round(2 * glint));
    return canvas;
  };
})();
return salmonfillet_16bit;
},
function(){
const drumstick_16bit = (() => {
  // 骨付き肉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", S: "#8b7383", A: "#b3a0a8", C: "#eae1d6",
    W: "#fffefb", H: "#6f211c", J: "#9e2b16", O: "#d34a14",
    T: "#f97017", G: "#ffa52a", I: "#ffd576", F: "#fff3bc"
  };

  const roast = { x: -2, y: -2, rows: [
    "................................KKKKKKK..................",
    "..............................KKKKKKKKKKKKKKK............",
    "............................KKKKKHHHHHKKKKKKKK...........",
    "..........................KKKKKHHHJJJJJHHHHHKKKK.........",
    "........................KKKKKHHHJOTTTTTOOOOJHKKKK........",
    ".......................KKKKHHHJOTTGGGGTTTTTTJHHKKK.......",
    "......................KKKHHHOOOTGGGIIIGGGGTTTJHHKKKK.....",
    ".....................KKKHHOOOTGGGIIIIIIIIIGTTTOJHKKKK....",
    ".....................KKHJOOTGGGIIIIIIIIIIGGGGTOOJHHKKK...",
    "....................KKKJJOTGGIIIIIIIIIIGGGGGGGTOOJHHKK...",
    "...................KKKHJOTGGIIIIIIIGGGGGGGGGGGGTOOJHKKK..",
    "...................KKHJOOTGGIIIIIGGGGGGGGGGGGGGTTOJHHKK..",
    "..................KKKHOOTGGIIIIIGGGGTGGGGGGGGGGTTOOJHKK..",
    ".................KKKHJOOGGGIIIIIGGGTTTTGGGGGGGTTTTOJHKKK.",
    ".................KKHJOOGGGIIIIIGGGTTTTTTTTGGGGTTTTOOHHKK.",
    "................KKKHOOTGGGIIIIIGGTTTTTTTTTTTGGTTTTOOJHKK.",
    "................KKHJOOGGGIIIIIGGTTTTTTTTTTTTTTTTTTOOOHKKK",
    "................KKHJOTGGGGGGGGGGTTTTTTTTTTTTTIITTTOOOHHKK",
    "................KKHJOTGGGGGGGOOTTTTTTTTTTTTTTIITTTOOOJHKK",
    "................KKHJOOTGGGGGGOOTTTTTTTTTTTTTTIITTTOOOJHKK",
    "...............KKKJJOOTGGGGGGOOTTTTTTTTTTTTTTIITTTOOJJHKK",
    "...............KKHJOOOTGGGGGTTTTTTTTTTTTTTTTTIITJTOOJJHKK",
    "...............KKHJOOJJJGTTTTTTTTTJJJTTTTTTTTTTJJTOOJHHKK",
    "...............KKHOOOJJJTTTTTTTTTTJJJTOTTTTTTTTJJOOOJHKKK",
    "..............KKKJOOTTTTTTTTTTTTTTTTTOOOTTTTTTJJJOOJJHKK.",
    ".............KKKHOOOTTTTTTTOOTTTTTTOOOOOOOTTTTJJJOOJJHKK.",
    ".............KKHJOOTTTTTTTOOOOOOTTOOOOOOOOOTTJJJJOOJHHKK.",
    "............KKKJOOOTTTTTTOOOOOOOOOOOOOOOOTTJJJJJOOJJHKKK.",
    "...........KKKHJOOTTTTTTOOOOOOOOOOOOOOOTTOJJJJJOOJJHHKK..",
    "...........KKHJOOOOTOOOOOOOOOOOOOOOOOTOOOJJJJJOJJJHHKKK..",
    "...........KKHHHOOOTTOOOOOOOTTTTOOOOOOOJJJJJOOJJJHHKKK...",
    "...........KKKHHHOOOTTTOOOOOOOOOOOOOJJJJJJJOOJJJJHKKK....",
    "............KKHHHHGGGTTTTOOOOOOOJJJJJJJHHHOJJJJJHHKK.....",
    "............KKHJHHGGGTTTOOOOOOOOOJJJJJJHHHJJJJJHHKKK.....",
    "............KKHHJHHOOOTOOOOOOOOOOOJJJJJJJJJJJJHHKKK......",
    "...........KKKSHJHHHOOOOOOOOOOOJJJJJJJJJJJJJHHKKKK.......",
    "..........KKKSSHHJHHHOOOOOOOOJJJJJJJJJJJJHHHHKKKK........",
    "..........KKSSSCHHHHHHHOOOOJJJJJJJJJJHHHHHHKKKK..........",
    "....KKKKKKKKSSCWWWHHHHHHHJJJJJJJJJHHHHKKKKKKKK...........",
    "...KKKKKKKKSCCWWWWCHHHHHHHHJJJHHHKKKKKKKKKKK.............",
    "..KKKSSSSSSCCWWWWCCCAHHHHHHHHHHKKKKKKKK..................",
    ".KKKSSAWSSCCWWWWCCCASSSKHHHHHKKKKK.......................",
    "KKKSAAWWWCWWWWWWCCASSSKKKKKKKKKK.........................",
    "KKSACWWWWWWWWWWCCASSSKKKKKKKKK...........................",
    "KKSACCWWWWWWWWCCASSKKKK..................................",
    "KKSACCCWWWWWWCCASSKKKK...................................",
    "KKSACCCCWWWWWCASSKKK.....................................",
    "KKSSAAACCWWWCASSKKK......................................",
    "KKKSSSACCCWWCASSKK.......................................",
    ".KKKKSSACWWCCAASKK.......................................",
    "..KKKSSACWWCCAASKK.......................................",
    "...KKSSSCWWCCAASKK.......................................",
    "...KKSSSAAAAAASSKK.......................................",
    "...KKKSSAAAASSSKKK.......................................",
    "....KKKSSSSSSSKKK........................................",
    ".....KKKSSSSSKKK.........................................",
    "......KKKKKKKKK..........................................",
    ".......KKKKKKK..........................................."
  ] };

  const shineMark = { x: 22, y: 6, rows: [
    "........FFFFFFF",
    "........FFFFFFF",
    ".......WFFFFFFF",
    "......WWWWW....",
    ".....WWWWW.....",
    "....WWWWW......",
    "...WWWWW.......",
    "...WWWW........",
    "...WWW.........",
    "...............",
    "...............",
    "FFFF...........",
    "FFFF..........."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bounce = Math.max(0, 1 - ((t - 15) / 6) ** 2);
    const y = -Math.round(3 * bounce);
    paint(roast, 0, y);
    const shift = Math.round(2 * Math.sin(t * Math.PI / 24));
    paint(shineMark, shift, y + Math.abs(shift));
    return canvas;
  };
})();
return drumstick_16bit;
}
]);
