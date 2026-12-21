window.pixelBatch("1381-16bit",[
function(){
const frenchfries_16bit = (() => {
  // フライドポテト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", M: "#94122f", E: "#cf1531",
    R: "#f93637", P: "#ff7470", j: "#4d1e29", J: "#ae4621",
    T: "#ff9836", G: "#ffbb32", Y: "#ffeb72", I: "#ffd18b",
    F: "#fff3bc"
  };

  const boxBack = { x: 1, y: 12, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.....",
    "...KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "..KMMMMMMMMMMMMMMMMEEEEEEEEEEEEEEEMMKK..",
    ".KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK.",
    "KMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMK",
    "KMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMK",
    ".KMMMMEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMK.",
    ".KMMMMMEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMK.",
    ".KMMMMMMEEEEEMMMMMMMMMMMMMMMMMMMMMMMMMK.",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "...KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK...",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK....",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.....",
    ".....KMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const packet = { x: -2, y: 15, rows: [
    ".KKKKKKKKK...........................KKKKKKKK.",
    "KKKKKKKKKKK.........................KKKKKKKKKK",
    "KKMMMMMMMKKK.......................KKKMMMMMMKK",
    "KKMEPREEMMKKK.....................KKKMMEEEEMKK",
    "KKMEPPPRRMMKKKK.................KKKKMMEEEEEMKK",
    "KKKEPPPPPRMMKKKKKK..........KKKKKKKMMEEREEEKKK",
    ".KKMEIIPPPREMMKKKKKKKKKKKKKKKKKKKMMEERRREEMKK.",
    ".KKMEIIPPPRRRMMMMKKKKKKKKKKKKMMMMEEPPRRREEMKK.",
    ".KKMEIWPPPPRRREMMMMMMMMMMMMMMMMEEPPPPEREEEMKK.",
    ".KKMEIWPPPPPRRPPPPMMMMMMMEEEEEEPPPPPEEREEEMKK.",
    ".KKMEIWIPPPPRRPPPPPPPPPPPPPPPPPPPPEEEEREEEMKK.",
    ".KKKMEWIPPPPPRRRRPPPPPPPPPPPPPPPEEEEERREEEKKK.",
    "..KKMEIIPPPPPRRRRRRRRRRRRRRRRREEEEEEEREEEMKK..",
    "..KKMEIIPPPPPRRRRRRRRRRRRRRRRREEEEEEEREEEMKK..",
    "..KKMEIIPPPPPRRRRRRRRRRRRRRRRREEEEEEEREEEMKK..",
    "..KKMEIIPPPPPPRRRRRRRRRRRRRRRREEEEEERREEEMKK..",
    "..KKKMEPPPPPPPRRRRRRRRRRRRRRRREEEEEEREEEEMKK..",
    "...KKMEPPPPPPPRRRRRRRRRRRRRRRREEEEEEREEEMKKK..",
    "...KKMEPPPPPPPRRRRRRRRRRRRRRRREEEEEEREEEMKK...",
    "...KKMEPPPPPPPRRRRRRRRRRRRRRRREEEEEEREEEMKK...",
    "...KKMEEPPPPPPRRRRRRRRRRRRRRRREEEEEREEEEMKK...",
    "...KKMMEPPPPPPRRRRRRRRRRRRRRREEEEEEREEEEMKK...",
    "...KKKMEPPPPPPRRRRRRRRRRRRRRREEEEEEREEEMMKK...",
    "....KKMEPPPPPPPRRRRRRRRRRRRRREEEEEEREEEMKKK...",
    "....KKMEPPPPPPPRRRRRRRRRRRRRREEEEEREEEEMKK....",
    "....KKMEEPPPPPPRRRRRRRRRRRRRREEEEEREEEEMKK....",
    "....KKMMEPPPPPPRRRRRRRRRRRRRREEEEEREEEEMKK....",
    "....KKMMEPPPPPPRRRRRRRRRRRRRREEEEREEEEEMKK....",
    "....KKKMEERRRRRRRRRRRRRRRRRRREEEEEEEEEMMKK....",
    ".....KKMMERRRRRRRRRRRRRRRRRRREEEEEEEEEMKKK....",
    ".....KKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK.....",
    ".....KKKMMEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK.....",
    "......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.....",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const chip0 = { x: 0, y: 5, rows: [
    ".jjjjjj..........",
    "jFFIIIIj.........",
    "jIIIIIIj.........",
    ".jYYYTTj.........",
    ".jYYYYTJj........",
    ".jYYYYTJj........",
    "..jYYYYTJj.......",
    "..jYYYYTJj.......",
    "...jYYYTTj.......",
    "...jYYYYTJj......",
    "...jYYYYTJj......",
    "....jYYYTTj......",
    "....jYYYYTJj.....",
    "....jYYYYTJj.....",
    ".....jYYYYTJj....",
    ".....jYYYYTJj....",
    ".....jYYYYTJj....",
    "......jYYYYTJj...",
    "......jYYYYTJj...",
    "......jYYYYTJj...",
    ".......jYYYYTJj..",
    ".......jYYYYTJj..",
    "........jYYYYTJj.",
    "........jYYYYTJj.",
    "........jYYYYTJj.",
    ".........jYYYYTJj",
    ".........jYYYYTJj",
    "..........jjjjjj."
  ] };

  const chip1 = { x: 8, y: -1, rows: [
    ".jjjjjj......",
    "jFFIIIIj.....",
    "jIIIIIIj.....",
    "jGYGGTJj.....",
    "jGYGGTJj.....",
    ".jYGGGTJj....",
    ".jGYGGTJj....",
    ".jGYGGTJj....",
    ".jGYGGTJj....",
    ".jGYGGTJj....",
    ".jGYGGTJj....",
    "..jYGGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "...jYGGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "....jYGGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    ".....jYGGGTJj",
    ".....jGYGGTJj",
    ".....jGYGGTJj",
    ".....jGYGGTJj",
    "......jjjjjj."
  ] };

  const chip2 = { x: 15, y: 2, rows: [
    ".jjjjj.....",
    "jFFIIIj....",
    "jIIIIIj....",
    "jGYGTJj....",
    "jGYGTJj....",
    ".jYGTTj....",
    ".jYGGTJj...",
    ".jGYGTJj...",
    ".jGYGTJj...",
    ".jGYGTJj...",
    ".jGYGTJj...",
    ".jGYGTJj...",
    "..jYGTTj...",
    "..jGYGTJj..",
    "..jGYGTJj..",
    "..jGYGTJj..",
    "..jGYGTJj..",
    "..jGYGTJj..",
    "..jGYGTJj..",
    "...jYGGTJj.",
    "...jGYGTJj.",
    "...jGYGTJj.",
    "...jGYGTJj.",
    "...jGYGTJj.",
    "...jGYGTJj.",
    "...jGYGTJj.",
    "....jGYGTJj",
    "....jGYGTJj",
    "....jGYGTJj",
    "....jGYGTJj",
    ".....jjjjj."
  ] };

  const chip3 = { x: 23, y: 0, rows: [
    "..jjjjjj.",
    ".jFFIIIIj",
    ".jIIIIIIj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    ".jYYYYTJj",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    "jYYYYTJj.",
    ".jjjjjj.."
  ] };

  const chip4 = { x: 28, y: 3, rows: [
    "........jjjjjj.",
    ".......jFFIIIIj",
    ".......jIIIIIIj",
    "......jGGYGGJJj",
    "......jGGYGTJj.",
    "......jGYGGTJj.",
    "......jGYGGTJj.",
    ".....jGGYGGJJj.",
    ".....jGGYGTJj..",
    ".....jGYGGTJj..",
    ".....jGYGGTJj..",
    "....jGGYGGJJj..",
    "....jGYGGTJj...",
    "....jGYGGTJj...",
    "....jGYGGTJj...",
    "...jGGYGGJJj...",
    "...jGYGGTJj....",
    "...jGYGGTJj....",
    "...jGYGGTJj....",
    "..jGGYGTJj.....",
    "..jGYGGTJj.....",
    "..jGYGGTJj.....",
    "..jGYGGTJj.....",
    ".jGYGGTJj......",
    ".jGYGGTJj......",
    ".jGYGGTJj......",
    ".jGYGGTJj......",
    "jGYGGTJj.......",
    "jGYGGTJj.......",
    ".jjjjjj........"
  ] };

  const chip5 = { x: 5, y: 7, rows: [
    ".jjjjjj......",
    "jFFIIIIj.....",
    "jIIIIIIj.....",
    "jGYGGTJj.....",
    ".jYGGTTj.....",
    ".jYGGGTJj....",
    ".jGYGGTJj....",
    ".jGYGGTJj....",
    "..jYGGTTj....",
    "..jYGGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "..jGYGGTJj...",
    "...jYGGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "...jGYGGTJj..",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    "....jGYGGTJj.",
    ".....jGYGGTJj",
    ".....jGYGGTJj",
    ".....jGYGGTJj",
    "......jjjjjj."
  ] };

  const chip6 = { x: 15, y: 7, rows: [
    ".jjjjjj.",
    "jFFIIIIj",
    "jIIIIIIj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    "jYYYYTJj",
    ".jjjjjj."
  ] };

  const chip7 = { x: 20, y: 8, rows: [
    ".jjjjj....",
    "jFFIIIj...",
    "jIIIIIj...",
    "jGYGTJj...",
    "jGYGTJj...",
    ".jYGTTj...",
    ".jYGGTJj..",
    ".jGYGTJj..",
    ".jGYGTJj..",
    ".jGYGTJj..",
    ".jGYGTJj..",
    ".jGYGTJj..",
    "..jYGTTj..",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "..jGYGTJj.",
    "...jGYGTJj",
    "...jGYGTJj",
    "...jGYGTJj",
    "...jGYGTJj",
    "....jjjjj."
  ] };

  const chip8 = { x: 26, y: 7, rows: [
    ".....jjjjjj.",
    "....jFFIIIIj",
    "....jIIIIIIj",
    "....jGYGGTJj",
    "...jGGYGGJJj",
    "...jGGYGTJj.",
    "...jGYGGTJj.",
    "...jGYGGTJj.",
    "...jGYGGTJj.",
    "...jGYGGTJj.",
    "..jGGYGGJJj.",
    "..jGYGGTJj..",
    "..jGYGGTJj..",
    "..jGYGGTJj..",
    "..jGYGGTJj..",
    "..jGYGGTJj..",
    ".jGGYGTJj...",
    ".jGYGGTJj...",
    ".jGYGGTJj...",
    ".jGYGGTJj...",
    ".jGYGGTJj...",
    ".jGYGGTJj...",
    "jGYGGTJj....",
    "jGYGGTJj....",
    "jGYGGTJj....",
    ".jjjjjj....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
    paint(boxBack);
    const pieces = [chip0, chip1, chip2, chip3, chip4, chip5, chip6, chip7, chip8];
    pieces.forEach((chip, i) => {
      const delay = [2,10,18,25,34,6,14,22,30][i];
      const bounce = pulse(t, delay, delay + 4, delay + 5, delay + 11);
      paint(chip, 0, -Math.round((i % 2 ? 3 : 5) * bounce));
    });
    paint(packet);
    return canvas;
  };
})();
return frenchfries_16bit;
},
function(){
const onionring_16bit = (() => {
  // オニオンリング　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#792e22", J: "#9d4116", O: "#cb6517",
    T: "#ef9224", G: "#ffbf39", Y: "#ffeb72", I: "#ffd18b",
    F: "#fff3bc"
  };

  const ring = { x: 0, y: -1, rows: [
    ".....................KKKKKKKKKK.....................",
    "................KKKKKGGGGGGYYIIKKKK.................",
    ".............KKKOGTTTGGGGGYYYIITGGOKKK..............",
    "...........KKOGGGTTTTTGGGGTYYYTTTGGGGOKK............",
    ".........KKOGYYITTTTTTGGGGGTTTTTTTTGTTTOKK..........",
    "........KOTGYYYIOTTTTGGGGGGGTTTTTTTJJTTTTOK.........",
    "......KKOGGTTYYYIIITJOGGGGGJJOTTTTTJJTTTTGOKK.......",
    ".....KOTGGTTTTIIIIJJOOOGGGOOOOOTTTOTTTYYIIITOK......",
    "....KOTGGTTTTTIIIOJJOJOOOOOJJJOOTTOOTYYYIIGIJOK.....",
    "...KOOGGGOTTTTTOOJJJJTIOOOIIITJOOOOOOGYYYTTTJJOK....",
    "...KOTOGGOFFTTOOJTIIIFFFFFFFFFFIOOOJOOGGJJTTTTOK....",
    "..KOTYOOGFFFOOOTIFFFFFFFFFFFFFFFFFFTTJJTJJTTTTTOK...",
    ".KOOYYYOFFFOOOFFFFFFFFFFFFFFFFFFFFFFFTTOTTTTTTTOOK..",
    ".KOOTYYFFFOTIFFFFFFFFFFFFFFFFFFFFFFFFFIOOTTTTTTOOK..",
    ".KOTTTTFFTTIFFFFFFKKKKKKKKKKKKKFFFFFFFFIOTTTTTTTOK..",
    "KOOTTTTTTTIFFFFFKK.............KKKKFFFFIIOTTTTTOOOK.",
    "KOOOTTTTTOFFFFKK...................KKFFFIOOTTTOOIJK.",
    "KOOOOTTTOOIKKK.......................KKFFIOOOOOGGJJK",
    "KOTTOOOOOIK............................KKITOOOTGJJK.",
    "KOOTTOOOJJJK............................KIGTTTTTOOK.",
    "KJOOTTJJJTK.............................KTTTTTTTTJK.",
    "KJOOOOOOGIJK............................KGOTTTTTOJK.",
    "KJOGOOOGGGJJK.........................KKGGTTTTTJJJK.",
    "KJJOGGGGGJJGTKK.....................KKTYYIIGGTTTJJK.",
    "KHJJTGGGTTTTTTTKK.................KKTTYYYIGGGTTOJHK.",
    ".KJJOTTTTTOTTTGTTKKKK.........KKKKTTGGGIGGGGTTOOJK..",
    ".KJJOOTTTOOTTTTGGTTTTKKKKKKKKKTTTTGGGGGGGGGTOOOJJK..",
    ".KHJJOOOOOTTTTOIIGGGGITTTTYYIIGGTTTGGGGGGJJOOOJJHK..",
    "..KHJJOOOOTTJJJIITGGGGIJGYYYIITTTTTTGGGGJJOJJJJHK...",
    "..KHJJJTJOOOOOYYTTTGGGGJJTYYYTTTTTTTTGJJJOJTJJJHK...",
    "...KHJJJTJOOOTTTTTGGGYYYYYYYTTTTTTTTOOOOJJJJJJHK....",
    "....KHJJJJTTTOTTTOGGGOOTTTTTTTOOTTTOOOOJJJJJJHK.....",
    ".....KHHJJJTTTTJOOOOOOTTTTTOOOOOOOOOJJJJJJJHHK......",
    "......KHHJJJTTTTJJOOOOOTTJJJOOJJOOOTTJJJJJHHK.......",
    ".......KHHHJJJTTJJJJTJOOOOOJJJTTTTJJJJJJHHHK........",
    "........KKHHHJJJJJJJJJTOOOTTTJJJJJJJJJHHHKK.........",
    "..........KHHHHHJJJJJJJJJJJJJJJJJJJHHHHHK...........",
    "...........KKKHHHHHHHHJJJJJJJHHHHHHHHKKK............",
    "..............KKKHHHHHHHHHHHHHHHHHKKK...............",
    ".................KKKKKHHHHHHHKKKKK..................",
    "......................KKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 15, 1, 1);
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
    const t = frame % 56;
    const wobble = Math.sin(t * Math.PI / 28);
    const sy = 1 - wobble * .1;
    stretch(ring, 25, 36, 1, sy);
    for (const [x,y,lag] of [[9,10,3],[16,6,7],[26,3,12],[39,8,18],[44,21,24],[27,28,32],[12,24,38]]) {
      const a = t - lag;
      if (a >= 0 && a < 6) span(x, 36 + Math.round((y - 36) * sy), a === 2 ? 3 : 2, "F");
    }
    return canvas;
  };
})();
return onionring_16bit;
},
function(){
const steak_16bit = (() => {
  // ステーキ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", M: "#911931", E: "#c3313a", R: "#e95c49",
    j: "#461827", H: "#6c231f", J: "#943222", O: "#c75229",
    T: "#ef8944", Y: "#ffeb72", I: "#ffd18b", F: "#fff3bc"
  };

  const meat = { x: -2, y: -2, rows: [
    "....................................KKKKK..............",
    "................................KKKKKKKKKKK............",
    ".............................KKKKKKKKjjjKKKKKK.........",
    "............................KKKKKjjjTTTjjjKKKKKK.......",
    "...........................KKKjjTTTJJJJTTTTjjKKKK......",
    ".........................KKKKjTJJJJJJOOJJIITTjjKKK.....",
    "........................KKKKjTJJJJOOHHOOOJJIIIjjKKK....",
    "......................KKKKjjJJJJHHTTHHHOOOJJJIIjjKKK...",
    "....................KKKKKjjJJJJHHHTTTHHHHTOOJJITjjKK...",
    ".................KKKKKKjjTJJJOHHITTTTTHHHHHOOJJIjjKKK..",
    "..............KKKKKKKjjjJJJJHHHITTTTTTTOHHHOOJJIIjjKKK.",
    "...........KKKKKKKjjjjJJJJJTHIIHTTTTTOOHHHHHOOJJITjjKK.",
    "........KKKKKKKjjjjIJJJJJTTTIHHHHTTOOOOHHOHHHHJJIITjKK.",
    "......KKKKKKjjjjIIJJJJJTTTTHHHHHHHOOOOHHHOOHHHHJJITjKK.",
    ".....KKKKjjjjIIJJJJHHTTTTTHHHTOOHHHOOHHHOOOOOHHHJIIjKK.",
    "....KKKjjjIIIJJJHHTHHHHTTTHHOOOOOHHHHHHOOOOOHHHHJIITKKK",
    "....KKjjIIJJOOTIIITTHHHHTHHHOOOOOOHHHHOOOOOHHHJJIITTjKK",
    "...KKKjIJJOOIIIIIITTTTHHHHHOOOOOOOHHHHHOOOOHHOJJIITTjKK",
    "..KKKjIJJHHTIIIITTTTTOOHHJHOOOOOOOHHOHHHOOHHHJJIITTTjKK",
    ".KKKjjJJOHHHHHHHTTTOOOHHHHJHOOOOOHHHOOHHHHHHJJJIITTHjKK",
    ".KKjjIJJTTHHHJHTTTOOOHHHOOHJJOOOHHHOOOOHHHHJJJIITTTHjKK",
    "KKKjFJJOTTTHHHJJTOOOOHHOOOOHHJHHHHOOOOOOHHHHJJIITTHHjKK",
    "KKjFJJOOTTHHHHHHJJOOHHHOOOOOHHHHHOOOOOOHHHHHJIITTTHjKKK",
    "KKjIJJOOTTHHTTOHHHJHHHOOOOOOOHHHHOOOOOHHHJJIITITTMHjKK.",
    "KKjTFJJOOHHHTOOOHHHHHOOOOOOOOHHHHHHOOOHHJJIITITTTMHjKK.",
    "KKjHIJJOHHHOOOOOOHHHHHOOOOOOHHHOHHHHJJJJIITIITTTMHjjKK.",
    "KKjHTJJJHHOOOOOOOHHHHHHOOOOHHHOOOJHHJJIITTITTTTMMHjKKK.",
    "KKjHTIJJJJOOOOOOHHHOOHHHHOHHHOJJJJJIIITTTTTTTEEMMjjKK..",
    "KKjHTTIFJJJJJJOHHHOOOOHHHHHHJJJJJIIITTTTTTTEEEMMHjKKK..",
    "KKjjHTTIFFFJJJJHHJJOOOOJHHJJJJIIIITTTTTTTREEEMMHjKKK...",
    "KKKjHMETTIFFFFFJJJJJJJJIIFFFIIIITTTTTTTREEEEMMjjKKK....",
    ".KKjjHMETTIIFFFFFFFFFIFFFFFFITTTTTTTRREEEEMMHjjKKK.....",
    ".KKKjHMEERTTTIFFFFIIFFFFFFTTTTTTRRRREEEEMMMHjjKKK......",
    "..KKjjHMEERRRTTTTIIIFFFTTTTTRRRRRMMEEMMMMHjjjKKK.......",
    "..KKKjHHMEEEERRRRTTTTTRRRRRRREEEEMMMMMHHHjjjKKK........",
    "...KKjjHHMMEEETTTTRRRRREEEEEEEEEMMMMHHHHjjjKKK.........",
    "...KKKjjjHHMEEEEEEEEEHEEEEEEMMMMMMMHHHjjjKKKK..........",
    "....KKKKjjHHMMMMMEEEEHEEMMMMMMHHHMMHjjKKKKKK...........",
    ".....KKKKjjjHHMMMMMMMMHMMMHHHHHHHjjKKKKKKK.............",
    ".......KKKjjjjHHHHMMMMHHHHHHHjjjKKKKKKK................",
    "........KKKKjjjjjjjHHHHHHHjjKKKKKKKK...................",
    ".........KKKKKKKKjjjjjjjKKKKKKKKK......................",
    "...........KKKKKKKKKKKKKKKKKK..........................",
    "................KKKKKKKKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 54;
    const sizzle = pulse(t, 4, 8, 10, 16) + .55 * pulse(t, 23, 27, 28, 32) + pulse(t, 33, 36, 37, 44);
    const scale = 1 - .055 * sizzle;
    stretch(meat, 25, 30, scale, 1 - .035 * sizzle);
    for (const [x,y,n] of [[11,19,2],[20,17,10],[29,11,18],[36,13,24],[32,21,33],[19,24,39]]) {
      const a = pulse(t, n, n + 4, n + 5, n + 10);
      if (a) {
        const px = 25 + Math.round((x - 25) * scale);
        span(px, y, 1 + Math.round(2 * a), a > .65 ? "F" : "I");
        if (a === 1) dot(px + 2, y - 1, "Y");
      }
    }
    return canvas;
  };
})();
return steak_16bit;
},
function(){
const muffin_16bit = (() => {
  // マフィン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#672521", J: "#9e4120", O: "#cb601e",
    T: "#ef8c29", G: "#ffaf3d", I: "#ffd18b", F: "#fff3bc"
  };

  const paper = { x: 2, y: 18, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    ".KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    ".KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    "..KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    "..KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.",
    "..KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK..",
    "..KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK..",
    "..KKKJJJJFFFFJJJJJJJJJJJJJJIJJTTJJJJJHKK..",
    "...KKHIJJFFFFJJIIFJJJJJIIIIIJJTTTIJJHHKK..",
    "...KKHIJJFFFFJJIIFFFFJJIIIIIJJTTTIJJHHKK..",
    "...KKHIJJFFFFJJIIFFFFJJIIIIIJJTTTJJJHKKK..",
    "...KKHOJJJFFFJJJIFFFFJJIIIIIJJTTTJJHHKK...",
    "...KKKHIJJFFFFJJIFFFFJJIIIIIJJTTIJJHHKK...",
    "....KKHIJJFFFFJJIFFFFJJIIIIIJJTTIJJHHKK...",
    "....KKHIJJFFFFJJIFFFFJJIIIIIJJTTIJJHHKK...",
    "....KKHOJJJFFFJJIFFFFJJIIIIJJJTTJJJHHKK...",
    "....KKKHIJJFFFJJIFFFFJJIIIIJJTTIJJHHKKK...",
    ".....KKHIJJFFFJJJFFFFJJIIIIJJTTIJJHHKK....",
    ".....KKHHJJFFFFJJFFFFJJIIIIJJTTOJJHHKK....",
    ".....KKKHHOOIFFJJFFFFJJIIIIJJOOOHHHKKK....",
    "......KKKHHHOOOJJOOOOJJOOOOJJOHHHHKKK.....",
    ".......KKKKHHHHHHHHHHHHHHHHHHHHHKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const cap = { x: -1, y: -1, rows: [
    "..............................KK.................",
    "..................KKK.....KKKKHHKK...............",
    ".................KHHHKKKKKHHHJJJHHKK.............",
    "...............KKHHOOJHHHHJJJJOOJJHHKK...........",
    ".............KKHHJOOOOOOOJJJOOOOOOOJHHK..........",
    "...........KKHHHJOOOOTTOOOOOOOOOTTOOOJHK.........",
    ".........KKHHHJJOTTTGGTTOOOOOOJTTTTOOOJHK........",
    ".......KKHHHHJOTTTGIIGGJTOOTJJJGTTTTOOJHK........",
    "......KHHHHJOTTGGIIIIIGJJTJJJJGGGGTTTTOJHK.......",
    "......KHHHOTTGGIIIIIIIIJJJJJJJIIIIGGGTTOJHK......",
    ".....KHHOTTTGIFFIIIIIIGIIJJJJJIIIIGGGGGTJHHK.....",
    ".....KHOTTTGIFFFIIIIIIIIIIJJJJGGGGGGGGGTTJHK.....",
    "....KHJTTTGFFFFIIIIIIIIIIIIJJGGGGGGGGGTTTOHHK....",
    "....KHOTTGFFFFIIIIGIIIIIIIJJJGGGGGGGGGTTTTJHHK...",
    "....KJTTGIFFIIIIIGIIIIIIJJJJJJJGGGGGGTTTTTOJHHK..",
    "...KHOTGIIIIIGGGGJIIIJJJJJJJJJJJGGGGGOOTTTOOHHK..",
    "...KJTGGGGGGGGGGJIIJJJJJGGGGJJJJJJGGTOOTTTOOJHHK.",
    "..KHOTTGGGGGGGGGJJJJGTGGGGGGGGGGJJJGTTTTTTTOOJHHK",
    "..KJTTTGGGGGGGIIIJGTTTTTGGGGGGGGGGTTTTTTTTTOOJHHK",
    ".KHOTTTTGGGGGGJJGTTTTTTTTTGGGGTTTTTTTTTTTTOOOOJHK",
    ".KJOOTTTTTTGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJHK",
    "KHHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHK",
    "KHHJOTTTTJJJTTTTTTTTTTTTTTTTTTTTTTJJJTTOOOOOOJHHK",
    ".KHHOOTTTJJJTTTTOOOOTTTTTTTTTTTTTTJJJTOOOOOOJJHHK",
    ".KHHOOOOTTTTOOOOOOOOOOOOTTTTTTTTOOOOOOOOOOOJJJHHK",
    ".KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK.",
    "..KHHJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHK..",
    "..KHHHJJJOOOOJJJJJJOOOOOOOOOOOOOOOOJJJJJJJJHHHK..",
    "...KHHHHJJJJJJJJJJJJJJJJOOOOOJJJJJJJJJJJHHHHHK...",
    "....KKHHHHJJJJHHHHHHJJJJJJJJJJJJJJJHHHHHHHHHK....",
    "......KKHHHHHHHHHHHHHHHHJJJJJHHHHHHHHHHKKKKK.....",
    "........KKKKKKKKKHHHHHHHHHHHHHHHKKKKKKK..........",
    ".................KKKKHHHHHKKKKKK.................",
    ".....................KKKKK......................."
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
    const rise = pulse(t, 4, 21, 25, 47);
    paint(paper);
    stretch(cap, 23, 29, 1 + .05 * rise, 1 + .14 * rise);
    if (rise > .16) {
      const d = Math.round(3 * rise);
      stroke(22, 12 - d, 23, 10 - 2 * d, 2, "I");
      stroke(23, 10 - 2 * d, 26, 9 - 2 * d, 1, "J");
      span(18, 13 - d, 3, "F");
    }
    return canvas;
  };
})();
return muffin_16bit;
},
function(){
const marshmallow_16bit = (() => {
  // マシュマロ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#322035", S: "#966684", A: "#d99cae", C: "#ffd9dc",
    W: "#fffffb", F: "#fff1ed"
  };

  const mallow = { x: -2, y: -2, rows: [
    "...................KKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKCCCCCCCKKKKKKKKKK..........",
    "........KKKKKKCCCCWWWWWWWFFCCCCCCKKKKKK........",
    ".......KKKKCCWWWWWWWWWWWWWWWWWFFFCCCKKKK.......",
    ".....KKKKCWWWWWWWWWWWWWWWWWWWWWWWFFCCCKKKK.....",
    "....KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCKKKK....",
    "...KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFCCKKK...",
    "...KKCWWWWWWWWWFFFFFFFFFFFFFFWWWWWWWWFFFCCKK...",
    "..KKKWWWWWWFFFFFFFFFFFFFFFFFFFFFWWWWWWFFFCKKK..",
    "..KKCWWWWFFFFFFFFFFFFFWWWWWWWFFFFFWWWWFFFFCKK..",
    ".KKKWWWWFFFFFFFFWWWWWWWWWWWWWWWWWWWWWWWFFFCKKK.",
    ".KKCWWWWFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCKK.",
    ".KKCWWWFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCKKK",
    ".KKCFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCSKK",
    ".KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFCASKK",
    ".KKCCFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCASKK",
    ".KKCACFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCAASKK",
    ".KKCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFCCAASKK",
    ".KKCCACCCCCWWWWWWWWWWWWWWWWWWWWWWFFFFFFCCAAASKK",
    ".KKCCFAACCCCCWWWWWWWWWWWWWWWWWFFFFFFFFFAAAAASKK",
    ".KKCCFWWACCCCCCFFFWWWWWWWFFFFFFFFFFFFFACCAAAKKK",
    ".KKCCFFWWAACCCCCCFFFFFFFFFFFFFFFFFFFAACCCAASKK.",
    ".KKCCFFWWWWAAACCCCCCFFFFFFFCCCCFFFAACCCCCAASKK.",
    "KKKACFFWWWWWWWAAAAAACCCCCCCAAAAAAFFCCCCCCAASKK.",
    "KKSACCFWWWWWWWWWWWWWAAAAAAAFFFFFFFFCCCCCCAASKK.",
    "KKSSCCFWWWWWWWWWWWWWWFFFFFFFFFFFWWFCCCCCAAASKK.",
    "KKSSCCFWCCWWWWWWWWWWFFFFFFFFFFFFWWFCCCCCAAASKK.",
    "KKSSCCFWCCWWWWWWWWWWFFFFFFFFFFFFFFFCCCCCAAASKK.",
    "KKSSCCFWWWWWWWWWWWWWFFFFFFFWWWFFFFCCCCCCAAASKK.",
    "KKSSCCFFWWCCCWWWWWWFFFFFFFFWWWFFFFCCCCCCAAASKK.",
    "KKSSCCFFWWWWWWWWWWWFFFFFFFFFFFFFFFCCCCCCAAASKK.",
    "KKSSCCFFWWWWWWWWWWWFFFFFFFFFFFFFFFCCCCCAAASKKK.",
    "KKSSCCFFWWWWWWWWWWWWFFFFFWWFFFFFFFCCCCCAAASKK..",
    "KKSSCCFFWWWWWWWWWWWWFFFFFWWFFFFFFCCCCCCAAASKK..",
    "KKSSACCFFWWWWWWWWWWWFFFFFFFFFFFFCCCCCCCAAASKK..",
    "KKKSACCCCFFWWWWWWWFFFFFFFFFFFFFCCCCCCCAAAASKK..",
    ".KKSAACCCCFFFWWFFFFFFFFFFFFFFFCCCCCCCCAAASSKK..",
    ".KKKAACCCCCFFFFFFFFFFFFFFFFFFCCCCCCCCCAASSKKK..",
    "..KKSAACCCCCCFFFFFFFFFFFFFFCCCCCCCCCAAAASSKK...",
    "..KKKSAAACCCCCCCCFFFFFFCCCCCCCCCCCCAAAASSKKK...",
    "...KKSSAAAACCCCCCCCCCCCCCCCCCCCCCCAAAASSKKK....",
    "...KKKSSAAAAACCCFFFFFFCCCCCCCCCAAAAAASSSKK.....",
    "....KKKSSSAAAAAAAAACCCCCCCCAAAAAAAASSSSKKK.....",
    ".....KKKKSSSAAAAAAAAAAAAAAAAAAAASSSSSSKKK......",
    "......KKKKSSSSAAAAAAAAAAAAAAASSSSSSSKKKK.......",
    "........KKKKSSSSAAAAAAASSSSSSSSSSSKKKKK........",
    ".........KKKKKKKSSSSSSSSSSSSSSKKKKKKK..........",
    "...........KKKKKKKKKSSSSKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKK................",
    "...................KKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const prep = pulse(t, 4, 10, 11, 15);
    const hop = pulse(t, 11, 19, 19, 27);
    const squash = prep + .83 * pulse(t, 25, 28, 29, 34) - .28 * pulse(t, 32, 36, 37, 43);
    const air = 1 - (1 - hop) ** 2;
    const sy = 1 - .22 * squash + .025 * hop;
    const sx = 1 + .15 * squash - .05 * hop;
    stretch(mallow, 21, 46, sx, sy, 0, -Math.round(4 * air));
    return canvas;
  };
})();
return marshmallow_16bit;
},
function(){
const wrappedcandy_16bit = (() => {
  // 包みキャンディー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", B: "#875177", S: "#ab84ad", A: "#acbfe0",
    C: "#ffbfd2", W: "#fffffb", M: "#9b1136", E: "#cd1737",
    R: "#fa3745", P: "#ff7371", I: "#ffada0", u: "#ffbed9a0"
  };

  const sweet = { x: 10, y: 1, rows: [
    "............KKKKKKK............",
    ".........KKKERRRRREKKK.........",
    ".......KKRRRRRRRRRRRREK........",
    "......KRRRRRRRRRRRRRRRRKK......",
    ".....KRRRRRPPPPPRRRRRRRREK.....",
    "....KRRRRWWWWWPPPPRRRRRRREK....",
    "...KRRRPPWWWWWPPPPPPRRRRRRMK...",
    "...KRRPPIWWWWWPPPPPPPRRRRREK...",
    "..KRRRPIWWWPPPRRRRRRPRRRRRREK..",
    "..KRRPIWWWPPRRRRRRRRRRRRRRREK..",
    ".KERRPIWWRRRRRRRRRRRRRRRRRREEK.",
    ".KRRRWWWRRRRRRRRRRRRRRRRRRRREK.",
    ".KRRRWWWRRRRRRRRRRRRRRRRRRRREK.",
    "KMRRRWIIRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRIIRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMERRRRRRRRRRRRRRRRRRRRRRRRREMK",
    "KMEERRRRRRRRRRRRRRRRRRRRRRRREMK",
    ".KEERRRRRRRRRRRRRRRRRRRRRRREEK.",
    ".KMEERRRRRRRRRRRRRRRRRRREEEEMK.",
    ".KMEERRRRRRRRRRRRRRRRREIPREEMK.",
    "..KMEERRRRRRRRRRRRREEIIPPEEMK..",
    "..KMMEEREEEEEEEEEEEPPPPPEEMMK..",
    "...KMEEEREEEEEEEEEPPPPEEEEMK...",
    "...KMMEEEEEEEEEEEEPPEEEEEMMK...",
    "....KMMMEEEEEEEEEEEEEEEMMMK....",
    ".....KMMMEEEEEEEEEEEEEMMMK.....",
    "......KKMMMMEEEEEEEMMMMKK......",
    "........KKMMMMMMMMMMMKK........",
    "..........KKKMMMMMKKK..........",
    ".............KKKKK............."
  ] };

  const left = { x: -3, y: 3, rows: [
    "..KKKK.............",
    ".KKKKKKK...........",
    ".KKBBKKKKK.........",
    ".KKBuBBKKKKK.......",
    ".KKBWuuBBKKKK......",
    "KKKBWWWuuBBKKK.....",
    "KKBBWWWWuuuBKKK....",
    "KKBuuWWWWuuuBKKK...",
    "KKBuuWWWWWWuuBKKK..",
    "KKKuuWWWWWWWuuBKKK.",
    ".KKBuuuWWWWWWuuBKKK",
    ".KKKuuCCCWWWWuuuBKK",
    "..KKBuCCCCCCCWuuBKK",
    ".KKKBuuuCCCCCCCCKKK",
    ".KKPPPPPPPPPCCCCKK.",
    "KKKBPPPPPPPPPPBKKK.",
    "KKBuuuPPPPPPPPPKK..",
    "KKKBuuuPPPPPuBKKK..",
    ".KKBBBPPPuuBKKKK...",
    ".KKKBBPPuuBKKKK....",
    "..KKBPuuBBKKK......",
    ".KKKBuuBKKKK.......",
    ".KKBuBBKKKK........",
    ".KKBBBKKK..........",
    ".KKBKKKK...........",
    ".KKKKKK............",
    "..KKK.............."
  ] };

  const right = { x: 37, y: 3, rows: [
    "............KKK..",
    "..........KKKKKK.",
    ".........KKKKBKK.",
    "........KKKBBBKK.",
    "......KKKKBBuBKK.",
    ".....KKKKBuuuBKK.",
    "....KKKBBuuuBKKK.",
    "..KKKKBuuuuuBKK..",
    ".KKKKBuuuuPPBKKK.",
    "KKKBuuuuPPWWWBKK.",
    "KKBuuPWWWWWWuBKKK",
    "KKBWWWWWWWWuuBBKK",
    "KKBPPPWWWWuuuuBKK",
    "KKuuPPPuuuuuuBKKK",
    "KKuCPPPPuuuBBBKK.",
    "KKuuCCPPPPuBBKKK.",
    "KKBuuPCCPPPuBKK..",
    "KKKBBuuuCCPPBKK..",
    ".KKKKBBuuuCCBKKK.",
    "..KKKKBBuuuuBBKK.",
    "....KKKBBBuuuBKK.",
    ".....KKKKBBBuBKK.",
    "......KKKKKBBBKK.",
    "........KKKKKKKK.",
    "..........KKKKK.."
  ] };

  const ties = { x: 8, y: 11, rows: [
    "..KKK.........................KKK..",
    ".KBSBK.......................KBSBK.",
    "KBWWCBK.....................KBWWCBK",
    "KBAPPBK.....................KBPPSBK",
    "KBAPPBK.....................KBPPSBK",
    "KBAPPBK.....................KBPPSBK",
    "KBAPPBK.....................KBPPSBK",
    "KBSPPBK.....................KBPPSBK",
    "KBBSBBK.....................KBBSBBK",
    ".KBBBK.......................KBBBK.",
    "..KKK.........................KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 48;
    const angle = Math.sin(t * Math.PI / 24);
    const flutter = Math.sin(t * Math.PI / 24 - .7);
    for (const part of [left, right]) {
      part.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = part.x + i;
          const side = x < 25 ? 11 : 39;
          dot(x, part.y + j - Math.round((x - side) * flutter * .27), row[i]);
        }
      });
    }
    bend(sweet, (j,y) => (16 - y) * .135 * angle);
    paint(ties);
    return canvas;
  };
})();
return wrappedcandy_16bit;
},
function(){
const ricecracker_16bit = (() => {
  // せんべい　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#722720", J: "#99421a", O: "#c76520",
    T: "#e68b38", G: "#ffbb32", I: "#feb554", F: "#ffe1a1"
  };

  const cracker = { x: -2, y: -2, rows: [
    "......................KKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKKOOOOOOOKKKKKKKKK..............",
    "............KKKKKKOOOOTTTOTTTTTTTOOKKKKKK............",
    "..........KKKKKOTTTOTTTTTTOOTTTTTTTOOOKKKKK..........",
    ".........KKKKOTTTTTTTTTTTTTTTTTTTTTTTTOOKKKK.........",
    "........KKKOTTTTTTTTOTTOTTOTTIIITTTTTTTOOOKKK........",
    ".......KKKTTTTOTTTTTOOOOOOOIIGGGIITTTTTTOOOKKK.......",
    "......KKKTTTTTOIIITOJOJJJOOTTGGGTTTTTTTOOOOOKKK......",
    ".....KKKTTTOTTIIIIITTJOOOOJOTTTTTTTOTTOOTTTOOKKK.....",
    "....KKKTTTOOOIIGGGIITTJOJJJJOOTTTOOOOOOTTTTTOOKKK....",
    "...KKKTTTOJJJOIGGGITTTIJJJIIIIOOOJJJOOTTTTTTTOOKKK...",
    "..KKKTTTJTOOOTTIIITTTTIIIIIIIIIIIIJJJIIITTTTOOOOKKK..",
    "..KKTTTTJJJOTOOTTTTTTOIIIIIIIIIIIIIIIIIIIITTTTTOOKK..",
    ".KKKOTTTTJJJJOOOTTTOOIIIIIIIIIIIIIIIIGGGIIITTTTTTKKK.",
    ".KKTOOTTIIITOJJJOOOIIIIITIIIIIIIIITIIGGGIITTTTTTTTKK.",
    ".KKTJOOIIIIITOOOIIIIIGGGITIIIIIIIIOOTIIITTTTOTTTTTKK.",
    "KKKTJJIIGGGIITOIIIIITGGGTTTIIIIIIIOOOTTTTTTTTTTTTTKK.",
    "KKTTTJTIGGGITITIIIIIOTTTTTOIIIIIIOJJJOTTTOOOTTTTTJKKK",
    "KKOTTTTTIIITGGGTIIIIIOTTTOIIIIIIIIOOOIOIIITJTTTJJJOKK",
    "KKOOTTOTTTTTGGGTTIIIIIOOOIIIIIIIIIIOIIIIIIIITTJJJTTKK",
    "KKJOOOOOOTTTOTTTOIIIIIIIIIIIIIIIIIIIIIIGGGIIITJTTTTKK",
    "KKJJJOOOOOOOIOTOIIIIIIIIIIIIIIIOIIIITIIGGGIITTTTTTTKK",
    "KKTJJJJOOOTIIIOIIIIIIIIITIIIIIOOOIIIOTTIIITTTTOTTTJKK",
    "KKTTTJOJJJOIIIIIOIIIIIIIIITIIOJJJOIIITTTTTTTTOTOOJJKK",
    "KKJTTTTOOOJIIIIOOOIIGGGIIIITIIOOOIIIIOOOTTTOOOOTOOJKK",
    "KKJJJTTTOJJIIIOJJJOIGGGIIIOTTIIOIIIITTIIOOOOJJJOOOHKK",
    "KKKJJJJJJJIGGGIOOOTIIIIITOOOOIIIIIIIITTITTTOOOOOOOKKK",
    ".KKJOJJJTTTGGGTTOOTTTTTTOJJJOIIIIIGGGITTTTTTOOOOOJKK.",
    ".KKJOOTTTOOTTTTTOIOOTTTTTOOOIIIIITGGGTIIITTTTOOJJJKK.",
    ".KKHJOOOOOOOTTTOIIIIOOOOOIOIIIIIITTITIGGGITTOOOJJHKK.",
    ".KKKJJJOOOJJOOOOOIIIIIOIIIIIIITIIOTTTTGGGTTTOOOJJKKK.",
    "..KKHJJJJJJJTTOOOTTTIOOOIIGGGIIITIOTTOTTTTTOOOJJHKK..",
    "..KKKHJJJJTTTOOOOTTTOJJJOIGGGITTTOOOOOOTTTOOJJJHKKK..",
    "...KKKHJJOOOOOOOJTTTTOOOTTTTTTTTOJJJOTTOOOJJJJHKKK...",
    "....KKKHJJJOOOJJJTTTTTOTOOTTTTTOOOOOTTTTTTJJJHKKK....",
    ".....KKKHJJJJJJJTTTTTTTTTTOOOOOTTOOOTTTTTJJJHKKK.....",
    "......KKKHJJJJJTTTTTTTJTTOOOOTTTOOOOTTTJJJJHKKK......",
    ".......KKKHJJJJJJTTTJJJOOOOOJOOOOOOJJJJJJJHKKK.......",
    "........KKKHHJJJJJJJJJJOOOJJJJOOOJJJJJJJHHKKK........",
    ".........KKKKHHJJJJJJJJJJJJJJJJJJJJJJJHHKKKK.........",
    "..........KKKKKHHHJJJJJJJJJJJJJJJJJHHHKKKKK..........",
    "............KKKKKKHHHHHJJJJJJJHHHHHKKKKKK............",
    "..............KKKKKKKKKHHHHHHHKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const wobble = Math.sin(t * Math.PI / 32);
    const sy = 1 + .085 * wobble;
    stretch(cracker, 24, 35, 1, sy);
    for (const [x,y] of [[7,15],[14,8],[20,14],[29,6],[36,12],[18,23],[33,26],[38,19]]) {
      const a = pulse(t, x - 4, x + 1, x + 2, x + 8);
      if (a > 0) span(x, 35 + Math.round((y - 35) * sy), Math.round(3 * a), a > .6 ? "F" : "I");
    }
    return canvas;
  };
})();
return ricecracker_16bit;
},
function(){
const dorayaki_16bit = (() => {
  // どら焼き　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", j: "#431527", H: "#672037", J: "#92382b",
    O: "#c75e23", T: "#db7623", G: "#ef9531", I: "#ffd18b",
    F: "#fff3bc"
  };

  const base = { x: -1, y: 9, rows: [
    "....................KKKKKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKK................",
    "......KKKKKKKKKKKKKKKTTTTTTTTTOKKKKKKKKKKKKKK........",
    ".....KKKKKKKKKKTTTTTTFFFFFFFFFTTTTTTKKKKKKKKKKK......",
    "....KKKHHHHHTTTFFFFFFFFFFFFFFFFFFFFFTTTHHHHHKKKK.....",
    "....KKHHHHTTFFFFFFFFFFFFFFFFFFFFFFFFFFFTTOHHHHKKKK...",
    "...KKKHHTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTOHHHKKKK..",
    "...KKHTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHHHHKKK.",
    "..KKKTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHHHHKK.",
    ".KKKTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHHHKK.",
    ".KKHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOHHKK.",
    "KKKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOHKKK",
    "KKHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFOHHKK",
    "KKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIHHKK",
    "KKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOHKK",
    "KKIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOHKK",
    "KKKIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIOOHKK",
    ".KKIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOHKKK",
    ".KKHIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIOOHKK.",
    ".KKKTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITOOKKK.",
    "..KKHTIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIITOOHKK..",
    "..KKHHTIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIITOOHKKK..",
    "..KKKHHOTIIIIIIFFFFFFFFFFFFFFFFFFFFFIIIIIITOOOHKKK...",
    "...KKKHHOGGGIIIIIIIIIFFFFFFFFFIIIIIIIIITTOOOOKKKK....",
    "....KKKHHGGGGGTIIIIIIIIIIIIIIIIIIIIITTTJJOOOKKKK.....",
    ".....KKKKHHGOOOGGTTTTIIIIIIIIITTTTTTOJJOOOHKKK.......",
    "......KKKKHHOOOOOOOOOTTTTTTTTTOOOOOJJOOHHKKKK........",
    "........KKKKHHOOOOOOOOOOOOOOOOOOOJJOHHHKKKKK.........",
    ".........KKKKKKHHHOOOHOOOOOOOOOHHHHKKKKKKK...........",
    "...........KKKKKKKKHHHHHHHHHHHHKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKK.................",
    "..................KKKKKKKKKKKKKK....................."
  ] };

  const paste = { x: -1, y: 8, rows: [
    "....................KKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKKKKjjjjjjjjjKKKKKKKKKKKKK........",
    "......KKKKKKKKjjjjjjjjjjjjjjjjjjjjjjjKKKKKKKK......",
    ".....KKKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKKK.....",
    "....KKKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKKK....",
    "...KKKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKKK...",
    "..KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK..",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    ".KKjjjHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK.",
    "KKKjjHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK",
    "KKjjHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKK",
    "KKjHHjjjjjjjjjjjjjjjjjjjjjjHjjjjjjjjjjjjjjjjjjjjjKK",
    "KKjHHjjjjjjjjjjjjjjjjjjjjjHjjjjjjjjjjjjjjjJJJjjjjKK",
    "KKKHHjjjjjjjjjjjjjjjjjjjjjjjjHjjjjjjjjjjjjjjjHjjKKK",
    ".KKjHHjjjjjjjjjjjjjjjjjjjjjjjHHjjjjjjjjOjjjjjHjjKK.",
    ".KKKjHHjjjJJJjjjjjjjjjjjjjjjjjHHjjJJJOOjjjjHHHjKKK.",
    "..KKKjHHHHJJJJJjjjjHjjjjjjjjjHHJJJJJJjjHHHHHHjKKK..",
    "...KKKKjHHHHJJJOOjHJjjjjjjjjjHHJJJJHHHHHHHHHKKKK...",
    "....KKKKKjHHHHHHHHHHJJHjjjHHHHHHHHHHHHHHHHKKKKK....",
    ".....KKKKKKjjHHHHHjjjHHHHHHHHHjjjHHHHHjjKKKKKK.....",
    "......KKKKKKKKjjjjjjjjjjHHHjjjjjjjjjjKKKKKKKK......",
    "........KKKKKKKKKKKKKjjjjjjjjjKKKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKK...................."
  ] };

  const top = { x: -1, y: -1, rows: [
    "........................KKKK........................",
    "....................KKKKHHHHKKKKKK..................",
    "..............KKKKKKOOOOOOOOOJHHHHKKKK..............",
    "...........KKKOOOOOTTTTTTTTTOOOOOOOJHHKK............",
    "........KKKOOTTTTTTTTTTTGGGGGTTTTTOOOOJHKK..........",
    "......KKOOTTTTTTTTGGGGGGGGGGGGGGTTTTTOOOOJKK........",
    ".....KOOTTTTTTTTGGGGGGGGGGGGGGGGGGGTTTTOOOOJK.......",
    "....KOOTTTTTTTGGIIGGGGGGGGGGGGGGGGGGGTTTOOOOJK......",
    "...KOOTTTTTTGGIIIIGGGGGTTTTTTTTTTTTTTTTTTOOOOJK.....",
    "..KOOTTTTTGGIFIIIGGGGTTTTTTTTTTTTTTTTTTTTTOOOOJK....",
    "..KOTTTTTGGIFIIGGGTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJK...",
    ".KOOTTTTGGGFIGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJK...",
    ".KOOTTTTGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJK..",
    ".KOOOTTGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJHK.",
    ".KJOOOGGGGGGGTTTTTTTTTTTTTTTTTTTTTTOOTTTTJJOOOJJJTK.",
    "KITOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTOJJOOOJJTTHK",
    "KITJOOOOTTTTTTTTTTTTTTTTTTTTTTTOOTTTTTTOOOOOOJJJTTHK",
    "KTTTJOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJJJTTTHK",
    "KTTTTJOOOOOOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJTTTHHK",
    ".KITTTJJOOOOOOOOOOOTTTTTTTTTOOOOOOOOOOOOOJJJJTTTTHK.",
    "..KIFTTJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJTTTIHHK.",
    "..KHIFFTTJJJJJOOOOOOOOOOOOOOOOOOOOOJJJJJJJTTTFIHHHK.",
    "...KHIIFFIIIJJJJJJJJOOOOOOOOOJJJJJJJJJJTTTFFIIHHHK..",
    "....KKHIIFFFFTTJJJJJJJJJJJJJJJJJJJJJTTIIFFIIHHHKK...",
    "......KKHIIFFFFFFTTTTJJJJJJJJJTTTTTIIIFFIIHHHKK.....",
    "........KKKIIIFFFFFFFFFFFTTTTTTTFFFFFIIIHHHKK.......",
    "...........KKKHIIIIIIFFFFFFFFFIIIIIIHHHHHKK.........",
    "..............KKKHHHHIIIIIIIIIHHHHHHHHKKK...........",
    ".................KKKKKKKHHHHHHHHKKKKKK..............",
    "........................KKKKKKKK...................."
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
    const bounce = pulse(t, 5, 14, 18, 27) + .5 * pulse(t, 27, 31, 32, 38);
    paint(base);
    stretch(paste, 24, 30, 1, 1 + .22 * bounce);
    paint(top, 0, -Math.round(4 * bounce));
    return canvas;
  };
})();
return dorayaki_16bit;
},
function(){
const castella_16bit = (() => {
  // カステラ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#60211d", J: "#8c3214", O: "#ae4913",
    T: "#df781a", G: "#ffb82d", Y: "#ffdf59", I: "#ffe77d",
    F: "#fff3bc"
  };

  const sponge = { x: -2, y: -2, rows: [
    "..................................KKKKK...............",
    "...............................KKKKKKKKKK.............",
    "............................KKKKKKKJJJKKKKKK..........",
    ".........................KKKKKKKJJJJJJJJKKKKKK........",
    "......................KKKKKKKJJJJJJJJJJJOJJKKKKKK.....",
    "...................KKKKKKKJJJJJJJTTJJJJJJJOJJKKKKKK...",
    "...............KKKKKKKKJJJJJJJTTTJJJJJJJJJJJOOJJKKKKK.",
    "............KKKKKKKKJJJJJJJJTTJJJJJJJJJJJJJJJJOOOJKKKK",
    ".........KKKKKKKJJJJOJJJJTTTJJJJJJJJJJJJJJJJJJJJOOOJKK",
    "......KKKKKKKJJJOOJJJJJTTJJJJJJJJJJJJJJJJJJJJJOOOJJJKK",
    "...KKKKKKKJJJOOJTTJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJJHHKK",
    ".KKKKKKJJJOOJIIITJJJJJJJJJJJJJJJJJJJJJJJJOOOJJJJHHHHKK",
    "KKKKJJJOOIIIIIIITJJJJJJJJJJJJJJJJJJJJJOOOOJJJHHHHHHHKK",
    "KKJJOOOIIIIIIITTTJJJJJJJJJJJJJJJJJJJOOOJJJHHHHHHHHTHKK",
    "KKOOOTTIIITTTTTTTTTTTJJJJJJJJJJJJOOOOJJJHHHHHHHHGGTHKK",
    "KKJJOOOTTTTTTTTTTTTTTTTTJJJJJJOOOOJJJHHHHHHHTTYGGGTHKK",
    "KKJJJJOOOOTTTTTTTTTTTTTJJJJJOOOJJJJHHHHHHHYYTTYGGGTHKK",
    "KKJJJJJJOOOOOTTTTTTTTJJJJOOOOJJJHHHHHHHHYYYYYYYGGGTHKK",
    "KKJJJJJJJJOOOOOOTTTJJJJOOOJJJHHHHHHHHYYYYYYYYYYGGGTHKK",
    "KKGFJJJJJJJJOOOOOOJJOOOOJJJHHHHHHHHIYYYYYYFFYYYGGGTHKK",
    "KKGFFFJJJJJJJJOOOOOOOJJJHHHHHHHHIIIYYYYTTYFFYYGGGGTHKK",
    "KKGFFFFYJJJJJJJJOOOJJHHHHHHHHIIIIIYYYYYTTYYYYYGGGGTHKK",
    "KKGFFFFYYYJJJJJJJJJHHHHHHHHIIIIIIYYYYYYYYYYYYYGGGGTHKK",
    "KKGFFFFYYYYYJJJJJHHHHHHHIIIIIIIIYYYYYYYYYYYYYYGGGGTHKK",
    "KKGFFFFYYYYYYYJJJHHHHYIIIIIIFFYYYYYYYYYYYYYYYYGGGGTHKK",
    "KKGFFFFTTYYYYYYIJHHYIIIIIIIIFFYYYYYYYYYYYYYYYYGGGGTHKK",
    "KKGFFFFTTYYYYYYIITYYIIIIIIIIYYYYYIIIYYYYYYYYYYGGGGTHKK",
    "KKGYFFFYYYYYYYYIITYYIIIIIIIYYYYYYIIIYYYYYYYYYOOGGGTHKK",
    "KKGYFFFFFYYYYYYIITYIIIIIIGGGYYYYYYYYYYYYYYYYGOOGGGTHKK",
    "KKGYFFFFFYYYYYYIITYIIIIYYGGGYYYYYYYYTTYYYYYGGGGGTTTHKK",
    "KKGYFFFYYYYYYYYIITYIIYYYYYYYYYYYYYYYTTYYYYGGGGTTTTTHKK",
    "KKGYFFFYYYYYYYYIITYYYYYYYYYYYYYYYYYYYYYYYGGGTTTTTTTHKK",
    "KKGYFFFFYYGGGYYIITYYYYYYYYYYYYYYYYYYYYYYGGTTTTTOOOJHKK",
    "KKGYFFFFYYGGGYYIITYYYYYYTTYYYYYYYYYYYYYGTTTTTOOOOOJHKK",
    "KKGYFFFFFYYYYYYIITYYYYYYTTYYYYGGGGGGGTTTTTOOOOOOJHHHKK",
    "KKGYYYFFFYYYYYYIITYYYYFFYYYYYGGGGGGTTTTTOOOOOOJHHHKKKK",
    "KKGYYYYYFFYYYTTIITYYFFYYYYYYGGGGGTTTTOOOOOOJJHHHKKKKK.",
    "KKGIIYYYYYYYYTTIITYYYYYYYYYGGGGTTTTOOOOOOJHHHHKKKKK...",
    "KKJJJIIYYYYYYYYIITYYYYYYYGGGTTTTOOOOOOJJHHHHKKKKK.....",
    "KKJJJJJIIYYYYYYIITYYYYYYGGTTTTOOOOOOJJHHHKKKKKK.......",
    "KKJJJJJJJIIYYYYIITYYYYYGTTTOOOOOOJJHHHHKKKKKK.........",
    "KKHHJJJJJJJJIYYIITGGGGTTTOOOOOOJJHHHHKKKKK............",
    "KKKHHHJJJJJJJJIIITGGTTOOOOOOJJHHHHHKKKKK..............",
    ".KKKKHHHJJJJJJJJITTTOOOOOOJJHHHHKKKKKK................",
    "..KKKKKHHHJJJJJJJJOOOOOJJJHHHHKKKKKK..................",
    "....KKKKKHHHJJJJJJOOOJJHHHHHKKKKK.....................",
    "......KKKKKHHHJJJJJJJHHHHKKKKKK.......................",
    "........KKKKKHHHJJJHHHHKKKKKK.........................",
    "..........KKKKKHHHHHHKKKKK............................",
    "............KKKKKHHKKKKK..............................",
    "..............KKKKKKKK................................",
    "................KKKK.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const squash = pulse(t, 6, 14, 16, 23) - .4 * pulse(t, 22, 26, 27, 34) + .2 * pulse(t, 32, 37, 38, 44);
    stretch(sponge, 24, 45, 1 + .057 * squash, 1 - .135 * squash);
    return canvas;
  };
})();
return castella_16bit;
},
function(){
const baumkuchen_16bit = (() => {
  // バウムクーヘン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", H: "#732620", J: "#9d391a", O: "#cb6019",
    T: "#eb8427", G: "#ffbd52", Y: "#ffeb72", I: "#ffe391",
    F: "#fff3bc"
  };

  const loaf = { x: -1, y: 9, rows: [
    ".....................KKKKKKKKK.....................",
    "...............KKKKKKOOOOOOOJJKKKKK................",
    ".............KKOOOOOOOOKKKKKOOOOOOJKKK.............",
    "..........KKKOOOOOOOKKK.....KKKOOOOOJJKK...........",
    "..KKKKKKKKOOOOOOOOKK...........KKOOOOOOJKKKKKKKKK..",
    ".KJJJJJJJOOOOOOOOK...............KOOOOOOJJJJJJJJJK.",
    "KHJJJJJOOOOOOOOOK.................KOOOOOOOJJJJJJJHK",
    "KHJJJJOOOOOOOOOOK.................KOOOOOOOOJJJJJJHK",
    "KHJTJOOOOOOOOOOK...................KOOOOOOOOJJJJJHK",
    "KHJTTTOOOOOOOOOK...................KOOOOOOOOOOOJJHK",
    "KHJTTTTOOOOOOOOK...................KOOOOOOOOOOOJJHK",
    "KHJTTIITOOOOOOOOK.................KOOOOOOOOOOOOJJHK",
    "KHJTTIITTTOOOOOOK.................KOOOOOOOOOOOOJJHK",
    "KHOTTIITTTTOOOOOOK...............KOOOOOOOOOOOOOJJHK",
    "KJOOTIITTTTTTOOOOOKK...........KKOOOOOOOOOOOOOOJJJK",
    "KJOOTIITTTTTTTTOOOOOKKK.....KKKOOOOOOOOOOOOOOOOJJJK",
    "KJOOTIIITTTGGTTTTOOOOOOKKKKKOOOOOOOOOOOOJJOOOOOJJJK",
    "KJOOTTIITTTGGTTTTOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOJJJK",
    "KJJOTTIITTTGGTTTTOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOJJJK",
    "KHJOTTIITTTGGTTTTOOOOOOOOOOOOOOOOOOOOOOOJJOOOOOJJHK",
    "KHJJTTIITTTGGGTTTOOOOOOOOOOOOOOOOOOOOOOOJJOOOJJJJHK",
    ".KHJOTIITTTTGGTTTOOOOOOOOOOOOOOOOOOJOOOOJJOOOJJJHK.",
    ".KHJJOIITTTTGGTTTTOOOOOOOOOOOOOOOOOJOOOOJJOOJJJJHK.",
    "..KHJJTTTTTTGGTTTTOTTOOOOOOOOOOOOOOJOOOOJJOJJJJHK..",
    "..KHHJJTTTTTGGTTTTOOOTTOOOOOOOOOOOOJOOOOJJJJJJHHK..",
    "...KHHJJTTTTTTTTTTOOOOOOOOOOOOOOOOOJOOOOJJJJJHHK...",
    "....KHHJJJTTTTTTTTOOOOOOOOOTTTTTOOOJOOOJJJJJHHK....",
    ".....KHHHJJJJTTTTTOOOOOOOOOOOOOOOOOJJJJJJJHHHK.....",
    "......KHHHHJJJJOTTOOOOOOOOOOOOOOOOJJJJJJHHHHK......",
    ".......KKHHHHJJJJJJJJOOOOOOOJJJJJJJJJJHHHHKK.......",
    ".........KKHHHHHJJJJJJJJJJJJJJJJJJJHHHHHKK.........",
    "...........KKHHHHHHHHJJJJJJJJJHHHHHHHHKK...........",
    ".............KKKHHHHHHHHHHHHHHHHHHHKKK.............",
    "................KKKKKHHHHHHHHHKKKKK................",
    ".....................KKKKKKKKK....................."
  ] };

  const rings = { x: -1, y: -1, rows: [
    ".....................KKKKKKKKK.....................",
    "................KKKKKJJJJJJJJJKKKKK................",
    "............KKKKJJJJJIIIIIIIIIJJJJJKKKK............",
    "..........KKHJJJIIIIIIOOOOOOOIIIIIIJJJHKK..........",
    "........KKJJJIIIOOYYOOGGGGGGGOOOOOOIIIJJJKK........",
    ".......KJJIIIOOYYYGGGGJJJJJJJGGGGGGOOOIIIJJK.......",
    ".....KKJJIIOFYYGGJJJJJIIIIIIIJJJJJGGGOOOIIJJKK.....",
    "....KHJIIIFFFFJJJIIIIIOOOOOOOIIIIIJJJGGGOIIIJHK....",
    "...KHJIIOFFFFJIIIIOOOOGJJJJJGOOOOIIIIJJGGOOIIJHK...",
    "...KJIIFFFFJJIIOOOGJJJJJJJJJJJJJGOOOIIJJGGOOIIJK...",
    "..KJIIFFFFJIIIOGGHJJJJJOOOOOJJJJJHGGOIIIJGGOIIIJK..",
    ".KHJIIFFGJIIIOGGHJJOOTOOOOOOOOOOJJHGGOIIIJGGOIIJHK.",
    ".KHJIIOGGJIIOGGHJOOTTTOOOOOOOOOOOOJHGGOIIJGGOIIJHK.",
    ".KJIIOGGJIIOGGHJOTTTTTOOOOOOOOOOOOOJHGGOIIJGGOIIJK.",
    "KHJIIOGGJIIOGGHOTTTTTTOKKKKKOOOOOOOOHGGOIIJGGOIIJHK",
    "KHJIIOGGJIIOGGHOTTTKKKK.....KKKKOOOOHGGOIIJGGOIIJHK",
    "KHHJIIOGGJIIOGGOTTK.............KOOOGGOIIJGGOIIJHHK",
    ".KHJIIOGGJIIIOGGTK...............KOGGOIIIJGGOIIJHK.",
    ".KHJIIIOGGJIIIOGTTK.............KOGGOIIIJGGOIIIJHK.",
    ".KHHJIIOOGGFFIIOOOGKKKK.....KKKKGOOOIIJJYGOOIIJHHK.",
    "..KHHJIIOOGGJFFIIIOOOOGKKKKKGOOOOIIIIJYYGOOIIJHHK..",
    "...KHHJIIIOGGGJFFIIIIIOOOOOOOIIIIIJJYYGGOIIIJHHK...",
    "...KHHHJJIIOOOGGGJJJJJIIIIIIIJJJJJYYGOOOIIJJHHHK...",
    "....KHHHJJIIIOOOGGGGGGJJJJJJJGGGGGGOOOIIIJJHHHK....",
    ".....KKHHHJJJIIIOOOOOOGGGGGGGOOOOTTTIIJJJHHHKK.....",
    ".......KHHHHHJJJIIIIIIOOOOOOOITTTIIJJJHHHHHK.......",
    "........KKHHHHHHJJJJJIIIIIIIIIJJJJJHHHHHHKK........",
    "..........KKHHHHHHHHHJJJJJJJJJHHHHHHHHHKK..........",
    "............KKKKHHHHHHHHHHHHHHHHHHHKKKK............",
    "................KKKKKHHHHHHHHHKKKKK................",
    ".....................KKKKKKKKK....................."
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
    const t = frame % 60;
    const turn = Math.sin(t * Math.PI / 30);
    const sy = 1 + turn * .115;
    paint(loaf);
    stretch(rings, 24, 20, 1, sy);
    const x = 10 + Math.round(3 * turn), y = 20 + Math.round(-14 * sy);
    span(x, y, 4, "F");
    span(x + 1, y - 1, 3, "Y");
    return canvas;
  };
})();
return baumkuchen_16bit;
}
]);
