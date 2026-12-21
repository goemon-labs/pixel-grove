window.pixelBatch("2081-16bit",[
function(){
const kalimba_16bit = (() => {
  // カリンバ　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#382431", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#53252a",
    J: "#88321f", O: "#b75524", T: "#dc8535", I: "#fcab57"
  };

  const wood = { x: -1, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKOIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTOOJKKK....",
    "...KKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJKKK...",
    "..KKKOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJKKK..",
    ".KKKOTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTOOJKKK.",
    "KKKOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJKKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJKK",
    "KKJOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJKK",
    "KKJOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJKK",
    "KKJOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJKK",
    "KKJOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOJJKK",
    "KKJOTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOOOOOOOOOHHHHHOOOOOOOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOOOOOOHHHTTTTTHHHOOOOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOOOOOHHTTJJJJJTTHHOOOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOOOOHTTJJJKKKJJJTTHOOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOJOOTOOOOOOOHTJJKKKKKKKKKJJTHOOOOOTTOOOOTTOOJJKK",
    "KKJOTTOJOOTOOOOOOHTJJKKKKKKKKKKKJJTHOOOOTTOOOOTTOOJJKK",
    "KKJOTTOJOOTOOOOOHHTJKKKKKKKKKKKKKJTHHOOOTTOOOOTTOOJJKK",
    "KKJOTTOJOOTOOOOOHTJKKKKKKKKKKKKKKKJTHOOOTTOOOOTTOOJJKK",
    "KKJOTTOJOOTOOOOOHTJKKKKKKKKKKKKKKKJTHOOOTTOJOOTTOOJJKK",
    "KKJOTTOJOOTOOOOHTJJKKKKKDDDDDKKKKKJJTHOOTTOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOHTJKKKDDDDDDDDDDDKKKJTHOOTTOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOHTJKKDDDDDDDDDDDDDKKJTHOOTTOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOHTJKDDDDDDDDDDDDDDDKJTHOOTTOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOHTJJDDDDDDDDDDDDDDDJJTHOOOOOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOHTJDDDDDDDDDDDDDDDJTHOOOOOOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOOOHTJKDDDDDDDDDDDDDKJTHOOOOOOJOOTTOOJJKK",
    "KKJOTTOOOOTOOOJOHHTJKDDDDDDDDDDDKJTHHOOOOOOJOOTTOOJJKK",
    "KKJOTTOOOOOOOOJOOHTJJKHHDDDDDHHKJJTHTOOOOOOJOOTTOOJJKK",
    "KKJOOTOOOOOOOOJOOOHTJJKKKHHHKKKJJTHTTOOOOOOJOOTOOOJJKK",
    "KKJOOOTOOOOOOOJOOOOHTTJJJKKKJJJTTHOTTOOOOOOOOTOOOOJJKK",
    "KKJOOOOTOOOOOOJOOOOOHHTTJJJJJTTHHOOTTOOOOOOOTOOOOOJJKK",
    "KKJOOOOOTOOOOOOOOOOOOHHHTTTTTHHHOOOTTOOOOOOTOOOOOOJJKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOHHHHHOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHKK",
    "KKKHHJOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK",
    ".KKKHHJOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK.",
    "..KKKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const key = { x: 0, y: 3, rows: [
    ".DD.",
    "CCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "WCAD",
    "SSSD",
    "SSSD",
    "SSSD",
    "CCAD",
    "WWWD",
    "WWWD",
    "DSSD",
    ".DD."
  ] };

  const bridge = { x: 4, y: 10, rows: [
    ".DBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBD.",
    "DCCDCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAD",
    "DBDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBD",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD."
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
    const t = frame % 66;
    paint(wood);
    for (let i = 0; i < 11; i++) {
      const n = (t + 66 - i * 6) % 66;
      const buzz = n < 13 ? Math.sin(2.53 * n) * (13 - n) / 13 : 0;
      const length = (29 - Math.abs(i - 5) * 2 + buzz * 2) / 22;
      const x = 4 + i * 4;
      stretch(key, 0, 3, 1, length, x);
      if (Math.abs(buzz) > .25) span(x, 20, 3, "W");
    }
    paint(bridge);
    const phase = t * Math.PI / 33;
    span(24 + Math.round(9 * Math.cos(phase)), 40 + Math.round(10 * Math.sin(phase)), 3, "I");
    return canvas;
  };
})();
return kalimba_16bit;
},
function(){
const conga_16bit = (() => {
  // コンガ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231526", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffceb", H: "#6f1b22",
    J: "#992522", O: "#be3923", T: "#ef722d", I: "#f6ce91",
    F: "#ffedc4"
  };

  const drum = { x: -1, y: 0, rows: [
    "..................KKKKKKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKK........",
    "......KKKKKKKBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK......",
    "....KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK....",
    "...KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAKK",
    "KKDABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBADKK",
    "KKDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDADDKK",
    "KKKDCCBDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDCCBDDKKK",
    ".KKDSSSDCCCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBDSSSDKKK.",
    ".KKDCCBDCCCCCBBBBBBBBBBBBBBBBBBBBBBBAAAADCCBDKK..",
    ".KKDCCBDDDDDDADDDAAAAAAAAAAAAAADDDAADDDDDCCBDKKK.",
    ".KKDCCBDTDDDDDCCBDDAAAAAAAAAAADCCBDDDDDDDCCBDHKK.",
    ".KKDCCBDTTTTTDSSSDDDDDDDDDDDDDDSSSDDJJJJDCCBDHKK.",
    ".KKDCCBDTTTTTDCCBDODDDDDDDDDDDDCCBDJJJJJDCCBDHKK.",
    ".KKSWWSSTTTTTDCCBDOOOOOJJOJJJJDCCBDOJJJJSWWSSHKK.",
    ".KKSSSSSTTTTTDCCBDOOOOOJJOJJJJDCCBDOJJJJSSSSSHKK.",
    ".KKSSSSSTTTTTDCCBDOOOOOJJOJJJJDCCBDOJJJJSSSSSHKK.",
    ".KKDBBBDTITTTDCCBDOOOOOJJOJJJJDCCBDOJJJJDBBBDHKK.",
    ".KKDDDDDTITTTSWWSSOOOOOJJOJJJJSWWSSOOJJJDDDDDHKK.",
    ".KKHDDDTTITTTSSSSSOOOOOJJOJJJJSSSSSOOJJJJDDDHHKK.",
    ".KKKHJOTTTITTSSSSSHOOOOJJOJJJJSSSSSOOJJJJJJJHHKK.",
    "..KKHHOTTTITTDBBBDHOOOOJJOJJJJDBBBDOOJJJJJJJHHKK.",
    "..KKHHOOTTITTDDDDDHOOOOJJOJJJJDDDDDOOJJJJJJHHKKK.",
    "..KKHHOOTTITTTDDDOHOOOOJJOJJJJODDDOOJJJJJJJHHKK..",
    "..KKHHOOTTITTTTTTOHOOOOJJOJJJJOOOHOOJJJJJJJHHKK..",
    "..KKKHOOTTTITTTTTOHOOOOJJOJJJJOOOHOOJJJJJJJHHKK..",
    "...KKHOOTTTITTTTTOHOOOOJJOJJJJOOOHOOJJJJJJJHHKK..",
    "...KKHOOTTTITTTTTTHOOOOJJOJJJJOOOHOJJJJJJJHHKKK..",
    "...KKHHOOTTITTTTTTHOOOOJJOJJJJOOOHOJJJJJJJHHKK...",
    "...KKHHOOTTITTTTTTHOOOOJJOJJJJOOOHOJJJJJJJHHKK...",
    "...KKKHOOTTITTTTTTHOOOOJJOJJJJOOOHOJJJJJJJHHKK...",
    "....KKHOOTTTITTTTTHOOOOJJOJJJJOOHOJJJJJJJHHKKK...",
    "....KKHHOTTTITTTTTHOOOOJJOJJJJOOHOJJJJJJJHHKK....",
    "....KKHHOOTTITTTTTHOOOOJJOJJJJOOHOJJJJJJJHHKK....",
    "....KKKHOOTTTTTTTTHOOOOJJOJJJJOOHOJJJJJJJHHKK....",
    ".....KKHHOTTTTTTTTTHOOOJJOJJJJOOHOJJJJJJHHKKK....",
    ".....KKHHOOTTTTTTTTHOOOJJOJJJJOOHOJJJJJJHHKK.....",
    ".....KKKHOOTTTTTTTTHOOOJJOJJJOOOHJJJJJJJHHKK.....",
    "......KKHHOTTTTTTTTHOOOJJOJJJOOHOJJJJJJHHKKK.....",
    "......KKHHOOTTTTTTTHOOOJJOJJJOOHOJJJJJJHHKK......",
    "......KKKHOOTTTTTTTHOOOJJOJJJOOHOJJJJJJHHKK......",
    ".......KKHOOTTTTTTTHOOOJJOJJJOOHOJJJJJJHKKK......",
    ".......KKHHOOTTTTTTHOOOJJOJJJOOHOJJJJJHHKK.......",
    ".......KKKHOOTTTTTTJJJJJJJJJJJOHOJJJJJHHKK.......",
    "........KKHHOTJJJJJJJJJJJJJJJJJJJJJJJJHKKK.......",
    "........KKHHJJJJJJJJJJJJJJJJJJJJJJJJJHHKK........",
    "........KKKSSSJJJJJJJJJJJJJJJJJJJJJSSSHKK........",
    ".........KKDSSSSSSSJJJJJJJJJJJSSSSSSSDKKK........",
    ".........KKKDDSSAAAAAAAASSSSSSSSSSSDDHKK.........",
    "..........KKKDDDDDDDSSSSSSSSSDDDDDDDHKKK.........",
    "...........KKKKDDDDDDDDDDDDDDDDDDDHHKKK..........",
    "............KKKKHHHHDDDDDDDDDHHHHHKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const head = { x: -1, y: -3, rows: [
    "..................KKKKKKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKTIIIIIIIIITKKKKKKKKKKK........",
    "......KKKKKKKIIIIIIIIIIIIIIIIIIIIIIIKKKKKKK......",
    "....KKKKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIITKKKKK....",
    "...KKKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITKKKK...",
    "..KKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITKKK..",
    ".KKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITKKK.",
    "KKKTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITKKK",
    "KKTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTKK",
    "KKTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTKK",
    "KKTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTKK",
    "KKHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTHKK",
    "KKKHTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTHKKK",
    ".KKKHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTHKKK.",
    "..KKKHHTTTTTTIIIIIIIIIIIIIIIIIIIIIIITTTTTTHHKKK..",
    "...KKKKHHTTTTTTTTTTTIIIIIIIIITTTTTTTTTTTHHKKKK...",
    "....KKKKKHHHHTTTTTTTTTTTTTTTTTTTTTTTHHHHKKKKK....",
    "......KKKKKKKHHHHHHTTTTTTTTTTTHHHHHHKKKKKKK......",
    "........KKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKK........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "..................KKKKKKKKKKKKK.................."
  ] };

  const skin = { x: 5, y: 0, rows: [
    "..............FFFFFFFFF..............",
    "........FFFFWWWWWWWWWFFFFFFFF........",
    ".....FWWWWWWWWWWWWWWWWWWWWWFFFFF.....",
    "...FWWWWWWWWWWWWWWWWWWWWWWWWWFFFFF...",
    ".FFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFF.",
    "FFWWWWWFFFFFWWWWWWWWWWWWWWWWWWWFFFFFF",
    "FFFWWWWFFFFFWWWWWWWWWWWWWWWWWWFFFFFWF",
    "FFFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFWWFF",
    ".FFFFFWWWWWWWWFFFFFFFFFFWWWFFFFWWFFF.",
    "...FFFFFFFFFWWWWWWWWWFFFFFFFFFWFFF...",
    ".....FFFFFFFFFFFFFFFFFFFFFFFFFFF.....",
    "........FFFFFFFFFFFFFFFFFFFFF........",
    "..............FFFFFFFFF.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(drum);
    const hit = pulse(t, 9, 11, 12, 16) + .75 * pulse(t, 24, 26, 27, 31);
    const ring = t > 12 && t < 40 ? .66 * Math.sin(t * 2.6) : 0;
    paint(head);
    wave(skin, x => {
      const d = x - (t < 20 ? 23 : 36);
      return 1.6 * hit * Math.exp(-d * d / 63) + ring * Math.cos(d / 4);
    });
    return canvas;
  };
})();
return conga_16bit;
},
function(){
const bassclef_16bit = (() => {
  // ヘ音記号　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#17152b", D: "#1c1c4e", B: "#2a3f84", S: "#506bc0",
    A: "#93cfff", C: "#daffff"
  };

  const curve = { x: -1, y: -8, rows: [
    "....................KKKKKK...............",
    ".............KKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKBBBBKKKKK...........",
    ".........KKKKKDBBSSSSSSBBBBKKKK..........",
    "........KKKDBBBBSSSSSSSSSBBBBKKKK........",
    ".......KKKDBBBBBBSSSSSSSSSSBBBKKKK.......",
    "......KKKDBBBBBBBBBBBBBSSSSSBBBBKKK......",
    ".....KKKDBBBBBBBBBBBBBBBBSSSSSBBBKKK.....",
    "....KKKDBBBBBBBDAAAAAAABBBBSSSSBBBKKK....",
    "...KKKDBBBBBBDDDDDDDDDDBBBBBSSSBBBDKK....",
    "...KKDBBBBBDDDDDKKKKKDDDDBBBBSSSBBBKKK...",
    "...KKDBBBBDDDDKKKKKKKKKDDDDBBBSSSBBBKKK..",
    "...KKDBBBDDDKKKKK...KKKKKDDDBBSSSBBBDKK..",
    "..KKKBBBDDDKKKK.......KKKKKDDBSSSSBBBKKK.",
    "..KKDBBBDDKKKKKKKK......KKKKDBBSSSBBBDKK.",
    ".KKKBBBBDSSSBDKKKKK.......KKDBBSSSBBBBKKK",
    ".KKDBBBDDSSSSBBDDKKK......KKDBBSSSBBBBDKK",
    ".KKDBBBDAAASSSBBDDKKK.....KKDBBSSSBBBBDKK",
    ".KKDBBBDAAASSSSBBDDKK.....KKDBBSSSBBBBDKK",
    ".KKDBBBDSSSSSSSBBDDKK.....KKDBBSSSBBBBDKK",
    ".KKDDBDDSSSSSSSBBBDKKK....KKDBBSSSBBBBDKK",
    ".KKKDDDSSSSSSSBBBBDDKK....KKDBBSSSBBBBDKK",
    "..KKKDBBSSSSSBBBBBDDKK....KKDBBSSSBBBBDKK",
    "...KKDBBBSSSBBBBBDDDKK....KKDBBSSSBBBBDKK",
    "...KKKBBBBBBBBBBBDDKKK...KKKBBSSSBBBBBDKK",
    "....KKDBBBBBBBBBDDDKK....KKDBBSSSBBBBBDKK",
    "....KKDDBBBBBBBDDDDKK....KKDBBSSSBBBBDDKK",
    "....KKKDDDBBBDDDDDKKK...KKKBBSSSSBBBBDKKK",
    ".....KKKDDDDDDDDDKKK....KKDBBSSSBBBBBDKK.",
    "......KKKKKDDDKKKKK.....KKDBBSSSBBBBBDKK.",
    ".......KKKKKKKKKKK......KKDBSSSBBBBBDDKK.",
    "..........KKKKK.........KKDBSSSBBBBBDKKK.",
    ".......................KKKBSSSBBBBBDDKK..",
    ".......................KKDBSSSBBBBDDKKK..",
    "......................KKKBSSSBBBBDDDKK...",
    ".....................KKKBSSSSBBBBDDKKK...",
    "....................KKKBSSSSBBBBDDKKK....",
    "....................KKDBSSSBBBBBDKKK.....",
    "....................KKDSSSSBBBBDDKK......",
    "..................KKKKDBSSBBBBDDKKK......",
    ".................KKKKDBBBBBBBDDKKK.......",
    "................KKKDBBBBBBBBDDKKK........",
    "...............KKKDBBBBBBBDDDKKK.........",
    "..............KKKDBBBBBBBDDDKKK..........",
    ".............KKKDBBBBBBBDDDKKK...........",
    "...........KKKKKBBBBBBDDDDKKK............",
    ".........KKKKKBBBBBBBDDDDKKK.............",
    "........KKKKBBBBBBDBDDDKKKK..............",
    ".......KKKBBBBBBDDDDDDKKKK...............",
    "....KKKKKBBBBBBDDDDDDKKK.................",
    "..KKKKKKBBBBBDDDKKKKKKK..................",
    ".KKKKDDDDBDDDDDKKKKKKK...................",
    "KKKDDDDDDDDDDKKKK........................",
    "KKDDDDDDKDKKKKKK.........................",
    "KKKDDKKKKKKKKK...........................",
    ".KKKKKKKKKK..............................",
    "..KKKK..................................."
  ] };

  const dotTop = { x: 43, y: 2, rows: [
    ".....KKKKK.....",
    "..KKKKKKKKKK...",
    ".KKKKKBBBKKKK..",
    ".KKSSSSSSSBKKK.",
    "KKKSACCAASBBKK.",
    "KKSSACCAASSBKKK",
    "KKSSAAAAASSBDKK",
    "KKSSSSSSSSSBDKK",
    "KKDSSSSSSSBBDKK",
    "KKKSSSSSSSBDKKK",
    ".KKDDDBBBDDDKK.",
    ".KKKDDDDDDDKKK.",
    "..KKKKDDDKKKK..",
    "...KKKKKKKKK...",
    ".....KKKKK....."
  ] };

  const dotBottom = { x: 43, y: 20, rows: [
    ".....KKKKK.....",
    "..KKKKKKKKKK...",
    ".KKKKKBBBKKKK..",
    ".KKSSSSSSSBKKK.",
    "KKKSACCAASBBKK.",
    "KKSSACCAASSBKKK",
    "KKSSAAAAASSBDKK",
    "KKSSSSSSSSSBDKK",
    "KKDSSSSSSSBBDKK",
    "KKKSSSSSSSBDKKK",
    ".KKDDDBBBDDDKK.",
    ".KKKDDDDDDDKKK.",
    "..KKKKDDDKKKK..",
    "...KKKKKKKKK...",
    ".....KKKKK....."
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    bend(curve, (_, y) => y > 24 ? .14 * (y - 24) * Math.sin(a) : 0);
    paint(dotTop, 0, -Math.round(4 * pulse(t, 5, 13, 15, 23)));
    paint(dotBottom, 0, -Math.round(4 * pulse(t, 17, 23, 25, 33)));
    return canvas;
  };
})();
return bassclef_16bit;
},
function(){
const shinai_16bit = (() => {
  // 竹刀　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26172a", B: "#565576", S: "#8393b4", A: "#acb5c6",
    C: "#dde2e7", W: "#fffdf7", H: "#74331c", J: "#a74b1e",
    O: "#b6752d", T: "#ef9945", G: "#edae4e", I: "#ffda85"
  };

  const shinai = { x: -5, y: 12, rows: [
    ".....................................................KKKKK....",
    "....................................................KKKKKKK...",
    "...................................................KKKCKWKKK..",
    "...................................................KKCCWWWKKK.",
    "..................................................KKCCWWWWWKKK",
    ".................................................KKCCWWWWWCAKK",
    "................................................KKSCWWWWWCCAKK",
    "................................................KKKSCWWWCCAAKK",
    "...............................................KKKWISCCCCAAAKK",
    "..............................................KKKWIIISCCAAAAKK",
    "............................................KKKKWIIIOOSAAAAKKK",
    "...........................................KKKKWWIIOOGJSAKKKK.",
    "..........................................KKKJWWIIOOGJJJSKKK..",
    "........................................KKKKWWWIIOOGJJJKKKK...",
    ".......................................KKKKWIIIIOOGJJJKKKK....",
    "......................................KKKAWIIIIIOGJJJKKK......",
    ".....................................KKKAWWWIIIOGGGJKKK.......",
    ".....................................KKAAWWSSIOGGGJKKK........",
    ".....................................KKSAASSSWGGGJJJKK........",
    "....................................KKWWSSSSWWWGJJJKK.........",
    "...................................KKWWIISSAWWAAJJKK..........",
    "..................................KKKWIIIISSAAAAAKKK..........",
    ".................................KKKWIIIIOGSSAAAAKKK..........",
    "................................KKKWIIIGOGGGSSAAKKK...........",
    "...............................KKKWIIIGOOGGJJSKKKK............",
    "..............................KKKWIIIGOOGGJJHKKKK.............",
    ".............................KKKWIIIGOOGGJJHKKKK..............",
    "...........................KKKKWIIIGOOGGJJHKKK................",
    "..........................KKKKWIIIGOOGGGJHKKK.................",
    ".........................KKKWWIIIGGOGGGJHKKK..................",
    ".............KK.KK......KKKWIIIIGGOGGGJHKKK...................",
    "............KKKKKKKKK..KKKWIIIIGGOGGGJHKKK....................",
    "...........KKKKTKKKKKKKKKWIIIIGGOGGGJHHKK.....................",
    "...........KKKJTTTTTKKKKWIIIIGGOGGGJHHKK......................",
    "...........KHJJTIITTTKKWIIIIGGOGGGJHHKK.......................",
    "..........KKKHJJIIITTTWIIIIIGOGGGGHHKK........................",
    "..........KKKHJJTIIITTTTIIIGOGGGGHHKKK........................",
    "...........KHHHJJTIIHHGGTIGOGGGGGHKKK.........................",
    "...........KKHHJJJTHHHGGGTTGGGGGHJKKK.........................",
    "............KHHHJJJTHHHGGGTTGGGHJKKK..........................",
    "............KKHHHJJTTHHHGGGTTGHJKKK...........................",
    "............KKKHHHJJTHHHHGGGTTJJKK............................",
    ".............KKKHHJJJTHHHHGGGJJKK.............................",
    "............KKKCHHHJJJTHHHHHHTKKK.............................",
    "...........KKKCCWHHHJJJTHTHHHTTTKK............................",
    "..........KKKCCCWWHHHJJJTTTHHTTTTKK...........................",
    ".........KKKCCCWWWWHHHJJJTTTTTTTKKK...........................",
    "........KKKCCCWWWWCCHHHJJJJTTTTTTKKK..........................",
    ".......KKKCCCWWWWCCCAHHHHHJJJTTTTKKK..........................",
    "......KKKCCCWWWWCCCAABHBHHHJJJJTJTK...........................",
    ".....KKKCCCWWWWCCCAABBBKKHHHJJJJJJK...........................",
    "....KKKCCCWWWWCCCAABBBKKKKHHHHHHKKK...........................",
    "....KKAACWWWWCCCAAABBKKKKKKKHKHHKKK...........................",
    "...KKAAAAWWWCCCAAABBKKK..KKKKKKKKK............................",
    "..KKCCAAAAWCCCAAABBKKK......KK.KK.............................",
    ".KKKKCCAAAACCAAABBKKK.........................................",
    "KKKKCSCCAAAAAAABBBKK..........................................",
    "KKKCCCSCCAAAAABBBKK...........................................",
    ".KKSCCCSCCAAAABBKK............................................",
    ".KSSSCCCSSAAAAAKKK............................................",
    ".KKSSSCCSSSBAAKKK.............................................",
    ".KKKSSSSSSBBBKKK..............................................",
    "..KKKSSSSSSKKKK...............................................",
    "....KKSSSSSKKK................................................",
    ".....KKKKKKKK.................................................",
    "......KKKKKK.................................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + -2, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const swing = pulse(t, 6, 15, 17, 30);
    const recoil = pulse(t, 30, 34, 35, 46);
    const bendTip = Math.round(2 * Math.sin((t - 15) * .93) * pulse(t, 14, 17, 19, 26));
    const angle = .134 * swing - .04 * recoil;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let y = -51; y < 25; y++) {
      for (let x = -27; x < 55; x++) {
        const flex = Math.max(0, x - 26) / 20 * bendTip;
        const u = Math.round(c * x + s * (y - flex)) + 12 - shinai.x;
        const v = Math.round(c * (y - flex) - s * x) + 60 - shinai.y;
        const row = shinai.rows[v];
        if (row && row[u]) dot(12 + x, 60 + y, row[u]);
      }
    }
    return canvas;
  };
})();
return shinai_16bit;
},
function(){
const barbell_16bit = (() => {
  // バーベル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 124;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1625", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#891333",
    E: "#b31a39", R: "#f33342", P: "#ff8874", a: "#142252",
    b: "#213ea1", c: "#2671e3", d: "#52c6fa", n: "#bffbff"
  };

  const rod = { x: -2, y: 11, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWADKK",
    "KKDSSAAAAAAAAAAAAAAAAAAAWBAWBAWBAWBAWBAWBAWBAAAAAAAAAAAAAWBAWBAWBAWBAWBAWBAAAAAAAAAAAAAAAAAAASSBDKK",
    "KKDSSAAAAAAAAAAAAAAAAACCWBCWBCWBAWBAWBAWBAWBAAAAAAAAAAAAAWBAWBAWBAWBAWBCWBCCCAAAAAAAAAAAAAAAASSBDKK",
    "KKDKKKKSSSSSSSSSSSSSSSSWBSWBSWBSWBSWBSWBSWBSSSSSSSSSSSSSWBSWBSWBSWBSWBSWBSSSSSSSSSSSSSSSSSSSKKKKDKK",
    "KKDKKKKSSSSSSSSSSSSSSSSSBSSBSSBSSBSSBSSBSSBSSSSSSSSSSSSSSBSSBSSBSSBSSBSSBSSSSSSSSSSSSSSSSSSSKKKKDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const weights = { x: 2, y: -2, rows: [
    "............KKKKK.........................................................KKKKK...........",
    "...........KKKKKKK.......................................................KKKKKKK..........",
    "..........KKKEEMKKK.....................................................KKKEEMKKK.........",
    ".........KKKRREEMKKK...................................................KKKRREEMKKK........",
    ".....KKKKKKRRRREEMKKK.................................................KKKRRRREEMKKKKKK....",
    "....KKKKKKRRRRRREEMKKK...............................................KKKRRRRRREEMKKKKKK...",
    "...KKKbKKMRPPPPREEMMKK...............................................KKMRPPPPREEMMKKbKKK..",
    "..KKKbbbKMRPWWWREEMMKK...............................................KKMRPWWWREEMMKbbbKKK.",
    ".KKKcccbbMRPWWWREEMMKK...............................................KKMRPWWWREEMMcccbbKKK",
    ".KKacccbbaRPPPPREEMMKK...............................................KKMRPPPPREEMacccbbaKK",
    ".KKanndbbaRPPPPREEMMKK...............................................KKMRPPPPREEManndbbaKK",
    ".KKanndbbaRPPPPRERMMKK...............................................KKMRPPPPRERManndbbaKK",
    ".KKadddbbaRPPPPRERMMKK...............................................KKMRPPPPRERMadddbbaKK",
    "KKKadddbbaRPPPPRERMMKK...............................................KKMRPPPPRERMadddbbaKK",
    "KKDDdddbbaRRRRRRERMMKK...............................................KKMRRRRRRERDDdddbbaKK",
    "KKBBcccbbaRRRRRRERMMKK...............................................KKMRRRRRRERBBcccbbaKK",
    "KKBBcccbbaRRRRRRERMMKK...............................................KKMRRRRRRERBBcccbbaKK",
    "KKBBcccbbaRRRRRRERMMKK...............................................KKMRRRRRRERBBcccbbaKK",
    "KKBBcccbbaRRRRRRERMMKK...............................................KKMRRRRRRERBBcccbbaKK",
    "KKDDcccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRDDcccbbaKK",
    "KKDDcccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRDDcccbbaKK",
    "KKDDcccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRDDcccbbaKK",
    "KKDDcccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRDDcccbbaKK",
    "KKDDcccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRDDcccbbaKK",
    "KKKacccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRMacccbbaKK",
    ".KKacccbbaRRRRRMMRMMKK...............................................KKMRRRRRMMRMacccbbaKK",
    ".KKabbbbbaRRRRRMMEMMKK...............................................KKMRRRRRMMEMabbbbbaKK",
    ".KKabbbbbaRRRRRMMEMMKK...............................................KKMRRRRRMMEMabbbbbaKK",
    ".KKaabbbaaERRRRMMEMMKK...............................................KKMERRRRMMEMaabbbaaKK",
    ".KKKaabaaMEERREMMEMMKK...............................................KKMEERREMMEMMaabaaKKK",
    "..KKKaaaKMEEEEEMMEMMKK...............................................KKMEEEEEMMEMMKaaaKKK.",
    "...KKKaKKMMEEEEMMMMMKK...............................................KKMMEEEEMMMMMKKaKKK..",
    "....KKKKKKMMEEEEMMMKKK...............................................KKKMMEEEEMMMKKKKKK...",
    ".....KKKKKKMMEEMMMKKK.................................................KKKMMEEMMMKKKKKK....",
    ".........KKKMMMMMKKK...................................................KKKMMMMMKKK........",
    "..........KKKMMMKKK.....................................................KKKMMMKKK.........",
    "...........KKKKKKK.......................................................KKKKKKK..........",
    "............KKKKK.........................................................KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 50, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lift = pulse(t, 7, 19, 34, 47);
    const lag = pulse(t, 9, 22, 32, 45);
    const dip = pulse(t, 44, 47, 48, 52);
    const center = -Math.round(11 * lift) + Math.round(2 * dip);
    const ends = -Math.round(10 * lag);
    wave(rod, x => center + (ends - center) * Math.min(1, ((x - 47) / 35) ** 2));
    paint(weights, 0, ends);
    return canvas;
  };
})();
return barbell_16bit;
},
function(){
const exercisebike_16bit = (() => {
  // フィットネスバイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191622", D: "#2a263c", B: "#424563", S: "#7d8fa6",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", G: "#ffbd32",
    Q: "#1a5288", X: "#1fbad9", n: "#bffbff"
  };

  const bike = { x: -2, y: 1, rows: [
    ".................................................KKKKK......",
    "......................................KKK.......KKKKKKK.....",
    ".....................................KKKKKK.....KKDBBKKK....",
    "....................................KKKDKKKKK...KKDBBBKK....",
    "....................................KKDBDDKKKK..KKDDBBKKK...",
    "...................................KKKDBQBDDKKKKKKKDBBBKK...",
    "...................................KKDBBQQQDDKKKKKKDDBBKKK..",
    "....KKKKKKKKKKKKKKK...............KKKDBQQQQQBDDKKKKKDBBDKK..",
    "...KKKKKKKKKKKKKKKKKKK............KKDBBBQQQQQQBDDKKKDDDDKK..",
    "...KKBSSSSSSSBBBBBKKKKKKKK........KKKDBBBBQQQQQBDDKDDDDDKK..",
    "...KKBBBBBBBBBBBBBBBDKKKKKKK.......KKKKDBBBQQQQDDKDDDDDKKK..",
    "..KKKDBBBBBBBBBBBBBBBBBDDKKKK.......KKKKDDBBBQDDKKDDDDKKK...",
    "..KKDDBBBBBBBBBBBBBBBBBBBDDKK.........KKKKDDBDDDKDDDDKKK....",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDKK..........KKKKDDDDBDDDDDKK.....",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDKK............KKKBDCDDDDDKKK.....",
    "..KKKKDDDDDDDDDDDDDDDDDKKKKKK.............KKBCDDDDDKKK......",
    "...KKKKDDDDDDDDDDDDKKKKKKKKK..............KKBCDDDDKKK.......",
    ".....KKKDDDDDDDDDDKKKKKK..................KKBCDDDKKK........",
    "......KKKKKBBAAAKKKK......................KKBCCBKKK.........",
    ".......KKKKKBBAABKK..............KKKKKKKKKKKBCCBXKKK........",
    "..........KKBBAABKKK..........KKKKKKKKKKKKKKBCCBXDKK........",
    "..........KKBBAAABKK........KKKKKKWWWWWAKKXXBCCBXDKK........",
    "..........KKKBBAABKK.......KKKKWWWWWWWWWWWAXBCCBDDKK........",
    "...........KKBBAABKKK.....KKKWWWWWWWWWWWWWWWACCBDDKK........",
    "...........KKKBAAABKK....KKKWWWWWWWCCCCCWWWWWABBDDKK........",
    "............KKBBAABKK...KKKWWWWWWCCCCCCCCCWWWWABDKKK........",
    "............KKBBAAAKKK..KKWWWWWCCCCCXXXCCCCCWWWABKK.........",
    "............KKKBBAABKKKKKKWWWWCCCXXXXXXXXXCCCWWAAKKK........",
    ".............KKBBAABKKKKKWWWWCCCXXXXQQQXXXXCCCWWABKK........",
    ".............KKBBAAACCCKKWWWWCCXXXQQQQQQQXXXCCWWAAKKK.......",
    ".............KKKBCCCCCCCCCWWCCXXXQQQBBBQQQXXXCCWAABKK.......",
    ".............KKKCCCCCCCCCCCWCCXAAAAAABBBQQQXXCCWWABKK.......",
    "............KKKCCCCCDDDCCCCCCCCCCCCCABBBBQQXXCCCWAAKKK......",
    "............KKBCCCDDDDDDDCCCBCCCCCCCAABBBBQQXXCCWAABKK......",
    "............KKBCCDDDDDDDDDCCBCCCXXXCAABBBBQQXXCCWAABKK......",
    "...........KKKCCCDDDDDDDDDCCCXXXXXXXXABBBBQQXXCCWAABKK......",
    "...........KKBCCDDDDDDDDDDDCCBXXXXCCAABBBQQXXCCCAAABKK......",
    "...........KKBCCDDDDDDDDDDDCCBCCCCAAAAABQQQXXCCWAABBKK......",
    "...........KKBBCDDDDDDDDDDDCBBAAAAAAAAAQQQXXXCCWAABKKK......",
    "...........KKKBCCDDDDDDDDDCCBAAAAAAAAQQQQXXXCCWAAABKK.......",
    "............KKBCCDDDDDDDDDCCBAAAAXXXQQQXXXXCCCWAABBKK.......",
    "............KKBBCCDDDDDDDCCBBWCCCXXXXXXXXXCCCWAAABKKK.......",
    ".........KKKKKDBBCCCDDDCCCBBWWWCCCCCXXXCCCCCWAAABBKKKK......",
    "........KKKKKKDSBBBBCCCBBBBBAWWWWCCCCCCCCCWWAAABBKKKKKK.....",
    "........KKCCCDSSABBBBBBBBBBBBAAWWWWCCCCCWWAAAABBBCBBBKK.....",
    "........KKCCDSSSDDCCBBBCCCCBBBAAAAWWWWWAAAAAABBBBCBBBKK.....",
    "..KKKKKKKKBDSSSDDDBBBBBBBBBBBBBBAAAAAAAAAAABBBBCBBBBBKKKKK..",
    ".KKKKKKKKKBDSSDDDBBBBBBBBBBBBBBBBBBAAAAABBBBBBCCBBBBBKKKKKK.",
    "KKKDBBBBBBBDDDDDBBBBBBDKKKKKKKKKBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKKKKKCCCCCDDDDAAAAAKKKKKKKKKKKKKKKBBBBBCCCCCBBBBAAAAAKKKKKK",
    "KKKKKKSSSSSSSSSSSSSSKKKKKK.....KKKKKKKKKSSSSSBBBBSSSSSKKKKKK",
    "KKKKKKSSSSSSSSSSSSSSKKKKKK........KKKKKKSSSSSSSSSSSSSSKKKKKK",
    "KKKKKKBBBBBBBBBBBBBBKKKKKK........KKKKKKBBBBBBBBBBBBBBKKKKKK",
    "KKKKKKDDDDDDDDDDDDDDKKKKKK........KKKKKKDDDDDDDDDDDDDDKKKKKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKK........KKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKK..........KKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const pedal = { x: -7, y: -3, rows: [
    "..KKKKKKKKKKK..",
    ".KDBBBBBBBBBDK.",
    "KDAAGGGGGGAAADK",
    "KDBSSSSSSSSBBDK",
    "KDDBBBBBBBBBDDK",
    ".KDDDDDDDDDDDK.",
    "..KKKKKKKKKKK.."
  ] };

  const axle = { x: 15, y: 34, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KACCSSK.",
    "KDACCSSDK",
    "KDAAASSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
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
    const t = frame % 48;
    const a = t * Math.PI / 12;
    const x = Math.round(11 * Math.cos(a));
    const y = Math.round(11 * Math.sin(a));
    stroke(19, 38, 19 - x, 38 - y, 4, "K");
    stroke(19, 38, 19 - x, 38 - y, 2, "S");
    paint(pedal, 19 - x, 38 - y);
    paint(bike);
    stroke(19, 38, 19 + x, 38 + y, 5, "K");
    stroke(19, 38, 19 + x, 38 + y, 3, "S");
    stroke(19, 38, 19 + x, 38 + y, 1, "C");
    paint(axle);
    paint(pedal, 19 + x, 38 + y);
    if (t > 5 && t < 44) {
      stroke(38, 7, 43, 10, 2, "X");
      span(39, 8, 2, "n");
    }
    return canvas;
  };
})();
return exercisebike_16bit;
},
function(){
const treadmill_16bit = (() => {
  // ランニングマシン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191328", D: "#252038", B: "#46506d", S: "#818eaa",
    C: "#dfefff", E: "#be1833", R: "#f53a49", U: "#45b547",
    Z: "#174c90", X: "#28cdef", n: "#bffbff"
  };

  const machine = { x: -1, y: -1, rows: [
    ".......................................KKKKKKKKKK...................",
    "...............................KKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".............................KKKKKKKKKKKBBBBBBBBKKKKKKKK............",
    "............................KKKKSSSSSSSSSSSSSSSSSSSSBBKKK...........",
    "............................KKBBBSSDDDDDDDDDDDDDDDDSSBBKK...........",
    "............................KKKBBSSSDZZZZZZZZZZZZZDDSBBKKK..........",
    ".............................KKKBBSSDDZZZZZZZZZZZZZDSSBBKKK.........",
    "..............................KKBBBSSDDZZZZZZZZZZZZDDSBBBKKK........",
    "..............................KKKBBBSSDZZZZZZZZZZZZZDDSBBBKK........",
    "...............................KKKBBSSDDZZZZZZZZZZZZDDSSBBKKK.......",
    "................................KKKBBSSDDZZZZZZZZZZZZDDSBBBKKK......",
    ".................................KKBBBSDDDDDDDDDDDDDDDDSSBBBKK......",
    ".................................KKKBBSSDDDDDDDDDDDDDDDDSBBBKKK.....",
    "..................................KKKBBSSSSSSSSSSSSSSSSSSSBBBKK.....",
    "...................................KKKBBBUUUUBBRRRRBBBBBBBBBKKK.....",
    "...............................KKKKKKKKBBUUUUBBRRRRBBBBBBBBBKK......",
    "..............................KKKKKKKKKKBBBBBBBBBBBBBBBBBBBKKK......",
    "..............................KKSSSSSSSSSBBBBBBBBBBBBBBBBBKKK.......",
    "..............................KKDDDDDDDDDDDDDDDCSSSDDDDKKKKK........",
    "..............................KKDDDDDDDDDDDDDDDSCSSDDDDKKKK.........",
    "..............................KKKKKKKKKKKKKKKKKDCSSDDBKKK...........",
    "..............................KKBBBRRRBBBBBBBBBBBBBDDDDKK...........",
    "..............................KKBBBRRRBBBBBBBBBBBBBDDDDKK...........",
    "..............................KKDDDRRRDDDDDDDDDDDDDDDDDKK...........",
    "..............................KKDDDRRRDDDDDDDDDDDDDDDDDKK...........",
    "..............................KKKKKKKKKKKKKKKKKKDCSSDDKKK...........",
    "...............................KKKKKKKKKKKKKKKKKDCSSDDKKKKKKKKKK....",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDCSSDDKKKKKKKKKKK...",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCSSSDKKBBBBBBBKKK..",
    "...........KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSCSSDDBBSSSSSSBKKK.",
    "..........KKKKBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDCSSDDBSSSSSSSSBKK.",
    ".........KKKBBBKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCSSDDBSSSSSSSSSKKK",
    "........KKKBBBKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCSSSDSSSSSSSSSBBKK",
    "......KKKKBBBKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSCSSDSSSSSSSSBBBKK",
    ".....KKKKBBKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKDCSSDDSSSSSSBBBBKK",
    "...KKKKDBBKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKDCSSDDSSSSSBBBBBKK",
    "..KKKKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDSSSDDSSSSBBBBBKKK",
    ".KKKDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDDDDDDSSSBBBBBBKK.",
    ".KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDDDDBBBBBBBBBKK.",
    ".KKDBSDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBDDDDDBDDDBBBBBKK.",
    "KKKBBDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDBDDDBBBBKKK.",
    "KKBBDDDSDDDRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBDDDBDDDBBBKKK..",
    "KKBBDDSSSDDRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRBBBBBDDDBBBBBDKKK...",
    "KKKBDDDSDDDBEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEBBBBBBDDDBBBBDDKK....",
    ".KKKBDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK....",
    "..KKDBDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKK.....",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK......",
    "..KKDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKK......",
    "..KKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDKKK......",
    "...KKKDDDDDDKKK...................................KKKDDDDDKKK.......",
    "....KKKKKKKKKK.....................................KKKKKKKKK........",
    ".....KKKKKKKK.......................................KKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    paint(machine);
    const speed = Math.round(5 + 3 * Math.sin(t * Math.PI / 24));
    for (let j = 0; j < 7; j++) {
      const x = 17 + ((60 - t) % 12);
      const y = 29 + j;
      for (let a = x; a <= 50; a += 12) span(a - j, y, 2, j === 1 || j === 5 ? "S" : "B");
    }
    for (let i = 0; i < speed; i++) {
      const x = 40 + i;
      span(x, 8, 1, "X");
      if (i % 2 === 0) span(x, 7 - Math.floor(i / 3), 1, "n");
    }
    return canvas;
  };
})();
return treadmill_16bit;
},
function(){
const poolcue_16bit = (() => {
  // ビリヤードのキュー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241525", D: "#282239", B: "#434262", S: "#89819d",
    A: "#afc3e2", C: "#dfefff", H: "#783725", J: "#8c451f",
    O: "#c77830", T: "#eda658", G: "#d78a27", Y: "#fff38b",
    I: "#ffd591", F: "#fff1ca", Z: "#22589b", X: "#51d4f3"
  };

  const cue = { x: -4, y: -4, rows: [
    "...........................................................KKK....",
    "..........................................................KKKKK...",
    ".........................................................KKKZKKK..",
    "........................................................KKKZXZKKK.",
    "......................................................KKKKZXZZZKKK",
    ".....................................................KKKKZXZZZZZKK",
    "....................................................KKKCCCZZZZZKKK",
    "...................................................KKKCCCCCZZZKKK.",
    "..................................................KKKCCCCCCCZKKK..",
    ".................................................KKKKICCCCCCKKK...",
    "................................................KKKTIITCCCCKKK....",
    "...............................................KKKTFITTTJCKKK.....",
    "..............................................KKKTFITTTJKKKK......",
    ".............................................KKKIFITTTJKKKK.......",
    "............................................KKKIFITTTJKKK.........",
    "...........................................KKKIFITTTJKKK..........",
    "..........................................KKKIFITTTJKKK...........",
    ".........................................KKKIFITTTJKKK............",
    "........................................KKKIFIITTJKKK.............",
    ".......................................KKKFFIITTJKKK..............",
    "......................................KKKFIIITTJJKK...............",
    "....................................KKKKFIIITTJJKKK...............",
    "...................................KKKKFIIITTJJKKK................",
    "..................................KKKTFIIITTJJKKK.................",
    ".................................KKKTFIIITTJJKKK..................",
    "................................KKKTFIIITTJJKKK...................",
    "...............................KKKTFIIITTJJKKK....................",
    "..............................KKKTFIIITOJJKKK.....................",
    ".............................KKKTIIIITOJJKKK......................",
    "............................KKKTIIIIOOJJKKK.......................",
    "...........................KKKIIIIIOOJJKKK........................",
    "..........................KKKIIIIIOOJJKKK.........................",
    ".........................KKKIIIIOOOTJKKK..........................",
    ".......................KKKKIIIIOOOTJKKK...........................",
    "......................KKKKIIIIOOOTJKKK............................",
    ".....................KKKTIIIOOOOTJKKK.............................",
    "...................KKKKTHHOOOOOTJKKK..............................",
    "..................KKKKYHHHHOOOOJKKK...............................",
    ".................KKKBTDYHHHHOOJKKK................................",
    "................KKKBSDDHYHHHOJKKK.................................",
    "...............KKKGGDDDDHYHHHKKK..................................",
    "..............KKKBGGGDDDHHYHKKK...................................",
    ".............KKKBSDGGGDDDHHKKK....................................",
    "...........KKKKBSDDDGGGDBHKKK.....................................",
    "..........KKKKBSDDDDDGGGBBBKK.....................................",
    ".........KKKBBSDDDDDDDGGGBKKK.....................................",
    "........KKKBBSDDDDDDDBBGGKKK......................................",
    ".......KKKBBSDDDDDDDBBBBKKK.......................................",
    "......KKKBBSDDDDDDDBBBBKKK........................................",
    ".....KKKBBSDDDDDDDBBBBKKK.........................................",
    "....KKKBBSDDDDDDDDBBBKKK..........................................",
    "...KKKBGADDDDDDDDBBBKKK...........................................",
    "...KKBBAGDDDDDDDBBBKKK............................................",
    "..KKKDADDGDDDDDBBBKKK.............................................",
    ".KKKDDDDDDGDDDBBBKKK..............................................",
    "KKKDDDDDDDDGDBBBKKK...............................................",
    "KKDDBBBDDDDDGBBKKK................................................",
    "KKKDBBBDDDDBBBKKK.................................................",
    ".KKKBBBDDDDBBKKK..................................................",
    "..KKKDDDDDDDKKK...................................................",
    "...KKKDDDDDKKK....................................................",
    "....KKKDDDKKK.....................................................",
    ".....KKKDKKK......................................................",
    "......KKKKK.......................................................",
    ".......KKK........................................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 18, 1, 1);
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
    const pull = pulse(t, 5, 22, 25, 30);
    const push = pulse(t, 25, 30, 32, 45);
    const slide = Math.round(-5 * pull + 5 * push);
    paint(cue, slide, -slide);
    return canvas;
  };
})();
return poolcue_16bit;
},
function(){
const balancebeam_16bit = (() => {
  // 平均台　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  // Palette RGB tuples (alpha strictly 255 for opaque pixels)
  const PAL = [
    [0, 0, 0],         // 0: empty
    [25, 22, 42],      // 1: K dark chromatic outline
    // Tan suede beam
    [102, 58, 36],     // 2: beam deep shadow / seam
    [156, 98, 58],     // 3: beam front shade / end cap
    [201, 143, 92],    // 4: beam mid tan
    [232, 189, 134],   // 5: beam top suede
    [252, 229, 184],   // 6: beam top highlight
    [255, 248, 222],   // 7: beam specular glint
    // Blue metal legs
    [19, 39, 94],      // 8: leg deep blue
    [28, 79, 171],     // 9: leg mid blue
    [52, 139, 229],    // 10: leg bright blue
    [122, 204, 255],   // 11: leg rim highlight
    [204, 242, 255],   // 12: leg specular
    // Rubber foot caps / metal bolts
    [48, 46, 68],      // 13: dark rubber
    [82, 84, 112],     // 14: mid rubber
    [136, 144, 176],   // 15: light rubber / bolt
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    if (x < 1 || x >= S - 1 || y < 1 || y >= S - 1) return;
    grid[y * S + x] = c;
  }

  function fillRectInt(x0, y0, x1, y1, c) {
    const ax = Math.max(1, Math.round(x0));
    const bx = Math.min(S - 2, Math.round(x1));
    const ay = Math.max(1, Math.round(y0));
    const by = Math.min(S - 2, Math.round(y1));
    for (let y = ay; y <= by; y++) {
      for (let x = ax; x <= bx; x++) setPx(x, y, c);
    }
  }

  function drawLeg(cx, baseY, topY, scale) {
    const footW = Math.round(16 * scale);
    const footH = Math.round(4 * scale);
    const postW = Math.round(5 * scale);
    const crdW = Math.round(9 * scale);
    const xL = cx - Math.floor(footW / 2);
    const xR = xL + footW - 1;

    // Cross stabilizer bar sloping gently up-right for oblique depth
    for (let y = baseY - footH + 1; y <= baseY; y++) {
      const shade = y === baseY - footH + 1 ? 10 : y === baseY ? 8 : 9;
      for (let x = xL; x <= xR; x++) {
        // Rubber end caps
        if (x < xL + 3 || x > xR - 3) {
          const rc = y === baseY - footH + 1 ? 15 : y === baseY ? 13 : 14;
          setPx(x, y, rc);
        } else {
          setPx(x, y, x === xL + 3 ? 11 : shade);
        }
      }
    }
    // Slight dark foot shadow seam
    fillRectInt(xL + 2, baseY, xR - 2, baseY, 13);

    // Small rear foot nub (3/4 oblique hint)
    fillRectInt(cx + 2, baseY - footH - 1, cx + 6, baseY - footH, 8);
    setPx(cx + 5, baseY - footH - 1, 14);
    setPx(cx + 6, baseY - footH - 1, 14);

    // Vertical main post
    const pxL = cx - Math.floor(postW / 2);
    const pxR = pxL + postW - 1;
    for (let y = topY + 2; y <= baseY - footH; y++) {
      for (let x = pxL; x <= pxR; x++) {
        let c = 9;
        if (x === pxL) c = 11;
        else if (x === pxL + 1) c = 10;
        else if (x === pxR) c = 8;
        if (y === baseY - footH) c = 8;
        setPx(x, y, c);
      }
    }

    // Small height-adjustment pin dots on front of post
    for (let y = topY + 8; y < baseY - footH - 3; y += 5) {
      setPx(cx, y, 8);
    }

    // Triangular gusset braces on left and right of post base
    for (let k = 1; k <= 3; k++) {
      setPx(pxL - k, baseY - footH - (4 - k), k === 1 ? 10 : 9);
      if (k < 3) setPx(pxL - k, baseY - footH - (3 - k), 9);
      setPx(pxR + k, baseY - footH - (4 - k), 8);
      if (k < 3) setPx(pxR + k, baseY - footH - (3 - k), 8);
    }

    // Top cradle bracket gripping underside of beam
    const cxL = cx - Math.floor(crdW / 2);
    const cxR = cxL + crdW - 1;
    fillRectInt(cxL, topY, cxR, topY + 2, 9);
    fillRectInt(cxL, topY, cxR - 1, topY, 10);
    setPx(cxL, topY, 11);
    setPx(cxL, topY + 1, 11);
    fillRectInt(cxL + 1, topY + 2, cxR, topY + 2, 8);
    // Cradle side ears
    fillRectInt(cxL, topY - 2, cxL + 1, topY, 10);
    setPx(cxL, topY - 2, 12);
    fillRectInt(cxR - 1, topY - 2, cxR, topY, 8);
    // Bolt head on cradle
    setPx(cx, topY + 1, 15);
  }

  function beamY(s, sag) {
    // Baseline slopes up-right from front-left (y=33) to back-right (y=20)
    const base = 33 - 13 * s;
    // Anchored at the two legs (s0=0.20, s1=0.80); deflects smoothly in middle
    const s0 = 0.20, s1 = 0.80;
    let d = 0;
    if (s >= s0 && s <= s1) {
      const u = (s - s0) / (s1 - s0);
      d = sag * Math.sin(u * Math.PI);
    } else if (s < s0) {
      // Very slight upward counter-tip on left overhang
      d = -sag * 0.14 * ((s0 - s) / s0);
    } else {
      d = -sag * 0.12 * ((s - s1) / (1 - s1));
    }
    return base + d;
  }

  function drawBeam(sag, stress) {
    const xStart = 9;
    const xEnd = 63;
    const span = xEnd - xStart;

    // Slight dark crease between top surface & front face
    // Draw from back-right to front-left so front end cap sits cleanly in front
    for (let i = span; i >= 0; i--) {
      const s = i / span;
      const x = xStart + i;
      const cy = beamY(s, sag);
      // Perspective tapering along beam receding to upper-right
      const topH = 4.6 - 1.2 * s;
      const sideH = 6.2 - 1.4 * s;
      const yTop = Math.round(cy - topH);
      const yMid = Math.round(cy);
      const yBot = Math.round(cy + sideH);

      // Top narrow suede surface
      for (let y = yTop; y < yMid; y++) {
        let c = 5;
        if (y === yTop) {
          c = (stress > 0.35 && s > 0.32 && s < 0.68) ? 7 : 6;
        } else if (y === yMid - 1) {
          c = 4;
        } else if ((x * 5 + y * 3) % 13 === 0 && s > 0.12 && s < 0.88) {
          // Subtle suede micro-grain
          c = 6;
        }
        setPx(x, y, c);
      }

      // Front vertical side face
      for (let y = yMid; y <= yBot; y++) {
        let c = 4;
        if (y === yMid) c = 5; // crisp top bevel rim of front face
        else if (y === yBot) c = 2; // bottom shadow edge
        else if (y === yBot - 1) c = 3;
        else if (s > 0.30 && s < 0.70 && stress > 0.45 && y === yMid + 1) c = 5;
        // Faint suede side crease near top edge
        if (y === yMid + 1 && s > 0.16 && s < 0.84 && x % 9 === 0) c = 3;
        setPx(x, y, c);
      }

      // Small dark mounting shadow right over the two leg cradles
      if (Math.abs(s - 0.20) < 0.05 || Math.abs(s - 0.80) < 0.05) {
        setPx(x, yBot, 1);
      }
    }

    // Left-front rectangular end face (facing viewer-left)
    const yTopL = Math.round(beamY(0, sag) - 4.6);
    const yMidL = Math.round(beamY(0, sag));
    const yBotL = Math.round(beamY(0, sag) + 6.2);
    for (let x = xStart - 3; x <= xStart; x++) {
      // Top bevel narrows leftward slightly
      const lift = (xStart - x) * 0.45;
      const yt = Math.round(yTopL + lift + 1);
      const ym = Math.round(yMidL + lift);
      const yb = Math.round(yBotL + lift);
      for (let y = yt; y <= yb; y++) {
        let c = 3;
        if (y < ym) c = x === xStart - 3 ? 4 : 5;
        else if (y === ym) c = 4;
        else if (y === yb || x === xStart - 3) c = 2;
        setPx(x, y, c);
      }
    }
    // End metal rim strip / seam
    for (let y = yMidL + 1; y <= yBotL - 1; y++) {
      setPx(xStart - 1, y, 2);
    }
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Smooth damped flex curve over 48 frames (t=0 starts calmly, then dips & oscillates back)
  function flexAt(t) {
    if (t < 4 || t > 44) return 0;
    const u = (t - 4) / 40;
    const env = Math.sin(u * Math.PI);
    // Primary dip peaks around t=14, small rebound up around t=26, tiny dip t=35
    return 3.4 * Math.sin(u * Math.PI * 3.0) * env * Math.pow(1 - u * 0.55, 1.2);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const sag = flexAt(t);
    const stress = Math.max(0, sag / 2.8);

    // Draw back-right leg first (behind/below back side of beam)
    drawLeg(52, 48, Math.round(beamY(0.80, sag) + 5.2), 0.88);
    // Draw front-left leg slightly lower and larger for perspective
    drawLeg(20, 58, Math.round(beamY(0.20, sag) + 5.8), 1.0);
    // Draw beam sitting firmly inside both cradles
    drawBeam(sag, stress);

    // Crisp dark inner seam where the vertical legs sit behind beam rim
    for (const [lx, sVal, half] of [[20, 0.20, 4], [52, 0.80, 3]]) {
      const yLine = Math.round(beamY(sVal, sag) + (sVal < 0.5 ? 5.8 : 5.2));
      for (let dx = -half; dx <= half; dx++) {
        if (grid[yLine * S + (lx + dx)] > 0) setPx(lx + dx, yLine, 1);
      }
    }

    flushWithOutline();
    return canvas;
  };
})();
return balancebeam_16bit;
},
function(){
const lacrossestick_16bit = (() => {
  // ラクロスのクロス　12fps・48コマ
  const S = 72;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = img.data;

  const PAL = [
    [0, 0, 0],         // 0: empty
    [22, 23, 46],      // 1: K outline
    // Silver shaft
    [72, 82, 112],     // 2: shaft dark steel
    [128, 142, 176],   // 3: shaft mid silver
    [194, 209, 232],   // 4: shaft bright silver
    [245, 250, 255],   // 5: shaft specular white
    // White head frame
    [118, 134, 166],   // 6: head underside shadow
    [176, 193, 222],   // 7: head cool shade
    [222, 233, 250],   // 8: head off-white
    [255, 255, 255],   // 9: head pure white
    // Deep blue mesh pocket
    [17, 36, 94],      // 10: mesh deep interior shadow
    [22, 68, 162],     // 11: mesh shadow blue
    [32, 118, 218],    // 12: mesh mid blue
    [74, 176, 255],    // 13: mesh bright cyan-blue
    [170, 230, 255],   // 14: shooting string / glint
    // Rubber butt cap / collar
    [40, 44, 68],      // 15: dark grip
    [68, 76, 110],     // 16: mid grip
  ];

  const grid = new Uint8Array(S * S);
  const out = new Uint8Array(S * S);

  function setPx(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 1 || ix >= S - 1 || iy < 1 || iy >= S - 1) return;
    grid[iy * S + ix] = c;
  }

  function halfWidthAt(a) {
    // Head runs from a=0 (throat) to a=33 (top scoop)
    if (a < 0 || a > 33) return 0;
    if (a <= 22) {
      const u = a / 22;
      return 3.3 + 10.6 * (0.45 * u + 0.55 * u * u);
    }
    const v = (a - 22) / 11;
    return 13.9 * Math.sqrt(Math.max(0, 1 - v * v));
  }

  function flushWithOutline() {
    out.set(grid);
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const idx = row + x;
        if (grid[idx] !== 0) continue;
        if (
          grid[idx - 1] !== 0 || grid[idx + 1] !== 0 ||
          grid[idx - S] !== 0 || grid[idx + S] !== 0
        ) {
          out[idx] = 1;
        }
      }
    }
    for (let i = 0; i < S * S; i++) {
      const c = out[i];
      const o = i * 4;
      if (c === 0) {
        data[o] = 0; data[o + 1] = 0; data[o + 2] = 0; data[o + 3] = 0;
      } else {
        const rgb = PAL[c];
        data[o] = rgb[0]; data[o + 1] = rgb[1]; data[o + 2] = rgb[2]; data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    grid.fill(0);

    const ph = (t / N) * Math.PI * 2;
    // Handle gently twists; pocket billows with realistic lag behind shaft rotation
    const twist = Math.sin(ph) * 0.42;
    const lagWave = Math.sin(ph - 1.05);
    const rock = Math.sin(ph) * 0.035;

    // Origin near the throat (neck)
    const ox = 32, oy = 39;
    const baseAngle = -Math.PI / 4 + rock;
    const dxA = Math.cos(baseAngle), dyA = Math.sin(baseAngle);
    const dxB = -dyA, dyB = dxA; // points down-right (+b = belly/lower-right side)

    function toXY(a, b, depth) {
      // Pseudo-3D rotation around shaft axis `a`: b compresses by cos(twist), depth shifts along b
      const cb = Math.cos(twist), sb = Math.sin(twist);
      const lb = b * cb + depth * (0.62 + 0.38 * sb);
      const shiftX = ox + a * dxA + lb * dxB;
      const shiftY = oy + a * dyA + lb * dyB;
      // Add slight extra screen down-right hang for deep pocket readability
      return [shiftX + depth * 0.38, shiftY + depth * 0.44];
    }

    // 1. Deeply woven blue mesh pocket (drawn behind front white rim)
    // Sample pocket grid (a=2..30, v=-1..1 across inner width)
    for (let ai = 2; ai <= 30; ai += 0.5) {
      const u = (ai - 2) / 28;
      const maxB = Math.max(0.5, halfWidthAt(ai) - 2.6);
      // Pocket bag deepest near middle-upper section (u ≈ 0.45..0.68)
      const bellyProfile = Math.sin(Math.pow(u, 0.82) * Math.PI);
      const maxDepth = 15.5 * bellyProfile + 2.2;
      const lagSwing = lagWave * 5.2 * bellyProfile;

      for (let v = -1; v <= 1; v += 0.055) {
        const b = v * maxB;
        const arch = Math.sqrt(Math.max(0, 1 - v * v));
        const depth = maxDepth * arch * 0.88 + 1.2;
        const swayB = b + lagSwing * arch;
        const [px, py] = toXY(ai, swayB, depth);

        // Diamond mesh weave pattern (bold crisp 16bit woven cords)
        const m1 = Math.abs(((ai * 0.90 + v * maxB * 0.95) % 4.4 + 4.4) % 4.4 - 2.2);
        const m2 = Math.abs(((ai * 0.90 - v * maxB * 0.95) % 4.4 + 4.4) % 4.4 - 2.2);
        const isStrand = m1 < 1.05 || m2 < 1.05;
        const isShoot1 = Math.abs(ai - 20.5) < 0.95 && Math.abs(v) < 0.92;
        const isShoot2 = Math.abs(ai - 25.0) < 0.90 && Math.abs(v) < 0.84;
        const isEdge = Math.abs(v) > 0.84 || ai > 29.0 || ai < 3.0;

        if (isShoot1 || isShoot2) {
          setPx(px, py, v < -0.1 ? 14 : 13);
        } else if (isStrand || isEdge) {
          let c = 12;
          if (depth > 9.0) c = 11;
          if (v > 0.45 || depth > 12.0) c = 10;
          else if (v < -0.20 && (m1 < 0.7 || m2 < 0.7)) c = 13;
          setPx(px, py, c);
        } else {
          // Dark indigo interior backing inside lower belly diamonds for rich 16bit contrast
          if (depth > 3.2) {
            setPx(px, py, 10);
          }
        }
      }
    }

    // 2. Dark inner outline separating pocket from silver shaft collar
    // 3. Silver shaft extending down-left (a = -30..0)
    for (let ai = -31; ai <= 0.5; ai += 0.45) {
      const isCap = ai < -25.5;
      const isGripRing = (ai > -23 && ai < -21.5) || (ai > -18.5 && ai < -17.2);
      const isCollar = ai > -3.5;
      const hw = isCap ? 2.6 : isCollar ? 2.9 : 2.1;

      for (let b = -hw; b <= hw; b += 0.45) {
        const [px, py] = toXY(ai, b, 0);
        let c = 3;
        if (isCap) {
          c = b < -0.6 ? 16 : 15;
          if (b > 1.2) c = 1;
        } else if (isCollar) {
          c = b < -0.8 ? 12 : b < 0.8 ? 11 : 10;
        } else if (isGripRing) {
          c = 2;
        } else {
          if (b < -1.1) c = 5;
          else if (b < 0.0) c = 4;
          else if (b > 1.0) c = 2;
        }
        setPx(px, py, c);
      }
    }

    // 4. White plastic head frame (thick rounded scoop + sidewalls)
    for (let ai = 0; ai <= 33.5; ai += 0.4) {
      const outer = halfWidthAt(ai);
      const inner = ai < 2.8 ? 0 : Math.max(0, outer - (ai > 26 ? 3.5 : 3.2));

      for (let b = -outer; b <= outer; b += 0.4) {
        const ab = Math.abs(b);
        if (ab < inner && ai >= 2.8 && ai <= 29.8) continue;

        // Slight bevel depth on sidewall for 3D plastic feel
        const [pxBack, pyBack] = toXY(ai, b, 1.8);
        setPx(pxBack, pyBack, b > 0 ? 6 : 7);

        const [px, py] = toXY(ai, b, -0.3);
        let c = 8;
        if (b < -outer + 1.35 || (ai > 29.6 && b < 2)) c = 9;
        else if (ab > outer - 1.1 && b > 0) c = 6;
        else if (b > 0.5) c = 7;
        // Stringing holes along outer sidewalls
        if (ai > 4 && ai < 27 && Math.abs((ai % 4.5) - 2.25) < 0.55 && ab > outer - 2.1 && ab < outer - 1.0) {
          c = 11;
        }
        setPx(px, py, c);
      }
    }

    // Small crisp blue lacing knots anchoring the mesh to upper scoop rim
    for (let bi = -7; bi <= 7; bi += 3.5) {
      const [px, py] = toXY(30.4, bi, 0.2);
      setPx(px, py, 12);
      setPx(px, py + 1, 10);
    }

    // Crisp rim white glint along upper-left scoop corner
    for (let ai = 21; ai <= 30; ai += 0.8) {
      const b = -halfWidthAt(ai) + 0.9;
      const [px, py] = toXY(ai, b, -0.5);
      setPx(px, py, 9);
    }

    flushWithOutline();
    return canvas;
  };
})();
return lacrossestick_16bit;
}
]);
