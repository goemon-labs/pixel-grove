window.pixelBatch("521-16bit",[
function(){
const sumo_16bit = (() => {
  // 土俵入りの力士　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", s: "#f39964",
    t: "#ffdab3"
  };

  const plant = { x: 22, y: 34, rows: [
    "......KKK.............",
    ".....KsssK............",
    "....KsIIIsK...........",
    "...KsttttssK..........",
    "..KsttttttssK.........",
    ".KsttttttttssK........",
    "KHttttttttttsHK.......",
    "KHttttttttttsHK.......",
    "KHttttttttttsHKKKK....",
    "KHstttssssssssssssK...",
    ".KHstsIIIIIIIIIIIIsK..",
    "..KHstttttttttttttssK.",
    "..KHsttttttttttttOssHK",
    "...KHsttttttttOttOsHK.",
    "....KHssssssssOssOHK..",
    ".....KHHHHHHHHOHHOK...",
    "......KKKKKKKKKKKK...."
  ] };

  const foot = { x: 0, y: 31, rows: [
    "..........KKKKK.....",
    ".........KsssssK....",
    "........KsIIIIIsK...",
    ".......KsttttttssK..",
    "......KsttttttttssK.",
    ".....KHttttttttttsHK",
    ".....KHttttttttttsHK",
    ".....KHttttttttttsHK",
    ".....KHttttttttttsHK",
    ".....KHttttttttttsHK",
    "....KKHttttttttttsHK",
    "...KssssssssttttssHK",
    "..KsIIIIIIIIsttssHK.",
    ".KstttttttttssssHK..",
    "KHtttttttttttsHHK...",
    "KHstOttOttttssHK....",
    ".KHsOttOtttssHK.....",
    "..KHOssOssssHK......",
    "...KOHHOHHHHK.......",
    "....KKKKKKKK........"
  ] };

  const wrestler = { x: 1, y: -1, rows: [
    "................KKKKKKKKK....................",
    "..............KKKKKKKKKKKK...................",
    ".............KKKBBBBBBBBKKK..................",
    "............KKKKBBBBBBBBKKKK.................",
    "...........KKDDKKKKKKKKKKKKKKK...............",
    "..........KDBBBBBKKKKKKKKKKDDDK..............",
    "........KKBBBBBBBBGGGGGGKBBDDDDK.............",
    ".......KBBBBBDDDBKKKKKKKBBBBBDDDK............",
    "......KBBBBBDDDDDDDKKKKKKBBBBBDDDK...........",
    ".....KBBBBDDDDDDDDKKKtttttBBBBBDDDK..........",
    ".....KBBBDDDSSDDDtttttttttttttBDDDDK.........",
    "....KBBBDDDSSSDDtttttttIIIIIttttDDDKK........",
    "....KBDDDDSSSDDDttttIIIIIIIIIIItttDDK........",
    "....KDDDDDSSDDDttttIIIIIIIIIIIIItttDK........",
    "...KKDDDDSSSDDtKKKIIIIIIIIIIIIIIIKKKKK.......",
    "...KKBDDSSSDDttKKKKKKIIIIIIIIIIKKKKKtK.......",
    "...KKBDDSSDDDtttIKKKKKKIIIIIIKKKKKIttK.......",
    "...KKBDtttDDDtttIIIIKKKIIIIIIKKKIIIttK.......",
    "...KKDtttttDDttIIIKKIIIIIIIIIIIKKIIIttK......",
    "....KKtttttDtttIIKWWKIIIIIIIIIKWWKIItsK......",
    "....KtttsttttttIIKWWKIIIIIIIIIKWWKIIttK......",
    "....KttsssttttttIKHHKIIIIIIIIIKHHKItttsKK....",
    "....KtssssstttttIIKKIIIIIIIIIIIKKIItttsssK...",
    ".....KtssstttPPPPPIIIIIIIIIIIIIIPPPPPtttttK..",
    "...KKssssstttPPPPPIIIIIIHHHHIIIIPPPPtFFFtttK.",
    "..KtIIItttsttttttttIIIIHHHHHHIIItttsFFFFFttK.",
    ".KtIIIIItttsttttttttIIIIttttIIIttttHtFFFtttHK",
    ".KIIIIIIIttssstttttttttIIIIItttttIIHtttttttHK",
    "KttIIIIIttttsssstttttttttttttttttIIHtttttttHK",
    "KtttIIItttttsHFFsssstttttttssssttIIIHtttttHK.",
    "KtttttttttttsHIFFFFFsssssssIIIItttttHHsssHHK.",
    "KHttttttttttssIIIIIIIIIIIIIIIIIHtttttHHHHHK..",
    ".KttttttFFFFFtsIIIIIIIIIIIIIIIItttttttHHHK...",
    ".KHtttttFFFFFttsIIIIIIIIIIIIIIttHHHsssHHHK...",
    "..KHHsttFFFFFttsHIIOOOIIIIIIIttDDHHHHHHHK....",
    "...KHHtttttttttsHIIIIIIIIIIttDDDaaaHHHKK.....",
    "...KHDHtttttttsHHDDDaaaaaaDDDDaaaaaDHK.......",
    "....KDaHHtttssHHbaaaccccccabbbbbaaDHK........",
    ".....KDaHHHHHHHbbbKbGGGGGGaKbbbbaaDK.........",
    ".....KDaaaHHHaaabbKbbbbbbbaKaaaaaaDK.........",
    ".....KDDDDaaaaaaaaKbbbbbbbaKaaaDDDDK.........",
    "......KKDDDDDDaaaaKbbGGGGbaKDDDDDKK..........",
    "........KKKDDDDDDDKbbbbbbbaKDDKKK............",
    "...........KKDDDDDKabbbbbaaKKK...............",
    ".............KKKDDDKaaaaaaKK.................",
    "................KKKKKKKKKKK..................",
    "....................KKKKKK..................."
  ] };

  const dust = { x: 2, y: 40, rows: [
    "...OOO.O....",
    "..OIIIOFO...",
    ".OIIIIFFFO..",
    "OIIIIFFFFFO.",
    "OIIIIIFFFO..",
    "OIIIIIIFTTO.",
    ".OIIIIITTTTO",
    "..OIIITTTTO.",
    "...OOTTTOO..",
    ".....OOO...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const k = (t + 21) % 60;
    const lift = Math.max(0, Math.min(1, (k - 8) / 13, (35 - k) / 5));
    const squat = Math.max(0, 1 - Math.abs(k - 36) / 7);
    paint(plant);
    tilt(foot, 16, 36, 1.34 * lift, Math.round(3 * lift), -Math.round(2 * lift));
    tilt(wrestler, 25, 35, .18 * lift, Math.round(3 * lift), Math.round(4 * squat - 2 * lift));
    if (k >= 35 && k < 45) {
      const d = k - 35;
      paint(dust, -d, 2 - Math.round(Math.sin(d * .3) * 3));
      disk(13 + d, 48 - Math.round(4 * Math.sin(d * .3)), 2, "I");
    }
    return canvas;
  };
})();
return sumo_16bit;
},
function(){
const quartzslug_16bit = (() => {
  // 水晶のナメクジ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", m: "#981859", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const body = { x: -1, y: 18, rows: [
    "...........................................KKKK......",
    "......................................KKKKKffffK.....",
    ".....................................KfffffggggfK....",
    "....................................KffgghhhhhhgK....",
    "....................................KfgghhiiiiiifK...",
    ".......................KK..........KffgghiiiiiiigfK..",
    ".....................KKffKKK......KffgghiiiiiiiiigfK.",
    "...................KKfffffffKKKK.KfffghhiiiiiiiiigfK.",
    "..................KfffffffffffffKKffgghiiiiiiiiiiggfK",
    "................KKffffffffgggggfffffhhiiuuuuuiiiihgfK",
    "..............KKffffffggggggggggghhhhiuuuuuuuuuiiigfK",
    "............KKffffgggggggggghhhhhhhuuuuuuuuuuupppigfK",
    "...........KfffggggghhhhhhhhhhhhhhhuuuuummmmuupppigfK",
    ".........KKffggghhhhhhhhhhhhhhhhhhiuuuuummmmuuuuuuffK",
    "........KffggghhhhhhhhhhhhhhhhhhhiiuuuuuuuuuuuuuuufK.",
    ".......KffgghhhhhhhhhhhhhhhhhhWWWiiuuuuuuuuuuuuuuufK.",
    ".....KKfggghhhiiihWWWhhhhhhhhWWWWWiiuuuuuuuuuuuuugfK.",
    "....KffgghhhiiiiiWWWWWhhhhiiiiWWWiiiiuuuuuuuuuuuhgfK.",
    "..KKfgghhhhiiiiiiiWWWiiiiiiiiiiiiiiiiiuuuuuuuuuggffK.",
    ".KfgghhhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiuuuuugggffK..",
    "KfgghhhhiiiiiiiiiiiiiiihhhhhiiiiiiiiihhhhhgggggfffK..",
    ".KKfgghhhhiiiiiiiiihhhhhhhhhhhhhhhhhhhhggggggffffK...",
    "...KKfgggghhiiihhhhhhhhhhhhhhhhhggggggggggggffffK....",
    ".....KKfgggggghhhhhhhgggggWWWWWggggggggggfffffffK....",
    ".......KKKggggiiiiiiiiiiiiiiiiiigggffffffffffffK.....",
    "..........KKffiiiiiiiiiiiiiiiiiiffffffffffffKKK......",
    "............KKKKKKKKKKKKKffffffffffffffKKKKK.........",
    ".........................KKKKKKKKKKKKKK.............."
  ] };

  const quartz = { x: 6, y: 4, rows: [
    "................K...............",
    "...............KfK..............",
    "..............KfrfK.............",
    ".............KfrprfK............",
    "............KfmWWrmfK...........",
    "...........KffWWWrrfK...........",
    "..........KffpWWpprmfK..........",
    "..........KfpWWWpprrmfK.........",
    "..........KfpWWupprrmfK.........",
    "..........KfppuupprrmfK...K.....",
    "..........KfppuupprrmfK..KfKK...",
    ".K........KfppuupprrmfK.KfmffKK.",
    "KfKK.....KffrpuuprrrmfKKfmrmmffK",
    "KfffKK...KffrpuuprrrmfKfmrruumfK",
    "KfmfffKK.KfmrpuuprrrmffmmuuurmK.",
    "KfmrmfffKKfmrpuuprrrmffmuuuurfK.",
    "KfmrprmffffmrpuuprrrmfmruuurmfK.",
    ".KmmrppmmffmrpuuprrmmmmuuurrmfK.",
    ".KfmrrpppmmmrppprrrmmmuuuurmfK..",
    ".KfmrrrppppmrppprrrmmruuurrmfK..",
    ".KfmmrrrpppprppprrrmmuuurrmmfK..",
    ".KfmmmrrrpppprpprrrmruurrrmffK..",
    ".KffmmmrrrppprpprrrruurrrmmfK...",
    "..KfffmmrrrpppprrrruurrrrmffK...",
    "...KKffmmmrrppprrrrurrrrmffK....",
    ".....KffmmmrrpprrrurrrrrffK.....",
    "......KKffmmrrprrrrrrrrffK......",
    "........KKfmmrrrrrmmmmfKK.......",
    "..........KffmmmmmmmmfK.........",
    "...........KKffffffffK..........",
    ".............KKKKKKKK..........."
  ] };

  const eyeA = { x: 23, y: 1, rows: [
    "......KKK.........",
    "....KKhhhKK.......",
    "...KiiiiihhK......",
    "..KWWWWWWWhhK.....",
    ".KiWWWWWWWWWhK....",
    ".KWWWWWWKKKWWK....",
    "KiiWWWWKKWWKWK....",
    "KiiWWWWKKWWKWWK...",
    "KiiWWWWKKKKKWWK...",
    "KgiWWWWKKKKKWWK...",
    ".KiiWWWKfffKWK....",
    ".KgiWWWWKKKWWK....",
    ".KggiWWWWWWWgK....",
    "..KggghWWWgggK....",
    "...KgggggggggK....",
    "....KKgggiiiggK...",
    "......KKKgiiggK...",
    "........KgiiggK...",
    ".........KiiiggK..",
    ".........KgiiggK..",
    ".........KgiiiggK.",
    "..........KgiiggK.",
    "..........KgiiiggK",
    "...........KgiiggK",
    "...........KgiiggK",
    "............KggggK",
    "............KggggK",
    ".............KKKK."
  ] };

  const eyeB = { x: 41, y: 0, rows: [
    "......KKK......",
    "....KKhhhKK....",
    "...KiiiiihhK...",
    "..KWWWWWWWhhK..",
    ".KiWWWWWWWWWhK.",
    ".KWWWWWWKKKWWK.",
    "KiiWWWWKKWWKWK.",
    "KiiWWWWKKWWKWWK",
    "KiiWWWWKKKKKWWK",
    "KgiWWWWKKKKKWWK",
    ".KiiWWWKfffKWK.",
    ".KgiWWWWKKKWWK.",
    ".KggiWWWWWWWgK.",
    "..KggghWWWggK..",
    "...KgggggggK...",
    "...KiigggKK....",
    "...KiiggK......",
    "..KiiiggK......",
    "..KiigggK......",
    "..KiigggK......",
    "..KiiggK.......",
    "..KiiggK.......",
    ".KiiiggK.......",
    ".KiigggK.......",
    ".KiigggK.......",
    ".KiiggK........",
    ".KggggK........",
    ".KggggK........",
    "..KKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    const x = Math.round(2 * Math.sin(a));
    const y = Math.round(2 * Math.cos(a));
    tilt(eyeA, 37, 24, -.13 * Math.sin(a), x, y);
    tilt(eyeB, 44, 24, .15 * Math.sin(a + 1), x, y);
    const width = body.rows[0].length;
    const height = body.rows.length;
    // 足裏を固定して胴の柔らかな伸び縮みを表現する。
    for (let j = y; j < height; j++) {
      const v = Math.floor((j - y) * height / (height - y));
      const row = body.rows[v];
      for (let i = -x; i < width + x; i++) {
        const u = Math.floor((i + x) * width / (width + 2 * x));
        dot(body.x + i, body.y + j, row[u]);
      }
    }
    const bump = Math.round(1.5 * Math.sin(a - 1) + y * .4);
    paint(quartz, -x, bump);
    for (const [u, v, time] of [[10,20,3],[21,9,15],[33,17,27]]) {
      if (t > time && t < time + 8) shine(u - x, v + bump, 2);
    }
    return canvas;
  };
})();
return quartzslug_16bit;
},
function(){
const robin_16bit = (() => {
  // 赤胸のコマドリ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", o: "#ff6b22"
  };

  const feet = { x: 16, y: 34, rows: [
    "....KK..................",
    "...KHHK.......KK........",
    "...KHHK......KHHK.......",
    "...KHHK......KHHK.......",
    "..KHHHK......KHHK.......",
    "..KHHK.......KHHK.......",
    "..KHHK.......KHHHK......",
    "..KHHK........KHHK......",
    ".KHHHKKKKK...KKHHKKKKKK.",
    "KTTTTTTTHHK.KHHTTTTTTHHK",
    "KHHHHHHHHHK.KHHHHHHHHHHK",
    ".KKKKKKKKK...KKKKKKKKKK."
  ] };

  const bird = { x: -1, y: 3, rows: [
    "............................KKKKKKK....................",
    ".........................KKKJJJJJJJKKK.................",
    ".......................KKJOOOOOOOOOJJJKK...............",
    "......................KJOOOOOOIIIOOOOJJJK..............",
    ".....................KOOOJJIIIIIIJOOOOOJJK.............",
    "....................KOJJJIIIIIIJJJOOOOOOJJK............",
    "...................KOJJJJIIIJJJoooooOOOOOJJK...........",
    "..................KOOJJJJJJJoTTTTToooooOOOJJK..........",
    "...K.............KKOJJJJJJTTTTTTTTTTTooooOJJK..........",
    "..KHK..........KKOJJJJJJJTTTTTTTTTTKKKKKooJJJK.........",
    "..KHHKK......KKOOOOJJJJTTTTTTTTTTTKKKKWWKooJJK.........",
    ".KHHHHHK....KOOOOHJJJJJTTTTTTTTTTTKKKKWWKoooJHK........",
    ".KHJHHHHK..KOOOOOJJJJJTTTTTTTTTTTTKKKKKKKoooJHK........",
    "KHHHJHHHHKKOOOOOOJJJJJTTTTTTTGGTTTKKKKKKKooooHKK.......",
    ".KHHJJJHHHOOOOOOJJJJJTTTTTTTGGGTTTKKKKKKKTooHHHHKK.....",
    ".KHHHJTTHHOOOOOOHHJJJTTTTTTTGGTTTTKHHHHHKToHGGGHHHKK...",
    "..KHHJTTTOOOOHHHHHHHJTTTTTTGGGTTTTTKKKKKTTHHHHHGGGHHKK.",
    "..KHHHJTTOOHHHHHHOOJHoTTTTGGGTTTTTTTTTTTTooHHHHHHHHHHHK",
    "...KHHJJTOHHHJJOOOOOJJHTTTGGTTTTTTGGGTTTToooHHHHHKKKKK.",
    "...KHHHJJOHHJOOOOTTTTOJHTTTTTTTGGGGGGGGGooooooKKK......",
    "....KHHHHHHJJOTTTTTTTOOJJHTTTTTGGGGGGGGGooooooK........",
    "....KHHHHHHJOOTTTTOOOOOOJJHTTTGGGGGGGGGGGooooK.........",
    ".....KHHHHJJOOOOOOOOOOOJJJHTTTTGGGGGGGGGoooooK.........",
    "......KKHJJOOOOJJJOOOJJJJJHTTTTGGGGGGGGGoooooK.........",
    "......KHJJJJJJHHJOOOJJJJJHTTTTTTTTGGGTTTooooK..........",
    "......KJJJJJHHHHJOJJJJJJJHTTTTTTTTTTTTTTToooK..........",
    ".....KHJJJHHHHHJJJJJJJJHHHTTTTTTTTTTTTTTTooIK..........",
    "....KHJJHHHHHJJJJJJJHHHHFTTTTTTTTTTTTTTTooIK...........",
    "...KHJJJHHHJHHHHHHHHHHFFFFTTTTTTTTTTTTTooFIK...........",
    "..KHHHHHHHHHHHHHHHHIIIFFFFTTTTTTTTTTTToFFIIK...........",
    "...KKKKKKKKHHJJIIIIIIIFFFFFTTTTTTTTTFFFFFIK............",
    "...........KHHJJIIIIIIIFFFFFTTTTTTTFFFFFIK.............",
    "............KHHHJIIIIIIFFFFFFFFFFFFFFFFFK..............",
    ".............KKHHHIIIIIIIFFFFFFFFFFFFFIK...............",
    "...............KHHHIIIIIIIFFFFFFFFFFFIK................",
    "................KKKHHHIIIIIIIFFFFFIKKK.................",
    "...................KKKHHHIIIIIIIKKK....................",
    "......................KKKKKKKKKK......................."
  ] };

  const lower = { x: 40, y: 19, rows: [
    "..KKKKKKKKK.",
    ".KHHHHHHHHHK",
    ".KHTTTTTHHK.",
    "KHHHHHHHKK..",
    ".KKHHHKK....",
    "...KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const a = Math.PI * Math.min(t, 19) / 19;
    const y = -Math.round(Math.sin(a) * 10);
    const dx = Math.round(Math.sin(2 * a) * 2);
    const chirp = Math.max(0, 1 - Math.abs(t - 27) / 4, 1 - Math.abs(t - 37) / 4);
    paint(feet, dx, y + Math.round(.34 * y));
    tilt(lower, 42, 20, .55 * chirp, dx, y);
    paint(bird, dx, y);
    if (chirp > .5) span(43, 21, 3, "P");
    return canvas;
  };
})();
return robin_16bit;
},
function(){
const grapnel_16bit = (() => {
  // 忍びの鉤縄　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a"
  };

  const coil = { x: -1, y: 24, rows: [
    ".............KKKKKKKKK...................",
    "........KKKKKGGGGGGGGGKKKKK..............",
    "......KKGGGGGGGGGGGGGGGGGGGKK............",
    "....KKGGGGGGGOOOOOOOOOGGGGGGGKK..........",
    "...KGGGGOOOOOHHGGGGGGGGGOOOGGGGK.........",
    "..KGGGOOOHGGGGGGGGGGGGGGGGGGGGGGK........",
    ".KGGGOOHGGGGGGGOOOOOOOOOGGGGGGGGGK.......",
    ".KGGOOGGGGOOOOOHHGGGGGGGGGOOOGGGGK.......",
    "KHGGGGGGOOOHGGGGGGGGGGGGGGGGGGGGGGK......",
    "KHOGGGGOOHGGGGGGGOOOOOOOOOGGGGGGGGGK.....",
    "KHHOGGOOGGGGOOOOOHHGGGGGGGGGOOOGGGGK.....",
    ".KHHGGGGGGOOOHGGGGGGGGGGGGGGGGGGGGGGK....",
    ".KHHOGGGGOOHGGGGGGGOOOOOOOOOGGGGGGGGGK...",
    "..KHHOGGOOGGGGOOOOOHHHHHHHHHOOOOOGGGGK...",
    "...KHHGGGGGGOOOHHHHHHHHHHHHHHHHHOOOGGGK..",
    "...KHHOGGGGOOHHHHHHGGGGGGJJYHHHHHHOOGGGK.",
    "....KHHOGGOOHHHJGGGJJYYGOJJJOOOGHHHOOGGK.",
    ".....KHHGGGHHGGGGOOJJJOOOOGGGGGGGJHHGGGHK",
    ".....KHHOGGGGGGJJYYGGGGGGGGJJYYOOJJGGGOHK",
    "......KHHOGGGGOJJJGGGJJYYGOJJJOOOGGGGOHHK",
    ".......KHHOJJYYGGGGOOJJJOOOOGGGGGGGJJYYK.",
    ".......KHHHJJJGGGJJYYGGGGGGGGJJYYOOJJJHK.",
    "........KHHHJJJOOJJJGGGJJYYGOJJJOOOHJJJK.",
    ".........KHHHJJOOOJJJOOJJJOOOOJJJHHHHJJK.",
    "..........KKHHHHHHHJJOOOJJJOHHHJJHHKKKK..",
    "............KKKHHHHHHHHHHJJHHHHHKKK......",
    "...............KKKKHHHHHHHHHKKKK.........",
    "...................KKKKKKKKK............."
  ] };

  const hook = { x: 23, y: -1, rows: [
    ".........KKKKKK..................",
    ".....KKKKBBBBBBKKKKK.............",
    "...KKBBBBBCCCCCBBBBBK............",
    "..KBBBCCCCCCCCCCCCCBBK...........",
    "..KBCCCCCBBBBCCCCCCCBBKKK........",
    ".KBBCCCBBKKKKBBBBBCCCBGGGK.......",
    ".KBCCCBKK....KKKKBBCCYYYGGKK.....",
    ".KBCBBK........KBBBBYYYYYGGDK....",
    "KBBBKK........KBAAAHGYYYGGGHK....",
    "KBKK.........KBAAAAHGGGGGGGHK....",
    ".K..........KBAAAAAHHGGGGGHHK....",
    "...........KBAAABBBBHHGGGHHDK....",
    "...........KBAABBKDWBHHHHHCBK....",
    "...........KBAABKDWABBHHHCBCBK...",
    "...........KBABKDWAAABBCCCBCBK...",
    "............KABDWAAAABCCCBCCCBK..",
    "............KBBWAAAADBCCCBBCCBK..",
    ".........KKKKBWAAAADDBCCBKBCCBK..",
    "........KGGHDBAAAADDBBCCBKBBCCBK.",
    "........KGGGGAAAADDBBCCBK.KBCCBK.",
    "........KYYYGGAADDBCCCBBK.KBCCBK.",
    ".......KYYYKYGGDDBCCBBKK...KBCCBK",
    "......KHGYKKKGGHBBKKKK.....KBCCBK",
    "......KHGKKKKKGHHK........KBCCCBK",
    "......KHHGKKKGHHGHK.......KBCCBK.",
    ".......KHHGKGHHGGGHK.....KBCCCBK.",
    "........KHHHHHKHGGHK.....KBCCBK..",
    ".........KHHHK.KHHHK....KBCCCBK..",
    "..........KKK...KKK.....KBCCBK...",
    ".......................KBCCBBK...",
    ".......................KBBBKK....",
    "......................KBBKK......",
    ".......................KK........"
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
    const k = (t + 23) % 60;
    const pull = Math.max(0, Math.min(1, (k - 8) / 7, (52 - k) / 20));
    const x = Math.round((pull - 1) * 17), y = Math.round((1 - pull) * 12);
    paint(coil);
    const rope = (radius, color) => {
      for (let j = 0; j <= 24; j++) {
        const u = j / 24;
        const rx = Math.round(21 + (13 + x) * u + (1 - pull) * 12 * Math.sin(Math.PI * u));
        const ry = Math.round(44 + (y - 22) * u);
        disk(rx, ry, radius, color);
      }
    };
    rope(3, "K");
    rope(2, "O");
    rope(1, "G");
    tilt(hook, 34, 22, .35 * (pull - 1), x, y);
    if (k > 14 && k < 20) shine(46, 7, 2);
    return canvas;
  };
})();
return grapnel_16bit;
},
function(){
const fruitcrepe_16bit = (() => {
  // いちごのクレープ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", m: "#981859", r: "#de4180", p: "#ff90b5",
    u: "#ffcedc"
  };

  const cone = { x: 1, y: -1, rows: [
    "................KKKK.......KK................",
    "...............KVVVVKKKKKKKVVK...............",
    "................KVVVVVVVVVVVVKKKKKKK.........",
    "................KMMVVVVVVVVVVKGGIIIOK........",
    ".......KKKK...KKKMRRRVVVVVVVKGIIFFFIIK.......",
    ".....KKGGGOKKKCCMRRRRRRRRVVVGIFFFFFFFIK......",
    "....KGYYFFFGOWWWMRRFFRRRRRRRMFFFYYYFFFIK.....",
    "...KGYFFFFFFFOWMRRRFFRRRRRRRMFFYYYYYFFIOK....",
    "...KYFFFYYYFFFWMRRRRRRRRRRRMIFFYYYYYFFIOK....",
    "..KGYFFYYYYYFFOMMRRRRRRYYRRMFFYYOOOYYFFIHK...",
    "..KGYFFYYOOYFFOMMRRRRRRYYRMIFFYYOOOYYFFIHK...",
    "..KGFFYYYOOYYFFHMRRIIRRRRRMIFFYYOOOYYFFIHK...",
    ".KCGFFYYYOOYYFFHMMRIIRRRRMHGIFFYYYYYFFIOHAK..",
    ".KCGFFYYYOOYYFFHMMRRRRRRRMHOIFFYYYYYFFIOHAK..",
    ".KCHGFFYYYYYFFOHMMMRRRRRMWWHIFFFYYYFFFIHAASK.",
    "KCCHGFFYYYYYFFOHWMMMRRRRMWWHHIFFFFFFFIHHAASK.",
    "KSCCHFFFYYYFFFHWWWCMMMRMCWWWHHIIFFFIIHHCAASK.",
    "KSCCHOFFFFFFFOHCCCCAMMMMAACCCHHOIIIOHHCCAASK.",
    "KSCCCHOOFFFOOHAAAAAAAIMIAAAAAAHHHHHHHCCAAASJK",
    ".KACCHHHOOOHHHAAAAIIIIIIISAAAACCHHHCCCAAASOJK",
    ".KSACCHHHHHHHAAASIIIIIIIISSACCCCCCCCCAAASSJK.",
    ".KSSAACCHHHAAAASSIIIIIIIIISAAACCCCCAAAAASOJK.",
    "KJOSSAAAAAAAAASSIIIIIIIIIISSSAAAAAAAAASSSJK..",
    "KJOOSSSAAAAASSSIIIIIIIIIIIISSSSAAAAASSSSOJK..",
    ".KJOOSSSSSSSSSIIIIIIIIIIIIIIISSSSSSSSSOOJK...",
    ".KJOOOIISSSIIIIIIIIIIIIIIIIIIIISSSSSIOOOJK...",
    "..KJOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOJK....",
    "..KJJOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOJK....",
    "...KJOOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOJK.....",
    "....KJOOOIIIIIIIIIIIIIIIIIIIIIIIIIIOOOJK.....",
    "....KJJOOIIIIIIIIIIIIIIIIIIIIIIIIIIOOJK......",
    ".....KJOOOIIIIIIIIIIIIIIIIIIIIIIIIOOOJK......",
    "......KJOOOIIIIIIIIIIIIIIIIIIIIIIIOOJK.......",
    "......KJJOOOIIIIIIIIIIIIIIIIIIIIIOOOJK.......",
    ".......KJOOOIIIIIIIIIIIIIIIIIIIIIOOJK........",
    ".......KJJOOOIIIIIIIIIIIIIIIIIIIOOOJK........",
    "........KJJOOOIIIIIIIIIIIIIIIIIIOOJK.........",
    ".........KJOOOOIIIIIIIIIIIIIIIIOOOJK.........",
    ".........KJJOOOOIIIIIIIIIIIIIIIOOJK..........",
    "..........KJJOOOIIIIIIIIIIIIIIOOOJK..........",
    "...........KJOOOOIIIIIIIIIIIIIOOJK...........",
    "...........KJJOOOOIIIIIIIIIIIOOOJK...........",
    "............KJJOOOOIIIIIIIIIIOOJK............",
    "............KJJOOOOIIIIIIIIIOOOJK............",
    ".............KJJOOOOIIIIIIIIOOJK.............",
    "..............KJJOOOOIIIIIIOOOJK.............",
    "..............KJJOOOOOIIIIIOOJK..............",
    "...............KJJOOOOIIIIOOOJK..............",
    "................KJJOOOOIIIOOJK...............",
    "................KJJOOOOOIOOOJK...............",
    ".................KJJOOOOOOOJK................",
    ".................KJJJJJJJJJJK................",
    "..................KJJJJJJJJK.................",
    "...................KKKKKKKK.................."
  ] };

  const cream = { x: 16, y: 2, rows: [
    "...........S...........",
    ".........SSCS..........",
    "........SCWCS..........",
    "......SSCWWCS..........",
    ".....SCCWWWCS..........",
    "....SCCWWWWS...........",
    "....SCWWWWCSS..........",
    "....SCWWWWCCCSS........",
    "....SCWWWWCCWCCS.......",
    "....SCWWWWWCCWCCS......",
    "...SWCWWWWWWCCCCCS.....",
    "..SWWCWWWWWWWCCCCSS....",
    "..SWWCWWWWWWWWCCCAAS...",
    "..SWWWWWWWWWWWWWCAAAS..",
    ".SCAWWWWWWWWWWWCCACAS..",
    ".SCCAWWWWWWWWWCCACCAAS.",
    ".SCCAAWWWWWWWCCAACCAAS.",
    "SSCCCAAACCCCCAAACCCAASS",
    "SSCCCCAAAAAAAAACCCCAASS",
    "SSACCCCCCAAACCCCCCAAASS",
    ".SSACCCCCCCCCCCCCAAASS.",
    ".SSAACCCCCCCCCCCAAAASS.",
    "..SSAAACCCCCCCAAAAASS..",
    "..SSSSAAAAAAAAAAASSSS..",
    "...SSSSSAAAAAAASSSSS...",
    ".....SSSSSSSSSSSSS.....",
    "......SSSSSSSSSSS......",
    ".........SSSSS........."
  ] };

  const berry = { x: 9, y: 8, rows: [
    "........KK.........",
    "......KKMMKK.......",
    ".....KMMRMMMKK.....",
    "...KKMMRPRRMMMKK...",
    "..KMMRRPuPPRRMMMK..",
    ".KMMRRPPuuPPPRRMK..",
    ".KMRRPPuuuuFFPRMMK.",
    ".KMRPPPuuuuFFPRRMK.",
    ".KMRYYuuuuuuPPRRMK.",
    "KMMRYYuuuuuuPPRRMK.",
    "KMRRPPPuuuuPPPRRRMK",
    "KMRRPPPuuuuPPYYRRMK",
    "KMRRRFFPuuuPPYYRMK.",
    ".KMRRFFPuuuPRRRMK..",
    "..KMRRPPPuPRRRMK...",
    "...KMRRPPuRRRMK....",
    "....KMMRPRRRMMK....",
    ".....KMMRRRMMK.....",
    "......KMMRMMK......",
    ".......KMMMK.......",
    "........KMK........",
    ".........K........."
  ] };

  const paper = { x: 1, y: 15, rows: [
    "..........................................KK.",
    "........................................KKOOK",
    "......................................KKOOOOK",
    ".KK.................................KKOOOOOK.",
    "KOOKK.............................KKOOOTTOOK.",
    ".KOOOKK.........................KKOOOTTTOOK..",
    ".KOTFFFKK....................KKKOOTTTTTTOOK..",
    "..KOFFFFFKKK...............KKOOOTJJJIITOOK...",
    "..KOTTFFFFFOKK...........KKOOOTJJJJJITTOOK...",
    "...KOTTIFFFFFOKK.......KKOOTTJJJJJIIITOOK....",
    "...KOOTTIIFFFFFFKK...KKOOTTJJJJJIIIITTOOK....",
    "....KOTTTIIIFFFFFFKKKOTTJJJJJJIIIIIITOOK.....",
    "....KOOTTTIIIIIFFFFFTTJJJJJJIIIIIIITTOOK.....",
    ".....KOOTTTIIIIIIFFFJJJJJIIIIIIIIIITOOK......",
    ".....KOOTTTTIIIIIIJJJJJIIIIIIIIIIITmmOK......",
    "......KOOTTTTIIIIIJJJIIIIIIIIIIIImmmmK.......",
    "......KOOmmTTTIIIIIIIIIIIIIIIImmmrrmOK.......",
    ".......KOOrrmmTIIIIIIIIIIIIImmmrrrrmOK.......",
    "........KOmrpprmmIIIIIIIImmmrrrrrrmOK........",
    "........KOOrrppprmmmIIImmrrrrrrrrrmOK........",
    ".........KOmrppppprrmmmrrrrpprWWWmmK.........",
    ".........KOOrrWWpppprrrpppppWWWWWmOK.........",
    "..........KOmrWWWWpppppppWWWWWWrmmK..........",
    "..........KOOrrWWWWWpppWWWWWWrrrmOK..........",
    "...........KOmrppWWWWWGGGWprrrrrmK...........",
    "...........KOOrrpppWWYYYGGprrrrmmK...........",
    "............KOmrppppHYYYGGHrrrrmK............",
    "............KOOmrpppHYYYGGHrrrmmK............",
    ".............KOmrpppHHGGGHHrrrmK.............",
    ".............KOOmrpppHHHHHrrrrmK.............",
    "..............KOmrppppHHHrrrrmK..............",
    "..............KOOmrpppppprrrrmK..............",
    "...............KOmrrpppprrrrmmK..............",
    "................KOmrrrpprrrrmK...............",
    ".................KmrrrrrrrrmmK...............",
    "..................KmrrrrrrrmK................",
    "..................KmmmmmmmmmK................",
    "...................KKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    const dip = Math.pow(.5 - .5 * Math.cos(a), 2);
    paint(cone);
    paint(cream, Math.round(dip), 2 - Math.round(5 * dip));
    tilt(berry, 17, 19, .21 * dip, Math.round(2 * dip), Math.round(7 * dip));
    paint(paper);
    return canvas;
  };
})();
return fruitcrepe_16bit;
},
function(){
const cementmixer_16bit = (() => {
  // ミキサー車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const chassis = { x: 4, y: 7, rows: [
    ".................................KKKKKKKKKKK........",
    "................................KDBBBBBBBBBDK.......",
    "...............................KDCCCCCCCCCCCDK......",
    "..............................KDDDBBBBBBBBBDDK......",
    "..............................KDaDDDDDDDDDDDaDK.....",
    "..............................KDabbbbbbbbbbaaaK.....",
    "..............................KDacccccccccbbaaDK....",
    "..............................KDaccDDDDDDDDDaaaK....",
    "..............................KDaccDnnnnnnnDDaaDK...",
    "..............................KDaccDnnnnnnddDbaaDK..",
    "..............................KDaccDnnnnndddDDaaDK..",
    "..............................KDaccDnnnndddddDbaaDK.",
    "..............................KDaccDnnnddddddDDbaDK.",
    "..............................KDaccDnnddddddddDbaaDK",
    "..............................KDaccDddddddddddDDbaDK",
    "....K.........................KDaccDdddddddddddDbaDK",
    "...KVKK.......................KDaccDDDDDDDDDDDDDDaDK",
    "...KVVVKK..........KKKKKKKKK..KDacKKKKccccbbbbbbbaDK",
    "...KVVVVVKKKKKKKKKKVVVVVVVVVK.KDacccccccbbbbbbbbbaDK",
    "...KVVVVVVVVVVVVVVVVVVVVVVVVVKKDaccWWWWWWWWWWWWWWaDK",
    "...KVVVVVVVVVVVVVVVVVVVVVVVVVVKDaccWWWWWWWWWWWWWWaDK",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVVVVVDacbbbbbbbbbbbbbbbaDK",
    "..KVVOOOOOOOOOOOOOOOOOOOOOOOOOODabbbbbbDDDDDbbbGGGDK",
    ".KDVVODDDDDOOOOOOOODDDDDOOOOOOODabbbbDBBBBBDDDGGGGGK",
    "KKBVBBBBBBBDOOOOOBBBBBBBDOOOOOODaaaaBBBBBBBBBDDGGGGK",
    "KKBBBBBBBBBBDOOOBBBBBBBBBDOOOOOVBDaBBBBBAAABBBDKGGDK",
    "KKBBBBBAAABBDDBBBBBBAAABBDDVVVVVBBBBBBBCCCAABBDDaaDK",
    "KKBBBBCCCAABBDBBBBBCCCAABBDVVVVVBBBBBBCCCDCAABBDDDDK",
    ".KBBBBCCDAABBDKBBBBCCDAABBDKDDDDDDBBBBACDDDAABBDKKK.",
    ".KBBBBCDDDABBDKBBBBCDDDABBDKKKKKKKBBBBADDDDDABBDKK..",
    ".KKBBBBADABBDDKKBBBBADABBDDKKKKKKKKBBBBADDDABBDDKK..",
    "..KBBBBBBBBBDKKKBBBBBBBBBDKK......KBBBBBADABBBDKK...",
    "..KKBBBBBBBDKKKKKBBBBBBBDKKK......KKBBBBBBBBBDDKK...",
    "...KKKDDDDDKKK..KKKDDDDDKKK.......KKKDBBBBBDDDKKK...",
    "....KKKKKKKKK....KKKKKKKKK.........KKKKDDDDDKKKK....",
    ".....KKKKKKK......KKKKKKK...........KKKKKKKKKKK.....",
    ".......KKK..........KKK..............KKKKKKKKK......",
    "........................................KKK........."
  ] };

  const drum = { x: 1, y: 0, rows: [
    "...........KKKK....................",
    "........KKKBBBBKKKKKK..............",
    "......KKBBBACCCBBBBBBKKKK..........",
    "...KKKBBBACBBWWCCCCCCBBBBK.........",
    ".KKBBBSACCBBBWWWWWWWCCCCBBKK.......",
    "KBBBSACCWBBBWWWWWWWWWWWCCABBK......",
    "KBSACCWBBBBWWWWWWWWWWWWWCWBBBK.....",
    "KBSAACBBBBWWWWWWWWWWWWWWWBBBABKK...",
    "KBSSABBBWWWWWWWWWWWWWWWWWBBCCABBK..",
    ".KSSBBBCCWWWWWWWWWCCCCCWBBBWCCCABK.",
    ".KBSBBACCCCWWWWWCCCCCCWCBBCCCCCCABK",
    ".KBSSAAACCCCWWCCCCCCCCWBBBCCCCCCABK",
    ".KBSSSAAACCCCCCCCCCCCWBBBCCCCCCAABK",
    ".KBSSSAAAACCCCCCCCCCWCBBCCCCCCCASBK",
    "..KBSSSAAAACCCCCCCCCWBBBCCCCCCAASBK",
    "...KBSSAAAACCCCCCCCWCBBCCCCCCCAASBK",
    "...KBBSSAAAACCCCCCCWBBBCCCCCCAAASBK",
    "....KBBSAAAAACCCCCWBBBCCCCCCCAASSBK",
    ".....KBSSAAAAAACCWCBBCCCCCCCAAASSBK",
    "......KBSAAAAAAAAWBBBCCCCCCAAASSSBK",
    "......KBBSAAAAAAWBBBCCCCCAAAASSSBK.",
    ".......KBBSSAAAWABBAACCAAAAAASSSBK.",
    "........KBBSSSAWBBBAAAAAAAAASSSBK..",
    ".........KBBBSWSBBAAAAAAAAASSSBBK..",
    "..........KKBBBBBBSSSSSSSSSSSSBK...",
    "............KKBBBSSSSSSSSSSSSBBK...",
    "..............KKBBSSSSSSSSSBBBK....",
    "................KKBBSSSBBBBKKK.....",
    "..................KKBBBKKKK........",
    "....................KKK............"
  ] };

  const chute = { x: -1, y: 12, rows: [
    ".KKKKK..........",
    "KDDDDDK.........",
    "KDSSSSDK........",
    "KDWWSSSDK.......",
    "KDWWWSSSDK......",
    "KDSWWWWSSDKKK...",
    "KDDSWWWWSDGGGK..",
    ".KDDSSWWWYYYGGK.",
    "..KDDSSWHYYYGGHK",
    "...KDDDSHYYYGGHK",
    "....KKDDHHGGGHHK",
    "......KDDHHHHHK.",
    ".......KDDHHHK..",
    "........KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    paint(chassis);
    drum.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = drum.x + i, y = drum.y + j;
        let color = row[i];
        const stripe = (x - .58 * y - .016 * (y - 14) ** 2 + 96 + t) % 12;
        if (stripe < 5 && x > 6 && x < 32 && "SACW".includes(color)) {
          color = color === "W" ? "G" : color === "C" ? "T" : "O";
        }
        dot(x, y, color);
      }
    });
    const lower = Math.max(0, Math.min(1, (t - 8) / 10, (40 - t) / 12));
    tilt(chute, 10, 21, -1.1 * lower);
    return canvas;
  };
})();
return cementmixer_16bit;
},
function(){
const pinecone_16bit = (() => {
  // 森の松ぼっくり　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const core = { x: 0, y: 3, rows: [
    ".......................K...........................",
    "......................KHK..........................",
    ".....................KHHHK.........................",
    "....................KHHHHHK........................",
    "...................KHHHHHHHK.......................",
    ".........K.........KHHHHHHHHK......................",
    "........KVK.......KHHHHHHHHHHK.....................",
    "........KVVK.....KHHHHHHHHHHHHK....................",
    "........KVVK....KHHHHHHHHHHHHHHK...................",
    ".........KVVK...KHHHHHHHHHHHHHHK...................",
    ".........KVVK..KHHHHHHHHHHHHHHHHK..................",
    ".........KVVVK.KHHHHHHHHHHHHHHHHK..................",
    ".K.......KVVVKKHHHHHHHHHHHHHHHHHHK.................",
    "KVK.......KVVVKHHHHHHHHHHHHHHHHHHK.................",
    "KVVK......KVVVVHHHHHHHHHHHHHHHHHHK.................",
    ".KVVK.....KVUUHHHHHHHHHHHHHHHHHHHHK................",
    ".KVVK.....KVUUHHHHHHHHHHHHHHHHHHHHK................",
    ".KVVVK.....KUHHHHHHHHHHHHHHHHHHHHHHK......K........",
    "..KVVVK....KVHHHHHHHHHHHHHHHHHHHHHHK.....KVK.......",
    "..KVVVVK...KVHHHHHHHHHHHHHHHHHHHHHHK....KVK........",
    "..KVVVVK...KHHHHHHHHHHHHHHHHHHHHHHHHK.KKVVK........",
    "...KVUVVK..KHHHHHHHHHHHHHHHHHHHHHHHHKKVVVK.......K.",
    "...KVVUVVKKHHHHHHHHHHHHHHHHHHHHHHHHHHVVVVK.....KKVK",
    "....KVUVVVKHHHHHHHHHHHHHHHHHHHHHHHHHHVVVK.....KVVK.",
    "....KVVUVVKHHHHHHHHHHHHHHHHHHHHHHHHHHVUUK...KKVVVK.",
    "....KVVVUVVHHHHHHHHHHHHHHHHHHHHHHHHHHUUUK..KVVVVK..",
    ".....KVVUVVHHHHHHHHHHHHHHHHHHHHHHHHHHUUK.KKVVVLK...",
    ".....KVVVUVVHHHHHHHHHHHHHHHHHHHHHHHHUUUKKVVVVLVK...",
    ".....KVVNNUVHHHHHHHHHHHHHHHHHHHHHHHHUUKVVVVVLUK....",
    "......KVNNUVHHHHHHHHHHHHHHHHHHHHHHHHUKVVVVLLUUK....",
    "......KVVNNUHHHHHHHHHHHHHHHHHHHHHHHHVVVVVLUUUK.....",
    ".......KVVNNHHHHHHHHHHHHHHHHHHHHHHHHVVVVLUUVK......",
    "........KVVNHHHHHHHHHHHHHHHHHHHHHHHHVVULUUVK.......",
    ".........KKVNHHHHHHHHHHHHHHHHHHHHHHVVUUUUVK........",
    "...........KVHHHHHHHHHHHHHHHHHHHHHHVUUUVVVK........",
    "............KHHHHHHHHHHHHHHHHHHHHHHUUUVVVK.........",
    "............KHHHHHHHHHHHHHHHHHHHHHHUUVVVK..........",
    ".............KHHHHHHHHHHHHHHHHHHHHUVVVVVK..........",
    "..............KHHHHHHHHHHHHHHHHHHUVVVVVK...........",
    "...............KHHHHHHHHHHHHHHHHUVVVVKK............",
    "................KKHHHHHHHHHHHHHVVVVKK..............",
    "..................KHHHHHHHHHHHVVVKK................",
    "...................KHHHHHHHHHVVKK..................",
    "....................KKHOOHHHVKK....................",
    ".....................KHOOHHHK......................",
    ".....................KOOOHHHK......................",
    ".....................KOOHHHK.......................",
    ".....................KOOHHHK.......................",
    ".....................KHHHHHK.......................",
    ".....................KHHHHHK.......................",
    ".....................KHHHHHK.......................",
    "......................KKKKK........................"
  ] };

  const tip = { x: 18, y: -1, rows: [
    ".......KKK...",
    "...KKKKjjjK..",
    "..KjHOOHHjjK.",
    "..KjIITOOJjK.",
    ".KjOTTTOOOHjK",
    ".KOTTTOOOOHjK",
    "KjHTTOOOJJjK.",
    "KjjHJJJJJHjK.",
    ".KjHJJJJJHjK.",
    ".KjjHJJJHjK..",
    "..KjjHJHHjK..",
    "..KjjHHHjK...",
    "...KjjHjjK...",
    "....KjjjK....",
    ".....KjK.....",
    "......K......"
  ] };

  const crown = { x: 11, y: 7, rows: [
    "..............KKK..........",
    "..........KKKKjjjK.........",
    ".......KKKjHOOHHjjK..KKK...",
    "...KKKKjjjjIITOOJjKKKjjjK..",
    "..KjHOOHHjOTTTOOOjHOOHHjjK.",
    "..KjIITOOOTTTOOOOjIITOOJjK.",
    ".KjOTTTOjHTTOOOJjOTTTOOOHjK",
    ".KOTTTOOjjHJJJJJOTTTOOOOHjK",
    "KjHTTOOOJjHJJJJjHTTOOOJJjK.",
    "KjjHJJJJJjjHJJJjjHJJJJJHjK.",
    ".KjHJJJJJHjjHJHHjHJJJJJHjK.",
    ".KjjHJJJHjjjHHHjjjHJJJHjK..",
    "..KjjHJHHjKjjHjjKjjHJHHjK..",
    "..KjjHHHjK.KjjjKKjjHHHjK...",
    "...KjjHjjK..KjK..KjjHjjK...",
    "....KjjjK....K....KjjjK....",
    ".....KjK...........KjK.....",
    "......K.............K......"
  ] };

  const middle = { x: 8, y: 16, rows: [
    "..............KKK...KKK..........",
    "..........KKKKjjjKKKjjjK.........",
    ".......KKKjHOOHHjHOOHHjjK..KKK...",
    "...KKKKjjjjIITOOjIITOOJjKKKjjjK..",
    "..KjHOOHHjOTTTOjOTTTOOOjHOOHHjjK.",
    "..KjIITOOOTTTOOOTTTOOOOjIITOOJjK.",
    ".KjOTTTOjHTTOOjHTTOOOJjOTTTOOOHjK",
    ".KOTTTOOjjHJJJjjHJJJJJOTTTOOOOHjK",
    "KjHTTOOOJjHJJJJjHJJJJjHTTOOOJJjK.",
    "KjjHJJJJJjjHJJJjjHJJJjjHJJJJJHjK.",
    ".KjHJJJJJHjjHJHHjjHJHHjHJJJJJHjK.",
    ".KjjHJJJHjjjHHHjjjHHHjjjHJJJHjK..",
    "..KjjHJHHjKjjHjjKjjHjjKjjHJHHjK..",
    "..KjjHHHjK.KjjjK.KjjjKKjjHHHjK...",
    "...KjjHjjK..KjK...KjK..KjjHjjK...",
    "....KjjjK....K.....K....KjjjK....",
    ".....KjK.................KjK.....",
    "......K...................K......"
  ] };

  const low = { x: 5, y: 23, rows: [
    "....................KKK................",
    "................KKKKjjjK...............",
    ".............KKKjHOOHHjjK..KKK.........",
    ".......KKKKKKjjjjIITOOJjKKKjjjK..KKK...",
    "...KKKKjjjHOOHHjOTTTOOOjHOOHHjjKKjjjK..",
    "..KjHOOHHjIITOOOTTTOOOOjIITOOjHOOHHjjK.",
    "..KjIITOjOTTTOjHTTOOOJjOTTTOOjIITOOJjK.",
    ".KjOTTTOOTTTOOjjHJJJJJOTTTOOjOTTTOOOHjK",
    ".KOTTTOjHTTOOOJjHJJJJjHTTOOOOTTTOOOOHjK",
    "KjHTTOOjjHJJJJJjjHJJJjjHJJJjHTTOOOJJjK.",
    "KjjHJJJJjHJJJJJHjjHJHHjHJJJjjHJJJJJHjK.",
    ".KjHJJJJjjHJJJHjjjHHHjjjHJJJjHJJJJJHjK.",
    ".KjjHJJJHjjHJHHjKjjHjjKjjHJHjjHJJJHjK..",
    "..KjjHJHHjjHHHjK.KjjjKKjjHHHjjjHJHHjK..",
    "..KjjHHHjKjjHjjK..KjK..KjjHjjjjHHHjK...",
    "...KjjHjjKKjjjK....K....KjjjKKjjHjjK...",
    "....KjjjK..KjK...........KjK..KjjjK....",
    ".....KjK....K.............K....KjK.....",
    "......K.........................K......"
  ] };

  const base = { x: 8, y: 32, rows: [
    "..............KKK...KKK..........",
    "..........KKKKjjjKKKjjjK.........",
    ".......KKKjHOOHHjHOOHHjjK..KKK...",
    "...KKKKjjjjIITOOjIITOOJjKKKjjjK..",
    "..KjHOOHHjOTTTOjOTTTOOOjHOOHHjjK.",
    "..KjIITOOOTTTOOOTTTOOOOjIITOOJjK.",
    ".KjOTTTOjHTTOOjHTTOOOJjOTTTOOOHjK",
    ".KOTTTOOjjHJJJjjHJJJJJOTTTOOOOHjK",
    "KjHTTOOOJjHJJJJjHJJJJjHTTOOOJJjK.",
    "KjjHJJJJJjjHJJJjjHJJJjjHJJJJJHjK.",
    ".KjHJJJJJHjjHJHHjjHJHHjHJJJJJHjK.",
    ".KjjHJJJHjjjHHHjjjHHHjjjHJJJHjK..",
    "..KjjHJHHjKjjHjjKjjHjjKjjHJHHjK..",
    "..KjjHHHjK.KjjjK.KjjjKKjjHHHjK...",
    "...KjjHjjK..KjK...KjK..KjjHjjK...",
    "....KjjjK....K.....K....KjjjK....",
    ".....KjK.................KjK.....",
    "......K...................K......"
  ] };

  const seed = { x: 32, y: 23, rows: [
    "........HHHHH.",
    ".......HOOOOOH",
    "......HOIIIIOH",
    ".....HOIIIIIOH",
    "....HOOIIIIOH.",
    "....HOIIIIIOH.",
    "..HHOIIIIIOOH.",
    ".HOOOIIIOOOH..",
    ".HOOOIOOOOH...",
    "HHOOOHOOOH....",
    "HHOOOHOHH.....",
    "HHOOOHH.......",
    ".HHHHH........",
    "..HHH.........",
    "...H.........."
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
    const k = (t + 36) % 72;
    paint(core);
    [tip, crown, middle, low, base].forEach((part, i) => {
      const spread = Math.max(0, Math.min(1, (k - 26 + 5 * i) / 9, (70 - k - 3 * i) / 9));
      const h = part.rows.length;
      const lift = Math.round(3 * spread);
      for (let j = -lift; j < h; j++) {
        const v = Math.floor((j + lift) * h / (h + lift));
        const row = part.rows[v];
        const width = 1 + (1 - v / h) * spread * .29;
        const half = Math.ceil(row.length * width / 2);
        for (let dx = -half; dx <= half; dx++) {
          const u = Math.round(24 + dx / width) - part.x;
          if (u >= 0 && u < row.length) dot(24 + dx, part.y + j, row[u]);
        }
      }
    });
    if (k >= 30 && k < 56) {
      const age = k - 30;
      tilt(seed, 36, 32, age * .29, 4 + Math.round(age * .41), Math.round(age * .64 - 6 * Math.sin(age * .24)));
    }
    return canvas;
  };
})();
return pinecone_16bit;
},
function(){
const handplane_16bit = (() => {
  // 木工のかんな　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce"
  };

  const plane = { x: -1, y: 4, rows: [
    "....................KK............................",
    "..............KKKKKKDDK...........................",
    "........KKKKKKHHHDDCBDK...........................",
    ".......KHHHHHHDDBWWCBDDK..........................",
    ".......KHJJJDDBCCWWWCBDK..........................",
    "......KHHJTTTDDBCCWWCBDDK.........................",
    "......KHHJTTTDDBCCWWWCBDK.........................",
    "......KHJJJJJJDDBCCWWCBDDK........................",
    "......KHJJJJJJDDBCCWWWCBDK........................",
    ".....KHHJJJJJJJDDBCCWWCBDDK.......................",
    ".....KHHJOOJJJJDDBCCWWCBBDK.......................",
    "......KHHOOOJJJHDDBCCCCCBDK.......................",
    "......KHHJOOJJJJDDBBCCCCBBDK.........KKKKKK.......",
    ".......KHHOOOJJJHDDBCCCCCBDK.......KKOOOOOJKK.....",
    ".......KHHJOOJJJJDDBBCCCCBBDK.....KOTTTTTOOOJK....",
    "........KHHOOOJJJHDDBJJJCBBDK....KOTTTTTTTOOOJK...",
    "........KHHJOOJJJJOOOOOOOJBBDK...KOOTTTTTOOOOJHK..",
    ".........KHHOOOJJJOOOAAAOJJBDK...KOOOOOOOOOOOJHK..",
    ".........KHHJOOJJOOOCWWAAOJBBK...KHOOOOOOOOOJHHK..",
    ".........KHHJOOJJOOBCWWAABJHBDK...KHHOOOOOJHHHK...",
    "........KHHJJJJJJOOBCCCAABJHBBK....KHHHHHHHHHK....",
    ".......KKHHJJJJJJHOBBAAABBJHBBDKKKKKKHOHHHOJHK....",
    ".....KKHHHJJJJJJJJOOBBBBBJHBBBBHHHHHHHOOOOOJHK....",
    "...KKHHHJHJJJJJJJJHHHBBBHHHBBBBDJJJJJHJOOOJJHK....",
    "..KHHHJTHJJJJJJJJJJHHHHHHHBBBBBBTTTTTTHJJJJHHHK...",
    ".KHHJJTTHHHHHHHHHHHHHHHHDBBBBBBBDTTTTTTHHHHTHHHK..",
    ".KHJJTTTTTTTTTHHHHHHHTTDDDDDDDDDDTTTTTTTTTTTTJHHK.",
    ".KHJTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITJHHK",
    ".KHJTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTJHK",
    ".KHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHK",
    ".KHJTTTTTTTTOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTJHK",
    "..KJTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOTTTJHK",
    "..KJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJHK",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "..KJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    ".KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDHK",
    "KDWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDK",
    "KDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK",
    "KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 27) % 48;
    const stroke = Math.max(0, Math.min(1, (k - 4) / 22, (46 - k) / 8));
    const shift = Math.round(stroke * 7);
    paint(plane, shift);
    const end = Math.round(70 * Math.max(0, Math.min(1, (k - 4) / 24)));
    const start = Math.max(0, (k - 32) * 7);
    function shaving(radius, color) {
      for (let j = start; j < end; j++) {
        const a = (j - 12) * .143;
        const r = 9 - .117 * (j - 12);
        const x = j < 12 ? 28 + Math.round(j * .42) : 33 + Math.round(r * Math.sin(a));
        const y = j < 12 ? 29 - j : 8 + Math.round(r * Math.cos(a));
        disk(x + shift, y, radius, color);
      }
    }
    shaving(3, "H");
    shaving(2, "T");
    shaving(1, "F");
    return canvas;
  };
})();
return handplane_16bit;
},
function(){
const criticalgem_16bit = (() => {
  // 会心の一撃　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", a: "#202e63"
  };

  const target = { x: 2, y: 1, rows: [
    "......................KKK......................",
    ".....................KKKKK.....................",
    "....................KKKMKKK....................",
    "...................KKKMMMKKK...................",
    "..................KKKMMRMMKKK..................",
    ".................KKKMMRPRMMKKK.................",
    "................KKKMMRPRREMMKKK................",
    "...............KKKMMRRPRRREMMKKK...............",
    "..............KKKMMRRPRRRREEMMKKK..............",
    ".............KKKMMRRPRRMRRREEMMKKK.............",
    "............KKKMMRRPRRMMMRREEEMMKKK............",
    "...........KKKMMRRPPRMMMMMRREEEMMKKK...........",
    "..........KKKMMRRWWRMMMRMMMRREEEMMKKK..........",
    ".........KKKMMRRWWWMMMRRRMMMREEEEMMKKK.........",
    "........KKKMMERWWWMMMRRRRRMMMREEEEMMKKK........",
    ".......KKKMMERWWWMMMRRRRRRRMMMEEEEEMMKKK.......",
    "......KKKMMERWWWRMMRRRRYRRRRMMMEEEEEMMKKK......",
    ".....KKKMMERWWWPMMRRRRYYYRRRRMMREEEEEMMKKK.....",
    "....KKKMMERWWWPMMMRRRYYYYYRRRMMMEEEEEEMMKKK....",
    "...KKKMMERWWWPMMMRRRYYYYYYYRRRMMMEEEEEEMMKKK...",
    "..KKKMMERWWWPMMMRRRRYYYEYYYRRRRMMMEEEEEEMMKKK..",
    ".KKKMMERRWWPMMMRRRRYYYEEEYYYRRRRMMMEEEEEEMMKKK.",
    "KKKMMERRPPPMMMRRRRYYYEEEEEYYYRRRRMMMEEEEEEMMKKK",
    "KKMMERRPPPMMMRRRRYYYEEEEEEEYYYRRRRMMMEEEEEEMMKK",
    "KKKMMERRRRRMMMRRRRYYYEEEEEYYYRRRRMMMEEEEEEMMKKK",
    ".KKKMMERRRRRMMMRRRRYYYEEEYYYRRRRMMMEEEEEEMMKKK.",
    "..KKKMMERRRRRMMMRRRRYYYEYYYRRRRMMMEEEEEEMMKKK..",
    "...KKKMMERRRRMMMMRRRYYYYYYYRRRMMMMEEEEEMMKKK...",
    "....KKKMMERRRRMMMMRRRYYYYYRRRMMMMEEEEEMMKKK....",
    ".....KKKMMERRRRMMMRRRRYYYRRRRMMMEEEEEMMKKK.....",
    "......KKKMMERRRRMMMRRRRYRRRRMMMEEEEEMMKKK......",
    ".......KKKMMERRRRMMMRRRRRRRMMMEEEEEMMKKK.......",
    "........KKKMMERRRRMMMRRRRRMMMEEEEEMMKKK........",
    ".........KKKMMEERRRMMMRRRMMMREEEEEMKKK.........",
    "..........KKKMEEERRRMMMRMMMREEEEEMMKK..........",
    "...........KKMMEEERRMMMMMMMEEEEEMMKKK..........",
    "...........KKKMMEEERRMMMMMREEEEMMKKK...........",
    "............KKKMMEEERRMMMREEEEMMKKK............",
    ".............KKKMMEEERRMREEEEMMKKK.............",
    "..............KKKMMEEERRREEEMMKKK..............",
    "...............KKKMMEEEREEEMMKKK...............",
    "................KKKMMEEEEEMMKKK................",
    ".................KKKMMEEEMMKKK.................",
    "..................KKKMMEMMKKK..................",
    "...................KKKMMMKKK...................",
    "....................KKKMKKK....................",
    ".....................KKKKK.....................",
    "......................KKK......................"
  ] };

  const slash = { x: 1, y: -1, rows: [
    ".................................................a.",
    "................................................aBa",
    "..............................................aaCa.",
    ".............................................aBCa..",
    "............................................aCCa...",
    "..........................................aaCWWa...",
    ".........................................aBCWWWa...",
    "........................................aBCWWWa....",
    "......................................aaCCWWWa.....",
    ".....................................aBCCWWWa......",
    "....................................aBCCWWWa.......",
    "..................................aaBCCWWWa........",
    ".................................aBCCCWWWa.........",
    "................................aBCCCWWWa..........",
    "..............................aaBCCCWWWa...........",
    ".............................aBBCCCWWWa............",
    "............................aBCCCCWWWa.............",
    "..........................aaBCCCCWWWa..............",
    ".........................aBBCCCCWWWBa..............",
    "........................aBBCCCCWWWBa...............",
    "......................aaBCCCCCWWWBa................",
    ".....................aBBCCCCCWWWBa.................",
    "....................aBBCCCCCWWWBa..................",
    "...................aBBCCCCCWWWBa...................",
    "..................aBBCCCCWWWWBa....................",
    "..................aBCCCCWWWWBBa....................",
    ".................aBBCCCWWWCBBa.....................",
    "................aBBCCCWWWCBBa......................",
    "...............aBBCCCWWWCBBa.......................",
    "...............aBCCCWWWCBBa........................",
    "..............aBCCCWWWCBBa.........................",
    ".............aBCCCWWWCBaa..........................",
    "............aBBCCWWWBBa............................",
    "............aBCCWWWBBa.............................",
    "...........aBCCWWWBBa..............................",
    "..........aBCCWWWBaa...............................",
    ".........aBCCWWWBa.................................",
    "........aBCCWWWBa..................................",
    "........aCCWWWBa...................................",
    ".......aBCWWWaa....................................",
    "......aBCWWWa......................................",
    ".....aBCWWWa.......................................",
    ".....aCWWWa........................................",
    "....aCWWWa.........................................",
    "...aCCWWa..........................................",
    "..aBCCaa...........................................",
    "..aCBa.............................................",
    ".aCaa..............................................",
    "aCa................................................",
    ".a................................................."
  ] };

  const flare = { x: -4, y: -25, rows: [
    "....O....",
    "....G....",
    "...OGO...",
    "...GYO...",
    "...GYG...",
    "..OGYGO..",
    "..OGYGO..",
    ".OGGYGOO.",
    ".OGYYYOO.",
    ".OGYYYGO.",
    "OGGYYYGOO",
    "OGGYYYGOO",
    "OGGYYYOOO",
    ".GGYYYOO.",
    ".OGGYYOO.",
    ".OGGYOO..",
    ".OGOYOO..",
    "..OOOO...",
    "..OO....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const k = (t + 14) % 48;
    const hit = Math.max(0, Math.min(1, (k - 12) / 5, (42 - k) / 13));
    const offset = Math.round(hit * 5);
    target.rows.forEach((row, j) => {
      const y = target.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = target.x + i;
        const side = x + y < 50 ? -1 : 1;
        const edge = offset && (x + y === 49 || x + y === 50);
        if (row[i] !== ".") dot(x + side * offset, y + side * Math.round(hit * 2), edge ? "Y" : row[i]);
      }
    });
    if (k >= 14 && k <= 25) {
      const pulse = Math.round(4 * Math.sin((k - 14) * Math.PI / 11));
      for (let j = 0; j < 8; j++) {
        const a = j * Math.PI / 4 + .2;
        tilt(flare, 0, 0, a, 25 + Math.round(pulse * Math.sin(a)), 24 - Math.round(pulse * Math.cos(a)));
      }
      disk(25, 24, pulse + 2, "Y");
      shine(25, 24, pulse + 5, "W");
    }
    if (k >= 6 && k <= 17) {
      const head = (k - 6) * 7;
      slash.rows.forEach((row, j) => {
        if (j > head || j < head - 48) return;
        for (let i = 0; i < row.length; i++) dot(slash.x + i, slash.y + j, row[i]);
      });
    }
    return canvas;
  };
})();
return criticalgem_16bit;
},
function(){
const pipette_16bit = (() => {
  // 色を選択　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", a: "#202e63",
    b: "#2a56ae", c: "#258ee8"
  };

  const sample = { x: -2, y: 32, rows: [
    ".............KKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKQQQQQQQKKKKKKKK......",
    "....KKKKKKQQQQQQQQQQQQQQQKKKKK.....",
    "...KKKKQQQQQQXXXXXXXZQQQQQQQKKK....",
    "..KKKXQQQXXXXXXXXXXXXXXXZQQQQKKK...",
    ".KKKXQQXXXXWWXXXXXXXXXXXXXZZQQKKK..",
    ".KKXQQZXXXWWWXXXXXXXXXXXXXZZZQQKKK.",
    ".KKQQZXXWWWWXXXXXXXXXXXXXXXZZZQQKK.",
    "KKKQQZZWWWWXXXXXXXXXXXXXXXZZZZQQKKK",
    "KKQQQZZWWXXXXXXXXXXXXXXXXXZZZZQQQKK",
    "KKQXQQZZZXXXXXXXXXXXXXXXzzzZZQQZQKK",
    "KKQZXQQZZZZZZXXXXXXXzzzzzzzZQQZZQKK",
    "KKKQZXQQQQZZZZZZZZzzzzzzzQQQQZZQKKK",
    ".KKQQZZQQQQQQQZZZZzzzQQQQQQQZZQQKK.",
    ".KKKQQQZZZQQQQQQQQQQQQQQQZZZQQQKKK.",
    "..KKKQQQQZZZZZQQQQQQQZZZZZQQQQKKK..",
    "...KKKKQQQQQQZZZZZZZZZQQQQQQKKKK...",
    "....KKKKKKQQQQQQQQQQQQQQQKKKKKK....",
    "......KKKKKKKKQQQQQQQKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKK............."
  ] };

  const tube = { x: 14, y: -1, rows: [
    "..............................KKKK......",
    "..........................KKKKDDDDK.....",
    ".........................KDDDDaaaDDK....",
    "........................KDDabbbbbbDDK...",
    ".......................KDDabbbcCbbbaDK..",
    "......................KDDabbbcCcbbbaaDK.",
    ".....................KDDabbbcCcbbbbbaaDK",
    "....................KDDbbbccCcbbbbbaaaDK",
    "...................KDDbbbccccbbbbbaaaaDK",
    "..............KKKKKDDbbbcccbbbbbbaaaaaDK",
    ".............KSSBBKDbbbbccbbbbbbaaaaaDK.",
    ".............KSSSBBKabbbbbbbbbbbaaaaaDK.",
    ".............KBSSSBBKabbbbbbbbbaaaaaaDK.",
    ".............KBBSWWBBKabbbbbbbaaaaaaDDK.",
    ".............KKBBWWWBBKabbbbbaaaaaaDDK..",
    "..............KKBBWWWBBKabbbaaaaaaDDK...",
    "..............KBKBBWWWBBKabaaaaaaDDK....",
    ".............KBAAKBBWWWBBKaaaaaaDDK.....",
    "............KBAACWKBBWWWBBKaaaaDDDK.....",
    "...........KBAACWWWKBBWWSBBKaaDDDK......",
    "...........KAACWWWCCKBBSSSBBKDDDK.......",
    "..........KBACWWWCCCCKBBSSSBBKDK........",
    ".........KBACWWWCCCCCCKBBSSSBBKK........",
    "........KBACWWWCCCCCCAAKBBSSSBBKK.......",
    ".......KBACWWWCCCCCCAAABKBBSSSBBKK......",
    "......KBACWWWCCCCCCAAABKKKBBSSBBKK......",
    ".....KBACWWWCCCCCCAAABK..KKBBBBBKK......",
    "....KBACWWWCCCCCCAAABK....KKBBBBKK......",
    "...KBACWWWCCCCCCAAABK......KKKKKKK......",
    "..KBACWWWCCCCCCAABBK........KKKKK.......",
    "..KBAWWWCCCCCCAABBK.....................",
    ".KBACWWCCCCCCAABBK......................",
    ".KBACCCCCCCCAABBK.......................",
    ".KBACCCCCCCAABBK........................",
    "KBACCCCCCCABBKK.........................",
    "KBACCCCCCABBK...........................",
    ".KBAACCCABBK............................",
    "..KBAAABBBK.............................",
    "...KBBBKKK..............................",
    "....KKK................................."
  ] };

  const liquid = { x: 17, y: 17, rows: [
    "...............Z.....",
    "..............ZZX....",
    ".............ZZzzX...",
    "............ZZzzzXX..",
    "...........ZZzzzXXZZ.",
    "..........ZZzzzXXZZZZ",
    ".........ZZzzzXXZZZZ.",
    "........ZZzzzXXZZZZ..",
    ".......ZXzzzXXZZZZ...",
    "......ZXzzzXXZZZZ....",
    ".....ZXzzzXXZZZZ.....",
    "....ZXzzzXXZZZZ......",
    "...ZXzzzXXZZZZ.......",
    "..ZXzzzXXZZZ.........",
    "..XXzzXXZZZ..........",
    ".ZXXXXXZZZ...........",
    ".XXXXXZZZ............",
    "ZXXXXZZZ.............",
    ".ZZZZZZ..............",
    "..ZZZ................"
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
    const t = frame % 54;
    const k = (t + 30) % 54;
    const y = Math.round(6 * Math.max(0, Math.min(1, (k - 2) / 7, (30 - k) / 8)));
    paint(sample);
    paint(tube, 0, y);
    const fill = Math.round(20 * Math.max(0, Math.min(1, (k - 9) / 10, (42 - k) / 9)));
    for (let j = 0; j < liquid.rows.length; j++) {
      if (liquid.y + j <= 36 - fill) continue;
      const row = liquid.rows[j];
      for (let i = 0; i < row.length; i++) dot(liquid.x + i, liquid.y + j + y, row[i]);
    }
    if (k >= 35 && k < 45) {
      const u = k - 35;
      const v = 37 + Math.round(u * u / 14);
      disk(16, v, 3, "Q");
      disk(16, v, 2, "X");
      dot(15, v - 1, "W");
    }
    if (k >= 45 && k < 51) span(12, 42, 8, "z");
    return canvas;
  };
})();
return pipette_16bit;
}
]);
