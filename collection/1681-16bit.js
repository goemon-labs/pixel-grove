window.pixelBatch("1681-16bit",[
function(){
const orangejuice_16bit = (() => {
  // オレンジジュース　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", J: "#bf4f19", O: "#f6750b",
    T: "#ff9511", G: "#ffbc29", Y: "#ffe355", I: "#ffcf78",
    F: "#fff2c8"
  };

  const glass = { x: -17, y: -25, rows: [
    "..........KKKKKKKKKKKKK............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKK......",
    "..KKKKKKKKKWWWWWWWWWWWKKKKKKKKKK...",
    ".KKKKWWWWWWWWWWWWWWWWWWWWWWWKKKKKK.",
    "KKKWWWWWWWWWSSSSSSSSSSSWWWWWWWAKKKK",
    "KKWWWWWSSSSSSCCCCCCCCCSSSSSSWWWABKK",
    "KKAWWSSCCCCCCCCCCCCCCCCCCCCCSSAAAKK",
    "KKBAAWCCCCCCCCCCCCCCCCCCCCCCCAAABKK",
    "KKBAAAACCCCCCCCCCCCCCCCCCCCCAAAABKK",
    "KKBACCCCCCAAACCCCCCCCCAAAAAACCAABKK",
    "KKBACCCCCCCCCAAAAAAAAACCCCCCCCAABKK",
    "KKBACCCCCCCCCCCCCCCCCCCCCCCCCCAABKK",
    "KKKACCCCCCCCCCCCCCCCCCCCCCCCCCAAKKK",
    ".KKBAOOCCCOOOOOOOOOOOOOOOOOOJJABKK.",
    ".KKBAOTCCCGGGGGGGGGGGGGTTTOOJJABKK.",
    ".KKBAOTTGGGGGGGGGGGGGGGTTTOOJJABKK.",
    ".KKBAOTTGGGGGGGGGGGGGGGTTTOOJJABKK.",
    ".KKBAOTTGGGGGGGGGGGGGGGTTTOOJJABKK.",
    ".KKBAOTTGGGGGGGGGGGGGGTTTTOOJAABKK.",
    ".KKBAOOTGGGGGGGGGGGGGGTTTTOOJAABKK.",
    ".KKBAJOTGGGGGGGGGGGGGGTTTTOOJAABKK.",
    ".KKBACOTTGGGGGGGGGGGGGTTTOOJJAABKK.",
    ".KKBACOTTGGGGGGGGGGGGGTTTOOJJAABKK.",
    ".KKBACOTTGGGGGGGGGGGGGTTTOOJJAABKK.",
    ".KKBACOTTGGGGGGGGGGGGGTTTOOJJAABKK.",
    ".KKBAAOTTGGGGGGGGGGGGGTTTOOJJAABKK.",
    ".KKKBAOTTGGGGGGGGGGGGTTTTOOJJAAKKK.",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJJABKK..",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJAABKK..",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJAABKK..",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJAABKK..",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJAABKK..",
    "..KKBAOOTGGGGGGGGGGGGTTTTOOJAABKK..",
    "..KKBAOOTGGGGGGGGGGGTTTTTOOJAABKK..",
    "..KKBAJOTGGGGGGGGGGGTTTTTOOJAABKK..",
    "..KKBACOTTGGGGGGGGGGTTTTOOJJAABKK..",
    "..KKBACOOTGGGGGGGGGGTTTTOOJJAABKK..",
    "..KKBACOOTGGGGGGGGGTTTTTOOJJAABKK..",
    "..KKBAAOOTGGGGGGGGTTTTTTOOJAAABKK..",
    "..KKBAAOOTGGGGGGGTTTTTTTOOJAAABKK..",
    "..KKKBAOOTGGGGGGTTTTTTTTOOJAABKKK..",
    "...KKBAOOOGGGGGTTTTTTTTTOOJAABKK...",
    "...KKBAJOOTTTTTTTTTTTTTOOOJAABKK...",
    "...KKBACJJOTTTTTTTTTTTOOOJCAABKK...",
    "...KKBACCJJJJJJJOOOOOOOJJCCAABKK...",
    "...KKBAACCWWWWJJJJJJJJJJCCAAABKK...",
    "...KKBAAACCIIIIIIIIIIICCCAAAABKK...",
    "...KKKBBAACCCCCCCCCCCCCAAAABBKKK...",
    "....KKKKBBAAAAAAAAAAAAAABBBKKKK....",
    ".....KKKKKBBBBBBBBBBBBBBBKKKKK.....",
    ".......KKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKK........."
  ] };

  const surface = { x: -12, y: -16, rows: [
    "......YYYYYYYYYGG........",
    "..YYYYFYYYYYYYYYYYYGGG...",
    ".YYYFFYYYYYYYYYYYYYYGGGG.",
    "GGYFYYYYYYYYYYYYYYYGGGGGG",
    "JGGGGGYYYYYYYYYIIIIIIGGGJ",
    ".JJGGGGGGGGGGGGGGGGGGGJJ.",
    "...JJJJJGGGGGGGGGJJJJJ...",
    "........JJJJJJJJJ........"
  ] };

  const reflections = { x: -13, y: -22, rows: [
    ".........WWWWWWW........",
    "..WWWWW.................",
    "........................",
    "........................",
    "........................",
    "........................",
    "WW......................",
    "WW......................",
    "WW......................",
    "WW......................",
    "WWW.....................",
    ".WW.....................",
    ".WW.....................",
    ".WWFF...................",
    ".WWFF...................",
    ".WWFF...................",
    "...FF..................F",
    "...FF..................F",
    "...FF..................F",
    "...FF..................F",
    "...FFF.................F",
    "....FF................F.",
    "....FF................F.",
    "....FF................F.",
    "....FF................F.",
    "....FF................F.",
    "....FF..................",
    "....FF..................",
    "........................",
    "......................I.",
    "....W.................I.",
    "....W.................I.",
    ".....W................I.",
    ".....W...............I..",
    ".....W...............I..",
    ".....................I.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 54;
    const phase = 2 * Math.PI * t / 54;
    paint(glass);
    tilt(surface, 0, -12, Math.sin(phase) * .095);
    for (const [x, y, k] of [[-4, 6, 1], [0, -2, 2], [5, 12, 3], [1, 9, 4], [6, 0, 5], [-4, 14, 6]]) {
      const offset = Math.round(Math.sin(phase + k));
      const j = Math.round(2 * Math.cos(phase + k));
      span(x + offset, y + j, 2, "Y");
      dot(x + offset, y + j + 1, "G");
    }
    paint(reflections);
    if (t > 6 && t < 28) shine(-10, t - 17, 2);
    return canvas;
  };
})();
return orangejuice_16bit;
},
function(){
const beer_16bit = (() => {
  // ビール　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", J: "#ad531d",
    O: "#db6b0b", T: "#f2900d", G: "#ffbf1b", Y: "#ffed76",
    I: "#ffe1ab", F: "#fffbd0"
  };

  const tankard = { x: -23, y: -14, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK.............",
    ".KKKBCCJJJJJJJJJJJJJJJJJJJJJJJJJCBKKKKKKKKK......",
    "KKKBCCJJOGGGGGGGGGGGGGGGGGGGGOOJJCBKKKKKKKKK.....",
    "KKDCCJJOGGGGGGGGGGGGGGGGGGGGGGOOJJCDBBBBBBKKK....",
    "KKDCCJOGGGGGGGGGOOGGGGGGGGIIOOOOOJADCCCCCBBKKK...",
    "KKDCCJOGGGGGGGGGOOGGGGGGGGIIOOTTOJADCCCCWWWBKKK..",
    "KKDCCCOYYYTTTTTGOOGYYYGGGGIIOOTTOJADCCCCWWWWWKKK.",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADAAAAACWWWBKKK",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKKKKKACCCBBKK",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKKKKKKACCCBKK",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK..KKKACCBKK",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKACCBKK",
    "KKDCCCOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYWWTTTTTGOOGYYYGGGGIIOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK...KKAWCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK...KKACCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK...KKACCBKK",
    "KKDCWWOYYYTTTTTGOOGYYYGGGGGGOOTTOJADKK..KKKACCBKK",
    "KKDCWWOGGGTTTTTGOOGYYYGGGGGGOOTTOJADKKKKKKACCBBKK",
    "KKDCCCOGGGTTTTTGOOGYYYGGGGGGOOTTOJADKKKKKACCBBBKK",
    "KKDCCCOGGGTTTTTGOOGYYYGGGGGGOOTTOJADAAAAACCBBBKKK",
    "KKDCCCOOGGTTTTTGOOGYYYGGGGGGOOTTOJADCCCCCCBBBKKK.",
    "KKDCCCJOOGGGGGGGGGGGGGGGGGGGOOOOJJADSSSSSBBBKKK..",
    "KKDCCCJJOOOOOOOOOOOOOOOOOOOOOOOJJWCDBBBBBBBKKK...",
    "KKDCCWWJJJJJJJJJJJJJJJJJJJJJJJJJWWCDBBBBBBKKK....",
    "KKDCCWWWWWAAAAAAWWAAAAAAWWAAAAAWWWCDKKKKKKKK.....",
    "KKDBCCWWWWAAAAAASSAAAAAASSAAAAASWCBDKKKKKKK......",
    "KKKDBCCWWWWWWWWWWWWWWWWWWWWWWWWWCBDKKK...........",
    ".KKKDBCCCCCCCCCCCCCCCCCCCCCCCCCCBDKKK............",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.............",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const foam = { x: -25, y: -26, rows: [
    "................KKKKKKK...................",
    "..............KKKKKKKKKKK.................",
    "............KKKKKWWWWWKKKKKKKKKKKK........",
    ".......KKKKKKKKWWWWWWWWWKKKKKKKKKKKKK.....",
    ".....KKKKKKKKWWWWWWWWWWWWWCKCCCCCKKKKK....",
    "...KKKKKWWWWWWWWWWWWWWWWWWWCWWWWWCCCKKK...",
    "..KKKKWWWWWWWWWFWWWWWWWWWWWWWWWWWWWWCKKK..",
    ".KKKCWWWWWWWWWFFFWWWWWWWWWWWWWWWWWWWWWKKK.",
    ".KKCWWWWWWWWWFFFWWWWWWWWWWWWCCCWWWWWWWWKK.",
    "KKKWWWWWWWWWWWFFFWWWWWWWWWWCCCCCWWWWWWWKKK",
    "KKCWWWCCWWWWWWWFWWWWWWWWWWWWCCCWWWWWWWWCKK",
    "KKCWWCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK",
    "KKCCCWWCCWWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWFFFWWCCWWWWWWWAKK",
    ".KKWWWWWWCCCCWWWWWWWFFCCCFFFFFFCWWWWWWWAKK",
    ".KKWWWWWWCCCCWWWWWWFFFCCCFFFFFFCWWWWWWWCKK",
    ".KKWWWWWWWWWWWWWWWFFFFFFFFFFFFFFCWWWWWCCKK",
    ".KKWWWWWWWWWWWWWWWFFFFFFFFFFFFFCCWWWWWCCKK",
    ".KKWWWWWCWWWWWWWWWFFFFFFFFFFFFFCCCWWWCCKKK",
    ".KKWWWWWWCWWWWWWWWWFFFFFAFFFAACCCCCCCCCKK.",
    ".KKWWWWWWCCCWWWWWCCCFFFKKKKKKKKCCCCCCCKKK.",
    ".KKWWWWWWCCCCCCCCCCCKKKKKKKKKKKKKCCCKKKK..",
    ".KKWWWWWWCCKKCCCCCKKKKKK......KKKKKKKKK...",
    ".KKWWWWWWCCKKKKKKKKKK...........KKKKK.....",
    ".KKWWWWWWCCKKKKKKKK.......................",
    ".KKKWWWWCCKKK.............................",
    "..KKKWWCCKKK..............................",
    "...KKKCCKKK...............................",
    "....KKKKKK................................",
    ".....KKKK................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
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
    paint(tankard);
    for (let i = 0; i < 7; i++) {
      const y = 14 - (t + i * 11) % 20;
      const x = -12 + 3 * i + Math.round(Math.sin((t + i) * Math.PI / 10));
      disk(x, y, i % 2, "Y");
      dot(x, y - 1, "F");
    }
    const foamUp = pulse(t, 1, 18, 24, 49);
    stretch(foam, -4, -7, 1, 1 + .15 * foamUp);
    return canvas;
  };
})();
return beer_16bit;
},
function(){
const redwine_16bit = (() => {
  // ワイン　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#43152f", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#720027",
    E: "#a30033", R: "#da1545", P: "#ff7f7d", F: "#fffbd0",
    m: "#690c32", r: "#bd1540"
  };

  const crystal = { x: -19, y: -26, rows: [
    ".............KKKKKKKKKKKKK.............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKSSSSSSSSSSSKKKKKKKKK.....",
    "....KKKKSSSSSWWWWWWWWWWWSSSSSSSKKKK....",
    "...KKKSWWWWWWWAAAAAAAAAAAAAWWWSSSKKK...",
    "...KKWWWWAAACCCCCCCCCCCCCAAAAAAASSKK...",
    "..KKKASCCCCCCCCCCCCCCCCCCCCCCCSSSBKKK..",
    "..KKBACCSSSSCCCCCCCCCCCCCSSSSSSCAABKK..",
    "..KKAACCCCCCCCSSSSSSSSSSSCCCCCCCCABKK..",
    "..KKAACCCCCCCCCCCCCCCCCCCCCCCCCCCABKKK.",
    ".KKKAACCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK.",
    ".KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK.",
    ".KKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK.",
    "KKKAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCABKKK",
    "KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK",
    "KKBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABKK",
    "KKBAACCCCCCCCCCCCCCMMMMMMMMMMMMMMAAABKK",
    "KKBAAMEERRRRRMMMMMMMMMMMMMMMMMMMMDAABKK",
    "KKBAAMEERRRRRRRRRREEEMMMMMMMMMMMMDAABKK",
    "KKBAAMEEERRRRRRRREEEEEEEEEMMMMMMMDAABKK",
    "KKBAADMEERRRRRRRREEEEEEEEMMMMMMMMDAABKK",
    "KKBAADMEEERRRRRREEEEEEEEMMMMMMMMMDAABKK",
    "KKBAADMEEERRRRREEEEEEEEMMMMMMMMMMDAABKK",
    "KKKBAADEEEEEEEEEEEEEEEMMMMMMMMMMDAABKKK",
    ".KKBBADDEEEEEEEEEEEEEMMMMMMMMMMDDABBKK.",
    ".KKKBAADDMEEEEEEEEEMMMMMMMMMMMDDAABKKK.",
    "..KKBBADDDMMEEEMMMMMMMMMMMMMMDDDABBKK..",
    "..KKKBBADDDDMMMMMMMMMMMMMMMMDDDABBKKK..",
    "...KKKBBBADDDDDMMMMMMMDDDDDDDAABBKKK...",
    "....KKKBBBAADDDDDDDDDDDDDDDAABBBKKK....",
    ".....KKKKBBBAAAAAAAAAAAAAAABBBKKKK.....",
    "......KKKKBBBBAAAAAAAAAABBBBBKKKK......",
    "........KKKKBBBBBBAAAABBBBBKKKK........",
    ".........KKKKKKBBBBBBBBBKKKKKK.........",
    "...........KKKKKSCWCCCSKKKKK...........",
    "..............KKSCWCCSSKK..............",
    "..............KKSCWCCSSKK..............",
    "..............KKSCWCCSSKK..............",
    "..............KKKSWCCSKKK..............",
    "...............KKSWCCSKK...............",
    "...............KKSWCCSKK...............",
    "..............KKKSWCCSKKK..............",
    "........KKKKKKKKKSWCCSKKKKKKKKK........",
    "......KKKKKKKKKSSSWCCSSAKKKKKKKKK......",
    ".....KKKKAAAACSSCCCCCCCSSAAAAAKKKK.....",
    "....KKKACCCCSSCCCCCCCCCCSSCAAAAAKKK....",
    "....KKACCCWSSSSSSSSSSSSSSSSCAAAAAKK....",
    "....KKSACCCCCCCCCCCCCCCCCCCAAAAASKK....",
    "....KKKSSAAAACCCCCCCCCAAAAAAAASSKKK....",
    ".....KKKKSSSSSSAAAAAAAAASSSSSSKKKK.....",
    "......KKKKKKKKKSSSSSSSSSKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKKKKK.............."
  ] };

  const liquid = { x: -14, y: -13, rows: [
    "........EEEEEEEEErrr.........",
    "...rEEEEEEEEEEEEEEEEErrrrr...",
    ".rPPPPPEEEEEEEEEEEEEEEPPPrrr.",
    "mmmrEEEEEEEEEEEEEEEPPPrrrrmmm",
    ".mmmmmmmEEEEEEEEErrrmmmmmmmm.",
    "...mmmmmmmmmmmmmmmmmmmmmmm...",
    ".........mmmmmmmmmmm........."
  ] };

  const glints = { x: -14, y: -19, rows: [
    "..WW........................",
    "..WW......................C.",
    ".WWW......................C.",
    ".WW........................C",
    ".WW........................C",
    "WWW........................C",
    "WW..........................",
    "WFF.........................",
    ".FF.........................",
    ".FFF........................",
    "..FF........................",
    "..FF........................",
    "..FF......................PP",
    "...WW....................PPP",
    "...WW....................PP.",
    "........................PPP.",
    ".......................PPP..",
    ".....................R.PP...",
    "...................RR.......",
    "..................R.........",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "............................",
    "..................WWWW......"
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
    const t = frame % 52;
    const phase = t * Math.PI / 26;
    paint(crystal);
    tilt(liquid, 0, -10, .123 * Math.sin(phase));
    paint(glints);
    const x = Math.round(11 * Math.sin(phase));
    const y = Math.round(-10 + 1.8 * Math.cos(phase));
    span(x - 1, y, 3, "P");
    dot(x, y, "W");
    return canvas;
  };
})();
return redwine_16bit;
},
function(){
const blackcoffee_16bit = (() => {
  // ブラックコーヒー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#532637", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", j: "#5e2223", H: "#8e3920", J: "#b2501e",
    O: "#d9711a", I: "#ffcf78", Q: "#0a4155", Z: "#007889",
    X: "#18bab6", z: "#8decd1"
  };

  const cup = { x: -26, y: -14, rows: [
    "..............KKKKKKKKKKKKKK.........................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    ".....KKKKKKKKKKWWWWWWWWWCCCKKKKKKKKKK................",
    "...KKKKKKWWWWWWWWHHHHHHHHHWWWWCCCKKKKKK..............",
    "..KKKKWWWWWHHHHHHHHHHHHHHHHHHHHHWCCCKKKKKKK..........",
    ".KKKWWWWHHHHHHHOOOOOOjjjjjjHHHHHHHHCCCKKKKKKKK.......",
    "KKKWWWHHHHjjjjjjJJKKKKKKKKKjjjjjjHHHHCCCDDKKKKK......",
    "KKWWWWHjjjjjKKJJKKKKKKKKKKKKKKKKKjjjHCCCQQQDDKKKK....",
    "KKWWWHjjjIIIIJKKKKKKKKKKKKKKKKKKKKKjjHCCCXXXCCKKKK...",
    "KKWWWjjjjJJKKKKKKKKKKKKKKKKKKKKKKKKKjjCCQXXXCCCCKKK..",
    "KKQWWWjjjjKKKKKKKKKKKKKKKKKKKKKKKKKjjCCCQZZZXCCCCKK..",
    "KKQQWWWjjjjjKKKKKKKHHHHHHHHHKKKKKjjjCCQQQDKKKZXCCKKK.",
    "KKQZQQWWWWjjjjjjjjKKKKKKKKKjjjjjjCCCQQQQQKKKKKZXXQKK.",
    "KKQZXQQQQWWWWWWWjjjjjjjjjjjWWWCCCQQQQQQQKKK.KKKXXQKK.",
    "KKKQZXzWQQQQQQQWWWWWWWWWCCCQQQQQQQQZZZQKKK...KKKXXKKK",
    ".KKQZXXWWzXQQQQQQQQQQQQQQQQQQQQQXZZZZZQKK.....KKXXQKK",
    ".KKQZZXWWWzXXXXXXQQQQQQQQQXXXXXXXZZZZZQKK.....KKXXQKK",
    ".KKQZZXXWWzXXXXXXXXXXXXXXXXXXXXXXZZZZQQKK.....KKXXQKK",
    ".KKQQZZXWWzXXXXXXXXXXXXXXXXXXXXXXZZZZQQKK.....KKXXQKK",
    ".KKQQZZXWWzzXXXXXXXXXXXXXXXXXXXXXZZZQQQKK.....KKXQQKK",
    ".KKKQQZZXzzzXXXXXXXXXXXXXXXXXXXXXZZZQQQKKK...KKKXQKKK",
    "..KKQQZZXzzzXXXXXXXXXXXXXXXXXXXXXZZQQQQZKKK.KKKXQQKK.",
    "..KKKQQZZXzzzXXXXXXXXXXXXXXXXXXXZZZQQQXXXKKKKKXXQQKK.",
    "...KKQQZZXXXzXXXXXXXXXXXXXXXXXXZZZQQQQZXXXKKKXQQQKKK.",
    "...KKKQQZZXXXXXXXXXXXXXXXXXXXXXZZZQQQQQZZXXXQQQQKKK..",
    "....KKQQZZZZXXXXXXXXXXXXXXXXXXZZZQQQQQQQQQQQQQQKKK...",
    "....KKKQQZZZZZXXXXXXXXXXXXXXXZZZZQQQQQQQQQQQQQKKK....",
    ".....KKKQQQZZZZZXXXXXXXXXXXXZZZZQQQDDDQQQQQDDKKK.....",
    "......KKKKQQQZZZZXXXXXZZZZZZZZZQQQKKKDDDDDKKKKK......",
    ".......KKKKQQQQZZZZZZZZZZZZZQQQQKKKKKKKKKKKKKK.......",
    ".......KKKQQQQQQQQQZZZZZZQQQQQQQQKKKKKKKKKK..........",
    ".......KKDDQQQQQQQQQQQQQQQQQQQQQDDKK.................",
    ".......KKKDDDQQQQQQQQQQQQQQQQQDDDKKK.................",
    "........KKKKDDDDDQQQQQQQQQDDDDDKKKK..................",
    ".........KKKKKKKKDDDDDDDDDKKKKKKKK...................",
    "...........KKKKKKKKKKKKKKKKKKKKK.....................",
    "................KKKKKKKKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 60;
    paint(cup);
    const phase = 2 * Math.PI * t / 60;
    const ripple = Math.round(4 * Math.sin(phase));
    span(-6 + ripple, -4, 4, "H");
    span(-8 + ripple, -5, 3, "J");
    for (let i = 0; i < 2; i++) {
      const f = (t + i * 13) % 30;
      const high = Math.min(13, f);
      const low = Math.max(0, f - 14);
      for (let y = low; y <= high; y++) {
        const x = -11 + i * 10 + Math.round(1.5 * Math.sin(phase * 2 - y * .53 + i));
        span(x, -10 - y, 2, y > 10 ? "W" : "C");
        if (y <= 10) dot(x - 1, -10 - y, "A");
      }
    }
    return canvas;
  };
})();
return blackcoffee_16bit;
},
function(){
const miso_16bit = (() => {
  // みそ汁　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#2d1f37", B: "#46314f", S: "#745064",
    C: "#deeeff", W: "#fffefa", M: "#7a1536", E: "#bd1734",
    R: "#f33743", P: "#ff7f7d", H: "#8e3920", J: "#ae542b",
    O: "#ce753b", T: "#e69c56", I: "#ffcf78", F: "#fff2c8",
    V: "#124135", N: "#167341", U: "#43b746", w: "#ffd49b"
  };

  const bowl = { x: -25, y: -16, rows: [
    "....................KKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKRRRRRRRRRKKKKKKKKKKK..........",
    "........KKKKKKRRRRRRRHHHHHHHHPPPPRRRRKKKKKK........",
    "......KKKKKRRFFHHHHHHHHHHHHHHHHHHPPPPPRRKKKKK......",
    "....KKKKKRFFFHHHHHHHHJJJJJJJJJHHHHHHHHHHRRKKKKK....",
    "...KKKKRFFHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHRRKKKK...",
    "..KKKRRHHHHJJJJJJJJTTTTTTTTTTTOJJJJJJJJJHHHHRRKKK..",
    "..KKRRHHHJJJJTTTTTTTTTTTTTIIIIIIIITTOOJJJJHHHRRKK..",
    ".KKKRHHJJJTTIITTTTTTTTTTTTTTTTTTTTTTTTTOOJJJHHRKKK.",
    "KKKRHHJJTIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJHHRKKK",
    "KKMRHJOIITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOJHRMKK",
    "KKMRHJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHRMKK",
    "KKMMROOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOORMMKK",
    "KKKMRROOTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJOOOORRMKKK",
    "KKKDMROOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOORMKKKK",
    ".KKKBMMROOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOORMMKKKKK",
    ".KKKDBMMMROOOOOOOOOTTTTTTTTTTTOOOOOOOOOOORMMMDKKKK.",
    ".KKKDBBSMMMRROOOOOOOOOOOOOOOOOOOOOOOOORRMMMDDKKKKK.",
    ".KKKDDBSSSMMMMRPPPPPPPPPPPPPOOORRRRRRMMMMDDDDKKKKK.",
    ".KKKKDBBSCCBBBMMMMMMMRRRRRRRRRMMMMMMMDDDDDDDDKKKKK.",
    ".KKKKDMMSCCBBBBBBDDDMMMMMMMMMMMDDDDDDDDDDDDDDKKKKK.",
    "..KKKDMMMMSBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK..",
    "..KKKKDMMMMSBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDMKKKKKK..",
    "...KKKKDDMMMMBBBBBBDDDDDDDDDDDDDDDDDDDDDMMKKKKKK...",
    "...KKKKKDDMMMMBBBBBDDDDDDDDDDDDDDDDDDDDMDKKKKKKK...",
    "....KKKKKDDEEMMMBBBBDDDDDDDDDDDDDDDDDMMDKKKKKKK....",
    ".....KKKKKDDBEEEMBBBDDDDDDDDDDDDDDDDMDDKKKKKKKK....",
    "......KKKKKKDDBMEEEBBDDDDDDDDDDDDDMMDDKKKKKKKK.....",
    ".......KKKKKKKDDDDBMMMMMMMMMMMMMMMDDKKKKKKKKK......",
    "........KKKKKKKKDDDMMMMMMMMMMMMMMDKKKKKKKKKK.......",
    ".........KKKKKKKKKDDDDDDDDDDDDDDKKKKKKKKKK.........",
    "..........KKKDDKKKKKKKKKKKKKKKKKKKKKDDKKK..........",
    "..........KKKDDDDDKKKKKKKKKKKKKKKDDDDDKKK..........",
    "..........KKKDDMMMMMMMMMMMMMMMMMMMMMDDKKK..........",
    "...........KKKDMRRRRRRRRRMMMMMMMMMMMDKKK...........",
    "............KKKMMMMMMMMMMMMMMMMMMMMMKKK............",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKKKKKKKKKK..............",
    "....................KKKKKKKKKKK...................."
  ] };

  const tofu = { x: -14, y: -8, rows: [
    "......FF.....",
    "...FFWWFFF...",
    ".FWWWFFFFFFF.",
    ".IFFFFFFFFFFF",
    ".IIIFFFFFFFww",
    "wIIIIIFwwwwww",
    "wIIIIIwwwwww.",
    ".wIIIIwwwwww.",
    "...wIIwwww...",
    ".....ww......"
  ] };

  const cube = { x: 5, y: -8, rows: [
    "WWWWWWW...",
    "IWWWWWWW..",
    "IIWWWWWWW.",
    ".IIWWWWWWW",
    ".IIIIIIII.",
    ".IIIIIIII.",
    "....IIII.."
  ] };

  const seaweed = { x: -16, y: -6, rows: [
    "...............VV...............",
    "..............VNNNNV............",
    "VV..........VVNNNNV............V",
    "VVV........VVNNNNV......VV...VV.",
    ".VV........VVNNNVVVV....VNNUVVV.",
    "............VVNNNNVVVV.VVNNVVV..",
    "............VVNNNNNV...VVVVVV...",
    "..............VVVV......VVV....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 32, 1, 1);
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    const motion = Math.round(Math.sin(phase));
    paint(bowl);
    paint(tofu, motion, 0);
    paint(cube, 0, Math.round(Math.cos(phase)));
    paint(seaweed, -motion);
    for (let k = 0; k < 2; k++) {
      const u = (Math.floor(t * 28 / 32) + k * 12) % 28;
      for (let j = 0; j < 14; j++) {
        const rise = u - j;
        if (rise < 0 || rise > 13) continue;
        const x = -8 + 14 * k + Math.round(1.6 * Math.sin(.44 * rise - phase * 2));
        span(x, -11 - rise, 2, j > 6 ? "W" : "F");
        if (j <= 6) dot(x + 2, -11 - rise, "w");
      }
    }
    return canvas;
  };
})();
return miso_16bit;
},
function(){
const udon_16bit = (() => {
  // うどん　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", B: "#575677", A: "#acc2e4", C: "#daeafa",
    W: "#fffefa", H: "#8e3920", J: "#b2501e", O: "#d9711a",
    I: "#ffcf78", F: "#fff2c8", Q: "#0b255b", b: "#1347b2",
    c: "#319afd"
  };

  const porcelain = { x: -26, y: -17, rows: [
    "....................KKKKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKKKKWWWWWWWWWWWKKKKKKKKKKK..........",
    "........KKKKKKKWWWWWWbbbbbbbbbbbWWWWWWKKKKKKK........",
    "......KKKKKWWWWWbbbbbbbbbbbbbbbbbbbbbbWWWWKKKKK......",
    "....KKKKKWWWWWbbbbbbbCCCCCCCCCCCbbbbbbbbbbWWKKKKK....",
    "...KKKKWWWWbbbbCCCCCCHHHHHHHHHHHCCCCCCbbbbbbWWKKKK...",
    "..KKKWWbbbbCCCCHHHHHHHHHHHHHHHHHHHHHHHCCCCbbbbWWKKK..",
    ".KKKWWbbbCCHHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHCCbbbWWKKK.",
    ".KKWWbbCCHHHHHHHJJJJJOOOOOOOOOOOJJJJJJJHHHHHCCbbWWKK.",
    "KKKWbbCHHHHHHJJOOOOOOOOOOOOOOOOOOOOOOOJJJJHHHHCbbWKKK",
    "KKWbbCHHHHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHHCbbWKK",
    "KKWbbHHHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHbbWKK",
    "KKWbbHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHHbbWKK",
    "KKQWbHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHbWQKK",
    "KKKWWbHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHbWWKKK",
    ".KKQWWbHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJbWWQKK.",
    ".KKBQWWbbHHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJbbWWQBKK.",
    ".KKBBQQWWbbHHJJOOOOOOOOOOOOOOOOOOOOOOOJJJJbbWWQQBBKK.",
    ".KKBBACQQWWbbbbHJJJJJOOOOOOOOOOOJJJJJJJbbbWWQQAABBKK.",
    ".KKKBAbbbbQWWWWbbbbAAAAAAAAAAAAAAAAbbbWWWWQbbbbBBKKK.",
    "..KKBAbbbcbbQQQWWWWWWbbbbbbbbbbbWWWWWWQQQbbbbbbBBKK..",
    "..KKBBbbbbccbbWQQQQQQWWWWWWWWWWWQQQQQQCbbccbbbbBBKK..",
    "..KKKBACbbbbcccbbWWWWQQQQQQQQQQQWWWCbbcccbbbbABBKKK..",
    "...KKBBACbbbbbbcccccbWWWWWWWWWWWbccccccbbbbbAABBKK...",
    "...KKKBACWWbbbbbbbbcccccccccccccccbbbbbbbbAAABBKKK...",
    "....KKBBACWWWWbbbbbbbbbbbbbbbbbbbbbbbbbCCAAABBKKK....",
    "....KKKBACWWWWWWWWWbbbbbbbbbbbbbbbCCCCCCAAAABKKK.....",
    ".....KKBBACCWWWWWWWWWWWWWWWWWWWWWCCCCCAAAAABBKK......",
    ".....KKKBBAACCWWWbWWWWWWWWWWWCCCCCCCCAAAAABBKKK......",
    "......KKKBBBACCCCWbbWWCCCCCCCCCCCCCbAAAABBBKKK.......",
    ".......KKKKBBBCCCCCbbCCCCCCCCCCCCCbbAAABBBKKK........",
    "........KKKKBBBBCCCCbbbbCCAAAAAbbbAAAABBKKKK.........",
    "..........KKKKBBBBAAAAAbbbbbbbbbAAAABBBKKKK..........",
    "...........KKKKBBBBBBBBBBBBBBBBBBBBBBBKKK............",
    "............KKQQABBBBBBBBBBBBBBBBBBBAQQKK............",
    "............KKKQQQAAAAAAAAAAAAAAAAAQQQKKK............",
    ".............KKKQQQQQQAAAAAAAAAQQQQQQKKK.............",
    "..............KKKKQQQQQQQQQQQQQQQQQKKKK..............",
    "...............KKKKKKKKQQQQQQQKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  const noodles = { x: -19, y: -11, rows: [
    "......IIIIIIIIIIIIIIIIIIIIIIIIIII......",
    "...IIIIFFFIIIIFFFFFFIIIFFFFWWWFFIII....",
    "..IIFFFWWIIFIIIIIIIIIIIIWWWIIIIFFFIII..",
    ".IIFFIWWWIFFIIIIFFWFFFFIIIJJJJIIIIFFII.",
    ".IIIWWWWIFFJIIFFWWIIIIFFFIIJJJJJJIIFFI.",
    "JIFWWWWJIFIIIFWWIJJJJIIIFFIIIFIJJJIIFIJ",
    "JIFWWI.JIFIIFFIJJJJJJJJIIIFIIIIII.JIFIJ",
    "JIIFFIIJIIJIFIIJIIFFIIJJJIFIJIFFI.JIIIJ",
    ".JIIFFIIIJJIIIJFFIIIIJ..JIIIJFFIIJ.JJJ.",
    "..JIIFFFIIIWWWIIFFFIIIIIIJJJFIIIJ...J..",
    "...JIIIFFFFFJJJIIIFFFFFFFFJIIIJJ.......",
    "....JJIIIIIIIIJJJIIIIIIIIIIIJJJ........",
    ".....JJJJJJJJJJJJJJJJJJJJJJJJ..........",
    ".......JJJJJJJJJ..JJJJJJJJJ............"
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const phase = t * Math.PI / 27;
    paint(porcelain);
    bend(noodles, (_, y) => 1.25 * Math.sin(phase + .55 * y), Math.round(.85 * Math.cos(phase)));
    for (let k = 0; k < 3; k++) {
      const beat = (t + k * 8) % 27;
      for (let j = 0; j <= 8; j++) {
        const v = beat - j;
        if (v > 12 || v < 0) continue;
        const x = -11 + k * 11 + Math.round(1.5 * Math.cos(.54 * v - phase * 2 + k));
        span(x, -12 - v, 2, "W");
        if (j > 2) dot(x - 1, -12 - v, "A");
      }
    }
    return canvas;
  };
})();
return udon_16bit;
},
function(){
const tonkatsu_16bit = (() => {
  // とんかつ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", j: "#5e2223", H: "#8e3920", J: "#b2501e",
    O: "#db6715", T: "#ef8f26", G: "#ffb838", Y: "#ffdb83",
    I: "#ffca66", F: "#fff2c8", t: "#ffdab7"
  };

  const butt = { x: -26, y: -9, rows: [
    ".......KKKKKKK...",
    "......jOOOOOOJj..",
    ".....jTTTGTTJJJj.",
    ".....jTTGGGYTTOj.",
    "....jTTTTTTTOTTOj",
    "...jTTTTTTTOOOOOj",
    "..jTTTTTITTTTTTOj",
    "..jTTTTIIITTTOOOj",
    ".jTTTTOTITTTTOOOj",
    ".jTTTOOIIITTTTOOj",
    ".jTTTTTTTGGGTTOHj",
    "jTTTTTJJJGTTOOOHj",
    "jTTTTTJTGOGTOOOHj",
    "jOTTOJOJOOOTOOHj.",
    "jTTOOOTTTOTOOOHj.",
    "jJTTTTOTTTOJOHHj.",
    "jOTTTTTTTTOOHHj..",
    "jHOOOOOOOJJHHHj..",
    "jHJJJJJJJOOHHj...",
    "jHOOOOOOOHHHj....",
    ".KHHHHHHHHHK.....",
    ".KHHHHHHHHHK.....",
    ".KHHHHHHHKK......",
    "..KKKKKKK........"
  ] };

  const thick = { x: -19, y: -14, rows: [
    "........KKKKK....",
    ".......KOOOOOK...",
    "......KTTGTTTOK..",
    ".....KTTGGGTTTOK.",
    ".....KTTTTTTOTOK.",
    "....KTTTTTTOOOTOK",
    "...jTTTTITTTTTOOj",
    "...jTTTIIITTTOOOj",
    "..jTTTTTTTTTTOOOj",
    "..jTTTTTTTTTTTTOj",
    "..jTTTOTITTTTTTOj",
    ".jTTTOOIIITTTOOOj",
    ".jTTTTTTGGGTTOOOj",
    ".jTTTTTTTTTTTTOHj",
    ".jTTTJJJTTTTTTOHj",
    ".jTTTTTTGTTTTTOHj",
    "jTTTTJTGOGTTTOOj.",
    "jTTTOOJOOOTTTOOj.",
    "jTTOOOTTOTTTTOHj.",
    "jOTTTOTTTTTOOOHj.",
    "jOTTTTTTTTTOOOHj.",
    "jTTTTTTTTTTOOHj..",
    "jJTTTTTTTTOJOHj..",
    "jOTTTTTTTOOOHHj..",
    "jHJTTTTTTOOHHj...",
    "KHOOOOOOJJOHHK...",
    "KHHJJJJJOOHHK....",
    ".KHOOOOOHHHK.....",
    ".KHHHHHHHHHK.....",
    "..KHHHHHHHK......",
    "..KHHHHHKK.......",
    "...KKKKK........."
  ] };

  const center = { x: -10, y: -16, rows: [
    "........KKKKK....",
    ".......KOOOOOK...",
    "......KTTGTTTOK..",
    ".....KTTGGGYTOOK.",
    ".....KTTTTTTTOOK.",
    "....KTTTTTTTOTTOK",
    "....KTTTTTTOOOTOK",
    "...KTTTTITTTTTOOK",
    "...jTTTIIITTTTOOj",
    "..jTTTTTTTTTTTTOj",
    "..jTTTTTTTTTTTTOj",
    "..jTTTOTITTTTOOOj",
    ".jTTTOOIIITTTOOOj",
    ".jTTTTTTTGGGTTOOj",
    ".jTTTTTTTTTTTTOHj",
    ".jTTTTJJJTTTTOOHj",
    ".jTTTTTTTGTTTOOHj",
    "jTTTTTJTGOGTTOOj.",
    "jTTTTJOJOOOTTOOj.",
    "jTTTOOOOTOTTTOHj.",
    "jOTOOOTTTTTTOOHj.",
    "jOTTTTTTTTTTOOHj.",
    "jTTTTTTTTTTOOHj..",
    "jTTTTTTTTTTOOHj..",
    "jJTTTTTTTTOOOHj..",
    "jOTTTTTTTTOOHj...",
    "jHJTTTTTTOJHHj...",
    "KHOOOOOOOJOHK....",
    "KHHJJJJOOOHHK....",
    ".KHOOOOOHHHK.....",
    ".KHHHHHHHHHK.....",
    "..KHHHHHHHK......",
    "..KHHHHHKK.......",
    "...KKKKK........."
  ] };

  const cut = { x: -1, y: -15, rows: [
    "........KKKKK....",
    ".......KOOOOOK...",
    "......KTTTTTTOK..",
    ".....KTTTTTTTTOK.",
    ".....KTTTTTTTTOK.",
    "....KTTTTGTTTTTOK",
    "...KTTTTGGGYYTOOK",
    "...jTTTTTTTTOOOOj",
    "..jTTTTTTTTOOOOOj",
    "..jTTTTTITTTTTTOj",
    "..jTTTTIIITTTTTOj",
    ".jTTTTTTTTTTTOOOj",
    ".jTTTTTTTTTTTOOOj",
    ".jTTTTOTITTTTTOHj",
    ".jTTTOOIIITTTTOHj",
    ".jTTTTTTTTGGGTOHj",
    "jTTTTTTTTTTTTOOj.",
    "jTTTTTTJJJTTTOOj.",
    "jTTTTTTTTTGTTOHj.",
    "jOTTTTTJTGOOOOHj.",
    "jOTTOTJOJOOOOOHj.",
    "jTTOOOOTTTOOOHj..",
    "jJTTTTTOTTOJOHj..",
    "jOTTTTTTTOOOHHj..",
    "jHJTTTTTTOOHHj...",
    "jHOOOOOOJJOHHj...",
    "KHHJJJJJOOHHK....",
    ".KHOOOOOHHHK.....",
    ".KHHHHHHHHHK.....",
    "..KHHHHHHHK......",
    "..KHHHHHKK.......",
    "...KKKKK........."
  ] };

  const end = { x: 7, y: -12, rows: [
    ".......KKKKKKK...",
    "......KOOOOOOOK..",
    ".....KTTTTTTTTOK.",
    ".....KTTTGTTTOOK.",
    "....jTTTGGGYYOOOj",
    "...jTTTTTTTTOTOOj",
    "...jTTTTITTOOOOOj",
    "..jTTTTIIITTTTTOj",
    "..jTTTTTTTTTTTTOj",
    ".jTTTTOTITTTTTOOj",
    ".jTTTOOIIITTTTOOj",
    ".jTTTTTTTTGGGOOHj",
    "jTTTTTTJJJTTTOOHj",
    "jTTTTTTJTGOGTOOHj",
    "jOTTTTJOJOOOOOHj.",
    "jOTTOTOOOTOOOOHj.",
    "jTTOOOTTTTTOOHHj.",
    "jJTTTTTTTTOJOHj..",
    "jOTTTTTTTTOOHHj..",
    "jHOOOOOOOJJHHj...",
    "jHJJJJJJJOOHHj...",
    "jHOOOOOOOHHHj....",
    ".jHHHHHHHHHj.....",
    ".KHHHHHHHHHK.....",
    ".KHHHHHHHKK......",
    "..KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 32, 1, 1);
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
    const t = frame % 54;
    const split = .36 + .64 * pulse(t, 5, 20, 26, 44);
    paint(butt);
    paint(thick);
    paint(center);
    paint(cut);
    {
      for (let y = -10; y <= 11; y++) {
        const edge = Math.round(10 - y * .22);
        const w = Math.round((5 - Math.abs(y) * .31) * split);
        span(edge, y, w + 1, "J");
        if (y > -9 && y < 10 && w > 0) span(edge, y, w, y < 4 ? "F" : "t");
      }
    }
    paint(end, Math.round(5 * split), Math.round(3 * split));
    return canvas;
  };
})();
return tonkatsu_16bit;
},
function(){
const meatball_16bit = (() => {
  // ミートボール　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 59;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", M: "#681c20", E: "#972221",
    R: "#be351f", P: "#fa7541", H: "#68211e", J: "#9d3f20",
    O: "#d26025", T: "#e58b3d", I: "#ffcf78", F: "#fff2c8"
  };

  const meat = { x: -23, y: -22, rows: [
    "...................KKKKKKKKK...................",
    ".................KKKKKKKKKKKK..................",
    "...............KKKKKHHHHHHHKKKK................",
    "..........KKKKKKKKHHHJJJJJHHKKKKKK.............",
    ".........KKKKKKKHJJOOOOOJJJJJJKKKKKKKK.........",
    ".........KKHHHJOOOOOOOOOOOOOJJJJJKKKKKK........",
    "........KKKHHOOTTTTTOOOOOOOOOOJJJJHHHKK........",
    "........KKHOTTTTTTTTTTTOOOOOOOOOJJJJHKKK.......",
    ".......KKKOTTTTTTTTTTTTTOOOOOOOOOJJJJHKK.......",
    ".....KKKKTTTTTTTTTTTTTTTTTOOOOOOOOJJJJKKKK.....",
    "....KKKKOTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJKKKK....",
    "...KKKHOTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJHKKK...",
    "...KKHOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJHHKK...",
    "..KKKHOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJHKK...",
    "..KKHOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJHKKK..",
    ".KKKHOOTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHKK..",
    ".KKHHOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJJHKK..",
    ".KKHOOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOJJJHKKK.",
    ".KKHOOOOOTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOJJJHHKK.",
    ".KKHOOOOOTTTTTTTTTTTTTTJJJJJOOOOOOOOOOOJJJJHKKK",
    "KKKHOOOOOOOTTTTTTTTTTJJJJJJJJJOOOOOOOOOJJJJHHKK",
    "KKHHOOOOOOOOJJJTTTTJJJJJJJJJJJJJOOOOOOOJJJJHHKK",
    "KKHHJOOOOOJJJJJJJTJJJJJJJJJJJJJJJOOOOOJJJJJHHKK",
    "KKHHJOOOOJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOJJJHHKK",
    "KKHHHOOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOJHHKKK",
    "KKKHHJOOOOJJJJJJJJJJJJJJJJJJJJJJJJOOOOOOOOHHKK.",
    ".KKHHJOOTTTJJJJJJJJJJJJJJJJJJJJJOOOOOOOOHJHHKK.",
    ".KKKHOOTTTTTJJJJJJJJJJJJJJJJJJOOTTOOOOOHHHHKKK.",
    "..KKHOOOTTTOJJJJJJJJJJJJJJJJJOOOTTOOOOHHHHHKK..",
    "..KKHOOOOOOOJJJJJJJJJJJJJJJJJOOOOOOOOOJHHHKKK..",
    "..KKHHOOOOOJJJJJJJJJJJJJOOOJJOOOOOOOOOJJHHKK...",
    "..KKHHHOOOJJJJJJJJJOJJOOOOOOOJOOOOOOOJJJHHKK...",
    "..KKKHHJJJJJOOOJJJOOOJJJOOOJJJJJOOOJJJJHHHKK...",
    "...KKKJJJJJOOOOOJOOOOOJJJJJTTHHHJJJJJJHHHHKK...",
    "....KKKJJJJJOOOHJOOOOHHHJJJHHHHHHHJJJHHHHKKK...",
    ".....KKKHHHJHHHHHOOHHHHHHHHHHHHHHHHJHHHHKKK....",
    "......KKHHHHHHHHHHOOOHHHJJJHHHHHHHHHHHKKKK.....",
    "......KKKHHHHHHHHJJOJJJJJJJJJHHHJHHHHKKKK......",
    ".......KKHHHHHHHHJJJJJJJJJJJJJHHHHKKKKK........",
    ".......KKKHHHHHHHHHHHJJJJJHHHHHKKKKKKK.........",
    "........KKKKKHHHHHHHHHHHHHHHHHKKKKK............",
    ".........KKKKKKKKHHHHHHHKKHHHKKK...............",
    "............KKKKKKKHHHKKKKKKKKK................",
    "................KKKKKKKKKKKKKK.................",
    "..................KKKKK........................"
  ] };

  const sauce = { x: -19, y: -19, rows: [
    "..................MM...................",
    "................EEEMMMM................",
    "............MMEEEERRREEMMMM............",
    ".........MMMEERRRRRRRRREEEEMM..........",
    "........MMERRRRRRRRRRRRRREEEEMM........",
    ".......MEERRRPIIIPRRRRROOOREEEEM.......",
    "......MEEERRRPPPPPRRROOOOOOOREEEEM.....",
    ".....MEEEEERRRRRRRRRRRROOTRRRREEEEM....",
    "....MEREEFFRRRRRREEERRRRRRTTRRREEEEM...",
    "...MRRRFFFFRRRREEEEEEERRRRRPPPREEEEM...",
    "...RRRFFFFIPPREEEEEEEEERRRRRRRRREEEEM..",
    "..EERPFFIIPPPPREEEEEEERRRRRRRREEEEEEMM.",
    ".MEERRIIPPPPPRRRREEEREEERRRREEEEEEEEEM.",
    ".MEEERRRPPPRRREEEEREEEEEEEEEEEEERREEEMM",
    ".MMPPRRRRRRRRREEEEEEEEEEEEEEEEEERRREEEM",
    "MMMPPERRRRRRRREEEEEEEEEEEEEEEEEEERRREMM",
    "MMMEEEERRRRRRRREEEEEEEEEEEEEEEEEEERREM.",
    ".MMMEEEEEEEEEEEEEEEEEEEEEEEEMMEEEEEEMM.",
    "...MMEEEEEEEEEEEEEEEEEEEEEMMMMMEEEEEMM.",
    "....MMEEEEEMMEEEEEEEEEEEMMMMMMMMEEEMM..",
    ".....MMEEMMMMMEEEEEETEEMMMMM.MMMMMMMM..",
    ".....MMMMMM.MMMEETTTREMMMM....MMMMMM...",
    ".....MMMMMM...MMETTTREMMM.....MMMMMM...",
    ".......MMM......MMERRMMMM.......MMM....",
    ".................MMMMMMM...............",
    ".................MMMMMMM...............",
    "..................MMM.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 31, 1, 1);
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
    const t = frame % 52;
    const hop = Math.round(4 * pulse(t, 6, 13, 14, 20));
    const squash = pulse(t, 15, 22, 23, 29);
    const run = pulse(t, 11, 24, 27, 40);
    stretch(meat, 0, 19, 1 + .06 * squash, 1 - .12 * squash, 0, -hop);
    stretch(sauce, 0, -19, 1, 1 + .13 * run - .11 * squash, 0, Math.round(4 * squash) - hop);
    if (run > .22) shine(-11 + Math.round(run * 5), -8 - hop + Math.round(3 * squash), 2, "I");
    return canvas;
  };
})();
return meatball_16bit;
},
function(){
const rollcake_16bit = (() => {
  // ロールケーキ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#db6d20", T: "#f19a41", G: "#ffb12c", Y: "#ffe579",
    I: "#ffdb84", F: "#fff2d2"
  };

  const cake = { x: -25, y: -24, rows: [
    "..........................KKKKKKK.................",
    "......................KKKKKKKKKKKKKKK.............",
    "..................KKKKKKKKKHHHHHKKKKKKKK..........",
    "...............KKKKKKKKHHTTGGGGOOHHHKKKKK.........",
    "..............KKKKKHHTTGGGGYYGGGGTTOOHHKKKK.......",
    ".............KKKHHHTGIIYYYYGGGGGIGGTTTOHKKKK......",
    "............KKKHHTTIIYYGGGGGGGGGGIIGGTTOJHKKK.....",
    "...........KKKHHTGOOOOOGGGGGGGGGGGGIGGGTOOHKKK....",
    ".........KKKKHOOOOIIIIIOOOOGGGGGGGGGGGGGGOOHKK....",
    "........KKKKOOIIIIIIIIIIIIIOOGGGOOOGGGGGGGOOKKK...",
    ".......KKKOOIIIIIIIIIIIIIIIIIOOGOOOGGIIGGTOOJKK...",
    "......KKKOIIIIIIIIGGGGGIIIIIIIIOGGGGGGGTTTTOOKKK..",
    ".....KKKOIIIIIGOOOOOOOOOGGGIIIIIOHGGGGTTTTOOOJKK..",
    "....KKKOIIIIGOGGWWWWWWWWGOITGIIIIOHGTTTTTTTOOOKKK.",
    "...KKKOIIIIGGGWWWWWWWWWWGGGIITIIIIOHTTTTTTTOOOJKK.",
    "...KKOIIIIOGWWWWWWWWWWWWIIGGGIIGIIIOHTTTTTTOOOJKK.",
    "..KKKOIIIGGWWWWWWWWFFFFFFFIGGGIIGIIOHHTTTTTOOOOKK.",
    "..KKOIIIGGWWWWWWFFFFFFFFFFFIGGGIIGIIOHTTTTTOOOOKKK",
    ".KKKOIIOGIWWWWWFFIIIIFFFFFFFIGOGITIIOHHTTTOOOOOJKK",
    ".KKOIIGGGWWWWWFIIGGGGIIFFFFFIGGTGITIIOHTTTOOOOOJKK",
    ".KKOIIOGIWWWWFIGGGGGGGGIFFFFFIGOGITIIOHHTOOOOOOJKK",
    ".KKOIGGGWWWWFIGGGIIIIIGGIFFFFIGOTGITIOHHTOOOOOJJKK",
    "KKKOIOGIWWWWFIGGIFWFFFIGIFFFFIGOTGITIOHHOOOOOOJJKK",
    "KKOIIOGIWWWWIGGIFWWWFFIGGIFFFIGOTGITIIOHOOOOOOJHKK",
    "KKOIGOGIFFFIGGGIWWWWWFFGGIFFFIGOTTGITIOHHOOTTJJHKK",
    "KKOIGOGIFFFIGOGIFWWWFFFGGIFFFIGOTTGITIOHHOTTTJJHKK",
    "KKOIGOGIFFFIGOGIFFWFFFFGIFFFFIGOTTGITIOHHOTTJJJHKK",
    "KKOIGOGFFFFIGOGIFFFFFFGIFFFFFIIITTGITIOHHTTTJJHHKK",
    "KKHOGOGFFFFIGGGIFFFFFIIFFFFFFIGOTTGITOHHHTTJJJHKKK",
    "KKKOIOGFFFFFIGGIFFFFFFFFFFFFIGGTTGITIOHHTTJJJHHKK.",
    ".KKOIOGIFFFFIGGIFFFFFFFFFFFIGGTTTGITIOHHJJJJJHKKK.",
    ".KKOIOGIFFFFFIGGIFFFFFFFFFIGGTTTTGITIOHHJJJJJHKK..",
    ".KKHOIGGIFFFFIGGGIIIIIIIIIGGTTTTGITIOHHHJJJJHKKK..",
    ".KKKOIOGIFFFFFIGGGGGGGGGGGGOTTTTGITIOHHJJJJHHKK...",
    "..KKHOIGGIFFFFFIIGGGOOOGGGGGGTTGITIOHHHJJJJHKKK...",
    "..KKKOIGGIIFFFFFFIIGGGGGIIIIGGGIIGIOHHJJJJHKKK....",
    "...KKHOIGGIIFFFFFFFIIIIIFFFFIGOIGIOHHHJJJHKKK.....",
    "...KKKHOIGGGIFFFFFFFFFFFFFFFIGOGIOHHHHJJHKKK......",
    "....KKKHOIIGGIIFFFFFFFFFFFFFIGOIOHHHHHHKKKK.......",
    ".....KKKHOIIGGGIIFFFFFFFFFIIGGIOHHHHHHKKKK........",
    "......KKKHOOIOGGGIIIIIIIIIGGGOOHHHHHKKKK..........",
    ".......KKKKHOOIOGGGGGGGGGGGOOHHHHHKKKKK...........",
    "........KKKKHHOOOOOOOOOOOOOHHHHHKKKKK.............",
    "..........KKKKKHHHOOOOOHHHHHKKKKKKK...............",
    "...........KKKKKKKKHHHHHKKKKKKKKK.................",
    "..............KKKKKKKKKKKKKKK.....................",
    "..................KKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 50;
    const spring = pulse(t, 5, 16, 17, 27) - .27 * pulse(t, 25, 31, 33, 42);
    stretch(cake, -3, 20, 1 + .043 * spring, 1 - .104 * spring);
    return canvas;
  };
})();
return rollcake_16bit;
},
function(){
const daifuku_16bit = (() => {
  // 大福　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", D: "#482d50", B: "#826182", S: "#a37da6",
    A: "#c4abc9", C: "#e5d3e3", W: "#fffdf4", F: "#fff0ed"
  };

  const mochi = { x: -25, y: -17, rows: [
    ".................KKKKKKKKKKK.......................",
    ".............KKKKKKKKKKKKKKKKKKKKK.................",
    "...........KKKKKKKWWWWWCCCCKKKKKKKKK...............",
    ".........KKKKKWWWWWWWWWWWWWCCCCCDKKKKKK............",
    ".......KKKKKWWWWWWWWWWFFFWWWWCCCCCCKKKKKK..........",
    "......KKKKWWWWWWWWWWWWFFFWWWWWWFCCCCCDKKKK.........",
    ".....KKKCWWWWWWWWWWWWWWWWWWWWWWWFCCCCCCDKKK........",
    "....KKKCWWWWWWWWWWWWWWWWWWWWWWWWWFCCCCCCDKKK.......",
    "...KKKCWWWWWWWWCCWWWWWWWWWWWWWWWWWWCCCCCCAKKK......",
    "..KKKCFWWWWCCWWWWWWWWWWWWWWWWWWWWWWFCCCCCCAKKK.....",
    "..KKCFFWWWWCCWWWWWWWWWWWWWWWWWWWWWFFFCCCCCCAKKK....",
    "..KKCFWWWWWWWWWWWWWWWWAAAWWWWWWWWWWFFFCCCCCCAKKK...",
    ".KKKCFWWWWWWWWWFFWWWWWWWWWWWWWWWWWWFFFCCCCCCCSKKK..",
    ".KKCFFWWWWWWWWWWFFFWWWWWWWWWWWWWWWWFFFFCCCCCCCSKK..",
    "KKKCFFFWWWWWWWWFFFFFWWWWWWWWWWWWWWFFFFFCCCCCCCSKKK.",
    "KKACFFFWWWFWWWFFFFFFFWWWWWWWWWWWWWFFFFFFCCCCCCASKK.",
    "KKAACFFWCWFFFFFFFFFFFWWWWWWWWWWWWWFFFFFFFCCCCCCSKKK",
    "KKAACFFFCCFFFFFFFFFFFWWWWWWWWWWWWFCFFFFFCCCACCCSSKK",
    "KKAACFFFCCCFFFFFFFFFCCCCCWWWWWWWCCCCFFFCCCCAAACSSKK",
    "KKAAACFFFCCCFFFFFFFCCCCCCCCWWWCCCCCCCCCCCCAAAAASSKK",
    "KKSAAAWWWCCCCCFFFCWWWCCCCCCCCCCCCCCCCCCCWWAAAASSSKK",
    "KKSAAAWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAASSSKK",
    "KKBSAAAAACCCCCCCCCCAAAAACCCCCCCCCCCAAAACCAAAASSSBKK",
    "KKKSAAAAAAAACCCCAAAAAAAAAAAAAAAAAAAAAAACCAAAASSSDKK",
    ".KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBDKK",
    ".KKBSSAAAAAAAAAAAAAAAAAAAAAAAAAACCAAAAAAAAASSSSBKKK",
    ".KKKBSSAAAAAAAAAAAAAAAAAAAAAAAAACCAAAAAAAASSSSBDKK.",
    "..KKDBSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBDDKK.",
    "..KKDDBBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSBBDDKKK.",
    "..KKKDDBBSBBSAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBDDKKK..",
    "...KKKKDBBBSBBSAAAAAAAAAAAAAAAAAAASSSSSSBBBDKKKK...",
    "....KKKKKDBBBSBBSSSAAAAAAAAASSSSSSSSSSBBBDDKKKK....",
    "......KKKKKKKBBBSSSSSSSSSSSSSSSSSSSBBBKKKKKKK......",
    "........KKKKKKKKBBBBBSSSSSSSSSBBBBBKKKKKKKKK.......",
    "............KKKKKKKKKBBBBBBBBBKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKKKKKK...............",
    "....................KKKKKKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const press = pulse(t, 5, 18, 20, 33) - .28 * pulse(t, 32, 38, 41, 48);
    stretch(mochi, 0, 15, 1 + .075 * press, 1 - .16 * press);
    return canvas;
  };
})();
return daifuku_16bit;
}
]);
