window.pixelBatch("1321-16bit",[
function(){
const coffeemaker_16bit = (() => {
  // コーヒーメーカー　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    R: "#fc3342", H: "#58202a", J: "#8e3521", O: "#b45a2c",
    T: "#ea9647", I: "#ffdf9e", U: "#4db349"
  };

  const maker = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK......",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.....",
    ".KKKDBAAWWWWWWWWWWWAAAAAAAAAAAAASBBBDKKK....",
    "KKKDBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDKKK...",
    "KKDBBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "KKBBSSSBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "KKBBSSBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "KKBBSSBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "KKBBBSBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "KKBBBBSBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK..",
    "KKKBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    ".KKDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDKK...",
    ".KKDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDKK...",
    ".KKKDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSDDDDKK...",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    ".KKKBSSBBBBDKKKDDDDDDDDDDDDDDDDDDDDDDDKK....",
    ".KKKBSSBBBBDKKKKDDDDDDDDDDDDDDDDDDDDKKKK....",
    ".KKKBSSBBBBDKKKKKKDDDDDDDDDDDDDDDDKKKKK.....",
    ".KKKBSSBBBBDKKKKKKKKKDDJJJDDKKKKKKKKK.......",
    ".KKKBSSBBBBDKKK..KKKKKKKKKKKKKKKKKK.........",
    ".KKKBSSBBKKKKKK.....KKKKKKKKK...............",
    ".KKKBSSBBKKKKKK.............................",
    ".KKKBSSBBKKKKKK.............................",
    ".KKKBSSBBUUKKKK.............................",
    ".KKKBSSBBUUKKKK.............................",
    ".KKKBSSBBKKKKKK.............................",
    ".KKKBSSBBKKKKKK.............................",
    ".KKKBSSBBRRKKKK.............................",
    ".KKKBSSBBRRKKKK.............................",
    ".KKKBSSBBRRKKKK.............................",
    ".KKKBSSBBKKKKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK.............................",
    ".KKKBSSBBBBDKKK....KKKKKKKKKKK..............",
    ".KKKBSSBBBBDKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKBBBBBBBDKKKKKKKKMMMMMMMMMKKKKKKKK.......",
    ".KKKBBBBBBBDKKMMMMMMMMMMMMMMMMMMMMMKKKKK....",
    ".KKKBBBBBBBDKMMMMMMMMMMMMMMMMMMMMMMMKKKKK...",
    ".KKKDBBBBBBKKKMMMMMMMMMMMMMMMMMMMMMKKKBKKK..",
    ".KKKBWWWWWWWWKKKKKKKMMMMMMMMMKKKKKKKAAABKKK.",
    "KKKBSSSSSSSSSSSSSSSKKKKKKKKKKKSSSSSSSSSBBKKK",
    "KKDBSDBSSSSSSSSSBBBBBBBBBBBBBBBBBBBDDDDBBDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const pot = { x: 10, y: 23, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKDBBBBBBBBBBBBBBBBDDDDDDDDDK....",
    ".KBDAAAWWWWWWWAAAAAAAADDDDBBDDDKK..",
    "..KDDBBBBBBBBBBBBBBBBDDDDDDDBBDDDK.",
    "..KBDDDDDDDDDDDDDDDDDDBDDDDDDDBBDDK",
    "...KBAACCCCCCCCCCCCCABBDDDDDDDDBDDK",
    "...KBBACCCCCCCCCCCCCABBDDDDDDDDBDDK",
    "..KBBACCCCCCCCCCCCCCAABBKKKKKDDBDDK",
    "..KBAACCCCCCCCCCCCCCCABBK...KDDBDDK",
    ".KBBACCCCJJJJJJJJJCCCAABBK..KDDBDDK",
    ".KBJJJJOOOOOOOOOOOJJJJJJBK.KDDDBDDK",
    "KBJOOOOOOOOOOOOOOOOOOOJJJBKKDDDBDDK",
    "KBAJJJJOOOOOOOOOOOJJJJJJABDDDDDDDDK",
    "KBAHHHHHHJJJJJJJJJHHHHHHABDDDDDDDDK",
    "KBHHHHHHHHHHHHHHHHHHHHHHHBDDDDDDDK.",
    "KBHHHHHHHHHHHHHHHHHHHHHHHBDDDDDDK..",
    "KBAHHHHHHHHHHHHHHHHHHHHHBBDDDDDK...",
    ".KBAHHHDDDDDDDDDDDDDDHHBBDDKKKK....",
    "..KBAHHDDDDDDDDDDDDDDHBBKKK........",
    "...KBBAAAAAAAAAAAAAAABBK...........",
    "....KBBBBBBBBBBBBBBBBBK............",
    ".....KKKKKKKKKKKKKKKKK............."
  ] };

  const glints = { x: 14, y: 29, rows: [
    "...WWW............",
    "..WWW.............",
    "..WWW............A",
    ".WWW.............A",
    "WWWW.............A",
    ".WW...............",
    "..................",
    "II................",
    "II................",
    "II.............TTT"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 50;
    paint(maker);
    paint(pot);
    const u = t % 25;
    if (u < 13) {
      const y = 20 + Math.floor(u * u / 11);
      disk(22, y, u < 3 ? 1 : 2, "H");
      dot(22, y - 2, "J");
      dot(21, y, "I");
    }
    span(19, 24, 7, "A");
    span(19, 25, 7, "W");
    span(19, 26, 7, "B");
    span(19, 27, 7, "D");
    const ripple = pulse(u, 11, 13, 14, 22);
    for (let x = 14; x <= 32; x++) {
      const y = 34 + Math.round(ripple * Math.cos((x - 22) * .8 + u * .9));
      dot(x, y, x < 21 ? "T" : "J");
    }
    paint(glints);
    return canvas;
  };
})();
return coffeemaker_16bit;
},
function(){
const kitchentongs_16bit = (() => {
  // トング　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };

  const upper0 = { x: 0, y: -1, rows: [
    "...........................KKKKK...",
    ".........................KKBBBBBK..",
    "........................KBBBAAABBK.",
    "......................KKBBAAWWWWABK",
    ".....................KBBAAWWWWWABBK",
    "....................KBBAWWWWWAAABBK",
    "...................KBAWWWWWAAAABBBK",
    "...................KAWWWWAAAAABBBK.",
    "..................KAAWWWAAAACCBBBK.",
    ".................KBAWWWWAACCBKBBK..",
    ".................KBAWWWABSBBBKKK...",
    ".................KBAAWWBBBSSBK.....",
    ".................KBAAWBBBBBBBK.....",
    "................KBAAASBBBBBKK......",
    "................KBAAABSSKKK........",
    "...............KBAABBBBBK..........",
    "..............KBABBBBBBK...........",
    "..............KBCCBBBKK............",
    ".............KBCCCKKK..............",
    "............KBACCK.................",
    "............KBCCCK.................",
    "...........KBCCCK..................",
    "..........KBWCCK...................",
    "..........KWCCCK...................",
    ".........KBWCCK....................",
    "........KBWCCBK....................",
    ".......KBAWCCK.....................",
    ".......KBWCCBK.....................",
    "......KBCCCBK......................",
    ".....KBACCBK.......................",
    ".....KBCCCBK.......................",
    "....KBCCCBK........................",
    "...KBACCABK........................",
    "...KBCCCBK.........................",
    "..KBACCABK.........................",
    "..KBAAABK..........................",
    ".KBAAAABK..........................",
    ".KBAAABK...........................",
    ".KBAAABK...........................",
    ".KAAABBK...........................",
    "KBAABBK............................",
    "KBBBBBK............................",
    ".KKBBBK............................",
    "...KKK............................."
  ] };

  const upper1 = { x: 0, y: 0, rows: [
    "............................KKKKK...",
    "..........................KKBBBBBK..",
    ".........................KBBBAAABBK.",
    ".......................KKBBAAWWWWABK",
    "......................KBBAAWWWWWABBK",
    ".....................KBAAWWWWWAAABBK",
    "....................KAAWWWWWAAAABBBK",
    "...................KAAWWWWAAAAABBBK.",
    "..................KBAAWWWAAAACCBBBK.",
    "..................KBAWWWWAACCBKBBK..",
    "..................KBAWWWABSBBBKKK...",
    "..................KBAAWWBBBSSBK.....",
    ".................KBAAAWBBBBBBBK.....",
    ".................KBAAASBBBBBKK......",
    "................KBAAABBSSKKK........",
    "...............KBABBBBBBBK..........",
    "..............KBACCBBBBBK...........",
    "..............KBCCCKBBKK............",
    ".............KBACCK.KK..............",
    "............KBACCCK.................",
    "...........KBACCCK..................",
    "...........KBWCCK...................",
    "..........KBWCCK....................",
    ".........KBAWCCK....................",
    ".........KBWCCK.....................",
    "........KBCWCBK.....................",
    ".......KBAWCBK......................",
    "......KBACCCK.......................",
    "......KBCCCBK.......................",
    ".....KBCCCBK........................",
    "....KBACCABK........................",
    "...KBACCCBK.........................",
    "...KBCCCAK..........................",
    "..KBACCABK..........................",
    "..KBAAABK...........................",
    ".KBAAAABK...........................",
    ".KBAAABK............................",
    ".KBAAABK............................",
    ".KAAABBK............................",
    "KBAABBK.............................",
    "KBBBBBK.............................",
    ".KKBBBK.............................",
    "...KKK.............................."
  ] };

  const upper2 = { x: 0, y: 1, rows: [
    ".............................KKKKKK...",
    "...........................KKBBBBBBK..",
    ".........................KKBBBAAAABBK.",
    ".......................KKBBAAAAWWWWABK",
    "......................KBBAAWWWWWWAABBK",
    ".....................KBBWWWWWWWAAABBK.",
    ".....................KAWWWWWAAAAABBBK.",
    "....................KAAWWWAAAAAABBBK..",
    "...................KBAWWWWAACCCCBBBK..",
    "...................KBAWWWABSBBBKBBK...",
    "...................KBAAWWBBBSBBKKK....",
    "...................KBAAWBBBBBSBK......",
    "..................KBAAASBBBBBBBK......",
    ".................KBAAAABSSKKKKK.......",
    ".................KBAABBBBBK...........",
    "................KBABBBBBBK............",
    "...............KBACCBBBKK.............",
    "..............KBACCCKKK...............",
    "..............KBCCCK..................",
    ".............KBACCK...................",
    "............KBACCCK...................",
    "...........KBWCCCK....................",
    "...........KWCCCK.....................",
    "..........KBWCCK......................",
    ".........KBWCCBK......................",
    "........KBWCCCK.......................",
    "........KBCCCK........................",
    ".......KBCCCK.........................",
    "......KBCCCBK.........................",
    ".....KBACCBK..........................",
    ".....KBCCCK...........................",
    "....KBCCCBK...........................",
    "...KBACCBK............................",
    "...KBAAAK.............................",
    "..KBAAABK.............................",
    "..KBAABK..............................",
    ".KBAAABK..............................",
    ".KBAABBK..............................",
    "KBAABBK...............................",
    "KBBBBBK...............................",
    ".KKBBBK...............................",
    "...KKK................................"
  ] };

  const upper3 = { x: 0, y: 1, rows: [
    "...............................KK......",
    ".............................KKBBKKK...",
    "............................KBBBBBBBK..",
    "..........................KKBBBAAAABBK.",
    ".........................KBBAAAAWWWWABK",
    "........................KBAAWWWWWWAABBK",
    "......................KKBAWWWWWWAAABBBK",
    ".....................KBAAWWWWAAAAABBBBK",
    "....................KBAAWWWAAAAAABBBBK.",
    "....................KBAWWWWAACCCCBBBK..",
    "....................KBAWWWABSBBBKKBK...",
    "....................KBAAWWBBBSSBK.K....",
    "...................KBBAAWBBBBBBBK......",
    "..................KBBAAASBBBBBKK.......",
    "..................KBAAABBSSKKK.........",
    ".................KBABBBBBBBK...........",
    "................KBBCCBBBBBK............",
    "...............KBBCCCBBBKK.............",
    "..............KBBCCCKKKK...............",
    "..............KBCCCK...................",
    ".............KBACCK....................",
    "............KBWCCCK....................",
    "...........KBWCCCK.....................",
    "..........KBBWCCK......................",
    ".........KBBWCCBK......................",
    ".........KBWCCBK.......................",
    "........KBCCCBK........................",
    ".......KBCCCBK.........................",
    "......KBACCBBK.........................",
    ".....KBBCCCBK..........................",
    ".....KBCCCBK...........................",
    "....KBCCCBBK...........................",
    "...KBACCBBK............................",
    "...KBAAABK.............................",
    "..KBAAABBK.............................",
    "..KBAABBK..............................",
    ".KBAAABBK..............................",
    ".KBAABBK...............................",
    "KBAABBBK...............................",
    "KBBBBBK................................",
    ".KKBBBK................................",
    "...KKK................................."
  ] };

  const upper4 = { x: 0, y: 2, rows: [
    "................................KK......",
    "..............................KKBBKKK...",
    "............................KKBBBBBBBK..",
    "..........................KKBBBBAAAABBK.",
    ".........................KBBBAAAAWWWWABK",
    "........................KBBAAWWWWWWAABBK",
    ".......................KBAAWWWWWWAAABBBK",
    "......................KAAWWWWWWAAAABBBBK",
    ".....................KBAWWWWWAAACCBBBBK.",
    ".....................KBAWWWWAACCBBBBBK..",
    ".....................KBAAWWABSBBBKKBK...",
    ".....................KBAAWABBBSSBK.K....",
    "....................KBAAASBBBBBBBK......",
    "...................KBAAAABSBBBBKK.......",
    "..................KBAAABBBBSKKK.........",
    ".................KBAABBBBBBBK...........",
    ".................KBCCBBBBBKK............",
    "................KBCCCKKKKK..............",
    "...............KBCCCK...................",
    "..............KBCCCK....................",
    ".............KBWCCK.....................",
    "............KBWCCK......................",
    "...........KBWCCBK......................",
    "..........KBAWCBK.......................",
    ".........KBAWCCK........................",
    "........KBAWCCBK........................",
    "........KBCCCBK.........................",
    ".......KBCCCAK..........................",
    "......KBCCCAK...........................",
    ".....KBCCCABK...........................",
    "....KBCCCABK............................",
    "...KBACCAAK.............................",
    "...KBAAAAK..............................",
    "..KBAAAABK..............................",
    "..KBAAABK...............................",
    ".KBAAAABK...............................",
    ".KBAAABK................................",
    "KBAABBBK................................",
    ".KBBBBK.................................",
    "..KKBBK.................................",
    "....KK.................................."
  ] };

  const upper5 = { x: 0, y: 3, rows: [
    ".................................KKK.....",
    "...............................KKBBBKKK..",
    ".............................KKBBBAABBBK.",
    "...........................KKBBBAAWWAABBK",
    "..........................KBBBWWWWWWWWABK",
    ".........................KBBWWWWWWWWAABBK",
    "........................KBAWWWWWWWAAABBBK",
    ".......................KBAWWWWWWAAAABBBBK",
    "......................KBBWWWWWAAACCBBBBK.",
    "......................KBBWWWWABCCBBBBBK..",
    "......................KBAAWWBBSBBBKKBK...",
    "......................KBAAWBBBBSSBK.K....",
    ".....................KBAAASBBBBBBBK......",
    "....................KAAABBBSSKBBKK.......",
    "...................KAABBBBBBK.KK.........",
    "..................KBCCBBBBBK.............",
    ".................KBCCCKBBKK..............",
    "................KBCCCK.KK................",
    "...............KBCCCK....................",
    "..............KWCCCK.....................",
    ".............KWCCCK......................",
    ".............KWCCK.......................",
    "............KWCCBK.......................",
    "...........KAWCCK........................",
    "..........KAWCCK.........................",
    ".........KACCCK..........................",
    "........KACCCK...........................",
    ".......KACCCBK...........................",
    "......KACCCBK............................",
    ".....KACCCBK.............................",
    "....KAACCAK..............................",
    "...KBAAAABK..............................",
    "...KAAAABK...............................",
    "..KBAAABK................................",
    ".KBBAAABK................................",
    ".KBAAABK.................................",
    "KBBAABBK.................................",
    ".KBBBBK..................................",
    "..KKBBK..................................",
    "....KK..................................."
  ] };

  const upper6 = { x: 0, y: 4, rows: [
    "..................................KKK.....",
    "................................KKBBBKKK..",
    "..............................KKBBBBBBBBK.",
    "............................KKBAAAAAAABBBK",
    "...........................KBAAAAWWWWWWABK",
    ".........................KKAAWWWWWWWWAABBK",
    "........................KBAAWWWWWAAAAABBBK",
    ".......................KBBAWWWWAAAAAABBBBK",
    ".......................KBBWWWWAAAACCBBBBK.",
    ".......................KBAWWWWABCCBBBBBK..",
    ".......................KBAAWWBBSBBBKKBK...",
    "......................KBAAAWBBBBSSBK.K....",
    ".....................KBAAAASBBBBBBBK......",
    "....................KBAAABBBSKKBBKK.......",
    "...................KBABBBBBBBK.KK.........",
    "..................KBACCBBBBKK.............",
    ".................KBACCCKKKK...............",
    "................KBACCCK...................",
    "...............KBACCCK....................",
    "..............KBWCCCK.....................",
    ".............KBWCCCK......................",
    "............KBWCCCK.......................",
    "...........KBWCCCK........................",
    "..........KBWCCCK.........................",
    ".........KBCCCBK..........................",
    "........KBCCCBK...........................",
    ".......KBCCCBK............................",
    "......KBCCCAK.............................",
    ".....KBCCCABK.............................",
    "....KBACCABK..............................",
    "...KBAAAABK...............................",
    "...KBAAABK................................",
    "..KBAAAAK.................................",
    ".KBBAAABK.................................",
    ".KBAAABK..................................",
    "KBBBBBBK..................................",
    ".KBBBBK...................................",
    "..KKBBK...................................",
    "....KK...................................."
  ] };

  const lower0 = { x: 6, y: 16, rows: [
    ".....................................KKKKK...",
    "..................................K.KBBBBBK..",
    "................................KKBKKBBAABBK.",
    "...............................KBBBSAWWWAABK.",
    "...............................KBBWWSWWWAAABK",
    "............................KK.KBWWWWSWWAABBK",
    "...........................KBBKBBWWWWWWAAABK.",
    "..........................KBBBSWWWWWWAAASSBK.",
    "..........................KBWWWSWWWAAASSSSK..",
    ".........................KBWWWWWSAAAASSSSBK..",
    "........................KBBWWWWAAAASSSSBBK...",
    "........................KBWWWAAAASSSSSBBK....",
    "........................KWWAAAAASSSSBBKK.....",
    ".......................KAAAAAAABSSBBBK.......",
    ".....................KKCCABBBBBBBBBKK........",
    "....................KCCCCBBBBBBBBKK..........",
    "..................KKCCCCBBBBBBBKK............",
    ".................KCCCCBBBBBKKKK..............",
    "...............KKCWCCBBBBKK..................",
    ".............KKCWWCBBBBBK....................",
    "............KAWWCCBBBBKK.....................",
    "..........KKCWCCBBBBBK.......................",
    ".........KACCCCBBBBKK........................",
    ".......KKCCCCBBBBBK..........................",
    "......KACCCCBBBBKK...........................",
    ".KKKKKCCCCABBBBK.............................",
    "KBBBACCCCBBBBKK..............................",
    "KBBAACCABBBBK................................",
    "KBBBAAABBBKK.................................",
    "KBBBABBBBK...................................",
    "KBBBBBBKK....................................",
    ".KKKKKK......................................"
  ] };

  const lower1 = { x: 6, y: 15, rows: [
    "....................................KKKKK...",
    ".................................K.KBBBBBK..",
    "...............................KKBKKBBAABBK.",
    "..............................KBBBSAWWWAABK.",
    "..............................KBBWWSWWWAAABK",
    "...........................KK.KBWWWWSWWAABBK",
    "..........................KBBKBBWWWWWWAAABK.",
    ".........................KBBBSWWWWWWAAASSBK.",
    ".........................KBWWWSWWWAAASSSSK..",
    "........................KBBWWWWSAAAASSSSBK..",
    ".......................KBBWWWWAAAAASSSBBK...",
    ".......................KBBWWAAAAASSSSBBK....",
    "........................KWAAAAAASSSSBBK.....",
    ".......................KAAAAAAABSSBBBK......",
    ".....................KKCCABBBBBBBBBKK.......",
    "....................KCCCCBBBBBBBBKK.........",
    "...................KCCCCBBBBBBBKK...........",
    ".................KKCCCBBBBBKKKK.............",
    "................KCWCCBBBBKK.................",
    "..............KKCWCCBBBBK...................",
    ".............KAWWCBBBBBK....................",
    "...........KKCWCCBBBBKK.....................",
    "..........KACWCCBBBBK.......................",
    ".........KCCCCBBBBKK........................",
    ".......KKCCCCBBBBK..........................",
    "......KACCCABBBBK...........................",
    ".KKKKKCCCCBBBBKK............................",
    "KBBBACCCCBBBBK..............................",
    "KBBAACCABBBKK...............................",
    "KBBBAABBBBK.................................",
    "KBBBABBBBK..................................",
    "KBBBBBBKK...................................",
    ".KKKKKK....................................."
  ] };

  const lower2 = { x: 6, y: 13, rows: [
    "......................................KK...",
    "...................................KKKBBK..",
    "................................K.KBBBABBK.",
    "..............................KKBKKBWWAABK.",
    ".............................KBBBSWWWWWAABK",
    ".............................KBBWWSSWWWAABK",
    "...........................KKKBBWWWWSWAABBK",
    "..........................KBBKBWWWWWAAASSK.",
    ".........................KBBBSWWWWWAAASSSK.",
    ".........................KBWWWSWWAAASSSSBK.",
    "........................KBWWWWWSAAASSSSBK..",
    ".......................KBBWWWWAAAASSSBBK...",
    ".......................KBWWWAAAASSSSBBK....",
    ".......................KWWAAAAASSSSBBK.....",
    "......................KKAAAAAABSSBBBK......",
    ".....................KCCABBBBBBBBBKK.......",
    "...................KKCCCBBBBBBBBKK.........",
    "..................KCCCCBBBBBBBKK...........",
    ".................KCCCCBBBBKKKK.............",
    "................KCCCBBBBBK.................",
    "...............KCWCBBBBKK..................",
    ".............KKCWCBBBBK....................",
    "............KCWWCBBBBK.....................",
    "...........KCWCCBBBBK......................",
    ".........KKCCCBBBBKK.......................",
    "........KACCCBBBBK.........................",
    ".......KACCCBBBBK..........................",
    ".....KKCCCCBBBBK...........................",
    ".KKKKACCCCBBBKK............................",
    "KBBBACCCABBBK..............................",
    "KBBAACCBBBBK...............................",
    "KBBBAABBBBK................................",
    "KBBBABBBKK.................................",
    "KBBBBBBK...................................",
    ".KKKKKK...................................."
  ] };

  const lower3 = { x: 6, y: 12, rows: [
    "..................................KKKKK....",
    ".................................KBBBBBK...",
    "...............................KKKBBBABBK..",
    "..............................KBBBBAWWAABK.",
    ".............................KBBBSWWWWAAABK",
    ".............................KBBWWSSWWAABBK",
    "..........................KK.KBWWWWWWAAABK.",
    ".........................KBBKBBWWWWAAASSBK.",
    "........................KBBBSWWWWWAAASSSK..",
    "........................KBWWWSWWAAASSSSBK..",
    ".......................KBWWWWWSAAASSSSBK...",
    ".......................KBWWWWAAAASSSBBK....",
    "......................KBWWWAAAASSSSBBK.....",
    "......................KWWAAAAASSSSBBK......",
    "......................KAAAAAAASSBBBK.......",
    "....................KKAAABBBBBBBBKK........",
    "...................KAACCBBBBBBBKK..........",
    "..................KAACCCBBBBBKK............",
    ".................KACCCCBBBKKK..............",
    "................KACCCCBBBK.................",
    "...............KAWCCBBBKK..................",
    ".............KKCWCCBBBK....................",
    "............KAWWCCBBBK.....................",
    "...........KAWCCBBBBK......................",
    "..........KCWCCBBBKK.......................",
    ".........KCCCCBBBK.........................",
    ".......KKCCCBBBBK..........................",
    "......KCCCCBBBBK...........................",
    "....KKCCCCBBBKK............................",
    ".KKKBCCCABBBK..............................",
    "KBBBACCBBBBK...............................",
    "KBBAAABBBBK................................",
    "KBBBABBBKK.................................",
    "KBBBBBBK...................................",
    "KBBBKKK....................................",
    ".KKK......................................."
  ] };

  const lower4 = { x: 6, y: 11, rows: [
    ".................................KKKKK....",
    "................................KBBBBBKK..",
    "...............................KKBBBABBBK.",
    ".............................KKBSBAWWAABBK",
    "............................KBBBASWWWAAABK",
    "............................KBBWWWSWWAABK.",
    ".........................KK.KBWWWWWWAAABK.",
    "........................KBBKBBWWWWAAASSBK.",
    "........................KBBSWWWWWAAASSSK..",
    ".......................KBWWWSWWAAAASSSBK..",
    ".......................KBWWWWSAAASSSSBK...",
    "......................KBWWWWAAAASSSSBK....",
    "......................KBWWWAAAASSSBBK.....",
    "......................KWWWAAAASSSBBK......",
    "......................KWAAAAABSSBBK.......",
    ".....................KKAAAABBBBBKK........",
    "....................KCCABBBBBBKK..........",
    "...................KCCCBBBBBKK............",
    "..................KCCCBBBKKK..............",
    "................KKCCCBBBK.................",
    "...............KCCCCBBBK..................",
    "..............KCCWCBBBK...................",
    ".............KCWWBBBKK....................",
    "............KWWCBBBK......................",
    "..........KKWCCBBBK.......................",
    ".........KACCCBBBK........................",
    "........KACCCBBBK.........................",
    ".......KCCCCBBBK..........................",
    ".....KKCCCCBBBK...........................",
    "....KACCCABBBK............................",
    ".KKKACCCBBBBK.............................",
    "KBBAACCBBBKK..............................",
    "KBBBAABBBK................................",
    ".KBBABBBK.................................",
    ".KBBBBBK..................................",
    ".KBBBKK...................................",
    "..KKK....................................."
  ] };

  const lower5 = { x: 6, y: 9, rows: [
    "...................................KK....",
    "................................KKKBBK...",
    "...............................KBBBBBBK..",
    "..............................KKBBBBABBK.",
    "............................KKBSBBWWAAABK",
    "...........................KBBBBSWWWAAABK",
    "...........................KBBWWWSWWAABBK",
    "...........................KBWWWWWWAAABK.",
    "........................KKKBBWWWWWAASSBK.",
    ".......................KBBSWWWWWAAASSSBK.",
    ".......................KBWWSSWWAAASSSBK..",
    "......................KBWWWWWSAASSSSBK...",
    "......................KBWWWWAAASSSSBK....",
    ".....................KBWWWWAAASSSBBK.....",
    ".....................KBWWAAAASSSBBK......",
    ".....................KWAAAAABSSBBK.......",
    ".....................KAAAABBBBBKK........",
    "....................KCCBBBBBBBK..........",
    "...................KCCCBBBBBKK...........",
    ".................KKCCCBBBBBK.............",
    "................KACCCBBBBKK..............",
    "...............KACCCBBBBK................",
    "..............KAWCCBBBBK.................",
    ".............KAWCCBBBBK..................",
    "............KAWCCBBBBK...................",
    "...........KCWCCBBBBK....................",
    "..........KCWCCBBBBK.....................",
    ".........KCCCBBBBBK......................",
    ".......KKCCCBBBBBK.......................",
    "......KACCCBBBBKK........................",
    ".....KACCCBBBBK..........................",
    "....KACCCBBBBK...........................",
    ".KKKACCCBBBBK............................",
    "KBBAACCBBBBK.............................",
    "KBBBAABBBBK..............................",
    ".KBBABBBBK...............................",
    ".KBBBBBBK................................",
    ".KBBBKKK.................................",
    "..KKK...................................."
  ] };

  const lower6 = { x: 6, y: 8, rows: [
    "..................................KK....",
    "...............................KKKBBK...",
    "..............................KBBBABBK..",
    ".............................KKBBAAAABK.",
    "...........................KKBSAAWWAAABK",
    "..........................KBBBASWWWAAABK",
    "..........................KBBWWWSWWAABBK",
    "..........................KBBWWWWWASSBK.",
    ".......................KKKKBWWWWWASSSBK.",
    "......................KBBBSBWWWAASSSBBK.",
    "......................KBBBWSWWAASSSBBK..",
    ".....................KBBWWWWSAAASSBBK...",
    ".....................KBBWWWAAAASSSBBK...",
    "....................KBBWWWAAAASSSBBK....",
    "....................KBBWWAAAASSSBBK.....",
    ".....................KWAAAAABSSBBK......",
    ".....................KAAAABBBBBKK.......",
    "....................KAABBBBBBKK.........",
    "...................KCCBBBBBKK...........",
    "..................KCCCBBBBK.............",
    ".................KCCCBBBKK..............",
    "................KCCCBBBK................",
    "...............KWCCBBBK.................",
    "..............KWCCBBBK..................",
    "............KKWCCBBBK...................",
    "...........KAWCCBBBK....................",
    "..........KAWCCBBBK.....................",
    ".........KACCCBBBK......................",
    "........KACCCBBBBK......................",
    ".......KACCCBBBBK.......................",
    "......KACCCBBBBK........................",
    ".....KACCCBBBBK.........................",
    "....KACCCBBBBK..........................",
    ".KKKACCCBBBBK...........................",
    "KBBAACCBBBBK............................",
    "KBBBAABBBBK.............................",
    ".KBBABBBBK..............................",
    ".KBBBBBBK...............................",
    ".KBBBKKK................................",
    "..KKK..................................."
  ] };

  const arc = { x: -1, y: 34, rows: [
    "....KK.........",
    "..KKBBK........",
    ".KAAABK........",
    ".KAAABK........",
    ".KWWABBK.......",
    "KBWWABBK.......",
    "KBWWABBKK......",
    "KBWWABBBBKKKKK.",
    ".KWWAABBBBBBBBK",
    ".KBACAABBBBBBBK",
    "..KBACCAAAAAABK",
    "..KBBAACAAAABBK",
    "...KBBAAAAABBBK",
    "....KKBBBBBKKK.",
    "......KKKKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const close = pulse(t, 6, 13, 16, 22) + pulse(t, 24, 28, 31, 40);
    const tip = Math.round(6 * close);
    paint([upper0, upper1, upper2, upper3, upper4, upper5, upper6][tip]);
    paint([lower0, lower1, lower2, lower3, lower4, lower5, lower6][tip]);
    paint(arc);
    return canvas;
  };
})();
return kitchentongs_16bit;
},
function(){
const rollingpin_16bit = (() => {
  // めん棒　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const pin = { x: -2, y: -3, rows: [
    "...........................................KKKKKKK....",
    ".........................................KKKKKKKKKK...",
    "........................................KKKKHHHHHKKK..",
    "......................................KKKKHHHTIITHKKK.",
    ".................................KKKKKKKKHHTIIIITTHKK.",
    "..............................KKKKKKKKKHHHTIIIITTTHKKK",
    "............................KKKKKKJJJJHHTIIIITTTTTTHKK",
    "...........................KKKKJJJTTJJJJIIIITTTTTTHHKK",
    "..........................KKKJJTIIIITJJJJITTTTTTHHHHKK",
    "........................KKKKJTIIIIIIITTJJJTTTTTHHHHHKK",
    ".......................KKKKJTIIIIIIIIITTJJJTTTHHHHHKKK",
    "......................KKKJOIIIIIIIIIITTTTJJTHHHHHKKKK.",
    "....................KKKKJTIIIIIIIIITTTTTTOJJHHHHKKKK..",
    "...................KKKKJTIIIIIIIIITTTTTTTTJJHHHKKK....",
    ".................KKKKJOIIIIIIIIIITTTTTTTTTOJHKKKK.....",
    "................KKKKJTFFIIIIIIITTTTTTTTTTOOJKKKK......",
    "...............KKKJOIFFFIIIIIITTTTTTTTTOOOOOJKK.......",
    ".............KKKKJTFFFFIIIIITTTTTTTTTTOOOOOOJKK.......",
    "............KKKKOIFFFFIIIIITTTTTTTTTTOOOOOOOJKK.......",
    "...........KKKJOIFFFIIIIIITTTTTTTTTOOOOOOOOJJKK.......",
    ".........KKKKJTFFFFIIIIITTTTTTTTTTOOOOOOOOOJKKK.......",
    "........KKKKOIFFFFIIIIITTTTTTTTTTOOOOOOOOOJJKK........",
    ".......KKKJOIJJJIIIIITTTTTTTTTTOOOOOOOOOJJJJKK........",
    "......KKKOIJTTTJJJIITTTTTTTTTTOOOOOOOOOJJJJKKK........",
    "......KKOITIIITTTJJTTTTTTTTTTOOOOOOOOOJJJKKKK.........",
    "......KKKTIIIIIOTTJJTTTTTTTOOOOOOOOOJJJJKKKK..........",
    "......KKTIIIIIIIOOTJJTTTTTOOOOOOOOOJJJJKKK............",
    ".....KKKIIIIIIIIIOOJJTTTTOOOOOOOOOJJJKKKK.............",
    ".....KKJIIIIITHIIOOJJJTOOOOOOOOOJJJJKKKK..............",
    ".....KKTIIITIITTHOOTJJOOOOOOOOOJJJJKKK................",
    ".....KKTTITIIITTHOOOJJOOOOOOOJJJJKKKK.................",
    "...KKKKTTIIIITTTHHOOJJOOOOOOJJJJKKKK..................",
    "..KKKKHTIIIITTTTHHOOJJOOOOOJJJKKKK....................",
    ".KKKHHTFIITTTTTHHHOJJHOOOJJJJKKKK.....................",
    ".KKHTFFIITTTTTHHHOOJJOOOJJJJKKK.......................",
    "KKKTFIIITTTTHHHHOOOJHOOJJJKKKK........................",
    "KKHTIITTTTTHHHHOOOJHHJJJJKKKK.........................",
    "KKHTTTTTTTHHHHOOJJHHJJJJKKK...........................",
    "KKHTTTTTHHHHHJJJHHHJJJKKKK............................",
    "KKHTTTTHHHHHHHHHHHJJKKKKK.............................",
    "KKHHHTHHHHHHHHHHKKKKKKK...............................",
    "KKKHHHHHHHHHKKKKKKKKK.................................",
    ".KKKHHHHHHHKKKKKK.....................................",
    "..KKKKHHHKKKK.........................................",
    "...KKKKKKKKK..........................................",
    ".....KKKKK............................................"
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
    const t = frame % 54;
    paint(pin);
    const roll = Math.sin(t * Math.PI / 27);
    for (let i = 0; i < 4; i++) {
      const offset = Math.round(2.8 * roll);
      const x = [15, 22, 19, 26][i] + offset, y = [19, 16, 26, 23][i] + offset;
      const length = [9, 10, 8, 7][i];
      for (let j = 0; j <= length; j++) {
        const px = x + j, py = y - Math.round(.7 * j);
        const c = pin.rows[py - pin.y]?.[px - pin.x];
        if (c && "TOI".includes(c)) dot(px, py, ["F", "O", "I", "J"][i]);
      }
      if (i === 1) {
        stroke(x + 4, y - 2, x + 7, y - 3, 1, "O");
        dot(x + 6, y - 2, "O");
      }
    }
    return canvas;
  };
})();
return rollingpin_16bit;
},
function(){
const bottleopener_16bit = (() => {
  // 栓抜き　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734",
    R: "#fc3342", P: "#ff8478", T: "#ea9647", I: "#ffdf9e"
  };

  const opener0 = { x: 10, y: -2, rows: [
    "........................KKKKKK............",
    ".....................KKKKKKKKKKKKK........",
    "...................KKKKKKBBBBKKKKKK.......",
    "..................KKKKBBBAAAABBBBKKK......",
    ".................KKKBBBAACCCCCCCABKKK.....",
    "................KKKBBAAWWWWWCCCCCABKKK....",
    "...............KKKBAACWWCCCCCCCCCCABKKK...",
    "..............KKKBACCWWWCCCCCCCCCCCABKKK..",
    ".............KKKBACCWWWCKKKKKKKCCCCCABKKK.",
    ".............KKBBCCWWWCKKKKKKKKKCCCCCABKK.",
    "............KKKBACWWWCKKK.....KKKAAAAABKK.",
    "............KKBACWWWCKKKK......KKKAAAABKKK",
    "...........KKKBCWWWCKKKKKK......KKKAAAABKK",
    "...........KKBACWWCKKBWWKKK......KKAAAABKK",
    "...........KKBACCCCBAAWWWKKK.....KKAAAABKK",
    "...........KKBACCBAAAAAWWWKKK....KKAAAABKK",
    "...........KKBCCCBBAAAAAWWWKKK..KKKAAABBKK",
    "...........KKBCCCCBBAAAAAWWWKKKKKKAAAABKKK",
    "...........KKKCCCCBBBAAAAAWWWKKKKAACCBBKK.",
    "............KKBAAABBBAAAAAAWWKKKAACCCBBKK.",
    "............KKBAAABBBBAAAAABBKKAACCCBBKKK.",
    "...........KKKBAAAABBBBAABSSBKAACCCBBBKK..",
    "..........KKKBAAAAABBBBSSSBBAAACCCBBBKKK..",
    ".........KKKBAAAAAAAABBBBBBBAACCCBBBKKK...",
    "........KKKBAAAAAAAAAAAAABBBACCCBBBKKK....",
    ".......KKKBAAAAAAAABAAAAAAAAACCBBBKKK.....",
    "......KKKBAAAAAAAABBBBAAAAABBBBBBKKK......",
    "......KKBBAAAAAAABBKKBBBBBBBBBBBKKK.......",
    ".....KKKBAAAAAAABBKKKKKBBBBBKKKKKK........",
    "....KKKBAAAAAAABBKKKKKKKKKKKKKKKK.........",
    "...KKKBAAAAAAABBBKK...KKKKKKK.............",
    "..KKKBAAAAAAABBBKKK.......................",
    ".KKKBAAAAAAABBBKKK........................",
    "KKKBAAAAAAABBBKKK.........................",
    "KKBBBAAAAABBBKKK..........................",
    "KKKBBBAAABBBKKK...........................",
    ".KKKBBBABBBBKK............................",
    "..KKKBBBBBBKKK............................",
    "...KKKKBBBKKK.............................",
    "....KKKKBKKK..............................",
    "......KKKKK...............................",
    ".......KKK................................"
  ] };

  const opener1 = { x: 9, y: -2, rows: [
    ".........................KKKKKK............",
    "......................KKKKKKKKKKKKK........",
    "....................KKKKKKBBBBKKKKKK.......",
    "...................KKKKBBBAAAABBBBKKK......",
    "..................KKKBBBAACCCCCCCABKKK.....",
    ".................KKKBBAAWWWWWCCCCCABKKK....",
    "................KKKBAACWWCCCCCCCCCCABKKK...",
    "...............KKKBACCWWWCCCCCCCCCCCABKKK..",
    "..............KKKBACCWWWCKKKKKKKCCCCCABKKK.",
    "..............KKBBCCWWWCKKKKKKKKKCCCCCABKK.",
    ".............KKKBACWWWCKKK.....KKKAAAAABKK.",
    ".............KKBACWWWCKKKK......KKKAAAABKKK",
    "............KKKBCWWWCKKKKKK......KKKAAAABKK",
    "............KKBACWWCKKBWWKKK......KKAAAABKK",
    "............KKBACCCCBAAWWWKKK.....KKAAAABKK",
    "............KKBACCBAAAAAWWWKKK....KKAAAABKK",
    "............KKBCCCBBAAAAAWWWKKK..KKKAAABBKK",
    "............KKBCCCCBBAAAAAWWWKKKKKKAAAABKKK",
    "............KKKCCCCBBBAAAAAWWWKKKKAACCBBKK.",
    ".............KKBAAABBBAAAAAAWWKKKAACCCBBKK.",
    ".............KKBAAABBBBAAAAABBKKAACCCBBKKK.",
    "............KKKBAAAABBBBAABSSBKAACCCBBBKK..",
    "...........KKKBAAAAABBBBSSSBBAAACCCBBBKKK..",
    "..........KKKBAAAAAAAABBBBBBBAACCCBBBKKK...",
    ".........KKKBAAAAAAAAAAAAABBBACCCBBBKKK....",
    ".......KKKKBAAAAAAAABAAAAAAAAACCBBBKKK.....",
    "......KKKKBAAAAAAAABBBBAAAAABBBBBBKKK......",
    ".....KKKBAAAAAAAAABBKKBBBBBBBBBBBKKK.......",
    "....KKKBAAAAAAAABBBKKKKKBBBBBKKKKKK........",
    "...KKKBAAAAAAAABBBKKKKKKKKKKKKKKKK.........",
    "..KKKBAAAAAAAABBBKKK...KKKKKKK.............",
    ".KKKBAAAAAAAABBBKKK........................",
    "KKKBAAAAAAAABBBKKK.........................",
    "KKBBBAAAAABBBBKKK..........................",
    "KKKBBBAAABBBBKKK...........................",
    ".KKKBBBABBBBKKK............................",
    "..KKKBBBBBBKKK.............................",
    "...KKKKBBBKKK..............................",
    "....KKKKBKKK...............................",
    "......KKKKK................................",
    ".......KKK................................."
  ] };

  const opener2 = { x: 9, y: -2, rows: [
    "..........................KKKKKK...........",
    ".......................KKKKKKKKKKKKK.......",
    ".....................KKKKKKBBBBKKKKKK......",
    "...................KKKKKBBBAAAABBBBKKK.....",
    "..................KKKKBBBACCCCCCCCABKK.....",
    "................KKKKBBBACWWWWWCCCCCAKKK....",
    "...............KKKKBBACCWWCCCCCCCCCABKKK...",
    "..............KKKBBACCWWWWCCCCCCCCCCABKKK..",
    "..............KKBBACCWWWWKKKKKKKCCCCCABKK..",
    ".............KKKBACCWWWCKKKKKKKKKCCCCABKKK.",
    ".............KKBBCWWWWCKKK.....KKKACCCABKK.",
    "............KKKBCWWWWCKKKK......KKKAAAABKK.",
    "............KKBACWWCCKKKKKK......KKKAAABKKK",
    "............KKBACCCCKBBWWKKK......KKAAAABKK",
    "............KKBACCBBBAAWWWKKK.....KKAAAABKK",
    "............KKBCCCBAAAAAWWWKKK....KKAAAABKK",
    "............KKBCCCCBAAAAAWWWKKK..KKKAAAABKK",
    "............KKKCCCCBBAAAAAWWWKKKKKKAAAABBKK",
    ".............KKBAAABBBAAAAAWWWKKKKAAAAABKKK",
    ".............KKBAAABBBAAAAAAWWKKKAAACCBBKK.",
    "............KKKBAAAABBBAAAAABBKKAACCCCBBKK.",
    "...........KKKBAAAAABBBBAABSSKKAACCCCBBKKK.",
    "..........KKKBAAAAAABBBBSSSBBAAACCCABBBKK..",
    ".........KKKBAAAAAAAAABBBBBBAACCCCBBBBKKK..",
    ".......KKKKBAAAAAAAAAAAAAABBACCCCBBBKKKK...",
    "......KKKKBAAAAAAAABAAAAAAAAACCBBBBKKKK....",
    ".....KKKBBAAAAAAAABBBBAAAAABBBBBBBKKK......",
    "....KKKBBAAAAAAAABBKKBBBBBBBBBBBKKKK.......",
    "...KKKBBAAAAAAAABBKKKKKBBBBBKKKKKKK........",
    "..KKKBBAAAAAAAABBKKKKKKKKKKKKKKKK..........",
    ".KKKBBAAAAAAAABBKKK...KKKKKKK..............",
    "KKKBBAAAAAAABBBKKK.........................",
    "KKBBAAAAAAABBBKKK..........................",
    "KKKBBAAAAABBBKKK...........................",
    ".KKKBBAAABBBKKK............................",
    "..KKKBBABBBKKK.............................",
    "...KKBBBBBKKK..............................",
    "...KKKBBBKKK...............................",
    "....KKKBKKK................................",
    ".....KKKKK.................................",
    "......KKK.................................."
  ] };

  const opener3 = { x: 8, y: -2, rows: [
    "..........................KKKKKK............",
    "......................KKKKKKKKKKKKK.........",
    ".....................KKKKKKBBBBKKKKKK.......",
    "....................KKKBBBBAAABBBBKKKK......",
    "...................KKKBBBAACCCCAAABBKKK.....",
    "..................KKKBBACCWWWWWCCCCABKKK....",
    ".................KKKBACCCWWCCCCCCCCCABKKK...",
    "................KKKBACCWWWWCCCCCCCCCCABKK...",
    "...............KKKBACCWWWWCKKKKKKKCCCABKKK..",
    "...............KKBBCCWWWCKKKKKKKKKKCCCABKKK.",
    "..............KKKBCWWWWCKKKK.....KKACCCABKK.",
    "..............KKBCWWWWKKKKK......KKKAAAABKK.",
    ".............KKKACWWCKKKKKKK......KKAAAABKKK",
    ".............KKBACCCCKBAWWKKK.....KKKAAAABKK",
    ".............KKBACCBAAAAWWWKKK.....KKAAAABKK",
    ".............KKBCCCBBAAAAWWWKKK....KKAAAABKK",
    ".............KKBCCCBBAAAAAWWWKKK...KKAAABBKK",
    ".............KKBCCCBBBAAAAAWWWKKKKKKKAAABBKK",
    ".............KKBAAAABBAAAAAAWWWKKKKKAAABBKKK",
    ".............KKBAAAABBBAAAAAAWWKKKAAACCBBKK.",
    "............KKKBAAAABBBAAAAAABBKKAACCCCBKKK.",
    "...........KKKBAAAAABBBBAABSSBKAAACCCCBBKK..",
    "..........KKKBAAAAAAAABBSSSBBBAAACCCBBBKKK..",
    ".........KKKBAAAAAAAAAAABBBBBAACCCCBBBKKK...",
    ".......KKKKBAAAAAAAABAAAAAABBACCCCBBBKKK....",
    "......KKKKBAAAAAAAABBBAAAAAAAACCBBBBKKK.....",
    ".....KKKBAAAAAAAAABBKBBBAAAABBBBBBKKKK......",
    "....KKKBAAAAAAAABBBKKKKBBBBBBBBBBKKKK.......",
    "...KKKBAAAAAAAABBBKKKKKKKBBBBKKKKKK.........",
    "..KKKBAAAAAAAABBBKKK..KKKKKKKKKKKK..........",
    ".KKKBAAAAAAAABBBKKK.....KKKKKK..............",
    "KKKBAAAAAAAABBBKKK..........................",
    "KKBBBAAAAABBBBKKK...........................",
    "KKKBBBAAABBBBKKK............................",
    ".KKKBBBABBBBKKK.............................",
    "..KKKBBBBBBKKK..............................",
    "...KKKKBBBKKK...............................",
    "....KKKKBKKK................................",
    "......KKKKK.................................",
    ".......KKK.................................."
  ] };

  const opener4 = { x: 8, y: -2, rows: [
    "..........................KKKKKK............",
    "......................KKKKKKKKKKKKK.........",
    ".....................KKKKKKBBBBKKKKKK.......",
    "....................KKKBBBBAAABBBBKKKK......",
    "...................KKKBBBAACCCCAAABBKKK.....",
    "..................KKKBBACCWWWWWCCCCABKKK....",
    ".................KKKBACCCWWCCCCCCCCCABKKK...",
    "................KKKBACCWWWWCCCCCCCCCCABKK...",
    "...............KKKBACCWWWWCKKKCCCCCCCCAKKK..",
    "...............KKBBCCWWWCKKKKKKKKKCCCCCAKKK.",
    "..............KKKBCWWWWCKKKK.KKKKKKAACCCAKKK",
    ".............KKKBCWWWWKKKKK......KKKAAAAABKK",
    ".............KKBACWWCKKKKKKK......KKAAAAABKK",
    ".............KKBACCCCKBAWWKKK.....KKKAAAABKK",
    ".............KKBCCCBAAAAWWWKKK.....KKAAAABKK",
    ".............KKBCCCBBAAAAWWWKK.....KKAAAABKK",
    ".............KKBCCCBBAAAAAWWKKK....KKAAABBKK",
    ".............KKBAACBBBAAAAWWWKKK.KKKKAAABBKK",
    ".............KKBAAAABBAAAAAWWWKKKKKKAAABBKKK",
    "............KKKBAAAABBBAAAAAWWKKKKAACCBBBKK.",
    "...........KKKBBAAAABBBAAAAABBKKKAACCCBBKKK.",
    "..........KKKBBAAAAABBBBAABSSBKAAACCCBBBKK..",
    ".........KKKBBAAAAAAAABBSSSBBAAACCCCBBBKKK..",
    ".......KKKKBAAAAAAAAAAAABBBBBAACCCCBBBKKK...",
    "......KKKKBAAAAAAAAABAAAAAABBACCCBBBBKKK....",
    ".....KKKBBAAAAAAAABBBBAAAAAAAACCBBBBKKK.....",
    "....KKKBBAAAAAAAABBBKBBBAAAABBBBBBKKKK......",
    "...KKKBBAAAAAAAABBBKKKBBBBBBBBBBBKKKK.......",
    "..KKKBAAAAAAAABBBBKKKKKKBBBBBBBBKKK.........",
    ".KKKBAAAAAAAABBBBKKK.KKKKKKKKKKKKK..........",
    "KKKBAAAAAAABBBBBKKK....KKKKKKKKKK...........",
    "KKBBBAAAAABBBBBKKK..........................",
    "KKKBBAAAABBBBKKKK...........................",
    ".KKKBBABBBBBKKKK............................",
    "..KKKBBBBBBKKK..............................",
    "...KKBBBBBKKK...............................",
    "...KKKBBBKKK................................",
    "....KKKBKKK.................................",
    ".....KKKKK..................................",
    "......KKK..................................."
  ] };

  const opener5 = { x: 7, y: -2, rows: [
    "............................KKKKKK...........",
    "........................KKKKKKKKKKKKK........",
    "......................KKKKKKKBBBBKKKKKK......",
    ".....................KKKKBBBBAAABBBBKKKK.....",
    "...................KKKKBBBBAACCCCAABBBKKK....",
    "..................KKKKBBACWWWWWWCCCCABBKK....",
    ".................KKKBBACWWWWCCCCCCCCCABKKK...",
    "................KKKBBACWWWWCCCCCCCCCCCABKKK..",
    "................KKBBCCWWWCCCKKKCCCCCCCCABKKK.",
    "...............KKKBCWWWWCCKKKKKKKKKCCCCABBKK.",
    "...............KKBCWWWWCCKKKK.KKKKKKCCCCABKKK",
    "..............KKKACWWCCKKKKKK.....KKKAACCABKK",
    "..............KKBACCCCKKBWWKKK.....KKAAAAABKK",
    "..............KKBACCCCBAAWWWKK.....KKKAAAABKK",
    "..............KKBCCCBAAAAAWWKKK.....KKAAAABKK",
    "..............KKBCCCBBAAAAWWWKKK....KKAAAABKK",
    "..............KKBCCCBBAAAAAWWWKK....KKAAAABKK",
    "..............KKBAACBBBAAAAAWWKKK.KKKKAAABBKK",
    "..............KKBAAAABBBAAAAWWWKKKKKKAAABBBKK",
    "............KKKKBAAAABBBAAAAAWWKKKKAACCABBKKK",
    "...........KKKKBAAAAABBBBAAABBBKKKACCCCBBBKK.",
    "..........KKKBAAAAAAABBBBSSSSSKKAACCCCBBBKKK.",
    ".........KKKBAAAAAAAAAABBBBBBBAAACCCABBBBKK..",
    ".......KKKKBAAAAAAAAAAAAABBBBAACCCCBBBBBKKK..",
    "......KKKKAAAAAAAAAAABAAAAABBACCCCBBBBBKKK...",
    ".....KKKBAAAAAAAAAABBBBBAAAAAACCBBBBBKKKK....",
    "...KKKKBAAAAAAAAAABBKBBBBBBBBBBBBBBBKKKK.....",
    "..KKKKAAAAAAAAAAABBKKKKBBBBBBBBBBBBKKK.......",
    ".KKKBAAAAAAAAAABBBKKKKKKKBBBBBBBBKKKK........",
    "KKKBAAAAAAAAAABBKKKK..KKKKKKKKKKKKKK.........",
    "KKBBBAAAAAAABBBKKKK.....KKKKKKKKKK...........",
    "KKKBBBAAAAABBBKKK............................",
    ".KKKBBAAAABBBKKK.............................",
    "..KKKBBABBBBKKK..............................",
    "...KKBBBBBKKKK...............................",
    "...KKKBBBKKKK................................",
    "....KKKBKKK..................................",
    ".....KKKKK...................................",
    "......KKK...................................."
  ] };

  const grip0 = { x: -1, y: 19, rows: [
    "......................KK........",
    "...................KKKMMK.......",
    "..................KMEETEMK......",
    ".................KMERRMTEMK.....",
    "................KMERPPMMTEMK....",
    "...............KMERPPPPMMTEMK...",
    "..............KMERPIPPPRMMTEMK..",
    ".............KMERPIPPPRRRMMTEMK.",
    "............KMERPIPPPRRRRRMMTEMK",
    "...........KMERPIPPPRRRRRRRMMTMK",
    "..........KMERPPPPPRRRRRRRREMMMK",
    ".........KMRRPPPPPRRRRRRRREEEMK.",
    "........KMRRPWWPPRRRRRRRREEEMMK.",
    ".......KMRRPWWWPRRRRRRRREEEMMK..",
    "......KMRRPWWWPRRRRRRRREEEMMK...",
    ".....KMRRPWWWPRRRRRRRREEEMMK....",
    "....KMRRPWWWPRRRRRRRREEEMMK.....",
    "...KMRRPWWWPRRRRRRRREEEMMK......",
    "..KMRRPWWWPRRRRRRRREEEMMK.......",
    ".KMRRPPWWPRRRRRRRREEEMMK........",
    ".KMRPPPMKMRRRRRRREEEMMK.........",
    ".KRRPPMKKKMRRRRREEEMMK..........",
    "KMERPMKKKKKMRRREEEMMK...........",
    "KMMRRMMKKKMMRREEEMMK............",
    "KMMMRMMMKMMMREEEMMK.............",
    ".KMMRRMMMMMREEEMMK..............",
    ".KMMMRRMMMREEEMMK...............",
    "..KMMMEEEEEEEMMK................",
    "..KMMMMEEEEEMMK.................",
    "...KMMMMMMMMMK..................",
    "....KKMMMMKKK...................",
    "......KKKK......................"
  ] };

  const grip1 = { x: -2, y: 19, rows: [
    "....................KKKKK........",
    "...................KMEEMMK.......",
    "..................KMERRTEMK......",
    ".................KMERPPMTEMK.....",
    "................KMERPPPMMTEMK....",
    "...............KMERPIPPPMMTEMK...",
    "..............KMRRPIPPPRRMMTEMK..",
    ".............KMRRPIPPPRRRRMMTEMK.",
    "............KMRRPIPPPRRRRRRMMTEMK",
    "..........KKMRRPPPPPRRRRRRRRMMTMK",
    ".........KMERRPPPPPRRRRRRRREEMMK.",
    "........KMERPWWPPPRRRRRRRREEEMMK.",
    ".......KMERPWWWPPRRRRRRRREEEMMK..",
    "......KMRRPWWWPPRRRRRRRREEEMMK...",
    ".....KMRRPWWWPRRRRRRRRREEEMMK....",
    "....KMRRPWWWPRRRRRRRRREEEMMK.....",
    "...KMRRPWWWPRRRRRRRRREEEMMK......",
    "..KMRRPWWWPRRRRRRRRREEEMMK.......",
    ".KMRRPPWWPRRRRRRRRREEEMMK........",
    ".KMRPPPMKMRRRRRRREEEEMMK.........",
    ".KRRPPMKKKMRRRRREEEMMMK..........",
    "KMERPMKKKKKMRRREEEMMKK...........",
    "KMMRRMMKKKMMRREEEMMK.............",
    "KMMMRMMMKMMMREEEMMK..............",
    ".KMMRRMMMMMREEEMMK...............",
    ".KMMMRRMMMREEEMMK................",
    "..KMMMEEEEEEEMMK.................",
    "..KMMMMEEEEEMMK..................",
    "...KMMMMMMMMMK...................",
    "....KKMMMMKKK....................",
    "......KKKK......................."
  ] };

  const grip2 = { x: -3, y: 18, rows: [
    ".......................KKK.......",
    "....................KKKMMMK......",
    "...................KMEETEMMK.....",
    "..................KMERRMTEMMK....",
    ".................KMERPPMMTEMK....",
    "...............KKMERPPPPMMTEMK...",
    "..............KMEERPIPPPRMMTEMK..",
    ".............KMERRPIPPPRRRMMTEMK.",
    "............KMERPPIPPPRRRRRMMTEK.",
    "...........KMERPPIPPPRRRRRRRMMTMK",
    "..........KMERPPPPPPRRRRRRRREMMMK",
    ".........KMERPWWPPRRRRRRRRREEEMK.",
    "........KMERPWWWPRRRRRRRRREEEMMK.",
    "......KKMERPWWWPRRRRRRRRREEEMMK..",
    ".....KMERRPWWWPRRRRRRRRREEEMMK...",
    "....KMERPPWWWPRRRRRRRREEEEMMK....",
    "...KMERPPWWWPRRRRRRRREEEMMMK.....",
    "..KMERPPWWWPRRRRRRRREEEMMKK......",
    ".KMERPPPWWRRRRRRRRREEEMMK........",
    ".KMRPPPMKMRRRRRRRREEEMMK.........",
    ".KRRPPMKKKMRRRRRREEEMMK..........",
    "KMERPMKKKKKMRRRREEEMMK...........",
    "KMMRRMMKKKMMRREEEEMMK............",
    "KMMMRMMMKMMMREEEEMMK.............",
    ".KMMRRMMMMMREEEMMMK..............",
    ".KMMMRRMMMREEEMMKK...............",
    "..KMMMEEEEEEEMMK.................",
    "..KMMMMEEEEEMMK..................",
    "...KMMMMMMMMMK...................",
    "....KKMMMMKKK....................",
    "......KKKK......................."
  ] };

  const grip3 = { x: -4, y: 18, rows: [
    ".....................KKKKK........",
    "....................KMEEMMK.......",
    "...................KMERRTEMK......",
    "..................KMERPPMTEMK.....",
    "................KKMRRPPPMMTEMK....",
    "...............KMERRPIPPPMMTEMK...",
    "..............KMERRPIPPPRRMMTEMK..",
    ".............KMERPPIPPPRRRRMMTEMK.",
    "............KMERPPIPPPRRRRRRMMTEMK",
    "...........KMRRPPPPPPRRRRRRRRMMTMK",
    "..........KMRRPPPPPRRRRRRRRREEMMK.",
    ".........KMRRPWWPPRRRRRRRRREEEMMK.",
    ".......KKMRRPWWWPRRRRRRRRREEEMMK..",
    "......KMERRPWWWPRRRRRRRREEEEMMK...",
    ".....KMRRPWWWWPRRRRRRRREEEEMMK....",
    "....KMRRPWWWWPRRRRRRRREEEMMMK.....",
    "...KMRRPWWWPPRRRRRRRREEEMMMK......",
    "..KMRRPPWWPRRRRRRRRREEEMMKK.......",
    "..KERPPMKMRRRRRRRREEEEMMK.........",
    ".KMRRPMKKKMRRRRRREEEEMMK..........",
    ".KERRMKKKKKMRRRREEEMMMK...........",
    "KMMERMMKKKMMRRREEEMMMK............",
    "KMMMRMMMKMMMRREEEMMMK.............",
    ".KMMMRMMMMMREEEEMMMK..............",
    ".KMMMRRMMMREEEEMMMK...............",
    "..KMMMEEEEEEEMMMKK................",
    "..KMMMMEEEEEMMMK..................",
    "...KMMMMMMMMMMK...................",
    "....KKMMMMMMMK....................",
    "......KKKKKKK....................."
  ] };

  const grip4 = { x: -4, y: 17, rows: [
    "........................KK.......",
    ".....................KKKMMK......",
    "...................KKMEETEMK.....",
    "..................KMMERRMTEMK....",
    ".................KMERRPPMMTMK....",
    "...............KKMERRPPPPMTEMK...",
    "..............KMMERPPIPPPMMTEMK..",
    ".............KMMRRPIIPPPRRMMTEMK.",
    "...........KKMERRIIPPPPRRRRMMTMK.",
    "..........KMMERPPPPPPRRRRRRRMTEMK",
    ".........KMMRRPPPPPPRRRRRRRRMMTMK",
    ".......KKMERRPWWPPPRRRRRRRRREMMMK",
    "......KMMRRRWWWWPRRRRRRRRRREEEMK.",
    ".....KMMRRPWWWWPRRRRRRRRREEEEMMK.",
    "...KKMMRRPWWWPPRRRRRRRRREEEEMMK..",
    "..KMMRRRWWWWPPRRRRRRRRREEEMMMK...",
    ".KMMRRPWWWWPRRRRRRRRREEEEMMKK....",
    ".KMRRPPWWPPRRRRRRRRREEEEMMK......",
    ".KRRPPPMKMRRRRRRRRREEEEMMK.......",
    "KMRRPPMKKKMRRRRRREEEEMMMK........",
    "KMMRPMKKKKKMRRRREEEEMMKK.........",
    "KMMRRMMKKKMMRREEEEEMMK...........",
    "KMMRRMMMKMMMREEEEMMMK............",
    ".KMMRRMMMMMREEEEMMKK.............",
    ".KMMRRRMMMEEEEEMMK...............",
    ".KMMMEEEEEEEEEMMK................",
    ".KMMMMEEEEEEMMMK.................",
    "..KMMMMMEEEMMKK..................",
    "...KKMMMMMMMK....................",
    ".....KKKKKKK....................."
  ] };

  const grip5 = { x: -5, y: 17, rows: [
    "......................KKKKK.......",
    "....................KKMEEMMK......",
    "...................KMEERRTEMK.....",
    "..................KMERRPPMTEMK....",
    "................KKMERPPPPMMTMK....",
    "...............KMEERPIPPPPMTMMK...",
    ".............KKMERRPIPPPPRRMTMMK..",
    "............KMEERPPIPPPRRRRRMTEMK.",
    "..........KKMEERPPIPPPRRRRRRMMTMK.",
    ".........KMEERRPPPPPPRRRRRRRRMTMMK",
    "........KMEERPWWPPPRRRRRRRRRREMTMK",
    "......KKMERRPWWWPPRRRRRRRRRREEMMK.",
    ".....KMEERRPWWWPPRRRRRRRRREEEMMMK.",
    "...KKMEERPWWWWPRRRRRRRRRREEEMMMK..",
    "..KMEERRPWWWWPRRRRRRRRREEEMMMMK...",
    ".KMEERRPWWWPPRRRRRRRRREEEMMMKK....",
    ".KMRRPPPWWPRRRRRRRRREEEEMMMK......",
    ".KRRPPPMKMRRRRRRRRREEEEMMMK.......",
    "KMRRPPMKKKMRRRRRRREEEMMMKK........",
    "KMMRPMKKKKKMRRRREEEEMMMK..........",
    "KMMRRMMKKKMMRRREEEEMMMK...........",
    "KMMRRMMMKMMMREEEEMMMKK............",
    ".KMMRRMMMMMREEEEMMMK..............",
    ".KMMRRRMMMEEEEEMMMK...............",
    ".KMMMEEEEEEEEEMMKK................",
    "..KMMMEEEEEEMMMK..................",
    "...KMMMMEEEMMMK...................",
    "....KKMMMMMMKK....................",
    "......KKKKKK......................"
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const pry = pulse(t, 5, 16, 22, 32) + .26 * pulse(t, 33, 36, 36, 42);
    const lift = Math.round(5 * pry);
    paint([opener0, opener1, opener2, opener3, opener4, opener5][lift]);
    paint([grip0, grip1, grip2, grip3, grip4, grip5][lift]);
    if (t >= 18 && t <= 29) shine(27 + (t - 18), Math.max(3, 10 - (t - 18)), t < 26 ? 2 : 1);
    return canvas;
  };
})();
return bottleopener_16bit;
},
function(){
const clothespin_16bit = (() => {
  // 洗濯ばさみ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const back0 = { x: -1, y: 0, rows: [
    ".......................................KK.....",
    "....................................KKKbbK....",
    "...................................KbbccbbK...",
    "..................................KbcdddcbbK..",
    ".................................KbcdddcccbbK.",
    "................................KbcdddcccccbbK",
    "...............................KbcWddcccccbbK.",
    "..............................KbcWddcccccbbK..",
    ".............................KbcWdddbbccbbK...",
    "............................KbcWdddbbbbbbK....",
    "...........................KbcWdddKKKKbbK.....",
    "..........................KbcWdddK....KK......",
    ".........................KbcWdddbK............",
    "........................KbdWdddbbK............",
    ".......................KbdWdddbbbK............",
    "......................KbdWdddbbbbbK...........",
    ".....................KbdddddbbbbbbK...........",
    "....................KbddddddbbbbbK............",
    "...................KbddddddbbbbbK.............",
    "..................KbddddddbbbbbK..............",
    ".................KbddddddbbbbbK...............",
    "...............KKbddddddbbbbbK................",
    ".............KKbbddddddbbbbbK.................",
    "...........KKbbddddddbbbbbbK..................",
    "..........KbbbddddddbbbbbbK...................",
    "........KKbbddnndddbbbbbbK....................",
    "......KKbbbdnnnndbbbbbbKK.....................",
    "....KKbbbdbnnnndbbbbbKK.......................",
    "...KbbbddnnbndbbbbbbK.........................",
    "..KbbbdbnnndbbbbbbKK..........................",
    ".KbbdnnnbndbbbbbKK............................",
    ".KbdbnnndbbbbbbK..............................",
    "KbccnbdddbbbbKK...............................",
    ".KbcccbbbbbbK.................................",
    ".KbbcbbbbbKK..................................",
    "..KbbbbbKK....................................",
    "..KbbbbK......................................",
    "...KbKK.......................................",
    "....K........................................."
  ] };

  const back1 = { x: -1, y: -1, rows: [
    "......................................KK.....",
    "...................................KKKbbK....",
    "..................................KbbccbbK...",
    ".................................KbcdddcbbK..",
    "................................KbcdddcccbbK.",
    "...............................KbcdddcccccbbK",
    "..............................KbcddddccccbbK.",
    "..............................KcdWddccccbbK..",
    ".............................KcdWddbbccbbK...",
    "............................KbdWddbbbbbbK....",
    "...........................KbdWddbbKKbbK.....",
    "..........................KbdWdddKK..KK......",
    ".........................KbddWddK............",
    "........................KbcdWddbK............",
    ".......................KbcdWddbbK............",
    "......................KbcdWddbbbK............",
    ".....................KbcdWdddbbbbK...........",
    ".....................KcdddddbbbbbbK..........",
    "....................KcdddddbbbbbbK...........",
    "...................KbdddddbbbbbbK............",
    "..................KbddddddbbbbbK.............",
    ".................KbddddddbbbbbK..............",
    "...............KKbddddddbbbbbK...............",
    "..............KbbddddddbbbbbK................",
    "............KKbdddddddbbbbbK.................",
    "...........KbbddddddbbbbbbK..................",
    ".........KKbbdnndddbbbbbbK...................",
    ".......KKbbdnnnnddbbbbbKK....................",
    "......KbbbdnnnndbbbbbKK......................",
    "....KKbbddbnnddbbbbbK........................",
    "...KbbbdnnnbddbbbbKK.........................",
    "..KbbbdbnnndbbbbKK...........................",
    ".KbbdnnnbddbbbbK.............................",
    ".KbdbnnndbbbbbK..............................",
    "KbccnbddbbbbKK...............................",
    ".KbcccbbbbbK.................................",
    "..KbcbbbbbK..................................",
    "..KbbbbbbK...................................",
    "...KbbbKK....................................",
    "....KbK......................................",
    ".....K......................................."
  ] };

  const back2 = { x: 0, y: -1, rows: [
    "....................................KK.....",
    ".................................KKKbbK....",
    "................................KbbccbbKK..",
    "...............................KbcdddccbbK.",
    "..............................KbcdddccccbbK",
    "..............................KcdddccccbbK.",
    ".............................KbWdddccccbK..",
    "............................KbWdddccccbbK..",
    "...........................KbWdddbbccbbK...",
    "..........................KbcWddbbbbbbK....",
    "..........................KcWdddKKKbbK.....",
    ".........................KcWdddK...KK......",
    "........................KbWdddbK...........",
    ".......................KbWdddbbK...........",
    "......................KbcWdddbbK...........",
    ".....................KbcWdddbbbbK..........",
    ".....................KcWdddbbbbbK..........",
    "....................KbdddddbbbbK...........",
    "...................KbdddddbbbbK............",
    "..................KbdddddbbbbbK............",
    ".................KbdddddbbbbbK.............",
    ".................KcdddddbbbbK..............",
    "................KcdddddbbbbK...............",
    "..............KKbdddddbbbbbK...............",
    ".............KbbdddddbbbbbK................",
    "...........KKbbdddddbbbbbK.................",
    "..........KbbddddddbbbbbK..................",
    "........KKbbdnnddbbbbbbK...................",
    "......KKbbbdnnndbbbbbKK....................",
    ".....KbbbbnnnndbbbbbK......................",
    "...KKbbbdnbnndbbbbbK.......................",
    "..KbbbbdnnnbdbbbbKK........................",
    ".KbbbdbbnnddbbbbK..........................",
    ".KbbdnnnbbdbbbbK...........................",
    "KbbdbnnddbbbbKK............................",
    "KbccnbddbbbbK..............................",
    ".KbcccbbbbbK...............................",
    ".KbbcbbbbKK................................",
    "..KbbbbbK..................................",
    "..KbbbbK...................................",
    "...KbKK....................................",
    "....K......................................"
  ] };

  const back3 = { x: 0, y: -2, rows: [
    "...................................K......",
    ".................................KKbKK....",
    "................................KbbcbbKK..",
    "...............................KbdddcbbbK.",
    "..............................KbdddcccbbbK",
    ".............................KbddddccccbK.",
    ".............................KcdddccccbbK.",
    "............................KbWddccccbbK..",
    "...........................KbWdddbccbbK...",
    "..........................KbdWddbbbbbbK...",
    ".........................KbcWddbbKKbbK....",
    ".........................KbWddbKK..KK.....",
    "........................KbdWddK...........",
    ".......................KbdWddbK...........",
    "......................KbcWddbbK...........",
    ".....................KbbWdddbbK...........",
    "....................KbbdWddbbbbK..........",
    "....................KbdWddbbbbbbK.........",
    "...................KbdddddbbbbbK..........",
    "..................KbcddddbbbbbK...........",
    ".................KbbddddbbbbbbK...........",
    "................KbbddddbbbbbbK............",
    "................KbdddddbbbbbK.............",
    "...............KbcddddbbbbbK..............",
    "..............KbbddddbbbbbbK..............",
    ".............KbbddddbbbbbbK...............",
    "...........KKbbddddbbbbbbK................",
    "..........KbbbddddbbbbbbK.................",
    ".........KbbdnnddbbbbbbK..................",
    "........KbbdnnndbbbbbKK...................",
    ".......KbbdnnndbbbbbK.....................",
    ".....KKbbbnnndbbbbbK......................",
    "....KbbbnnbbdbbbbKK.......................",
    "...KbbdbnnndbbbbK.........................",
    "..KbbdnnbddbbbbK..........................",
    ".KbbdnnndbbbbbK...........................",
    ".KbdbnnddbbbbK............................",
    "KbccnbddbbbbK.............................",
    ".KbcccbbbbbK..............................",
    "..KbcbbbbKK...............................",
    "..KbbbbbK.................................",
    "...KbbbK..................................",
    "....KbK...................................",
    ".....K...................................."
  ] };

  const back4 = { x: 1, y: -3, rows: [
    ".................................K......",
    "...............................KKbK.....",
    ".............................KKbbbbKK...",
    "............................KbbbcbbbbK..",
    "...........................KbbcdddcbbbK.",
    "...........................KbcdddccccbbK",
    "..........................KbbcdddcccbbK.",
    ".........................KbbWdddcccbbK..",
    ".........................KbWdddcccbbbK..",
    "........................KbbWdddbbbbbK...",
    ".......................KbbWdddbbbbbK....",
    ".......................KbWdddKKKKKK.....",
    "......................KbbWddbK..........",
    ".....................KbbWdddK...........",
    ".....................KbcWddbK...........",
    "....................KbbWddbbbK..........",
    "...................KbbWdddbbbK..........",
    "..................KbbcWddbbbbbK.........",
    "..................KbbWdddbbbbK..........",
    ".................KbbddddbbbbbK..........",
    "................KbbddddbbbbbK...........",
    "................KbbddddbbbbbK...........",
    "...............KbbddddbbbbbK............",
    "..............KbbdddddbbbbK.............",
    "..............KbdddddbbbbbK.............",
    ".............KbbddddbbbbbK..............",
    "............KbbddddbbbbbbK..............",
    "...........KbbddddbbbbbbK...............",
    "..........KbbddddbbbbbbK................",
    ".........KbbddddbbbbbbK.................",
    ".......KKbbdnndcbbbbbK..................",
    "......KbbbdnnncbbbbbK...................",
    ".....KbbbdnnndbbbbKK....................",
    "....KbbbdbnndbbbbK......................",
    "...KbbbdnnbbbbbbK.......................",
    "..KbbbbnnndbbbbK........................",
    ".KbbbdnbndbbbbK.........................",
    ".KbbdnnnbbbbbK..........................",
    "KbbdbnndbbbbK...........................",
    "KbccnbbbbbbK............................",
    ".KbcccbbbbK.............................",
    "..KbcbbbbK..............................",
    "..KbbbbbK...............................",
    "...KbbbK................................",
    "....KbK.................................",
    ".....K.................................."
  ] };

  const back5 = { x: 1, y: -3, rows: [
    "................................K......",
    "..............................KKbKK....",
    "............................KKbcbbbKK..",
    "...........................KbccdccbbbK.",
    "..........................KbcdddccccbbK",
    "..........................KcdddcccccbK.",
    ".........................KbcdddccccbbK.",
    ".........................KcWddcccccbK..",
    "........................KbWdddccccbK...",
    ".......................KbcWddbbbbbbK...",
    ".......................KbWdddbKKbbK....",
    "......................KbdWddKK..KK.....",
    "......................KcWdddK..........",
    ".....................KbdWddK...........",
    "....................KbdWdddbK..........",
    "....................KbdWddbbK..........",
    "...................KbdWdddbbbK.........",
    "..................KbcdWddbbbbbK........",
    "..................KbdWdddbbbbK.........",
    ".................KbdddddbbbbbK.........",
    ".................KbddddbbbbbK..........",
    "................KbdddddbbbbbK..........",
    "...............KbdddddbbbbbK...........",
    "...............KbdddddbbbbK............",
    "..............KbdddddbbbbbK............",
    "..............KdddddbbbbbK.............",
    ".............KbddddbbbbbbK.............",
    "............KbddddbbbbbbK..............",
    "...........KbdddddbbbbbK...............",
    "..........KbdddddbbbbbK................",
    ".........KbdnnddbbbbbK.................",
    "........KbdnnndbbbbbK..................",
    ".......KbdnnndbbbbKK...................",
    "......KbbbnndbbbbK.....................",
    ".....KbbnnbdbbbbK......................",
    "....KbbdnndbbbbK.......................",
    "...KbbbbnndbbbK........................",
    "..KbbdnnbbbbbK.........................",
    ".KbbdnnndbbbK..........................",
    ".KbdbnndbbbK...........................",
    "KbccnbbbbbK............................",
    ".KbbccbbbK.............................",
    "..KbbbbbK..............................",
    "...KbbbK...............................",
    "....KbK................................",
    ".....K................................."
  ] };

  const front0 = { x: 10, y: 4, rows: [
    ".................................K.....",
    "................................KaK....",
    "...............................KaaaK...",
    "..............................KaadaaK..",
    ".............................KaadWdaaK.",
    "............................KaabWdddaaK",
    "...........................KaabddddbbaK",
    "............................KadddddbbaK",
    "............................KaadddbbaaK",
    "............................KaadddbbaaK",
    "............................KaabdbbaaK.",
    "......................K.....KabbbbaaK..",
    ".....................KaKKKKKaabbbaaK...",
    "....................KacaaaaaaabbaaK....",
    "...................KaccccaaabbbaaK.....",
    "..................KaccdccccbbbaaK......",
    ".................KaccdddccbbbaaK.......",
    "................KaacdddccbbbaaK........",
    "...............KaacdddccbbbaaK.........",
    "..............KaacdddccbbbaaK..........",
    ".............KaacdddccbbbaaK...........",
    "............KaaccdddcbbbaaK............",
    "............KaccdddcbbbaaK.............",
    "...........KaacdddcbbbaaK..............",
    "..........KaacdddcbbbaaK...............",
    "..........KacdddbbbbaaK................",
    ".........KacdddbbbbaaK.................",
    "........KacdddcbbbaaK..................",
    "........KaddddbbbaaK...................",
    ".......KacnndcbbaaK....................",
    ".......KannndbbbaK.....................",
    "......KacnndcbbaaK.....................",
    ".....KacbnncbbbaK......................",
    ".....KadnbbcbbaaK......................",
    "....KacnnncbbbaK.......................",
    "....KabnndcbbaaK.......................",
    "...KadnbbcbbaaK........................",
    "..KacnnncbbbaK.........................",
    "..KabnndcbbaaK.........................",
    ".KacnbbccbbaK..........................",
    ".KadnndbbbaaK..........................",
    "KaccddccbbaK...........................",
    "KaabcccbbaaK...........................",
    ".KaabbbbaaK............................",
    ".KaaabaaaK.............................",
    "..KKaaaKK..............................",
    "....KKK................................"
  ] };

  const front1 = { x: 9, y: 5, rows: [
    "...................................K.....",
    "..................................KaK....",
    ".................................KaaaK...",
    "................................KaadaaK..",
    "...............................KaadWdaaK.",
    "..............................KaabWdddaaK",
    ".............................KaabddddbbaK",
    "..............................KadddddbbaK",
    "..............................KaadddbbaaK",
    "..............................KaadddbbaaK",
    ".......................K.....KaabbdbbaaK.",
    "......................KaK....KaabbbbaaK..",
    ".....................KacaKKKKaabbbbaaK...",
    "....................KacccaaaaaabbbaaK....",
    "...................KaccdcccaabbbbaaK.....",
    "..................KaccdddcccbbbaaKK......",
    ".................KaacdddcccbbbaaK........",
    "................KaacdddcccbbbaaK.........",
    "...............KaacdddcccbbbaaK..........",
    "..............KaacdddccbbbbaaK...........",
    ".............KaaccdddcbbbbaaK............",
    ".............KaccdddcbbbbaaK.............",
    "............KaacdddcbbbbaaK..............",
    "...........KaacdddcbbbbaaK...............",
    "...........KacdddbbbbaaKK................",
    "..........KacdddbbbbaaK..................",
    ".........KacdddbbbbaaK...................",
    ".........KaddddbbbaaK....................",
    "........KacnndbbbaaK.....................",
    ".......KacnnncbbbaK......................",
    "......KacdnndbbbaaK......................",
    "......KabnnncbbaaK.......................",
    ".....KacnbbcbbbaK........................",
    "....KacdnndbbbaaK........................",
    "....KabnnncbbbaK.........................",
    "...KadnbbcbbbaaK.........................",
    "..KacnnndbbbaaK..........................",
    ".KacbnndcbbbaK...........................",
    ".KadnbbccbbaaK...........................",
    "KaccnndbbbaaK............................",
    "KaaccdccbbaK.............................",
    ".KaabccbbaaK.............................",
    ".KaabbbbaaK..............................",
    "..KaabaaaK...............................",
    "...KKaaKK................................",
    ".....KK.................................."
  ] };

  const front2 = { x: 8, y: 6, rows: [
    ".....................................K....",
    "....................................KaK...",
    "...................................KaaaK..",
    ".................................KKaadaaK.",
    "................................KaaadWdaK.",
    "...............................KaabWWddaaK",
    "..............................KaabddddbbaK",
    "...............................KadddddbbaK",
    "...............................KaadddbbaaK",
    "...............................KaadddbbaaK",
    ".........................K.....KaabdbbaaK.",
    "........................KaKKKKKKabbbbaaK..",
    "......................KKacaaaaaaabbaaKK...",
    ".....................KaaccccaaaabbaaK.....",
    "....................KaaccdccccbbbaaK......",
    "..................KKaaccddcccbbbaaK.......",
    ".................KaaaccddcccbbaaaK........",
    "................KaaacdddcccbbaaKK.........",
    "...............KaaacdddcccbbaaK...........",
    "..............KaaacdddccbbbaaK............",
    "..............KaacdddccbbbaaK.............",
    ".............KaacdddccbbaaKK..............",
    "............KaaddddccbbaaK................",
    "............KaddddcbbbaaK.................",
    "...........KaddddbbbbaaK..................",
    "..........KaddddbbbaaaK...................",
    ".........KaddddcbbaaKK....................",
    ".........KannddbbaaK......................",
    "........KannndbbbaK.......................",
    ".......KabnndcbbaaK.......................",
    "......KadnbdcbbaaK........................",
    "......KannnbbbbaK.........................",
    ".....KabnndcbbaaK.........................",
    "....KannbdcbbaaK..........................",
    "...KadnnbcbbaaaK..........................",
    "..KabnnncbbbaaK...........................",
    "..KanbbdcbbaaK............................",
    ".KadnndbbbaaaK............................",
    "KaccddccbbaaK.............................",
    "KaabcccbbaaK..............................",
    ".KaabbbbaaaK..............................",
    ".KaaabaaaaK...............................",
    "..KKaaaaKK................................",
    "....KKKK.................................."
  ] };

  const front3 = { x: 7, y: 7, rows: [
    ".......................................K....",
    ".....................................KKaK...",
    "....................................KaaaaK..",
    "..................................KKaadaaK..",
    ".................................KaaadWdaaK.",
    "................................KaaabWdddaK.",
    ".................................KabddddbbaK",
    ".................................KaddddbbaaK",
    ".................................KaddddbbaaK",
    "..........................K.....KaaaddbbaaK.",
    ".........................KaK....KaabdbbaaaK.",
    ".......................KKacaKKKKaaabbbaaaK..",
    "......................KaacccaaaaaabbaaaKK...",
    ".....................KaaccdcccaaabbaaaK.....",
    "...................KKaaccdddcccbbbaaaK......",
    "..................KaaaccdddcccbbaaaKK.......",
    ".................KaaacddddcccbbaaaK.........",
    "................KaaccdddcccbbbaaaK..........",
    "...............KaaccdddcccbbaaaKK...........",
    "..............KaaccdddcccbbaaaK.............",
    "..............KaccdddccbbbaaKK..............",
    ".............KacddddccbbaaaK................",
    "............KacdddccbbbaaaK.................",
    "...........KacdddcbbbbaaKK..................",
    "..........KacdddbbbbaaaK....................",
    ".........KacnndcbbbaaaK.....................",
    "........KacnnndbbbaaKK......................",
    "........KadnndbbbaaK........................",
    ".......KabnnncbbbaK.........................",
    "......KadnbncbbbaaK.........................",
    ".....KacdnnbbbbaaK..........................",
    "....KacbnnncbbaaK...........................",
    "...KacdnbbcbbbaK............................",
    "...KadnnncbbbaaK............................",
    "..KadbnnccbbaaK.............................",
    ".KaddnbncbbaaK..............................",
    "KaccdnnbbbbaK...............................",
    "KaaccdccbbaaK...............................",
    ".KaabccbbaaK................................",
    ".KaabbbbaaK.................................",
    "..KaabaaaK..................................",
    "...KKaaKK...................................",
    ".....KK....................................."
  ] };

  const front4 = { x: 6, y: 8, rows: [
    "........................................K.....",
    ".......................................KaK....",
    ".....................................KKaaaK...",
    "....................................KaaadaaK..",
    "...................................KaaadWdaK..",
    "..................................KaaadWdddaK.",
    "..................................KaadddddbaaK",
    "..................................KadddddbbaaK",
    "..................................KaaddddbbaaK",
    "............................K.....KaadddbbaaK.",
    "..........................KKaKK..KKabbdbbaaaK.",
    "........................KKacaaaKKaaabbbaaaaK..",
    ".......................KaacccaaaaaabbbaaaKK...",
    ".....................KKaaccdcccaabbbaaaaK.....",
    "...................KKaacccdddcccbbbaaaKK......",
    "..................KaaaccddddcccbbaaaaK........",
    ".................KaaaccdddcccbbbaaaKK.........",
    "................KaaaccdddcccbbbaaaK...........",
    "...............KaaacddddccbbbaaaKK............",
    "..............KaaccdddccbbbbaaaK..............",
    ".............KaaccdddccbbbaaaKK...............",
    "............KaacddddcbbbbaaaK.................",
    "...........KaacdddcbbbbaaaKK..................",
    "..........KaacdddbbbbbaaaK....................",
    ".........KaacnndbbbbaaaKK.....................",
    "........KaacnnncbbbaaaK.......................",
    ".......KaacnnncbbbaaKK........................",
    "......KaacbnncbbbaaK..........................",
    "......KacnnbbbbbbaK...........................",
    ".....KabcnndcbbbaaK...........................",
    "....KaacbnncbbbaaK............................",
    "...KaacnnbcbbbaaK.............................",
    "..KaabnnncbbbaaK..............................",
    ".KaacnbncbbbaaK...............................",
    "KaacdnbccbbbaK................................",
    "KacccdcbbbbaaK................................",
    ".KabcccbbbaaK.................................",
    ".KaabbbbbaaK..................................",
    "..KaabbaaaK...................................",
    "...KKaaaKK....................................",
    ".....KKK......................................"
  ] };

  const front5 = { x: 6, y: 9, rows: [
    ".........................................K....",
    ".......................................KKaK...",
    "......................................KaaaaK..",
    "....................................KKaaadaK..",
    "...................................KaaabWdbaK.",
    "..................................KaabdWdddaK.",
    "...................................KaddddddbaK",
    "...................................KadddddbbaK",
    "............................K......KaadddbbaaK",
    "..........................KKaK....KaabddbbbaK.",
    "........................KKaacaKK..KaabdbbbaaK.",
    ".......................KaaccccaaKKaabbbbbaaK..",
    ".....................KKaaccdcccaaabbbbbaaKK...",
    "...................KKaaacddddcccbbbbbaaaK.....",
    "..................KaaaccdddddccbbbbbaaKK......",
    ".................KaaacddddddcbbbbbaaKK........",
    "................KaaccdddddccbbbbaaaK..........",
    "...............KaaccdddddcbbbbbaaKK...........",
    "..............KaacdddddcbbbbbaaaK.............",
    ".............KaccddddccbbbbbaaKK..............",
    "............KacdddddcbbbbbaaKK................",
    "...........KacddddcbbbbbaaaK..................",
    "..........KacddddbbbbbbaaKK...................",
    ".........KacnnddbbbbbaaaK.....................",
    "........KacnnndbbbbaaaKK......................",
    ".......KacbnndcbbbaaKK........................",
    "......KacnnbdcbbbaaK..........................",
    "......KannnbcbbbaaK...........................",
    ".....KabnndcbbbaaK............................",
    "....KannbdcbbbaaK.............................",
    "...KbnnnbcbbbaaK..............................",
    "..KanbndcbbbaaK...............................",
    ".KadnnbccbbaaK................................",
    "KaccddcbbbaaK.................................",
    "KaacdccbbaaK..................................",
    "KaabbcbbaaK...................................",
    "KaaabbaaaK....................................",
    ".KaaaaaaK.....................................",
    "..KKaaKK......................................",
    "....KK........................................"
  ] };

  const coil = { x: 12, y: 18, rows: [
    ".........KKKKK.....",
    ".......KKBBBBBK....",
    "......KACCCAAABK...",
    ".....KACCCCCAAABK..",
    ".....KCCWWKKKAABBK.",
    "....KAACWKKDKKAABK.",
    "....KAAAKKDDDKKABDK",
    "....KAAAKDDDDDKABDK",
    "..KKADAAKBDDDBKBBDK",
    ".KAAAAAAAKBDBKABDK.",
    "KAAAADDAAAKBKABDDK.",
    "KAADDDKDDBBBBBDDK..",
    "KDDDKK.KDDDDDDDK...",
    ".KKK....KADDDKK....",
    "........KAADDK.....",
    ".......KAAADK......",
    ".......KAADDK......",
    "......KAAADK.......",
    "......KAADDK.......",
    "......KDDDK........",
    ".......KKK........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open = pulse(t, 5, 14, 22, 27);
    const k = Math.round(5 * open);
    paint([back0, back1, back2, back3, back4, back5][k]);
    paint([front0, front1, front2, front3, front4, front5][k]);
    paint(coil);
    return canvas;
  };
})();
return clothespin_16bit;
},
function(){
const nailclipper_16bit = (() => {
  // 爪切り　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const bottom = { x: -2, y: 8, rows: [
    ".......................................KKKKKKK........",
    "......................................KKKKKKKKK.......",
    "......................................KKBBBBBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    "......................................KKBAABBKK.......",
    ".....KKKKKKKK.........................KKBAABBKK.......",
    "....KKKKKKKKKKKKKKKKKKKK..............KKBAABBKKKKKKKK.",
    "...KKKDDDDDDKKKKKKKKKKKKKKKKKKKKKKK...KKBAABBKKKKKKKKK",
    "..KKKDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKBAABBKKKDDDDKK",
    ".KKKDDDAAAAAAAAAADDDDDDDDDDDDDDDDDKKKKKKBAABBDDDDAADKK",
    "KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDDDBAABBAAAAAADKK",
    "KKDDAACWWWWWWWWWWWCCCCCCCCCCCCCAAAAAAAAABAABBAAAASSDKK",
    "KKKDDACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAABBBBBSSSSSDDKK",
    ".KKDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSSSSSDDDKKK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSSSDDKKKK..",
    "...KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const top0 = { x: -1, y: 12, rows: [
    ".........................................KKKKK......",
    ".................................KKKKKKKKBBBBBKK....",
    ".............................KKKKBBBAAAAACCCABBBKK..",
    ".........................KKKKBBBAAACCCCCCAAAAAABBBK.",
    ".....................KKKKBBBWWWWCCCAAAAAAAAAAAAAABK.",
    "................KKKKKBBBWWWWWWWWAABBBBBBBBBBBBBBBBBK",
    "............KKKKBBBBWWWWWWWWWABBBBBBBBBBBKKKKBBBBBBK",
    "........KKKKBBBBWWWWWWWWWAABBBBBBBBKKKKKK....KKKKKK.",
    ".....KKKBBBBWWWWWWWWWAAABBBBBBBKKKK.................",
    "....KBBBWWWWWWWWWAAABBBBBBBBKKK.....................",
    "...KBWWWWWWWWAAAABBBBBBBBKKK........................",
    "..KAAWWWWAAAAABBBBBBBBKKK...........................",
    ".KAAAAAAAABBBBBBBBKKKK..............................",
    "KBBBBBBBBBBBBBBKKK..................................",
    ".KKBBBBBBBBBKKK.....................................",
    "...KKKBBBKKK........................................",
    "......KKK..........................................."
  ] };

  const top1 = { x: -1, y: 13, rows: [
    ".........................................KKKKK......",
    ".................................KKKKKKKKBBBBBKK....",
    "............................KKKKKBBAAAAAACCCABBBKK..",
    ".......................KKKKKBBBAAAACCCCCCAAAAAABBBK.",
    "..................KKKKKBBBAAWWWWCCCAAAAAAAAAAAAAABK.",
    ".............KKKKKBBBBAWWWWWWWWWAABBBBBBBBBBBBBBBBBK",
    "........KKKKKBBBBAWWWWWWWWWWWABBBBBBBBBBBKKKKBBBBBBK",
    ".....KKKBBBBAWWWWWWWWWWWAABBBBBBBBBKKKKKK....KKKKKK.",
    "....KBBBWWWWWWWWWWWAAABBBBBBBBBKKKK.................",
    "...KBWWWWWWWWWAAAABBBBBBBBBKKKK.....................",
    "..KAAWWWWAAAAABBBBBBBBBBKKK.........................",
    ".KAAAAAAAABBBBBBBBBBKKKK............................",
    "KBBBBBBBBBBBBBBBKKKK................................",
    ".KKBBBBBBBBBBKKK....................................",
    "...KKKBBBKKKK.......................................",
    "......KKK..........................................."
  ] };

  const top2 = { x: -1, y: 14, rows: [
    ".........................................KKKKK......",
    ".................................KKKKKKKKBBBBBK.....",
    "...........................KKKKKKBBAAAAAACCCABBKK...",
    ".....................KKKKKKBBBAAAAACCCCCCAAAAAABBK..",
    "...............KKKKKKBBBAAAWWWWWCCCAAAAAAAAAAAAAABK.",
    ".........KKKKKKBBBBAAWWWWWWWWWWWABBBBBBBBBBBBBBBBBK.",
    ".....KKKKBBBBBAWWWWWWWWWWWWWABBBBBBBBBBBBKKKKBBBBBBK",
    "....KBBBAWWWWWWWWWWWWWAABBBBBBBBBBBKKKKKK....KKKKBBK",
    "...KBWWWWWWWWWWWAAAABBBBBBBBBBKKKKK..............KK.",
    "..KAAWWWWWAAAAABBBBBBBBBBBKKKK......................",
    ".KAAAAAAAAABBBBBBBBBBBKKKK..........................",
    "KBBBBBBBBBBBBBBBBBKKKK..............................",
    ".KKBBBBBBBBBBBKKKK..................................",
    "...KKKBBBBKKKK......................................",
    "......KKKK.........................................."
  ] };

  const top3 = { x: -1, y: 15, rows: [
    ".........................................KKKKK......",
    "................................KKKKKKKKKBBBBBK.....",
    "........................KKKKKKKKBBAAAACCCCCCABBKK...",
    ".................KKKKKKKBBBWWWWWCCCCCCAAAAAAAABBBK..",
    ".........KKKKKKKKBBBBWWWWWWWWWWWAAAAAAAAAAAAAAAABBK.",
    ".....KKKKBBBBBBWWWWWWWWWWWWWAAAAABBBBBBBBBBBBBBAABK.",
    "....KBBBBWWWWWWWWWWWWWAAAAAAABBBBBBBBBKKKKKKBBBBBBBK",
    "...KBWWWWWWWWWWWAAAAAAAABBBBBBKKKKKKKK......KKBBBBBK",
    "..KAAWWWWWAAAAAAAAAABBBBBBKKKK................KKKKK.",
    ".KAAAAAAAAAAAAABBBBBBBKKKK..........................",
    "KBBBBAAAAAABBBBBBBKKKK..............................",
    ".KKBBBBBBBBBBBKKKK..................................",
    "...KKKBBBBKKKK......................................",
    "......KKKK.........................................."
  ] };

  const top4 = { x: -1, y: 17, rows: [
    "...............................KKKKKKKKKKKKKKK......",
    ".....................KKKKKKKKKKBBBAAAACCCCCCBBKK....",
    "...........KKKKKKKKKKBBBBBWWWWWWCCCCCCAAAAAAABBBKK..",
    ".....KKKKKKBBBBBBBWWWWWWWWWWWWWWAAAAAAAAAAAAAAABBBK.",
    "....KBBBBBWWWWWWWWWWWWWWWWWAAAAAABBBBBBBAAAAAAAAABK.",
    "...KBWWWWWWWWWWWWWWAAAAAAAABBBBBBBBBBBKKKKKKBBBBBBBK",
    "..KAAWWWWWWAAAAAAAAAAABBBBBBBBKKKKKKKK......KKBBBBBK",
    ".KAAAAAAAAAAAAAAABBBBBBBBBKKKK................KKKKK.",
    "KBBBBAAAAAABBBBBBBBBBBKKKK..........................",
    ".KBBBBBBBBBBBBBBBBKKKK..............................",
    "..KKBBBBBBBBBBKKKK..................................",
    "....KKBBBBKKKK......................................",
    "......KKKK.........................................."
  ] };

  const lever0 = { x: -1, y: 0, rows: [
    "...KKKKKKK....................................",
    "..KDDCCCCCKKKKK...............................",
    ".KCWWWBCCCCCCCCKKKK...........................",
    "KDSWWWBWWBWCBCCCCCCKKKK.......................",
    "KDSCCBWWWBWWBWWBCCCCCCCKKK....................",
    "KDSSSBCCBCWBWWWBWWWCCCCCCCKKKK................",
    ".KDDDSSSSSSBCCBWWWWCCCCCCCCCCCKKKKKK..........",
    "..KKDDDDDDDSSSSSSCCCCCCCCCCCCCCCCCDDKKKKKKK...",
    "....KKKDDDDDDDDDSSSSSSCCCCCCCCCCCCCCSSSSSSDK..",
    ".......KKKKKDDDDDDDDSSSSSSSSCCCCCSSSSSSSSSSDK.",
    "............KKKKKDDDDDDDDSSSSSSSSSSSSSSSSSSDK.",
    ".................KKKKKDDDDDDDDSSSSSSSSDDDDDDDK",
    "......................KKDDDDDDDDDDDDDDDDDDDKK.",
    ".......................KDDDDDDDDDDDDDDDDKKK...",
    ".......................KDDDDDDDKKKKKKKKK......",
    "........................KKDDDKK...............",
    "..........................KKK................."
  ] };

  const lever1 = { x: -1, y: 2, rows: [
    "...KKKKKKKKKKKKK..............................",
    "..KDDCCCCCCCCCCCKKKK..........................",
    ".KCWWWBWCCCCBCCCCCCCKKKK......................",
    "KDSWWWBWWBWWBWWBCCCCCCCCKKKKK.................",
    "KDSCCBCWWBWWBWWBWWWCCCCCCCCCCKKKK.............",
    "KDSSSBSCBCCBCCBWWWWCCCCCCCCCCCCCCKKKKKKKKKK...",
    ".KDDDSSSSSSBSSCCCCCCCCCCCCCCCCCCCCCCDSSSSSDK..",
    "..KKDDDDDDDDSSSSSSSSCCCCCCCCCCCCCCSSSSSSSSSDK.",
    "....KKKKDDDDDDDDDDDDSSSSSSSCCCCCSSSSSSSSSSSDK.",
    "........KKKKKKDDDDDDDDDDDDDDSSSSSSSSSSDDDDDDDK",
    "..............KKKKKKKDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".....................KKKDDDDDDDDDDDDDDDDKKK...",
    ".......................KDDDDDDDDDDDKKKKK......",
    ".......................KDDDDDDDKKKK...........",
    "........................KKDDDKK...............",
    "..........................KKK................."
  ] };

  const lever2 = { x: -1, y: 4, rows: [
    "...KKKKKKKKKKKKK..............................",
    "..KDDCCCCCCCCCCCKKKKKK........................",
    ".KCWWWBWWBWCBCCCCCCCCCKKKKKK..................",
    "KDSWWWBWWBWWBWWBWWWCCCCCCCCDKKKKKKKKKKKKKKK...",
    "KDSCCBCCBCWBWWWBWWWCCCCCCCCCCCCCCDDDDSSSSSDK..",
    "KDSSSBSSSSCBCCBCCCCCCCCCCCCCCCCCCCCCSSSSSSSDK.",
    ".KDDDDDDDDDDSSSSSSSSSSSSCCCCCCCCCSSSSSSSSSSDK.",
    "..KKDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSSDDDDDK",
    "....KKKKKDDDDDDDDDDDDDDDDDDDSSSSSSSDDDDDDDDKK.",
    ".........KKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKK...",
    "...................KKKKKDDDDDDDDDDDKKKKK......",
    ".......................KDDDDDDDKKKK...........",
    ".......................KDDDDDKK...............",
    "........................KKKKK................."
  ] };

  const lever3 = { x: -1, y: 5, rows: [
    "......KKKKKKKKKKK.............................",
    "...KKKCCCCCCCCCCCKKKKKKK......................",
    "..KDCCBCCCCCBCCCCCCCCCCCKKKKKKKK.....KKKKKK...",
    ".KCWWWBWWBWCBCCBCCCCCCCCCCCCCCCCKKKKKDDSSSDK..",
    "KDSWWBWWWBWWBWWBWWWCCCCCCCCCCCCCCCCCSSSSSSSDK.",
    "KDSCCBCCBCWBWWBWWWWCCCCCCCCCCCCCCCSSSSSSSSSDK.",
    "KDSSSSSSSSSBSSSSSCCCCCCCCCCCCCCCSSSSSSSSDDDDDK",
    ".KDDDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSDDDDDDDDKK.",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "..............KKKKKKKKKKDDDDDDDDDKKKK.........",
    ".......................KDDDDDDDKK.............",
    ".......................KDDDDDKK...............",
    "........................KKKKK................."
  ] };

  const lever4 = { x: -1, y: 7, rows: [
    "......KKKKKKKKKKKKKKKKKK.............KKKKKK...",
    "...KKKCCCCCCCCCCCCCCCCCCKKKKKKKKKKKKKDDSSSDK..",
    "..KDCCBCCBCCBCCBCCCCCCCCCCCCCCCCCCCCSSSSSSSDK.",
    ".KCWWWBWWBWWBWWBWWWCCCCCCCCCCCCCCCSSSSSSSSSDDK",
    "KDSWWBWWBWWBWWBWWWWCCCCCCCCCCCCCSSSSSSSSSDDDK.",
    "KDSCCBCCBCCBCCCCCSSSSSSSSSSSSSSSSSSSSSDDDDKK..",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDK....",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKDDDDDDDDDDDKKKK.......",
    ".......................KDDDDDDDKKKK...........",
    ".......................KDDDDDDK...............",
    "........................KKDDKK................",
    "..........................KK.................."
  ] };

  const lever5 = { x: -1, y: 7, rows: [
    "........................................KKK...",
    "..........KKKKKKKKKKKKKK..........KKKKKKSSDK..",
    "......KKKKCCCCCCCCCCCCCCKKKKKKKKKKDDDSSSSSSDK.",
    "...KKKCCCCCCBCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSDDK",
    "..KDCCBCCBCWBWWBWWWCCCCCCCCCCCCCCCSSSSSSSDDDK.",
    ".KCWWWBWWBWWBWWBWWWCCCCCCCCCCCCCSSSSSSDDDDKK..",
    "KDSWWBWWBWWBCCBCCCCCCCCCSSSSSSSSSSDDDDDDDK....",
    "KDSCCBCCCCSBSSSSSSSSSDDDDDDDDDDDDDDDDDDKK.....",
    "KDSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".KKDDDDDDDDDDDDKKKKKKKKKDDDDDDDDDKKKK.........",
    "...KKKKKKKKKKKK........KDDDDDDDKK.............",
    ".......................KDDDDDDK...............",
    "........................KKDDKK................",
    "..........................KK.................."
  ] };

  const lever6 = { x: -1, y: 7, rows: [
    "........................................KKK...",
    "..................................KKKKKKSSDK..",
    "...........KKKKKKKKKKKKKKKKKKKKKKKDDDSSSSSSDK.",
    "......KKKKKDCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSDDK",
    "...KKKDDCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSSDDDK.",
    "..KDDDCCCCCWBWWBWWWCCCCCCCCCCCCCSSSSSSSDDDKK..",
    ".KDWWWBWWBWWBWWBWWWCCCCCCCSSSSSSSSSSDDDDDK....",
    ".KCWWWBWWBWBCCBCCSSSSSSSSSSSSSSSSSDDDDDKK.....",
    "KDSCCBCCBSSBSSSSSSSSSSSSSSSDDDDDDDDDDKK.......",
    "KDSSSBSSSSSSSSSDDDDDDDDDDDDDDDDDDKKKK.........",
    "KDSSSSDDDDDDDDDDDDDDKKKKDDDDDDDKK.............",
    ".KKDDDDDDDKKKKKKKKKK...KDDDDDDK...............",
    "...KKKKKKK.............KDDDDKK................",
    "........................KKKK.................."
  ] };

  const lever7 = { x: -1, y: 7, rows: [
    "........................................KKK...",
    ".....................................KKKSSDK..",
    "..............................KKKKKKKDSSSSSDK.",
    "...................KKKKKKKKKKKCCCCCCSSSSSSSDDK",
    "..........KKKKKKKKKCCCCCCCCCCCCCCCCSSSSSSDDDK.",
    "......KKKKCCCCCCCCCCCCCCCCCCCCCCCSSSSSSDDDKK..",
    "...KKKCCCCCCBCWBWWWCCCCCCCCCCCCSSSSSDDDDDK....",
    "..KDDCBWWBWWBWWBWWWCCCCCCCCSSSSSSSDDDDDKK.....",
    ".KDWWWBWWBWWBWBCCCCCSSSSSSSSSSDDDDDDDKK.......",
    ".KCWWWBWBCCBCCSSSSSSSSSSDDDDDDDDDDDKK.........",
    "KDSCCBCSBSSBSSSSSSDDDDDDDDDDDDDDDKK...........",
    "KDSSSBSSSSSSDDDDDDDDDKKKDDDDDDDKK.............",
    "KDSSSSDDDDDDDDDKKKKKK..KDDDDDDK...............",
    ".KKDDDDDKKKKKKK........KDDDDKK................",
    "...KKKKK................KKKK.................."
  ] };

  const pivot = { x: 35, y: 5, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KDACCDAAADK",
    "KDAADDDAADK",
    "KDDAADAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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
    const t = frame % 48;
    const press = pulse(t, 4, 10, 12, 18) + pulse(t, 24, 31, 33, 40);
    const clip = pulse(t, 7, 10, 13, 19) + pulse(t, 27, 31, 34, 41);
    paint(bottom);
    paint([top0, top1, top2, top3, top4][Math.round(4 * clip)]);
    paint([lever0, lever1, lever2, lever3, lever4, lever5, lever6, lever7][Math.round(7 * press)]);
    paint(pivot);
    return canvas;
  };
})();
return nailclipper_16bit;
},
function(){
const pencilsharpener_16bit = (() => {
  // 鉛筆削り　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };

  const block = { x: -2, y: -2, rows: [
    "............................KKKKK.....................",
    "..........................KKKKKKKKK...................",
    "........................KKKKKdddKKKKKK................",
    ".....................KKKKKKddnnnddKKKKKKK.............",
    "...................KKKKKKddnWWWnnndddKKKKKK...........",
    ".................KKKKKddnnWWWWWnnnnnndddKKKKKK........",
    "..............KKKKKKddnWWWWWWnnnnbbbnnndddKKKKKKK.....",
    "............KKKKKKdnnWWWWWWnnnnbbbbbbbnnnndddKKKKKK...",
    "..........KKKKKddnWWWWWWnnnnbbbbbbbbaabbbnnnndddKKKKK.",
    ".......KKKKKKddWWWWWWWnnnnbbbbbbbaaaaaaabbbnnnndddKKKK",
    ".....KKKKKKdnWWWWWWnnnnbbbbbbbaaaaaaaaaDDabbbnnnndddKK",
    "...KKKKKddWWWWWWnnnnnbbbbbbaaaaaaaaaaDDDaaaannndddddKK",
    ".KKKKKdnWWWWWWnnnnbbbbbbaaaaaaaaaaDDDDDaaannndddddddKK",
    "KKKKdnWWWWWnnnnnbbbbbaaaaaaaaaaaDDDDDDannnddddddddddKK",
    "KKdnnnWWWnnnnbbbbbaaaaaaaaaaaDDDDDDDDnnnddddddddddcbKK",
    "KKddnnnnnnnbbbbaaaaaaaaaaaDDDDDDDDDDnnddddddddddcccbKK",
    "KKddddnnnbbbbaaaaaaaaaaaDDDDDDDDDDnddddddddddccccccbKK",
    "KKccddddnnbbbbaaaaaaaDDDDDDDDDDDndaaaaadddcccccccccbKK",
    "KKcddcddddnnbbbaaaaDDDDDDDDDDndaaaKKKKKaaacccccccccbKK",
    "KKcddcccddddnnbbaDDDDDDDDDDnddaaKKDDDKKKKaaccccccccbKK",
    "KKcddcccccddddnnbaDDDDDDnnddaaKDDDDDDDDDKKKaaccccccbKK",
    "KKcddccccccccdddnnnnDDnddddaaKDDDDDDDDDDDKKKaacccccbKK",
    "KKcddccccccccccdddnnnddddddaaDDDDKKKDDDDDDKKaacccccbKK",
    "KKcddccccccccccccdddddddddaaKDKKKKKKKKKDDDKKKaaccccbKK",
    "KKcddccccccccccccccdddddccadKKKKKKKKKKKKDDKKKdaccccbKK",
    "KKcddccccccccccccccdddcccaaKDKKKKKKKKKKKBDDKKKaacccbKK",
    "KKcddccccccccccccccbcccccaaKKKKKKKKKKKKKKBDKKKaacbbbKK",
    "KKcddccccccccccccccbcccccadKKKKKKKKKKKKKKBBKKKdabbbbKK",
    "KKcddccccccccccccccbcccccadKKKKKKKKKKKKKKBBKKKdabbbbKK",
    "KKcddccccccccccccccbcccccadKBKKKKKKKKKKKBBBKKKdabbbbKK",
    "KKcddccccccccccccccbccccccadKKKKKKKKKKKKBBKKKdabbbbbKK",
    "KKcddccccccccccccccbccccccadKKKKKKKKKKKBBKKKKdabbbbbKK",
    "KKcddccccccccccccccbcccccccddKKBBKKKBBBBKKKKddbbbbaaKK",
    "KKcddccccccccccccccbcccccccadKKKKBBBBBKKKKKKdabaaaKKKK",
    "KKcccccccccccccccccbccccccccadKKKKKKKKKKKKKdaaaaKKKKK.",
    "KKaacccccccccccccccbcccccbbbbbddKKKKKKKKKddaaKKKKKK...",
    "KKaaaacccccccccccccbcccbbbbbbbbdddKKKKKdddKKKKKKK.....",
    "KKKKaaaacccccccccccbcbbbbbbbbbbbbbdddddaKKKKKK........",
    ".KKKKKaaaacccccccccbcbbbbbbbbbbbbaaaaKKKKKK...........",
    "...KKKKKaaaaaccccccbcbbbbbbbbbaaaaaKKKKKK.............",
    ".....KKKKKaaaaaccccbbbbbbbbbaaaaKKKKKK................",
    ".......KKKKKKaaaaccbbbbbbaaaaaKKKKKK..................",
    ".........KKKKKKaaaabbbaaaaaKKKKKK.....................",
    "............KKKKKaaaaaaaKKKKKKK.......................",
    "..............KKKKKaaaKKKKKK..........................",
    "................KKKKKKKKK.............................",
    "..................KKKKK..............................."
  ] };

  const blade = { x: 5, y: 1, rows: [
    ".........................KK.........",
    ".......................KKBBKK.......",
    "....................KKKBBCCCBKK.....",
    "..................KKBBBCCCCCCCBKK...",
    "...............KKKBBCCCCCCCCAAAABKK.",
    ".............KKBBBCWWCCCCCAAAAAAAABK",
    "..........KKKBBACWWCCCCCAAAAAASSBKK.",
    "........KKBBACCWWCCCCCAAAAAASSBKK...",
    ".....KKKBBACWWWCCCCCAAAAASSSBKK.....",
    "...KKBBACCWWCCCCCCAAAASSSBBKK.......",
    ".KKBBACCWWCCCCCCAAAASSABKKK.........",
    "KBBACCWWCCCCCCAAASSSBBKK............",
    ".KBBACCCCCCCAASSSABBKK..............",
    "..KKBBACCCAASSAABKKK................",
    "....KBBAAASSABBKK...................",
    ".....KKBBAABBKK.....................",
    ".......KKBBKK.......................",
    ".........KK........................."
  ] };

  const screw = { x: 18, y: 5, rows: [
    "...KKKKK...",
    "..KAAAAAK..",
    ".KAWWCAAAK.",
    "KDCWWCCDADK",
    "KDACCDDAADK",
    "KDDDDAAADDK",
    ".KDDDDDDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  const ribbing = { x: 4, y: 20, rows: [
    "dda........",
    "aadda......",
    "..aaddd....",
    "dda.aaadd..",
    "aadda.aaadd",
    "..aaddd.aaa",
    "dda.aaadd..",
    "aadda.aaadd",
    "..aaddd.aaa",
    "dda.aaadd..",
    "aadda.aaadd",
    "..aaddd.aaa",
    "....aaadd..",
    "......aaadd",
    "........aaa"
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 54;
    paint(block);
    paint(ribbing);
    paint(blade);
    if (t < 32) reflect(blade, 6 + t);
    paint(screw);
    if (t > 17 && t < 29) shine(22, 8, Math.round(3 * pulse(t,17,21,23,29)));
    return canvas;
  };
})();
return pencilsharpener_16bit;
},
function(){
const pushpin_16bit = (() => {
  // 画びょう　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", A: "#abc2df", W: "#fffef9",
    M: "#9b1136", E: "#cd1737", R: "#fa3745", P: "#ff7371",
    I: "#ffada0"
  };

  const pin = { x: 21, y: -1, rows: [
    "..........................K.",
    ".........................KBK",
    ".......................KKBK.",
    "......................KBBBK.",
    ".....................KBBAK..",
    "...................KKBAAK...",
    "..................KBWAAAK...",
    ".................KBWAAAK....",
    "................KBWAAAK.....",
    "...............KBWAAAK......",
    "..............KBWAAAAK......",
    ".............KBWAAAAK.......",
    "............KBWAAAAK........",
    "...........KBWAAAAK.........",
    "..........KBWAAAAK..........",
    ".........KAWAAAABK..........",
    "........KAWAAAABK...........",
    ".......KAWAAAABK............",
    "......KAWAAAABK.............",
    ".....KAWAAAABK..............",
    "....KAWAAAABK...............",
    "...KAWAAAABK................",
    "..KAWAAAABK.................",
    ".KAAAAAABBK.................",
    "KBBAAAABBK..................",
    ".KBBBABBK...................",
    "..KBBBBK....................",
    "...KKBK.....................",
    ".....K......................"
  ] };

  const button = { x: -2, y: 5, rows: [
    "................KKKKKKK.......................",
    ".............KKKKKKKKKKKKKK...................",
    "...........KKKKKKMMMMMKKKKKKK.................",
    "..........KKKKMMMMMMMMMMMMKKKK................",
    "..........KKMMMMEEEEEMMMMMMMKKKK..............",
    ".........KKKMEEEPPPPEEEEEMMMMKKKKK............",
    ".........KKMEERPPPPPPPPPEEEMMMMKKKK...........",
    "........KKKMRRPWWWWWWWWPPPEEEMMMMKKK..........",
    "........KKMRRPPWWWWWWWWPIPPEEEEMMMKKK.........",
    "........KKERRRPPPPPPPMMMPIIPPEEEEMMKKK........",
    "........KKERRRRPPPMMMMMMMMPIPPREEEMMKK........",
    ".......KKKMERRRRMMMEEEEEEMMPPPPREEEMKKK.......",
    ".......KKMMERRRMMEERRPPRREMMMPPPREEEMKKK......",
    ".......KKMMERMMMERPPPPRRRREMMMPPRREEEMKKK.....",
    ".......KKMMMMMEEPPPIIPRRRRREMMMPPRREEEMKK.....",
    "......KKKMMMMEEPPIIIIRRRRRREEMMRPPRREEMKKK....",
    "....KKKKMMMEERPPIIIIPRRRRRRREEMMRRRRREEMKKK...",
    "..KKKKKMMMEEPPPIIIPPRRRRRRREEEEMMRRRRREEMKK...",
    ".KKKKMMMMMMMMIIIIPPPRRRRRREEEEEEMMRRRRREEKKK..",
    "KKKMMMEEEEEEEMMIPPPRRRRRRREEEEEEMMRRRRREEMKK..",
    "KKMMEEERRREEEEEMMPRRRRRRREEEEEEEMMMRRRREEEKKK.",
    "KKEEERRRPPRRREEEMMMRRRRREEEEEEEEMMMRRPPEEEMKK.",
    "KKERRRRPPWWPPRREEMMMRRREEEEEEEEEMMMRRPPREEMKK.",
    "KKMRRRPWWWWPPPRREEEMMRREEEEEEEEEMMRRRPPREEMKKK",
    "KKKERPWWWWPPPPPPREEEMMEEEEEEEEEEMMRRRPPREEEMKK",
    ".KKERPWWPPPPPPPPPRREEMMEEEEEEEEMMMRRRPPREEEMKK",
    ".KKEERPPPPPPPPPPPPRREEMMEEEEEEEMMRRRRPPREEEMKK",
    ".KKMERIIPPPPRRRRRRRRREEMEEEEEEMMMRRRRPPEEEMMKK",
    ".KKKERIIPPRRRRRRRRRRREEMMEEEEMMMRRRRRRREEEMKKK",
    "..KKEERPRRRRRRRRRRRRRREEMMEEEMMMRRRRRREEEMMKK.",
    "..KKMERRRRRRRRRRRRRRRRREEMMEMMMRRRRRRREEMMMKK.",
    "..KKKMERRRRRRRRRRRRRRRREEEMMMMRRRRRREEEMMMKKK.",
    "...KKKMERRRRRRRRRRRRRRRREEMMMMERRREEEMMMMKKK..",
    "....KKMEERRRRRRRRRRRRRRREEMMMEEEEEEEMMMMKKK...",
    "....KKKMEERRRRRRRRRRRRRREEEMMMMMMMMMMMMKKK....",
    ".....KKKMEERRRRRRRRRRRRREEEMMMMMMMMMMMKKK.....",
    "......KKKMEERRRRRRRRRRRREEEMMKKKKKKKKKKK......",
    ".......KKMMMERRRRRRRRRRREEEMMKKKKKKKKKK.......",
    ".......KKKMMMEERRRRRRRREEEMMKKK...............",
    "........KKKMMMEEEERRREEEEMMKKK................",
    ".........KKKKMMMEEEEEEEEMMMKK.................",
    "..........KKKKKMMMMEEEEMMMKKK.................",
    "............KKKKKMMMMMMMMKKK..................",
    "..............KKKKKMMMKKKKK...................",
    "................KKKKKKKKKK....................",
    "..................KKKKK......................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const tap = pulse(t, 5, 10, 18, 33);
    const spring = pulse(t, 10, 13, 14, 18);
    const n = Math.round(3 * tap - spring);
    paint(pin, n, -n);
    paint(button, n, -n + Math.round(spring));
    return canvas;
  };
})();
return pushpin_16bit;
},
function(){
const fountainpen_16bit = (() => {
  // 万年筆　12fps・58コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#3e415d", S: "#67749b",
    A: "#abc2df", C: "#daefff", W: "#fffeff", H: "#78311a",
    J: "#b44b15", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    I: "#fff0a1", F: "#fff8cd"
  };

  const barrel = { x: -2, y: 14, rows: [
    ".......................KKKKKKK.........",
    "......................KKKKKKKKK........",
    ".....................KKKYGDDDKKK.......",
    "....................KKKDGYGDDDKKK......",
    "...................KKKDDBGYGBBDKKK.....",
    "..................KKKDDBAAGYGBBDKKK....",
    ".................KKKDBBAAABGYGBBDKKK...",
    "................KKKDBBAAABBBGYGBDDKKK..",
    "...............KKKDBBAAABBBBBGYGBDDKKK.",
    "...............KKJYDBAABBBBBBBGGGDDDKK.",
    "..............KKKGYWDBBBBBBBBBBGGGDDKK.",
    ".............KKKGGGWWDBBBBBBBDDDGGGDKK.",
    ".............KKJJGGGWWBBBBBBDDDDDGGGKKK",
    "............KKKDJJGGGWWBBBBDDDDDDDGGGKK",
    "...........KKKDBSJJGGGYYBDDDDDDDDDDGGKK",
    "..........KKKDBSASJJGGGYYDDDDDDDDDKKKKK",
    ".........KKKDBSASSBJJGGGGGDDDDDDDKKKKK.",
    "........KKKDBBCSSBBBJJGGGGGDDDDDKKK....",
    ".......KKKDBBCSSBBBBJJJGGGGGDDDKKK.....",
    "......KKKDBBCSSSBBBBDJJJGGGGGDKKK......",
    ".....KKKDBBCSSSBBBBDDDJJJGGGJKKK.......",
    "....KKKDBBCSSSBBBBBDDDDJJJGJKKK........",
    "...KKKDBBCSSSBBBBBDDDDDDJJJKKK.........",
    "..KKKDBBASSSBBBBBDDDDDDDKJKKK..........",
    "..KKDBBSSSSBBBBBDDDDDDDKKKKK...........",
    ".KKKDBSSSSBBBBBDDDDDDDKKKKK............",
    ".KKDBSSSSBBBBBDDDDDDDKKK...............",
    "KKKDBBSSBBBBBDDDDDDDKKK................",
    "KKDBBBSBBBBBDDDDDDDKKK.................",
    "KKDBBBBBBBBDDDDDDDKKK..................",
    "KKKDBBBBBBDDDDDDDKKK...................",
    ".KKDBBBBBDDDDDDDKKK....................",
    ".KKKBBBBDDDDDDDKKK.....................",
    "..KKDDDDDDDDDDKKK......................",
    "..KKKDDDDDDDDKKK.......................",
    "...KKKKDDDDKKKK........................",
    "....KKKKKKKKKK.........................",
    "......KKKKKK..........................."
  ] };

  const nib = { x: 22, y: -1, rows: [
    "..........................KK.",
    "........................KKJJK",
    "......................KKJJGJK",
    "....................KKJJGGGJK",
    "..................KKJJGGGGJK.",
    "..............KKKKJJGGGGGGJK.",
    ".........KKKKKJJJGGYYYGGGJJK.",
    "......KKKJJJJGGYYYYYYGGGGJK..",
    ".....KJJJGGGYYYYFFYYGGGGJJK..",
    "....KJJGGYYYFFFFYYYGGGGTJK...",
    "....KJGYWFFFYYYYYYGGGGGTJK...",
    "...KJJYWWWYYYYYYYGGGGGTJK....",
    "...KJGYWWYYYYYYYGGGGGGTJK....",
    "..KJGYWWWYYYYYYGGGGGGTTK.....",
    ".KJGYWWWYYYYYYGGGGGGGTJK.....",
    ".KJGYJYYYYYYYGGGGGGGTTJK.....",
    "KJGYYYJYYYYYGGGGGGGGTTK......",
    ".KJGYYYJYYYGGGGGGGGTTJK......",
    "..KJGGYYJYGGGGGGGGTTTJK......",
    "...KJGGGYJYGGGGGTTTTTJK......",
    "....KJGGGGJYGGGTTTITGJK......",
    ".....KJGGGGJYGTTIITTJK.......",
    "......KJJGGGJYTITTTGJK.......",
    ".......KJJGTTJTTTGJJJK.......",
    "........KJJGTTTTJJJJK........",
    ".........KJJGTJJJJKK.........",
    "..........KJJJJJKK...........",
    "...........KJJKK.............",
    "............KK..............."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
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
    const t = frame % 58;
    const turn = pulse(t, 5, 17, 24, 43);
    paint(barrel);
    const split = Math.round(turn);
    nib.rows.forEach((row, j) => {
      const y = nib.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = nib.x + i, d = x + y - 49;
        const width = x - y >= 35 ? split * 2 : 0;
        const px = x + Math.round((17 - y) * turn / 12);
        if (x - y >= 20 && (d === 0 || d === width + 1) && row[i] !== ".") {
          dot(px, y, width ? "K" : "H");
        } else if (!(x - y >= 20 && d > 0 && d <= width)) {
          dot(px, y, row[i]);
        }
      }
    });
    disk(35, 14, 2, "D");
    dot(35, 14, "K");
    if (t < 30) reflect(barrel, t + 17);
    return canvas;
  };
})();
return fountainpen_16bit;
},
function(){
const megaphone_16bit = (() => {
  // 拡声器　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478"
  };

  const horn = { x: -2, y: -2, rows: [
    "....................................KKKKKK............",
    ".................................KKKKKKKKKKKK.........",
    "................................KKKKKRRREKKKKK........",
    "...............................KKKRRRRRPRRREKKK.......",
    "..............................KKKRRRRPPPPPRREKKK......",
    ".............................KKKRRRPPPPMMMPPREKKK.....",
    "............................KKKRRPPPPMMDDDBMRREKKK....",
    "..........................KKKKRRPPWWMDDDDDDDBRREKKK...",
    ".......................KKKKKKARPPWWMDDDDDDDDDBREMKK...",
    ".....................KKKKKKAARRPWWMMDDDDDDDDDBBREKKK..",
    "..................KKKKKKAAAACRPWWWMDDDDDDDDDDDBREMKK..",
    "....KKKKK..KKKKKKKKKKKAAACCCRPPWWMMDDDDDDDDDDDBBRMKK..",
    "...KKKKKKKKKKKKKKKKAAAACCWWWRPPPPMDDDDDDDDDDDDDBREKKK.",
    "..KKKEEEKKKKAAAAAAAACCCWWWWWRPPPMMDDDDDDDDDDDDDBBEMKK.",
    ".KKKEWWWEMMAACCCSCACCWWWWWWWRPPPMMDDDDDDDDDDDDDBBEMKK.",
    "KKKERRRREMMCCCWWSWAWWWWWWWWRPPPPMMDDDDDDDDDDDDDBBRMKK.",
    "KKMPPRRRRMMWWWWWSWAWWWWWWWWRPPPRMDDDDDDDDDDDDDDDBREKKK",
    "KKMPPRRRRMMWWWWWSWAWWWWWWWWRPRRMMDDDDDDDDDDDDDDDBBEMKK",
    "KKMPPRRRRMMWWWWWSWAWWWWWCCCRRRRMMDDDDDDDDDDDDDDSBBEMKK",
    "KKMPPRRRRMMWWWWWSWAWWCCCCCCRRRRMMDDDDDDDDDDDDDSSBBEMKK",
    "KKMPPRRRRMMCCCCCSCACCCCCCCCRRRRMMDDDDDDDDDDDDSSSBBEMKK",
    "KKMPPRRRRMMCCCCCSCACCCCCCCCRRRRMMDDDDDDDDDDDDSSSBBEMKK",
    "KKMPPRRRRMMCCCCCSCACCCCCCCCMRRRMMDDDDDDDDDDDSSSSBBEMKK",
    "KKMPPRRRRMMCCCCCSCACCCCCCCCMRRRMMBDDDDDDDDDSSSSSBBMMKK",
    "KKMPPRRRRMMCCCCCSCACCCCCCCCCRRRRMMDDDDDDDSSSSSSSBEMKKK",
    "KKMERRRREMMCCCCCSCACCCCCCCCCRRRRMMDDDDDSSSSSSSSSBEMKK.",
    "KKKMERREEMMSSSSSSSASCCCCCCCCMRRRMMDDDSSSSSSSSSSBBEMKK.",
    ".KKKMEEEMMMSSSSSSSSSSSSCCCCCMRRRMMBSSSSSSSSSSSSBBMMKK.",
    "..KKKMMMSSSSSSSSSSSSSSSSSCCCCMRRRMMDSSSSSSSSSSBBEMKKK.",
    "...KKKKKKKKKKBBBBDDSSSSSSSSSCMRRRMMBSSSSSSSSSBBBEMKK..",
    "....KKKKKKKKKBBBBDDDDDSSSSSSSMMRRRMMDSSSSSSSSBBEMMKK..",
    ".........KKKKBBBBDDDDDKKSSSSSSMERRMMBSSSSSSSBBBEMKKK..",
    ".........KKKKSBBBDDDDKKKKKKSSSMMERRMMBSSSDBBBBEMMKK...",
    ".........KKKKSBBBDDDDKKKKKKKKKSMMERRMMBBBBBBBEMMKKK...",
    ".........KKKKSBBBDDDDKKKKKKKKKKKMMEEEMMMBBBMEMMKKK....",
    ".........KKKKSBBBDDDDKKKKK...KKKKMMEEEEMMMEEMMKKK.....",
    ".........KKKBSBBBDDDDKKKKK.....KKKMMMMEEEMMMMKKK......",
    ".........KKKBSBBDDDDDKKKK.......KKKMMMMMMMMMKKK.......",
    ".........KKKSBBBDDDDDKKKK........KKKKKMMMAAKKK........",
    "........KKKKSBBBDDDDDKKKK.........KKKKKKKKKKK.........",
    "........KKKKSBBBDDDDDKKKK............KKKKKKK..........",
    "........KKKKSBBBDDDDKKKKK.............................",
    "........KKKKSBBBDDDDKKKKK.............................",
    "........KKKKBBBBDDDDKKKKK.............................",
    "........KKKKKBBBDDDDKKKK..............................",
    "........KKKKKBBBDDDDKKKK..............................",
    ".........KKKKKKKKKKKKKKK..............................",
    ".........KKKKKKKKKKKKKKK..............................",
    "..........KKKKKKKKKKKKK...............................",
    "...........KKKKKKKKKKK................................",
    "..............KKKKKK.................................."
  ] };

  const driver = { x: 30, y: 12, rows: [
    ".KKKK..KKK....",
    "KMMMMKKRRRK...",
    "KMMMMMRRRRRK..",
    "KMMMMERWWRREK.",
    "KMMMMRRWWRRRK.",
    "KMMMERRPPRRREK",
    ".KMMERRPPRRREK",
    ".KMMEERRRRREEK",
    ".KMMMERRRRREK.",
    ".KMMMEERRREEK.",
    ".KMMMMEEEEEK..",
    ".KMMKKKEEEK...",
    "..KK...KKK...."
  ] };

  const trigger = { x: 18, y: 27, rows: [
    "..KKKKK.",
    ".KEEEEEK",
    ".KERRREK",
    ".KERRREK",
    "KEERRRK.",
    "KEEEEEK.",
    "KEEEEEK.",
    ".KKKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const press = pulse(t, 4, 7, 22, 26);
    paint(horn);
    paint(trigger, -Math.round(2 * press));
    const buzz = t >= 7 && t <= 22 ? [1,0,-1,0][t % 4] : 0;
    paint(driver, buzz);
    return canvas;
  };
})();
return megaphone_16bit;
}
]);
