window.pixelBatch("1541-16bit",[
function(){
const projector_16bit = (() => {
  // プロジェクター　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", X: "#1adac3",
    a: "#15295e", b: "#1552af", c: "#148cef", d: "#4dcfff",
    n: "#a6f2ff"
  };

  const caseBody = { x: -26, y: -16, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK......",
    ".....KKKSSWWWWWWWWWWWWWWWWWWWWKKKKKKKKKKWWWSSKKK.....",
    ".....KKSSWCCCCCCCCCCCCCCCCCCCKKKKKKKKKKKKWWWSSKKK....",
    "....KKKSWCCBBBBBBBBBBCCCCCCCCKKKKKKKKKKKKCWWWSSKKK...",
    "...KKKSWWCBBXXXBBSSSBBCCCCCCCKKKKKKKKKKKKCCWWSSSKK...",
    "..KKKSSWCCCBBBBBBBBBBCCCCCCCCCKKKKKKKKKKCCCCWWSSKKK..",
    "..KKSSWWCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBCCCCCCWWSSKKK.",
    ".KKKSWWCCCCCCCCCCCCCCCCCCCCCCCCBBBDKKKKKBBCCCCWWSSKKK",
    "KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWBDDKKKSSSKKKBWWWWWSSSKK",
    "KKSWWWWWWWWWWWWWWWWWWWWWWWWWBBDKKSSSDDDSSSKKBWWWWSSKK",
    "KKSSCCCCCCCCCCCCCCCCCCCCCCCBBDKKSDDDDDDDDDSKKBCCCSSKK",
    "KKSAACCCCCCCCCCCCCCCCCCCCCCBDDKSDDDDDDDDDDDSKBCCCCSKK",
    "KKAAACCCCCCCCCCCCCCCCCCCCCBDDKSDDDDDDDDDDDDDSKBCCCAKK",
    "KKAAACCSSSSSSSSSSSSSSSSCCCBDDKSDDDDDDDDDDDDDSKBCCCAKK",
    "KKAAACSSDDDDDDDDDDDDDDSSCBBDKKSDDDDDDDDDDDDDSKKBCCAKK",
    "KKAAACSDDDDDDDDDDDDDDDDSCBDDKSDDDDDDDDDDDDDDDSKBCCAKK",
    "KKAAACSAAAAAAAAAAAAAAAASCBDDKSDDDDDDDDDDDDDDDSKBCCAKK",
    "KKAAACSDDDDDDDDDDDDDDDDSCBDDKSDDDDDDDDDDDDDDDSKBCCAKK",
    "KKAAACSAAAAAAAAAAAAAAAASCBBDKKSDDDDDDDDDDDDDSKKBCCAKK",
    "KKAAACSDDDDDDDDDDDDDDDDSCCBDDKSDDDDDDDDDDDDDSKBCCCAKK",
    "KKAAACSSDDDDDDDDDDDDDDSSCCBDDKSDDDDDDDDDDDDDSKBCCCAKK",
    "KKAAACCSSSSSSSSSSSSSSSSCCCCBDDKSDDDDDDDDDDDSKBCCCAAKK",
    "KKAAACCCCCCCCCCCCCCCCCCCCCCBBDKKSDDDDDDDDDSKKBCCAAAKK",
    "KKSAAACCCCCCCCCCCCCCCCCCCCCCBBDKKSSSDDDSSSKKBCCAAASKK",
    "KKSSAAAAAAAAAAAAAAAAAAAAAAAAAABDDKKKSSSKKKBAAAAAASSKK",
    "KKKSSAAAAAAAAAAAAAAAAAAAAAAAAAABBBDKKKKKBBAAAAAASSKKK",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSSSSSSSSSSKKK.",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "...KKKKBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBKKKKK...",
    "....KKKKBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBKKKKK....",
    "......KKKKKKKKK......................KKKKKKKKK.......",
    ".......KKKKKKK........................KKKKKKK........"
  ] };

  const glass = { x: -7, y: -7, rows: [
    "......KKK......",
    "...KKKBBBKKK...",
    "..KKBBaaaBBKK..",
    ".KKWWWnnnbaBKK.",
    ".KBWWWcccbaaBK.",
    ".KbWWWcccbbaBK.",
    "KBbbcccccbbaaBK",
    "KBbbbbbbbbbaaBK",
    "KBabbbbbbbaaaBK",
    ".KBbbbbbdddaBK.",
    ".KBaaaadddddBK.",
    ".KKBaaaadddBKK.",
    "..KKBBaaaBBKK..",
    "...KKKBBBKKK...",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 52;
    const focus = pulse(t, 4, 20, 27, 42);
    paint(caseBody);
    for (let i = 0; i < 10; i++) {
      const ridge = (i + Math.round(6 * focus)) % 3 === 0;
      span(i + 4, -12, 1, ridge ? "W" : "A");
      span(i + 4, -11, 1, ridge ? "A" : "B");
    }
    paint(glass, 11, 2);
    if (focus) {
      disk(11, 2, Math.round(5 * focus), focus > .45 ? "d" : "c");
      disk(11, 2, Math.round(4 * focus), focus > .75 ? "n" : "d");
      if (focus > .75) shine(11, 2, 3);
      dot(14, 6, "W");
    }
    return canvas;
  };
})();
return projector_16bit;
},
function(){
const intercom_16bit = (() => {
  // インターホン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    Z: "#098d9d", X: "#2dd1c5", z: "#9dffeb", a: "#1b2b61",
    c: "#198be8", d: "#55cdff"
  };

  const intercom = { x: -17, y: -26, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBWAAAAAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSCCDDDDDDDDDDDDDDDDDDDDDASBBKKK",
    "KKDSACDDDKKKKKKKBBBKKKKKKKDDDASBDKK",
    "KKDSADDDKKKKKBBBSSSBBBKKKKKDDDSBDKK",
    "KKDSADDKKKKKBBSSDDDSSBBKKRRKDDSBDKK",
    "KKDSADDKKKKBBSDDcccDDSBBKRRKDDSBDKK",
    "KKDSADDKKKKBSDWWWcccDDSBKKKKDDSBDKK",
    "KKDSADDKKKKBSDWWWccccDSBKKKKDDSBDKK",
    "KKDSADDKKKBSDaWWWccccaDSBKKKDDSBDKK",
    "KKDSADDKKKBSDacccccccaDSBKKKDDSBDKK",
    "KKDSADDKKKBSDaacccccaaDSBKKKDDSBDKK",
    "KKDSADDKKKKBSDaaccddaDSBKKKKDDSBDKK",
    "KKDSADDKKKKBSDDaaaaaDDSBKKKKDDSBDKK",
    "KKDSADDKKKKBBSDDaaaDDSBBKKKKDDSBDKK",
    "KKDSADDKKKKKBBSSDDDSSBBKKKKKDDSBDKK",
    "KKDSADDKKKKKKBBBSSSBBBKKKKKKDDSBDKK",
    "KKDSADDDKKKKKKKKBBBKKKKKKKKDDDSBDKK",
    "KKDSACDDDKKKKKKKKKKKKKKKKKDDDASBDKK",
    "KKDSACCDDDDDDDDDDDDDDDDDDDDDAASBDKK",
    "KKDSACCAAAAAAAAAAAAAAAAAAAAAAASBDKK",
    "KKDSACCAAAAAAAAAAAAAAAAAAAAAAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSACCAAAAAAAAAAAAAAAAAAAAAAASBDKK",
    "KKDSACCADDDDDDDDDDDDDDDDDDDAAASBDKK",
    "KKDSACCDDDDDDDDDDDDDDDDDDDDDAASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACDDDDDDDDDDDDDDDDDDDDDDDASBDKK",
    "KKDSACCDDDDDDDDDDDDDDDDDDDDDAASBDKK",
    "KKDSSAAADDDDDDDDDDDDDDDDDDDAASSBDKK",
    "KKDBSSAAAAAAAAAAAAAAAAAAAAAASSBBDKK",
    "KKKDBSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const button = { x: -8, y: 10, rows: [
    "..SSSSSSSSSSSSS..",
    ".SWWWWWWWWWWWWWS.",
    "BCWWWWWWWWWWCCCSB",
    "BCWWWWWWWWWWCCCSB",
    "BCCCCCCCCCCCCCCSB",
    "BSCCCCCCCCCCCCSSB",
    ".BSSSSSSSSSSSSSB.",
    "..BBBBBBBBBBBBB.."
  ] };

  const speaker = { x: -8, y: -1, rows: [
    ".DDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCC.",
    ".DDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCC.",
    ".DDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCC."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 48;
    const tone = pulse(t, 8, 13, 24, 37);
    paint(intercom);
    paint(speaker);
    for (let y = 9; y <= 18; y++) {
      span(-9, y, 19, tone > .7 ? "X" : tone > .3 ? "Z" : "B");
    }
    const down = Math.round(2 * pulse(t, 4, 11, 14, 19));
    paint(button, 0, down);
    if (tone > .65) {
      span(-6, 9, 13, "z");
      dot(9, -19, "W");
    }
    return canvas;
  };
})();
return intercom_16bit;
},
function(){
const smokealarm_16bit = (() => {
  // 火災報知器　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d"
  };

  const alarm = { x: -26, y: -20, rows: [
    "...................KKKKKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".........KKKKKKKKKKKCCCCCCCCCCCSKKKKKKKKKKK..........",
    ".......KKKKKKKCCCCCWWWWWWWWWCCCCCCCCCSKKKKKKK........",
    ".....KKKKKCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCSKKKKK......",
    "....KKKKCWWWWWWWWWWWWWWWWWWWWAAWWWWWWWCCCCCSKKKKK....",
    "...KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWWCCCCCSKKKK...",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWCCCCSSKKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAACCCCSSKKK.",
    "KKKWWWWWWWWWWWWWWWWWWWAAAAAAAAAWWWWWWWWWWWAAACCCSSKK.",
    "KKCWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAWWWWWWWAAACCSKKK",
    "KKCWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWAAACSSKK",
    "KKCCWWWWWWAAAAAAAAAAAAAABAAABAAAAAAAAAAAAAAWWAAAASSKK",
    "KKSWWWAAAAAAAAAAAAAABAABDBABDBAABAAAAAAAAAAAAWAAAASKK",
    "KKSWWWAAAAAAAAAABAABDBABDBABDBABDBAABAAAAAAAAAAAAASKK",
    "KKAWWWAAAAAABAABDBABDBABDBABDBABDBABDBAABAAAAAAAAAAKK",
    "KKAAWAAAAAABDBABDBABDBAABAAABAABDBABDBABDBAAAAAAAAAKK",
    "KKAAWAAABAABDBABDBAABACCCCCCCCCABAABDBABDBAABAAAAAAKK",
    "KKBAAAABDBABDBAABCCCWWWWWWWWWCCCCCCCBAABDBABDBAAAABKK",
    "KKBAAAABDBAABCCWWWWWWWWWWWWWWWWWWWCCCCCCBAABDBAAAABKK",
    "KKKBABABDBCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCBDBAAABKKK",
    ".KKBBBBABCWWWWWWWWWWWWWWAAAAAWWWWWWWWWWCCCCCBAABBBKK.",
    ".KKKBBBCCWWWWWWWWWWWAAAABBBBBAAAAWWWWWWWCCCCCCBBBKKK.",
    "..KKKBCCWWWWWWWWWWAABBBBBBBBBBBBBAAWWWWWWCCCCCCBKKK..",
    "...KKBCWWWWWWWWWWABBBBBBBBBBBBBBBBBAWWWWWWCCCCCBKK...",
    "...KKCWWWWWWWWWWABBBBBBBBBBBBBBBBBBBAWWWWWWCCCCCKK...",
    "...KKCWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBAWWWWWCCCCCKK...",
    "...KKCWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBAWWWWWCCCCCKK...",
    "...KKSCWWWWWWWWABBBBBBBBBBBBBBBBBBBBBAWWWWCCCCCSKK...",
    "...KKSCCWWWWWWWWABBBBBBBBBBBBBBBBBBBAWWWWCCCCCCSKK...",
    "...KKKSCCWWWWWWWWABBBBBBBBBBBBBBBBBAWDDDDDCCCCSKKK...",
    "....KKSSSCWWWWWWWWAABBBBBBBBBBBBBAAWDEPPPEDCSSSKK....",
    "....KKKSSSCCWWWWWWWWAAAABBBBBAAAAWWWDEEEEEDSSSKKK....",
    ".....KKKSSSSSCCWWWWWWWWWAAAAAWWWWWCCDEEEEEDSSKKK.....",
    "......KKKSSSSSSSCCCCWWWWWWWWWCCCCCCCCDDDDDSSKKK......",
    ".......KKKKSSSSSSSSSSSCCCCCCCCCSSSSSSSSSSSKKKK.......",
    "........KKKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSKKKKK........",
    "..........KKKKKKSSSSSSSSSSSSSSSSSSSSSKKKKKK..........",
    "............KKKKKKKKKKSSSSSSSSSKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKKK....................."
  ] };

  const center = { x: -9, y: 2, rows: [
    ".......CCCCC.......",
    "....CCCCCCCCCCC....",
    "..CCCCWWWWWCCCCCC..",
    ".CCWWWWWWWWWWWCCCC.",
    "CCWWWWWWWWWWWWWCCCC",
    "CWWWWWWWWWWWWWWWCCC",
    "CCWWWWWWWWWWWWWCCCC",
    "SCCWWWWWWWWWWWCCCCS",
    ".SCCCCWWWWWCCCCCCS.",
    "..SSCCCCCCCCCCCSS..",
    "....SSSCCCCCSSS....",
    ".......SSSSS......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 46;
    paint(alarm);
    const press = pulse(t, 2, 9, 16, 23);
    paint(center, 0, -Math.round(2 * press));
    const flash = pulse(t, 7, 10, 13, 16) + pulse(t, 19, 22, 25, 28);
    if (flash > 0) {
      for (let y = 11; y <= 13; y++) span(11, y, 5, "R");
      if (flash > .5) shine(13, 12, 1);
    }
    return canvas;
  };
})();
return smokealarm_16bit;
},
function(){
const securitycamera_16bit = (() => {
  // 防犯カメラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    R: "#f33743", Y: "#fff18b", a: "#15295e", b: "#1552af",
    d: "#4dcfff"
  };

  const bracket = { x: -25, y: -3, rows: [
    "...KKKKKK..........................",
    "..KKKKKKKK.........................",
    ".KKKBBBBKKK.............KKKKKKKKKK.",
    "KKKBWWWCBKKK.........KKKKKKKKKKKKKK",
    "KKDAAAAABDKK........KKKKKBBBDDDDDKK",
    "KKDAAAAABDKK........KKAAAAAAABSSDKK",
    "KKDAABAABDKK.......KKKACCCCCABBSDKK",
    "KKDAABAABDKK.......KKAACCCKCAABSDKK",
    "KKDAAAAABDKK.......KKAACCSSKAABDDKK",
    "KKDAAAAABDKK.......KKAAAKSSKKABDDKK",
    "KKDAAAAABDKK.......KKDAAAKKKABBDDKK",
    "KKDAAAAABDKK......KKKDAAAAKAABDDDKK",
    "KKDAAAAABDKKKKKKKKKKDSDDDBBBDDDDKKK",
    "KKDAAAAABDKKKKKKKKKKDAADDDDDDDDKKK.",
    "KKDAAAASSCCCCCCCCCCCAAASSDDDDDKKK..",
    "KKDAAAASSCCCCCCCCCCCAASSSDDDDKKK...",
    "KKDAAAADSSSSSSSSSSSSSSSSDDDKKKK....",
    "KKDAAAADSSSSSSSSSSSSSSSDDDKKKK.....",
    "KKDAAAADDDDDDDDDDDDDDDDDDKKK.......",
    "KKDAAAADDDDDDDDDDDDDDDDDKKK........",
    "KKDAABAABDKKKKKKKKKKKKKKKK.........",
    "KKDAABAABDKKKKKKKKKKKKKKK..........",
    "KKDAAAAABDKK.......................",
    "KKDBAAABBDKK.......................",
    "KKKDBBBBDKKK.......................",
    ".KKKDDDDKKK........................",
    "..KKKKKKKK.........................",
    "...KKKKKK.........................."
  ] };

  const housing = { x: -21, y: -23, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "....KKKKSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKKK.",
    "...KKKSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBWWWWWWWSKKK",
    "...KKSSWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBDDDBBWWWWWSKK",
    "..KKKSWWWWWWWWWWWWWWWWWWWWWWWWWWBBDDDKKKDDDWWWWSKK",
    "..KKSWWWWWWWWWWWWWWWWWWWWWWWWWWBBDDKKKKKKKDDWWWSKK",
    ".KKKSWWWWWWWWWWWWWWWWWWWWWWWWWBBDKKKKSSSKKKKDWWSKK",
    ".KKSWWWWWWWWWWWWWWWWWWWWWWWWWBBDKKKSSaaaSSKKKDSSKK",
    "KKKWWCCCCCCCCCCCCCCCCCCCCCCCCBBDKKSSabbbaSSKKDSSKK",
    "KKSSSCCCCCCCCCCCCCCCCCCCCCCCBBDKKKSWWWKKbaSKKKDKKK",
    "KKKSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKSaWWWKKKbaSKKDKK.",
    ".KKKKSSSSSSSSSSSSSSSSSSSSSSSBBDKKSaWWWKKKbaSKKDKKK",
    "..KKKCWWCCCCCCCCCCCCCCCCCCCBBDKKSabKKKKKKKbaSKKDKK",
    "...KKCWWCCCCCCCCCCCCCCCCCCCBBDKKSabKKKKKKKbaSKKDKK",
    "...KKCWWCCCCCCCCCCCCCCCCCCCBBDKKSabKKKKKKKbaSKKDKK",
    "...KKCWWCCCCCCCCCCCCCCCRRRCBBDKKSaabKKKKKbaaSKKDKK",
    "...KKCWWCCCCCCCCCCCCCCCRRRCBBDKKSaabKKKddbaaSKKDKK",
    "...KKSWWAAAAAAAAAAAAAAAAAAAABBDKKSaabKKddaaSKKDKKK",
    "...KKSAAAAAAAAAAAAAAAAAAAAAABBDKKSaaabbbaaaSKKDKK.",
    "...KKSAAAAAAAAAAAAAAAAAAAAAABBDKKKSaaaaaaaSKKKDKK.",
    "...KKSSSSCCCCCCCCCCCCCCCCCCCCBBDKKSSaaaaaSSKKDKKK.",
    "...KKBSSSSCCCCCCCCCCCCCCCCCCCBBDKKKSSaaaSSKKKDKK..",
    "...KKBBSSSSSSSSSSSSSSSSSSSSSSSBBDKKKKSSSKKKKDKKK..",
    "...KKKBBSSSSSSSSSSSSSSSSSSSSSSSBBDDKKKKKKKDDKKK...",
    "....KKKBBSSSSSSSSSSSSSSSSSSSSSSSBBDDDKKKDDDKKK....",
    ".....KKKBBSSSSSSSSSSSSSSSSSSSSSSSBBBBDDDBBKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 37, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = .23 + .15 * Math.sin(t * Math.PI / 32);
    paint(bracket);
    tilt(housing, 0, 3, a);
    const x = Math.round(3 * Math.cos(a) + 8 * Math.sin(a));
    const y = Math.round(3 + 3 * Math.sin(a) - 8 * Math.cos(a));
    disk(x, y, 1, t < 13 || t > 39 ? "M" : "R");
    if (t >= 13 && t <= 39) dot(x, y, "Y");
    return canvas;
  };
})();
return securitycamera_16bit;
},
function(){
const earbud_16bit = (() => {
  // ワイヤレスイヤホン　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Y: "#fff18b",
    X: "#1adac3", b: "#1552af", c: "#148cef"
  };

  const bud = { x: -24, y: -27, rows: [
    "...............KKKKKKKK.............................",
    "...........KKKKKKKKKKKKKKKK.........................",
    ".........KKKKKKKCCCCCSKKKKKKK.......................",
    ".......KKKKKCCWWWWWCCCCCCSKKKKK.....................",
    "......KKKKWWWWWWWWWWWWWCCCCSKKKK....KKKKKK..........",
    ".....KKKCWWWWWWWWWWWWWWWCCCCCSKKK.KKKKKKKKKK........",
    "....KKKWWWWWWWWWWWWWWWWWWWCCCCSKKKKKKWWWCKKKK.......",
    "...KKKWWWWWWWWWWWWWWWWWWWWWCCCCSKKKWWWWWWWCKKK......",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWCCCCBBWWWWWWWWWCKKK.....",
    "..KKCWWWWWWWWWWWWWWWWWWWWWWWCCCBBWWWWWWWWWCCCKKK....",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWCBBSWWWWWWWWCCCCCKKK...",
    ".KKCWWWWWWWWWWWWWWWWWWWWWWWWWBBSWWWWWWWWCCCCCCCKKK..",
    ".KKWWWWWWDDDDCCWWWWWWWWWWWWWBBBSWWWWWWWACCCCBCCAKKK.",
    "KKKWWWWWBBBBKKCCCCWWWWWWWWWWBBSSWWWWWWACCCCBBDCCAKK.",
    "KKCWWWWDKKKKKKKCCCCAWWWWWWWWBBSWWWWWWWACCCBBSDDCAKK.",
    "KKCWWWDDKKKKKKKDCCCCAAWWWWWWBBSWWWWWWWACCCBBSDDCAKK.",
    "KKCWWWCDDKKKKKDCCCCCCAAWWWWBBSSWWWWWWWCCCBBDSDDDCKKK",
    "KKCCWWCCDDDDDDCCCCCCCAAAWWWBBSSWWWWWWACCCBBDSDDDCAKK",
    "KKCCWWCCCDDDDCCCCCCCCAAAWWWBBSSWWWWWWACCCBBDDDDDCAKK",
    "KKSCCCCCCCCCCCCCCCCCCCAAWWWBBSSCWWWWWACCCBBDDDDDCAKK",
    "KKSCCCCCCCCCCCCCCCCCCCAAAWWBBSSCWWWWWACCCBBDDDDDCAKK",
    "KKKCCCCCCCCCCCCCCCCCCCAAAWWCBBSSWWWWWAACCCBBDDDCAAKK",
    ".KKSCCCCCCCCCCCCCCCCCAAAAWCCBBSSCWWWWWACCCBBDDDCAKKK",
    ".KKSCCCCCCCCCCCCCCCCCAAACCCCBBSSCWWWWWACCCCBBDCCAKK.",
    ".KKSSCCCCCCCCCCCCCCCCAAACCCCBBBSCCWWWWAACCCCBCCAAKK.",
    ".KKKSSCCCCCCCCDCCCCCAAAACCCCCBBSSCCWWWAACCCCCCCAAKK.",
    "..KKKSSCCCCCCDXDCCCAAAACCCCCCCBBSCCCCWWAACCCCCAAKKK.",
    "...KKSSSCCCCDXXXDCAAAACCCCCCCSSBBBCCCCCCAACCCAAKKK..",
    "...KKKSSSSCACDXDAAAACCCCCCCSSSSSBBBCCCCCCAAAAAKKK...",
    "....KKKSSSSSCADAAACCCCCCCSSSSSSSKKKKCCCCCCAAAKKK....",
    ".....KKBSSSSSSSSCCCCCSSSSSSSSSSKKKKKKKCCCKKKKKK.....",
    ".....KKBWSSSSSSSSSSSSSSSSSSSSSKKK..KKKKKKKKKKK......",
    ".....KKBWWWSSSSSSSSSSSSSSSSSKKKK.....KKKKK..........",
    ".....KKBWWWWWSSSSSSSSSSSSSKKKKK.....................",
    ".....KKBBWWWWWWWWSSSSSCBBKKKK.......................",
    ".....KKBBWWWWWWWWCCAACCBBKK.........................",
    ".....KKBBWWWWWWWWCCAACCBBKK.........................",
    ".....KKBBWWWWWWWWCCAACCBBKK.........................",
    ".....KKBBWWWWWWWWCCAACCBBKK.........................",
    ".....KKKBWWWWWWWWCCAACCBBKK.........................",
    "......KKBWWWWWWWWCCAACCBBKK.........................",
    "......KKBWWWWWWWWCCAACCBBKK.........................",
    "......KKBWWWWWWWWCCAACCBBKK.........................",
    "......KKBCWWWWWWWCCAACCBBKK.........................",
    "......KKBCWWWWWWWCCAACCBBKK.........................",
    "......KKBCWWWWWWWCCAACCBBKK.........................",
    "......KKBCWSSSSSSSSSSCCBBKK.........................",
    "......KKBCSSYYYYSSSSSSCBBKK.........................",
    "......KKBBSSYYYYSSSSSSBBKKK.........................",
    "......KKKBBSSSSSSSSSSBBBKK..........................",
    ".......KKBBBBBBBBBBBBBBKKK..........................",
    ".......KKKBBBBBBBBBBBBKKK...........................",
    "........KKBBCCCCCCCCBBKK............................",
    "........KKKBBBBBBBBBBKKK............................",
    ".........KKKKKKKKKKKKKK.............................",
    "..........KKKKKKKKKKKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const t = frame % 50;
    const a = .105 * Math.sin(t * Math.PI / 25);
    tilt(bud, 0, 0, a);
    const level = pulse(t, 5, 13, 16, 25) + pulse(t, 25, 29, 32, 37);
    const y = Math.round(-10 * Math.sin(a));
    disk(-10, y, 1, level < .3 ? "b" : "c");
    if (level > .5) dot(-10, y, "W");
    return canvas;
  };
})();
return earbud_16bit;
},
function(){
const quadcopter_16bit = (() => {
  // ドローン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", R: "#f33743",
    L: "#b1ed58", X: "#1adac3", a: "#15295e", c: "#148cef"
  };

  const backArms = { x: -19, y: -18, rows: [
    "..KKKKK.........................KKKKK..",
    ".KDBBBDK.......................KDBBBDK.",
    "KDCCCAADK.....................KDCCCAADK",
    "KDSSSSBDK.....................KDSSSSBDK",
    "KDSSSSBDK.....................KDSSSSBDK",
    "KDBSSBBDK.....................KDBSSBBDK",
    "KDDBBBDDK.....................KDDBBBDDK",
    ".KDDDDDBK....................KBBDDDDDK.",
    ".KBCCCCBBKK.................KBBCCCCBK..",
    ".KBBCCCCCBBKK.............KKBCCCCCBBK..",
    "..KBBBCCCCBBBK...........KBBCCCCBBBK...",
    "...KKBBBCCCCBBKK.......KKBCCCCBBBKK....",
    ".....KBBBCCCCCBBK.....KBCCCCCBBBK......",
    "......KKBBBCCCCBBKK..KBCCCCBBBBK.......",
    "........KKBBBCCCCBBKKCCCCBBBBKK........",
    "..........KBBBCCCCCCCCCCBBBBK..........",
    "...........KKBBBCCCCCCBBBBKK...........",
    ".............KBBBBCCBBBBBK.............",
    "..............KKBBBBBBBBK..............",
    "................KKBBBBKK...............",
    "..................KKKK................."
  ] };

  const flight = { x: -23, y: -8, rows: [
    "............KKKKKKKKKKKKKKKKKKK................",
    "...........KKKKKKKKKKKKKKKKKKKKKK..............",
    "..........KKKBAAWWWWWWWWWWWWABKKKKK............",
    ".........KKKBAAWWWWWWWWWWWWWWWABKKKKK..........",
    "........KKKBAWWWWWWWWWWWWWWWWWWWABKKKK.........",
    "........KKBAWWWWWWWWWWWWWWWWWWWWWWABKK.........",
    "........KKBBAAWWWWWWWWWWWWWWDDDDDDABKK.........",
    "..KKKKKKKKKBBAAAWWWWWWWWWWWDDDDDDDDBKKKKKKKKK..",
    ".KKKKKKKKKKBBWWWSSSWWWWWWWWSSSXXXXDDBKKKKKKKKK.",
    "KKKDBBBDKKWWWWWWSSSAAAAAWWWWWWWSSSDDBKKDBBBDKKK",
    "KKDCCCAADWWWWWSSSSSAAAAASSWWWWWWWWWSSSDCCCAADKK",
    "KKDSSSSBDWWSSSSSSSSAAAAASSSSSSWWWWWWWWDSSSSBDKK",
    "KKDSSSSBDSSSSSSSSSSAAAAASSSSSSSSSSWWWWDSSSSBDKK",
    "KKDSSSSBDSSSSSSSSBBAAAAAAASSSSSSSSSSSSDSSSSBDKK",
    "KKDSSSSBDSSSSSBBBBBBBBBBBBSSSBSSSSSSSSDSSSSBDKK",
    "KKDRRRRRDSSSKKBBKKBBBBBBBBSSSBBBBKSSSSDLLLLLDKK",
    "KKDRRRRRDKKKKKBBKKKKKKKKKKSSSKKKKKKKKKDLLLLLDKK",
    "KKKDDDDDKKKKKKBBKKKKKKKBBBBBKKKBKKKKKKKDDDDDKKK",
    ".KKKKKKKKK.KKBBBKK.KKKBAAAAKcccKBKKK.KKKKKKKKK.",
    "..KKKKKKK..KKBBKKK.KKDSSSSKWWWccKDKK..KKKKKKK..",
    "...........KKBBKK..KKDSSSKaWWWccaKKK...........",
    "..........KKKBBKK..KKDSSSKaWWWccaKKK...........",
    "..........KKBBBKKKKKKDSSSKaacccaaKKK...........",
    ".........KKKBBKKKKKKKDBSSSKaaaaaKDKK...........",
    ".........KKSSSSSSSKKKKDBBBBKaaaKDKKK...........",
    ".........KKSSSSSSSKKKKKDDDDDKKKDKKK............",
    ".........KKKKKKKKKKK.KKKKKKKKKKKKK.............",
    "..........KKKKKKKKK...KKKKKKKKKKK.............."
  ] };

  const motor = { x: -3, y: -3, rows: [
    "..KKK..",
    ".KSSSK.",
    "KWWWAK.",
    "KBAAABK",
    ".KAAAK.",
    "..KBK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 48;
    const a = Math.sin(t * Math.PI / 24);
    const lift = -Math.round(a * 2);
    function propeller(x, y, phase) {
      const turn = (t + phase) * Math.PI / 4;
      const u = Math.round(8 * Math.cos(turn));
      const v = Math.round(3 * Math.sin(turn));
      stroke(x - u, y - v, x + u, y + v, 4, "K");
      stroke(x - u, y - v, x + u, y + v, 2, "A");
      paint(motor, x, y);
    }
    paint(backArms, 0, lift);
    for (const side of [-1, 1]) propeller(side * 15, -18 + lift, side);
    tilt(flight, 0, 0, .066 * a, 0, lift);
    for (const side of [-1, 1]) propeller(18 * side, lift - 1 + Math.round(a) * side, side < 0 ? 0 : 1);
    return canvas;
  };
})();
return quadcopter_16bit;
},
function(){
const satellite_16bit = (() => {
  // 人工衛星　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", H: "#773520",
    J: "#af5126", O: "#e67926", G: "#ffbf24", Y: "#fff18b",
    F: "#fff4d0", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const panels = { x: -26, y: -10, rows: [
    "..KKKKKKKKKKKKKK.....................KKKKKKKKKKKKKK..",
    ".KDBBBBBBBBBBBBDK...................KDBBBBBBBBBBBBDK.",
    "KDaaaaaaaaaaaaaaDK.................KDaaaaaaaaaaaaaaDK",
    "KDadddadddadddaaDK.................KDadddadddadddaaDK",
    "KDacbbacbbacbbaaDK.................KDacbbacbbacbbaaDK",
    "KDabbbabbbabbbaaDK.................KDabbbabbbabbbaaDK",
    "KDaaaaaaaaaaaaaaDK.................KDaaaaaaaaaaaaaaDK",
    "KDadddacccacccaaDKKKKKKKKKKKKKKKKKKKDadddacccacccaaDK",
    "KDacbbacbbacbbaaBBBBBBBBBBBBBBBBBBBBBacbbacbbacbbaaDK",
    "KDabbbabbbabbbaaCCCCCCCCCCCCCCCCCCCCCabbbabbbabbbaaDK",
    "KDaaaaaaaaaaaaaaCCCCCCCCCCCCCCCCCCCCCaaaaaaaaaaaaaaDK",
    "KDadddacccacccaaBBBBBBBBBBBBBBBBBBBBBadddacccacccaaDK",
    "KDacbbacbbacbbaaBBBBBBBBBBBBBBBBBBBBBacbbacbbacbbaaDK",
    "KDabbbabbbabbbaaBBBBBBBBBBBBBBBBBBBBBabbbabbbabbbaaDK",
    "KDaaaaaaaaaaaaaaDKKKKKKKKKKKKKKKKKKKDaaaaaaaaaaaaaaDK",
    "KDadddacccacccaaDK.................KDadddacccacccaaDK",
    "KDacbbacbbacbbaaDK.................KDacbbacbbacbbaaDK",
    "KDabbbabbbabbbaaDK.................KDabbbabbbabbbaaDK",
    "KDaaaaaaaaaaaaaaDK.................KDaaaaaaaaaaaaaaDK",
    "KDDBBBBBBBBBBBBDDK.................KDDBBBBBBBBBBBBDDK",
    ".KDDDDDDDDDDDDDDK...................KDDDDDDDDDDDDDDK.",
    "..KKKKKKKKKKKKKK.....................KKKKKKKKKKKKKK.."
  ] };

  const craft = { x: -9, y: -28, rows: [
    "......................KKKKK...",
    "..........KKKKK......KKKKKKK..",
    "........KKKKKKKKKK..KKKHGHKKK.",
    "......KKKKKSSSKKKKKKKKHYYGHKKK",
    ".....KKKKSSAAASSSKKKKHGYYGGHKK",
    "....KKKSSAAAAAAAASKKDHHGGGHHKK",
    "...KKKSAAAAAAAAAAAADDHHHGHHHKK",
    "..KKKCCSAAAAAAAAAAADWWHHHHHKKK",
    ".KKKCWCCSAAAAAAAAADDWWKHHHKKK.",
    ".KKBBWWWCSAAAAAAADDWWWASKKKK..",
    ".KKBBCWWWWSAAAAADDWWWAAASKKK..",
    ".KKKBBWWWWWSSAADDWWWAAAAASKK..",
    "..KKBBCWWWWCSSADWWWAAAAAASKKK.",
    "..KKBBBWWWWCCSSDWWAAAAAAAASKK.",
    "..KKKBBCWWWCCCCSAAAAAAAAAASKK.",
    "...KKBBBCCWCCCCCSSAAAAAAAAAKKK",
    "..KKKOBBBCCCCCCCCSSSAAAAAAASKK",
    ".KKKOFFBBBBCCCCCCCCSSSSSSSSSKK",
    "KKKOFGJJGBBBBBCCCCCCCSSSSSSKKK",
    "KKHGFGJJGGBBBBBBBBBCCCBSSKKKK.",
    "KKHGFGJJGGGGOBBBBBBBBBBKKKKK..",
    "KKHGFGJJGGGGOOOOHKKKKKKKKK....",
    "KKHGFGJJGGGGOOOOHKKKKKKK......",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHHHHHHHHHHHHHHHKK...........",
    "KKHHHHHHHHHHHHHHHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHGFGJJGGGGOOOOHKK...........",
    "KKHHHHHHHHHHHHHHHKK...........",
    "KKHHHHHHHHHHHHHHHKK...........",
    "KKHGGGJJGGGGOOOOHKK...........",
    "KKHGGGJJGGGGOOOOHKK...........",
    "KKHOGDBBBBBBBDOOHKK...........",
    "KKKHDCCCCAAAAADHKKK...........",
    ".KKKDSSSSSSSSBDKKK............",
    "..KKDBSSSSSSBBDKK.............",
    "..KKDDBBBSSBBDDKK.............",
    "..KKKDDDSSSDDDKKK.............",
    "...KKKKKSSKKKKKK..............",
    "....KKKSSSKKKKK...............",
    "...KKKKSSKKK..................",
    "..KKKGSSSKK...................",
    ".KKKGGGSKKK...................",
    ".KKGGGGGKK....................",
    ".KKKGGGKKK....................",
    "..KKKGKKK.....................",
    "...KKKKK......................",
    "....KKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 37, 1, 1);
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
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const a = .126 * Math.sin(t * Math.PI / 28);
    tilt(panels, 0, 0, a);
    const pos = Math.floor((t % 28) * .84);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = side * (11 + pos - i);
        if (Math.abs(x) < 11 || Math.abs(x) > 23) continue;
        const y = -7 + 4 * i;
        const v = Math.round(y + a * x);
        span(x - 1, v, 2, "n");
      }
    }
    tilt(craft, 0, 0, a);
    return canvas;
  };
})();
return satellite_16bit;
},
function(){
const audiocassette_16bit = (() => {
  // カセットテープ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", j: "#512131",
    O: "#ea5723", G: "#ffab27", F: "#ffedce"
  };

  const cassette = { x: -27, y: -19, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKDAAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKBBKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKBDKKK",
    "KKKBBKAKWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFKAKBDKKK",
    "KKKBBKKKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCKKKBDKKK",
    "KKKBBDCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCBDBDKKK",
    "KKKBBDCCFFFFSSSSSSSSSSSSSSSSSSSSSSSSSSSFFFFFFCCCBDBDKKK",
    "KKKBBDCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCBDBDKKK",
    "KKKBBDCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCBDBDKKK",
    "KKKBBDCCFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCBDBDKKK",
    "KKKBBDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBDBDKKK",
    "KKKBBDCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCCCCCBDBDKKK",
    "KKKBBDGGGGGGGDKKKKKKKKKKKKKKKKKKKKKKKKKKKDGGGGGGBDBDKKK",
    "KKKBBDGGGGGGDKKKKKKKKSSSSSSSSSSSSSKKKKKKKKDGGGGGBDBDKKK",
    "KKKBBDOOOOODKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKDOOOOBDBDKKK",
    "KKKBBDOOOODKKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKKDOOOBDBDKKK",
    "KKKBBDOOOODKKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKKDOOOBDBDKKK",
    "KKKBBDOOOODKKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKKDOOOBDBDKKK",
    "KKKBBDOOOODKKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKKDOOOBDBDKKK",
    "KKKBBDOOOOODKKKKKKKKKSSSSSSSSSSSSSKKKKKKKKKDOOOOBDBDKKK",
    "KKKBBDOOOOOODKKKKKKKKSSSSSSSSSSSSSKKKKKKKKDOOOOOBDBDKKK",
    "KKKBBDOOOOOOODKKKKKKKKKKKKKKKKKKKKKKKKKKKDOOOOOOBDBDKKK",
    "KKKBBDOOOOOOOODDDDDDDDDDDDDDDDDDDDDDDDDDDOOOOOOOBDBDKKK",
    "KKKBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBDKKK",
    "KKKBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKKK",
    "KKKBBBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBBDKKK",
    "KKKBBBBBBBBKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKBBBBBBBDKKK",
    "KKKBBBBBBBKKBBBKBBBBKBBBBBBBBBBBBBKBBBBKBBBKKBBBBBBDKKK",
    "KKKBBKKKBBKBBBKKKBBKKKBBBBBBBBBBBKKKBBKKKBBBKBBKKKBDKKK",
    "KKKBBKAKBBKBBKKKKKBBKBBBBBBBBBBBBBKBBKKKKKBBKKBKAKBDKKK",
    "KKKDBKKKBKKBBBKKKBBBBBBBBBBBBBBBBBBBBBKKKBBBKKBKKKDDKKK",
    "KKKKDBBBBKBDDDDKDDDDDDDDDDDDDDDDDDDDDDDKDDDDBKBBBDDKKKK",
    ".KKKKDDDKKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const wind = pulse(t, 2, 34, 40, 62);
    paint(cassette);
    for (const side of [-1, 1]) {
      const angle = Math.PI * (1.5 * wind + .035 * side);
      const cols = 3 + Math.round((wind - .5) * 6 * side);
      for (let i = -3; i < 5; i++) {
        const width = cols - Math.floor(Math.abs(i) / 3);
        if (width > 0) span(side < 0 ? -6 : 7 - width, i, width, "j");
      }
      const x = side * 11;
      disk(x, 0, 6, "D");
      disk(x, 0, 5, "C");
      disk(x, 0, 3, "K");
      for (let i = 0; i < 6; i++) {
        const a = angle + Math.PI * i / 3;
        disk(x + Math.round(3.4 * Math.cos(a)), Math.round(3.4 * Math.sin(a)), 1, "W");
      }
    }
    return canvas;
  };
})();
return audiocassette_16bit;
},
function(){
const microchip_16bit = (() => {
  // 集積回路　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", H: "#773520",
    J: "#af5126", O: "#e67926", T: "#f6a454", G: "#ffbf24",
    Y: "#fff18b", I: "#ffe1a0", F: "#fff4d0", X: "#1adac3"
  };

  const chip = { x: -26, y: -26, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKBCBBKBCBBKBCBBKBCBBKBCBBKBCBBKBCBBKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKAWWBKAWWBKAWWBKAWWBKAWWBKAWWBKAWWBKK.......",
    "........KKAWWBKAWWBKAWWBKAWWBKAWWBKAWWBKAWWBKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "..KKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKKKKKK..",
    ".KKKKKKKKDAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSDKKKKKKKK.",
    "KKKBSSSSDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDSSSSBKKK",
    "KKBWWWCKBBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDKCCCCBKK",
    "KKBBSSSKBBDDDDKDDDDDDDDDDDDDDDDDDDDDDDDDDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDCCKDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKBBBBKKK",
    ".KKKKKKKBBDDKCCKKDDDBDDDBDDDBDDDBDDDDDDDDBDBDKKKKKKK.",
    "KKKBSSSKBBDDDKKKDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKSSSBKKK",
    "KKBWWWCKBBDDDDKDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKCCCCBKK",
    "KKBBSSSKBBDDDDDDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDDDDDDDHJJJJJJJJJJJJJHDDDDDDDBDBDKBBBBKKK",
    ".KKKKKKKBBDDDDDDDDHIIIIIIGGGGGGGGGHDDDDDDBDBDKKKKKKK.",
    "KKKBSSSKBBDDDBBBBBHOOYYYYYYYYYYYOJHBBBBBDBDBDKSSSBKKK",
    "KKBWWWCKBBDDDDDDDDHOYFFFGTGGGGGGYJHDDDDDDBDBDKCCCCBKK",
    "KKBBSSSKBBDDDDDDDDHOYFFFGTGGGGGGYJHDDDDDDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDDDDDDHOYFFFGTGGGGGGYJHDDDDDDBDBDKBBBBKKK",
    ".KKKKKKKBBDDDBBBBBHOYFFFGTGGGGGGYJHBBBBBDBDBDKKKKKKK.",
    "KKKBSSSKBBDDDDDDDDHOYGGGGTGGGGGGYJHDDDDDDBDBDKSSSBKKK",
    "KKBWWWCKBBDDDDDDDDHOYGGGGTGGGGGGYJHDDDDDDBDBDKCCCCBKK",
    "KKBBSSSKBBDDDDDDDDHOYTTTTTTTTTTTYJHDDDDDDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDBBBBBHOYGGGGTGGGGGGYJHBBBBBDBDBDKBBBBKKK",
    ".KKKKKKKBBDDDDDDDDHOYGGGGTGGIIIIYJHDDDDDDBDBDKKKKKKK.",
    "KKKBSSSKBBDDDDDDDDHOYGGGGTGGIIIIYJHDDDDDDBDBDKSSSBKKK",
    "KKBWWWCKBBDDDDDDDDHOYGGGGTGGIIIIYJHDDDDDDBDBDKCCCCBKK",
    "KKBBSSSKBBDDDBBBBBHJOYYYYYYYYYYYJJHBBBBBDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDDDDDDHHJJJJJJJJJJJJJHHDDDDDDBDBDKBBBBKKK",
    ".KKKKKKKBBDDDDDDDDDHHHHHHHHHHHHHHHDDDDDDDBDBDKKKKKKK.",
    "KKKBSSSKBBDDDDDDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKSSSBKKK",
    "KKBWWWCKBBDDDDDDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKCCCCBKK",
    "KKBBSSSKBBDDDDDDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKSSSBBKK",
    "KKKBBBBKBBDDDDDDDDDDBDDDBDDDBDDDBDDDDDDDDBDBDKBBBBKKK",
    ".KKKKKKKBBDBDDDDDDDDBDDDBDDDBDDDBDDDDDDDBBDBDKKKKKKK.",
    "KKKBSSSKBBBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBBDKSSSBKKK",
    "KKBWWWCKBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDKCCCCBKK",
    "KKBBSSSKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKSSSBBKK",
    "KKKBBBBBKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKBBBBBKKK",
    ".KKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBKKKKKKK..",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKACABKACABKACABKACABKACABKACABKACABKK.......",
    "........KKBBBBKBBBBKBBBBKBBBBKBBBBKBBBBKBBBBKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 48;
    paint(chip);
    for (let i = 0; i < 7; i++) {
      const k = i * 5 - 15;
      const d = t - i * 2;
      if (d < 0 || d > 11) continue;
      const p = 23 - Math.min(9, d);
      const color = d < 6 ? "W" : "X";
      for (const side of [-1, 1]) {
        disk(k, side * p, 1, color);
        disk(side * p, k, 1, color);
      }
    }
    const level = pulse(t, 12, 22, 25, 33);
    if (level) {
      const r = Math.round(5 * level);
      for (let y = -r; y <= r; y++) span(-r, y, r * 2 + 1, "Y");
      shine(-2, -2, Math.round(3 * level));
    }
    return canvas;
  };
})();
return microchip_16bit;
},
function(){
const harddisk_16bit = (() => {
  // ハードディスク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    N: "#167341", U: "#43b746"
  };

  const diskCase = { x: -21, y: -27, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAABKKK.",
    "KKKBSCDSSSSSSSSSSSSSSSSSSSSSSSSSSSSCDSBBKKK",
    "KKDSCCCDDDDDDDDDDDBBBBBDDDDDDDDDDDCCCDSBDKK",
    "KKDSDCDDDDDDDDBBBBSSSSSBBBBDDDDDDDDCDDDBDKK",
    "KKDSSDDDDDKKBBBSSSCCCCCSSSBBBKKKKDDDDDSBDKK",
    "KKDSSDDDDKKBBSSCCCCCCCCCCCSSBBKKKKDDDDSBDKK",
    "KKDSSDDDKKBSSCCCCCAAAAACCCCCSSBKKKKDDDSBDKK",
    "KKDSSDDKKBSCCCCAAAAAAAAAAACCCCSBKKKKDDSBDKK",
    "KKDSSDDKBSCCCAAAAACCCCCAAAAACCCSBKKKDDSBDKK",
    "KKDSSDDBSCCCAAACCCAAAAACCCAAACCCSBKKDDSBDKK",
    "KKDSSDBBSCCAAACCAAAAAAAAACCAAACCSBBKDDSBDKK",
    "KKDSSDBSCCAAACAAAAAAAAAAAAACAAACCSBKDDSBDKK",
    "KKDSSBSSCCAACAAAAAABBBAAAAAACAACCSSBDDSBDKK",
    "KKDSSBSCCAACCAAAABBAAABBAAAACCAACCSBDDSBDKK",
    "KKDSSBSCCAACAAAACCCCCCCABAAAACAACCSBDDSBDKK",
    "KKDSSBSCCAACAAABCWWKKKCAABAAACAACCSBDDSBDKK",
    "KKDSBSCCAACAAAACCWKKKKKCABAAAACAACCSBDSBDKK",
    "KKDSBSCCAACAAABCCKKKSKKKASBAAACAACCSBDSBDKK",
    "KKDSBSCCAACAAABCCKKSSSKKASBAAACAACCSBDSBDKK",
    "KKDSBSCCAACAAABSCKKKSKKKASBAAACAACCSBDSBDKK",
    "KKDSBSCCAACAAAABCCKKKKKASBAAAACAACCSBDSBDKK",
    "KKDSSBSCCAACAAABSSSKKKSSSBAAACAACCSBDDSBDKK",
    "KKDSSBSCCAACAAAABSSSSSSSBAAAACAACCSBDDSBDKK",
    "KKDSSBSCCAACCAAAABBSSSBBAAAACCAACCSBDDSBDKK",
    "KKDSSBSSCCAACAAAAAABBBAAAAAACAACCSSBDDSBDKK",
    "KKDSSDBSCCAAACAAAAAAAAAAAAACAAACCSBKDDSBDKK",
    "KKDSSDBBSCCAAACCAAAAAAAAACCAAACCSBBKDDSBDKK",
    "KKDSSDDBSCCCAAACCCAAAAACCCAAACCCSBKKDDSBDKK",
    "KKDSSDDKBSCCCAAAAACCCCCAAAAACCCSBKKKDDSBDKK",
    "KKDSSDDKKBSCCCCAAAAAAAAAAACCCBBBBBKKDDSBDKK",
    "KKDSSDDKKKBSSCCCCCAAAAACCCCCBBBBBBBKDDSBDKK",
    "KKDSSDDKKKKBBSSCCCCCCCCCCCSBBBBBBBBBDDSBDKK",
    "KKDSSDDKKKKKBBBSSSCCCCCSSSBBBBBBBBBBBDSBDKK",
    "KKDSSDDKKKKKKKBBBBSSSSSBBBBBBBBBBBBBBDSBDKK",
    "KKDSSDDKKKKKKKKKKKBBBBBKKKBBBBBBBBBBBDSBDKK",
    "KKDSSDDKKKKKKKKKKKKKKKKKKKBBBBBBBBBBBDSBDKK",
    "KKDSSDDKKKKKKKKKKKKKKKKKKKBBBBBBBBBBBDSBDKK",
    "KKDSSDDKKKKKKKKKKKKKKKKKKKBBBBBBBBBBBDSBDKK",
    "KKDSSDDKNNNNNNNNNNNNNNNNNKBBBBBBBBBBBDSBDKK",
    "KKDSSDDNNNNNNNNNNNNNNNNNNNBBBBBBBBBBBDSBDKK",
    "KKDSSDDNUUUUUUUUUUUUUUUNNNBBBBBBBBBBBDSBDKK",
    "KKDSSDDNNNNNNNNNNNNNNNNNNNKBBBBBBBBBDDSBDKK",
    "KKDSSDDNNGGGGGGGGNNNNNNNNNKKBBBBBBBDDDSBDKK",
    "KKDSSCDNNNNNNNNNNNNNNNNNNNDDDBBBBBDCDDSBDKK",
    "KKDSCCCDNNNNNNNNNNNNNNNNNDDDDDDDDDCCCDSBDKK",
    "KKDSDCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDDDBDKK",
    "KKDBSDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBDKK",
    "KKKDBSDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBDKKK",
    ".KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const arm = { x: -6, y: -20, rows: [
    ".....KK......",
    "....KGGK.....",
    "...KGGGGK....",
    "...KDGGK.....",
    "...KSCCDK....",
    "...KSCCDK....",
    "...KSCCSK....",
    "...KSCCSK....",
    "...KSCCSDK...",
    "..KDSCCSDK...",
    "..KDSCCSDK...",
    "..KDSCCCDK...",
    "..KDSSCCDK...",
    "..KDSSCCSDK..",
    "..KDSSCCSDK..",
    "..KDSBBBSDK..",
    "..KBBWWWBBK..",
    ".KBBWWWWWBBK.",
    ".KBWWWDWWWBK.",
    "KBSWWDDDWWSBK",
    "KBSWDDDDDWSBK",
    "KBSSWDDDWSSBK",
    ".KBSSWDWSSBK.",
    ".KBBSSSSSBBK.",
    "..KBBSSSBBK..",
    "...KKBBBKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const t = frame % 60;
    paint(diskCase);
    const a = t * Math.PI / 15;
    for (let y = -14; y <= 14; y++) {
      for (let x = -14; x <= 14; x++) {
        const dist = x * x + y * y;
        if (dist < 44 || dist > 185) continue;
        const ray = Math.cos((Math.atan2(y, x) - a - .9) * 2);
        if (ray > .68 || ray < -.76) dot(x - 1, y - 6, ray < 0 ? "S" : ray > .95 ? "W" : "C");
      }
    }
    const seek = pulse(t, 6, 17, 22, 31) + .57 * pulse(t, 29, 36, 40, 54);
    tilt(arm, 0, 0, -1.08 + .92 * seek, 10, 14);
    return canvas;
  };
})();
return harddisk_16bit;
}
]);
