window.pixelBatch("401-16bit",[
function(){
const liondance_16bit = (() => {
  // 獅子舞の舞い手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349"
  };

  const mantle = { x: -2, y: 19, rows: [
    ".............KKKKK...........................",
    "............KKKKKKKKKKK......................",
    "...........KKKVVVKKKKKKKKKK..................",
    "...........KKVVVVVVVVVKKKKKKKKKK.............",
    "..........KKKVVNNNVVVVVVVVKKKKKKKKKKK........",
    ".........KKKVVNNNNNNNNVVVVVVVVVKKKKKKKKK.....",
    ".........KKVVVNNNNNNNNNNNNVVVVVVVVVVKKKKK....",
    "........KKKVVNNNNNNNNNNNNNNNNNVVVVVVVVVKK....",
    ".......KKKVVVNNNNNNNNNNNNNNNNNNNNNVVVVVKKK...",
    ".......KKVVVNNUUUUNNNNNNNNNNNNNNNNNNNVVVKK...",
    "......KKKVVNNUUUUUUUUUUNNNNNNNNNNNNNNVVVKK...",
    "......KKVVVNNUFFFUUUUUUNNNNNNNNNNNNNNNVVKK...",
    ".....KKKVVNNFFFFFFFUUUUNNNNNNNNNNNNNNNVVKKK..",
    ".....KKVVVNFFFUUUFFFUUNNNNNNNNNNNNNNNNVVVKK..",
    ".....KKVVNFFFUUUUUFFFUNNNNNNFFFNNNNNNNNVVKK..",
    "....KKKVVNFFUUFFFNNNNUNNNNNNNFFFFNNNNNNVVKK..",
    "....KKVVNNFFFUFFFNNNNUNNNNNNNNNFFNNNNNNVVKKK.",
    "...KKKVVNUUFFFUNNNNNNUNNNFNNNNNNFFNNNFFVVVKK.",
    "...KKVVVNNUUFFFFFFFUUUNNNFNNNNNNFFNNNFFNVVKK.",
    "...KKVVNNNNFFFFFFUUUUNNNNFFNNNNNFFNNNFFNVVKK.",
    "..KKKVVNNFFFFFUUUUUUUNNNNNFFNNNFFNNNFFFNVVKKK",
    "..KKVVNFFFFFNNNNNNUUUNNNNNFFFFFFFNNNFFNNNVVKK",
    "..KKVVNFFFNNNNNNNNNNNNNNNNNVFFFNNNNNFFNNNVVKK",
    ".KKKVNNNNNNNVVVVNNNNNNNNNNVVVVVVVNNNFFVVVVVKK",
    ".KKVVNNNVVVVVVVVVVNNNNNNVVVVVVVVVVVVVVVVVVKKK",
    "KKKVVVVVVVVVWWWVVVVVVNNVVVVVVKKWVVVVVVVVWDKKK",
    "KKVVVVVVKKBWWWWWWWVVVVVVVVVKKKKWWWWWVVWWWDKKK",
    "KKVVKKKKKKBWWWWWWWWWKKVVVKKKKKKWWWWWWWWWWDKKK",
    "KKKKKKKKKKBBBBBBBBBDKKKKKKKKKKKBBBBBBBBBBDKKK",
    ".KKKK..KKKDBBBBBBBDDKKKKKK..KKKDBBBBBBBBDDKKK",
    ".......KKKKDDDDDDDDKKKK.....KKKKDDDDDDDDDKKKK",
    "........KKKKKKKKKKKKKK.......KKKKKKKKKKKKKKK.",
    ".........KKKKKKKKKKKK.........KKKKKKKKKKKKK..",
    "..........KKKKKKKKKK...........KKKKKKKKKKK..."
  ] };

  const jaw = { x: 19, y: 21, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KMKKKKKKYYYYYYYYYYYYYYYYYYYKKK",
    ".KMMKKKKKKGGGGKGGGGKGGGGKGGGGKKK",
    "KMMMRKKKKKGGGGKGGGGKGGGGKGGGGKMK",
    "KMMMMRKKKKGGGGKGGGGKGGGGKGGGGMMK",
    ".KMMMMRRRPPPPPPPPPPPPPPRRRRMMMK.",
    "..KMMMMRRRRRRRRRRRRRRRRRRRMMMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "....KMMMMMMMMMMMMMMMMMMMMMMK....",
    ".....KKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const lion = { x: 0, y: 0, rows: [
    "..............KKKKK..................................",
    "...........KKKAAAAAKKK.........KKK...................",
    "..........KACCCCCCCAAAK......KKMMMKK.................",
    ".....KKKKKCWWWWWKKKKEEAK..KKKMMMMMMMKKK..............",
    "....KCCCCCWWWWWEKRRKKKKKKKMMMMMRRRMMMMMKK.....KK.....",
    "...KCWWWCCWWWWRPKRRRRRKKKMMMMRRRRRRRRMMMMKK.KKKKK....",
    "..KCWWWWCCWWWRPPKKRRRRRKKKMRRRRRRRRRRRRRRMMKKKKKK....",
    ".KCWWWWSCCCWWRPPPKRRRRRRKKKKKOOOORRRRRRRRRKKKKKK.....",
    ".KCWWWWSCCCCRRPPYKKKKRRRRKKKKKKKKOORRRRRKKKKKOOK.....",
    "KCCWWWWSCCCCRRRHGKKKKGMMKKKKKKKKKKKORRRGKKKYYGOHK....",
    "KCCCWWWWSCCCRRRHGKKMMMMMGYYYYYKKKKKOORGGYYYYKKGOK....",
    "KCCCCWWWSSCCMRRHHGMMMMMGGYYYYKKKWWKGORGGYYYKWWKOK....",
    "KSCCCCCCWWWWWRRRHHGMGMMGGGYYYKKKWWKGOHGGGYYKWWKOHK...",
    "KSCCWWWWWWWWWMRRRHHHMMRGGGGGGKKKKKKGOHGGGGGKKKKOHK...",
    "KWWWWWWWWWWWWMMERRHHMMRHGGGGGKKKKKKOOHGGGGGKKKKOHK...",
    ".KWWWWWWWWWWWAMMMEEMMRRRHGGGGKHHHHKOHKKKGGGKHHKKKKK..",
    ".KSWWWWWWWWWASSMMMMMMRRRHHGGGGKKKKKKBBBBKKKGKKBBBKKK.",
    "..KSSWWWWWWWSSCCCCMMGGGRRHHHOOOOOHKKBBBBKKKKKKBBBKKKK",
    ".KSCSSWWWWWSSCCCCCMYYYGGRRHHHHHHHKKKKKKKKKKKKKKKKKKKK",
    ".KSWCSSWWWWAAACCCMYYYYYGGRRREEEEEEKKKKKKKKKKKKKKKKKKK",
    ".KSWWWCAWWCCCAAACHGYYYGGGHREEEEEEEKKKKKKKKKEKKKKKKKK.",
    ".KSCWWWWWWWWCCCAMHGGGGGGGHEEEEEEEEEEEKKKEEEEEEKKKEMMK",
    ".KSAWWWWWWWWWCCCAHHGGGGGHHEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "..KSWWWWWWWWWWCCAAHHGGGHHREEFFFFHFFFFHFFFFHFFFFFGEMK.",
    "..KSWWWWWWWWWWWCCASHHHHHRMMEGGGGHGGGGHGGGGHGGGGGGMMK.",
    "...KCWWWWWWWWWWWCASKHHHMMMMMGGGGHGGGGHGGGGHGGGGGGMK..",
    "...KCWWWWWWWWWWCCASKKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KWWWWWWWWWWWCAASK....KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KWWWWWWWWWWWCCASK..................................",
    ".KWWWWWWWWWWWWCAASK..................................",
    "KWWWWWWWWWWWWAAASSK..................................",
    ".KKKWWWWWWWWWASSSK...................................",
    "....KKKSSWWWSSSSK....................................",
    ".......KKKSSSKKK.....................................",
    "..........KKK........................................"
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
    const clap = Math.max(0, Math.min(1, (t - 4) / 5, (38 - t) / 6));
    const open = t >= 7 && t <= 35 ? Math.abs(Math.sin((t - 7) * Math.PI / 14)) : 0;
    const y = -Math.round(3 * clap);
    paint(mantle);
    tilt(jaw, 20, 25, .2 * open, 0, y);
    tilt(lion, 20, 21, -.16 * open, 0, y);
    return canvas;
  };
})();
return liondance_16bit;
},
function(){
const stormram_16bit = (() => {
  // 雷雲ヒツジ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", L: "#adec55", f: "#49266a"
  };

  const hooves = { x: 10, y: 27, rows: [
    "...........................KK...",
    "..........................KDDK..",
    "................KKK......KDBDDK.",
    "...KKK.........KDDDK....KKBBBDKK",
    "..KDDDK.......KDBBDDK...KKBBBDKK",
    ".KDBBDDK.....KKBBBBDKK..KKBBBDKK",
    "KKBBBBDKK....KKBBBBDKK..KKBBBDKK",
    "KKBBBBDKK....KKBBBBDKK..KKBBBDKK",
    "KKBBBBDKK....KKBBBBDKK..KKBBBDKK",
    "KKBBBBDKK....KKBBBBDKK..KKBBBDKK",
    "KKBBBBDKK....KKBBBBDKK..KTTTTTTK",
    "KKBBBBDKK....KKBBBBDKK..KTTTTTTK",
    "KTTTTTTTK....KTTTTTTTK..KKBBBDKK",
    "KTTTTTTTK....KTTTTTTTK..KKDBDDKK",
    "KKBBBBDKK....KKBBBBDKK...KKDDKK.",
    "KKDBBDDKK....KKDBBDDKK....KKKK..",
    ".KKDDDKK......KKDDDKK......KK...",
    "..KKKKK........KKKKK............",
    "...KKK..........KKK............."
  ] };

  const ram = { x: -1, y: 2, rows: [
    "........................................KKKKKKK.........",
    "......................................KKKKKKKKKKK.......",
    "....................KKKKKKKKKKKK.....KKKKGGGGGKKKK......",
    ".................KKKKKKKKKKKKKKKKKK.KKKGGGGGGGGGKKK.....",
    "................KKKKKBBBBBJJJJJKKKKKKKGGYYYYYYYGGKKK....",
    "...............KKKBBBBBOOOGGGGJOJJKKKGGGYYYYYYYGGGKKK...",
    "..............KKKBSSSSOOGGGGGGJGGJJKOGGGOOHHHOOGGGOKK...",
    ".........KKKKKKKBSSSSOGGGGYYYJYGGGGJGGGGHHKKKHHGGGGKKK..",
    ".......KKKKKKKKBSSSSOGFFFFYYYJYYYGGGJGGOHKKKKKHOGGGOKK..",
    ".....KKKKKBBBBBBSSSOOGFFFFYGGGYYYYGGJDDDDKKKKKHHGGGOKK..",
    "....KKKKBBBBBBBBSSSOGGYYYGGGHHHOYYYGGJBBBDDDKKKHGGGOKK..",
    "...KKKBBSSSSSBBBAAAOGGYYGGHHHHHHHYYGGJBBBBBDDDKGGGGOKK..",
    "...KKBSSSSSSSAAAAAHGGYYYGHHHHGGGHHYYGGHBBBBBBDDGGGOOKK..",
    "..KKKBSSSSSSSAAAABHJJJJJGHHHGGHGGHYYGGHBBBBBBBDDGGOHKK..",
    "..KKBSSSSSSSSDfBBBHGGYYOHHHGGHHHGGHYGGHDDDDBBBDDKOOKKKK.",
    "..KKBBSSSSSSSSDfBBHGGYYOHHGGHHHHHGGYGGHDDDDDDDBDDOHKKKKK",
    ".KKKBBSSSSSSSSDffBHGGYYYHHGGGHHHGGGYGGHDDDDDDDDYDKKKKKKK",
    ".KKDBBBBSSSSSBDDffBHGGYYOHGGGGHGGGGGGHDYDDDDDDYWWKKKKKKK",
    ".KKDBBBBBBBBBBBDDffHGGYYOHHGGGGGGGYGGHYWWDDDDYYWWYKKKKKK",
    "KKKDfBBBBBBBBBBBDDDfHGGYOOHHGGGGGYGGHYYWWYDDDYYYYYKKKKK.",
    "KKSSfBBBBBBBfBBBBDDDHGGGOOOOHGGGYGGGHYYYYYDDDYYYYYKKKKK.",
    "KKSSDBBBBBBBBBfLLBBBBHGGOOOOOOOGGGGHDYYYYYDDDDYYYKKKKKK.",
    "KKSSBBBBBBBLLLLLSSSBBBHHGGGGGGGGGHHDDDYYYDDDDDDYKKKKKK..",
    "KKDBBBBBBLLLLLLLSSSSSBBBHHGGGGGHHDDDDDDYDDDDDDDDDDDKKK..",
    "KKKBBBBBBLLLLLLSSSSSSBBBBBHHHHHDDDDDDDDDDDDKKKDDDDDKK...",
    "KKKBBBBBLLLLLLLLLLLSSSBBBBBKDBBDDDDDDDDDDDKKKKKDDDKKK...",
    "KKBBBBBBLLLLLLLLLLSSSBBBBBBKKDBDDDDDDDDDDDDKKKDDDDKK....",
    "KKDBBBBLLLLLLLLLLSSSSBBBBBBBKDDDDDDDDDDDDDDDDDDDDDKK....",
    "KKDBBBBBBBBLLLLBSSSBBDBBBBBBKKDDDDDDDDDDDDPPPPDDDKKK....",
    "KKDBBBBBBBBLLLBBBBBBBDBBBBBBBKKDDDDDDDDDDDDDDDDDKKK.....",
    "KKKfBBBBBBLLLBBBBBBBBDBBBBBBBBKKKDDDDDDDDDDDDDDKKK......",
    ".KKDfBBBBBLBfBBBBBBBBBfBBBBBBBBKKKKDDDDDDDDDDDKKK.......",
    ".KKDDffBBLBBDfBBBBBBBBDfBBBBBBBBBKKKKKDDDDDKKKKK........",
    ".KKKDDffffffDDffBBBBBfDDffBBBBBffffDKKKKKKKKKKK.........",
    "..KKKDDDfffffDDffffffffDDfffffffffDDKKKKKKKKK...........",
    "...KKKDDDDDDDDDDDfffffDDDDDfffffDDDKKKKKKK..............",
    "....KKKKKDDDKKKDDDDDDDDDDDDDDDDDDDKKK...................",
    ".....KKKKKKKKKKKKKDDDDDDDDKKDDDKKKKK....................",
    "........KKKKK.KKKKKKKKKKKKKKKKKKKKK.....................",
    ".................KKKKKKKKKKKKKKK........................"
  ] };

  const bolt = { x: 23, y: -4, rows: [
    "................H......",
    "...............HOH.....",
    "..............HOOH.....",
    ".....H.......HOOOH.....",
    "....HOH.....HOYYOH..HH.",
    "....HOOH...HOYYYHHHHOOH",
    "...HOYYOH.HOYYYOHOOYYOH",
    "...HOYYYOHOOYYOOOYYYYOH",
    "..HOYYYYYOOYYYOYYYYYOOH",
    "..HOYYHYYYYYYOYYYYOOOH.",
    ".HOYYYHHYYYYOOYYOHHOOH.",
    ".HOYYH.HOYYHOOHHH.HOOH.",
    "HOYYYH..HOH.HH.....HOH.",
    "HOYYH....H..........H..",
    ".HHH..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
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
    const a = t * Math.PI / 24;
    const y = Math.round(2 * Math.cos(a));
    const charge = (1 - Math.cos(a)) / 2;
    paint(hooves, 0, y - Math.round(5 * charge));
    paint(ram, 0, y);
    if (t > 13 && t < 33 && t % 5 !== 0) {
      paint(bolt, 0, y);
      shine(t % 2 ? 27 : 42, 5 + y, 2);
    }
    return canvas;
  };
})();
return stormram_16bit;
},
function(){
const platypus_16bit = (() => {
  // 川辺のカモノハシ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    d: "#64ceff", n: "#bcf4ff"
  };

  const tail = { x: -1, y: 13, rows: [
    "......KKKK.............",
    "....KKHHHHKKKK.........",
    "..KKHHJJHHHHHHK........",
    ".KHHHJJJJJJHHHHK.......",
    "KHHJJOOOOJJJJHHHK......",
    "KHJJJOOOOOOOOJHHHK.....",
    "KHJJJJJJOHOOOJJHHHK....",
    "KHJJJJJHHJJJJJJJHHHK...",
    "KHHJJHHJJJJJJHJJJHHHK..",
    "KHHJHJJJJJJJHJJJJJHHHK.",
    "KHHJJJJJJJHHJJJJJJJHHHK",
    ".KHHJJJJJHJJJJJJJJJHHHK",
    "..KHHJJJHJJJJJJJJJJHHK.",
    "...KHHHJJJJJJJJJJJJHHK.",
    "....KHHHHJJJJJJJJJJHK..",
    ".....KHHHHHHHJJJJJJHK..",
    "......KKHHHHHHHHHJJK...",
    "........KKKKHHHHHHHK...",
    "............KKKKHHK....",
    "................KK....."
  ] };

  const platypus = { x: 7, y: 4, rows: [
    "............KKK.................KKK................",
    "...........KKKKK...............KKKKK...............",
    ".......KKK.KKBKKK.KKK.....KKKKKKKBKKK..............",
    "......KKKKKKKBBKKKKKKK.KKKKKKKKKKBBKKKKK...........",
    "......KKBKKKBBBKKKKBKKKKKKKJJJJJBBBKKKKKK..........",
    "......KKBBBKBBBBKBBBKKKKJOOOOOOOJJJBKBBKK..........",
    ".....KKKBBBBBBBBBBBBKKKOOOOOOOOOOOJJBBBKK..........",
    ".....KKBBBBBBBBBBBBKKOOOOOOOOOOOOOOOJBKKK..........",
    ".....KKBBBBBBBBBBBBKKOOOOOOOOOOOOOOOJJKKK..........",
    ".....KKBBBBBBBBBBBBKOOOOOOOOOOOOOOOOOJJKKK.........",
    ".....KKKKBBBBBJJJJJOOOOOOIIIOOOOOOOKKOJHKK.........",
    ".....KKKKKKOOOOOOOOOOOOIIIKKKIOOOOKWWKJJKK.........",
    "....KKKKOOOOOOOOOOOOOOIIIKKWWKIOOOKWWKJJKKK........",
    "...KKKOOOOOOOOOOOOHOOIIIIKKWWKIIOOKHHKJJHKKKKKK....",
    "..KKKOOOOOOOOOOOHHHOOIIIIKKKKKIIOOOKKAAAAAKKKKKKK..",
    ".KKKOOOOOOOOOOHHHHHOOIIIIKHHHKIIOSSSSAAAAASSSSKKKK.",
    ".KKOOOOOOOOOHHHHHHHOOOIIIIKKKIIBSSSSDDSSSSSDDSSBKK.",
    ".KKOOOOOOOOHHHHHHHHJOOOIIIIIIIOSSSSSDDSSSSSDDSSSKKK",
    ".KKOOOOOOOOHHHHHHHHHJOOOPPPPOOBBSSSSSSSSSSSSSSSBBKK",
    "KKKOOOOOOOHHHHHHHHHHJOOOPPPPOODBBSSSSSSSSSSSSSBBDKK",
    "KKHOOOOOOOHHHHHHHHHHHJJOOOOOOODBBBBBBSSSSSBBBBBBDKK",
    "KKHOOOOOOHHHHHHHHHTTHHJJJOOOOOODDBBBBBBBBBBBBBDDKKK",
    "KKHOOOOOOHHHHHTTTTTTTHHJJJJJJJJJDDDDDBBBBBDDDDDKKK.",
    "KKKJOOOOOHHTTTTTTTTTTTHHJJJJJJJJJJDDDDDDDDDDDKKKK..",
    ".KKHJOOOOOTTTTTTTTTTTTTHHHHJJJJJHHHHKDDDDDKKKKKK...",
    ".KKHHJOOOTTTTTTTTTTTTTTTHHHHHHHHHHHKKKKKKKKKKK.....",
    ".KKKHHJJOTTTTTTTTTTTTTTTTTTHHHHHTTKKKKKKKKK........",
    "..KKKHHJJTTTTTTTTTTTTTTTTTTTTTTTTTKK...............",
    "...KKKHHHJTTTTTTTTTTTTTTTTTTTTTTTKKK...............",
    "....KKKHHHHTTTTTTTTTTTTTTTTTTTTTKKK................",
    ".....KKKKHHHHHTTTTTTTTTTTTTTTKKKKK.................",
    "......KKKKKHHHHHHHTTTTTTTHKKKKKKK..................",
    "........KKKKKKKHHHHHHHKKKKKKKK.....................",
    "..........KKKKKKKKKKKKKKKKK........................",
    "..............KKKKKKKKK............................"
  ] };

  const foot = { x: 6, y: 29, rows: [
    ".............KKKK.",
    "............KHHHHK",
    "............KHHHHK",
    "...........KHHHHHK",
    ".........KKKHHHHHK",
    "....KKKKKDDDDHHHHK",
    "...KDDBBBBBBBDHHK.",
    "...KDBBSBSBBBDHHK.",
    "..KDDBSBBSBBBDDK..",
    "..KDBSBBBSBBBBDK..",
    ".KDBBBDBBSBBBBDDK.",
    ".KDDDDDDBBDBBBDDK.",
    "KDDDKKDDBBDDDBDK..",
    ".KKK.KDDBDKDDDDK..",
    "......KDDK.KDDK...",
    "......KDK...KDK...",
    ".......K.....K...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const y = Math.round(Math.sin(a * 2));
    tilt(tail, 17, 26, .25 * Math.cos(a), 0, y);
    paint(platypus, 0, y);
    tilt(foot, 20, 31, .53 * Math.sin(a), 0, y);
    tilt(foot, 20, 31, -.55 * Math.sin(a), 15, y - 2);
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 6) % 18;
      const x = 17 - age, v = 29 - Math.round(.8 * age) - 4 * i;
      disk(x, v, 2, "d");
      disk(x, v, 1, "n");
      dot(x - 1, v - 1, "W");
    }
    return canvas;
  };
})();
return platypus_16bit;
},
function(){
const kusarigama_16bit = (() => {
  // 忍びの鎖鎌　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const sickle = { x: 1, y: 1, rows: [
    "......................KKKKKKKK.......................",
    ".....................KKKKKKKKKK......................",
    "....................KKKOOOODDKK......................",
    "...................KKKOYYYYODKKKK....................",
    "..................KKKOGGDDDOOKKKKKK..................",
    "..................KKHGGDSDDDOHDDKKKKK................",
    "..................KKHGDSSSDDDHBDDDKKKKK..............",
    ".................KKKHGDDSDDDDHAAADDDKKKKK............",
    ".................KKBHGDDDDDDDHAAAAADDDKKKKK..........",
    "................KKKAHOGDDDDDOHCCCCAABDDDKKKK.........",
    "...............KKKBDBHOGDDDOHCCCCCAAAABDDDKKK........",
    "...............KKBADAAHOOOOHAAAAAAAACCAABDDKKK.......",
    "..............KKKBDBWWWHHHHAAAAAAAAACCCAABDDKK.......",
    "..............KKBADDDWWWWWWWWAAAAAAAACCCCABDKKK......",
    "............KKKKABBBDDDWWWWWWWWWWAAAAACCCCABDKKK.....",
    ".........KKKKKKBABBDDDDDDWWWWWWWWWWAAAAACCAABDKKK....",
    "........KKKKKMMMMMMMDDDKKKDWWWWWWWWWWAAAAAAABDDKK....",
    "........KKOGGRRRRMMMDDDKKKKKKWWWWWWWWWWAAAAAABDKKK...",
    "........KKOGGGGRRMMMDDKKKKKKKKKWWWWWWWWWWAAAAABDKKK..",
    "........KKOOGGGGGMMMDDKK....KKKKKWWWWWWWWWAAAABBDKK..",
    "........KKKOOOGGGGGMDKKK......KKKKKWWWWWWWWAAAABDKK..",
    ".......KKKMRROOOGGGOKKK.........KKKKKWWWWWWWAAABDKKK.",
    "......KKKMRRRRROOOOOKK............KKKKKWWWWWWAAABDKK.",
    "......KKHPPRRRRMMOOOKK..............KKKKWWWWWBAABDKK.",
    ".....KKKHPPPPRRMMMMKKK................KKKWWWWWBAADKK.",
    ".....KKMRHPPPRMMMMKKK..................KKKDWWWWBADKK.",
    "....KKKMRRHHHHMMMMKK....................KKKDWWWBBBKKK",
    "...KKKMRRRRRHHHMMKKK.....................KKKWWWBBBDKK",
    "...KKHPPRRRRMHHMKKK.......................KKKWWBBBDKK",
    "..KKKHPPPPRRMMMMKK.........................KKWWWBBDKK",
    "..KKMRHPPPRMMMMKKK.........................KKDWWBDDKK",
    ".KKKMGGGHHHMMMKKK..........................KKKWWBDKKK",
    ".KKMYYYGGHHHMMKK............................KKBWBDKK.",
    "KKKYYYYYGGHHMKKK............................KKDBDDKK.",
    "KKHGYYYGGGHMMKK.............................KKDBDKKK.",
    "KKHGGGGGGGHMKKK.............................KKKDDKK..",
    "KKHHGGGGGHHKKK...............................KKDKKK..",
    "KKKHHGGGHHMKK................................KKDKK...",
    ".KKMHHHHHMKKK................................KKKKK...",
    ".KKKKHHHKKKK..................................KKK....",
    "..KKKKKKKKK..........................................",
    "....KKKKK............................................"
  ] };

  const link = { x: -4, y: -5, rows: [
    "...KKK...",
    "..KDADK..",
    ".KDADADK.",
    ".KCDKDAK.",
    "KDCK.KADK",
    "KDCK.KADK",
    "KDDAKADDK",
    ".KDDADDK.",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  const weight = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKDDDDDK....",
    "..KBSSSBBBDK...",
    ".KBSSSSSBBBDK..",
    ".KSSAAASSBBDDK.",
    "KBBSAAASBBBBDK.",
    "KBBBSSSBBBBBDKK",
    "KBBBAAAAAAABDKK",
    "KKBBBBBBBBBDDKK",
    ".KBBBBSSBBBDKK.",
    ".KKBBBBBBBDKKK.",
    "..KKKDDDDDKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(sickle);
    let x = 7, y = 36;
    for (let i = 0; i < 3; i++) {
      const angle = .61 + .56 * Math.sin(a - .23 * i);
      x += 5 * Math.sin(angle);
      y += 5 * Math.cos(angle);
      tilt(link, 0, 0, -angle, Math.round(x), Math.round(y));
    }
    paint(weight, Math.round(x + 3), Math.round(y + 3));
    return canvas;
  };
})();
return kusarigama_16bit;
},
function(){
const pancakes_16bit = (() => {
  // 重ねたホットケーキ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", U: "#4db349", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const pancakes = { x: -2, y: -4, rows: [
    "...................................KKKKK...............",
    ".................................KKKKKKKK..............",
    "................................KKKKVUUKK..............",
    "............................KKKKKKUUUVKKK..............",
    ".........................KKKKKKKKKVVVKKK...............",
    "........................KKKKKEEEKKVVKKK................",
    "........................KKRRRRRRRVVVKK.................",
    "......................KKKKRPWPPPVVVKKK.................",
    ".....................KKKKRRWWWPPVVEKKK.................",
    "....................KKKFFRRPWPPPRREMKK.................",
    "...................KKKFFFRRRRRRRRREMKK.................",
    "...................KKFFFFMRRRRRRREEMKK.................",
    "..................KKKFFFFFRRRRRRREMKKK.................",
    ".................KKKWFFFFFMMMEEEMMMKKK.................",
    ".................KKWWWFFFFFMMMMMMMWWKKK................",
    "...............KKKKWWWWFFFFFFMMMWWWWCKKK...............",
    "............KKKKKKWWWWWWWWFFFWWWWWWWCKKKKKK............",
    "..........KKKKKKOOWWWWWWWWWWWWWWWWWCCTTKKKKKK..........",
    "........KKKKKOOOOWWWWCWWWWWWWWWWWCCCWWOOTTKKKKK........",
    ".......KKKKOOOOOOAWWWWWCCWWWWWCCCCWWWAJOOOTTKKKK.......",
    ".......KKTOOOOOOOJWWWWWWWWCCCCCWWWWWWHHJOOOTTTKK.......",
    "......KKKOOOOOOOJJAAWWWWWWWWWWWWWWWAAHJJJOOOTTKKK......",
    "......KKTOOOOOOOJJJJAAAAWWWWWWWAAAAHHHJJJOOOTTTKK......",
    "......KKJOOIIOOOJJJJJJJHAAAAAAAHHHHHJJJJJOOOTTJKK......",
    "......KKJTOIIIIOOJJJJJJJJJJHHHHHJJJJJJJJOOOTTTJKK......",
    "......KKIJJOIIIIIOJJJJJJJJJJJJJJJJJJJJJOOOTTJJOKK......",
    "......KKIIJJJOIIIIOOOJJJJJJJJJJJJJJJOOOOTTJJJOOKK......",
    "......KKHIIJJJJJIIOOOOOOOJJJJJJJOOOOOTTJJJJJOOHKK......",
    "......KKKHIIIIJJJJJJJJOOOOOOOOOTTJJJJJJJJIIOOHKKK......",
    ".....KKKTFHIIIIIIJJJJJJJJJJJJJJJJJJJJJIIIIOOHTTKKK.....",
    ".....KKTFFFHOIIIIIIIIIIJJJJJJJJJIIIIIIIIOOOHFTTTKK.....",
    ".....KKTFFFFHHOOIIIIIIIIIIIIIIIIIIIIIOOOOHHFFTTTKK.....",
    ".....KKTFFFFFFYYYYOOOOIIIIIIIIIOOOOOOOHHHFFFFTTTKK.....",
    ".....KKHTFFFFFYYYYHHHHHOOOOOOOOOHHHHHHFFFFFFTTTHKK.....",
    ".....KKKHTTFFFFFFFFFFFFHHHHHHHHHFFFFFFFFFFTTTTHKKK.....",
    "....KKKKKHHTTFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTHHKKKKK....",
    "...KKKKnOIHHHTTTFFFFFFFFFFFFFFFFFFFFFTTTTTHHHIOnKKKK...",
    "..KKKnnnOIIHHHHHTTTTTTFFFFFFFFFTTTTTTTTHHHHHIIOnnnKKK..",
    ".KKKnnWWOIIIIIHHHHHHHHHTTTTTTTTTHHHHHHHHHIIIIIOWWnnKKK.",
    "KKKnnnWWHOIIIIIYYYYHHHHHHHHHHHHHHHHHHHIIIIIIIOHWWnnnKKK",
    "KKcnnWWWWHOOIIIYYYYIIIIHHHHHHHHHIIIIIIIIIIIOOHWWWWnncKK",
    "KKcnnnWWWWHOOOIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOHWWWWnnncKK",
    "KKccnnWWWWWHHHOOOIIIIIIIIIIIIIIIIIIIIIOOOHHHWWWWWnnccKK",
    "KKbccnnnWWWWHHHHHOOOOOOIIIIIIIIIOOOOOOHHHHHWWWWnnnccbKK",
    "KKabcccnnnWWWWHHHHHHHHHOOOOOOOOOHHHHHHHHHWWWWnnncccbaKK",
    "KKKabcccccnnnnWWWHHHHHHHHHHHHHHHHHHHHHWWWnnnncccccbaKKK",
    ".KKKabbcccccccnnnnnnnnWHHHHHHHHHWnnnnnnnncccccccbbaKKK.",
    "..KKKabbbbcccCCCCCCCCCCnnnnnnnnnnccccccccccccbbbbaKKK..",
    "...KKKaabbbbbCCCCCCCCCCccccccccccccccccccbbbbbbaaKKK...",
    "....KKKKaaabbbbbbbbbbbccccccccdddddddddbbbbbaaaKKKK....",
    ".....KKKKKKaaaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaKKKKKK.....",
    ".......KKKKKKKKaaaaaaabbbbbbbbbbbaaaaaaaKKKKKKKK.......",
    "..........KKKKKKKKKKKKaaaaaaaaaaaKKKKKKKKKKKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const syrup = { x: 16, y: 17, rows: [
    "...........HHHHH.......",
    "......HHHHHOOOOOOH.....",
    "....OOOOOOGGGGGOOOOHH..",
    "..HOOOOOOOGGGGGGGGGGOHH",
    "HHOYYYOOOOOOOOGGGGGGOOH",
    ".OOYYYOOOOHOOOOOOOOOOH.",
    ".HOOOOOOHHHHHOOOOOOHHH.",
    "..HHOOHHH.HHHHHOOHHHH..",
    "..HHHHHH....HHHHHHH....",
    "....HH........HH......."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const k = (t + 24) % 60;
    paint(pancakes);
    paint(syrup);
    for (const [x, start, max] of [[31, 0, 16], [19, 9, 8], [35, 15, 6]]) {
      const h = Math.max(0, Math.min(max, Math.floor((k - start) / 2), 59 - k));
      for (let i = 0; i < h; i++) {
        span(x, 22 + i, 4, "H");
        span(x, 22 + i, 3, "O");
        dot(x, 22 + i, "G");
      }
      disk(x + 1, 22 + h, 2, "O");
      dot(x, 21 + h, "Y");
    }
    if (k > 33 && k < 40) disk(32, 39 + k - 34, 2, "O");
    return canvas;
  };
})();
return pancakes_16bit;
},
function(){
const citybus_16bit = (() => {
  // 街のボンネットバス　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Q: "#0b5263", Z: "#10959a", a: "#202e63", b: "#2a56ae",
    d: "#64ceff", n: "#bcf4ff"
  };

  const body = { x: -2, y: 5, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................",
    ".....KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKK................",
    "....KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCYYYYYYOKKK...............",
    "...KKKOCCCCCCCCCCCCCCCCCCCCCCCCCCCGGGGGGOOKKK..............",
    "..KKKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKKK.............",
    ".KKKOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOKKK............",
    ".KKHGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGOHKK............",
    ".KKHGGGQZQDDDQZQDDDQZQDHjjjjjjjjjjjjHDDQZQGOHKK............",
    ".KKHGGQnnnQDQnnnQDQnnnHjKKKKKKKKKKKjjHQnnnQOHKK............",
    ".KKHGGQddZQDQddZQDQddZHKKKKKKKKKKKKKjHQddZQOHKK............",
    ".KKHGGQddWQDQddZQDQddWHKKKKKKKKKKKKKjHQddWQOHKK............",
    ".KKHGGQdWZQDQddZQDQdWZHKKKKKKKKKKKKKjHQdWZQOHKK............",
    ".KKHGGQWdZQDQddZQDQWdZHKKKKKKKKKKKKKjHQWdZQOHKK............",
    ".KKHGCQddZQDQddZQDWddZHKKKKKKKKKKKKKjHQddZQOHKK............",
    ".KKHGCQZZZQDQZZZQDQZZZHKKKKKKKKKKKKKjHQZZZQOHKK............",
    ".KKHGCQQZQQDQQZQQDQQZQHKKKKKKKKKKKKKjHQQZQQOHKK............",
    ".KKHGCDQQQDDDQQQDDDQQQHKKKKKKKKKKKKKjHDQQQDJHKKKKKKKKK.....",
    ".KKHGCGDDDDDDDDDDDDDDDHKKKKKKKKKKKKKjHDDDDJJHKKKKKKKKKK....",
    ".KKHGCGGDDDDDDDDDDDDDDHKKKKKKKKKKKKKjHDDDJJJOOOOOOOOOKKK...",
    ".KKHGGGGGGGGGGGGGGGGGGHKKKKKKKKKKKKKjHOYYTTTTTTTTTTTTOKKK..",
    ".KKHaaaaaaaaaaaaaaaaaaHKKKKKKKKKKKKKjHaaaaaaaHHaHHaaaaOKKK.",
    ".KKHbbbbbbbbbbbbbbbbbbHKKKKKKKKKKKKKjHbbbbbbbHHbHHbGGGOHKK.",
    ".KKHbbbbbbbbbbbbbbbbbbHKKKKKKKKKKKKKjHbbbbbbbHHbHHYFFGGHKK.",
    ".KKHbbbbbbbbbbbbbbbbbbHKKKKKKKKKKKKKjHbbbbbbbHHbHHYFFGGHKK.",
    ".KKHaaaaaaaaaaaaaaaaaaHKKKKKKKKKKKKKjHaaaaaaaHHaHHYYYGGHKK.",
    ".KKHaaaaaaaaaaaaaaaaaaHKKSSSSSSSSSSKjHaaaaaaaaaaaHHGGGHHKK.",
    ".KKHGGGGGGGGGGGGGGGGGGHKKKKKKKKKKKKKjHGGGGGGGGGGGGHHHHHHKK.",
    ".KKHOGGHHHGHHHGHHHGGGGHKKKKKKKKKKKKKjHGGGGGGGGGGGGGHHHOHKK.",
    ".KKKHOGHHHGHHHGHHHGGGGHKIIIIIIIIIIIIjHGGGGGGGGGGGGGGGGOHKK.",
    ".KKKKHOOOOOOOOOOOOOOOOHKIIIIIIIIIIIIjHOOOOOOOOOOOOOOOGOHKK.",
    "KKKDDDDDOOOOOOOOOOOOOOHKKKKKKKKKKKKKjHOOOOOOOOOOOOOODBBDKKK",
    "KKDCCCCCDOOOOOOOOOOOOOHjAAAAAAAAAAAAjHOGGGGGGGGGGGGDCCCCDKK",
    "KKDDDDDDDHHHHHHHHHHHHHHHAAAAAAAAAAAAHHHOOOOOOOOOOOODDBBDDKK",
    "KKKDDDDDKKKKKKKKKKKKKKKHHHHHHHHHHHHHHKKHHHHHHHHHHHHHDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKK.............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const door = { x: 20, y: 12, rows: [
    "..KKKKK..",
    ".KHQQQHK.",
    "KHAAAAAHK",
    "KHAdddAHK",
    "KHACCdAHK",
    "KHACCdAHK",
    "KHACCdAHK",
    "KHACCdAHK",
    "KHAdddAHK",
    "KHAdddAHK",
    "KHAdddAHK",
    "KHAdddAHK",
    "KHAdddAHK",
    "KHAdddAHK",
    "KHAAAAAHK",
    "KHbbbbbHK",
    "KHbbbbbHK",
    "KHbbbbbHK",
    "KHbbbbbHK",
    "KHTTTTTHK",
    "KHTTTTTHK",
    "KHTTTTTHK",
    "KHTTTTTHK",
    "KHTTTTTHK",
    "KHHQQQHHK",
    ".KHHHHHK.",
    "..KKKKK.."
  ] };

  const wheel = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKDDDDDK....",
    "..KBBBBBBBDK...",
    ".KBBBBKKKBBDK..",
    ".KBBBKAAAKBDDK.",
    "KBBBKAWWWAKBDK.",
    "KBBKAAWDWAAKDKK",
    "KBBKAADDDAAKDKK",
    "KKBKAAADAAAKDKK",
    ".KBBKAAAAAKDKK.",
    ".KKBBKAAAKDKKK.",
    "..KKKDKKKDKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const t = frame % 72;
    const k = (t + 28) % 72;
    const park = k >= 15 && k <= 56;
    const gap = Math.round(5 * Math.min(1, Math.max(0, (k - 19) / 9), Math.max(0, (53 - k) / 9)));
    const y = park ? 0 : Math.round(.67 * Math.sin(k * Math.PI / 4));
    paint(body, 0, y);
    for (let side = 0; side < 2; side++) {
      const w = 8 - gap;
      door.rows.forEach((row, j) => {
        for (let i = 0; i < w; i++) {
          const x = side ? 35 - i : 20 + i;
          dot(x, door.y + j + y, row[Math.floor(i * row.length / w)]);
        }
      });
    }
    const roll = k <= 15 ? k : k <= 56 ? 15 : k - 41;
    for (const x of [12, 43]) tilt(wheel, 0, 0, roll * Math.PI * 4 / 31, x, 39);
    return canvas;
  };
})();
return citybus_16bit;
},
function(){
const pampas_16bit = (() => {
  // 穂波のすすき　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const left = { x: -1, y: 9, rows: [
    ".KK......K..................",
    "KOOKKKK.KOK.................",
    ".KOTOOOKKOOK..K.............",
    ".KOOTTOOOOOOKKOK............",
    "..KOOIITOOTOKKOK............",
    "..KOOIIITTTTOOOOK...........",
    "...KOOIIITTFOOOOK...........",
    "...KOTTIIITTFOOOK...........",
    "...KKOTTIIITTFOOOK..........",
    "..KOOOOTTIITTTFOOK..........",
    "...KOOOIOIIITTTOOK..........",
    "....KOOOIOIIITTOOK..........",
    ".....KOOOITIIITTOOK.........",
    "......KKOOITIIITOOK.........",
    ".......KKOOITIITOOK.........",
    "......KOOOOOOTTOOK..........",
    ".......KOOOOOOTOOK..........",
    "........KKOOOOOOK...........",
    "..........KKOOOOTK..........",
    "............KKOJTK..........",
    "..............KJJTK.........",
    "...............KJTK.........",
    "...............KJJTK........",
    "................KJTK........",
    "................KJJTK.......",
    ".................KJTK.......",
    ".................KJTJK......",
    "..................KJTK......",
    "..................KJTJK.....",
    "...................KJTK.....",
    "...................KJTJK....",
    "....................KJTK....",
    "....................KJTJK...",
    ".....................KJTK...",
    ".....................KJTJK..",
    "......................KJTK..",
    "......................KJTJK.",
    ".......................KJTK.",
    ".......................KJTJK",
    "........................KJJK",
    "........................KJJK",
    ".........................KK."
  ] };

  const center = { x: 17, y: -1, rows: [
    "......K...........",
    ".....KOK..........",
    ".....KOOK.K.......",
    ".....KOTOKOK......",
    ".....KOTOKOK......",
    ".....KOIIOOOK.....",
    "..K.KOOIIOOOK..K..",
    ".KOKKOOIITOOK.KOK.",
    ".KOOOOOIIIOOKKOOK.",
    "..KOTOOTIITOOOOOK.",
    "..KOOTTTIITOOTOK..",
    ".KKOOFTTIITTTTOK..",
    "KOOKOOFTIITTTTOK..",
    ".KOTOOTFIITTIOOKK.",
    ".KOOTTOTFIITIOKKOK",
    "..KOTTTTTIITIOOOOK",
    "...KOITTTIITIOOOK.",
    "...KOOITTIIIOTTOK.",
    "..KKOOTITIIITTOK..",
    ".KOOOTTITTTITOOK..",
    "..KOOOTTITTTTOK...",
    "...KKOOTTITTOOK...",
    ".....KOOTTTOOK....",
    "......KOOTOOK.....",
    ".......KJOKK......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGK.......",
    ".......KJGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KGJK......",
    "........KJJK......",
    "........KJJK......",
    "........KJJK......",
    ".........KK......."
  ] };

  const right = { x: 25, y: 6, rows: [
    ".........................K.",
    "........................KOK",
    ".......................KOOK",
    ".....................KKOOOK",
    ".................K..KOOOTOK",
    "................KOKKOOOTTOK",
    "...............KOOOOOOIIOK.",
    "...............KOOOOOIIIOK.",
    "..............KOOOOOTIITOK.",
    "..........K...KOTOOTIIIOOK.",
    ".........KOKKKOOTTTTIITOK..",
    ".........KOOOKOTTTTIIIKK...",
    ".........KOOOOOTTTIIITOK...",
    ".........KOOOOTTTTIIOFOOK..",
    ".........KOIOOTTTIIFFOOK...",
    "........KOOITTTTIFFOOOK....",
    "........KOOITTTTIIOOOK.....",
    "........KOOTITTIIIOKK......",
    "........KOOTITTIIOOKK......",
    "........KOOOITIIIOOOOK.....",
    ".........KOOTTIIOOOOK......",
    ".........KOOTTTOOOOK.......",
    ".........KOOTTOOOKK........",
    ".........KOOTTOOK..........",
    "..........KOTOOK...........",
    ".........KJOOKK............",
    ".........KTOK..............",
    "........KTJJK..............",
    "........KTJK...............",
    ".......KTJJK...............",
    ".......KTJK................",
    "......KTJJK................",
    "......KTJK.................",
    ".....KTJJK.................",
    ".....KTJK..................",
    "....KTJJK..................",
    "...KTJJK...................",
    "...KTJJK...................",
    "..KTJJK....................",
    "..KTJJK....................",
    ".KTJJK.....................",
    ".KTJJK.....................",
    "KTJJK......................",
    "KJJJK......................",
    "KJJK.......................",
    ".KK........................"
  ] };

  const leaves = { x: 0, y: 27, rows: [
    ".............K................K......................",
    "............KVKK.............KVK.....................",
    ".............KVVK............KVVK....................",
    ".............KVVVK..........KVVVVK...................",
    "..............KVNVKK........KVVNVVK..................",
    "..............KVVNVVK.......KVVNVVK..................",
    "...............KVNNVVK......KVNNVVK.............KKKK.",
    "...............KVVNNVK.....KVVNUVK........KKKKKKVVVVK",
    ".KKKKKKKKKKKKK..KVLNNVK....KVVNUVK....KKKKVVVVVVVVKK.",
    "KVVVVVVVVVVVVVKKKVVLNVK....KVVUVVK...KVVVVVVVNNNKK...",
    ".KKVVVVVNNVVVVVVKKVLNNVK...KVNUVVK..KVVVVNNNNNNK.....",
    "...KKKVVVNNUUVVVVVVVLNNK..KVVNUVK..KVVVVNNNNNKK......",
    "......KKVVVUUUUVVVVVNLNNK.KVVUNVKKKVVVVNLNNNK........",
    "........KKKVUUUUNNVVVLNNK.KVNUNVKVVVVNNLNNNK.........",
    "...........KKKUUUNNNNNLNNKVVNUNVVVVVNNLNNKK..........",
    "..............KUUUUNNNLNNKVVNUNVVVVNLLNNK............",
    "...............KUUUUNNNLNKVNUNNVVVNLNNNK.............",
    "................KKUUUUNNNNVNUNVVVNLNNKK..............",
    "..................KUUUUNNNVNUNVNNLNNK................",
    "...................KNUUUNNVUNNNNNNNK.................",
    "...................KVNUUUUNUNNNNNVK..................",
    "....................KVVUUUUNNNNNVK...................",
    ".....................KVVNUUNNNNVK....................",
    "......................KVVNNNNVVK.....................",
    ".......................KVVVVVVK......................",
    "........................KKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    for (const [i, stem] of [left, center, right].entries()) {
      bend(stem, (j, y) => .127 * (49 - y) * Math.sin(a - .45 * i + y * .02));
    }
    paint(leaves);
    if (t > 12 && t < 40) {
      const x = 34 + Math.round(.7 * (t - 12));
      const y = 6 + Math.round(2 * Math.sin(a * 4));
      disk(x, y, 1, "I");
      span(x + 1, y - 1, 2, "F");
    }
    return canvas;
  };
})();
return pampas_16bit;
},
function(){
const accordion_16bit = (() => {
  // 旅のアコーディオン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", a: "#202e63"
  };

  const keyboard = { x: 3, y: 3, rows: [
    ".....KKKKKKKKKK....",
    "....KKKKKKKKKKKK...",
    "...KKKEEEEEEEEKKK..",
    "..KKKETTTTTOOOEKKK.",
    ".KKKEPPPPPYYYGEEKKK",
    ".KKMRPPPPPHGGGHEMKK",
    ".KKMRRRRRRRGGGREMKK",
    "KKKDDDDDDDDDHRREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAKKKKKKDREMKK",
    "KKDDDDDKKKKKKDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAKKKKKKDREMKK",
    "KKDDDDDKKKKKKDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAAAAAAADREMKK",
    "KKDDDDDDDDDDDDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAKKKKKKDREMKK",
    "KKDDDDDKKKKKKDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAKKKKKKDREMKK",
    "KKDDDDDKKKKKKDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAKKKKKKDREMKK",
    "KKDDDDDKKKKKKDREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDWWWWWWWWWADREMKK",
    "KKDAAAAAAAAAADREMKK",
    "KKDDDDDDDDDDDDREMKK",
    "KKKDDDDDDDDOOOREMKK",
    ".KKMRRRRRRYYYGREMKK",
    ".KKMERRRRRHGGGHEMKK",
    ".KKKMERRRRRGGGEMKKK",
    "..KKKMEEEEEEHEMKKK.",
    "...KKKMMMMMMMMKKK..",
    "....KKKKKKKKKKKK...",
    ".....KKKKKKKKKK...."
  ] };

  const buttons = { x: 32, y: 3, rows: [
    "....KKKKKKKKK.......",
    "...KKKKKKKKKKK......",
    "..KKKEEEEEEEKKK.....",
    ".KKKEPPPPPPPEKKK....",
    "KKKERRROOORREEKKK...",
    "KKMRRRYYYGRRREMKK...",
    "KKMRRRHGGGHRREMKKK..",
    "KKMRRRRGGGRRREMKKKK.",
    "KKMRRRRRHRRRREHJHKKK",
    "KKMRMMMMMMMMMHJJJHKK",
    "KKMRMEEEEEEEMHOOJHKK",
    "KKMRMEFEEEEEMHOOJHKK",
    "KKMPMFFFEEFEMHOOJHKK",
    "KKMPMKFKEFFFMHOOJHKK",
    "KKMPMEKEEKFKMHOOJHKK",
    "KKMPMEFEEEKEMHOOJHKK",
    "KKMPMFFFEEFEMHOOJHKK",
    "KKMPMKFKEFFFMHOOJHKK",
    "KKMPMEKEEKFKMHOOJHKK",
    "KKMPMEFEEEKEMHOOJHKK",
    "KKMPMFFFEEFEMHOOJHKK",
    "KKMPMKFKEFFFMHOOJHKK",
    "KKMPMEKEEKFKMHOOJHKK",
    "KKMPMEFEEEKEMHOOJHKK",
    "KKMPMFFFEEFEMHOOJHKK",
    "KKMPMKFKEFFFMHOOJHKK",
    "KKMPMEKEEKFKMHOOJHKK",
    "KKMRMEFEEEKEMHOOJHKK",
    "KKMRMFFFEEFEMHOOJHKK",
    "KKMRMKFKEFFFMHOOJHKK",
    "KKMRMEKEEKFKMHOOJHKK",
    "KKMRMEEEEEKEMHOOJHKK",
    "KKMRMEEEEEEEMHOOJHKK",
    "KKMRMEEEEEEEMHJJJHKK",
    "KKMRMMMMMMMMMHHJHHKK",
    "KKMRRRROOORRREHHHKKK",
    "KKMRRRYYYGRRREMKKKK.",
    "KKMRRRHGGGHRREMKKK..",
    "KKMERRRGGGRREEMKK...",
    "KKKMERRRHRREEMKKK...",
    ".KKKMEEEEEEEMKKK....",
    "..KKKMMMMMMMKKK.....",
    "...KKKKKKKKKKK......",
    "....KKKKKKKKK......."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const reach = Math.round(2 + 4 * Math.cos(a));
    const left = 17 - reach, width = 19 + reach * 2;
    for (let i = 0; i < width; i++) {
      const fold = i * 6 / width;
      const q = fold - Math.floor(fold);
      const offset = Math.round(3 * Math.abs(2 * q - 1));
      const color = q < .21 ? "a" : q < .48 ? "B" : q < .76 ? "S" : "D";
      for (let j = 7 + offset; j < 43 - offset; j++) {
        const edge = j < 9 + offset || j >= 41 - offset;
        dot(left + i, j, edge ? "K" : j === 13 || j === 35 ? "G" : color);
      }
    }
    paint(keyboard, -reach);
    paint(buttons, reach);
    const k = Math.floor(t / 4);
    const key = [1, 3, 4, 2, 5, 3, 6, 4, 2, 3, 1, 0][k];
    if (t % 4 < 3) {
      span(6 - reach, 11 + 4 * key, 8, "S");
      span(6 - reach, 12 + 4 * key, 8, "C");
    }
    return canvas;
  };
})();
return accordion_16bit;
},
function(){
const buffboots_16bit = (() => {
  // 移動速度アップ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", z: "#9cffe7"
  };

  const boot = { x: 2, y: 2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKK.......................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK......................",
    ".KKKNNNNNNNNNNNNNNNNNNNNNKKK.....................",
    "KKKNUUUUUUUUUUUUUUUUUUUUNNKKK....................",
    "KKVUUULLLLLLLLLLLLLLLUUUUNVKK....................",
    "KKVUUULLLLLLLLLLLLLLLUUUUNVKK....................",
    "KKVUUUUUUUUUUUUUUUUUUUUUUNVKK....................",
    "KKVUUUUUUUUUUUUUUUUUUUUUUNVKK....................",
    "KKVUUUUUUUUUUUUUUUUUUUUUUNVKKK...................",
    "KKVTTTTTTTTTTTTTTTTTTTTTTNVDKK...................",
    "KKKTTTTTTTTTTTTTTTTTTTTTTVDDKK...................",
    ".KKKVVVVVVVVVVVVVVVVVVVVVVDDKK...................",
    "..KKKKDDNNNUUUUUUUUUNNNNNVDDKK...................",
    "...KKKDDDNNUUUUUUHFFNNNNNVDDKK...................",
    "....KKDDDNNNUUUUUHHHFFFFNVDDKK...................",
    "....KKDDDNNNUUUUUUUHHHHHFFDDKK...................",
    "....KKKDDDNNUUUUUUUNNNHHHHHHKK...................",
    ".....KKDDDNNUUUUUUUHFFNNVHHHKKK..................",
    ".....KKDDDNNUUUUUUUHHHFFFVDDDKK..................",
    ".....KKDDDDNUUUUUUNNNHHHHFFDDKK..................",
    ".....KKKDDDNNUUUUUNNNNNHHHHHHKK..................",
    ".....KKKDDOOOUUUUUNNHFFNVVHHHKK..................",
    ".....KKGGGGGGGOUUUNNHHHFFFFDDKKK.................",
    "....KKKGYYYYYGOOUUUNNNHHHHHFFDKKK................",
    "....KKGGYYYNYGGOUUUUNNNNNHHHHHHKKK...............",
    "....KKGGYYNNNGGOHUUUUNNNNNNNHHHDKKKKKKKKKK.......",
    "....KKGGGNNNNNGOHUUUUNNNNNNNVVDDDKKKKKKKKKKK.....",
    "....KKHGGGNNNGOOHUUUUUNNNNNNNVVDDDDDDDDDDKKKK....",
    "....KKDGGGGNGGOHUUUUUUUNNNNNNNVVDDDDDVVVVDDKKKK..",
    "....KKDHHHOOOHHHUUUUUNNNNNNNNNNVVVVVNNNNNVDDKKKK.",
    "...KKKVVHHHHHHHUUNNNNNNNNNNNNNNNNNNNNLLLNNVDDDKKK",
    "...KKDVVVNHHHNNNNNNNNNNNNNNNNNNNNLLLLLLLLLNDDDDKK",
    "...KKDVVVNNNNNNNNNNNNNNNNNNNNNNNNNLLLLLLLLLVDDDKK",
    "..KKKDVVNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLLNNNNNVDDKK",
    "..KKDDDVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVDDKK",
    "..KKDDDVVVVVVVVVVVVVVVNNNNNNNNNNNNNNNNVVVVVVVDDKK",
    "..KKDDJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDDKK",
    "..KKKJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJDKK",
    "..KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "..KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "..KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "..KKKHJHHHHHHHHHHHJJJJJJHHHHHHHHHHHHHHHHHHHHJHKKK",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "....KKKHHHHHHHHHHHKKKKKKHHHHHHHHHHHHHHHHHHHHKKK..",
    ".....KKHHHHHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKK.............................."
  ] };

  const speed = { x: 29, y: -1, rows: [
    "..........K..........",
    ".........KHK.........",
    "........KHGHK........",
    ".......KHGGGHK.......",
    ".....KKHGYYGGHKK.....",
    "....KHHGYYYGGGHHK....",
    "...KHGGYYYGGGGGGHK...",
    "..KHGYYYYGHGGGGGGHK..",
    ".KHGYYYYGHKHGGGGGGHK.",
    "KHGYYYGHHK.KHHGGGGGHK",
    "KHGYYGHKK...KKHGGGGHK",
    "KHGGGHK.......KHGGGHK",
    "KHGHHK.........KHHGHK",
    "KHHKK...........KKHHK",
    "KHK...............KHK",
    ".K.................K."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 5, y + 12, 1, 1);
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
    const t = frame % 36;
    const k = t % 18;
    const step = Math.sin(k * Math.PI / 18);
    const x = Math.round(4 * step);
    const y = -Math.round(3 * step);
    for (let i = 0; i < 3; i++) {
      const w = Math.round((12 - i % 2 * 4) * step);
      span(10 + x - w, 22 + 6 * i, w, "Z");
      span(10 + x - w, 21 + 6 * i, w, "z");
    }
    tilt(boot, 25, 38, .13 * step, x, y);
    const rise = Math.round(3 * Math.cos(t * Math.PI / 18));
    paint(speed, x, rise);
    paint(speed, x, rise + 10);
    return canvas;
  };
})();
return buffboots_16bit;
},
function(){
const browsertabs_16bit = (() => {
  // タブを切り替える　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const panel = { x: -1, y: 4, rows: [
    ".....KKKKKKKKKKKKK...KKKKKKKKKKKKK...KKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKK.KKKKKKKKKKKKKKK.KKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSKKKKKSSSSSSSSSSSKKKKKSSSSSSSSSSSKKK...",
    "..KKKSAAAAAAAAAASSKKKSAAAAAAAAAASSKKKSAAAAAAAAAASSKKK..",
    "..KKBAAAAAAAAAAAASBKBAAAAAAAAAAAASBKBAAAAAAAAAAAASBKK..",
    "..KKBAAAAAAAAAAAASBKBAAAAAAAAAAAASBKBAAAAAAAAAAAASBKK..",
    "..KKBAAAAAAAAAAAASBBBAAAAAAAAAAAASBBBAAAAAAAAAAAASBKK..",
    "..KKBAAAAAAAAAAAASBABAAAAAAAAAAAASBABAAAAAAAAAAAASBKK..",
    ".KKKBAAAAAAAAAAAASBSBAAAAAAAAAAAASBSBAAAAAAAAAAAASBKKK.",
    "KKKBBAAAAAAAAAAAASBSBAAAAAAAAAAAASBSBAAAAAAAAAAAASBBKKK",
    "KKDSBSAAAAAAAAAASSBSBSAAAAAAAAAASSBSBSAAAAAAAAAASSBBDKK",
    "KKDSSBSSSSSSSSSSSBSSSBSSSSSSSSSSSBSSSBSSSSSSSSSSSBSBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBDKK",
    "KKDSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSBDKK",
    "KKDSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSBDKK",
    "KKDSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSBDKK",
    "KKDBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBBDKK",
    "KKKDBSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBBDKKK",
    ".KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK.",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const tab = { x: 2, y: 1, rows: [
    "....KKKKKKKKK....",
    "...KbbbbbbbbbK...",
    "..KbccccccccbbK..",
    ".KbdnnnnnnddddbK.",
    "KacdnnnnnnddddbaK",
    "KacdddddddddddbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KaccccccccccccbaK",
    "KabccccccccccbbaK",
    ".KcccccccccccccK.",
    ".KcccccccccccccK.",
    ".KcccccccccccccK.",
    ".KcccccccccccccK.",
    "..KKKKKKKKKKKKK.."
  ] };

  const sun = { x: 15, y: 19, rows: [
    "..........KKK...........",
    ".........KOOOK..........",
    "...KKK...KOOOK...KKK....",
    "..KGGGK..KOOOK..KGGGK...",
    "..KGGGGKKOOOOOKKGGGGK...",
    "..KGGGGOGGGGGOOOGGGGK...",
    "...KGGGYYYYYGGGOOGGK....",
    "....KGYYFFFYYGGGOJK.....",
    "....KGYYFFFYYGGGOOK.....",
    ".KKKGGYYYYYYYGGGGOKKKKK.",
    "KOOOGGGYYYYYGGGGGOJOOOOK",
    "KOOOGGGGGGGGGGGGGOJOOOOK",
    "KOOOJGGGGGGGGGGGOOJOOOOK",
    ".KKKKGGGGGGGGGGGOJKKKKK.",
    "....KJGGGGGGGGGOOJK.....",
    "....KJJOGGGGGOOOJJK.....",
    "...KGGJJJOOOOOJJJGGK....",
    "..KGGGGJJJJJJJJJGGGGK...",
    "..KGGGGKKKJJJKKKGGGGK...",
    "..KGGGK..KOOOK..KGGGK...",
    "...KKK...KOOOK...KKK....",
    ".........KOOOK..........",
    ".........KOOOK..........",
    "..........KKK..........."
  ] };

  const leaf = { x: 15, y: 19, rows: [
    "...................KKK.",
    "...............KKKKVVVK",
    "..........KKKKKVVVVUUVK",
    ".......KKKVVVVVUUUUUUVK",
    "......KVVVVUUUUUUUUUVK.",
    ".....KVVVUUUUUUUUUUUVK.",
    "....KVVVUULLUUUUVVUVVK.",
    "...KVVUUULLLUUUVVVUVVK.",
    "..KVVUUULLLUUUVVVUUVVK.",
    ".KVVUUULVLUUUVVVUUVVVK.",
    ".KVVUULLVUUUVVVUUUVVK..",
    ".KVUULLLVUUVVVVVUVVVK..",
    ".KVUULLUVUVVVUUUUVVVK..",
    ".KVUUUUUVVVVUUUUVVVK...",
    "KVVUUUUVVVVUUUUVVVK....",
    "KVUUUUVVVUUUUVVVVVK....",
    "KVUUUVVVUUUUVVVVVK.....",
    "KVVVVVVVVVVVVVVVK......",
    "KVVVVVVVVVVVVKKK.......",
    ".KVVVVVVVKKKK..........",
    "KVVVKKKKK..............",
    "KVVK...................",
    ".KK...................."
  ] };

  const moon = { x: 14, y: 19, rows: [
    ".......K..............",
    ".....KKGK.............",
    "....KYYYK.............",
    "...KYYYK..............",
    "..KYYYYK..............",
    "..KYYYYK..............",
    ".KOYYYYK..............",
    ".KYYYYYK..............",
    "KOYYYYYYK.............",
    "KOYYYYYYK.............",
    "KOGYYYYYYK............",
    "KOGYYYYYYK............",
    "KOOYYYYYYYKK..........",
    ".KOGYYYYYYYYKK.....KK.",
    ".KOOGYYYYYYYYYKKKKKOOK",
    "..KOGGGGYYYGGGGGGGGOK.",
    "..KOOGGGGGGGGGGGGGOOK.",
    "...KOOOGGGGGGGGGOOOK..",
    "....KOOOOGGGGGOOOOK...",
    ".....KKOOOOOOOOOKK....",
    ".......KKOOOOOKK......",
    ".........KKKKK........"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const i = Math.floor(t / 24);
    const k = t % 24;
    paint(panel);
    paint(tab, 16 * i, k < 6 ? Math.round(3 * (1 - k / 6)) : 0);
    span(5 + 16 * i, 18, 11, "c");
    const y = k < 6 ? 3 - Math.round(k / 2) : 0;
    paint([sun, leaf, moon][i], 0, y);
    if (i === 2 && k >= 6) shine(31, 24, k % 8 < 4 ? 2 : 1, "O");
    return canvas;
  };
})();
return browsertabs_16bit;
}
]);
