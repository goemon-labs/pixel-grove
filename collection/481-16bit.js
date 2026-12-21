window.pixelBatch("481-16bit",[
function(){
const mountaineer_16bit = (() => {
  // 雪山の登山家　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", n: "#bcf4ff",
    s: "#f39964", t: "#ffdab3"
  };

  const ridge = { x: 20, y: 25, rows: [
    "............................KKKKK....",
    "..........................KKCCBWWK...",
    "........................KKCCCWWWWKK..",
    "......................KKCCCWWWWWWWCK.",
    "....................KKCCWWWWWWWWWWCK.",
    "..................KKCCWWWWWWWWWWWWWK.",
    ".................KCCWWWWWWWWCCCWWWWK.",
    ".................KCCWWWWWWWWCCCCCCCK.",
    ".................KCWWWWWWWWCCCCCCCCK.",
    "................KCCWWWWWWWCCCAAACCCK.",
    "................KCCWWWWWWCCCCAAAAABK.",
    "...............KBCWWWCWWWCCCAAAAAAAK.",
    "...............KBCWWWCCWCCCCAAAAAAAK.",
    "..............KBBWWWCCCCCCCAAAAAABBK.",
    "..............KBCWWWCACCCCCAAABBBBBBK",
    ".............KBBWWWCAAAACCABBBBBBBBBK",
    "...........KKKBWWWCCAAAAAABBBBBBBBBBK",
    ".........KKCCWWWWWCAAAAAABBBBBBBBBBBK",
    "........KCCCWWWWWCCAAAAAABBBBBBBBBBBK",
    ".......KCCCWWWWCCCAAAAAAABBBBBBBBBBBK",
    ".......KCCWWCCCCCCAAAAAABBBBBBBBBBBBK",
    "......KCCCCCCCCAAAAAAAAABBBBBBBBBBBBK",
    ".....KCCCCCCAAAAAAAAAAAABBBBBBBBBBBK.",
    "....KCCCCCAAAAAAAAAAAAABBBBBBBBBBBK..",
    "...KBCCCAAAAAAAAAAAAAAABBBBBBBBBBK...",
    "..KBCCAAAAAAAAABBBBBBBBBBBBBBBBBK....",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK......",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const climber = { x: -1, y: 0, rows: [
    ".................KKKKKKK...............",
    ".............KKKKEEEEEEEKKK............",
    "...........KKRRRRRRRRRRREEEKK..........",
    ".........KKRRRRRRRRRRRRRRREEEKK........",
    "........KRRRPPPPPPPPPRRRRRRREEEK.......",
    ".......KRRRPPPPPPPPPPPRRRRRRREEEK......",
    "......KRRRPPPPPPPPPPPCCCCCRRRREEEK.....",
    "......KRRPPPPPPPPCCCCWWWWWCCCCEEEEK....",
    ".....KRRRPPPPPPCCWWWWWWWWWWWWWCCEEK....",
    "....KRRRPPPPPPCCWWWWWWDDDtttWWWCCEEK...",
    "....KRRRRPPPPCWWWWWsDDDDDDDDtttWWCEK...",
    "....KRRRRPPPCWWWWDDDDDDDDDDDDDDttWCEK..",
    "....KRRRRRPCWWWDDDDDDDDDDDDDDDDDDDWCK..",
    "....KRRRRRRCWDDDDDDDDDDDDDDDDOOOOODDK..",
    "...KMRRRRRCWDDDDDOOOOOODDDDDOYYFFYODCK.",
    "...KMRRRRRCDDDDDOYYYWWYODDDOGGFFFGOODK.",
    "...KMRRRRCDDDDDOGGGWWWGOODHGGGFFGGGOHDK",
    "...KMRRRRCDDDDHGGGWWWGGGOHHGGFFFGGGOHDK",
    "...KMERRRCDDDDHGGWWWGGGGOHHOFFFGGGOOHDK",
    "...KOEERRCDDDDHOWWWGGGGOOHDHFFGGGOOHDDK",
    "..KOYMERRCDDDDDHWWGGGGOOHDDDHOOOOOHDDDK",
    ".KOGGMEERRCDDDDDHOOOOOOHDDDDDHHHHHDDDK.",
    "KHGGGGMEERCWDDDDDHHHHHHDDDDDDDDDDDDDCK.",
    "KHGGGGMEEEECWDDDDPPPPDDDDDDDDDDDDDDsK..",
    "KHGGTIIMEEECWWsssPPPPDDtttttttttttsCK..",
    "KHGGTIIMMEEECWWsssttttttttHHHHtttsCK...",
    "KHGGTIIGMMEEEEEEEssstttttttttttssCK....",
    "KHGGTIIGGMRPPPRRREssssstttttssssCK.....",
    "KHGGTTGGGRPPPPPRRREMssssssssssCCKK.....",
    "KHGGTTGGGPPPPPPPRREERRMMsssCCCMMMMK....",
    "KHJJTTJJRRPPPPPRRRRERRRRRRMMMMMMMMK....",
    "KHJJTTJJRRRPPPRRRRREMRRRRRRRRMMMMMK....",
    "KHJJTTJJRRRRRRRRRRREMMMMMRRRRMMMMMK....",
    "KHGGTTGGMRRRRRRRRREEMMMMMMMMMMMMMMK....",
    "KHGGTTGGGRRRRRRRRREMRREEGMMMMMMMMMK....",
    "KHGGTTGGMMRRRRRRREMMRREYYYGGEEEMMMK....",
    "KHGGTTGGMMMMEEEEEMMRRRHYYYGGHEEEMK.....",
    "KHGGGGGGMMDMMMMMMMBBBBHYYYGGHEEMMK.....",
    "KHGGGGGGMMDDDMMMDDDDDDHHGGGHHBBDDK.....",
    "KHOGGGGGMMEEEEEDDDDDDDDHHHHHDDDDDK.....",
    ".KHOGGGGMMEEEEEEEEERRREEHHHDDDDDDK.....",
    "..KHOOOOOMMMMMMMEEEEEEEMMMMMMMMMMK.....",
    "...KHHHHHHKMMMMMMMMMMMMMMMMMMMMKK......",
    "....KKKKKKKBMMMMMMMMMMMMMMMKKKK........",
    ".........KKBBBMMMMMMMMMKKKK............",
    ".........KKBBBBBMMMBDKK................",
    ".........KKHHHHHHHHHHHK................",
    ".........KHJJJJJJJJJJHHK...............",
    "........KDJJJJJJJJJJJJHDK..............",
    "........KDJJJJJJJJJJJJHDK..............",
    "........KDTTTTTTTTTTTTTDK..............",
    ".........KDHHHHHHHHHHHDK...............",
    "..........KDDDDDDDDDDDK................",
    "...........KKKKKKKKKKK................."
  ] };

  const knee = { x: 21, y: 36, rows: [
    "........KKKKKKKKK....",
    "....KKKKDDDDDDDDDK...",
    ".KKKDDDDDBBBBBBDDK...",
    "KDDDDBBBBBDDDBBDDK...",
    "KDBBBBBBBDBBDDBDDK...",
    "KDBBBBBBKBBBBDKDDK...",
    "KDBBBBBBKBBBBDKDDK...",
    "KDBBBBBBKBBBBDKDDK...",
    "KDBBBBBBKBHHHHHHHK...",
    "KDDDDDDDKHJJJJJJHHK..",
    "KDDDDDDDHJJJJJJJJHHK.",
    ".KKKKKKDHJJJJJJJJHHDK",
    ".......KDTTTTTTTTTDK.",
    "........KDHHHHHHHDK..",
    ".........KDDDDDDDK...",
    "..........KKKKKKK...."
  ] };

  const axe = { x: 14, y: 10, rows: [
    "...................KK................",
    "..................KBBKK..............",
    "..................KCCBBKKK...........",
    "..................KCCCCBBBKK.........",
    "..................KBCCCCCCBBK........",
    ".................KBBCCCCCCCCBK.......",
    ".................KBBBCCCCCCCCBK......",
    ".................KBBBBBCCCCCCCBK.....",
    "..................KKBBBBCCCCCCCBK....",
    "....................KKKGGBCCCCCCBK...",
    "......................KGGGBBCCCCCBK..",
    ".......................KGGGBBCCCCCBK.",
    "........................KGGGGBBCCCBK.",
    "........................KDGGGGBBCCBK.",
    ".......................KDSSSGGGBBCCK.",
    "......................KDSSSDKGGKBCCK.",
    ".....................KDSSSDK.KKKBBCBK",
    "....................KDSSSDK.....KBBBK",
    "...................KDSSSDK.......KBBK",
    "..................KDSSSDK........KBBK",
    "............KKK..KDSSSDK..........KBK",
    ".........KKKJJJKKDSSSDK............K.",
    ".....KKKKOOOOOOOJSSSDK...............",
    ".KKKKMRRROOOOOOOJJSDMK...............",
    "KMRRRRRROOOOOOOOOJDMMK...............",
    "KMRRRRRROOOOOOOOOJHMMK...............",
    "KMRRRRRROOOOOOOOOJHMMK...............",
    "KMRRRRRRHOOOOOOOJJHMMK...............",
    "KMMMMMMMMOOOOOOOJHKKK................",
    "KMMMMMMMMHHHJJJHHHK..................",
    ".KKKKKKKDSHHHHHHHK...................",
    "......KDSSSDHHHKK....................",
    "......KDSSDKKKK......................",
    "......KDDDK..........................",
    ".......KKK..........................."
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
    const k = (t + 26) % 60;
    const climb = Math.max(0, Math.min(1, (k - 17) / 13, (52 - k) / 12));
    const stroke = Math.max(0, Math.min(1, (k - 8) / 5, (56 - k) / 10));
    const x = Math.round(3 * climb), y = -Math.round(5 * climb);
    paint(ridge);
    paint(climber, x, y);
    paint(knee, Math.round(climb), -Math.round(10 * climb));
    tilt(axe, 24, 36, -.46 + .47 * stroke, x, 0);
    if (k >= 13 && k < 18) shine(49, 28, 2, "n");
    return canvas;
  };
})();
return mountaineer_16bit;
},
function(){
const cannonfrog_16bit = (() => {
  // 砲台ガエル　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", W: "#fffefd",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const frog = { x: -2, y: 2, rows: [
    "................................KKKKKKKK.........",
    "............KKKKKKKK..........KKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKK.......KKKKUUUUUNKKKKK.....",
    ".........KKKKUUUUUNKKKKK....KKKUUUUUUUUUNKKKK....",
    "........KKKUUUUUUUUUNKKKK..KKKUUUUUUDDDUUNNKKK...",
    ".......KKKUUUUUUDDDUUNNKKKKKKUUUUDDDGGGDDDNVKK...",
    "......KKKUUUUDDDGGGDDDNVKKKKUUUUDDGGGGGGGDDNKKK..",
    "......KKUUUUDDGGGGGGGDDNKKKKUUUDDGGGGGKKKKDDNKK..",
    "......KKUUUDDGGGGGKKKKDDNNNNUUUDGGGGGKKKWWKDNKKK.",
    ".....KKKUUUDGGGGGKKKWWKDNUUVUUUDGGGGGKKKWWKDNVKK.",
    ".....KKVUUUDGGGGGKKKWWKDNVUVUUDGGGGGGKKKKKKGDVKK.",
    ".....KKVUUDGGGGGGKKKKKKGDVLVUUDGGGGGGKKKKKKGDVKK.",
    ".....KKVUUDGGGGGGKKKKKKGDVLVUUDGGGGGGKKKKKKGDVKK.",
    ".....KKVUUDGGGGGGKKKKKKGDVLVNUUDGGGGGKHHHHKDNVKK.",
    ".....KKVNUUDGGGGGKHHHHKDNVLLVNUDGGGGGGKKKKGDVKKK.",
    ".....KKKVNUDGGGGGGKKKKGDVLLLVVNDDGGGGGGGGGDDVKK..",
    "......KKVVNDDGGGGGGGGGDDVVLLLVVNDDGGGGGGGDDVKKK..",
    ".....KKKUVNNDDGGGGGGGDDVVVLLUVVVNDDDGGGDDDVVKKK..",
    ".....KKUVVVVNDDDGGGDDDVVLUUUUUVVVVNNDPPPPPPPVKK..",
    "....KKKUVUVPPPPPPPDVVVVUUUUUUUUUVVVVVPPPPPPPVKK..",
    "....KKUUVNUPPPPPPPVVVUUUUUUUUUUUUUVVVVVNNNNNVKK..",
    "....KKUUUVNUUUVVVVVUUUUUUUUUUUUUUUUUUUNNNNNVKKK..",
    "....KKUUUVNNUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVKK...",
    "...KKKUUUVVNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVKK...",
    "..KKKVUUUUVVNNNUUUUUUUUUUUUUUUUUUUNNNNNNNVVNKK...",
    "..KKUVUUUUUVVNNNNNUUUUUUUUUUUUUNNNNNNNNNVVUNKKK..",
    ".KKKUVUUUUUUVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVUNNKK..",
    ".KKUUVVVVUUUUUVVVVNNNNNNNNNNNNNNNNNVVVVNNVUNNKKK.",
    "KKKUUVVVVVUUUUUUVVVVVVNNNNNNNNNVVVVVVNNNNVUNNVKK.",
    "KKVUUUVVVVUUUUUIIIVVVVVVVVVVVVVVVVVIIINNVUUNNVKK.",
    "KKVUUUVVVVVUUUUIIIIIIIIVVVVVVVIIIIIIIINNVUUNNVKK.",
    "KKVUUUVLLVVUUUIIIIIIIIIIIIIIIIIIIIIIIIINVUUNNVKK.",
    "KKVNUUULLLVVUUIIIIIIIIIIIIIIIIIIIIIIIIIVUUNNNVKK.",
    "KKVNUUUVLLVVNUIIIIIIIIIIIIIIIIIIIIIIIIIVUNNNVKKK.",
    "KKKVNUUULLLVVNNIIIIIIIIIIIIIIIIIIIIIIIVUNNNNVKK..",
    ".KKVNNUUULLVVNNIIIIIIIIIIIIIIIIIIIIIIIUNNNNVKKK..",
    ".KKKVNNNUUVVVNNNIIIIIIIIIIIIIIIIIIIIINNNNNVVKKK..",
    "..KKVVNNNNNVVVNNNIIIIIIIIIIIIIIIIIIINNNNNNNNNKKK.",
    "..KKKNUUUUUUVVVVNNIIIIIIIIIIIIIIIIIUUUUUUUUUNNKKK",
    "..KKNUUUUUUUUUVVVVVVIIIIIIIIIIIIIUUUUUUUUUUUNNVKK",
    "..KKVNUUUUUUUUUUVVVVVVVVIIIIIVVKVNNNNNNNNNNNNVKKK",
    "..KKKVNNNNNNNNNNNNNNVVVVVVVKKKKKKVVVVVVVVVVVVKKK.",
    "...KKKVVVVVVVVVVVVVVKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKK....KKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKK............................"
  ] };

  const throat = { x: 13, y: 22, rows: [
    "..........KKKKK..........",
    ".......KKKOOOOOKKK.......",
    ".....KKYYYYYYYYYOOKK.....",
    "....KYYYYYYYYYYYYYOOK....",
    "...KYYFFFFFFFYYYYYYOOK...",
    "..KYYFFFFFFFFFYYYYYYOOK..",
    "..KYFFFFFFFFFFFYYYYYOOK..",
    ".KYYFFFFFFFFFFFYYYYYYOOK.",
    ".KYFFFFFFFFFFFFYYYYYYOOK.",
    "KHYYFFFFFFFFFFYYYYYYYOOHK",
    "KHYYFFFFFFFFFYYYYYYYYOOHK",
    "KHYYYYYFFFYYYYYYYYYYYOOHK",
    "KHOYYYYYYYYYYYYYYYYYOOOHK",
    "KHOYYYYYYYYYYYYYYYYYOOOHK",
    ".KHOYYYYYYYYYYYYYYYOOOHK.",
    ".KHOOYYYYYYYYYYYYYOOOOHK.",
    "..KHOOOYYYYYYYYYOOOOOHK..",
    "..KHHOOOOOOOOOOOOOOOHHK..",
    "...KHHHOOOOOOOOOOOHHHK...",
    "....KKHHHHOOOOOHHHHKK....",
    "......KHHHHHHHHHHHK......",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
  ] };

  const gun = { x: 18, y: 16, rows: [
    ".....................KKKKKK......",
    "....................KGGGGGOK.....",
    "................KKKKGYYYGGGOK....",
    ".....KKKKKKKKKKKHHHGYYYYYDDDOK...",
    "....KHHHHJJHHHHOOOGYYYYDDDKKKDK..",
    "...KHHOOOJYOOOOOOOGYYYDDDKKKSKDK.",
    "...KHOOOOJYOOGGIIIIIYYDDKKKSSSKK.",
    "..KHOOOGGJJYGGGIIIIIYYDDKKKKSKKHK",
    ".KHHGGGGGGJYGGGGGGGGGDDKKKKKKKKKK",
    ".KHOGGGGGGJYGGGGGHGGGDDKKKKKKKKKK",
    "KHOOGGGGGGJYGGGGGHGGGDDKKKKKKKKKK",
    ".KHOGGGGGOJJYOOOOHOGGGDDKKKKKKKHK",
    ".KHOOOOOOOJJYOOOOOHOGGDDKKKKKKKK.",
    "..KHOOOOOOJJYOOOOOHHOGDDDKKKKKDK.",
    "...KOOOOOOOJJOOHHHHHHOODDDKKKDK..",
    "...KHHHHHHHJJHHHHHHHHHOOODDDHK...",
    "....KHHHHHHJJKKKKKKKKHHHHHHHK....",
    ".....KKKKKKKK........KKHHHKK.....",
    ".......................KKK......."
  ] };

  const ball = { x: 43, y: 18, rows: [
    ".....KKKKK.....",
    "...KKcccccK....",
    "..KdnnndddcK...",
    ".KdnWWWndddcK..",
    ".KnnWWWnnddccK.",
    "KddnWWWnddddcK.",
    "KdddnnndddddcQK",
    "KdddddddddddcQK",
    "KQdddddddddccQK",
    ".KdddddddddcQK.",
    ".KQdddddddcQQK.",
    "..KQQcccccQQK..",
    "...KQQQQQQQK...",
    "....KKQQQKK....",
    "......KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 20, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 26) % 48;
    const charge = Math.max(0, Math.min(1, (k - 3) / 17, (25 - k) / 5));
    const recoil = Math.max(0, 1 - Math.abs(k - 26) / 7);
    const x = -Math.round(3 * recoil), y = -Math.round(4 * Math.sin(recoil * Math.PI));
    paint(frog, x, y);
    const w = Math.round(12 + charge * 13);
    for (let j = 0; j < w; j++) {
      const row = throat.rows[Math.floor(j * throat.rows.length / w)];
      for (let i = 0; i < w; i++) dot(x + 25 + i - Math.floor(w / 2), y + 22 + j, row[Math.floor(i * row.length / w)]);
    }
    paint(gun, x - Math.round(2 * recoil), y);
    if (k >= 22 && k < 31) paint(ball, Math.round(.8 * (k - 25)), -Math.round(3 * Math.sin((k - 22) * Math.PI / 10)));
    return canvas;
  };
})();
return cannonfrog_16bit;
},
function(){
const hammerhead_16bit = (() => {
  // シュモクザメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", a: "#202e63", b: "#2a56ae", c: "#258ee8"
  };

  const tail = { x: -1, y: -1, rows: [
    "....K.....................",
    "...KaK....................",
    "...KaaK...................",
    "...KaSaK..................",
    "...KaSSaK.................",
    "...KabSSaK................",
    "...KabSSSaK...............",
    "...KaabSSSaK..............",
    "...KaabSSSaaK.............",
    "...KaabbSSSaaK............",
    "...KaabbSSSSaaK...........",
    "...KaabbbSSSSaaK..........",
    "...KaaabbSSSSSaK..........",
    "....KaabbSSSSSaaK.........",
    "....KaabbbSSSSSaK.........",
    ".....KaabbSSSSSaaK........",
    ".....KaabbbSSSSSaaK.......",
    "......KaabbSSSSSSaK.......",
    "......KaabbbcSSSSaaK......",
    ".......KaabbccSSSSaK......",
    ".......KaabbbcSSSSaaK.....",
    "........KaabbccSSSSaaK....",
    "........KaabbbccbSSaaK....",
    ".......KaabbbbcccbbSaaK...",
    "......KaabAAbccccbbaaaK...",
    ".....KaaaAAAccccccbbaaaK..",
    "....KaaaAAAccccccbbaaaaK..",
    "....KaabAAcccccbbaaaaaaaK.",
    "...KaabAAAcccbbaaaaaaaaaK.",
    "..KaabAAAccbaaaaaaaaaaaaK.",
    ".KaaaAAAcbaaaaaaaaaaaaaaK.",
    "KaaabAAaaaaaaKKKKaaaaaaaaK",
    "KaabbaaaaaKKK....KKKKKaaaK",
    ".KaaaaaKKK............KKK.",
    ".KaaKKK...................",
    "..KK......................"
  ] };

  const shark = { x: 8, y: 9, rows: [
    "...........K...............................",
    "..........KaKK.............................",
    "..........KaaaKK...........................",
    "..........KaaaaaK..................K.......",
    "..........KaabaaaK................KaK......",
    "...........KabbaaaK..............KaaK......",
    "...........KabbbaaaK...........KKaaaK......",
    "...........KabbbbaaK..........KaaaaaK......",
    "...........KaabbbbaaK........KaabaaaK......",
    "...........KaabSSSSaaKKKK...KaabbaaaK......",
    "...........KaSSSSSSSSSSSSKKKabbbbaaaK......",
    ".........KKSSSSSSSSSSSSSSSSSbbbbbaaaK......",
    ".......KKSSSSSSSSSSSBSSBSSSSSbbbbaaaK......",
    ".....KKSSSSSSSSSSSSBSSBSSSSSSSbbbaaaK......",
    "....KSSSSSSSSSSSSSSBSSBSSSSSSSSbbaaaK......",
    ".....KSSSSSBBBBSSSBSSBSSSSSSSSSSbbaaaKKK...",
    ".....KSBBBBBBBBBBBBBSBSSSSSSSSSSSbbaaaaaKK.",
    "....KBBBBBBBBBBBDBBBBBBBBSSSSSSSSSbaaaaaaaK",
    "....KKBAABBBDDDDDDBBBBBBBBBBSSSSSSSbaaaaaK.",
    "...KaaaaADDDDSSSDBBBBBBBBBBBAAASSSSSbaaaK..",
    "....KaaaSDSSSSSSDBBBBBAAAAAAAAAAASSSSaaK...",
    ".....KaaDSSSSSSDAAAAAAAAAAAAAAAAAAASSSK....",
    "......KKDSSSSSSDAAAAAAAAAAAAAAACCCCAAK.....",
    ".......KSSSSSSDCCCCCCCCCCCCCCCCCCCAAK......",
    "......KDSSSSSSDAACCCCCCCCCCCCCCCCAAK.......",
    "......KSSSSSSDaaAAACCCCCCCCCCCCCAAK........",
    ".....KDSSSSSSDaaaSAAACCCCCCCCCAAAK.........",
    ".....KSSSSSSDKaaaaaSSAAACCCCCAAKK..........",
    "....KDSSSSSDDKKKKKaaaaaaAACCAAK............",
    "...KDSSSSDDDK.....KKKKKKKaaAAK.............",
    "...KDSSDDDDDK............KKKK..............",
    "..KDSDDDDDKK...............................",
    ".KDDDDDKKK.................................",
    "KDDKKKK....................................",
    ".KK........................................"
  ] };

  const hammer = { x: 19, y: 11, rows: [
    "...........................KKK.......",
    "..........................KDDDKKK....",
    ".........................KDSSSDDDK...",
    ".........................KSSSSSSSDK..",
    "........................KDSSSSASSDK..",
    ".......................KDSSSSAAKKSDK.",
    "......................KDSSSSSAKWWKDK.",
    "......................KDSSSSAAKWWKSDK",
    "....................KKDSSSSAAAKHHKSDK",
    "...................KDDSSSSSAAAAKKSDDK",
    ".................KKDSSSSSSAAAAASDDDK.",
    "...............KKDDSSSSSSAAAAAADDDDK.",
    "..............KDDDSSSSSSAAAAACDDDKK..",
    "............KKDDSSSSSSSAAAAACDKKK....",
    "...........KDDDSSSSSSSAAAAACCDK......",
    "..........KDDDSSSSSSSAAAAACCDK.......",
    "..........KDDDSSSSSSAAAAACCCDK.......",
    "..........KDDSSSSSSAAAAACDCDK........",
    ".........KDDDSSSSSAAAAACDCCDK........",
    ".........KDDDSSSSAAAAACDCCDK.........",
    ".........KDDSSSSAAAAACCDCCDK.........",
    ".........KDDSSAAAAAACCDCCDK..........",
    "........KDDDAAAAAAACCDCCDDK..........",
    "........KDAAAAAAAACCDCCDDK...........",
    ".....KKKAAAAAAAAACCCCDDDK............",
    "...KKDAAAAAAAAAAACCCDDDK.............",
    "..KDAAAAAAAAAAAACCCDDKK..............",
    "..KDDSAAKKKAAAAACDDDK................",
    ".KDDDSSKKWWKAASCDDDK.................",
    ".KDDDSSKKWWKSSSDDKK..................",
    "KDDDDSSKKKKKSSDDK....................",
    ".KDDDSSKHHHKPPPK.....................",
    "..KDDSSSKKKSPPPK.....................",
    "...KDDDDSSSSDDK......................",
    "....KDDDDDDDDDK......................",
    ".....KKKKDDDDK.......................",
    ".........KKKK........................"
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
    const a = t * Math.PI / 24;
    const sway = Math.sin(a);
    tilt(tail, 16, 25, .25 * Math.sin(a * 2));
    paint(shark);
    tilt(hammer, 36, 29, .15 * sway, 0, Math.round(1.5 * Math.cos(a)));
    return canvas;
  };
})();
return hammerhead_16bit;
},
function(){
const starcloak_16bit = (() => {
  // 星夜のマント　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    H: "#733828", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", f: "#49266a",
    g: "#7241b1", i: "#cbb7ff"
  };

  const cloth = { x: -2, y: -2, rows: [
    "................................KKKKKKKKKKKKKKKK......",
    "..............................KKKKKKKKKKKKKKKKKKK.....",
    "............................KKKKKDDDDDDDDDDDDDDKKK....",
    "..........................KKKKKDDDDDDDDbbbbbbDDDKKK...",
    "........................KKKKKDDDbbbbbbbbbbbbbbDDDKKK..",
    "......................KKKKKDDDbbbccbbbbbbbbbbbbbDDKK..",
    ".....................KKKKDDDDbbccccbbbbbbbbbbbbbbDKKK.",
    "....................KKKDDDDbbcccccbbbbbbbbbbbbbbbbDKKK",
    "....................KKDDDbbcccccbbbbbbbbbbbbbbbbbDDDKK",
    "....................KKDDbcccccbbbbbbbbbbbbbbbbbbbDDKKK",
    "...................KKKDDbcccbbbbbbbbbbbbbbbbbbbbDDDKK.",
    "...................KKDDbbbbbbbbbbbbbbbbbbbbbbbbDDDDKK.",
    "...................KKDDbbbbDbbbbbbbbDDbbbbbbbbDDDfDKKK",
    "...................KKDbbbDDDDDbbbbbDDDDDbbbbbbDDDfDDKK",
    "..................KKKDbDDDbcDDDDbDDDDaDYDDDbbDDDffDDKK",
    "..................KKDDDDbbbcbDDDDDDbbaYaDDDDDDDffDDKKK",
    "..................KKDDabbbccbaaDDbbbaaYaggDDDDDffDDKK.",
    "..................KKDabbbccbbaabbbbbaYagggffDDffDDKKK.",
    ".................KKKDabbcccbaabbbbbbaYagggffffffDDKK..",
    ".................KKDaabbccbaaabbbbbaYaggggfffffDDKKK..",
    "................KKKDabbcccbaabbbbbbaYaggggfffffDDKK...",
    "................KKDaabccccaaabbbbbaYagggggffffDDKKK...",
    "................KKDaabcccaaabbbbbbaaagggggffffDDKK....",
    "...............KKKaabccccaaabbbbbaaaaggggffffDDKKK....",
    "...............KKDaabcccaaabbbbbbaaaaggggffffDDKK.....",
    "..............KKKDabccccaaabbbbbaaaaaggggfffDDKKK.....",
    "..............KKDaabcccaaabbbbbbaaaagggggfffDDKK......",
    "..............KKDaaccccaaabbbbbbaaaagggggffDDDKK......",
    ".............KKKaabcccaaaabbbbbbaaaagggggffDDDKK......",
    ".............KKDaaccccaaaabbbbbbbaaagggggffDDDKK......",
    "............KKKDaacccaaaaabbbbbbbaaagggggffDDDKK......",
    "............KKDaacccaaaaaabbbbbbbaaagggggffDDDKK......",
    "............KKDaaccaaaaaaabbbbbbbaaggggggffDDKKK......",
    "...........KKKaaccbaaaaaabbbbbbbbaaggggggffDDKK.......",
    "...........KKDaacbaaaaaaabbbbbbbbaagggggfiiDDKK.......",
    "..........KKKaacbbaaaaaaabbbbbbbbbagggggfiiDDKK.......",
    ".........KKKDabbbbaaaaaaabbbbbbbbbaggggffiiiDKK.......",
    ".......KKKKKabbbbbaaaaaaabbbbbbbbbaggggfffiiDKK.......",
    "......KKKKaabbbbbbbaaaaaabbbbbbbbbaaggggffiiiKKK......",
    "....KKKKDaabbbbbbbbaaaabbbbbbbbbbbaaggggfffiiDKK......",
    "..KKKKKDaabbbbbbbbbaabbbbbbbbbbbbaaGgggggffiiDKKK.....",
    ".KKKKDaaabbbbbbbbbbbbbbbbbbbbbbbbaaGgggggffiiiDKK.....",
    "KKKDDaaabbbbbbbbbbbbbbbbbbbbbbbbbaGagggfffffiiDKKK....",
    "KKDDaOOOabbbbbbbbbbbbbbabbbbbbbbbaGggfffffffiiiDKK....",
    "KKKDDOOOOOabbbbbbbbbbaaaabbbbbbbaaGffffDfffffiiDKKK...",
    ".KKKKDDOOOOOabbbbbbaaaGGGabbbbbbaGfffDDDDDfffiiDDKK...",
    "..KKKKKDDOOOOOabbaaaGGGGGGGabbbbaGffDDDKKDDDfffDDKKK..",
    "....KKKKKDDOOOOOaaGGGGGDGGGGabbaaGfDDDKKKKKDDDffDDKK..",
    "......KKKKKDDOOOGGGGGDDKKDGGGGbaGDDDDKKKKKKKKDDDDDKKK.",
    "........KKKKKDDOGGGDKKKKKKKGGGGGGDDDDKK...KKKKKDDDDKK.",
    "..........KKKKKDDKKKKKKKKKKKKGGGGDDDKKK.....KKKKKDDKK.",
    "............KKKKKKKKK.....KKKKKGGDDKKK........KKKKKKK.",
    "..............KKKK..........KKKKKDKKK...........KKKK..",
    "..............................KKKKKK..................",
    "................................KKK..................."
  ] };

  const moon = { x: 33, y: -1, rows: [
    ".......K...........",
    ".....KKYK..........",
    "....KYYK...........",
    "...KYYYK...........",
    "..KYYYK............",
    ".KHYYYK............",
    ".KYYYYK............",
    ".KYYYYYK...........",
    "KHYYYYYK.........K.",
    "KHGYYYYYK.......KHK",
    "KHHYYYYYYKK...KKHHK",
    ".KHGYYYYYYYKKKGGHK.",
    ".KHGGYYYYYYYGGGGHK.",
    ".KHHGGGYYYGGGGGHHK.",
    "..KHHGGGGGGGGGHHK..",
    "...KHHHHGGGHHHHK...",
    "....KHHHHHHHHHK....",
    ".....KKKHHHKKK.....",
    "........KKK........"
  ] };

  const jewel = { x: 39, y: 6, rows: [
    "...KKK...",
    "..KGGGK..",
    ".KYYYGGK.",
    "KHYYYGGHK",
    "KHYYYGGHK",
    "KHHGGGHHK",
    ".KHHHHHK.",
    "..KHHHK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const wave = y => 5 * Math.sin(a - .11 * y) * (y / 49) ** 2;
    bend(cloth, (j, y) => wave(y));
    paint(moon);
    paint(jewel);
    const stars = [[10,39],[17,41],[24,39],[29,33],[33,24]];
    stars.forEach(([x, y], i) => {
      const age = (t + 72 - 9 * i) % 72;
      const r = age < 13 ? 1 + Math.round(2 * Math.sin(age * Math.PI / 13)) : 1;
      shine(x + Math.round(wave(y)), y, r, age < 13 ? "W" : "A");
    });
    return canvas;
  };
})();
return starcloak_16bit;
},
function(){
const custardtart_16bit = (() => {
  // いちごのタルト　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const tart = { x: -2, y: 9, rows: [
    "........................KKKKKKK........................",
    ".....................KKKKKKKKKKKKK.....................",
    "...............KKKKKKKKKKMMMMMKKKKKKKKKK...............",
    ".............KKKKKKKKKJMMRRRRRMMJKKKKKKKKK.............",
    "............KKKKMRRMMMMMRYYRRRRMMMMMRRMKKKK............",
    ".........KKKKKMRRRRRRRTRRYYPPPRRORRRRRRRMKKKKK.........",
    "........KKKKKKRRYYRPRRMMRFPPPPRMMRYYRRRRRKKKKKK........",
    ".......KKKJJJMRRYYPPPRRYRRPPPRRYMRFYPPRRRMJJJKKK.......",
    ".....KKKKHOOOMRRPPPPPRRFMRPPPRMFRRPPPPPRRMOOOHKKKK.....",
    "....KKKKKTTMMORRRFPPPPRMFRRPRRFMRPPPPPRRRTMMOOKKKKK....",
    "...KKKJJJMMMRRMFRRRPPPRMFMRPRMFMRPPPRRRFMRRMMMJJJKKK...",
    "...KKHOOMMRRPPRRMFRRRPPRFFRRRFFMPPRRRFMRRPPRRMMOOHKK...",
    "...KKTTTMRYYPPPPRMFFRRRRMFMRMFMRRRRFFMRPFYPRRRMTOOKK...",
    "..KKKTTMRRYYPPPPPPRMFFRRMFFMFFMRRFFMRPPPYYPPRRRMOOKKK..",
    ".KKKJJIYMRRPPFPPPPPPRMFFFFFFFFFFFMRPPPPPPPPPRRMYIOHKKK.",
    ".KKHOIIYMMMRRRRRRRRRRRMFFFFFFFFFMRRRRRRRRRRRMMMYIIHHKK.",
    ".KKTTIYYYMMMMMMMFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMYYYIHOKK.",
    "KKKTIIYYMMMRRRRRRRRRRRMFFFFFFFFFMRRRRRRRRRRRMMMYYIIOKKK",
    "KKHTIIYYMRYYPPPPPPPPRMFFFFFFFFFFFMRPPPPPYFPPRRMYYIIOHKK",
    "KKHOIIIMRRYYPPPPPPRMFFRRMFFFFFMRRFFMRPPPYYPPRRRMIIIOHKK",
    "KKHOTIIYMRRRPPFPRRFFRRRRMFFRFFMRRRRFFRRPPPPRRRMYIIOOHKK",
    "KKKHTIIIMMRRPPRRMFRRRRPRFFRRRFFMPRRRRFMRRPPRRMMIIIOHKKK",
    ".KKHTTIIIMMMRRMFRRRRPPRMFFRPRFFMRPPRRRRFMRRMMMIIIJJHKK.",
    ".KKHOOOIIIYMMYRRRRPPPPRMFRRPRRFMRPPPPFRRRYMMYIIIHHHHKK.",
    ".KKHOOOTIIIIYMRRYYPPPRRFFRPPPRMFRRYYPPPRRMYIIIIOOHOHKK.",
    ".KKKHOOTTIIIIMRRYYPPFRRYRRPPPRRYMRYYPPRRRMIIIIHOOOHKKK.",
    "..KKHJHTTTOIIIRRRRRPRRMMRYYPPFRMMRRPRRRRRIIITTHJJJHKK..",
    "..KKHHHOOOOTTTMRRRRRRRIRRYYPPPRRIRRRRRRRMTHOOOHHHHHKK..",
    "..KKKHHOOOHTTTOOMRRRMMMMRRRRRRRMMMMRRRMTTTHOOOOOHHKKK..",
    "...KKKHHOOHOOOOOHTTTTOOMMRRRRRMMTTTOOTHOOOOHOOOHHKKK...",
    "....KKKHJJHOOOOOHHTTTOOHTMMMMMTHTTTOOHHOOOOHJJJHKKK....",
    ".....KKHHHHHOOOHTHOOOOOHHTTTOOHHOOOOOHTHOOOHHHHHKK.....",
    ".....KKKKHHHJJJHHHOOOOOHHOOOOOHHOOOOOHHHJJJHHHKKKK.....",
    "......KKKKKHHHHHHHHOOOHTHOOOOOHTHOOOHHHHHHHHKKKKK......",
    "........KKKKKHHHHHHJJJHHHHOOOHHHHJJJHHHHHHKKKKK........",
    "..........KKKKKKKHHHHHHHHHJJJHHHHHHHHHKKKKKKK..........",
    "............KKKKKKKKHKKHHHHHHHHHKKHKKKKKKKK............",
    "................KKKKKKKKKKKHKKKKKKKKKKK................",
    "...................KKKKKKKKKKKKKKKKK...................",
    "..........................KKK.........................."
  ] };

  const cream = { x: 13, y: 2, rows: [
    "................BB......",
    ".............BBBWCB.....",
    "...........BBCWWWCB.....",
    "..........BCWWWWCB......",
    "..........BWWWWWCB......",
    ".........BCWWWWCCB......",
    ".........BWWWWWCCB......",
    ".......BBWWWWWCCB.......",
    "......BWWWWWWWCCB.......",
    ".....BWWWWWWWCCCB.......",
    "....BWWWWWWWWCCWCB......",
    "....BWWWWWWWCCCWCCBBB...",
    "....BWWWWWWWCCWWCCWWWB..",
    "....BCWWWWWCCCWCCCWWWWB.",
    "...BBBCWWWWWCWCCCWWWWWAB",
    "..BCCWACCWWWCCCCWWWWWWAB",
    ".BCCWWAAWWCCCWWWWWWWWAAB",
    ".BCCCWWAAAAWWWWWWWAAAAB.",
    "BSCCCCCCCAAAAAAAAAAABB..",
    ".BSCCCCCCCCCAAAAASSSBB..",
    ".BSSSSCCCCCCCASSSSSASSB.",
    "..BASSSSSSSSSSSSSAAASSB.",
    ".BBAAAAASSSSSAAAAAAASSBB",
    "..BBBAAAAAAAAAAAAASSBBB.",
    "..BBBBBBAAAAAAASSBBBBBB.",
    "...BBBBBBBBBBBBBBBBBBB..",
    ".....BBBBBBBBBBBBBBB....",
    ".........BBBBBBB........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 31) % 60;
    paint(tart);
    const count = Math.round(cream.rows.length * Math.min(1, k / 28, (60 - k) / 13));
    for (let j = cream.rows.length - count; j < cream.rows.length; j++) {
      const row = cream.rows[j];
      const edge = count - cream.rows.length + j;
      const dx = edge < 4 ? Math.round((4 - edge) * Math.cos(k * Math.PI / 6)) : 0;
      for (let i = 0; i < row.length; i++) dot(cream.x + i + dx, cream.y + j, row[i]);
    }
    if (k >= 29 && k < 39) shine(20, 14, 2);
    return canvas;
  };
})();
return custardtart_16bit;
},
function(){
const forklift_16bit = (() => {
  // 倉庫のフォークリフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", o: "#ff6b22"
  };

  const truck = { x: -1, y: -1, rows: [
    "..............................KK.......",
    ".............................KKKK..KK..",
    "............................KKDDKKKDDK.",
    "......KKKKKKKKKKKKKKKKKKKKKKKKBDKKDBBDK",
    ".....KDDDDDDDDDDDDDDDDDDDDDDKKBDKKDSBDK",
    "....KDBBBBBBBBBBBBBBBBBBBBBDDKBDKKDSBDK",
    "...KKDBBBBBBBBBBBBBBBBBBBBBDDKBDKKDSBDK",
    "....KKDDDDDDDDDDDDDDDDDDDDDDKKBDKKDSBDK",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKBDKKDSBDK",
    "......KDDDKKKKKKKKKKKKKKKDDDKKBDKKDSBDK",
    "......KDDDK.............KDDDDKBDKKDSBDK",
    "......KDDDK.............KDDDDKBDKKDSBDK",
    ".....KDDDDK..............KDDDKBDKKDSBDK",
    ".....KDDDDK..............KDDDKBDKKDSBDK",
    ".....KDDDK..K...........KKDDDKBDKKDSBDK",
    ".....KDDDK.KDK.......KKKDDDDDKTTTTTTTDK",
    ".....KDDDKKDDDK....KKDDDDDDDDKTTTTTTTDK",
    ".....KDDDKKBBDKK..KDDDDDDKKDDKTTTTTTTDK",
    ".....KDDDKKBBDKK..KDDDHHK.KDDKBDKKDSBDK",
    ".....KDDDKKBBDKK...KKKHHHKKDDKBDKKDSBDK",
    ".....KDDDKKBBDKK......KHHKKDDKBDKKDSBDK",
    ".....KDDDKKBBDKKKKKKK.KHHKKDDKBDKKDSBDK",
    "....KDDDDKKDDDDDDDDDDKKHHHKDDKBDKKDSBDK",
    "....KDDDDKKKDDDDDDDDDK.KHHKKDKBDKKDSBDK",
    "....KDDDKKKKDDDDDDDDDKKKHHKKDKOOOOOOODK",
    "...KJDDDJJJJDDDDDDDDDJJJHHHJDKOOOOOOODK",
    "..KJTDDDTTTTTTTTTTTTTTTTTHHTDKOOOOOOODK",
    ".KJoTDDDTTTTTTTTTTTTTTTooHHoDKBDKKDSBDK",
    "KHooTDDDTTTTTTTTTTTTTTTooooooKBDKKDSBDK",
    "KHooTTTTTTTTTTTTTTTTTTTooooooKBDKKDSBDK",
    "KHoooooooooooooooooooooooooooKBDKKDSBDK",
    "KHooDDDDDDDooooooooooooooooooKBDKKDSBDK",
    "KHooDDDDDDDooKKKKKKKKKKKKKKKoKBDKKDSBDK",
    "KHooooooooooooKKKKKKKKKDDDDDoKBDKKDSBDK",
    "KHoooooooooooooKKKKKKDBBBBBDDDBDKKDSBDK",
    "KHooDDDDDDDDooooKKKKBBBBBBBBBDDDKKDSBDK",
    "KHooDBBBBBBBDoooKKKBBBBBAAABBBDKKKDSBDK",
    "KHJoBBBBBBBBBDoooKKBBBBCCCAABBDDKKDSBDK",
    ".KHJBBBBAAABBDDoooBBBBCCCCCAABBDKKDSBDK",
    "..KBBBBCCCAABBDJJJBBBDACDDDAADBDKKDSBDK",
    "..KBBBDCDDDADBDKHHBBBDAADDDAADBDKKDSBDK",
    "..KBBBDCDDDADBDKKKKBBDDADDDADDDDKKDBBDK",
    "..KKBBDDDDDDDDDKK.KBBBDDAAADDBDKKKDDDDK",
    "...KBBBDDDDDBDKK..KKBBBDDDDDBDDKK.KDDK.",
    "...KKBBBDDDBDKKK..KKKDBBDDDDDDKKK..KK..",
    "....KKKDDDDDKKK....KKKKDDDDDKKKK.......",
    ".....KKKKKKKKK......KKKKKKKKKKK........",
    "......KKKKKKK........KKKKKKKKK.........",
    "........KKK.............KKK............"
  ] };

  const fork = { x: 30, y: 23, rows: [
    ".........KKKKKKKKKKKKK.....",
    "........KJJJJJJJJJJJJJK....",
    ".......KDDTTTTTTTTTTTTJK...",
    "......KHDDIJOOOOOOOTTJJHK..",
    "......KHOIIIJHHHHHTTTJJHK..",
    "......KHOJIIIJOOOTTTJJJHK..",
    "......KHOHJIIIJOTTTJJHJHK..",
    "......KHOHOJIIIJTTJJOHJHK..",
    "...KKKKHOHOOJIIIIJJOOHJHK..",
    "..KBBBBHOHOOTJIIIIJOOHJHK..",
    ".KBCCCCHOHOTTTJJIIIJOHJHK..",
    "KDAAAAAHOHTTTJJOJIIIJHJHK..",
    "KDAAAAAHOTTTJJOOOJIIIJJHK..",
    "KDAAAAAHOTTJJOOOOOJIIIJHK..",
    "KDAAAAAHOJJJHHHHHHHJIIJHK..",
    "KDAAAAAHJOOOOOOOOOOOJDDHK..",
    "KDAAAAABHJJJJJJJJJJJJDDK...",
    "KDAAAAABDHHHHHHHHHHHHHKKKK.",
    "KDBAABCCCCCCCCCCCCCCCCCCBBK",
    ".KDBBBBBBBBBBBBBBBBBBBBBBK.",
    "..KDDBBBBBBBBBBBBBBBBBBBBK.",
    "...KKBBBBBBBBBBBBBBBBBBBK..",
    ".....KKKKKKKKKKKKKKKKKKK..."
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
    const a = t * Math.PI / 24;
    const lift = (1 + Math.cos(a)) / 2;
    paint(truck);
    tilt(fork, 34, 38, -.12 * Math.max(0, 3 * lift - 2), 0, -Math.round(19 * lift));
    return canvas;
  };
})();
return forklift_16bit;
},
function(){
const iris_16bit = (() => {
  // 水辺の花菖蒲　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const leaves = { x: 0, y: 4, rows: [
    ".................K................................",
    "................KVK...............................",
    "................KVK...............................",
    "...............KVVK...............................",
    "...............KVVK.............................K.",
    "..............KVVVK...........................KKVK",
    "..............KVVVK.........................KKVVK.",
    ".............KVVUVK........K..............KKVVVVK.",
    ".............KVVUVK.......KVK............KVVVNVK..",
    "............KVVVUVK......KVVK...........KVVVNVK...",
    "............KVVVUVVK....KVVVK..........KVVVVNVK...",
    "............KVVVUVVK...KVVVVK..........KVVVNVK....",
    "............KVVVUVVK..KVVVVVK.........KVVVNNVK....",
    "............KVVVUVVK.KVVVVVVK........KVVVNNVK.....",
    "............KVVVUVVK.KVVVVVVK........KVVVNNK......",
    "............KVVVUVVK.KVVVVVVK.......KVVVNNVK......",
    "............KVVUUVVK.KVVVVVVK......KVVVNNNK.......",
    "............KVVUUUVK.KVVVVVVK......KVVLNNVK.......",
    "............KVVUUUVK.KVVVVVVK.....KVVVLNNK........",
    ".K..........KVVUUUVK.KVVVVVVK....KVVVLNNVK........",
    "KVKK.........KVUUUVK.KVVUUVVK....KVVVLNNVKK.......",
    ".KVVK........KVUUUVVKKVVUUVVK...KVVVLNNVKKVK......",
    "..KVVKK......KVUUUVVKKVVUUVVVK.KVVVNLNNVKVVK......",
    "..KVVVVK.....KVUUUVVKKVVUUVVVK.KVVNLNNVVKVVK......",
    "...KVVVVKK...KVUUUVVVKVVUUVVVKKVVVNLNNVKVVK.......",
    "....KVNVVVK..KVUUUVVVKVVUUVVVKKVVNNLNVVKVUK.......",
    ".....KVNVVVKKKVVUUVVVKVVUUVVVKVVVNLNNVKVVUK.......",
    ".....KVNNVVVVKVVUUVVVVVVUUVVVKVVVNLNVVKVUVK.......",
    "......KVNNVVVVVVUUVVVVVVUUVVVKVVNLNNVVVVUVK.......",
    "......KVNNNNVVVVVUUVVVVVUUVVVKVVNLNVVKVUUVK.......",
    ".......KVNLNNVVVVUUVVVVVUUVVVVVVLNNVVVVUVK........",
    ".......KVNNLNNVVVUUVVVVVUUUVVVVVLNNVVVVUVK........",
    ".......KVVNNLNNVVVUVVVVVVUUVVVVVNNVVVVUUVK........",
    "........KVNNLNNNVVUUVVVVVUUVVVVNNNVVVVUUVK........",
    "........KVVNNLNNVVUUVVVVVUUVVVVNNVVVVLUVVK........",
    ".........KVNNNLNNVVUVVVVVUUVVVVNNVVVLUUVVK........",
    ".........KVVNNNLNVVUVVVVVUUVVVVNVVVLUUUVK.........",
    ".........KVVNNNNLNVVUVVVVUUVVVNNVVLUUUVVK.........",
    "..........KVVNNNNLVVVVVVVUUVVVNVVLUUUUVVK.........",
    "..........KVVVNNNLNVVVVVVUUVVVNVLUUUUVVK..........",
    "...........KVVVVNNLVVVVVVUUVVVVLUUUVVKK...........",
    "............KKVVVNNLVVVVVUUVVVLUUUVVK.............",
    "..............KKVVNNVVVVVUUVVLUUVVKK..............",
    "................KKVVNVVVVVVVLUVVKK................",
    "..................KKVVVVVVVVVVKK..................",
    "....................KVVVVVVKKK....................",
    ".....................KKVVVK.......................",
    ".......................KKK........................"
  ] };

  const standards = { x: 7, y: -2, rows: [
    "..................KKKK................",
    ".................KKKKKKKK.............",
    "................KKKffKKKKKK...........",
    "...............KKKffgfffKKKK..........",
    "..............KKKffghggfffKK..........",
    ".............KKKffghiihggfKK..........",
    "...KKKKKKKKKKKKffghiiiiihgKK...KKK....",
    "..KKKKKKKKKKKKKfghiiiiihhgKKKKKKKKK...",
    "..KKffffffffKKKKghiiihhhggfKKKKKfKKK..",
    ".KKKffggggggfKKKghiiihhhggfKKKffffKKK.",
    ".KKffhhhhiiggfKKghiiihhhggfKffffgffKK.",
    "KKKfghiiiiihggfKghiiihhggfffffghggfKKK",
    "KKfgggiiiihhggffKhhiihhggfffgghhigffKK",
    "KKffgghiiiihhggffghiihhggfggghiihhgKKK",
    "KKKfgghiiiiihhggfghhihhgggggiihhhgfKK.",
    ".KKffgghhiiiihgggghhihgggghihhhggfKKK.",
    ".KKKfgghhhhhiihggghhhhggghhhhgggfKKK..",
    "..KKKfggghhhhhhhgghhhggghhhggggffKK...",
    "...KKfgggggghhhhgghgggghhgggggffKKK...",
    "...KKKfgggggggghhggggghgggggfffKKK....",
    "....KKfffgggggggggggggggggfffKKKK.....",
    "....KKKffffffgggggggggggffffKKKK......",
    ".....KKKKKfffffffggggfffffKKKK........",
    "......KKKKKKKKKKffffffffKKKKK.........",
    ".........KKKKKKKKKKKKKKKKKK...........",
    "...............KKKKKKKKKK............."
  ] };

  const west = { x: -1, y: 12, rows: [
    "................KKKK.......",
    "..........KKKKKKaaaaKK.....",
    "........KKaaaabbbbbaaaK....",
    "......KKaabhhhhhhbbbbaaKK..",
    "....KKaabhhhhhhhhhhhhhbaaK.",
    "...KaabhhhhhiiiiiiiYYYYYbaK",
    "..KabbhhhhiiiiYYYYYYYYbbaK.",
    "..KbbbhhiiiiiYYYYYYYbbbaK..",
    ".KabbhhhhhhbYYYYiibbbaaK...",
    ".KabhhhbbbbbbbhhibbbaKK....",
    "KabbbbbaabbbbbbhbbaaK......",
    ".KbbaaaaaabbbbbbbaaK.......",
    ".KaaaaaaaaabbbbaaaK........",
    "..KaaaaaaaaabaaaaK.........",
    "..KaaaaKKKaaaaaKK..........",
    "...KKKK...KKaaK............",
    "............KK............."
  ] };

  const east = { x: 23, y: 12, rows: [
    ".........KKKK...............",
    ".......KKffffKKKKK..........",
    ".....KKfffggggffffKK........",
    "...KKfffgggghhhgggffKK......",
    ".KKffggghhiiiihhhhggffKK....",
    "KffggGGGGGGGGGiihhhhgfffK...",
    ".KffgghGGGGGGGGiiihhhggffK..",
    "..KfffgghiGGGGGGGiiihhggfK..",
    "...KfffgghiiiiGGGGgghhhggfK.",
    "....KKfffgghihhhgggggghhgfK.",
    "......KfffggghggggggggggggfK",
    ".......KfffggggggggfffggggfK",
    "........KfffggggggffffffffK.",
    ".........KfffgggfffffffffK..",
    "..........KKffgffffKKfffK...",
    "............KffffKK..KKK....",
    ".............KfKK...........",
    "..............K............."
  ] };

  const fall = { x: 13, y: 15, rows: [
    "...........KK...........",
    "..........KWWKKK........",
    ".........KgWYYWaK.......",
    "........KgWGYYWgaK......",
    ".......KggWGYYWhgaK.....",
    "......KgghWYYYWhhgaK....",
    ".....KaggWWYYGWWhhgaK...",
    "....KaggiWWYYGWWhhhaK...",
    "...KagghiWGYYGWWihhgaK..",
    "..KagghiWWGGGiWWihhhgaK.",
    "..KaghiiWWGGhhiiiihhhgaK",
    ".KagghiiiiGhhhhhiihhggaK",
    ".KaghiiiihhhhhghhhhhgaaK",
    ".KahhhiihhhhhhggghhggaaK",
    ".KgghhhhhhhhhgggggggaaaK",
    "KagghhhhhhhhgaaaggggaaK.",
    "KaagghhhhggggaaaaaaaaaK.",
    ".KaaggggggggaaaaaaaaaK..",
    "..KaaaaggggaaaKKKaaaK...",
    "...KaaaaaaaaaK...KKK....",
    "....KKKKaaaaK...........",
    "........KKKK............"
  ] };

  const dew = { x: 17, y: 30, rows: [
    "..aaa..",
    ".annna.",
    ".aWnna.",
    "aWWWnQa",
    "aQWnnQa",
    "aQnnnQa",
    ".aQQQa.",
    "..aQa..",
    "...a..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 72;
    const k = (t + 33) % 72;
    const unfurl = delay => Math.min(1, Math.max(0, (k - delay) / 9), (72 - k) / 12);
    paint(leaves);
    paint(standards);
    tilt(west, 24, 17, .58 * (1 - unfurl(3)));
    tilt(east, 25, 17, -.56 * (1 - unfurl(11)));
    const open = unfurl(19);
    tilt(fall, 25, 17, .35 * (1 - open), 0, Math.round(3 * (open - 1)));
    if (k >= 28 && k < 50) {
      const slip = Math.max(0, k - 40);
      paint(dew, 0, Math.round(slip * slip * .18));
      if (k >= 33 && k < 39) shine(19, 32, k === 36 ? 2 : 1);
    }
    return canvas;
  };
})();
return iris_16bit;
},
function(){
const flashlight_16bit = (() => {
  // 懐中電灯の点灯　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const torch = { x: -2, y: 8, rows: [
    ".......................................KKKKK........",
    "..................................KKKKKKKKKKK.......",
    ".................................KKKKKKKDDDKKK......",
    "................KKKKKKKKKKKK...KKKKHHHBBBBBDKKK.....",
    "...............KKKKKKKKKKKKKK.KKKKHOOBBBBBKKKKKK....",
    "..............KKKDDDDDDDDDDKKKKKHHOGGBBBBKKKKKKKK...",
    "........KKKKKKKKDBBBBBBBBBDDKKKHHOGGBBBBKKKKSKKKK...",
    "......KKKKKKKKKKDBBBBBBBBBDDKKHOGGYYBBBBKKKSSAKKKK..",
    ".....KKKKOOOOOOOKDDDDDDDDDDKHHOGGYYBBBBKKKSSCAAKKK..",
    "....KKKDOFFFFFFFFKKKKKKKKKKHHGGGYYWBBBBKKKSCWWAAKKK.",
    "...KKKDOGGGGGGGGGGGGGGGGGGGDDGYYWWWBBBKKKSSCWWAAKKK.",
    "..KKKDHGGGGDDDDDDDDDDDDGGGGBBYYWWWWBBBKKKSCCWWCAKKK.",
    ".KKKDBHGGGDBBKKBBKKBBKKBGGGBBYYWWYBBBBKKKSCCWWCAKKK.",
    "KKKDBBHGGDDSSKKSSKKSSKKBDGGBBYYYYYBBBBKKKSCCCCCAKKK.",
    "KKKBBBHGGDDSSKKSSKKSSKKDDGGBBYYYYYBBBBKKSSCCCCCAAKKK",
    "KKKBBBHGGDDSSKKSSKKSSKKDDGGBBYYYYYBBBKKKSSCCCCCAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDYYYGGBBBKKKSSACCCAAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDGGGGGBBBKKKSSACCCAAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDGGGGGBBBKKKSSAACAAAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDGGGGGKBBKKKSSAAAAAAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDGGGGGKBBKKKSSAAAAAAAKKK",
    "KKKBBBHGGDDDDKKDDKKDDKKDDGGDDGGGGGKBBKKKSSSAAAAASKKK",
    "KKKDBBHTTKKKKKKKKKKKKKKKKTTDDGGGGGKBBBKKSSSAAAAASKKK",
    "KKKKDBHTTKKKKKKKKKKKKKKKKTTDDGGGGGGDBBKKKSSAAAAAKKK.",
    ".KKKKDHTTKKKKKKKKKKKKKKKKTTDDGGGGGGKBBKKKSSAAAAAKKK.",
    "..KKKKHJJJJDDDDDDDDDDDDJJJJDDOOGGGGKDBKKKSSAAAAAKKK.",
    "...KKKKJJJJJJJJJJJJJJJJJJJJDDOOOOGGKDBKKKSSSAAASKKK.",
    "....KKKKHOOOOOOOOOOOOOOOOOODDOOOOOOKDDBKKKSSSASKKKK.",
    ".....KKKKHHHHHHHHHHHHHHHHHHHHHHOOOOOKDDKKKSSSSSKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKHHHOOOOKDDDKKKSSSKKKK..",
    "........KKKKKKKKKKKKKKKKKKKKKKKHHHOOOKDDKKKKSKKKK...",
    "............................KKKKHHHHOKKDDKKKKKKKK...",
    "..............................KKKHHHHHKKDDKKKKKK....",
    "...............................KKKKHHHHKKKKKKKK.....",
    "................................KKKKKKKKKKKKKK......",
    "..................................KKKKKKKKKKK.......",
    ".......................................KKKKK........"
  ] };

  const switchKey = { x: 13, y: 9, rows: [
    "...KKKK...",
    "..KEEEEK..",
    ".KEWWWPEK.",
    "KMRRRRREMK",
    "KMERRREEMK",
    ".KMEEEEMK.",
    "..KMMMMK..",
    "...KKKK..."
  ] };

  const lit = { x: 38, y: 14, rows: [
    "....Y....",
    "...YYY...",
    "..YYYFY..",
    "..YYFFF..",
    ".YYFFWFF.",
    ".YYFWWWF.",
    ".YYFWWWF.",
    ".YYFWWWF.",
    "YYYWWWWWY",
    "YYFWWWWWF",
    "YYFWWWWWF",
    "YYFWWWWWF",
    "YYFWWWWWF",
    "YYFWWWWWF",
    "YYFWWWWWF",
    "YYFFWWWFF",
    "YYYFWWWFY",
    ".YYFWWWF.",
    ".YYFFWFF.",
    ".YYFFFFF.",
    ".YYFFFFF.",
    "..YYFFF..",
    "..YYYFY..",
    "...YYY...",
    "....Y...."
  ] };

  const beam = { x: 43, y: 11, rows: [
    "............T...",
    "...........TT...",
    ".........TTYT...",
    "......YYTTYYT...",
    "......YYYYYT....",
    "......TYYYYT....",
    "....TTYYYYYTT...",
    "...TYYYYYYTTTTT.",
    "..TYYYYYYYFFYYT.",
    "..YYYYYFFFFFYYT.",
    "..YFFFFFFFFFYYT.",
    ".FFFFFFFFFFYYY..",
    ".FFFFFFFFFFYYT..",
    "WWWWWWWWWWWWWT..",
    "WWWWWWWWWWWWWT..",
    "WWWWWWWWWWWWFT..",
    "WWWWWWWWWWWWFYT.",
    "WWWWWWFFFFFFFFT.",
    ".FFFFFFFFFFFYYYT",
    ".FFFFFFFFFYYYYYT",
    "..YFFFFFFFYYYYT.",
    "..YYYFFFFFFYTT..",
    "..TYYYYFFFFT....",
    "...TYYYYYFFT....",
    "....TTYYYYYT....",
    "......TYYYYY....",
    ".......TYYYYT...",
    "........TTYYT...",
    ".........TTYT...",
    "...........TT...",
    "............T..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const k = (t + 17) % 54;
    const slide = Math.max(0, Math.min(5, k - 5, 43 - k));
    paint(torch);
    paint(switchKey, slide);
    if (k >= 10 && k < 41) {
      paint(lit);
      const reach = 44 + Math.min(14, (k - 9) * 3, (41 - k) * 4);
      beam.rows.forEach((row, j) => {
        for (let i = 0; i < row.length && beam.x + i <= reach; i++) {
          dot(beam.x + i, beam.y + j, row[i]);
        }
      });
      if (k < 18) shine(46, 21, 3);
      if (k >= 25 && k <= 30) shine(53, 29, 2);
    }
    return canvas;
  };
})();
return flashlight_16bit;
},
function(){
const stonecup_16bit = (() => {
  // 手番を決める　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e"
  };

  const cup = { x: 1, y: 10, rows: [
    "............................KKKKKK.......",
    "....................KKKKKKKKKKKKKKK......",
    "............KKKKKKKKKKKKKKKKKHHHHKKK.....",
    "......KKKKKKKKKKKKKKKHHHHHOHHIIIHHKKK....",
    ".....KKKKKKKKHHHHHHOOOHHOOHTIIIIITHKKK...",
    "....KKKHHHHOOOOOOOOOOOHHOHTIIIjjjITHKK...",
    "...KKKHOOOHHOOOOOOTTTTHGTHIIIjjjjjIHKKK..",
    "..KKKHJOOOHHTTTTTTTTTTHGHTIIjjjKKKjTHKK..",
    "..KKHHOTTTHHTTTTTTTTTTHGHIIjjjKKKKKjHKKK.",
    ".KKKHJOIITHHTTTTTTTTTTHHTIIjjKKKKKKKTHKK.",
    ".KKHJOOIITHHTTTTHTTTTTHHTIjjjKKKKKKKjHKK.",
    ".KKHJOOIITHHTTTHHHTTTTHHIIjjKKKKKKKKKHKK.",
    "KKKHJOTIITHHTTTHGHTTTTHTIIjOOKKKKKKKKTKKK",
    "KKHHJOTIITHHTTHGGGHTTTHTIjjOOKKKKKKKKjHKK",
    "KKHHJOTIITHHOHHGGGGHOOHTIjjOOKKKKKKKKKHKK",
    "KKHHJOOIIOHHOHGJJJGHOOHTIjjOOKKKKKKKKKHKK",
    "KKHHJOOOOOHHHGGJJJGGHOHTIjjOOKKKKKKKKKHKK",
    "KKHHJOOOOOHHOHGJJJGHOOHTIjjOOKKKKKKKKKHKK",
    "KKHHJOOOOOHHOHHGGGGHOOHTTjjOOKKKKKKKKKHKK",
    "KKHHJOOOOOHHOOHGGGHOOOHHTjjOOKKKKKKKKjHKK",
    "KKKHJJOOOOHHOOOHGHOOOOHHTIjOOKKKKKKKKHKKK",
    ".KKHJJJOOOHHOOOHHHOOOOHHTTjjKKKKKKKKKHKK.",
    ".KKHHJJOOOHHOOOOHOOOOOHHHTjjjKKKKKKKjHKK.",
    ".KKKHHJJOOHHOOOOOOOOOOHHHTTjjKKKKKKKHHKK.",
    "..KKHHJJJJHHJJJJJJOOOOHGHHTjjjKKKKKjHKKK.",
    "..KKKHHJJJHHJJJJJJJJJJHGHHTTjjjKKKjHHKK..",
    "...KKKHHJJHHJJJJJJJJJJHHJHHTTjjjjjHHKKK..",
    "....KKKHHHHHJJJJJJJJJJHHJHHHHTjjjHHHKK...",
    ".....KKKKKHHHHHHHHHJJJHHJJHHHHHHHHHKKK...",
    "......KKKKKKKKKKKKKKHHHHHHJHHHHHHHKKK....",
    ".........KKKKKKKKKKKKKKKKKKKHHHHHKKK.....",
    "...................KKKKKKKKKKKKKKKK......",
    "...........................KKKKKKK......."
  ] };

  const black = { x: 40, y: 34, rows: [
    "......KKKKK......",
    "....KKDDDDDKK....",
    "...KSSSSSBBDDK...",
    "..KSSSSSSSBBDDK..",
    ".KBSSWWASSBBBDDK.",
    "KBBSSWWASSBBBBDK.",
    "KBBBSSSSSBBBBBDKK",
    "KBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBDDKK",
    ".KKBBBBBBBBBDDKK.",
    ".KKKBBBBBBBDDKKK.",
    "..KKKKDDDDDKKKK..",
    "...KKKKKKKKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  const white = { x: 27, y: 38, rows: [
    "......KKKKK......",
    "....KKSSSSSKK....",
    "...KCCCCCAASSK...",
    "..KCCCCCCCAASSK..",
    ".KACWWWWCCAAASSK.",
    "KAACCWWWCCAAAASK.",
    "KAAACCCCCAAAAASBK",
    "KAAAAAAAAAAAAASBK",
    "KBAAAAAAAAAAASSBK",
    ".KBAAAAAAAAASSBK.",
    ".KBBAAAAAAASSBBK.",
    "..KBBBSSSSSBBBK..",
    "...KBBBBBBBBBK...",
    "....KKKBBBKKK....",
    ".......KKK......."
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
    const k = (t + 42) % 72;
    const tipped = Math.max(0, Math.min(1, (k - 11) / 11, (42 - k) / 10));
    const shake = k < 12 ? Math.sin(k * Math.PI / 3) : 0;
    const lift = Math.round(9 * tipped + 2 * shake);
    const angle = -Math.PI / 2 + 2.13 * tipped + .13 * shake;
    tilt(cup, 10, 26, angle, 4 - Math.round(3 * tipped) + Math.round(2 * shake), 10 - lift);
    if (k >= 20 && k < 66) {
      const age = Math.min(1, (k - 20) / 14);
      const hop = Math.round(5 * Math.abs(Math.sin(age * 2 * Math.PI)) * (1 - age));
      const x = Math.round(-16 * (1 - age));
      tilt(black, 48, 41, (age - 1) * Math.PI, x, -hop);
    }
    if (k >= 28 && k < 62) {
      const age = Math.min(1, (k - 28) / 10);
      paint(white, Math.round(-5 * (1 - age)), Math.round(-5 * (1 - age) - 2 * Math.sin(age * Math.PI)));
    }
    if (k >= 40 && k < 60) {
      const r = 1 + Math.round(2 * Math.sin((k - 40) * Math.PI / 20));
      shine(39, 34, r, "G");
      shine(50, 30, r, "G");
      shine(56, 47, r - 1, "G");
    }
    return canvas;
  };
})();
return stonecup_16bit;
},
function(){
const nodegraph_16bit = (() => {
  // 階層表示　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const parentBox = { x: 9, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKbbbbbbbbbbbbbbbbbbbbbbKKK....",
    "...KKKbWWWWWWWWWWWdddddddddddbKKK...",
    "..KKKbccnnnnnnnnnnnnddddddddcbbKKK..",
    ".KKKbccWWWWWWWnnnnnddddddddcccbbKKK.",
    "KKKbccnWWWWWWWnnnnddddddddcccccbbKKK",
    "KKaccnWWnnnnnnnndddddddddcccccccbaKK",
    "KKaccnWWnnnnnnnddddddddcccccccccbaKK",
    "KKaccnnnnnddddddddddddccccccccddbaKK",
    "KKaccddddddddddddddddccccccccdddbaKK",
    "KKaccddddddddcccccccccccccccdddcbaKK",
    "KKacccccccccccccccccccccccddddccbaKK",
    "KKaccccccccccccccccccccccddddcccbaKK",
    "KKabccccccccccccccccccccdddccccbbaKK",
    "KKKabbccccccccbbbbbbbbbbddbbbbbbaKKK",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    "..KKKabcccccccccccccccccccccbbaKKK..",
    "...KKKabbbbbbbbbbbbbbbbbbbbbbaKKK...",
    "....KKKaaaaaaaaaaaaaaaaaaaaaaKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const leftBox = { x: -2, y: 32, rows: [
    ".....KKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KKKNNNNNNNNNNNNNNNKKK...",
    "..KKKNYLLLLLLLLLLLLLLNKKK..",
    ".KKKNUFFFFFFLLLLLLLUUNNKKK.",
    "KKKNULFFFFFFLLLLLLUUUUNNKKK",
    "KKVULFFLLLLLLLLLLUUUUUUNVKK",
    "KKVULFFLLLLLLLLUUUUUUUUNVKK",
    "KKVULLLLLLLLLLUUUUUUULLNVKK",
    "KKVULLLLLLLLLUUUUUUULLLNVKK",
    "KKVULLLLLUUUUUUUUUULLLUNVKK",
    "KKVUUUUUUUUUUUUUUULLLUUNVKK",
    "KKVUUUUUUUUUUUUUULLLUUUNVKK",
    "KKVNUNUUUUUNNNNNLLLNNNNNVKK",
    "KKKVNNNNNNNNNNNNLLNNNNNVKKK",
    ".KKKVNNNNNNNNNNNNNNNNNVKKK.",
    "..KKKVNNNNNNNNNNNNNNNVKKK..",
    "...KKKVVVVVVVVVVVVVVVKKK...",
    "....KKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKK....."
  ] };

  const rightBox = { x: 29, y: 32, rows: [
    ".....KKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKK....",
    "...KKKOOOOOOOOOOOOOOOKKK...",
    "..KKKOFGGGGGGGGGGGGGGOKKK..",
    ".KKKOTFFFFFFGGGGGGGTTOOKKK.",
    "KKKOTGFFFFFFGGGGGGTTTTOOKKK",
    "KKJTGFFGGGGGGGGGGTTTTTTOJKK",
    "KKJTGFFGGGGGGGGTTTTTTTTOJKK",
    "KKJTGGGGGGGGGGTTTTTTTGGOJKK",
    "KKJTGGGGGGGGGTTTTTTTGGGOJKK",
    "KKJTGGGGGTTTTTTTTTTGGGTOJKK",
    "KKJTTTTTTTTTTTTTTTGGGTTOJKK",
    "KKJTTTTTTTTTTTTTTGGGTTTOJKK",
    "KKJOTTTTTTTTTTTTGGGTTTOOJKK",
    "KKKJOOTTTTTTOOOOGGOOOOOJKKK",
    ".KKKJOOOOOOOOOOOOOOOOOJKKK.",
    "..KKKJOOOOOOOOOOOOOOOJKKK..",
    "...KKKJJJJJJJJJJJJJJJKKK...",
    "....KKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKK....."
  ] };

  const joint = { x: 21, y: 21, rows: [
    "....KKK....",
    "...KAAAK...",
    "..KCCCAAK..",
    ".KCWWCCAAK.",
    "KBACCCAAABK",
    "KBAAAAAAABK",
    "KBBAAAAABBK",
    ".KBBAAABBK.",
    "..KBBBBBK..",
    "...KBBBK...",
    "....KKK...."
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
    const k = (t + 36) % 60;
    const reach = Math.max(0, Math.min(27, k * 2, (60 - k) * 5));
    const branch = (side, dx, color) => {
      for (let i = 0; i <= reach; i++) {
        const x = 26 + side * Math.max(0, Math.min(15, i - 8));
        const y = 18 + Math.min(i, 8) + Math.max(0, i - 23) * 2;
        disk(x, y, dx, color);
      }
    };
    for (const side of [-1, 1]) branch(side, 3, "K");
    for (const side of [-1, 1]) branch(side, 1, "A");
    if (reach > 8) paint(joint);
    paint(parentBox);
    function reveal(box, start, end) {
      const h = box.rows.length;
      const n = Math.min(h, 3 * (k - start), 4 * (end - k));
      for (let j = 0; j < n; j++) {
        const row = box.rows[Math.round(j * (h - 1) / (n - 1))];
        for (let i = 0; i < row.length; i++) dot(box.x + i, box.y + j, row[i]);
      }
    }
    reveal(leftBox, 13, 54);
    reveal(rightBox, 21, 49);
    if (k >= 20 && k < 25) shine(5, 37, 2);
    if (k >= 28 && k < 33) shine(36, 37, 2);
    return canvas;
  };
})();
return nodegraph_16bit;
}
]);
