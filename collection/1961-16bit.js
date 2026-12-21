window.pixelBatch("1961-16bit",[
function(){
const lynx_16bit = (() => {
  // オオヤマネコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d",
    H: "#783b28", J: "#aa4b29", O: "#cf723a", T: "#ef9f51",
    I: "#ffcd86", F: "#fff0cd"
  };

  const tuft = { x: -6, y: -26, rows: [
    ".K............",
    "KKK...........",
    "KKKK..........",
    "KKKK..........",
    "KKKKK.........",
    ".KKKKK........",
    ".KKKKK........",
    ".KKKKKK.......",
    ".KKKKKK.......",
    "..KJKKIK......",
    "..KJIIIIK.....",
    "..KJHHIIIK....",
    "..KJHPHHIIK...",
    "...KJPPPHIIK..",
    "...KJHPPPIIIK.",
    "...KJJPPHHIJK.",
    "...KJJHHIJJJJK",
    "....KJJJJJJJJK",
    "....KJJJJKKKK.",
    ".....KKKK....."
  ] };

  const farEar = { x: 12, y: -24, rows: [
    "........K.",
    ".......KKK",
    ".......KKK",
    "......KKKK",
    "......KKKK",
    ".....KKKK.",
    ".....KKKK.",
    "....KKKKK.",
    "...KOKKOK.",
    "...KOIHOK.",
    "..KOIIHOK.",
    ".KOOIHHOK.",
    "KOOIIHHOK.",
    ".KOOHHHOK.",
    "..KKOIIOK.",
    "....KKIOK.",
    "......KK.."
  ] };

  const back = { x: -26, y: -2, rows: [
    "...KKKK......................................",
    "..KKKKKKK....................................",
    ".KKKDDKKKK...................................",
    "KKKDDDDDKKK..................................",
    "KKDDDDDDDKKK.................................",
    "KKDDDDDDODKKKK.....................KKKKKK....",
    "KKDDDDDOOOOKKKKK..................KKKKKKKK...",
    "KKKDDDOOOOOOOKKKK................KKKHHHHKKK..",
    ".KKDDOOOOOOOOOOKKKKKK............KKHHHHHHKK..",
    ".KKDDDOOOOOOOOKKKKKKKK...........KKHHHHHHKK..",
    ".KKKDDDDOOOOOOKKKHHHKKK..........KKHHHHHHKK..",
    "..KKKKDDDOOOOKKKHHHHHKKK.........KKHHJJJHKK..",
    "...KKKKKDDDODKKHHHHHHHKK.........KKHHJJJHKK..",
    ".....KKKKKDDKKKHHHHHHHKK.........KKHHJJJHKK..",
    ".......KKKKKKKKHHHHHHHKK.........KKHHJJJHKK..",
    ".........KKKKKKHHHHHHHKK.........KKHHJJJHKK..",
    ".............KKHHHHHHHKK.........KKHHJJJHKK..",
    ".............KKHJJJJJHKK.........KKHHJJJHKK..",
    "............KKKJJJJJJJKKK........KKHHJJJJKKK.",
    "............KKJJJJJJJJJKK........KKKJTTTTJKKK",
    "............KKJJJJJJJJJKK........KKJJTTTTJJKK",
    "............KKKJJJJJJJKKK........KKKJJJJJJKKK",
    ".............KKKJJJJJKKK..........KKKJJJJKKK.",
    "..............KKKKKKKKK............KKKKKKKK..",
    "...............KKKKKKK..............KKKKKK..."
  ] };

  const cat = { x: -22, y: -6, rows: [
    ".............KKKKKKKKK..............",
    ".........KKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKOOOOOOOKKKKKKK........",
    "......KKKKOOOOOOOOOOOOOOOKKKK.......",
    ".....KKKOOOOOTTTTTOOOOOOOOOKKKK.....",
    "....KKKOOTTTTTTTTTTTTTOOOOOOKKKK....",
    "...KKKOTTTTTTTTTTTTTTTTTOOOOOJKKK...",
    "..KKKOTTTTTTTTTTTTTTTTTTTOFFFOJKKK..",
    "..KKOTTIIIIITTHHHTTTTTTTFFFFFFFJKKK.",
    ".KKKTTTIIIIITTHHHTTTTTTFFFFFFFFFJKK.",
    ".KKTTTTTTTTTTTTTTTTTTTFFFFFFFFFFFKK.",
    "KKKTTTTHHHTTTTTTTTIIIIFFFFFFFFFFFKKK",
    "KKTTTTTHHHTTTTTIIIIHHFFFFFFFFFFFFFKK",
    "KKTTTTTTTTTTTJJJIIIHHFFFFFFFFFFFFFKK",
    "KKTTTTTTTTTTTJJJIIIIIFFJFFFFFJJJFFKK",
    "KKOTHHHTTTTTTTOIIIIIIIFJFFFFITJJFKKK",
    "KKOTHHHTTTTTTTOIIIIIIIFJIIFIITJJFKK.",
    "KKOOOTTTTOOTTOOIIIIIIIIJIIIIITJJJKK.",
    "KKKOOTTTTJJJOOIIIIIIIIIJTTTTTTJJKKK.",
    ".KKOOTTTTJJJOOIIIIIIIIHJTJJJJTJJKK..",
    ".KKOOTTTTOOOHJIIIIIIIIHJJJJJJTJJKK..",
    ".KKOOTTTTOOOHJJJJJIIIIHJJTTTTJJKKK..",
    ".KKKOTTTTOOOHJJJJJJJJJHJJTTTTJJKK...",
    "..KKOTTTTOOKKKKJJJJJJJHKJTTTTJJKK...",
    "..KKOJFFFFFKKKKKKKKKKKKKJFFFFFFKKK..",
    ".KKKJIFFFFFIKKKKKKKKKKKKIFFFFFFIKKK.",
    ".KKJJIIIIHIIJKK......KKIIFFFFFFIIKK.",
    ".KKKJJIIIHIJKKK......KKKIIIIIHIIKKK.",
    "..KKKJJJJJJKKK........KKKIIIIHIKKK..",
    "...KKKKKKKKKK..........KKKKKKKKKK...",
    "....KKKKKKKK............KKKKKKKK...."
  ] };

  const head = { x: -7, y: -16, rows: [
    "..............KKKKK............",
    "..........KKKKTTTTTKKKK........",
    "........KKTTTTTTTJJJJTTKK......",
    ".......KTTTTJIIIIJJJJTJTTK.....",
    "......KTTTJJJJIIIIJJJTJJJTK....",
    ".....KTTIIIJJJJIIIJJIIJJTTTK...",
    "....KTTIIIIIJJJJIIIJIIJJTTTTK..",
    "...KTTIIIIIIFFFFIIIJIIJIITTTTK.",
    "...KTTIIIIIIFFFFIIIIIIIIFFFTTK.",
    "...KTIIIIIIIIIIIIIIIIIIIIITTTK.",
    "..KTTIIIHHHIIIIIIIIIIIIIIITTTTK",
    "..KTHHHHHHIIIIIIIIIIIIIIIITTTTK",
    "..KTHHHHHHIIIIIIIIIIIIIIITTTTTK",
    "..KHFFFFHHIIIIIIIIIIIIIIITTTTJK",
    "..KFFFFHHFFFFIIIIIIFFFFFTTTTTJK",
    ".KHFFFFHHFFFFIIIFFFWWWWWFFFTTK.",
    ".KFFIIIFFFFFFFFFWWWWKKKKWWWFFK.",
    "KHHHHIIIIIPPPFFWWWWWWKKKWWWWFFK",
    ".KKKFFIFFIPPPFFFWWWWWKKWWWWFFFK",
    "..KHFFFFIFFFFFFFFFFHHHWHHFFFFFK",
    "..KFFFHHFFFFFFFFFFFFFFFFFFFFFK.",
    ".KHHHKKFFFFFFFFFFFFFFFFFFFFKK..",
    "..KKKKHFFFFFFFFFFFFFFFFFKKK....",
    ".....KHHKKFFFFFJJJJKKKKK.......",
    "......KK..KKKKKKKKK............"
  ] };

  const eyes = { x: 6, y: -6, rows: [
    ".KKK........KK.",
    "KKWWK......KWWK",
    "KKWWK......KWWK",
    "KKKKK......KKKK",
    "KKKKK......KJJK",
    "KJJJK.......KK.",
    ".KKK..........."
  ] };

  const shut = { x: 7, y: -3, rows: [
    "KKK........KK",
    "KKK........KK"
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
    const twitch = pulse(t, 3, 8, 9, 13) - .62 * pulse(t, 12, 15, 16, 22);
    paint(back);
    paint(cat);
    tilt(farEar, 16, -11, .15 * twitch);
    paint(head);
    tilt(tuft, 2, -10, -.24 * twitch);
    paint(t >= 15 && t <= 17 ? shut : eyes);
    return canvas;
  };
})();
return lynx_16bit;
},
function(){
const waterbuffalo_16bit = (() => {
  // スイギュウ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#322e42", B: "#535164", S: "#777993",
    A: "#abaabf", C: "#dfeefa", W: "#fffef6", J: "#ae6c69"
  };

  const tail = { x: -27, y: -6, rows: [
    "..........KK.",
    ".........KDDK",
    "........KDDDK",
    "........KDDK.",
    ".......KDDDK.",
    ".......KDDK..",
    "......KDDDK..",
    ".....KBBDK...",
    ".....KBBK....",
    "....KDBBK....",
    "....KBBBK....",
    "....KBBK.....",
    "....KBBK.....",
    "....KBBK.....",
    "...KDBBK.....",
    "..KDDDK......",
    "..KDBBDK.....",
    ".KDDBBDDK....",
    ".KDDBBDDK....",
    "KDDBBBDDK....",
    "KDDBBDDDK....",
    "KDDBBDDDK....",
    ".KDDDDDK.....",
    ".KDDDKK......",
    ".KDKK........",
    "..K.........."
  ] };

  const ox = { x: -23, y: -13, rows: [
    "..............KKKKKKKKK..................",
    "..........KKKKKKKKKKKKKKKKK..............",
    "........KKKKKKKBBBBBBBKKKKKKK............",
    "......KKKKKBBBBBBBBBBBBBBBKKKKK..........",
    ".....KKKKBBBSSSSSBBBBBBBBBBBKKKK.........",
    "....KKKBSSSSSSSSSSSSSBBBBBBBBBKKKK.......",
    "...KKKSSSSSAAAASSSSSSSSBBBBBBBBKKKK......",
    "..KKKSSSAAAAAAASSSSSSSSSBBBBBBBBDKKK.....",
    ".KKKSSSSABBBSSSSSSSSSSSSSBBBBBBBBDKKK....",
    ".KKBSSBBBBBBBBBSSSSSSSSSSBBBBBBBBBDKK....",
    ".KKBSBBBBBBBBBBBSSSSSSSSSBBBBBBBBBDKKK...",
    "KKKBBBBBBBBBBBBBBSSSSSSSBBBBBBBBBBDDKK...",
    "KKBBBBBBBBBBBBBBBBSSSSSBBBBBBBBBBBBDKKK..",
    "KKBBBSSSBBBBBBBBBBSSSBBBBBBBBBBBBBBDDKK..",
    "KKBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK..",
    "KKBBBSSSBBBBBBBBBDDDDDBBBBBBBBBBBBDDDKK..",
    "KKBBBSSSBBBBBBDDDDDDDDDBBBBBBBBBBBDDDKK..",
    "KKBBBBBBBBBBDDDDDDDDDDDBBBBBBBBBBBDDDKK..",
    "KKKDBBBBBBBDDDDDDDDDDDDBBBBBBBBBBDDDKKK..",
    ".KKDBBBBBBBDDDDDDDDDDDDBBBBBBBBBDDDDKK...",
    ".KKDBBBBBBBDDDDDDDDDDDDBBBBBBBBDDDDKKKK..",
    ".KKDBBBBBBDDDDDDDDDDDDDBBBBBBBBDDDDDDKKK.",
    ".KKKDBBBBBDDDDDDDDDDDDDBBBBBBBBDDDDDDDKK.",
    "..KKDBBBBBDDDDDDDDDDDDDBBBBBBBBDDDDDDDKK.",
    "..KKDBBBBBDDDDDDDDDDDDDDDDBBBBBDDDDDDDKK.",
    "..KKDBBBBBDDDDDDDDDDDDDDDDBBBBBKKDDDDDKK.",
    "..KKDBBBBBDDDDDDDDDDDDDDDDBBBBBKKDDDDDKK.",
    "..KKDBBBBDDDDDDDDDDDDDDDDDBBBBBKKDDDDDKK.",
    "..KKKBBBBDDDDDDDDDKKKKKDDDBBBBKKKDBBBBKKK",
    "...KKDSSSSSDDDBBBBKKKKKDDDBBBBKKKBBBBBBKK",
    "...KKSSSSSSSDBBBBBBKKKKDSSSSSSKKKBBBBBBKK",
    "...KKSSSSDSSDBBBBBKKKKKSSSSSDSSKKDBBBBKKK",
    "...KKSSSSDSSKKKKKKKKKKKSSSSSDSSKKDDDDKKK.",
    "...KKKSSSDSKKKKKKKKKKKKKSSSSDSKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKK...",
    ".....KKKKKKK...........KKKKKKKK.........."
  ] };

  const far = { x: 12, y: -22, rows: [
    "........K.....",
    ".......KSK....",
    ".......KSSK...",
    ".......KSSK...",
    "......KSSSSK..",
    "......KSSCSK..",
    "......KSSCSSK.",
    "......KSSCCSK.",
    ".....KSSSCCSK.",
    ".....KSSSCCSSK",
    "...KKSSSCCCSSK",
    ".KKSSSCCCCCSSK",
    "KSSSSCCCCCSSSK",
    "KSSSCCCCCCSSK.",
    ".KSSSCCCCSSSK.",
    ".KSSSCCSSSSK..",
    "..KSSSSSSSK...",
    "..KSSSSKKK....",
    "...KKKK......."
  ] };

  const head = { x: -10, y: -16, rows: [
    ".................KKKKKK.............",
    "..............KKKDBBBBBKKK..........",
    "............KKDBSSSSSBBBBBKK........",
    "...........KDSSSSSSSSSSSBBBBK.......",
    "..........KDSSSSSSSSSDDDDBBBBK......",
    ".........KDSSSSSSSSSDDDDDDBBBBK.....",
    "........KDSSSSSSSSDDDDDDDDSBBBBK....",
    "........KBSSSSSSSDDDDDDDDDDBBBBBK...",
    ".KKKK..KDBSSSSSAAAADDDDDDDDBAAABK...",
    "KBBBBKKKBBBSSSSSSDDDDDDDDSDDBBBBBKK.",
    "KBBBBBBBBBBBSSSSKKKSSSDDDBBBBKKDDDDK",
    ".KBJJJJJJBBBBSSKKWWKSSSSDBBBKWWKDDDK",
    ".KBBJJJJJJBBBBBKKWWKSBBBBBBBKWWKDDDK",
    ".KBBBJJJJJBBBBBKKKKKBBBBBBBBKKKKDDK.",
    "..KBBBJJJJJBBBBKKKKKBBDDDDDBKJJKDDK.",
    "...KBBBBBBBBBBBKJJJKDDAAAAADDKKDDDK.",
    "....KKBBBDBBBBBBKKKAAAAAAAAAAADDKK..",
    "......KKDDDBBJJJDAAADACCCAAAADAADK..",
    ".......KDDDDBJJJAAADDDCCCAAADDDAADK.",
    "........KDDDDBDSAADDDDDAAAADDDDDASDK",
    "........KDDDDDDSAAADDDAAAAAADDDAASDK",
    ".........KDDDDDSSAAADAAAAAAAADAASSDK",
    "..........KDDDDDSSSAAAAAAAAAAASSSDK.",
    "...........KDDDDDSSSSSABBBBBSSSSDK..",
    "............KKDDDDDSSSSSSSSSSSDDK...",
    "..............KKKDDDDDSSSSSDDDDK....",
    ".................KKKKKDDDDDKKKK.....",
    "......................KKKKK........."
  ] };

  const horn = { x: -16, y: -25, rows: [
    "...K................",
    "..KSK...............",
    "..KSSK..............",
    ".KSASK..............",
    ".KSAASK.............",
    "KSSAASK.............",
    "KSAAWWSK............",
    "KSAAWWAK............",
    "KSACWWWAK...........",
    ".KSACWWAAK..........",
    ".KSAAWWCASK.........",
    ".KSSAACCCCSKK.......",
    ".KSSAAACCCCCBKKKK...",
    "..KSSAAACCCCBCAASKK.",
    "...KSSSAAACBCCCCAASK",
    "....KSSSSAABAAAAAASK",
    ".....KSSSSBSAAAAASSK",
    "......KKSSSSSSSAASK.",
    "........KKKSSSSSSSK.",
    "...........KKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 35, 1, 1);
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
    const t = frame % 54;
    const nod = pulse(t, 4, 19, 25, 44);
    const angle = .117 * nod;
    bend(tail, (_, y) => Math.max(0, y) * Math.sin(t * Math.PI / 27) * .14);
    paint(ox);
    for (const piece of [far, head, horn]) tilt(piece, -3, -2, angle, 0, Math.round(2 * nod));
    return canvas;
  };
})();
return waterbuffalo_16bit;
},
function(){
const proboscismonkey_16bit = (() => {
  // テングザル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", P: "#db6247", H: "#783b28",
    J: "#96391e", O: "#cb5123", T: "#ef8c43", I: "#ffda94",
    F: "#fff2cf", s: "#fa9667", t: "#ffc399", w: "#e1b588"
  };

  const tail = { x: -27, y: 0, rows: [
    ".......KKKKKKK..............",
    "......KJJJJJJJK.............",
    ".....KJJwwwwwJJK............",
    "....KJJwwwwwwwJJK...........",
    "...KJJwwwwwwwwwJJK..........",
    "...KJwwwwwwwwwwwJK..........",
    "..KJJwwwwwwwwwwwJK..........",
    ".KJJwwwwwJJJwwwJJK..........",
    ".KJwwwwwJJKJJwJJK...........",
    "KJJwwwwwJK.KJJJK............",
    "KJwwwwwJJK..KKK.............",
    "KJwwwwwJK.............KKK...",
    "KJwwwwwJJK...........KJJJK..",
    "KJJwwwwwJK.........KKJJwJJK.",
    ".KJwwwwwJJK.......KJJJwwwJJK",
    ".KJwwwwwwJJKKKKKKKJJwwwwwwJK",
    ".KJJwwwwwwJJJJJJJJJwwwwwwJJK",
    "..KJJwwwwwwwwwwwwwwwwwwwJJK.",
    "...KJJwwwwwwwwwwwwwwwwwJJK..",
    "....KJJwwwwwwwwwwwwwwwJJK...",
    ".....KJJJwwwwwwwwwwwJJJK....",
    "......KKJJwwwwwwwwwJJKK.....",
    "........KJJJJJJJJJJJK.......",
    ".........KKKKKKKKKKK........"
  ] };

  const legs = { x: -16, y: 1, rows: [
    "..........KKKKKKK.......................",
    ".......KKKKKKKKKKKKK....................",
    ".....KKKKKKHHHHHKKKKKK..................",
    "....KKKKHHHHHHHHHHHKKKK.................",
    "...KKKHHHHHHHHHHHHHHHKKK................",
    "..KKKHHHOOOOOHHHHHHHHHKKK...............",
    ".KKKHHOOTTTOOOOHHHHHHHHKKK..............",
    ".KKHHTTTTTTTTTOOHHHHHHHHKK..............",
    ".KKHTTTTTTTTTTTOOHHHHHHHKK..............",
    "KKKOTTTTTTTTTTTOOOHHHHHHKKK.............",
    "KKHTTTTTTTTTTTTTOOHHHHHHHKK.............",
    "KKOTTTTTTTTTTTTTOOOHHHHHHKK.KKKKKKKK....",
    "KKOTTTTTTTTTTTTTOOOHHHHHHKKKKKKKKKKKK...",
    "KKOOTTTTTTTTTTTOOOOHHHHHKKKKKJJJJJJKKK..",
    "KKKOTTTTTTTTTTTOOOHHHHHHKKKKJJTTTTTTKKK.",
    ".KKOOTTTTTTTTTOOOOHHHHHHKKKJJTTTTTTTTKKK",
    ".KKKOOOOTTTJJJIIIIIIIJHKKKJJTTTTTTHTTTKK",
    "..KKKOOOOOJJJIIIIIIIIIJKKKJJJTTTTTHTTJKK",
    "...KKKOOOJJJIIIIIIIIIIIJKKJJJJTHTTHTJJKK",
    "....KKKKOJJJJIIIHTTHTIJJKKKJJJTHTTHJJKKK",
    ".....KKKKKJJJJIIHTTHTJJKKKKKJJJJJJJJKKK.",
    ".......KKKKJJJJJJJJJJJKKK.KKKJJJJJJKKK..",
    ".........KKKKKKKKKKKKKKK...KKKKKKKKKK...",
    "..........KKKKKKKKKKKKK.....KKKKKKKK...."
  ] };

  const body = { x: -10, y: -9, rows: [
    "............KKKKK.............",
    ".........KKKJJJJJKKK..........",
    ".......KKJJJJOOOOOJJKK........",
    "......KJJJJOOOOOOOOOJJK.......",
    ".....KJJJOOOOOOOOOOOOOJK......",
    "...KKJJJOOOOOOOOOOOOOOOJK.....",
    "..KOJJJOOOOOOOOOOIIFFFOOJK....",
    "..KOTTTTOOOOOOIIIFFFFFFFJK....",
    "..KOTTTTOOOOOIIIFFFFFFFFFJK...",
    ".KHOTTTTOOOOIIIFFFFFFFFFFFJK..",
    ".KHOTTTTOOOIIIIFFFFFFFFFFFJK..",
    ".KHTTTTOOOOIIIFFFFFFFFFFHFFK..",
    ".KOTTTTOOOIIIIFFFFFFFFFFHHFK..",
    "KJOTTTTOOOIIIIFFFFFFFFFFHHFJK.",
    "KJOTTTTOOHIIIFFFFFFFFFFFHHHFK.",
    "KHOOTTTOOHIIIFFFFFFFFFFFHHHFK.",
    "KHOOTTTOOHIIIFFFFFFFFFFFHHHHK.",
    "KHHOOTTOOHIIIFFFFFFFFFFFHHHHK.",
    ".KHOOTTOOOIIIFFFFFFFFFFFHHHHHK",
    ".KHHOOTOOOHIIIFFFFFFFFFFHHHHHK",
    ".KJHHOOOOOOHHHFFFFFFFFFFHHHHHK",
    ".KJHHOOOOOOOHTTTFFFFFFFFTTTTHK",
    "..KJHHOOOOOHTTTTTHFFFFIHTTTTK.",
    "...KHHHHHOHTTTTHTTHFIIIHTTTTK.",
    "...KJHHHHHHHTTTHTHHIIIHHHHHHK.",
    "....KJJHHHHHHTTHHHHIIFFFIKKK..",
    ".....KJJJOOHHHHHHHIFFFIIK.....",
    "......KJJJJOOHHHIIIIIIIK......",
    ".......KKJJJJOOOOIIIKKK.......",
    ".........KKKJJJJJKKK..........",
    "............KKKKK............."
  ] };

  const face = { x: -12, y: -25, rows: [
    "..............KKKKKKK.............",
    "...........KKKOOOOOJHKKK..........",
    "........KKKTTTTTOOOOOOJHKK........",
    ".......KTTTTTIIITTTOOOOOJHKK......",
    "......KTTTIIIIIITTTTOOOOOJHHK.....",
    ".....KTTTTIIIITTTTTTTOOOOOJJHK....",
    ".....KTTTTTTTTTTTTTHHHHHOOOJHHK...",
    ".....KTTTTTTTTTTHHHHHHHHHHHJJHHK..",
    "....KJOTTTTTTTTHHHHHsssssHHHJJHK..",
    "...KKJJJTTTTTTHHHsssssssssssHJHHK.",
    "..KJJJJJJJOTTHHHsssssssssssssHHHK.",
    ".KJJPPPJJJJOHHssssHHHHsssssHHHHHK.",
    ".KJPPPPPJJJOHHsHHHHHHHsssssHHHHHHK",
    ".KJPPJPPJJJOHssHHHHsssssssssssssHK",
    "KJPPJJJPPJJHHsssssssssssssssssssHK",
    "KJPJJJJJPJJHsstssssssssssssssssssK",
    "KJPPJJJPPJJHsstssssssssssssssssssK",
    ".KJPPJPPJJJOstttssssssssssssssstsK",
    ".KJPPPPPJJJIHtttttssssssssssstttK.",
    ".KJJPPPJJJJIHtPPPPtttsssssttttttK.",
    "..KJJJJJJJIIIHPPPPtttttttttttttK..",
    "...KKJJJIIIIIItttttttttttttttttK..",
    ".....KIIIIIIIIItttttttttttttttK...",
    ".....KIIIIIIIIIIHtttttttttttHK....",
    ".....KIIIIIIIIIIIIIHtttttIHHK.....",
    ".....KIIIIIIIIIIIIIIIHHHHHHHK.....",
    ".....KIIKKIIIIIIIIIIIIIIIIIK......",
    "......KK.KIIIKIIIIIIIIIIIKK.......",
    "..........KIK.KIIIIIIIKKK.........",
    "...........K...KKIIKKK............",
    ".................KK..............."
  ] };

  const eyes = { x: 5, y: -11, rows: [
    ".KK.........KK.",
    "KWWK.......KWWK",
    "KWWK.......KWWK",
    "KKKK.......KKKK",
    "KJJK.......KJJK",
    ".KK.........KK."
  ] };

  const closed = { x: 5, y: -9, rows: [
    "KKKK.......KKKK",
    "KKKK.......KKKK"
  ] };

  const nose = { x: 8, y: -11, rows: [
    "...HHHH.......",
    "..HssssK......",
    "..HsssssK.....",
    "..HsssssK.....",
    "..HstttssK....",
    ".HstttttsK....",
    ".HtFFFtttsK...",
    "HttFFFttttsK..",
    "HtttttttttsPK.",
    "HtttttttttssK.",
    "HstttttttsssPK",
    "HsstttttssssPK",
    ".HsstttsssJPPK",
    ".HssJJssssJPK.",
    "..HsJJssssPPK.",
    "...HPsssPPPK..",
    "....HHPPPKK...",
    "......HKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const breath = pulse(t, 0, 18, 23, 43);
    const up = Math.round(2 * breath);
    paint(tail);
    paint(legs);
    stretch(body, 4, 16, 1 + .05 * breath, 1 + .08 * breath);
    paint(face, 0, -up);
    paint(t >= 18 && t <= 20 ? closed : eyes, 0, -up);
    tilt(nose, 12, -9, .13 * Math.sin(t * Math.PI / 12), 0, -up);
    return canvas;
  };
})();
return proboscismonkey_16bit;
},
function(){
const mandarinduck_16bit = (() => {
  // オシドリ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", C: "#dfeefa", W: "#fffef6",
    M: "#7a1536", R: "#f33743", P: "#ff7f7d", H: "#783b28",
    J: "#952f1b", O: "#dc5220", T: "#ff9c3d", G: "#ffb533",
    Y: "#ffe673", I: "#ffda94", F: "#fff2cf", V: "#17382e",
    Q: "#173649", Z: "#127763", X: "#52cd86"
  };

  const feet = { x: -12, y: 5, rows: [
    ".................KKK.......",
    "..KKK...........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KJJJK..........KJJJK......",
    ".KOOOOK........KOOOOOK.....",
    ".KOOOOOKK......KOOOOOOK....",
    ".KOOOOOOOK.....KOOGGGGOK...",
    ".KOGGGGGOOK....KOOGGGGOOK..",
    "KOOGGGGGOOOK...KOOOOOJOOOK.",
    "KOOOOOJJOOOK...KOOOOOJOOOOK",
    "KOOOOOJJOOOOK...KKKKKKKKKK.",
    ".KKKKKKKKKKK..............."
  ] };

  const body = { x: -26, y: -8, rows: [
    ".....................KKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK...........",
    "..............KKKKKKKKDDDDDDDKKKKKKKK........",
    ".KKKK.......KKKKKKDDDDDDDDDDDDDDDKKKKKK......",
    "KKKKKKK....KKKKDDDDQQQQQDDDDDDDDDDDDKKKK.....",
    "KKQQKKKKK.KKKDDQQZZZZZQQQQQQDDDDDDDDDDKKK....",
    "KKKQQQKKKKKKDQZZZZZZZZZDDDDDDDDDDDDDDDDKKK...",
    ".KKQQQQQKKKDZZZZZZZZZZZZDDDDDDDDDDDDDDDDKKK..",
    ".KKKZQQQQQDZZZZZZZZZZZZZZDDDDDDDDDDDDDDDDKKK.",
    "..KKQZZQQDZZZZZZZZZZZZZWWZDDWWDDDDDDDDDDDDKK.",
    "..KKKQZZZDZZZZZZIIIIZZZWWWZZWWWDDDDCDDDDDDKK.",
    "..KKKQQZZZZZIIIIIIIIIIIIWWWZZWWDDDDDCDDDDDKKK",
    ".KKKKKQQDIIIIIIIIIIOOOOOOWWIIWWWDDDDCCDDDDDKK",
    ".KKQQQQQDZIIIOOOOOOOOOOOOWWWIIWWWDDDCCDDDDDKK",
    ".KKKQQQQDDOOOOOOOOOOOOOOOOWWWIDWWDDCCCCDDDDKK",
    "..KKKKQQQDZZOTTTTTTTTTOOOOOWWWDWWWDWCCCDDDKKK",
    "...KKKKKQDCZZTTTTTTTTTOOOOOOWWIDWWDWWCCDDDKK.",
    ".....KKKKDDCZZZZIOOOOOOOOOOOWWWDDDWWWCDDDDKK.",
    ".......KKKDCCQZZZIIIOOOOOIIIIWWDDDWWWCDDDKKK.",
    "........KKKDCCCQQZZIIIIIIQQQWWWDDWWWCDDDKKK..",
    ".........KKKDCCCWWWQQQQQWWWWWWWDWWWCDDDKKK...",
    "..........KKKDDCCWWWWWWWWWWWWWWWWWDDDDKKK....",
    "...........KKKKDDCCWWWWWWWWWWWWWDDDDKKKK.....",
    "............KKKKKKDDDCCWWWWWDDDDDKKKKKK......",
    "..............KKKKKKKKDDDDDDDKKKKKKKK........",
    ".................KKKKKKKKKKKKKKKKK...........",
    ".....................KKKKKKKKK..............."
  ] };

  const sail = { x: -20, y: -15, rows: [
    ".KK..............",
    "KHHKKK...........",
    "KHHHHHKK.........",
    "KHOOHHHHK........",
    "KHOGOOHHHKK......",
    ".KOGYGOOHHHK.....",
    ".KHOGYYGOHHHK....",
    ".KHOGGYYYOHHHK...",
    ".KHOGGYYYYOHHK...",
    ".KHOGGGYYYGOHHK..",
    ".KHOOGGGGYYOOHK..",
    ".KHOOGJGGGGGOHK..",
    "..KHOOGJGGGGOOHK.",
    "..KHOOGJGGGOOOHK.",
    "..KHOOOGJGGOOOOK.",
    "..KHHOOGGJGOOOOHK",
    "...KHHOOGJGOOOHHK",
    "....KHHOGGJOOHHK.",
    ".....KHHOGOOOHHK.",
    "......KHHOOOHHK..",
    ".......KKHOHHK...",
    ".........KHHHK...",
    "..........KHK....",
    "...........K....."
  ] };

  const head = { x: -9, y: -23, rows: [
    "..............KKKKKKK...............",
    "...........KKKQQZZZZZKKK............",
    "..........KQQZZXXXXXZZZZK...........",
    "........KKQQZZZXXXXJJJZZZK..........",
    ".......KQQQZZZZZZZZJJJJJJZK.........",
    "......KQQQZZZZZZZZJJJJJJJJJK........",
    "......KQQQZZZZZZJJWJJJJJJJJJK.......",
    ".....KQQVZZZZZJJWWWWWWWWWJJJJK......",
    "....KKVVZZZZZWWWWWWWWGGGWWWJJK......",
    "...KVVZZZZZWWWWWWWWWGKKKKWWWWK......",
    "...KVZZZZZWWWWWWWWWGKKKWWKWWWK......",
    "..KVVZZZZWWWWWWWWWGGKKKWWKGMMKK.....",
    "..KVZZZWWWWWWWWWWWGGKKKKKKGRMMMK....",
    ".KVVZZWWWWWWWWWWWWGGKKKKKKMPPPMMK...",
    ".KVVVWWWWWWWJJJJOOWGKJJJJKMPPPRMMK..",
    "KVVVVVVVVVVJJJOOOOTTGKKKKMMRRRRRRK..",
    "KVVVVVKQVVVJOOOOTTTTOGGGWMMRRRRRFFK.",
    ".KKKKKKVVVVOOOOTTTTHOOOWOJMMMMMMFFMK",
    ".....KVVVOOOOTTTTHHOOGOOOJJMMMMKKKK.",
    "....KVVVOOOOTTTTHOOGGOOOOJJJDKK.....",
    "...KVVVVOOTTTTOHOOGOOOJOJJJJK.......",
    "....KKKOOTTTTHHOOGOOOJJJJJJDK.......",
    "......KOOTTOHOOGGOOJJJJJJDDK........",
    ".....KOOKKOOOOGOOOJJJJJDDDK.........",
    "......KK.KOOODOOODDDDDDDDK..........",
    "........KOOKKOOODDDDDDDKK...........",
    ".........KK.KOKKDDDDDKK.............",
    ".............K..KKKKK..............."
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
    const t = frame % 44;
    const nod = pulse(t, 4, 14, 17, 33);
    const fan = pulse(t, 9, 19, 23, 40);
    paint(feet);
    paint(body);
    tilt(sail, -9, 6, -.25 * fan);
    paint(head, -Math.round(3 * nod), Math.round(2 * nod));
    return canvas;
  };
})();
return mandarinduck_16bit;
},
function(){
const mackerel_16bit = (() => {
  // サバ　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#5c5b7a", S: "#8496b8", A: "#b7c7e0",
    C: "#dfeefa", W: "#fffef6", Y: "#ffe673", Q: "#153459",
    Z: "#087e86", X: "#39d7b8"
  };

  const caudal = { x: -26, y: -10, rows: [
    ".K...........",
    "KQK..........",
    "KQQKK........",
    ".KQQQK.......",
    ".KQZQQK......",
    ".KQQZQQK.....",
    "..KQZZQQKK...",
    "..KQQXZZQQK..",
    "...KQZXZZQQK.",
    "...KQQXXXZQQK",
    "....KQQXXXZQK",
    "....KQQXXZQQK",
    "...KQQXXZQQQK",
    "...KQZXZQQQK.",
    "..KQQXQQQKK..",
    "..KQXQQQK....",
    ".KQZQQQK.....",
    ".KQQQKK......",
    "KQQQK........",
    "KQKK.........",
    ".K..........."
  ] };

  const fish = { x: -21, y: -15, rows: [
    ".................KKK............................",
    "................KKKKKK..........................",
    "................KKQKKKKK........................",
    "...............KKKQQQKKKK.......................",
    "...............KKQQZZQQKKKKKKKKKK...............",
    "...............KKQQZZZQQKKKKKKKKKKKKK...........",
    ".............KKKKQQQZZZQQQQQQQQQKKKKKKK.........",
    "...........KKKKKQQQQQZZQQQQZZZZZZQQQKKKK........",
    ".........KKKKKQZQQQQQQZQZZZQZZZZZZZQQQKKK.......",
    ".......KKKKKQZZZZZZZQQZZQQZZQQZZZZZYYYQKKK......",
    ".....KKKKKQZZZZQXXXXXQXXXQXXXQZZZZYKKKKQKKKK....",
    "...KKKKKQZZZZZXXQQXXQXXXQXXXQXZZZYKKKWWKQKKKK...",
    ".KKKKKQQZZZQQXXXQXXXQXXXQXXXQXXZYYKKKWWKYZQKKK..",
    "KKKKQQZZZZZXQQXXXQXXXQXXXQXXXQXXYYKKKKKKYZZQKKK.",
    "KKQQZZZZZXXXXXQXXXQXXWWWXXQXXXQXYYKKKKKKYZZZQKKK",
    "KKQZZZZZXXXXXXXXXXXXXZZZZZQQQZZZZYKZZZZKCCAAQQKK",
    "KKQQQACCCCZZZZWWWWZZZZQQQSSQCCCCWWYKKKKCCCCQQQKK",
    "KKQQQQQACCCCCCCCCCCCCQSSSQQWWWWWWWWYYYCCQQQAQKKK",
    "KKKKQQQQAACCCCCCWWWQQQQQQQWWWWWWWWWWWCCCCAQQQKK.",
    ".KKKKKKQQQAAACCCCCQQQQQQQWWWWWWWWWWCCCCAAQQKKKK.",
    "...KKKKKKKQAAAAACQQQQWWWWWWWWWWWCCCCCAAQQKKKKK..",
    "......KKKKKKQQQAAACCCCCWWWWCCCCCAAAAAQQKKKKK....",
    ".........KKKQQQSSQAAACCCCCAAAAAAAQQQQKKKKK......",
    ".........KKKQSSSSSSQQAAAAAAQQQQQQKKKKKKK........",
    "........KKKQSSSSQKKKKKQQQQQQQKKKKKKKKK..........",
    "........KKQQQKKKKKKKKKKKKKKKKKKKKK..............",
    "........KKKKKKKKKK...KKKKKKKKK..................",
    ".........KKKKK.................................."
  ] };

  const gill = { x: 8, y: -3, rows: [
    ".QQ..",
    ".QQ..",
    ".QQ..",
    "QQS..",
    "QQS..",
    "QQS..",
    "BQSCC",
    ".B.CC",
    "..B..",
    "...B."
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
    const t = frame % 24;
    const stroke = Math.sin(t * Math.PI / 6);
    const drift = Math.round(Math.sin(t * Math.PI / 12));
    tilt(caudal, -16, 0, stroke * .27, drift, -drift);
    paint(fish, drift, -drift);
    paint(gill, drift - Math.round(2 * pulse(t, 1, 7, 10, 19)), -drift);
    return canvas;
  };
})();
return mackerel_16bit;
},
function(){
const angelfish_16bit = (() => {
  // エンゼルフィッシュ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 62;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#2a243f", B: "#52516b", S: "#8496b8",
    A: "#b7c7e0", C: "#dfeefa", W: "#fffef6", O: "#cb7130",
    G: "#ffb735", Q: "#333459"
  };

  const tail = { x: -21, y: -10, rows: [
    "..K..........",
    ".KBK.........",
    ".KBBK........",
    ".KBBBK.......",
    "..KBABK......",
    "..KBAABK.....",
    "..KBAAABK....",
    "..KBACAAAK...",
    "..KBBACCAAK..",
    "..KBBAAACCAK.",
    "..KBBAAAAAAAK",
    "..KBBAAAACAK.",
    "..KBBAACCAK..",
    "..KBACCAAK...",
    "..KBCAAAK....",
    "..KBAABK.....",
    ".KBAAKK......",
    ".KBAK........",
    "KBBK.........",
    "KBK..........",
    ".K..........."
  ] };

  const fin = { x: -12, y: -25, rows: [
    ".K....................",
    "KDK...................",
    "KDDK..................",
    "KDGDK.................",
    ".KAGDK................",
    ".KAAGDKK..............",
    ".KDAGGDDK.............",
    ".KDAAGGDDK............",
    ".KDAAAGGDDKK..........",
    "..KDBAAGGDDDK.........",
    "..KDABAAGGDDDKK.......",
    "..KDABBBGGGADDDK......",
    "..KDAABBBGGGGDDDK.....",
    "..KDDAABBBGGGGDDDK....",
    "..KDDAABBBBGGGGDDK....",
    "...KDAAABBBBGGGGDDK...",
    "...KDDAABBBBBGGGGDDK..",
    "...KDDAAABBBBBAGGDDDK.",
    "...KDAAAAAAABBBAGGDDK.",
    "..KDDAAAAAAAAAAAAGDDDK",
    "..KDAAAAAAAAAAAAAADKK.",
    ".KDAAAAAAAAAAAAKKKK...",
    ".KDAAAAAAADKKKK.......",
    "KDAAADDKKKK...........",
    "KDDKKKK...............",
    ".KK...................",
    "..KKK.................",
    ".KDDDKKKKKK...........",
    ".KDDDDDDDDDKKKKKK.....",
    "..KDAAAADDDDDDDDDKKK..",
    "..KDBBAAAAAAAADDDDDDK.",
    "...KBBBBAAAAAAAAAADK..",
    "...KDBBBBBAAAAAAADDK..",
    "....KBBBBBBBAAAADDK...",
    "....KBBBBBBAAAADDDK...",
    ".....KBBBBBAAADDDK....",
    ".....KBBBBAAADDDK.....",
    ".....KBBBAAADDDK......",
    ".....KABBAADDDK.......",
    ".....KABAADDDK........",
    "....KDAAADDDK.........",
    "....KDAAADDK..........",
    "....KDAADDDK..........",
    "....KDAADDK...........",
    "....KAADDK............",
    "....KAADK.............",
    "...KDADK..............",
    "...KDDK...............",
    "...KDK................",
    "....K................."
  ] };

  const feelers = { x: 0, y: 6, rows: [
    "..........CQ",
    ".......CD.CQ",
    ".......CD.CQ",
    ".......CD.CQ",
    "......CDD.CQ",
    "......CD..CQ",
    "......CD..CQ",
    "......CD..CQ",
    ".....CDD..CQ",
    ".....CD...CQ",
    "....CDD..CQQ",
    "....CD...CQ.",
    "...CDD..CQQ.",
    "...CD...CQ..",
    "..CDD..CQQ..",
    ".CDD...CQ...",
    ".CD...CQQ...",
    "CDD...QQ....",
    "DD.........."
  ] };

  const fish = { x: -15, y: -13, rows: [
    "...............KKKK................",
    ".............KKDBBBKK..............",
    "...........KKDDDBBBBBKK............",
    ".........KKDDBDDAAAADBBKK..........",
    "........KBBDBBDDCCCCDDDBBKK........",
    ".......KDBADBBDDCCCCDBBDGBBK.......",
    "......KDDDCDBBDDCWWWDBBDGGGBK......",
    ".....KBDDDCDBBDDWWWWDBBBDOOOBK.....",
    "....KBDDDDCDBBDDWWWWDDBBKKKKOGK....",
    "....KDDDDDWDBBDDWWWWDDBKKKWWKOGK...",
    "...KBDDDDDWDBBDDWWWWDDOKKKWWKOOGK..",
    "..KBADDDDDWDBBDDWWWWDDOKKKKKKOOGK..",
    ".KBAADDDDDWDDBBDDWWWDDOKKKKKKOOGGK.",
    "KBAACDDDDWWWDBBDDWWSSDDKSSSSKOCCBBK",
    ".KBAADDDDWWWDBBDSSCSSDDDKKKKOCCCAK.",
    "..KBADDDDWWWDBBSCCSSWDDDDOOOCCCDDDK",
    "...KBDDDDCCWDBBSSSSSWDDDDDCCCAABKK.",
    "....KBDDDCCCDBSSSSSCCDDDDDCAAABK...",
    ".....KBBDACCDSSSDCCCCDDDDDAABBK....",
    "......KBBAACDBBDDCCCCDDDDDABBK.....",
    ".......KKBAADBBDDCAAADDDDBBKK......",
    ".........KBBDDDDDAAAADDDBKK........",
    "..........KBDDDDDBBBBDBKK..........",
    "...........KDDDBBBKKKKK............",
    "............KKKKKK................."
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
    const wave = Math.sin(t * Math.PI / 20);
    const y = -Math.round(wave);
    tilt(tail, -11, 0, .19 * Math.sin(t * Math.PI / 10), 0, y);
    bend(fin, (_, row) => .12 * Math.max(0, Math.abs(row) - 6) * wave, y);
    bend(feelers, (_, row) => .105 * (row - 7) * Math.sin(t * Math.PI / 20 + row / 9), y);
    paint(fish, 0, y);
    return canvas;
  };
})();
return angelfish_16bit;
},
function(){
const gurnard_16bit = (() => {
  // ホウボウ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", M: "#741e2c", R: "#ed4524",
    P: "#ff9265", H: "#783b28", J: "#a64e29", O: "#cf3617",
    T: "#e5964e", G: "#ffb735", Y: "#ffe673", I: "#ffda94",
    V: "#124135", N: "#167341", U: "#43b746", L: "#b1ed58",
    Q: "#102746", Z: "#098d9d", X: "#2dd1c5", c: "#198be8"
  };

  const fish = { x: -25, y: -15, rows: [
    "......................K.........K..................",
    ".....................KJK.......KJK...KK............",
    "...................KKJJJK......KJJKKKMMK...........",
    ".K................KJJJOJJKK.KKKJJJJMMMMMKK.........",
    "KMK..............KJJOOOOOJJKMMMJJJJJRRRYYYK........",
    "KMMK...........KKJOOOOOOOOOJRTTTTTTJJRKKKKYK.......",
    "KMRMKK........KJJOOOOOJJJJJJJTTTTIIIRKKKWWKYK......",
    "KMPPRMK.....KKJJJJJJRRPPPPPPPJPRRIIIYKKKWWKYYK.....",
    "KMPPRRMK..KKMMMRPPPPPPPPPPIIIRMMMRRRYKKKKKKYYK.....",
    "KMRRRRRRKKMPPPPIIIIIPPRRRPIIIRMMMRRRYKKKKKKYYMK....",
    "KMMMMMRRRPGGGGPIIIIIPPRRRRRRRRRRRRRMPKJJJJKYRMMK...",
    "KMRRRRRRRRRRRRRPPPPPPPPRRRRRRRRRRRPMPPKKKKYPPPMMK..",
    "KMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMPPPPYYYPPPPPMMK.",
    "KMMMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRRPPPPPPPPPPPPPHHMK",
    ".KKKKMMMMMMMMMRRRRRRRRRRRRRRRRRRRRPPPPPPPPIIHHHPMK.",
    ".....KKKKKMMMMMMMMRRRRRRRRRRRRRRRRPPIIIIIIIIIIPPMK.",
    "..........KKKMMMMMMMMMMMMMMMRRRRRRPPPIIIIIIIIPMMK..",
    ".............KKKMMMMMMMMMMMMMMMMMMMMMIIIIIIIMMKK...",
    "................KKKMMMMMMMMMMMMMMMMMMMMMMMKKKK.....",
    "...................KKKMMMMMMMMMMKKKKKKKKKK.........",
    "......................KKKKKKKKKK..................."
  ] };

  const rays = { x: 2, y: 2, rows: [
    "..KK.KK.KK.....",
    ".KPHKTHKPHK....",
    ".KPHKTHKHPHK...",
    ".KPHKTHKKPHK...",
    ".KPHKHTHKHPHK..",
    ".KPHKKTHKKPHK..",
    ".KPHKKTHKKHPHK.",
    "KPHHKKTHK.KPHK.",
    "KPHK.KTHK.KHPHK",
    "KPHK.KHTHK.KPHK",
    "KPHK..KTHK.KHHK",
    "KPHK..KTHK..KK.",
    "KPHK..KHHK.....",
    "KHHK...KK......",
    ".KK............"
  ] };

  const fan = { x: -22, y: -5, rows: [
    "........................KKKKKKK.",
    "...............KKKKKKKKKQQQQQQQK",
    "............KKKQQQQQQQQQcccVNNQK",
    ".........KKKQQQQcccccccVNNNNNcQK",
    "......KKKQQQQccccccVVNNNNNNNNQK.",
    "...KKKQQQQcccccVVVNNNNZNLLLUcQK.",
    ".KKQQQQcccccVVNNNNNNZZUZUUUUcQK.",
    "KQQQccccXVVVNNNNUUZZUUUZUUNccQK.",
    "KQcccXVVVVVVNUUUZZUUUNZUUNVcQK..",
    ".KcXVVVVQVVNNUZZUNNNNNZNNNccQK..",
    ".KQcXVVXXQVNZZNNNNNNNZNNNcccQK..",
    ".KQcXVQXXQQZNNNNNNNQUZNNVccQQK..",
    ".KQccXVQQQNNNQNNNNXXQNNNcccQK...",
    "..KQcXXVQVNNXXQNNQXXQQNVccQQK...",
    "..KQccXVVVVQXXQQUNQQQVVccQQK....",
    "...KQcXXVVVVQQQNNNNQVVXccQK.....",
    "...KQQcXXVVVVQVNNVVVXXccQK......",
    "....KQccXXXVVVVVVVXXcccKK.......",
    "....KQQcccXXXVVVXXXcccK.........",
    ".....KQQcccXXXXXXcccQK..........",
    "......KKQQccccccccQKK...........",
    "........KKQQQcccQKK.............",
    "..........KKQQQKK...............",
    "............KKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 30, 1, 1);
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
    const t = frame % 48;
    const flare = pulse(t, 1, 17, 23, 44);
    const y = Math.round(1.5 * Math.sin(t * Math.PI / 24));
    bend(rays, (_, r) => flare * (r - 2) * .22, y);
    paint(fish, 0, y);
    stretch(fan, 8, -3, .9 + .1 * flare, .61 + .39 * flare, 0, y);
    return canvas;
  };
})();
return gurnard_16bit;
},
function(){
const moray_16bit = (() => {
  // ウツボ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", M: "#7a1536", j: "#462332",
    H: "#77401c", J: "#975020", O: "#cd702f", T: "#dd8622",
    G: "#f5b138", Y: "#fff393", I: "#ffe991"
  };

  const body = { x: -25, y: -15, rows: [
    "..............................KKKK........",
    "..........................KKKKHHHHK.......",
    ".........................KHHHHHHHHHK......",
    "........................KHHHOOOOOOOOK.....",
    "........................KHHOOOOOOOOOOK....",
    ".......................KHHHOOOOOOGOOOK....",
    ".......................KHHOOOOOGjjjOOOK...",
    "......................KHTHOOOGGGjjHOOOHK..",
    "......................KHTOOGGGGGjjjGOOOK..",
    ".........KKK..........KHTOGGGGGGGGGGGOOHK.",
    ".......KKHHHKKKK......KHTOGGGGGGGGGGGGOOHK",
    ".....KKHHHOOOHHHK.....KHTOGYjjjGGGGGGGOIHK",
    "....KHHHOOOOOOOHHK....KHTOGYjjHGGGGGGGGIHK",
    "...KHHOOOOYYYYOOOHK...KHOOOYjjjGGGGGGGIIHK",
    "...KHOGGjjjYYYGOOOHK..KHOOOYYGGGGGGGGGIIHK",
    "..KHHGGGjjjGGGGGGOHHK.KTHOOYYGGGjjjGGIIIHK",
    "..KHOGGGjjjGGjjjGGOHHKKTHOOGGGGGjjHGGIIIHK",
    ".KHHGGGHOOGGGjjjGGOHHKKHTOOGGGGGjjjGIIIIHK",
    ".KHGGHHHHHOOGjjjGGGOHHKHTOOGGGGGGGGGIIIIHK",
    "KHHHHKKHHHHOIOGGGGGOHHHHHOOGGGGGGGGIIIIIHK",
    "KHHKK..KKHHOOIGGGGGGOOOOOOGGGjjjGGGIIIIHHK",
    ".KK......KKHOIIjjjGGOOOOOOGGGjjHGGIIIIIHK.",
    "..........KHHOIjjHGGGGOOOGGGGjjjGGIIIIHHK.",
    "...........KHHIjjjGGGGGGjjjGGGGGGIIIIIHK..",
    "...........KHHOIIGGGGGGGjjHGGGGGGIIIIHHK..",
    "............KHHIIIGjjjGGjjjGjjjGIIIIIHK...",
    "............KHHOIIIjjHGGGGGGjjHIIIIIHHK...",
    ".............KHHIIIjjjGGGGIIjjjIIIIHHK....",
    "..............KHOIIIIIIIIIIIIIIIIIHHK.....",
    "...............KHOIIIIIIIIIIIIIIOHHK......",
    "...............KHHOIIIIIIIIIIIIHHHK.......",
    "................KHHHIIIIIIIIIIHHHK........",
    ".................KHHHHOIIIIIHHHKK.........",
    "..................KKKKHHHHHHKKK...........",
    "......................KKKKKK.............."
  ] };

  const throat = { x: 8, y: -6, rows: [
    ".......KKKKKKK",
    "KKKKKKKKMMMMMK",
    ".KMMMMMMMMMMKK",
    "..KMMMMMMMMMK.",
    "...KMMMMMMMKK.",
    ".....KKKKK...."
  ] };

  const jaw = { x: 7, y: -9, rows: [
    "......K.....K....",
    ".....KWK...KWK...",
    ".....KWK.KKWWKKK.",
    ".KKKKWWWKHHWWHHHK",
    "KHHHHWWWHIWWWIIHK",
    "KHIIIIIIIIIIIIIHK",
    "KHIIIIIIIIIIIIHK.",
    ".KIIIIIIIIIHHHHK.",
    ".KIIIHHHHHHHKKK..",
    ".KHHHHKKKKKK.....",
    "..KKKK..........."
  ] };

  const snout = { x: 0, y: -18, rows: [
    "........KKKKK.............",
    "......KKHHHHHKKKK.........",
    "....KKHTTTTHHHHHHK........",
    "...KHHTGGGGKKKKTHHKK......",
    "..KHHTHGGGKKKWWKTTHHK.....",
    "..KHTHHHGGKKKWWKGTTHHK....",
    ".KHTHHHHHGKKKKKKGGTTHHK...",
    "KHTTTHHHGGKKKKKKGGGGTTHK..",
    "KHTTTGHGGGKJJJJKGGGGjjTHK.",
    "KHTTTTTTTTTKKKKTTTTTjjTTK.",
    "KHTTTHHHTTTTHHHHHHTTTTTTHK",
    "KHTTTHHHTHHHHWWWWHHWWWHHK.",
    "KHHHHHHHHHHHHWWWKKHHWWHK..",
    ".KKKKHHHHHHKKKWWK.KKWKK...",
    ".....KKKKKK..KWK....K.....",
    "..............K..........."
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
    const gape = pulse(t, 4, 15, 18, 33);
    const wave = Math.sin(t * Math.PI / 22);
    bend(body, (_, y) => y < 0 ? -y * wave / 9 : Math.sin(y / 6) * wave);
    if (gape > .2) stretch(throat, 10, -6, 1, 1 + .72 * gape);
    tilt(jaw, 9, -4, .08 + .52 * gape);
    paint(snout);
    return canvas;
  };
})();
return moray_16bit;
},
function(){
const newt_16bit = (() => {
  // イモリ　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#292138", B: "#46445b", S: "#747587",
    W: "#fffef6", M: "#7a1536", R: "#ff5122", P: "#ff7f7d",
    H: "#783b28", J: "#a64e29", G: "#ffb735"
  };

  const tail = { x: -26, y: -16, rows: [
    ".........KKKK..........",
    ".......KKDDDDKK........",
    "...KKKKDDDDBDDDKK......",
    "..KDDDDDDBBDBBDDDK.....",
    "..KDBDDDBDDDDDBDDK.....",
    ".KDDDDBBDKKKKDDDDK.....",
    ".KDDDBDDK....KKKK......",
    "KDDDDDDDK..............",
    "KDDDDDDDK..............",
    "KDDDDDDK...............",
    "KDDBBBDK...............",
    "KDDBBSDK...............",
    "KDDBBSBK...............",
    "KDDBBSBK...............",
    "KDDDBSBKK..............",
    ".KDDBBSBDK.............",
    ".KDDBBBSBBKK...........",
    ".KDDDBBBSBBDKKKKK......",
    ".KDDDDRBBSBBBBBDDKKKKK.",
    "..KDDDDRBBBBBBBBBBBBDDK",
    "...KKDDRRBBBBBBBBBBBDDK",
    ".....KDDDRRRDBBBBBBBDDK",
    "......KKDDDDRRDDDDDDDDK",
    "........KKKKKDDDDDDDDDK",
    ".............KKKKKKKKK."
  ] };

  const far = { x: -20, y: 2, rows: [
    ".............KKK...........................",
    "...........KKBBBK...........KKK............",
    "..........KBBBBBK..........KBBBK...........",
    ".........KBBBBBBK..........KBBBBK..........",
    ".......KKBBBBBBK...........KBBBBBK.........",
    "....KKKBBBBBBKK.............KBBBBBK........",
    ".KKKSSSBBBBBK................KBBBBBK.......",
    "KSSSKBBSSSBK..................KBBBBBK......",
    ".KKBBBSSSSK....................KBBBBBK.....",
    ".KBBSSSSSK......................KBBBBBKKKK.",
    ".KBSSSSKK........................KBSSSSSSSK",
    "..KSSKSK.........................KSSSSSSSSK",
    "...KKKSK.........................KSSSSSSKK.",
    "......K...........................KKSSSSK..",
    "....................................KKKK..."
  ] };

  const back = { x: -16, y: -4, rows: [
    "..........KKKKKKKKKKK..............",
    "......KKKKKKKKKKKKKKKKKKKK.........",
    "....KKKKKKKBBBBBDDDDKKKKKKKK.......",
    "...KKKKBBBBBBBBBBBBBDDDDDKKKKK.....",
    "..KKKBBBBBBSSSSSBBBBBBDDDDDKKKK....",
    ".KKKDBBBBBBSSSSSBBBBBBDDDDDDDKKK...",
    "KKKDBBBSSSSBBBBBBBBBBBBDDDDDDDKKK..",
    "KKDDDBBSSSSBBBBBBBBBBBDDDDDDDDDKK..",
    "KKDDDBBBBBBBBBBBBBBBBBDDDDDDDDDKKK.",
    "KKDDDDDBBBBBBBBBBBBBDDDDDDDDDDDRKKK",
    "KKDDDDDDDDDBBBBBDDDDDDDDDDDDDDRRRKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDRRRRKK",
    ".KKKMMDDDDDDDDDDDDDDDDDDDDDRRRRRRKK",
    "..KKKMMMDDHHHDDDDDDDDDDDDRRRRRRRKKK",
    "...KKKMMMMHHHRRRPPPRRRRRRRRRRRRKKK.",
    "....KKKMMMMMRRRRPPPRRRRRRRRRKKKKK..",
    ".....KKKKKMMRRRRRRRRRRRRMKKKKKKK...",
    "......KKKKKKKKMMMMMMMKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKK............."
  ] };

  const head = { x: 2, y: -9, rows: [
    "........KKKKKKK..........",
    ".....KKKSSSBGGGKK........",
    "...KKSSSSSGGGGGGGKKK.....",
    "..KBBSSSSGGKKKKKGGBBK....",
    ".KBBSSSSSGKKKKWWKGBBBK...",
    ".KBBBSSSGGKKKKWWKGGBBBK..",
    "KBBBBSSSGGKKKKKKKGGBBBBK.",
    "KBBBBBBBGGKKKKKKKGGBKKBK.",
    "KBBBBBBBBGKKKKKKKGBBKKBK.",
    ".KBBBBBBBGKJJJJJKGBBBBBBK",
    ".KBBBBBBBBGKKKKKGBBBBBBBK",
    ".KMBBBBBBPPPPGGBBBBBBBBBK",
    ".KMDDBBBBPPPPBBBBBBBBBBK.",
    "..KMDDDDBBBBBBBBKKKKKKK..",
    "..KMMDDDDDDDDDDDDDDDMK...",
    "..KMMRRDDDDDDDDDDDRRK....",
    "..KMMMRRRRDDDDDRRRRK.....",
    "..KMMMMRRRRRPPPRRKK......",
    "...KMMMMRRRRRRMKK........",
    "....KKMMMRRKKKK..........",
    "......KKKKK.............."
  ] };

  const legs = { x: -15, y: 3, rows: [
    "....KKKKK...........KKKKK.....",
    "...KKDDDKK.........KKDDDKK....",
    "...KDDDDDK.........KDDDDDK....",
    "..KKDBBDDK........KKDBBDDK....",
    "..KDBBBDDK........KDBBBDDK....",
    ".KKDBBDDDK.......KKDBBDDDK....",
    ".KDBBBDDKK.......KDBBBDDKK....",
    "KKBBBDDDK.......KKBBBDDDK.....",
    "KDBBDDDKK.......KDBBDDDKK.....",
    "KDDDDDDKK.......KDDDDDDKK.....",
    "KDDDDDDDKK......KDDDDDDDKK....",
    "KKDDDDKKKKKKBK..KKDDDDKKKKKKBK",
    ".KKDDDKSKKKBSB...KKDDDKSKKKBSB",
    "..KKDDKSKKBKBK....KKDDKSKKBKBK",
    "...KKDKKSKSB.......KKDKKSKSB..",
    "....KKDKBKBK........KKDKBKBK..",
    ".....KKBSB...........KKBSB....",
    ".......KBK.............KBK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 32, 1, 1);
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
    const t = frame % 44;
    const lift = pulse(t, 3, 13, 20, 34);
    bend(tail, (_, y) => Math.max(0, 3 - y) * .19 * Math.sin(t * Math.PI / 22 + y * .065));
    paint(far);
    paint(back);
    tilt(head, 6, 4, -.10 * lift);
    paint(legs);
    return canvas;
  };
})();
return newt_16bit;
},
function(){
const divingbeetle_16bit = (() => {
  // ゲンゴロウ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#5c5b7a", S: "#8496b8",
    W: "#fffef6", H: "#783b28", J: "#a64e29", T: "#e5964e",
    G: "#ffb735", Y: "#ffe673", V: "#0f3c36", L: "#b1ed58",
    Q: "#10313a", Z: "#186650", X: "#58ad80"
  };

  const paddles = { x: -19, y: -26, rows: [
    "..K.............",
    ".KBKK...........",
    ".KBKBKK.........",
    ".KBKBKBKK.......",
    ".KBQBKBKBKK.....",
    ".KQQBQBQBKBK....",
    "KQQZZZBQBQBQKK..",
    ".KQZZZZZBQBQQQK.",
    "..KKQZZZZZBQQQK.",
    "....KQQZZZZZQQQK",
    ".....KKQQZZZZZQK",
    ".......KKQQZZZQK",
    ".........KKKDSDK",
    "...........KDSDK",
    "..........KDDSDK",
    "..........KDDSDK",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDDK.",
    "...........KKK..",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "...........KKK..",
    "..........KDDDK.",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDSK.",
    "..........KDDSDK",
    "..........KDDSDK",
    "...........KDSDK",
    ".........KKKDSDK",
    ".......KKQQQQQQK",
    "......KQQQQZZZQK",
    "....KKQQQZZZZZQK",
    "..KKQQQZZZBZQQK.",
    ".KQQQZZZBZBQQQK.",
    "KQQZZZBZBQBQKK..",
    ".KQZBZBQBKBK....",
    ".KBQBDBKBKK.....",
    ".KBKBKBKK.......",
    ".KBKBKK.........",
    ".KBKK...........",
    "..K............."
  ] };

  const legs = { x: 2, y: -19, rows: [
    ".........KKKK...........",
    "......KKKDDDDK..........",
    "....KKDDDDDDDK..........",
    "...KDDDDDDDDDK..........",
    "...KDDDDDDDKK...........",
    "..KDDDDDKKK.KKKKKKKK....",
    "..KDDDDK...KDDDDDDDDK...",
    ".KDDDDK...KDDDDDDDDDK...",
    ".KDDDDK..KDDDDDDDDDDK...",
    "KDDDDK..KDDDDDKKKKKK....",
    "KDDDDK.KDDDDDK......KKK.",
    "KDDDK.KDDDDDK......KHHHK",
    ".KKK..KDDDDK.....KKHKKK.",
    "......KDDDK.....KHHK....",
    ".......KKK.....KHKK.....",
    "..............KHK.......",
    "...............K........",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "...............K........",
    "..............KHK.......",
    ".......KKK.....KHKK.....",
    "......KDDDK.....KHHK....",
    ".KKK..KDDDDK.....KKHKKK.",
    "KDDDK.KDDDDDK......KHHHK",
    "KDDDDK.KDDDDDK......KKK.",
    "KDDDDK..KDDDDDKKKKKK....",
    ".KDDDDK..KDDDDDDDDDDK...",
    ".KDDDDK...KDDDDDDDDDK...",
    "..KDDDDK...KDDDDDDDDK...",
    "..KDDDDDKKK.KKKKKKKK....",
    "...KDDDDDDDKK...........",
    "...KDDDDDDDDDK..........",
    "....KKDDDDDDDK..........",
    "......KKKDDDDK..........",
    ".........KKKK..........."
  ] };

  const beetle = { x: -20, y: -15, rows: [
    "................KKKKKKK....................",
    "............KKKKGGGGGGGKKKK................",
    "..........KKGGYYYYYYYGGGGGGKK..............",
    "........KKYYYYYVVVVVVVYYYGGGGKK............",
    ".......KYYYVVVQQQQQVVVVVVVYGGGGK...........",
    ".....KKYYVQQZZZZZQQQQQQVVVVVGGGGKK.........",
    "....KYYYXXXXXZZZZZZZZQQQQVVVVVVGGGKKK......",
    "...KYYXXWWWXXXXZZZZZZZQQQQVVZVVLGGGDDK.....",
    "..KYYXXXWWWXXXXXVVVZZZZQQQZZZZZVLGQQQDK....",
    "..KYQZXXXXXXXXXVVVVVVVZZQDZZZZZVVLQQQQDK...",
    ".KYYZZZZXXXXXVVVVVVVVVVVZVZZZZZVQQQXXQQDK..",
    ".KYQZZZZVVVVVVVVVVVVVVVVVZZZZZZQQQQXXQQQDK.",
    "KYYQZZZVVVVVVVVVVVVVVVVVVZZZZZZQQQQXXQQQDK.",
    "KYQQQZZVVVVVVVVVVVVVVVVVVZZZZZQQQQQQQQQQQK.",
    "KYQQQQZVVVVVVVVVVVVVVVVVVVZZZZQQQQQQQQQTTTK",
    "KYQQQQQZVVVVVVVVVVVVVVVVVVZZZZQQQQQQKKKTTTK",
    "KYKKKKKKKKKKKKKKKKKKKKKKVVZZZZQQQQQKKWWKQDK",
    "KGQQQZZZZZZZZZZZZZZZZZZZVVVVZVQQQQQKKWWKQK.",
    ".KYQQQQQQQXXXXXVVVVQQQQQQVVVVVVQQQQKKKKKDK.",
    ".KGQQZZZQQQQQQQQQQQQQQQQQVVVVVVQQQQKJJJKDK.",
    ".KGYQZZZZZQQQQQQQQQQQQQQQVVVVVVVQQQQKKKDK..",
    "..KGQQQVVZZZQQQQQQQQQQQQQDVVVVVVVGGQQQDK...",
    "...KGQQQQVVZZZQQQQQQQQQQQQVVVVVVVGGQQDK....",
    "...KGGVQQQQVVZZZQQQQQQQQQQVVVVVVGGGDDK.....",
    "....KGGGQQQQQZZZQQQQQQQQQVVVVVVGGGKKK......",
    ".....KKGGVQQQQQQQQQQQQQVVVVVGGGGKK.........",
    ".......KGGGVVVQQQQQVVVVVVVGGGGGK...........",
    "........KKGGGGGVVVVVVVGGGGGGGKK............",
    "..........KKGGGGGGGGGGGGGGGKK..............",
    "............KKKKGGGGGGGKKKK................",
    "................KKKKKKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 33, 1, 1);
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
    const t = frame % 36;
    const swim = pulse(t, 3, 12, 15, 31);
    const drift = Math.round(2 * swim);
    paint(legs, drift);
    bend(paddles, (_, y) => (Math.abs(y) - 10) * .32 * (1 - 2 * swim) + drift, 0);
    paint(beetle, drift);
    return canvas;
  };
})();
return divingbeetle_16bit;
}
]);
