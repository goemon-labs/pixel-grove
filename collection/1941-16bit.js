window.pixelBatch("1941-16bit",[
function(){
const scrubbrush_16bit = (() => {
  // たわし　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", A: "#acbfdf", j: "#541f25",
    H: "#7e3823", J: "#ab4e27", O: "#cd702f", T: "#ec9345",
    G: "#ffbf55", I: "#ffd588"
  };

  const brush = { x: -22, y: -20, rows: [
    "........................................KKK.....",
    ".........................KKKKKKKK....KKKKKKKK...",
    "......................KKKKKKKKKKKKKKKKKKKAKKKK..",
    "...................KKKKKKKOKJKJJKKKKKKAAAAAAKKK.",
    "..................KKKKKOJTOTTOTJTTJHKAABBBBBAKKK",
    "...............KKKKKOOTOGTITTGTGTTTTHBBKKKKBAAKK",
    ".............KKKKKKTGGTTGTTTTTTTIITTJJKKKKKBBKKK",
    "............KKKKJIITTGTTTTITGTTTITITTJKHHKKBBKK.",
    "...........KKKOOTTITTTGGTTTTGTGIITITJJHHHHKBBKK.",
    ".........KKKKOOGTTTITTTTGGTTTTIITJJGJJJHJKBBKKK.",
    "........KKKKOTTOGTTTTGTTTTGTTTTTGJGJJJJJJJHBKK..",
    "........KKOOGTTOOGTTTTTGTTJJJJTGOJOJJJJHJHHHKKK.",
    ".......KKKKTGGGTTTTGTTTGHTHJJJTJOOJJJJJHHJHJJKK.",
    ".....KKKKIITTTGGGTTTGGTTHHjHJJOJOOJJJJJHJJJJJKK.",
    "....KKKKOOIIITTTGGGTTHTHHjHHJJOJJJJJJJJJJJJKKKK.",
    "....KKOOTTTTIGGTTTGTTTjjjHHJJTTJOJJJJJJJHHKKKK..",
    "...KKKKOOGTTTTGGTTTHjjjjHHHTJGTJJJOJJJJHHHKKK...",
    "...KKOOTTTTGTTTTGTTjjjjjHHTTJJGTJJJJJJHHHHHKK...",
    "..KKKKGGTTTTGGTTTHjjjjjHTJOGTTGGJOJJJJJJJJJKK...",
    ".KKKOOTTTGTTTTGTjjjjjHHHTTOGGTTGJJJJJJJJJJJKK...",
    ".KKOOIGTTTTGTTHjjjjjHHTJGGTTGOOTJJJJJHHHHHHKKK..",
    ".KKOOOOGGTTGHHjjjjjHHTGTOGTJTTJOJJJJHHHHHHHHKK..",
    ".KKKOTTTGGTTHHjjjHHTTJGTTTGJTOJJJJHHHHHHHKHKKK..",
    ".KKOGGGTGJTHjjHjHHHGTTJGOTTTJOJJJJJJJJHHKKKKK...",
    ".KKOTTTTGJHjjHHHTTTJGTTTGOOJJJJJJHHJJJJJKKKK....",
    ".KKGTGTGJJHHHHHTJGTJTGJTTJOOJJJJHHHHHJJJKK......",
    ".KKOOITIJJJHJJTTJJGTTGTJJJJJJJJJHHHHHHHKKK......",
    ".KKOITTGJJJJTJJGTTGGJTJJOJJJJJJJJJHHHHHKKK......",
    ".KKOOTGJJJJJGTJGGJTTJJJJJJJJJHHJJJJJHHHHKK......",
    ".KKKOGJJGJJJGGTTGJJJJOJJJJJJHHHHHJJJJKKKKK......",
    ".KKHOJGGJJJJJGTJTTOJJJJJJJJJHHHHHHHJJKKKK.......",
    ".KKKHJGJOOJJJTGJTJJJJJJJHHJJJHHHHHKKKKK.........",
    ".KKKKJJJOJJJJTTJJJJJHJJJHHHJJHHHHHKKKK..........",
    "KKKKJJJHJJJJJJJJJHJHHHJJHHHHJJHHHHKK............",
    "KKJJJJHHHJJHJHJHHHJHHHJJJHHHJJJKKKKK............",
    "KKKJHHHHJJHHHJJHHJHHHHHJJHHHHJKKKKK.............",
    ".KKKKHJJJJHHJJHHHJHHHHJJJHHKKKKK................",
    "..KKKKKJJHHHJJHHHJHHHHHJJKHHKKK.................",
    "....KKKKKHHJJHHHJJHHHHKKKKHHKK..................",
    ".....KKHHHHJJHHHJJHKHHKKKKKKKK..................",
    ".....KKKHKKKKKHHJJKKHKKK.KKKK...................",
    "......KKKKKKKKKKJKKKKKK.........................",
    ".......KKK...KKKKKKKKK..........................",
    "...............KKK.............................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 30, 1, 1);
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
    const t = frame % 36;
    const rub = Math.sin(t * Math.PI / 9) * pulse(t, 0, 4, 26, 36);
    bend(brush, (_, y) => (2.3 - Math.max(0, y) * .14) * rub);
    return canvas;
  };
})();
return scrubbrush_16bit;
},
function(){
const rubberglove_16bit = (() => {
  // ゴム手袋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 63;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", H: "#7e3823", J: "#c35317",
    O: "#f88a17", G: "#ffca26", Y: "#ffec72"
  };

  const palm = { x: -17, y: -9, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KJGGGGGGGGGGGGGGGGGGGGGGGOOK..",
    ".KJGGGGGGGGGGGGGGGGGGGGGGGOOK..",
    ".KJGYYYYGGGGGGGGGGGGGGGGGGOOK..",
    ".KJGYYYYGGGGGGGGGGGGGGGGGGOOJK.",
    ".KJGYYYYGGGGGGGGGGGGGGGGGGOOJK.",
    ".KJGYYYYGGGGGGGGGGGGGGGGGGOOOK.",
    "KJOYYYYYYGGGGGGGGGGGGGGGGGGOOK.",
    "KJOYYYYYYGGGGGGGGGGGGGGGGGGOOK.",
    "KJOYYYYYYGGGGGGGGGGGGGGGGGGOOK.",
    "KJOYYYYYYGGGGGGGGGGGGGGGGGGOOJK",
    "KJOOYYYYYGGGGGGGGGGGGGGGGGGOOJK",
    "KJJOGYYYYYGGGGGGGGGGGGGGGGGOJJK",
    ".KJOOGYYYYGGGGGGGGGGGGGGGGOOJJK",
    ".KJJOOYYYYYGGGGGGGGGGGGGGOOJJK.",
    "..KJJOGYYYYGGGGGGGGGGGGGOOJJK..",
    "...KJOOGYYGGGGGGGGGGGGGGOJJK...",
    "...KJJOOGGGGGGGGGGGGGGGOOJJK...",
    "....KJOOGGGGGGGGGGGGGGOOJJK....",
    "....KJJOOOOOOGGGGGGGGOOJJK.....",
    ".....KJOOGGGGOOOOOGGGOOJK......",
    ".....KOOGGGGGGGGGGGGGGOOK......",
    "....KJOOGOOOGGGGGGGGGGOOJK.....",
    "....KJOGGGGGOOOOGGGGGGOOJK.....",
    "....KOOGYYYYGGGGGGGGGGGOOJK....",
    "...KJOGGYYYYGGGGGGGGGGGOOJK....",
    "..KKJOGGYYYYGGGGGGGGGGGOOJJKK..",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    "KHYYYYYYYYYYGGGGGGGGGGGGGGGGGHK",
    "KHOYYYYYYYYYOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOOOOOOOOOOOOOOJJHK",
    "KHHJJJJJJJJJJJJJJJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const digit0 = { x: -17, y: -16, rows: [
    "...KKK...",
    "..KGOJK..",
    ".KYYGOJK.",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGGGGGJK.",
    ".KGGGJK..",
    "..KGKK...",
    "...K....."
  ] };

  const digit1 = { x: -10, y: -22, rows: [
    "...KKK...",
    "..KGOJK..",
    ".KYYGOJK.",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGGGGGJK.",
    ".KGGGJK..",
    "..KGKK...",
    "...K....."
  ] };

  const digit2 = { x: -3, y: -25, rows: [
    "...KKK...",
    "..KGOJK..",
    ".KYYGOJK.",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGGGGGJK.",
    ".KGGGJK..",
    "..KGKK...",
    "...K....."
  ] };

  const digit3 = { x: 4, y: -22, rows: [
    "...KKK...",
    "..KGOJK..",
    ".KYYGOJK.",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGWWGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGYYGGOJK",
    "KGGGGGJK.",
    ".KGGGJK..",
    "..KGKK...",
    "...K....."
  ] };

  const thumb = { x: -1, y: -11, rows: [
    "...............KKKK....",
    "..............KJJJJK...",
    ".............KJJGOJJK..",
    "............KJJGWWGOJK.",
    "...........KJJGYWWGGJJK",
    "..........KJJGYYYGGOOJK",
    "..........KJGYYYGGGOOJK",
    ".........KGGYYYGGGOOJJK",
    "........KGGYYYGGGGOOJK.",
    ".......KGGYYYGGGGOOJJK.",
    "......KGGYYYGGGGGOOJK..",
    ".....KGGGYYGGGGGOOJJK..",
    "....KGGGGGGGGGGOOOJK...",
    "...KGGGGGGGGGGOOOJK....",
    "..KGGGGGGGGGGOOOOJK....",
    ".KGGGGGGGGGGOOOOJK.....",
    "KGGGGGGGGGGOOOOJJK.....",
    ".KGGGGGGGGOOOJJJK......",
    "..KGGGGGOOOOJJJK.......",
    "...KGGOOOOJJJKK........",
    "....KKKOJJJJK..........",
    ".......KKJKK...........",
    ".........K............."
  ] };

  const join = { x: -14, y: -8, rows: [
    "....O......O......O....",
    "YYYGOGGGGGGOGGGGGGOGGGG",
    "YYYGOGGGGGGOGGGGGGOGGGG",
    "YYYGGGGGGGGGGGGGGGGGGGG",
    "YYYGGGGGGGGGGGGGGGGGGGG",
    ".GGGGGGGGGGGGGGGGGGGGGG",
    "...................GGGG",
    ".....YY............GGGG",
    ".....YYYY........GGGGG.",
    "......YYYY.....GGGOOGG.",
    "........YY.....GGOGGGG.",
    "..............GGOGGGGG.",
    "..............GGOGGGG..",
    "..............GOGGGGG..",
    "..............GOGGGG...",
    ".............GGGGGG....",
    ".............GGGGG....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 32, 1, 1);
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
    paint(palm);
    const fingers = [digit0, digit1, digit2, digit3];
    fingers.forEach((part, i) => {
      const curl = pulse(t, 2 + i * 3, 10 + i * 3, 20 + i * 3, 30 + i * 3);
      stretch(part, -13 + i * 7, -6, 1, 1 - .31 * curl);
    });
    tilt(thumb, 7, 6, -.25 * pulse(t, 10, 21, 25, 41));
    paint(join);
    return canvas;
  };
})();
return rubberglove_16bit;
},
function(){
const featherduster_16bit = (() => {
  // はたき　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", D: "#403048", S: "#818db3", A: "#acbfdf",
    W: "#fffefa", J: "#af5126", O: "#e67926", I: "#ffe1a0",
    F: "#fff4d0", b: "#4132a0", c: "#5d72eb", d: "#8fcaff",
    f: "#502260", g: "#5a35ad", h: "#9e61f0", i: "#edbeff"
  };

  const shaft = { x: -25, y: -4, rows: [
    "......................KKKKKK...",
    ".....................KKKKKKKK..",
    "....................KKKIIOOKK..",
    "...................KKKIIIOOKK..",
    "..................KKKIIIOOOKKK.",
    ".................KKKIIIOOOOJKKK",
    "................KKKIIIOOOOJJJKK",
    "...............KKKIIIOOOOJJJKKK",
    "..............KKKIIIOOOOJJJKKK.",
    ".............KKKIIIOOOOJJJKKK..",
    "...........KKKKIIIOOOOJJJKKK...",
    "..........KKKKIIIOOOOJJJKKK....",
    ".........KKKJIIIOOOOJJJKKK.....",
    "........KKKJIIIOOOOJJJKKK......",
    ".......KKKJIIIOOOOJJJKKK.......",
    "......KKKJIIIOOOOJJJKKK........",
    ".....KKKJIIIOOOOJJJKKK.........",
    "....KKKJIIIOOOOJJJJKK..........",
    "...KKKJIIIOOOOJJJJKKK..........",
    "..KKKJIIIOOOOJJJJKKK...........",
    ".KKKJIIIOOOOJJJJKKK............",
    "KKKJIIIOOOOJJJJKKK.............",
    "KKJIFFOOOOJJJJKKK..............",
    "KKJIFFOOOJJJJKKK...............",
    "KKKOOOOOJJJJKKK................",
    ".KKOOOOJJJJKKK.................",
    ".KKJJJJJJJKKK..................",
    ".KKKKKJJJKKK...................",
    "..KKKKKKKKK....................",
    ".....KKKKK....................."
  ] };

  const tuft = { x: -16, y: -27, rows: [
    "..................KKKKK......................",
    ".........KKKKK...KfffffK...KKKKK.............",
    "........KfffffK.KffdddffK.KfffffK............",
    ".......KffiiiffKffddddcffKffiiiffK...........",
    "......KffiiiihfffdddddcbfffiiiihffK..........",
    "......KfiiiiihgffddddccbffiiiiihgfK..........",
    "......KfiiiihhgfbdddccfffhiiiihhgfKKKKKK.....",
    "...KKKKfiiihhhffcffffffghhiiihhhgfKfffffK....",
    "..KfffffhhhhhhfbffdddffhhhhhhhhhffffdddffK...",
    ".KffddfghhhhhffffddddcffhhhhhhhfffbddddcffK..",
    "KffdddfghhhhhfffdddddcbfhhhhhfffbcdddddcbfK..",
    "KfddddfghhhhfffcddddccbfhhhfffbcccddddccbfK..",
    "KfddddfghhhhffbcdddcccbfhfffbcccccdddcccbfK..",
    "KfdddcfghhhhffccccccccffffbcccffffffccccffK..",
    "KfbcccfghhhffccccccccffffccffffgiiiffccffK...",
    "KfbcccfghhhfbcccccccbfffffffgghiiiihffffKK...",
    "KffcccffgggfbcccccccfffffgghhhiiiiihgfffffK..",
    ".KfbcccfgggfbccccccffffghhhhhhiiiihhgfiiiffK.",
    ".KfbcccffggfbcccccbbffhhhhhhhhiiihhhgfiiihffK",
    ".KffccccfggfbbbbbbbffghhhhhhhhhhhhhhffiiihgfK",
    "..KffbbbffgffbbbbbffgghhhhhhhhhhhhgffiiihhgfK",
    "...KffbbbfggfbbbbffggghhhhhhhhhggfffiiihhhgfK",
    "....KffbbffgfbbbbfgggghhhhhhggffffhhhhhhhhffK",
    ".....KffbbfgfbbbffffffffffffffffffhhhhhggffK.",
    "......KffbfffbbffffbbbbbbbfffffbbfffffffffK..",
    ".......KffbffbffbbbccccccccdddffccbbdddffK...",
    "........KffffffbbbbcccccccddddcffccddddcffK..",
    ".........KffffbbbbbccccccdddddcbfcdddddcbfK..",
    "..........KfffbbbbbccccccddddccbfcddddccbfK..",
    "...........KffbbbbbccccccdddcccbfcdddcccbfK..",
    "............KffbbbbbbbbccccccccffffcccccffK..",
    ".............KffbbbbbfffbbbbbbffiiffbbbffK...",
    "..............KfffffffhffffffffiiihfffffK....",
    "...............KfffffgghhhhhhiiiiihgfKKK.....",
    "................KKffffffghhhhiiiihhgfK.......",
    "..................KKffffffghhiiihhhgfK.......",
    "....................KKKfffffghhhhhhffK.......",
    ".......................KKfffffggggfffK.......",
    ".........................KKfffffffffK........",
    "...........................KKffffffK.........",
    ".............................KKKKKK.........."
  ] };

  const band = { x: -9, y: -7, rows: [
    "......K...........",
    ".....KDK..........",
    "....KDDDK.........",
    "...KDADDDK........",
    "..KSWWADDDK.......",
    ".KDSWWWADDDK......",
    "KDDDSWWWADDDK.....",
    ".KDDDSWWDADDDK....",
    "..KDDDSSSDADDDK...",
    "...KDDDSSSDADDDK..",
    "....KDDDSSSDADDDK.",
    ".....KDDDSSSDADDDK",
    ".....KDDDDSSSDDDK.",
    "......KDDDDSSSDK..",
    ".......KDDDDSSSK..",
    "........KDDDKSSK..",
    ".........KDK.KK...",
    "..........K......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 31, y + 35, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const sweep = Math.sin(t * Math.PI / 20);
    const trail = Math.sin((t - 4) * Math.PI / 20);
    tilt(shaft, -15, 15, sweep * .09);
    const x = Math.round(1.3 * sweep);
    bend(tuft, (_, y) => x + (5 - y) * trail * .1, x);
    paint(band, x, x);
    return canvas;
  };
})();
return featherduster_16bit;
},
function(){
const laundrynet_16bit = (() => {
  // 洗濯ネット　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", m: "#991647", r: "#da3973",
    p: "#ff84a9", u: "#ffced5"
  };

  const net = { x: -24, y: -18, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAKKK.",
    "KKKAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAKKK",
    "KKBAACBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAABKK",
    "KKBACCCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCAABKK",
    "KKBACAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBACCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBACCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCWWWCWWWWCWWWWCWWWWCWWWWCWWWWCWWWWCCCCCAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCWWWCWWWWCWWWWCWWWWCWWWWCWWWWCWWWWCCCCCAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCWWWCWWWWCWWWWCWWWWCWWWWCWWWWCWWWWCCCCCAABKK",
    "KKBAWAWWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCWACCAAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBAWCCCWWWCCWWWCCWWWCCWWWCCWWWCCWWWCCWWCAACAABKK",
    "KKBACACWCWCWWCWCWWCWCWWCWCWWCWCWWCWCWWCCACCAAABKK",
    "KKBAACCCWCWWWWCWWWWCWWWWCWWWWCWWWWCWWWCACCCCAABKK",
    "KKBAAACCAWCWWCWCWWCWCWWCWCWWCWCWWCWCWCACACCAAABKK",
    "KKBBAAAACCCAACCCAACCCAACCCAACCCAACCCAACCCAAAABBKK",
    "KKKBBAAACCCAACCCAACCCAACCCAACCCAACCCAACCCAAABBKKK",
    ".KKKBBAWWWWWWWCACCACACCACACCACACCACACCACAAABBKKK.",
    "..KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const zip = { x: -22, y: -18, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KpppppppppppppppppppppppppppppppppppppppK..",
    ".KppppuuuuuuuuuppppppppppppppppppppppppppppK.",
    "KmrppppppppppppppppppppppppppppppppppppppppmK",
    "KmrrrururururururururururururururururururrpmK",
    "KmpppppppppppppppppppppppppppppppppppppppppmK",
    ".KmpppppppppppppppppppppppppppppppppppppppmK.",
    "..KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const slider = { x: -4, y: -4, rows: [
    "..KKKKK..",
    ".KDBBBDK.",
    "KDWWWCCDK",
    "KDBAABBDK",
    "KDDDBDDDK",
    ".KDWWCDK.",
    ".KDAABDK.",
    ".KDDDBDK.",
    ".KDDDBDK.",
    ".KDDBDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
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
    const t = frame % 50;
    const open = pulse(t, 4, 18, 22, 42);
    bend(net, (_, y) => Math.sin(y * .25) * open);
    paint(zip);
    const x = 15 - Math.round(27 * open);
    for (let i = x; i < 18; i++) {
      const gap = Math.round(2 * open * Math.sin(Math.PI * (i - x) / (18 - x)));
      for (let y = -gap; y <= gap; y++) dot(i, y - 14, "D");
    }
    paint(slider, x, -14);
    return canvas;
  };
})();
return laundrynet_16bit;
},
function(){
const lintroller_16bit = (() => {
  // 粘着クリーナー　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const holder = { x: -24, y: -27, rows: [
    ".......KKK................",
    "......KKKKKK..............",
    "....KKKKEKKKK.............",
    "...KKKKEERMKKK............",
    "..KKKEERWWWEKKKK..........",
    "..KKEERRWWWRRKKKK.........",
    "..KKMEERRPPPPRMKKK........",
    "..KKMMEERRPPPPRMKKKK......",
    "..KKMMMEERRRPPPRRKKKK.....",
    "..KKKMMMMERRRPPPPRMKKK....",
    "...KKKMMMMERRRPPPPRMKKKK..",
    "....KKKDMMMEERRRPPPRRKKKK.",
    ".....KKKKMMMEERRRPPRRRMKKK",
    "......KKKKMMMEERRRRRREDDKK",
    "........KKKMMMEERRRREDDDKK",
    ".......KKKAWAMMMEREEDDDKKK",
    "......KKKAWAAAMMMEEDDDKKK.",
    "......KKDWAAAKKMMMDDDKKK..",
    ".....KKKAWAADKKKKDDDKKK...",
    "....KKKAWAAAKKKKKDDKKK....",
    "....KKDWAAAKKK.KKKKKK.....",
    "...KKKWAAADKK...KKKK......",
    "..KKKAWAAAKKK.............",
    ".KKKAWAAAKKK..............",
    ".KKDWAAAKKK...............",
    "KKKAWAADKK................",
    "KKDWAAAKKK................",
    "KKDWAADKK.................",
    "KKDWAADKK.................",
    "KKDWAADKK.................",
    "KKDWAADKK.................",
    "KKDWAADKK.................",
    "KKDWAADKK.................",
    "KKDWAADKKKKKKK............",
    "KKDWAADKKKKKKKK...........",
    "KKDWAADDDDDDDKKK..........",
    "KKDWWWWAAAAAAAKKK.........",
    "KKDAAAAAAAAAAADKK.........",
    "KKKAAAAAAAAAAAKKK.........",
    ".KKKDDDDDDDDDKKK..........",
    "..KKKKKKKKKKKKK...........",
    "...KKKKKKKKKKK............"
  ] };

  const paper = { x: -17, y: -3, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKK....",
    "...KKKBAAAAAAAAAAAAAAAAAAAAAABBCCCBBKKK...",
    "..KKKBCCCCCCCCCCCCCCCCCCCCCCBBWWWCCBBKKK..",
    "..KKBBWWWWWWWWWWWWWWWWWWWWWBBWWWWWCCBBKK..",
    ".KKKBBWWWWWWWWWWWWWWWWWWWWWBWWWWWWWCABKKK.",
    ".KKBBBWWWWWWWWWWWWWWWWWWWWBAWWWWBWWCCABKK.",
    ".KKBBBWWWWWWWWWWWWWWWWWWWWBAWWWBBBWCCABKK.",
    "KKKBBCWWWWWWWWWWWWWWWWWWWWBWWWBDBBBWCABKK.",
    "KKBBBCWWWWWWWWWWWWWWWWWWWWBWWWDDDBBWCCBKKK",
    "KKBBBCWWWWWWWWWWWWWWWWWWWBAWWBDDDSBBCCABKK",
    "KKBBBCCCCCCCCCCCCCCCCCCCCBAWWDDDSSSBCCABKK",
    "KKBBBCCCCCCCCCCCCCCCCCCCCBAWWDDSSSSSCCABKK",
    "KKBBBCCCCCCCCCCCCCCCCCCCCBACWDDSSSSSCCABKK",
    "KKBBBCCCCCCCCCCCCCCCCCCCCBAAWBDSSSSSCAABKK",
    "KKBBBBCCCCCCCCCCCCCCCCCCCCBAWWDDSSSCCABKKK",
    "KKKBBBCCCCCCCCCCCCCCCCCCCCBACWBDBSBCCABKK.",
    ".KKBBBCCCCCCCCCCCCCCCCCCCCBAACWBBBCCAABKK.",
    ".KKBBBBAAAAAAAAAAAAAAAAAAABAACCCBCCCAABKK.",
    ".KKKBBBAAAAAAAAAAAAAAAAAAAABAACCCCCAABKKK.",
    "..KKBBBAAAAAAAAAAAAAAAAAAAABBAACCCAABBKK..",
    "..KKKBBBSSSSSSSSSSSSSSSSSSSSBBAAAAABBKKK..",
    "...KKKBBSSSSSSSSSSSSSSSSSSSSSBBAAABBKKK...",
    "....KKKBBSSSSSSSSSSSSSSSSSSSSSSBBBKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const tear = { x: -11, y: 0, rows: [
    "SS..SS..SS..SS..SS"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const roll = Math.sin(t * Math.PI / 22);
    const dx = Math.round(3 * roll);
    paint(holder, dx);
    paint(paper, dx);
    paint(tear, dx, 10 + Math.round(8 * roll));
    return canvas;
  };
})();
return lintroller_16bit;
},
function(){
const toiletbrush_16bit = (() => {
  // トイレブラシ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const stick = { x: -23, y: -24, rows: [
    "......KKKKK.....................",
    ".....KKKKKKKKK..................",
    "....KKKcccKKKKK.................",
    "...KKKcccccccKKK................",
    "..KKKccKKKccccKK................",
    ".KKKccKKKKKdccKKK...............",
    "KKKccKKK.KKKdccKKK..............",
    "KKbbcKK...KKdcccKKK.............",
    "KKabbKKK.KKKWdccaKK.............",
    "KKKabbKKKKKcdWdccKKK............",
    ".KKKabbKKKcccWddccKKK...........",
    "..KKKabbccccccWdccbKK...........",
    "...KKKabbcccccdddccKKK..........",
    "....KKKabbcccccdddccKKK.........",
    ".....KKKabbcccccddccbKK.........",
    "......KKKabbccccdddccKKK........",
    ".......KKKabbccccdddccKKK.......",
    "........KKKabbccccdddcbKK.......",
    ".........KKKabbccccddccKKK......",
    "..........KKKabbcccdddccKKK.....",
    "...........KKKabbcccddccbKK.....",
    "............KKKabbcccccccKKKKK..",
    ".............KKKabbccccccbKKKKK.",
    "..............KKKabbcccabbbbaKKK",
    "...............KKKabbcadddnnnaKK",
    "................KKaabbacccccbaKK",
    "................KKKaabacccccbaKK",
    ".................KKKaaabcccbbaKK",
    "..................KKKaaabbbbaaKK",
    "...................KKKaaaaaaaaKK",
    "....................KKKaaaaaaKKK",
    ".....................KKKaaaaKKK.",
    "......................KKKaKKKK..",
    ".......................KKKKKK...",
    "........................KKK....."
  ] };

  const head = { x: -6, y: -6, rows: [
    "...........KKKKK.................",
    ".......KKKKKKKKKK................",
    "......KKKKKKCCCKKKKK.............",
    "...KKKKKCCCKCCCKKKKKK............",
    "..KKKKKKCCCKCCCKCCCKK............",
    "..KKCCCKCCCCACCCCACKKKK..........",
    "..KKCCCWWWCCCCAAACCKKKKK.........",
    ".KKKCCWWWWWCCCCACCCCCCKKK........",
    "KKKKSWWWWWWWCCACCCCCCCCKK........",
    "KKCCCWWWCCCWWACCACCCCCCKKKK......",
    "KKCCCWWWCCCWWWCCCCAACCAKKKKK.....",
    "KKCCCCWWCCWWWWWCCCCACACCCCKKK....",
    "KKSSCCCWSWWWWWWWCCCCACCCCCCKK....",
    "KKCCACCCCWWWCCCWWWCAACCCCCCKKKK..",
    "KKCCCCCCCWWWCCCWWWACCCAACCCKKKKK.",
    "KKCCCACCCCCAACWWWWWCCCCAACSACCKK.",
    "KKSSSASSCCAAAWWWWWWWCCCCAAACCCKK.",
    "KKKKCCCCCCAACWWWWWWWWWCCAABCCCKK.",
    ".KKKCCSCCAAACWWWWWWWWWCCAABCCSKKK",
    "..KKCSCCCAACCCWAAWWWWCCACAASSCCKK",
    "..KKSSSSSASSCCACAWWWCCCCCAABCCCKK",
    "..KKSKKKCCCCACCACWWCCCCCWWABCCCKK",
    "..KKKKKKCCCCCCAACCCCCCCWWWBBSSSKK",
    "...KKKKKCCCSCAACCCCAACWWWABCCCKKK",
    "......KKSSSSSAACCCAAAWWWAABCCCKK.",
    "......KKKKSKCCAAACAACWWAABBCCCKK.",
    ".......KKSKKCCCAAAACAAAABBCSSSKK.",
    ".......KKKKKCCCSBACAABBAACCKKKKK.",
    "........KKKKSSSKSCCBBBAAACCKKKK..",
    "..........KKKKKSCCCKCCAASSSKK....",
    "...........KKKKSSSSKCAAAKKKKK....",
    "............KKSKKKKKSAAKKKKK.....",
    "............KKKKKKKKKKKKK........",
    ".............KKK...KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 31, 1, 1);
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
    const t = frame % 42;
    const press = pulse(t, 4, 14, 19, 34);
    const twist = Math.sin(t * Math.PI / 7) * press;
    tilt(stick, 5, 7, twist * .12, Math.round(2 * press), Math.round(3 * press));
    stretch(head, 11, 22, 1 + .1 * press, 1 - .11 * press, Math.round(2 * twist));
    return canvas;
  };
})();
return toiletbrush_16bit;
},
function(){
const doorchain_16bit = (() => {
  // ドアチェーン　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };

  const locks = { x: -26, y: -19, rows: [
    "...KKKKKKKKKK........................................",
    "..KKKKKKKKKKKK.......................................",
    ".KKKBBBBBBBBKKK......................................",
    "KKKBWWWWAAAABKKK.....................................",
    "KKDSSSSBBBSSBDKK.....................................",
    "KKDSCCCWWASSBDKK.....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "KKDSCCDAAADSBDKK....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKDSCCCAAASSBDKK...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "KKDSCCCSDSSSBDKK..KKKBWWWWWWWWWWWAAAAAAAAAAAAAAAABKKK",
    "KKDSCCCSSSSSBDKK..KKDSSCCDDDCCCCWWWWWWCCCCCCCCCSSBDKK",
    "KKDSCCCSSSSSBDKK..KKDSSDDKKKDDCCCCCCCCCCCCCCCCCSSBDKK",
    "KKDSCCCSSSSSBDKK..KKDSDDKKKKKDDSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSCCDDDDDDBDKK..KKDSDKKKKKKKDDDDDDDDDDDDSSSBBBSBDKK",
    "KKDSCCDBBBBDBDKK..KKDDKKKKKKKKKDKKKKKKKKKKDSCWWASBDKK",
    "KKDSCCDBBBBDBDKK..KKDDKKKKKKKKKDKKKKKKKKKKKSDAAADBDKK",
    "KKDSCCDBBBBDBDKK..KKDDKKKKKKKKKDKKKKKKKKKKDSSAAASBDKK",
    "KKDSCCDDDDDDBDKK..KKDSDKKKKKKKDDDDDDDDDDDDSSSSDSSBDKK",
    "KKDSCCCSSSSSBDKK..KKDSDDKKKKKDDSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSCCCSSSSSBDKK..KKDSSDDKKKDDSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSCCCSSSSSBDKK..KKDSSSSDDDSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSCCCBBBSSBDKK..KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKDSCCCWWASSBDKK..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDSSSDAAADSBDKK...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKDSSSSAAASSBDKK....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "KKDBSSSSDSSBBDKK.....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "KKKDBBBBBBBBDKKK.....................................",
    ".KKKDDDDDDDDKKK......................................",
    "..KKKKKKKKKKKK.......................................",
    "...KKKKKKKKKK........................................"
  ] };

  const link = { x: -5, y: -4, rows: [
    "....KKK....",
    "..KKDDDKK..",
    ".KAWWWAADK.",
    "KDDDDDDDDDK",
    "KDCKDDDKDDK",
    "KDCDDDDDDDK",
    ".KDDSSSSDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  const edgeLink = { x: -5, y: -2, rows: [
    "..KKKKKKK..",
    ".KCCCCCCSK.",
    "KDAAAAAASDK",
    ".KDDDDDDDK.",
    "..KKKKKKK.."
  ] };

  const pin = { x: -5, y: -5, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KDACCCAAADK",
    "KDAAAAAAADK",
    "KDDAAAAADDK",
    ".KDDAAADDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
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
    const t = frame % 48;
    const slide = pulse(t, 3, 18, 26, 43);
    paint(locks);
    const end = 1 + Math.round(13 * slide);
    const depth = 21 - 6 * slide;
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const x = Math.round(-18 + (end + 18) * (.5 - .5 * Math.cos(Math.PI * u)));
      const y = Math.round(-5 + depth * Math.sin(Math.PI * u));
      const angle = Math.atan2(depth * Math.cos(Math.PI * u), (end + 18) * .5 * Math.sin(Math.PI * u));
      tilt(i % 2 ? link : edgeLink, 0, 0, angle, x, y);
    }
    paint(pin, -18, -5);
    paint(pin, end, -5);
    return canvas;
  };
})();
return doorchain_16bit;
},
function(){
const coolerbox_16bit = (() => {
  // クーラーボックス　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };

  const box = { x: -23, y: -15, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "KKKSWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCSKKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASBKK",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBAAACCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAASBKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBSASSSSSSSSSSSSSDDDDDDDDDDDSSSSSSSSSSSSSSSBKK",
    "KKKBSSSSSSSSSSSSSSDDDDDDDDDDDSSSSSSSSSSSSSSBKKK",
    "KKKKBBBBBBBBBBBBBBDDDDDDDDDDDBBBBBBBBBBBBBBKKKK",
    ".KKaKKKKKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKKKKKaKK.",
    ".KKabbbbbbbbbbbbbbDDDDDDDDDDDbbbbbbbbbbbbbaaKK.",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcnndddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcdddddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcdddddcccccccccccccccccccccccbbdccbbbaaKK.",
    ".KKabcccccccccccccccccccccccccccccbbcccbbbaaKK.",
    ".KKabbccccccccccccccccccccccccccccccccbbbbaaKK.",
    ".KKabbbccccccccccccccccccccccccccccccbbbbbaaKK.",
    ".KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKK.",
    ".KKKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaKKK.",
    "..KKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKK..",
    "..KKKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const handle = { x: -24, y: -25, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKK..............",
    ".....KKKKKKKKKBSSSSSSSSSSSSSSSSSSSBKKKKKKKKK.....",
    "....KBAAAAAAABWWWWWWWWCCCCCCCCCCCCCBAAAAAAABK....",
    "...KBWWWWWWWWBAAAAAAAAAAAAAAAAAAAASBCCCCCCCABK...",
    "..KBAWWWWWWWWBSAAAAAAAAAAAAAAAAAASSBCCCCCCCCABK..",
    ".KWWCCCCCCCCCBBSSSSSSSSSSSSSSSSSSSBBCCCCCCCCCABK.",
    "KBWWCCCKKKKKKKBBBBBBBBBBBBBBBBBBBBBKKKKKKKCCCCABK",
    "KBWWCCK.......KKKKKKKKKKKKKKKKKKKKK.......KCCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCCABK",
    "KBWWCK.....................................KCAABK",
    "KBBAAK.....................................KAABBK",
    ".KBBAK.....................................KABBK.",
    "..KBBK.....................................KBBK..",
    "...KBK.....................................KBK...",
    "....K.......................................K...."
  ] };

  const fittings = { x: -25, y: -1, rows: [
    "...KKK.......................................KKK...",
    "..KAAAK.....................................KAAAK..",
    ".KCWWAAK...................................KCWWAAK.",
    "KDCWWAADK.................................KDCWWAADK",
    "KDCCCAADK.................................KDCCCAADK",
    "KDDAAADDK.................................KDDAAADDK",
    ".KDDDDDK...................................KDDDDDK.",
    "..KDDDK.....................................KDDDK..",
    "...KKK.......................................KKK..."
  ] };

  const latch = { x: -5, y: -5, rows: [
    "..KKKKKKK..",
    ".KDAAAAADK.",
    "KDWWWCCCCDK",
    "KDSAAAAAADK",
    "KDSSSSSSADK",
    "KDSSSSSSADK",
    "KDSSSSSSADK",
    "KDASSSSSADK",
    "KDDAAAAADDK",
    ".KDDDDDDDK.",
    "..KKKKKKK.."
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
    const up = pulse(t, 0, 8, 9, 23) - 1.65 * pulse(t, 24, 31, 33, 47);
    const height = .85 + up * .19;
    paint(box);
    stretch(handle, 0, 3, 1, height);
    paint(fittings);
    paint(latch, 0, -Math.round(2 * pulse(t, 19, 23, 24, 29)));
    return canvas;
  };
})();
return coolerbox_16bit;
},
function(){
const messkit_16bit = (() => {
  // 飯ごう　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", D: "#403048", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", Y: "#f0eea5", V: "#293026",
    N: "#53662c", U: "#8b9c41", L: "#bfcd65"
  };

  const bail = { x: -22, y: -26, rows: [
    "..................KKKKKKKKK..................",
    "..............KKKKSSSSSSSSSKKKK..............",
    "............KKSSSSCCCCCCCCCSSSSKK............",
    "...........KSSCCCCSSSSSSSSSCCCCSSK...........",
    ".........KKSCCCSSSKKKKKKKKKSSSCCCSKK.........",
    "........KSSCCSSKKK.........KKKSSCCSSK........",
    ".......KSCCSSKK...............KKSSCCSK.......",
    "......KSCCSKK...................KKSCCSK......",
    ".....KSCCSK.......................KSCCSK.....",
    "....KSCCSK.........................KSCCSK....",
    "....KSCSK...........................KSCSK....",
    "...KSCSK.............................KSCSK...",
    "..KSCSK...............................KSCSK..",
    "..KSCSK...............................KSCSK..",
    ".KSCCSK...............................KSCCSK.",
    ".KSCSK.................................KSCSK.",
    ".KSCSK.................................KSCSK.",
    "KSCCSK.................................KSCCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSK...................................KSCSK",
    "KSCSKK.................................KKSCSK",
    "KSCCSSK...............................KSSCCSK",
    ".KSSCCSK.............................KSCCSSK.",
    "..KKSSK...............................KSSKK..",
    "....KK.................................KK...."
  ] };

  const tin = { x: -22, y: -9, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKKK....",
    "...KKKKKVNNNNNNNNNNNNNNNNNNNNNNNNNNVVKKKKK...",
    "..KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK..",
    ".KKKAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAAKKK.",
    "KKKCWWAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVCWWAAKKK",
    "KKDCWWAADUUUUUUUUUUUNNVVNUULLUUUUUUNDCWWAADKK",
    "KKDCCCAADLLLUUUUUUUUNNVVNUULLUUUUUUNDCCCAADKK",
    "KKDDAAADDLUUUUUUUUUUNNVVNUULLUUUUUUNDDAAADDKK",
    "KKKDDDDDULUUUUUUUUUUNNVVNUULLUUUUUUNNDDDDDKKK",
    ".KKKDDDNULLLUUUUUUUUNNVVNUULLUNNNNNNNNDDDKKK.",
    "..KKKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKKK..",
    "...KKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUULLUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUUUUUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUUUUUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUUUUUNNNNNNNNVVKK...",
    "...KKVNNULLLUUUUUUUUNNVVNUUUUUNNNNNNNNVVKK...",
    "...KKVNNUUUUUUUUUUUUNNVVNUUUUUUUUUUNNNVVKK...",
    "...KKVNNUUUUUUUUUUUUNNVVNUUUUUUUUUUNNNVVKK...",
    "...KKVNNUUUUUUUUUUUUNNVVNUUUUUUUUUUNNNVVKK...",
    "...KKVNNNUUUUUUUUUUNNNVVNNUUUUUUUUNNNNVVKK...",
    "...KKKVNNNUUUUUUUUNNNNNNNNNUUUUUUNNNNVVKKK...",
    "....KKVNNNNUUUUUUNNNNNNNNNNNUUUUNNNNNNVKK....",
    "....KKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVKK....",
    "....KKVVVNNNNNNNNNNNVVVVVNNNNNNNNNNNVVVKK....",
    "....KKKVVVVVNNNNNVVVVVKVVVVVNNNNNVVVVVKKK....",
    ".....KKKKVVVVVVVVVVVKKKKKVVVVVVVVVVVKKKK.....",
    "......KKKKKKVVVVVKKKKKKKKKKKVVVVVKKKKKK......",
    "........KKKKKKKKKKKKK...KKKKKKKKKKKKK........",
    "...........KKKKKKK.........KKKKKKK..........."
  ] };

  const lid = { x: -19, y: -18, rows: [
    "........KKKKKKK.........KKKKKKK........",
    "....KKKKNNNNNNNKKKKKKKKKNNNNNNNKKKK....",
    "..KKNNNNLLLLLLLVVVVVVVUUUUUUUUUNNNNKK..",
    ".KNNLLLYYYYYLLLNNNNNNNNUUUUUUUUUUUUNNK.",
    ".KNLLLLLLLLLLLLNNNNNNNNUUUUUUUUUUUUUNK.",
    "KNNNLLLLLLLLLLLNNNNNNNNUUUUUUUUUUUUNNNK",
    ".KNNNNNNLLLLLLLNNNNNNNNUUUUUUUUNNNNNNK.",
    ".KNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNK.",
    "KVULLLLLNNNNNNNNNNNNNNNNNNNNNNNNNNNUVVK",
    "KVULLLLLNNNNNNNUUUUNNUUUNNNNNNNUUUUUVVK",
    "KVULLLLLUUUUUUUUUUUNNUUUUUUUUUUUUUUUVVK",
    ".KVUUUUUUUUUUUUUUUUNNUUUUUUUUUUUUUUVVK.",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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
    const sway = Math.sin(t * Math.PI / 27);
    const rise = Math.round(2 * pulse(t, 8, 18, 21, 32));
    stretch(bail, 0, 1, 1, .99 + .045 * sway);
    paint(tin);
    paint(lid, 0, -rise);
    return canvas;
  };
})();
return messkit_16bit;
},
function(){
const tarpshelter_16bit = (() => {
  // タープ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", A: "#acbfdf",
    M: "#7a1536", E: "#bd1734", R: "#f33743", H: "#7e3823",
    J: "#9e3921", O: "#ee5b16", T: "#ff8624", G: "#ffac32",
    Y: "#fff393", I: "#ffd588"
  };

  const support = { x: -27, y: -12, rows: [
    "..............K.......................................",
    ".............KBK.........................KK...........",
    "............KABK........................KABK..........",
    "............KHBK........................KHBK..........",
    "...........KTHBK........................KHTK..........",
    "...........KTABK........................KATK..........",
    "..........KTHABK........................KAHTK.........",
    "..........KTKABK........................KABTK.........",
    ".........KTHKABK........................KABHTK........",
    ".........KTHKABK........................KABHTK........",
    ".........KTKKABK........................KABKTK........",
    "........KTHKKABK........................KABKHTK.......",
    "........KTHKKABK........................KABKHTK.......",
    ".......KTHK.KABK........................KABKKHTK......",
    ".......KTHK.KABK........................KABKKHTK......",
    ".......KTK..KABK........................KABK.KTK......",
    "......KTHK..KABK........................KABK.KHTK.....",
    "......KTHK..KABK........................KABK.KHTK.....",
    ".....KTHK...KABK........................KABK..KHTK....",
    ".....KTHK...KABK........................KABK..KHTK....",
    ".....KTK....KABK........................KABK...KTK....",
    "....KTHK....KABK........................KABK...KHTK...",
    "....KTHK....KABK........................KABK...KHTK...",
    "...KTHK.....KABK........................KABK....KHTK..",
    "...KTHK.....KABK........................KABK....KHTK..",
    "...KTHK.....KABK........................KABK....KHTK..",
    "..KTHK......KDBK........................KDBK.....KHTK.",
    "..KTHK......KDBK........................KDBK.....KHTK.",
    ".KTHK.......KDBK........................KDBK......KHTK",
    "KBBBK.......KDBK........................KDBK.....KBBBK",
    "KBBBK.......KDDK........................KDDK.....KBBBK",
    ".KKK.........KK..........................KK.......KKK."
  ] };

  const canopy = { x: -25, y: -20, rows: [
    ".........KKKKK.......................KKKKK.........",
    "........KKKKKKK.....................KKKKKKK........",
    "........KKHHHKKK....................KKHHHKK........",
    "........KKHHHKKKKK................KKKKHHHKK........",
    "........KKHHHEMKKKKKKKK......KKKKKKKKEHHHKK........",
    "........KKEYGGGOMKKKKKKKKKKKKKKKKKKMGGOEEKK........",
    ".......KKKTTTTGGGGMMMMKKKKKKKKMMMMGGGOOOEKKK.......",
    ".......KKEITTTTGGGGGGGGGGMMMMMEEGGGGOOOOEEKK.......",
    "......KKKTITTTTTYYYYYGGGGGGGGGGGGGGOOOOOOEKKK......",
    "......KKEIITTTTTTTGGGGGGGGGGGGGGGOOOOOOOOEMKK......",
    ".....KKKTIITTTTTTTTTGGGGGGGGGGGGOOOOOROOOOEKK......",
    ".....KKEIIITTTTTTTTTTTTTTOOOOOOOOOOOOOROOOEKKK.....",
    ".....KKTIITTTTTTTTTTTTTTTOOOOOOOOOOOOOROOOOEKK.....",
    "....KKKYIITTTTTTTTTTTTTTOOOOOOOOOOOOOOOROOOEKKK....",
    "....KKTYTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOROOOOMKK....",
    "...KKKYTTTTTTTTTTTTGGGGOOOOOOOOOOOOOOOOOROOOEKKK...",
    "...KKTYTTTTTTGGGGGGOOOOOOOOOOOOOOOOOOOOOROOOOMKK...",
    "..KKKTTTTGGGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOROOOEKK...",
    "..KKTTGGGTOOOOOOOOJJJJJJJJJJJJJJJEEEEOOOOOOOOOKKK..",
    ".KKKTTTTOOOOOOOJJJJJJJJJJJJJJJJJJJJJJEEEOOOOOOMKK..",
    ".KKTTTOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJEEOOOOOKKK.",
    "KKKTOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJEEEOOMKK.",
    "KKOOOEJJJJJJJJJJJJJJKKKKKKKKKKKKJJJJJJJJJJJJEEEEKKK",
    "KKEEJJJJJJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJJJEEMKK",
    "KKJJJKKKKKKKKKKKKKKKK..........KKKKKKKKKKKKKKJJJMKK",
    "KKKKKKKKKKKK............................KKKKKKKKKKK",
    ".KKKKK......................................KKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const breeze = Math.sin(t * Math.PI / 20);
    paint(support);
    canopy.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = canopy.x + i;
        const lift = Math.round((2.4 - Math.abs(x) * .13) * breeze);
        dot(x, j + canopy.y - lift, row[i]);
      }
    });
    return canvas;
  };
})();
return tarpshelter_16bit;
}
]);
