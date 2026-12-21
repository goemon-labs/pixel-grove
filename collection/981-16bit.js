window.pixelBatch("981-16bit",[
function(){
const helmet_16bit = (() => {
  // 鉄兜　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const helm = { x: -2, y: -2, rows: [
    ".......................KKKKKKK.......................",
    "..................KKKKKKKKKKKKKKK....................",
    "................KKKKKKKKDDDDDKKKKKKKK................",
    "..............KKKKKDBBBBBBBBBBDDKKKKKKK..............",
    "............KKKKKDBBBBBBSSSSBCCBBDDDKKKK.............",
    "..........KKKKKDBBBBAACCCCCAACCCBBBBBDKKK............",
    ".........KKKKDBBBBAACCCCCCCCCCCCCBBBBBBKKKK..........",
    "........KKKDBBBBACCCCCCCCCCCCCCCCCCBBBBBKKKK.........",
    ".......KKKDBBBACCCCCCWWWWCCCCCCCCCCCBBBBBDKKK........",
    ".......KKDBBAACCCCWWWWWWWCCCCCCCCBCCCBBSBBDKKK.......",
    "......KKKDBAACCCWWWWWWWWWCCCCCCCCCBCCBBBSBDDKKK......",
    ".....KKKDBAACCCWWWWWWWWCCCCCCCCCCCCCCCBBBSBDDKKK.....",
    "....KKKDBSACCCWWWWWWCCCCCCCCCCCCCCCCCCBBBBBBDDKK.....",
    "....KKDBSACCCWWWWWCCCCCCCCCCCCCCCCCACCCBBBSBBDKKK....",
    "...KKKDBACCCWWWWWCCCCCCCCCCCCCCCCCAAACCBBBBBBDDKK....",
    "..KKKDBAACCWWWWWCCCCCCCCCCCCCCCCCAAAACCBBBBSBBDKKK...",
    "..KKDBBACCWWWWWCCCCCCCCCCCCCCCCAAAAAACCCBBBSBBDDKK...",
    "..KKDBAACCWWWWCCCCCCCCCCCCCCCCAAAAAAAACCBBBSSBBDKKK..",
    ".KKKDBAACCWWWCCCCCCCCCCCCCCCCAAAAAAAAACCCBBBSBBDDKKK.",
    ".KKDDSACCCCCCCCCCCCCCCCCCCCCAAAAAAAAAABCCBBBSSBBKKKK.",
    ".KKDBSACCCCCCCCCCCCCCCCCCCAAAAAAAAAAAABCCBBBKKKKKKKK.",
    ".KKDBAACWWWCCCCCCCCCCCCCCAAAAAAAAAAAASBBKKKKKKKKKKKK.",
    ".KKDBACCWWWCCCCCCCCCCCCAAAAAAAAAAAAAKKKKKKKKKKKKKKKK.",
    ".KKDBACCWWWCCCCCCCCCCCCAAAAAAAAAKKKKKKKKKKKKKKKKKKKK.",
    "KKKDBACCCCCCCCCCCCCCCCAAAAAAKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKDDAAACCCCCCCCCCCCCCCAAKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKDBAAACCCCCCCCCCCCCCKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDBAAACCCCCCCCCCCCCCKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDBSAACCCCCCCCCCCCCAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDBSAAACCDDCCCCCCCCAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDBSAAACCDDCCCCCCCAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDBSAAACCDDCCCCCCCAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKKDSSAACCDDCCCCCCAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKDSSAAACDDCCCCCCAAAKKKKKKKKKKKKKKKKKKKKKDDDDDKKKKKK",
    ".KKDBSAAACDDDCAAAAAAAAKKKKKKKKKKDDDDDDDDDDDDDDDKKKKKK",
    ".KKDBSSAAAADDAAAAAAAAAKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKK",
    ".KKDBSSAAAADDAAAAAAAASKKKKDDDDDDDDDDDDDDDDDDDDKKKKKKK",
    "KKKDBSSAAAADDAAAAAAAASKKKKDDDDDDDDDDDDDDDDDDDDKKKKKKK",
    "KKBBBBSAAAADDAAAAAAASSKKKKDDDDDDDDDDDDDDDDDDDDKKKKKK.",
    "KKBSSBBBBAADDAAAAAAASSKKKKDDDDDDDDDDDDDDDDDDDDKKKKKK.",
    "KKBSCCCSSBBBBAAAAAASBBBBBKDDDDDDDDDDDDDDDDDDDKKKKKK..",
    "KKBSCCCCCCCSSBBBBBBBSSSSSBBDDDDDDDDDDDDDDDDDDKKKKKK..",
    "KKBSSSCCCCCCCCCSSSSSSSSSSSSBBDDDDDDDDDDDDDDDKKKKKK...",
    "KKBSSSSSSSCCCCCCAAAAAASSSSSSBBBDDDDDDDDDDDKKKKKKKK...",
    "KKBSSSSSSSSSSSCCAAAAAASSSSSSSSBBBDDDDDDDKKKKKKKKK....",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDDKKKKKKKKKKK....",
    "KKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBKKKKKKKKKKK.....",
    "KKBBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBBBBKKKDKKKK.......",
    "KKKKKBBBBBBBBBSSSSSSSSSSSSSSSSSSSBBBBKKDDKKK.........",
    ".KKKKKKKKBBBBBBBBBBBSSSSSSSSSSSSBBBBDDDKKKK..........",
    "....KKKKKKKKKBBBBBBBBBBBBBSSSSBBBBBKKKKKKK...........",
    "........KKKKKKKKKBBBBBBBBBBBBBBBBBKKKKKK.............",
    "............KKKKKKKKKBBBBBBBBKKKKKKK.................",
    "................KKKKKKKKKKKKKKKKKKK..................",
    "....................KKKKKKKKKK......................."
  ] };

  const visor0 = { x: 12, y: 13, rows: [
    ".................................KKK.....",
    "...........................KKKKKKDDDK....",
    ".....................KKKKKKDDDDDDBBBDKK..",
    "...............KKKKKKDDDDDDBBBBAAAABBBDK.",
    "...........KKKKDDDDDDBBBBBSAAAAAAAAAASBDK",
    ".......KKKKDDDDBBBBBBSAAAAAAAAAAAASSBBBDK",
    "...KKKKDDDDBBBBBSAAAAAAAAAAAAASSBBBKKKDK.",
    ".KKDDDDDBBBSSAAAAAAAAAAAAASSBKKKKKKKKKDK.",
    "KDDDBBSSAAAAAAAAAAAAAASSKKKKKKKKKKKKKKK..",
    "KDBSSAAAAAAAAAAAAASKKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBSSSAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KDBSSSSSSKKKKKKKKKKKKKKKKKKKKKKKKKCCCK..",
    "..KBSSSSSSKKKKKKKKKKKKKKKKKKKCCCCCCCCCDK.",
    "..KDBSSSSSSKKKKKKKKKKKKKCCCCCCCCCCCCCBDDK",
    "..KDBSSSSSBKKKKKKKKCCCWWWWCAAAACCCCBBBDDK",
    "..KDDBSSSSSKKCCCCWWWWWWWWWAAAAACSBBBBBDDK",
    "...KDBSSSSCCCCWWWWWWWWWAAAAAAAASSBBBBBDDK",
    "...KDBSSSSSCAAWWWWAAAAAAAAAAAASSSDDBBBDDK",
    "...KDDBSSSSSAAAAAAAAAAAAAAADDASSSDDBBBDDK",
    "....KDBSSSSSSAAAAAAAAADDAAADDASSBDDBBBDDK",
    "....KDDBSSSSSAAADDAAACDDAAADDASSBDDBBBDK.",
    ".....KDDBSSSSAAWDDAAACDDAAADDASSBDDBBBDK.",
    "......KDBBSSSSAWDDDAACDDAAADDSSSBDDBBBDK.",
    ".......KDBSSSSAAWDDAACDDAAADDSSSBDDBBBDK.",
    "........KDBSSSAAWDDAACDDAAADDSSSBDDBBBDK.",
    "........KDDBSSSAADDAACDDAAADDSSSBBBBBBDK.",
    ".........KDBBSSAAAAAAADDAAADDSSBBBBBBDDK.",
    "..........KDBBBSAAAAAAAAAAAASSSBBBBBDDK..",
    "...........KDBBBBSAAAAAAAAAASSSBBBBDDK...",
    "............KKDBBBBBAAAAAAASSSSBBDDDK....",
    "..............KKDBBBBBAAASSBBBBBDDKK.....",
    "................KKDBBBBBBBBBBDDDDK.......",
    "..................KKDBBBBDDDDDKKK........",
    "....................KKDDDDKKKK...........",
    "......................KKKK..............."
  ] };

  const visor1 = { x: 12, y: 11, rows: [
    ".................................KK......",
    ".............................KKKKDDKK....",
    ".........................KKKKDDDDBBDDKK..",
    "......................KKKDDDDBBBBBBBBDDK.",
    "..................KKKKDDDBBBBBBSAAAAASBDK",
    "..............KKKKDDDDBBBBBSAAAAAAASBBBDK",
    "...........KKKDDDDBBBBBSAAAAAAAASBBBKKDK.",
    ".......KKKKDDDBBBBBSAAAAAAAASSBBKKKKKKDK.",
    "...KKKKDDDDBBBSSAAAAAAAAASSBKKKKKKKKKKK..",
    ".KKDDDDDBBSSAAAAAAAAAASSKKKKKKKKKKKKKKK..",
    "KDDDBBSSAAAAAAAAAAASKKKKKKKKKKKKKKKKKKK..",
    "KDBSSAAAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKCCK..",
    ".KDBSSSAASKKKKKKKKKKKKKKKKKKKKKKCCCCCCDK.",
    ".KDBSSSSSSKKKKKKKKKKKKKKKKKKCCCCCCCCCBDDK",
    "..KBSSSSSSKKKKKKKKKKKKKKCCCCCCCCCCCCBBDDK",
    "..KDBSSSSSSKKKKKKKKKCCWWWWCAAAACCSBBBBDDK",
    "..KDBSSSSSBKKKKKCWWWWWWWWWAAAAASSBBBBBDDK",
    "..KDDBSSSSSKCCWWWWWWWWWAAAAAAAASSBBBBBDDK",
    "...KDBSSSSCCCCWWWWAAAAAAAAAAAAASSDDBBBBDK",
    "...KDBSSSSSCAAAAAAAAAAAAAAADDASSSDDBBBBDK",
    "...KDDBSSSSSCAAAAAAAAADDAAADDASSSDDBBBBDK",
    "....KDBSSSSSSAAADDAAACDDAAADDASSSDDDBBBDK",
    "....KDDBSSSSSSAWDDDAACDDAAADDASSSBDDBBBDK",
    ".....KDDBSSSSSAAWDDAACDDDAAADDSSSBDDBBBDK",
    "......KDDBSSSSSAWDDDAACDDAAADDSSBBDDBBBDK",
    ".......KDDBSSSSAAWDDAACDDAAADDSSBBDDBBBDK",
    "........KDBBSSSSAADDAACDDAAADDSSBBBBBBDDK",
    ".........KDBBSSSAAAAAAADDAAADDSSBBBBBDDK.",
    "..........KDBBSSSAAAAAAAAAAAASSSBBBBDDK..",
    "...........KDBBBSSSAAAAAAAAAASSSBBBDDK...",
    "............KDDBBBBSSAAAAAAASSSSBBDDK....",
    ".............KKDDBBBBBBAAASSBBBBBDDK.....",
    "...............KKKDDBBBBBBBBBBDDDDK......",
    "..................KKDDBBBBDDDDDKKK.......",
    "....................KKKDDDDKKKK..........",
    ".......................KKKK.............."
  ] };

  const visor2 = { x: 12, y: 10, rows: [
    ".................................KK......",
    ".............................KKKKDDK.....",
    ".........................KKKKDDDDBBDKK...",
    ".....................KKKKDDDDBBAAABBBDK..",
    ".................KKKKDDDDBBBAAAAAAAASBDK.",
    ".............KKKKDDDDBBBSAAAAAAAAASBBBDK.",
    "..........KKKDDDDBBBBSAAAAAAAAASBBBKKDK..",
    "........KKDDDBBBBBSAAAAAAAAAABBKKKKKKDK..",
    ".....KKKDDBBBBBSAAAAAAAAAABKKKKKKKKKKK...",
    "...KKDDDBBBBSAAAAAAAAAASKKKKKKKKKKKKKKK..",
    ".KKDDDBBSSAAAAAAAAAAKKKKKKKKKKKKKKKKKKK..",
    "KDDDBSSAAAAAAAAAKKKKKKKKKKKKKKKKKKKKKKK..",
    "KDBSSAAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKCCDK.",
    ".KBSSSAAAAKKKKKKKKKKKKKKKKKKKKKKCCCCCCDDK",
    ".KDBSSSAASKKKKKKKKKKKKKKKKKKCCCCCCCCCBDDK",
    "..KBSSSSSSKKKKKKKKKKKKKKCCCCCAACCCCBBBDDK",
    "..KDBSSSSSSKKKKKKKKKCCCWWWAAAAACCBBBBBDDK",
    "..KDBSSSSSBKKKKKCCCCWWWWWWAAAAASSBBBBBDDK",
    "...KDBSSSSSKCCCCWWWWWWWWAAAAAAASSDDBBBDDK",
    "...KDBSSSSCCCCWWWWWWWAAAAAAAAAASSDDBBBBDK",
    "...KDDBSSSSCCAWWWAAAAAAAAAAADDASSDDBBBBDK",
    "....KDBSSSSSCAAAAAAAAAADDAAADDASSDDDBBBDK",
    "....KDDBSSSSSSAAAAAAAACDDAAADDASSBDDBBBDK",
    ".....KDBSSSSSSAAADDAAACDDAAADDSSSBDDBBBDK",
    ".....KDDBSSSSSAAWDDAAACDDAAADDSSSBDDBBBDK",
    "......KDDBSSSSSAWDDDAACDDAAADDSSSBDDBBBDK",
    ".......KDDBSSSSAAWDDAACDDAAADDSSSBBBBBBDK",
    "........KDDBSSSAAWDDAACDDAAADDSSSBBBBBDDK",
    ".........KDDBSSSAADDAAADDAAADDSSSBBBBDDK.",
    "..........KKDBSSAAAAAAAAAAAAAASSSBBBDDK..",
    "............KDBBSSAAAAAAAAAAAASSSBBDDK...",
    ".............KDDBBBBSAAAAAAAASSBBBDDK....",
    "..............KKDDBBBBBBAAABBBBBDDDK.....",
    "................KKKDDBBBBBBBBDDDDKK......",
    "...................KKDDBBBDDDDKKK........",
    ".....................KKKDDDKKK...........",
    "........................KKK.............."
  ] };

  const visor3 = { x: 11, y: 8, rows: [
    ".................................KK........",
    "..............................KKKDDK.......",
    "............................KKDDDBBDKK.....",
    ".........................KKKDDBBBBBBBDK....",
    "......................KKKDDDBBBAAAAASBDK...",
    "...................KKKDDDBBBSAAAAASBBBDK...",
    ".................KKDDDBBBBAAAAAASBBBKKDK...",
    "..............KKKDDBBBBAAAAAAASBBKKKKKDK...",
    "...........KKKDDDBBBSAAAAAAASBKKKKKKKKK....",
    "........KKKDDDBBBSAAAAAAASSKKKKKKKKKKKKK...",
    "......KKDDDBBBSSAAAAAAASBKKKKKKKKKKKKKKK...",
    "...KKKDDDBBBSAAAAAAAASKKKKKKKKKKKKKKKKKK...",
    ".KKDDDDBBSAAAAAAAAAKKKKKKKKKKKKKKKKKKCCK...",
    "KDDDDBSSAAAAAAAAKKKKKKKKKKKKKKKKKKCCCCCDK..",
    "KDDBSSAAAAAAAKKKKKKKKKKKKKKKKKKCCCCCCCBDDK.",
    ".KDBBSSAAAAKKKKKKKKKKKKKKKKKCCCCCCCCCBBDDK.",
    ".KDDBSSSAASKKKKKKKKKKKKKKKCCCCAACCCBBBBBDK.",
    "..KDBBSSSSSSKKKKKKKKKKKCWWWAAAAACSBBBBBBDK.",
    "..KDDBSSSSSSKKKKKKKKCWWWWWWAAAAASSBBBBBBDK.",
    "...KDBBSSSSSKKKKKCWWWWWWWAAAAAAASSBDDBBBDK.",
    "...KDDBSSSSSSKCCWWWWWWAAAAAAADDASSBDDBBBDK.",
    "....KDBBSSSSCCCCWWWAAAAAAAAAADDASSBDDBBBDDK",
    "....KDDBSSSSSCAAAAAAAAAADDAAADDASSBDDBBBDDK",
    ".....KDBBSSSSSCAAAAAAAACDDAAADDASSBDDBBBBDK",
    ".....KDDBSSSSSSAAADDAAACDDAAADDDSSBDDBBBBDK",
    "......KDBBSSSSSSAWDDDAACDDDAAADDSSBDDBBBBDK",
    "......KDDBBSSSSSAAWDDAAACDDAAADDSSBDDBBBBDK",
    ".......KDDBBSSSSSAWDDDAACDDAAADDSSBBBBBBDDK",
    "........KDDBBBSSSAAWDDAACDDAAADDSSBBBBBDDK.",
    ".........KDDBBBSSSAADDAAADDAAAASSSBBBBBDK..",
    "..........KDDBBBSSAAAAAAAAAAAAASSSBBBBDDK..",
    "...........KKDBBBBSSAAAAAAAAAASSSSBBBDDK...",
    ".............KDBBBBBBBSAAAAAASSSBBBBDDK....",
    "..............KDDBBBBBBBBBAASBBBBBDDDK.....",
    "...............KKDDDDBBBBBBBBBBDDDDKK......",
    ".................KKKKDDDDBBBDDDDKKK........",
    ".....................KKKKDDDDKKK...........",
    ".........................KKKK.............."
  ] };

  const visor4 = { x: 11, y: 7, rows: [
    "................................KKK........",
    "..............................KKDDDKK......",
    "...........................KKKDDBBBDDKK....",
    ".........................KKDDDBAAABBBBDK...",
    ".......................KKDDDBAAAAAAASBDK...",
    "....................KKKDDBSAAAAAAASBBBK....",
    "..................KKDDDBSAAAAAAASBBKKDK....",
    "...............KKKDDDBAAAAAAAASBBKKKKK.....",
    ".............KKDDDBSAAAAAAAABBKKKKKKKK.....",
    "...........KKDDDBSAAAAAAASBBKKKKKKKKKKK....",
    ".........KKDDDSSAAAAAAASBKKKKKKKKKKKKKK....",
    ".......KKDDBSAAAAAAAASBKKKKKKKKKKKKKCCDK...",
    ".....KKDDBSAAAAAAAABKKKKKKKKKKKKKKCCCCCDK..",
    "...KKDBSSAAAAAAASBKKKKKKKKKKKKKKCCCCCCBDDK.",
    ".KKDBSSAAAAAAASKKKKKKKKKKKKKKKCCCCCCCBBDDK.",
    "KDBSSAAAAAAASKKKKKKKKKKKKKKCCCCCCCCBBBBDDK.",
    ".KDBSSSAAASKKKKKKKKKKKKKKCCCCCAACSBBBBBBDK.",
    ".KDBSSSSSSSKKKKKKKKKKKKCWWWAAAAASSBBBBBBDK.",
    "..KDBSSSSSSSKKKKKKKKCCWWWWWAAAAASSBDDBBBDK.",
    "..KDDBSSSSSSKKKKKKCCWWWWWAAAAAAASSBDDBBBDK.",
    "...KDDBSSSSSKKKKCCWWWWWAAAAAADDASSBDDBBBDDK",
    "....KDBSSSSSSKCCWWWWWAAAAAAAADDASSBDDDBBDDK",
    "....KDDBSSSSCCAAWWWAAAAADDAAADDASSBBDDBBBDK",
    ".....KDDBSSSSCCAAAAAAAACDDAAADDASSSBDDBBBDK",
    ".....KDDBSSSSSSAAAADDAACDDAAAADDSSSBDDBBBDK",
    "......KDDBSSSSSSAAADDAACDDDAAADDSSSBDDBBBDK",
    "......KDDDBSSSSSAAWDDDAACDDAAADDSSSBBBBBDDK",
    ".......KDDDBSSSSSAAWDDAACDDAAADDSSSBBBBDDK.",
    "........KDDDBSSSSAAWDDAACDDAAADDSSSBBBBDK..",
    ".........KDDDBBSSSAADDAAADDAAAAASSSBBBDDK..",
    "..........KKDDBBSSAAAAAAAAAAAAAASSSBBDDK...",
    "............KDDBBSSAAAAAAAAAAAASSBBBDDK....",
    ".............KDDBBBBSAAAAAAAAASBBBBDDK.....",
    "..............KKDDBBBBBBBAAASBBBBDDDK......",
    "................KKDDDDBBBBBBBBBDDDKK.......",
    "..................KKKKDDDDBBBDDDKK.........",
    "......................KKKKDDDDKK...........",
    "..........................KKKK............."
  ] };

  const visor5 = { x: 11, y: 6, rows: [
    "...............................KKK..........",
    ".............................KKDDDKK........",
    "...........................KKDDDBBBDKK......",
    "........................KKKDDDSAAAASBDK.....",
    "......................KKDDDBSAAAAASBBDK.....",
    "....................KKDDDBSAAAAASBBKBDK.....",
    ".................KKKDDDBSAAAAASBBKKKBDK.....",
    "...............KKDDDBBSAAAAASBBKKKKKKK......",
    ".............KKDDDBBSAAAAASBBKKKKKKKKK......",
    "...........KKDDBBBSAAAAASBBKKKKKKKKKKK......",
    ".........KKDDBBSSAAAAASSBKKKKKKKKKKKKKK.....",
    ".......KKDDBBSSAAAAAASBKKKKKKKKKKKKKCCDK....",
    "......KDDBBSSAAAAAASBKKKKKKKKKKKKKCCCCDDK...",
    "....KKDDBSSAAAAAASBKKKKKKKKKKKKKCCCCCBDDK...",
    "..KKDDBSSAAAAAASBKKKKKKKKKKKKKCCCCCCBBBDK...",
    ".KDDDSSAAAAAASBKKKKKKKKKKKKCCCAACCCBBBBDDK..",
    "KDDSSAAAAAASSKKKKKKKKKKKKCCCAAAACSBBBBBDDK..",
    ".KBBSSSAASSKKKKKKKKKKKKCWWWAAAAASSBBBBBDDK..",
    ".KDBSSSSSSSKKKKKKKKKCCWWWWWAAAAASSBDDBBBDK..",
    "..KDBSSSSSSSKKKKKKCCWWWWWAAAAAAASSBDDBBBDDK.",
    "...KBBSSSSSSKKKKCCWWWWWAAAAAADDASSSDDBBBDDK.",
    "...KDBBSSSSSBKCCWWWWWAAAAAAAADDASSSDDDBBDDK.",
    "....KDBSSSSSCCCAWWWAAAAADDAAADDDSSSBDDBBBDK.",
    "....KDDBSSSSSCAAAAAAAAAADDAAAADDSSSBDDBBBDDK",
    ".....KDBBSSSSSCAAAAAAAAACDDAAADDSSSBDDBBBDDK",
    "......KDBSSSSSSAAAADDAAACDDAAADDSSSBBBBBDDDK",
    "......KDDBSSSSSSAAWDDDAAACDAAAADDSSBBBBBDDK.",
    ".......KDDBSSSSSSAAWDDAAACDDAAADDSSSBBBDDK..",
    "........KDDBBSSSSAAWDDDAACDDAAADDSSSBBBDDK..",
    ".........KKDBBSSSSAAWDDAAADDAAAASSSSBBDDK...",
    "...........KDBBSSSAAAAAAAAAAAAAASSSSBBDK....",
    "............KKDBBSSAAAAAAAAAAAASSSBBBDK.....",
    "..............KDBBBBSSAAAAAAAASSBBBBDK......",
    "...............KKBBBBBBBBBAAASBBBBDKK.......",
    ".................KKDBBBBBBBBBBBBDDK.........",
    "...................KKKKDDDBBBBDDKK..........",
    ".......................KKKKDDDKK............",
    "...........................KKK.............."
  ] };

  const pivot = { x: 9, y: 18, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KSAAASSSBK...",
    ".KSAAAAASSSBK..",
    ".KAACCKKKSSBBK.",
    "KSSACKKAKKSSBK.",
    "KSSSKKWWAKKSBDK",
    "KSSSKAWWAAKSBDK",
    "KDSSKKAAAKKBBDK",
    ".KSSSKKAKKSBDK.",
    ".KDSSSKKKSBDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lift = pulse(t, 6, 16, 29, 43);
    paint(helm);
    paint([visor0, visor1, visor2, visor3, visor4, visor5][Math.round(5 * lift)]);
    paint(pivot);
    return canvas;
  };
})();
return helmet_16bit;
},
function(){
const breastplate_16bit = (() => {
  // 鉄の鎧　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const steel = { x: -2, y: -2, rows: [
    "..................KKKK.................KKKK..................",
    "................KKKKKKKK.............KKKKKKKK................",
    "..............KKKKKDDKKKK...........KKKKDDKKKKK..............",
    "............KKKKKDDBDDDKKK.........KKKDDDBDDKKKKK............",
    "........KKKKKKKDDBBDDBDDKK.........KKDDBSDDBDDKKKKKKK........",
    ".......KKKKKKDDDBSSDDBBDKK.........KKDBBSDDBBDDDKKKKKK.......",
    "......KKKDBBSSBBDDSDDDBDKKK.......KKKDBSDDDDDBBSSBBDKKK......",
    ".....KKKDBBSAASSBDDDDDBDDKK.......KKDDBSDDDDBSSAASBBDKKK.....",
    "....KKKDBBWWCCAASSBDDDBBDKKK.....KKKDBBSDDBSSAACCWWBBDKKK....",
    "...KKKDBAWWWCCCAAABBDDSBDKKKK...KKKKDBBSDBBAAAACCWWWABDKKK...",
    "..KKKDBAWWWCCCCAASBBDDDBDDDKKKKKKKDDDBSDDBBSAACCCCWWWABDKKK..",
    "..KKDBSWWWCCCCAASSBDCDDBBBDDKKKKKDDBBBSDDDBSSAACCCCWWWSBDKK..",
    "..KKDBWWWCCCCCSSSSBDCCDDBBBDDDKDDDBBBDDDADBSSSSCCCCCWWWBDKK..",
    ".KKKDSWWCCCCCASSSBBDCACDDDBBDDDDDBBSDDDAADBBSSSACCCCCWWSDKKK.",
    ".KKDBCCCCCCCASSSSBDCCAACCDDBBBDBBBDDDAAAAADBSSSSACCCCCCCBDKK.",
    ".KKDBCCCCCCCASSSBBDCCAAAACDDBBBBBDDDAAASAADBBSSSACCCCCCCBDKK.",
    ".KKDCBBCCCCASSSSBBCCWCCAAACDDDBDDDDAAASSSAADBBSSSACCCCBBCDKK.",
    "KKKDBBBBBBBASSSBBCWWWWWCCAACDDDDDAAAASSSSAAABBSSSABBBBBBBDKKK",
    "KKDAWWWWBBBBBBBBBWWWWWWWWCCACDDDAAASSSSSSSAADBBBBBBBBWWWWADKK",
    "KKBAAAAAAAABBBBBCWWWWWWWWWCCWASBAASSSSSSSSAAABBBBBAAAAAAAABKK",
    "KKDBBBAAAAAAAABBWWWWWWWWWWCCWASBASSSSSSSSSSAADBAAAAAAAABBBDKK",
    "KKKBBBBBBBAAAABCWWWWWWWWWWCCWASBASSSSSSSSSSAASBAAAABBBBBBBDKK",
    ".KKDBBBBBBBBBBBCWWWWCCWWWWCCWASBASSSSSSSSSSAASBBBBBBBBBBBDKKK",
    ".KKKDDDBBBBBBBDCWWWCCCCCWWCCWASBASSSSSSSSSSAASDBBBBBBBDDDDKK.",
    "..KKDDDDDDDBBBDWWCCCCCCCCCCCWASBASSSSSSSSSSAASDBBBDDDDDDDKKK.",
    "..KKKKKDDDDDDDAWCCCCCCCCCCCCWASBASSSSSSSSSSASSSDDDDDDDKKKKK..",
    "...KKKKKKKBDDDACCCCCCCCCCCCCWASBASSSSSSSSSAASSSDDDBKKKKKKK...",
    "......KKKKDBAAACCCCCCCCCCCCCWASBASSSSSSSSSAASSSBBBDKKKK......",
    "........KKDBBAASSCCCCCCCCCCCAWSBASSSSSSSSAASSBSBBBDKK........",
    "........KKDBBAACSSSCCCCCCCCCAWSBASSSSSSSAAABBBBBBDDKK........",
    "........KKKDBSAASSSSSCCCCCCCAWSBASSSSSSSABBBBSBBBDKKK........",
    ".........KKDBBAAASSSSSSCCCCCAWSBASSSSSSBBBBBBSBBBDKK.........",
    ".........KKDBBSAASSSSSSSSCCCAWSBASSSSSBBBBBBBBBBDDKK.........",
    ".........KKKDBSASASSSSSSSSSCAWSBASSSABBBBBBDSBBBDKKK.........",
    "..........KKDBSSSSSSSSSSSSSSAWSBASAABBBBBBDDDBBBDKK..........",
    "..........KKDBBSSAAASSSSSSSSAWSBAABBBBBBBBBDBBBDDKK..........",
    "..........KKDDBSSSSAAASSSSSSSWSBABBBBBBBBSSSBBBDDKK..........",
    "..........KKDDBBBSSSSAAASSSSSWSBBBBBBBBSSSBBBBDDDKK..........",
    ".........KKKDDDDBBBBSSSAAASSSWSBBBBBBBSSBBBBBBDDDKKK.........",
    ".........KKDDAADDDBBBBBSSAAASWSBBBBBSBBBBBBBDDSSDDKK.........",
    "........KKKDDAAAADDDDBBBBBSAAASBSBBBBBBBBDDDSSSSDDKKK........",
    "........KKDDDAAAAAAADDDDBBBBBASSBBBBBBDDDAAASSSSDDDKK........",
    "........KKDDDAAWWWAAAADDDDBBBBBBBBBDDDDAAAAASSSSDBDKK........",
    "........KKDDDAAAAAWWWWWWDDDDDBBBDDDDDAAAAAAASSSSDBDKK........",
    "........KKDDDSSSAAAAAAAAWWWDDDDDDDAAAAAAAAAASSSSDBDKK........",
    "........KKDDDDDDSSSSSSAAAAAAADDDAAAAAAAASSSSSDDDDBDKK........",
    "........KKKDBAADDDDDDDSSSSSSAAAAAASSSSSDDDDDDDAABBKKK........",
    ".........KKDBAACCCADDDDDDDDDSSSSSDDDDDDDDDAAAAAABDKK.........",
    ".........KKDBAAAAACCCCAADDDDDDDDDDDDDAAAAAAAAAAABDKK.........",
    ".........KKDBBBBAAAAAACCCAAADDDDDAAAAAAAAAAAABBBBDKK.........",
    ".........KKDDDDBBBBBBBAAAAAAAAAAAAAAAAABBBBBBBDDDDKK.........",
    ".........KKKKKDDDDDDBBBBBBBBAAAAABBBBBBBBBDDDDDKKKKK.........",
    "..........KKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKKKKKKKKKKKKKKK.................."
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

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(steel);
    if (t >= 6 && t < 44) {
      const line = (t - 6) * 2 - 4;
      reflect(steel, line);
      reflect(steel, line + 6);
    }
    return canvas;
  };
})();
return breastplate_16bit;
},
function(){
const boot_16bit = (() => {
  // 革のブーツ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#3a2730", B: "#655058", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };

  const boot = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....................",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK....................",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK....................",
    "KKHTIIFFFFFFIIIIIIIIIIIITOOOJJHKK....................",
    "KKHTIIFFFFFFIIIIIIIIIIIITOOOJJHKK....................",
    "KKHOTTTTTTTTTTTTTTTTTTTTTOOOJJHKK....................",
    "KKHOTTTTTTTTTTTTTTTTTTTTOOOJJJHKK....................",
    "KKHOOTTTTTTTTTTTTTTTTTTTOOOJJJHKK....................",
    "KKHOOTTTTTTTTTTTTTTTTTTTOOOJJJHKK....................",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOJJJHKK....................",
    "KKHJJJJJOOOOOOOOOOOOOOOOOOJJJHHKK....................",
    "KKHHHHHHHJJJJJJJJJOOOOOOJJJJHHKKK....................",
    "KKKKHJHHHHHHHHHHHHHHJJJJJJHHHKKK.....................",
    ".KKKHJJOTTTTTTHHHHHHHHHHHHHHKKK......................",
    "..KKHJJOTTTTTTTOOTOHOOHHHHHKKK.......................",
    "..KKHJJOTTTTTTTOOTOHOOJJJJHKK........................",
    "..KKHJJOTIITTTTOOTOHOOJJJJHKK........................",
    "..KKHJJOTIITTTOOOTHOOOJJJJHKK........................",
    "..KKHJJOTIITTTOOOTHOOOJJJJHKK........................",
    "..KKHJOOTIITTTOOOTHOOOJJJJHKKK.......................",
    "..KKHJOOTIITTTOOOTHOOOOJJJHHKKK......................",
    "..KKHJOOTIITTTOOOTHOOOOOJJJHHKK......................",
    "..KKHJOOTIITTTTOOOOOOOOOOJJJHKKK.....................",
    "..KKHJOOTIITTTTTOOOOHHOOOOJJJHKK.....................",
    "..KKHHHHTTTTTTTTOOHHHOOOOJJJHHKK.....................",
    "..KKHJHHHHHHTTTTHHHHOOOOJJJJHKKK.....................",
    "..KKHJOHHHHHHHHHHHHOOOOJJJJHHKK......................",
    "..KKHJOHOOOHHHHHHHOOOOJJJJHHKKKK.....................",
    "..KKHJJOHHHOOOOHHOOOOJJJJJHHHKKKK....................",
    "..KKKHJJOHHHHHHHOTTTOOJJHHHHJHHKKKKK.................",
    "...KKHJJJOOOOTTTTTTTOOHHHHHHHHHHKKKKKKKKKK...........",
    "...KKKHJJOTTTTTTTTOOHHHHHHHHHHHHHHHKKKKKKKKKKK.......",
    "...KKKHJOHTTTTOOOOHHHHHHHHHHHHHHJHHHHHHHHKKKKKK......",
    "...KKJJJJJJHHHOOOHHHHOOOOOOOOJJJJJJJJJJHHHHHHKKKK....",
    "...KKJJJJJJJJJHHOOOOOOOTTTTTOOOOOJJJJJJJJJJJJHKKKK...",
    "..KKKJJJJJJJJJJJHOOTTTTTTTTHOTTTOOOOOOOOOOOOJJHHKKK..",
    "..KKHJJJJJJJJJJJHJOOTTTTTTHTOTTTTIFFFFFTTTTTTJJHHKKK.",
    ".KKKHJJJJJJJJJJJJHJOOOTTTTHOTTTTTIIIIIIIIIIITTOJHHKK.",
    ".KKHHJJJJJJJJJJJJJHOOOOTTHTOTTTTTTTTTTIIIIIITTTOJHKK.",
    ".KKHHJJJJJJJJJJJJJHJOOOOTHOTTTTTTTTTTTTTTTTTTTTTJHKKK",
    ".KKHHJJJJJJJJJJJJJJHOOOOHOOTTTTTTTTTTTTTTTTTTTTOJJHKK",
    ".KKKHJJJJJJJJJJJJJJHOOOOHOOOOTTTTTTTTTTTTTTTTTOOJJHKK",
    "..KKHJJJJJJJJJJJJJJJHOOHOOOOOOOOOTTTTTTTTTTTTOOOJJHKK",
    "..KKHJJJJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOJJHHKK",
    "..KKHHHHHHHHHHHHHHHHJJJJJOOOOOOOOOOOOOOOOOOOOJJJJHKKK",
    ".KKKDDDDDDDDDDDDDDHHHHJJJJJJOOOOOOOOOOOOOOOJJJJJHHKKK",
    ".KKKDDDDDDDDDDDDDDDDDHHHHJJJJJOOOOOOOJJJJJJJJJJHHDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDHHHHJJJJJJJJJJJJJJJJJHHHDDDKKK",
    ".KKKKBBBBBBBBDDDDDDDDDDDDDHHHHHHHHHHHHHHHHHHDDDDDKKKK",
    ".KKKKDDDDDDDDDDKKKKKKKDDDDDDDBBBBBBBBBBBBBBBBDDDDKKKK",
    ".KKKKDDDDDDDDDDKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKDDDDDDDDDDKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKK.....KKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const lift = pulse(t, 3, 11, 14, 22) + .58 * pulse(t, 23, 29, 30, 36);
    for (let y = -9; y < 56; y++) {
      const slide = Math.round((48 - y) * lift * .103);
      for (let i = 0; i < boot.rows[0].length; i++) {
        const x = boot.x + i;
        const row = boot.rows[y - boot.y + Math.round(Math.max(0, 40 - x) * .107 * lift)];
        if (row) dot(x + slide, y, row[i]);
      }
    }
    return canvas;
  };
})();
return boot_16bit;
},
function(){
const glove_16bit = (() => {
  // 革の手袋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const palm = { x: 0, y: 15, rows: [
    "..........................KKKKKKK.................",
    "................KKKKKKKKKKKKKKKKKK................",
    "......KKKKKKKKKKKKKKKKKKKKKHHHHHKK................",
    ".KKKKKKKKKKKKKKKKHHHHHHHHHJJJJJHKKK...............",
    "KKKKKKKHHHHHHHHHHJJJJJJJJOOOOOJHHKK...............",
    "KKHHHHHHJJJJJJJJJOOOOOTTTTTTOOJJHKK....KKKKKKKK...",
    "KKHJJJJJJOOTTTTTTTTTTTTTTTTTOOJJHKK...KKKKKKKKKK..",
    "KKHJOTTTTTTTTTTTTTTTTTTTTTTTOOOJHKKK.KKKHHHHHHKK..",
    "KKHJOTTTTTTTTTTTTTTTTTTTTTTTOOOJHHKKKKKHJJJJJHKKK.",
    "KKHJOOTTTTTTTTTTTTTTTTTTTTTTTOOJJHKKKKHJOIIJJJHKK.",
    "KKHJOOTTTTTTTTTTTTTTTTTTTTTTTOOJJHKKKHJIITTOOJHKKK",
    "KKHJOOTTTTTTTTTTTTTTTTTTTTTTTOOOJHKKHJOTTTOOOJJHKK",
    "KKHJOOOTTTTTTTTTTTTTTTTTTTTTTOOOJHHHJTTTTOOOOJJHKK",
    "KKHJOOHTTTTTTTTTTTTTTTTTTTTTTOOOJJHJTTTTOOOOJJHKKK",
    "KKHJOOHTTTTTTTTTTTTTTTTTTTTTOJOOJJJTTTOOOOOJJHHKK.",
    "KKHJOOOHTTTTTTTTTTTTTTTTTTTJJJJJOJTTTOOOOOOJJHKKK.",
    "KKHJOOOHTITTTTTTTTTTTTTTTJJJJJJJJOTTOOOOOOJJHKKK..",
    "KKHJJOOHTITTTTTTTTTTTTTTJJJJJJJOOOOOOOOOOJJHKKK...",
    "KKHJJOOHOTITTTTTTTTTTTTJJJJJOOOOOOOOOOOOJJHHKK....",
    "KKKHJJOOHTITTTTTTTTTTTTJJJJOOOOOOOOOOOJJJHHKKK....",
    ".KKHJJOOHOTTTTTTTTTTTOJJJJOOOOOOOOOOJJJHHHKKK.....",
    ".KKHJJJOHOOOTTTTTTTOOOJJJJOOOOOOOOJJJJHHKKKK......",
    ".KKHHJJOOOOOOOTTTOOOOJJJJOOOOOOOJJJJJHHKKKK.......",
    ".KKKHJJJOOOOOOOOOOOOOJJJJOOOOOOOJJJHHKKKK.........",
    "..KKHHJJJOOOOOOOOOOOJJJJOOOOOOOJJJHHKKKK..........",
    "..KKKHHJJJOOOOOOOOOOOOJJOOOOOOJJJJHHKK............",
    "...KKKHHJJJOOOOOOOOOOOOOOOOOOOJJJHHKKK............",
    "....KKKHJJJJOOOOOOOOOOOOOOOOOJJJHHKKK.............",
    ".....KKHHJJJJJJJJJJJJJJJJJJJJJJJHKKK..............",
    ".....KKKHHJJJJJJJJJJJJJJJJJJJJJHHKK...............",
    "......KKKHHHHHHHHHHHHHHHHHHHHHHHKKK...............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const cuff = { x: 5, y: 40, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHK..",
    ".KHTTTTTTTTTTOOOOOOOOOOOOOOHK.",
    "KjJOIIIIIIIIIIIIITTTTTOOOJJHjK",
    "KjJOIIIIIIIIIIIIITHHTTOOOJJHjK",
    "KjJOTTTTTTTTTTTTTTHHTTOOOJJHjK",
    "KjJOOOOOOOOOOOOOOOHHOOOOOJJHjK",
    "KjJOOOOOOOOOOOOOOOHHOOOOOJJHjK",
    "KjJOOOOOJJJJJJJJJJHHJJOOOJJHjK",
    "KjJOOOOOOOOOOOOOOOHHOOOOOJJHjK",
    "KjHJJJJJJJJJJJJJJJJJJJJJJJHHjK",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHjK.",
    "..KjjjjjjjjjjjjjjjjjjjjjjjjK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const small = { x: -1, y: 9, rows: [
    "...KKKK...",
    "..KHJJHK..",
    ".KHIIIJHK.",
    "KHTIIIOJHK",
    "KHTIIIOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTJJJHK",
    "KHTJJTTJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHOOOOOJHK",
    "KHHOOOJJHK",
    "KHHHOJJHHK"
  ] };

  const fourth = { x: 7, y: 3, rows: [
    "...KKKK...",
    "..KHJJHK..",
    ".KHIIIJHK.",
    "KHTIIIOJHK",
    "KHTIIIOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTJJJHK",
    "KHTJJTTJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHTTTOOJHK",
    "KHOOOOOJHK",
    "KHHOOOJJHK",
    "KHHHOJJHHK"
  ] };

  const middle = { x: 15, y: -1, rows: [
    "...KKKKK...",
    "..KHJJJHK..",
    ".KHIIIOJHK.",
    "KHTIIIOOJHK",
    "KHTIIIOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOJJJHK",
    "KHTJJJTTJHK",
    "KHTTTTOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHOOOOOOJHK",
    "KHHOOOOJJHK",
    "KHHHOJJJHHK"
  ] };

  const index = { x: 24, y: 3, rows: [
    "...KKKKK...",
    "..KHJJJHK..",
    ".KHIIIOJHK.",
    "KHTIIIOOJHK",
    "KHTIIIOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOJJJHK",
    "KHTJJJTTJHK",
    "KHTTTTOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHTTTOOOJHK",
    "KHOOOOOOJHK",
    "KHHOOOOJJHK",
    "KHHHOJJJHHK"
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
    const t = frame % 64;
    paint(palm);
    [small, fourth, middle, index].forEach((part, i) => {
      const curl = pulse(t, 3 + i * 3, 10 + i * 3, 24 + i * 3, 33 + i * 3);
      stretch(part, 17, 26, 1, 1 - .38 * curl);
      if (curl > .28) {
        const y = Math.round(26 + (part.y - 26) * (1 - .38 * curl));
        const x = part.x + 2, w = part.rows[0].length - 4;
        const joint = y + 5 + Math.round(2 * curl);
        span(x, joint, w, "J");
        span(x + 1, joint + 1, w - 2, "H");
        span(x + 1, y + 2, 3, "I");
        span(x, joint - 1, w - 2, "T");
      }
    });
    paint(cuff);
    return canvas;
  };
})();
return glove_16bit;
},
function(){
const cloak_16bit = (() => {
  // マント　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231426", W: "#fffefd", M: "#811028", E: "#bd142f",
    R: "#f53342", P: "#ff8880", j: "#4b0f28", H: "#85391f",
    G: "#ffbd22", Y: "#ffed79"
  };

  const cloth = { x: -2, y: 3, rows: [
    "....................KKKKKKKKKKK........................",
    "...................KKKKKKKKKKKKKKKKKKKKKK..............",
    "..................KKKjjjjjjjjjKKKKKKKKKKKK.............",
    "..................KKjjjjMMMMEEMjjjjjjjjjKK.............",
    ".................KKKjjjMMMEEEEEEEEMMMMMjKKK............",
    ".................KKjjjMMMEERREEEEEEEMMMjjKK............",
    "................KKKjjjMERRRREEEEEEEEMMMMjKKK...........",
    "...............KKKjjjRRRRRRREEEEEEEEEMMMjjKK...........",
    "...............KKjjRRRRRPRREMEEREEEEEMMMjjKKK..........",
    "..............KKKjjRRRPPRRREMEERREEEEEEEMjjKK..........",
    "..............KKjjRRPPPPRREMMERRRjEEEREEMjjKK..........",
    ".............KKKjjRPPPPRRREMMERRRjjEERREEMjKKK.........",
    ".............KKjjMRPPPPRREMMMERRRjjEERRREMjjKK.........",
    ".............KKjjRRPPPRRREMMMERRRjjjEERRRMjjKKK........",
    "............KKKjjRPPPPRRREMMERRRRRjjEERRREMjjKK........",
    "............KKjjRRPPPRRREMMMERPPRRjjEERRREMjjKK........",
    "............KKjjRRPPPRRREMMMERPPREjjjERPRRMjjKK........",
    "............KKjjRRPPRRRREMMMRRPPREjjjERPRREjjKK........",
    "...........KKKjRRRPPRRRRMMMMRRPPREjjjjEPRREMjKKK.......",
    "...........KKjjRRPPRRRREMMMMRPPPREjjjjERPREMjjKK.......",
    "...........KKjjRRPPRRRRMMMMERPPRREEjjjERPRRMjjKK.......",
    "...........KKjjRRPPRRRRMMMMRRPPRREEjjjERPRREjjKK.......",
    "..........KKKjRRRPRRRREMMMMRRPPREEEjjjERRRREMjKK.......",
    "..........KKjjRRPPRRRRMMMMERRPPREEEjjjERRRREMjKK.......",
    "..........KKjjRRPRRRREMMMMERRPPREEEjjjEERRREEjKK.......",
    "..........KKjjRRPRRRRMMMMERRPPPREEEjjjEERRRREjKKK......",
    ".........KKKjRRRRRRRRMMMMERRPPRREEEjjjjERRRREjjKK......",
    ".........KKjjRRRRRRRMMMMMERRPPRREEEEjjjERRRREEjKK......",
    "........KKKjjRRRRRRRMMMMEERRPPRREEEEjjjEERRREEjKK......",
    "........KKjjMRRRRRRMMMMMEERPRRRREEEEjjjEERRRREEKKK.....",
    "........KKjjRRRRRRRMMMMMERRPRRRREEEMjjjEERRRREEjKK.....",
    ".......KKKjMRRRRRRMMMMMEERPRRRRREEEMjjjEERRRRREEKKK....",
    ".......KKjjRRRRRREMMMMMEERPRRRRREEEMjjjEEERRRREEjKK....",
    "......KKKjMRRRRREMMMMMMEEPRRRRRREEEjjjjEEERRRREEEKKK...",
    "......KKjjRRRRREEMMMMMEERPRRRRRREEEjjjjEEERRRRREEjKK...",
    ".....KKKjRRRRREEMMMMMMEERRRRRRREEEEjjjjEEERRRRREEEKKK..",
    "....KKKjMRRRREEMMMMMMEEERRRRRRREEEEjjjjEEEERRRRREEjKK..",
    "...KKKjMRRRREEMMMMMMMEERRRRRRRREEEjjjjjEEEERRRRREEEKKK.",
    "...KKjjRRRREEEMMMMMMEEERRRRRRREEEEjjjjjjEEEEEEEEEEEjKK.",
    "..KKKjERREEEEMMMMMMEEERRRRRRRREEEEjjjjjjEEEEEMMMMMMjKKK",
    ".KKKjEREEEEEMRRMMMEEEERRRRRRREEEEMjjjjjjEEERMMMMMMMMjKK",
    "KKKjMMMMMMEMMMMRRREEERRRRRRRREEEEjjjjjjMEERMjjjjjjjjjKK",
    "KKjjjjjjMMMMMMMMMEEEERRRRRRREEEEMjjjjMMMRRMjjjjjjjKKKKK",
    "KKKKKKjjjjjjjjMMEEEERRRRRREEEEMMMjjMMMMREMjjjjKKKKKKKK.",
    ".KKKKKKKKKKjjjjjEEEEEERREEEEMjjjjMMMMMMMMjjjKKKKKKK....",
    ".....KKKKKKKKjjjjjjjEEEEEjjjKKKjjjjjjMMMjjjKKKK........",
    "..........KKKKKjjjjjjjjjjjKKKKKKKKjjjjjjjKKKK..........",
    "............KKKKKjjjjjjKKKKKK.KKKKKKKjjKKKKK...........",
    "..............KKKKKjjKKKKKK......KKKKKKKKK.............",
    "................KKKKKKKK............KKKK...............",
    "..................KKKK................................."
  ] };

  const neck = { x: 12, y: -1, rows: [
    "...........KKKKKKKKKKKK.........",
    "........KKKMMMMMMMMMMMMKK.......",
    "......KKMMRRRRRRRRRRRRRMMKK.....",
    ".....KMRRRRRRMMMMMMMMMRRRMMK....",
    "....KMRRRRRMMMMMMjjjjjMRRRRMK...",
    "....KMRRPPMMjjjjjjjjjjjMMRRRMK..",
    "...KMRRPPPMMMjjjjjjjjjjjMMRRMK..",
    "..KMRRPPPRRMMjjjjjjjjjjMMRPPRMK.",
    ".KMRRPPPRRRRMMjjjjjjjjMMPPPPRMK.",
    ".KMRPPPRRRRRRMMjjjjjMMMPPPPRRRMK",
    "KMRRPPRRRRRRREMMMjjMMMRPPRRRRRMK",
    ".KMMREEEEEEEERRRMMMMMRRRRRRRRMK.",
    "..KMMMRRRRRRRRMMMMMMMRRRRRRMKK..",
    "...KMMMMMRRRMMMMKKKMMMMRRMMK....",
    "....KKMMMMMMMMKK...KKKKMMKK.....",
    "......KKKMMMKK.........KK.......",
    ".........KKK...................."
  ] };

  const clasp = { x: 24, y: 6, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KYYYGGK..",
    ".KYWWYYGGK.",
    "KHGYYYGGGHK",
    "KHGGGGGGGHK",
    "KHHGGGGGHHK",
    ".KHHGGGHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = t * Math.PI / 28;
    for (let y = 0; y <= 56; y++) {
      const amplitude = Math.max(0, y - 9) / 42;
      const dx = Math.round(amplitude * (3 * Math.sin(a - y * .09) - 3.5));
      for (let i = 0; i < cloth.rows[0].length; i++) {
        const x = cloth.x + i;
        const dy = Math.round(amplitude * 1.65 * Math.sin(x * .17 + a * 2));
        const row = cloth.rows[y - dy - cloth.y];
        if (row) dot(x + dx, y, row[i]);
      }
    }
    paint(neck);
    paint(clasp);
    return canvas;
  };
})();
return cloak_16bit;
},
function(){
const belt_16bit = (() => {
  // 革のベルト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", G: "#ffbd26",
    Y: "#ffef7d", I: "#ffc779"
  };

  const band = { x: -2, y: -5, rows: [
    ".......................KKKKKKKKKKK.......................",
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKKKHHHHHHHHHKKKKKKKKKK..............",
    "............KKKKKKKHHHHHOOOOOOOOOHHHHHKKKKKKK............",
    "..........KKKKKHHHOOOOOOIIIIIITTTOOOOOOHHHKKKKK..........",
    "........KKKKKHJOTIIIIIIIHHHHHHHHHTTTTTTOOOJHKKKKK........",
    ".......KKKKHTTTTTTTHHHHHJJJJJJJJJHHHHHHTTTOOOHKKKK.......",
    "......KKKHTTTTTTTHHJJJJJJJJJJJJJJJJJJJHHHHTTTOOHKKK......",
    ".....KKKOOTTTHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTTOOKKK.....",
    "....KKKOOTTHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTOOKKK....",
    "...KKKOTTHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTOKKK...",
    "..KKKOTTHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTOKKK..",
    ".KKKOOTHHHJJJJJJJJHHHHHHHHHHHHHHHHHJJJJJJJJJJJJHHHTOOKKK.",
    ".KKJOTTHHJJJJJJHHHJJJJOOOOOOOOOJJJJJJJJJJJJJJJJJHHTTOJKK.",
    ".KKJOTHHJJJJHHHJJJOOOOJJKKKKKKKOOOOOOOJJJJJJJJJJJHHTOJKK.",
    "KKKOTTHJJJHHJJJOOOKKKKKKKKKKKKKKKKKKKKKJJJJJJJJJJJHTTOKKK",
    "KKJOTHHJJJJJJJJKKKKKKKKKK.....KKKKKKKKKKKKJJJJJJJJHHTOJKK",
    "KKJOTHHJJJJJKKKKKKK...................KKKKKKKJJJJJHHTOHKK",
    "KKHJOHJJJJJKKKKK.........................KKKKKJJJJJHOHHKK",
    "KKHHHTJJJKKKK...............................KKKKJJJTHJHKK",
    "KKHJHHJJKKKK.................................KKKKJHHJJHKK",
    "KKHOOJHHKKKKKK...........................KKKKKKKKHJJJJHKK",
    "KKHOTOOJHHKKKKKKKK..................KKKKKKKKKKHHHOOJJJHKK",
    "KKHOIITOOJHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHOOOOOOJJJHKK",
    "KKHOTTIITOOOJHHHHKKKKKKKKKKKKKKKKKKKKHHHHOOOOOOOOOOJJJHKK",
    "KKHOTTTTIITTTTTTJHHHHHHHHHHHHOOOOOOOOOOOOOOOOOOOOOJJJJHKK",
    "KKHOOOTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOKJJJJHKK",
    "KKHOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOKKKJJJHKK",
    "KKHOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTOOOOOOOOOOKOOOOKJJJJHKK",
    "KKHOJOOOOOOOOOOOOOOOOOOOOOOOTTTTTTOOOOOOOOOKKKOOOJJJJJHKK",
    "KKHOOJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKOOOOKOOOOJJJJHKKK",
    "KKHJOOOJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKOOOOOOOJJJJHKKK.",
    "KKKHJJOOOJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKOOOOOOJJJJJHHKK..",
    ".KKKHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHKKK..",
    "..KKKHJJJOOTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHKKK...",
    "...KKKHJJJJJOOTTTTTTOOOOOOOOOOOOOOOOOOOOJJJJJJHHHKKKK....",
    "....KKKHHJJJJJJJOOOOTTTOOOOOOOOOOOOOJJJJJJJHHHHKKKKK.....",
    ".....KKKKHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHKKKKK.......",
    "......KKKKKKKHHHHJJJJJJJJJJJJJJJJHHHHHHHHKKKKKKK.........",
    "........KKKKKKKKKHHHHHHHHHHHHHHHHHHKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "................KKKKKKKKKKKKKKKKKKKK....................."
  ] };

  const tail = { x: 26, y: 18, rows: [
    "...............KKKKKK..........",
    ".KKKKKKKKKKKKKKHHHHHHKKKK......",
    "KHHHHHHHHHHHOOOOOOOOOOHHHK.....",
    "KHOOOOOOOOOOOOTTTTTTTTOOJHK....",
    "KHOOOOTTTTTTTTOOOOOOOOOOOJHK...",
    "KHOOOOOOOOOOOOOOOKOOOOOKOOOHK..",
    "KHOOOOOOOOOKOOOOKKKOOOKKKOOOHK.",
    "KHOOOOOOOOKKKOOHHKHHOHHKHHOJJHK",
    "KHJOOOOOOHHKHHOOHHHOOOHHHOJJHK.",
    "KHJOOOOOOOHHHOOOOHOOOOOHOJJHK..",
    "KHJOOOOOOOOHOOOOOTTTTTOOJJHHK..",
    "KHJOOOOOOOOTTTTTTOOJJJJJJHHK...",
    "KHJOOOOOOJJJJJJJJJJJJJHHHHK....",
    "KHJJJJJJJJJJJJJJHHHHHHHKKK.....",
    "KHHHHHHHHHHHHHHHHKKKKKK........",
    ".KKKKKKKKKKKKKKKK.............."
  ] };

  const keeper = { x: 28, y: 17, rows: [
    "..KKKK..",
    ".KjHHjK.",
    "KjIIOOjK",
    "KjIIJHjK",
    "KjIIJHjK",
    "KjIIJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjTTJHjK",
    "KjHJHHjK",
    "KjjHHjjK",
    ".KjjjjK.",
    "..KKKK.."
  ] };

  const buckle = { x: 7, y: 15, rows: [
    "....KKKKKKKKKKKKKKK....",
    "...KOOOOOOOOOOOOOOOK...",
    "..KOYYYYYYYYYYYYYYYOK..",
    ".KOGWWWWWWYYYYYYYYYOOK.",
    "KHGGWWWWWWYYYYYYYYYGOHK",
    "KHGYYGHHHHHHHHHHHGGGOHK",
    "KHGYYHHKKKKKKKKKHHGGOHK",
    "KHGYYHK.........KHGGOHK",
    "KHGYYHK.........KHGGOHK",
    "KHGYYHKKKKKKK...KHGGOHK",
    "KHGGGYYYYYYYGK..KHGGOHK",
    "KHHGGGGGGGGGGHK.KHGGOHK",
    "KHHGGGGGGGGGGHK.KHGGOHK",
    "KHGHHHHHHHHHHK..KHGGOHK",
    "KHGYYHKKKKKKK...KHGGOHK",
    "KHGYYHK.........KHGGOHK",
    "KHGYYHK.........KHGGOHK",
    "KHGYYHHKKKKKKKKKHHGGOHK",
    "KHGYYGHHHHHHHHHHHGGGOHK",
    "KHOGGGGGGGGGGGYYYYYOOHK",
    ".KHOGGGGGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const sway = Math.sin(t * Math.PI / 30);
    paint(band);
    tail.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = tail.x + i;
        dot(x, tail.y + j + Math.round(Math.max(0, x - 34) * .13 * sway), row[i]);
      }
    });
    paint(keeper);
    paint(buckle);
    if (t >= 12 && t < 29) {
      const x = t - 2;
      shine(x, 18, 1, "W");
    }
    return canvas;
  };
})();
return belt_16bit;
},
function(){
const arrow_16bit = (() => {
  // 矢　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#79381c",
    O: "#b16126", T: "#e79842", I: "#ffda80"
  };

  const arrow = { x: -2, y: -2, rows: [
    "......................................................KKKK.",
    "...................................................KKKKKKKK",
    "................................................KKKKKKKDDKK",
    ".............................................KKKKKKKDDAADKK",
    "...........................................KKKKKKDDAWWASKKK",
    "........................................KKKKKKDDAAWWWABDKK.",
    ".....................................KKKKKKKDDAWWWWAABBDKK.",
    "..................................KKKKKKKDDAWWWWWWAABBSKKK.",
    "................................KKKKKKDDAAWWWWWWWACBBBDKK..",
    "...............................KKKKDDAAWWWWWWWWAACBBBBDKK..",
    "...............................KKDDAAWWWWWWWWWAACBBBBSKKK..",
    "...............................KKKDDAAAAWWWWAAACBBBBBDKK...",
    "................................KKKDDSAAAAAAAACBBBBBSDKK...",
    ".................................KKKKDDHAAAAACBBBBBBSKKK...",
    "..................................KKKKHHHAAACBBBBBBBDKK....",
    "..................................KKKHIHHHASBBBBBBBSDKK....",
    ".................................KKKHTTIHHHSSBBBBBBSKKK....",
    ".................................KKHHTTTIHHHSBBBBBBDKK.....",
    "................................KKKHHHTTTIHHHSBBBBSDKK.....",
    "...............................KKKHOIHHTTTIHHHSBBBSKKK.....",
    "..............................KKKHOITTHHTTTIHDSBBSDKK......",
    ".............................KKKHOITTOOHHTTTKDSSBSDKK......",
    "...................KKK......KKKHOITTOOOHHHTTKDDSSSKKK......",
    "..................KKKKK....KKKHOITTOOOHHHHKKKKDSSDKK.......",
    ".................KKKBKK...KKKHOITTOOOHHHKKKKKKKDSDKK.......",
    "................KKKBBKK..KKKHOITTOOOHHHKKKK..KKDDKKK.......",
    "...............KKKBCBKK.KKKHOITTOOOHHHKKK....KKKDKK........",
    "..............KKKBCCBKKKKKHOITTOOOHHHKKK......KKKKK........",
    ".............KKKBCWCBKKKKHOITTOOOHHHKKK........KKK.........",
    "............KKKBCWWCCBKKHOITTOOOHHHKKK.....................",
    "...........KKKBCWAWCCBKHOITTOOOHHHKKK......................",
    "..........KKKBCWWAWCCBHOITTOOOHHHKKK.......................",
    ".........KKKBCWWWAWCCBOITTOOOHHHKKK........................",
    "........KKKBCAWWWAWCBBITTOOOHHHKKK.........................",
    ".......KKKBCWAWWWACBBITTOOOHHHKKK..........................",
    "......KKKBCWWAWWWCBBITTOOOHHHKKKKKKK.......................",
    ".....KKKBCWWWAWWCBBITTOOOHHHKKKKKKKKK......................",
    ".....KKBCWWWAAWCBOTTTOOOHHHKKKBBBBBKK......................",
    ".....KKBCWWAWACBOTTTOOOHBBBBBAAAABKKK......................",
    ".....KKBCWAWWCBOTTTOOOHBBCCCCCCABKKK.......................",
    ".....KKBCAWWCBOTTTOOOHBWWCCCCCABKKK........................",
    "....KKKBAWWCBOTTTOOOHBSSSSSSSSBKKK.........................",
    "....KKBCWWCBOTTTOOOHBWWWCCCCABKKK..........................",
    "....KKBCWCBOTTTOOOHBWWWCCCCABKKK...........................",
    "....KKBCCHOTTTOOOHBWWWCCCCABKKK............................",
    "....KKBCHOTTTOOOHBBBBBBBBBBKKK.............................",
    "....KKBHOTTTOOOHBWWWCCCAABKKK..............................",
    "...KKKHOTTTOOOHBWWWCCCAABKKK...............................",
    "..KKKHOTTTOOOHBWWWCCCAABKKK................................",
    ".KKKHOTTTOOOHSSSSSSSSABKKK.................................",
    "KKKHOTTTOOOHBAAAAAAAABKKK..................................",
    "KKHOTTTOOOHBBBBBBBBBBKKK...................................",
    "KKHOTTOOOHHHKKKKKKKKKKK....................................",
    "KKHOOOOOHHHKKKKKKKKKKK.....................................",
    "KKHOOOOHHHKKK..............................................",
    "KKHHHHHHHKKK...............................................",
    "KKKHHHHHKKK................................................",
    ".KKKKKKKKK.................................................",
    "..KKKKKKK.................................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const flight = pulse(t, 4, 10, 14, 27);
    const advance = Math.round(3 * flight);
    paint(arrow, advance, -advance);
    return canvas;
  };
})();
return arrow_16bit;
},
function(){
const ring_16bit = (() => {
  // 指輪　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    I: "#fff0a1", F: "#fff8cd"
  };

  const ring = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKKKK.......................",
    "................KKKKKKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKKKKKFFFFFFFFFYGKKKKKKKKKK..............",
    "...........KKKKKKFFFFFFFFFFFFFFFFFFFYGKKKKKKK............",
    ".........KKKKKFFFFFFFFFFFGGGGGGGFFFFFFFYGHKKKKK..........",
    "........KKKKFFFFFFFFGGGGGGGGGGGGGGGGGFFFFYGGKKKKK........",
    "......KKKKFFFFFFFGGWWGGGGJJJJJJJGGGGGGGGFFFYGHKKKK.......",
    ".....KKKKFFFFFFGGWWWWJJJJHHHHHHHJJJJJGGGGGFFYYGHKKK......",
    "....KKKFFFFFFGGWWWWWHHHHHHHHHHHHHHHHHJJJGGGGFFYGHKKK.....",
    "...KKKFFFFFFGWWWWWHHHHHHHHHHHHHHHHHHHHHHJJGGGFFYGHKKK....",
    "...KKFFFFFGGWWWWHHHHHHHHHOOOOOOOHHHHHHHHHHJJGGGFYGHKKK...",
    "..KKKFFFFFGWWWHHHHHHOOOOOOOOOOOOOOYYOHHHHHHJJGGFYYGHKKK..",
    "..KKFFFFFGWWWHHHHOOOOOOOOGGGGGGGOOYYYYYYHHHHJJGGYYGGHKK..",
    ".KKKFFFFGWWWHHHOOOOOGGGGGGGGGGGGGGYYYYYYYYYHHJJGYYYGGKKK.",
    ".KKFFFFFWWWHHOOOOOGGGGGGGHHHHHHHGGYYYYYYYYYYHHJJYYYGGHKK.",
    "KKKFFFFWWWHHOOOOGGGGHHHHKKKKKKKKKHHHHYYYYYYYYHHJGYYYGHKKK",
    "KKHFFFFWWJHOOOGGGHHKKKKKKKKKKKKKKKKKKKHHYYYYYOHJGYYYGGHKK",
    "KKHFFFFGJJHOOGGHKKKKKKKKK.......KKKKKKKKKHYYYYHJJYYYGGHKK",
    "KKHFFFFGJHOOGGKKKKKK.................KKKKKKYYYOHJYYYGGHKK",
    "KKHYFFFFJHOGGKKKK.......................KKKKYGOHJYYYGGHKK",
    "KKHGFFFFGOOGKKK...........................KKKGOOGYYYGGHKK",
    "KKJHYFFFGOOKKK.............................KKKOOGYYGGHJKK",
    "KKJHGFFFOOKKK...............................KKKOOYGGGHJKK",
    "KKJGGYFFFOKKK...............................KKKOOYGGGOJKK",
    "KKJOGGYFFYOKKKK............................KKKOOYGGGHOJKK",
    "KKJOGGGYYFYYKKKKK........................KKKKOOOGGGHOOJKK",
    "KKHJOGGGGYFYYOKKKKKKK.................KKKKKKOOOGGGGGOJHKK",
    "KKKJOGGGGGYOYYYOKKKKKKKKK..........KKKKKKKOYYOGGGGGGOJKKK",
    ".KKJOGGGGGGYOFFFYOOOKKKKKKKKKKKKKKKKKKKOOYYYGGGGGGGOOJKK.",
    ".KKHJGGGGGGGGFFFWWWWOOOOKKKKKKKKKKKKOOYYYYGGGGGGGGGOJHKK.",
    ".KKKJOGGGGGGGGOFWWWWWWWFOOOOOOOYYYYYYYYYYGGGGGGGGGGOJKKK.",
    "..KKHJOGGGGGGGGOYYYWWWWFFFYYYYYYYYYYYYYGGGGGGGGGGGOJHKK..",
    "..KKKHJOGGGGGGGGGGOYYYYFFFYYYYYYYYYYGGGGGGGGGGGGGOJHKKK..",
    "...KKHHJOOGGGGGGGGGGGGGGYYYYYYGGGGGGGGGGGGGGGGGGOJHHKK...",
    "...KKKHHJOOYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJHHKKK...",
    "....KKKHHJOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJHHKKK....",
    ".....KKKHHJJOOTYYGGGGGGGGGGGGGGGGGGGGGGGGGGGOJJHHKKK.....",
    "......KKKHHHJJOOIIIIGGGGGGGGGGGGGGGGGGGGGGOJJHHHKKK......",
    ".......KKKKHHHJJIIIIIIIIGGGGGGGGGGGGGGGOOJJHHHKKKK.......",
    "........KKKKHHHHJJJIIIIIIIIGGGGGGGGOOOJJJHHHHKKKK........",
    "..........KKKKHHHHHJJJJIIIIOOOOOOJJJJJHHHHHKKKK..........",
    "...........KKKKKHHHHHHHHJJJJJJJJJHHHHHHHHKKKKK...........",
    ".............KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK.............",
    "...............KKKKKKKKKKHHHHHHHKKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    "........................KKKKKKKKK........................"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(ring);
    const theta = t * Math.PI / 32 - 2.4;
    for (let i = 7; i >= 0; i--) {
      const a = theta - .052 * i;
      const x = 26 + Math.round(23 * Math.cos(a)), y = 16 + Math.round(14 * Math.sin(a));
      disk(x, y, i < 4 ? 1 : 0, i < 5 ? "W" : "Y");
    }
    const r = Math.round(2.7 * pulse(t, 30, 36, 38, 44));
    if (r) shine(26 + Math.round(23 * Math.cos(theta)), 16 + Math.round(14 * Math.sin(theta)), r);
    return canvas;
  };
})();
return ring_16bit;
},
function(){
const necklace_16bit = (() => {
  // ネックレス　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    G: "#ffbd19", Y: "#ffeb67", a: "#161f68", b: "#184bcc",
    c: "#148af0", d: "#3dcfff", n: "#9bfbff"
  };

  const chain = { x: -2, y: -4, rows: [
    "..KKK...........................................KKK..",
    ".KGGHK.........................................KGGHK.",
    ".KWWYK.........................................KWWYK.",
    "KYYYYYK.......................................KYYYYYK",
    "KJKKKJK.......................................KJKKKJK",
    "KJKGGHK.......................................KGGHKJK",
    ".KJYGHK.......................................KYGHJK.",
    ".KHWWHK.......................................KWWHHK.",
    "..KYGHK.......................................KYGHK..",
    "..KGGHK.......................................KGGHK..",
    "..KGWWYK.....................................KWWYHK..",
    "..KYYYYYK...................................KYYYYYK..",
    "..KJKKKJK...................................KJKKKJK..",
    "..KJKKKJK...................................KJKKKJK..",
    "...KGGHHK...................................KGGGHK...",
    "...KYWWHK...................................KWWGHK...",
    "...KHYGGHK.................................KGYGHHK...",
    "....KHGWWYK...............................KWWYHHK....",
    ".....KYYYYYK.............................KYYYYYK.....",
    ".....KJKKKJK.............................KJKKKJK.....",
    ".....KJKGGHK.............................KGGHKJK.....",
    "......KJYWWHK...........................KWWGHJK......",
    ".......KHYGGHK.........................KGYGHHK.......",
    "........KHYGHKK.......................KKYGHHK........",
    ".........KHGWWYK.....................KWWYHHK.........",
    "..........KYYYYYK...................KYYYYYK..........",
    "..........KJKKGGHK.................KGGHKKJK..........",
    "..........KJKKYWWHK...............KWWGHKKJK..........",
    "...........KJJHYGGHKK...........KKGYGHHJJK...........",
    "............KKKHYGWWYK.........KWWYHHHKKK............",
    "...............KHYYYYYK.......KYYYYYHK...............",
    "................KJKKGGHKKKKKKKGGHKKJK................",
    "................KJKKYWWGGWWYGHWGHKKJK................",
    ".................KJJHYGGYYYYYHGHHJJK.................",
    "..................KKKHYGJKKKJHHHKKK..................",
    ".....................KHGJKKKJHHK.....................",
    "......................KHHJJJHHK......................",
    ".......................KKKKKKK......................."
  ] };

  const setting = { x: 14, y: 26, rows: [
    ".........KKK.........",
    "........KGGGK........",
    ".......KYYYGGK.......",
    "......KYYYKYGGK......",
    ".....KHGYKKKGGHK.....",
    ".....KHGKGGGKGHK.....",
    ".....KHHHYGGHHHK.....",
    "......KHHYGGHHK......",
    ".......KHYHGHK.......",
    ".......KHHYHHK.......",
    ".......KHYYYHK.......",
    "......KHHYKYGHK......",
    "......KHYKaKYGK......",
    ".....KHYKanaKGHK.....",
    "....KHGYKnncaYGHK....",
    "...KHHYKdnncaKGGHK...",
    "..KHHGKanWWccaKGGHK..",
    "..KHGKadWWWccbaKGHK..",
    ".KHGYKdWWWncccbaGGHK.",
    ".KHGKdWWWnncccbaKGHK.",
    "KHGKadWWdddcccnaaKGHK",
    "KHGKabddddccnaaaaKGHK",
    "KHHYKaddcccnaaaaaKGHK",
    ".KHYKaacccaaaaaaKGHK.",
    ".KHGKKaabbaaaaaaKGHK.",
    ".KHHGKKaabaaaaaKGGHK.",
    "..KHHGKKaaaaaKKGGHK..",
    "...KHHGKKKKKKKGGHK...",
    "....KHHGGGGGGGHHK....",
    ".....KHHHHHHHHHK.....",
    "......KKKKKKKKK......"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const swing = Math.sin(t * Math.PI / 32);
    const dx = Math.round(3 * swing);
    bend(chain, (i, y) => y / 31 * dx);
    paint(setting, dx, -Math.round(.6 * swing * swing));
    return canvas;
  };
})();
return necklace_16bit;
},
function(){
const key_plain_16bit = (() => {
  // 鍵　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const key = { x: -3, y: -1, rows: [
    "................................................KKKKKKKK.....",
    "...............................................KKKKKKKKKK....",
    "..............................................KKKBSSBBBKKK...",
    ".............................................KKKBSWWAASBKK...",
    "............................................KKKBSWWWCCASKKK..",
    "...........................................KKKBSWWWCCAASBKK..",
    "..........................................KKKBSWWWCCAASBKKK..",
    ".........................................KKKBSWWWCCABSBBKK...",
    "........................................KKKBSWWWCCABSBBKKK...",
    ".......................................KKKBSWWWCCABSSSBBKKK..",
    "......................................KKKBSWWWCCABAASSSBBKKK.",
    ".....................................KKKBSWWWCCCBAAAASSSBBKKK",
    "....................................KKKBSWWWCCSBCAAAAASSSBBKK",
    "...................................KKKBSWWWCCSBBSCCAAAASBBKKK",
    "..................................KKKBSWWWCCSBBBBSSCAASBBKKK.",
    ".................................KKKBSWWWCCSBBBKBBBSCSBBKKK..",
    "................................KKKBSWWWCCSBBBKKKBBBSBBKKK...",
    "...............................KKKBSWWWCCSBBKKKKKKKBBBKKK....",
    "..............................KKKBCWWWCCSBBKKKKKKKKKBKKK.....",
    ".............................KKKBCWWWCCABSSBKKKK..KKKKK......",
    "............................KKKBCWWWCCCCAASSBKKKK..KKK.......",
    "...........................KKKBCWWWCCCBACAASSBBKKK...........",
    "..........................KKKBCWWWCCCBAAACAASSBBKKK..........",
    "......................KKKKKKBCWWWCCCBBSAAACAASSBBKK..........",
    ".....................KKKKKKBCWWWCCCBBBBSAAACSSBBKKK..........",
    "....................KKKDKKBCWWWCCCBBBKBBSASSSBBKKK...........",
    "...................KKKDSDBCWWWCCCBBBKKKBBSSSBBKKK............",
    "...........KKKKKKKKKKDSSSDWWWCCCBBBKKKKKBBSBBKKK.............",
    "........KKKKKKKKKKKKDWWSSSDWCCCBBBKKK.KKKBBBKKK..............",
    ".......KKKKKCCCCCAKDSWWWSSSDCCBBBKKK...KKKBKKK...............",
    "......KKKCCCCCCCCCCCDSWWWSSSDBBBKKK.....KKKKK................",
    "....KKKKCCCCWWWWWWWCCDSWWCSSSDBKKK.......KKK.................",
    "...KKKKCCCCWWWWWWWWCCCDSCCCSSSDKKK...........................",
    "...KKSCCCCWWWSSSSSCCCCCDSCCCSSSDKKK..........................",
    "..KKKCCCCWWWSSBBBSSSCCCCDSCCCSSSDKKK.........................",
    ".KKKCCCCWWWBBBKKKBBBSSCCCDSCCCSSSDKK.........................",
    ".KKSCCCWWWBKKKKKKKKKBSSCCADSCCCSDKKK.........................",
    ".KKSCCWWWBKKKKK.KKKKKBSCCAADSCCDKKK..........................",
    "KKKCCWWWBKKK.......KKKBSCCASDSDKKK...........................",
    "KKSCCWWSBKK.........KKBSCCAASDKKK............................",
    "KKSCCCSSBKK.........KKBSSCAASKKK.............................",
    "KKSCCCSBKKK.........KKKBSCAASKK..............................",
    "KKSCCCSBKK...........KKBSCAASKK..............................",
    "KKSACCSBKKK.........KKKBSAAASKK..............................",
    "KKBSCCSSBKK.........KKBSSAASBKK..............................",
    "KKKSCCCSBKK.........KKBSCAASKKK..............................",
    ".KKSACCSBKKK.......KKKBSCCASKK...............................",
    ".KKBSACCSBKKKKK.KKKKKBSCCCSBKK...............................",
    ".KKKBAACSSBKKKKKKKKKBSCCCABKKK...............................",
    "..KKBSAACSSBBBKKKBBBSCCCASBKK................................",
    "..KKKBBAACCSSSBBBSSSCCCABBKKK................................",
    "...KKKBBAAAACSSSSSACCCABBKKK.................................",
    "....KKKBBBAAAAAAAAACCBBBKKK..................................",
    ".....KKKBBBBBAAAAABBBBBKKK...................................",
    "......KKKKBBBBBBBBBBBKKKK....................................",
    ".......KKKKKKBBBBBKKKKKK.....................................",
    ".........KKKKKKKKKKKKK.......................................",
    "............KKKKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const phase = t * Math.PI / 28;
    const sway = Math.sin(phase);
    bend(key, (i, y) => (28 - y) * .077 * sway);
    for (const [x, y, start] of [[50, 11, 6], [39, 22, 16]]) {
      const r = Math.round(2.5 * pulse(t, start, start + 5, start + 6, start + 12));
      if (r) shine(x + Math.round((28 - y) * .077 * sway), y, r);
    }
    return canvas;
  };
})();
return key_plain_16bit;
}
]);
