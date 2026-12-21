window.pixelBatch("961-16bit",[
function(){
const kitchenknife_16bit = (() => {
  // 包丁　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const blade = { x: 11, y: -2, rows: [
    "..................................KKKKKK.",
    ".................................KKKKKKKK",
    "................................KKKBSBBKK",
    "...............................KKKBCCCBKK",
    "..............................KKKBCCCCBKK",
    ".............................KKKBCCCCCBKK",
    "............................KKKBCWCCACBKK",
    "...........................KKKBCWCCAACBKK",
    "..........................KKKBCWCCAAASBKK",
    ".........................KKKBCWCCAAAASBKK",
    "........................KKKBCWCCAAAAASBKK",
    ".......................KKKBCWCCAAAAAWSBKK",
    "......................KKKBCWCCAAAAAAWSKKK",
    ".....................KKKBCWCCAAAAAAWWBKK.",
    "....................KKKBCWCCAAAAAAAWSBKK.",
    "...................KKKBCWCCAAAAAAAAWSBKK.",
    "..................KKKBCWCCAAAAAAAAWWSKKK.",
    ".................KKKBCWCCCAAAAAAAAWWBKK..",
    "................KKKBCWCCCCCCCASAAWWSBKK..",
    "...............KKKCCWCCCCCCCCCCAAWWSKKK..",
    "..............KKKCCWCCCCCCCCCCAAWWSBKK...",
    ".............KKKCCWCCACCCCCCCCAAWWSKKK...",
    "............KKKCCWCCAAAACCCCCAAWWSBKK....",
    "...........KKKCCWCCAAAASSSCCSAWWWSKKK....",
    "..........KKKCCWCCAAAASSSSSSAWWWSBKK.....",
    ".........KKKCCWCCAAAASSSSSSSAWWWBKKK.....",
    "........KKKCCWCCAAAASSSSSSSAWWWBKKK......",
    ".......KKKCCWCCAAAASSSSSSSAWWWSKKK.......",
    "......KKKCCWCCAAAASSSSSSSAWWWSKKK........",
    ".....KKKCCWCCWAAASSSSSSSAWWWSBKK.........",
    "....KKKCCWCCWWWWSSSSSSSAWWWSBKKK.........",
    "...KKKCCWCCWWWWWWWSSSSAWWWSBKKK..........",
    "..KKKCCWCCWWWWWWWWWWSAWWWSBKKK...........",
    ".KKKCCWCCAAAWWWWWWWWWWWWSBKKK............",
    "KKKCCCCCAAAAAAWWWWWWWWWSBKKK.............",
    "KKBSCCCCCAAAAAAAAWWWWWSBKKK..............",
    "KKKBSCCCCCAAAAAAAAWWWSBKKK...............",
    ".KKKBSSCCCCAAAAAAWWWSBKKK................",
    "..KKKBSSCCCCCAAAWWWSBKKK.................",
    "...KKKBBKCCCCCAWWWSBKKK..................",
    "....KKKKKKBCCCWWWSBKKK...................",
    ".....KKKKKKBCWWWSBKKK....................",
    ".........KKKBSWSBKKK.....................",
    "..........KKKBSBKKK......................",
    "...........KKKBKKK.......................",
    "............KKKKK........................",
    ".............KKK........................."
  ] };

  const grip = { x: -1, y: 27, rows: [
    "..................K.........",
    ".................KBK........",
    "................KBABK.......",
    "...............KBAWWBK......",
    "..............KBAWWWABK.....",
    ".............KBAWWWAAABK....",
    "..............KBWWAAAAABK...",
    ".............KDDBAAAAASSBK..",
    "............KDDBBBAAASSSABK.",
    "...........KDDSSDDBASSSABBBK",
    "..........KDDSSSDDDBSSABBBK.",
    ".........KDDSSSKDDDDBABBBK..",
    "........KDDSSSKWKDDDKBBBK...",
    ".......KDDSSSKAAAKDKKKBK....",
    ".......KDSSSDDKAKDKKKDK.....",
    "......KDSSSDDDDKDKKKDK......",
    ".....KDSSSDDDDDDKKKDK.......",
    "....KDSSSDDDDDDKKKDK........",
    "...KDSSSDDDDDDKKKDK.........",
    "..KDSSSKDDDDDKKKDK..........",
    ".KDSSSKWKDDDKKKDDK..........",
    "KDBSSKAAAKDKKKDDK...........",
    "KDBBDDKAKDKKKDDK............",
    "KDDBDDDKDKKKDDK.............",
    "KDDBDDDDKKKDDK..............",
    ".KDDBBDDKKDDK...............",
    "..KDDDDDDDDK................",
    "...KKDDDDDK.................",
    ".....KKKKK.................."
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
    const t = frame % 52;
    paint(blade);
    if (t >= 5 && t < 26) reflect(blade, 23 + Math.round((t - 5) * 1.65));
    paint(grip);
    return canvas;
  };
})();
return kitchenknife_16bit;
},
function(){
const fryingpan_16bit = (() => {
  // フライパン　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1729", D: "#302c41", B: "#454764", S: "#737fa4",
    A: "#9baac6", C: "#daeaff", W: "#fffefd"
  };

  const handle = { x: 26, y: -1, rows: [
    ".......................KKKKKKK...",
    "......................KKKKKKKKK..",
    ".....................KKKBBBBBKKK.",
    "...................KKKKBBBBBDDKK.",
    "..................KKKBBSSBKKKDKKK",
    ".................KKKBBSSKK..KDDKK",
    "................KKKBSSSK....KDDKK",
    "...............KKKBSSSSK..KKKDKDK",
    "..............KKBBSSSBBKKKKKDDKK.",
    "............KKKBBSSSBBDKKKDDDKKK.",
    "...........KDKBBSSSBBDDDDDDDKKK..",
    "..........KKKBSSSSBBDDDDDDKKKK...",
    "........KKKBBSSSSBBDDDDDDKKKK....",
    ".......KDKBBSSSBBBDDDDDDKKK......",
    "......KDKBBBSSBBDDDDDDDKKK.......",
    ".....KDBAKBBBBBDDDDDDKKKK........",
    "....KDBAWKDDBBDDDDDDKKKK.........",
    "....KAAWAAKDDDDDDDDKKK...........",
    "...KAWWAAAADDDDDDKKKK............",
    "..KAWAAAAAAKDDDDKKKK.............",
    ".KAAAAAAAAABKKKKKKK..............",
    ".KBBBBAAAABBBDKKK................",
    "KDDDBBBBBBBBDDKK.................",
    ".KKDDDDBBBDDKK...................",
    "...KKKKDDDKK.....................",
    ".......KKK......................."
  ] };

  const pan = { x: -3, y: 11, rows: [
    "...................KKKKKKKKK...................",
    "..............KKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKSSSSSSSKKKKKKKKK...........",
    ".........KKKKKKSSSSSAAAAAAASSSSSKKKKKK.........",
    ".......KKKKKSSSAWWWAKKKKKKKAAAAASSSKKKKK.......",
    "......KKKKSSWWWWWWWKKKKKKKKKKKKKAAASSKKKK......",
    "....KKKKSSWWWWWWWKKKKKKKKKKKKKKKKKKAASSKKKK....",
    "...KKKKSAWWWWKKKKKKKKKKKKKKKKKKKKKKKKAASKKKK...",
    "...KKSSWWWWKKKKKKKKKKKKKKKKKKKKKKAAKKKDASSKK...",
    "..KKKSWWWWKKKKKKKKKKSSSSDDDKKKKKKAAKKKKDASKKK..",
    ".KKKSWWWKKKKKKDSSSSSSSBBBBDDDDDDDKKKKKKKDASKKK.",
    ".KKSAWWKKKKKDSSSSSSSBBBBBBBBBBBDDDDKKAAKKAASKK.",
    ".KKSADKKKKDSSSSSSSBBBBBBBBBBBBBBBBDDDAAKKDASKK.",
    "KKKSAKKKDSSSSSSSBBBBBDDDDDDDBBBBBBBBDDDKKKASKKK",
    "KKSADKKDDSSSSSSBBDDDDDDDDDDDDDDDBBBBBBDDKKDASKK",
    "KKSADKKDSSSSSBDDDDDDDDDDDDDDDDDDDDDBBBBDKKDASKK",
    "KKSADDDBSSSSBDDDDDDDDDDDDDDDDDDDDDDDBBBDDDDASKK",
    "KKBSADDSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDBDDDDASBKK",
    "KKBSADDBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDASBKK",
    "KKKSAADDBBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAASKKK",
    ".KKBSADDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDASBKKK",
    ".KKKBSADDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDASBKKKK",
    "..KKBSSADDDDBDDDDDDDDDDDDDDDDDDDDDDDDDDASSBKKK.",
    "..KKKBBSACCDDDDDDDDDDDDDDDDDDDDDDDDDDAASBBDKKK.",
    "..KKKDBBSSACCDDDDDDDDDDDDDDDDDDDDDDAASSBBDDKKK.",
    "..KKKKDBBBSSACCDDDDDDDDDDDDDDDDDAAASSBBBDDDKKK.",
    "..KKKKDDBBBBSSSCCAAADDDDDDDAAAAASSSBBBBDDDKKKK.",
    "...KKKKDSSBBBBBSSSSSAAAAAAASSSSSBBBBBBDDDDKKK..",
    "...KKKKDDSSSBBBBBBBBSSSSSSSBBBBBBBBBBDDDDKKKK..",
    "....KKKKDBBSSSSBBBBBBBBBBBBBBBBBBBBBBDDDKKKK...",
    "....KKKKDDDBSSSSBBBBBBBBBBBBBBBBBBBBDDDDKKKK...",
    ".....KKKKDDDDBSSBBBBBBBBBBBBBBBBBBBBDDDKKKK....",
    ".....KKKKKKDDDDDBBBBBBBBBBBBBBBBBBDDDDKKKKK....",
    "......KKKKKKKDDDDDDDDDBBBBBBBBDDDDDDKKKKKK.....",
    ".......KKKKKKKKDDDDDDDDDDDDDDDDDDDKKKKKKK......",
    "........KKKKKKKKKKKDDDDDDDDDKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKK..............",
    "...................KKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 56;
    const flip = pulse(t, 3, 11, 13, 21) - .42 * pulse(t, 17, 23, 24, 31) + .25 * pulse(t, 27, 32, 33, 39);
    paint(handle);
    stretch(pan, 33, 18, 1, 1 - .19 * flip, 0, -Math.round(1.4 * flip));
    return canvas;
  };
})();
return fryingpan_16bit;
},
function(){
const saucepan_16bit = (() => {
  // 両手鍋　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const handles = { x: -3, y: 15, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "..KBSSSSSSBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSSBBBKK..",
    ".KKBBBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBBBBDKK.",
    "KKDDKKKKKKKKK....................................KKKKKKKKKKDDKK",
    "KKDDK.....................................................KDDKK",
    "KKKDK.....................................................KDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const pot = { x: 4, y: 8, rows: [
    "..................KKKKKKKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKKK......",
    "....KKKKKKKCCCCCCCCAAAAAAAAAAACCCCCCCCKKKKKKK....",
    "..KKKKKCCCCAAAAAAADDDDDDDDDDDDDAAAAAAACCCCKKKKK..",
    ".KKKKCCCAAADDDDDDDDDDDDDDDDDDDDDDDDDDDAAACCCKKKK.",
    ".KKCCCAADDDDDDDDDDKKKKKKKKKKKKKDDDDDDDDDDAACCCKK.",
    "KKKCCADDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDACCKKK",
    "KKCCADDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDACCKK",
    "KKBCCADKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDACCBKK",
    "KKBCCCAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAACCCBKK",
    "KKKBBCCCAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKAAACCCBBKKK",
    ".KKDBBBWWWCAAAAAAAKKKKKKKKKKKKKAAAAAAACCCCBBBDKK.",
    ".KKDSABWWWWWWWCCCCCAAAAAAAAAAACCCCCCCCBBBBBSSDKK.",
    ".KKDSACCBWWWWWWWBBBCCCCCCCCCCCBBBBBBBBBBBAASSDKK.",
    ".KKDSAWCCWWWBWWWBBBBBBBBBBBBBBBBBBBBBBBBAAASSDKK.",
    ".KKDSWWWCWWWWWWWCWCBBBBBBBBBBBSSSSSSBBBBAAAASDKK.",
    ".KKKBBWBBWWWWWWWCWCCCCCCCCCCCSSSSSSSBBBBBBABBKKK.",
    "..KKDBBBCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBABBBDKK..",
    "..KKDSBCCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAABSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCWCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSACCWWWWWWWCCCCCCAACCCCCSSSSSSSBBBBAASSDKK..",
    "..KKDSSACWWWWWWWCCCCCCAACCCCCSSSSSSSBBBBASSSDKK..",
    "..KKDDSSBBWWWWWWCCCCCCAACCCCCSSSSSSSBBBBSSSDKKK..",
    "..KKKDDSAABBWWWWCCCCCCAACCCCCSSSSSSSBBSSSSDKKK...",
    "...KKKDDSAACBBBCCCCCCCAACCCCCSSSSSAAASSSSDDKK....",
    "....KKKDDSSSAAABBBBBBBCCCCAAASSAAASSSSSSDDKKK....",
    ".....KKKDDDDSSSSSAAAAABBBBBBBASSSSSSSDDDDKKK.....",
    "......KKKKKDDDDDSSSSSSSSSSSSSSSSDDDDDDKKKKK......",
    ".......KKKKKKKKKDDDDDDDDDDDDDDDDDKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...............KKKKKKKKKKKKKKKKKKK..............."
  ] };

  const lid = { x: 4, y: -1, rows: [
    "....................KKKKKKKKK....................",
    "...................KKDDDDDDDKK...................",
    "..................KKSSSSSSBBDKK..................",
    ".................KKBSSSSSSBBBDKK.................",
    ".................KKBBBBBBBBBBDKK.................",
    ".................KKDBBBBBBBBDDKK.................",
    ".............KKKKKKKDDDDDDDDDKKKKKKKK............",
    "...........KKBBSSAKKKDDDDDDDKKKSSBBBBKK..........",
    ".........KKBBSSAAABKKKKKKKKKKKBBAASSBBBKK........",
    ".......KKBSSAACCCBDDKKKKKKKKKDDBBBBBASSBBKK......",
    ".....KKBSSAACCCWBBBDDDDDDDDDDDBBBBBBBBASSBBKK....",
    "....KBSSAACCCWWWWBBBDDDDDDDDDBBBABBBBBBASSBBBK...",
    "...KBSSAACCCWWWWWWBBBBDDDDDBBBBCCABBBBBBASSBBBK..",
    "..KBSSAACCWWWWWWWWWCCCBBBBBCCCCCCCBBBBBBBASSSBK..",
    "..KSAACCCWWWWWWWWWCCCCCCCCCCCCCCCCABBBBBBBASSSBK.",
    ".KSAACCCWWWWWWWWCCCCCCCCCCCCCCCCCAAABBBBBBBASSSK.",
    "KBCCCAAACCCWWWCCCCCCCCCCCCCCCCCCCAAAABBBAAASSSSBK",
    "KBCCCCCSAAAACCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSBBK",
    ".KBSCCCCCSSAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSBK.",
    ".KBBBSCCCCCCWWWWWWWWAAAAAAAAAAASSSAAAAAAASSSBBBK.",
    "..KKBBBBCCCCWWWWWWWWCCCCCCCAAAAAAASSSSSSBBBBBKK..",
    "....KKKBBBBBBSSSSCCCCCCCCCCSSSSSSSSSBBBBBKKKK....",
    ".......KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 21, 1, 1);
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
    paint(handles);
    paint(pot);
    const lift = Math.round(6 * pulse(t, 5, 13, 19, 27) + 2 * pulse(t, 27, 31, 32, 37));
    paint(lid, 0, -lift);
    return canvas;
  };
})();
return saucepan_16bit;
},
function(){
const spoon_16bit = (() => {
  // スプーン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const handle = { x: -2, y: 21, rows: [
    "...........................KKK.....",
    "..........................KKKKK....",
    ".........................KKKBKKK...",
    "........................KKKBSBKKK..",
    ".......................KKKBASSBKKK.",
    "......................KKKBAAABBBKKK",
    "....................KKKKBAAABASBBKK",
    "...................KKKKBACABASBBKKK",
    "..................KKKBSACAABSBBKKK.",
    ".................KKKBSACCABSBBKKK..",
    "................KKKBSCCCABSSBKKK...",
    "...............KKKBSCCCAASSBKKK....",
    "..............KKKBSCCCCASSBBKK.....",
    "............KKKKBSCCCCAASBBKKK.....",
    "...........KKKKBCCWCCAASBBKKK......",
    "..........KKKBSCCWCCAASBBKKK.......",
    ".........KKKBSCCWCCAASSBKKK........",
    ".......KKKKBCCWWCCAASSBKKK.........",
    "......KKKKSCCWCCCAASSBKKK..........",
    ".....KKKBCCCWCCCAASSBKKK...........",
    "....KKKBCCCWWCCAASSBBKK............",
    "...KKKBCCCWWWCAASSSBKKK............",
    "..KKKBCCCWWWCAAASSBKKK.............",
    ".KKKBCCWWWWCCAASSBKKK..............",
    "KKKBCCWWWWCCAASSSBKK...............",
    "KKBCCWWWCCCCAASSBKKK...............",
    "KKBCCWWCCCCAASSBKKK................",
    "KKBACCCCCCAASSBKKK.................",
    "KKBSCCCCCCAASSBKK..................",
    "KKBSAACCCAASSBKKK..................",
    "KKBBSAAAAASSBKKK...................",
    "KKKBBSAASSBBKKK....................",
    ".KKKBBBSBBBKKK.....................",
    "..KKKBBBBBKKK......................",
    "...KKKKKKKKK.......................",
    "....KKKKKKK........................"
  ] };

  const cup = { x: 23, y: -1, rows: [
    "..............KKKKKKKKKKK......",
    "............KKKKKKKKKKKKKKK....",
    "..........KKKKKBACCCCCABKKKK...",
    ".........KKKKACCWWWWWWWCABKKK..",
    "........KKKACCWWWWWWWWWWWABKKK.",
    ".......KKKCCWWWWBBBBBBBWWWABKK.",
    "......KKKCWWWWBBBSSSSSBBWWCAKKK",
    ".....KKKCWWWBBCCCSSSSSSSBWWABKK",
    "....KKKCWWWBBCCCCAAAAASSSBWABKK",
    "...KKKCWWWBSSCCCAAAAAAASSBWABKK",
    "..KKKCWWWBSSCCCAAAAAAAAASBWABKK",
    "..KKACWWBSSAAAACCCCCAAAASSWABKK",
    ".KKKCWWBBSAAACCCCCCCCCAASSWABKK",
    ".KKACWWBSAAACCCCCCCCCCAASBWABKK",
    "KKKCWWBSSAACCCCCCCCCCCCASBWABKK",
    "KKBCWWBSAACCCCCCCCCCCWWASWABBKK",
    "KKAWWBSAACCCCCCCCCCWWWWABWABKKK",
    "KKCWWBSAACCCCCCCCCWWWWWSWAABKK.",
    "KKCWWBSAACCCCCCCWWWWWWABCABKKK.",
    "KKCWWBSACCCCCCCCWWWWWCSWABBKK..",
    "KKCWWBSACCCCCCCWWWWWWAWAABKKK..",
    "KKCWWBSACCCCCCWWWWWWCWAABKKK...",
    "KKAWWBSACCCCCCWWWWWCWAABKKK....",
    "KKBCWWSAACCCCCWWWCCWAABKKK.....",
    "KK.AWWWSAACCCCCCCWCAABKKK......",
    "...BAWWWBSAACCCWWAABBKKK.......",
    "....BACWWWWWWWWAAABBKKK........",
    ".....BAAAAAAAAABBBKKKK.........",
    ".......BBBBBBBBBKKKKK..........",
    "......KKKKKKKKKKKKK............",
    "......KKKKKKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 60;
    const angle = t * Math.PI / 30;
    const sway = (i, y) => (27 - y) * Math.sin(angle) * .075;
    bend(handle, sway);
    bend(cup, sway);
    if (t < 35) {
      const u = (t * .75 - 12);
      const x = 38 + Math.round(u * .66), y = 14 - Math.round(u * .7);
      const dx = Math.round(sway(0, y));
      const width = Math.round(2.1 * Math.sin(t * Math.PI / 35));
      if (width) stroke(x + dx - width, y - width, x + dx + width, y + width, 2, "W");
    }
    return canvas;
  };
})();
return spoon_16bit;
},
function(){
const fork_16bit = (() => {
  // フォーク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const fork = { x: -2, y: -4, rows: [
    ".....................................K......................",
    "....................................KKK.....................",
    "...................................KKKKK....................",
    "..................................KKWCKKK...................",
    ".................................KKWCAAKKK..................",
    "................................KKWCAASKK...K...............",
    "...............................KKWCAASKK...KKK..............",
    "..............................KKWCAASKK...KKKKK.............",
    ".............................KKWCAASKK...KKWCKKK............",
    "............................KKWCAASKK...KKWCAAKKK...........",
    "...........................KKWCAASKK...KKWCAASKK............",
    "..........................KKWCAASKK...KKWCAASKK...K.........",
    ".........................KKWCAASKK...KKWCAASKK...KKK........",
    "........................KKWCAASKK...KKWCAASKK...KKKKK.......",
    ".......................KKWCAASKK...KKWCAASKK...KKWCKKK......",
    ".......................KWCAASKK...KKWCAASKK...KKWCAAKKK.....",
    ".......................WCAASKK...KKWCAASKK...KKWCAASKK......",
    ".......................CAASKK...KKWCAASKK...KKWCAASKK.......",
    ".......................KASKK...KKWCAASKK...KKWCAASKK...K....",
    "......................KKKKK...KKWCAASKK...KKWCAASKK...KKK...",
    "......................KKBSK..KKWCAASKK...KKWCAASKK...KKKKK..",
    "......................KKBSAKKKWCAASKK...KKWCAASKK...KKWCKKK.",
    "......................KKBSACKWCAASKK...KKWCAASKK...KKWCAAKKK",
    "......................KKBSACCCAASKK...KKWCAASKK...KKWCAASKK.",
    "......................KKKBWCCCASKK...KKWCAASKK...KKWCAASKK..",
    ".......................KKBWCCCCKK...KKWCAASKK...KKWCAASKK...",
    ".......................KKBWCCCCCK..KKWCAASKK...KKWCAASKK....",
    ".......................KKBWCCCCCCKKKWCAASKK...KKWCAASKK.....",
    ".......................KKBWCCCCCCCKWCAASKK...KKWCAASKK......",
    "......................KKKSWCCCCCCCCCAASKK...KKWCAASKK.......",
    "......................KKBSCWWWWWCCCCASKK...KKWCAASKK........",
    "......................KKBSCCCCCCCCCCCKK...KKWCAASKK.........",
    "......................KKBSAACCCCCCCCAAK..KKWCAASKK..........",
    "....................KKKKSAAAAAAAAAAAAAAKKKWCAASKK...........",
    "...................KKKKBSAAAAAAAAAAAAAAAKWCAASKK............",
    "..................KKKBABBSAAAAAAAAAAAAAAACAASKK.............",
    "................KKKKBACCBBAAAASSSSSSSSSSSSASKK..............",
    "...............KKKKSACCCCBBSSSSBBBBBBBSSSSSKK...............",
    "..............KKKBSACWCCASBBBBKKKKKKKKBBBBBKK...............",
    ".............KKKBSACWCCASBKKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKBACWWCCASBBKKKKK......KKKKKKK................",
    "..........KKKKSACWCCCASSBKKK................................",
    ".........KKKBSACWCCCASSBKKK.................................",
    ".......KKKKBACWWCCCAASBKKK..................................",
    "......KKKKBACWCCCCAASBKKK...................................",
    ".....KKKBSCCWCCCCAASBKKK....................................",
    "....KKKBACCWWCCCAASBBKK.....................................",
    "...KKKBACCWWWCCAAASBKKK.....................................",
    "..KKKBACCWWWCCAAASBKKK......................................",
    ".KKKBACWWWWCCCAASBKKK.......................................",
    "KKKBSCWWWWCCCAASBKKK........................................",
    "KKBSCWWWCCCCAAABKKK.........................................",
    "KKBACWWCCCCAAABBKK..........................................",
    "KKBACCCCCCAAASBKKK..........................................",
    "KKKSCCCCCAAASBKKK...........................................",
    ".KKSAAAAAAASBKKK............................................",
    ".KKBSSAAASSBKKK.............................................",
    ".KKKBBSSSBBKKK..............................................",
    "..KKKKBBBKKKK...............................................",
    "...KKKKKKKKK................................................",
    ".....KKKKK.................................................."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const y = Math.round(-1.6 * Math.sin(t * Math.PI / 24));
    paint(fork, 0, y);
    if (t >= 5 && t < 32) {
      const near = Math.floor((t - 5) / 6);
      const s = (t - 5) % 6;
      if (near < 4) {
        const x = 35 + near * 6;
        shine(x, 1 + near * 6 + y, s > 0 && s < 5 ? 2 : 1);
      }
    }
    return canvas;
  };
})();
return fork_16bit;
},
function(){
const plate_16bit = (() => {
  // 皿　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#232034", B: "#535c82", S: "#8096b6", A: "#aec5df",
    C: "#d9eafa", W: "#fffffe", F: "#f2f8ff"
  };

  const dish = { x: -2, y: -2, rows: [
    "........................KKKKKKKKKKK........................",
    "..................KKKKKKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKKKCCCCCCCCCKKKKKKKKKK...............",
    "............KKKKKKKCCCCCCFFFFFFFFFCCCCCCKKKKKKK............",
    "..........KKKKKKCCCFFFFFFFFFFFFFFFFFFFFFCCCKKKKKK..........",
    "........KKKKKCCCFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCKKKKK........",
    ".......KKKKCCFFFFFFFFFFFFCCCCCCCCCFFFFFFFFFFFFCCKKKK.......",
    "......KKKCCFFFFFFFFFCCCCCCSSSSSSSCCCCCCFFFFFFFFFCCKKK......",
    ".....KKKCCFFFFFFFCCCSSSSSSSSSSSSSSSSSSSCCCFFFFFFFCCKKK.....",
    "....KKKCFFFFFFFCCSSSSSSSSAAAAAAAAASSSSSSSSCCFFFFFFFCKKK....",
    "...KKKCFFFFFFCCSSSSSAAAAAAAAAAAAAAAAAAASSSSSCCFFFFFFCKKK...",
    "..KKKCFFFFFFCCSSSAAAAAAAACCCCCCCCCAAAAAAAASSSCCFFFFFFCKKK..",
    "..KKCFFFFFFCSSSAAAAACCCCCCCCCCCCCCCCCCCAAAAASSSCFFFFFFCKK..",
    ".KKKCFFFFFCSSAAAACCCCCCCCCWWWWWWWCCCCCCCCCAAAASSCFFFFFCKKK.",
    ".KKCFFFFFCCSAAACCCCCWWWWWWWWWWWWWWWWWWWCCCCCAAASCCFFFFFCKK.",
    "KKKCFFFFFCSAACCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCAASCFFFFFCKKK",
    "KKCFFFFFFCAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAACFFFFFFCKK",
    "KKCFFFFFCSACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASCFFFFFCKK",
    "KKCFFFFFCAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAACFFFFFCKK",
    "KKCFFFFFCACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCACFFFFFCKK",
    "KKCFFFFFFACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAFFFFFFCKK",
    "KKBCFFFFFCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCFFFFFCBKK",
    "KKKCAFFFFCACCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACFFFCCCKKK",
    ".KKBCAFFFFCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCFFFCCCBKK.",
    ".KKBCFAFFFFCCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCFFFCCCCBKK.",
    ".KKKBCFAFFFFCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCFFFCCCCBKKK.",
    "..KKKBCFAFFFFCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCFFFCCCCBKKK..",
    "...KKBBCFAFFFFFCCCWWWWWWWWWWWWWWWWWWWWWWWCCCFFFFCCCCBBKK...",
    "...KKKBBCCAAFFFFFCCCWWWWWWWWWWWWWWWWWWWCCCFFFFCCCCCBBKKK...",
    "....KKKBBCCFAAFFFFFFCCCCCCWWWWWWWCCCCCCFFFFFCCCCCCBBKKK....",
    ".....KKKABWWCFAAAAFFFFFFFCCCCCCCCCFFFFFFFFCCCCCCBBAKKK.....",
    "......KKBABBWWCCFFAAAAFFFFFFFFFFFFFFFFFFFFCCCCBBBABKK......",
    "......KKKBAABBWWWCCFFFAAAFFFFFFFFFFFFFFFCCCBBBBAABKKK......",
    ".......KKKBSAABBBWWCCCCCCFFFFFFFFFCCCCCCBBBBBAASBKKK.......",
    "........KKKKBSAABBBBBBBBBCCCCCCCCCBBBBBBBBBAASBKKKK........",
    ".........KKKKBSSAAABBBBBBBBBBBBBBBBBBBBBAAASSBKKKK.........",
    "...........KKKKBBSSSAAAAABCCCCCCCCCCAAASSSBBKKKK...........",
    "............KKKKKBBBSSSSSAAAAAAAAASSSSSBBBKKKKK............",
    "..............KKKKKKBBBBBSSSSSSSSSBBBBBKKKKKK..............",
    "................KKKKKKKKKKBBBBBBBKKKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKKKKKK...................",
    ".........................KKKKKKKKK........................."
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
    const t = frame % 64;
    paint(dish);
    for (let k = 0; k < 12; k++) {
      const a = (t - k * .48) * Math.PI / 32;
      const x = 27 + Math.round(24 * Math.cos(a)), y = 16 + Math.round(14 * Math.sin(a));
      disk(x, y, k < 7 ? 1 : 0, k < 9 ? "W" : "A");
    }
    const a = t * Math.PI / 32;
    const x = 27 + Math.round(24 * Math.cos(a)), y = 16 + Math.round(14 * Math.sin(a));
    shine(x, y, 2, "C");
    shine(x, y, 1);
    return canvas;
  };
})();
return plate_16bit;
},
function(){
const bucket_16bit = (() => {
  // バケツ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", S: "#7182ad", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const vessel = { x: -2, y: 9, rows: [
    "..................KKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKdddddddddddKKKKKKKKKKKK.......",
    ".....KKKKKKKdddddddnnnnnnnnnnndddddddKKKKKKK.....",
    "...KKKKKddddnnWWWnnaaaaaaaaaaannnnnnnddddKKKKK...",
    "..KKKKddnWWWWWaaaaaaaaaaaaaaaaaaaaaaannnnddKKKK..",
    ".KKKddnWWWWWaaaaaaabbbbbbbbbbbaaaaaaaaaannnddKKK.",
    "KKKdnWWWWWaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaannndKKK",
    "KKddnWWWbbbbbbbbbbbcccccccccccbbbbbbbbbbbaannddKK",
    "KKdnnaabbbbbbcccccccccccccccccccccccbbbbbbaanndKK",
    "KKddnnbbbbcccccccccccccccccccccccccccccbbbbnnddKK",
    "KKcdnnnbbcccccccccccccccccccccccccccccccbbnnndcKK",
    "KKbcddnnbbcccccccccccccccccccccccccccccbbnnddcbKK",
    "KKabccddWWWnbcccccccccccccccccccccccbnnnnddccbaKK",
    "KKKabbccWWWWWWnnnnncccccccccccnnnnnnnddddccbbaKKK",
    ".KKKabbbccWWWWWWdddnnnnnnnnnnndddddddccccbbbaKKK.",
    "..KKaaabbbbbcWWWcccdddddddddddcccccccbbbbbaaaKK..",
    "..KKaccaabbbbbbbbbbcccccccccccbbbbbbbbbbaabbaKK..",
    "..KKabccdaaaabbbbbbbbbbbbbbbbbbbbbbbaaaabbbbaKK..",
    "..KKaaccddnnnaaaaaabbbbbbbbbbbaaaaaabcccbbbbaKK..",
    "..KKaaccddnWWnnndddaaaaaaaaaaabbbbbbbcccbbbbaKK..",
    "..KKKaccdddWWnnndddddddccccddbbbbbbbbcccbbbaaKK..",
    "...KKaccdddWWnnndddddddccccddbbbbbbbbcccbbbaKKK..",
    "...KKaccdddWWWnnnddddddccccddbbbbbbbbcccbbbaKK...",
    "...KKaccdddnWWnnnddddddccccddbbbbbbbbcccbbbaKK...",
    "...KKaccdddnWWnnnddddddccccddbbbbbbbbcccbbbaKK...",
    "...KKaccdddnWWnnnddddddccccddbbbbbbbbcccbbbaKK...",
    "...KKKccddddWWnnnddddddccccddbbbbbbbbccbbbbaKK...",
    "....KKacddddWWWnnddddddccccddbbbbbbbcccbbbbaKK...",
    "....KKaccdddnWWnnddddddccccdddbbbbbbcccbbbaKKK...",
    "....KKaccdddnWWnnddddddccccdddbbbbbbcccbbbaKK....",
    "....KKaccdddnWWnndddddcccccdddbbbbbbcccbbbaKK....",
    "....KKaccdddnnnnndddddcccccdddbbbbbbcccbbbaKK....",
    "....KKaccddddnnnnnddddcccccdddbbbbbbcccbbbaKK....",
    "....KKKacddddnnnnnddddcccccdddbbbbbbcccbbbaKK....",
    ".....KKaccdddnnnnnddddcccccdddbbbbbbcccbbbaKK....",
    ".....KKabcdddnnnnnddddcccccdddbbbbbbccbbbaaKK....",
    ".....KKaaccddddnnnddddcccccdddbbbbbbccbbbaKKK....",
    ".....KKKabaaddddddddddcccccdddbbbbbbccbbbaKK.....",
    "......KKabccaaddddddddcccccdddbbbbbbccbbbaKK.....",
    "......KKKabbccaaddnnnnnnnncdddbbbbccccbbaaKK.....",
    ".......KKaaabbbcaaccddccccccccbbccccbbaaaKKK.....",
    ".......KKKKaaabbbbbbbbbbbbbbbbbcbbbbaaaKKKK......",
    "........KKKKKaaabbbbbbbbbbbbbbbbbbaaaKKKKK.......",
    "..........KKKKKaaaaaaabbbbbbbbaaaaKKKKKK.........",
    "............KKKKKKKKKKaaaaaaaaKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKKK.................."
  ] };

  const pins = { x: 0, y: 22, rows: [
    "..KKK...................................KKK..",
    ".KWSKK.................................KWSKK.",
    "KWWWSKK...............................KWWWSKK",
    "KSWSSSK...............................KSWSSSK",
    "KKSSSKK...............................KKSSSKK",
    ".KKSKK.................................KKSKK.",
    "..KKK...................................KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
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
    const t = frame % 64;
    paint(vessel);
    const raised = pulse(t, 6, 20, 32, 48);
    const arc = Math.round(-24 * Math.cos(Math.PI * raised));
    for (const [width, color] of [[5,"K"], [3,"S"], [1,"W"]]) {
      let x = 3, y = 25;
      for (let i = 1; i <= 34; i++) {
        const a = i * Math.PI / 34;
        const u = 22 - Math.round(19 * Math.cos(a));
        const v = 25 + Math.round(arc * Math.sin(a));
        stroke(x, y, u, v, width, color);
        x = u;
        y = v;
      }
    }
    paint(pins);
    return canvas;
  };
})();
return bucket_16bit;
},
function(){
const broom_16bit = (() => {
  // ほうき　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#6e321f", J: "#9e4d23", O: "#ca7825",
    T: "#ea9c36", G: "#ffc338", I: "#ffe484", F: "#fff8cb"
  };

  const handle = { x: 13, y: -3, rows: [
    ".................................KKKK....",
    "..............................KKKKKKKKK..",
    ".............................KKKKKHHKKKK.",
    "............................KKKHJOOJHHKKK",
    "...........................KKKHJOTTOOHHKK",
    "..........................KKKHJOITTOOJHKK",
    ".........................KKKHJOITTOOOJHKK",
    "........................KKKHJOITTOOOJJHKK",
    ".......................KKKHJOITTOOOJJHHKK",
    "......................KKKHJOITTOOOJJHHKKK",
    ".....................KKKHJOITTOOOJJHHKKK.",
    "....................KKKHJOITTOOOJJHHKKK..",
    "...................KKKHJOITTOOOJJHHKKK...",
    "..................KKKHJOITTOOOJJHHKKK....",
    ".................KKKHJOTTTOOOJJHHKKK.....",
    "................KKKHJOTTTOOOJJHHKKK......",
    "...............KKKHJOTTTOOOJJHHKKK.......",
    "..............KKKHJOTTTOOOJJHHKKK........",
    ".............KKKHJOTTTOOOJJHHKKK.........",
    "............KKKHJOTTTOOOJJHHKKK..........",
    "...........KKKHJOTTTOOOJJHHKKK...........",
    "..........KKKHJOTTTOOOJJHHKKK............",
    ".........KKKHJOTTTOOOJJHHKKK.............",
    "........KKKHJOTTTOOOJJHHKKK..............",
    ".......KKKHJOTTTOOOJJHHKKK...............",
    "......KKKHJOTTTOOOJJHHKKK................",
    ".....KKKHJOTTTOOOJJHHKKK.................",
    "....KKKHJOTTTOOOJJHHKKK..................",
    "...KKKHJOTTTOOOJJHHKKK...................",
    "..KKKHJOTTTOOOJJHHKKK....................",
    ".KKKHJOTTTOOOJJHHKKK.....................",
    "KKKHJOTTTOOOJJHHKKK......................",
    "KKHJOTTTOOOJJHHKKK.......................",
    "KKKHJTTOOOJJHHKKK........................",
    ".KKKHJOOOJJHHKKK.........................",
    "..KKKJJOJJHHKKK..........................",
    "...KKKJJJHHKKK...........................",
    "....KKKJHHKKK............................",
    ".....KKKHKKK.............................",
    "......KKKKK..............................",
    ".......KKK..............................."
  ] };

  const straw = { x: -5, y: 20, rows: [
    ".........................KKKKK........",
    ".....................KKKKKKKKKK.......",
    "....................KKKKKKMMMKKK......",
    "...................KKKMMMMMEMMKKK.....",
    ".................KKKKMMERMMMEMMKKK....",
    "...............KKKKKMMERPPMMMEMMKKK...",
    "..............KKKKHHMERPPPRMMMEMMKKK..",
    ".............KKKHHHMERPPPRRRMMMEMMKKK.",
    "............KKKHHOMERPPPRRRRRMMMEMMKKK",
    "..........KKKKHOOOTMEPPRRRRRRRMMMEMMKK",
    ".........KKKKHOOTIIIMERRRRRRRRRMMMEMKK",
    "........KKKHHOTGIIIIIMEERRRRRRRRMMMMKK",
    ".......KKKHOOTGIIIIIIOGEERRRRRRRRMMMKK",
    "......KKKHOTGIIIFIIIGGOGEERRRRRRREMMKK",
    "....KKKKHOTGIIIFIIIGJGGOGMERRRRREEMKKK",
    "...KKKKHOTIIIFFIIIJJGTIGOGMEERRREEMKK.",
    "..KKKHHOTIIIFIIIJJGGTITGGOGMEEREEMKKK.",
    ".KKKHOTGIIIFIIIJGGGTITGGGGOTTEEEMMKK..",
    "KKKHOTIIIIIIIJJIGGTITGGGIGOOTOEMMKKK..",
    "KKHOTIIIIIIJJIIGTJITGHGIGOOOOHOMKKK...",
    "KKKHOTGIIIJIIIGTJITGHGGIGOOTHOHHKK....",
    ".KKHOTTGJJGIIGJJIGGHGGIGOOOTHOHKKK....",
    ".KKKHOJJGGGGGJTIIGHGGIGGOOGHOHKKK.....",
    "..KKHJOTTGGGJTIIGHGGIGGOOGTHOHKK......",
    "..KKKHHKTTJJTIIGGHGGIGTOOGHOHKKK......",
    "...KKKKKTJTTTITTHGGIGGOOGTHHHKK.......",
    "....KKKHJTTTITTHTGIGGOOGTHOHKKK.......",
    ".....KKHOOTITTHTTGGGGOOGTHHKKK........",
    ".....KKKHOOOTHOOHOGGOOGTHOHKK.........",
    "......KKKHHOHOHHHTGTOOTTHHKKK.........",
    ".......KKKKHHHHHHGTOOOTHOHKK..........",
    "........KKKKHHKKOGTOOTTHHKKK..........",
    "..........KKKKKHGOOOOTHOKKK...........",
    "...........KKKKHOOOOTTHHKK............",
    ".............KKKHHOOTHOKKK............",
    "..............KKKKHHOOHKK.............",
    "...............KKKKKHHKKK.............",
    ".................KKKKKKK..............",
    "...................KKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 11, 1, 1);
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
    const a = Math.sin(t * Math.PI / 24);
    const tail = Math.sin((t - 3) * Math.PI / 24);
    const pivot = Math.round(-a * 2);
    bend(handle, (i, y) => (4 - y) * a * .08, -Math.round(.8 * a));
    bend(straw, (i, y) => pivot - Math.max(0, y - 31) * .105 * tail, -Math.round(1.7 * tail));
    return canvas;
  };
})();
return broom_16bit;
},
function(){
const wrench_16bit = (() => {
  // スパナ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const turn0 = { x: 0, y: -1, rows: [
    ".....................................KKKKKKKKK...........",
    "..................................KKKKKKKKKKKKK..........",
    "................................KKKKKKBBBBBBBKK..........",
    "...............................KKKKBBSSSSSSBKKK..........",
    "..............................KKKBBBSSAAASBKKK...........",
    "..............................KKBBBSAAAASBKKK............",
    ".............................KKKBBWWAAASBKKK.........KKK.",
    "............................KKKBBWWWCASSBKK.........KKKKK",
    "............................KKBBAWWCAASBKKK........KKKBKK",
    "...........................KKKBSWWWCASBKKK........KKKBBKK",
    "...........................KKBBAWWCASBKKK........KKKBSBKK",
    "..........................KKKBSWWWCSBKKK........KKKBSSBKK",
    "..........................KKBBAWWCASBKKK.......KKKBSASBKK",
    "..........................KKBSWWWCAASBKK.......KKBSAASBKK",
    ".........................KKKBAWWCCCASBKK......KKKSAAASBKK",
    ".........................KKBSAACCCCASBKKK....KKKBAAAASBKK",
    ".........................KKBSACCCCCASBBKKKKKKKKBAAACCSBKK",
    ".........................KKBSACCCCCAASBBKKKKKKBSAACCCSKKK",
    ".........................KKBSACCCCCCASSBBBBKKBSAACCCSBKK.",
    ".........................KKBSACCCCCCAASSSSSBBSAACCCASBKK.",
    ".........................KKBSACCCCCCAAAAAASSSAAACCASBKKK.",
    ".........................KKBSCCCCCCCCAAAAAAAAAACCCASBKK..",
    ".........................KKBSCCCCCCCCCCAAAAAAACCCASBKKK..",
    "........................KKKBSWWCCCCCCCCCAAAAACCCAABBKK...",
    ".......................KKKBSWWWCCCBCAAAAAAAAACCAABBKKK...",
    "......................KKKBSWWWCABBBAAAAAAAAAAAASSBKKK....",
    ".....................KKKBSWWWCABBSSAAAAAAAAASSSSBKKK.....",
    ".....................KKBBWWWCCBBSSSSSSSSSSSSSSSBBKK......",
    "....................KKKBSWWCCBBSSSSSSSSSSBBBBBBBKKK......",
    "...................KKKBSWWWCBBSSSSSBBBBBBBBBKKKKKK.......",
    "..................KKKBSWWWCABSSSSSBKKKKKKKKKKKKKK........",
    ".................KKKBSWWWCABBSCSSBKKKKKKKKKKK............",
    "................KKKBSWWWCABBSCSSSBKK.....................",
    "...............KKKBSWWWCCBBSCSSSBKKK.....................",
    "..............KKKBSWWWCCBBSCSSSBKKK......................",
    "............KKKKBBWWWCCBBSCSSSBKKK.......................",
    "...........KKKKBBSWWCCBBSCSSSBKKK........................",
    "........KKKKKBBBSWWWCBBSSCSSBKKK.........................",
    ".....KKKKKKKBBBSWWWCBBSSCSSSBKK..........................",
    "....KKKKKCCCSSCWWWCBBSSCSSSBKKK..........................",
    "...KKKCCCCCCCCCSWCCBBSCSSSBKKK...........................",
    "..KKKCCCCCCCCCCCSSBBSCSSSBKKK............................",
    ".KKKCCCWWWBBBCCCCSSSCSSSBKKK.............................",
    ".KKACCWWBBKKKBBCCASSSSSSBKK..............................",
    ".KKACWWBBKKKKKKKCASSSSSBKKK..............................",
    "KKKCCCBBKKK.KKKKBCSSSSBKKK...............................",
    "KKACCCBKKK....KKBCASSSBKK................................",
    "KKACCBBKK.....KKKBASSBKKK................................",
    "KKAACBBKKK.....KKBASSKKK.................................",
    "KKBACBBBKK....KKKBSSBKK..................................",
    "KKBACCBBKKKK.KKKBASSBKK..................................",
    "KKKAACBBKKKKKKKBBASSKKK..................................",
    ".KKBAACBBBBKKKBBASSBKK...................................",
    ".KKKBAAABBBBBBBASSBKKK...................................",
    "..KKBBAAAABBBAASBBBKK....................................",
    "..KKKBBBBAAASSBBBBKKK....................................",
    "...KKKKBBBBBBBBBKKKK.....................................",
    "....KKKKKBBBBBKKKKK......................................",
    "......KKKKKKKKKKK........................................",
    "........KKKKKKK.........................................."
  ] };

  const turn1 = { x: -1, y: -1, rows: [
    ".......................................KKKKKKKKK..........",
    "....................................KKKKKKKKKKKKK.........",
    "..................................KKKKKKBBBBBBBKK.........",
    ".................................KKKKBBSSSSSSBKKK.........",
    "................................KKKBBSSSAAASBKKK..........",
    "...............................KKKBBSSAAAASBKKK...........",
    "..............................KKKBBSWWAAASBKKK............",
    ".............................KKKBSAWWWAASBKKK.........KKK.",
    "............................KKKBSAWWWAASBKKK.........KKKKK",
    "............................KKBBSAWWCASBKKK.........KKKBKK",
    "...........................KKKBSAWWWASBKKK.........KKKBBKK",
    "...........................KKBBAWWWCSBKKK.........KKKBSBKK",
    "...........................KKBSWWWCASBKKK........KKKBSSBKK",
    "..........................KKKBAWWCCAASBKK.......KKKBSASBKK",
    "..........................KKBSAACCCCASBKK......KKKBSAASBKK",
    "..........................KKBSACCCCCASBKKK....KKKBSAAASBKK",
    "..........................KKBSACCCCCASBBKKKKKKKKBSAAAASBKK",
    "..........................KKBSACCCCCAASBBKKKKKKBSAAACCSBKK",
    "..........................KKBSACCCCCCASSBBBBKKBSAAACCCSKKK",
    "..........................KKBSACCCCCCAASSSSSBBSAAACCCSBKK.",
    "..........................KKBSCCCCCCCAAAAAASSSAAACCCSSBKK.",
    "..........................KKBSCCCCCCCCAAAAAAAAAACCCSSBKKK.",
    ".........................KKKBSWWCCCCCCCCAAAAAAACCCASSBKK..",
    "........................KKKBSWWWCCCCCCCCCAAAAACCCASSBKKK..",
    "........................KKBSWWWCBBBAAAAAAAAAAACCASSBKKK...",
    ".......................KKKSWWWCBBSSAAAAAAAAAAAASSSBKKK....",
    "......................KKKBWWWCBBSSSAAAAAAAAASSSSBBKKK.....",
    ".....................KKKBSWWCBBSSSBSSSSSSSSSSSSBBKKK......",
    "....................KKKBSWWWBBSSSBSSSSSSSBBBBBBBKKK.......",
    "...................KKKBSWWWCBSSSBSSBBBBBBBBBKKKKKK........",
    "...................KKBSWWWCBBSCBSSBKKKKKKKKKKKKKK.........",
    "..................KKKSWWWCBBSCSSSBKKKKKKKKKKK.............",
    ".................KKKSWWWCBBSCSSSSBKK......................",
    "...............KKKKSWWWCBBSSCSSSBKKK......................",
    "..............KKKKBWWWCBBSSCASSBKKK.......................",
    ".............KKKBBSWWCBBSSCASSBKKK........................",
    "........KKKKKKKBBSWWWBBSSCBSSBKKK.........................",
    ".....KKKKKKKKKBBSWWWBBSSCBSSBKKK..........................",
    "....KKKKKCCCSSSCWWWBBSSCBSSSBKK...........................",
    "...KKKCCCCCCCCCSWWCBBSSCSSSBKKK...........................",
    "..KKKCCCCCCCCCCCSSBBSSCSSSBKKK............................",
    ".KKKCCCWWWBBBCCCCSSSSCSSSBKKK.............................",
    ".KKACCWWBBKKKBBCCASSCSSSBKKK..............................",
    ".KKACWWBBKKKKKKKCASSASSSBKK...............................",
    "KKKCCCBBKKK.KKKKBCSSSSSBKKK...............................",
    "KKACCCBKKK....KKBCASSSBKKK................................",
    "KKACCBBKK.....KKKBASSSBKK.................................",
    "KKAACBBKKK.....KKBASSBKKK.................................",
    "KKBACBBBKK....KKKBSSBKKK..................................",
    "KKBACCBBKKKK.KKKBASSBKK...................................",
    "KKKAACBBKKKKKKKBBASSKKK...................................",
    ".KKBAACBBBBKKKBBASSBKK....................................",
    ".KKKBAAABBBBBBBASSBKKK....................................",
    "..KKBBAAAABBBAASBBBKK.....................................",
    "..KKKBBBBAAASSBBBBKKK.....................................",
    "...KKKKBBBBBBBBBKKKK......................................",
    "....KKKKKBBBBBKKKKK.......................................",
    "......KKKKKKKKKKK.........................................",
    "........KKKKKKK..........................................."
  ] };

  const turn2 = { x: -2, y: -1, rows: [
    "........................................KKKKKKKKK..........",
    ".....................................KKKKKKKKKKKKK.........",
    "...................................KKKKKKBBBBBBBKK.........",
    "..................................KKKKBBSSSSSSBKKK.........",
    ".................................KKKBBSSSAAASBKKK..........",
    "................................KKKBBSSAAAASBKKK...........",
    "...............................KKKBBSWWAAASBKKK............",
    "..............................KKKBSAWWWAASBKKK.........KKK.",
    ".............................KKKBSAWWWAASBKKK.........KKKKK",
    ".............................KKBBSAWWCASBKKK.........KKKBKK",
    "............................KKKBSAWWWASBKKK.........KKKBBKK",
    "............................KKBBAWWWCSBKKK.........KKKBSBKK",
    "............................KKBSWWWCASBKKK........KKKBSSBKK",
    "...........................KKKBAWWCCAASBKK.......KKKBSASBKK",
    "...........................KKBSAACCCCASBKK......KKKBSAASBKK",
    "...........................KKBSACCCCCASBKKK....KKKBSAAASBKK",
    "...........................KKBSACCCCCASBBKKKKKKKKBSAAAASBKK",
    "...........................KKBSACCCCCAASBBKKKKKKBSAAACCSBKK",
    "...........................KKBSACCCCCCASSBBBBKKBSAAACCCSKKK",
    "...........................KKBSACCCCCCAASSSSSBBSAAACCCSBKK.",
    "...........................KKBSCCCCCCCAAAAAASSSAAACCCSSBKK.",
    "...........................KKBSCCCCCCCCAAAAAAAAAACCCSSBKKK.",
    "..........................KKKBSWWCCCCCCCCAAAAAAACCCASSBKK..",
    ".........................KKKBSWWWCCCCCCCCCAAAAACCCASSBKKK..",
    "........................KKKBSWWWCBBBAAAAAAAAAAACCASSBKKK...",
    ".......................KKKBSWWWCBBSSAAAAAAAAAAAASSSBKKK....",
    "......................KKKBSWWWCBBSSSAAAAAAAAASSSSBBKKK.....",
    ".....................KKKBSWWWCBBSSSBSSSSSSSSSSSSBBKKK......",
    "....................KKKBSWWWCBBSSSBSSSSSSSBBBBBBBKKK.......",
    "...................KKKBSWWWCBBSSSBSSBBBBBBBBBKKKKKK........",
    "..................KKKBSWWWCBBSSCBSSBKKKKKKKKKKKKKK.........",
    ".................KKKBSWWWCBBSSCBSSBKKKKKKKKKKK.............",
    "...............KKKKBSWWWCBBSSCBSSBKKK......................",
    "..............KKKKBSWWWCBBSSCBSSBKKK.......................",
    ".............KKKBBSWWWCBBSSCBSSBKKK........................",
    "........KKKKKKKBBSWWWCBBSSCBSSBKKK.........................",
    ".....KKKKKKKKKBBSWWWCBBSSCBSSBKKK..........................",
    "....KKKKKCCCSSSCWWWCBBSSCSSSBKKK...........................",
    "...KKKCCCCCCCCCSWWCBBSSCSSSBKKK............................",
    "..KKKCCCCCCCCCCCSSBBSSCSSSBKKK.............................",
    ".KKKCCCWWWBBBCCCCSSSSCSSSBKKK..............................",
    ".KKACCWWBBKKKBBCCASSCSSSBKKK...............................",
    ".KKACWWBBKKKKKKKCASSASSSBKK................................",
    "KKKCCCBBKKK.KKKKBCSSSSSBKKK................................",
    "KKACCCBKKK....KKBCASSSBKKK.................................",
    "KKACCBBKK.....KKKBASSSBKK..................................",
    "KKAACBBKKK.....KKBASSBKKK..................................",
    "KKBACBBBKK....KKKBSSBKKK...................................",
    "KKBACCBBKKKK.KKKBASSBKK....................................",
    "KKKAACBBKKKKKKKBBASSKKK....................................",
    ".KKBAACBBBBKKKBBASSBKK.....................................",
    ".KKKBAAABBBBBBBASSBKKK.....................................",
    "..KKBBAAAABBBAASBBBKK......................................",
    "..KKKBBBBAAASSBBBBKKK......................................",
    "...KKKKBBBBBBBBBKKKK.......................................",
    "....KKKKKBBBBBKKKKK........................................",
    "......KKKKKKKKKKK..........................................",
    "........KKKKKKK............................................"
  ] };

  const turn3 = { x: -3, y: -1, rows: [
    ".........................................KKKKKKKKK..........",
    "......................................KKKKKKKKKKKKK.........",
    "....................................KKKKKKBBBBBBBKK.........",
    "...................................KKKKBBSSSSSSBKKK.........",
    "..................................KKKBBSSSAAASBKKK..........",
    ".................................KKKBBSSAAAASBKKK...........",
    "................................KKKBBSWWAAASBKKK............",
    "...............................KKKBSAWWWAASBKKK.........KKK.",
    "..............................KKKBSAWWWAASBKKK.........KKKKK",
    "..............................KKBBSAWWCASBKKK.........KKKBKK",
    ".............................KKKBSAWWWASBKKK.........KKKBBKK",
    ".............................KKBBAWWWCSBKKK.........KKKBSBKK",
    ".............................KKBSWWWCASBKKK........KKKBSSBKK",
    "............................KKKBAWWCCAASBKK.......KKKBSASBKK",
    "............................KKBSAACCCCASBKK......KKKBSAASBKK",
    "............................KKBSACCCCCASBKKK....KKKBSAAASBKK",
    "............................KKBSACCCCCASBBKKKKKKKKBSAAAASBKK",
    "............................KKBSACCCCCAASBBKKKKKKBSAAACCSBKK",
    "............................KKBSACCCCCCASSBBBBKKBSAAACCCSKKK",
    "............................KKBSACCCCCCAASSSSSBBSAAACCCSBKK.",
    "............................KKBSCCCCCCCAAAAAASSSAAACCCSSBKK.",
    "............................KKBSCCCCCCCCAAAAAAAAAACCCSSBKKK.",
    "...........................KKKBSWWCCCCCCCCAAAAAAACCCASSBKK..",
    "..........................KKKBSWWWCCCCCCCCCAAAAACCCASSBKKK..",
    ".........................KKKBSWWWCBBBAAAAAAAAAAACCASSBKKK...",
    ".......................KKKKSCWWWCBBSSAAAAAAAAAAAASSSBKKK....",
    "......................KKKKSWWWWCBBSSSAAAAAAAAASSSSBBKKK.....",
    ".....................KKKBSWWWWCBBSSSBSSSSSSSSSSSSBBKKK......",
    "....................KKKBSWWWCBBBSSSBSSSSSSSBBBBBBBKKK.......",
    "...................KKKBSWWWCBBSSSSBSSBBBBBBBBBKKKKKK........",
    ".................KKKKBSWWWCBBSSSCBSSBKKKKKKKKKKKKKK.........",
    "................KKKKBSWWWCBBSSSCSSSBKKKKKKKKKKK.............",
    "..............KKKKBSCWWWCBBSSSCSSBBKKK......................",
    ".............KKKKBSWWWWCBBSSCCSSBKKKK.......................",
    "........KKKKKKKBBSWWWWCBBSSCBSSBKKKK........................",
    ".....KKKKKKKKKBBSWWWCCBBSSCBSSBKKK..........................",
    "....KKKKKCCCSSSCWWWCABBSSCSSSBKKK...........................",
    "...KKKCCCCCCCCCSWWCBBSSSCSSBBKKK............................",
    "..KKKCCCCCCCCCCCSSBBSSCCSSBKKKK.............................",
    ".KKKCCCWWWBBBCCCCSSSSCBSSBKKKK..............................",
    ".KKACCWWBBKKKBBCCASSCBSSBKKK................................",
    ".KKACWWBBKKKKKKKCASSASSSBKK.................................",
    "KKKCCCBBKKK.KKKKBCSSSSSBKKK.................................",
    "KKACCCBKKK....KKBCASSSBKKK..................................",
    "KKACCBBKK.....KKKBASSSBKK...................................",
    "KKAACBBKKK.....KKBASSBKKK...................................",
    "KKBACBBBKK....KKKBSSBKKK....................................",
    "KKBACCBBKKKK.KKKBASSBKK.....................................",
    "KKKAACBBKKKKKKKBBASSKKK.....................................",
    ".KKBAACBBBBKKKBBASSBKK......................................",
    ".KKKBAAABBBBBBBASSBKKK......................................",
    "..KKBBAAAABBBAASBBBKK.......................................",
    "..KKKBBBBAAASSBBBBKKK.......................................",
    "...KKKKBBBBBBBBBKKKK........................................",
    "....KKKKKBBBBBKKKKK.........................................",
    "......KKKKKKKKKKK...........................................",
    "........KKKKKKK............................................."
  ] };

  const turn4 = { x: -4, y: -1, rows: [
    "...........................................KKKKKKKKK.........",
    "........................................KKKKKKKKKKKKK........",
    "......................................KKKKKKBBBBBBBKK........",
    "....................................KKKKKBBSSSSSSBKKK........",
    "...................................KKKKBBSSAAAASBKKK.........",
    ".................................KKKKBBSSAAAAASBKKK..........",
    "................................KKKKBSSAWWAAASBKKK...........",
    "...............................KKKBSSAAWWWAASBKKK............",
    "...............................KKBBSAAWWWAABKKKK.........KKK.",
    "..............................KKKBSAWWWWASBKKKK.........KKKKK",
    "..............................KKBBSWWWWASBKKK..........KKKBKK",
    "..............................KKBSWWWCCSBKKK..........KKKBBKK",
    ".............................KKKBAWWCCASBKKK.........KKKBSBKK",
    ".............................KKBSAACCCAASBKK.......KKKKBSSBKK",
    ".............................KKBSACCCCCASBKK......KKKKBSASBKK",
    ".............................KKBSACCCCCASBKKK....KKKBBSAASBKK",
    ".............................KKBSACCCCCASBBKKKKKKKKBSSAAASBKK",
    ".............................KKBSACCCCCAASBBKKKKKKBSSAAAASBKK",
    ".............................KKBSACCCCCCASSBBBBKKBSAAAACCSBKK",
    ".............................KKBSCCCCCCCAASSSSSBBSAAAACCCSKKK",
    ".............................KKBSCCCCCCCAAAAAASSSAAAACCCSBKK.",
    "............................KKKBSWWCCCCCCAAAAAAAAAACCCCSSBKK.",
    "...........................KKKBSWWWCCCCCCCCAAAAAAACCCCSSBKKK.",
    "..........................KKKBSWWWBAAAACCCCCAAAAACCCSSSSBKK..",
    "........................KKKKSCWWWBBSSAAAAAAAAAAAACCSSSSBKKK..",
    ".......................KKKKSWWWWBBSSSAAAAAAAAAAAASSSSSKKKK...",
    "......................KKKBSWWWWBBSSSBAAAAAAAAASSSSSSBKKKK....",
    ".....................KKKBSWWWBBBSSSBASSSSSSSSSSSSSBBKKK......",
    "....................KKKBSWWWBBSSSSBASSSSSSSBBBBBBBKKKK.......",
    "...................KKKBSWWWBBSSSCBASSBBBBBBBBBKKKKKKK........",
    ".................KKKKBSWWWBBSSSCASSSBKKKKKKKKKKKKKK..........",
    "................KKKKSCWWWBBSSSCASSSBKKKKKKKKKKK..............",
    "..............KKKKBSWWWWBBSSSCASSSBKKK.......................",
    "........KKKKKKKKKBSWWWWBBSSSCASSSBKKK........................",
    ".....KKKKKKKKKKBBSWWWCBBSSSCASSSBKKK.........................",
    "....KKKKKCCCSSBSCWWWCBBSSCCASSBKKKK..........................",
    "...KKKCCCCCCCCCSWWWBBSSSCAASSBKKKK...........................",
    "..KKKCCCCCCCCCCCSSBBSSSCASSSBKKK.............................",
    ".KKKCCCWWWBBBCCCCSSSSSCASSSBKKK..............................",
    ".KKACCWWBBBKKBBCCASSSCASSSBKKK...............................",
    ".KKACWWBBBKKKKKKCASSCASSSBKKK................................",
    "KKKCCCBBKKKKKKKKBCSSASSSBKKK.................................",
    "KKACCCBKKKK...KKBCASSSSBKKK..................................",
    "KKACCBBKK.....KKKBASSSBBKK...................................",
    "KKAACBBKKK.....KKBASSSBKKK...................................",
    "KKBACBBBKK....KKKBSSBBKKK....................................",
    "KKBACCBBKKKK.KKKBASSBKKK.....................................",
    "KKKAACBBKKKKKKKBBASSKKK......................................",
    ".KKBAACBBBBKKKBBASSBKK.......................................",
    ".KKKBAAABBBBBBBASSBKKK.......................................",
    "..KKBBAAAABBBAASBBBKK........................................",
    "..KKKBBBBAAASSBBBBKKK........................................",
    "...KKKKBBBBBBBBBKKKK.........................................",
    "....KKKKKBBBBBKKKKK..........................................",
    "......KKKKKKKKKKK............................................",
    "........KKKKKKK.............................................."
  ] };

  const turn5 = { x: -5, y: -1, rows: [
    "...........................................KKKKKKKKKK.........",
    ".......................................KKKKKKKKKKKKKKK........",
    "......................................KKKKKKBBBBBBBBKK........",
    ".....................................KKKBBBBSSSSSSBKKK........",
    "....................................KKKBBBSSAAAASBKKK.........",
    "...................................KKKBBSWWAAAASBKKK..........",
    "..................................KKKBSAWWWAAABBKKK...........",
    ".................................KKKBSAWWWCASBBKKK............",
    ".................................KKBSAWWWCASBKKKK.........KKK.",
    "................................KKKBSWWWCABBKKKK.........KKKKK",
    "................................KKBSWWWCSBBKKK..........KKKBKK",
    "...............................KKKBWWWCASBKKK..........KKKBBKK",
    "...............................KKBAWWCCASSKKK.........KKKBSBKK",
    "..............................KKKBACCCCCASBKK.......KKKKBSSBKK",
    "..............................KKBSACCCCCASBKK......KKKKBSASBKK",
    "..............................KKBSACCCCCASBKKK....KKKBBSAASBKK",
    "..............................KKBSACCCCCASSBKKKKKKKKBSAAAASBKK",
    ".............................KKKBACCCCCCCASBBKKKKKKBSAAAAASBKK",
    ".............................KKBSACCCCCCCASSBBBBKKBSAAAACCSBKK",
    ".............................KKBSACCCCCCCAASSSSSBBAAAACCCCBKKK",
    ".............................KKBSCCCCCCCCCAAAAASSAAAACCCCSBKK.",
    "............................KKKBSWWCCCCCCCCAAAAAAAAACCCASBKKK.",
    "...........................KKKBSWWWCCCCCCCCAAAAAAACCCCASBBKK..",
    "..........................KKKSWWWWCBBBACCCCCAAAAACCCCASSBKKK..",
    "........................KKKKSWWWWCBBSSAAAAAAAAAAACCAASSBKKK...",
    ".......................KKKKSWWWCCBBSSSAAAAAAAAAAAAAASSBKKK....",
    "......................KKKBSWWWCBBBSSSBSSSSAAAAAAASSSBBKKK.....",
    ".....................KKKSSWWWCBBBSSSBSSSSSSSSSSSSSBBKKKK......",
    "....................KKKSWWWWCBBSSSSBSSBBBBBBBBBBBBBKKKK.......",
    "..................KKKKSWWWWCBBSSSCSSSBKKKBBBBBBKKKKKK.........",
    "................KKKKKSWWWCCBBSSSCSSSBKKKKKKKKKKKKKKK..........",
    "..............KKKKKSSWWWCBBBSSSCSSBBKKK.KKKKKKKK..............",
    "........KKKKKKKKKBSSWWWCBBBSSCCSSBKKKK........................",
    ".....KKKKKKKKKKBBSWWWWCBBBSSCSSSBKKKK.........................",
    "....KKKKKACCCSBSSWWWWCBBBSSCSSSBKKK...........................",
    "...KKKACCCCCCCCCWWWCCBBBSSCSSSBKKK............................",
    "..KKKACCCCCCCCCCCSCBBBSSSCSSBBKKK.............................",
    ".KKKACCCWWBBBCCCCCSBBSSCCSSBKKKK..............................",
    ".KKAACCWBBBKKKBCCCSSSSCSSSBKKKK...............................",
    ".KKAACWBBBKKKKKKKCSSSCSSSBKKK.................................",
    "KKKACCBBBKKK.KKKKCCSSSSSBKKK..................................",
    "KKAACCBBKKK....KKCCSSSSSBKK...................................",
    "KKAACBBBKK.....KKBCSSSSBKKK...................................",
    "KKAAABBBKK.....KKBASSSBKKK....................................",
    "KKBAABBBKK....KKKBSSBBKKK.....................................",
    "KKBAACBBKKKK.KKKBCSSBBKK......................................",
    "KKKAAABBKKKKKKKBBASSBKKK......................................",
    ".KKBAAABBBBKKKBBASSBKKK.......................................",
    ".KKKBAAABBBBBBBASSBKKK........................................",
    "..KKBBAAAABBBAASBBBKK.........................................",
    "..KKKBBBBAAASSBBBBKKK.........................................",
    "...KKKKBBBBBBBBBKKKK..........................................",
    "....KKKKKBBBBBKKKKK...........................................",
    "......KKKKKKKKKKK.............................................",
    "........KKKKKKK..............................................."
  ] };

  const turn6 = { x: -5, y: -1, rows: [
    "...........................................KKKKKKKK............",
    ".......................................KKKKKKKKKKKKKKK.........",
    "......................................KKKKKKBBBBBBKKKKK........",
    ".....................................KKKBBBBSSSSSSBBBKK........",
    "....................................KKKBBBSSAAAASBBBKKK........",
    "...................................KKKBBSWWAAAASBBKKKK.........",
    "..................................KKKBSAWWWAAASBBKKKK..........",
    ".................................KKKBSAWWWAAASBBKKK............",
    "................................KKKBSAWWWAASBBKKKK.............",
    "................................KKBBSWWWCASBBKKKK..........KKK.",
    "...............................KKKBSWWWCASBKKKK..........KKKKKK",
    "...............................KKBSWWWCAASBKKK..........KKKKBKK",
    "..............................KKKBAWWCCAASBKK.........KKKKSBBKK",
    "..............................KKBSACCCCAASBKKK.......KKKKSSBBKK",
    "..............................KKBSACCCCAAASBKK.....KKKKSSASBBKK",
    "..............................KKBSACCCCCAASBKK....KKKKSSAASBKKK",
    ".............................KKKBSACCCCCAASBKKKKKKKKBSAAASSBKK.",
    ".............................KKBSACCCCCCAASBBKKKKKKBSAAAASSBKK.",
    ".............................KKBSACCCCCCAAASSBBKKBSSAAAACCSBKK.",
    ".............................KKBSACCCCCCAAAAASSBBSAAAACCCCBKKK.",
    "...........................KKKKBSCCCCCCCCAAAAAASSAAAACCCCSBKK..",
    "..........................KKKKBSSWWCCCCCCCAAAAAAAAAACCCSSBKKK..",
    ".........................KKKBBSWWWWCCCCCCCCAAAAAAACCCCSSBBKK...",
    "........................KKKBSSWWWWCBBBACCCCCAAAAACCCCASSBKKK...",
    ".......................KKKBSSWWWCCBBSSAAAAAAAAAAACCAASSBKKK....",
    ".....................KKKKBSWWWWCBBBSSSAAAAAAAAAAAAAASSBKKK.....",
    "....................KKKKBSWWWWCBBSSSSBSSSSAAAAAAASSSBBKKK......",
    "...................KKKBBSWWWCCBBSSSSBSSSSSSSSSSSSSBBKKKK.......",
    ".................KKKKBBWWWWCBBBSCSBBSBBBBBBBBBBBBBBKKKK........",
    "...............KKKKKBBWWWWCBBBSCSBSSBKKKBBBBBBBBBBKKK..........",
    ".............KKKKKBBWWWWCCBBSSCSBSSBKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKBBBWWWWCBBBSCCSBSBBKKK.KKKKKKKKKKKK............",
    ".....KKKKKKKKKBBBBWWWCCBBBSCSBSSBKKKK..........................",
    "....KKKKKCCCSSBBWWWWCCBBSSCSBSSBKKKK...........................",
    "...KKKCCCCCCCCCSWWWCBBBSSCSBSSBKKK.............................",
    "..KKKCCCCCCCCCCCSSCBBBSSCBSSSBKKK..............................",
    ".KKKCCCWWWBBBCCCCSSBBSCCBSSBBKKK...............................",
    ".KKACCWWBBKKKBBCCASSSCSBSSBKKKK................................",
    ".KKACWWBKKKKKKKKCASSCSSSSBKKKK.................................",
    "KKKCCCBKKKK.KKKKBCSSBSSSBKKK...................................",
    "KKACCCBKK.....KKBCASSSSBKKK....................................",
    "KKACCBBKK.....KKBBASSSBKKK.....................................",
    "KKAACBBKK.....KKBBASSBBKK......................................",
    "KKBACBBKK.....KKBBSSBBKKK......................................",
    "KKBACCBKKKK.KKKKBASSBKKK.......................................",
    "KKBAACBKKKKKKKKBBASSKKK........................................",
    "KKKBAACBBBKKKBBBASSBKK.........................................",
    ".KKKBAAABBBBBBBASSBKKK.........................................",
    "..KKBBAAAABBBAASBBBKK..........................................",
    "..KKKBBBBAAASSBBBBKKK..........................................",
    "...KKKKBBBBBBBBBKKKK...........................................",
    "....KKKKKBBBBBKKKKK............................................",
    "......KKKKKKKKKKK..............................................",
    "........KKKKKKK................................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const twist = pulse(t, 3, 13, 17, 27) - .42 * pulse(t, 24, 32, 34, 43);
    paint([turn0, turn1, turn2, turn3, turn4, turn5, turn6][Math.round(twist * 4) + 2]);
    return canvas;
  };
})();
return wrench_16bit;
},
function(){
const screwdriver_16bit = (() => {
  // ドライバー　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#890e2d",
    E: "#c3132f", R: "#ff3443", P: "#ff9780"
  };

  const shaft = { x: 16, y: 7, rows: [
    ".......................KKK......",
    "......................KKKKK.....",
    ".....................KKKDKKK....",
    "....................KKKDADKKK...",
    "...................KKKDWWAAKKK..",
    "..................KKKDWWWAAAKKK.",
    ".................KKKDWWWAAABBKKK",
    "................KKKDWWWAAASBDDKK",
    "...............KKKDWWWAAASBDDKKK",
    "..............KKKDWWWAAASBDDKKK.",
    ".............KKKDWWWAAASBDDKKK..",
    "............KKKDWWWAAASBDDKKK...",
    "...........KKKDWWWAAASBDDKKK....",
    "..........KKKDWWWAAASBDDKKK.....",
    ".........KKKDWWWAAASBDDKKK......",
    "........KKKDWWWAAASBDDKKK.......",
    ".......KKKDWWWAAASBDDKKK........",
    "......KKKDWWWAAASBBDKKK.........",
    ".....KKKDAWWAAASBBDKKK..........",
    "....KKKDAAAAAASBBDKKK...........",
    "...KKKDAAAAAABBBDKKK............",
    "..KKKDAAAAAABBBDKKK.............",
    ".KKKDAAAAAABBBDKKK..............",
    "KKKDAAAAAABBBDKKK...............",
    "KKDAAAAAABBBDKKK................",
    "KKKDAAAABBBDKKK.................",
    ".KKKKDABBBDKKK..................",
    "..KKKKDDBDKKK...................",
    "....KKKKDKKK....................",
    ".....KKKKKK.....................",
    ".......KKK......................"
  ] };

  const wide = { x: 39, y: -2, rows: [
    ".........K........",
    "........KBK.......",
    ".......KBBBK......",
    "......KBSCBBK.....",
    ".....KBSCWCBBK....",
    "....KBSCWCCCBBK...",
    "....KBCWCCCCCBBK..",
    "...KBCWCCCCCSSBBK.",
    "..KBCWCCCCCSSSSBBK",
    ".KBCWCCCCCSSSSSBK.",
    "KBCCCCCCCSSSSSBK..",
    "KBBCCCCCSSSSSBK...",
    "KBBBCCCSSSSSBK....",
    "KBBBSCSSSSSBK.....",
    ".KBBBSSSSSBK......",
    "..KKBBBSSBK.......",
    "....KKBBBK........",
    "......KKK........."
  ] };

  const thin = { x: 37, y: -1, rows: [
    ".............K.....",
    "............KBK....",
    "...........KBAWK...",
    "..........KBAWABK..",
    ".........KBAWAAABK.",
    "........KBAWAAASABK",
    "......KKBAWAAASABK.",
    ".....KBBBWAAASABK..",
    "....KBBBWAAASABK...",
    "...KBBBWAAASABK....",
    "..KBBBWAAASBBBK....",
    ".KBBBWAAASBBBK.....",
    "KBBBBBAASBBBK......",
    ".KBBBBBSBBBK.......",
    "..KBBBBBBBK........",
    "...KBBBBBK.........",
    "....KBBKK..........",
    ".....KK............"
  ] };

  const grip = { x: -2, y: 22, rows: [
    ".......................KKK.........",
    "......................KKKKK........",
    ".....................KKKMKKK.......",
    ".....................KKMMMKKK......",
    "..................KKKKKMMMMKKK.....",
    "...............KKKKKKKMMMMMMKKK....",
    "..............KKKKKMMEEMMMMMMKKK...",
    ".............KKKMMMEEEEEMMMMMMKKK..",
    "............KKKMPRRRRRREEMMMMMMKKK.",
    "...........KKKMPPPPRRRRREEMMMMMMKKK",
    "..........KKKMPPPPPPRRRRREEMMMMMMKK",
    ".........KKKMPPPPPPRRRRRRREEMMMMKKK",
    "........KKKMPPPPPPRRRRRRRRREEMMKKK.",
    ".......KKKMPPPPPPRRRRRRRRRREEMKKK..",
    "......KKKMPPPPPPRRRRRRRRRREEMKKK...",
    ".....KKKMPPPPPPRRRRRRRRRRREEMKK....",
    "....KKKMPPPPPPRRRRRRRRRRREEEMKK....",
    "...KKKMPPPPPPRRRRRRRRRRRREEMKKK....",
    "..KKKMPPPPPPRRRRRRRRRRRREEEMKK.....",
    ".KKKMPPPPPPRRRRRRRRRRRREEEMMKK.....",
    "KKKMPPPPPPRRRRRRRRRRRREEEMMKKK.....",
    "KKMPPPPPPRRRRRRRRRRRREEEMMKKK......",
    "KKMPPPPPRRRRRRRRRRRREEEMMKKK.......",
    "KKMRPPPRRRRRRRRRRRREEEMMKKK........",
    "KKMRPPPRRRRRRRRRRREEEMMKKK.........",
    "KKMRPPPRRRRRRRRRREEEMMKKK..........",
    "KKMERPPRRRRRRRRREEEMMKKK...........",
    "KKKMEMMRRRRRRRREEEMMKKK............",
    ".KKKMMMMRRRRRREEEMMKKK.............",
    "..KKKMMMMMRRREEEMMKKK..............",
    "...KKKMMMMMEEEEMMKKK...............",
    "....KKKMMMMMEEMMKKK................",
    ".....KKKKKMMMMMKKK.................",
    "......KKKKKKKKKKK..................",
    ".........KKKKKKK..................."
  ] };

  const collar = { x: 14, y: 20, rows: [
    "......K..............",
    ".....KKK.............",
    "....KKMKK............",
    "...KKMRMKK...........",
    "..KKMRPPMKK..........",
    ".KKMRPPPRMKK.........",
    "KKMRPPPRRRMKK........",
    ".KKMPPRRRRRMKK.......",
    "..KKMRRRRRRRMKK......",
    "...KKMRRRRRRRMKK.....",
    "....KKMRRRRREEMKK....",
    ".....KKMRRREEEEMKK...",
    "......KKMREEEEEEMKK..",
    ".......KKMEEEEEEEMKK.",
    "........KKMEEEEEMMMKK",
    ".........KKMEEEMMMKK.",
    "..........KKMEMMMKK..",
    "...........KKMMMKK...",
    "............KKMKK....",
    ".............KKK.....",
    "..............K......"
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
    const t = frame % 52;
    const angle = 2.45 * pulse(t, 3, 17, 21, 39);
    paint(shaft);
    paint(Math.abs(Math.cos(angle)) > .64 ? wide : thin);
    paint(grip);
    for (let j = 0; j < 6; j++) {
      const phase = angle + j * Math.PI / 3;
      if (Math.cos(phase) < .23) continue;
      const offset = Math.round(4.6 * Math.sin(phase));
      const w = Math.cos(phase) > .74 ? 3 : 2;
      stroke(6 + offset, 47 + offset, 18 + offset, 35 + offset, w, "M");
      stroke(6 + offset, 48 + offset, 17 + offset, 37 + offset, 1, offset < 0 ? "P" : "R");
    }
    paint(collar);
    return canvas;
  };
})();
return screwdriver_16bit;
}
]);
