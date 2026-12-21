window.pixelBatch("1101-16bit",[
function(){
const goat_plain_16bit = (() => {
  // ヤギ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#9993ae",
    A: "#bbbdd7", C: "#ebeefa", W: "#fffefa", H: "#77422d",
    J: "#a95c31", O: "#d58a4e", T: "#f5b671", F: "#fff3cc",
    p: "#ffbfa5"
  };

  const flock = { x: -2, y: 13, rows: [
    "..................................KKK.......",
    "................................KKKKKK......",
    "..............................KKKKKAKK......",
    ".KKKKKKK.......KKKKKKKKKKK...KKKKAAAKKK.....",
    "KKKKKKKKK..KKKKKKKKKKKKKKKKKKKKAAAAAAKK.....",
    "KKSSSSSKKKKKKKKKWWWWWWWASKKKKKAAACCCCKKK....",
    "KKSWWWWSKKKKWWWWWWWWWWWWWWWACCCCCCCCCAKK....",
    "KKSSWWWWSKWWWWWWWWWWWWWWWWWWCCCCCCCCCAKK....",
    "KKKSWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAKKK...",
    ".KKSSWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAKK...",
    ".KKSSWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAKKK..",
    ".KKSSSWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAKK..",
    ".KKKSSWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAKK..",
    "..KKKCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAKK..",
    "...KKCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAKKK..",
    "...KKCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAKK...",
    "...KKACWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAKKK...",
    "...KKKCWWWWWWWWWWWWWWWWWCCCCCCCCCCAACAKK....",
    "....KKAWWWWWSSSSWWWWWWWWAACCCCCCCCAAABKK....",
    "....KKAWWWWWSSSSWWWWWWWCAACCCCCCCAAAAAKKK...",
    "....KKKWWWWWCCAACCCCCCCCAACCCCCCCAAAAABKK...",
    ".....KKWWWAAAAAACCCCCCCCWAACAAACCAAAAABKK...",
    ".....KKWAAAAAAACCCCCCCCCWAACAAAAAAAAAABKK...",
    ".....KKWWAAAAAAACCCCCCCAWAAAAASSSAAAAABKK...",
    ".....KKWWAAAAASAAAAAAAAAWWAAACSSBAAAAABKK...",
    ".....KKWWWAACSSSSAAAAAAAWWACCCSSBAAAAABKK...",
    "....KKKWWWCCCSSSSSSSSSSSWWWCCCSSBAAAAABKK...",
    "....KKSWWWCCCSSBAASSSSSSWWWCCCSSBAAAAABKKK..",
    "....KKSWWWCCSSKBAAAABBKKWWWCCSSSBAAAAABBKKK.",
    "...KKKDDDDDCSSKBAABBBKKKCCDDDSSS.KABBBBDDKKK",
    "..KKKDDBBBBDSKKKBDBBBK.KCBBBDDSK.KDBBBBDDDKK",
    "..KKDDDBBBBDDK.KBDDDDK.KDBBBDDDK.KDDDDDDDDKK",
    "..KKDDDDDDDDDK.KBBDDDK.KDDDDDDDK.KBDDDDDDKKK",
    "..KKKDDDDDDDSK..KKKKKK.KSDDDDDSK.KKKKKKKKKK.",
    "...KKKDDDDDKKK..KKKKKK.KKKDDDKKK.KKKKKKKKK..",
    "....KKKKKKKKKK.........KKKKKKKKK............",
    ".....KKKKKKK.............KKKKK.............."
  ] };

  const beard = { x: 34, y: 24, rows: [
    "...KKKKKKKKKKK.",
    "..KKKKKKKKKKKKK",
    "..KKSSSSSSSSSKK",
    ".KKKCCCCCCCCSKK",
    ".KKSCCCCCCCCSKK",
    "KKKSWWWWWCCCSKK",
    "KKSSWWWWWCCCSKK",
    "KKSSWWWWCCCCSKK",
    "KKSSWWWWCCCCSKK",
    "KKKSCWWWSCCSSKK",
    ".KKSCWWCSSSSKKK",
    ".KKSSCWCSSSSKK.",
    ".KKKSCCSKKSKKK.",
    "..KKKSCSKKKKK..",
    "...KKSSKKKKK...",
    "...KKKSKK......",
    "....KKKKK......",
    ".....KKK......."
  ] };

  const head = { x: 10, y: -2, rows: [
    ".........KKKK................................",
    ".......KKKKKKKKKK.KKKKKK.....................",
    ".....KKKKKHHKKKKKKKKKKKKKKKKK................",
    "....KKKKHHHHHHHHKKKHHHHKKKKKKK...............",
    "....KKHHHJJJTTJHHHKKHHHHHHHHKKK..............",
    "....KKKKHHJJJTTTTHHKKKHHHHHHHKKK.............",
    ".....KKKKKHHJJTTHTJHKKKKHOOHHHKKK............",
    ".......KKKKHHJJHTTTJHKKKKHOOOOHKKK...........",
    ".........KKKKHHJJTTTJHKKKKHOOOOHKKK..........",
    "..........KKKKHHJJTTTHHKKKHHTOOHHKK..........",
    "............KKKHHJTTHTHKKKKAAOOOHKK..........",
    ".....KKKKK...KKHHJJHTWAHWWWWWAAOHKKKKKKKKKKK.",
    "...KKKKKKKKK.KKKHHHTWWWWAWWWWWWAAKKKKKKKKKKKK",
    ".KKKKKSSSKKKKKKKHHWWWWWWWWWWWWWWWASSSSSSSSSKK",
    "KKKKSSCCCCSKKKKKKWWWWWWWWWWWWWWWWWWSSSSCCSKKK",
    "KKSCCCCCCCCCSSKSAAWWWWAWWWWWWAAWWWAWCCCCSSKK.",
    "KKKSCCpppppCCCSSCAAAWAAAAWWAWAAAAAAWCCCSSKKK.",
    ".KKSSCCpppppCCCCWWAAAAWAAAAWWWAAAAAAWCSSSKK..",
    ".KKKSSCCppppppCSWWAAAWWWAWWWWWWWWWWWWCSSKKK..",
    "..KKSSSCCCpppppSWWWAWWWWWWWWWWWWWWWWWWSKKK...",
    "..KKKKSSSCCCCCSSWWWWWWWWWWWWWWWWWWWWWWCKK....",
    "...KKKKKSSSCCSSSWWWWWWWWWWWWWWWWWWWWWWCKK....",
    ".....KKKKKSSSSCWWWWWWWWWWWWWWWWFFFFFWWCKKK...",
    ".......KKKKKSSCWWWWWWWWWWWWWFFFFFFFFFFFKKKK..",
    ".........KKKSSCCWWWWWWWWWWFFFFFFFFFFFFFFFKKK.",
    "..........KKSSSCWWWWWWWWWFFFFFFFFFFFFHHHHFKKK",
    "..........KKKSSCCWpppWWWFFFFFFFFFFFFFHHHHFFKK",
    "...........KKSSSpppppppWFFFFFFFFFFFFFFHHFFFKK",
    "...........KKSSSCCpppWWWFFFFFFFFFFFFFFFFFFFKK",
    "...........KKKSSSCCCWWWWAFFFFFFFFFFFFFFFFFAKK",
    "............KKKSSSCCCWWWWAFFFFFFFHHFFFHFFAKKK",
    ".............KKSSSSCCCCCWAAAFFFFFFFHHHFAAAKK.",
    ".............KKKKSSSSCCCCCAAAAAFFFFFAAAAAKKK.",
    "..............KKKKSSSSSSCCCCAAAAAAAAAAAKKKK..",
    "................KKKKSSSSSSSSSSSAAAAAKKKKKK...",
    ".................KKKKKKSSSSSKKKKKKKKKKKK.....",
    "...................KKKKKKKKKKKKKKKKKK........",
    "......................KKKKKKK................"
  ] };

  const eye = { x: 31, y: 17, rows: [
    "..KKKK.",
    "KKKKWWK",
    ".KKKWWK",
    ".KKKKKK",
    ".KKKKKK",
    ".KJJJJK",
    "..KKKK."
  ] };

  const happy = { x: 31, y: 19, rows: [
    "...DD...",
    ".DDDDDD.",
    "DDDDDDDD",
    "DD....DD"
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
    const t = frame % 52;
    const nod = pulse(t, 6, 16, 20, 33);
    const y = -Math.round(2.5 * nod);
    paint(flock);
    bend(beard, (j, row) => 2 + (row - 26) * Math.sin(t * Math.PI / 13) * .18, y + 4);
    paint(head, 0, y);
    paint(nod > .78 || t === 43 ? happy : eye, 0, y);
    return canvas;
  };
})();
return goat_plain_16bit;
},
function(){
const donkey_16bit = (() => {
  // ロバ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#302636", B: "#554958", S: "#837987",
    A: "#a99da2", C: "#e0d3c7", W: "#fff4de", H: "#77422d",
    p: "#fa9b86"
  };

  const tail = { x: -2, y: 27, rows: [
    "...........KKK.",
    ".........KKDDDK",
    ".......KKDDDDDK",
    "......KDDDDDDDK",
    ".....KDDDDDDDK.",
    "....KBBDDDDKK..",
    "....KBBDDKK....",
    "....KBBKK......",
    "....KBBK.......",
    "...KKBBK.......",
    "..KKKKBK.......",
    "..KKDKKKK......",
    ".KKKDDKKKK.....",
    ".KKKDDDKKK.....",
    ".KKDDDDKKK.....",
    ".KKDDDDKKK.....",
    "KKKKDDKKKK.....",
    "KKKKKDKKKK.....",
    "KKKKKKKKK......",
    ".KKKKKKK.......",
    "...KKKK........",
    "...KKK.........",
    "....K.........."
  ] };

  const body = { x: 3, y: 9, rows: [
    ".........................KKK............",
    "........................KKKKK...........",
    ".......................KKKDKKK..........",
    "...................KKKKKKDDDKKK.........",
    "..................KKKKKKKDDDDKKK........",
    "..................KKDDDDDDSDDDKK........",
    "..................KKDDDDDSSSDDKK........",
    "................KKKKKDDDDSSSSDKKK.......",
    "...............KKKKKKDDDSSSSSSDKK.......",
    "...............KKDDDDDDDSSSSSSSKKK......",
    "..............KKKKDDDDDSSSSSSSSSKKK.....",
    ".............KKKKKDDDDSSSSSSSSSSSKKK....",
    "..........KKKKKDDDDDDDSSSSSSSSSSSSKK....",
    "........KKKKKKKSDDDDDSSSSSSSSSSSSSKK....",
    "......KKKKKSSAAADDDDSSSSSSSSSSSSSKKK....",
    ".....KKKKAAAAAAAADDDSSBBBBBBBBBSSKK.....",
    "....KKKAAAAAAAAAAADSSSBBBBBBBBBSSKK.....",
    "...KKKAAAAAAAAAAAADSSSBBBBBBBBBSSKKK....",
    "..KKKAAAAAAAAAAAAASSSSBBBBBBBBBSBBKK....",
    "..KKSAAAAAAAAAAAAAASSSBBBBBBBBBSDBKKK...",
    ".KKKSAAAAAAAAAAAAAASSSSBBBBBBBSSDBBKK...",
    ".KKSSSAAAAAAAAAAAAAASSSBBBBBBBSSDSBKKK..",
    ".KKSSAAAAAAAAAAAAAAAASSBBBBBBBSSSSBBKK..",
    ".KKSSAASSAAAAAAAAAAAASSBBBBBBBSSSSBBKK..",
    ".KKBSAASSSSSSAAAAASSSSSBBBBBBBSSSBBBKK..",
    ".KKKSAASSSSSSSSSSSSSSASSBBBBBSSSSBBKKK..",
    ".KKSSAAASSSSSSSSSSSSCAASSBBBBSSSBBBKK...",
    ".KKSSSAASSSSCCCSSSCCCAAAAASBSSSBBBDKK...",
    ".KKSSSAASSSSCCCCCCCCCAAAAASSSSBBBBDKK...",
    ".KKKSSAASSSSCCCCCCCCCAAAASSSSBBBBBDKK...",
    "..KKSSAASSSSSSCCCCCCCAAAASSSBBBBBBDKK...",
    "..KKKSAASSSBBBBSCCCCCAAAASSSBBBBBBDKK...",
    "...KKSSSSSKKBBBBBBBBBAAAASSKKDBBBBDKK...",
    "...KKSSSSSKKDBBBBBBBBAAAASSKKDBBBBDKK...",
    "..KKKSSSSSKKDBBBBDKKKAAAASSKKDBBBBDKK...",
    "..KKCCCCCCKKDBBBBK.KKCCCCCCKKDBBBBDKK...",
    "..KKCCCCCCK.KKBBBK.KKCCCCCCSK.KBBBDKKK..",
    ".KKKDDDDCCK.KKDDDK.KKCDDDDCSK.KDDDDDKKK.",
    "KKKDDBBBBSK.KKDDDK.KKDBBBBDSK.KDDDDDDKKK",
    "KKDDDBBBBDK.KKDDDK.KDDBBBBDDK.KDDDDDDDKK",
    "KKDDDDDDDDK.KKDDDK.KDDDDDDDDK.KDDDDDDKKK",
    "KKKDDDDDDKK.KKDDDK.KKDDDDDDKK.KKDDDDKKK.",
    ".KKKDDDDKKK.KKKKKK.KKKDDDDKKK.KKKKKKKK..",
    "..KKKKKKKK...KKKKK..KKKKKKKK...KKKKKK...",
    "...KKKKKK............KKKKKK............."
  ] };

  const farEar = { x: 34, y: -2, rows: [
    ".......KKKK....",
    "......KKKKKKKK.",
    ".....KKKBBKKKKK",
    "....KKKBBSBBBKK",
    "....KKBBSSSSBKK",
    "...KKKBSSSpSBKK",
    "..KKKBBSSppSBKK",
    ".KKKBBSSpppSBKK",
    ".KKBBSSpppSSBKK",
    ".KKBSSSpppSSBKK",
    ".KKBSSSpppSBBKK",
    ".KKBSSSppSSBKKK",
    ".KKBSSpppSBBKK.",
    "KKKBSSppSSBKKK.",
    "KKBBSSppSBBKK..",
    "KKBBSSpSSBKKK..",
    "KKBBSSSSBBKK...",
    "KKBBSSSSBKKK...",
    "KKBBSSSBBKK....",
    "KKBBBSSBKKK....",
    "KKKKKKKKKK.....",
    ".KKKKKKKK......"
  ] };

  const nearEar = { x: 17, y: -2, rows: [
    "..KKKKKKK.........",
    ".KKKKKKKKK........",
    ".KKBBBBBKKK.......",
    ".KKBSSSSBKKK......",
    "KKKBSAAAABKKK.....",
    "KKBSSAAAAABKKK....",
    "KKBSSSAAAASBKKK...",
    "KKBSSppppAASBKK...",
    "KKBBSSppppASBKKK..",
    "KKKBSSppppAASBKK..",
    ".KKBSSSppppSSBKK..",
    ".KKKBSSSpppSSBKKK.",
    "..KKBSSSppppSBBKK.",
    "..KKKBSSSpppSSBKK.",
    "...KKBBSSppppSBKK.",
    "...KKKBBSSppSSBKK.",
    "....KKKBBSSSSBBKKK",
    ".....KKKBBSSSBBBKK",
    "......KKKBBSBBBBKK",
    ".......KKKBBBBBBKK",
    "........KKKBBBBBKK",
    ".........KKKKKKKKK",
    "..........KKKKKKK."
  ] };

  const head = { x: 23, y: 8, rows: [
    "............KKK..................",
    "...KKKK....KKKKK.................",
    "..KKKKKKKKKKKDKKKKKKK............",
    "..KKDDKKKKKKDDDKKKKKKK...........",
    "..KKDDDDKKDDBBDKKKDDKKK..........",
    "..KKDDDDBBBBBBDDDDDDDKK..........",
    "..KKDDBBBBBBBDDDDDDDDKKK.........",
    ".KKKDDBBBBBBBDDDDDDDDDKK.........",
    ".KKDDDDBBBBDDDDDDDDDDDKKK........",
    "KKKDDDDBBDDDDDDDDAACDDDKK........",
    "KKDDDDDDDDDDADDDAAACCCBKKK.......",
    "KKKBDDDDDDAAAADAAACCCCCBKK.......",
    ".KKBSSDDAKKKKAAAAACCCCCBKKK......",
    "KKKSSSSSKKKWWKAAAACCCCCCBKK......",
    "KKBSSSSSKKKWWKAAACCCCCCCBKK......",
    "KKBSSSSSKKKKKKAAACCCCCCCBKKK.....",
    "KKBSSSSSKKKKKKAACCCACWWWCBKKKK...",
    "KKBSSSSSKHHHHKAAAAWWWWWWWWWKKKK..",
    "KKBBSSSSSKKKKSAACWWBWWWWWWWWCKKK.",
    "KKKBSpppSSSSSSACWWBBBWWWWWDDDCKK.",
    ".KKBpppppSSSSAACWWWBWWWWWDDDDDKKK",
    ".KKKBpppSSSSSACCWWWWWWWWWWDDDCCKK",
    "..KKBBSSSSSSAACCCWWWWWWWWWWWCCCKK",
    "..KKKBBSSSSSAACCCCWWWWWWWWWCCCCKK",
    "...KKKKBBSSSAAACCCCCCWWWCCCCCCAKK",
    "....KKKKBBBSSAACCCCCCCCCCCHCCCKKK",
    "......KKKBBBBAAACCCCCHHHHHCCCAKK.",
    ".......KKKKBBBAAAACCCCCCCCCAAKKK.",
    "........KKKKKBBAAAAACCCCCAAAKKK..",
    "..........KKKKKKAAAAAAAAAAAKKK...",
    "............KKKKKKKAAAAAKKKKK....",
    "...............KKKKKKKKKKKKK.....",
    "..................KKKKKKK........"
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
    const t = frame % 56;
    const a = pulse(t, 3, 8, 10, 16), b = pulse(t, 16, 22, 23, 29);
    const swing = Math.sin(t * Math.PI / 28);
    bend(tail, (j, y) => Math.max(y - 31, 0) * swing * .17);
    paint(body);
    bend(farEar, (j, y) => b * (16 - y) * .3, Math.round(2 * b));
    bend(nearEar, (j, y) => -a * (16 - y) * .36, Math.round(3 * a));
    paint(head);
    return canvas;
  };
})();
return donkey_16bit;
},
function(){
const camel_16bit = (() => {
  // ラクダ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", W: "#fffef8", P: "#ff956e",
    H: "#733b29", J: "#aa562f", O: "#d78240", T: "#efa958",
    I: "#ffda92", F: "#ffebba"
  };

  const caravan = { x: -4, y: 6, rows: [
    ".......................KKK...............",
    "......................KKKKK..............",
    ".................KKKKKKKOKKKK............",
    "................KKKKKKKKOOKKKK...........",
    ".............KKKKKOOOOOOTOOOKKK..........",
    "............KKKKKOTTTTTTTTOOOKKK.........",
    "............KKOKKTIIIIITTTTTOOKKK........",
    "............KKOOTIIIIIIITTTTTOOKK........",
    "............KKOOTIIIIIIIIITTTTOKKK.......",
    "...........KKKOTIIIIIIIIIIITTTTOKKK......",
    "..........KKKOOTIIIIITTIIIITTTTOOKK......",
    ".........KKKOOTIIIIITTTTTIITTTTTOKKKK....",
    "........KKKOTTIIIIITTTTTTTTTTTTTOOKKKK...",
    "........KKOTTIIIIITTTTTTTTTTTTTTTOOOKKK..",
    ".......KKKOTIIIIITTTTTTTTTTTTTTTTOOOOKK..",
    ".......KKOTIIIITTTTTTTTTTTTTTTTTTOOOOKK..",
    ".......KKOIITTTTTTTTTTTTTTTTTTTTTTOOOKKK.",
    "......KKKOTTTTTTTTTTTTTTTTTTTTTTTTOOOOKK.",
    "......KKOTTTIITTTTTTTTTTTTTTTTTTTTOOOOKK.",
    "......KKOTIIIITTTTTTTTTTTTTTTTTTTOOOOOKK.",
    ".....KKKTIIIITTTOTTTTTTTTTTTTTTOOOOOOOKKK",
    "....KKKOTIITTTTTOTTTTTTTTTTTTOTTTOOOOOOKK",
    "...KKKHOOTTTTTTTOTTTTTTTTTTTTTTTTOOOOOOKK",
    "...KKHHOOTTTTTTTTTTTTTTTTTTTTTTTTOOIOOOKK",
    "...KKHHOOTTTTTTOIITTTTTTTTTTTTTTOOOIOOOKK",
    "...KKHHOOTTTTTTOIIIITTTTTTTTTTTTOOOOOOKKK",
    "...KKHHKOOTTTTOOIIIIIIIIIIITTTTTOOOOOOKK.",
    "..KKKHHKOOTTTTOOIIIIIIIIIIITTTTTOOOOOKKK.",
    "..KKHDHKKOTTTOOOOIIIIIIIIIITTTTOOOOOOKK..",
    "..KKHDDKKOTTOOOOOOOOIIIIIIITTTTOOOOKKKK..",
    "..KKDDDDOTTTOOOOOOOOOOOOIIITTTTOOOKKKK...",
    ".KKKDDDDOTTOOOKKKKKKKKOOOOOTTTOOOOKK.....",
    ".KKDDDDOTTTOOOKKKKKKKKKKKKKTTTOOOKKK.....",
    "KKKDDDDOTTTOOKKK.....KKKKKKTTOOOOKK......",
    "KKDDDDDOTTTOOKK..........KKTTOOOKKK......",
    "KKDDDDDOTTTOOKK..........KKTTOOOKK.......",
    "KKKDDDKOTTTOOKK..........KKTTOOOKK.......",
    ".KKKDKKOTTTOOKKK.........KKTTOOOKK.......",
    "..KKKKKKTTTOOOKK.........KKTTTOOKKK......",
    "...KKKKKTTTOOOKK.........KKTTTOOOKK......",
    "......KKTTTOOOKK.........KKTTTOOOKK......",
    ".....KKKHJJJJHKKK.......KKKHJJJJHKKK.....",
    ".....KKHHJJJJHHKK.......KKHHJJJJHHKK.....",
    ".....KKHHHHHHHHKK.......KKHHHHHHHHKK.....",
    ".....KKHHHHHHHHKK.......KKHHHHHHHHKK.....",
    ".....KKKHHHHHHKKK.......KKKHHHHHHKKK.....",
    "......KKKKKKKKKK.........KKKKKKKKKK......",
    ".......KKKKKKKK...........KKKKKKKK......."
  ] };

  const feet = { x: 10, y: 24, rows: [
    "........................KKK.....",
    ".......................KKKKK....",
    ".KKKKKKKKK............KKKJKK....",
    "KKKKKKKKKKK.........KKKKJJKK....",
    "KKJJJJJJJKK........KKKKJJJKK....",
    "KKJJJJJJJKK.......KKKJJJJJKK....",
    "KKKJJJJJJKK......KKKJJJJJJKK....",
    ".KKJJJJJJKK......KKJJJJJJJKK....",
    ".KKKJJJJJKK......KKJJJJJJJKK....",
    "..KKJJJJJKK......KKKJJJJJJKK....",
    "..KKKJJJJKK.......KKJJJJJJKK....",
    "...KKJJJJKK.......KKJJJJJJKK....",
    "...KKJJJJKK.......KKKJJJJJKK....",
    "..KKKJJJJKK........KKJJJJJKK....",
    "..KKJJJJKKK........KKJJJJJKK....",
    "..KKJJJJKK.........KKKJJJJKK....",
    "..KKJJJKKK..........KKJJJJKK....",
    "..KKJJJKK...........KKJJJJKK....",
    "..KKJJJKK...........KKJJJJKK....",
    "..KKJJJKKK..........KKJJJJKK....",
    "..KKJJJJKK..........KKJJJJKKKK..",
    "..KKJJJJKKK.........KKKJJJKKKKK.",
    "..KKJJJJHKKK........KKKHJJJHHKKK",
    "..KKHHHHHHKK........KKHHHHHHHHKK",
    "..KKHHHHHHKK........KKHHHHHHHHKK",
    "..KKJHHHHJKK........KKKHHHHHHKKK",
    "..KKKKKKKKKK.........KKKKKKKKKK.",
    "...KKKKKKKK...........KKKKKKKK.."
  ] };

  const neck = { x: 25, y: 7, rows: [
    "......KKKKK........",
    ".....KKKKKKKKKK....",
    ".....KKJJJKKKKKK...",
    "....KKKJJJJJOJKK...",
    "....KKJJJJOOOJKK...",
    "....KKJJTOOOOJKK...",
    "...KKKOOTTTOOJKK...",
    "...KKJOOTTTTTJKKK..",
    "...KKJOTTTTTTJJKK..",
    "...KKJOTTTTTTJJKK..",
    "...KKJOTTTTTIJJKK..",
    "...KKJJTTTTTIJJKK..",
    "...KKKJTTTTTIIJKK..",
    "...KKKJTTTTTIIJKKK.",
    "....KKJTTTTTIIIJKK.",
    "....JJOTTTTTIIIJKK.",
    "....OOOTTTTTIIIIKKK",
    "....TTTTTTTIIIIIJKK",
    "....TTTTTTTIIIIIJKK",
    "....TTTTTTTIIIIIJKK",
    "....TTTTTTTIIIIJKKK",
    "....TTTTTTTIIIIJKK.",
    "....TTTTTTTIIIIJKK.",
    "....TTTTTIIIIIJJKK.",
    "....TTTIIIIIIOJKKK.",
    "..JOOIIIIIIIOJJKK..",
    "..JJOOOOIIIOJJKKK..",
    "KKJJOOOOOOJJJKKK...",
    "KKKKJJJJJJJKKKK....",
    ".KKKKKKKJJKKKK.....",
    "...KKKKKKKKK.......",
    ".......KKKK........"
  ] };

  const head = { x: 24, y: -3, rows: [
    "........KKKKK..KKKK............",
    ".......KKKKKKKKKKKKK...........",
    ".KKKKKKKKOOOKKKKOOKKK..........",
    "KKKKKKKKKKOOOOOOOOOKKKK........",
    "KKJTTJJJKKOOOOIIIIIOKKKK.......",
    "KKJTTTTTJOOIIIIIIIIIOTKKK......",
    "KKKJTTTTOOIIIIIIIIIIOOTKKK.....",
    ".KKJTTTTOOIIIIIOOOIIITTTKK.....",
    ".KKKJJJOOIIIIOTTTTTTTTTTKKKK...",
    "..KKJJOOIIITTTTTTTTTTTTTTKKKK..",
    "..KKKKTJJJJTTTTTTTTTTTTTTTTKKK.",
    "...KKKTTTTTTTTTTTTTIIFFFTTTTKK.",
    "....KKTTTTTTTTTTTIFFFFFFFFFTKKK",
    "....KKOTTTTTTTTTIFFFFFFFFHHFTKK",
    "....KKOTTPPPTTTIFFFFFFFFFHHFFKK",
    "....KKKTPPPPPTIIFFFFFFFFFFFFFKK",
    ".....KKOTPPPTTIIFFFFFFFFFFFFFKK",
    ".....KKKOTTTTTIIIFFHHFFFFHHFIKK",
    "......KKOOOTTTTIIIFFFHHHHFFITKK",
    "......KKKOOOOTTTIIIIIFFFIIITKKK",
    ".......KKKKOOOOOTIIIIIIIIITKKK.",
    "........KKKKKOOOOOKIIIIITKKKK..",
    "..........KKKKKKKKKKKKKKKKKK...",
    "............KKKKKKKKKKKKKK....."
  ] };

  const look = { x: 34, y: 5, rows: [
    "D......",
    ".DDDDK.",
    "..KKWWK",
    "..KKWWK",
    "..KKKKK",
    "..KHHHK",
    "...KKK."
  ] };

  const lash = { x: 34, y: 8, rows: [
    "K......",
    ".K...KK",
    "..KKK.."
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
    const t = frame % 64;
    const reach = pulse(t, 9, 23, 32, 49);
    const dx = Math.round(3 * reach), dy = Math.round(2 * reach);
    paint(feet);
    paint(caravan);
    bend(neck, (j, y) => reach * Math.max(0, 31 - y) * .18);
    paint(head, dx, dy);
    paint(t === 6 || (t >= 28 && t < 31) ? lash : look, dx, dy);
    return canvas;
  };
})();
return camel_16bit;
},
function(){
const gorilla_16bit = (() => {
  // ゴリラ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1423", D: "#312435", B: "#4c3a48", S: "#806470",
    A: "#ac8990", C: "#dfbfbc", W: "#fffefd", O: "#ca7026"
  };

  const legs = { x: -2, y: 15, rows: [
    ".........KKKKKKKKK......................................",
    ".......KKKKKKKKKKKKK....................................",
    "......KKKKBBBBBKDKKKKK..........KKKKKKKKKKKKKK..........",
    ".....KKKBSSSSSBBBDDKKKKK.......KKKKKKKKKKKKKKKK.........",
    "....KKKSSSSSSSSSBBDDDKKKKK.....KKDDDDDDDDDDDDKK.........",
    "...KKKSSSSSSSSSSSBBDDDDKKKKK...KKDDDDDDDDDDDDKKK........",
    "..KKKSSSSSSSSSSSSSBBDDDDDKKKK..KKDDDDDDDDDDDDDKK........",
    "..KKSSSSSSSSSSSSSSSBBDDDDDDKKK.KKDDDDDDDDDDDDDKKK.......",
    ".KKKSSSSSSSSSSSSSSSBBDDDDDDDKK.KKDDDDDDDDDDDDDDKK.......",
    ".KKSSSSSSSSSSSSSSSSSBBDDDDDDKK.KKDDDDDDDDDDDDDDKKK......",
    ".KKSSSSSSSSSSSSSSSSSBBDDDDDDKK.KKDDDDDDDDDDBDDDDKK......",
    "KKKSSSSSSSSSSSSSSSSSBBDDDDDDKK.KKKDDDDDDDDDBBDDDKKK.....",
    "KKDSSSSSSSSSSSSSSSSSBBDDDDDDKK..KKDDDDDDDDBBBBDDDKK.....",
    "KKDSSSSSSSSSSSSSSSSSBBDDDDDDKK..KKDDDDDDDDBBBBDDDKKK....",
    "KKDSSSSSSSSSSSSSSSSSBBDDDDDDKK..KKDDDDDDDBBBBBBDDDKK....",
    "KKDSSSSSSSSSSSSSSSSSBBDDDDDDKK..KKDDDDDDDBBBBBBBDDKK....",
    "KKDBSSSSSSSSSSSSDDDBBBDDDDDKKK.KKKDDDDDDBBBBBBBBDDKK....",
    "KKKBSSSSSSDDDDDDDDDBBBDDDDKKK.KKKKDDDDDDBBBBBBBBDDKK....",
    ".KKDBSSDDDDDDDDDDDBBBDDDDKKK.KKKKKDDDDDDBBBBBBBBDDKK....",
    ".KKDBBSDDDDDDDDDDDBBBDDKKKK..KKKKKKDDDDDBBBBBBBBDDKK....",
    ".KKKDBDDDDDDDDDDDBBBDDKKKK...KKKKKKDDDDDDBBBBBBDDKKK....",
    "..KKDDDDDDDDDDDDDBBDDKKK.....KKKKKKKDDDDDBBBBBBDDKK.....",
    "..KKKDDDDDDDDDDDBBDDDKK......KKKKKKKKDDDDBBBBBBDDKKK....",
    "..KKKDDDDDDDDDDDBDDDDKKKK....KKKKKKKKDDDDDBBBBBDDKKKKK..",
    "..KKDDDDDDDDDDDDDDDDDDKKKK...KKKKKKKKKDDDSSSSSSSSSDKKKK.",
    ".KKKDDDDDDDDDDDDDBBBBBBBKKKKKKKKKKKKKKDDSSSSSSSSSSSDDKK.",
    ".KKDDDDDDDDDDDDBBBBBBBBBBKKKKKKKKKKKKKDSSSSSSSSSSSSSDKK.",
    ".KKDDDBBBSSSSSSBBBBDBBDBBBDDKK.KKKKKKKDSSBBBDBBBDBBSDKKK",
    ".KKDDBBBBSDSSDSBBDBDBBDBBDDDKK..KKKKKDDSSBBBDBBBDBBSDDKK",
    ".KKKDBBBBBDBBDBBBDBDBBDBDDDDKK.....KKDDDSBBBDBBBDBBDDDKK",
    "..KKDDBBBBDBBDBBDDDDDDDDDDDDKK.....KKDDDDBBBDBBBDBBDDDKK",
    "..KKDDDDDDDDDDDDDDKKKKKKKKKKKK.....KKKDDDDDDDDDDDDDDDKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.......KKKKDDDDDDDDDDDKKKK.",
    "...KKKKKKKKKKKKKKKK..................KKKKKKKKKKKKKKKKK..",
    ".......................................KKKKKKKKKKKKK...."
  ] };

  const back = { x: -1, y: 3, rows: [
    "..................KKKKKKKKK................",
    "................KKKKKKKKKKKKKK.............",
    "..............KKKKKDBBBBBDKKKKKK...........",
    "............KKKKKBBBBBBBBBBBDKKKK..........",
    "..........KKKKKDBBSSSBBBBBBBBDDKKKK........",
    ".........KKKKDBSSSSSSSSSBBBBBBBDKKKK.......",
    "........KKKDDBSSSSSSSSSSSBBBBBBBDDKKKK.....",
    ".......KKKDDBSSSSSSSSSSSSSBBBBBBDDDKKKK....",
    ".......KKDDABSSSSSSSBSSSSSBBBBBBBDDDDKKKK..",
    "......KKKDACBSSSSSBBSSBBBBBBBBBBBDDDDDKKKK.",
    ".....KKKDACBBBSSSBBBBBBBBBBBBBBBBBDDDDDDKKK",
    "....KKKDACCBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK",
    "....KKDBACCBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK",
    "...KKKBACCDBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK",
    "..KKKBACCCDBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKK",
    "..KKDACCAADDBBBBBBBBBBBBBBBBBBBBBDDDDDDDDKK",
    "..KKBAAAAADDBBBBBBBBBBBBBBBBBBBBBDDDDDDDKKK",
    ".KKKAAAAAADDDBBBBBBBBBBBBBBBBBBBDDDDDDDDKK.",
    ".KKDAAAAAASDDBBBBBBBBBBBBBBBBBBBDDDDDDDDKK.",
    ".KKDAAAAASSDDDBBBBBBBBBBBBBBBBBDDDDDDDDDKK.",
    ".KKAAAAASSSDDDDDBBBBBBBBBBBBBDDDDDDDDDDDKK.",
    "KKKAAASSSSSSDDDDDBBBBBBBBBBBDDDDDDDDDDDDKK.",
    "KKDDSSSSSSSSDDDDDDDDBBBBBDDDDDDDDDDDDDDDKK.",
    "KKSSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDSSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDSSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    ".KKKSSSSSSSSSSSBDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKKSSDSSSSSSBBBBDDDDDDDDDDDBDDDDDDDDDKK..",
    "...KKKKDDSSSSSBBBBBBBDDDDDBBBBDDDDDDDDKKK..",
    "....KKKKDDSSSBBBBBBBBBBBBBBBBBDDDDDDDDKK...",
    "......KKKKDSDDDDBBBBBBBBBBBBDDDDDDDDDKKK...",
    ".......KKKKKDDDDDDDDBBBBDDDDDDDDDDDDKKK....",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "...........KKKKKKDDDDDDDDDDDDDDDDDDKK......",
    ".............KKKKKKKKKKKKKDDDDDDDDKKK......",
    "................KKKKKKKKKKKKKKKKKKKK.......",
    ".........................KKKKKKKKKK........"
  ] };

  const arm = { x: 10, y: 17, rows: [
    ".............K...........",
    "..K..........K...........",
    ".KSSSSSSSSBBBDK..........",
    ".KSSSSSSSBBBBDDK.........",
    ".KSSSSSBBBBBBBDDK........",
    ".KSSSSSBBBBBBBDDDK.......",
    ".KSSSSSBBBBBBBBDDDK......",
    ".KSSSSBBBBBBBBBDDDDK.....",
    "KDSSSSBBBBBBBBBBDDDK.....",
    "KDDBSSBBBBBBBBBBDDK......",
    ".KDDBBBBBBBBBBBDDDK......",
    ".KDDDBBBBBBBBBBDDDK......",
    "..KDDDBBBBBBBBDDDDK......",
    "..KDDDBBSSBBBBDDDK.......",
    "...KDDBSSSSSBDDDDK.......",
    "...KDBBSSSSSSSBDDDKK.....",
    "...KDBSSSSSSBBBBBDDDK....",
    "...KDSSSSBBBBBBBBBDDDK...",
    "...KDSSSBBBBBBBBBBDDDDK..",
    "..KDDDSSBBBBBBBBBBDDDDK..",
    "..KDDDSSBBBBBBBBBBDDDDK..",
    "..KDDDDSBBBBBBBBBDDDDK...",
    "...KDDDSBDDDDDDDDDDDDK...",
    "...KDDDDDBBSSSSSSSSSSDK..",
    "....KDDDBBAAAASSAAAASSDK.",
    "....KDDBBSAAAASSAAAASSSDK",
    ".....KDBBSSSSSSSSSSSSSSDK",
    ".....KDBBSSSDDSSSDDSSSSDK",
    ".....KDBBBSSDDSSSDDSSSBDK",
    ".....KDDBBBSDDSSSDDSSBDDK",
    "......KDDBBBDDBBBDDBBDDK.",
    ".......KDDDDDDDDDDDDDDK..",
    "........KDDDDDDDDDDDDK...",
    ".........KKKKKKKKKKKK...."
  ] };

  const crown = { x: 15, y: -2, rows: [
    "..............KKKKKKK.................",
    "...........KKKKKKKKKKKKKK.............",
    ".........KKKKKKBBBBBKKKKKK............",
    "........KKKKBBBBBBBBBBBBKKK...........",
    ".......KKKBBBBBSSSSSSSBBBKKK..........",
    "......KKKBBBBBSSSSSSSSSBBBKKK.........",
    ".....KKKBBBBBSSSSSSSSSSSBBBKKK........",
    "....KKKBBBBBSSSSSSBBBSSSSBBBKKK.......",
    "....KKDBBBBSSSSSBBBAAAAABBBBDKK.......",
    "...KKKBBBBBBBBBBAAAAAAAAAAABBKKK......",
    "...KKDBBBBBBBBAAAAAASSSSSAAAADKK......",
    "...KKBBBBBBBBADDASSSSSSSSSSSDAKKKK....",
    "..KKKBDDDBBBADDDDDDSSSSSSSDDDDDKKKK...",
    ".KKKDDDDDDDDDDDDDDDDDDSSDDDDDDDDDKK...",
    ".KKDDDSSSDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    ".KKDDSSSSSDASDDDDDDDDDDDDDDDDDSSSKK...",
    "KKKDSSSSBSAASSSSSDDDDDDDDDDDSSSSSKKK..",
    "KKDSSSSBBDASSSSSSSSSDDDDDSSSSSSSSSKK..",
    "KKDSSSBBBDASSSSSSSSSSSBSSSSSSSSSSSKK..",
    "KKDSSSBBBDDSSSSSSSBSSBBBBBBBBBSSSSKK..",
    "KKKDSSBBBDDASSSSBBSSBBBBBBBBBBBSSDKK..",
    ".KKDDSSBBDDASSSBBSSSBBBKKBBBKKBDSSKKK.",
    ".KKDDDSSBDDDASBBSSSSDBBKKKBKKKDDSSSKKK",
    ".KKKDDDDDDDDDABSSSSSSDDDKKDKKDDSSSSSKK",
    "..KKKKDDDDDDDBBSSSSSSSDDDDDDDDSSSSSSKK",
    "...KKKKKKDDDDBBSSSSSSSSSSSSSSSSSSSSSKK",
    ".....KKKKKDDDBBBSSSSDSSSSSSSSSSSSSSBKK",
    "........KKKKDDBBBSSSSDDDDDDDDDSSSSBKKK",
    ".........KKKKKBBBBSSSSSSSSSSSSSSSBBKK.",
    "...........KKKKBBBBSSSSSSSSSSSSSBBKKK.",
    ".............KKKBBBBBBBSSSSSBBBBBKKK..",
    "..............KKKKBBBBBBBBBBBBBKKKK...",
    "...............KKKKKKKBBBBBKKKKKKK....",
    ".................KKKKKKKKKKKKKKK......",
    ".....................KKKKKKK.........."
  ] };

  const eyes = { x: 29, y: 13, rows: [
    ".KKK.........KK.",
    "KKWWK.......KWWK",
    "KKWWK.......KWWK",
    "KKKKK.......KOOK",
    "KOOOK........KK.",
    ".KKK............"
  ] };

  const closed = { x: 28, y: 16, rows: [
    "KKKK.........KKKKK",
    "KKKKKKK......KKKKK",
    "...KKKK..........."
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
    const t = frame % 48;
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(1.6 * breath);
    paint(legs);
    paint(back, 0, y);
    stretch(arm, 18, 49, 1, 1 - y / 32);
    paint(crown, 0, Math.round(1.25 * breath));
    paint(t >= 29 && t < 32 ? closed : eyes, 0, Math.round(1.25 * breath));
    return canvas;
  };
})();
return gorilla_16bit;
},
function(){
const kangaroo_plain_16bit = (() => {
  // カンガルー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", W: "#fffef8", P: "#ff956e",
    H: "#733b29", J: "#9f5127", O: "#c86e37", T: "#f29c4f",
    I: "#fdd590", F: "#fff0c6", p: "#ffac92"
  };

  const rudder = { x: -4, y: 30, rows: [
    "..............................KKKK...",
    "............................KKKKKKK..",
    ".........................KKKKKKHHKK..",
    ".......................KKKKKKHHHHKK..",
    "......................KKKKHHHHHHHKKK.",
    ".....................KKKHOHHHHHHHHKK.",
    ".....................KKHOOOHHHHHHHKK.",
    "....................KKKOOOOOOHHHHHKK.",
    "...................KKKHOOOOOOOHHHHKK.",
    "...................KKHOOOOOOOHHHHHKK.",
    ".................KKKKOTOOOOOOHHHHHKKK",
    "................KKKKTTTOOOOOHHHHHHHKK",
    "..............KKKKOTTTOOOOOHHHHHHHHKK",
    "............KKKKKOTTTTOOOOHHHHHHHHHKK",
    ".........KKKKKKHTTTTTOOOOOHHHHHHHHKKK",
    "....KKKKKKKKKHTTTTTOOOOOOHHHHHHHKKKK.",
    ".KKKKKKKKKHHTTTTTOOOOOOHHHHHHHKKKKK..",
    "KKKKKHHHOOTTTTOOOOOHHHHHHHHHKKKKK....",
    "KKHHHHOOOOOOOOOHHHHHHHHHHHKKKKK......",
    "KKKHHHHHHHHHHHHHHHHHHHKKKKKKK........",
    ".KKKHHHHHHHHHHHHKKKKKKKKKKK..........",
    "..KKKKKKKKKKKKKKKKKKKKK..............",
    "...KKKKKKKKKKKKKK...................."
  ] };

  const hind = { x: 23, y: 31, rows: [
    ".KKKKKKKK....................",
    "KKKKKKKKKKKKKKKK.............",
    "KKJJJJJJKKKKKKKKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKJJJJJJJJJJJJJKK............",
    "KKKJJJJJJJJJJJJKK............",
    ".KKJJJJJJJJJJJKKK............",
    ".KKJJJJJJJJJJKKK.............",
    ".KKJJJJJJJJJKKK..............",
    ".KKJJJJJJJJKKK...............",
    ".KKJJJJJJJKKKKKKKKKKKKKKK....",
    ".KKJJJJJJJJJKKKKKKKKKKKKKKK..",
    ".KKJJJJJJJJJJJJJJJJJJJJJKKKK.",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJKKK",
    "..KKKKJJJJJJJJJJJJJJHHHHHHJKK",
    "...KKKKJJJJJJJJJJJJJHHHHHHJKK",
    ".....KKKKJJJJJJJJJJJHHHHHHJKK",
    "......KKKKKKKKKKKKKKKKKKKKKKK",
    "........KKKKKKKKKKKKKKKKKKKK."
  ] };

  const body = { x: 17, y: 15, rows: [
    "..............KKKKKKKKKKK.......",
    ".............KKKKKKKKKKKKK......",
    "............KKKJJJJJJJJJKK......",
    "............KKJOOOOJJJJJKK......",
    "...........KKKJOOOOOOOIOKK......",
    "...........KKJOTTTOOOOIOKK......",
    "..........KKKJTTTTTTTIIIKK......",
    "..........KKJOTTTTTTOIIIKKK.....",
    ".........KKKJTTTTTTTIIIIIKK.....",
    ".........KKJOTTTTTTOIIIFIKKK....",
    "........KKKJTTTTTTTOIHHFIIKKK...",
    ".......KKKJOTTTTTTOIIHOOHIKKKKK.",
    "......KKKJOTTTTTTTOIIHOOOOOHKKKK",
    ".....KKKJOTTTTTTTOIIFHHOOOOOOHKK",
    "....KKKJJTTTTTTTTOIFFHHOOOOOOHKK",
    "...KKKJJOTTTTTTTOIIFFHHOOOOOOHKK",
    "..KKKJJOTTTTTTTTIIFFFHHHHHOOHHKK",
    "..KKJJOTTTTTTTIIIFFFFFFFHHOOHKKK",
    "..KKJOTTTTTTTIIIIFFFFFFIHHHOHKK.",
    ".KKKJOTTTTTTIIIIIIFFFFFIKHHHHKK.",
    ".KKJOTTTTTTTIIIIIIFFFFIKKHHHHKK.",
    ".KKJTTTTTTTOIIIIIIFFFFIKKHHKKKK.",
    ".KKOOOOTTTOOIIIIIIFFFIIKKKKKKK..",
    "KKKOOOOOOOOOIIIIIIIFFIKKKKKK....",
    "KKOOOOOOOOOOOIIIIIIFIIKK........",
    "KKJOOOOOOOOOOIIIIIIIIKKK........",
    "KKKJJOOOOOOOOIIIIIIIIKK.........",
    ".KKJJJJOOOOOOIIIIIIIJKK.........",
    ".KKKJJJJJJJJOIIIIIIIJKK.........",
    "..KKJJJJJJJJJIIIIIIJKKK.........",
    "..KKKJJJJJJJJJJJJJJKKK..........",
    "...KKKKJJJJJJJJJJJJKK...........",
    "....KKKKKKKJJJJJJJKKK...........",
    "......KKKKKKKKKJJKKK............",
    "..........KKKKKKKKK.............",
    "..............KKKK.............."
  ] };

  const leg = { x: 14, y: 31, rows: [
    "......OOTTTOOOOJKKKK.........",
    ".....TTTTTTTTTOOJJKKK........",
    "...KTTTTTTTTTTTOOJJKK........",
    ".KKOTTTTTTTTTTTOOOJKKK.......",
    "KKKTTTTTTTTTTTTTOOJJKK.......",
    "KKOTTTTTTTTTTTTTOOOJKKK......",
    "KKOTTTTTTTTTTTTTOOOJJKK......",
    "KKOOTTTTTTTTTTTOOOOJJKK......",
    "KKJOTTTTTOOTTOOOOOJJJKK......",
    "KKJOOOOTTTTTTOOOOOJJJKK......",
    "KKJJOTTTTTTTOOOOOJJJJKK......",
    "KKKJJOTTTTTTOOOOJJJJKKK......",
    ".KKJJOOTTTTOOOOJJJJJKK.......",
    ".KKKJJOOTTTOOOJJJJJKKK.......",
    "..KKJJJTTTOOOJJJJJJKK........",
    "..KKKJTTTOOOOJJJJJKKK........",
    "..KKKOTTOOOOJJJJKKKK.........",
    ".KKKOTTOOOOJJJKKKKKKKKK......",
    ".KKOTTTOOOOOOKKKKKKKKKKKKK...",
    ".KKKOTTTOOOOOOOOOOOHHHKKKKK..",
    "..KKOOOTTTTTOOOOOOOHHHHHHKKK.",
    "..KKKOOOOTTTTTOOOOOOHHHHHHKK.",
    "...KKKKOOOOOOOOOOOOOHHHHHHKKK",
    "....KKKKKOOOOOOOOOOOHHHHHHHKK",
    "......KKKKKKKKKKKKKKKKKKKKKKK",
    "........KKKKKKKKKKKKKKKKKKKK."
  ] };

  const paw = { x: 26, y: 25, rows: [
    ".....KK.........",
    "....KTJKK.......",
    "...KJTTTJKK.....",
    "...KTTTTTTJK....",
    "..KJTTTTTJK.....",
    ".KJTTTTTJJK.....",
    ".KJTTTTTJK......",
    "KJTTTTTJJJKKKK..",
    "KJTTTTTTTJJJJJK.",
    ".KTTTTTTTTTTTJK.",
    ".KJJJJTTTTTTTJK.",
    "..KKKKJJJJTHHHHK",
    "......KKKJJHHHHK",
    ".........KJHHHHK",
    ".........KJJJKK.",
    "..........KKK..."
  ] };

  const ears = { x: 22, y: -4, rows: [
    "..KKK...................KKK...",
    ".KKKKK.................KKKKK..",
    ".KKJKKKK..............KKKJKKK.",
    ".KKJJKKKK............KKKJTJKK.",
    "KKKTJJJKKK..........KKKJTTJKKK",
    "KKJTTJJJKKK.........KKJJTTJJKK",
    "KKJTTTTJJKKK.......KKKJTTTJJKK",
    "KKJJTTTTJJKKK.....KKKJTTTTJKKK",
    "KKJJTpTTTJJKK....KKKJTTTTTJKK.",
    "KKKJTppTTTJKKK...KKJJTTTTTJKK.",
    ".KKJTTpppTJJKKK.KKKJTTTTTJKKK.",
    ".KKKJTppppTJJKK.KKJJTTTTTJKK..",
    "..KKJTTpppTTJKKKKKJTTTTTJJKK..",
    "..KKKTTTppTTJJKKKKJTTTTTJKKK..",
    "...KKJTTTpTTJJKKKKJTTTTJJKK...",
    "...KKKJJTTTJJJKKKJTTTTJJKKK...",
    "....KKKJJJTJJJKKKJTTJJJKKK....",
    ".....KKKJJJJJJJKKJJJJJKKK.....",
    "......KKKKJJJJJKJJJJJKKK......",
    ".......KKKKJJKKKJJJKKKK.......",
    ".........KKKKKKKKKKKKK........",
    "..........KKKK.KKKKK.........."
  ] };

  const face = { x: 26, y: 5, rows: [
    ".........KKKKKKK..............",
    "......KKKKKKKKKKKKK...........",
    ".....KKKKKTTTTTKKKKK..........",
    "...KKKKTTIIIIIITTTKKKK........",
    "..KKKKTIIIIIIITTTTTKKKK.......",
    "..KKOTIIIIIITTTTTTTTOKK.......",
    ".KKKTTTTTTTTTTTTTTTTTKKK......",
    ".KKOTTTTTTTKKKTTTTTTTOKK......",
    "KKKTTTTTTTKKWWKTTTTTTTKKK.....",
    "KKOTTTTTTTKKWWKTTTTTTTOKKKKK..",
    "KKOTTTTTTTKKKKKTTTTITTOKKKKKK.",
    "KKOOTTTTTTKHHHKTTIIIITTTDDDKKK",
    "KKJOTTTTTTTKKKTIIIIFFFFDDDDDKK",
    "KKKOOTTPPPTTTIIIFFFFFFFDDDDDKK",
    ".KKJOOPPPPPIIIIIFFFFFFFFDDDTKK",
    ".KKJOOIPPPIIIIIIIFFFFFFFFIIKKK",
    ".KKKJJOIIIIIIIIIIFHFFFHHIITKK.",
    "..KKKJJOOIIIIIIIIIIHHHFIIITKK.",
    "...KKKJJJJOIIIIIIIIIIIIITTKKK.",
    "....KKKJJJJJTTTIIIIIITTTKKKK..",
    ".....KKKKKJJJJJKTTTTTTKKKKK...",
    "......KKKKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const load = pulse(t, 3, 8, 9, 12) + pulse(t, 24, 27, 28, 34);
    const jump = Math.max(0, 1 - ((t - 18) / 7) ** 2);
    const y = -Math.round(5 * jump);
    const top = y + Math.round(load * 3);
    const lag = pulse(t, 9, 13, 15, 20) - pulse(t, 24, 27, 29, 36);
    paint(rudder, 0, Math.round(y * .75));
    paint(hind, 1, y);
    paint(body, 0, top);
    stretch(leg, 25, 54, 1, 1 - load * .14, 0, y);
    paint(paw, 0, top - Math.round(2 * jump));
    bend(ears, (j, row) => lag * (row - 14) * .21, top + Math.round(Math.abs(lag) * 2));
    paint(face, 0, top);
    return canvas;
  };
})();
return kangaroo_plain_16bit;
},
function(){
const hippo_plain_16bit = (() => {
  // カバ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231a32", D: "#42304a", B: "#5b4d76", S: "#8278a0",
    A: "#a79bc4", C: "#cfc7e7", W: "#fffefd", M: "#701e40",
    R: "#d35573", P: "#be809c", F: "#fff2ce", p: "#e6a2ba"
  };

  const feet = { x: 10, y: 23, rows: [
    ".....................KKKKKKK...",
    "...KKKKKKK..........KKKKKKKKK..",
    "..KKKKKKKKK........KKKBBBBBKKK.",
    ".KKKBBBBBKKK......KKKBBBBBBBKKK",
    "KKKBBBBBBBKKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBBBBBBBBKK.....KKBBBBBBBBBKK",
    "KKBBDDDDDDBKK.....KKBBDDDDDDBKK",
    "KKKBDDDDDDKKK.....KKKBDDDDDDKKK",
    ".KKKDDDDDDKK.......KKKDDDDDDKK.",
    "..KKKKKKKKKK........KKKKKKKKKK.",
    "...KKKKKKKK..........KKKKKKKK.."
  ] };

  const body = { x: -4, y: 7, rows: [
    "..................KKKKKKKKKK................",
    "..............KKKKKKKKKKKKKKKKKK............",
    "............KKKKKKKSSSSSSSBKKKKKKKK.........",
    "..........KKKKKSSAAAAAAASSSSSSBKKKKK........",
    "........KKKKKSAAAAAACCCAAAASSSSSBBKKKK......",
    ".......KKKKAAACCCAACCCCCAAAAAASSSSBKKKK.....",
    "......KKKSAACCCCCCCACCCAAAAAAAASSSSSBKKK....",
    "...KKKKKSAACCCCCCCCCAAAAAAAAAAAASSSSSBKKK...",
    "..KKKKKSAAAACCCCCCCAAAAAAAAAAAAAASSSSSBKKK..",
    ".KKKBBKSAAAAAACCCAAAAAAAAAAAAAAAASSSSSBBKK..",
    ".KKBBBSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBKKK.",
    "KKKBBBSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBKK.",
    "KKBBBSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBKKK",
    "KKKBBSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBKK",
    ".KKKKSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBKK",
    "..KKKSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBBKK",
    "...KKSSSSAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSBBKK",
    "...KKBSAAAAAAAAAAAAAAAAABBBBBBBBBBBBSSSBBBKK",
    "...KKKSAAAAAASAAAAAAAAAABBBBBBBBBBBBSSSBBKKK",
    "....KKBAAAAAASSSSSSAAAASSBBBBBBBBBBBSSBBBKK.",
    "....KKKAAAAAASSSSSSSSSSSSSSBBBBBBBBBSSBBKKK.",
    ".....KKAAAAAASSSSSSSSSSSSSSSSBBBBBBSSBBBKK..",
    ".....KKAAAAASSSSSSSSSSSSSSSSSSSBBBBSBBBKKK..",
    ".....KKAAAAASSSSSSSSSSSSSSSSSSSBBBBBBBKKK...",
    ".....KKAAAAASSSSSSSSSSSSSSSSSSBBBBBBBKKK....",
    ".....KKAAAAASSSSSSSSSSSSSSSSSSBBBBBKKKK.....",
    "....KKKAAAASSSSSSBBSSSSSSSSSSSBBBBBKKK......",
    "....KKSAAAASSSSSBBBBBBBSSSSSSSBBBBBKK.......",
    "....KKSSAAASSSSSKKKKBBBSSSSSSBBBBBBKK.......",
    "....KKSSAASSBBBBKKKKKKKSSSSSSBBBBBKKK.......",
    "....KKSBBBBBBBBBKKKKKKKBSSSSBBBBBBKK........",
    "....KKSBBBBBBBBBBKK..KKBBSBBBBBBBBKK........",
    "....KKKBCBBBCCBBBKK..KKBBCBBBCCBBBKK........",
    ".....KKCCCBCCCCBBKK..KKKCCCBCCCCBBKK........",
    ".....KKBCBBBCCBBKKK...KKBCBBBCCBBKKK........",
    ".....KKBBBBBBBKKKK....KKBBBBBBBBBKK.........",
    ".....KKKKKKKKKKKK.....KKKKKKKKKKKKK.........",
    "......KKKKKKKKK........KKKKKKKKKKK.........."
  ] };

  const mouth = { x: 27, y: 21, rows: [
    ".........DDDDDDD.........",
    ".....DDDDDDDDDDDDDDD.....",
    "...DDDDDDDDMMMMMDDDDDD...",
    "..DDDDDMMMMMMMMMMMMMDDD..",
    ".DDDDMMMMMMMMMMMMMMMMMDD.",
    "DDDDMMMMMMMMMMMMMMMMMMMDD",
    "DDDMMMMMMMMMMMMMMMMMMMMMD",
    "DDDMMMMMMMMMMMMMMMMMMMMMD",
    ".DDMMMMMMMMMMMMMMMMMMMMM.",
    "..DDMMMMMMMMMMMMMMMMMMM..",
    "...DDMMMMMMMMMMMMMMMMM...",
    ".....DDMMMMMMMMMMMMM.....",
    ".........DDMMMMM........."
  ] };

  const jaw = { x: 27, y: 22, rows: [
    "..........KKKKKKK..........",
    "......KKKKPPPPPPPKKKKKK....",
    "....KKWWWPPPPPPPPPPPWWWK...",
    "...KPCWWWCPPRRRRRPPCWWWK...",
    "..KSPCWWWCRRRRRRRRRCWWWSK..",
    ".KSAPCWWWCRRRRPPPPPCWWWPSK.",
    "KBSSACWWWCRRPPPPPPPCCCCSSBK",
    "KBSSACCCCCRPPPPPPPPCCCCASBK",
    "KBBSSACCCARRPPPPPPPPCCAABBK",
    ".KBBSAAAAAAAAAAAAAAAAAABBK.",
    "..KBBBAAAAAAAAAAAAAAAAABK..",
    "...KBBBBAAAAAAAAAAAAAABK...",
    "....KKBBBBBAAAAAABBBBKK....",
    "......KKKKBBBBBBBKKKK......",
    "..........KKKKKKK.........."
  ] };

  const head = { x: 18, y: -2, rows: [
    ".....KKKKK...........KKKKK.............",
    "...KKKKKKKKK........KKKKKKK............",
    "..KKKKBBBKKKK......KKKAAAKKK...........",
    ".KKKBSSSBBBKKKKKKKKKKAAAAAKKK..........",
    ".KKBSSSSSBBBKKKKKKKKAAAAPAAKKK.........",
    ".KKSSSPSSSBBKSAAAAABAAAPPPABKK.........",
    "KKKSSPPPSSBBAAAAAAABAAPPPPPBKK.........",
    "KKSSPPPPPSSBBCCCAAABBAAPPPBBKK.........",
    "KKSSPPPPPSSCCCCCCCAAABAAPBBKKK.........",
    "KKSSPPPPPSSAACCCAAAAAAABBBKKK..........",
    "KKKSSPPPSAAAAAAAAAAAAAAKKAKKK..........",
    ".KKSSSPAAAKKKAAAAAAAAAKWWKAKKK.........",
    ".KKBSSSSAKKWWKAAAAAAAAKWWKASKK.........",
    ".KKSBSSSAKKWWKAAAAAAAAKBBKAAKKK........",
    "KKKSSABBBKKKKKAAAAAASSSSSSSAKKKKKK.....",
    "KKSSSAAAAKBBBKAAASSSpppppPPSSSKKKKK....",
    "KKSSSAAAAAKKKASSpppppFFFFFFppPPSSKKK...",
    "KKSSSAAAAAAAASpppppppFFFFFFppppPPSKKK..",
    "KKSSSSpppAAASpppppBppppppppppppBPPPKKK.",
    "KKSSpppppppSpppppBBDppppppppppBBDPPPKK.",
    "KKBSSSpppAASppppBBDDDppppppppBBDDDPPKKK",
    "KKKSSSSAAASSpppppBBDppppppppppBBDPPPPKK",
    ".KKSSSSSAASSPpppppBppppppppppppBPPPPPKK",
    ".KKBSSSSSSSSPPpppppppppppppppppPPPPPPKK",
    ".KKKBSSSSSBSSPPPpppppppppppppPPPPPPPBKK",
    "..KKBSSSSSSSSPPPPPPPpppppPPPPPPPPPPPKKK",
    "..KKKBBSSSSBSSPPPPPPPPPPPPPPPPPPPPPBKK.",
    "...KKKBBSSSSBSSDDPPPPPPPPPPPPPPPDDBKKK.",
    "....KKKBBBSSBBSSSDDPPPPPPPPPPPDDSBBKK..",
    ".....KKKBBBBBBBBBSSDDDDDDDDDDDBBBBKKK..",
    "......KKKKBBBBBBBBBBSSSSSSSBBBBBKKKK...",
    ".......KKKKKKBBBBBBBBBBBBBBBBBKKKKK....",
    ".........KKKKKKKKKKKKBBBBBKKKKKKK......",
    "............KKKKKKKKKKKKKKKKKKK........",
    "....................KKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    const gape = pulse(t, 6, 22, 28, 45);
    const up = Math.round(4 * gape);
    paint(feet);
    paint(body);
    stretch(mouth, 39, 27, 1, 1 + .55 * gape);
    paint(jaw, -Math.round(gape), Math.round(5 * gape));
    paint(head, 0, -up);
    return canvas;
  };
})();
return hippo_plain_16bit;
},
function(){
const koala_plain_16bit = (() => {
  // コアラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#535069", S: "#8384a1",
    A: "#adafc6", C: "#dedbed", W: "#fffefa", H: "#77422d",
    p: "#ffa5a0"
  };

  const seat = { x: 3, y: 16, rows: [
    "..................KKKKKKKK..................",
    "...............KKKKKKKKKKKKKK...............",
    ".............KKKKKKSSSSSBKKKKKK.............",
    "...........KKKKKSSSSSSSSSSSBKKKKK...........",
    "..........KKKKSSSSSAAAAASSSSSBKKKK..........",
    ".........KKKSSSSAAAAAAAAAAASSSSBKKK.........",
    "........KKKSSSAAAAAAAAAAAAAAASSSBKKK........",
    "........KKSSSAAAAAAAAAAAAAAAAASSSBKKKK......",
    ".......KKKSSAAAAAAAAAAAAAAAAAAASSBBKKKK.....",
    ".......KKSSAAAAAAAAAAAAAAAAAAAAASSBSBKKK....",
    "......KKKSAAASAAAAAAAAAAAAAAAAAASSSSSSKKK...",
    "......KKSAAAAASBAAAAAAACCCCCAAAABSASSSBKK...",
    "......KKAAAAAAASBAAAACCWWWWWCCAAAAAAASSKKK..",
    ".....KKKAAAAAAASSAACCWWWWWWWWWCBAAAAASSBKK..",
    ".....KKAAAAAAAAASBCWWWWWWWWWWWWBAAAAASSBKK..",
    ".....KKAAAAAAAAASBWWWWWWWWWWWWWAAAAAAASSKKK.",
    "....KKKAAAAAAAAASSWWWWWWWWWWWWBAAAAAAASSBKK.",
    "....KKBAAAAAAAAASSBWWWWWWWWWWWBAAAAAAASSBKK.",
    "....KKBAAAAAAAAASSBWWWWWWWWWWWBSAAAAASSSBKK.",
    "....KKBSAAAAAAASSSBWWWWWWWWWWWBSAAAAASSSBKK.",
    "....KKBSAAAAAAASSSBWWWWWWWWWWWBBAAAAASSBBKK.",
    "....KKBBSAAAAASSSBBWWWWWWWWWWWWBSSASSSSBKKK.",
    "....KKKBSSAAASSSSBWWWWWWWWWWWWWBSSSSSSSBKK..",
    "...KKKKBSAAASSSSSBWWWWWWWWWWWWWBSAAASSBBKK..",
    "..KKKSAAAAAAAAASBBWWWWWWWWWWWWSAAAAAAASKKK..",
    ".KKKSAAAAAABBAAASCWWWWWWWWWWWSAAAABBAAASKKK.",
    "KKKSAAABBAABBABBASCWWWWWWWWWSABBAABBABBASKKK",
    "KKSSAAABBAAAAABBASSCCWWWWWWSSABBAAAAABBASSKK",
    "KKSSAAAAAADDDAAAASSCCCCWWWWSSAAAADDDAAAASSKK",
    "KKSSSAAAADDDDDAASSSCCCCCCCCSSSAADDDDDAASSSKK",
    "KKBSSSAADDDDDDDSSSBSSCCCCCCBSSSDDDDDDDSSSBKK",
    "KKKBSSSSSDDDDDSSSBBBBBBCCCCCBSSSDDDDDSSSBKKK",
    ".KKBBSSSSSDDDSSSBBKKBBBBBKKKBBSSSDDDSSSBBKK.",
    ".KKKBBBBSSSSSBBBBKKKKKKKKKKKKBBBSSSSSBBBKKK.",
    "..KKKKBBBBBBBBBKKKKKKKKKKK.KKKBBBBBBBBBKKK..",
    "...KKKKKBBBBBKKKKK..........KKKKKBBBKKKKK...",
    ".....KKKKKKKKKKK.............KKKKKKKKKKK....",
    ".......KKKKKKK..................KKKKK......."
  ] };

  const left = { x: -3, y: -2, rows: [
    ".........KKKKKKKK.........",
    ".....KKKKKKKKKKKKKK.......",
    "....KKKKKKAAAAASKKKKK.....",
    "....KKAAAAAAAAAAASKKKK....",
    "...KKKAAAAAAAAAAAAASKKK...",
    "...KKAAAAAAACCCAAAAASKKK..",
    "..KKKAAAACCCWWWCCCAASSKK..",
    ".KKKAAAACWWWWWWWWWCAAAKKK.",
    ".KKAAAACWWWCWWWWWWWCAAAKKK",
    ".KKAAACWWWWCCpppWWCCCAAAKK",
    ".KKAAACWWWWpppppppCCCASSKK",
    "KKKAACCWWWpppppppppCCASSKK",
    "KKAAACCCCWpppppppppCWCSSKK",
    "KKKAACCCCpppppppppppWCSSKK",
    ".KKSACWCCpppppppppppWCSSKK",
    ".KKBAACCCpppppppppppCSSBKK",
    ".KKKSACCCCpppppppppCCSSKKK",
    "..KKBACCCCpppppppppCCSBKK.",
    "..KKKSCCCWWpppppppCCSSKKK.",
    "...KKBSSCWWWCpppCCCSSBKK..",
    "...KKKBSSCCCWCCCCCCSBKKK..",
    "....KKKBBSSSCCCCSSBBKKK...",
    ".....KKKKBBSSSSSBBKKKK....",
    "......KKKKKBBBBBKKKKK.....",
    "........KKKKKKKKKKK.......",
    "..........KKKKKKK........."
  ] };

  const right = { x: 31, y: -2, rows: [
    "........KKKKKKK.........",
    "......KKKKKKKKKKK.......",
    "....KKKKKSAAASKKKKK.....",
    "...KKKKAAAAAAAAAKKKK....",
    "..KKKSAAAAAAAAAAASKKK...",
    "..KKSAAAAACCCAAAAASKK...",
    ".KKKAAACCCCCCCCCAAAKKK..",
    ".KKSAACCCCWWWCCCCAASKK..",
    "KKKSACCCWWpppWWCCCASKKK.",
    "KKSAACCWpppppppWCCAASKK.",
    "KKSAACWpppppppppWCAASKK.",
    "KKSACCWpppppppppWCCASKK.",
    "KKSSCWpppppppppppWCAAKKK",
    "KKSSCWpppppppppppWCAAAKK",
    "KKBSAWpppppppppppWAAAKKK",
    "KKKSSCWpppppppppWCAAKKK.",
    ".KKBSCWpppppppppWCAAAKK.",
    ".KKBSSCWpppppppWCAAAAKK.",
    ".KKKBSSCWWpppWWCAAAAAKK.",
    "..KKKBBSSSWWWSSSAAAKKKK.",
    "...KKKBBBSSSSSBBBKKKKK..",
    "....KKKBBBBBBBBBKKKK....",
    ".....KKKKKBBBKKKKK......",
    "......KKKKKKKKKKK.......",
    ".........KKKKK.........."
  ] };

  const mask = { x: 7, y: -2, rows: [
    ".....................KKK..................",
    ".................KKKKKKKKK................",
    ".............KKKKKKKKKAKKKKKKK............",
    "...........KKKKKKKAAAAAAAKKKKKKK..........",
    ".........KKKKKAAAAAAAAAAAAAAAKKKKK........",
    "........KKKKAAAAAAAACAAAAAAAAAAKKKK.......",
    ".......KKKAAAAAAAACCCAAAAAAAAAAAAKKK......",
    "......KKKAAAAAAACCCCAAACCCAAAAAAAAKKK.....",
    ".....KKKAAAAAACCCCCCCCCCCCCAAAAAAAAKKK....",
    "....KKKAAAAAACCCCCCCCCCCCCCCAAAAAAAAKKK...",
    "...KKKAAAAAAAACCCCAAAAAACCCCCAAAAAAAAKKK..",
    "..KKKSAAAAAAAACCAAAAAAAAAAAAAAAAAAAAASKK..",
    "..KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    ".KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASKK.",
    ".KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK.",
    ".KKBAAAAAAAAAAAAAAAAAADDDDAAAAAAAAAAAAAKKK",
    "KKKSAAAAAAAAAAAAAAAAADDBDDDAAAAAAAAAAAASKK",
    "KKBSAAAAAAAAAAAAAAAADDCCCDDDAAAAAAAAAAASKK",
    "KKBSAAAAAAAAAAAAAAAKDBCCCBDDKAAAAAAAAAASKK",
    "KKBSSAAAAAAAAAAAAAAKDDBBBDDDKAAAAAAAAASSKK",
    "KKBSSAAAAAAAAAAAAAAKDDDBDDDDKAAAAAAAAASSKK",
    "KKBBSSAAAAAAAAAAAAAKDDDDDDDDKAAAAAAAASSKKK",
    "KKKBSSAAApppAAAAAAAKDDDDDDDDKAAAAApppSSKK.",
    ".KKBSSSpppppppAAAACKKDDDDDDKKCCAApppppSKK.",
    ".KKBBSpppppppppACCWWKKDDDDKKWWWCpppppppKK.",
    ".KKKBSSpppppppACWWWWWKKKKKKWWWWWWpppppKKK.",
    "..KKBBSSCpppCCCCWWWWWWKKKKWWWWWWWCpppCKK..",
    "..KKKBBSSCCCCCCWWWWWWWWWWWWWWWWWWWCCCKKK..",
    "...KKKBBSCCCCCCCWWWWWWDWWWDWWWWWWCCCCKK...",
    "....KKKBBSCCCCCCWWWWWWWDDDWWWWWWWCCCKKK...",
    ".....KKKBBSCCCCCCCWWWWWWWWWWWWWCCCKKKK....",
    "......KKKBBBSCCCCCCCCCWWWWWCCCCCKKKKK.....",
    ".......KKKKBBBSSCCCCCCCCSSSSSBKKKKK.......",
    "........KKKKKBBBBBSSSSSSSBBBKKKKK.........",
    "..........KKKKKKKBBBBBBBKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKK.............",
    "................KKKKKKKKK................."
  ] };

  const eyes = { x: 17, y: 14, rows: [
    ".KKKK.................KKK.",
    "KKKWWK...............KKWWK",
    "KKKWWK...............KKWWK",
    "KKKKKK...............KKKKK",
    "KKKKKK...............KKKKK",
    "KHHHHK...............KHHHK",
    ".KKKK.................KKK."
  ] };

  const lids = { x: 16, y: 17, rows: [
    "DD....DD..............DD...DD",
    "DDDDDDDD..............DDDDDDD",
    ".DDDDDD................DDDDD.",
    "...DD...................DD..."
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
    const sleep = pulse(t, 12, 21, 32, 42);
    const leftLift = Math.round(2 * Math.sin(t * Math.PI / 15));
    const rightLift = Math.round(2 * Math.sin((t - 2) * Math.PI / 15));
    const y = Math.round(1.5 * sleep);
    paint(seat);
    paint(left, 0, leftLift + y);
    paint(right, 0, rightLift + y);
    paint(mask, 0, y);
    if (sleep > .85) paint(lids, 0, y);
    else stretch(eyes, 29, 19, 1, 1 - sleep, 0, y);
    return canvas;
  };
})();
return koala_plain_16bit;
},
function(){
const riverotter_16bit = (() => {
  // カワウソ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", W: "#fffef8",
    j: "#492338", H: "#662d20", J: "#924224", O: "#bd6434",
    T: "#ef9a55", I: "#ffcc89", F: "#fff0c6", p: "#ffac92"
  };

  const brush = { x: -5, y: 16, rows: [
    ".........................KKK....",
    ".KKK...................KKKKKK...",
    "KKKKKK...............KKKKKHKKK..",
    "KKJKKKK............KKKKKHHJHKK..",
    "KKHJJKKKK.........KKKKHHJJJHKKK.",
    "KKKHJJKKKKK.....KKKKHHJJJJJJHKK.",
    ".KKHHJJJKKKKKKKKKKKJOOJJJJJJHKKK",
    ".KKHHJJJJJKKKKKKKJOOOJJJJJJJHHKK",
    ".KKKHHJJJJOOOOOOOOOOJJJJJJJHHKKK",
    "..KKHHHJJJJOOOOOOOOJJJJJJHHHKKK.",
    "..KKKHHHJJJJJOOOJJJJJJJHHHHKKK..",
    "...KKKKHHHJJJJJJJJJJJHHHHKKKK...",
    "....KKKKHHHHJJJJHHHHHHHHKKKK....",
    "......KKKKHHHHHHHHHHHHKKKK......",
    ".......KKKKKKHHHHHKKKKKKK.......",
    ".........KKKKKKKKKKKKKK.........",
    "............KKKKKKK............."
  ] };

  const far = { x: 21, y: 24, rows: [
    ".....................KKKK...",
    "...KKK..............KHHHHK..",
    "..KHHHK............KHHHHHHK.",
    ".KHHHHHK..........KHHHHHHHHK",
    "KHHHHHHHK.........KHHHHHHHHK",
    "KHHHHHHHK.........KHHHHHHHHK",
    "KHHHHHHHK.........KHHHHHHHHK",
    ".KHHjjjjK.........KHHHHHHHHK",
    "..KHjjjjK.........KHHHHHHHHK",
    "...KKKKK...........KHHHjjjK.",
    "....................KHHjjjK.",
    ".....................KKKKK.."
  ] };

  const longcoat = { x: 10, y: 7, rows: [
    "......................KKKKK...........",
    "...................KKKKKKKKKKKK.......",
    "................KKKKKKKJJJKKKKKKKK....",
    "..............KKKKKKJJJJJJJJJJKKKKK...",
    "..........KKKKKKKJJJJOOOJJJJJJJJJKK...",
    "........KKKKKKKJJJOOOOOOOOJJJJJJJKKK..",
    "......KKKKKJJJOOOOOOOOOOOOOOJJJJJJKK..",
    ".....KKKKJJOOOTTTOOOOOOOOOJJJJJJJJKK..",
    "....KKKJJOOTTTTTOOOOOOJJJJJJJJJJJJKKK.",
    "...KKKJJOOTTTTOOOOJJJJJJJJJJJJJJJIJKK.",
    "..KKKJJOTTTTOOOJJJJJJJJJJJJJJJJIIIJKK.",
    "..KKJJJTTOOOOOJJJJJJJJJJJJJJJJIIIIJKK.",
    ".KKKJJOOOOOOJJJJJJJJJJJJJJJJJIIIIIJKKK",
    ".KKJJOOOHJJHJJJJJJJJJJJJJJJIIIIIIIIJKK",
    ".KKJJJJOOOJJHHHHJJJJJJJJJJIIIIIIFIIJKK",
    ".KKJJOOOOOJJJHHJJJJJJJJJJHIIIIFFFIIJKK",
    ".KKHJOOOJJJJHHHJJJJJJJJJJJJJHHFFFIIHKK",
    ".KKHJJJJJJJJHHJJJJIIIIHJJJJJHHFFIIIKKK",
    ".KKHJJJJJJJHHIIIIIIIIIJJJJJHHHFFIIHKK.",
    ".KKKHJJJJJJHHJIIIIIIIHJJJJJHHHFFIIKKK.",
    "..KKHJJJJJHHJJJIIIIIFHJJJJJHHFFIIHKK..",
    "..KKHJJJJHHJJJJJIIIIIHJJJJJHHIIIIKKK..",
    "..KKHJJJHHHJJJJJJIIIIHHJJJHHHIIKKKK...",
    ".KKKHJHHHHHHHHHHJJJJJHHJJJHHHHKKKK....",
    ".KKHHHHHHKKKHHHHHHHHHHHJJJHHHHKKK.....",
    "KKKHHHHHHHHKKKKKHHHHHHHJJJJHHHHKKK....",
    "KKHHHHHHHHHHHKKKKKKKKHHHHJJHHHHHKK....",
    "KKHHHHjHHjHHHKKKKKKKKKHHHjHHjHHHKK....",
    "KKKHHHjHHjHHHKK.....KKHHHjHHjHHHKK....",
    ".KKKHHjHHjHHHKK.....KKKHHjHHjHHHKK....",
    "..KKKKKKKKKKKKK......KKKKKKKKKKKKK....",
    "...KKKKKKKKKKK........KKKKKKKKKKK....."
  ] };

  const head = { x: 26, y: 0, rows: [
    ".............KKKKKKK............",
    "..........KKKKKKKKKKKKK.........",
    "........KKKKKKOOOOOKKKKKK.......",
    "...KKKKKKKKOOOOOOOOOOOKKKK......",
    "..KKKKKKKJOOTTTTTOOOOOOJKKK.....",
    ".KKKHHHKOOTTTTTTTTTOOOOOOKKK....",
    "KKKHHJHHOOOOTTTTTOOOOOOOOJKKK...",
    "KKHHJJTHHOOOOOOOOOOOOOOOOOJKKK..",
    "KKHJJTTTHOOOOKKKOOOOOOOOKKJJKK..",
    "KKHHJJTHHOOOKKWWKOOOOOOKWWKJKKK.",
    "KKKHHJHHOOOOKKWWKOOOOOOKWWKJJKK.",
    ".KKKHHHOOOOOKKKKKOOOOIIKJJKJJKK.",
    "..KKJJJOOOOOKJJJKOFFFFBBBDFFJKK.",
    "..KKJJJOOpppOKKKFFFFFDBBBDDFFKKK",
    "..KKJJJJpppppOFFFFFFFDDDDDDFFFDD",
    "..KKHJIIIpDDDDFFFFFFFFDKKDFDDDKK",
    "..KKKJJIIIIIFFDDDDFFFFFHKFFFFFKK",
    "...KKHJJIIIIFFFFFFFFFHHFHFFDDKKK",
    "...KKKHJIIIIFFDDDDFFHFFFFHFFFDDD",
    "....KKKHJIDDDDFFFFDFFFFFFFFFIKK.",
    ".....KKKHJIIIIFFDDFFFFFFFFFIKKK.",
    "......KKKHHJIIDDFFFFFFFFFFKKKK..",
    ".......KKKKHHDIIIIFFFFFIKKKKK...",
    "........KKKKKKHHHHHKKKKKKKK.....",
    "..........KKKKKKKKKKKKKKK.......",
    ".............KKKKKKK............"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const sniff = pulse(t, 4, 9, 10, 15) + pulse(t, 15, 19, 21, 28);
    brush.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = brush.x + i;
        const wave = 3 * Math.sin((t - x * .6) * Math.PI / 24);
        const y = brush.y + j + Math.round(wave * Math.max(0, 17 - x) / 17);
        dot(x, y, row[i]);
      }
    });
    paint(far);
    paint(longcoat);
    paint(head, Math.round(sniff), 1 - Math.round(3 * sniff));
    return canvas;
  };
})();
return riverotter_16bit;
},
function(){
const seal_plain_16bit = (() => {
  // アザラシ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#8c97b6",
    A: "#afbfda", C: "#deeaf8", W: "#fffefa", p: "#ffafa9"
  };

  const flukes = { x: -3, y: 12, rows: [
    ".....KKKK...............",
    "...KKKKKKKK.............",
    "..KKKKSSKKKK............",
    ".KKKSSSSSSKKK...........",
    ".KKSSCCCCSSKK...........",
    ".KKSSCCCCCSKKK..........",
    ".KKSCCCCCCCSKK..........",
    ".KKSCCCCCCCSKKKK........",
    ".KKSSCCCCCCCSKKKK.......",
    ".KKSSSCCCCCCCSSKKKK.....",
    ".KKSSSSCCCCCCCSSKKKK....",
    ".KKKSSSCCCCCCCCSSSKKKK..",
    "..KKKSSSCCAAAACCCSSKKKK.",
    "...KKKAAAACCCCAAAASSSKKK",
    "..KKKACCCCCCCCCCCAAAASKK",
    ".KKKACCCCWWWWWWCCCCAASKK",
    "KKKACCCCCCCCCCCCCCAAAAKK",
    "KKACCCCCCCCCCCCCAAAAAAKK",
    "KKKKAACCCCCCAAAAAAAAKKKK",
    ".KKKKKAAAAAAAAAAAAKKKKK.",
    "...KKKKKAAAAAKKKKKKKK...",
    ".....KKKKKKKKKKKKKK.....",
    ".......KKKKKKK.........."
  ] };

  const farFin = { x: 34, y: 17, rows: [
    ".KK.................",
    "KSSKK...............",
    "KSSSSKK.............",
    ".KSSSSSKK...........",
    ".KSSSAASSKK.........",
    ".KSSSSAAASSKK.......",
    "..KSSSSAAAASSKK.....",
    "..KSSSSAAAAAASSK....",
    "...KSSSSAAAAAAASK...",
    "...KSSSSSAAAAAAAK...",
    "...KSSSSSSAAAAAASK..",
    "....KSSSSSAAAAAAASK.",
    "....KSSSSSSAAAAAASK.",
    ".....KSSSSSSAAAAAASK",
    "......KKSSSSSSSAAAK.",
    "........KSSSSSSSSSK.",
    ".........KKSSSSSSK..",
    "...........KKKKKK..."
  ] };

  const pelt = { x: 7, y: -2, rows: [
    ".............................KKKKKKK.............",
    ".........................KKKKKKKKKKKKKKK.........",
    ".......................KKKKKKKWWWWWKKKKKKK.......",
    "......................KKKKCWWWWWWWWWWWCKKKK......",
    ".....................KKKCWWWWWWWWWWWWWWWCKKK.....",
    "....................KKKCWWWWWWWWWWWWWWWWWCKKK....",
    "...................KKKCWWWWWWWWWWWWWWWWWWWCKKK...",
    "..................KKKCWWWWWWWWWWWWWWWWWWWWWCKKK..",
    "..................KKCWWWWWWWWWWWWWWWWWWWWWWWCKK..",
    ".................KKKCWWWWWWWWWWWWWWWWWWWWWWWCKKK.",
    ".................KKCWWWWWWWWWWWWWWWWWWWWWWWWWCKK.",
    "................KKKCWWWWWWWWWWWWWWWWWWWWWWWWWCKKK",
    "................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "................KKCCCWWWWWWWWWWWWWWSSSDWWWWWCCCKK",
    "................KKCCCCWWpppWWWWWWWDDDDDDWWWpppCKK",
    "...............KKKACCCpppppppWWWWWDDDDDDWWpppppKK",
    ".............KKKKKACCCCCpppWWSSWWWWDKKDWWWWpppKKK",
    "...........KKKKKAACACSCCCCSSSWWWWWWWDDWWWWSSWWWKK",
    ".........KKKKKAACCCASSSCCCWWWWSWDWWDWWDWWDWWSSSKK",
    ".......KKKKKAACCSCCCASCCCCWWSSWWWDDWWWWDDWWWWWWKK",
    "......KKKKAACCCSSSCCAACCCCSSWWWWWWWWWWWWWWWWWWKKK",
    ".....KKKAACCCCSSSSSCCAACCCCCWWWWWWWWWWWWWWWWWKKK.",
    "...KKKKACCCCCCCSSSCCCCAACCCCCWWWWWWWWWWWWWWWKKK..",
    "..KKKKACCSSSCCCCSCCCAAAAAACCCCWWWWWWWWWWWWWKKK...",
    ".KKKAACCSSSSSCCCCCCAAAAAWAAAAACCCCWWWWWAKKKKK....",
    "KKKACCCCCSSSCCACCCCCAAAWWWWAAAAAAAAAAASKKKKK.....",
    "KKACCCCCCCCCWAAAWWWWWWWWWWWWWWAAAAAWWSKKK........",
    "KKKSACCCWWWWWWAWWWWWWWWWWWWWWWWWWWWWSKKK.........",
    ".KKKSSAAACWWWWWWWWWWWWWWWWWWWWWWWWWSSKK..........",
    "..KKKSSSAAAAWWWWWWWWWWWWWWWWWWWWWWSSKKK..........",
    "...KKKSSSSAAAAWWWWWWWWWWWWWWWWWWSSSKKK...........",
    "....KKKKSSSSAAAAWWWWWWWWWWWWWWWSSSKKK............",
    ".....KKKKKKSSSSSSAWWWWWWWASSSSSSSKKK.............",
    ".......KKKKKKKSSSSSSSSSSSSSSSSSKKKK..............",
    "..........KKKKKKKKKKKSSSSSSSSKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKKK.................",
    "....................KKKKKKKKKK..................."
  ] };

  const open = { x: 32, y: 8, rows: [
    ".KKKK...........KKK.",
    "KKKWWK.........KKWWK",
    "KKKWWK.........KKWWK",
    "KKKKKK.........KKKKK",
    "KBBBBK.........KBBBK",
    ".KKKK...........KKK."
  ] };

  const shut = { x: 32, y: 11, rows: [
    "DDD..DD........DD..DD",
    "DDDDDDD........DDDDDD",
    "..DDDD..........DDDD."
  ] };

  const fin = { x: 22, y: 21, rows: [
    "...............K.",
    "...............SK",
    "...............SK",
    "......K........SK",
    "......KAWWWCCAASK",
    ".....KAWWWCCAAASK",
    ".....KAWWWCAAASSK",
    "....KAWWWCCAAASSK",
    "...KSAWWCCAAAASK.",
    "...KAWCCCAAAASSK.",
    "..KSACCCCAAASSK..",
    ".KSACCCCAAASSK...",
    ".KSACCCAAASSSK...",
    "KSSCCAAAASSSK....",
    "KSAAAAAASSKK.....",
    ".KAAASSSKK.......",
    "..KKSSKK.........",
    "....KK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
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
    const t = frame % 56;
    const flick = pulse(t, 5, 11, 12, 18) + .74 * pulse(t, 18, 23, 24, 31);
    flukes.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = flukes.x + i;
        const up = Math.round(flick * Math.max(0, 15 - x) * .48);
        dot(x + Math.round(1.5 * flick), flukes.y + j - up, row[i]);
      }
    });
    paint(farFin);
    paint(pelt);
    paint(t === 7 || (t > 33 && t < 37) ? shut : open);
    paint(fin);
    return canvas;
  };
})();
return seal_plain_16bit;
},
function(){
const redpanda_plain_16bit = (() => {
  // レッサーパンダ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#35202b", B: "#482d36", S: "#6b4141",
    W: "#fffef8", H: "#902e1c", J: "#bb3921", O: "#df4d20",
    T: "#ff8735", I: "#ffc78a", F: "#fff3cb"
  };

  const tail = { x: -3, y: 3, rows: [
    "....KKKKKKKK...................",
    "...KKKKKKKKKK..................",
    "..KKKHHHHHHKKKK................",
    ".KKKHHOOOOOHKKKK...............",
    "KKKHOOOOOOOOHHKKK..............",
    "KKHOOOOTTHHHOHHKK..............",
    "KKHOOOHHHHHHHHHKK..............",
    "KKHOOHHHHHHHHHHKKK.............",
    "KKHOOHHHHHHHHHHHKK.............",
    "KKKHHHHHHHHHHHHHKK.............",
    ".KKHHHHHHHTTTTOHKK.............",
    ".KKHHHHHTTTTTTOHKKK............",
    ".KKHHHHTTTTTTTHOHKKKKKKKKK.....",
    ".KKKHHTTTTTTHHHHHHKKKKKKKKK....",
    "..KKHHTTTTTHHHHHHHHHHHHHHKKK...",
    "..KKKHOTTTHHHHHHHTHHHHHOOHKK...",
    "...KKHHTTTHHHHHHTTHHHHHOOHKKK..",
    "...KKKHOOHHHHHHTTTOHHHHHOOHKK..",
    "....KKHHOHHHHHHTOOOHHHHHOOHKKK.",
    "....KKKHHHHHHHOOOOOHHHHHOOOHKK.",
    ".....KKKHHHHHHOOOOOHHHHHHOOHKKK",
    "......KKKHHHHOOOOOHHHHHHHOHHHKK",
    ".......KKKHHHOOOOOHHHHHHHHHHKKK",
    "........KKKHHHHHHHHHHHHHHHKKKK.",
    ".........KKKHHHHHHHHHHHHKKKKK..",
    "..........KKKKKKHHHHHHKKKKK....",
    "...........KKKKKKKKKKKKKK......",
    "...............KKKKKKKK........"
  ] };

  const body = { x: 10, y: 10, rows: [
    "................KKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKHHHHHHHKKKKKKK.............",
    ".........KKKKHHHOOOOOOOHHHHHKKKK............",
    ".......KKKKHOOTTTTTOOOOOOOOHHHKKK...........",
    "......KKKKOTTTTTTTTTTTOOOOOOOHHKKK..........",
    ".....KKKOTTTTTTTTTTTTTTTOOOOOOOHKKK.........",
    "....KKKOTTTTTTTTTTTTTTTTTOOOOOOOHKKK........",
    "....KKOOTTTTOOOTTTTTTTTTTOOOOOOOOHKK........",
    "...KKKOOOOOOOOOOTTTTTTTTTOOOOOOOOHKKK.......",
    "...KKOOOOOOOOOOOOTTTTTTTOOOOOOOOOOHKK.......",
    "...KKOOOOOOOOOOOOOTTTTOOOOOOOOOOOOHKKK......",
    "...KKOOOOOOOOOOOTTTOOOOOOOOOOOOOOOHKKKK.....",
    "...KKDOOOOOOOOOOOOOOOOOOOOOOOOOOOHDDDKK.....",
    "...KKDOOOOOOOOOOOOOOOOOOOOOOOOOOOHDDDKK.....",
    "...KKBBOOOOOOOOOOOOOOOOOOOOBBBBBHDDDDKK.....",
    "...KKBBBBBOOOOOOOOOOOOBBBBBBBBBBDDDDDKK.....",
    "...KKBBBBBBBOOOOOOOOOOBBBBBBBBBBDDDDDKK.....",
    "...KKBBBBBBBBOOOOOOOOOBBBBBBBBBBDDDDDKKK....",
    "..KKKBBBBBBBBBBHOOOOOOBBBBBBBBBBDDDDDDKK....",
    "..KKBSSBBBBBBBBBDHHHHHBBBBBBBBBBDDDDDDKK....",
    "..KKBSSSSBBBBBBDDDDDDDBSSSSBBBBBDDDDDDKK....",
    "..KKBSSSSBBBBBBDDDDDDDBSSSSBBBBDDDDDDDKK....",
    "..KKBSSSSBBBDDDDDDDDDBBSSSSBBBBDDDDDDDKK....",
    "..KKBSSSBBBBDDDDDDDDDBBSSSBBBBDDDDDDDDKK....",
    ".KKKSSSSBBBBDDDDDDDDDBSSSSBBBBDDDDDDDDKKKK..",
    ".KKBSSSSBBBBKDDDDDDDDBSSSSBBBBBDDDDDDDDKKKK.",
    ".KKBSSSSBBBBBDDDDDDDDBSSSSBBBBBDDDDDDDDDDKKK",
    ".KKBSSSBBBBBBDDDDDDDDBSSSBBBBBBBDDDDDDDDDDKK",
    "KKKBSSSBBBBBBDDDDDDDDBBSSBBBBBBBDDDDDDDDDDKK",
    "KKBBBBSSSSBBBBDDDDDDDDBBBBSSSSBBBDDDDDDDDDKK",
    "KKBBBBBBBBBBBBDDKKKKKKBBBBBBBBBBBDDKKKKKKKKK",
    "KKKBBBBBBBBBBBKKKKKKKKKBBBBBBBBBBKKKKKKKKKK.",
    ".KKKBBBBBBBBBBKKK....KKBBBBBBBBBBKKK........",
    "..KKKKKKKKKKKKKK.....KKKKKKKKKKKKKK.........",
    "...KKKKKKKKKKKK.......KKKKKKKKKKKK.........."
  ] };

  const mask = { x: 19, y: -2, rows: [
    "....KKKKK..................KKKK.......",
    ".KKKKKKKKKK..............KKKKKKKK.....",
    "KKKKKIIIKKKKK...........KKKKIIKKKK....",
    "KKIIIIFFIIKKKKK...KKKKKKKKIIIIIIKK....",
    "KKIFFFFFFFIIKKKKKKKKKKKKKIIIIIIIKK....",
    "KKIIFDDFFFFIIIKKKKKOOOOOIIIIDIIIKK....",
    "KKKIFDDDDDFFFIIOOOOTTTTTOOOODIIIKK....",
    ".KKIIFDDDDDDFFIITTTTTTTTTTTOOOIIKK....",
    ".KKIIFDDDDDDDFIITTTTTTTTTTTTOOOIKK....",
    ".KKKIIFDDDDDDDIOITTTTTTTTTTTTTOOKKK...",
    "..KKKIFDDDDDDDOOOOTTTTTTTTTTTTOOOKKK..",
    "...KKKIFFDDDOOOFFFOOTTTTTTTTTTFFOOKK..",
    "....KKIFFFFOOOFFFFFFFTTTTTTFFFFFFOKKK.",
    "....KKKIIIOOOFFFFFFFFTTTTTTTFFFFFOOKK.",
    ".....KKKIIIOFFFFFFFFTTTTTTTTTFFFFFOKKK",
    ".....KKOOOOTIFFFFHHHTTTTITTTTTHHOOOOKK",
    ".....KKOOOOOTHHHHHHHHTTIIIIHHHHHHOOOKK",
    ".....KKOOOOOHHHHHHHHHTTIIIIHHHHHHOOOKK",
    ".....KKOOIOHHHHHHHHHHHIIIIIIHHHHHHOOKK",
    ".....KKOOIIHHHHHHHHHHIIIIIIIHHHHHHOOKK",
    ".....KKHIIIIHHHHHHHHIIIFFFFFHHHHHHHHKK",
    ".....KKHFIIIIHHHHHHOOFFFFWWWFFHHHHHHKK",
    ".....KKIFFFIIIIIIOOOFFFWDDDDWWFIHHHKKK",
    ".....KKKIFFFFFFIOOOFFFWDDDDDDWWFIIIIKK",
    "......KKIFFFFFFFOOFFFWWWDKKDWWWWFIIKKK",
    "......KKKIFFFFFOOOFFFWWWWKKWWWWWFIIKK.",
    ".......KKIIIFFFOOOFFFWHWWWHHWWWWFIKKK.",
    ".......KKKIIIIOOOOIFFFWHHHWWWWWFIIKK..",
    "........KKKHIIIOOIIIFFFWWWWWWWFIIKKK..",
    ".........KKKHHIIIIIIIFFFFWWWFFIIKKK...",
    "..........KKKKHHHIIIIIIFFFFFIIKKKK....",
    "...........KKKKKHHHHHHIIIIIIKKKKK.....",
    ".............KKKKKKHHHHHKKKKKKK.......",
    "...............KKKKKKKKKKKKKK.........",
    "..................KKKKKKK............."
  ] };

  const eyes = { x: 33, y: 14, rows: [
    ".KKKK..........KKK.",
    "KKKWWK........KKWWK",
    "KKKWWK........KKWWK",
    "KKKKKK........KKKKK",
    "KJJJJK........KJJJK",
    ".KKKK..........KKK."
  ] };

  const blink = { x: 33, y: 16, rows: [
    "..KKK...........KK..",
    "KKKKKKK.......KKKKKK",
    "KKK.KKK.......KKKKKK"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    bend(tail, (j, y) => Math.sin(phase) * Math.max(20 - y, 0) * .19, Math.round(Math.sin(phase + .6) * 3));
    paint(body);
    paint(mask);
    paint(t === 19 || t === 20 || t === 42 ? blink : eyes);
    return canvas;
  };
})();
return redpanda_plain_16bit;
}
]);
