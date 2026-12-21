window.pixelBatch("581-16bit",[
function(){
const cobbler_16bit = (() => {
  // 町の靴職人　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const cobbler = { x: 0, y: -1, rows: [
    ".............KKKKKKKKK...............",
    ".........KKKKAAAAACCCCKKK............",
    ".......KKAAAAACCCCCCCCCCCKK..........",
    "......KAAAACCCCCCCCCCCCCCCCK.........",
    ".....KAAACCCCCCCCCCCCCCAASKK.........",
    "....KAAACCCCCCCCCttttttttttSK........",
    "...KAAACCCWWCtttttttttttttttSK.......",
    "..KAACCCCWWWCtttttttttttttttttK......",
    "..KACCCCWWWCtttttttttttttttttttK.....",
    ".KSACCCWWWCCttttttttttttttttttttK....",
    ".KACCCCWWCCtttttDDDttttttttttDDDKK...",
    ".KACCCWWWCttttDDDDDDDttttttDDDDDDDK..",
    "KSCCCSSSCCtttDDDtttDDDttttDDDtttDDDK.",
    "KSCACCCASSttDDtWWttttDDtttDDtWWttDDK.",
    "KCACCCCCASBtDDWWWKKttDDttDDDWWWKtDDDK",
    "KAACCCCCAADDDtWWKWWKttDDtDDtWWWWKtDDK",
    "KAACCCCCAADDDWWWKWWKttDDtDDWWWWWKtDDK",
    "KAAACCCAAASDWWWtKHHKtsssssWWWKHHKtDDK",
    "KAAAAtttAASBWWtttKKtstttsssWttKKtDDDK",
    "KAAAtttttASBDDtttttHtttttssHtttttDDK.",
    ".KAtttttttBttDAAAAAHstttsssHAAStDDDK.",
    ".KBtttttttBtCCCCCCCHHsssssHHCAAASDK..",
    ".KBtttttttBACCWWWCCAHHHHHHHWCCAAASK..",
    "..KBtttttBAACCCCCCCAAAHHHCCCCAAAASBK.",
    "...KBtttSSSSSAAAAAAAAAAAAAAAAAAAASBK.",
    "....KBSAAAAASSSAAAAAASBAAAAAAAAASBBK.",
    "....KACCCCCAAASSAAASDBBBBAAAAASBBBK..",
    "...KACCWWWCCAAASBBDDBBBsBBBBBBBBBK...",
    "...KACCWWWCCAAASSBBBssBBBBHBBBHSK....",
    "..KAACCCCCCCAAAASBBBBBBBAHHHHHHSBK...",
    "..KAAACCCCCAAAAASBBBAAAAAHHHHHHHBK...",
    "..KAAAAAAAAAAAAASBHHHHHHHHHHHHHHBK...",
    "..KBAAAAAAAAAAASSBJJJJJJJJJJJHHHBK...",
    "...KAAAAAAAAAAASBOOJJJJJJJJJJHHHBK...",
    "...KBAAAAAAAAASSBOOJJJJJJJJJJJHHBK...",
    "...KBBSAAAAASSSBBTTJJJJJJJJJJJHHBK...",
    "...KBBBBSSSSSBBBTTTJJJJJJJJJJJHHHK...",
    "....KBBBBBBBBBBOOHHHHHHHHHHJJJJHHK...",
    ".....KBSHBBBOOOOOHTTTTTTTTHJJJJHHK...",
    "......KBHHJOOOOOOHHHHHHHHHHJJJJHHK...",
    "......KHHHJOOOOOOHHHHHHHHHHJJJJJHHK..",
    ".....KDHHHOOOOOOOHHHHHHHHHHJJJJJHHK..",
    ".....KDHHJOOOOOOJHHHHHHHHHHJJJJJHHK..",
    ".....KDHHJOOOOOOJJJJJJJJJJJJJJJJJHK..",
    ".....KDHHJJJJJJJJJJJJJJJJJJJJJJJJHHK.",
    ".....KDHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".....KDJJJJJJJHDKKKDJJJJJJJHDKKKKKK..",
    ".....KDDDDDDDDDDDKKDHDDDDDDDDDDDK....",
    "....KDBBBBBBBBBBDDKKDBBBBBBBBBBDDK...",
    "...KKBBBBBBBBBBBBDKKBBBBBBBBBBBBDKK..",
    "...KKDBBBBBBBBBBDDKKDBBBBBBBBBBDDKK..",
    "....KKDDDDDDDDDDDKKKKDDDDDDDDDDDKK...",
    ".....KKKKKKKKKKKKK..KKKKKKKKKKKKK....",
    "......KKKKKKKKKKK....KKKKKKKKKKK....."
  ] };

  const boot = { x: 30, y: 16, rows: [
    "........KKKKKKKKKKK......",
    ".....KKKOOOOOOOOOOOKK....",
    "....KDDOYYYYYYYYYYYODK...",
    "....KDHGGGGGGGGGGGGOHK...",
    "....KDHOGGGGGGGGGGOOHK...",
    "....KDDHOOOOOOOOOOOHDK...",
    "....KDDDHHHHHHHHHHHMDK...",
    "....KDDDMMEERRRRRREMDK...",
    "....KDDDMMEEYYRRRREMDK...",
    "....KDDDMYYYERRRRREMDK...",
    "....KDDDMMMEERRRREEMDK...",
    "....KDDDDMMEYYRRREEDDK...",
    ".....KKDDYYYERRRREMDDK...",
    ".......KKMMMEERRREMDDK...",
    "........KMMMYYRRREMDDK...",
    "........KYYYEERRREMDDK...",
    ".....KKKMMEERRRREEMDDK...",
    "...KKMMMEERRRRRREEMMDK...",
    "..KMMMEERRRRRRRREEMMMDK..",
    "..KMEERRRRRRRRRRRREEMMDK.",
    "..KMERRRRRRRRRRRRRREEEMK.",
    "..KDtttssEEEEEEEEEEEEEMDK",
    ".KtFFFFFtsEEEEEEEEEEEMMDK",
    "KttFFFFFttsMMMMMMMMMMMMDK",
    "KttFFFFFttsHTTTTTTTTTTDDK",
    "KtttttttttsHDDDDDDDDDDDDK",
    "KHtttttttsHHKKKKKKKKKKKK.",
    ".KHHtttssHHK.............",
    "..KHHHHHHHK..............",
    "...KKHHHKK...............",
    ".....KKK................."
  ] };

  const hammer = { x: 10, y: 23, rows: [
    "...................KKKKK....",
    "..................KBBBBBK...",
    ".................KBWWWCCBK..",
    "................KDAAAAAABDK.",
    "................KDAAAAAABDK.",
    "................KDAAAAAABDK.",
    ".....KKK........KDAAAAAABDK.",
    "..KKKsssKK...KKKKDAAAAAABDK.",
    ".KtttttttsKKKHHHHDAAAAAABDK.",
    ".KtFFFFFtssHHTTTTDBAAAABBDK.",
    "KttFFFFFttsTTTTTDCCCCCCCCCDK",
    "KttFFFFFttsHTTHHDDDDDDDDDDDK",
    "KtttttttttsHHHHHDDDDDDDDDDDK",
    "KHtttttttssHKKKKKKKKKKKKKKK.",
    ".KtttttttsHK................",
    ".KHHHsssHHHK................",
    "..KHHHHHHHK.................",
    "...KKHHHKK..................",
    ".....KKK...................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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
    const t = frame % 54;
    const beat = t < 31 ? t % 16 : 0;
    const tap = Math.max(0, Math.min(1, (beat - 2) / 6, (14 - beat) / 4));
    paint(cobbler);
    paint(boot);
    tilt(hammer, 16, 35, -.99 + .96 * tap);
    if (beat === 8 || beat === 9) shine(32, 34, 2, "Y");
    return canvas;
  };
})();
return cobbler_16bit;
},
function(){
const icecreamimp_16bit = (() => {
  // とろける雪菓の精　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    Z: "#10959a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", m: "#981859", r: "#de4180",
    p: "#ff90b5"
  };

  const cone = { x: 0, y: 13, rows: [
    "................KKKKKKKKKKKKK.....................",
    "............KKKKnnnnnnnbbbbbbKKKK.................",
    "..........KKnnnnnnnnnnnnnnnccbbbbKKK..............",
    "........KKnnnnnnnnnnnnnnnnnnncccbbbbKK............",
    ".......KnnnnnnnnnnnnnnnnnnnnnnncccbbbbK...........",
    "......KnnnnnnnnnnnnnnnnnnnnnnnnnccccbbbK..........",
    ".....KcnnnnnnnnnnnnnnnnnnnnnnnnncccccbbbK.........",
    ".....KnnnnnnnnnnnnnnnnnnnnnnnnnnnccccbbbbK........",
    "....KcnnnnnnnnnnnnnnnnnnnnnnnnnnncccccbbbbK.......",
    "....KcnnnnnnnnnnnnnnnnnnnnnnnnnnncccccbbbbK.......",
    "...KaccnnnnnnnnnnnnnnnnnnnnnnnnnccccccbbbbaKK.....",
    "...KabcnnnnnnnnnnnnnnnnnnnnnnnnncccccbbcccccbKK...",
    "..KKcccccbnnnnnnnnnnnnnnnnnnnnncccccccdddddcccbK..",
    ".KcdddddcccbnnnnnnnnnnnnnnnnnccccccccddnnnddcccbK.",
    "KcdddddddcccbnnnnnnnnnnnnnncccccccbbccdddddccccbaK",
    "KccdddddccccbaccnnnnnnncccccccccbbbbcccccccccccbaK",
    "KcccccccccccbacccccccccccccccbbbbbbbacccccccccbaaK",
    "KacccccccccbaabbbbbbbbbbbbbbbbbbbbbbaaacccccbaaaK.",
    ".KaacccccbaaaabbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaK..",
    "..KaaaaaaaaaaaaaaabbbbbbbbbbbaaaaaahhhggfaaaKKK...",
    "...KKKaaagggggaaaaaaaaaaaaaaaaaaaggggggfKKKK......",
    "......KKKfffffffffffaaaaaaaffffffffffffK..........",
    ".........KKKfgghhhhhgggihfffhhhhggffKKK...........",
    "...........KfggghhhhhgigfffhhhhgggfK..............",
    "............KggghhhhhigfffhhhhhggffK..............",
    "............KfggghhhihfffghhhhigffK...............",
    ".............KfggghihfffggghhigfffK...............",
    ".............KfgggghfffhhgggigfffK................",
    ".............KffgggfffhhhhgigffffK................",
    "..............KfggfffhhhhhigffffK.................",
    "..............KffgffgghhhihfffgfK.................",
    "...............KfgggggghhhfffggK..................",
    "...............KffgggggghfffgffK..................",
    "................KfggghggfffggfK...................",
    "................KffggghfffggffK...................",
    ".................KfgggfffgggfK....................",
    ".................KffggffgggffK....................",
    "..................KffgggggffK.....................",
    "...................KffgggffK......................",
    "....................KKfgfKK.......................",
    "......................KfK.........................",
    ".......................K.........................."
  ] };

  const head = { x: 5, y: -1, rows: [
    ".K..................................K.",
    "KAK................................KAK",
    "KAAK..............................KAAK",
    "KAAK............KKKKKKKK..........KAAK",
    "KAAAK.......KKKKbnnnnnnnKKKK.....KAAAK",
    "KAWAAK....KKbWWWWWnnnnnnnnnnKK..KKWAAK",
    "KAAWAKKKKKWWWWWWWWWWWnnnnnnnnnKKAWWAK.",
    "KAAWWWAAWWWWWWWWWWWWWWWnnnnnnnnWWWWAK.",
    ".KAAWWWWWWWWWWWWWWWWWWWWnnnnnnnnWWAAK.",
    "..KAAWcWWWWWWWWWWWWWWWWWnnnnnnnnnWAAK.",
    "...KAccWWWWWWWWWWWWWWWWWnnnnnnnnnnAK..",
    "...KcccnWWWWWWWWWWWWWWWnnnnnnnnnnnAK..",
    "...KccnnnnWWWWWWWWWWWnnnnnnKKKnnnnnK..",
    "...KccnnnnnnnWWKKKnnnnnnnnKKWWKnnnnK..",
    "..KaccnnnnnnnnKKWWKnnnnnnnKKWWKnnnnaK.",
    "..KacnnnnnnnnnKKWWKnnnnnnnKKKKKnnnbaK.",
    "..KannnnnnnnnnKKKKKnnnnnnnKKKKKnnnbaK.",
    "..KnnnnnnnnnnnKKKKKnnnnnnnKZZZKnnbbaK.",
    ".KdnnnnnnnnndnKZZZKnnnnnnnnKKKnnbbbaK.",
    ".KdnnnnnnnnndnnKKKnnnnnnnnnnnpppppaK..",
    ".KddnnnnnnnpppppnnnnnnDDDDnnnpppppaK..",
    "..KddnnnnndpppppnnnnnDDDDDDnbbbbbaK...",
    "...KddnnnddccccccnnnDDrrrrrDbbbbaaK...",
    "....KKdddbbbbccccccccDrrrrrbbbbaaK....",
    "......KaaabbbbbbbbbbbbDDDDbbbaaaK.....",
    ".......KKaaabbbbbbbbbbbbbbbaaaKK......",
    ".........KaaaaaabbbbbbbaaaaaaK........",
    "..........KKaaaaaaaaaaaaaaaKK.........",
    "............KKKKaaaaaaaKKKK...........",
    "................KKKKKKK..............."
  ] };

  const drip = { x: 33, y: 10, rows: [
    "...aaa...",
    "..addda..",
    ".annndda.",
    ".anWWdda.",
    "abnnnddba",
    "abdddddba",
    "abdddddba",
    ".abdddba.",
    ".abbbbba.",
    "..abbba..",
    "...aaa..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 26) % 60;
    const lean = Math.max(0, Math.min(1, k / 14, (52 - k) / 16));
    const lick = Math.max(0, Math.min(1, (k - 26) / 6, (46 - k) / 9));
    paint(cone);
    tilt(head, 24, 24, .19 * lean);
    if (k >= 12 && k < 37) {
      const dy = Math.round(Math.min(13, (k - 12) * .67));
      paint(drip, 1, dy);
    }
    if (lick > 0) {
      for (let j = 0; j < 10 * lick; j++) {
        const y = 22 + Math.round(5 * Math.sin(j * Math.PI / 12));
        disk(29 + j, y, 2, "m");
        disk(29 + j, y - 1, 1, "p");
      }
    }
    return canvas;
  };
})();
return icecreamimp_16bit;
},
function(){
const bison_16bit = (() => {
  // 草原のバイソン　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", k: "#63515a",
    y: "#9b7d71", w: "#dec0a1"
  };

  const herd = { x: 3, y: 2, rows: [
    "........................KKKKK...........",
    ".....................KKKHHHHHKKK........",
    "...................KKJJJJJJJJJHHK.......",
    "..................KJJJJJJJJJJJJJHK......",
    ".................KJJJOOOOOJJJJJJJHK.....",
    "................KJJOOOOOOOOOJJJJJJHK....",
    "................KJOOOOOOOOOOOJJJJJHHK...",
    "..............KKJJOOOOOOOOOOOJJJJJJHDK..",
    "..........KKKKHHJOOOOOOOOOOOOOJJJJJHHK..",
    "........KKHHJJJJJOOHHOOOODOOOOJJJJJJHDK.",
    ".......KHJJJJJJJJHHHHHHDDDDOOOJJJJJJHHK.",
    ".....KKJOOOOOOOOOOJJHDDDDDDDOJJJJJJJHHK.",
    "....KJJOOOOOOOOOOOJDDDDDDDJJDJJJJJJJHHK.",
    "...KJJOOOOOOOOOOJJDDDDDDHJJJHDJJJJJJHHDK",
    "..KJJJOOOOOOOOJJJJDDDHHJJJJHHDDJJJJJHHDK",
    "..KJJOOOOOOOJJJJJDDHHHJJJJHHHHDDJJJJHHDK",
    ".KJJJJOOOOJJJJJJJDDHHHJJHHHHHHDDDJJHHHDK",
    ".KJJJJJJJJJJJJJJJDHHHHHHHHHHHHHDDJJHHHDK",
    ".KJJJJJJJJJJJJJJJDHHHHHHHHHHHHHDDDHHHHK.",
    "KDJJJJJJJJJJJJJJDDHHHHHHHHHHHHHHDDHHHDK.",
    "KDJJJJJJJJJJJJJJDDHHHHHHHHHHHHHHDDDHHDK.",
    "KDJJJJJJJJJJJJJJDHHHHHHHHHHHHHHHHDDHDDK.",
    "KDJJJJJJJJJJJJJJDHHHHHHHHHHHHHHHHDDHDK..",
    "KDHJHHJJJJJJJJJDDDHHHHHHHHHHHHHHHHDDDK..",
    ".KDJHHJJJJJJJJJDDDHHHHHHHHHHHHHHHDDDK...",
    ".KDHJHHHHHHHHJJDDDDHHHHHHHHHHHHHHDDDDK..",
    ".KDDHJHHHHHHHHHHDDDDHHHHHHHHHHHHDDDDDK..",
    "..KDDHHHHHHHHHHHDDDDDHHHHHHHHHHHDDDDDK..",
    "...KDDHHHHHHHHHHDDDDDHHHHHHHHHHDDDDDK...",
    "....KDDHHHHHHHHHHDDDDDHHHHDHHHHDDDDDK...",
    ".....KDDHHHHHHHHHDDDDDDHHHDHHHDDDDDDK...",
    "......KDDDHHHHHHHHDDDDDHHDDDHHDDDDDDK...",
    "......KDDDDDDDHHHHDDDDDDHDDDHDDDDDHDK...",
    "......KDJJJDDDDDDDDDDDDDDDDDDDDDDDHDK...",
    "......KDJJJJHDKDDDDDDKKDDDDDDDDDDJHDK...",
    "......KDJJJJHDKKKKKDK..KDDDDDJJDDJHDK...",
    "......KDHJJHHDK....K...KDDDDDJJJJJHDK...",
    ".......KDHHHDK..........KDDKDHJJJHHDK...",
    "........KDDDK............KDKKDHHHHDK....",
    ".........KKK..............K..KDDDDK.....",
    "..............................KKKK......"
  ] };

  const front = { x: 4, y: 25, rows: [
    "....KKKK........................",
    "...KHHHHK.......................",
    "..KHJJJHHK......................",
    ".KDJJJJJHDK...........KKK.......",
    ".KDJJJJJHDK..........KHHHK......",
    ".KDJJJJJHDK.........KHOOOHK.....",
    ".KDJJJJJHDK........KHJJJJHHK....",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDJJJJJHDK.......KDJJJJJJHDK...",
    ".KDHJJJHHDK.......KDJJJJJJHDK...",
    "..KDDDDDDDDK......KDHJDDDDDDDK..",
    ".KDBBBBBBBDDK......KDDBBBBBBDDK.",
    "KKDBBBBBBBDDKK.....KKDBBBBBBDDKK",
    ".KKDDDDDDDDKK.......KKDDDDDDDKK.",
    "..KKKKKKKKKK.........KKKKKKKKK..",
    "...KKKKKKKK...........KKKKKKK..."
  ] };

  const tail = { x: 3, y: 19, rows: [
    "....KK.",
    "...KHHK",
    "...KHHK",
    "...KHHK",
    "..KHHHK",
    "..KHHK.",
    "..KDHK.",
    ".KDDDK.",
    ".KDDDK.",
    "KDDDDDK",
    "KDDDDDK",
    "KDDDDDK",
    ".KDDDK.",
    ".KDDDK.",
    "..KDK..",
    "...K..."
  ] };

  const head = { x: 18, y: 1, rows: [
    "..K.................................",
    ".KAK......................K.........",
    ".KAAK....................KSK........",
    ".KIAK....................KSSK.......",
    ".KIIAK...................KSISK......",
    ".KIIAK...................KSIISK.....",
    "KAIIIAK..................KSSIISK....",
    "KAIIIIKK........KKKKKKK..KSSIISSK...",
    "KAIIIIAAKKKKKKKKDDDDDDDKKKSIIIISK...",
    "KAAIIIIIIIAAAAAAADDDDDDDDSIIIIISK...",
    ".KAAIIWWWWWWWWIAADHHHDDDDDDIIIISSK..",
    "..KAAIWWWWWWWWIAHHHHHHHHHDDDDISSSK..",
    "...KAAIIIIIIIIAAHHHHHHHHHHHHDDSSSK..",
    "....KAAIIIIIIIAHHHHHHHHHHHHHHDSSSK..",
    ".....KAAAAAAAAAHHHHHHHHHHHHHHHDSK...",
    "......KKHHJHHHHHHHHHHHHHHDHHHHDK....",
    "......KDHHJDHHHHHHHHDHHHDDDDDHHDK...",
    "......KHHHJJDHHHHHHDDHHHDDDDDDDDK...",
    "......KHHHHJDHHHHHDDDDHDDDDHKKDDDK..",
    ".....KKHHHHHJDHHHDKKKHDDDDDKWWKDDK..",
    ".....KKHHHHHHHDHDKKWWKHDDDHKWWKDKK..",
    ".....KKHHHHHHHDDDKKWWKHDDDHKKKKDKK..",
    ".....KKDHHHHHHHDDKKKKKHHDHHKTTKDKK..",
    ".....KKDHHHHHHHDDKOOOKkkkkkkkKDDKK..",
    "......KDDHHHHHHHDHKKywwwwwyyykkDK...",
    "......KKDHHHHHHHHHywwwwwwwwwyyykkK..",
    "......KKDDHHHHHHHyywwwwDwwwwyyDykkK.",
    ".......KKDDHHHHHHyywwwDDDwwwyDDDkkK.",
    ".......KKKDDDHHHDyyyyDDDDDyyDDDDDkDK",
    "........KKKDDDDDDyyyyyDDDyyyyDDDkkDK",
    ".........KKKDDDDDyyyyyyDyyyyyyDykkDK",
    "..........KKKKDDDDyyyyyyyyyyyyykkDK.",
    "...........KKKKKDDDDyyyyyyDDDkkDDDK.",
    "............KKKKKKDDDDkDDDkkkDDDDK..",
    "..............KKKKKKDDDDDDDDDDDKK...",
    ".................KKKKKKDDDDDKKK.....",
    ".......................KKKKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 18, 1, 1);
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
    const t = frame % 42;
    const k = (t + 20) % 42;
    const rush = Math.max(0, Math.min(1, (k - 14) / 6, (39 - k) / 14));
    const x = Math.round(5 * rush);
    const lower = Math.max(0, Math.min(1, (k - 7) / 8, (32 - k) / 9));
    const y = Math.round(1.5 * lower * Math.sin(1.2 * k));
    tilt(tail, 8, 20, 1.7 * lower, x, y);
    paint(herd, x, y);
    tilt(front, 19, 30, .24 * lower * Math.sin(k), x);
    tilt(head, 32, 20, .39 * lower + .08 * Math.sin(k * .6), x, y);
    return canvas;
  };
})();
return bison_16bit;
},
function(){
const winchbelt_16bit = (() => {
  // 巻き上げ式ベルト　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e"
  };

  const strap = { x: -1, y: 3, rows: [
    "......................................KKKKK.........",
    "...................KKKKKKKKKKKKK.....KHOOOHK........",
    ".................KKHHHHHHHHHHHHHKKKKKHYYYYYHK.......",
    "...............KKHHHJJJJJJJJJJJJHHHHHHGGGGOHKK......",
    "............KKKHHHJJJJJJJJJJJJJJJJJJJHGGGGOHHHK.....",
    "..........KKHHHHJJJJJJJJJJJJJJJJJJJJJHGGGGOHJHHK....",
    "........KKHHHJJJJJJJJJJJJJJJJJJJJJJJJHGGGGOHJJHHKK..",
    "......KKHHHJJJJJJJJJJJJJJJJJJJDDDDDDDHGGGGOHJJJJHHK.",
    ".....KHHHJJJJJJJJDDDDDDDDDDDDDDDDDDDDHGGGGOHJJJJJHHK",
    "....KHHJJJJJJJJDDDDDDDDDDDDDDDDDDDDDDHOGGOOHDJJJJJHK",
    "....KHJJJJJJJDDDDDDDDDDDDDDDDDDDDDDDDHHOOOHHDDDJJJHK",
    "...KHHJJJJJDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHDDDDDJJHK",
    "..KHHJJJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHK",
    ".KHHJJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHK",
    ".KHHJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHK",
    "KHHJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHHK",
    "KHJJJDDDDDOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHHK",
    "KHJOOOJJDOYYODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHHK",
    "KHJOOOOOHGGGOHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHHK",
    "KHJOOOOOHGGGOHJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHHK",
    "KHJOOOOOHGGGOHOOOOJJDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHHK",
    "KHJJJOOOHGGGOHOOOOOOOJDDDDDDDDDDDDDDDDDDDDDDDDDHHHHK",
    "KHJJJJJJHGGGOHOOOOOOOJDDDDDDDDDDDDDDDDDDDDDDDDDHHHHK",
    "KHJJJJJJHGGGOHOOOOOOOJDDDDDDDDDDDDDDDDDDDDDDDDDHHHHK",
    "KHHJJJJJHGGGOHJOOOOOOJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHJJJJJHGGGOHJJJJJOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHJJJJJHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KHHJJJJJHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "KHHJJJJJHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "KHHTTJJJHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KHHJJTTTHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHHHK......",
    "KHHJJJJJHGGGOHJJJJJJJJHHHHHHHHHHHHHHHHHHHHHKK.......",
    ".KKJJJJJHGGGOHTTJJJJJJHHHHHHHHHHHHHHHHHHHHK.........",
    "...KKKJJHOGOOHJJTTJJJJHHHHHKKKKKKKKKKKKKKK..........",
    "......KKKHOOHJJJJJJJJJKKKKK.........................",
    ".........KHHKKKJJJJJJJK.............................",
    "..........KK...KKKKJJJK.............................",
    "...................KKK.............................."
  ] };

  const holes = { x: 24, y: 17, rows: [
    ".....................KK.........",
    ".................KKKKHHKK.......",
    "..............KKKHHHHJJHHK......",
    "..........KKKKHHHHJJJTTTJHKK....",
    ".......KKKHHHHJJJTTTTTTTJJHHKK..",
    "...KKKKHHHHJJJTTTTTTTTJJJJJHHHK.",
    ".KKHHHHHJJTTTTTTTTJJJJJHHJJJJHHK",
    "KHHHJJJJTTTTTTTJJJJJHHHHHHJJJJHK",
    "KHJJJJJJTTTJJJJJHHHHHHHHHHHJJJHK",
    "KHJJJJJJJJJJJHHHHHHHHHHHKHHHJJHK",
    "KHJJJJJJJJHHHHHHHHHHHHHKKKHHHJHK",
    "KHJJJJHHHHHHHHHHKHHHHHKKKKKHHJHK",
    "KHJJHHHHHHHHHHHKKKHHHHHKKKHHJJHK",
    "KHJJHHHHKHHHHHKKKKKHHHHHKHHHJJHK",
    "KHJJJHHKKKHHHHHKKKHHHHHHHHHJJJHK",
    "KHJJJHKKKKKHHHHHKHHHHHHHHHHJJHHK",
    "KHJJJHHKKKHHHHHHHHHHHHHHJOOJHHK.",
    "KHJJJHHHKHHHHHHHHHHJJOOOOJJHHK..",
    "KHJJJJHHHHHHHHJJJOOOOJJJJJHKK...",
    "KHJJJJHHHJJJJJOOOJJJJJJHHHK.....",
    "KHJJJJJJJJJJJJJJJHHHHHHKKK......",
    "KHJJJJJJJJJHHHHHHKKKKKK.........",
    "KHJJJHHHHHHKKKKKK...............",
    "KHHHHKKKKKK.....................",
    ".KKKK..........................."
  ] };

  const wheel = { x: 8, y: 14, rows: [
    "............KKKKKKK............",
    "..........KKBBBBBBBKK..........",
    "........KKSSSSSSSSSBBKK........",
    ".......KSSSSSCCCCCSSSBBK.......",
    "......KSAACCCCCCCCCCCSBBK......",
    ".....KAACCWWCBBBBBCCCCCBBK.....",
    "....KAACCWWWBBBBBBBBBCCCBBK....",
    "...KSACCWWWBBBBBBBBBBBCCCBBK...",
    "..KSSCCWWWBBBBDDDBBBBBBCCCBDK..",
    "..KSACWWWBBDDDDDDDDDBBBBCCBBK..",
    ".KDSCWWWBBDDDDDDDDDDDBBBBCCBDK.",
    ".KBSCWWBBDDDDDSSSDDDDDBBBBCBBK.",
    ".KSSCBBBDDDAAAAAAASDDDDBBBCBBK.",
    ".KSCCBBBDDDACWWCCASSDDDBBBCCBK.",
    "KDSCBBBBDDAACWWCCAASDDDBBBBCBDK",
    "KDBCBBBDDDAACCCCCAASBDDDBBBCBDK",
    "KDBCBBBDDDAAAAAAAAASBDDDBBBCBDK",
    "KDBCBBBDDDBAAAAAAASSBDDDBBBCBDK",
    "KDBSBBBBDDDAAAAAAASBDDDBBBBBBDK",
    ".KBBCBBBDDDBBBSSSBBBDDDBBBCBBK.",
    ".KDBCBBBDDDDBBBBBBBDDDDBBBCBDK.",
    ".KDBBBBBBDDDDDBBBDDDDDBBBBBBDK.",
    ".KDDBCBBBBDDDDDDDDDDDBBBBCBDDK.",
    "..KDBBCBBBBDDDDDDDDDBBBBCBBDK..",
    "..KDDBBCBBBBBBDDDBBBBBBCBBDDK..",
    "...KDDBBCBBBBBBBBBBBBBCBBDDK...",
    "....KDDBBBBBBBBBBBBBBBBBDDK....",
    ".....KDDBBBBBBBBBBBBBBBDDK.....",
    "......KDDDBBBBBBBBBBBDDDK......",
    ".......KDDDDBBBBBBBDDDDK.......",
    "........KKDDDDDDDDDDDKK........",
    "..........KKKDDDDDKKK..........",
    ".............KKKKK............."
  ] };

  const lever = { x: 10, y: 6, rows: [
    ".....KKK...........",
    "..KKKEEEKK.........",
    ".KRRRRRRREK........",
    ".KRPPPPPREEK.......",
    "KRRPPPPPRREK.......",
    "KRRPPPPPRREMK......",
    "KRRRRRRRRREMK......",
    "KMRRRRRRREEMK......",
    ".KRRRRRRREMK.......",
    ".KMMMEEEMMMMK......",
    "..KMMMMMMMMMK......",
    "...KKMMMRRMMK......",
    ".....KMRRRRMMK.....",
    "......KRRRRMMK.....",
    "......KMRRRRMMK....",
    "......KMRRRRMMK....",
    ".......KMRRRRMMK...",
    ".......KMRRRRMMK...",
    "........KMRRRMMK...",
    "........KMRRRRMMK..",
    ".........KRRAAAMK..",
    ".........KMCCCAAMK.",
    ".........KCCCCCAAK.",
    "........KDACCCAAADK",
    "........KDAAAAAAADK",
    "........KDDAAAAADDK",
    ".........KDDAAADDK.",
    "..........KDDDDDK..",
    "...........KDDDK...",
    "............KKK...."
  ] };

  const clasp = { x: 33, y: 18, rows: [
    "...KKK...",
    "..KOOOK..",
    ".KOYYYOK.",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHIIGGOHK",
    "KHGGGGOHK",
    "KHOGGOOHK",
    ".KHOOOHK.",
    "..KHHHK..",
    "...KKK..."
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
    const t = frame % 54;
    const k = (t + 14) % 54;
    const turn = Math.max(0, Math.min(1, (k - 6) / 11, (47 - k) / 8));
    const pull = Math.max(0, Math.min(1, (k - 13) / 11, (47 - k) / 8));
    paint(strap);
    paint(holes, -Math.round(11 * pull), Math.round(3 * pull));
    paint(wheel);
    for (let j = 0; j < 5; j++) {
      const a = 2 * Math.PI * j / 5 + pull * 2;
      disk(Math.round(23 + 10 * Math.cos(a)), Math.round(30 + 10 * Math.sin(a)), 1, "W");
    }
    tilt(lever, 23, 30, -1.06 * turn);
    const closed = Math.max(0, Math.min(1, (k - 21) / 6, (46 - k) / 6));
    tilt(clasp, 37, 20, -.9 * (1 - closed));
    if (k > 25 && k < 31) shine(36, 26, 2);
    return canvas;
  };
})();
return winchbelt_16bit;
},
function(){
const spaghetti_16bit = (() => {
  // ナポリタン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", o: "#ff6b22"
  };

  const plate = { x: -1, y: 16, rows: [
    "..........................KKKKK........................",
    "........................KKoIIooKK......................",
    "......................KKIIITTToooK.....................",
    ".................KKKKKJooTToooTTooKKK..................",
    "..............KKKooIIoRRRRRJJJooToJJJKKK...............",
    ".............KooIIITTRPPPRRRJJJooToooJJJKK.............",
    "...........KKooTToooMPPPPPRRMIJJoToTToooJJKK...........",
    "..........KOoTTUUUJJMRPPPRRRMToooToooTTooJJJK..........",
    "........KKOoTUUUUUUUMMRRRRRMMoooToJJEEEEEoJJJKK........",
    ".......KCOOoUUUVVVUUUMMMMMMMooTTooJEPPPPPEoJJJCK.......",
    ".....KKCCOOUUUVIIoVUUUIMMMoTTToooJERRIRRREEJJJCCKK.....",
    "....KACWOOOUUVToooTVUUooJJoooooJJMERRRIRREEMJJJWCAK....",
    "...KCCWWOOoUUUoTTooUUUooTTJJJJJTToMERRRIEEMToJJWWCCK...",
    "..KACWWHOoTVUUUooTUUUVTToooJTToooooMEEEEEMooToJHWWCAK..",
    ".KACWWWHoTooVUUUUUUUVoooJJJoooTTLLLTMMMMMJJooToHWWWCAK.",
    ".KACWWWHoToJJVVUUUVVJJJJoIIJJJLLNNNLLJJJOJJJoToHWWWCAK.",
    ".KCWWWSSoTooOOJVVVooooooTTTooLNNNNNNNLOOOJJooToSSWWWCK.",
    "KACWWWSCJoToooOEEEEEToooooooLNNooJooNNLOJoooToJCSWWWCAK",
    "KACWWWSCCJoTTTEPPPPPETTTTTTNLNoJJTTToNLNoTTToJCCSWWWCAK",
    "KAACWWWCCHJooEYRRRRREEoooooNLJJOJoooTTLNToooJHCCWWWCAAK",
    "KBACWWWSCCHJJMEYYRREEMJJJJJNNLOOOJJJoLNNoJJJHCCSWWWCABK",
    ".KAACWWWCCCCHHMEEEEEMJoToooJNNLLoooLLNNJJHHCCCCWWWCAAK.",
    ".KAACCWWWCCCCHHMMMMMJJJoTTTooNNNLLLNNNHHHHCCCCWWWCCAAK.",
    ".KBAAACWWWCCCCCHHHHHHHJJoooTTTTNNNNNHHHHCCCCCWWWCAAABK.",
    "..KBAAACCWWWCCCCCCHHHHHHJJJoooooJJJHHCCCCCCWWWCCAAABK..",
    "...KBAAACCCWWWCCCCCCCCCCHHHJJJJJCCCCCCCCCWWWCCCAAABK...",
    "....KBBAAACCCWWWWCCCCCCCCCCCCCCCCCCCCCWWWWCCCAAABBK....",
    ".....KKBAAAAACCCCWWWWWWCCCCCCCCCWWWWWWCCCCAAAAABKK.....",
    ".......KBBAAAAAAACCCCCCWWWWWWWWWCCCCCCAAAAAAABBK.......",
    "........KKBBBAAAAAAAAAACCCCCCCCCAAAAAAAAAABBBKK........",
    "..........KKKBBBAAAAAAAAAAAAAAAAAAAAAAABBBKKK..........",
    ".............KKKBBBBBBBAAAAAAAAABBBBBBBKKK.............",
    "................KKKKKKKBBBBBBBBBKKKKKKK................",
    ".......................KKKKKKKKK......................."
  ] };

  const fork = { x: 21, y: -1, rows: [
    ".....................KKKK.",
    "....................KDWCCK",
    "...................KDWCCCK",
    "...................KDWCCCK",
    "..................KDWCCCDK",
    "..................KDWCCCK.",
    ".................KDWCCCDK.",
    "................KDWCCCCK..",
    "................KDWCCCDK..",
    "...............KDWCCCDK...",
    "...............KDWCCCK....",
    "..............KDWCCCDK....",
    ".............KDWCCCCK.....",
    ".............KDWCCCDK.....",
    "............KDWCCCDK......",
    "............KDWCCCK.......",
    "...........KDWCCCDK.......",
    "....KKKK..KDWCCCCK........",
    "...KBBBBKKKDWCCCDK........",
    "...KBAABBBDWCCCDK.........",
    "...KAAABBBBBCCCK..........",
    "...KAABBBSSBBBDK..........",
    "..KAAAKKSSSBBAABK.........",
    "..KAAK.KSSBBAAABK.........",
    ".KAAAKKSSSDDAABBK.........",
    ".KAAK.KSSKKAAAKK..........",
    "KAAAKKSSSKKAAK............",
    "KAAK.KSSKKAAAK............",
    ".KK.KSSSKKAAK.............",
    "....KSSKKAAAK.............",
    ".....KK.KAAK..............",
    ".........KK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 21, 1, 1);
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
    const t = frame % 60;
    const k = (t + 33) % 60;
    const lift = Math.min(1, Math.max(0, (k - 13) / 14), (60 - k) / 12);
    const x = Math.round(5 * lift), y = 4 - Math.round(14 * lift);
    paint(plate);
    tilt(fork, 29, 21, .16 * Math.sin(k * Math.PI / 5), x, y);
    const turns = Math.min(5, Math.floor(k / 3));
    const slack = Math.max(0, Math.min(1, (k - 31) / 13));
    if (turns) {
      const h = 27 - y - (19 - turns);
      for (let j = 0; j <= h; j++) {
        const u = Math.round(24 + x + (2 + slack * 2) * Math.sin((j + k) * .47));
        const v = 19 - turns + j + y;
        disk(u, v, 2, "J");
        disk(u, v, 1, "G");
      }
    }
    for (let i = 0; i < turns; i++) {
      const v = 25 - i * 2 + y + (i === 0 ? Math.round(6 * slack) : 0);
      const u = 21 + i + x + Math.round(Math.sin((i + k) * .52));
      span(u, v, 12, "J");
      span(u + 1, v - 1, 11, "o");
      span(u + 2, v - 2, 9, "T");
      span(u + 3, v - 2, 4, "I");
    }
    return canvas;
  };
})();
return spaghetti_16bit;
},
function(){
const dumptruck_16bit = (() => {
  // 採石場のダンプカー　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const truck = { x: 5, y: 7, rows: [
    "...............................KKKKKKKKKKKK.......",
    "..............................KDBBBBBBBBBBDK......",
    ".............................KDWWWWWCCCCCCCDK.....",
    ".............................KDBAAAAAAAAABBDK.....",
    ".............................KDDBBBBBBBBBBDDK.....",
    "..............................KDDDDDDDDDDDDDK.....",
    "..............................KDbbbbbbbbbbbDDK....",
    "..............................KDbbDDDDDDDDbaDK....",
    "..............................KDbbDnnnnnndDbaDK...",
    "..............................KDbbDnnnnndddbaDDK..",
    "..............................KDbcDnnnnddddDbaDK..",
    "..............................KDbcDnnnddddddDbaDK.",
    "..............................KDbcDnndddddddDbaDK.",
    "..............................KDbcDndddddddddDbaDK",
    "..............................KDbcDddddddddddDbaDK",
    "..............................KDbcDDDDDDDDDDDDDbDK",
    "..............................KDbccccccccccccccbDK",
    "..............................KDbcIIIIcccccccccbDK",
    "..............................KDbcIIIIcccccccbbbDK",
    "..............................KDbcccccccccbbHOOHDK",
    "..............................KDbcccccbbbbbHYYYYHK",
    "..............................KDbccbbbbbbbbHGGGOHK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKDbbbbbbbbbbbHOGOOHK",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDbbbbbbbbbbbHHOOHHK",
    ".KDSSSSSDDDDDSSSSSSSDDDDDSSSSSSDaaaaaaDDDDDaHHHHDK",
    "KKBBBBDBBBBBDDDBBBDBBBBBDDDBBBBDDDDaDBBBBBDDDaaaDK",
    "KKBBBBBBBBBBBBDDBBBBBBBBBBDDBBBBBDDBBBBBBBBBDDaaDK",
    "KKBBBBBBBAAABBBDBBBBBAAABBBDKBBBBBBBBBBAAABBBDKaDK",
    "KKDBBBBBCCCAABBDBBBBCCCAABBDDBBBBBBBBBCCCAABBDDDDK",
    ".KKBBBBCCCDCAABBBBBCCCDCAABBDDDDDBBBBCCCDCAABBDDDK",
    "..KBBBBACDDDAABBBBBACDDDAABBDKKKKBBBBACDDDAABBDKK.",
    "..KBBBBADDDDDABBBBBADDDDDABBDKKKKBBBBADDDDDABBDKK.",
    "..KKBBBBADDDABBKBBBBADDDABBDDKK.KKBBBBADDDABBDDKK.",
    "...KBBBBBADABBBDBBBBBADABBBDKK...KBBBBBADABBBDKK..",
    "...KKBBBBBBBBBDDKBBBBBBBBBDDKK...KKBBBBBBBBBDDKK..",
    "...KKKDBBBBBDDDKKKDBBBBBDDDKKK...KKKDBBBBBDDDKKK..",
    "....KKKKDDDDDKKKKKKKDDDDDKKKK.....KKKKDDDDDKKKK...",
    ".....KKKKKKKKKKK.KKKKKKKKKKK.......KKKKKKKKKKK....",
    "......KKKKKKKKK...KKKKKKKKK.........KKKKKKKKK.....",
    ".........KKK.........KKK...............KKK........"
  ] };

  const bed = { x: 2, y: 12, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK.",
    "KHFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK",
    "KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKHGGGGGOOOGGGGGOOOGGGGGGOOOGOOHK.",
    "...KHOGGGGOOOGGGGGOOOGGGGGGOOOGOOK..",
    "...KHOGGGGOOOOGGGGOOOGGGGGGOOOGOHK..",
    "....KHOGGGOOOOGGGGOOOGGGGGGOOOGOHK..",
    "....KHOGGGGOOOOGGGOOOOGGGGGOOOOOHK..",
    "....KHOOGGGOOOOGGGOOOOGGGGOOOOOOHK..",
    ".....KHOGGGGOOOGGGGOOOGGGGOOOOOOHK..",
    ".....KHOGGGGOOOOGGGOOOGGGGOOOGOOHK..",
    ".....KHYYYGGOOOOGGGOOOGGGGOOOGOHK...",
    ".....KHYYYGGHOOOOOOOOOOOOOOOOOOHK...",
    ".....KHYYYGGHOOOOOOOOOOOOOOOOOOHK...",
    ".....KHHGGGHHHHHHHHHHHHHHHHHHHHHK...",
    "......KHHHHHKKKKKKKKKKKKKKKKKKKK....",
    ".......KHHHK........................",
    "........KKK........................."
  ] };

  const stoneA = { x: 7, y: 5, rows: [
    "...KKKKKKKKK....",
    "..KBBCCCBBBBK...",
    "..KBBCCCCCCBBK..",
    ".KBBCCCCCCSSBK..",
    ".KBBCCCCCSSSBBK.",
    "KBBCCCSSSSSSSBK.",
    "KBSSSSSSSSSSSBBK",
    ".KBSSSSSSSSSSSBK",
    ".KBBBSSSSSSSBBK.",
    "..KBBBBSSSBBBK..",
    "..KBBBBBBBBBBK..",
    "...KKBBBBBBBK...",
    ".....KKKKBBK....",
    ".........KK....."
  ] };

  const stoneB = { x: 18, y: 3, rows: [
    "......KK.........",
    ".....KDDKKKK.....",
    "....KDAADDDDKK...",
    "....KAAAAABDDDK..",
    "...KDAAAAAAABDK..",
    "..KDAAAAAAABBDDK.",
    ".KDAAAAAAABBBDDK.",
    ".KDAAAAAABBBBBDK.",
    "KDAAAAAABBBBBBDK.",
    "KDDBBBBBBBBBBBDDK",
    ".KDDDBBBBBBBBBDDK",
    ".KDDDDDBBBBDDDDK.",
    ".KDDDDDDDDDDDKK..",
    "..KKDDDDDDDDK....",
    "....KKKKDDKK.....",
    "........KK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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
    const t = frame % 66;
    const k = (t + 12) % 66;
    const lift = Math.max(0, Math.min(1, (k - 11) / 20, (60 - k) / 14));
    const angle = -.83 * lift;
    paint(truck);
    for (let i = 0; i < 2; i++) {
      const stone = i ? stoneB : stoneA;
      const age = k - 19 - i * 9;
      if (age < 0) tilt(stone, 11, 29, angle);
      else if (k < 57) {
        const x = 14 + i * 12, y = 11;
        const ox = i ? 13 : 7;
        const fall = Math.min(1, age / 8);
        const land = i ? 9 : 0;
        const dx = Math.round(-ox * (1 - fall) + (land - x) * fall);
        const drop = Math.min(i ? 20 : 29, Math.round(age * age * .14));
        tilt(stone, x, y, -Math.min(17, age) * .18, dx, drop);
      }
    }
    tilt(bed, 11, 29, angle);
    return canvas;
  };
})();
return dumptruck_16bit;
},
function(){
const plumblossom_16bit = (() => {
  // 紅梅とうぐいす　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc", w: "#dec0a1"
  };

  const branch = { x: -1, y: 12, rows: [
    "......KKK.............................................",
    ".....KrrrK.....K......................................",
    "....KpppppK...KHK.....................................",
    "...KpuuupppK..KHHK....................................",
    "...KuuuuuppK...KHHK...................................",
    "..KMpuuupppMK..KHHHK..................................",
    "..KMpppppppMK..KHHHHK.................................",
    "..KMpppppppMK..KHHHHHK................................",
    "...KMpppppMK....KHHHHK.......................KKKKK..K.",
    "...KMMrrrMMHKK..KHHHHK.....................KKrrrEEKKHK",
    "....KMMMMMHHHHKKKHHHHK....................KrppppprEHK.",
    ".....KMMMKKHHHHHKHHHHK.........KKKKKKK...KrrppppprrEK.",
    "......KKK..KKHHHHHHHHHK......KKHHHHHHHKKKKrrppppprrEMK",
    ".............KKHHHHHHHK....KKHHJJJHHHHHHHHrrrrrrrrrEMK",
    "...............KHHHHHHK..KKHHJJJTTTTTTTTTTMrrrrrrrEMMK",
    "...............KHHHHHHKKKHHJJJJJHHHHHHHHHHHMMrrrEEMMK.",
    "...............KHHHHHHKHJJJJJJHHHHHHHHHHHHHHMMMMMMMK..",
    "...............KHHHHHHJJJJJJHHHHHHrrrHHHHHHHHKMMMKK...",
    "..............KHHHHHJJJJJHHHHHHKKppprrKKKKKKK.KKK.....",
    "..............KHHHJJJJJHHHHHHKK.KppprrK...............",
    "..............KHHJJJJHHHHHHKK..KMppprrMK..............",
    ".............KHHJJJJHHHHHKK....KMrrrrrMK..............",
    "............KHHJOOJJHHHKK......KMrrrrrMK..............",
    "...........KHJJOOOJHHKK.........KMrrrMK...............",
    "..........KHJOOOOJHKK.........KKJMMMMMK...............",
    ".........KHJOOOOJHK..........KJJJJMMMK................",
    ".......KKHJOOOJHHK..........KJJJJKKKK.................",
    "......KHHJOOOJHHHKKKKKKKKKKKJJJKKKKKKKK...............",
    ".....KHHJOHHHHHHHHHHHHHHHHJJJJHHHHHHHHHK..............",
    "....KHHOOOHHHHHHHHHHHHHHHJJJJHHHHHHHHHHK..............",
    "...KHJOOOOHHHHHHHHHHHHHHHJJHHHHHHHHHHHHK..............",
    "..KHJOOOJJHHHKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".KHJJOOJJHHHK.........................................",
    "KHJJJJJHHHHHK.........................................",
    ".KJJJJHHHHHK..........................................",
    ".KJJJHHHHHK...........................................",
    "..KKKKKHHK............................................",
    ".......KK............................................."
  ] };

  const peach = { x: 4, y: 17, rows: [
    "..........KKK..........",
    ".......KKKrrrKK........",
    "......KppppppprK.......",
    ".....KKpuuuuuprrKK.....",
    "..KKKrrruuuuupprrrKK...",
    ".KpppppppruuppppppprK..",
    ".KpuuuuuprrppuuuuuprrK.",
    "KppuuuuupprppuuuuupprK.",
    "KppuuuuuppGGGuuuuupprMK",
    "KppppppppFFYGGpppppprMK",
    "KMppppppHFFFGGHrppprrMK",
    ".KppppppHYFFGGHpprprMK.",
    ".KMMMrrrHHGGGHHuprrMMK.",
    "..KMMMMMMHHHHHuupprMK..",
    "..KppMMMuuHHHMuupprMK..",
    "..KppppppppprMpppprMK..",
    "..KMppppppprrMppprrMK..",
    "...KppppppprMpppprMK...",
    "...KMMMrrrMMMrrrMMMK...",
    "....KMMMMMMMMMMMMMK....",
    ".....KKMMMKKKMMMKK.....",
    ".......KKK...KKK......."
  ] };

  const plum = { x: 15, y: 30, rows: [
    "........KKK........",
    ".......KpppK.......",
    "......KuuuppK......",
    "....KKuuuuuppKK....",
    "...KpppuuupppppK...",
    "..KuuupppppuuuppK..",
    ".KuuuuupGGGuuuuppK.",
    "KMpuuupYYYGGuupppMK",
    "KMppppHYYYGGHppppMK",
    "KMMpppHYYYGGHpppMMK",
    ".KMMppHHGGGHHppMMK.",
    "..KMMMMHHHHHpppMK..",
    "..KMMMMpHHHMpppMK..",
    "..KMMpppppMMppMMK..",
    "...KMMpppMMppMMK...",
    "....KMMMMMMMMMK....",
    ".....KMMMKMMMK.....",
    "......KKK.KKK......"
  ] };

  const bud = { x: 6, y: 4, rows: [
    "........KKK........",
    ".......KpppK.......",
    "......KuuuppK......",
    "....KKuuuuuppKK....",
    "...KpppuuupppppK...",
    "..KuuupppppuuuppK..",
    ".KuuuuupGGGuuuuppK.",
    "KMpuuupYYYGGuupppMK",
    "KMppppHYYYGGHppppMK",
    "KMMpppHYYYGGHpppMMK",
    ".KMMppHHGGGHHppMMK.",
    "..KMMMMHHHHHpppMK..",
    "..KMMMMpHHHMpppMK..",
    "..KMMpppppMMppMMK..",
    "...KMMpppMMppMMK...",
    "....KMMMMMMMMMK....",
    ".....KMMMKMMMK.....",
    "......KKK.KKK......"
  ] };

  const songbird = { x: 19, y: 0, rows: [
    "...................KKKKKK............",
    ".................KKUUUUUNKK..........",
    "................KUULLLUUUUNK.........",
    "...............KULLLLLLLUUUNK........",
    "..............KUULLLLLLWWWUUNK.......",
    ".............KKULLLLLLWWKKKUNNK......",
    ".KK........KKUUUULLLLWWKKWWKNNK......",
    "KHHKK.....KULLUUULLLWWKKKWWKKNK......",
    "KHHHHKK..KLLLLVUUUULWWKKKKKKKHHKKK...",
    "KHNNHHHKKULLLLVUUUUUWWKKKKKKKHGGHHKK.",
    "KHNNNNHHULLLNLVUUUUUUWWKKKKKNHHHGGHHK",
    ".KHNNNNNUULNNNNNUUUUUUWWKKKpNHHHHHKK.",
    "..KHHNNNUUNNNNNNNUUUUUUWWWpppHHKKK...",
    "...KKHHVNNNNNLLLNNNUUUUUNpppppK......",
    ".....KHNNNNLLLLLNNNNNNNNNNpppK.......",
    ".....KNNNLLLLLNNNNNNNNNNNVVpK........",
    "....KNNNNLLLNNNNNNNVVVVVVVVwK........",
    ".....KNNNNNNNNNNNNNwwVVVwwwwK........",
    "......KKNNNNNNNNNNwwwwwwwwwwK........",
    "........KVNNNNNwwwwwwwwwwwwK.........",
    ".........KKVVwwwwwwwwwwwwwK..........",
    "...........KVVwwwwwwwwwwwK...........",
    "............KKKVVwwwwwHKK............",
    "..............KHHKKKKHHK.............",
    "..............KHHK..KHHK.............",
    "..............KHHK..KHHK.............",
    "..............KHHK..KHHK.............",
    "...............KK....KK.............."
  ] };

  const petal = { x: 11, y: 24, rows: [
    "...mmm...",
    "..mrrrm..",
    ".muuuppm.",
    "mMpppppMm",
    ".mpppppm.",
    "..mMMMm..",
    "...mmm..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const t = frame % 54;
    const jump = Math.max(0, Math.min(1, (t - 6) / 12, (50 - t) / 11));
    const y = -Math.round(8 * Math.sin(jump * Math.PI));
    paint(branch);
    paint(songbird, -Math.round(9 * jump), y);
    paint(bud);
    paint(peach);
    paint(plum);
    for (let i = 0; i < 2; i++) {
      const age = t - 17 - i * 6;
      if (age >= 0 && age < 24) {
        const dx = Math.round(8 + age * .58 + 5 * Math.sin(age * .37)) - 9 * i;
        tilt(petal, 15, 27, age * .26, dx, age - i * 5);
      }
    }
    return canvas;
  };
})();
return plumblossom_16bit;
},
function(){
const tuningfork_16bit = (() => {
  // 音叉で調律　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const handle = { x: 0, y: 19, rows: [
    "...........K.....................",
    "..........KBKK...................",
    "..........KBABKK.................",
    "..........KBAAABKK...............",
    "..........KBAAAAABK..............",
    ".........KBAAAAAABK..............",
    ".........KBAAAAAABK..............",
    ".........KBAAAAAABK..............",
    ".........KBBAWWAABKKKKKKK........",
    "..........KBBWWWABKDbcbaaK.......",
    "...........KBBWWWBBbcbbaaK.......",
    "............KBAWWWBBbbbaaK.......",
    "............KKBAWWWBBbaaaK.......",
    "...........KYYTBAWWWBBaaaK.......",
    "...........KYYYTBAWWWBBaDKKKKKK..",
    "...........KTYYYBBAWWWBBBBBBBBBK.",
    "...........KDTYYYBBAWWWBBBBAAAAK.",
    "..........KDbcTYYYBAAWWWAAAAAAAK.",
    ".........KDbcbbTYYYBAAWWWAAAAAABK",
    "........KDbcbbbaTYYYBAAWWAAAAAABK",
    ".......KDbcbbbaaaTYYYBAAAAABBBBBK",
    "......KDbcbbbaaaaDTYYTBBBBBBBBBBK",
    ".....KDbcbbbaaaaDKKTTTKKKKKKKKKK.",
    ".KKKKDbcbbbaaaaDK..KKK...........",
    "KHGGDbcbbbaaaaDK.................",
    "KHGGGcbbbaaaaDK..................",
    "KHHGGGbbaaaaDK...................",
    ".KHHGGGaaaaDK....................",
    ".KDHHGGGaaDK.....................",
    ".KDaHHGGGDK......................",
    ".KDaaHHGGGK......................",
    ".KDDDDHHGGHK.....................",
    "..KKKKKHHHHK.....................",
    ".......KHHHK.....................",
    "........KKK......................"
  ] };

  const low = { x: 24, y: 14, rows: [
    ".....................KKKKKK.",
    "....................KWWAABBK",
    "...................KWWWAABBK",
    "..................KWWWAAABBK",
    ".................KWWWAAAABBK",
    "................KWWWAAAABBBK",
    "...............KWWWAAAABBBBK",
    "..............KWWWAAAABBBBK.",
    ".............KWWWAAAABBBBK..",
    "............KWWWAAAABBBBK...",
    "...........KWWWAAAABBBBK....",
    "..........KWWWAAAABBBBK.....",
    ".........KWWWAAAABBBBK......",
    "........KWWWAAAABBBBK.......",
    ".......KWWWAAAABBBBK........",
    "......KWWWAAAABBBBK.........",
    ".....KWWWAAAABBBBK..........",
    "....KWWWAAAABBBBK...........",
    "...KWWWAAAABBBBK............",
    "..KWWWAAAABBBBK.............",
    ".KWWWAAAABBBBK..............",
    "KWWWAAAABBBBK...............",
    "KWWAAAABBBBK................",
    "KAAAAABBBBK.................",
    "KAAAABBBBK..................",
    "KBBBBBBBK...................",
    "KBBBBBBK....................",
    ".KKKKKK....................."
  ] };

  const high = { x: 9, y: 0, rows: [
    ".....................KKKKKK.",
    "....................KWWAABBK",
    "...................KWWWAABBK",
    "..................KWWWAAABBK",
    ".................KWWWAAAABBK",
    "................KWWWAAAABBBK",
    "...............KWWWAAAABBBBK",
    "..............KWWWAAAABBBBK.",
    ".............KWWWAAAABBBBK..",
    "............KWWWAAAABBBBK...",
    "...........KWWWAAAABBBBK....",
    "..........KWWWAAAABBBBK.....",
    ".........KWWWAAAABBBBK......",
    "........KWWWAAAABBBBK.......",
    ".......KWWWAAAABBBBK........",
    "......KWWWAAAABBBBK.........",
    ".....KWWWAAAABBBBK..........",
    "....KWWWAAAABBBBK...........",
    "...KWWWAAAABBBBK............",
    "..KWWWAAAABBBBK.............",
    ".KWWWAAAABBBBK..............",
    "KWWWAAAABBBBK...............",
    "KWWAAAABBBBK................",
    "KAAAAABBBBK.................",
    "KAAAABBBBK..................",
    "KBBBBBBBK...................",
    "KBBBBBBK....................",
    ".KKKKKK....................."
  ] };

  const mallet = { x: 30, y: 26, rows: [
    "........................KKK.",
    "......................KKTTHK",
    ".....................KTTTTHK",
    "....................KTTTTHHK",
    "..................KKTTTHHHK.",
    ".................KTTTTHHKK..",
    "...............KKTTTTHHK....",
    ".....KKKKK....KTTTTHHHK.....",
    "...KKEEEEEK.KKTTTTHHKK......",
    "..KRPPPRRREKTTTTHHHK........",
    ".KRPPPPPRRRETTTHHKK.........",
    ".KPPPPPPPRREEHHHK...........",
    "KRRPPPPPRRRREHKK............",
    "KRRRPPPRRRRREMK.............",
    "KRRRRRRRRRRREMK.............",
    "KMRRRRRRRRREEMK.............",
    ".KRRRRRRRRREMK..............",
    ".KMRRRRRRREMMK..............",
    "..KMMEEEEEMMK...............",
    "...KMMMMMMMK................",
    "....KKMMMKK.................",
    "......KKK..................."
  ] };

  const wave = { x: -4, y: -13, rows: [
    "........dd..",
    "......dddd..",
    ".....dddd...",
    "....ddd.....",
    "..dddd....nn",
    ".dddd....nnn",
    ".dd....nnnn.",
    ".cc...nnnn..",
    ".cc..dnn....",
    "ccc..dd.....",
    "cc...dd.....",
    "cc..ddd.....",
    "cc..dd......",
    "....dd......",
    "....dd......"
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
    const t = frame % 48;
    const k = (t + 8) % 48;
    const decay = Math.max(0, 1 - (k - 11) / 22);
    const shake = k < 11 ? 0 : Math.round(1.6 * decay * Math.sin((k - 11) * Math.PI / 2));
    paint(low, shake, shake);
    paint(high, -shake, -shake);
    paint(handle);
    const tap = Math.max(0, Math.min(1, (k - 4) / 7, (19 - k) / 8));
    tilt(mallet, 53, 28, .54 * tap - .18);
    if (k >= 11 && k < 31) paint(wave, 37 + Math.round((k - 11) / 4), 12);
    if (k === 11 || k === 12) shine(32, 35, 3);
    return canvas;
  };
})();
return tuningfork_16bit;
},
function(){
const timingbeat_16bit = (() => {
  // 拍に合わせる　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", r: "#de4180",
    p: "#ff90b5", u: "#ffcedc"
  };

  const lane = { x: -2, y: 8, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.....",
    "....KKKacccccccccccccccccccccccccccccccccccccccccccaKKK....",
    "...KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKKK...",
    "..KKKabbbaabbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaKKK..",
    ".KKKabbbaabbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaKKK.",
    "KKKabbbabbbbbbaaaaabbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaKKK",
    "KKDbbbabbbbbaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaabbaDKK",
    "KKDbbaabbbbaaaaaaaaaaabbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbabbbbaaaaaaaaaaaaabbbbaaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbabbbBBBBBBBBBBBBBBBbbbBBBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbbbbBBBBBBBBBBBBBBBBBbbbBBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbbbbaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbbaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbBBBBBBBBBBBBBBBBBBBbbbBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbbbBBBBBBBBBBBBBBBBBBBbbbBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbbbaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbbaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbbaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbbbbaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDbbabbbBBBBBBBBBBBBBBBbbbBBBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbabbbbBBBBBBBBBBBBBbbbbBBBBBBBBBBBBBBBBBBBBBBBBBBabaDKK",
    "KKDbbaabbbbaaaaaaaaaaabbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabaDKK",
    "KKDabbabbbbbaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaabaaDKK",
    "KKKDabbabbbbbbaaaaabbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaabaaDKKK",
    ".KKKDabbaabbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaDKKK.",
    "..KKKDabbaabbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabaaDKKK..",
    "...KKKDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaDKKK...",
    "....KKKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKKK....",
    ".....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const ring = { x: 1, y: 11, rows: [
    "...........KKKKK...........",
    "........KKKGGGGGKKK........",
    ".......KGGGGGGGGGGGK.......",
    ".....KKGGWWWWOOOGGGGKK.....",
    "....KHGGYWWWWHHHOOGGGHK....",
    "...KHGGYYYHHHHHHHHOGGGHK...",
    "...KGGYYYHHHKKKHHHHOGGGK...",
    "..KHGYYYHHKK...KKHHHOGGHK..",
    "..KGYYYHKK.......KKHOOGGK..",
    ".KHGYYHHK.........KHHOGGHK.",
    ".KHGGOHK...........KHOGGHK.",
    ".KGGOHHK...........KHHOGGK.",
    "KHGGOHK.............KHOGGHK",
    "KHGGOHK.............KHOGGHK",
    "KHGGOHK.............KHOGGHK",
    "KHGGOHK.............KHOGGHK",
    "KHHGGOK.............KOGGHHK",
    ".KHGGOHK...........KHOGGHK.",
    ".KHGGOOK...........KOOGGHK.",
    ".KHHGGOHK.........KHOGGHHK.",
    "..KHGGGOKK.......KKOGGGHK..",
    "..KHHGGGOHKK...KKHOGGGHHK..",
    "...KHHGGGOOHKKKHOOGGGHHK...",
    "...KHHHGGGGOOOOOGGGGHHHK...",
    "....KHHHGGGGGGGGGGGHHHK....",
    ".....KKHHHHGGGGGHHHHKK.....",
    ".......KHHHHHHHHHHHK.......",
    "........KKKHHHHHKKK........",
    "...........KKKKK..........."
  ] };

  const pink = { x: -6, y: -13, rows: [
    ".........KKK.......",
    "........KprrK......",
    "........KprPrKK....",
    "........KprrPPrKK..",
    "........KprrrrPPrK.",
    "........KprrrrrrrK.",
    "........KprrrrrrrrK",
    "........KprrKKrrrrK",
    "....KKKKKprrK.KKrrK",
    "..KKppprrprrK...KK.",
    ".KpuuuuupprrK......",
    "KppuuuuuprrrK......",
    "KppuuuuuprrrK......",
    "KpppppppprrrK......",
    "KMppppppprrrK......",
    ".KMMppprrMMK.......",
    "..KMMMMMMMK........",
    "...KKMMMKK.........",
    ".....KKK..........."
  ] };

  const blue = { x: -6, y: -13, rows: [
    ".........KKK.......",
    "........KnccK......",
    "........KncdcKK....",
    "........KnccddcKK..",
    "........KnccccddcK.",
    "........KncccccccK.",
    "........KnccccccccK",
    "........KnccKKccccK",
    "....KKKKKnccK.KKccK",
    "..KKcccbbnccK...KK.",
    ".KcdddddcnccK......",
    "KccdnnddccccK......",
    "KccdddddccccK......",
    "KcccccccccccK......",
    "KaccccccccccK......",
    ".KaacccbbaaK.......",
    "..KaaaaaaaK........",
    "...KKaaaKK.........",
    ".....KKK..........."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 15) % 48;
    paint(lane);
    paint(ring);
    for (let i = 0; i < 2; i++) {
      const age = (k + i * 24) % 48;
      if (age < 19) paint(i ? blue : pink, 44 - Math.round(30 * age / 18), 29);
      else if (age < 28) {
        const r = 3 + (age - 19) * 1.32;
        const color = i ? "n" : "u";
        for (let j = 0; j < 24; j++) {
          const a = j * Math.PI / 12;
          disk(14 + Math.round(r * Math.sin(a)), 25 + Math.round(r * Math.cos(a)), 1, color);
        }
        shine(14, 25, 28 - age, "W");
        disk(14, 25, Math.floor((28 - age) * .55), "W");
      }
    }
    return canvas;
  };
})();
return timingbeat_16bit;
},
function(){
const bottlemail_16bit = (() => {
  // お問い合わせ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const bottle = { x: 1, y: 1, rows: [
    "....................................KKK...........",
    "...................................KKKKK..........",
    "..................................KKKaKKK.........",
    ".................................KKKaabKKK........",
    "................................KKKaabbbKKK.......",
    "...............................KKKaabbbcbKKK......",
    "..............................KKKaabbbcccbKKK.....",
    ".............................KKKaabbbccdcbbKKK....",
    ".........................KKKKKKaaabbccdddcbaKKK...",
    "....................KKKKKKKKKKaaabcccdddddcbaKKK..",
    "...................KKKKKKKaaaaaabcccdddddddcbaKKK.",
    "..................KKKaaaaaaaaaabcccdddddddddbbaKKK",
    ".................KKKaabbbbbbbbbcccdddddddddccbbaKK",
    "...............KKKKaannccccccccccdddddddddccbbaKKK",
    "..............KKKKaannncccccccccdddddddddccbbaKKK.",
    ".............KKKaaannnddddddddddddddddddccbbaKKK..",
    "............KKKaabnnndddddddddddddddddddcbbaaKK...",
    "...........KKKaabnnndddddddddddddddddddcbbaaKKK...",
    "..........KKKaabnnndddddddddddddddddddcbbaaKKK....",
    ".........KKKaabnnndddddddddddddddddddcbbaaKKK.....",
    "........KKKaannnndddddddddddddddddddcbbaaKKK......",
    "......KKKKaannnndddddddddddddddddddccbbaaKK.......",
    ".....KKKKaannndddddddddddddddddddddccbbaaKK.......",
    "....KKKaaannnddddddddddddddddddddddccbbaKKK.......",
    "...KKKaabnnndddddddddddddddddddddddcbbaaKK........",
    "..KKKaabnnndddddddddddddddddddddddccbbaaKK........",
    ".KKKaacnnnddddddddddddddddddddddddccbbaaKK........",
    ".KKaacnnndddddddddddddddddddddddddccbbaKKK........",
    ".KKaccnndddddddddddddddddddddddddccbbaaKK.........",
    ".KKacddddddddddddddddddddddddddcccbbaaKKK.........",
    ".KKacdddddddddddddddddddddddddcccbbaaKKK..........",
    "KKKacddddddddddddddddddddddddcccbbaaKKK...........",
    "KKaaccdddddddddddddddddddddccccbbaaKKK............",
    "KKabccddddddddddddddddddddccccbbaaKKK.............",
    "KKabccddddddddddddddddddcccccbbaaKKK..............",
    "KKabccdddddddddddddddddccccbbbaaKKK...............",
    "KKabbcccdddddddddddddcccccbbaaaKKK................",
    "KKKabbbcccddddddddddcccccbbaaKKKK.................",
    ".KKKaabbcccccddddddcccccbbaaKKKK..................",
    "..KKKaabbbcccccddccccccbbaaKKK....................",
    "...KKKaabbbbccccccccccbbaaKKK.....................",
    "....KKKKaabbbbbbcccccbbaaKKK......................",
    ".....KKKKaabbbbbbbbbbbaaKKK.......................",
    ".......KKKaaabbbbbaaaaaKKK........................",
    "........KKKKKKKKaaaaaaKKK.........................",
    ".........KKKKKKKKKKKKKKK..........................",
    "...............KKKKKKKK..........................."
  ] };

  const scroll = { x: 9, y: 9, rows: [
    ".......................K.........",
    "......................KOK........",
    ".....................KOFOK.......",
    "....................KOFFFOK......",
    "...................KOFFFFFOK.....",
    "..................KOFFFFFFIOK....",
    ".................KOFFFFFFFFOOK...",
    "................KOFFFFFFFFIIOOK..",
    "...............KOFFFFFFFFIIIIOOK.",
    "..............KOFFFFFFFFIIIIIIOOK",
    ".............KOFFFFFFFFIIIIIIOOK.",
    "...........KKOFFFFFFFFIIIIIIOOK..",
    "..........KOIFFFFFFFFIIIIIIOOK...",
    ".........KRRRHFFFFFFIIIIIIOOK....",
    "........KORRRRHFFFFIIIIIIOOK.....",
    ".......KOPPPRRRHFFIIIIIIOOK......",
    "......KOMPPPRRMRHIIIIIIOOK.......",
    ".....KOIMPPPRRMRRHIIIIOOK........",
    "....KOIFMMRRRMMRRRHIIOOK.........",
    "...KOIFFFMMMMMRRRRRHOOK..........",
    "..KOIFFFFFMMMIHRRRRRHK...........",
    ".KOIFFFFFFFFIIIHRRRRHK...........",
    "KOIFFFFFFFFIIIIIHRRRHK...........",
    "KOIIFFFFFFIIIIIIOHHHHK...........",
    ".KOIIFFFFIIIIIIOKKKKK............",
    ".KOIIFFFIIIIIIOK.................",
    ".KOIIIFIIIIIIOK..................",
    "..KOIIIIIIIIOK...................",
    "..KOIIIIIIIOK....................",
    "...KKOOIIIOK.....................",
    ".....KKKOOK......................",
    "........KK......................."
  ] };

  const glare = { x: 7, y: 18, rows: [
    ".............WW.............",
    "............WWW.............",
    "...........WWW..............",
    "..........WWW...............",
    ".........WWW................",
    "........WWW.................",
    "......WWWW..................",
    ".....WWWW...................",
    "....WWW.....................",
    "...WWW......................",
    "..WWW.......................",
    ".WWW......................WW",
    "WWW......................WWW",
    "WW......................WWW.",
    ".......................WWW..",
    "......................WWW...",
    "....nn...............WWW....",
    "....nnn.............WWW.....",
    ".....nnn...........WWW......",
    "......nnn..........WW.......",
    ".......nn..................."
  ] };

  const neck = { x: 33, y: 3, rows: [
    ".KKKKK..............",
    "KnnddBK.............",
    "KnnnddBK............",
    "KdnnnddBK...........",
    "KddnnnddBK..........",
    "KBddnnnddBK.........",
    ".KBddnnnddBK........",
    "..KBddnnnddBK.......",
    "...KBddnnnddBK......",
    "....KBddnnnddBK.....",
    ".....KBddnnnddBK....",
    "......KBddnnnddBK...",
    ".......KBddnnnddBK..",
    "........KBddnnnddBK.",
    ".........KBddnnnddBK",
    "..........KBddnnddBK",
    "...........KBdddddBK",
    "............KBddddBK",
    ".............KBBBBBK",
    "..............KKKKK."
  ] };

  const plug = { x: 34, y: -1, rows: [
    "......KKKKK.........",
    ".....KHHHHHK........",
    "...KKHHJOJJHK.......",
    "..KHHHOOOOJJHK......",
    ".KHHOOOOOOOJJHK.....",
    "KHHOOIIOOOOOJJHK....",
    ".KHHOIIIOOOOOJJHK...",
    "..KHHOIIIOOOOOJJHK..",
    "...KHHJIIIOOOOOJJHK.",
    "....KHHJIIIOOOOOJJHK",
    ".....KHHJIIOOOOOOJHK",
    "......KHHJOOOOOOJJHK",
    ".......KKHJJOOOJJJHK",
    ".........KHJJOJJJHHK",
    "..........KHJJJJJHK.",
    "...........KHJJJHK..",
    "............KHJHK...",
    ".............KHK....",
    "..............K....."
  ] };

  const surf = { x: -1, y: 36, rows: [
    ".........................................aaaaa.....",
    ".......aaaaa...........aaa.............aaWWWWWaa...",
    ".....aaWWWWWaa.......aaWWWaa..........aWWWWWWWWWaa.",
    "....aWWWWWWWWWa....aaWWWWWWWa.......aaWWWWWWWWWWWna",
    "..aaWWWWWWWWWWWa.aanWWWWWWWWWaa....annnWWWWWWWWWnaa",
    ".annnWWWWWWWWWnaannnnWWWWWWWnnaaaaannnnnnWWWWWncaa.",
    ".acccnnWWWWWnnnnnnnnnnnWWWnnnnnnannnnnncccnnnccaa..",
    ".aacccccccnnnnnnnnnnnnncccccnnnnnnnnncccccccccaaa..",
    "aaaaaccccccccnnnnnnnncccccccccnnnnnncccccccccaaa...",
    "aaaaaaacccccccccnnncccccccccccccnncccccccccaaaa....",
    ".aaaaaaaaccccccccccccaaaaacccccccccccccaaaaaaa.....",
    "...aaaaaaaaccccaaaaaaaaaaaaaaacccccaaaaaaaaaa......",
    ".....aaaaaaaaaaaaaaaaa....aaaaaaaaaaaaaaaaa........",
    "........aaaaaaaaaa..........aaaaaaaaaaa............",
    "..........aaaa.................aaaa................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 26) % 72;
    const a = k * Math.PI / 36;
    const rock = .09 * Math.sin(2 * a), y = Math.round(1.4 * Math.cos(2 * a));
    const open = Math.max(0, Math.min(1, (k - 12) / 11, (62 - k) / 10));
    const paper = Math.round(10 * Math.max(0, Math.min(1, (k - 20) / 13, (54 - k) / 13)));
    tilt(bottle, 23, 30, rock, 0, y);
    tilt(scroll, 23, 30, rock, paper, y - paper);
    tilt(glare, 23, 30, rock, 0, y);
    tilt(plug, 44, 8, rock + .81 * open, Math.round(7 * open), y + Math.round(16 * open));
    tilt(neck, 23, 30, rock, 0, y);
    bend(surf, j => 2 * Math.sin(2 * a + j * .28));
    return canvas;
  };
})();
return bottlemail_16bit;
}
]);
