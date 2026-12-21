window.pixelBatch("1441-16bit",[
function(){
const peeler_16bit = (() => {
  // ピーラー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478"
  };

  const fork = { x: -2, y: -2, rows: [
    ".....KKK......................KKK.....",
    "...KKKKKKK..................KKKKKKK...",
    ".KKKKKBKKKKK..............KKKKKBKKKKK.",
    "KKKKBAABBKKKK............KKKKBBAABKKKK",
    "KKBAAAAAABBKK............KKBAWWWAABBKK",
    "KKBAWWCCABBKK............KKBAWWWAAABKK",
    "KKBAWAAAABBKK............KKBAWAAAAABKK",
    "KKBACWWAABBKK............KKBACWWAAABKK",
    "KKBDCWWAADBKK............KKBDCWWAADBKK",
    "KKBDCCCAADBKK............KKBDCCCAADBKK",
    "KKBDDAAADDBKK............KKBDDAAADDBKK",
    "KKBADDDDDBBKK............KKBADDDDDABKK",
    "KKBAWDDDABBKK............KKBAWDDDAABKK",
    "KKBAWWCCABBKK............KKBAWWWAAABKK",
    "KKBACCCCABBKK............KKBAWWWAAABKK",
    "KKBACCCCABBKK............KKBAWWWAAABKK",
    "KKBACCCCABBKK............KKBAWWWAAABKK",
    "KKBACCCCABBKK............KKBAWWWAAABKK",
    "KKBACCCCABBKKK..........KKKBWWWWAAABKK",
    "KKBACCCCAABBKKKK......KKKKBWWWWAAAABKK",
    "KKBBACCCCAABBKKKK....KKKKBWWWWAAAABBKK",
    "KKKBBACCCCCABBBKKK..KKKBBWWWWAAAABBKKK",
    ".KKKBBAACCCCAABBKKKKKKBBAWWWAAAABBKKK.",
    "..KKKBBAACCCCAABBKKKKBBAWWWAAAABBKKK..",
    "...KKKBBAACCCCCABBBBBBAWWWAAAABBKKK...",
    "....KKKBBAACCCCCABBBBAWWWAAAABBKKK....",
    ".....KKKBBBACCCCCAAAAWWWAAABBBKKK.....",
    "......KKKKBBAACCCAAAAAAAAABBKKKK......",
    ".......KKKKBBAACAAAAAAAAABBKKKK.......",
    ".........KKKBBAAAAAAAAAABBKKK.........",
    "..........KKKBBAAAAAAAABBKKK..........",
    "...........KKKBBBBBBBBBBKKK...........",
    "............KKKKKKKKKKKKKK............",
    ".............KKKKKKKKKKKK............."
  ] };

  const blade = { x: 5, y: 2, rows: [
    "..KKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSSSSSSSSSSSSSSSSBK.",
    "KBCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCKKKKKKKKKKKKKKCCCBK",
    "KBAAKKKKKKKKKKKKKKKKASBK",
    "KBAAASSSSSSSSSSSSSSAASBK",
    "KBSAAAAAAAAAAAAAAAAASSBK",
    "KBWWWWWWWWWWWWWWWWWWSBBK",
    ".KBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKK.."
  ] };

  const handle = { x: 9, y: 23, rows: [
    "..KKKKKKKKKKKK..",
    ".KKKSSSSSSSSKKK.",
    ".KKKKKKKKKKKKKK.",
    ".KMRRRRRRRREEMK.",
    ".KMRPPPPPPPEEMMK",
    "KMEEWWPPPPPREEMK",
    "KMEEWWRRRRRREEMK",
    "KMEEWWRRRRRREEMK",
    ".KMEERRRRRREEEMK",
    ".KMEERPPRRREEMK.",
    "..KMERPPRRREEMK.",
    "..KMERPPRREEMK..",
    "..KMEPPPRREEMK..",
    "..KMRPPRRREEMK..",
    "..KERPPRRREEMMK.",
    ".KMERPPRRRREEMK.",
    ".KMERPPRRRREEMK.",
    ".KMEPPPRRRREEMK.",
    ".KMEPPRRRRREEMK.",
    ".KMRPRRKRRREEEMK",
    ".KERMRKKKRMREEMK",
    "KMERMKKKKKMREEMK",
    "KMERMMKKKMMREMMK",
    "KMMERMMKMMREEMK.",
    ".KMERRMMMREEMMK.",
    "..KMEERRREEEMK..",
    "..KMEEEEEEEMMK..",
    "...KMMMMMMMMK...",
    "....KKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    paint(fork);
    paint(handle);
    const turn = pulse(t, 4, 12, 14, 20) + pulse(t, 23, 28, 30, 36) * .69;
    stretch(blade, 16, 7, 1, 1 - .5 * turn);
    if (t > 5 && t < 19) {
      const x = 7 + Math.round((t - 6) * 1.45);
      const y = 10 - Math.round(1.5 * turn);
      span(x, y, 3, "W");
      dot(x, y - 1, "C");
    }
    return canvas;
  };
})();
return peeler_16bit;
},
function(){
const measuringcup_16bit = (() => {
  // 計量カップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", E: "#db243c", R: "#fa5561",
    n: "#bce9ff"
  };

  const cup0 = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKKKKKKKKK.................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".............KKKKKKKKCCCCCCCCCCCCCCCKKKKKKKKKKK.......",
    "...........KKKKKCCCCCCSWWWSSSSSSSSSCCCCCCKKKKKKKKKKKK.",
    "..........KKKKCCCSSWWWWWWWSSSSSSSSSSSSSSCCCCCCKKKKKKKK",
    ".........KKKCCCSWWWWWWWWAAAAAAAAAAAASSSSSSCCCCCCCCCCKK",
    ".........KKCCCSSWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK",
    ".........KKCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACKKK.",
    "....KKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAASCCCCCCCKK..",
    "...KKKKKKKKACCWWAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCCKKK..",
    "..KKKBBBBBBBAACCWWAAAAAAAAAAAAAAAAAAAAAACCCCCCCCKKK...",
    ".KKKBAAAAAAASAAACCWWWAAAAAAAAAAAAAAACCCCCACCCASKKK....",
    "KKKBAWWWWWWWWSAAAAAAAWWCCCCCCCCCCCCCAAAAAAACASKKK.....",
    "KKBAAWWWWWWWWSACCAAAAAAAAAAAAAAAAAAAAAAACCCASKKK......",
    "KKBCCAAAAAAAASACCCnnnnAAAAAAAAAAAAAnnnnCCCCASKK.......",
    "KKBCCAAAAAAAASACWWnnnnnnnnnnnnnnnnnnnnnCCCCASKK.......",
    "KKBCCABBBBBBBSACWWnnnnnnnEEEEEEEEEEEEEEEEECASKK.......",
    "KKBCCABKKKKKKSACWWCnCnnnnEEEEEEEEEEEEEEEEECASKK.......",
    "KKBCCABKKKKKKSACWWCnCnnnnnnnnnnnnnnnnnnCCCASKKK.......",
    "KKBCCABKK..KKSACWWCnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK..KKKSAWWWnCnnnnnnnnnnnRRRRRRRRRCASKK........",
    "KKBCCABKK...KKSACWWnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK...KKSACWWnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK...KKSACWWnnCnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK...KKSACWWnnCnnnEEEEEEEEEEEEEEEECASKK........",
    "KKBCCABKKK..KKSACWWCnCnnnEEEEEEEEEEEEEEEECASKK........",
    "KKBCCABKKKKKKKSACWWCnCnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABBBKKKKKSACWWCnCnnnnnnnnnnnnnnnnCCCASSKK........",
    "KKBCCAAABBBBBBSSAWWCnCnnnnnnnnnnRRRRRRRRCASKKK........",
    "KKBBAAAAAAAAAABSAWWWnCnnnnnnnnnnnnnnnnCCCASKK.........",
    "KKKBBAAAAAAAAAASACWWnnnnnnnnnnnnnnnnnnCCCASKK.........",
    ".KKKBAAAAAAAAAASACWWnnnnnnnnnnnnnnnnnCCCCASKK.........",
    "..KKKBAAAAAAAAASACWWnnnnnEEEEEEEEEEEEEEECASKK.........",
    "...KKKBBBAAAAAASACWWCnnnnEEEEEEEEEEEEEEECASKK.........",
    "....KKKKKBBBBAASACWWCnnnnnnnnnnnnnnnnCCCCASKK.........",
    ".....KKKKKKKKKBSAACCCnnCCCCCCCCCCCnnnCCCAASKK.........",
    "........KKKKKKKSSACCCCCCCCCCCCCCCCCCnCCCASSKK.........",
    ".............KKKSACACCCCCCCCCCCCCCCCCACCASKKK.........",
    "..............KKSAAWWCCCCCCCCCCCCCCCAAASASKK..........",
    "..............KKSAAWWWWCCCCCCCCCCCAAAASCASKK..........",
    "..............KKSAAAWWWWWAAAAAAAAAACCSCAASKK..........",
    "..............KKSSAAAAWWWCCCCCCCCCCCCAAASSKK..........",
    "..............KKKSSSAAAAAAAAAAAAAAAAAAASSKKK..........",
    "...............KKKKSSSAAAAAAAAAAAAAAASSKKKK...........",
    "................KKKKKSSSSSSSSSSSSSSSSKKKKK............",
    "..................KKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKKKKKKKKK................"
  ] };

  const cup1 = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..............KKKKKKKKCCCCCCCCCCCCCCCKKKKKKKKKKK.......",
    "............KKKKKCCCCCWWWWWSSSSSSSSSCCCCCCKKKKKKKKKKKK.",
    "...........KKKKCCWWWWWWWWWWSSSSSSSSSSSSSSCCCCCCKKKKKKKK",
    "..........KKKCCCSWWWWWWAAAAAAAAAAAAAASSSSSSCCCCCCCCCCKK",
    "..........KKCCCSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK",
    ".....KKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACKKK.",
    "....KKKKKKKKCCCWAAAAAAAAAAAAAAAAAAAAAAAAAAASCCCCCCCKK..",
    "...KKKBBBBBBACCCWWAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCCKKK..",
    "..KKKBAAAAAAAAACCCWWAAAAAAAAAAAAAAAAAAAAACCCCCCCCKKK...",
    ".KKKBAWWWWWWWSAAACCCWWAAAAAAAAAAAAAAACCCCCACCCASKKK....",
    ".KKBAAWWWWWWWWAAAAAAAAWWCCCCCCCCCCCCCAAAAAAACASKKK.....",
    ".KKBCCAAAAAAAASACCAAAAAAAAAAAAAAAAAAAAAAACCCASKKK......",
    ".KKBCCAAAAAAAASACWWnnnnAAAAAAAAAAAAAnnnnCCCCASKK.......",
    ".KKBCCABBBBBBBSACWWnnnnnnnnnnnnnnnnnnnnnCCCCASKK.......",
    ".KKBCCABKKKKKKSACWWnnnnnnnEEEEEEEEEEEEEEEEECASKK.......",
    ".KKBCCABKKKKKKSACWWnnCnnnnEEEEEEEEEEEEEEEEEASKKK.......",
    ".KKBCCABKK..KKSACWWCnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    ".KKBCCABKK..KKSACWWCnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKKCCCABKK..KKSACWWCnCnnnnnnnnnnnRRRRRRRRRCASKK........",
    "KKBCCABKKK..KKSACWWCnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK...KKSACWWCnCnnnnnnnnnnnnnnnnnCCCCASKK........",
    "KKBCCABKK...KKKSAWWWnCnnnnnnnnnnnnnnnnnCCCAASKK........",
    "KKBCCABKKK...KKSACWWnCnnnEEEEEEEEEEEEEEEECASKKK........",
    "KKBCCABKKKKKKKKSACWWnCnnnEEEEEEEEEEEEEEEECASKK.........",
    "KKBCCABBBKKKKKKSACWWnCnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBCCAAABBBBBBBSACWWnCnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBBAAAAAAAAAABSACWWnCnnnnnnnnnnRRRRRRRRCCASKK.........",
    "KKKBBAAAAAAAAAASACWWnCnnnnnnnnnnnnnnnnCCCCASKK.........",
    ".KKKBAAAAAAAAAASACWWnnnnnnnnnnnnnnnnnnCCCASSKK.........",
    "..KKKBAAAAAAAAASACWWCnnnnnnnnnnnnnnnnnCCCASKKK.........",
    "...KKKBBBAAAAAASACWWCnnnnEEEEEEEEEEEEEEECASKK..........",
    "....KKKKKBBBBAASAAWWCnnnnEEEEEEEEEEEEEEECASKK..........",
    ".....KKKKKKKKKBSSACCCnnnnnnnnnnnnnnnnCCCCASKK..........",
    "........KKKKKKKKSACCCnnCCCCCCCCCCCnnnCCCCASKK..........",
    ".............KKKSACCCCCCCCCCCCCCCCCCnCCCAASKK..........",
    "..............KKSACACCCCCCCCCCCCCCCCCACCASSKK..........",
    "..............KKSAAWWCCCCCCCCCCCCCCCAAASASKKK..........",
    "..............KKSAAWWWWCCCCCCCCCCCAAAASCASKK...........",
    "..............KKSSAAWWWWWAAAAAAAAAACCSCAASKK...........",
    "..............KKKSSAAAWWWCCCCCCCCCCCCAAASSKK...........",
    "...............KKKKSSAAAAAAAAAAAAAAAAAASSKKK...........",
    "................KKKKSSAAAAAAAAAAAAAAASSKKKK............",
    "..................KKKKSSSSSSSSSSSSSSSKKKKK.............",
    "...................KKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKKKKKKKKK................."
  ] };

  const cup2 = { x: -1, y: -2, rows: [
    "................KKKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKCCCKKCCWWWCCCCCCCCCCKKKKKKKKK.........",
    "...........KKKKCCCSSWWWWWWWSSSSSSSSSCCCKKKKKKKKKKKK....",
    "..........KKKCCCSWWWWWWWWSSSSSSSSSSSSSSCCCCCCKKKKKKKKK.",
    "..........KKCCCSSWWWWSAAAAAAAAAAAAAAASSSSCCCCCCCCCKKKKK",
    ".....KKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAAAASSAAAACCCCCCCCKK",
    "....KKKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK",
    "...KKKBBBBBKACCWWAAAAAAAAAAAAAAAAAAAAAAAAAASCAAAAACKKK.",
    "..KKKBAAAAABBAACCWWAAAAAAAAAAAAAAAAAAAAAAAASCCCCCCCKK..",
    ".KKKBAWWWWWAASAAACCWWWAAAAAAAAAAAAAAAAAAAAACCCCCCCKKK..",
    ".KKBAAWWWWWWWSAAAAAACCWWAAAAAAAAAAAAACCAACCCCCCCCKKK...",
    ".KKBCCAAAAWWWSACCCAAAACCCCCCCCCCCCCCCAACCCAAAAKKKKK....",
    ".KKBCCAAAAAAASACCCCnAAAAAAAAAAAAAAAAAAAAAAAAAKKKKK.....",
    ".KKBCCBBBBAAASACWWCnnnnAAAAAAAAAAAAAnnnAACCCAKK........",
    ".KKBCCBKKKKBBBSCWWCnnnnnnEEEEEEEEEnnnnnnCCCCAKK........",
    ".KKBCCBKKKKKKKSAWWCnCnnnnEEEEEEEEEEEEEEEEECASKK........",
    ".KKBCCBKK.KKKKSAWWCnCnnnnnnnnnnnnEEEEEEEEECAKKK........",
    ".KKBCCBKK...KKSAWWCnCnnnnnnnnnnnnnnnnnnCCCCAKK.........",
    "KKKCCCBKK...KKSAWWCnCnnnnnnnnnnnnnnnnnnCCCCAKK.........",
    "KKBCCABKK...KKSAWWCnCnnnnnnnnnnnRRRRRRRRRCCAKK.........",
    "KKBCCABKK...KKSAWWCnCnnnnnnnnnnnnnnnnnnCCCAAKK.........",
    "KKBCCABKK...KKSAWWCnnCnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBCCABKK...KKSAWWWnnCnnnEEEEEEEEnnnnnCCCCASKK.........",
    "KKBCCABKKKKKKKSACWWCnCnnnEEEEEEEEEEEEEEEECAKKK.........",
    "KKBCCABBKKKKKKSACWWCnCnnnnnnnnnnEEEEEEEEECAKK..........",
    "KKBCCAABBBBBKKSACWWCnCnnnnnnnnnnnnnnnnCCCCAKK..........",
    "KKBBAAAAAAABBBSACWWCnCnnnnnnnnnnnnnnnnCCCASKK..........",
    "KKKBBAAAAAAAAASACWWCnCnnnnnnnnnnRRRRRRRRCASKK..........",
    ".KKKBAAAAAAAAASACWWCnnnnnnnnnnnnnnnnnCCCCASKK..........",
    "..KKKBAAAAAAAASAAWWCnnnnnnnnnnnnnnnnnCCCCASKK..........",
    "...KKKBBAAAAAASSAWWCnnnnnEEEEEEEEnnnnCCCCAKKK..........",
    "....KKKKBBAAAAASAWWCnnnnnEEEEEEEEEEEEEEEASKK...........",
    ".....KKKKKKBBAASAWWCnnnnnnnnnnnnEEEEEEEEASKK...........",
    ".......KKKKKKKBSACCCnnCCCCCCCCCCCnnnCCCCASKK...........",
    "..........KKKKKSACCCCCCCCCCCCCCCCCCnCCCCASKK...........",
    ".............KKSAAACCCCCCCCCCCCCCCCCACCCASKK...........",
    ".............KKSACWWCCCCCCCCCCCCCCCAACCAASKK...........",
    ".............KKSAAWWWWCCCCCCCCCCCAAAAASASKKK...........",
    ".............KKSAAAWWWWWAAAAAAAAAACCCSCASKK............",
    ".............KKSSAAAAWWWCCCCCCCCCCCCSCAASKK............",
    ".............KKKSSSAAAAAAAAACCCCCCCCAAASSKK............",
    "..............KKKKSSSAAAAAAAAAAAAAAAAASSKKK............",
    "...............KKKKKSSSSSSSSAAAAAAAASSKKKK.............",
    ".................KKKKKKKKKKKSSSSSSSSKKKKK..............",
    "...................KKKKKKKKKKKKKKKKKKKK................",
    "...........................KKKKKKKKKK.................."
  ] };

  const cup3 = { x: -1, y: -4, rows: [
    "......................KKK...............................",
    ".................KKKKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKCKKKKKKKKKKKKKKK.................",
    ".............KKKKKCCCCCCCCCCCCCCCCCCCKKKKKKK............",
    "............KKKKCCCSSSSWWWWWSSSSSSSSSCKKKKKKKKK.........",
    "...........KKKCCCSWWWWWWWWWWSSSSSSSSSCCCCCCKKKKKKKKK....",
    "...........KKCCCSSWWWWWWAAAAAAAAAAAAASSSSSCCCCKKKKKKKKK.",
    "...........KKCCCSAAAAAAAAAAAAAAAAAAAAASSSSSSCCCCCCCKKKKK",
    "......KKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCCCKK",
    "....KKKKKKKKKACCWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK",
    "..KKKKKBBBBBBBAACWWAAAAAAAAAAAAAAAAAAAAAAAAASCAAAAACKKK.",
    ".KKKKBAAAAAAAASAAACWWCCAAAAAAAAAAAAAAAAAAAAACCCCCCCKKK..",
    ".KKBAAWWWWWWWWSAAAAAAWWCAAAAAAAAAAAAAAAAAACCCCCCCCKKK...",
    ".KKBCCWWWWWWWWSACCCAAAAWCCCCCCCCCCCCCACCCCCCCCCCCKKK....",
    ".KKBCCAAAAAAAASACCCnnnnnAAAAAAAAAAAAACAAAAAAAASSKKK.....",
    ".KKBCCAAAAAAAASACWWnnnnnAAAAAAAAAAAAAAAAAACCASSKKK......",
    ".KKBCCABBBBBBBSACWWnnnnnnnnnnnnnnnnnnnnnCCCCASKKK.......",
    ".KKBCCABKKKKKKSACWWnnnnnnnEEEEEEEEEnnnnnCCCCASKK........",
    ".KKBCCABKKKKKKSACWWnnCnnnnEEEEEEEEEEEEEEEEEASSKK........",
    ".KKBCCABKK..KKSACWWnnCnnnnnnnnnnnnEEEEEEEEEASKKK........",
    "KKKCCCABKK..KKSACWWnnCnnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBCCAABKK..KKSACWWnnCnnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBCCABKKK..KKSACWWnnCnnnnnnnnnnnRRRRRRRRRCASKK.........",
    "KKBCCABKK...KKSACWWnnCnnnnnnnnnnnnnnnnnCCCAASKK.........",
    "KKBCCABKK...KKKSAWWWnCnnnnnnnnnnnnnnnnCCCCASSKK.........",
    "KKBCCABKKK...KKSACWWnCnnnEEEEEEEEnnnnnCCCCASKKK.........",
    "KKBCCABKKKKKKKKSACWWnCnnnEEEEEEEEEEEEEEEECASKK..........",
    "KKBCCAABBKKKKKKSACWWnCnnnnnnnnnnEEEEEEEEECASKK..........",
    "KKBBAAAAAAABBBBSACWWnCnnnnnnnnnnnnnnnnCCCCASKK..........",
    "KKKBAAAAAAAAAAASACWWnCnnnnnnnnnnnnnnnnCCCASSKK..........",
    ".KKKBAAAAAAAAAASACWWnCnnnnnnnnnnRRRRRRRRCASKKK..........",
    "..KKBAAAAAAAAAASACWWnnnnnnnnnnnnnnnnnCCCCASKK...........",
    "..KKKBAAAAAAAAASACWWnnnnnnnnnnnnnnnnnCCCCASKK...........",
    "...KKKBBBAAAAAASACWWnnnnnEEEEEEEEnnnnCCCCASKK...........",
    "....KKKKKBBBBAASACWWnnnnnEEEEEEEEEEEEEEEASSKK...........",
    ".....KKKKKKKKKBSACCCnnnnnnnnnnnnEEEEEEEEASKKK...........",
    "........KKKKKKKSACCCCnCCCCCCCCCCCnnnCCCCASKK............",
    ".............KKSACACCCCCCCCCCCCCCCnnCCCCASKK............",
    ".............KKSAAAACCCCCCCCCCCCCCCnCCCCASKK............",
    ".............KKSAAWWACCCCCCCCCCCCCCCACCAASKK............",
    ".............KKSAAWWWWCCCCCCCCCCCACAAASASSKK............",
    ".............KKSSAAWWWWWAAAAAAAAAAAAASCASKKK............",
    ".............KKKSSAAAWWWCCCCCCCCCCCCSCAASKK.............",
    "..............KKKKSSAAAAAAAACCCCCCCCAAASSKK.............",
    "...............KKKKSSAAAAAAAAAAAAAAAAASSKKK.............",
    ".................KKKKSSSSSSSAAAAAAAASSKKKK..............",
    "..................KKKKKKKKKKSSSSSSSSKKKKK...............",
    "....................KKKKKKKKKKKKKKKKKKK.................",
    "...........................KKKKKKKKKK..................."
  ] };

  const cup4 = { x: 0, y: -4, rows: [
    "......................KKKKK.............................",
    ".................KKKKKKKKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKCCCKKKKKKKKKKKKK.................",
    "............KKKKKKCCCCCCSSCCCCCCCCCKKKKKKKKK............",
    "...........KKKCCCCCSSSSWWWWWSSSSSSSCCCKKKKKKKK..........",
    "...........KKCCCCSWWWWWWWWWWSSSSSSSSSCCCCCCKKKK.........",
    "...........KKCCCSSWWWWWWAAAAAAAAAAASSSSSSSCCCKKKKKKK....",
    "......KKKKKKKCCCSAAAAAAAAAAAAAAAAAAAAASSSSSSCCKKKKKKKKK.",
    "....KKKKKKKKKACCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCKKKKK",
    "..KKKKKBBBBKKKAAWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCKK",
    ".KKKKBAAAAABBBSACWWAAAAAAAAAAAAAAAAAAAAAAAAASCAAAAACCKKK",
    ".KKBBAWWWWWAAASAAACWWCCAAAAAAAAAAAAAAAAAAAAACCCCCCCCKKK.",
    ".KKBAAWWWWWWWWSAAAAAAWWCCCAAAAAAAAAAAAAAAACCCCCCCCKKKK..",
    ".KKBCCAAAAWWWWSACCCAAAAWAACCCCCCCCCAAACCCCCCCCCCCKKKK...",
    ".KKBCCAAAAAAAASACCCnnnnnAAAAAAAAAAACCCAAAAACCCASKKK.....",
    ".KKBCCABBBBAAASACWWnnnnnnnAAAAAAAAAAAAAAAACCCASKKK......",
    ".KKBCCABKKKKBBSACWWnnnnnnnnnnnnnnnnAAnnnCCCCASKKK.......",
    ".KKBCCABKKKKKKSACWWnnCnnnnEEEEEEEEEnnnnnCCCCASKK........",
    ".KKBCCABKK.KKKSACWWnnCnnnnEEEEEEEEEEEEEEEEECASKK........",
    "KKKBCCABKK..KKSACWWnnCnnnnnnnnnnnnEEEEEEEEEASKKK........",
    "KKBCCCABKK..KKSACWWnnCnnnnnnnnnnnnnnnnnCCCCASKK.........",
    "KKBCCABKKK..KKSACWWnnCnnnnnnnnnnRRRRnnnCCCCASKK.........",
    "KKBCCABKK...KKSACWWnnCnnnnnnnnnnnnnnRRRRRCCASKK.........",
    "KKBCCABKK...KKSACWWnnCnnnnnnnnnnnnnnnnnCCCASKKK.........",
    "KKBCCABKK...KKSAAWWnCnnnnnnnnnnnnnnnnnCCCCASKK..........",
    "KKBCCABKKKKKKKSAAWWCCnnnnEEEEEEEEnnnnnCCCCASKK..........",
    "KKBCCABBKKKKKKSAAWWCCnnnnEEEEEEEEEEEEEEEECASKK..........",
    "KKBAAAABBBBBKKSAAWWCCnnnnnnnnnnnEEEEEEEEEASSKK..........",
    "KKKBAAAAAABBBBSAAWWCCnnnnnnnnnnnnnnnnnCCCASKKK..........",
    ".KKBAAAAAAAAAASAAWWCCnnnnnnnnnnRRRRnnnCCCASKK...........",
    ".KKKBAAAAAAAAASAAWWCnnnnnnnnnnnnnnnRRRRCCASKK...........",
    "..KKBAAAAAAAAASAAWWCnnnnnnnnnnnnnnnnnCCCAASKK...........",
    "..KKKBBAAAAAAASAAWWCnnnnnnnnnnnnnnnnnCCCASKKK...........",
    "...KKKKBBBAAAASAAWWCnnnnEEEEEEEEnnnnnCCCASKK............",
    "....KKKKKKBBBASAAWWCnnnnEEEEEEEEEEEEEEECASKK............",
    "......KKKKKKKKSAACCCnnCnnnnnnnnEEEEEEEEAASKK............",
    ".........KKKKKSAACCCCCCCCCCCCCCCnnnnCCCASSKK............",
    "............KKSAAAACCCCCCCCCCCCCCnnnCCCASKKK............",
    "............KKSAAAWWCCCCCCCCCCCCCCCnCCCASKK.............",
    "............KKSAAAWWWWCCCCCCCCCCCCCCCCAASKK.............",
    "............KKSAAAAWWWWCCCCCCCCCCCCAASASSKK.............",
    "............KKSSAAAACWWAAAAAAAAACAAASCASKKK.............",
    "............KKKSSSAAAAAACCCCCCCAACCSCAASKK..............",
    ".............KKKKSSSAAAAAAAAAACCCCCAAASSKK..............",
    "..............KKKKKSSSSSAAAAAAAAAAAAASSKKK..............",
    "................KKKKKKKKSSSSSSSAAAASSKKKK...............",
    "..................KKKKKKKKKKKKKSSSSKKKKK................",
    ".......................KKKKKKKKKKKKKKK..................",
    "..............................KKKKKK...................."
  ] };

  const cup5 = { x: 0, y: -4, rows: [
    "..................KKK..KKKKKK............................",
    "...............KKKKKKKKKKKKKKKKKKKKK.....................",
    "..............KKKKKCKKKKCCCCKKKKKKKKKKKK.................",
    ".............KKKACCCCCCCCSSSCCCCCCCKKKKKKKKK.............",
    "............KKKCCCSWWWWWWWWWWSSSSSSCCCCKKKKKK............",
    "...........KKKCCCSSWWWWWWWWWWSSSSSSSSSCCCCCKKKKK.........",
    "......KKKKKKKACCCAAAAAAAAAAAAAAAAASSSSSSSSSCKKKKKKKKK....",
    ".....KKKKKKKKACCCAAAAAAAAAAAAAAAAAAAAASSSSSCCCCKKKKKKKKK.",
    "....KKKBBBBBKAACWAAAAAAAAAAAAAAAAAAAAAAAAASSSCCCCCCCKKKKK",
    "...KKKBAAAAABBAAAWWAAAAAAAAAAAAAAAAAAAAAAASAAAACCCCCCCCKK",
    "..KKKBAWWWWWAAAAAAAWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCKKK",
    "..KKBAAWWWWWWWWSAAAACWWAAAAAAAAAAAAAAAAAAAAASSCAAAACCKKK.",
    "..KKBCCAAAAWWWWSCCCAAAAWWCCAAAAAAAAAAAAAAAAASCCCCCCKKKK..",
    "..KKBCCAAAAAAAASCCCAAAAAAAAACCCCCCAAAACCCCCCCCCCCCKKKK...",
    ".KKKBCCABBBBAAASCCWWnnnnAAAAAAAAAAACCCCAAAACCCCASKKK.....",
    ".KKBACCABKKKKBBSCCWWnnnnnnnAAAAAAAAAAAAAAAAAACASKKK......",
    ".KKBCCCABKKKKKKSCCWWnnnnnnnnnnnnnnAAAnnnnCCCCASKKK.......",
    ".KKBCCABKKK.KKKSCCWWnCnnnnEEEEEEEEEnnnnnCCCCCASKK........",
    ".KKBCCABKK...KKSCCWWnCnnnnEEEEEEEEEEEEEEEEECASKKK........",
    ".KKBCCABKK...KKSCCWWnCnnnnnnnnnnnnEEEEEEEEECASKK.........",
    ".KKBCCABKK...KKSCCWWnCnnnnnnnnnnnnnnnnnnCCCCASKK.........",
    ".KKBCCABKK...KKSCCWWnCnnnnnnnnnnnRRRRnnnCCCCASKK.........",
    "KKKCCCABKK...KKSCCWWnCnnnnnnnnnnnnnnnRRRRRCASKKK.........",
    "KKBCCABKKK..KKKSACWWnCnnnnnnnnnnnnnnnnnCCCCASKK..........",
    "KKBCCABKKKKKKKSAAWWWnCnnnEEEEEnnnnnnnnnCCCCASKK..........",
    "KKBCCABBKKKKKKSAAWWCnCnnnEEEEEEEEEEEEnnCCCAASKK..........",
    "KKBCCAABBBBKKKSAAWWCnCnnnnnnnEEEEEEEEEEEECASKKK..........",
    "KKKBAAAAAAABBBSAAWWCnCnnnnnnnnnnnnnnEEEEECASKK...........",
    ".KKBBAAAAAAAAASAAWWCnCnnnnnnnnnnnnnnnnCCCCASKK...........",
    ".KKKBAAAAAAAAASAAWWCnCnnnnnnnnnnRRRRnnCCCAASKK...........",
    "..KKBBAAAAAAAASAAWWCnnnnnnnnnnnnnnnnRRRRCASKKK...........",
    "..KKKBBBAAAAAASAAWWCnnnnnnnnnnnnnnnnnCCCCASKK............",
    "...KKKKBBBAAAASAAWWCnnnnEEEEEnnnnnnnnCCCCASKK............",
    "....KKKKKKBBBASAAWWCnnnnEEEEEEEEEEEnnCCCASSKK............",
    "......KKKKKKKKSAACCCnnnnnnnnEEEEEEEEEEECASKKK............",
    ".........KKKKKSAACCCnnCCnnnnnnnnnnEEEEECASKK.............",
    "............KKSAACCCCCCCCCCCCCCnnnnnCCCAASKK.............",
    "............KKSAACACCCCCCCCCCCCCCnnnCCCASSKK.............",
    "............KKSAAAWWCCCCCCCCCCCCCCCnCCCASKKK.............",
    "............KKSAAAWWWWCCCCCCCCCCCCCCACCASKK..............",
    "............KKSSAAAWWWWACCCCCCCCCCCAAASASKK..............",
    "............KKKSSAAACWWCAAAAAAACCAAASSASSKK..............",
    ".............KKKKSSAAAAACCCCCCCAAACSCAASKKK..............",
    "..............KKKKSSAAAAAAAAAACCCCCAAASSKK...............",
    "................KKKKSSSSAAAAAAAAAAAAASSKKK...............",
    ".................KKKKKKKSSSSSSSAAAASSKKKK................",
    "...................KKKKKKKKKKKKSSSSKKKKK.................",
    ".......................KKKKKKKKKKKKKKK...................",
    "..............................KKKKKK....................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const angle = Math.round(5 * pulse(t, 6, 23, 30, 48));
    paint([cup0,cup1,cup2,cup3,cup4,cup5][angle]);
    span(19 + angle * 2, 36 - Math.round(angle * .35), 5, "W");
    return canvas;
  };
})();
return measuringcup_16bit;
},
function(){
const ovenmitt_16bit = (() => {
  // 鍋つかみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", J: "#9d482b", T: "#ef9c63",
    I: "#ffd397", F: "#fff0c7"
  };

  const mitt = { x: -2, y: -2, rows: [
    "...........KKKKKKKKKKKKK...........",
    ".........KKKKKKKKKKKKKKKKK.........",
    ".......KKKKKMMMMMMMMMMMKKKKK.......",
    ".....KKKKKMMMMRRRRRRREEMMKKKKK.....",
    "....KKKKMMMERREPPPPPEPPRMMMKKKK....",
    "...KKKMMMMPRPPPEPPPEPPPPRMEMMKKK...",
    "...KKMMEEPPPIIPPEPEPPPPPPREEMMKKK..",
    "..KKKMEEPPPIIIPPPEPPPPPPPPREEMMKK..",
    "..KKMMMPEPIIIPPPEPERRPPPPPEPMEMKKK.",
    ".KKKMMPPPIIIPPPEPRRERRRRREPRRMMMKK.",
    ".KKMMPPPIIIPPPEPRRRRERRREPRRREMMKKK",
    "KKKMPRPIIIPEPEPRRRRRREREPRRRREEMMKK",
    "KKMERPPIIPPPEPRRRRRRRREPRRRRRREEMKK",
    "KKMERPPPPPPEPERRRRRRREPERRRRRREMMKK",
    "KKMREPPPPPEPRRERRRRREPRRERRRRRMEMKK",
    "KKMRPEPPPEPRRRRERRREPRRRRERRREEEMKK",
    "KKKMRPEPEPRRRRRREREPRRRRRREREPEEMKK",
    ".KKMRPPEPPRRRRRRREPRRRRRRRREPREEMKK",
    ".KKMRPEPEPRRRRRREPERRRRRRREPEEEEMKK",
    ".KKMREPPPERRRRREPRRERRRRREPRRMEEMKK",
    ".KKMEPPPPRERRREPRRRRERRREPRRREMEMKK",
    ".KKMMRPPPRREREPRRRRRREREPRRRREEMMKK",
    ".KKKMRRPRRRREPRRRRRRRREPRRRRREEEMKK",
    "..KKMRRPRRREPERRRRRRREPERRRRREEMMKK",
    "..KKMRRRRREPRRERRRRREPRRERRRREMEMKK",
    "..KKMERRPEPRRRRERRREPRRRRERRRMEEMKK",
    "..KKMMEREPRRRRRREREPRRRRRRERMEEMMKK",
    "..KKMMREPPRRRRRRREPRRRRRRRREEEEMMKK",
    "..KKMMEPEPRRRRRREPERRRRRRREPMEEMMKK",
    "..KKKMPRPERRRRREPRRERRRRREPREMMMKKK",
    "...KKMERPPERRREPRRRRERRREPRREEMMKK.",
    "...KKMERPPREREPRRRRRREREPRREEEMMKK.",
    "...KKMMRPPRREPRRRRRRRREPRRREEMMMKK.",
    "...KKMMRRRREPERRRRRRREPERREEEMMMKK.",
    "...KKMMERREPRRERRRRREPRREREEEMMMKK.",
    "...KKKMEREPRRRRERRREPRRRRMEEMMMMKK.",
    "....KKMEEPRRRRRREREPRRRRREMEMMMMKK.",
    "....KKMMPRRRRRRRREPRRRRREEEMMMMKKK.",
    "....KKMMMRRRRRRREPEREEEEEEMMMMMKK..",
    "....KKMMEERRREEMEEEMEEEEEMMMMMMKK..",
    "....KKMMEEMEEEMEEEEEMEEEMMMMMMMKK..",
    "....KKKMMMMMMMMEEEEEEMEMMMMMMMKKK..",
    ".....KKMMMMMMMMMMMMMMMMMMMMMMKKK...",
    ".....KKMMMMMMMMMMMMMMMMMMMMMKKK....",
    ".....KKKKKKKMMMMMMMMMMMMMMMKKK.....",
    "......KKKKKKKKKKKKKKKMMMMMKKK......",
    "...........KKKKKKKKKKKKKKKKK.......",
    "....................KKKKKKK........"
  ] };

  const thumb = { x: 21, y: 14, rows: [
    "..............KKKKKKK.....",
    ".............KMMMMMMMK....",
    "............KMMPPREEEMK...",
    "...........KMMPPIIPPREMK..",
    "..........KMMPPIIIPPPEEMK.",
    ".........KMMPPIIIPPPPREMMK",
    "........KMEPPPIIRRRRRREEMK",
    ".....KKKMEPPPEPRRRRRRREEMK",
    ".KKKKMMMEPPPPPERRRRRRREEMK",
    "KMMMMMERPPPPPRRERRRRREEMK.",
    "KMMEERRPPPPPRRRRERRRREEMK.",
    "KMMRRRRRRRRRRRRRRERREEEMK.",
    "KMMRRRRRERRRRRRRRREEEEMMK.",
    "KMMRRRRRRERRRRRRRREEEMMK..",
    "KMMERRRRRRERRRRRREEEMMK...",
    "KMMERRPRRRRERRRREEEMMK....",
    "KMMERRRPRRRRERREEEMMK.....",
    "KMMERRRRPRRRREEEEMMK......",
    "KMMERRRRRPRRREEEMMK.......",
    ".KEERRRRRRPREEEMMK........",
    ".KEEERRRRRREEEMMK.........",
    ".KEEERRRREEEEMMK..........",
    ".KEEERREEEEEMMMK..........",
    ".KEEEEEEEEEMMMK...........",
    ".KEEEEEEEEMMMK............",
    ".KEEEEEEEMMMK.............",
    ".KEEEEMMMMMK..............",
    ".KMMMMMMMKK...............",
    ".KMMMKKKK.................",
    "..KKK....................."
  ] };

  const cuff = { x: -2, y: 37, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKTTTTTTTTTTTTTTTTTTTTTTK..",
    "...KKEEETWWWWWWWWWFFFFFFFFFFFFFTK.",
    "..KEEPEJIIIIIIIIIIIIIIIIIIIIIIITJK",
    ".KEEPEEJIIFFFFFFFFFFFFFFFFFFFFITJK",
    ".KEEPKKJIIFFFFFFFFFFFFFFFFFFFFITJK",
    "KEEPK.KJIIFFFFFFFFFFFFFFFFFFFFITJK",
    "KEPEK.KJTITTTTTTTTTTTTTTTTTTTTTTJK",
    "KEEEK..KJTTTTTTTTTTTTTTTTTTTTTTJK.",
    ".KEEEKKKEJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KEEEEEEEEEKKKKKKKKKKKKKKKKKKKK...",
    "..KEEEEEEEK.......................",
    "...KKEEEKK........................",
    ".....KKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const grip = pulse(t, 5, 14, 19, 28) + .56 * pulse(t, 29, 33, 36, 42);
    stretch(mitt, 12, 40, 1 - grip * .05, 1 - grip * .055);
    bend(thumb, (j, y) => Math.min(y - 36, 0) * grip * .31, Math.round(grip * 1.45));
    paint(cuff);
    return canvas;
  };
})();
return ovenmitt_16bit;
},
function(){
const mixingbowl_16bit = (() => {
  // ボウル　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const outside = { x: 0, y: 10, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    "KDBSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    "KDBSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    ".KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDK",
    ".KDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDADK.",
    ".KDBADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDADK.",
    ".KDDSADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDABDK.",
    ".KDDBADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDABDK.",
    "..KDBAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAABDK.",
    "..KDBAACDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAABBDK.",
    "..KDBSACCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAAAABDK..",
    "..KDDSACCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDSSSBAAAABDK..",
    "...KDBSACCCCCCCCCAAAAAAAAAAAAAAAAAAASSSSSBAAABDDK..",
    "...KDBSACCCCCCCCCAAAAAAAAAAAAAAAAAAASSSSSAAAABDK...",
    "....KDSSCCCCCCCCCCAAAAAAAAAAAAAAAAAASSSSBAAABDDK...",
    "....KDBSACCCCCCCCCAAAAAAAAAAAAAAAAASSSSSBAABBDK....",
    ".....KDBSACCCCCCCCAAAAAAAAAAAAAAAAASSSSBBAABDDK....",
    ".....KDDBSAACCCCCCAAAAAAAAAAAAAAAAASSSBBAABDDK.....",
    "......KDDBSSACCCCCCAAAAAAAAAAAAAAASSSBBBABDDK......",
    ".......KDBBSSAAACCCAAAAAAAAAAAAASSSSCCBBBBDK.......",
    "........KDBBSSSAAAAAAAAAAAAAAAASSSCCCCBBBDDK.......",
    "........KDDBBBSSSAAAAAAAAAAAASSSCCCCCBBBDDK........",
    ".........KDDDBBBSSSSSSSSSSSSSSCCCCCBBBBDDK.........",
    "..........KDDDDBBBBBBBSSSSSSSBCCCBBBBBDDK..........",
    "...........KKDDDDBBBBAAAAAAABBBBBBBBDDKK...........",
    ".............KKDDDDDDDDDBBBBBBBBDDDDKK.............",
    "...............KKKDDDDDDDDDDDDDDDKKK...............",
    "..................KKKKKKKKKKKKKKK.................."
  ] };

  const inside = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKK...........",
    "........KKKKKKKKCCCCCWWWWWWWWWWWCCCCCCCKKKKKKKK........",
    "......KKKKKKCCWWWWWWWWBBBBBBBBBBBWWWWWWCCCCKKKKKK......",
    "....KKKKKCCWWWWWBBDDDDDDDDDDDDDDDDDDDBBWWWCCCCKKKKK....",
    "...KKKKCWWWWBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBWWCCCKKKK...",
    "..KKKCWWWWBDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDDBWWCCCKKK..",
    ".KKKCWWWBDDDDDDDDDDDDDDDDDDAAAAAAAAAAASBBBBBBBBWCCCKKK.",
    ".KKCWWWDDDDDDDDDDDDAAAAAAAAAAAAAAAAAAAABBBBBBBBBWCCCKK.",
    "KKKWWWDDDDDDDDDAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBSBWCCKKK",
    "KKWWWBDDDDDDDDSAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBSBWCCKK",
    "KKWWWSDDDDDDDSAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBSWCCKK",
    "KKWWWSDDDDDSSSAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBSSWCCKK",
    "KKBWWSDDDDSSSAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBSSCCBKK",
    "KKBCWWSSSSSSSAAAAAAAAAABBBBBBBBBAAAAAAAASBBBBBBSSACCBKK",
    "KKKBCWWSSSSSAAAAABBBBBBBBBBBBBBBBBBBBBAASBBBBBSAACCBKKK",
    ".KKBBCWWWSSSAAABBBBBBBBSSSSSSSSSBBBBBBBBSBBBSAACCCBBKK.",
    ".KKKBBBCWWWSSSBBBSSSSSSSSSSSSSSSSSSSSSBBBSSAACCCBBBKKK.",
    "..KKBBBBBCCWWWWBSSSSSSSSSSSSSSSSSSSSSSSBWWCCCCBBBBBKK..",
    "..KKKKBBBBWWWWWWWSSSSSSSSSSSSSSSSSSSSSWCCCCBBBBBBKKKK..",
    "...KKKKBBBWWWWWWWWCCCWWSSSSSSSSSCCCCCCCBBBBBBBBBKKKK...",
    ".....KKKBBBBBWWWWWWWWBCCCCCCCCCCCBBBBBBBBBBBBBBKKK.....",
    "......KKKKBBBBBBBWWWWBBBBBBBBBBBBBBBBBBBBBBBBKKKK......",
    ".......KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKK.......",
    ".........KKKKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKKKK.........",
    "............KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK............",
    "................KKKKKKKKKKKKKKKKKKKKKKK................",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const motion = Math.sin(t * Math.PI / 28);
    for (const part of [outside, inside]) {
      const inner = part === inside;
      part.rows.forEach((row, j) => {
        const y = part.y + j;
        const off = Math.round(motion * (39 - y) * .034);
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          const line = inner ? 30 - motion * 9 - y * .39 : 9 + motion * 6 + (y - 21) * .66;
          let c = row[i];
          if (c !== "." && c !== "K" && c !== "D") {
            const d = Math.abs(line - x);
            if (d < 1.7) c = "W";
            else if (d < 4) c = "C";
            else if (d > 7 && d < 9 && inner && y > 4 && y < 17) c = "S";
          }
          dot(x + off, y, c);
        }
      });
    }
    return canvas;
  };
})();
return mixingbowl_16bit;
},
function(){
const stovetop_16bit = (() => {
  // ガスコンロ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", E: "#c21734",
    Y: "#ffec76", a: "#122545", c: "#178ada", n: "#9ceeff"
  };

  const unit = { x: -2, y: 1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    "....KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKKK....",
    "....KKBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABBKK....",
    "....KKBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK....",
    "...KKKBCCCCCCCCCCCCCCCBBBBBBBBBCCCCCCCCCCCCCCABKKK...",
    "...KKBBCCCCCCCCCDBBBBBBKBBBBBKBBBBBBDCCCCCCCCABBKK...",
    "...KKBACCCCCCDBBBBBKKBBBBBBBBBBBKKBBBBBDCCCCCAABKK...",
    "...KKBCCCCCDBBBBKKKKBBSSSSSSSBBBBKKKKBBBBDCCCAABKKK..",
    "..KKKBCCCCDBBBBKKKKBBBBBBBBBBBBBBBKKKKBBBBDCCCABBKK..",
    "..KKBACCCDBBBBKKKKDDBBBBBBBBBBBBBDDKKKKBBBBDCCAABKK..",
    "..KKBCCCDDBBBBKKKKKDDBBBBBBBBBBBDDKKKKKBBBBDDCAABKK..",
    ".KKKBCCCDDBBBBKKKKKKDDDDBBBBBDDDDKKKKKKBBBBDDCAABKKK.",
    ".KKBCCCCDDDBBBBKKKKKKKKKDDDDDKKKKKKKKKBBBBDDDCCAABKK.",
    ".KKBCCCCSDDDBBBBKKKKKKKKKKKKKKKKKKKKKBBBBDDDSCCAABKK.",
    "KKKBCCCCCSDDDDBBBBBKKKKKKKKKKKKKKKBBBBBDDDDSCCCAABKKK",
    "KKBCCCCCCCSDDDDDDBBBBBBKKKKKKKBBBBBBDDDDDDSCCCCAAABKK",
    "KKBCCCCCCCCSSDDDDDDDDDBBBBBBBBBDDDDDDDDDSSCCCCCCAABKK",
    "KKBCCCCCCCCCSSSSDDDDDDDDDDDDDDDDDDDDDSSSSCCCCCCCAABKK",
    "KKBCCCCCCCCCCCSSSSSSSSDDDDDDDDDSSSSSSSSCCCCCCCCCAABKK",
    "KKBACCCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSCCCCCCCCCCCCAABKK",
    "KKBACCCCCCCCCCCCCCCCCCSSSSSSSSSCCCCCCCCCCCCCCCCCAABKK",
    "KKBAWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKK",
    "KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSBSSSBBBDSSSSSSSSSSSSSSSSSSSBKK",
    "KKBSCCCCCCCCCCCCCCCCCCBSSSSSBBBDCCCCCCCCCCCCCCCCSSBKK",
    "KKBSCCCCCCCCCCCCCCCCCCSSSSSSSBBDDCCCCCCCCCCCCCCCSSBKK",
    "KKBSAAAAAAAAAAAAAAAAABBSSSSSBBBBDAAAAAAADBBBDAAASSBKK",
    "KKBSAAADDDDDDDDDDAAAABBBSSSBBBBBDKAAAAADEEEEADAASSBKK",
    "KKBSAAADDDDDDDDDDAAAABBBBBBBBBBBDKAAAAADEEEEBDAASSBKK",
    "KKBSAAAAAAAAAAAAAAAAAKBBBBBBBBBDDKAAAAADDBBBDDAASSBKK",
    "KKBSAAADDDDDDDDDDAAAAABBBBBBBBBDKAAAAAAADDDDDAAASSBKK",
    "KKBSAAADDDDDDDDDDAAAAAKBBBBBBBDKKAAAAAAAAAAAAAAASSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSKKDDDDDKKSSSSSSSSSSSSSSSSSSBKK",
    "KKBBSSSSSSSSSSSSSSSSSSSSKKKKKKKSSSSSSSSSSSSSSSSSSBBKK",
    "KKKBBSSSSSSSSSSSSSSSSSSSSSKKKSSSSSSSSSSSSSSSSSSSBBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKKKK..",
    "...KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKKK...",
    "...KKKDDDDDDKKK......................KKKDDDDDDKKK....",
    "....KKKKKKKKKK........................KKKKKKKKKK.....",
    ".....KKKKKKKK..........................KKKKKKKK......"
  ] };

  const trivet = { x: 5, y: 10, rows: [
    "KKKKKK............................KKKKK",
    "KDDDDKKK........................KKKBBBK",
    "KDDDDDDKKK....................KKKBBBBBK",
    "KDDDDDDDDKK.................KKKBBBBBKKK",
    "KDDDKKKKKKK.................KKKBBBKKKKK",
    "KDDKKK.KKKK.................KKKK.KKKKKK",
    ".DDKKK...KK.................KK...KKKKKK",
    "...KKK...........................KKKK..",
    ".....K...........................KK...."
  ] };

  const rearProngs = { x: 13, y: 3, rows: [
    "...KK.............KK...",
    "KKBKKK...........KKBKKK",
    "KKKBKKK.........KKBKKKK",
    ".KKKBKK.........KBKKKK.",
    ".KKKKBKK.......KKKKKKK.",
    "..KKKKKKK.....KKKKKKK..",
    "...KKKKK.......KKKKK...",
    ".....K...........K....."
  ] };

  const frontProngs = { x: 11, y: 15, rows: [
    "......KK...........KK......",
    ".....KKKKK.......KKKKK.....",
    "....KKBBKK.......KKKBBK....",
    "..KKKBBBK.........KKBBBKK..",
    ".KKBBBBKK.........KKKBBBBK.",
    "KKBBBBKK..........KKKKBBBBK",
    "KKBBKKK............KKKKKBBK",
    "KKKKKK..............KKKKKKK",
    "KKKKK.................KKKKK"
  ] };

  const flame = { x: -2, y: -7, rows: [
    "...a.",
    "..aa.",
    "..ac.",
    ".acc.",
    ".acca",
    "acnca",
    "acnca",
    "acnca",
    ".aaa."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(unit);
    paint(rearProngs);
    const on = pulse(t, 4, 12, 39, 49);
    const a = -1.65 + 2.3 * on;
    stroke(25, 33, 25 + Math.round(Math.cos(a) * 4), 33 + Math.round(Math.sin(a) * 4), 2, "W");
    if (on > .1) {
      for (let i = 0; i < 12; i++) {
        const b = i * Math.PI / 6;
        const x = 24 + Math.round(Math.cos(b) * 11);
        const y = 14 + Math.round(Math.sin(b) * 5);
        const h = (1.08 + .24 * Math.sin(i * 2.6 + t * Math.PI / 3)) * on;
        stretch(flame, 0, 0, 1, h, x, y);
      }
      span(38, 32, 4, "Y");
    }
    paint(trivet);
    paint(frontProngs);
    return canvas;
  };
})();
return stovetop_16bit;
},
function(){
const ovencooker_16bit = (() => {
  // オーブン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", j: "#482333", H: "#733828",
    J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const housing = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    ".KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCSKKK.",
    "KKKSCWWWAAAWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAACCCSSKKK",
    "KKBACCCCKKAACCCCCCDBBBBBBBBBBBBBBBDCCCCCCCKKAACCASBKK",
    "KKBACCCCKKCAACCCCDBKKKKKKKKKKKKKKBBDCCCCCCKKCAACASBKK",
    "KKBACDACKKAAADCCCDKBBBBBBBBBBBBBBBBDCCCDACKKAAADASBKK",
    "KKBACDAAKKAAADCCCDKBBBBBBBBBBBBBBBBDCCCDAAKKAAADASBKK",
    "KKBACDDAAAAADDCCCDBBBBBBBBBBBBBBBBBDCCCDDAAAAADDASBKK",
    "KKBACCDDAAADDCCCCDDBBBBBBBBBBBBBBBDDCCCCDDAAADDCASBKK",
    "KKBACCCDDDDDCCCCCCDDDDDDDDDDDDDDDDDCCCCCCDDDDDCCASBKK",
    "KKBACCCCDDDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDDDCCCASBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBAAAAKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKAAASBKK",
    "KKBAAAKCCCWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAKAASBKK",
    "KKBAADKSSSWWWWWWWWWWWWWWWSSSSSSSSSSSSSSSSSSSSBKDASBKK",
    "KKBADDKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKDDSBKK",
    "KKBADKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKDSBKK",
    "KKBADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSBKK",
    "KKBADKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKDSBKK",
    "KKBADKKBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBKKDSBKK",
    "KKBADKKBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBKKDSBKK",
    "KKBADKKBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDBBKKDSBKK",
    "KKBADKKBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBKKDSBKK",
    "KKBADKKBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBKKDSBKK",
    "KKBADKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKDSBKK",
    "KKBADKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKDSBKK",
    "KKBADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSBKK",
    "KKBAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDASBKK",
    "KKBSAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDASSBKK",
    "KKKBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKK...",
    "...KKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDKK...",
    "...KKKDDDDDDKKK.......................KKKDDDDDDKKK...",
    "....KKKKKKKKKK.........................KKKKKKKKKK....",
    ".....KKKKKKKK...........................KKKKKKKK....."
  ] };

  const burners = { x: 7, y: 20, rows: [
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "...................................",
    "...................................",
    "...................................",
    "...................................",
    "...................................",
    "...................................",
    "...................................",
    "...................................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK"
  ] };

  const grate = { x: 6, y: 19, rows: [
    ".....SSSSSS..........................",
    "....SSSSSS...BB......................",
    "...SSSSSS...BBB......................",
    "..SSSSSS...BBB.......................",
    ".SSSSSS...BBB........................",
    "SSSSSS...BBB.........................",
    "SSSSS...BBB..........................",
    "SSSSSBBBSBBBSBBBSBBBSBBBSBBBSBBBSBB.B",
    "SSSS..BBS...S...S...S....S...S...S.BB",
    "SSS..BBS...S....S...S....S...S....SBB",
    "SAAABBBAAAAAAAAAAAAAAAAAAAAAAAAAABBBB",
    ".KKBBBKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBB",
    "..BBB..........................BBBBB.",
    "..BB..........................BBBBB..",
    ".............................BBBBB...",
    "............................BBBBB....",
    "...........................BBBBB.....",
    "..........................BBBBB......"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(housing);
    const warm = pulse(t, 4, 22, 43, 64);
    const level = Math.floor(4 * warm);
    for (let i = 0; i < 5; i++) {
      span(17 + i * 3, 6, 2, warm * 5 > i ? "G" : "D");
    }
    const heat = ["B","M","E","R","G"][level];
    if (warm > .15) {
      for (let y = 20; y < 36; y++) {
        const near = Math.min(y - 20, 35 - y);
        const shade = near < 5 ? ["D","j","M","H","o"][level] : level > 2 ? "J" : "j";
        span(8, y, 33, shade);
      }
    }
    paint(burners);
    for (const y of [21, 33]) {
      span(9, y, 31, heat);
      if (level >= 3) span(9, y === 21 ? 23 : 32, 31, "R");
      span(10, y + 1, 29, level >= 4 ? "Y" : heat);
    }
    paint(grate);
    return canvas;
  };
})();
return ovencooker_16bit;
},
function(){
const kitchensink_16bit = (() => {
  // 流し台　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", Q: "#174552",
    Z: "#23858d", X: "#55c5bf", z: "#9af9de", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const counter = { x: -2, y: 9, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK....",
    "...KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKK...",
    "...KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKK...",
    "...KKSCCCBDDDDDDDDDDDDDDDDDDDDDBCCSSSSSSSSSSSSSCCSKK...",
    "..KKKCCCCBDDDDDDDDDDDDDDDDDDDDDBCCCWWWWWWWWWWWCCCCKKK..",
    "..KKBCCCBDDDDDDDDDDDDDDDDDDDDDDBCCSSSSSSSSSSSSSSCCBKK..",
    ".KKKCCCCBDDSSSSSSSSSSSSSSSSSSDDDCCCCWWWWWWWWWWWWCCCKKK.",
    ".KKBCCCBBDSAAAAAAAABBBAAAAASSSDDBCCSSSSSSSSSSSSSSCCBKK.",
    ".KKCCCCBDDAAAAAAABBKKKBBAAAASSDDBCCCWWWWWWWWWWWWWCCCKK.",
    "KKKCCCBBDAAAAAAABKKKKKKKBAAAASSDBCCSSSSSSSSSSSSSSSCCKKK",
    "KKCCCCBBAAAAAAAAABBKKKBBAAAAAASBBCCCCCCCCCCCCCCCCCCCCKK",
    "KKCCCCCBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCCCCCCCCCCCCCKK",
    "KKBCCCCCBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCKK",
    "KKBWWWWWWWWWWWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAACBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKQXZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZQKKKK",
    ".KKQXZZZZZZZZZZZZZZZZZZZZzQQZZZZZZZZZZZZZZZZZZZZZZQKKK.",
    ".KKQXXzzXXXXXXXDBBBBBDXXXzQQXXXXDBBBBBDXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXDWWWCCCCDXXzQQXXXDWWWCCCCDXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXDDDDDDDXXXzQQXXXXDDDDDDDXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXzzXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXXXXXXXXXXXXXXXXXXXXXzQQXXXXXXXXXXXXXXXXXXXXXZQKK..",
    ".KKQXZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZQKK..",
    ".KKQXZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZQKK..",
    ".KKQZZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZQKK..",
    ".KKQQZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZQQKK..",
    ".KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK..",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const mixer = { x: 5, y: -1, rows: [
    "........KKK........",
    ".....KKKBBBKK......",
    "....KBBCAAABBKK....",
    "...KBBWWAAAAABBK...",
    "...KBWWWBBAAAAABK..",
    "..KBWWWCBBBBCCABK..",
    "..KAWWCBKKBBCCBBK..",
    ".KBACCBK..KBCCCBK..",
    ".KBAABBK..KBBCCBBK.",
    ".KBAABBK...KDBBBDK.",
    ".KBAABBK..KDCCCCCDK",
    ".KBAABBK..KDDBBBDDK",
    ".KBSSSBK...KDDDDDK.",
    "KBCCCCCBK...KKKKK..",
    "KBBSSSBBK..........",
    ".KBBBBBK...........",
    "..KKKKK............"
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
    paint(counter);
    const run = pulse(t, 6, 12, 26, 31);
    if (run > 0) {
      const top = 10 + Math.round(9 * pulse(t, 26, 31, 32, 33));
      const end = 10 + Math.round(10 * pulse(t, 6, 12, 35, 36));
      if (end >= top) {
        stroke(19, top, 18, end, 3, "c");
        stroke(19, top, 18, end, 2, "d");
        const drop = 12 + t % 7;
        if (drop <= end && drop >= top) dot(18, drop, "W");
      }
      if (end === 20) {
        const width = 2 + t % 3;
        span(18 - width, 20, 2 * width + 1, "n");
        span(17, 19, 3, "W");
      }
    }
    paint(mixer);
    return canvas;
  };
})();
return kitchensink_16bit;
},
function(){
const mop_16bit = (() => {
  // モップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", D: "#35314b", B: "#5a5886", S: "#8189b7",
    A: "#afbde0", C: "#d8e3ff", W: "#fffffa", a: "#1c296a",
    b: "#2340a2", c: "#336ad7", d: "#6f9fff", n: "#9cdbff"
  };

  const pole0 = { x: 16, y: -2, rows: [
    "...................KKKKKKK.",
    "..................KKKKKKKKK",
    ".................KKKbbbbDKK",
    "................KKKcccaaDKK",
    "................KKanncaaDKK",
    "...............KKKcnncaaDKK",
    "...............KKannncaaDKK",
    "..............KKKcnncaaaKKK",
    ".............KKKannncaaDKK.",
    ".............KKdcnncaaaKKK.",
    "............KKKannncaaDKK..",
    "............KKdanncaaaKKK..",
    "...........KKKdaaaaaaKKK...",
    "..........KKKddaaaaaaKK....",
    "..........KKdddaaaaaKKK....",
    ".........KKKddccbbDDKK.....",
    "........KKKdddcbbDDKKK.....",
    ".......KKKWddccbbDKKK......",
    ".......KKWdddcbbDDKK.......",
    "......KKKWddccbbDKKK.......",
    "......KKWddccbbDDKK........",
    ".....KKKWddcbbDDKKK........",
    "...KKKKWddccbbDKKK.........",
    "..KKKKWddccbbDDKK..........",
    ".KKKSKWddcbbbDKKK..........",
    ".KKDDSSdccbbDDKK...........",
    ".KKDDDDSSbbDDKKK...........",
    ".KKKDDDDDSbDKKK............",
    ".KKKddDDDDDDKK.............",
    ".KKdddcbDDDKKK.............",
    "KKKddccbbDDKK..............",
    "KKdddcbbDDKKK..............",
    "KKddccbbDKKK...............",
    "KKcccbbDDKK................",
    "KKbbbbbDKKK................",
    "KKbbbbDDKK.................",
    "KKDDDDDKKK.................",
    "KKKKKKKKK..................",
    ".KKKKKKK..................."
  ] };

  const pole1 = { x: 16, y: -2, rows: [
    "....................KKKKKKK.",
    "...................KKKKKKKKK",
    "..................KKKbbbbDKK",
    ".................KKKcccaaDKK",
    ".................KKanncaaDKK",
    "................KKKcnncaaDKK",
    "...............KKKannncaaDKK",
    "...............KKdcnncaaaKKK",
    "..............KKKannncaaDKK.",
    "..............KKdcnncaaaKKK.",
    ".............KKKannncaaKKK..",
    "............KKKdanncaaaKK...",
    "............KKddaaaaaaKKK...",
    "...........KKKddaaaaaaKK....",
    "..........KKKdddaaaaaKKK....",
    "..........KKdddccbbDKKK.....",
    ".........KKKddccbbDDKK......",
    "........KKKWddcbbDDKKK......",
    "........KKWddccbbDKKK.......",
    ".......KKKWdccbbDDKK........",
    "......KKKWddcbbbDKKK........",
    "......KKdWdccbbDDKK.........",
    "...KKKKKWdccbbDDKKK.........",
    "..KKKKKWddcbbbDKKK..........",
    ".KKKSKKWdccbbDDKK...........",
    ".KKDDSSddcbbDDKKK...........",
    ".KKDDDDSScbbDKKK............",
    ".KKKDDDDDSSDDKK.............",
    ".KKKddDDDDDDKKK.............",
    ".KKdddccDDDKKK..............",
    "KKKddccbbDDKK...............",
    "KKdddcbbbDKKK...............",
    "KKddccbbDDKK................",
    "KKcccbbDDKKK................",
    "KKbbbbbDKKK.................",
    "KKbbbbDDKK..................",
    "KKDDDDDKKK..................",
    "KKKKKKKKK...................",
    ".KKKKKKK...................."
  ] };

  const pole2 = { x: 16, y: -2, rows: [
    "......................KKKKKKK.",
    ".....................KKKKKKKKK",
    "....................KKKbbbbDKK",
    "...................KKKcccaaDKK",
    "...................KKcnncaaDKK",
    "..................KKKnnncaaDKK",
    ".................KKKcnncaaaDKK",
    "................KKKcnnncaaaKKK",
    "................KKannncaaaDKK.",
    "...............KKKcnncaaaaKKK.",
    "..............KKKannncaaaKKK..",
    "..............KKdanncaaaDKK...",
    ".............KKKdaaaaaaDKKK...",
    "............KKKddaaaaaaKKK....",
    "...........KKKdddaaaaaKKK.....",
    "..........KKKdddccbbDDKK......",
    ".........KKKKddccbbDDKKK......",
    "........KKKWdddcbbbDKKK.......",
    "........KKWdddccbbDDKK........",
    ".......KKKWddccbbDDKKK........",
    ".......KKWdddcbbbDKKK.........",
    "......KKKWddccbbDDKK..........",
    "....KKKKWddccbbDDKKK..........",
    "...KKKKWddccbbDDKKK...........",
    "..KKKSKWddcbbbDKKK............",
    "..KKDDSSdccbbDDKK.............",
    "..KKDDDDSSbbDDKKK.............",
    "..KKKDDDDDSbDKKK..............",
    ".KKKdddDDDDDDKK...............",
    ".KKdddccbDDDKKK...............",
    "KKKddccbbbDKKK................",
    "KKdddcbbbDDKK.................",
    "KKddccbbDDKKK.................",
    "KKcccbbDDKKK..................",
    "KKbbbbbDKKK...................",
    "KKbbbbDDKK....................",
    "KKDDDDDKKK....................",
    "KKKKKKKKK.....................",
    ".KKKKKKK......................"
  ] };

  const pole3 = { x: 16, y: -2, rows: [
    ".......................KKKKKKK.",
    "......................KKKKKKKKK",
    ".....................KKKbbbbDKK",
    "....................KKKcccaaDKK",
    "....................KKcnncaaDKK",
    "...................KKKnnncaaDKK",
    "..................KKKcnncaaaDKK",
    ".................KKKcnnncaaaKKK",
    ".................KKannncaaaDKK.",
    "................KKKcnncaaaaKKK.",
    "...............KKKannncaaaKKK..",
    "..............KKKdanncaaaKKK...",
    "..............KKddaaaaaaDKK....",
    ".............KKKddaaaaaaKKK....",
    "............KKKdddaaaaaKKK.....",
    "...........KKKdddccbbDKKK......",
    "..........KKKdddccbbDDKK.......",
    ".........KKKWddccbbDDKKK.......",
    ".........KKWdddcbbDDKKK........",
    "........KKKWddccbbDKKK.........",
    ".......KKKWddccbbDDKK..........",
    ".......KKWddccbbDDKKK..........",
    "....KKKKKWddcbbbDKKK...........",
    "...KKKKKWddccbbDDKK............",
    "..KKKSKWddccbbDDKKK............",
    "..KKDDSSdccbbDDKKK.............",
    "..KKDDDDSSbbbDKKK..............",
    "..KKKDDDDDSbDDKK...............",
    "..KKdddDDDDDDKKK...............",
    ".KKKddccbDDDKKK................",
    "KKKdddcbbbDKKK.................",
    "KKdddccbbDDKK..................",
    "KKddccbbDDKKK..................",
    "KKcccbbDDKKK...................",
    "KKbbbbbDKKK....................",
    "KKbbbbDDKK.....................",
    "KKDDDDDKKK.....................",
    "KKKKKKKKK......................",
    ".KKKKKKK......................."
  ] };

  const pole4 = { x: 16, y: -2, rows: [
    "........................KKKKKKK.",
    ".......................KKKKKKKKK",
    "......................KKKbbbbDKK",
    ".....................KKKcccaaDKK",
    "....................KKKcnncaaDKK",
    "....................KKdnnncaaDKK",
    "...................KKKcnncaaaDKK",
    "..................KKKcnnncaaaKKK",
    ".................KKKannncaaaKKK.",
    ".................KKdcnncaaaaKK..",
    "................KKKannncaaaKKK..",
    "...............KKKdanncaaaKKK...",
    "..............KKKddaaaaaaKKK....",
    ".............KKKdddaaaaaaKK.....",
    ".............KKdddcaaaaaKKK.....",
    "............KKKddccbbDDKKK......",
    "...........KKKdddcbbbDKKK.......",
    "..........KKKWddccbbDDKK........",
    ".........KKKWddccbbDDKKK........",
    ".........KKWddccbbDDKKK.........",
    "........KKKWdccbbbDKKK..........",
    ".......KKKWddcbbbDDKK...........",
    "....KKKKKWddccbbDDKKK...........",
    "...KKKKKWddccbbDDKKK............",
    "..KKKSKWddccbbDDKKK.............",
    "..KKDDSSddcbbbDKKK..............",
    "..KKDDDDSScbbDDKK...............",
    "..KKKDDDDDSbDDKKK...............",
    "..KKdddDDDDDDKKK................",
    ".KKKddccbDDDKKK.................",
    "KKKdddcbbbDDKK..................",
    "KKdddccbbDDKKK..................",
    "KKddccbbDDKKK...................",
    "KKcccbbbDKKK....................",
    "KKbbbbbDDKK.....................",
    "KKbbbbDDKKK.....................",
    "KKDDDDDKKK......................",
    "KKKKKKKKK.......................",
    ".KKKKKKK........................"
  ] };

  const pole5 = { x: 16, y: -2, rows: [
    "..........................KKKKKKK.",
    ".........................KKKKKKKKK",
    "........................KKKbbbbDKK",
    ".......................KKKcccaaDKK",
    "......................KKKcnncaaDKK",
    ".....................KKKcnnncaaDKK",
    ".....................KKannncaaaDKK",
    "....................KKKcnncaaaaKKK",
    "...................KKKcnnncaaaKKK.",
    "..................KKKcnnncaaaDKK..",
    ".................KKKannncaaaDKKK..",
    "................KKKdanncaaaaKKK...",
    "...............KKKddaaaaaaaKKK....",
    "...............KKdddaaaaaaKKK.....",
    "..............KKKddcaaaaaKKK......",
    "............KKKKdddcbbbDDKK.......",
    "...........KKKKdddccbbDDKKK.......",
    "..........KKKWdddccbbDDKKK........",
    ".........KKKWdddccbbDDKKK.........",
    ".........KKWdddccbbDDKKK..........",
    "........KKKWddccbbbDKKK...........",
    ".......KKKWddccbbbDDKK............",
    ".....KKKKWdddcbbbDDKKK............",
    "....KKKKWdddccbbDDKKK.............",
    "...KKKSWdddccbbDDKKK..............",
    "...KKDDSddccbbDDKKK...............",
    "...KKDDDSScbbbDKKK................",
    "...KKWDDDDSbbDDKK.................",
    "..KKKddDDDDbDDKKK.................",
    ".KKKdddcbDDDDKKK..................",
    "KKKdddccbbDDKKK...................",
    "KKdddccbbDDKKK....................",
    "KKddccbbbDKKK.....................",
    "KKcccbbbDDKK......................",
    "KKbbbbbDDKKK......................",
    "KKbbbbDDKKK.......................",
    "KKDDDDDKKK........................",
    "KKKKKKKKK.........................",
    ".KKKKKKK.........................."
  ] };

  const pole6 = { x: 16, y: -2, rows: [
    "...........................KKKKKKK.",
    "..........................KKKKKKKKK",
    ".........................KKKbbbbDKK",
    "........................KKKcccaaDKK",
    ".......................KKKcnncaaDKK",
    "......................KKKcnnncaaDKK",
    ".....................KKKannncaaaDKK",
    ".....................KKdcnncaaaaKKK",
    "....................KKKcnnncaaaKKK.",
    "...................KKKcnnncaaaKKK..",
    "..................KKKannncaaaDKK...",
    ".................KKKdanncaaaaKKK...",
    "................KKKddaaaaaaaKKK....",
    "...............KKKdddaaaaaaKKK.....",
    "..............KKKdddcaaaaaKKK......",
    ".............KKKdddccbbDDKKK.......",
    "............KKKdddccbbDDKKK........",
    "...........KKKWddccbbbDKKK.........",
    "..........KKKWdddcbbbDDKK..........",
    "..........KKWdddccbbDDKKK..........",
    ".........KKKWddccbbDDKKK...........",
    "........KKKWddccbbDDKKK............",
    ".....KKKKKWddccbbDDKKK.............",
    "....KKKKKWddccbbDDKKK..............",
    "...KKKSKWddccbbbDKKK...............",
    "...KKDDSSdccbbbDDKK................",
    "...KKDDDdSSbbbDDKKK................",
    "...KKKDDDDbSbDDKKK.................",
    "..KKKddDDDDbDDKKK..................",
    ".KKKdddccDDDDKKK...................",
    "KKKdddccbbDDKKK....................",
    "KKdddccbbDDKKK.....................",
    "KKddccbbbDKKK......................",
    "KKcccbbbDDKK.......................",
    "KKbbbbbDDKKK.......................",
    "KKbbbbDDKKK........................",
    "KKDDDDDKKK.........................",
    "KKKKKKKKK..........................",
    ".KKKKKKK..........................."
  ] };

  const clamp = { x: 2, y: 25, rows: [
    "...............KK.............",
    "...........KKKKDDKK...........",
    "........KKKDDDAAADDKK.........",
    "....KKKKDDDDDCCCAADDDK........",
    "..KKDDSSSSSCDCCCAADSDDKK......",
    ".KSSSCCCCCCCDCCCAADCSSSDKK....",
    ".KSSSCCCCCCCDDAAADDCCCSSSDKK..",
    ".KSSSSSSSSSSSDDDDDSCCCCCCSSDK.",
    ".KaaaaaaaaaaaaDDDaaaaaaaaCCDDK",
    "KDadddddddaaaaaaaaaaaaaaaCCDDK",
    "KDabbbbbbbbbbbbbbbbbaaaaaSSDK.",
    "KDDDDDDDDbbbbbbbbbbbbbbbbbSDK.",
    ".KKKKKKKDDDDDDDDDDDbbbbbbbDK..",
    "........KKKKKKKKKKKKDDDDDDDK..",
    "....................KKKKKKK..."
  ] };

  const threads = { x: -4, y: 31, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "........KKWCWCWCWCWCWCWCWCWCWCWCABKK......",
    "........KKWCWCWCWCWCWCWCWCWCWCWCABKK......",
    ".......KKKWCWCWCWCWCWCWCWCWCWCWCABKKK.....",
    ".......KKWCWCWCCWCWCWCWCWCCWCWCWCABKK.....",
    ".......KKWCWCWCAWCWCWCWCWCAWAWAWCABKK.....",
    ".......KKWCWCWCWCCWCWCWCCWBWBWBWCABKK.....",
    "......KKKWCWCWCWCAWCWCWCAWCWCWCWCABKKK....",
    "......KKWCWCWCCWCAWCWCWCBWCCWCWCWCABKK....",
    "......KKWCWCWCAWCAWCWCWCAWCAWAWAWCABKKK...",
    ".....KKKWCWCWCAWCAWCWCWCAWCBWBWBWCABKKKKK.",
    "....KKKWCWCWCCAWCAWCWCWCACWCWCCWCWWCABKKKK",
    "...KKKWCCWWCCAAWCAWCWCWCAACWCWAWACCWWCABKK",
    ".KKKKWCCWWCCAABWCWCCWCCWCBACAWBCBAWWCCABKK",
    "KKKKWCCACCCAABWCCWCACWAWCABABCWAWBCCCAABKK",
    "KKWWCCAWAAAABBWWWCCAACBWCABBAAWBCWAAAABBKK",
    "KKCCCAACBBBBBKWCCCAABAAWCABKWWCCACBBBBBKKK",
    "KKAAAABACCCABKCAAAABBWWCCABKCCCABACCCABKK.",
    "KKBBBBBBAAAABKABBBBBKCCCAABKAAAABBAAAABKK.",
    "KKKKKKKKBBBBBKBAAAABKAAAABBKBBBBBKBBBBBKK.",
    ".KKKKKKKKKKKKKKBBBBBKBBBBBKKKKKKKKKKKKKKK.",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..............KKKKKKKKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint([pole0, pole1, pole2, pole3, pole4, pole5, pole6][3 + Math.round(Math.sin(a) * 3)]);
    bend(threads, (j, y) => Math.max(0, y - 34) * Math.sin(a - .08 * j) * -.25);
    paint(clamp);
    return canvas;
  };
})();
return mop_16bit;
},
function(){
const flowerpot_16bit = (() => {
  // 植木鉢　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#461d23", H: "#722b21", J: "#a34125",
    O: "#c95932", T: "#e97a45", I: "#ffa86d", F: "#ffd499"
  };

  const clay = { x: 1, y: 11, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHJJOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    ".KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK.",
    "..KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK..",
    "..KKHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHKK..",
    "..KKHJOHHHHHHJJJJJJJJJJJJJJJJJHHHHHHHHJJHKK..",
    "..KKHJJOTIIHHHHHHHHHHHHHHHHHHHHHHHHOJJJJHKK..",
    "..KKKHJOOIIIIITHHHHHHHHHHHHHHHHHOOOJJJJJKKK..",
    "...KKHJOOTIIIITTTTTOOOOOOOOOOOOOOOOJJJJHKK...",
    "...KKHJOOTIIIITTTTTOOOOOOOOOOOOOOOOJJJJHKK...",
    "...KKHJOOTIIIITTTTTOOOOOOOOOOOOOOOOJJJJHKK...",
    "...KKHJOOOIIIIITTTTOOOOOOOOOOOOOOOOJJJJKKK...",
    "...KKKHJOOIIIIITTTTOOOOOOOOOOOOOOOOJJJHKK....",
    "....KKHJOOTIIIITTTTOOOOOOOOOOOOOOOJJJJHKK....",
    "....KKHJOOTIIIITTTTTOOOOOOOOOOOOOOJJJJHKK....",
    "....KKHJOOTIIIITTTTTOOOOOOOOOOOOOOJJJJHKK....",
    "....KKHHOOOIIIITTTTTOOOOOOOOOOOOOOJJJJKKK....",
    "....KKKHOOOTIIIITTTTOOOOOOOOOOOOOOJJJHKK.....",
    ".....KKHJOOTIIIITTTTOOOOOOOOOOOOOOJJJHKK.....",
    ".....KKHJOOTIIIITTTTOOOOOOOOOOOOOOJJJHKK.....",
    ".....KKHJOOOTTIITTTTOOOOOOOOOOOOOJJJJHKK.....",
    ".....KKHHOOOTTTTTTTTOOOOOOOOOOOOOJJJHKKK.....",
    ".....KKKHJOOTTTTTTTTOOOOOOOOOOOOOJJJHKK......",
    "......KKHJJOOOTTTTTTOOOOOOOOOOOOOJJJHKK......",
    "......KKHHJJOOOOOOTTTTTTTTTTTOOJJJJHKKK......",
    "......KKKHHHJJJJJJJOOOOOOOOJJJJJJHHKKK.......",
    ".......KKKKHHHJJJJJJJJJJJJJJJJJHHKKKK........",
    "........KKKKKHHHHHHHHHHHHHHHHHHHKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const rim = { x: -2, y: -2, rows: [
    "...................KKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKTTTTTTTTTTTKKKKKKKKKKK.........",
    "......KKKKKKKTTTTTTIIIIIIIIIIITTTTTTTTKKKKKKK......",
    "....KKKKKKTTIIIFFFIIjjjjjjjjjjjIIIIIITTTTKKKKKK....",
    "...KKKKTIIIFFFFFFFjjjjjjjjjjjjjjjjjjjHIIITTTKKKK...",
    "..KKKTIIFFFFFFFFjjjjjjjjjjjjjjjjjjjjjjjjHIITTTKKK..",
    ".KKKIIIIFFFFjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHIITTKKK.",
    "KKKTIIHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHTTTKKK",
    "KKTIIIHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHITTTKK",
    "KKTTIHHHjjjjjjJJJJJJJJJjjjjjjjjjjjjjjjjjjjjHHHTTTKK",
    "KKTTIIHHHjJJJJJJJJJJJJJJJJJJJJJJJjjjjjjjjjHHHTTTTKK",
    "KKHTTTHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjHHHHHTTTHKK",
    "KKHOTTTTHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHTTTTHHKK",
    "KKHOOTTTTTHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHTTTTTJHHKK",
    "KKHOOOTTTTTTTHHHJJJJJJJJJJJJJJJJJJJJJHTTTTTTJJJJHKK",
    "KKHOOOTTTOTTTTTTTTTTHHHHHHHHHHHTTTTTTTTTTOOOJJJJHKK",
    "KKHJOOOTTOIIIIIIIIIIIITTTTTTTTTTTTTTTTOOOOOOJJJJHKK",
    "KKHHOOOTTOIIIOOOOOOOTTIIIIIIIIIOOOOOOOOOOOOOJJJHHKK",
    "KKKHHOOTTOIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHKKK",
    ".KKKHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHHKKK.",
    "..KKKKHHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHHKKKK..",
    "...KKKKKKHHHHOOOOOOOOOOOOOOOOOOOOOOOOJHHHHKKKKKK...",
    ".....KKKKKKKKHHHHHHHJJJJJJJJJJJHHHHHHHKKKKKKKK.....",
    "........KKKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...................KKKKKKKKKKKKK..................."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const motion = Math.sin(t * Math.PI / 30);
    bend(clay, (j, y) => motion * (46 - y) * .056);
    const x = Math.round(2 * motion);
    paint(rim, x);
    const shineX = Math.round(19 + 9 * motion) + x;
    span(shineX - 4, 16, 8, "I");
    span(shineX - 2, 16, 4, "F");
    return canvas;
  };
})();
return flowerpot_16bit;
},
function(){
const vase_16bit = (() => {
  // 花瓶　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", Q: "#11465a", Z: "#027977",
    X: "#0dbea9", z: "#77f3d0", n: "#9af5ff"
  };

  const porcelain = { x: -2, y: -2, rows: [
    "...............KKKKKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKzzzzzzzzzXKKKKKKK..........",
    "........KKKzzzzzzQQQQQQQQQzzzzKKKK.........",
    "........KKzzzQQQQQQQQQQQQQQQQQzXKKK........",
    "........KKXzWWWWWQQQQQQQQQzzzzXXXKK........",
    "........KKQXWWWWWzzzzzzzzXXXXXXXQKK........",
    "........KKKQQXXXXXXXXXXXXXXXXXQQKKK........",
    ".........KKKQQQQQXXXXXXXXXQQQQQKKK.........",
    "..........KKKKQQQQQQQQQQQQQQQQKKK..........",
    "...........KKKQZzzQQQQQQQXXZZKKK...........",
    "............KKQZnnzzzXXXXXZZQKK............",
    "............KKQZnnzzzXXXXXZZQKK............",
    "............KKQZnnzzzXXXXXZZQKK............",
    "............KKQZnnzzzXXXXXZZQKK............",
    "............KKQZnnzzzXXXXXZZQKK............",
    "...........KKKQZnnzzzXXXXXZZQKK............",
    "..........KKKQZZzzzzXXXXXXXZQKKK...........",
    "..........KKQQZXzzzzXXXXXXXZQQKKK..........",
    ".........KKKQZZzzzzXXXXXXXXXZQQKKK.........",
    "........KKKQQZXzzzzXXXXXXXXXXZQQKK.........",
    ".......KKKQQZXzzzzXXXXXXXXXXXZQQKKK........",
    "......KKKQQZXzzzzzXXXXXXXXXXXXZQQKKK.......",
    ".....KKKQQZXzzzzzXXXXXXXZXXXXXXZQQKKKK.....",
    "....KKKQZXXXzzzzzXXXXXXXZZZXXXXXZQQKKKK....",
    "...KKKQZXXXzzzzzXXXXXXXXZZZZZXXXXZQQQKKK...",
    "..KKKQZXXXzWWzzzXXXXXXXZZZZZZZZXXXZZQQKKK..",
    ".KKKQZXXXzWWWzzzXXXXXXXZZZZZZZZZZXXZZQQKK..",
    ".KKQQZXXzzWWzzzXXXXXXXXZZZZZZZZZZZXZZZQKKK.",
    ".KKQQXXXzWWWzzzXXXXXXXXZZZZZZZZZZZXZZZQQKK.",
    ".KKQZXXXWWWzzzzXXXXXXXXZZZZZZZZZZZZZZZZQKK.",
    "KKKQZXXXWWzzzzzXXXXXXXZZZZZZZZZZZZZZZXZQKK.",
    "KKQQZXXzzzzzzzXXXXXXXXZZZZZZZZZZZZZXXXZQKKK",
    "KKQQXXXzzzzzzzXXXXXXXXZZZZZZZZZZZZZZXXZQQKK",
    "KKQZXXXzzzzzzzXXXXXXXXZZZZZZZZZZZZZXXXZZQKK",
    "KKQZXXXXzzzzzzzXXXXXXZZZZZZZZZZZZZZXXXZZQKK",
    "KKQZZXXXXzzzzzzXXXXXXZZZZZZZZZZZZZXXXZZZQKK",
    "KKKQZXXXXzzzzzzXXXXXXZZZZZZZZZZZZXzzXZZQKKK",
    ".KKQZXXXXXzzzzzXXXXXXZZZZZZZZZZZXzzzXZZQKK.",
    ".KKQQZXXXXXXzzzzXXXXZZZZZZZZZZXzzzzXXZQQKK.",
    ".KKQQZXXXXXXXXzzXXXXZZZZZZZZZXzzzzXXZZQQKK.",
    ".KKKQQZXXXXXXXXXXXXZZZZZZZZZXzzzXXXZZQQKKK.",
    "..KKQQZZZXXXXXXXXXXZZZZZZZZXXzzXXZZZZQQKK..",
    "..KKKQQZZZXXXXXXXXZZZZZZZZZZXXXXZZZZQQKKK..",
    "...KKKQQZZZXXXXXXXXXXZZZZZXXXXZZZZQQQKKK...",
    "....KKKQQZZZZXXXXXXXXXXXXXXXZZZZZQQQKKK....",
    ".....KKKKQQZZZZZZZZXXXXXXXZZZZZQQQKKKK.....",
    "......KKKKQQZZZZZZZZZZZZZZZZZZZQQKKKK......",
    "........KKKQQQQQQQQQQQQQQQQQQQQQKKK........",
    ".........KKQQZZXXXXXXXXXXXXZZZQQKK.........",
    ".........KKKQQZZZZZZZZZZZZZZZQQKKK.........",
    "..........KKQQQQQQQQQQQQQQQQQQQKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase = t * Math.PI / 36;
    const y0 = Math.round(1 + t * .81);
    porcelain.rows.forEach((row, j) => {
      const y = porcelain.y + j;
      const center = Math.round(14 + Math.sin(phase) * 2 - 6 * Math.exp(-((y - 29) ** 2) / 87));
      for (let i = 0; i < row.length; i++) {
        const x = porcelain.x + i;
        let c = row[i];
        if (c !== "K" && c !== "." && c !== "Q") {
          const d = (x - center) ** 2 / 5 + (y - y0) ** 2 / 41;
          if (d < 1) c = "W";
          else if (d < 3) c = "z";
          if (y > 20 && y < 41 && Math.abs(x - (28 + 3 * Math.sin(phase))) < 2 && Math.abs(y + y0 - 69) < 6) c = "X";
        }
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return vase_16bit;
}
]);
