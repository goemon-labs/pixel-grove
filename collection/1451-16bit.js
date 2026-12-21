window.pixelBatch("1451-16bit",[
function(){
const ladder_16bit = (() => {
  // はしご　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779"
  };

  const ladder = { x: -2, y: -2, rows: [
    "..KKKKKKK......................KKKKKKK..",
    ".KKKKKKKKK....................KKKKKKKKK.",
    "KKKHJJJHKKK..................KKKHJJJHKKK",
    "KKHIIITTHKK..................KKHIIITTHKK",
    "KKHOOOOJHKKKKKKKKKKKKKKKKKKKKKKHOOOOJHKK",
    "KKHITOOJHKKKKKKKKKKKKKKKKKKKKKKHTTOOJHKK",
    "KKHITOOKKKKKKKKKKKKKKKKKKKKKKKKKKTOOJHKK",
    "KKHIBBBHHTIIIIIIIIIITTTTTTTTTTTHHBBBJHKK",
    "KKHCCCAHJJTTTTTTTTTTTTTTTTTTTTJJCCCAJHKK",
    "KKHDAAADJJOOOOOOOOOOOOOOOOOOOOJJDAAADHKK",
    "KKHIAAAHJJHHHHHHHHHHHHHHHHHHHHJJHAAAJHKK",
    "KKHITDOKKKKKKKKKKKKKKKKKKKKKKKKKKTDOJHKK",
    "KKHITOJJHKK..................KKHTTOOJHKK",
    "KKHITOJJHKK..................KKHTTOOJHKK",
    "KKHITOJJHKK..................KKHTTOOJHKK",
    "KKHITOJKKKKKKKKKKKKKKKKKKKKKKKKKKTOOJHKK",
    "KKHIBBBHHTIIIIIIIIIITTTTTTTTTTTHHBBBJHKK",
    "KKHCCCAHJJTTTTTTTTTTTTTTTTTTTTJJCCCAJHKK",
    "KKHDAAADJJOOOOOOOOOOOOOOOOOOOOJJDAAADHKK",
    "KKHTAAAHJJHHHHHHHHHHHHHHHHHHHHJJHAAAJHKK",
    "KKHTTDOKKKKKKKKKKKKKKKKKKKKKKKKKKTDOJHKK",
    "KKHTTOOJHKK..................KKHTTJOJHKK",
    "KKHTTOOJHKK..................KKHTTJOJHKK",
    "KKHTTOOJHKK..................KKHTTJOJHKK",
    "KKHTTOOKKKKKKKKKKKKKKKKKKKKKKKKKKTJOJHKK",
    "KKHTBBBHHTIIIIIIIIIITTTTTTTTTTTHHBBBJHKK",
    "KKHCCCAHJJTTTTTTTTTTTTTTTTTTTTJJCCCAJHKK",
    "KKHDAAADJJOOOOOOOOOOOOOOOOOOOOJJDAAADHKK",
    "KKHTAAAHJJHHHHHHHHHHHHHHHHHHHHJJHAAAJHKK",
    "KKHTTDOKKKKKKKKKKKKKKKKKKKKKKKKKKTDOJHKK",
    "KKHTTOOJHKK..................KKHITOOJHKK",
    "KKHTTJOJHKK..................KKHITOOJHKK",
    "KKHTTJOJHKK..................KKHITOOJHKK",
    "KKHTJOOKKKKKKKKKKKKKKKKKKKKKKKKKKTOOJHKK",
    "KKHTBBBHHTIIIIIIIIIITTTTTTTTTTTHHBBBTHKK",
    "KKHCCCAHJJTTTTTTTTTTTTTTTTTTTTJJCCCATHKK",
    "KKHDAAADJJOOOOOOOOOOOOOOOOOOOOJJDAAADHKK",
    "KKHTAAAHJJHHHHHHHHHHHHHHHHHHHHJJHAAAJHKK",
    "KKHTTDOKKKKKKKKKKKKKKKKKKKKKKKKKKTDOJHKK",
    "KKHTTOOJHKK..................KKHTTTOJHKK",
    "KKHTTOOJHKK..................KKHTTOOJHKK",
    "KKHTTOOJHKK..................KKHTTOOJHKK",
    "KKHTTOOKKKKKKKKKKKKKKKKKKKKKKKKKKTOOJHKK",
    "KKHTBBBHHTIIIIIIIIIITTTTTTTTTTTHHBBBJHKK",
    "KKHCCCAHJJTTTTTTTTTTTTTTTTTTTTJJCCCAJHKK",
    "KKHDAAADJJOOOOOOOOOOOOOOOOOOOOJJDAAADHKK",
    "KKHTAAAHJJHHHHHHHHHHHHHHHHHHHHJJHAAAJHKK",
    "KKHTTDOKKKKKKKKKKKKKKKKKKKKKKKKKKTDOJHKK",
    "KKHTTOOJHKKKKKKKKKKKKKKKKKKKKKKHTTOOJHKK",
    "KKHTTOOJHKKKKKKKKKKKKKKKKKKKKKKHTTOOJHKK",
    "KKHTHHHJHKK..................KKHHHHHJHKK",
    "KKHHJJJHHKK..................KKHHJJJHHKK",
    "KKKHHHHHKKK..................KKKHHHHHKKK",
    ".KKKKKKKKK....................KKKKKKKKK.",
    "..KKKKKKK......................KKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    const t = frame % 60;
    const flex = Math.sin(t * Math.PI / 30);
    const slide = (y) => Math.round(flex * (50 - y) * .049);
    bend(ladder, (j, y) => slide(y));
    for (let i = 0; i < 5; i++) {
      const y = 7 + 9 * i;
      const r = Math.round(2 * pulse(t, 2 + i * 6, 6 + i * 6, 8 + i * 6, 13 + i * 6));
      if (r > 0) {
        shine(3 + slide(y), y, r);
        shine(32 + slide(y), y, r);
      }
    }
    return canvas;
  };
})();
return ladder_16bit;
},
function(){
const hammock_16bit = (() => {
  // ハンモック　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#75503c", S: "#eca24e", C: "#dbf1ff",
    W: "#fffef9", H: "#703422", J: "#9c4926", T: "#e99147",
    I: "#ffc779", F: "#ffe6a9", Q: "#16487c", Z: "#008ba8",
    X: "#16dabd", z: "#95ffef"
  };

  const ends = { x: -2, y: -2, rows: [
    "...KKK...........................................KKK...",
    "..KJIJK.........................................KJIJK..",
    ".KJIKKJK.......................................KJIKKJK.",
    "KJIK..KJK.....................................KJIK..KJK",
    "KJK...KJK.....................................KJK...KJK",
    "KJK...KJK.....................................KJKK..KJK",
    ".KJKKKJBK......................................KJBKKJK.",
    "..KJJJIBKK...................................KKBFJJJK..",
    "...KKKBIIIKK...............................KKBFFIBKK...",
    ".....KBIBBIIKK...........................KKBFFBIBBK....",
    ".....KBBIBBBIIKK.......................KKBFFBBKIBBK....",
    ".....KBBIBKBBBIIK.....................KBFFBBKKIBBBK....",
    ".....KBSBIKKKBBBK.....................KFBBKKKBIBIBK....",
    ".....KBSBIBK.KKK.......................KKK.KBIBKIBK....",
    ".....KBSKBIK...............................KIBKIBBK....",
    ".....KBSKBIBK.............................KBIBKIBK.....",
    ".....KBSKKBIK............................KBIBKKIBK.....",
    ".....KBSKKBIK............................KBBK.KIBK.....",
    ".....KBBSKKK..............................KK..KIBK.....",
    ".....KBBSK....................................KIBK.....",
    ".....KBBSK....................................KIBK.....",
    ".....KBBSK....................................KBBK.....",
    "......KKK.....................................KBBK.....",
    "...............................................KK......"
  ] };

  const cloth0 = { x: 3, y: 6, rows: [
    ".........KK........................K.........",
    "........KQQKK....................KKQK........",
    ".......KQXZQQKK.................KQXXQK.......",
    ".......KXXXXZQQKKK............KKXXXXXK.......",
    "......KQXXXzzzZQQQKKKK.....KKKXXXXXXXQK......",
    ".....KQXXXXzzzzzZZQQQQKKKKKQXXXXXXXXXXQK.....",
    ".....KZCXXXXXzzzzzzXXZQQQQXzzzzXXXXXXCCQK....",
    "....KQXCCCXXXXXzzzzzzXXzzzzzzzzXXXXCCCCCK....",
    "...KQXCCCCCCXXXXXXzzzXXzzzzzXXXXCCCCCCCCQK...",
    "...KZXCCCCCCCCXXXXXXXXXXXXXXXXCCCCCCCCCXXQK..",
    "..KZXWXXCCCCCCCCCCXXXXXXXCCCCCCCCCCCCXXWXZQK.",
    ".KQZWWWWXXCCCCCCCCCCCCCCCCCCCCCCCCCXXWWWWXQK.",
    ".KZWWWWWWWXXXCCCCCCCCCCCCCCCCCCCCXXWWWWWWZZQK",
    "KQQZZWWWWWWWXXXXXXCCCCCCCCCCCCCXXWWWWWWWZZQK.",
    ".KQQZZZWWWWWWWWWWXXXXXXXXXXXXXXWWWWWWWXZZQK..",
    ".KQQQZZZZWWWWWWWWWWWWWWWWWWWWWWWWWWWXZZZQK...",
    "..KQQQZZZZZWWWWWWWWWWWWWWWWWWWWWWWXXZZZQQK...",
    "..KQQQQZZZZZXXXXXWWWWWWWWWWWWWWWXXZZZZQQK....",
    "...KQQQQZZZZZZXXXXXXXXXXXXXXXXZZZZZZZQQK.....",
    "....KQQQQQQQZZZZZZXXXXXXXZZZZZZZZZQQQQK......",
    ".....KKQQQQZQQQQXXZZZZZZZZZZZZQQQQQQQK.......",
    ".......KKQQQQZZZZQXXXXZZZZZQQQZZQQQKK........",
    ".........KKQQQQZZZZZZZXXXZZZZZQQQQK..........",
    "...........KKKQQQQQZZZZZZQQQQQQQKK...........",
    "..............KKKKQQQQQQQQQQQQKK.............",
    "..................KKKKKKKKKKKK..............."
  ] };

  const cloth1 = { x: 3, y: 6, rows: [
    ".........K.........................K.........",
    "........KQKK.....................KKQK........",
    ".......KQXQQKK..................KQQXQK.......",
    ".......KXXXXQQKK..............KKQXXXXK.......",
    "......KQXXXXXZQQKK..........KKQXXXXXXQK......",
    ".....KQXXXXzzzXZQQKKKK...KKKQXXXXXXXXXQK.....",
    ".....KZXXXXzzzzzXZQQQQKKKQQXzzzXXXXXXXCQK....",
    "....KQXCCXXXXzzzzzzXXZQQQzzzzzzXXXXXCCCCK....",
    "...KQXXCCCCXXXXzzzzzzXXzzzzzzXXXXXCCCCCCQK...",
    "...KZXCCCCCCCXXXXXzzzXXzzzXXXXXXCCCCCCCXXQK..",
    "..KZXWXXCCCCCCCCXXXXXXXXXXXXXXCCCCCCCXXWXZQK.",
    ".KQZWWWWXXCCCCCCCCCCXXXXXCCCCCCCCCCXXWWWWXQK.",
    ".KZWWWWWWXXXXCCCCCCCCCCCCCCCCCCCCXXWWWWWWZZQK",
    "KQQZWWWWWWWXXXXXCCCCCCCCCCCCCCCXXWWWWWWWZZQK.",
    ".KQQZZWWWWWWWXXXXXXXCCCCCCXXXXXWWWWWWWXZZQQK.",
    ".KQQQZZZWWWWWWWWWXXXXXXXXWWWWWWWWWWWXZZZQQK..",
    "..KQQZZZZZWWWWWWWWWWWWWWWWWWWWWWWWXXZZZQQK...",
    "..KQQQZZZZZXWWWWWWWWWWWWWWWWWWWWXXZZZZQQK....",
    "...KQQQZZZZZXXXXXWWWWWWWWWXXXXXXZZZZZQQQK....",
    "....KQQQZQQZZZXXXXXXXXXXXXXXXXZZZZQQQQQK.....",
    ".....KKQQQZQQQZZZZXXXXXXXZZZZZZZQQQQQQK......",
    ".......KQQQZZZQQXXZZZZZZZZZZZQQQZQQQQK.......",
    "........KQQQQZZZZZXXXXZZZZZQQZZQQQQKK........",
    ".........KKQQQQZZZZZZZXXXZZZZQQQQKK..........",
    "...........KKKQQQQQZZZZZZQQQQQQKK............",
    "..............KKKKQQQQQQQKKKKKK..............",
    "..................KKKKKKK...................."
  ] };

  const cloth2 = { x: 3, y: 7, rows: [
    ".........K.........................K.........",
    "........KQKK.....................KKQK........",
    ".......KQXQQKK..................KQQXQK.......",
    ".......KXXXXQQKK..............KKQXXXXQK......",
    "......KZXXXzzZQQKK..........KKQXXXXXXXK......",
    ".....KQXXXXzzzzZQQKKKK...KKKQXXXXXXXXXCK.....",
    "....KQXCXXXXzzzzzZQQQQKKKQQXzzzXXXXXCCCCK....",
    "....KXXCCCXXXXzzzzzXXZQQQzzzzzzXXXCCCCCCQK...",
    "...KZXCCCCCCXXXXzzzzzXXzzzzzzXXXXCCCCCCXXQK..",
    "..KQXWXCCCCCCCXXXXzzzXXzzzXXXXXCCCCCCXXWXQK..",
    ".KQZWWWWXCCCCCCCXXXXXXXXXXXXXCCCCCCXXWWWWXQK.",
    ".KZWWWWWWXXCCCCCCCCCXXXXXCCCCCCCCCXWWWWWWZZQK",
    "KQQZWWWWWWWXXCCCCCCCCCCCCCCCCCCCXXWWWWWWZZQK.",
    ".KQQZZWWWWWWWXXXCCCCCCCCCCCCCCXXWWWWWWXZZQQK.",
    ".KQQQZZZWWWWWWWXXXXXCCCCCCXXXXWWWWWWXXZZQQK..",
    "..KQQZZZZZWWWWWWWWWXXXXXXWWWWWWWWWWXXZZZQK...",
    "..KQQQZZZZZXWWWWWWWWWWWWWWWWWWWWWXXXZZZQK....",
    "...KQQQZZZZZXXXWWWWWWWWWWWWWWWWXXXZZZZQQK....",
    "....KQQQZZZZZZXXXXXWWWWWWWXXXXXXZZZZZQQK.....",
    ".....KKQQQQZZZZZXXXXXXXXXXXXXXZZZZQQQQK......",
    ".......KQQQQQQZZZZZXXXXXXZZZZZZZQQQQQK.......",
    "........KQQQQZQQXXZZZZZZZZZZZQQQZQQKK........",
    ".........KKQQQQZZZXXXXZZZZZQQZZQQQK..........",
    "...........KKQQQQZZZZZXXXZZZZQQQKK...........",
    ".............KKKQQQZZZZZZQQQQQKK.............",
    "................KKKQQQQQQKKKKK...............",
    "...................KKKKKK...................."
  ] };

  const cloth3 = { x: 3, y: 7, rows: [
    ".........K.........................K.........",
    "........KQKK......................KQK........",
    ".......KQXQQK....................KQXQK.......",
    ".......KXXXZQK.................KKXXXXQK......",
    "......KZXXXXXQKK..............KQXXXXXXK......",
    ".....KQXXXXzzXQQKK..........KKXXXXXXXXCK.....",
    "....KQXCXXXzzzzZQQKKKK...KKKXXXXXXXXCCCCK....",
    "....KXXCCCXXzzzzzZQQQQKKKQQXzzzXXXXCCCCCQK...",
    "...KZXCCCCCXXXzzzzzXXZQQQzzzzzzXXXCCCCCXXQK..",
    "..KQXWXCCCCCXXXXzzzzzXXzzzzzzXXXCCCCCXXWXQK..",
    ".KQZWWWXXCCCCCXXXXzzzXXzzzXXXXXCCCCCXWWWWXQK.",
    ".KZWWWWWWXCCCCCCXXXXXXXXXXXXXCCCCCCXWWWWWZZQK",
    "KQQZWWWWWWXXCCCCCCCCXXXXXCCCCCCCCXXWWWWWZZQK.",
    ".KQQZZWWWWWXXXCCCCCCCCCCCCCCCCCCXWWWWWXZZQQK.",
    ".KQQQZZWWWWWWXXXCCCCCCCCCCCCCCXXWWWWWXZZQQK..",
    "..KQQZZZZWWWWWWXXXXXCCCCCCXXXXWWWWWWXZZZQK...",
    "..KQQQZZZZWWWWWWWWWXXXXXXWWWWWWWWWXXZZZQK....",
    "...KQQQZZZZXWWWWWWWWWWWWWWWWWWWWWXXZZZQQK....",
    "....KQQQZZZZXXXWWWWWWWWWWWWWWWWXXZZZZQQK.....",
    ".....KQQQQQZZZXXXXXWWWWWWWXXXXXZZZZQQQK......",
    "......KQQQZQQZZZXXXXXXXXXXXXXZZZZQQQQK.......",
    ".......KKQQQZQQQZZZXXXXXXZZZZZZQQQQQK........",
    ".........KQQQZZZXXZZZZZZZZZZZQQZQQKK.........",
    "..........KQQQQZZZXXXXZZZZZQQZZQQK...........",
    "...........KKQQQQZZZZZXXXZZZZQQQK............",
    ".............KKKQQQZZZZZZQQQQQKK.............",
    "................KKKQQQQQQKKKKK...............",
    "...................KKKKKK...................."
  ] };

  const cloth4 = { x: 3, y: 7, rows: [
    ".........K.........................K.........",
    "........KQK.......................KQK........",
    ".......KQXQK.....................KQXQK.......",
    ".......KXXXQKK..................KXXXXQK......",
    "......KZXXXXQQK................KXXXXXXK......",
    ".....KQXXXXXXZQK.............KKXXXXXXXCK.....",
    "....KQXCXXXzzXXQKK..........KXXXXXXXXCCCK....",
    "....KXXCCXXzzzzXQQKKKK...KKKXXXXXXXCCCCCQK...",
    "...KZXCCCCXXzzzzzZQQQQKKKQQXzzzXXXCCCCCXXQK..",
    "..KQXWXCCCCCXXzzzzzXXZQQQzzzzzzXXCCCCCXWXQK..",
    ".KQZWWWXCCCCCXXXzzzzzXXzzzzzzXXXCCCCXXWWWXQK.",
    ".KZWWWWWXXCCCCXXXXzzzXXzzzXXXXCCCCCXWWWWWZZQK",
    "KQQZWWWWWXXCCCCCXXXXXXXXXXXXXCCCCCXWWWWWZZQK.",
    ".KQQZWWWWWWXCCCCCCCCXXXXXCCCCCCCCXWWWWWZZQQK.",
    ".KQQQZZWWWWWXXCCCCCCCCCCCCCCCCCXXWWWWXZZQQK..",
    "..KQQZZZWWWWWXXXCCCCCCCCCCCCCCXWWWWWXZZZQK...",
    "..KQQQZZZWWWWWWXXXXXCCCCCCXXXXWWWWWXZZZQK....",
    "...KQQQZZZXWWWWWWWWXXXXXXWWWWWWWWWXZZZQQK....",
    "....KQQQZZZXWWWWWWWWWWWWWWWWWWWWXZZZZQQK.....",
    ".....KQQQQZZXXXWWWWWWWWWWWWWWWWXZZZQQQK......",
    "......KQQQQQZZXXXXXWWWWWWWXXXXXZZQQQQK.......",
    ".......KQQQZQQZZXXXXXXXXXXXXXZZZQZQQK........",
    "........KQQQZZQQZZZXXXXXXZZZZZQQZQQK.........",
    ".........KQQQZZZXXZZZZZZZZZZQQZQQQK..........",
    "..........KQQQQZZZXXXXZZZZZQZZQQKK...........",
    "...........KKQQQQZZZZZXXXZZZZQQK.............",
    ".............KKKQQQZZZZZZQQQQQK..............",
    "................KKKQQQQQQKKKKK...............",
    "...................KKKKKK...................."
  ] };

  const cloth5 = { x: 3, y: 8, rows: [
    ".........K.........................K.........",
    "........KQK.......................KQK........",
    ".......KQXQK.....................KQXQK.......",
    "......KQXXXQKK..................KXXXXQK......",
    "......KXXXXXQQK................KXXXXXXCK.....",
    ".....KZCXXXzzZQK.............KKXXXXXXCCCK....",
    "....KQXCCXXzzzzQKK..........KXXXXXXXCCCCK....",
    "...KQXCCCCXXzzzzQQKKKK...KKKXXXXXXXCCCCXQK...",
    "..KQXWXCCCCXXXzzzzQQQQKKKQQXzzzXXXCCCCXWXQK..",
    "..KZWWWXCCCCXXXzzzzzXZQQQzzzzzzXCCCCCXWWWXQK.",
    ".KZWWWWWXCCCCXXXXzzzzXXzzzzzzXXCCCCCXWWWWZZQK",
    "KQQZWWWWWXCCCCXXXXXzzXXzzzXXXXCCCCCXWWWWZZQK.",
    ".KQQZWWWWWWXCCCCXXXXXXXXXXXXXCCCCXXWWWWZZZQK.",
    ".KQQQZZWWWWWXCCCCCCCXXXXXCCCCCCCXWWWWWXZZQK..",
    "..KQQZZZWWWWWXCCCCCCCCCCCCCCCCCXWWWWWXZZQK...",
    "..KQQQZZZWWWWWWXCCCCCCCCCCCCCCXWWWWWXZZQK....",
    "...KQQQZZZXWWWWWWXXXCCCCCCXXXXWWWWXXZZZQK....",
    "....KQQQZZZXWWWWWWWXXXXXXWWWWWWWWXXZZZQK.....",
    ".....KQQQZZZXXWWWWWWWWWWWWWWWWWWXZZZZQK......",
    "......KQQQZZZXXXXWWWWWWWWWWWWWWXZZZQQK.......",
    ".......KQQQQZZZXXXXXWWWWWWXXXXXZZQQQK........",
    "........KQQQQQZZZXXXXXXXXXXXXZZZQZQK.........",
    ".........KQQQZQQZZZXXXXXXZZZZZQQZQK..........",
    "..........KQQQZZXXZZZZZZZZZZQQZQQK...........",
    "...........KKQQQZZXXXXZZZZZQZZQQK............",
    ".............KKQQQZZZZXXXZZZZQQK.............",
    "...............KKQQQZZZZZQQQQQK..............",
    ".................KKQQQQQQKKKKK...............",
    "...................KKKKKK...................."
  ] };

  const cloth6 = { x: 3, y: 8, rows: [
    ".........K.........................K.........",
    "........KQK.......................KQK........",
    ".......KQXQK.....................KQXQK.......",
    "......KQXXXQK...................KQXXXQK......",
    "......KXXXXXQK.................KXXXXXXCK.....",
    ".....KZXXXXXXQK...............KXXXXXXCCCK....",
    "....KQXCXXXzzXQK.............KXXXXXXCCCCK....",
    "...KQXCCCXXzzzzQKK.........KKXXXXXXCCCCXQK...",
    "..KQXWXCCCXXzzzzQQKKKK...KKQXzzXXXCCCCXWXQK..",
    "..KZWWWXCCCCXXzzzzQQQQKKKQXzzzzXXCCCCXWWWXQK.",
    ".KZWWWWWXCCCCXXzzzzzXZQQQzzzzzXXCCCCXWWWWZZQK",
    "KQQZWWWWWXCCCCXXXzzzzXXzzzzzXXXCCCCXWWWWZZQK.",
    ".KQZZWWWWWXXCCCCXXXzzXXzzzXXXXCCCXXWWWWZZZQK.",
    ".KQQZZWWWWWXXCCCCCXXXXXXXXXXXCCCXWWWWWXZZQK..",
    "..KQQZZWWWWWXXCCCCCCXXXXXCCCCCCXWWWWWXZZQK...",
    "..KQQQZZZWWWWXXXCCCCCCCCCCCCCCXWWWWWXZZQQK...",
    "...KQQZZZZWWWWWXXXCCCCCCCCCCXXWWWWXXZZZQK....",
    "....KQQZZZZWWWWWWXXXCCCCXXXWWWWWWXXZZZQK.....",
    ".....KQQZZZXWWWWWWWXXXXWWWWWWWWWXXZZZQQK.....",
    "......KQQQZZXXWWWWWWWWWWWWWWWWWXXZZQQQK......",
    ".......KQQQQZXXXXWWWWWWWWWWWXXXZZZQQQK.......",
    ".......KQQQZQQZXXXXXWWWWXXXXXXZZQQQQK........",
    "........KQQQZZQZZXXXXXXXXXXXXZZQZQQK.........",
    ".........KQQQZZQQZZXXXXXXZZZZZQZQQK..........",
    "..........KQQQZZXXQZZZZZZZZZQQZQKK...........",
    "...........KKQQQZZXXXXZZZZZQZZQK.............",
    ".............KKQQQZZZZXXXZZZZQK..............",
    "...............KKQQQZZZZZQQKKK...............",
    ".................KKQQQQKKKK..................",
    "...................KKKK......................"
  ] };

  const rails = { x: 2, y: 6, rows: [
    "..........KKK.....................KKK..........",
    ".........KTTHK...................KTTHK.........",
    "........KTTTHK...................KTITHK........",
    ".......KITTHHK...................KHTITHK.......",
    "......KITTHHK.....................KHTIHK.......",
    "......KITTHK.......................KTITHK......",
    ".....KITTHHK.......................KHTITHK.....",
    "....KITTHHK.........................KHTITHK....",
    "...KITTHHK...........................KHTTTHK...",
    "..KTITHHK.............................KHTTTHK..",
    "..KITHHK...............................KHTTHK..",
    ".KITTHK.................................KTTTHK.",
    "KTTTHHK.................................KHTTTHK",
    "KTTHHK...................................KHTTHK",
    "KHHHK.....................................KHHHK",
    ".KKK.......................................KKK."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint(ends);
    paint([cloth0, cloth1, cloth2, cloth3, cloth4, cloth5, cloth6][Math.round(3 * Math.sin(a)) + 3]);
    paint(rails);
    return canvas;
  };
})();
return hammock_16bit;
},
function(){
const birdcage_16bit = (() => {
  // 鳥かご　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    F: "#fff8cd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };

  const wire = { x: -1, y: -1, rows: [
    "...................KKK...................",
    ".................KKYHHKK.................",
    "................KHYHHHHHK................",
    "................KHYKKKHHK................",
    "...............KHYK...KHHK...............",
    "...............KHHK...KHHK...............",
    "...............KHHKKKKKHHK...............",
    "...............KKGGGGGOHK................",
    "..............KGGGYYYGGGOK...............",
    ".............KKGGYYYYYGGOKKK.............",
    "...........KKHHHHHHHHHHHHHHHKK...........",
    "..........KHHHYHHHHHGHHHHHHHHHK..........",
    "........KKHHYYHHHHGGHGGHHHHHHHHKK........",
    "......KKHHYYHHHHGGGHGHHGGHHHHHHHHKK......",
    ".....KHHYYHHHKGGHGHHGHHHHGGHHHHHHHHK.....",
    "....KHYYHHHKGGHHGHHKGHKHGHHGGHHHHHHHK....",
    "...KHYHHHHKYHHHKYHKKYHKKYHKHHYKHHHGHHK...",
    "...KHYHHKKKYKKKYKK.KYK..KYKKKYKKKHHGHK...",
    "..KHYHHK.KYK..KYK..KYK..KYK..KYK.KHGHHK..",
    "..KYHHK..KYK..KYK..KYK..KYK..KYK..KHGHK..",
    ".KHYHHKKKYKKKKKYKKKKYKKKKYKKKKKYKKKHHGHK.",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KHFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHYHKKKKTHKHHKTKKKKKTKKKKKTKHHKKTHKKKHGHK",
    "KHYHK..KTHKHHGGGGGGGGGGGGGGGHHKKTHK.KHGHK",
    "KHYHK..KTHKHHKTKKKKKTKKKKKTKHHKKTHK.KHGHK",
    "KHYHK..KTHKHHKTK...KTK...KTKHHKKTHK.KHGHK",
    "KHYHK..KTHKHHKK.....K.....KKHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHK..KTHKHHK.............KHHKKTHK.KHGHK",
    "KHYHKKKKTHKHHKKKKKKKKKKKKKKKHHKKTHKKKHGHK",
    "KHHJJJJJJJJHHJJJJJJJJJJJJJJJHHJJJJJJJJHHK",
    "KHFFFFFFFFFHHFFYYYYYYYYYYYYYHHYYYYYYYYYHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHKKKKTHKHHKKKKKKKKKKKKKKKHHKKTHKKKHGHK",
    "KHHHK..KTHKKK...............KK.KTHK.KHHHK",
    ".KKK...KTHK....................KTHK..KKK.",
    ".......KHHK....................KHHK......",
    "........KK......................KK......."
  ] };

  const tray = { x: -1, y: 38, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK..",
    ".KbdnnnnnnnnnnnndddddddddddddddddddddbbK.",
    "KaccccccccccccccccccccccccccccccccccccbaK",
    "KaccccccccccccccccccccccccccccccccccccbaK",
    "KabccccccccccccccccccccccccccccccccccbbaK",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    "..KaaaabbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaK..",
    "..KDaaabbbbccccccccccccccbbbbbbbbaaaaDK..",
    "...KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK...",
    "....KDDDaaaaaaaaaaaaaaaaaaaaaaaaaDDDK....",
    ".....KKKDDDDDDDaaaaaaaaaaaDDDDDDDKKK.....",
    "........KKKKKKKDDDDDDDDDDDKKKKKKK........",
    "...............KKKKKKKKKKK..............."
  ] };

  const gate = { x: 9, y: 23, rows: [
    "..KKKKKKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJJJJJHK.",
    "KHYYYYYYYYYYYYYYYYYHK",
    "KHHJJJJJJJJJJJJJJJHHK",
    ".KGGHHHHHHHHHHHHHGGK.",
    ".KGGKKKYKKKKKYKKKGGK.",
    ".KGGK.KYK...KYK.KGGK.",
    ".KGGK.KYK...KYK.KGGK.",
    ".KGGK.KYK...KYK.KGGK.",
    ".KGGK.KYK...KYK.KGGK.",
    ".KGGK.KYK...KYK.KGGK.",
    ".KGGK.KYKKKKKYK.KGGK.",
    ".KGGK.KYKOOOKYK.KGGK.",
    ".KGGKKKYYYYGKYKKKGGK.",
    ".KGGJJJOJGGGJOJJJGGK.",
    "KHYYYYYYYGGGYYYYYYYHK",
    "KHHJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKK.."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(wire);
    paint(tray);
    const slide = Math.round(12 * pulse(t, 8, 20, 31, 46));
    paint(gate, 0, -slide);
    return canvas;
  };
})();
return birdcage_16bit;
},
function(){
const aquarium_16bit = (() => {
  // 水槽　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", b: "#0b61bb",
    c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
  };

  const tank = { x: -1, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "..KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..",
    ".KKKKKBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBKKKKK.",
    ".KKCCCCSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSAAACKK.",
    ".KKCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACKK.",
    ".KKCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACKK.",
    ".KKCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACKK.",
    "KKKCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACKKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBCAAASSnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnSSAAACBKK",
    "KKBbbbbbcdddddddddddddddddddddddddddddddddcccbbbbbBKK",
    "KKBbbbbcdddddddddddddddddddddddddddddddddddcccbbbbBKK",
    "KKBbbbcdddnnnnnnnnnddddddddddddddddddddddddddccbbbBKK",
    "KKBbbbddddnnnnnnnnndddddddddddddddddddddddddddccbbBKK",
    "KKBbbccccccccccccccccccccccccccccccccccccccccccccbBKK",
    "KKBbccccccccccccccccccccccccccccccccccccccccccccccBKK",
    "KKBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBKK",
    "KKBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const frameEdge = { x: -1, y: -1, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK......",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "....KDBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK....",
    "...KDBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBDK...",
    "...KBBBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABBK...",
    "..KBBBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABBBK..",
    ".KDBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDK.",
    "KDBAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDK",
    "KDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDK.............................................KBBK",
    "KDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBK",
    "KDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const reflections = { x: 3, y: 11, rows: [
    "....CCCCCCC.................................",
    "WW..CCCCCC..................................",
    "WW..CCCCCC..................................",
    "WW..CCCCC...................................",
    "WW..CCCCC.................................WW",
    "WW..CCCC..................................WW",
    "WW..CCC...................................WW",
    "WW..CCC...................................WW",
    "WW..CC....................................WW",
    "WW..CC....................................WW",
    "WW..C.....................................WW",
    "WW........................................WW",
    "WW........................................WW",
    "WW........................................WW",
    "WW..........................................",
    "WW..........................................",
    "............................................",
    "............................................",
    "CC..........................................",
    "CC..........................................",
    "CC..........................................",
    "CC..........................................",
    "CC.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(tank);
    const a = t * Math.PI / 28;
    for (let x = 2; x < 49; x++) {
      const ripples = Math.sin(x * .29 - 2 * a) + .6 * Math.sin(x * .47 - a);
      const surface = 14 + Math.round(1.2 * ripples);
      for (let y = surface; y < 32; y++) {
        const depth = y - surface;
        const edge = x < 7 || x > 43;
        let c = edge ? "c" : depth > 11 ? "c" : "d";
        if (depth === 0) c = "W";
        else if (depth <= 2) c = "n";
        else if (x === 7 || x === 43) c = "b";
        dot(x, y, c);
      }
      if (x > 7 && x < 44 && ripples > 0) {
        dot(x, 32 + Math.round(ripples), "n");
        if (ripples > .95) dot(x, 34, "W");
      }
    }
    paint(frameEdge);
    paint(reflections);
    return canvas;
  };
})();
return aquarium_16bit;
},
function(){
const trafficgate_16bit = (() => {
  // 駐車場のゲート　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffb91d", Y: "#c8ff96",
    N: "#0b753c", U: "#0faf4a", L: "#80f36b"
  };

  const box = { x: -2, y: 7, rows: [
    ".....KKKKKKKKK.....",
    "....KKKKKKKKKKK....",
    "...KKKBKKKKKBKKK...",
    "..KKKBKKKKKKKBKKK..",
    "..KKBKKKKKKKKKBKK..",
    "..KKBKKKKKKKKKBKK..",
    "..KKBBKKKKKKKBBKK..",
    "..KKKBBKKKKKBBKKK..",
    "..KKKDBBBBBBBDKKK..",
    ".KKKJDDDDDDDDDJKKK.",
    "KKKJGGGGGGGGGOOOKKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOYYYGGGGGGOOOHKK",
    "KKHOJJJJJJJJJJOOHKK",
    "KKHOYYYGGGGGJOOOHKK",
    "KKHOYYYGGGGGJOOOHKK",
    "KKHOYDDDDDDGJOOOHKK",
    "KKHOYDDDDDDGJOOOHKK",
    "KKHOGGGGGGGGJOOOHKK",
    "KKHOGDDDDDDGJOOOHKK",
    "KKHOGDDDDDDGJOOOHKK",
    "KKHOGGGGGGGGJOOOHKK",
    "KKHOOOOOOOOOJOOOHKK",
    "KKHBBBBBBBBBBBBJHKK",
    "KKKBBBBBBBBBBBBHKKK",
    ".KKDHHHHHHHHHHHDKK.",
    ".KKKDDDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDKKK..",
    "...KKKKKKKKKKKKK...",
    "....KKKKKKKKKKK...."
  ] };

  const pole0 = { x: 6, y: 18, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "KCCCWWWWWWPPPPPPRWWWWWWPPPPPPRWWWWWWPPPPPPRKK.",
    "KCCCWWWWWPPPPPPRWWWWWWPPPPPPRWWWWWWPPPPPPRWWBK",
    "KCCCWWWWRRRRRRRMWWWWWRRRRRRRMWWWWWRRRRRRRMWWBK",
    "KCCCCCCCRRRRRRRCCCCCCRRRRRRRCCCCCCRRRRRRRCCCBK",
    "KCCCCCCRRRRRRRMCCCCCRRRRRRRMCCCCCRRRRRRRMCCCBK",
    "KCCCCCRRRRRRRMCCCCCRRRRRRRMCCCCCRRRRRRRMCCCCBK",
    "KCCCCCCMMMMMMMCCCCCCMMMMMMMCCCCCCMMMMMMMCCCBBK",
    "KBBBBBMMMMMMMBBBBBBMMMMMMMBBBBBBMMMMMMMBBBBBK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const pole1 = { x: 6, y: 16, rows: [
    "................................KKKKKKKKKKK...",
    "............KKKKKKKKKKKKKKKKKKKKCWWWPPPPPPRKK.",
    ".KKKKKKKKKKKCPPPRWWWWWWPPPPPPRWWWWWPPPPPPRWWBK",
    "KCCCWWWWWWPPPPPRWWWWWWPPPPPPRWWWWWRRRRRRRMWWBK",
    "KCCCWWWWWPPPRRRMWWWWWRRRRRRRMWWWWWRRRRRRRCCCBK",
    "KCCCWWWWRRRRRRRCCCCCCRRRRRRRCCCCCRRRRRRRMCCCBK",
    "KCCCCCCCRRRRRRMCCCCCRRRRRRRMCCCCRRRRRRRMCCCCBK",
    "KCCCCCCRRRRRRMCCCCCRRRRRRRMCCCCCCMMMMMMMCCCBBK",
    "KCCCCCRRRRMMMMCCCCCCMMMMMMMCCCCCMMMMMMMBBBBBK.",
    "KCCCCCCMMMMMMBBBBBBMMMMMMMBBBBBBKKKKKKKKKKKK..",
    "KBBBBBMMMMBBKKKKKKKKKKKKKKKKKKKK..............",
    ".KKKKKKKKKKK.................................."
  ] };

  const pole2 = { x: 6, y: 14, rows: [
    "...................................KKKKKKKKKK.",
    "..........................KKKKKKKKKPPPPPPRBBBK",
    "..............KKKKKKKKKKKKPPPRWWWWWPPPPPPMWCBK",
    ".......KKKKKKKRRRCWWWWWPPPPPRWWWWWRRRRRRRWWWBK",
    ".KKKKKKCCWPPPPPPMWWWWWPPPRRRMWWWWWRRRRRRMCCCBK",
    "KCCCWWWWWPPPPPPRWWWWWRRRRRRRWCCCCRRRRRRRCCCCBK",
    "KCCCWWWWRRRRRRRMWWWCCRRRRRRMCCCCCRRRRRRMCCCCBK",
    "KCCCWWWWRRRRRRMCCCCCRRRRRRMCCCCCRRRRMMMCCCCBK.",
    "KCCCCCCRRRRRRRMCCCCRRRRMMMMCCCCCMMMMMMMBBBBK..",
    "KCCCCCRRRRRRRMCCCCCCMMMMMMCBBBBBMMMMBKKKKKK...",
    "KCCCCCCMMMMMMMCCCBBMMMMBBBBKKKKKKKKKK.........",
    "KCCCCCMMMMMMMBBBBKKKKKKKKKK...................",
    "KBBBBBBKKKKKKKKKK.............................",
    ".KKKKKK......................................."
  ] };

  const pole3 = { x: 6, y: 12, rows: [
    "...................................KKKKKKKKK..",
    "................................KKKPPPPPPRCBK.",
    ".........................KKKKKKKWWWPPPPPRMWBK.",
    "..................KKKKKKKPPPRWWWWWPPPRRRRCCCK.",
    "............KKKKKKCWWWPPPPPRMWWWWWRRRRRRMCCCBK",
    ".....KKKKKKKPPPRWWWWWPPPRRRRWCCCCRRRRRRRCCCCBK",
    ".KKKKCCWWPPPPPPMWWWWWRRRRRRMCCCCCRRRRRRMCCCBBK",
    "KCCWWWWWRPPPRRRWWWCCRRRRRRRCCCCCRRRRMMMCCCBBK.",
    "KCCCWWWWRRRRRRMCCCCCRRRRRRMCCCCCMMMMMMMBKKKK..",
    "KCCCWWWRRRRRRRCCCCCRRRRMMMCCCCCCMMMMKKKK......",
    "KCCCCCCRRRRRRMCCCCCMMMMMMMBBKKKKKKKK..........",
    "KCCCCCRRRRMMMCCCCCBMMMMKKKKK..................",
    "KCCCCCCMMMMMMBBBBKKKKKK.......................",
    "KCCCCBBMMMBKKKKKK.............................",
    ".KBBBKKKKKK...................................",
    "..KKK........................................."
  ] };

  const pole4 = { x: 5, y: 9, rows: [
    ".......................................KKKK....",
    "...................................KKKKWRRBKK..",
    "..............................KKKKKWWWRPPRWCBK.",
    ".........................KKKKKWWWWWWPPPPPMWWBK.",
    ".....................KKKKWPPPRWWWWWPPPRRRCCCBK.",
    "................KKKKKWWPPPPPPRWWWWWRRRRRRCCCBBK",
    "...........KKKKKWWWWWWWPPPPPRWWWCCRRRRRRMCCCBBK",
    ".......KKKKWWPPPRWWWWWPPPRRRRCCCCCRRRRRRMCCCBBK",
    "....KKKWWWPPPPPRRWWWWWRRRRRRMCCCCRRRRMMMCCCBBK.",
    ".KKKWWWWWPPPRRRRMCCCCRRRRRRRCCCCCMMMMMMMBKKKK..",
    "KCCCCWWWWRRRRRRRCCCCCRRRRRRMCCCCCMMMMKKKK......",
    "KCCCCWWWCRRRRRRMCCCCRRRRMMMCCCBBKKKKK..........",
    ".KCCCCCCRRRRRRRMCCCCMMMMMMMBKKKK...............",
    ".KCCCCCCRRRRRRMMCCCCMMMMKKKK...................",
    ".KCCCCCRRRRMMMMCBBBKKKKK.......................",
    ".KBCCCCCMMMMMMMKKKK............................",
    "..KCCCBBMMMMKKK................................",
    "..KBBBKKKKKK...................................",
    "...KKK........................................."
  ] };

  const pole5 = { x: 5, y: 7, rows: [
    "........................................KK....",
    "....................................KKKKRRKK..",
    "................................KKKKWRPPPRWBK.",
    ".............................KKKWWWPPPPPRMWBK.",
    ".........................KKKKWWWWWPPPRRRRCCCK.",
    ".....................KKKKPPPRWWWWWRRRRRRMCCCBK",
    ".................KKKKWPPPPPPRWWWWCRRRRRRMCCCBK",
    "..............KKKWWWWWPPPPRRMWCCCRRRRRRMMCCBBK",
    "..........KKKKPPRWWWWRPPRRRRCCCCCRRRRMMMBBBBK.",
    "......KKKKWWPPPPRWWWWRRRRRRRCCCCRRMMMMMMBBKK..",
    "...KKKWWWWPPPPPRMWCCCRRRRRRMCCCCCMMMMMKKKK....",
    ".KKCWWWWWPPPRRRRCCCCRRRRRRRMCBBBBMMKKK........",
    "KCCCCWWWWRRRRRRMCCCCRRRRMMMBBBBKKKK...........",
    "KCCCCWWCCRRRRRRMCCCCMMMMMMMKKKK...............",
    ".KCCCCCCRRRRRRMMCCCBMMMMKKK...................",
    ".KCCCCCCRRRRMMMCBBBBKKKK......................",
    ".KCCCCCRRMMMMMMBKKKK..........................",
    ".KBCCCCCMMMMMKKK..............................",
    "..KCCBBBMMKKK.................................",
    "..KBBKKKKK....................................",
    "...KK........................................."
  ] };

  const pole6 = { x: 5, y: 5, rows: [
    ".......................................KK.....",
    "....................................KKKRRKK...",
    ".................................KKKRPPPRWBK..",
    "..............................KKKWPPPPPRMWWBK.",
    "...........................KKKWWWWPPPRRRWCCBK.",
    "........................KKKRRWWWWRRRRRRRCCCCBK",
    ".....................KKKRPPPRWWWWRRRRRRMCCCCBK",
    "..................KKKWPPPPPRMWWWCRRRRRRMCCCBK.",
    "..............KKKKWWWWPPPRRRWCCCRRRRRMMCBBBK..",
    "............KKRRWWWWWPPRRRRMCCCCRRMMMMMBBKK...",
    ".........KKKRPPRWWWWWRRRRRRMCCCCCMMMMBKKK.....",
    "......KKKWPPPPPMWWWCCRRRRRMMCCCBBMMKKK........",
    "...KKKWWWWPPPRRMCCCCRRRRMMMCBBBBKKK...........",
    ".KKCWWWWWPPRRRRMCCCCRRMMMMMBBKKK..............",
    "KCCCCWWWWRRRRRMCCCCCMMMMMBKKK.................",
    "KCCCCWWCRRRRRRMCCCCCMMBKKK....................",
    ".KCCCCCCRRRRMMMCCBBBKKK.......................",
    ".KCCCCCRRMMMMMMBBKKK..........................",
    ".KCCCCCCMMMMMBKKK.............................",
    ".KBCCCCCMMBKKK................................",
    "..KCCBBBKKK...................................",
    "..KBBKKK......................................",
    "...KK........................................."
  ] };

  const pole7 = { x: 5, y: 3, rows: [
    "......................................KK.....",
    "....................................KKWRKK...",
    ".................................KKKWRPRWBK..",
    "...............................KKWWRPPPMWWBK.",
    "............................KKKWWWPPPRRMCCBK.",
    ".........................KKKWWWWWPPRRRRMCCCBK",
    ".......................KKPPRWWWWWRRRRRMCCCCBK",
    ".....................KKPPPPRWWWWCRRRRRMCCCBBK",
    "..................KKKPPPPPPMWWCCCRRRRMMBBBBK.",
    "...............KKKWWWPPPPRRMCCCCRRRMMMMBBKK..",
    ".............KKCWWWWWPPRRRRMCCCCRMMMMBBKK....",
    "..........KKKPPRWWWWWRRRRRMCCCCCMMBBKKK......",
    "........KKCPPPRRWWWCRRRRRRMCCBBBBKKK.........",
    ".....KKKWPPPPRRMCCCCRRRRMMMBBBBKK............",
    "...KKCWWWPPRRRRMCCCCRRMMMMMBKKK..............",
    ".KKCWWWWRRRRRRRMCCCCMMMMMBKK.................",
    "KCCCWWWWRRRRRRMCCCCCMMBKKK...................",
    "KCCCWWCCRRRRRRMCCBBBKKK......................",
    ".KCCCCCRRRRRMMMBBBKK.........................",
    ".KCCCCCRRMMMMMMKKK...........................",
    ".KCCCCCCMMMMMKK..............................",
    ".KBCCCCBMMKKK................................",
    "..KCCBBKKK...................................",
    "..KBBKK......................................",
    "...KK........................................"
  ] };

  const pole8 = { x: 5, y: 1, rows: [
    ".....................................KKKK...",
    "...................................KKWRBBK..",
    ".................................KKWRPRWBK..",
    "...............................KKWRPPPRWWBK.",
    ".............................KKWWPPPRRRCCBK.",
    "...........................KKWWWPPRRRRMCCCBK",
    "........................KKKWWWWWRRRRRRCCCCBK",
    "......................KKCPRWWWWWRRRRRRCCCBBK",
    "....................KKCPPPRWWWCCRRRRRRCBBBK.",
    "..................KKWPPPPRRWCCCRRRRRMMBBKK..",
    "................KKWWWPPRRRRCCCCRRMMMMBKK....",
    ".............KKKWWWWPRRRRRMCCCCCMMMBKK......",
    "...........KKCRWWWWWRRRRRRMCCCCBMBKK........",
    ".........KKCRPPWWWWCRRRRRRMCCBBBKK..........",
    ".......KKCRPPPRWWCCRRRRRMMMBBBKK............",
    ".....KKCWPPPRRRCCCCRRMMMMMMKKK..............",
    "...KKCWWPPRRRRMCCCCCMMMMMKK.................",
    ".KKCWWWWRRRRRRMCCCCCMMBKK...................",
    "KCCCWWWWRRRRRRMCCCBBBKK.....................",
    "KCCCWWCCRRRRRMMBBBBKK.......................",
    ".KCCCCCRRRRMMMMBKKK.........................",
    ".KCCCCCRRMMMMMKK............................",
    ".KCCCCCCMMMMKK..............................",
    "..KCCCCBMMKK................................",
    "..KCCBBBKK..................................",
    "...KBBKK....................................",
    "....KK......................................"
  ] };

  const pole9 = { x: 5, y: -1, rows: [
    ".......................................K....",
    "....................................KKKBK...",
    "..................................KKPRCBBK..",
    "................................KKPPPRWWBK..",
    "...............................KPPPPRRWCBBK.",
    ".............................KKWPPRRRRCCCBK.",
    ".........................K.KKWWPRRRRRMCCCBBK",
    ".......................KKRKWWWWRRRRRRMCCBBK.",
    ".....................KKRPPWWWWWRRRRRRMCBBK..",
    "....................KRPPPRWWWCCRRRRRMMBBK...",
    "...................KPPPPRRWCCCRRRRMMMMKK....",
    ".................KKWPPPRRMCCCCRRMMMMKK......",
    "..............KKKWWWPRRRRMCCCCCMMBKK........",
    "............KKRWWWWWRRRRRMCCCBBBKK..........",
    "..........KKRPRWWWWRRRRRRMCBBBKK............",
    ".........KRPPPRWWCCRRRRRMMBBKK..............",
    ".......KKPPPPRRCCCCRRRMMMMKK................",
    ".....KKWWPPRRRMCCCCRMMMMKK..................",
    "...KKWWWPRRRRRMCCCCCMMBK....................",
    ".KKWWWWWRRRRRRMCCCBBBKK.....................",
    "KCCCWWWCRRRRRRMCBBBKK.......................",
    "KCCCWCCRRRRRMMMBBKK.........................",
    ".KCCCCCRRMMMMMMKK...........................",
    ".KCCCCCCMMMMMKK.............................",
    ".KCCCCCCMMBKK...............................",
    "..KCCCBBBKK.................................",
    "..KCBBBKK...................................",
    "...KBKK.....................................",
    "....K......................................."
  ] };

  const pole10 = { x: 4, y: -2, rows: [
    "....................................KKKK....",
    "...................................KPRCBK...",
    ".................................KKPPRWWBK..",
    "...............................KKPPPPRWCBBK.",
    ".............................KKWPPPRRRCCCBK.",
    "............................KCWPPRRRRMCCCBBK",
    "..........................KKWWWWRRRRRMCCBBK.",
    "........................KKRWWWWWRRRRRMCBBK..",
    "......................KKPPRWWWCRRRRRMMBBK...",
    "....................KKPPPRRWCCCRRRMMMMKK....",
    "...................KPPPPRRRCCCCRMMMMMK......",
    ".................KKWPPPRRRMCCCCCMMMKK.......",
    "...............KKCWWPRRRRRMCCCCBMKK.........",
    ".............KKCWWWWRRRRRRMCCBBKK...........",
    "...........KKCPWWWWWRRRRRRMBBKK.............",
    "..........KCPPPWWWCCRRRRRMMKK...............",
    "........KKPPPPRWWCCCRRRMMMK.................",
    "......KKCPPPPRRCCCCCRMMMKK..................",
    "....KKCWWPPRRRRMCCCCCMKK....................",
    "..KKCWWWWRRRRRRMCCCBKK......................",
    ".KCCWWWWWRRRRRRMCCBK........................",
    "KCCCCWWWRRRRRRMMBKK.........................",
    ".KCCCWCCRRRRMMMMK...........................",
    ".KCCCCCCRRMMMMMK............................",
    "..KCCCCCCMMMMKK.............................",
    "...KCCCCCMMKK...............................",
    "...KCCCCKKK.................................",
    "....KCKK....................................",
    ".....K......................................"
  ] };

  const pole11 = { x: 4, y: -4, rows: [
    "...................................KKKK....",
    "..................................KPRCBK...",
    "................................KKPPRWWBK..",
    "...............................KPPPRRWCBBK.",
    ".............................KKPPPRRRCCCBK.",
    "............................KCWPPRRRMCCCBBK",
    "..........................KKWWPRRRRRMCCBBK.",
    ".........................KCWWWWRRRRRMCBBK..",
    ".......................KKRWWWWRRRRRMMBBK...",
    ".....................KKRPRWWWCRRRRMMMKK....",
    "....................KRPPPRWCCCRRMMMMK......",
    "..................KKPPPPRRCCCCRMMMKK.......",
    ".................KCWPPRRRMCCCCCMBK.........",
    "...............KKWWPRRRRRMCCCBBKK..........",
    ".............KKCWWWWRRRRRMCCBKK............",
    "............KCRWWWWRRRRRMMBBK..............",
    "..........KKCPRWWWCRRRRMMMKK...............",
    ".........KCRPPRWWCCRRMMMMK.................",
    ".......KKCPPPRRCCCCRMMMKK..................",
    ".....KKCWPPPRRMCCCCCMBK....................",
    "....KCCWWPRRRRMCCCCBKK.....................",
    "..KKCWWWWRRRRRMCCCBK.......................",
    ".KCCWWWWWRRRRRMCBKK........................",
    "KCCCCWWWRRRRRMMBK..........................",
    ".KCCCWCCRRRMMMKK...........................",
    ".KCCCCCCRMMMMK.............................",
    "..KCCCCCCMMKK..............................",
    "...KCCCCCMK................................",
    "...KCCCCKK.................................",
    "....KCKK...................................",
    ".....K....................................."
  ] };

  const pivot = { x: 0, y: 15, rows: [
    ".....KKKKK.....",
    "...KKBBBBBK....",
    "..KSAAASSSBK...",
    ".KSAAAAASSSBK..",
    ".KAACCAAASSBBK.",
    "KSSACCCCAASSBK.",
    "KSSSDCCCAADSBDK",
    "KSSSDCCCAADSBDK",
    "KDSSDDAAADDBBDK",
    ".KSSSDDDDDSBDK.",
    ".KDSSSDDDSBDDK.",
    "..KDDBBBBBDDK..",
    "...KDDDDDDDK...",
    "....KKDDDKK....",
    "......KKK......"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const open = pulse(t, 10, 24, 41, 57);
    const angle = Math.round(open * open * (3 - 2 * open) * 11);
    paint(box);
    paint([pole0, pole1, pole2, pole3, pole4, pole5, pole6, pole7, pole8, pole9, pole10, pole11][angle]);
    paint(pivot);
    const go = t > 5 && t < 57;
    span(4, 11, 7, go ? "U" : "R");
    span(4, 12, 7, go ? "N" : "E");
    span(5, 10, 4, go ? "L" : "P");
    dot(6, 10, "W");
    return canvas;
  };
})();
return trafficgate_16bit;
},
function(){
const pylon_16bit = (() => {
  // 送電鉄塔　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#2f2b44", B: "#51587b", S: "#839abe",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", Y: "#fff28a", Q: "#104362",
    Z: "#027c89", X: "#24cab9"
  };

  const tower = { x: 1, y: -1, rows: [
    "..................KKKK..................",
    ".................KRRRRK.................",
    "................KMRRRRMK................",
    "................KMRRRRMK................",
    "................KMMMMMMK................",
    ".................KMMMMDK................",
    "................KBBBBBBK................",
    "................KBBBBBBK................",
    "...............KBBBBBBSSK...............",
    "..............KBCBBBBBSSBK..............",
    "..............KBABBSBBASBK..............",
    ".............KBCAABKKASSSBK.............",
    ".............KBCABAKAKBSSBK.............",
    ".............KCAABKAKKBSSBK.............",
    "............KBCAABAKAKBSSBBK............",
    "............KBAABAK.KABSSSBK............",
    "............KBAAAK...KABSSBK............",
    "............KBAABK....KASSBK............",
    "............KBASSKK..KKSSSBK............",
    "............KBASSSSKKSSSSSBK............",
    "...........KBAAASSSSSSSSSSSBK...........",
    "...........KBAABKKSSSSKBBSSBK...........",
    "...........KBAABKSSSSSSBBSSBK...........",
    "...........KBAABSSSSSSSSBSSBK...........",
    "...........KBASSSSKKKKSSSSSSK...........",
    "...........KASSSSK....KSSSSSK...........",
    "..........KBCSSKK......KBSSBBK..........",
    "..........KBBBCCBKK...KKAABBBK..........",
    "..........KBAABBCCBKKKAABBBSBK..........",
    "..........KBAABKBBCCAABBBBSSSK..........",
    "..........KBAABKKKBACCBKBBBSSK..........",
    "..........KAAABKKAABBBCCBBBSSK..........",
    ".........KBAABKAABBBKKBBCCBSSBK.........",
    ".........KBAAAABBBKK..KKBBCCBSK.........",
    ".........KBAABBBKKKKKKKKKBBBBSK.........",
    "........KBAAAAAAAAAAAAAAAAAAAABK........",
    "........KBBBBBBBBBBBBBBBBBBBBBBK........",
    "........KAAABBAAKKKKKKKKCCBBSSBK........",
    ".......KBAABBKKBAKK..KCCKKKBSSSBK.......",
    ".......KAAABK..KKAAKKCKK..KBBSSBK.......",
    "......KBAABBK....KBCCK.....KBSSSBK......",
    "......KBAABK...KKCCKBAKK...KBBSSBK......",
    "......KAAABK..KCCKK.KKAAKK..KBSSSBK.....",
    ".....KBAABBKKKCKK.....KKAAK.KBBSSBK.....",
    ".....KAAABKKCCK.........KBAKKBBSSSK.....",
    "....KBAABBCCKK...........KKAAKBBSSBK....",
    "....KAAACCKK...............KKAABSSSK....",
    "..KKBAACBK...................KKABSSBKK..",
    ".KDBBBBBDK....................KDBBBBBDK.",
    "KDBSSSSBBDK..................KDBSSSSBBDK",
    "KDDBBBBBDDK..................KDDBBBBBDDK",
    ".KDDDDDDDK....................KDDDDDDDK.",
    "..KKKKKKK......................KKKKKKK.."
  ] };

  const hanging = { x: -3, y: -1, rows: [
    "..KKK..",
    ".KDDDK.",
    ".KQZQK.",
    "KQQZQQK",
    ".KQQQK.",
    ".KXXXK.",
    "KQQZQQK",
    ".KQXXK.",
    "..KKK.."
  ] };

  const arms = { x: -1, y: 6, rows: [
    "............KKKKKKKKKKKKKKKKKKKK............",
    ".......KKKKKBBBBBBBBBBBBBBBBBBBBKKKKK.......",
    "......KBCCCCCCCCCCCCAAAAAAAAAAAAAABBBK......",
    "......KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "............................................",
    "............................................",
    "............................................",
    "............................................",
    "............................................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKK..........",
    "....KKKKKKBBBBBBBBBBBBBBBBBBBBBBBBKKKKKK....",
    "...KBCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAABBBK...",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "............................................",
    "............................................",
    "............................................",
    "............................................",
    "............................................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".KKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK.",
    "KBCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAABBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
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
    const t = frame % 56;
    paint(tower);
    const a = t * Math.PI / 28;
    for (let j = 0; j < 3; j++) {
      for (const side of [-1, 1]) {
        const x = side < 0 ? 7 - 3 * j : 34 + 3 * j;
        const y = 8 + 10 * j;
        bend(hanging, (i, h) => x + Math.sin(a + j * .58) * h * .22, y);
      }
    }
    paint(arms);
    if (t % 28 < 10) {
      span(19, 1, 4, "P");
      shine(20, 1, t % 28 < 5 ? 1 : 2, "Y");
    }
    return canvas;
  };
})();
return pylon_16bit;
},
function(){
const watertower_16bit = (() => {
  // 給水塔　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7", n: "#9ceeff"
  };

  const support = { x: 0, y: 20, rows: [
    "...................KKKK...................",
    "..................KDBBDK..................",
    ".......KKKK......KDAAAADK.......KKKK......",
    "......KAADDK.....KDSSSBDK......KSSDDK.....",
    "......KAADDK.....KDSSSBDK......KSSDDK.....",
    "......KAADDK.....KDSSSBDK......KSSDDK.....",
    "......KAADDK.....KDSSSBDK......KSSDDK.....",
    "......KAADDK.....KDSSSBDK......KSSDDK.....",
    ".....KAAADDK.....KDSSSBDK......KSSSDDK....",
    ".....KAASDDK.....KDSSSBDK......KDADDDK....",
    ".....KAADSSDK....KDSSSBDK.....KAADDDDK....",
    ".....KAADDDSDKKKKKDSSSBDKKKKKKADDDSDDK....",
    ".....KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK....",
    "....KDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADK....",
    "....KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK....",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".....KAADDKKKKKKKDSSDSADDDKKKKKKKSSSDDK...",
    "....KAAADDK......KDDAADDKK......KDSSDDK...",
    "....KAADDDK......KAADSSDKK......KDSSDDK...",
    "....KAADDDK....KKADDDDDSSDK......KSSDDK...",
    "....KAADDK....KAADDSSSBDDSDKK....KSSDDK...",
    "....KAADDK..KKADDDDSSSBDKDSSDK...KSSDDK...",
    "....KAADDKKKAADDKKDSSSBDKKDDSDKK.KSSDDK...",
    "....KAADDKAADDDK.KDSSSBDK.KKDSSDKKSSDDK...",
    "....KAADDADDDKK..KDSSSBDK...KDDSDKSSDDK...",
    "...KAAAAADDKK....KDSSSBDK....KKDSSDSSDDK..",
    "...KAAADDDK......KDSSSBDK......KDDSDSDDK..",
    "..KKAADDDK.......KDBSBBDK.......KKDDSDDK..",
    ".KDBBBBBBDK......KDDBBDDK......KDBBBBBBDK.",
    "KDDBBBBBBDDK......KDDDDK......KDDBBBBBBDDK",
    ".KDDDDDDDDK........KKKK........KDDDDDDDDK.",
    "..KKDDDDKK......................KKKDDDDK..",
    "...KDDDDK.........................KDDDDK..",
    "....KKKK...........................KKKK..."
  ] };

  const tank = { x: -2, y: -2, rows: [
    ".....................KKKKK....................",
    "..................KKKKKKKKKK..................",
    "................KKKKKKMMMKKKKK................",
    "..............KKKKKMERRMMMMKKKKK..............",
    "............KKKKKMERRRRRRREMMKKKKK............",
    "..........KKKKKMERRPPPPRRRREEMMKKKKK..........",
    "........KKKKKMERRPWPPPRRRRRREEEMMKKKKK........",
    "......KKKKKMERRPWWPPPRRRRRRRREEEEMMKKKKK......",
    "....KKKKKMERRPWWPPPPRRRRRRRRRREEEEEEMKKKKK....",
    "..KKKKKMERRPWWPPPPRRRRRRRRRRRRREEEEEEEMKKKKK..",
    ".KKKKMERRPPPPPPPPRRRRRRRRRRRRRRREEEEEEEEMKKKK.",
    "KKKMERRPPPPPPPPPRRRRRRRRRRRRRRRRREEEEEEEEEMKKK",
    "KKERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEKK",
    "KKMMERRPPPPRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMKK",
    "KKMMMMEERRRPPPPPPPPRRRRRRRRRRRREEEEEEEEEEMMMKK",
    "KKMMMMMMMEEERRRRRRRPPPPPRRRRREEEEEEEEEEMMMMMKK",
    "KKKKMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMKKKK",
    ".KKKKSSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMSSBKKKK.",
    "...KKBcSSSSSMMMMMMMMMMMMMMMMMMMMMMSSDSbbBKK...",
    "...KKBcdnnnSSSSSSSSSSSSSSSSSSSSDSSSSDbbbBKK...",
    "...KKBcdnnnnnnnSSSSSSSSSSSSSSScDSSSSDbbbBKK...",
    "...KKBccdnnnnnnnnndddddddddddccDSSSSDbbbBKK...",
    "...KKBccdnnnnnnnnddddddddddddccDSSSSDbbbBKK...",
    "...KKBBBdnnnnnnnnddddddddddddccDSSSSDbBBBKK...",
    "...KKBBBBBnnnnnnnddddddddddddccDSSSSDBBBBKK...",
    "...KKBBBBBAAAnnnnddddddddddddccDSSSSDBBBBKK...",
    "...KKBBcBBBBBAAAACCCCCCCCCCCBBBDSSSSDBbBBKK...",
    "...KKKBbbcBBBBBBBBBBBBBBBBBBBBBDDDDDDbBBKKK...",
    "....KKKBbbbccBBBBBBBBBBBBBBBBBBBBcbbBBBKKK....",
    ".....KKKBBbbbcccdddddddccccccccccbbBBBKKK.....",
    "......KKKBBBbbbccccccccccccccccbbBBBBKKK......",
    ".......KKKKBBBbbbbccccccccccbbbBBBBKKKK.......",
    "........KKKKKBBBBBbbccccbbbbBBBBBKKKKK........",
    "..........KKKKKBBBBBBBbbbbBBBBBKKKKK..........",
    "............KKKKKBBBBBBBBBBBBKKKKK............",
    "..............KKKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(support);
    paint(tank);
    const a = t * Math.PI / 36;
    const level = 6 + Math.round(4 * Math.sin(a));
    for (let i = 0; i < 11; i++) {
      span(30, 24 - i, 4, i < level ? "d" : "a");
      if (i === level - 1) span(30, 24 - i, 4, "W");
      if (i % 3 === 0) span(33, 24 - i, 1, "C");
    }
    const gleam = Math.round(14 + 9 * Math.sin(a));
    stroke(gleam, 18, gleam, 21, 2, "W");
    span(gleam + 2, 18, 2, "n");
    return canvas;
  };
})();
return watertower_16bit;
},
function(){
const garbagetruck_16bit = (() => {
  // ごみ収集車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    J: "#aa5128", O: "#ca7026", G: "#ffb91d", Y: "#fff574",
    V: "#133e31", N: "#096435", U: "#23ab4b", L: "#71dc62",
    b: "#125195", d: "#54c4f7", n: "#9ceeff", o: "#ff6b22"
  };

  const truck = { x: -2, y: -2, rows: [
    ".....................................KKKKK.............",
    "...........KKKKKKKKKKKKKKKKKKKKKKK..KKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOKKK...........",
    "........KKKKVVVVVVVVVVVVVVVVVVVVVKKKKRRRRRKKK..........",
    "......KKKKVVVVUUUUUUUUUUUUUUUUUNNVKKJRRRRRJKKKK........",
    ".....KKKKVVVUNLLLLLLLLLLLLLLLLLNNVKKKRRRRRKKKKKK.......",
    "....KKKVVVULLUUNNYYYYYYYYLLLLLLNNVVKKKKKKKKCCCKKK......",
    "....KKVVUULLLUNNLLLLLLLLLLLLLLLNNVVKSCCCCWWWWWCKKK.....",
    "...KKKVULLLLUNNVVLLLLLLLLLLLLLLNNVVSWWWWWWWWWWWCKKK....",
    "...KKVULLLLUNNNVVLLUUUUUUULLNNUNNVVSWKKKKKKKKKKKSKK....",
    "..KKKVLLLUUNNNLVLUUUUUUUUULLNNUNNKKSWKdddddKdAbKCKKK...",
    "..KKVULLUUUNNNLVLUUUUUUUUULLNNUNNKKSWKdnnnnKdAbKCSKK...",
    ".KKKVUUUUUNNNUVVLUUUUUUUUULLNNUNNKKSWKdddddKbAbbKCKKK..",
    ".KKVUUUUUUNNNUVVLUUUUUUUUULLNNUUNKKSWKdddddKbAbbKCSKK..",
    "KKKVNUUUUNNNNUVVLUUUUUUUUULLNNUUNKKSWKddddbbKbAbKCSKK..",
    "KKVKKKKKKNNNUUVLUUUUUUUUUULLNNUUNKKSWKdddbbbKbAbKCSKKK.",
    "KKKKKKKKKKNNUUVLUUUUUUUUUULLNNUUNKKSWKddbbbbKbAbbKCSKK.",
    "KKKKKKKKKKNNUUVLUUUUUUUUUULLNNUUNKKSWKbbbbbbKbAbbKCSKK.",
    "KKKKKKKKKKNNUUVCCCCCCCCCCCCCCCCCCKKSWKKKKKKKKKKKKKCSKK.",
    "KKKKKKKKKKNVUVVCCCCCCCCCCCCCCCCCCKKSWWWWWWSWCCCCCCCSKK.",
    "KKKBBBBBBKNVVVVUUUUUUUUUUUUNNNUUNKKSWDDDDWSCCCCCCDDDKK.",
    "KKKBBBBBBKVVVVVUUUUUUUUUUUUUUUUUNKKSWDDDDCSCCCCCCYYYKK.",
    "KKKBBBBBBKVVVNNNNNNNNNNNNNNNNNNNNKKSUUUUUUUUUUUUUYYYKK.",
    "KKVBBBBBBVVVVNNNNNNNNNNNNNNNNNNNNKKSUUUUUUUUUUUUUDDDKK.",
    "KKKRRRRVVVVNNNNNNNNNNNNNNNNNNNNNNKKSCCCCCCCCCCCCCDDDKK.",
    ".KKRRRRNNNNNNNNNNNNNNNNNNNNNNNNNNKKSSSSSSSSSSSSSBSSBKKK",
    ".KKRRRRVVVVVVVVVVVVVVVVVVVVVVVVVVKKSSSSSSSSSSSSBSCSSBKK",
    "KKKBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBKK",
    "KKBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKKBBBBBDDDDDDDDDDDDDBBBBBBBBBBDDDDDDDDDDDDDDDDDDDKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const wheel = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKKKKKK...",
    "..KKKSSSKKK..",
    ".KKKSAAASKKK.",
    ".KKSCCCAASKK.",
    "KKDBCCDAABDKK",
    "KKDBCDDDABDKK",
    "KKDBBADABBDKK",
    ".KKDBBBBBDKK.",
    ".KKKDBBBDKKK.",
    "..KKKDDDKKK..",
    "...KKKKKKK...",
    ".....KKK....."
  ] };

  const ram = { x: 1, y: 13, rows: [
    "UUUUUU",
    "UUUUUU",
    "AWWWAS",
    "AAAAAS",
    "SSSSSS",
    "SSSSSS",
    "....DD"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 48;
    paint(truck);
    paint(wheel, 12, 27);
    paint(wheel, 39, 27);
    const lift = pulse(t, 5, 16, 23, 37);
    stretch(ram, 3, 13, 1, 1 - .7 * lift);
    const lamp = t % 12;
    if (lamp < 8) {
      span(35, 1, 5, "G");
      span(35, 2, 5, "o");
      const x = 35 + Math.floor(lamp * .6);
      stroke(x, 1, x, 2, 1, "Y");
      if (lamp === 3) shine(x, 1, 1);
    }
    return canvas;
  };
})();
return garbagetruck_16bit;
},
function(){
const tankertruck_16bit = (() => {
  // タンクローリー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478", Y: "#ffec76",
    b: "#125195", d: "#54c4f7", n: "#9ceeff"
  };

  const vehicle = { x: -2, y: -2, rows: [
    "............KKKKKKKKKKK................................",
    "...........KKKKKKKKKKKKK...............................",
    "..........KKKSCCCCSSSSKKK..............................",
    "..........KKDSSSSSSSSSDKK...........KKKKKKKKKK.........",
    "..........KKDDDDDDDDDDDKK..........KKKKKKKKKKKK........",
    "..........KKDDDDDDDDDDDKK.........KKKMMMMMMMMKKK.......",
    "..........KKKDDDDDDDDDKKK........KKKMMEEEPPPPMKKK......",
    "...........KKKKKKKKKKKKK.........KKMMPPPPPPPPPMKKK.....",
    "............KKKKKKKKKKK..........KKMEPPPPPPPPPPMKK.....",
    ".................................KKMEPPPPPPRRRREKKK....",
    "................................KKKMEPKKKKKKKKKEMKK....",
    "...............................KKKKMEPKddddddCKEEKKK...",
    "...............................KKKKKEPKnnnnddCbKEMKK...",
    "...............................KKKKKEPKdddddbbCKEMKK...",
    "...............................KKKKKEPKddddbbbCbKEKKK..",
    "...............................KKKKKEPKdddbbbbbCKEMKK..",
    "...............................KKKKKEPKddbbbbbbCbEMKKK.",
    "...............................KKKKKEPKbbbbbbbbbbKEMKK.",
    "...............................KKKKKEPKKKKKKKKKKKKEMKK.",
    "...............................KKKKKERKKKKRRRRMMMMMMKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKERKKKKRRRRMMYYYYKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKERRRRRRRRRMMYYYYKK.",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKEEEEEEERRRMMMMMMKK.",
    "KKERRREDDDDDDDDDDDDDDDDDDDDDDDDDDKKKEEEEEEEEEEEEBSSBKKK",
    "KKERRREDDDDDDDDDDDDDDDDDDDDDDDDDDKKKMMMMMMMMMMMBCCCCBKK",
    "KKEEEEEBBBBBBBBBBBBBBBBBSSSSSSSBBKKKMMMMMMMMMMMBBSSBBKK",
    "KKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKBBBBBBBBBBBBBBBBKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDBBBBBBBBBBDDDDDDDDDDDDDDDDKKKKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const tank = { x: -1, y: 2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKK......",
    ".....KBBBBBBBBBBBBBBBBBBBBBBK.....",
    "....KBAAAAAAAAAAAAAAAAAAAAAABK....",
    "...KBCSSCCCCCCCCCCCCCCCCCCCCABK...",
    "..KBCSSWWWWWWWWWWWWWWWWWWWWWCBBK..",
    ".KBSCSSWWWWWWWWWWWWWWWWWWWWWWBABK.",
    "KBACSSSWWWWWWWWWWWWWWWWWWWWWWBAABK",
    "KBASSSWWWWWWWWWWWWWWWWWWWWWWCBAABK",
    "KBASSSCCCCCCCCCCCCCCCCCCCCCCCCAABK",
    "KBSSSSCCCCCCCCCCCCCCCCCCCCCCCAAABK",
    "KBSSSSRRRRRRRRRRRRRRRRRRRRRRRRAEBK",
    "KBSSSSRRRRRRRRRRRRRRRRRRRRRRRRBEBK",
    "KBSSSSEEEEEEEEEEEEEEEEEEEEEEEEBEBK",
    "KBSSSSAAAAAAAAAAAAAAAAAAAAAAASSSBK",
    ".KBSSSSBBBBBBBBBBBBBBBBBBBBBBBSBK.",
    "..KBSSSBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KBBSSBBBBBBBBBBBBBBBBBBBBBBK...",
    "....KBSSSSSSSSSSSSSSSSSSSSSSBK....",
    ".....KBBBBBBBBBBBBBBBBBBBBBBK.....",
    "......KKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const straps = { x: 7, y: 3, rows: [
    "BBB.............BBB",
    "AAB.............AAB",
    "AAB.............AAB",
    "CAB.............CAB",
    "CAB.............CAB",
    "CAB.............CAB",
    "CAB.............CAB",
    "CAB.............CAB",
    "CAB.............CAB",
    "AAB.............AAB",
    "AAB.............AAB",
    "AAB.............AAB",
    "BBB.............BBB",
    "BBB.............BBB",
    "BBB.............BBB",
    "DDD.............DDD",
    "DDD.............DDD",
    "DDD.............DDD"
  ] };

  const wheel = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKSSSKK..",
    ".KKSAAASKK.",
    ".KSAABAASK.",
    "KDAABBBAADK",
    "KDABBBBBADK",
    "KDAABBBAADK",
    ".KDAABAADK.",
    ".KKDAAADKK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(vehicle);
    paint(tank);
    const light = t - 7;
    if (light >= 0 && light < 31) {
      for (let y = 5; y < 18; y++) {
        const x = light + Math.round((12 - y) * .32);
        if (x < 3 || x > 27) continue;
        span(x, y, 2, y >= 12 && y <= 14 ? "P" : "C");
        if (y < 11) dot(x, y, "W");
      }
    }
    paint(straps);
    const spin = t * Math.PI / 8;
    for (const x of [6, 17, 40]) {
      paint(wheel, x, 26);
      for (let j = 0; j < 3; j++) {
        const angle = spin + j * Math.PI * 2 / 3;
        dot(x + Math.round(2 * Math.cos(angle)), 26 + Math.round(2 * Math.sin(angle)), "W");
      }
    }
    return canvas;
  };
})();
return tankertruck_16bit;
},
function(){
const freightwagon_16bit = (() => {
  // 貨車　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", M: "#64152a", E: "#be4042", j: "#482333",
    H: "#842132", J: "#b2353b", O: "#d55142", T: "#e78468"
  };

  const bed = { x: 1, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKMTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTMMMKKK....",
    "...KKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK...",
    "..KKKMEEKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKEEMMKKK..",
    ".KKKMEEKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKEEMMKKK.",
    "KKKMMEEKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKEEMMKKK",
    "KKMMEEKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKEEMMKK",
    "KKMOOOTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMKK",
    "KKMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMKK",
    "KKMKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    "KKMKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    "KKMKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    "KKMKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    "KKMKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    "KKKKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    ".KKKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    ".KKKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    ".KKKOHJJJJJOMJJJJJJJOMJJJJJJOMJJJJJJJOMJJJJJOHKMKK",
    ".KKKHHMMMMMOMMMMMMMMOMMMMMMMOMMMMMMMMOMMMMMMHHKMKK",
    ".KKKHHMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMHHKMKK",
    ".KKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKMKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMKK",
    ".KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const undercarriage = { x: -1, y: 19, rows: [
    "..KKK............................................KKK.",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBK",
    "KDKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KDKKKDDBBBBBKKKKBBBBBDBBBBBBBBBBBBBBBKKKKBBBBBDDDKKKK",
    ".KKKKDDBBBBBKKKKBBBBBDDSSSSSSSDBBBBBBKKKKBBBBBDDDKKKK",
    "..KKKDDBBBBBKKKKBBBBBDDBBBBBBBDBBBBBBKKKKBBBBBDDKKKK.",
    "....KDDDDDDDKKKKDDDDDDDDDDDDDDDDDDDDDKKKKDDDDDDDK....",
    ".....KDDDDDDKKKKDDDDDDKKKKKKKKKDDDDDDKKKKDDDDDDK.....",
    "......KDDDDDDDDDDDDDDK.........KDDDDDDDDDDDDDDK......",
    ".......KKKKKKKKKKKKKK...........KKKKKKKKKKKKKK......."
  ] };

  const wheel = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKBBBKK..",
    ".KBBDDDBBK.",
    ".KBDDSDDBK.",
    "KBDDSDSDDBK",
    "KBDSDDDSDBK",
    "KBDDSDSDDBK",
    ".KBDDSDDBK.",
    ".KBBDDDBBK.",
    "..KKBBBKK..",
    "....KKK...."
  ] };

  const beam = { x: 7, y: 25, rows: [
    ".KDDDDDDDDK.",
    "KAAAAAAAAAAK",
    "KKSSDDDDSSKK",
    ".KKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 18, 1, 1);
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
    const t = frame % 40;
    paint(undercarriage);
    const shift = Math.round(.72 * Math.sin(t * Math.PI / 5));
    paint(bed, 0, shift);
    const angle = t * Math.PI / 10;
    for (const x of [8, 18, 33, 43]) {
      paint(wheel, x, 27);
      for (const sign of [-1, 1]) {
        const dx = Math.round(sign * Math.cos(angle) * 3);
        const dy = Math.round(sign * Math.sin(angle) * 3);
        stroke(x, 27, x + dx, 27 + dy, 1, "S");
        dot(x + dx, 27 + dy, "A");
      }
    }
    paint(beam);
    paint(beam, 25);
    return canvas;
  };
})();
return freightwagon_16bit;
}
]);
