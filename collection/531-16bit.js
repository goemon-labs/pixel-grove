window.pixelBatch("531-16bit",[
function(){
const puppeteer_16bit = (() => {
  // 人形つかい　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", Z: "#10959a",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    s: "#f39964", t: "#ffdab3"
  };

  const artist = { x: -1, y: -1, rows: [
    "..................KKK......................",
    "............KKKKKKfffKK....................",
    ".........KKKffffffgggffKK..................",
    "........KffffghhhhgggggffKK................",
    ".......KffgghhiihhhhhhgggffK...............",
    "......KffgghiiiihhhhhhhggggfK..............",
    ".....KfgghiiiiihhhhhhhhhggggfK.............",
    "....KfgghiiiihhhhgggghhhhgggfK.............",
    "....KfGGGiihhhhhgggggggggGGGGHK............",
    "....KYYYGGhhhhgggggGGGGGGGGGGHKK...........",
    "...KHYYYGGHghGGGGGGGGGGGGGHHHHffKK.........",
    "...KHYYYGGHGGGGGGGGGHHHHHHHggggfffKK.......",
    "...KHGGOGHHGGGHHHHHHHgggggggggggggffK......",
    "...KHGGOHHHHHHHgggggggggggggfffffffKKKK....",
    "..KHfGGOHggggggggffffffffffffffffKKKtttK...",
    "..KgGGGOfffffffffffffffffffffffKK.KIIIttK..",
    ".KffGGOOfffffHHHHtttttHHHttttttK.KIIIIIttK.",
    ".KHJGGOffffJJJHHtttttttHttKKKtttKHtIIItttHK",
    ".KHJGGOffOJJJJttKKKttttttKKWWKttKHtttttttHK",
    ".KYYYYOOOOOJJJJKKWWKtttttKKWWKttKHHtttttHHK",
    "KYYYYYYOOOOJJJJKKWWKtttttKKKKKttMRHHtttHHK.",
    "KYYYYYYOOOOJJJJKKKKKtttttKKKKKtMRRRHHHHHMK.",
    "KYYYYYYOOOHHJJtKKKKKtttttKZZZKMRRRRRHHHMMK.",
    ".KYYYYOOOOHHHJtKZZZKttttttKKKtMRRRRRRMMMK..",
    "..KOOOOOOHHHHHttKKKttttttttttMRRRRRRMMMK...",
    "...KKHHHHHHHHHPPPPttttttttttMRRRRRRMMMK....",
    "....KHHHHHHHHHPPPPttttHHHttMRRRRRRRMMK.....",
    "....KRHHHHHHHsttttttttttttMRRRRRRRMMK......",
    "....KPPHHHHHsssttttttttttMRRRRRRRMMMK......",
    "...KRRPPHHHHHHsssstttttssMRRRRRRMMMK.......",
    "...KRRRPPPRRRRHHHsssssYYEMRRRRRMMMK........",
    "...KRRRRRRRRRRREMRREGGYYEMRRRRMMMK.........",
    "...KMRRRRRtttssEMRRGGGEEEMMMMMMMK..........",
    "....KRRRtIIIIItsRREGGEEEEMMMMMMK...........",
    "....KMRttIIIIIttsREGGYYEEMMMKKK............",
    ".....KMttIIIIIttsHEGGYYEEEMK...............",
    "....KMMtttttttttsHEGGEEEEEMMK..............",
    "....KMMHtttttttsHHEGGEEEEEEMK..............",
    "...KMMMEHHtttssHHEEGGMEEEEEEMK.............",
    "...KMMEERHHHHHHHEEEMMMMMEEEEMK.............",
    "..KMMMEEEEEHHHEEEMMMMMMMMMMEEMK............",
    "..KMMMEEEEEEEEEEMMMgggMMMMMMMMK............",
    ".KMMMMMMMMMMMMMMMKKggggggfKKMMMK...........",
    ".KMMMMMMMMMMMMMfKKKggggggfKKKKK............",
    "..KKKKKKgggggggfKKKggggggfKK...............",
    "......KKgggggggfKKKfgHHHHHHHK..............",
    "......KKHHHHHHHfKKKKHOOOOOOOHK.............",
    "......KHOOOOOOOHK.KHJJJJJJJJHHK............",
    ".....KHJJJJJJJJHHKKDHJJJJJJHHDK............",
    ".....KDHJJJJJJHHDK.KDHHHHHHHDK.............",
    "......KDHHHHHHHDK...KDDDDDDDK..............",
    ".......KDDDDDDDK.....KKKKKKK...............",
    "........KKKKKKK............................"
  ] };

  const control = { x: 33, y: 7, rows: [
    ".....KKK................",
    "....KTTHK...............",
    "....KTTTHKK.......KKKKK.",
    "....KHTTTTHK.KKKKKOOOOHK",
    ".....KHTTTTHKOOOOOOOOOHK",
    "....KKKHHTTTHOOOOOOHHHHK",
    ".KKKOOOOOHTTTHHHHHHHKKK.",
    "KOOOOOOOOOHTTTTHKKKK....",
    "KOOOOHHHHHHHTTTTHK......",
    "KHHHHHKKKKKKHHTTTHK.....",
    ".KKKKK......KKHTTHK.....",
    "..............KHHHK.....",
    "...............KKK......"
  ] };

  const leftLeg = { x: 38, y: 41, rows: [
    "...KKK.",
    "..KTTJK",
    "..KTTJK",
    ".KTTTJK",
    ".KTTJJK",
    ".KTTJK.",
    "KTTTJK.",
    "KTTJJK.",
    "KTTJK..",
    "KJJJK..",
    ".KKK..."
  ] };

  const rightLeg = { x: 44, y: 40, rows: [
    ".KKK....",
    "KOOHK...",
    "KOOOHK..",
    "KHOOHK..",
    ".KOOOHK.",
    ".KHOOHK.",
    "..KOOOHK",
    "..KHOOHK",
    "...KOOHK",
    "...KHHHK",
    "....KKK."
  ] };

  const doll = { x: 36, y: 24, rows: [
    ".....KKKKK.....",
    "...KKJJJJJK....",
    "..KOIIIOOOJK...",
    ".KOIIIIIOOOJK..",
    ".KIIIIIIIOOJJK.",
    "KOOIIIIIOOOOJK.",
    "KOOOIIKKOOOKKHK",
    "KOOOOOKKOOOKKHK",
    "KHOOOOKKOOOKKHK",
    ".KOOOOOOOOOJHK.",
    ".KHOOOOOJJJHHK.",
    "..KHHJJJJJHHK..",
    "...KHHHHHHHK...",
    "....KJHHHIJK...",
    "...KHOOOOOJHK..",
    "...KHOOOOOJHK..",
    "...KHOOOOOJHK..",
    "...KHOOOOOJHK..",
    "...KHJOOOJJHK..",
    "....KHJJJJHK...",
    ".....KHHHHK....",
    "......KKKK....."
  ] };

  const arm = { x: 35, y: 37, rows: [
    ".....KKKKK.",
    ".KKKKTTTTHK",
    "KTTTTTTTTHK",
    "KTTTTTHHHHK",
    "KHHHHHHKKK.",
    ".KKKKKK...."
  ] };

  const far = { x: 46, y: 35, rows: [
    ".....KKKK.",
    "...KKIIIJK",
    ".KKIIIIIJK",
    "KIIIIIJJJK",
    "KIIIJJJKK.",
    "KJJJJKK...",
    ".KKKK....."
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
    const bow = Math.max(0, Math.min(1, (t - 33) / 9, (57 - t) / 8));
    const wave = Math.sin(3 * a) * (1 - bow);
    const y = Math.round(1.7 * wave);
    const x = Math.round(3 * bow);
    paint(artist);
    function thread(x1, y1, x2, y2) {
      for (let j = 0; j <= y2 - y1; j++) dot(Math.round(x1 + (x2 - x1) * j / (y2 - y1)), y1 + j, "B");
    }
    thread(37, 14, 37 + x, 39 + y - Math.round(4 * wave));
    thread(43, 12, 44 + x, 28 + y);
    thread(53, 11 + Math.round(2.5 * wave), 52 + x, 37 + y - Math.round(4 * wave));
    tilt(control, 36, 16, .15 * wave);
    tilt(far, 47, 38, -.72 * wave, x, y);
    tilt(rightLeg, 45, 42, -.57 * wave, 0, y);
    tilt(leftLeg, 41, 42, .39 * wave, 0, y);
    tilt(doll, 43, 42, .48 * bow, 0, y);
    tilt(arm, 42, 38, .85 * wave, x, y);
    return canvas;
  };
})();
return puppeteer_16bit;
},
function(){
const cinderhound_16bit = (() => {
  // 炭火の番犬　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    o: "#ff6b22"
  };

  const body = { x: 5, y: 12, rows: [
    "...KKKKK..................................",
    "..KKDDDKK.................................",
    "..KKDDDKK.................................",
    "..KKDDDKK.................................",
    "..KKDDDKK.................................",
    "..KKDDDKKK................................",
    "..KKDDDDKK...KKKKKKK......................",
    "..KKDDDDKKKKKDDDDDDDKKK...................",
    "..KKKDDDKKDBBBBBBBBBDDDKK.................",
    "...KKDDDDBBBBBBBBBBBBBDDDK................",
    "...KKDDBBBBBBBBBBBBBBBBBDDK...............",
    "...KKDBBBBBBBBBBBBBBBBBBBDDKKK............",
    "...KKBBBBBBBBBBBBBBBHHHHHHHHHHK...........",
    "...KKBBBBBBBBBBBBBBBHHGGGHHHHHK...........",
    "...KDBBBBBBBBBBBBBBBBHGGGGHHHHHK..........",
    "...KBBBBDDDDDBBBBBBBBHGGGGHHHHHK..........",
    "..KKBBDBBBBBDDDDDDDDDHHGGGGHHHHK..........",
    "..KKBBSSSSSBRREDDDDDDHHGGGGGHHHHK.........",
    "..KKBSSSSSSERREDDDDDDDHHGGGGHHHHK.........",
    "..KKBSSSSEEERRDDDDDDDDHHHGGGGHHHHK........",
    "..KBBSSEEEEERRRDDDDDDDHHHGGGGGHHHDKK......",
    "..KBBBEEEESBDRRDDDDDDDHHHHYYYGGHHDDDK.....",
    "..KBBBEEBBBBDGRDDDDDDDDHHYYYYYGGHHDDDK....",
    "..KKBBBBBBBBGRRDDDDDDDDHHGYYYGGGHHDDDDK...",
    "..KDBBBBBBBGDDDDDDDDDDDDHGGGGGGGHDDDDDKK..",
    ".KDDKBBBBBGBDDDDDDDDDDBBHHGGGGGHHDDDDDDKK.",
    "KKKDKKDBBGBDDDDDDDDDDBBBBHHGGGHHDDDDDDDKKK",
    ".KKKDKKKDDDDDDDDDDDDBBBBBBHHHHHDDDDDDDKKKK",
    "..KKKDKKKKKDDDDDDDKDBBBBBBBHHHBDDKDDDKKKK.",
    "...KKKKKKKKDDDDDDDDKDBBBBBBBBBSSKDDDKKKK..",
    "....KKKKKKKKKKKKKKKKKDBBBBBSSDSSKKKKKKK...",
    ".....KKKKKK.........KKDDDDDSSDKKKKKKKK....",
    ".....................KKKKKKKKKKKKKKKK.....",
    "......................KKKKKKKK............"
  ] };

  const ear = { x: 18, y: 5, rows: [
    "...KK.............",
    ".KKKKKK...........",
    "KKKKKKKKK.........",
    "KKBKKKKKKKK.......",
    ".KKBBKKKKKKKK.....",
    ".KKBBMBKKKKKKK....",
    "..KKBBMMBKKKKKK...",
    "..KKBBMMMBBKKKK...",
    "...KKBBMMMMBKKKK..",
    "...KKBBBRRMMKKKK..",
    "....KKBBRRRMBKKK..",
    "....KKBBBRRRBKKK..",
    "....KKKBBMRRRBKKK.",
    ".....KKBBBMRRBKKK.",
    ".....KKKBBBBBBBKK.",
    "......KKKKKBBBBKK.",
    "......KKKKKKKKKKKK",
    ".......KKKKKKKKKKK",
    ".......KKKKKKKKKK.",
    "........KKKKK....."
  ] };

  const far = { x: 34, y: 4, rows: [
    "............K.",
    "..........KKKK",
    "........KKKKKK",
    ".......KKKKDKK",
    "......KKKKKDKK",
    "......KKKKDDKK",
    ".....KKKKKDDKK",
    ".....KKKKDEEKK",
    "....KKKKKDEEKK",
    "....KKKKDEEEKK",
    "...KKKKKDEEKKK",
    "..KKKKKDDEEKKK",
    "..KKKKKDEEEKKK",
    ".KKKKKDDEEDKKK",
    ".KKKKKDDEEDKKK",
    "KKKKKDDDKKKKK.",
    ".KKKKKKKKKKK..",
    "..KKKKKKKKK...",
    "....KKKKKK....",
    ".....KKKK.....",
    ".......K......"
  ] };

  const head = { x: 22, y: 12, rows: [
    "............KKKKKKK............",
    ".........KKKDDDDDDDKKK.........",
    ".......KKDBBBBBBRRBDDDKK.......",
    "......KDBBBBBBBRRRBBBDDDK......",
    ".....KBBBBDDBBBRRBBBBBBDDKK....",
    "....KBBBBDDDDDRRRBBBBBBBDDDK...",
    "...KBBBKDDDDDRGRDDBBBDDDDDDK...",
    "..KBBBKKKKDDDRRGDDDDDDDDDKDDK..",
    "..KBBKKKKKKDDDDDGDDDDDDDKKKDK..",
    ".KDBDKRRKKKKDDDDDGDDDDDKKKKRDK.",
    ".KBDKKRRRRKKKDDDDDDDDDKKKRRRDK.",
    "KKDKKKRYYRRRKKDDDDDDDKKRRRYKDKK",
    "KKKKKKRYYYYYRRDDDDDDKRRRYYYKKKK",
    "KKDKKKKRYYYYYYRRDDDDDDDDYYRKKKK",
    "KKDKKKKRYYYYYRRBBBBBBBBKKKRKKKK",
    "KKDDKKKRYYYYYBBBBBBBBKKKKKKKKKK",
    ".KKDKKKRRRYYBBBBBBBBKKKAAAKKKK.",
    ".KKDDKKKKKRRBBBBBBBBKKKKKKKKKK.",
    "..KDDKKKKKKKBBBBBBBBKKKKKKKKKKK",
    "..KDDDKKKKKKBBBBBBBBBKKKKKKKDKK",
    "...KKKDDKKKKBBBBBBBBBBBKKKBDDKK",
    "....KKKDDDDKKBBBBWWBBBBBBBDDKK.",
    ".....KKKKDDDKKKBBWWWWBBBDDKKKK.",
    "......KKKKKKDKKKKDWWDDDDKKKKK..",
    ".......KKKKKKKKKKKWWKKKKKKKK...",
    ".........KKKKKKKKKWKKKKKKK.....",
    ".............KKKKKKKKKK........"
  ] };

  const flame = { x: 0, y: 0, rows: [
    "............K.......",
    "...........KMK......",
    "..........KMMK......",
    "....K.....KMMK......",
    "...KMK...KMRMK......",
    "...KMMK..KRRMK......",
    "..KMMMK.KMRRMMK.K...",
    "..KMRMMKMRRRMMKKMK..",
    "..KMRMMKMRRoRMKMMK..",
    ".KMMRRMMRRRoRMMMMMK.",
    ".KMMRRMRRRooRMMMRMK.",
    "KMMRRRRRRRoooMRRRMK.",
    "KMMRRRRRRooGoRRoRMK.",
    ".KMRRooRRoGGooooRRMK",
    ".KMRRRoooGGGGooRRRMK",
    "..KMRRooGGYYGooRRRK.",
    "..KMMRRGGGYYGGoRRMK.",
    "...KMMRoGGYYGGRRMK..",
    "...KMMMMGGYYGoRMMK..",
    "....KKMMMGGRMMMMK...",
    "......KKKKMMMMKK....",
    "..........KKKK......"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const perk = Math.max(0, Math.min(1, (t - 5) / 7, (38 - t) / 10));
    paint(body);
    tilt(far, 40, 19, .95 * (1 - perk));
    tilt(ear, 29, 21, -.94 * (1 - perk));
    paint(head, 0, Math.round(1 - 2 * perk));
    bend(flame, (j, y) => (20 - y) * .2 * Math.sin(a * 3 + j * .14), Math.round(Math.cos(5 * a)));
    if (perk && t % 12 < 8) {
      const age = t % 12;
      disk(14 + Math.round(age / 2), 10 - age, 1, "G");
    }
    return canvas;
  };
})();
return cinderhound_16bit;
},
function(){
const mantis_16bit = (() => {
  // お祈りカマキリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a"
  };

  const insect = { x: -1, y: 13, rows: [
    "...............................................K....",
    "..............................................KUK...",
    "...............................KKKKK..........KUUK..",
    "..............................KVUUUVK........KUUUUK.",
    "..............................KVUUUVK........KUUUUK.",
    ".............................KVULUUVK........KLUUUUK",
    ".KKKKKKK.....................KVULUUVK.......KNLUUUUK",
    "KVVVVVVVKKKKKKKK............KVULUUVVK.......KNLNUUUK",
    ".KNUUUUUVVVVVVVVKK..........KVULUUVVK.......KNLNUUUK",
    ".KVNUUUUUUUUUUUVVVK.........KVLVVVVKK.......KLNNUUK.",
    "..KVNNLLUUUUUUUUUVVKK......KVULVVVVVVKK....KNLNNKUK.",
    "...KVNNNLLLUUUUUUUUVVK.....KVLUVVVVVVVVKKK.KNLNNKUK.",
    "....KVNNNNNLLLUUUUUUUVKK...KVLUUVVVVVVVVVVKKNLNK.K..",
    "....KVVVNNNNNULLVVVUUUUVK.KVULUUVVKVVVVVVVVVLNNK....",
    ".....KVVVNNNNNNUNNVVUUNVVKKVLUUUVK.KKVVVVVVNLNNK....",
    "......KVVVNNNNNNNNVVVUNNNVVULUUVVK...KKKVVVNNNNK....",
    ".......KKVVVNNNNNNVVVVNNNNVLUUUVVK......KKVNNNK.....",
    ".........KKVVVNNNNVVVVVNNNVLUUVVK.........KNNNK.....",
    "...........KVVVNNNNVVVVVNVLUUUVVK..........KKK......",
    "............KKVNNVVNVVVVVVLUUUVK....................",
    "..............KNNVVVVVVVVUUUUVVK....................",
    "..............KNNVVVVVVVVUUUVVVK....................",
    "..............KNNVVKKKKVVUUUVVVVK...................",
    ".............KVNNVK....KVUUUVVVVK...................",
    ".............KNNNVK....KVVVVVVVVK...................",
    "............KVNNVK.....KVVVVVKVVVK..................",
    "............KVNNVK......KKKVVKKVVK..................",
    "...........KVVNNK.........KVVKKVVVK.................",
    "...........KVVNNK.........KVVK.KVVK.................",
    "..........KVNNNNK.........KVVK.KVVK.................",
    "........KKNNNNNNK........KVVVK.KVVVKKKKKKK..........",
    "......KKNNNNNNNKKKKKKK...KVVKKKKKVVVVVVVVVK.........",
    ".....KNNNNNVVVVVVVVVVVK..KVVVVVVVVVVVVVVVVK.........",
    ".....KNNNKKKKVVVVVVVVVK..KVVVVVVVVKKKKKKKK..........",
    "......KKK....KKKKKKKKK....KKKKKKKK.................."
  ] };

  const face = { x: 16, y: -1, rows: [
    "...........................KKK.",
    ".KK....................KKKKDDDK",
    "KDDKK.................KDDDDKKK.",
    ".KKDDKKK..............KDDKK....",
    "...KKDDDK............KDDDK.....",
    ".....KDDDK...........KDDK......",
    "......KDDDK.........KDDDKK.....",
    ".....KKNNNDK........KDDNNNKK...",
    "....KUUUUUNNK....KKKDULLLUNNK..",
    "...KLLLLLUUNNKKKKVVVULLLLLUNVK.",
    "..KULLLLLUUUNNVVVVUUULLLKKKUNK.",
    "..KLLLLLLKKKNNUUUUUUULLKKWWKNK.",
    ".KUULLLLKKWWKNUULLLUUULKKWWKNVK",
    ".KUULLLLKKWWKNVLLLLUUUUKKKKKNVK",
    ".KUUUUUUKKKKKNVLLLLUUUUKKKKKNVK",
    ".KVUUUUUKKKKKNVLLLLLUUUKZZZKVK.",
    "..KUUUUUKZZZKNLLLLLLVUUUKKKNVK.",
    "..KVUUUUUKKKNVLLLLLUVVVNNNVVVK.",
    "..KVVUUUUUNNVVULLLLUUVVVVVVVK..",
    "...KVVVNNNVVVUUUULUUUUUVVVKK...",
    "....KVVVVVVVVUUVVUUUUUUVKK.....",
    ".....KKVVVKKVVUUUVVVUUVK.......",
    ".......KKK..KVVUUUUUUVK........",
    ".............KVVVUUUVVK........",
    "..............KVVVVVVK.........",
    "...............KKKKKK.........."
  ] };

  const arm = { x: 25, y: 16, rows: [
    "................K...",
    "..............KKVK..",
    "............KKVVVK..",
    "...........KVVVUUVK.",
    "...........KVUUUUVK.",
    "...........KVULLUVK.",
    ".KKKK.....KVVULLUVVK",
    "KUUVVK....KVULLLUVVK",
    "KUUUVVK...KVULLVVVVK",
    "KVUUUVVK..KVULLVVVK.",
    "KVVUUUVVK.KVULLKVVK.",
    ".KVVUUUVVKVULLLKVK..",
    "..KVVUUUVVVULLVKVK..",
    "...KVVUUVVVULLK.K...",
    "....KVUUUVVLLLK.....",
    ".....KVUUVULLVK.....",
    ".....KVVUVULLVK.....",
    "......KVVVUUVVK.....",
    ".......KVVUVVVK.....",
    "........KVVVVVK.....",
    ".........KVVVVK.....",
    "..........KKKK......"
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
    const a = t * Math.PI / 24;
    const strike = Math.max(0, Math.min(1, (t - 19) / 3, (32 - t) / 7));
    paint(insect);
    tilt(face, 32, 20, .17 * Math.sin(a));
    if (strike) {
      for (let j = 0; j < 2; j++) {
        for (let i = 0; i <= Math.round(8 * strike); i++) disk(27 + i, 24 + Math.round(i * .65), 3 - j, j ? "U" : "V");
      }
    }
    tilt(arm, 26, 23, -.86 * strike, Math.round(8 * strike), Math.round(5 * strike));
    return canvas;
  };
})();
return mantis_16bit;
},
function(){
const frostglaive_16bit = (() => {
  // 氷月の薙刀　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const pole = { x: -1, y: 0, rows: [
    "....................................................K.",
    "..................................................KKaK",
    "................................................KKabaK",
    "..............................................KKabbbaK",
    "............................................KKabbbnbaK",
    "..........................................KKabbbcnnaaK",
    "........................................KKabbbcdnnbaK.",
    "......................................KKabbbcddnnnWaK.",
    ".....................................KabbbcdddnnnWWaK.",
    "....................................KabbcdddnnnnnWaaK.",
    "...................................KabcddddnnnnnWWaaK.",
    "..................................KabdddddnnnnnnWWaaK.",
    ".................................KabdddddnnnnnnWWaaK..",
    "................................KabdddddnnnnnnnWWaaK..",
    "...............................KabcddddnnnnnnnWWWaK...",
    "..............................KabcddddnnnnnnnnWWaaK...",
    ".............................KaacddddnnnnnnnnWWWaK....",
    "............................KaabddddnnnnnnnnbWWWaK....",
    "........................KKKKaabcdddnnnnnnnnbWWWaK.....",
    ".......................KGYGHabcdddnnnnnnnnWWWWWaK.....",
    ".......................KGGYGHcdddnnnnnnnWWWWWWaK......",
    ".......................KGGGYGHddnnnnnnWWWWWWWaK.......",
    "......................KKHGGGOOOnnnnnWWWWWWWaaK........",
    ".....................KOOHGGGGGGGOnWWWWWWWWaaK.........",
    ".....................KOOOGYYcccGOOWWWWWWWaKK..........",
    ".....................KHOGGYdnnccGObbWWWaaK............",
    "......................KHGGadnnccaOHbbaaaK.............",
    ".....................KabGGadddccaOHHaaKK..............",
    "....................KabcHGaacccaaOHGHK................",
    "...................KabcccGGaaaaaOHGGGHK...............",
    "..................KabcccbHHHaaaHHHGGGGHK..............",
    ".................KabcccbbbHHHHHHHHGGGGHK..............",
    "................KabcccbbbaaaHHHOOHHGGGHK..............",
    "...............KabcccbbbaaaKKKHOOHKHHHHK..............",
    ".............KKDBBBDbbbaaaK...KHHHKKKKK...............",
    "............KOOBBBBDbbaaaK.....KKK....................",
    "............KOOOBBBDbaaaK.............................",
    "...........KDBOOOBDDaaaK..............................",
    "..........KDBBBOOODDaaK...............................",
    ".........KDBBBBBOOOaaK................................",
    "........KDBBBBBDDOOOK.................................",
    ".......KDBBBBBDDDaOOOK................................",
    ".....KKDBBBBBDDDaaKOOK................................",
    "....KGGDBBBBDDDaaK.KK.................................",
    "....KGGGBBBDDDaaK.....................................",
    "...KGGGGGDDDDaaK......................................",
    "..KYYYGGGGDDaaK.......................................",
    ".KYYYYYGGGGaaK........................................",
    "KHGYYYGGGHGGK.........................................",
    "KHGGGGGGGHGGGK........................................",
    "KHHGGGGGHHKGGK........................................",
    ".KHHGGGHHK.KK.........................................",
    "..KHHHHHK.............................................",
    "...KHHHK..............................................",
    "....KKK..............................................."
  ] };

  const shard = { x: -13, y: -8, rows: [
    ".aaaaaaaa.......",
    "abbbbbbbbaa.....",
    ".addddddbbbaa...",
    "..adnnnndbbbbaa.",
    "..abnnnnnnnnbbba",
    "...abddnnnnnbbba",
    "....abdddddddbba",
    ".....aabbbdddda.",
    ".......aaaabbba.",
    "...........aaa.."
  ] };

  const snow = { x: -2, y: -2, rows: [
    "..n..",
    ".WWW.",
    "nWWWn",
    ".WWW.",
    "..n.."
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
    const k = (t + 25) % 60;
    for (let i = 0; i < 3; i++) {
      const out = Math.max(0, Math.min(1, (k - 4 - 5 * i) / 8, (55 - k - 4 * i) / 7));
      if (out) tilt(shard, 0, 0, .17 * (i + 1), 38 + 4 * i - Math.round(7 * out), 23 - 5 * i - Math.round(6 * out));
    }
    paint(pole);
    if (k >= 17 && k < 32) shine(44, 16, 2);
    for (let j = 0; j < 3; j++) {
      const age = k - 22 - 5 * j;
      if (age >= 0 && age < 16) {
        const x = 48 + Math.round(3 * Math.sin(.34 * age + j));
        paint(snow, x, 5 + 2 * age);
      }
    }
    return canvas;
  };
})();
return frostglaive_16bit;
},
function(){
const tiramisu_16bit = (() => {
  // ティラミスのグラス　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const cup = { x: -1, y: 7, rows: [
    ".......................KKKK......................",
    "...................KKKKVVVVK.....................",
    "..................KVVVVLLLVK.....................",
    "..................KVLLLLLLVK.....................",
    ".......KKKK......KVVLLLLNVVK.....................",
    "......KVVVVKKKKK.KVLLLLNLVK......................",
    "......KVUUUVVVVVKKVLLLNLVVK......................",
    "......KVUUUUUUUVKVVLLNLLVVKKKK...................",
    "......KVVUUUUUUVKVLLNLLVVVHHHWKKKKKK.............",
    "......KVVUUUUUUUVVLNLLVVVJJJJHHHHHHHKKKK.........",
    "......KVVVVUUUUUVVNLLVVJJJJJJJJJJJJHHHHWKK.......",
    ".....KKVVVVVVUUUUNLVVVJJJJJJJJJJJJJJJJHHHWKK.....",
    "....KWHJJVVVVVVUNLVVJJTTTTTJJJJJJJJJJJJJHHHWK....",
    "...KWHJJJJOOVVVNVVVJJJJJJJJJJJJJJJJJJJJJJHHHWK...",
    "..KWHJJJOOOOOJJVVJJJJJJJJJJJJJJJJJJJJJJJJJHHHWK..",
    ".KWIHHJJOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHIWK.",
    "KBWIHHHJJJJJHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHIWBK",
    "KBWIIHHHHJJJHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHHIIWBK",
    "KBBWIIHHHHHHJJHHHHHJJJJJJJJJJJJJJJJHHHHHHHHIIWBBK",
    "KBBBWIIIHHHHHHHHHHHJJJJJJJJJJHHHHHHHHHHHHIIIWBBBK",
    ".KBBBWWIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIWWBBABK",
    ".KBABBBWWIIIIHHHHHHHHHHHHHHHHHHHHHHHIIIIWWBBBABK.",
    ".KBACBBBBWWWWIIIIIIIHHHHHHHHHIIIIIIIWWWWBBBBCABK.",
    ".KBACHHBBBBBBWWWWWWIIIIIIIIIIIWWWWWWBBBBBBHHCABK.",
    ".KBACHWWJBBBBBBBBBBWWWWWWWWWWWBBBBBBBBBBJHHICABK.",
    "..KBCCWWHHJJJBBBBBBBBBBBBBBBBBBBBBBBJJJHHHHHCABK.",
    "..KBCCWWHHHHHHJJJJJBBBBBBBBBBBJJJJJHHHHHHIIHCABK.",
    "..KBACWWWFFFHHHHHHHHHHHHHHHHHHHHHHHHHHHFFIICABBK.",
    "..KBACHWWFFFFFFFHHHHHHHHHHHHHHHHHHHHFFFFFIICABK..",
    "..KBBCCWWIIWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFIICABK..",
    "...KBCCWWHIWWFFFFFFFFFFFFFFFFFFFFFFFFFIICCICABK..",
    "...KBCCWWHHWWWIIIIIIIIFFFFFFFFFFFFIIIIIICCHCABK..",
    "...KBCCWWWHHWWIIIIIIIIIIIIIIIIIIIIIIIIIHCCCCABK..",
    "...KBACCWWHHWWHHHHHHHHHHHIIIIIIIIIIIIHHCCCCABBK..",
    "...KBBCCWWHHWWHHHHHHHHHHHHHHHHHHHHHHHHHCCHCABK...",
    "....KBCCWWHHHHHHHHHHHHHHHHHHHHHHHHHHHHHCCCCABK...",
    "....KBAACCCCHHHHHHHHHHHHHHHHHHHHHHHHHHCCCAAABK...",
    "....KBBBAAACCCCHHHHHHHHHHHHHHHHHHHHHCCCAAABBBK...",
    ".....KKBBBAAAACCCCCCCCCCCCCCCCCCCCCCAAAABBBKK....",
    ".......KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAABBBKK......",
    "..........KKBBAAAAAAAAAAAAAAAAAAAAAABBBKK........",
    "............KKKBBBBBBBBBBBBBBBBBBBBBBKK..........",
    "...............KKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const bite = { x: 23, y: 19, rows: [
    ".......DDDDD.......",
    "....DDDHHIIIIDD....",
    "..DDHIIIIIIIIIHDD..",
    ".DHHIIIIIIIIIIIIHD.",
    "DHHIIIIHHHHIIIIIIHD",
    "DHIIHHHHHHHHHHHHHHD",
    "DHHHHHHHHHHHHHHHHHD",
    ".DHHJJJJJHHHHHHHHD.",
    "..DDJJJJJJJJJJHDD..",
    "....DDDHJJJJJJD....",
    ".......DDDDD......."
  ] };

  const scoop = { x: 22, y: 1, rows: [
    "..........................BWCCB",
    ".........................BWCCCB",
    ".........................BWCCCB",
    "........................BWCCCBB",
    ".......................BWCCCCBB",
    ".......................BWCCCBB.",
    "......................BWCCCBBB.",
    ".....................BWCCCCBB..",
    ".....................BWCCCBB...",
    "....................BWCCCBBB...",
    "...................BWCCCCBB....",
    "...................BWCCCBB.....",
    "..................BWCCCBBB.....",
    ".................BWCCCCBB......",
    "................BCWCCCBB.......",
    "................BWCCCBBB.......",
    "...............BWCCCBBB........",
    ".......SSSSSSSBCWCCCBB.........",
    "...SAAAAAAAAAAASSSCBB..........",
    "..ACCWWWWCCCAAAAASSBB..........",
    ".ACCCWWWWCCCCAAAAASS...........",
    "BAACCCCCCCCCAAAAAASSB..........",
    "BAAAAAAAAAAAAAAAAASSB..........",
    "BBAAAAAAAAAAAAAAASSBB..........",
    ".BBSAAAAAAAAAAASSSBB...........",
    "..BBBBBSSSSSSSBBBBB............",
    "....BBBBBBBBBBBBB..............",
    "........BBBBB.................."
  ] };

  const cake = { x: 22, y: 12, rows: [
    "......KKKKKKK......",
    "...KKKJJJJJJJKKK...",
    "..KJJJTTTJJJJJJJK..",
    ".KJJJJTTTJJJJJJJJK.",
    "KHHJJJJJJJJJJJJJHHK",
    ".KHHHHJJJJJJJHHHHK.",
    ".KHHHHHHHHHHHHHHIHK",
    ".KHIFFFHHHHHFFFFIHK",
    ".KHIFFFFFFFFFFFFIHK",
    ".KHHFFFFFFFFFFFFHHK",
    "..KHHIIIIIIIIIIHHK.",
    "...KHHHHHHHHHHHHK..",
    "....KKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 66;
    const k = (t + 34) % 66;
    const up = Math.max(0, Math.min(1, (k - 14) / 15, (59 - k) / 14));
    const x = Math.round(3 * up), y = -Math.round(11 * up);
    paint(cup);
    if (up > .1) paint(bite);
    tilt(scoop, 32, 23, .36 * (1 - up), x, y);
    if (k > 13 && k < 60) paint(cake, x, y);
    if (up > .87) shine(41, 12, 2);
    return canvas;
  };
})();
return tiramisu_16bit;
},
function(){
const tunnel_16bit = (() => {
  // 山あいのトンネル　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const hill = { x: -1, y: -1, rows: [
    "..........................K..............................",
    ".........................KVKK............................",
    "........................KVVNVK...........................",
    "......................KKVVNNNVKK.........................",
    ".....................KVVVNNNNNVVKK.......................",
    "....................KVVVNUUNNNNNVVK......................",
    "...................KVVVNUUUUUUNNNVVK.....................",
    "..................KVVVVNUUUUUUNNNNVVK....................",
    ".................KVVVVNULLUUUNNNNNVVK....................",
    ".................KVVVVLLLLUUUNNNNNNVVK...................",
    "................KVVVVLLLLUUUNNNNNNNVVK...................",
    "................KVVVVLLLLBBBBBNNNNNNVVK..................",
    "...............KVVVVLBBBBSSBBSBBBBNNVVK..................",
    "...............KVVBBBSCCCCCBBCCCCSBBBUUKKK...............",
    "..............KVVBBSSSCCCCCBBCCCCSSSBBUUUUK..............",
    "..............KBBBSAAASSSSSBBSSSSSSSSBBBUUUK.............",
    ".............KBBBBBAAASSSSSBBSSSSSSSBBBBBUUK.............",
    "............KBBSSBBAAASSSDDDDDSSSSSSBBSSBBUUK............",
    "...........KBBSSABBBASDDDDDDDDDDDSSBBBSSSBBUK............",
    "..........KVBSSAAABBDDDDDDKKKKKDDDDBBSSSSSBUK............",
    "........KKVBSSSAAAADDDDKKKKKKKKKKKDDBSSSSSSBVK...........",
    "......KKVNNBSSAAAADDDDKKKKKKKKKKKKKDDSSSSSSBVVK..........",
    ".....KVNNUBSSAAAADDDDKKKKKKKKKKKKKKKDDSSSSSSBVVK.........",
    "....KVNUUUBSAAAAADDDKKKKKKKKKKKKKKKKKDSSSSSSBVVVK........",
    "....KVNUUUBAAAAADDDKKKKKKKKKKKKKKKKKKKDSSSSSBNVVK........",
    "...KVNUUUBBBBBBBDDKKKKKKKKKKKKKKKKKKKKKBBBBBBBNVVK.......",
    "...KVNUUUBBBBBBBDDKKKKKKKKKKKKKKKKKKKKKBBBBBBBNNNK.......",
    "...KVNUUUBSSSSSDDDKKKKKKKKKKKKKKKKKKKKKDSSSSSBNNNNK......",
    "...KUUUUUBSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKSSSSSBNNNNK......",
    "..KUUUUUUBSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKSSSSSBNNNNK......",
    ".KUUUUUUUBSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKSSSSSBNNNNNK.....",
    ".KUUUUUUUBSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKSSSSSBNNNNNK.....",
    "KNUUUUUUUBBBBBBDDKKKKKKKKKKKKKKKKKKKKKKKBBBBBBNNNNNVK....",
    "KNNUUUUUUBBBBBBDDKKKKKKKKKKKKKKKKKKKKKKKBBBBBNNNNNNVK....",
    "KNNNUUUUUUNSSSSDDKKKKKKKKKKKKKKKKKKKKKKKSSUUUUUUUUUNK....",
    ".KNUUUUUUUUUNSSDDKKKKKKKKKKKKKKKKKKKKKKKSUUUUUUUUUUUNK...",
    ".KUUUUUUUUUUUNSDDKKKKKKKKKKKKKKKKKKKKKKKUUUUUUUUUUUUUNK..",
    "KVUUUUUUUUUUUNVDDKKKKCBBKKKKKKKKKKCBBKKKUUUUUUUUUUUUUNVK.",
    "KVUUUUUUUUUUUNVDDHHHHBCBBHHHHHHHHHBCBBKKUUUUUUUUUUUUUNVK.",
    ".KVUUUUUUUUUNVVDDKHHHBCBBHHHHHHHHHBBCCBBVUUUUUUUUUUUNVVK.",
    "..KVVUUUUUNVVVBDDKHTTTBCBBTTTTTTTTTBBBCBBVUUUUUUUUUNVVK..",
    "...KVVVVVVVVVKKKKKBTTTBCBBTTTTTTTTTTBBBCBBHVVNNNNNVVVK...",
    "....KKKVVVKKK.....KKHHHBCBBHHHHHHHHHHHBBCBBHVVVVVVVVK....",
    ".......KKK.........KHHHBCBBHHHHHHHHHHHHBBCBBHHVVVVKK.....",
    "....................KHTTBCBBTTTTTTTTTTTTBBCCBBTKKK.......",
    ".....................KTTBCBBTTTTTTTTTTTTTBBBCBBHHK.......",
    ".....................KHHHBCBBHHHHHHHHHHHHHBBBCBBHHKK.....",
    "......................KHHBCBBHHHHHHHHHHHHHHHBBCBBHHHK....",
    ".......................KHTBCBBTTTTTTTTTTTTTTTBBCBBTHHKK..",
    ".......................KHTBCBBTTTTTTTTTTTTTTTTBBCCBBHHHK.",
    "........................KHHBCBBHHHHHHHHHHHHHHHHBBBCBBHHHK",
    ".........................KKBCBBKKKKKKKKKKKKKKKKKBBBCBBKK.",
    "...........................KBBBK................KKBBBBK..",
    "...........................KBBBK..................KBBBK..",
    "............................KKK....................KKK..."
  ] };

  const train = { x: 16, y: 18, rows: [
    ".....KKKKKKKKKKKK.....",
    "....KDDDDDDDDDDDDK....",
    "...KDDaaaaaaaaaaaDK...",
    "..KDDaaaaaaaaaaaaaDK..",
    "..KDaaaDDDDDDDDDDaaK..",
    ".KDaabdddWWdDddnndbDK.",
    "KDaaaDddWWWdDdnnndDaDK",
    "KDaaaDdWWWddDnnnddDaDK",
    "KDaaaDWWWdddDnndddDaDK",
    "KDaaabWWddddDdddddbaDK",
    "KDaaabbDDDDDDDDDDbbaDK",
    "KDaaabcccccccccccccaDK",
    "KDaaaCOOOCCCCCCOOOCaDK",
    "KDaaaYYYGCCCCCYYYGCaDK",
    "KDaaaHGGGHccccHGGGHaDK",
    "KDaaabGGGccccccGGGcaDK",
    "KDaaabbHbbbbbbbbHbbaDK",
    ".KDaaaaaaaKKKKaaaaaaDK",
    "..KDaaSSSSKKKKSSSSaaDK",
    "..KDDaaaaaKKKKaaaaaaDK",
    "...KDDDDDDKKKKDDDDDDDK",
    "....KKKKKKKKKKKKKKKKK."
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
    const t = frame % 72;
    const k = (t + 36) % 72;
    paint(hill);
    if (k > 8 && k < 63) {
      const approach = Math.min(1, Math.max(0, (k - 15) / 20), (63 - k) / 16);
      const size = .36 + approach * .64;
      const w = Math.round(train.rows[0].length * size);
      const h = Math.round(train.rows.length * size);
      const x = 26 + Math.round(10 * approach), y = 32 + Math.round(12 * approach);
      if (k > 15) {
        for (let j = 0; j < h; j++) {
          const row = train.rows[Math.floor(j / size)];
          for (let i = 0; i < w; i++) dot(x + i - Math.floor(w / 2), y - h + j, row[Math.floor(i / size)]);
        }
      }
      const spread = Math.round(4 * size);
      for (const side of [-1,1]) {
        const u = x + side * spread, v = y - Math.round(7 * size);
        disk(u, v, 1, "Y");
        if (k < 15 || k > 55) shine(u, v, 2, "F");
      }
    }
    return canvas;
  };
})();
return tunnel_16bit;
},
function(){
const succulent_16bit = (() => {
  // 多肉植物のロゼット　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", p: "#ff90b5"
  };

  const rosette = { x: 0, y: 5, rows: [
    ".........................K.........................",
    "........................KpK........................",
    ".............KK........KpppK........KK.............",
    "............KppKKK....KpppppKK....KKppK............",
    "............KppppQKKKKZZzXZZZQKKKKppppK............",
    "............KpppZZQQQQZzzXZZZQQQQZzzppQK...........",
    "...........KQpzXZZZZQQQQXXXZZQQZzzzXXZQK...........",
    "....KKKKK..KQXzXXXZZZZQQXXXQQpzzzzXXZZZK.KKKKKK....",
    "...KppQQQKKKZzzzXXpQZZZQQXXQpppzXXXXZZZKKQQQQppK...",
    "....KpppZZQQZzzzXXpppQZZQQQppppQXXXQQQQQXXpppppK...",
    "....KpppXXZQXzzzXppXZZZQQZzzXXZZXXQXXXXzzzzXppK....",
    ".....KpzzXXQXzzzXXzXXZZZZQzXXXZZQQXXppppzXXZZQK....",
    ".....KQXzzXQQXQQQzzXXXZZZQXXXXZQQQZXzpppXXZZQQK....",
    "...KKKKZzzpppZZZXzzXXXZZZpQXXZQXzzzzzXpQQQQZQKK....",
    ".KKQQQQQXzzppXZQXzzXXXXZpppQQQXXzzXXXZZQXXZQQQQKKK.",
    "KpppZZZZZzzpzzXXQXXQQQQzzXXZQQXXXXXZZZZXzzzzXXppppK",
    "KZpppXXZQXXXXzzXpppZZZQzXXXZZzzzpppZXZQXzzzzzzzppZK",
    ".KZZpzXXXXQZZzzzQpzXXZZZXXXQZzzzXpQXzzzZpXXXXXZpZK.",
    "..KKZZzzXXXQQXzXXQzXXXZZZXQZXXXXZQXXzzzzpppZZZZKK..",
    "....KKZXzzpZZQQZXQzzXXXZZXQZXXZZQQXXXXXXppQQZZK....",
    ".....KQQXpppXXXQQQQZXXZZZQZZZXXzzQXXXXZZzzXQQK.....",
    ".....KQZZQppzzzXQpZQQZZQQQQZXXXXzpQXXQZXzzzXpK.....",
    "....KpZZXXQQQXzzpppzzzXZZQXXZXXXpppzXQXXXXzzppK....",
    "...KppppzzXXXXQXXXQzzzZZQXXzzQZZQXXzzpQQXZZppppK...",
    "....KKpppXzzzzzQZXXXQQQZpppZQQQQXXXpppXQZZZQQKK....",
    "....KKWWWHQQQXXppzzzzzzQQpQXXzzQQZQQzzZQQQWWWKK....",
    "...KWWWHHHHHQZQppppQQQQQZZXppzQQQXXXzpZHHHHHWWWK...",
    "...KWWHHHHHHHppzzzzzzzXQQpppQzXXQZXpppHHHHHHHWWK...",
    "..KWWHHHHHHHHppppZQQQQQQZXzzzXZQQZppppHHHHHHHHWWK..",
    "..KBWWHHHHHHHHHHHHHHHHZpppppZHHHHHHHHHHHHHHHHWWBK..",
    "..KBWWWHHHHHHHHHHHHHHHHHpppHHHHHHHHHHHHHHHHHWWWBK..",
    "...KBBWWWHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHWWWBBK...",
    "....KBBBWWWWHHHHHHHHHHHHHHHHHHHHHHHHHHHWWWWBBBK....",
    "....KSABBBBBWWWWWWWWHHHHHHHHHHHWWWWWWWWBBBBBSK.....",
    ".....KSACBBBBBBBBBBBWWWWWWWWWWWBBBBBBBBBBBASSK.....",
    ".....KSAACWWWBBBBBBBBBBBBBBBBBBBBBBBBBCAAASSK......",
    ".....KSSACCWWWWWWWWWBBBBBBBBBBBCCCCCCCAAAASSK......",
    "......KSAACWWWWWWWWWWWWCCCCCCCCCCCCCCCAAASSK.......",
    "......KSSACCWWWWWWWWWWWCCCCCCCCCCCCCCCAAASSK.......",
    ".......KSAACCWWWWWWWWWWWCCCCCCCCCCCCCAAASSK........",
    ".......KSSAAACCWWWWWWWWWCCCCCCCCCCCCCAASSSK........",
    "........KSSSAACCCCCWWWWWCCCCCCCCCCCAAASSSK.........",
    ".........KKSSSAACCCCCCCCCCCCCCCAAAAASSSKK..........",
    "...........KKSSSAAAAAAAAAAAAAAAAAAASSKK............",
    ".............KKSSSSSSSSSSSSSSSSSSSSKK..............",
    "...............KKKKKKKKKKKKKKKKKKKK................"
  ] };

  const stem = { x: 18, y: 6, rows: [
    "...............KKK.",
    "..............KNNNK",
    ".............KNNNNK",
    ".KK.........KNNNNNK",
    "KNNKKK.....KNNNNNK.",
    "KNNNNNK...KNNNNNK..",
    "KNLLLNK.KKNNNNNK...",
    "KNNLLLNKUNNNNNK....",
    "KNNNNLLKUNNNNK.....",
    ".KNNNNLLUNNNK......",
    "..KKNNNNLNNK.......",
    "....KKNNNVVK.......",
    "......KKNVVK.......",
    ".......KUVVK.......",
    "......KUVVVK.......",
    "......KUVVVK.......",
    "......KUVVK........",
    "......KUVVK........",
    "......KUVVK........",
    "......KUVVK........",
    "......KUVVK........",
    "......KVVVK........",
    "......KVVVK........",
    ".......KKK........."
  ] };

  const blossom = { x: 26, y: -2, rows: [
    "......KKK......",
    ".....KGGGK.....",
    "...KKYYYGGKK...",
    "..KGJYYYGGJGK..",
    ".KYYJYYYGGJGGK.",
    "KJYYJJGGGJJGGJK",
    "KJYYYFFFYJYGGJK",
    "KJJGGOYYYOGGJJK",
    ".KJJJJYYYJJJJK.",
    "..KJJJTOOJJJK..",
    "..KHHOOOOOHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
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
    const t = frame % 72;
    const k = (t + 37) % 72;
    const rise = Math.min(1, Math.max(0, (k - 10) / 18), Math.max(0, (66 - k) / 15));
    paint(rosette);
    if (rise > 0) {
      const dy = Math.round((1 - rise) * 18);
      stem.rows.forEach((row, j) => {
        const y = stem.y + j + dy;
        if (y <= 26) for (let i = 0; i < row.length; i++) dot(stem.x + i, y, row[i]);
      });
      if (rise > .55) paint(blossom, 0, dy);
      else disk(34, 6 + dy, 3, "T");
    }
    for (const [x,y,start] of [[8,12,8],[45,19,28],[24,34,46]]) {
      disk(x, y, 2, "Z");
      disk(x, y - 1, 1, "z");
      if (k > start && k < start + 8) shine(x, y, 2);
    }
    return canvas;
  };
})();
return succulent_16bit;
},
function(){
const bowling_16bit = (() => {
  // ボウリングの一投　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", E: "#bf1c39", R: "#f43c49", Y: "#fff28a",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const pin = { x: 30, y: -1, rows: [
    ".........K........",
    "........KBKK......",
    "......KKBABBKK....",
    ".....KBBACWABBK...",
    "....KBCCWWWCAAK...",
    "....KAWWWWWCAABK..",
    "...KBAWWWWWCCAAK..",
    "...KBWWWWWWCCAABK.",
    "..KBAWWWWWWCCAABK.",
    "..KBAWWWWWWCCAABK.",
    "..KBAAWWWWCCAABK..",
    "...KBERRRREEEABK..",
    "...KBERRRREEEBK...",
    "...KBERRRREEEBK...",
    "....KBACCCCABK....",
    "....KBACCCCABK....",
    "....KERRRREEEK....",
    "...KBERRRREEEBK...",
    "...KBERRRREEEBK...",
    "...KBACCWWCCABK...",
    "..KBACCWWWCCAABK..",
    "..KBACCWWWCCCABK..",
    "..KBACWWWWCCCAABK.",
    ".KBAAWWWWWCCCAABK.",
    ".KBACWWWWWCCCAABK.",
    ".KBACWWWWWCCCCAABK",
    "KBAACWWWWCCCCCAABK",
    "KBACWWWWWCCCCCAABK",
    "KBACWWWWWCCCCCAABK",
    "KBACWWWWWCCCCCAABK",
    "KBBAWWWWWCCCCAAABK",
    ".KBACWWWWCCCCAAABK",
    ".KBACWWWWCCCCAAABK",
    ".KBACWWCCCCCCAAABK",
    ".KBBACCCCCCCAAABK.",
    "..KBACCCCCCCAAABK.",
    "...KBAAAAAAAAABK..",
    "...KBAAAAAAAABBK..",
    "....KBBBBBBBBBK...",
    ".....KKKKKKKKK...."
  ] };

  const ball = { x: 0, y: 24, rows: [
    "..........KKKKK..........",
    ".......KKKgggggKKK.......",
    "......KghhhhhhhgKgK......",
    "....KKhiiiiihhhKKKgK.....",
    "...KhiiiiiKiiiKKKKKgK....",
    "...KiiiiiKKKiiiKKKhggK...",
    "..KhiiiWWKKKKiihKhhhggK..",
    ".KhhiiWWWKKKiiihhhhhhgfK.",
    ".KhhiiWWiiKiiiiKhhhhhggK.",
    ".KhhiWWWiiiiiiKKKhhhhggK.",
    "KfhhhWWiiiiiiKKKKKhhhggfK",
    "KfhhWWWiiiiihhKKKgghhggfK",
    "KfhhWWhhhhhhhhhKgghhhggfK",
    "KfhhhhhhhhhhhhhhghhhhggfK",
    "KfghhhhhhhhhhhhhhhhhgggfK",
    ".KfghhhhhhhhhhhhhhhgggfK.",
    ".KfghhhhhhhhhhhhhhhgggfK.",
    ".KffgghhhhhhhhhhhggggffK.",
    "..KffggghhhhhhhgggggffK..",
    "...KffgggggggggggggffK...",
    "....KffgggggggggggffK....",
    ".....KffffgggggffffK.....",
    "......KfffffffffffK......",
    ".......KKKfffffKKK.......",
    "..........KKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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
    const t = frame % 54;
    const k = (t + 3) % 54;
    const strike = Math.max(0, Math.min(1, (k - 17) / 9, (47 - k) / 7));
    const progress = Math.max(0, Math.min(1, (k - 5) / 19, (51 - k) / 12));
    tilt(pin, 39, 24, .95 * strike, 6 - Math.round(strike * 7), -Math.round(strike * 5));
    tilt(pin, 39, 25, -1.6 * strike, -9 - Math.round(strike * 3), Math.round(4 + strike * 5));
    tilt(pin, 39, 22, 1.65 * strike, 1 - Math.round(6 * strike), 8 + Math.round(10 * strike));
    tilt(ball, 12, 36, 3.9 * progress, Math.round(30 * progress), -Math.round(5 * progress));
    if (k === 17 || k === 18) shine(32, 26, 4, "Y");
    return canvas;
  };
})();
return bowling_16bit;
},
function(){
const safespot_16bit = (() => {
  // 安全地帯　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7"
  };

  const inside = { x: 7, y: 4, rows: [
    "...............KKKKK...............",
    "...........KKKKDDDDDKKKK...........",
    "..........KDDDDDDDDDDDDDK..........",
    "........KKDDDDDDDDDDDDDDDKK........",
    ".......KDDDDDDDDDDDDDDDDDDDK.......",
    "......KDDDDDDDDDDDDDDDDDDDDDK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const sunset = { x: 9, y: 6, rows: [
    ".............OOOOO.............",
    "..........OOOOOOOOOOO..........",
    "........OOOOOOOOOOOOOOO........",
    "......OOOOOOOTTTTTOOOOOOO......",
    ".....OOOOOTTTTTTTTTTTOOOOO.....",
    "....OOOOOTTTTTTTTTTTTTOOOOO....",
    "....OOOTTTTTTTTTTTTTTTTTOOO....",
    "...OOOTTTTTTTTTTTTTTTTTTTOOO...",
    "..OOOTTTTTTTTTTTTTTTTTTTTTOOO..",
    "..OOOTTTTTTTTGGGGGTTTTTTTTOOO..",
    ".OOOTTTTTTGGGGGGGGGGGTTTTTTOOO.",
    ".OOTTTTTGGGGGGGGGGGGGGGTTTTTOO.",
    ".OOTTTTGGGGGGYYHYYGGGGGGTTTTOO.",
    ".OTTTTGGGGGYYYHWHYYYGGGGGTTTTO.",
    "OOTTTGGGGYYYYHWWWHYYYYGGGGTTTOO",
    "OOTTTGGGYYYYHWWWWWHYYYYGGGTTTOO",
    "OOTTGGGYYYYHWWWWWWWHYYYYGGGTTOO",
    "OTTGGGYYYYHWWWWWWWWWHYYYYGGGTTO",
    "OTTGGGYYYWWWWWWWWWWWWWYYYGGGTTO",
    "OTTGGYYYWWWWWWWWWWWWWWWYYYGGTTO",
    "OTTGGYYWWWWWWWWWWWWWWWWWYYGGTTO",
    "OTGGGYWWWWWWWWWWWWWWWWWWWYGGGTO",
    "OTGGYWWWWWWWWWWWWWWWWWWWWWYGGTO",
    "OTGGHHHHWWGGGWWWWWWWWWWHHHHGGTO",
    "OOGGYYYHWWGGGWWWWWWWWWWHYYYGGOO",
    "OOGGYYYHWWGGGWWWWWWWWWWHYYYGGOO",
    "OOTGYYYHWWWWWOOOOOWWWWWHYYYGTOO",
    "OOTGGYYHWWWWWOOOOOWWWWWHYYGGTOO",
    "OOTGGYYHWWWWWOOOOOWWWWWHYYGGTOO",
    "OOTGGYYHWWWWWOOOOOWWWWWHYYGGTOO",
    "OOTTGGYHWWWWWOOOOOWWWWWHYGGTTOO",
    "OOTTTGYHWWWWWOOOOOWWWWWHYGTTTOO",
    "OOTTTGGHWWWWWOOOOOWWWWWHGGTTTOO",
    "OOTTTTGHHHHHHHHHHHHHHHHHGTTTTOO",
    "OOTTTTTGGYYYYYYYYYYYYYGGTTTTTOO",
    "OOTTTTTTGGGYYYYYYYYYGGGTTTTTTOO",
    "OOTTTTTTTTGGGYYYYYGGGTTTTTTTTOO",
    "OOTTTTTTTTTTTGGGGGTTTTTTTTTTTOO",
    "OOTTTTTTTTTTTTTTTTTTTTTTTTTTTOO",
    "OOTTTTTTTTTTTTTTTTTTTTTTTTTTTOO",
    "OOTTTTTTTTTTTTTTTTTTTTTTTTTTTOO",
    "OOTTTTTTTTTTTTTTTTTTTTTTTTTTTOO"
  ] };

  const bars = { x: 8, y: 3, rows: [
    "...KKKK..KKKK..KKKK..KKKK..KKKK..",
    "..KZZQQKKZZQQKKZZQQKKZZQQKKZZQQK.",
    "..KZZQQKKZZQQKKZZQQKKZZQQKKZZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    ".KKXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    "KXXGGXXXXGGXXXXGGXXXXGGXXXXGGXXXK",
    "KVVGGVVVVGGVVVVGGVVVVGGVVVVGGVVVK",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    ".KKXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    ".KKXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    "KXXGGXXXXGGXXXXGGXXXXGGXXXXGGXXXK",
    "KVVGGVVVVGGVVVVGGVVVVGGVVVVGGVVVK",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    ".KKXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "..KXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    ".KKXZQQKKXZQQKKXZQQKKXZQQKKXZQQK.",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    "KXXGGXXXXGGXXXXGGXXXXGGXXXXGGXXXK",
    "KVVGGVVVVGGVVVVGGVVVVGGVVVVGGVVVK",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    ".KKQQQQKKQQQQKKQQQQKKQQQQKKQQQQK.",
    "..KQQQQKKQQQQKKQQQQKKQQQQKKQQQQK.",
    "...KQQQK.KQQQK.KQQQK.KQQQK.KQQQK.",
    "....KQK...KQK...KQK...KQK...KQK..",
    "....KQK...KQK...KQK...KQK...KQK..",
    ".....K.....K.....K.....K.....K..."
  ] };

  const gate = { x: -1, y: 0, rows: [
    ".................KKKKKKKKKKKKKKKKK.................",
    "................KHHHHHHHHHHHHHHHHHK................",
    "................KHGGGGGGXXXGGGGGGHK................",
    "...............KKBGGGGGzzzXXGGGGGBKK...............",
    ".............KKBBBHGGGzzzzzXXGGGHBBBKK.............",
    "...........KKBBBSSHGGQXzzzXXXQGGHSSBBBKK...........",
    ".........KKBBBSSAAAHGQXXXXXXXQGGHASSBBBBKK.........",
    "........KBBBSSAAAAAHGQQXXXXXQQGHAAASSSBBBBK........",
    "........KBBSAAAAAAAHGGQQXXXQQGGHAAAAASSSBBBK.......",
    ".......KBBBAAAAAAAAHHGGQQQQQGGHHAAAAAAASSBBK.......",
    ".......KBBSAAAAAAAAAHGGGQQQGGGHAAAAAAAAASBBBK......",
    "......KBBBAAAAAAAAAAHHGGGGGGGHHAAAAAAAASSSBBK......",
    "......KBBBBBAAAAAAKKKHHGGGGGHHKKKAAAAAASBBBBBK.....",
    ".....KBBBBBBBAAAAK...KKHHGHHKK...KAAAABBBBBBBK.....",
    ".....KBBSAABBBAAK......KKHKK......KABBBBBSSBBBK....",
    "....KBBBAAAABBBBK........K........KBBBBSSSSSBBK....",
    "....KBBSAAAAABBBBK................KBBSSSSSSSBBBK...",
    "...KBBBAAAAAAAKBBK.................KKSSSSSSSSBBK...",
    "...KBBSAAAAAAK.KK....................KSSSSSSSBBBK..",
    "...KBBSAAAAAAK.......................KSSSSSSSSBBK..",
    "...KOOOOOOOOAK.......................KSOOOOOOOOBK..",
    "..KOYYYYYYYYOK.......................KOYYYYYYYYOK..",
    ".KHGGGGGGGGGOHK.....................KHGGGGGGGGGOHK.",
    ".KHOGGGGGGGOOHK.....................KHOGGGGGGGOOHK.",
    "..KHOOOOOOOOHK.......................KHOOOOOOOOHK..",
    "...KHHHHHHHHK.........................KHHHHHHHHBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBDDDDDDDDK........................KDDDDDDDDDK..",
    "...KBDDDDDDDDK........................KDDDDDDDDDK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "...KBBSAAAAAK.........................KSSSSSSSBBK..",
    "..KBBBBBBBBBBK.......................KBBBBBBBBBBK..",
    ".KBAAAAAAAAAABK.....................KBAAAAAAAAAABK.",
    "KDSSSSSSSSSSSBDK...................KDSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSBDK...................KDSSSSSSSSSSSBDK",
    "KDSSSSSSSSSSSBDK...................KDSSSSSSSSSSSBDK",
    "KDBSSSSSSSSSBBDK...................KDBSSSSSSSSSBBDK",
    ".KDBBBBBBBBBBDK.....................KDBBBBBBBBBBDK.",
    "..KDDDDDDDDDDK.......................KDDDDDDDDDDK..",
    "...KKKKKKKKKK.........................KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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
    const k = (t + 32) % 60;
    const raised = Math.max(0, Math.min(1, (k - 6) / 20, (56 - k) / 12));
    paint(inside);
    if (raised > .17) paint(sunset);
    bars.rows.forEach((row, j) => {
      const y = bars.y + j - Math.round(38 * raised);
      if (y < 9) return;
      for (let i = 0; i < row.length; i++) dot(bars.x + i, y, row[i]);
    });
    paint(gate);
    if (k >= 26 && k <= 38) shine(23, 5, 2);
    return canvas;
  };
})();
return safespot_16bit;
},
function(){
const nightmode_16bit = (() => {
  // 夜間表示に切り替える　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", o: "#ff6b22"
  };

  const frameSky = { x: -2, y: 7, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.........",
    "........KKKbnnnnnnnnnnnnnnnnnndddddddddddddddbKKK........",
    ".......KKKbccccccccccccccccccccccccccccccccccbbKKK.......",
    "......KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK......",
    ".....KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK.....",
    "....KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK....",
    "...KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK...",
    "..KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK..",
    ".KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK.",
    "KKKbcccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbbKKK",
    "KKacccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKaccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbaKK",
    "KKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKK",
    "KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK",
    ".KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK.",
    "..KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK..",
    "...KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK...",
    "....KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK....",
    ".....KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK.....",
    "......KKKabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaacbbaKKK......",
    ".......KKKabccccccccccccccccccccccccccccccccbbaKKK.......",
    "........KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK........",
    ".........KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  const sky = { x: 4, y: 13, rows: [
    "........ddddddddddddddddddddddddddddd........",
    ".......ddddddddddddddddddddddddddddddd.......",
    "......ddddddddddddddddddddddddddddddddd......",
    ".....ddddddddddddddddddddddddddddddddddd.....",
    "....ddddddddddddddddddddddddddddddddddddd....",
    "...ddddddddddddddddddddddddddddddddddddddd...",
    "..ddddddddddddddddddddddddddddddddddddddddd..",
    ".ddddddddddddddddddddddddddddddddddddddddddd.",
    "ddddddddddddddddddddddddddddddddddddddddddddd",
    "ddddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddddd",
    "dddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddddd",
    "ddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddd",
    "dddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddd",
    "ddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddd",
    "dddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddd",
    "ddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndd",
    "ddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndd",
    ".dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd.",
    "..dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd..",
    "...dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd...",
    "....dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd....",
    ".....dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd.....",
    "......dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd......",
    ".......dnnnnnnnnnnnnnnnnnnnnnnnnnnnnnd.......",
    "........ddddddddddddddddddddddddddddd........"
  ] };

  const sun = { x: 4, y: 13, rows: [
    "........HHHHH........",
    "......HHGGGGGHH......",
    "....HHGGYYYGGGGHH....",
    "...HGYYYYYYYYYGGGH...",
    "..HGYYYYWWYYYYYGGGH..",
    "..HYYYYWWWYYYYYYGGH..",
    ".HGYYYWWWYYYYYYYGGGH.",
    ".HGYYWWWYYYYYYYYGGGH.",
    "HGYYWWWYYYYYYYYYYGGGH",
    "HGYYWWYYYYYYYYYYYGGGH",
    "HGYYYYYYYYYYYYYYYGGGH",
    "HGGYYYYYYYYYYYYYGGGGH",
    "HGGYYYYYYYYYYYYYGGGGH",
    "HoGYYYYYYYYYYYYYGGGoH",
    ".HGGYYYYYYYYYYYGGGGH.",
    ".HoGGYYYYYYYYYGGGGoH.",
    "..HGGGGGYYYGGGGGGGH..",
    "..HoGGGGGGGGGGGGGoH..",
    "...HooGGGGGGGGGooH...",
    "....HHooGGGGGooHH....",
    "......HHoooooHH......",
    "........HHHHH........"
  ] };

  const clouds = { x: 12, y: 23, rows: [
    ".........................WWW......",
    ".......................WWWWWWW....",
    "..................CCCCWWWWWWWWW...",
    "................WWWWWWWWWWWWWWW...",
    "...............WWWWWWWWWWWWWWWWW..",
    "..............WWWWWWWWWWWWWWWWWW..",
    "..............WWWWWWWWWWWWWWWWWWA.",
    "..............WWWWWWWWWWWWWWWWWCAS",
    ".........WWW..AWWWWWWWWWWWWWWWWAAS",
    ".......WWWWWWW.AWWWWWWWWWWWWWWAASS",
    "...CCCWWWWWWWWWAAACCCCCAAWWWASSSS.",
    ".WWWWWWWWWWWWWW.AAAAAAAAASSSSSS...",
    "WWWWWWWWWWWWWWW....AAA.SSSSS......",
    ".WWWWWWWWWWWWW....................",
    "....AAAAAWWW......................"
  ] };

  const moon = { x: 25, y: 13, rows: [
    "........KKK............",
    "......KKYYYK...........",
    "....KKYYYYK............",
    "...KYYYYYK.............",
    "..KYYYYYK..............",
    "..KYYYYYK..............",
    ".KYYYYYYK..............",
    ".KYYYYYK...............",
    "KYYYYYYK...............",
    "KYYYYYYK...............",
    "KYYYYYYYK..............",
    "KYYYYYYYK..............",
    "KYYYYYYYK..............",
    "KGYYYYYYYK...........K.",
    "KOYYYYYYYYK.........KOK",
    ".KGYYYYYYYYKKK...KKKGK.",
    ".KOYYYYYYYYYYYKKKYGGOK.",
    "..KGYYYYYYYYYYYYYGGGK..",
    "..KOGGYYYYYYYYYGGGGOK..",
    "...KOGGGYYYYYGGGGGOK...",
    "....KOOGGGGGGGGGOOK....",
    ".....KKOOGGGGGOOKK.....",
    ".......KKOOOOOKK.......",
    ".........KKKKK........."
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
    const t = frame % 72;
    const night = Math.max(0, Math.min(1, (t - 12) / 16, (64 - t) / 14));
    paint(frameSky);
    sky.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ".") continue;
        const level = Math.floor(night * 5 - j / 26);
        const c = level < 1 ? row[i] : level === 1 ? "c" : level === 2 ? "b" : "a";
        dot(sky.x + i, sky.y + j, c);
      }
    });
    function inside(part, dx, dy) {
      part.rows.forEach((row, j) => {
        const y = part.y + j + dy;
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i + dx;
          const clip = sky.rows[y - sky.y]?.[x - sky.x];
          if (clip && clip !== ".") dot(x, y, row[i]);
        }
      });
    }
    inside(sun, Math.round(22 * night), Math.round(30 * night));
    inside(clouds, Math.round(15 * night), Math.round(13 * night));
    inside(moon, 0, Math.round(45 * (1 - night)));
    if (night > .77) {
      for (const [x, y] of [[13,20],[19,30],[23,17],[41,17]]) {
        shine(x, y, Math.sin((x + t) * .3) > .5 ? 2 : 1, "W");
      }
    }
    return canvas;
  };
})();
return nightmode_16bit;
}
]);
