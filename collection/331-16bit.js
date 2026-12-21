window.pixelBatch("331-16bit",[
function(){
const conductor_16bit = (() => {
  // タクトの指揮者　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    s: "#f39964", t: "#ffdab3"
  };

  const maestro = { x: 0, y: -2, rows: [
    "....................KKKKKK..............",
    "..............KKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKSSSSKKKKKKKKK......",
    ".....KKKKKKKKKKSSSSSSSSSSWWWWWCKKKK.....",
    "....KKKKAAAAASSCCCCCCCCWWWWWWWWWCKKK....",
    "...KKKCWWWCCCACCCCCCCCWWWWWWWWWWWCKKK...",
    "...KKCWWWWWCCCACCCCCCCWWWWWWWWWWWCAKK...",
    "..KKKWWWWWWWCCAACCCCCCWWWWWWWWWWWCAKK...",
    "..KKCCWWWWWCCCCACCCCCCAWWWWWWWWWCAAKKK..",
    "..KKCCCWWWCCCCCASCCCCCCAAWWWWWCAAASSKK..",
    "..KKCCCCCCCCCCCASCCSCCCCAAAAAAAAACSSKKK.",
    "..KKSCCCCCCCCCAASSSSCCCCCSSAAACCCCCSSKKK",
    ".KKKSCCCCCCCCCASSSSSCCCCSSStSSSCCCCSSSKK",
    ".KKSSSCCCCCCCASSSSSCCCCCSSSttSSSSCCSSSKK",
    ".KKSSCSSAAAAASSSSSSCCCSSSSttttSSSSSSSKKK",
    ".KKCCCCSSSSSSSSSSStSSSSSSSttttttSSSSSKK.",
    "KKKCWWWWWSSSSSSSSttSSSSSStttttttttBBKKK.",
    "KKCCWWWWWCCASSStttSBBBBtttttttttBBBBKKK.",
    "KKCCWWWWWCCASSSttttBBBBBBBttttBKKBBttKK.",
    "KKCCCCCCCCCASStttttttKKKBBttttKWWKtttKK.",
    "KKSCCCCCCCAASSttttttKKWWKtttttKWWKtttKK.",
    "KKKCCCCCCCASSStHttttKKWWKtttttKKKKtttKK.",
    ".KKSSSAAASSSSttHttttKKKKKtttttKHHKtttKK.",
    ".KKKSSSSSSSSStHHttttKHHHKttttttKKtttKKK.",
    "..KKKKSSSHtttHHttttttKKKttttttttttttKK..",
    "...KKKKDDHHHHHttPPPPPttttttttttttttKKK..",
    ".....KKKDDHHHsstPPPPPtttttttttttttsKK...",
    "......KKKDDCCsssttttttttttMMMttttsKKK...",
    ".......KKKDDCCssstttttttttttttttsKKK....",
    "........KKKDDDCCsssttttttttttMsKKKK.....",
    ".........KKBDDDDDsMMRstttttMRMBKKKK.....",
    ".........KKKBBDDDDMRRRssGMMRRRBBBKK.....",
    ".........KKKDBBBBBRRRRRGGGRRRRRBBKKK....",
    ".........KKKDDBBBBMRRRMMGMMRRRBBKKKKK...",
    "........KKKDDDDDBBMMRMMCCMMMRMBBKKKKK...",
    "........KKKDDDDDDBMMMCCCCCCCMMBDKKKKK...",
    ".......KKKKDDDDBBBMBBCCCCCCBBBBDDKKKK...",
    ".......KKKKDDDBBBBBBBBCCCCCBBBDDDKKK....",
    "......KKKKDDDDDBBBBBBBGGCCCBBDDDKKKK....",
    "......KKKKDDDDDDDBBBBBGGCCCBBDDDKKKK....",
    "......KKKKDDDDDDDDDBBBBDCCBBDDDKKKKK....",
    ".....KKKKKDDDDDDDDDDDBBBCCBDDDDKKKK.....",
    ".....KKKKDDDDDDDKKKKDDDGGCDDDDKKKKK.....",
    ".....KKKKDDDDDDKKKKKKKKGGKDDDDKKKKK.....",
    "....KKKKKDDDDKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKDDDKKKDDDDKKKKKKKKKKKKKKKKK....",
    "...KKKKKDDDKKBBBBBBDKKKDBKKKKKKKKKKKK...",
    "...KKKKKDKKKDDDDDDDDKKKDDDDDKKKKKKKKK...",
    "...KKKKKKKDDDDDDDDDDKKKDDDDDDDKKKKKKKK..",
    "..KKKKKKKKDDDDDDDDDDKKKDDDDDDDDDDKKKKKK.",
    "..KKKKKKKKDDDDDDDDDDKKKDDDDDDDDDDKKKKKK.",
    "..KKKKKKKKDDDDDDDDDDKKKKDDDDDDDDKKKKKKK.",
    "..KKKKKKKKKDDDDDDDDKKKKKKKKKKKKKKKKKKK..",
    "...KKK..KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKK..KKKKKKKKKK.......",
    "..........KKKKKKKKKK...................."
  ] };

  const palm = { x: 28, y: 29, rows: [
    "...................K...",
    "..................KWK..",
    ".............KKKKKWWWK.",
    ".KKKKKK....KKAAASWWWWWK",
    "KDDDDDDKKKKACCCCCWWWWWK",
    "KDDDDDDDDAAACWWCCWWWWWK",
    "KDDDDDDDDAAACCCCCAWWWK.",
    "KDDDDDDDAAAAAAAAAAAWBK.",
    "KDDDDDDDAABAAAAAAASBBK.",
    ".KKDDDDDAAABBAAASSBBK..",
    "...KKDDDDDDDBBBBBBBK...",
    ".....KKKDDDDDDBBBKK....",
    "........KKDDDDDDK......",
    "..........KKKKKK......."
  ] };

  const arm = { x: 11, y: 20, rows: [
    ".....................................KK.",
    "....................................KWWK",
    "..................................KKWWWK",
    ".................................KWWWWK.",
    "................................KWWWWK..",
    "..............................KKWWWKK...",
    ".............................KWWWWK.....",
    "............................KWWWWK......",
    "..........................KKWWWKK.......",
    ".........................KWWWWK.........",
    "........................KWWWWK..........",
    "................KKK...KKWWWKK...........",
    ".KKKKKKK.....KKKSSSKKKWWWWK.............",
    "KDBBDDDDKK..KAAAAAAASWWWWK..............",
    "KDBBBBDDDDKKKWWWWCCASSWKK...............",
    "KDDBBBBBDDDDWWWWWCCAASHK................",
    "KDDDDBBBBBDWWWWWWWCASSBK................",
    "KDDDDDDBBBBCWWWWWAASASBK................",
    "KDDDDDDDDBCCBWWWAASASSBK................",
    ".KKDDDDDDDCCCAAAASAASBK.................",
    "...KKDDDDDCCHBBBSSSBBBK.................",
    ".....KKDDDDDHHBBBBBBBK..................",
    ".......KKDDDHHHDBBBKK...................",
    ".........KKDDDDDDDK.....................",
    "...........KKKKKKK......................"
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
    const t = frame % 36;
    const beat = Math.floor(t / 12), u = (t % 12) / 12;
    const strike = Math.sin(Math.PI * Math.pow(u, .76));
    paint(maestro);
    tilt(palm, 31, 34, -.23 + .16 * Math.sin(t * Math.PI / 18));
    tilt(arm, 14, 35, -.21 + [.5, .3, .38][beat] * strike);
    return canvas;
  };
})();
return conductor_16bit;
},
function(){
const paperoni_16bit = (() => {
  // 一つ目の提灯おばけ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce"
  };

  const shade = { x: 2, y: -2, rows: [
    ".................KKKKKKK.................",
    "...............KKKKKKKKKKK...............",
    "..............KKKKJJJJJKKKK..............",
    ".............KKKJJJJJJJJJKKK.............",
    "............KKKJJJJKKKJJJJKKK............",
    "..........KKKKJJJKKKKKKKJJJKKKKK.........",
    ".........KKKKKJJKKKKKKKKKJJKKKKKK........",
    "........KKKDDDDDDDDDDDDDDDDDDDDKKK.......",
    ".......KKKDSSSSSSSSSSSSSSSSSSSSDKKK......",
    ".......KKKBBBBBBBEEEEEEEBBBBBBBDKKK......",
    ".......KKKDBBERRRRRRRRREEEEEBBDDKKK......",
    ".......KKKKRRPPPRRRRRRRRRREEEEDKKKK......",
    "......KKKKRPPPPPPPRRRRRRRRREEEEKKKK......",
    ".....KKKRRPPPPPPPPPRRRRRRRRRREEEEKKK.....",
    "....KKKRRPPPPPPPPPPPRRRRRRRRRREEEEKKK....",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK....",
    "...KKRRRPPPPPPPPPPPPPRRRRRRRRRRREEEKKK...",
    "..KKKRRRPPPPPPPPPPPPPRRRRRRRRRRREEEEKKK..",
    "..KKRRRPPPPPPPPPPPPPPPRRRRRRRRRRREEEMKK..",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    ".KKRRRRPPPPPPPPPPPPPPPRRRRRRRRRRRREEEMKK.",
    ".KKRRRPIIIPPPPPPPPPPPPPRRRRRRRRRRREEEEKK.",
    ".KKRRRPIIIPPPPPPPPPPPPPRRRRRRRRRRREEEEKK.",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    "KKMRRRPPPPPPPPPPPPPPPPPRRRRRRRRRRREEEEMKK",
    "KKMRRRPIIIPPPPPPPPPPPPPRRRRRRRRRRREEEEMKK",
    "KKMRRRPIIIPPPPPPPPPPPPPRRRRRRRRRRREEEEMKK",
    "KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKMERRRPPPPPPPPPPPPPPPRRRRRRRRRRREEEEEMKK",
    "KKKEERRPPPPPPPPPPPPPPPRRRRRRRRRREEEEEEKKK",
    ".KKMERRPPPPPPPPPPPPPPPRRRRRRRRRREEEEEMKK.",
    ".KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.",
    ".KKMMEERPPPPPPPPPPPPPRRRRRRRRREEEEEEMMKK.",
    ".KKKMEEEPPPPPPPPPPPPPRRRRRRRREEEEEEEMKKK.",
    "..KKMMEEEPPPPPPPPPPPRRRRRRREEEEEEEEMMKK..",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKMEEEEPPPPPPPRRRRREEEEEEEEEEEMKKK...",
    "....KKMMEEEEEPPPEEEEEEEEEEEEEEEEEMMKK....",
    "....KKKMMMEEEEEEEEEEEEEEEEEEEEEMMMKKK....",
    ".....KKKKMMMMMMMMMMMMMMMMMMMMMMMKKKK.....",
    "......KKKKMMMEEEEEEEEEEEEEEEMMMKKKK......",
    "........KKKKDDDDDDDDDDDDDDDDDDKKK........",
    "........KKKDSSSSSSSSSSSSSSSSSSDKKK.......",
    "........KKKDBBGGGGBBBBBBBBBBBDDKKK.......",
    "........KKKKDDDDDDDDDDDDDDDDDDKKKK.......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const face = { x: 16, y: 9, rows: [
    ".........MMMMM.........",
    ".......MMKKKKKMM.......",
    ".....MMKKKYYYKKKMM.....",
    "....MKKYYYYYYYYYKKM....",
    "...MKKYYYYYYGGGKYKKM...",
    "..MKKYYYYYGGGWKKKYKKM..",
    "..MKYYYYYGGGWWWKKKYKM..",
    ".MKYYYYYGGGWWWWWKKGYKM.",
    ".MKYYYYGGGOOWWWKKKOGKM.",
    ".MKYYYYGGGOOKWKKKKKGKM.",
    "MKYYYYYGGGOOKKKKKKKGYKM",
    "MKYYYYGGGOOOKKKKKKKOGKM",
    "MKYYYYGGGOOOKKKKKKKOGKM",
    "MKYYYYGGGOOOKKKKKKKOGKM",
    "MKYYYYGGGOOOKKKKKKKOGKM",
    ".MKYYYGGGOOOKKKKKKKOGM.",
    ".MKYYYYGGGOOOKKKKKOGKM.",
    ".MKYYYYGGGFFOKKKKKOGKM.",
    "..MKYYYGGGFFOKKKKKOGM..",
    "..MKKYYYGGFFOOKKKOGKM..",
    "...MKKYYYGGGOOOKOGKM...",
    "....MKKYYYGGGOOOGKM....",
    ".KK..MMKKKYYGGGKMM.KK..",
    "..KWK..MMKKKKKMKKKKWW..",
    "..KKWWK..MMKKKKKWWWWW..",
    "...KWWWWKKKKKKKKKWWW...",
    "....KWWWKKKKKKKKKWWW...",
    "....KWWKKKKKKKKKKKW....",
    ".....KWKKKKKKKKKKKK....",
    ".......KKKKKKKKKK......",
    "...........KKK........."
  ] };

  const tongue = { x: 23, y: 34, rows: [
    ".....KKK........",
    ".KKKKMMMK.......",
    "KMRRRRRRMK......",
    ".KMRMRRPPMK.....",
    ".KMRRMRPPPMK....",
    "..KMRMRRPPMMK...",
    "..KMMRMRPPPMMK..",
    "...KMRMRRPPRMK..",
    "...KMMRMRPPPMMK.",
    "....KMRRRRPPRMK.",
    "....KMMRRRRRRMK.",
    ".....KMRRRRRRMK.",
    ".....KMRRRRRRRMK",
    ".....KMRRRRRRRMK",
    ".....KMRPPPRRMMK",
    ".....KMRPPPRRMK.",
    ".....KMRRRRRMMK.",
    ".....KMRRRRRMK..",
    ".....KMMMRRMMK..",
    ".....KMMMMMMK...",
    "......KKKKKK...."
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const stretch = .98 + .09 * Math.sin(a);
    const h = Math.round(shade.rows.length * stretch);
    for (let j = 0; j < h; j++) {
      const row = shade.rows[Math.floor(j * shade.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(shade.x + i, shade.y + j, row[i]);
    }
    const y = Math.round((stretch - 1) * 27);
    paint(face, 0, y);
    const length = Math.round(19 * Math.min(1, .65 + .68 * Math.cos(a)));
    for (let j = 0; j < length; j++) {
      const row = tongue.rows[Math.floor(j * tongue.rows.length / length)];
      const shift = Math.round(.19 * j * Math.sin(2 * a - j / 7));
      for (let i = 0; i < row.length; i++) dot(tongue.x + i + shift, tongue.y + j + y, row[i]);
    }
    return canvas;
  };
})();
return paperoni_16bit;
},
function(){
const goat_16bit = (() => {
  // 崖っぷちの山羊　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const body = { x: 0, y: 10, rows: [
    "...............................KK......................",
    "..............................KCCKK....................",
    ".............................KCCCCCKKK.................",
    "............................KCCWCCCCCCKK...............",
    "..................KKKKKKKKKKCCWWWWCCCCCCK..............",
    ".K............KKKKSSSSSSSSSKCWWWWWWWCCCCK..............",
    "KWKK........KKAAAAWWWWWWWAACWWWWWWWWWCCCK..............",
    "KAWWKK....KKAAWWWWWWWWWWWWCWWWWWWWWWWCCK...............",
    ".KWWWWK.KKAAWWWWWWWWWWWWWCCMRMWWWWWWCCCK...............",
    ".KAWWWWKAAWWWWWWWWWWWWWWCCWMMRMWWWWWCCCK...............",
    ".KAWWWWAAWWWWWWWWWWWWWWCCWWMMMRMWWWCCCCK...............",
    "..KAWWWAAWWWWWWWWWWWWWWCWWWWMMMRMWWCCCK................",
    "..KAWWAAWWWWWWWWWWWWWWCWWWWWWMMMRRMCCCBK...............",
    "..KAAWAAWWWWWWWWWWWWWCWWWWWWWWMMMMRMCCSK...............",
    "..KAAAAAWWWWWWWWWWWWCCCWWWWWWWWMMMMRMCSK...............",
    "...KABAAAWWWWWWWWWWWWCCCCWWWWWWWWMMMRMSBK..............",
    "...KABAAAWWWWWWWWWWWWCCCCCCWWWWWWCMMMMMBK..............",
    "....KBSAAAWWWWWWWWWWWWCCCCCCCWWWCCCMMMMBK..............",
    ".....KBAAAAAWWWWWWWWWWCCCCCCCCCWCCCCMMMK...............",
    ".....KBSAAAAAAWWWWWWWWWCCCCCCCCCCCCCSSBAKK.............",
    ".....KBBSSAAAAAAAAWWWWWWCCCCCCCCCCCCSBBAAAK............",
    "......KBBSSSAAAAAAAAAAAACCCCCCCCCCCCBBAAAAAKKKK........",
    "......KDBBSSSSAAAAAAAAAAACCCCCCCCCCBBAAAADDDDDDK.......",
    "......KDCBBBSSSSSSSSSSSSSCCCCCCCCBBBAAAAADDDDDDK.......",
    "......KDCCBBBBSSSSSSSSSSSSCCCCCCBBBBAAAAADDDDDDK.......",
    "......KDCCCCBBBBBBSSSSSSSSCCCCBBBDDDDDAAADDDDDDDKK.....",
    "......KDCCCCCBDBBBBBBBBBBBBCBBBBBDDDDDDAAAAAAABDDDK....",
    "......KDCCCCCBDKDCCBBBBBBBKKKKBBBDDDDDDSAAAAAASBBDK....",
    "......KDCCCCCBDKDCCCCBDKKK....KBBDDDDDDSSAAAAASSBDDK...",
    "......KDCCCCCBDKDCCCCBDK.......KBBBBBBSSSSSSSSBBBBDK...",
    "......KDCCCCCBDKDCCCCBDK......KDDBBBBBSSSSSSBBBBBBDDK..",
    "......KDCCCCCBDKDCCCCBDK......KDDBSSSSSSSSBBBBBBBBBDK..",
    "......KDDDDDDDDKDDDDDDDK......KDBBBBBBBBBBBBBBBBBBBDDK.",
    "......KDDDDDDDDKDDDDDDDK......KDBBBBBBBBBBBBBBBBBBBDDK.",
    "......KDDDDDDDDKDDDDDDDK.....KDBBBBBBBBBBBBBBBBBBBBBDDK",
    "......KDDDDDDDDKDDDDDDDK.....KDBBBBBBBBBBBBBBBBBBBBBDDK",
    ".......KKKKKKKK.KKKKKKK......KDDDDDDDDDDDDKKKKKKKKKKKK.",
    "..............................KKKKKKKKKKKK............."
  ] };

  const head = { x: 15, y: -1, rows: [
    "................KKK...................",
    ".....KKK.......KKKKKKK................",
    ".KKKKDDDKK......KKKKKKK...............",
    "KDDDDDDDDDKKK...KKKKKKKK..............",
    ".KKDDDDDDDDSSK...KKKKKKKK.............",
    "...KKKDDDSSDDKKKK.KKKKKKK.............",
    "......KKKDDDDDDBBKKKKKKKKK............",
    ".........KDDBBBDKKKKSSSSSKKK..........",
    "..........KDDDDDDAAAAAAAAASSKK........",
    "..........KDDDDAAAAAAAAAAAAASSK.......",
    ".......K...KDDAACCCCCCCAAAAAASSK......",
    "......KCKK.KDAACCWWWWCCCAAAAAASSK.....",
    ".....KCCCCKKKACCCWWWWCCCCAAAAASSK.....",
    "....KCPPCCCCAACCCWWWWCCCCAAAAAKKSK....",
    "...KCCCPPPCCAACCCCCCCKKKCAAAAKWWKK....",
    "....KCCCPPPBAAACCCCCKKWWKAAAAKWWKBK...",
    ".....KCCCPPBAAAACCCCKKWWKAAFFKKKKBK...",
    "......KKCCCBAAAAAAAAKKKKKFFFFKHHKFK...",
    "........KCCBSAAAAAAAKHHHKFFFFFKKPPFK..",
    ".........KCBSAAAAAAAAKKKFFFFFPPPPPPPK.",
    "..........KKBSAAAPPPPAFFFFFFPPPPPHHPPK",
    "...........KBSSAAPPPPAFFFFFFPPPPPHHPPK",
    "............KBSSSAAAAAFFFFFFPPPPPPPPPK",
    "............KBBSSSSSSSSFFFFFFPPPPPPPK.",
    ".............KBBBSSSSSSSFFFFHHHHPPFK..",
    "..............KKBBBBSSSSAFFFFFFFFFK...",
    "................KBBBBBBBAACFFFFFAK....",
    ".................KKKBBBBBAACCCCAAK....",
    "....................KKKKKAAACCAAAK....",
    "........................KAAACCAAK.....",
    "........................KAAAACAK......",
    "........................KAAKAAAK......",
    ".........................KKKAAK.......",
    "...........................KAK........",
    "............................K........."
  ] };

  const bell = { x: 28, y: 24, rows: [
    "......KK.......",
    "...KKKJJKK.....",
    "..KJJJJJJJKK...",
    "..KJJYYJJJJJK..",
    ".KJJJYYJJJJJK..",
    ".KJJJYYJJJJJJK.",
    "KJJGGYYGGGGGGK.",
    "KJJGGYYGGGGGGJK",
    ".KKKKHHJJJJJJJK",
    "....KDDDDKKKKK.",
    "....KDDDDK.....",
    ".....KKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 12, 1, 1);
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
    const shake = k => k >= 7 && k <= 34 ? Math.sin((k - 7) * Math.PI / 6.75) * Math.sin((k - 7) * Math.PI / 27) : 0;
    paint(body);
    tilt(head, 32, 21, .26 * shake(t));
    tilt(bell, 33, 24, .58 * shake(t - 3));
    return canvas;
  };
})();
return goat_16bit;
},
function(){
const lure_16bit = (() => {
  // 銀鱗のルアー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf"
  };

  const body = { x: -1, y: 2, rows: [
    ".................................KKKKKKK................",
    "...........................KKKKKKKKKKKKKKK..............",
    ".......................KKKKKKKKKKKQQQQQKKKKKK...........",
    ".KKKK................KKKKKKKQQQQQQQZZZZQQKKKKKK.........",
    "KKKKKKKK...........KKKKKQQQQQQQZZZZXXXXZZMMMKKKK........",
    "KKQQKKKKKKKK.....KKKKKQQQQQZZZZQQXXXXXRRRRRRRMKKK.......",
    "KKQQQQQKKKKKKKKKKKKKQQQQZZQQXXXQQQXXXXRPPWWPRMMKKK......",
    "KKKQZZQQQQQKKKKKKKQQQQZZXXQQXXXXQQXXXRRPPWWKRRMQKKKKK...",
    ".KKQZZZZZQQQQQKKQQQQZQQXXXQQQXXXQQQZZRRPPPKKKRMKQKKKKK..",
    ".KKQQZZZZZZQQQQQQQZZXQQQXXXQQXZZZQQZZRRRRKKKKKMKQQSSKKK.",
    ".KKKQZZZZZZZZZQQZZXXXXQQXXXQQQZZZQQZZKRRRRKKKMMKZQQSSKKK",
    "..KKQZZZZZZZZZZZXXXXXXQQQZZZQQZWWWWBCCRRRRRKRMKZZZQSSSKK",
    "..KKQQZZZZZZZZXXXXXZZZZQQWWWQQWWWWWBCCKKKMMMKKKSSSQKSSKK",
    "..KKKQZZZZZZZZZZSSWWWWWQQWWWWWWWCCCCBCCKKKKKKKCCCQKSSSKK",
    "..KKKQZZZZZZZSCCCCWWWWWWCCCCCCCCCCCCBCCCCKKKCCCSQQSSSKKK",
    "..KKCQZZZZCCCCCCCCCCCCCCCCCCCCCCCCCCCBCCCCCCCSSQQQSSKKK.",
    "..KKQQZSSSSSSSCCCCCCCCCCCCCCCCCCCCCCCBCCCCSSSSQQQKKKKK..",
    "..KKQSSSSSSSSSSSSQQQSCCCCCCCCCCCCCCCCCCSSSSSQQQKKKKKK...",
    ".KKKQSSSSSSSSQQKKKQQQQQQSSSSCCCCCCCSSSSSSQQQQQKKKK......",
    ".KKQSSSSSSQQKKKKKKKKKCQQQQQSSSSSSSSSSQQQQQQQKKKK........",
    "KKKQSSQQQQKKKKKK.KKKKCCKCQQQQQQSSSQQQQQQKKKKKKK.........",
    "KKQQQQQKKKKKK.....KKCCKKKCCKKQQQQQKKKKKKKKKKK...........",
    "KKQQKKKKKKK.......KKCCKKKCCKKKKKKKKKKKKKK...............",
    "KKKKKKKK..........KKCCKKKCCKKKKKKKK.....................",
    ".KKKK.............KKKCCKCCKKK...........................",
    "...................KKCCCCCKK............................",
    "...................KKKCCCKKK............................",
    "....................KKKKKKK.............................",
    ".....................KKKKK.............................."
  ] };

  const hook = { x: 13, y: 25, rows: [
    ".......KKK........",
    "......KAAAK.......",
    "......KWAAK.......",
    "......KWAAK.......",
    "......KWAAK.......",
    ".K....KWAAK....K..",
    "KCK...KWAAK...KCK.",
    "KCCKK.KWAAK...KCK.",
    ".KCCCKKWAAK..KCCK.",
    ".KCCCCKWAAK..KCCCK",
    ".KCCKKKWACCKKCCCCK",
    ".KAAK.KAACCCKAACCK",
    ".KAWAK.KKKCCCCAKK.",
    "..KAWK....KCCCCK..",
    "..KAAWK...KAACCK..",
    "...KAAAKKKAAAKK...",
    "....KAAAAAAAK.....",
    ".....KKAAAKK......",
    ".......KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 20, 1, 1);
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
    const a = t * Math.PI / 24;
    const tug = Math.max(0, 1 - Math.abs(t - 17) / 12);
    const x = Math.round(tug * 5), y = -Math.round(tug * 5);
    const swing = Math.sin(a * 2 - 1.5) * (.19 + .16 * tug);
    tilt(hook, 21, 26, swing, x + 1, y);
    tilt(hook, 21, 26, .18 + Math.sin(a * 2 - 1) * .28, x - 15, y - 5);
    paint(body, x, y);
    if (t >= 10 && t < 27) shine(9 + 2 * (t - 10) + x, 15 + y, 2);
    return canvas;
  };
})();
return lure_16bit;
},
function(){
const pretzel_16bit = (() => {
  // 岩塩プレッツェル　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", Y: "#fff28a",
    I: "#ffdf9e"
  };

  const knot = { x: -3, y: -1, rows: [
    ".............KKKKKK.....................KKKKKK............",
    "...........KKjjjjjjKKK...............KKKjjjjjjKKK.........",
    ".........KKjjJTTTTJjjjKK...........KKjjjJTTTTJjjjKK.......",
    ".......KKjjJTTTYYYTTTJjjK........KKjjJTTTTTTTTTTJjjK......",
    "......KjjJTTTTTYYYTTTTJjjK.....KKjjJTTTTTTTTIIITTJjjK.....",
    ".....KjjJTTTTTTOOOTTTTTJjjK...KjjJTTTTTTTTOOIIITTTJjjK....",
    "....KjjJTTTTOOOOOOOOOjjjjjjK.KjjJTTTTTOOOOOOOOOTTTTJjjK...",
    "...KjjJTTTTOOOOJJJOjjJTTJjjjKjjJTTTTTOOOOOJJJOOOTTTOJjK...",
    "...KjJOTTTOOJJJJJJjjJTTTTJjjjjJTTTTOOOJJJJJJJJJOOTTTJHjK..",
    "..KjHJTTTOIIIJJJHJjJOOTTTTJjjJTTTOOOOJJJJJJHJJJJOTTTOJjK..",
    "..KjJOTTTOIIIHHHHjHJJOOTTTTJjjTTOOOJJJJHHHHHHHJJOOTTTJHjK.",
    ".KjHJOTTTOJJHHHHjjHJJJOOTTTTJjjTOJJJJJHHHHHjHHHJJOTTTOJjK.",
    ".KjHJOTTTOJHHjjjKjHHJJJOOOTTTJjjOJJJHHHjjjjKjjHJJOTTTOJHjK",
    ".KjHJTTTOOJHjjKK.KjHHJJJOOOTTTJjjJHHHHjjKKK.KjHHJOTTTOJHjK",
    ".KjJOTTTOJJHjK...KjjHHJJJJOTTTTJjjHHjjKK.....KjHJOTTTOJHjK",
    "KjHJOTTTOJJHjK....KjjHHJJJOOTTTTJjjjKK.......KjHJOTTTOJHjK",
    "KjHJOTTTOJHHjK.....KjjHHHJJOOTTTOJjjK........KjHJOTTTOJHjK",
    "KjHJOTTTOJHjK......KjjjHHJJJOTTTTJHjjK.......KjHJOTTTOJHjK",
    "KjHJOOTTTJHjK.....KjjJTjHHJJIIITTTJjjK.......KjHJOTTTOJHjK",
    "KjHJJOTTTOJjK.....KjJOOTjHHJIIITTTOJjjK......KjHJTTTOOJHjK",
    "KjHJJOTTTOJHjK...KjHJJTTjjHJJJOTTTTJHjK......KjJOTTTOJJHjK",
    "KjHHJOTTTOJHjK...KjHJTTTOjHHJJOOTTTTJjjK....KjHJOTTTOJJHjK",
    ".KjHJOTTTTJHjK..KjjJTTTOOJjHHJJOOTTTOJjjK...KjHJTTTOOJHHjK",
    ".KjHJOOTTTTJjjKKjjJTTTOOJJjjHJJJOOTTTJHjjK..KjJOTTTOJJHjK.",
    ".KjHJJOOTTTOJjKjjJTTTTOJJJHjHHJJJOOTTTJjjjKKjHJTTTOOJJHjK.",
    ".KjHJJJOTTTTJHjjJTTTTOOJJHHjjHHJJJOOTTTJjjjjjJTTTOOJJHHjK.",
    ".KjHHJJOOTTITJJTTTTTOOJJHHjjjjHHJJJOOTTTJjjjJTTTOOJJJHjK..",
    "..KjHHJJOOTTIITTTTTOOJJJHjjKKjjHHJJJOOTOOJjTTTTOOJJJHHjK..",
    "..KjjHJJJOOTTTITTOOOJJJHHjK..KjjHHJJJOOOJJHjTTOOJJJHHjK...",
    "...KjHHJJJOTTTTOOOOJJJHHjK....KjjHHJJJOJJJHjTTOJJJHHjjK...",
    "....KjHHJJOOTTTTOJJJJHHjjK.....KjjHHJJJJJHHjTOOJJHHjjK....",
    "....KjjHHJJOOOTTTJJJHHjjK.......KjjHHJJJHHjOOOJJHHjjK.....",
    ".....KjjHJJJOOOTTTJHHjjK.........KjjHHHHHjjOOJJJHjjK......",
    "......KjHHJJJJOOTTTTJjjjKKKK.KKKKjjjjHHHjjOJJJJHHjK.......",
    ".......KjHHJJJJOOTTTTTTJjjjjKjjjjJTTIIIIOOJJJJHHjK........",
    ".......KjjHHHJJJOOTTTTTTTTTJjJTTTTTTIIIIJJJJHHHjjK........",
    "........KjjHHHJJJOOOTTTTTTTTTTTTTTTTOOOJJJJHHHjjK.........",
    ".........KKjjHHJJJOOOOOTTTTTTTTTTTOOOOJJJHHHjjKK..........",
    "...........KjjHHJJJJOOOOOOOTTTOOOOOOJJJJHHHjjK............",
    "............KjjHHJJJJJJOOOOOOOOOOOJJJJJHHjjKK.............",
    ".............KjjHHHJJJJJJJJOOOJJJJJJJHHHjjK...............",
    "..............KjjHHHHHJJJJJJJJJJJJJHHHHjjK................",
    "...............KKjjHHHHHHHJJJJJHHHHHHjjKK.................",
    ".................KKjjjHHHHHHHHHHHHHjjKK...................",
    "...................KKKjjjjHHHHHjjjjKK.....................",
    "......................KKKKjjjjjKKKK.......................",
    "..........................KKKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 35) % 60;
    paint(knot);
    const salt = [[7,15],[21,12],[40,8],[18,36],[32,22],[35,11],[47,19],[27,39],[14,7],[9,29],[39,28],[28,21]];
    for (let i = 0; i < salt.length; i++) {
      const [x, y] = salt[i], age = k - 2 * i;
      if (age < 0 || k > 54 + i % 5) continue;
      const h = Math.max(0, Math.round((y + 3) * (1 - Math.pow(age / 11, 2))));
      span(x, y - h + 1, 2, "I");
      span(x, y - h, i % 3 ? 2 : 1, "W");
    }
    if (k >= 31 && k < 53) {
      const x = (k - 30) * 2;
      const y = 16 - Math.round(11 * Math.abs(Math.sin(x * Math.PI / 26)));
      shine(x, y, k % 5 < 2 ? 1 : 2, "Y");
    }
    return canvas;
  };
})();
return pretzel_16bit;
},
function(){
const bulldozer_16bit = (() => {
  // 荒野のブルドーザー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", d: "#64ceff", n: "#bcf4ff"
  };

  const treads = { x: 0, y: 29, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK....",
    "..KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK....",
    "..KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK....",
    "...KKKKKBBBDDDDDDDDBBBDDDDDDDDBBBKKK.....",
    "....KSSSSSSSBDDDSSSSSSSBDDDSSSSSSSBKK....",
    "...KKSSSSSSSBBDDSSSSSSSBBDDSSSSSSSBBKK...",
    "..KKSSSSSDSSSBDSSSSSDSSSBDSSSSSDSSSBKKK..",
    ".KKKSSSSDDDSSBKSSSSDDDSSBKSSSSDDDSSBKKKK.",
    "KKKDSSSDDDDDSBKSSSDDDDDSBKSSSDDDDDSBKDKKK",
    ".KKKKSSSDDDSBBKKSSSDDDSBBKKSSSDDDSBBKKKK.",
    "..KKKSSSSDSSBKDDSSSSDSSBKDDSSSSDSSBKKKK..",
    "...KKKKKBBBKKKDDKKKBBBKKKDDKKKBBBKKKKK...",
    "....KKKKKKKKKDDDDKKKKKKKDDDDKKKKKKKKK....",
    ".....KKKKKKDDDDDDDDKKKDDDDDDDDKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const cab = { x: 1, y: -4, rows: [
    "........KKKKK............................",
    ".......KKKKKKK...........................",
    "......KKKEEEKKK..........................",
    "....KKKKRRRRRKKKKKKKKKKKKKK..............",
    "...KKKKMRRRRRMKKKKKKKKKKKKKK.............",
    "..KKKHOORRRRROOOOOOOOOOOOHKKK............",
    "..KKHYYYYMMMYYYYYYYYYYYYYYHKK............",
    "..KKHOGGGGGGGGGGGGGGGGGGOOHKK............",
    "..KKHHOOOOOOOOOOOOOOOOOOOHHKK............",
    "..KKKHHHHHHHHHHHHHHHHHHHHHKKK............",
    "...KKKHHGGQnnnnnHHHnddQGGHKK.............",
    "....KKHHGGQnnnnnHHHdddQQGHKKKKKKKKKKK....",
    "....KKHHGGQnnnnnHHHddddQGHHKKKKKKKKKKK...",
    "....KKHHGGQnnnnWHHHddddQGGHKKKSSSSSSKK...",
    "....KKHHGGQnnnWWHHHddddQQGHKKKSSSSSSKK...",
    "....KKHHGGQnnWWWHHHdddddQGHHKKKKDDKKKK...",
    "....KKHHGGQnnWWdHHHdddddQGGHKKKKBDKKK....",
    "....KKHHGGQnddddHHHdddddQGGHHKKKBDKKK....",
    "....KKHHGGQdddddHHHdddddQQGHHKKKBDKKK....",
    "....KKHHGGQdddddHHHddddddQGHHKKKBDKKK....",
    "....KKHHGGQdddddHHHddddddQGGHHKKBDKKK....",
    "....KKHHGGQQQQQQHHHQQQQQQQQGHHKKBDKKK....",
    "...KKKHHGGQQQQQQHHHQQQQQQQQGHHKKBDKKK....",
    "..KKKKHHGGGGGGGGGGGGGGGGGGGGGHHKBDKKK....",
    ".KKKJJHHGGGGGGGGGGGGGGGGGGGGGHHKDDKKKK...",
    "KKKJYYHHHHHHHHHHHHHGGGGGGGGGGGGKKKKJKKK..",
    "KKHOOOOHHOOHHOOHHOOOOOOOOOOOOOOOKKYYYKKK.",
    "KKHOOOOHHOOHHOOHHOOOOOOOOOOOOOOOOFFFYYKKK",
    "KKHOJJJHHJJHHJJHHJJJJJJJJJJJJJJJHFFFYYHKK",
    "KKHOJJJHHJJHHJJHHJJJJJJJJJJJJJJJHFFFYYHKK",
    "KKHOOTTHHTTHHTTHHTTTTTTTTTTTTTTOHHYYYHHKK",
    "KKHOOTTHHTTHHTTHHTTTTTTTTTTTTTTOOHHHHHKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHKKK.",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK..",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK..",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const scoop = { x: 20, y: 21, rows: [
    ".......................KKK.........",
    "...................KKKKBBBK........",
    "..................KBBBBSSBK........",
    "..................KBBSCCCBK........",
    "..................KBBSCCCBK........",
    "..................KBBSCCCBK........",
    "..................KBBSCCCBK........",
    "..................KBBSCCCBK........",
    "..................KBBSCCCSK........",
    "..................KBBSCCCSK........",
    "...KKK............KBBSCCCSK........",
    "..KAAAK...........KBBSCCCSBK.......",
    ".KCCCAAKKKKKK.....KBBSSCCSBK.......",
    "KDCCCAADTTTDDKKKKKKBBSSSCSBBK......",
    "KDCCCAADTTTTTTTTTTTBBSSSSSSBK......",
    "KDDAAADDTTTTTTTTTTTBBBSSSSSBDK.....",
    ".KDDDDDDDTTTTTTTTTTBBBSSSSSSBK.....",
    "..KDDDDDDDDDDDDDDDDTBBBSSSSSBK.....",
    "...KKKKKKDDDDDDDDDDDBBBSSSSSSBKK...",
    ".........KKKKKKKKKKDDBBBSSSSSBBBK..",
    "...................KKBBBWWWSSSBBBK.",
    ".....................KBBWWWWWWWBBBK",
    ".....................KBBBBWWWWWWWBK",
    "......................KBBBBBBBWWWK.",
    ".......................KKKKKBBBBBK.",
    "............................KKKKK.."
  ] };

  const rock = { x: 45, y: 34, rows: [
    ".......KK.....",
    ".....KKBBK....",
    "...KKBBAABK...",
    "..KBAAAASSBK..",
    "..KBAAAASSBK..",
    ".KBAAAASSSSBK.",
    ".KBAASSSSSBBK.",
    ".KSSSSSSSBBBK.",
    "KBSSSSSSBBBBBK",
    "KBBBBBBBBBBBBK",
    ".KBBBBBBBBBBBK",
    "..KBBBBBKKKKK.",
    "...KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 19, 1, 1);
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
    const k = (t + 6) % 48;
    const fall = Math.min(1, Math.max(0, (k - 4) / 11), Math.max(0, (42 - k) / 8));
    const roll = Math.min(1, Math.max(0, (k - 13) / 17), Math.max(0, (48 - k) / 11));
    const x = Math.round(3 * roll);
    paint(treads, x);
    for (let j = 0; j < 6; j++) {
      span(5 + x + j * 5 + k % 4, 31, 3, "B");
      span(7 + x + j * 5 - k % 4, 45, 3, "B");
    }
    paint(cab, x, Math.round(.65 * Math.sin(t * Math.PI / 3)));
    tilt(rock, 52, 41, roll * 1.5, Math.round(5 * roll), -Math.round(Math.sin(roll * Math.PI)));
    tilt(scoop, 24, 35, -.35 * (1 - fall), x);
    return canvas;
  };
})();
return bulldozer_16bit;
},
function(){
const hydrangea_16bit = (() => {
  // 雨のあじさい　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const leaves = { x: -2, y: 25, rows: [
    ".................................................KKKK...",
    "..............................................KKKKKKKK..",
    "..........KKKKKK...........................KKKKKKKVVKK..",
    "....KKKKKKKKKKKKKKK......................KKKKKKVVVVVKK..",
    ".KKKKKKKKKKVVVVKKKKKK.................KKKKKKVVVVVVNNKKK.",
    "KKKKKVVVVVVVVVVVVVKKKKKK...........KKKKKKKVVVVVVNNNLVKK.",
    "KKVVVVVVVVVVVVVVVVVVKKKKKK.......KKKKKKVVVVVVVNNNNLNVKK.",
    "KKVVNNNNNNNNNNNNVVVVVVVKKKK.....KKKKVVVVVVVVNNNNLLNNVKK.",
    "KKKVVUUUUUUUUNNNNVVVVVVVVKK...KKKKVVVVVVVVNNNNULUUNNVKK.",
    ".KKVVNLUUUUUUUNNNNVVVVVVVKKK.KKKKVVVVVVVNLNNUULUUNNVVKKK",
    ".KKKVVULLUUUUUUNNNNVVVVVVVKKKKKVVVVVVVVNNLNULLUUNNNVVVKK",
    "..KKVVNUULLUUUUUNNNNVVVVVVKKKKVVVVVVVVNNNLULUUUNNNNVVVKK",
    "..KKKVVNUUULUUUUUNNNNVVVVVKKKVVVVVVVVNNNLULUUUUNNNNVVVKK",
    "...KKVVNUUUULLUUUUNNNNVVVVVVVVVVVVVVNNNULLUUUUNNNNNVVKKK",
    "...KKKVVNUUUUULUUUUNNNVVVVVVVVVVVVVNNUULUUUUUNNNNNVVVKK.",
    "....KKVVNNNULLLLLUUUNNNVVVVVVVVVVNNNUULUUUUNNNNNNVVVKKK.",
    "....KKKVVNNNNNUUULLUUNNNVVVVVVVVNNNULLUUUNNNNNNNVVVKKK..",
    ".....KKVVVNNNNNNNNULUUNNNVVVVVVNNUULUUNNNNNNNNNVVVKKK...",
    ".....KKKVVVNNNNNNNNNLLUNNNUVVVNNUULNNNNNNNNNNVVVVVKK....",
    "......KKVVVVVNNNNNNNNNLLNNUVVNNUUNNNNNNNNNNNVVVVVKKK....",
    "......KKKVVVVVNNNNNNNNNNLVUVVNNNNNNNNNNNNNNVVVVVKKK.....",
    ".......KKKKVVVVNNNNNNNVVVVUVVVVNNNNNNNNVVVVVVVKKKK......",
    "........KKKKKVVVVNNVVVVVVVUVVKVVVVVVVVVVVVVKKKKKK.......",
    "..........KKKKKVVVVVVVVKKKUVVKKKVVVVVVVVVKKKKKK.........",
    "............KKKKKVVKKKKKKKUVVKKKKKKVVVKKKKKK............",
    "..............KKKKKKKKKKKKUVVKKKKKKKKKKKKK..............",
    "................KKKK....KKVVVKK...KKKKK.................",
    "........................KKVVVKK.........................",
    "........................KKVVVKK.........................",
    "........................KKKKKKK.........................",
    ".........................KKKKK.........................."
  ] };

  const flowers = { x: 3, y: 0, rows: [
    "...........................KKK...............",
    "................KKK...KKK.KghgK..............",
    "...........KKK.KbcbKKKghgKgiihgK.............",
    "..........KbcbKbddcbbgiihghiihhgK............",
    ".........KbddcbcddccghiihgghhhggK............",
    "........KbcddcbbcccbgghhhgaghgggK............",
    "........KbbcccbabcbbggbcbaYaghgbbK...KKK.....",
    ".......KKbbbcbaYabcbgbddcbYYaihgbbK.KbSbK....",
    ".....KKgggbbbaYYbddcbcddccbaiihhgSbKbnnSbK...",
    "....KghgggibddabcddcbbcccbbghhbSbnSbSnnSSbK..",
    "...KgiihghbcddcbbcccbabcbbbbgbnnSbSbbSSSbbK..",
    "..KghiihggbbcccbbbcbaYabcbnSbSnnSSbbabSbbbK..",
    "..KgghhhgabbbcbbbbbaYYYadcbSbbSSSbbaYabSbK...",
    "..KggghgaYabbbbbgbddaYaddccbbabSbbbYYYanSbK..",
    "..KagggaYYYabbbbbcddcabcccbbaYabSbnaYannSSbK.",
    "..KgggiiaYaiihbnbbcccbbbcbbbYYYanSbSabSSSbbK.",
    "..KgghiihaghhbghbbbcbbbbbbbnaYannSSbbbbSbbbK.",
    "..KggghhhghghgiihbbbbbbbbbnnSabSSSbbbbbbbbbK.",
    ".KabggghgiihghiihhbbbbSbbbSSSbbbSbbbbbbbbbbK.",
    ".KbddggghiihgghhhggYYanbbbbSbbbbbbbbbabcbbbK.",
    "KbcddcggghhhgaghgggYanghgbbbbbcbbbcbaYabcbK..",
    "KbbcccbggghgaYaghghgbgiihgbbbccbbbbaYYYadcbK.",
    "KbbbcbaYgggaYYYagiihghiihhgabcbbbbddaYaddccbK",
    ".KbbbaYYYgiiaYaghiihgghhhggYabcbbcddcabcccbbK",
    "..KbddaYghiihaggghhhgaghgggYYadcbbcccbbbcbbbK",
    ".KbcddcagghhhggggghgaYaghgaYaddccbbcbbbbbbbK.",
    ".KbbcccbggghgggggggaYYYaihgabcccbbbbbbabbbK..",
    ".KbbbcbbSgggggSgggiiaYaiihhgbbcbbbbbbbaKKK...",
    "..KbbbbbbSgggabSghiihaghhhggbbbbbghgbaaK.....",
    "...KbbbbbbSbaYabgghhhggghggggbbbYaihgaK......",
    "....KKaabbbaYYYaggghggggggggiiaYaiihhgK......",
    "......KaabnnaYanbgggggagggghiihaghhhggK......",
    ".......KbSnnSabSbbgggaYabcgghhhggghgggK......",
    ".......KbbSSSbbbSbbbaYYYadggghgggggggK.......",
    ".......KbbbSbbbbbbbddaYaddcgggggagggK........",
    "........KbbbbbabbbcddcabcccbgggKKKKK.........",
    ".........KbbbKaaabbcccbbbcbbbKK..............",
    "..........KKK.KKKbbbcbbbbbbbK................",
    ".................KbbbbbKbbbK.................",
    "..................KbbbK.KKK..................",
    "...................KKK......................."
  ] };

  const drop = { x: -3, y: -5, rows: [
    "...b...",
    "..bdb..",
    "..bddb.",
    ".bdddb.",
    ".bWWddb",
    "bdWWddb",
    ".bddddb",
    ".bdddb.",
    "..bbb.."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(leaves);
    const k = (t + 10) % 24;
    const hit = k > 7 && k < 16 ? Math.round(3 * Math.sin((k - 7) * Math.PI / 9)) : 0;
    paint(flowers, 0, hit);
    if (k <= 8) paint(drop, t < 14 || t >= 38 ? 11 : 37, -2 + k * 2);
    if (k > 7 && k < 12) {
      const x = t < 14 || t >= 38 ? 11 : 37;
      disk(x - 3, 18 - k, 1, "W");
      disk(x + 4, 19 - k, 1, "n");
    }
    const age = (t + 29) % 48;
    if (age < 31) paint(drop, 50, 33 + Math.round(Math.max(0, age - 20) ** 2 * .15));
    return canvas;
  };
})();
return hydrangea_16bit;
},
function(){
const tambourine_16bit = (() => {
  // 鈴のタンバリン　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce"
  };

  const rim = { x: -2, y: 0, rows: [
    "........................KKKKK........................",
    ".....................KKKKKKKKKKK.....................",
    ".................KKKKKKKKMMMKKKKKKKK.................",
    "...............KKKKKKKMMMMMMMMMKKKKKKK...............",
    ".............KKKKKRRRRMMMMMMMMMRRRRKKKKK.............",
    ".........KKKKKKKRRPPPMMMMMMMMMMMPPPRRKKKKKKK.........",
    "........KKKKKKRRPPPPPPMMMMMMMMMPPPPPPRRKKKKKK........",
    "........KKOOORPPPPPRRRMMMMMMMMMRRRPPPPPROOOKK........",
    ".......KKKGGGPPPRRRHHHHTTMMMTTHHHHRRRPPPGGGKKK.......",
    "......KKKHGGGHRRHHHTTTTTTTTTTTTTTTHHHRRHGGGHKKK......",
    ".....KKKRRGGGRRHHTTTTTFFFFFFFITTTTTTHHRRGGGRRKKK.....",
    "....KKKRRPPHRHHTTTFFFFFFFFFFFFFFFITTTTHHRHPPRRKKK....",
    "...KKKKRPPRRHHTTFFFWWWWWWWWFFFFFFFFITTTHHRRPPRKKKK...",
    "..KKKMMMPPRHTTTFFWWFFFFFFFFFFFFFFFFFIITTTHRPPMMMKKK..",
    ".KKKMMMMMRHTTFFFWWWFFFFFFFFFFFFFFFFFFFITTTHRMMMMMKKK.",
    ".KKMMMMMMMHTFFFWWWFFFFFFFFFFFFFFFFFFFFFITTHMMMMMMMKK.",
    "KKKMMMMMMMTFFFWWWFFFFFFFFFFFFFFFFFFFFFFFITTMMMMMMMKKK",
    "KKMMMMMMMMMFFWWWFFFFFFFFFFFFFFFFFFFFFFFFIIMMMMMMMMMKK",
    "KKMMMMMMMMMFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFIMMMMMMMMMKK",
    "KKMMMMMMMMMWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFIMMMMMMMMMKK",
    "KKKMMMMMMMFWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIMMMMMMMKKK",
    ".KKMMMMMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIMMMMMMMKK.",
    ".KKRMMMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIMMMMMRKK.",
    ".KKRPMMMTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIITMMMPRKK.",
    ".KKRPPRHTFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFFIITHRPPRKK.",
    ".KKERPPRHIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFIIIHRPPREKK.",
    ".KKERPPRHTFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFFIITHRPPREKK.",
    ".KKMRPPRHTIFFFFFFFFFFFFFFFFFFFFFFFFIIIFFIIITHRPPRMKK.",
    ".KKMRPPPRHTFFFFFFFFFFFFFFFFFFFFFFFFIIFFFIITHRPPPRMKK.",
    ".KKMERPPRHHIFFFFFFFFFFFFFFFFFFFFFFIIIFFIIIHHRPPREMKK.",
    ".KKKERPPPRHTIFFFFFFFFFFFFFFFFFFFFFIIFFIIITHRPPPREKKK.",
    "..KKMERPPPRHTIIFFFFFFFFFFFFFFFIIIIFFIIIITHRPPPREMKK..",
    "..KKMEERPPRRHHIIFFFFFFFFFFFFFFFFFFFIIIIHHRRPPREEMKK..",
    "..KKKMERRPPPRHHIIIFFFFFFFFFFFFFFFIIIIIHHRPPPRREMKKK..",
    "...KKMEERRPPMMMHHIIIIIFFFFFFFIIIIIIIHHMMMPPRREEMKK...",
    "...KKMMEEMMMMMMMMMHIIIIIIIIIIIIIIIHMMMMMMMMMEEMMKK...",
    "...KKKMMEMMMMMMMMMRHHHHIIIIIIIHHHHRMMMMMMMMMEMMKKK...",
    "....KKKMMMMMMMMMMMMRRRRHHHHHHHRRRRMMMMMMMMMMMMKKK....",
    ".....KKMMMMMMMMMMMPPPPPRROOORRPPPPPMMMMMMMMMMMKK.....",
    ".....KKKMMMMMMMMMMPPPPPPPGGGPPPPPPPMMMMMMMMMMKKK.....",
    "......KKKMMMMMMEEERRRRPPHGGGHPPRRRREEEMMMMMMKKK......",
    ".......KKKMMMMEEEEEEEEERRGGGRREEEEEEEEEMMMMKKK.......",
    "........KKKMMMMMEEEEEEEEEEHEEEEEEEEEEMMMMMKKK........",
    ".........KKKKMMMMMMEEEEEEEEEEEEEEEMMMMMMKKKK.........",
    "..........KKKKMMMMMMMMMEEEEEEEMMMMMMMMMKKKK..........",
    "............KKKKMMMMMMMMMMMMMMMMMMMMMKKKK............",
    ".............KKKKKKMMMMMMMMMMMMMMMKKKKKK.............",
    "...............KKKKKKKKMMMMMMMKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const metal = { x: -7, y: -4, rows: [
    "....KKKKKK.....",
    "..KKWWWSSSKKK..",
    ".KSCWWWCCCCCSK.",
    "KSSCCCCCCCCCSSK",
    "KDSSSSSSSSSSSDK",
    ".KDDDSSSSSDDDK.",
    "..KKKDDDDDKKK..",
    ".....KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 24;
    const a = t * Math.PI / 6;
    const dx = Math.round(2 * Math.sin(a)), dy = -dx;
    const angle = .12 * Math.sin(a);
    tilt(rim, 24, 23, angle, dx, dy);
    const slots = [[24, 5], [4, 18], [44, 18], [11, 37], [37, 37]];
    slots.forEach(([x, y], i) => {
      const u = x + dx - Math.round((y - 23) * angle);
      const v = y + dy + Math.round((x - 24) * angle);
      const shake = Math.round(Math.sin(3 * a + i * 2));
      const slope = i === 1 ? -1.18 : i === 2 ? 1.18 : (x - 24) / 26;
      tilt(metal, 0, 0, slope, u, v + 2 + shake);
      tilt(metal, 0, 0, slope + .1 * shake, u, v - 1 - shake);
      if ((t + 6 * i) % 24 < 3) shine(u - 2, v - 3, 2);
    });
    return canvas;
  };
})();
return tambourine_16bit;
},
function(){
const lootbag_16bit = (() => {
  // 戦利品の巾着　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const bag = { x: 2, y: 10, rows: [
    ".....................................KKKK......",
    "......KKKK.........................KKKKKKK.....",
    ".....KKKKKKK..........KKK........KKKKKHHKK.....",
    ".....KKHHKKKKKK.....KKKKKKK....KKKKKHHHHKK.....",
    ".....KKHHHHKKKKKK.KKKKKHKKKKKKKKKKHHHHHHKK.....",
    ".....KKKHHHHHHKKKKKKKHHHHHKKKKKKHHHHHJJHKK.....",
    "......KKHJHHHHHHKKKHHHHHHHHHKKHHHHHJJJJKKK.....",
    "......KKHJJJHHHHHHHKKKKKKKKKHHHHHJJJJJHKK......",
    "......KKHHJJJJKKKKKKKKKKKKKKKKKKKJJJJJHKK......",
    "......KKKHJKKKKKKKKKKKKKKKKKKKKKKKKKJJHKK......",
    ".......KKKKKKKKKKKKHHHHHHHHHKKKKKKKKKKHKK......",
    "......KKKKKKKKHHHHHHHHHHHHHHHHHHHKKKKKHKK......",
    "......KKKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKKK......",
    "......KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKK......",
    ".......KKKKKHHHHHHHHHHHHHHHHHHHHHHHKKKKK.......",
    ".......KKKHKKKHHHHHHHHHHHHHHHHHHHKKKHKKK.......",
    "........KKHHHJKKKKKHHHHHHHHHKKKKKHHHHKK........",
    "........KKKHHHHHHHHKKKKKKKKKHHHHHHHHKKK........",
    "........KKKHHHHHHHHHHHHHHHHHHHHHHHHHKK.........",
    ".......KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK.........",
    ".......KKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK........",
    "......KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.......",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK......",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.....",
    "...KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK....",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK...",
    "..KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "....KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK...",
    ".....KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const pouch = { x: 3, y: 22, rows: [
    "..........KK.......................KK........",
    ".........KJJKK..................KKKJJK.......",
    ".........KJJJJKK..............KKJJJJJKK......",
    ".........KJJOJJJKKK........KKKJJJJGGGJJK.....",
    "........KGGGGJJJJJJKK...KKKJJJJGGGGGGJJK.....",
    "........KGGGGIIIIIJJJKKKJJJGGGGGGGGJJJJK.....",
    "........KJJJGIIIIIGGGJJJGGGYYYGGGGGJJJJK.....",
    "........KJJJJJJJGGGGGGGGGGYYYYYGGGGGGGK......",
    "........KJJJJJJJJJJJGGGGGHGYYYGGGHHGGGGK.....",
    "........KJJJOOOOJJJJJJJJJHGGGGGGGHJHHGGHK....",
    "......KKOJJJOOOOOJJHJJJJJHHGGGGGHHJGGGGHK....",
    ".....KOOJJJJOOOOOJHHHJJJJHHHGGGHHGGGGGHHK....",
    "....KOOOJJJOOOOOJJHHJJJJJJHHHHHHGGGGGHHJK....",
    "...KOOOJJJOOOOOOJJHHJJJJJJJHHHHHHHGGGGJJJK...",
    "..KOOOJJJOOTOOOJJJHHJJJJJJJJJGGHHHHJGGGJJJK..",
    ".KHOOJJOOOTTOOOJJHHHJJJJJJJJJGGHHHJJJGGGJJHK.",
    ".KJOOJOOTTTOOOOJJHHJJJJJJJJJJGGJHHJJJJGGJJJK.",
    ".KOOJOOTTTTOOOOOJHHJJJJJJJJJJGGGHHHJJJJJJJJK.",
    "KHJJOOTTTTTOOOOOJJJJJJJJJJJJJJGGJHHJJOJJJJJHK",
    "KHJOJOOTTTTOOOOOJJJJJJJJJJJJJJGGJJJJOOJJJJJHK",
    "KHJOOJOOTTOOOOOOJJJJJJJJJJJJJJGGJJJOOOJJJJJHK",
    ".KHJOOOOOTOOOOOOJJJJJJJJJJJJJJGGJJOOOJJJJJHK.",
    ".KHJJOOOOOOOOOOOOJJJJJJJJJJJJJJJJOOOJJJJJJHK.",
    ".KHHJJOOOOOOOOOOOJJJJJJJJJJJJJJOOOOJJJJJJHHK.",
    "..KHHJJJOOOOOOOOOOOJJJJJJJJJJJOOOJJJJJJJHHK..",
    "...KHHJJJJJOOOOOOOOOOOOOOOOOOOJJJJJJJJJHHK...",
    "....KHHHJJJJJJOOOOOOOOOOOOOJJJJJJJJJJHHHK....",
    ".....KHHHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHK.....",
    "......KKHHHHHJJJJJJJJJJJJJJJJJJJHHHHHKK......",
    "........KKHHHHHHHJJJJJJJJJJJHHHHHHHKK........",
    "..........KKKHHHHHHHHHHHHHHHHHHHKKK..........",
    ".............KKKKKHHHHHHHHHKKKKK.............",
    "..................KKKKKKKKK.................."
  ] };

  const gold = { x: 9, y: 16, rows: [
    "......KKKKK......",
    "....KKOOOOOKK....",
    "...KOGGGGGOOOK...",
    "..KGYYYYYGGGOOK..",
    ".KGYYFFYYYGGGOJK.",
    ".KGYYFYTTYYGGOOK.",
    "KGGYYYYTTYYYGGOK.",
    "KGGGOYYTTYYYOGOJK",
    "KGGGOYYTTYYYOGOJK",
    "KJGGOOYTTYYOOOOJK",
    ".KGGGOOYYYOOGOJK.",
    ".KJGGGOOOOOGOOJK.",
    ".KJJOGGOOOOOOJJK.",
    "..KJJJOOOOOJJJK..",
    "...KJJJJJJJJJK...",
    "....KKKJJJKKK....",
    ".......KKK......."
  ] };

  const gem = { x: 26, y: 16, rows: [
    "......KKKKKKK......",
    ".....KaaaaaaaK.....",
    "....KannnnnncaK....",
    "...KannWnnnnccaK...",
    "..KacnWnnnnccccaK..",
    ".KacnWnnnnnccccaaK.",
    "KacnnnnnnddddddcaaK",
    ".KaccccccdddddcaaK.",
    "..KacccccddddcaaK..",
    "...KaccccdddcaaK...",
    "....KaaccddcaaK....",
    "....KaaacdcaaaK....",
    ".....KaaacaaaK.....",
    "......KaaaaaK......",
    ".......KaaaK.......",
    "........KaK........",
    ".........K........."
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
    const k = (t + 23) % 60;
    const pop = (start, length) => k > start && k < start + length
      ? Math.sin(Math.PI * (k - start) / length) : 0;
    const open = pop(5, 40);
    const h = bag.rows.length - Math.round(6 * (1 - open));
    for (let j = 0; j < h; j++) {
      const row = bag.rows[Math.floor(j * bag.rows.length / h)];
      for (let i = 0; i < row.length; i++) dot(bag.x + i, bag.y + bag.rows.length - h + j, row[i]);
    }
    const coin = pop(9, 26), stone = pop(16, 24);
    if (coin > 0) tilt(gold, 17, 24, Math.PI * 2 * coin, -Math.round(5 * coin), Math.round(6 - 25 * coin));
    if (stone > 0) tilt(gem, 35, 23, .45 * stone, Math.round(2 * stone), Math.round(6 - 22 * stone));
    paint(pouch);
    if (k > 19 && k < 25) shine(8, 0, 2);
    if (k > 26 && k < 31) shine(35, 4, 2);
    return canvas;
  };
})();
return lootbag_16bit;
},
function(){
const uploadbox_16bit = (() => {
  // ファイルをアップロード　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const sheet = { x: 10, y: 0, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKK..........",
    "KKKKKKKKKKKKKKKKKKKKKKKK.........",
    "KKSCCCCCCCCCCCCCCCCCCSKKK........",
    "KKSCWWWWWWWWWWWWWWWWBASKKK.......",
    "KKSCWWWWWWWWWWWWWWWWBAASKKK......",
    "KKSCWWWWWWWWWWWWWWWWBAAASKKK.....",
    "KKSCWWWWWWWWWWWWWWWWBAAAASKKK....",
    "KKSCWWWWWWWWWWWWWWWWBAAAAASKKK...",
    "KKSCWWWWWWWWWWWWWWWWBAAAAAASKKK..",
    "KKSCWWWAAAAAAAAAAWWWBAAAAAAASKKK.",
    "KKSCWWWAAAAAAAAAAWWWBAAAAAAAASKKK",
    "KKSCWWWWWWWWWWWWWWWWBAAAAAAAAASKK",
    "KKSCWWWWWWWWWWWWWWWWBBBBBBBBBSSKK",
    "KKSCWWWWWWWWWWWWWWWWBBBBBBBBBBSKK",
    "KKSCWWWAAAAAAAWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWAAAAAAAWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWCCCCWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWCCCCWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCWWWWWWWWWWWWWWWWWWWWWWWWCSSKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    "KKSCCCCCCCCCCCCCCCCCCCCCCCCCCSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const tray = { x: -1, y: 22, rows: [
    "...KKKKKK....................................KKKKKK...",
    "..KKKKKKKK..................................KKKKKKKK..",
    ".KKKZZZZKKK................................KKKZZZZKKK.",
    "KKKZddddZKKK..............................KKKZddddZKKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKK..............................KKQXXXXXZQKK",
    "KKQXXXXXZQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQXXXXXZQKK",
    "KKQXXXXXZQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQXXXXXZQKK",
    "KKQXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZQKK",
    "KKQXZddddddddddddddddddddddddddddddddddddddddddddZZQKK",
    "KKQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQQKK",
    "KKQQXXXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXXZQQKK",
    "KKQQXXXXQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQXXXZQQKK",
    "KKKQXXXXQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQXXXZQKKK",
    ".KKQXXXXQKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKQXXXZQKK.",
    ".KKQZXXXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQXXZZQKK.",
    ".KKKQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQKKK.",
    "..KKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const arrow = { x: 10, y: 11, rows: [
    "................K................",
    "...............KaK...............",
    "..............KabaK..............",
    ".............KabcbaK.............",
    "............KabcccbaK............",
    "...........KabcddccbaK...........",
    "..........KabcnnncccbaK..........",
    ".........KabcdnnnccccbaK.........",
    "........KabcdddcccccccbaK........",
    ".......KbccdddccccccccccbK.......",
    "......KbccdddccccccccccccbK......",
    ".....KbccdddccccccccccccccbK.....",
    "....KbccdddccccccccccccccccbK....",
    "...KbccdddccccccccccccccccccbK...",
    "..KbcccddccccccccccccccccccccbK..",
    ".KbbbbbbbbbdddccccccbbbbbbbbbbbK.",
    "KaaaaaaaaabdddccccccbbaaaaaaaaaaK",
    ".KKKKKKKKabdddccccccbbaaKKKKKKKK.",
    "........KabdddccccccbbaaK........",
    "........KabdddccccccbbaaK........",
    "........KabdddccccccbbaaK........",
    "........KabdddccccccbbaaK........",
    "........KabdddccccccbbaaK........",
    "........KabdddccccccbbaaK........",
    "........KabcccccccccbbaaK........",
    "........KabcccccccccbbaaK........",
    "........KabbbbbbbbbbbbaaK........",
    "........KaaaaaaaaaaaaaaaK........",
    "........KaaaaaaaaaaaaaaaK........",
    ".........KKKKKKKKKKKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 27) % 48;
    const u = Math.min(1, k / 31, (48 - k) / 9);
    const lift = Math.round(13 * u);
    paint(sheet, 0, 12 - lift);
    paint(tray);
    paint(arrow, 0, Math.round(5 - 6 * u + Math.sin(t * Math.PI / 6)));
    const length = Math.round(36 * u);
    span(8, 46, length, "L");
    span(8, 47, length, "U");
    span(8, 48, length, "N");
    if (k >= 31 && k < 40) shine(43, 46, 2);
    return canvas;
  };
})();
return uploadbox_16bit;
}
]);
