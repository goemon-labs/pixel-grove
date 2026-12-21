window.pixelBatch("1561-16bit",[
function(){
const orangutan_16bit = (() => {
  // オランウータン　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#432636", W: "#fffef6", j: "#341d22",
    H: "#813624", J: "#b54b20", O: "#ea6a22", T: "#ff9343",
    I: "#ffc46c", k: "#784838", y: "#a06851", w: "#ca8961"
  };

  const hind = { x: 0, y: 11, rows: [
    "..................KKKKK........................",
    "............KKKKKKKKKKKK.......................",
    "........KKKKKKKKKKKHHHKKK......................",
    ".......KKKKKKHHHHHHHHHHKKKK....................",
    "......KKKHHHHHHHHHHHHHHHKKKK...................",
    ".....KKKHHHHJJJJOOOOHHHHHHKKK..................",
    "....KKKHHHJOOOOOOOOJHHHHHHHKKK.................",
    "...KKKHHJOOOOOOOOOOJHHHHHHHHKKK................",
    "..KKKHJOOOOOOOOOOOJJHHHHHHHHHKK................",
    "..KKHJJOOOOOOOOOOJJHHHHHHHHHHKK................",
    ".KKKHJOOOOOOOOOOJJJHHHHHHHHHHKKK...............",
    ".KKHJJOOOOOOOOOOJJJHHHHHHHHHHHKK...............",
    ".KKHJOOOOOOOOOOJJJJHHHHHHHHHHHKKK..............",
    "KKKHJOOOOOJJJJJJJJJHHHHHHHHHHHHKKKK............",
    "KKHJJJJJJJJJJJJJJJJHHHHHHHHHHHHHKKKK...........",
    "KKHJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHHKKK..........",
    "KKKHHHHHHHHHJJJJJJHHHHHHHHHHHHHHHHHKKK.........",
    ".KKHJOOHHHHHHJJJJJHHHHHHHHHHHHHHJHHHKK.........",
    ".KKHJOOHHHHHHHJJJJHHHHHHHHHHHHHHJJHHKKK........",
    ".KKHJOOJHHHHHHJJJJHHHHHHHHHHHHHHJJJHHKK........",
    "KKKHJOOOJJHHHHHHHHHHHHHHHHHHHHHHJJJJHKK........",
    "KKHHJJOOJJJHHHHHHHHHHHHHHHHHHHHHJJJJHKK........",
    "KKHHJJOOJJJHHHHHHHHHHHHHHHHHHHHHJJJJHKKK.......",
    "KKHHJJOOJJJHHHHHHHHHHHHHHHHHHHHJJJJJHHKK.......",
    "KKHHHJJJJJJHHHHHHHHHHHHHHHHHHHHJJJJJJHKK.......",
    "KKKHHJJJJJJJHHHHHHJJHHHHHHHHHHHHJJJJJHKK.......",
    ".KKHHHJJJJJJHHHHHJJJJHHHHHKHHHHHJJJJJHKKK......",
    ".KKKHHJJJJJJHHHHHJJJJJJHHHKKHHHHHJJJJHHKKKKK...",
    "..KKKHHJjjjjjjjjHHJJJJJHHHKKHHHHHJJHHHHHKKKKK..",
    "...KKHHjjyyyyyyjjHJJJJHHHHKKKHHHHHHHjjjjjjjKKK.",
    "...KKKjjjyyyyyyjjjHJHHHHHHKKKKHHHHHjkkkkkkkjKKK",
    "....KKjjjjjjDjjjjjHHjjjjjjjjKKKHHHjjkkjkkjkjjKK",
    "....KKKjjjjjDjjjjHHjyyyyjjjjjKKHHHjjjjjjjjjjjKK",
    ".....KKKjjjjDjjjHHjjyyyyjjjjjjKKHHHjjjjjjjjjKKK",
    "......KKKKKKKKKKKHHjjjjjjjjjjHKKKHHHjjjjjjjHKK.",
    ".......KKKKKKKKKKKKHjjjjjjjjHKKKKKKKKKKKKKKKKK.",
    "................KKKKKKKKKKKKKKK.KKKKKKKKKKKKK..",
    "..................KKKKKKKKKKKK................."
  ] };

  const shoulder = { x: 8, y: 11, rows: [
    "...........KKKKKK......",
    ".......KKKKKKKKKKK.....",
    "......KKKKKKHHHHKKK....",
    ".....KKKHHHHHHHHHKKK...",
    ".....KKHHHHJHHHHHHKKK..",
    "....KKKHOOJJJJHHHHHKK..",
    "...KKKHOOOOOOJJHHHHKKK.",
    "...KKJJOOOOOOOJJJHHHKKK",
    "...KKJOOOTTOOOOOJJHHHKK",
    "..KKKOOOTTTOOOOOOJHHHKK",
    "..KKHOOTTTOOOOOOJJHHKKK",
    "..KKHJTTTOOOOOJJJHHHKK.",
    ".KKKHJTTOOOOOOJJJHHHKK.",
    ".KKHHJOOOOOOOOJJJHHKKK.",
    "KKKHHJOOOOOOOOJJJHHKK..",
    "KKHHHJOTOOOOOJJJJHKKK..",
    "KKHHHJOTOOOOOJJHHHKK...",
    "KKKHHJOOTOOOOJJHHHKK...",
    ".KKHHJJOTOOJOJJOHHKKK..",
    ".KKKHJJOTOOJJJHOHHHKK..",
    "..KKHHJOOOJJJJHOHHHKK..",
    ".KKKKHJOOOJJJJHOJHHKK..",
    ".KKHHHJOTOJJJJJOJHHKK..",
    ".KKKHHJJOTJJJJJHJKKKK..",
    "..KKKHJJOTJJJHHJHKKK...",
    "...KKHHHOOOJJHHJHKK....",
    "...KKKHHJOOJJHHJKKK....",
    "....KKHHHOOJJHHHKK.....",
    "....KKKHHJJJJHHHKK.....",
    ".....KKHHHHHHHHHKK.....",
    ".....KKKHHHHHHHHKK.....",
    "......KKHHHHKKKKKK.....",
    "......KKKKKKKKKKK......",
    ".......KKKKKK.........."
  ] };

  const knuckles = { x: 15, y: 38, rows: [
    "....KKKKKKK....",
    "...KjjjjjjjK...",
    "..KjjkkkkkkjK..",
    ".KjjwwwwkkkkjK.",
    "KjjkkkkkkkkkkjK",
    "KjjkkDkkkDkkkjK",
    "KjjjkDkkkDkkjjK",
    ".KjjjDkkkDkjjK.",
    "..KjjDjjjDjjK..",
    "...KjjjjjjjK...",
    "....KKKKKKK...."
  ] };

  const mane = { x: 11, y: -3, rows: [
    ".................KKKK..................",
    "................KKKKKKKK...............",
    "............KKKKKKHHKKKKKKK............",
    "..........KKKKKKKJJJJJHKKKKKK..........",
    ".........KKKKJJJJJJJOJJJJJKKKKKK.......",
    "........KKKJJJJJJJJJJOOJJJJJKKKKK......",
    ".......KKKJJJJJJJJOOOOOOJJJJJHHKKK.....",
    "......KKKJJJJOOOOOTTTOOOOOJJJJHHKK.....",
    ".....KKKJJJJOOOTTTTTTTTTTOOTTOOHKKK....",
    "....KKKJJJJOOTTTIITTTTkkkkkTOOOOHKK....",
    "....KKJJJJOOTTIIIITjkkkkkkkkkjOOJKKK...",
    "...KKKJJJOOTIIIIITkkkkkkkkkkkkkOOHKK...",
    "...KKJJJOOOTIIITTkkkkkkkkkkkkDDDOJKK...",
    "...KKJJOOOOOTTTTkkkDkkkkkkkkkkkkkOKK...",
    "..KKKJJOOOOOOTTjkkkkkkkDkkkDDDDDDDKKK..",
    "..KKJJOHOOOjOHTjDkkkkDDDDkkDDDDDDDJKK..",
    "..KKJJOOOOjjjOTkDDDDDDDDDkDDDDDDDDDKK..",
    "..KKJOHOOjjjjjjDDDDDDDDDyyyyyDDDDDDKK..",
    "..KKJOHOOjjjjjjDDDDDDjyywwwwwyyjDDDKK..",
    ".KKKOOHHOjjjjjjDDDDDywwwwjjjwwwwyDjKK..",
    ".KKHOOOHOOjjjHOjDDDywwwjjkkkkjwwwyKKK..",
    "KKKHOOOHTOOjHHOjDDjwwwjjKKjjKKjwwwjKK..",
    "KKHHOOOOOTHHHOOjjDywwwwjKKjjKKwwwwyKKK.",
    "KKKKOOOOOTHHOOOOjjywwwwwwjjjwwwwwwyjKK.",
    ".KKKOOOOOOTOOOOOOjyywwwwwwwwwwwwwyyjKKK",
    ".KKKOOOOOOTOOOOOOjjyywwjwwwwwwjwyyjjHKK",
    ".KKOOOOOOOOOOOOOOOjyyyyyjjjjjjyyyyjKKKK",
    ".KKOHHKOOOOJOOOOOOjjyyyyyyyyyyyyyjjKKK.",
    ".KKKKKKOOOOOJOOOOOOjjjyyyyyyyyyjjjKKK..",
    "..KKKKKOKKKOJOOJOOOJjjjjyyyyyjjjjKKK...",
    ".....KKKKKKKHJOJJOOHHjjjjjjjjjjjKKK....",
    "......KKK.KKKKHHHJOOJHHHjjjjjHHHKK.....",
    "...........KKKKKKHHHHHHHHHHHHHKKKK.....",
    ".............KKKKKKKKHHHHHKKKKKKK......",
    "................KKKKKKKKKKKKKKK........",
    "....................KKKKKKK............"
  ] };

  const eyes = { x: 28, y: 12, rows: [
    ".KKKK.......KKK.",
    "KKKWWK.....KKWWK",
    "KKKWWK.....KKWWK",
    "KKKKKK.....KKKKK",
    "KJJJJK.....KJJJK",
    ".KKKK.......KKK."
  ] };

  const rest = { x: 28, y: 14, rows: [
    "...........K...K",
    "KK..KK......KKK.",
    "KKKK............",
    ".KKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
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
    const t = frame % 64;
    const breathe = Math.sin(t * Math.PI / 32);
    const dy = Math.round(breathe);
    paint(hind);
    stretch(shoulder, 19, 41, 1, 1 - .07 * breathe);
    paint(knuckles);
    paint(mane, 0, dy);
    paint(t >= 29 && t <= 31 ? rest : eyes, 0, dy);
    return canvas;
  };
})();
return orangutan_16bit;
},
function(){
const quail_16bit = (() => {
  // ウズラ　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", H: "#5c3121", J: "#905428",
    T: "#bf8144", I: "#f3cc86", F: "#fff3cd", r: "#bc6655",
    s: "#fa9376", y: "#965739", w: "#da9752"
  };

  const body = { x: -2, y: 7, rows: [
    ".....................KKKKKKKKK.................",
    ".................KKKKKKKKKKKKKKKKK.............",
    "...............KKKKKKKyyyyyyyKKKKKKK...........",
    ".............KKKKKyyyyyyyyyyyyyyyKKKKK.........",
    "...........KKKKKyyyyyyyyyyyyyyyyyyyKKKK........",
    "..........KKKKyyyyyyyyyywwwwwwwyyyyyyKKKK......",
    ".........KKKHyyyHHHHHHHHHHwwwIIIIIwyyyKKKK.....",
    "........KKKyyyHHHHHHHHHHHHHHIIIIIIIIIIyyKKK....",
    ".......KKKyyHHHHHHJJJTTHHHHHHIIIIIIIIIIyyKK....",
    ".KKKKKKKKHHHHHHJJTIITTTTTJJJHHIIIIIIFFFFFKKK...",
    "KKKKKKKKHHHHJJTTIIIITTTTHHTJJHHHFFFFFFFFFFKKK..",
    "KKHHHHHHHHJJJTTIIIITTTHHHHJJJHHHHFFFFFFFFFIKK..",
    "KKHTTTHHHHJJTTIIITTTTHIHHTJJJJHHHFFFFFFFFFFKKK.",
    "KKKTTTHHHJJJIIIITTTHIIHTTJJJJJHHHFFFFFFFFFFIKK.",
    ".KKHHHHHHJJIIIITTHHIHHTTTJJHHJJHHFFFFFFFFFFFKKK",
    ".KKHHHHHJIIIITTTHIIHTTTTJHHHHJHHFFFFFFFFFFFFIKK",
    ".KKKHHHHIIIITTHHIHTTTTJJHHIHJHHHFFFFFFFFHFFFFKK",
    "..KKKHHJIIJTTHIIHTTTJJHHIIJJHHHHFFFFJJFFHFFFFKK",
    "..KKKHHJJJJJJIHTTTJJJHHIHJJHHHHHFFFFJJFHFFFFIKK",
    "..KKHHJJJJJJJJJJJJJHHIIJJJHHHHFFHFFFJJFFFFFFIKK",
    "..KKKHHHJJJJIJJJJJHIIHJJHHHHHFFFHFFFJJFFFFFFKKK",
    "...KKKHHHHIIJJJJJJIHJHHHHHTFFFFFFFFFFFFFFFFFKK.",
    "....KKHHHHHHHHHJJJHHHHHHTTFFFFFFFFFJFFFFFFFKKK.",
    "....KKKHHHyHHHHHHHHHHHHTIIIFFFTFFFFJFFFFFFFKK..",
    ".....KKKHHyyyyHHHHwwwIIIIIIIFFTFFFFFFFFFFFKKK..",
    "......KKKHHyyyywwwwwwwIIIIIIIIFFFFFFFFFFFKKK...",
    ".......KKKHHHyyyywwwwwwwIIIIIIIFFFFFFFFKKKK....",
    "........KKKHHHyyyywwwwwwwIIIIIIIIIIIIIKKKK.....",
    ".........KKKHHHHyyyywwwwwwwwwIIIIIwHHKKK.......",
    "..........KKKKHHHHyyyyyywwwwwwwyyHHKKKK........",
    "...........KKKKKKHHHHHyyyyyyyHHHsKKKKK.........",
    ".............KKKKKKrrHHHHHHHKKKssKKK...........",
    "................KKKrrKKKKKKKKKKssKKKKKKK.......",
    ".................KKssKKKKKKKKKKssKKKKKKKK......",
    "...............KKKKssKKssKKKsssssssssssKK......",
    "..............KKKKKssssKKKKKsssssssssssKK......",
    "..............KKsssssssssssKKKKKKKKKKKKKK......",
    "..............KKsssssssssssKKKKKKKKKKKKK.......",
    "..............KKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKKKKKK..................."
  ] };

  const head = { x: 17, y: -2, rows: [
    "............KKKKKKKK...............",
    "........KKKKKKKKKKKKKKKK...........",
    "......KKKKKKKyHHHHHKKKKKK..........",
    ".....KKKKyHHHJJJJHHHHHHKKK.........",
    "....KKKyHHJJJJJJJJJJJHHHKKK........",
    "...KKKyHJJJIIJJJJJJJIIIHHKKK.......",
    "..KKKyHJJIIIIJJJIIIIJJJJHHKKK......",
    ".KKKyHJIIIIIJJJHHHHHHHHHHHHKKK.....",
    ".KKyHHJIIIJJJHHHHHIIIIIHHHHyKK.....",
    ".KKHHJJJJJJHHHIIIIIIIIIIIIIIKK.....",
    "KKKHJJJJHHHIIIIIIIIIIHHHIIHHKKK....",
    "KKyJJHHHHIIIIIIIIHHHHHHHHHHHTKK....",
    "KKHHHHHIIIIIIIHHHHHHHHHHHHTHHKKKK..",
    "KKHHHIIIIIIIHHHHHHHHHHHHHHIIIHKKKK.",
    "KKHIIIIIIIHHHHHHHHHHHHHHHHTTTTTHKKK",
    "KKIIIIIIHHHHHHHHHHHHHHHHHHTTTHHHHKK",
    "KKKIIIHHHHHTTTTTTTHHHHHHHHHHHHHHHKK",
    ".KKHHHHHHTTTTTTTTFFFFFFHHHHHHHKKKKK",
    ".KKHHHHHTTTTTTTssssFFFHHHFFFKKKKKK.",
    ".KKKHHHHHHIFFFFFFFFFHHHHHFFFKKK....",
    "..KKHHHHIIIIFFFFFFHHHHHHFFFKKK.....",
    "..KKKHHHHIIIIFHHHHHHHHHFFFKKK......",
    "...KKKKKHHIIHHHHHHHHHFFFFKKK.......",
    "....KKKKKHHHIIIHHHHFFFIKKKK........",
    ".......KKKKKKHHIIIIIKKKKKK.........",
    "........KKKKKKKKKKKKKKKK...........",
    "............KKKKKKKKK.............."
  ] };

  const eye = { x: 35, y: 8, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };

  const blink = { x: 35, y: 10, rows: [
    ".....K",
    "KKK.K.",
    "KKKKK.",
    "..KKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const tuck = pulse(t, 5, 13, 18, 30);
    paint(body);
    const x = -Math.round(2 * tuck);
    const y = Math.round(3 * tuck);
    paint(head, x, y);
    paint(t === 15 || t === 16 ? blink : eye, x, y);
    return canvas;
  };
})();
return quail_16bit;
},
function(){
const vulture_16bit = (() => {
  // ハゲワシ　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#362637", B: "#5c5b7a", S: "#8496b8",
    C: "#dfeefa", W: "#fffef6", M: "#7a1536", P: "#cf6963",
    H: "#5b3128", J: "#864c31", O: "#e2841c", G: "#ffb735",
    Y: "#ffe673", I: "#ffda94", p: "#ff9290", u: "#ffcbaf"
  };

  const body = { x: -2, y: 16, rows: [
    ".....................KKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK..........",
    "..............KKKKKKKKHHHHHHKKKKKKK.........",
    ".............KKKKKHHDDDHHHHHHHHHHKKK........",
    ".............KKHHHDDDDDDDDHHHHHHHHKK........",
    "............KKKKDDDDDDDDDDDDHHHHHHKKK.......",
    "...........KKKDDDDDDHHHDDDDDDHHHHHHKKK......",
    "..........KKKDDDDJJOOJHHHHDDDHHHHHHHKKK.....",
    "..........KKDDDDJOOJJJJHHHDDDDHHHHHHHKK.....",
    ".........KKKDDHHJJJJJJJJHHHDDDHHHHJHHKKK....",
    "........KKKDDHHJJJJJJJJJJHHDDDHHHJJJHHKK....",
    "........KKDDDHJJJJJHJJJHHHHHDDHHJJJJJHKK....",
    ".......KKKDDHJJJJJHHHHHHHHHHDDHJJJJJJHKK....",
    ".......KKDDDHJJJJHHHHHHHHHHDDHJJJJJJJJKK....",
    "......KKKDDHJJJJHHHHHHHHHHHDDHJJJJJJJJKK....",
    ".....KKKKDDHHHHHHHHHHHDHBHDDDHJJJJJJJJKK....",
    "....KKKDDDHHHHHHHHHHHDDBHDDDDHJJJJJJJJKK....",
    "...KKKDDDDHHHHHHHBHHDDBDDDDDHHJJJJJJJHKK....",
    "..KKKDDDDHHHHHHDBDHDDBDDDDHHHHJJJJJJJHKK....",
    ".KKKDDDDDDHHHHBBDDDDBDDDDDHHHHJJJJJJJHKK....",
    "KKKDDDDDDDDHDBDDDDDBDDDDDHHHHHJHHHJJJHKK....",
    "KKDDDDDBDDDDBDDDDDDDHHDDDHHHHHHHHHJJHKKK....",
    "KKKKKDBBDDDDDDDDDDDHHHHHHHHHHHHHHHHHHKK.....",
    ".KKKKKBBDDDDDDHDDHHHHHHHHHHHHHJHHHHHKKK.....",
    "...KKKDDDDDDDDKKHHHHHHHHHHHHJJJJHHHKKK......",
    "...KKDDDDDKKKKKKKHHHHHHHHHJJJHHHKKKKK.......",
    "...KKKKKKKKKKKKKKOGHHHHHHHHHHHJKKKKKKKK.....",
    "....KKKKKKK....KKOOGGOHHHHHKOOJJJJKKKKKKKK..",
    "...............KKKOOOOOOOKKKOJJJJJJJJJKKKKK.",
    "..............KKKOOGGGGGOOOJJJGOGGGGGJJJJKKK",
    "..............KKOOOGGGGGOOOOOJJOOOOOOOOOJJKK",
    ".............KKKOOOOOOOOGHGGGOJJJHJOOOOOJJKK",
    ".............KKOOOOOHOOOOHOOOOKKKKKKKKKKKKKK",
    ".............KKOOOOOHOOOOHOOOOKKKKKKKKKKKKK.",
    ".............KKKKKKKKKKKKKKKKKKK............",
    "..............KKKKKKKKKKKKKKKKK............."
  ] };

  const neck = { x: 17, y: -2, rows: [
    ".........KKKKKKKKK...............",
    ".......KKKKKKKKKKKKK.............",
    ".....KKKKKupuuuuuKKKKK...........",
    "....KKKKupuuuuuuuuuKKKK..........",
    "...KKKupuuuuuuuuuuuuuKKK.........",
    "..KKKupuuuuuuuuuuuuuuuKK.........",
    "..KKuppuuuWWWuuuuuuuuuKKK........",
    ".KKKupuuWWWWWuuuuuuuuuuKK........",
    ".KKuppuuWWWuuuuuuuuuuuuKKK.......",
    ".KKupuuuuuuuuuuuuuuuuuuuKKK......",
    "KKKppuuuuuPuuuuuuuuuuuuuKKKKK....",
    "KKuppuuuPPuuuuuuuuuHHHHHHHKKKKK..",
    "KKuppuuPPPuuuuuuuuuHGGGGGGHHKKKK.",
    "KKuppuuPPPuuuuuuuuuHGYYYYYYHHHKKK",
    "KKupppPPPPPuuuuuuuHGGYHHIIIGGHHKK",
    "KKuuppPPPPPPuuuuuuHGGGHHGGGGGGHKK",
    "KKKupppppppPPuuuuuHHGGGGGGGGGGHKK",
    ".KKuuppppppPPPPuuuuHHHGGGGGGGGHKK",
    ".KKuuppPPPPPPPPPPPPPHHHHHHHGGGHKK",
    ".KKKuuppPPPPPPPPPPPPPHHHHHHGGGHKK",
    ".KKKuuupppPPPPPPPPPpuKKKKKHGGHKKK",
    ".KKMMuuuupppPPPPPpuuKKKKKKHGHHKK.",
    ".KKMMPuuuuupppppuuuKKK.KKHHHHKKK.",
    ".KKMPPPPuuuuuuuuuKKKK..KKHHHKKK..",
    ".KKMPPPPPPuuuuuKKKKK...KKKKKKK...",
    ".KKMPPPPPPPPPMMKKK......KKKKK....",
    ".KKMMMMMPPPPPMKKK................",
    ".KKMMMMMMMMMMMKK.................",
    ".KKKKKKKKKKKKKKK.................",
    "..KKKKKKKKKKKKK.................."
  ] };

  const ruff = { x: 13, y: 16, rows: [
    ".......KK...............",
    "....KKKWCKK.....KKK.....",
    "...KCCWWWWCKKKKKCWWK....",
    "..KCWWWWWWWWCCWWWWWCK...",
    "..KWWWWWWWWWWWWWWWWWCK..",
    ".KWWWWWWWWWWWWWWWWWWCCK.",
    "KCCCCCCCWWWWWWWWWCWWCCK.",
    "KSSSCCCCCWWWCWWWWCCCCCK.",
    ".KSSSSSCCWCCCCCWCCCSCCSK",
    "..KKSSSSCCCCSSCCCCSSSSSK",
    "....KKSSCCSSSSSCCCSSKSSK",
    ".....KSSSSSSSSSSCSSK.KK.",
    "......KSSSSKKKSSSSSK....",
    ".......KKKK...KKSSK.....",
    "................KK......"
  ] };

  const look = { x: 29, y: 7, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };

  const shut = { x: 29, y: 9, rows: [
    "......K",
    "KKK.KK.",
    "KKKKK..",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const lean = pulse(t, 6, 20, 27, 46);
    const x = Math.round(3 * lean);
    const y = Math.round(2 * lean) - 4;
    paint(body);
    paint(neck, x, y);
    paint(t === 24 || t === 25 ? shut : look, x, y);
    paint(ruff, Math.round(lean), Math.round(lean));
    return canvas;
  };
})();
return vulture_16bit;
},
function(){
const goose_16bit = (() => {
  // ガチョウ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#5c5b7a", S: "#7984a8", A: "#a9b9da",
    C: "#dee9f8", W: "#fffef6", P: "#ffac96", H: "#783b28",
    J: "#a64e29", O: "#ee6819", T: "#e5964e", G: "#ffb51b"
  };

  const body = { x: -2, y: 18, rows: [
    ".KKK................KKKKKKKKKK............",
    "KKKKKK..........KKKKKKKKKKKKKKKKKK........",
    "KKAKKKKK......KKKKKKKCWWWWWWWKKKKKKK......",
    "KKACCKKKKKKKKKKKKCCCWWWWWWWWWWWWWKKKK.....",
    "KKKACCCKKKKKKKKCCWWWWWWWWWWWWWWWWWWKKK....",
    ".KKACWWCCCKKSCCWWWWWWWWWWWWCWWWWWWWWKKK...",
    ".KKKACWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWKKK..",
    "..KKAACWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWKKK.",
    "..KKKASCWWWWWCCCCCCWWWWWWWWWWWCCWWWWWWWKK.",
    "...KKAACCWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWKKK",
    "...KKAASCCWWWWWWWWWAAAWWWWWWWWWSWWWWWWWWKK",
    "...KKKAASCCWWWWWAAAWWWWWWWWWWWCSWWWWWWWWKK",
    "....KKAASCCCCCCCCWWWWWWAAWWWCCSWWWWWWWWWKK",
    "....KKKASSCCCCCCWWWWCAAWWWCCCCSWWWWWWWWCKK",
    ".....KKAASSSSCCCWWCAACCCCCCCCSSWWWWWWWWKKK",
    ".....KKKASSSSSSSCCCCCCCCCCCSSSWWWWWWWWCKK.",
    "......KKAACCCSSCCCCSSSCCCSSSSWWWWWWWWCCKK.",
    "......KKKAACCCSCCSSSSSSSSSSWWWWWWWWWCCAKK.",
    ".......KKKKACCCSSSWWWWSSSSWWWWWWWWWCCAKKK.",
    "........KKKKACCCCCWWWWWWWWWWWWWWWCCCAKKK..",
    "..........KKKAACCCCCCCWWWWWWWCCCCCAAKKK...",
    "...........KKKKAACCCCCCCCCCCCCCCAAKKKK....",
    "............KKKKKOAAACCCCCCCAAAAAKKKK.....",
    "..............KKKOOOOKAAAAAAAJJKKKK.......",
    "..............KKKOOOKKKKKKKKJJJKKKKK......",
    "..............KKOOOOKKKKKKOOOOOOOKKKKK....",
    "..............KKOOGGOOKKKKOOTTTTTTOKKKK...",
    "..............KKOOGGGGGOOOKOOOOOOOOOOKKK..",
    "..............KKOGGGGGGGGOOOOOOOOOOOOOKKK.",
    "..............KKOGGGGGJGGGGOOOOOOOOOOOOKK.",
    "..............KKOOOOOOGJGGGGOKKKKKKKKKKKK.",
    "..............KKOOOOOOOOJOOOOOKKKKKKKKKK..",
    "..............KKKKKKKKKKKKKKKKKK..........",
    "...............KKKKKKKKKKKKKKKK..........."
  ] };

  const neck = { x: 20, y: -2, rows: [
    "........KKKKKKKKK...............",
    ".......KKKKKKKKKKK..............",
    "......KKKAWWWWWCKKKK............",
    ".....KKKWWWWWWWWWKKKK...........",
    "....KKKWWWWWWWWWWWAKKK..........",
    "...KKKWWWWWWWWWWWWWAKKK.........",
    "..KKKWWWWWWWWWWWWWWWAKK.........",
    "..KKAWWWWWWWWWWWWWWWAKK.........",
    "..KKWWWWWWWWWWWWWWWOWKK.........",
    ".KKKWWWWWWWWWWWWWWWOOKKK........",
    ".KKAWWWWWWWWWWWWWWJOOOKKKK......",
    ".KKAAWWWWWWWWWWWWWOOGHHKKKKKKK..",
    ".KKAAWWWWWWWWWWWWJOOOGGOOKKKKKK.",
    ".KKKAAWWWWPPPPWWWJJOOOOGOOOOOKK.",
    "..KKAACWWWPPPPWWWWJJJOOOOOOOOKKK",
    "..KKKACCWWWWWWWWWCAKJJJJJOOOOJKK",
    "...KKAACWWWWWWWCCKKKKKJJJJJJJJKK",
    "...KKAACWWWWWCCAKKKKKKKKKKKKKKKK",
    "...KKAACCWWWWCCAKK...KKKKKKKKKK.",
    "...KKKACCWWWWCCKKK..............",
    "....KKAACWWWWCAKK...............",
    "....KKAACWWWWCAKKK..............",
    "...CCCAACWWWWWCAKK..............",
    "..CCCAACCWWWWWCAKKK.............",
    ".CCCAACCWWWWWWWCAKK.............",
    "CCCACCCCWWWWWWWCAKK.............",
    "CCAACCCWWWWWWWWWCKKK............",
    "CCCAACCCWWWWWWWWCAKK............",
    ".CCCAACCCWWWWWWWWCKK............",
    "..CCCACCCCWWWWWWWCKK............",
    "...CCCWCCCCWWWWWWCKK............",
    "....CCWWCCCWWWWWWCKK............",
    "......WWWCWWWWWWCAKK............",
    ".......WWCCWWWWWCAKK............",
    ".......WWWCWWWWWCKKK............",
    "........WWWAWWWAKKK.............",
    ".........WWAAAWWKK..............",
    ".........WWWAWWWK...............",
    "..........WWWWW.................",
    "...........WWW.................."
  ] };

  const bill = { x: 37, y: 10, rows: [
    ".KKK..........",
    "KHHHKKKKKK....",
    "KHOHHHHHHHKKK.",
    "KHHOOHHHHHHHHK",
    ".KHHHOGGGGGHK.",
    "..KKHHHHHHHK..",
    "....KKKKKKK..."
  ] };

  const eyes = { x: 33, y: 5, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KBBBK",
    ".KKK."
  ] };

  const blink = { x: 33, y: 8, rows: [
    "KK..K",
    "KKKK.",
    ".KKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(body);
    const sway = Math.round(1.8 * Math.sin(t * Math.PI / 30));
    const open = pulse(t, 10, 17, 21, 27);
    tilt(bill, 38, 11, .42 * open, sway);
    bend(neck, (_, y) => sway * Math.min(1, Math.max(0, (29 - y) / 14)));
    paint(t >= 18 && t <= 20 ? blink : eyes, sway);
    return canvas;
  };
})();
return goose_16bit;
},
function(){
const javasparrow_16bit = (() => {
  // ブンチョウ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20172a", D: "#363143", B: "#515170", S: "#8188aa",
    A: "#afb7cc", C: "#dfeefa", W: "#fffef6", M: "#7a1536",
    F: "#ffe0d4", m: "#991647", r: "#dd4761", p: "#ff928f",
    w: "#ceb3b0"
  };

  const bird = { x: 4, y: -3, rows: [
    ".........................KKKKKKK...................",
    "......................KKKKKKKKKKKKK................",
    "....................KKKKKKDDDDDKKKKKK..............",
    "...................KKKKDDDKDDDDDDDKKKK.............",
    ".................KKKKDDDDDDDDDDDDKDDKKKK...........",
    "................KKKKDDDDDDDDDDDDDDDKDKKKK..........",
    "................KKDDDDDDBBBDDDDDDDDDDDDKK..........",
    "...............KKKDDDDBBBBBDDDDDDDDDDKDKKK.........",
    "..............KKKDDDBBBBBDDDDDDMMMDDDDKDKKK........",
    "..............KKDDDDBBBDDDDDDMMrrrMMDDKDDKKK.......",
    "..............KKDDDDDDDDDDKKMMrrrrrMMMMKDKKKKK.....",
    ".............KKKDKDDDDDDKKKKMrrrrrrrMrppMMMKKKK....",
    "............KKKDKKKKDDKKKWWMrrrrrrrrrMpWWppMMKKK...",
    "..........KKKKKDKKKKKWWWWWWMrrrrrrrrrMpppWWppMKKK..",
    "........KKKKKAADKKKKWWWWWWWMrrrrrrrrrMppppppppMKKK.",
    ".......KKKKAAAADKKKWWWWWWWWWMrrrrrrrMppppppppppMKKK",
    "......KKKAAAAAADKKCWWWWWWWWWMMrrrrrMMpppppmmmmmrMKK",
    ".....KKKAAAAAAAADKCWWWWWWWWWWMMrrrMMmmmmmmrrrrrMKKK",
    ".....KKAAAAAAAAADCCWWWWWWWWWWWWMMMMMrrrrrrrrrMMMKK.",
    "....KKKAAAAAAAAADCCWWWWWWWWWWWWWWWMMrrrrrrrMMMMKKK.",
    "....KKAAAAAAAADDDCCCWWWWWWWWWWWWWCKMrrrMMMMMMKKKK..",
    "....KKAAAADDDDDDDDCCWWWWWWWWWWWWWKKMMMMMMMKKKKKK...",
    "....KKAAAADDDBBSSBCCCWWWWWWWWWWWCKKKMMDSKKKKKK.....",
    "....KKBAADDDBBSSSSSCCCWWWWWWWWWCKKKKDSSSKKK........",
    "...KKKSAADDDSSSSSSSSSCCCCWWWCCKKKKDDwSSSSKK........",
    "...KKBSSDDDSSSSSSSSSSSBCCCCCKKKDDDFFFSSSSKK........",
    "...KKBSSDDSSSSSSSSSSSSBBDADDDDDAFFFFFFSSSKK........",
    "...KKBSDDDSSSSAASSSSSSSBDAAAAAFFFFFFFFSSSKK........",
    "...KKBDDDSSSSAAASSSSSSBBDDAAFFFFFFFFFFwSSKK........",
    "...KKDDDSSSAAAASSSSSBBBDDDFFFFFFFFFFFFFSKKK........",
    "..KKKDBSSSAAAASSSSBBBBBDDFFFFFFFFFFFFFFSKK.........",
    ".KKKDBBSSAAASSSBBBBBBBBDDFFFFFFFFFFFFFFSKK.........",
    "KKKDBBSSSAABBBBBBBBBBBDDFFFFFFFFFFFFFFwKKK.........",
    "KKDBBBBBBBBBBBBBBBBBDDDFFFFFFFFFFFFFFFSKK..........",
    "KKKDDBBBBBBBBBBBBBDDDFFFFFFFFFFFFFFFFFKKK..........",
    ".KKKDDDBBBBBBDDDDDDFFFFFFFFFFFFFFFFFFKKK...........",
    "..KKKDDDDDDDDDDDDwwFFFFFFFFFFFFFFFFFwKK............",
    "...KKKKKKKBBBSSwwwwwFFFFFFFFFFFFFFFwKKK............",
    "....KKKKKKKKBBSSwwwwwwFFFFFFFFFFFwwKKK.............",
    ".........KKKKBBBBSwwwwwwwFFFFFwwwKKKK..............",
    "...........KKKKKBBBwwwwwwwwwwwwwKKKK...............",
    "............KKKKKppBBBBwwwwwrKKKKK.................",
    "...............KKppKKKKKKKKrrKKKKK.................",
    "...............KKppKKKKKKKKrrKKKKKKKKK.............",
    ".............KKKKppKKKKrrrrrrrpppKKKKKK............",
    "............KKKKKppKKKKKKKKKrppppppppKK............",
    "............KKppppppKKKKKKKKrrKKpppppKK............",
    "............KKppppprppppppKKKKKKKKKKKKK............",
    "............KKKKKppprpppppKKKKKKKKKKKK.............",
    ".............KKKKKKKKKKKKKKK.......................",
    "................KKKKKKKKKKK........................"
  ] };

  const tail = { x: -3, y: 24, rows: [
    "..............KK.......",
    "............KKKKKK.....",
    ".........KKKKKKKKKKK...",
    "......KKKKKKKKKKDDKKKK.",
    "....KKKKKKKKDDDDDDKKKKK",
    "..KKKKKKKDDDBBDDDKKKKK.",
    ".KKKKDDDDBBBDDDDDKKKK..",
    ".KKDDBBBBDDDDDDDKKKKK..",
    ".KKBBDDDDDDDDDDDKKKK...",
    "KKKKDDDDDDDDDDKKKKK....",
    "KKKKKDDDDDDKKKKKKK.....",
    "KKKKKDDKKKKKKKKKK......",
    ".KKKKKKKKKKKKKK........",
    "....KKKKKKKK...........",
    "...KKKKKK..............",
    "....KK................."
  ] };

  const openEye = { x: 33, y: 7, rows: [
    ".KKKKK.",
    "KKKKWWK",
    "KKKKWWK",
    "KKKKKKK",
    "KKKKKKK",
    "KBBBBBK",
    ".KKKKK."
  ] };

  const closedEye = { x: 33, y: 10, rows: [
    "KKK..KK",
    "KKKKK..",
    "..KKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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
    const t = frame % 52;
    const flick = pulse(t, 13, 19, 21, 30) - .3 * pulse(t, 30, 33, 34, 40);
    tilt(tail, 14, 29, .38 * flick);
    paint(bird);
    paint(t >= 19 && t <= 21 ? closedEye : openEye);
    return canvas;
  };
})();
return javasparrow_16bit;
},
function(){
const saury_16bit = (() => {
  // サンマ　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", J: "#af5126",
    G: "#ffd742", Z: "#0c8aa3", z: "#76f7e8", a: "#192c54",
    b: "#235594"
  };

  const fish = { x: -2, y: -10, rows: [
    "......KKKKKKKK....................................",
    ".....KKKKKKKKKK...KKKKKKKKKK......................",
    ".....KKaaaaaaKKKKKKKKKKKKKKKKKKKKK................",
    "....KKKabbaaaaKKKKKBBBaaaaaKKKKKKKKK..............",
    "....KKaabbbbaaaaBBaabbbbbbaaaaaaaKKKKKK...........",
    "...KKKabbbbbbbaabbbbbbbbbbbbbbbbaaaKKKKKK.........",
    "...KKaabbbbbbbbbbbbbbbZZZZZZZbbbbKKKaaKKKKK.......",
    "..KKKaaabbbbbbZZZZZZZzzzzzzZZZZZKKWWKaaaKKKKK.....",
    ".KKKBaaabZZZZZAAAAAAAAAAAAAAAaAZKKWWKbbaaaKKKKKK..",
    "KKKBBBAAAAAAAAAACCCCCWWWWWWAAaAAKKKKKZZaaaaaKKKKK.",
    "KKAAAAAAAACCCCCCWWWWWWWWWWBBCaCCKBBBKAABaaaKKKKKKK",
    "KKKBAACCCCCCCCCCWWWWWWCCBAABBaCCCKKKCCCKKKKBBJJJKK",
    ".KKKKBAACCCCCCCCCCCCCBBAABBBBaCCCCCCCCCCAJJJGGGGKK",
    "..KKKKKBAAACCCCCCCCBBBBBBBBBCCSCCCCCCCJJGGGGJJJKKK",
    "....KKKKKBBBAACCCCCCCCBBBBCCCCCSSCCCCBBBJJJJKKKKK.",
    "......KKKBBBBBBAAAAASSCCCCCCCAAAAABBBBBKKKKKKKKK..",
    "......KKBBBBKKKKKBBSSSSSAAAABBBBBBBKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKSSSBBBBBBKKKKKKKKKKKK..........",
    ".......KKKKKK...KKSSKKKKKKKKKKKKKKKK..............",
    "................KKKKKKKKKKKKK.....................",
    ".................KKKK............................."
  ] };

  const tail = { x: -11, y: -10, rows: [
    ".KKK.............",
    "KKKKK............",
    "KKDKKKK..........",
    "KKDDKKKK.........",
    "KKKBDDKKK........",
    ".KKDBBDKKKK......",
    ".KKKDBBDKKKK.....",
    "..KKDDBSBDKKKKKK.",
    "..KKKDDBSBBKKKKKK",
    "...KKKDDBSSBDDDKK",
    "....KKKDBBBSBDDKK",
    "....KKDDBBBABBDKK",
    "...KKKDBBBABBDKKK",
    "..KKKDDBAABDKKKK.",
    "..KKDDBABDDKKKK..",
    ".KKKDBABDDKKK....",
    ".KKDBBDDKKKK.....",
    "KKKBDDKKKKK......",
    "KKDDKKKKK........",
    "KKKKKKK..........",
    ".KKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 37, 1, 1);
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
    const t = frame % 32;
    const a = t * Math.PI / 16;
    const drift = Math.round(1.6 * Math.sin(a));
    tilt(tail, 2, 0, Math.sin(a + .7) * .19, 0, drift);
    fish.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = fish.x + i;
        const y = fish.y + j;
        const wave = Math.round((1.6 - Math.min(28, x) / 30) * Math.sin(a - Math.min(28, x) / 10));
        dot(x, y + wave, row[i]);
      }
    });
    return canvas;
  };
})();
return saury_16bit;
},
function(){
const gardeneel_16bit = (() => {
  // チンアナゴ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#594557", S: "#998997",
    C: "#efdebd", W: "#fffef6", P: "#ff7f7d", G: "#ffb735",
    F: "#fff7da"
  };

  const eel = { x: -19, y: -28, rows: [
    "......................KKKKKKK.........",
    "...................KKKKKKKKKKKKK......",
    "..................KKKKKFFFFFKKKKK.....",
    "................KKKKFFFWWWWWDDDKKKK...",
    "...............KKKKFWWWWWWWGKKKGKKKK..",
    ".............KKKKFWWWWWWWWGKKWWKGFKK..",
    "............KKKKSWWWWBWWWDKKKWWKKDKKK.",
    "..........KKKKSFFWWWBBBWWDKKKKKKKDFKK.",
    ".........KKKKFKKKWWWWBWWWDKKKKKKKDWKKK",
    "........KKKSFKKKKKWWWWWWWWGKKKKKGWWFKK",
    ".......KKKSFKKKKKKKWWWWWWWWGKKKGWWDDKK",
    "......KKKSFFKKKKKKKWWWWWWWWWDDDWWWDDKK",
    "......KKSFFFKKKKKKKWBBBWWWWWWWWWWWFKKK",
    ".....KKKCFFFKKKKKKKWBBBWWPPPWKKWWFFKK.",
    ".....KKSFFFFKKKKKKKFBBBWWWWWWWWKKKKKK.",
    "....KKKCFFFFFKKKKKFFFFFWWWWWFFFFFFKKK.",
    "....KKSFFFFFFFKKKSSFFFFFFFFFFFFFSKKK..",
    "...KKKCFBBBFFFFCSSSSFFFFFFFFFFFKKKK...",
    "...KKSCFBBBFBFCCSKKSSSSFFFFFSSKKKK....",
    "...KKSCFBBBBBBCSSKKKKKSSSSSKKKKK......",
    "...KKSCFFFFFBFCSKKKKKKKKKKKKKKK.......",
    "...KKSCBFFFFFFFSKKK..KKKKKKK..........",
    "...KKSBBBFFKKKKKSKKK..................",
    "...KKSCBFFKKKKKKKKKKK.................",
    "...KKSSCCFKKKKKKKFFKKKK...............",
    "...KKKSSCFKKKKKKKFFBKKKKK.............",
    "....KKSSCCKKKKKKKFBBBFKKKK............",
    "....KKKSSCKKKKKKKFFBFFFFKKK...........",
    ".....KKKSSCKKKKKFFFFFFFFFKKK..........",
    "......KKSSSCCFFFFFFFFFFFFFKKK.........",
    "......KKKSSSCCCFFFFBFFFFFBFKKK........",
    ".......KKKSSSCCCCFBBBFFFBBBFKK........",
    "........KKKKSSSCCCFBFFFFFBFFKKK.......",
    ".........KKKKKSSSCCCFFFFFFFBFKK.......",
    "..........KKKKKKSSCCCFFFFFBBBKKK......",
    "........KKKKKKKKKSSSCFDDDFFBFCKK......",
    ".....KKKKKKFFFFFFKKFFDDDDDFFFSKK......",
    "....KKKKKFFFFFFFFFFFDDDDDDDFCKKK......",
    "...KKKFFFFFFFFFBFFFFDDDDDDDFCKK.......",
    "...KKFFFFFFFFFBBBFFFDDDDDDDCSKK.......",
    "..KKKFFFFFBFFFFBFFFFFDDDDDCCKKK.......",
    ".KKKFFFFCBBBCCCFFFFFFFDDDCCSKK........",
    ".KKFFFFFCCBSSSCCCCCCCCCCSSSKKK........",
    "KKKFFFFCSSSKKKSSSSCCCCSSKKKKK.........",
    "KKCFFFCSKKKKKKKKKKSSSSKKKKKK..........",
    "KKSFBBBKKKKK.KKKKKKKKKKKK.............",
    "KKKFFFKKK........KKKKKK...............",
    ".KKFFFKK..............................",
    ".KKCFCKKK.............................",
    ".KKCCCCKKK............................",
    ".KKSSCCCKK............................",
    ".KKKKCCCKKK...........................",
    "..KKKSCCCKK...........................",
    "...KKKSCSKK...........................",
    "....KKKSKKK...........................",
    ".....KKKKK............................",
    "......KKK............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 35, 1, 1);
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
    const a = t * Math.PI / 32;
    bend(eel, (_, y) => (26 - y) * .072 * Math.sin(a - (26 - y) / 13));
    return canvas;
  };
})();
return gardeneel_16bit;
},
function(){
const clione_16bit = (() => {
  // クリオネ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242148", S: "#4876b4", A: "#5eace2", W: "#fffefa",
    R: "#f33743", P: "#ff626d", Y: "#fff18b", z: "#85efed",
    d: "#78d3ff", n: "#b6f2ff", r: "#da3e71", p: "#ffa19c",
    s: "#ff9740", o: "#ee5e33"
  };

  const angel = { x: -13, y: -27, rows: [
    "...................KKKK.....",
    "....KKK...........KKKKKKK...",
    "..KKKKKK..........KKSSKKKK..",
    ".KKKKSKKK...KKKKKKKKSSSSKK..",
    ".KKSSSSKKKKKKKKKKKKSSnSSKK..",
    ".KKnnnSSKKKKKnnnnnKSnppSKK..",
    ".KKnpnnSSKnnnnnnnnnnnppSKK..",
    "KKKnpppnSnnnnnnnnnnnnnpSKK..",
    "KKSnpppAnWWWnnnnnnnnnnnSKK..",
    "KKSnppAWWWWWWWnnnnnnnnnnKKK.",
    "KKSSpAWWWWWWWWWnnnnnWWnnnKK.",
    "KKKSAAWWWWWWppPPPnnnWWnnnKK.",
    ".KKKAAWWWWWWPPsssPPPWWnnnKKK",
    ".KKKAnnWWWWsssssssssPnnnnnKK",
    ".KKAAnnnpPPsssssssssPPnnnnKK",
    ".KKAAnnppPsssssssssssPnnnnKK",
    ".KKAAAnppPPssrrrssssPPnnnAKK",
    ".KKKAAnpppPrrrrrrrssPnnnnKKK",
    "..KKAAnnpprrrrrrrrrPnnnnnKK.",
    "..KKAAnnprrrrrRRrrrrnnnnAKK.",
    "..KKKWnnnrrRRRRRRrrrnnnAKKK.",
    "...KKWWnnRRsssRRRRrrnnAKKK..",
    "..KKKWWnnRsssssRRRRnnSSKK...",
    "..KKSWWWnRYYsssooRRRndSKKK..",
    ".KKKSWWWnsYYssssooRRndSSKK..",
    ".KKSdWWWRsYYssssooRRnddSKK..",
    ".KKSddWWRsssssssooRnnddSKK..",
    ".KKSddWWRRsssssooRRnnddSKK..",
    ".KKSddWWRRsssssooRRnnddSKK..",
    ".KKSSdWWRRosssoooRRndddSKK..",
    ".KKKSdWWWRoooooooRnndddSKK..",
    "..KKSdWWWRRoooooRRnnddSKKK..",
    "..KKSddWWRRoooooRRnnddSKK...",
    "..KKSSdWWWRRooooRRnnddSKK...",
    "..KKSSddWWnRoooRRnnnddSKK...",
    "..KKSSddWWnnRooRRnnddSSKK...",
    "..KKKSSddWnnRoRRnnnddSKKK...",
    "...KKSSddnnnnRRRnnddSSKK....",
    "...KKKSSdnnnnnRnnnddSKKK....",
    "....KKSSddnnnnnnnndSSKK.....",
    "....KKKSSdnnnnnnnddSKKK.....",
    ".....KKSSddnnnnnndSSKK......",
    ".....KKKSSddnnnnddSKKK......",
    "......KKSSdddnnndSSKK.......",
    "......KKKSSddnnddSSKK.......",
    ".......KKSSdddnddSKKK.......",
    ".......KKKSSdddddSKK........",
    "........KKSSSdddSSKK........",
    "........KKKSSdddSSKK........",
    ".........KKSSSddSKKK........",
    ".........KKKSSSdSKK.........",
    "..........KKSSSSSKK.........",
    "..........KKKSSSKKK.........",
    "...........KKSKKKK..........",
    "...........KKKKKK...........",
    "............KKK............."
  ] };

  const left = { x: -26, y: -15, rows: [
    ".......KKKK..............",
    "....KKKKKKKK.............",
    "..KKKKKKSSKKK............",
    ".KKKKSSSdSSKKK...........",
    ".KKSSSddddSSKKK..........",
    ".KKSdddndddSSKKK.........",
    ".KKSdnnWWdddSSKKKK.......",
    "KKKSdnWWWndddSSKKKKK.....",
    "KKSddWWWnnndddSSSKKKKK...",
    "KKSddWWnnnnnddddSSSKKKKK.",
    "KKSdddnnnnnnndddddddSKKKK",
    "KKKSdddnnnnnnnnnnnnnnndKK",
    ".KKSddddnnnnnnnnnnnnnndKK",
    ".KKKSdddnnnnnnnnnnnnnndKK",
    "..KKSSdddnnnnnnnnnnnnndKK",
    "..KKKSddddznnnnnnnnnnndKK",
    "...KKSSddddzznnnnnnnnndKK",
    "...KKKSSdddddzzddddnnndKK",
    "....KKSSSSdddddddddddddKK",
    "....KKKSSSSSdddddddddSSKK",
    ".....KKKKSSSSSdddSSSSKKKK",
    "......KKKKKSSSSSSSSKKKKK.",
    "........KKKKKSSSKKKKKK...",
    "..........KKKKKKKKKK.....",
    "............KKKKK........"
  ] };

  const right = { x: 3, y: -15, rows: [
    ".................KKK....",
    "................KKKKK...",
    "...............KKKSKKK..",
    ".............KKKKSdSKKK.",
    "............KKKKSdndSKKK",
    "...........KKKSSdnWndSKK",
    "........KKKKKSddnWnndSKK",
    "....KKKKKKKKSddnWnnddSKK",
    ".KKKKKKKKSSddnnWnnnddSKK",
    "KKKKKSSSddnnnnnnnnddSKKK",
    "KKSSSddnnnnnnnnnndddSKK.",
    "KKSddnnnnnnnnnnnndddSKK.",
    "KKSddnnnnnnnnnnndddSKKK.",
    "KKKddnnnnnnnnnndddSKKK..",
    ".KKdnnnnnnnnnddddSSKK...",
    ".KKSnnnnnnnddddddSKKK...",
    ".KKSddddddddddddSKKK....",
    ".KKSdddddddddddSKKK.....",
    ".KKSddddddddddSSKK......",
    ".KKKdddddSSSSSSKKK......",
    "..KKSSSSSSSSSSKKK.......",
    "..KKSSSSSKKKKKKK........",
    "..KKKKKKKKKKKKK.........",
    "...KKKKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 35, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const a = t * Math.PI / 22;
    const lift = Math.round(1.7 * Math.cos(a * 2 - .4));
    const flap = .41 * Math.sin(a * 2);
    for (const fin of [right, left]) {
      fin.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = fin.x + i;
          const y = Math.round((Math.abs(x) - 6) * flap);
          dot(x, fin.y + j + lift - y, row[i]);
        }
      });
    }
    bend(angel, (_, y) => Math.max(0, y) * .07 * Math.sin(a * 2 - y / 12), lift);
    return canvas;
  };
})();
return clione_16bit;
},
function(){
const centipede_16bit = (() => {
  // ムカデ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#27142a", D: "#292039", B: "#3e3654", S: "#5b5381",
    A: "#8385ba", W: "#fffefa", R: "#f33743", P: "#ff7f7d",
    H: "#91242a", J: "#c33d22", O: "#ed6918", T: "#ff9f3d"
  };

  const shell = { x: -4, y: -5, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KAAASSK.",
    "KSSSSSSSK",
    "KSAAASSSK",
    "KSSSSSSSK",
    "KBSSSSSDK",
    "KDBSSSDDK",
    ".KBDDDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  const face = { x: -7, y: -7, rows: [
    ".....KKKKK.......",
    "...KKJJRRRKK.....",
    "..KOTRPPPORRK....",
    ".KOTRPPPPPKKRK...",
    ".KTROOPPPKWWKRK..",
    "KOORROOOOKWWKRK..",
    "KOORRRROOKBBKRK..",
    "KOOORRRRRRKKRHK..",
    "KHOOORRRRRRRJHK..",
    ".KOOOOORRROHHK...",
    ".KHOOOOOOOHOOOKK.",
    "..KHHJJJJJHOOOHHK",
    "...KHHHHHHHHHHHK.",
    "....KKHHHKKHHKK..",
    "......KKK..KK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const joints = [];
    for (let i = 0; i < 8; i++) {
      const x = 11 - i * 5;
      const y = Math.round(3.6 * Math.sin(i * .86 - 1) + Math.sin(i * .58 + a));
      joints.push({x, y});
    }
    for (const [width, color] of [[3, "K"], [1, "O"]]) {
      joints.forEach(({x, y}, i) => {
        for (const side of [-1, 1]) {
          const wave = Math.sin(a * 2 - i * .63 + side);
          const u = x;
          const v = y + side * (8 + Math.round(1.8 * wave));
          const end = i === 7 ? x - 4 : u - (wave > .7 ? 2 : 1);
          stroke(x, y + side * 3, u, v, width, color);
          stroke(u, v, end, v + (i === 7 ? side * 4 : 2 * side), width, color);
        }
      });
    }
    const y = joints[0].y;
    for (const s of [-1, 1]) {
      const tip = 25 - Math.round(2 * Math.cos(a + s));
      const v = y - 1 + Math.round(11 * s + Math.sin(a + s) * 2);
      for (const [w, c] of [[3, "K"], [1, "O"]]) {
        stroke(18, y - 1, 22, v, w, c);
        stroke(22, v, tip, v + s * 2, w, c);
      }
    }
    for (const pt of joints.slice().reverse()) paint(shell, pt.x, pt.y);
    paint(face, 17, y);
    return canvas;
  };
})();
return centipede_16bit;
},
function(){
const waterskater_16bit = (() => {
  // アメンボ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#3a242b", A: "#b7c7e0", W: "#fffef6",
    H: "#6c3629", J: "#aa5225", T: "#cb8444", G: "#ffb735",
    Y: "#ffe673", I: "#ffca7d"
  };

  const body = { x: -20, y: -7, rows: [
    "...................................KKK...",
    ".................................KKKKKK..",
    ".................KKKKKKKKKKK...KKJKKWWKK.",
    ".......KKKKKKKKKKDDDDDDHHHHHKKKHJGKKWWKK.",
    ".....KKDDDDDDDDDDDDHDHHHHHHHHHHJGGKAAAKK.",
    "...KKDDDHHHHHHHHHHDDHTTTTTTHHHJJJGGKKKJK.",
    ".KKDDDHHHHHHHHIIIDDHHHHHHHHYYHJJJJGJJJJHK",
    "KDDDHHHHIIIIIIHHHDDDHHHHHHHHHHJJJJJJJJJHK",
    ".KKDDDHHHHHHHHHHHDDDDHHHHHHHHHHJJJJJJJHHK",
    "...KKDDDHHHHHHHHHHDDDDDHHHHHDDHHJJJKKKHK.",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDHHHJKKWWKK.",
    ".......KKKKKKKKKDDDDDDDDDDDDKKKHHHKKWWKK.",
    "................KKKKKKKKKKKK...KKHKAAAKK.",
    ".................................KKKKKK..",
    "...................................KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const push = pulse(t, 5, 15, 17, 32);
    const advance = Math.round(4 * push);
    for (const [w, c] of [[4,"K"], [2,"H"], [1,"T"]]) {
      for (const side of [1, -1]) {
        const x = advance - 2;
        const knee = x + 6 - Math.round(14 * push);
        const end = x - 4 - Math.round(17 * push);
        const v = side * (24 - Math.round(4 * push));
        stroke(x, 0, x - 12, 10 * side, w, c);
        stroke(x - 12, 10 * side, -24 + advance, 14 * side, w, c);
        stroke(x + 6, 0, knee, side * 14, w, c);
        stroke(knee, side * 14, end, v, w, c);
        stroke(x + 12, 0, x + 16, 9 * side, w, c);
        stroke(x + 16, 9 * side, x + 20, 13 * side, w, c);
        const tip = x + 24;
        const y = side * (7 + Math.round(Math.sin(a) * 2));
        stroke(x + 18, 0, tip, y, Math.max(1, w - 1), c);
      }
    }
    paint(body, advance - 2);
    return canvas;
  };
})();
return waterskater_16bit;
}
]);
