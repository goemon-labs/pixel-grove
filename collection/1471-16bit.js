window.pixelBatch("1471-16bit",[
function(){
const mallard_16bit = (() => {
  // マガモ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#773a21",
    J: "#993c1d", O: "#da6327", T: "#e9a656", G: "#ffbf2f",
    Y: "#fff58e", V: "#0d3b2a", N: "#007449", U: "#109865",
    L: "#50cf76", b: "#2a56ae", c: "#258ee8"
  };

  const tail = { x: -1, y: 14, rows: [
    ".......KKK........",
    ".....KKKKKK.......",
    "...KKKCCKKK.......",
    "..KKCCKKKKKK......",
    "..KKKKKKKKKK......",
    "..KKKKK.KKKK......",
    ".KKSSKK..KK.......",
    "KDDSSSKK...KKK....",
    "KDDDSSSSKKKDDDK...",
    ".KDBKSSSSDDDDDK...",
    ".KDDBKKSSDDDBBBK..",
    "..KDBKKBBBBBBBBK..",
    "..KDDAAABBBBBBDDK.",
    "...KDDBBAAAABBDDK.",
    "...KDDBBBBBBBBDDK.",
    "....KDDBBBBBBDDDDK",
    ".....KDDDDBBBDDDDK",
    "......KKDDDDDDDKK.",
    "........KDDKKKK...",
    ".........KK......."
  ] };

  const base = { x: 11, y: 29, rows: [
    "...............KKKKK........",
    "..............KJJJJJK.......",
    "..............KJJJJJK.......",
    "..............KJJJJJK.......",
    "....KKKKK.....KJJJJJK.......",
    "...KJJJJJK....KJJJJJK.......",
    "...KJOOOJK....KJJJJJK.......",
    "...KJOOOJK....KJJTJJK.......",
    "...KJOOOJK...KJJJTJJK.......",
    "...KJOOOJK...KJJJTJJK.......",
    "...KJOOOJK...KJJJTTJK.......",
    "...KJOOJJK...KJJTTTJJKKKK...",
    "...KJOOJJK...KJJTTTTTJJJJKK.",
    "..KKJOOJJK...KJJTTTTTTTTTJJK",
    ".KJOOOOOJJKK..KJTTTTTJJJJJJK",
    "KJOOGGGGOOJJK.KJJJJJJJJJJJJK",
    "KJJOGGGGGGGOJK.KKKKKKKKKKKK.",
    "KJJJOOOGGGGJJK..............",
    "KJJJJJJJJJJJK...............",
    ".KKKKKKKKKKK................"
  ] };

  const bird = { x: 3, y: 13, rows: [
    "........................KKKKKK.........",
    "......................KKKKKKKKKKKK.....",
    ".....................KKKKHBBBKKKKKK....",
    "....................KKKWWWWWWWWWWKK....",
    "...................KKKWWWWWWWWWWWKKK...",
    "................KKKKKWWWWWWWWWWWWBKK...",
    "...........KKKKKKKKKWWWWWWWWWWWWWWKKK..",
    "........KKKKKKKKKBHJJWWWWWWWWWWWWWBKK..",
    "......KKKKKKBBBBBHHHJJWWWWWWWWWWWWBKK..",
    "....KKKKKBBBDDSSSDDDDJJWWWWWWWWWOOHKKK.",
    "..KKKKKBBBDDSAAAASSSSDDJJJWWWWOOOOHBKK.",
    ".KKKKBBBDDSAAAAAAAAAAASDJJJJJOOOOOOHKK.",
    "KKKBBBDSSAAAACCCCCCAAAASDDJJJJOOOOOHKKK",
    "KKBBDSSAAAACCCCCCCAAAAAASDDJJJJOOOOOHKK",
    "KKBSSAAAACCCCCCCAAAAASSSSDDJJJJOOOOOHKK",
    "KKBAAWWWWWWWWWWWSSSSSSSSSSDJJJJJOOOJHKK",
    "KKKDDbbbbbbbbbbbWSSSSSSSSSSDJJJJOOOJHKK",
    "KKDDDSbccccccbbbbWWSSSSSSSDDJJJJJOJJHKK",
    "KKDDDDbbbbbbbbbbbWWWSSSSDDDDJJJJJJJJKKK",
    "KKKKDDDWbbbbbWWWWWSSSSDDDDDJJJJJJJJJKK.",
    ".KKKKBDDDDWWWWWSSSSSDDDDDHHJJJJJJJJHKK.",
    "...KKKAADDDDDDDDDDDDDDDCHHHHJJJJJJHKKK.",
    "....KKKAAAACCCCDDDDDDCCCCHHHHHJJHBKKK..",
    ".....KKKBAAACCCCCCCCCCCCCCHHHHHHBKKK...",
    "......KKKBBAACCCCCCCCCCCCAAAHHBKKKK....",
    ".......KKKKBBAAAAAAAAAAAAAABBBKKKK.....",
    "........KKKKKBBAAAAAAABBBBBBKKKK.......",
    "..........KKKKKKBBBBBBBKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKK..........",
    "...............KKKKKKKKK..............."
  ] };

  const head = { x: 18, y: -1, rows: [
    "...........KKKK...................",
    ".........KKVVVVKKKKK..............",
    ".......KKVVVVVNNNNVVK.............",
    ".....KKVVNNNNUUUUUNVVK............",
    "....KVVVUULYYLLLLUUNNVK...........",
    "...KVVVUUYYYYLLUUUUUNNVK..........",
    "..KVVNNUYYYYUUUUUUUUUNNVK.........",
    "..KVNNULYYUUUUUUUUUUNNNVVK........",
    ".KVNNULLLLUUUUUUUUUUNNNVVK........",
    "KVVNULLLLUUUUUUUUUUNNNNNVK........",
    "KVVNUUUUUUUUUUUUUUUNNNNNVK........",
    "KVVUUUUUUUUUUUUUUUNNNJJNVK........",
    "KVNNUUUUUUUUUUUUNNNNNGGJJKKKK.....",
    "KVNNNUUUUUUUUNNNNNNNJGYYYYJJJKKK..",
    "KVNNNNNUUNNNNNNNNNNNGGYYYHHGGJJJK.",
    "KVVNNVVVNNNNNNNNNNNJGGGGGGGGGGGGJK",
    ".KVVNNVVVVVVVNNNNNNJHHHHHGGGGGGJJK",
    "..KVVNNVVVVVVVVVNNNNJJGGGHHHHHJJK.",
    "..KVVVNVVVVVVVVVVNVVVJJJJJJJJJKK..",
    "...KVVVVVVVVVVVVVVVVKKKKKKKKKK....",
    "....KKVVVVVVVVVVVVVK..............",
    "......KKVVVVVVVVVKK...............",
    "........KKKKKKKKK................."
  ] };

  const eye = { x: 31, y: 7, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KOOOOK",
    ".KKKK."
  ] };

  const blink = { x: 31, y: 11, rows: [
    "KKKKKKK",
    "KKKKKKK"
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
    const t = frame % 60;
    const nod = pulse(t, 8, 21, 25, 35);
    paint(base);
    bend(tail, (j, y) => Math.round((y - 28) * Math.sin(t * Math.PI / 10) * .22), Math.round(Math.sin(t * Math.PI / 10)));
    paint(bird);
    const x = Math.round(2 * nod), y = Math.round(3 * nod);
    paint(head, x, y);
    paint(t >= 21 && t <= 23 ? blink : eye, x, y);
    return canvas;
  };
})();
return mallard_16bit;
},
function(){
const pheasant_16bit = (() => {
  // キジ　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", S: "#90849c",
    A: "#b9b6cc", W: "#fffef8", M: "#7e1933", R: "#f43c49",
    j: "#492338", H: "#733b29", J: "#9f5127", O: "#c86e37",
    T: "#f29c4f", G: "#ffbf2f", I: "#fdd590", V: "#113c2e",
    N: "#066346", U: "#119450", L: "#5cc868", Q: "#14314b",
    X: "#1ca69c"
  };

  const tail0 = { x: -1, y: 11, rows: [
    ".KK..........................",
    "KDDKKKK......................",
    ".KHHOODKKKK..................",
    "..KHHOOODDDKKK...............",
    "..KDHHHOBBDDDDKK.............",
    "...KDDHHBBOODBBDK............",
    "....KDDHBBBTOBBDDK...........",
    ".....KDDHBBOTBBODDKK.........",
    "......KDDBBHOBBBOHDDK........",
    ".......KKDDHHHBBTOBBDKK......",
    ".........KDDHHBBOTBBDDDK.....",
    "..........KDDDBBHHBBOHDDK....",
    "...........KKDDHHHBBBTODDKK..",
    ".............KDDHHHBBHTOHDDK.",
    "..............KDDDHBBHHHHHDDK",
    "...............KKDDBBHHHHHDDK",
    ".................KDDDHHHHHDK.",
    "..................KDDDHHHHDK.",
    "...................KKDDHHHDK.",
    ".....................KDDDHDK.",
    "......................KDDDK..",
    ".......................KKDK..",
    ".........................K..."
  ] };

  const tail1 = { x: -1, y: 12, rows: [
    ".KK..........................",
    "KDDKKKK......................",
    ".KHHDDDKKKK..................",
    ".KDHOOHDDDDKKK...............",
    "..KDHOOOBBHDDDKK.............",
    "...KDDHOBBOOOBBDK............",
    "...KDDDHBBBTOBBODKK..........",
    "....KDDDHBBOTBBOOHDK.........",
    ".....KDDDBBHOBBBOOODKK.......",
    "......KKDDDHHHBBTTBBDDKK.....",
    "........KDDDHHBBOOBBOHDDK....",
    ".........KKDDDBBHHBBTTODDKK..",
    "...........KDDDHHHBBBHTOHDDK.",
    "............KKDDDHHBBHHHHHDDK",
    "..............KDDDHBBHHHHHDDK",
    "...............KKDDBBHHHHHDK.",
    ".................KDDDDHHHHDK.",
    "..................KKDDDHHHDK.",
    "....................KKDDDHDK.",
    "......................KDDDK..",
    ".......................KKDK..",
    ".........................K..."
  ] };

  const tail2 = { x: -1, y: 14, rows: [
    ".KKK.........................",
    "KDDDKKKKKK...................",
    ".KHHOODDDDKKKK...............",
    "..KHHOOOBBDDDDKK.............",
    "..KDDHHOBBTOOBBDKK...........",
    "...KDDHHBBBTTBBODDKK.........",
    "....KDDDHBBOOBBOOODDK........",
    ".....KDDDBBHOBBBTOBBDKK......",
    "......KKDDDHHHBBOTBBODDKK....",
    "........KDDDHHBBHOBBTOODDKK..",
    ".........KKDDDBBHHBBBTTOHDDK.",
    "...........KDDDDHHHBBHHHHHDDK",
    "............KKDDDDHBBHHHHHDDK",
    "..............KDDDDBBHHHHHDK.",
    "...............KKDDDDHHHHHDK.",
    ".................KKDDDDHHHDK.",
    "...................KKDDDDHDK.",
    ".....................KKDDDK..",
    ".......................KKDK..",
    ".........................K..."
  ] };

  const tail3 = { x: -1, y: 16, rows: [
    ".KKKKKK......................",
    "KDDDOODKKKKKKK...............",
    ".KHHHOOOBBDDDDKK.............",
    "..KHHHHOBBTOOBBDKK...........",
    "...KDHHHBBBTTBBODDKK.........",
    "....KDDHHBBOOBBTOOBBKK.......",
    ".....KDDDBBHOBBBTTBBDDKK.....",
    "......KKDDDHHHBBOOBBTODDKK...",
    "........KDDDHHBBHHBBBTTODDKK.",
    ".........KKDDDBBHHHBBHHHHHDDK",
    "...........KDDDDHHHBBHHHHHDDK",
    "............KKDDDDHBBHHHHHDK.",
    "..............KKDDDDHHHHHHDK.",
    "................KKDDDDHHHHDK.",
    "..................KKDDDDHHDK.",
    "....................KKDDDDK..",
    "......................KKDDK..",
    "........................KK..."
  ] };

  const tail4 = { x: -1, y: 17, rows: [
    ".KKKKKK......................",
    "KDDDDDDKKKKKKKK..............",
    ".KHHOOOOBBDDDDDKK............",
    "..KHHOOOBBTOOBBODKK..........",
    "..KDDHHOBBBTTBBOOODKKK.......",
    "...KDDDHHBBOOBBTTTBBDDKK.....",
    "....KDDDDBBOOBBBOOBBTODDKK...",
    ".....KDDDDDHHOBBOOBBOTTODDKK.",
    "......KKDDDDDHBBHHBBBHHHHHDDK",
    "........KKDDDDBBHHHBBHHHHHDDK",
    "..........KKDDDDDHHBBHHHHHDK.",
    "............KKDDDDDBBHHHHHDK.",
    "..............KKDDDDDDHHHHDK.",
    "................KKKDDDDDHHDK.",
    "...................KKDDDDDK..",
    ".....................KKKDDK..",
    "........................KK..."
  ] };

  const tail5 = { x: -1, y: 18, rows: [
    "........KKKKKKK..............",
    ".KKKKKKKDDDDDDDKK............",
    "KDDDOOOOOODDDBBDDKK..........",
    ".KHHHHOOBBTOOBBOODDKKK.......",
    "..KDHHHHBBBTTBBOOOBBDDKK.....",
    "...KDDHHHBBOOBBBTTBBOODDKK...",
    "....KDDDHBBHHOBBOOBBTOOODDKK.",
    ".....KKDDDHHHHBBHHBBBTTHHHDDK",
    ".......KKDDDDHBBHHHBBHHHHHDDK",
    ".........KKDDDDDHHHBBHHHHHDK.",
    "...........KKDDDDDHBBHHHHHDK.",
    ".............KKKDDDDDHHHHHDK.",
    "................KKKDDDDDHHDK.",
    "...................KKDDDDDK..",
    ".....................KKKDDK..",
    "........................KK..."
  ] };

  const feet = { x: 26, y: 32, rows: [
    "........KK.........",
    "...KK..KBBK........",
    "..KBBK.KBBK........",
    "..KBBK.KBSBK.......",
    "..KBBK..KBSK.......",
    "..KABK..KBSBK......",
    "..KABK...KBSK......",
    "..KABK...KBSK......",
    "..KABK...KBBSKKKKK.",
    "..KABKK...KBBBBBBBK",
    "..KBBBBKKKKBBBBBBBK",
    ".KKBBSSBBBKKKKKKKK.",
    "KBBBBBBSSSBBK......",
    "KBBBKKKKKBBBK......",
    ".KKK.....KKK......."
  ] };

  const neck = { x: 27, y: -1, rows: [
    ".......KKK.................",
    "......KVVVKKK..............",
    ".......KQVVVVKK............",
    ".......KQQQVVVVKKK.........",
    ".......KQQQQQQQQQQK........",
    "........KQXXXXXQQQQK.......",
    "........KQQQQQQQQQQVK......",
    "........KQQQQMMMMMMQK......",
    "........KQQQMMRRRRRMVK.....",
    ".......KQQMMRRKKKRRRMK.....",
    ".......KQMRRRKKWWKRRMVK....",
    "......KQMRRRRKKWWKRHHMKK...",
    ".......KMRRRRKKKKKRHIHHHK..",
    "......KVMRRRRKGGGKRHIIIHHK.",
    "......KVRRRRRRKKKRRIIIIIIK.",
    "......KMRRRRMRRRRRRHHHHHHHK",
    ".....KVMRRMMMMRRRRRMMKKKKK.",
    ".....KVMMMMUMMMRRMMVK......",
    "....KVVMMUUUUUMMMNVK.......",
    "....KVNNNUUUUUNNNVK........",
    "...KVVNNNNUUUNNNKK.........",
    "...KVNNNNNUUUNNNK..........",
    "..KVVNNNNNUUNNNVK..........",
    "..KVNNNNNNUUNNNK...........",
    ".KVVNNNNNNUNNNVK...........",
    ".KVNNNNNNNNNNNVK...........",
    "KVVVNNNNNNNNNVVK...........",
    ".KKVVVNNNNNNNVVK...........",
    "...KKKVVNNNNVVK............",
    "......KKKVNNVVK............",
    ".........KKKVVK............",
    "............KK............."
  ] };

  const body = { x: 14, y: 16, rows: [
    ".............KK...............",
    ".........KKKKVVKK.............",
    "......KKKVHHHHVVVKK...........",
    ".....KHHHHHJJJJVVVVKKKKKKKK...",
    "....KHHJTTTTTTTJHVVVVVVVVVVK..",
    "....KHJTTTTTTTJJHHNNVVVVVNNNK.",
    "...KHJTIIITTTTJJJHBNNNNNNUUNK.",
    "..KHHTTIIITjjjJJJHABBUUUULLNK.",
    ".KHHTTTTTTTjjjJJIJHABUUULLLNK.",
    ".KHTTjjjjJJJJJIIJHHABUULLLUNK.",
    "KHHHJjjjjJJJJIJJJHHAABULLUNNVK",
    ".KHHHHJJJjjjjJJJHHAABBUUUUNNVK",
    "..KHHHHJJjjjjJHHHAAABBUUUUNNVK",
    "...KHHHHHJJHHHHHAAABBBUUUUNVK.",
    "...KVBHHHHHHHHHAAABBBUUUUNVVK.",
    "....KVVHHHHBBBBBBBBBNUUUNNVK..",
    "....KVVVVBBBBBBBBBBNNUNNNVVK..",
    ".....KVVVVVNBBBBBNNNNNNNVVK...",
    "......KVVVVVVNBBNNNNNNVVVVK...",
    ".......KKVVVVVVVVNNNVVVVVK....",
    ".........KKVVVVVVVVVVVVKK.....",
    "...........KKKKVVVVVVKK.......",
    "...............KKKKKK........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const up = pulse(t, 8, 18, 26, 41);
    const lag = pulse(t, 14, 24, 31, 46) - .55 * pulse(t, 43, 51, 53, 63);
    paint(feet);
    paint([tail0, tail1, tail2, tail3, tail4, tail5][2 + Math.round(3 * lag)]);
    paint(neck, 0, -Math.round(up * 4));
    paint(body);
    return canvas;
  };
})();
return pheasant_16bit;
},
function(){
const longtailedtit_16bit = (() => {
  // シマエナガ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#9993ae",
    A: "#bbbdd7", C: "#ebeefa", W: "#fffefa", T: "#ca9064",
    I: "#ffd49b", F: "#fff3cc"
  };

  const plume0 = { x: -1, y: 11, rows: [
    "...KK......................",
    ".KKDDKK....................",
    "KDBBDDDK...................",
    ".KDKBBDDKK.................",
    "..KDKKBBDDK................",
    "...KDKKBBDDKK..............",
    "...KDDKKKBBDDK.............",
    "....KDDKKKBBDDKK...........",
    ".....KDBCKKKBDDDK..........",
    "......KDBCKKKBBDDKK........",
    ".......KDBCCKKKBDDDKK......",
    "........KDBBCKKKKDDDDKK....",
    "........KDDBBCKKKKKDDDDKK..",
    ".........KDDBBCCKKKKKDDDDK.",
    "..........KDDBBKCKKKKKDDDDK",
    "...........KDDDBBCKKKKKDDDK",
    "............KDDDDBBKKKKDDK.",
    ".............KKDDDDBBBKKDK.",
    "...............KKDDDDBDDDK.",
    ".................KKDDDDDDK.",
    "...................KKDDDK..",
    ".....................KKDK..",
    ".......................K..."
  ] };

  const plume1 = { x: -1, y: 8, rows: [
    "...KK......................",
    ".KKDDK.....................",
    "KDBDDDK....................",
    ".KDKBDDKK..................",
    "..KDKBBDDK.................",
    "..KDDKKBDDK................",
    "...KDBKKBDDK...............",
    "....KDBKKBDDK..............",
    ".....KDBKKKDDKK............",
    "......KDCKKKBDDK...........",
    "......KDDCKKKBDDK..........",
    ".......KDDCKKKBDDKK........",
    "........KDBCKKKKDDDK.......",
    ".........KDBCCKKKDDDKK.....",
    ".........KDDBKCKKKDDDDK....",
    "..........KDDBKCKKKKDDDKK..",
    "...........KDDBKCKKKKDDDDK.",
    "............KDDDKCKKKKDDDDK",
    ".............KKDDBKKKKKDDDK",
    "...............KDDBBKKKDDK.",
    "................KDDDBBKKDK.",
    ".................KKDDBDDDK.",
    "...................KDDDDDK.",
    "....................KDDDK..",
    ".....................KKDK..",
    ".......................K..."
  ] };

  const plume2 = { x: -1, y: 5, rows: [
    ".KKKK......................",
    "KDDDDK.....................",
    ".KBDDDK....................",
    ".KDKBDDK...................",
    "..KBKBBDK..................",
    "...KBKBBDK.................",
    "...KDKKBBDK................",
    "....KDKKBBDK...............",
    ".....KBKKBBDK..............",
    ".....KDBKKBBDK.............",
    "......KDCKKBBDK............",
    "......KDBCKKBDDK...........",
    ".......KDBCKKBDDK..........",
    "........KDBCKKBDDK.........",
    "........KDDBCKKKDDKK.......",
    ".........KDBBCKKKDDDK......",
    "..........KDBKCKKKDDDK.....",
    "..........KDDBKCKKKKDDKK...",
    "...........KDDBKCKKKKDDDK..",
    "............KDDBKCKKKKDDDK.",
    ".............KDDBBKKKKDDDDK",
    "..............KKDDBKKKKDDDK",
    "................KDDBBKKDDK.",
    ".................KDDBBBKDK.",
    "..................KDDBDDDK.",
    "...................KDDDDDK.",
    "....................KKDDK..",
    "......................KDK..",
    ".......................K..."
  ] };

  const plume3 = { x: -1, y: 2, rows: [
    ".KK........................",
    "KDDKK......................",
    ".KBDDK.....................",
    ".KDKDDK....................",
    "..KBKBDK...................",
    "..KDKKBDK..................",
    "...KDKKBDK.................",
    "....KBKKBDK................",
    "....KDBKKBDK...............",
    ".....KDKKBDK...............",
    "......KBCKBDK..............",
    "......KDBCKBDK.............",
    ".......KDKCKBDK............",
    ".......KDBCKKBDK...........",
    "........KDBCKKBDK..........",
    ".........KDKCKKDDK.........",
    ".........KDBKCKKDDK........",
    "..........KDBCKKKDDK.......",
    "..........KDDBCKKKDDKK.....",
    "...........KDDKCKKKDDDK....",
    "............KDDKCKKKDDDK...",
    ".............KDDCKKKKDDDK..",
    "..............KDDCKKKKDDDK.",
    "...............KDBBKKKDDDDK",
    "................KDBBKKKDDDK",
    ".................KDBBKKDDK.",
    "..................KDBBBKDK.",
    "...................KDBDDDK.",
    "....................KDDDDK.",
    ".....................KDDK..",
    "......................KDK..",
    ".......................K..."
  ] };

  const plume4 = { x: -1, y: -1, rows: [
    ".KK........................",
    "KDDKK......................",
    ".KBDDK.....................",
    ".KDKDDK....................",
    "..KBKDDK...................",
    "..KDKKDK...................",
    "...KBKBDK..................",
    "...KDBKBDK.................",
    "....KDKKBDK................",
    "....KDBKKBDK...............",
    ".....KDKKBDK...............",
    "......KBCKBDK..............",
    "......KDBCKBDK.............",
    ".......KBCKKBDK............",
    ".......KDBCKBDDK...........",
    "........KDBCKBDK...........",
    "........KDBCKKBDK..........",
    ".........KDBCKKBDK.........",
    ".........KDBKCKKDDK........",
    "..........KDBKCKKDDK.......",
    "..........KDDBCKKBDDK......",
    "...........KDDKCKKDDDK.....",
    "............KDDKCKKDDDK....",
    ".............KDDCKKKDDDK...",
    "..............KDDCKKKDDDK..",
    "...............KDBKKKKDDDK.",
    "................KDBKKKDDDDK",
    ".................KDBBKKDDDK",
    ".................KDDBBKDDK.",
    "..................KDDBDKDK.",
    "...................KDDDDDK.",
    "....................KDDDDK.",
    ".....................KDDK..",
    "......................KDK..",
    ".......................K..."
  ] };

  const plume5 = { x: -1, y: -4, rows: [
    ".KK........................",
    "KDDKK......................",
    ".KBDDK.....................",
    ".KDKDDK....................",
    "..KBKDK....................",
    "..KDKBDK...................",
    "...KBKBDK..................",
    "...KDKKBDK.................",
    "....KBKBBK.................",
    "....KDKKBDK................",
    ".....KBKKBDK...............",
    ".....KDBKKBK...............",
    "......KDCKBDK..............",
    "......KDBCKBDK.............",
    ".......KDCKKBK.............",
    ".......KDBCKBDK............",
    "........KDKCKBDK...........",
    "........KDBCKKDDK..........",
    ".........KDBCKKDK..........",
    ".........KDBKCKBDK.........",
    "..........KDBCKKDDK........",
    "..........KDDKCKKDDK.......",
    "...........KDDCKKKDDK......",
    "............KDKCKKKDDK.....",
    ".............KDKCKKDDDK....",
    ".............KDDCKKKDDK....",
    "..............KDDCKKKDDK...",
    "...............KDBKKKKDDK..",
    "................KDBKKKDDDK.",
    ".................KDBKKKDDDK",
    ".................KDDBKKDDDK",
    "..................KDBBKKDK.",
    "...................KDBDKDK.",
    "....................KDDDDK.",
    "....................KDDDDK.",
    ".....................KDDK..",
    "......................KDK..",
    ".......................K..."
  ] };

  const feet = { x: 21, y: 33, rows: [
    "....KK.........KK........",
    "...KDDK.......KDDK.......",
    "...KDDK.......KDDK.......",
    "...KDDK.......KDDDK......",
    "...KDDDK.......KDDK......",
    "....KDDK.......KDDDK.....",
    "....KDDKK......KKDDDKK...",
    ".KKKKSDDDK....KDDDSSDDKK.",
    "KDDDDDSSDK...KDDDDKDSSDDK",
    "KDDDDDDDDDK..KDDKK.KKDDDK",
    ".KKKKKKKDDK...KK.....KKK.",
    "........KK..............."
  ] };

  const bird = { x: 9, y: -2, rows: [
    "......................KKKKKKKK.............",
    ".................KKKKKKKKKKKKKKK...........",
    "...............KKKKKKKKSSSSSSKKKKK.........",
    ".............KKKKKSSWWWWWWWWWSSKKKKK.......",
    "...........KKKKKSSWWWWWWWWWWWWWSSKKKK......",
    "..........KKKKSSWWWWWWWWWWWWWWWWWSSKKK.....",
    ".........KKKSSWWWWWWWWWWWWWWWWWWWWWSKK.....",
    "........KKKSSWWWWWWWWWWWWWWWWWWWWWWWKKK....",
    "........KKSSWWWWWWWWWWWWWWWWWWWWWWWWSKKK...",
    ".......KKKSSWWWWWWWWWWWWWWWWWWWWWWWWWSKKK..",
    ".......KKSSWWWWWWWWWWWWWWWWWWWWWWWWWWWSKK..",
    "......KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKKK.",
    "......KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKK.",
    ".....KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKK.",
    ".....KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK.",
    ".....KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKK",
    "....KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKK",
    "....KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKK",
    "....KKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSKK",
    "....KKCCWWWDDWWWWWWWWWWWWWWWWWWWWWWWWWWSSKK",
    "...KKKCWWWDTTDDWWWWWWWWWWWWWWWWWWWWWWWWCSKK",
    "...KKCCWDDTIIITTDWWWWWWWWWWWWWWWWWWWWWCCKKK",
    "...KKCCDDTTIIIIIDWWWWWWWWWWWWWWWWWWWWCCCKK.",
    "...KKADDTTTTTIIITWWWWWWWWWWWWWWWWWWWWWCCKK.",
    "..KKKADTTTTTTTTTTDWWWWWWWWWWWWWWWWWWWWCCKK.",
    "..KKSDDBTTTCCTTTTDWWWWWWWWWWWWWWWWWWWWWAKK.",
    "..KKSDBBBTCCCTTTTDWWWWWWWWWWWWWWWWWWWWWAKK.",
    "..KKDDBBBCCCBTTTDDWWWWWWWWWWWWWWWWWWWWWSKK.",
    ".KKKDBBCCCCBBKTTDDWWWWWWWWWWWWWWWWWWWWCSKK.",
    ".KKDDBCCCCBBKBTDDWWWWWWWWWWWWWWWWWWWWWAKKK.",
    "KKKDBCCCBBBKBBDDDWFFWWWWWWWWWWWWWWWWWCSKK..",
    "KKDDBCCBBBKBBBDDDCCFFFFWWWWWWWWWWWWWWAKKK..",
    "KKKDDDDDBKBBBDDDCCCFFFFFFFFFFFFFWWWWCSKK...",
    ".KKKKDDDDDDDDDDDCCCCFFFFFFFFFFFWWWCCSKKK...",
    "..KKKKKDDDDDDDCCCCCCFFFFFFFFFFCCCCCSSKK....",
    "....KKKKSDDDAAACCCCCCFFFFFFFCCCCCCSSKKK....",
    "......KKKSSSAAACCCCCCCCCCCCCCCCCASSKKK.....",
    ".......KKKKSSSACCCCCCCCCCCCCCCASSKKKK......",
    "........KKKKSSSSACCCCACCCCCAASSSKKKK.......",
    "..........KKKKSSSSSSAAAAASSSSSKKKK.........",
    "...........KKKKKKKKSSSSSSSKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKK................"
  ] };

  const bill = { x: 36, y: 15, rows: [
    "...K....",
    ".KKKKK..",
    "KKBBBKKK",
    ".KKKKKK.",
    "..KKKK..",
    "...K...."
  ] };

  const open = { x: 27, y: 11, rows: [
    ".KKK.............KK.",
    "KKWWK...........KWWK",
    "KKKKK...........KKKK",
    "KKKKK...........KKKK",
    "KBBBK............KK.",
    ".KKK................"
  ] };

  const shut = { x: 27, y: 14, rows: [
    "................KKKK",
    "KKKKK..............."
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
    const t = frame % 60;
    const fluff = pulse(t, 5, 18, 24, 38);
    const up = pulse(t, 12, 22, 29, 40);
    paint(feet);
    paint([plume0, plume1, plume2, plume3, plume4, plume5][Math.round(5 * up)]);
    stretch(bird, 31, 36, 1 + .065 * fluff, 1 + .04 * fluff);
    const dy = -Math.round(fluff);
    paint(bill, 0, dy);
    paint(t >= 19 && t < 22 ? shut : open, 0, dy);
    return canvas;
  };
})();
return longtailedtit_16bit;
},
function(){
const pillbug_16bit = (() => {
  // ダンゴムシ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#474563", S: "#777999",
    A: "#a6b4d0", C: "#daefff", W: "#fffef9"
  };

  const curl0 = { x: -1, y: 20, rows: [
    "...................KKKKKKKKKKKKK........................",
    "................KKKKKKKKKKKKKKKKKKK.....................",
    ".............KKKKKKKDDDDDDDDDDDKKKKKKK..................",
    "...........KKKKKKDDDAAAADDAAAAADDDKKKKKK.......KKKKK....",
    ".........KKKKKDDAADDACCCDDAAAAADAAADDKKKKK....KKKKKKKKK.",
    "........KKKKDDSAAACDAAAADDAAAADSAAADDDDKKKK..KKKBBBKKKKK",
    ".......KKKDDAADACCADDSSSDDSSSSDAAAADDAADDKKK.KKDBBBBBBKK",
    "......KKKDAAACDAASSDDSSSDDSSSSDSSSDDDAAAADKKKKKDDKBBBBKK",
    ".....KKKDSACCASDSSSDDSBSDSBSSSDSSSDDSAAADSDKKKDDDKKKKKKK",
    "....KKKDADSAASSDSBSSDSBSDSBSSDSBSDDSSSADSDADKKDDKKKKKKK.",
    "...KKKDAAADSSSSSDSBSDBBBDBBBDDSBSDDBSSSDDBBBDDDDKK......",
    "..KKKDAAAASDSSBSDSBBDDBBDBBBBDBBDDSBSSDDSSSBBDDKKK......",
    "..KKDDDDASSSDDSBADBBDDBBDBBBDBBBDBBSSDDSSSSSDDDKKKKKKKK.",
    ".KKKDADSDSSSSBDBBDBBBDDDDDDDDDBBDBBDDBSSSSSKDDBKKKKKKKKK",
    ".KKDAAAADDDBBABDBBDDDDDDDDDDDDDDDBDBBDBSSSKWWKBDKKDDDDKK",
    "KKKDAAASSSDDBBBBDDDDDKKDDKKDDKDDDDBBBDBBSSKWWKDDDDDDDDKK",
    "KKDDDAASSSSDDDBDDDKDDKKDDKKDDKKDDDDDDDDBBBKBBKDDDDDKKKKK",
    "KKKKDDDDSSSBBDDDDDKDDKKDDKKDDKKDDKDDDBDDBBBKKDDKKKKKKKK.",
    ".KKKKKKKDDDDBBDDDDDDDKDDDKDDDKDDDKDDDBDDDBBBDDDKKKKK....",
    "...KKKKKKKKKDDDDDDDDKKDDKKDDKKDDKDDDKKKDDDDDDDKKK.......",
    ".......KKKKKKDSDSKDSKKDSKKDSKKDSKDSKKKKKKDDDKKKK........",
    "..........KKSSSSDSSDKSSDKSSDKSSDSSDKK.KKKKKKKKK.........",
    "..........KKKDDDDKDDKKDDKKDDKKDDKDDKK...KKKKK...........",
    "...........KKDDDDKDDKKDDKKDDKKDDKDDKK...................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKK...................."
  ] };

  const curl1 = { x: 0, y: 18, rows: [
    "......................KKKKK...........................",
    "...............KKKKKKKKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKDDDKKKKKKKKKK..................",
    "...........KKKKKDDDDDDAADAADDDDDDKKKKK................",
    ".........KKKKKDDDDAAAACCDAAAAAADDDDKKKKK..............",
    "........KKKKDDDAADDCCCAADAAAAADSAADDDKKKK.............",
    "......KKKKDDAAACCDDAAASSDSSAAADAAAAAADDKKKK...........",
    ".....KKKKDDDDCCAADDSSSSSDSSSSDDSAAAADADDKKKK..........",
    "....KKKDDAADDAASSSDSSSSSDBSSSDSSSSADSAAADDKKKKKKKK....",
    "...KKKDDACCADDSSSSDDBSSDSBSSSDBSSSDDAAAAADDKKKKKKKKKK.",
    "...KKDDACAASSDDBSSDDBSSDSSBSDSBSSDDSSSAAAADDKKBBBKKKKK",
    "..KKKDDDAASSSSDSBSSDBBBDBBBBDBBSSDSBSSSADDADKKBBBBBBKK",
    ".KKKDAADDSSSSSDDBBBDBBBDBBBBDBBBDSBSSSSDAAAADDDDBBBBKK",
    ".KKDDAAASDSBBSBBDBBDDBBDBBBDBBBDDBBSSDDSSAAADDDKKKKKKK",
    ".KKDAAAASSDDSBBBDBBDDDDDDDDDDDDDBBBADSBSBBBADDDKKKKKK.",
    "KKKDDAASSSSDDBBBDDDDDDDDDDDDDDDDBBDDBBDSSSBBDDDKK.....",
    "KKDDDDDSSBBBDDBDDDDKKKDDKKDDKKDDDDBBBDSSSSSDDDDKKKKKK.",
    "KKDADDDDDDSBBBDDDDDKKKDDKKDDKKDDDDDBDSSSSSKDDBDKKKKKKK",
    "KKDAAASSDBDDBBDDKDDKKKDDKKDDKKDDKDDDDBSSSKWWKBDKDDDDKK",
    "KKDAAASSSSBBDDDDDDDKKDDDKDDDKDDDKKDDDBBSSKWWKDDDDDDDKK",
    "KKDAAASSSSBBBDDDDDKKKDDKKDDKKDDKKDDDDDBBBKBBKDDDDKKKKK",
    "KKDDDDDDDDDDDDDDDDKKKDDKKDDKKDDKKDDDDDDBBBKKDDDKKKKKK.",
    "KKKKKKKKKKKDDDDKDDKKKDDKKDDKKDDKKDDKKDDDBBBDDDKKKK....",
    ".KKKKKKKKKKDSDSKDSKKKDSKKDSKKDSKKDSKKKDDDDDDDKKK......",
    "........KKSSSSDSSDKKSSDKSSDKSSDKSSDKKKKKDDDKKKK.......",
    "........KKKDDDDKKKKKKKKKKKKKKKKKKDDKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKK..KKKKK..........",
    "..........KKKKKK................KKKK.................."
  ] };

  const curl2 = { x: 0, y: 17, rows: [
    "..................KKKKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKK..................",
    "............KKKKKKKDDDDDDDDDDDKKKKKKK...............",
    "...........KKKKKDDAAAAAADAAAAAADDKKKKK..............",
    ".........KKKKDDDDAAAACCCDAAAAAADDDDDKKKK............",
    ".......KKKKKDDAACDCCCAAADAAAAADDAAADDKKKKK..........",
    "......KKKKDAAACCADASSSSSDSSSSSDDAAAAAADKKKK.........",
    "......KKDDSACCAASDSSSSSSDSSSSSDSSAAAADDDDKKK........",
    ".....KKKDADSAASSSSDBSSSDSBSSSDDSSSSADDDADDKK........",
    "....KKKDAACDSSSSSSDSBSSDSBSSSDSBSSSDDDAAADKKK.......",
    "...KKKDAACASDSSSSSBDBBBDBBBBDDSBSSDDDSAAAADKKK......",
    "..KKKDAACASSSDBSSBADBBBDBBBBDBBBSSDDSSSAAAADKKK.....",
    "..KKDSACASSSSDSBBBBDBBBDBBBBDBBBADDSBSSSAADDDKKKK...",
    ".KKKDDDASSSSSSDBBBBBDDDDDDDDBBBBDDBBSSSSDDDADKKKKKK.",
    ".KKDAAADDSBBSBBDBBDDDDDDDDDDDDDDDBBBSSDDDAAAABBBKKKK",
    ".KKDAAASSDDSBBBBDDDDDDDDDDDDDDDDDBBBBDDBSSAAABBBBBKK",
    "KKKDAAASSSSDDBBDDDDDDDDDDDDDDDDDDDBDDBBSBBBADDDBBBKK",
    "KKDSAASSSSSBBDDDDDDDDDDDDDDDDDDDDDDBBBDSSSBBDDDKKKKK",
    "KKDAAASSBBBBBBDDKDDDDDDDDDDDDDDDDDDBBDSSSSSDDDDKKKK.",
    "KKDDDDDDSSSBBBDDDDDDDDDDDDDDDDDDDDDDDSSSSSKDDBDKKKKK",
    "KKDAAASSDDDDDDDDDDDDDDDDDDDDDDDDDKDDDBSSSKWWKBDDDDKK",
    "KKDAAASSSSBBBDDDDDDDDDDDDDDDDDDDDDDBDBBSSKWWKDDDDDKK",
    "KKDAAASSSSSBBDDDDDDDDDDDDDDDDDDDKDDBDDBBBKBBKDDDKKKK",
    "KKDAAASSSDDDDBDKDDDDDDDDDDDDDDDDKDDDDDDBBBKKDDDKKKK.",
    "KKKDADDDDBBDDDDKDDDDDDDDDDDDDDDDKDDKKDDDBBBDDDKKK...",
    ".KKDDSBDKKKDDDDKKKDDDDDDDDDDDDDKKDDKKKDDDDDDDDKK....",
    ".KKDDKKKKKKDDKKKKKKKDDDDDDDDDKKKKKKKKKKKDDDKDDKK....",
    ".KKKKKKKKKKKKKKK.KKKKKDDDDDKKKKKKKKK.KKKKKKKKKKK....",
    "..KKKK....KKKK.....KKKKKKKKKKK.........KKKKKKKK.....",
    ".....................KKKKKKK........................"
  ] };

  const curl3 = { x: 1, y: 15, rows: [
    "....................KKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKK................",
    "............KKKKKKKKKDDDDDKKKKKKKKK.............",
    "..........KKKKKKDDDDDAADAADDDDDKKKKKK...........",
    ".........KKKKDDDBAAACCCDAAAAAABDDDKKKK..........",
    "........KKKDDDDAACCCAAADAAAAAAADDDDDKKK.........",
    "......KKKKDDAACDAAAAASSDSSAAAADDAAADDKKKK.......",
    ".....KKKKDAAACADSSSSSSSDSSSSSSDDAAAAADKKKK......",
    "....KKKDDAACCASSDSSSSSSDBSSSSDDSSAAAAADDKKK.....",
    "....KKDDDACAASSSDSBSSSDSBSSSSDDSSSAAAADDDKKK....",
    "...KKKDADDASSSSSDSBSSSDSBSSSDDBSSSSSDDSADDKK....",
    "..KKKDAACDDSSSSSSDBBBBDBBBBABDBSSSSSDAAAADKKK...",
    "..KKDDACASDDBSSSBDBBBBDBBBBDDBBSSSDDSSAAADDKKK..",
    ".KKKDAACSSSDDBBBBBDBBBDBBBBBDBBBBDSBSSSAAADDKK..",
    ".KKDAACASSSSSDBBBBDDDDDDDDDDBBBDDBBSSSSAAAADKK..",
    "KKKDDCASSSSSBADBBDDDDDDDDDDDDDDDBBBSSSSSAADDKKK.",
    "KKDDDDDSSBBBBBBDDDDDDDDDDDDDDDDBBBBBSSDDDDSADKK.",
    "KKDAADDDDDSBBBDDDDDDDDDDDDDDDDDDBBDDDDSSSAAADKK.",
    "KKDAAASSSBDDBBDDDDDDDDDDDDDDDDDDDDBBBBBSSAAADKK.",
    "KKDAAASSSSBBDDDDDDDDDDDDDDDDDDDDDDBBBSSSSABBDKKK",
    "KKDAAASSSSBBBDDDDDDDDDDDDDDDDDDDDDBBBBBBSDBBBBKK",
    "KKDAAASSBBBBBDDDDDDDDDDDDDDDDDDDDDDDSSSBBDDBBBKK",
    "KKDAAASSDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSDDDDDKKK",
    "KKDDDDDDDSABBBDDDDDDDDDDDDDDDDDDDBSSSSSKDDBDDKKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDDDDBSSSKWWKBDDDKK",
    "KKKAAAASSSSBBBBDKDDDDDDDDDDDDDKKDDBBSSKWWKDDDDKK",
    ".KKDAAASSSSSBDDKKKDDDDDDDDDDDKKKKDDBBBKBBKDDDKKK",
    ".KKDAAASSSSDDKKKKKKDDDDDDDDDKKKKKKDDBBBKKDDDKKK.",
    ".KKKDAAASDDDDKKK.KKKKKKKKKKKKK..KKDDDBBBDDDDKK..",
    "..KKDAADDKKKKKK...KKKKKKKKKKK...KKKDDDDDDDDKKK..",
    "..KKKDDDKKKKKK...................KKKKDDDDDDKK...",
    "...KKDKKKK........................KKKKKKKDKKK...",
    "...KKKKKK...........................KKKKKKKK....",
    "....KKK.................................KKK....."
  ] };

  const curl4 = { x: 1, y: 13, rows: [
    "................KKKKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKDDDDDDDDDDDDDKKKKK............",
    "...........KKKKDDDAAAAADAAAAADDDKKKK...........",
    ".........KKKKDDAAAAACCCDAAAAAAAADDKKKK.........",
    "........KKKKDADSCCCCAAADAAAAAAADDADKKKK........",
    "......KKKKDSACDDAASSSSSDSSSSSAADSAASDKKKK......",
    ".....KKKKBAACAADSSSSSSSDSSSSSSDDAAAAABKKKK.....",
    "....KKKDAAACASSDDSSSSSDSBSSSSSDSSSAAAAADKKK....",
    "....KKDAAACASSSSDBSSSSDSBSSSSDDSSSSAAAAADKKK...",
    "...KKKDDACASSSSSDSBSBBDBBBSSSDSBSSSSAADDDDKK...",
    "..KKKDDDDDSSSSSSSDBBBBDBBBBBBDSBSSSSSDSASDKKK..",
    "..KKDDACASDSBSSSBDBBBBDBBBBBDBBBSSSDDSAAADDKKK.",
    ".KKKDAACSSDDSBBBBBDBBDDDDDBBDBBBBDDDSSSAAADDKK.",
    ".KKDAACASSSDDDBBBBDDDDDDDDDDDBBBBDSSBSSAAAADKK.",
    ".KKDAACSSSSSBBDBBDDDDDDDDDDDDDDDDBBBSSSSAAADKK.",
    ".KKDACASSSSSBBDDDDDDDDDDDDDDDDDDBBBSSSSSAAADKKK",
    "KKKDACASSSSBBBBDDDDDDDDDDDDDDDDDBBBBSSSSADDDDKK",
    "KKDDDDSSSBBBBBDDDDDDDDDDDDDDDDDDDBBDDDDDDDDDDKK",
    "KKDAAADDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDBBSSAAADKK",
    "KKDAAASSSSSBDDDDDDDDDDDDDDDDDDDDDBBBBSSSSAAADKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDDDDBBBBSSSAAADKK",
    "KKDAAAASSBBBBDDDDDDDDDDDDDDDDDDDBDSSSBBBAAAADKK",
    "KKKDAAASSDDDDDBDDDDDDDDDDDDDDDDDDSSSSSBBBBADDKK",
    ".KKDADDDDSDSBBBBDDDDDDDDDDDDDDDBSSSSSKDBBBADKKK",
    ".KKDDSDDDSSSSBBBBDDDDDDDDDDDDKKDBSSSKWWKDDDDKK.",
    ".KKKDDAASSSSSBBBDKKKDDDDDDDKKKKDBBSSKWWKDDSDKK.",
    "..KKDAAAASSSSSSDKKKKKKKKKKKKKKKDDBBBKBBKDDDKKK.",
    "..KKKDAAASSSSSDKKK.KKKKKKKKK.KKKDDBBBKKDDDKKK..",
    "...KKKDAAASSSDKKK.............KKDDDBBBDDDDKK...",
    "....KKDDAAASDKKK..............KKKDDDDDDDDKKK...",
    "....KKKDBASDKKK................KKKKDDDSDKKK....",
    ".....KKKDSDKKK..................KKKKDSDKKK.....",
    "......KKKDKKK.....................KKKDKKK......",
    ".......KKKKK.......................KKKKK.......",
    "........KKK.........................KKK........"
  ] };

  const curl5 = { x: 2, y: 11, rows: [
    "...................KKKKKKK...................",
    "...............KKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKDDDDDKKKKKKKKK...........",
    "..........KKKKKKDDDDAADAADDDDKKKKKK..........",
    ".........KKKDKDDAAAACCDAAAAAADDKDKKK.........",
    "........KKKDDAAACCCCAADAAAAAAAADDDKKK........",
    "......KKKKDDADCCAAAASSDSSAAAAAADADDKKKK......",
    ".....KKKKDAACDASSSSSSSDSSSSSSSDDAAADKKKK.....",
    ".....KKDDAACAADSSSSSSSDBSSSSSDDAAAAADDKKK....",
    "....KKKDACCASSDSBSSSSDDBSSSSSDDSSAAAADDKK....",
    "...KKKDACASSSSSDSBSSSDDBSSSSDDBSSSSAAADKKK...",
    "..KKKDACASSSSSSDSBBBBDDBBBSSDSBSSSSSAAADKKK..",
    "..KKDDSAASSSSSSSDBBBBDDBBBBDDBSSSSSSSDDDDKK..",
    "..KKDDDDSSSSSSBBDBBBBDDBBBDDBBBSSSSDDDDASKKK.",
    ".KKKAACDDSBBSBBBBDBDDDDDDDBDBBBBSDDDDAAAADKK.",
    ".KKDAACSSDDSBBBBBDDDDDDDDDDDBBBDDDDBSSAAADKKK",
    "KKKDACASSSSDBBBBDDDDDDDDDDDDDDDDDBBSSSAAADDKK",
    "KKDAACASSSSBDDBDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDAACSSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDACASSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDACASSBBBBBBDDDDDDDDDDDDDDDDDDDDDDSSSAAADKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDBBBBBBSSAAADKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDAAASSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDAAAASSSSBBBBDDDDDDDDDDDDDDDBDDBSSSSSAAADKK",
    "KKKDAAASSBBSBDDBDDDDDDDDDDDDDBBBBBBSSSAAADDKK",
    ".KKDAAASSSSDDBBBBDDDDDDDDDDDBBDSSSBBDSAAADKKK",
    ".KKKAAAASDDSSBBBBDBKKKKKKKKBBDSSSSSBBDAAADKK.",
    "..KKDAADDSSSSSSBBDKKKKKKKKKKBSSSSSSSBBDDBKKK.",
    "..KKDDDDASSSSSSSDBKK......KKDBSSSSSBBBDDDKK..",
    "..KKKDDAAASSSSSSDKKK......KKDBBSSSBBBBDDKKK..",
    "...KKKDAAASSSSSDKKK.......KKDDBBBBBBBDDKKK...",
    "....KKKDAAAAASDDKK........KKKDDBBBBBDDKKK....",
    ".....KKKDAAAAADKKK.........KKDDDBBBDDDKK.....",
    "......KKKDAAADKKK..........KKKDDDDDDDKKK.....",
    ".......KKKDAADKK............KKKDDDDKKKK......",
    "........KKKDDKKK.............KKKDDKKKK.......",
    ".........KKKKKK...............KKKKKK.........",
    "..........KKKK.................KKKK.........."
  ] };

  const curl6 = { x: 2, y: 10, rows: [
    "................KKKKKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKDDDDDDDDDDDKKKKKK...........",
    "..........KKKKKDDDAAAADAAAADDDKKKKK..........",
    ".........KKKDDAAAAAACCDAAAAAAAADDKKK.........",
    ".......KKKKDSAAACCCCAADAAAAAAAADDDKKKK.......",
    "......KKKKDADSCCASSSSSDSSSSSAAADDADKKKK......",
    ".....KKKDDACDSASSSSSSSDSSSSSSSDDAAADDKKK.....",
    "....KKKDAACASDSSSSSSSSDBSSSSSDSDSAAAADKKK....",
    "....KKDDACAASDSBSSSSSDDBSSSSSDDSSSAAAADKKK...",
    "...KKKDAACASSSDSBSSSBDDBSSSSDDBSSSAAAADDKK...",
    "..KKKDAACASSSSSDBSBBBDDBBBBBDSBSSSSAAAADKKK..",
    "..KKDDACASSSSSSDBBBBBDDBBBBDDBSSSSSSAAAADKK..",
    ".KKKDDAASSSSSSBBDBBBDDDDBBDDBBSSSSSSSABDDKKK.",
    ".KKDDADDSSBBSBBBDBDDDDDDDDDBBBBBSSSSDDDABDKK.",
    ".KKDSCAADDSSBBBBBDDDDDDDDDDDBBBBBSDDSAAAADKK.",
    ".KKDACASSSDDBBBBDDDDDDDDDDDDDBBDDDSBSSAAADKK.",
    ".KKDACASSSSSDDBDDDDDDDDDDDDDDDDBBBBSSSAAADKKK",
    "KKKDACASSSSSBBDDDDDDDDDDDDDDDDBBBBSSSSAAAADKK",
    "KKDACASSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDACASSSSSBBBDDDDDDDDDDDDDDDDDBBBSSSSSAAADKK",
    "KKDACASSSSBBBBDDDDDDDDDDDDDDDDDDDBSSSSSAAADKK",
    "KKDDCAASBBDDDDDDDDDDDDDDDDDDDDDBBDDDDDDAAADKK",
    "KKKDDDDDDDDDDBBDDDDDDDDDDDDDDDBBBBBBSSSDDDKKK",
    ".KKDDDDSSSSSBBBDDDDDDDDDDDDDDDBBBSSSSSAAADKK.",
    ".KKDAAASSSSSBBBBDDDDDDDDDDDDDBBBBSSSSSAAADKK.",
    ".KKDAAAASSSSSBBBDDDDDDDDDDDDBDBBSSSSSSAAADKK.",
    ".KKKDAAASSSSBSDDBBDDDDDDDDDBBBBBSSSSSAAADKKK.",
    "..KKDDAASSSBSDBBBBBBDKKKDBBDSSSBBDSSSAAADKK..",
    "..KKKDAAASSSDDSSBBBBDKKKKBDSSSSSBBDSAAADDKK..",
    "...KKDDAAASDSSSSSSBDDKKKKBSSSSSSSBBSAASDKKK..",
    "...KKKDSADDSSSSSSSSDKKKKKDBSSSSSBBBDAADDKK...",
    "....KKDDDDASSSSSSSSDKK.KKDBBSSSBBBBDDDDKKK...",
    "....KKKDDAAASSSSSSSDKK.KKDDBBBBBBBDDSDKKK....",
    ".....KKKDSAAAAASSSDDKK.KKKDDBBBBBDDSDKKK.....",
    "......KKKKDAAAAAASDKKK..KKDDDBBBDDDKKKK......",
    ".......KKKKDBAAAAADKK...KKDDDDDDDDKKKK.......",
    ".........KKKDDAAAADKK...KKKAADDDDKKK.........",
    "..........KKKKDDSDKKK....KKSSDDKKKK..........",
    "...........KKKKKDDKK.....KKDDKKKKK...........",
    ".............KKKKKKK.....KKKKKKK.............",
    "...............KKKK.......KKKK..............."
  ] };

  const curl7 = { x: 3, y: 8, rows: [
    ".................KKKKKKKKK.................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "...........KKKKKKKDDDDDDDKKKKKKK...........",
    ".........KKKKKDDDDAAADAAADDDDKKKKK.........",
    "........KKKKDDSAAAACCDAAAAAASDDKKKK........",
    ".......KKKDDDAACCCCAADAAAAAAAADDDKKK.......",
    "......KKKDDACCCAAAASSDSSAAAAAAADDDKKK......",
    ".....KKKDDADAAASSSSSSDSSSSSSAAADADDKKK.....",
    "....KKKDAACDDASSSSSSSDBSSSSSSADAAAADKKK....",
    "....KKDDACAADSSSSSSSSDBSSSSSSDDSAAAADKKK...",
    "...KKKDACAASSDBSSSSSSDBSSSSSDDSSAAAADDKK...",
    "...KKDAACASSSSDBSSBBBDBBBSSSDBSSSAAAADKKK..",
    "..KKKDACASSSSSSDBBBBDDDBBBBDSBSSSSAAAADKK..",
    "..KKDACAASSSSSBDBDDDDDDDDDDDBSSSSSSAAADKK..",
    ".KKKDCAASSSSSBBBDDDDDDDDDDDBBSSSSSSAAAAKKK.",
    ".KKDDAASSSSSBBBDDDDDDDSSSDDDBBSSSSSSAADDKKK",
    "KKKDDDDDSBBSBBBDDDDDSASSBBBDBBBSSSDDDDADDKK",
    "KKDDADDSDDSBBBDDDDDSASBBBBBBBBDDDDSSAAAADKK",
    "KKDAACSSDSDDDBDDDDSASBBBBBBBBBBBSBBSSAAADKK",
    "KKDAACSSSSSDBDDDDDSSBBBBBBBBBBBBBSSSSAAADKK",
    "KKDAACSSSSSBBDDDDDSSBBBBBBBBBBBBSSSSSAAADKK",
    "KKDAACSSSSSBBDDDDBBSBBBBBBBBBBBBSSSSSAAADKK",
    "KKDACASSSSSBBDSDDBDDDBBBBBBBBBBBSSSSSAAADKK",
    "KKDACASSSSBBBDDSDBDDDDDBBBBBBBBDSSSSSAAADKK",
    "KKDACASSBBSBBDDDSDBBDDDDDBBBBBDDDDDSSAAADKK",
    "KKDDCAASSDDDDBDDDSBBBBDDDDDBBBBBSDDDDDAADKK",
    "KKKDADDDDSSSBBBDDDSBBBBBDDDBBBBSBBSDDDDDDKK",
    ".KKDDAASSSSSSBBDDDDBBBBBBBBBBBBSSSSSAADDKKK",
    ".KKKDAAASSSSSSBBDDDBBBBBBBBBBBSSSSSAAAAKKK.",
    "..KKDAAAASSSSSBDDDDDBBBBBDBDBSSSSSSAAADKK..",
    "..KKKDAAASSSSBSDBBBBDBBBBBBDSSSSSSAAAADKK..",
    "...KKDAAAASSSBDSSSBBBDBBBSSSDSSSSAAAADKKK..",
    "...KKKDAAAASSDDSSSSSSDSSSSSSSDDSAAAADDKK...",
    "....KKDDAAAADDSSSSSSSDSSSSSSSSDDAAAADKKK...",
    "....KKKDAAAADSSSSSSSSDSSSSSSSSDDAAADKKK....",
    ".....KKKDAADAAASSSSSSBSSSSSSAAADDADKKK.....",
    "......KKKDDDAAAAAASSSSSSSAAAAAAADDKKK......",
    ".......KKKDDAAAAAAAAASAAAAAAAAADDKKK.......",
    "........KKKKDBAAAAAAASAAAAAAABDKKKK........",
    ".........KKKKDDDDAAAASAAAADDDDKKKK.........",
    "...........KKKKKKKDDDDDDDKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKK............",
    ".................KKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 4, 1, 1);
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
    const t = frame % 72;
    const curl = pulse(t, 8, 26, 42, 62);
    const phase = Math.round(7 * curl * curl * (3 - 2 * curl));
    paint([curl0, curl1, curl2, curl3, curl4, curl5, curl6, curl7][phase]);
    return canvas;
  };
})();
return pillbug_16bit;
},
function(){
const caterpillar_16bit = (() => {
  // アオムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#59587b", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", Y: "#f1fb80", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const rump = { x: -8, y: -8, rows: [
    "......KKKKK......",
    "....KKNNNNNKK....",
    "...KNUUUUUNNNK...",
    "..KULLLLLUUUNNK..",
    ".KULLYYYLLUUUNVK.",
    ".KULLYYYLLUUUNNK.",
    "KUULLLLLLLUUUUNK.",
    "KUUULLLLLUUUUUNVK",
    "KUUUUUUULLLLLUNVK",
    "KVULLLLLLLLLLNNVK",
    ".KUULLLLLLLLLNVK.",
    ".KVULLLLLUUUNNVK.",
    ".KVVNUUUUUNNNVVK.",
    "..KVVVNNNNNVVVK..",
    "...KVVVVVVVVVK...",
    "....KKKVVVKKK....",
    ".......KKK......."
  ] };

  const segment = { x: -9, y: -9, rows: [
    ".....KKKKKKKK.....",
    "....KVVUUUNVVK....",
    "...KVULLLLLLNNKK..",
    "..KVLLLYYLLLLNNVK.",
    ".KVLLYYYYLLLLLNNVK",
    ".KVLYYYYLUUUUUNNVK",
    ".KULYYLUUUUUUUUNVK",
    ".KLLLLLUUUUUUUUNNK",
    "KVLLLLLUUUUUYYYYNK",
    "KVLLLLYVVYYYYYYYNK",
    "KVYYYYYVVYYYYYYNVK",
    ".KYYYYYYYYYYYYYNVK",
    ".KVYYYYYYYYYNNNNVK",
    "..KYYYNUUUNNNNNVK.",
    "..KVVNNNNNNNNNVK..",
    "...KVVVVNNNVVVK...",
    "....KVVVVVVVVK....",
    ".....KKKKKKKK....."
  ] };

  const head = { x: -11, y: -12, rows: [
    ".........KKKKK.........",
    ".......KKUUUUUKK.......",
    ".....KKUUUULLLUUKK.....",
    "....KUUULYYYYYYLLUK....",
    "...KUUULYWYYYYLLLLUK...",
    "..KNUUYWWYYYYLLLLLLNK..",
    "..KUUYYYYYYYLLLLLLLLK..",
    ".KNUULYYYYLLKKKLLLLLNK.",
    ".KUUULLYLLLKKWWKLLLLUK.",
    "KNUULLLLLLLKKWWKLLLLLNK",
    "KNUULLLLLLLKKKKKLLLLLNK",
    "KNUULLLLLLLKKKKKLLLLLNK",
    "KNUUULLLLLLKBBBKLLNNUNK",
    "KNNUULLTTTLLKKKLYLNNNNK",
    "KVNUULLTTTLLLLYYYYYLNVK",
    ".KNNUYYYYYYYYYYYYYYYVK.",
    ".KVNUUYYYYYYYYVVYYVVYK.",
    ".KVNNUUYYYYYYYYYVVVYVK.",
    "..KVNNNUYYYYYYYYYYYYK..",
    "..KVVNNNNUYYYYYYYYVVK..",
    "...KVVVNNNNNYYYNVVVK...",
    "....KVVVVNNNNNVVVVK....",
    ".....KKVVVVVVVVVKK.....",
    ".......KKVVVVVKK.......",
    ".........KKKKK........."
  ] };

  const leg = { x: -3, y: 2, rows: [
    "...KK...",
    "..KHHK..",
    ".KHHHHK.",
    "KHHHHHHK",
    "KHHOOOHK",
    "KHHOOOHK",
    "KHHOOOHK",
    ".KHOOOK.",
    "..KHHK..",
    "...KK..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const arch = .5 - .5 * Math.cos(a);
    const lean = 1.5 * Math.sin(a);
    for (let i = 0; i < 5; i++) {
      const x = Math.round(7 + 8 * i + (2 - i) * arch * 1.6 + lean);
      const y = 25 - Math.round([0,6,12,8,2][i] * arch) - (i === 4 ? 4 : 0);
      paint(leg, x, y + (i === 4 ? 4 : 0));
      paint(i === 4 ? head : i === 0 ? rump : segment, x, y);
    }
    return canvas;
  };
})();
return caterpillar_16bit;
},
function(){
const tadpole_16bit = (() => {
  // オタマジャクシ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#171527", D: "#2c273f", B: "#474668", S: "#6b79a0",
    A: "#afcdee", C: "#daefff", W: "#fffef9", b: "#2a56ae",
    w: "#bedcf9c8", x: "#8a9cce9c"
  };

  const head = { x: 18, y: 2, rows: [
    "................KKKKK.............",
    ".............KKKDDDDDKKK..........",
    "...........KKDDDBBBBBDDDKK........",
    ".........KKDDBBBBBBBBBBBDDKK......",
    ".......KKDDBBBBBBBBBBBBBBBDDK.....",
    "......KKDDBBBBSAASSSSSSBBBBDDK....",
    ".....KKDDBBBSACCASSSSSSSBBBBDDK...",
    "....KKDDBBSACCAASSSSSSSSSSBBBDDK..",
    "...KKKDBBSAAAASSSBBBBBSSSSSBBBDK..",
    "...KKDDBSSAASSSBBBBBBDDDDBBBBBDDK.",
    "..KKKDBBSSSSSSBBDDDDDDSSSDDBBBBDK.",
    ".KKKKDBSSSSSBBDDDDDDDSKKKKDDDBBDKK",
    "KKKKDDBSSSBBDDDDDDDDSKKKWWKDDDBDDK",
    "KKKKDDSSBBDDDDDDDDDSSKKKWWKSDDBDDK",
    "KKKKDDBBDDDDDDDDDDDSSKKKKKKSDDBDDK",
    "KKKKDDDDDDDDDDDDDDDSSKKKKKKSDDDDDK",
    "KKKKDDDBDDDDDDDDDDDDSKbbbbKDDDDDDK",
    "KKKKKDDDDDDDDDDDDDDDDSKKKKDDDDDDKK",
    "KKKKKDDDDDDDDDDDDDDDDDSSSDDDDDDDKK",
    "KKKKKDDDDDDDDDDDDDDDDDDDDDAAADDDKK",
    ".KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "..KKKKDDDDBBBDDDDDDDDDDDDDDDDDDKK.",
    "...KKKKDDDBBBBBDDDDDDDDDDDDDDDKK..",
    "....KKKKDDDDBBBBBDDDDDBBBBDDDKKK..",
    ".....KKKKDDDDDBBBBBBBBBBBBDDKKK...",
    "......KKKKKDDDDDBBBBBBBDDDKKKK....",
    ".......KKKKKKDDDDDDDDDDDKKKKK.....",
    "........KKKKKKKKDDDDDKKKKKK.......",
    "..........KKKKKKKKKKKKKKK.........",
    "............KKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 16, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const a = t * Math.PI / 20;
    const dx = Math.round(1.35 * Math.sin(a));
    for (let x = 0; x < 27; x++) {
      const scale = Math.sin(.12 * x);
      const wave = Math.round(Math.sin(a * 2 + x * .21) * (26 - x) * .225);
      const center = 18 + wave;
      const width = Math.round(1 + 7 * scale);
      for (let h = -width; h <= width; h++) {
        const rim = Math.abs(h) >= width - 1;
        const inner = Math.abs(h) <= .7 + x / 6;
        const c = rim ? "D" : inner ? (h < -1 ? "D" : "K") : h < 0 ? "w" : "x";
        dot(x + dx, center + h, c);
      }
      if (width > 4) dot(x + dx, center - width + 2, "A");
    }
    paint(head, dx);
    return canvas;
  };
})();
return tadpole_16bit;
},
function(){
const firefly_16bit = (() => {
  // ホタル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", T: "#ea9647",
    Y: "#ddff32", F: "#ffff92", N: "#0b753c", U: "#0faf4a",
    L: "#80f36b"
  };

  const legs = { x: 23, y: 27, rows: [
    "......KK.DD..........",
    "...KK.KK.DDD.........",
    "...KK.KKK.DDD........",
    "..KKK..KK..DDD.......",
    "..KK...KK...DDD......",
    ".KKK...KK....DDD..DDD",
    ".KK....KKK....DDDDDDD",
    "KKK.....KK.....DDDD..",
    "KK......KKKKKKK......",
    "KKK.....KKKKKKK......",
    ".KKKK................",
    "..KKKK...............",
    "....KK..............."
  ] };

  const shellBack = { x: 4, y: 11, rows: [
    "...........KKK...............",
    ".........KKDDDKKKK...........",
    "........KDDDDDDDDDKKK........",
    "......KKDDDBBBBDDDDDDK.......",
    "....KKDDBBSSSSSSSSBDDDK......",
    "...KDDDBBSSSSSSSSSSSBDDK.....",
    "..KDDDBBSSSSSSSSSSSSSDDK.....",
    "..KDDBSSSSSBBBBBBBBBBBDDK....",
    ".KDDDSSSSBBBBBBBBBBBBBDDDK...",
    ".KDDSSBBBBBBBBBBBBBBBBBDDDK..",
    ".KDBBBBBBBBBBBBBBBBBBBBDDDK..",
    ".KBBBBBBBBBBBBBBBBBBBBBBDDDK.",
    "KDDDDDBBBBBBBBBBBBBBBBBBDDDDK",
    "KDDDDDDDDDDDDDBBBBBBBDDDDDDK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KKDDDDDDDDDDDDDDDDDDDDK...",
    ".....KKDDDDDDDDDDDDDDDDKK....",
    ".......KKKKKKKKDDDDDDDK......",
    "...............KKKKKKK......."
  ] };

  const wing0 = { x: -4, y: 14, rows: [
    "....KKKKKKKKKKK....................",
    "...KAAAAAAAAAABKKKK................",
    ".KKAAACCCCCCCCCAAABKKKK............",
    "KBBACWWWWWWCCCCCCCCAAABKK..........",
    ".KAAAWWWWWWWWWWWWCCCCAAABKK........",
    ".KBAAACCCSSWWWWWWCCCCCCAAABKK......",
    "..KBBAAACCCSSSSCAAACCCCCCAAABKK....",
    "...KKBBAAAACCCCSSSSAAAAACCCAAABK...",
    ".....KKBBBAAAAAACCCSSSSCAAACCAABK..",
    ".......KKKBBBBAAAAAAAAASSSSCCCAABK.",
    "..........KKKKBBBBBAAAAAAAASSSAABK.",
    "..............KKKKBBBBBBBBBAAAAAABK",
    "..................KKKKKKKKKKKKKKKK."
  ] };

  const wing1 = { x: -4, y: 11, rows: [
    "....KKKKKKKKKKK....................",
    "...KAAAAAAAAAABKKKK................",
    ".KKAAACCCCCCCCCAAABKKK.............",
    "KBBACWWWWCCCCCCCCAAAABKK...........",
    "KBAAAWWWWWWWWWCCCCCAAAABKK.........",
    ".KBAAACCWWWWWWWWWCCCCAAAABKK.......",
    ".KBBAAACCSSCCWWWWCCCCCAAAAABKK.....",
    "..KBBBAACCCSSSCCAACCCCCCAAAAABK....",
    "...KKBBAAACCCCSSSCAAACCCCAAAAABK...",
    ".....KBBBAAAACCCCSSCCAAAACAAAAAK...",
    "......KKBBBBAAAAACCSSSCCCAACAAABK..",
    "........KKBBBBAAAAAAACSSSCCCCAAAK..",
    "..........KKKBBBBAAAAAAAASSSCCAABK.",
    ".............KKKBBBBAAAAAAAASSAAAK.",
    "................KKKBBBBBBBBAAAAAABK",
    "...................KKKKKKKKBBBBBBBK",
    "...........................KKKKKKK."
  ] };

  const wing2 = { x: -3, y: 7, rows: [
    ".....KKKKKKKKK....................",
    "....KBBBBBBBBBKK..................",
    "..KKAAAAAAAAABBBKKK...............",
    ".KBAAACCCCCCCCABBBBKK.............",
    "KBBAACCCCCCCCCCCAABBBK............",
    "KBAACWWWWCCCCCCCCCAABBKK..........",
    ".KBAAWWWWWWWWWCCCCCCAABBK.........",
    ".KBAAACCWWWWWWWWWCCCCAABBK........",
    ".KBBAACCSSCCCWWWWCCCCCAAABKK......",
    "..KBBAACCCSSCCCCAACCCCCAAABBK.....",
    "...KBAAAACCCSSCCCCAAACCCAAAABK....",
    "....KBAAAAACCCSSCCCCCAAAAAAAABK...",
    ".....KBBAAAAAACCSSCCCCCCCAAAABK...",
    "......KBBBAAAAAACCSSSCCCCCCAAABK..",
    ".......KKBBBAAAAAAAACSSCCCCCAABK..",
    ".........KKBBBBAAAAAAAASSACCCAABK.",
    "...........KKBBBBAAAAAAAASSAAAABK.",
    ".............KKKBBBAAAAAAAASSAAAK.",
    "................KKBBBBBBBBAAAAAABK",
    "..................KKKKKKKKBBBBBBBK",
    "..........................KKKKKKK."
  ] };

  const wing3 = { x: -2, y: 4, rows: [
    ".....KKKKKKKK....................",
    "....KBBBBBBBBKKK.................",
    "..KKAAAAAAAABBBBKKK..............",
    ".KBBAACCCCCCCAABBBBKK............",
    "KBBAACCCCCCCCCCAAABBBK...........",
    "KBBACWWWCCCCCCCCCAAABBK..........",
    "KBAAAWWWWWWCCCCCCCCAABBK.........",
    ".KBAACCWWWWWWWCCCCCCAABBK........",
    ".KBAAACCSCWWWWWWCCCCCAABBK.......",
    ".KBBAACCCSSCCWWWCCCCCAAABK.......",
    "..KBAAACCCCSSCCAACCCCCAAABK......",
    "...KBAAACCCCCSSCCAACCCCAAABK.....",
    "....KAAAAACCCCCSCCCAAACCAAABK....",
    "....KBAAAAAACCCCSSCCCCAAAAAABK...",
    ".....KBBAAAAAACCCCSSCCCCAAAABK...",
    "......KBBBAAAAAACCCCSCCCCCAAABK..",
    ".......KBBBBAAAAAAACCSSCCCCAABK..",
    "........KKBBBBBAAAAAAACSSCCAAAK..",
    "..........KKBBBBBAAAAAAAASSCAABK.",
    "............KKBBBBBAAAAAAAASAABK.",
    "..............KKBBBBBBBAAAAAAAAK.",
    "................KKBBBBBBBBBBAAABK",
    "..................KKKKKKKBBBBBBBK",
    ".........................KKKKKKK."
  ] };

  const wing4 = { x: -1, y: 1, rows: [
    ".....KKKKKKK....................",
    "....KBBBBBBBKK..................",
    "...KAAAAAAAABBKK................",
    "..KBAACCCAAAAABBKK..............",
    ".KBAACCCCCCCCAAAABKK............",
    "KBBACWWWCCCCCCCAAAABK...........",
    "KBAAAWWWWWWCCCCCCAAABK..........",
    "KBBAACCWWWWWWWCCCCCAABK.........",
    ".KBAAACCCCWWWWWWCCCCAABK........",
    ".KBBAACCSCCCCWWWCCCCAAABK.......",
    ".KBBAAACCSSCCCCCCCCCCAABK.......",
    "..KBBAACCCCSCCCACCCCCAAABK......",
    "..KBBAAACCCCSCCCAACCCCAAABK.....",
    "...KBBAAAACCCSSCCCAACCCAAABK....",
    "....KBAAAAACCCCSCCCCAACAAAABK...",
    ".....KBAAAAAACCCSCCCCCAAAAABK...",
    ".....KBBBAAAAACCCSSCCCCCAAAABK..",
    "......KBBBBAAAAACCCSCCCCCAAABK..",
    ".......KBBBBAAAAAACCSSCCCCAABK..",
    "........KKBBBBAAAAAAACSCCCAAAK..",
    "..........KBBBBAAAAAAAASACCAABK.",
    "...........KKBBBBAAAAAAASSAAABK.",
    ".............KKBBBBAAAAAAASAABK.",
    "...............KBBBBBBAAAAAAAAK.",
    "................KKBBBBBBBBBAAABK",
    "..................KKKKKKBBBBBBBK",
    "........................KKKKKKK."
  ] };

  const abdomen = { x: 1, y: 23, rows: [
    "..................KKKKK......",
    "................KKDDDDDKKKKK.",
    "..............KKDDDDDDDDDDDDK",
    "...........KKKDDDDDDBBDDDDDDK",
    ".........KKDDDDDDBKBBBBBDDDK.",
    ".......KKDDDDBBBBBBKBBBBBBDK.",
    "......KDDDDBBKKBBBBKBBBBBDDK.",
    ".....KDUUUUUBKKKBBBBKBBBDDDK.",
    "...KKUUUULLLUUKKBBBBBKBDDDK..",
    "..KNUUULLLLLUUKKKBBBBKDDDDK..",
    ".KNUULLLLLUUUUUKKKBBDDKDDK...",
    ".KUUULLLUUUUUUUUKKKDDDDKK....",
    "KNUUUUUUUUUUUUUUUKKDDDK......",
    "KNUUUUUUUUUUUUUUUKKKKK.......",
    "KNNUUUUUUUUUUUUUNNKKK........",
    ".KNNUUUUUUUUUUUNNKKK.........",
    ".KNNNUUUUUUUUUNNNK...........",
    ".KDNNNNUUUUUNNNNK............",
    "..KKDNNNNNNNNNKK.............",
    "....KKKNNNNNKK...............",
    ".......KKKKK................."
  ] };

  const cover = { x: 2, y: 20, rows: [
    "...............KKKKKKK.......",
    "...........KKKKKKKKKKKKKKKKK.",
    "........KKKKKKKKKDDDDDKKKKKKK",
    "......KKKKKDBBSSSBBBBBBKKKKKK",
    ".....KKKKDBBCCSSSBBBBBDDKKKK.",
    "....KKKDBBCCSSSBBBBBBDDDKKKK.",
    "..KKKDBBSSSSSBBBBBBBDDDDDKKK.",
    ".KKDBBBBSSSBBBBBBBDDDDDKKKK..",
    "KKDDDDBBBBBBBBBDDDDDDKKKKKK..",
    ".KKDDDDDBBBDDDDDDDDKKKKKKK...",
    "..KKKDDDDDDDDDDKKKKKKKKK.....",
    "...KKKKDDDKKKKKKKKKKK........",
    "....KKKKKKKKKKKKKK...........",
    ".....KKKKKK.................."
  ] };

  const head = { x: 20, y: 7, rows: [
    ".................K.............",
    "................KKK............",
    "...............KKK.............",
    "..............KKK..............",
    ".............KKK..........KK...",
    ".............KKK.........KKKKK.",
    "..............KKK.......KKKKKKK",
    "..............KKK......KKK..KK.",
    "..............KKKKKKK..KKK.....",
    "..............KKKDDDDKKKK......",
    ".......KKKKKKKDDKBBBBDKKK......",
    ".....KKEEEEEKBBBBCCBBKBBKK.....",
    "....KRRRRRRKBBBCCCCBBBBBBKK....",
    "...KRPPPDDKBBBCCCCBBKKKKBBKK...",
    "..KRPPDDDDKBBBCCBBBKKKWWKBKK...",
    ".KRPPDDDDDDBBBBBBBBKKKWWKBDK...",
    ".KRRPDDDDKDDBBBBBBBKKKKKKDDKK..",
    "KRRRRDDDDKDDDBBBBBBKKKKKKDDKK..",
    "KMRRRRDDDKKDDDDDBBBKTTTTKDKKK..",
    "KMRRRRRRDDKDDDDDDDDDKKKKDDKK...",
    ".KMRRRRRRRKKDDDDDDDDDDDDDKKK...",
    ".KMMRRRRRRKKKDDDDDDDDDDDKKKK...",
    "..KMMRRRRRRKKKDDDDDDDDDKKKK....",
    "...KMMMEEEEEKKKKDDDDDKKKKK.....",
    "....KMMMMMMMMMKKKKKKKKKKK......",
    ".....KKMMMMMKKKKKKKKKKK........",
    ".......KKKKK....KKKKK.........."
  ] };

  const lamp = { x: 3, y: 31, rows: [
    ".....FFFYY.....",
    "...FFFWWFFYY...",
    "..FFWWWWFFFYY..",
    ".FFWWWWFFFFFYY.",
    "YFFWWFFFFFFFYYY",
    "YFFFFFFFFFFFYYY",
    "YYFFFFFFFFFYYYY",
    ".YYFFFFFFFYYYY.",
    "..YYYFFFYYYYY..",
    "...YYYYYYYYY...",
    ".....YYYYY....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const bob = Math.round(Math.sin(t * Math.PI / 30) * 2);
    const flap = .69 + .29 * Math.cos(t * Math.PI / 3);
    const glow = pulse(t, 3, 13, 20, 34) + .7 * pulse(t, 36, 43, 45, 55);
    paint(legs, 0, bob);
    paint(shellBack, 0, bob);
    paint(abdomen, 0, bob);
    if (glow > .1) stretch(lamp, 10, 36, glow, glow, 0, bob);
    paint([wing0, wing1, wing2, wing3, wing4][Math.round((flap - .4) / .14)]);
    paint(cover, 0, bob);
    paint(head, 0, bob);
    return canvas;
  };
})();
return firefly_16bit;
},
function(){
const spider_16bit = (() => {
  // クモ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", P: "#ff956e", j: "#492338",
    H: "#713729", J: "#9f5735", O: "#da8252", T: "#f29c4f",
    I: "#fdd590"
  };

  const body = { x: -1, y: 3, rows: [
    "............KKKKKKKKK............",
    ".........KKKKKKKKKKKKKKK.........",
    ".......KKKKKKHHHHHHHKKKKK........",
    "......KKKKJJJJJJJJJJJHHKKKK......",
    ".....KKKJJJJJJJHHHJJJJJHKKKK.....",
    "....KKKJJOOHHHHHHHHHHJJJHHKKK....",
    "...KKKJJOHHHHHHHHHHHHHHJJHHKKK...",
    "...KKJJOHHHHIIHHHHHHHHHHJJHjKK...",
    "..KKKJOHHHHIIITOOOOHHHHHHHHHKKK..",
    "..KKJJOHHIIIITTOOOOJJJJJHHHHHKK..",
    ".KKKJOHHIIIITTTOOOOOJJJJJJHHHKKK.",
    ".KKHJHHOIITOOTTOOOOJJJJJJJJHHHKK.",
    ".KKJHJOOOOOOOOOOOOOJJJJJJJJJHHKK.",
    "KKKJJJJOOOOOOOOOOOJJJJJJJJJJHHKKK",
    "KKjJJJJJOOOOOOOOOOJJJJJJJJJJHHjKK",
    "KKjHJJJJJOOOOOOOOOOJJJJJJJJHHHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJHHHjKK",
    "KKjHHJJJJTTTJJJJJJJJJJJJJJHHHHjKK",
    "KKKHHJJJJTTTJJJJJJJJJJJJJJHHHHKKK",
    ".KKjHHJJJJJJJJJJJJJJJJJJJHHHHjKK.",
    ".KKjHHHJJJJJJJJTTTJJJJJJHHHHHjKK.",
    ".KKKjHHHJJJJJJJTTTJJJJJHHHHHjKKK.",
    "..KKjjHHHHJJJJJJJJJJJHHHHHHjjKK..",
    "..KKKjHHHHHHHHHHHHHHHHHHHHHjKKK..",
    "...KKjjHHHHHHHHHHHHHHHHHHHjjKK...",
    "...KKKjjjHHHHHHHHHHHHHHHjjjKKK...",
    "....KKKjjjHHHHHHHHHHHHHjjjKKK....",
    ".....KKKKjjjjHHHHHHHjjjjKKKK.....",
    "......KKKKKjjjjjjjjjjjKKKKK......",
    "........KKKKKKjjjjjKKKKKK........",
    "..........KKKKKKKKKKKKK..........",
    ".............KKKKKKK............."
  ] };

  const face = { x: 17, y: 11, rows: [
    "............KKKKK............",
    "........KKKKJJJJJKKKK........",
    ".......KjJJJJOOOOJJJjK.......",
    ".....KKJJOOOOOOOOOOJJJKK.....",
    "....KjJJOOOOOOOOOOOOOJJjK....",
    "...KjJJOOOOKKKOOOOOOOKKKjK...",
    "..KjJJJOOKKKKKKKOOOOKKKKKjK..",
    "..KHJJOOKKKKKWWKKJJKKKWWWKK..",
    ".KjJJOOOKKKKWWWWKJJKKKWWWKjK.",
    ".KHJJKJJKKKKWWWWKJKKKKWWWKKK.",
    "KjHJKWKKKKKKKWWKKKKKKKKKKKKjK",
    "KjHKKKKKKKKKKKKKKKKKKKKKKKKjK",
    "KjHHKKKKKKKKKKKKKKJKKKKKKKHjK",
    "KjHHHKJJKKKKKKKKKJJKKOOOKKHjK",
    "KjjHHHJJKKOOOOOKKJJJKKKKKHjjK",
    ".KjHHHHJKKOOOOOKKJJJJKKPPPjK.",
    ".KjjHHHPPPPKKKKKJJJJHHHPPPjK.",
    "..KjjHHPPPPKKKJKJHHKHHHHjjK..",
    "..KjjjHHHHHHHHHHKKKHHHHjjjK..",
    "...KjjjHHHHHHHHHHHHHHHjjjK...",
    "....KjjjjHHHHHHHHHHHjjjjK....",
    ".....KKjjjjjHHHHHjjjjjKK.....",
    ".......KjjjjjjjjjjjjjK.......",
    "........KKKKjjjjjKKKK........",
    "............KKKKK............"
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
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const lift = Math.round(2 * Math.sin(a));
    for (const back of [true, false]) {
      const limbs = back
        ? [[22,20,23,7,27,1],[27,20,33,8,39,3],[33,20,41,11,48,10],[37,22,45,20,50,28]]
        : [[13,21,6,22,0,31],[17,24,11,26,7,36],[21,25,18,30,17,39],[26,27,27,33,32,39]];
      for (let i = 0; i < limbs.length; i++) {
        const [x,y,bx,by,u,v] = limbs[i];
        const pick = i === 3 ? Math.max(0, Math.sin(a * 2) * (back ? 1 : -1)) : 0;
        const dy = -Math.round((back ? 2 : 5) * pick);
        const dx = Math.round((back ? 0 : 1) * pick * 8);
        for (const [w,c] of [[5,"K"], [3,"H"], [1,"O"]]) {
          const bendY = by + Math.round(dy * .45);
          stroke(x, y, bx, bendY, w, c);
          stroke(bx, bendY, u + dx, v + dy, w, c);
        }
      }
      if (back) paint(body, 0, lift);
    }
    paint(face);
    return canvas;
  };
})();
return spider_16bit;
},
function(){
const fly_16bit = (() => {
  // ハエ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7c1239",
    E: "#be1440", R: "#e83849", P: "#ff7369", Q: "#172b3c",
    Z: "#215968", X: "#419396"
  };

  const hindLegs = { x: 0, y: 21, rows: [
    "...........DD......KK..........",
    "..........DDD......KK..........",
    "..........DD......KKK...DD.....",
    ".........DDB......KK....DD.KK..",
    "........DDB......KKK....DD.KK..",
    "........DDB......BK.....DDKKK..",
    ".......DDB.......BK.....BDKK...",
    ".......DB.......BKK.....BDBK...",
    "......DBD.......BK......BKBK...",
    ".....DDB.......KBK.......BB....",
    ".....DB........KB........BK....",
    "...DDDD.......KBK.......KBK....",
    "DDDDDD........KB........KBD....",
    "DDDD.........KKK........KBDDD..",
    "...........KKKK........KBKDDDDD",
    "..........KKKK.........KB...DDD",
    ".........KKK...........KKK.....",
    ".........KK.............KKK....",
    ".........................KKK...",
    "..........................KK..."
  ] };

  const flyBody = { x: -1, y: 6, rows: [
    "........................................KKKK........",
    ".......................................KKKKKKKKKK...",
    ".......................KKKKKKK.....KKKKKKKKKKKKKKK..",
    ".....................KKKKKKKKKKK.KKKKKKKKKKEEEKKKK..",
    "...............KKKKKKKKKDDDDDKKKKKKKDDDKKKRRKKEKKK..",
    ".......KKKKKKKKKKKKKKKDDDDBBDDDKKKDDDDKKKRPPPRREKKK.",
    "......KKKKKKKKKKDDDDDDDDBBSSBBDDDDDDBBKKRPPPPPREEKK.",
    ".....KKKDDDDDDDDDDDDDDBBSSSSBBBDDDBBBBBRRPPPPPRREKKK",
    "....KKKDDDDDDDDDDDKDBBSSSSSBBBDDDBBBBBBRRPPPPPRREMKK",
    "...KKKDDDDDDQQQQQDDDBSSSSBBBBBDDBBBBBBBRRRPPPRRREMKK",
    "...KKDDDQZDDZZZDDKDDBSSBBBBBBDDDBBBBBBBRRRRRRRRREMKK",
    "..KKKDQQZZDDXZZDDDDBBBBBBBBDBDDDBBBBBBBRRRRRRRRREMKK",
    ".KKKDQQZZDDDXXXDKDDBBBBBBBDDDDDBBBBBBBBMRRRRRRREEMKK",
    "KKKDQQQZXDDXXXXDKDDDBBBBBDDDDDDBBBBBBBBBRRRRRRREMBKK",
    "KKDQQQZXXDDXXZZDKDDDDBBBDDDDDDDBBBBBBBBBMRRRRREMMBKK",
    "KKDQQZXXXDDZZZZDKDDDDDBDDDDDDDDDBBBBBBBBBMMEEEMKKKKK",
    "KKKQZZZZZDDZZZDDKKDDDDDBDDDDDDDDBBBBBBBBBBMMMMMKKKKK",
    ".KKDQQZZDDDZZZDDZKDDDDBDDDDDDDDDBBBBBBBBBBBMMMBKKKKK",
    ".KKDDQQQDDZZZZDDZKKDDDBDDDDDDDDDDBBBBBBBBBBBBBBKKKKK",
    ".KKKDDQQDDQQQZDDZQKDDBDDDDDDDDDDDDBBBBBBBBBBBBBKKKKK",
    "..KKDDDDDDQQQQDDQQKKDDDDDDDDDDDDDDDDBBBBBBBBBDDKKKK.",
    "..KKKKDDDDDDQQDDQDDKKKDDDDDDDDDDDDDDDDBBBBBDDDKKK...",
    "...KKKKKKDDDDDDDKKKDKKKKDDDDDKKKDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKKKK.....",
    "........KKKKKKKKK.KKKKKKKKKKKKKKKKKKDDDDDKKKKK......",
    ".....................KKKKKKKKKKK.KKKKKKKKKKK........",
    ".......................KKKKKKK.....KKKKKKK.........."
  ] };

  const eye = { x: 24, y: 8, rows: [
    "........KKKKK........",
    "......KKEEEEEKK......",
    "....KKRRRRRRREEK.....",
    "...KRRRRRPPRRRREK....",
    "..KRRPPPPPPPPRRREK...",
    "..KRPPPPWWPPPPRREEK..",
    ".KRRPPWWWWPPPRRRREMK.",
    ".KRRPWWWWPPPPRRRREEK.",
    ".KRRPWWPPPPPPRRRREEK.",
    "KMRPPPPPPPPPPRRRREEMK",
    "KMRPPPPPPPPPRRRRREEMK",
    "KMRRPPPPRRRRRRRRREEMK",
    "KMRRRRPPRRRRRRRRREEMK",
    "KMERRRRRRRRRRRRPPEEMK",
    ".KMRRRRRRRRRRRPPPEMK.",
    ".KMERRRRRRRRRRPPEEMK.",
    ".KMMEERRRRRRRPPPEMMK.",
    "..KMMEEEEEEEEPPEMMK..",
    "...KMMEEEEEEEEEMMK...",
    "....KMMMEEEEEMMMK....",
    ".....KMMMMMMMMMK.....",
    "......KKKMMMKKK......",
    ".........KKK........."
  ] };

  const farWing = { x: 7, y: -6, rows: [
    ".....KKK............",
    "....KBBBKKKK........",
    "..KKBBBBBBBBK.......",
    ".KBBAAAAAAABBK......",
    "KBBBACCAAAAABK......",
    "KBBBACCCCAAABBK.....",
    ".KBAAACCCCCAABK.....",
    ".KBAAAAACCCCABBK....",
    ".KBBAAAAAACCAABK....",
    ".KBBAAAAAAAAAABBK...",
    "..KBBAAAAAAAAAABK...",
    "..KBBBAAAAAAAAABBK..",
    "...KBBAAAAAAAAABBK..",
    "....KBBAAAAAAAABBK..",
    ".....KBBAAAAAAAABK..",
    "......KBBBAAAAAABBK.",
    ".......KBBBAAAAABBK.",
    ".......KBBBBBAAABBK.",
    "........KBBBBBAAABK.",
    ".........KBBBBBBABBK",
    "..........KBBBBBBBBK",
    "...........KBBBBBBBK",
    "............KBBBKKK.",
    ".............KKK...."
  ] };

  const wing = { x: -1, y: -1, rows: [
    ".....KKKK...................",
    "....KSSSSKKKK...............",
    "..KKSACCSSSSSKK.............",
    ".KSSACCCCCAASSSK............",
    "KSSSACCCWWCCAASSK...........",
    "KSSACCWWWWWCCCAASKK.........",
    "KSACCWWWWWWWWWCAAASK........",
    "KSACCWWCCCWWWWCCAAASK.......",
    "KSSACCCCCCCCCCCCCAAASK......",
    "KSSACSSCCCCCCCCCACCASK......",
    ".KSAACCSSCCCCCCCACCCASK.....",
    "..KSACCCCSSCCCCACCCCCSSK....",
    "...KAAACCCCSACACCCCCCCSK....",
    "...KSAAAAAACASSSCCCCCCASK...",
    "....KSSAAAAAAACCSSCCCCCSK...",
    ".....KSSAAAAAAAAACSSCCCASK..",
    "......KKSSAAAAAAAAAASSCASSK.",
    "........KKSSAAAAAAAAAASSASK.",
    "..........KKSSSSSSSSSSSSSSSK",
    "............KKSSSSSSSKKKKKK.",
    "..............KKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 15, 1, 1);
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
    const beat = t < 12 || t > 23 ? .76 + .22 * Math.cos(t * Math.PI / 2) : .9;
    paint(hindLegs);
    const rub = Math.round(2 * Math.sin(t * Math.PI / 6));
    for (const side of [-1,1]) {
      const y = 36 + rub * side;
      stroke(34 + 4 * side, 24, 37 + 2 * side, 34 + side * 3, 3, "K");
      stroke(37 + 2 * side, 34 + side * 3, 49, y, 3, "K");
      stroke(37 + 2 * side, 34 + side * 3, 49, y, 1, "B");
    }
    stretch(farWing, 25, 16, 1, beat);
    paint(flyBody);
    stretch(wing, 24, 16, 1, beat, 0, 1);
    paint(eye);
    return canvas;
  };
})();
return fly_16bit;
},
function(){
const mosquito_16bit = (() => {
  // 蚊　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#292237", B: "#514965", S: "#9089a6",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#733828"
  };

  const body = { x: 0, y: 6, rows: [
    "..................................K..................",
    "....KK...........................KDK.................",
    ".KKKDDKK........................KDK..................",
    "KDDDDBBBKK......................KDK........KKKK......",
    ".KBBSSSSKKKK...................KDK........KDDDDK.....",
    ".KDBBSSSKKBBKK..........KKKKK..KDK.......KDKKKK......",
    "..KDBBBKKKASBBKK.....KKKBBBBBKKKKDK.....KDK..........",
    "..KDBBBKKSASSSKKKK..KDBBBBBBBBBDKDKKKKK.KDK..........",
    "...KDBKKKASSSSKKABKKDBBBBBBBBBBBDKDDSSSKDK...........",
    "...KDDKKBABSSKKKASBDBBBBBBBBSSBBBDDSSSSDSK...........",
    "....KDKKABBBSKKASSDBBBBBBBBBSSSSDSSSKKKKSSK..........",
    ".....KKDDDBBKKKASSDBBBBBBBBBBSSDDSSKKKWWKSK..........",
    ".......KKDDDKKABBDDBBBBBBBBBBBBDSSSKKKWWKSSK.........",
    ".........KKDKKDDBDDDBBBBBBBBBBDDSSSKKKKKKSSK.........",
    "...........KKDDDDDDDDBBBBBBBBBDDSSSKKKKKKSSK.........",
    ".............KKDDDDDDDBBBBBBBBDDDSSKHHHHKSDK.........",
    "...............KKDDDDDDDBBBBBDDDDSSSKKKKSKSSKK.......",
    ".................KKDDDDDDDDDDDDDDDSSSSSSSDKKSSKK.....",
    "...................KDDDDDDDDDDDDDDDDSSSDDK.KKKSSK....",
    "....................KDDDDDDDDDDDKDDDDDDDK....KKKSKK..",
    ".....................KKKDDDDDKKK.KKDDDKK.......KKKKK.",
    "........................KKKKK......KKK...........KKKK",
    "...................................................K."
  ] };

  const far = { x: 18, y: -7, rows: [
    ".....K.......",
    "...KKBK......",
    ".KKBBABK.....",
    "KBBAAAABK....",
    "KBAACCAABK...",
    "KBAACCCABBK..",
    "KBAAACCCABK..",
    "KBAAAACCABK..",
    "KBAAAACCCBBK.",
    "KBAAAAACCABK.",
    ".KBAAAAAAABK.",
    ".KBAAAAAAABK.",
    "..KBAAAAAABBK",
    "..KBAAAAAABBK",
    "...KBAAAAAABK",
    "...KBBAAAAABK",
    "....KBAAAAABK",
    "....KBBAAAABK",
    ".....KBAAAABK",
    ".....KBBAABK.",
    "......KBAABK.",
    "......KBBABK.",
    ".......KBBBK.",
    ".......KBBK..",
    "........KK..."
  ] };

  const wing0 = { x: 1, y: 3, rows: [
    ".....KKKK..................",
    "..KKKBBBBKK................",
    ".KBBBBAABBBKK..............",
    ".KBACWWWAABBBKK............",
    "KBBACWWWWWCCBBBKK..........",
    "KBAACCCWWWWWCCBBBKK........",
    ".KBAAACCCWSWCCCCBBBKK......",
    "..KBBAAACCCSSCCCCABBBK.....",
    "...KKBBAAAACCSSCCCAABBK....",
    ".....KKBBAAAAACSSCCAABBK...",
    ".......KKKBBAAAACSSCAABK...",
    "..........KKKBBBAAASSAABK..",
    ".............KKKBBBAASSABK.",
    "................KKKKBBBAAK.",
    "....................KKKKBBK",
    "........................KK."
  ] };

  const wing1 = { x: 2, y: 0, rows: [
    ".....KKKK.................",
    "..KKKBBBBKK...............",
    ".KBACCAABBBKK.............",
    ".KBACWWCCABBBKK...........",
    "KBBACWWWWCCABBBK..........",
    "KBAACCWWWWWCAABBK.........",
    ".KAAACCCWWWWCCABBK........",
    "..KAAACCCSWWCCCAABK.......",
    "..KBBAAACCSSCCCCAABK......",
    "...KBBBAAACCSCCCCAABK.....",
    "....KBBBBAAACSSCCCAABK....",
    ".....KKBBBBBAACSCCCABBK...",
    ".......KKBBBBBAASSCCABK...",
    ".........KKBBBBBAASCCABK..",
    "...........KKBBBBBASSAAK..",
    ".............KKBBBBBASABK.",
    "...............KKKKBBBAAK.",
    "...................KKKKBBK",
    ".......................KK."
  ] };

  const wing2 = { x: 3, y: -4, rows: [
    ".....KKK.................",
    "..KKKBBBKK...............",
    ".KBBBBAABBKK.............",
    ".KBACCAAAABBKK...........",
    ".KBACWWCCAABBBK..........",
    "KBBACWWWWCCAABBK.........",
    "KBAACCWWWWWCAABBK........",
    ".KAAACCCWWWWCAABBK.......",
    ".KBAAACCCCWWCCAABBK......",
    "..KBAAACCSCCCCCAABK......",
    "..KBBAAACCSCCCCCAABK.....",
    "...KBBBAACCSSCCCAAABK....",
    "....KBBBAAACCSCCCAABBK...",
    ".....KBBBAAAACSCCCAABK...",
    "......KKBBAAAAASCCCABBK..",
    "........KBBBAAAASCCAABK..",
    ".........KBBBBAAASSCABK..",
    "..........KKBBBBAAASAABK.",
    "............KKBBBBAASABK.",
    "..............KKKBBBAAAK.",
    ".................KKBBBABK",
    "...................KKKBBK",
    "......................KK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const lift = Math.round(2 * Math.sin(a));
    const phase = Math.round(2 + 2 * Math.sin(t * Math.PI / 2));
    const pose = [0,1,2,1][t % 4];
    for (const [i, joints] of [
      [0,[22,20,10,24,2,34]], [1,[25,21,19,29,17,40]], [2,[32,22,39,26,44,37]],
      [3,[22,21,12,28,11,38]], [4,[26,23,24,32,26,42]], [5,[31,22,35,32,38,40]]
    ]) {
      const [x,y,k,h,u,v] = joints;
      const sway = Math.round(1.6 * Math.sin(a - i * .42));
      stroke(x, y + lift, k, h + lift, 2, "K");
      stroke(k, h + lift, u + sway, v + lift, 2, "K");
      span(k - 1, h + lift, 2, "A");
      stroke(u + sway, v + lift, u + sway + 2, v + lift, 2, "D");
    }
    stretch(far, 26, 15, 1, 1 - phase * .085, 0, lift);
    paint(body, 0, lift);
    paint([wing0, wing1, wing2][pose], 0, lift);
    return canvas;
  };
})();
return mosquito_16bit;
}
]);
