window.pixelBatch("2001-16bit",[
function(){
const giraffe_plain_16bit = (() => {
  // キリン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", H: "#713027", J: "#aa5023",
    O: "#e18425", T: "#ef9945", G: "#ffbd39", Y: "#fff38b",
    I: "#ffe4a5", F: "#fff1ca"
  };

  const tail = { x: 3, y: 29, rows: [
    "...........K...",
    "..........KJK..",
    "..........KJJK.",
    "..........KJJJK",
    ".........KJJJJK",
    ".........KJJJJK",
    ".........KJJJK.",
    ".........KJJJK.",
    "........KJJJJK.",
    "........KJJJJK.",
    ".......KJJJJK..",
    ".......KJJJJK..",
    "......KJHJJK...",
    "....KKHHHJK....",
    "...KHHOHHHK....",
    "..KHHOHHHHK....",
    "..KHOHHHHK.....",
    ".KHOHHHHHK.....",
    ".KHHHHHHK......",
    "KHHHHKKK.......",
    ".KKKK.........."
  ] };

  const calves = { x: 15, y: 30, rows: [
    ".................KKKK........",
    "................KKKKKKK......",
    "...KKK..........KKJJKKKKK....",
    "..KKKKK.........KKJJJJKKKK...",
    "..KKJKKK........KKJJJJJJKK...",
    "..KKJJKKK.......KKJJJJJJKK...",
    "..KKJJJKK.......KKJJJJJJKK...",
    ".KKKJJJKKK......KKJJJJJJKK...",
    ".KKJJJJJKK......KKJJJJJJKK...",
    ".KKJJJJJKK......KKJJJJJJKKK..",
    ".KKJJJJJKK......KKJJJJJJJKK..",
    ".KKJJJJJKK......KKJJJJJJJKK..",
    ".KKJJJJJKK......KKJJJJJJJKK..",
    "KKKJJJJKKK......KKJJJJJJJKK..",
    "KKJJJJJKK.......KKJJJJJJJKK..",
    "KKJJJJJKK.......KKJJJJJJJKK..",
    "KKJJJJJKK.......KKJJJJJJJKK..",
    "KKJJJJJKK.......KKJJJJTTJKKK.",
    "KKJJJTTKKK......KKKJJJTTJJKK.",
    "KKKJJTTJKK.......KKJJJTTJJKK.",
    ".KKJJTTJKK.......KKJJJTTJJKK.",
    ".KKJJTTJKK.......KKKJJTTJJKK.",
    ".KKJJTTJKKK.......KKJJTTJJKKK",
    ".KKKHHHHHKK.......KKJHHHHHHKK",
    "..KKHHHHHKK.......KKKHHHHHHKK",
    "..KKHHHHHKK........KKHHHHHHKK",
    "..KKKKKKKKK........KKKKKKKKKK",
    "...KKKKKKK..........KKKKKKKK."
  ] };

  const coat = { x: 9, y: 8, rows: [
    ".......................KKKKKKK...",
    "......................KKKKKKKKKK.",
    "......................KKOGGGHKKKK",
    ".....................KKKOIIIIIGKK",
    ".....................KKOGGIIIIGKK",
    "....................KKKOGGIIIIGKK",
    "....................KKOGGGGIIIGKK",
    "...................KKKOGGGHHIIOKK",
    "...................KKOGGGHHHHGOKK",
    "..................KKKOGGGHHHHGKKK",
    "..................KKOGGGGGHHIGKK.",
    ".................KKKOGGGGGGIIGKK.",
    ".................KKOGGGGGGIIIGKK.",
    "................KKKOGGGJJGIIIGKK.",
    "................KKOGGGJJJJIIIOKK.",
    "...............KKKOGYGJJJJIIIOKK.",
    "...........KKKKKKOGYYGGJJGIIGOKK.",
    ".......KKKKKKKKKKYYYGGGGGGIIGOKK.",
    ".....KKKKKKKGGGGYYYYGGJGGGGIGOKK.",
    "...KKKKKGGGGYYYYYYYGGJJJGGGIGOKK.",
    "..KKKKGYYYYYYYYYYGGJJJJJJGGGGKKK.",
    ".KKKGGYYYYYYJJYOGGJJJJJJJJGGOKK..",
    ".KKGGGYYYYJJJJJOGGJJJJJJJJGGOKK..",
    "KKKGGYYYYGJJJJJGGGGJJJJJJGGGOKK..",
    "KKGGYJJJGGJJJJJJGGGJJJJJJGGGOKK..",
    "KKGGJJJJJGJJJJJGGGGJJJGGGGGOOKK..",
    "KKGGJJJJJGJJJJJGGGGGGOOOOOOOOKK..",
    "KKOGJJJJJOOOJJGGJJGGGGGOOOOOOKK..",
    "KKKGGJJJGGOOGGGJJJJGGGGGGOOOKKK..",
    ".KKGGGGGGGOGGGGJJJJGGGGGGOOOKK...",
    ".KKGGGGGGOOGGGGGJJGGGJJGGOOKKK...",
    "KKKGGGGGGOGIIIIIIIIGJJJJOOOKK....",
    "KKGGJJGGOOOOIIIIIIIGJJJJOOKKK....",
    "KKGJJJJGOOOOIIIIIIIGJJJJOOKK.....",
    "KKGJJJJOOKKKOOOOOOOGGJJGOOKK.....",
    "KKGGJJGOOKKKKKKKKKKGGGGGOOKK.....",
    "KKGGGGOOKKKKKKKKKKKOGGGOOKKK.....",
    "KKGGGGOOKK.......KKKGGGOOKK......",
    "KKGGGGOOKK........KKGGGOOKK......",
    "KKGIIIOOKK........KKIIIOOKK......",
    "KKGIIIOOKK........KKIIIOOKK......",
    "KKOIIIGOKK........KKIIIOOKK......",
    "KKOIIIGOKKK.......KKIIIGOKKK.....",
    "KKKIIIGOOKK.......KKIIIGOOKK.....",
    ".KKIIIGOOKK.......KKIIIGOOKK.....",
    "KKKJJJJHOKK......KKKJJJJHOKK.....",
    "KKHJJJJHHKK......KKHJJJJHHKK.....",
    "KKHHHHHHHKK......KKHHHHHHHKK.....",
    "KKKHHHHHOKK......KKKHHHHHOKK.....",
    ".KKKKKKKKKK.......KKKKKKKKKK.....",
    "..KKKKKKKK.........KKKKKKKK......"
  ] };

  const ear = { x: 25, y: 5, rows: [
    ".KKKKKKKK......",
    "KOOOOOOOOK.....",
    "KOYYYYYOOOKK...",
    ".KOYYYYYYYOOK..",
    ".KOOHHHHYYYYOK.",
    "..KOOHHHHHOOOOK",
    "..KOOOHHHHHOOK.",
    "...KOOOOOOOOOK.",
    "....KKOOOOOOK..",
    "......KKKKKK..."
  ] };

  const head = { x: 31, y: -2, rows: [
    "...KKK.......KKK..........",
    "..KKKKK.....KKKKK.........",
    ".KKKHKKK...KKKHKKK........",
    "KKKOOHKKK.KKKOOHKKK.......",
    "KKHHHHHKK.KKHHHHHKK.......",
    "KKKHHHKKKKKKKHHHKKK.......",
    ".KKKHOKKKKKKKGHKKK........",
    "..KKOOKKGGGGGGGKKK........",
    "..KKOOGYYYYYGGGKKKK.......",
    ".KKKGYYYYYYYYYGGGKKK......",
    ".KKGYYYYYYYYYYYJGGKK......",
    "KKKGGYYYYYYYYYGJGGKKK.....",
    "KKGGGGGYYYYYGGGGGGGKKKK...",
    "KKGGJJGGGGGGGGGGIIIKKKKK..",
    "KKGJJJJGGGGGGIIIIIFFFIKKK.",
    "KKOJJJJGGGGGIIIIIIIIIIIKKK",
    "KKKGJJGGGGGIIIIIIIIHHIIIKK",
    ".KKOGGGGGGGIIIIIIIIHHIIIKK",
    ".KKKOOGGGGGIIIIIIIIIIIIIKK",
    "..KKKOOOGGGTIIHIIIIIIIITKK",
    "...KKKOOOOOOTIIHHHHIIITKKK",
    "....KKKKOOOOTTTTIIITTTTKK.",
    ".....KKKKKKKKTTTTTTTTTKKK.",
    ".......KKKKKKKKKTTTKKKKK..",
    "............KKKKKKKKKKK...",
    "...............KKKKK......"
  ] };

  const eye = { x: 39, y: 10, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const lid = { x: 39, y: 13, rows: [
    "KKKKK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const sway = Math.sin(t * Math.PI / 30);
    const flick = pulse(t, 14, 22, 24, 32);
    tilt(tail, 14, 31, .26 * sway + .13);
    paint(calves);
    paint(coat);
    const h = Math.round(sway);
    tilt(ear, 36, 11, -.68 * flick, 0, h);
    paint(head, 0, h);
    paint(t >= 36 && t < 39 ? lid : eye, 0, h);
    return canvas;
  };
})();
return giraffe_plain_16bit;
},
function(){
const zebra_plain_16bit = (() => {
  // シマウマ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#2b253d", B: "#585274", S: "#8887a7",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5"
  };

  const tail = { x: 1, y: 20, rows: [
    "................K.",
    "...............KBK",
    ".............KKBBK",
    "............KBBBBK",
    "...........KBBBBBK",
    "...........KBBBBK.",
    "..........KBBBBBK.",
    "..........KBBBBBK.",
    ".........KBBBBBBK.",
    ".........KBBBBBK..",
    "........KBBBBBK...",
    ".......KKDDBBK....",
    ".....KKDDDDBBK....",
    "....KDDSDDDBK.....",
    "...KDDSDDDDK......",
    "...KDSDDDDDK......",
    "..KDSDDDDDDK......",
    ".KDDDDDDDDK.......",
    ".KDDDDDDDK........",
    "KDDDDDDKK.........",
    ".KKKKKK..........."
  ] };

  const far = { x: 17, y: 27, rows: [
    "....................KKKK........",
    "...................KKKKKKK......",
    ".KKKKKKK...........KKSSKKKKK....",
    "KKKKKKKKK..........KKSSSSKKKK...",
    "KKSSSSSKK..........KKSSSSSSKK...",
    "KKSSSSSKK..........KKSSSSSSKK...",
    "KKSSSSSKK..........KKSSSSSSKK...",
    "KKSSSSSKK..........KKSSSSSSKK...",
    "KKSSSSSKK..........KKSSSSSSKK...",
    "KKSSDDDKKK.........KKKSSSSSKKK..",
    "KKSSDDDSKK..........KKSSSSSSKK..",
    "KKSSDDDSKK..........KKSSSSSSKK..",
    "KKSSSSSSKK..........KKDDDDDSKK..",
    "KKSSSSSSKK..........KKDDDDDSKK..",
    "KKKSSSSSKK..........KKDDDDDSKK..",
    ".KKSSSSSKK..........KKSSSSSSKK..",
    ".KKSSSSSKK..........KKSSSSSSKKK.",
    ".KKKSSSSKKK.........KKKSSSSSSKK.",
    "..KKSSSSSKKK.........KKSSSSSSKKK",
    "..KKSDDDDDKK.........KKSDDDDDDKK",
    "..KKKDDDDDKK.........KKKDDDDDDKK",
    "...KKDDDDDKK..........KKDDDDDDKK",
    "...KKKKKKKKK..........KKKKKKKKKK",
    "....KKKKKKK............KKKKKKKK."
  ] };

  const back = { x: 8, y: 4, rows: [
    "............................KKKKKK......",
    "........................KKKKKKKKKKK.....",
    ".......................KKKKKKBBBBKKK....",
    ".......................KKBBBBBBBBBKK....",
    ".....................KKKKKBSSCBBBBKKK...",
    "....................KKKKKBBBCCWCBBBKK...",
    "....................KKBBBBBDCWWWCBBKKK..",
    "....................KKKSSBDDDWWWWCCBKKK.",
    "..................KKKKKBBSDDDDWWWWCCCKKK",
    ".................KKKKBBBBDDDDDDWWWWCCCKK",
    ".................KKBBBBBBCDDDDDDWWWWCCKK",
    "...............KKKKKSSBDCWWDDDDDDWWWCCKK",
    "..........KKKKKKKKKKBBSDDDWWWDDDDDWCCKKK",
    "........KKKKKKKKCCCCCCDDDDDWWWDDDDDCCKK.",
    "......KKKKKCCCWWDDWWWDCDDDDDWWWWWWCCCKK.",
    ".....KKKKDDDWWWWDDWWWDDDWDDDDDWWWWCCCKK.",
    "....KKKWWWDDDWWWDDDWCDDDWWDDDDDDDDCCKKK.",
    "...KKKDDWWWDDDWWWDDCCDDDWWWDDDDDDDCCKK..",
    "..KKKDDDDDDDDDDWWDDDCDDDWWWWWDDDDCCCKK..",
    "..KKDDDDDDDDDDDWWDDDCDDDDDWWWWWDDCCCKK..",
    ".KKKCDDDDDDDWDDDWDDDCDDDWDDDWWWWWCCKKK..",
    ".KKCCCWDDDDDDWDDWWDDCDDDWWDDDDDDDDCCKK..",
    ".KKCCCCWWDDDDDDDWWDDCDDDWWWDDDDDDDCCKK..",
    ".KKCDDDDDDWDDDWDDWDDCDDDWWWWDDDDDCCCKK..",
    ".KKADDDDDDDCCDDWDWDDWDDDDWWWWWDDDCCAKK..",
    ".KKKDDDDDDDDCCCCCCDDCCDDDWWCCCCCCCCKKK..",
    ".KKKDDDDDDDDDACCCCCDCCDDDDWWAAAACCAKK...",
    ".KKWDDDWWWADDDCCCCCDCCCDDDWWWWAACAKKK...",
    ".KKWWWWDDDAAACCCCCCDCCCWWDDWWWACAAKK....",
    ".KKDDDDDDDAACCCCCCCCCCCWWWWWWAAAAKKK....",
    ".KKDDDDDDAAACCCCCCCCCCCWWWWWWAAKKKK.....",
    ".KKDDDDDDAAAAAAACCCCCCCDDDDDDDAKKK......",
    "KKKDDDWWAAAKAAAAAAAAAAADDDDDDDKKK.......",
    "KKWWWWWAAAKKKKKKAAAAAAADDDDDDDKK........",
    "KKWWWWWAAAKKKKKKKKKKKKKWWWWAAAKK........",
    "KKWDDDDDAKKK...KKKKKKKKWWWWAAKKK........",
    "KKWDDDDDAKK..........KKWWWWAAKK.........",
    "KKWWWWAAAKK..........KKDDDDDAKK.........",
    "KKAWWWAAAKK..........KKDDDDDAKK.........",
    "KKKWWWWAAKK..........KKWWWWAAKK.........",
    ".KKWWWWAAKKK.........KKWWWWAAKKK........",
    ".KKWWWWAAAKK.........KKWWWWAAAKK........",
    ".KKAWWWAAAKK.........KKWWWWAAAKK........",
    ".KKADSSSDDKKK.......KKKDSSSSDDKKK.......",
    ".KKDDDDDDDDKK.......KKDDDDDDDDDKK.......",
    ".KKDDDDDDDDKK.......KKDDDDDDDDDKK.......",
    ".KKKDDDDDDKKK.......KKKDDDDDDDKKK.......",
    "..KKKKKKKKKK.........KKKKKKKKKKK........",
    "...KKKKKKKK...........KKKKKKKKK........."
  ] };

  const ear = { x: 35, y: -1, rows: [
    "..K.......",
    ".KAKK.....",
    ".KAAAKK...",
    ".KADAAAK..",
    "KAADDAAK..",
    "KAADDDAAK.",
    "KAADDDAAK.",
    ".KAADDDAK.",
    "..KAAADAAK",
    "...KKAAAAK",
    ".....KAAK.",
    "......KK.."
  ] };

  const head = { x: 34, y: 4, rows: [
    "......KKKKKK..............",
    "....KKKKKKKKKKKK..........",
    "...KKKKAWWWKKKKKK.........",
    "..KKKWDDDDWWDWAKKK........",
    ".KKKWDDDDWWWWDDAKKK.......",
    ".KKWWDDDWWWWWDDDAKK.......",
    "KKKWDDDDWWWWWCDDDKKK......",
    "KKWDDDDWWWWCCCDDDAKKK.....",
    "KKWWDDWWWWCCCCCDDDAKKK....",
    "KKWWWDWWWWCCCCCCCCCAKKK...",
    "KKKWDDDWWWCCCCCCCCDAAKKK..",
    ".KKDDDDDWCCCCCCCCDBBDKKKK.",
    ".KKKDDDDWCCCCCCCDBBBBBBKK.",
    "..KKADDDDDDCCCCDBBBBKKBKKK",
    "..KKKAADDDDDDDDBBBBBKKBDKK",
    "...KKKKAADDDDDDDBBBBBBBDKK",
    "....KKKKKAADDADDDDBBBDDDKK",
    "......KKKKKAAADDKKKKDDDKKK",
    "........KKKKKAADDDDDDDKKK.",
    "..........KKKKKDDDDDDKKK..",
    "............KKKKKKKKKKK...",
    "..............KKKKKKKK...."
  ] };

  const eye = { x: 42, y: 10, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KBBBK",
    ".KKK."
  ] };

  const closed = { x: 42, y: 13, rows: [
    "KKKKK",
    ".KKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = pulse(t, 9, 25, 31, 48);
    const nod = Math.round(lean * 2);
    const swish = pulse(t, 20, 27, 29, 41);
    tilt(tail, 16, 23, .64 * swish);
    paint(far);
    bend(back, (_, y) => Math.min(1, Math.max(0, (40 - y) / 15)) * lean, 0);
    tilt(ear, 41, 9, -.36 * pulse(t, 36, 42, 43, 50), Math.round(lean), nod);
    paint(head, Math.round(lean), nod);
    paint(t >= 41 && t <= 43 ? closed : eye, Math.round(lean), nod);
    return canvas;
  };
})();
return zebra_plain_16bit;
},
function(){
const seaotter_16bit = (() => {
  // ラッコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", S: "#8393b4", W: "#fffcf5", H: "#512935",
    J: "#804039", O: "#ad6441", T: "#d69760", I: "#ffd69a",
    F: "#fff2d2"
  };

  const hind = { x: 4, y: 17, rows: [
    "...K................",
    "..KHKK..............",
    ".KHHHHKK............",
    "KHHHJJHHK...........",
    ".KHHJJJHHK..........",
    ".KHHHJJJHK..........",
    "..KHHHJJJHKKKKKKKKK.",
    "..KHHHHJJJHHHHHHHHHK",
    "...KHHHHJJHHHHHHHHK.",
    "...KHHHHHHHHHHHHHK..",
    "....KHHHHHHHHHHHK...",
    ".....KKKKKKKKKKK...."
  ] };

  const foot = { x: -1, y: 18, rows: [
    "...KKK...................",
    "..KKKKKK.................",
    "..KKHKKKK................",
    ".KKKHHHKKK...............",
    ".KKHHJHHKKK..............",
    "KKKHHJOJHKKK.............",
    "KKHHHJJOJHKKKKKKKKKKKKKK.",
    "KKKHHJJJOOJKKKKKKKKKKKKKK",
    ".KKHHHJJJJOJJHHHHHHHHHHKK",
    ".KKKHHHHJJJOJJJHHHHHHHHKK",
    "..KKKHHJHHJJJJJJJHHHHHHKK",
    "...KKKHHJJHJJJJJJJJHHHKKK",
    "....KKHHHJJJJJJJJJJJJHKK.",
    "....KKKHHHJJJJJJHHHHHHKK.",
    ".....KKKHHHHHHHHHHHKKKKK.",
    "......KKKKHHHHKKKKKKKKK..",
    ".......KKKKKKKKKKKKK.....",
    ".........KKKKKK.........."
  ] };

  const fur = { x: 2, y: 11, rows: [
    "......................................KKK..........",
    "....................................KKKKKKK........",
    "...................................KKKKJKKKKK......",
    ".................................KKKKJJJJJKKKKK....",
    ".....................KKKKKKKKK.KKKKKOJJJJJJJKKKKK..",
    ".................KKKKKKKKKKKKKKKKKJOOOJJJJJJJJKKKK.",
    "..............KKKKKKKKJJJJJJJKKKJOOOOOOJJJJJJJJJKKK",
    "............KKKKKKJJJOOOOOJJJJJJOOOOOOOOJJJJJJJJJKK",
    "...........KKKKJJOOOOTTOOOOOOOJOOOOOOOOOOJJJJJJJJKK",
    "..........KKKJJOOOOTTTTOOOOOOOOOOOOOOOOOOOJJJJJJKKK",
    ".........KKKJJOOOTTTTTOOOOOOOOOOOOOOOOOOOJJJJJJJKK.",
    ".........KKJJOOOOTTTOOOOOOOOOOOOOHHHHHOOJJJJJJJKKK.",
    "........KKKJJOOOOOOOOOOOOOOOHHHHHHHHHHHHJJJJJJJKK..",
    "........KKJJJOOOOOOOOOOOOOOOHHHHHHHHHHHHHJJJJJKKK..",
    "........KKJJJJOOOOOOOOOOOOOOOHHHHHHHHHHHHHHJJJKK...",
    "........KKJJJJJOOOOOOOOOOOOOOHHHHHHHHHHHHHHHJKKK...",
    "........KKHJJJJJJOOOOOOOOOOOOOHHHHHHHHHHHHHJJKK....",
    "........KKHJJJJJJJJJJOOOOOJJJJHHHHHHHHHHHHJJKKK....",
    "........KKKHJJJJJJJJJJJJJJJJJJJHHHHHHHHHJJJKKK.....",
    ".........KKHHJJJJJOOOJJJJJJJJJJHHHHHHHHJJHKKK......",
    "........KKKKHHHJJJJJJJJJJJJJJJJJHHHHHHJJHKKK.......",
    "......KKKKKHHHJJHHJJJJJJJJJJJJJJJJHHJJJHKKK........",
    "...KKKKKKHHJJJHHHHHHHHJJJJJJJJJJJJJJJHHKKK.........",
    ".KKKKKKHHJJHHHHHHHHHHHHHHHJJJJJJHHHHHKKKK..........",
    "KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK...........",
    "KKHHHHHHHHHHHHHKKKKKKKKHHHHHHHKKKKKKKK.............",
    "KKKKKKHHHHHKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".KKKKKKKKKKKKKKK......KKKKKKKKK....................",
    ".....KKKKKKK......................................."
  ] };

  const paws = { x: 25, y: 11, rows: [
    "....KKK..........",
    ".KKKHHHK.........",
    "KHHHHJJJKKK......",
    "KHJOOOOJJJJK.....",
    "KHJJJJJJJJJK.....",
    "KJJJHHJJJJJJK....",
    ".KHHJJHHHJJHHK...",
    "KHHJTTTJJHHHHHK..",
    "KHJJJJJJJJJHHHHK.",
    ".KHJHJJJJJJJJHHK.",
    ".KHHJHHJJJJJJJHHK",
    "..KHJJJHHJJJJHHHK",
    "...KHJJJJJJJJHHHK",
    "....KHHHJJJJHHHHK",
    ".....KHHHHHHHHHHK",
    "......KHHHHHHHHK.",
    ".......KHHHHHKK..",
    "........KKKKK...."
  ] };

  const head = { x: 28, y: 0, rows: [
    ".............KKKKKKKK.............",
    "..........KKKKKKKKKKKKKK..........",
    "....KKKKKKKKKKOTTTTTKKKKK.........",
    "...KKKKKKKKOTTTTFFFFFTTKKKK.......",
    "..KKKJJJKOOTTIFFFFFFFFFIKKKK......",
    ".KKKJJJJJTTTFFFFFFFFFFFFFTKKK.....",
    "KKKJJJHJTTTFFFFFFFFFFFFFFFTKK.....",
    "KKJJJHHHTTIFFFFFFFFFFFFFFFIKKK....",
    "KKJJHHHTTIFFFFFFFFFFFFFFFFFIKK....",
    "KKJJJHHTTIFFFFFFFFFFFIFFFFFIKKK...",
    "KKKJJJTTTIFFFFFFFFFIFFFFFFFFFKKK..",
    ".KKKJJTTIIIFFFFFFIIFFFFFSSSKFFKKK.",
    "..KKOJTTIIIFFFFFFFFFFFFKKKKKKFFKKK",
    "..KKOOTTIIIIFFFFFFFFOFFKKKKKKFFFKK",
    "..KKOOTTTIIIIFFFFFFFFFFFKHKKFFFFKK",
    "..KKOOOWWWWWWTTFFFOOFFFFFHFFFFFWWK",
    "..KKKOOTTIITTWWWWWWFFFFFFHFFWWWIKK",
    "...KKOOOTTIIFFFFFFFFFFHHHFHHFFIKKK",
    "...KKKOOTTTIIFFFFWWFFFFFFFFFFIIKK.",
    "....KKOOOTTTIIWWWFFFFIFFFFFIIIKKK.",
    "....KKKOOOWWWWIIFFFIIIIIIIIIKKKK..",
    ".....KKKWWOOTTTTIIIIIIIIIIKKKKK...",
    "......KKKOOOOOOTTTTTOOOOKKKKK.....",
    ".......KKKKOOOOOOOOOOOKKKKK.......",
    "........KKKKKKOOOOOKKKKKK.........",
    "..........KKKKKKKKKKKKK...........",
    ".............KKKKKKK.............."
  ] };

  const eyes = { x: 43, y: 8, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KHHHK",
    ".KKK."
  ] };

  const blink = { x: 43, y: 10, rows: [
    "...KK",
    "KKK.."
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
    const t = frame % 48;
    const theta = t * Math.PI / 24;
    const kick = Math.sin(theta * 2);
    const bob = Math.round(Math.sin(theta) * 1.5);
    tilt(hind, 18, 27, .28 * kick + .28, 0, bob);
    tilt(foot, 18, 28, -.27 * kick - .12, 0, bob);
    paint(fur, 0, bob);
    paint(paws, 0, Math.round(Math.cos(theta * 2)) + bob);
    const lift = bob - Math.round(Math.cos(theta));
    paint(head, 0, lift);
    paint(t >= 32 && t <= 34 ? blink : eyes, 0, lift);
    return canvas;
  };
})();
return seaotter_16bit;
},
function(){
const prairiedog_16bit = (() => {
  // プレーリードッグ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", A: "#afc3e2", W: "#fffcf5",
    H: "#783725", J: "#985130", O: "#d5813c", T: "#efac57",
    I: "#ffdb91", F: "#ffefbf"
  };

  const tail = { x: -1, y: 38, rows: [
    ".KKKKK..........KKK....",
    "KKKKKKKKKK....KKKKKK...",
    "KKDDDKKKKKKKKKKKKJKKK..",
    "KKKDDDDDJKKKKKKJJTJKKK.",
    ".KKKDDDDJJJKKJJJTTJJKK.",
    "..KKDDDDDTTTTTTTTTJJKKK",
    "..KKKDDDDTTTTTTTTTJJJKK",
    "...KKKJDDJJTTTTJJJJKKKK",
    "....KKKKJJJJJJJJKKKKKK.",
    ".....KKKKKJJJKKKKKKK...",
    ".......KKKKKKKKKK......",
    ".........KKKKK........."
  ] };

  const body = { x: 8, y: 11, rows: [
    "......................KKKKKK.......",
    "..............KKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKJJJJKK......",
    "........KKKKKKKJJJJJJJJJJJJKK......",
    "........KKJJJJJJJJJJJJJJJJJKK......",
    "........KKJJJJJJJJJJJJJJJJJKKK.....",
    "........KKJJJJJJJJJJJJJJIIIIKK.....",
    ".......KKKJJJJJJJJJIIIIIIIIIKK.....",
    ".......KKJJJJJJJJJJIIIIIIIIIKK.....",
    ".......KKJJJJJJOOTTIIIIIIIIIKKK....",
    ".......KKJJOOOTTTTIIIIIIIIIIIKK....",
    ".......KKJJOOTTTTTIIIIIIIIIIIKK....",
    ".......KKJJOTTTTTTIIIIIIIIIIIKK....",
    "......KKKJOTTTTTTTIIIIIIFIIIIKK....",
    "......KKJJTTTTTTTTIIIIFFFFFIIKK....",
    "......KKJJTTTTTTTTIIIIFFFFFIIKK....",
    "......KKJTTTTTTTTIIIIFFFFFFFIKK....",
    "......KKJTTTTTTTTIIIIFFFFFFFIKKK...",
    "......KKJTTTTTTTTIIIIFFFFFFFIIKK...",
    "......KKJTTTTTTTTIIIIFFFFFFFIIKK...",
    ".....KKKTTTTTTTTTIIIFFFFFFFFFIKK...",
    "....KKKJTTTTTTTTIIIIFFFFFFFFFIKK...",
    "....KKJJTTTTTTTTIIIIFFFFFFFFFIKK...",
    "...KKKJJTTTOTTTTIIIIFFFFFFFFFIKK...",
    "...KKJTIIITTTOOTIIIIFFFFFFFFFIKKK..",
    "..KKKTIIIIITTTOOIIIIFFFFFFFFFIJKK..",
    ".KKKTIIIIIIITTJOOIIIFFFFFFFFFIJKK..",
    ".KKOIIIIIIIIITTJOOIIIFFFFFFFIJJKK..",
    ".KKOIIIIIIIIITTJOOIIIFFFFFFFIJJKK..",
    "KKKTIIIIIIIIITTTJOIIIFFFFFFFIJJKK..",
    "KKOTTIIIIIIITTTTJOOIIFFFFFFFIJKKK..",
    "KKOTTTIIIIITTTTTOOOIIIFFFFFIIJKK...",
    "KKOOTTTIIITTTTTOOOOIIIFFFFFIJJKK...",
    "KKKOTTTTTTTTTTTOOOIIIIIIFIIOJJKK...",
    ".KKOTTTTTTTTTTTOOOIIIIIIIIOOJKKK...",
    ".KKOOTTTTTTTTTOOOOIIIIIIIOOJJKKKK..",
    ".KKKOOTTTTTTTOOOOOOOIIIIOOOJJHHKKK.",
    "..KKKOOOOOOOOOOOOOOOOJJJJJJJHHHHKKK",
    "...KKOOOOOOTTTTTTTOOJJJJJJJJHHHHHKK",
    "...KKOOOOOOOOOOOOOOOHJJJHHHHHHHHHKK",
    "...KKHOOOOOOOOOOHOOHHJHHHHHHHHHHKKK",
    "...KKKHHHHHHHHHHHHHHKKHHHHHHHHHKKK.",
    "....KKKHHHHHHHHHHHHKKKKKKKKKKKKKK..",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "......KKKKKKKKKKKKKK..............."
  ] };

  const fararm = { x: 33, y: 24, rows: [
    ".KK........",
    "KJJKKKK....",
    "KJJTJJJKK..",
    "KJJJTTJJJK.",
    ".KJJJTTTJK.",
    ".KJJJTTTJK.",
    ".KJJJJTTJJK",
    ".KJJJJJTJJK",
    "..KJJJJJJJK",
    "...KKJJJJJK",
    ".....KKJJK.",
    ".......KK.."
  ] };

  const face = { x: 11, y: -1, rows: [
    "..............KKKKKKK................",
    "..........KKKKKKKKKKKKKKK............",
    ".........KKKKKKIIIIIKKKKKK...........",
    ".......KKKKOIIIIIIIIIIIOKKKK.........",
    "......KKKKIIIIIIIIIIIIIIIKKKK........",
    "....KKKKOIIITTTIIIIIIIIIIIOKKK.......",
    "...KKKKOOOTTTTTTTTIIIIIIIIIOKKK......",
    "..KKKOOOOOOOTTTTTTTIIIIIIIITOKK......",
    ".KKKOOOJJJOOOTTTTTTIIIIIIIITTKKK.....",
    ".KKOOOJJJJJOOOTTTTTTIIIIIITTTOKK.....",
    "KKKOOJJJJJJJOOTTTTTTIIIIITTTTTKKK....",
    "KKOOJJJJJJJJJOOTTTTTIIIIIIITTTOKKKK..",
    "KKOOJJJJTTTJJOOTTTTIIIIIFFFFFIOKKKKK.",
    "KKOOJJJTTTTTJOOTTIIIIFFFFFFFFFKAAKKKK",
    "KKKOOJTTTTTTTOTTIIIIFFFFFFFFFKKKKKKKK",
    ".KKOOOJTTTTTOOTIIIIFFFFFFFFFFKKKKKKKK",
    ".KKJOOOJTTTOOTTIIIFFFFFFFFFFFFKKKKFKK",
    ".KKJJOOOOOIIIIIIIIIIFFFFFFFFFFFFFFFKK",
    ".KKKJJOOOOTIJJJJIIIIIFFFFFFFFFFHFFFKK",
    "..KKJJOOOTTIJJJJIIIIIFFFFFFFFFHFFFIKK",
    "..KKJJJOOOTTIIIIIIIIIIHHHFFFHHFFFIKKK",
    "..KKKJJJOOOOTIIIIIIIIIFFFHHHFFFFIIKK.",
    "...KKKJJJJOOOIIIIIIIIIIIFFFFFIIIIKKK.",
    "....KKJJJJJOOOIIIIIIIIIIFFFIIIIIKKK..",
    "....KKKKJJJJJJJOOOOIIIIIFFFIIIKKKK...",
    ".....KKKKJJJJJJJJJJJJJIIIIIKKKKKK....",
    ".......KKKKJJJJJJJJJJJKKKKKKKKK......",
    "........KKKKKKJJJJJKKKKKKKKK.........",
    "..........KKKKKKKKKKKKK..............",
    ".............KKKKKKK................."
  ] };

  const eye = { x: 30, y: 9, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KHHHHK",
    ".KKKK."
  ] };

  const lid = { x: 30, y: 12, rows: [
    "KKKKKK",
    "KKKKKK"
  ] };

  const neararm = { x: 19, y: 24, rows: [
    ".....HHH..........",
    "...HHTTOHH........",
    "..HIIIITTOHH......",
    ".HTTTTTTTTTOHH....",
    ".HOTTTTTTTTTTOHH..",
    "HOOOOTTTTTTTTOOOH.",
    ".HOOOOOOTTTTTTOOH.",
    "..HOOOOOOOOOTTOOH.",
    "...HHHHHHHHOHOOOOH",
    "...........HOHOOOH",
    "...........HOOHOOH",
    "............HOOHH.",
    ".............HH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 13, 1, 1);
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
    const t = frame % 60;
    const sniff = pulse(t, 10, 21, 29, 45);
    const twitch = Math.round(Math.sin(t * Math.PI / 4) * sniff);
    const y = Math.round(-3 * sniff);
    tilt(tail, 15, 43, .18 * Math.sin(t * Math.PI / 30));
    paint(fararm, 0, Math.round(y / 2));
    stretch(body, 24, 52, 1, 1 + sniff * .06);
    const tiltNose = -.16 * sniff + twitch * .04;
    tilt(face, 22, 20, tiltNose, 0, y);
    tilt(t >= 38 && t <= 40 ? lid : eye, 22, 20, tiltNose, 0, y);
    paint(neararm, 0, Math.round(y / 2) + twitch);
    return canvas;
  };
})();
return prairiedog_16bit;
},
function(){
const bushwarbler_16bit = (() => {
  // ウグイス　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#565576", A: "#afc3e2", W: "#fffcf5",
    H: "#783725", J: "#a84e29", O: "#cf722e", T: "#987238",
    I: "#ddc58b", F: "#fff0c1", V: "#40372a", N: "#67622e",
    U: "#9a973f", L: "#c0bf59"
  };

  const tail = { x: -1, y: 19, rows: [
    "........................KKKK.",
    ".....................KKKKKKKK",
    "..................KKKKKKKVVKK",
    "...............KKKKKKKVVVVVKK",
    "............KKKKKKKVVVVVVVKKK",
    ".........KKKKKKKVVVVVVVVVVKK.",
    "......KKKKKKKVVUUVNNNNVVVKKK.",
    "...KKKKKKKVVUUUNNNNNNVVVVKK..",
    ".KKKKKKVVUUUNNNNNNNNVVVVKKK..",
    "KKKKVVVUUNNNNNNNNNVVVVVVKK...",
    "KKVVVVVNNNNNNNNVVVVVVVVKKK...",
    "KKKVVNNNNVVVVVVVVVVVVVVKK....",
    ".KKKVVVVVVVVVVKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKK.............."
  ] };

  const feet = { x: 24, y: 30, rows: [
    "...............KK....",
    "......KK......KJJK...",
    ".....KJJK.....KJJK...",
    ".....KJJK.....KJJK...",
    "....KJJJK....KJJJK...",
    "....KJJK.....KJJK....",
    "....KJJK.....KJJK....",
    "...KJJJK.....KJJK....",
    "...KJJK.....KJJJKK...",
    "...KJJKK....KJJKTTK..",
    "..KJJJTTK.KKKJTTKKKK.",
    ".KKJTTKKKKOOOOOOOOOOK",
    "KOOOOOOOOOKKKKKKKKKK.",
    ".KKKKKKKKK..........."
  ] };

  const chest = { x: 15, y: -2, rows: [
    "................KKKKKKK...............",
    "............KKKKKKKKKKKKKKK...........",
    "..........KKKKKKKUUUUUKKKKKKK.........",
    ".........KKKKUUUULLLLLUUUUKKKK........",
    "........KKKUULLLLLLLLLLLLLUUKKK.......",
    ".......KKKULLLLLLLLLLLLLLLLLUKKK......",
    "......KKKULLLLLLLLLLLLLLLLLLLUKKK.....",
    ".....KKKULLLLLLLLLLLLLLLLLLLLLUKKK....",
    "....KKKUULLLLLLLLLLLLLLLLLLLLLUUKKK...",
    "....KKTULLLLLLLLLLLFFFFFFFFFFFFUTKK...",
    "...KKKUULLLLLLLLLFFFFFFFFFFFFFFFFKKK..",
    "...KKTUULLLLLLLFFFFFFFFFFFFFFFFFFFKK..",
    "..KKKUUUULLLLFFFFFFLLNNNNNNNNLUUUUKKK.",
    "..KKTUUUULLLLLLLLLNNNNNNNNNNNNNUUUTKKK",
    "..KKTUUUUULLLLLNNNNNNNNNNNNNNNNNUUTFKK",
    "..KKTUUUUUULLNNNNNNNNNNNNNNNNNNNUFFFKK",
    "..KKTUUUUUUUULFUUUUUUUUUUUUUUUUFFFFFKK",
    "..KKTTUUUUUUUUUUUUUUUUUUUUUUUUUFFFFKKK",
    "..KKKTUUUUUUUIIIIIUUUUUUUUUUUUUFFFFKK.",
    "..KKKTTUUUUUUUUUUUUUUUUUUUUUUFFFFFFKK.",
    "..KKNUTUUUUUUUUUUUUUUUUUUUFFFFFFFFFKK.",
    ".KKKUUTTUUUUUUUUUUFFUUUFFFFFFFFFFFKKK.",
    ".KKNUUUTTUUUUUUUUUUFFFFFFFFFFFFFFFKK..",
    "KKKUUUUUTTUUUUUUUUUUFFFFFFFFFFFFFFKK..",
    "KKNUUUUUUTTUUUUUUUUUUFFFFFFFFFFFFFKK..",
    "KKNUUUUUUIITTUUUUUUUUUUFFFFFFFFFFFKK..",
    "KKNUUUUUUIIIITTTTUUUUUTTFFFFFFFFFFKK..",
    "KKNUUUUUUIIIIIFFFTTTTTFFFFFFFFFFFIKK..",
    "KKNNUUUUUIIIIIFFFFFFFFFFFFFFFFFFFIKK..",
    "KKKNUUUUUUIIIIFFFFFFFFFFFFFFFFFFFKKK..",
    ".KKNNUUUUUIIIIIFFFFFFFFFFFFFFFFFIKK...",
    ".KKKNUUUUUUIIIIFFFFFFFFFFFFFFFFFKKK...",
    "..KKNNUUUUUIIIIIFFFFFFFFFFFFFFFIKK....",
    "..KKKNNUUUUUIIIIIFFFFFFFFFFFFFIKKK....",
    "...KKKNNUUUUUIIIIIIFFFFFFFFFIIKKK.....",
    "....KKKNNNUUUUIIIIIIIFFFFFIIIKKK......",
    ".....KKKKNNNUUUUIIIIIIIIIIIKKKK.......",
    "......KKKKKNNNNNUUUIIIIIKKKKKK........",
    "........KKKKKKKNNNNNKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKK.............",
    "..............KKKKKKK................."
  ] };

  const wing = { x: 11, y: 14, rows: [
    ".................VVV....",
    ".............VVVVVVVV...",
    "..........VVVVVVUUNVVV..",
    ".........VVVVNULLUUUVVV.",
    "........VVVNULLLLUUUUUVV",
    ".......VVVNLLLLLUUUUUUVV",
    "......VVVNLLLLUULLUUUUV.",
    ".....VVVNNLLUULLUUUUUVV.",
    ".....VVNNUUUUVUUUUUUUVV.",
    "....VVNNUUUUVUUUUUNVVV..",
    "...VVNNUUUVVUNUNNNNVVV..",
    "..VVNNNUUVUNUUNNNNVVV...",
    ".VVNNNUUUNUUNNNNVVVV....",
    "VVNNNUUNUUNNNNVVVVV.....",
    "VVVVVVUUNNNVVVVVV.......",
    "VVVVVVVVVVVVVVVV........",
    "VVVVVVVVVVVVVVV.........",
    ".VVVVVVVVVVVV..........."
  ] };

  const upper = { x: 45, y: 9, rows: [
    ".KKK.........",
    "KBAAKKK......",
    "KBBBAAAKKK...",
    "KBBBBBBAABKK.",
    "KBBBBBBBBBBBK",
    "KBBBBBBKKKKK.",
    ".KKKKKK......"
  ] };

  const lower = { x: 45, y: 12, rows: [
    "......KKKKK.",
    ".KKKKKOOOOOK",
    "KOOOOOOOOKK.",
    "KOOOOOOKK...",
    "KOOOOKK.....",
    ".KKKK......."
  ] };

  const eye = { x: 37, y: 10, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KHHHHK",
    ".KKKK."
  ] };

  const blink = { x: 37, y: 13, rows: [
    "KKKKKK",
    ".KKKK."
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
    const t = frame % 54;
    const sing = pulse(t, 9, 13, 19, 22) + pulse(t, 23, 26, 28, 32);
    const y = -Math.round(sing);
    const lift = pulse(t, 6, 18, 25, 40);
    tilt(tail, 23, 25, .44 * lift);
    paint(feet);
    stretch(chest, 30, 32, 1 + .035 * sing, 1 + .035 * sing);
    paint(wing, 0, y);
    paint(t >= 42 && t < 45 ? blink : eye, Math.round(sing * .5), y);
    tilt(lower, 46, 14, .57 * sing, Math.round(sing), y);
    tilt(upper, 46, 13, -.21 * sing, Math.round(sing), y);
    return canvas;
  };
})();
return bushwarbler_16bit;
},
function(){
const manta_plain_16bit = (() => {
  // マンタ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151632", D: "#242049", B: "#393c79", S: "#626bb5",
    A: "#a8b9ed", C: "#dfffff", W: "#fffcf5", Z: "#108398"
  };

  const wingtip = { x: 18, y: -1, rows: [
    "..KKKK............................",
    ".KKKKKKKK.........................",
    "KKKDDKKKKKKKK.....................",
    "KKDDDDDDKKKKKKK...................",
    "KKKDDBBDDDDDKKKKK.................",
    ".KKKDDSSBBDDDDKKKKK...............",
    "..KKDDBSSSSBDDDDKKKK..............",
    "..KKKDDBBSSSSSSDDDKKKK............",
    "...KKKDBBBBSSSSSSDDKKKKK..........",
    "....KKDDBBBBBSSSSSSDDKKKK.........",
    "....KKKDBBBBBBBSSSSSDDDKKK........",
    ".....KKDDBBBBBBBBSSSSDDDKKK.......",
    ".....KKDDBBBBBBBBBBSSSSDDKKK......",
    ".....KKDDBBBBBBBBBBBSSSSDDKKK.....",
    ".....KKKDDBBBBBBBBBBBBSSSDDKKK....",
    "......KKDDBBBBBBBBBBBBBSSSDDKK....",
    "......KKDDBBBBBBBBBBBBBBSSDDKKK...",
    "......KKDDBBBBBBBBBBBBBBBBSDDKKK..",
    "......KKDDBBBBBBBBBBBBBBBBBDDDKKK.",
    "......KKDDBBBBBBBBBBBBBBBBBBDDDKKK",
    "......KKDDBBBBBBBBBBBBBBBBBBDDDDKK",
    "......KKDDBBBBBBBBBBBBBBBDDDDDDKKK",
    "......KKDDBBBBBBBBBDDDDDDDDDDDKKK.",
    "......KKDDBBBDDDDDDDDDDDDDDDKKKK..",
    "......KKDDDDDDDDDDDDDDDDDDDKKKK...",
    "......KKDDDDDDDDDDKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKK..............."
  ] };

  const fish = { x: 19, y: 11, rows: [
    "........................................KKK.",
    "......................KKKKKKK.........KKKKKK",
    "................KKKKKKKKKKKKKKKK....KKKKKSKK",
    "............KKKKKKKKKKKDDDDDKKKKKKKKKKKDSDKK",
    "...........KKKKKKDDAAAAAAAAABDDKKKKKKDSSSKKK",
    "..........KKKDBBSAAAAAAAAABBDDDSSSSSSSSSDKK.",
    "..........KKDBBSAAAAAAASSBBBDDDDSSSSSSSDKKK.",
    ".........KKKDBAAAAAAASSSBBBBBDDDDSSSDDDDKK..",
    "........KKKDBAAAAAAAASSBBBBBBDDDDDDDDDDKKK..",
    ".......KKKDAAASSAAAASBBBBBBBBBDDDDDDDKKKK...",
    ".......KKDAASSSSSSASBBBBBBBBBBDDDCDKKKKK....",
    "......KKKDBSSSSSSSBBBBBBBBBDDDDBBCDKKK......",
    ".....KKKDBSSSSSSBBBBBBBBBBKKKDBBBCDKK...KKK.",
    "....KKKDBSSSSSBBBBSSSSBBBKKWWKBBDCDKK.KKKKKK",
    "...KKKDBSSSBBBSSSSSSSSSSBKKWWKBBDCDKKKKKKDKK",
    "..KKKDBBBBBSSSSSSSSSSSSSSKZZZKBBDCKKKKKDADKK",
    ".KKKDBBBBBBBBBBSSSSSSSSSSSKKKBBBDDKKKDAADKKK",
    "KKKDBBBBBBBBBBBBBBBBBSSSCCCCCDDDDDDAAAAADKK.",
    "KKDDDDBBBBBBCCCCBBBBBCCCCCCCCDDAAAAAAAADKKK.",
    "KKKDDDDDDBBBBCCCCCCCCCCCCCCCBDDDAAAAADDDKK..",
    ".KKKDDDDDBBBBBCCCCCCCCCCCCCCDDDDDAADDDKKKK..",
    "..KKKKDDDDBBBBBCCCCCCCCCCBCCDDDDDDDDKKKKK...",
    "...KKKKDDDBBBBBBBCCCCCCBBBBBAADDKKKKKKK....."
  ] };

  const nearWing = { x: 20, y: 34, rows: [
    "....KKDDDDBBBBBBBCCCCBBBBBAAADDKKKKK",
    "....KKKDDDBBBBBBBBCBBBBBBAAADDKKK...",
    ".....KKDDDBBBBBBBBBBBBBBBAAADDKK....",
    ".....KKKDDBBBBBBBBBBBBBBAAADDKKK....",
    "......KKDDBBBSSBBBBBBBBAAADDKKK.....",
    "......KKDDBBBBBBBBBBBBAAADDKKK......",
    "......KKDDBBBBBABBBBBAAAADKKK.......",
    ".....KKKDDBBBBBBBBBBAAAADKKK........",
    ".....KKDDDBBBBBBBBAAAAADKKK.........",
    ".....KKDDDBBBBBBBAAAAADKKK..........",
    ".....KKDDBBBBBBAAAAAADKKK...........",
    "....KKKDDBBBBBAAAAADDKKK............",
    "....KKDDBBBBAAAAADDDKKK.............",
    "...KKKDDBBAAAAADDDKKKK..............",
    "...KKDDBBAAADDDDDKKKK...............",
    "..KKKDDAAADDDDDKKKK.................",
    "..KKDDAABDDDDKKKKK..................",
    ".KKKDDBDDDDKKKKK....................",
    ".KKDDDDDDKKKKK......................",
    "KKKDDDKKKKKK........................",
    "KKDDKKKKKK..........................",
    "KKKKKKK.............................",
    ".KKKK..............................."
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    const drift = Math.round(Math.sin(phase - 1.2) * 2);
    for (let x = 0; x < 25; x++) {
      const y = drift + 27 + Math.round(7 * Math.sin((25 - x) / 14) + Math.sin(phase - (25 - x) / 10) * (25 - x) * .21);
      span(x, y, 2, "K");
      dot(x, y + 1, "D");
      if (x > 13) dot(x, y - 1, "B");
    }
    stretch(wingtip, 32, 23, 1, .94 - Math.sin(phase) * .31, 0, drift);
    paint(fish, 0, drift);
    stretch(nearWing, 32, 34, 1, .92 + Math.sin(phase + .35) * .28, 0, drift);
    return canvas;
  };
})();
return manta_plain_16bit;
},
function(){
const guppy_16bit = (() => {
  // グッピー　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", C: "#dfefff", W: "#fffcf5",
    E: "#d22547", R: "#e94021", P: "#ff837f", T: "#ff8918",
    G: "#ffbd32", Y: "#fff38b", I: "#ffdc98", Q: "#183562",
    Z: "#1556b7", X: "#12bdec"
  };

  const tail = { x: -1, y: 0, rows: [
    "......KKKK..................",
    ".....KKKKKKK................",
    ".....KKEEKKKKK..............",
    "....KKKEEEEKKKK.............",
    "....KKEEREEEEKKK............",
    "...KKKEERREEEEKK............",
    "...KKEERRRREEEKKK...........",
    "..KKKEPRRRRREEEKKK..........",
    "..KKEEPRTRRRREEEKKK.........",
    "..KKEPRRDTRRREEEEKK.........",
    "..KKEPRDDDTRRREEEKKK........",
    ".KKKEPDDDDDTRRREEEKKK.......",
    ".KKEPERDDDTTTDRREEEKK.......",
    ".KKEPRRRDTTYDDDRREEKKK......",
    ".KKEERRRRTTTYDTTREEEKKK.....",
    ".KKEERRRRTTTTYTTTREEEKKK....",
    "KKKEERRRRTTTTGYTTTEEEEKKK...",
    "KKEEERRDTTTTTTDYTTTEEEEKKK..",
    "KKEEERDDDTTTTDDDYGTTEEEEKKK.",
    "KKEEEDDDDDTTTTDGGGGTTTEEEKKK",
    "KKKEEEDDDTTTTTTGGGGGGTTEEEKK",
    ".KKEEERDTTTTTTGGGGGGGGGTEEKK",
    ".KKEEERRTTGGGGGGGGGGGGGGGEKK",
    ".KKKEERRTTEEEGGGGGGGGGGGGGKK",
    "..KKEEEEEETTTTGGGGGGGGGGGKKK",
    "..KKEERRRTTTTTGGGGGGGGGEEKK.",
    "..KKEERRDTTTTDGGGGGTREEEEKK.",
    ".KKKEERDDDTTDDDTTTTRREEEKKK.",
    ".KKEERDDDDDTTDTTETRREEEEKK..",
    ".KKEERRDDDTTTTEERRREEEEKKK..",
    ".KKEERRRDPTTTERRRREEEEKKK...",
    ".KKEERRRTPTTERRRREEEEKKK....",
    ".KKKEERRTTEERRRREEEEKKK.....",
    "..KKEERRRERRDRREEEKKKK......",
    "..KKKEERRRRDDDEEEKKKK.......",
    "...KKEERRRRRDEEEKKK.........",
    "...KKKEERRREEEEKKK..........",
    "....KKEEREEEEKKKK...........",
    "....KKKEEEEKKKKK............",
    ".....KKEEKKKKK..............",
    ".....KKKKKKK................",
    "......KKKK.................."
  ] };

  const topfin = { x: 16, y: 5, rows: [
    ".KKKKKKKKKK.............",
    "KEEEEEEEEEEKK...........",
    ".KETTEEEEEEEEKK.........",
    ".KEETTTTDDEEEEEKK.......",
    "..KEEDTTTDDDDEEEEKK.....",
    "...KEEDTTTDDDTEEEEEK....",
    "....KEDTTTTDDTTEEEEEK...",
    "....KEEDETTDDDTTEEEEK...",
    ".....KEEEETTDDTTTTEEEK..",
    "......KEEEETTDTTTTTEEK..",
    ".......KEEEEEEEEEEEEEEK.",
    ".......KEEEEEEEEEEEEEEK.",
    "........KEEEEEEEEEEEEEEK",
    ".........KKKKKKKKKKKKKK."
  ] };

  const body = { x: 16, y: 11, rows: [
    "..................KKKKKKKKKKKKKK.............",
    "................KKKKKKKKKKKKKKKKKK...........",
    "..............KKKKKQQQQQQQQQQQQKKKKK.........",
    "............KKKKKQQQQQQQQZZZZZZZQKKKKK.......",
    ".........KKKKKKQQZZXXXWWWWXXXXXZZZQKKKKK.....",
    "......KKKKKKKQQZZXWWWWXXXXXXGGGGGGGGQKKKK....",
    "...KKKKKKKQQZZZXXXXXXXXXXXXXGGGKKKKGGZQKKK...",
    ".KKKKKKQQQZZZXXXXXDXXXXXXXXXGGKKKWWKGGZZKKK..",
    "KKKKQQQZZZZGGGXXXDDDXXYYYXXXGGKKKWWKGGGGZKKK.",
    "KKQQQZZZZXRGGGRXDDDDDXYYYXZTGGKKKKKKGGGGGQKKK",
    "KKQZZZZZZZRRRRRXXDDDXXZZZZZTGGKZZZZKGGGGGGQKK",
    "KKQQZZZZZZRRRRRXXXDZZZZZZZZTGGGKKKKGGIIIGZKKK",
    "KKQQZZZZZZZRRRXZZZZZZZZZZZZTGGGGIIIIIIIDDDKK.",
    "KKQQQZZZZZZZZZZZZZZXXZZZCCCTGIIIIIIIIIGCQKKK.",
    "KKQQQQQZZZZZZZZZZZZXXZCCCCCCCIIIIIIIIGCQKKK..",
    "KKKKKKKKQQZZZZZZZZZCCCCCCCCCCCIIIIIICCQKKK...",
    ".KKKKKKKKKQQQZZZZCCCCCCCCCCCCCIIIGCCCQKKK....",
    ".......KKKKKRRRRZZZCCCCCCCCCCCCCCCCQKKKK.....",
    ".......KKKKRRRRRRRRRQCCCCCCCCCCCCQKKKKK......",
    "......KKKKRRRRRRRRRQQQQQQQQQQQQQKKKKK........",
    ".....KKKRRRRRRRRRKKKKKKKKKKKKKKKKKK..........",
    "....KKKRRRRRRKKKKKKKKKKKKKKKKKKKK............",
    "....KKRRRKKKKKKKKK...........................",
    "....KKKKKKKKKK...............................",
    ".....KKKKK..................................."
  ] };

  const fin = { x: 32, y: 21, rows: [
    ".........QQQ.",
    ".....QQQQXXXQ",
    "....QXXXXXXXQ",
    "...QXXXXCXXQ.",
    "...QXXXCXXXQ.",
    "..QXXXCXXXQ..",
    "..QXXCXXXXQ..",
    ".QXXCXXXXQ...",
    ".QXXXXXXXQ...",
    "QXXXXQQQQ....",
    ".QQQQ........"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 42;
    const phase = t * Math.PI / 21;
    const y = Math.round(1.75 * Math.sin(phase));
    const beat = Math.sin(phase * 3);
    stretch(tail, 22, 22, .93 - beat * .13, .93 + beat * .10, 0, y);
    tilt(topfin, 34, 16, .12 * beat, 0, y);
    paint(body, 0, y);
    tilt(fin, 41, 23, .42 * Math.cos(phase * 3), 0, y);
    if (t > 19 && t < 26) shine(38, 17 + y, t === 22 ? 2 : 1);
    return canvas;
  };
})();
return guppy_16bit;
},
function(){
const asari_16bit = (() => {
  // アサリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", P: "#ffbea1", H: "#623236",
    J: "#8b4e38", O: "#af6b49", T: "#da9260", I: "#ebc28d",
    F: "#ffebc4"
  };

  const lower = { x: -1, y: 16, rows: [
    "....................KKKKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKKKKKKIIIIIIIIIKKKKKKKKKKK..........",
    "........KKKKKKIIIIIIIIIIIIIIIIIIIIIIIKKKKKK........",
    "......KKKKKIIIIIIIIIIIHHHHHHHHHIIIIIIIIIKKKKK......",
    "....KKKKKIIIIIIIHHHHHHHHHHHHHHHHHHHHHIIIIIKKKKK....",
    "...KKKKIIIIIIHHHHHHHHPPPPPPPPPHHHHHHHHHHIIIIKKKK...",
    ".KKKKJIIIIIHHHHHPPPPPPPPPPPPPPPPPPPHHHHHHHIIIJKKKK.",
    "KKKKJIIIIHHHHPPPPPPPPPPPPPPPPPPPPPPPPPHHHHHHIIJKKKK",
    "KKHHIIIIHHHPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHHHHHIIHHKK",
    "KKKJIIIIHHHPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHHHHHIIJHKK",
    ".KKJIIIIHHPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHHHHIIJHKK",
    ".KKJJIIIIHHPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHHHHIIJJKKK",
    ".KKKJJIIIIIPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHHIIIJJHKK.",
    "..KKJJJIIIIIIPPPPPPPPPPPPPPPPPPPPPPPPPHHIIIIJJJHKK.",
    "..KKKJJJJIIIIIIIPPPPPPPPPPPPPPPPPPPHHIIIIIJJJJHHKK.",
    "...KKKHJJJJIIIIIIIIIIPPPPPPPPPHIIIIIIIIIJJJJOOHKKK.",
    "....KKHHHJJJJJIIIIIIIIIIIIIIIIIIIIIIIJJJJJOOOHHKK..",
    "....KKKIIOOJJJJJJJJJJIIIIIIIIIJJJJJJJJJJOOOOHHKKK..",
    ".....KKHIIIIOOJJJJJJJJJJJJJJJJJJJJJJJOOOOOOHHKKK...",
    ".....KKKHHIIIIIIOOOOOJJJJJJJJJOOOOOOOIIIOOHHKKK....",
    "......KKKKHHIIIIIIIIIIIOOOOOOOOIIIIIIIIOHHHKKK.....",
    ".......KKKKKHHHIIIIIIIIIIIIIIIIIIIIIIOOHHHKKK......",
    ".........KKKKKHHHOOIIIIIIIIIIIIIIIIOHHHHHKKK.......",
    "...........KKKKKHHHHHHHHOOOOOOOOHHHHHHKKKKK........",
    ".............KKKKKKKKKKKHHHHHHHHHHKKKKKKKK.........",
    "...............KKKKKKKKKKKKKKKKKKKKKKKK............",
    ".......................KKKKKKKKKKKK................"
  ] };

  const tubes = { x: 30, y: 18, rows: [
    "........................K......",
    ".....KKKKKKKKKKKKKKKKKKKJK.....",
    "...KKIIIIIIIIIFFFFFFFFIJJHK....",
    "..KTIIIIIIIIIIFFFFFFFFJJHHHK...",
    ".KTIIIIIIIIIIIIIIIIIIIJJHHHK...",
    "KTTTIIIIIIIIIIIIIIIIIIJJHHHK...",
    ".KTTTIIIIIIIIIIIIIIIIIIJJHK....",
    "..KTTTTTTTTTTTTTTTTTTTTKJK.K...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKJK..",
    "...KKKKKIIIIIIIFFFFFFFFFFIJJHK.",
    "..KTTTTIIIIIIIIIIIIIIIIIIJJHHHK",
    ".KTTTTTIIIIIIIIIIIIIIIIIIJJHHHK",
    ".KTTTTTTIIIIIIIIIIIIIIIIIJJHHHK",
    "..KTTTTTTTTTTTTTTTTTTTTTTKJJHK.",
    "...KKKKKKKKKKKKKKKKKKKKKK.KJK..",
    "...........................K..."
  ] };

  const upper = { x: -1, y: 0, rows: [
    ".....................KKKKKKKK.......................",
    "...................KKKKKKKKKKKK.....................",
    "..................KKKKIIITJJKKKKK...................",
    ".................KKKTIIIIITTTJKKKKK.................",
    "...............KKKKJIIIIIIITTFIJKKKKK...............",
    "..............KKKKTTTIIIIITTTTTTJJKKKK..............",
    "............KKKKIIOTTTIIITTTTTFFIJJJKKK.............",
    "...........KKKKIOOFFTTTTTTTTTOFFFIJJJKKK............",
    "..........KKKJIJJFFFFFFTTTFFFOOFFJJJJJKKK...........",
    ".........KKKJIJWWJFFFFOOFFFFFFJJFFJJIJJKKK..........",
    "........KKKJTJWWWJFFFFJJFFFFJJJJJFJFTTJJKKK.........",
    ".......KKKJOOWWWFFFFFFJJFFFFJJJJJJTTOIIJJKKK........",
    ".......KKJOOWWWTTTFJJJJJFFJJJFFTTTOOOOIJJJKKK.......",
    "......KKKIIWWWFFFITTTTTTTTTTTTTIIFFOOFFHHJJKKK......",
    ".....KKKIIFWWJJIIIOOOIIIIIIOOOIIIIIIIFFFHIJJKKK.....",
    "....KKKHHFFFHHIIIIIOOIIIIIIOOOJJJIIIIIIIHHOJJKKK....",
    "...KKKOOOFFFHHIIIIIIIJJJIIIIIIHHHHIIIIHHOOOJJJKK....",
    "...KKJOOFOOOIIIIIIIIHHHHIIIIIIIHHHIIIOOOOOOOJJKKK...",
    "..KKKIOFFIIIOOOIHHHHHHHHIIIIIHHIIIOOOIIIOOOIJJJKK...",
    "..KKJIHHHIIIIIIOOOOOOIIIIIIIOOOOOOIIIIIIIIIIIJJKKK..",
    "..KKJHHHHHHIIIIOOOOOIIOOOOOIOOOOIIIIIIIIIIIIIHJJKK..",
    ".KKKIIHHHHIIIIIOOOOIIIIIIIIIOOOOIIHHHIIIIIIHHHJJKKK.",
    ".KKJOOIIHIIIIIIIIIIHHHHHIIIIIIIIIHHHHHIIIIIOOOOJJKK.",
    "KKKIIOOOIIIIIIIIIIIHHHHHIIIIIIIIIHHHHIIIIOOOOOOJJKKK",
    "KKJIIIIIOOOOIHHHIIIHHHHHIIIIIIIIIIIIIOOOOIIIIOIIJJKK",
    "KKJJHIIIIIIIOOOOOHIIIIIIIIIIIHHHOOOOOIIIIIIIIIIIJJKK",
    "KKKJJHIIIIIIOOOOOOOOOOOOOOOOOOOOOOIIIIIIIIIIIIIJJKKK",
    ".KKJJJIIIIIIOOOOOOIIIIIIIIIIIOOOOOOIIHHHHIIIIIIJJKK.",
    ".KKKJJJIIIIIIIIIIIHIIIIIIIIIIOIIIIIHHHHHHIIIIIJJKKK.",
    "..KKKJJJIIIIIIIIIHHHHHHIIIIIIIITTTTHHHHHHTTTJJJJKK..",
    "...KKJJJJIHHHIIIIHHHHHHIIIIIIIITTTTTTTTTOOJJJJJKKK..",
    "...KKKJJJJOOOHHHHIIIIIIIIIIIIIHHHHHHOOOOJJJJJKKKK...",
    "....KKKKJJJJJOOOOOOOOOOOOOOOOOOOOOOOOTJJJJJKKKKK....",
    ".....KKKKKKJJJJJJIIIIIIIIIIIJJJJJJJJJJJJJKKKKK......",
    ".......KKKKKKKJJJJJJJJJJJJJJJJJJJJJJJKKKKKKK........",
    "..........KKKKKKKKKKKKJJJJJJJJJKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKKKK...................."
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
    const t = frame % 60;
    const open = pulse(t, 8, 23, 38, 54);
    const reach = pulse(t, 18, 30, 34, 45);
    paint(lower);
    if (open > .65) stretch(tubes, 32, 26, .33 + reach * .67, .95, 0, -Math.round(reach));
    tilt(upper, 3, 25, -.33 * open);
    return canvas;
  };
})();
return asari_16bit;
},
function(){
const stinkbug_16bit = (() => {
  // カメムシ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", T: "#ef9945", Y: "#fff38b",
    I: "#ffdc98", V: "#235335", N: "#39882f", U: "#7fc932",
    L: "#c1f04c", Q: "#193936"
  };

  const hind = { x: 1, y: 1, rows: [
    ".K.....................",
    "KVK....................",
    ".KVK...................",
    "..KVK..................",
    "..KVKKKKK..............",
    "...KVNNNNKKKKK.........",
    "...KNNNNUUUUNNK........",
    "....KKKKNNNNNNVK.......",
    "........KKKKKVVK.......",
    "............KVVVK......",
    ".............KVVVK.....",
    "..............KVVVK....",
    "...............KVVK....",
    "...............KVVVK...",
    "................KVVVK..",
    ".................KVVVK.",
    "..................KVVK.",
    "..................KVVVK",
    "...................KVVK",
    "....................KK."
  ] };

  const middle = { x: 23, y: 0, rows: [
    "......K.",
    "....KKVK",
    "..KKVVK.",
    ".KVVKK..",
    ".KUUK...",
    ".KUUK...",
    "KUUUK...",
    "KUUK....",
    "KUUK....",
    "KNNNK...",
    ".KNNK...",
    ".KNNNK..",
    "..KNNK..",
    "..KNNNK.",
    "...KNNK.",
    "...KNNNK",
    "....KNNK",
    "....KNNK",
    ".....KK."
  ] };

  const front = { x: 34, y: 4, rows: [
    "...............K.",
    "..............KVK",
    ".............KVK.",
    "............KVK..",
    "......KKKKKKVK...",
    ".....KUUUUUVUK...",
    "....KNUUUUUUUK...",
    "....KNNKKKKKK....",
    "...KNNNK.........",
    "...KNNK..........",
    "..KNNNK..........",
    ".KNNNK...........",
    ".KNNK............",
    "KNNNK............",
    "KNNK.............",
    ".KK.............."
  ] };

  const feel = { x: 42, y: 11, rows: [
    ".............KKK.",
    "............KVVVK",
    ".........KKKKVVVK",
    ".......KKNNNNKKK.",
    "......KTTKKKK....",
    ".....KVKK........",
    "....KVK..........",
    "...KVK...........",
    "...KVK...........",
    "..KVK............",
    ".KVK.............",
    "KVK..............",
    ".K..............."
  ] };

  const shield = { x: 0, y: 5, rows: [
    "............................KKKK.................",
    "..........................KKKKKKKK...............",
    ".......................KKKKKKVVKKKK..............",
    "....................KKKKKKKVVVLVVKKKK............",
    "................KKKKKKKKVVVVNLLLNVKKKK...........",
    "............KKKKKKKKKVVVVVVLLYLLLUVVKKKK.........",
    "........KKKKKKKKKVVVVVVUUNLLLLYLLLLNVKKKK........",
    "......KKKKKKKVVVVVVUIIUUNNNLLLLYYLLLNVVKKK.......",
    ".....KKKKVVVVVVUULLUUUUUUNNNLLLLLYLLLUNVKK.......",
    "....KKKVVVVUULIILUUUUUUUUUNNULLLLLLLLUUNKKKK.....",
    "....KKVVVULLLUUUUUUUUUUUUVVNNULLLLLLLUUNKKKKK....",
    "...KKKVVUUUUUUNNNUUUVVUVVULLNNULLLLLLUUNVKKKKK...",
    "...KKVVUIINNNNNNVVVVVVVULLLLUNUULLLLLUUNVKWKKKK..",
    "..KKKVUUUNNNNNNVVVVVVULLLLLLUNUUULLLUUUNKKKKKKK..",
    "..KKVVUUNNNNNNVVVVUULLLLLLLLUNUUUULLUUUUUKKKKKKK.",
    ".KKKVUNNNNNNNVVVUULLLLLLLLLUUNUUUULLUUUULLKLUKKKK",
    ".KKVUNNNNNNNVVUULLLLLLLLLLLUUNNUUUULUUUULLLLUVVKK",
    "KKKUNNNNNNVVUULLLLLLLUUUUUUUUNNUUUUUUUUUUUUUUUVKK",
    "KKVQQQQQQQQQQUUUUUUUUUUUUUUUVNNUUUUUUUUUUUUUUUVKK",
    "KKKVQQQQQQQQQVVUUUUUUUUUUUUUVNNUUUUUUUUUUVVVVUVKK",
    ".KKUUVQQQQQQVVVVVUUUUUUUUUUUVNNUUUUUUUUUUUUUUVVKK",
    ".KKKUNVQQQQVVVVVVVVUUUUUUUUUVNNUUUUUUUUUUUKUUVKKK",
    "..KKVUNNVQVVVVVVVVVVVUUUUUUUVNNUUUUUUUUUUKWKKKKK.",
    "..KKKUUNNNVVVVVVNNNNVVVUUUUUNNNUUUUUUUUNKKKKKKK..",
    "...KKVUNIINNNNNNNNNNNNVVVUUUNNNUUUUUUUUNNKKKKKK..",
    "...KKKVUNNNNNNNNNNNNNNNNVVVNNNNUUUUUUUNNNKKKKK...",
    "....KKVVVNNNNNNNNNNNNNNNNNNNNNUUUUUUUNNNNKKKK....",
    "....KKKVVVVNNNIINNNNNNNNNNNNNNUUUUUNNNNNNKKK.....",
    ".....KKKKVVVVNNNNNNNNNNNNNNNNNUUUUNNNNNNKKK......",
    "......KKKKKKKVVNNNNNIINNNNNNNNUUUNNNNNVKKK.......",
    "........KKKKKKKKKVVNNNNNNNNNNNUNNNNNVKKKK........",
    "............KKKKKKKKKVVVVVNNNNNNNNVVKKKK.........",
    "................KKKKKKKKVVVVNNNNVVKKKK...........",
    "....................KKKKKKVVVNVVVKKKK............",
    ".......................KKKKKKVVKKKK..............",
    ".........................KKKKKKKKK...............",
    "............................KKKK................."
  ] };

  const hindB = { x: 1, y: 26, rows: [
    "....................KK.",
    "...................KVVK",
    "..................KVVVK",
    "..................KVVK.",
    ".................KVVVK.",
    "................KVVVK..",
    "...............KVVVK...",
    "...............KVVK....",
    "..............KVVVK....",
    ".............KVVVK.....",
    "............KVVVK......",
    "........KKKKKVVK.......",
    "....KKKKNNNNNNVK.......",
    "...KNNNNUUUUNNK........",
    "...KVNNNNKKKKK.........",
    "..KVKKKKK..............",
    "..KVK..................",
    ".KVK...................",
    "KVK....................",
    ".K....................."
  ] };

  const middleB = { x: 23, y: 28, rows: [
    ".....KK.",
    "....KNNK",
    "....KNNK",
    "...KNNNK",
    "...KNNK.",
    "..KNNNK.",
    "..KNNK..",
    ".KNNNK..",
    ".KNNK...",
    "KNNNK...",
    "KUUK....",
    "KUUK....",
    "KUUUK...",
    ".KUUK...",
    ".KUUK...",
    ".KVVKK..",
    "..KKVVK.",
    "....KKVK",
    "......K."
  ] };

  const frontB = { x: 34, y: 27, rows: [
    ".KK..............",
    "KNNK.............",
    "KNNNK............",
    ".KNNK............",
    ".KNNNK...........",
    "..KNNNK..........",
    "...KNNK..........",
    "...KNNNK.........",
    "....KNNKKKKKK....",
    "....KNUUUUUUUK...",
    ".....KUUUUUVUK...",
    "......KKKKKKVK...",
    "............KVK..",
    ".............KVK.",
    "..............KVK",
    "...............K."
  ] };

  const feelB = { x: 42, y: 23, rows: [
    ".K...............",
    "KVK..............",
    ".KVK.............",
    "..KVK............",
    "...KVK...........",
    "...KVK...........",
    "....KVK..........",
    ".....KVKK........",
    "......KTTKKKK....",
    ".......KKNNNNKKK.",
    ".........KKKKVVVK",
    "............KVVVK",
    ".............KKK."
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
    const t = frame % 36;
    const beat = Math.sin(t * Math.PI / 9);
    const turn = Math.sin(t * Math.PI / 18);
    tilt(hind, 21, 17, .27 * beat);
    tilt(middle, 27, 17, -.24 * beat);
    tilt(front, 36, 17, .28 * beat);
    tilt(hindB, 21, 29, .27 * beat);
    tilt(middleB, 27, 29, -.24 * beat);
    tilt(frontB, 36, 29, .28 * beat);
    tilt(feel, 43, 22, .27 * turn);
    tilt(feelB, 43, 24, -.20 * turn + .06 * beat);
    paint(shield, 0, Math.round(.68 * beat));
    return canvas;
  };
})();
return stinkbug_16bit;
},
function(){
const earwig_16bit = (() => {
  // ハサミムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#332237", B: "#614355", S: "#ae7a70",
    W: "#fffcf5", H: "#612a22", J: "#9d4623", O: "#eb7624",
    T: "#ef9945"
  };

  const leg = { x: 15, y: 5, rows: [
    ".K................",
    "KOK...............",
    ".KOK..............",
    ".KOKKKKKKKKK......",
    "..KOTTTTTTTJK.....",
    "...KKKKKKKJJJK....",
    "..........KJJK....",
    "..........KJJJK...",
    "...........KJJK...",
    "...........KJJJK..",
    "............KJJK..",
    "............KJJJK.",
    ".............KJJK.",
    ".............KJJJK",
    "..............KJJK",
    "...............KK."
  ] };

  const legTwo = { x: 30, y: 1, rows: [
    "..K.....",
    ".KOK....",
    ".KOK....",
    "KOK.....",
    "KTK.....",
    ".KTK....",
    "..KTK...",
    "..KTK...",
    "...KTKK.",
    "....KTJK",
    "....KJJK",
    "....KJJK",
    "...KJJJK",
    "...KJJK.",
    "...KJJK.",
    "...KJJK.",
    "..KJJJK.",
    "..KJJK..",
    "..KJJK..",
    "...KK..."
  ] };

  const legThree = { x: 38, y: 5, rows: [
    "..............K.",
    ".............KOK",
    ".............KOK",
    "............KOK.",
    "..........KKKOK.",
    "......KKKKTTOK..",
    ".....KTTTTKKK...",
    "....KJJJKK......",
    "....KJJK........",
    "...KJJJK........",
    "..KJJJK.........",
    ".KJJJK..........",
    ".KJJK...........",
    "KJJJK...........",
    "KJJK............",
    ".KK............."
  ] };

  const jaw = { x: -1, y: 8, rows: [
    ".......KKKKK..........",
    ".....KKKKKKKKKK.......",
    "...KKKKKHHHKKKKKK.....",
    "..KKKKHHHOOOHHKKKK....",
    "..KKHOOOOHHJJJHHKKK...",
    ".KKKHHHJJJJJJJJHHKK...",
    ".KKHHHHHJJJJJJJJJKKK..",
    "KKKHHHKKKHJJJJJJJJKK..",
    "KKHHKKKKKKKKJJJJJJKKK.",
    "KKKKKKK.KKKKKKJJJJHKK.",
    ".KKKK......KKKKHJJHKK.",
    ".............KKKHHHKKK",
    "..............KKKKHHKK",
    "...............KKKKHKK",
    ".................KKKKK",
    "..................KKK."
  ] };

  const antenna = { x: 47, y: 6, rows: [
    ".................K.",
    "................KOK",
    "...............KOK.",
    "..............KOK..",
    "..............KOK..",
    "...........KKKOK...",
    ".......KKKKHHOK....",
    "......KTTJJJKK.....",
    "......KJJKKK.......",
    ".....KHKK..........",
    "...KKHK............",
    "..KHHK.............",
    ".KHKK..............",
    "KHK................",
    ".K................."
  ] };

  const beetle = { x: 11, y: 12, rows: [
    "..........KKKKKKKKKKKKKKKKKK...................",
    "......KKKKKKKKKKKKKKKKKKKKKKK......KKKKK.......",
    "....KKKKKKKHJJKJJKKKKDDDDDDKKKKKKKKKKKKKKK.....",
    "...KKKKHJJKJJJKJJJKJSSSSSSBDKKKKKKKKJJJKKKK....",
    "..KKKHKJTTKTTTKTTTKBBBBBBBBBDOOOOKHKWOOJHKKK...",
    ".KKKJJKJJJKTTTKTTTKBBBBBBBBBDOOOOHJKKOOHJHKKK..",
    "KKKHJJKJJJKJJJKJJJKBBBBBBBBBDJJJJJJJJJJJHHKKKK.",
    "KKHHJJKJJJKJJJKJJJKDBBBBBBBDDJJJHJJJJJJJJJHHKKK",
    "KKHHJJKHHHKHHHKHHHKKKKKKKKKKKJJJHJJJJJJJJJHKHKK",
    "KKHHJJKJJJKJJJKJJJKDDDDDDDDDDJJJHHJJJJJJJHHHKKK",
    "KKKHHHKDDDKDDDKDDDKDDDDDDDDDDJJJJHHJJJJJHHKKKK.",
    ".KKKHHKDDDKDDDKDDDKDDDDDDDDDDJJJJHHKWJJHHHKKK..",
    "..KKKHDDDDKDDDKDDDKDDDDDDDDDDKJJJKHKKHHHHKKK...",
    "...KKKDDDDDDDDKDDDKHDDDDDDDDKKKKKKKKHHHKKKK....",
    "....KKKKKKKHHHHHKKKKKDDDDDDKKKKKKKKKKKKKKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKK......KKKKK.......",
    "..........KKKKKKK...KKKKKKKK..................."
  ] };

  const legB = { x: 15, y: 20, rows: [
    "...............KK.",
    "..............KJJK",
    ".............KJJJK",
    ".............KJJK.",
    "............KJJJK.",
    "............KJJK..",
    "...........KJJJK..",
    "...........KJJK...",
    "..........KJJJK...",
    "..........KJJK....",
    "...KKKKKKKJJJK....",
    "..KOTTTTTTTJK.....",
    ".KOKKKKKKKKK......",
    ".KOK..............",
    "KOK...............",
    ".K................"
  ] };

  const legTwoB = { x: 30, y: 20, rows: [
    "...KK...",
    "..KJJK..",
    "..KJJK..",
    "..KJJJK.",
    "...KJJK.",
    "...KJJK.",
    "...KJJK.",
    "...KJJJK",
    "....KJJK",
    "....KJJK",
    "....KTJK",
    "...KTKK.",
    "..KTK...",
    "..KTK...",
    ".KTK....",
    "KTK.....",
    "KOK.....",
    ".KOK....",
    ".KOK....",
    "..K....."
  ] };

  const legThreeB = { x: 38, y: 20, rows: [
    ".KK.............",
    "KJJK............",
    "KJJJK...........",
    ".KJJK...........",
    ".KJJJK..........",
    "..KJJJK.........",
    "...KJJJK........",
    "....KJJK........",
    "....KJJJKK......",
    ".....KTTTTKKK...",
    "......KKKKTTOK..",
    "..........KKKOK.",
    "............KOK.",
    ".............KOK",
    ".............KOK",
    "..............K."
  ] };

  const jawB = { x: -1, y: 17, rows: [
    "..................KKK.",
    ".................KKKKK",
    "...............KKKKHKK",
    "..............KKKKHHKK",
    ".............KKKHHHKKK",
    ".KKKK......KKKKHJJHKK.",
    "KKKKKKK.KKKKKKJJJJHKK.",
    "KKHHKKKKKKKKJJJJJJKKK.",
    "KKKHHHKKKHJJJJJJJJKK..",
    ".KKHHHHHJJJJJJJJJKKK..",
    ".KKKHHHJJJJJJJJHHKK...",
    "..KKHOOOOHHJJJHHKKK...",
    "..KKKKHHHOOOHHKKKK....",
    "...KKKKKHHHKKKKKK.....",
    ".....KKKKKKKKKK.......",
    ".......KKKKK.........."
  ] };

  const antennaB = { x: 47, y: 20, rows: [
    ".K.................",
    "KHK................",
    ".KHKK..............",
    "..KHHK.............",
    "...KKHK............",
    ".....KHKK..........",
    "......KJJKKK.......",
    "......KTTJJJKK.....",
    ".......KKKKHHOK....",
    "...........KKKOK...",
    "..............KOK..",
    "..............KOK..",
    "...............KOK.",
    "................KOK",
    ".................K."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 23, 1, 1);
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
    const phase = t * Math.PI / 24;
    const move = Math.sin(phase * 2);
    const close = pulse(t, 7, 13, 22, 32);
    const wag = Math.round(close * 3);
    tilt(leg, 30, 19, move * .17);
    tilt(legTwo, 33, 19, -move * .18);
    tilt(legThree, 39, 19, move * .19);
    tilt(legB, 30, 21, move * .17);
    tilt(legTwoB, 33, 21, -move * .18);
    tilt(legThreeB, 39, 21, move * .19);
    tilt(antenna, 49, 19, Math.sin(phase) * .23);
    tilt(antennaB, 49, 21, Math.cos(phase) * .21);
    tilt(jaw, 17, 20, -.26 * close, 0, -wag);
    tilt(jawB, 17, 20, .26 * close, 0, -wag);
    wave(beetle, x => -Math.max(0, (32 - x) / 17) * wag);
    return canvas;
  };
})();
return earwig_16bit;
}
]);
