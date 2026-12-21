window.pixelBatch("2051-16bit",[
function(){
const vanity_16bit = (() => {
  // ドレッサー　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1423", C: "#bef1ff", W: "#fffcf5", H: "#632134",
    J: "#8e3030", O: "#c45939", T: "#ef9054", G: "#ffbd32",
    Y: "#fff38b", I: "#fcc481", Z: "#447db4", X: "#70c6ec"
  };

  const base = { x: -1, y: 7, rows: [
    ".......KKKKK................................KKKKK.......",
    "......KKKKKKK..............................KKKKKKK......",
    ".....KKKOOOKKK............................KKKOOOKKK.....",
    ".....KKTTTOOKK............................KKTTTOOKK.....",
    "....KKKTTTOOKKK..........................KKKTTTOOKKK....",
    "....KKHTTTOOHKK..........................KKHTTTOOHKK....",
    "....KKHOOOOOHKK..........................KKHOOOOOHKK....",
    "....KKHOOOOOHKK..........................KKHOOOOOHKK....",
    "....KKKHOOOHKKK..........................KKKHOOOHKKK....",
    ".....KKHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHKK.....",
    ".....KKJHHHJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJHHHJKK.....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK.....",
    ".....KKJTTJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJTTJJKK.....",
    ".....KKJTTJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJTTJJKK.....",
    ".....KKJTTJJKK............................KKJTTJJKK.....",
    ".....KKJTTJJKK............................KKJTTJJKK.....",
    ".....KKJTTJJKK............................KKJTTJJKK.....",
    ".....KKJTTJJKK............................KKJTTJJKK.....",
    ".....KKJTTJJKK............................KKJTTJJKK.....",
    "...KKKKJTTJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJTTJJKKKK...",
    "..KKKKKJTTJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJTTJJKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOOOOOOOJJJJJJJJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTTTTTTTTTOOOOOOOJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKHHKKKKKKKKKKKKKKKKKKKKHOOHKKKKKKKKKKKKKKKKKKKKHHKK..",
    "..KKHKKKKKKKKKKKKKKKKKKKKKKOOKKKKKKKKKKKKKKKKKKKKKKHKK..",
    "..KKHKKKKKKKKKKKKKKKKKKKKKKOOKKKKKKKKKKKKKKKKKKKKKKHKK..",
    "..KKHKKKKKKKKKKKKKKKKKKKKKKOOKKKKKKKKKKKKKKKKKKKKKKHKK..",
    "..KKHKKKKKKKKKKKKKKKKKKKKKKOOKKKKKKKKKKKKKKKKKKKKKKHKK..",
    "..KKHKKKKKKKKKKKKKKKKKKKKKKOOKKKKKKKKKKKKKKKKKKKKKKHKK..",
    "..KKHHKKKKKKKKKKKKKKKKKKKKHOOHKKKKKKKKKKKKKKKKKKKKHHKK..",
    "..KKHHHKKKKKKKKKKKKKKKKKKHHHHHHKKKKKKKKKKKKKKKKKKHHHKK..",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    "..KKKKKJJJHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKHJJJHHHHKKKK..",
    "...KKKKJJJHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJHHHHKKK...",
    ".....KKJJJHHHHKKK........................KKJJJHHHKKK....",
    ".....KKJJJHHHHKK.........................KKJJJHHHKK.....",
    ".....KKJJJHHHHKK.........................KKJJJHHHKK.....",
    ".....KKJJJHHHHKK.........................KKJJJHHHKK.....",
    ".....KKJJJHHHHKK.........................KKJJJHHHKK.....",
    "....KKKOOOOOHHKK........................KKKOOOOOOKKK....",
    "....KKOOOOOOOKKK........................KKOOOOOOOOKK....",
    "....KKOOOOOOOKK.........................KKOOOOOOOOKK....",
    "....KKKOOOOOHKK.........................KKKOOOOOOKKK....",
    ".....KKKKKKKKKK..........................KKKKKKKKKK.....",
    "......KKKKKKKK............................KKKKKKKK......"
  ] };

  const drawer = { x: 4, y: 34, rows: [
    "..KKKKKKKKKKKKKKKKKK..",
    ".KJHHHHHHHHHHHHHHHHJK.",
    "KJJHHHHHHHHHHHHHHHHJJK",
    "KJJHHHHHHHHHHHHHHHHJJK",
    "KJJHHHHHHHHHHHHHHHHJJK",
    "KJTTTTTTTTTTTTTTTTTTJK",
    "KOTTTTTTTTOOOTTTTTTTOK",
    "KOOOOOOOOYWWGGOOOOOOOK",
    "KOOOOOOOHGGGGGHOOOOOOK",
    "KOOOOOOOOGGGGGOOOOOOOK",
    "KOJJJJJJJJHHHJJJJJJJOK",
    ".KJJJJJJJJJJJJJJJJJJK.",
    "..KKKKKKKKKKKKKKKKKK.."
  ] };

  const framewood = { x: 9, y: -2, rows: [
    "..............KKKKKKKKK..............",
    "...........KKKKKKKKKKKKKKK...........",
    ".........KKKKKKJJJJJJJKKKKKK.........",
    ".......KKKKKOOIIIIIIOJJJJKKKK........",
    "......KKKKOOOOOOHHHHHOOJJJJKKK.......",
    ".....KKKOOOOTHHHHHHHHHHHOJJJKKK......",
    "....KKKOOOTHHHHHHHHHHHHHHHJJJKKK.....",
    "...KKKOOTHHHHHHHHHHHHHHHHHHHJJKKK....",
    "..KKKOOTHHHHHHHHHHHHHHHHHHHHHJJKKK...",
    "..KKOOOHHHHHHHHHHHHHHHHHHHHHHHJJKKK..",
    ".KKKOOOHHHHHHHHHHHHHHHHHHHHHHHJJHKK..",
    ".KKOOOHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK.",
    ".KKOOOHHHHHHHHHHHHHHHHHHHHHHHHHJJHKK.",
    ".KKOOHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKK.",
    ".KKOOHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKK.",
    "KKKOOHHHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK",
    "KKHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKHJTHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK",
    "KKKJOTHHHHHHHHHHHHHHHHHHHHHHHHHHJJKKK",
    ".KKHJTHHHHHHHHHHHHHHHHHHHHHHHHHHJHKK.",
    ".KKHJHTHHHHHHHHHHHHHHHHHHHHHHHHHJHKK.",
    ".KKHHJHTHHHHHHHHHHHHHHHHHHHHHHHJHHKK.",
    ".KKKHJHTHHHHHHHHHHHHHHHHHHHHHHHJHKKK.",
    "..KKHHJHTHHHHHHHHHHHHHHHHHHHHHJHHKK..",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    ".....KKKHHJHHHHHHHHHHHHHHHJHHKKK.....",
    "......KKKHHHJHHHHHHHHHHHJHHHKKK......",
    ".......KKKHHHHHJHHHHHJHHHHHKKK.......",
    "........KKKKHHHHHHHHHHHHHKKKK........",
    ".........KKKKKKKHHHHHKKKKKKK.........",
    "...........KKKKKKKKKKKKKKK...........",
    "...............KKKKKKK..............."
  ] };

  const mirror = { x: 14, y: 3, rows: [
    "...........ZZZZZ...........",
    "........ZZZXXXXXZZZ........",
    "......ZZXCCCCWWWWWXZZ......",
    ".....ZXCCCCCWWWWWCCXXZ.....",
    "....ZCCCCCCWWWWWCCCCCXZ....",
    "...ZCCCCCCWWWWWCCCCCCCXZ...",
    "..ZCCCCCCWWWWWWCCCCCCXXXZ..",
    "..ZCCCCCWWWWWWCCCCCCXXXXZ..",
    ".ZCCCCCCWWWWWCCCCCCXXXXXXZ.",
    ".ZCCCCCWWWWWCCCCCCXXXXXXXZ.",
    ".CCCCCWWWWWCCCCCCCXXXXXXCC.",
    "ZCCCCWWWWWCCCCCCCXXXXXXCCCZ",
    "ZCCCWWWWWCCCCCCCXXXXXXCCCXZ",
    "ZCCWWWWWCCCCCCCXXXXXXCCCXXZ",
    "ZXWWWWWWCCCCCCXXXXXXCCCXXXZ",
    "ZXWWWWWCCCCCCXXXXXXCCCXXXXZ",
    ".ZCWWWCCCCCCXXXXXXCCCXXXXZ.",
    ".ZCWWCCCCCCXXXXXXCCCXXXXXZ.",
    ".ZXWCCCCCCCXXXXXCCCXXXXXXZ.",
    "..ZXCCCCCCXXXXXCCCXXXXXXZ..",
    "..ZXCCCCCXXXXXCCCXXXXXXXZ..",
    "...ZXCCCXXXXXCCCXXXXXXXZ...",
    "....ZXCXXXXXCCCXXXXXXXZ....",
    ".....ZXXXXXCCCXXXXXXXZ.....",
    "......ZZXXXCCXXXXXXZZ......",
    "........ZZZXXXXXZZZ........",
    "...........ZZZZZ..........."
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
    const t = frame % 72;
    paint(base);
    const swing = pulse(t, 3, 23, 26, 45);
    const sy = 1 - swing * .14;
    stretch(framewood, 27, 16, 1, sy);
    stretch(mirror, 27, 16, 1, sy);
    if (t >= 7 && t < 34) {
      const x = Math.round(9 + (t - 7) * 1.2);
      for (let y = -10; y <= 10; y++) {
        const u = x - Math.round(y / 2);
        if ((u - 27) ** 2 + y * y < 105) span(u, 16 + y, 2, "W");
      }
    }
    for (const dx of [0, 23]) {
      const slide = dx ? 0 : Math.round(5 * pulse(t, 22, 38, 49, 63));
      drawer.rows.forEach((row, j) => {
        const y = drawer.y + j + slide - 1;
        if (y < 38) return;
        for (let i = 0; i < row.length; i++) dot(drawer.x + dx + i, y, row[i]);
      });
    }
    return canvas;
  };
})();
return vanity_16bit;
},
function(){
const shoji_16bit = (() => {
  // 障子　12fps・78コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301a29", D: "#403047", H: "#652e25", J: "#93522d",
    O: "#b26f3d", T: "#e89c51", I: "#ebcfa9", F: "#fff4d9"
  };

  const rails = { x: -2, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKK",
    "KKHOOOOTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "...............................................................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKHIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIIIIIIIIIIIIOOOOOOOOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const rear = { x: 26, y: 4, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KHJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOHHHHHJHHHHHJHHHHHJHHHHHJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFFFJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFFIIJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFIIIJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFFIIIJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJFIIIIJJHK",
    "KHJOFFFFFJFFFFFJFFFFFJIIIIIJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFFFFFJFFFFFJFFFFIJIIIIIJJHK",
    "KHJOFFFFFJFFFFFJFFFIIJIIIIIJJHK",
    "KHJOFFFFFJFFFFFJFFFIIJIIIIIJJHK",
    "KHJOFFFFFJFFFFFJFFIIIJIIIIIJJHK",
    "KHJOFFFFFJFFFFFJFIIIIJIIIIIJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFFFFFJFFFFFJIIIIIJIIIIIJJHK",
    "KHJOFFFFFJFFFFIJIIIIIJIIIIIJJHK",
    "KHJOFFFFFJFFFIIJIIIIIJIIIIIJJHK",
    "KHJOFFFFFJFFFIIJIIIIIJIIIIIJJHK",
    "KHJOFFFFFJFFIIIJIIIIIJIIIIIJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFFFFFJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOFFFFFJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOFFFFIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOFFFFIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOFFFIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJOFIIIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOIIIIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOIIIIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOIIIIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOIIIIIJIIIIIJIIIIIJIIIIIJJHK",
    "KHJOHHHHHJHHHHHJHHHHHJHHHHHJJHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTJHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTJHK",
    "KHJJJJJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const front = { x: 1, y: 4, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KHTJJJJJJJJJJJJJJJJJJJJJJJJOOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOOOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOOOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFFJOHK",
    "KHTOFFFFFOFFFFFOFFFFFOFFFFIJOHK",
    "KHTHOOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHHDHFFFFOFFFFFOFFFFFOFFIIIJOHK",
    "KHHDHFFFFOFFFFFOFFFFFOFFIIIJOHK",
    "KHHDHFFFFOFFFFFOFFFFFOFIIIIJOHK",
    "KHHDHFFFFOFFFFFOFFFFFOIIIIIJOHK",
    "KHHDHFFFFOFFFFFOFFFFFOIIIIIJOHK",
    "KHHDHOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHHDHFFFFOFFFFFOFFFIIOIIIIIJOHK",
    "KHTHFFFFFOFFFFFOFFFIIOIIIIIJOHK",
    "KHTOFFFFFOFFFFFOFFIIIOIIIIIJOHK",
    "KHTOFFFFFOFFFFFOFIIIIOIIIIIJOHK",
    "KHTOFFFFFOFFFFFOIIIIIOIIIIIJOHK",
    "KHTOOOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHTOFFFFFOFFFFIOIIIIIOIIIIIJOHK",
    "KHTOFFFFFOFFFFIOIIIIIOIIIIIJOHK",
    "KHTOFFFFFOFFFIIOIIIIIOIIIIIJOHK",
    "KHTOFFFFFOFFIIIOIIIIIOIIIIIJOHK",
    "KHTOFFFFFOFIIIIOIIIIIOIIIIIJOHK",
    "KHTOOOOOOOOOOOOOOOOOOOOOOOOJOHK",
    "KHTOFFFFFOIIIIIOIIIIIOIIIIIJOHK",
    "KHTOFFFFFOIIIIIOIIIIIOIIIIIJOHK",
    "KHTOFFFFIOIIIIIOIIIIIOIIIIIJOHK",
    "KHTOFFFIIOIIIIIOIIIIIOIIIIIJOHK",
    "KHTOFFIIIOIIIIIOIIIIIOIIIIIJOHK",
    "KHTOJJJJJJJJJJJJJJJJJJJJJJJOOHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTTTTOHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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
    const t = frame % 78;
    const open = pulse(t, 6, 31, 43, 70);
    paint(rails);
    paint(rear);
    paint(front, Math.round(22 * (.5 - .5 * Math.cos(open * Math.PI))));
    return canvas;
  };
})();
return shoji_16bit;
},
function(){
const floorcushion_16bit = (() => {
  // 座布団　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21142a", D: "#21204e", B: "#353575", S: "#4954a7",
    A: "#6578d3", C: "#96b2fa", T: "#ef9945", I: "#ffdc98"
  };

  const seat = { x: -2, y: -1, rows: [
    "....................................................KKKK.........",
    "...................................................KKKKKKK.......",
    ".................................................KKKKDDKKKK......",
    "................................................KKKKDDDADKK......",
    "........................................KKKKKKKKKKDDDAADDKK......",
    "...................................KKKKKKKKKKKKKKDDDDDDDDKK......",
    "..............................KKKKKKKKKKKSSSSSSSSSSSSDDDKKK......",
    "........................KKKKKKKKKKKKSSSAAAAAAAAAAASSSDDDKK.......",
    "....................KKKKKKKKKKKBSSSAAAAAAAAAAAAAASSSSDDKKK.......",
    ".................KKKKKKKKBBSSSSACCCAAAAAAAAAAAAAASBSSDKKK........",
    "..KKKK.........KKKKKKDSSSSSACCCCCCAAAAAAAAAAAAAABBSSSDDKK........",
    ".KKKKKKK.....KKKKKSSSSSACCCCCCCCAAAAAAAAAAAAAAABBSSSSDDKK........",
    "KKKDDKKKKKKKKKKKSSSAACCCCCCCCCAAAAAAAAAAAAASSBBBSSSSSDDKK........",
    "KKDDDDDKKKKKKKSSSAACCCCCCCCCAAAAAAAAASSSSSSSBBBSSSSSSSDKK........",
    "KKKSDDDDDKKDSSAAACCCCCCCCAAAAAAAAASSSSSSSSBBBBSSSSSSSSDKKK.......",
    ".KKKSSDDDDSSAAACCCCCCAAAAAAAAASSSSSSSSSSSBBBSSSSSSSSSSDDKK.......",
    "..KKKDSDSSAAACCCAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSDKKK......",
    "...KKKDDBBSSAAAAAAAAAAAASSSSSSSSSSSSSSBSSSSSSSSSSSSSSSSDDKK......",
    "....KKDDSSBBBBSSAAAASSSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSDDKKK.....",
    "...KKKDDSSSSBBBBBBBBBBBBSSSSSSSSSSBBBSSSSSSSSSSSSSSSSSSSDDKK.....",
    "...KKDDDSSSASSSBBBBBSSSSSSSSSSSSBBBBSSSSSSSSSSSSSSSSSSSSDDKKK....",
    "...KKDDDSSSAASSSSSSSSSSBBBBBBIIIIBBSSSSSSSSSSSSSSSSSSSSSDDDKK....",
    "...KKDDDSSSSAASSSSSSSSSSSBBBBIIIIDBSSSSSSSSSSSSSSSSSSASSSDDKK....",
    "...KKKDDBSSSAAASSSSSSSSSSSSBDDDDTTDBBBSSSSSSSSSSSSSSASSSSDDKK....",
    "....KKKDBSSSAAAASSSSSSSSSSSBBDDDDDBBBBBBSSSSSSSSSSSASSSSBBDKK....",
    ".....KKDBSSSAAAASSSSSSSSSSBBBBDDDSSSSSSSSSSSSSSSSSASSSSSBBKKK....",
    ".....KKDBSSSSAAAASSSSSSSSSBBBSSSSSSSSSSSSSBBBBBBBAASSSSBBBKK.....",
    ".....KKDBSSSSAAAASSSSSSSSBBSSSSSSSSSSSSSSSSSBBBBBBBSSSBBBDKK.....",
    ".....KKDBSSSSAAAAASSSSSSBSSSSSSSSSSSSSSSSSSSAAABBBBBBBBBBDKK.....",
    ".....KKDBSSSSAAAAASSSSSSSSSSSSSSSSSSSSSSSSAAAAASSSBBBBBBBDKK.....",
    ".....KKDBBSSSSAAAASSSSSSSSSSSSSSSSSSSAAAAAAAAASSSSSSBDDBBDKKKKKK.",
    ".....KKDDBBSSSAAAASSSSSBBSSSSAAAAAAAAAAAAAAASSSSSSBDDBBBDKKKKKKKK",
    ".....KKKDDBBSSSAAASSSBBBAAAAAAAAAAAAAAAASSSSSSSBBDDBBBBBDDKKDDDKK",
    "......KKDDBBSSSAASSABBBAAAAAAAAAAAAASSSSSSSSBBBDDBBBBBDDDDDDDDDKK",
    "......KKKDDBBSSSASSBBSSSSAAAAAAASSSSSSSSSBBBBDDBBBBBDDDDDSSSSDKKK",
    ".......KKDDDBBSSASBBSCCCSSSSSSSSSSSSSSBBBBBBBBBBBDDDDKKKDDDDDDKK.",
    ".......KKKDDBBSSSBCCCSSSSSSSSSSSSSSBBBBBBBBBBBBDDDDKKKKKKKDDKKKK.",
    "........KKDDBBSSBSSSSSSSSSSSSSSBBBBBBBBBBBBBBDDDDKKKKK.KKKKKKKK..",
    "........KKKDBSSBSSSSSSSSSBBBBDDDDBBBBBBBBBDDDDDKKKKK.....KKKK....",
    ".........KKDBSSSSSSBBBDDDDDDDBBBBBBBBBBBDDDDDKKKKK...............",
    ".........KKDBSSBBBDDDDBBBBBBBBBBBBBDDDDDDDDKKKKK.................",
    "....KKKKKKKDBBBBBBBBBBBBBBBBDDDDDDDDDDDDDKKKKK...................",
    "...KKKKKKKDDBBBBBBBBDDDDDDDDDDDDDDDDKKKKKKKK.....................",
    "...KKDDKKDDDBBBBDDDDDDDDDDDDDKKKKKKKKKKKKK.......................",
    "...KKKDDDDSDBBDDDDDDDDKKKKKKKKKKKKKKK............................",
    "....KKDDSSDDDDDKKKKKKKKKKKKKKK...................................",
    "....KKKDDDDDDDKKKKKKKKK..........................................",
    ".....KKDDDDDDDKK.................................................",
    ".....KKKKKDDDKKK.................................................",
    "......KKKKKKKKK..................................................",
    ".........KKKKK..................................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const sink = pulse(t, 6, 21, 29, 46) - .17 * pulse(t, 43, 48, 50, 55);
    wave(seat, x => (Math.cos((x - 29) / 8) * 2.75 + 1.1) * sink);
    return canvas;
  };
})();
return floorcushion_16bit;
},
function(){
const roundfan_16bit = (() => {
  // うちわ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221b31", C: "#aaebfc", W: "#fffcf5", H: "#783725",
    J: "#a84e29", T: "#ef9945", Y: "#fff38b", I: "#ffdc98",
    Z: "#176da6", X: "#58bbe9", d: "#80c4e1"
  };

  const fan = { x: -24, y: -2, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKXXXXXXXKKKKKKKK.............",
    "...........KKKKKKXXXCCCCCCCXXXXXKKKKKK...........",
    "..........KKKKXXCCCCCCCCCCCCCCCXXXXKKKK..........",
    "........KKKKXCCCCCCCCCCCCCCCCCCCCCXXXKKKK........",
    ".......KKKKCCCCCCCWWCCCCdCCCCdCCCCCCXXKKKK.......",
    "......KKKZCCCCCCWWCdCCCCdCCCCdCCCCCCCXXZKKK......",
    ".....KKKZCCCCCWWCCCdCCCCdCCCCdCCCdCCCCXXZKKK.....",
    "....KKKZCCCCCWWWCCCdCCCCdCCCCdCCCdCCCCCXXZKKK....",
    "....KKZCCCCdWWWCdCCCdCCCdCCCdCCCdCCCCdCCXXZKK....",
    "...KKKCCCCCWWWCCdCCCdCCCdCCCdCCCdCCCCdCCCXXKKK...",
    "..KKKCCCCCWWWCCCdCCCdCCCdCCCdCCCdCCCdCCCCCXXKKK..",
    "..KKZCCCdWWWdCCCCdCCdCCCdCCCdCCCdCCCdCCCdCXXZKK..",
    ".KKKCCCCWWWCCdCCCdCCdCCCdCCCdCCdCCCdCCCdCCCXXKKK.",
    ".KKZCCCWWWCCCdCCCdCCdCCCdCCCdCCdCCCdCCCdCCCXXZKK.",
    ".KKZCCdWWCdCCCdCCdCCCdCCdCCdCCCdCCdCCCdCCCdXXZKK.",
    ".KKCCCCdCCCdCCdCCCdCCdCCdCCdCCdCCCdCCdCCCdCCXZKK.",
    "KKKCCWWCdCCdCCCdCCdCCdCCdCCdCCdCCdCCCdCCdCCCXXKKK",
    "KKZCCWWCdCCCdCCdCCdCCdCCdCCdCCdCCdCCdCCCdCCXXXZKK",
    "KKZCCWWCCdCCdCCCdCCdCdCCdCCdCdCCdCCCdCCdCCXXXXZKK",
    "KKZCCWWCCCdCCdCCdCCdCdCCdCCdCdCCdCCdCCdCCXXXXXZKK",
    "KKZXCWWCCCCdCCdCCdCdCCdCdCCdCdCdCCdCCdCXXXXXXXZKK",
    "KKZZCCCCCCCCdCdCCdCCdCdCdCdCCdCdCCdCdCXXXXXXXZZKK",
    "KKKZCXCCCCCCCdCdCCdIdIdCICdIdICdCdCdCXXXXXXXXZKKK",
    ".KKZXCXXCCCCCdCCdIdIdIdCICdIdIdIdCCdXXXXXXXXXZKK.",
    ".KKZXCCXXCCCCCdCdCICIIdCICdIICdIdXdXXXXXXCXXXZKK.",
    ".KKZZXCCXXXCCCCICdIdIdICICIdIdIdXdXXXXXXCXXXZZKK.",
    ".KKKZXXCXXXXXCICICdIIdICICIdIddXdXIXXXXCXXXXZKKK.",
    "..KKZZXXCXXXXXXIXIdIdIIdIdIIdIddIIXXXXCXXXXZZKK..",
    "..KKKZZXXCXXXXXXIIXdIIIdIddIddXdIXXXXCXXXXZZKKK..",
    "...KKKZZXXCXXXXXXIIXIIIdIddddXdIXXXXXXXXXZZKKK...",
    "....KKZZZTXCXXXXXXIIdIIIIIIdddIXXXXXXXXXZZZKK....",
    "....KKKZZZTTXXXXXXXIIIIIIIdddIXXXXXXTTXZZZKKK....",
    ".....KKKZZZTTTXXXXXIIdIIIdddIIXXXXTTTXZZZKKK.....",
    "......KKKZZZXTTTXXXXIIIIdddIIXXXTTTTXZZZKKK......",
    ".......KKKKZZZTTTTXXXIIIdddIXTTTTTTZZZKKKK.......",
    "........KKKKZZZTTTTTXXIIddITTTTTTTZZZKKKK........",
    "..........KKKKZZTTTTTTXIdITTTTTTTZZKKKK..........",
    "...........KKKKKKZTTTTTTTTTTTTTTKKKKKK...........",
    ".............KKKKKKTTTTTTTTTTTKKKKKK.............",
    "................KKKKKTTTTTTTKKKKK................",
    "..................KKKKTTTTTKKKK..................",
    "...................KKKJJJJJKKK...................",
    "...................KKJYYYYYJKK...................",
    "...................KKJJJJJJJKK...................",
    "...................KKKJJJJJKKK...................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHITTHKK....................",
    "....................KKHTTTHKK....................",
    "....................KKHTTTHKK....................",
    "....................KKHTTTHKK....................",
    "....................KKKHHHKKK....................",
    ".....................KKKKKKK.....................",
    "......................KKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 10, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase = t * Math.PI / 12;
    const angle = Math.sin(phase);
    const width = .84 + .16 * Math.cos(phase * 2);
    const center = 51;
    fan.rows.forEach((row, j) => {
      const y = fan.y + j;
      const scale = width + (1 - width) * Math.max(0, Math.min(1, (y - 31) / 10));
      const x0 = Math.round((center - y) * (.18 * angle) + Math.max(0, 36 - y) ** 2 * .003 * Math.cos(phase));
      const left = Math.round(fan.x * scale);
      for (let i = left; i <= -left; i++) {
        const c = row[Math.round(i / scale) - fan.x];
        if (c) dot(i + x0, y, c);
      }
    });
    return canvas;
  };
})();
return roundfan_16bit;
},
function(){
const shoehorn_16bit = (() => {
  // 靴べら　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#763125", J: "#9e4817", O: "#ca6321",
    T: "#ef9533", G: "#ffb843", Y: "#ffedac", I: "#ffcf73"
  };

  const wood = { x: -1, y: -1, rows: [
    "...........................................KKKKK.......",
    ".........................................KKKKKKKKK.....",
    ".......................................KKKKKHHHKKKKK...",
    "......................................KKKKHHOTTHHKKKK..",
    ".....................................KKKHOTTHHHTOHHKK..",
    "....................................KKKHOTTHKKKHTOOKKK.",
    "....................................KKHHTTHKKKKKHOOHKK.",
    "...................................KKKHOTHKKK.KKKHOOKKK",
    "..................................KKKHOTGHKK...KKHOOHKK",
    ".................................KKKHHTGGHKKK.KKKHOOHKK",
    ".................................KKHHTGGGTHKKKKKHOOHKKK",
    "................................KKKHOGGGTTOHKKKHOOHKKK.",
    "...............................KKKHOTGGTTOOOHHHOOHHKK..",
    "..............................KKKHHTGGGTTOOOOOOOHHKKK..",
    "..............................KKHHTGGGTTOOOOOOOHHKKK...",
    ".............................KKKHOGGGTTOJOOOOOHHKKK....",
    "............................KKKHHGGGTTOJOOOOHHHKKK.....",
    "...........................KKKHHGGGTTJJOOOOHHKKKK......",
    "..........................KKKHHGGGTTJOOOOOHHKKKK.......",
    ".........................KKKHHTGGTTJOOOOHHHKKK.........",
    ".......................KKKKHHTGGGTJOOOOHHKKKK..........",
    "......................KKKKHHTGGGTJOOOOHHKKKK...........",
    ".....................KKKHHOTGGGJJOOOHHHKKK.............",
    "....................KKKHHTTTGGJTOOOHHKKKK..............",
    "...................KKKHHTTTTTJTOOOHHKKKK...............",
    "..................KKKHHTTTTTTTJOHHHKKK.................",
    "................KKKKHHTTTITTTJOHHKKKK..................",
    "...............KKKKHHTTIITTOJJOHKKKK...................",
    ".............KKKKHHHTTIITTOJJOHHKK.....................",
    "............KKKKHHTTIIITTOJJOHHKKK.....................",
    "...........KKKHHHTIIIITTOJJJOHKKK......................",
    ".........KKKKHHHTIIIITTOJJJOHHKK.......................",
    "........KKKKHHTTIYIITTTJJJJOHKKK.......................",
    "......KKKKHHHTIIYIITTTOJJJOHKKK........................",
    ".....KKKKHHHTIYYIITTTOJJJOHHKK.........................",
    "....KKKHHHTTIYIIITTTOJJJJOHKKK.........................",
    "....KKHHHTIIYIIITTTTJJJJOHHKK..........................",
    "...KKKHHTIYYIIITTTTJJJJJOHKKK..........................",
    "...KKHTTIYIIIITTTTJJJJJOHHKK...........................",
    "..KKKTIIYIIIITTTTOJJJJJOHKKK...........................",
    "..KKHIIIIIIITTTTTJJJJJOHHKK............................",
    ".KKKIIIIIIITTTTTJJJJJJOHKKK............................",
    ".KKHIIIIIITTTTTOJJJJJOHHKK.............................",
    "KKKHIIIIITTTTTOJJJJJJOHKKK.............................",
    "KKHHIIIITTTTTOOJJJJJOHHKK..............................",
    "KKHHTIIITTTTOOJJJJJJOHKKK..............................",
    "KKHOTIITTTTOOJJJJJJOHHKK...............................",
    "KKKOOIITTTOOOJJJJTOHHKKK...............................",
    ".KKHOITTTOOOJJJJTOHHKKK................................",
    ".KKHHOOTOOJJJJJTOHHKKK.................................",
    ".KKHHOOOJJJJJJTOHHHKK..................................",
    ".KKKHHOJJJJJJTOHHHKKK..................................",
    "..KKKHHHHHJJTOHHHKKK...................................",
    "...KKKKHHHHHHHHHKKK....................................",
    "....KKKKHHHHKKKKKK.....................................",
    "......KKKKKKKKKKK......................................",
    ".......KKKKKK.........................................."
  ] };

  const grain = { x: 9, y: 10, rows: [
    "..............................I",
    ".............................I.",
    "............................I..",
    "............................I..",
    "...........................I...",
    "..........................I....",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "................T..............",
    "..............GT...............",
    ".............G.T...............",
    "............G.T................",
    "...........G.T.................",
    "..........G..T.................",
    ".........G..T..................",
    "........G......................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "....YY.........................",
    "...YYY.........................",
    "..YYY..........................",
    ".YYY...........................",
    "YYY............................",
    "YY............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const roll = Math.sin(a) * .044;
    tilt(wood, 34, 17, roll);
    tilt(grain, 34, 17, roll, Math.round(Math.sin(a) * 1.7), Math.round(Math.sin(a) * 1.7));
    return canvas;
  };
})();
return shoehorn_16bit;
},
function(){
const contactcase_16bit = (() => {
  // コンタクトレンズケース　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231b32", S: "#8393b4", A: "#afc3e2", C: "#dfefff",
    W: "#fffcf5", M: "#922250", Z: "#108398", X: "#24ccb8",
    b: "#2453aa", c: "#198fe5", d: "#5bd4ff", n: "#bffbff",
    m: "#ca3764", r: "#e95980", p: "#ff91ae", u: "#ffced6"
  };

  const casebody = { x: -2, y: 11, rows: [
    "..........................................KKKKKKKKKK.............",
    "..............KKKKKKK....................KKKKKKKKKKKK............",
    "..........KKKKKKKKKKKKKKK...............KKKAAAAAAAAKKKK..........",
    "........KKKKKKKCCCCCKKKKKKK...........KKKKCAAAAAAAACKKKKK........",
    ".......KKKKCCCCCCCCCCCCCKKKK.........KKKKCCCCCCCCCCCCCKKKK.......",
    ".....KKKKCCCCCCCCCCCCCCCCCKKKKKKKKKKKKKCCWCCCCCCCCCCWWCCKKKK.....",
    "....KKKKCCCCCCCCCCCCCCCCCCCKKKKKKKKKKKCWWWCCCCCCCCCCWWWWCKKKK....",
    "...KKKCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWSSCCCCCCCCSSSWWWCCKKK...",
    "...KKCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWSSZZZZZZZZZZZSSWWWWCKK...",
    "..KKKCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWSSSZZZZXXXXXZZZZSSSWWWKKK..",
    ".KKKCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWSSZZZXXXCCCCCXXXZZZSSWWCKKK.",
    ".KKCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSSZXXXCCCCCCCCCXXXZSSSWWCKK.",
    ".KKCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSZXXCCCCWWCCCCCCCXXZSSWWCKK.",
    "KKKCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSXXCCCCWWWCCCCCWCCXXSSWWWKKK",
    "KKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWSSZXXCCCWWWCCCCCWCCCXXZSSWWCKK",
    "KKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWSSXXCCCWWWCCCCCWCCCCCXXSSWWCKK",
    "KKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWSSXXCCWWWCCCCCWCCCCCCXXSSWWCKK",
    "KKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSXXCCWWCCCCCWCCCCCCCXXSWWWCKK",
    "KKCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSXXCCCCCCCWCCCCCCCXXSSWWCCKK",
    "KKSCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWSSXXCCCCCCWCCCCCCCCXXSSWWCSKK",
    "KKSCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWSSXXCCCCCCCCCCCCCXXSSWWCCSKK",
    "KKSCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWSSXXXCCCCCCCCCXXXSSWWWCCSKK",
    "KKKSCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWSSXXXCCCCCXXXSSWWWWCCSKKK",
    ".KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWSSSSXXXXXSSSSWWWCCCSSKK.",
    ".KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWWSSSSSWWWWWWCCCCSSKK.",
    ".KKKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWCCCCCSSKKK.",
    "..KKKSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWCCCCCCCSSSKKK..",
    "...KKSSSSCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCCCCCSSSSKK...",
    "...KKKSSSSSCCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCCCSSSSSKKK...",
    "....KKKKSSSSSSSCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSCCCCCSSSSSSSKKKK....",
    ".....KKKKSSSSSSSSSSSSSSSSSKKKKKKKKKKKKKSSSSSSSSSSSSSSSSSKKKK.....",
    ".......KKKKSSSSSSSSSSSSSKKKKKKKKKKKKKKKKKSSSSSSSSSSSSSKKKK.......",
    "........KKKKKKKSSSSSKKKKKKK...........KKKKKKKSSSSSKKKKKKK........",
    "..........KKKKKKKKKKKKKKK...............KKKKKKKKKKKKKKK..........",
    "..............KKKKKKK.......................KKKKKKK.............."
  ] };

  const blue = { x: 0, y: 9, rows: [
    ".............KKKKK.............",
    ".........KKKKdddddKKKK.........",
    ".......KKdddddddddddddKK.......",
    ".....KKdddnnnnnnnnndddddKK.....",
    "....KdddWWdddcccccddddddddK....",
    "...KdddWWWccccccccccccdddddK...",
    "..KdddWWWccccdddddccccccddddK..",
    ".KdddWWWcddddCCCCCddddcccddddK.",
    ".KddWWWcdddddddddddddddcccdddK.",
    ".KdWWWcdddddddddddddddddccdddK.",
    "KddWWcdddddddddddddddddddccdddK",
    "KdddcdddddddddddddddddddddcdddK",
    "KdddcdddddddddddddddddddddcdddK",
    "KcdddddddddddddddddddddddddddcK",
    "KcdddcdddddddddddddddddddcdddcK",
    "KcddddcdddddddddddddddddcddddcK",
    "KbcddddcdddddddddddddddcddddcbK",
    "KbcbdddddddddddddddddddddddccbK",
    "KbcbcdddddddddddddddddddddbccbK",
    "KbbbccbdddddddddddddddddccbcbbK",
    ".KbbccbccdddddddddddddbcccbbbK.",
    ".KbbbcbcccbccdddddbcccbcccbbbK.",
    "..KbbbbcccbcccbcccbcccbcbbbbK..",
    "..KbbbbbbcbcccbcccbcccbbbbbbK..",
    "...KbbbbbbbbbcbcccbbbbbbbbbK...",
    "....KKbbbbbbbbbbbbbbbbbbbKK....",
    "......KbbbbbbbbbbbbbbbbbK......",
    ".......KKbbbbbbbbbbbbbKK.......",
    ".........KKKKbbbbbKKKK.........",
    ".............KKKKK............."
  ] };

  const rose = { x: 30, y: 9, rows: [
    ".............KKKKK.............",
    ".........KKKKpppppKKKK.........",
    ".......KKpppppppppppppKK.......",
    ".....KKpppuuuuuuuuupppppKK.....",
    "....KpppWWppprrrrrppppppppK....",
    "...KpppWWWrrrrrrrrrrrrpppppK...",
    "..KpppWWWrrrrppppprrrrrrppppK..",
    ".KpppWWWrppppuuuuupppprrrppppK.",
    ".KppWWWrppppppppppppppprrrpppK.",
    ".KpWWWrppppppppppppppppprrpppK.",
    "KppWWrppppppppppppppppppprrpppK",
    "KppprppppppppppppppppppppprpppK",
    "KppprppppppppppppppppppppprpppK",
    "KrppppppppppppppppppppppppppprK",
    "KrppprppppppppppppppppppprppprK",
    "KrpppprppppppppppppppppprpppprK",
    "KMrpppprppppppppppppppprpppprMK",
    "KMrmppppppppppppppppppppppprrMK",
    "KMrmrpppppppppppppppppppppmrrMK",
    "KMMmrrmppppppppppppppppprrmrMMK",
    ".KMmrrmrrpppppppppppppmrrrmMMK.",
    ".KMMMrmrrrmrrpppppmrrrmrrrmMMK.",
    "..KMMMmrrrmrrrmrrrmrrrmrMMMMK..",
    "..KMMMmMMrmrrrmrrrmrrrmMMMMMK..",
    "...KMMMMMMmMMrmrrrmMMMmMMMMK...",
    "....KKMMMMMMMMmMMMmMMMMMMKK....",
    "......KMMMMMMMMMMMMMMMMMK......",
    ".......KKMMMMMMMMMMMMMKK.......",
    ".........KKKKMMMMMKKKK.........",
    ".............KKKKK............."
  ] };

  const inside = { x: 30, y: -6, rows: [
    ".............KKKKK.............",
    ".........KKKKmmmmmKKKK.........",
    ".......KKmmmmpppppmmmmKK.......",
    "......KmmpppppppppppppmmK......",
    "....KKmppppppuuuuuppppppmKK....",
    "...KmpppppuuuuuuuuuuupppppmK...",
    "..KmppppuuuuWWWWWWuuuuuppppmK..",
    "..KppppuuurrrrrrrrrrruuuppppK..",
    ".KppppuurrrrruuuuurrrrruuppppK.",
    ".KpppuurrruuuuuuuuuuurrruupppK.",
    "KmpppuurruuuuuuuuuuuuurruupppmK",
    "KpppuurruuuuuuuuuuuuuuurruupppK",
    "KpppuurruuuuuuuuuuuuuuurruupppK",
    "KpppuurruuuuuuuuuuuuuuurruupppK",
    "KmpppuurruuuuuuuuuuuuurruupppmK",
    ".KpppuurrruuuuuuuuuuurrruupppK.",
    ".KppppuurrrrruuuuurrrrruuppppK.",
    "..KppppuuurrrrrrrrrrruuuppppK..",
    "..KmppppuuuuurrrrruuuuuppppmK..",
    "...KmpppppuuuuuuuuuuupppppmK...",
    "....KKmppppppuuuuuppppppmKK....",
    "......KmmpppppppppppppmmK......",
    ".......KKmmmmpppppmmmmKK.......",
    ".........KKKKmmmmmKKKK.........",
    ".............KKKKK............."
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

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const t = frame % 72;
    paint(casebody);
    paint(blue);
    const open = pulse(t, 8, 30, 44, 66);
    if (open < .55) {
      stretch(rose, 45, 15, 1, Math.max(.18, 1 - open * 1.58));
    } else {
      stretch(inside, 45, 16, 1, (open - .5) * 2);
      if (open > .83) {
        const dx = Math.round(3 * Math.sin(t * Math.PI / 12));
        shine(46 + dx, 27, 2);
      }
    }
    return canvas;
  };
})();
return contactcase_16bit;
},
function(){
const lashcurler_16bit = (() => {
  // ビューラー　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#3d334c", B: "#6d6684", S: "#9195b1",
    A: "#c1c8e2", C: "#e8eeff", W: "#fffcf5"
  };

  const back = { x: 9, y: 0, rows: [
    "...........KKKKKKKKKKKKKK..........",
    ".......KKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKAAAAAAAAAAAAKKKKKKK....",
    "...KKKKKAAAAWWWWWWWWAAAAAAAAKKKK...",
    "..KKKBAAWWWWAAAAAAAAAAAAAAAAAAKKK..",
    ".KKKBWWWAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    "KKKAAAAAAABBBBBBBBBBBBBBAAAAAAABKK.",
    "KKAAABBBBBBBBBBBBBBBBBBBBBBBBAAAKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKBBBBBBBBKKKKKKKKKKKKKBBBBBBBBKKK",
    ".KKBBBBBBKKKKKKKKKKKKKKKKKBBBBBBKK.",
    ".KKKBBSSSKKK...........KKKBCCBBKKK.",
    "..KKBBSSSKK.............KKCCCBBKK..",
    "..KKBBSSSKK.............KKCCCBBKK..",
    "..KKBBSSSKKK...........KKKCCCBBKK..",
    "..KKBBSSSBKK...........KKBCCCBBKK..",
    "..KKBBBSSBKK...........KKBCCBBBKK..",
    "..KKBBBSSSKK...........KKBCCBBBKK..",
    "..KKBBBSSSKK...........KKCCCBBBKK..",
    "..KKBBBSSSKK...........KKCCCBBBKK..",
    "..KKBBBSSSKKK.........KKKCCCBBBKK..",
    "..KKBBBSSSBKK.........KKBCCCBBBKK..",
    "..KKBBBBSSBKK.........KKBCCBBBBKK..",
    "..KKKBBBSSSKKK.......KKKBCCBBBKKK..",
    "...KKBBBSSSBKKK.....KKKBCCCBBBKK...",
    "...KKKBBBSSBBKKKKKKKKKBBCCBBBKKK...",
    "....KKBBBBSBBKKKKKKKKKBBCBBBBKK....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKBBBBBCCCCCAAAAAABBBBBKK.....",
    ".....KKKBBDSSSSSSSSSSSSBDBBKKK.....",
    "......KKBBDBSSSSSSSSSSBBDBBKK......",
    "......KKKBBDBBBBBBBBBBBDBBKKK......",
    ".......KKKKBDDDDDDDDDDDBKKKK.......",
    "........KKKKKBKKKKKKKBKKKKK........",
    "..........KKKKKKKKKKKKKKK..........",
    "............KKK.....KKK............"
  ] };

  const press = { x: 13, y: 11, rows: [
    ".......KKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKK...",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKSSSSSSSSSSSSSKKKKKKK",
    ".KKKSSSSSSSSSSSSSSSSSSSKKK.",
    ".KBSSCCCCCCCCCCCCCCCCSSSBK.",
    "..KBSSSSSSSSSSSSSSSSSSSBK..",
    "...KBBBBBBBBCCBBBBBBBBBK...",
    "....KKKBBBBBCCBBBBBBKKK....",
    ".......KKBBBCCBBBBKK.......",
    "........KBBBCCBBBBK........",
    ".........KBBCCBBBK.........",
    ".........KBBCCBBBK.........",
    ".........KBBCCBBBK.........",
    ".........KBBCCBBBK.........",
    ".........KBBBBBBBK.........",
    "..........KBBBBBK..........",
    "..........KBBBBBK..........",
    "..........KBBBBBK..........",
    "...........KKKKK..........."
  ] };

  const leftarm = { x: 1, y: 27, rows: [
    ".........................KKK.",
    "........................KSSSK",
    ".......................KSWSSK",
    "......................KSWSSSK",
    ".....................KSWSSSK.",
    "....................KSWSSSK..",
    "...................KSWSSSK...",
    "..................KSWSSSK....",
    ".........KKKKK...KSWSSSK.....",
    ".......KKBBBBBKKKSWSSSK......",
    ".....KKBBAAAAABBSWSSSK.......",
    "....KBBAAAAAAAASWSSSK........",
    "...KBBAAAABBBAASSSSK.........",
    "..KBBAWABBKKKBBSSSBBK........",
    "..KBAAWBKK...KKBBAABK........",
    ".KBAAWBK.......KBAAABK.......",
    ".KBAAWK.........KBAABK.......",
    ".KBAWBK.........KBAABK.......",
    "KBAAWK...........KBAABK......",
    "KBAWBK...........KBAABK......",
    "KBAABK...........KBAABK......",
    "KBAABK...........KBAABK......",
    "KBAABK...........KBAABK......",
    ".KBAABK.........KBAABK.......",
    ".KBAABK.........KBAABK.......",
    ".KBAAABK.......KBAAABK.......",
    "..KBAABBKK...KKBBAABK........",
    "..KBBAAABBKKKBBAAABBK........",
    "...KBBAAAABBBAAAABBK.........",
    "....KBBAAAAAAAAABBK..........",
    ".....KKBBAAAAABBKK...........",
    ".......KKBBBBBKK.............",
    ".........KKKKK..............."
  ] };

  const rightarm = { x: 23, y: 27, rows: [
    ".KKK.........................",
    "KSSSK........................",
    "KSWSSK.......................",
    "KSSWSSK......................",
    ".KSSWSSK.....................",
    "..KSSWSSK....................",
    "...KSSWSSK...................",
    "....KSSWSK...................",
    ".....KSSWSK....KKKKK.........",
    ".....KSSSWSK.KKBBBBBKK.......",
    "......KSSSWSKBBAAAAABBKK.....",
    ".......KSSSWSAAAAAAAAABBK....",
    "........KSSSSAAABBBAAAABBK...",
    "........KBSSCABBKKKBBAAABBK..",
    "........KBAACBKK...KKBBAABK..",
    ".......KBAACBK.......KBAAABK.",
    ".......KBAACK.........KBAABK.",
    ".......KBACBK.........KBAABK.",
    "......KBAACK...........KBAABK",
    "......KBACBK...........KBAABK",
    "......KBAABK...........KBAABK",
    "......KBAABK...........KBAABK",
    "......KBAABK...........KBAABK",
    ".......KBAABK.........KBAABK.",
    ".......KBAABK.........KBAABK.",
    ".......KBAAABK.......KBAAABK.",
    "........KBAABBKK...KKBBAABK..",
    "........KBBAAABBKKKBBAAABBK..",
    ".........KBBAAAABBBAAAABBK...",
    "..........KBBAAAAAAAAABBK....",
    "...........KKBBAAAAABBKK.....",
    ".............KKBBBBBKK.......",
    "...............KKKKK........."
  ] };

  const joint = { x: 21, y: 25, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KAAASSK..",
    ".KACCDASSK.",
    "KDSADDWSSDK",
    "KDSDDWDDSDK",
    "KDDSWDDSDDK",
    ".KDDSDSDDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const squeeze = pulse(t, 8, 19, 28, 41);
    paint(back);
    paint(press, 0, -Math.round(squeeze * 5));
    tilt(leftarm, 26, 30, -.16 * squeeze);
    tilt(rightarm, 26, 30, .16 * squeeze);
    paint(joint);
    return canvas;
  };
})();
return lashcurler_16bit;
},
function(){
const mascara_16bit = (() => {
  // マスカラ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 108;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1323", D: "#252438", B: "#474361", S: "#777492",
    O: "#cf722e", G: "#ffbd32", Y: "#fff38b", I: "#ffdc98",
    f: "#431653", g: "#742894", h: "#a949cd", i: "#e69cff"
  };

  const tube = { x: 5, y: 35, rows: [
    "....KKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKK...",
    "..KKKBBBBBDDDDDDDKKK..",
    "..KKKKKKKKKKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKKK..",
    "..KKDBBBBBDDDDDDDDKK..",
    "..KKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKK.",
    "KKKKDDDDDDDDBBBBKKKKKK",
    "KKOGGYYYYGGGGGGGGGOOKK",
    "KKOGGYYYYGGGGIIIGGOOKK",
    "KKOGGYYYYGGGGIIIGGOOKK",
    "KKOOOOOOOOOOOOOOOOOOKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBSSBBDDDDBBBBKKKDKK",
    "KKDBBBBBDDDDBBBBKKKDKK",
    "KKKBBBBBDDDDBBBBKKKKKK",
    ".KKBBBBBDDDDBBBBKKKKK.",
    ".KKKKDDBBBBBBBBDDKKKK.",
    "..KKKKDDDDDDDDDDKKKK..",
    "....KKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKK....."
  ] };

  const wand = { x: 4, y: 8, rows: [
    ".....KKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKK....",
    "...KKKggggggggggffKKK...",
    "..KKKggggggggghhhffKKK..",
    ".KKKhhhhhggggghhhgffKKK.",
    "KKKghiihhggggghhhggffKKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghiihhggggghhhggfffKK",
    "KKfghhhhhggggghhhggfffKK",
    "KKffhhhhhggggghhhgffffKK",
    "KKKGGYYYYGGGGGGGGGOOOKKK",
    ".KKGGYYYYGGGGGGGGGOOOKK.",
    ".KKGGYYYYGGGGGGGGGOOOKK.",
    ".KKKKKffffffffffffKKKKK.",
    "..KKKKKKKKSBBKKKKKKKKK..",
    ".....KKKKKSBBKKKKKK.....",
    "........KKSBBKKKKKK.....",
    "......KKKKSBBKKKKKK.....",
    ".....KKKKKKKBBKKKKK.....",
    ".....KKKKBBBKKKKKKK.....",
    ".....KKKKKKKBBKKKKK.....",
    ".....KKKKBBBKKKKKKK.....",
    ".....KKKKKKKBBKKKKK.....",
    ".....KKKKBBBKKKKKKK.....",
    ".....KKKKKKKBBKKKKK.....",
    ".....KKKKBBBKKKKKKK.....",
    ".....KKKKKKKBBKKKKK.....",
    ".....KKKKBDDDDKKKKK.....",
    ".....KKKKKDDDDKKKK......",
    ".....KKKKKKKKKKK........",
    "......KKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 11, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lift = pulse(t, 7, 27, 39, 58);
    const lean = pulse(t, 25, 33, 35, 42);
    const shift = Math.round(lift * 23);
    const y = Math.round(shift * .46);
    tilt(wand, 15, 52, lean * .29, 0, y - shift + 2);
    paint(tube, 0, y);
    return canvas;
  };
})();
return mascara_16bit;
},
function(){
const corkscrew_16bit = (() => {
  // コルク抜き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", H: "#702d23",
    J: "#903a22", O: "#b95021", T: "#ef8838", I: "#fecd78"
  };

  const handle = { x: -2, y: -1, rows: [
    "....KKKKKK....................................KKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKOOHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKOOOHKKK..",
    ".KKKOTTOHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTOHKKK.",
    "KKKOIIITOHHTTTTTIIIIIIIIIIIIIITTTTTTTTTTTTTTTOIIIITOHKKK",
    "KKOTIIITTOHHTTTTIIIIIIIIIIIIIITTTTTTTTTTTJTTOTIIIITTOHKK",
    "KKOTIIITTOHHTJTTTTTTTTTTTTTTTTTTTTTTTTTTTJTTOTTTTTTTOHKK",
    "KKOTIIITTOHHTJTTTTTTTTTTTTTTTTTTTTTTTTTTTJTTOTTTTTTTOHKK",
    "KKOTTTTTTOHHTJTTJJJJJJTTTTTTTTTTTTTTTTTTTJTTOTTTTTTTOHKK",
    "KKOOTTTTOOHHTJTTTTTTTTTTTTTTTTTTTTTTTTTTTJTTOOTTTTTOOHKK",
    "KKOOOTTOOOHHOJOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOOOOTTTOOOHKK",
    "KKOOOOOOOOHHOJOOOOOJJJJJJJJJOOOOOOOOOOOOOJOOOOOOOOOOOHKK",
    "KKHOOOOOOHHHOJOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOHOOOOOOOHHKK",
    "KKHHOOOOHHHHOJOOOOOOOOOOOOOOOOOOOOOOOOOOOJOOHHOOOOOHHHKK",
    "KKKHHOOHHHHHHHHHHHHHHHHBBBBBBBBBBHHHHHHHHHHHHHHOOOHHHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHBCCCCCAADDABHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKHHHHKKKKKKKKKKKKDSCCCSSSSDDSBDKKKKKKKKKKKKHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKDSCCCSSSSDDSBDKKKKKKKKKKKKKKKKKK...",
    "....KKKKKK.........KKDBCCCSSSSDDBBDKK.........KKKKKK....",
    "...................KKKDBBBBBBBDDBDKKK...................",
    "....................KKKDDDDDDDDDDKKK....................",
    ".....................KKKKKKKKKKKKKK.....................",
    "......................KKKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const turn = Math.sin(t * Math.PI / 30);
    for (const front of [false, true]) {
      for (const radius of [2, 1]) {
        for (let j = 0; j <= 144; j++) {
          const theta = j * Math.PI / 20 + turn * 1.6;
          const depth = Math.cos(theta);
          if ((depth > 0) !== front) continue;
          const r = Math.min(7, j * .56, (152 - j) * .5);
          const x = 26 + Math.round(r * Math.sin(theta));
          const y = 18 + Math.round(j * .28 + Math.cos(theta) * .6);
          const size = j < 136 ? radius : radius - 1;
          disk(x, y, size, radius === 2 ? "K" : front ? "S" : "D");
          if (front && radius === 1 && j < 136) dot(x, y - 1, depth > .87 ? "W" : "A");
        }
      }
    }
    wave(handle, x => (x - 25) * .126 * turn);
    return canvas;
  };
})();
return corkscrew_16bit;
},
function(){
const pipingbag_16bit = (() => {
  // 絞り袋　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#847595",
    A: "#aea8c6", C: "#dce3f2", W: "#fffef8", R: "#f53a49",
    P: "#ff837f", J: "#a84e29", T: "#efb97c", I: "#ffe0a3",
    F: "#fffacc"
  };

  const bag = { x: -1, y: -2, rows: [
    ".........KKKK......................................",
    "........KKKKKKK.......KKKK.........................",
    "........KKSSKKKKK.KKKKKKKKK........................",
    "........KKSSSSKKKKKKKKKSSKKK.......................",
    "........KKSSSSSSKKKSSSSCCSKKK......................",
    "........KKKCCSSSSSSSSCCCCCSKK......................",
    ".........KKCCACSSSCCCCCCCWSKKK.....................",
    "........KKKCWCAACCCCCCCWWCCSKKK....................",
    "........KKCCWWAAAACCCCWWWCCSSKK....................",
    "........KKCWWWCAAACCWWWWCCSSKKK....................",
    ".......KKKCWWWWAAACWWWWWCSSSKK.....................",
    ".......KKSCWWWWCAACWWWWCCSSKKK.....................",
    ".....KKKKCCWWWWCAAAWWWCCSSKKKKKKK..................",
    "...KKKKKSCWWWWWCCAAWWWCACCKKKKKKKKKKK..............",
    ".KKKKKSCCWWWWWCCCARRWACCWWCCASSSKKKKKK.............",
    "KKKKSCCWWWWWWWCCRPPRRCWWWWWWWCCAASSSKKK............",
    "KKSCCWWWWWWWWRPPPRRRRWWWWWWWWWWWCAAASKK............",
    "KKKSSCCCCCCRPPRRRRRRRRWWWWWWWWWWWWCAAKKK...........",
    ".KKKKSSCCCCRRRRRRRRRRAAWWWWWWWWWWWWCASKKK..........",
    "..KKKKSSSSCCRRRRRRRCWAAAAWWWWWWWWWWCAASKK..........",
    "....KKKKSSSSRRRRRRCCWWAAAAWWWWWWWWWWCASKKK.........",
    ".....KKKKKSAARRRAAACWWAAAAAAWWWWWWWWCCASKK.........",
    ".......KKKSAARAAAAACWWWAAAAAAAWWWWWWWCAAKKK........",
    "......KKKSAAAWWAAAACWWWWWWWAAAAWWWWWWWCASKKK.......",
    "......KKSSAAWWWWAAACWWWWWWWWWWWWWWWWWWCCASKK.......",
    "......KKSAAWWWWWWAAAWWWWWWWWWWWWWWWWWWWCASKKK......",
    "......KKSAAAWWWWWAAACCWWWWWWWWWWWWWWWWWCCASKK......",
    "......KKSSAAWWWWWWAACCCCCCWWWWWWWWWWWWWWCASKKK.....",
    "......KKSSACCWWWWWWACCCCCCCCCWWWWWWWWWWWCCASKK.....",
    "......KKSSASCWWWWWWWWCCCCCCCCCCWWWWWWWWWWCASKK.....",
    "......KKSSACSCWWWWWWWWCCCCCCCCCCWWWWWWWWWCASKKK....",
    "......KKSSSASSWWWWWWWWCCCCCCCACCCWWWWWWWWCAASKK....",
    "......KKKSSAASCWWWWWWWWCCCCCCCAACCCWWWWWWWCASKK....",
    ".......KKSSAASSWWWWWWWWWWCCCCCCAACCCWWWWWWCASKKK...",
    ".......KKKSSAASSWWWWWWWWWWWCCCCCAAACCCWWWWCAASKK...",
    "........KKSSSASSCCCCWWWWWWWWWCCCCAAACCCWWWCCASKK...",
    "........KKKSSSASACCCCCCCCCWWWWCCCCAAAACCWWWCASKK...",
    ".........KKSSSSSAAAAACCCCCCCCCCCCCCCAAACCCWCASKKK..",
    ".........KKKSSSSSAAAAAAAAAACCCCCCCCCCCAAACCCAASKK..",
    "..........KKSSSSSSAAAAAAAAAAAAAAACCCCCCCAACCCASKK..",
    "..........KKKKSSSSSSAAAAAAAAAAAAAAAAACCCCCCCCASKKK.",
    "...........KKKKKSSSSSSSAAAAAAAAAAASSSAACCCCCCAASKK.",
    ".............KKKKKSSSSSSSSAAAAAAAAAASSSSSCCCCAASKK.",
    "...............KKKKKKSSSSSSSSAAAAAAAAASSSSSSCCASKKK",
    ".................KKKKKKSSSSSSSSSSAAAAAAASSSSACAASKK",
    "....................KKKKKKSSSSSSSSSSAAAAAASSAAAASKK",
    "......................KKKKKKKKSSSSSSSSSAAAAAAAASKKK",
    ".........................KKKKKKKKKSSSSSSSSAAASSKKK.",
    ".............................KKKKKKKKKSSSSSSSKKKK..",
    ".................................KKKKKKKKKSSKKKK...",
    ".....................................KKKKKKKKK.....",
    ".........................................KKKK......"
  ] };

  const tip = { x: 36, y: 36, rows: [
    "........K........",
    ".......KDK.......",
    "......KDSDK......",
    ".....KDSSSK......",
    "....KDWSSSDK.....",
    "...KDCCWSSSDK....",
    "..KDSBCCWSSSDK...",
    ".KDSCCBCWSSSDK...",
    "KDSCCCCBCWSSSDK..",
    ".KDSCCCCBCWSSDDK.",
    "..KDDSCCBCCSSSDK.",
    "...KKDSCCBCCSDDDK",
    ".....KDDSCBDDDDK.",
    "......KDDDSDDDK..",
    ".......KKDDDKK...",
    ".........KDK.....",
    "..........K......"
  ] };

  const cream = { x: 45, y: 45, rows: [
    ".....JJ.........",
    "....JTTJJ.......",
    "..JJTIFTTJ......",
    ".JTTFFFFIJ......",
    "JTTFFFFFTTJ.....",
    "JTIIFFFTFTJ.....",
    ".JTIIITFITTJJJ..",
    ".JTTTTIIWIITTTJ.",
    ".JTTTTTIIWWIITJ.",
    "..JJTTTIIIIWITTJ",
    "....JJTTIIIIIITJ",
    ".....JTTITTIIITJ",
    ".....JTTTTTIIITJ",
    "......JJTTTTTTJ.",
    "........JJJTTTJ.",
    "...........JJJ.."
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
    const t = frame % 54;
    const squeeze = pulse(t, 7, 24, 28, 49);
    const creamSize = pulse(t, 10, 28, 32, 50);
    stretch(cream, 47, 47, creamSize, creamSize);
    bend(bag, (_, y) => 2 * squeeze * Math.sin(y / 7) * (y > 40 ? 0 : 1));
    paint(tip);
    return canvas;
  };
})();
return pipingbag_16bit;
}
]);
