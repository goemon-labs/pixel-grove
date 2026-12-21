window.pixelBatch("1341-16bit",[
function(){
const anchor_16bit = (() => {
  // いかり　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#344061", S: "#5c7299",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const anchor0 = { x: 2, y: 7, rows: [
    "..................KKKK........................",
    ".................KBBBBK.......................",
    "................KDBBBBDK..........KKK.........",
    "................KDBSSBDK....KKKKKKABBK........",
    ".....KKK......KKKDBSSBDKKKKKDDDDDAAABBK.......",
    "....KBBBKKKKKKDDDDDDDDDDDDDAAAAAAAAAABBK......",
    "...KBABBBDDDDDBAAAAAAAAAAAAAAAAABAAABBBK......",
    "..KBAAABBBWWWWWAAAAAAAAAAAAABBBBBBABBBBK......",
    "..KAAAAABBAAAAAABBBBBBBBBBBBBBBBBBBBBBK.......",
    "..KBAAABBBBBBBBBBBBBBBBBBBBBDDDDDDBBBK........",
    "...KBABBBBBBBBDDDDDDDDDDDDDDKKKKKKKKK.........",
    "....KBBBDDDDDDKKKKDBSSBDKKKK..................",
    ".....KKKKKKKKK...KABSSBBK.....................",
    ".................KABSSBBK.....................",
    ".................KABSCBBDK..............K.....",
    ".................KABSCBBDK.............KDK....",
    ".................KABSCBBDK............KDDK....",
    ".................KDASCSBDK...........KDDSDK...",
    "...K.............KDASCSBBK..........KDDSSDK...",
    "..KDKK...........KDASCSBBK.........KDDSSBBK...",
    "..KDDDK..........KDABCSBBK.........KDDSSBBDK..",
    "..KDADDK.........KDABSSBBDK.......KDDSSSBBBK..",
    "..KDAAADKK.......KDABSSBBDK......KDDSSSBBBBK..",
    ".KDDAAAAADK......KDABSSBBDK.....KDDSSSSBBBBDK.",
    ".KDDAAAAAABKK....KDABSSBBDK....KDDDSSSBBBBBBK.",
    ".KDAAAAABBBBDK....KDASSSBBK.....KKSSSSBBDDDBK.",
    ".KDAAAAABDDDDDK...KDASSSBBK......KSSSBBBDDDDDK",
    ".KDAAAAABDDKKK....KDASSSBBK......KSSSBBDKKKDDK",
    ".KDBBAAAABDDK.....KDASSSBBK.....KSSSBBBDK..KK.",
    "KDDBDDBAAADDK.....KDASSSBBDK..KKDSSSBBDK......",
    "KDDDKDDBAABDDKKK..KDDSSSBBDKKKDDSSSBBBDK......",
    "KDKK.KDBBAADDDDDKKKDDBSSBBDKDDSSSBBBBDK.......",
    ".K...KDDBBAAADDDDDDDDBSSBBBDDSSBBBBBDK........",
    "......KDDBBBAAABDDDDDBSSBBBDDBBBBBDDK.........",
    ".......KDDBBBBAABBBBDBSSSBBBBBBBBDDK..........",
    "........KDDDBBBBBBBBBBSSSBBBBBBDDDK...........",
    ".........KKDDBBBBBBBBBSSSBBBBBDDDK............",
    "...........KDDDDDBBBBBBSSBBBBDDDK.............",
    "............KDDDDDDDDBBBSBBBDDDK..............",
    ".............KKDDDDDDDBBBBBDDKK...............",
    "...............KKKDDDDDBBBDKK.................",
    "..................KKKKDDBDK...................",
    "......................KDDDK...................",
    ".......................KDK....................",
    "........................K....................."
  ] };

  const anchor1 = { x: 1, y: 7, rows: [
    "...................KKKK.......................",
    "..................KBBBBK......................",
    ".................KDBBBBDK.........KKKK........",
    ".................KDSSSBDK...KKKKKKABBBK.......",
    "......KKK.....KKKKDSSSBDKKKKDDDDDAAABBBK......",
    ".....KABBKKKKKDDDDDDDDDDDDDDAAAAAAAAABBBK.....",
    "....KAAABBDDDWWWAAAAAAAAAAAAAAAAAAAABBBBK.....",
    "...KAAAAABBWWAAAAAAAAAAAAAAAABBBBBABBBBBK.....",
    "...KBAAABBBAAAAAABBBBBBBBBBBBBBBBBBBBBBK......",
    "...KBBABBBBBBBBBBBBBBBBBBBBBBDDDDDDBBBK.......",
    "....KBBBBBBBBBBDDDDDDDDDDDDDDKKKKKKKKK........",
    ".....KBBBDDDDDDKKKDBSSSBDKKKK.................",
    "......KKKKKKKKK..KDASSSBDK....................",
    ".................KDASSSBDK....................",
    ".................KDASCSBDK....................",
    ".................KDASCSBDK..............K.....",
    ".................KDASCSBDK.............KDK....",
    "...K..............KASCSBDDK...........KDDK....",
    "..KDK.............KASCSBBDK..........KDDSDK...",
    "..KDDKK...........KASCSBBDK.........KDDSSDK...",
    "..KDADDK..........KABCSBBDK........KDDSSBBK...",
    "..KDAABDK.........KDASSSBDK.......KDDSSSBBDK..",
    ".KDDAAAADK........KDASSSBDK......KDDSSSSBBBK..",
    ".KDDAAAAADKK......KDASSSBDK.....KDDSSSSBBBBK..",
    ".KDAAAAAAABDK.....KDASSSBDK....KDDDSSSSBBBBDK.",
    ".KDAAAAABBBBDK....KDASSSBDK.....KKSSSSBBDBBBK.",
    ".KDAAAAABDDDDDK...KDASSSBDK......KSSSSBBDDDBK.",
    ".KDBBAAAADDKKK....KDASSSBDDK.....KSSSBBDDDDDDK",
    "KDDBDDBAABDDK.....KDASSSBDDK....KSSSBBBDKKKDDK",
    "KDDDKDDBAADDK.....KDASSSBDDK..KKDSSSBBDDK..KK.",
    "KDKKKDDBAABDDKKK..KDBSSSBBDKKKDDSSSBBBDK......",
    ".K...KDDBAAADDDDKKKDBBSSBBDKDDDSSSBBBDDK......",
    ".....KDDBBAAAADDDDDDBBSSBBDDDDSSBBBBDDK.......",
    "......KDDBBBBAAADDDDBBSSSBDDBSBBBBDDDK........",
    "......KDDDBBBBBBBBBDBBSSSBBBBBBBBDDDK.........",
    ".......KDDDBBBBBBBBBBBSSSBBBBBBBDDDK..........",
    "........KKDDBBBBBBBBBBSSSBBBBBDDDKK...........",
    "..........KDDDDDBBBBBBBSSBBBBDDDK.............",
    "...........KKDDDDDDDDBBBSBBBDDDK..............",
    ".............KKDDDDDDDBBBBBDDKK...............",
    "...............KKKDDDDDBBBDKK.................",
    "..................KKKKDDBDK...................",
    "......................KDDDK...................",
    ".......................KDK....................",
    "........................K....................."
  ] };

  const anchor2 = { x: 0, y: 7, rows: [
    "....................KKKK......................",
    "...................KBBBBK.....................",
    "..................KDBBBBDK....................",
    "......KKK.........KDSSSBDK.........KKK........",
    ".....KBBBKKKKKKKKKKDSSSBDKKKKKKKKKKABBK.......",
    "....KBABBBDDDDDDDDDDDDDDDDDDDDDDDDAAABBK......",
    "...KBAAABBBWWWWWAAAAAAAAAAAAAAAAAAAAAABBK.....",
    "...KAAAAABBAAAAAAAAAAAAAAAAAAAAAABAAABBBK.....",
    "...KBAAABBBBBBBBBBBBBBBBBBBBBBBBBBBABBBBK.....",
    "....KBABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK......",
    ".....KBBBDDDDDDDDDDDDDDDDDDDDDDDDDDBBBK.......",
    "......KKKKKKKKKKKKKDSSSBBDKKKKKKKKKKKK........",
    "..................KASSSBBDK...................",
    "..................KASSSBBDK...................",
    "..................KASSCBBDK...................",
    "..................KASSCBBDK..............K....",
    "..................KASSCBBDK.............KDK...",
    "....K.............KASSCBBDK............KDDK...",
    "...KDK............KASSCBBDK...........KDDSDK..",
    "...KDDKK..........KASSCBBDK..........KDDSSDK..",
    "...KDADDK.........KABSCBBDK.........KDDSSBBK..",
    "..KDDAABDK........KDASSSBDK........KDDSSSBBK..",
    "..KDAAAAADKK......KDASSSBDK.......KDDSSSBBBDK.",
    "..KDAAAAAABDK.....KDASSSBDK......KDDSSSSBBBDK.",
    "..KDAAAABBBBDK....KDASSSBDK.....KDDSSSSBBBBBK.",
    ".KDAAAAABBDDDDK...KDASSSBDDK...KDDDSSSBBBBBBK.",
    ".KDAAAAABDDKKK....KDASSSBDDK....KKSSSSBBDDDBDK",
    ".KDBBAAAADDDK.....KDASSSBBDK.....KSSSBBBDDDDDK",
    ".KDBDDBAAADDK.....KDASSSBBDK.....KSSSBBDKKKDDK",
    "KDDDKDDBAABDDKK...KDASSSBBDK...KKSSSBBBDK..KK.",
    "KDKKKDDBBAADDDDKKKKDBSSSBBDKKKKDDSSSBBDK......",
    ".K...KDDBBAAADDDDDKDBSSSBBDKDDDDSSSBBBDK......",
    ".....KDDDBBBAAADDDDDBSSSBBDDDDSSSBBBBDK.......",
    "......KDDDBBBBAABDDDBSSSBBDDDSSBBBBBDDK.......",
    "......KDDDDBBBBBBBBDBSSSBBDBBBBBBBDDDK........",
    ".......KDDDDBBBBBBBBBSSSBBBBBBBBDDDKK.........",
    "........KKDDDDBBBBBBBSSSBBBBBBDDDDK...........",
    "..........KKDDDDDDBBBBSSBBBBBDDDDK............",
    "............KKDDDDDDBBBSBBBBDDDKK.............",
    "..............KKDDDDDBBBBBBDDKK...............",
    "................KKKDDDBBBDDKK.................",
    "...................KKDDBDKK...................",
    ".....................KDDDK....................",
    "......................KDK.....................",
    ".......................K......................"
  ] };

  const anchor3 = { x: -1, y: 7, rows: [
    ".....................KKKK.....................",
    "....................KBBBBK....................",
    "...................KDBBBBDK...................",
    ".......KKK.........KDSSSBDK.........KKK.......",
    "......KABBKKKKKKKKKKDSSSBDKKKKKKKKKKABBK......",
    ".....KAAABBDDDDDDDDDDDDDDDDDDDDDDDDAAABBK.....",
    "....KAAAAABBWWWWWAAAAAAAAAAAAAAAAAAAAAABBK....",
    "....KBAAABBBAAAAAAAAAAAAAAAAAAAAAABAAABBBK....",
    "....KBBABBBBBBBBBBBBBBBBBBBBBBBBBBBBABBBBK....",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "......KBBBDDDDDDDDDDDDDDDDDDDDDDDDDDBBBK......",
    ".......KKKKKKKKKKKKKDSSSBDKKKKKKKKKKKKK.......",
    "...................KASSSBDK...................",
    "...................KASSSBDK...................",
    "...................KASCSBDK...................",
    "...................KASCSBDK...................",
    "....K..............KASCSBDK..............K....",
    "...KDK.............KASCSBDDK............KDK...",
    "...KDDK...........KDASCSBBDK...........KDDK...",
    "...KDADK..........KDASCSBBDK..........KDDSDK..",
    "..KDDAADKK........KDASCSBBDK........KKDDSSDK..",
    "..KDAAAADDK.......KDASSSBBDK.......KDDDSSBBK..",
    "..KDAAAAABDK......KDASSSBBDK......KDDSSSSBBK..",
    "..KDAAAAAABDK.....KDASSSBBDK.....KDDSSSSBBBDK.",
    ".KDAAAAABBBBDK....KDASSSBBDK....KDDSSSSSBBBDK.",
    ".KDAAAAABDDDDDK...KDASSSBBDK...KDDDSSSSBBBBBK.",
    ".KDBBAAAADDKKK....KDASSSBBDK....KKSSSSBBDBBBK.",
    ".KDBDDBAABDDK.....KDASSSBBDK.....KSSSSBBDDDBDK",
    "KDDDKDDBAADDK.....KDASSSBBDK.....KSSSBBDDDDDDK",
    "KDKKKDDBAABDDKK...KDASSSBBDK...KKSSSBBBDKKKDDK",
    ".K...KDDBAADDDDKKKKDBSSSBBDKKKKDDSSSBBDDK..KK.",
    ".....KDDBBAAADDDDDKDBSSSBBDKDDDDSSSBBBDK......",
    "......KDDBBBAAADDDDDBSSSBBDDDDSSSBBBBDDK......",
    "......KDDDBBBBAABDDDBSSSBBDDDSSBBBBBDDK.......",
    ".......KDDDBBBBBBBBDBSSSBBDBBBBBBBDDDK........",
    "........KKDDBBBBBBBBBSSSBBBBBBBBDDDKK.........",
    "..........KDDDBBBBBBBSSSBBBBBBDDDDK...........",
    "...........KDDDDDDBBBBSSBBBBBDDDDK............",
    "............KKDDDDDDBBBSBBBBDDDKK.............",
    "..............KKDDDDDBBBBBBDDKK...............",
    "................KKKDDDBBBDDKK.................",
    "...................KKDDBDKK...................",
    ".....................KDDDK....................",
    "......................KDK.....................",
    ".......................K......................"
  ] };

  const anchor4 = { x: -2, y: 7, rows: [
    "......................KKKK....................",
    ".....................KBBBBK...................",
    "........K...........KDBBBBDK..................",
    ".......KAKK.........KDSSSBDK.........KKK......",
    "......KAAABKKKKKKKKKKDSSSBDKKKKKKKKKKABBK.....",
    ".....KAAAAABDDDDDDDDDDDDDDDDDDDDDDDDAAABBK....",
    ".....KBAAABBBWWWWWAAAAAAAAAAAAAAAAAAAAAABBK...",
    ".....KBBABBBBAAAAAAAAAAAAAAAAAAAAAABAAABBBK...",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBABBBBK...",
    "......KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    ".......KBBBKKKKKKKKKDBSSDDDDDDDDDDDDDBBBK.....",
    "........KKK........KDBSSSBDKKKKKKKKKKKKK......",
    "...................KDASSSBDK..................",
    "...................KDASSSBDK..................",
    "...................KDACSSBDK..................",
    "....K..............KDACSSBDK..................",
    "...KDK.............KDACSSBDK..................",
    "...KDDK............KDACSSBDK.............K....",
    "...KDADK...........KDACSSBDK............KDK...",
    "..KDDAADK..........KDACSSBDK..........KKDDK...",
    "..KDAAAADK.........KDACSSBDK.........KDDDSDK..",
    "..KDAAAABDK........KASSSBBDK........KDDSSBDK..",
    "..KDAAAAABDK.......KASSSBBDK......KKDDSSSBBK..",
    ".KDAAAAAAABDK......KASSSBBDK.....KDDSSSSBBBK..",
    ".KDAAAAABBBBDK.....KASSSBBDK....KDDSSSSSBBBDK.",
    ".KDBBAAAADDDDDK...KDASSSBBDK...KDDDSSSSBBBBDK.",
    ".KDBDDBAABDKKK....KDASSSBBDK....KKSSSSBBBBBBK.",
    "KDDDKDDAAADDK.....KDASSSBBDK.....KSSSSBBDBBBK.",
    "KDKKKDDBAABDK.....KDASSSBBDK.....KSSSBBBDDDBDK",
    ".K...KDDBAADDKK...KDASSSBBDK...KKSSSBBBDKDDDDK",
    ".....KDDBAABDDDKKKKDBSSSBBDKKKKDDSSSBBDDKKKDDK",
    "......KDDBAAADDDDDKDBSSSBBDKDDDDSSSBBBDK...KK.",
    "......KDDDBBAAADDDDDBSSSBBDDDDSSSBBBBDDK......",
    ".......KDDBBBBAABDDDBSSSBBDDDSSBBBBBDDK.......",
    "........KDDBBBBBBBBDBSSSBBDBBBBBBBDDDK........",
    ".........KDDBBBBBBBBBSSSBBBBBBBBDDDKK.........",
    "..........KKDDBBBBBBBSSSBBBBBBDDDDK...........",
    "............KDDDDDBBBBSSBBBBBDDDDK............",
    ".............KDDDDDDBBBSBBBBDDDKK.............",
    "..............KKDDDDDBBBBBBDDKK...............",
    "................KKKDDDBBBDDKK.................",
    "...................KKDDBDKK...................",
    ".....................KDDDK....................",
    "......................KDK.....................",
    ".......................K......................"
  ] };

  const anchor5 = { x: -3, y: 7, rows: [
    ".......................KKKK...................",
    "......................KBBBBK..................",
    "........KKK..........KDBBBBDK.................",
    ".......KBABKKKKKKK...KDSSSBDK.................",
    "......KBAAABDDDDDDKKKKDSSSBDKKKK.....KKK......",
    ".....KBAAAAABWWAAAADDDDDDDDDDDDDKKKKKABBK.....",
    ".....KBBAAABBAAWWWAAAAAAAAAAAAADDDDDAAABBK....",
    ".....KBBBABBBBBBBBAAAAAAAAAAAAAAAAAAAAAABBK...",
    "......KBBBBBBBBBBBBBBBBBBBBBBBAAAAABAAABBBK...",
    ".......KBBBDDDDDDBBBBBBBBBBBBBBBBBBBBABBBBK...",
    "........KKKKKKKKKDDDDDDDDDDDDDDBBBBBBBBBBK....",
    ".................KKKKDSSSBBDKKKDDDDDDBBBK.....",
    "....................KASSSBBDK..KKKKKKKKK......",
    "....................KASSSBBDK.................",
    "....................KASCSBBDK.................",
    ".....K..............KASCSBBDK.................",
    "....KDK.............KASCSBBDK.................",
    "....KDDK............KASCSBBDK.............K...",
    "...KDDADK..........KDASCSBBK.............KDK..",
    "...KDDAADK.........KDASCSBDK...........KKDDK..",
    "...KDAAAADK........KDASCSBDK..........KDDDSK..",
    "..KDDAAAABDK.......KASSSBBDK.........KDDSSBDK.",
    "..KDAAAAAABDK......KASSSBBDK........KDDSSSBDK.",
    ".KDDAAAABBBBDK.....KASSSBBDK......KKDDSSSBBDK.",
    ".KDAAAAABDDDDDK....KASSSBBDK.....KDDSSSSBBBBK.",
    ".KDBBAAAADDKKK.....KASSSBBDK....KDDSSSSSBBBBK.",
    "KDDBDDBAABDDK......KASSSBBDK...KDDDSSSSBBBBBK.",
    "KDDKKDDBAADDK......KASSSBBDK....KKSSSSBBDBBBDK",
    ".KK.KDDBAABDDK....KDASSSBBDK.....KSSSSBBDDDBDK",
    ".....KDDBAADDDKK..KDASSSBBDK.....KSSSBBDDDDDDK",
    ".....KDDBBAAADDDKKKDBSSSBBDK..KKKSSSBBBDKKKDDK",
    "......KDDBBBAAADDDKDSSSSBBDKKKDDDSSSBBDDK..KK.",
    "......KDDDBBBBAADDDDSSSSBBDDDDDSSSSBBBDK......",
    ".......KDDDBBBBBBBDDSSSBBBDDDSSSBBBBBDDK......",
    "........KDDDBBBBBBBBSSSBBBDBBBBBBBBDDDK.......",
    ".........KDDDBBBBBBBSSSBBBBBBBBBBDDDDK........",
    "..........KKDDDBBBBBSSSBBBBBBBDDDDDKK.........",
    "............KDDDDBBBBSSBBBBBDDDDDKK...........",
    ".............KDDDDDBBBSBBBBDDDDKK.............",
    "..............KKDDDDBBBBBBDDKKK...............",
    "................KKDDDBBBDDKK..................",
    "..................KKDDBDKK....................",
    "....................KDDDK.....................",
    ".....................KDK......................",
    "......................K......................."
  ] };

  const anchor6 = { x: -4, y: 7, rows: [
    "........................KKKK..................",
    ".........KKK...........KBBBBK.................",
    "........KABBKKK.......KDBBBBDK................",
    ".......KAAABBDDKKKKKKKKDSSSBDK................",
    "......KAAAAABBDDDDDDDDDDDSSBDKKKKKK...KKK.....",
    "......KBAAABBBWWWWWADDDDDDDDDDDDDDDKKKABBK....",
    "......KBBABBBBAAAAAAAAAAAAAAAAAADDDDDAAABBK...",
    ".......KBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAABBK..",
    "........KBBBBBBBBBBBBBBBBBBBBBBAAAAABAAABBBK..",
    ".........KKKKKKDDDBBBBBBBBBBBBBBBBBBBBABBBBK..",
    "...............KKKKKKKDSSDDDDDDDBBBBBBBBBBK...",
    ".....................KDSSSBDKKKKKKKDDDBBBK....",
    ".....................KASSSBDK......KKKKKK.....",
    "....................KDASSSBDK.................",
    ".....K..............KDACSSBDK.................",
    "....KDK.............KDACSSBDK.................",
    "....KDDK............KDACSSBDK.................",
    "...KDDADK...........KASCSBBDK.................",
    "...KDDAADK..........KASCSBBDK.............K...",
    "...KDAAAADK.........KASCSBDDK...........KKDK..",
    "..KDDAAAAAK.........KASCSBDDK..........KDDDK..",
    "..KDAAAAAAAK.......KDASSSBDDK.........KDDDSK..",
    "..KDAAAABBBDK......KDASSSBDDK.......KKDDSSBDK.",
    ".KDAAAAAADBBDK.....KDASSSBDDK......KDDSSSBBDK.",
    ".KDBBAAAABDDDDK....KDASSSBDDK....KKDSSSSSBBDK.",
    ".KDBDDBAAADKKK.....KASSSBBDK....KDDSSSSSBBBBK.",
    "KDDDKDDAAABDK......KASSSBBDK...KDDDSSSSBBBBBK.",
    "KDKKKDDBAABDDK.....KASSSBBDK....KKSSSSBBBBBBK.",
    ".K...KDDBAADDKK...KDASSSBBDK.....KSSSSBBDBBBDK",
    ".....KDDBAABDDDKKKKDASSSBBDK.....KSSSBBBDDDBDK",
    "......KDDBAAADDDDDKDBSSSBDDK..KKKSSSBBBDKDDDDK",
    "......KDDBBBAAADDDDDBSSSBDDKKKDDDSSSBBDK.KKDDK",
    ".......KDDBBBBAADDDBSSSSBDDDDDDSSSSBBBDK...KK.",
    "........KDBBBBBBBDDBSSSSBDDDDSSSBBBBBDK.......",
    ".........KDBBBBBBBBBSSSBBDBBBBBBBBBDDK........",
    "..........KDDBBBBBBBSSSBBBBBBBBBBDDDK.........",
    "...........KDDDDDBBBSSSBBBBBBBDDDDKK..........",
    "............KDDDDDDBBSSBBBBBDDDDKK............",
    ".............KKDDDDDBBSBBBBDDDKK..............",
    "...............KKKDDBBBBBBDDKK................",
    "..................KKDBBBDDKK..................",
    "....................KDBDKK....................",
    "....................KDDDK.....................",
    ".....................KDK......................",
    "......................K......................."
  ] };

  const ring = { x: 15, y: -2, rows: [
    "......KKK......",
    "....KKSSSKK....",
    "...KSCCBBSSK...",
    "..KSCCCBBBBSK..",
    ".KSCCCKKKBBBSK.",
    ".KCCCK...KBBSK.",
    "KSCCK.....KBBSK",
    "KSBBK.....KBBSK",
    "KSBBK.....KBBSK",
    ".KSBBK...KBBAK.",
    ".KSBBBKKKBBASK.",
    "..KSBBBBBBASK..",
    "...KSSBBBASK...",
    "....KKSSSKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const step = Math.round(3 * Math.sin(phase));
    paint([anchor0, anchor1, anchor2, anchor3, anchor4, anchor5, anchor6][step+3]);
    paint(ring);
    for (const side of [-1, 1]) {
      const glow = side > 0 ? pulse(t, 8, 13, 15, 21) : pulse(t, 35, 41, 44, 49);
      if (glow) shine(22 + side * 18 - Math.round(.75 * step), 29 + Math.round(side * step * .6), Math.round(2 * glow));
    }
    return canvas;
  };
})();
return anchor_16bit;
},
function(){
const lifebuoy_16bit = (() => {
  // 救命浮き輪　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", S: "#6b769b", A: "#98b0d6", C: "#dcf1ff",
    W: "#fffef9", M: "#86122b", E: "#c21734", R: "#ff492c",
    P: "#ff8760", I: "#ffdf9e"
  };

  const hoop = { x: 1, y: 1, rows: [
    "....................KKKKKKK....................",
    "................KKKKRRRRREEKKKK................",
    ".............KKKRRRPPPPPPPRRREEKK..............",
    "............KRRRPPPPPPPPPPPPPRRREKK............",
    "..........KKRPPPPPPRWWWWRRPPPPPPREEKK..........",
    ".........KSSSPPPWWWWWWWWRRRRRPPPPRSSSK.........",
    "........KSSCCWRRWWWWWRRRRRRRRRRPPWCCSSK........",
    ".......KSSCWWWWRRRRRRRRRRRRRRRRRWWWWCSSK.......",
    "......KSSCWWWWWWRRRRRRRRRRRRRRRWWWWWWCSSK......",
    ".....KSSCWWWWWWWCRRRRRRRRRRRRRCWWWWWWWCSSK.....",
    "....KSSCWWWWWWCCCCRRREEEEERRRCCCCWWWWWWCSSK....",
    "....KSCWWWWWWCCCCCCEEMMMMMEECCCCCCWWWWWWCSK....",
    "...KRSCWWWWWCCCCCSSSMKKKKKMSSSCCCCCWWWWWCSMK...",
    "...KRPWWWWWCCCCSSSKKK.....KKKSSSCCCCWWWWWEEK...",
    "..KMRPPWWWAAAASSSK...........KSSSAAAAWWWREEMK..",
    "..KRPPRRWWAAASSSK.............KSSSAAAWWPPREEK..",
    ".KMRPPRRRAAAASSK...............KSSAAAARPPREEMK.",
    ".KMRPPRRRRAASSK.................KSSAARRPPREEMK.",
    ".KRPPIIRRRRASK...................KSARRRRPPREMK.",
    ".KRPPIIRRREMSK...................KSMERRRPPREEK.",
    "KMRPPIIRRREMMK...................KMMERRRPPREEMK",
    "KMRPPIIRRREMK.....................KMERRRPPREEMK",
    "KMRPPRRRREMMK.....................KMMERRPPREEMK",
    "KMRPPRRRREMMK.....................KMMERRPPREEMK",
    "KMRPPRRRREMMK.....................KMMERRPPREEMK",
    "KMERPPRRREMMK.....................KMMERPPREEEMK",
    "KMMRPPRRREMMMK...................KMMMERPPREEMMK",
    ".KMRPPRRRREMSK...................KSMERRPPREEMK.",
    ".KMERPPRRREASK...................KSAERPPREEEMK.",
    ".KMERPPRRRAASSK.................KSSAARPPREEEMK.",
    ".KMMRPPPRCAAASSK...............KSSAAACPPREEMMK.",
    "..KMERPPCCCAASSSK.............KSSSAACCCREEEMK..",
    "..KMMERCCCCCAASSSK...........KSSSAACCCCCEEMMK..",
    "...KMEACCCCCAAASSSKKK.....KKKSSSAAACCCCCAEMK...",
    "...KMSAACCCCCAAAASSSMKKKKKMSSSAAAACCCCCAASMK...",
    "....KSAAACCCCCCAAAAMMMMMMMMMAAAACCCCCCAAASK....",
    "....KSSAAACCCCCCAAMMMMMMMMMMMAACCCCCCAAASSK....",
    ".....KSSAAACCCCCCREEEMMMMMEEEPCCCCCCAAASSK.....",
    "......KSSAAACCCCPPPRREEEEEPPPPPCCCCAAASSK......",
    ".......KSSAAACCRPPPPPPPPPPPPPRRRCCAAASSK.......",
    "........KSSAAAEERRRPPPPPPPRRREEEEAAASSK........",
    ".........KSSSMEEEEEERRRRREEEEEEEEMSSSK.........",
    "..........KKMMMMEEEEEEEEEEEEEEEMMMMKK..........",
    "............KKMMMMMMEEEEEEEMMMMMMKK............",
    "..............KKMMMMMMMMMMMMMMMKK..............",
    "................KKKKMMMMMMMKKKK................",
    "....................KKKKKKK...................."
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const bob = Math.round(1.6 * Math.sin(phase));
    for (const [width, color] of [[4, "K"], [2, "C"]]) {
      for (let i = 0; i < 64; i++) {
        const a = i * Math.PI / 32;
        const b = (i + 1) * Math.PI / 32;
        const radius = u => 22 + 2.4 * Math.cos(4 * u);
        const height = u => 24 + Math.round(Math.sin(u) * radius(u) + 1.8 * Math.sin(phase - .8) + Math.cos(u) ** 2 * 1.5);
        stroke(24 + Math.round(Math.cos(a) * radius(a)), height(a),
          24 + Math.round(Math.cos(b) * radius(b)), height(b), width, color);
      }
    }
    paint(hoop, 0, bob);
    return canvas;
  };
})();
return lifebuoy_16bit;
},
function(){
const shipswheel_16bit = (() => {
  // 舵輪　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffc779", F: "#ffe6a9"
  };

  const wheel = { x: 5, y: 5, rows: [
    ".................KKKKKKK.................",
    "..............KKKJJJJJJJKKK..............",
    "...........KKKJJJIIIIIIIJJJKKK...........",
    "..........KHJJIIITTTTTTTIIIJJHK..........",
    "........KKJJIITTTTTTTTTTTTTIIJJKK........",
    ".......KHJIIFTTTTTHHHHHTTTTTTIIJHK.......",
    "......KHJIFFTTTHHHKKKKKHHHTTTTIIJHK......",
    ".....KHJFFTTTHHKKK.....KKKHHTTTTIJHK.....",
    "....KHJFTTTHHKK...........KKHHTTTIJHK....",
    "....KJIITTHKK...............KKHTTIIJK....",
    "...KHJITTHK...................KHTTIJHK...",
    "..KHJITTTK.....................KTTTIJHK..",
    "..KHJITTHK.....................KHTTIJHK..",
    "..KJITTTK.......................KTTTIJK..",
    ".KHJITTHK.......................KHTTIJHK.",
    ".KHJITTK.........................KTTIJHK.",
    ".KJITTTK.........................KTTTIJK.",
    "KHJITTHK.........................KHTTIJHK",
    "KHJITTK...........................KTTIJHK",
    "KHJITTK...........................KTTIJHK",
    "KHJITTK...........................KTTIJHK",
    "KHJITTK...........................KTTIJHK",
    "KHJITTTK.........................KTTTIJHK",
    "KHHJITTK.........................KTTIJHHK",
    ".KHJITTK.........................KTTIJHK.",
    ".KHJITTTK.......................KTTTIJHK.",
    ".KHHJITTK.......................KTTIJHHK.",
    "..KHJITTTK.....................KTTTIJHK..",
    "..KHHJITTK.....................KTTIJHHK..",
    "..KHHJIITTK...................KTTIIJHHK..",
    "...KHHJITTTKK...............KKTTTIJHHK...",
    "....KHHJITTTTKK...........KKTTTIIJHHK....",
    "....KHHHJIITTTTKKK.....KKKTTTTIIJHHHK....",
    ".....KHHHJIITTTTTTKKKKKTTTTTTIIJHHHK.....",
    "......KHHHJJIITTTTTTTTTTTTTIIJJHHHK......",
    ".......KHHHHJJIIITTTTTTTIIIJJHHHHK.......",
    "........KKHHHHJJJIIIIIIIJJJHHHHKK........",
    "..........KHHHHHHJJJJJJJHHHHHHK..........",
    "...........KKKHHHHHHHHHHHHHKKK...........",
    "..............KKKHHHHHHHKKK..............",
    ".................KKKKKKK................."
  ] };

  const hub = { x: 17, y: 17, rows: [
    "......KKKKK......",
    "....KKJJJJJKK....",
    "...KJOOOOOJJJK...",
    "..KOGGGOOOOOJJK..",
    ".KOGGGGGGGGOOJHK.",
    ".KOGGYWHTHGOOJJK.",
    "KOOGGYHFFTHGOOJK.",
    "KOOGGHTTTTTHOJJHK",
    "KOOGGHHTTTHHOJJHK",
    "KHOJGHHHTHHHOJJHK",
    ".KOOGGHHHHHOJJHK.",
    ".KHOJJJHHHJJJJHK.",
    ".KHHJJJJJJJJJHHK.",
    "..KHHHJJJJJHHHK..",
    "...KHHHHHHHHHK...",
    "....KKKHHHKKK....",
    ".......KKK......."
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
    const t = frame % 72;
    const turn = pulse(t, 5, 26, 29, 58) + .14 * pulse(t, 24, 31, 32, 41) - .08 * pulse(t, 55, 60, 61, 68);
    const spokes = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 4 * i + turn;
      const u = Math.cos(a), v = Math.sin(a);
      const x = 25 + Math.round(24 * u), y = 25 + Math.round(24 * v);
      spokes.push([u, v]);
      stroke(25, 25, x, y, 5, "K");
      stroke(25, 25, x, y, 3, "H");
      stroke(24, 24, x - 1, y - 1, 1, "T");
      disk(x, y, 3, "K");
      disk(x, y, 2, "J");
      disk(x - 1, y - 1, 1, "T");
      dot(x - 1, y - 1, "I");
    }
    paint(wheel);
    for (const [u,v] of spokes) {
      const x = 25 + Math.round(u * 16), y = 25 + Math.round(v * 16);
      disk(x, y, 2, "H");
      disk(x, y, 1, "G");
      dot(x, y - 1, "F");
    }
    paint(hub);
    return canvas;
  };
})();
return shipswheel_16bit;
},
function(){
const fishhook_16bit = (() => {
  // 釣り針　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const hook = { x: 3, y: 6, rows: [
    ".KKKKKKKK..........................",
    "KKKKKKKKKK.........................",
    "KKBAAAABKK.........................",
    "KKBCCCABKK.........................",
    "KKBCCCABKK.........................",
    "KKBCCCABKK.........................",
    "KKBCCCABKK.........................",
    "KKBCWWABKK.........................",
    "KKBCWWABKK.........................",
    "KKBCWWABKK.........................",
    "KKBCWWABKK.........................",
    "KKBCWWABKK................KKK......",
    "KKBCWWABKK...............KKKKK.....",
    "KKBCWWABKK...............KKBKKK....",
    "KKBCWWABKK..............KKKBBKK....",
    "KKBCWWABKK..............KKBABKKK...",
    "KKBCWWABKK.............KKKBWBBKK...",
    "KKBCWWABKK.............KKBAWABKKK..",
    "KKBCWWABKK............KKKBWWABBKK..",
    "KKBCWWABKK............KKBAWWAABKKK.",
    "KKBCCCABKK............KKBWWWAABBKK.",
    "KKBCWCABKK...........KKKBWWAAABBKKK",
    "KKBCWCABKK...........KKBWAAAAAABBKK",
    "KKBCWCABKK..........KKKBAABAAAABBKK",
    "KKBCWCABKK..........KKBAABBAWAABBKK",
    "KKBCCCABKK.........KKKBABKBBWAABBKK",
    "KKBCCCABKK.........KKBBKKKBBWAABBKK",
    "KKBCCCABKK.........KKBKKKKBBWAABBKK",
    "KKBCCCABKK.........KKKKKKKBBWAABBKK",
    "KKBCCCSBKK..........KKK.KKBBWAABBKK",
    "KKBCCCSBKKK.............KKBBWAABBKK",
    "KKBCCCASBKK............KKKBAWAABBKK",
    "KKKBCCCSBKK............KKBBAAAABBKK",
    ".KKBCCCSAKKK..........KKKBAAAABBBKK",
    ".KKBBCCCABKKK........KKKBBAACCBBKKK",
    ".KKKBCCCAABKKKKK...KKKKKBAACCCBBKK.",
    "..KKBBCCCAAAKKKKKKKKKKBAAACCCBBKKK.",
    "..KKKBBCCCAAABBKKKKKBBAACCCCBBBKK..",
    "...KKBBACCCAAAAABBBBAAACCCCBBBKKK..",
    "...KKKBBACCCCCAAAAAAAACCCBBBBKKK...",
    "....KKBBBACCCCCCCCAAAACCBBBBKKK....",
    "....KKKBBBBAAAAAAAAAAABBBBKKKK.....",
    ".....KKKKBBBBAAAAABBBBBBBKKKK......",
    "......KKKKKBBBBBBBBBBBBKKKK........",
    "........KKKKKKKBBBBBKKKKKK.........",
    "..........KKKKKKKKKKKKKK...........",
    "..............KKKKKKK.............."
  ] };

  const loop = { x: 0, y: -1, rows: [
    ".....KKKKK.....",
    "...KKAAAAAKK...",
    "..KAAWWAAAAAK..",
    ".KAAWWWBBAAAAK.",
    ".KAWWWKKKBBAAK.",
    "KAWWWK...KBBAAK",
    "KAWWK.....KBAAK",
    "KAABK.....KBAAK",
    "KBAAKK...KKAABK",
    ".KAAAAKKKAAAAK.",
    ".KBAAAAAAAAABK.",
    "..KBDSSSSSDBK..",
    "...KDDDDDDDK...",
    "....KKBBBKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 8, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const angle = Math.sin(t * Math.PI / 32) * .145;
    const offset = y => (y - 6) * angle;
    bend(hook, (j, y) => offset(y));
    paint(loop);
    const u = t - 11;
    if (u >= 0 && u < 25) {
      const a = Math.min(Math.PI * .5, u * .13);
      const x = 21 + Math.round(11 * Math.sin(a));
      const y = u < 12 ? 35 + Math.round(11 * Math.cos(a)) : 35 - (u - 12);
      shine(x + Math.round(offset(y)) - (u > 19 ? 1 : 0), y, u > 20 ? 1 : 2);
    }
    return canvas;
  };
})();
return fishhook_16bit;
},
function(){
const fishingfloat_16bit = (() => {
  // 釣り浮き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", J: "#aa5128",
    Y: "#ffec76"
  };

  const float = { x: -1, y: -1, rows: [
    "..............KKK..............",
    ".............KEEEK.............",
    "............KRWWWRK............",
    "...........KEPWWWREK...........",
    "...........KEPPRRREK...........",
    "...........KEPPRRREK...........",
    "...........KEPPRRREK...........",
    "...........KEYYYYYEK...........",
    "...........KEYYYYYEK...........",
    "...........KEYYYYYEK...........",
    "............KEEEEEK............",
    "............KJJJJJK............",
    "..........KKKMEEEMKKKK.........",
    "........KKMERRRRREEMMMK........",
    "......KKMRRRRRPPPPRREEMKK......",
    ".....KMRRRPPPPPPPRRRRREEMK.....",
    "....KMRRRPPWWWPPPRRRRRREEMK....",
    "...KMERPPPWWWWPPRRRRRRREEMMK...",
    "..KWERPPPWWWPPPRRRRRRRRREEMMK..",
    "..KERPPPWWWPPPRRRRRRRRRRREEMK..",
    ".KMRRPPWWWPPRRRRRRRRRRRRRREMMK.",
    ".KERPPWWWPPPRRRRRRRRRRRRRREEMK.",
    "KWERPPWWPPPPRRRRRRRRRRRRRREEMK.",
    "KEEPPPPPPPPRRRRRRRRRRRRRREEEMMK",
    "KEEPPPWWWPPRRRRRRRRRRRRREEEEMMK",
    "KMEEEEWWWRRRRRRRRRRRRRREEEEEMMK",
    "KWMMEEEERRRRRRRRRRRRREEEEEMMMAK",
    "KCWWMMEEEEEERRRRREEEEEEEMMMAAAK",
    "KSWWWWMMMMEEEEEEEEEMMMMMMAACASK",
    ".KCWWWWWWWWMMMMMMMMMWWWAAAAAAK.",
    ".KCWWWWWWWWWWWWWWWWWWWWAAACAAK.",
    ".KSCWCCWWWWWWWWWWWWWWCAAAACASK.",
    "..KACWCCCCWWWWWWCCCCCCAAACAAK..",
    "..KSCCWCCCCCCCCCCCCCCAAACCASK..",
    "...KSACCCCCCCCCCCCCCCAACCASK...",
    "...KSSACCCCCCCCCCCCCACCAASSK...",
    "....KSSSACCCCCCCCCCCCAASSSK....",
    ".....KSSSSAACCCCCCCAASSSSK.....",
    "......KKSSSSSAAAAASSSSSKK......",
    "........KKSSSSSSSSSSSKK........",
    "..........KKKSSSSSKKK..........",
    "............KSSSBDK............",
    "............KSBBBDK............",
    "............KSDBDBK............",
    "...........KBKKDKKBK...........",
    "...........KBK.K.KBK...........",
    "...........KBK...KBK...........",
    "............KBKKKBK............",
    ".............KBBBK.............",
    "..............KKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 8, 1, 1);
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
    const sink = pulse(t, 20, 25, 27, 34);
    const crest = pulse(t, 32, 36, 37, 44) - .54 * pulse(t, 43, 46, 47, 54);
    const phase = t * Math.PI / 30;
    const y = Math.round(Math.sin(phase) * .48 + 4 * sink - .72 * crest);
    const lean = .12 * Math.sin(phase * 2) + .14 * sink;
    bend(float, (j, v) => (v < 11 ? v - 11 : v > 38 ? v - 38 : 0) * 1.8 * lean, y);
    return canvas;
  };
})();
return fishingfloat_16bit;
},
function(){
const minecart_16bit = (() => {
  // トロッコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#31233a", B: "#50455a", S: "#766c7d",
    A: "#a19aac", C: "#eee2dd", W: "#fffef9"
  };

  const bin = { x: -2, y: -2, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".......KKKKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK..",
    ".....KKKKKAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "...KKKKKAACCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAKK.",
    ".KKKKKAACCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAAAAKKK",
    "KKKKAACCADDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDAAAAAAABBKK",
    "KKAAAAADDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAAAABBBBKK",
    "KKAAADDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAAAABBBBBKKK",
    "KKACCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCAAAAABBBBBDKKK.",
    "KKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABBBBBBDDKK..",
    "KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBBBBBDDKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDSBBDDKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDSBBDKKK..",
    "KKKKDSSBABBBSSSAAAAAAAAAAAAAAAASABBBBSSSSBBBBSDBDDKK...",
    ".KKKDSSSCWWABSSAAAAAAAAAAAAAASSSCWWABSSSBBBBDSDBDDKK...",
    "..KKDDSSDAAADSSSAAAAAAAAASSSSSSBDAAADSSSBBBBDSBBDDKK...",
    "..KKKDSSBAAABSSSAAAAAASSSSSSSSSBAAAASSSSBBBBDSBBDKKK...",
    "...KKDSSBADBBSSSAASSSSSSSSSSSSSAAADBSSSSBBBBSDBDDKK....",
    "...KKDDSSAABBBSSSSSSSSSSSSSSSSSAABBBSSSBBBBDSDBDDKK....",
    "...KKDDSSAAABBSSSSSSSSSSSSSSSSBAABBBSSSBBBBDSBBDDKK....",
    "...KKKDSSBAABBSSSSSSSSSSSSSSSSBAABBBSSSBBBBDSBBDKKK....",
    "....KKDSSSAABBBSSSSSSSSSSSSSSSBAABBBSSSBBBBSDBDDKK.....",
    "....KKDDSSAAABBSSSSSSSSSSSSSSSBAABBSSSSBBBDSDBDDKK.....",
    "....KKDDSSBAABBSSSSSSSSSSSSSSSBAABBSSSBBBBDSBBDDKK.....",
    "....KKKDSSBABBBSSSSSSSSSSSSSSBABBBBSSSBBBBDSBBDKKK.....",
    ".....KKDDSSCWWABSSSSSSSSSSSSSBCWWABSSSBBBBSDBDDKK......",
    ".....KKDDSSDAAADAAAAAAAAAAAASBDAAADSSSBBBDSDDDDKK......",
    ".....KKDDSSBAAABBBBBBBBBBBBBSBAAAABSSBBBBDDDDDDKK......",
    ".....KKKDDSBADBBSSSSSSSSSSSSBBAADBSSSBBDDDDDDDKKK......",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "......KKDAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDDDKKKK.......",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK........",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK..........",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................"
  ] };

  const axle = { x: 6, y: 30, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK",
    "KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const tire = { x: 5, y: 29, rows: [
    "......KKKKK......",
    "....KKBBBBBKK....",
    "...KBSSSSSBBBK...",
    "..KSAAADDDSSBBK..",
    ".KSAADDBBBDDSBDK.",
    ".KSADDBBBBBDDBBK.",
    "KSSADBBBBBBBDSBK.",
    "KSSDBBBBBBBBBDBDK",
    "KSSDBBBBBBBBBDBDK",
    "KDSDBBBBBBBBBDBDK",
    ".KSSDBBBBBBBDBDK.",
    ".KDSDDBBBBBDDBDK.",
    ".KDDBDDBBBDDBDDK.",
    "..KDDDBDDDBDDDK..",
    "...KDDDDDDDDDK...",
    "....KKKDDDKKK....",
    ".......KKK......."
  ] };

  const cap = { x: 9, y: 33, rows: [
    "...KKK...",
    "..KAAAK..",
    ".KCWWAAK.",
    "KBCWWAABK",
    "KBCCCAABK",
    "KBBAAABBK",
    ".KBBBBBK.",
    "..KBBBK..",
    "...KKK..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bounce = pulse(t, 7, 9, 10, 14) + pulse(t, 31, 33, 34, 39);
    const turn = t * Math.PI / 24;
    paint(axle);
    paint(bin, 0, -Math.round(bounce * 2));
    for (const dx of [0,21]) {
      paint(tire, dx);
      for (let i = 0; i < 4; i++) {
        const a = turn + i * Math.PI / 2;
        stroke(13 + dx, 37, 13 + dx + Math.round(Math.cos(a) * 5), 37 + Math.round(Math.sin(a) * 5), 2, "S");
      }
      paint(cap, dx);
    }
    return canvas;
  };
})();
return minecart_16bit;
},
function(){
const railtrack_16bit = (() => {
  // 線路　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const sleepers = { x: -2, y: 1, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.........",
    "........KOOOOCCSSSSSSSOOOOOIIIICCSSSSSSSOOOOK........",
    "........KOOOOSSSSSSSSSOOOOOOOOOSSSSSSSSSOOOOK........",
    "........KJJJJDDDDDDDDDHHJJJJJJJDDDDDDDDDJJJJK........",
    "........KHHHHDDDDDDDDDHHHHHHHHHDDDDDDDDDHHHHK........",
    ".........KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".....................................................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.......",
    "......KOOOOCCSSSSSSSOOOOOOOOIIIIICCSSSSSSSOOOOK......",
    "......KOOOOSSSSSSSSSOOOOOOOOOOOOOSSSSSSSSSOOOOK......",
    "......KJJJJDDDDDDDDDHHHHHHJJJJJJJDDDDDDDDDJJJJK......",
    "......KHHHHDDDDDDDDDHHHHHHHHHHHHHDDDDDDDDDHHHHK......",
    ".......KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".....................................................",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.....",
    "....KOOOOCCSSSSSSSOOOOOOOOOOOIIIIIICCSSSSSSSOOOOK....",
    "....KOOOOSSSSSSSSSOOOOOOOOOOOOOOOOOSSSSSSSSSOOOOK....",
    "....KJJJJDDDDDDDDDJJHHHHHHHHJJJJJJJDDDDDDDDDJJJJK....",
    "....KHHHHDDDDDDDDDHHHHHHHHHHHHHHHHHDDDDDDDDDHHHHK....",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....................................................",
    ".....................................................",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK...",
    "..KOOOOCCSSSSSSSOOOOOOOOOOOOOOIIIIIIICCSSSSSSSOOOOK..",
    "..KOOOOSSSSSSSSSOOOOOOOOOOOOOOOOOOOOOSSSSSSSSSOOOOK..",
    "..KJJJJDDDDDDDDDJJJJJHHHHHHHHHJJJJJJJDDDDDDDDDJJJJK..",
    "..KHHHHDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDHHHHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....................................................",
    ".....................................................",
    ".....................................................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.",
    "KOOOOCCSSSSSSSOOOOOOOOOOOOOOOOOIIIIIIIOCCSSSSSSSOOOOK",
    "KOOOOSSSSSSSSSOOOOOOOOOOOOOOOOOOOOOOOOOSSSSSSSSSOOOOK",
    "KJJJJDDDDDDDDDJJJJJJJJHHHHHHHHHHJJJJJJJDDDDDDDDDJJJJK",
    "KHHHHDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHDDDDDDDDDHHHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const rails = { x: 3, y: -1, rows: [
    "..........KKKKK.............KKKKK..........",
    ".........KBCASBK...........KBCASBK.........",
    ".........KBCASBK...........KBCASBK.........",
    ".........KBCASBK...........KBCASBK.........",
    "........KBCASBK.............KBCASBK........",
    "........KBCASBK.............KBCASBK........",
    "........KBCASBK.............KBCASBK........",
    "........KBCASBK.............KBCASBK........",
    "........KBCASBK.............KBCASBK........",
    "........KBCASBK.............KBCASBK........",
    ".......KBCASBK...............KBCASBK.......",
    ".......KBCASBK...............KBCASBK.......",
    ".......KBCASBK...............KBCASBK.......",
    ".......KDDDDDK...............KDDDDDK.......",
    ".......KBCASBK...............KBCASBK.......",
    "......KBCASBK.................KBCASBK......",
    "......KBCASBK.................KBCASBK......",
    "......KBCASBK.................KBCASBK......",
    "......KBCASBK.................KBCASBK......",
    "......KBCASBK.................KBCASBK......",
    "......KBCASBK.................KBCASBK......",
    ".....KBCASBK...................KBCASBK.....",
    ".....KBCASBK...................KBCASBK.....",
    ".....KBCASBK...................KBCASBK.....",
    ".....KBCASBK...................KBCASBK.....",
    ".....KBCASBK...................KBCASBK.....",
    "....KBCASBK.....................KBCASBK....",
    "....KBCASBK.....................KBCASBK....",
    "....KBCASBK.....................KBCASBK....",
    "....KBCASBK.....................KBCASBK....",
    "....KDDDDDK.....................KDDDDDK....",
    "....KBCASBK.....................KBCASBK....",
    "...KBCASBK.......................KBCASBK...",
    "...KBCASBK.......................KBCASBK...",
    "...KBCASBK.......................KBCASBK...",
    "...KBCASBK.......................KBCASBK...",
    "...KBCASBK.......................KBCASBK...",
    "...KBCASBK.......................KBCASBK...",
    "..KBCASBK.........................KBCASBK..",
    "..KBCASBK.........................KBCASBK..",
    "..KBCASBK.........................KBCASBK..",
    "..KBCASBK.........................KBCASBK..",
    "..KBCASBK.........................KBCASBK..",
    ".KBCASBK...........................KBCASBK.",
    ".KBCASBK...........................KBCASBK.",
    ".KBCASBK...........................KBCASBK.",
    ".KBCASBK...........................KBCASBK.",
    ".KBCASBK...........................KBCASBK.",
    ".KBCASBK...........................KBCASBK.",
    "KBAASBK.............................KBAASBK",
    ".KKKKK...............................KKKKK."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(sleepers);
    paint(rails);
    const level = t * 1.7 - 14;
    rails.rows.forEach((row, j) => {
      const y = rails.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = rails.x + i;
        const d = y + (x - 24) * .18 - level;
        if (d >= 0 && d <= 6 && "SAC".includes(row[i])) dot(x, y, d < 4 ? "W" : "C");
      }
    });
    for (const side of [-1,1]) {
      const x = 24 + side * 14;
      if (Math.abs(29 + side * 2.5 - level) < 3) shine(x, 29, 2);
    }
    return canvas;
  };
})();
return railtrack_16bit;
},
function(){
const haybale_16bit = (() => {
  // 干し草の俵　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#99461a", O: "#bf6416",
    T: "#df921d", G: "#fdb729", Y: "#ffe778", I: "#ffe69d",
    F: "#ffe6a9"
  };

  const bale = { x: -2, y: -2, rows: [
    "................KKKKKK................................",
    "............KKKKKKKKKKKKKK............................",
    "..........KKKKKKKJJJJKKKKKKKKK........................",
    ".........KKKKJJTTTTOOOOJJKKKKKKKK.....................",
    ".......KKKKJJTTTGGGGTTTOOOJJJKKKKKKKK.................",
    ".....KKKKKJTGGGGYYYYYGGGGTTOOJJJKKKKKKKKK.............",
    "....KKKKJGGGYYYYYYYYYYYYYGGGGGTOJJJJKKKKKKK...........",
    "...KKKJJGGGYYYYYYYYYYYYYYYYYYYGGGGGJJJJJKKKK..........",
    "...KKJJOGYYYTTYYYYYYYYYYYYYYYYYYYGGGGGJJJJKKK.........",
    "..KKKJOGYYYYYYTTTTYYYYYYYYYYYYGGGFFFFGGGGJJKKK........",
    "..KKJJGYYYYYYYYYYYTTTTYYYYYYYFFFFFFFFTGGGGGJKKKK......",
    ".KKKJTGGGOOYYYYYYYYYYYTTYYGYYFFFFFJJJJTTTGGGGKKKK.....",
    ".KKJJYYYGGGOOOOGGGGYYYYYYGYYYTTJJGGGGGJJTTTGGGJKKK....",
    "KKKJGGGGYYYYYGGOOOGGGGGGGYYYTJJGGGGGGGGGJJTTGGGJKKK...",
    "KKJTGGGGGGGGGYYYYYOOOOGJYYYTJGGGGGGGGGGGGGJTTGGJJKKK..",
    "KKJGIIIIGGGGGGGGGGYYYGOYYYTJGGGGGGGGGGGGGGGJTTGGJJKK..",
    "KKJGIIIIIIIIIIGGGGGGGGGYYTJGGGGGGGGGGGGGGGGGJTTGGJKK..",
    "KKJTGGGIIIIIIIIIIIIIGJGGTJJGGGGGGGGGGGGGGGGGJJTGGJKK..",
    "KKJTGGGGGGGGGIIIIIIIIGGTTJGGGGGGGGGGGGGGGGGGGJTTGGKK..",
    "KKKTGGGGGGGGGGGGGGGIIGGTJGGGGGGGGGGGGGGGGGGGGGJTGGKKK.",
    ".KKTTTTGGGGGGGGGGGGGJGTTJGGGGGGGGGGGGGGGGGGGGGJTTGJKK.",
    ".KKOOOTTTTTGGGGGGGGGJGTTJGGGGGGGGGGGGGGGGGGGGGJTTGJKK.",
    ".KKTTTOOOOTTTTTTGGGGGGTTJGGGGGGGGGGGGGGGGGGGGGJTTGGKKK",
    ".KKTTTYYTTOOOOTTTTTJGGTJGGGGGGGGGGGGGGGGGGGGGGGJTGGJKK",
    ".KKOTTTTYYYYTTOOOOTJGTTJGGGGGGGGGGGGGGGGGGGGGGGJTTGJKK",
    ".KKOTTTTTTTTYYYYTTOJGTTJGGGGGGGGGGGGGGGGGGGGGGGJTTGJKK",
    ".KKJOTTTIIITTTTTYYYJGTTJGGGGGGGGGGGGGGGGGGGGGGGJTTGJKK",
    ".KKJJTTTTTTIIIITTTTJJTTJGGGGGGGGGGGGGGGGGGGGGGGJTTOJKK",
    ".KKKJJJJJTTTTTTIIITJJTTTJGGGGGGGGGGGGGGGGGGGGGJTTIIJKK",
    "..KKJJJJJJJJTTTTTTTJJGTTJGGGGGGGGGGGGGGGGGGGGGJTTIIJKK",
    "..KKJJOOJJJJJJJTTTTTJJTTJGGGGGGGGGGGGGGGGGGGGGJTIIIKKK",
    "..KKKJJOOOOJJJJJJJJTJJTTJGGGGGGGGGGGGGGGGGGGGGJTIIJKK.",
    "..KKJJJOOOOOOOJJJJJJJJTTTJGGGGGGGGGGGGGGGGGGGJTIIIJKK.",
    "..KKKKJJJJOOOOOOOOJJJJOTTJJGGGGGGGGGGGGGGGGGJJTIIJKKK.",
    "...KKKOOJJJJJOOOOOOOOJJTTTJGGGGGGGGGGGGGGGGGJTIIIJKK..",
    "....KKKKOOOOJJJJOOOOOJJOTTTJGGGGGGGGGGGGGGGJTTIIJJKK..",
    ".....KKKKJJJOOOJJJJJOOJJTTTTJGGGGGGGGGGGGGJTTTIIJKKK..",
    ".......KKKJJJJJOOOOJJJOJJTTTTJJGGGGGGGGGJJTTTTJJKKK...",
    "........KKKKJJJJJJJOOJJJJJTTJTTJJGGGGGJJTTTTTJJJKK....",
    ".........KKKKKKJJJJJJJJJJJJTTJJTTJJJJJTTTTTTJJJKKK....",
    "...........KKKKKKKKJJJJJJJJJTTTJJTTTTTTTTTTJJJKKK.....",
    "..............KKKKKKKKJJJJJJJJTTTJJTTTTTTJJJJKKK......",
    "..................KKKKKKKJJJJJJJJTTTTTJJJJJKKKK.......",
    ".....................KKKKKKKKJJJJJJJJJJJJKKKKK........",
    "........................KKKKKKKKKJJJJJKKKKKK..........",
    "............................KKKKKKKKKKKKKK............",
    "................................KKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const roll = Math.sin(t * Math.PI / 32), dx = Math.round(roll);
    paint(bale, dx);
    let prevX = 33 + dx, prevY = 23;
    for (let i = 1; i <= 81; i++) {
      const angle = i * .184 + roll * .32;
      const radius = i * .139;
      const x = 33 + dx + Math.round(Math.cos(angle) * radius);
      const y = 23 + Math.round(Math.sin(angle) * radius * 1.13);
      stroke(prevX, prevY, x, y, 2, "O");
      dot(x, y - 1, "J");
      dot(x, y + 1, "Y");
      prevX = x;
      prevY = y;
    }
    for (const [x,y,u,v] of [[7,9,3,5],[12,4,9,1],[26,8,24,3],[38,9,41,6],[44,32,47,34],[18,33,12,34],[7,24,2,22]]) {
      const flick = Math.round(Math.sin(t * Math.PI / 8 + x));
      stroke(x + dx, y, u + dx + flick, v - flick, 3, "H");
      stroke(x + dx, y, u + dx + flick, v - flick, 1, "Y");
    }
    return canvas;
  };
})();
return haybale_16bit;
},
function(){
const woodclub_16bit = (() => {
  // こん棒　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779", F: "#ffe6a9"
  };

  const club0 = { x: -2, y: -3, rows: [
    ".....................................KKKKK..........",
    ".................................KKKKKKKKKKKKK......",
    "...............................KKKKKKKjjjKKKKKKK....",
    ".............................KKKKKjjjjjjjjjjjKKKK...",
    "............................KKKKjjHHHHHHHHHjjjjKK...",
    "...........................KKKjjjHHJJOOJJJJHHjjKKK..",
    ".........................KKKKjjHHJJOOOOOJJJJHHHjKK..",
    "........................KKKKjjHHJOOTTTOOOOJJJJHjKKK.",
    ".......................KKKjjjHJOTTTTTOOOOOOJJJJHjKK.",
    "......................KKKjjHJJOTTTTTOOOOOOOJJJJHjKKK",
    "......................KKjjHJJOTTTTTTOOOOOOOJJJJHHjKK",
    ".....................KKKjHJJJTFITTTOOOOOOOOJJJJHHjKK",
    ".....................KKjjHJJOIFITTOOOOOOOOJJJJJHHHKK",
    "....................KKKjHJJOTFITTOOOOOOOOOJJJJJHHHKK",
    "................KKKKKKjjHJOTIIITOOOOHOOOOOJJJJJHHHKK",
    "...............KKKKKKKjHJJTIIITTOOHHHHOOOOJJJJJHHjKK",
    "..............KKKTTKjjHJJTTIITTOHHHTTHHOOJJHJJHHHKKK",
    ".............KKKTITTTJHJOTTTTTTHHTTHTHHOJJHJJJHHjKK.",
    "............KKKIITTTJJJOTTTTTTOHTTHTHHOJJJHJJHHHjKK.",
    "............KKTTTTTTJJJOTTTTTOHHTHTTHHJJJHJJJHHjjKK.",
    "............KKKTTTTJJJJTTTTTTHHTHTHHHJJJHJJJHHHjjKK.",
    ".............KKJJTJJJJJTTTTTOOHHHHHOJJJHJJJHHHjjKKK.",
    ".............KKKJJJJJJTTTTTOOOOHHOOJJJJHJJJHHjjKKK..",
    "..............KKjJJJJOTTTTOOOOOOOJJJJJHHJJHHjjKKK...",
    "..............KKKJJJOTTTTOOOOOOJJJJJHHHHJJHHjjKK....",
    "...............KKjJHOTTJOOOOOJJJJJJHHHHJJHHjjKKK....",
    "..............KKKjHOTTOJOOOJJJJJJHHHHJJHHHjjKKK.....",
    "..............KKjjHOTOJOOJJJJJJJHHHHJHHHHjjKKK......",
    "..............KKjjOTOOJOJJJJJJHHHHJHHHHHjjKKK.......",
    ".............KKKjHOOOJOOJJJJJHHHHHHHHHjjjKKK........",
    ".............KKjjOOOOJOJJJJHHHHHHHHjjjjKKKK.........",
    "............KKKjHOOOJOJJJJHHHHHOOHjjjKKKKK..........",
    "............KKjjOOOOJJJJJJHHHOOOOIOjKKKK............",
    "...........KKKjHOOOJJJJJJHHOOOOIIIOjKK..............",
    "..........KKKjjOOOOOJJJHHHOOOIHHIIOjKK..............",
    ".........KKKjjTTOOOJJHHHHHHOOOIIIIOjKK..............",
    ".........KKjjTTTOOJJHHHHHjjjOOOIIOOjKK..............",
    "........KKKjTTTOOJJJHHHHjjjjjjOOOjjKKK..............",
    ".......KKKjjTTOOJJJHHHHjjjjKKKjjjKKKK...............",
    "......KKKjjTTTOOJJHHHHjjKKKKKKKKKKKK................",
    ".....KKKjjTTTOOJJHHHHjKKKKKK.KKKKK..................",
    "...KKKKKjTTTOOJJHHHHjKKKK...........................",
    "..KKKKjjjTTOOJJJHHHjKKK.............................",
    ".KKKjjjjTTTOOJJHHHjKKK..............................",
    ".KKjjjjTTTOOJJHHHjKKK...............................",
    "KKKjjjHTIOOJJHHHjjKK................................",
    "KKjjHJIIOOJJHHHHjKKK................................",
    "KKjJJIOOOOJJHHHjKKK.................................",
    "KKjHJJOOOJJHHHjKKK..................................",
    "KKjHJJJOJJHHHjKKK...................................",
    "KKjjHJJJHHHHjKKK....................................",
    "KKKjjHHHHHHjjKK.....................................",
    ".KKKjjHHHjjjKKK.....................................",
    "..KKKKjjjjjjKK......................................",
    "...KKKKKKKKKKK......................................",
    ".....KKKKKKKK......................................."
  ] };

  const club1 = { x: -2, y: -3, rows: [
    "......................................KKKKK..........",
    "..................................KKKKKKKKKKK........",
    "................................KKKKKKKjjjKKKKK......",
    "...............................KKKKjjjjjjjjjKKKKK....",
    "..............................KKKjjHHHHHHHHjjjKKKK...",
    "............................KKKKjjHHJJOOJJJJHjjjKK...",
    "...........................KKKKjjHHJOOOOOJJJJHHjKKK..",
    "..........................KKKjjjHJOOTTTOOOOJJJHHjKK..",
    ".........................KKKjjHHOTTTTTOOOOOOJJJHjKKK.",
    "........................KKKjjHHOTTTTTOOOOOOOJJJJHjKK.",
    ".......................KKKjjHJOTTTTTOOOOOOOJJJJJHjKKK",
    ".......................KKjjHJJTTTTTOOOOOOOOJJJJJHjjKK",
    "......................KKKjHJJTTFITOOOOOOOOOJJJJJHjjKK",
    ".....................KKKjjHJOTFIIOOOOOOOOOOJJJJHHHjKK",
    "................KKK.KKKjjHJOTFIIOOOOHOOOOOJJJJJHHHjKK",
    "...............KKKKKKKjjHJOTIIITOOHHHHOOOOJJJJJHHHKKK",
    "..............KKKTKKKKjHHJTIIITOHHHTTHHOOJJHJJJHHjKK.",
    ".............KKKTITTjjjHJTTIITTHHTTHTHHOJJHJJJHHHjKK.",
    "............KKKIITTTTJHJOTTTTTOHHTHTHHOJJJHJJJHHjjKK.",
    "............KKTTTTTTJJJJTTTTTTHHTHTTHHJJJHJJJHHHjKKK.",
    "............KKKTTTTJJJJOTTTTTOHHHTTHHJJJHJJJJHHjjKK..",
    ".............KKKJTJJJJJTTTTTTHHTTHHHJJJHJJJJHHHjjKK..",
    "..............KKjJJJJJJTTTTTOOHHHHOJJJJHJJJJHHjjKKK..",
    "..............KKKJJJJJTTTTTOOOOHOOJJJJHHJJJHHjjKKK...",
    "...............KKjJJJOTTTTOOOOOOJJJJJHHHJJJHjjKKK....",
    "...............KKKjJJTTTTOOOOOOJJJJHHHHJJJHHjjKK.....",
    "...............KKKjHOTTOJOOOOJJJJJHHHHJJJHHjjKKK.....",
    "...............KKjHHTTOJOOOJJJJJJHHHJJJHHHjjKKK......",
    "...............KKjHOTOOJOOJJJJJJHHHJJHHHHjjKKK.......",
    "..............KKKjHOOOJOOJJJJJJHHHJHHHHjjjKKK........",
    "..............KKjjOOOOJOJJJJJHHHHHHHjjjjKKKK.........",
    ".............KKKjHOOOJOJJJJJHHHHOOHjjjKKKKK..........",
    "............KKKjjOOOOJOJJJJHHHHOOOIOjKKKK............",
    "............KKjjHOOOJOJJJJJHHOOOOIIOjKK..............",
    "...........KKKjHOOOOOJJJJJHHOOOIHIIOKKK..............",
    "..........KKKjjTTOOOJJJJHHHOOOIHIIIjKK...............",
    ".........KKKjjTTTOOJJJHHHHHHOOOIIIOjKK...............",
    "........KKKjjTTTOOJJJHHHHHjjjOOIOOjKKK...............",
    ".......KKKjjTTTOOJJJHHHHjjjjjjOOjKKKK................",
    ".......KKjjTTTOOJJJHHHHjjjjKKKKKKKKK.................",
    ".....KKKKjHTTOOOJJHHHjjjKKKKKKKKKK...................",
    "...KKKKKjjTTTOOJJHHHjjKKKKKK.........................",
    "..KKKKjjjTTTOOJJJHHjjKKKK............................",
    ".KKKjjjjTTTOOJJJHHjjKKK..............................",
    ".KKjjjjTTTOOJJJHHjjKKK...............................",
    "KKKjjjHTIOOJJJHHjjKKK................................",
    "KKjjHJIIOOOJJHHHjKKK.................................",
    "KKjJJIOOOOJJHHHjKKK..................................",
    "KKjHJJOOOJJHHHjKKK...................................",
    "KKjHJJJOJJHHHjKKK....................................",
    "KKjjHJJJHHHHjKKK.....................................",
    "KKKjjHHHHHHjjKK......................................",
    ".KKKjjHHHjjjKKK......................................",
    "..KKKKjjjjjjKK.......................................",
    "...KKKKKKKKKKK.......................................",
    ".....KKKKKKKK........................................"
  ] };

  const club2 = { x: -2, y: -2, rows: [
    ".......................................KKKKK..........",
    "...................................KKKKKKKKKKK........",
    ".................................KKKKKKKjjjKKKKK......",
    "...............................KKKKKjjjjjjjjjKKKKK....",
    "..............................KKKKjjHHHHHHHHjjjKKKK...",
    ".............................KKKjjjHHJJOOJJJJHjjjKK...",
    "...........................KKKKjjHHJJOOOOOJJJJHHjKKK..",
    "..........................KKKKjjHHJOOTTTOOOOJJJHHjKK..",
    ".........................KKKjjjHJOTTTTTOOOOOOJJJHjKKK.",
    "........................KKKjjHJJOTTTTTOOOOOOOJJJJHjKK.",
    "........................KKjjHJJOTTTTTOOOOOOOJJJJJHjKKK",
    ".......................KKKjHJJOTFITTOOOOOOOOJJJJJHjjKK",
    "......................KKKjjHJOTFIITOOOOOOOOOJJJJJHjjKK",
    ".................KKK.KKKjjHJJTFIITOOOOOOOOOOJJJJHHHjKK",
    "................KKKKKKKjjHJJTIIITOOOOHOOOOOJJJJJHHHjKK",
    "...............KKKTKKKKjHHJTIIITTOOHHHHOOOOJJJJJHHHKKK",
    "..............KKKTITTjjjHJTTIITTOHHHTTHHOOJJHJJJHHjKK.",
    ".............KKKIITTTTJHJTTTTTTTHHTTHTHHOJJHJJJHHHjKK.",
    ".............KKTTTTTTJJJOTTTTTTOHTTHTHHOJJJHJJJHHjjKK.",
    ".............KKKTTTTJJJJTTTTTTOHHTHTTHHJJJHJJJHHHjKKK.",
    "..............KKJJTJJJJJTTTTTTHHTHTHHHJJJHJJJHHHjjKK..",
    "..............KKKJJJJJJJTTTTTOOHHHHHOJJJHJJJJHHHjjKK..",
    "...............KKjJJJJJTTTTTOOOOHHOOJJJJHJJJHHHjjKKK..",
    "...............KKKJJJJTTTTTOOOOOOOJJJJJHHJJHHHjjKKK...",
    "................KKjJHOTTTOOOOOOOJJJJJHHHHJJHHjjKKK....",
    "...............KKKjHJTTTJOOOOOJJJJJJHHHHJJHHjjKKK.....",
    "...............KKjjHOTTJOOOOJJJJJJHHHHJJHHHjjKKK......",
    "...............KKjjOTOOJOOJJJJJJJHHHHJHHHHjjKKK.......",
    "..............KKKjHOOOJOOJJJJJJHHHHJHHHHHjjKKK........",
    "..............KKjjOOOOJOJJJJJJHHHHHHHHHjjjKKK.........",
    ".............KKKjHOOOJOJJJJJHHHHHHHHjjjjKKKK..........",
    "............KKKjjOOOOJOJJJJHHHHHOOHjjjKKKKK...........",
    "............KKjjHOOOJOJJJJJHHHOOOOIOjKKKK.............",
    "...........KKKjHOOOOOJJJJJHHOOOOIIIOjKK...............",
    "..........KKKjjTTOOOJJJJHHHOOOIHHIIOKKK...............",
    ".........KKKjjTTTOOJJJHHHHHHOOOIIIIjKK................",
    "........KKKjjTTTOOJJJHHHHHjjjOOIIOOjKK................",
    ".......KKKjjTTTOOJJJHHHHjjjjjjOOOjjKKK................",
    ".......KKjjTTTOOJJJHHHHjjjjKKKjjjKKKK.................",
    ".....KKKKjHTTOOOJJHHHjjjKKKKKKKKKKKK..................",
    "...KKKKKjjTTTOOJJHHHjjKKKKKK.KKKKK....................",
    "..KKKKjjjTTTOOJJJHHjjKKKK.............................",
    ".KKKjjjjTTTOOJJJHHjjKKK...............................",
    ".KKjjjjTTTOOJJJHHjjKKK................................",
    "KKKjjjHTIOOJJJHHjjKKK.................................",
    "KKjjHJIIOOOJJHHHjKKK..................................",
    "KKjJJIOOOOJJHHHjKKK...................................",
    "KKjHJJOOOJJHHHjKKK....................................",
    "KKjHJJJOJJHHHjKKK.....................................",
    "KKjjHJJJHHHHjKKK......................................",
    "KKKjjHHHHHHjjKK.......................................",
    ".KKKjjHHHjjjKKK.......................................",
    "..KKKKjjjjjjKK........................................",
    "...KKKKKKKKKKK........................................",
    ".....KKKKKKKK........................................."
  ] };

  const club3 = { x: -2, y: -1, rows: [
    "........................................KKKKK..........",
    "....................................KKKKKKKKKKK........",
    "..................................KKKKKKKjjjKKKKK......",
    "................................KKKKKjjjjjjjjjKKKKK....",
    "..............................KKKKKjjHHHHHHHHjjjKKKK...",
    "............................KKKKKjjHHHJJOOJJJJHjjjKK...",
    "...........................KKKKjjjHHJJOOOOOJJJJHHjKKK..",
    "..........................KKKjjjHHJJOOTTTOOOOJJJHHjKK..",
    ".........................KKKjjHHJJOTTTTTOOOOOOJJJHjKKK.",
    ".........................KKjjHJJJOTTTTTOOOOOOOJJJJHjKK.",
    "........................KKKjHJJJOTTTTTOOOOOOOJJJJJHjKKK",
    ".......................KKKjjHJJOTFITTOOOOOOOOJJJJJHjjKK",
    "..................KKK.KKKjjHJJTFFIITOOOOOOOOOJJJJJHjjKK",
    ".................KKKKKKKjjHJJTIIIITOOOOOOOOOOJJJJHHHjKK",
    "................KKKTKKKKjHHJTIIIITOOOOHOOOOOJJJJJHHHjKK",
    "...............KKKTITTjjjHJTTIITTTOOHHHHOOOOJJJJJHHHKKK",
    "..............KKKIITTTTJHJTTTTTTTOHHHTTHHOOJJHJJJHHjKK.",
    "..............KKTTTTTTJJJOTTTTTTOHHTTHTHHOJJHJJJHHHjKK.",
    "..............KKKTTTTJJJJTTTTTTOHHTTHTHHOJJHJJJHHHjjKK.",
    "...............KKJJTJJJJJTTTTTTHHHTHTTHHJJHJJJJHHHjKKK.",
    "...............KKjJJJJJJJTTTTTOOHTHTHHHJJJHJJJHHHjjKK..",
    "...............KKKJJJJJJTTTTTOOOHHHHHOJJJHJJJHHHHjjKK..",
    "................KKjJJJOTTTTOOOOOOHHOOJJJHJJJHHHHjjKKK..",
    "................KKjJjJTTTTOOOOOOOOOJJJJHHJJJHHHjjKKK...",
    "...............KKKjjHTTTJOOOOOOOJJJJJHHHHJJHHHjjKKK....",
    "...............KKjjjOTTJOOOOJJJJJJJHHHHHJJHHHjjKKK.....",
    "...............KKjjHTOOJOOJJJJJJJJHHHHJJHHHjjKKKK......",
    "..............KKKjjOOOJOOJJJJJJJHHHHJHHHHHjjKKKK.......",
    "..............KKjjHOOOJOJJJJJJHHHHHHHHHHHjjKKK.........",
    ".............KKKjjOOOJOJJJJJHHHHHHHHHHHjjjKKK..........",
    "............KKKjjOOOOJOJJJJHHHHHHHHHjjjjKKKK...........",
    "............KKjjHOOOJOJJJJJHHHHOOOHjjjKKKKK............",
    "...........KKKjHOOOOOJJJJJHHHOOOOIIOjKKKK..............",
    "..........KKKjjTTOOOJJJJHHHOOOIHIIIOjKK................",
    ".........KKKjjTTTOOJJJHHHHHHOOOIHIIOKKK................",
    "........KKKjjTTTOOJJJHHHHHjjjOOIIIIjKK.................",
    ".......KKKjjTTTOOJJJHHHHjjjjjjOOOOOjKK.................",
    ".......KKjjTTTOOJJJHHHHjjjjKKjjjjjjKKK.................",
    ".....KKKKjHTTOOOJJHHHjjjKKKKKKKjjKKKK..................",
    "...KKKKKjjTTTOOJJHHHjjKKKKKKKKKKKKKK...................",
    "..KKKKjjjTTTOOJJJHHjjKKKK.....KKKK.....................",
    ".KKKjjjjTTTOOJJJHHjjKKK................................",
    ".KKjjjjTTTOOJJJHHjjKKK.................................",
    "KKKjjjHTIOOJJJHHjjKKK..................................",
    "KKjjHJIIOOOJJHHHjKKK...................................",
    "KKjJJIOOOOJJHHHjKKK....................................",
    "KKjHJJOOOJJHHHjKKK.....................................",
    "KKjHJJJOJJHHHjKKK......................................",
    "KKjjHJJJHHHHjKKK.......................................",
    "KKKjjHHHHHHjjKK........................................",
    ".KKKjjHHHjjjKKK........................................",
    "..KKKKjjjjjjKK.........................................",
    "...KKKKKKKKKKK.........................................",
    ".....KKKKKKKK.........................................."
  ] };

  const club4 = { x: -2, y: -1, rows: [
    ".........................................KKKK..........",
    ".....................................KKKKKKKKKK........",
    "...................................KKKKKKKjjKKKKK......",
    ".................................KKKKKjjjjjjjjKKKKK....",
    "................................KKKKjjHHHHjjjjjjKKKK...",
    "...............................KKKjjjHHJJOOHHHjjjjKKK..",
    ".............................KKKKjjHHJJOOOOOJJJHjjjKK..",
    "............................KKKKjjHHJOOTTTOOOJJJHHjKKK.",
    "...........................KKKjjjHJOTTTTTOOOOOJJJHHjKK.",
    "..........................KKKjjHJJOTTTTTOOOOOOOJJJHjKK.",
    ".........................KKKjjHJJOTTTTTOOOOOOOOJJJJjKK.",
    "........................KKKjjHJJOFITTOOOOOOOOOJJJJJjKKK",
    "..................KKK...KKjjHJJTFIITOOOOOOOOOOJJJJHHjKK",
    ".................KKKKK.KKKjHHJTFIITOOOOOOOOOOJJJJJHHjKK",
    "................KKKTKKKKKjjHJTIIITOOOOHOOOOOOJJJJJHHjKK",
    "...............KKKTITKKKjjHJTIIITTOOHHHHOOOOJJJJJJHHjKK",
    "..............KKKIITTTJjjHJTTIITTOHHHTTHHOOJJJJJJHHHKKK",
    "..............KKTTTTTTTJHJTTTTTTTHHTTHTHHOJJJHJJJHHjKK.",
    "..............KKKTTTTTJJHOTTTTTTOHTTHTHHOJJJHJJJHHHjKK.",
    "...............KKJJTJJJJJTTTTTTOHHTHTTHHJJJHJJJJHHjjKK.",
    "...............KKKJJJJJJJTTTTTTHHTHTHHHJJJJHJJJHHHjKKK.",
    "................KKjJJJJJJTTTTTOOHHHHHOJJJJHJJJHHHjjKK..",
    "................KKKJJJJJTTTTTOOOOHHOOJJJJHJJJHHHHjjKK..",
    ".................KKjJJOTTTTTOOOOOOOJJJJJHHJJJHHHjjKKK..",
    "................KKKjjHOTTTOOOOOOOJJJJJHHHHJJHHHjjKKK...",
    "................KKjjHOTTTJOOOOOJJJJJJHHHHJJHHHjjKKK....",
    "................KKjjHOTTJOOOOJJJJJJHHHHJJHHHjjKKKK.....",
    "...............KKKjHOTOOJOOJJJJJJJHHHHJHHHHjjKKKK......",
    "...............KKjjOOOOJOOJJJJJJHHHHJHHHHHjjKKK........",
    "..............KKKjHOOOOJOJJJJJJHHHHHHHHHjjjKKK.........",
    ".............KKKjjOOOOJOJJJJJHHHHHHHHjjjjKKKK..........",
    "............KKKjjJOOOOJJJJJJHHHHHOOHjjjKKKKK...........",
    "...........KKKjjHOOOOJJJJJJJHHHOOOOIOjKKKK.............",
    "..........KKKjjHTTOOJJJJJJJHHOOOOIIIOKKK...............",
    "..........KKjjHTTTOJJJJJJHHHOOOIHHIOjKK................",
    ".........KKKjHTTTOJJJJJHHHHHHOOIIIIOKKK................",
    "........KKKjjTTTOJJJJJHHHHjjjOOIIOOjKK.................",
    ".......KKKjjTTTOJJJJJHHHjjjjjjOOOjjKKK.................",
    ".....KKKKjjTTTOOJJJJHHHjjjjKKKjjjKKKK..................",
    "...KKKKKjjTTTOOJJJJHHjjjKKKKKKKKKKKK...................",
    "..KKKKjjjTTTOOJJJJHHjjKKKKKK.KKKKK.....................",
    ".KKKjjjjTTTOOJJJJHHjjKKKK..............................",
    ".KKjjjjTTTOOJJJHHHjjKKK................................",
    "KKKjjjHTIOOJJJHHHjjKKK.................................",
    "KKjjHJIIOOOJJHHHjjKKK..................................",
    "KKjJJIOOOOJJHHHjKKKK...................................",
    "KKjHJJOOOJJHHHjKKKK....................................",
    "KKjHJJJOJJHHHjKKK......................................",
    "KKjjHJJJHHHHjKKK.......................................",
    "KKKjjHHHHHHjjKK........................................",
    ".KKKjjHHHjjjKKK........................................",
    "..KKKKjjjjjjKK.........................................",
    "...KKKKKKKKKKK.........................................",
    ".....KKKKKKKK.........................................."
  ] };

  const club5 = { x: -2, y: 0, rows: [
    "..........................................KKKK..........",
    "......................................KKKKKKKKKK........",
    "....................................KKKKKKKjjKKKKK......",
    "..................................KKKKKjjjjjjjjKKKKK....",
    "................................KKKKKjjHHHHHHHHjjKKKK...",
    "..............................KKKKKjjHHJJJOOJJJJjjjKKK..",
    "............................KKKKKjjHHJJJOOOOOJJJJjjjKK..",
    "...........................KKKKjjHHJJOOTTTOOOOJJJHjjKKK.",
    "..........................KKKjjHHJJOTTTTTOOOOOOJJJHjjKK.",
    "..........................KKjjHJJJOTTTTTOOOOOOOJJJHjjKK.",
    ".........................KKKjHJJJOTTTTTOOOOOOOJJJJJHjKK.",
    "........................KKKjjHJJOTFITTOOOOOOOOJJJJJHjKKK",
    "...................KKK.KKKjjHJJTFFIITOOOOOOOOOJJJJJHjjKK",
    ".................KKKKKKKKjjHJJTIIIITOOOOOOOOOOJJJJJHjjKK",
    "................KKKKTKKKKjHHJTIIIITOOOOHOOOOOJJJJJHHHjKK",
    "...............KKKTTITTjjjHJTTIITTTOOHHHHOOOOJJJJJHHHjKK",
    "...............KKTIITTTTJHJTTTTTTTOHHHTTHHOOJJHJJJHHHKKK",
    "...............KKJTTTTTJJJOTTTTTTOHHTTHTHHOJJHJJJJHHjKK.",
    "...............KKKJTTTJJJJTTTTTTOHHTTHTHHOJJHJJJJHHHjKK.",
    "................KKJJTJJJJJTTTTTTHHHTHTTHHJJHJJJJHHHjjKK.",
    "................KKjJJJJJJJTTTTTOOHTHTHHHJJJHJJJHHHHjKKK.",
    "................KKKJJJJJJTTTTTOOOHHHHHOJJJHJJJJHHHjjKK..",
    ".................KKjJJJOTTTTOOOOOOHHOOJJJHJJJJHHHHjjKK..",
    ".................KKjJHJTTTTOOOOOOOOOJJJJHHJJJHHHHjjKKK..",
    "................KKKjHHTTTJOOOOOOOJJJJJHHHHJJHHHHjjKKK...",
    "................KKjjHOTTJOOOOJJJJJJJHHHHHJJHHHjjKKKK....",
    "................KKjjHTOOJOOJJJJJJJJHHHHJJHHHHjjKKKK.....",
    "...............KKKjHOOOJOOJJJJJJJHHHHJHHHHHHjjKKK.......",
    "...............KKjjHOOOJOJJJJJJHHHHHHHHHHHjjKKKK........",
    "..............KKKjHOOOJOJJJJJHHHHHHHHHHHjjjKKKK.........",
    ".............KKKjjOOOOJOJJJJHHHHHHHHHjjjjKKKK...........",
    "............KKKjjJOOOJOJJJJJHHHHOOOHjjjKKKKK............",
    "...........KKKjjTTOOOOJJJJJHHHOOOOIIOjKKKK..............",
    "..........KKKjjTTTOOOJJJJHHHOOOIHIIIOjKK................",
    ".........KKKjjTTTOOOJJJHHHHHHOOOIHIIOKKK................",
    "........KKKjjTTTOOOJJJHHHHHjjjOOIIIIjKK.................",
    ".......KKKjjTTTOOOJJJHHHHjjjjjjOOOOOjKK.................",
    ".....KKKKjjTTTOOOJJJHHHjjjjjKKjjjjjjKKK.................",
    "...KKKKKjjTTTOOOJJJHHjjjKKKKKKKKjjKKKK..................",
    "..KKKKjjjTTTOOOJJJHHjjKKKKKKKKKKKKKKK...................",
    ".KKKjjjjTTTOOOJJJHHjjKKKK......KKKK.....................",
    ".KKjjjjTTTOOOJJHHHjjKKK.................................",
    "KKKjjjHTIOOOJJHHHjjKKK..................................",
    "KKjjHJIIOOOJJHHHjjKKK...................................",
    "KKjJJIOOOOJJHHHjKKKK....................................",
    "KKjHJJOOOJJHHHjKKKK.....................................",
    "KKjHJJJOJJHHHjKKK.......................................",
    "KKjjHJJJHHHHjKKK........................................",
    "KKKjjHHHHHHjjKK.........................................",
    ".KKKjjHHHjjjKKK.........................................",
    "..KKKKjjjjjjKK..........................................",
    "...KKKKKKKKKKK..........................................",
    ".....KKKKKKKK..........................................."
  ] };

  const club6 = { x: -2, y: 1, rows: [
    ".........................................KKKKKK..........",
    ".....................................KKKKKKKKKKKK........",
    "...................................KKKKKKKjjjjKKKK.......",
    "..................................KKKKjjjjjjjjjjKKKK.....",
    "................................KKKKjjjjHHHHHHHjjKKKK....",
    "..............................KKKKKjjjHHJJOOJJJJHjjKKK...",
    ".............................KKKKjjjHHOOOOOOOJJJJHHjKK...",
    "............................KKKjjjHHOTTTTTTOOOOJJJHHKKK..",
    "...........................KKKjjHHJOTTTTTTOOOOOOJJJHjKK..",
    "..........................KKKjjHJJOTTTTTTOOOOOOOJJJJHKKK.",
    "..........................KKjjHJJOTFITTTOOOOOOOJJJJJHjKK.",
    "....................KKK..KKKjHJJOTFIITOOOOOOOOOJJJJHHjKKK",
    "...................KKKKKKKKjHJJOTFIITOOOOOOOOOOJJJJHHjjKK",
    ".................KKKKTKKKKjHJJOTIIITOOOOOOOOOOOJJJJHHHjKK",
    "................KKKKIITJjjHHJOTIIITTOOOHHOOOOOJJJJJHHHjKK",
    "...............KKKIITTTTJHHJOTTIITTOHHHHHHOOOOJJJJHHHHKKK",
    "...............KKTTTTTTJJHJOTTTTTTOHTTHTHHOOOJHJJJHHHjKK.",
    "...............KKKTTTTJJJJOOTTTTTOHTTHTTHHOOJHJJJHHHHjKK.",
    "................KKJJTJJJJJOTTTTTTHHTHTTHHOJJJHJJJHHHjKKK.",
    "................KKKJJJJJJJTTTTTTHHTHTHHHHJJJHJJJHHHjjKK..",
    ".................KKjJJJJJOTTTTTOOHHHHHHHJJJHJJJHHHHjjKK..",
    ".................KKKJJJJOTTTTTOOOOHHHOJJJJHJJJJHHHjjKKK..",
    "..................KKjJJOTTTTOOOOOOOOJJJJJJHJJJHHHjjjKK...",
    ".................KKKjHOTTTJOOOOOOOJJJJJJJHHJJHHHjjjKKK...",
    ".................KKjjJOTTJOOOOOOJJJJJJJHHHHJJHHjjjKKK....",
    "................KKKjHOTOOJOOOOJJJJJJJHHHHHJJHHjjKKKK.....",
    "................KKjjOOOOJOOOJJJJJJJHHHHHJJHHjjjKKKK......",
    "...............KKKjHOOOJOOOJJJJJJHHHHHJHHHHjjjKKK........",
    "..............KKKjjOOOJOOOJJJJJHHHHHHHHHHHjjKKKK.........",
    ".............KKKjjOOOOJOOJJJJHHHHHHHHHHjjjKKKKK..........",
    "............KKKjjJOOOJOJJJJJHHHHHOOHjjjKKKKKK............",
    "...........KKKjjJOOOOOJJJJJJHHHOOOOIOjKKKKK..............",
    "...........KKjjJTTOOOJJJJHHHHOOOOIIIOjKK.................",
    "..........KKKjJTTTOOJJJHHHHHOOOIHHIIOKKK.................",
    ".........KKKjHTTTOOJJJHHHHHHHOOOIIIIjKK..................",
    "........KKKjHTTTOOJJJHHHHHHjjjOOIIOOjKK..................",
    "......KKKKjTTTTOOJJJHHHHHjjjjjjOOOjjKKK..................",
    "...KKKKKKjTTTTOOJJJHHHHjjjjKKKKjjjKKKK...................",
    "..KKKKKjjTTTOOOJJJHHHjjKKKKKKKKKKKKKK....................",
    ".KKKjjjjTTTOOOJJJHHHjjKKKKKK..KKKKK......................",
    ".KKjjjjTTTOOOJJHHHHjKKKK.................................",
    "KKKjjjHTIOOOJJHHHHjKKKK..................................",
    "KKjjHJIIOOOJJHHHHjKKK....................................",
    "KKjJJIOOOOJJHHHjjKKK.....................................",
    "KKjHJJOOOJJHHHjjKKK......................................",
    "KKjHJJJOJJHHHjKKKK.......................................",
    "KKKjHJJJHHHHjKKKK........................................",
    ".KKKjHHHHHHjjKK..........................................",
    "..KKKjHHHjjjKKK..........................................",
    "...KKKjjjjjjKK...........................................",
    "....KKKKKKKKKK...........................................",
    ".....KKKKKKKK............................................"
  ] };

  const club7 = { x: -2, y: 2, rows: [
    "..........................................KKKKKK.........",
    ".....................................KKKKKKKKKKKKK.......",
    "...................................KKKKKKKKjjjjKKKKK.....",
    ".................................KKKKKjjHHHHjjjjjKKKKK...",
    "...............................KKKKKjjHHHJJJJHHHjjjKKKK..",
    "..............................KKKKjjjHHJJJJOOJJJJHjjjKK..",
    ".............................KKKjjjHHJJOOTTTOOJJJJHHjKKK.",
    "............................KKKjjHHJJOTTTTTOOOOOJJJHHjKK.",
    "...........................KKKjjHJJJOTTTTTOOOOOOOJJJHjKK.",
    "..........................KKKjjHJJJTTTTTTOOOOOOOOJJJJjKK.",
    "....................KKK...KKjjHJJJTFFITOOOOOOOOOJJJJJjKKK",
    "...................KKKKK.KKKjHHJOFFIIIOOOOOOOOOOJJJJHHjKK",
    "..................KKKTKKKKKjjHJTIIIIIOOOOOOOOOOJJJJJHHjKK",
    ".................KKKTITKKKjjHJTIIIITOOOOHOOOOOOJJJJJHHjKK",
    "................KKKIITTTJjjHJTTIITTTOOHHHHOOOOJJJJJJHHjKK",
    "................KKTTTTTTTJHJTTTTTTTOHHHTTHHOOOJJJJJHHHKKK",
    "................KKKTTTTTJJHOTTTTTTOHHTTHTHHOOJJHJJJHHHKK.",
    ".................KKJJTJJJJJTTTTTTOHHTTHTHHOOJJHJJJHHHjKK.",
    ".................KKjJJJJJJJTTTTTTHHHTHTTHHJJJHJJJHHHHKKK.",
    ".................KKKJJJJJJJTTTTTOHHTHTHHHJJJHJJJJHHHjKK..",
    "..................KKjJJJJTTTTTTOOOHHHHHOJJJHJJJJHHHHKKK..",
    "..................KKjJJHTTTTTOOOOOHHOOJJJJHJJJJHHHHjKK...",
    ".................KKKjHHTTTTOOOOOOOOOJJJJJHHJJJHHHHjKKK...",
    ".................KKjjHOTTOJOOOOOOJJJJJJHHHHJJJHHHjKKK....",
    ".................KKjjOTOOJOOOOJJJJJJJHHHHHJJJHHjjKKK.....",
    "................KKKjHOOOOJOOJJJJJJJJHHHHJJJJHHjjKKK......",
    "................KKjjOOOOJOOJJJJJJJHHHHJJJJHHHjjKKK.......",
    "...............KKKjOOOOJOOJJJJJJHHHHHJHHHHHjjjKKK........",
    "..............KKKjOOOOOJOJJJJJHHHHHHHHHHHjjjjKKK.........",
    ".............KKKjjOOOOJJJJJJJHHHHHHHHHjjjjjKKKK..........",
    "............KKKjjOOOOOJJJJJJJHHHHOOHHjjjKKKKKK...........",
    "...........KKKjjTTOOOJJJJJJHHHOOOOIIOjjKKKKK.............",
    "..........KKKjjTTTOOJJJJJHHHOOOIHIIIOjKKK................",
    ".........KKKjjTTTOOJJJJHHHHHHOOOIHIIOjKK.................",
    "........KKKjHTTTOOJJJJHHHHHjjjOOIIIIjKKK.................",
    "......KKKKjTTTTOOJJJJHHHHjjjjjjOOOOOjKK..................",
    "....KKKKKjTTTTOOJJJHHHHjjjjjKKjjjjjjKKK..................",
    "..KKKKKjjTTTOOOJJJHHHjjjjKKKKKKKjjKKKK...................",
    ".KKKKjjjTTTOOOJJJHHHjjjKKKKKKKKKKKKKK....................",
    "KKKjjjjTTTOOOJJJHHHjjKKKKK.....KKKK......................",
    "KKjjjHJTIOOOJJJHHHjjKKKK.................................",
    "KKjJJJIIOOOJJJHHHjjKKK...................................",
    "KKjHJIOOOOJJHHHjjKKKK....................................",
    "KKjHJJOOOJJHHHjjKKKK.....................................",
    "KKjjHJJOJJHHHjjKKK.......................................",
    "KKKjjJJJHHHHjKKKK........................................",
    ".KKKjHHHHHHjKKKK.........................................",
    "..KKjjHHHjjjKK...........................................",
    "..KKKjjjjjjKKK...........................................",
    "...KKKKKKKKKK............................................",
    "....KKKKKKKK............................................."
  ] };

  const club8 = { x: -2, y: 3, rows: [
    "..........................................KKKKKKK.........",
    "......................................KKKKKKKKKKKKK.......",
    "....................................KKKKKKKjjjjjKKKKK.....",
    "..................................KKKKKjjHHHHjjjjjKKKKK...",
    "................................KKKKKjjHHJJJOOHHHjjjKKKK..",
    "...............................KKKKjjHHJOOOOOOOJJJHjjjKK..",
    "..............................KKKjjHHJOOOOTTTOOOJJJHHjKKK.",
    ".............................KKKjHHJJOOTTTTTOOOOOJJJHHjKK.",
    "............................KKKjHJJJOOTTTTOOOOOOOOJJHHjKK.",
    "...........................KKKjHJJJOFITTTOOOOOOOOOJJJHjKK.",
    ".....................KKK..KKKjHJJOOFIITTOOOOOOOOOJJJJHjKKK",
    "...................KKKKKKKKKjHJJOOFIITOOOOOOOOOOOJJJJHHjKK",
    "..................KKKKTKKKKjjJJOTIIITOOOOOOOOOOOJJJJJHHjKK",
    ".................KKKIIITTjjjHJOTIIITTOOOHHOOOOOOJJJJHHHjKK",
    ".................KKTTTTTTTJHJOTTIITTOHHHHHHOOOOJJJJJHHHjKK",
    ".................KKJTTTTTJJJOTTTTTTOHHHHTTHHOOOJJJJJHHHKKK",
    ".................KKjJTTJJJJJTTTTTTOHHHTTHHHOOOJJHJJJHHjKK.",
    ".................KKKJJJJJJJOTTTTTTHHTTHHTHHOOJJHJJJHHHjKK.",
    "..................KKjJJJJJJTTTTTTHHTHHTTHHOJJJHJJJHHHjKKK.",
    "..................KKKJJJJJTTTTTTOOHHHHHHHOJJJHJJJHHHjjKK..",
    "...................KKjJJJTTTTTTOOOOHHHOOOJJJHJJJJHHHjKKK..",
    "..................KKKjJJTTTTTOOOOOOOOOOJJJJHJJJJHHHjjKK...",
    "..................KKjjHOTTTJOOOOOOOOJJJJJJHHJJJHHHjjKKK...",
    ".................KKKjHOTTOJOOOOJJJJJJJJJHHHHJJHHHjjKKK....",
    ".................KKjjHTOOOJOJJJJJJJJJJHHHHHJJHHjjKKKK.....",
    "................KKKjHOOOOJOJJJJJJJJJHHHHHJJHHHjjKKKK......",
    "...............KKKjjOOOOJOJJJJJJJJHHHHHJHHHHHjjKKK........",
    "..............KKKjjOOOOJOJJJJJJJHHHHHHHHHHHjjKKKK.........",
    ".............KKKjjHOOOOJJJJJJJHHHHHHHHHHjjjjKKKK..........",
    "............KKKjjHOOOOJJJJJJJHHHHOOHHjjjjjKKKK............",
    "...........KKKjjHTTOOJJJJJJJJHOOOOOIIjjjKKKKK.............",
    "..........KKKjjHTTTOJJJJJJHHOOOOOIIIIOjKKKK...............",
    ".........KKKjjHTTTOJJJJJHHHHHOOIHHIIOjKKK.................",
    "........KKKjjJTTTOJJJJJHHHHjjjOOIIIIOjKK..................",
    "......KKKKjjTTTTOJJJJHHHHjjjjjOOIIOOjKKK..................",
    "....KKKKKjjTTTTOJJJJHHHHjjjjjjjOOOjjKKK...................",
    "..KKKKKjjjTTTOOJJJJHHHjjjjjKKKKjjjKKKK....................",
    ".KKKKjjjjTTTOOJJJJHHHjjKKKKKKKKKKKKKK.....................",
    "KKKjjjjHTTTOOJJJHHHHjKKKKKKK..KKKKK.......................",
    "KKjjjHJOITOOJJJHHHjjKKKK..................................",
    "KKjJJJIIOOOJJJHHHjjKKK....................................",
    "KKjHJIOOOOJJJHHHjKKKK.....................................",
    "KKjHJJOOOJJHHHHjKKKK......................................",
    "KKjjHJJOJJHHHHjKKK........................................",
    "KKKjjJJJHHHHjKKKK.........................................",
    ".KKKjHHHHHHjKKKK..........................................",
    "..KKjjHHHjjjKK............................................",
    "..KKKjjjjjjKKK............................................",
    "...KKKKKKKKKK.............................................",
    "....KKKKKKKK.............................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const weight = pulse(t, 10, 18, 20, 44) - .28 * pulse(t, 0, 6, 7, 12) - .27 * pulse(t, 20, 23, 24, 29);
    const pose = Math.round(6 * weight) + 2;
    paint([club0, club1, club2, club3, club4, club5, club6, club7, club8][pose]);
    return canvas;
  };
})();
return woodclub_16bit;
},
function(){
const archerytarget_16bit = (() => {
  // 弓の的　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", J: "#aa5128",
    G: "#ffb91d", Y: "#ffec76", a: "#122545", b: "#125195",
    c: "#178ada", d: "#54c4f7"
  };

  const target = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKWWWWWWWCKKKKKKKK...............",
    ".............KKKKKWWWWWWWWWWWWWWWCKKKKKK.............",
    "...........KKKKKWWWWWWWWWWWWWWWWWWWCAKKKK............",
    "..........KKKKWWWWWWWWWWWWWWWWWWWWWWWCAKKKK..........",
    ".........KKKWWWWWWWWWWWWKKKKKWWWWWWWWWWCKKKK.........",
    "........KKKWWWWWWWWWKKKBBBBBDKKKKWWWWWWWCAKKK........",
    ".......KKKWWWWWWWKKBBBBBBBBBBBBBDKKKWWWWWCAKKK.......",
    "......KKKWWWWWWWKBBBBBBBBBBBBBBBBBDKKWWWWWCAKKK......",
    ".....KKKWWWWWWKBBBBBBBBBBBBBBBBBBBBBDKKWWWWCAKKK.....",
    ".....KKWWWWWWKBBBBBBBBBBaaaaaBBBBBBBBDDKWWWWCAKK.....",
    "....KKKWWWWWKBBBBBBBBaacccccbaaaBBBBBBDDKWWWCCKKK....",
    "...KKKWWWWWKBBBBBBBacccccccccccbaaBBBBBDDKWWWCAKKK...",
    "...KKAWWWWKBBBBBBacccccccccccccccbaaBBBBDDKWWCCAKK...",
    "..KKKWWWWWBBBBBBacccccccccccccccccbbaBBBBDKWWWCAKKK..",
    "..KKAWWWWKBBBBBaccccccccMMMMMccccccbbaBBBDDKWWCCAKK..",
    "..KKWWWWKBBBBBacccccccMMRRREEMMcccccbbaBBBDDKWWCAKK..",
    ".KKKWWWWKBBBBBccccccMRRRRRRRRREMMccccbaBBBDDKWWCCKKK.",
    ".KKAWWWWBBBBBacccccMRRRRRRRRRRREEMcccbbaBBBDKWWCCAKK.",
    ".KKAWWWKBBBBacccccMRRRRRRRRRRRRREEMcccbaaBBDDKWCCAKK.",
    ".KKWWWWKBBBBacccccRRRRRRRGGGRRRRREMcccbbaBBDDKWWCAKK.",
    "KKKWWWWKBBBBaccccMRRRRRJGYGGGJRRREEMccbbaBBDDKWWCCKKK",
    "KKAWWWKBBBBBcccccMRRRRJGYYYGGGJRREEMcccbaBBBDDKWCCAKK",
    "KKAWWWKBBBBaccccMRRRRRGYYYYYGGGRRREEMccbbaBBDDKWCCAKK",
    "KKAWWWKBBBBaccccMRRRRJGGYYYGGGGJRREEMccbbaBBDDKWCCAKK",
    "KKAWWWKBBBBaccccMRRRRJGGGYGGGGGJRREEMccbbaBBDDKWCCAKK",
    "KKAWWWKBBBBaccccMERRRJJGGGGGGGJJREEEMccbbaBBDDKWCCAKK",
    "KKACWWKDBBBabcccMERRRRJJGGGGGJJRREEEMcbbbaBDDDKCCCAKK",
    "KKAAWWKDBBBBaccccMRRRRJJJGGGJJJRREEMccbbaBBDDDKCCAAKK",
    "KKSAWWWKBBBBaccccMERRRRJJJJJJJRREEEMccbbaBBDDKWCCASKK",
    "KKBAWWWKBBBBabccccMERRRRRJJJRRREEEMccbbbaBBDDKWCCABKK",
    "KKKACWWKDBBBaaccccMEERRRRRRRRREEEEMccbbaaBDDDKCCCAKKK",
    ".KKAAWWWKBBBBabccccMEEEERRREEEEEEMccbbbaBBDDKWCCAAKK.",
    ".KKSACWWKDBBBBabccccMMEEEEEEEEEMMccbbbaBBDDDKCCCASKK.",
    ".KKBAAWWKDBBBBabbcccccMMEEEEEMMcccbbbbaBBDDDKCCAABKK.",
    ".KKKAACWWKDBBBBabbccccccMMMMMccccbbbbaBBDDDKCCCAAKKK.",
    "..KKSAAWWWKDBBBBabbbcccccccccccbbbbbaBBDDDKWCCAASKK..",
    "..KKBAACWWKDDBBBBaabbbbcccccbbbbbbaaBBDDDDKCCCAABKK..",
    "..KKKSAACWWKDDBBBBBaabbbbbbbbbbbaaBBBDDDDKCCCAASKKK..",
    "...KKBSAACWWKDDBBBBBBaaabbbbbaaaBBBBDDDDKCCCAASBKK...",
    "...KKKBAAACWWKDDDBBBBBBBaaaaaBBBBBDDDDDKCCCAAABKKK...",
    "....KKKSAAACWWKKDDDBBBBBBBBBBBBBDDDDDKKCCCAAASKKK....",
    ".....KKBSAAACCWWKKDDDDDBBBBBDDDDDDDKKCCCCAAASBKK.....",
    ".....KKKBSAAACCCWKKKDDDDDDDDDDDDDKKKCCCCAAASBKKK.....",
    "......KKKBSAAAACCCWWKKKKDDDDDKKKKCCCCCAAAASBKKK......",
    ".......KKKBSSAAAACCCCCWWKKKKKCCCCCCCAAAASSBKKK.......",
    "........KKKBBSAAAAACCCCCCCCCCCCCCCAAAAASBBKKK........",
    ".........KKKKBSSAAAAAAACCCCCCCAAAAAAASSBKKKK.........",
    "..........KKKKBBSSSAAAAAAAAAAAAAAASSSBBKKKK..........",
    "............KKKKBBBSSSSAAAAAAASSSSBBBKKKK............",
    ".............KKKKKKBBBBSSSSSSSBBBBKKKKKK.............",
    "...............KKKKKKKKBBBBBBBKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 60;
    paint(target);
    const bands = ["W", "S", "d", "P", "Y"];
    for (let i = 0; i < 5; i++) {
      const level = pulse(t, 2 + 7 * i, 6 + 7 * i, 9 + 7 * i, 16 + 7 * i);
      if (!level) continue;
      const radius = 23 - i * 5;
      const width = 2.8 * level;
      for (let x = -radius; x <= radius; x++) {
        for (let y = -radius; y <= radius; y++) {
          const d = Math.hypot(x, y);
          if (d <= radius && d > radius - width) dot(x + 24, y + 24, bands[i]);
        }
      }
    }
    const hit = pulse(t, 34, 39, 41, 50);
    if (hit) {
      const r = Math.round(2 * hit);
      disk(24, 24, 5 + r, "J");
      disk(24, 24, 4 + r, "G");
      disk(24, 24, 1 + r, "Y");
      shine(23, 23, r);
    }
    return canvas;
  };
})();
return archerytarget_16bit;
}
]);
