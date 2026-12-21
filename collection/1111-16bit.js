window.pixelBatch("1111-16bit",[
function(){
const seagull_16bit = (() => {
  // カモメ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#7c8da8",
    A: "#abbed9", C: "#dfe9f8", W: "#fffefa", J: "#a95c31",
    G: "#ffbf2f", Y: "#fff28a", p: "#ffbfa5"
  };

  const gull = { x: -2, y: 11, rows: [
    "......................................KKKKKKK..............",
    "....................................KKKKKKKKKKKK...........",
    "..................................KKKKKCCWWWKKKKK..........",
    ".................................KKKKCWWWWWWWWWKKK.........",
    "................................KKKCCWWWWWWWWWWWKKK........",
    "................................KKCCWWWWWWWWWWWWWKKK.......",
    "...............................KKKCWWWWWWKKKWWWWWWKK.......",
    "..KKKKKKK......................KKCCWWWWWKKWWKWWWWWKK.......",
    ".KKKKKKKKKKKKK............KKKKKKKCCWWWWWKKWWKWWWWWKKKK.....",
    ".KKBBBBBKKKKKKKK....KKKKKKKKKKKKCCWWWWWWKKKKKWWWWWWKKKK....",
    ".KKKAAAABBBBBKKKKKKKKKKKKKKSSSSSCCWWWWWWKBBBKWWWWWJJJKKKK..",
    "..KKBAAAWWAAABBKKKKKKSSSSSSSSCCWCCWWWWWWWKKKWWWGYYYYYJKKKK.",
    "..KKKBAAAWWWAAABBKKSSSCCCCCCWWWWCCCWWWpppWWWWWWGGGGGGGGJKKK",
    "...KKBBAAAWWWWAABSSSCCCCWWWWWWWWCCCWWpppppWWWWWGGGGGGGGGJKK",
    "..KKKKBBAAAWWWWWSSCCCCWWWWWWWWWWWCCWWWpppWWWWWWWJJJJJJJJJKK",
    ".KKKKBBBAAWWWWSSCCCCWWWWWWWWWWWWWCCCWWWWWWWWWWWWJJJJKKKJJKK",
    "KKKBBBAWWWWWSSCCCCWWWWWWWWWWWWWWWWCCCWWWWWWWWWWWCKKKKKKKKKK",
    "KKBBAAAAAAASCCCCWWWWWWWWWWWWWWWWWWCCCCWWWWWWWWWCCKKKK.KKKK.",
    "KKKKBBBBAAAASCCCCCWWWWWWWWWWWWWWWWWCCCCCCWWWCCCCKKK........",
    ".KKKKKBBBBBBBSSCCCCCCWWWWWWWWWWWWWWWWCCCCCCCCCKKKK.........",
    "...KKKKKBBBBBBBSSCCCCCCWWWWWWWWWWWWWWWWCCCCCKKKKK..........",
    ".....KKKKKKKKKKBSSSSCCCCCCWWWWWWWWWWWWWCCSSKKKK............",
    ".......KKKKKKKKKKKSSSSCCCCCCCCCCWWWWWCCCSSKKK..............",
    "..............KKKKKKSSSSCCCCCCCCCCCCCCSSKKKK...............",
    ".................KKKKKSSSSSSSSSSSSSSSKKKKKK................",
    "...................KKKKKKKKKSSSSSSKKKKKKK..................",
    ".....................KKKKKKKKKKKKKKKKK.....................",
    "...........................KKKKKKKK........................"
  ] };

  const farWing = { x: 23, y: -1, rows: [
    "................K..",
    "...............KDK.",
    "..............KDDK.",
    ".............KDDDK.",
    "...........KKDDDDK.",
    "..........KDDDDDDK.",
    ".........KDDDDDDDK.",
    "........KDDBDDDDDK.",
    ".......KDDBBBBDDK..",
    "......KDDBBBBBDDKK.",
    "......KDDBSBBDDKKDK",
    ".....KDDBSSBBDDDDDK",
    ".....KDBSSSBDDDDDK.",
    "....KDBBSSBBDDDDDK.",
    "...KDDBSSSBDDDDDK..",
    "...KDBSSSSBBBBDDK..",
    "..KDBSSSSSBSBDDDDK.",
    "..KDBSSSSSSSBDDDK..",
    "..KDBSSSSSSBDDDDK..",
    ".KDBSSSSSSSDDDDK...",
    ".KDBSSSSSSSDDDK....",
    ".KDBSSSSSSDDDDK....",
    ".KDBSSSSSSDDDK.....",
    "KDBSSSSSSDDDK......",
    "KDBSSSSSSDDK.......",
    "KDDDDDDDDDDK.......",
    ".KKKKDDDDDK........",
    ".....KKKKK........."
  ] };

  const up = { x: 3, y: -1, rows: [
    ".K...........................",
    "KDKK.........................",
    "KDDDKK.......................",
    ".KDDDDKK.....................",
    ".KDDDDDDKK...................",
    ".KDDDBDDDDKK.................",
    "..KDDDBBDDDDKK...............",
    "..KDDDBBBSDDDDKK.............",
    "..KDDDDBBSSCDDDDK............",
    ".KKKDDDBBBSCCCDDDK...........",
    "KDDDDDDDBBSSCCWSDDK..........",
    ".KDDDBBDBBBSCCCWWSDK.........",
    ".KDDDDBBBBBSSCCCWWCDK........",
    "..KDDDDBBBBBSCCCCWWWDK.......",
    "...KDDDBBBBBSSCCCCWWWDK......",
    "...KDDDDBSSBBSCCCCWWWWDK.....",
    "..KKDDBBBBSSSSSCCCCWWWWDK....",
    ".KDDDDDBBBBSSSSACCCCWWWSDK...",
    "..KDDDDDDBBBSSSSAACCCWWWSK...",
    "...KKDDDDDBBAAAAAAACCCCWWSK..",
    ".....KKDDBBBBAAAAAAACCCCCCK..",
    ".....KDDDDSSSSAAAAAACCCCCCSK.",
    ".....KDDDDDSSSSAAAAAACCCCCCK.",
    "....KDDDDDDDSSSSAAAAAACCCCCSK",
    ".....KKKDDDDDSSSSAAAAACCCCCSK",
    "........KKKSSSSAAAAAAAACCASDK",
    "...........KSSSSAAAAA......K.",
    "...........KDDSSSSAAA......K.",
    "............KDDSSSSSA........",
    ".............KKDDSSSS........",
    "...............KKKKDD........",
    "...................KK........"
  ] };

  const flat = { x: 2, y: 20, rows: [
    "..........KKKKKKKKKKKKK.......",
    ".......KKKDDDDDDDDDDDDDKK.....",
    "...KKKKDDSSSCCCCCCCCCCCCDKK...",
    ".KKDDDDDDDSSSSCCCCCCCCCCCCDKK.",
    "KDDDDDDDDDDDSSSSCCCCCCCCCCCCDK",
    ".KDDDDDDDDDDDSSSSSSCCCCCCCCSSK",
    "..KKDDDDDDDSSSSSCCCCCCCCCCCSDK",
    "...KDDDDDSSSSSSSSSSSSCCCCCSDK.",
    "..KDDDDDDDDDDDDDDDSSSSSSSSDDK.",
    "...KKKKKKKKKDDDDDSSSSSSSSDDK..",
    "...........KDDDDSSSSSDDDDKK...",
    "..........KDDDDDDDDDDDDKK.....",
    "...........KKKKKKKKKKKK......."
  ] };

  const down = { x: 6, y: 24, rows: [
    ".......................K...",
    "............KK.........CK..",
    "..........KKDDSSAAACCCCCDK.",
    ".........KDDSSSAAAACCCCCSDK",
    "........KDDSSAAAAACCCCCCSDK",
    ".......KDDBSAAAAAACCCCCASDK",
    ".......KDDSAAAAAACCCCCCASDK",
    "......KDDSAAAAAAACCCCCCABK.",
    ".....KDDBSSSSSAACCCACCCADK.",
    "....KDDDSSSSSSAAAAAACCASDK.",
    "...KDDDSSSSSSAAAAAAACCSSK..",
    "...KDDDSSSSSSAAASAAACASDK..",
    "..KDDDSSSBSSSASSSAAAASDK...",
    ".KDDDBBBBBSSSSSSAAAASBK....",
    "..KKDBBBBSSSSSSSAAASBK.....",
    "..KDBBDDDSSSBBSSSSSBDK.....",
    "..KDDDDDSSBBBSSSSBBDK......",
    ".KDDDDDBBBBBBSSSBDDK.......",
    ".KDDDDDBBBDBBSBBDDK........",
    "KDDDKDBBDDDBBBBDDK.........",
    ".KKKKDDDDDDBBBDDK..........",
    "....KDDDDDBBDDDK...........",
    "...KDDDDDDBDDKK............",
    "...KDDDKDDDDK..............",
    "...KDKKKDDDK...............",
    "....K..KDDK................",
    ".......KDK.................",
    "........K.................."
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
    const phase = t * Math.PI / 18;
    const spread = Math.cos(phase);
    const dy = Math.round(1.7 * Math.sin(phase + .5));
    if (spread >= 0) stretch(farWing, 28, 24, 1, Math.max(.22, spread), 0, dy);
    else stretch(down, 26, 26, .76, -spread * .9, 13, dy);
    paint(gull, 0, dy);
    if (Math.abs(spread) < .28) paint(flat, 0, dy);
    else stretch(spread > 0 ? up : down, 26, 26, 1, Math.abs(spread), 0, dy);
    return canvas;
  };
})();
return seagull_16bit;
},
function(){
const heron_16bit = (() => {
  // サギ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#322838", B: "#675a70", S: "#9993ae",
    A: "#abbcd6", C: "#deebf8", W: "#fffefa", O: "#d58a4e",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const legs = { x: 6, y: 29, rows: [
    "........KK...................",
    ".......KDDK....KK............",
    ".......KDDK...KDDK...........",
    "......KDDDK...KDDK...........",
    "......KDDK....KDDK...........",
    "......KDDK....KDDDK..........",
    ".....KDDDK.....KDDK..........",
    ".....KDDK......KDDK..........",
    ".....KDDK......KDDK..........",
    "....KDDDK......KDDK..........",
    "....KDDK.......KDDDK.........",
    "....KDDK........KDDK.........",
    "....KDDK........KDDK.........",
    "....KDDDK.......KDDK.........",
    ".....KDDK.......KDDK.........",
    ".....KDDK.......KDDK.........",
    ".....KDDK.......KDDK.........",
    ".....KDDK.......KDDK.........",
    ".....KDDK.......KDDK.........",
    ".....KDDDK......KDDK.........",
    "......KDDK......KDDK.........",
    ".....KKDDK......KDDK.........",
    "....KGGGGGKKKKK.KDDKKKK......",
    ".KKKOOODDKGGGGGKOOGGGGGKKKKK.",
    "KOOOKKKKK.KKKKOOKGGKKKKGGGGGK",
    ".KKK.......KOOKK.KKGGK.KKKKK.",
    "............KK.....KK........"
  ] };

  const plume = { x: -2, y: 17, rows: [
    ".................KKKKKKKKKKK.........",
    "...............KKKKKKKKKKKKKKKK......",
    "............KKKKKKCCWWWWSSSKKKKK.....",
    "...........KKKKKWWWWWWWWWWASBBKKKK...",
    ".........KKKKAWWWWWWWWWWWWWAACBKKKK..",
    "........KKKKAWWWWWWWWWWWWWWCACCBBKKK.",
    ".......KKKACWWWWWWWWWWWWWWCAACCSBBKKK",
    "......KKKAWWWWWWWWWWCWWWWWCACCCCSBBKK",
    ".....KKKAWWWCCCWWCCCWWWWCCAACCCCSSBKK",
    "....KKKACCCCCCCCCCCCWWCCCAAACCCCCSBKK",
    "...KKKACCCCCACCCCCCCCCCAAAACCCCCSSBKK",
    "...KKACCCCAAACCCAACCCAAAACCCCCCCSBKKK",
    "..KKKCCCAAAACCAAACCAAAACCCCCCCCSSBKK.",
    ".KKKCCAASAAAAAAAAAAAACCCCCCCCCCSSBKK.",
    "KKKAAASSAAAASSCCAAACCCCCCCCCCCSBBKKK.",
    "KKAABBBBBBBBBSSSSSSSCCCCCCCCSBBKKKK..",
    "KKBBBKKKBBBBBBBSSSSSSSSSSSSBBBKKKK...",
    "KKKKKKKKKKKBBBBBBBBBBBBBBBBBKKKK.....",
    ".KKKKK.KKKKKKKKBBBBBBBKKKKKKKKK......",
    "..........KKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKK.............."
  ] };

  const neck = { x: 18, y: 3, rows: [
    "........KKK........",
    ".......KSSSKKKK....",
    "......KSSSSCSSSK...",
    "....KKSSSCCCCSSK...",
    "...KSSSCCCWCCCSK...",
    "..KSSCCCWWWWCCSK...",
    ".KSSCCWWWWWWCCCK...",
    ".KSSCWWWWWWWWSSK...",
    ".KSCCWWWWWWWSSK....",
    ".KSCCWWWWWSSKK.....",
    "KSCCWWWWSSKK.......",
    "KSCCWWWWCSKK.......",
    "KSSCCWWWCSSSK......",
    ".KSCCWWWWSSSSK.....",
    ".KSCCCWWWCSSSSK....",
    "..KSCCWWWWCSSSSK...",
    "...KSCCWWWWWCSSK...",
    "........CWWWWCSSK..",
    "........CCWWWWWSSK.",
    "........SCCWWWWWSK.",
    "........KSCCCWWWSSK",
    ".........KSCCWWWSSK",
    "........KSCCCWWWCSK",
    "........KSCCCWWWCSK",
    "........SCCCCCWWCK.",
    "........SCCCCCWWCK.",
    "..........CCCCWWSK.",
    "..........CCSCWSSK.",
    "..........CCSCSSK..",
    "..........CSSSSSK..",
    "..........SKKSSK...",
    "..........K.KSK....",
    ".............K....."
  ] };

  const head = { x: 15, y: -1, rows: [
    "..............KKKKKKK...................",
    "............KKSSWWWSSK..................",
    "..........KKSSWWWWWWWWKK................",
    "........KKSSWWWWWWWWWWWSK...............",
    "......KKSSWWWWWWWWWWWWWWSKKK............",
    "...KKKSSWWWWWWWWWWWWWWWWWOOOKKKK........",
    ".KKSSSWWWWWWWWWWWWWWWWWOYYYYGOOOKKKK....",
    "KSSSWWWWWWWWWWWWWWWWWWGGGGGGGGGGGGOOKKK.",
    ".KKKSSSSWWWWWWWWWWWWWWWGGGGGGGGGGGGGGOOK",
    "...KKSSWSWWWWWWWWWWWWWWOOOOOOOOOOOOKKKK.",
    "..KSSSWSSSSWWWWWWWWWWWWWOOOOKKKKKKK.....",
    ".KSSSKKKSSSSSSSSWWWWWWSSKKKK............",
    "..KKK...KKSSSSSSSSSSSSKK................",
    "..........KKKKKKKKKKKK.................."
  ] };

  const eye = { x: 31, y: 3, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };

  const blink = { x: 31, y: 6, rows: [
    "DDDDDD",
    "DDDDDD"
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
    const t = frame % 64;
    const peer = pulse(t, 8, 23, 36, 53);
    const x = Math.round(3 * peer), y = -Math.round(4 * peer);
    paint(legs);
    paint(plume);
    stretch(neck, 27, 27, 1, 1 + .19 * peer);
    paint(head, x, y);
    paint((t > 25 && t < 29) || t === 50 ? blink : eye, x, y);
    return canvas;
  };
})();
return heron_16bit;
},
function(){
const woodpecker_16bit = (() => {
  // キツツキ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#31293e", B: "#544f6b", S: "#9993ae",
    A: "#bbbdd7", C: "#ebeefa", W: "#fffefa", M: "#951633",
    R: "#ff3032", P: "#fc9373", J: "#a95c31", O: "#d58a4e",
    T: "#f5b671"
  };

  const grip = { x: 12, y: 30, rows: [
    "................KK............",
    "...............KOOK...........",
    "...............KOOK...........",
    "........KK.....KOOOK..........",
    ".......KOOK.....KOOK..........",
    ".......KOOK.....KOOK..........",
    ".......KOOK.....KOOK..........",
    ".......KOOOK....KOOOK.........",
    "........KOOK.....KOOK.........",
    "........KOOK.....KOOK.........",
    "........KOOK.....KOOK.........",
    "........KOOK.....KOOOKKKK.....",
    "........KOOK......KOOOTTTKKKK.",
    "........KOOOK....KKOOOTTTTTTTK",
    ".........KOOK...KOOOOKKKTTTTTK",
    ".......KKKOOKKKKOOOOK...KKKKK.",
    "...KKKKOOOTTTTTKOOKK..........",
    ".KKOOOOOOOTTTTTTTTTK..........",
    "KOOOOOOOKKKKKKTTTTTK..........",
    "KOOOKKKK......KKKKK...........",
    ".KKK.........................."
  ] };

  const body = { x: -2, y: 11, rows: [
    "......................KKKKKKKKKKKKKKKK...",
    ".....................KKKKKKKKKKKKKKKKKK..",
    "....................KKKDDDDDDDDDDDDDDKK..",
    "...................KKKDDDDDDBWWDDDDDDKKK.",
    "...................KKDDDDDBBBWWWWDDDDDKK.",
    "..................KKKDDDBBKKWWWWWWWDDDKK.",
    ".................KKKDDBKKKKKKKWWWWWWWDKK.",
    "................KKKDDKKKKKKKKKKKWWWWWDKKK",
    "...............KKKDDKKKKKKKKKKKKKKWWWDDKK",
    "..............KKKDDDKBWWWWWWDKKKKKKWWDDKK",
    "..............KKDDDKBWWWWWWWDDKKKKKWWWDKK",
    ".............KKKDDKBBWWWWWWDDDDDKKKWWWDKK",
    "............KKKDDKKBWWWWWWWDDDDDDKKWWWDKK",
    "...........KKKDDDKBWWWWWWWWDDDDDDKKWWWKKK",
    "...........KKDDDKBBWWWWWWWDDDDDDKKWWWWKK.",
    "..........KKKDDKBBWWWWWWWWDDDDDDWWWWWDKK.",
    "..........KKDDKKBWWWWWWWWDDDDDDWWWWWWDKK.",
    "..........KKDDKBBWWWWWWWDDDDDDDWWWWWWDKK.",
    ".........KKKDKBBWWWWWWWWDWWDDDWWWWWWWKKK.",
    ".........KKDDKBBBBWWWWWDWWWDDDWWWWWWDKK..",
    ".........KKDBKBBBBBBWWDWWWDDDKWWWWWWDKK..",
    ".........KKDBKBBBBCBBDDWWDDDDWWWWWWWKKK..",
    "........KKKBKKBBBCCCCDDDDDDDWWWWWWWDKK...",
    "........KKDBKBBBCCCCDDDWWDDWWWWWWAAKKK...",
    "........KKBBKBBCCCCKDWWWWKAAWWAAAADKK....",
    ".......KKKBBKBBBCCKDDWWWKAAAAAAAAAKKK....",
    ".......KKBBBKBBKKKDDDDKWAAAAAAAAAKKK.....",
    "......KKKBBBKKKKKKDDKKRRWAAAAAAADKK......",
    "......KKBBBKKKKKKDKKKRRRRRAAADDDKKK......",
    ".....KKKBBBKKKKKKKKKRRRRRRRKKKKKKK.......",
    ".....KKDBBBKKKKKKKRRRRRRRKKKKKKKK........",
    "....KKKBBBBKKKDDDDRRRRRKKKKK.............",
    "....KKDBBBSSSDDDDKKKKKKKKK...............",
    "...KKKBBBDSSSDDDKKKKKKKK.................",
    "...KKDBBDDDDDDDKKK.......................",
    "..KKKBBDDDDDDKKKK........................",
    "..KKDBBDDDDDKKKK.........................",
    ".KKKBBDKKKKKKK...........................",
    ".KKDBDKKKKKKK............................",
    "KKKDKKKK.................................",
    "KKDKKKK..................................",
    "KKKKK....................................",
    ".KKK....................................."
  ] };

  const head = { x: 9, y: -4, rows: [
    ".................KKKKK........................",
    "...............KKKKKKKKKK.....................",
    ".....KKKKKKKKKKKKKMMMKKKKKK...................",
    "....KKKKKKKKKKKKMMMMRMMMKKKK..................",
    "....KKMMMMMMMMMMMMMRRRRMMMKKKK................",
    "....KKKMMRRRRMMMMRRPPPPRRMMKKKK...............",
    "...KKKKKMMRRRRRRPPPPPPPPPPRMMKKK..............",
    ".KKKKKKKMMMMRRPPPPPPPPPPRRRRMMKKK.............",
    "KKKKMMMMMMMRRRRRRRRRRRRRRRRRRMMKK.............",
    "KKMMMMRRRRRRRRRRRRRRMMMRRRRRRMMKKK............",
    "KKKKMMMMMMMMRRRRRRMMMMMMMMMRRRMMKK............",
    ".KKKKKMMMMMMRRRMMMMMMWWWWMMMMMMMKKKKK.........",
    "...KKKKKMMMRRMMMMWWWWWKKKWWWKMMMKKKKKKKKKKKKK.",
    ".....KKKMMMMMMCCCWWWWKKWWKWWKBAAABBDKKKKKKKKKK",
    ".....KKKMMMMDKKCCCCCWKKWWKWWKBBBBAAAABBBBBDDKK",
    "....KKKMMMDKKKKKKKKCCKKKKKWCKDBBBBBBBBBDDDKKKK",
    "....KKMMKKDDDKKKKKKCCKJJJKWCDDBBBDDDDDDKKKKKK.",
    "....KKKKKKDDWWWKKKKKCCKKKWCKDDDDDDDDKKKKKKK...",
    ".....KKKKDDWWWWWWKKKCCWWCCKWWDDDDKKKKKKK......",
    "......KKKDWWWWWWWWWKDDDDDDWWWDDKKKKKK.........",
    "......KKDWWWDDWWWWWWWDDDDDWWDDKKKK............",
    ".....KKKWWDDDDDDWWWWWWDDDDWWDDKK..............",
    ".....KKDDDDDDDDDDDWWWWDDDWWDKKKK..............",
    "....KKKDDDDDDDDDDDWWWDDDDDKKKKK...............",
    "....KKDDDDDDDDDDDDWWWDDDKKKKK.................",
    "....KKDDDKKKDDDDDDWWDDKKKKK...................",
    "....KKKKKKKKKKDDDDDDDDKKK.....................",
    ".....KKKKK.KKKKKDDDDDKKK......................",
    ".............KKKKKDDKKK.......................",
    "...............KKKKKKK........................",
    ".................KKKK........................."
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
    const peck = pulse(t, 6, 9, 10, 16) + pulse(t, 16, 19, 20, 28);
    const windup = pulse(t, 0, 4, 5, 7);
    const x = Math.round(4 * peck - 2 * windup);
    paint(grip);
    bend(body, (j, y) => x * Math.max(0, 32 - y) / 28);
    paint(head, x, Math.round(2 * peck));
    return canvas;
  };
})();
return woodpecker_16bit;
},
function(){
const lizard_16bit = (() => {
  // トカゲ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", O: "#ca7026", Y: "#fff291", F: "#fff2ce",
    V: "#164231", N: "#24783c", U: "#55b835", L: "#a3e638"
  };

  const backlegs = { x: 17, y: 0, rows: [
    ".....................K...",
    ".................K..KUK..",
    "................KUKKUKKK.",
    "........K........KUKUKUUK",
    ".......KUK........KUUUKK.",
    ".......KUKKK.....KNNNK...",
    "......KUKKUUK....KNNK....",
    "....KKUUUUKK....KNNNK....",
    ".KKKUUUUVVKK....KNNK.....",
    "KVUUUUUUUUUUK..KNNNK.....",
    "KUUUUVVVVKKK...KNNVK.....",
    "KUUVVVVKK......KVVVVK....",
    "KVVVVVVK.......KVVVVK....",
    ".KVVVVVVK.......KVVVVK...",
    ".KVVVVVVVK......KVVVVK...",
    "..KVVVVVVK.......KVVVK...",
    "...KVVVVVVK......KVVVVK..",
    "....KVVVVVVK.....KVVVVK..",
    "....KVVVVVVK......KVVVK..",
    ".....KVVVVVVK.....KVVVK..",
    "......KVVVVVK......KKK...",
    "......KVVVVVK............",
    ".......KVVVVK............",
    "........KKKK............."
  ] };

  const whip = { x: -2, y: 8, rows: [
    "......KK......................",
    "....KKVVKK....................",
    "...KVVNVVVK...................",
    "..KVVNNNUVVK..................",
    "..KVNNNNNUUK..................",
    ".KVVVVVVNUUUK.................",
    ".KVVVVVVVNUUK.................",
    "KVVVKKKVVNUUUK..............K.",
    "KVKK..KVVVNUUNK...........KKVK",
    ".K.....KVVNUUUVK.........KVVVK",
    ".......KVVVNUUNK.......KKVVNNK",
    "........KVVNUUUVKKKKKKKVUUNNNK",
    ".........KVVLUUUUNVVVUUUUUNNVK",
    ".........KVVNLLUUUUUUUUUUNNNVK",
    "..........KVVNULLLLLLUUUUNNVVK",
    "..........KVVNNNULLUUUUUNNNVVK",
    "...........KVVNNNNUUUNNNNVVVVK",
    "...........KVVVVNNNNNNNVVVVVVK",
    "............KKVVVVNNNVVVVVVKK.",
    "..............KKVVVVVVVVKKK...",
    "................KKVVVKKK......",
    "..................KKK........."
  ] };

  const trunk = { x: 12, y: 10, rows: [
    "..............KKKKKKKKK...............",
    "..........KKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKUUUUUUUKKKKKKK.........",
    "......KKKKKUUULLLLLLLUUUUUKKKKK.......",
    ".....KKKKULLLLLLLLLNNNLLLUUUKKKK......",
    "....KKKNULLLLNNNLLLNNNLLLLUUUNKKK.....",
    "....KKNULLLLLNNNLLLNNNLLLLLUUUNKK.....",
    "...KKKUUULLLLNNNLLLLLLLLLLUUUULKKK....",
    "...KKNUUUULLLLLLLLLLLLLLLUUULLLNKK....",
    "...KKNUUUUUUUULLLLLLLUUUUULLLLLNKK....",
    "...KKNNUUUUUUUUUUUUUUUUULNLLLLLNKK....",
    "...KKVNNVVVNUUUUVVVUUULVNNNNLLLVKK....",
    "...KKKNVVVNULLUNNNLLLVVNUUUUUNLKKK....",
    "...KKKVVVNULLLNNNVLVVVVUUUUUNLLKK.....",
    "..KKKVVNNLLLLNNNVLLVVVNUUUUNNLKKK.....",
    "..KKVVNNLLLLNNNNVLLVVNUUUUUNVKKKKKK...",
    ".KKKVNNULLUNNNNVLLLVNNUUUUNVKKKKKKKK..",
    ".KKVVNUUUUNNNNVVVVVVNUUUUNNKKKKKLLKK..",
    "KKKVNNUUUNNNNVKVVVVVNNUUUUUNKKKLLLKKK.",
    "KKVVNUUUUUNVVKKKKKVVNNNUUUUUUNLLLKKKKK",
    "KKVVVNUUUUUNVVVVKKKVVNNNNUUULLLLLLLLKK",
    "KKKVVVNNUUUUNNVVLLKKKVVNNNNNLLLLLLLLKK",
    ".KKKKVVNNNUUUNLLLLKKKKVVVNNNLKLLLKKKKK",
    "..KKKKVVNNNNNLLLLKKKKKKKVVKLKKKLLLKKK.",
    "....KKKKVNNNLLLLLLLLKKKKKKKLKKKKLLKK..",
    ".....KKKKKKLKKLLLLLLKK.KKKKKKKKKKKKK..",
    ".......KKKLKKKLLLKKKKK....KKK..KKKK...",
    "........KKKKKKKLLKKKK.................",
    ".........KKK.KKLLKK...................",
    ".............KKKKKK...................",
    "..............KKKK...................."
  ] };

  const face = { x: 31, y: 4, rows: [
    "........KKKKKKKK..........",
    "......KKKKKKKKKKKKK.......",
    "....KKKKKLLLLLUKKKKK......",
    "...KKKKLLFFFLLLLUUKKKK....",
    "..KKKLLFFKKKKFLLLLUKKKK...",
    "..KKLLFFKKKWWKFLLLLUUKK...",
    ".KKKLLFFKKKWWKFLLLLUUKKK..",
    ".KKLLFFFKKKKKKFFLLLLUUKK..",
    "KKKLLFFFKKKKKKFFLLLLUUKKK.",
    "KKULLFFFKKKKKKFFLLLVVLUKK.",
    "KKUULNFFKOOOOKFLLLLVVLLKKK",
    "KKUUNNNFFKKKKFFLLLLLLLLNKK",
    "KKKUNNNFFFFFFFLLLLLLYYYKKK",
    ".KKUNNNYYFFFVLYYYYVVVVYKK.",
    ".KKNUNUUYYYYYVVVVVYYYYKKK.",
    ".KKNUUUUYYYYYYYYYYYYYYKK..",
    ".KKKNNUUUYYYYYYYYYYYYKKK..",
    "..KKKNNUUYYYYYYYYYYNKKK...",
    "...KKKNNNNUUYYYYYNKKKK....",
    "....KKKNNNNNNNNNKKKKK.....",
    ".....KKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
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
    const t = frame % 42;
    const taste = pulse(t, 7, 10, 12, 15) + pulse(t, 16, 19, 20, 23);
    bend(whip, (j, y) => Math.sin(t * Math.PI / 21) * Math.max(0, 21 - y) * .22);
    paint(backlegs);
    paint(trunk);
    paint(face);
    if (taste) {
      const x = 53 + Math.round(6 * taste);
      stroke(53, 17, x, 18, 2, "M");
      stroke(53, 17, x, 18, 1, "P");
      stroke(x, 18, x + 1, 16, 1, "R");
      stroke(x, 18, x + 1, 20, 1, "R");
    }
    return canvas;
  };
})();
return lizard_16bit;
},
function(){
const shark_16bit = (() => {
  // サメ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1933", D: "#33223a", B: "#314475", S: "#4278ab",
    A: "#76bbe2", C: "#bcdef9", W: "#f4fdff", M: "#7e1933",
    R: "#f43c49"
  };

  const fork = { x: -3, y: 8, rows: [
    ".KKKKK...............",
    "KKKKKKKKK............",
    "KKBBBKKKKK...........",
    "KKBBABBBKKK..........",
    "KKKBSAABBKKK.........",
    ".KKBSAAAABKKK........",
    ".KKKBSAAAABKKK.......",
    "..KKBSSAAAABKKK......",
    "..KKKBSSAAASBKKK.....",
    "...KKBSSAAAASBKK.....",
    "...KKBSSSAAAASKKK....",
    "...KKBBSSSAAASBKK....",
    "...KKKBSSSSSAASKKK...",
    "....KKBSSSSSSSSBKK...",
    "....KKBSSSSSSSSSKKK..",
    "....KKBBSSSSSSSSBKK..",
    "....KKBBSSSSCCCBBKKK.",
    "....KKBBSCCCCCBBBBKK.",
    "...KKKBBCCCCCBBBBBKKK",
    "...KKBBSCCCCBBBBBBBKK",
    "...KKBBCCCCBBBKKBBBKK",
    "...KKBSCCCBBBKKKKKKKK",
    "..KKKBCCBBBBKKKKKKKK.",
    "..KKBSBBBBKKKK.......",
    ".KKKBBBBBKKKK........",
    ".KKBBBKKKKK..........",
    ".KKKKKKKKK...........",
    "..KKKKK.............."
  ] };

  const fin = { x: 19, y: -1, rows: [
    ".......KKK...........",
    "......KKKKKK.........",
    "......KKBKKKKK.......",
    "......KKBSBKKKK......",
    "......KKBSSBBKKK.....",
    "......KKBSASBBKKK....",
    "......KKBBAASBBKKK...",
    "......KKBBSAASBBKK...",
    "......KKBBSAAABBKKK..",
    "......KKBBSSAAABBKKK.",
    ".....KKKBSSSAAABBBKK.",
    "....KKKBBSSSAAAABBKK.",
    "...KKKBBSSSSSAAABBKK.",
    "...KKBBSSSSSSAAASBKKK",
    "..KKKBSSSSSSSSAAABBKK",
    ".KKKBBSSSSSSSSAAABBKK",
    "KKKBBSSSSSSSSSSSBBBKK",
    "KKBBSSSSSSSSSSSSBBBKK",
    "KKKKKKKKKKBBBBBBBBBKK",
    ".KKKKKKKKKKKKKKKKKKKK",
    ".........KKKKKKKKKKK.",
    ".....................",
    ".....................",
    ".....................",
    ".....................",
    ".....................",
    ".....................",
    "........KKKKK........",
    ".......KKKKKKKKKK....",
    ".......KKBBBKKKKKK...",
    ".......KKKBBBBBBKKK..",
    "........KKBBBBBBBKK..",
    "........KKKBBBBBBKKK.",
    ".........KKKBBBBBBKK.",
    "..........KKBBBBBBKKK",
    "..........KKKBBBBBBKK",
    "...........KKKKKBBBKK",
    "............KKKKKKKKK",
    "...............KKKKK."
  ] };

  const lower = { x: 28, y: 20, rows: [
    "...........KKKKKKK........",
    ".......KKKKMMMMMMMKKKK....",
    ".....KKMMMMMMMMMMMMMMMKK..",
    "...KKMMMMMMMMMMMMMMMMMMMK.",
    "..KSSMMMMMMMMMMMMMMMMMMMK.",
    ".KSSMMMMMMMMRRRRRRRMMMMMMK",
    "KSSCCMMMRRRRRRRRRRRRRRRMK.",
    "KSSCCMMRRRRRRWRRRRWRRRRRK.",
    "KSSCWWWMRRRRWWWRWWWWRRRCK.",
    ".KSSCWWWWWWWWWWWWWWWWWCK..",
    "..KSSCWWWWWWWWWWWWWWWCK...",
    "...KKSSCCCWWWWWWWCCCKK....",
    ".....KKKKSSCCCCCKKKK......",
    ".........KKKKKKK.........."
  ] };

  const torso = { x: 6, y: 9, rows: [
    "............................KKKKKK...................",
    "......................KKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKKKBBBBKKKKKKKK............",
    ".................KKKKKKBBBBBSSSSSBBBBKKKKKK..........",
    "...............KKKKKBBBBSAAAAAASSSSSSBBBKKKK.........",
    ".............KKKKKBBBSSAAAAAAAAAAAAASSSSBBKKK........",
    "............KKKKBBBSAAAAAAAAAAAAAAAAAASSSSBKKKK......",
    "..........KKKKBBBSAAAAAAAAAAAAAAAAAAKKKKSSSBKKKK.....",
    "........KKKKKBBSAAAAAAAAASSSSSSSSSSKKKWWKSSSSBKKK....",
    "......KKKKKBBSAAAAAAASSSSSSSSSSSSSSKKKWWKSSSSSBKKK...",
    "....KKKKKBBSAAAAASSSSSSSSSSBSSBSSSSKKKKKKSSSSSSBKKK..",
    "..KKKKKBBSAAAASSSSSSSSSSSSBSSSBSSSSKKKKKKSSSSSSSBKKK.",
    ".KKKKBBSAAASSSSSSSSSSSSSSSBSSBSSSSSKBBBBKSSSSBBSSBKKK",
    "KKKBBSAASSSSSSSSSSSSSSSSSBSSSBSSSSCCKKKKSSSSSSSSSSBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSSSSSBSSSCCCCCCCCCCCCCCSSSSBKK",
    "KKBBBSSSSSSSSSSSSSSSSSSSSSSSSSCDDDWWWWWWWWWWCCCCCCKKK",
    "KKBBBCCCCCCSSSSSSSSSSSSCCCCCWWWDDDDDWWWWWWDDDDDDCCKK.",
    "KKBBBBBCCCCCCCCCCCCCCCCCWWWWWWWWWDDDDDDDDDDDDDDDCKKK.",
    "KKKKKBBBBCCCCCCCCCCCWWWWWWWWWWWWWWWDDDDDDDDKKKKKKKK..",
    ".KKKKKKKKKBBCCCCCWWWWWWWWWWWWWWWWWWWWKKKKKKKKKKKKK...",
    "....KKKKKKKKBBCCCCWWWWWWWWWWWWWWWWKKKKKKKKKK.........",
    ".........KKKKKBBCCCCWWWWWWWWWWWKKKKKKK...............",
    "...........KKKKKBBCCCCWWWWWWWKKKKKK..................",
    ".............KKKKKKKKKBCCCCCKKKK.....................",
    "...............KKKKKKKKKKKKKKK.......................",
    ".....................KKKKKKKK........................"
  ] };

  const teeth = { x: 39, y: 25, rows: [
    ".WWWW..WWWW",
    "MMWWWMMWWWM",
    "MMWWMMMMWWM",
    "MMMWMMMMWMM"
  ] };

  const flipper = { x: 16, y: 24, rows: [
    "................K.",
    "......KAAAAASSSSBK",
    "......KAAAASSSSBK.",
    ".....KAAAASSSSBBK.",
    ".....KAAASSSSSBK..",
    "....KBAASSSSSBBK..",
    "....KAASSSSSBBK...",
    "...KBASSSSSBBK....",
    "...KSSSSSSBBBK....",
    "..KBSSSSBBBBK.....",
    "..KBSSSBBBBK......",
    ".KBSSSBBBKK.......",
    ".KBSBBBKK.........",
    "KBBBBKK...........",
    "KBBKK.............",
    ".KK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const bite = pulse(t, 8, 15, 19, 28);
    stretch(fork, 12, 24, 1 - .19 * (1 - Math.cos(t * Math.PI / 9)) / 2, 1, 0, Math.round(beat * 2));
    paint(fin);
    paint(lower, -Math.round(bite), Math.round(5 * bite));
    paint(torso);
    if (bite > .5) paint(teeth);
    paint(flipper);
    return canvas;
  };
})();
return shark_16bit;
},
function(){
const tuna_16bit = (() => {
  // マグロ　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#16142d", D: "#202042", B: "#203772", S: "#346ba2",
    A: "#7fb4dd", C: "#badff1", W: "#f4fffb", G: "#ffcc29"
  };

  const crescent = { x: -1, y: -1, rows: [
    ".K................",
    "KBK...............",
    "KBBK..............",
    "KBBK..............",
    "KBSBK.............",
    ".KBSBK............",
    ".KBABBK...........",
    ".KBBABK...........",
    ".KBBSABK..........",
    "..KBBASBK.........",
    "..KBBSABBK........",
    "...KBBSABK........",
    "...KBBSSABK.......",
    "....KBBSABBK......",
    "....KBBSSABBK.....",
    ".....KBBSSSBKK....",
    ".....KBBSSSSSBKKK.",
    "......KBBSSSSSBBBK",
    "......KBBSSSSBBBBK",
    "......KBBBSSBBBBBK",
    "......KBBBSBBBBBBK",
    "......KBBSSSSBBBBK",
    ".....KBBBSSSSSBBK.",
    ".....KBBSSSSSBBK..",
    "....KBBBSSSSBKK...",
    "....KBBSSSSBK.....",
    "...KBBBSSSBK......",
    "...KBBSSSBK.......",
    "..KBBSSSSBK.......",
    "..KBBSSSBK........",
    ".KBBSSSBK.........",
    ".KBBSSBK..........",
    ".KBSSBK...........",
    ".KBSBK............",
    "KBSBBK............",
    "KBBBK.............",
    "KBBK..............",
    "KBK...............",
    ".K................"
  ] };

  const tuna = { x: 8, y: -1, rows: [
    "..........................K......................",
    "..................K......KBK.....................",
    ".................KBK....KBBBK....................",
    "................KBBBK...KBBBK....................",
    "................KBBBK..KBBBBBK...................",
    "...............KBBBSBK.KBABBBK...................",
    "...............KBBSSBBKBBAABBBK..................",
    "..............KBBBSSSBKBAAAABBK..................",
    ".............KBBBSSSSBBDDDDDBBBKKK...............",
    ".............KGBBSSDDDDDBBBBBBDDDDKK.............",
    "..........K.KBGGDDDBBBBBBBBBBBBBBBDDKK...........",
    ".........KGKKBGGGBBBBBBBBBBBBBBBBBBBDDKK.........",
    ".....K...KGGDGGGGGBBBBBBSSSSSSSSSBBBBBDDKK.......",
    "....KGK.KGGGBGGGBSSSSSSSCCCCCCCCSSSSSSBBDDK......",
    "....KGGKDGGGGBBSSSSCCCCCSSSSSBSSSSSSSKKKKBDK.....",
    "....KGGGGGGBSSSSCCCSSSSSSSSSSSSBBSSSKKKWWKBBKK...",
    "...KGGGGGBSSSSSSSSSSSSSSSSSSSSSBBAAAKKKWWKBBBDK..",
    ".KKDGGGSSSSSSAAAAAAAAAAAAAAASSBBAACCKKKKKKAABDDK.",
    "KDBBBSSSSAAAAAAAAAAAAAAAAAAASSBBCCCCKBBBBKCAAADDK",
    "KDDSSAAAAAAAAAAAAAAAAAAAACCCSSBCCCCCWKKKKWWCCCADK",
    "KDDAACCCCCCCCCCCCCCCCCCCCCWWSSSWWWWWWWWWWWWCCDDDK",
    "KDDDBAACCCCCCCCCCCWWWWWWWWWWSSSBWWWWWWWWWDDDDAADK",
    ".KKDDGGAACCCCWWWWWWWWWWWWWWWWSSBWWWWWWWWWWCCAADK.",
    "...KKDGGGDACCCCWWWWWWWWWWWWWWBBBBWWWWWWWWCCAADK..",
    ".....KGGGGGDACCCCWWWWWWWWWWWWWBBBBWWWWWCCCADKK...",
    "......KGKDGGGDDACCCWWWWWWWWWWWWWBBWCCCCCAADK.....",
    ".......K.KGGGGGDDACCCWWWWWWWWWWCCCBCCAAADKK......",
    "..........KGKKGGGDDDCCCCCCCCCCCCCCAADDDKK........",
    "...........K.KGGGDDDDDAAAAAAAAAADDDDKKK..........",
    "..............KGBBBDDDDDDDDDDDDDDDKK.............",
    "...............KKBBBBDDDDDDDKKKKKK...............",
    "................KBBBKKKBBBBBK....................",
    "................KBBBK..KKBBBBK...................",
    ".................KBK.....KKBBK...................",
    ".................KBK.......KK....................",
    "..................K.............................."
  ] };

  const flipper = { x: 17, y: 16, rows: [
    "...............KKK.",
    "...........KKKKDDDK",
    "..........KDDDASSDK",
    ".........KDSAASSSDK",
    "........KDAASSSSDDK",
    "......KKSSSSSSDDKK.",
    "...KKKDSSSSDDDKK...",
    ".KKDDDSSDDDDKK.....",
    "KDDDDDKKKKKK.......",
    ".KKKKK............."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 24;
    const a = Math.sin(t * Math.PI / 6);
    const reach = 1 - .26 * (1 - Math.cos(t * Math.PI / 6)) / 2;
    stretch(crescent, 12, 18, reach, 1, 0, Math.round(a));
    paint(tuna);
    bend(flipper, (j, y) => (y - 18) * Math.sin(t * Math.PI / 12) * .25, Math.round(a));
    return canvas;
  };
})();
return tuna_16bit;
},
function(){
const carp_16bit = (() => {
  // コイ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", j: "#492338", H: "#6d3327",
    J: "#9a4623", O: "#c46727", T: "#e69937", I: "#fed177",
    F: "#ffefb4"
  };

  const tail = { x: -2, y: 3, rows: [
    ".KKKKKK..............",
    "KKKKKKKKK............",
    "KKHHHHKKKK...........",
    "KKHJHHHHKKK..........",
    "KKHJTJHHHKKKK........",
    "KKKHJTJHHHKKKK.......",
    ".KKHJJTJJHHHKKK......",
    ".KKHJJOTJJJHHKKK.....",
    ".KKHHJOOTJJJHHKK.....",
    ".KKHHJOOOTJJJHKKK....",
    ".KKHHJJOOOTJJHHKK....",
    ".KKKHHJOOOOTJJHKKK...",
    "..KKHHJOOOOJTJJHKK...",
    "..KKHHHJOOOOJJJHKKK..",
    "..KKKHHHJOOOOJJJHKK..",
    "...KKHHHHJOOOOJJHKKK.",
    "...KKKHHHHOOOOOJJHKK.",
    "....KKHHHHHOOOOOJHKK.",
    "....KKKHHHJJOOOOOHKKK",
    "....KKKHHHJOOOOOHHHKK",
    "....KKHHHJJOTOOHHHHKK",
    "...KKKHHHJOTOJJHHHKKK",
    "...KKHHHJTTOJJHHHKKK.",
    "...KKHHJTOOJJHHKKKK..",
    "..KKKHHTOJJJHHKKKK...",
    "..KKHHJOJJHHHKKK.....",
    ".KKKHHJJHHHKKKK......",
    ".KKHHJHHHHKKKK.......",
    ".KKHHHHKKKKK.........",
    ".KKKKKKKKKK..........",
    "..KKKKKK............."
  ] };

  const carp = { x: 7, y: -2, rows: [
    "........................KKK.......................",
    ".......................KKKKK......................",
    "......................KKKHKKK.....................",
    "..................KKK.KKHHHKK.....................",
    ".................KKKKKKKHHHKKK....................",
    "............KKK.KKKHKKKHHOHHKKK...................",
    "...........KKKKKKKHHHHKHOOOHHKK...................",
    "...........KKHKKKHHOHHHHOOOHHKKK..................",
    "..........KKKHHKHHOOOHHOTOOOHHKKKKKK..............",
    "..........KKHHOHHOTOOHOOTOOOHHHKKKKKKK............",
    ".........KKKHHOHHOTOOOJJJJJJJJJJJJJKKKKK..........",
    ".........KKHHOOOOOTOJJJOOOOOOOOOOOOJJKKKKK........",
    "........KKKHHOOOOOJJOOOOOOOOOOOOOOIOOJJKKKKK......",
    "........KKHHOOOOJJOOOOOOOTTTTTTOIIIIIOOJJKKKK.....",
    ".......KKKHHOOJOOOOOOOTTTTTTTTJJIIIIFFFOOJJKKK....",
    ".......KKHHOJOOOOOTTTTTTTTTTTJJIIIFFFFFFFOJJKK....",
    ".....KKKKHJOOOOTTTTTTTTTTTTTJJJIIFFFKKKKFFOJKKK...",
    "...KKKKKJOOOOTTTTTTTTTTTTTTTJJJIIFFKKKWWKFOJJKK...",
    "..KKKKJOOOOTTTTTTTTTTTTTTTTJJJIIFFFKKKWWKFFOJKKK..",
    ".KKKJOOOTTTTTTTTTTTTTTTTTTTJJJITFFFKKKKKKFFTOJKK..",
    ".KKOOOTTTTTTTTTTTTTTTTTTTTJJJJTTFFFKKKKKKFFTOJKKK.",
    ".KKJTTTTTTTTTTTTTTTTTTTTTTJJJTTTTFFKHHHHKFTTOOJKK.",
    "KKKJOTTTTIIIIIIITTTTTTTTTTJJJTTTTFFFKKKKFFITTJJKKK",
    "KKJJJIIIIIIIIIIIIIIIIITTTTTJJIIIIIFFFFFFFIIITHHHKK",
    "KKJJJJTIIIIIIIIIIIIIIIIIIIIJJJIIIIIIFFFIFHHHHJKKKK",
    "KKKJJJOTTIIIIIIIIIIIIIIIIIIJJJJIIIIFFFFFFFIIJKKKK.",
    ".KKKJJJOOTTIIIIIIFFFFFIIIIIIJJJJFFFFFFFFIIIJJKK...",
    "..KKKKJJJOOOTTIIIIFFFFFFFFFFFFJJJJFFFFFIIIJJKKK...",
    "...KKKKJJJJJOOOTIIIIFFFFFFFFFFFJJJJJJFIIOJJKKK....",
    ".....KKKKJJJJJJOOOOIIIFFFFFFFFFFFJJFIIIJJKKKK.....",
    "......KKKKKKJJJJJJOOOIIIFFFFFFFIIIIOOJJKKKKK......",
    "........KKKKKKJJJJJJJOOOIIIIITTOOOOJJKKKKK........",
    "...........KKKKHHJJJJJJJJJJJJJJJJJJKKKKK..........",
    "............KKHHOOOOJJJJJJJJKKHHHHKKKK............",
    "...........KKKHHOOOOOHHHKKKKKKHHHKKK..............",
    "...........KKHHOOOHHHHKKKKKKKKHHKKK...............",
    "...........KKHHHHHHHHKKKK..KKHHKKK................",
    "...........KKKKKHHHKKKK....KKHKKK.................",
    "............KKKKKKKKKK.....KKKKK..................",
    "...............KKKKK........KKK..................."
  ] };

  const fin = { x: 22, y: 20, rows: [
    "..........KK....",
    "........KKHHKKK.",
    "......KKHHTJHHHK",
    "....KKHHHTTTJHHK",
    "...KHHHJTTTTJHK.",
    "..KHHJTTTTTJHHK.",
    "..KHJTTTTJJHHK..",
    ".KHHTTTTJJJHHK..",
    ".KHJTTTJJJHHK...",
    ".KHJTJJJJHHHK...",
    ".KHJJJJJHHHK....",
    "KHJJJJHHHKK.....",
    "KHJJHHHKK.......",
    ".KHHHKK.........",
    "..KKK..........."
  ] };

  const lower = { x: 46, y: 19, rows: [
    "....KKK....",
    "..KKHHHKK..",
    ".KHHHOOOHK.",
    "KHHHOOOOOHK",
    "KHHOOOOOOOK",
    "KHHHOOOOOHK",
    ".KHHHOOOHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };

  const lip = { x: 42, y: 17, rows: [
    ".........KKK.....",
    "........KHHHK....",
    ".......KHTTTHK...",
    "......KTTTTTTTK..",
    ".......HHTTTHK...",
    "......HTHHHHHH...",
    "......TH.KKKHHH..",
    ".....HTH.....HHH.",
    "....HTH.......HHH",
    "....TH.........HH",
    "....HH.........HH",
    "...HHH........HHH",
    "...HH.........HH.",
    "...HH.........HH.",
    ".HHHH............",
    "HHHH.............",
    "HH..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 22, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wave = Math.sin(t * Math.PI / 12);
    const gape = pulse(t, 3, 12, 15, 23) + pulse(t, 26, 34, 36, 44);
    bend(tail, (j, y) => (y - 19) * wave * .17, Math.round(wave * 1.5));
    paint(carp);
    for (let row = 0; row < 3; row++) {
      for (let x = 18 + (row % 2) * 3; x <= 32; x += 6) {
        const y = 15 + row * 4 - Math.round((x - 18) / 5);
        if (x < 21 && row !== 1) continue;
        span(x - 2, y, 3, "I");
        dot(x + 1, y + 1, "J");
        dot(x + 1, y + 2, "J");
        span(x - 1, y + 3, 2, "J");
      }
    }
    paint(fin);
    paint(lower, 0, Math.round(gape * 2));
    if (gape > .4) stroke(51, 22, 53, 22 + Math.round(gape), 2, "j");
    paint(lip, 0, -Math.round(gape));
    return canvas;
  };
})();
return carp_16bit;
},
function(){
const squid_16bit = (() => {
  // イカ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291c36", S: "#7877ac", A: "#a5a9db", C: "#dedffc",
    W: "#fffef4", P: "#ff98ad", Z: "#14658c"
  };

  const longArms = { x: -2, y: 25, rows: [
    "........................K...........",
    ".......................KAK..........",
    "......................KAAAK..K......",
    "....................KKAAAAAKKAKK....",
    "...................KAAAAAAAKAAAAKK..",
    "..................KAAAAAAAAAAAAAAAK.",
    ".................KAAAAAAAAAAAAAAAAAK",
    "................KAAAAAAAAAKAAAAAAAK.",
    "................KAWWAAAAAKAAAAAAAK..",
    "................KAWWAAAKKAAAAAAAK...",
    "................KAWWAAK.KAAAAAAAK...",
    "...............KKAWWAAKKAAAAAAAK....",
    "...............KKWWWAK.KAAAAAAK.....",
    "...............KKWWAAK..KAACCK......",
    "...............KKWWAAK..KAACCK......",
    "..............KKKWWAAK..KAACCK......",
    ".....KKK....KKAAAWWAK...KAACCAK.....",
    "...KKAAAKKKKAAAAAAAAK....KACCAK.....",
    ".KKAAWWAAAAAAAAAAAKK.....KACCAK.....",
    "KAAWWACCCCCCCAAAKK......KAWWCAK.....",
    ".KAAAACCCCCCCAKK.......KAWWWAK......",
    "..KAAAAAAAAKKK........KAWWWAAK......",
    "...KKAAKKKK.....KKKKKKAWWWAAK.......",
    ".....KK........KAAAAAAAWWAAK........",
    "..............KAAAWWAAAAAAK.........",
    ".............KAWWWAAAAAAKK..........",
    "............KAAAAAAAAAKK............",
    ".............KKKAAAAKK..............",
    "................KKKK................"
  ] };

  const arms = { x: 1, y: 22, rows: [
    ".................K..........................",
    "...............KKSK.........................",
    ".....KK.......KSCSK.........................",
    "....KSSKKK..KKSCCSK.........................",
    "..KKSCCSSSKKSCCCCSK.........................",
    ".KSCCCCCCCSSCCCCSSK.KK......................",
    "KSCCCCCCCCCCCCCCSSKKAAK.....................",
    "KSSSSSSCCCCCCCCCAWWAAK......................",
    ".KSSKKSSSCCCCAAWWWSSAKK.......K.............",
    ".KSSK.KKKSSAWWWWWSSSCCSK..KKKKAKK...........",
    ".KSK....KAWWWWWWSSSCCCSK.KAAAAAAAKK.........",
    "..K....KAWWWWWWSSSCCCSK..KAAAAAAWAAK........",
    ".......KAWWAAAASSSCCCSK..KACAAAAAWWAK.......",
    "......KAWWWAAAASSCCCSSK...KCAAAAAWWWK.......",
    "..KKKKKAWWAAAKKSCCCCSK....KAAAAAAAWWAK......",
    ".KAAAAAWWAAAAKKSCCCCSK....KACCCAAAAWWKKKKKK.",
    "..KAAAAAAAAAK.KSCCCSSK....KACCCCKAAWWAAAAAAK",
    "..KAAAAAAAAK..KSSCCSSK.....KACCCCKAAWWWWWAK.",
    "...KAAAAKKK...KSSCCSK.......KAACCAAAAAAAAK..",
    "....KKKK.......KSCSSK........KKAACAAKAAAK...",
    "...............KSCSK...........KAAAAKKKK....",
    "................KSSK............KAAAK.......",
    "................KSK.............KAAK........",
    ".................K...............KAK........",
    "..................................K........."
  ] };

  const mantle = { x: 11, y: -2, rows: [
    ".........................KKKKKKK..........",
    "..................KKKKKKKKKKKKKKKKK.......",
    ".............KKKKKKKKKKKKKSSSSSKKKKKK.....",
    "...........KKKKKKKKSSSSSSSSAAAASSSKKKK....",
    "........KKKKKKSSSSSAAAAAAAACCCSSCCSSKK....",
    "......KKKKKKSSSAAAAAACCCCCCCSCCCWWCSKKK...",
    ".....KKKKSSSSAAAAAWWWCCCCSCCWWWWWWCSAKK...",
    ".....KKSSSSAAAWWWWWWWCCSCWWWWWWWWCCCAKKK..",
    ".....KKSSAAWWWWWWWWWWSCWWWWWWWWWWCCCASKK..",
    ".....KKKSACWWWWWWWCSCWWWWWWWWWWWCCCSASKK..",
    "......KKSACWWWCCCSCWWWWWWWWWWWWWCCCSAAKKK.",
    "......KKSSACCCCCAWWWWWWWWWWWWWWWCCCSCASKK.",
    "......KKSSACCCCAAWWWWWWWWWWWWWWCCCSSCASKK.",
    "......KKKSACCAAAWWWWWWWWWWWWWWWCCCSCCASKK.",
    ".......KKSCCAAAAWWWWWWWWWWWWWWCACSSCCASKK.",
    "......KKKCCWWWWWWWWWWWWWWWWWWWAACSSCCCSKK.",
    "......KKSCWWWWWWWWWWWWWWWWWWWCACCSCCCCSKK.",
    ".....KKKCWWWWWWWWCCWWWWWWWWWWAACSSCCCCSKK.",
    "....KKKCCWWWWWWCCCCCCWWWWWWWAAACSSCCCCAKKK",
    "....KKSCWWWWWWCCCCCCCCCWWWWAAACCSCCCCCASKK",
    "...KKKCWWWWWWWWWCCCCCCWWWWWAAACSSCCCCCASKK",
    "..KKKAWWWWKKKKKKKACCCWWWWWAAAACSSCCCCCASKK",
    ".KKKAWWWWKKKKKKWWKACWWWWWAAAACSSCCCCCCCSKK",
    ".KKAWWWWWKKKKWWWWKWAWWWWAAAAACSSCCCCCCCSKK",
    ".KKAWWWWWKKKKWWWKKWAWWWCAAAACSSCCCCCCCCSKK",
    "KKKWWWWWWKKKKWWWKKWWWWCAAAACSSCCCCCCCCCSKK",
    "KKAWWWWWWKKKKKKKKKWWAWAAAAACSSCCCCCCCCCSKK",
    "KKAWWWWWWKKCKKKKKKWWACAAAACSSAAACCCCCCSSKK",
    "KKAAPPPWWKKCKKKKKKWAAAAAACSSAAAAAACCCCSKKK",
    "KKKPPPPPWKZZZZZZZKWAAAAACSSAAAAAAAAACASKK.",
    ".KKAPPPWWWKKKKKKKWAACCCCSSSSSSSAAAAAAASKK.",
    ".KKAAAWWWWWWWWWWWAAACCCCSSSSSSSSSSSAAAKKK.",
    ".KKKAAAWWWWWWWWWAAACCCCSSKKKKKKKKSSSSSKK..",
    "..KKKAAAAWWWWWAAAACCCCSSKKKKKKKKKKKKKKKK..",
    "...KKKKAAAAAAAAACCCCSSSSKK......KKKKKKK...",
    "....KKKKKAAAAACCCCSSSSSKKK................",
    "......KKKKKSSCCSSSSSSSKKK.................",
    "........KKKKKKKKKKKKKKKK..................",
    "..........KKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 48;
    const jet = pulse(t, 3, 11, 12, 30);
    const drift = pulse(t, 5, 15, 21, 43);
    const x = Math.round(jet * 3), y = -Math.round(jet * 3);
    bend(longArms, (j, row) => x - Math.sin(row * .25 - t * Math.PI / 12) * (row - 27) * .078 - drift, y + Math.round(drift));
    bend(arms, (j, row) => x + .11 * (row - 25) * Math.sin(t * Math.PI / 12 - row * .23), y);
    stretch(mantle, 24, 25, 1 - .09 * jet, 1, x + Math.round(jet), y);
    return canvas;
  };
})();
return squid_16bit;
},
function(){
const jellyfish_16bit = (() => {
  // クラゲ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#182346", S: "#496dc8", A: "#859ffa", C: "#dbfcff",
    W: "#fffefd", Q: "#284483", Z: "#2481c5", X: "#4bcdef",
    z: "#a3f4fe"
  };

  const inner = { x: 3, y: 17, rows: [
    "...............KKKKKKKKKKKKK...............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKKKZZZZZZZZZZZKKKKKKKKKK......",
    "....KKKKKKZZZZZZZZZZZZZZZZZZZZZZZKKKKKK....",
    "..KKKKKZZZZZZZZZXXXXXXXXXXXZZZZZZZZZKKKKK..",
    ".KKKKZZZZZXXXXXXXXXXXXXXXXXXXXXXXZZZZZKKKK.",
    ".KKQZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZQKK.",
    "KKKZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZKKK",
    "KKQQZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZQQKK",
    "KKKQQZZZZZXXXXXXXXXXXXXXXXXXXXXXXZZZZZQQKKK",
    ".KKQQQQZZZZZZZZZXXXXXXXXXXXZZZZZZZZZQQQQKK.",
    ".KKKKQQQQQZZZZZZZZZZZZZZZZZZZZZZZQQQQQKKKK.",
    "..KKKKKQQQQQQQQQZZZZZZZZZZZQQQQQQQQQKKKKK..",
    "....KKKKKKQQQQQQQQQQQQQQQQQQQQQQQKKKKKK....",
    "......KKKKKKKKKKQQQQQQQQQQQKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "...............KKKKKKKKKKKKK..............."
  ] };

  const left = { x: 5, y: 23, rows: [
    ".....KK....",
    "..KKKZZK...",
    ".KZZZXZK...",
    "..KZZXXZK..",
    "..KZZXXZK..",
    "...KXXXXZK.",
    "...KXXXXZK.",
    "...KXCXXZK.",
    "..KZXCXZK..",
    "..KXCXXZK..",
    ".KZXCXZK...",
    ".KZCXXZK...",
    ".KZCXZK....",
    ".KZXXZK....",
    "KZXXXZK....",
    "KZXXXZK....",
    ".KXXXZK....",
    ".KZXCXZK...",
    "..KZXCXZK..",
    "..KZXXCZZK.",
    "...KZXXCZZK",
    "....KZXXXZK",
    "....KZXXXZK",
    ".....KZXZK.",
    ".....KZXZK.",
    ".....KZZZK.",
    ".....KZZK..",
    ".....KZZK..",
    ".....KZK...",
    "......K...."
  ] };

  const loop = { x: 14, y: 24, rows: [
    "......KK....",
    "...KKKQQK...",
    "..KQZZZQK...",
    "..KQXZZQQK..",
    "..KQXXZZQK..",
    "...KXXXZQK..",
    "...KQXXZZK..",
    "...KQXXXZQK.",
    "...KQXXZQQK.",
    "..KQXXXZQQK.",
    "..KQXXZQQK..",
    ".KQXXXZQQK..",
    ".KQXXZQQK...",
    "KQXXXZQQK...",
    "KQXXXZQK....",
    "KQZXXZQK....",
    ".KQXXZQK....",
    ".KQZXXQK....",
    ".KQZXXXQK...",
    ".KQQZXXZQK..",
    "..KQQZZXQQK.",
    "...KQQZZZQQK",
    "....KQQQZZQK",
    ".....KKQQZQK",
    ".......KQZQK",
    ".......KZQQK",
    "......KQZQQK",
    "......KQQQK.",
    ".....KQQQK..",
    ".....KQKK...",
    "......K....."
  ] };

  const right = { x: 28, y: 21, rows: [
    "....KKKKK.....",
    "...KZZZZZK....",
    "...KZXXXZK....",
    "...KZXXXZK....",
    "...KZXXXZK....",
    "...KZXXXZK....",
    "...KZXXXZK....",
    "...KZCXXZK....",
    "...KZXCXZZK...",
    "....KZCXXZK...",
    "....KZXCXZZK..",
    ".....KZCXXZK..",
    "......KZCXZK..",
    "......KZCXXZK.",
    ".......KZCXZK.",
    ".......KZXXXZK",
    "......KZXXXXZK",
    "......KZXXXZZK",
    "......KZXXXZK.",
    ".....KZXCXZZK.",
    ".....KZCXXZK..",
    "....KZXCXZZK..",
    "...KZXCXXZK...",
    "..KZXCXXZZK...",
    ".KZXXXXZZK....",
    ".KZXXZZZK.....",
    ".KZXZZKK......",
    "KZZZZK........",
    "KZZZK.........",
    "KZKK..........",
    ".K............"
  ] };

  const frill = { x: 20, y: 23, rows: [
    "...KK........",
    "..KSSKKKK....",
    "..KSAAASSKK..",
    "..KSACCCCASK.",
    "..KSAACCCASK.",
    "...KSACCCASK.",
    "...KSAACCCSK.",
    "...KSAACCCASK",
    "...KSACCCCASK",
    "..KSAACCCCASK",
    "..KSACCCCAASK",
    ".KSAACCCCASK.",
    ".KSACCCCAASK.",
    "KSAACCCCASK..",
    "KSAACCCASK...",
    ".KSACCCAASK..",
    ".KSACCCCASK..",
    ".KSSACCCAASK.",
    "..KSSAACAASK.",
    "...KSSSAAAASK",
    "....KKSSAASSK",
    ".....KSSAASK.",
    ".....KSAASSK.",
    "....KSSASSK..",
    "....KSSSSK...",
    "....KSSKK....",
    ".....KK......"
  ] };

  const bell = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKQQQQQQQQQQQQQKKKKK..............",
    ".............KKKKQQQQQQQZZZZZZZQQQQQKKKKK............",
    "...........KKKKQQZZZXXXXXXzzzzzzzXQQQQKKKK...........",
    ".........KKKKKQZZZXzzzWWWWWWWzzzzzzXZZQQKKK..........",
    "........KKKKQQZZXzzzzzWWWWWWWzzzzzzzzXZZQKKK.........",
    ".......KKKQQZZWWWzzzzzzzzzzzzzzzzzzzzzzXZQKKK........",
    "......KKKQQZWWWWWWWzzzzzzzzzzzzzzzzzzzzzzZQKKK.......",
    "......KKQQZWWWWWWWWWCCCCCXXXXCCCCCzzzzzzzzZQKKK......",
    ".....KKKQZXzWWWWWWWCCCCCCCCCCCCCCCCCzzzzzzZZQKKK.....",
    ".....KKQQZXWzzWWWCCCXXXXXCCCCXXXXXCCCzzCCCzZZQKKK....",
    "....KKKQZXWWWzzzXCCXXXXXXXCCXXXXXXXCCzzCCCzXZQQKK....",
    "...KKKQZXWWWWWzXXCCCXXXXXCCCCXXXXXCCCXzCCCzzXZQKKK...",
    "...KKQZXXzWWWzXXXXCCCCCCCCCCCCCCCCCCXXXCCCzzXZQQKK...",
    "..KKKQZXXzzWzzXXXXXXCCCCCXXXXCCCCCXXXXXzzzzzzXZQKKK..",
    "..KKQZXXzzzzzzXXXXCCCCCCCCCCCCCCCCCCXXXzzzzzXXZQQKK..",
    "..KKQZXXzzzzzzzXXCCCXXXXXCCCCXXXXXCCCXzzzzzXXXZQQKKK.",
    ".KKKQZXzzzzzzzzzXCCXXXXXXXCCXXXXXXXCCXXzzzXXXXZZQQKK.",
    ".KKQZXXXXzzzzzzzzCCCXXXXXCCCCXXXXXCCCXXXXXXXXXXZQQKK.",
    ".KKQZXXXXXXXXzzzzzCCCCCCCCCCCCCCCCCCXXXXXXXXXXXZZQKK.",
    ".KKQZXXXXXXXXXXzzzXXCCCCCXXXXCCCCCXXXXXXXXXXXXXZZQKK.",
    "KKKZXXXCCXXXCCXXXXXXXXXCCXXXXXXZZZCCCCCCXXXXXXXZZQKKK",
    "KKQZXCCXXXXXXXCCZZZZCCCXXXXZZZZZZZZZZXXXXXXZZZZZZQQKK",
    "KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQKK",
    "KKQQQQZZZZZZQQZZZZZZZZZQQZZZZZZZZZQQZZZZZZZQQQZZZQQKK",
    "KKKKQQQQZZQQQQQZZZZZZQQQQQQQZZZQQQQQQQZZZQQQQQQQQQQKK",
    ".KKKKKKQQQQQQKKQQZZQQQQQQQQQQQQQQKQQQQQQQQKQQQQQQQKKK",
    "...KKKKKKQQKKKKKQQQQQQKKKQQQQQQKKKKKQQQQQKKKKQQQKKKK.",
    "......KKKKKKKKKKKKQQKKKKKKKQQKKKKKKKKKQKKKKKKKKKKKK..",
    "........KKKK...KKKKKKKK.KKKKKKKK...KKKKKKK..KKKKK....",
    ".................KKKK.....KKKK.......KKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const squeeze = pulse(t, 5, 14, 16, 30);
    const rise = pulse(t, 7, 20, 21, 45);
    const dx = Math.round(1.35 * Math.sin(phase));
    const dy = -Math.round(4 * rise);
    stretch(inner, 24, 24, 1 - squeeze * .16, 1, dx, dy);
    [loop, right, left, frill].forEach((leg, index) => {
      bend(leg, (j, y) => dx + (y - 24) * .11 * Math.sin(y * .19 - phase * 2 + index * 1.5), dy);
    });
    stretch(bell, 24, 24, 1 - .13 * squeeze, 1 + .08 * squeeze, dx, dy);
    return canvas;
  };
})();
return jellyfish_16bit;
},
function(){
const crab_16bit = (() => {
  // カニ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192a", W: "#fffefd", M: "#99222b", E: "#cb2f25",
    R: "#ff502e", P: "#ff9377", H: "#733828", T: "#ff983f",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const shell = { x: 8, y: 6, rows: [
    "..........KKKKK.......KKKKK..........",
    "........KKKKKKKKK...KKKKKKKKK........",
    ".......KKKKRRRKKKK.KKKKRRRKKKK.......",
    "......KKKRRFFFRRKKKKKRRFFFRRKKK......",
    "......KKRRFFKKKRRKKKRRFFKKKRRKK......",
    ".....KKKRFFKKWWKRKKKRFFKKWWKRKKK.....",
    ".....KKRFFFKKWWKFRKRFFFKKWWKFRKK.....",
    ".....KKRFFFKKKKKFRRRFFFKKKKKFRKK.....",
    ".....KKRFFFKKKKKFRRRFFFKKKKKFRKK.....",
    ".....KKERFFKHHHKRETERFFKHHHKREKK.....",
    "....KKKRRRFFKKKRRTTTRRFFKKKRRRKKK....",
    "...KKKRRERRFFFRRETTTERRFFFRRETRKKK...",
    "..KKKRIIIEERRREEETTTEEERRREEETRRKKK..",
    ".KKKRRIIIEEEEEEERRRRREEEEEEETTRRRKKK.",
    ".KKERRRTTTTEEETRRRRRRRREEERRTTRRREKK.",
    ".KKERRRRPPPPPRRRRRRRRRRRRRRRPPPPREKK.",
    "KKKRRRRRPPPPPRRRRHHRRRRRHHRRPPPPRRKKK",
    "KKERRRRRRRRRRRRRRHHHHRHHHHRRRRRRRREKK",
    "KKERRRRRRRRRRRRRRRHHHHHHHRRRRRRRRREKK",
    "KKEERRRRRRRRRRRRRRRRHHHRRRRRRRRRREEKK",
    "KKMERPRRRRRRRRRRRRRRRRRRRRRRRRPPREMKK",
    "KKMERPPPRRRRRRRRRRRRRRRRRRRRPPPPREMKK",
    "KKKEERPPPPRRRRRRRRRRRRRRRPPPPPPREEKKK",
    ".KKMEEPPPPPPPPPPRRRRRRRPPPPPPPPEEMKK.",
    ".KKKMEEPPPPPPPPPPPPPPPPPPPPPPPEEMKKK.",
    "..KKMMEPPPPPPPPPPPPPPPPPPIIIPPEMMKK..",
    "..KKKMMEPIIIIIPPPPPPPIIIIIIPPEMMKKK..",
    "...KKKMMMEPIIIIIIIIIIIIIIIIPMMMKKK...",
    "....KKKKMMMEPIIIIIIIIIIIIIMMMKKKK....",
    ".....KKKKMMMMMMIIIIIIPPPMMMMKKKK.....",
    ".......KKKKMMMMMMMMMMMMMMMKKKK.......",
    "........KKKKKKKMMMMMMMKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKK.............."
  ] };

  const limbs0 = { x: 0, y: 14, rows: [
    "........KKK...........",
    ".......KRRRK..........",
    "......KMRRRRK.........",
    "......KMRRRRMK........",
    "......KMMRRRRK........",
    "......KMMRRRRRK.......",
    "......KMMMRRRRMK......",
    ".......KMMMRRRRK......",
    ".......KMMMRRRRMKK....",
    "......KKKMMMRRRRMMK...",
    "...KKKRRRRMMRRRRMMK...",
    "..KEERRRRRMMMRRRMMK...",
    "..KTEEEMMMMMMMMMMMMK..",
    ".KETEEMMMMMMMMMMMMMK..",
    ".KTEEEMMMRRRMMMMMMMK..",
    "KETEEKEERRRRMMMMMMMMK.",
    "KEEEKKTEEEMMMMMMMRMMK.",
    ".KEEKETEEMMMMMRRRMMMK.",
    ".KEKKTEEEMMMRRRMMMMMMK",
    "..KKETEEKEERRMMMMMMMMK",
    "...KEEEKKTEEEMMMMRMMMK",
    "....KEEKETEEMMMMMMMMMK",
    "....KEKKTEEEMMMRMMMMK.",
    ".....KKETEEKEERMMMMK..",
    "......KEEEKKTEEEMMKK..",
    ".......KEEKETEEMMKMMK.",
    ".......KEKKTEEEMMMKK..",
    "........KKETEEKKKK....",
    ".........KEEEK........",
    "..........KEEK........",
    "..........KEK.........",
    "...........K.........."
  ] };

  const pinch0 = { x: -3, y: -1, rows: [
    ".......KKK...........",
    "......KKKKK..........",
    ".....KKKMKK..........",
    "....KKKMMKK..........",
    "...KKKMRMKKK.........",
    "..KKKMRRMMKK.........",
    ".KKKMRRPMMKKKK.......",
    ".KKMRPPPMMKKKKKK.....",
    ".KKMRPPPMMRREKKKK....",
    ".KKMRPPRMRRRRRRKKK...",
    "KKKMRPPRMRRRRRRRKKK..",
    "KKMRPPPMRRRRRRRRRKKK.",
    "KKMRPPWWWRRRRRRRREKK.",
    "KKMRPPWWWPRRRRRRRRKKK",
    "KKMRPPPPPPPRRRRRRREKK",
    "KKERRPPPPPRRRRRRRREKK",
    "KKEERRPPPRRRRRRRREEKK",
    "KKMERRRRRRRRRRRRREMKK",
    "KKKEERRRRRRRRRRREEKKK",
    ".KKMEERRTTTTTTREEMKK.",
    ".KKKMEEEERRREEEEMKKK.",
    "..KKKMEEEEEEEEEMKKK..",
    "...KKKMMEEEEEMMKKK...",
    "....KKKKMMMMMKKKK....",
    ".....KKKKKKKKKKK.....",
    ".......KKKKKKK......."
  ] };

  const claw0 = { x: 6, y: 2, rows: [
    "..K........",
    ".KMKK......",
    ".KMMMKK....",
    ".KMRMMMK...",
    "..KRRRMMK..",
    "..KMRRRMK..",
    "..KMRTTRMK.",
    "..KMRTTRMK.",
    ".KMRRTTTRMK",
    ".KMRRRTTRMK",
    "KMRRRRTTMMK",
    "KMMMMRRRMK.",
    ".KKKKMMMMK.",
    ".....KKKK.."
  ] };

  const limbs1 = { x: 31, y: 14, rows: [
    "...........KKK........",
    "..........KRRRK.......",
    ".........KRRRRMK......",
    "........KMRRRRMK......",
    "........KRRRRMMK......",
    ".......KRRRRRMMK......",
    "......KMRRRRMMMK......",
    "......KRRRRMMMK.......",
    "....KKMRRRRMMMK.......",
    "...KMMRRRRMMMKKK......",
    "...KMMRRRRMMRRRRKKK...",
    "...KMMRRRMMMRRRRREEK..",
    "..KMMMMMMMMMMMMEEETK..",
    "..KMMMMMMMMMMMMMEETEK.",
    "..KMMMMMMMRRRMMMEEETK.",
    ".KMMMMMMMMRRRREEKEETEK",
    ".KMMRMMMMMMMEEETKKEEEK",
    ".KMMMRRRMMMMMEETEKEEK.",
    "KMMMMMMRRRMMMEEETKKEK.",
    "KMMMMMMMMRREEKEETEKK..",
    "KMMMRMMMMEEETKKEEEK...",
    "KMMMMMMMMMEETEKEEK....",
    ".KMMMMRMMMEEETKKEK....",
    "..KMMMMREEKEETEKK.....",
    "..KKMMEEETKKEEEK......",
    ".KMMKMMEETEKEEK.......",
    "..KKMMMEEETKKEK.......",
    "....KKKKEETEKK........",
    "........KEEEK.........",
    "........KEEK..........",
    ".........KEK..........",
    "..........K..........."
  ] };

  const pinch1 = { x: 35, y: -1, rows: [
    "...........KKK.......",
    "..........KKKKK......",
    "..........KKMKKK.....",
    "..........KKMMKKK....",
    ".........KKKMRMKKK...",
    ".........KKMMRRMKKK..",
    ".......KKKKMMPRRMKKK.",
    ".....KKKKKKMMPPPRMKK.",
    "....KKKKERRMMPPPRMKK.",
    "...KKKRRRRRRMRPPRMKK.",
    "..KKKRRRRRRRMRPPRMKKK",
    ".KKKRRRRRRRRRMPPPRMKK",
    ".KKERRRRRRRRWWWPPRMKK",
    "KKKRRRRRRRRPWWWPPRMKK",
    "KKERRRRRRRPPPPPPPRMKK",
    "KKERRRRRRRRPPPPPRREKK",
    "KKEERRRRRRRRPPPRREEKK",
    "KKMERRRRRRRRRRRRREMKK",
    "KKKEERRRRRRRRRRREEKKK",
    ".KKMEERTTTTTTRREEMKK.",
    ".KKKMEEEERRREEEEMKKK.",
    "..KKKMEEEEEEEEEMKKK..",
    "...KKKMMEEEEEMMKKK...",
    "....KKKKMMMMMKKKK....",
    ".....KKKKKKKKKKK.....",
    ".......KKKKKKK......."
  ] };

  const claw1 = { x: 36, y: 2, rows: [
    "........K..",
    "......KKMK.",
    "....KKMMMK.",
    "...KMMMRMK.",
    "..KMMRRRK..",
    "..KMRRRMK..",
    ".KMRTTRMK..",
    ".KMRTTRMK..",
    "KMRTTTRRMK.",
    "KMRTTRRRMK.",
    "KMMTTRRRRMK",
    ".KMRRRMMMMK",
    ".KMMMMKKKK.",
    "..KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const first = pulse(t, 3, 9, 11, 15), second = pulse(t, 21, 27, 29, 33);
    paint(limbs0);
    paint(limbs1);
    paint(pinch0, 0, -Math.round(2 * first));
    paint(pinch1, 0, -Math.round(2 * second));
    bend(claw0, (j, y) => (12 - y) * (.5 * first + .08), -Math.round(first));
    bend(claw1, (j, y) => (12 - y) * (-.08 - .5 * second), -Math.round(second));
    paint(shell);
    return canvas;
  };
})();
return crab_16bit;
}
]);
