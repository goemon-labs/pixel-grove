window.pixelBatch("1531-16bit",[
function(){
const pocketlighter_16bit = (() => {
  // ライター　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#cf321a", R: "#f33743", P: "#ff7f7d", G: "#ff8219",
    Y: "#fff66a", c: "#198be8", n: "#bdffff"
  };

  const body = { x: -13, y: -20, rows: [
    "...KKKKKKKKKKKKK...........",
    "..KKKKKKKKKKKKKKK..........",
    ".KKKBBBBBBBBBBBKKK.........",
    "KKKBWWWWWCCCCCCBKKK........",
    "KKDAAAAAAAAAAAABDKK........",
    "KKDAAAAAAAAAAAABDKK........",
    "KKDAWWABBBAABBABDKK........",
    "KKDAWWABBBAABBABDKK........",
    "KKDAWWABBBAABBABDKK........",
    "KKDAWWAAAAAAAAABDKKKKKKK...",
    "KKDAWWADDDAADDABDKKKKKKKK..",
    "KKDAWWADDDAADDABBBBBBBBKK..",
    "KKDAWWADDDAADDABBBBBBBBKK..",
    "KKDBAAAAAAAAAABBBBBBBBBKKK.",
    "KKKDBBBBBBBBBBBDBBBBBBBMKK.",
    "KKKMDDDDDDDDDDDMMMMMMMMMKKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRWPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRPPRRRRRRRRRRRRRREEREMKK",
    "KKMRRRPPRRRRRRRRRRRREEREMKK",
    "KKMERRRRPPRRRRRRRRRRRREEMKK",
    "KKKMERRRRRRRRRRRRRRRREEMKKK",
    ".KKKMEEEEEEEEEEEEEEEEEMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKK...."
  ] };

  const roller = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KSSSK...",
    "..KAAASSK..",
    ".KAAAKASSK.",
    "KDSAAAKSSDK",
    "KDSKAAKKSDK",
    "KDDSKKKSDDK",
    ".KDDSKSDDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };

  const push = { x: 2, y: -15, rows: [
    "..KKKKKKKK..",
    ".KKDDDDDDKK.",
    "KKSSSSSSSSKK",
    "KKBBBBBBBDKK",
    "KKDBBBBBDDKK",
    "KKKDDDDDDKKK",
    ".KKKKKKKKKK.",
    "..KKKKKKKK.."
  ] };

  const fire = { x: -11, y: -35, rows: [
    ".......K.....",
    "......KEK....",
    "......KEK....",
    ".....KEGEK...",
    ".....KEGEK...",
    "....KEGGEK...",
    "...KEEYGEEK..",
    "..KEEGYGEEK..",
    ".KEEGYYGGEEK.",
    "KEEEGYYGGGEEK",
    "KEEGYYYYGGEEK",
    "KEGGYccYYGGEK",
    "KEEYcccccGGEK",
    "KEEEcnnccGEEK",
    ".KEccnncccEK.",
    "..KKcnncccEK.",
    "...KcccccEK..",
    "....KcccKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 38, 1, 1);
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
    const down = pulse((t + 18) % 56, 5, 10, 35, 39);
    const heat = pulse((t + 18) % 56, 8, 12, 34, 40);
    paint(body);
    paint(push, 0, Math.round(down * 3));
    tilt(roller, 0, 0, down * 1.7, 5, -17);
    if (heat > 0) {
      const wave = Math.sin(t * Math.PI / 4);
      stretch(fire, -5, -18, .83 + heat * .16, heat * (.71 + .11 * wave), Math.round(wave));
    }
    return canvas;
  };
})();
return pocketlighter_16bit;
},
function(){
const funnel_16bit = (() => {
  // じょうご　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", H: "#8e3920", J: "#b2501e",
    O: "#e56013", T: "#f8972a", G: "#ffad24", Y: "#ffde61",
    I: "#ffcf78"
  };

  const cone = { x: -24, y: -25, rows: [
    ".................KKKKKKKKKKKK..........................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKK....................",
    "........KKKKKKKKKKYYYYYYYYYTKKKKKKKKKK.................",
    "......KKKKKKYYYYYYYYYYYYYYYYYYYYYTKKKKKK...............",
    "....KKKKKYYYYYWWWWWJJJJJJJJJYYYYYYYYTKKKKK.............",
    "...KKKKYYYYYWWJJJJJJJJJJJJJJJJJJJYYYYYTKKKK..KKKK......",
    "..KKKYYYYYWWWWJJJJJJOOOOOOOOOJJJJJJJYYYYTKKKKKKKKKKK...",
    ".KKKYYYYYWWWWJJOOOOOOOOOOOOOOOOOOOJJJJYYYTKKKKOOKKKKK..",
    ".KKYYYYWWWWJOOOOOOOOOOOOOOOOOOOOOOOOOJJYYYTKOOOOOOOKKK.",
    "KKKYYYWWWWOOOOOOOOOOOTTTTTTTTTOOOOOOOOOJYYTTOKKKKKOOKK.",
    "KKYYYYWWJOOOOOOOTTTTTTTTTTTTTTTTTTTOOOOOJYYTKKKKKKKOKKK",
    "KKYYYJJJOOOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOJYTTKK..KKOOKK",
    "KKYYYJJOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOYTTKK..KKKOKK",
    "KKTYYJJOOOOOTTTTTTTTTHHHHHTTTTTTTTTTTTTOOOTTTKK..KKOOKK",
    "KKHYYYJOOOOTTTTTTTTHHKKKKKHHTTTTTTTTTTTTOOTTHKKKKKKOKKK",
    "KKHTYYIJOOOOTTTTTTHKKKKKKKKKHTTTTTTTTTTOOTTTHKKKKKOOKK.",
    "KKKHTYYIIOOOTTTTTHKKKKKKKKKKKHTTTTTTTTTOTTTHOOOOOOOKKK.",
    ".KKHHTTYYIIOOOTTTTHKKKKKKKKKHTTTTTTTTOOTTTHHOOOOOKKKK..",
    ".KKHHHTTTYYIIOOOTTTHHKKKKKHHTTTTTTTOOIITTHHOOOOKKKKK...",
    ".KKHHHHHTTTTYYJOOOOOOHHHHHTTTTOOOOIIITTHHHOOOHKKKK.....",
    ".KKKHOHHHHTTTTTTTTYJOOOOOOOOOTTTTTTTTHHHHOHHHKKK.......",
    "..KKHHOGHHHHHTTTTTTTTTTTTTTTTTTTTTHHHHHOOOHHHKK........",
    "..KKKHHOGGHHHHHHHHHTTTTTTTTTHHHHHHHHHOOOOHHHKKK........",
    "...KKKHHOGGYYHHHHHHHHHHHHHHHHHHHHHOOOOOOHHHKKK.........",
    "....KKKHHOGGYYYGGGGHHHHHHHHHOOOOOOOOOOOHHHKKK..........",
    ".....KKKHHOGGYYYGGGGGGGGGGGGOOOOOOOOOOHHHKKK...........",
    "......KKKHHOGGYYYGGGGGGGGGGGOOOOOOOOOHHHKKK............",
    ".......KKKHHOGGYYYGGGGGGGGGOOOOOOOOOHHHKKK.............",
    "........KKKHHOGGYYYGGGGGGGGOOOOOOOOHHHKKK..............",
    ".........KKKHHOGGYYYGGGGGGGOOOOOOHHHHKKK...............",
    "..........KKKHHOGGYYYGGGGGOOOOOOHHHHKKK................",
    "...........KKKHHOGGYYYGGGGOOOOOHHHHKKK.................",
    "............KKKHHOGGYYYGGGOOOOHHHHKKK..................",
    ".............KKKHHOGGYYGGOOOOHHHHKKK...................",
    "..............KKKHHOGGGGGOOOHHHHKKK....................",
    "...............KKKHHOGGGGOOOHHHKKK.....................",
    "................KKKHOGGGGOOOHHKKK......................",
    ".................KKHOIGGGOOOHHKK.......................",
    ".................KKHOIGGGOOOHHKK.......................",
    ".................KKHOIGGGOOOHHKK.......................",
    ".................KKHOIGGGOOOHHKK.......................",
    ".................KKHOIGGGOOOHHKK.......................",
    ".................KKHHIGGGOOHHHKK.......................",
    ".................KKKHIGGGOOHHKKK.......................",
    "..................KKHIGGGOOHHKK........................",
    "..................KKHIGGGOOHHKK........................",
    "..................KKHIGGGOOHHKK........................",
    "..................KKHOOOOOOHHKK........................",
    "..................KKHOOOOOOHHKK........................",
    "..................KKHHHHHHHHHKK........................",
    "..................KKKKKKKKKKKKK........................",
    "...................KKKKKKKKKKK........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 35, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = Math.sin(t * Math.PI / 26);
    tilt(cone, 0, 1, .08 * a);
    const light = t * Math.PI / 26;
    const x = Math.round(16 * Math.cos(light));
    const y = Math.round(-13 + 7 * Math.sin(light));
    span(x - 1, y, 3, "Y");
    dot(x, y - 1, "W");
    return canvas;
  };
})();
return funnel_16bit;
},
function(){
const teabag_16bit = (() => {
  // ティーバッグ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", H: "#82462c", J: "#ac6841",
    O: "#cb905e", T: "#deb489", I: "#ffd588", F: "#fff1c0",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    z: "#9dffeb", y: "#9c6243"
  };

  const bag = { x: -25, y: -24, rows: [
    ".........KKKKKKKKKKKKKKKKKKK.........",
    "........KKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKSSSSSSSSSSSSSSSSSKKK.......",
    "......KKKSCAAAAABBBBBAAAAASSKKK......",
    ".....KKKSCCWWWWWBBBBBWWWWWCSSKKK.....",
    "....KKKSCIFWWWWWBBBBBWWWWWCCSSKKK....",
    "...KKKSCIIFWWWWWBBBBBWWWWWICCSSKKK...",
    "..KKKSSIIIFAAAAAAAAAAAAAAAIICCSSKKK..",
    ".KKKSSIIIIFFFFFFFFFFFFFFFIIIICCSSKKK.",
    "KKKSSIIIIIFFFFFFFFFFFFFFFIIIIICCSSKKK",
    "KKSSIIIIIIWWWWWWWWWWWWWWWIIIIIICCSSKK",
    "KKSISSSSSSSSSSSSSSSSSSSSSSSSSSSSSCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWFFCCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCFFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSCCFFWWWWWWWWWWWWWWWWWWWWWWWAACCSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWAACSSKK",
    "KKSSCFFWWWWWWWWWWWWWWWWWWWWWWWFFCSSKK",
    "KKSSTTTTTTTTTTTTTTTTTTTTTTTTTTTTCSSKK",
    "KKSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const tea = { x: -20, y: -1, rows: [
    "....J....................",
    "...JJJJ.......J..........",
    ".JJJJJJJJ...JJJJ.........",
    "JJJJJJJJJJJJJJJJJOO..JJJJ",
    "JJJJJOOyyIIJIJIOOOHOJOJJJ",
    "JOyOOOOOyJITTITIOOOHHJyOJ",
    "JOOyyOTOOyOIOOOOOIIOOOOyJ",
    "JyyOOTTTOTTOTOOOIOOOOOOOJ",
    "JOHyyOOOIOOOOJJOOIJJJOOOJ",
    "JOOHOOOOOITOOOOTOOOJOyyOJ",
    ".JOOHOyOOOOTOOOJJHHOOOOHJ",
    ".HHOOyyyOyyOOOOOOOOOHOOOJ",
    ".JOHHOOTTOOIIIJOOOIOOHHOJ",
    ".JOOOOOOOTOOOOOJOOOIOOOJJ",
    ".JOOTHHOOOOOOOOIJJJOOOOOJ",
    ".JOOOTOOOOOOOJJJJJJJJJJJJ",
    ".JJJJJJJJJJJJJJJJJJJJJJJJ"
  ] };

  const tag = { x: 12, y: -3, rows: [
    "...KKKKKKKKKK...",
    "..KNNNNNNNNNNK..",
    ".KNzzzzzzzzzzNK.",
    "KVUUUUVVVUUUUNVK",
    "KVUUUUVVVUUUUNVK",
    "KVLLLLVVVLLLUNVK",
    "KVLLLLLLLLLLUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUNNVK",
    ".KVNNNNNNNNNNVK.",
    "..KVVVVVVVVVVK..",
    "...KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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
    const t = frame % 54;
    const a = Math.sin(t * Math.PI / 27);
    const lag = Math.sin((t - 7) * Math.PI / 27);
    const dx = Math.round(-a);
    const dy = Math.round(lag * 2);
    tilt(bag, -7, -20, .065 * a);
    tilt(tea, -7, -20, .085 * a, 0, Math.round(lag));
    for (const [w, c] of [[4, "K"], [2, "W"]]) {
      stroke(-6, -21, 3, -24, w, c);
      stroke(3, -24, 11 + dx, -21, w, c);
      stroke(11 + dx, -21, 19 + dx, 1 + dy, w, c);
    }
    tilt(tag, 19, 1, .13 * lag, dx, dy);
    return canvas;
  };
})();
return teabag_16bit;
},
function(){
const hardhat_16bit = (() => {
  // 作業用ヘルメット　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    W: "#fffefb", H: "#883b20", J: "#ad531d", O: "#c56411",
    T: "#e58a0f", G: "#ffbd0a", Y: "#ffdf4b", I: "#fff191",
    F: "#fffbd0"
  };

  const hat = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK.......................",
    "...................KKKKKKKKKKKKKK.....................",
    "..................KKKKGGGGGGGOKKKKK...................",
    "................KKKKGYYYYYYYYGGOKKKKK.................",
    "..............KKKKKGGYYYYYYYYGFFGOKKKK................",
    "............KKKKKHHOOOGGGGGGGGFFFFGOKKK...............",
    "..........KKKKKHHTTGGGOOOOGGGGGFFFFFOKKK..............",
    ".........KKKKHHGGGGGGGGYYYOOOGGGGFFFFOKK..............",
    "........KKKHGGGGYYYYYYYYYYYYYOOGGGGFFOKKK.............",
    ".......KKKHGGYYYYYYYYYYYYYYYYYYOOGGGGGOKKK............",
    "......KKKGGGYYYYYYYYYYYYYYYYYYYYOOOGGGGOKKK...........",
    ".....KKKGGGYYYYYYYYYYYYYYYYYYYYYYYOOGGGOOKK...........",
    "....KKKGGGGYYYWWYYYYYYYYYYYYYYYGGGGOOGGGOKKK..........",
    "....KKGGGGYYYWWWYYYYYYYYYYYGGGGGGGGOOGGGOOKK..........",
    "...KKKGGGYYYWWWYYYYYYYYGGGGGGGGGGGGGOOGGOOKK..........",
    "...KKGGGYYYWWWYYYYYYGGGGGGGGGGGGGGGGGOOGOOKKK.........",
    "..KKKGGGYYWWWYYYYYYYGGGGGGGGGGGGGGGGGGOOOOOKK.........",
    "..KKGGGGYYWWYYYYYYYGGGGGGGGGGGGGGGGGGGOOOOOKKK........",
    "..KKGGGGYIIIYYYYYYGGGGGGGGGGGGGGGGGGGGGOOOOHKK........",
    ".KKKGGGYYIIIYYYYYGGYYYYYYGGGGGGGGGGGGGGGGOOHKKK.......",
    ".KKHGGGYYIIIYYYYYYYGGDDGGGGGGGGGGGGGGGGGGTTHHKK.......",
    ".KKHGGGYYYYOGGGDDGGGHDDHGGGGGGGGGGGGGGGGGTTHHKK.......",
    ".KKHTGGGGGGOGGHDDHGGGHHGGGGOOGGGGGGGGGGGTTTTHKKK......",
    ".KKHTGGGGGGOGGGHHGGGGGGGGGGOOGGGGGGGGGGGGGGGHHKK......",
    ".KKHTTGGGGGOGGGGGGGGGGGGGGGOOGGGGGIIIIIIIIGGGHKKK.....",
    ".KKHTTGGGGOOGGGGGGGGOOOOOOOOOIIIIIGGGGGGGGGGJHKKKKK...",
    "KKKYYYYYYYOOOOOOOOOOOOOOOOOOOGGGGJJJJJJJJJJJJGHHKKKKK.",
    "KKJGGGGGGGOOOOOOOOOOJJJJJJTTTTTGGIIIIIIIIIIIIIGTTHKKKK",
    "KKGGGGGGGGGGJJJJTTTTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGTHKK",
    "KKGGGGJJJJTTTTTTGGGGGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTHHKK",
    "KKJJJJJJGGGGGGGGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHKK",
    "KKDHHGGGGGTTTTTGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKDHHTTTTTTTTTTTTTTHHHHHHHHHDDDDDDDDDDDDDDDDDDKKKKKKKK",
    "KKDHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.",
    "KKKHHHHHSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDBBDDKKKKK.......",
    ".KKHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKK........",
    ".KKKKDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKK...........",
    "..KKKKKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKK................",
    "....KKKKKKKKKKKKKKKKKKKK..............................",
    ".......KKKKKKKKKK....................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const nod = pulse(t, 3, 14, 19, 28) - .22 * pulse(t, 28, 31, 32, 36);
    tilt(hat, 5, 31, -.098 * nod);
    if (t >= 27 && t < 44) {
      const x = t - 18;
      const y = 8 + Math.round((x - 19) ** 2 / 15);
      shine(x, y, t < 30 || t > 39 ? 1 : 2, "F");
    }
    return canvas;
  };
})();
return hardhat_16bit;
},
function(){
const foodcan_16bit = (() => {
  // 缶詰　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", V: "#0d4837",
    N: "#0d7951", U: "#21b55d", L: "#75ea81", X: "#9bffa5"
  };

  const tin = { x: -21, y: -25, rows: [
    "...............KKKKKKKKKKKKK...............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KKKKKKKKKKBBBBBBBBBBBKKKKKKKKKK......",
    "....KKKKKKBBBBBCCCCCCCCCCCBBBBBBBKKKKKK....",
    "..KKKKKBBCCCCCCCDDDDDDDDDDDCCCCCBBBBKKKKK..",
    ".KKKKBCCCCDDDDDDDDDDDDDDDDDDDDDDDCCBBBKKKK.",
    ".KKBCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBBBKK.",
    "KKKCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBBKKK",
    "KKCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCBBKK",
    "KKBCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBKK",
    "KKBBCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCBBKK",
    "KKBCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCCBKK",
    "KKBACCCCCCDDDDDDDDDDDDDDDDDDDDDDDCCCCCCABKK",
    "KKBBACCCCCCCCCCCDDDDDDDDDDDCCCCCCCCCCCABBKK",
    "KKKBBAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAAABBKKK",
    ".KKBBBBAAAAAAAAACCCCCCCCCCCAAAAAAAAABBBBKK.",
    ".KKBNBBBBBAAAAAAAAAAAAAAAAAAAAAAABBBBBVBKK.",
    ".KKBNNUBBBBBBBBBAAAAAAAAAAABBBBBBBBBNVVBKK.",
    ".KKBNNUUUXBBBBBBBBBBBBBBBBBBBBBBBNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUBBBBBBBBBBBUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUXXXLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUULLLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBNNUUUULLLLLUUUUUUUUUUUUUUNNNNNNNNVVBKK.",
    ".KKBWVUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVVBBKK.",
    "KKKWWWVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVABBKK.",
    "KKAAWCCVVVVVVVVNNNNNNNNNNNVVVVVVVVVVAAABKKK",
    "KKBAWCCCCWVVVVVVVVVVVVVVVVVVVVVVVWWAAABBBKK",
    "KKKBAACCCCCWWWWWWVVVVVVVVVWWWWWWWAAAABBBKKK",
    ".KKBBBAACCCWWWWWWWWWWWWWWWWWWWAAAAABBBBBKK.",
    ".KKKKBBBBAAAAAAWWWWWWWWWAAAAAAAABBBBBBKKKK.",
    "..KKKKKBBBBBBBBAAAAAAAAAAABBBBBBBBBBKKKKK..",
    "....KKKKKKBBBBBBBBBBBBBBBBBBBBBBBKKKKKK....",
    "......KKKKKKKKKKBBBBBBBBBBBKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "...............KKKKKKKKKKKKK..............."
  ] };

  const lid = { x: -16, y: -22, rows: [
    "............AAAAAAAAA............",
    "......AAACCBBBBBBBBBBBAAAAA......",
    "...ACCBBBBBWWWCCCCCCCCBBBBBAAA...",
    "..CCBBCCCCCSAAAAAAAAASCCCAABBAA..",
    ".CCBCCSSAAAAAAAAAAAAAAAAASSAABAA.",
    "SSBCSSSAAAAAAAAAAAAAAAAAAASSSABSS",
    ".SSBCCSSAAAAAAAAAAAAAAAAASSAABSS.",
    "..SSBBAAACCSAAAAAAAAASAAAAABBSS..",
    ".....SBBBBBSAAAAAAAAASBBBBBS.....",
    "...........BBBBBBBBBBB..........."
  ] };

  const ringPull = { x: -8, y: -10, rows: [
    ".....KKKKK......",
    "...KKKKKKKKK....",
    "..KKKKWWWKKKK...",
    ".KKKWWWWWWWKKK..",
    "KKKWWWBBBWWWKKK.",
    "KKWWWBBKKKWWWKKK",
    "KKWWBBKKKKKWWBKK",
    "KKWWWKKKKKWWWBKK",
    "KKKWWWWWWWWWBBKK",
    ".KKKWWBBBBBBBKKK",
    "..KKKBBBBBBBKKK.",
    "...KKKBBBBBKKK..",
    "....KKKKKKKKK...",
    ".....KKKKKKK...."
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
    const lift = pulse(t, 7, 20, 25, 39);
    const flip = pulse(t, 3, 14, 28, 44);
    paint(tin);
    stretch(lid, 0, -21, 1, 1 - .46 * lift);
    stretch(ringPull, 0, 1, 1, .62 + .41 * flip, 0, -16 - Math.round(3 * lift));
    return canvas;
  };
})();
return foodcan_16bit;
},
function(){
const sprayer_16bit = (() => {
  // 霧吹き　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", Z: "#008c9a",
    X: "#1adac3", z: "#9effe4", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const container = { x: -24, y: -25, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "......KKKKaaaaaaaaaaaaaaaaaaaaaKKKKKKKKK...",
    ".....KKKKabdnnnnnnnndddddddddccaKKKKKKKKK..",
    "....KKKabccdnnnnnnnndddddddddcccaabbbbaKKK.",
    "....KKabcccddddddddddddddddddcccadddnnnaKKK",
    "....KKabccccccccccccccccccccccccacccccaaaKK",
    "....KKaaccccccccccccccccccccccccacccccaWaKK",
    "....KKKaccccccccccccccccccccccccacccccaWaKK",
    ".....KKabbbbbbbbbccccccccccccccbacccccaaaKK",
    ".....KKaaaaaaaaabbbbbbcccccbbbbbabcccbaaaKK",
    ".....KKaaaaaaaabbbbbbbbbbbbbbbbbaabbbbaaKKK",
    ".....KKKKKKKKKabbbbbbbbbbbbbbbaaaaaaaaaKKK.",
    "......KKKKKKKKbbbbbbbbbbbbbaaaaaKKKKKKKKK..",
    "...........KKabbbbbbbbbbbaaaaaKKKKKKKKKK...",
    "...........KKaaaaaaaaaaaaaaaaKKKK..........",
    "...........KKacaaaaaaaaaaacbaKK............",
    "...........KKacccccccccccccbaKK............",
    "...........KKabcccccccccccbbaKK............",
    "...........KKaabbbbbbbbbbbbaaKK............",
    "...........KKKaaaaaaaaaaaaaaKKK............",
    "...........KKBAnnnnSCnnnnnAABKK............",
    "...........KKBWWnnnSCnnnnnAABKK............",
    "..........KKKBWWnnnSCnnnnnAABKK............",
    "..........KKBBWWnnnSCnnnnnABKKK............",
    "..........KKBBWWnnnSCnnnnAABKK.............",
    "..........KKBBAnnnnSCnnnnAABKKK............",
    ".........KKKBAAnnnnSCnnnnAAABKKK...........",
    ".........KKBBAnnnnSCSnnnnnAAABKKK..........",
    "........KKKBAAnnnnSCnnnnnnnAABBKKK.........",
    ".......KKKBBAnnnnnSCnnnnnnnnAABBKK.........",
    "......KKKBBAnnnnnnSCnnnnnnnnnAABKKK........",
    ".....KKKBBAnWWnnnnSCnnnnnnnnnAAABKKK.......",
    ".....KKBBAAWWWnnnnSCnnnnnnnnnnAABBKKK......",
    "....KKKBAAWWWnnnnnSCnnnnnnnnnnnAABBKK......",
    "...KKKBBAnWWnnnnnnSCnnnnnnnnnnnnAABKKK.....",
    "..KKKBBAnWWWnnnnnnSCnnnnnnnnnnnnAABBKK.....",
    ".KKKBBAAWWWnnnnnnnSCnnnnnnnnnnnnnAABKKK....",
    ".KKBBAAnWWZZXXXXnnSCnnnnnnnnnnnZZZZBBKK....",
    ".KKBAZZZXXXXXXXXXXSCXXnnZZZZZXXXXXZBBKKK...",
    ".KKBAXWWXXXXXXXXXSCSXXXXXXXXXXXXXXZABBKK...",
    ".KKBAXWWXXXXXXXXXSCXXXXXXXXXXWXXXXZABBKK...",
    "KKKBAXWWXXXXXXXXXSCXXXXXXXXXWWWXXXZZBBKK...",
    "KKBBZXWWXXXXXXXXXSCXXXXXXXXXXWXXXZZZBBKK...",
    "KKBBZXXXXXXXXXXXXSCXXXXXXXXXXXXXXZZZBBKK...",
    "KKBBZXXXXzzzXXXXXSCXXXXXXXXXXXXXXZZZBBKK...",
    "KKBBZZXXXzzzXXXXXSCXXXXXXXXXXXXXXZZZBBKK...",
    "KKBBAZZZXXXXXXXXXSSXXXXXXXXXXXXZZZZABBKK...",
    "KKKBBACCCZZZZZZZZZZZZZZZZZZZZZZZZZABBBKK...",
    ".KKKBBAAZCCCZZZZZZZZZZZZZZZZZZZZZABBBKKK...",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const trigger = { x: -1, y: -15, rows: [
    "......KK.......",
    "...KKKQQK......",
    ".KKQQQQQK......",
    "KQZZZZZQK......",
    "KQZZZZZQQK.....",
    ".KQZXXZQQK.....",
    ".KQZXXZZQK.....",
    ".KQQXXXZQK.....",
    ".KQQZXXZQQK....",
    "..KQQXXXZQQK...",
    "..KQQZXXZZQQK..",
    "...KQQXXZZZQK..",
    "....KQQZZZZQQK.",
    ".....KQQZZZZQQK",
    "......KQQZZZZQK",
    ".......KQQQQQQK",
    "........KKKQQQK",
    "...........KKK."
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
    const t = frame % 42;
    const squeeze = pulse(t, 6, 14, 18, 28);
    paint(container);
    tilt(trigger, 2, -11, .46 * squeeze);
    for (let x = -15; x < 8; x++) {
      const y = 14 + Math.round(Math.cos((x + t) / 4) * (1 + squeeze));
      if (x === -6 || x === -5) continue;
      for (let h = 12; h <= 16; h++) dot(x, h, h < y ? "n" : h === y ? "z" : "X");
    }
    for (let i = 0; i < 7; i++) {
      const u = t - 10 - i;
      if (u < 0 || u > 8) continue;
      const x = 20 + Math.round(1.21 * u);
      const y = -17 + Math.round(((i * 5) % 7 - 3) * (.45 + u / 5));
      disk(x, y, u < 6 ? 1 : 0, "c");
      dot(x, y, "n");
    }
    return canvas;
  };
})();
return sprayer_16bit;
},
function(){
const bathroomscale_16bit = (() => {
  // 体重計　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", E: "#bd1734",
    R: "#f33743", Q: "#104a64", Z: "#008c9a", X: "#1adac3",
    z: "#9effe4"
  };

  const base = { x: -26, y: -21, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKKK.....",
    ".....KKACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAKKK....",
    "....KKKCCWWWWWWWWWWWWBBBBBBBBBBBWWWWWWWWWWWWCCAKK....",
    "...KKKCCWWWWWWWWWBBBBBBAAAAAAABBBBBBWWWWWWWWWCCKKK...",
    "..KKKCCWWWWWWWWWBBAAAAABWWBWWBAAAAABBWWWWWWWWWCCKKK..",
    "..KKCCWWWWWWWWWBBAAAWWWWBWBWWBWWWWAABBWWWWWWWWWCCKK..",
    ".KKKCWWWWWWWWWBBAAWWWBWWBWBWBWWBWWWAABBWWWWWWWWWCKKK.",
    "KKKBCWWWWWWWWWWBBWWBWWBWWWWWWWBWWBWWABWWWWWWWWWWCBKKK",
    "KKDSCWCWWWWWWWWBBAWWBWWWWWWWWWWWWBWABBWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWWWWWWBBWWBWWWWWWWWWWWBWWABWWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWWWWWWBBAWWWWWWWWWWWWWWWABBWWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWWWWWWWBBAWWWWWWWWWWWWWAABWWWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWWWWWWWBBAWWWWWWWWWWWWWABBWWWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWWWWWWWWBBAWWWWWWWWWWWAABWWWWWWWWWWWCWCBDKK",
    "KKDSCWCWWWWZZZZZWWBBAAAAAAAAAAAAABBWWZZZZZWWWWCWCBDKK",
    "KKDSCWCWWWZzzzzzZWWBBBBBBBBBBBBBBBWWZzzzzzZWWWCWCBDKK",
    "KKDACWCWWZXXXXXXZZWWWWWWWWWWWWWWWWWZXXXXXXZZWWCWCADKK",
    "KKDACWCWQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQWCWCADKK",
    "KKDACWCWQXZZZZZZZZQWWWWWWWWWWWWWWWQXZZZZZZZZQWCWCADKK",
    "KKDACWCWQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQWCWCADKK",
    "KKDACWCWQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQWCWCADKK",
    "KKDACWCWQXZZZZZZZZQWWWWWWWWWWWWWWWQXZZZZZZZZQWCWCADKK",
    "KKDACWCWQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQWCWCADKK",
    "KKDACWCWQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQWCWCADKK",
    "KKAACWCCQXZZZZZZZZQWWWWWWWWWWWWWWWQXZZZZZZZZQCCWCAAKK",
    "KKAACWCCQXXXXXXXXZQWWWWWWWWWWWWWWWQXXXXXXXXZQCCWCAAKK",
    "KKAACWWCQZXXXXXXZZQWWWWWWWWWWWWWWWQZXXXXXXZZQCWWCAAKK",
    "KKAACCWWCQZXXXXZZQWWWWWWWWWWWWWWWWWQZXXXXZZQCWWCCAAKK",
    "KKDACCCWWCQZZZZZQWWWWWWWWWWWWWWWWWWWQZZZZZQCWWCCCADKK",
    "KKDAACCCWWCQQQQQCCCCCCCCCCCCCCCCCCCCCQQQQQCWWCCCAADKK",
    "KKDSAACCCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWCCCAABDKK",
    "KKDBAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAABDKK",
    "KKKDBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABDKKK",
    ".KKKDBSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBBDKKK.",
    "..KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK..",
    "...KKKDBSSWWWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK...",
    "....KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const axle = { x: -2, y: -8, rows: [
    "..K..",
    ".KRK.",
    "KRRRK",
    ".KRK.",
    "..K.."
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
    const t = frame % 52;
    const press = pulse(t, 4, 15, 25, 36);
    const y = Math.round(press * 2);
    paint(base, 0, y);
    const a = -.76 + 1.32 * press + .23 * pulse(t, 13, 16, 17, 22);
    const x = Math.round(9 * Math.sin(a));
    const v = y - 6 - Math.round(9 * Math.cos(a));
    stroke(0, -6 + y, x, v, 2, "E");
    stroke(0, -6 + y, x, v, 1, "R");
    paint(axle, 0, y);
    return canvas;
  };
})();
return bathroomscale_16bit;
},
function(){
const plunger_16bit = (() => {
  // ラバーカップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", M: "#861736", E: "#ba1e39",
    R: "#d93144", P: "#f87f86", H: "#7e3823", J: "#ab4e27",
    O: "#cd702f", I: "#ffd588"
  };

  const shaft = { x: -5, y: -27, rows: [
    "...KKKKK...",
    "..KKKKKKK..",
    ".KKKJJJKKK.",
    "KKKJIIIJKKK",
    "KKHOOOOJHKK",
    "KKHOOOOJHKK",
    "KKHIOOOJHKK",
    "KKHIOOOJHKK",
    "KKHIOOOJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHIOOJJHKK",
    "KKHOOOJJHKK",
    "KKHOOOJJHKK",
    "KKHOOOJJHKK",
    "KKHOOOJJHKK",
    "KKHOOOJJHKK",
    "KKHOOOJJHKK",
    "KKHJOOJJHKK",
    "KKKHJJJJKKK",
    ".KKKHHHKKK.",
    "..KKKKKKK..",
    "...KKKKK..."
  ] };

  const cup = { x: -20, y: -5, rows: [
    "...............KKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKK..............",
    ".............KKKEEEEEEEEEKKK.............",
    "............KKKEWWPPPPPPPEKKK............",
    "............KKMRWWRRRRRRREMKK............",
    "............KKMRWWRRRRRRREMKK............",
    "...........KKKMERRRRRRRREEMKKK...........",
    ".........KKKKRMMEEEEEEEEEMMKKKK..........",
    "........KKKKRMMMMMMMMMMMMMMMEKKKK........",
    ".......KKKRPPPMMMMMMMMMMMMMRREKKKK.......",
    "......KKKRPPPPWMMMMMMMMMMMRRRREEKKK......",
    "......KKRPPPPWWWPPMMMMMRRRRRRRREEKK......",
    ".....KKKRPPPWWWPRRRPPPRRRRRRRREEEKKK.....",
    ".....KKRPPPWWWRRRRRRRRPRRRRRRREEEEKK.....",
    "....KKKRPPPWWRRRRRRRRRRRRRRRRREEEEKKK....",
    "....KKRRPPPPRRRRRRRRRRRRRRRRRREEEEEKK....",
    "....KKRRRPPRRRRRRRRRRRRRRRRRRRREEEEKK....",
    "....KKRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK....",
    "...KKKRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK...",
    "..KKKRRRRRRRRRRRRRRRRRRRRRRRRRREREEEKKK..",
    ".KKKRRRRRRRRRRRRRRRRRRRRRRRRRREEEERRRKKK.",
    "KKKRRREEERRRRRRRRRRRRRRRRRRREEEEEEERRRKKK",
    "KKRRPPPEEEEEEERRRRRRRRREEEEEEEEEEERRRRRKK",
    "KKKRPPPPPPPEEEEEEEEEEEEEEEEEEEEERRRRRRKKK",
    "KKEERRPPPPPPPRREEEEEEEEEEERRRRRRRRRRREEKK",
    "KKEEEEEERRPPPRRRRRRRRRRRRRRRRRRRREEEEEEKK",
    "KKMEEEEEEEEEEEERRRRRRRRRRREEEEEEEEEEEEMKK",
    "KKKMEEEEEEEEEMMMMMMMMMMMMMMMMMMMEEEEEMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const push = pulse(t, 3, 14, 17, 23) - .23 * pulse(t, 22, 25, 26, 32);
    paint(shaft, 0, Math.round(push * 10));
    stretch(cup, 0, 25, 1 + .19 * push, 1 - .36 * push);
    return canvas;
  };
})();
return plunger_16bit;
},
function(){
const cottonswab_16bit = (() => {
  // 綿棒　12fps・46コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#829abf", A: "#afc6e8",
    C: "#dbeaff", W: "#ffffff", n: "#a6f2ff"
  };

  const rod = { x: -19, y: -19, rows: [
    "................................KKK....",
    "...............................KKKKK...",
    "..............................KKKBKKK..",
    ".............................KKKBBBKKK.",
    "............................KKKBnnnBKKK",
    "...........................KKKBnnnnBBKK",
    "..........................KKKBnnnnABKKK",
    ".........................KKKBnnnnABKKK.",
    "........................KKKBnnnnABKKK..",
    ".......................KKKBnnnnABKKK...",
    "......................KKKBnnWnABKKK....",
    ".....................KKKBnnWnABKKK.....",
    "....................KKKBnnWnABKKK......",
    "...................KKKBnnWnABKKK.......",
    "..................KKKBnnWnABKKK........",
    ".................KKKBnnWnABKKK.........",
    "................KKKBnnWnABKKK..........",
    "................KKBnnWnABKKK...........",
    "...............KKKnnWnABKKK............",
    "..............KKKnnWnABKKK.............",
    ".............KKKnnWnABKKK..............",
    "............KKKnnWnABKKK...............",
    "...........KKKnnWnAKKKK................",
    "..........KKKnnWnAKKKK.................",
    ".........KKKnnWnAKKK...................",
    "........KKKnnWnAKKK....................",
    ".......KKKnnWnAKKK.....................",
    "......KKKnnWnAKKK......................",
    ".....KKKnnWnAKKK.......................",
    "....KKKnnWnAKKK........................",
    "...KKKnnnnAKKK.........................",
    "..KKKnnnnAKKK..........................",
    ".KKKnnnnAKKK...........................",
    "KKKBnnnAKKK............................",
    "KKBBnnAKKK.............................",
    "KKKBBBKKK..............................",
    ".KKKBKKK...............................",
    "..KKKKK................................",
    "...KKK................................."
  ] };

  const swab = { x: 2, y: -26, rows: [
    "...............KKKK.....",
    "............KKKKKKKKK...",
    "...........KKKKKSSKKKK..",
    "..........KKKSCCCCASKKK.",
    "........KKKKACCCWWCASKK.",
    ".......KKKKACWWWWWWASKKK",
    "......KKKSCCWWWWWWWCASKK",
    ".....KKKACWWWWWWWWCAASKK",
    "....KKKACWWWWWWWWCCAASKK",
    "....KKACWWWWWWWWCCAASSKK",
    "...KKKACWWWWWWWCCCAASKKK",
    "..KKKACWWWWWWWCCCAASSKK.",
    ".KKKSCCWWWWWCCCCAASSKKK.",
    ".KKSACWWCCCCCCAAASSKKK..",
    "KKKSCCCCCCCCCAASSSKKK...",
    "KKSAACCCCCCCAASSKKKK....",
    "KKKSACCACCAAASSKKKK.....",
    ".KKKAAAAAAASSSKKK.......",
    "..KKSAAAASSSKKKK........",
    "..KKKSSSSSKKKKK.........",
    "...KKKKKKKKKK...........",
    "....KKKKKKK............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 33, 1, 1);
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
    const t = frame % 46;
    const pressure = pulse(t, 6, 17, 20, 31);
    const bow = Math.round(pressure * 2);
    bend(rod, (_, y) => pressure * 2.5 * Math.max(0, 1 - Math.abs(y) / 12));
    tilt(swab, 0, 0, Math.PI);
    stretch(swab, 6, -7, 1 - .1 * pressure, 1 - .16 * pressure, -bow, bow);
    return canvas;
  };
})();
return cottonswab_16bit;
},
function(){
const electricshaver_16bit = (() => {
  // 電気シェーバー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Z: "#008c9a",
    X: "#1adac3", a: "#15295e", b: "#1552af", c: "#148cef",
    d: "#4dcfff", n: "#a6f2ff"
  };

  const grip = { x: -15, y: -13, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDSSSSKK",
    "KKSSSSBBBBBBBBBBBBBBBBBBBSSSSKK",
    "KKSSSSBBBBBBBBBBBBBBBBBBBSSSSKK",
    "KKSSSSDBBBBBBBBBBBBBBBBBSSSSDKK",
    "KKDSSSDBBBBBBBBBBBBBBBBBSSSSDKK",
    "KKDSSSDBBBBBBBBBBBBBBBBSSSSSDKK",
    "KKDSSSSBBBBBBBBBBBBBBBBSSSSDDKK",
    "KKKSSSSDBBBBBBBBBBBBBBSSSSSDKKK",
    ".KKDSSSSBBBBBBKKKBBBBBSSSSBDKK.",
    ".KKKSSSSBBBBKKcccKKBBBSSSBBKKK.",
    "..KKDSSSBBBKKnnnccKKBBSSSBDKK..",
    "..KKKSSSSBBKnddnnccKBBSSBBKKK..",
    "...KKDSSSBKacnnncccaKBSBBDKK...",
    "...KKKSSSBKacccccccaKBSBDKKK...",
    "....KKBSSBKaacccccaaKBDBDKK....",
    "....KKBSSBBKaacccaaKBBBBDKK....",
    "....KKBSSSBKKaaaaaKKBBBBDKK....",
    "....KKBSSSBBKKaaaKKBBBBBDKK....",
    "....KKBSSSBBBBKKKBBBBBBBDKK....",
    "....KKBSSSBBBBBBBBBBBBBBDKK....",
    "....KKBSSSBBBBBBBBBBBBBBDKK....",
    "....KKDBSBBBBKKKKKBBBBBBDKK....",
    "....KKDBSBBBKZZZZZKBBBBBDKK....",
    "....KKKBSBBBBKKKKKBBBBBDKKK....",
    ".....KKBSBDBBBBBBBBBBBBDKK.....",
    ".....KKBSBDDDDDDDDDDDBBDKK.....",
    ".....KKBSBDDDDDDDDDDDBBDKK.....",
    ".....KKBSBDBBBBBBBBBBBBDKK.....",
    ".....KKBBBSSSSSSSSSSSBBDKK.....",
    ".....KKBBBDDDDDDDDDBBBBDKK.....",
    ".....KKDBBDDDDDDDDDBBBBDKK.....",
    ".....KKDBBDAADDDDDDBBBBDKK.....",
    ".....KKKDBBAADDDDDDBBBDKKK.....",
    "......KKDBBBDDDDDDDBBDDKK......",
    "......KKKDBBDDDDDDDBDDKKK......",
    ".......KKDDDBDDDDDDDDDKK.......",
    ".......KKKDDDDDDDDDDDKKK.......",
    "........KKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKK........."
  ] };

  const foil = { x: -19, y: -26, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "..KKKSWWWWWWWWWWWCCCCCCCCCCCCCCCCSKKK..",
    ".KKKSAAABBABBABBABBABBABBABBABBAASSKKK.",
    "KKKKBKAAAAAAAAAAAAAAAAAAAAAAAAAAAKBKKKK",
    "KKKWWWKCCCBBCBBCBBCBBCBBCBBCBBCBBWWWKKK",
    "KKKSSBKCCCCCCCCCCCCCCCCCCCCCCCCCKSSBKKK",
    "KKKSSBKCCBBCBBCBBCBBCBBCBBCBBCBBKSSBKKK",
    "KKKSSBKCCCCCCCCCCCCCCCCCCCCCCCCCKSSBKKK",
    "KKKSSBKBBBBBBBBBBBBBBBBBBBBBBBBBKSSBKKK",
    "KKKBBBKCCCCCCCCCCAAAAAAAAAAAAAAAKBBBKKK",
    "KKKKBKKSSSSSSSSSSSSSSSSSSSSSSSSSKKBKKKK",
    "KKKKKKSDDDDDDDDDDDDDDDDDDDDDDDDDBKKKKKK",
    ".KKKKDBDDDDDDDDDDDDDDDDDDDDDDDDDBDKKKK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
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
    const on = t >= 7 && t < 35;
    const press = pulse(t, 2, 6, 8, 13) + pulse(t, 30, 34, 36, 40);
    paint(grip);
    if (on) {
      span(-2, 11, 5, "X");
      dot(0, 11, "W");
    }
    disk(0, 3, 3, press > .5 ? "b" : "c");
    span(-1, 1 + Math.round(press), 3, "d");
    const x = on ? [0, 1, 0, -1][t % 4] : 0;
    paint(foil, x);
    return canvas;
  };
})();
return electricshaver_16bit;
}
]);
