window.pixelBatch("2021-16bit",[
function(){
const workbench_16bit = (() => {
  // 作業台　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#565576", A: "#afc3e2", H: "#562536",
    J: "#8e4326", O: "#be662a", T: "#e79340", I: "#fed580"
  };

  const table = { x: -1, y: 0, rows: [
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "........KKKIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTKK",
    ".......KKKITTTTTTTTTTTTTTTTTTTIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTHKK",
    ".....KKKKITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHKK",
    "....KKKKITOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTHHJKK",
    "...KKKIITTHHHTTIIIHHHIIITTHHHTTTTTHHHTTTTTHHHTTTTTTTTTTTTTHHJHKK",
    "..KKKITTTHHHHHTTTHHHHHTTTHHHHHTTTHHHHHTTTHHHHHTTTTTTTTTTHHHJHHKK",
    ".KKKITTOOOJJJOOOOOJJJOOOOOJJJOOOOOJJJOOOOOJJJOOOOOOOOOOHHHJHHHKK",
    "KKKITTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHJJHHHHKK",
    "KKIIIIIIIIIIIIHHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIHHJHHHHHHKK",
    "KKOOOOOOOOOOOHHJJJJJJJJJJHHOOOOOOOOOOOOOOOOOOOOOOOOOOHJHHHHHHKKK",
    "KKOOOOOOOOOOOHJJJJJJJJJJJJHOOOOOOOOOOOOOOHHHHHOOOOOOOJHHHHHHKKK.",
    "KKOOOOOJJJJJOHJJJJJJJJJJJJHJJJJJJJJJJJOOOOOOOOOOOOOOOHHHHHKKKK..",
    "KKOOOOOOOOOOOHJJJJJJJJJJJJHOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKKKK...",
    "KKHHHHHHHHHHHHJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "KKHHHHHHHHHHHHJJJJJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK......",
    "KKKKKKKKJJJJJHJJJJJJJJJJJJHOOOOOOOOOOOOOOOOOOJJJJJJJJJHHKK......",
    ".KKKKHHHHHHHHHJJJJJJJJJJJJHOOOOOOOOOOOOOOOOOHHHHHHHHJJHHKK......",
    "...KKHHHHHHHHHJJJJJJJJJJJJHOOOOOOOOOOOOOOOOOHHHHHHHHJJHHKK......",
    "...KKHHHHHHHHHJJJJJJJJJJJJHJJJJJJJJJJJJJJJJJHHHHHHHHJJHHKK......",
    "...KKHOOOOOHHHHJJJJJJJJJJHHJJJJJJJJJJJJJJJJJHOOOOOHHJJHHKK......",
    "...KKHOOOOOHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKHOOOOOHHJJHHKK......",
    "...KKHTAAOOHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKHOOAAOHHJJHHKK......",
    "...KKHBAABOHHHHKKKKKKKKKKKKK..............KKHOBAABHHJJHHKK......",
    "...KKHBBBBOHHHHKKKKKKKKKKKK...............KKHOBBBBHHJJHHKK......",
    "...KKHTBBOOHHHHKK.........................KKHOOBBOHHJJHHKK......",
    "...KKHTTOJOHHHHKK.........................KKHTTOOOHHJJHHKK......",
    "...KKHTTOJOHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHTTOOOHHJJHHKK......",
    "...KKHTTOJOHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHTTOOOHHJJHHKK......",
    "...KKHTTOJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOOOHHHHHHKK......",
    "...KKHTTOJOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHTTOOOHHOOHHKK......",
    "...KKHTTOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHTTOOOHHOOHHKK......",
    "...KKHTTOOOHHOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHTTOOOHHOHHHKK......",
    "...KKHTTOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHTTOJOHHOHHHKK......",
    "...KKHOOOOOHHOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJHTTOJOHHJHHHKK......",
    "...KKHOOOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHTTOJOHHHHHHKK......",
    "...KKHOOOOOHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHTTOJOHHHHHHKK......",
    "...KKHOOJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOJOHHHHHHKK......",
    "...KKHOOJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOOOHHHHHHKK......",
    "...KKHOOJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTOOOHHHKKKKK......",
    "...KKHOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOOHHKKKKK.......",
    "...KKHOOOOOHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOOOHHKK..........",
    "...KKHOOOOOHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOOOHHKK..........",
    "...KKHHHHHHHHKK...........................KKHHHHHHHHKK..........",
    "...KKHHHHHHHHKK...........................KKHHHHHHHHKK..........",
    "...KKKKKKKKKKKK...........................KKKKKKKKKKKK..........",
    "....KKKKKKKKKK.............................KKKKKKKKKK..........."
  ] };

  const jaw = { x: 9, y: 11, rows: [
    "..KKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJHK.",
    "KHIIIIIAAATTTTTHK",
    "KHTTTTAABAATTTTHK",
    "KHTTTAABBBAATTTHK",
    "KHOOBABBBBBABOJHK",
    "KHOOBAABBBAABOJHK",
    "KHJOBBAABAABBJJHK",
    "KHHJJBBAAABBJJHHK",
    ".KHHHHBBBBBHHHHK.",
    "..KKKKHBBBHHKKK..",
    "......KKKKKK....."
  ] };

  const handle = { x: 14, y: 6, rows: [
    "..KKK..",
    ".KJJJK.",
    "KTTTOK.",
    "KHOOOHK",
    ".KOOOK.",
    ".KTHJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KTJJK.",
    ".KJJJK.",
    "KTTTOK.",
    "KHOOOHK",
    ".KOOOK.",
    "..KHK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    paint(table);
    const loose = pulse(t, 4, 25, 34, 54);
    const shift = Math.round(loose * 3);
    paint(jaw, -shift, shift);
    tilt(handle, 17, 17, loose * 2.8, -shift, shift);
    return canvas;
  };
})();
return workbench_16bit;
},
function(){
const smelter_16bit = (() => {
  // 溶鉱炉　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#62566a", S: "#8e8192",
    A: "#c5b7b0", C: "#dfefff", E: "#cb2324", R: "#ff5022",
    H: "#6f3434", J: "#97452b", O: "#be5932", T: "#e88755",
    G: "#ffad16", Y: "#fff069", F: "#fff1ca"
  };

  const furnace = { x: -1, y: -2, rows: [
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    ".................KKKKKKKKKKKKKKKKKKKKKKK.................",
    "................KKKDBBBBBBBBBBBBBBBBBDKKK................",
    "................KKDCCCCCCCAAAAAAAAAAAADKK................",
    "................KKDBSSSSSSSSSSSSSSSSBBDKK................",
    "................KKDDBBBBBBBBBBBBBBBBBDDKK................",
    "................KKKDDDDDDDDDDDDDDDDDDDKKK................",
    ".................KKKKBBSSSSBBBDDDDBBKKKK.................",
    "..................KKKBBSSSSBBBDDDDBBKKK..................",
    ".................KKKKBBSSSSBBBDDDDBBKKKK.................",
    ".............KKKKKKKDDDDDDDDDDDDDDDDDKKKKK...............",
    "............KKKKKKDDDDDDDDDDDDDDDDDDDDDKKKK..............",
    "...........KKKTTTTTDDDTTTTTTTTDDDTTTTTTTTKKKK............",
    "..........KKKJJJJJJJDOOOOOOOOOODJJJJJJJJJJKKKK...........",
    "..........KKDJOJJJJJDOOOOOOOOOODJOJJJJJJJJDDKKK..........",
    ".........KKKDJJJJJJJDOOOOOOOOOODJJJJJJJJJJDDDKK..........",
    ".........KKDDDJJJJJDDDOOOOOOOODDDJJJJJJJJDDDDKKK.........",
    "........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK........",
    ".......KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.......",
    ".......KKDAAADAAAAAAAAADAAAAAAAAADAAAAAAAAADAAADKK.......",
    ".......KKDBSDDDSSSSSSSDDDSSSSSSSDDDSSSSSSSDDDBBDKK.......",
    "......KKKDDBBDBBBBBBBBBDBBBBBBBBBDBBBBBBBBBDBBDDKK.......",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".....KKDDDDTTTTTTTTDDDTTTTDDDDDDDTTTTTTTTDDDJJJJJKKK.....",
    ".....KKJJDJJJJJJJJJJDOODDDDDDDDDDDJJJJJJJJDHHHHHHHKK.....",
    ".....KKJODJOJJJJJJJJDDDDDDSSSSSDDDDDJJJJJJDHOHHHHHKKK....",
    "....KKKJJDJJJJJJJJJJDDDSSSSSSSSSSSDDDJJJJJDHHHHHHHDKK....",
    "....KKDDDDDJJJJJJJJDDDSSSSSKKKSSSSSDDDJJJDDDHHHHHDDKK....",
    "....KKDDDDDDDDDDDDDDDSSSSSKKKKKSSSSSDDDDDDDDDDDDDDDKKK...",
    "...KKKDBBBBBBBBBBDDDSSSSSKKKKKKKSSSSSDDDBBBBBBBBBBDDKK...",
    "...KKDAAADAAAAAAADDSSSSSKKKKKKKKKSSSSSDDAAAAAAAAAAADKK...",
    "...KKDBSDDDSSSSSDDSSSSSKKKKKKKKKKKSSSSSDDSSSSSSSSBBDKK...",
    "...KKDDBBDBBBBBBDDSSSSKKKKKKKKKKKKKSSSSDDBBBBBBBBBDDKKK..",
    "...KKDDDDDDDDDDDDDSSSKKKKKKKKKKKKKKKSSSDDDDDDDDDDDDDDKK..",
    "...KKDDDDDDDDDDDDSSSKKKKKKKKKKKKKKKKKSSSDDDDDDDDDDDDDKK..",
    "...KKDTTDDDTTTTDDSSKKKKKKKKKKKKKKKKKKKSSDDDDJJJJJJJDDKK..",
    "...KKJJJJDJJJJJDDSSKKKKKKKKKKKKKKKKKKKSSDDDHHHHHHHHHDKKK.",
    "..KKKJOJJDJOJJJDDSSKKKKKKKKKKKKKKKKKKKSSDDDHOHHHHHHHDDKK.",
    "..KKDJJJJDJJJJJDDSSKKKKKKKKKKKKKKKKKKKSSDDDHHHHHHHHHDDKK.",
    ".KKKDDJJDDDJJJJJDSSKKKKKKKKKKKKKKKKKKKSSDDDDHHHHHHHDDDKK.",
    ".KKDDDDDDDDDDDDDDSSKKKKKKKKKKKKKKKKKKKSSDDDDDDDDDDDDDDKK.",
    "KKKDDDTTTTTTTTDDDSSKKKKKKKKKKKKKKKKKKKSSDJJJJJJDDDJJJDKK.",
    "KKDDDJJJJJJJJJJDJSSKBBBBBBBBBBBBBBBBBKSSHHHHHHHHDHHHHHKK.",
    "KKDDDJOJJJJJJJJDJSSKBBDDDDDDDDDDDDDDBBBSHHHHHHHHDHOHHHKKK",
    "KKDDBBBBBBBBBBBBBSSBBBBDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDKK",
    "KKDAAADAAAAAAAAADSSBBBBBBDDDDDDDDDDDDDDDDBBBAADAAAAAAADKK",
    "KKDBSDDDSSSSSSSDDSSKKBBBBBBDDDDDDDDDDDDDDDDBBBDDSSSSBBDKK",
    "KKDDBBDBBBBBBBBBDBBKKKKBBBBBBDDDDDDDDDDDDDDDDBBBBBBBBDDKK",
    "KKDDDDDDDDDDDDDDDDDKKKKKKBBBBBBDDDDDDDDDDDDDDDDDBBBDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDDDDDDDDDDDDDDDDDBBBDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBDDDDDDDDDDDDDDDDDBBBKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBDDDDDDDDDDDDBBBBBKKK",
    ".............................KKKKKKBBBBDDDDBBBBBBBBBBBKK.",
    "...............................KKKKKKBBBBBBBBBBBBBBBBKKK.",
    "..................................KKKKKBBBBBBBBBBBBBKKK..",
    "....................................KKKKKKKKKKKKKKKKKK...",
    "......................................KKKKKKKKKKKKKKK...."
  ] };

  const coals = { x: 19, y: 28, rows: [
    "........E........",
    "........EE.......",
    ".......EEEE...E..",
    "..E....EEEE..EE..",
    "..E...EEREEE.EEE.",
    ".EEE..EERREEEEEE.",
    ".EEE.EERRRREEEEE.",
    "EEEEEEERRGRREEREE",
    "EEREEEERGGGRRRREE",
    "EERRRERRGGGGRRREE",
    "EERRRRRGGGGGRRRRE",
    "ERRGGRRGGGGGGRRGE",
    "ERGGGGGGGGGGGGGGE",
    "EGGYYYYYYYYYYYYGE",
    "...YYYYYYYYYYYYG."
  ] };

  const stream = { x: 22, y: 42, rows: [
    "EYYGGGGGGGGEE..............",
    "..EYYYGGGGGGGEE............",
    "....EGYYYGGGGGGEE..........",
    "......EEGYYGGGGGGEE........",
    "........EEGYYYGGGGGEE......",
    "...........EEGYYYGGGGEE....",
    ".............EEEGYYGGGGEE..",
    "...............EEEGGGGGGGEE",
    ".................EEEEEE...."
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
    paint(furnace);
    const a = t * Math.PI / 24;
    stretch(coals, 27, 42, 1, .84 + .17 * Math.sin(5 * a) + .12 * Math.cos(7 * a));
    paint(stream);
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 8) % 16;
      span(27 + k, 42 + Math.round(k * .44), 3, k < 6 ? "F" : "Y");
    }
    const ember = (t % 12);
    if (ember < 10) dot(25 + Math.round(3 * Math.cos(3 * a)), 37 - ember, "Y");
    return canvas;
  };
})();
return smelter_16bit;
},
function(){
const cauldron_16bit = (() => {
  // 大釜　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1427", D: "#30243e", B: "#433952", S: "#636482",
    A: "#9192bf", C: "#c6d6e7", Y: "#fcff8b", F: "#fff1ca",
    V: "#114d35", N: "#1e942c", U: "#70d622", L: "#c0ff2b"
  };

  const cauldron = { x: -2, y: 0, rows: [
    ".......................KKKKKKKKKKK.......................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK.............",
    "...........KKKKKKBBBBSSSSSSSSSBBBBBBBBBBKKKKKK...........",
    ".........KKKKKBBSSSSSSSSDDDDDDDDDSSBBBBBBBBKKKKK.........",
    "........KKKKBSSSSSDDDDDDKKKKKKKKKDDDDDDBBBBBBKKKK........",
    ".......KKKBSSCSDDKKKKKKKKKKKKKKKKKKKKKKKDDBBBBBKKK.......",
    "......KKKBSSCDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBKKK......",
    ".....KKKBSCCDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBKKK.....",
    ".....KKBSCDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBKK.....",
    ".....KKBSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBKK.....",
    "....KKKBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBKKK....",
    "...KKKKKBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDBBBKKKKK...",
    "..KKKBBKKBSSSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBBBKKSBKKK..",
    ".KKKBBSKKKBSSSAAAAKKKKKKKKKKKKKKKKKKKKKKDAAAABBKKKBSBKKK.",
    ".KKBBSBKKKKKBSSSSSDDDDDDKKKKKKKKKDDDDDDBBBBBBKKKKKBBSBKK.",
    "KKKBSBKKKKKKKKBBSSSSSSSSDDDDDDDDDSSBBBBBBBBKKKKKKKKBBSKKK",
    "KKBSBBKKKSKKKKKKKBBBBSSSSSSSSSBBBBBBBBBBKKKKKKKKKKKBBBBKK",
    "KKBBBKKKSSSSKKKKKKKKKKKKBBBBBBBBBKKKKKKKKKKKKDBDKKKKBBBKK",
    "KKBBBKKKSSSSAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBDKKKKBBBKK",
    "KKBBBKKBSSSSAAAAAKKKKKKKKKKKKKKKKKKKKKKKBBDDDDBDDKKKBBBKK",
    "KKBBBBKSSSSAAAAAAAASSSSSKKKKKKKKKBBBBBBBBBBBBDDBDKKBBBBKK",
    "KKKBBBKSSSSAACCAAASSSSSSSSSSBBBBBBBBBBBBBBBBBDDBDKKBBBKKK",
    ".KKBBBBSSSAAACCAASSSSSSSSSSSBBBBBBBBBBBBBBBBBSDBDDBBBBKK.",
    ".KKKBBBBSSAAAAAAASSSSSSSSSSBBBBBBBBBBBBBBBBBBSDBDDBBBKKK.",
    "..KKKBBBSSAAAAAASSSSSSSSSSSBBBBBBBBBBBBBBBBBSDDBDDBBKKK..",
    "...KKKKDSSSAAAASSSSSSSSSSSSBBBBBBBBBBBBBBBBBSDBDDDKKKK...",
    "....KKKDBSSAAASSSSSSSSSSSSBBBBBBBBBBBBBBBBBSDDBDDDKKK....",
    ".....KKKBBSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBSDDBDDKKK.....",
    "......KKDBBSSSSSSBBBSSSSBBBBBBBBBBBBBBBBBBBBDBDDDKK......",
    "......KKDDBBSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBDDDDDKK......",
    "......KKKDBBBBBSSSSSBBBBBBBBBBBBBBBBBBBBBBBDBDDDKKK......",
    ".......KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBDDDDKK.......",
    ".......KKKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDBDDDDKKK.......",
    "........KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDKK........",
    "........KKKDDDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDKKK........",
    ".........KKKDDDDDBBBBBBBBBBBBBBBBBBBBDDDDDDDDKKK.........",
    "..........KKDDDDDDDDBBBBBBBBBBBBBDBDDDDDDDDDDKK..........",
    "..........KKDDBDDDDDDDDDBBBBBBBDDDDDDDDDDDBDDKKK.........",
    "..........KKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBDDDKK.........",
    "..........KKDBBBBDDDDDDDDDDDDDDDDDDDDDDDBBBDDDKK.........",
    "..........KKDBBBDDDKKDDDDDDDDDDDDDDDKKKDBBBDDDKK.........",
    ".........KKKDBBBDDKKKKKKKDDDDDDDKKKKKKKDBBBBDDKK.........",
    ".........KKDBBBBDDKKKKKKKDDDDDDDKKKKKKKDDBBBDDKKK........",
    ".........KKDBBDDDDKK...KKDDDDDDDKK...KKDDBBBDDDKK........",
    ".........KKDDDDDDKKK...KKKDDDDDKKK...KKKDDDDDDDKK........",
    ".........KKDDDDDDKK.....KKKDDDKKK.....KKDDDDDDDKK........",
    ".........KKKKKKKKKK......KKKKKKK......KKKKKKKKKKK........",
    "..........KKKKKKKK........KKKKK........KKKKKKKKK........."
  ] };

  const broth = { x: 10, y: 6, rows: [
    "............UUUUUUUUU............",
    "......UUULLLUUUUUUUUUUUUUUU......",
    "...UULLLLUUUUUUUUUUUUUUUUUUUUU...",
    ".VULLLLLUUUUUUUUUUUUUUULUUUUUUUV.",
    ".ULLYYYYLUUUUUUUUUUUUULLLUUUUUUU.",
    "NNULLLLLLLLLUUUUUUULLLLLLLLLLUUNN",
    ".NNUULLLLLLLLLLLLLLLLLUUUUUUUUNN.",
    ".VNNNNUUULLYYYYYYLUUUUUUUUUNNNNV.",
    "...VVNNNNNNNUUUUUUUUUNNNNNNNVV...",
    "......VVVVVNNNNNNNNNNNVVVVV......",
    "............VVVVVVVVV............"
  ] };

  const bubble = { x: -6, y: -6, rows: [
    ".....VVV.....",
    "..VVVNNNVV...",
    ".VUUUUUUUNV..",
    ".VUYFFYYUNNV.",
    "VUUYFFYYUUNV.",
    "VUUYYYYYUUNVV",
    "VUUUUUUUUUNVV",
    "VVUUUUUUUNNVV",
    ".VUUUUUUUNVV.",
    ".VVVVNNNVVVV.",
    "..VVVVVVVVV..",
    "...VVVVVVV...",
    ".....VVV....."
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
    paint(cauldron);
    const phase = t * Math.PI / 24;
    wave(broth, x => .7 * Math.cos(x * .29 + phase * 3));
    for (const [x, y, start, r] of [[18, 11, 0, .88], [34, 10, 14, .72], [25, 10, 29, 1]]) {
      const k = (t + 48 - start) % 48;
      if (k < 14) {
        const size = r * pulse(k, -1, 10, 12, 14);
        stretch(bubble, 0, 0, size, size, x, y - Math.round(6 * size));
      } else if (k < 23) {
        const u = k - 14;
        const h = y - Math.round(6 * r + 2 + 3 * Math.sin(u * .53));
        disk(x - 2 - Math.floor(u / 2), h, u < 5 ? 1 : 0, "U");
        disk(x + 1 + Math.floor(u / 2), h - 2, u < 5 ? 1 : 0, "L");
      }
    }
    return canvas;
  };
})();
return cauldron_16bit;
},
function(){
const crystalball_16bit = (() => {
  // 水晶玉　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291331", C: "#dfefff", W: "#fffcf5", M: "#d7ccff90",
    P: "#e2ffffcc", H: "#783725", J: "#a84e29", O: "#cf722e",
    G: "#ffbd32", Y: "#fff38b", I: "#ffdc98", a: "#28227d",
    b: "#2953c9", c: "#4691fe", d: "#6adfff", f: "#472161",
    g: "#7042c2", h: "#956aff", i: "#edc5ff"
  };

  const stand = { x: 3, y: 32, rows: [
    ".............KKKKKKKKKKKKKKKKKKKK............",
    "............KKKKKKKKKKKKKKKKKKKKKK...........",
    "............KKHHHHHHHHHHHHHHHHHHKK...........",
    "...........KKKHHHHHHHHHHHHHHHHHHKKK..........",
    "...........KKHHHHHHHHHHHHHHHHHHHHKK..........",
    "...........KKHJJJJJJJJJJJJJJJJHHHKK..........",
    "..........KKKJJJJJJJJJGGJJJJJJHHHKK..........",
    "..........KKHJJJGGGGGJGGGGGJJJJHHKKK.........",
    ".........KKKJJJGGGGGGJGGGGGGGJJHHHKK.........",
    ".......KKKKHJJGGGGGGGJGGGGGGGGJJHHKKKK.......",
    ".....KKKKKHJJJGGGGGGJJGGGGGGGGJJHHHKKKKK.....",
    "...KKKKKOHHJJGGGGGGGJJGGGGGGGGGJJHHHOKKKKK...",
    "..KKKKGOHHJJGGGGGGGGJJGGGGGGGGGJJHHHHOGKKKK..",
    ".KKKJGOHHHJGGGGGGGGGJJGGGGGGGGGGJJHHHHOGJKKK.",
    "KKKJGGHHHJJJJGGGGGGJJJGGGGGGGGGGJJHHHHHGGJKKK",
    "KKJJJGGIIIIIIHHHHGGHHHGGGGGHHHHHHHHHHGGGJJJKK",
    "KKHJJJGIIIIIIHHHHHHHHHHHHHHHHHHHHOGGGGGJJJHKK",
    "KKKHJJJJJJGGGGGGYYYYYYYYYYOOGGGGGGGJJJJJJHKKK",
    ".KKKHHJJJJJJJJJJJGGGGGGGGGGGJJJJJJJJJJJHHKKK.",
    "..KKKKHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKKK..",
    "...KKKKKKHHHHHHHHJJJJJJJJJJJHHHHHHHHKKKKKK...",
    ".....KKKKKKKKKKKKHHHHHHHHHHHKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "................KKKKKKKKKKKKK................"
  ] };

  const orb = { x: 1, y: -2, rows: [
    "....................KKKKKKKKK....................",
    "................KKKKKKKKKKKKKKKKK................",
    "..............KKKKKKKgggggggKKKKKKK..............",
    "............KKKKKggggcccccggggggKKKKK............",
    "..........KKKKKggcccchhhhhhhhcggggKKKKK..........",
    ".........KKKKggcchhhCCCCddddhhhhhgggKKKK.........",
    "........KKKfgccCCCCCCCCaaaaadddhhhhggfKKK........",
    ".......KKKfccCCCCCWWWWWaaaaaaaadddhhhgfKKK.......",
    "......KKKgccCCWWWWWCaaaaaaaaaaaaaddhhhggKKK......",
    ".....KKKfcCCWWWWWCCaaaaaaaaaaabbbbbddhhgfKKK.....",
    "....KKKfcCCWWWWCCCaaaaaaaaabbbbbbbbbddhhgfKKK....",
    "....KKfgCCWWWWCCaaaaaaaabbbbbbbbbbgggCChhgfKK....",
    "...KKKgcCWWWWWCaaaaaabbbbbbbbbbggggggCCChggKKK...",
    "...KKfcCWWWWWCaaaabbbbbbbbbbggggggggggCChhgfKK...",
    "..KKKgcCWWWWaaabbbbbbbbbggggggggggggggCCChggKKK..",
    "..KKfgCCWWWabbbbbbbbbggggggggggggggggggCCChgfKK..",
    ".KKKgcCCWWWbbbbbbbggggggggggggggggggggggCChggKKK.",
    ".KKfgCCdWWbbbbbgggggggggggggggggggggggggCCChgfKK.",
    ".KKfghdbWbbbgggggggggggggggggggggggggggggCChgfKK.",
    ".KKfchdWbgggggggggggggggggggggggggggggggggdhgfKK.",
    "KKKgchWWWgggggggggggggggggggggggggggggggghdhggKKK",
    "KKfghdWWWggggggggggggggggggggggggggggghhhhhdhgfKK",
    "KKfghdgWgggggggggggggggggggggggggggghhhhhhhdhgfKK",
    "KKfghdggggggggggggggggggggggggggghhhhhhhhhhdhgfKK",
    "KKfghdgggggggggggggggggggggggghhhhhhhhhhhccdhgfKK",
    "KKfghdggggggggggggggggggggghhhhhhhhhhhcccccdhgfKK",
    "KKfghdgggggggggggggggggghhhhhhhhhhhcccccccddhgfKK",
    "KKffhdggggggggggggggghhhhhhhhhhhcccccccdddCdhffKK",
    "KKKfbhdggggggggggghhhhhhhhhhhcccccccddddddChbfKKK",
    ".KKfghdgggggggghhhhhhhhhhhcccccccddddddddCdhgfKK.",
    ".KKfghdggggghhhhhhhhhhccccccccdddddddddddCdhgfKK.",
    ".KKffhhdghhhhhhhhhhccccccccddddddddddddiCdhhffKK.",
    ".KKKfghdhhhhhhhhccccccccdddddddddddddiiiCdhgfKKK.",
    "..KKffhddhhhhccccccccdddddddddddddddiiiCddhffKK..",
    "..KKKfbhdhccccccccdddddddddddddddddiiiiidhbfKKK..",
    "...KKffhhdcccccddddddddddddddddddddiiiidhhffKK...",
    "...KKKffhddcdddddddddddddddddddddddiiiddhffKKK...",
    "....KKffbhddWdddddddddddddddddddddiiiddhbffKK....",
    "....KKKffbhddWWdddddddddddddddddiiiiddhbffKKK....",
    ".....KKKffbhdddWWdddddddddddddiiiiiddhbffKKK.....",
    "......KKKffbhhdddWddddddddddiiiiiddhhbffKKK......",
    ".......KKKffbhhdddddddddddiiiiidddhhbffKKK.......",
    "........KKKfffbhhhdddddiiiiidddhhhbfffKKK........",
    ".........KKKKffbbhhhhdddddddhhhhbbffKKKK.........",
    "..........KKKKKfffbbbhhhhhhhbbbfffKKKKK..........",
    "............KKKKKfffffbbbbbfffffKKKKK............",
    "..............KKKKKKKfffffffKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKK...................."
  ] };

  const rim = { x: 5, y: 32, rows: [
    ".K.....................................K.",
    "KHK...................................KHK",
    "KHGKK...............................KKGHK",
    ".KHGHK.............................KHGGK.",
    ".KHGGHK...........................KHGGHK.",
    "..KHYGGKK..........KKK..........KKGGGGHK.",
    "..KHGYYGHKKK....KKKJJJKK.....KKKHGGGGHK..",
    "..KHHGGYYHHHKKKKGGGGGGGJKKKKKHHGGGGGGHK..",
    "...KHGGGGYYGHHHHGYYdddGJJHHGGGGGGGGGHK...",
    "...KHHHGGGGYGGGGGYiWiddGJGGGGIIGGGHHHK...",
    "....KKHHHGGGGGGGGfiWiddfJHIIIGGHHHHKK....",
    "......KKHHHHGGGGGfiiiddfJHGGHHHHHKK......",
    "........KKKHHHGHGffdddffJHHHHHHKK........",
    "...........KKHHHGGfffffJHHHHHKK..........",
    ".............KKKHHHfffHHHKKKK............",
    "................KHHHHHHHK................",
    ".................KKHHHKK.................",
    "...................KKK..................."
  ] };

  const mist = { x: -13, y: -2, rows: [
    "....MMPPM.................",
    "..MMMMMMPPM.............MM",
    "MMMMMMMMMMPPP.......MMMMM.",
    "......MMMMMMMPPMPPPPMMMM..",
    "........MMMMMMMMMMMMMM....",
    ".............MMMMMM......."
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
    const t = frame % 72;
    paint(stand);
    paint(orb);
    const a = t * Math.PI / 36;
    for (let i = 0; i < 2; i++) {
      const p = a + i * Math.PI;
      tilt(mist, 0, 0, .37 * Math.sin(p) - .33, 25 + Math.round(Math.cos(p) * 3), 22 + Math.round(Math.sin(p) * 8));
    }
    for (const [x, y, time] of [[18, 16, 19], [31, 23, 34], [38, 15, 53], [16, 29, 62]]) {
      const r = Math.round(3 * pulse(t, time - 7, time, time + 1, time + 8));
      if (r) shine(x, y, r);
    }
    paint(rim);
    return canvas;
  };
})();
return crystalball_16bit;
},
function(){
const cranehook_16bit = (() => {
  // 吊りフック　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565476", S: "#8795ae",
    A: "#acbed4", C: "#dfefff", W: "#fffcf5", O: "#e47e13",
    G: "#ffbc15", Y: "#fff176", q: "#382b37"
  };

  const hook = { x: 8, y: 20, rows: [
    "............KKKKKKKKKK..........",
    "...........KKKKKKKKKKKK.........",
    "...........KKBBBBBBBBKK.........",
    "...........KKBBBBBBBBKK.........",
    "...........KKBSSSBBBBKK.........",
    "...........KKBSSSBBBBKK.........",
    "...........KKBSSSSSBBKK.........",
    "...........KKBSSSSSBBKK.........",
    ".........KKKKBSSSSSKKKK.........",
    ".......KKKKKKDSSSSSKKK..........",
    "......KKKKDDDDSSSSSKK...........",
    ".....KKKDDDDSSSSSSSKK...........",
    "....KKKDDDDAAAAAASSKK...........",
    "...KKKDDDSAAAAASSSSKK...........",
    "..KKKDDDSAAASSSSSSSKK...........",
    "..KKDDDSWWASSSSSKKKKK...........",
    ".KKKDDSWWWASSKKKKKKK............",
    ".KKDDDAWWASSSKKKK..........KKKK.",
    ".KKDDSWWWSSSKKK...........KKKKKK",
    "KKKDDAWWSSSSKK............KKDDKK",
    "KKDDSWWWSSSKKK...........KKKDDKK",
    "KKDDSWWASSSKK............KKDDDKK",
    "KKDDAAAASSSKK...........KKKDDDKK",
    "KKDDAAAASSKKK..........KKKSDDDKK",
    "KKDDDACASSKKK.........KKKSSDDKKK",
    "KKKDDAACSSSKKK........KKSSCDDKK.",
    ".KKDDSAACSSSKK......KKKKSCSDDKK.",
    ".KKDDSAACASSKKKK.KKKKKKSCSSDDKK.",
    ".KKKDDSAACASSKKKKKKKKSCCSSDDKKK.",
    "..KKDDDSAAAASSSKKKSSSCCSSDDKKK..",
    "..KKKDDDSSAASSSSSSSSCCSSDDKKK...",
    "...KKKDDDDSSSSSSSSSCSSSDDKKK....",
    "....KKKDDDDSSSSSSSSSSSDDKKK.....",
    ".....KKKDDDDSSSSSSSSSDDKKK......",
    "......KKKKDDDDDDDDDDDKKKK.......",
    ".......KKKKKKDDDDDKKKKKK........",
    ".........KKKKKKKKKKKKK..........",
    "............KKKKKKK............."
  ] };

  const gate = { x: 23, y: 30, rows: [
    ".KK............",
    "KYOKK..........",
    "KOYYOK.........",
    ".KOOYOK........",
    "..KKOYOKK......",
    "....KOYYOK.....",
    ".....KOOYOK....",
    "......KKOYOKK..",
    "........KOYYOK.",
    ".........KOOYOK",
    "..........KKOOK",
    "............KK."
  ] };

  const block = { x: 4, y: -2, rows: [
    "......KKKKK..................KKKKK......",
    ".....KKKKKKK................KKKKKKK.....",
    ".....KKBABKK................KKBABKK.....",
    ".....KKBABKKK...............KKBABKK.....",
    ".....KKBBABKKKKKKKKKKKKKKKKKKKBABKK.....",
    ".....KKBBABKKKKKKKKKKKKKKKKKKBABBKK.....",
    "...KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    "..KKKKDDqqqqqqGGGGGGGqqqqqqqGGGGDDKKK...",
    ".KKKDDqYYYYYYYYYYYYYYYYYYYYYYYYYGDDKKK..",
    "KKKDGGqqqqqqqGGGGBBBBBqqqqqGGGGGGGqDKKK.",
    "KKDGGqqqqqqqGGGBSSSSSBBBqqGGGGGGGqqqDKKK",
    "KKDGqqqqqqqGGGSAAAAASSSBBGGGGGGGqqqqqDKK",
    "KKDqqqqqqqGGGSAACCDDDSSSBDGGGGGqqqqqqDKK",
    "KKDqqqqqqqGGGSAACDBBBDSSBBGGGGGqqqqqqDKK",
    "KKDqqqqqqGGGSSAADBBBBBDSSBGGGGqqqqqqqDKK",
    "KKDqqqqqGGGGSSSDBBBBBABDSBDGGqqqqqqqGDKK",
    "KKDqqqqqGGGGSSSDBBBAABBDSBDGGqqqqqqqGDKK",
    "KKDqqqqGGGGGDSSDBAABBBBDBBDGqqqqqqqGGDKK",
    "KKDqqqGGGGGGGSSSDBBBBBDSBDGqqqqqqqGGGDKK",
    "KKDqqqGGGGGGGDSSSDBBBDSBBDGqqqqqqqGGGDKK",
    "KKDqqGGGGGGGqDDBSSDDDBBBDDqqqqqqqGGGDDKK",
    "KKKDGGGGGGGqqqDDDBBBBBDDDqqqqqqqGGGDDKKK",
    ".KKKDGGGGGqqqqqDDDDDDDDDqqqqqqqGGGDDKKK.",
    "..KKKDGGGGqqqqqqqGDDDGGGqqqqqqqGGDDKKK..",
    "...KKKDDGqqqqqqqGGGGGGGqqqqqqqGGDDDKK...",
    "....KKDDDqOOOOOOOOOOOOOOOOOOOOGDDDKKK...",
    "....KKKDDDqqqqqGGGGGGGqqqqqqqGDDDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDKKK......",
    ".......KKKKKDBSSSSSSSSSSSSBBDKKKK.......",
    "........KKKKKDBBBBBBBBBBBBBDKKKK........",
    "...........KKKDDDDDDDDDDDDDKKK..........",
    "............KKKKKKKKKKKKKKKKK...........",
    ".............KKKKKKKKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const a = t * Math.PI / 30;
    const sway = .14 * Math.sin(a);
    const open = pulse(t, 6, 17, 24, 36);
    tilt(hook, 24, 24, sway);
    tilt(gate, 25, 32, sway + open * .77, -Math.round(8 * Math.sin(sway)), 0);
    tilt(block, 24, 2, sway * .22);
    return canvas;
  };
})();
return cranehook_16bit;
},
function(){
const winch_16bit = (() => {
  // ウインチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", M: "#781c31",
    E: "#b42632", R: "#e94637", P: "#ff9285"
  };

  const drum = { x: -1, y: 0, rows: [
    "...........KKKKK.................KKKKKKKK..............",
    ".........KKKKKKKKK.............KKKKKKKKKKK.............",
    "........KKKKDDDKKKK...........KKKKBBDSSSKKK............",
    ".......KKKDDDBBBDKKK.........KKKBBDDSSSSSKKK...........",
    "......KKKDDDBBSSSDKKKKKKKKKKKKKBBDDSSSSSSSKKK..........",
    "......KKDDDBBSSSSSDKKKKKKKKKKKBBDDSSSSBBBSSKKK.........",
    ".....KKKDDBBSDDDDDDDDDDDDDDDDDDDDSSSSBBBBBSSKK.........",
    ".....KKDDBBSSSSDSSDSSDSSDSSDSSDDDSSSBBBBBBBSKK.........",
    "....KKKDDBBSSSSDSSDSSDSSDSSDSSDDDSSBBBBBBBBBKKK........",
    "....KKDDDBSSSAADAADAADAADAADAADDSSSBBBBBBBBBSKK........",
    "...KKKDDBBSSSAADAADAADAADAADAADDSSBBBBMMMMMMMKKK.......",
    "...KKEDDBBSSSCCDCCDCCDCCDCCDCCDDSSBBBMMMMDDDMMKKK......",
    "...KKEDDBBSSSAADAADAADAADAADAADDSSBBBMMDDDDDDDMKKK.....",
    "...KKEDDBSSSSAADAADAADAADAADAADSSSBBMRDDDDSSSDDMKKK....",
    "...KKDDBBSSSSSSDSSDSSDSSDSSDSDDSSBBMMDDDDAAASSDDMKK....",
    "...KKDDBBSSSSSSDSSDSSDSSDSSDSDDSSBBMMDDDACCAASSDMKK....",
    "...KKDDBBSSSSSSDSSDSSDSSDSSDSDDSSBBMDDDDSAAASSSDDKK....",
    "...KKDDBBSSSSSSSSSSSSSSSSSSSSDDSSBBMDDDDSSSSSSSDDKKK...",
    "...KKDDBBSSSSDSSDSSDSSDSSDSSDDDSSBBMDDDDDSSSSSDDDMKK...",
    "...KKDDBBSSSSDSSDSSDSSDSSDSSDDDSSBBMRDDDDDSSSDDDMMKK...",
    "...KKDDBBBSSSDBBDBBDBBDBBDBBDDDDSBMMRDDDDDDDDDDDMMKK...",
    "...KKEDDBBSSSDBBDBBDBBDBBDBBDBDDSSMMRPDDDDDDDDDMMMKK...",
    "...KKEDDBBSSSDBBDBBDBBDBBDBBDBDDSSMMRPPDDDDDDDRMMMKK...",
    "...KKEDDBBSSSDBBDBBDBBDBBDBBDBDDSSMMRPPRRDDDRRRMMMKK...",
    "...KKEDDBBBSSDBBDBBDBBDBBDBBDBDDDSMMRPPRRRRRRRRRMMKKK..",
    "...KKEDDDBBSSDBBDBBDBBDBBDBBDBDDDSMMRPPRRRRRRRRRMMMKK..",
    "...KKERDDBBBSDBBDBBDBBDBBDBBDBBDDSMMRPPRRRRRRRRRMMMKK..",
    "...KKERDDBBBBDSSDSSDSSDSSDSSDSSDDDMMRPPRRRRRRRRRMMMKK..",
    "...KKERRDDBBBDSSDSSDSSDSSDSSDSSDDDMMRPPRRRRRRRRRMMMKK..",
    "...KKERRDDDBBBBBBBDKKKKKKKKKKKBBDDMRRPPRRRRRRRRRMMMKK..",
    "...KKERRRDDDBBBBBDKKKKKKKKKKKKKBBDMRRPPRRRRRRRRRMMMKK..",
    "..KKKERRREDDDBBBDKKKKKKKKKKKKKKKBMMRRRRRRRRRRRRRRMMKK..",
    ".KKKMMEEEEEEDDDMMMMMMMMMMMMMMMMMMMMRRRRRRRRRRRRRRMMKKK.",
    "KKKMMEEEEEEEPPPPPPPPPPPPPPEEEEEEEMMRRRRRRRRRRRRRRMMMKKK",
    "KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMRRRRRRRRRRRRRRMMMMKK",
    "KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const eyelet = { x: 13, y: -1, rows: [
    "..KKKKKKKKK..",
    ".KAAAAAAADDK.",
    "KDDDDDDDDDDDK",
    "KDDDDSSSDDDDK",
    ".KDSSSSSSSDK.",
    "..KSSKKKSSK..",
    ".KSSK...KSSK.",
    ".KSSK...KSSK.",
    ".KSSK...KSSK.",
    "..KSSKKKSSK..",
    "..KSSSSSSSK..",
    "...KKSSSKK...",
    ".....KKK....."
  ] };

  const handle = { x: 39, y: 4, rows: [
    ".............KKK.",
    "............KAADK",
    "...........KAWADK",
    "..........KAWADDK",
    "..........KWADDK.",
    ".........KAWADK..",
    "........KAWADDK..",
    ".......KAWADDK...",
    "......KAWADDK....",
    "...KKKAWADDK.....",
    "..KSSSAWDDK......",
    ".KAAASSADK.......",
    "KDAAASSDDK.......",
    "KDAAASSDK........",
    "KDDSSSDDK........",
    ".KDDDDDK.........",
    "..KDDDK..........",
    "...KKK..........."
  ] };

  const grip = { x: 48, y: 2, rows: [
    "...KKKKKKK...",
    "..KDBBBBBBK..",
    ".KDAAAAAAABK.",
    "KDBBBBBBBBBBK",
    "KDDBBBBBBBBDK",
    "KDDDBBBBBBDDK",
    ".KDDDDDDDDDK.",
    "..KDDDDDDDK..",
    "...KKKKKKK..."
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
    const wind = pulse(t, 2, 19, 25, 44);
    const angle = Math.PI * 2 * wind;
    paint(drum);
    const y = 42 - Math.round(wind * 15);
    stroke(19, 20, 19, y, 4, "D");
    stroke(19, 20, 19, y, 2, "S");
    for (let k = y - 3; k > 20; k -= 4) span(18, k, 2, "C");
    paint(eyelet, 0, y);
    for (let x = 12; x <= 30; x += 3) {
      const shineY = 10 + Math.round(2 * Math.sin(angle - x / 4));
      span(x, shineY, 2, "W");
    }
    tilt(handle, 43, 17, angle);
    paint(grip, Math.round(10 * Math.cos(angle) + 11 * Math.sin(angle)) - 10, Math.round(10 * Math.sin(angle) - 11 * Math.cos(angle)) + 11);
    return canvas;
  };
})();
return winch_16bit;
},
function(){
const shippingcontainer_16bit = (() => {
  // 貨物コンテナ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", M: "#7f1e31", E: "#b32a30",
    R: "#e74632", P: "#ff8665"
  };

  const boxside = { x: -2, y: -2, rows: [
    "...................KKKKKKKKK.....................................",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...........................",
    "............KKKKKKKKPPPPPPMKKKKKKKKKKKKKKKKKKKKK.................",
    "........KKKKKKKKPPPRRRRRRRPPPPPPPPPPMKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKKKKKPPRREERRREERRREERRRRRRRRRPPPPPPPPMKKKKKKKKKKKKKKKKK.",
    ".KKKKKKKKPPRREEEEREEEEREEEERRRRREERRREERRRRRRRRRRRPPPPPPMKKKKKKKK",
    "KKKKKPPRREEEEREEEEREEEERRRRREEEEREEEERRRRREERRREERRRRRRRRPPPPRRKK",
    "KKAAABREERRREERRREERRRRREEEEREEEERRRRREEEEREEEERRRRRRRRPPPRRRMMKK",
    "KKBBBBEPPPPRRRRRRRRRRREERRREERRRRREEEEREEEERRRRRRRRPPPRRRRMMMMMKK",
    "KKBBBBRRREEEEEEEEPPPPPPRRRRRRRRREERRREERRRRRRRRPPPPRRRMMMMMMDDMKK",
    "KKBBBBRRRRRRRRRRRREEEEEEEEEPPPPPPPPRRRRRRRRPPPPPRRRMMMMMDDDEEDMKK",
    "KKEEEMRRMRRRRRRRRRRRRRRRRRRREEEEEEEEEPPPAAAPRRRRMMMMMDDBBBEEEDMKK",
    "KKEEEMPRMEMRRMEMRRMRRRRRRRRRRRRRRRRRREEBAAABMMMMMDDDDDEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMRRMEMRRMRRRRRRRRRRBBBBBMDDDDDDDEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMRRMEMRRMBBBBBDDDDDDDKEEECCCMMEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEBBBDDDDDDKKKEEECCCEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDDDDKKKKKEMMBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDDKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEDAAAAAEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEDDDDDEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEDDDDDEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABMMEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEMMCCCEEEDMKK",
    "KKEEEMRRMEMPRMEMPRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEECCCEEEDMKK",
    "KKEEEMMMMEMRRMEMRRMEMPRMEMPRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKEEEEEEEEMMMMEMMMMEMRRMEMRRMEMPRMEMPRMEEEMDKKKKKKKKEEEBABEEEDMKK",
    "KKAAABMMMEEEEEEEEEEEMMMMEMMMMEMRRMEMRRMEEEMDKKKKKKKKEEEBBBEDDDMKK",
    "KKBBBBPPPMMMMMMMMMEEEEEEEEEEEEMMMMEMMMMEEEMDKKKKKKKDEEEEEDDDMMMKK",
    "KKBBBBEEMPPPPPPPPPMMMMMMMMMMEEEEEEEEEEEEEEMDKKKKDDDDEEDDMMMMMKKKK",
    "KKBBBBEEEEEEEEEEEMPPPPPPPPMMMMMMMMMMMEEEEEMDKKDDDDDDDMMMMMKKKKKK.",
    "KKKKKKMEEEEEEEEEEEEEEEEEEEPPPPPPPPPMMMMAAABBDDDDDMMMMMMKKKKKKK...",
    ".KKKKKKKKKKKKKMMMEEEEEEEEEEEEEEEEEEPPPPAAABBDMMMMMMMKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKMMMMMEEEEEEEEEEEEBBBBBMMMMMKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKMMMMMMMEEBBBBBMMKKKKKKK............",
    ".....................KKKKKKKKKKKKKKKKKMMMMMKKKKKKK...............",
    ".............................KKKKKKKKKKKKKKKKKK..................",
    ".....................................KKKKKKK....................."
  ] };

  const door = { x: 40, y: 9, rows: [
    "........KK.",
    "......KKEEK",
    "...KKKEEEEK",
    ".KKEBBBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERSSSSSMMK",
    "KERSSSSSEEK",
    "KEMMBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEMMK",
    "KERRBCBMEEK",
    "KEMSSSSSEEK",
    "KERSSSSSEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KERRBCBEEEK",
    "KEEEBBBEKK.",
    "KEEEEEKK...",
    "KEEKKK.....",
    ".KK........"
  ] };

  const latch = { x: 42, y: 24, rows: [
    ".KKKKKKK.",
    "KDACCCCAK",
    "KDAAAAAAK",
    "KDDDDDDDK",
    ".KKKKKKK."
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
    const t = frame % 72;
    const release = pulse(t, 4, 14, 54, 65);
    const open = pulse(t, 15, 34, 38, 54);
    paint(boxside);
    stretch(door, 41, 26, 1 - open * .72, 1 + open * .08);
    tilt(latch, 44, 26, -1.27 * release, -Math.round(open * 2));
    return canvas;
  };
})();
return shippingcontainer_16bit;
},
function(){
const handcart_16bit = (() => {
  // 荷車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", H: "#602b28", J: "#984520",
    O: "#d5752b", T: "#f6a847", I: "#fce199"
  };

  const back = { x: 21, y: 24, rows: [
    "..........KKKKK..........",
    ".......KKKHHHHHKKK.......",
    "......KHHHHHHHHHHHK......",
    ".....KHHHHHHHHHHHHHK.....",
    "....KHHHHHKKHHKHHHHHK....",
    "...KHOHHKK.KHHKKKHHOHK...",
    "..KHHHOK...KHHK..KOHHHK..",
    ".KHHHHKOK..KHHK.KOKHHHHK.",
    ".KHHHK.KOK.KHHKKOK.KHHHK.",
    ".KHHHK..KOKJJJKOK..KHHHK.",
    "KHHHK....KJJJJJK....KHHHK",
    "KHHHKKKKKJJJJJJJKKKKKHHHK",
    "KHHHHHHHHJJJJJJJHHHHHHHHK",
    "KHHHHHHHHJJJJJJJHHHHHHHHK",
    "KHHHKKKKKKJJJJJKKKKKKHHHK",
    ".KHHHK..KOKJJJKOK..KHHHK.",
    ".KHHHK.KOK.KHHKKOK.KHHHK.",
    ".KHHHHKOK..KHHK.KOKHHHHK.",
    "..KHHHOK...KHHK..KOHHHK..",
    "...KHOHHKK.KHHKKKHHOHK...",
    "....KHHHHHKKHHKHHHHHK....",
    ".....KHHHHHHHHHHHHHK.....",
    "......KHHHHHHHHHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  const box = { x: 0, y: 1, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..................",
    ".......KKKKKOIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOHJKK..................",
    ".....KKKKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJJKK..................",
    "...KKKKKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJKK..................",
    ".KKKKKHOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOOJJJJJKK..................",
    "KKKKHOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJOOHJJJJJJKK..................",
    "KKHHOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJOOJJJJJJJJKK..................",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK..................",
    "KKJJTTTIIIIIIIIITTTTTTTTTTTTTTTTTTTTTJJJJJHHJKK..................",
    "KKJJTHBBTTTTTTTTTTTTTTTTTTTTTTTHBBTTTJJJJHJJJKK...........KKKKKK.",
    "KKJJOHAAOOOOOOOOOOOOOOOOOOOOOOOHAAOOJJJHHJJJJKK.........KKKKKKKKK",
    "KKKJOHAAOOJJJJJJJJOOOOOOOOOOOOOHAAOOJHHJJJJJJKK.......KKKKKTTHHKK",
    ".KKJOHBBOOOOOOOOOOOOOOOOOOOOOOOHBBOOJJJJJJJJKKK.....KKKKKTTHHHHKK",
    ".KKJJHBBBJJJJJJJJJJJJJJJJJJJJJHBBBJJJJJJJJJJKK...KKKKKKTTHHHHHHKK",
    ".KKJJHHBBTTTTTTTTTTTTTTTTTTTTTHBBHTJJJJJJJJHKK.KKKKKKTTHHHHHHKKKK",
    ".KKJJTHBBTTTTTTTTTTTTTTTTTTTTTHBBTTOJJJJJHHJKKKKKKTTTHHHHHHKKKKK.",
    ".KKJJOHBBOOOOOOOJJJJJJJJOOOOOOHBBOOOJJJJHJJJKKKKTTHHHHHHHKKKKK...",
    ".KKKJOHBBOOOOOOOOOOOOOOOOOOOOOHBBOOOJJHHJJJJKKTTHHHHHHHKKKKK.....",
    "..KKJOHBBOOOOOOOOOOOOOOOOOOOOOHBBOOOHHJJJJJJTTHHHHHHHKKKKKKKKKK..",
    "..KKJJHBBJJJJJJJJJJJJJJJJJJJJJHBBJJJJJJJJJHHHHHHHHKKKKKKKKKKKKKK.",
    "..KKJJHBBBOOOOOOOOOOOOOOOOOOOHBBBOOJJJJJHHHHHHHHKKKKKKKTTTTOHHKK.",
    "..KKJJHHBBOOOOOOOOOOOOOTTTTTTHBBHOOJJJJJHHHHHHKKTTTTTTTOOOOOHHKK.",
    "..KKJJOHBBOOOOOOOOOOOOOOOOOOOHBBOOOJJJJJTTTTTTTTOOOOOOOOHHHHHHKK.",
    "..KKKJOHBBOOOOOOOOOOOOOOOOOOOHBBOOOJTTTTOOOOOOOOOOHHHHHHHHHHHHKK.",
    "...KKJJHBBJJJJJJJJJJJJJJJJJJJHOOOOOOOOOOOOOOHHHHHHHHHHHHHHKKKKKK.",
    "...KKJJHHHJJJJJJJJJJJJJJOOOOOOOOOOOOOOHHHHHHHHHHHHHHKKKKKKKKKKK..",
    "...KKJJJJJJJJJJJJJOOOOOOOOOOOOOHHHHHHHHHHHHHHHKKKKKKKKKKKKK......",
    "...KKKKKKKKKKKOOOOOOOOOOOHHHHHHHHHHHHHHHKKKKKKKKKKKKK............",
    "....KKKKKKKKKKOOOOOHHHHHHHHHHHHHHKKKKKKKKKKKKKK..................",
    "............KKHHHHHHHHHHHHHKKKKKKKKKKKKKK........................",
    "............KKHHHHHHHKKKKKKKKKKKKK...............................",
    "............KKKKKKKKKKKKKKKK.....................................",
    ".............KKKKKKKKK..........................................."
  ] };

  const spokes = { x: 10, y: 25, rows: [
    "...........KK...........",
    "..........KTHK..........",
    "..........KTHK..........",
    "....KK....KTHK....KK....",
    "...KTHK...KTHK...KTHK...",
    "...KHTHK..KTHK..KTHHK...",
    "....KHTHK.KTHK.KTHHK....",
    ".....KHTHKKTHKKTHHK.....",
    "......KHTHKTHKTHHK......",
    ".......KHTHTHTHHK.......",
    ".KKKKKKKKHTTTHHKKKKKKKK.",
    "KTTTTTTTTTHTHHTTTTTTTTHK",
    "KHHHHHHHHHTHHHHHHHHHHHHK",
    ".KKKKKKKKTHHHTHKKKKKKKK.",
    ".......KTHHTHHTHK.......",
    "......KTHHKTHKHTHK......",
    ".....KTHHKKTHKKHTHK.....",
    "....KTHHK.KTHK.KHTHK....",
    "...KTHHK..KTHK..KHTHK...",
    "...KHHK...KTHK...KHHK...",
    "....KK....KTHK....KK....",
    "..........KTHK..........",
    "..........KHHK..........",
    "...........KK..........."
  ] };

  const wheel = { x: 7, y: 22, rows: [
    "............KKKKK............",
    ".........KKKDDDDDKKKK........",
    ".......KKDDTTTTTTDDDBKK......",
    "......KDTTTTOOOOOJJJBBBK.....",
    ".....KDTTOOOJJJJJOOOJJBBK....",
    "....KDTTOJJJDDDDDJJJOJJBBK...",
    "...KDTJOJJDDKKKKKDDJJOJJBBK..",
    "..KDTTOJDDKK.....KKDDJOJJBK..",
    "..KTTOJDDK.........KDDJOJBBK.",
    ".KDTOJJDK....KKK....KDJJOJBK.",
    ".KDTOJDK....KSSSK....KDJOJBK.",
    ".KTTOJDK...KAAASSK...KDJOJDBK",
    "KDJOJDK...KACCHASSK...KDJOJBK",
    "KDJOJDK..KDSAIIHSSDK..KDJOJBK",
    "KDJOJDK..KDSHIIHHSDK..KDJOJBK",
    "KDJOJDK..KDDSHHHSDDK..KDJOJDK",
    "KDJOJDK...KDDSHSDDK...KDJOJDK",
    ".KDJOJDK...KDDDDDK...KDJOJDK.",
    ".KDJOJDK....KDDDK....KDJOJDK.",
    ".KDJOJJDK....KKK....KDJJOJDK.",
    "..KDJOJDDK.........KDDJOJDK..",
    "..KDJJOJDDKK.....KKDDJOJJDK..",
    "...KDJJOJJDDKKKKKDDJJOJJDK...",
    "....KDJJOJJJDDDDDJJJOJJDK....",
    ".....KDJJOOOJJJJJOOOJJDK.....",
    "......KDDJJJOOOOOJJJDDK......",
    ".......KKDDDJJJJJDDDKK.......",
    ".........KKKDDDDDKKK.........",
    "............KKKKK............"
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
    const a = t * Math.PI / 24;
    tilt(back, 33, 36, a);
    tilt(box, 21, 33, .057 * Math.sin(a * 2));
    tilt(spokes, 21, 36, a);
    paint(wheel);
    return canvas;
  };
})();
return handcart_16bit;
},
function(){
const golfcart_16bit = (() => {
  // ゴルフカート　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#302a40", B: "#545974", S: "#8393b4",
    A: "#afc3e2", C: "#dfefff", W: "#fffcf5", R: "#f53a49",
    P: "#ff837f", Y: "#fff38b", V: "#093532", N: "#087553",
    U: "#1ebc72", L: "#9fe04f"
  };

  const tire = { x: -8, y: -8, rows: [
    ".......KKK.......",
    "....KKKKKKKKK....",
    "...KKKBBBDKKKK...",
    "..KKBBBBBBBDKKK..",
    ".KKBBBBAAABBDKKK.",
    ".KKBBBWWWWABDDKK.",
    ".KBBBWSSDSSABDKK.",
    "KKBBAWSDDDSSADDKK",
    "KKBBAWDDDDDSADDKK",
    "KKDBASSDDDSSADDKK",
    ".KKBBASSDSSADDKK.",
    ".KKDBBASSSADDDKK.",
    ".KKKDDBAAADDDKKK.",
    "..KKKDDDDDDDKKK..",
    "...KKKKDDDKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  const rims = { x: -1, y: -3, rows: [
    "WW...",
    "WW...",
    ".....",
    "...DD",
    "...DD",
    "WW...",
    "WW..."
  ] };

  const car = { x: -1, y: 5, rows: [
    "........KKKKK..........................KKKK.....................",
    ".......KKKKKKK........................KKKKKKKKK.................",
    ".......KKBBBKK........................KKBBKKKKKK................",
    ".......KKBBBKK........................KKSBCCCCKK................",
    ".......KKSBBKK........................KKSBBCCCKKK...............",
    ".......KKSBBKKKKK.....................KKKSBCCCCKK...............",
    ".......KKSBBKKKKKK.....................KKSBCCCCKKK..............",
    ".......KKSBBWWCCKK.....................KKSBBCCCCKK..............",
    ".......KKSBBWWCCKKK....................KKKSBCCWCKK..............",
    ".......KKSBBWWCCCKK....................KKKSBCCWCKKK.............",
    ".......KKSBBWWWCCKK..................KKKKKSBBCCWCKK.............",
    ".......KKSBBCWWCCKKK...............KKKKKDDKSBCCWCKK.............",
    ".......KKSBBKWWCCKKKK............KKKKKSDDDKSBCCCWKKK............",
    ".......KKSBBKWWCCAAKK..........KKKKKSSDDDKKBSBCCWCKK............",
    ".......KKSBBKWWWCAAKK.........KKKKSSDDDKKKKKSBCCWCKKK...........",
    ".......KKSBBKCWWCAAKK........KKKSSDDDDDKKKKKSBCCCWCKK...........",
    "..KKKKKKKSBBKKWWCAAKKKKKKKKKKKKSDDDKKDDKKKKKBSBCCWCKK...........",
    ".KKKKKKKKSBBKKWWCCCKKKKKKKKKKKKDDKKKKDDDKKKKBSBCCCWKKK..........",
    ".KKVVVVVVVVVVVVCCCCWWWWWWWWWWWKKKKKKKKDDDKKKKSBCCCWCKK..........",
    ".KKNNNNNNNNNNNVVCCCWWWWWWWWWWWCKKK..KKKDDKKKKBSBCCCCKKKK........",
    ".KKNULLLLLLLUUNVVCCCCCCCCCCCCCCCKK...KKDDDKKKBSBCCCCKKKKK.......",
    ".KKNUUUUUUUUUUNNVVCCCCCCCCCCCCCKKK...KKKDDVVVVVVVVVVVVVKKK......",
    "KKKNUUUUUUUUUUNNNVVCCCCCCCCCCCKKK.....KKDVVNUUUUUUUUUUNVKKKK....",
    "KKPPPRNNNNNNNNNNNNNVVNNBBBBKKKKK......KKKVNUUUUUUUUUUUUNVKKKK...",
    "KKPPPRNNNNNNNNNNNNNNVVNBBBBKKKK......KKKVVNUUUUUUUUUUUUUUNVKKK..",
    "KKRRRRWWWWWWWWWWWWWNNVVBBBBKK........KKVVNUUUUUUUUUUUUUUWWWVKKK.",
    "KKRRRRWWWWWWDDDDDWWNNNVVBBBKKKKKKKKKKKKVNUUUUUDDDDDUNNNYWWWYVKK.",
    "KKRRRRNNNNDDDDDDDDDNNNNVVBBKKKKKKKKKKKVVUUUUDDDDDDDDDNNYYYYYVKK.",
    "KKVNNNNNDDDDDDDDDDDDDNNVVBBBBBBBBBBBBVVNUUDDDDDDDDDDDDDNYYYNVKK.",
    "KKVNNNNDDDDDDDDDDDDDDDNVVBBBBBBBBBBBBVNUUDDDDDDDDDDDDDDDNNNVVKK.",
    "KKVNNNNDDDDDDDDDDDDDDDNVVVVVVVVVVVVVVVUNNDDDDDDDDDDDDDDDNNNVVKK.",
    "KKVDDDDDDDDDDDDDDDDDDDDNNNNNNNNNNNNNNNNNDDDDDDDDDDDDDDDDDSSSSKKK",
    "KKDDDDDDDDDDDDDDDDDDDDDVCCCCCCCCCCCCCCVVDDDDDDDDDDDDDDDDDSSSSSKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDCCCCCCCCCCCCCCVDDDDDDDDDDDDDDDDDDDSSSSKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const roof = { x: 1, y: 0, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    ".KKKSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSKKK.",
    "KKKSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAASSKKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const a = t * Math.PI / 24;
    const dy = Math.round(.84 * Math.sin(a * 2));
    paint(car, 0, dy);
    paint(roof, 0, Math.round(1.35 * Math.sin(a * 2 - .48)));
    for (const x of [13, 47]) {
      paint(tire, x, 41);
      tilt(rims, 0, 0, a * 2, x, 41);
    }
    return canvas;
  };
})();
return golfcart_16bit;
},
function(){
const spaceshuttle_16bit = (() => {
  // スペースシャトル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#161425", D: "#2d253b", B: "#535677", S: "#878eae",
    A: "#afbfd6", C: "#deedfa", W: "#fffdf4", Q: "#104566",
    Z: "#177be2", X: "#4ecefd"
  };

  const orbiter = { x: -1, y: 17, rows: [
    "..................................................K.KKK...........",
    ".............................................KK.KKKKKKKKKKKK.K....",
    "...........................................KKKKKKKKKAAKKKKKKKKKKK.",
    ".........................................KKKKKKKAACCACAAADAKKKKKK.",
    ".........K.KK..........................KKKKKAACCDCCCCDCCCKKDKDKKKK",
    ".....K.KKKKKKKKKK....................KKKKKAAWCDDDXDXDDDCDKKKKKKKKK",
    "...KKKKKKKKKKKKKKKKKKK.KK........KKKKKKKAAWWWWCCDDXDXDDCCKKKKKKKKK",
    "..KKKDKKDDDDDDDDKKKKKKKKKKKKKKKKKKKKKAAAWWWWDDCCDDDDDDDCDKKKKKKKKK",
    ".KKDDDDDDDSDSDDDDDDDDKKKKKKKKKKKKDKAAAWWWWWWDDZZZDDDDDAADKKKKKKKKK",
    "..KKDDSSSSSSSSSSSSSSDDSDDDDDKDKDDAAAWWWWWWCCCDZZZDDDDDSSDKKKKKKKK.",
    "..KKDDDSDSSCSCSCCCSSSSSSSSSSSSSAAAWWWWAWCCCCCDDDDDDDSSSDDKKKKDKKK.",
    "..KKKKDDDDSCCCCCCCCCCCCCCCSCSAAWWWWWWWACCCCCCDDDAASSSSSSDKKKKKKK..",
    ".KKKDDDDDDDDDKCCCCCCCCCCCCCAAWWWWWWWCCCACCCCCAAASSSSSSSDDKKKDDKK..",
    "KKDDDDDDDDDSSSSKKCCCCCCCCAAWWWWWWWCCCCCACCCAAASSSSSSSDDDDDKDKKKK..",
    ".KKKDDDDDSWWSSSSSKSSKKCAAWWWWWWWCCCCCCCCACAASSSSSSSDDDDDDDDDKK....",
    ".KKKKKDKKSSWWWWWWSSSSSKKKKWWAWCCCCCCCCCCCCSSSSDDDDDDDDDDDDDKKK....",
    "...KKKKKKSKSSWWWWWSSSWSSSKKWACCCCCCCCCCSSSSSAADDDDDDDDDDDDKKK.....",
    "....KKKKKKKKSSSWWWWWWWWSSSSSKACCCCCCCSSSSSAADDDDDDDDDDDDKKKK......",
    "......KKKKKKKKSSSWWWWWWWSSKKCACCCCCSSSSSAAAAADDDDDDDDDKKKK........",
    ".........KKDKKKSSSSSWWSSKKCCCCACCSSSSSWWAAADDDDDDDDDKKKK..........",
    ".........KKKDBKKKSSSSSKKCCCCCCCSSSSSWWWWAAADDDDDDDKKKK............",
    "..........KKBSSBKSKSKKCCCDCCCSSSSSWWWWWAADDDDDDDKKKK..............",
    ".........KKBSBBBBKKKACDDDDDSSSSSWWWWWWWAADDDDKKKKK................",
    ".........KKKBBBBBBBBDDDSDDDSSSWWWWWWWAADDDDKKKKK..................",
    "..........KKBBBBBBBBDSSDDDDDWWWWWWWWWAADDDKKKK....................",
    "..........KKKBBBBBBDSADDDWWWSWWWWWWWADDDDDKK......................",
    "...........KKBBBDDDDDADWWWWWSWWWWWWAADDKKKKK......................",
    "...........KKKKKKDDDDDDAWWWWSWWWWWWADDKKKK........................",
    ".............KKKKDDBBBDAWWWWSWWWWAADDDKK..........................",
    "...............KKBBSSBAAAWWWSWWWWAADDKKK..........................",
    "..............KKBSSSBBDAAWWWSWWWADDDKK............................",
    ".............KKKBSBBBBDAAAWWSWWAADDDKK............................",
    "..............KKBBBBBBDAAAWWWWAAADDKK.............................",
    "..............KKKBBBBBDAAAAWWWAADDKKK.............................",
    "...............KKBBBBBBDAAAWWAAADDKKK.............................",
    "...............KKKBBBKDDAAAWAAADDKK...............................",
    "................KKKKKKDDAAAAAADDDKK...............................",
    "................KKKKKKDDAAAAAAADKKK...............................",
    "....................KKDDDAAAADDKK.................................",
    ".....................KKDAAAAADDKK.................................",
    "....................KKDDAAADDDKKK.................................",
    "....................KKKDDDDDDKKK..................................",
    "....................KKDDDDDKKKKK..................................",
    "....................KKDDDKKKKK....................................",
    ".....................KKKKKKK......................................",
    ".....................KKKK........................................."
  ] };

  const fire = { x: 2, y: 37, rows: [
    "..........QQQ........",
    "..........ZZQ........",
    "........QQZZZXQQ.....",
    "........ZZZZXCCQ.....",
    "......QQZZZCCCCCQ....",
    "....QQZZZXXCCCCCQ....",
    "....QZZZZCCCCWWWWQ...",
    "..QQQZZXCXCCCWWWWQ...",
    "..ZZZZXXXXXCXWWWWWQ..",
    "QQQZZXXXXXXXCCWWCCQ..",
    ".ZZZXZZXZZXXCCCCCCCQ.",
    "QQQQQQQZZXCCCCCCCXXQ.",
    ".....QZZZXCCCXCXXZZZQ",
    ".....QZZXXXXXXXZZZZZ.",
    "....QZZXXXXZZZZQQZQQ.",
    "....QZZXXZZQZQQQ.....",
    "....ZZZZZQQ..........",
    "...QZQQ.Q............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 2, 1, 1);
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
    const a = t * Math.PI / 24;
    const pitch = -.074 * Math.sin(a);
    const y = Math.round(2 * Math.cos(a));
    const push = Math.round(Math.sin(a * 6) * 2);
    tilt(fire, 35, 35, pitch, push, y - Math.round(push / 2));
    tilt(orbiter, 35, 35, pitch, 0, y);
    return canvas;
  };
})();
return spaceshuttle_16bit;
}
]);
