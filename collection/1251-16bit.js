window.pixelBatch("1251-16bit",[
function(){
const crown_16bit = (() => {
  // 王冠　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", M: "#750c2a", E: "#b6112d",
    R: "#fc263a", P: "#ff7376", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#ef9516", G: "#ffbd19", Y: "#ffeb67",
    F: "#fff8cd"
  };

  const gold = { x: -4, y: -5, rows: [
    "...........................KKKKK...........................",
    "..........................KKKKKKK..........................",
    ".........................KKKGGGKKK.........................",
    "........................KKKYYYGGKKK........................",
    ".............KKKKK.....KKKYWWYYGGKKK.....KKKKK.............",
    "............KKKKKKK....KKJGYYYGGGJKK....KKKKKKK............",
    "...........KKKGGGKKK...KKJGGGGGGGJKK...KKKGGGKKK...........",
    "..........KKKYYYGGKKK..KKJJGGGGGJJKK..KKKYYYGGKKK..........",
    ".........KKKYWWYYGGKKK.KKKJJGGGJJKKK.KKKYWWYYGGKKK.........",
    ".........KKJGYYYGGGJKK..KKKJJJJJKKK..KKJGYYYGGGJKK.........",
    "....KKKKKKKJGGGGGGGJKK..KKKOJJJOKKK..KKJGGGGGGGJKKKKKKK....",
    "...KKKKKKKKJJGGGGGJJKK..KKHOYTYOHKK..KKJJGGGGGJJKKKKKKKK...",
    "..KKKGGGKKKKJJGGGJJKKK..KKOYYTYYOKK..KKKJJGGGJJKKKKGGGKKK..",
    ".KKKYYYGGKKKKJJJJJOKKK.KKKOYYTTYOKKK.KKKOJJJJJKKKKYYYGGKKK.",
    "KKKYWWYYGGKKKOJJJGGOKK.KKHYYYYTYOHKKKKKOGGJJJOKKKYWWYYGGKKK",
    "KKJGYYYGGGJKKGGGGGGOKKKKKOYYYYTTYOKKKKOOGGGGGOKKJGYYYGGGJKK",
    "KKJGGGGGGGJKOGGGMGGGOKKKHOYYYYTTYOHKKHOGGGGMGGOKJGGGGGGGJKK",
    "KKJJGGGGGJJKOGGGMMGGGOKKHYYWWYTTTGHKKOGGGGMMGGOKJJGGGGGJJKK",
    "KKKJJGGGJJKKGGGMMMMGGGHHOYYWWYYTTGOHOOGGGMMMMGOKKJJGGGJJKKK",
    ".KKKJJJJJHHOGGGMMMMMGGOHYYWWWYYTTTOHOGGGMMMMMGGOHHJJJJJKKK.",
    "..KKKJJJYYHHGGMMMMMMMGGHYYWWYYYTTTGHGGGMMMMMMGGHHOGJJJKKK..",
    "...KKOYYYYYHHGMMMMMMMMHOYWWWYYYTTTGOHGMMMMEMMMHHOGYYGOKK...",
    "...KKOOYYYYYHHMMMEMMMMHYYWWYYYYTTTTGHGMMMEEEMHHOGGYYOOKK...",
    "...KKHOYYYYYOHHMEEEMMHOYWWWYYYGGTTTGOHMEEEEEHHOGGYYYOHKK...",
    "...KKKOYYYYYYOOHEEEEEHYYWWYYYYGGTTTTOHEEEEEHOOGGYYYYOKKK...",
    "....KKOOYYYYYYOOHEEEHHYWWWYYYGGGTTTTGHHEEEHOOGGYYYYGOKK....",
    "....KKOOYYYYYYYOOHHHHYYWWYYYYHGGTTTTTOHHHHOOGGYYYYYOOKK....",
    "....KKOOYYYYYYYYOOOOOYWWWYYYHHHGTTTTTGOOOOOGGYYYYYYOOKK....",
    "....KKHOOYYYYYYYYGGGGYWWYYYYHHHHGTTTTTGGGTTTTYYYYYYOHKK....",
    "....KKKOOYYYYYYYYGGGYYWWYYYHHYHHGTTTTTTTTTTTYYYYYYOOKKK....",
    ".....KKOOYYYYYYYGGGGYYYYYYHHYMYHHTTTTTTTTTTYYYYYYYOOKK.....",
    ".....KKOOYYYYYYYGGGYYYYYYHHYMRMYHHTTTTTTTTTTYYYYYGOOKK.....",
    ".....KKHOOYYYYYGGHHHHHHHHHHYRPRMHHHHHHHHHHTTYYYYGOOHKK.....",
    ".....KKKOOYHHHHHHGYYYYYYHHYMPPRMYHHYYYYYYYHHHHHHGOOKKK.....",
    "......KKHHHTGYYYWWWWYYYHHYMPWWRRMYHHYYYYYYYYYYGTHHHKK......",
    "......KKTGYYWWWWWWWWGGHHYMRWWWRRMMYHHGGGGYYYYYYYYGTKK......",
    "......KKTGYYWWWYYYGGGGHHYRPWWPRRRMMHHHGGGYYYGYYYYTTKK......",
    "......KKHTGGGGWWWYYGGHHYMPWWWRRREMMYHHGGWWWYYGGGGTHKK......",
    "......KKKTGGGJWWWYYJHHYMRRWWRRRREEMMYHHJWWWYYJGGTTKKK......",
    ".......KKTGGGJWWWYYJGHHYMERRRRREEMMYHHGJWWWYYJGTTTKK.......",
    ".......KKHTGGJJYYYJJGGHHYMEERREEMMYHHGGJJYYYJJGTTHKK.......",
    ".......KKHTJJJJJJJJGGGGHHYMMEEEMMYHHGGGGJJJJJJJJTHKK.......",
    ".......KKHTTTTJJJJJGGGGGHHMMMEMMMYHGGGGGJJJJJTTTTHKK.......",
    ".......KKKHTTYYTTTTJJJTTTHYMMMMMYHHTTJJJTTTTTTTTHKKK.......",
    "........KKHTTTTYYYYTTTTTTHHYMMMYHHTTTTTTTTTTTTTTHKK........",
    "........KKHHHHTTTTTYYYYYYYHHYMYHHYYYYTTTTTTTTHHHHKK........",
    "........KKKKHHHHHHTTTTTTTTTHHYHHTTTTTTTTTHHHHHHKKKK........",
    ".........KKKKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKHKKKKKKKKKKKKKKKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "............................KKK............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
    const t = frame % 72;
    paint(gold);
    const points = [[2, 11], [11, 5], [25, 1], [39, 5], [48, 11], [38, 34], [25, 32]];
    points.forEach(([x, y], i) => {
      const k = t - i * 7;
      const r = Math.round((i === 6 ? 6 : 3) * pulse(k, 2, 6, 6, 11));
      if (r > 0) {
        shine(x, y, r, "F");
        if (r >= 2) disk(x, y, 1, "W");
        if (r > 3) disk(x, y, 2, "W");
      }
    });
    return canvas;
  };
})();
return crown_16bit;
},
function(){
const longbow_16bit = (() => {
  // 木の弓　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", A: "#abc2df", j: "#49212b",
    H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffc779", F: "#ffe6a9"
  };

  const limbs0 = { x: -1, y: -2, rows: [
    ".KKKKKKKKKKKK....................",
    "KKKKKKKKKKKKKKK..................",
    "KKHHHDDDDDHHKKKKKK...............",
    "KKKHDAAADHHHHHKKKKKK.............",
    ".KKDAAAADJJHHHHHHKKKK............",
    ".KKKKAADTTJJJJJJHHHKKKK..........",
    "..KKKKKKKTTTOOOOOJHHKKKK.........",
    "....KKKKKKKTTTTOOOOJHHKKK........",
    "........KKKKKTIITOOOJJHKKKK......",
    "..........KKKKKIIIOOOJJJKKKK.....",
    "............KKKKIIIIOOOJJHKKK....",
    "..............KKKKIIIOOOJJHKKK...",
    "...............KKKKIIIIOOJHHKK...",
    ".................KKKIIIIOJJHKKK..",
    "..................KKKOIITOJHHKK..",
    "...................KKKOITTOJHKKK.",
    "....................KKKTTTOJHHKK.",
    ".....................KKTTTOOJHKKK",
    ".....................KKKTTTOJHHKK",
    "......................KKTTTOJJHKK",
    "......................KKTTTOJJHKK",
    "......................KKTTTOJJHKK",
    "......................KKOTTOOJHKK",
    "......................KKKTOOOJHKK",
    ".......................KKTOOOJHKK",
    ".......................KKOOOOJHKK",
    ".......................KKOOOOJHKK",
    ".......................KKOOOOJHKK",
    ".......................KKOOOOJHKK",
    ".......................KKOOOOJHKK",
    ".......................KKTOOOJHKK",
    "......................KKKTOOOJHKK",
    "......................KKOTTOOJHKK",
    "......................KKTTTOJJHKK",
    "......................KKTTTOJJHKK",
    "......................KKTTTOJJHKK",
    ".....................KKKTTTOJHHKK",
    ".....................KKTTTOOJHKKK",
    "....................KKKTTTOJHHKK.",
    "...................KKKOITTOJHKKK.",
    "..................KKKOIITOJHHKK..",
    ".................KKKIIIIOJJHKKK..",
    "...............KKKKIIIIOOJHHKK...",
    "..............KKKKIIIOOOJJHKKK...",
    "............KKKKIIIIOOOJJHKKK....",
    "..........KKKKKIIIOOOJJJHKKK.....",
    "........KKKKKTIITOOOJJHKKKK......",
    ".....KKKKKKTTTTOOOOJHHKKKK.......",
    "..KKKKKKKTTTTOOOOJHHHKKK.........",
    ".KKKKKADTTJJJJJJHHHKKKK..........",
    ".KKDAAAADJJJHHHHHKKKKK...........",
    "KKKHDAAADHHHHHHKKKKK.............",
    "KKHHHDDDDDHHKKKKKK...............",
    "KKKKKKKKKKKKKKKK.................",
    ".KKKKKKKKKKKK...................."
  ] };

  const limbs1 = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKK.....................",
    "KKKKKKKKKKKKKKK...................",
    "KKHHHDDDDDHHKKKKKK................",
    "KKKHDAAADHHHHHKKKKKK..............",
    ".KKDAAAADJJHHHHHHKKKKK............",
    ".KKKKAADTTJJJJJJHHHKKKK...........",
    "..KKKKKKKTTTOOOOOJHHHKKKK.........",
    "....KKKKKKKTTTTOOOOJHHKKKK........",
    "........KKKKKTIITOOOJJHHKKKK......",
    "..........KKKKKIIITOOOJJHKKKK.....",
    "............KKKKKIIIOOOOJJHKKK....",
    "..............KKKKIIIIOOOJJHKKK...",
    "................KKKIIIIIOOJHHKK...",
    ".................KKKKIIIIOJJHKKK..",
    "..................KKKKIIITOJHHKK..",
    "....................KKKOITTOJHKKK.",
    ".....................KKKTTTOJHHKK.",
    "......................KKTTTOOJHKKK",
    "......................KKKTTTOJHHKK",
    ".......................KKTTTOJJHKK",
    ".......................KKTTTOJJHKK",
    ".......................KKTTTOJJHKK",
    ".......................KKOTTOOJHKK",
    ".......................KKKTOOOJHKK",
    "........................KKTOOOJHKK",
    "........................KKOOOOJHKK",
    "........................KKOOOOJHKK",
    "........................KKOOOOJHKK",
    "........................KKOOOOJHKK",
    "........................KKOOOOJHKK",
    "........................KKTOOOJHKK",
    ".......................KKKTOOOJHKK",
    ".......................KKOTTOOJHKK",
    ".......................KKTTTOJJHKK",
    ".......................KKTTTOJJHKK",
    ".......................KKTTTOJJHKK",
    "......................KKKTTTOJHHKK",
    "......................KKTTTOOJHKKK",
    ".....................KKKTTTOJHHKK.",
    "....................KKKOITTOJHKKK.",
    "...................KKKIIITOJHHKK..",
    ".................KKKKIIIIOJJHKKK..",
    "................KKKKIIIIOOJHHKK...",
    "..............KKKKIIIIOOOJJHKKK...",
    ".............KKKKIIIOOOOJJHKKK....",
    "...........KKKKIIITOOOJJJKKKK.....",
    "........KKKKKKIITOOOOJJHKKKK......",
    ".....KKKKKKKTTTOOOOJJHKKKK........",
    "..KKKKKKKHTTTOOOOJJHHKKKK.........",
    ".KKKKKADTTJJJJJJJHHKKKK...........",
    ".KKDAAAADJJJHHHHHKKKKK............",
    "KKKHDAAADHHHHHHKKKKK..............",
    "KKHHHDDDDDHHKKKKKK................",
    "KKKKKKKKKKKKKKKK..................",
    ".KKKKKKKKKKKK....................."
  ] };

  const limbs2 = { x: -3, y: -1, rows: [
    ".KKKKKKKKKKKK......................",
    "KKKKKKKKKKKKKKK....................",
    "KKHHHDDDDDHHKKKKKK.................",
    "KKKHDAAADHHHHHKKKKKK...............",
    ".KKDAAAADJJHHHHHHKKKKK.............",
    ".KKKKAADTTJJJJJJHHHKKKK............",
    "..KKKKKKKTTTTOOOOOHHHKKKK..........",
    "....KKKKKKKTTTTTOOOOHHKKKK.........",
    "........KKKKKTTIITOOOJHHKKKK.......",
    "..........KKKKKTIIITOOJJHKKKK......",
    "............KKKKKTIIITOOJJHKKK.....",
    "..............KKKKKTIITOOJJHKKK....",
    "................KKKKKIIITOJJHKK....",
    "..................KKKKOIITTJHKKK...",
    "....................KKKOOITTJHKKK..",
    ".....................KKKOTTTOJHKKK.",
    "......................KKKTTTOOJHKK.",
    ".......................KKKTTTOJHKKK",
    "........................KKTTTOJJHKK",
    "........................KKTTTOJJHKK",
    "........................KKTTTOJJHKK",
    "........................KKOTTOOJHKK",
    "........................KKKTOOOJHKK",
    ".........................KKTOOOJHKK",
    ".........................KKOOOOJHKK",
    ".........................KKOOOOJHKK",
    ".........................KKOOOOJHKK",
    ".........................KKOOOOJHKK",
    ".........................KKOOOOJHKK",
    ".........................KKTOOOJHKK",
    "........................KKKTOOOJHKK",
    "........................KKOTTOOJHKK",
    "........................KKTTTOJJHKK",
    "........................KKTTTOJJHKK",
    "........................KKTTTOJJHKK",
    ".......................KKKTTTOJHKKK",
    "......................KKKTTTOOJHKK.",
    ".....................KKKOTTTOJHKKK.",
    "....................KKKOOITTJHKKK..",
    "..................KKKKOIITTJHKKK...",
    ".................KKKKIIITOJJHKK....",
    "...............KKKKTIITOOJJHKKK....",
    ".............KKKKKIIITOOJJHKKK.....",
    "...........KKKKKIIITOOJJJKKKK......",
    ".........KKKKKTIITOOOJJHKKKK.......",
    ".....KKKKKKKTTTTOOOOJHKKKK.........",
    "..KKKKKKKKTTTOOOOOJHHKKKK..........",
    ".KKKKKADTTJJJJJJJHHKKKK............",
    ".KKDAAAADJJJHHHHHKKKKK.............",
    "KKKHDAAADHHHHHHKKKKK...............",
    "KKHHHDDDDDHHKKKKKK.................",
    "KKKKKKKKKKKKKKKK...................",
    ".KKKKKKKKKKKK......................"
  ] };

  const limbs3 = { x: -4, y: -1, rows: [
    ".KKKKKKKKKKKK.......................",
    "KKKKKKKKKKKKKKKK....................",
    "KKHHHDDDDDHHKKKKKKK.................",
    "KKKHDAAADDHHHHHKKKKKK...............",
    ".KKDAAAADJJJHHHHHHKKKKK.............",
    ".KKKKKAADTTJJJJJJHHHKKKK............",
    "..KKKKKKKHTTTOOOOOJHHHKKKK..........",
    ".....KKKKKKKTTTTOOOOJHHKKKK.........",
    "........KKKKKKTIITOOOJJHHKKKK.......",
    "...........KKKKKIIITOOOJJHKKKK......",
    ".............KKKKKIIIOOOOJJHKKK.....",
    "...............KKKKIIIIOOOJJHKKK....",
    ".................KKKIIIIIOOJJHKK....",
    "..................KKKKIIIIOOJHKKK...",
    "...................KKKKIIITOOJHKKK..",
    ".....................KKKKITTOJJHKKK.",
    "......................KKKTTTOOJJHKK.",
    ".......................KKKTTTOOJHKKK",
    "........................KKTTTOOJJHKK",
    "........................KKKTTTOJJHKK",
    ".........................KKTTTOJJHKK",
    ".........................KKTTTOJJHKK",
    ".........................KKKTOOOJHKK",
    "..........................KKTOOOJHKK",
    "..........................KKOOOOJHKK",
    "..........................KKOOOOJHKK",
    "..........................KKOOOOJHKK",
    "..........................KKOOOOJHKK",
    "..........................KKOOOOJHKK",
    "..........................KKTOOOJHKK",
    ".........................KKKTOOOJHKK",
    ".........................KKTTTOJJHKK",
    ".........................KKTTTOJJHKK",
    "........................KKKTTTOJJHKK",
    "........................KKTTTOOJJHKK",
    ".......................KKKTTTOOJHKKK",
    "......................KKKTTTOOJJHKK.",
    ".....................KKKKITTOJJHKKK.",
    "....................KKKIIITOOJHKKK..",
    "..................KKKKIIIIOOJHKKK...",
    ".................KKKKIIIIOOJJHKK....",
    "...............KKKKIIIIOOOJJHKKK....",
    "..............KKKKIIIOOOOJJHKKK.....",
    "............KKKKIIITOOOJJJKKKK......",
    ".........KKKKKKIITOOOOJJHKKKK.......",
    ".....KKKKKKKKTTTOOOOJJHKKKK.........",
    "..KKKKKKKKHTTTOOOOJJHHKKKK..........",
    ".KKKKKAADTTJJJJJJJHHKKKK............",
    ".KKDAAAADJJJHHHHHHKKKKK.............",
    "KKKHDAAADDHHHHHKKKKKK...............",
    "KKHHHDDDDDHHKKKKKKK.................",
    "KKKKKKKKKKKKKKKK....................",
    ".KKKKKKKKKKKK......................."
  ] };

  const limbs4 = { x: -5, y: 0, rows: [
    ".KKKKKKKKKKKK........................",
    "KKKKKKKKKKKKKKKK.....................",
    "KKHHHDDDDDHHKKKKKKK..................",
    "KKKHHAAADDHHHHHKKKKKK................",
    ".KKKDAAADJJJHHHHHHKKKKK..............",
    "..KKKKAADTTTJJJJJJHHKKKKK............",
    "...KKKKKKKKTTTTTOOJJHHKKKKK..........",
    ".....KKKKKKKKTTTIITOJJJHKKKKK........",
    "..........KKKKKKTIIITOJJJHKKKK.......",
    "............KKKKKKTIIIOOJJJHKKK......",
    "...............KKKKKIIIIOOJJHKKK.....",
    ".................KKKKIIIIIOJJHKKK....",
    "...................KKKKIIIIOJHHKK....",
    "....................KKKKIIITOJHKKK...",
    "......................KKHOITTJJHKKK..",
    "......................KKKHTTTOJJHKKK.",
    ".......................KKKOTTTOJHHKK.",
    "........................KKKTTTOJJHKKK",
    ".........................KKOTTTJJJHKK",
    ".........................KKKTTTOJJHKK",
    "..........................KKTTTOJJHKK",
    "..........................KKOTOOJJHKK",
    "..........................KKOTOOJJHKK",
    "..........................KKKOOOOJHKK",
    "...........................KKOOOOJHKK",
    "...........................KKOOOOJHKK",
    "...........................KKOOOOJHKK",
    "..........................KKKOOOOJHKK",
    "..........................KKOTOOJJHKK",
    "..........................KKOTOOJJHKK",
    "..........................KKTTTOJJHKK",
    ".........................KKKTTTOJJHKK",
    ".........................KKOTTTJJJHKK",
    "........................KKKTTTOJJHKKK",
    ".......................KKKOTTTOJHHKK.",
    "......................KKKHTTTOJJHKKK.",
    "......................KKHOITTJJHKKK..",
    ".....................KKKIIITOJHKKK...",
    "...................KKKKIIIIOJHHKK....",
    ".................KKKKKIIIIOJJHKKK....",
    "...............KKKKKIIIIOOJJHKKK.....",
    "............KKKKKKTIIIOOOJJHKKK......",
    "..........KKKKKKTIIITOOJJHKKKK.......",
    "......KKKKKKKTTTIITOOJJHKKKKK........",
    "...KKKKKKKKTTTTTOOOJHHKKKKK..........",
    "..KKKKKADTTTJJJJJJHHKKKKK............",
    ".KKKDAAADJJJJHHHHHKKKKK..............",
    "KKKHHAAADDHHHHHKKKKKK................",
    "KKHHHDDDDDHHKKKKKKK..................",
    "KKKKKKKKKKKKKKKK.....................",
    ".KKKKKKKKKKKK........................"
  ] };

  const limbs5 = { x: -6, y: 0, rows: [
    ".KKKKKKKKKKKK.........................",
    "KKKKKKKKKKKKKKKK......................",
    "KKHHHDDDDDHHKKKKKKK...................",
    "KKKHHAAADDHHHHHKKKKKK.................",
    ".KKKDAAADJJJHHHHHHKKKKK...............",
    "..KKKKAADTTJJJJJJJHHKKKKK.............",
    "...KKKKKKKHTTTOOOOOJHHKKKKK...........",
    ".....KKKKKKKKTTTTOOOOJHHKKKKK.........",
    ".........KKKKKKTIITOOOOJHHKKKKK.......",
    "............KKKKKIIIIOOOOJHHKKKK......",
    "..............KKKKKIIIIOOOOJHHKKK.....",
    "................KKKKKIIIIOOOJHHKK.....",
    "..................KKKKKIIIIOOJHKKK....",
    "....................KKKKJIIITOHHKKK...",
    "......................KKKHOITTJHHKK...",
    ".......................KKKOTTTOJHKKK..",
    "........................KKKOTTTOJHKK..",
    ".........................KKKTTTOJHKKK.",
    "..........................KKOTTOJJHKK.",
    "..........................KKKTTTOJHKK.",
    "...........................KKTTTOJHKK.",
    "...........................KKOTTOJHKKK",
    "...........................KKOTOOJJHKK",
    "...........................KKKOOOOJHKK",
    "............................KKOOOOJHKK",
    "............................KKOOOOJHKK",
    "............................KKOOOOJHKK",
    "...........................KKKOOOOJHKK",
    "...........................KKOTOOJJHKK",
    "...........................KKOTTOJHKKK",
    "...........................KKTTTOJHKK.",
    "..........................KKKTTTOJHKK.",
    "..........................KKOTTOJJHKK.",
    ".........................KKKTTTOJHKKK.",
    "........................KKKOTTTOJHKK..",
    ".......................KKKOTTTOJHKKK..",
    "......................KKKHOITTJHHKK...",
    "....................KKKKJIIITOHHKKK...",
    "..................KKKKKIIIIOOJHKKK....",
    "................KKKKKIIIIOOOJHHKK.....",
    "..............KKKKKIIIIOOOOJHHKKK.....",
    "............KKKKKIIIIOOOOJHHHKKK......",
    "..........KKKKKTIITOOOOJHHHKKKK.......",
    "......KKKKKKKTTTTOOOOJHHHKKKKK........",
    "...KKKKKKKKTTTOOOOOJHHHKKKKK..........",
    "..KKKKKADTTJJJJJJJHHHKKKKK............",
    ".KKKDAAADJJJJHHHHHKKKKKK..............",
    "KKKHHAAADDHHHHHKKKKKKK................",
    "KKHHHDDDDDHHKKKKKKK...................",
    "KKKKKKKKKKKKKKKK......................",
    ".KKKKKKKKKKKK........................."
  ] };

  const grip = { x: 20, y: 16, rows: [
    "..KKKKKKKKK..",
    ".KGYYYGGGGGK.",
    ".KGYYYGGGGGK.",
    "KKHHHHHHOOOKK",
    "KKHHHOOOOOOKK",
    "KKHOOOOOOHjKK",
    "KKHOOOHHHHjKK",
    "KKHHHHHHOOOKK",
    "KKHHHOOOOOOKK",
    "KKHOOOOOOHjKK",
    "KKHOOOHHHHjKK",
    "KKHHHHHHOOOKK",
    "KKHHHOOOOOOKK",
    "KKHOOOOOOHjKK",
    "KKHOOOHHJJJKK",
    "KKjHHJJJJJJKK",
    ".KGYYYGGGGGK.",
    ".KGYYYGGGGGK.",
    "..KKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 9, 1, 1);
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
    const t = frame % 54;
    const pull = pulse(t, 4, 19, 24, 27);
    const step = Math.round(5 * pull);
    const recoil = t < 26 ? 0 : Math.round(4 * Math.cos((t - 27) * 1.7) * Math.max(0, (40 - t) / 13));
    const x = 4 - Math.round(16 * pull) + recoil;
    const tip = 4 - step;
    const half = Math.round(24 * (1 - step / 54));
    for (const [w, c] of [[3, "K"], [1, "F"]]) {
      stroke(tip, 25 - half, x, 25, w, c);
      stroke(x, 25, tip, 25 + half, w, c);
    }
    paint([limbs0, limbs1, limbs2, limbs3, limbs4, limbs5][step]);
    paint(grip);
    return canvas;
  };
})();
return longbow_16bit;
},
function(){
const katana_16bit = (() => {
  // 日本刀　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#6d91bb",
    A: "#90b9df", C: "#daefff", W: "#fffef9", H: "#78311a",
    O: "#db7510", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1"
  };

  const steel = { x: 11, y: -2, rows: [
    ".......................................KKKK.",
    ".....................................KKKKKKK",
    "...................................KKKKKCCKK",
    "..................................KKKKSSCCKK",
    "..................................KKSSSSCAKK",
    ".................................KKKSSCCAAKK",
    "................................KKKSSSCAAKKK",
    "...............................KKKSSSSCAAKK.",
    "...............................KKSSSSCAAWKK.",
    "..............................KKKSSSCAAAWKK.",
    ".............................KKKSSSCCAWWKKK.",
    "............................KKKSSSSCAWWKKK..",
    "...........................KKKSSSSCAWWWKK...",
    "..........................KKKSSSSCAWWWKKK...",
    "..........................KKSSSSCCAWWKKK....",
    ".........................KKKSSSCCAAWKKK.....",
    "........................KKKSSSCCAAWWKK......",
    ".......................KKKSSSSCAAWWKKK......",
    "......................KKKSSSSCAAWWKKK.......",
    ".....................KKKSSSSCAAAWKKK........",
    "....................KKKSSSSCAAWWKKK.........",
    "..................KKKKSSSSCAWWWWKK..........",
    ".................KKKKSSSSCAAWWKKKK..........",
    "................KKKSSSSSCAAWWKKKK...........",
    "...............KKKSSSSSCCAAWWKK.............",
    "..............KKKSSSSSCCAAWKKKK.............",
    "............KKKKSSSSCCCAAWKKKK..............",
    "...........KKKKSSSSCCAAAWWKK................",
    ".........KKKKSSSSSCCAWWWWKKK................",
    "........KKKKSSSSSCCAWWWWKKK.................",
    "......KKKKSSSSSSCCAWWWKKKK..................",
    ".....KKKKSSSSSCCAAAWWKKKK...................",
    "...KKKKSSSSSSCCAAAWWKKK.....................",
    ".KKKKKSSSSSSCAAAWWWKKK......................",
    "KKKKSSSSSSCCAAWWWKKKK.......................",
    "KKSSSSSSSCAAWWWWKKKK........................",
    "KKSSSSSCCAAWWWKKKK..........................",
    "KKKSSCCAAAWWWKKKK...........................",
    ".KKKCCAAAWWWKKK.............................",
    "..KKKAAWWWKKKK..............................",
    "...KKKWWKKKKK...............................",
    "....KKKKKKK.................................",
    ".....KKKK..................................."
  ] };

  const grip = { x: -2, y: 30, rows: [
    "................KKKKKKK..",
    "...............KKKKKKKKK.",
    "..............KKKBDDDDKK.",
    ".............KKKYYHDDDKK.",
    "............KKKBYYYHDDKK.",
    "...........KKKBDHYYYHDKK.",
    "..........KKKBDDDHYYYHKKK",
    ".........KKKBIIIDDHYYHHKK",
    "........KKKBDDIIDDDHHHHKK",
    ".......KKKBDDDIIIDDKHHHKK",
    "......KKKBDDDDDIIDKKKKKKK",
    ".....KKKBIIIDDDDDKKKKKKK.",
    "....KKKBDDIIDDDDKKK......",
    "...KKKBDDDIIIDDKKK.......",
    ".KKKKBDDDDDIIDKKK........",
    "KKKKBIIIDDDDDKKK.........",
    "KKYYGDIIDDDDKKK..........",
    "KKYYYGIIIDDKKK...........",
    "KKGYYYGIIDKKK............",
    "KKKGYYGGDKKK.............",
    ".KKDGGGGGKK..............",
    ".KKKKGGGGKK..............",
    "..KKKKGGGKK..............",
    "....KKKKKKK..............",
    ".....KKKKK..............."
  ] };

  const guard = { x: 7, y: 27, rows: [
    "...KK......K.......",
    ".KKKKKK...KKK......",
    "KKKGWYKK.KKKKK.....",
    "KKHHYWWGKKKKKKK....",
    ".KHHGYYYKKYYKKKK...",
    ".KKHHGYKKOYYYKKKK..",
    "..KHHHGGKOOYYYKKKK.",
    "..KKHHGGGKOOYYYKKKK",
    "...KKHHGGGKOOYYYKK.",
    "....KKHHGGGKOOYYK..",
    ".....KKHHHGGKOOK...",
    "......KKHHHGGKGKK..",
    ".......KKHHHGGGGKK.",
    "........KKHHHHGHKK.",
    ".........KKKHHHKKK.",
    "..........KKKKHKK..",
    "...........KKKKKK..",
    ".............KKK..."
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
    const t = frame % 60;
    paint(steel);
    if (t > 4 && t < 38) reflect(steel, 30 + Math.round((t - 5) * .75));
    paint(grip);
    paint(guard);
    const flare = Math.round(3 * pulse(t, 30, 34, 35, 41));
    if (flare) shine(50, 2, flare);
    return canvas;
  };
})();
return katana_16bit;
},
function(){
const slingshot_16bit = (() => {
  // パチンコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", G: "#ffbc21", Y: "#fff088",
    I: "#ffc779"
  };

  const fork = { x: -2, y: -2, rows: [
    ".....KKKKK........................KKKKK.....",
    ".KKKKKKKKKKK....................KKKKKKKKKKK.",
    "KKKKKKHJJKKKK..................KKKKHHHKKKKKK",
    "KKHHJOOJJJHKKK................KKKHHTTTTHHHKK",
    "KKOOOTTOOJJHKK................KKHJOTTTTJJHKK",
    "KKOTTTTOOJJHKK................KKHJTTTTOJJHKK",
    "KKOTTTTOOJJHKKK..............KKKHJTTTTOJJHKK",
    "KKJTTTTOOOJHHKK..............KKHJJTTTTOJHHKK",
    "KKJTTTTOOOJHHKK..............KKHJTTTTOJJHHKK",
    "KKHTTTTTOOJJHKK..............KKHJTTTTOJJHHKK",
    "KKHOTTTTOOJJHKK..............KKHJTTTTOJJHHKK",
    "KKHJTTTTOOJJHKKK............KKKHJTTTTOJJHHKK",
    "KKHJTTTTOOJJHHKK............KKHHTTTIIOJJHHKK",
    "KKHJTIITOOOJHHKK............KKHJTTTIIOJHHKKK",
    "KKKJTIIIOOOJHHKKK..........KKKHJTTIIIJJHHKK.",
    ".KKHJTIITOOJJHHKKK........KKKHHTTTIIOJJHHKK.",
    ".KKKJTIIIOOOJJHHKKK......KKKHHJTTIIIJJHHKKK.",
    "..KKHJTIITOOOJJHHKKK.....KKHHJTTTIIOJJHHKK..",
    "..KKHJTIITTOOOJJHHKK....KKKHJJTTTIIJJHHKKK..",
    "..KKKJJTTTTTOOJJJHKKK..KKKHHJTTTOOOJJHHKK...",
    "...KKHJTTTTTOOOJJJHKKKKKKHHJTTTOOOJJHHHKK...",
    "...KKKJJTTTTTOOOJJJHKKKKHHJTTOOOOJJHHHKKK...",
    "....KKHJJOTTTTTOOJJJJJHHHJJTOOOOJJJHHHKK....",
    "....KKKHJJOTTTTTOOOJJJJJJJTOOOOJJJHHHKKK....",
    ".....KKKHJJOTTTTTTOOOJJJOOOOOOJJJHHHKKK.....",
    "......KKKHJJOOTTTTTOOOOOOOOOJJJJHHHKKK......",
    ".......KKKHJJOOTTTTOOOOOOOOJJJJHHHKKK.......",
    "........KKKHHJOOTTTOOOOOOOJJJJHHHKKK........",
    ".........KKKHHJOOOTOOOOOOOJJJHHHKKK.........",
    "..........KKKHHJOOOOOOOOOJJJHHHKKK..........",
    "...........KKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKKKKKKKKKKKKK............",
    "............KKKKHJJJJJJJHHHKKKKK............",
    "............KKKKHJJJJOOJHjjjKKKK............",
    "............KKKKHJJOOJjjjjjjKKKK............",
    "............KKKKHOOjjjjjjjHKKKKK............",
    "............KKKKjjjjjjjJHHHKKKKK............",
    "............KKKKjjjJJJJJHHHKKKKK............",
    "............KKKKHJJJJOOJHjjjKKKK............",
    "............KKKKHJJOOJjjjjjjKKKK............",
    ".............KKKHOOjjjjjjjHKKKKK............",
    ".............KKKjjjjjjjJHHHKKKK.............",
    ".............KKKjjjJJJJJHHHKKKK.............",
    ".............KKKHJJJJOOJHjjjKKK.............",
    ".............KKKHJJOOJjjjjjjKKK.............",
    ".............KKKHOOjjjjjjjHKKKK.............",
    ".............KKKjjjjjjjJHHHKKKK.............",
    ".............KKKjjjKKKKKKKKKKKK.............",
    ".............KKKKKKKKKKKKKKKKKK.............",
    ".............KKHHJJJJJJJJJHHKKK.............",
    ".............KKKHJJJJJJJJHHKKK..............",
    "..............KKKHJJJJJJHHHKK...............",
    "...............KKKHHHHHHHHKKK...............",
    "................KKKKKKKKKKKK................",
    ".................KKKKKKKKKK................."
  ] };

  const wrap = { x: -2, y: 2, rows: [
    "..KKKKKKKKKK....................KKKKKKKKKK..",
    ".KHJJJJJJJJHK..................KHJJJJJJJJHK.",
    "KHYYYYGGGGGGHK................KHYYYYGGGGGGHK",
    "KHOYYYYYOOOJHK................KHOYYYYYOOOJHK",
    "KHOYYYYYOOOJHK................KHOYYYYYOOOJHK",
    "KHHHHHHHHHHHHK................KHHHHHHHHHHHHK",
    "KHJOOOOOOOJJHK................KHJOOOOOOOJJHK",
    "KHHJJJJJJJJHHK................KHHJJJJJJJJHHK",
    ".KHHHHHHHHHHK..................KHHHHHHHHHHK.",
    "..KKKKKKKKKK....................KKKKKKKKKK.."
  ] };

  const pouch = { x: 14, y: 4, rows: [
    "...KKKKKK...",
    "..KHHHHHHK..",
    ".KHIIIIOOHK.",
    "KjJJJJJJJHjK",
    "KjHHJJJJHHjK",
    "KjHHJJJJHHjK",
    ".KHHHHHHHHK.",
    "..KjjjjjjK..",
    "...KKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const pull = pulse(t, 3, 17, 21, 24);
    const rebound = t < 23 ? 0 : -4 * Math.cos((t - 24) * 1.22) * Math.max(0, (35 - t) / 11);
    const dy = Math.round(11 * pull + rebound);
    paint(fork);
    for (const [w, c] of [[6, "K"], [4, "O"], [2, "Y"]]) {
      stroke(7, 6, 16, 8 + dy, w, c);
      stroke(32, 6, 23, 8 + dy, w, c);
    }
    paint(wrap);
    paint(pouch, 0, dy);
    return canvas;
  };
})();
return slingshot_16bit;
},
function(){
const anvil_16bit = (() => {
  // 金床　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#302939", B: "#474563", S: "#666c8e",
    A: "#979fcb", C: "#c3daef", W: "#fffef9"
  };

  const foot = { x: -1, y: 6, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "..KKDDBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDKK..",
    "..KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK..",
    "..KKDDDDBBKKKKKKKKKKKKKKKKKKKKKKKKBDDDKK..",
    "..KKDDDDDDBKKKKKKKKKKKKKKKKKKKKKBDDDDDKK..",
    "..KKKKDDDDDBBKKKKKKKKKKKKKKKKKBDDDDDKKKK..",
    "...KKKKKKKDDBBBKKKKKKKKKKKKBBDDDDDKKKKK...",
    ".....KKKKKKKDBBBBKKKKKKKKSSDDDDKKKKKK.....",
    ".........KKKDDBBBBBKKKASSSBDDKKKKKK.......",
    "..........KKKDDDBBBSAAASSSDDDKKK..........",
    "...........KKDDDDBSSAAASSBDDKKK...........",
    "...........KKKDDDBSAAAASBDDKKK............",
    "...........KKKDDBBSAAASSBDDKKK............",
    "...........KKDDDBBSAAASBBBDDKK............",
    "..........KKKDDBBSAAAASBBBDDKKK...........",
    ".........KKKDDDBSSAAAASSBBBDDKKK..........",
    ".......KKKKKDDBBAAAASSSSBBBBDKKKKK........",
    ".....KKKKKDDBBBAASSSSSBBBBBBBBDKKKKK......",
    "...KKKKKDDBBBBSSSSSBBBBBBBBBBBBBDKKKKK....",
    ".KKKKKDDBBBBBSSBBBBBBBBBBBBBBBBBBBDKKKKK..",
    "KKKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKK.",
    "KKDAAAAAAAAAABBBBBBBBBBBDDSSSSSSSSSSSSSKK.",
    "KKDAAAAAAAAAADDDDDDDDDDDDDSSSSSSSSSSSSSKK.",
    "KKDBSSSSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDBSSSSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    "KKDBSSSSSSBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDKKKKKKKKKKKKDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDKKKKKKKKKKKKKKKKDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKK..........KKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKK..............KKKKKKKKKKKKK."
  ] };

  const face = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "...KKKKAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSDKK..............",
    "..KKKKACCCCCCCCCCCCCCCCAAAAAAAAAASSSSSBDKKKKKKKKKKK.....",
    ".KKKAACCCCDDDDCCCCCCCCAAAAAAAAAAASSSSSBDKKKKKKKKKKKKK...",
    "KKKACCCCCDDDDCCCCCCCAAAAAAAAAAAASSSSSBBDDDDDDDDDDDKKKKK.",
    "KKACCCCCCCCCCCCCCCAAAAAAAAAAAAASSSSSBBAWWWWWWADDDDDDKKKK",
    "KKSAWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAABBAAAAAAAWWWWWWAAAKK",
    "KKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKBAAAAAAAAAAAAADKKK",
    "KKDSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBAAAAAAAAAAADDKKK.",
    "KKDSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBAAAAAAAAABDDKKK..",
    "KKDSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBBBBBBBBBDDKKK...",
    "KKDSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBBBBBBBDDDKKK....",
    "KKDSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBBBBBDDDKKKK.....",
    "KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBDDDDDKKKKK......",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK........",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK..........",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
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
    const t = frame % 50;
    const bounce = pulse(t, 5, 7, 7, 10) + pulse(t, 12, 14, 14, 17);
    const dy = Math.round(2 * bounce);
    paint(foot);
    paint(face, 0, dy);
    if (t >= 9 && t < 39) reflect(face, 2 * (t - 9), dy);
    return canvas;
  };
})();
return anvil_16bit;
},
function(){
const horseshoe_16bit = (() => {
  // 蹄鉄　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };

  const shoe0 = { x: -2, y: -4, rows: [
    "...................................KKKKK............",
    "...............................KKKKKKKKKK...........",
    "............................KKKKKKKKCCCKKK..........",
    "...........................KKKKKCCCCCCCCKKK.........",
    ".....KKKKKKKKKKKKKK........KKCCCCCCCCCCCCKK.........",
    "....KKKKKKKKKKKKKKKK.......KKCCCCCCCCCCCCKKK........",
    "....KKCCCCCCCCCCCCKK.......KKBCCCCCCCCCCCCKKK.......",
    "...KKKCCCCCCCCCCCCKK.......KKBCCCCCCBBBAAAAKKK......",
    "...KKBCCCCCCCCCCCBKK.......KKBBBBBBBBBBAAAAAKK......",
    "...KKCCCCCCCCCCCCBKK.......KKBBBBBBBBBBACAAAKKK.....",
    "...KKCCCCCCBBBBBBBKK.......KKBBBBBBBSSSAACAAAKK.....",
    "..KKKBBAAAABBBBBBBKK.......KKKKKSSSSSSSDACAAAKKK....",
    "..KKBBBAAAABBBBBBBKK........KKKKSSSSSSKKKACAAAKK....",
    "..KKBBCAAAASSSSBKKKK..........KKKSSSSDKKKDCAAAKKK...",
    "..KKKSCAAAASSSSBKKK............KKSSSSCDDDCACAAAKK...",
    "..KKSCAAADASSSSBKK.............KKKSSSSCDCSACAAAKKK..",
    "..KKSCAAKKKSSSBBKK..............KKBSSSSCSSAAAAAAKK..",
    ".KKKSCADKKKDSSBBKK..............KKKSSSSSSSSAAAAAKK..",
    ".KKSCAACDDDCSSBKKK...............KKBSSSSSSSAACAAKKK.",
    "KKKSCAAACDCSSBBKK................KKKSSSSSSSSACAAAKK.",
    "KKSSAAAAACSSSBKKK.................KKBSSSSSSDACAAAKK.",
    "KKSCAAAAASSSBBKK..................KKKSSSSSKKKACAAKK.",
    "KKSCAAAASSSSBKKK...................KKSSSSDKKKDCAAKK.",
    "KKSCAAAASSSSBKK....................KKSSSSCDDDCCAAKKK",
    "KKSCAAADSSSSKKK....................KKSSSSSCDCACAAAKK",
    "KKSCAAKKKSSSKK.....................KKBSSSSSCSACAAAKK",
    "KKSCADKKKDSSKKK....................KKBSSSSSSSAAAAAKK",
    "KKSCACDDDCSSSKK....................KKKSSSSSSSSAAAAKK",
    "KKSCAACDCSSSSKK.....................KKSSSSSSSSACAAKK",
    "KKSCAAACSSSSSKK.....................KKSSSSSDSAACAAKK",
    "KKSCAAAASSSSSKK....................KKKSSSSKKKAACAAKK",
    "KKSCAAAASSSSSKKK...................KKSSSSDKKKDCAAAKK",
    "KKSCAAAAASSSSSKK...................KKSSSSCDDDCCAAKKK",
    "KKSCAAAAADSSSSKKK..................KKSSSSSCDCACAAKK.",
    "KKBSCAAAKKKSSSSKK.................KKKSSSSSSCAACAAKK.",
    "KKBSCAADKKKDSSSKKK................KKSSSSSSSSAAAAAKK.",
    "KKKSSCACDDDCSSSSKK...............KKKSSSSSSSAAAAAKKK.",
    ".KKBSCAACDCSSSSSKKKK...........KKKKSSSSSSSSAACAAKK..",
    ".KKKSSCAACAASSSSSKKKKK........KKKKSSSSSSSSAACAAAKK..",
    "..KKBSCAAAAASSSSSSSKKKKKKKKKKKKKSSSSSSDSSSAACAABKK..",
    "..KKKSSCAAAAASSSSSSSSKKKKKKKKKKSSSSSSKKKSAACAAABKK..",
    "...KKSSCAAAAAADSSSSSSSSSSSSSSSSSSSSSDKKKDAACAABBKK..",
    "...KKKSSCAAAAKKKSSSSSSSSSSSSSSSSSSSSCDDDCAAAAABKKK..",
    "....KKSSSCAADKKKDSSSSSSSSSSSSSSSSSSSSCDCAAAAABKKK...",
    "....KKKSSSCCCDDDCASSSSSSSSSSSSSSSSSSAACAACAAABKK....",
    ".....KKBSSSACCDCAAAASSSDSSSSSSSDAAAAAAACCAAABKKK....",
    ".....KKKBSSSSCCAAAAAAAKKKAAAAAKKKAAAAACAAAABKKK.....",
    "......KKKBSSSSCCAAAAADKKKDAAADKKKDCCAAAAASBKKK......",
    ".......KKKBBSSSACCAAACDDDCAAACDDDCAAAAASSBBKK.......",
    "........KKKBBSSSSACCCCCDCAAAAACDCAASSSSSBBKKK.......",
    ".........KKKBBSSSSSAAAACAASSSSSCSSSSSSBBBKKK........",
    "..........KKKBBBSSSSSSSSSSSSSSSSSSSSBBBBKKK.........",
    "...........KKKBBBBSSSSSSSSSSSSSSBBBBBBKKKK..........",
    "............KKKKBBBBBSSSSSBBBBBBBBBBKKKKK...........",
    ".............KKKKKBBBBBBBBBBBBBBKKKKKKK.............",
    "...............KKKKKKBBBBBKKKKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKK...................",
    "....................KKKKKKK........................."
  ] };

  const shoe1 = { x: -2, y: -3, rows: [
    "....................................KKKKK...........",
    "...............................KKKKKKKKKKK..........",
    "......KKKKKKKKKKKKK.........KKKKKKKKKCCCKKK.........",
    ".....KKKKKKKKKKKKKKK.......KKKKKCCCCCCCCCKKK........",
    ".....KKCCCCCCCCCCCKK.......KKCCCCCCCCCCCCCKK........",
    "....KKKCCCCCCCCCCCKK.......KKBCCCCCCCCCCCCKKK.......",
    "....KKBCCCCCCCCCCCKKK......KKBCCCCCCCCCCCCCKKK......",
    "....KKCCCCCCCCCCCCBKK......KKKBCCCCCCBBBAAAAKK......",
    "....KKCCCCCCBBBBBBBKK.......KKBBBBBBBBBBAAAAKKK.....",
    "...KKKBBAAAABBBBBBBKK.......KKBBBBBBBBBBACAAAKK.....",
    "...KKBBBAAAABBBBBBBKK.......KKBBBBBBBSSSACAAAKKK....",
    "...KKBBCAAAASSSSBKKKK.......KKKKKSSSSSSDAACAAAKK....",
    "...KKSSCAAAASSSSBKKK.........KKKKBSSSSKKKACAAAKKK...",
    "..KKKSCAADAASSSSKKK............KKBSSSDKKKDACAAAKK...",
    "..KKSSCAKKKSSSSSKK.............KKKBSSCDDDCACAAAKKK..",
    ".KKKSCADKKKDSSSBKK..............KKBBSSCDCSAACAAAKK..",
    ".KKSSCACDDDCSSSBKK..............KKKBSSSCSSSAAAAAKK..",
    ".KKSCAAACDCSSSSKKK...............KKKBSSSSSSAAAAAKK..",
    "KKKSAAAAACSSSSBKK.................KKBSSSSSSSACAAKKK.",
    "KKSCAAAAASSSSSBKK.................KKKBSSSSSSACAAAKK.",
    "KKSCAAAASSSSSBKKK..................KKBSSSSSDACAAAKK.",
    "KKSCAAAASSSSSBKK...................KKKSSSSKKKACAAKK.",
    "KKSCAAADSSSSSKKK....................KKSSSDKKKDCAAKK.",
    "KKSCAAKKKSSSSKK.....................KKSSSCDDDCCAAKKK",
    "KKSCADKKKDSSSKK.....................KKSSSSCDCACAAAKK",
    "KKSCACDDDCSSSKK.....................KKSSSSSCSAACAAKK",
    "KKSCAACDCSSSSKK.....................KKSSSSSSSAAAAAKK",
    "KKSCAAACSSSSSKK.....................KKSSSSSSSSACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSSSSACAAKK",
    "KKSCAAAASSSSSKK....................KKKSSSSDSSAACAAKK",
    "KKSCAAAAASSSSKKK...................KKSSSSKKKSACAAAKK",
    "KKSCAAAADSSSSSKK...................KKSSSDKKKDACAAAKK",
    "KKSSCAAKKKSSSSKKK..................KKSSSCDDDCACAAKKK",
    "KKBSCADKKKDSSSSKK.................KKKSSSSCDCAACAAKK.",
    "KKBSSCCDDDCSSSSKKK................KKSSSSSSCSAACAAKK.",
    "KKKBSCACDCASSSSSKK...............KKKSSSSSSSSAAAAAKK.",
    ".KKBSSCACAAASSSSKKKK...........KKKKSSSSSSSSAAAAAKKK.",
    ".KKKSSCAAAAASSSSSKKKKK........KKKKSSSSSSSSAAACAAKK..",
    "..KKBSSCAAAAASSSSSSKKKKKKKKKKKKKSSSSSSDSSSAACAAAKK..",
    "..KKBSSCAAAAAASSSSSSSKKKKKKKKKKSSSSSSKKKSAACAAAKKK..",
    "..KKKBSSCAAAAADSSSSSSSSSSSSSSSSSSSSSDKKKDAACAABKK...",
    "...KKBSSSCAAAKKKSSSSSSSSSSSSSSSSSSSSCDDDCAAAAABKK...",
    "...KKKBSSSCADKKKDSSSSSSSSSSSSSSSSSSSSCDCAAAAABKKK...",
    "....KKBBSSCACDDDCASSSSSSSSSSSSSSSSSSAACACAAABBKK....",
    "....KKKBBSSCACDCAAAAASDSSSSSSSDSSSAAAACCAAABBKKK....",
    ".....KKKBBSSCACAAAAAAKKKAAAAAKKKAAAAACAAAABBKKK.....",
    "......KKKBSSSCCAAAAADKKKDAAADKKKDCCAAAAASBBKKK......",
    ".......KKKBSSSSCCAAACDDDCAAACDDDCAAAAAASBBBKK.......",
    "........KKKBSSSSSCCCCCDCAAAAACDCAAAAASSBBBKKK.......",
    ".........KKKBSSSSSSSSSCSSSSSSSCSSSSSSBBBBKKK........",
    "..........KKKBBSSSSSSSSSSSSSSSSSSSSSBBBBKKK.........",
    "...........KKKBBBBBSSSSSSSSSSSSSSSBBBBKKKK..........",
    "............KKKKBBBBBBBBBBBBBBBBBBBBKKKKK...........",
    ".............KKKKKKKBBBBBBBBBBBBBBKKKKK.............",
    "...............KKKKKKKKKKKKKKKKKKKKKK...............",
    "...................KKKKKKKKKKKKKKKK................."
  ] };

  const shoe2 = { x: -2, y: -3, rows: [
    ".....................................KKKKK..........",
    "................................KKKKKKKKKKK.........",
    ".......KKKKKKKKKKKKK.........KKKKKKKKKCCCKKK........",
    "......KKKKKKKKKKKKKKK.......KKKKKCCCCCCCCCKK........",
    "......KKCCCCCCCCCCCKK.......KKCCCCCCCCCCCCKKK.......",
    ".....KKKCCCCCCCCCCCKK.......KKCCCCCCCCCCCCCKK.......",
    ".....KKCCCCCCCCCCCBKK.......KKBCCCCCCCCCCCCKKK......",
    "....KKKCCCCCCCCCCCBKK.......KKBCCCCCCBBBAAAAKKK.....",
    "....KKCCCCCCBBBBBBBKK.......KKBBBBBBBBBBAAAAAKK.....",
    "...KKKBBAAAABBBBBBBKK.......KKBBBBBBBBBBACAAAKKK....",
    "...KKBBBAAAABBBBBBBKK.......KKBBBBBBBSSSAACAAAKK....",
    "...KKBBCAAAASSSSBKKKK.......KKKKKSSSSSSSDACAAAKKK...",
    "...KKKSCAAAASSSSBKKK.........KKKKSSSSSSKKKACAAAKK...",
    "...KKSCAAADASSSSBKK............KKKSSSSDKKKDCAAAKKK..",
    "...KKSCAAKKKSSSBBKK.............KKSSSSCDDDCACAAAKK..",
    "..KKKSCADKKKDSSBBKK.............KKKSSSSCDCSACAAAKKK.",
    "..KKSCAACDDDCSSBKKK..............KKBSSSSCSSAAAAAAKK.",
    ".KKKSCAAACDCSSBBKK...............KKKSSSSSSSSAAAAAKK.",
    ".KKSSAAAAACSSSBKKK................KKBSSSSSSSAACAAKK.",
    ".KKSCAAAAASSSBBKK.................KKKSSSSSSSSACAAKK.",
    ".KKSCAAAASSSSBKKK..................KKBSSSSSDSACAAKKK",
    ".KKSCAAAASSSSBKK...................KKKSSSSKKKACAAAKK",
    ".KKSCAADASSSSKKK....................KKSSSDKKKDCAAAKK",
    ".KKSCAKKKSSSSKK.....................KKSSSCDDDCACAAKK",
    "KKKSCDKKKDSSSKK.....................KKSSSSCDCSACAAKK",
    "KKSSCCDDDCSSSKK.....................KKSSSSSCSSACAAKK",
    "KKSCAACDCSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAACSSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSSSAACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSDSSAACAAKK",
    "KKSCAAAAASSSSKKK...................KKKSSSKKKSACAAAKK",
    "KKSCAAAADSSSSSKK...................KKSSSDKKKDACAAKKK",
    "KKBSCAAKKKSSSSKKK.................KKKSSSCDDDCACAAKK.",
    "KKBSCADKKKDSSSSKK.................KKSSSSSCDCACAAAKK.",
    "KKKSCACDDDCSSSSKKK...............KKKSSSSSSCAACAAKKK.",
    ".KKSSCACDCSSSSSSKKK.............KKKSSSSSSSSAAAAAKK..",
    ".KKBSCAACAASSSSSKKKK...........KKKKSSSSSSSAAAAAAKK..",
    ".KKKSCAAAAASSSSSSSKKKK.......KKKKSSSSSSSSSAACAABKK..",
    "..KKSSCAAAAASSSSSSSKKKKKKKKKKKKKSSSSSSSSSAACAAABKK..",
    "..KKSSCAAAAAADSSSSSSSKKKKKKKKKSSSSSSSDSSSAACAABKKK..",
    "..KKKSSCAAAAKKKSSSSSSSSSSSSSSSSSSSSSKKKSAACAAABKK...",
    "...KKSSSCAADKKKDSSSSSSSSSSSSSSSSSSSDKKKDAACAABBKK...",
    "...KKKSSSCCCDDDCASSSSSSSSSSSSSSSSSSCDDDCAAAAABKKK...",
    "....KKBSSSACCDCAAAASSSSSSSSSSSSSSSSSCDCAAAAABKKK....",
    "....KKKBSSSSCCAAAAAAASDSSSSSSSDSSSSAACAACAAABKK.....",
    ".....KKKBSSSSCCAAAAAAKKKAAAAAKKKAAAAAACCAAABKKK.....",
    "......KKKBBSSSACCAAADKKKDAAADKKKDAAAACAAAABKKK......",
    ".......KKKBBSSSSACCCCDDDCAAACDDDCCCAAAAASBKKK.......",
    "........KKKBBSSSSSAAACDCAAAAACDCAAAAAASSBBKK........",
    ".........KKKBBBSSSSSSSCSSSSSSSCSSSSSSSBBBKKK........",
    "..........KKKBBBBSSSSSSSSSSSSSSSSSSSBBBBKKK.........",
    "...........KKKKBBBBSSSSSSSSSSSSSSSBBBBKKKK..........",
    "............KKKKKBBBBBBBBBBBBBBBBBBBKKKKK...........",
    "..............KKKKKBBBBBBBBBBBBBBBKKKKK.............",
    "................KKKKKKKKKKKKKKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK................."
  ] };

  const shoe3 = { x: -2, y: -2, rows: [
    "........KKKKKKK.....................KKKKKKK.........",
    ".......KKKKKKKKKKKKKK.........KKKKKKKKKKKKKK........",
    ".......KKCCCCCKKKKKKKK.......KKKKKKKKCCCCCKKK.......",
    "......KKKCCCCCCCCCCCKK.......KKCCCCCCCCCCCCKK.......",
    "......KKCCCCCCCCCCCCKK.......KKCCCCCCCCCCCCKKK......",
    ".....KKKCCCCCCCCCCCBKK.......KKBCCCCCCCCCCCCKK......",
    ".....KKCCCCCCCCCCCCBKK.......KKBCCCCCCCCCCCCKKK.....",
    "....KKKBBAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKK.....",
    "....KKBBBAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKKK....",
    "....KKBBCAAAABBBBBBBKK.......KKBBBBBBBBBBACAAAKK....",
    "....KKSSCAAAASSSSBKKKK.......KKKKKSSSSSSSACAAAKKK...",
    "...KKKSCAADAASSSSKKKK.........KKKKSSSSSSDAACAAAKK...",
    "...KKSSCAKKKSSSSSKK.............KKBSSSSKKKACAAAKKK..",
    "..KKKSCADKKKDSSSBKK.............KKBSSSDKKKDACAAAKK..",
    "..KKSSCACDDDCSSSBKK.............KKKBSSCDDDCACAAAKKK.",
    ".KKKSCAAACDCSSSBKKK..............KKBSSSCDCSAACAAAKK.",
    ".KKSSAAAAACSSSSBKK...............KKKBSSSCSSSAAAAAKK.",
    ".KKSCAAAAASSSSBKKK................KKBSSSSSSSAAAAAKK.",
    ".KKSCAAAASSSSSBKK.................KKKBSSSSSSSACAAKK.",
    ".KKSCAAAASSSSBKKK..................KKBSSSSSSSACAAKK.",
    ".KKSCAADASSSSBKK...................KKKSSSSSDSACAAKKK",
    ".KKSCAKKKSSSSKKK....................KKSSSSKKKACAAAKK",
    "KKKSCDKKKDSSSKK.....................KKSSSDKKKDCAAAKK",
    "KKSSCCDDDCSSSKK.....................KKSSSCDDDCACAAKK",
    "KKSCAACDCSSSSKK.....................KKSSSSCDCSACAAKK",
    "KKSCAAACSSSSSKK.....................KKSSSSSCSSACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAAAASSSSKK.....................KKSSSSSSSAACAAKK",
    "KKSCAAAADSSSSKKK...................KKKSSSSDSSAACAAKK",
    "KKBSCAAKKKSSSSKK...................KKSSSSKKKSACAAAKK",
    "KKBSCADKKKDSSSKKK.................KKKSSSDKKKDACAAKKK",
    "KKKSCACDDDCSSSSKK.................KKSSSSCDDDCACAAKK.",
    ".KKSSCACDCSSSSSKKK...............KKKSSSSSCDCACAAAKK.",
    ".KKBSCAACAASSSSSKKK.............KKKSSSSSSSCAACAAKKK.",
    ".KKBSCAAAAASSSSSKKKK...........KKKKSSSSSSSSAAAAAKK..",
    ".KKKSSCAAAAASSSSSSKKKK.......KKKKSSSSSSSSSAAAAAAKK..",
    "..KKSSCAAAAAASSSSSSKKKKKKKKKKKKKSSSSSSSSSAAACAAKKK..",
    "..KKBSSCAAAAADSSSSSSSKKKKKKKKKSSSSSSSDSSSAACAAAKK...",
    "..KKBSSSCAAAKKKSSSSSSSSSSSSSSSSSSSSSKKKSAACAAABKK...",
    "..KKKBSSSCADKKKDSSSSSSSSSSSSSSSSSSSDKKKDAACAABKKK...",
    "...KKBBSSCACDDDCSSSSSSSSSSSSSSSSSSSCDDDCAAAAABKK....",
    "...KKKBBSSCACDCAAASSSSSSSSSSSSSSSSSSCDCAAAAABKKK....",
    "....KKKBBSSCACAAAAAASDSSSSSSSDSSSSAAACACAAABKKK.....",
    ".....KKKBSSSCCAAAAAAKKKAAAAAKKKAAAAAACCAAABKKK......",
    "......KKKBSSSACCAAADKKKDAAADKKKDAAAACAAAABBKK.......",
    ".......KKBBSSSSACCCCDDDCAAACDDDCCCAAAAASBBKKK.......",
    ".......KKKBBSSSSSAAACDCAAAAACDCAAAAAASSBBKKK........",
    "........KKKBBBSSSSSSSCSSSSSSSCSSSSSSSBBBKKK.........",
    ".........KKKBBBBSSSSSSSSSSSSSSSSSSSBBBBKKK..........",
    "..........KKKKBBBBSSSSSSSSSSSSSSSBBBBKKKK...........",
    "...........KKKKKBBBBBBBBBBBBBBBBBBBKKKKK............",
    ".............KKKKKBBBBBBBBBBBBBBBKKKKK..............",
    "...............KKKKKKKKKKKKKKKKKKKKK................",
    ".................KKKKKKKKKKKKKKKKK.................."
  ] };

  const shoe4 = { x: -2, y: -3, rows: [
    ".........KKKKK......................................",
    "........KKKKKKKKKKK.................................",
    "........KKCCCKKKKKKKKK.........KKKKKKKKKKKKK........",
    ".......KKKCCCCCCCCKKKKK.......KKKKKKKKKKKKKKK.......",
    ".......KKCCCCCCCCCCCCKK.......KKCCCCCCCCCCCKKK......",
    "......KKKCCCCCCCCCCCCKK.......KKCCCCCCCCCCCCKK......",
    "......KKCCCCCCCCCCCCBKK.......KKBCCCCCCCCCCCKKK.....",
    ".....KKKBBAAAACCCCCCBKK.......KKBCCCCCCCCCCCCKK.....",
    ".....KKBBAAAAABBBBBBBKK.......KKBBBBBBBCCCCCCKKK....",
    ".....KKBBCAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKK....",
    "....KKKSCAAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKKK...",
    "....KKSSCADAASSSSSKKKKK.......KKKKBSSSSBBBACAAAKK...",
    "...KKKSCAKKKASSSSSKKKK.........KKKBSSSSSSSACAAAKK...",
    "...KKSSCDKKKDSSSSKKK............KKBSSSSSDSAACAAKKK..",
    "..KKKSCACDDDCSSSSKK.............KKBBSSSKKKSACAAAKK..",
    "..KKSSCAACDCSSSSBKK.............KKKBSSDKKKDACAAAKK..",
    ".KKKSAAAAACSSSSSKKK..............KKBBSCDDDCAACAAKKK.",
    ".KKSSAAAAASSSSSBKK...............KKKBSSCDCSSACAAAKK.",
    ".KKSCAAAAASSSSBKKK................KKBSSSCSSSAAAAAKK.",
    ".KKSCAAAASSSSSBKK.................KKKBSSSSSSAAAAAKK.",
    ".KKSCAADASSSSBKKK..................KKBSSSSSSSACAAKK.",
    ".KKSCAKKKSSSSBKK...................KKKSSSSSSSACAAKK.",
    "KKKSCDKKKDSSSKKK....................KKSSSSSDSACAAKKK",
    "KKSSCCDDDCSSSKK.....................KKSSSSKKKACAAAKK",
    "KKSCAACDCSSSSKK.....................KKSSSDKKKDCAAAKK",
    "KKSCAAACSSSSSKK.....................KKSSSCDDDCACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSCDCSACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSCSSACAAKK",
    "KKSCAAAAASSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAAADSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKBSCAAKKKSSSKKK...................KKKSSSSSSSAACAAKK",
    "KKBSCADKKKDSSSKK...................KKSSSSSDSSAACAAKK",
    "KKBSCACDDDCSSSKKK.................KKKSSSSKKKSACAAAKK",
    "KKKSSCACDCSSSSSKK.................KKSSSSDKKKDACAAKKK",
    ".KKBSCAACAASSSSKKK...............KKKSSSSCDDDCACAAKK.",
    ".KKBSCAAAAASSSSSKKK.............KKKSSSSSSCDCACAAAKK.",
    ".KKBSSCAAAAASSSSKKKK...........KKKKSSSSSSSCAACAAKKK.",
    ".KKBSSCAAAAASSSSSSKKKK.......KKKKSSSSSSSSSSAAAAAKK..",
    ".KKBBSSCAAAAASSSSSSKKKKKKKKKKKKKSSSSSSSSSSAAAAAAKK..",
    ".KKKBSSCAAAAADSSSSSSSKKKKKKKKKSSSSSSSDSSSAAACAAKKK..",
    "..KKBBSSCAAAKKKSSSSSSSSSSSSSSSSSSSSSKKKAAAACAAAKK...",
    "..KKBBSSCAADKKKDSSSSSSSSSSSSSSSSSSSDKKKDAACAAAKKK...",
    "..KKKBBSSCACDDDCSSSSSSSSSSSSSSSSSSSCDDDCACAAAKKK....",
    "...KKKBBSCAACDCAASSSSSSSSSSSSSSSSSSACDCAAAAABKK.....",
    "....KKBBSSCAACAAAAASDSSSSSSSDSSSSAAAACCAAASBKKK.....",
    "....KKKBBSSCCAAAAAAKKKAAAAAKKKAAAAAACCAAASBKKK......",
    ".....KKKBBSSACCAAADKKKDAAADKKKDAAAACAAAABBKKK.......",
    "......KKKBSSSSACCCCDDDCAAACDDDCCCAAAAASBBKKK........",
    ".......KKBBSSSSSAAACDCAAAAACDCAAAAAASSBBKKK.........",
    ".......KKKBBBSSSSSSSCSSSSSSSCSSSSSSSBBBKKK..........",
    "........KKKBBBBSSSSSSSSSSSSSSSSSSSBBBBKKK...........",
    ".........KKKKBBBBSSSSSSSSSSSSSSSBBBBKKKK............",
    "..........KKKKKBBBBBBBBBBBBBBBBBBBKKKKK.............",
    "............KKKKKBBBBBBBBBBBBBBBKKKKK...............",
    "..............KKKKKKKKKKKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKKKK..................."
  ] };

  const shoe5 = { x: -2, y: -3, rows: [
    "..........KKKKK.....................................",
    ".........KKKKKKKKKKK................................",
    "........KKKCCCKKKKKKKKK.........KKKKKKKKKKKKK.......",
    "........KKCCCCCCCCCKKKKK.......KKKKKKKKKKKKKKK......",
    ".......KKKCCCCCCCCCCCCKK.......KKCCCCCCCCCCCKK......",
    "......KKKCCCCCCCCCCCCBKK.......KKCCCCCCCCCCCKKK.....",
    "......KKCCCCCCCCCCCCCBKK.......KKCCCCCCCCCCCCKK.....",
    "......KKBBAAAACCCCCCBBKK......KKKCCCCCCCCCCCCKK.....",
    ".....KKKBBAAAABBBBBBBKKK......KKBBBBBBBCCCCCCKKK....",
    ".....KKBBCAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKK....",
    ".....KKKSCAAAABBBBBBBKK.......KKBBBBBBBBBBAAAAKKK...",
    "....KKKSCAADAASSSSKKKKK.......KKKKBSSSSBBBACAAAKK...",
    "....KKSSCAKKKSSSSBKKKK.........KKKKSSSSSSSACAAAKKK..",
    "...KKKSCADKKKDSSSBKK.............KKSSSSSSDAACAAAKK..",
    "...KKSSCACDDDCSSBKKK.............KKSSSSSKKKACAAAKKK.",
    "..KKKSCAAACDCSSSBKK..............KKBSSSDKKKDACAAAKK.",
    "..KKSSAAAAACSSSBKKK..............KKBSSSCDDDCACAAAKKK",
    ".KKKSCAAAAASSSBBKK...............KKKBSSSCDCSAACAAAKK",
    ".KKBSCAAAASSSSBKKK................KKBSSSSCSSSAAAAAKK",
    ".KKSSCAAAASSSBKKK.................KKKSSSSSSSSAAAAAKK",
    ".KKSSCADAASSSBKK...................KKBSSSSSSSSACAAKK",
    ".KKSCAKKKASSSKKK...................KKBSSSSSSSSACAAKK",
    ".KKSCDKKKDSSSKK....................KKKSSSSSDSSACAAKK",
    "KKKSCCDDDCSSSKK.....................KKSSSSKKKSACAAKK",
    "KKBSCACDCSSSSKK.....................KKSSSDKKKDACAAKK",
    "KKSCAAACASSSSKK.....................KKSSSCDDDCACAAKK",
    "KKSCAAAAASSSSKK.....................KKSSSSCDCSACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSCSSACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSSSSSAAAAKK",
    "KKSCAAAADSSSSKKK....................KKSSSSSSSSAAAAKK",
    "KKBSCAAKKKSSSSKK...................KKKSSSSSSSAAAAAKK",
    "KKBSCADKKKDSSSKK...................KKSSSSSDSSAACAAKK",
    "KKKSCACDDDCSSSKK..................KKKSSSSKKKAAACAAKK",
    ".KKSCAACDCSSSSKKK.................KKSSSSDKKKDACAAKKK",
    ".KKSCAAACASSSSSKK................KKKSSSSCDDDCACAAKK.",
    ".KKSSCAAAASSSSSKKK...............KKSSSSSSCDCACAAKKK.",
    ".KKBSCAAAAASSSSSKKKK...........KKKKSSSSSSSCAACAAKK..",
    ".KKBSCAAAAAASSSSSKKKK........KKKKKSSSSSSSSAAAAAKKK..",
    ".KKKSSCAAAAADSSSSSSKKKKKKKKKKKKKSSSSSSSSSAAAAAAKK...",
    "..KKSSSCAAAKKKSSSSSSKKKKKKKKKKSSSSSSSSSSAAACAABKK...",
    "..KKBSSSCADKKKDSSSSSSSSSSSSSSSSSSSSSDSSSAACAAAKKK...",
    "..KKBBSSCACDDDCSSSSSSSSSSSSSSSSSSSSKKKSAACAAABKK....",
    "..KKKBBSSCACDCAAASSSSSSSSSSSSSSSSSDKKKDAACAABKKK....",
    "...KKKBBSSCACAAAAASSSSSSSSSSSSSSSSCDDDCAAAAABKK.....",
    "....KKBBSSSCCAAAAAAADSSSSSSSDSSSSAACDCAAAAABKKK.....",
    "....KKKBBSSSACCAAAAKKKAAAAAKKKAAAAAACACAAABKKK......",
    ".....KKKBBSSSSACCCDKKKDAAADKKKDAAAAACCAAABKKK.......",
    "......KKKBBSSSSAAACDDDCAAACDDDCAAAACAAASBKKK........",
    ".......KKBBBSSSSSAACDCAAAAACDCCCCAAASSSBKKK.........",
    ".......KKKBBBBSSSSSSCSSSSSSSCSSSSSSSSSBKKK..........",
    "........KKKBBBBSSSSSSSSSSSSSSSSSSSSSBBKKK...........",
    ".........KKKKBBBBSSSSSSSSSSSSSSSBBBBBKKK............",
    "..........KKKKKBBBBBBBBBBBBBBBBBBBBKKKK.............",
    "............KKKKKBBBBBBBBBBBBBBKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKKKKKKK................",
    "................KKKKKKKKKKKKKKKK...................."
  ] };

  const shoe6 = { x: -2, y: -4, rows: [
    "...........KKKKK....................................",
    "..........KKKKKKKKKK................................",
    ".........KKKCCCKKKKKKKK.............................",
    ".........KKCCCCCCCCKKKKK............................",
    "........KKKCCCCCCCCCCCKK........KKKKKKKKKKKKKK......",
    ".......KKKCCCCCCCCCCCCKK.......KKKKKKKKKKKKKKKK.....",
    ".......KKCCCCCCCCCCCCBKK.......KKCCCCCCCCCCCCKK.....",
    ".......KKBBAAAACCCCCCBKK.......KKCCCCCCCCCCCCKKK....",
    "......KKKBAAAAABBBBBBBKK.......KKBCCCCCCCCCCCCKK....",
    "......KKBBCAAAABBBBBBBKK.......KKBCCCCCCCCCCCCKK....",
    ".....KKKSCAAAAABBBBBBBKK.......KKBBBBBBBCCCCCCKKK...",
    ".....KKSSCADAASSSSSKKKKK.......KKBBBBBBBBBBAAAAKK...",
    "....KKKSCAKKKASSSSSKKKK........KKBBBBBBBBBBAAAAKKK..",
    "....KKSSCDKKKDSSSSKKK..........KKKKBSSSSBBBACAAAKK..",
    "...KKKSCACDDDCSSSSKK............KKKBSSSSSSSACAAAKK..",
    "...KKSSCAACDCSSSSBKK.............KKBSSSSSDSAACAAKKK.",
    "..KKKSAAAAACSSSSSKKK.............KKBBSSSKKKSACAAAKK.",
    "..KKSSAAAAASSSSSBKK..............KKKBSSDKKKDACAAAKK.",
    "..KKSCAAAAASSSSBKKK...............KKBBSCDDDCAACAAKKK",
    ".KKKSCAAAASSSSSBKK................KKKBSSCDCSSACAAAKK",
    ".KKSSCADAASSSSBKKK.................KKBSSSCSSSAAAAAKK",
    ".KKSCAKKKASSSSBKK..................KKKBSSSSSSAAAAAKK",
    ".KKSCDKKKDSSSSKKK...................KKBSSSSSSSACAAKK",
    ".KKSCCDDDCSSSSKK....................KKKSSSSSSSACAAKK",
    ".KKSCACDCSSSSSKK.....................KKSSSSDSSACAAKK",
    "KKKSCAACASSSSBKK.....................KKSSSKKKSACAAKK",
    "KKSCAAAAASSSSBKK....................KKKSSDKKKDACAAKK",
    "KKSCAAAASSSSSKKK....................KKSSSCDDDCACAAKK",
    "KKSCAAAASSSSSKK.....................KKSSSSCDCSACAAKK",
    "KKSCAAADASSSSKK.....................KKSSSSSCSSACAAKK",
    "KKSCAAKKKSSSSKKK....................KKSSSSSSSSAAAAKK",
    "KKBSCDKKKDSSSSKK...................KKKSSSSSSSSAAAAKK",
    "KKBSCCDDDCSSSSKK...................KKSSSSSSSSAACAAKK",
    "KKBSCACDCASSSSKK..................KKKSSSSDSSSAACAAKK",
    "KKBSCAACAASSSSKKK.................KKSSSSKKKSAACAAAKK",
    "KKBSSCAAAASSSSSKK................KKKSSSDKKKDAACAAKKK",
    "KKKSSCAAAAASSSSKKK...............KKSSSSCDDDCACAAAKK.",
    ".KKBSCAAAAASSSSSKKKK...........KKKKSSSSSCDCAACAAKKK.",
    ".KKBSSCAAAAASSSSSKKKK........KKKKKSSSSSSSCAACAAAKK..",
    ".KKBSSCAAAAADSSSSSSKKKKKKKKKKKKKSSSSSSSSSSAAAAAKKK..",
    ".KKBBSSCAAAKKKSSSSSSKKKKKKKKKKSSSSSSSSSSSAAAAAAKK...",
    ".KKBBSSCAADKKKDSSSSSSSSSSSSSSSSSSSSSDSSSAAACAAKKK...",
    ".KKKBBSSCACDDDCSSSSSSSSSSSSSSSSSSSSKKKAAAACAAAKK....",
    "..KKKBBSCAACDCAASSSSSSSSSSSSSSSSSSDKKKDAACAAAKKK....",
    "...KKBBSSCAACAAAAASSSSSSSSSSSSSSSSCDDDCACAAAKKK.....",
    "...KKKBBSSCCAAAAAAADAASSSSSDSSSSSSACDCAAAAABKK......",
    "....KKKBBSSACCAAAAKKKAAAAAKKKAASAAAACCAAASBKKK......",
    ".....KKKBSSSSACCCDKKKDAAADKKKDAAAAACCAAASBKKK.......",
    "......KKBBSSSSSAACDDDCAAACDDDCAAAACAAAABBKKK........",
    "......KKKBBSSSSSSSCDCAAAAACDCCCCAAAAASBBKKK.........",
    ".......KKKBBBSSSSSSCSSSSSSSCAAAAAAASSBBKKK..........",
    "........KKKBBBBSSSSSSSSSSSSSSSSSSSSBBBKKK...........",
    ".........KKKKBBBBBBSSSSSSSSSSSSSSBBBBKKK............",
    "..........KKKKKBBBBBBBBBBSSSSSBBBBBKKKK.............",
    "............KKKKKKKBBBBBBBBBBBBBBKKKKK..............",
    "..............KKKKKKKKKKKBBBBBKKKKKK................",
    "..................KKKKKKKKKKKKKKKK..................",
    "........................KKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 56;
    const tilt = Math.round(3 * Math.sin(t * Math.PI / 28));
    const horseshoe = [shoe0, shoe1, shoe2, shoe3, shoe4, shoe5, shoe6][tilt + 3];
    paint(horseshoe);
    if (t > 4 && t < 43) reflect(horseshoe, 2 * (t - 4));
    return canvas;
  };
})();
return horseshoe_16bit;
},
function(){
const sack_16bit = (() => {
  // 麻袋　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#995127",
    O: "#c47b3c", T: "#eba461", I: "#fbd78f"
  };

  const canvasBag = { x: -2, y: 11, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "............KKJJJJJJJJJJJJJJJJJJJKK..............",
    "...........KKKJJJJJJJJJJJJJJJJJJJKKK.............",
    "...........KKJJJJJHHHHHHHHHHHJJJJHKKK............",
    "..........KKKJJJJJJHHHHHHHHHJJJJJHHKKK...........",
    ".........KKKHJJJJJJJJHHHHHHJJJJJJJHHKKK..........",
    ".........KKHJJJJJJJJJJJHHJJJTJJJJJJHHKK..........",
    "........KKKHJJJJJJJJJTTTIJJJJTTJJOJJHKKK.........",
    ".......KKKHJJJJJJJJJJTTTIIJJJTTTTOOJJHKKK........",
    "......KKKHOJJJJIIJJJTTTTTIIIJJTTTOOOJJHKKK.......",
    "......KKHJTJJJIIIJJJTTTTTIIIIJTTTTOOOJJHKKK......",
    ".....KKKHOJJJIIIIJJTTTTTTTIIIITTTTTTOJJJHKKK.....",
    "....KKKHOTJIIIIIIJJTTTTTTTIIIIITTTTTOOJJJHKK.....",
    "...KKKHJTTIIIIIIIJTTTTTTTTTTIIITTTTTTOOJJHKKK....",
    "...KKHHOTIIIIIIIITTTTTTTTTTTTTIITTTTTOOJJJHKK....",
    "..KKKHJTTIIIIIIITTTTTTTTTTTTTTTTTTTTTOOOJJHKKK...",
    "..KKHHOTIIIIIIIITTTTTTTTTTTTTTTTTTTTTTOOJJHHKK...",
    "..KKHJOIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTOOJJJHKK...",
    ".KKKHOTIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTOOOJJHKKK..",
    ".KKHHOTIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTOOOJJJHKK..",
    ".KKHOOTIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHKK..",
    ".KKHOOTIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJHKKK.",
    ".KKHOTTIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJHKK.",
    "KKKHOTTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHKKK",
    "KKHJJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHHKK",
    "KKHJJOTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOJJHHKK",
    "KKHJJOOTTTTOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJJHHKK",
    "KKHHJOOTTTTTOOOTTTTTTTTTTTTTTTTTTTTTOOOOOJJJJHHKK",
    "KKKHJJOOTTTTTOOOTTTTTTTTTTTTTTTTTTTTOOOOJJJJJHHKK",
    ".KKHHJJOTTTTTTOOTTTTTTTTTTTTTTTTTTTOOOOJJJJJJHKKK",
    ".KKHHJJJOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJJJJJHHKK.",
    ".KKKHHJJJJOOTTTTTTTIIIIIIITTTTTTOOOOOJJJJJJHHHKK.",
    "..KKHHJJJJJOOOOTTTTTTTTTTTTTTTTOOOOOJJJJJJHHHKKK.",
    ".KKKHHJJJJJJJJJOOTTTTTTTTTTTTOOOOOOOOJJJJHHHKKK..",
    ".KKHHJJJJJJJJJJJJJJOOOOOOOOOOOOOOOOJJJJJJJHHHKK..",
    ".KKHHJJJJJJJJJJJJOOOOOOOOOOOOOOOJJJJJJJJJJJHHKKK.",
    "KKKHJJJJJJJJJJJJJJJJJJOOOOOJJJJHHHHHHHJJJJJJHHKK.",
    "KKHHHHHHHHHHHHHJJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHKKK",
    "KKHHHHHKKKKKKKKHHHHHHJJJJHHHHHHHKKKKKKKKHHHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKHHHHHHKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKK......KKKKKKKKKKKKKKKKKKK......KKKKKKKKK.",
    "....................KKKKKKKK....................."
  ] };

  const knot = { x: 6, y: -1, rows: [
    "..............KK..........KKK.....",
    "....KK.......KHHKK....KKKKHHHK....",
    "...KHHKKK..KKHOOHHKKKKHHHHOOOHK...",
    "..KHOOHHHKKHHOOIOOHHHHOOOOOTTHK...",
    ".KHOTTTTOOHHOIIIIIOOOOOOTTTTOOHK..",
    "KHOOOTTTTTJJOIIIIIIOOJTTTTTOOOHK..",
    ".KHOOOTTTTJJJOIIIIIOOJTTTTOOOHK...",
    "..KHOOTTTTTJJOIIIIIOJOTTTTOOHK....",
    "..KHHOOTTTTJJJIIIIIOJOTTTOOHHK....",
    "...KHOOOTTTTJJJIIIIOJOTTOOHHK.....",
    "....KHOOOOTTTJJIIIIJOOTOOHHK......",
    ".....KHHHHHHHHHHHHHHHOOOOOK.......",
    ".....KHIIIIIIIIOOOOOOIIIOOOK......",
    "....KjJJJJJJJJJJTTTHIIIIIOOHK.....",
    "....KjHJJJJJJJJJJJJHOIIIOOOHK.....",
    ".....KjHHHHHHHHHHHHHHOOOOOHHK.....",
    "......KjjjjjjjjjjjjjHHHHHHHJJKKKK.",
    ".......KKKKKKKKKKKKKKHHHHJJJJJJJJK",
    ".....................KHHHHHHJJJJJK",
    "......................KHHHHHHKKKK.",
    ".......................KHHHHHHK...",
    "........................KKHHHHK...",
    "..........................KHHHK...",
    "...........................KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 56;
    const squash = pulse(t, 4, 15, 17, 27) - .4 * pulse(t, 26, 31, 33, 39);
    const lag = pulse(t, 8, 18, 19, 29) - .5 * pulse(t, 28, 35, 36, 44);
    stretch(canvasBag, 22, 50, 1 + squash * .07, 1 - squash * .07);
    bend(knot, (j, y) => lag * (12 - y) / 6, Math.round(3 * lag));
    return canvas;
  };
})();
return sack_16bit;
},
function(){
const bandageroll_16bit = (() => {
  // 包帯　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#655e78", S: "#9e91a6",
    A: "#c5bfd3", C: "#e5e5f2", W: "#fffef8"
  };

  const roll = { x: -2, y: -2, rows: [
    ".......................KKKKKKK.............",
    "....................KKKKKKKKKKKKK..........",
    "..................KKKKKKAAAAAKKKKKK........",
    "................KKKKKAAACCCCAAAAKKKKK......",
    "...............KKKKSACCWWWWWCCCAABKKKK.....",
    ".............KKKKSACWWWAAAAWWWWCCAASKK.....",
    "............KKKKSACWCAAWWWWAAWWWCCAAKKK....",
    "..........KKKKSSAWCCAWWWWWWWWAAWCCAASKKK...",
    ".........KKKKSACCCAWWWWWWWWWWWWWWCCAABKK...",
    ".......KKKKSWWWWWAWWWWWWWWWWWWWWWCCCAAKKK..",
    "......KKKKWWWWWWWWWAAWWWWWWWWWWWCCCCCABKK..",
    ".....KKKWWWWWWWWWWWWWAWWWWWWWWWCCCCCCAAKKK.",
    "....KKKWWWWWAAAAAWWWWWAAWWAAWCCCCCCWCCABKK.",
    "...KKKWWWWAACWWWCAAWWWWAAAWWCCCCCWWCCCABKK.",
    "..KKKWWWWACWWWWWWWCAWWWWAWWCCCCWWCCCCCABKK.",
    "..KKWWWAAWWWWWWWWWWWAAWWWACWWCCCCCCCCCAAKKK",
    ".KKKWWWAWWWWWSSSWWWWWAWWWAACCCCCCCCCCCAABKK",
    ".KKWWWACWWWSSCCCSSWWWCAWWWACCCCCCCCCCAAASKK",
    ".KKWWWAWWWSSCCCCCSSWWWAWWWAACCCCCCCCCAAASKK",
    ".KKWWACWWWSCCCBCCCSWWWCAWWAACCCCCCCCCAAASKK",
    "KKKWWACWWSCCBBBDBCCSWWCAWWAACCCCCCCCCAASBKK",
    "KKWWWAWWWSCCBBDDDCCSWWWAWWWACCCCCCCCAAASKKK",
    "KKWWACWWSCCCBBDDDCCCSWWCAWWAACCCCCCAAAABKK.",
    "KKWWACWWSCCBBDDDDDCCSWWCAWWAACCCCAAAAAABKK.",
    "KKWWACWWSCCBBDDADDCCSWWCAWWAACCCAAAAAABBKK.",
    "KKWWACWWSCCBBDAAADCCSWWCAWWAACCAAAAAAABKKK.",
    "KKAWACCWSCCCBAAAAACCSWCCAWAAAAAAAAAAABBKK..",
    "KKBWWACWWSCCBBAAACCSWWCAWWAABAAAAAAASBKKK..",
    "KKBWWACWWSCCBBBABCCSWWCAWWAABAAAAAAABBKK...",
    "KKKWWACCWWSCCCBCCCSWWCCAWWAAAAAAAAASBKKK...",
    ".KKAWWACWWSSCCCCCSSWWCAWWAAAAAAAASSBKKK....",
    ".KKBWWACCWWSSCCCSSWWCCAWWAABAAAASSSKKK.....",
    ".KKKAWWACCCWWSSSWWCCCAWWAAAAASSSSSKKK......",
    "..KKBAWAACCCCWWWCCCCAAWAAABSSSSSKKKK.......",
    "..KKBBAWWACCCCCCCCCAWWAAABBSSSKKKKK........",
    "..KKKBAAWWAACCCCCAAWWAAAABSSSKKKK..........",
    "...KKKBAAAWWAAAAAWWAAAAABSSKKKK............",
    "....KKKBBAAAWWWWWAAAAABBSKKKKK.............",
    ".....KKKBBAAAAAAAAAAABBSKKKK...............",
    "......KKKBBBBAAAAABBBBKKKK.................",
    ".......KKKBBBBBBBBBBBKKKK..................",
    "........KKKKKBBBBBKKKKK....................",
    ".........KKKKKKKKKKKKK.....................",
    "............KKKKKKK........................"
  ] };

  const cloth = { x: 11, y: 22, rows: [
    "..................................KKKKK..",
    "....................KKKKKKK...KKKKKKKKKK.",
    "..................KKKKKKKKKKKKKKKKKACCKK.",
    ".................KKKKAAAAAKKKKKBAACCCCKK.",
    "...............KKKKAACCCCCAAAAAACCWWCCKK.",
    "..............KKKKACCCCCCCCCCCCWWWWCCCKK.",
    "............KKKKAACWWAWWWWCWWWWWWWCCACKK.",
    "...........KKKKAAWWAAWWWWCWWWWWWWCCACAKKK",
    "..........KKKAACWWAWWWWCCWWWWWWCCCACAABKK",
    "........KKKKAAWWWAWWWWCWWWWWWWCCAAAAABBKK",
    ".......KKKKACWWAAWWWCWWWWWWWSSCACAAABBKKK",
    ".....KKKKAACWWAWWWCCWWWWWWWWCCACAABBBKKK.",
    "....KKKKACWWAAWWWCWWWWWWWWWCCACAABBBKKK..",
    "..KKKKAACWWAWWWWCCCWWWWWWWCCAAAABBKKKK...",
    ".KKKKAAWWWAWWWCCWWWWWWWWCCCAAAABBKKKK....",
    "KKKAACWWAAWWWCWWWWWAAWWCCAAAABBBKKK......",
    "KKAACCCAWWWWWWWWWWWWWWCCAAAABBBKKK.......",
    "KKKBAAACCCCCWWWWWWCCCCCAAAABBBKKK........",
    ".KKKBBBAAAAAACCCCCCCAAAAABBBBKKK.........",
    "..KKKKBBBBBAAAAAAAAAAAAABBBKKKK..........",
    "...KKKKKBBBBBBAAAAAABBBBBBKKKK...........",
    ".....KKKKKKBBBBBBBBBBBBBBKKK.............",
    ".......KKKKKKKBBBBBBKKKKKKK..............",
    "..........KKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKK...................."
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
    const t = frame % 56;
    const wind = pulse(t, 3, 21, 27, 48);
    const dx = Math.round(wind * 2);
    paint(roll, -dx);
    const angle = 2.1 - 2.5 * wind;
    stroke(12 - dx + Math.round(7 * Math.cos(angle)), 22 + Math.round(9 * Math.sin(angle)),
      12 - dx + Math.round(10 * Math.cos(angle)), 22 + Math.round(12 * Math.sin(angle)), 1, "A");
    cloth.rows.forEach((row, j) => {
      const width = row.length + 2 * dx;
      for (let i = 0; i < width; i++) {
        const u = i / (width - 1);
        const lift = Math.round(u * (1 + Math.sin(t * Math.PI / 14 - u * 4)) * 1.65);
        dot(cloth.x + i - dx, cloth.y + j - lift, row[Math.round(u * (row.length - 1))]);
      }
    });
    return canvas;
  };
})();
return bandageroll_16bit;
},
function(){
const glassbottle_16bit = (() => {
  // ガラス瓶　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#c0fce7", W: "#fffef9", Q: "#174953",
    Z: "#29817b", X: "#65c3ab", z: "#afffe0", x: "#b8ffe36e"
  };

  const glass = { x: -2, y: -3, rows: [
    ".............KKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKK.........",
    "........KKKKKKzzzzzzzKKKKKK........",
    ".......KKKzzzzQQQQQQQzzzzKKK.......",
    "......KKKzWWWQQQQQQQQQQQzzKKK......",
    "......KKzzWWWQQZZZZZZZQQQzzKK......",
    "......KKXzzQQZZZZZZZZZZZzzXKK......",
    "......KKZXzzzzQZZZZZZZzzzXZKK......",
    "......KKZZXWWWWWzzzzzXXXXZZKK......",
    "......KKKZZZZZZZZZZZZZZZZZKKK......",
    ".......KKKZZZZZZZZZZZZZZZKKK.......",
    "........KKKZXWWWxxxxxXXZKKK........",
    ".........KKZXWWWxxzzxXXZKK.........",
    ".........KKZXWWWxxzzxXXZKK.........",
    ".........KKZXWWWxxzzxXXZKK.........",
    ".........KKZXWWWxxzzxXXZKK.........",
    ".........KKZXWWWxxzzxXXZKK.........",
    ".........KKZXWWWxxxxxXXZKK.........",
    ".........KKZXWWWxxxxxXXZKK.........",
    "........KKKZXWWWxxxxxXXZKKK........",
    "......KKKKZZXxxxxxxxxXXZZKKKK......",
    ".....KKKKZZXXxxxxxxxxXXXZZKKKK.....",
    "....KKKZZZXXxzxxxxxxxCXXXZZZKKK....",
    "...KKKZZXXXxWWzxxxxxxxCXXXXZZKKK...",
    "..KKKZZXXXxWWWzzxxxxxxxCxXXXZZKKK..",
    "..KKZZXXXxWWWzzxxxxxxxxxCxXXXZZKK..",
    ".KKKZXXXxWWWzzzxxxxxxxxxxCxXXXZKKK.",
    ".KKZZXXxWWWzzzxxxxxxxxxxxxCxXXZZKK.",
    "KKKZXXXzWWzzzxxxxxxxxxxxxxxxXXZZKKK",
    "KKZZXXzzzzzzzxxxxxxxxxxxxxxxxXXZZKK",
    "KKZXXXzzzzzzxxxxxxxxxxxxzzxxxXXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxxXXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxxxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxxxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxxxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxWWzzzzxxxxxxxxxxxxzzxxZxXZZKK",
    "KKZXXxxzzzzzxxxxxxxxxxxxxxxxZxXZZKK",
    "KKZXXxxzzzxxxxxxxxxxxxxxxxxxZxXZZKK",
    "KKZXXxxxxxxxxxxxxxxxxxxxxxxxZxXZZKK",
    "KKZXXxxxxxxxxxxxxxxxxxxxxxxxZxXZZKK",
    "KKZXXxxxxxxxxZZZZZZZZZZxxxxxxxXZZKK",
    "KKZXXXxxxxZZZZZZZZZZZZZZZZxxxXXZZKK",
    "KKZXXXXxZZZZZZZZZZZZZZZZZZZZXXXZZKK",
    "KKZZXXXXxZZzzzzzzzzzzzzzZZZXXXZZZKK",
    "KKKZZXXWWWWWWzzzzzzzzzzzZXXXXZZZKKK",
    ".KKKZZZXXXXXXXXXXXXXXXXXXXXXZZZKKK.",
    "..KKKZZZZZZZZZZZZZZZZZZZZZZZZZKKK..",
    "...KKKZZZZZZZZZZZZZZZZZZZZZZZKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 10, 1, 1);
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
    const t = frame % 64;
    paint(glass);
    const y = t - 4;
    if (y >= 0 && y <= 48) {
      const x = y < 8 ? 9 : y < 17 ? 12 : y < 27 ? 12 - Math.round(.72 * (y - 17)) : y < 42 ? 5 : 5 + y - 42;
      span(x, y, 4, "W");
      span(x, y + 1, 3, "W");
      if (y > 25 && y < 42) span(22, y - 2, 2, "z");
    }
    const flare = Math.round(3 * pulse(t, 47, 52, 53, 58));
    if (flare) shine(13, 46, flare);
    return canvas;
  };
})();
return glassbottle_16bit;
},
function(){
const coal_16bit = (() => {
  // 石炭　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191425", D: "#292337", B: "#3f3b54", S: "#585678",
    A: "#7c8eac", C: "#b4cbe2"
  };

  const chunk = { x: -2, y: -2, rows: [
    ".........................KKKKK..........................",
    "........................KKKKKKKKKK......................",
    ".......................KKKSSSKKKKKKKKKK.................",
    "......................KKKBSSSSSSSKKKKKKKKK..............",
    "......................KKDSSSSSSSSSSSBKKKKKK.............",
    ".....................KKKBSSSSSSSSBBBBBBBKKKK............",
    "....................KKKBSSSSSBBBBBBBBSBBBKKKK...........",
    "...................KKKDBSSBBBBBBBBBBBBSBBBKKKK..........",
    "...................KKDBSBBKKBBBBBBBBBBSSSBBKKKK.........",
    "................KKKKKBBBBBKKKKBBBBBBBBBSSSBBKKKK........",
    "..........KKKKKKKKKKSBBBBBBKKKKKBBBBBBBBSSSBBKKKK.......",
    ".......KKKKKKKKKKDDBBSBBBBBBBKKKBBBBBBBBSSSSSBKKKK......",
    "......KKKKKDDDDBSSSBBBSSBBBBBBBKBBBBBBBBSSSSSSBKKKK.....",
    "......KKDDDSSSSSSSSSSBBBSBBBBBBKBBBBSSSSSSSBBKKBKKKK....",
    ".....KKKSAAAAASSSSSSSSSBBSBBBBBBKSSSSBBBBKKKKKKDDKKK....",
    ".....KKDSSSSSSSSSSSSSSSSSBBBBBBBKBBBBKKKKKKKKKDDDKKK....",
    "....KKKSSSSSSSSSSSSSSSSSSSBBBBBBBBKKKKKKKKKKKKDDDKKK....",
    "....KKDSSSSSSSSSSSSSSSSSSDDBBBBBBKKKKKKKKKKKKKDDDKKK....",
    "...KKKSSSSSSSSSSSSSSSSDDDDDDBBBBKKKKKKKKKKKKKDDDDKKK....",
    "...KKDSSSSSSSSBBBBDDDDDDDDDDBBKKKKKKKKKKKKKKKDDDKKKK....",
    "..KKKDSSSSSSDBBBDDDDDDDDDDDDDKKKKKKKKKKKKKKKDDDDKKK.....",
    "..KKDSSSSSSBBBBBDDDDDDDDDDDDDDKKKKKKKKKKKKKKDDDDKKK.....",
    ".KKKDSSSSBBBBBBDSDDDDDDDDDDDDDKKKKKKKKKKKKKDDDBBKKKK....",
    ".KKDSSSBBBBBBBBDSDDDDDDDDDDDDDDKKKKKKKKKKDDBBBBBBKKKK...",
    "KKKDSBBBBBBBDBBDDSDDDDDDDDDDDDDKKKKKKKKKBBBBBDBBBBKKKK..",
    "KKDBBBBBBBDDDBBDDSDDDDDDDDDDDDDKKKKKKKBBBBBDDDDBBBDKKKK.",
    "KKBBBBBBDDDDDBBBDDSDDDDDDDDDDDDKKKKKKBBBBDDDDDDDDBBDKKKK",
    "KKBBBBBDDDDDBBBBDDSDDDDDDDDDDDDKKKKDDBBDDDDDDDDDDDBBDKKK",
    "KKKBBBBDDDDDBBBBDDDDDDDDDDDDDDKKKKKDBBDDDDDDDDBBBBDDDKKK",
    ".KKBBBBDDDDBBBBDDDDDDDDDDDDDDDKKKKKDBBBBBBBBBBBBDKKDKKKK",
    ".KKBBBBBDDDBBBBDDKDDDDDDDDDDKKKKKKKBBBBBBBBBBDDKKKKDKKK.",
    ".KKBBBBBDDBBBBDDKKKKDDDDDDKKKKKKKKKDDDBBBBBDKKKBKKDKKKK.",
    ".KKKBBBBDBBBBBDDKKKKKKDDKKKBBKKKKKKDDDDDDDKKKBBKKKDKKKK.",
    "..KKBBBBBBBBBDDKKKKKKKKKKBBKKDKKKKKDDDDDDKKBBKKKKKKKKKK.",
    "..KKBBBBBBBBDDKKKKKKKKKBBKKKKDKKKKKDDDDDDBBKKKKKKDKKKK..",
    "..KKBBBBBBBBDDKKKKKKKKKKKKKKKDKKKKKDDDDDKKKKKKKKKKKKKK..",
    "..KKKBBBBBBDDKKKKKKKKKKKKKKKDDKKKDDDDDDDKKKKKKKDKKKKKK..",
    "...KKBBBBBBDKKKKKKKKKKKKKKKKDDDDDDDDDDDKKKKKKDDKKKKKK...",
    "...KKKDBBBDDKKKKKKKKKKKKKKDDDDDDDDDDDDKKKKKDDKKKKKKKK...",
    "...KKKKDDDDKKKKKKKKKKKKKDDDDDDDDDDDDDDKKKDDDKKKKKKKK....",
    "....KKKKKDDDDDDDDDDKKKDDDDDDDDDDDDDDDKKDDDDKKKKKKKK.....",
    ".....KKKKKDDDDDDDDDDDKKKKKKKKKKDDDDDDDDDDKKKKKKKK.......",
    "......KKKKKDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..........KKKKKKKKKKKK........KKKKKKKKKKKK..............",
    "...........KKKKKKKK.....................................",
    "............KKKK........................................"
  ] };

  const top = { x: 20, y: 0, rows: [
    "....AA..................",
    "...AAAAAAA..............",
    "...AAAAAAAAAAA..........",
    "..AAAAAAAAAAAAAAA.......",
    ".AAAA...AAAAAA..S.......",
    ".AA..............S......",
    "A................SS.....",
    "..................SSS...",
    "..................SSSS..",
    "...................SSSS.",
    ".................SSSSSSS",
    "...............SSSSS...."
  ] };

  const left = { x: 3, y: 11, rows: [
    "........AAAAA.....",
    "...ACCCCCAAAAAA...",
    "...AAAAAAAAAAAAAA.",
    "..AAAAAAAAAAAAAAAA",
    "..AAAAA...........",
    "..AAAA............",
    ".AAAA.............",
    ".AAA..............",
    ".AA...............",
    "AA................",
    "A................."
  ] };

  const right = { x: 35, y: 20, rows: [
    ".........SS...",
    ".......SAASS..",
    "....SSAASSSSS.",
    "..SSSSSSSSSSS.",
    "SSSS......SSSS"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(chunk);
    const light = (part, lag) => {
      const strength = pulse(t - lag, 2, 8, 10, 19);
      if (strength <= .28) return;
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          const level = strength < .8 ? (c === "A" ? "S" : c === "C" ? "A" : "B") : c;
          if (c !== ".") dot(part.x + i, part.y + j, level);
        }
      });
    };
    light(left, 0);
    light(top, 11);
    light(right, 26);
    return canvas;
  };
})();
return coal_16bit;
}
]);
