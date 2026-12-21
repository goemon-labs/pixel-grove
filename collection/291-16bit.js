window.pixelBatch("291-16bit",[
function(){
const fortuneteller_16bit = (() => {
  // 星読みの占い師　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", X: "#3bd7bf", z: "#9cffe7",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", s: "#f39964", t: "#ffdab3"
  };

  const reader = { x: -2, y: -3, rows: [
    "...............KKKKKKKKKKK..........................",
    "...........KKKKKKKKKKKKKKKKKKK......................",
    "........KKKKKKKKgggggggggKKKKKKKK...................",
    "......KKKKKKhhhhhhhhhhhhhggggKKKKKK.................",
    ".....KKKKhhhiiiiiiihhhhhhhhhggggKKKK................",
    "....KKKhhiiiiiiiiiiiiihhhhhhhhggggKKK...............",
    "...KKKhiiiiiiiiiiiiiiiiihhhhhhhggggKKK..............",
    "..KKKhhiiiiiiiiiiiiiiiiihhhhhhhhggggKKK.............",
    ".KKKhhiiiiiiiiiiiiiiiiiiihgggggggggggKKK............",
    ".KKhhhhiiiiiiiiiiiiiiiigggggggghhhgggfKK............",
    ".KKhhhggiiiiiiiiiiiiiiiOOOhhhhhhhgggggKK............",
    "KKKhhgggggiiiiiiiiiiGGGGGGGOhhhgggggggKKK...........",
    "KKfhggggggggiiiiiiiiGYYRRRGOOhgggggggggKKK..........",
    "KKfghGGgggggggiiiiiGGYPPPRRGOggggggggGGgKK..........",
    "KKgggGGGGgggiiiiiihGGMPPPRRMOHggggggGGGKKK..........",
    "KKKgggGGGGGiiiihhhhGGMPPPRRMOHgggggGGGKKK...........",
    ".KKfggggGGGGGhhhhhhHGMMRRRMMOHgggggGGfKK............",
    ".KKffgggiiGGGGGhhGGGGGMMMMMOHGGGggGGGfKKK...........",
    ".KKKfgggggghGGGGGGGGHHHMMMHHHGGGGGGGfDKKK...........",
    "..KKKfggggggghGGGGhhhHHHHHHHgggGGGGftDKKK...........",
    "..KKKHfggggggggggggggggHHHggggggffftttKKK...........",
    "..KKKDHHggffgggggggggggggggggfffftttttKKK...........",
    "..KKKDHHHHffffffgggggggggffffffttDDDttKKK...........",
    "..KKKDDHHHGGfffffffffffffffffttDDDDDGGGKKK..........",
    "...KKKDDHYYYGGtttfffffffDttttDDDDDtYYYGGKKK.........",
    "...KKKDDHYYYGGHttttttDDDDttttDDDttHYYYGGHKK.........",
    "...KKKKDHYYYGGHttPPPPPttttttttttttHYYYGGHKK.........",
    "....KKKKHHGGGHHttPPPPPttttttttttttHHGGGHHKK.........",
    "....KKKKDHHHHHsstttttttttRRRRttttttHHHHHKKK.........",
    ".....KKKKKHHHsssstttttttttttttttttssHHHKKK..........",
    "......KKKKKDDDsssstttttttttttttttssKKKKKK...........",
    ".......KKKKKDDDssssstttttttttttsssfKKKKK............",
    "........KKKKKKDDDsssssstttttssssffffKKK.............",
    ".......KKKfffKKKKKsssssssssssssgfffffKKK............",
    ".......KKfffgggKKKKKKKsssssKGGgggfffffKK............",
    "......KKKfffgggggGGKKKKKgGGGGggggfffffKKK...........",
    "......KKfffgggggggGGYYYGGGGgggggfffffffKKKK.........",
    "......KKfffgghgggggHYYYGGHggggggffffffffKKKKK.......",
    ".....KKKffggghhggggHYYYGGHggggggffffffffffKKKK......",
    ".....KKfffgghhhhhggHHGGGHHggggggffffffffffffKKKK....",
    ".....KKffggghhhhhhggHHHHHggggggffffffffffffffKKKKK..",
    "....KKKffgghhhhhhhgggHHHgggggggffffffffffffffffKKKK.",
    "....KKffggghhhhhhhgggggggggggggffffffffffffffffffKKK",
    "...KKKffgghhhhhhhgggggggggggggggffffffffffffffffffKK",
    "...KKffggghhhhhhhgggggggggggggggfffffffffffffffffKKK",
    "...KKffgghhhhhhhhggggggggggggggggffffffffffffffffKK.",
    "..KKKfggghhhhhhhhggggggggggggggggfffffffffffffffKKK.",
    "..KKffgghhhhhhhhgggggggggggggggggfKffffffffffffKKK..",
    "..KKfffggghhhhhhggggggggggggggggggfKKKKffffffffKK...",
    "..KKKfffGGGGGGGhggggggggggggggggggfKKKKKKKKfffKKK...",
    "...KKKffGGGGGGGGGGGGGGGGGGGggggggggfKKKKKKKKKKKK....",
    "....KKKffffgggGGGGGGGGGGGGGGGGGGGGgfKK....KKKKK.....",
    ".....KKfffffggggggggggggffGGGGGGGGffKKK.............",
    ".....KKKfffffffffffffffffffffffffffffKK.............",
    "......KKKffffffffffffffffffffffffffffKK.............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const hands = { x: 10, y: 34, rows: [
    "...................................KKKKK.....",
    ".................................KKgggggK....",
    "......KKKKK.....................KhhhhhhhgK...",
    "....KKgggggKK..................KhhhhhhhhhgK..",
    "...KiiiiihhggKKKKKK............KhhhhhhhhhggK.",
    "..KiiiiiiihhgtttttsKK.........KhtttsshhhhhgK.",
    ".KhiiiiiiihtttttttttsK.......KtttttttshhhhgfK",
    "KhhiiiiiiitttttttttttsK.....KtttttttttshhhgfK",
    "KhhhiiiiihtttttttttttsHK....KtttttttttsHhggfK",
    "KhhhhhhhhhtttttttttttsHK....KtttttttttsHhgfK.",
    "KfhhhhhhhhHtttttttttsHHK....KHtttttttsHHgffK.",
    ".KfhhhhhhhhHHtttttsHHHK......KHHtttssHHgffK..",
    ".KffhhhhhhhgHHHHHHHHHK........KHHHHHHHfffK...",
    "..KfffgggggfffKHHHKKK..........KKHHHfffKK....",
    "...KfffffffffK.KKK...............KKKKKK......",
    "....KKKfffKKK................................",
    ".......KKK..................................."
  ] };

  const crystal = { x: 24, y: 22, rows: [
    "..........KKKKK..........",
    ".......KKKbbbbbKKK.......",
    "......KbcccccccbbbK......",
    "....KKcdddddddcccbbK.....",
    "...KcdnnndddddddcccbK....",
    "...KnnnnWWndddddddcbbK...",
    "..KnnnnWWWnndddddddcbbK..",
    ".KcnnnWWWnnndddddddXcbaK.",
    ".KcnnWWWnnnnddddddddcbbK.",
    ".KcdnWWnnnndddddddddcbbK.",
    "KaXdddnnndddddddddddXbbaK",
    "KaXXdddddddddddddddXXbbaK",
    "KaXXdddddddddddddddXXbbaK",
    "KacXXdddddddddddddXXcbbaK",
    "KabXXXXdddddddddXXXXbbbaK",
    ".KaXXXXXXdddddXXXXXXbbaK.",
    ".KabXXXXXXXXXXXzzzXbbbaK.",
    ".KaabXXXXXXXXXXzzzbbbaaK.",
    "..KaabbXXXXXXXXXbbbbaaK..",
    "...KaabbbXXXXXbbbbbaaK...",
    "....KaabbbbbbbbbbbaaK....",
    ".....KaaaabbbbbaaaaK.....",
    "......KaaaaaaaaaaaK......",
    ".......KKKaaaaaKKK.......",
    "..........KKKKK.........."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rise = -Math.round(3 + 3 * Math.sin(t * Math.PI / 24));
    paint(reader);
    paint(hands);
    paint(crystal, 0, rise);
    const k = t % 24;
    const x = 30 + Math.round(12 * k / 23);
    const y = 36 + rise - Math.round(6 * k / 23);
    shine(x, y, Math.round(1 + 3 * Math.sin(Math.PI * k / 24)));
    return canvas;
  };
})();
return fortuneteller_16bit;
},
function(){
const chestnutimp_16bit = (() => {
  // いがぐり小僧　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const nut = { x: 6, y: 4, rows: [
    ".....................K...................",
    "....................KJK..................",
    "...................KJJJK.................",
    "..................KJJJJK.................",
    ".................KJJJJTJK................",
    "................KJJJJTTJK................",
    "................KJJJTTJJJK...............",
    "...............KJJJTTTJJJK...............",
    "..............KJJJTTTJJJJJK..............",
    "............KKJJJTTTTJJJJJK..............",
    "..........KKOJJJTTTTTTJJJJJKK............",
    "........KKOOJJJTTTTTTTTJJJJJJKK..........",
    ".......KOOOJJJTTTTTTTTTTJJJJJJJK.........",
    ".....KKOOTJJJTTTTTTTTTTTTJJJJJJJK........",
    "....KOOOJJJJTTTTOOOOOOOTTTJJJJJJJK.......",
    "....KOOJJJJTOOOOOOOOOOOOOOOJJJJJJJK......",
    "...KOOJJJJOOOOOOOOOOOOOOOOOOOJJJJJJK.....",
    "..KOOJJJOOOOOOOOOOOOOOOOOOOOOOOOJJJK.....",
    "..KOJJJOOOOOOOOOOOOOOOOOOOOOOOOOJJJJK....",
    ".KOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKOJJJK....",
    ".KOOOOOOOOOOOOOOKKKOOOOOOOOOKKWWKOJJJK...",
    ".KOOOOOOOOOOOOOKKWWKOOOOOOOOKKWWKOOJJK...",
    ".KOOOOOOOOOOOOOKKWWKOOOOOOOOKKKKKOOJJK...",
    "KHOOOOOOOOOOOOOKKKKKOOOOOOOOKKKKKOOJJHK..",
    "KHOOOOOOOOOOOOOKKKKKOOOOOOOOKHHHKOOOJHK..",
    "KHOOOOOOOOOOOOOKHHHKOOOOOOOOOKKKOOOOJHK..",
    "KHJOOOOOOOPPPPPOKKKOOOHHHOOOOOPPPPPOJHK..",
    "KHJOOOOOOOPPPPPOOOOOOHHHHHOOOOPPPPPJJHK..",
    ".KJJOOOOOOOOOOOOOOOOHHHHHHHOOOOOOOOJJK...",
    ".KHJOOOOOOOOOOOIIIIIHRRRRRHOOOOOOOOJHK...",
    ".KHJJOOOOOIIIIIIIIIIIRRRRRIIIOOOOOJJHK...",
    "..KHJJOOIIIIIIIIIIIIIIHHHIIIIIIOOJJHK....",
    "..KHJJIIIIIIIIIIIIIIIIIIIIIIIIIIIJJHK....",
    "...KHJIIIIIIIIIIIIIIIIIIIIIIIIIIIJHK.....",
    "...KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHK.....",
    "....KHIIIIIIIIIIIIIIIIIIIIIIIIIIIHK......",
    ".....KIIIIIIIIIIIIIIIIIIIIIIIIIIIK.......",
    ".....KKHIIIIIIIIIIIIIIIIIIIIIIIHEEKKK....",
    "....KRRRRHIIIIIIIIIIIIIIIIIIIHRRRRREEK...",
    "...KRPPPPPHHHHHIIIIIIIIIHHHHHPPPPRRREEK..",
    "..KRRPPPPPPPPHHHHHHHHHHHHHPPPPPPPRRRREEK.",
    ".KMRRPPPPPPPPPRRRHHHHHRRPPPPPPPPPRRRREEMK",
    ".KMRRRRRRRRRRRRRRREEMMRRRRRRRRRRRRRRREEMK",
    ".KMMRRRRRRRRRRRRREEMMMMRRRRRRRRRRRRREEMMK",
    "..KMMRRRRRRRRRRREEMMKKMMRRRRRRRRRRREEMMK.",
    "...KMMMMEEEEEEEMMMMK..KMMMMEEEEEEEMMMMK..",
    "....KKMMMMMMMMMMMKK....KKMMMMMMMMMMMKK...",
    "......KKKMMMMMKKK........KKKMMMMMKKK.....",
    ".........KKKKK..............KKKKK........"
  ] };

  const left = { x: -1, y: 2, rows: [
    "........................K.....",
    ".......................KVK....",
    "......................KVVVK...",
    "............KK.......KVVVVK...",
    "...........KVVKK.....KVVVVVK..",
    "...........KVVVVKK..KVVNVVVK..",
    "...........KVVVVVVKKVVVNVVVVK.",
    "............KVNVVVVVVVNNNVVVK.",
    "............KVNNNVVVVVNNNVVVVK",
    "............KVVNNNVVVNNNUVVVVK",
    "......KK....KVVNNNNNVNNUUVVVK.",
    ".....KVVKKKK.KVNNNNNNNUUNNVVK.",
    ".....KVVVVVVKKVNLLNNNNUUNNVK..",
    "......KVVNNVVVVVLLLNNUUUNNVK..",
    "......KVVVNNNNNVNLLNUUUUNVVK..",
    ".......KVVNNNNNNNLLLUUUNNVK...",
    ".......KVVVNNNNNNNLLLUUNVVK...",
    ".......KVVVNNUUNNNNLLUUNVK....",
    ".KKKKKKKKVVVNNUUUNULLLUVVK....",
    "KVVVVVVVVVVVNNNUUUUULLNVVK....",
    ".KVVVVVVVVNNNNNUUUUUUUVVVVK...",
    "..KVVNNNNUUULLUUUUUUUUVVVVK...",
    "...KVVNNNNUULLLLUUUUUUNVVVVK..",
    "....KVVVNNNNULLLLLUUUNNVVVVK..",
    ".....KVVVNNNNNULLLLLUNNNVVVVK.",
    ".....KKVVVNNNNNNULLLUUNNVVVVK.",
    "...KKVVVVVVNNUUUUUUUUUUNNVVK..",
    "..KVVVVNNNNUUUUUUUUUUUUUNVVK..",
    ".KVVVNNNNNNNUUUUUUUUUUUUVVK...",
    "..KVVVVNNNNNNNUUUUUUUUUNVVK...",
    "...KKVVVVVNNNNNNUUUUUUUNVK....",
    ".....KVVVVNNNNNNNUUUUUUVVK....",
    "......KKVVNNNNNUUUUUUUUVK.....",
    "......KVVNNNNUUUUUUUUUNVK.....",
    "......KVNNNNNNUUUUUUUUVK......",
    ".....KVVNNNNNNNNUUUUUUVK......",
    "....KVVNNNNNNNNNNUUUUUVK......",
    "....KVVVVVVVVVVNNNUUUVVK......",
    "...KVVVVVVVVVVVVNNNNUVVK......",
    "....KKKKKKKKKVVVVNNNNVK.......",
    "...........KVVVVVVNNVVK.......",
    "...........KVVVVVVVNVVK.......",
    "..........KVVVVVVVVVVVK.......",
    "..........KVVVVVVVVVVVK.......",
    "...........KKKKKKKKKKK........"
  ] };

  const right = { x: 24, y: 3, rows: [
    "................K............",
    "..K............KVK...........",
    ".KVKK.........KVVK...........",
    ".KVVVK.......KVVVK...........",
    "..KVVVKK....KVVVVK...........",
    "..KVVVVVKK.KVVVNVK...........",
    "...KVVNVVVKVVVNNVK...........",
    "...KVVVNVVVVVNNVK............",
    "....KVVNNVVVNNUVK....KK......",
    "....KVVVNNVNNUUVKKKKKVVK.....",
    "....KVVVNNNNUUVVKVVVVVVK.....",
    "...KVVVNNNUUUUVVVVVVVVK......",
    "...KVVVNNUUUUUVVVVVNNVK......",
    "..KVVVNNUUUUUUVNNNNNVVK......",
    "..KVVVNNUUUUUNNNNNNNVK.......",
    ".KVVVNNNUUUULLNNNNNVVK.......",
    ".KVVVNNNUUULLLNNNUNVVK.......",
    "KVVVNNNUUUULLNNUUUVVKKKKKKKK.",
    ".KVVVNNUUULLLUUUUNVVVVVVVVVVK",
    ".KVVVNNUULLLUUUUUNNNVVVVVVVK.",
    "..KVVVNNULLUUUUUNNNNNNNNNVVK.",
    "..KVVVNNUUUUUUUULLNNNNNNVVK..",
    "...KVVVNNUUUUUULLLNNNNVVVK...",
    "...KVVVNNNUUULLLLNNNNVVVK....",
    "....KVVVNNUULLLLNNNVVVVVK....",
    "....KVVVNNNULLUUUNNNVVVK.....",
    "...KVVVVNNNNUUUUUUNNNVVVK....",
    "...KVVVNNUUNUUUUUUUNNNNVK....",
    "...KVVVNNUUUUUUUUUUUNNNNVK...",
    "..KVVVNNNUUUNNNNNNUUUNNNNVK..",
    "..KVVVNNUUUUNNNNNNNNNNNVVVK..",
    ".KVVVNNNUUUNNNNNNNNVVVVVVVVK.",
    ".KVVVNNNUUUNNNNNNNVVVVVVKKK..",
    ".KVVNNNNUUNNNNNNNNNVVKKK.....",
    ".KVVNNNNUUNNNNNNNNNVVK.......",
    "..KVVNNUUNNNVNNNNNNNVVK......",
    "..KVVNNUUNNNVVVVVNNNVVK......",
    "..KVVNNUNNNNVVVVVVVVVVK......",
    "..KVVNNNNNNNVVKKKVVVVVK......",
    "..KVVVNNNNNNVVK..KKKKK.......",
    "..KVVVNNNNVVVVK..............",
    "...KVVNNVVVVVVK..............",
    "...KVVVVVVVKKK...............",
    "...KVVVKKKK..................",
    "....KKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const age = (t + 14) % 36;
    const y = -Math.round(Math.max(0, (age - 4) * (21 - age) / 9));
    const open = Math.min(1, Math.max(0, Math.min(age - 6, 32 - age) / 4));
    paint(nut, 0, y);
    for (const husk of [left, right]) {
      const width = husk.rows[0].length - Math.round((husk === left ? 8 : 11) * open);
      const x = husk.x + (husk === left ? -3 : 15) * open;
      husk.rows.forEach((row, j) => {
        for (let i = 0; i < width; i++) {
          const index = Math.round(i * (row.length - 1) / (width - 1));
          dot(Math.round(x) + i, husk.y + j + y, row[index]);
        }
      });
    }
    return canvas;
  };
})();
return chestnutimp_16bit;
},
function(){
const kangaroo_16bit = (() => {
  // 親子のカンガルー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", p: "#ff90b5"
  };

  const parent = { x: -2, y: -4, rows: [
    "........................................KKKK............",
    ".................KKKKKK................KKKKKKK..........",
    "................KKKKKKKKKKK............KKHHKKKKK........",
    "................KKHHHHKKKKKK..........KKKHHHHKKKK.......",
    "................KKHHTHHHHHKKK.........KKHHHppHHKK.......",
    "................KKHHTTTHHHHKKK.......KKKHHHppHHKK.......",
    "................KKKHTTTTTHHHKK.......KKHHHpppHHKK.......",
    ".................KKHTTppTTHHKKK..KKKKKKHHHppHHKKK.......",
    ".................KKHTTpppTTHHKKKKKKKKKHHHHppHHKK........",
    ".................KKHHTTpppTTHHKKKKJJJJJHHpppHHKK........",
    ".................KKKHHTTpppTTHHOOOOOOOOOJJpHHHKK........",
    "..................KKKHHTTpppTOOOOOOOOOOOOOJJHKKK........",
    "...................KKKHHTTppOOTTTTTTTOOOOOOJJKKK........",
    "....................KKKHTTTOOTTTTTTTTTOOOOOOJJKK........",
    ".....................KKHHTTOTTTTTTTTTTTOOOOOJJKKK.......",
    ".....................KKKHHOOTTTTTTTTKKKOOOOOOKJKK.......",
    "......................KKKHOOTTTTTTTKKWWKOOOOWWKKKK......",
    ".......................KKHOOOTTTTTTKKWWKOOOOWWKHKKKKK...",
    ".......................KKHOOOOTTTTTKKKKKOIIIKHKHKKKKKK..",
    ".......................KKHOOOOOOOOOKHHHKIIIIIKIIIDDDKKK.",
    ".......................KKHJOOOOOOOOOKKKIIIIIIIIIHHHHHKKK",
    ".......................KKHJOOOOOOOOIIIIIIIIIIIIKHHHHHKKK",
    ".......................KKKHJOOPPPPPIIIIIIIIIIIIIHHHHHKKK",
    "........................KKHJJOPPPPPIIIIIIIIIIIIIIKKKIKK.",
    "........................KKKHJJJOOOIIIIIIIIIIIIIIIIIIIKK.",
    "........................KKKHHJJJJJJIIIIIIIIHHHHHIIIIKKK.",
    ".......................KKKJOHHHJJJJJIIIIIIIIIIIIIIIKKK..",
    "......................KKKOOTTTHHHHJJJJIIIIIIIIIIIKKKK...",
    ".....................KKKOOTTTTTHHHHHHHHHHIIIIIKKKKKK....",
    ".....................KKHOTTTTTTIIIHHHHHIIIIIKKKKKK......",
    "....................KKKOOTTTTTIIIIIIIIIIIIIIIKK.........",
    "....................KKHOTTTTTTIIIIIIIIIIIIIIIKK.........",
    "....................KKOOOTTTTTIIIIIIIIIIIIIIIKKK........",
    "...................KKKOOOTTTTIIIIIIIIIIIIIIIIIKK........",
    "..................KKKHOOOOOJTIIIIIIIIIIIIIIIIIKK........",
    ".................KKKOOOOOOOOOJIIIIIIIIIIIIIIIIKK........",
    "................KKKOOOOOOOOOOOJJIIIIIIIIIIIIIIKK........",
    "...............KKKOOOOOOOOOOOOOJHIIIIIIIIIIIIIKK........",
    "...............KKOOOOOOOOOOOOOOOJIIIIIIIIIIIIHKK........",
    "...............KKOOOOOOOOOOOOOOOJJIIIIIIIIIIIKKK........",
    "..............KKKOOOOOOOOOOOOOOOJJIIIIIIIIIIIKK.........",
    "..............KKHOOOOOOOOOOOOOOOJJHIIIIIIIIIHKK.........",
    "..............KKHOOOOOOOOOOOOOOOJJHIIIIIIIIIKKK.........",
    "..............KKHOOOOOOOOOOOOOOOJJHIIIIIIIIHKK..........",
    "............KKKKHOOOOOOOOOOOOOOOJJHIIIIIIHHKKK..........",
    "........KKKKKKKKHJOOOOOOOOOOOOOJJJHJIIIHHHKKK...........",
    "....KKKKKKKKKHHHHHJOOOOOOOOOOOJJJHJJHHHHHKKKKKKKKKK.....",
    ".KKKKKKKKHHHHHHOOHHJOOOOOOOOOJJJHHHHHHHKKKKKKKKKKKKK....",
    "KKKKKHHHHHHOOOOOOOHJJJOOOOOJJJJJHHHHKKJJJJJJJJJJJJKKK...",
    "KKHHHHOOOOOOOOOOOOHHHJJJJJJJJJJJJJJJKJTTTTTTTTTHTJJKKK..",
    "KKKOOOOOOOOOOOOOOOOHHHHJTTTTTTTTHTTJHTTTTTTTTTTHTTJHKK..",
    ".KKKHHHHOOOOOOOHHHHHHHJTTTTTTTTTHTTTHJTTTTTTTTTHTJJHKK..",
    "..KKKKHHHHHHHHHHHHHKKKHJTTTTTTTTHTTJJHJJJJJJJJJHJJHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKHJJJJJJJJHJJJHKHHHHHHHHHHHHKKK...",
    ".....KKKKKKKKKKKKKKK.KKKHHHHHHHHHHHHKKKKKKKKKKKKKKKK....",
    "......................KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".......................KKKKKKKKKKKKKK..................."
  ] };

  const joey = { x: 31, y: 21, rows: [
    "...............K.....",
    "..............KHK....",
    "...K.........KHTHK...",
    "..KHK........KHTHK...",
    ".KHTHK..KKKKKHTTTHK..",
    ".KHTHKKKJJJJJHTTTHK..",
    "KHTTTOTTTTTOOOJJTHK..",
    "KHTTOTTTTTTTOOOJJK...",
    "KHTOTTTTTTTTTOOKJJK..",
    ".KHOOTTTTKTTOOKKKJK..",
    ".KOOOOTTKKKOIIIKOJHK.",
    ".KHOOOOOOKIIIIIIKKKK.",
    ".KHOOOOOOIIIIIIKKKKKK",
    "..KHOOOOIIIIIIIIKKKK.",
    "..KHHOOOOIIIIIIIIIK..",
    "...KHHHHJIIIIIIIIIK..",
    "....KKHHHHHHIIIKKK...",
    "......KKHHHHHKK......",
    "........KKKKK........"
  ] };

  const pouch = { x: 21, y: 25, rows: [
    "....KKKKK......................",
    "..KKTTTJJK.....................",
    ".KTTTTTTTJK....................",
    "KTTTTTTTTTJK...................",
    "KTTTTTTTTTJHKK.................",
    "KTTTTTTTTTTTTTK................",
    "KHTTTTTTTTTTTTTKK..............",
    ".KHHTTTHTTTTTTTHJKKK...........",
    "..KHHHHHTTTTTTTHGGGGKKKK.......",
    "...KKHHHHTTTTTHHGGGGGGGGKKKK...",
    ".....KKKHHHHHHHIIIIGGGGGGGGGKK.",
    "........KTHHHIIIIIIIIIIGGGGGGGK",
    "........KTTTIIIIIIIIIIIIIIIGGGK",
    "........KJTTTIIIIIIIIIIIIIITJK.",
    "........KJTTTIIIIIIIIIIIIITJJK.",
    ".........KJTTTIIIIIIIIIIIITJK..",
    ".........KJTTTIIIIIIIIIIITJJK..",
    ".........KJJTTTTTTTIIIIITJJK...",
    "..........KJJJTTTTTTTTTJJJJK...",
    "...........KKJJJTTTJJJJJJKK....",
    ".............KKJJJJJJJJKK......",
    "...............KKJJJKKK........",
    ".................KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const jump = Math.round(Math.max(0, (t - 6) * (24 - t) / 14));
    const y = -jump;
    const peek = Math.min(1, Math.max(0, Math.min(t - 13, 42 - t) / 6));
    paint(parent, 0, y);
    if (peek > 0) paint(joey, 0, y + Math.round((1 - peek) * 7));
    paint(pouch, 0, y);
    return canvas;
  };
})();
return kangaroo_16bit;
},
function(){
const starring_16bit = (() => {
  // 双星の指輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", m: "#981859", p: "#ff90b5"
  };

  const ring = { x: 2, y: 10, rows: [
    "...................KKKKKKKKK...................",
    "...............KKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKYYYYYYYKKKKKKK.............",
    "...........KKKKKGYYYYYYYYYYYYYGKKKKK...........",
    ".........KKKKKGYYYYYGGGGGGGYYYYYGKKKKK.........",
    "........KKKKGYYYYGGGGGGGGGGGGGYYYYGKKKK........",
    ".......KKKHGYYYGGGGGGGGGGGGGGGGGYYYGHKKK.......",
    "......KKKHGYYYGGGGGGOOOOOOOGGGGGGYYYGHKKK......",
    ".....KKKOGYYGGGGGOOOOOOOOOOOOOGGGGGYYGOKKK.....",
    "....KKKHGYYGGGGOOOOOOHHHHHOOOOOOGGGGYYGHKKK....",
    "....KKHGYYYGGGOOOOHHHHHHHHHHHOOOOGGGYYYGHKK....",
    "...KKKOGYYGGGOOOHHHHHKKKKKHHHHHOOOGGGYYGOKKK...",
    "..KKKHGYYGGGOOHHHHKKKKKKKKKKKHHHHOOGGGYYGHKKK..",
    "..KKHOGYYGGOOHHHKKKKKK...KKKKKKHHHOOGGYYGOHKK..",
    "..KKHGYYGGGOOHHKKKK.........KKKKHHOOGGGYYGHKK..",
    ".KKKOGYYGGOOHHKKK.............KKKHHOOGGYYGOKKK.",
    ".KKHOGYYGGOHHKKK...............KKKHHOGGYYGOHKK.",
    ".KKHGYYGGGOHKKK.................KKKHOGGGYYGHKK.",
    "KKKOGYYGGOOHKK...................KKHOOGGYYGOKKK",
    "KKHOGYYGGOHHKK...................KKHHOGGYYGOHKK",
    "KKHOGYYGGOHKKK...................KKKHOGGYYGOHKK",
    "KKHOGYYGGOHKK.....................KKHOGGYYGOHKK",
    "KKHOGYYGGOHKK.....................KKHOGGYYGOHKK",
    "KKHOGYYGGGHKK.....................KKHGGGYYGOHKK",
    "KKHOOGYYGGOKKK...................KKKOGGYYGOOHKK",
    "KKHHOGYYGGOHKK...................KKHOGGYYGOHHKK",
    "KKKHOIIYGGGHKK...................KKHGGGYYGOHKKK",
    ".KKHOIIIYGGOKKK.................KKKOGGYYGOOHKK.",
    ".KKHHOIIYGGGOKKK...............KKKOGGGYYGOHHKK.",
    ".KKKHOIIIYGGGHKKK.............KKKHGGGYYGOOHKKK.",
    "..KKHHOIIIYGGGHKKKK.........KKKKHGGGYYYGOHHKK..",
    "..KKHHOOIIIGGGGOKKKKKK...KKKKKKOGGGGYYGOOHHKK..",
    "..KKKHHOOIIYGGGGGOKKKKKKKKKKKOGGGGGYYGOOHHKKK..",
    "...KKKHHOIIIYYGGGGGGOKKKKKOGGGGGGYYYIIIHHKKK...",
    "....KKHHOOIIYYYGGGGGGGGGGGGGGGGGYYIIIIIHHKK....",
    "....KKKHHHOOGYYYYGGGGGGGGGGGGGYYIIIIIHHHKKK....",
    ".....KKKHHHOOOGYYYYYGGGGGGGYYYIIIIIOHHHKKK.....",
    "......KKKHHHOOOOGYYYYYYYYYYYIIIIIOOHHHKKK......",
    ".......KKKHHHHOOOOOOYYYYYYYOIIIOOHHHHKKK.......",
    "........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK........",
    ".........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK.........",
    "...........KKKKKHHHHHHHHHHHHHHHKKKKK...........",
    ".............KKKKKKKHHHHHHHKKKKKKK.............",
    "...............KKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKK..................."
  ] };

  const stones = { x: 3, y: -1, rows: [
    "...................K...............................",
    "..................KHK..............................",
    ".................KHGHK.............................",
    ".................KHGGK.............................",
    "................KHGGGHK............................",
    "................KHGGGGK............................",
    "...............KHGGaGGHK...........................",
    "..............KHHGanaGGK...........................",
    "..............KHGGancGGHK............K.............",
    ".............KHHGanncaGGK...........KHK............",
    "........KKKKKKHGGannccGGHKKKKK......KHHK...........",
    ".KKKKKKKHHHHHHHGannnccaGGHHHHHKKKKKKHGHK...........",
    "KHHHHHHHHGGGGGGGannncccGGGGGGHHHHHHHHGGHK..........",
    ".KHGGGGGGGGGaaaannnncccaaaaGGGGGGGGHGmGHK..........",
    "..KHGGGannnnnnnnnnnncccccccccccaGGHHGpGGHK.........",
    "...KHGGGacnnnnnnnnnnccccccccccaGGHHHGpmGHKKKKKKKKK.",
    "....KHHGGacccnnnnnnnccccccHHHHHHHHHGmppGGHHHHHHHHHK",
    ".....KHHGGaccccnnnnncccccccHGGGGGGGGpppmGGGGGGGGHK.",
    "......KHHGGGaccccdddbcccccaGHGGmmmmmppppmmmmmmGHK..",
    ".......KHHHGGadddddbbbbbaaGHHHGGppppppppppppmGHK...",
    "........KHHHGaddddcbbbbbaGHHHHHGGmppppppppmmGHK....",
    ".........KHHGadddccbbbbbbGHHKKHHGGmmpppmmmGGHK.....",
    ".........KHGGdddcccbbbbbbaGHK.KHGGmmmmmmmGGHK......",
    ".........KHGGddccccabbbbbaGHK.KHGGmmmmmmmGGHK......",
    "........KHHGadcccaaGaabbbaGHHKKHGmmmmGmmmmGHK......",
    "........KHHGacccaGGGGGabbbGHHKKGGmmmGHGmmmGGK......",
    "........KHGGcccaGGGHGGGaabaGHKHGGmGHHHHHGmGGHK.....",
    "........KHGGcaaGGHHHHHGGaaaGHKHGGGHHKKKHHGGGHK.....",
    ".......KHHGGaGGHHHHKHHHGGGaGHKHGHHKK...KKHHGHK.....",
    ".......KHHGGGGHHHKK.KKHHHGGGHKHHKK.......KKHHK.....",
    ".......KHGGGHHHKK.....KKHHGGGHKK...........KK......",
    ".......KHGHHHKK.........KHHHGHK....................",
    "......KHHHHKK............KKHHHK....................",
    "......KHHKK................KKHK....................",
    ".......KK....................K....................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(ring);
    paint(stones);
    const progress = (1 - Math.cos(t * Math.PI / 24)) / 2;
    const x = Math.round(21 + progress * 19);
    const y = Math.round(15 + progress * 4 - 5 * Math.sin(progress * Math.PI));
    shine(x, y, 3);
    if (t > 11 && t < 30) {
      const a = Math.PI * (t - 11) / 19;
      shine(25 - Math.round(17 * Math.cos(a)), 32 + Math.round(16 * Math.sin(a)), 2, "F");
    }
    return canvas;
  };
})();
return starring_16bit;
},
function(){
const yakitori_16bit = (() => {
  // 屋台の焼き鳥　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", V: "#154336", U: "#4db349", L: "#adec55"
  };

  const rear = { x: -1, y: 0, rows: [
    ".................................KKKKKKK.....",
    "...............................KKKKKKKKKKKKK.",
    "..............................KKKKJJJJJKKKKKK",
    ".............................KKKOOOOOOOJIHHKK",
    ".............................KKOOIIIIOOOJHHKK",
    "............................KKKOOIIIIOOOJJHKK",
    "..........................KKKKOOOOOOOOOOOJKKK",
    "........................KKKKKKOOOOOOOOOOOJHKK",
    ".......................KKKKJJJOOOOOOOOOOOJHKK",
    "......................KKKJOOOOHOOOOOOOOOJJHKK",
    ".....................KKKOTTIITOOOOOOOOOOJHKKK",
    ".....................KKOTTIIITTHOOOOOOOJHHKK.",
    "....................KKKOTIIITTTOHHJJJJJHHKKK.",
    "....................KKOOIIITTTTOOHHHHHHHKKK..",
    "....................KKOIIITTTHHOOOOHHHKKKK...",
    "....................KKOIIOOOOHHHOOOJHKKKK....",
    "....................KKHOOOOOOOHHHOJJHKK......",
    "..................KKKKKOOOOOOOOHHHJHKKK......",
    ".................KKKKKKHOOOOOOOOHHHHKK.......",
    ".................KKLUUVHHJOOOOOJJHHHKK.......",
    ".................KKULUUVHHHJJJJJHHHKKK.......",
    "..............KKKKKUULUUVHHHHHHHHHKKK........",
    "............KKKKKKKVUULUUVVKHHHKKKKK.........",
    "...........KKKKJJJJVVUULLUUVVKKKKKK..........",
    "..........KKKTTTTTOOVVUUULUUVVKKK............",
    ".........KKKTTTTTTTOOVVUUULUUVVKKK...........",
    "........KKKOTTTTTTTOOOVVVUULUUVVKK...........",
    "........KKOOTTTTTTTOOOOVVVUUUUVVKK...........",
    "........KKOOOTTTTTOOOOOJHVVUUUVVKK...........",
    "........KKOOOOHHOOOOOOOJHKVVVVVVKK...........",
    "........KKHOOOHHHOOOOOJJHKKVVVVVKK...........",
    "........KKKHOOOHHHOOOJJHKKKKKKKKKK...........",
    ".........KKHHOOOHHHOJJHHKKKKKKKKK............",
    ".........KKHHHHJJHHHHHHHKK...................",
    "........KKKIHHHHHHHHHHHKKK...................",
    ".......KKKIHHHJJHHHJJHKKK....................",
    "......KKKIHHHHHHHHHHHKKK.....................",
    "......KKIHHHHKKKKKKKKKK......................",
    ".....KKKIHHHKKKKKKKKKK.......................",
    "....KKKIHHHKKK...............................",
    "...KKKIHHHHKK................................",
    "..KKKIHHHHKKK................................",
    ".KKKIHHHHKKK.................................",
    "KKKIHHHHKKK..................................",
    "KKIHHHHKKK...................................",
    "KKHHHHKKK....................................",
    "KKHHHKKK.....................................",
    "KKKKKKK......................................",
    ".KKKKK......................................."
  ] };

  const spit = { x: 9, y: 8, rows: [
    "...........................................KKK.",
    "..........................................KGHHK",
    ".........................................KGHHHK",
    "........................................KGHHHHK",
    ".......................................KGHHHHK.",
    "......................................KGHHHHK..",
    ".....................................KGHHHHK...",
    "....................................KGHHHHK....",
    "...................................KGHHHHK.....",
    "..................................KGHHHHK......",
    ".................................KGHHHHK.......",
    "................................KGHHHHK........",
    "................................KGHHHK.........",
    "...............................KGHHHK..........",
    "..............................KGHHHHK..........",
    ".............................KGHHHHK...........",
    "............................KGHHHHK............",
    "...........................KGHHHHK.............",
    "..........................KGHHHHK..............",
    ".........................KGHHHHK...............",
    "........................KGHHHHK................",
    ".......................KGHHHHK.................",
    "......................KGHHHHK..................",
    ".....................KGHHHHK...................",
    "....................KGHHHHK....................",
    "...................KGHHHHK.....................",
    "..................KGHHHHK......................",
    ".................KGHHHHK.......................",
    "................KGHHHHK........................",
    "...............KGHHHHK.........................",
    "..............KGHHHHK..........................",
    ".............KGHHHHK...........................",
    "............KGHHHHK............................",
    "...........KGHHHHK.............................",
    "...........KGHHHK..............................",
    "..........KGHHHK...............................",
    ".........KGHHHHK...............................",
    "........KGHHHHK................................",
    ".......KGHHHHK.................................",
    "......KGHHHHK..................................",
    ".....KGHHHHK...................................",
    "....KGHHHHK....................................",
    "...KGHHHHK.....................................",
    "..KGHHHHK......................................",
    ".KGHHHHK.......................................",
    "KGHHHHK........................................",
    "KHHHHK.........................................",
    "KHHHK..........................................",
    ".KKK..........................................."
  ] };

  const upper = { x: 16, y: 8, rows: [
    ".............................KKKKK......",
    "...........................KKJJJJJKK....",
    "..........................KJOOOOOJJJK...",
    ".........................KOTTIITOOOJJK..",
    "........................KOTIIIITTOOOJHK.",
    "........................KOIIIITJTOOOJJK.",
    ".......................KOOIITTTTJOOOOJK.",
    ".......................KOOOTTTTTOJOOOJHK",
    ".......................KOOOOHHOOOOJOOJHK",
    ".......................KHOOOHHHOOOOJJJHK",
    "...................KKKKKKOOOOHHHOOOOJHK.",
    ".................KKJJJJJKHOOOOHHHOOJJHK.",
    "................KJOOOOOJJHHJOOOHHHJJHHK.",
    "...............KOTTIITOOOJHHHJJJHHHHHK..",
    "..............KOTIIIITTOOOJHHHHHHHHHK...",
    "..............KOIIIITJTOOOJJKKHHHKKK....",
    ".............KOOIITTTTJOOOOJK.KKK.......",
    ".............KOOOTTTTTOJOOOJHK..........",
    ".............KOOOOHHOOOOJOOJHK..........",
    ".........KKKKKHOOOHHHOOOOJJJHK..........",
    "........KUUUVVKOOOOHHHOOOOJHK...........",
    "........KUIUUVVHOOOOHHHOOJJHK...........",
    "........KUUILUVVHJOOOHHHJJHHK...........",
    "......KKKVULILUVVHHJJJHHHHHK............",
    "....KKJJJVVULILUVVHHHHHHHHK.............",
    "...KJOOOOOVVULILUVVKHHHKKK..............",
    "..KOTTIITOOVVULLLUVVKKK.................",
    ".KOTIIIITTOOVVULLLUVVK..................",
    ".KOIIIITJTOOOVVULLLUVVK.................",
    "KOOIITTTTJOOOOVVULLUVVK.................",
    "KOOOTTTTTOJOOOJVVUUUVVK.................",
    "KOOOOHHOOOOJOOJHVVVVVVK.................",
    "KHOOOHHHOOOOJJJHKVVVVVK.................",
    ".KOOOOHHHOOOOJHK.KKKKK..................",
    ".KHOOOOHHHOOJJHK........................",
    ".KHHJOOOHHHJJHHK........................",
    "..KHHHJJJHHHHHK.........................",
    "...KHHHHHHHHHK..........................",
    "....KKKHHHKKK...........................",
    ".......KKK.............................."
  ] };

  const lower = { x: 16, y: 8, rows: [
    ".............................KKKKK......",
    "...........................KKJJJJJKK....",
    "..........................KJOOOOOJJJK...",
    ".........................KOIIIIIOOOJJK..",
    "........................KOIIIIIIIHOOJHK.",
    "........................KOIHHIIITTHTTJK.",
    ".......................KOOIHHHIITTTHTJK.",
    ".......................KOOOIHHHIOOOOHJHK",
    ".......................KOOOOOHHHOOOOOJHK",
    ".......................KHOOOOOHHHOOOJJHK",
    "...................KKKKKKOOOOOOHHHOOJHK.",
    ".................KKJJJJJKHOOOOOOHHHJJHK.",
    "................KJOOOOOJJHHJOOOOOHHJHHK.",
    "...............KOIIIIIOOOJHHHJJJJJHHHK..",
    "..............KOIIIIIIIHOOJHHHHHHHHHK...",
    "..............KOIHHIIITTHTTJKKHHHKKK....",
    ".............KOOIHHHIITTTHTJK.KKK.......",
    ".............KOOOIHHHIOOOOHJHK..........",
    ".............KOOOOOHHHOOOOOJHK..........",
    ".........KKKKKHOOOOOHHHOOOJJHK..........",
    "........KUUUVVKOOOOOOHHHOOJHK...........",
    "........KUIUUVVHOOOOOOHHHJJHK...........",
    "........KUUILUVVHJOOOOOHHJHHK...........",
    "......KKKVULILUVVHHJJJJJHHHK............",
    "....KKJJJVVULILUVVHHHHHHHHK.............",
    "...KJOOOOOVVULILUVVKHHHKKK..............",
    "..KOIIIIIOOVVULLLUVVKKK.................",
    ".KOIIIIIIIHOVVULLLUVVK..................",
    ".KOIHHIIITTHTVVULLLUVVK.................",
    "KOOIHHHIITTTHTVVULLUVVK.................",
    "KOOOIHHHIOOOOHJVVUUUVVK.................",
    "KOOOOOHHHOOOOOJHVVVVVVK.................",
    "KHOOOOOHHHOOOJJHKVVVVVK.................",
    ".KOOOOOOHHHOOJHK.KKKKK..................",
    ".KHOOOOOOHHHJJHK........................",
    ".KHHJOOOOOHHJHHK........................",
    "..KHHHJJJJJHHHK.........................",
    "...KHHHHHHHHHK..........................",
    "....KKKHHHKKK...........................",
    ".......KKK.............................."
  ] };

  const steam = { x: 0, y: 1, rows: [
    "..CC",
    ".CCC",
    ".CC.",
    "CCC.",
    "CCW.",
    ".WW.",
    ".WWW",
    ".CWW",
    ".CC.",
    "CCC.",
    "CC.."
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
    const t = frame % 48;
    paint(rear);
    paint(spit);
    const k = Math.min(1, Math.max(0, (t - 7) / 28));
    const c = Math.cos(k * Math.PI * 2);
    const meat = c >= 0 ? upper : lower;
    const thickness = 0.65 + 0.35 * Math.abs(c);
    for (let y = 5; y < 50; y++) {
      for (let x = 14; x < 56; x++) {
        const d = Math.round((x + y - 63) * (1 / thickness - 1) / 2);
        const row = meat.rows[y + d - meat.y];
        const color = row && row[x + d - meat.x];
        if (color) dot(x, y, color);
      }
    }
    for (let i = 0; i < 2; i++) {
      const age = t - 15 - 6 * i;
      if (age > 0 && age < 15) paint(steam, 13 + i * 8 + Math.round(Math.sin(age / 2)), 11 - age);
    }
    return canvas;
  };
})();
return yakitori_16bit;
},
function(){
const coupon_16bit = (() => {
  // 割引クーポン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const ticket = { x: -1, y: 6, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK...",
    "..KOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOK..",
    ".KOGGGYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGOOK.",
    "KHGGGGYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGOHK",
    "KHGGGGGTTTTTTTTTTTTTFTTTTTTTTTTTTGGGGOHK",
    "KHGGGGTTGGGGGGGGGGGGWGGGGGGGGGGGGTGGGOHK",
    "KHGGGTTGGGGGGGGGGGGFWFGGGGGGGGGGGGTGGOHK",
    "KHGGGTGGGGGGGGGGGGGWWFGGGGGGGGGGGGGGGOHK",
    "KHGGGTGGGGGGGGGGGGGWWFFGGGGGGGGGGGGGGOHK",
    "KHGGGTGGGGGGGGGGGGFWWFFGGGGGGGGGGGGGGOHK",
    "KHHGGTGGGGGGGGGGGGWWWFFGGGGGGGGGGGGGGOHK",
    ".KKHHTGGGGGGGGGGGFWWWFFFGGGGGGGGGGGGGOHK",
    "...KKHGGGGGGGGFFFWWWWFFFFFFFGGGGGGGGGOHK",
    ".....KHGGFFWWWWWWWWWWFFFFFFFFFFFFGGGGOHK",
    ".....KHGJJFFFWWWWWWWWFFFFFFFFFFFJJGGGOHK",
    "......KHGJJFFFFWWWWWWFFFFFFFFFFJJGGGGOHK",
    "......KHGGJJFFFFFWWWWFFFFFFFFFJJGGGGGOHK",
    "......KHGGGJJJFFFFFWWFFFFFFFJJJGGGGGGOHK",
    ".....KHGGGGGGJJFFFFFFFFFFFFJJGGGGGGGGOHK",
    ".....KHGGGGGGGJFFFFFFFFFFFJJGGGGGGGGGOHK",
    "...KKHGGGGGGGGJFFFFFFFFFFFJGGGGGGGGGGOHK",
    ".KKHHTGGGGGGGGFFFFFFFFFFFFFGGGGGGGGGGOHK",
    "KHHGGTGGGGGGGJFFFFFFFFFFFFFJGGGGGGGGGOHK",
    "KHGGGTGGGGGGGJFFFFFFJFFFFFFJGGGGGGGGGOHK",
    "KHGGGTGGGGGGGJFFFFJJJJJFFFFJGGGGGGGGGOHK",
    "KHGGGTGGGGGGGFFFJJJJGJJJJFFFGGGGGGGGGOHK",
    "KHGGGTTGGGGGJFJJJJGGGGGJJJJFJGGGGGTGGOHK",
    "KHGGGGTTGGGGJJJJGGGGGGGGGJJJJGGGGTGGGOHK",
    "KHGGGGGTTTTTJJTTTTTTTTTTTTTJJTTTTGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK",
    ".KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const stub = { x: 36, y: 6, rows: [
    "....KKKKKKKKKKK....",
    "...KOOOOOOOOOOOK...",
    "..KOYYYYYYYYYYYOK..",
    ".KOGGGGGGGGGGGGOOK.",
    "KHHGGGGGGGGGGGGGOHK",
    "KHHGGGGGGGGGGGGGOHK",
    "KHHGTTTTTTTTTTGGOHK",
    "KHGGTGGGGGGGGTGGOHK",
    "KHGGTGGGGGGGGTGGOHK",
    "KHGGTGGIIGGGGTGGOHK",
    "KHHGTGGIIGGGGTGGOHK",
    "KHHGTGGIIGGGGTGGHHK",
    "KHHGTGGIIGGGGTHHKK.",
    "KHGGTGGIIGGGGHKK...",
    "KHGGTGGIIGGGHK.....",
    "KHGGTGGIIGGGHK.....",
    "KHHGTGGIIGGHK......",
    "KHHGTGGIIGGHK......",
    "KHHGTGGIIGGHK......",
    "KHGGTGGIIGGGHK.....",
    "KHGGTGGIIGGGHK.....",
    "KHGGTGGIIGGGGHKK...",
    "KHHGTGGIIGGGGTHHKK.",
    "KHHGTGGIIGGGGTGGHHK",
    "KHHGTGGIIGGGGTGGOHK",
    "KHGGTGGIIGGGGTGGOHK",
    "KHGGTGGGGGGGGTGGOHK",
    "KHGGTGGGGGGGGTGGOHK",
    "KHHGTTTTTTTTTTGGOHK",
    "KHHGGGGGGGGGGGGGOHK",
    "KHHGGGGGGGGGGGGOOHK",
    ".KHOGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHK...",
    "....KKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 4, 1, 1);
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
    paint(ticket);
    if (t < 44) {
      const k = Math.max(0, t - 15);
      const drop = Math.round(k * k / 32);
      const sway = Math.round(Math.sin(k / 4) * 2);
      const angle = 0.19 * Math.sin(k / 5);
      tilt(stub, 45, 23, angle, Math.min(3, k) + sway, drop);
    }
    if (t > 14 && t < 21) shine(37, 11 + (t - 14) * 4, 2);
    return canvas;
  };
})();
return coupon_16bit;
},
function(){
const monstera_16bit = (() => {
  // 窓辺のモンステラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const pot = { x: 7, y: 28, rows: [
    ".............KKKKKKKKKKK..............",
    "......KKKKKKKBBBBBBBBBBBKKKKKKK.......",
    "...KKKBBBBBBBHHHHHHHHHHHBBBBBBBKKK....",
    "..KBBBBHHHHHHJJJJJJJJJHHHHHHHHBBBBK...",
    ".KBBHHHJJJJJJJJJJJJJJJJJJJJJHHHHHBBK..",
    "KBBHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHBBK.",
    "KBBBHHHJJJJJJJJJJJJJJJJJJJJJHHHHHBBSBK",
    "KBABBBBHHHHHHJJJJJJJJJHHHHHHHHBBBBASBK",
    "KBAAAABBBBBBBHHHHHHHHHHHBBBBBBBAAAASBK",
    "KBSAAAAAAAAAABBBBBBBBBBBAAAAAAAAAASSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCCCSK...",
    "...KSCWWWWWWWWWWWWWWWWWWWCCCCCCCSSK...",
    "...KSCCWWWWWWWWWWWWWWWWWWCCCCCCCSSK...",
    "...KSCCWWWWWWWWWWWWWWWWWWCCCCCCCSSK...",
    "...KSSCWWWWWWWWWWWWWWWWWWCCCCCCCSSK...",
    "....KSCWWWWWWWWWWWWWWWWWWCCCCCCSSK....",
    "....KSCCWWWWWWWWWWWWWWWWCCCCCCCSSK....",
    "....KSCCWWWWWWWWWWWWWWWWCCCCCCCSSK....",
    "....KSSCWWWWWWWWWWWWWWWWCCCCCCCSSK....",
    ".....KSCCWWWWWWWWWWWWWWWCCCCCCSSK.....",
    ".....KSCCWWWWWWWWWWWWWCCCCCCCCSSK.....",
    ".....KSSSCCWWWWWWWWWCCCCCCCCSSSSK.....",
    "......KSSSSCCCCWWWCCCCCCCSSSSSKK......",
    ".......KKSSSSSSSSSSSSSSSSSSSKK........",
    ".........KKSSSSSSSSSSSSSSSKK..........",
    "...........KKKKKKKKKKKKKKK............"
  ] };

  const fronds = { x: 0, y: 4, rows: [
    "...........KK..........................................",
    "........KKKVVK...............................K.........",
    "......KKVVVVVVK.K.......................K...KVK........",
    ".....KVVVVNNVVKKVK.....................KVK..KVVKK......",
    "...K.KVNNNNNNVVKVVK..................KKNVK.KVNVVVK.....",
    "..KVK.KVNNNNNVVKVVVK................KVNNVK.KNNNNVVK....",
    "..KVVKKVNNNNNNVVVNVVK..............KVNNNVKKVNNNNNVVK...",
    ".KVNVVKKVNNNNNVVVNNVVK.............KNNNNVKKNNNNNVVK.K..",
    ".KVNNVVKVNNNNNNVVNNNVVK...........KVNNNNVKNNNUUNVKKKVK.",
    ".KVNUNVVLVNUNNNVVNNNNVK...........KVNNNNVKNNUUUVKKVVVK.",
    ".KNNNUNVKLNUUNNNVNNNNVK...........KNNNNVVNNNUUVVKVVVNK.",
    "KVNNNNUNVKLUUNNNVNNNNVK...........KNNNNVVNNUUUVVVVNNNVK",
    "KVVNNNUUNNLUUUNNNNNNNNVK.........KVNNNNVNNUUUVVVNNNNVVK",
    ".KVVVNNUUUNLUUUNNNNNNNVK.........KVNNNNNNNUUVVVNNNNNVVK",
    ".KKKVVNNUUUNLUUUNNNNNNVK.........KVNNNNNNUUUVNNNNNNVVVK",
    "KVVKKVVNNUUUULUUNNNNNNVK........KVNNNNNNUUUNNNNNNNVVVK.",
    "KVNNVVKVVNUUUULUUNNNNVK.........KVNNNNNUUUNNNNNNVVVKK..",
    ".KVNNNNNVVNUUUULUUNNNVK.........KVNNNNNUUNNNNNNVVKKKK..",
    ".KVVUUUNNNNUUUULUUNNVK..........KVNNNNUUUNNNLLVVVVVVVK.",
    "..KVVNUUUUUNUUUULUUNVK..........KVVNNUUUNNLLNNNNNNNVK..",
    "..KVVVVNNUUUUUUUULNVVVK........KVVVNNUULLLNNNNNNNNVK...",
    "...KVVVVVVNNUUUUUUVVVVK.......KNVVVVULLNNNNNNNNNNVVK...",
    "....KKVVVVVVNNNUUNVNVVVK......KNVVVVUUNNNNNNNNNNVVK....",
    "......KKVVVVVVVNNVVVNVVK.....KNVVVVVVNNNNNNNNVVVVK.....",
    "........KKKKKVVVVVKKNVVVK...KNVVVVVVVNNNVVVVVVKKK......",
    ".............KKKKK.KVNVVK..KNKVVVVKKKVVVKKKKKK.........",
    "....................KNVVVKKNKVVVVK...KKK...............",
    "....................KVNVVKKNVVVVVK.....................",
    ".....................KNVVVNVVVVVK......................",
    ".....................KVNVNKVVVVK.......................",
    "......................KNVVVVVVK........................",
    "......................KVVVVVVVK........................",
    ".......................KVVVVVK.........................",
    ".......................KVVVVK..........................",
    "........................KKKK..........................."
  ] };

  const young = { x: 10, y: -2, rows: [
    "...............VV..............",
    "............VVVNNV.............",
    "..........VVNNNUNNVV...........",
    "......V..VNNNUUUUNNNV..........",
    ".....VNV.VNUUUUUUUUNNV..V......",
    "....VNNNVVNUUUUUUUUUNV.VNV.....",
    "...VNNUNVVNUUULLUUUUV.VNNNV....",
    "...VNUUUNVNNUULLUUUUVVNNUNNV...",
    "..VNNUUUNVVNUULLUUUNVNNUUUNNV..",
    ".VNNUUUUUNVNUULLUUUNNNUUUUUNNV.",
    "..VNNUUUUUVNUULLUUUNNNUUUUNNV..",
    "...VNNUUUUUNUULLUUUNNUUUUUNV...",
    ".VV.VNULUUUNUULLUUNNUUULUNV....",
    "VNNVVNNULUUUNULLUUNUUULUNV..VV.",
    ".VNNNVNNULUUUULLUUUUULUNNVVVNNV",
    ".VNNUNNNNULUUULLLUUUULUNVVNNNV.",
    "..VNNUUNNNULUUULLUUULUNVNNUUNV.",
    "...VNUUUUNUULUULLUULUNNNUUUNV..",
    "...VNNUUUUUUULULLULUNNUUUUNNV..",
    "....VNUUUUUUUULLLLUUUUUUUUNV...",
    "....VNNUUUUUUUULLLUUUUUUUNNV...",
    ".....VNNNUUUUUULLUUUUUUUNNV....",
    "......VNNNNUUUULLUUUUUNNNV.....",
    ".......VVNNNNUULLUUUNNNVV......",
    ".........VVNNNNLLNNNNVV........",
    "...........VVNNNNNNVV..........",
    ".............VVNNVV............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "..............VNNV.............",
    "...............VV.............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(pot);
    paint(fronds);
    const curl = Math.sin(t * Math.PI / 60) ** 2;
    const width = Math.round(young.rows[0].length * (1 - 0.81 * curl));
    young.rows.forEach((row, j) => {
      for (let x = 0; x < width; x++) {
        const i = Math.round(x * (row.length - 1) / (width - 1));
        dot(25 + x - Math.floor(width / 2), young.y + j, row[i]);
      }
    });
    return canvas;
  };
})();
return monstera_16bit;
},
function(){
const clapperboard_16bit = (() => {
  // 撮影開始　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", Y: "#fff28a"
  };

  const slate = { x: 1, y: 17, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKBDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDBDKK",
    "KKBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDDDDDDDDDDBDKK",
    "KKBDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBDKK",
    "KKBDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBDKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDKK",
    "KKBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBBDKK",
    "KKDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDKK",
    ".KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK.",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const top = { x: 1, y: 8, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBDDKK",
    "KKBBBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBDKK",
    "KKBBBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBDKK",
    "KKBBBBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWDKK",
    "KKBBBBBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWKK",
    "KKDBBBBBBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWBBBBWWWWWWKK",
    "KKKDDDDDDDDDDWWWWWWDDDDWWWWWWDDDDWWWWWWDDDDWWWWWWK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const claps = { x: 2, y: 17, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KDDDDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCK",
    "KDDDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCK.",
    "KDDDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCK.",
    "KDDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDK.",
    "KDDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDK.",
    "KDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDK.",
    "KDDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDK.",
    "KDDDDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDDCCCCCCDDDK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const hinge = { x: 1, y: 12, rows: [
    ".KKKKKKKK......",
    "KKKKKKKKKK.....",
    "KKBBBBBBKK.....",
    "KKBBBBBBKKK....",
    "KKBAAASBBKK....",
    "KKBDSSSDBKKK...",
    "KKBBSSSBBBKK...",
    "KKBBBDBBBBKKK..",
    "KKBBBBBBBBBKK..",
    "KKBBBBBBBBBKKK.",
    "KKBBSASBBBBBKK.",
    "KKBBBDBBBBBBKKK",
    "KKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKK."
  ] };

  const impact = { x: 47, y: 3, rows: [
    ".....HHH....",
    "....HYYOH...",
    "...HYYYOH...",
    "...HYYOOH...",
    "..HYYYOH....",
    "..HYYOOH....",
    ".HYYYOH.....",
    ".HYYOOH.....",
    "HYYYOH......",
    "HYYOOH..HHH.",
    "HOOOH..HYYOH",
    ".HHH..HYYYOH",
    ".....HYYYOOH",
    "....HYYYOOH.",
    "....HYYOOH..",
    "....HOOOH...",
    ".....HHH...."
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
    const age = (t + 11) % 36;
    const open = Math.min(1, Math.max(0, Math.min((age - 3) / 8, (19 - age) / 3)));
    paint(slate);
    paint(claps);
    tilt(top, 6, 17, -0.41 * open);
    paint(hinge);
    if (age >= 19 && age < 23) paint(impact, Math.floor((age - 19) / 2));
    return canvas;
  };
})();
return clapperboard_16bit;
},
function(){
const unlockedbadge_16bit = (() => {
  // 達成バッジ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const left = { x: 6, y: 29, rows: [
    "........KKK...........",
    ".......KaaaKKKKKK.....",
    ".......KabcccaaaaKKKK.",
    "......KaabccccccbaaaaK",
    "......KabcccccccbbbbaK",
    "......KabccccccbbbbbK.",
    ".....KabcYcccccbbbbaK.",
    ".....KabcYccccbbbbbaK.",
    "....KabbYcccccbbbbbaK.",
    "....KabcYcccccbbbbaK..",
    "....KabcYccccbbbbbaK..",
    "...KabcYcccccbbbbbaK..",
    "...KabcYccccbbbbbbK...",
    "...KbbYcccccbbbbbaK...",
    "..KabcYccccbbbbbbaK...",
    "..KbbccccccbbbbbbK....",
    ".KabcccccabbbbbbaK....",
    ".KbbccaaaaabbbbbaK....",
    ".KbbaaaaKKaabbbbaK....",
    "KaaaaaKK..KaabbaK.....",
    "KaaKKK.....KaabaK.....",
    ".KK........KaaaaK.....",
    "............KaaK......",
    ".............KaK......",
    "..............K......."
  ] };

  const right = { x: 21, y: 29, rows: [
    "...........KKKK........",
    ".....KKKKKKabbaK.......",
    ".KKKKaaaabbbbbaK.......",
    "KaaaabbbbbbbbbbaK......",
    "KaabcccccccbbbbaK......",
    ".KabcccccccbbbbaK......",
    ".KabbcccccccbbbbaK.....",
    ".KaabcccccccbYbbaK.....",
    "..KabcccccccbYbbaaK....",
    "..KabcccccccbbYbbaK....",
    "..KabbcccccccbYbbaK....",
    "..KaabcccccccbbYbbaK...",
    "...KabcccccccbbYbbaK...",
    "...KabbccccccbbYbbaK...",
    "...KabbcccccccbbYbbaK..",
    "....KabcccccccbbYbbaK..",
    "....KabccccccabbbbbaaK.",
    "....KabbcccbaaaabbbbaK.",
    ".....KbbcbbaaKKaaabbaK.",
    ".....KabbbaaK..KKaaaaaK",
    ".....KabbaaK.....KKKaaK",
    ".....KabaaK.........KK.",
    "......KaaK.............",
    "......KaK..............",
    ".......K..............."
  ] };

  const medal = { x: 2, y: -1, rows: [
    "......................K......................",
    ".....................KYK.....................",
    "..............KK...KKYYYKK...KK..............",
    ".............KYYKKKYYYYYYYKKKYYK.............",
    ".............KYYYYYYYYYYYYYYYYYYK............",
    "............KYYYYYYJJJJJJJYYYYYYK............",
    ".......KKKKKKYYYJJJJJJJJJJJJJYYYYKKKKK.......",
    "......KYYYYYYYJJJJJYYYYYYYJJJJJYYYYYYYK......",
    "......KYYYYYJJJJYYYYYYYYYYYYYJJJJYYYYYK......",
    "......KYYYYJJJYYYYYYGGGGGYYYYYYJJJYYYYK......",
    "......KYYYJJJYYYYGGGGGGGGGGGYYYYJJJYYYK......",
    "......KYYJJJYYYYYGGGGGGGGGGGGGYYYJJJYYK......",
    ".....KKYJJJYYYYYYGGGGGGGGGGGGGGYYYJJJYKK.....",
    "...KKYYYJJYYYGYYGGGGGGGGGGGGGGGGYYYJJYYYKK...",
    "..KYYYYJJYYYGYYYGGGGGGGGGGGGGGGGGYYYJJYYYYK..",
    "..KYYYYJJYYOGYYGGGGGGGGGGGGGGGGGGOYYJJYYYYK..",
    "...KYYJJYYYGYYYGGGGGGGGGGGGGGGGGGGYYYJJYYYK..",
    "...KYYJJYYOYYYGGGGGGGGGGGGGGGGGGGGOYYJJYYK...",
    "...KYYJJYYOYYGGGGGGGGGGGGGGGGGGGGGOYYJJYYK...",
    "..KYYJJYYYYYYGGGGGGGGGGGGGGGGGGGGGGYYYJJYYK..",
    "..KOOJJYYOYYGGGGGGGGGGGGGGGGGGGGGGGOYYJJOOOK.",
    ".KOOOJJYYOGGGGGGGGGGGGGGGGGGGGGGGGGOYYJJOOOK.",
    "KOOOOJJYYOGGGGGGGGGGGGGGGGGGGGGGGGGOYYJJOOOOK",
    ".KOOOJJYYOGGGGGGGGGGGGGGGGGGGGGGGGGOYYJJOOOK.",
    "..KOOJJYYOOGGGGGGGGGGGGGGGGGGGGGGGOOYYJJOOOK.",
    "..KOOJJYYYOGGGGGGGGGGGGGGGGGGGGGGGOYYYJJOOK..",
    "...KOOJJYYOGGGGGGGGGGGGGGGGGGGGGGGOYYJJOOK...",
    "...KOOJJYYOOGGGGGGGGGGGGGGGGGGGGGOOYYJJOOK...",
    "...KOOJJYYYOGGGGGGGGGGGGGGGGGGGGGOYYYJJOOOK..",
    "..KOOOOJJYYOOGGGGGGGGGGGGGGGGGGGOOYYJJOOOOK..",
    "..KOOOOJJYYYOOGGGGGGGGGGGGGGGGGOOYYYJJOOOOK..",
    "...KOOOOJJYYYOOGGGGGGGGGGGGGGGOOYYYJJOOOOK...",
    "....KKOOJJJYYYOOOGGGGGGGGGGGOOOYYYJJJOOKK....",
    "......KOOJJJYYYOOOOOGGGGGOOOOOYYYJJJOOK......",
    "......KOOOJJJYYYYOOOOOOOOOOOYYYYJJJOOOK......",
    "......KOOOOJJJYYYYYYOOOOOYYYYYYJJJOOOOK......",
    "......KOOOOOJJJJYYYYYYYYYYYYYJJJJOOOOOK......",
    "......KOOOOOOOJJJJJYYYYYYYJJJJJOOOOOOOK......",
    ".......KKKKKKOOOJJJJJJJJJJJJJOOOOKKKKK.......",
    "............KOOOOOOJJJJJJJOOOOOOK............",
    ".............KOOOOOOOOOOOOOOOOOOK............",
    ".............KOOOKKOOOOOOOKKOOOK.............",
    "..............KKK..KOOOOOK..KKK..............",
    "....................KKOKK....................",
    "......................K......................"
  ] };

  const crown = { x: 11, y: 9, rows: [
    ".............H.............",
    "............HWH............",
    "...........HWWWH...........",
    "..........HWWWWWH..........",
    "...H.......HWWWH.......H...",
    "..HWH......HHWCH......HWH..",
    ".HWWWH.....HCWWHH....HWWWH.",
    "HWWWWWH...HHWWWCHH..HWWWWWH",
    ".HWWWHH...HCWWWWHH...HWWWH.",
    ".HHWCHHHHHHWWWWWWHHHHHCWHH.",
    "..HHCWHHHHCWWWWWWHHHHCWHH..",
    "..HHCWWCHHWWWWWWWWHHCWWHH..",
    "..HHCWWWWCWWEEEWWWHWWWCHH..",
    "..HHHCWWWWWWRRRWWWWWWWCHH..",
    "...HHCWWWWWMRRRMWWWWWWHH...",
    "...HHCWWWWWWRRRWWWWWWCHH...",
    "...HHCWWWWWWWMWWWWWWWCHH...",
    "...HHHCCCCCCCCCCCCCCCHHH...",
    "....HHWWWWWWWWWWWWWWWHH....",
    "....HHWWWWWWWWWWWWWWWHH....",
    "....HHHHHHHHHHHHHHHHHHH....",
    ".....HHHHHHHHHHHHHHHHH....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 56;
    const age = (t + 31) % 56;
    const spread = Math.min(1, Math.max(0, Math.min(age - 2, 51 - age) / 9));
    tilt(left, 20, 31, -0.26 + 0.58 * spread);
    tilt(right, 28, 31, 0.26 - 0.58 * spread);
    paint(medal);
    if (age > 8) {
      const h = Math.max(0, 15 - age);
      const y = [0,-2,-3,-2,0][age - 15] || 0;
      paint(crown, 0, y - Math.round(h * h / 3));
    }
    if (age >= 20 && age < 31) shine(8, 17, 5 - Math.abs(age - 25));
    return canvas;
  };
})();
return unlockedbadge_16bit;
},
function(){
const inbox_16bit = (() => {
  // 受信トレイ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tray = { x: -1, y: 12, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "........KKKacccccccccccccccccccccccccccccaaKK.........",
    "........KKacccccccccccccccccccccccccccccccaKKK........",
    ".......KKKacccccccccccccccccccccccccccccccaaKK........",
    ".......KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaKKK.......",
    "......KKKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbccaaKK.......",
    "......KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaKKK......",
    ".....KKKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaKK......",
    ".....KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaKKK.....",
    "....KKKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaKKK....",
    "....KKacccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcccaaKK....",
    "...KKKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbcccaKKK...",
    "...KKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbcccaaKK...",
    "..KKKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbcccaKKK..",
    "..KKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbccccaKK..",
    ".KKKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbcccaKKK.",
    ".KKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbccccaKK.",
    "KKKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbcccaKKK",
    "KKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbccccaKK",
    "KKacccbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbcccaKK",
    "KKacccbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbcccaKK",
    "KKacccbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbccaaKK",
    "KKaaccbaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDabccaaKK",
    "KKKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbccaaKK",
    ".KKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbccaaKK",
    ".KKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbccaaKK",
    ".KKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbccaaKK",
    ".KKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbcaaaKK",
    ".KKaccbbDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbcaaKKK",
    ".KKacccccccccccccccccccccccccccccccccccccccccccccaaKK.",
    ".KKaaccccccccccccccccccccccccccccccccccccccccccccaaKK.",
    ".KKaaccccccccccccccccccccccccccccccccccccccccccccaaKK.",
    ".KKKacccccccccccccccccccccccccccccccccccccccccccaaaKK.",
    "..KKacccccccccccccccccccccccccccccccccccccccccccaaaKK.",
    "..KKacccccccccccccccccccccccccccccccccccccccccccaaaKK.",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const sheet = { x: 9, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSSSK..",
    ".KSWWWWWWWWWWWCCCCCCCCCCCCCCCCSK.",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWccccccccccnnnnnnnnnWWWWWWSBK",
    "KBAWWccccccccccnnnnnnnnnWWWWWWSBK",
    "KBAWWccccccccccnnnnnnnnnWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAWWWWWWWWWWSBK",
    "KBAWWAAAAAAAAAAAAAAAWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWSBK",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBSAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    ".KBSSSSSSSSSSSSSSSSSSSSSSSSSSSBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const face = { x: 0, y: 31, rows: [
    ".KKKKKKKKKKKKKKK....................KKKKKKKKKKKKKKK.",
    "KabbbbbbbbbbbbbaK..................KaaaaaaaaaaaaaaaK",
    "KacccccccccccccbaK................KabcccccccccccbaaK",
    "KacddddddddddddcaK................KacdddddddddddbaaK",
    "KacdddddddddddnnbaK..............KabcnndddddddddbaaK",
    "KaccccccccccccnnnbaK............KaacnnncccccccccbaaK",
    "KacccccccccccccnnnbKKKKKKKKKKKKKKacnnnccccccccccbaaK",
    "KabcccccccccccccnnbaaaaaaaaaaaaaacnnncccccccccccbaaK",
    "KabcccccccccccccnnnbbbbbbbbbbbbbbnnnccccccccccccbaaK",
    "KabccccccccccccccnnddddddddddddddnnccccccccccccbbaaK",
    "KabcccccccccccccccnddddddddddddddncccccccccccccbbaaK",
    "KabccccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KabbcccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KabbbccccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KabbbbcccccccccccccccccccccccccccccccccccccccccbbaaK",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK",
    "KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK",
    "KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaK",
    ".KaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaK.",
    "..KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    "...KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const dotGreen = { x: 33, y: 1, rows: [
    ".......KKKKKK........",
    ".....KKUUUUUNKK......",
    "....KUUUUUUUUUNKK....",
    "...KUULLLUUUUUUNNK...",
    "..KULLLLLLLUUUUUNVK..",
    ".KULLLWWWLLLUUUUUNK..",
    ".KULLLWWWLLLUUUUUNNK.",
    ".KULLLLLLLLLUUUUUNNK.",
    "KVUULLLLLLLUUUUUUNNVK",
    "KVUUUULLLUUUUUUUUNNVK",
    "KVUUUUUUUUUUUUUUUNNVK",
    "KVUUUUUUUUUUUUUUUNNVK",
    "KVNUUUUUUUUUUUUUNNNVK",
    ".KVUUUUUUUUUUUUUNNVK.",
    ".KVVUUUUUUUUUUUNNVVK.",
    "..KVNUUUUUUUUUNNNVK..",
    "..KVVVNNUUUNNNNVVVK..",
    "...KVVVVNNNNNVVVVK...",
    "....KKVVVVVVVVVKK....",
    "......KKVVVVVKK......",
    "........KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const age = (t + 36) % 56;
    paint(tray);
    for (let i = 0; i < 2; i++) {
      const k = age - i * 16;
      if (k < 0) continue;
      const drop = Math.min(28 - i * 7, Math.floor(k * k / 6));
      sheet.rows.forEach((row, j) => {
        const y = sheet.y + j + drop;
        if (y > 41) return;
        for (let x = 0; x < row.length; x++) dot(sheet.x + x + 3 * i - 2, y, row[x]);
      });
    }
    paint(face);
    if (age >= 30) {
      const r = Math.min(10, 2 + 2 * (age - 30));
      const w = 2 * r + 1;
      for (let j = 0; j < w; j++) {
        const row = dotGreen.rows[Math.floor(j * dotGreen.rows.length / w)];
        for (let i = 0; i < w; i++) dot(43 - r + i, 11 - r + j, row[Math.floor(i * row.length / w)]);
      }
    }
    return canvas;
  };
})();
return inbox_16bit;
}
]);
