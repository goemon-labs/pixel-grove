window.pixelBatch("921-16bit",[
function(){
const sun_16bit = (() => {
  // 太陽　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#9b3817", O: "#f36b1a",
    T: "#ff9215", G: "#ffbb0d", Y: "#ffdf28", F: "#fff991"
  };

  const ray0 = { x: 19, y: -1, rows: [
    "......KKK......",
    ".....KHHHK.....",
    ".....KOGOK.....",
    "....KHOGOHK....",
    "....KOGGOOK....",
    "...KHOYGGOHK...",
    "...KOGYGGOOK...",
    "...KOYGGGOOHK..",
    "..KHOYGGGOOHK..",
    "..KOYGGGGGOOK..",
    ".KHOYGGGGGOOHK.",
    ".KOGGGGGGGOOOK.",
    "KHOGGGGOOOOOOHK",
    "KHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKK."
  ] };

  const slant0 = { x: 32, y: 6, rows: [
    "..........KKKK.",
    "........KKHHHHK",
    ".....KKKHHOGOHK",
    "...KKHHHOGYGOHK",
    ".KKHHHOGYYGOHHK",
    "KHHHOGYYGGGOHK.",
    ".KOGYYGGGGOOHK.",
    "..KOGGGGGGOOHK.",
    "...KOOGGGOOHHK.",
    "....KOOOGOOHK..",
    ".....KHOOOOHK..",
    "......KHOOHHK..",
    ".......KHOHHK..",
    "........KHHK...",
    ".........KHK...",
    "..........K...."
  ] };

  const ray1 = { x: 39, y: 19, rows: [
    ".KK............",
    "KHHKK..........",
    "KHOOHKK........",
    "KHGGOOHKKK.....",
    "KHGGYYOOOHKK...",
    "KHGGGGYYGOOHKK.",
    "KHGGGGGGYYGOOHK",
    "KHOGGGGGGGGGGHK",
    "KHOGGGGGGGOOOHK",
    "KHOGGGOOOOOHKK.",
    "KHOOOOOOOHKK...",
    "KHOOOOHHKK.....",
    "KHOOHKKK.......",
    "KHHKK..........",
    ".KK............"
  ] };

  const slant1 = { x: 31, y: 32, rows: [
    "..........K.....",
    ".........KHK....",
    "........KOHK....",
    ".......KOGHHK...",
    "......KOGYOHK...",
    ".....KOOGYGHHK..",
    "....KHOGGGYOHK..",
    "...KHOOGGGYGHK..",
    "..KHOOGGGGGYOHK.",
    ".KHOOOOOGGGYGHK.",
    "KHHHHOOOOOGGYOHK",
    ".KKHHHHHOOOOGGHK",
    "...KKKKHHHHHOOHK",
    ".......KKKKHHHHK",
    "...........KKKK."
  ] };

  const ray2 = { x: 19, y: 39, rows: [
    ".KKKKKKKKKKKKK.",
    "KHHHHHHHHHHHHHK",
    "KHOOOOOOGGGGOHK",
    ".KOOOGGGGGGGOK.",
    ".KHOOGGGGGYOHK.",
    "..KOOGGGGGYOK..",
    "..KHOOGGGYOHK..",
    "..KHOOGGGYOK...",
    "...KOOGGYGOK...",
    "...KHOGGYOHK...",
    "....KOOGGOK....",
    "....KHOGOHK....",
    ".....KOGOK.....",
    ".....KHHHK.....",
    "......KKK......"
  ] };

  const slant2 = { x: 6, y: 31, rows: [
    "....K..........",
    "...KHK.........",
    "...KHHK........",
    "..KHHOHK.......",
    "..KHHOOHK......",
    "..KHOOOOHK.....",
    "..KHOOGOOOK....",
    ".KHHOOGGGOOK...",
    ".KHOOGGGGGGOK..",
    ".KHOOGGGGYYGOK.",
    ".KHOGGGYYGOHHHK",
    "KHHOGYYGOHHHKK.",
    "KHOGYGOHHHKK...",
    "KHOGOHHKKK.....",
    "KHHHHKK........",
    ".KKKK.........."
  ] };

  const ray3 = { x: -1, y: 19, rows: [
    "............KK.",
    "..........KKHHK",
    ".......KKKHOOHK",
    ".....KKHHOOOOHK",
    "...KKHOOOOOOOHK",
    ".KKHOOOOOGGGOHK",
    "KHOOOGGGGGGGOHK",
    "KHGGGGGGGGGGOHK",
    "KHOOGYYGGGGGGHK",
    ".KKHOOGYYGGGGHK",
    "...KKHOOOYYGGHK",
    ".....KKKHOOGGHK",
    "........KKHOOHK",
    "..........KKHHK",
    "............KK."
  ] };

  const slant3 = { x: 6, y: 6, rows: [
    ".KKKK...........",
    "KHHHHKKKK.......",
    "KHOOHHHHHKKKK...",
    "KHGGOOOOHHHHHKK.",
    "KHOYGGOOOOOHHHHK",
    ".KHGYGGGOOOOOHK.",
    ".KHOYGGGGGOOHK..",
    "..KHGYGGGOOHK...",
    "..KHOYGGGOHK....",
    "..KHHGYGOOK.....",
    "...KHOYGOK......",
    "...KHHGOK.......",
    "....KHOK........",
    "....KHK.........",
    ".....K.........."
  ] };

  const diskGold = { x: 8, y: 8, rows: [
    "..............KKKKKKKK...............",
    "...........KKKKKKKKKKKKKKK...........",
    ".........KKKKKKGGGGGOKKKKKKK.........",
    ".......KKKKKGGGYYYYYGGGOHKKKK........",
    "......KKKKGGYYYYYYYYYYYGGOHKKK.......",
    ".....KKKGGYYYYYYYYYYYYYYYGGOKKK......",
    "....KKKGGYYYYFFFFFFYYYYYYYGGOKKK.....",
    "....KKGYYYYYFFFFFFFYYYYYYYYYGOKKK....",
    "...KKKGYYYYFFFYYYYYYYYYYYYYYGTOKKK...",
    "..KKKGYYYYFFFYYYYYYYYYYYYYYYYGOHKKK..",
    "..KKHYYYYFFFYYYYYYYYYYYYYYYYYYTOHKK..",
    ".KKKGYYYFFFYYYYYYYYYYYYYYYYYYYGOOKKK.",
    ".KKHGYYYFFYYYYYYYYYYYYYYYYYYYYGTOHKK.",
    ".KKHYYYFFFYYYYYYYYYYYYYYYYYYYYYTOHKK.",
    ".KKGYYYFFYYYYYYYYYYYYYYYYYYYYYYGOHKK.",
    "KKKGYYFFFYYYYYYYYYYYYYYYYYYYYYYGTOKKK",
    "KKHGYYFFYYYYYYYYYYYYYYYYYYYYYYYGTOHKK",
    "KKHGYYFFYYYYYYYYYYYYYYYYYYYYYGYGTOHKK",
    "KKHGGYYYYYYYYYYYYYYYYYYYYYYYGGGGTOHKK",
    "KKHOGYGYYYYYYYYYYYYYYYYYYYYGGGGTTOHKK",
    "KKHHGYGGGYYYYYYYYYYYYYYYYYGGGGGTOHHKK",
    "KKKHGGYGGGYYYYYYYYYYYYYYYGGGGGGTOHKKK",
    ".KKHOGGGGGGYYYYYYYYYYYYYGGGGGGTTOHKK.",
    ".KKHOGGYGGGGGYYYYYYYYYYGGGGGGGTOOHKK.",
    ".KKHHOGGGGGGGGGGGGGGGGGGGGGGGTTOHHKK.",
    ".KKKHHGGGGGGGGGGGGGGGGGGGGYYGTOHHKKK.",
    "..KKHHOGGGGGGGGGGGGGGGGGGYYYTTOHHKK..",
    "..KKKHHOGGGGGGGGGGGGGGGGYYYTTOHHKKK..",
    "...KKKHHOTGGGGGGGGGGGGGYYYTTOHHKKK...",
    "....KKKHHOOTGGGGGGGGGGGYYTOOHHKKK....",
    ".....KKKHHHOOTTGGGGGTTTTOOHHHKKK.....",
    "......KKKHHHHOOOTTTTTOOOHHHHKKK......",
    ".......KKKHHHHHHOOOOOHHHHHHKKK.......",
    "........KKKKHHHHHHHHHHHHHKKKK........",
    ".........KKKKKKKHHHHHKKKKKKK.........",
    "...........KKKKKKKKKKKKKKK...........",
    "...............KKKKKKK..............."
  ] };

  const gleam = { x: 15, y: 16, rows: [
    ".....WWWWW",
    ".....WWWWW",
    "...WWWWWWW",
    "..WWWWWWWW",
    "..WWWWW...",
    "...WWW....",
    "..........",
    "..........",
    "WWW.......",
    "WWW......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 7, 1, 1);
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
    const t = frame % 36;
    const beat = Math.cos(t * Math.PI / 18);
    const a = Math.round(1.6 - 1.6 * beat);
    const b = Math.round(1 + beat);
    paint(ray0, 0, a);
    paint(ray1, -a);
    paint(ray2, 0, -a);
    paint(ray3, a);
    paint(slant0, -b, b);
    paint(slant1, -b, -b);
    paint(slant2, b, -b);
    paint(slant3, b, b);
    paint(diskGold);
    stretch(gleam, 19, 20, 1 - .22 * beat, 1 - .22 * beat, 1 - b, b - 1);
    return canvas;
  };
})();
return sun_16bit;
},
function(){
const moon_16bit = (() => {
  // 三日月　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#aa471d", J: "#ce6019",
    O: "#fb9120", G: "#ffcc29", Y: "#ffec75", F: "#fff9bf"
  };

  const moon0 = { x: -1, y: -1, rows: [
    ".................KKKKK...........................",
    "...............KKKKKKKK..........................",
    ".............KKKKKOGOKK..........................",
    "...........KKKKKGGYOKKK..........................",
    "..........KKKKGGYYOHKK...........................",
    ".........KKKHGYYYYOKKK...........................",
    "........KKKOGYYYYOHKK............................",
    ".......KKKOGYYYYFFHKK............................",
    "......KKKOYYYYYFFFKKK............................",
    ".....KKKHGYYYFFFFHKK.............................",
    ".....KKHGYYYFFFFOHKK.............................",
    "....KKKOYYYFFFGOOHKK.............................",
    "...KKKOYYYFFFGGOOKKK.............................",
    "...KKHOYYYFFGGGOHKK..............................",
    "..KKKOYYYFFFGGOOHKK..............................",
    "..KKHOYYFFFGGGOOHKK..............................",
    "..KKHYYYFFGGGGOOHKK..............................",
    ".KKKOYYFFFGGGGOOHKK..............................",
    ".KKHOYYFFGGGGGOOHKKK.............................",
    ".KKHOYYFFGGGGGOOHHKK.............................",
    ".KKHYYYFFGGGGGOOOHKK.............................",
    "KKKOYYFFFGGGGGGOOHKK.............................",
    "KKHOYYFFGGGGGGGOOHKKK............................",
    "KKHOYYFFGJJJGGGOOHHKK............................",
    "KKHOYYFFGOOOGGGOOOHKK............................",
    "KKHOYYYYGYOYGGGGOOHKKK...........................",
    "KKHOYYYYGGYGGGGGOOHHKK...........................",
    "KKHOOYYYGGGGGGGGGOOHKKK..........................",
    "KKHHOYYYYGGOOOGGGOOHHKKK.........................",
    "KKKHOYYYYGOJJJOGGGOOHHKKK........................",
    ".KKHOYYYYOOOOOOOGGOOOHHKK........................",
    ".KKHOOYYYYOOOOOYGGGOOOHKKKK......................",
    ".KKHHOYYYYYOOOYYGGGGOOHHKKKK.....................",
    ".KKKHOOYYYYYYYYGGGGGGOOHHHKKKK...............KKK.",
    "..KKHOOYYYYYYYGGGGGGGGOOOHHKKKKK...........KKKKKK",
    "..KKHHOOYYYGGGGGGGGGGGGOOOHHHKKKKKKK...KKKKKKKHKK",
    "..KKKHOOGYYYGGGJJJGGGGGGOOOOHHHKKKKKKKKKKKKKHOKKK",
    "...KKHHOOGYYYGGOOOGGGGGGGGOOOOHHHHHKKKKKHHHOOHKK.",
    "...KKKHHOOYYYYGYOYGGGGGGGGGGGOOOOOHHHHHOOOOHHKKK.",
    "....KKKHHOOGYYYGYGGGGJJJGGGGGGGGGOOOOOGGOOHHKKK..",
    ".....KKHHOOOGYYYGGGGOOOOOGGGGGGGGGGGGGGOOOHHKK...",
    ".....KKKHHOOOGYYYGGGYOOOYGGGGGGGGGGGGGOOOHHKKK...",
    "......KKKHHOOOGGYYYGGYYYGGGGGGGGGGGGGOOOHHKKK....",
    ".......KKKHHHOOOGGYYYGYGGGGGGGGGGGGOOOHHHKKK.....",
    "........KKKHHHOOOOOGGGYYYGGGGGGGOOOOOHHHKKK......",
    ".........KKKHHHHOOOOOOOGGGGGOOOOOOOHHHHKKK.......",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK........",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK.........",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK...........",
    "...............KKKKKKKHHHHHHHKKKKKKK.............",
    ".................KKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKK..................."
  ] };

  const moon1 = { x: -1, y: -2, rows: [
    ".....................KKK........................",
    ".................KKKKKKKK.......................",
    "...............KKKKKKKHKK.......................",
    ".............KKKKKOGGOKKK.......................",
    "...........KKKKKGGYYOKKK........................",
    "..........KKKKGGYYYOKKK.........................",
    ".........KKKHGYYYYOHKK..........................",
    "........KKKOGYYYYYOKKK..........................",
    ".......KKKOGYYYYFFHKK...........................",
    "......KKKOYYYYYFFFHKK...........................",
    ".....KKKHGYYYFFFFOKKK...........................",
    ".....KKHGYYYFFFFOHKK............................",
    "....KKKOYYYFFFGOOHKK............................",
    "...KKKOYYYFFFGGOOHKK............................",
    "...KKHOYYYFFGGGOOKKK............................",
    "..KKKOYYYFFFGGGOHKK.............................",
    "..KKHOYYFFFGGGOOHKK.............................",
    "..KKHYYYFFGGGGOOHKK.............................",
    ".KKKOYYFFFGGGGOOHKK.............................",
    ".KKHOYYFFGGGGGOOHKK.............................",
    ".KKHOYYFFGGGGGOOHKKK............................",
    ".KKHYYYFFGGGGGOOHHKK............................",
    "KKKOYYFFFGGGGGOOOHKK............................",
    "KKHOYYFFGGGGGGGOOHKK............................",
    "KKHOYYFFGJJJGGGOOHKKK...........................",
    "KKHOYYFFGOOOGGGOOHHKK...........................",
    "KKHOYYYYGYOYGGGOOOHKK...........................",
    "KKHOYYYYGGYGGGGGOOHKKK..........................",
    "KKHOOYYYGGGGGGGGOOHHKK..........................",
    "KKHHOYYYYGGOOOGGGOOHKKK.........................",
    "KKKHOYYYYGOJJJOGGOOHHKKK........................",
    ".KKHOYYYYOOOOOOOGGOOHHKKK.......................",
    ".KKHOOYYYYOOOOOYGGOOOHHKK.......................",
    ".KKHHOYYYYYOOOYYGGGOOOHKKKK.....................",
    ".KKKHOOYYYYYYYYGGGGGOOHHKKKK....................",
    "..KKHOOYYYYYYYGGGGGGGOOHHHKKKK..................",
    "..KKHHOOYYYGGGGJJJGGGGOOOHHKKKKK...........KKKK.",
    "..KKKHOOGYYYGGGOOOGGGGGOOOHHHKKKKKKK...KKKKKKKKK",
    "...KKHHOOGYYYGGYOYGGGGGGOOOOHHHKKKKKKKKKKKKKHOKK",
    "...KKKHHOOYYYYGGYGGGGGGGGGOOOOHHHHHKKKKKHHHOOKKK",
    "....KKKHHOOGYYYGGGGGGJJJGGGGGOOOOOHHHHHOOOHHKKK.",
    ".....KKHHOOOGYYYGGGGOOOOOGGGGGGGGOOOOOGOOOHHKK..",
    ".....KKKHHOOOGYYYGGGYOOOYGGGGGGGGGGGGGOOOHHKKK..",
    "......KKKHHOOOGGYYYGGYYYGGGGGGGGGGGGGOOOHHKKK...",
    ".......KKKHHHOOOGGYYYGYGGGGGGGGGGGGOOOHHHKKK....",
    "........KKKHHHOOOOOGGGYYYGGGGGGGOOOOOHHHKKK.....",
    ".........KKKHHHHOOOOOOOGGGGGOOOOOOOHHHHKKK......",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK.......",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK........",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK..........",
    "...............KKKKKKKHHHHHHHKKKKKKK............",
    ".................KKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKK.................."
  ] };

  const moon2 = { x: -1, y: -2, rows: [
    ".....................KKKK......................",
    ".................KKKKKKKKK.....................",
    "...............KKKKKKKOGKK.....................",
    ".............KKKKKOGGGYHKK.....................",
    "...........KKKKKGGYYYYOKKK.....................",
    "..........KKKKGGYYYYYOKKK......................",
    ".........KKKHGYYYYYYOKKK.......................",
    "........KKKOGYYYYYYOHKK........................",
    ".......KKKOGYYYYFFGOKKK........................",
    "......KKKOYYYYYFFFOHKK.........................",
    ".....KKKHGYYYFFFFGOHKK.........................",
    ".....KKHGYYYFFFFGOOKKK.........................",
    "....KKKOYYYFFFGGGOHKK..........................",
    "...KKKOYYYFFFGGGOOHKK..........................",
    "...KKHOYYYFFGGGGOOHKK..........................",
    "..KKKOYYYFFFGGGGOOKKK..........................",
    "..KKHOYYFFFGGGGGOHKK...........................",
    "..KKHYYYFFGGGGGOOHKK...........................",
    ".KKKOYYFFFGGGGGOOHKK...........................",
    ".KKHOYYFFGGGGGGOOHKK...........................",
    ".KKHOYYFFGGGGGGOOHKK...........................",
    ".KKHYYYFFGGGGGGOOHKKK..........................",
    "KKKOYYFFFGGGGGGOOHHKK..........................",
    "KKHOYYFFGJJJGGGOOOHKK..........................",
    "KKHOYYFFGOOOGGGGOOHKK..........................",
    "KKHOYYFFGYOYGGGGOOHKKK.........................",
    "KKHOYYYYGGYGGGGGOOHHKK.........................",
    "KKHOYYYYGGGGGGGGOOOHKK.........................",
    "KKHOOYYYGGGOOOGGGOOHKKK........................",
    "KKHHOYYYYGOJJJOGGOOHHKK........................",
    "KKKHOYYYYOOOOOOOGGOOHKKK.......................",
    ".KKHOYYYYYOOOOOYGGOOHHKKK......................",
    ".KKHOOYYYYYOOOYYGGGOOHHKKK.....................",
    ".KKHHOYYYYYYYYYGGGGOOOHHKK.....................",
    ".KKKHOOYYYGYYYGGGGGGOOOHKKKK...................",
    "..KKHOOYYYYGGGGGGGGGGOOHHKKKK..................",
    "..KKHHOOYYYGGGJJJGGGGGOOHHHKKKK................",
    "..KKKHOOGYYYGGOOOGGGGGGOOOHHKKKKK..............",
    "...KKHHOOGYYYGYOYGGGGGGGOOOHHHKKKKKKK...KKKKKK.",
    "...KKKHHOOYYYYGYGGGGGGGGGOOOOHHHKKKKKKKKKKKKKKK",
    "....KKKHHOOGYYYGGGGGJJJGGGGOOOOHHHHHKKKKKHHHOKK",
    ".....KKHHOOOGYYYGGGOOOOOGGGGGGOOOOOHHHHHOOOHKKK",
    ".....KKKHHOOOGYYYGGYOOOYGGGGGGGGGGOOOOOOOHHKKK.",
    "......KKKHHOOOGGYYYGYYYGGGGGGGGGGGGGGOOOHHKKK..",
    ".......KKKHHHOOOGGYYYYGGGGGGGGGGGGGOOOHHHKKK...",
    "........KKKHHHOOOOOGGGYYYGGGGGGGOOOOOHHHKKK....",
    ".........KKKHHHHOOOOOOOGGGGGOOOOOOOHHHHKKK.....",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK......",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK.......",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK.........",
    "...............KKKKKKKHHHHHHHKKKKKKK...........",
    ".................KKKKKKKKKKKKKKKKK.............",
    ".....................KKKKKKKKK................."
  ] };

  const moon3 = { x: -1, y: -2, rows: [
    ".....................KKKKKK...................",
    ".................KKKKKKKKKKK..................",
    "...............KKKKKKKOGGGKK..................",
    ".............KKKKKOGGGYYYKKK..................",
    "...........KKKKKGGYYYYYYHKK...................",
    "..........KKKKGGYYYYYYYOKKK...................",
    ".........KKKHGYYYYYYYGOKKK....................",
    "........KKKOGYYYYYYGGOKKK.....................",
    ".......KKKOGYYYYFFGGOHKK......................",
    "......KKKOYYYYYFFFGGOKKK......................",
    ".....KKKHGYYYFFFFGGOHKK.......................",
    ".....KKHGYYYFFFFGGGOHKK.......................",
    "....KKKOYYYFFFGGGGOOKKK.......................",
    "...KKKOYYYFFFGGGGGOHKK........................",
    "...KKHOYYYFFGGGGGOOHKK........................",
    "..KKKOYYYFFFGGGGGOOHKK........................",
    "..KKHOYYFFFGGGGGGOOKKK........................",
    "..KKHYYYFFGGGGGGGOHKK.........................",
    ".KKKOYYFFFGGGGGGOOHKK.........................",
    ".KKHOYYFFGGGGGGGOOHKK.........................",
    ".KKHOYYFFGGGGGGGOOHKK.........................",
    ".KKHYYYFFGGGGGGGOOHKK.........................",
    "KKKOYYFFFJJJGGGGOOHKKK........................",
    "KKHOYYFFGOOOGGGGOOHHKK........................",
    "KKHOYYFFGYOYGGGGOOOHKK........................",
    "KKHOYYFFGGYGGGGGGOOHKK........................",
    "KKHOYYYYGGGGGGGGGOOHKKK.......................",
    "KKHOYYYYGGGOOOGGGOOHHKK.......................",
    "KKHOOYYYGGOJJJOGGOOOHKK.......................",
    "KKHHOYYYYOOOOOOOGGOOHKKK......................",
    "KKKHOYYYYYOOOOOYGGOOHHKK......................",
    ".KKHOYYYYYYOOOYYGGGOOHKKK.....................",
    ".KKHOOYYYGYYYYYGGGGOOHHKKK....................",
    ".KKHHOYYYYGYYYGGGGGGOOHHKKK...................",
    ".KKKHOOYYYGGGGGGGGGGOOOHHKK...................",
    "..KKHOOYYYYGGJJJGGGGGOOOHKKKK.................",
    "..KKHHOOYYYGGOOOGGGGGGOOHHKKKK................",
    "..KKKHOOGYYYGYOYGGGGGGGOOHHHKKKK..............",
    "...KKHHOOGYYYGYGGGGGGGGGOOOHHKKKKK............",
    "...KKKHHOOYYYYGGGGGGGGGGGOOOHHHKKKKKKK...KKKK.",
    "....KKKHHOOGYYYGGGGJJJGGGGOOOOHHHKKKKKKKKKKKKK",
    ".....KKHHOOOGYYYGGOOOOOGGGGGOOOOHHHHHKKKKKHHKK",
    ".....KKKHHOOOGYYYGYOOOYGGGGGGGGOOOOOHHHHHOOKKK",
    "......KKKHHOOOGGYYYYYYGGGGGGGGGGGGGOOOOOHHKKK.",
    ".......KKKHHHOOOGGYYYGGGGGGGGGGGGGGOOOHHHKKK..",
    "........KKKHHHOOOOOGGGYYYGGGGGGGOOOOOHHHKKK...",
    ".........KKKHHHHOOOOOOOGGGGGOOOOOOOHHHHKKK....",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK.....",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK......",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK........",
    "...............KKKKKKKHHHHHHHKKKKKKK..........",
    ".................KKKKKKKKKKKKKKKKK............",
    ".....................KKKKKKKKK................"
  ] };

  const moon4 = { x: -1, y: -2, rows: [
    ".....................KKKKKKKK................",
    ".................KKKKKKKKKKKKK...............",
    "...............KKKKKKKOGGGGGKK...............",
    ".............KKKKKOGGGYYYYKKKK...............",
    "...........KKKKKGGYYYYYYYKKKK................",
    "..........KKKKGGYYYYYYYYHKK..................",
    ".........KKKHGYYYYYYYGGOKKK..................",
    "........KKKOGYYYYYYGGGOKKK...................",
    ".......KKKOGYYYYFFGGGOKKK....................",
    "......KKKOYYYYYFFFGGOHKK.....................",
    ".....KKKHGYYYFFFFGGGOKKK.....................",
    ".....KKHGYYYFFFFGGGOHKK......................",
    "....KKKOYYYFFFGGGGGOHKK......................",
    "...KKKOYYYFFFGGGGGOOKKK......................",
    "...KKHOYYYFFGGGGGGOHKK.......................",
    "..KKKOYYYFFFGGGGGOOHKK.......................",
    "..KKHOYYFFFGGGGGGOOHKK.......................",
    "..KKHYYYFFGGGGGGGOOKKK.......................",
    ".KKKOYYFFFGGGGGGGOHKK........................",
    ".KKHOYYFFGGGGGGGOOHKK........................",
    ".KKHOYYFFGGGGGGGOOHKK........................",
    ".KKHYYYFFJJJGGGGOOHKK........................",
    "KKKOYYFFFOOOGGGGOOHKK........................",
    "KKHOYYFFGYOYGGGGOOHKKK.......................",
    "KKHOYYFFGGYGGGGGOOHHKK.......................",
    "KKHOYYFFGGGGGGGGOOOHKK.......................",
    "KKHOYYYYGGGGGGGGGOOHKK.......................",
    "KKHOYYYYGGGOOOGGGOOHKKK......................",
    "KKHOOYYYGGOJJJOGGOOHHKK......................",
    "KKHHOYYYYOOOOOOOGOOOHKK......................",
    "KKKHOYYYYYOOOOOYGGOOHKKK.....................",
    ".KKHOYYYYYYOOOYYGGOOHHKK.....................",
    ".KKHOOYYYGYYYYYGGGGOOHKKK....................",
    ".KKHHOYYYYGYYYGGGGGOOHHKKK...................",
    ".KKKHOOYYYGGGGGGGGGGOOHHKKK..................",
    "..KKHOOYYYYGGJJJGGGGOOOHHKK..................",
    "..KKHHOOYYYGGOOOGGGGGOOOHKKKK................",
    "..KKKHOOGYYYGYOYGGGGGGOOHHKKKK...............",
    "...KKHHOOGYYYGYGGGGGGGGOOHHHKKKK.............",
    "...KKKHHOOYYYYGGGGJJJGGGOOOHHKKKKK...........",
    "....KKKHHOOGYYYGGOOOOOGGGOOOHHHKKKKKKK...KKK.",
    ".....KKHHOOOGYYYGYOOOYGGGGOOOOHHHKKKKKKKKKKKK",
    ".....KKKHHOOOGYYYGYYYGGGGGGGOOOOHHHHHKKKKKHKK",
    "......KKKHHOOOGGYYYYGGGGGGGGGGGOOOOOHHHHHOKKK",
    ".......KKKHHHOOOGGYYYGGGGGGGGGGGGGGOOOOOHKKK.",
    "........KKKHHHOOOOOGGGYYYGGGGGGGOOOOOHHHKKK..",
    ".........KKKHHHHOOOOOOOGGGGGOOOOOOOHHHHKKK...",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK....",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK.....",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK.......",
    "...............KKKKKKKHHHHHHHKKKKKKK.........",
    ".................KKKKKKKKKKKKKKKKK...........",
    ".....................KKKKKKKKK..............."
  ] };

  const gloss = { x: -2, y: -2, rows: [
    ".WWW.",
    ".WWW.",
    "WWWWW",
    ".WWW.",
    ".WWW."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = Math.sin(t * Math.PI / 32);
    const body = [moon0, moon1, moon2, moon3, moon4][2 + Math.round(phase * 2)];
    paint(body);
    if (t && t < 35) {
      const a = (1.36 - t / 30) * Math.PI + phase * .11;
      const x = 24 + Math.round(19 * Math.cos(a));
      const y = 24 + Math.round(20 * Math.sin(a));
      const k = pulse(t, 0, 9, 20, 35);
      gloss.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const u = x + gloss.x + i, v = y + gloss.y + j;
          const c = body.rows[v - body.y]?.[u - body.x];
          if (c && c !== "." && c !== "K" && row[i] !== "." && Math.abs(i - 2) + Math.abs(j - 2) <= Math.round(k * 3)) dot(u, v, "W");
        }
      });
    }
    return canvas;
  };
})();
return moon_16bit;
},
function(){
const cloud_16bit = (() => {
  // 雲　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#24203f", B: "#40537f", S: "#6588bb", A: "#90b9eb",
    C: "#c7e0f9", W: "#fffffc"
  };

  const bank = { x: -2, y: 8, rows: [
    "...........................................KKKKKKK.........",
    ".........................................KKKKKKKKKKK.......",
    ".........KKKKKKK.......................KKKKKBBBBBKKKKK.....",
    ".......KKKKKKKKKKK....................KKKKBBSSSSSBBKKKK....",
    ".....KKKKKBBBBBKKKKK.................KKKBBSSSSSSSSSBBKKK...",
    "....KKKKBBSSSSSBBKKKK...............KKKBSSSSSSSSSSSSSBKKK..",
    "...KKKBSSSSSSSSSSSBKKKKKKKKKKKKKKKKKKKBSSSSSSSSSSSSSSSBKK..",
    "..KKKBSSSSSSSSSSSSSBKKKKKKKKKKKKKKKKKKSSSSSSSSSSSSSSSSSKKK.",
    "..KKBSSSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSSSSBKK.",
    ".KKKSSSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSSSSKK.",
    ".KKSSSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSSSKKK",
    "KKKSSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSSSKK",
    "KKBSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSSKK",
    "KKSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSSKK",
    "KKSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSSSSKK",
    "KKSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSKK",
    "KKBSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSKKK",
    "KKKSSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSSKK.",
    ".KKSSSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSSBKK.",
    ".KKKSSSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSSSKKK.",
    "..KKBSSSSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSSSSBKK..",
    "..KKKBSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBKKK..",
    "...KKKBSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBKKK...",
    "....KKKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKKK....",
    ".....KKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK.....",
    ".......KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const leftPuff = { x: -2, y: 5, rows: [
    "..........KKKKKKKK...........",
    ".......KKKKKKKKKKKKKK........",
    "......KKKKKWWWWWCKKKKKK......",
    ".....KKKWWWWWWWWWWWCKKKK.....",
    "....KKKWWWWWWWWWWWWWCAKKK....",
    "...KKKWWWWWWWWWWWWWWWCCKKK...",
    "..KKKWWWWWWWWWWWWWWWWWCCKKK..",
    "..KKWWWWWWWWWWWWWWWWWWWCAKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWCCKKK.",
    ".KKAWWWWWWWWWWWWWWWWWWWCCAKK.",
    "KKKWWWWWWWWWWWWWWWWWWWWWCCKKK",
    "KKAWWWWWWWWWWWWWWWWWWWWWCCAKK",
    "KKAWWWWWWWWWWWWWWWWWWWWWCCAKK",
    "KKACWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKACWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKAAWWWWWWWW................K",
    "KKBACWWWWWWW................K",
    "KKKAACWWWWWW................K",
    ".KKBACCWWWWW.................",
    ".KKBA........................",
    ".KKKB........................",
    "..KKB........................",
    "..KKK........................",
    "...KK........................",
    "....K........................"
  ] };

  const mainPuff = { x: 10, y: -2, rows: [
    ".............KKKKKKKK..............",
    "..........KKKKKKKKKKKKKKK..........",
    "........KKKKKKWWWWWCKKKKKKK........",
    "......KKKKKWWWWWWWWWWWCCKKKK.......",
    ".....KKKKWWWWWWWWWWWWWWWCCKKKK.....",
    "....KKKWWWWWWWWWWWWWWWWWWWCKKKK....",
    "...KKKWWWWWWWWWWWWWWWWWWWWWCCKKK...",
    "..KKKWWWWWWWWWWWWWWWWWWWWWWWCCKK...",
    "..KKWWWWWWWWWWWWWWWWWWWWWWWWWCKKK..",
    ".KKKWWWWWWWWWWWWWWWWWWWWWWWWWCCKKK.",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.",
    ".KKWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK.",
    "KKAAWWWWWWWWWWWWWWWWWWWWWWWWWWCCKKK",
    "KKAACCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KKAACCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KAAACCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KAACCCWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    ".AACC..............WWWWWWWWWWWWCCKK",
    "...CC..............WWWWWWWWWWWCCAKK",
    "...................WWWWWWWWWWWCCSKK"
  ] };

  const rightPuff = { x: 31, y: 8, rows: [
    "........KKKKKKKK..........",
    ".....KKKKKKKKKKKKKK.......",
    "....KKKKKWWWWWAKKKKK......",
    "..KKKKCWWWWWWWWWCAKKKK....",
    ".KKKKAAWWWWWWWWWWCAKKKK...",
    ".KKCAAAWWWWWWWWWWWCCSKKK..",
    "KKAAACCWWWWWWWWWWWWCASKK..",
    "KAAACCCWWWWWWWWWWWWCCAKKK.",
    ".ACCCC.....WWWWWWWWWCASKK.",
    ".CCCC......WWWWWWWWWCCSKKK",
    ".CC........WWWWWWWWWCCASKK",
    "...........WWWWWWWWCCCASKK",
    "...........WWWWWWWWCCAASKK",
    "...........WWWWWWWCCCASSKK",
    "...........WWWWWWCCCAASSKK"
  ] };

  const light = { x: 3, y: 9, rows: [
    "..............WWW...........................",
    "............WWWWWWW.........................",
    "...........WWWWWWWWW........................",
    "...........WWWWWWWWWWWWWW...................",
    "..........WWWWWWWWWWWWWWWWW.................",
    "..........WWWWWWWWWWWWWWWWWW................",
    "......WWWWWWWWWWWWWWWWWWWWWWWWW..WWWWW......",
    "...WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW...",
    "..WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW..",
    ".WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "CWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.",
    ".CWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW..",
    "..CWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWW...",
    "...CCCWWWWWWWWWWWWWWWWWCWWCCCWWCCWWWWW......",
    "......CCWWWWWWWWWWWWWCCCCCCCCCCCC...........",
    ".......CCCCCWWWWWCCCCCCCCCCAACC.............",
    "........CCCCCCCCCCCCCCCAAAA.................",
    "............CCCCC...AAA....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const rise = delay => Math.round(1.6 * Math.sin(phase - delay));
    paint(bank);
    paint(leftPuff, 0, rise(0));
    paint(mainPuff, 0, rise(1.5));
    paint(rightPuff, 0, rise(3));
    paint(light, 0, Math.round(Math.sin(phase - .6)));
    return canvas;
  };
})();
return cloud_16bit;
},
function(){
const raindrop_16bit = (() => {
  // 水滴　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1c41", B: "#204080", A: "#529de6", C: "#bffbff",
    W: "#fffefd", b: "#1663cb", c: "#1a99f2", d: "#46caff",
    n: "#8eeaff"
  };

  const drop = { x: -2, y: -2, rows: [
    "...................KKKKK...................",
    "..................KKKKKKK..................",
    ".................KKKBBBKKK.................",
    ".................KKBBABBKK.................",
    "................KKKBAdABKKK................",
    "...............KKKBBcdcBBKKK...............",
    "...............KKBBAdndABBKKK..............",
    "..............KKKBAcnndcABBKK..............",
    ".............KKKBAAdnnndbABKKK.............",
    ".............KKBBAcnnnndcABBKKK............",
    "............KKKBAbnnnnnddbABBKK............",
    "...........KKKBAAcnnnnnddcbABKKK...........",
    "..........KKKBAAcnnnnndddcbABBKKK..........",
    "..........KKBAAcnnnnnnddddcbABBKK..........",
    ".........KKKBAbnnnnnndddddcbbABKKK.........",
    "........KKKBAAdnnnnnnddddddcbAABKKK........",
    ".......KKKBAnnnnnnnnnddddddcbbABBKKK.......",
    "......KKKBdnnnnnnnnnnndddddddbbABBKK.......",
    "......KKBdnnnnnnnnnnnnndddddddbbABKKK......",
    ".....KKKdnnnnnnnnnnnnnnndddddddbAABKKK.....",
    "....KKKdnnnnnnnnnnnnnnnnndddddddbAABKKK....",
    "....KKBdnnnnnnnnnnnnnnnnndddddddcbAABKK....",
    "...KKKddnnnnnnnnnnnnnnnnnddddddddcAABKKK...",
    "...KKBdnnnnnnnnnnnnnnnnnnndddddddcbAABKK...",
    "..KKKAdnnnnnnnnnnnnnnnnnnndddddddccbAAKKK..",
    "..KKBddnnnnnnnnnnnnnnnnnnnddddddddcbAABKK..",
    ".KKKAddnnnnnnnnnnnnnnnnnnnddddddddccbAAKKK.",
    ".KKBAddnnnnnnnnnnnnnnnnnnnddddddddccbbABKK.",
    ".KKBAdddnnnnnnnnnnnnnnnnndddddddddccbbABKK.",
    ".KKBcdddnnnnnnnnnnnnnnnnndddddddddcccbABKKK",
    "KKKAccddnnnnnnnnnnnnnnnnndddddddCCCccbbABKK",
    "KKBAccdddnnnnnnnnnnnnnnnddddddddCCCccbbABKK",
    "KKBAccddddnnnnnnnnnnnnndddddddddCCCccbbABKK",
    "KKBAcccddddnnnnnnnnnnnddddddddddcccCcbbABKK",
    "KKBAbccdddddnnnnnnnnndddddddddddccCCbbbABKK",
    "KKBBbcccdddddddnnndddddddddddddccCCCbbbBBKK",
    "KKKBAccccdddddddddddddddddddddccCCCCbbABKKK",
    ".KKBAbccccdddddddddddddddddddcccCdCbbbABKK.",
    ".KKBAbccccccdddddddddddddddccccCddCbbbABKK.",
    ".KKBBbbcccccccdddddddddddcccccCddCCbbbBBKK.",
    ".KKKBAbccccccccccdddddcccccccCdddCbbbABKKK.",
    "..KKBBAbcccccccccccccccccccCddddCbbbABBKK..",
    "..KKKBBbbcccccdddddccccccCddddCCCbbbBBKKK..",
    "...KKBBAbbbccccddddddddddddddCCCbbbABBKK...",
    "...KKKBBAbbbccccCddddddddddCCCCbbbABBKKK...",
    "....KKKBBBbbbbccccCdddddCCCCCCbbbBBBKKK....",
    ".....KKKBBBbbbbbbbccCCCCCCbbbbbbBBBKKK.....",
    "......KKKBBBBbbbbbbbbbbbbbbbbbBBBBKKK......",
    ".......KKKKBBBBbbbbbbbbbbbbbBBBBKKKK.......",
    "........KKKKBBBBBBBbbbbbBBBBBBBKKKK........",
    "..........KKKKKBBBBBBBBBBBBBKKKKK..........",
    "...........KKKKKKKKBBBBBKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKK..............",
    "..................KKKKKKK.................."
  ] };

  const reflection = { x: 6, y: 12, rows: [
    "..........WWW...........",
    ".........WWWW...........",
    "........WWWWW...........",
    ".......WWWWWW...........",
    "......WWWWWWW...........",
    ".....WWWWWWW............",
    "....WWWWWWW.............",
    "...WWWWWWW..............",
    "...WWWWWW...............",
    "..WWWWWWW...............",
    "..WWWWWW................",
    "..WWWWWW................",
    ".WWWWWW.................",
    ".WWWWWW.................",
    "..WWWW..................",
    "...W....................",
    "........................",
    "........................",
    "..W.....................",
    ".WWW....................",
    "WWWWW...................",
    ".WWW....................",
    "..W.....................",
    "........................",
    "........................",
    "........................",
    "......................WW",
    "....................WWWW",
    "...................WWWW.",
    "...................WW..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const t = frame % 44;
    const press = pulse(t, 5, 10, 11, 16) - .46 * pulse(t, 12, 17, 18, 24) + .2 * pulse(t, 21, 25, 26, 30);
    const lag = pulse(t, 7, 12, 13, 18) - .5 * pulse(t, 14, 19, 20, 26);
    stretch(drop, 19, 49, 1 + press * .09, 1 - press * .095);
    stretch(reflection, 19, 49, 1 + lag * .07, 1 - lag * .1, Math.round(Math.sin(t * Math.PI / 22)));
    return canvas;
  };
})();
return raindrop_16bit;
},
function(){
const lightning_16bit = (() => {
  // 稲妻　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#31162a", W: "#fffefd", H: "#983117", O: "#ef6813",
    G: "#ffa000", Y: "#ffdf16", F: "#fff587"
  };

  const flash = { x: -2, y: -2, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKK......................",
    "KKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    "KKHOOOOOOOOOOOOOOOOOOOHKKK....................",
    "KKKHGYYYYYYYYYYYYYYGGOOHKK....................",
    ".KKKHGFWWWWWWWWWYYYYGGOHKKK...................",
    "..KKHOYWWWWWWWWWYYYYGGOOHKKK..................",
    "..KKKHOFFFFFFFFFYYYYYGGOOHKK..................",
    "...KKKHGFFFFFFFFFYYYYYGGOHKKK.................",
    "....KKKHYFFFFFFFFYYYYYGGOOHKKK................",
    ".....KKKHYFFFFFFFFYYYYYGGOOHKK................",
    "......KKKHFFFFFFFFFYYYYYGGOHKKK...............",
    ".......KKHYFFFFFFFFYYYYYGGOOHKKK..............",
    ".......KKKHYFFFFFFFFYYYYYGGOHHKK..............",
    "........KKKHYFFFFFFFYYYYYGGGOHKKK.............",
    ".........KKKYFFFFFFFFYYYYYGGOOHKKK............",
    "..........KKKYFFYYYYYYYYYYYGGOHHKK............",
    "...........KKHYFYYYYYYYYYYYGGGOHKKK...........",
    "...........KKKHYFYYYYYYYYYYYGGOOHKKK..........",
    "............KKKYFFYGGGGGGGGGGGGOHHKK..........",
    ".............KKKYFYGGOOOOOOOOOOOOHKKK.........",
    "..............KKKYFYGOOHHHHHHHHHHHHKK.........",
    "...............KKYYFYGOHHKKKKKKKKKKKK.........",
    "...............KKKYFYGGOHKKKKKKKKKKK..........",
    "................KKKYFYGOOHKKK.................",
    ".................KKYYYGGOHHKK.................",
    ".................KKKYYYGGOHKKK................",
    "..................KKKYYYGOOHKK................",
    ".............KKKKKKKKYYYOGOHKKK...............",
    "............KKKKKKKKKKYYYGOOHKKK..............",
    "............KKHHHHHHHHHYYYGOHHKK..............",
    "............KKKHOOOOOOOYYYOGOHKKK.............",
    ".............KKKHGYYYYYYYYYGGOHKKK............",
    "..............KKKKGYYYYYYYYGGOHHKK............",
    "...............KKKKGGYYYYYYYGGOHKKK...........",
    ".................KKKHGYYYYYYYGOOHKK...........",
    "..................KKKHGYYYYYYGGOHKKK..........",
    "...................KKKKGGYYYYYGGOHKKK.........",
    "....................KKKKHGYYYYYGOOHKK.........",
    "......................KKKHGGYYYGGOHKKK........",
    ".......................KKKHGGYYYGGOHKKK.......",
    "........................KKKKOGYYGGOOHKK.......",
    ".........................KKKKHGGYGGOHKKK......",
    "...........................KKKHGGGGOOHKK......",
    "............................KKKKOGGGOHKKK.....",
    ".............................KKKKOGGGOHKKK....",
    "...............................KKKHGGOOHKK....",
    "................................KKKHOGOHKKK...",
    ".................................KKKKOOOHKKK..",
    "..................................KKKKOOOHKK..",
    "....................................KKKHOHKKK.",
    ".....................................KKKHOHKK.",
    "......................................KKKKHKKK",
    ".......................................KKKKHKK",
    ".........................................KKKKK",
    "..........................................KKK."
  ] };

  const core = { x: 5, y: 3, rows: [
    "WWWWWWWWWW............",
    ".WWWWWWWWWW...........",
    ".WWWWWWWWWW...........",
    "..WWWWWWWWWW..........",
    "...WWWWWWWWWW.........",
    "...WWWWWWWWWW.........",
    "....WWWWWWWWWW........",
    "....WWWWWWWWWWW.......",
    ".....WWWWWWWWWW.......",
    "......WWWWWWWWWW......",
    "......WW..............",
    ".......W..............",
    "........W.............",
    "........WW............",
    ".........W............",
    "..........W...........",
    "..........WW..........",
    "...........W..........",
    "............W.........",
    "............WW........",
    ".............WW.......",
    ".............WW.......",
    "..............WW......",
    "...............WW.....",
    "...............WW.....",
    "............WWWWWW....",
    ".............WWWWWW...",
    "...............WWWW...",
    "................WWWW..",
    "..................WWW.",
    "...................WW.",
    ".....................W"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(flash);
    const wave = t < 12 ? t : (t >= 16 && t < 26 ? t - 16 : -1);
    if (wave >= 0) {
      core.rows.forEach((row, j) => {
        const y = core.y + j;
        const d = wave * 6 - y;
        if (d >= -5 && d < 23) {
          for (let i = 0; i < row.length; i++) {
            if (row[i] !== ".") dot(core.x + i, y, d < 15 ? "W" : "F");
          }
        }
      });
    }
    return canvas;
  };
})();
return lightning_16bit;
},
function(){
const leaf_16bit = (() => {
  // 葉っぱ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#cafa6e", F: "#eaffa3", V: "#113b29",
    N: "#137635", U: "#39b941", L: "#91de40"
  };

  const blade = { x: -2, y: -2, rows: [
    ".................................................KKK.",
    "...............................................KKKKKK",
    ".............................................KKKKKVKK",
    "............................................KKKKVVVKK",
    "..........................................KKKKVVVNVKK",
    "........................................KKKKKVVNUNVKK",
    "....................................KKKKKKKVVVUUUNVKK",
    ".............................KKKKKKKKKKKKVVVUULUNNVKK",
    "........................KKKKKKKKKKKKKVVVVVUULLUUNNVKK",
    "......................KKKKKKKKVVVVVVVVNNUULLLULUNNKKK",
    "....................KKKKKVVVVVVNNNNNUUUULLLLULUNNVKK.",
    "..................KKKKKVVVNNNNNNUUUUUULLLLLULUUNNVKK.",
    ".................KKKKVVVNNNUUUUUUULLLLLLLLULUNNNNVKK.",
    "................KKKVVNNNUUUUUULLLLLLLLLLLULUNNNNNVKK.",
    "..............KKKKVNNNUUUULLLLLLLLLLLLLLULNNNUNNNVKK.",
    ".............KKKKVNNUUULLLLLLLLLLLLLLLLULNNNNNNNNVKK.",
    "............KKKVVNUUULLLLLLLLUNNLLLLLLUYNNNNUNNNNVKK.",
    "...........KKKVNUUULLLLLLLLLLUNNLLLLUYYNNNNNUNNNNKKK.",
    "..........KKKVNUULLLLLLLYYLLLUNNLUUUYUNNNNNNNNNNVKK..",
    ".........KKKVNUULLLLLLYYYYLLLUNNUUUYUNNNNNNUNNNNVKK..",
    ".........KKVNNULLLLLYYYYYLLLUUNNUYYUUNNNNNNUNNNNVKK..",
    "........KKKVNUULLLFFFYYLLLLUUUNNYUUUNNNNNNUNNNNNKKK..",
    "........KKVNUULLLYFFFLLLLLUUUNVYUUUNNNNNNNUNNNNVKK...",
    ".......KKKVUULLLLYYNLLLLUUUUUYYUUUNNNNNNNUNNNNNVKK...",
    ".......KKVNULLLLYYYNLLLUUUUUYUUUUNNLLLLLLUNNNNNVKK...",
    "......KKKVUULLLYYYUNLLUUUUYYUUUULLLNNNNUUNNNNNNKKK...",
    "......KKVNULLLLYYUUNLUUUUYYYUUUNNNNNNNNNNNNNNNVKK....",
    "......KKVNLLLLYYYUUNLUUUYYYUUUNNNNNNNNNNNNNNNNVKK....",
    ".....KKKVULLLLYYLUUNUUVYYYUUVNNNNNNUUUUUNNNNNNVKK....",
    ".....KKVNULLLLLLLUUNNVYYYUUVNNNNUUUUUUUNNNNNNVKKK....",
    ".....KKVNULLYYLLUUUNYYYYUUVNNUUUUUUUUUNNNNNNNVKK.....",
    ".....KKVNULLYYLLUUUYYYYUUVNUUUUUUUUUUNNNNNNNVKKK.....",
    "....KKKVUULLLLLLUUYYYUUUVNUUUUUUUUUUNNNNNNNNVKK......",
    "....KKVNULLLLLLLVYYYUUVVNUUUUUUUUUNNNNNNNNNVKKK......",
    "....KKVNULLLLLLVYYYUUVVLLLLLLLLUUNNNNNNNNNNVKK.......",
    "....KKVNULLLLLVYYYUUVVNUUUUUUUUUUUUUNNNNNNVKKK.......",
    "....KKVNULLLLVLYYUUVVVVUUUUUUUUUUUUNNNNNNVKKK........",
    "....KKVNULLUVLLLUUVNNUUVVVVVVVVUUUNNNNNNVKKK.........",
    "....KKVNUUUVLLLUUVNNUUUUUUUUUUUUNNNNNNVVKKK..........",
    "....KKVNUUULLLUUVNNUUUUUUUUUUUNNNNNNNVVKKK...........",
    "....KKVNUUVLLUUVNNNNNNNUUUUUNNNNNNNNVKKKK............",
    "....KKVNNVLLLUUUUUNNNNNNNNNNNNNNNNVVKKKK.............",
    "....KKVVVLLLUNNNNNNNNNNNNNNNNNNNVVVKKK...............",
    "....KKKVLLLUUNNNNNNNNNNNNNNNNNVVVKKKK................",
    "...KKKVLLLUUVNNNNNNNNNNNNNNVVVKKKKKK.................",
    "...KKVLLLUUKKVVVVVVVVVVVVVVKKKKKKK...................",
    "..KKKVLLUUKKKKKKKKKKKKKKKKKKKKK......................",
    ".KKKVLLLUVKKKKKKKKKKKKKKKKKK.........................",
    "KKKVLLLUVKKK.........................................",
    "KKVLLLUVKKK..........................................",
    "KKKLLUVKKK...........................................",
    ".KKKVVVKK............................................",
    "..KKKVKKK............................................",
    "...KKKKK.............................................",
    "....KKK.............................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    const wind = Math.sin(phase);
    for (let y = -7; y <= 54; y++) {
      for (let x = -6; x <= 54; x++) {
        const u = x - Math.round((47 - y) * wind * .046);
        const v = y - Math.round((u - 2) * wind * .04 + Math.max(0, u - 30) * .1 * Math.sin(phase - 1.1));
        const c = blade.rows[v - blade.y]?.[u - blade.x];
        if (c) dot(x, y, c);
      }
    }
    return canvas;
  };
})();
return leaf_16bit;
},
function(){
const clover_16bit = (() => {
  // クローバー　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#bdfd89", F: "#f3ffcb", V: "#144627",
    N: "#107832", U: "#31bd45", L: "#7ce44c"
  };

  const stem = { x: 8, y: 19, rows: [
    "..................KK.",
    "...............KKKVVK",
    "..............KVVVVVK",
    "..............KVUVVVK",
    "..............KVUUUVK",
    "..............KVUUUVK",
    "..............KVUUUVK",
    "..............KVUUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUVK",
    "...............KVUUK.",
    "..............KVUUVK.",
    "..............KVUUVK.",
    "..............KVUUVK.",
    "..............KVUUVK.",
    ".............KVLUVK..",
    ".............KLUUVK..",
    "............KVLUUVK..",
    "...........KVLUUVK...",
    "...........KULUUVK...",
    "..........KVLUUVK....",
    ".........KVLUUVK.....",
    "........KVLUUUVK.....",
    "......KKVLUUUVK......",
    ".....KVLLUUUVK.......",
    "....KVLUUUUUK........",
    "..KKVLUUUUUVK........",
    ".KVVLUUUUUVK.........",
    "KVVLUUUUVKK..........",
    ".KVVUUVKK............",
    "..KVVKK..............",
    "...KK................"
  ] };

  const heart0 = { x: -1, y: -1, rows: [
    ".............KKKKKK........",
    "............KVVVVVVK.......",
    "..........KKVNNNNNNVKK.....",
    ".........KVVNNNUUNNNNVK....",
    "........KVVNNUYYLUUUNNVK...",
    "........KVNUUFFFLLLUUNVK...",
    "........KVNUYFFFLLLLUUNVK..",
    ".....KKKVVUYYYLLLLLLUUNVK..",
    "...KKVVVVNUYYLLLLLLYLUUNVK.",
    "..KVVVVNNUULLLLLLYYYLUUNVK.",
    "..KVNNNUULLLLLLYYYYYYUUNVK.",
    ".KVNUULLLLLULYYYYYYYYUUNVK.",
    ".KVNUYYYLLLLUUYYYYYYUUUNVK.",
    "KVNNUYYYLLLYYUUUYYLUUUUNVK.",
    "KVNULLLLLLLYYYVUULLLUUUNVK.",
    "KVNUULLLLLYYYYUVUULLUUUNVK.",
    ".KNNUULLLYYYYYUUVUULLUUNNVK",
    ".KNNNUULUYYYYUUUUVUULUUNNVK",
    ".KVNNNUUYYYYYUUUUUVVUUUNNVK",
    "..KVNNNNUUYYUUUUUUUUVUUNNVK",
    "...KVNNNNNUUUUUUUUUUUVUNNVK",
    "....KVVNNNNNNNNNNUUUUUVUNVK",
    ".....KKVVVNNNNNNNNNNNNNVNVK",
    ".......KKKVVVVVVVVVVVVVVVVK",
    "..........KKKKKKKKKKKKKKKK."
  ] };

  const heart1 = { x: 23, y: -1, rows: [
    "........KKKKKK.............",
    ".......KVVVVVVK............",
    ".....KKVNNNNNNVKK..........",
    "....KVNNNNUUNNNVVK.........",
    "...KVNNUUULYYUNNVVK........",
    "...KVNUULLLYYYUUNVK........",
    "..KVNUULLLLYYYYUNVK........",
    "..KVNUULLLLLLYYYUVVKKK.....",
    ".KVNUULYLLLLLLYYUNVVVVKK...",
    ".KVNUULYYYLLLLLLUUNNVVVVK..",
    ".KVNUUYYYYYYLLLLLLUUNNNVK..",
    ".KVNUUYYYYYYYYLULLLLLUUNVK.",
    ".KVNUUUYYYYYYUULLLLYYYUNVK.",
    ".KVNUUUULYYUUUYYLLLYYYUNNVK",
    ".KVNUUULLLUUVYYYLLLLLLLUNVK",
    ".KVNUUULLUUVUYYYYLLLLLUUNVK",
    "KVNNUULLUUVUUYYYYYLLLUUNNK.",
    "KVNNUULUUVUUUUYYYYULUUNNNK.",
    "KVNNUUUVVUUUUUYYYYYUUNNNVK.",
    "KVNNUUVUUUUUUUUYYUUNNNNVK..",
    "KVNNUVUUUUUUUUUUUNNNNNVK...",
    "KVNUVUUUUUNNNNNNNNNNVVK....",
    "KVNVNNNNNNNNNNNNNVVVKK.....",
    "KVVVVVVVVVVVVVVVVKKK.......",
    ".KKKKKKKKKKKKKKKK.........."
  ] };

  const heart2 = { x: 23, y: 21, rows: [
    ".KKKKKKKKKKKKKKKK..........",
    "KVVVVVVVVVVVVVVVVKKK.......",
    "KVNVNNNNNNNNNNNNNVVVKK.....",
    "KVNUVUUUUUNNNNNNNNNNVVK....",
    "KVNNUVUUUUUUUUUUUNNNNNVK...",
    "KVNNUUVUUUUUUUUYYUUNNNNVK..",
    "KVNNUUUVVUUUUUYYYYYUUNNNVK.",
    "KVNNUULUUVUUUUYYYYULUUNNNK.",
    "KVNNUULLUUVUUYYYYYLLLUUNNK.",
    ".KVNUUULLUUVUYYYYLLLLLUUNVK",
    ".KVNUUULLLUUVYYYLLLLLLLUNVK",
    ".KVNUUUULYYUUUYYLLLYYYUNNVK",
    ".KVNUUUYYYYYYUULLLLYYYUNVK.",
    ".KVNUUYYYYYYYYLULLLLLUUNVK.",
    ".KVNUUYYYYYYLLLLLLUUNNNVK..",
    ".KVNUULYYYLLLLLLUUNNVVVVK..",
    ".KVNUULYLLLLLLYYUNVVVVKK...",
    "..KVNUULLLLLLYYYUVVKKK.....",
    "..KVNUULLLLYYYYUNVK........",
    "...KVNUULLLYYYUUNVK........",
    "...KVNNUUULYYUNNVVK........",
    "....KVNNNNUUNNNVVK.........",
    ".....KKVNNNNNNVKK..........",
    ".......KVVVVVVK............",
    "........KKKKKK............."
  ] };

  const heart3 = { x: -1, y: 21, rows: [
    "..........KKKKKKKKKKKKKKKK.",
    ".......KKKVVVVVVVVVVVVVVVVK",
    ".....KKVVVNNNNNNNNNNNNNVNVK",
    "....KVVNNNNNNNNNNUUUUUVUNVK",
    "...KVNNNNNUUUUUUUUUUUVUNNVK",
    "..KVNNNNUUYYUUUUUUUUVUUNNVK",
    ".KVNNNUUYYYYYUUUUUVVUUUNNVK",
    ".KNNNUULUYYYYUUUUVUULUUNNVK",
    ".KNNUULLLYYYYYUUVUULLUUNNVK",
    "KVNUULLLLLYYYYUVUULLUUUNVK.",
    "KVNULLLLLLLYYYVUULLLUUUNVK.",
    "KVNNUYYYLLLYYUUUYYLUUUUNVK.",
    ".KVNUYYYLLLLUUYYYYYYUUUNVK.",
    ".KVNUULLLLLULYYYYYYYYUUNVK.",
    "..KVNNNUULLLLLLYYYYYYUUNVK.",
    "..KVVVVNNUULLLLLLYYYLUUNVK.",
    "...KKVVVVNUYYLLLLLLYLUUNVK.",
    ".....KKKVVUYYYLLLLLLUUNVK..",
    "........KVNUYFFFLLLLUUNVK..",
    "........KVNUUFFFLLLUUNVK...",
    "........KVVNNUYYLUUUNNVK...",
    ".........KVVNNNUUNNNNVK....",
    "..........KKVNNNNNNVKK.....",
    "............KVVVVVVK.......",
    ".............KKKKKK........"
  ] };

  const center = { x: 21, y: 19, rows: [
    "..UUU..",
    ".YYYUU.",
    "VYYYUUV",
    "VYYYUUV",
    "VVUUUVV",
    ".VVVVV.",
    "..VVV.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 56;
    const phase = t * Math.PI / 28;
    paint(stem);
    [heart0, heart1, heart2, heart3].forEach((part, i) => {
      const k = Math.sin(phase - i * 1.3);
      stretch(part, 24, 22, 1 + .042 * k, 1 + .07 * k);
    });
    paint(center);
    return canvas;
  };
})();
return clover_16bit;
},
function(){
const rose_16bit = (() => {
  // バラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#8c0f31", E: "#c31036", R: "#ff283b",
    P: "#ff7782", F: "#ffdcbe", V: "#103827", N: "#217731",
    U: "#53bb38", L: "#aced5d"
  };

  const stem = { x: 0, y: 20, rows: [
    "...................KKKKK...................",
    "..................KVVVVVK..................",
    "..................KVVVVVK..................",
    "..................KVVVVVK..................",
    "...................KVVVVK..................",
    "...................KNNNVK..................",
    "...................KNNNVK..................",
    "...................KNUNVVK...........KKKKK.",
    ".KKK...............KNUNVVK.....KKKKKKVVVVVK",
    "KVVVKKKKKKKKKK.....KNUNVVK...KKVVVVVVNNNVK.",
    "KVVNNNNVVVVVVVKK...KNUNNVK.KKVVVVNNNUUUVVK.",
    ".KVNNNNNNNNNNVVVKK.KNUNNVKKVVVVNULLUUUNVK..",
    ".KVVNVUUUULLUNNVVVK.KUNNVKVVVNNLLUUUUNVVK..",
    "..KVNNVVUUUULLLNNVVKKUNNVKVVNLLUUUVVNVVK...",
    "..KVNNNNVUUUUUULLVVKKUNNVVVNUUUUVVNNNVVK...",
    "...KVNNNNVVUUUUUUNVVKUNNVVVUUVVVNNNNVVK....",
    "...KVNNNNNNVUUUUUUVVKNNVVVUVVNNNNNNVVK.....",
    "....KVNNNNNNVUUUUUVVKNNVVVVNNNNNNNVKK......",
    ".....KVNNNNNNVVUUUNVVVVVVVVVNNNNVVK........",
    "......KVVNNNNNNVUUUVVVNNVVVVVVVVKK.........",
    ".......KVVNNNNNNVVUVVVNNKKKKKKKK...........",
    "........KVVVVNNNNNVNVVNNK..................",
    ".........KKVVVVVVNNNVVNVK..................",
    "...........KKKKVVVVVVVNVK..................",
    "...............KKKKKVNNVK..................",
    "..................KVVNNVK..................",
    "..................KVUUNVK..................",
    "..................KVUUVK...................",
    ".................KVUUUVK...................",
    ".................KVUUVK....................",
    "................KVUUUVK....................",
    "................KVUUVK.....................",
    ".................KKVVK.....................",
    "...................KK......................"
  ] };

  const back = { x: 0, y: -2, rows: [
    ".................KKKKKKKKKKK...............",
    "...............KKKKKKKKKKKKKKK.............",
    ".............KKKKKMMMMMMMMMKKKKK...........",
    ".........KKKKKKKMMMMEEEEMMMMMKKKKKK........",
    "....KKKKKKKKKKMMMMMEEPPPPPPPMMMKKKKKKKK....",
    "...KKKKKKKMMMMMMMEEPPPPPPPPPEEMMMMKKKKKK...",
    "..KKKMMMMMMMMEEEEMMMMMMMMMMRRRREMMMMMMKKK..",
    "..KKMMMMEEEERRRMMMRRRRRRRRMMMRRRRREEEEMKK..",
    ".KKKMMMERRRRRMMMRPPPPPPRRRRRRMMRRRRREEMKKK.",
    "KKKMMERRRRRMMMRFFFPPPPPEERRRRRRMMRRREEEMKK.",
    "KKMMEERRRRRMMRPFFFEEEMMMEERRRRRMMRRRREEMKKK",
    "KKMMEERRRRMMRPPPPEEMMMMMMMMERRRRMMRRREEMMKK",
    "KKMMERRRRRMMPPPEEMMMMMMMMMMMERRRMMRRRREMMKK",
    "KKKMERRRRRMRPPEEMMMPPPMMMMMMERRRMMRRRREEMKK",
    ".KKMERRRRMMREEEEEEEPPPPPMMMEERRRRMRRREEEMKK",
    ".KKMMERRRMRRREEEEEEEEPPPPPEERRRRRMMREEEMMKK",
    ".KKKMEEERRMMMREEEEEEEEEPPEEERRRRMMMREEEMKKK",
    "..KKKMEEERRRMMMMMEEEEEEEEEEERRRMMMREEEMMKK.",
    "...KKMMEEEERRRMMMMMMMEEEEERRRMMMMREEEEMMKK.",
    "..KKKKMMEEEERRRRMMMMMMMMMRRRMMMMEEEEEMMMKK.",
    ".KKKKKKMEEEEEERRRRRRMMMMMMMMMMMEEEEEEMMMKK.",
    ".KKVVVVVMEEEEEEERRRRRRRRRRMMMMEEEEEEMMMKKK.",
    ".KKKVVVVMMEEEEEEERRRRRRREEEEEEEEEEEEMMKKK..",
    "..KKKVVVVMEEEEEEEEERREEEEEEEEEEEEEEMMMKK...",
    "...KKKVVVVMEEEEEEEEEEEEEEEEEEEEEEMMMMKKK...",
    "....KKKVVVVMMEEEEEEEEEEEEEEEEEMMMMMMKKK....",
    ".....KKKVVVMMMMMMEEEEEEEEEEEMMMMMMVKKK.....",
    "......KKKVVVMMMMMMMMMEEEEMMMMMMMVVKKK......",
    ".......KKKKVVVVUMMMMMMMMMMMMMMVVVKKK.......",
    "........KKKKKVVVUUUUUVVMMMMMNVVVKKK........",
    "..........KKKKKVVVUUUVVVVNNVVVKKKK.........",
    "............KKKKKVVUUUVVVNVVKKKKK..........",
    "..............KKKKKVVUVVVVKKKKK............",
    "................KKKVVVVVVKKKK..............",
    ".................KKKVVVVKKK................",
    "..................KKVVVVKK.................",
    "..................KKKVVVKK.................",
    "...................KKVVKKK.................",
    "...................KKKVKK..................",
    "....................KKKKK..................",
    ".....................KKK..................."
  ] };

  const rightPetal0 = { x: 15, y: 7, rows: [
    "....................KKKKKKKK.",
    "...................KMMMMMMMMK",
    "..................KMMEEEERRMK",
    ".................KMMEEPPRRRMK",
    ".................KMEEPPPRRMMK",
    "................KMMEPPPRRRMMK",
    "..............KKMMEPPPRRREMK.",
    "............KKMMMEPPPRRRREMK.",
    ".........KKKMMMEPPPPRRRREMMK.",
    ".......KKMMMEEPPPPPRRRRREMMK.",
    "......KMMMERPPPPPRRRRRREMMK..",
    ".....KMMMERRPPPRRRRRRREEMMK..",
    "....KMMMERRRRRRRRRRRREEMMK...",
    "...KMMMERRRRRRRRRRRREEMMK....",
    "..KMMMERRRRRRRRRRRREEMMK.....",
    ".KMMMEEEERRRRRRRREEEEMMK.....",
    "KMMMEEEEEEERRREEEEEEMMK......",
    ".KMMMEEEEEEEEEEEEEEMMK.......",
    "..KKMMEEEEEEEEEEEMMKK........",
    "....KKMMEEEEEEEMMKK..........",
    "......KKMMMMMMMKK............",
    "........KKKKKKK.............."
  ] };

  const rightPetal1 = { x: 15, y: 7, rows: [
    ".....................KKKK.....",
    "....................KMMMMKKKK.",
    "...................KMMEEEMMMMK",
    "..................KMMEEEEERRMK",
    ".................KMMEEEPPRREMK",
    "................KMMEEPPPPRRMK.",
    "..............KKMMEEPPPPRREMK.",
    "............KKMMMEPPPPRRRRMMK.",
    ".........KKKMMMEPPPPPRRRREMMK.",
    ".......KKMMMEEPPPPPRRRRREMMK..",
    "......KMMMERPPPPPRRRRRRREMMK..",
    ".....KMMMERRPPPRRRRRRRREMMK...",
    "....KMMMERRRRRRRRRRRRREMMK....",
    "...KMMMERRRRRRRRRRRRREEMMK....",
    "..KMMMERRRRRRRRRRRREEEMMK.....",
    ".KMMMEEEERRRRRRRREEEEMMK......",
    "KMMMEEEEEEERRREEEEEEMMK.......",
    ".KMMMEEEEEEEEEEEEEEMMK........",
    "..KKMMEEEEEEEEEEEMMKK.........",
    "....KKMMEEEEEEEMMKK...........",
    "......KKMMMMMMMKK.............",
    "........KKKKKKK..............."
  ] };

  const rightPetal2 = { x: 15, y: 8, rows: [
    ".....................KKKKKKKK.",
    "....................KMMMMMMMMK",
    "...................KMMEEEERRMK",
    "..................KMMEEPPRRRMK",
    "..................KMEEPPPRRMMK",
    ".................KMMEPPPRRRMMK",
    "...............KKMMEPPPRRREMK.",
    "...........KKKKMMMEPPPRRRREMK.",
    "........KKKMMMMEPPPPPRRRREMMK.",
    "......KKMMMERPPPPPPPRRRRREMMK.",
    ".....KMMMMERRPPPPRRRRRRREMMK..",
    "....KMMMMRRRRRRRRRRRRRREMMK...",
    "..KKMMMERRRRRRRRRRRRRREMMK....",
    ".KMMMMERRRRRRRRRRRRREEEMMK....",
    "KMMMMEEEERRRRRRRRRREEEMMK.....",
    ".KMMEEEEEEERRRRREEEEEMMK......",
    "..KKMEEEEEEEEEEEEEEEMMK.......",
    "....KMEEEEEEEEEEEEMMKK........",
    ".....KMMEEEEEEEMMMKK..........",
    "......KKMMMMMMMMKK............",
    "........KKKKKKKK.............."
  ] };

  const rightPetal3 = { x: 15, y: 8, rows: [
    "......................KKKK.....",
    ".....................KMMMMKKKK.",
    "....................KMMMMMMMMMK",
    "...................KMMMEEEERRMK",
    "..................KMMMEEPPRREMK",
    ".................KMMMEPPPPRRMK.",
    "...............KKMMEEPPPPRREMK.",
    "...........KKKKMMMEPPPPRRRRMMK.",
    "........KKKMMMMEPPPPPPRRRREMMK.",
    "......KKMMMERPPPPPPPRRRRREMMK..",
    ".....KMMMEERRPPPPRRRRRRRREMMK..",
    "....KMMMEERRRRRRRRRRRRRREMMK...",
    "..KKMMMEERRRRRRRRRRRRRREMMK....",
    ".KMMMEEERRRRRRRRRRRRRREMMK.....",
    "KMMMEEEEERRRRRRRRRRREEMMK......",
    ".KMMMEEEEEERRRRREEEEEMMK.......",
    "..KKMMEEEEEEEEEEEEEEMMK........",
    "....KMMEEEEEEEEEEEMMMK.........",
    ".....KMMEEEEEEEMMMMKK..........",
    "......KKMMMMMMMMMKK............",
    "........KKKMMMMKK..............",
    "...........KKKK................"
  ] };

  const rightPetal4 = { x: 16, y: 9, rows: [
    "......................KKKK.....",
    ".....................KMMMMKKKK.",
    "....................KMMEEMMMMMK",
    "..................KKMMEPPRRRMMK",
    ".................KMMMEPPPRREMK.",
    "..............KKKMMEPPPPRRRMMK.",
    "..........KKKKMMMMEPPPPRRREMMK.",
    ".......KKKMMMMEEEPPPPRRRREMMK..",
    "......KMMMERRRPPPPPPRRRREEMMK..",
    ".....KMMMERRPPPPPPRRRRRREMMK...",
    "...KKMMMERRRPPPRRRRRRRREEMMK...",
    "..KMMMEERRRRRRRRRRRRRREEMMK....",
    ".KMMMEERRRRRRRRRRRRRREEMMK.....",
    "KMMMEEEERRRRRRRRRRREEEMMK......",
    ".KMMMEEEERRRRRRRREEEEMMK.......",
    "..KMMMEEEEERREEEEEEEMMK........",
    "...KMMEEEEEEEEEEEEEMMK.........",
    "....KKMEEEEEEEEEEMMKK..........",
    "......KMMMEEEEMMMKK............",
    ".......KKKMMMMMKK..............",
    "..........KKKKK................"
  ] };

  const leftPetal0 = { x: -1, y: 7, rows: [
    ".....KKK..........................",
    ".KKKKMMMKK........................",
    "KMMMMERRMMKK......................",
    "KMERRPPRRMMMK.....................",
    ".KEERPPFPRMMMK....................",
    ".KMERRPPFFPEMMK...................",
    ".KMEERRRPPFPEMMK..................",
    "..KMEERRRRPPPRMMKKKK..............",
    "..KMEERRRRRPPPRRRRMMKKKKK.........",
    "...KMEERRRRRPPPRRRRRREMMMKK.......",
    "...KMEERRRRRRPPPPPPRRRREMMMK......",
    "...KMMEERRRRRRPPPPPPPPPRREMMK.....",
    "....KMEEERRRRRRRRRPPPPPRRREEMKK...",
    "....KMMEEERRRRRRRRRRRRRRRRREEMMK..",
    ".....KMMEEEERRRRRRRRRRRRRRRREEMMK.",
    "......KMMEEEERRRRRRRRRRRRRRRREEMK.",
    ".......KMMEEEEERRRRRRRRRRREEEEEMMK",
    "........KKMEEEEEEERRRREEEEEEEEEEMK",
    "..........KMMEEEEEEEEEEEERRREEEMMK",
    "...........KKMMEEEEEEERRRRRREMMMK.",
    ".............KKMMEEEEERRRREMMMKK..",
    "...............KKMMMMMMMMMMMKK....",
    ".................KKKKKKKKKKK......"
  ] };

  const leftPetal1 = { x: -2, y: 8, rows: [
    ".....KKKK..........................",
    ".KKKKMMMMKK........................",
    "KMMMMERRMMMKK......................",
    "KMERRPPRREMMMK.....................",
    ".KMERPPFPRRMMMK....................",
    ".KMEERPPFFPRMMMK...................",
    "..KMERRRPPFPRRMMKKKKK..............",
    "..KMEERRRRPPPPRRRRMMMKKKKK.........",
    "...KMEERRRRPPPPPRRRRRREMMMKK.......",
    "...KMEEERRRRRPPPPPPPRRRREMMMK......",
    "....KMEERRRRRRRPPPPPPPPPRREMMK.....",
    "....KMEEERRRRRRRRRRPPPPPRRREEMKK...",
    ".....KMEEERRRRRRRRRRRRRRRRRREEMMK..",
    ".....KMMEEEERRRRRRRRRRRRRRRRREEMMK.",
    "......KMMEEEEERRRRRRRRRRRRRRRREEMK.",
    ".......KMMEEEEEERRRRRRRRRRREEEEEMMK",
    "........KMMEEEEEEEERRRREEEEEEEEEEMK",
    ".........KKMEEEEEEEEEEEEEERRREEEMMK",
    "...........KMMEEEEEEEEERRRRRREMMMK.",
    "............KKMMMMEEEEERRRREMMMKK..",
    "..............KKKKMMMMMMMMMMMKK....",
    "..................KKKKKKKKKKK......"
  ] };

  const leftPetal2 = { x: -2, y: 8, rows: [
    ".....KK............................",
    "...KKMMKK..........................",
    ".KKMMMERMKK........................",
    "KMMMERRRRMMKK......................",
    "KMERRPPFRRMMMK.....................",
    ".KMERPPPFFREMMK....................",
    ".KMERRRPPPFPEMMK...................",
    ".KMMERRRRPPPPRRRKKKKKKKKK..........",
    "..KMEERRRRRPPPRRRRRRREMMMKK........",
    "..KMMEERRRRRPPPRRRRRRRREMMMKK......",
    "...KMEERRRRRRPPPPPPPPPPRREMMMKK....",
    "...KMMEERRRRRRPPPPPPPPPRRREEMMMK...",
    "...KMMEEERRRRRRRRRRRRRRRRRRREMMMK..",
    "....KMMEEEERRRRRRRRRRRRRRRRRREMMMK.",
    "....KMMMEEEERRRRRRRRRRRRRRRRRREEMK.",
    ".....KMMMEEEEERRRRRRRRRRRRREEEEEEMK",
    "......KKMMMEEEEEERRRRRREEEEEEEEEMMK",
    "........KKMMEEEEEEEEEEEEEERRREEMMK.",
    "..........KKMMEEEEEEEEERRRRRRMMKK..",
    "............KKMMMMEEEEERRRREMMK....",
    "..............KKKKMMMMMMMMMMKK.....",
    "..................KKKKKKKKKK......."
  ] };

  const leftPetal3 = { x: -3, y: 9, rows: [
    "......KK............................",
    "...KKKMMKK..........................",
    ".KKMMMERMMKK........................",
    "KMMMEPPRREMMK.......................",
    ".KERRPPFPREMMKK.....................",
    ".KMERRPPFFPEEMMKK...................",
    "..KEERRRPPFPEEEMMKKKKKKKKK..........",
    "..KMEERRRRPPPPRREEEEEEEEMMKK........",
    "...KMERRRRRPPPPPRRRRRRREEEMMKK......",
    "...KMEERRRRRRPPPPPPPPPPPRREEMMKK....",
    "....KMEERRRRRRRPPPPPPPPPRRREEEMMK...",
    "....KMEEERRRRRRRRRRRRRRRRRRRREEMMK..",
    ".....KMEEERRRRRRRRRRRRRRRRRRRREEMMK.",
    ".....KMMEEEERRRRRRRRRRRRRRRRREEEEMK.",
    "......KMMEEEEERRRRRRRRRRRRREEEEEEEMK",
    ".......KKMEEEEEERRRRRRRRREEEEEEEEMMK",
    ".........KMMEEEEEEEERRREEEERRREEMMK.",
    "..........KMMEEEEEEEEEEERRRRRRMMKK..",
    "...........KKMMEEEEEEEEERRRREMMK....",
    ".............KKMMMMEEEEEEMMMMKK.....",
    "...............KKKKMMMMMMKKKK.......",
    "...................KKKKKK..........."
  ] };

  const leftPetal4 = { x: -4, y: 10, rows: [
    "......KKK............................",
    "...KKKMMMKK..........................",
    ".KKMMMERMMMKK........................",
    "KMMMEPPPRRMMMKK......................",
    ".KERRPPFFPPMMMMKK....................",
    ".KMERRRPPFFFPMMMMKKKKKKKKK...........",
    "..KMERRRRRPPPPRRRMMMMMMMMMKK.........",
    "..KMEERRRRRRPPPRRRRRRRREMMMMKK.......",
    "...KMEERRRRRRPPPRRRRPPPPRREEMMKK.....",
    "....KMEERRRRRRPPPPPPPPPPRRRREEEMKK...",
    "....KMMEERRRRRRPPPPPPRRRRRRRRREEMMK..",
    ".....KMEEERRRRRRRRRRRRRRRRRRRRREEMMK.",
    ".....KMMEEERRRRRRRRRRRRRRRRRRREEEMMK.",
    "......KMMEEEERRRRRRRRRRRRRRREEEEEEMMK",
    ".......KMMMEEEERRRRRRRRRRREEEEEEEMMK.",
    "........KKMMEEEEEEERRRRREEEERRREMKK..",
    "..........KKMMEEEEEEEEEEERRRRRRMK....",
    "............KKMMEEEEEEEEERRRRMKK.....",
    "..............KKMMMMEEEEMMMMKK.......",
    "................KKKKMMMMKKKK.........",
    "....................KKKK............."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const x = Math.round(1.5 * Math.sin(phase));
    const bloom = .5 - .5 * Math.cos(phase);
    bend(stem, (i, y) => x * (52 - y) / 25);
    paint(back, x);
    const pose = Math.round(bloom * 4);
    paint([rightPetal0, rightPetal1, rightPetal2, rightPetal3, rightPetal4][pose], x);
    paint([leftPetal0, leftPetal1, leftPetal2, leftPetal3, leftPetal4][pose], x);
    return canvas;
  };
})();
return rose_16bit;
},
function(){
const bamboo_16bit = (() => {
  // 竹　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#d5ff91", V: "#0e412b", N: "#187633",
    U: "#51aa2e", L: "#9add40"
  };

  const cane = { x: 17, y: -2, rows: [
    "......KKKKKKK......",
    "...KKKKKKKKKKKKK...",
    "..KKKKKLLLLLKKKKK..",
    ".KKKLLLNNNNNLLLKKK.",
    "KKKLLNNNNNNNNNLLKKK",
    "KKVVLLLNNNNNLLLVVKK",
    "KKKVVVVLLLLLVVVVKKK",
    ".KKVVVVVVVVVVVVVKK.",
    ".KKVNULVVVVVNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUNUNNNVKK.",
    ".KKVNULLLUNUNNNVKK.",
    ".KKVNULLLUNUNNNVKK.",
    ".KKVNULLLUNUNNNVKK.",
    ".KKVNULLLUNUNNNVKK.",
    "KKKULYYYYLUUUUUNKKK",
    "KKNULLLLLLUUUUUNNKK",
    "KKVNNNNNNNVVVVNNVKK",
    "KKKVVVVVVVVVVVVVKKK",
    ".KKVVVVVVVVVVVVVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNUYLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    ".KKVNULLLUUUNNNVKK.",
    "KKKULYYYYLUUUUUNKKK",
    "KKNULLLLLLUUUUUNNKK",
    "KKVVVVNNNNNNNNNNVKK",
    "KKKVVVVVVVVVVVVVKKK",
    ".KKVVVVVVVVVVVVVKK.",
    ".KKVNULLLUUNNNNVKK.",
    ".KKVNULLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNUYLLUUNNNNVKK.",
    ".KKVNULUUUNNNNNVKK.",
    ".KKVNUUUUUUUNNNVKK.",
    ".KKVUUUUUUUUUNNVKK.",
    ".KKVVUUUUUUUNNVVKK.",
    ".KKVVUUUUUNNVVVVKK.",
    ".KKKVVVUUUVVVVVKKK.",
    "..KKKKKVVVVVKKKKK..",
    "...KKKKKKKKKKKKK...",
    "......KKKKKKK......"
  ] };

  const branchEast = { x: 29, y: -2, rows: [
    "............K..............",
    "...........KVK.............",
    ".........KKVVK.............",
    "........KVVUVK.............",
    ".......KVVUUVK....KKKKK....",
    "......KVVUUUK..KKKVVVVVKKK.",
    "......KVVUUVK.KVVVVVLUUUVVK",
    ".....KVVUUUVKKVVVULLUUUVVK.",
    ".....KVUUUUVKVVVLLUUUUVKK..",
    "....KVVUUUVKKVLLUUUUVVK....",
    "....KVVUUUVKVUUUUVVVKK.....",
    "....KVVUUVLVVVVVVVVK.......",
    ".....KVUULVVVVVKKKK........",
    ".....KVULVKKKKK............",
    ".....KVVVK.................",
    "....KVVVK..................",
    "....KVLK...................",
    "...KVLVK...................",
    "..KVLVK....................",
    ".KVLVK.....................",
    "KVLVK......................",
    "KVVK.......................",
    ".KK........................"
  ] };

  const eastLeaves = { x: 36, y: 8, rows: [
    ".....KKKKKKK........",
    "....KVVVVVVVK.......",
    "..KK.KVNLNNNVKK.....",
    ".KVVKKKVNLLNNVVK....",
    ".KVVVVKKVNNLLNNVK...",
    ".KVUVVVVKVNNNLLNK...",
    "KVVLUUVVKKVNNNNNNK..",
    "KVVLUUUVK.KVNNNNNK..",
    "KVVULUUVK..KVVNNNNK.",
    "KVVVLUUUVK..KKVVNNK.",
    "KVVVULUUVK....KKVVVK",
    ".KVVULUUUK......KKVK",
    ".KVVUULUUK........K.",
    ".KVVUULUUK..........",
    ".KVVVUUUUK..........",
    "..KVVUUUUK..........",
    "...KVVUUVK..........",
    "....KVUUK...........",
    "....KVVUK...........",
    ".....KVVK...........",
    "......KVK...........",
    ".......K............"
  ] };

  const branchWest = { x: -3, y: 12, rows: [
    "............K..............",
    "...........KVKK............",
    "...........KVVVK...........",
    "...........KVUVVKK.........",
    "...........KVUUVVVK........",
    ".KKKK.......KUUUUVVK.......",
    "KVVVVKKKKK..KVULUUVK.......",
    ".KVUUUVVVVKKKVUULUVVK......",
    ".KVVULLUUVVVKVUULUUVK......",
    "..KVVUULLUUVVVVUULUVK......",
    "...KVVUUULLUUVVUULUUVK.....",
    "....KKVVUUUUUUVVUUUUVK.....",
    "......KVVUUUUUVVVUUUVK.....",
    ".......KVVVVUUUVVUUVVK.....",
    ".......KVVVVVVVVVVUVVK.....",
    "........KKKKVVVVVUVVK......",
    "............KKKKVVVVK......",
    "................KVVVK......",
    ".................KVVUK.....",
    "..................KVVUK....",
    "...................KVVUK...",
    "...................KVVVUK..",
    "....................KVVVUK.",
    ".....................KVVVK.",
    "......................KVVVK",
    ".......................KVVK",
    "........................KK."
  ] };

  const westLeaves = { x: -4, y: 25, rows: [
    "............KKK....",
    "........KKKKVVVKK..",
    ".......KVVVVUVKKVK.",
    "......KVVVLUVVKVVK.",
    ".....KVVLLUUVKVVNK.",
    "....KVLLUUUVKVVNNVK",
    "...KVUUUUUVVVVVLUNK",
    "...KVUUUUVVKVVNLUNK",
    "..KVUUUVVVKVVNLUUNK",
    "..KVUUVVKKKVNNLUNNK",
    ".KVUVVVK.KVVNLUUNK.",
    ".KVVVKK..KVNNUUNNK.",
    "KVVKK....KVNUUUNVK.",
    ".KK......KVNUUNNVK.",
    ".........KVNUUNVK..",
    ".........KVNNNVVK..",
    ".........KVNNVVK...",
    ".........KVNVVK....",
    ".........KVVKK.....",
    ".........KVK.......",
    "..........K........"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wind = t * Math.PI / 30;
    const rustle = a => Math.sin(wind + a) + .22 * Math.sin(2 * wind + a);
    paint(cane);
    bend(branchWest, (i, y) => (36 - y) * .053 * rustle(.7));
    bend(westLeaves, (i, y) => .6 * rustle(.7) + .14 * (y - 26) * rustle(.15));
    bend(branchEast, (i, y) => (18 - y) * .065 * rustle(1.6));
    bend(eastLeaves, (i, y) => .65 * rustle(1.6) - (y - 10) * .135 * rustle(1.1));
    return canvas;
  };
})();
return bamboo_16bit;
},
function(){
const mushroom_plain_16bit = (() => {
  // キノコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#682d21", J: "#97421e",
    O: "#c36126", T: "#ef9e52", I: "#ffda8d", F: "#ffefc1"
  };

  const base = { x: 9, y: 19, rows: [
    "......KKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKK.....",
    ".....KKHHHHHHHHHHHHHHHHKK.....",
    ".....KKHTTTTTTTHHHHHHHHKK.....",
    ".....KKHIIIIIIIIIIIITTHKK.....",
    ".....KKHIIIIIIIIIIIITTHKK.....",
    "....KKKHIIIIIIIIIIIITTHKKK....",
    "....KKHIIIIIIIIIIIIIITHHKK....",
    "....KKHIIIIIIIIIIIIIITTHKK....",
    "....KKHIIIIIIIIIIIIIITTHKK....",
    "....KKHIIIIIIIIIIIIIITTHKK....",
    "...KKKHIIIIIIIIIIIIIITTHKK....",
    "...KKHHIIFFFFFFFFIIIITTHKK....",
    "...KKHIIIFFFFFFFFIITIITHKKK...",
    "..KKKHIIFFFFFIFFFIITIITTHKK...",
    "..KKHHIIFFFFFIFFFIIITITTHKKK..",
    ".KKKHTIIFFFFFIFFFIIITITTTHKK..",
    ".KKHHTIIFWWFIFFFFIIITITTTHKKK.",
    ".KKHTIIFFWWFIFFFFIIIITITTTHKK.",
    "KKKHTIIFWWWFFFFFFIIIITITTTHKKK",
    "KKHHTIIFWWFFFFFFFFIIIIIITTTHKK",
    "KKHTTIFWWWFFFFFFFFIIIIIITTTHKK",
    "KKHTTIFWWFFFFFFFFFFIIIIIITTHKK",
    "KKHTIIFWWFFFFFFFFFFIIIIIITTHKK",
    "KKHTIIIFFFFFFFFFFFFFIIIITTHKKK",
    "KKHTTIIFFFFFFFFFFFFFIIIITTHKK.",
    "KKHHTTIIIFFFFFFFFFIIIIITTTHKK.",
    "KKKHHTTTIIIIFFFIIIIIIITTHHKKK.",
    ".KKKHHHTTTTIIIIIIITTTTHHKKKK..",
    "..KKKKHHHHHTTTTTTTHHHHKKKKK...",
    "...KKKKKKKHHHHHHHHKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKK..........."
  ] };

  const cap = { x: -2, y: -2, rows: [
    "......................KKKKKKKKK.....................",
    "..................KKKKKKKKKKKKKKKKKK................",
    "................KKKKKKKHHHHHHHKKKKKKKK..............",
    "..............KKKKKHHHJJJJJJJJJJJHHKKKKK............",
    "............KKKKKHHHOOOOOOOOOOOOOJJHHKKKKK..........",
    "...........KKKKHHHOOOOTTTTTTTTTTOOOJJHHKKKK.........",
    "..........KKKHHHOOOOTTTTTTTTTTTTTTOOOJJHHKKK........",
    ".........KKKHHOOOOTTTTTIIITTTTTTTTTTOOOJJHKKK.......",
    "........KKKHHOOOTTTIIIIIIIITTTTTTTTTTTOOJJHKKK......",
    ".......KKKHJOOTTTIIIIIIIIIIITTTTTTTTTTTOOJJHKKK.....",
    "......KKKHJOOTTIIIFFIIIIIITTTTTTTTTTTTTTOOJJHKK.....",
    ".....KKKHJOOTIIIFFFFIIITTTTTTTTTTTTTTTTTOOJJHKKK....",
    ".....KKHJOOTIIFFFFFIITTTTTTTTTTTTTTTTTTTTOOJJHKKK...",
    "....KKKHOOTIIFFFFIIITTTTTTTTTTTTTTTTTTTOOOOOJJHKK...",
    "...KKKHOOTTIIFFIIIITTTTTTTTTTTTTTTTTTOOOOOOOOJHKKK..",
    "...KKHOOTTIIIIIIITTTTTOOOOOOTTTTTTTOOOOOOJOOOJJHKK..",
    "..KKKJOOTTIIIIIITTTTOOOOOOOOOOOOOOOOOOOOOJJOOOJHKKK.",
    "..KKHOOTTIIIITTTTTTOOOOOOOOOOOOOOOOOOOOOJJJOOOJJHKK.",
    ".KKKJOOTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOJJJJOOJJHKKK",
    ".KKHOOTTTFFFTTTTOOOOOOOOOOOOOOOOOOOOOOOJJJJJOOOJHHKK",
    ".KKHOOTTTFFFTTTOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJOOJJHKK",
    "KKKOOTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJOOJJHKK",
    "KKHOOTTTTTTTOOOOOOOOOHHHHHHHHHHHOOOJJJJJJJJJOOJJJHKK",
    "KKHJJOOOTTTOOHHHHHHHOOOOOOOOOOOOOHHHHHHHJJJJOOJJJHKK",
    "KKHHJJJOOHHHHOOOOOOIIIIIIIIIIIIIOOOOOOOOHHHHOJJJHHKK",
    "KKKHJJJHHOOOIIIIIIOIIITTTJTTTTTOIIIIIIIOOOOOHHJJHHKK",
    ".KKHHHHOOIIIIJIIITTOTTTTTJTTTTTOTTTTIJIIIIOOOOHHHHKK",
    ".KKHHHOIIIIIIIJFTTTTOTTTTJTTTTOTTTTJJTIIIIIIOOOHHKKK",
    ".KKKHOIIJJFFIITTFFTTOTTJJJJJJJOTTJJTTTTIJJJIIOOOHKK.",
    "..KKKHOIIIIIFFFJJTJJJJJJJJJJJJJJJJJTJJJJIIIIOOOHKKK.",
    "...KKHHOOIIIIITTTJJJJJJJJJJJJJJJJJJJTTTIIIOOOOHHKK..",
    "...KKKKHHOOOIIITJJJJJJJJJJJJJJJJJJJJJTIOOOOOHHKKKK..",
    "....KKKKKHHHHOOOOJJJJJJJJJJJJJJJJJJJOOOOHHHHKKKKK...",
    "......KKKKKKKHHHHHJJJJJJJJJJJJJJJJJHHHHHKKKKKKK.....",
    "........KKKKKKKKKKKKKHHJJJJJJJHHKKKKKKKKKKKKK.......",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "....................KKKKKKKKKKKKK..................."
  ] };

  const join = { x: 14, y: 27, rows: [
    "....TTTTTTTTTTTT....",
    "...TTTTTTTTTTTTTT...",
    "..TTTIIIIIIITTTTT...",
    ".HTIIIIFFFIIITTTTTH.",
    ".HTIFFFFFFFIIITTTTH.",
    ".HTIFFFFFFFIIITTTTH.",
    "HHTIFFFFFFFFIIITTHHH",
    "HHTFFFFFFFIII..TT.HH",
    "HH.FFF............HH",
    "HH................HH"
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
    const spring = pulse(t, 1, 9, 10, 15) - .6 * pulse(t, 12, 17, 18, 23) + .25 * pulse(t, 20, 25, 27, 34);
    const lift = Math.round(2.15 * spring);
    stretch(base, 24, 49, 1 + .05 * spring, 1 - .08 * spring);
    stretch(cap, 24, 27, 1 + .04 * spring, 1 - .02 * spring, 0, lift);
    paint(join, 0, lift);
    return canvas;
  };
})();
return mushroom_plain_16bit;
}
]);
