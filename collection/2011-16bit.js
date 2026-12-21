window.pixelBatch("2011-16bit",[
function(){
const stalactite_16bit = (() => {
  // 鍾乳石　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291d32", B: "#63475a", S: "#9a736b", A: "#ca9f82",
    C: "#dfefff", W: "#fffcf5", I: "#ecd0a6", F: "#fff2d4",
    Q: "#104566", Z: "#108398", X: "#24ccb8"
  };

  const stone = { x: -1, y: -2, rows: [
    ".......................KKKKKKKKK.......................",
    ".......KKKKKK........KKKKKKKKKKKKKKKKKKK...............",
    "...KKKKKKKKKKKKKK..KKKKKBBBBBBBKKKKKKKKKKK....KKKKKKK..",
    ".KKKKKKKBBBBKKKKKKKKKKBBSAAAAAAAAAAAAABKKKKKKKKKKKKKKK.",
    "KKKKBBBAIISSSBBBKKKKBBSSAAIIIAAAAAAAAABBBKKKKKKBBBBBKK.",
    "KKBBBAAAAIIIIISSBBBSSSAAIIFFIIIIAAAAAIIBBBBBBBBBBBBBKK.",
    "KKBAAAAAAWWIIIIIISSSSAIIFFFFIIIIAAAAAIIAFFFFASSSSSBBKKK",
    "KKBAAAAAAWWWWWISSSSSAAFFFFFFIIIIAAAAAIISAFFFASSSSSBBBKK",
    "KKBAABBAAWWWWWISSSSSAAFFFFWFFIIIAAAAASSSAFFFAASSSSBBBKK",
    "KKBAAAAAAWWWWIISSSSSSAAFFFWFFIIIAAABASSSSAFFAASSSBBBBKK",
    "KKBAAAAAAAWWWIIISSSSSAAFFFWFFISSAAABSSSSSAFFFAASSBBBKKK",
    "KKBBAAAAAAWWWIIISSSSSSAFFFWFFISSAAABSSBBSSAFFAASSBBKKK.",
    "KKKKBAAAAAWWWIIISSSSSSAFFFFWFIIIAABSSSBBBBAFFAASSBKKK..",
    ".KKKKBBAAAWWWIIISSSSSSSAFFFWFIIIAABSSBBBBBBAFAASSBKK...",
    "...KKBBBAAAWWIIIISSSSSBAFFFWFIIAAABSBBBKBBBAAAASBBKK...",
    "...KKBBBAAAWWIIIISSSSBBAFFFWFIIAASBSBBBKKBBSAASSBKKK...",
    "...KKBBBBAAWWIIISSSSSBBSAFFFIIIAABSBBBKKKKBBAASSBKK....",
    "...KKKBBBAIAWIIISSSSBKBBAFFFIIIAABSBBKKKKKBBSASSBKK....",
    "....KKKBBBIAWIIISSSSKKBBSIFFIIIAABSBBKK.KKKBBASSBKK....",
    ".....KKKBBSAWIIISSSKKKKBBAFFIIIAASBBBKK..KKBBSSBBKK....",
    "......KKKBSAWIIISBBKKKKBBSIFWIIAASBBKKK..KKKBBSBBKK....",
    ".......KKBBIWIISSBBKKKKKBSIIWIIASSBBKK....KKBBSBKKK....",
    ".......KKBBIIIISSBKKK.KKBBIIWIIASSBBKK....KKKBBBKK.....",
    ".......KKKBIIIISBBKK..KKKBIIWIIASSBBKK.....KKBBBKK.....",
    "........KKBIIIISBBKK...KKBSIWIIASBBBKK.....KKKKKKK.....",
    "........KKBSIIISBBKK...KKBSIIIAASBBKKK......KKKKK......",
    "........KKBSIISBBKKK...KKBBIIIAASBBKK..................",
    "........KKBBIISBBKK....KKBBIIIAASBBKK..................",
    "........KKBBISBBBKK....KKBBIIIASBBBKK..................",
    "........KKKBSSBBKKK....KKKBIIIASBBBKK..................",
    ".........KKBSBBBKK......KKBSIIASBBKKK..................",
    ".........KKBBBBKKK......KKBSIAASBBKK...................",
    ".........KKKBBKKK.......KKBBIASSBBKK...................",
    "..........KKKKKK........KKBBIASBBBKK...................",
    "...........KKKK.........KKBBSASBBKKK...................",
    "........................KKBBSSSBBKK....................",
    "........................KKKBFFSBBKK....................",
    ".........................KKBFFSBBKK....................",
    ".........................KKBBSBBBKK....................",
    ".........................KKBBSBBBKK....................",
    ".........................KKKBSBBKKK....................",
    "..........................KKBBBBKK.....................",
    "..........................KKBBBBKK.....................",
    "..........................KKKKKKKK.....................",
    "...........................KKKKKK......................"
  ] };

  const water = { x: 25, y: 38, rows: [
    "...Q....",
    "..QZQ...",
    "..QZZQ..",
    ".QZZZQ..",
    ".QZXZZQ.",
    "QZWWXZQ.",
    "QXWWXXZQ",
    ".QXXXZZQ",
    ".QZXZZQ.",
    "..QQQQ.."
  ] };

  const gloss = { x: 13, y: 18, rows: [
    "................................W",
    "................................W",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    ".................................",
    "C................................",
    "C................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    paint(stone);
    const fill = pulse(t, 2, 29, 42, 43);
    if (fill > .1) {
      const fall = Math.max(0, t - 33);
      const scale = 1 - pulse(t, 37, 43, 44, 45);
      stretch(water, 28, 39, (.35 + fill * .65) * scale, fill * scale, 0, Math.round(fall * fall * .17));
    }
    if (t >= 21 && t <= 25) paint(gloss);
    return canvas;
  };
})();
return stalactite_16bit;
},
function(){
const pitfall_16bit = (() => {
  // 落とし穴　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211421", D: "#3f202d", H: "#a8502b", J: "#86412e",
    O: "#ca6a31", T: "#ef9c4d", I: "#ffcb77"
  };

  const hole = { x: -2, y: 1, rows: [
    ".........................KKKKK...................................",
    ".......................KKKKKKKKKKK...............................",
    ".....................KKKKKHHHKKKKKKKKKKKKKKK.....................",
    "..................KKKKKKHHTTOOHHHKKKKKKKKKKKK....................",
    "..............KKKKKKKKHHTTTTIIIIOOOHHHHHHHHKKK...................",
    ".............KKKKKKHHHTTTTTTIIIITTTOOOOOHHHHKKK..................",
    "............KKKHHHHHOTTTTTTTTTTTTTTTTTOOOOOHHKKK.................",
    "...........KKKHHHOOTTTTTTTTTJJJJJJJJJTTTOOOOHHKK.................",
    "...........KKHHHOJJJTTHJHOOOOHHHHJOOJJJJJJHOHHKKKK...............",
    "........KKKKKHHOTJJJJJOOOOOOOHHHHHHHOOOOHJJJJHHKKKKKKK...........",
    ".....KKKKKKKHHTTTHJJHHOOOOHHHHHHHHHHHHHHOOHJJJJHHKKKKKKKK........",
    "....KKKKKHHHHTTHJJHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJHHHHKKKKK.......",
    "...KKKHHHHHTTHHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJHHOOHHKKK......",
    "..KKKHHHOOTTHJJHHHHHHHHHHHHHHHHDDHHHHHHHHHHHHHHHHJJHHHOHHKK......",
    "..KKHHHOTTTHHJHHHHHHHHHHHHHHHHHDDDDDDDDJJJHHHHHHHHHHHHOOHKKK.....",
    ".KKKHOOTTTIIHHHHHHHHHHHHHDHHHHHDDDDDDDDJJJJHHHHHHHHHJHOOOHKK.....",
    "KKKHOTTTTIIIIHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHHHHHHJHHOOOKKKK...",
    "KKHJTTTTTTIIHHHDJJJDDDDDDDDDDDDDDDDKKKDDDDDDDDDHHHHHHJTTTOHKKKK..",
    "KKKOJJTTTTTTHDDDJJJDDDDKKKKDKKKKKKKKKKKKKKDDDDDDDDHHHJTTTOOHHKKK.",
    ".KKHJJJTTTTTHDDDJJJDDKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDJJJHHOOOOHHKKK",
    ".KKKOJJJTTTHDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDJJJDDJHHHOOOOOHHKK",
    "..KKKOJJJJJHDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJDDJHHOOOOOHHKKK",
    "...KKOTJJJJJDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJDDDHHOOOOJJKKK.",
    "...KKKOJJJJDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDOOJJJJKKK..",
    "....KKOOJOOHDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDHJJJJJKKK...",
    "....KKKOOOOOHDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDHJJJJJJKK....",
    ".....KKOOOOOOHDDKKKKKJJKKKKKKKKKKKKKKKKKKKKKKKKKKDHJJJJJJJKKK....",
    ".....KKKOOOOOOOHDKKJJJJJKKKKKKKKKKKKKKKKKKKKKKKKDHJJJJJJJHKK.....",
    "......KKOOOOOOOOOJJJJJJJJKKKKKKKKKKKKKKKKKKKKKDHOJJJJJJJHHKK.....",
    "......KKHHHOOOOJJJJJJJJJJJJKKKKKKKKKKKKKKKKDHHOOOOOHHHHHHHKK.....",
    "......KKKKHHHHHOJJJJJJJJJJJJKKKKKKKIIITDDHHOTTTOHHHHHHHHKKKK.....",
    ".......KKKKKKHHHOOJJJJJJJJJJJDDDDDHTTTTTHHOOTTTHHHHHKKKKKKK......",
    ".........KKKKKHHHOIIIIIJJOOOOOOOOOOOTTTHHHHHHHHHHHKKKKKKK........",
    "............KKKHHHOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHKKKK............",
    ".............KKKHHHHOOOOOOOOOOOOOOOOOHHHHHHHHHHKKKK..............",
    "..............KKKHHHHHHHOOOOOOOOOOHHKKKKKHHHHHKKKK...............",
    "...............KKKKKKKKKHHHHOOOOHHKKKKKKKKKKKKKK.................",
    "................KKKKKKKKKKHHHHHHHKKKK...KKKKKKK..................",
    ".......................KKKKKKHHKKKK..............................",
    ".........................KKKKKKKKK...............................",
    "............................KKKK................................."
  ] };

  const clod = { x: -1, y: -1, rows: [
    "..KKKK...",
    ".KHTTHK..",
    ".KOTTOHK.",
    "KHOOOOHK.",
    ".KHOOHHHK",
    ".KHHHHHK.",
    "..KHHKK..",
    "...KK...."
  ] };

  const dust = { x: -1, y: -1, rows: [
    "..H..",
    ".HIH.",
    "HOOOH",
    ".HOH.",
    "..H.."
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
    paint(hole);
    for (const [x, y, delay, dir] of [[16, 10, 6, 1], [39, 11, 24, -1], [10, 16, 37, 1]]) {
      const a = (t + 54 - delay) % 54;
      if (a > 17) continue;
      const s = pulse(a, -1, 4, 11, 16);
      stretch(clod, 3, 2, s, s, x + Math.round(dir * a * .34), y + Math.round(a * a * .055));
      if (a >= 7 && a < 14) paint(dust, x + 2, y + a - 3);
    }
    return canvas;
  };
})();
return pitfall_16bit;
},
function(){
const icefloe_16bit = (() => {
  // 浮氷　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#182744", A: "#7cdcfa", C: "#b5fcff", W: "#fffcf5",
    Q: "#183775", Z: "#2268af", X: "#459feb"
  };

  const ice = { x: -1, y: 1, rows: [
    ".................................KKKKKK........................",
    "............................KKKKKKKKKKKKKK.....................",
    "........................KKKKKKKKKKWWWWKKKKKKK..................",
    "...................KKKKKKKKKKQWWWWWWWWWWWKKKKKKKK..............",
    "..............KKKKKKKKKKKWWWWWWWWWCCCCWWWWWWKKKKKKKK...........",
    "...........KKKKKKKKKWWWWWWWWWWCCCCCCCCCCCCWWWWWWKKKKKK.........",
    "..........KKKKKQWWWWWWWWWWCCCCCCCCCCCCCCCCCCCWWWWWWKKKK........",
    ".........KKKQWWWWWWWWWCCCCCCCCCCWWWWWCCCCCCCCCCCCWWWWKKK.......",
    "........KKKQWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWKKK......",
    ".......KKKWWWWWCCCCCCCCCCWWWWCCCCCCAAAAAAACCCCCCCCCCWWWKKK.....",
    ".....KKKKWWWWCCCCCCCWWWWWWWWWCCCCAAAAAAAAAAAAAAAACCCCWWWKKK....",
    "....KKKKWWWWCCCCCWWWWWWWWWCCCCCCAAAAAAAAAAAAAAAAAAACCCWWWKK....",
    "...KKKQWWWWCCCCCCWWWWAAACCCCCCAAAAAAAAAAAAAAAAAAAAAACCCWWKKK...",
    "..KKKQWWWCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZAAAAAACWWWKKK..",
    ".KKKWWWWCCCAAAAAAAACCCCCCCCAAAAAAAAAAAAAAAAAAAAZAAAAAAAAWWWKKK.",
    "KKKWWWCCAAAAAAAACCCCCCCCCCCCCCCCCCCAAAAAZZAAAAAZAAAAAAAAAWWWKKK",
    "KKWWWCAAAAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAAZZZZAZZAAAAAAACCCWWWKK",
    "KKQWWWCAAAACCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAZZZZZZAAAACCCCWWWWQKK",
    "KKQWWWWWCAAAACCCCCCCCCCCCCCCCCAAAAAAAAAAAAWWZZZZACCCCCWWWWWWQKK",
    "KKQZWWWWWWCAAAACCCCCCCCCCCCCAAAAAAAAAAAAAAAAAZZZZCCCWWWWWWWZQKK",
    "KKKZWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAWWWCCCCCZZZZZWWWWWWWZQKKK",
    ".KKQXWWWWWWWWCCCCCCCCAAAAAAAAAAACCWWWWCCCCCCCCCWZZZZWWWWAAZQKK.",
    ".KKQXXXWWWWWWWWCCCCCCCCCCZZCCCCCCCCCCCCCCCCCWWWWWZZWAAAAAZZQKK.",
    ".KKQZXXXXWWWWWWWWWWCCZZZZZCCCCCCCCCCCCCCCWWWWWWWAAAAAAAAAZZQKK.",
    ".KKQZXXXXXXWWWWWWWWZZZZZWCCCCCCCCCCCCCCWWWWWWWAAAZAAAAAAAZZQKK.",
    ".KKQZXXXXXXXZZWWWWWZZZWWWWWWWWWCCCCCWWWWWWWWXAAAAZAAAAAAAZQQKK.",
    ".KKQZXXXXXXXXZZZWWWZZWWWWWWWWWWWWWWWWWWWWWXXXAAAAZAAAAAAZZQKKK.",
    ".KKKQZXXXXXXXZZZXZZZZWWWWWWWWWWWWWWWWWWAAXXXXAAAAZAAAAAAZZQKK..",
    "..KKQZXXXXXXXZZZXZZZCCCCCAAAAWWWWWWAAZZZAXXXAAAAZZAAAAAZZQQKK..",
    "..KKQZXXXXXXXZZZXXZXXCCCCAAAAAAXXXZAAZZZAXXXAAAAZZAAAZZQQQKKK..",
    "..KKQZZZXXXXXZZXXXZXXCCCXAAAAAAXXXZZAZZZXXXXAAAAZZAZZZQQKKKK...",
    "..KKKQQZZZXXXXZXXXZXXCCCXAAAAAAXXXZZZZZZXXXXAAAZZZZZQQQKKKK....",
    "...KKKKQQZZZXXZXXXZZXXCCXXAAAAXXXZZZZZZAXXXAAAAZZZZQQKKKK......",
    "....KKKKKQQZZZZXXXXZXXCXXXAAAAXXXZZZZZZAXXXAAZZZZQQQKKKK.......",
    "......KKKKKQQZZZZXXZZZZXXXAAAXXXXZZZZZZAAAAZZZZQQQKKKK.........",
    "........KKKKKQQQQQZZZZZZZZAAAXXXXZZZZZZAAZZQQQQKKKKKK..........",
    "..........KKKKKKKQQQQQQQZZZZZZZZZZZZZZZQQQQKKKKKKKK............",
    "............KKKKKKKKKKKQQQQQQQZZZZZQQQQKKKKKKKKK...............",
    "................KKKKKKKKKKKKKQQQQQQKKKKKKKKK...................",
    "......................KKKKKKKKKKKKKKKKKK.......................",
    "............................KKKKKKKK..........................."
  ] };

  const glint = { x: 0, y: -5, rows: [
    "......WW",
    ".....WWW",
    "....WWWW",
    "..WWWWW.",
    ".WWWWW..",
    "WWW.W...",
    "WW......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const angle = t * Math.PI / 30;
    const bob = Math.round(1.4 * Math.sin(angle));
    const incline = .09 * Math.cos(angle);
    tilt(ice, 30, 22, incline, 0, bob);
    const a = pulse(t, 7, 17, 25, 37);
    if (a > 0) {
      const x = 10 + Math.round((t - 7) * 1.11);
      const y = 19 + bob + Math.round((x - 30) * incline);
      stretch(glint, 3, -2, a, a, x, y);
    }
    if (t >= 31 && t < 37) shine(47, 13 + bob, t === 34 ? 3 : 1);
    return canvas;
  };
})();
return icefloe_16bit;
},
function(){
const tumbleweed_16bit = (() => {
  // 回転草　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#3a2130", H: "#874023", J: "#b0622a", O: "#d38731",
    T: "#ffbf4e", I: "#ffeb82"
  };

  const twigs = { x: -28, y: -26, rows: [
    "....................................K.................",
    "...................................KJK................",
    "......................K............KJK................",
    ".....................KOK......K.....KJK...............",
    ".....................KOK.....KTKK..KKJK...............",
    "....................KOKK......KTTKKTKJK...............",
    "....................KOKOKKKKKKOKKTTKTKJK..............",
    "...................KKOOJJJJJJJOJKJKTKTJK..............",
    ".................KKJOJOKKKKKKKKOJJJJTKTK..............",
    "...............KKJJTTTHKKKKKKKKOKJKJJTJTK.............",
    "..............KJTTTOKHOHTTTTTTTTTOKKKKTJTK...K........",
    "............KKTTKKTTTTTTKKKKKKKOOTTK..KTTK..KOK.......",
    "..........KKTTOTTTTTTHHOHK...KOKOOJK..KJHTKKOK........",
    ".........KTTJTTKOTTKHOHOHKKKKKOKOKJK.KJHHTKKOK........",
    "..........KJTKKTTKOOOHOHIIIIIIIIIOJK.KJHKKTOK..K......",
    ".........KTTKKTTK.KOKIIIIHHHOOOOIIIIKJHHKKTHK.KTK.....",
    "........KTJKKTTK...KIIHOHOOOOKKKKOJIKJHJKOHHK.KTK.....",
    "........KJJKTTK...KIIHKHOOHKK..KOKJKJHHJOHHK..KTKK....",
    ".......KJJJKTKKKKKIHOK.KOHOHK..KOJKKJHOOHHKK..KTHHK...",
    "......KJJJJTTJJJJIIOKKKOHHOHK.KKJJJOHOHHHKJJK.KOKHK...",
    "......KJKJKTOOKKKIKOJJKOHKOHKKJJHHHHOHHKK.KJKKOTKHK...",
    "......KJKJTKKHOOHKKOKKJOHKHOHJKOJKOOHOOK...KJOKTKHK...",
    "......KJKJTJJJHHOOOKK.KOKJJJJKKOJOHHHOKOKKKOOOKTKHK...",
    ".....KJJJJTHHHJJJJOJHKKKOKJOHOKOOHHKKKOKOOOKKJKTKHK...",
    "...KKJJKKTKKKHHHHHHHJJOHJJKHOHOOHHOK.KKOKOK.KJTKKHTK..",
    ".KKJJKJKKTJKKHHKKKOKHOOJOJOOOOHHHJOOKOOOOKKKKKTKKHTK..",
    "KJJKKKJKKTJOOOOOOKOKOOOOOOJJOHHOOOOOOHKKOOOOOOTOOTK...",
    ".KK..KJKTKJTKHHKOOOOJOKKKOHHOOOJKOHOHJOJJTJHOOOHHTK...",
    ".....KJKTKKTJHHOKOJJHOKKKOOOHJJKKHOOKHOHHTOOKKKJTK....",
    ".....KJKTKKTJJOHOJHHOOOOOOOOOOJOOOOOOOOOOTKK..KJTK....",
    ".....KJJTKKTTOOOJHHOHOHHHOKOKOJJKKKOOHOKTTK...KTK.....",
    "......KTK.KOTOHHJKKOKOOHHOKOKJHKJKOOHOOHTK...KTJK.....",
    "......KTKKOTTTHJJJKKOHOHKKOKKJHKKJOKOHHTTHKKKHTJJK....",
    "......KTJOKTHTJKKJJOHHOOKKOKKJHKKOOKOOTTHOOHHTKJJK....",
    ".......KJKOTKJTKKKOHHKKOOKOKKJHKOOKJKOTKKHHOTOKJKK....",
    ".....KKKKJOKTJKTOOHHHKKKOOOKJHHOOKOKJTJKKKHHHHOOOOKKK.",
    "....KOOOOOOKJKKOTHHKHOOOOOOOOOOKKKOKTJKJJJJKKKJKKKOOOK",
    ".....KKKKOOJTOTHHTTKOKHOOOOOJHHKKOTTJKHHHOKJJJJK..KKK.",
    "........KOKJTKHTHHTTOKOKHOHOHJHHKTTJHHHKKK.KKJJK......",
    ".........K.KTJJTKHHOTTTKKKOHOJTTTJOHKKK.....KJK.......",
    "............KTJJTKOHHOTTTTTTTTTOHKKOK......KJJK.......",
    "............KTKKTJJKOHKKKKKOJOHOHKKOK....KKJJK........",
    "............KJTKKTKJJJHHJJJOKHOHHK.KKKKKKTTTK.........",
    ".............KTKKTKKKKKKHHHHOKOHOHKKTTTTTKJK..........",
    ".............KJJKKTK....KKKKOHTOTTTTHKKTTTK...........",
    "..............KKJKKTK.......KOJOHTTTTTTKJK............",
    "................KJJKTK......KOKKOKKKKKOOOK............",
    ".................KKJJTKK....KJK.KKKKJJKKK.............",
    "...................KKJJJKKKKJKKKKJJJKK................",
    ".....................KKKJJJJJJJJJKKK..................",
    "........................KKKKJKKKK.....................",
    "..........................KJK.........................",
    "..........................KJK.........................",
    ".........................KJK..........................",
    ".........................KJK..........................",
    "..........................K..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 40, 1, 1);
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
    const hop = Math.abs(Math.sin(a * 2.5));
    tilt(twigs, 0, 0, a, 0, Math.round(-4 * hop));
    return canvas;
  };
})();
return tumbleweed_16bit;
},
function(){
const cattail_plain_16bit = (() => {
  // ガマの穂　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", H: "#61272c", J: "#904025", O: "#be6225",
    T: "#ed9d47", V: "#163632", N: "#276032", U: "#5c9b24",
    L: "#bedc41"
  };

  const reeds = { x: 12, y: 16, rows: [
    "....KKK................",
    "...KKKKK...............",
    "...KKVKK...........KKK.",
    "..KKKVKK..........KKKKK",
    "..KKVVKK.........KKKVKK",
    "..KKVVKK.........KKVVKK",
    ".KKKVNKKK.......KKKUKKK",
    ".KKVVNVKK......KKKUUKK.",
    ".KKVNNVKK.....KKKVUVKK.",
    "KKKVNNVKK.....KKVUUKKK.",
    "KKVVNNVKK....KKKUUUKK..",
    "KKVNNNVKK...KKKVUUVKK..",
    "KKVNNNNKK..KKKVUUUVKK..",
    "KKVNNNNKK..KKVVUUVKKK..",
    "KKVNNNNKKKKKKVUUUVKK...",
    "KKVNNNNVKKKKVUUUUVKK...",
    "KKKNNNNVKKKKVUUUVKKK...",
    ".KKNNNNVKKKKUUUUVKK....",
    ".KKVNNNVKKKKUUUUVKK....",
    ".KKVNNNVKKKVUUUVKKK....",
    ".KKVNNNVKKKVUUUVKK.....",
    ".KKVNNNVKKKUUUVVKK.....",
    ".KKVNNNVKKKUUUVVKK.....",
    ".KKVNNNNKKKUUUVKKK.....",
    ".KKVNNNNVKKUUUVKK......",
    ".KKVNNNNVKKUUVVKK......",
    ".KKKNNNNVKVUUVVKK......",
    "..KKNNNNVKVUUVVKK......",
    "..KKNNNNVKVUUVKKK......",
    "..KKNNNNVKUUVVKK.......",
    "..KKVNNVVKUUVVKK.......",
    "..KKVNNVVKUUVVKK.......",
    "..KKVNNVVVUUVVKK.......",
    "..KKVNNVVVUUVKKK.......",
    "..KKVNVVVVUVVKK........",
    "..KKVNVVVVUVVKK........",
    "..KKKVVVVVUVVKK........",
    "...KKVVVVUUVVKK........",
    "...KKVVVVUVVKKK........",
    "...KKVVVVUVVKK.........",
    "...KKVVVVUVVKK.........",
    "...KKKKKKKKKKK.........",
    "....KKKKKKKKK.........."
  ] };

  const spike = { x: 14, y: -1, rows: [
    ".....K.....",
    "....KHK....",
    "....KHK....",
    "....KHK....",
    "....KHK....",
    "....KHK....",
    "...KJHK....",
    "..KOOJHK...",
    ".KOOOOJHK..",
    "KJOTTOJJHK.",
    "KJOTTOJJHHK",
    "KJOTTOJJHHK",
    "KJOOOOJJHHK",
    "KJOOOOJJHHK",
    "KJJJOOJJHHK",
    "KJOOTTJJHHK",
    "KJOOTTJJHHK",
    "KJOOOOJJHHK",
    "KJOTOOJJHHK",
    "KJOTOOJOHHK",
    "KJOOOOJOHHK",
    "KJOOOOJJHHK",
    "KJOOOOJJJHK",
    "KJOOHHJJHHK",
    ".KJOOJJHHK.",
    "..KJJJHHK..",
    "...KJHHK...",
    "...KLHNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KLNNK...",
    "...KNNNK...",
    "...KNNNK...",
    "...KNNNK...",
    "...KNNNK...",
    "...KNNNK...",
    "...KNNNK...",
    "....KKK...."
  ] };

  const left = { x: 1, y: 17, rows: [
    ".K..................",
    "KNK.................",
    ".KNKK...............",
    ".KNNNK..............",
    "..KNNNK.............",
    "...KNNNKK...........",
    "....KUNNNK..........",
    "....KUUNNNK.........",
    ".....KUUNNNK........",
    ".....KUUUNNK........",
    "......KUUNNNK.......",
    "......KUULNNK.......",
    "......KNULUNNK......",
    ".......KUULUNK......",
    ".......KNULUNNK.....",
    ".......KNULUNNK.....",
    "........KUULUNK.....",
    "........KUULUNNK....",
    "........KNUULNNK....",
    "........KNUULNNK....",
    "........KNUULNNK....",
    ".........KUUULNNK...",
    ".........KUUULNNK...",
    ".........KNUUUNNK...",
    ".........KNUUUNNK...",
    ".........KNUUUNNK...",
    ".........KNUUUNNNK..",
    ".........KNUUUUNNK..",
    ".........KNUUUUNNK..",
    "..........KNUUUNNK..",
    "..........KNUUUNNK..",
    "..........KNUUUNNNK.",
    "..........KNNUUNNNK.",
    "..........KNNNUUNNK.",
    "...........KNNUUNNK.",
    "............KNNUNNK.",
    ".............KNNNNK.",
    "..............KKNNNK",
    "................KNNK",
    ".................KNK",
    "..................K."
  ] };

  const right = { x: 13, y: 28, rows: [
    "..........................K.",
    "........................KKVK",
    "......................KKVVK.",
    "....................KKVVVVK.",
    "...................KVVVVVK..",
    "..................KVVUVVVK..",
    "..................KVUUVVK...",
    ".................KVUUVVK....",
    "................KVLUUVVK....",
    ".K.............KVLUUVVK.....",
    "KNK............KLUUUVVK.....",
    "KNNK..........KVLUUUVK......",
    "KNNK.........KVLUUUVVK......",
    ".KNNK.......KVLUUUUVK.......",
    ".KNNNK......KLUUUUVVK.......",
    ".KNUNK.....KVLUUUUVVK.......",
    ".KNUUNK...KVLUUUUVVK........",
    ".KNNUNNK..KLUUUUUVVK........",
    ".KNNUUNK.KUUUUUUVVK.........",
    "..KNUUNNKKUUUUUUVVK.........",
    "..KNUUUNKUUUUUUVVK..........",
    "..KNNUUNKUUUUUVVVK..........",
    "..KNNUUNNUUUUUVVK...........",
    "..KNNUNNNUUUUVVVK...........",
    "..KNNNNNNUUUVVVK............",
    "...KNNNNNUUUVVVK............",
    "...KNNNNUUUVVVK.............",
    "...KNNNUUUVVVVK.............",
    "...KNKUUVVVVVK..............",
    "....K.KKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 9, 1, 1);
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind = t * Math.PI / 36;
    bend(reeds, (_, y) => Math.sin(wind + 1) * (55 - y) * .09);
    bend(spike, (_, y) => Math.sin(wind) * (55 - y) ** 2 / 490);
    bend(left, (_, y) => Math.sin(wind - .4) * (56 - y) * .14);
    bend(right, (_, y) => Math.sin(wind - .9) * (56 - y) * .12);
    return canvas;
  };
})();
return cattail_plain_16bit;
},
function(){
const stonearch_16bit = (() => {
  // 石のアーチ　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241d30", D: "#443746", B: "#6e6070", S: "#988c92",
    A: "#cbbfb4", C: "#efe3ce", V: "#144832", N: "#1a7c42",
    U: "#45b547", L: "#aced55"
  };

  const masonry = { x: -1, y: -4, rows: [
    ".......................KKKKKKKKKKKKKKK......................",
    "......................KKKKKKKKKKKKKKKKK.....................",
    "......................KKDAAAAAAAAAAADKK.....................",
    ".....................KKKDACCCCCCCCAADKKK....................",
    "..................KKKKKKDACCCCCCCCSADKKKKKK.................",
    "................KKKKKKCCSDCAAAAAAASDACCKKKKKK...............",
    "..............KKKKKCCCSAADCAAAAAASSDAAACCCKKKK..............",
    ".............KKKKNNNNNNNADCAAAAAASSDAAAAAACDKKK.............",
    "...........KKKKNNLLLNNNNSDACAAAASSSDSSSAAADAAKKKK...........",
    "..........KKKKNUUUUUUNNNSDDCAAAASSSDSSSSSSDAAAKKKK..........",
    ".........KKKNNNUUUUUUNNSSDDCAAASSSDDSSSSSDSSAAASKKK.........",
    ".........KKNNNNNNNSDNNNSSSDAAAASSSDSBSSSSDSSSAAASKKK........",
    "........KKKCNNNNNSSSDSSSASDAAASSSSDSSSSSDSSSSSAAASKKK.......",
    "........KKDSANNNSSSSDSSSSSDAAASSSSDSSASSDSSSSSSAAADKKK......",
    ".......KKKCDAANSSSSSSDSSSSDDASSSSSDSSSSDSSBSSSSSADASKK......",
    ".......KKCAADSSSSBSASDSSSSDDASSSSSDSSSBDSSSSSSSSDAAAKKK.....",
    "......KKKCAASDSSSSSSSBDSSBDDASSSSSDBBBDSSSSASSSDSSAASKK.....",
    "......KKCAAASSDDSSSSSBDSSDDDSSSSSDDDBBDSSSSSSDDSSSAAAKKK....",
    ".....KKKCAASSSSSDSSSSBBDDKKDSSSSSDKKDDSSSSSSDSSSSSSAASKK....",
    ".....KKCAAASSSSSSDSSSBDKKKKDDDDDDDKKKKDBBBBDSSSBSSSAAAKKK...",
    "....KKKCAASSSSASSBDSDDKKKKKKKKKKKKKKKKKDDBDSSSSSSSSSAASKK...",
    "....KKDDAASSBSSSSBBDKKKK..KKKKKKKKK..KKKKDSSSSSASSSSADDKK...",
    "....KKCADDDSSSSSSSBDKKK...............KKKKDSSSSSSSDDDAAKK...",
    "...KKKCAASSDDSSSSSDKKK..................KKDBSSSSDDSSSAAKKK..",
    "...KKCAAASSSSDDDSSDKK...................KKKDBDDDLLLSSAAAKK..",
    "...KKCAASSSSSSSBDDKKK....................KKDDSSULLLUSSAAKK..",
    "..KKKCAASSSASSSBBDKK.....................KKDNNNUUUUUSSAAKK..",
    ".KKKDCAASSBSSSSSBDKK.....................KKNNNNNNNVVUUAAKKK.",
    ".KKDCAAASSSSSSSSDKKK.....................KKDNNNNNNVVUUAAAKK.",
    ".KKDCAASSSSSSSSSDKK......................KKDDBBSSSVVUUSAAKK.",
    ".KKDDDDDDDDDDDDDDKK......................KKDDDDDDDVVDDDDDKK.",
    ".KKKDAADDDDDDDDDKKK......................KKKDDDDDDVVDDDAAKK.",
    "..KKDASSSSSSSBBDKK........................KKDASSSDSSSBBDKKK.",
    "..KKDASSASSSSBBDKK........................KKDASSADSSSBBDKK..",
    "..KKDASSSSBSSBBDKK........................KKDASSSDBSSBBDKK..",
    "..KKDASSSSSSSBBDKK........................KKDASSDSSSSBBDKK..",
    "..KKDDBBBBBBBBBDKK........................KKDDBDBBBBBBBDKK..",
    "..KKKDDDDDDDDDDKKK........................KKKDDDDDDDDDDKKK..",
    "..KKKDBBBBBDBBDKKK........................KKKDBBBBBBBBDKKK..",
    "..KKDCCCCADAAAADKK........................KKDCCCCAAAAAADKK..",
    "..KKDASSSSDSSBBDKK........................KKDASSSSSSSBBDKK..",
    "..KKDASSSBSSSBBDKK........................KKDASSSASSSBBDKK..",
    "..KKDASSSBBSSBBDKK........................KKDASSSBSSSBBDKK..",
    "..KKDASSSSSBSBBDKK........................KKDASSSSSSSBBDKK..",
    "..KKDDBBBBBBBBBDKK........................KKDDBBBBBBBBBDKK..",
    "..KKKDDDDDDDDDDKKK........................KKKDDDDDDDDDDKKK..",
    "..KKKDBBBBBBBBDKKK........................KKKDBBBBBBBBDKKK..",
    "..KKDCCCCAAAAAADKK........................KKDCCCCAAAAAADKK..",
    "..KKDASSSSSSSBBDKK........................KKDASSSSSSSBBDKK..",
    ".KKKDASSSSASSBBDKK........................KKDASSSSASSBBDKK..",
    "KKKULLLNNNSSSBBDKK........................KKDASSBSSSSBBDKK..",
    "KKUUUUUUNNNSSBBDKKK......................KKKDASSSSSSSBBDKKK.",
    "KKKUUUUNNNNBBBBBDKKK....................KKKDBBBBBBBBBBBBDKKK",
    "KKDCNNVVVVAAAAAAADKK....................KKDCCCCCCAAAAAAAADKK",
    "KKDSSSVVVVSSSSSSBDKK....................KKDSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSBDKK....................KKDSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSBBDKK....................KKDBSSSSSSSSSSSBBDKK",
    "KKDDBBBBBBBBBBBBDDKK....................KKDDBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDKKK....................KKKDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKK......................KKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKK........................KKKKKKKKKKKKKKKK.."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    paint(masonry);
    for (const [start, x, y] of [[12, 19, 15], [19, 21, 14], [22, 20, 15], [46, 34, 14], [50, 36, 14]]) {
      const k = t - start;
      if (k < 0 || k > 18) continue;
      const yy = y + Math.round(k * k * .11);
      const xx = x + Math.round(Math.sin(k / 5));
      if (k < 13) span(xx, yy, 2, "B");
      dot(xx, yy + 1, k > 13 ? "A" : "D");
    }
    return canvas;
  };
})();
return stonearch_16bit;
},
function(){
const chimney_16bit = (() => {
  // 煙突　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", B: "#826883ce", A: "#afa8c5db", C: "#dedff5d8",
    W: "#ffffffdd", H: "#63273a", J: "#963331", O: "#c85330",
    T: "#e67744", I: "#fdb65c", s: "#af4227"
  };

  const brick = { x: 3, y: 10, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".......KKKKKTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTKK",
    ".....KKKKKTIITTKKKKKKKKKKKKKKKKKKKKTTTTTTHHKK",
    "...KKKKKTIITTKKKKKKKKKKKKKKKKKKKKKTTTTTHHHHKK",
    ".KKKKKTIITTKKKKKKKKKKKKKKKKKKKKKTTTTTHHHHHHKK",
    "KKKKTIITTTKKKKKKKKKKKKKKKKKKKKTTTTTHHHHHHHHKK",
    "KKTIITTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHKK",
    "KKOTTTTTTTTTTTTJJTTTTTTTTTTTOOOHHHHHHHHHHHHKK",
    "KKOOOOOOOOOOOOOJJOOOOOOOOOOOOOOHHHHHHHHHHHHKK",
    "KKOOOOOOOOOOOOOJJOOOOOOOOOOOOOOHHHHHHHHHHHHKK",
    "KKOOOOOOOOOOOOOJJOOOOOOOOOOOOOOHHHHHHHHHHKKKK",
    "KKOOOOOOOOOOOOOJJOOOOOOOOOOOOOOHHHHHHHHHHKKK.",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHJJHHHKK..",
    "KKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJJJJHHHKK..",
    "KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHJHJJJJHHHHHKK..",
    ".KKKKHHHHHHHHHHHHHHHHHHHHHHHHHJHJJHHJHHHHKK..",
    "...KKHOOOOOOOOOOOJOOOOOOOOOOOHJHHHJHJJHHHKK..",
    "...KKHJOOOOOOOJJJJJOOOOOOOJJJHHHHHJJJJHHHKK..",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJHHHJJHJJJHHHKK..",
    "...KKHJTTTJJJTTTTTTTTTJJJTTTJHJJJJHJJJHHHKK..",
    "...KKHOOOOOJOOOOOOOOOOOJOOOOOHJJJJHJHHHHHKK..",
    "...KKHOOJOOJOOJOOOOOOOOJOOJOOHJJJJHHJHHHHKK..",
    "...KKHOOOOOJOOOOOOOOOOOJOOOOOHJHHHJHJJHHHKK..",
    "...KKHJOJJJJJOOOOOOOJJJJJOJJJHHHHHJJJJHHHKK..",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJHHHJJJJJJHHHKK..",
    "...KKHJTTTTTTTTTJJJTTTTTTTTTJHJHJJJJJJHHHKK..",
    "...KKHOOOOOOOOOOOJOOOOOOOOOOOHJHJJJJHHHHHKK..",
    "...KKHOOOOOOOOOOOJOOOOOOOOOOOHJHJJHHJHHHHKK..",
    "...KKHOOOOOOOOOOOJOOOOOOOOOOOHJHHHJHJJHHHKK..",
    "...KKHJOOOOOOOJJJJJOOOOOOOJJJHHHHHJJJJHHHKK..",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJHHHJJHJJJHHHKK..",
    "...KKHJTTTJJJTTTTTTTTTJJJTTTJHJJJJHJJJHHHKK..",
    "...KKHOOOOOJOOOOOOOOOOOJsssssHJJJJHJHHHHHKK..",
    "...KKHOOJOOJOOJOOOOOOOOJssJssHJJJJHHJHHHHKK..",
    "...KKHOOOOOJOOOOOOOOOOOJsssssHJHHHJHJJHHHKK..",
    "...KKHJOJJJJJOOOOOOOJJJJJsJJJHHHHHJJJJHHHKK..",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJHHHJJJJJJHHHKK..",
    "...KKHJTTTTTTTTTJJJTTTTTTTTTJHJHJJJJJJHHHKK..",
    "...KKHOOOOOOOOOOOJsssssssssssHJHJJJJHHHHHKK..",
    "...KKHOOOOOOOOOOOJsssssssssssHJHJJHHJHHHHKK..",
    "...KKHOOOOOOOOOOOJsssssssssssHJHHHJHHHHKKKK..",
    "...KKHJOOOOOOOJJJJJsssssssJJJHHHHHHHHKKKKK...",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJHHHHHKKKKKK.....",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKK.......",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };

  const puff = { x: -9, y: -7, rows: [
    ".........BBB.........",
    ".......BBAAABB.......",
    "......CCCAAAAAA......",
    "....CCCCCCCAAAAA.....",
    "...CWWWCCCCCAAAA.....",
    "..AWWWWWCCCCAAAAA....",
    ".AACWWWCCCCCAAAAA....",
    ".AAACCCCCCCAAAAAAAA..",
    "AAAAAACCCAAAAAAAAAAA.",
    "AAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAA",
    "BAAAAAAAAAAAAAAAAAAAA",
    ".AAAAAAAAAAAAAAAAAAAB",
    ".BAAAAAAABAAAAAAAAAB.",
    "..BBAAABBBBBBAAABBB..",
    ".....BBB.....BBB....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 22, 1, 1);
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
    paint(brick);
    for (let j = 1; j >= 0; j--) {
      const k = (t + j * 32) % 64;
      const size = .16 + .58 * Math.sin(Math.PI * k / 64);
      const x = 23 + Math.round(k * k / 340 + 1.6 * Math.sin(k / 7));
      if (k < 62) stretch(puff, 0, 0, size, size, x, 14 - Math.round(k * .42));
    }
    return canvas;
  };
})();
return chimney_16bit;
},
function(){
const doghouse_16bit = (() => {
  // 犬小屋　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291524", D: "#403047", M: "#751e2e", E: "#ab2333",
    R: "#d93837", P: "#ff8462", H: "#783725", J: "#a84e29",
    O: "#cf722e", T: "#ef9945", I: "#ffdc98", F: "#fff1ca"
  };

  const house = { x: -2, y: -2, rows: [
    "....................KKKKKKK......................................",
    "...................KKKKKKKKKKKKKKKKK.............................",
    "..................KKKMMMMMKKKKKKKKKKKKKKK........................",
    ".................KKKEEEEEMMMMMMMMMMKKKKKKK.......................",
    "................KKKRPRERRRRREEEEEEMMMMMRKKK......................",
    "...............KKKRPRERRRRRRERRRRRRRRRRPRKKK.....................",
    "..............KKKRPRERRRRRRERRRRRRRRRRPRPRKKK....................",
    ".............KKKRPRERRRRRRERRRRRRRRRRPRRRPRKKK...................",
    ".............KKRPRERRRRRRERRRRRRRRRRPRRRRRPRKKK..................",
    "............KKKPRERRRRRRERRRRRRRRRRPRRRRRRRPRKKK.................",
    "...........KKKPRERRRRRRERRRRRRRRRRPRRRRMRRRRPRKKK................",
    "..........KKKPRERRRRRRERRRRRRRRRRPRRRRMTMRRRRPRKKK...............",
    ".........KKKPRRERRRRRERRRRRRRRRRPRRRRMTTTMRRRRPRKKK..............",
    "........KKKRPRERRRRRERRRRRRRRRRPRRRRMTTTTTMRRRRPRKKKK............",
    ".......KKKRPRERRRRRRERRRRRRRRRPRRRRMIIIIIIIMRRRRPRKKKK...........",
    "......KKKRPRERRRRRRERRRRRRRRPPRRRRMTTTTTTTTTMRRRRPRRKKK..........",
    ".....KKKRPRERRRRRRERRRRRRRRPRRRRRMOOOOOOOOOOOMRRRRPPRKKK.........",
    ".....KKRPRERRRRRRERRRRRRRRPRRRRRMTTTTTTTTTTTTTMRRRRRPRKKK........",
    "....KKKPRERRRRRRERRRRRRRRPRRRRRMTTTTTTTTTTTTTTTMRRRRRPRKKK.......",
    "...KKKPRERRRRRRERRRRRRRRPRRRRRMTTTTTTTTTTTTTTTTTMRRRRRPRKKK......",
    "..KKKPRERRRRRRERRRRRRRRPRRRRMMTTTTTTTTTTTTTTTTTTTMMRRRRPRKKK.....",
    ".KKKPRRRRRRRRERRRRRRRRPRRRRMMTTTTTTTTTTTTTTTTTTTTTMMRRRRPRKKK....",
    "KKKPRRRRRRRRERRRRRRRRPRRRRMMTTTTTTTTTTTTTTTTTTTTTTTMMRRRRPRKKK...",
    "KKEEEERRRRRRRRRRRRRRPRRRRMMTTTTTTTTTTTTTTTTTTTTTTTTTMMRRRRPRKKK..",
    "KKMMEEEEEERRRRRRRRRPRRRRMMTTTTTTTTTTTTTTTTTTTTTTTTTTTMMRRRRPRKKK.",
    "KKMMMMMMEEEEEEERRRPRRRRMMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMMRRRRPRKKK",
    "KKMMMMMMMMMMEEEEEERRRRMMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMMRRRRPRKK",
    "KKKKKMMMMMMMMMMMEERRRMMOOOOOOOOOOOOOOHHHHHOOOOOOOOOOOOOOMMRRRRKKK",
    ".KKKKKKJJMMMMMMMMMMRMMHOOOOOOOOOOOHHHKKKKKHHHOOOOOOOOOOOHMMRMMKK.",
    "....KKKJJJJJJMMMMMMMMHHOOOOOOOOOHHHKKKKKKKKKHHHOOOOOOOOOHHMMMKKK.",
    ".....KKHHJJJJJJJJMMMHHHIIIIIIIIHHKKKKKKKKKKKKKHHIIIIIIIIHHHMKKK..",
    ".....KKJJHHJJJJJJJJJHHHTTTTTTTHHKKKKKKKKKKKKKKKHHTTTTTTTHHHKKK...",
    ".....KKOOJJHHHJJJJJJHHHTTTTTTHHKKKKKKKKKKKKKKKKKHHTTTTTTHHHKK....",
    ".....KKJJOOJJJHHHJJJHHHTTTTTTHHKKKKKKKKKKKKKKKKKHHTJJJJTHHHKK....",
    ".....KKJJJJOOOJJJHHJHHHTTTTTHHKKKKKKKKKKKKKKKKKKKHHTTTTTHHHKK....",
    ".....KKJJJJJJJOOOJJHHHHOOOOOHHKKKKKKKKKKKKKKKKKKKHHOOOOOHHHKK....",
    ".....KKJJJJJJJJJJOOJHHHOOOOHHKKKKKKKKKKKKKKKKKKKKKHHOOOOHHHKK....",
    ".....KKHHJJJJJJJJJJOHHHIIIIHHKKKKKKKKKKKKKKKKKKKKKHHIIIIHHHKK....",
    ".....KKJJHHJJJJJJJJJHHHTTTTHHKKKKKKKKKKKKKKKKKKKKKHHTTTTHHHKK....",
    ".....KKOOJJHHHJJJJJJHHHTTTTHHKKKKKKKKKKKKKKKKKKKKKHHTTTTHHHKK....",
    ".....KKJJOOJJJHHHJJJHHHTTTTHHKKKKKKKKKKKKKKKKKKKKKHHTTTTHHHKK....",
    ".....KKJJJJOOOJJJHHJHHHJJJJHHKKKKKKKKKKKKKKKKKKKKKHHTTTTHHHKK....",
    ".....KKJJJJJJJOOOJJHHHHOOOOHHKKKKKKKKKKKKKKKKKKKKKHHOOOOHHHKK....",
    ".....KKJJJJJJJJJJOOJHHHOOOOHHKKKKKKKKKKKKKKKKKKKKKHHOOOOHHHKK....",
    ".....KKJJJJJJJJJJJJOHHHIIIIHHKKKKKKKKKKKKKKKKKKKKKHHIIIIHHHKK....",
    ".....KKKKJJJJJJJJJJJHHHTTTTHHKKKKKKKKKKKKKKKKKKKKKHHTTTTHHHKK....",
    "......KKKKKJJJJJJJJJHHHTTTTHHHHHDDDDDDDDDDDDDDDDDKHHTTTTHHHKK....",
    "........KKKKKKJJJJJJHHHOOOOHHKDDDDDDDDDDDDDDDDDDDKHHOOOOHHHKK....",
    "..........KKKKKKKJJJHHHJJJJHHKDDDDDDDDDDDDDDDDDDDKHHJJJJHHHKK....",
    ".............KKKKKKJHHHJJJJHHKDDDDDDDDDDDDDDDDDDDKHHJJJJHHHKK....",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const tag = { x: 28, y: 11, rows: [
    ".........K.........",
    ".........K.........",
    "........H.H........",
    "........H.H........",
    ".......H...H.......",
    ".......H....H......",
    ".HFFFFFFFFFFFFFFIH.",
    "HIIIIIIIIIIIIIIIIIH",
    "HIJIIIIIIIIIIIIIJIH",
    "HIJIIIIOOOOIIIIIJIH",
    "HHIIIIIIIIIIIIIIIHH",
    "HHHHHHHHHHHHHHHHHHH",
    ".HHHHHHHHHHHHHHHHH."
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
    const t = frame % 72;
    paint(house);
    const breeze = Math.sin(t * Math.PI / 18) * (.14 + .15 * Math.sin(t * Math.PI / 72));
    tilt(tag, 37, 12, breeze);
    return canvas;
  };
})();
return doghouse_16bit;
},
function(){
const pyramid_16bit = (() => {
  // ピラミッド　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#39212c", H: "#753326", J: "#9d4c21", O: "#c46a27",
    T: "#ec9233", G: "#fdb441", Y: "#ffeaa0", I: "#ffd071",
    F: "#fffbd6"
  };

  const tomb = { x: -1, y: -1, rows: [
    "................................KKK..............................",
    "...............................KKKKK.............................",
    "..............................KKKGKKK............................",
    ".............................KKKFGGKK............................",
    ".............................KKTFGGKKK...........................",
    "............................KKKFFGGGKKK..........................",
    "...........................KKKFFFFGGGKKK.........................",
    "..........................KKKGFFFFGGGGKK.........................",
    "..........................KKTOOOFFGGGGKKK........................",
    ".........................KKKIYYYOOOGGGGKKK.......................",
    "........................KKKGYYYYYYYJJHHHKKK......................",
    ".......................KKKGIYYYYYYYOJJHHHKK......................",
    "......................KKKTTTTTYYYYYOOJJJJKKK.....................",
    "......................KKOGYYYTTTTTTJJJJJHHKKK....................",
    ".....................KKKGIYYYTYYYYYHOOOJJHHKKK...................",
    "....................KKKYYYYYTYYYYYYYOOOJJHHHKK...................",
    "...................KKKTTTTYYYYYYYYYYOOOOJJJHKKK..................",
    "...................KKTGIYYTTTTTTTYYYJOJJJJJHHKKK.................",
    "..................KKKGIIIIITIIIIITTTJJOOOOJJHHKKK................",
    ".................KKKTGIIIITIIIIIIIIIHOOOOOOJHHHKK................",
    "................KKKTTTIIIITIIIIIIIIIIOOOOOOOJJHKKK...............",
    "................KKTGIITTTTTTIIIIIIIIIJOOOJJJJJHHKKK..............",
    "...............KKKGGIIIIITIITTTTTTIIIJJJJOOOOJJHHKKK.............",
    "..............KKKYYYIIIITIIIIIIIITTTJJOOOOOOOOJJHHKK.............",
    ".............KKKTTTIYYYITIIIIIIIITIIIHOOOOOOOOOJJHKKK............",
    "............KKKTGGITTTTTIIIIIIIITIIIIIJOOOOOJJJOJHHKKK...........",
    "............KKOGGIIITIIITTTTTTIITIIIIIJOOJJJOOOOOJHHKKK..........",
    "...........KKKTGIIITIIIIIIIITITTTTTIIIJJJJJOOOOOOJJHHKK..........",
    "..........KKKOOOIIITIIIIIIITIIIIIIITTJJOOOJOOOOOOOHHHKKK.........",
    ".........KKKTGGIOOOOOIIIIIITIIIIIIIIIIHJOOOJOOOOHHOJHHKKK........",
    ".........KKTTGIIIIOIIOOOOOOIIIIIIIIIIIHJOOOOOHHHOOOOJHHKKK.......",
    "........KKKYYYIIGYYYYYYYYYYYYYYYYJIIGGGJOOJHHOOOOOOOOJHHKK.......",
    ".......KKKOOOIYYGGGGGGGGGGGGGGGGGJOOGGGJHHOJOOOOOOOOOHHHKKK......",
    "......KKKTGGIOOOGGGGGGGGGGGGGGGGGJOGOOHHJOOJOOOOOOOHHOJHHKKK.....",
    ".....KKKTTGGIIIIJJJJJJJJJJJJJJJJJJGGGGGHJOOOJOOOHHHOOOOJHHKKK....",
    ".....KKOTGGIIIGOGIIOOKKKKKKKKKIOOOGGGGGHJOOOOHHHOOOOOOOOJHHKK....",
    "....KKKOOOGGGGGOGIIOOKKKKKKKKKIOOGGGGGGTJOJHHOOOOOOOOOOOHHHKKK...",
    "...KKKTGGGOOOOGGGIIOOKKKKKKKKKIOOOOOGGGGHHHJOOOOOOOOOJHHJJJHKKK..",
    "..KKKTTGGGGOGGOOOIIOOKKKKKKKKKIOOGGGOOHHHJOJOOJJJJJHHHJJJJJHHKKK.",
    "..KKOYYYGGOGGGGGGIIOOKKKKKKKKKIOOGGGGGGGHJJJJJJJJHHJJJJJJJJJHHKK.",
    ".KKKOOOTYYYTTTTTTIIOOKKKKKKKKKIOOGGGGGGGHJJJJJHHHJJJJJJJJJHHJHKKK",
    "KKKTTTTOOOOTTTTTTIIOOKKKKKKKKKIOOTTOTTTTTJJJHHJJJJJJJJJJHHHHHHHKK",
    "KKOOOOOTTOTOOOOOTIIOOKKKKKKKKKIOOOOOOTTTTHHJJJJJJJJJJJHHHHHHHKKKK",
    "KKKKKKKKKOOOOOOTOIIOOKKKKKKKKKIOOTOTTOOHHHJJJJJJJHHHHHHHHHKKKKKK.",
    ".KKKKKKKKKKKKKKOOOHHHKKKKKKKKKIOOTOTTTTTTHJJJJHHHHHHHHHKKKKKKK...",
    "........KKKKKKKKKKHHHKKKKKKKKKOOOOTTTTTTTHHHHHHHHHHHHKKKKKK......",
    "..............KKKKKKKKKKKKKKOOOOOOOOOOTTTTHHHHHHHHKKKKKK.........",
    ".................KKKKKKKKKKKKKKKKKOOOOOOOOHHHHHKKKKKKK...........",
    "...........................KKKKKKKKKKKKKHHHHKKKKKKK..............",
    ".................................KKKKKKKKKKKKKKK.................",
    ".......................................KKKKKK...................."
  ] };

  const slab = { x: 20, y: 34, rows: [
    "TTOOOOOOJ",
    "TTOTTTOOJ",
    "TTOOOOOOJ",
    "TTOOOHHHJ",
    "TTOOOOOOJ",
    "TTOOOOOOJ",
    "JJJJOOOOJ",
    "TTOOOOOOJ",
    "TTOOOOOOJ",
    "HHHHHHHHH",
    "HHHHHHHHH"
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(tomb);
    const rise = Math.round(9 * pulse(t, 9, 29, 44, 65));
    slab.rows.forEach((row, j) => {
      if (j < rise) return;
      for (let i = 0; i < row.length; i++) dot(slab.x + i, slab.y + j - rise, row[i]);
    });
    return canvas;
  };
})();
return pyramid_16bit;
},
function(){
const gazebo_16bit = (() => {
  // あずまや　12fps・78コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", C: "#8dd29a", W: "#fffcf5", H: "#5a2930",
    J: "#883e23", O: "#b7652b", T: "#e39239", G: "#ffbd32",
    I: "#ffdc98", Q: "#153548", Z: "#11605f", X: "#1a9780"
  };

  const hut = { x: 1, y: -1, rows: [
    "............................KKK.............................",
    "...........................KOOOK............................",
    "..........................KGIIOOK...........................",
    ".........................KHGIIOOHK..........................",
    ".........................KHGGGOOHK..........................",
    ".........................KHHOOOHHK..........................",
    ".......................KKZXHHHHHQZKK........................",
    "......................KZZXQQHHHQQZZQK.......................",
    ".....................KZZXXQQXZXQQQZZQK......................",
    "...................KKZXXXQCQXZXXQQQZZQKK....................",
    "..................KZZXXXQCQXZZXXZQQZZZQQKK..................",
    ".................KZZXXXQQCXXZZZXXQQQZZZQQHKK................",
    "..............KKKZXXXXXQCXXZZZZXXZQQQZZZZQHHKK..............",
    "............KKHZXXXXXXQCQXXZZZZXXXZQQZZZZZQQJHKK............",
    "..........KKHZXXXXXXXQQCXXZZZZZXXXZQQQZZZZZQQQJHKK..........",
    "........KKHZXCCXXXXXQQCXXXZZZZZZXXXZQQQZZZZZZQQQJHKK........",
    "......KKHZXCCXXXXXXQQCZXXXZZZZZZXXXXZQQZZZZXXZZZQQJHKK......",
    "....KKHZXCCXXXXXXXXQCXXXXZZZZZZZXXXXXQQQZZZZZXXZZZQQQHKK....",
    "..KKHZXCCXXXXXXXXXQQCXXXXZZZZZZZXXXXXXQQQZZZZZZXXZZZZQQHKK..",
    ".KHZXCCXXXXXXXXXXQQCZXXXZZZZZZZZXXXXXXZQQZZZZZZZZXXXZZZZQHK.",
    "KZXCCXXXXXXXXXXXQQCXXXXXZZZZZZZZZXXXXXXQQQZZZZZZZZZZXXZZZZQK",
    "KQQZZZZZZZXXXXXXQQCZXXXZZZZZZZZZZXXXXXXXQQQZZZZZZZZZZZXXQQK.",
    ".KQQQQQZZZZZZZZQQCZXXXXZZZZZZZZZZXXXXXXXXQQZZZZZZZZQQQQQQQK.",
    ".KQQQQQQQQQZZZQQQZXXXXXXXXXXXXXXXXXXXXXXZQQQZZQQQQQQQQQQQK..",
    "..KKHQQQQQQQQQQQZZZZZZZZZZZZZZQQQQQQQQQQQQQQQQQQQQQQQQHHK...",
    "...KHKKHHQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQHHHHHK....",
    "....KKHKHHHHHJQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQHHHHHHKKK.....",
    "......KKJHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHJJK.......",
    ".......KJOJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJOJJK.......",
    ".......KJOJJKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKJOJJK.......",
    ".......KJOJJK..KOOOHHKKKKKKKKKKKKKKKKKKOOOHHK..KJOJJK.......",
    ".......KJOJJK..KIOOHHK................KIOOHHK..KJOJJK.......",
    ".......KJOJJK..KIOOHHK................KIOOHHK..KJOJJK.......",
    ".......KJOJJK..KIOOHHK................KIOOHHK..KJOJJK.......",
    ".......KJOJJK..KIOOHHK................KIOOHHK..KJOJJK.......",
    ".......KJIJJK..KIOOHHKKKKKKKKKKKKKKKKKKIOOHHK..KJOIJK.......",
    ".......KJJIJK..KIOOHHOOOOOOOOOOOOOOOOOOIOOHHK..KIIJJK.......",
    ".......KJOJIJKKKIOOHHHHHHHHHHHHHHHHHHHHIOOHHK.KIJJJJK.......",
    ".......KJOJJHHJKIOOHHHHJJHHHHHHHHHHJJHHIOOHHKKHHJOJJK.......",
    ".......KJOJJHHIJIOOHHKKJJKKKKKKKKKKJJKKIOOHHIIHHJOJJK.......",
    ".......KJOJJHHJIJOOHHKKJJKKKKKKKKKKJJKKIOOHIJJHHJOJJK.......",
    ".......KJOJJHHKJJOOHHOOJJOOOOOOOOOOJJOOIOOHJJKHHJOJJK.......",
    ".......KJOJJHHHOIOOHHOOJJOOOOOOOOOOJJOOIOOHHOHHHJOJJK.......",
    ".......KJOJJHHOOIOOHHOOOOOOOOOOOOOOOOOOIOOHHOOHHJOJJK.......",
    ".......KJOJJHHOOIOOHHOOOOOOOOOOOOOOOOOOIOOHHOOHHJOJJK.......",
    ".......KJOJJHHJJIOOHHJJJJJJJJJJJJJJJJJJIOOHHJJHHJOJJK.......",
    ".......KJJJJHHOOOOOHHOOOOOOOOOOOOOOOOOOOOOHHOOHHJJJJK.......",
    ".......KOOOOHHOTTTTTTOOOOOOOOOOOOOOOOOOTTTTTTOHHOOOOK.......",
    ".......KHOJJHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHJJOHK.......",
    ".......KHHHOOOJJJJJJJJOOOOOOOOOOOOOOOOJJJJJJJJOOOHHHK.......",
    ".......KHHHHHOJJJJJJJJOOOOOOOOOOOOOOOOJJJJJJJJOHHHHHK.......",
    ".......KHHHHHHOJJJJJJOOOOOOOOOOOOOOOOOOJJJJJJOHHHHHHK.......",
    ".......KHHHHHHHHOTTTTTTTTTTTTTTTTTTTTTTTTTTOHHHHHHHHK.......",
    "........KKHHHHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHKK........",
    "..........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..........",
    "............KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK............",
    "..............KKHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const drop = { x: -3, y: -3, rows: [
    "...Q...",
    "..QXQ..",
    "..QXQ..",
    ".QZWXQ.",
    "QZXWXZQ",
    ".QXXXQ.",
    "..QZQ..",
    "...Q..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 10, 1, 1);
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
    const t = frame % 78;
    paint(hut);
    for (const [x, offset] of [[4, 5], [56, 21], [14, 42]]) {
      const k = t - offset;
      if (k < 0 || k > 32) continue;
      const s = pulse(k, -1, 16, 27, 33);
      const y = (x === 14 ? 25 : 22) + Math.round(Math.max(0, k - 17) ** 2 * .14);
      stretch(drop, 0, -1, s, s, x, y + 1);
    }
    return canvas;
  };
})();
return gazebo_16bit;
}
]);
