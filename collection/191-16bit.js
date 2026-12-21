window.pixelBatch("191-16bit",[
function(){
const queen_16bit = (() => {
  // ティアラの女王　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    d: "#64ceff", n: "#bcf4ff", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", s: "#f39964", t: "#ffdab3"
  };

  const skirt = { x: 4, y: 29, rows: [
    "...........KKKKKKKKKKKKKKK............",
    "..........KfffffffffffffffK...........",
    ".........KfffffffffffffffffK..........",
    ".........KffffffffffffffffffK.........",
    "........KfffffggggffffffffffK.........",
    ".......KffggghhhhgiiiiiffffffK........",
    "......KffggghhhhhgiCiiifffffffK.......",
    "......KffggghhhhgiiCiiiiggfffffK......",
    ".....KffggghhhhhgiiCCiiigggggffK......",
    "....KffggghhhhhhgiCCCiiiiggggggfK.....",
    "....KffgghhhhhhggiCCCCiiiggggggffK....",
    "...KffggghhhhhhgiiCCCCiiiiggggggfK....",
    "...KfggghhhhhhhgiiCCCCCiiiggggggffK...",
    "..KffgghhhhhhhggiiCCCCCiiigggggggfK...",
    "..KfgghhhhhhhhggiCCCGGGCiiiggggggffK..",
    "..KggghhhhhhhhgiiCCCYYYCiiigggggggfK..",
    ".KfgghhhhhhhhggiiCCJYYYJiiiiggggggffK.",
    ".KGGGhhhhhhhhggiiCCCYYYCCiiigggggGGGK.",
    "KfGGGGGGGhhhgggiCCCCCJCCCiiiiGGGGGGGfK",
    "KfffGGGGGGGGGgiiCCCCCCCCCGGGGGGGGGfffK",
    "KCCfffffGGGGGGGGGCCCCGGGGGGGGGffffffK.",
    ".KCCCfffffffGGGGGGGGGGGGGGffffffffCK..",
    "..KCCCCCCfffffffGGGGGGfffffffCCCCCK...",
    "...KKKCCCCCCCCCfffffffCCCCCCCCCDDK....",
    "......KKKKKKKCCCCCCCCCCCKKKKKKKKK.....",
    ".............KKKKKKKKKKK.............."
  ] };

  const bodice = { x: 9, y: 23, rows: [
    "........KKKKKKKKKKKKKK......",
    "......KKHHHHHHHHHHHHHHK.....",
    ".....KHHHgHHHHHHHHHHgHHK....",
    "....KHHggggHHHHHHHggggHHK...",
    "..KKHHgggggggHHHHggggggHHK..",
    ".KHHggggghhgggHggggggggHHHK.",
    "KHHggghhhYhhgggggghYggggHHHK",
    ".KHHgghhhhYYhhgghYYggggggHK.",
    "..KHHgghhhhhYdddYhhgggggHK..",
    "...KHHghhhhhnnnddhhhgggHK...",
    "....KHghhhhannnddahhgggHK...",
    ".....KHghhhannnddahhggHK....",
    "......KHGGGaadddaaGGgHK.....",
    ".......KGGGGaaaaaGGGHK......",
    "........KKKKKaaaKKKKK.......",
    ".............KKK............"
  ] };

  const rArm = { x: 28, y: 24, rows: [
    ".....KKK.........",
    "..KKKgggKK.......",
    ".KiiiiiiigK......",
    ".KihhhhhiggK.....",
    "KiihhhhhiigK.....",
    "KiihhhhhiigfK....",
    "KiiiiiiiiigfK....",
    "KfiiiiiiiggfK....",
    ".KiiWWSSigfK.....",
    ".KffWWWSSffK.....",
    "..KfSWWSSfK......",
    "...KSWWWSSK......",
    "....KSWWWSSK.....",
    "....KSSWWWSSKK...",
    ".....KSSWAAAAAK..",
    "......KSAWWWAAAK.",
    "......KBWWWWWAABK",
    "......KBAWWWAAABK",
    "......KBBAAAAABBK",
    ".......KBBBBBBBK.",
    "........KKBBBKK..",
    "..........KKK...."
  ] };

  const lArm = { x: 1, y: 24, rows: [
    "..........KKK.....",
    ".......KKKgggKK...",
    "......KhhhhhhhgK..",
    "......KhiiiiihggK.",
    ".....KhhiiiiihhgK.",
    ".....KhhiiiiihhgfK",
    ".....KhhhhhhhhhgfK",
    ".....KfhhhhhhhggfK",
    "......KhhhWWSSgfK.",
    "......KffWWWSSffK.",
    ".......KWWWSSSfK..",
    "......KWWWSSSSK...",
    "......KWWSSSSK....",
    "...KKKWWWSSSK.....",
    "..KAAAAASSSK......",
    ".KAWWWAAASSK......",
    "KBWWWWWAABK.......",
    "KBAWWWAAABK.......",
    "KBBAAAAABBK.......",
    ".KBBBBBBBK........",
    "..KKBBBKK.........",
    "....KKK..........."
  ] };

  const head = { x: 2, y: -2, rows: [
    "....................K..................",
    "...................KOK.................",
    "..................KOOOK................",
    ".......K.........KOOGOOK.........K.....",
    "......KOKK.....KKOObbbOOK......KKOK....",
    "......KOOWKKKKKOOOdddddOOKK...KWOOK....",
    "......KOWWWOOOTTOdWWndddOOOKKKWWWOK....",
    "......KOGWGOOOOOOnWWnnddOOOOOOGWGK.....",
    "......KOGGGGGOOOadnnndddaOOOOGGGOK.....",
    "......KTOGGGGGGOadddddddaGOGGGGGOK.....",
    ".....KTTOGYYYGGGadddddddaGGGYYYGOK.....",
    "....KTTOOGYYYYYYGadddddaGGYYYYYOOOK....",
    "...KTTOOOGGGYYYYYaabbbaaYYYYYGGOOOOK...",
    "..KTTOOGOOOOOOOYYYaaaaaYYYYOOOOOOOOK...",
    "..KTTOOGGYYOOOOOOOYaaaYYOOOOOGGGOOOOK..",
    "..KTTOOGYYGGGGGGGOOOOOOttttOOOGGGGOOK..",
    ".KJTTOGGGGGGOGGGOOOOOOttttttOOOGGGGOJK.",
    ".KJTGOGGGGGGOOOOOOOOOttttttttOOOOGGOJK.",
    ".KJGOGGGGGGOOOOOOOOtttttttttttOOOOOOOK.",
    ".KGYOGGGGGOOOttttttttttttttttttttOOOOK.",
    ".KGYOOGGGGOOtttttttttttttttttttttttOJK.",
    ".KGYOOOOGOOOtttttttttttttttttttttttOOK.",
    "KGGYYOOOOYYYtttttttttttttttttttttYYYOK.",
    "KGGYYYOOYYYYYttttttttttttttttttttYYYOHK",
    "KGGGYYYYYYYYYtttttttttttttttttttJYYYJHK",
    "KHGGGGGJYYYYYPPPPPtttttttttttPPPPYYYJHK",
    "KHGGGGGJYYYYYPPPPPtttttttttttPPPPYYYJHK",
    "KHGGGGGJYYYYYJtttttttttttttttttssJJJOHK",
    ".KHGGGGGJYYYJssttttttHHHHHttttssGOJOHK.",
    ".KHOGGGGJJJJJsssstttttttttttsssGOOOHHK.",
    ".KHHOOGGGJJJOHsssssstttttssssOOOOOHHK..",
    "..KHHOOOOOOOHHKsssssssssssssOOOOOHHK...",
    "...KHHHOOOHHHK.KKKKsssssKKKHHHHHHHK....",
    "....KHHHHHHHK......KKKKK...KKHHHKK.....",
    ".....KKHHHKK.................KKK.......",
    ".......KKK............................."
  ] };

  const eyes = { x: 16, y: 17, rows: [
    "KKKKKK.......KKKKKK",
    "KKKKKKK......KKKKKK",
    "..KKWWK.......KWWK.",
    "..KKKKK.......KKKK.",
    "..KBBBK.......KBBK.",
    "...KKK.........KK.."
  ] };

  const closed = { x: 16, y: 19, rows: [
    "DD...............DD",
    "DDDDDDD......DDDDDD",
    ".DDDDDD......DDDDD."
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
    const t = frame % 60;
    const bow = Math.min(1, Math.max(0, Math.min(t - 7, 51 - t) / 14));
    const reach = Math.min(1, Math.max(0, Math.min(t - 4, 54 - t) / 12));
    skirt.rows.forEach((row, j) => {
      const swell = Math.round(5 * reach * j / skirt.rows.length);
      const width = row.length + 2 * swell;
      for (let x = 0; x < width; x++) {
        const color = row[Math.floor(x * row.length / width)];
        dot(skirt.x + x - swell, skirt.y + j, color);
      }
    });
    paint(bodice, 0, Math.round(bow));
    tilt(lArm, 12, 30, reach * 0.35);
    tilt(rArm, 34, 30, -reach * 0.35);
    const dx = Math.round(2 * bow);
    const dy = Math.round(3 * bow);
    tilt(head, 22, 27, 0.13 * bow, dx, dy);
    tilt(bow > 0.4 ? closed : eyes, 22, 27, 0.13 * bow, dx, dy);
    if (t > 50 && t < 58) shine(21, 6, 4 - Math.abs(t - 54));
    return canvas;
  };
})();
return queen_16bit;
},
function(){
const armadillo_16bit = (() => {
  // 丸まるアルマジロ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", m: "#981859", p: "#ff90b5"
  };

  const tail = { x: -4, y: 24, rows: [
    "...............KKKK.....",
    "..............KHHHHKKKK.",
    ".............KHTTTTTHHHK",
    "............KHTTTTTHHHK.",
    "...........KHTTJTTHHHHK.",
    ".KK........KTTTTJTHHHK..",
    "KHHKKKK...KTJTTTJHHHK...",
    ".KHHHHHKKKTTJTTTHJHK....",
    "..KTTTTTTTTTTJTHHJHK....",
    "..KHHTTTTTTTTJHHHHK.....",
    "...KHHHHTTTHHJHHHK......",
    "....KKHHHHHHHHHKK.......",
    "......KKKHHHKKK.........",
    ".........KKK............"
  ] };

  const feet = { x: 11, y: 28, rows: [
    ".....KKKKK............KKKKK.....",
    "...KKJJJJJKK........KKJJJJJKK...",
    "..KTTTTTTTJJK......KTTTTTTTJJK..",
    ".KTTTTTTTTTJJK....KTTTTTTTTTJJK.",
    "KTTTTTTTTTTTJK...KTTTTTTTTTTTJK.",
    "KTTTTTTTTTTTJHK..KTTTTTTTTTTTJHK",
    "KTTTTTTTTTTTJHK..KTTTTTTTTTTTJHK",
    "KHTTTTTTTTTJJHK..KHTTTTTTTTTJJHK",
    ".KHTTTTTIIJIIK....KHTTTTTIIJIIK.",
    ".KHHHJJJIIHIIK....KHHHJJJIIHIIK.",
    "..KHHHHHIIIIIIK....KHHHHHIIIIIIK",
    "...KKKHHHIIKIIK.....KKKHHHIIKIIK",
    "......KKKIIKIIK........KKKIIKIIK",
    ".........KK.KK............KK.KK."
  ] };

  const back = { x: 5, y: 4, rows: [
    "..................KKKKKKKK...............",
    "...............KKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKHHHHHHKKKKKKK.........",
    ".........KKKKKKKHJJJJHHHHHHHHHKKK........",
    "........KKKKHHHJJJHHTTTHHJJHHHHKKK.......",
    ".......KKKHHHJTTTTHHTTTHHTTJJHHHKKKK.....",
    ".....KKKKHHJTHHTIHHHTTHHHTJJJHHHHKKKK....",
    "....KKKKHHTTHHHTIHHTTTHHTJJJHHHJHHHKKK...",
    "....KKOHHTIIHHTIHHHTTHHHJJJJHHJJJJHHKKK..",
    "...KKKHJIIIIHHTTHHTTTHHJJJJJHHJJJJJHHKKK.",
    "..KKKHTIIIIHHTTHHHTTHHHJJJJHHHJTTJJJHHKK.",
    "..KKHTTIITHHHTTHHTTJHHJJOOJHHJJTTJJJHHKK.",
    ".KKKJTTTTTHHTTHHHJJJHHJJOOJHHJJTTTJJJHKK.",
    ".KKOTTTTTHHHJJHHJJJJHHJJOOJHHJJJTTJJJHKK.",
    ".KKOTTTTTHHJJJHHJJJJHHJJOOJHHJJJTTJJJHKKK",
    ".KKJTTTTHHHJJJHHJJJJHHJJOOOHHJJJTTTJJHHKK",
    "KKKTTTTTHHJJJJHHJJJJHHHJJOOHHJJJJTTJJJHKK",
    "KKHTTTTTHHJJJJHHJJJJJHHJJOOHHHJJJTTJJJHKK",
    "KKHJJTTTHHJJJJHHJJJJJHHJJOOJHHJJJJJJJJHKK",
    "KKJJJJJJHHJJJJHHJJJJJHHJJOOJHHJJJJJJHHHKK",
    "KKJJJJJJHHJJJJHHJJJJJHHJJJJJHHJJJJHHHHHKK",
    "KKHHJJJJHHJJJJHHHHHHJHHJJJJJHHJJHHHHHHHKK",
    "KKHHHHJJHHJJJJHHHHHHHHHHHHJJHHHHHHHHJJKKK",
    "KKHHHHHHHHJJHHHHHHHHHHHHHHHHHHHHHHJJJHKK.",
    "KKKHJHHHHHHHHHHHHHHIIIIHHHHHHHHHTJJJJHKK.",
    ".KKKHJJTTTHHHHHIIIIIIIIIIIIHHHTTTTJJHKKK.",
    "..KKHJJTTTTTIIIIIIIIIIIIIIIIITTTTTJJHKK..",
    "..KKKHJTTTTIIIIIIIIIIIIIIIIIIITTTTJHKKK..",
    "...KKHHJTTTTIIIIIIIIIIIIIIIIITTTTJHHKK...",
    "...KKKHHJTTTIIIIIIIIIIIIIIIIITTTJHHKKK...",
    "....KKKHHJTTTTIIIIIIIIIIIIITTTTJHHKKK....",
    ".....KKKHHHJJTTTTTIIIIITTTTTJJHHHKKK.....",
    "......KKKKHHHJJJJTTTTTTTJJJJHHHKKKK......",
    ".......KKKKHHHHHHJJJJJJJHHHHHHKKKK.......",
    ".........KKKKKHHHHHHHHHHHHHKKKKK.........",
    "..........KKKKKKKKHHHHHKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKK.............",
    ".................KKKKKKK................."
  ] };

  const snout = { x: 31, y: 5, rows: [
    "......K......................",
    "....KKHKK....................",
    "...KHHTHHK...................",
    "...KHTPTHK...................",
    "..KHTPPPTHK..................",
    "..KHTPPPTHK..................",
    "..KHPPPPPHK..................",
    ".KHTPPPPPTHK.................",
    ".KHTPPPPPTHKKK...............",
    ".KHTPPPPPTHJJJKKK............",
    ".KHTPPPPPTHOOOOJJK...........",
    ".KHTTPPPTTHOOOOOJJK..........",
    "..KHTPPPTHTTOOOOOJJK.........",
    "..KHTTPTTHTTTOOOOOJJK........",
    ".KOHTTTTTHTTTOOOOOOJK........",
    ".KOTHTTTHTTJJTOOOOOJJK.......",
    ".KOOHHTHHTTJTJJJOOOJJK.......",
    "KHOOTTHTTTTJTTKKKJJJJHK......",
    "KHOOOTTTTTTJTKKWWKJJJHK......",
    "KHOOOOOOOOOJTKKWWKJJJJKKKK...",
    "KHOOOOOOOOOJTKKKKKTTJJJpppK..",
    "KHJOOOOOOOOJTKBBBKTTTTpppppK.",
    ".KHJOOOOOOJJTTKKKTTTTmpppHpmK",
    ".KHJJOOOOOJJTTTTTTTTTmppHHHmK",
    "..KHJJOOOOJIITTTTTTTTmmppHmmK",
    "..KHHJJJJJJIIIIIITTTTTmmmmmK.",
    "...KHHJJJJJJIIIIIIIIIIImmmK..",
    "....KHHHHJJJIIIIIIIIIJJJKK...",
    ".....KKHHHHHJJIIIIJJJJKK.....",
    ".......KKHHHHHKKJJJJKK.......",
    ".........KKKKK..KKKK........."
  ] };

  const curled = { x: 5, y: 2, rows: [
    "................KKKKKKKKK................",
    ".............KKKKKKKKKKKKKKK.............",
    "...........KKKKKKJJJJJJJKKKKKK...........",
    ".........KKKKKJJTTTTTJHHJJJKKKKK.........",
    "........KKKKTTTHHTTTTTHHTJJJJKKKK........",
    "......KKKKTTTTTHHTIIIIHHTTTJJHHKKK.......",
    ".....KKKKTTTTTTHHHIIIIHHTTTTJHHJKKK......",
    "....KKKTTTTTIITTHHTTTTHHTTTTHHHJJKKK.....",
    "....KKTTHHIIIITTHHTTTTHHTTTTHHTJJJKKK....",
    "...KKKTTHHIIITTTHHTJJJHHTTTHHHTJJJJKKK...",
    "..KKKTTTTHHHTTTTHHHJJJHHJJJHHTTTJJJJKKK..",
    "..KKTTTTTTHHHTJJJHHJJJHHJJHHHTTTTJJHHKK..",
    "..KKTTTTTTTHHJJJJHHJJJHHJJHHJJTTTHHHHKK..",
    ".KKKTTTTTTTHHHJJJJJJHHHHHJHHJJJTHHHHJKKK.",
    ".KKTTTTTTTTJHHHJJHHHHHHHHHHHJJHHHHJJJHKK.",
    ".KKTTTTTTTJJJHHJHHHHHHHHHHHHHHHHHTJJJJKK.",
    ".KKTTTTTTTHHHHHHHHHOOOOOHHHHHHHJJTJJJJKK.",
    "KKKTTTTTHHJJJJJJJHHOOOOOOOHHHHHHJJJJJJKKK",
    "KKHTTTHHHJJJJJJJJHTTTOOOOOOOHHHHJJJJHHHKK",
    "KKHTHHHJJJJJJJJJHHTTTTTTOOOOOHHHHHHHHHHKK",
    "KKHTHHJJJJJJJJJJHHTTTTTTTOOOOOHHHHHHHJHKK",
    "KKHJTHJJJJJJJJJJHTTTTTTTTTOOOOHHHHJJJJHKK",
    "KKHJTHJJJJJJJJJHHTTTTTTTTTOOOOHHHHJJJJHKK",
    "KKKJTHJJJJJJJJJHHTTTTTTTTTTOOOOHHHJJJJKKK",
    ".KKHJTJJJJJJJJJHHHTTTTTTTTTOOOOHHHHJJHKKK",
    ".KKHJJJJJJJJJHHHHHTTTTTTTTTOOOOHHHHHHHHKK",
    ".KKHJJJJJJJHHHHHJHHTTTTTTTOOOOHHHJHHHHHKK",
    ".KKKHJJJJHHHHHJJJHHHTTTTTTHHOOHHHJJJHKKKK",
    "..KKHJJHJHHHJJJJJJHHHHHTTHHHHHHHJJJJHKKK.",
    "..KKKHJJHHJJJJJJJHHHHHHHHHHHHHHHJJJHKKK..",
    "...KKHHJJJHJJJJHHHHJJJHHHHHHHHHJJJHHKK...",
    "...KKKHHJJJHHJHHHHJJJJJJHHHHHHJJJHHKKK...",
    "....KKKHHJJJJHHHHJJJJJHHHHHHHJJJHHKKK....",
    ".....KKKHHJJJJHHHHHHHHHHHHHJJJJHHKKK.....",
    "......KKKHHHJJJJHHHHHHHHHHJJJHHHKKK......",
    ".......KKKHHHHJJJJJJJJJJJJJHHHHKKK.......",
    "........KKKKHHHHHJJJJJJJHHHHHKKKK........",
    ".........KKKKKHHHHHHHHHHHHHKKKKK.........",
    "...........KKKKKKKHHHHHKKKKKKK...........",
    ".............KKKKKKKKKKKKKKK.............",
    ".................KKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const t = frame % 56;
    const roll = Math.min(1, Math.max(0, Math.min(t - 11, 48 - t) / 10));
    const tuck = Math.round(roll * 19);
    if (roll >= 0.9) {
      paint(curled);
    } else {
      paint(tail, Math.round(roll * 15), -Math.round(4 * roll));
      paint(feet, 0, -Math.round(roll * 10));
      if (roll > 0.25) tilt(snout, 37, 25, 0.63 * roll, -tuck, 0);
      paint(back);
      if (roll <= 0.25) tilt(snout, 37, 25, 0.63 * roll, -tuck, 0);
    }
    return canvas;
  };
})();
return armadillo_16bit;
},
function(){
const stingraykite_16bit = (() => {
  // 風に乗る凧　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const tail = { x: 3, y: 31, rows: [
    "....................KK..",
    "...................KGHK.",
    "..................KGHHK.",
    "..................KGHK..",
    "..........KK.....KGHHK..",
    ".........KMMKKKK.KGHKKK.",
    ".........KMRRMMMKGHHMMMK",
    ".........KMRRRRRMMMMRRMK",
    ".....K...KMMRRRRRRRRRRMK",
    "....KJK...KMRRRRRRRRRRMK",
    "...KJGJK..KMRRRMHRRRRMK.",
    "...KJGGJKKKMMMHHHKKRRMK.",
    "..KJGGGGKGGMHHHKK..KKMK.",
    ".KJJGGGGJHHHKKK......K..",
    "..KKJJGGGJKK............",
    "..KGHHJGGGJKK...........",
    "..KGHKKJGGGJJK..........",
    ".KGHHKKJGGGGJJK.........",
    ".KGHK.KJGGJJJK..........",
    "KGHHK.KJJJJKK...........",
    "KHHK..KJJKK.............",
    ".KK....KK..............."
  ] };

  const kite = { x: 1, y: -2, rows: [
    ".....................KKK.....................",
    "...................KKKKKKK...................",
    ".................KKKKKMKKKKK.................",
    "................KKKKMMIHMKKKK................",
    "..............KKKKMMGGIHRMMKKKK..............",
    "............KKKKKMGGGYIHPRRMKKKKK............",
    "...........KKKKMMGGYYYIHPPPRMMKKKK...........",
    ".........KKKKMMGGGYYYYIHPPPPRRMMKKKK.........",
    ".......KKKKKMMGGYYYYYYIHPPPPPPRMMKKKKK.......",
    "......KKKKMMGGYYYYYYYYIHPPPPPPPRRMMKKKK......",
    "....KKKKMMGGGYYYYYYYYYIHPPPPPPPPPRRMMKKKK....",
    "..KKKKKMMGGYYYYYYYYYYGGGPPPPPPPPPPRRMMKKKKK..",
    ".KKKKMMGGGYYYYYYYYYYIIIGGPPPPPPPPPPPRRMMKKKK.",
    "KKKMMGGGGGGGGGGGGGGHIIIGGHRRRRPPPPPPPRRRMMKKK",
    "KKMMHHIIIIIIIIIIIIIHIIIGGHIIIIIIIIIIIIIHHMMKK",
    "KKKMHHHHHHHHHHHHHHHHHGGGHHHHHHHHHHHHHHHHHMKKK",
    ".KKKMMEEEEEEERRRRRRRHHHHHYYYYYYYYYYYGGGMMKKK.",
    "..KKKMMEEEEEEEEEEERRRHHHYYYYYYYYYYYGGGMMKKK..",
    "...KKKMMEEEEEEEEEEEEERIHYYYYYYYYYYGGGMMKKK...",
    "....KKKMMEEEEEEEEEEEERIHYYYYYYYYYGGGGMKKK....",
    ".....KKMMREEEEEEEEEEERIHYYYYYYYYGGGGMMKK.....",
    ".....KKKMMREEEEEEEEEERIHYYYYYYYGGGGMMKKK.....",
    "......KKKMMREEEEEEEEERIHYYYYYGGGGGMMKKK......",
    ".......KKKMMREEEEEEEERIHYYYYGGGGGMMKKK.......",
    "........KKKMMEEEEEEEERIHYYYGGGGGMMKKK........",
    ".........KKKMMEEEEEEEEIHYYGGGGGMMKKK.........",
    "..........KKKMMEEEEEEEIHYGGGGGMMKKK..........",
    "...........KKKMMEEEEEEIHGGGGGMMKKK...........",
    "............KKKMMEEEEEIHGGGGMMKKK............",
    ".............KKKMMEEEEIHGGGGMKKK.............",
    "..............KKKMREEEIHGGGMKKK..............",
    "...............KKMMREEIHGGMMKK...............",
    "...............KKKMMREIHGMMKKK...............",
    "................KKKMMRHHMMKKK................",
    ".................KKKMMHHMKKK.................",
    "..................KKKMMMKKK..................",
    "...................KKKMKKK...................",
    "....................KKKKK....................",
    ".....................KKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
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
    const wind = Math.sin(t * Math.PI / 24);
    const x = Math.round(4 * wind);
    const y = -Math.round(3 * wind);
    bend(tail, (j) => x * (1 - j / 25) + 4 * Math.sin(t * Math.PI / 12 - j / 4) * j / 21, y);
    tilt(kite, 23, 33, 0.085 * wind, x, y);
    return canvas;
  };
})();
return stingraykite_16bit;
},
function(){
const matches_16bit = (() => {
  // マッチ箱　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", o: "#ff6b22"
  };

  const tray = { x: 2, y: 21, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK.",
    "KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHHMHJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHMMMJTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIMMMMMTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIIMMMJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHHMHJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHMMMJTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIMMMMMTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIIMMMJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHHMHJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHMMMJTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIMMMMMTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIIMMMJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHHMHJTTHKK",
    "KKHTTJJHHHHHHHHHHHHHHHHHHHHHMMMJTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIMMMMMTTHKK",
    "KKHTTJIIIIIIIIIIIIIIIIIIIIIIMMMJTTHKK",
    "KKHHTTTTTTTTTTTTTTTTTTTTTTTTTMTTTHHKK",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const cover = { x: -2, y: 19, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEKKK.",
    "KKKEPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEKKK",
    "KKMRIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIEMKK",
    "KKMRRRRRRRRRRRRRRRRFFFRRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRRFFFFFRRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRRFFWWWFFRRRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRFFWWWWWWWFFRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRFFWWWWWWWWWFFRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRFFFWWWYYYWWWFFFRRRRRRRRRREMKK",
    "KKMRRRRRRRRRFFFWWWYYYYYWWWFFFRRRRRRRRREMKK",
    "KKMRRRRRRRRRFFFWWJYYYYYJWWFFFRRRRRRRRREMKK",
    "KKMRRRRRRRRRFFFWWJYYYYYJWWFFFRRRRRRRRREMKK",
    "KKMRRRRRRRRRRFFFWJJYYYJJWFFFRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRFFFWWJJJJJWWFFFRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRFFFFWWJJJWWFFFFRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRFFFFFFWWWFFFFFFRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRFFFFFFFFFFFFFRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRFFFFFRFFFFFRRRRRRRRRRRREMKK",
    "KKMRRRRRRRRRRRRRFFFRRRFFFRRRRRRRRRRRRREMKK",
    "KKMRIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIEMKK",
    "KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMKK",
    "KKMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMKK",
    "KKMHJJJJHHHJJJJHHHJJJJHHHJJJJHHHJJJJJHHMKK",
    "KKMHJJJJHHHJJJJHHHJJJJHHHJJJJHHHJJJJJHHMKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const match = { x: 41, y: 9, rows: [
    "...KKK...",
    "..KRRRK..",
    ".KPPPRRK.",
    ".KPPPRRK.",
    "KMPPPRRMK",
    "KMRRRRRMK",
    "KMRRRRRMK",
    ".KMRRRMK.",
    ".KMMMMMK.",
    "..KMMMK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "..KIIOK..",
    "...KKK..."
  ] };

  const flame = { x: 38, y: -1, rows: [
    "..........K....",
    ".........KMK...",
    "........KMMK...",
    ".......KMMMK...",
    ".......KMMMK...",
    "......KMoMK....",
    ".....KMMoMK....",
    "....KMMoooK....",
    ".K..KMMoooMK...",
    "KMKKKMMoGoMMK..",
    "KMMMMMooGGoMMK.",
    "KMMMMMoGGGooMMK",
    "KMooMooGGGGooMK",
    "KMooGoGYGGGooMK",
    "KMMoGGGYYGGGMK.",
    ".KMoGGYYYGGoMK.",
    "..KMGGYYYYGMMK.",
    "..KMGYYYYYoMK..",
    "...KMMMMMMMK...",
    "....KKMMMKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const age = (t + 27) % 60;
    const offset = Math.round(Math.min(17, Math.max(0, Math.min(age - 1, 57 - age) * 2)));
    const lift = Math.min(1, Math.max(0, Math.min(age - 10, 49 - age) / 9));
    paint(tray, offset);
    tilt(match, 45, 36, -1.57 * (1 - lift), offset - 17, 0);
    paint(cover);
    if (age >= 21 && age < 43) {
      bend(flame, (j) => (1 - j / 20) * Math.sin(age * Math.PI / 3) * 2, age % 3 ? 0 : -1);
      disk(45, 16, 1, "H");
    }
    return canvas;
  };
})();
return matches_16bit;
},
function(){
const macaron_16bit = (() => {
  // 三色マカロン　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", J: "#aa5128", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const mint = { x: 0, y: 5, rows: [
    "...............KKKKKKKKKKK...............",
    ".........KKKKKKZZZZZZZZZZZKKKKKK.........",
    "...KKKKKKZZZZZZZZZZZZZZZZZZZZZZZKKKKKK...",
    "..KFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIK..",
    ".KFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIK.",
    "KIFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIK",
    "KIFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIK",
    "KQIFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIIQK",
    ".KQIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIQK.",
    ".KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK.",
    "..KKQQQQXXXXXXXXXXXXXXXXXXXXXZZZQQQQQKK..",
    "....KKQQQQQQQQXXXXXXXXXZZZQQQQQQQQQKK....",
    "......KKKQQQQQQQQQQQQQQQQQQQQQQQKKK......",
    ".........KKKKKKQQQQQQQQQQQKKKKKK.........",
    "...............KKKKKKKKKKK..............."
  ] };

  const mintTop = { x: -1, y: -1, rows: [
    "................KKKKKKKKKK.................",
    "..........KKKKKKXXXXXXXXXZKKKKKK...........",
    ".......KKKXXXzzzzzzzXXXXXXXXXXXZKKK........",
    ".....KKXzzzzzzzzzzzzzzzzzXXXXXXXXXZKKK.....",
    "....KXXzzzzzWWWWWWzzzzzzzzXXXXXXXXXXZZK....",
    "...KXXzzzzzzWWWWWWzzzzzzzzzXXXXXXXXXXZZK...",
    "..KXXXXzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXXZZK..",
    ".KZXXXXXzzzzzzzzzzzzzzzzzXXXXXXXXXXXXXZZZK.",
    "KQZZZXXXXXXXXzZZZXXXXXXXXXZZZXXXXXXXXXZZZQK",
    "KQZzZXzXZZZXXXZzZXzXZZZXXXZzZXzXZZZXXXZzZQK",
    ".KQQQQQQZzZXzXQQQQQQZzZXzXQQQQQQZzZXzXQQQK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const lemon = { x: 0, y: 5, rows: [
    "...............KKKKKKKKKKK...............",
    ".........KKKKKKTTTTTTTTTTTKKKKKK.........",
    "...KKKKKKTTTTTTTTTTTTTTTTTTTTTTTKKKKKK...",
    "..KFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIK..",
    ".KFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIK.",
    "KIFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIK",
    "KIFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIK",
    "KJIFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIIJK",
    ".KJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJK.",
    ".KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJK.",
    "..KKJJJJGGGGGGGGGGGGGGGGGGGGGTTTJJJJJKK..",
    "....KKJJJJJJJJGGGGGGGGGTTTJJJJJJJJJKK....",
    "......KKKJJJJJJJJJJJJJJJJJJJJJJJKKK......",
    ".........KKKKKKJJJJJJJJJJJKKKKKK.........",
    "...............KKKKKKKKKKK..............."
  ] };

  const lemonTop = { x: -1, y: -1, rows: [
    "................KKKKKKKKKK.................",
    "..........KKKKKKGGGGGGGGGTKKKKKK...........",
    ".......KKKGGGYYYYYYYGGGGGGGGGGGTKKK........",
    ".....KKGYYYYYYYYYYYYYYYYYGGGGGGGGGTKKK.....",
    "....KGGYYYYYWWWWWWYYYYYYYYGGGGGGGGGGTTK....",
    "...KGGYYYYYYWWWWWWYYYYYYYYYGGGGGGGGGGTTK...",
    "..KGGGGYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGTTK..",
    ".KTGGGGGYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGTTTK.",
    "KJTTTGGGGGGGGYTTTGGGGGGGGGTTTGGGGGGGGGTTTJK",
    "KJTYTGYGTTTGGGTYTGYGTTTGGGTYTGYGTTTGGGTYTJK",
    ".KJJJJJJTYTGYGJJJJJJTYTGYGJJJJJJTYTGYGJJJK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const berry = { x: 0, y: 5, rows: [
    "...............KKKKKKKKKKK...............",
    ".........KKKKKKrrrrrrrrrrrKKKKKK.........",
    "...KKKKKKrrrrrrrrrrrrrrrrrrrrrrrKKKKKK...",
    "..KFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIK..",
    ".KFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIK.",
    "KIFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIK",
    "KIFFWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIK",
    "KmIFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFFIImK",
    ".KmIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIImK.",
    ".KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK.",
    "..KKmmmmppppppppppppppppppppprrrmmmmmKK..",
    "....KKmmmmmmmmppppppppprrrmmmmmmmmmKK....",
    "......KKKmmmmmmmmmmmmmmmmmmmmmmmKKK......",
    ".........KKKKKKmmmmmmmmmmmKKKKKK.........",
    "...............KKKKKKKKKKK..............."
  ] };

  const berryTop = { x: -1, y: -1, rows: [
    "................KKKKKKKKKK.................",
    "..........KKKKKKppppppppprKKKKKK...........",
    ".......KKKpppuuuuuuuppppppppppprKKK........",
    ".....KKpuuuuuuuuuuuuuuuuuppppppppprKKK.....",
    "....KppuuuuuWWWWWWuuuuuuuupppppppppprrK....",
    "...KppuuuuuuWWWWWWuuuuuuuuupppppppppprrK...",
    "..KppppuuuuuuuuuuuuuuuuuuupppppppppppprrK..",
    ".KrpppppuuuuuuuuuuuuuuuuuppppppppppppprrrK.",
    "KmrrrppppppppurrrppppppppprrrppppppppprrrmK",
    "KmrurpuprrrppprurpuprrrppprurpuprrrppprurmK",
    ".KmmmmmmrurpupmmmmmmrurpupmmmmmmrurpupmmmK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const air = Math.max(0, 1 - ((t - 11) / 8) ** 2);
    const press = [1, 2, 2, 1][t - 19] || 0;
    paint(mint, 1, 34);
    paint(mintTop, 1, 34);
    paint(lemon, -1, 17);
    paint(lemonTop, -1, 17 + Math.min(1, press));
    const y = -Math.round(8 * air) + Math.min(1, press);
    paint(berry, 0, y);
    paint(berryTop, 0, y + press);
    return canvas;
  };
})();
return macaron_16bit;
},
function(){
const cablecar_16bit = (() => {
  // 山のロープウェイ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", F: "#fff2ce",
    Q: "#0b5263", Z: "#10959a", X: "#3bd7bf", n: "#bcf4ff"
  };

  const rope = { x: 0, y: 0, rows: [
    ".....................................................SSDD",
    ".................................................SSSSDDDD",
    ".............................................SSSSDDDDDDDD",
    ".........................................SSSSDDDDDDDDDD..",
    ".....................................SSSSDDDDDDDDDD......",
    ".................................SSSSDDDDDDDDDD..........",
    ".............................SSSSDDDDDDDDDD..............",
    "..........................SSSDDDDDDDDDD..................",
    "......................SSSSDDDDDDDDD......................",
    "..................SSSSDDDDDDDDD..........................",
    "..............SSSSDDDDDDDDDD.............................",
    "..........SSSSDDDDDDDDDD.................................",
    "......SSSSDDDDDDDDDD.....................................",
    "..SSSSDDDDDDDDDD.........................................",
    "SSDDDDDDDDDD.............................................",
    "DDDDDDDD.................................................",
    "DDDD....................................................."
  ] };

  const hook = { x: 18, y: 2, rows: [
    "............KKK...",
    "...........KSSSK..",
    "..........KSSSSSK.",
    "...KKK.KKKKSSSSSKK",
    "..KSSSKSSSKSSSSSKK",
    ".KSSSSSSSSKKSSSKKK",
    "KKSSSSSKSDDKKKKKK.",
    "KKSSSSSKSDDDKKKK..",
    "KKKSSSKKSDDDKKK...",
    ".KKKKKKKDSDDDK....",
    "..KKKKKKDSDDDK....",
    "...KKK.KDSDDDK....",
    "........KSDDDK....",
    "........KSDDDK....",
    "........KSDDDK....",
    "........KDSDDDK...",
    "........KDSDDDK...",
    "........KDSDDDK...",
    ".........KDDDDK...",
    ".........KDDDDK...",
    ".........KDDDDK...",
    "..........KKKK...."
  ] };

  const cab = { x: 7, y: 14, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKBBBBBBBBBBBBBBBBBBBBKKK........",
    "........KKKBSSSSSSSSSSSSSSSSSSSBBKKK.......",
    "........KKDSSSSSSSSSSSSSSSSSSSSSBDKK.......",
    ".......KKKDBSSSSSSSSSSSSSSSSSSSBBDKK.......",
    "......KKKRRRRRRRRRRRRRRRRRRRRRRREEKKK......",
    ".....KKKPPPPPPPPPPPPPPPPPPPPPPPPPPEKKK.....",
    "....KKKRPPPPPPPPPPPPPPPPPPPPPPPPPPEEKKK....",
    "...KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKKK...",
    "..KKKRRRBBBBBMMMBBBBBBBBBBBMMMBBBBBREEKKK..",
    ".KKKRRRBQZZZnMRMnnZZZZZZnnnMRMZZZZQBREEKKK.",
    "KKKERRBQXXXnnMRMnXXXXXXnnnnMRMXXXXZQBEEEKKK",
    "KKMERKQZXXXnnMRMXXXXXXnnnnXMRMXXXXZZQKEEMKK",
    "KKMERKQZXXnnnMRMXXXXXnnnnXXMRMXXXZZZQKEEMKK",
    "KKMERKQZXXnnnMRMXXXXnnnnXXXMRMXXXZZZQKEEMKK",
    "KKMERKQXXnnnnMRMXXXnnnnXXXXMRMXXZZZZQKEEMKK",
    "KKMERKQXXnnnnMRMXXnnnnXXXXXMRMXXZZZZQKEEMKK",
    "KKMERKQXnnnnXMRMXnnnnXXXXXZMRMZZZZZZQKEEMKK",
    "KKMERKQXnnnXXMRMnnnnZZZZZZZMRMZZZZZQQKEEMKK",
    "KKMERKQnnnZZZMRMZZZZZZZZZZZMRMZZZZQQQKEEMKK",
    "KKMERKBQQQQQQMRMQQQQQQQQQQQMRMQQQQQQBKEEMKK",
    "KKMERRKBQQQQQMRMQQQQQQQQQQQMRMQQQQQBKEEEMKK",
    "KKMERRRKBBBBBMRMBBBBBBBBBBBMRMBBBBBKREEEMKK",
    "KKMERRRRKKKKKMMMKKKKKKKKKKKMMMKKKKKRREEEMKK",
    "KKMEPPPRRRRRREERRRRRRRRRRRRREERRRRRRREEEMKK",
    "KKMEFFFFFFFFFEEFFFFFFFFFFFFFEEFFFFFFFFFEMKK",
    "KKMEFFFFFFFFFEEFFFFFFFFFFFFFEEFFFFFFFFFEMKK",
    "KKMEPPPRRRRRREERRRRRRRRRRRRREERRRRRREEEEMKK",
    "KKMMPPPRRRRRREERRRRRRRRRRRRREERRRRREEEEMMKK",
    "KKKMMEERRRRRREERRRRRRRRRRRRREERRRREEEEMMKKK",
    ".KKKMMEERRRRREERRRRRRRRRRRRREERRREEEEMMKKK.",
    "..KKKMMEERRRREERRRRRRRRRRRRREERREEEEMMKKK..",
    "...KKKMMEEEHHHHHHHHHHHHHHHHHHHHHHEEMMKKK...",
    "....KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK....",
    ".....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const glint = { x: 25, y: 26, rows: [
    "......WW.C",
    ".....WWWC.",
    "....WWWC..",
    "...WWWC...",
    "...WW.C...",
    "..WWWC....",
    ".WWWC.....",
    "WWWC......",
    "WW........"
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
    const phase = Math.PI * t / 30;
    const x = -Math.round(9 * Math.cos(phase));
    const y = -Math.round(x / 4);
    const sway = 0.085 * Math.sin(phase * 3);
    paint(rope);
    paint(hook, x, y);
    tilt(cab, 28, 18, sway, x, y);
    if (t % 30 > 12 && t % 30 < 17) tilt(glint, 28, 18, sway, x, y);
    return canvas;
  };
})();
return cablecar_16bit;
},
function(){
const bonsai_16bit = (() => {
  // 松の盆栽　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const trunk = { x: 9, y: 5, rows: [
    ".............K........................",
    "............KHK.......................",
    "...........KHHHK......................",
    "...........KHHHK......................",
    "..........KHHHHHK.....................",
    ".........KHHHHHHK.....................",
    "..........KHHHHHHK....................",
    "...........KHHHHHKK...................",
    "...........KHHHHHHHKKK................",
    "............KHHHHHHHHHKKKK............",
    ".............KHHHHHHHHHHHHKK..........",
    "..............KKHHHHHHHHHHHHK.........",
    "................KKHHHHHHHHHHK.........",
    "..................KKHHHHJJHHK.........",
    ".................KKHHHHJJJHK..........",
    "...............KKHHHHHJJJHHK..........",
    "..............KHHHHHTJJJHHHK..........",
    ".............KHHHHHJJJJHHHK........KK.",
    "............KHHHHHJJJJHHHK......KKKHHK",
    ".KKKKKKKKKKKKHHHHJJJHHHKK.....KKHHHHHK",
    "KHHHHHHHHHHHHHHHJJJHHHK.....KKHHHHHHK.",
    ".KHHHHHHHHHHHHHHJJHHHK....KKHHHHHHHHK.",
    ".KHHHHHHHJJJJJJJJHHKK...KKHHHHOOOHHK..",
    "..KHHHHHHHJJJJJJJJHHHKKKHHHHOOOOOHHK..",
    "...KKHHHHHHHJJJJJJJJHHHHHOOOOOOHHHK...",
    ".....KKKKHHHHHJJJJJJJHHOOOOOOHHHHK....",
    ".........KKKKHHHJJJOJJHOOOHHHHHKK.....",
    ".............KKKHHJJOJJJHHHHHKK.......",
    "...............KHHHJOOOJJHHKK.........",
    "................KHHHJOOOJHK...........",
    ".................KHHJOOOJHHK..........",
    ".................KHHJJOOJHHK..........",
    ".................KKHHJOOJHHHK.........",
    "...............KKHHHOOOOJHHHK.........",
    ".............KKHHHHOOOOJHHHK..........",
    "...........KKHHHHJOOOJJHHHK...........",
    "..........KHHHHJOOOJJHHHHK............",
    ".........KHHHJJOOJJJHHHHK.............",
    "........KHHJJJJJJHHHHHHHKKKK..........",
    ".......KHHJJJHHHHHHHHHHHHHHHKK........",
    "......KHHHHHHHHHHHHHHHHHHHHHHHK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const pot = { x: 3, y: 38, rows: [
    "...............KKKKKKKKKKKKKKKKK..............",
    "......KKKKKKKKKJJJJJJJJJJJJJJJHHKKKKKKKKK.....",
    "...KKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHKK...",
    "..KDHHHVVNNNNNNVJJJJJJJJJJJJJJHHHHHHHHHHHHHK..",
    ".KDbdnHVVVVVVVVVHHHHHHHHHHHHHHHHHHHHHHHHHbbDK.",
    "KDbbdddddddddddHHHHHHHHHHHHHHHHHbbbbbbbbbbbbDK",
    "KDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDK",
    ".KDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KaaaccccccccccccccccccccccbbbbbbbbbbbaKK...",
    "....KaacccccccccccccccccccccbbbbbbbbbbbbaK....",
    "....KaaaccccccccccccccccccccbbbbbbbbbbbaK.....",
    ".....KaaaccccccccccccccccccbbbbbbbbbbbbaK.....",
    ".....KaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaK......",
    "......KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.......",
    ".......KKaaaaaaaaaaaaaaaaaaaaaaaaaaaKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const crown = { x: 5, y: -2, rows: [
    "..............KKKKK................",
    "...........KKKVVVVVKKK.............",
    ".........KKVVUUUNNNNVVKK...........",
    "........KVUULLLUUUUNNNNVKKKK.......",
    ".......KVULLLLLLLUUUNUUUNVVVKKK....",
    "....KKKNUUUULLLUUUULLLUUUUUVVVVK...",
    "...KNNNNUUUUUUUUUULLLLLUUUUNVVVVK..",
    "..KNNUUUUUUUUUUUUUULLLUUUUUUNNNVVK.",
    ".KNUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVK",
    "KVNUUUUUUUNNNUUUNNNNNUUUNNNNNNNNNVK",
    "KVVNNUUUNNNNNNNNNNNNNNNNNNNNNNNNNK.",
    ".KVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNVK.",
    "..KVVVVNNNNNNNNNNNNNNNNNNNNNNNNVK..",
    "..KVVVVVVVVNNNNNNNNNNNVNNNNNVVVVK..",
    "...KKVVVVVVVVVNNNNNVVVVVVVVVVVKK...",
    ".....KKKVVVVVVVVVVVVVVVVVVVKKK.....",
    "........KKKKKVVVVVVVVVKKKKK........",
    ".............KKKKKKKKK............."
  ] };

  const right = { x: 26, y: 12, rows: [
    "...........KKKKK..............",
    ".........KKVVVVVKKK...........",
    "........KVVVVUUUUUNKKKKK......",
    ".......KVVVULLLUUUUUNNVVKKK...",
    ".....KKVNNLLLLLLLUUUUNNNVVVK..",
    "....KNNNNUUULLLUUUUUUUUUNVVVK.",
    "...KNNUUUNUUUUUUUUUUUUUUUVVVK.",
    "..KNUUUUUUUUUUUUUUUUUUUUUUNVVK",
    "..KUUUUUUUUUNUUUUUNNUUUUUNNVVK",
    ".KVNUUUUUUUNNNNNNNNNNUUUNNNNVK",
    "KVVVNNUUUNNNNNNNNNNNNNNNNNNVK.",
    ".KVVVNNNNNNNNNNNVVNNNNNNNNNVK.",
    "..KVVVVVNNNNNVVVVVVVVNNNVVVK..",
    "...KKVVVVVVVVVVVVVVVVVVVVKK...",
    ".....KKKVVVVVVVVVVVVVVVKK.....",
    "........KKKKVVVVVVVKKKK.......",
    "............KKKKKKK..........."
  ] };

  const left = { x: -1, y: 13, rows: [
    "..............KKKKK...........",
    "...........KKKVVVVVKKK........",
    "......KKKKKUUUUUNNNVVVK.......",
    "....KKVVUULLLLLUUUUNNNVK......",
    "...KVVVULLLLLLLLLUUUNNNNK.....",
    "..KVNNUUUULLLLLUUUUUUNNNNK....",
    ".KVNNNUUUUUUUUUUUUUUUUUUNVK...",
    "KVNNUUUUUUUUUUUUUUUUUUUUUUVK..",
    "KVNUUUUUUUUUUUUUUUUUUUUUUUUVK.",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUNNVK",
    "KVVUUUUUNNNUUUUUNNNUUUUUNNNNVK",
    "KVVVUUUNNNNNNNNNNNNNNNNNNNNNVK",
    "KVVNNNNNNNNNNNNNNNNNNNNNNNNVK.",
    ".KVVNNNNNNNNNNNNNNNNNNNNNNVK..",
    "..KVVNNNNNNNNNVVVVNNNNNVVVK...",
    "...KVVVNNNNNVVVVVVVVVVVVVK....",
    "....KKKVVVVVVVVVVVVVVVKKK.....",
    ".......KKKKVVVVVVVKKKK........",
    "...........KKKKKKK............"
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
    const t = frame % 60;
    paint(trunk);
    paint(pot);
    const wind = delay => Math.sin((t - delay) * Math.PI / 15) * (0.65 + 0.35 * Math.cos((t - delay) * Math.PI / 30));
    tilt(crown, 22, 13, 0.1 * wind(0), Math.round(2 * wind(0)));
    tilt(right, 39, 25, 0.09 * wind(5), Math.round(1.5 * wind(5)));
    tilt(left, 15, 27, 0.07 * wind(9), Math.round(wind(9)));
    return canvas;
  };
})();
return bonsai_16bit;
},
function(){
const treasuregem_16bit = (() => {
  // 宝石の残数　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const jewel = { x: -1, y: 1, rows: [
    ".......KKKKKKKKKKKKKKKK.......",
    "......KaaaaaaaaaaaaaaaaK......",
    ".....KabWWWWWWWznnnnnnbaK.....",
    ".....KbdWWWWWWzzznnnnnbbK.....",
    "....KabnnWWWWWzzznnnnbbbaK....",
    "...KabnnnWWWWzzzzznnnbbbbaK...",
    "...KadnnnWWWWzzzzzznnbbbbbK...",
    "..KadnnnnWWWzzzzzzznnbbbbbaK..",
    ".KabnnnnnnWWzzzzzzzznbbbbbbaK.",
    ".KanWWWWWWWWWWWWWWWWzddddddaK.",
    "KaddWWWWWWWWWWWWWWWWcddddddbaK",
    ".KadddddddnnnnnnddddccccccbaK.",
    "..KadddddddnnnnnddddcccccbbaK.",
    "..KabddddddnnnnnddddcccccbaK..",
    "...KabddddddnnnndddcccccbaK...",
    "....KabdddddnnnndddccccbaK....",
    ".....KabdddddnnndddccccbaK....",
    ".....KaabddddnnndddcccbaK.....",
    "......KaadddddnndddccbaK......",
    ".......KabddddnnddccbaaK......",
    "........KabddddnddccbaK.......",
    ".........KabdddndbcbaK........",
    ".........KaabddddbbaK.........",
    "..........KaabdddbaaK.........",
    "...........KabbdbbaK..........",
    "............KabdbaK...........",
    "............KaabaK............",
    ".............KaaaK............",
    "..............KaK.............",
    "...............K.............."
  ] };

  const socket = { x: 28, y: 8, rows: [
    ".....K.....",
    "....KSK....",
    "...KSSSK...",
    "...KSaSK...",
    "..KSaaaSK..",
    ".KSSaDaaSK.",
    ".KSaDDDaSK.",
    "KSaDDDDDaSK",
    ".KSaDDDaSK.",
    ".KBSaDaaBK.",
    "..KBaaaBK..",
    "...KBaBK...",
    "...KBBBK...",
    "....KBK....",
    ".....K....."
  ] };

  const small = { x: 30, y: 11, rows: [
    "...n...",
    "..nnc..",
    "..nnnc.",
    ".nWWnc.",
    "nXWWncc",
    ".cXXcc.",
    "..XXcc.",
    "..cXc..",
    "...c..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 22, 1, 1);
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
    paint(jewel);
    for (let i = 0; i < 3; i++) {
      paint(socket, 10 * i);
      const k = t - 15 - 13 * i;
      if (k >= 0 && t < 56) paint(small, 10 * i);
      if (k > -9 && k <= 0) {
        const p = (k + 9) / 9;
        const x = Math.round(15 + (18 + i * 10) * p);
        const y = 15 - Math.round(10 * Math.sin(p * Math.PI));
        disk(x, y, 2, "d");
        shine(x, y, 2);
      }
      if (k > 0 && k < 6) shine(33 + i * 10, 15, 4 - Math.abs(k - 3));
    }
    if (t % 13 <= 6) shine(7, 7, 4 - Math.abs(3 - t % 13));
    return canvas;
  };
})();
return treasuregem_16bit;
},
function(){
const videoplay_16bit = (() => {
  // 動画の再生　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const screen = { x: -1, y: -1, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREKKK.......",
    "......KKKRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRREKKK......",
    ".....KKKRPPFFFFFFFFFPPPPPPPPPPPPPPPPPPPPRRRRREKKK.....",
    "....KKKRPPFFFFFFFFFFPPPPPPPPPPPPPPPPPRRRRRRRRREKKK....",
    "...KKKRPFFFFPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRREKKK...",
    "..KKKRRFFFFPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRREKKK..",
    ".KKKRRPFFPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREKKK.",
    "KKKRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREKKK",
    "KKERPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEKK",
    "KKEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEKK",
    "KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK",
    "KKMMEEMMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMMEEMMKK",
    "KKMMMEMDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDMEMMMKK",
    "KKKMMMMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMMMMKKK",
    ".KKKMMMMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKKK...",
    "....KKKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKKK....",
    ".....KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK......",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const play = { x: 17, y: 6, rows: [
    ".M...................",
    "MCMM.................",
    "MCWCMM...............",
    "MCWWWCMM.............",
    "MCWWWWWCMM...........",
    "MCWWWWWWCCM..........",
    "MCWWWWWWWWCMM........",
    "MCWWWWWWWWWWCMM......",
    "MCWWWWWWWWWWWCCMM....",
    "MCWWWWWWWWWWWWWCCMM..",
    "MCWWWWWWWWWWWWWWWCCM.",
    "MCWWWWWWWWWWWWWWWWCCM",
    "MCWWWWWWWWWWWWWWCCCCM",
    "MCWWWWWWWWWWWWCCCCCCM",
    "MCWWWWWWWWWWCCCCCCMMM",
    "MCWWWWWWWWCCCCCCMMMM.",
    "MCWWWWWWCCCCCCMMMMM..",
    "MCWWWWCCCCCCMMMMM....",
    "MCWWCCCCCMMMMMM......",
    "MCCCCCCMMMMMM........",
    "MCCCCMMMMMM..........",
    "MCCMMMMMM............",
    "MMMMMMM..............",
    "MMMMM................",
    ".MM.................."
  ] };

  const pause = { x: 17, y: 8, rows: [
    ".MCCCM.......MCCCM.",
    "MCWWCCM.....MCWWCCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MWWWWCM.....MWWWWCM",
    "MCWWCCM.....MCWWCCM",
    "MMCCCMM.....MMCCCMM",
    ".MMMMM.......MMMMM."
  ] };

  const knob = { x: 3, y: 28, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KDACCCAAADK",
    "KDAAAAAAADK",
    "KDDAAAAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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
    paint(screen);
    const playing = t >= 8 && t < 50;
    const press = t === 7 || t === 8 || t === 49 || t === 50;
    paint(playing ? pause : play, 0, press ? 1 : 0);
    const length = Math.min(35, Math.max(0, Math.round((t - 8) * 35 / 42)));
    if (t <= 55) {
      span(8, 32, length, "Y");
      span(8, 33, length, "G");
    }
    paint(knob, t <= 55 ? length : 0);
    return canvas;
  };
})();
return videoplay_16bit;
},
function(){
const shoppingbag_16bit = (() => {
  // お買い物袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", V: "#154336", N: "#237942", U: "#4db349",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const back = { x: 2, y: 0, rows: [
    "..................KKKKK.....................",
    "...............KKKHHHHHKKK..................",
    "..............KHHHOOOOOHHHK.................",
    ".............KHHOOOOOOOOOHHK................",
    "............KHOOOOHHHHHOOOOHK...............",
    "...........KHOOOHHHKKKHHHOOOHK..............",
    "..........KHOOOHKKK...KKKHOOOHK.............",
    ".........KHOOOHK.........KHOOOHK............",
    ".........KHOOHK...........KHOOHK............",
    "........KHOOOHK...........KHOOOHK...........",
    "........KHOOHK.............KHOOHK...........",
    "........KHOOHK.............KHOOHK...........",
    ".......KHOOOHKKKKKKKKKKKKKKKHOOOHKKKKK......",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "...KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK...",
    ".KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK..",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK.",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    "KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK",
    "KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK",
    "KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK",
    ".KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK",
    ".KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK.",
    ".KHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK.",
    ".KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK.",
    ".KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHK.",
    ".KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHK.",
    ".KHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const paper = { x: 3, y: 3, rows: [
    ".................K.......................",
    "................KmK..............KK......",
    "...............KmmmK...........KKmmK.....",
    "...............KmrmK.........KKmmmmK.....",
    "..............KmrprmK......KKmmmrmK......",
    ".............KmmrurmK....KKmmmrrpmK......",
    ".............KmrpurrmK.KKmmmmrrppmK......",
    ".KKK........KmrruurrmKKmmmmrrpppmmK......",
    "KmmmKKKKK..KmmrpuprrrmmmmrrrpuupmK.......",
    "KmrrmmmmmKKKmrruuprrrmmmrrrpuuummK....KK.",
    ".KmrrrpmmmmmrrpuuprrrrrrrrpuuupmmKKKKKmmK",
    ".KmrrrppprmmrruuuprrrrrrruuuuprmKKmmmrmmK",
    "..KmrrrppprrrpuuurrrrrrpuuuuppmmmmmrrmmK.",
    "..KmrrrpppppruuuurrrrrpuuuppprmmmrrrrmmK.",
    "..KmmrrrpppppuuuprrrrppuupppprmrrrrrmmK..",
    "...KmrrrppppppuuprrrpppppppprrrrrrrrmmK..",
    "...KmmrrrppppppuprpppppppppprrrrrrrmmmK..",
    "....KmmrrpppppppppppppppppprrrrrrrrmmK...",
    "....KmmrrrppppppppppppppppprrrrrrrmmmK...",
    ".....KmmrrpppppppppppppppprrrrrrrmmmK....",
    ".....KmmrrrppppppppppppppprrrrrrrmmmK....",
    ".....KmmmrrpppppppppppppprrrrrrrmmmK.....",
    "......KmmrrrppppppppppppprrrrrrrmmmK.....",
    "......KmmmrrppppppprrrrrrrrrrrrmmmmK.....",
    ".......KmmmmmmmrrrrrrrrrrrrrrrrmmmK......",
    ".......KmmmmmmmmmmmmmmmmmrrrrrmmmmK......",
    "........KKKKKKmmmmmmmmmmmmmmmmmmmK.......",
    "..............KKKKKKKKKKKKmmmmmmmK.......",
    "..........................KKKKKKK........"
  ] };

  const bag = { x: 0, y: 17, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHK..",
    "..KOTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOJJJJJK..",
    "..KOTYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOJJJJJK..",
    "..KOTIYYYYIIIIIIIIIIIIIIIIIIGGGGGGGGTTTOJJJJJK..",
    "..KOTIYYYYIIIIIIIIIIIIIIIIGGGGGGGGGGTTTOJJJJJK..",
    "..KOTIYYYYIIIIIIIIIIIIIIGGGGGGGGGGGGTTTOJJJJJK..",
    "..KOTIYYYYIIIIIIIIIIIIGGGGGGGGGGGGGGTTTOJJJJJK..",
    "..KOTIYYYYIIIIIIIIIIGGGGGGGGGGGGGGGGTTTOJJJJJK..",
    "..KOTIYYYYIIIIIIIIGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIIIIGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIIIIGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIIIGGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIIGGGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIIGGGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIIGGGGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIGGGGGGGGGGGGGGGGGGGGGGGGTTTOJJJJJHK.",
    ".KHTTIYYYYIIGGGGGGGGGGGGGGGGGGGGGGGTTTTOJJJJJJK.",
    ".KOTGIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIIIGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIIGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIIIGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJK.",
    ".KOTGIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJHK",
    ".KTTGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOOJJJJJHK",
    ".KTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJOJJJJHK",
    "KHTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJOJJJHK",
    "KHTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJOJJHK",
    "KHTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTOOJJJJJJHK",
    "KHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTOOJJJJJJHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJJHHHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJHHHHK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKK..",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK....",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK......",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const handle = { x: 6, y: 2, rows: [
    ".............KKKKK.............",
    "...........KKHHHHHKK...........",
    ".........KKHHOOOOOHHKK.........",
    "........KHHIIIIIIOOOHHK........",
    ".......KHTTOOHHHHHOOOOHK.......",
    "......KHTTTHHHKKKHHHOOOHK......",
    ".....KHOTTHHKK...KKHHOOOHK.....",
    ".....KHTTTKK.......KKHOOHK.....",
    "....KHTTTHK.........KHHOOHK....",
    "....KHTTHK...........KHOOHK....",
    "...KHTTTK.............KHOOHK...",
    "...KHTTHK.............KHOOHK...",
    "...KHOOHK.............KHOOHK...",
    "..KHOOHK...............KHOOHK..",
    "..KHOOHK...............KHOOHK..",
    "..KHOOHK...............KHOOHK..",
    "..KGGGHK...............KHGGGK..",
    ".KIIIGGK...............KIIIGGK.",
    "KHIIIGGHK.............KHIIIGGHK",
    "KHIIIGGHK.............KHIIIGGHK",
    "KHHGGGHHK.............KHHGGGHHK",
    ".KHHHHHK...............KHHHHHK.",
    "..KHHHK.................KHHHK..",
    "...KKK...................KKK..."
  ] };

  const clasp = { x: 13, y: 21, rows: [
    "......KKKKK......",
    "....KKNNNNNKK....",
    "...KNUNNNUNNNK...",
    "..KUNNUUUNNUNNK..",
    ".KUNNUUUUUNNYYVK.",
    ".KUNUUUUUUUYYYNK.",
    "KUNUUUUUUUYYYUNK.",
    "KUNUYYUUUUYYNUNVK",
    "KUNUYYYUUYYYNUNVK",
    "KVUNUYYYYYYNUNNVK",
    ".KUNNUYYYYNNUNVK.",
    ".KVUNNUYYNNUNNVK.",
    ".KVVNUNNNUNNNVVK.",
    "..KVVVNNNNNVVVK..",
    "...KVVVVVVVVVK...",
    "....KKKVVVKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const age = (t + 21) % 48;
    const up = Math.min(1, Math.max(0, Math.min(age - 6, 43 - age) / 10));
    const swell = Math.min(1, Math.max(0, Math.min(age - 11, 40 - age) / 9));
    paint(back);
    paint(paper, 0, Math.round(12 * (1 - up)));
    bag.rows.forEach((row, j) => {
      const puff = Math.round(3 * swell * Math.sin(Math.PI * j / bag.rows.length));
      const width = row.length + puff * 2;
      for (let x = 0; x < width; x++) dot(bag.x + x - puff, bag.y + j, row[Math.floor(x * row.length / width)]);
    });
    paint(handle);
    paint(clasp, 0, -Math.round(swell));
    if (age > 20 && age < 27) shine(18, 24, 4 - Math.abs(age - 23));
    return canvas;
  };
})();
return shoppingbag_16bit;
}
]);
