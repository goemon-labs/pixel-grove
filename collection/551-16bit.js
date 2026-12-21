window.pixelBatch("551-16bit",[
function(){
const huladancer_16bit = (() => {
  // 南の島のフラダンサー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", p: "#ff90b5", s: "#f39964",
    t: "#ffdab3"
  };

  const legs = { x: 11, y: 38, rows: [
    ".....KKK..........KK.........",
    "....KOOOK........KOOK........",
    "...KOtttOK......KOttOK.......",
    "..KOssssOOK....KOsssOOK......",
    ".KHssssssOHK..KHsssssOHK.....",
    ".KHssssssOHK..KHsssssOHK.....",
    ".KHssssssOHK..KHsssssOHK.....",
    ".KHssssssOHK..KHsssssOHKKK...",
    ".KHssssssOHK..KHOHsssssssHK..",
    ".KHHsssssssHK..KHsssstttttHK.",
    ".KHsssstttttHKKHssssstttttsHK",
    "KHssssstttttsHKHHsssssssssHHK",
    "KHHsssssssssHHKKHHsssssssHHK.",
    ".KHHsssssssHHK..KHHHHHHHHHK..",
    "..KHHHHHHHHHK....KKKKKKKKK...",
    "...KKKKKKKKK................."
  ] };

  const dancer = { x: -1, y: 0, rows: [
    "..................KKKKKKK...............",
    ".........KKK...KKKKDDDDDKKKK............",
    "........KRRRKKKDDDDDDDDDDDDDKKK.........",
    ".......KPPPRRDDDDDDDBBDDDDDDDDDK........",
    "......KPPPPPRRDDSSBBBDDDDDDDDDDDKK......",
    "....KKMRPPPRRRMRRRBBDDDDDDDDDDDDDKK.....",
    "...KRRRRRRGGGRPPPRRBBBBDDDDDDDDDDDKK....",
    "..KPPPRRRYYYGGPPPPRRBBDDDDDDDDDDDDDKK...",
    ".KPPPPPRHYYYGGHPPRRRMDDDDDDDDDDDDDODKK..",
    "KMRPPPRRHYYYGGHRRRRRMDDDDDDDDDDDDDsODK..",
    "KMRRRRRRHHGGGHHRRRRMMDDDDDsDDDDDDDDsOKK.",
    "KMMRRRRRPHHHHHMRRRMMDDDDDsssDDDDDDDDsKK.",
    ".KMMRRRMRPHHHRMMMMMDDDDDssssssDDDDDDDsK.",
    "..KMMMMMRRRRRRRMMMDssDDssssssssDDDDDDsKK",
    "...KMMMMMRRRRRMMDDsKKKKssssssssKKKDDDDsK",
    "...KKDDDMMRRRMMDssKKKWWKssssssKKWWKssDDK",
    "...KKDDDOMMMMMDsssKKKWWKssssssKKWWKssssK",
    "...KKKDOOsMMMsssssKKKKKKssssssKKKKKssssK",
    "....KKOOssssssssssKKKKKKssssssKKKKKssssK",
    "....KKOOssssssssssKKKKKKssssssKHHHKsssJK",
    "....KKOOsssGssssssKHHHHKsssssssKKKssssK.",
    "....KKKOOsGsGGGGsssKKKKssssssssssGGGPJK.",
    "....KKKKOGssYYYGGPPPPssssMMMMsssYYYGGK..",
    "....KKKKKGOJYYYGGJPPPssssMMMMssHYYYGGHK.",
    "....KKKKKGKJYYYGGGGGsssssMppMsGHYYYGGHK.",
    ".....KKKBKGJJGGGYYYGGssssssssYYHHGGGHHK.",
    ".....KKKBBDGJJJHYYYGGGGGssssJYYYHHHHHKK.",
    ".....KKKBBDDKJJHYYYGYYYGGGGGJYYYGHHHKKK.",
    ".....KKKBBDDDMRHHGGJYYYGYYYGJJGGGJJKKKK.",
    ".....KKKBBDDDMRRHHHJYYYJYYYGGJJJJJMDKKK.",
    ".....KKKBBDDDMRRRHHJJGGJYYYGGJJJJEMDKKKK",
    "....KKKKKDDDDMRRRRRRJJJJJGGGJJRRREMDKKKK",
    "...KKKKKKKDDDMERRRRRRJJJJJJJJRRREEMDKKKK",
    "..KKKKKKKKDDDDMERRRRRRRRRJJJRRREEMDKKKKK",
    ".KKKKKKKKDDDDDDMERRRRRRRRRRRRREEMDKKKKK.",
    "KKKKKKKKDDDDDDDDMEEEEEEEEEEEEEEMDDKKKKK.",
    ".KKKKKKDDDDDDDDDDMMMMMMMMMMMMMMDDKKKKK..",
    ".KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const skirt = { x: 4, y: 32, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKK........",
    ".......KGGGGGGGGGGGGGGGGGGGGGGK.......",
    "......KVGGGGGGGGGGGGGGGGGGGGGGVK......",
    "......KVNNUUUNLLNUUNLLNNUUNLNNVK......",
    ".....KVVNNUUNNLLNUUNLLNNUUNNLNNVK.....",
    ".....KVNNUUUNLLLNUUNLLNNUUUNLNNVVK....",
    "....KVVNNUUNNLLNNUUNLLNNNUUNNLNNVK....",
    "....KVNNUUUNNLLNNUUNLLNNNUUUNLNNNVK...",
    "...KVNNUUUNNLLLNUUUNLLNNNNUUNNLNNNK...",
    "..KVVNNUUNNNLLNNUUNNLLNNNNUUNNLNNNVK..",
    "..KVNNUUUNNLLLNNUUNNLLNNNNUUUNNVNNNVK.",
    ".KVVNNUUVNNLLNNNUUNNLLNVVNNUUNNVVVVVK.",
    ".KVNVVVVVVNLLNNVUUNNLLVVVVVUUNNVKKVVVK",
    "KVVVVKKKVVVNNVVVVVVNLLVVKKVVVNNVVKKKK.",
    ".KKKK...KVVVVVVKKVVVVVVK..KKKKVVVK....",
    ".........KKVVKK..KKVVKK.......KKK.....",
    "...........KK......KK................."
  ] };

  const rightArm = { x: 29, y: 19, rows: [
    "..............KKKKK...",
    ".............KsssssK..",
    "............KsssssssK.",
    ".........KKKJsssssssJK",
    "......KKKsssJsssssssJK",
    "...KKKssssttJJsssssJJK",
    ".KKssssttttttJJJJJJJK.",
    "KssssttttttssssJJJKK..",
    "KsstttttssssJJJJKK....",
    "KsstttsssJJJJKKK......",
    "KsssssJJJJKKK.........",
    "KJJJJJJKKK............",
    ".KKKKKK..............."
  ] };

  const front = { x: 11, y: 26, rows: [
    ".KKKKK.........................",
    "KJssssK........................",
    "KJsssssKK..............KKKKK...",
    "KJsssssssK............KsssssK..",
    "KJssssssssK........KKKstttsssK.",
    "KJJssssssssKK....KKGGJtttttssJK",
    ".KJJsssssssssKKKKOsGGJstttsssJK",
    "..KJJJsssssssssssssGGGJsssssJJK",
    "...KKJJsssssssssssssGGJJJJJJJK.",
    ".....KJJssssssssssssGGssJJJOK..",
    "......KJJOssssssssssGGOOOKKK...",
    ".......KKOssssssOOOOOKKKK......",
    "........KOOOOOOOKKKKK..........",
    ".........KKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const sway = Math.sin(a);
    paint(legs);
    tilt(rightArm, 31, 27, .33 * Math.sin(2 * a + 1));
    bend(dancer, (j, y) => sway * (y - 24) * .11);
    bend(skirt, (j, y) => sway * (3 - (y - 33) * .54));
    tilt(front, 14, 28, .29 * Math.sin(2 * a) - .26);
    return canvas;
  };
})();
return huladancer_16bit;
},
function(){
const inkking_16bit = (() => {
  // 墨吐きのイカ大王　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", f: "#49266a", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const feet = { x: 3, y: 29, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KfpppfmmmfpppfmmmfpppfmmmfpppfmmmfK.",
    ".KuuupfmrruuupfmrruuupfmrruuupfmrrfK.",
    ".KuuupfmrruuupfmrruuupfmrruuupfmrrfK.",
    "KmuuupfmrmuuupfmrmuuupfmrmuuupfmrrfK.",
    "KmppppfppmppppfppmppppfppmppppfpppfK.",
    "KmpppfuuumpppfuuumpppfuuumpppfuuuppK.",
    "KfmppfuuufmppfuuufmppfuuufmppfuuuppK.",
    "KfmmmmuuufmmmmuuufmmmmuuufmmmmuuuppmK",
    "KffmmmpppffmmmpppffmmmpppffmmmpppppmK",
    ".KKKKmpppppmKmpppppmKmpppppmKmpppppmK",
    "....KfmpppmKKfmpppmKKfmpppmKKfmpppmK.",
    "....KfmmmmmKKfmmmmmKKfmmmmmKKfmmmmmK.",
    "....KffmmmK.KffmmmK.KffmmmK.KffmmmK..",
    ".....KKKKK...KKKKK...KKKKK...KKKKK..."
  ] };

  const king = { x: 0, y: -1, rows: [
    "....................K...................",
    "...................KfKK.................",
    "..................KfmffK................",
    ".................KfmmmffKK..............",
    "................KfmmrmmmffK.............",
    "...............KfmmrprmmmffKK...........",
    ".............KKfmmrppppmmmfffK..........",
    "............KffmmmpppppppmmmffK.........",
    "...........KffmmmppprrrpppmmmffK........",
    "..........KffmmmrpprrrrHrrmmmmffK.......",
    ".........KffmmmrpprrrrHHHrrmmmmfK.......",
    ".......KKffmmmrprrrrrrHGHrrrmmmmfK......",
    "......KHHfmmmmprrrmmmHGGGHrrmmmmmfKK....",
    "......KHHHHmmpmrrrrrrYYYGGmmmmmmmmHHK...",
    ".....KffHGGHHrrrrrrrYYXXXGGmmmmmHHGHK...",
    "....KffmHGGGGHHppppHGYzzzGGHrHHHGGGffK..",
    "....KfmmmHGGGGGGHppHGQzzzQGHHHGGGGHmfK..",
    "...KfmmmrHGGGGGGGGHHHGzzzGHHGGGGGGHmmfK.",
    "..KfmmmrrHHGGGGGGGGGHHGQGHHGGGGGGHHmmmfK",
    ".KfmmmrrrpHKKKGGFFFGGHHHHHGGGGFFFHKKKfK.",
    "KfmmmmrrrrHKKKKKKFFFFHHHHHHHFFFFKKKKKfK.",
    ".KfmmmrrrrpppKKKKKKKFFppprrFFFKKKKKFmK..",
    "..KfmfrrrrrpFFFFKKKKKKFprrrFKKKKKKKFmfK.",
    "...KffrrrrrrFFFFFKKKKKFrrrrFKKKKKWWKmfK.",
    "....KfrrrrrFFFFFFKKWWKFFrrFFFFFKKWWKFfK.",
    "....KfrrrrrFFFFFFKKKKKFFrrFFFFFKKKKKFfK.",
    "....KfmrrrrFFFFFFKKKKKFFrrFFFFFKKKKKFfK.",
    ".....KfmrrrrFFFFFKZZZKFrrrrFFFFKZZZKfK..",
    ".....KfmmrrrFFFFFFKKKFFrrrrFFFFFKKKFfK..",
    "......KfmmrrrFFFFFFFFFrrrrDDDDDDDDFFK...",
    "......KffmmmrrFFFFFFFrrrrDDDDDKKKKKKK...",
    "......KfffmmmmmrFFFrrrrrDDDDDKKKKKKKKK..",
    "......KfffffmmmmmmmmmmmmDDDDDKKKKKKKKK..",
    ".......KffffffmmmmmmmmmmmDDDDDKKKKKKK...",
    ".......KffffffffffmmmmmmmfDDDDDDDDKK....",
    "........KKKKKKfffffffffffffffKKKKK......",
    "..............KKKKfffffffKKKK...........",
    "..................KKKKKKK..............."
  ] };

  const armA = { x: 18, y: 31, rows: [
    ".KKKK....................",
    "KrrrMKK..................",
    "KrrrrrMK.................",
    "KrrrrrrMKK...............",
    "KMrrrrrrrMK..............",
    ".KMMrrrrrrMKK............",
    "..KKMrrrrrrrMK...........",
    "....KMMrrrrrrMKK.........",
    ".....KKMrrrrrrrMKKKKK....",
    ".......KMMrrrrrppppprKK..",
    "........KKMrrpppuuuppprK.",
    "..........KMMppuuuuupprK.",
    "...........KKpppuuuppprMK",
    ".............KMppppprMMK.",
    ".............KMMMMMMMMMK.",
    "..............KKKMMMKKK..",
    ".................KKK....."
  ] };

  const armB = { x: 28, y: 26, rows: [
    "...............KKKKK...",
    "..............KpppppK..",
    ".............KpuuupppK.",
    "............KMuuuuuppMK",
    ".........KKKpMpuuupppMK",
    "......KKKppppMMpppppMMK",
    "...KKKppppppppMMMMMMMK.",
    ".KKpppppppppppMMMMMKK..",
    "KppppppppppMMMMKKKK....",
    "KpppppppMMMMKKK........",
    "KppppMMMMKKK...........",
    "KMMMMMKKK..............",
    ".KKKKK................."
  ] };

  const ink = { x: 30, y: 25, rows: [
    ".....KKKKK....",
    "...KKBBBDDK...",
    "..KBBBBBBBDK..",
    ".KBBBKKBBBBDK.",
    ".KBBKKKBBBBDKK",
    ".KKKKKBBBBBDKK",
    "KKKKKBBBBBDKKK",
    "KKKKKBBBDDKKK.",
    ".KKKKKKKKKKK..",
    "....KKKKKKK...",
    "......KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 60;
    const k = (t + 27) % 60;
    const thrust = Math.max(0, Math.min(1, (k - 10) / 7, (35 - k) / 12));
    const x = -Math.round(5 * Math.max(0, Math.min(1, (k - 19) / 6, (50 - k) / 19)));
    const y = Math.round(2 * Math.sin(t * Math.PI / 30));
    bend(feet, j => x + Math.sin(t * Math.PI / 10) * j * .16, y);
    tilt(armB, 29, 34, .78 - 1.12 * thrust, x, y);
    paint(king, x, y);
    tilt(armA, 19, 32, .61 - .88 * thrust, x, y);
    if (k >= 17 && k <= 32) {
      const age = k - 17;
      paint(ink, age, y + Math.round(age * age * .043));
      if (age > 5) disk(31 + age, 32 + y + Math.round(age * .25), 2, "D");
    }
    return canvas;
  };
})();
return inkking_16bit;
},
function(){
const fennec_16bit = (() => {
  // 砂漠のフェネック　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", F: "#fff2ce", u: "#ffcedc"
  };

  const body = { x: -1, y: 21, rows: [
    "......K..............................................",
    ".....KDK.............................................",
    "....KDDK.............................................",
    "....KDDDK............................................",
    "...KDDDDK.......KKKKKKKKK............................",
    "..KDDDDDDK..KKKKJJJJJJJJJKKK.........................",
    ".KHDDDDDDKKKOOOOOOOOOOOOOJJJKK.......................",
    ".KDDDDDDDKOOOOOOOOOOOOOOOOOJJJKK.....................",
    "KHDDDDDDDDOIIIIIIIIIIIOOOOOOOJJJK....................",
    "KHDDDDDDDDIIIIIIIIIIIIIOOOOOOOJJJK...................",
    "KHDDDDDDDDDHIIIIIIIIIIIIOOOOOOOJJJK..................",
    "KHDDDDDDOHDHHIIIIIIIIIIIOOOTTTTTTTHKK................",
    "KHDDDDDDOOOHHHHIIIIIIIIITIIIIIIIIITTTKK..............",
    "KHDDDODDTTOOOHHHHHHHIITFFFFFFFFFIIIITTTK.............",
    ".KDDDOODTTTTOOOHHHHHHHHHHHFFFFFFFIIIIITTK............",
    ".KHDDOOTIIITTTOOOOOTTTTOHHFFFFFFFIIIIITTTK...........",
    ".KHODOTTTIIIIIITTTTTIITTHHHFFFFFFIIIIIITTK...........",
    ".KHOOOOTTTIIIIIIIIIIIITTTHHFFFFFIIIIIIITTHKKKKKKK....",
    ".KHOOOOOTTTIIIIIIIIIIITTTHHIIIIIIIIITTTTTTTTTTTTTK...",
    ".KHHOOOOOTTTIIIIIIIIIITTTTHIIIIIIIITFFFFFFFFFFFFFTK..",
    "..KHHHOOOTTTTTIIIIIIIITTTOHHIIIIIITIIIIIIIIIIIIIITTK.",
    "...KHHHOOOTTTTTTTIIIIITTOOOHIIIIIHIIIIIIIIIOIIIIIITHK",
    "....KHHHOOOTTTTTTTTTIITOOOOHIIIIIHTIIIIIIIIOIIIJITTHK",
    ".....KKHHHOOOOOOTTTTTTOOOOHTTTTTTTHTIIIIIIIOIIIJTTHK.",
    ".......KHHHHHOOOOOOOOOOOHHHHHHHHHHHHTTTTTTTOTTTJTHK..",
    "........KHHHHHHHHHHOOOHHHHKKHHHHHKKKHHHHHHHOHHHHHK...",
    ".........KKKKHHHHHHHHHHHHK..KKKKK...KKKKKKKKKKKKK....",
    ".............KKKKKKKHHHHK............................",
    "....................KKKK............................."
  ] };

  const nearEar = { x: 10, y: -1, rows: [
    "....KK.................",
    "...KHHKKK..............",
    "..KHTTHHHKK............",
    ".KHTTTTTTHHK...........",
    "KHTTTTTTTTTHK..........",
    "KHTIIIIIIITTHK.........",
    "KHTIIPPIIIITTHK........",
    "KHTIIPPPPIIITTHK.......",
    "KHHTIPPPPPPIITTHK......",
    "KHHTIIPuPPPPIITHHK.....",
    ".KHTIIPPuPPPPITTHHK....",
    ".KHTIIPPuuuPPPITTHHK...",
    ".KHTIIPPPuuuPPIITTHHK..",
    ".KHTIIIPPPuuPPPIITTHK..",
    ".KHHTIIPPPuuuPPPIITHK..",
    ".KHHTIIPPPPuuPPPPITHHK.",
    ".KHHTIIIPPPPuPPPPITHHK.",
    "..KHTIIIIPPPuuPPPITHHK.",
    "..KHHTIIIPPPPuPPPIIHHK.",
    "...KHHTIIIPPPPPPPIITHK.",
    "....KHTTIIIPPPPPPIITHK.",
    ".....KHTTIIIPPPPPIITHHK",
    ".....KHHTIIIPPPPIIITHHK",
    "......KHHTIIIPIIIITTHHK",
    ".......KHHTIIIIIITTTHHK",
    "........KHHTIIITTTTHHK.",
    "........KHHTTITTTHHHK..",
    ".........KHHTTTTHHHK...",
    "..........KHHTHHHHK....",
    "...........KHHHHKK.....",
    "...........KHHHK.......",
    "............KHK........",
    ".............K........."
  ] };

  const farEar = { x: 31, y: -1, rows: [
    "................K....",
    "..............KKHKK..",
    "............KKHHIHHK.",
    "..........KKHHIIIIHHK",
    ".........KHHHIIIPIIHK",
    "........KHHIIIIPPIIHK",
    "........KHIIIPPPPIIHK",
    ".......KHHIIPPPPIIHK.",
    ".......KHIIPPPuuIIHK.",
    "......KHHIIPPPuuIIHK.",
    "......KHIIPPPuuuIIHK.",
    ".....KHHIIPPPuuPIHHK.",
    ".....KHIIPPPuuuPIHHK.",
    "....KHHIIPPPuuPIIHHK.",
    "....KHIIPPPuuuPIIHK..",
    "...KHHIIPPPuuPPIHHK..",
    "...KHIIPPPuuuPIIHHK..",
    "..KHHIIPPPuuPIIHHHK..",
    "..KHIIPPPPPPPIHHHK...",
    ".KHHIIPPPPPPIIHHHK...",
    ".KHIIPPPPPPIIHHHK....",
    "KHHHIIIPPPIIHHHK.....",
    ".KHHHIIIIIIHHHK......",
    "..KHHHIIIIIHHHK......",
    "...KHHHIIIHHHK.......",
    "....KHHHIHHHK........",
    ".....KKHHHHK.........",
    ".......KHHHK.........",
    "........KHK..........",
    ".........K..........."
  ] };

  const face = { x: 17, y: 15, rows: [
    "..............KKKKKKK..............",
    "...........KKKJJJJJJJKKK...........",
    "........KKKOOOOOTIOOJJJJKK.........",
    ".......KOOOOTTTTIIITOOOJJJKK.......",
    ".....KKOOTTTTTTTIIITTOOOJJJJK......",
    "....KOOOTTTTTTTIIIIITTTOOOJJJK.....",
    "...KOOOTTTTTTTTIIIIITTTTTOOJJJK....",
    "...KOOTTTTTTTTIIIIIIITTTTTOJJJJK...",
    "..KOOOTTTTTTTTIIIIIIITTTTTTTJJJK...",
    "..KOOTTTTTTTTIIIIIIIITTTTTKKTJJJK..",
    "..KOTTTTTTTTKKKIIIIIIITTTKWWKJJJK..",
    ".KHTTTTTTTTKKWWKIIIIIITTTKWWKTJJHK.",
    ".KTTTTTTTTTKKWWKIIIIIITTTKKKKTJJHK.",
    ".KHTTTTTTTTKKKKKIIIIIITTTKHHKTJJHK.",
    ".KHTTTTTTTTKKKKKIIIIIIITTTKKTTJJHK.",
    ".KHJTTTTTTTKHHHKIIIIIIIFTTTTTTTJHK.",
    "KFFFFFTTTTTTKKKFIIIIIIIFFDDDTTFFFFK",
    ".KFFFFFPPPPPPFFFFIIIIIFDDDDDDDFFFFK",
    "..KFFFFPPPPPPFFFFIIIIFDDDKKKKDDFFK.",
    "...KFFFFFFFFFFFFFFIFFFFDDKKKKDFFFK.",
    "...KFFFFFFFFFFFFFFFFFFFFFHDDFFFFK..",
    "....KFFFFFFFFFFFFFFFFFFHHFFFFFFFK..",
    ".....KFFFFFFFFFFFFFFFFHFFFFFFFFK...",
    "......KFFFFFFFFFFFFFFFFFFFFFFKK....",
    ".......KKFFFFFFFFFFFFFFFFFKKK......",
    ".........KKKKFFFFFFFFFFFKK.........",
    ".............KKKKFFFFKKK...........",
    ".................KKKK.............."
  ] };

  const blink = { x: 28, y: 24, rows: [
    "..............TTTT..",
    "TTTTT.........TTTT..",
    "TTTTT.........TTTT..",
    "TTTTT.........TTTHHH",
    "TTTTT.........HHHHHH",
    "HHHHT.........HHHH..",
    "HHHHHHH.............",
    "TTTHHHH............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const k = (t + 31) % 60;
    const level = delay => Math.max(0, Math.min(1, (k - delay) / 9, (57 - k) / 10));
    const y = Math.round(7 * (1 - level(14)));
    paint(body);
    tilt(farEar, 37, 21, .66 * (1 - level(3)), 0, y);
    tilt(nearEar, 24, 23, -.59 * (1 - level(12)), 0, y);
    paint(face, 0, y);
    if (k < 15 || k >= 51) paint(blink, 0, y);
    return canvas;
  };
})();
return fennec_16bit;
},
function(){
const lionshield_16bit = (() => {
  // 折り畳み式の大盾　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const left = { x: -1, y: 0, rows: [
    ".........KK...................",
    "......KKKMMKK.................",
    "...KKKMMMEEMMKK...............",
    ".KKMMMMEEEREEMMKK.............",
    "KMMMEEAAARRRREEMMKK...........",
    "KMEEECCCAAPRRREEEMMKK.........",
    "KMEEDCCCAADPRRREEEEMMKK.......",
    "KMEEDCCCAADPPPRRREEEEMMKK.....",
    "KMEEDDAAADDPPPPRRREEEEEMMKK...",
    "KMEERDDDDDPPPRRRRRRREEEEEMMK..",
    ".KMERRDDDRRRRRRRRRRRREEEEEMK..",
    ".KMEERRPRRRRRRRRRRRRREEEEEMK..",
    ".KMEERRPRRHRRRRRRRRRREEEEEMK..",
    ".KMEERRPPRHHRRRRRRRRREEEEEMK..",
    ".KMEERRRPRHHHHRRRRRRREEEEEMK..",
    ".KMEERRRPRRGHHHRRRRRREEEEEMK..",
    ".KMEERRRPRRGGGHHRRRRRREEEEMK..",
    ".KMEERRHPRRHGGGHHHRRRREEEEMK..",
    ".KMEERRHHPRHGGGGHHHRRREEEEMK..",
    ".KMEERRRHHRHHGGGGGHHRREEEEMMK.",
    ".KMMERRRHHHRHGGGGGGHRREEEEMMK.",
    "..KMEERRHHHHHGGGGGGHHREEEEMMK.",
    "..KMEERRRHGHHHGGGGGGHREEEEMMK.",
    "..KMEERRRHHGGHGGGGGGHREEEEMMK.",
    "..KMEERRRHHGGGGGGGGGHREEEEMMK.",
    "..KMEERRRRHHGGGGGGGGGHEEEEMMK.",
    "..KMMEERRRHHGGGGGGGGGHREEEMMK.",
    "...KMEERRRHHHGGGGGGGGHREEEMMK.",
    "...KMMEERRRHHGGGGGGGGGREEEEMK.",
    "....KMEEERRHHHGGGGGGGGHEEEEMK.",
    "....KMMOYYOOOHHHGGGGGGHEEEEMK.",
    ".....KMOYYYYGRHHHGGGGGGEEEEMK.",
    ".....KMMOHGGGHRHHHGGGGGEEEEMK.",
    "......KMEOGGGRRRRHHHGGGHEEEMK.",
    "......KMMEYHYRRRRRHHHGGGEEEMK.",
    ".......KMEEYYRRRRRRHHHHGEEEMK.",
    ".......KMMEOOORRRRRRRHHHEEEMK.",
    "........KMEEOOORRRRRRRHHHEEMK.",
    "........KMMEEOOORRRRRRRRHEEMK.",
    ".........KMMMEOOOERRRRRREEEMMK",
    "..........KKMMMOOEERRRRREEEMMK",
    "............KKMMMEEEERRREEEMMK",
    "..............KKMMMEEEEREEEMMK",
    "................KKMMMEEEEEEMMK",
    "..................KKMMMEEEEMMK",
    "....................KKMMMEEMMK",
    "......................KKMMMMMK",
    "........................KKMMMK",
    "..........................KKMK",
    "............................K."
  ] };

  const right = { x: 24, y: 0, rows: [
    "...................KK.........",
    ".................KKMMKKK......",
    "...............KKMMEEMMMKKK...",
    ".............KKMMEEREEEMMMMKK.",
    "...........KKMMEERRRRAAAEEMMMK",
    ".........KKMMEEERRRPAACCCEEEMK",
    ".......KKMMEEEERRRPDAACCCDEEMK",
    ".....KKMMEEEERRRPPPDAACCCDEEMK",
    "...KKMMEEEEERRRPPPPDDAAADDEEMK",
    "..KMMEEEEERRRRRRRPPPDDDDDREEMK",
    "..KMEEEEERRRRRRRRRRRRDDDRREMK.",
    "..KMEEEEERRRRRRRRRRRRRPRREEMK.",
    "..KMEEEEERRRRRRRRRRHRRPRREEMK.",
    "..KMEEEEERRRRRRRRRHHRPPRREEMK.",
    "..KMEEEEERRRRRRRHHHHRPRRREEMK.",
    "..KMEEEEERRRRRRHHHGRRPRRREEMK.",
    "..KMEEEERRRRRRHHGGGRRPRRREEMK.",
    "..KMEEEERRRRHHHGGGHRRPHRREEMK.",
    "..KMEEEERRRHHHGGGGHRPHHRREEMK.",
    ".KMMEEEERRHHGGGGGHHRHHRRREEMK.",
    ".KMMEEEERRHGGGGGGHRHHHRRREMMK.",
    ".KMMEEEERHHGGGGGGHHHHHRREEMK..",
    ".KMMEEEERHGGGGGGHHHGHRRREEMK..",
    ".KMMEEEERHGGGGGGHGGHHRRREEMK..",
    ".KMMEEEERHGGGGGGGGGHHRRREEMK..",
    ".KMMEEEEHGGGGGGGGGHHRRRREEMK..",
    ".KMMEEERHGGGGGGGGGHHRRREEMMK..",
    ".KMMEEERHGGGGGGGGHHHRRREEMK...",
    ".KMEEEERGGGGGGGGGHHRRREEMMK...",
    ".KMEEEEHGGGGGGGGHHHRREEEMK....",
    ".KMEEEEHGGGGGGHHHOOOYYOMMK....",
    ".KMEEEEGGGGGGHHHRGYYYYOMK.....",
    ".KMEEEEGGGGGHHHRHGGGHOMMK.....",
    ".KMEEEHGGGHHHRRRRGGGOEMK......",
    ".KMEEEGGGHHHRRRRRYHYEMMK......",
    ".KMEEEGHHHHRRRRRRYYEEMK.......",
    ".KMEEEHHHRRRRRRROOOEMMK.......",
    ".KMEEHHHRRRRRRROOOEEMK........",
    ".KMEEHRRRRRRRROOOEEMMK........",
    "KMMEEERRRRRREOOOEMMMK.........",
    "KMMEEERRRRREEOOMMMKK..........",
    "KMMEEERRREEEEMMMKK............",
    "KMMEEEREEEEMMMKK..............",
    "KMMEEEEEEMMMKK................",
    "KMMEEEEMMMKK..................",
    "KMMEEMMMKK....................",
    "KMMMMMKK......................",
    "KMMMKK........................",
    "KMKK..........................",
    ".K............................"
  ] };

  const crest = { x: 9, y: -1, rows: [
    "................KKK................",
    "..............KKHHHKK..............",
    "............KKHHHGHHHKK............",
    "..........KKHHHGGGGGHHHKK..........",
    "........KKHHHGGGGDGGGGHHHKK........",
    "......KKHHHGGGGDDDDDGGGGHHHKK......",
    "....KKHHHGGGGDDDGGGDDDGGGGHHHKK....",
    "...KHHHGGGGDDDDYYYGGDDDDGGGGHHHK...",
    "...KHGGGGDDDDKYYEEEGGKDDDDGGGGHK...",
    "...KHGGGDDDKKHGPPPRGGHKKDDDGGGHK...",
    ".KKKHGGGDDKKKHGMRRRMGHKKKDDGGGHKK..",
    "KHHKHGGGDDKHHHHGRRRGHHHKKDDGGGHHHK.",
    "KHHHHHHGDHHHHOHHGMGHHOHHHDDHHHHHHK.",
    ".KHOOHHHHHHHOOGHHHHHGOOHHHHHHOOHK..",
    ".KHHOOOOHHOOGGGGHHHGGGGOHHOOOOOHK..",
    "..KHOOOOOOOGGGGYYYYYGGGGOOOOOOHHK..",
    "..KHHOOOOGGGGGYYYYYYYGGGGGOOOOHK...",
    "..KHHOOOGGGGGYYYYYYYYYGGGGGOOHHK...",
    "..KHHOOOGGGGYYYYYYYYYYYGGGGOOHHK...",
    ".KHHHOOHHGGGGGYYYYYYYGGGGGHHOOHHK..",
    ".KHHOOOOHHHGGGGYYYYGGGGGHHHHOOHHK..",
    ".KHHOOOOHHHHHHGGYYYGGHHHHHHOOOOHHK.",
    ".KHHOOOOOHHHHHHHYYYHHHHHHHHOHOOHHK.",
    ".KHHHHHHOHHHHHHGYYGGHHHHHHOOHHHOHK.",
    "KHHHHHHOOOHHHHHGGYGGHHHHHOOOHHHHHHK",
    "KHHHHHHOOOGGHHHHHHHHHHHGGOOOHHKHHHK",
    "KHHHKHHOOOGIIIHHHHHHHIIIOOOOOHKKKK.",
    ".KKKKHHOOOIIIIIHHHHHIIIIIOOOOHK....",
    "....KHOOOOIIIIIIHHHIIIIIIHHOOHK....",
    "....KHOOOHIIIIIIIHIIIIIIIHHHHHK....",
    "....KHHHHHOIIIIIIIIIIIIIHHHHHHK....",
    "....KHHHHHHOOIIIGGGIIIOOHHHHHHK....",
    "....KHHHHHHOOOOOOOOOOOOOHHHHHHK....",
    "....KHGHHHHOOOOOOOOOOOOOHHHGGHK....",
    ".....KHGGHHHOOOOGGGOOOOHHDGGHHK....",
    ".....KHGGDHHHOOOOGOOOOHKDDGGHK.....",
    ".....KHGGDDHHHOOOOOOOHHKDDGGHK.....",
    ".....KHGGDDKHHHOOOOOHHKKDDGGHK.....",
    ".....KHGGDDKKHHHOOOHHKKKDDGGHK.....",
    ".....KHGGDDKKKHHHOHHKKKKDDGGHK.....",
    ".....KHGGDDKKKKHHHHHKKKKDDGGHK.....",
    ".....KHGGDDDKKKKHHHKKKKDDDGGHK.....",
    ".....KHGGGDDDKKKKHKKKKDDDGGGHK.....",
    ".....KHHGGGDDDKKKKKKKDDDGGGHHK.....",
    "......KHHGGGDDDKKKKKDDDGGGHHK......",
    ".......KHHGGGDDDKKKDDDGGGHHK.......",
    "........KHHGGGDDDKDDDGGGHHK........",
    ".........KHHGGGDDDDDGGGHHK.........",
    "..........KHHGGGDDDGGGHHK..........",
    "...........KKHGGGDGGGHKK...........",
    ".............KHGGGGGHK.............",
    "..............KHGGGHK..............",
    "...............KHGHK...............",
    "................KHK................",
    ".................K................."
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
    const t = frame % 60;
    const k = (t + 27) % 60;
    const fold = 1 - Math.min(1, Math.max(0, (k - 5) / 14), Math.max(0, (52 - k) / 11));
    const dx = Math.round(fold * 14);
    tilt(left, 23, 27, .27 * fold, dx);
    tilt(right, 29, 27, -.27 * fold, -dx);
    paint(crest);
    if (!fold) {
      for (const x of [20,32]) {
        span(x - 1, 21, 3, "Y");
        if (k < 30) shine(x, 21, 2);
      }
    }
    return canvas;
  };
})();
return lionshield_16bit;
},
function(){
const lasagna_16bit = (() => {
  // 焼きたてラザニア　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    H: "#733828", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7"
  };

  const dish = { x: -1, y: 11, rows: [
    "....................KKKKKKKKKKKK.....................",
    "..........KKKKKKKKKKKKKKKKKKKKKKK....................",
    ".........KKKKKKKKKKKKGGGGGGGGGGKKKK..................",
    "........KKKGGGGGGGGGGYYYOYYYYYGKKKKKKKKKKKKK.........",
    ".......KKKGGYYYYYYYFFFFOOOYYYYGMMMKKKKKKKKKKK........",
    ".......KKGGYYOOOYYYFFFFOOOOYYYGEMMQQQQQQQQQKKK.......",
    "......KKKGFFFOOOOYYYYYYOOOYYYYGGMMZZZZZZZZQQKKK......",
    "....KKKKGYFFFOOOOOYYYYYYOYYYYYGGMMHHHHHHQZZQQKKKK....",
    "...KKKKGYYYYOOOOOYYTYYYYYYYGGGGGOHHHHHHHHQQZZQKKKK...",
    "..KKKQGYYYYYYOOOYYTTTYYYGGGGGGGGOHHHHHHHHHQQZZQQKKK..",
    ".KKKQQZGYYYYYYYYYTTTTTYGGGGGGGGOMHHHHHHHHHHHQZZQQKKK.",
    "KKKQZQQEOGYYYYGGGGTTTYYGGGGGGGGEMHHHHHHHHHHHHQQZZQKKK",
    "KKQZQQHHEOGYYYGGGGGTOOOOOGGGGGEMMHHHHHHHHHHHHHQQZZQKK",
    "KKQXXQQHEEOGGYGGGGOOOOOOOOOOOEEMMHHHHHHHHHHHHQQQXZQKK",
    "KKQXXQQHHEOOOGGOOOOOOOOOGGGGGEEMMHHHHHHHHHHHHQQXXZQKK",
    "KKKQXXQQHEEOOOOOGGGGGGGGGGGGGEEMHHHHHHHHHHHHQQQXZQKKK",
    ".KKQXzzQHMEEGGGGGGGGGGGGGEEEEEEMHHHHHHHHHHHHQQXXZQKK.",
    ".KKQZXzQQHEEGGGGGEEEEEEEEEEEEEEMHHHHHHHHHHHQQQXXZQKK.",
    ".KKQZXzzQHMEEEEEEEEEEEEEEEEEEEEMHHHHHHHHHHHQQXXXZQKK.",
    ".KKQQZXzQQHEEEEEEEEEEMMMMMMHHHHHHHHHHHHHHHQQQXXZQQKK.",
    ".KKKQZXXzQQMMMMMMQQQQQQQQQQQQQQQQQQQQQQQQQQQXXXZQKKK.",
    "..KKQZXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXZQKK..",
    "..KKQZZXXWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzzzXXXXXZZQKK..",
    "..KKQZZXXWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzzzXXXXXZZQKK..",
    "..KKKQZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQKKK..",
    "...KKQZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQKK...",
    "...KKQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZQKK...",
    "...KKQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZQKK...",
    "...KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKK...",
    "...KKKQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQKKK...",
    "....KKQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQKK....",
    "....KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const portion = { x: 25, y: 11, rows: [
    ".....KKKKKK......................",
    "....KGGGGGGKKKKKK...........KKKK.",
    "...KGGYYYYYYYYYYGK.........KWSSDK",
    "..KGGYOOOOYFFFYYGGK......KKWSSSDK",
    ".KGYYYOOOOYYYYYYYGGK....KWWSSSSDK",
    "KGYYYYYYYYGGGYTTTGGK...KWSSSSSDDK",
    "KOGYYYYYYGGGGGTTTGGGK.KWSSSSSDDK.",
    "KHOOGYYGGGGOOOOOOOOOKKWSSSSDDDK..",
    "KHHOOOGGGOEEEOOOOOOHWWSSSSDDKK...",
    ".KHGGOOGGGGGGGGGGOOHSSSSSDDK.....",
    ".KHGGGGGGGGGGGGGGGGHSSSSDDK......",
    "..KEEEEEEEEEEEEEEEEHSSSDDK.......",
    "..KEEEEEEEEEEEEEEEEHHDDDK........",
    "..KTTTTTTTTTTTTTTTTHHDKK.........",
    "..KEEEEEEEEEEEEEEEEHDK...........",
    ".KBAHHHHHHHHHHHHHHASBK...........",
    ".KBSAAAAAAAAAAAAAASSBK...........",
    "..KBSSSSSSSSSSSSSSSBK............",
    "...KBBBBBBBBBBBBBBBK.............",
    "....KKKKKKKKKKKKKKK.............."
  ] };

  const lip = { x: 0, y: 27, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    "KQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK",
    ".KQXzzzzWWWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzzzzzzzzXQK",
    ".KQXzzzzWWWWWWWWWWWzzzzzzzzzzzzzzzzzzzzzzzzzzzzQK.",
    "..KQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK.",
    "..KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const lift = Math.max(0, Math.min(1, (k - 8) / 15, (55 - k) / 14));
    const y = -Math.round(17 * lift), x = Math.round(2 * lift);
    paint(dish);
    paint(portion, x, y);
    for (let i = 0; i < 3; i++) {
      const n = 8 - y - i;
      for (let j = 0; j < n; j++) {
        const u = Math.round(29 + 5 * i + x - j / n * (3 + x) - Math.sin(j / n * Math.PI) * (i + 1));
        const v = 20 + i + y + j;
        span(u, v, i === 0 ? 3 : 2, "G");
        dot(u, v, "F");
      }
    }
    paint(lip);
    return canvas;
  };
})();
return lasagna_16bit;
},
function(){
const watergate_16bit = (() => {
  // 水路の水門　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const locks = { x: 6, y: 13, rows: [
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZXXXXXXXXXXXXXXXXXXXXXXXXXZZQQQQD",
    "DDQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQD",
    "DDDDDDZZZZZZZZZZZZZZZZZZZZZZZZZZZZDDDDD"
  ] };

  const door = { x: 8, y: 13, rows: [
    "...BBBBBBBBBBBBBBBBBBBBBBBBBBBBB...",
    "..BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB..",
    ".BSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBB.",
    "DSSAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBD",
    "DSSAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBD",
    "DSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBD",
    "DSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBD",
    "DSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DSSAAAABBCCAAAABBCCAAAABBCCSSSSSSBD",
    "DBSSSSSBBBSSSSSBBBSSSSSBBBSSSSSSBBD",
    ".DBSCCCCCCCCCCCCCCCCCCCCCCCCCCCBBD.",
    "..DBBBBBBBBBBBBBBBBBBBBBBBBBBBBBD..",
    "...DDDDDDDDDDDDDDDDDDDDDDDDDDDDD..."
  ] };

  const stone = { x: -1, y: 9, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KBBBBBBBBBBBBBBBBJJJJJJJJJJJJJBBBBBBBBBBBBBBBBK...",
    "..KBCCCCCCCCCCCCCCCJYYYYYYGGGGGGGJAAAAAAAAAAAAAAABK..",
    ".KDSSSSSSSBBSSSSSSHOOOOOOOOOOOOOOJHSSSSSBBSSSSSSSBDK.",
    ".KDSSSSSSSBBSSSSSSHOOOOOOOOOOOOOOJHSSSSSBBSSSSSSSBDK.",
    ".KDBSSSSSSBBSSSSSSHOOOOOOOOOOOOOOJHSSSSSBBSSSSSSBBDK.",
    "..KDBBBBBBBBBBBBBBHOOOOOOOOOOOOOOJHBBBBBBBBBBBBBBDK..",
    "..KHDDDDDDDDDDDDDDHJOOOOOOOOOOOOJJHDDDDDDDDDDDDDDHK..",
    "..KHJHJJJJJJJHKKKKKHJJJJJJJJJJJJJHKKKKKHJHJJJJJJJHK..",
    "...KJHJJJJJJJK.....KHHHHHHHHHHHHHK.....KJHJJJJJJJK...",
    "...KHHHHHHHHHK......KKKKKKKKKKKKK......KHHHHHHHHHK...",
    "..KHIIIIIHOOJHK.......................KHIIIIIHOOJHK..",
    "..KHOOOOOHOOJHK.......................KHOOOOOHOOJHK..",
    "..KHOOOOOHOOJHK.......................KHOOOOOHOOJHK..",
    "..KHJJJJJHJJJHK.......................KHJJJJJHJJJHK..",
    "...KJJJJJHJJJK.........................KJJJJJHJJJK...",
    "...KHHHHHHHHHK.........................KHHHHHHHHHK...",
    "..KHIHIIIOOOJHK.......................KHIHIIIOOOJHK..",
    "..KHOHOOOOOOJHK.......................KHOHOOOOOOJHK..",
    "..KHOHOOOOOOJHK.......................KHOHOOOOOOJHK..",
    "..KHJHJJJJJJJHK.......................KHJHJJJJJJJHK..",
    "...KJHJJJJJJJK.........................KJHJJJJJJJK...",
    "...KHHHHHHHHHK.........................KHHHHHHHHHK...",
    "..KHIIIIIHOOJHK.......................KHIIIIIHOOJHK..",
    "..KHOOOOOHOOJHK.......................KHOOOOOHOOJHK..",
    "..KHOOOOOHOOJHK.......................KHOOOOOHOOJHK..",
    "..KHJJJJJHJJJHK.......................KHJJJJJHJJJHK..",
    "...KJJJJJHJJJK.........................KJJJJJHJJJK...",
    "...KHHHHHHHHHK.........................KHHHHHHHHHK...",
    "..KHIHIIIOOOJHK.......................KHIHIIIOOOJHK..",
    "..KHOHOOOOOOJHK.......................KHOHOOOOOOJHK..",
    "..KHOHOOOOOOJHK.......................KHOHOOOOOOJHK..",
    "..KBBBBBBBBBBBK.......................KBBBBBBBBBBBK..",
    ".KBCCCCCAAAAAABK.....................KBCCCCCAAAAAABK.",
    "KDSSSSSSSSSSSSBDK...................KDSSSSSSSSSSSSBDK",
    "KDBSSSSSSSSSSBBDK...................KDBSSSSSSSSSSBBDK",
    ".KDBBBBBBBBBBBDK.....................KDBBBBBBBBBBBDK.",
    "..KDDDDDDDDDDDK.......................KDDDDDDDDDDDK..",
    "...KKKKKKKKKKK.........................KKKKKKKKKKK..."
  ] };

  const handle = { x: 14, y: -3, rows: [
    "..........KKK..........",
    ".........KRRRK.........",
    "......KKKPPPRRKKK......",
    ".....KMEMPPPRRMEMK.....",
    "....KEEEMPPPRRMEEEK....",
    "...KEEEMMMRRRMMMEEEK...",
    "..KEEEMMMMMMMMMMMEEEK..",
    ".KMEEMMKKKMMMKKKMMEEMK.",
    ".KEEEMK.KCCCAAK.KMEEEK.",
    "KMEEMMKKCWWCCAAKKMMEEMK",
    "KMEEMKKDACCCAAADKKMEEMK",
    "KMMMMMMDAAAAAAADMMMMMMK",
    "KMMMMMMDDAAAAADDMMMMMMK",
    "KMMEEMKKDDAAADDKKMEEMMK",
    ".KMEEEK.KDDDDDK.KEEEMK.",
    ".KMMEEEKKKDDDKKKEEEMMK.",
    "..KMMEEEEKKRRKEEEEMMK..",
    "...KMMMEEEERREEEMMMK...",
    "....KMMMMEERREMMMMK....",
    ".....KMMMMMRRMMMMK.....",
    "......KKKMMMMMKKK......",
    ".........KKKKK........."
  ] };

  const waves = { x: 7, y: 38, rows: [
    ".......aaaaa..........................",
    ".....aannnnnaa...........aaaaaa.......",
    "....annWWWnnnnaaaaaaaaaaaWWWWWCaa.....",
    "...anWWWWWWWnnnWWWWWnddWWWWWWWWWCa....",
    "..anWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCa...",
    "..acnWWWWWWWWWWWWWWWWWCWWWWWWWWWCCCa..",
    "..acdnnWWWnnnWWWWWWWWWnCCWWWWWCCCCa...",
    "..acdddnnnnndnnWWWWWnnnnCCCCCCCCCcca..",
    ".accddddddddddnnnnnnnnndddCCCCCdddca..",
    ".acdddddddcccdddnnnnndddccccccccddcca.",
    "accdddcccccccccccddddcccaaaccccccccca.",
    "accccccaaaaaaaccccccccaa...aaaaaacccca",
    ".aaaaaa.......aaaaccaa...........aaaa.",
    "..................aa.................."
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
    const t = frame % 72;
    const k = (t + 30) % 72;
    const lift = Math.max(0, Math.min(1, (k - 3) / 20, (67 - k) / 20));
    paint(locks);
    const dy = Math.round(lift * 19);
    door.rows.forEach((row, j) => {
      const y = door.y + j - dy;
      if (y >= 13) for (let i = 0; i < row.length; i++) dot(door.x + i, y, row[i]);
    });
    paint(stone);
    tilt(handle, 25, 8, lift * Math.PI * 2);
    if (dy > 3) {
      for (let i = 0; i < 4; i++) {
        const y = 42 - (i * 4 + 72 - t) % 16;
        if (y > 44 - dy) span(13 + 6 * i, y, 4, "n");
      }
      bend(waves, j => Math.sin(j * .48 + t * Math.PI / 6), Math.round(Math.sin(t * Math.PI / 6)));
    }
    return canvas;
  };
})();
return watergate_16bit;
},
function(){
const blueberry_16bit = (() => {
  // 実るブルーベリー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", f: "#49266a", g: "#7241b1", i: "#cbb7ff",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const sprig = { x: -1, y: -1, rows: [
    "............................................KKKKKKK.",
    ".....................................KKKKKKKVVVVVVVK",
    ".........KKKK......................KKVVVVVVVVNUUUNVK",
    ".KKKKKK.KHTTHK....................KVVVVNNNUUUUUUNVK.",
    "KVVVVVVKKHTTTHKK................KKVVVNNNUUUUUUUNNVK.",
    "KVNNNNNVVVVVVTTHK..............KVVVNNUUVUUUULLNNVK..",
    "KVNLLLLLLLLLVVTTHK...........KKVVNNUUUUVUULLLLNNVK..",
    "KVNNNLLLLLLLLVVTTHKK........KVVNNUUUUUVULLLLLNNVK...",
    "KVNNNNNNLLLLLLVVTTTHK......KVVNNUUUUUUVLLLLNNNVVK...",
    "KVNNNNUUNNLLLLLLVTTTHK.....KVVNNUUUULVLLLNNNNNVK....",
    "KVNNNNNNUUUNNLLLLVTTTHKK..KVVNNUUULLLVLNNNNNNVVK....",
    "KVVVNNNNNNNUUUUNLLVTTTTHK.KVVNUULLLNNNNNNNNNVVK.....",
    ".KKVVVNNNNNNNNNUUUNVTTTTHKKVNULLLLLNNNNNNNVVVHK.....",
    "...KKVVVNNNNNNNNNNUUVHTTTHVVNLLLLNNNNNNNVVVVHHK.....",
    ".....KKVVVVVVVVVVVVVVVHTTTVNULLNNNNNNNVVVVHHHHK.....",
    ".......KKKKKKKKKKKKKKHHHTVVUUNNNNVVVVVVVVHHKKK......",
    ".....................KHHJVVVVVVVVHHHHHHKKKK.........",
    "......................KHJJJJOOOHHHHKKKK.............",
    "......................KJJJJHHOOKKKK.................",
    "......................KJJJJKKOOOK...................",
    ".....................KJJJJK..KOOK...................",
    ".....................KJJJJK..KOOOK..................",
    "....................KJJJJJK...KOOK..................",
    "....................KJJJJJJK..KOOOK.................",
    "...................KJJJJKJJK...KOOK.................",
    "...................KJJJJKJJK...KOOOK................",
    "..................KJJJJKKJJK....KOOK................",
    "..................KJJJJKKJJK....KOOOK...............",
    ".................KJJJJK.KJJK.....KOOK...............",
    ".................KJJJJK.KJJK.....KOOK...............",
    ".................KJJJK..KJJK......KK................",
    "..................KKK...KJJJK.......................",
    ".........................KJJK.......................",
    ".........................KJJK.......................",
    ".........................KJJK.......................",
    ".........................KJJK.......................",
    ".........................KJJK.......................",
    "..........................KK........................"
  ] };

  const cluster = { x: 18, y: 11, rows: [
    "..................KKKKKK........",
    "................KKgggggfKK......",
    "...............KgggggggggfKK....",
    "..............KggbbbbbggggffK...",
    ".............KggbbbbbbbggggfaK..",
    "............KggbbbbbbbbbggggfK..",
    "..........KKKggbWWbbbbbbggggffK.",
    ".......KKKbbbbbbWWbbbbbbggggffK.",
    "......KbcccccccbbbbbbbagggggffaK",
    "....KKcdddddcccccbbbbbaaggggffaK",
    "...KcdddddddddcccccbgaaaggggffaK",
    "...KdddddddddddccccbbaBBBaaaafaK",
    "..KcdddiiiiddddcccccbbDDDaaaffaK",
    ".KccdddiiiiddddccccccbaDDDaafaK.",
    ".KccdddWWiiddddccccccbbDDaafaaK.",
    ".KccdddWWddddddccccccbbDaaafaK..",
    "KacccddddddddaccccgggggbaaaaaK..",
    "KacccccdddddcaacgggggggggbaaK...",
    "KaccccccccccaaaggcccccggggbbK...",
    "KacccccccccaaBggcccccccggggbaK..",
    "KabccccccaaaaggccAAAAcccggggbK..",
    ".KabccccccaaDggcWWAAAcccggggbbK.",
    ".KabccccccccaggcWWccccccggggbbK.",
    ".KaabbcccccaagggccccccagggggbbaK",
    "..KaabbbcccaaggggcccccaaggggbbaK",
    "...KaabbbbaaaggggggggaaaggggbbaK",
    "....KaabbbbbagggggggaaBBBaaaabaK",
    ".....KaaaabbabggggaaaaDDDaaabbaK",
    "......KaaaaaaabggggaaDDDDDaabaK.",
    ".......KKKaaaaabgggggaDDDaabaaK.",
    "..........KKKKabbbggaaaDaaabaK..",
    ".............KaaabbbaaabaaaaaK..",
    "..............KaaaaaabbbaaaaK...",
    "...............KKaaaaaaaaaKK....",
    ".................KKaaaaaKK......",
    "...................KKKKK........"
  ] };

  const red = { x: 4, y: 17, rows: [
    ".......KKKKKK........",
    ".....KKrrrrrmKK......",
    "....KrrrrrrrrrmKK....",
    "...KrrppppprrrrmmK...",
    "..KrrppppppprrrrmfK..",
    ".KrrppuuuuppprrrrmK..",
    ".KrrpWWuuuppprrrrmmK.",
    ".KrrpWWpppppprrrrmmK.",
    "KfrrrpppppparrrrrmmfK",
    "KfrrrrpppppaarrrrmmfK",
    "KfrrrrrrrraaarrrrmmfK",
    "KfrrrrrrraaBBBaaaamfK",
    "KfmrrrraaaaDDDaaammfK",
    ".KfmrrrraaDDDDDaamfK.",
    ".KffmrrrrraDDDaamffK.",
    "..KfmmmrraaaDaaamfK..",
    "..KfffmmmaaamaaaafK..",
    "...KffffaammmffaaK...",
    "....KKfffffffffKK....",
    "......KKfffffKK......",
    "........KKKKK........"
  ] };

  const blue = { x: 4, y: 17, rows: [
    ".......KKKKKK........",
    ".....KKgggggbKK......",
    "....KgggggggggbKK....",
    "...KggcccccggggbbK...",
    "..KggcccccccggggbaK..",
    ".KggccAAAAcccggggbK..",
    ".KggcWWAAAcccggggbbK.",
    ".KggcWWccccccggggbbK.",
    "KagggccccccagggggbbaK",
    "KaggggcccccaaggggbbaK",
    "KaggggggggaaaggggbbaK",
    "KagggggggaaBBBaaaabaK",
    "KabggggaaaaDDDaaabbaK",
    ".KabggggaaDDDDDaabaK.",
    ".KaabgggggaDDDaabaaK.",
    "..KabbbggaaaDaaabaK..",
    "..KaaabbbaaabaaaaaK..",
    "...KaaaaaabbbaaaaK...",
    "....KKaaaaaaaaaKK....",
    "......KKaaaaaKK......",
    "........KKKKK........"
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
    const k = (t + 26) % 72;
    const sway = Math.sin(t * Math.PI / 18);
    paint(sprig);
    tilt(cluster, 32, 14, sway * .06);
    const age = Math.max(0, k - 43);
    if (k < 59) {
      const x = Math.round(2 * sway + age * .3);
      const y = Math.round(age * age * .09);
      paint(red, x, y);
      const h = Math.round(Math.max(0, (k - 6) * 1.3));
      for (let j = 0; j < Math.min(h, blue.rows.length); j++) {
        const row = blue.rows[j];
        for (let i = 0; i < row.length; i++) dot(blue.x + i + x, blue.y + j + y, row[i]);
      }
    }
    if (k >= 25 && k < 31) shine(10, 23, 2);
    return canvas;
  };
})();
return blueberry_16bit;
},
function(){
const vacuum_16bit = (() => {
  // 卓上の掃除機　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", I: "#ffdf9e", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7"
  };

  const cleaner = { x: -1, y: 4, rows: [
    ".............KKKKKKKKKKKKKK..........................",
    "............KQQQQQQQQQMEEEMK.........................",
    "...........KQzzzzzzzzMPPPPPMK........................",
    "..........KQXzzzzzzzzMERREEMK........................",
    ".........KQXXXXXXXXXXMMEEEMMK........................",
    "........KQXXXXXXXXXXXXMMMMMXQK.......................",
    ".......KQXXXXXXXXXXXXXXXXXXXXQK......................",
    "......KQXXXXXXXKKKKKKKKKXXXXXXQK.....................",
    ".....KQXXXXXXXK.........KXXXXXXQK....................",
    "....KQXXXXXXXK...........KXXXXXXQK...................",
    "...KQZXXXXXXK.............KXXXXXZQK..................",
    "...KQZXXXXXKKKKKKKKKKKKKKKKKXXXXZQK..................",
    "...KQZXXQQQQQQQQQQQQQQQQQQQQQQQXZQK..................",
    "...KQZXQQZZZZZZZZQQQQQQQQQQQQQQQZQK..................",
    "...KQZQQZZXzzzzzzQQQQQQQQQQQQQQQQQK..................",
    "...KQQZZXzzWWzzzzQQBBBBBBBBBBBQQQQQK.................",
    "...KQZXzzzWWWzzzzQQBAAAAAAAAAABQQQQQK................",
    "..KQZXXzzWWWzzzzQQQBCCCWWCCCCAABQQQQQK...............",
    "..KQZXzzzWWzzXXXQQQBCCWWWCCCCCAABQQQQQK..............",
    "..KQZXzzWWWzzXXXQQBACWWWCCCCCCCAABQQQQK..............",
    ".KQZXXzWWWzzXXXXQQBAWWWCCCCCCCCCAABQQQQK.............",
    ".KQZXzzWWzzzXXXXQQBCWWCCCCCCCCCCAABQQQQK.............",
    ".KQZXzzzzzzXXXXXQQBCCCCCCCCCCCCCCABQQQQK.............",
    ".KQZXzzzzzXXXXXXQQWCCCCCCCCCCCCCCABQQQQK.............",
    ".KQZzzzzzzXXXXXXQQWCCCCCCCCCCCCCCAABQQQQKK...........",
    "KQZXzzzQQQQQQQXQQBWCCCCCCCCCCCCCCAABQQQQDDKK.........",
    "KQZXXXXQQQQQQQXQQBWCCCCCCCCCCCCCCCABQQQQBDDDK........",
    "KQZXXXXXXXXXXXXQQBCCCCCCCCCCCCCCCCABQQQQBBBDDK.......",
    "KQQZXXXXXXXXXXXQQBCCCCCCCCCCCCCCCABBQQQQQBBBDDK......",
    ".KQZZXXQQQQQQQXQQBCCCCCCCCCCCCCCABBQQQQQQABBDDK......",
    ".KQQZZXQQQQQQQXQQACCCCCCCCCCCCAABBQQQQQQAAABBDDKKKKK.",
    ".KQQZZZXXXXXXXXQBAAAAAAAAAAAAAABBQQQQQQBBAAABDDDDDDDK",
    ".KQQQZZZXXXXXXQQBAAAAAAAAAAAAABQQQQZQQBBBBAAABBBBBBDK",
    "..KQQZZZZXXXXXQQBBBBBBBBBBBBBBQQQZZQQBBBBBBAABBBBBBDK",
    "..KQDDDDDDDDDDQQQQQQQQQQQQQQQQQQZZQQDBBBBBBBBBBBBBBDK",
    "...KDDDDDDDDDDQQQQQQQQQQQQQQQQQZZQQDDDDBBBBBBBBBBBBDK",
    "...KDDDDDDDDDDQQQQQQQQQQQQQQQQQQQQKKDDDDDDDDDDDDDDDDK",
    "...KDDDDDDDDDDQQQQQQQQQQQQQQQQQQQK..KDDDDDDDDDDDDDDDK",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....KKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const t = frame % 48;
    paint(cleaner);
    for (let i = 0; i < 4; i++) {
      const age = (t + 12 * i) % 48;
      if (age < 12) {
        const x = 56 - Math.round(.06 * age * age);
        const y = 41 - Math.round(3 * Math.sin(age * Math.PI / 18));
        disk(x, y, 2, "O");
        disk(x, y - 1, 1, "I");
      } else {
        const a = (age - 12) * Math.PI / 13;
        const x = Math.round(25 + 5 * Math.cos(a));
        const y = Math.round(28 + 5 * Math.sin(a));
        disk(x, y, 2, "J");
        disk(x, y - 1, 1, "T");
      }
    }
    if (t % 12 < 6) span(22, 6, 3, "Y");
    return canvas;
  };
})();
return vacuum_16bit;
},
function(){
const rollcall_16bit = (() => {
  // 仲間を募集　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", V: "#154336", U: "#4db349", Z: "#10959a",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    m: "#981859", t: "#ffdab3"
  };

  const waiting = { x: -1, y: 15, rows: [
    "..........BBBBB...........................BBBBB..........",
    ".......BBSSSSSBBBB.....................BBSSSSSBBBB.......",
    "......SSSSSSSSSSSBB...................SSSSSSSSSSSBB......",
    "....BSAAAAADDDSSSSBBB...............BSAAAAADDDSSSSBBB....",
    "....SAAADDDDDDDDDSSBB...............SAAADDDDDDDDDSSBB....",
    "...SAAADDDDDDDDDDDSSBB.............SAAADDDDDDDDDDDSSBB...",
    "..SAAADDDDDDDDDDDDDSSBB...........SAAADDDDDDDDDDDDDSSBB..",
    "..SAADDDDDDDDDDDDDDDSBB...........SAADDDDDDDDDDDDDDDSBB..",
    ".BSADDDDDDDDDDDDDDDDDBBB.........BSADDDDDDDDDDDDDDDDDBBB.",
    ".SSSDDDDDDDDDDDDDDDDDSBB.........SSSDDDDDDDDDDDDDDDDDSBB.",
    ".SSSDDDDDDDDDDDDDDDDDSBB.........SSSDDDDDDDDDDDDDDDDDSBB.",
    "DSSDDDDDDDDDDDDDDDDDDDBBD.......DSSDDDDDDDDDDDDDDDDDDDBBD",
    "DSSDDDDDDDDDDDDDDDDDDDBBD.......DSSDDDDDDDDDDDDDDDDDDDBBD",
    "DSSDDDDDDDDDDDDDDDDDDDBBD.......DSSDDDDDDDDDDDDDDDDDDDBBD",
    "DBSDDDDDDDDDDDDDDDDDDDBBD.......DBSDDDDDDDDDDDDDDDDDDDBBD",
    "DBSDDDDDDDDDDDDDDDDDDDBBD.......DBSDDDDDDDDDDDDDDDDDDDBBD",
    ".BSSDDDDDDDDDDDDDDDDDBBB.........BSSDDDDDDDDDDDDDDDDDBBB.",
    ".DBSDDDDDDDDDDDDDDDDDBBD.........DBSDDDDDDDDDDDDDDDDDBBD.",
    ".DBBDDDDDDDDDDDDDDDDDBBD.........DBBDDDDDDDDDDDDDDDDDBBD.",
    "..DBBDDDDDDDDDDDDDDDBBD...........DBBDDDDDDDDDDDDDDDBBD..",
    "..DDBBDDDDDDDDDDDDDBBDD...........DDBBDDDDDDDDDDDDDBBDD..",
    "...DBBBDDDDDDDDDDDBBBD.............DBBBDDDDDDDDDDDBBBD...",
    "....DDBBDDDDDDDDDBBDD...............DDBBDDDDDDDDDBBDD....",
    "....DDDBBBBDDDBBBBDDD...............DDDBBBBDDDBBBBDDD....",
    "......DDDDBBBBBDDDD...................DDDDBBBBBDDDD......",
    ".......DDDDDDDDDDD.....................DDDDDDDDDDD.......",
    "..........DDDDD...........................DDDDD.........."
  ] };

  const knightFace = { x: -2, y: 5, rows: [
    ".........K.................",
    ".......KKMKK...............",
    "......KMMMMMKK.............",
    "....KKMMMRMMMMKK...........",
    "...KMMMMRRRRMMMMK..........",
    "..KMMMMRRRRRRRMMMK.........",
    "..KMMMMRRRRRRRRRMK.........",
    "..KMMMRRRRRRRRRMMK.........",
    "..KMMRRRRMRRRRMMK..........",
    ".KMMRRRRRRMMMMMMKK.........",
    ".KMMMRRRRRRMMMMMMMKK.......",
    ".KMMMMMRRRAAAAASMMMMK......",
    "..KMMMMMAAAAAAAAASSMMK.....",
    "...KKMAACCCCCAAAAAASOOK....",
    "....KACCCCCCCCCAAAAASOK....",
    "...KGACCWWWWCCCAAAAASSOK...",
    "..KGACCCWWWWCCCCAAAAASSOK..",
    "..KBAACCCCCCCCGGGGGGGGGGK..",
    ".KOBAGGGGGGGGGGGGGGGGGGGOK.",
    ".KGBAGGGGGGGGGGKKKKKKSSBOK.",
    ".KBBAAKKKKKKKKKKKKKKKKSBBK.",
    "KHBBSKKKKKCCCKKKKKCCKKKBBHK",
    "KHBBSKKKKKCCCKKKKKCCKKKBBHK",
    "KHBBBKKKKKCCCKKKKKCCKKKBBHK",
    "KHBBBKKKKKKKKKKKKKKKKKKBBHK",
    "KHOBBBKKKKKKKKKKKKKKKKBBOHK",
    ".KOBBBBKKBBKKKBBKKKKKBBBOK.",
    ".KHBBBBBBBBSSSBBBBBBBBBBHK.",
    ".KHOBBBBBBBBBBBBBBBBBBBOHK.",
    "..KHOBBBBBBBBBBBBBBBBBOHK..",
    "..KHHOBBBBBBBBBBBBBBBOHHK..",
    "...KHOOBBBBBBBBBBBBBOOHK...",
    "....KHHOBBBBBBBBBBBOHHK....",
    "....KHHHOOOBBBBBOOOHHHK....",
    ".....KKHHHHOOOOOHHHHKK.....",
    ".......KHHHHHHHHHHHK.......",
    "........KKKHHHHHKKK........",
    "...........KKKKK..........."
  ] };

  const healer = { x: 30, y: 11, rows: [
    "...........KKKKK...........",
    "........KKKAEEEAKKK........",
    ".......KACCCEEECAAAK.......",
    "......KCCCEEEEEEECAAK......",
    ".....KCWWWEEEEEEECCAAK.....",
    "....KCWWWWEEEEEEECCCAAK....",
    "...KCWWWWWWWEEEWCCUUUAAK...",
    "...KCWWWWWWWEEEUUUUUUAAK...",
    "..KCCWWWUUUUUUUUUUUUUUAAK..",
    "..KCCWWWUUUUUUUUUUUUUUAAK..",
    "..KCCWWWUUUUUUUUUUUUUUUAK..",
    ".KSCCCWUUUUUUUUUUIUUUUUASK.",
    ".KSCCCCUUUUUUUUUIIIIUUUUSK.",
    ".KSCCCCUUUUUIUUIIIIIIIUUSK.",
    ".KSCCCVUUUUIUUIIIIIIIIIVVK.",
    "KHSACCUUUIIIKKIIIIIIKIIIVHK",
    "KHGACCUUIIIKWWKIIIIWWKIIVHK",
    "KHGSACUIIIIKWWKIIIIWWKIIVHK",
    "KHOSAAVVIIIKZZKIIIIKZKIVVHK",
    "KHOGSAAVIIIIKKIIIIIIKIIVOHK",
    ".KOGSSAVIIIIIIIIIIIIIIIVOK.",
    ".KHOGSSAVIIIIIIImmIIIIVOHK.",
    ".KHOOGSSVVIIIIIIIIIIIVVOHK.",
    "..KHOOGSSVVIIIIIIIIIVVOHK..",
    "..KHHOOGGSSVVVIIIVVVOOHHK..",
    "...KHOOOOOGSSVVVVVOOOOHK...",
    "....KHHOOOOOOOOOOOOOHHK....",
    "....KHHHOOOOOOOOOOOHHHK....",
    ".....KKHHHHOOOOOHHHHKK.....",
    ".......KHHHHHHHHHHHK.......",
    "........KKKHHHHHKKK........",
    "...........KKKKK..........."
  ] };

  const mage = { x: 6, y: 1, rows: [
    "........................KKKKKK............",
    ".................KKKKKKKffffffK...........",
    "................KffffffgggggfK............",
    "..............KKfggggghhhggfK.............",
    ".............KffgghhhhhhggffK.............",
    "............KffgghhhhhggfffK..............",
    "..........KKfggghhhhhggfffK...............",
    ".........KffggghhhhhggggffK...............",
    "........KffggghhhhggggggfffK..............",
    "........KfggghhhhhgggggggffK..............",
    "........KfgghhhhhggggggggfffK.............",
    "........KfghhhhhhgggggggggffK.............",
    "........KffhhhhhhgggggggggfffK............",
    "........KffghhhhhggggggggggffK............",
    ".........KfghhhhggggGGGggggffK............",
    ".........KfgghhhgggYYYGGggggffKK..........",
    ".........KfgghhhggYYEEEGGGGGGGGOK.........",
    ".........KfgghhhGHGPPPRGGHGGGGGOK.........",
    ".........KfGGGGGGHGMRRRMGHOOOOOOK.........",
    ".........KfGGGGGGHHGRRRGHHOgggffK.........",
    ".......KKffOOOOOOOHHGMGHHgggggfffKKK......",
    ".....KKffffggggggggHHHHHggggggggffffKKK...",
    "...KKffffgggggggggggHHHgggggggggggggfffKK.",
    ".KKfffgggggggiiiiiiiggggggggggggggggggfffK",
    "KfffgggiiiiiiiiiiiiigggggggggggggggggfffK.",
    ".KfffggiiiiiiigggggggggggggggggggggffffK..",
    "..KKfffggggggggggggggggggggggggggfffffK...",
    "....KffffggggggggggggfffffffffffffffKK....",
    ".....KKfffffffffffffffffffffffffffffK.....",
    "......KfHfffffffffffffHHHHHHHHHHHtmfK.....",
    "......KfHHHHHHHHHHHHHHHHHHHHttHHHHmfK.....",
    "......KfmHHHHHHtHHHHHHtttHHKKtttHHtfK.....",
    "......KfmHHHHtttKKKHHttttHKWWKtttttfK.....",
    ".......KmHHHtttKKWWKttttttKWWKtttttK......",
    ".......KfHJJtttKKWWKttttttKKKKtttttK......",
    ".......KfmJJtttKKKKKttttttKBBKtttttK......",
    "........KfJJJttKBBBKtttttttKKtttttK.......",
    "........KffJJtttKKKtttttttttttttttK.......",
    ".........KfJJPPPPtttttmmmttttttttK........",
    ".........KffJPPPPtttttmmmttttttttK........",
    "..........KffJJtttttttttttttttttK.........",
    "...........KffJJJtttttttttttttfK..........",
    "............KKffJJtttttttttttKK...........",
    "..............KKfffJJtttttfKK.............",
    "................KKKfffffKKK...............",
    "...................KKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 66;
    const k = (t + 30) % 66;
    paint(waiting);
    for (const [face, delay, x] of [[knightFace, 4, 10],[healer, 18, 44]]) {
      const age = k - delay;
      if (age >= 0 && k < 57 + Math.round(delay / 5)) {
        const jump = Math.max(0, 1 - Math.abs(age - 4) / 5);
        paint(face, 0, -Math.round(jump * 6));
        if (age < 7) shine(x, 20 - age, 3, "Y");
      }
    }
    paint(mage, 0, Math.round(Math.sin(t * Math.PI / 11)));
    return canvas;
  };
})();
return rollcall_16bit;
},
function(){
const piechart_16bit = (() => {
  // 内訳を表示　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const pie = { x: -1, y: 1, rows: [
    ".....................KKKKKKKKKK......................",
    "................KKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKdddddddcKKKKKKKKK..............",
    "............KKKKKdddddddddddddddddcKKKKKK............",
    "..........KKKKKdddddddddddcccccccdddccKKKKK..........",
    ".........KKKKdddddddddcccccccccccccccdccKKKK.........",
    ".......KKKKdddddddWWccccccccccccccccccccccKKK........",
    "......KKKKddddddWWWWcccccccccccccccccccccccKKK.......",
    ".....KKKddddddWWWWWcccccccccccccccccccccccccKKK......",
    ".....KKdddddWWWWWccccccccccccccccccccccccccccKKK.....",
    "....KKKddddnWWWcccccccccccccccccccccccccccccccKKK....",
    "...KKKddddnnnccccccccccccccccccccccccccccccccccKKK...",
    "..KKKddddnnnccccccccccccccccccccccccccccccccccccKKK..",
    "..KKcddddnnccccccccccccccccccccccccccccccccccccccKK..",
    ".KKKddddnnnccccccccccccccccccccccccccccccccccccccKKK.",
    ".KKcdddnnnccccccccccccccccccccccccccccccccccccccccKK.",
    ".KKcddnnndccccccccccccccccccccccccccccccccccccccccKK.",
    ".KKdddnnddccccccccccccccccccccccccccccccccccccccccKK.",
    "KKKddddddcccccccccccccccccccccccccccccccccccccccccKKK",
    "KKcddddddccccccccccccccccccccccccccccccccccccccccccKK",
    "KKcddddddccccccccccccccccccccccccccccccccccccccccccKK",
    "KKcddddddccccccccccccccccccccccccccccccccccccccccccKK",
    "KKccdddddccccccccccccccccccccccccccccccccccccccccccKK",
    "KKccddddddcccccccccccccccccccccccccccccccccccccccccKK",
    "KKbcddddddccccccccccccccccccccccccccccccccccccccccbKK",
    "KKbccdddddccccccccccccccccccccccccccccccccccccccccbKK",
    "KKbccddddddcccccccccccccccccccccccccccccccccccccccbKK",
    "KKacccdddddcccccccccccccccccccccccccccccccccccccccaKK",
    "KKabcccdddddcccccccccccccccccccccccccccccccccccccbaKK",
    "KKabcccddddddccccccccccccccccccccccccccccccccccccbaKK",
    "KKKbbcccddddddccccccccccccccccccccccccccccccccccbbKKK",
    ".KKabbccccdddddccccccccccccccccccccccccccccccccbbaKK.",
    ".KKabbbccccdddddccccccccccccccccccccccccccccccbbbaKK.",
    ".KKaabbbcccccddddccccccccccccccccccccccccccccbbbaaKK.",
    ".KKKaabbbccccccddddcccccccccccccccccccccccccbbbaaKKK.",
    "..KKaaabbbcccccccdddddcccccccccccccccccccccbbbaaaKK..",
    "..KKKaaabbbcccccccccccddddccccccccccccccccbbbaaaKKK..",
    "...KKKaaabbbbcccccccccccccccccccccccccccbbbbaaaKKK...",
    "....KKKaaabbbbbcccccccccccccccccccccccbbbbbaaaKKK....",
    ".....KKKaaabbbbbbbcccccccccccccccccbbbbbbbaaaKKK.....",
    "......KKKaaaabbbbbbbbbbcccccccbbbbbbbbbbaaaaKKK......",
    ".......KKKaaaaabbbbbbbbbbbbbbbbbbbbbbbaaaaaKKK.......",
    "........KKKaaaaaaabbbbbbbbbbbbbbbbbaaaaaaaKKK........",
    ".........KKKKaaaaaaaaaabbbbbbbaaaaaaaaaaKKKK.........",
    "..........KKKKKaaaaaaaaaaaaaaaaaaaaaaaKKKKK..........",
    "............KKKKKKaaaaaaaaaaaaaaaaaKKKKKK............",
    "..............KKKKKKKKKaaaaaaaKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const k = (t + 41) % 72;
    const grow = Math.max(0, Math.min(1, k / 31, (68 - k) / 14));
    const lift = Math.max(0, Math.min(1, (k - 30) / 8, (54 - k) / 8));
    paint(pie);
    const arc = grow * Math.PI * 1.34;
    const join = Math.min(arc, Math.PI * .56);
    function wedge(start, stop, bright, dx, dy) {
      if (stop <= start) return;
      for (let j = -19; j <= 19; j++) {
        for (let i = -24; i <= 24; i++) {
          const radius = (i / 24) ** 2 + (j / 19) ** 2;
          if (radius > 1) continue;
          const angle = (2 * Math.PI + Math.atan2(i / 24, -j / 19)) % (2 * Math.PI);
          if (angle < start || angle > stop) continue;
          const u = 25 + dx + i, v = 22 + dy + j;
          const edge = radius > .89 || (angle - start) * Math.sqrt(radius) < .047 || (stop - angle) * Math.sqrt(radius) < .047;
          const face = bright ? (j < -12 + i * .23 ? "Y" : "G") : (i + j < 6 ? "P" : "R");
          if (j === 19 || i * i / 576 + (j + 1) ** 2 / 361 > 1 || (angle - start) * Math.sqrt(radius) < .08 || (stop - angle) * Math.sqrt(radius) < .08) {
            for (let depth = 7; depth > 0; depth--) dot(u, v + depth, depth === 7 ? "K" : bright ? "O" : "M");
          }
          dot(u, v, edge ? "K" : face);
        }
      }
    }
    wedge(join, arc, false, 0, 0);
    wedge(0, join, true, Math.round(4 * lift), -Math.round(5 * lift));
    if (lift === 1) shine(36, 6, 2);
    return canvas;
  };
})();
return piechart_16bit;
}
]);
