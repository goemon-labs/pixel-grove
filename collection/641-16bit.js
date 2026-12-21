window.pixelBatch("641-16bit",[
function(){
const fieldmedic_16bit = (() => {
  // 救護隊の衛生兵　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", s: "#f39964", t: "#ffdab3"
  };

  const medic = { x: 0, y: -2, rows: [
    "................KKKKKKKKK................",
    "..............KKVVVVVVVVVKK..............",
    "............KKVVVNNUUUUNNVVKK............",
    "..........KKVNUUUUUUUUUUUNNVVKK..........",
    ".........KVNUUULLLLUUUUUUUUNNVVK.........",
    "........KVULLLLLLLLLLLUUUNNNUNNVK........",
    "......KKULLLLLLLLLLLUUUUNCCCNUNNVK.......",
    ".....KVULLYYLLLLUUUUUUUNCCCCCNNNNVK......",
    "....KVNLLYYYLUUUUUUUUUNCCCCCCCNNNVVK.....",
    "...KVNULYYYLLUUUUUUUUUNCCCCCCCNNNNVVK....",
    "...KVNLYYYLLUUUUUUUUUUNCCCCCCCNUNNVVK....",
    "..KVNLLYYLLUUUUUUUUUUUUNCCCCCNUUNNNVVK...",
    "..KVNUUUUUUUUUUUUUUUUUUUNCCCNUUUUNNVVK...",
    "..KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNK..",
    ".KNLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNK.",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNVK",
    ".KVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVK.",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK..",
    "...KHDDtttDVVDDDDDDDKKKDttttttDtKKKttsK..",
    "....KDtttttVVVDDDDtKKWWKtttttttKKWWKttK..",
    "....KtttstttVVDDDttKKWWKtttttttKKWWKttK..",
    "...KtttsssttVVVttttKKKKKtttttttKKKKKttK..",
    "...KttsssssttVVttttKKKKKtttttttKKKKKtK...",
    "...KtttssstttVVttttKNNNKtttttttKNNNKtK...",
    "....KtttstttDVVVPPPtKKKtttttttttKKKtK....",
    ".....KtttttDDtVPPPPPttttttttttttttttK....",
    "....KKNNNNNDssVVPPPttttttHHHHttttttK.....",
    "...KLLLLLUUNNHsVVttttttttttttttttKK......",
    "..KLLLLLLLUUNNHVVstttttttttttttsNK.......",
    ".KULLLLLLLUUUNNKKssssstttttsssUUNNK......",
    "KUUSAAAAAAAASUNHHHKKKsssssUUUUUUUNVK.....",
    "KUSWWWWWWWWWWSNVHHHIHHHUUUUUUUUUUNVK.....",
    "KUSACCCCCCCAASNVUHHHIIHHHUUUUUUUUNVK.....",
    "KVSSAAAAAsssSSNVUUHHHHIHHHUUUUUUUNVK.....",
    ".KVSSStttttttsVUUUUHHHHIHHHUUUUUUNVK.....",
    ".KVVUUtFFFFFtssUUUUUHHHHIHHHUUUUUNVK.....",
    "..KVVttFFFFFttsUUUUUUUHHHIIHHHUUUNVK.....",
    "...KVttFFFFFttsHUUUUUUUHHHHIHHHUNNVK.....",
    "....KtttttttttsHHHHHHHHHHHHHIHHHHHHK.....",
    "....KHtttttttssHHHHHHHHHGHHHHHHHHHHK.....",
    ".....KtttttttsHHHHHHHHHHGKKHHHHHHHHK.....",
    ".....KHHHsssHHHHHHHHHHHHGGGGHHHHHHHK.....",
    "......KHHHHHHHVVVVVVVVVVVVVVVVNVDKK......",
    ".......KKHHHNNNNNNNNNNNNNNNNNNVVDK.......",
    ".........KDVNNNNNNNNNNNNNNNNNVVDKKK......",
    "........KHHHHHHHHHVVVVVVVHHHHHHHHHHK.....",
    ".......KHOOOOOOOOOHDDDDDHOOOOOOOOOOHK....",
    "......KDJJJJJJJJJJHDKKKDJJJJJJJJJJJHDK...",
    "......KDJJJJJJJJJJHDK.KDJJJJJJJJJJJHDK...",
    "......KDJJJJJJJJJJHDK.KDJJJJJJJJJJJHDK...",
    "......KDJJJJJJJJJJHDK.KDJJJJJJJJJJJHDK...",
    "......KKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKK...",
    ".......KKDDDDDDDDDKK...KKDDDDDDDDDDKK....",
    ".........KKKKKKKKK.......KKKKKKKKKK......"
  ] };

  const satchel = { x: 15, y: 30, rows: [
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KEEEEEEEEEEEEEEEEEEEK...",
    "..KEPPPPPPPPPPPPPPPPPPPEK..",
    ".KERRRRRRRRRRRRRRRRRRRREEK.",
    "KMRRRRRRRRRWWWWWRRRRRRRREMK",
    "KMRRRRRRRRRWWWWWRRRRRRRREMK",
    "KMERRRRRRRRWWWWWRRRRRRREEMK",
    ".KMERRRRWWWWWWWWWWWRRREEMK.",
    ".KMMEEEEWWWWWWWWWWWEEEEMMK.",
    ".KMMGGGMWWWWWWWWWWWMMGGGMK.",
    ".KMMGGGMWWWWWWWWWWWMMGGGMK.",
    ".KMRGGGRWWWWWWWWWWWRRGGGMK.",
    ".KMRRRRRRRRWWWWWRRRRRRREMK.",
    ".KMERRRRRRRWWWWWRRRRRREEMK.",
    "..KMERRRRRRWWWWWRRRRREEMK..",
    "...KMERRRRRRRRRRRRRREEMK...",
    "....KMEEEEEEEEEEEEEEEMK....",
    ".....KMMMMMMMMMMMMMMMK.....",
    "......KKKKKKKKKKKKKKK......"
  ] };

  const roll = { x: 21, y: 21, rows: [
    ".....KKK..........",
    "..KKKSSSKKKKKK....",
    ".KAAAAAAASSSSSK...",
    ".KACWWWWASSWCCSK..",
    "KAACWWBCAASAAASSK.",
    "KAACCBBBAASBAAASBK",
    "KAAABBBBBASBAAASBK",
    "KBAAABBBASSBAASSBK",
    ".KAAAABAASBAASSBK.",
    ".KBBBSSSBBBSSSBK..",
    "..KBBBBBBBBBBBK...",
    "...KKBBBKKKKKK....",
    ".....KKK.........."
  ] };

  const hand = { x: 30, y: 27, rows: [
    "....KKKKK....",
    "..KKtttssK...",
    ".KtFFFFFtsK..",
    "KttFFFFFttsK.",
    "KttFFFHHHHsHK",
    "KtttttttttsHK",
    "KHtttttttsHHK",
    ".KHHtttssHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = pulse(t, 4, 16, 42, 51);
    const pull = pulse(t, 14, 25, 32, 44);
    const h = Math.round((1 - lift) * 12);
    const x = Math.round(12 * pull);
    paint(medic);
    if (lift > 0) {
      stroke(31, 31, 36 + x, 29 + h, 9, "K");
      stroke(31, 31, 36 + x, 29 + h, 7, "N");
      stroke(31, 30 + h, 36 + x, 31 + h, 7, "B");
      stroke(31, 29 + h, 36 + x, 30 + h, 5, "W");
      paint(roll, 4, h + 2);
    }
    paint(satchel);
    paint(hand, x, h - 1);
    return canvas;
  };
})();
return fieldmedic_16bit;
},
function(){
const flyingclog_16bit = (() => {
  // さまよう木靴　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", Z: "#10959a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const eyes = { x: 7, y: 3, rows: [
    ".......KKKKK......KKKKKK......",
    ".....KKcccbbKK...KcccccbK.....",
    "...KKcccccccbbK.KcdddcccbK....",
    "..KccddWddccccbKcdddddcccbK...",
    "..KcddWWWddcccbbdddddddcccbK..",
    ".KccdWWWWWdccccbddnnndKKKKbbK.",
    ".KcddnWWWdKKKKcbbdnnnKKKWWKbK.",
    ".KccdddWdKKKWWKbbddddKKKWWKbaK",
    "KcccdddddKKKWWKcbadddKKKKKKbaK",
    "KacccddddKKKKKKbbacccKKKKKKbaK",
    "KacccccccKKKKKKbbacccKKKKKKbaK",
    "KacccccccKKKKKKbbacccKKKKKKbaK",
    "KabccccccKKKKKKbbacccKZZZZKaK.",
    ".KaccccccKZZZZKbabccccKKKKaaK.",
    ".KabbcccccKKKKbbaabbbbbbbaaK..",
    "..KabbbcccbbbbbaKaabbbbbaaK...",
    "..KaabbbbbbbbbaaKKaaaaaaaK....",
    "...KaaabbbbbaaaK.KDDaaaDK.....",
    "....KaaaaaaaaaK..KDDDDDDK.....",
    ".....KKKaaaDDDK..KDDDDDDK.....",
    ".......KDDDDDDK..KDDDDDDK.....",
    ".......KDDDDDDK...KKKKKK......",
    "........KKKKKK................"
  ] };

  const clog = { x: 2, y: 17, rows: [
    "..K..........................KKK.......................",
    ".KHKK....................KKKKHHHKKK....................",
    ".KHJHKK...............KKKHHHHHJJHHHKK................K.",
    ".KHJJJHKK...........KKHHHHJJJJJJJJHHHK..............KHK",
    ".KHJJJJHHKK.......KKHHHJJJJJJGGGGGJHHHK............KHHK",
    ".KHJJJJJJHHKK...KKHHJJJGGGGGYYYGGGGJJHK...........KHHHK",
    ".KHTTJJJJJHHHKKKHJJJJGGGGGYYIIIYYGGJJJHK..........KHJHK",
    ".KHTGGTJJJJJHHJJJJJGGGGGYYIIIIIYYPPPJJJHK....KKKKKHJJHK",
    ".KHTGGGGGTJJJJJJJGGGGYYIIIIIIYYPPPPPPPJJKKKKKHHHHHHJJHK",
    ".KHJTGGGGGGGJJJGGPPPYIIIHIIYYHYYYPPPGGJJHHHHHHHHJJJTHHK",
    ".KHJTGGGGGGGGGGPPPPPPPIIYHYHHYYYYYYYGGJJJHHHJJJJJJTTHK.",
    ".KHJTGGGGGGGGGGYYPPPYGGGGGHGGGYYYYYYGGGGGJJJJJJJTTTJHK.",
    "KHHJTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJTTTTJHK.",
    "KHHJTTGGGGGGGGGGGGGGGGGGGOOOOOOOGGGGGGGGGGGGGGGGGTTJHK.",
    "KHHHTTGGGGGGGGGGGGGGGOOOGGGGGGGGGOOOGGGGGGGGGGGGGTTHHK.",
    "KHHHJTGGGGGGGGGGGGGGOGGGGGGTTTTTGGGGOGGGGGGGGGGGTTJHHK.",
    "KHHHJTGGGGGGGGGGGGGOGGGGGTTTTTTTTTGGGOGGGGGGGGGGTTJHK..",
    "KHHHJTTGGGGGGGGGGGGGOGGGGGGTTTTTGGGGOGGGGGGGGGGTTJHHK..",
    "KHHHJTTGGGGGGGGGGGGGGOOOGGGGGGGGGOOOGGGGGGGGTTTJJHHK...",
    "KHHHJTTTTTTTTTTTTTTTTGGGGOOOOOOOGGGGGGTTTTTTTTJJHHK....",
    "KHHHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHHK.....",
    "KHHHJJTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJJTTJJJHHHK.....",
    "KHHHJJTTTTTTTTTTTTTTTTJJJJJJJJJJTTTTTTTTJJJJJHHHK......",
    ".KHHJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJHHHK.......",
    "..KHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJHHHHKK........",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..........",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.............",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...............",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................."
  ] };

  const aft = { x: -4, y: 12, rows: [
    "...KK.................",
    "..KBBKKKK.............",
    "..KBCCBBBKKK..........",
    "...KBCCCCCBBK.........",
    "...KBCWCCCCCBK........",
    "...KBBCWWCCCCBKK......",
    "...KBBCWWWWCCCBBK.....",
    "....KBBCWWWWWCCBBK....",
    "....KBBCCWWWWWCCBBK...",
    ".....KBBCCWWWWWCCBBK..",
    ".KKKK.KBBCWWWWWWCCBK..",
    "KBBBBKKKBBCWWWWWCCBK..",
    ".KBCCCBBBBCCWWWWWCCBK.",
    ".KBBCCCCCCBCCCWWWWCBK.",
    "..KBCCCCCCCCCCCCWWCBK.",
    "..KBBCCCCAACCCCCCCWBK.",
    "...KBBBCCCCAACCCCCCCBK",
    "....KKBBBBBCCAACCCCCBK",
    "......KKKBBCCCCCCCCBBK",
    ".......KKBCCCCCCCBBBK.",
    "......KBBCCCCCCBBBKK..",
    ".....KBBBBBBBBBBKK....",
    "......KKKKBBBBKK......",
    "..........KKKK........"
  ] };

  const fore = { x: 37, y: 7, rows: [
    ".............K....",
    "...........KKBK...",
    ".........KKBBBK...",
    ".......KKBBBWBK...",
    "......KBBBWWWBK...",
    ".....KBBWWWWBK....",
    "....KBBWWWWWBK.KK.",
    "....KBWWWWWWBKKBBK",
    "...KBBWWWWWWBBWWBK",
    "...KBWWWWWWBWWWBK.",
    "..KBBWWWWAWWWWWBK.",
    "..KBWWWWAWWWWWBK..",
    ".KBWWWWAWWWWWWBK..",
    ".KBWWWAWWWWWWBK...",
    "KBWWWWWWWWWWBBK...",
    ".KBBBWWWWWBBBK....",
    "..KKBBBBBBBKK.....",
    "....KKBBBKK.......",
    "......KKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 22, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift = pulse(t, 6, 16, 32, 44);
    const kick = pulse(t, 2, 6, 7, 13);
    const y = -Math.round(7 * lift);
    const beat = Math.sin(t * Math.PI / 4) * lift;
    tilt(fore, 40, 22, -.45 * beat, 0, y);
    paint(eyes, 0, y - Math.round(5 * kick + beat));
    tilt(clog, 48, 40, .12 * kick, 0, y);
    tilt(aft, 14, 28, .61 * beat, 0, y - Math.round(4 * kick));
    return canvas;
  };
})();
return flyingclog_16bit;
},
function(){
const fiddlercrab_16bit = (() => {
  // 潮だまりのシオマネキ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    r: "#de4180"
  };

  const legs = { x: 4, y: 33, rows: [
    ".............KKK..........................",
    "............KHHHK.........................",
    "..........KKHHOOK.....KKKKK...............",
    ".........KHHHOOOK....KHHHTHKK.............",
    "........KHHOOOOKKKKK.KHOHHTTHKK...........",
    ".......KHHOOOOKKTTHHKKHOHHHHTTHKK.........",
    ".....KKHHOOOKKKTTTHHHTTHOHHHHHTTHKK.......",
    "....KHHHOOOK..KTTHHHHTTTHOOHHHHHTTHKK.....",
    "...KHHOOOOK..KTTTHHHHHTTTHHOOHHHHHTTHKK...",
    "..KHHOOOOK..KHTTHHHKHHHTTTHKOOOHHHHHTTHKK.",
    "..KHOOOKK...KTTTHHHKKHHHTTHKKOOOOHHHHHTTHK",
    ".KHHOOK....KHTTHHHK..KHHTTTHKKKOOOHHHHHHHK",
    ".KHOOOK...KHTTTHHK....KHHTTTHKKHOOHKKHHHHK",
    ".KHOOK....KHTTHHHK....KHHHTTTHKKOOOHKKKKK.",
    ".KHOOK...KHTTTHHK......KHHHTTHKKHOOOK.....",
    "KHOOOK...KHTTHHK........KHHHHHK.KHOOHK....",
    "KHOOHK...KHHHHHK.........KHHHHK.KHOOOK....",
    "KHOOK....KHHHHK...........KKKK...KHOOK....",
    "KHHHK.....KKKK...................KHHHK....",
    ".KKK..............................KKK....."
  ] };

  const crab = { x: 5, y: 10, rows: [
    "...........................KKK.....",
    "........................KKKIIIKK...",
    ".............KKK.......KTTTTTTTIK..",
    "..........KKKIIIKK.....KTFFFKKKIIK.",
    ".........KTTTTTTTIK...KTTFFKKWWKIK.",
    ".........KTFFFKKKIIK..KTTFFKKWWKIHK",
    "........KTTFFKKWWKIK..KTTTTKKKKKIHK",
    "........KTTFFKKWWKIHK.KHTTTKKKKKIHK",
    "........KTTTTKKKKKIHK..KTTTKHHHKHK.",
    "........KHTTTKKKKKIHK..KHHHIKKKHHK.",
    ".........KTTTKHHHKHK....KHHHHHHHK..",
    ".........KHHHIKKKHHK....KJIHHHKK...",
    "..........KHHHHHHHK.....KJIIJJK....",
    "...........KIHHHJKKKKK..KJIIJK.....",
    ".........KKKJJJJJJJJJJKKKJIIJK.....",
    "......KKKTTTTTIIIIIIITJJJJIIJK.....",
    ".....KTTTTFFFFFIIIIIIIIIIJJJJK.....",
    "....KTTIFFFFFFFFFIIIIIIIIIIIJJK....",
    "...KTTIFFFFFFFFFFFIIIIIIIIIIIJJK...",
    "..KTTIIIFFFFFFFFFIIIIIIIIIIIIIJJK..",
    ".KTTIIITIIFFFFFIIIIIIIIIIIIIIIIJK..",
    ".KTTIITTTIIIIIIIIIIIIIIIIIIIIIIJJK.",
    ".KTTITTTTTIIIIIIIIIIIIIIIIIIIIIJJK.",
    "KHTTTITTTIIPPPIIIIIIIIIIIIPPPIJJJHK",
    "KHTTTTITIPPPPPPPIIIIMMIIPPPPPPPJJHK",
    "KHJTTTTIIIIPPPIIIIIMMMMIIIPPPJJJJHK",
    ".KHJTTTTTTIIIIIIIIMrrrMMITTJJJJJHK.",
    ".KHJJTTTTTTTTTIIIIrrrrrTTTJJJJJJHK.",
    "..KHJJTTTTTTTTTTTTTrrrTTTJJJJJJHK..",
    "..KHHJJJJTTTTTTTTTTTTTJJJJJJJJHHK..",
    "...KHHHJJJJJJJJJJJJJJJJJJJJJHHHK...",
    "....KKHHHJJJJJJJJJJJJJJJJJHHHKK....",
    "......KHHHHHHJJJJJJJJJHHHHHHK......",
    ".......KKKHHHHHHHHHHHHHHHKKK.......",
    "..........KKKKHHHHHHHKKKK..........",
    "..............KKKKKKK.............."
  ] };

  const little = { x: -2, y: 18, rows: [
    "..K..............",
    ".KMK.............",
    ".KMMK......K.....",
    ".KRMK.....KMK....",
    ".KRRMK..KKMRK....",
    ".KRRMMKKMMRRK....",
    "KMRRRMKMMRRRMK...",
    "KMRRRRMMRRRRMK...",
    "KMRRRRMRRRRMMK...",
    "KMMRRRPPPRRMMK...",
    ".KMMRPPPPPRMMK...",
    "..KMMRPPPRRMK....",
    "...KMMRRRMMMK....",
    "....KMMMMJJK.....",
    ".....KJJJJJJK....",
    ".....KJJJJJJJK...",
    "......KJJJJJJJK..",
    ".......KJJJJJJJK.",
    "........KJJJJJJJK",
    ".........KJJJJJJK",
    "..........KJJJJJK",
    "...........KJJJJK",
    "............KKKK."
  ] };

  const great = { x: 33, y: 4, rows: [
    "..............K...........",
    ".............KMKK.........",
    ".............KMMMK........",
    ".............KMEMMKK......",
    ".............KMEEMMMK.....",
    ".............KMEREEMMK....",
    ".......K.....KMMRREEMMK...",
    ".....KKMK.....KMERREEMK...",
    "...KKMMEK.....KMERRREEMK..",
    "..KMMEEEMK....KMERWREEMK..",
    ".KMEREEEEK....KMMWWWREEMK.",
    ".KMERREEEMK...KMMPWPRREMK.",
    ".KMERREEEMK..KKMPPPPPREEMK",
    ".KMERWWEEEKKKMMEEPPPRREEMK",
    ".KMERWWEEEMMMMEERRPRRREEMK",
    ".KMERWWWEEMMMEERRRRRRREEMK",
    ".KMERRWWEEEEERRRRRRRRREEMK",
    ".KMERRWWREEERRRRRRRRRREEMK",
    ".KMERRRRRERRRRRRRRRRRREEMK",
    ".KMEERRRRRRRRRRRRRRRRREEMK",
    "..KMERRRRRRRRRRRRRRRRREEMK",
    "...KMERPPRRRRRRRRRRRREEMK.",
    "...KMMEPPPPRRRRRRRRREEMMK.",
    "....KMMEPPPPPRRRRRREEEMK..",
    ".....KMERRPPPPRRRREEEMK...",
    "......KMERRRPPEEEEEEMK....",
    ".......KMEEEEEEEEEEMMK....",
    ".......KMMEEEEEEEMMMK.....",
    "......KKTMMEEMMMMHHK......",
    "....KKTTTTMMMTTTHHHK......",
    "..KKTTTTTTTTTTHHHHHK......",
    ".KTTTTTTTTTTHHHHHHHK......",
    "KTTTTTTTTTTHHHHHHHK.......",
    "KTTTTTTTTHHHHHHHKK........",
    "KTTTTTTHHHHHHHKK..........",
    "KTTTTHHHHHHHHK............",
    "KHHHHHHHHHHKK.............",
    "KHHHHHHHHKK...............",
    "KHHHHHHKK.................",
    ".KKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const wave = pulse(t, 6, 17, 31, 47);
    paint(legs);
    paint(crab);
    tilt(little, 12, 36, .26 * Math.sin(t * Math.PI / 6.75));
    tilt(great, 36, 38, .29 - .8 * wave, 0, -Math.round(4 * wave));
    return canvas;
  };
})();
return fiddlercrab_16bit;
},
function(){
const eyepatch_16bit = (() => {
  // 海賊の眼帯　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", E: "#bf1c39", R: "#f43c49",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce"
  };

  const patch = { x: 5, y: 12, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKK...",
    "..KKKKDDDDBBBBBBBBBBBBBBBBBBBBBBBBDDDKKKKKK.",
    ".KKKKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKKK",
    "KKKDDDBBBBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK",
    "KKDDBBBBBBSSSSBBBBBBKKKKKBBBBBBBBDDDDDDDDDKK",
    "KKDDBBBBBSSSSBBBBKKCCCCCSKKKDDDDDDDDDDDDDDKK",
    "KKDDBBBSSSSBBDDKCWWWWWCCCCCSKKDDDDDDDDDDDDKK",
    "KKDDBBSSSSBDDDKWWWWWWWWWCCCCSKKDDDDDDDDDDDKK",
    "KKDDBBSSBBDDDKWWWWWWWWWWWCCCCSSKDDDDDDDDDDKK",
    "KKDDBBBBDDDCKWWWWWWWWWWWWWCCCCSKKDDDDDDDDDKK",
    "KKDDDBBBDDCCKCWWWWWWWWWWWCCCCCSSKCDDDDDDDDK.",
    ".KKDDBBDDCCCCCCWKKKWWWWWCCKKKCCSKCCDDDDDDKK.",
    ".KKDDBBDDDCKCCCKKKKKWWCCCKKKKKCSSKDDDDDDDKK.",
    ".KKDDBBDDDDKCCKKKKKKKCCCKKKKKKKSSKDDDDDDDKK.",
    ".KKDDBBDDDDKSCKKKKKKKCCCKKKKKKKSSKDDDDDDDKK.",
    ".KKDDBDDDDDDKCKKKKKKKCCCKKKKKKKSKDDDDDDDDKK.",
    ".KKDDBDDDDDDKSCKKKKKCCDCCKKKKKSSKDDDDDDDDKK.",
    ".KKDDDDDDDDDKKSCKKKCCDDDCCKKKSSKKDDDDDDDDKK.",
    ".KKKDDDDDDDDDKSSCCCCCDDDCCCCCSSKDDDDDBBDDKK.",
    ".KKKDDDDKKDDDDKKCCCCDDDDDCCCCKKDDDDDBBBDKK..",
    "..KKKDDDKKKDDDDKCCCBBCCCBBCCCKDDDDDBBBDDKK..",
    "..KKKDDDDKKKDDDKCCCBBCCCBBCCCKDDDDBBBDDKKK..",
    "...KKKDDDDKKDDDKCCCBBCCCBBCCCKFDDBBBDDDKK...",
    "...KKKDDDDKKKDFFCCCBBCCCBBCCCFFFBBBDDDKKK...",
    "....KKKDDDDCFFFFFKKKKKKKKKKKFFFFFCDDDDKK....",
    "....KKKDDDCCCFFFFDDDDDDDDDDDDFFFCCCDDKKK....",
    ".....KKKDCCCCCFFDDDDDDDDDDDDDBFCCCCCKKK.....",
    ".....KKKKDCCCFKKKKDDDDDDDDDDDBBDCCCKKK......",
    "......KKKKDCDDKKKKKKKDDDDDDDDDDDDCKKK.......",
    ".......KKKKKDDDDDKKKKKKKKDDDDDDDDKKK........",
    "........KKKKKDDDDDDDKKKKKKKDDDDDKKK.........",
    ".........KKKKKDDDDDDDDDDKKKDDDDKKK..........",
    "...........KKKKKDDDDDDDDDDDDDKKKK...........",
    "............KKKKKKKKDDDDDKKKKKKK............",
    ".............KKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKK.................",
    "....................KKKK...................."
  ] };

  const clasp = { x: 39, y: 11, rows: [
    "...KKKKKKKK...",
    "..KOOOOOOOOK..",
    ".KOWWWYYYYYOK.",
    "KHGWWWGGGGGOHK",
    "KHGGDDDDDDGOHK",
    "KHGGDDDDDDGOHK",
    "KHGGDDGGGGGGHK",
    "KHGGDDGGGGGGHK",
    "KHGGDDDDDDGOHK",
    "KHOGGGGGGGOOHK",
    ".KHOOOOOOOOHK.",
    "..KHHHHHHHHK..",
    "...KKKKKKKK..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const latched = pulse(t, 5, 18, 51, 58);
    const arc = Math.round(35 + 26 * latched);
    for (const [radius, color] of [[4, "K"],[3, "D"],[1, "B"]]) {
      for (let j = 0; j <= arc; j++) {
        const a = Math.PI + j * .055;
        const x = 26 + Math.round(Math.cos(a) * 24);
        const y = 20 + Math.round(Math.sin(a) * (11 + 7 * latched));
        disk(x, y, radius, color);
      }
    }
    paint(patch);
    paint(clasp, Math.round(4 * (1 - latched)), -Math.round(9 * (1 - latched)));
    for (const [x, start] of [[22, 19],[32, 26],[22, 33],[32, 40]]) {
      if (t >= start && t < start + 7) {
        disk(x, 28, 2, "E");
        disk(x, 28, 1, "R");
        dot(x + 1, 27, "W");
      }
    }
    return canvas;
  };
})();
return eyepatch_16bit;
},
function(){
const anmitsu_16bit = (() => {
  // 抹茶のあんみつ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", m: "#981859",
    r: "#de4180", u: "#ffcedc"
  };

  const dessert = { x: -1, y: 4, rows: [
    ".............................KKKKKKKKK.................",
    "..........................KKKKKKKKKKKKKKK..............",
    ".........................KKKKKNNNNNNNKKKKK.............",
    ".......................KKKKNNUUUUUUUNNNNKKKK...........",
    "......................KKKKUUUUUUUUUUUUUNNKKKK..........",
    ".....................KKKNUULLLLLLLUUUUUUNNNKKK.........",
    ".....................KKVULLLLLLLLLLLUUUUUNNVKK.........",
    "..........KKKKKKKKKKKKKULLLLYYYLLLLLLUUUUUNNKKK........",
    "........KKKKKKKKKKKKKKUULLLYYYYYLLLLLUUUUUUNNKKK.......",
    ".......KKKKrrrrrrrmKKVUULLLLYYYLLLLLLUUUUUUNNVKK.......",
    "......KKKruuMMMjjjrrmUUULLLLLLLLLLLLLUUUUUUUNNKK.......",
    ".....KKKuMMMMMMMMMjjjUULLLLLLLLLLLLLLUUUUUUUNNKKK......",
    "....KKKrMMMMMMMMMMMjVUUULLLLLLLLLLLLUUUUUUUUNNVKK......",
    "....KKrMMMMmmmMMMMmMVUUUULLLLLLLLLUUUUUUUUUUNNVKK......",
    "....KKrMMMmmmmmMMmmmVUUUUUUUUUUUUUUUUUUUUUUUNNVKK......",
    "...KKKrMMMMmmmMMmmmmVNUUUUUUUUUUUUNNNUUUUNAAAAVKK......",
    "...KKjjjMMMMMMMMMmmmVNUUUUUUUUUUUNNNNNUCNWWCCCAKKKK....",
    "...KKjjjjMMMMMMMMMmjjVNUUUUUUUUUUUNNNUCNWWWWCCCAKKKK...",
    "..KKKjjjjjjjMMMjjjjjjVNNUUUUUUUUUUUUUUWNWWWWWCCAAWKKK..",
    ".KKKWWjjjjjjjMMMjjjjjVVNNUUUUUUUUUUUEENWWWWWCCCCAWWKKK.",
    "KKKWWHjjjjjjAAAAAjjjjjVAAAAAUUUUURRRRNRREWWCCCCCASWWKKK",
    "KKWWHHHjjjCCCCCCCAAjCCCCCCCCCAUUURPPPPPREECCCCCCASHWWKK",
    "KKWWHHHjjCWWWWWCCCAAWWWWWWWCCCANRRPPPPPRRECCCCCAASHWWKK",
    "KKWWHHHHCWWWWWWWCCCAWWWWWWWCCCCARRPPPPPRREMCCCCASHHWWKK",
    "KKQWWHHHCCWWWWWCCCCASWWWWWWCCCCARRRRRRRRREMCCCASSHWWQKK",
    "KKKQWWHHCCCCCCCCCCCASCCCCCCCCCCAMRRRRRRREEMAAASSHWWQKKK",
    ".KKKQWWWSCCCCCCCCCAASCCCCCCCCCASSRRRRRRREMSSSSSWWWQKKK.",
    "..KKQQQWWSCCCCCCCAASCCCCCCCCCASSHMMMEEEMMMSSSWWWQQQKK..",
    "..KKKQQQQSSSAAAAASSSSSSAAAAASSSHHHMMMMMMMWWWWQQQQQKKK..",
    "...KKQQcQQSSSSSSSSSWWSSSSSSSSSHHHWWWMMMWWQQQQQQcQKKK...",
    "...KKKQccnnQQSSSQQQQQQWSSSSSWWWWWQQQQQQQQQQQAAcQQKK....",
    "....KKKQccnWWWWQQQQQQQQQQQQQQQQQQQQQQQQQAAAAAncQKKK....",
    ".....KKQQccnWWWWWAAAAAQQQQQQQQQQQAAAAAAAAAAAncQKKK.....",
    ".....KKKQccnnWWWWAAAAAAAWWWWWWWWWWWWAAAAAAAncQQKK......",
    "......KKQQccnnWWWWAAAAAAWWWWWWWWWWWWAAAAAAnncQKKK......",
    "......KKKQcccnWWWWWAAAAAAAAAAAAAAAAAAAAAAnncQQKK.......",
    ".......KKQQccccWWWWAAAAAAAAAAAAAAAAAAAAAnncQQKKK.......",
    ".......KKKQQccccWWWWAAAAAAAAAAAAAAAAAAnnccQQKKK........",
    "........KKKQQQcccnAAAAAAAAAAAAAAAAAAnnccQQQKKK.........",
    ".........KKKKQQccccnnnnnnnnnnnnnnnnncccQQKKKK..........",
    "..........KKKKQQccccccccccccccccccccccQQKKKK...........",
    "............KKKQQQccccccccccccccccccQQQcKKK............",
    "............KKQcdQQQQQQQQQQQQQQQQQQQQcccQKK............",
    "............KKKQQdddddddddddddddddddccQQKKK............",
    ".............KKKQQQQQQdddddddddccQQQQQQKKK.............",
    "..............KKKKQQQQQQQQQQQQQQQQQQQKKKK..............",
    "...............KKKKKKKKQQQQQQQQQKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKKKK......................"
  ] };

  const syrup = { x: 10, y: 20, rows: [
    "......j...............",
    "....jjHj..............",
    "..jjHHOHjj............",
    "jjHHOOHHHHj.......j...",
    "jHHOHHHHHHHj.....jjjH.",
    "jHHHHHHHHHHHjj.jjjHHH.",
    "jHHHHHHHHHHHHHjjHHHHj.",
    "jHHHjjjHHHHTHHHHHHHHjj",
    "jjjj...jHHHHTHHHHHHjj.",
    "........jHHHHTHHHjj...",
    ".........jjHHHHjj.....",
    "...........jHjj.......",
    "............j........."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(dessert);
    const coat = pulse(t, 9, 26, 48, 61);
    if (coat > 0) stretch(syrup, 10, 25, coat, 1);
    if (t < 32) {
      const x = 11 + Math.round(coat * 19);
      const y = Math.round(Math.min(1, t / 10) ** 2 * 24);
      const top = 2 + Math.max(0, t - 23) * 3;
      stroke(x, top, x, y, 4, "j");
      stroke(x - 1, top, x - 1, y, 1, "J");
      disk(x, y, 2, "H");
    }
    if (t > 25 && t < 53) {
      const y = Math.min(35, 29 + Math.floor((t - 26) / 2));
      stroke(22, 29, 22, y, 3, "j");
      disk(22, y, 2, "H");
      dot(21, y - 1, "T");
    }
    return canvas;
  };
})();
return anmitsu_16bit;
},
function(){
const windsurf_16bit = (() => {
  // 水上のヨットボード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#84e3ffcc", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263", a: "#202e63",
    d: "#64ceff"
  };

  const deck = { x: 1, y: 37, rows: [
    "....................................................KK.",
    "...................KKKKKKKKKKKK..................KKKHHK",
    "..................KDBBBBBBBBBBDK...............KKHHOOHK",
    ".................KDCCCCCCCCCCCCDK...........KKKHHOOGGK.",
    ".KKKKKKKKKKKKKKKKKDBAAAAAAAAABBDKKKKKKKKKKKKHHOOGGGGHK.",
    "KHHHHHHHHHHHHHHHHHDDBBBBBBBBBBDDHHHHHHHHHHHHGGGGGGGOHK.",
    "KHGGGGGGGGGGGGGGGGGDDDDDDDDDDDDGGGGGGGGGGGGGGGGGGOOHK..",
    "KHHGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGOOOHK..",
    ".KHHOGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGOOOOHK...",
    ".KHHHOOGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOOOOOOHKK....",
    ".KHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK......",
    "..KKHHHHOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHKK.......",
    "....KKKKHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKK..........................."
  ] };

  const sail = { x: 3, y: 0, rows: [
    "........................KKKKKK.............",
    ".......................KMPPCDDK............",
    "......................KMPPPCDDK............",
    "......................KMPPRCDDMK...........",
    ".....................KMPPPRCDDMK...........",
    "....................KMPPPRRCDDMK...........",
    "....................KMPPRRCDDDMMK..........",
    "...................KMPPPRaCDDDRMK..........",
    "..................KMPPPRaaCDDRRMMK.........",
    ".................KMMPPRRaACDDRRMMK.........",
    ".................KMPPPRaAACDDRRRMK.........",
    "................KMPPPRaAAACDDRRRMMK........",
    "...............KMPPPRaaAWACDDRRRRMK........",
    "...............KMPPRRaAWWACDDRRRRMK........",
    "..............KMPPPRaAWWAACDDRRRRMMK.......",
    ".............KMPPPRaAAWWAACDDRRRRRMK.......",
    ".............KMPPRRaARRRRCDDDRRRRRMK.......",
    "............KMPPPRRRRRRRRCDDDRRRRRMMK......",
    "...........KMMPPRRRRRRRRRCDDRRRRRRRMK......",
    "..........KMMRRRRRRRRRRRRCDDRRRRRRRMMK.....",
    "..........KMRRRRRRRRRRRRRCDDRRRRRRRMMK.....",
    ".........KMMRRRRRRRRRRRRRCDDYYYYYYRRMK.....",
    "........KMMRRRRRRRYYYYYYYCDDYYYYYYRRMMK....",
    "........KMRRYYYYYYYYYYYYYCDDYAAAaRRRMMK....",
    ".......KMRRRYYYYYYYAAAAAACDDAAAAaRRRRMK....",
    "......KMMRRRaAWWWWAAAAAAACDDAAAAAaRRRMMK...",
    "......KMRRRaAWWWWAAAAAAACDDDAKKKKKKKRRMK...",
    ".....KMRRRRAAWWWWKKKKKSSSSSSSSKKKKKKRRMK...",
    "....KMMRRRAKKSSSSSSSSSKKKKKKKKAAAAaRRRMMK..",
    "...KMMRRRaAKKKKKKKAAAAAACDDAAAAAAAARRRRMK..",
    "...KMRRRaAAAAAAAAAAAAAAACDDAAAAAAAAaRRRMMK.",
    "..KMRRRRAAAAAAAAAAAAAAAACDDAAAAAAaaaRRRMMK.",
    ".KMMRRRaaaAAAAAAAAAAAAAACDDAAAAaaaRRRRRRMK.",
    ".KMRRRRRRaaaaaAAAAAAAAAACDDAAaaaRRRRRRRRMMK",
    "KMMMMRRRRRRRRaaaaAAAAAAACDDaaRRRRRRRRRMMMMK",
    ".KKMMMMMRRRRRRRRRaaaaAAACDDRRRRRRRRRMMMMKK.",
    "...KKKMMMMMMRRRRRRRRRaaCDDDRRRRRRMMMMMKK...",
    "......KKKMMMMMMRRRRRRRRCDDDRRRMMMMMKKK.....",
    ".........KKKMMMMMMRRRRRCDDRRMMMMMKK........",
    "............KKKKMMMMMMRCDDMMMMKKK..........",
    "................KKKMMMMCDDMKKK.............",
    "...................KKKMDDDK................",
    "......................KDDDK................",
    ".......................KKK................."
  ] };

  const foam = { x: -2, y: 38, rows: [
    "..QQQ...........",
    ".QQQQQQQ........",
    "..QQdQQQQ.......",
    "...QQWWQQQ......",
    ".QQQQWWWdQQ.....",
    "QQQQQQWWWWQQ....",
    ".QddQQQWWWWQQ...",
    "..QddddddWWdQQ..",
    "...QQdddddddQQQ.",
    "...QQQdddddddQQQ",
    "....QQQQddddddQ.",
    ".....QQQQQQQQQ..",
    "......QQQQQQQ...",
    ".........QQQ...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const gust = pulse(t, 4, 17, 27, 42);
    const y = Math.round(Math.sin(phase * 2));
    tilt(sail, 27, 42, .23 * gust - .07, 0, y);
    paint(deck, 0, y);
    const age = t % 12;
    paint(foam, -Math.round(age * .46), y - Math.round(gust));
    if (age < 10) {
      disk(3 - age, 41 - Math.round(.21 * age * (10 - age)), 2, "d");
      disk(3 - age, 40 - Math.round(.21 * age * (10 - age)), 1, "W");
    }
    return canvas;
  };
})();
return windsurf_16bit;
},
function(){
const wisteria_16bit = (() => {
  // 藤の花房　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    T: "#ea9647", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", u: "#ffcedc"
  };

  const vine = { x: -1, y: -3, rows: [
    "....................KK................................",
    "................KKKKVVKK..............................",
    "..............KKVVVVLLVVK.............................",
    ".........KK..KVVVVLLLLLLVK.....................KKKKK..",
    ".....KKKKVVK..KVLLLNLLLLLVKK...............KKKKJJJHHK.",
    "...KKVVVUUVVK..KVLLLNNLLLLLVK..........KKKKJTTJJJJHHK.",
    "..KVVVUUUUUVVK..KVLLLLNNLLLLVKK..KKKKKKJTTTTJJJJHHHHK.",
    "..KVULLLUUUUVVKK.KVLLLLLNLLLLLVKKVVVVVVVVVVVHHHHHHHHK.",
    ".KVVULLLLLLLUUVVK.KVVLLLLLLLLLLVTVUUUUUUUUUUVVHHHHKK..",
    ".KVUUUULLLLLLLUVVK.KVVLLLLLLLVTTJJVUULLLUUUUUUVVKK....",
    "KVVUUUUUUUULLLUUVVKKKVVLLVVTJJJJHHVUULLLLLLLUUUUVVKK..",
    "KVUUUUUUUUUUUUUUUVVJTTVVJJJJHHHHHHHVUUULLLLLLLLUUUVVK.",
    ".KKVUUUUUUUUUUUVVTTTJJJJHHHHHHHHHHKVUUUUUUULLLLUUUUVVK",
    "...KKKVVUUUUVVVTJJJJHHHHHHHHHHKKKKKVVUUUUUUUUUUUUUVVK.",
    "...KKKKJTVVVJJJJHHHHHHHHHHKKKK.....KVUUUUUUUUUUUUVVK..",
    ".KKJTTTTJJJJHHHHHHHHHHKKKK.........KVVVUUUUUUUUUVVK...",
    "KJTTJJJJHHHHHHHHHHKKKK..............KKVVVUUUUUUVVK....",
    "KJJJHHHHHHHHHHKKKK....................KKKVVVUUVVK.....",
    "KHHHHHHHHHKKKK...........................KKKKVVK......",
    "KHHHHHKKKK...................................KK.......",
    ".KKKKK................................................"
  ] };

  const left = { x: -1, y: 9, rows: [
    "....KKKKK............",
    "..KKhhhggK...........",
    ".KhiiiiihgKKKKKKK....",
    "KhhiWWiihhgVhhhggK...",
    "KhhiWWiihhhhiiiihgK..",
    "KhhhhhhhiiihhiiihhgK.",
    "KfhhhhhfiiihhfiihhgfK",
    "KhffhhhfiiihhfhhhhgfK",
    "KhhffffffhhhffhhhgffK",
    "KhhhhffffffffhhggffK.",
    "KfhhhhhfifffffffffgfK",
    ".KffhhhfiiihhfffhhgfK",
    "..KffffffhhhffhhhgffK",
    "..KfhffffffffhhggffK.",
    "..KffhhfifffffffffK..",
    "...KffhfiiihhfffhfK..",
    "..KfhffffhhhffhhffK..",
    "..KfhhfffffffhhffK...",
    "..KffhhfifffffffhfK..",
    "...KffhfiiihfffhhfK..",
    "....KffffhhhffhhffK..",
    "....KffffffffhhffK...",
    "....KfhfifffffffK....",
    ".....KffiiihffffK....",
    "....KffffhhhffhfK....",
    "....KfhffffffhfK.....",
    "....KfhfifffffffK....",
    ".....KffiiifffhfK....",
    ".....KfffhhhffhfK....",
    "......KffffffhfK.....",
    ".......KKffffffK.....",
    ".........KKfffK......",
    "...........KKK......."
  ] };

  const middle = { x: 15, y: 4, rows: [
    "....KKKKK............",
    "..KKhhhggK...........",
    ".KhiiiiihgKKKKKKK....",
    "KhhiWWiihhgVhhhggK...",
    "KhhiWWiihhhhiiiihgK..",
    "KhhhhhhhiiihhiiihhgK.",
    "KfhhhhhfiiihhfiihhgfK",
    "KhffhhhfiiihhfhhhhgfK",
    "KhhffffffhhhffhhhgffK",
    "KhhhhffffffffhhggffK.",
    "KfhhhhhfifffffffffgfK",
    ".KffhhhfiiihhfffhhgfK",
    "..KffffffhhhffhhhgffK",
    "..KfhffffffffhhggffK.",
    "..KffhhfifffffffffK..",
    "...KffhfiiihhfffhfK..",
    "..KfhffffhhhffhhffK..",
    "..KfhhfffffffhhffK...",
    "..KffhhfifffffffhfK..",
    "...KffhfiiihfffhhfK..",
    "..KfhffffhhhffhhffK..",
    "..KfhhfffffffhhffK...",
    "..KffhhfifffffffhfK..",
    "...KffhfiiihfffhhfK..",
    "....KffffhhhffhhffK..",
    "....KffffffffhhffK...",
    "....KfhfifffffffK....",
    ".....KffiiihffffK....",
    "....KffffhhhffhfK....",
    "....KfhffffffhfK.....",
    "....KfhfifffffffK....",
    ".....KffiiifffhfK....",
    "....KffffhhhffhfK....",
    "....KfhffffffhfK.....",
    "....KfhfifffffffK....",
    ".....KffiiifffhfK....",
    ".....KfffhhhffhfK....",
    "......KffffffhfK.....",
    "......KfiffffffK.....",
    "......KfiiifffK......",
    "......KffhhhffK......",
    ".......KfffffK.......",
    "........KffffK.......",
    ".........KKfK........",
    "...........K........."
  ] };

  const right = { x: 30, y: 3, rows: [
    "....KKKKK............",
    "..KKhhhggK...........",
    ".KhiiiiihgKKKKKKK....",
    "KhhiWWiihhgVhhhggK...",
    "KhhiWWiihhhhiiiihgK..",
    "KhhhhhhhiiihhiiihhgK.",
    "KfhhhhhfiiihhfiihhgfK",
    "KhffhhhfiiihhfhhhhgfK",
    "KhhffffffhhhffhhhgffK",
    "KhhhhffffffffhhggffK.",
    "KfhhhhhfifffffffffgfK",
    ".KffhhhfiiihhfffhhgfK",
    "..KffffffhhhffhhhgffK",
    "..KfhffffffffhhggffK.",
    "..KffhhfifffffffffK..",
    "...KffhfiiihhfffhfK..",
    "..KfhffffhhhffhhffK..",
    "..KfhhfffffffhhffK...",
    "..KffhhfifffffffhfK..",
    "...KffhfiiihfffhhfK..",
    "....KffffhhhffhhffK..",
    "....KffffffffhhffK...",
    "....KfhfifffffffK....",
    ".....KffiiihffffK....",
    "....KffffhhhffhfK....",
    "....KfhffffffhfK.....",
    "....KfhfifffffffK....",
    ".....KffiiifffhfK....",
    ".....KfffhhhffhfK....",
    "......KffffffhfK.....",
    "......KfiffffffK.....",
    "......KfiiifffK......",
    "......KffhhhffK......",
    ".......KfffffK.......",
    "........KffffK.......",
    ".........KKfK........",
    "...........K........."
  ] };

  const petal = { x: -4, y: -3, rows: [
    "...fff...",
    "..fhhhf..",
    ".fuuuiif.",
    "fgiiiiigf",
    ".fiiiiif.",
    "..fgggf..",
    "...fff..."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = t * Math.PI / 36;
    paint(vine);
    for (const [spray, offset] of [[left, .1],[right, 1.7],[middle, .85]]) {
      bend(spray, j => j * .13 * Math.sin(phase * 2 - j * .08 - offset));
    }
    if (t > 27 && t < 59) {
      const age = t - 28;
      tilt(petal, 0, 0, .2 * age, 44 + Math.round(Math.sin(age * .33) * 5), 30 + Math.round(.73 * age));
    }
    return canvas;
  };
})();
return wisteria_16bit;
},
function(){
const notifier_16bit = (() => {
  // 未読を知らせる　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const tray = { x: 0, y: 20, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "....KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDK....",
    "...KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDK...",
    "..KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDK..",
    ".KDaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaDDK.",
    "KKaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaDKK",
    "KKaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaDKK",
    "KKaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaDKK",
    "KKaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaDKK",
    "KKDaaaaaaKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaDDKK",
    ".KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDKK.",
    "..KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDKK..",
    "...KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDKK...",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const back = { x: 12, y: 6, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "....KSWWWWWWWWWWWWCCCCCCCCCCCCCSK....",
    "...KSAWWWWWWWWWWWWWWWWWWWWWWWWASSK...",
    "..KSAWWWWWWWWWWWWWWWWWWWWWWWWWWASSK..",
    ".KSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSK.",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWWWWASBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWWWWASBK",
    "KBAWWAAAAAAAAAAAAAAAAAAAAAAWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWCCCCCCCCCCCCCCCCCCCWWWWWWWWWASBK",
    "KBAWWCCCCCCCCCCCCCCCCCCCWWWWWWWWWASBK",
    "KBAWWCCCCCCCCCCCCCCCCCCCWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBK",
    "KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWAASSBK",
    ".KBSAAWWWWWWWWWWWWWWWWWWWWWWWWAASSBK.",
    "..KBSAAAAAAAAAAAAAAAAAAAAAAAAAASSBK..",
    "...KBSAAAAAAAAAAAAAAAAAAAAAAAASSBK...",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSSSBK....",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const card = { x: 3, y: 13, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "....KSWWWWWWWWWWWWCCCCCCCCCCCCCCSK....",
    "...KSAWWWWWWWWWWWWWWWWWWWWWWWWWASSK...",
    "..KSAWWWWWWWWWWWWWWWWWWWWWWWWWWWASSK..",
    ".KSAWWWAAAAAAAAAAAAAAAAAAAAAAAWWWASSK.",
    "KBAWWWAAAAAAAAAAAAAAAAAAAAAAAAAWWWASBK",
    "KBAWWWAAAAAAAAAAAAAAAAAAAAAAAAAWWWASBK",
    "KBAWWWWAAAAAAAAAAAAAAAAAAAAAAAWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWCCCCCCCCCCCCCCCWWWWWWWWWWWWASBK",
    "KBAWWWCCCCCCCCCCCCCCCCCWWWWWWWWWWWASBK",
    "KBAWWWWCCCCCCCCCCCCCCCWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAWWWWCCCCCCCCCCCCCCCCCCCCWWWWWWWASBK",
    "KBAWWWCCCCCCCCCCCCCCCCCCCCCCWWWWWWASBK",
    "KBAWWWWCCCCCCCCCCCCCCCCCCCCWWWWWWWASBK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASBK",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASBK",
    "KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSBK",
    ".KBSAAWWWWWWWWWWWWWWWWWWWWWWWWWAASSBK.",
    "..KBSSSSSSSSSSSSSSSSSSSSSSSSSSSASSBK..",
    "...KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK...",
    "....KBSSSSSSSSSSSSSSSSSSSSSSSSSSBK....",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const lip = { x: -1, y: 29, rows: [
    ".KKKKKKKKKKKKKK.......................KKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKK.....................KKKKKKKKKKKKKKKK",
    "KKaaaaaaaaaaaaKKK...................KKKaaaaaaaaaaaaKK",
    "KKabbbbbbbbbbbaKKK.................KKKaabbbbbbbbbbaKK",
    "KKabccccccccccbaKKK................KKaabbcccccccccaKK",
    "KKabccccccccccbaaKK...............KKKabbbcccccccccaKK",
    "KKabbbbbbbbbbbbbaKKKKKKKKKKKKKKKKKKKaabbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbaKKKKKKKKKKKKKKKKKaabbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbdnnnnnnnnnddddddddbbbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbddddddddddddddddddbbbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK",
    "KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK",
    ".KKKaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const badge = { x: 31, y: -2, rows: [
    ".........KKKKK.........",
    "......KKKEEEEEKKK......",
    ".....KRRRRRRRRREEK.....",
    "....KRRRRRRRRRRREEK....",
    "...KRPPPPPPPRRRRREEK...",
    "..KRPPWWWPPPPRRRRREEK..",
    ".KRRPWWWWWPPPRRRRRREK..",
    ".KRPWWWWWWWPPPRRRRREEK.",
    ".KRRPWWWWWPPPRRRRRREEK.",
    "KMRRPPWWWPPPPRRRRRREEMK",
    "KMRRWWPPPPPPRRRRRRREEMK",
    "KMRRWWRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRRRRRREEMK",
    "KMERRRRRRRRRRRRRRREEEMK",
    ".KMERRRRRRRRRRRRREEEMK.",
    ".KMEERRRRRRRRRRREEEEMK.",
    "..KMEERRRRRRRRREEEEMK..",
    "..KMMEEEEEEEEEEEEEMMK..",
    "...KMMEEEEEEEEEEEMMK...",
    "....KMMMMEEEEEMMMMK....",
    ".....KKMMMMMMMMMKK.....",
    ".......KKMMMMMKK.......",
    ".........KKKKK........."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 26) % 60;
    const first = pulse(k, 4, 9, 10, 16);
    const second = pulse(k, 16, 21, 22, 28);
    const scale = pulse(k, 2, 8, 44, 51) * (.86 + .33 * (first + second));
    paint(tray);
    paint(back);
    paint(card, 0, -Math.round(11 * pulse(k, 25, 36, 46, 57)));
    paint(lip);
    if (scale > 0) stretch(badge, 42, 9, scale, scale);
    return canvas;
  };
})();
return notifier_16bit;
},
function(){
const deflect_16bit = (() => {
  // 攻撃を受け流す　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const blade = { x: -1, y: 3, rows: [
    "...............................................KK.",
    "...........................................KKKKDDK",
    ".......................................KKKKDDDAADK",
    ".....................................KKDDDDAWWABDK",
    "....................................KDDDAAWWWABDK.",
    "...................................KDDAAWWWWACCDK.",
    "..................................KDDAWWWWWACCCDK.",
    ".................................KDDAWWWWWACCCBDK.",
    "................................KDDAWWWWWACCCBDK..",
    "...............................KDDAWWWWWACCCBBDK..",
    "..............................KDDAWWWWWACCCBBBDK..",
    ".............................KDDAWWWWWACCCBBBBDK..",
    "............................KDDAWWWWWAACCBBBBDK...",
    "...........................KDDAWWWWWAACCCBBBBDK...",
    "..........................KDDAWWWWWAACCCBBBBDK....",
    ".........................KDDAWWWWWAACCCBBSSDK.....",
    ".........................KDAWWWWWAACCCBBSSSK......",
    ".........K..............KDAAWWWWWACCCBBSSSK.......",
    "........KHK............KDAAWWWWWACCCBBSSSK........",
    ".......KHGHK..........KDAAWWWWWACCCBBSSSK.........",
    ".......KGGGHK........KDAAWWWWWACCCBBSSSK..........",
    "......KHGGGGHK......KDAAWWWWWACCCBBSSSK...........",
    ".....KHGGYYGGHK....KDAAWWWWWACCCBBSSSK............",
    "......KHGYYYGGHK..KDAAWWWWWACCCBBSSSK.............",
    ".......KHGYYYGGHKKDAAWWWWWABCCBBSSSK..............",
    "........KHGYYYGGOOOOOWWWWAACCCBSSSDK..............",
    ".........KKHYYGYYYGGGOWWAACCCBSSSDK...............",
    "...........KHGYYYdddGGOAACCCBSSSDK................",
    "............KYYYnnnddGOOCCCBSSSDK.................",
    "...........KGGYnnnnnddGOCCBSSSDK..................",
    "...........KGGQdnnndddQOHBSSSDK...................",
    "...........KGGQdddddddQOHSSSDK....................",
    "...........KHGQQdddddQQOHSSDK.....................",
    "............KGGQQdddQQOHHBDK......................",
    "............KHGGQQQQQOHHGHK.......................",
    "............KJHHOQQQOHHYGGHK......................",
    "...........KJJJHHHHHHHYYYGGHK.....................",
    "..........KGGJJJHHHHGDKYYYGGHK....................",
    ".........KJGGGJHHHHGGKKHYYYGGHK...................",
    "........KJJJGGGHHHDDK..KHYYYGGHK..................",
    ".....KKKJJJJJGGGHDDK...KHHYYGHK...................",
    "..KKKOOOGJJJHHGGGDK.....KHGGGK....................",
    ".KGGGGGGGOJHHHHGGK......KHHGHK....................",
    ".KGYYYYYGOOHHHDDK........KHHK.....................",
    "KGGYYYYYGGOGHDDK.........KHK......................",
    "KGGYYYYYGGOHGDK...........K.......................",
    "KGGGGGGGGGOHGK....................................",
    "KHGGGGGGGOOHK.....................................",
    ".KGGGGGGGOHK......................................",
    ".KHHHOOOHHHK......................................",
    "..KHHHHHHHK.......................................",
    "...KKHHHKK........................................",
    ".....KKK.........................................."
  ] };

  const orb = { x: -7, y: -7, rows: [
    ".....aaaaa.....",
    "...aabbbbba....",
    "..acdddcccba...",
    ".acddWddcccba..",
    ".addWWWddccbba.",
    "accWWWWWccccba.",
    "acccWWWcccccbQa",
    "accccWccccccbQa",
    "aQcccccccccbbQa",
    ".acccccccccbQa.",
    ".aQcccccccbQQa.",
    "..aQQbbbbbQQa..",
    "...aQQQQQQQa...",
    "....aaQQQaa....",
    "......aaa......"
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const parry = pulse(t, 11, 17, 20, 33);
    tilt(blade, 16, 35, .19 - .47 * parry);
    if (t >= 4 && t <= 28) {
      const age = t - 17;
      const x = 33 + Math.round(Math.abs(age) * 1.62);
      const y = 24 - Math.round(Math.max(0, age) * 2.12);
      stroke(x, y, x + (age < 0 ? 4 : -5), y + (age < 0 ? 0 : 7), 4, "d");
      paint(orb, x, y);
    }
    if (t >= 17 && t < 26) {
      const age = t - 17;
      for (const [u, v] of [[2,1],[-1,-1],[0,-2],[1,2],[-2,0]]) {
        const x = 31 + age * u, y = 24 + age * v;
        disk(x, y, age < 4 ? 2 : 1, "G");
        dot(x, y, "W");
      }
      if (age <= 4) shine(30, 24, 6 - age);
    }
    return canvas;
  };
})();
return deflect_16bit;
},
function(){
const filesort_16bit = (() => {
  // 大きさで整列　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const red = { x: -1, y: 21, rows: [
    "...KKKKKKK......",
    "..KEEEEEEEK.....",
    ".KEPPPPPPPEK....",
    "KMRRRRRRRREMK...",
    "KMREEEEEEEEEEK..",
    "KMEPPPPPPPPPPEK.",
    "KMRWWWWWRRRRREMK",
    "KMRWWWWWRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPRRRRRRRREMK",
    "KMRPPMMMMMMMREMK",
    "KMRPPMMMMMMMREMK",
    "KMRRRRRRRRRRREMK",
    "KMERRRRRRRRREEMK",
    ".KMEEEEEEEEEEMK.",
    "..KMMMMMMMMMMK..",
    "...KKKKKKKKKK..."
  ] };

  const gold = { x: -1, y: 11, rows: [
    "...KKKKKKK......",
    "..KOOOOOOOK.....",
    ".KOYYYYYYYOK....",
    "KHGGGGGGGGOHK...",
    "KHGOOOOOOOOOOK..",
    "KHOYYYYYYYYYYOK.",
    "KHGWWWWWGGGGGOHK",
    "KHGWWWWWGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYGGGGGGGGOHK",
    "KHGYYOOOOOOOGOHK",
    "KHGYYOOOOOOOGOHK",
    "KHGGGGGGGGGGGOHK",
    "KHOGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOHK.",
    "..KHHHHHHHHHHK..",
    "...KKKKKKKKKK..."
  ] };

  const blue = { x: -1, y: 1, rows: [
    "...KKKKKKK......",
    "..KbbbbbbbK.....",
    ".KbdddddddbK....",
    "KaccccccccbaK...",
    "KacbbbbbbbbbbK..",
    "KabddddddddddbK.",
    "KacWWWWWcccccbaK",
    "KacWWWWWcccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddccccccccbaK",
    "KacddaaaaaaacbaK",
    "KacddaaaaaaacbaK",
    "KacccccccccccbaK",
    "KabcccccccccbbaK",
    ".KabbbbbbbbbbaK.",
    "..KaaaaaaaaaaK..",
    "...KKKKKKKKKK..."
  ] };

  const arrow = { x: 42, y: 7, rows: [
    "......KKKKKKK......",
    ".....KVVVVVVVK.....",
    ".....KVUUUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVWWUUNVK.....",
    ".....KVWWUUNVK.....",
    ".....KVWWUUNVK.....",
    ".....KVWWUUNVK.....",
    ".....KVWWUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".....KVLLUUNVK.....",
    ".KKKKKVLLUUNVKKKKK.",
    "KVVVVVVLLUUNVVVVVVK",
    ".KVNNNNLLUUNNNNNVK.",
    ".KVVNUULLUUUUUNVVK.",
    "..KVVNUUUUUUUNNVK..",
    "...KVNNUUUUUNNVK...",
    "....KVNUUUUUNVK....",
    "....KVVNUUUNVVK....",
    ".....KVVNUNNVK.....",
    "......KVNNNVK......",
    ".......KVNVK.......",
    ".......KVVVK.......",
    "........KVK........",
    ".........K........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const first = pulse(t, 4, 17, 45, 56);
    const second = pulse(t, 17, 30, 41, 47);
    const shift = Math.round(15 * first);
    const lift = Math.round(5 * Math.sin(first * Math.PI));
    const pass = Math.round(15 * second);
    const rise = Math.round(6 * Math.sin(second * Math.PI));
    paint(blue, shift + pass, -lift - rise);
    paint(gold, 30 - pass, rise);
    paint(red, 15 - shift, lift);
    paint(arrow, 2, Math.round(4 * pulse(t, 3, 24, 35, 46)));
    return canvas;
  };
})();
return filesort_16bit;
}
]);
