window.pixelBatch("911-16bit",[
function(){
const swallow_16bit = (() => {
  // ツバメ　12fps・30コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#5495d2",
    C: "#daeaff", W: "#fffefd", E: "#952429", R: "#d64322",
    T: "#ea9647", G: "#ffbf2f", a: "#161e49", b: "#29469b"
  };

  const body = { x: -1, y: 11, rows: [
    ".......................................KKKKKKK.............",
    "......................................KDDDDDDDK............",
    "....................................KKDDDaaaDDDKK..........",
    ".KK...............................KKDDDDaaaaaaaaDK.........",
    "KKKKK...........................KKDDDDaaaaaaaTTTTDK........",
    ".KKKKKK.......................KKDDDDaaaaaaTTTTTTTaDK.......",
    "..KKaaKKK..................KKKDDDaaBBaaaaaTKKKKaaaDDK......",
    "...KKaaaKKK..............KKDDDDaaBBBBBBaaaKKKWWKaaaDK......",
    "...KKKKaaaKKKKKKKK.....KKDDDaaaBBBBBBBaaaaKKKWWKaaaDDK.....",
    "....KKKKKaaaKKKKKKKKKKKDDDaaaBBBBBBBBaaaaaKKKKKKaaKKDDKK...",
    ".....KKKbbaaaaaaaaaKKKDDDaaBBBBBBBBaaaaaaaKBBBBKEaGGGGKKKK.",
    "......KKKKbbbbaaaaaaaDDaaBBBBBBBBBaaaaaaEEEKKKKERRKKKKKKKKK",
    ".......KKKKKKabbaaaDDDaBBBBBBBBaaaaaaaEEEEEERRRRRRKKKKKKDK.",
    ".........KKKKKKaaaDDDaaaaaaaaaaaaaaaCCCEEERRRRRRRRKKDDDKK..",
    "...........KKKKKKDDaaaaaaaaaaaaaCCCCCCCCEEERRRRRREaDDKK....",
    ".............KKaDDaaaaaaaaaaCCCCCCCCCWWWEEEERRRRREDKK......",
    "...........KKKaaaDDaaaaaCCCCCCCCCWWWWWWWWEEEERREEDK........",
    "..........KKKaaaSSDDDCCCCCCCWWWWWWWWWWWWWWWCEEEEDDK........",
    ".........KKaaaSSaaaDDDCCCWWWWWWWWWWWWWWWWWWWCCDDDK.........",
    "........KKaaSSaaaaKKKDDDCCWWWWWWWWWWWWWWWWWCCDDDK..........",
    ".......KKaSSaKKKKKKKKKDDDDCCWWWWWWWWWWWWWWCCDDDK...........",
    "......KKKaaaKKKKKKKK..KKDDDDCCWWWWWWWWWWCCDDDKK............",
    "......KKaaaKKK..........KKKDDDCCCCCCCCCCDDDKK..............",
    ".....KKKaaKKK..............KKKKKKDDDDDDDKKK................",
    ".....KKaaKKK.....................KKKKKKK...................",
    "....KKaaKKK................................................",
    "....KKaKKK.................................................",
    "...KKaKKK..................................................",
    "...KKKK....................................................",
    "..KKKK.....................................................",
    "..KKK......................................................",
    ".KKK.......................................................",
    "..K........................................................"
  ] };

  const high = { x: 4, y: -1, rows: [
    ".KKKKK.............................",
    "KKKKKKKKKKKKK......................",
    ".KKKaaaKKKKKKKKK...................",
    "..KKKaaaaaaaaKKKKKK................",
    "....KKKaaaaaaaaaKKKKK..............",
    "......KKaaaaabbbbbbKKKK............",
    ".......KKKaaaabbbbbbKKKK...........",
    ".........KKaaaaabbbSbbKKK..........",
    "...........KaaaaabbbSbbaKKK........",
    "............KaaaaaabbSSbaaKK.......",
    "............KKaaaaaaabbSbbaKK......",
    ".............KKaaaaaaabbSbbKKK.....",
    "..............KKaaaaaaabbbbbKK.....",
    "...............KKaaaaaaabbbbKKK....",
    "...............KKKaaaaaabbbbbKK....",
    "................KKaaaaabbbbbbaKK...",
    "................KKaaaaaabbbbbbKKK..",
    "................KKKaaaaaaabbbbaKK..",
    ".................KKaaaaaaaaabbbKKK.",
    ".................KKaaaaaaaaaaabaKK.",
    ".................KKaaaaaaaaaaaaKKKK",
    ".................KKaaaaaaaaaaaKKKKK",
    "..................KKaaaaaaaaaKKKKK.",
    "..................KKaaaaaaaaKKKKKK.",
    "..................KKaaaaKKKKKKKKK..",
    "...................KKKKKKKKKKKKK..."
  ] };

  const up = { x: 5, y: 3, rows: [
    ".K...............................",
    "KKK..............................",
    "KKKK.............................",
    ".KKKK............................",
    ".KKaKK...........................",
    ".KKKaKK..........................",
    ".KKKaaKKKKKKKK...................",
    "..KKKaaKKKKKKKKKKKKKK............",
    "..KKKaabbbaaaKKKKKKKKK...........",
    "...KKKaabbbbbbbaaaaaKKK..........",
    "...KKKaabbSSSSSSSSaaaKKKK........",
    "....KKKaabbSSSSSSSSbaaKKKK.......",
    ".....KKaaabbbSSSSSSSbaaaKKK......",
    ".....KKKaabbbKbSSSSSSSbaaKKK.....",
    "......KKaaabbbKKbSSSSSSbaaKKK....",
    ".......KKaaabbbbKbbbbSSSbaaKKK...",
    ".......KKKaKbbbbbKKbbbbbbaaKKK...",
    "........KKKaKKbbbbbKKbbbbbaaKKK..",
    ".........KKKaaKbbbbbaKbbbbbaaKK..",
    ".........KKKKaaKaaabbaaabbbaaaKK.",
    "..........KKKaaaKKaaaaaaaabbaaKK.",
    "...........KKKaaaaKaaaaaaaaaaaaKK",
    "............KKKaaaaaaaaaaaaaaaKK.",
    ".............KKKaaaaaaaaaaaaKKK..",
    "...............KKKKKKKKKKKKKKK...",
    "................KKKKKKKKKKKKK...."
  ] };

  const down = { x: 8, y: 22, rows: [
    "..................KK..........",
    "................KKKKKKK.......",
    "..............KKKKKKaaaKKKK...",
    "............KKKKaabbbbaaaKKKK.",
    "...........KKaabSSSSSSSSaaaKKK",
    "...........KKaabSSSSSSSSbbaaKK",
    "...........KKabbbbbbbbbbbaaKK.",
    "...........KaabbbbbbbbbbaaaKK.",
    "...........KaabbbbbbbbbaaaKK..",
    "...........KaabbbbbbbbaaaKKK..",
    "...........KabbbbbbbbaaaaKK...",
    "...........KabbbbbbbaaaaKKK...",
    "...........KabbbabKaaaaKKK....",
    "..........KaabbaKKaaaaaKKK....",
    "..........KabbaKbaaaaaKKK.....",
    ".........KKabaKaaaaaaKKK......",
    "........KKaaKKaaaaaKKKK.......",
    "........KaaKaaaaaKKKK.........",
    ".......KaaaaaaaaKKK...........",
    "......KKaaaaaaKKKK............",
    ".....KKaaaaaKKKK..............",
    "....KKaaaaKKKKK...............",
    "...KKaaaKKKKK.................",
    "..KKaaKKKKK...................",
    ".KKKKKKKK.....................",
    "KKKKKK........................",
    ".KK..........................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    const flutter = t < 18 ? Math.cos(t * Math.PI / 3) : 1;
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 15));
    stretch(high, 30, 23, 1, .76 + flutter * .24, 1, y);
    paint(body, 0, y);
    if (flutter > 0) stretch(up, 26, 25, 1, flutter, 0, y);
    else stretch(down, 26, 25, 1, -flutter, 0, y);
    return canvas;
  };
})();
return swallow_16bit;
},
function(){
const eagle_16bit = (() => {
  // ワシ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#381d22",
    H: "#623329", J: "#904c2d", O: "#c37538", T: "#ef9714",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const eagle = { x: -1, y: 10, rows: [
    ".......................KKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK............",
    ".................KKKKKKKHHHHHHHKKKKKKK..........",
    "...............KKKKKJJJJJJJJJJJHHHHKKKK.........",
    "..............KKKKJJJJJJJJJJJJJJJHHHHKKK........",
    ".............KKKJJJJJJJJJJJJJJJJJJJHHHKKKK......",
    "............KKKJJJJJJJJJJJJJJJJHHHJJHHHKKKK.....",
    "...........KKKJJJJJJJJJJJJJJHHHHHHHHJHHHHKK.....",
    "..........KKKJJJJJJJJJJJJHHHHHHHHHHHHHHHHKKK....",
    "..........KKJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHKKK...",
    ".........KKKJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    ".........KKJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".........KKJJHHHHHHHHHHHHHHHHHHHHHHJJJJJJJHHKK..",
    ".........KKJJHHHHHHHHHHHHHHHJJJJJJJJJJJJJJHHKK..",
    "........KKKJJJHHHHHHHHHHHHHHJJJJJJJJJJJJJJHHKKK.",
    "........KKDJJJHHHHHHHHHHHHHJJJJJJJJJJJJJJJHHDKK.",
    "........KKDJJJHHHHHHHHHHHHHJJJJJJJJJJJJJJJHHDKK.",
    "........KKDJJJHHHHHHHHHHHHHJJJJJJJJJJJJJJHHHDKK.",
    "........KKDHJJJHHHHHHHHHHHHJJJJJJJJJJJJJJHHHDKK.",
    "........KKDHJJJHHHHHHHHHHHJJJJJJJJJJJJJJJHHHDKK.",
    ".....KKKKKKHHJJHHHHHHHHHHHJJJJJJJJHHJJJJJHHHKKK.",
    "....KKKKKKKDHHJJHHHHHHHHHHJJJJJJJJHHHJJJJHHDKK..",
    "....KKDDDDDDHHHJHHHHHHHHHHHJJJJJJJJHHJJJHHHDKK..",
    "...KKKDDDDDDDHHHHHHHHHHHHHHJJJJJJJJHHHJJHHHKKK..",
    "...KKDCCCCCCDDHHHHHHHHHHHHHHJJJJJJJJHHJHHHHKK...",
    "..KKKDCCCCCCCDHHHHHHHHHHHHHHJJJJJJJJHHJHHHKKK...",
    "..KKDCCCCCCCCCDDHHHHHHHHHHHHHJJJJJJJJJHHHKKK....",
    "..KKDCCCCCCCCCCDDHHHHHHHHHHHHJJJHHJJJJHHKKK.....",
    ".KKKCCCCCCCCCCDDDDHHHHHHHHHHHHJJHHHHJHHHKK......",
    ".KKDCCCCDDCCCDDDKDDDHHHHHHHHHHJHHHHHHHHKKK......",
    "KKKCCCDDDCCCDDDKKKJDDDDHHHHHHHHHHHHHHHKKK.......",
    "KKDCDDDKKCDDDDKKKKJTTDDDDHHHHHHHHHHHHJKKKKKKK...",
    "KKDDKKKKKKDDDKKKKKJTTTOJKDDDDDHHHHHHOJKKKKKKKK..",
    "KKKKKKKKKKKDKKKKOOOOOOOOOOKKKKKKOOOOOOOOOOOOKKK.",
    ".KKKK....KKKKKKOYYYYYYYYYYOKK.KOYYYYYYYYYYYYOKKK",
    "..........KKKKHGGGGGGGGGGGOHK.HGGGGGGGGGGGGGOHKK",
    "............KKHOGGDDGGGDDOOHK.HOGGGDDGGGDDGOOHKK",
    "............KKKHOODDDOODDDHKK.KHOOODDDOODDDOHKKK",
    ".............KKKHHHDDHHHDDKKK.KKHHHHDDHHHDDHKKK.",
    "..............KKKKKDDD.KDDDKK.KKKKKKDDD.KDDDKK..",
    "...............KKKKKDD.KKDDKK..KKKKKKDD.KKDDKK..",
    "..................KKKK.KKKKKK......KKKK.KKKKKK..",
    "...................KKK..KKKK........KKK..KKKK..."
  ] };

  const wing = { x: 1, y: 14, rows: [
    "...................KK.........",
    ".................KKjjKK.......",
    "...............KKjHHjjjKK.....",
    ".............KKHHJJHHHjjjKK...",
    "...........KKHHHJOOJJHHHjjjK..",
    "..........KjHHHJOOOOOJJJHHjjK.",
    ".........KjjHJJOOOOOOOOJJJHjK.",
    ".........KjHJJOOOOOOOJJJJJHjK.",
    "........KjHJJOOOOOOJJJJJJJHjK.",
    ".......KjjHJJJOOOOJJJJJJJJHHjK",
    ".......KjHJJJJJOOOJJJJJJJJHHjK",
    "......KjHHJJJJJJOJJJJJJJJJHHjK",
    ".....KjHHJJJJJJJJJJJJJJJJHHHjK",
    "....KjjHHJJJJJJJJJHJJJJJHHHjK.",
    "....KjHHHJJJJHJJJJHHJJJHHHjjK.",
    "...KjjHHJJJJjjJJJHHHHJHHHjjK..",
    "...KjHHHJJjjjjHJJHHHHHjjHjjK..",
    "..KjjHHJjjjjjHHJjjHHHjjjjjK...",
    "..KjjHjjjjjHHHjjjjHjjjjjjjK...",
    "..KjjjjjjHHHHjjjjHjjjjjjjK....",
    "..KjHjjHHHHjjjjHHHjjjjjjK.....",
    ".KjjHHHHHHjjjjHHHjjjjjKK......",
    ".KjjHHHHHHjjHjjjjjjjKK........",
    ".KjHHHHHHHjjjjjjjjKK..........",
    ".KjHHHjjjjjjKKKKKK............",
    "KjjjjjKKKKKK..................",
    "KjjKKK........................",
    ".KK..........................."
  ] };

  const head = { x: 10, y: -2, rows: [
    ".....................KKKKKKKK...................",
    "...............KKKKKKKKKKKKKKKK.................",
    ".............KKKKKKKKKBBBBBBKKKKK...............",
    "............KKKKBBBAAAAAAAAAABKKKKK.............",
    "...........KKKBBBAAAAWWWWCCAAABBKKKK............",
    ".........KKKKBBAAACWWWWWWWWWWWCCBBKKK...........",
    "........KKKKBAACCWWWWWWWWWWWWWWCCBBKKK..........",
    ".......KKKBAAACWWWWWWWWWWWWWWWWWCABBKK..........",
    "......KKKBAAACWWWWWWWWWWWWWWWWWWWCABKKK.........",
    "......KKBBAACCWWWWWWWWWWWWWWWWWWWCCBBKK.........",
    ".....KKKBAACCCWWWWWWWWWWWWWWWWWWWWCCBKKK........",
    ".....KKBAACCCWWWWWWWWWWWWWWWWWWWWWWCBBKK........",
    "....KKKBACCCCWWSSSSSSSWWWWWWWWWWWWWWCBKKK.......",
    "....KKBAACCCWWWWSSSSSSSSWWWWWWWWWWWWCBBKKKK.....",
    "...KKKBAAACCWWWWWSSSSSSSSSWWWWWWWHHHHABKKKKK....",
    "...KKBBAAACWWWWWWWWSSSSSSSSWWWWWHHHTGGHHHHKKK...",
    "...KKBBAACWWWWWWWWWWSSSSWWWWWWHHHYYYYYYYTHHKKK..",
    "...KKKBAACWWWWCWWWWWWWWWWWWWWHHGGYYYHHYYGGHHKK..",
    "....KKBACWWCCCCWWWWWWWWWWWWWWWTGGGGGGGGGGGGHKKK.",
    "...KKKAACCCCCCCWWWWWWWWWWWWWWWHGGGGGGGGGGGGTHKKK",
    "..KKKBACCCCCCCWWWWWWWWWWWWWWWWWGGGGTTTTGGGGTTHKK",
    ".KKKBAAAAAAAAAWWWWWWCWWWWWWWWWJJJJJJJJJJJJGTTHKK",
    "KKKBAAAAAAAAAAWWCCCCCWWWWCWWWCCGGGGGGGGGJTTTTKKK",
    "KKBBBBBBBAAAAAACCCCCWWWWCCWCCCCJJGGGGJJKKHTTHKK.",
    "KKKKKKKBBBBBBACCCCCCWWCCCCCCACCCJJJJJKKKKKHTHKK.",
    ".KKKKKKKKKKBBACCCCCAWACCCCAAAACAABKKKKKKKKHHKKK.",
    "......KKKKKBBACCAAABAACCCABAAAAABKKKKK..KKKHKK..",
    ".........KKKBAAAABBBBACAABBBAAAABKK......KKKKK..",
    "..........KKBAABBBKBBAAAABKBBAABBKK.......KKK...",
    "..........KKBBKKKKKKBBAABKKKBBABKKK.............",
    "..........KKKKKKKKKKBBABKKKKKKBBKK..............",
    "...........KKKK...KKKBBKKK.KKKKBKK..............",
    "...................KKBKKK....KKKKK..............",
    "...................KKKKK......KKK...............",
    "....................KKK........................."
  ] };

  const eye = { x: 28, y: 10, rows: [
    "DDD...GGG....",
    "DDDDDDGGGGG..",
    "..DDDDDDDDGG.",
    "...GGDDDDDDD.",
    "..GGGKKKWDDDG",
    "..GGGKKKKKKGG",
    "..GGGKKKKKKGG",
    "...GGKHHHHKG.",
    "...GGGKKKKGG.",
    "....GGGGGGG..",
    "......GGG...."
  ] };

  const sharp = { x: 29, y: 12, rows: [
    "DDD........",
    "DDDDDD.....",
    "..DDDDDDD..",
    ".....DDDDDD",
    ".....GGKKDD",
    ".....GGKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const tense = pulse(t, 8, 16, 24, 38);
    paint(eagle);
    paint(wing, -Math.round(tense), -Math.round(3 * tense));
    paint(head);
    paint(tense > .74 ? sharp : eye);
    return canvas;
  };
})();
return eagle_16bit;
},
function(){
const penguin_plain_16bit = (() => {
  // ペンギン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#19172b", D: "#28253e", B: "#3e4364", S: "#667ba7",
    C: "#daeaf4", W: "#fffefd", P: "#ffb29e", H: "#733828",
    J: "#aa5128", O: "#ee7422", G: "#ffb624", Y: "#fff28a"
  };

  const feet = { x: 6, y: 40, rows: [
    "............KKKK........................",
    "......KKKKKKJJJJK.....KKKKKKKK..........",
    "...KKKJJJJJJJJJJK....KJJJJJJJJKK........",
    "..KJJJJJOOOOOOOJJK...KJOOOOOOJJJKK......",
    "..KJJJOOOOOOOOOJJK..KJJOOOOOOOOJJJKK....",
    ".KJJOOOOOGGGOOOOJK..KJJOOOOOGGGGOJJJKK..",
    ".KJOOOGGGGGGOOOOJJK.KJJOGGGGGGGGOOOJJJK.",
    "KJJOGGGGGGOOOOOOJJKKJJOOGGGGGOOOOOOOOJJK",
    "KJOOGGGOOOOOOOOOJJKKJJOOOOOOOOOOOOOOOJJK",
    ".KOOOOOOOOOOOOOJJK..KJOOOOOOOOOOOOOOJJK.",
    ".KJJJJJJJJJJJJJJJK...KJJJJJJJJJJJJJJJJK.",
    "..KKKKKKKKKKKKKKK.....KKKKKKKKKKKKKKKK.."
  ] };

  const farWing0 = { x: 36, y: 22, rows: [
    ".K............",
    "KKK...........",
    "KKKKK.........",
    "KKDKKK........",
    "KKDDKKK.......",
    "KKDDDKKK......",
    "KKDDDDKK......",
    "KKDDDDDKK.....",
    "KKKDDDDDK.....",
    "KKKDDDDDKK....",
    "KKKDDDDDDK....",
    "KKKDDDDDDKK...",
    "KKKDDDDDDDK...",
    "KKKDDDDDDDKK..",
    "KKKKDDDDDDDK..",
    ".KKKKKDDDDDKK.",
    "..KKKKKKDDDDK.",
    "....KKKKKKDDKK",
    "......KKKKKKK.",
    "........KKKK..",
    "..........K..."
  ] };

  const farWing1 = { x: 36, y: 22, rows: [
    ".K.............",
    "KKK............",
    "KKKKK..........",
    "KKDKKK.........",
    "KKDDKKK........",
    "KKDDDKKK.......",
    "KKKDDDKK.......",
    "KKKDDDDKK......",
    ".KKDDDDDKK.....",
    ".KKDDDDDDK.....",
    ".KKDDDDDDKK....",
    ".KKKDDDDDDKK...",
    ".KKKDDDDDDDK...",
    ".KKKDDDDDDDKK..",
    ".KKKKKDDDDDDKK.",
    "..KKKKKKDDDDKK.",
    "....KKKKKKKDDKK",
    "......KKKKKKKK.",
    "........KKKKK..",
    "..........KK..."
  ] };

  const farWing2 = { x: 36, y: 22, rows: [
    ".K..............",
    "KKKK............",
    "KKKKKK..........",
    "KKDKKKK.........",
    "KKDDDKKK........",
    ".KKDDDKKK.......",
    ".KKDDDDDK.......",
    ".KKDDDDDDK......",
    ".KKKDDDDDDK.....",
    ".KKKDDDDDDKK....",
    ".KKKDDDDDDDK....",
    "..KKDDDDDDDDK...",
    "..KKKDDDDDDDKK..",
    "..KKKDDDDDDDDKK.",
    "..KKKKKDDDDDDKK.",
    "...KKKKKKKKDDDKK",
    ".....KKKKKKKKKKK",
    "........KKKKKKK.",
    "............KK.."
  ] };

  const farWing3 = { x: 36, y: 22, rows: [
    ".K...............",
    "KKKK.............",
    "KKKKKK...........",
    "KKDKKKK..........",
    ".KDDDKKK.........",
    ".KKDDDKKK........",
    ".KKDDDDDKK.......",
    ".KKDDDDDDKK......",
    "..KKDDDDDDKK.....",
    "..KKDDDDDDDK.....",
    "..KKDDDDDDDDK....",
    "..KKKDDDDDDDKK...",
    "...KKDDDDDDDDKK..",
    "...KKKKKDDDDDDKK.",
    "...KKKKKKKKKDDDKK",
    "....KKKKKKKKKKKKK",
    "......KKKKKKKKKK.",
    ".........KKKKKKK.",
    ".............KK.."
  ] };

  const farWing4 = { x: 35, y: 22, rows: [
    ".KK................",
    "KKKKK..............",
    "KKKKKKK............",
    ".KKDKKKK...........",
    ".KKDDDKKK..........",
    "..KKDDDDKK.........",
    "..KKDDDDDDK........",
    "..KKKDDDDDDKK......",
    "...KKDDDDDDDKK.....",
    "...KKKDDDDDDDKK....",
    "...KKKDDDDDDDDKK...",
    "....KKKDDDDDDDDKK..",
    "....KKKDDDDDDDDDKK.",
    ".....KKKKKKKDDDDDKK",
    ".....KKKKKKKKKKKKKK",
    "......KKKKKKKKKKKK.",
    ".........KKKKKKKKK.",
    "..............KKK.."
  ] };

  const penguin = { x: 4, y: -1, rows: [
    "..................KKKKKKKKKKKK..................",
    "................KKKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKDDDDDDDDDKKKKKKK............",
    "...........KKKKKKKDDBBBBBBBBBDDKKKKKK...........",
    "..........KKKKKKDDBBSSSBBBBBBBBDDKKKKK..........",
    ".........KKKKKDDBBSSSSSBBBBBBBBBBDDKKKK.........",
    ".........KKKKDBBSSSSSBBBBDDDDDBBBBDDKKK.........",
    "........KKKKDBBBSSSBBBDDDDDDDDDDDDDDKKKK........",
    ".......KKKKDBBBBBBBDDDDDCWWWWWDDDDDDDKKKK.......",
    "......KKKKDDBBBBBDDDDCCWWWWWWWWWDDDDDKKKK.......",
    "......KKKDDBBBBDDDDDCWWWWWWWWWWWWWDDDDKKKK......",
    "......KKKDBBBBDDDDDCWWWWWWWWWWWWWWWDDWKKKK......",
    "......KKKDBBDDDDDDCCWWWWWWWKKKKWWWWWWWDKKK......",
    ".....KKKKBDDDDDDDCCWWWWWWWKKKWWKWWWWWWDKKK......",
    ".....KKKDDDDDDDDDCCWWWWWWWKKKWWKWWWWWWHKKKKK....",
    ".....KKKDDDDDDDDDCWWWWWWWWKKKKKKWWWWHGGHHKKKKK..",
    ".....KKKDDDDDDDDCCWWWWWWWWKKKKKKWWGGYYYYYHHKKKK.",
    ".....KKKDDDDDDDDCCWWWWWWWWKKKKKKWWGGYYYYYGGHHKKK",
    ".....KKKDDDDDDDDCCWWWWWWWWKBBBBKWWHGGGGGGGGGGHKK",
    "....KKKKDDDDDDDDDCWWPPPWWWWKKKKWWHHGGGGGGGGGGHKK",
    "....KKKKDDDDDDDDDCPPPPPPPWWWWWWWWHHGGGGGHHHHHKKK",
    "....KKKDDDDDDDDDDCCWPPPWWWWWWWWWWWHHHHHHHHHKKKK.",
    "....KKKDDDDDDDDDDDCCWWWWWWWWWWWWWWWWHHHKKKKKKK..",
    "...KKKKDDDDDDDDDDDSCWWWWWWWWWWWWWWWWWKKKKKKK....",
    "...KKKKDDDDDDDDDDDSSCWWWWWWWWWWWWWWWSKKK........",
    "...KKKKDDDDDDDDDDSSCWCCWWWWWWWWWWWWWSKK.........",
    "...KKKKDDDDDDDDDDSSCWWWWCWWWWWWWWWWWSKKK........",
    "..KKKKKDDDDDDDDDSSCCWWWWWWWWWWWWWWWWCKKK........",
    "..KKKKKDDDDDDDDDSSCCWWWWWWWWWWWWWWWWWKKK........",
    "..KKKKKDDDDDDDDDSCCWWWWWWWWWWWWWWWWWWSKK........",
    "..KKKKKDDDDDDDDSSCCWWWWWWWWWWWWWWWWWWSKKK.......",
    "..KKKKDDDDDDDDDSCCCWWWWWWWWWWWWWWWWWWCKKK.......",
    "..KKKKDDDDDDDDSSCCCWWWWWWWWWWWWWWWWWWWKKK.......",
    "..KKKKDDDDDDDDSCCCWWWWWWWWWWWWWWWWWWWWSKK.......",
    "..KKKKDDDDDDDSSCCCWWWWWWWWWWWWWWWWWWWWSKK.......",
    "..KKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWWWWWCSKK.......",
    "..KKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWWWWWCKKK.......",
    "..KKKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWWWCSKKK.......",
    ".KKKKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWWWCSKK........",
    ".KKKKKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWCCSKK........",
    ".KKKKKKKDDDDDDDSCCCCCWWWWWWWWWWWWWWCCKKK........",
    ".KKKKKKKKDDDDDDSSCCCCCCWWWWWWWWWWCCCSKKK........",
    "KKKKKKKKKDDDDDDDSSCCCCCCCCCWWWCCCCSSKKK.........",
    "KKKKKKKKKKKDDDDDSSSSCCCCCCCCCCCCCSSKKK..........",
    "KKKKKKKKKKKKKDDDDSSSSCCCCCCCCCCSSKKKKK..........",
    "KKKKKKKKKKKKKKKKDDDSSSSSSSSSSSSSKKKKK...........",
    ".KKK...KKKKKKKKKKKDDDSSSSSSKKKKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKKKKKKKKKKKKKKKK...............",
    "..................KKKKKKKKKKK..................."
  ] };

  const flipper0 = { x: 0, y: 21, rows: [
    ".............K.....",
    "...........KKKK....",
    "..........KKBDKKK..",
    "........KKKBBBBDKK.",
    ".......KKKBSBBBBDKK",
    "......KKKBSBBBBDDKK",
    "......KKBSBBBBDDDK.",
    ".....KKDSBBBBBDDKK.",
    ".....KKBBBBBBDDDKK.",
    "....KKDBBBBBDDDKKK.",
    "....KKBBBBBDDDKKK..",
    "...KKDBBBBDDDKKKK..",
    "...KKBBBDDDDDKKK...",
    "..KKDBDDDDDDKKK....",
    "..KKDDDDDDDKKK.....",
    ".KKDDDDDDDKKK......",
    ".KKDDDDDDKKK.......",
    "KKDDDDDDKKK........",
    "KKKDDDKKKK.........",
    ".KKDKKKKK..........",
    ".KKKKKKK...........",
    ".KKKKKK............",
    "..KKK.............."
  ] };

  const flipper1 = { x: -1, y: 21, rows: [
    "..............K.....",
    "............KKKK....",
    "..........KKKBDKKK..",
    "........KKKKBBBBDKK.",
    ".......KKKKBSBBBBDKK",
    "......KKKDBSBBBBDDKK",
    "......KKDBSBBBBDDDK.",
    ".....KKDBSBBBBDDDKK.",
    ".....KKDBBBBBDDDDK..",
    "....KKDBBBBBDDDDKK..",
    "....KKBBBBBDDDDKK...",
    "...KKDBBBDDDDDKKK...",
    "..KKDBBDDDDDDKKK....",
    "..KKDDDDDDDDKKK.....",
    ".KKDDDDDDDDKKK......",
    ".KKDDDDDDDKKK.......",
    "KKDDDDDDDKKK........",
    "KKKDDDDKKK..........",
    ".KKDDKKKK...........",
    ".KKKKKKK............",
    ".KKKKKK.............",
    "..KKK..............."
  ] };

  const flipper2 = { x: -2, y: 21, rows: [
    "...............K.....",
    ".............KKKK....",
    "...........KKKBDKK...",
    ".........KKKKBBBBDK..",
    "........KKKBBSBBBBDK.",
    ".......KKDBSSBBBBDDKK",
    ".......KDSSBBBBBDDKKK",
    "......KDDBBBBBBDDDKK.",
    ".....KKDBBBBBDDDDKKK.",
    "....KKDBBBBBDDDDKKK..",
    "....KDBBBBBDDDDKKKK..",
    "...KKDBBBDDDDDKKKK...",
    "..KKDBBDDDDDDKKKK....",
    ".KKDDDDDDDDKKKKK.....",
    ".KKDDDDDDDKKKK.......",
    "KKDDDDDDDKKKK........",
    "KKKDDDDKKKKK.........",
    "KKKDDKKKKK...........",
    "KKKKKKKKK............",
    "KKKKKKKK.............",
    ".KKKKK..............."
  ] };

  const flipper3 = { x: -3, y: 21, rows: [
    "...............KK.....",
    "............KKKKKK....",
    "..........KKKKKBDKK...",
    ".........KKKKBSBBBKK..",
    "........KKKBBSBBBBBKK.",
    ".......KKDBSSBBBBBDDKK",
    ".......KDBSBBBBBDDDKK.",
    "......KDDBBBBBBDDDDKK.",
    ".....KKDBBBBBBDDDDKK..",
    "....KKDBBBBBDDDDDKK...",
    "...KKDDBBBDDDDDKKKK...",
    "..KKDDBBDDDDDDKKKK....",
    "..KKDDDDDDDDKKKKK.....",
    ".KKDDDDDDDDKKKKK......",
    "KKDDDDDDDKKKKK........",
    "KKDDDDDKKKKKK.........",
    "KKDDKKKKKKK...........",
    "KKKKKKKKK.............",
    "KKKKKKKK..............",
    ".KKKKK................"
  ] };

  const flipper4 = { x: -4, y: 21, rows: [
    ".................KK...",
    ".............KKKKKKK..",
    "...........KKKKBBDKKK.",
    "..........KKKBBSBBDKK.",
    ".........KKBBSSBBBBDKK",
    "........KKBSSBBBBBBBDK",
    ".......KKBBBBBBBBBBDK.",
    ".....KKKDBBBBBBBBDDKK.",
    "....KKKDBBBBBBBDDDKK..",
    "...KKKDBBBBBBDDDDKK...",
    "..KKKDBBBBDDDDDKKKK...",
    ".KKKDDDDDDDDDDKKKK....",
    "KKKDDDDDDDDDKKKKK.....",
    "KKDDDDDDDDDKKKKK......",
    "KKDDDDDDDKKKKK........",
    "KKDDDDKKKKKK..........",
    "KKKKKKKKKK............",
    ".KKKKKKK..............",
    "...KKK................"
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
    const a = t * Math.PI / 24;
    const x = Math.round(1.5 * Math.sin(a));
    const flap = pulse(t, 5, 13, 16, 25) + pulse(t, 25, 31, 32, 40);
    paint(feet, 0, 2);
    const pose = Math.round(4 * flap);
    paint([farWing0, farWing1, farWing2, farWing3, farWing4][pose], x);
    bend(penguin, (j, y) => x * (46 - y) / 36);
    paint([flipper0, flipper1, flipper2, flipper3, flipper4][pose], x);
    return canvas;
  };
})();
return penguin_plain_16bit;
},
function(){
const dolphin_16bit = (() => {
  // イルカ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#242440", B: "#3e547d", S: "#528dcc",
    A: "#85c8ed", C: "#cceeff", W: "#fffefd", P: "#ffa29b",
    Q: "#0b5263"
  };

  const fluke = { x: -4, y: 24, rows: [
    ".....................K......",
    "....................KDK.....",
    "...................KDDDKK...",
    "...................KDDBDDK..",
    "..................KDDBBBBDK.",
    ".................KDDBBBSBBDK",
    "................KDDDBBSBBDK.",
    ".............KKKKDDBBSBBBDK.",
    "...........KKDDDDDBBSSBBDK..",
    ".........KKDDDBBBBBSSBBDDK..",
    ".......KKDDDBBSSSSSSBBDDK...",
    "...KKKKDDDBBSAASSSSBBBDK....",
    ".KKDDDDBBBAAASSSSSBBBDDK....",
    "KDDBBBBBAASSSSSSBBBBDDK.....",
    ".KDDBBBBSSSSSSSBBBDDDK......",
    "..KDDBBBBBBBBBBBDDDKK.......",
    "...KDDDDDDDDBBBDDKK.........",
    "....KKKKKKKDDBBDDK..........",
    "..........KDDBBBDK..........",
    "...........KDDBBDK..........",
    "............KDDBDK..........",
    ".............KDDDK..........",
    "..............KKDK..........",
    "................K..........."
  ] };

  const body = { x: 10, y: 2, rows: [
    "..........KKKK....................................",
    ".........KDDDDKKKK................................",
    "..........KDBBDDDDK...............................",
    "..........KDDBBBDDDK..............................",
    "...........KDBBBBBDDK.............................",
    "...........KDCCBBBBDDK............................",
    "............KDBCCBBBDDK...........................",
    "............KDBBBBBBBBDKKKKKKKKKKK................",
    "............KDBBBBBBBBBDDDDDDDDDDDKK..............",
    "...........KDBBBBBBBBBBBBSAAASSSSDDDKK............",
    "...........KDBBBBSSSSSAAAAAAAAAAASSDDDKK..........",
    "..........KDBBBSSSAAAAAAAAAAAAAAAAAASDDDK.........",
    "........KKDBBSSAAAWWWAAAAAAAAAAAAAAAASSDDK........",
    ".......KDBBBSAAWWWWWWAASSSSSAAAAAAAAAASSDK........",
    "......KDBBBSAWWWWWWAASSSSSSSSSSSKKKAAADDSDK.......",
    ".....KDBBBSAAWWWAASSSSSSSSSSSSSKKWWKSSSSSDDK......",
    ".....KDBBAAAAAAASSSSSSSSSSSSSSSKKWWKSSSSSSDKKKKK..",
    "....KDBBAAAAAASSSSSSSSSSSSSSSSSKKKKKSSSSSSDDDDDDK.",
    "....KDBBAAAAASSSSSSSSSSSSSSSSSSKQQQKSSSSSSSSSBBBK.",
    "...KDBBAAAAASSSSSSSSSSSSSSSSSSSSKKKSSSSSSSSSSSSSDK",
    "...KDBSAAAASSSSSSSSSSSSSSSSSSPPPSSSCCCCCSSSSSDDBDK",
    "..KDBSSAAASSSSSSSSSSSSSSSSSSPPPPPCDDDCCCCDDDDBBDK.",
    "..KDBSSAASSSSSSSSSCCCCCCSSSSSPPPCCDDDDDDDCCBBDDK..",
    ".KDBBSAASSSSSSSSCCCCCWWWCCCCCCCCCWWWDDDDBBBDDDK...",
    ".KDBSSASSSSSSSCCCWWWWWWWWWWWCCCWWWWWWWBDDDDDKK....",
    ".KDBSSSSSSSSCCCWWWWWWWWWWWWWWWWWWWWWCDDDKKKK......",
    ".KDBSSSSSSSCCCWWWWWWWWWWWWWWWWWWWWCCDKKK..........",
    ".KDBSSSSSSCCWWWWWWWWWWWWWWWWWWWCCCDDK.............",
    ".KBSSSSSBBCWWWCCCCCWWWWWWWCCCCCCCDDK..............",
    "KDBSSBBBBCWWCCCCCCCCCCCCCCCCCCCCDDK...............",
    "KDBBBBBBCCCCCDDDDDBCCCCCCCCCDDDKKK................",
    "KDBBBDDCCDDDDKKKKKKDDDDDDDDKKKK...................",
    "KDDDDDDDDDDKK......KKKKKKKK.......................",
    "KDDDDDDDDKK.......................................",
    ".KKDDDDKK.........................................",
    "...KKKK..........................................."
  ] };

  const fin = { x: 21, y: 25, rows: [
    "....KDSSSSBBBDK",
    "....KDSSSSBBDDK",
    "....KDSSSBBBDK.",
    "...KDDSSSBBDDK.",
    "...KDDSSBBBDDK.",
    "...KDDSSBBDDK..",
    "...KDDSBBDDK...",
    "...KDBBBDDK....",
    "..KDDBBDDK.....",
    "..KDBBDKK......",
    ".KDDBDK........",
    ".KDBDK.........",
    "KDDDK..........",
    ".KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const a = t * Math.PI / 18;
    const y = Math.round(1.45 * Math.sin(a));
    tilt(fluke, 16, 31, .35 * Math.sin(a - .58), 0, y);
    paint(body, 0, y);
    tilt(fin, 29, 24, .14 * Math.sin(a + .6), 0, y);
    return canvas;
  };
})();
return dolphin_16bit;
},
function(){
const goldfish_16bit = (() => {
  // 金魚　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#84162d", E: "#ca2024",
    R: "#fb3c20", P: "#ff8980", H: "#733828", T: "#ff9b1f",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffda94", F: "#fff2ce",
    Z: "#ff9845a0", p: "#ff90b5", s: "#ffb060da", o: "#f9601c"
  };

  const tail = { x: -1, y: 7, rows: [
    ".KKKKKK....................",
    "KMMMMMMKK..................",
    ".KMEEMMMMKK................",
    ".KMMoooEEMMKK..............",
    "..KZEoooooEEMKK............",
    "..KZZZoosooEEMMK...........",
    "...KZZZZosooEEMMK..........",
    "...KZZZZossoTTEMMK.........",
    "...KZZZZoossTTTEMMK........",
    "...KZZZooosssTTTEMMK.......",
    "...KMZZoooosssTTTEEMK......",
    "..KMMZsssoossssTTTEEMK.....",
    "..KMEooossssssssTTTEEMK....",
    ".KMMEEoooooosssssTTTEEMK...",
    "..KMMEEEoooooooossTToEEMK..",
    "...KKMMEEEooooooooooooEEMK.",
    ".....KKMMEEEoooooooooooEEMK",
    ".......KKMMEEEooooooooooMK.",
    ".....KKMMEEEoooooooooooMK..",
    "...KKMMMEEEooooooossooMK...",
    "..KMMMMEEooooooosssooMMK...",
    ".KMMMEEEooooosssIsooMMK....",
    "..KMEEooooosssIIooEMMK.....",
    "...KMoooossssIsooEMMK......",
    "...KMZZoossIIsooEMMK.......",
    "....KZZZZoIsoooEMMK........",
    "....KZZZZIsooEEMMK.........",
    "....KMZZooooEEMMK..........",
    "...KMMZZooEEEMKK...........",
    "...KMEZooEEMMK.............",
    "...KMEoEEMMMK..............",
    "...KMEEMMMKK...............",
    "..KMMMMMKK.................",
    "..KMMKKK...................",
    "...KK......................"
  ] };

  const fish = { x: 13, y: 1, rows: [
    ".....................KKK...................",
    "...................KKKKKK..................",
    "......KKKKK.......KKKKMKK..................",
    ".....KKKKKKKKKK.KKKKMMMKK..................",
    ".....KKMMMKKKKKKKKKMRMKKK..................",
    ".....KKMMMMMMMKKKMMRRMKKKKKKKKKKK..........",
    ".....KKKMRRMMMMMMMRRRKKKKKKKKKKKKK.........",
    "......KKMRooPRRMMRRRRMMMMMMMMMMMKK.........",
    "......KKMMooPoRRRPRRMMMMMMMRRRMMKK.........",
    "......KKMMRooPooRRRRRRRRERRRRRMKKK.........",
    "......KKKMMooRRRRRRRRRTTTToREMMKKK.........",
    "......KKKMMRRRRRTTTTTTTTTTTToooMKKKK.......",
    "......KKMRRRRTTTTTYYYTTTTTTTTTTooKKKK......",
    ".....KKKRRRRTTTYYYYYYTTTTTTTTFFFTooKKK.....",
    "....KKKRRRRTTYYYYYYTTTTTTTFFFFFFFFFoKKK....",
    "...KKKRRRRRTTYYYTTTTTTTTTFFFKKKKKKFFoKKK...",
    "..KKKRRRRRTTTTTTTTTTTTTTFFFKKKKKWWKFFoKKK..",
    "..KKMRRRRTTTTTTTTTTTooooFFFKKKKKWWKFFoMKK..",
    ".KKKRRRRTTTTTTTGTTTGooooFFFKKKKKKKKFFoEKKK.",
    ".KKMRRRRRRTTTTTTGTGooooFFFFKKKKKKKKFFFoMKK.",
    ".KKRRRRRRRooTTGTTGoooooFFFFKKKKKKKKFFFoMKK.",
    "KKKRRRRRRGoooGoTTooooooFFFFKKKKKKKKFFFoEKKK",
    "KKMRRRRRRRGoGoooooooooooFFFKKKKKKKKFFoEEMKK",
    "KKMRRRRRRRRGoooooooooYooFFFKHHHHHHKFFoEEMKK",
    "KKMRRRRRRRRoooooYoooYoooFFFFKKKKKKFFFoEEMKK",
    "KKMERRGRRRRGoooooYoYoooooFFFFFFFFFFFoEEEMKK",
    "KKMMRRRGGRGRRoooooYoooooooFFFFFFPPPoREIMMKK",
    "KKKMERRRRGRRRRoooooooooooooooFPPPPPPPIEMKKK",
    ".KKMERRRRRRRRRRRooooooooooooooooPPPIFFEMKK.",
    ".KKMMERRRRRRRRRRRRoooooooooooooRIIFFFEMMKK.",
    ".KKKMMERRRRRRRRRRRRRRRoooooRRRIIFFFIIMMKKK.",
    "..KKMMEERIIRRRRRRRRRRRRRRRRIIIFFFFIIEMMKK..",
    "..KKKMMEERIIIIIRRRRRRIIIIIFFFFFFFIIEMMKKK..",
    "...KKKMMMEEIIIIIIIIIFFFFFFFFFFFIIEMMMKKK...",
    "....KKKMMMEEEIIIFFFFFFFFFFFFFIIIEMMMKKK....",
    ".....KKKMMMMEEIIIIIIFFFFFFIIIIEMMMMKKK.....",
    "......KKKKMMMMEEIIIIIIIIIIIEEMMMMKKKK......",
    ".......KKKKMMMMMMMEIIIIEEMMMMMMMKKKK.......",
    ".........KKKMMMMMMMMMMMMMMMMMKKKKK.........",
    "..........KKMMMRRRMMMMMMMKKKKKKKK..........",
    "..........KKKMMRRRRMKKKKKKKKKK.............",
    "...........KKMMRRMMKKKKKKK.................",
    "...........KKKMMMKKKK......................",
    "............KKMKKKKK.......................",
    "............KKKKKK.........................",
    ".............KKK..........................."
  ] };

  const fins = { x: 21, y: 25, rows: [
    "...........KKKK.",
    ".......KKKKMMMMK",
    "......KMMMMTTTMK",
    ".....KMTTTTITMMK",
    "....KMTTTIITTMMK",
    "...KMTTIITTTMMMK",
    "..KMTIITTTTTMMK.",
    ".KMTTTTTTTTMMK..",
    "KMMMMMMMMMMMK...",
    ".KKKKKMMMMMK....",
    "......KKKKK....."
  ] };

  const mouth = { x: 48, y: 23, rows: [
    "...KKK...",
    "..KpppK..",
    ".KpppppK.",
    "KpppppppK",
    "KEppMMMMK",
    "KEEpppEEK",
    ".KEEEEEK.",
    "..KEEEK..",
    "...KKK..."
  ] };

  const open = { x: 48, y: 22, rows: [
    "...KKK...",
    "..KMMMK..",
    ".KMPPPMK.",
    ".KPPPMPK.",
    "KPPPMMMPK",
    "KRPPMMMRK",
    "KRRPMMMRK",
    ".KRRRMRK.",
    ".KMRRRMK.",
    "..KMMMK..",
    "...KKK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const a = t * Math.PI / 21;
    const y = Math.round(Math.cos(a));
    stretch(tail, 20, 24, .92 + .13 * Math.sin(2 * a), 1 + .07 * Math.cos(a * 2), 0, y);
    paint(fish, 0, y);
    tilt(fins, 34, 27, Math.sin(3 * a) * .21, 0, y);
    paint(t % 14 >= 5 && t % 14 < 9 ? open : mouth, 0, y);
    return canvas;
  };
})();
return goldfish_16bit;
},
function(){
const octopus_16bit = (() => {
  // タコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#731634",
    E: "#bd1530", R: "#ef3543", P: "#ff8187", I: "#ffdf9e",
    F: "#fff2ce", p: "#ffb198"
  };

  const rear = { x: 5, y: 25, rows: [
    "........KK.......................K.........",
    ".......KMMKKKK.................KKMK........",
    ".......KMMMMMMKK.............KKMMMK........",
    ".......KMMMMMMMMK.KKKK.....KKMMMEMMK.......",
    ".......KMMMMMMMMKKMMMMKKKKKMMMEEEMMK.......",
    ".......KMEEEEEMMMMMMMMMMMMMMMEEEEEMK.......",
    ".......KMEEEEEMMMMMMMMMMMMMMMMEEEEMMK......",
    "......KMMEEEEMMMEEEEMMMEMMMMMMEEEEMMK......",
    "......KMMEEEEMMMEEEEMMMEEMMMMMMEEEEMMK.....",
    "......KMMEEEEMKMMEEEMMMEEEMMKMMEEEEMMK.....",
    "......KMEEEEMMKMMEEEEMMEEEMMKMMMEEEMMK.....",
    "......KMEEEEMMKKMEEEEMMEEEEMKMMMEEEMMMK....",
    ".....KKMEEEEMMKKMMEEEMMEEEEK.KMMMEEEMMK....",
    "...KKMMMEEEMMK.KMMEEEMMEEEEK.KMMMEEEMMMKK..",
    ".KKMMMEEEEEMMK.KMMEEEMMEEEMK..KMMMEEEEMMMK.",
    "KMMMEEEEEMMMK...KMEEEMMMEEMK...KMMEEEEEEMMK",
    "KMEEEMMMMMKK....KMMEEEMMEEMMK...KMMEEEEEEMK",
    "KMMMMMMMKK......KMMEEEMMEEMMK....KMMMMMMMK.",
    ".KKMMMKK........KMMEEEMMEEEMK.....KKKMMMMK.",
    "...KKK..........KMMEEMMMEEEMK........KKKK..",
    "...............KMMEEEMMMEEEMMK.............",
    "...............KMMEEMKKMEEEMMK.............",
    "...............KMMEMMKKMEEMMMK.............",
    "...............KMMMMK..KMMMMK..............",
    "................KKKK...KMMKK...............",
    "........................KK................."
  ] };

  const left0 = { x: -2, y: 24, rows: [
    "...................K..",
    ".................KKMK.",
    "...............KKRMMK.",
    "..............KRRRMMK.",
    "...KKKKKK....KRRRRMMK.",
    "..KMMMMMMK..KMRRRRMMK.",
    "..KMMEEMMK..KMRRRRMMMK",
    ".KMMEEEEEMK.KMRRRREMMK",
    ".KMEEEEEEMK.KRRRRREMMK",
    "KMEEEEMEEMKKMRRRRREMMK",
    ".KMEEEMMMKKKMRRRREEMMK",
    ".KMEEEMMMKKRRRRPPPMMMK",
    "..KMERRRRRRRRRPPPPPMK.",
    "..KMMERRIRRRIEEPPPMK..",
    "...KMMEIIIRIIIEEMMK...",
    "....KMMMIEEEIEMMMK....",
    ".....KKMMEEMMMMKK.....",
    ".......KKMMKKKK.......",
    ".........KK..........."
  ] };

  const left1 = { x: -2, y: 24, rows: [
    "...................K.",
    ".................KKMK",
    "...............KKRMMK",
    "...KKKKKK.....KRRREMK",
    "..KMMMMMMK...KRRRREMK",
    ".KMMMEEMMK..KMRRRREMK",
    ".KMEEEEEEMK.KMRRRREMK",
    "KMEEEEEEEMK.KRRRRREMK",
    "KMEEEEEEMMKKMRRRRREMK",
    ".KMEEEMMMKKKMRRRRREMK",
    ".KMEEEMKMKMRRRRRREEMK",
    ".KMEERRRRRRRRRPPPEMMK",
    "..KMEERIRRRIRPPPPPMK.",
    "..KMMEIIIRIIIEPPPMK..",
    "...KMMMIEEEIEEEMMK...",
    "....KKMMEEEEMMMMK....",
    "......KKMMMMKKKK.....",
    "........KKKK........."
  ] };

  const left2 = { x: -2, y: 24, rows: [
    "...................KK.",
    "....KK...........KKMMK",
    "...KMMKKK.....KKKRRMMK",
    "..KMMEMMMK...KRRRRRMMK",
    "..KMEEEEMK..KMRRRREMMK",
    ".KMEEEEEEMK.KRRRRREMMK",
    "KMEEEEEEEMKKMRRRRREMMK",
    "KMEEEEMEMK.KMRRRRRMMK.",
    ".KEEEMMMMK.KRRRRREMMK.",
    ".KEERRMMKKKRRRRRREMMK.",
    ".KEEERRRRRRRRRPPPEMMK.",
    "..KEEERIRRRRRPPPPPMMK.",
    "..KMEEIIIRRIRRPPPMMK..",
    "...KMMEIEEIIIEEMMKK...",
    "....KMMEEEEIEEMKK.....",
    ".....KKMMMMKKKK.......",
    ".......KKKK..........."
  ] };

  const left3 = { x: -2, y: 24, rows: [
    "....KK.............KK.",
    "...KMMKKK........KKMMK",
    "..KMMEMMMK....KKKRRMMK",
    ".KMEEEEEMK...KRRRRRMMK",
    "KMEEEEEEEMK.KMRRRREMK.",
    "KMEEEEEEEMK.KRRRRREMK.",
    "KMEEEEMEMK.KMRRRRREMK.",
    ".KEEEMMMMK.KRRRRRRMMK.",
    ".KEERRMMKKKRRRRRREMMK.",
    ".KMEERRRRRRRRRRRREMK..",
    ".KMMEEIRRRRRRPPPEEMK..",
    "..KMEIIIRRIRPPPPPMMK..",
    "...KMEIEEIIIEPPPMMK...",
    "....KMEEEEIEEMMMKK....",
    ".....KMMMMMMMMKK......",
    "......KKKKKKKK........"
  ] };

  const left4 = { x: -2, y: 23, rows: [
    "....KK................",
    "..KKMMKKK..........KK.",
    ".KMMEEMMMK.......KKMMK",
    "KMEEEEEEMK....KKKRRMMK",
    "KMEEEEEEEMK..KRRRRRMK.",
    "KMEEEEEEEMK.KMRRRREMK.",
    ".KEEEEMEMK..KRRRRREMK.",
    ".KEEEMMMMK.KMRRRRREMK.",
    ".KMERRMMKKKRRRRRRRMK..",
    ".KMEERRRRRRRRRRRREMK..",
    "..KMEIRRRRRRRRRRREMK..",
    "..KMIIIRRIRRPPPEEEK...",
    "...KMIEEIIIPPPPPMMK...",
    "...KMEEEEIEEPPPMKK....",
    "....KMMMMMMMMMKK......",
    ".....KKKKKKKKK........"
  ] };

  const left5 = { x: -2, y: 21, rows: [
    ".....K.................",
    "....KMKK...............",
    "...KMMMMKK.............",
    "..KMMEEMMMK.........KK.",
    ".KEEEEEEMMK...KKKKKKMMK",
    ".KEEEEEEEMK..KRRRRRRMMK",
    ".KEEEEEEEMK.KMRRRRRMMK.",
    ".KEEEMMEMK.KMRRRRRRMMK.",
    "KMEERMKMMK.KMRRRRRMMK..",
    "KMMEERRMKKKMRRRRRRMMK..",
    "KMMEERRRRRRRRRRRREMMK..",
    ".KMMEIRRRRRRRRRRREMK...",
    ".KMMIIIRRIRRPPPREMMK...",
    "..KMMIEEIIIPPPPPEMK....",
    "..KMMEEEEIEEPPPMMMK....",
    "...KMMMMEEEEEMMMKK.....",
    "....KKKKMMMMMKKK.......",
    "........KKKKK.........."
  ] };

  const left6 = { x: -2, y: 20, rows: [
    "......K................",
    "....KKMKK..............",
    "..KKMEEMMK.............",
    ".KMEEEEEMMK............",
    ".KMEEEEEEMK............",
    ".KMEEEEEEEK....KKKKKKK.",
    ".KEEEEMEEMK..KKRRRRRMMK",
    "KMEEEEMEMK..KMRRRRREMK.",
    "KMEERMKMMK.KMRRRRRREMK.",
    "KMMEERRMKKKKRRRRRREMK..",
    ".KMEEIRRRRRRRRRRREEMK..",
    ".KMEIIIRRRRRRRRRREMK...",
    "..KMEIRRIRRRRRRREEMK...",
    "..KMEEEIIIRPPPEEEMK....",
    "...KMMEEIEPPPPPEEMK....",
    "....KKMMMEEPPPMMMK.....",
    "......KKKKMMMMKKK......",
    "..........KKKK........."
  ] };

  const right0 = { x: 33, y: 20, rows: [
    "..............KKKKK.....",
    ".............KMMMMMK....",
    ".............KRRRMMMK...",
    "............KMRRRRRRK...",
    "............KMRRRRRRMK..",
    "...........KMMRRRRRRMMK.",
    ".KKKKKKK....KMMMRRRRRMK.",
    "KMMRRRMMKK...KKMMMRIRMMK",
    ".KMMRRRRRMK...KMMMIIIMMK",
    "..KMMRRRRRMKK.KMMRRIRMK.",
    "...KMRRRRRRMMKMMRRRRMMK.",
    "....KMRRRRRRMMRRRRIRMMK.",
    ".....KMRRRRRRRRRRIIIMMK.",
    "......KMRRRRRRPPPRIMMK..",
    ".......KRRRRRPPPPPMMMK..",
    "........KRRRRRPPPMMMK...",
    ".........KKMRRRRMMKK....",
    "...........KKKMMKK......",
    "..............KK........"
  ] };

  const right1 = { x: 34, y: 20, rows: [
    "..............K........",
    ".............KMKK......",
    ".............KRMMKK....",
    "............KMRRMMMK...",
    "............KRRRRRMMK..",
    "..KK.......KMRRRRRRMK..",
    ".KRRKKKK...KMMRRRRRMMK.",
    "KMMRRRMMK...KMMMRRRRMK.",
    ".KMRRRRRMK...KKMMRRRMMK",
    ".KMMRRRRRMK..KMMMRIRMMK",
    "..KMRRRRRRMK.KMMRIIIMK.",
    "...KMRRRRRMMKMMRRRIMMK.",
    "...KMRRRRRRMMRRRRIRMK..",
    "....KMRRRRRRRRRRIIIMK..",
    ".....KRRRRRRPPPRRIMK...",
    ".....KMRRRRPPPPPRMMK...",
    "......KMMRRRPPPRMMK....",
    ".......KKMMMRRMMMK.....",
    ".........KKKKMMKK......",
    ".............KK........"
  ] };

  const right2 = { x: 34, y: 21, rows: [
    "..............KK.......",
    ".............KMMKK.....",
    ".............KMRMMKK...",
    "............KMMRRMMMK..",
    ".KKK........KMRRRRRMK..",
    "KMMRKKKK...KMMRRRRRRMK.",
    ".KMRRRMMK...KMMRRRRRMK.",
    ".KMMRRRRMK...KMMMRRRMK.",
    "..KMRRRRRMK...KMMRRRMMK",
    "..KMMRRRRMK.KKMMRRIRMMK",
    "...KMRRRRRMKMMMMRIIIMMK",
    "....KMRRRRMMMMRRRRIRMK.",
    "....KMRRRRRMRRRRIRRMMK.",
    ".....KMRRRRRPPPIIIRMK..",
    ".....KMRRRRPPPPPIRMMK..",
    "......KMMRRRPPPRRMMK...",
    ".......KKMMMRRRMMKK....",
    ".........KKKMMMKK......",
    "............KKK........"
  ] };

  const right3 = { x: 34, y: 22, rows: [
    "...............K.......",
    "..............KMKK.....",
    ".............KMRMMKK...",
    ".KKK.........KMRRMMMK..",
    "KMMRKKKK....KMRRRRRMK..",
    ".KMRRRMMK..KMMRRRRRRMK.",
    ".KMMRRRRMK..KMMRRRRRMK.",
    "..KMRRRRRK...KMMMRRRMK.",
    "..KMRRRRRMK...KMMRRRMMK",
    "...KMRRRRRMKKKMMRRIRMMK",
    "...KMRRRRRMKMMMMRIIIMK.",
    "....KRRRRRRMMRRRRRIMMK.",
    "....KMRRRRRRRRRRIRRMK..",
    ".....KRRRRRPPPRIIIMK...",
    ".....KMRRRPPPPPRIMMK...",
    "......KMMRRPPPRRMMK....",
    ".......KKMMRRRMMKK.....",
    ".........KKMMMKK.......",
    "...........KKK........."
  ] };

  const right4 = { x: 34, y: 23, rows: [
    "...............K.......",
    "..............KMKK.....",
    ".KKK.........KMRMMKK...",
    "KMMRKKKK.....KMRRMMMK..",
    "KMMRRRMMK...KMRRRRRMK..",
    ".KMRRRRRMK.KMMRRRRRRMK.",
    ".KMMRRRRRK..KMMRRRRRMK.",
    "..KMRRRRRMK..KMMMRRRMK.",
    "..KMRRRRRRK...KMMRRRMMK",
    "..KMRRRRRRMKKKMMRRIRMMK",
    "...KMRRRRRRKMMMMRIIIMK.",
    "...KMRRRRRRRRRRRRRIMK..",
    "....KRRRRRRRRRRIRRMMK..",
    "....KMRRRRPPPRIIIMMK...",
    ".....KMMRPPPPPRIMMK....",
    "......KKMRPPPRRMMK.....",
    "........KMMRRMMKK......",
    ".........KKMMKK........",
    "...........KK.........."
  ] };

  const right5 = { x: 35, y: 24, rows: [
    ".KK............K.....",
    "KMMKK.........KMK....",
    "KMMRMKK.....KKMRMK...",
    ".KMRRRMK...KMMRRRMK..",
    ".KMRRRRK..KMMMRRRRMK.",
    ".KMRRRRMK..KMRRRRRMK.",
    ".KMRRRRRK...KMRRRRRK.",
    "..KMRRRRMK..KMMMRRRMK",
    "..KMRRRRMK.KKMMRRRRMK",
    "..KMRRRRMMKMMMMRIRMMK",
    "..KMRRRRRMMMMMRIIIMMK",
    "...KRRRRRRRRRRRRIMMK.",
    "...KMRRRRPPPRRIRRMK..",
    "....KMRRPPPPPIIIMK...",
    ".....KMMRPPPRRIMK....",
    "......KKMRRRMMMK.....",
    "........KMMMKKK......",
    ".........KKK........."
  ] };

  const right6 = { x: 35, y: 24, rows: [
    ".K...................",
    "KMKK...........K.....",
    "KMMRKK........KMK....",
    "KMMRRMK.....KKMRMKK..",
    ".KMRRRMK...KMMRRRMMK.",
    ".KMRRRRMK.KMMRRRRRMMK",
    ".KMRRRRMK..KMMRRRRMMK",
    ".KMRRRRMMK.KMMMRRRRMK",
    ".KMRRRRRMK..KMMMRRRMK",
    ".KMRRRRRMMKKMMMRRRRMK",
    "..KRRRRRMMMMMMMRIRMMK",
    "..KRRRRRRRMMMMRIIIMMK",
    "..KMRRRRRRRRRRRRIRMK.",
    "...KMRRRPPPRRIRRRMK..",
    "....KMRPPPPPIIIRMK...",
    ".....KMRPPPRRIMKK....",
    "......KMRRRMMMK......",
    ".......KMMMKKK.......",
    "........KKK.........."
  ] };

  const front = { x: 10, y: 27, rows: [
    ".......KKK..............KKK............",
    "......KMMMKKKKK.....KKKKMMMK...........",
    "......KMMMMMMMMKKKKKMMMMMMMK...........",
    "......KMRRRRMMMMMMMRRRRRRRMK...........",
    ".......KRRRRRRRRMMMRRRRRRRMK...........",
    ".......KMRRRRRRRMMMRRRRRRRMK...........",
    ".......KMRRRRRRRMMMMRRRRRRMK...........",
    ".......KMRRRRRRRMMMMRRRRRRMMK..........",
    ".......KMRRRRRRRMKMMRRRRRRMMK..........",
    "........KMRRRRRRMKMMRRRRRRMMK..........",
    "........KMRRRRRRMKKMRRRRRRMMK..........",
    "........KMRRRRRRMKKMMRRRRRMMK..........",
    ".....K..KMRRRRRRMKKMMRpRRRMMK..........",
    "...KKMKKKMMRRpRMMKKMMpppRRRMMKK....K...",
    "..KMMRRMKKMRpppMK..KMMpRRRRRMMMK.KKMK..",
    ".KMRRRRMMKMRpppMK..KMMMRRRRRRMMMKMMMMK.",
    ".KMRRRMMKKMRpppMK..KMMMRpppRRRMMMMMRMK.",
    ".KMRRRMKKMRRRpMMK...KMMpppppRRRMMRRRMMK",
    "KMRRRMKKMMRpRRMK.....KKMpppRRRpRRRRRMK.",
    "KMRRRRRMRRpppMMK.......KMMMRRpppRRRRMK.",
    ".KMRRRRRpRRpMMK.........KKMMMRpRRMMMK..",
    "..KMRRRpppRMMK............KKMMMMMMMK...",
    "...KMRRRpRMMK...............KKKKKKK....",
    "....KMMMMMMK...........................",
    ".....KKKKKK............................"
  ] };

  const head = { x: 6, y: -1, rows: [
    ".................KKKKKKKK..................",
    ".............KKKKRRRRRRREKKKK..............",
    "...........KKRRRRRRPPPPPRRRREKK............",
    ".........KKRRRPPPPPPPPPPPPRRRREKK..........",
    "........KRRRPPPPPPPPPPPPPPPPRRRREKK........",
    ".......KRRRPPPPPPPPPPPPPPPPPPPRRREEK.......",
    "......KRRRPPPPFFPPPPRRRRRRRRRRRRRREEK......",
    ".....KRRPPPPFFFFPPRRRRRRRRRRRRRRRRREEK.....",
    "....KRRPPPFFFFFPRRRRRRRRRRRRRRRRRRRREEK....",
    "...KRRRPPFFFFPRRRRRRRRRRRRRRRRRRRRRRREEK...",
    "...KRRPPPFFPPPRRRRRRRRRRRRRRRRRRRRRRREEK...",
    "..KRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRREEK..",
    "..KRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEK..",
    ".KERRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK.",
    ".KRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK.",
    ".KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRKKKRRRREEK.",
    "KERRRRPPPRRRRRRRKKKKRRRRRRRRRRRKKWWKRRREEEK",
    "KERRRRPPPRRRRRRKKKWWKRRRRRRRRRRKKWWKRRREEEK",
    "KERRRRRRRRRRRRRKKKWWKRRRRRRRRRRKKKKKRRREEEK",
    "KEERRRRRRRRRRRRKKKKKKRRRRRRRRRRKKKKKRREEEEK",
    "KEERRRRRRRRRRRRKKKKKKRRRRRRRRRRKKKKKRREEEEK",
    "KMERRRRRRRRRRRRKKKKKKRRRRRRRRRRPPPDKRREEEMK",
    ".KEERRRRRRRRRRRKDDDDKRRRRRRMpRWWWPPRpppEEK.",
    ".KEERRRRRRRpppRRKKKKRRRRMpppRPPPPMPPRpppEK.",
    ".KMEERRRRpppppppRRRRRRRMppppPPPPMMMPPppEMK.",
    ".KMEEERRRRRpppRRRRRRRRRppppRPPPMMMMMPREEMK.",
    "..KMEEERRRRRRRRRRRRRRRMppppRPPPMMMMMPREMK..",
    "..KMEEEERRRRRRRRRRRRRRMppppRRPPMMMMMRREMK..",
    "...KMEEEERRRRRRRRRRRRRMMppppRRPPMMMRREMK...",
    "....KMEEEEERRRRRRRRRRRRMMpppRRRPPMRRRMK....",
    "....KMMEEEEEERRRRRRRRRRMMMMMpRRRRRRRMMK....",
    ".....KMMEEEEEEEEERRRRRRRMMMMMMMRRREMMK.....",
    "......KMMMEEEEEEEEEEEEEEEEEMMMEEEMMMK......",
    ".......KKMMMEEEEEEEEEEEEEEEEEEEMMMKK.......",
    ".........KMMMMEEEEEEEEEEEEEEEMMMMK.........",
    "..........KKMMMMMMEEEEEEEMMMMMMKK..........",
    "............KKMMMMMMMMMMMMMMMKK............",
    "..............KKKKMMMMMMMKKKK..............",
    "..................KKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const y = Math.round(1.6 * Math.sin(a));
    paint(rear, 0, 4 - Math.round(y * .35));
    paint([left0, left1, left2, left3, left4, left5, left6][3 + Math.round(3 * Math.sin(a))], Math.min(0, y), y);
    paint([right0, right1, right2, right3, right4, right5, right6][3 + Math.round(3 * Math.sin(a - .6))], 0, y);
    paint(front, Math.round(Math.sin(a * 2)), Math.round(.5 * y));
    paint(head, 0, y);
    return canvas;
  };
})();
return octopus_16bit;
},
function(){
const butterfly_16bit = (() => {
  // チョウ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3a2836", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#8f321e", J: "#d04613", O: "#ca7026",
    T: "#ff9815", G: "#ffba24", Y: "#ffe674", F: "#fff2ce",
    o: "#ff6712"
  };

  const far = { x: 28, y: -1, rows: [
    "................K.....",
    "..............KKKKK...",
    "............KKKKKKKKK.",
    "..........KKKKKKKKKKKK",
    "........KKKKKWWKHHKKKK",
    ".......KKKKKHWWHHHKKKK",
    "......KKKKHHHHHOHHKKKK",
    "......KKKHHHHOOOHHKKKK",
    ".....KKKKHHOOOOOHWWKK.",
    "....KKKKHHOOOTTOHWWKK.",
    "....KKKHHOOOTTTOHKKKK.",
    "...KKKKHOOOOTTOHHKKKK.",
    "..KKKKHOOOOTTTOHHKKKK.",
    ".KKKKHOOOOTTTOOHHKKK..",
    ".KKKKHOOOOTTOOOHHKKK..",
    "KKKKHHOOOTTTOOOHKKK...",
    "KKKKHHOOOTTOOOHHKK....",
    "KKKKHHOOOOOOOHHKKK....",
    "KKKKHHOOOOOOHHKKK.....",
    "KKKKHHOOOOOHHKKKK.....",
    "KKKKHHOOOOHHHKKK......",
    ".KKKHHOOOHHHKKK.......",
    ".KKKHHOHHHHKKKK.......",
    ".KKKHHHHHHKKKK........",
    ".KKKHHHHKKKKK.........",
    ".KKKHHHKKKKKK.........",
    ".KKKHKKKKKKK..........",
    ".KKKKKKKKKK...........",
    "..KKKKKKKK............"
  ] };

  const body = { x: 13, y: 6, rows: [
    "...................................K........",
    "..................................KBK.......",
    ".................................KBBBK......",
    "................................KBBBBBK.....",
    "..............................KKDDBBBK......",
    ".............................KDDDDDBK.......",
    "............................KDDDDKKK........",
    "............................KDDKK...........",
    "...........................KDDDK.........K..",
    "...........................KDDK.....KKKKKDK.",
    "...........................KDDK...KKDDDDDDDK",
    ".........................KKDDDKKKKDDDDKKKDK.",
    "........................KDDDDDDDDDDDDK...K..",
    ".......................KDDDDDKKDDDDKK.......",
    ".......................KDDDKKWWDDKK.........",
    "......................KDDDDKKWWKDDK.........",
    "......................KDDDDKKKKKDDK.........",
    "......................KDDDDKBBBKDDK.........",
    "....................KKKKDDDDKKKDDK..........",
    "..................KKKKDDDDDDDDDDDK..........",
    "................KKKKDDDDDDDDDDDDK...........",
    "..............KKKKDDDDDDDKKDDDKK............",
    "............KKKKDDDDDKDDKKKKKK..............",
    "...........KKKDDDDDDDKDKKKK.................",
    ".........KKKKDDDDDKDDKKKK...................",
    "........KKKDDDDSDDKKKKKK....................",
    ".......KKKDDDSSDDDKKKKKK....................",
    ".....KKKDDDSSDDDKKKK..KKKKKKKK..............",
    "....KKKDDSSDDDKKKKK...KKKKKKKKK.............",
    "..KKKDDSSDDDKKKKKKKK...KKKKKKK..............",
    ".KKKDDDDKKKKKKK.KKKKKKK.....................",
    "KKKKKKKKKKKKK....KKKKKKK....................",
    ".KKKKKKKKKK.........KKK.....................",
    "..KKKKKKK...................................",
    "....KK......................................"
  ] };

  const lower = { x: 3, y: 25, rows: [
    "............KKKKKKK.................",
    "..........KKKKKKKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKKKKKKJJJJooKKKKKKKKKKK",
    "....KKKKKKKKKKKKJJJJoooooGGJJJKKKKKK",
    "...KKKKKKKKKKDJJJooooooGGGoJJJDKKKKK",
    "..KKKKKKKDDJJooooooooKKGGGoJJJDKKKK.",
    "..KKKKKDJJooooooooGGKKKGGoKKJDKKKKK.",
    "..KKKKJJooooooooGGKKKKGGoKKKJDKKKKK.",
    ".KKKKKJJooooooGGGKKKKGGGoKKJJDKKKKK.",
    ".KKKKKJJooooGGGGKKKGGGGoKKKJJDKKKKK.",
    ".KKKKKKJJooooGGKKKGGGGooKKJJDKKKKK..",
    ".KKKKKDJJooooGKKKGGGGooKKKJJDKKKKK..",
    "KKKKKKDJJoooKKKKGGGGGoKKKJJDKKKKKK..",
    "KKKKKKDJJJoKKKKGGGGGooKKJDDKKKKKK...",
    "KKKKKKDDJJKKKooooooooKKKDDKKKKKKK...",
    "KKKKKWDDDJKKooooooJJJKKDKKKKKKKK....",
    ".KKKWWWDDDDJJooJJJJJKKKKWWKKKKK.....",
    ".KKKKWKKKDDDJJJJDDDDKKKKWWKKKK......",
    ".KKKKKKKKKWDDDDDDDDKKKKKKKKKKK......",
    ".KKKKKKKKWWWDDDKWKKKKKKKKKKKK.......",
    "..KKKKKKKKWKKKKWWWKKKKKKKKKK........",
    "....KKKKKKKKKKKKWKKKKKKKKK..........",
    "......KKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKKK.............."
  ] };

  const upper = { x: -1, y: -1, rows: [
    ".......KKKKKK..........................",
    "..KKKKKKKKKKKKKKKKK....................",
    ".KKKKKKKKKKKKKKKKKKKKK.................",
    ".KKKKKKKKKWWWKKKKKKKKKKK...............",
    ".KKKKKKDDDWWWKKKWWWKKKKKKK.............",
    ".KKKKWWWDDDDDDDDWWWDKKKKKKK............",
    "KKKKKWWWDDDDDDDDDDDDDDKKKKKKK..........",
    "KKKKDWWWDooooooooooooDDDKKKKKKK........",
    "KKKKDDDDDooTTTTTTTTTTToDKKKKKKKK.......",
    "KKKKKDDDDKKTTTTTTTYYYTTTKKDDKKKKK......",
    ".KKKKDDDDKKKKTYYYYYYYYYTKKoDDDKKKK.....",
    ".KKKKDDDDoKKKKTTYYYYYYYKKKTToDDKKK.....",
    ".KKKKFFDDooTKKKKTTYYYYYKKYTTooDKWKK....",
    "..KKKFFDDoooTKKKKKTTYYKKKYYTTooWWWK....",
    "..KKKFFDDDoooTTKKKKTTTKKKTTTTooDWKKK...",
    "..KKKKDDDDooooTTTKKKKKKKKKKKToooDKKK...",
    "..KKKKDDDDoooooTTTKKKKTTKKKKKKKKoDKKK..",
    "...KKKKDDDDoooooTTTKKKKTTTTKKKKKKKKKK..",
    "...KKKKDDWDooooooTKKKKKKKTTTTToKKKDKKK.",
    "...KKKKDWWWoooKKKoKKTTKKKKTTTTooooDKKK.",
    "....KKKKDWDDooKKKKKKTTTTKKKTTTooooDKKK.",
    "....KKKKKDDDooooKKKKKooTTKKKKTToooDDKK.",
    ".....KKKKKDDDooooGKKKGGGGoKKKKToooDDKKK",
    "......KKKKKDDDWooooGGGGGGGGGKKKooDDDKKK",
    ".......KKKKKDWWWooooGGGGGGGGGKKKKDDDKKK",
    "........KKKKKDWDDDoooGGGGGGGGGKKKKDKKKK",
    ".........KKKKKKDDDDDoooGGGGGGGGoKKKKKK.",
    "...........KKKKKKDDDDDDDDDoGGGGGoKKKK..",
    "............KKKKKKKDDDDDDDDDDDDDDKKK...",
    ".............KKKKKKKKDDDDDDDKKKKKKK....",
    "...............KKKKKKKKKKKKKKKKKKK.....",
    "..................KKKKKKKKKKKKK........",
    "......................KKKK............."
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const wing = .5 - .5 * Math.cos(t * Math.PI / 9);
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 18));
    stretch(far, 34, 24, 1 - .12 * wing, 1 - .23 * wing, 0, y);
    stretch(lower, 31, 28, 1 - .31 * wing, 1 - .24 * wing, 0, y);
    paint(body, 0, y);
    stretch(upper, 34, 26, 1 - .36 * wing, 1 + .07 * wing, 0, y);
    return canvas;
  };
})();
return butterfly_16bit;
},
function(){
const bee_16bit = (() => {
  // ミツバチ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#302033", B: "#586687", A: "#87cff4ca",
    C: "#cdf4ffd9", W: "#fffefd", P: "#ff8980", H: "#8b3f16",
    O: "#df8312", T: "#ea9647", G: "#ffba12", Y: "#ffeb68"
  };

  const far = { x: 21, y: 0, rows: [
    ".........KK.........",
    ".......KKBBKKK......",
    "......KBAABBBBKK....",
    "....KKBAAACCABBBK...",
    "...KBBAACCCCCAABBK..",
    "..KBBACCCWWCCCAABK..",
    "..KBAACCWWWCCCCABBK.",
    "..KBAACCWWCCCCCAABK.",
    ".KBBACCWWWCCCCCCABBK",
    ".KBAACCWWCCCCCCCCABK",
    ".KBAACWWWCCCCCCCCABK",
    ".KBAACWWCCCCCCCCCABK",
    "KBBACCCCCCCCCCCCAABK",
    "KBAACCCCCCCCCCCCAABK",
    "KBAACCCCCCCCCCCCAAK.",
    "KBAAACCCCCCCCCCCABK.",
    ".KBAACCCCCCCCCCAABK.",
    ".KBAAACCCCCCCCCAABK.",
    ".KBAAACCCCCCCCAAABK.",
    ".KBBAACCCCCCAAAABK..",
    "..KBAAACCCAAAAABK...",
    "..KBAAACAAAAAAABK...",
    "..KBAAAAAAAAAABK....",
    "..KBBAAAAAAAABK.....",
    "...KBAAAAAAABK......",
    "...KBBBBBKKKK.......",
    "....KKKKK..........."
  ] };

  const limbs = { x: 9, y: 9, rows: [
    "....................K.....................K..",
    "...................KDKK...............KKKKDK.",
    "..................KDDDDKK............KDDDDDDK",
    "...................KDDDDDK..........KDDDDDDDK",
    "....................KKDDDDK.........KDDKKKKK.",
    "......................KKDDK........KDDDK.....",
    ".......................KDDDK.......KDDK......",
    "........................KDDDK.....KDDDK......",
    ".........................KDDDK...KDDDK.......",
    "..........................KDDK...KDDK........",
    "..........................KDDDK.KDDDK........",
    "...........................KDDK.KDDK.........",
    "............................KK...KK..........",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    "........KK.....KK.......KK...................",
    ".......KDDK...KDDK.....KDDK..................",
    "......KDDDK...KDDK.....KDDDK.................",
    "......KDDK....KDDK......KDDK.................",
    ".....KDDDK....KDDK......KDDDK................",
    ".....KDDK.....KDDDK......KDDDK...............",
    "....KDDDK......KDDK.......KDDKKKK............",
    "...KKDDK.......KDDK.......KDDDDDDK...........",
    ".KKDDDDK.......KDDKKKK....KDDDDDDK...........",
    "KDDDDDK........KDDDDDDK....KKKKKK............",
    "KDDDKK.........KDDDDDDK......................",
    ".KKK............KKKKKK......................."
  ] };

  const bee = { x: -4, y: 12, rows: [
    ".......................................KKKKKKKKK...........",
    ".....................................KKKKKKKKKKKKK.........",
    "...................KKKKKK..........KKKKKOOOOOOOKKKKK.......",
    ".................KKKKKKKKKKKKK....KKKKOOGGGGGOOOOKKKK......",
    "...............KKKKKHHHHKKKKKKKKKKKKOGGGGGGGYYYYOOOKKK.....",
    ".............KKKKKHHHTTTTHHHHKKKKKKGYYYYYYYYYYYYYGOOKKK....",
    "...........KKKKKHHHTTTGGGTDDDTHHKKGYYYYYYYYYYYYYYYYGOKKK...",
    "..........KKKKHHTTGDGGGGYDDDDDDDTGYYYYYYYYYYYYYYYYYYGOKKK..",
    ".........KKKHHTTGDDDYYYYDDDDDDDGOGYYYYYYYYYGGGGGYYYYYGOKK..",
    ".........KKHHTTDDDDYYYYYDDDDDDDGGGYYYYYYYYYGGGGGGGGGGGOKKK.",
    "........KKKHHTDDDDDYYYYDDDBBDDGOGGYYYYYYYYGGGGGGGGGGGGGOKK.",
    ".......KKKHHTYDDDDYYYYDDDDBBDGGGGGYYYYYYKKKGGGGGGGGKKGGOKK.",
    "......KKKHHTYYDBBDYYGDDDDBBBYGGGGGGGGGGKKWWKGGGGGGKWWKGGKKK",
    "......KKHHTGYDDBBYGGGDDDDBBDGGHGGGGGGGGKKWWKGGGGGGKWWKGGHKK",
    ".....KKKHHGGYDDBBGGGGDDDBBBGGGHGGGGGGGGKKKKKGGGGGGKKKKGGHKK",
    "...KKKKHHGGYYDBBBGGGGDDDBBDGGGHGGGGGGGGKKKKKGGGGGGKDDKGGHKK",
    "..KKKKDHTGGYYDBBDGGGGDDBBBDGGGHOGGGGGGGKDDDKGGGGGGGKKGGGHKK",
    ".KKKDDDDHGGYDDBBDGGGDDDBBDDGGGHOGGGGGGGGKKKGGGGGGGGGGGGOHKK",
    "KKKDDDDDHTGGDDDDDGGGDDDDDDDGGGGOOGGGGPPPGGGGGGGGGGGGGGGOKKK",
    "KKDDDDDDDHGGDDDDDGGGDDDDDDGGGGGHOGGPPPPPPPGGGGGGGHGGGGOHKK.",
    "KKKKKDDDDHGGDDDDDGGGDDDDDDGGGGGHOOGGGPPPGGGGHGGHHGGGGGOHKK.",
    ".KKKKKKKKHHGGDDDDGGGDDDDDDGGGGGGHOOGGGGGGGGGGHHGGGGGGOHKKK.",
    "....KKKKKKHHTDDDDDGGDDDDDDGGGGGGHHOOOGGGGGGGGGGGGGGGOHHKK..",
    "........KKHHTDDDDDGGGDDDDDDGGGGGTHHOOOOOGGGGGGGGGGOOHHKKK..",
    "........KKKHHDDDDDDTTDDDDDDDGGGTTTHHOOOOOOOGGGGGOOOHHKKK...",
    ".........KKKHHDDDDDTTTDDDDDDDTTTTTTHHHOOOOOOOOOOOHHHKKK....",
    "..........KKKKHHDDDDTTDDDDDDDTTTTTHHHHHHOOOOOOOHHHHKKK.....",
    "...........KKKKKHHDDTTTDDDDDDDTTHHHKKKHHHHHHHHHHHKKKK......",
    ".............KKKKKHHDTTDDDDDDDDHHHKKKKKKKHHHHHKKKKKK.......",
    "...............KKKKKHHHHHHHHKKKKKKKK.KKKKKKKKKKKKK.........",
    ".................KKKKKKKKKKKKKKKKKK.....KKKKKKK............",
    "...................KKKKKKKKKK.............................."
  ] };

  const wing = { x: 2, y: 1, rows: [
    "....KKKKKKKK..............",
    "...KBBBBBBBBKK............",
    "..KBBAAAACCABBK...........",
    "..KBAACCCCCCAABK..........",
    ".KBACCCWWWWWWAABKK........",
    "KBAACCWWWWWWWCCABBK.......",
    "KBAACCWWCCCCCCCCAABK......",
    ".KBAAWWWCCCCCCCCCAABK.....",
    ".KBAAWWCCCCCCCCCCAABK.....",
    ".KBAACCCCCCCCCCCCCAABK....",
    ".KBAACCCCCCCCCCCCCAABK....",
    "..KBAACCCCCCACCCCCAAABK...",
    "..KBAAACCCCCCACCCCCAABK...",
    "..KBBAAACCCCCCACCCCAAABK..",
    "...KBBAAACCCCCCACCCAAABK..",
    "....KBBAAACCCCCCACCAAAABK.",
    ".....KBBBAAAACCCCACCAAABK.",
    "......KKBBAAAAAAACACAAAABK",
    "........KBBAAAAAAAAAAAAABK",
    ".........KBBBAAAAAAAAAABK.",
    "..........KKKBBBBAAAABBK..",
    ".............KKKKKBBBKK...",
    "..................KKK....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const buzz = .5 - .5 * Math.cos(t * Math.PI / 2);
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 9));
    stretch(far, 28, 23, 1, 1 - .48 * buzz, 0, y);
    paint(limbs, 0, y);
    paint(bee, 0, y);
    stretch(wing, 23, 21, 1 + .15 * buzz, 1 - .6 * buzz, 0, y);
    return canvas;
  };
})();
return bee_16bit;
},
function(){
const ant_16bit = (() => {
  // アリ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211526", D: "#47303d", B: "#926260", S: "#ce9b86",
    A: "#efd2ac", W: "#fffefd", j: "#321e30", H: "#624045",
    J: "#aa5128", O: "#dc8762"
  };

  const abdomen = { x: -2, y: 10, rows: [
    "..........KKKKKKK..........",
    ".......KKKjjjjjjjKKK.......",
    "......KDDHHHHHDDDDjjK......",
    "....KKHHHHBBBBHHHDDjjK.....",
    "...KDHHHBBBBBBBBBHDDDjK....",
    "..KDHHBBBBAABBSSBHHDDDjK...",
    "..KHHHBBAAAABBSSKBHHDDjjK..",
    ".KDHHBBAAAABBBBBBKHHDDDjjK.",
    ".KDHHBBAABBHHHHHHHKHDDDjjK.",
    "KKDDBBBBBBHHHHHHHHKDDDDDjKK",
    "KKDDBBBBHHHHHHHHHHDKDDDDjKK",
    "KKDDDDHHHHHHHHHHHDDKDDDDjKK",
    "KKjDDDDDDHHHHHDDDDDKDDDjjKK",
    "KKjDDDDDDDDDDDDDDDDKDDDjjKK",
    ".KKjDDDDDDDDDDDDDDDKDDjjKK.",
    ".KKKjjDDDDDDDDDDDHHKDjjKKK.",
    "..KKKjjDBBDDDDDDHHHjjjKKK..",
    "...KKKjjjjBBDDDHHHjjjKKK...",
    "....KKKjjjjjjjjHHjjjKKK....",
    ".....KKKKKjjjjjjjKKKKK.....",
    "......KKKKKKKKKKKKKKK......",
    "........KKKKKKKKKKK........",
    "...........KKKKK..........."
  ] };

  const chest = { x: 16, y: 15, rows: [
    "..........KKKKK........",
    "........KKjjjjjKK......",
    ".......KHHHHHDDjjK.....",
    "......KHBSSBBHDDjjK....",
    "...KKKDHBBBBBHDDDjjKKK.",
    "..KHHDDHHHHHHHDDDDjDDDK",
    ".KHHHDDDHHHHHDDDDDjKDDK",
    "KKHHHDDDDDDDDDDDDDjKDDK",
    "KKHHHKDDDDDDDDDDDjjKDDK",
    "KKKHHHKDDDDDDDDDjjKKKK.",
    ".KKKKKKKDDDDDDDjjKKK...",
    "..KKKKKKKKjjjjjKKKK....",
    "...KKK.KKKKKKKKKKK.....",
    "........KKKKKKKKK......",
    "...........KKK........."
  ] };

  const head = { x: 30, y: 4, rows: [
    "..........KKKKK...........",
    ".......KKKjjjjjKKK........",
    "......KjDDDDDDDjjjK.......",
    "....KKDHDHHHHHHHDjjK......",
    "...KDHDDHBBBBBBHHDDjK.....",
    "...KHDHHBBBBBBBHHHHDjK....",
    "..KDHHHAAAHHHHHHHHHHjjK...",
    ".KDDDHBAAAHHHDDDDDDDDjKK..",
    ".KDDHBBBHHHHHDDDDDDDDjjK..",
    ".KDDBBBHHHHKKKKKDDDDDKjK..",
    "KKDHBBHHHHKKKKWWKDDDWWKKK.",
    "KKDHHHHDDDKKKKWWKDDDWWKKK.",
    "KKDDDDDDDDKKKKKKKDDDKKKKK.",
    "KKDDDDDDDDKKKKKKKDDDKKKKK.",
    "KKjDDDDDDDKKKKKKKDDDKJKKK.",
    ".KKjDDDDDDKKKKKKKDDDDKKK..",
    ".KKjDDOOODKHHHHHKDDDjjKK..",
    ".KKKjOOOOODKKKKKDDDDjKKK..",
    "..KKKjOOODDDDDDDDDDjKKK...",
    "...KKKjjDDDDDDDKKjjKKK.KK.",
    "....KKKjjjDDDDDjjKKKKKKDDK",
    ".....KKKKKjjjjjKKKKDDDDDDK",
    "......KKKKKKKKKKKKDDDDDDK.",
    ".......KKKKKKKKDDDDDDDDDK.",
    "..........KKKKKDDDDDDDDK..",
    "...............KKDDDDKK...",
    ".................KKKK....."
  ] };

  const nearFeel = { x: 26, y: -4, rows: [
    "..KK............",
    ".KHHK...........",
    "KSSHHKK.........",
    "KHHHHDDKK.......",
    ".KHHDDDDDK......",
    "..KKKKDDDDK.....",
    "......KKDDK.....",
    ".......KDDDK....",
    "........KDDDK...",
    ".........KDDK...",
    ".........KDDDK..",
    "..........KDDDK.",
    "...........KDDK.",
    "...........KDDDK",
    "............KDDK",
    ".............KK."
  ] };

  const farFeel = { x: 45, y: -2, rows: [
    "..........KK..",
    ".....KKKKKHHK.",
    "....KDDDDBBHHK",
    "....KDDDDHHHHK",
    "...KDDDKKKHHK.",
    "...KDDK...KK..",
    "..KDDDK.......",
    "..KDDK........",
    ".KDDDK........",
    ".KDDK.........",
    "KDDDK.........",
    "KDDK..........",
    ".KK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const phase = t * Math.PI / 8;
    const lift = Math.round(Math.cos(phase * 2) * .7);
    function leg(hipX, kneeX, toeX, step, far) {
      const footX = toeX + Math.round(2.4 * Math.cos(step));
      const footY = (far ? 37 : 40) - Math.round(3 * Math.max(0, Math.sin(step)));
      const kx = kneeX + Math.round(Math.cos(step)), ky = footY - 9;
      stroke(hipX, 24 + lift, kx, ky, 4, "K");
      stroke(kx, ky, footX, footY, 3, "K");
      stroke(footX, footY, footX + 3, footY, 3, "K");
      if (!far) {
        stroke(hipX, 24 + lift, kx, ky, 2, "D");
        stroke(kx, ky, footX, footY, 1, "H");
        span(kx - 1, ky - 1, 2, "B");
      }
    }
    leg(27, 20, 14, phase + Math.PI, true);
    leg(29, 31, 30, phase, true);
    leg(32, 44, 48, phase + Math.PI, true);
    paint(abdomen, 0, -lift);
    paint(chest, 0, lift);
    bend(farFeel, (i, y) => (8 - y) * .18 * Math.sin(phase + .8), lift);
    bend(nearFeel, (i, y) => (9 - y) * .19 * Math.sin(phase), lift);
    paint(head, 0, lift);
    leg(25, 10, 2, phase, false);
    leg(26, 24, 22, phase + Math.PI, false);
    leg(30, 36, 38, phase, false);
    return canvas;
  };
})();
return ant_16bit;
},
function(){
const snail_16bit = (() => {
  // カタツムリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#fa967b", H: "#672732",
    J: "#9c4826", O: "#c86a31", T: "#eda24b", I: "#ffda87",
    F: "#fff0c0"
  };

  const soft = { x: -2, y: 17, rows: [
    "............................................KKKKK..........",
    "..........................................KKKKKKKKKKK......",
    "........................................KKKKKJJJKKKKKK.....",
    "......................................KKKKKJIIIIIJJJKKK....",
    ".....................................KKKKIIIFFFFFIIIJKKK...",
    ".....................................KKJIFFFFFFFFFFFIJKKK..",
    "....................................KKKIFFFFFFFFFFFFFIJKKK.",
    "....................................KKIFFFFFFFFFFFFFFFIJKK.",
    "...................................KKKIFFFFFFFFFFFFFFFIJKK.",
    "...................................KKIIFFFFFFFFFFFFFFFIIKKK",
    "...................................KKIIIFFFFFFFFFFFFFIIIJKK",
    "..................KKKKKK.........KKKKIIIIFPPPFFFFFFFIIIIJKK",
    "................KKKKKKKKKKKKKK..KKKKTTIIIPPPPPFFFIIIHIITJKK",
    "...............KKKKJJJJKKKKKKKKKKKJJTIIIIIPPPIIHIIHHIIITJKK",
    ".............KKKKJJJJJJJJJJJJKKKKJJTTTTIIIIIIIIIHHIIIITJKKK",
    "...........KKKKKJJJJJJJJJJJJJJJTTTTTTTTIIIIIIIIIIIIIITJJKK.",
    "..........KKKKJJJJJJJJJJJTTTTTTTTTTTTTTIIIIIIIIIIIIITTJKKK.",
    "........KKKKJJJJJJJJJJTTTTTTTTTTTTTTTTIIIIIIIIIIIIITTJJKK..",
    "......KKKKKJJJJJJJJJTTTTTTTTTTTTTTTTTTIIIIIIIIIIIITTJJKKK..",
    "...KKKKKKJJJJJTTTTTIIIIIIITTTTTTTTTTTIIIIIIIIIIITTTJJKKK...",
    ".KKKKKKJJJTTTTTIIIIIIIIIIIIITTTTTTTIIIIIIIIITTTTTJJKKKK....",
    "KKKKJJTTTTTIIIIIIIIIIIIIIIIIIITTTIIIIIIITTTTTTTJJJKKKK.....",
    "KKJTTTTTTIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTJJJJKKKK.......",
    "KKKJTTTTTTTTTTTIIIIIIIIIIITTTTTTTTTTTTJJJJJJJJKKKKK........",
    ".KKKJTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJJJJJJJJKKKKKKK..........",
    "..KKKKJJJJTTTTTTTTTJJJJJJJJJJJJJJJJJJJKKKKKKKKK............",
    "...KKKKKKKKJJJJJJJJJJJJJJJKKKKKKKKKKKKKKKKK................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "..........KKKKKKKKKKKKKKKKK................................"
  ] };

  const leftEye = { x: 31, y: 6, rows: [
    ".....KKK.....",
    "..KKKJJJKK...",
    ".KIIIIIIIJK..",
    ".KIFFFKKKJJK.",
    "KIIFFKKWWKJK.",
    "KIIFFKKWWKJHK",
    "KIIIIKKKKKJHK",
    "KHIIIKHHHKJHK",
    ".KIIIIKKKJHK.",
    ".KHHHJJJHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const rightEye = { x: 44, y: 4, rows: [
    ".....KKK.....",
    "..KKKJJJKK...",
    ".KIIIIIIIJK..",
    ".KIFFFKKKJJK.",
    "KIIFFKKWWKJK.",
    "KIIFFKKWWKJHK",
    "KIIIIKKKKKJHK",
    "KHIIIKHHHKJHK",
    ".KIIIIKKKJHK.",
    ".KHHHJJJHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  const shell = { x: 0, y: 0, rows: [
    "...............KKKKKKKKK...............",
    "............KKKKKKKKKKKKKKK............",
    "..........KKKKKKJJJJJJJKKKKKK..........",
    "........KKKKKJOTTTTTOJJJJJKKKKK........",
    ".......KKKKOTTTTTTTTTTTOJJJJKKKK.......",
    "......KKKOTTTTTTTTTIIITTTOJJJJKKK......",
    ".....KKKTTTTTTTIIIIIIITTTTTJJJJKKK.....",
    "....KKKTTTTTFFFFIIIIHTTTTTTTTJJJKKK....",
    "...KKKTTTTTIFFFFHHHHHHHHHTTTTTJJJKKK...",
    "..KKKTTTTFFFFHHHHHHHHHHHHHTTTTJJJHKK...",
    "..KKOTTTTFFFFHHHHHHHHHHHHHHTTTTJJJKKK..",
    ".KKKTTTTIIIHHHHOOOOIIIIOHHHHHTTJJJJKK..",
    ".KKOTTTIIIHHHOOIIIIOOOOOOHHHHHTTJJJKKK.",
    ".KKOTTTIIHHOOOOOOOOHHHOOOOOHHHHTJJJHKK.",
    ".KKTTTHHHHHOOOOHHHHHHHHOOOOOHHHTTJJJKK.",
    ".KKTTTFFHHOOOOHHHHHHHHHHOOOOHHHOTJJJKK.",
    "KKKTTHFFHHOOOHHHHHHHHHHHHOOOHHHOJJJJKKK",
    "KKHTTHHHHOOOOHHHHOOOOHHHHHOOHHHHOJJJHKK",
    "KKHTHHHHHOOOHHHHOOOOOHHHHHOOHHHHOJJJHKK",
    "KKHOHHHHOOOHHHHOOOOOOOHHHHOOHHHHOJJHHKK",
    "KKHOHHHHOOOHHHHOOOOOHHHHHOOOHHHHOJJHHKK",
    "KKHJHHHHOOOOHHHOOOOHHHHHHOOHHHHHOJHHHKK",
    "KKKJOHHHHOOOHHHHOOOOHHHHHOHHHHHOJJHHKKK",
    ".KKHJHHHHOOOHHHHOOOOHHHOOOHHHHHOJHHHKK.",
    ".KKHJHHHHOOOHHHHOOOOOOOOOHHHHHOOJHHHKK.",
    ".KKHJHHHHOOOOHHHHHOOOOHHHHHHHOOJHHHHKK.",
    ".KKKHHHHHHOOOHHHHHHHHHHHHHHHTTJJHHHHKK.",
    "..KKHHHHHHHOOOHHHHHHHHHHHHHTTTJHHHJJKK.",
    "..KKKHHHHHHOOOOOHHHHHHHHHTTTTJHHHJJJKK.",
    "...KKHHHHHHHOOOOOOHHHHOOTTTTHHHHJJJKKK.",
    "...KKKHHHHHHHHOOOOOOOOOOTTJHHHHJJJKKK..",
    "....KKKHHHHHHHHHHHOOOOJHHHHHHHJJJKKK...",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHJJKKK....",
    "......KKKHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    ".......KKKKHHHHHHHHHHHHHHHHHHKKKK......",
    "........KKKKKHHHHHHHHHHHHHHKKKKK.......",
    "..........KKKKKKKHHHHHKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKK...........",
    "................KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const near = Math.round(5 * pulse(t, 6, 13, 15, 24));
    const far = Math.round(4 * pulse(t, 12, 18, 21, 30));
    function stalk(x, y, base) {
      stroke(base, 24, x, y, 6, "K");
      stroke(base, 24, x, y, 4, "T");
      stroke(base - 1, 24, x - 1, y, 2, "I");
    }
    stalk(54, 6 + far, 49);
    stalk(40, 7 + near, 41);
    paint(rightEye, 4, far - 4);
    paint(leftEye, 3, near - 5);
    soft.rows.forEach((row, j) => {
      const y = soft.y + j;
      for (let i = 0; i < row.length; ++i) {
        const x = soft.x + i;
        const ripple = Math.round(Math.sin(x / 5 + 2 * phase) * Math.max(0, y - 36) * .145);
        dot(x, y + ripple, row[i]);
        if (ripple > 0) dot(x, y, row[i]);
      }
    });
    paint(shell, -4);
    return canvas;
  };
})();
return snail_16bit;
}
]);
