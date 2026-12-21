window.pixelBatch("411-16bit",[
function(){
const baker_16bit = (() => {
  // パン職人　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const baker = { x: -4, y: -3, rows: [
    ".................KKKKKKK.................",
    "..............KKKKKKKKKKKKK..............",
    ".............KKKKKAAAAAKKKKK.............",
    "......KKKKKKKKKACCCCCCCAAAKKKKKKKKK......",
    "....KKKKKKKKKKCWWWWWWWCCCAAKKKKKKKKKK....",
    "...KKKKCCCCCACWWWWWWWWWCCCAAKAAAAAKKKK...",
    "..KKKCCWWWCCCCWWWWWWWWWCCCCACCCCCAAAKKK..",
    ".KKKCWWWWWWWCCWWWWWWWWWCCCCWWWWWCCCAAKKK.",
    ".KKCCWWWWWWSCCCWWWWWWWCCCCWWWWWWWCCCASKK.",
    ".KKCWWWWWWWSCCCCCCCCCCCCCCWWWWWWWCCCAAKK.",
    "KKKCCWWWWWWSCCCCCCCCCCCCCCWWWWWWWCCCCAKKK",
    "KKCCCWWWWWWWSCCCCCCCCCCCCCCWWWWWCCCCCASKK",
    "KKSCCCCWWWCCSSCCCCCCCCCCCCCCCCCCCCCCCASKK",
    "KKSCCCCCCCCCCSSAACCCCCCASCCCAACCCCCCAASKK",
    "KKSCCCCCCAAAAAAAAAAAAAAAAAAAAAAAACCCASKKK",
    "KKKACCCCACWWWWWAAWWWWWCCCCCCAACCCCCAASKK.",
    ".KKSACCAACWWWWWWWWWWWWCCCCCCCCCCCCAASSKK.",
    ".KKSSAAAACWWWWWWWWWWWWCCCCCCCCCCCCASSKKK.",
    ".KKKSSAAACCCCCCCCCCCCCCCCCCCCCCCCCSSKKK..",
    "..KKKSSSAAAAAAAAAAAAAAAAAAAAAAAAAJKKKK...",
    "..KKHHSSSSSSSSSJJJJttJJJJtttttttttHKK....",
    "..KKHJJJJSSSOJJJJJtttJJtttttttKKtttKK....",
    "..KKHJJJtttttJJJttttKKKttttttKWWKttKK....",
    "..KKHJJtttttttJttttKKWWKtttttKWWKttKK....",
    "..KKHHHtttttttHttttKKWWKtttttKKKKttKK....",
    "..KKKHHtttttttHttttKKKKKtttttKHHKttKK....",
    "...KKHHHtttttHHttttKHHHKttttttKKttKKK....",
    "...KKHHHHtttHHttPPPPKKKtttttttttttKK.....",
    "...KKKHHHHHHHJttPPPPtttttttttttttsKK.....",
    "....KKKHJHHHstttttttttttttttttttsKKK.....",
    ".....KKHHJHssstttttttttttHHHHttsMKK......",
    "....KKKMHHHHssstttttttttttttttsMKKK......",
    "....KKMMMMHHHsssstttttttttttssMMKK.......",
    "...KKKMMMRRHHHHssssstttttsssRRMMKK.......",
    "..KKKMMMMRRRRHHHHHHsssssHHMMMMMKKK.......",
    "..KKMMMMMMMMMMMMMHHHHHcccMMMMMMKK........",
    ".KKKMMMMMMMMMMMMccWWWWcccccaaaCKKK.......",
    ".KKMMMMMMMMMMMcccccdWWWddcccaaCCKKK......",
    ".KKKKKMMMMMMCaaccccddWWddccccaaCCKKK.....",
    "..KKKKAMMMMCCaaccccddddddccccaaCCAKK.....",
    "....KKAMMMMCCaaccccddddddcccccaCCAKK.....",
    "....KKACMMCCCCaccccddddddcccccaaCAKK.....",
    "....KKAAMCCCCCaccccddddddcccccaaAAKK.....",
    "....KKKAACCCCCaccccddddddccccccaAKKK.....",
    ".....KKKAACCCCaccccddddddccccccaKKK......",
    "......KKKAACCCaacnnnnnnnnnnnnnnaaKKK.....",
    ".......KKKAACCaacnnnnnnnnnnnnnnaaJKKK....",
    "......KKKJOAAAaaccccccccccccccccaJJKKK...",
    "......KKHOOOAAaaccccccccccccccccaaJHKK...",
    "......KKHOOOOOaaaaaaaaaaaaaaaaaaaaJHKK...",
    "......KKHOOOOOOOOOJHKKKHOOOOOOOOOOJHKK...",
    "......KKHJOOOOOOOJJHKKKHJOOOOOOOOJJHKK...",
    "......KKKHJOOOOOJJHKKKKKHJOOOOOOJJHKKK...",
    ".......KKKHJJJJJJHKKK.KKKHJJJJJJJHKKK....",
    "........KKKHHHHHHKKK...KKKHHHHHHHKKK.....",
    ".........KKKKKKKKKK.....KKKKKKKKKKK......",
    "..........KKKKKKKK.......KKKKKKKKK......."
  ] };

  const peel = { x: 1, y: 28, rows: [
    ".......................................KKKKKKK..........",
    ".....KKKKK........................KKKKKIIIIIIIKKKKK.....",
    "...KKAAAAAK.....................KKIIIIIIIIIIIIIIIIIKK...",
    "..KCWWWCCCAK...................KTIIIIIIIIIIIIIIIIIIITK..",
    ".KCWWWWWCCCAK............KKK..KTIIIIIIIIIIIIIIIIIIIIITK.",
    ".KWWWWWWWCCAAK..........KtttKKTTTIIIIIIIIIIIIIIIIIIITTTK",
    "KCCWWWWWCCCCAK.........KtttttKKTTTIIIIIIIIIIIIIIIIITTTK.",
    "KCCCWWWCCCCCASKK......KtttttttHHTTTTTTTIIIIIIITTTTTTTHHK",
    "KCCCCCCCCCCtttssK....KHtttttttHHHHTTTTTTTTTTTTTTTTTHHHK.",
    "KSCCCCCCCtttttttsK..KKHtttttttHTHHHHHHHTTTTTTTHHHHHHHK..",
    ".KCCCCCCtttttttttsKKHTHHtttttHHHHHHHHHHHHHHHHHHHHHHKK...",
    ".KSCCCCCtttttttttsHTTTTHHtttHHHHHHHHHHKHHHHHHHKKKKK.....",
    "..KSSAAAtttttttttsHTTTHHHHHHHHHHHKKKKK.KKKKKKK..........",
    "..KKSSSSHtttttttsHHHHHHHHHHHKKKKK.......................",
    ".KHTTTSSSHHtttssHHHHHHHKKKKK............................",
    ".KHTTTTHHHHHHHHHHHKKKKK.................................",
    ".KHHHHHHHHHHHHHKKK......................................",
    ".KHHHHHHKKKKKKK.........................................",
    "..KKKKKK................................................"
  ] };

  const loaf = { x: 33, y: 18, rows: [
    "........KKKKKKK........",
    ".....KKKTTTTTJJKKK.....",
    "....KTTTTTFFTTTTJJK....",
    "...KTTIITTFFFTIITJJK...",
    "..KTTTIIITTFFTIIITJJK..",
    ".KTTTTTIITTFFFTIITTJJK.",
    ".KTTTTTIIITTFFTIIITJJK.",
    "KHTTTTTTIITTFFTTIITJJHK",
    "KHOTTTTTIITTTTTTTTOJJHK",
    "KHOOTTTTTTTTTTTTTOOJJHK",
    ".KHOOTTTTTTTTTTTOOJJHK.",
    ".KHHOOOOTTTTTOOOOJJHHK.",
    "..KHHJJJJJJJJJJJJJHHK..",
    "...KHHHHJJJJJJJHHHHK...",
    "....KKHHHHHHHHHHHKK....",
    "......KKKHHHHHKKK......",
    ".........KKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 13) % 48;
    const flick = Math.max(0, 1 - Math.abs(k - 9) / 6);
    const air = Math.max(0, 1 - ((k - 16) / 9) ** 2);
    const settle = k > 25 && k < 32 ? Math.sin((k - 25) * Math.PI / 7) : 0;
    paint(baker);
    tilt(peel, 14, 40, -.14 * flick + .09 * settle);
    tilt(loaf, 44, 26, -.31 * air, -Math.round(2 * air), Math.round(-16 * air + 3 * settle));
    return canvas;
  };
})();
return baker_16bit;
},
function(){
const hauntedmirror_16bit = (() => {
  // 眠れぬ魔鏡　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff", p: "#ff90b5",
    u: "#ffcedc"
  };

  const lookingGlass = { x: -2, y: -2, rows: [
    "......................KKKKKKK......................",
    "....................KKKKKKKKKKK....................",
    "...................KKKKGGGGGKKKK...................",
    "..................KKKGGGOOOGGGKKK..................",
    ".................KKKGGGGGGGGOGGKKK.................",
    "................KKKJGGYYpppGOOGJKKK................",
    "...............KKKKOGGYuuuppGOOOKKKK...............",
    ".............KKKKOGGGGMuuuppMOHOOOKKKK.............",
    "............KKKKGGGGGGMuuuppMOHOOOOKKKK............",
    "...........KKKGGGGGGHGMMpppMMOHGGOOOOKKK...........",
    ".......KKKKKKGGGYYDDfGGMMMMMOHfDDGOOOOKKKKKKK......",
    ".....KKKKKKKGGGYYDfggHHHMMMHHHfffDGOOOOKKKKKKKK....",
    "....KKKKGGGGGYYYDfghhhHHHHHHHggfffDGOOOGGGGGKKKK...",
    "...KKKGYYYYYGYYDghhhhhhhHHHhhhgggffDGOOYYYYYGGKKK..",
    "..KKKGGYYYYYYYDghhhhhhhhhhhhhhhgggffDOOYYYYYGGGKKK.",
    "..KKHGGHHGGGYDghhfhhhhhhhhhhhhhhgggfffOOOHHHHGGHKK.",
    ".KKKGGHHHGGYDDhhhffhhhhhggggghhhhgffffDOOOKHHHGGKKK",
    ".KKHGGHHGGGYDghhffffhhgggggggggfffffffDOOOKKHHGGHKK",
    ".KKHGGHKGGGDghhhfffffgggggggfffffffffffDOOOKKHGGHKK",
    ".KKHHGGHGGGDghhhffffffggfffffffffffffffDOOOKHGGHHKK",
    ".KKKHGGHGGGghhhffffffffffffffffffffffffDOOOHGGGHKKK",
    "..KKHHGGGGDghhhfffffffffffffffffffffffffDOOOGGHHKK.",
    "..KKKHHGGGDghhhfffffffffffffffffffffffffDOOOHHHKKK.",
    "...KKJYGGGDghhhfffffffffffffffffffffffffDOOOJJKKK..",
    "...KKJYGGGghhhffffffffffffffffffffffffffDOOOYJKK...",
    "...KKJHGGDghhhfffffffffffffffffffffffffffDOOHJKK...",
    "...KKJHGGDghhhfffffffffffffffffffffffffffDOOHJKK...",
    "...KKJHGGDghhffffffffffffffffffffffffffffDOOHJKK...",
    "...KKKHOGDghhffffffffffffffffffffffffffffDOOHJKK...",
    "....KKHOGDgghffffffffffffffffffffffffffffDOOHJKK...",
    "....KKHOGDgghhfffffffffffffffffffffffffffDOOHJKK...",
    "....KKHOGDfghhffffffffffffffffffffffffgffDOOHJKK...",
    "....KKJOOGDghhgfffffffffffffffffffffffgfDOOOYJKK...",
    "...KKKJOOGDgghhfffffffffffffffffffffffffDOOOYJKK...",
    "..KKKGGHOODgghhgfffffffffffffffffffffgffDOOHYJKKK..",
    ".KKKGGGHOODfgghgfffffffffffffffffffffgffDOOHJJGKKK.",
    ".KKHGGHHOOODgghggfffffffffffffffffffggfDOOOHJJGHKK.",
    "KKKGGHHKHOODfgghgfffffffffffffffffffgffDOOHKHHGGKKK",
    "KKHGGHKKHOODffggggfffffffffffffffffggffDOOHKKHGGHKK",
    "KKHGGHKKKHOODfggggfffffffffffffffffgffDOOHKKKHGGHKK",
    "KKHHGGKKKHOODDfgggggffffffffffffffgffDDOOHKKKGGHHKK",
    "KKKHGGGKKKHOODffgggggggfffffffffggfffDOOHKKKGGGHKKK",
    ".KKHHGGGGGHHOODfffgggggggggfffgggfffDOOHHGGGGGHHKK.",
    ".KKKHHHGGGHHOOODfffgggggOOOggggffffDOOOHHGGGHHHKKK.",
    "..KKKHHHHHHHHGGHHffffGGGGGGGOfffffDGGHHHHHHHHHKKK..",
    "...KKKKHHHKKGGGHHDfffGYYiiiGOOfffDOGGGHKKHHHKKKK...",
    "....KKKKKKKKGGHHHODDGGYhhhiiGOfDDOOHGGGHKKKKKKK....",
    "......KKKKKGGGHHHOOOGGfhhhiifOHOOOHHHGGGHKKKK......",
    "........KKKGGHHHHHHOGGfhhhiifOHOHHHKKHGGHKKK.......",
    "........KKGGGHHKKHHHHGffiiiffOHHHHKKKKGGGHKKK......",
    ".......KKKGGHHHKKKKHHGGfffffOHHHKKKKKKHGGGHKKK.....",
    ".......KKGGGHHKKKKKKKHHHfffHHHKKKKK.KKKHGGGHKK.....",
    ".......KKGGHHHKK..KKKKHHHHHHHKKKK....KKKHGGHKK.....",
    ".......KKKHHHKKK....KKKKHHHKKKK.......KKKHHHKK.....",
    "........KKKKKKK......KKKKKKKKK.........KKKKKKK.....",
    ".........KKKKK.........KKKKK............KKKKK......"
  ] };

  const eyes = { x: 14, y: 20, rows: [
    ".....................DD",
    "DDD................DDDD",
    "DDYYDDDD........DDDKKYD",
    ".DYYYYKKDDD...DDDYYKKYD",
    ".DDYYYKKYYD...DYYYYKKYD",
    ".DDYYYKKYYD...DYYYYKKD.",
    ".DDDYYKKYYD....DYYYKKD.",
    "..DDYYKKYD.....DYYYYYD.",
    "..DDDDYYYD.....DYYYDDD.",
    "......DDDD.....DDDD...."
  ] };

  const grin = { x: 17, y: 29, rows: [
    "................KK",
    "KK............KKKK",
    ".KKK........KKKFF.",
    ".KFFKKK...KKFFFFK.",
    "..KFFFKKKKKKFFFF..",
    "...KFFKKKKKKKFFK..",
    "...KFFKKKKKKKFK...",
    "....KFKPPPPPKKK...",
    "......KKKKKKK.....",
    "........KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 35) % 72;
    paint(lookingGlass);
    if (k < 23) {
      for (let y = 8; y <= 44; y++) {
        const row = lookingGlass.rows[y - lookingGlass.y];
        for (let x = 8; x <= 38; x++) {
          const light = x + Math.round(y * .64) - 3 * k;
          if ((light === 8 || (light > 0 && light < 6)) && ["f", "g", "h"].includes(row[x - lookingGlass.x])) dot(x, y, light <= 2 ? "W" : "i");
        }
      }
    }
    const open = Math.min(1, Math.max(0, (k - 14) / 5), Math.max(0, (64 - k) / 6));
    eyes.rows.forEach((row, j) => {
      if (Math.abs(j - 4) > 5 * open) return;
      for (let i = 0; i < row.length; i++) dot(eyes.x + i, eyes.y + j, open ? row[i] : (row[i] === "." ? "." : "D"));
    });
    if (k > 24 && k < 58) paint(grin, 0, Math.round(Math.sin(t * Math.PI / 9)));
    return canvas;
  };
})();
return hauntedmirror_16bit;
},
function(){
const tapir_16bit = (() => {
  // 夢見るバク　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    Q: "#0b5263", Z: "#10959a", n: "#bcf4ff"
  };

  const tapir = { x: -1, y: 12, rows: [
    "..................KKKKKK...................",
    "................KKKKKKKKKKKK...............",
    ".............KKKKKKAAAAKKKKKKKK............",
    "...........KKKKKKAAACCCCCAAKKKKK...........",
    "..........KKKKAACCCWWWWWWCCCAAKKKK.........",
    ".........KKKACWWWWWWWWWWWWWWCADKKKKK.......",
    ".......KKKKKAACWWWWWWWWWWWWCCAADDKKKK......",
    "......KKKKBBBACCCWWWWWWWWWCCCCADDDDKKKK....",
    ".....KKKBBBBBAACCCCCCWWWWCCCCCAABDDDKKKK...",
    "....KKKBBBBBBBAACCCCCCCCCCCCCCAABBDDDDKK...",
    "....KKBBBBBBBBAACCCCCCCCCCCCCAAABBBDDDKKK..",
    "...KKKBBBBBBBBBAACCCCCCCCCCCCAABBBBDDDDKKK.",
    "...KKBBBBBBBBBBAAACCCCCCCCCCCAABBBBBDDDDKK.",
    "...KKBBBBBBBBBBBAACCCCCCCCCCCABBBBBBDDDDKK.",
    "..KKKBBBBBBBBBBBAAACCCCCCCCCAABBBBBBDDDDKKK",
    "..KKKBBBBBBBBBBBBAACCCCCCCCCABBBBBBBDDDDKKK",
    "..KKKBBBBBBBBBBBBBAACCCCCCCCABBBBBBBDDDDKKK",
    ".KKKKDBBBBBBBBBBBBAACCCCCCCCABBBBBBDDDDDKKK",
    ".KKDDDBBBBBBBBBBBBBACCCCCCCAABBBBBBDDDDDKKK",
    "KKKDDKDBBBBBBBBBBBBAACCCCCCAABBBBBDDDDDKKK.",
    "KKDDDKKDBBBBBBBBBBBAACCCAAAAABBBBDDDDDKKKK.",
    "KKDDKKKDDDBBBBBBBBBAAAAAAAAAABBDDDDDDDKKKK.",
    "KKKKKKKKKDDDBBBBBBBAAAAAAAAAADDDDDDDKKKKK..",
    ".KKKKKKKKKDDDDDBBBBAAAAAAAAAADDDDDDKKKKK...",
    "......KKKKKKDDDDDDDAAAAAAAAAADDDDKKKKKK....",
    "......KKKBKKKKDDDDDAAAAAAAAAADDKKKKDDKKK...",
    "......KKKBBBKKKKKKDAAAAAAAAAAKKKKBBBDKKK...",
    "......KKKDBBBAAKKKKAAAAAAAAAAKAABBAADKKK...",
    "......KKKKDBBAAABBAKKKKKKKDBBBAABBAAKKKK...",
    ".......KKKKDDAAADDAAKKKKKKKDDDAADDAAKKK....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".........KKKKKKKKKKKK....KKKKKKKKKKKK......",
    "..........KKKKKKKKKK......KKKKKKKKKK......."
  ] };

  const head = { x: 20, y: 7, rows: [
    ".................KKK.........",
    ".....KKK........KCCCK........",
    "...KKCCCKK.....KCCCCCK.......",
    "..KCCCCCCCK...KCCDDDCCK......",
    ".KCCCDDDCCCK..KCDDDDDCK......",
    ".KCCDDDDDCCKKKCCDDDDDCCK.....",
    ".KCDDDDDDDCDDDCDDDPDDDCK.....",
    "KCCDDDPDDDCCBBCDDPPPDDCK.....",
    "KCDDDPPPDDDCBBBDDPPPDDK......",
    "KCDDPPPPPDDCBBBCDPPPDCDK.....",
    ".KDDPPPPPDDBBBDDDDDDDBDDK....",
    ".KCDPPPPPDCDDDDDDDDDDDBDDK...",
    ".KCDDPPPDDDDBBBDDDDDDDDDDK...",
    "..KCDDPDDDBBBBBDDDDDDDDDDDK..",
    "..KBBDDDDDBBBDDDDDDDDDDDDDK..",
    ".KKBBBDDDDDDDDDDDDDDDDDDDDDK.",
    ".KKBBBDDDDDDDDDDDDDDDDDDDDDK.",
    ".KKBBBDDDDDDKKDDDDDKKDDDDDDK.",
    ".KKDBDDDDDDDKKKKDKKKKDDDDDDDK",
    ".KKDBDDDDDDDDKKKKKKKDDDDDDDDK",
    "..KKDDDDDDDDDDDKKKDDDDDDDDDDK",
    "..KKDDDDDDDPPPPDDDDDDDDDDDDK.",
    "...KKDDDDDDPPPPDDDDDDDDDDDDK.",
    "...KKKDDDDDDDDDDDDDDDDDDDDDK.",
    "....KKKDDDDDDDDDDDDDDDDDDDK..",
    ".....KKKDDDDDDDDDDDDDDDDDK...",
    "......KKKDDDDDDDDDDDDDDDK....",
    ".......KKKKDDDDDDDDDDDKK.....",
    ".........KKKKKDDDDDKKK.......",
    "............KKKKKKK.........."
  ] };

  const snout = { x: 37, y: 21, rows: [
    "...KK............",
    "..KDDKKK.........",
    "..KDBDDDKK.......",
    "..KDBBBDDDK......",
    ".KDDBBBBBDK......",
    ".KDDBBBBBDK......",
    ".KDDBBBBDDK......",
    ".KDDBBBBDK.......",
    ".KDDBBBBDK.KKK...",
    ".KDDBBBDDKKSSSK..",
    "KDDDBBBBDDSSSSSK.",
    "KDDDBBBBBSSSKKSSK",
    "KDDDBBBBBSSSKKSSK",
    ".KDDDDDDDSSSSSSSK",
    "..KKDDDDDDSSSSSK.",
    "....KKDDDDDSSSK..",
    "......KKKKKKKK..."
  ] };

  const bubble = { x: -10, y: -10, rows: [
    "........QQQQQ........",
    "......QQZZZZZQQ......",
    "....QQZZnnnnnZZQQ....",
    "...QZZnnQQQQQnnZZQ...",
    "..QZZnQWWQ...QQnZZQ..",
    "..QZnQWWWQ.....QnZQ..",
    ".QZnQWWWQ.......QnZQ.",
    ".QZnWWWQ........QnZQ.",
    "QZnQWWQ..........QnZQ",
    "QZnQQQ...........QnZQ",
    "QZnQ.............QnZQ",
    "QZnQ.............QnZQ",
    "QZnQ.............QnZQ",
    ".QZnQ...........QnZQ.",
    ".QZnQ........QQQQnZQ.",
    "..QZnQ......QCCCnZQ..",
    "..QZZnQQ....QCCCZZQ..",
    "...QZZnnQQQQQnnZZQ...",
    "....QQZZnnnnnZZQQ....",
    "......QQZZZZZQQ......",
    "........QQQQQ........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const a = t * Math.PI / 30;
    const y = Math.round(Math.sin(a));
    paint(tapir);
    paint(head, 0, y);
    tilt(snout, 41, 26, -.17 * Math.cos(a), 0, y);
    if (k < 46) {
      const r = 2 + Math.round(8 * k / 45);
      const w = r * 2 + 1;
      for (let j = 0; j < w; j++) {
        const row = bubble.rows[Math.floor(j * bubble.rows.length / w)];
        for (let i = 0; i < w; i++) dot(50 + i - r, 31 - 2 * r + j + y, row[Math.floor(i * row.length / w)]);
      }
    } else if (k < 53) {
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * .4;
        shine(50 + Math.round(10 * Math.cos(angle)), 20 + Math.round(11 * Math.sin(angle)), k < 49 ? 2 : 1, "n");
      }
    }
    return canvas;
  };
})();
return tapir_16bit;
},
function(){
const emberhammer_16bit = (() => {
  // 紅蓮の戦槌　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    o: "#ff6b22"
  };

  const hammer = { x: -1, y: -2, rows: [
    ".......................KKK..............................",
    "......................KKKKKK............................",
    ".....................KKKKKKKKK..........................",
    "....................KKKKDKKKKKKK........................",
    "...................KKKKDDDDKKKKKKK......................",
    "..................KKKKDDDBDDKKKKKKK.....................",
    ".................KKKKDDDBSBDDDKKKKKKK...................",
    "................KKKKDDDBSSSSBDDKKKKKKK..................",
    "...............KKKKDDDBSSSSSSBDDDDDDKK..................",
    "..............KKKKKDDBBSSSSSSSBDGGDDKKK.................",
    ".............KKKKKDDBBSSSSSSSSDGGGDDKKKK................",
    "............KKKKKDDDBSSSSSSSSDGGGDDDKKKKK...............",
    "...........KKKKKDDDBMMMMMMMSDGGGDDDDDKKKKKK.............",
    "..........KKKKKDDDBSMMMMMMMMFGGDDDBBDDKKKKKK............",
    ".........KKKKKDDDBSSSSSSSSMMFGDDDBBBBDDKKKKKK...........",
    ".........KKKKDDDBBSSSSSSSFMMMDDDHBBBBBDDKKKKKK..........",
    ".........KKKKDDBBSSSSSSDFFFMMDDHGHBBBBBDDDKKKKK.........",
    ".........KKKKKDDSSSSSSDFFFGMMMHGGGHBBBBBDDDKKKKK........",
    "..........KKKKDDDSSSSDFFFGDDMHGGMGGHBBBBBDDDKKKKK.......",
    "..........KKKKKDDDSSDFFFGDDDHGGMRMGGHBBBBDDDDKKKKK......",
    "..........KKKKKDDDDDFFFGDDBHGGMRPRMGGGHBBBDDDDKKKKK.....",
    "...........KKKKDDDDDFFGDDBHGGRRPPPRMMGGHBBBDDDDKKKKK....",
    "...........KKKKKDDDGGGDDBHGGRPWWWPPRMMGGHBBBDDDDKKKK....",
    "...........KKKKKDDGGGDDBHGGRPPWWWPPRRMMGGHBBBDDDDKKKK...",
    "............KKKKDGGGDDDHGGMMRRPPPPPPRRMMGGHBBBKOOKKKK...",
    "............KKKKDGGDDDDDHGGMMRRRRRRRRMMGGHBBBKOOOKKKKK..",
    ".............KKKDDDDDDDDDHGGMMRRRRRRMMGGHBBBKOOOKKKKKK..",
    "..............KKKKKKDDDDDDHGGMMRRRMMMGGHBBBKOOOKKSDKKKK.",
    "...............KKKKKKDDDDDDHGGMMRMMGGGHBBBKOOOKKSSSKKKK.",
    "................KKKKKKDDDDDDHGGMMMGGHHMBBKOOOKKSSSSDKKKK",
    ".................KKKKKKDDDDDDHGGMGGHBMMMKOOOKKSSSSSSKKKK",
    "..................KKKKKKDDDDDDHGGGHBBBMMOOOKKSSSCCSKKKKK",
    ".................KKKOJKKKDDDDDDHGHBBBBMMMMMMMMMMCCKKKKK.",
    "................KKKOJJJKKKDDDDDDHDDBBKYMMMMMMMMMCKKKKK..",
    "...............KKKOJJJJHKKKDDDDDDDDDKYOOKKSSSCCCKKKKK...",
    "..............KKKTTJJJHHHKKKDDDDDDDKYOOKKSSSCCCKKKKK....",
    ".............KKKMTTTJHHHHKKKKDDDDDKYOOKKSSSCCCKKKKK.....",
    "............KKKOMMTTTHHHKKKKKKDDDKYOOKKSSSCCCSKKKK......",
    "...........KKKOJJMMTTTHKKKKKKKKDKOOOKKSSSCCCSKKKK.......",
    "..........KKKOJJJJMMTTTKKKKKKKKKOOOKKSSSCCCSKKKKK.......",
    ".........KKKTTJJJHHMMTTKKKKKKKKKOOKKSSSCCCSKKKKK........",
    "........KKKMTTTJHHHHMMKKKKK.KKKKKKKSSSSCCSKKKKK.........",
    ".......KKKOMMTTTHHHKKKKKKK...KKKKKKKSSSSSKKKKK..........",
    "......KKKOJJMMTTTHKKKKKKK.....KKKKKKKKSSKKKKK...........",
    ".....KKKOJJJJMMTTTKKKKKK.......KKKKKKKKKKKKK............",
    ".KKKKKKJJJJJHHMMTTKKKKK..........KKKKKKKKKK.............",
    "KKKKKKJJJJJHHHHMMKKKKK.............KKKKKKK..............",
    "KKGYGJJJJJHHHHKKKKKKK................KKKK...............",
    "KKGGYGJJJHHHHKKKKKKK....................................",
    "KKGGGYGJHHHHKKKKKKK.....................................",
    "KKKGGGYGHHHKKKKKKK......................................",
    ".KKKGGGYGHKKKKKKK.......................................",
    "..KKKGGGYGKKKKKK........................................",
    "...KKKGGGYGKKKK.........................................",
    "...KKKKGGGGGKK..........................................",
    "....KKKKGGGGKK..........................................",
    "......KKKGGGKK..........................................",
    ".......KKKKKKK..........................................",
    "........KKKKK..........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 20) % 60;
    paint(hammer);
    const reach = Math.min(1, Math.max(0, (k - 4) / 20), Math.max(0, (48 - k) / 12));
    if (reach > 0) {
      disk(31, 22, Math.ceil(reach * 4), "o");
      shine(31, 22, Math.round(reach * 3), "Y");
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < reach * 13; j++) {
        const x = 31 + side * (j < 8 ? Math.round(4 + .45 * j) : j);
        const y = 22 + side * Math.min(9, 3 + j);
        disk(x, y, 1, "o");
        dot(x, y, "Y");
      }
    }
    if (k > 25 && k < 34) shine(19, 13, 2);
    return canvas;
  };
})();
return emberhammer_16bit;
},
function(){
const pho_16bit = (() => {
  // 香草のフォー　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    s: "#f39964", t: "#ffdab3"
  };

  const noodles = { x: -1, y: 15, rows: [
    "..................KKKKK..............................",
    "................KKKKKKKKK............................",
    "..........KKKKKKKKKVVVKKKK...........................",
    ".........KKKKKKKKVVLLLVVKKK...........KKKKK..........",
    "........KKKUUUKKVLLFFFLLVKKKKKKKK....KKKKKKK.........",
    ".......KKKLLLUUVLLFLFLFFLVKKKKKKKKKKKKKUUUKKK........",
    "......KKKLLLLLUVLFLLFLFFLVWWWWWWKKKKKKLLLUUKKK.......",
    "......KKVULLLUVLFFLLFFLLFLVNNNNNWWWWWLLLLLUUKKK......",
    ".....KKKVUUUUUVLFLFFFFLLFLVNNNNNNNNNVULLLUUUUKKK.....",
    "....KKKUVVUUUUVLFLLFFLFFFLVHHHHHNNNNVUUUUUUUUUKKK....",
    "...KKKUUUVVVUUUVLFFLFLLFLVWWIIIOHHHHVVUUVUUUUUVKKK...",
    "..KKKVUUUUVVUUUVLFFLFLFLLVWWWIIIIIIIOVVUVUUUUUVWKKK..",
    ".KKKWVUUUUUVVUUUVLLFFFLLVFFWWOOOIIIsttVVVVUUUVVWWKKK.",
    "KKKWWVVUUUUUVVUUUVVLLLVVFFWWWFFFFOsttJJVVVVVVVNNWWKKK",
    "KKCWWNVVUUUVVVVVVVHVVVHHWWWWOOFFFFssJJJJJJVVVJHNWWCKK",
    "KKCWWNHVVVVVttVVVHHHHssHJWOOOOOOOFsssJJJJJJJsJHNWWCKK",
    "KKCCWWNHVVVssHHHHHHHHHHHJOOOOOFFFFHssssJJJssJHHWWCCKK",
    "KKBCCWWHHOJJssHHHHHHHHHJJFFFFFFFFIIHHsssssJHHHWWCCBKK",
    "KKKBCCWWWHHJJJssHHHHHJJJFFFFFIIOOOOOHHHHHHHHHWWCCBKKK",
    ".KKKBCCCWWWHJJJJJJJJJJJOOOOOOOOOOOOOOOOHHHWWWCCCBKKK.",
    "..KKKBCCCCCWWWHJJJJJHOOOOOOOOOOOHHHHHHHWWWCCCCCBKKK..",
    "...KKKBBCCCCCCWWWWWWWHHHHHHHHHHHWWWWWWWCCCCCCBBKKK...",
    "....KKKKBBBCCCCCCCCCCWWWWWWWWWWWCCCCCCCCCCBBBKKKK....",
    ".....KKKKKKBBBCCCCCCCCCCCCCCCCCCCCCCCCCBBBKKKKKK.....",
    ".......KKKKKKKBBBBBBBCCCCCCCCCCCBBBBBBBKKKKKKK.......",
    "..........KKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "....................KKKKKKKKKKKKK...................."
  ] };

  const front = { x: 0, y: 29, rows: [
    ".K...............................................K.",
    "KBKK............................................KBK",
    ".KBBKK........................................KKBBK",
    ".KAABBKK....................................KKAABK.",
    "..KVVVABKKK..............................KKKAVVVBK.",
    "..KVVVUUUAAKKKKKK...................KKKKKAAVVVVVBK.",
    "...KAVVVVUUUUABBBKKKKKKKK.....KKKKKKBBAAVVVVVVABK..",
    "...KBCCCVVVVVUUUAAAAAAAAAKKKKKBBBBBBAAVVVVVVCAABK..",
    "....KACCCCWWVVVVNUUUUUUUUUUNNNNNNNNNVVVVVCCCCABBK..",
    "....KBACCCCWWWWVNNNNNNNNNNNNNNNNNNNNVVVCCCCCAABK...",
    ".....KAACCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAABBK...",
    ".....KBACCCCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABK....",
    "......KBACCCCCCWWNNNNWWNNNNWWNNNNWCCCCCCCCAABK.....",
    "......KBAACCCCCCWNNNNWWNNNNWWNNNNCCCCCCCCAABK......",
    ".......KBAACCCCCCNNNNWWNNNNWWNNNNCCCCCCAAABBK......",
    ".......KBBAAACCCCCWWWWWWWWWWWWWCCCCCCAAABBBK.......",
    "........KBBBAAACCCCCCCCCWWWWWWCCCCAAAAABBBK........",
    ".........KKBBBAAACCCCCCCCCCCCCCCAAAAAABBBK.........",
    "...........KKBBBAAAAAAAAAAAAAAAAABBBBBBBK..........",
    ".............KBBBBAAAAAABBBBBBBBBBBBBBKK...........",
    ".............KBSABBBBBBBBBBBBBBBBBSSBK.............",
    "..............KBSSSSSSSSSSSSSSSSSSSBK..............",
    "...............KBBBBBBBBBBBBBBBBBBBK...............",
    "................KKKKKKKKKKKKKKKKKKK................"
  ] };

  const chopsticks = { x: 20, y: 0, rows: [
    ".............................KKK...",
    "...........................KKTTHK..",
    "........................KKKTTHHHK..",
    "......................KKTTTHHHKK...",
    "....................KKTTHHHHKK.....",
    ".................KKKTTHHHKKK.......",
    "...............KKTTTHHHKK..........",
    "............KKKTTHHHHKK........KKK.",
    "..........KKTTTHHHKKK......KKKKTTHK",
    "........KKTTHHHHKK......KKKTTTTHHHK",
    ".....KKKTTHHHKKK....KKKKTTTHHHHHKK.",
    "...KKTTTHHHKK....KKKTTTTHHHHKKKK...",
    ".KKTTHHHHKK..KKKKTTTHHHHHKKK.......",
    "KTTHHHKKK.KKKTTTTHHHHKKKK..........",
    "KHHHKKKKKKTTTHHHHHKKK..............",
    ".KKKKKTTTTHHHHKKKK.................",
    "...KTTHHHHHKKK.....................",
    "...KHHHKKKK........................",
    "....KKK............................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    const lift = (1 + Math.cos(a)) / 2;
    const y = Math.round(15 - 17 * lift);
    paint(noodles);
    for (let i = 0; i < 4; i++) {
      for (let j = 12 + y; j < 32; j++) {
        const x = 22 + 3 * i + Math.round(1.3 * Math.sin(a + j / 4 + i / 2));
        span(x, j, 3, "T");
        span(x, j, 2, i % 2 ? "W" : "F");
      }
    }
    paint(chopsticks, 0, y);
    paint(front);
    if (t < 13) disk(35, 15 + Math.round(t * 1.25), 1, "I");
    return canvas;
  };
})();
return pho_16bit;
},
function(){
const clocktower_16bit = (() => {
  // 街角の時計塔　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", R: "#f43c49", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf"
  };

  const tower = { x: 2, y: -7, rows: [
    "....................KKKKK....................",
    "...................KKKKKKK...................",
    "..................KKKGGGKKK..................",
    ".................KKKYYYGGKKK.................",
    ".................KKHYYYGGHKK.................",
    ".................KKHYYYGGHKK.................",
    ".................KKHHGGGHHKK.................",
    ".................KKQHHHHHQKKK................",
    "................KKKQQHHHQQQKKK...............",
    "...............KKKQQXXZZQQQQKK...............",
    "..............KKKQQXXZQQZQQQKKK..............",
    "..............KKQQXXXZQQZZQQQKKK.............",
    ".............KKKQQXXXZQQZZQQQQKKK............",
    "............KKKQQXXXZZQQZZZQQQQKK............",
    "...........KKKQQXXXXZZQQZZZZQQQKKK...........",
    "...........KKQQXXXXZZZQQZZZZQQQQKKK..........",
    "..........KKKQXXXXXZZZQQZZZZZQQQQKK..........",
    ".........KKKQXXXXXXZZZQQQZZZQZQQQKKK.........",
    ".......KKKKQXXXXXXZZZZZQQZZZZQQQQQKKKK.......",
    "......KKKKQXXXXXXXZZZZZQQZZZZZQQQQQKKKK......",
    ".....KKKQQZXXXXXXZZZHHHHHZZZZZZQZQQQQKKK.....",
    "..KKKKKQQZXXXXXXZZZHHKKKHHZZZZZQZZQQQQKKKKK..",
    ".KKKKKQZZXXXXXXZZZHHKKKKKHHZZZZZQZZQQQQKKKKK.",
    "KKKQZZZZZZZZZZZZZHHKKKKKKKHHZZZZZZZZZZZZZQKKK",
    "KKQZXXXXXXXXXXXXHHKKKKKKKKKHHXXXXXXXXXXXZZQKK",
    "KKQQZZZZZZZZZZZHHKKKKKKKKKKKHHZZZZZZZZZZZQQKK",
    "KKKQQQQQQQQQQQQHHKKKKKKKKKKKHHQQQQQQQQQQQQKKK",
    ".KKKKKKKHOJJOTTHHHKKKKKKKKKHHHOOJJOJHKKKKKKK.",
    "..KKKKKKHOJJOTTOHHHKKKKKKKHHHOOOJJOJHKKKKKK..",
    "......KKHOJJOTHOOOOOOOOOOOOOOOHOJJOJHKK......",
    "......KKHHHHHHYYYYYYYYYYYYYYYYYHHHHJHKK......",
    "......KKHOJJOHHOOOOOOOOOOOOOOOHHJJOJHKK......",
    "......KKHOJJOJHHHOGGGGGGGOOOHHHOJJOJHKK......",
    "......KKHOJJOJJOGYYYDDDDDGGOOOOOJJOJHKK......",
    "......KKHOJJOJGYYYDDDHHFDDDGGOOOJJOJHKK......",
    "......KKHOJJOTYYDDFFFHHFFFFDDOOOJJOJHKK......",
    "......KKHOJJOGYDDFFFFHHFFFFFDDOOJJOJHKK......",
    "......KKHOJJGGYDFFFFFFFFFFFFFDGOHJOJHKK......",
    "......KKHOJJGGDFFFFFFFFFFFFFFFDOOJOJHKK......",
    "......KKHOJJGGDFFFFFFFFFFFFFFFDOOJOJHKK......",
    "......KKHHHHGDDFFFFFFFFFFFFFFFDDOHHJHKK......",
    "......KKHOJHGDHHHFFFFFFFFFFFHHHDOHOJHKK......",
    "......KKHOJHGDHHHFFFFFFFFFFFHHHDOHOJHKK......",
    "......KKHOJHGDFFFFFFFFFFFFFFFFFDOHOJHKK......",
    "......KKHOJHODDFFFFFFFFFFFFFFFDDOHOJHKK......",
    "......KKHOJJHODFFFFFFFFFFFFFFFDOHJOJHKK......",
    "......KKHOJJHODFFFFFFFFFFFFFFFDOHJOJHKK......",
    "......KKHOJJHHODFFFFFFFFFFFFFDOHHJOJHKK......",
    "......KKHOJJOHHDDFFFFHHFFFFFDDHHJJOJHKK......",
    "......KKHOJJOTHHDDFFFHHFFFFDDHHOJJOJHKK......",
    "......KKHOJJOTTHHODDDHHFDDDOHHJOJJOJHKK......",
    ".....KKKHOHHHHHHHHHHDDDDDHHHHJJHHHHJHKKK.....",
    "....KKKKHOJJOTTOOHHHHHHHHHHHOOOOJJOJHKKKK....",
    "...KKKHJJJJJJJJJJJJJHHHHHJJJJJJJJJJJJJHKKK...",
    "...KKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHKK...",
    "...KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK...",
    "...KKHJOOTTTTTTTTTTTTTTTOOOOOOOOOOOOOJJHKK...",
    "...KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK...",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const bird = { x: 18, y: 9, rows: [
    "...........KKK........",
    "..........KGGGK.......",
    ".........KGGGGGK......",
    "......KKKGGGGKGGK.....",
    ".K..KKGGGGGGKKKGGK....",
    "KOKKGYYYGGGGGKGRRKK...",
    "KOOOGYYYGGGGGGGRRRRKK.",
    ".KOOOOYYYGGGGGGRRRRRRK",
    ".KOOOOOOGGGGGGGRRRKKK.",
    ".KOOOOOOOGGGGGKKKK....",
    "..KOOOOOGOOHHK........",
    "...KKOOHHHHHK.........",
    ".....KKHHHKK..........",
    "......KOOK............",
    "......KOOK............",
    "......KOOK............",
    ".......KK............."
  ] };

  const hand = { x: 23, y: 28, rows: [
    ".KK.",
    "KDDK",
    "KDDK",
    "KDDK",
    "KDDK",
    "KDDK",
    "KDDK",
    "KDDK",
    "KDDK",
    ".KK."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 36) % 72;
    const x = Math.round(Math.min(1, Math.max(0, (k - 20) / 10), Math.max(0, (57 - k) / 10)) * 22);
    paint(tower);
    tilt(hand, 24, 35, Math.round(k / 3) * Math.PI / 12);
    for (let i = 0; i < 5; i++) span(23 - i, 35 - i, 2, "H");
    disk(24, 35, 1, "O");
    if (x > 0) {
      const y = k >= 30 && k < 48 ? Math.round(Math.sin(k * Math.PI / 3)) : 0;
      bird.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const u = bird.x + i + x - 20;
          if (u >= 19) dot(u, bird.y + j + y, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return clocktower_16bit;
},
function(){
const cotton_16bit = (() => {
  // 綿の実　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };

  const branch = { x: -1, y: 19, rows: [
    "...........K............KKKK......................K....",
    "..........KVK..........KTTHHK....................KVK...",
    "..........KVVK.........KTTHHK..................KKVVK...",
    ".........KVVVVK........KTTHHK...........K.....KVVVVK...",
    ".KKKK....KVVNVVK.......KTTHHK..........KVK...KVVVVK....",
    "KVVVVKKKKVVVNNVK...K...KTTHHK.........KVVK.KKVVVUVK....",
    ".KVVVVVVVVVVNNVVK.KVK..KTTTHHK......KKVUVVKVVVVUUVK....",
    "..KVNNVVVVVVNNNVVKVVK..KHTTHHK.....KVVUUVVVVVVUUVVK....",
    "..KVVNNNVVVVNNNNVVVVVK.KHTTHHK....KVVVUUUVVVUUNNVK.....",
    "...KVVNUUNNVNNNNNVVVVK..KTTHHK...KVVVUUUUVVUUNNNVKK....",
    "....KVVUUUUNNNNNNVVVVK..KTTHHK...KVVUULUUUUUNNNVVVVKKK.",
    ".....KVNUUUUUNNNNNVVVVK.KTTHHK...KVVUULUUUUNNNVVUUUVVVK",
    ".....KVVNNUUUUUNNNNVVVK.KTTHHK...KVVUULUUUNNNUUUUUVVVK.",
    "......KVVLLNUUUUUNNNVVK.KTTHHK...KVVUULUUNNNUUUUVVVKK..",
    "....KKVVNNNLLLUUUUUNVVVKKTTHHK...KVVUUUNNNNUUUUVVKK....",
    "...KVVVVNNNNNNNNUUUNNVVKKTTHHK..KVVUUUNNNNUUUVVKK......",
    "..KVVVVNNNNNNNNNNNNVVVKKKTTTHHK.KVVUUNNNUUUUVVVKK......",
    "...KKVVVVNNNNNNNNVVVHOHHKHTTHHK.KVVUNNNUUUVVVVVVVK.....",
    ".....KKVVVVNNNVVVKKHHHOOHHTTHHK.KVVNNNUVVVVVVVVVVVK....",
    ".......KKVVVVKKKK..KHHHHOHHTHHK.KVNNNVVVVVVVVVVVKK.....",
    ".........KKKK.......KKHHHOOHHHK.KVNNVVVVVVVVVKKK.......",
    "......................KKHHHOHHKKTHHHHVVVVVKKK..........",
    "........................KHHHHHTTHHHHKKKKKK.............",
    ".........................KTHHTHHHHHK...................",
    ".........................KTTTHHHHHK....................",
    ".........................KTTHHHHKK.....................",
    ".........................KTHHHHK.......................",
    ".........................KHHHHHK.......................",
    ".........................KHTTHHK.......................",
    "..........................KTTHHK.......................",
    "..........................KTTHHK.......................",
    "..........................KTTHHK.......................",
    "..........................KTTHHK.......................",
    "..........................KHHHHK.......................",
    "..........................KHHHHK.......................",
    "...........................KKKK........................"
  ] };

  const cotton = { x: 4, y: -1, rows: [
    "...................KKKKK..................",
    "................KKKAAAAAKKK...............",
    "..............KKCCCCCCCCCAAKK.............",
    ".............KCCCCCCCCCCCCCAAK............",
    "............KCCWWWWWWWCCCCCCAAK...........",
    "...........KCCWWWWWWWWWCCCCCCAAK..........",
    "...........KCWWWWWWWWWWWCCCCCAAKK.........",
    ".........KKCCWWWWWWWWWWWCCCCAAAAAKKK......",
    "......KKKAAAAAWWWWWWWWWWCCCCCCCCCCAAK.....",
    ".....KCCCCCCCCCAAWWWWWWCCCCCWWWCCCCAAK....",
    "....KCCCWWWCCCCCAAWWWWCCWWWWWWWWWCCCAAK...",
    "...KCWWWWWWWWWCCCAACCCCWWWWWWWWWWWCCCAAK..",
    "..KCWWWWWWWWWWWCCCAACCCWWWWWWWWWWWWCCCAK..",
    ".KCWWWWWWWWWWWWWCCCACCWWWWWWWWWWWWWCCCAAK.",
    ".KCWWWWWWWWWWWWWCCCACCCWWWWWWWWWWWWWCCAAK.",
    ".KWWWWWWWWWWWWWWWCFFFCCCCWWWWWWWWWWWCCAASK",
    "KSWWWWWWWWWWWWWWFFFFFFFCCCWWWWWWWWWWCCAASK",
    "KSWWWWWWWWWWWWWFFFFFFFFFCCCWWWWWWWWCCCAASK",
    "KSCWWWWWWWWWWWWFFFFFFFFFCCCWWWWWWWWCCCAASK",
    "KSCWWWWWWWWWWWFFFFFFFFFFFCCWWWWWWWCCCAAASK",
    "KSACWWWWWWWWWWFFFFFFFFFFFCCCWWWWWCCCAAASK.",
    ".KSACWWWWWWWWWFFFFFFFFFFFCCCWWWCCCCAAAASK.",
    ".KSAACCCWWWCCCCFFFFFFFFFCCCCCCCCCCAAAASK..",
    "..KSAACCCCCCCCCFFFFFFFFFCCCAAAAAAAAAASSK..",
    "..KSSAAAAAAAAAAAFFFFFFFCCCCAAAAAAAAASSK...",
    "...KSSAAAAAAAAAACCFFFCCCCCCSAAAAASSSSK....",
    "....KSSSSAAAAASSSCCCCCCCCCSSSSSSSSSKK.....",
    ".....KKSSSSSSSSSKKCCCCCCCKKKSSSSSKK.......",
    ".......KKSSSSSKK..KKCCCKK...KKKKK.........",
    ".........KKKKK......KKK..................."
  ] };

  const husk = { x: 13, y: 3, rows: [
    "..........K...",
    ".........KHK..",
    "........KHHK..",
    "......KKHNHHK.",
    ".....KHHNUHHK.",
    "....KHHHUUHHK.",
    "...KHHHNUUNHK.",
    "..KHHHNULLNHHK",
    "..KHHHNLLLNHHK",
    "..KHHNULLUNHHK",
    ".KHHNNLLLUNNHK",
    ".KHNNULLUUUNHK",
    ".KHNNLLLUUUNHK",
    ".KNNULLUUUUNHK",
    "KHNNNUUUUUUNHK",
    "KHHNNNNUUUUNHK",
    "KHHNNNNNUUUNHK",
    ".KHNJJNNNNUNHK",
    ".KHHJJJJNNNNHK",
    ".KHHNJJJJNNNHK",
    "..KHHNNJJJJNHK",
    "..KHHHHNJJJJHK",
    "...KKHHHHNJJHK",
    ".....KKHHHHNHK",
    ".......KKHHHHK",
    ".........KKHHK",
    "...........KK."
  ] };

  const half = { x: 23, y: 5, rows: [
    "..K............",
    ".KHKK..........",
    ".KHHHK.........",
    ".KHNHHKK.......",
    ".KHNNNHHKK.....",
    ".KHNUNNHHHK....",
    ".KHNUUNNNHHK...",
    ".KHNUUUNNNHK...",
    ".KHNUUUUNNHHK..",
    ".KHNUUUUUNNHK..",
    ".KHNUUUUNNNHHK.",
    ".KHNUUUUNNNHHK.",
    "KHHNUUUNNNNHHHK",
    "KHHNUUNNNNNNHHK",
    "KHHNUUNNNNNNHK.",
    "KHHNUNNNNNNHHK.",
    "KHHNNNNNNHHHK..",
    "KHHNNNNNHHHHK..",
    "KHHNNNHHHHHK...",
    "KHHNHHHHHKK....",
    "KHHHHHHKK......",
    "KHHHHKK........",
    "KHHKK..........",
    ".KK............"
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const burst = Math.max(0, Math.min(1, (k - 7) / 13, (55 - k) / 10));
    const puff = Math.max(0, Math.min(1, (k - 10) / 17, (53 - k) / 11));
    paint(branch);
    const w = Math.round(cotton.rows[0].length * puff);
    const h = Math.round(cotton.rows.length * puff);
    for (let j = 0; j < h; j++) {
      const row = cotton.rows[Math.floor(j * cotton.rows.length / h)];
      for (let i = 0; i < w; i++) dot(25 - Math.floor(w / 2) + i, 27 - h + j, row[Math.floor(i * row.length / w)]);
    }
    tilt(husk, 25, 27, -1.42 * burst);
    tilt(half, 25, 27, 1.38 * burst);
    return canvas;
  };
})();
return cotton_16bit;
},
function(){
const safetyrazor_16bit = (() => {
  // 床屋のひげそり　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const handle = { x: -2, y: 24, rows: [
    "........................KKKKKK.....",
    "......................KKKKKKKKKK...",
    "....................KKKKKHOOOKKKK..",
    "..................KKKKKGGGGGGGOKKK.",
    ".................KKKKHHGYYYYYGOOKK.",
    "................KKKHHHGGYYYYYGGOKKK",
    "..............KKKKHHHMGGYYYYYGGOHKK",
    ".............KKKKHHHMMGGGGGGGGGOHKK",
    "...........KKKKHHHMMEEHGGGGGGGOOHKK",
    "..........KKKKHHHMMEEEEGGGGGGGOHKKK",
    ".........KKKHHHMMEEEEEEHHHOOOHHHKK.",
    "........KKKHHMMEEEPPEEEEHHHHHHHKKK.",
    ".......KKKHHMEEEPPPPEEEEMMHHHHKKK..",
    ".....KKKKHHMEEEPPPPEEEMMMMHHHKKK...",
    "....KKKKHHMEEEPPPEEEEMMMMHHHKKK....",
    "...KKKHHHMEEPPPPEEEEMMMMHHKKKK.....",
    "..KKKHHMMEEPPPPEEEEMMMHHHKKKK......",
    ".KKKHHMGGGPPPEEEEMMMMHHHKKK........",
    "KKKHHMYYYGGPEEEMMMMMHHHKKK.........",
    "KKHHMHYYYGGHEEMMMMHHHHKKK..........",
    "KKHMEHYYYGGHMMMMMHHHKKKK...........",
    "KKKOOHHGGGHHMMMHHHHKKKK............",
    ".KKOOOHHHHHMMHHHHKKKK..............",
    ".KKKOOOHHHMHHHHKKKKK...............",
    "..KKHOOOOHHHHKKKKK.................",
    "..KKKKKOOHHKKKKK...................",
    "...KKKKKKKKKKK.....................",
    "......KKKKKK......................."
  ] };

  const razor = { x: 18, y: 5, rows: [
    "........................K..........",
    ".......................KDKK........",
    "......................KDBDDKK......",
    ".....................KDBSBDDDK.....",
    "....................KDBAASBDDDK....",
    "...................KDBAAASSBDDK....",
    ".................KKDBAAASSSSCDDK...",
    "................KDDBAAASSSCCCCDDK..",
    "...............KDDBAAASSSCCCCCCDDK.",
    "..............KDDBAAASSCCCCCCCCDDK.",
    ".............KDDBAAASSCCCCCCCWWCDDK",
    "............KDDBAAASSCCCCCCCWWWDDK.",
    "...........KDDBAAASSCCCCCCCWWWDDK..",
    "...........KDDBAASSSCCCCCWWWWDDK...",
    "..........KDDBSSSSSCCCCCWWWWDDK....",
    "..........KDDBSSSSCCCCCWWWCDDK.....",
    "..........KDDBSSSCCCCCWWWCDDK......",
    "..........KDBSSSSCCCCWWWDDKK.......",
    ".........KDDBSSBCCCWWWWDDK.........",
    ".........KDBBBBCCCWWWWDDK..........",
    "........KDDBBBBBCWWWDDDK...........",
    ".......KDDDDDBBBBWWDDDK............",
    ".......KDBDDDDDDDDDDKK.............",
    "......KDBBBDDDDDDDDK...............",
    ".....KDBBBDDKKKKKKK................",
    "....KDBBBDDDK......................",
    "...KDDBDDDDK.......................",
    "..KDDBDDDDK........................",
    "..KDBDDDDK.........................",
    ".KDDDDDDDK.........................",
    "KDDDDDDDK..........................",
    ".KKKKKKK..........................."
  ] };

  const pin = { x: 20, y: 26, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KYYYGGK..",
    ".KYYYDYGGK.",
    "KHGYDDDGGHK",
    "KHGDAAADGHK",
    "KHHGDDDGHHK",
    ".KHHGDGHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 3, 1, 1);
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
    const t = frame % 60;
    const k = (t + 29) % 60;
    const open = Math.min(1, Math.max(0, (k - 5) / 16), Math.max(0, (56 - k) / 14));
    const angle = (1 - open) * Math.PI * .97;
    paint(handle);
    tilt(razor, 25, 31, angle);
    paint(pin);
    if (k > 23 && k < 39) {
      const x = 35 + Math.round((k - 24) * .8);
      shine(x, 61 - x, k > 27 && k < 36 ? 3 : 1);
    }
    return canvas;
  };
})();
return safetyrazor_16bit;
},
function(){
const manawell_16bit = (() => {
  // 魔力を補給　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const cup = { x: -1, y: 11, rows: [
    "....................KKKKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKYYYYYYYYYYYKKKKKKKKKK...........",
    ".........KKKKKKYYYYYYYKKKKKKKKKYYYYYYYKKKKKK.........",
    "........KKKKYYYYKKKKKKKKKKKKKKKKKKKKKYYYYKKKK........",
    ".......KKKYYYKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYKKK.......",
    "......KKKYYYKKKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYKKK......",
    ".....KKKYYYKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYKKK.....",
    "....KKKJJYYYKKKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYJJKKK....",
    "...KKKGGGJYYYKKKKKKKKKKKKKKKKKKKKKKKKKKKYYYJGGGKKK...",
    "..KKKGGGJJJJYYYYKKKKKKKKKKKKKKKKKKKKKYYYYJJJJGGGKKK..",
    ".KKKGGGJJJOOJJJYYYYYYYKKKKKKKKKYYYYYYYJJJGGJJJGGGKKK.",
    ".KKJGGJJKKOOabbJJJJJJYYYYYYYYYYYJJJJJJbbaGGKKJJGGJKK.",
    "KKKGGGJKKKOOObbbbbbbbJJJJJJJJJJJbbbbbbbaGGGKKKJGGGKKK",
    "KKJGGJJKKKDOOabbbbbbbbbbbbbbbbbbbbbbbbbaGGDKKKJJGGJKK",
    "KKJGGJKKKKKOOObbbbbbbbbbbbbbbbbbbbbbbbbaGGKKKKKJGGJKK",
    "KKJGGJKK.KKDOObbbbbbbbbbbbbbbbbbbbbbbbbGGGKK.KKJGGJKK",
    "KKJGGGKKKKKDOOabbbbbbbbbbbbbbbbbbbbbbbaGGDKKKKKGGGJKK",
    "KKJJGGJKKKKDOOObbbbbbbbbbbbbbbbbbbbbbbaGGDKKKKJGGJJKK",
    "KKKJGGGKKKKDDOOabbbbbbbbbbbbbbbbbbbbbbGGGDKKKKGGGJKKK",
    ".KKJJGGGKKKKDOOabbbbbbbbbbbbbbbbbbbbbbGGDKKKKGGGJJKK.",
    ".KKKJJGGGGKKDOOOabbbbbbbbbbbbbbbbbbbbaGGDKKGGGGJJKKK.",
    "..KKKJJJGGGGDDOOaabbbbbbbbbbbbbbbbbbbGGGDGGGGJJJKKK..",
    "...KKKJJJJGGGDOGGaabbbbbbbbbbbbbbbbbaGGGGGGJJJJKKK...",
    "....KKKJJJJJJJDGGGGabbbbbbbbbbbbbbbGGGGGJJJJJJKKK....",
    ".....KKKKKJJJJJOGGGGabbbbbbbbbbbbGGGGGJJJJJKKKKK.....",
    "......KKKKKKKKKKDDGGGGaaaabbbbGGGGGGDKKKKKKKKKK......",
    ".........KKKKKKKKDDGGGGaaaaaGGGGGGDDKKKKKKKK.........",
    "...............KKKDDDGGGGaGGGGGaDDDKKK...............",
    "................KKKKDDGGGGGGGDDDDKKKK................",
    ".................KKKKKDDGGGDDDDKKKKK.................",
    "...................KKKHGGDDDGOHKKK...................",
    "...............KKKKKKKHGGGGGGOHKKKKKKK...............",
    ".............KKKKKKKKGGGGGGGGGOOKKKKKKKK.............",
    "............KKKKGGYYYYYYYYYYYGGGGGGOOKKKK............",
    "............KKOGGYYYFFFFFYYYYYGGGGGGOOOKK............",
    "...........KKKGGGGYYYYYYYYYYYGGGGGGGGOOKKK...........",
    "...........KKHOGGGGGGGGGGGGGGGGGGGGGOOOHKK...........",
    "...........KKKHHGGGGGGGGGGGGGGGGGGGOOHHKKK...........",
    "............KKKHHHHHHGGGGGGGGGOOHHHHHHKKK............",
    ".............KKKKHHHHHHHHHHHHHHHHHHHKKKK.............",
    "..............KKKKKKKKHHHHHHHHHKKKKKKKK..............",
    "................KKKKKKKKKKKKKKKKKKKKK................",
    ".....................KKKKKKKKKKK....................."
  ] };

  const moon = { x: 17, y: 22, rows: [
    "......K..........",
    "....KKYK.........",
    "...KYYK..........",
    "..KYYYK..........",
    ".KYYYK...........",
    ".KYYYK...........",
    "KYYYYK...........",
    "KYYYYYK..........",
    "KYYYYYK..........",
    "KGYYYYYK.......K.",
    "KJYYYYYYKK...KKJK",
    ".KGYYYYYYYKKKGGK.",
    ".KGGYYYYYYYGGGGK.",
    ".KJGGGYYYGGGGGJK.",
    "..KJGGGGGGGGGJK..",
    "...KJJJGGGJJJK...",
    "....KKKJJJKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 21) % 48;
    const fill = Math.max(0, Math.min(1, (k - 5) / 27, (46 - k) / 7));
    paint(cup);
    const h = Math.round(15 * fill);
    for (let j = 0; j < h; j++) {
      const w = 8 + Math.round(j * .31);
      span(25 - w, 35 - j, 2 * w + 1, j === h - 1 ? "n" : j >= h - 4 ? "d" : "c");
      if (j > 1) dot(27 - w, 35 - j, "X");
    }
    paint(moon);
    for (let i = 0; i < 4; i++) {
      const age = k - 6 * i;
      if (age < 0 || age > 15) continue;
      const x = 25 + Math.round((i - 1.5) * (10 - .45 * age));
      const y = 1 + Math.round(age * 1.28);
      disk(x, y, 2, "c");
      disk(x, y, 1, "n");
      dot(x, y - 2, "W");
    }
    if (k >= 30 && k < 41) shine(23, 33, 2 + k % 3, "W");
    return canvas;
  };
})();
return manawell_16bit;
},
function(){
const copydocs_16bit = (() => {
  // 複製する　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const original = { x: -1, y: 0, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaKKK...........",
    "KKabbbbbbbbbbbbbbbbbbbbbbaaKKK..........",
    "KKabbbbbbbbbbbbbbbbbbbBbbbaaKKK.........",
    "KKabbCCCCCCCCCCCCCCCCCBBAbbaaKKK........",
    "KKabbCWWWWWWWWWWWWWWWWBBAAbbaaKKK.......",
    "KKabbCWWWWWWWWWWWWWWWWBBAAAbbaaKKK......",
    "KKabbCWWWWWWWWWWWWWWWWBBAAAAbbaaKKK.....",
    "KKabbCWWWWWWWWWWWWWWWWBBAAAAAbbbaKKK....",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAbbbaKKK...",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAAbbbaKKK..",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAAAbbbaKKK.",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAAAAbbbaKKK",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAAAAAbbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWBBAAAAAAAAAAAbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWBBBBBBBBBBBBBbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWBBBBBBBBBBBBBBbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWCCCWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaKK",
    "KKabbCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCbbaKK",
    "KKabbCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCbbaKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const copy = { x: 0, y: 1, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKK.............",
    "KaaaaaaaaaaaaaaaaaaaaaaaaK............",
    "KaccccccccccccccccccccccaaK...........",
    "KacccccccccccccccccccccccaaK..........",
    "KaccdddddddddddddddddQdWccaaK.........",
    "KaccdnnnnnnnnnnnnnnnnQQWWccaaK........",
    "KaccdnnnnnnnnnnnnnnnnQQWWWccaaK.......",
    "KaccdnnnnnnnnnnWWnnnnQQWWWWccaaK......",
    "KaccdnnnnnnnnnWWWnnnnQQWWWWWccaaK.....",
    "KaccdnnnnnnnnWWWnnnnnQQWWWWWWccaaK....",
    "KaccdnnnnnnnWWWnnnnnnQQWWWWWWWccaaK...",
    "KaccdnnnnnnWWWnnnnnnnQQWWWWWWWWccaaK..",
    "KaccdnnnnnWWWnnnnnnnnQQWWWWWWWWWccaaK.",
    "KaccdnnnnWWWnnnnnnnnnQQWWWWWWWWWWccaaK",
    "KaccdnnnWWWnnnnnnnnnnQQWWWWWWWWWWWccaK",
    "KaccdnnWWWnnnnnnnnnnnQQQQQQQQQQQQQccaK",
    "KaccdnWWWnnnnnnnnnnnnQQQQQQQQQQQQQQcaK",
    "KaccdnWWnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaccddddddddddddddddddddddddddddddccaK",
    "KaccddddddddddddddddddddddddddddddccaK",
    "KaccddddddddddddddddddddddddddddddccaK",
    "KaccccccccccccccccccccccccccccccccccaK",
    "KaccccccccccccccccccccccccccccccccccaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const plus = { x: 7, y: 13, rows: [
    "........KKKKKKK........",
    ".......KVVVVVVVK.......",
    "......KVUUUUUUNVK......",
    "......KVULLUUUNVK......",
    "......KVULLUUUNVK......",
    "......KVULLUUUNVK......",
    "..KKKKKVULLUUUNVKKKKK..",
    ".KVVVVVVULLUUUNVVVVVVK.",
    "KVULLLLLLLLLUUUUUUUUNVK",
    "KVULLLLLLLLLUUUUUUUUNVK",
    "KVUUUUUUULLUUUUUUUUUNVK",
    "KVUUUUUUULLUUUUUUUUUNVK",
    "KVUUUUUUULLUUUUUUUUUNVK",
    "KVNNNNNNULLUUUNNNNNNNVK",
    "KVVVVVVVULLUUUNVVVVVVVK",
    ".KVVVVVVULLUUUNVVVVVVK.",
    "..KKKKKVULLUUUNVKKKKK..",
    "......KVUUUUUUNVK......",
    "......KVUUUUUUNVK......",
    "......KVNNNNNNNVK......",
    "......KVVVVVVVVVK......",
    ".......KVVVVVVVK.......",
    "........KKKKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 28) % 60;
    const u = Math.max(0, Math.min(1, (k - 6) / 16, (54 - k) / 12));
    paint(original);
    if (u > 0) paint(copy, Math.round(14 * u), Math.round(10 * u));
    if (k >= 21 && k < 44) {
      const y = k < 30 ? Math.round(-4 * Math.sin((k - 21) * Math.PI / 9)) : 0;
      paint(plus, 14, 10 + y);
    }
    return canvas;
  };
})();
return copydocs_16bit;
}
]);
