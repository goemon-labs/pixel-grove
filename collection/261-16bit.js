window.pixelBatch("261-16bit",[
function(){
const painter_16bit = (() => {
  // アトリエの画家　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", V: "#154336", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const artiste = { x: -3, y: -3, rows: [
    "..................KKKKKK...................",
    ".................KKKKKKKK..................",
    ".................KKMMMMKK..................",
    "...............KKKKMMMMKKKK................",
    "........KKKKKKKKKKKMMMMKKKKKKKKK...........",
    "......KKKKKKKKKKMEEMMMMEMMKKKKKKK..........",
    ".....KKKKMMEEEEEEEEERRRRRRRMMMMKKK.........",
    "....KKKMMEEERRRRRRRRRRRRRRRREMMMKKKK.......",
    "..KKKKMMEERRRRPPPRRRRRRRRRRRREEMMKKKK......",
    ".KKKKMEEERRRPPPPPRRRRRRRRRRRRREEMMMKKK.....",
    "KKKMEEERRRPPPPPRRRRRRRRRRRRRRRREEEMMKKK....",
    "KKMEERRRPPPPPRRRRRRRRRRRRRRRRRRREEEMMKK....",
    "KKKMRRRRPPPRRRRRRRRRRRRRRRRREEEEEEMMMKK....",
    ".KKMMRRRRRRRRRRRRRRRREEEEEEEEEEEEEMMKKK....",
    ".KKKMMRRRRRRRRRREEEEEEEEEEEEEEEEEMMMKK.....",
    ".KKKMMMMRRRRRREEEEEEEEEEEEEEEEEEMMMKKK.....",
    ".KKOOMMMMRREEEEEEEEEEEEEEEMMMMMMMMMKK......",
    ".KKOOMMMMMEEEHHHHHHHHHHHHHHHHHHttttKK......",
    "KKKOOOOMMMMMMHHHHHHHHHHHHHHHHHHttttKKK.....",
    "KKHOOOOOHJJMMMMMMHHHHHHHtttttttKKtttKK.....",
    "KKHOOOOHHHJJJJJJJJJHKKKtttttttKWWKttKK.....",
    "KKHOOOOHHHHJJJJJJJtKKWWKttttttKWWKttKK.....",
    "KKHOOOOHHHHHHJJJHHtKKWWKttttttKKKKttKK.....",
    "KKHJOOOOHHHHHHHHHttKKKKKttttttKBBKttKK.....",
    "KKKHOOOOHHHHHHHHHttKBBBKtttttttKKttKKK.....",
    ".KKHJOOOOHHHHHHPPPPPPKKttttttttttttKK......",
    ".KKHHJOOOOsHHHtPPPPPPtttttttttttttsKK......",
    ".KKKHJJOOOOsssttttttttttttRRRRtttsKKK......",
    "..KKKHJJJOOOssstttttttttttttttttsKKK.......",
    "...KKHHJJJJJOssstttttttttttttttsaKKKK......",
    "...KKKHHHJJJJJsssstttttttttttssaaaaKKKK....",
    "....KKKKHHHJJJJJssssstttttsssbbaaaaaKKKKK..",
    ".....KKabHHHHHJJJJJJsssssHWWWbbbbbaaaaKKKK.",
    "....KKKabbbHHHHHHHHHHHHHWWWWbbbbbbbbaaaaKKK",
    "....KKabbbcccccHHHHHWcWWWWWWbbbbbbbbaaaaaKK",
    "...KKKabbbcccccccWWWccccWWWWbbbbbbbbbaaaaKK",
    "...KKabbbcccccccccWcccccccWWbbabbbbbbaaaKKK",
    "...KKabbcccccccccccccccYccbbbbaaaaabbaaaKK.",
    "..KKKbbbccccccccccccccYYYcbbbbbaaaaaaaaKKK.",
    "..KKabbccccccccccccccccYccbbbbbaaKaaaaaKK..",
    ".KKKbbbbccccccccccccccccccbbbbbaaKKKaaKKK..",
    ".KKabbbbbcccccccccccccccccbbPbbaaKKKKKKK...",
    ".KKaabbbbbccccccccccccccccbPPPbaaKKKKKK....",
    ".KKKaaabbbcccccccccccccccbPPPPPaaaKK.......",
    "..KKKaaabbbccccccccccccccbbPPPbbaaKK.......",
    "...KKKaaabbbcccccccccccccbbbPbbbaaKK.......",
    "....KKaaaaabbccccccccccccbbbbbbbaaKKK......",
    "....KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK......",
    ".....KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaKK......",
    "......KKKaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.....",
    ".......KKKHHHHHHHHDKKKKKKHHHHHHHHHDKKK.....",
    ".......KKKHHHHHHHHDKKKKKKHHHHHHHHHDKKK.....",
    ".......KKKDHHHHHHDDKKKKKKDHHHHHHHDDKKK.....",
    ".......KKKKDHHHHDDKKKKKKKKDHHHHHDDKKKK.....",
    "........KKKKDDDDDKKKK..KKKKDDDDDDKKKK......",
    ".........KKKKKKKKKKK....KKKKKKKKKKKK.......",
    "..........KKKKKKKKK......KKKKKKKKKK........",
    "...........KKKKKKK........KKKKKKKK........."
  ] };

  const paletteWood = { x: -1, y: 30, rows: [
    "...........KKKKKKKKK...........",
    "........KKKOTTTTTTTJKKK........",
    ".....KKKTTTTUUUTTTTYYYTKKK.....",
    "....KTTTTTTLLLUUTTYYYYYTTTK....",
    "...KTTTTTTVLLLUUVHYYYYYHTTTK...",
    "..KTTTTTTTVLLLUUVHYYYYYHcccTK..",
    ".KTTTTRRRTVVUUUVVHHYYYHnnnccTK.",
    ".KTTTPPPRRTVVVVVTTHHHHannnccaK.",
    ".KTTMPPPRRMTVVVTTTTHHHannnccaK.",
    "KHOTMPPPRRMTTTTTTTHHHHaacccaaHK",
    "KHJOMtttRMMTTTTTTHHHtttaaaaaJHK",
    "KHJOtttttMTTTTTTTHHtttttaaaJJHK",
    ".KHtttttttTTTTTTTHtttttttHJJHK.",
    ".KHtttttttHOTTTTTTHtttttHJJJHK.",
    ".KHtttttttHOOOOOOOOOtttJJJHHK..",
    ".KHHtttttHHOOOOOOOJJJJJJJHHK...",
    "..KHHtttHHJJJJJJJJJJJJJHHHK....",
    "...KHHHHHHHJJJJJJJJJHHHHHK.....",
    "....KHHHHHHHHHHHHHHHHHHKK......",
    ".....KKKKKKKHHHHHHHKKKK........",
    "............KKKKKKK............"
  ] };

  const brush = { x: 24, y: 28, rows: [
    ".......................KKKKKK....",
    "..................KKKKKHHccccK...",
    ".KKKKKKKKKKKKKKKKKAAAAAHHcdddcK..",
    "KTTTTTTTTTTTTTTTTTWWWWWHHHdddccK.",
    "KHHHHHHHHHHHHHHHHHAAAAAHHHccccccK",
    "KHHHHHHHHHHHHHHHHHBBBBBHHHcccccK.",
    ".KKKKKKKKKKKKKKKKKBBBBBHHHHcccK..",
    "..................KKKKKHHHHHcK...",
    ".......................KKKKKK...."
  ] };

  const hand = { x: 29, y: 26, rows: [
    ".....KKK.....",
    "..KKKsssKK...",
    ".KtttttttsK..",
    ".KtttttttssK.",
    "KtttttttttsK.",
    "KtttttttttsHK",
    "KtttttttttsHK",
    "KHtttttttssHK",
    ".KtttttttsHK.",
    ".KHHHsssHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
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
    const t = frame % 56;
    const dip = Math.min(1, Math.max(0, Math.min((t - 4) / 11, (26 - t) / 6)));
    const stroke = Math.min(1, Math.max(0, Math.min((t - 26) / 8, (52 - t) / 10)));
    paint(artiste);
    paint(paletteWood);
    const pose = u => ({
      angle: -1.08 + 0.62 * u,
      x: Math.round(32 + 7 * u), y: Math.round(33 - 4 * u)
    });
    if (t >= 26 && t < 47) {
      for (let j = 0; j <= Math.min(16, 2 * (t - 26)); j++) {
        const { angle, x, y } = pose(j / 16);
        const a = x + Math.round(20 * Math.cos(angle));
        const b = y + Math.round(20 * Math.sin(angle));
        disk(a, b, 2, "c");
        dot(a, b - 1, "d");
      }
    }
    const arm = pose(stroke);
    const x = arm.x - 35 + Math.round(8 * dip);
    const y = arm.y - 32;
    tilt(brush, 35, 32, arm.angle + 3.95 * dip, x, y);
    paint(hand, x, y);
    return canvas;
  };
})();
return painter_16bit;
},
function(){
const moonwolf_16bit = (() => {
  // 月夜の狼男　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    Y: "#fff28a", F: "#fff2ce", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1"
  };

  const fur = { x: -2, y: 13, rows: [
    ".......................KKKK........................",
    ".....................KKKKKKKKKK....................",
    "...................KKKKKAAKKKKKKKKK................",
    ".................KKKKKAAAAAAAAKKKKKKK..............",
    "...............KKKKKAAAAAAAAAAAAAAKKKK.............",
    ".............KKKKKAAAAAWWWAAAAAAAAAAKKKK...........",
    "............KKKKAAAAAWWWWWWWWWAAAAAAAKKKK..........",
    "...........KKKAAAAAWWWWWWWWWWWWWWWAAAAAKKK.........",
    "..KKKK....KKKAAAAWWWWWWWWWWWWWWWWWWWAAAAKKKK.......",
    ".KKKKKKKKKKKAAAWWWWWWWWWWWWWWWWWWWWWWWAAAKKKK......",
    ".KKDDKKKKKKKAAAAWWWWWWWWWWWWWWWWWWWWWWWAAAAKKK.....",
    ".KKKDDDDDKKAAAAAAAWWWWWWWWWWWWWWWWWWWWWWAAAAKKKK...",
    "..KKDDDDDDAAAAAAAAAAWWWWWWWWWWWWWWWWWWWWWWAAAKKKK..",
    "..KKKDBDDSSSSSAAAAAWWWWWWWWWWWWWWWWWWWWWWWWAAAAKKK.",
    "...KKDDBSSSSSSSSAAAWWWWWWWWWWWWWWWWWWWAAAAAAAAAAKK.",
    "...KKKDBSSSSSSSSAAWWWWWWWWWWWWWWWWWWWWAAAAAABKKKKK.",
    ".KKKKKKSSSSSSSSAAAAAAWWWWWWWWWWWWWWWWWWAABBBBBBKKK.",
    "KKKKKKKSSSSSSSAAAAAAAAAAAWWWWWWWWWAWWWWAAABBBBBBKKK",
    "KKDDKKKSSSSSSSSSSSBDBAAAAAWWWWWWWAAAAWWAAABBBBBBBKK",
    "KKDDDDDSSSSSSSSSSSBDBAAAAAAWWWWWWAAAAAAAAAABBBBBBKK",
    "KKDDDBBSSSSSSSSSSSBDBBAAAAAAAWWWWAAABBBAAAABBBBBBKK",
    "KKDDDDBDSSSSSSSSSBBDBBBAAAAAAAWWAAABBBBBBBBBBBBBKKK",
    "KKKDDDBDSSSSSSSSSBBDBBBBAAABAAAWAAABBffBBBBBBBBBKK.",
    ".KKDDDDBDSSSSSSSBBDBBBBBAAABBAAAAABBBgfBBBBBBBBBKK.",
    ".KKDDDDBDBBSSSBBBBDBBggggABBBBAAAABBggfBBBBBBBBBKK.",
    ".KKDDDDDBDBBBBBBBDBBgggggggggggAABBggggBBBBBBBBKKK.",
    ".KKKDDDDDDDDBBBDDDBgggggggggggggAggggggfBBBBBBBKK..",
    "..KKKKDDDDDDDDDDDfgggggggggfgggggggggggfBBBBBBBKK..",
    "...KKKKDDDDDDDDBffggggggggfffggggggggggfBBBBKKKKK..",
    ".....KKKKDDDDDBffffffgggfffKffgggggfggggffKKKKKK...",
    "......KKKKKDDDffffffffffffKKffggggffffggffKKK......",
    "........KKKKKKfffffKfffffKKKKffgggffffffffKKKK.....",
    "..........KKKKfffSSSffffKKKKKfffgfffSSfffffKKKK....",
    "...........KKKfSSSSSSffSSBBKKKfffffSSSSSSffBBKKK...",
    "..........KKKSSSSSSSSfSSSSBBKKfffSSSSSSSSSSSBBKKK..",
    "..........KKSSSSSSSSSSSSSSSBDKSfSSSSSSSSSSSSSBDKK..",
    "..........KKDSSSSSSSSSCCSSCCDKDSSSSSSSSSCCSSCCDKK..",
    "..........KKDDSSSSSSSSCCSBCCDKDDSSSSSSSSCCSBCCDKK..",
    "..........KKKDDDSSSSSSCCDDCCKKKDDDSSSSSSCCDDCCKKK..",
    "...........KKKKDDDDDDDDDDDKKKKKKKDDDDDDDDDDDKKKK...",
    "............KKKKKKDDDDDKKKKKK.KKKKKKDDDDDKKKKKK....",
    "..............KKKKKKKKKKKKK.....KKKKKKKKKKKKK......",
    ".................KKKKKKK...........KKKKKKK........."
  ] };

  const head = { x: 8, y: -1, rows: [
    "...............................K............",
    ".K...........................KKDK...........",
    "KDKK.......................KKDDDK...........",
    "KDDDK....................KKDDDDDK...........",
    "KDDBDKK................KKDDDDBDDK...........",
    ".KDBBBDK.............KKDDDDBBBDK............",
    ".KDBBBBDKK.........KKDDDDDBBPBDK............",
    ".KDDBBBBDDK......KKDDDDDBBBPPDDK............",
    ".KDDBPBBBBDKK..KKDDDDDBBBBPPPDDK............",
    ".KDDBPPBBBBDDKKDDDDBBBBSBBPPPDDK............",
    "..KDBPPPBBBBBDDBBBBBBSSSBPPPBDDK............",
    "..KDBBPPPPBBBBBBBBBBSSSBPPPPBDDK............",
    "..KDBBPPPPPBSSSBBBSSSSSBBPPPDDK.....KKKKK...",
    "..KDDBPPPPPSSSSSSSSSSSSBBBBPDDK....KBBBBBK..",
    "..KDDBPPPBSSSKKSSSSSSSBBBBBBDDK...KBBBBBBBK.",
    "..KDDBBBBSSSSSKKKKSSSSSBBBBBBDKKKKKBBBBBBBKK",
    "...KDBBBSSSSSSKYYKKKKKSSSBCCCCCCCCKBBBBBBBKK",
    "...KDDBSSSSSSSSKYYYYYKKKSCCCCCCCCCKKBBBBBKKK",
    "...KDDSSSSSSSSSKYYYYYYYCCCCCCCCCCCCKKKKKKKK.",
    "....KSSSSSSSSSSSKYYYYYCCCCCCCCCCCCCCCKKKKK..",
    "....KSSSSSSSSSSSKKKYYCCCCCCCCCCCCCCCCCCK....",
    "...KSSSSSSSSSSSSSSKKKKCCCCCCCFFFFCCCCCCK....",
    "...KSSSSSBBBBBBSSSSSKKBBCCCCCCFFFCCCKKK.....",
    "..KSSSSBBBBBBBBBBBBBBBBBBBCCCCFFFDDK........",
    "..KSSDBBBBBBBBBBBBBBBBBBBBBDDDDFDKK.........",
    "...KDBBBBBBBBBBBBBBBBBBBBDDDDDDFK...........",
    "...KDDDDDKKKDDDDDDDDDDDDDDDDDKKK............",
    "..KDDKKKK...KKKDDDDDDDDDDDDKK...............",
    "...KK..........KKKDDDDDDDKK.................",
    "..................KKKDDKK...................",
    ".....................KK....................."
  ] };

  const jaw = { x: 27, y: 20, rows: [
    ".KKKKKKKKKKKKKKKK....",
    "KDDDDDDDDDDDDDDWDK...",
    ".KDDDDDDDDDDDDWWDDK..",
    ".KCCCCCCCCCCCCWWWDDK.",
    "..KCCCCCCCCCCWWWWCCDK",
    "...KCCCCCCCCCCCCCDDK.",
    "....KDCCCCCCCCCDDKK..",
    ".....KKKKKDDDDDKK....",
    "..........KKKKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 52;
    const howl = Math.min(1, Math.max(0, Math.min(t - 6, 40 - t) / 9));
    paint(fur);
    tilt(jaw, 27, 22, -0.08 * howl, 0, -Math.round(2 * howl));
    tilt(head, 27, 22, -0.58 * howl, 0, -Math.round(howl));
    if (howl === 1) {
      for (let i = 0; i < 3; i++) {
        const y = i * 4;
        span(44 + i + t % 3, y - 4, 4, "n");
      }
    }
    return canvas;
  };
})();
return moonwolf_16bit;
},
function(){
const duckling_16bit = (() => {
  // 水浴びのひよこ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const pool = { x: 1, y: 35, rows: [
    "..................ccccccccccccccc..................",
    "...........ccccccccccccccccccccccccccccc...........",
    ".......ccccccccccQnnnnnnnnnnnnnnnQcccccccccc.......",
    "....ccccccQnnnnnn.................nnnnnnQcccccc....",
    "..ccccQQnn...............................nnQQcccc..",
    ".QccQQn.....................................nQQccQ.",
    "QccQ.n.......................................n.QccQ",
    "QQcc..n.....................................n..ccQQ",
    "QQcccc..nn...............................nn..ccccQQ",
    ".QQQcccccc.nnnnnn.................nnnnnn.ccccccQQQ.",
    "..QQQQQcccccccccc.nnnnnnnnnnnnnnn.ccccccccccQQQQQ..",
    "....QQQQQQQcccccccccccccccccccccccccccccQQQQQQQ....",
    ".......QQQQQQQQQQQcccccccccccccccQQQQQQQQQQQ.......",
    "...........QQQQQQQQQQQQQQQQQQQQQQQQQQQQQ...........",
    "..................QQQQQQQQQQQQQQQ.................."
  ] };

  const chick = { x: 1, y: -1, rows: [
    "...........................K.......................",
    "..........................KGK......................",
    ".........................KGGGK.....................",
    ".............KK.........KGGGGK.....................",
    "............KGGKKK......KGYGGGKK...................",
    ".............KGGGGKKKKKKGGYYGGGOKKK................",
    ".............KGGYYGGGGGGGGYYYGGGGOOKK..............",
    "..............KGGYYYGGGGGGYYYYGGYYYOOKK............",
    "..............KGGYYYYYGGGYYYYYGGYYYYYOOK...........",
    "...............KGGYYYYYYGYYYYYYGGYYYYYOOK..........",
    "..............KGGGYYYYYYYYYYYYYYYYYYYYYOOK.........",
    ".............KGGGGGGGGGGGYYYYYYYYYYYYYYYOOK........",
    ".............KGGYGGGYYYYYYYYYYYYYYYYYYYYYOOK.......",
    "............KGGGYYYYYYYYYYYYYYYYYYYYYYYYYOOK.......",
    "............KGGYYYYYYYYYYYYYYYYYYYYYYYYYKKOJK......",
    "............KGGYYYYYYYYYYYYKKKKYYYYYYYYKWWKOK......",
    "............KGYYYYYYYYYYYYKKKWWKYYYYYYYKWWKOK......",
    "...........KJGYYYYYYYYYYYYKKKWWKYYYYYYYKKKKOJK.....",
    "...........KJGYYYYYYYYYYYYKKKKKKYYYYYYYKHHKOJK.....",
    "...........KJGYYYYYYYYYYYYKKKKKKYYYYYYYYKKYOJK.....",
    "...........KJOYYYYYYYYYYYYKHHHHKYYYYYYJJJJJJJKKKKK.",
    "...........KJOGYYYYYYYYPPPYKKKKYYYYYJJOOOOOJJJJJJJK",
    "............KJOYYYYYYPPPPPPPYYYYYYJJOOOOOOOOOOOOOJK",
    "............KJOOYYYYPPPPPPPPPYYYYJOOOOOOOOHHHHHHJK.",
    "............KJOOYYYYYPPPPPPPYYYYYJJHHHHHHHOOOOOOJK.",
    ".............KJOOYYYYYYPPPYYYYYYYJJJJOOOOOOOOOOJK..",
    ".KK..........KJJOOYYYYYYYYYYYYYYYJJJJJJOOOOJJJJJK..",
    "KOOKKKK......KYJJOOYYYYYYYYYYYYYYYYJJJJJJJJJJKKK...",
    ".KOOOOOKKKK.KYYYJJOOYYYYYYYYYYYYYYYYYJJJJKKKK......",
    ".KOOOOOOOOOKYYYYYJJJOOYYYYYYYYYYYYYOOJJJK..........",
    "..KGGOOOOOOOYYYYYYJJJJOOOOYYYYYOOOOJJJJGOK.........",
    "..KOGGGGGOOOYYYYYYYYJJJJJOOOOOOOJJJJJGGGGK.........",
    "...KOGGGGGGGYYYYYYYYYYJJJJJJJJJJJJJFFFGGGK.........",
    "...KOOGGGGGOYYYYYYYYYYFFFFJJJJJFFFFFFFFGGOK........",
    "....KOOGGGGOYYYYYYYYYFFFFFFFFFFFFFFFFFFFGOK........",
    "....KOOOGGGOYYYYYYYYYFFFFFFFFFFFFFFFFFFFGOK........",
    ".....KOOGGGGOYYYYYYYFFFFFFFFFFFFFFFFFFFFFOK........",
    ".....KOOOGGGOGYYYYYYFFFFFFFFFFFFFFFFFFFFFOK........",
    "......KOOOGGOOGGYYYYFFFFFFFFFFFFFFFFFFFFFOOK.......",
    ".......KOOOGGOOGGGYYYFFFFFFFFFFFFFFFFFFFOOOK.......",
    "........KKOOGGOOOGGGGFFFFFFFFFFFFFFFFFFFOOK........",
    "..........KKOGGOOOOGGGFFFFFFFFFFFFFFFFFOOK.........",
    "............KKOOGOOOOOGFFFFFFFFFFFFFFFOKK..........",
    "..............KKKKKOOOOOOFFFFFFFFFFFOOK............",
    "...................KKKKOOOOOFFFFFOOOOK.............",
    ".......................KKKKKKKKOOOOKK..............",
    "...............................KKKK................"
  ] };

  const wing = { x: 6, y: 25, rows: [
    ".............HHHH......",
    ".......HHHHHHOOOOHH....",
    "...HHHHOOOOOGGGGOOOHH..",
    ".HHOOOGGGGGGYYYYYYGOOH.",
    "HOGGGYYYYYYYYYYYYYYGGOH",
    ".HOGGGYYYYYYYYYYYYYGGOH",
    "..HOOGGYYYYYYYYYYYYYGOH",
    "..HOOOGGYYYYGGGGGGGGGOH",
    "...HOOOOGYYYGGGGGGGGOOH",
    "....HOOGGGYGGGGGGGGGOOH",
    "...HOOGGGGGGGGGGGGGGOOH",
    "..HOOOOOOOOOGGGGGGOOOH.",
    "...HHHOOOOOGGGGGOOOHH..",
    "......HHOOOGGOOOOOH....",
    ".......HOOOOOOOOHH.....",
    "........HHHHHHHH......."
  ] };

  const drop = { x: -3, y: -4, rows: [
    "..QQQ..",
    ".QnnnQ.",
    ".QdnnQ.",
    "QdddnbQ",
    "QbdnnbQ",
    "QbnnnbQ",
    ".QbbbQ.",
    "..QbQ..",
    "...Q..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 36;
    paint(pool);
    const beat = Math.sin(t * Math.PI / 6);
    paint(chick, 0, Math.round(beat));
    tilt(wing, 24, 30, 0.65 * beat, 0, Math.round(beat));
    for (let i = 0; i < 3; i++) {
      const age = (t + i * 4) % 12;
      const arc = Math.round(age * (12 - age) / (i + 3));
      paint(drop, i === 2 ? 42 + age : 12 + i * 5 - age, 41 - arc);
    }
    span(11, 44, 17, "n");
    return canvas;
  };
})();
return duckling_16bit;
},
function(){
const iceskate_16bit = (() => {
  // 氷のスケート靴　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", H: "#733828", d: "#64ceff",
    n: "#bcf4ff"
  };

  const skate = { x: 1, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKK............................",
    ".....KKKKKKKKKKKKKKKKKKKKK...........................",
    "....KKKAAAAAAAAAAAAAAAAAKKK..........................",
    "...KKKAWWWWWWWWWWWWWWWWWAKKK.........................",
    "..KKKACCCCCCCCCCCCCCCCCCAAKKK........................",
    "..KKSCCCCCCCCCCCCCCCCCCCCASKK........................",
    "..KKSCCCCCCCCCCCCCCCCCCCCASKK...KKKK.................",
    "..KKSCCCCCCCCCCCCCCCCCCCCASKK.KKKKKKK................",
    "..KKSACCCCCCCCCCCCCCCCCCAASKKKKKKMMKK................",
    "..KKKSACCCCCCCCCCCCCCCCAASKKKKKMMMMKK................",
    "...KKKSAAAAAAAAAAAAAAAAASBKKKKMMMMKKK................",
    "....KKBSSSSSSSSSSSSSSSSSSBKKKMMMKKKK.................",
    "....KKBBSCWWWWWWWEEWCCCCSBEMMMMKKKKK.................",
    "....KKBBSCWWWWWWWEEEECCCEERRRRKKKKKKKKK..............",
    "....KKBBSCWWWWWWWWEEEECEEERRRRRRRRRKKKKK.............",
    "....KKBSCAAWWWWWWWWWEEEEESBKKRRRRRRRRRKK.............",
    "....KKBSCAAWWWWWWWWWEEEEEEBKKKKKKKRRRRKK.............",
    "....KKBSCAAWWWWWWWEEEECEEEEEKKKKKKKKKKKK.............",
    "...KKKBSCAAWWWWWWEEEECCCCEEEKK...KKKKKK..............",
    "...KKBBSCAAWWWWWWEEEEECCEEEBKK.......................",
    "...KKBBSAAAWWWWWWWWEEEEEEESBKKK......................",
    "...KKBBSAACWWWWWWWWWCEEEEESBKKKK.....................",
    "...KKBBSAACWWWWWWWWWCEEEEEEERRKK.....................",
    "...KKBBSAACWWWWWWWWWEEECCEERRRKKK....................",
    "...KKBBSAACWWWWWWWWERRRCCCCRRSBKKK...................",
    "...KKBBSAACWWWWWWWWERRRRRRRRRSSBKK...................",
    "..KKKBBSAACWWWWWWWWWWWRRRRRRRRRSKKK..................",
    "..KKBBBSAACCWWWWWWWWWWWWWRRRRRRRRKKKK................",
    "..KKBBBCAACCWWWWWWWWWWWWWRRCCCRRRSKKKKKKK............",
    "..KKBBBAAACCWWWWWWWWWWWWRRRWCCCSSSSBKKKKKKKKK........",
    "..KKBBBAACCCWWWWWWWWWWWWRRWWWCCCSSSSSBBBKKKKKKKK.....",
    "..KKBBBAACCCWWWWWWWWWWWWWWWWWWWCCCCSSSSSBBBBKKKKK....",
    "..KKBBSAACCCWWWWWWWWWWWWWWWWWWWWWWCCCCCSSSSSBBBKKK...",
    "..KKBBSAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCSSBBKKK..",
    "..KKBBSAAAAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBBKK..",
    "..KKBBSSCCAAAAAAAAACCWWWWWWWWWWWWWWWWWWCCCCCCCCSBKKK.",
    "..KKKBSSSCCCCCAAAAAAAAACCWWWWWWCCCCCCCCCCCCCCCCSBBKKK",
    "...KKBSSSSCCCCCCCCAAAAAAAACCCCCCCCCCCCCCCCCCCCCSSBBKK",
    "...KKBSSSSSCCCCCCCCCCCAAAACCCCCCCCCCCCCCCCCCCCCSBBBKK",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBKKK",
    "...KKDHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBKK.",
    "...KKDHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBKKK.",
    "...KKDHHHHHHHHHHHHHDDDDDDDDDDDDDBBBBBBBDDDDDDDDDBKK..",
    "...KKKHHHHHBBBBBBHHKKKKKKKKKKKKKBAAABBBKKKKKKKKKKKK..",
    "....KKHHHHHBAABBBHHKKKKKKKKKKKKKBAAABBBKKKKKKKKKBKK..",
    ".KKKKKKKKKKBAABBBKKKKKKKKKKKKKKKBAAABBBKKKKKKKBBBKK..",
    "KKKKKKKKKKKBAABBBKKKKKKKKKKKKKKKBAAABBBKKKKKBAABKKK..",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAABBKK...",
    "KKBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAABKKK...",
    "KKKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAABBKK....",
    ".KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK....",
    ".KKKBAAAAAAAAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBKKKK.....",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKK......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 48;
    const glide = Math.sin(t * Math.PI / 24);
    const x = Math.round(3 * glide);
    tilt(skate, 39, 46, 0.12 * Math.max(glide, 0), x, 0);
    if (t < 23) {
      for (let i = 0; i < 4; i++) {
        const k = (t + i * 3) % 12;
        const y = 47 - Math.round(k * (12 - k) * (i + 2) / 11);
        disk(10 + x - k, y, 1, "d");
        dot(10 + x - k, y - 1, "n");
      }
    }
    return canvas;
  };
})();
return iceskate_16bit;
},
function(){
const sundae_16bit = (() => {
  // さくらんぼパフェ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", I: "#ffdf9e", F: "#fff2ce",
    N: "#237942", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf"
  };

  const glass = { x: 2, y: 17, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK",
    "KQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQK",
    ".KXCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCXXXXXXXK.",
    ".KQCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCXXXXXXQK.",
    "..KXCCPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPXXQK.",
    "..KQCHHPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPHXQK..",
    "..KQXCHIPPPPPPPPPPPPPPPPPPPPPPPPPPPPHXXQK..",
    "...KQCHHIPPPPPPPPPPPPPPPPPPPPPPPPPIIHXQK...",
    "...KQXCHIIIIIIIIIIIIIIIIIIIIIIIIIIIHXXQK...",
    "...KQXCHIWWIIIIIIIIIIIIIIIIIIIIIIIIHXQQK...",
    "....KQXCHWWWIIIIIIIIIIIIIIIIIIIIIIHXXQK....",
    "....KQXCHIWWIIIHHIIIIIIIIIIIIIHHHHXXQQK....",
    ".....KQXCIWWWIHHHIIIIIIIIIIHHHHHHHXXQQK....",
    ".....KQXCHIWWWHHHHHIIIIIIIHHHHHHHXXQQK.....",
    ".....KQQXCIHWWHHHHHHHIIIIIHHHHHHHXXQQK.....",
    "......KQXXCHWWWHHHHHHHHIIHHHHHHHXXQQK......",
    "......KQQXXCHWWHHHHHHHHHHHHHHHHXXXQQK......",
    ".......KQQXXCWWWHHHHHHHHHHHHHXXXXQQK.......",
    "........KQQQXXWWHHHHHHHHHHHCXXXQQQK........",
    ".........KQQQXXCHHHHHHHHHCCXXXQQQK.........",
    "..........KQQQXXCCCCCCCCCCXXXQQQK..........",
    "...........KKQQQXXXXXXXXXXXQQQKK...........",
    ".............KQQQQQQQQQQQQQQQK.............",
    "..............KQQQQQQQQQQQQQK..............",
    "...............KKQWWWXXXZQKK...............",
    "................KQWWWXXXZQK................",
    "................KQWWWXXXZQK................",
    "............KKKKKQWWWXXXZQKKKKK............",
    "..........KKCCCCCQWWWXXXZQCCCCCKK..........",
    ".........KCCCCCCCQWWWXXZZQCCCCCCCK.........",
    "........KCCCCCCCCCWWWZZZQCCCCCCCCCK........",
    ".......KAACCCCCCCCCQQQQQCCCCCCCCCAAK.......",
    "......KBBAAACCCCCCCCCCCCCCCCCCCAAABBK......",
    ".......KBBAAAAAAACCCCCCCCCAAAAAAABBK.......",
    "........KBBBAAAAAAAAAAAAAAAAAAABBBK........",
    ".........KKBBBBBBAAAAAAAAABBBBBBKK.........",
    "...........KKKKKKBBBBBBBBBKKKKKK...........",
    ".................KKKKKKKKK................."
  ] };

  const ice = { x: 3, y: -5, rows: [
    "................................KK.........",
    "...............................KJJKKK......",
    "...............................KJTTJJKKK...",
    "..............................KJJTIITTTJKK.",
    "..............................KJTTIITTTTTJK",
    ".............................KJJTIIITTTTTJK",
    ".............................KJJJIITTTTTJK.",
    "..............KKK............KJTIJJTTTTTJK.",
    "..........KKKKFFFKKK........KJJTIITJJTTJJK.",
    "........KKTFWWWFFFFFKKKK..KKKJTTIITTTJJJK..",
    "......KKIIWWWWWWWFFFFFFFKKHHHHHIIITTTTTJK..",
    ".....KIIFHHHWWWWWFFFFFFFFFJJJJJHHHTTTTJK...",
    "....KIFFFHHHHHWWFFFFFFFFFFFTJJJJJHHTTTJK...",
    "...KIFFFWWWHHHHFFFFFFFFFFFFFTTJJJJJHTJJK...",
    "..KIIFFFWWWWWHFFFFFFFFFFFFFFTTTJJJJHHJK....",
    "..KIFFFFWWWWWWFFFFFFFFFFFFFFITTTJJJJHHK....",
    ".KIIIHHHFWWWWWFFFFFFFFFFFFFFITTTJJJJJHjK...",
    ".KIIIHHHHHWWWWIFFFFFFFFFFFFFITTJJJJJJHHK...",
    "KOIIIIFHHHHHWWWIFFFFFFFFFFFITTTJJJJJJHHK...",
    "KOIIIIIIFHHHHHWIIFFFFFFFFFIITTJJJJJJJHHjK..",
    "KOIIIIIIFFFHHHHHIIIFFFFFIIITJJJJJJJJJHHjK..",
    "KOTIIIIIIFFFFHHHFIIIIIIIIIJJJJJJJJJJJHHjK..",
    "KOTIIIIIIIFFFFFFFFFFIIITTOJJJJJJJJJJJHHjK..",
    ".KOTIIIIIIIFFFFFFFFFITTTOJJJJJJJJJJJHHHjK..",
    ".KOTTIIIIIIIIIFFFIIITTTTOJJJJJJJJJJHHHjK...",
    "..KOTTIIIIIIIIIIIIITTTTOJJJJJJJJJJJHHHjK...",
    "..KOOTTTIIIIIIIIITTTTTOOJJJJJJJJJHHHHjjK...",
    "...KOOTTTTTTTTTTTTTTTOOHJJJJJJJHHHHHjjK....",
    "....KOOOTTTTTTTTTTTOOOHHHHHHHHHHHHHjjK.....",
    ".....KOOOOTTTTTTTOOOOjjHHHHHHHHHHHjjK......",
    "......KKOOOOOOOOOOOKKKjjjjHHHHHjjjjK.......",
    "........KKKOOOOOKKK...KjjjjjjjjjjjK........",
    "...........KKKKK.......KKKjjjjjKKK.........",
    "..........................KKKKK............"
  ] };

  const rim = { x: 4, y: 21, rows: [
    "XXXQ.................................XXXX",
    "XXXXXXXQ.........................XXXXXXXX",
    "QQXXXXXXWWWWWWWWW............XXXXXXXXXQQQ",
    "..QQQQXXWWWWWWWWWXXXXXXXXXXXXXXXXXQQQQQ..",
    "......QQQQXXXXXXXXXXXXXXXXXXXXQQQQQ......",
    "..........QQQQQQQQQQQQQQQQQQQQQ.........."
  ] };

  const cherry = { x: 16, y: -7, rows: [
    "..............KK.",
    "............KKNNK",
    "..........KKNNNNK",
    ".........KNNNNNK.",
    ".........KNNNKK..",
    ".....KKKKHHHK....",
    "..KKKEEEKHHK.....",
    ".KRRRRRRREHK.....",
    ".KRPPPPPREEK.....",
    "KRRPPPPPRREK.....",
    "KRRPPPPPRREMK....",
    "KRRRRRRRRREMK....",
    "KMRRRRRRREEMK....",
    ".KRRRRRRREMK.....",
    ".KMMMEEEMMMK.....",
    "..KMMMMMMMK......",
    "...KKMMMKK.......",
    ".....KKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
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
    const sink = Math.round(1.5 - Math.cos(t * Math.PI / 24) * 1.5);
    paint(glass);
    paint(ice, 0, sink);
    tilt(cherry, 23, 8, 0.22 * Math.sin(t * Math.PI / 12), 0, sink);
    paint(rim);
    return canvas;
  };
})();
return sundae_16bit;
},
function(){
const tractor_16bit = (() => {
  // 畑のトラクター　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", n: "#bcf4ff"
  };

  const chassis = { x: 0, y: 2, rows: [
    ".................KKK......................................",
    "................KVVVKKKKKKKKKKKKKKKKK.....................",
    "................KVVUUUUUUUUUUUUUUUUVVK....................",
    "................KVVUUUUUUUUUUUUUUUUVVK....................",
    "................KVVVVVVVVVVVVVVVVVVVVK....................",
    "..............KKKVVVVVVVVVVVVVVVVVVVVK....................",
    ".............KNNNVVVWWWWWWWWWWnnnVVVVK....................",
    "............KNUUUVVVWWWWWWWWWnnnnVVVVK....................",
    "...........KVUUUUVVVWWWWWWWWnnnnnnVVVK....................",
    "...........KVUUUUVVVWWWWWWWnnnnnnnVVVK....................",
    "...........KVUUUUVVVWWWWWWnnnnnnnnVVVVK...................",
    "...........KVUUUUVVVWWWWnnnnnnnnnnVVVVK...................",
    "...........KVUUUUUUnWWWnnnnnnnnnnnnVVVK...................",
    "...........KVUUUUUUnWWnnnnnnnnnnnnnVVVVK..................",
    "...........KVUUUUUUnWnnnnnnnnnnnnnnVVVVK..................",
    ".....KKKKKKKVUUUUUUnnnnnnnnnnnnnnnnKVVVKKKKKKKKKKKKK......",
    "....KVVVLLLLLLLLLLVVVVVnnnnnnnnnnnVUULLLLLLLLLLLLLUVKKK...",
    "...KVVUUUUUUUUUUUUUUUUUUnnnnnnnnnnVUULLLLLLLLLLLLLUVYYYK..",
    "...KVVUUUUUUUUUUUUUUUUUUVNNNNNNNNNVUUUUUUUUUUUUUUUUYYYYYK.",
    "..KVVVUUUUUUUUUUUUUUUUUUVVLLLLLLLLVUUUUUUUUUUUUUUUHYYYYYHK",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUUVUUUUUUUUUUUUUUUHYYYYYHK",
    ".KVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUUVVVVVVVVVVVDDDDDHHYYYHHK",
    ".KVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUVVVVVVVVVVVDSDDSDHHHHHK.",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUVVVVVVVVVVVDSDDSDDHHHK..",
    ".KKVVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUVVVVVVVVVVVDSDDSDDDNVK..",
    "...KKKVVVVVVVVVVVVVVVVVVVVVVVVUUUUVVVVVVVVVVVDSDDSDDDNVK..",
    "......KKKKVVVVVVVVVVVVVVVVVVVUUUUUVVVVVVVVVVVDSDDSDDDNVK..",
    "........KKVUUVVVVVVVVVVVVVVVVUUUUUVVVVVVVVVVVDSDDSDDDNVK..",
    ".......KDDVNUUUUUVVVVVVVVVVVUUUUUUUUUUUUUUUUUDDDDDDDDNVK..",
    ".......KDDDVNUUUUUUUUVVVVVVVUUUUUUUUUUUUUUUUUUUUUUUNNVK...",
    ".......KDDDDVNNNNNNNNNNNNVVNNNNNNNNNNNNNNNNNNNNNNNNNVK....",
    ".......KDDDDDVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK.....",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const pipe = { x: 41, y: 4, rows: [
    ".KKKKKKK.",
    "KDDDDDDDK",
    "KDDDSSSDK",
    "KDDDDDDDK",
    "KDDDDDDDK",
    "KDSSBDKK.",
    "KDSSBDK..",
    "KDSSBDK..",
    "KDSSBDK..",
    "KDSSBDK..",
    "KDSSBDK..",
    "KDSSBDK..",
    "KDBBBDK..",
    "KDDBDDK..",
    ".KDDDK...",
    "..KKK...."
  ] };

  const steering = { x: 24, y: 12, rows: [
    "........KK..",
    "......KKKKK.",
    "....KKKKKKK.",
    "..KKKKKKKK..",
    ".KKKKKKKK...",
    "KKKKKHHHK...",
    "KKKKKKHHK...",
    ".KK..KHHHK..",
    "......KHHK..",
    "......KHHHK.",
    ".......KHHK.",
    ".......KHHHK",
    "........KHHK",
    "........KHHK",
    ".........KK."
  ] };

  const rear = { x: -16, y: -16, rows: [
    "................K................",
    "..............KKDKK..............",
    ".........K.KKKKDDDKKKK.K.........",
    "........KDKKKKDDDDDKKKKDK........",
    ".......KDDDKKKKDDDKKKKDDDK.......",
    "......KDDDDDKKDDDDDKKDDDDDK......",
    ".....KKKDDDDDDDDDDDDDDDDDKKK.....",
    "....KKKKKDDDDDBBBBBDDDDDKKKDK....",
    "....KDKKKDDDBBBOOOBBBDDDKKDDDK...",
    "...KDDDKDDBBOOOGGGOOOBBDDDDDDDK..",
    "..KDDDDDDBBOGGGGGGGGGOBBDDDDDK...",
    "..KKDDDDDBOGGGGGGGGGGGOBDDDDKKK..",
    "..KKKDDDBOGGGGGGGGGGGGGOBDDKKKK..",
    "..KKKKDDBOGGGGGDDDGGGGGOBDDKKKK..",
    ".KKDKDDBBOGGGGDDDDDGGGGOBBDDKDKK.",
    ".KDDDDDBOGGGGDDDADDDGGGGOBDDDDDK.",
    "KDDDDDDBOGGGGDDDDDDDGGGGOBDDDDDDK",
    ".KDDDDDBOGGGGDDDDDDDGGGGOBDDDDDK.",
    ".KKDKDDBBOGGGGDDDDDGGGGOBBDDKDKK.",
    "..KKKKDDBOGGGGGDDDGGGGGOBDDKKKK..",
    "..KKKDDDBOGGGGGGGGGGGGGOBDDDKKK..",
    "..KKDDDDDBOGGGGGGGGGGGOBDDDDDKK..",
    "..KDDDDDDBBOGGGGGGGGGOBBDDDDDDK..",
    "...KDDDKDDBBOOOGGGOOOBBDDKDDDK...",
    "....KDKKKDDDBBBOOOBBBDDDKKKDK....",
    "....KKKKKKDDDDBBBBBDDDDDKKKKK....",
    ".....KKKKDDDDDDDDDDDDDDDDKKK.....",
    "......KKDDDDDKDDDDDKKDDDDDK......",
    ".......KKDDDKKKDDDKKKKDDDK.......",
    ".........KDKKKDDDDDKKKKDK........",
    "..........KKKKKDDDKKKK.K.........",
    "..............KKDKK..............",
    "................K................"
  ] };

  const front = { x: -11, y: -11, rows: [
    "...........K...........",
    ".......K.KKDKK.K.......",
    "......KDKKDDDKKDK......",
    ".....KDDDDDDDDDDDK.....",
    "....KDDDDDDDDDDDDDK....",
    "...KDKDDDKDDDKDDDKDK...",
    "..KDDDKDDDDDDDDDKDDDK..",
    ".KDDDDDDDDBBBDDDDDDDDK.",
    "..KDDDDDDBOOOBDDDDDDK..",
    ".KKDDKDDBOOGOOBDDKDDKK.",
    ".KDDDDDBOOGAGOOBDDDDDK.",
    "KDDDDDDBOGDDDGOBDDDDDDK",
    ".KDDDDDBOOGDGOOBDDDDDK.",
    ".KKDDKDDBOOGOOBDDKDDKK.",
    "..KDDDDDDBOOOBDDDDDDK..",
    ".KDDDDDDDDBBBDDDDDDDDK.",
    "..KDDDKDDDDDDDDDKDDDK..",
    "...KDKDDDKDDDKDDDKDK...",
    "....KDDDDDDDDDDDDDK....",
    ".....KDDDDDDDDDDDK.....",
    "......KDKKDDDKKDK......",
    ".......K.KKDKK.K.......",
    "...........K..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const a = t * Math.PI / 18;
    const y = Math.round(Math.sin(a * 3));
    paint(chassis, 0, y);
    tilt(steering, 32, 22, 0.18 * Math.sin(a * 2), 0, y);
    tilt(pipe, 44, 17, Math.sin(a * 6) * 0.12, 0, y);
    tilt(rear, 0, 0, a * 2, 15, 35);
    tilt(front, 0, 0, a * 3, 46, 40);
    return canvas;
  };
})();
return tractor_16bit;
},
function(){
const hatching_16bit = (() => {
  // 割れる化石卵　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", N: "#237942", U: "#4db349"
  };

  const whole = { x: 2, y: -2, rows: [
    "..................KKKKKKK..................",
    "...............KKKKKKKKKKKKK...............",
    ".............KKKKKKHHJHHKKKKKK.............",
    "............KKKKHHOOOJJJJHHKKKK............",
    "...........KKKHHOOOOOOOJJJJHHKKK...........",
    "..........KKKHHOOTTOOOOOJJJJHHKKK..........",
    ".........KKKHHJOTTTTOOOOOJJJJHHKKK.........",
    "........KKKHOOOOOTTTTOOOOOJJJJHHKKK........",
    ".......KKKHHOOOOOITTTTOOOOOJJJJHHKKK.......",
    "......KKKHHOOOOOOOITTTTOOOOOJJJJHHKKK......",
    "......KKHHOOOOOOOIIITTTTOOOOOJJJJHHKK......",
    ".....KKKHHOOOOOOOIIITTTTOOJOOJJJJHHKKK.....",
    "....KKKHHOOIIFOIIIIIGTTOOOOOOOJJJJHHKKK....",
    "....KKHHOOIIFFIIIIIIGGOOOOOOOOOJJJJHHKK....",
    "...KKKHHOOIFFFIIIIIIGGOOOOOOOOOJJJJHHKKK...",
    "...KKHHOOIFFFIIIIIIIGGOOOOOOOOOOJJJJHHKK...",
    "..KKKHHOOFFFIIIIIIIIGOOOOOOOOOOOJJJJHHKKK..",
    "..KKHHOOFFFIIIIIIIIIGGOOOOOOOOOOOJJJJHHKK..",
    "..KKHHOFFFIIIIIIIIIIGGOOOOOOOOOOOJJJJHHKK..",
    ".KKKHHFFFJIIIIIIIIIIGGOOOOOOOOOOOJJJJHHKKK.",
    ".KKHHFFFOOOIIIIIIIIIGGGOOOOOOOOOOOJJJJHHKK.",
    ".KKHFFFOOOOOIIIIIIIIGGGGGTOTTOOOOOJJJJHHKK.",
    ".KKFFFOIOOOIIIIIIIIIGGGGGTTTTOOOOOJJJJHHKK.",
    "KKKFFOOIIOIIIIIIIIIIGGGGGTTTTOOOOOJJJJHHKKK",
    "KKFFOOIIIIIIIIIIIIIIGGGGGGTTTTOOOOOJJJJHHKK",
    "KKFHOOIIIIIIIIIIIIIIGGGGGGTTTTOOOOOJJJJHHKK",
    "KKHHOOIIIIIIIIIIIIIIGGGGGGTTTTOOOOOJJJJHHKK",
    "KKHHOOGGGGGGGGGGGGGGGGGGGGTTTTOOOOOJJJJHHKK",
    "KKHHOOGGGGGGGGJGGGGGGGGGGGTTTTOOOOOJJJJHHKK",
    "KKHHOOGGGGGGOOOOOGGGGGGGGGTTTTOOOOOJJJJHHKK",
    "KKHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOJOJJJJHHKK",
    "KKHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOJJJHHKK",
    "KKHHOOGGGGOOOOOOOOOGGGGGGGTTTTOOOOOOJJJHHKK",
    "KKHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOOJJHHKK",
    "KKHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOJJJHHKK",
    "KKHHOOTTTTTTOOOOOTTTTTTTTTTTTTOOOOOOJJJHHKK",
    "KKKHHOOTTTTTTTOTTTTTTTTTTTJTTOOOOOJJJJHHKKK",
    ".KKHHOOTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHKK.",
    ".KKHHOOTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHKK.",
    ".KKKHHOOTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHKKK.",
    "..KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHKK..",
    "..KKKHHOOOOOOOOOJOOOOOOOOOOOOOOOJJJJHHKKK..",
    "...KKHHOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHKK...",
    "...KKKHHOOOOOOOOOOOOOOOOOOOOOOOJJJJHHKKK...",
    "....KKKHHJJJJJJOOOJJJJJJJJJJJJJJJJHHKKK....",
    ".....KKKHHJJJJJJOJJJJJJJJJJJJJJJJHHKKK.....",
    "......KKKHHJJJJJJJJJJJJJJJJJJJJJHHKKK......",
    ".......KKKHHJJJJJJJJJJJJJJJJJJJHHKKK.......",
    "........KKKKHHHHHHHHHHHHHHHHHHHKKKK........",
    ".........KKKKKHHHHHHHHHHHHHHHKKKKK.........",
    "...........KKKKKKKHHHHHHHKKKKKKK...........",
    ".............KKKKKKKKKKKKKKKKK.............",
    ".................KKKKKKKKK................."
  ] };

  const lid = { x: 4, y: -1, rows: [
    ".................KKKKK.................",
    "..............KKKHHJHHKKK..............",
    "............KKHHOOOJJJJHHKK............",
    "...........KHHOOOOOOOJJJJHHK...........",
    "..........KHHOOTTOOOOOJJJJHHK..........",
    ".........KHHJOTTTTOOOOOJJJJHHK.........",
    "........KHOOOOOTTTTOOOOOJJJJHHK........",
    ".......KHHOOOOOITTTTOOOOOJJJJHHK.......",
    "......KHHOOOOOOOITTTTOOOOOJJJJHHK......",
    ".....KHHOOOOOOOIIITTTTOOOOOJJJJHHK.....",
    ".....KHHOOOOOOOIIITTTTOOJOOJJJJHHK.....",
    "....KHHOOIIFOIIIIIGTTOOOOOOOJJJJHHK....",
    "...KHHOOIIFFIIIIIIGGOOOOOOOOOJJJJHHK...",
    "...KHHOOIFFFIIIIIIGGOOOOOOOOOJJJJHHK...",
    "..KHHOOIFFFIIIIIIIGGOOOOOOOOOOJJJJHHK..",
    "..KHHOOFFFIIIIIIIIGOOOOOOOOOOOJJJJHHK..",
    ".KHHOOFFFIIIIIIIIIGGOOOOOOOOOOOJJJJHHK.",
    ".KHHOFFFIIIIIIIIIIGGOOOOOOOOOOOJJJJHHK.",
    ".KHHFFFJIIIIIIIIIIGGOOOOOOOOOOOJJJJHHK.",
    "KHHFFFOOOIIIIIIIIIGGGOOOOOOOOOOOJJJJHHK",
    "KHFFFOOOOOIIIIIIIIGGGGGTOTTOOOOOJJJJHHK",
    "KFFFOIOOOIIIIIIIIIGGGGGTTTTOOOOOJJJJHHK",
    "KFFOOIIOIIIIKIIIIIGGGGGTTKTOOOOOJJJJHHK",
    "KFOOIIIIIIIK.KIIIIGGGGGGK.KTOOOOOJJJJK.",
    ".KOOIIIIIIK...KIIIGGGGGK...KOOOOOJJJK..",
    "..KOIIIIIK.....KIIGGGGK.....KOOOOJJK...",
    "...KGGGGK.......KGGGGK.......KOOOJK....",
    "....KGGK.........KGGK.........KOOK.....",
    ".....KK...........KK...........KK......"
  ] };

  const base = { x: 3, y: 20, rows: [
    ".............K............K..............",
    ".K..........KIK..........KTK..........KK.",
    "KFK........KIIIK........KTTTK........KHHK",
    "KFHK......KIIIIIK......KGTTTTK......KJHHK",
    "KHHOK....KIIIIIIIK....KGGTTTTOK....KJJHHK",
    "KHHOOK..KGGGGGGGGGK..KGGGTTTTOOK..KJJJHHK",
    "KHHOOGKKGGGGGJGGGGGKKGGGGTTTTOOOKKJJJJHHK",
    "KHHOOGGGGGGOOOOOGGGGGGGGGTTTTOOOOOJJJJHHK",
    "KHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOJOJJJJHHK",
    "KHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOJJJHHK",
    "KHHOOGGGGOOOOOOOOOGGGGGGGTTTTOOOOOOJJJHHK",
    "KHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOOJJHHK",
    "KHHOOGGGGGOOOOOOOGGGGGGGGTTTTOOOOOOJJJHHK",
    "KHHOOTTTTTTOOOOOTTTTTTTTTTTTTOOOOOOJJJHHK",
    ".KHHOOTTTTTTTOTTTTTTTTTTTJTTOOOOOJJJJHHK.",
    ".KHHOOTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHK.",
    ".KHHOOTTTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHK.",
    "..KHHOOTTTTTTTTTTTTTTTOOOOOOOOOOJJJJHHK..",
    "..KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK..",
    "...KHHOOOOOOOOOJOOOOOOOOOOOOOOOJJJJHHK...",
    "...KHHOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK...",
    "....KHHOOOOOOOOOOOOOOOOOOOOOOOJJJJHHK....",
    ".....KHHJJJJJJOOOJJJJJJJJJJJJJJJJHHK.....",
    "......KHHJJJJJJOJJJJJJJJJJJJJJJJHHK......",
    ".......KHHJJJJJJJJJJJJJJJJJJJJJHHK.......",
    "........KHHJJJJJJJJJJJJJJJJJJJHHK........",
    ".........KKHHHHHHHHHHHHHHHHHHHKK.........",
    "...........KKHHHHHHHHHHHHHHHKK...........",
    ".............KKKKHHHHHHHKKKK.............",
    ".................KKKKKKK................."
  ] };

  const eyes = { x: 4, y: 10, rows: [
    "................KKKKKKK................",
    "............KKKKDDDDDDDKKKK............",
    ".........KKKDDDDDDDDDDDDDDDKKK.........",
    "........KDDDDDDDDDDDDDDDDDDDDDK........",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KDDDDDDDDDDDFFFDDDDDDDDDDFFFDDDDK...",
    "..KDDDDDDDDDDFFFNNNFDDDDDDDFFFNFDDDDK..",
    "..KDDDDDDDDDFFFNNNNNFDDDDDFFNNNNNDDDK..",
    ".KDDDDDDDDDDFFNNNKKKNDDDDDFFNNKKNDDDDK.",
    ".KDDDDDDDDDDFFNNKKWWKDDDDFFFNKWWKFDDDK.",
    "KDDDDDDDDDDFFNNNKKWWKNDDDFFNNKWWKNDDDDK",
    "KDDDDDDDDDDFFNNNKKKKKNDDDFFNNKKKKNDDDDK",
    "KDDDDDDDDDDFFNNNKKKKKNDDDFFNNKKKKNDDDDK",
    "KDDDDDDDDDDDFFNNKUUUKDDDDFFFNKUUKFDDDDK",
    "KDDDDDDDDDDDFFNNNKKKNDDDDDFFNNKKNDDDDDK",
    ".KDDDDDDDDDDFFFNNNNNFDDDDDFFNNNNNDDDDK.",
    ".KDDDDDDDDDDDFFFNNNFDDDDDDDFFFNFDDDDDK.",
    "..KDDDDDDDDDDDDFFFDDDDDDDDDDFFFDDDDDK..",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDKK......",
    "........KDDDDDDDDDDDDDDDDDDDDDK........",
    ".........KKKDDDDDDDDDDDDDDDKKK.........",
    "............KKKKDDDDDDDKKKK............",
    "................KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 20, 1, 1);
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
    const t = frame % 64;
    const stage = (t + 32) % 64;
    const gap = Math.round(11 * Math.max(0, Math.min(1, (stage - 19) / 6, (51 - stage) / 7)));
    if (stage < 20 || stage > 51) {
      const sway = stage >= 4 && stage < 17 ? 0.085 * Math.sin(stage * Math.PI / 3) : 0;
      tilt(whole, 23, 44, sway);
      if (stage > 12) {
        for (let x = 7; x < Math.min(40, 7 + (stage - 12) * 5); x++) {
          const y = 24 + Math.round(0.85 * (Math.abs((x + 3) % 13 - 6) - 3));
          dot(x, y, "K");
        }
      }
    } else {
      paint(eyes, 0, 6 - Math.round(gap * 0.75));
      paint(base);
      tilt(lid, 23, 23, gap * 0.009, 0, -gap);
    }
    return canvas;
  };
})();
return hatching_16bit;
},
function(){
const oilcan_16bit = (() => {
  // 機械油差し　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce"
  };

  const body = { x: -2, y: 13, rows: [
    "..........................................KKKKKKKKKKK......",
    "........................................KKKKKKKKKKKKKK.....",
    ".......................................KKKKDDDDDDDDDKKKK...",
    "......................................KKKDAWWAAAAAAADKKKK..",
    "....................................KKKKDAWWWAAAAAAAADDKKK.",
    "...................................KKKKAWWWWAAAAAAAAAAADKKK",
    "............KKKKKKKKKKKKKKKK......KKKDAWWWWAAAAAADDDDAAADKK",
    "...........KKKKKKKKKKKKKKKKKK...KKKKDAWWWAAAADDDDKKDDDDDDKK",
    "..........KKKHOOOOOOOOOOOOHKKK.KKKKDAWWWAADDDKKKKKKKKDDDKKK",
    "..........KKHYYYYYYYYYYYYYYHKKKKKDDWWWWAADKKKKKKKKKKKKKDKK.",
    "..........KKHGGGGGGGGGGGGGOHKKKKDAWWWWAAADKKKK......KKKKKK.",
    "..........KKHGGGGGGGGGGGGGOHKKKDAWWWAAAADKKK..........KKK..",
    ".........KKKHOGGGGGGGGGGGOOHKKDAAWWAAAADKKK................",
    "........KKKKHHOOOOOOOOOOOOHHMDAAAAAAAADDKK.................",
    ".......KKKMMEHHHHHHHHHHHHHHMMMMAAAAAADDKKK.................",
    "......KKKMMERRRRRRRRRRRRREEEEMMMAAAADDDKK..................",
    "....KKKKMMERRPPPPPPPRRRRRREEEEEMMMAADDKKK..................",
    "...KKKKMPPPPPPPPPPPPPPPPPRREEEEEMMMMDKKK...................",
    "..KKKMMPPPPPPFFFFFFFFPPPPPRRREEEEEMMMMKKK..................",
    ".KKKMMPPPPPPPFFFFFFFFPPPPPPRRREEEEEEMMMKK..................",
    ".KKMMRRPPPPPPPPPPPPPPPPPPPRRRRREEEEEEMMKK..................",
    ".KKMRRRRPPPPPPPPPPPPPPPPPRRRRRRREEEEEMMKKK.................",
    ".KKMRRRRRRRRRPPPPPPPRRRRRRRRRRRREEEEEMMMKK.................",
    ".KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKK.................",
    ".KKMRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKK.................",
    "KKKMRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMKK.................",
    "KKMGGGYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGMKK.................",
    "KKMGGGYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGHKKK................",
    "KKMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHMKK................",
    "KKMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMKK................",
    "KKMHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHMKK................",
    "KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMKK................",
    "KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK................",
    ".KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.................",
    "..KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..................",
    "....KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK....................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......................."
  ] };

  const pump = { x: 5, y: 4, rows: [
    "...KKKKKKKKKKKKKKKKKK...",
    "..KOOOOOOOOOOOOOOOOOOK..",
    ".KOYYYYYYYYYYYYYYYYYYOK.",
    "KHGGGGGGGGGGGGGGGGGGGOHK",
    "KHGGGGGGGGGGGGGGGGGGGOHK",
    "KHOGGGGGGGGGGGGGGGGGOOHK",
    ".KHOOOOOOOOOOOOOOOOOOHK.",
    "..KHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKHYGGHHKKKKK...",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHYGGHHK.......",
    ".........KHGGGHHK.......",
    ".........KHGGGHHK.......",
    ".........KHGGGHHK.......",
    "..........KKKKKK........"
  ] };

  const drop = { x: 47, y: 18, rows: [
    ".....K.....",
    "....KJK....",
    "....KJJK...",
    "...KJJJK...",
    "...KJJJJK..",
    "..KJGGGJJK.",
    "..KYYYGGJK.",
    ".KYYYYYGGJK",
    "KJGYYYGGGJK",
    "KJGGGGGGGJK",
    "KJJGGGGGJJK",
    ".KJJGGGJJK.",
    "..KJJJJJJK.",
    "...KJJJKK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const push = Math.min(1, Math.max(0, Math.min(t - 3, 25 - t) / 7));
    paint(pump, 0, Math.round(8 * push));
    paint(body);
    if (t >= 6 && t < 31) {
      const h = Math.min(13, 1 + t - 6);
      const dy = Math.round(Math.max(0, t - 19) ** 2 / 5);
      for (let j = 0; j < h; j++) {
        const row = drop.rows[Math.floor(j * drop.rows.length / h)];
        for (let i = 0; i < row.length; i++) dot(drop.x + i, 20 + j + dy, row[i]);
      }
    }
    return canvas;
  };
})();
return oilcan_16bit;
},
function(){
const teleportpad_16bit = (() => {
  // 帰還の魔法陣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", H: "#733828", G: "#ffbf2f", Y: "#fff28a",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const sigil = { x: 1, y: 28, rows: [
    "....................fffffffffff....................",
    "..............ffffffhhhhhhhhhhhffffff..............",
    "...........fffhhhhhhhhhhhhhhhhhhhhhhhfff...........",
    "........fffhhhhhhhhhfffffffffffhhhhhhhhhfff........",
    "......ffhhhhhhffffff.ggggggggg.ffffffhhhhhhff......",
    ".....fhhhhhfff..gggggiiiiiiiiiggggg..fffhhhhhf.....",
    "...ffhhhfff..gggihhhi.........iigggggg..fffhhhff...",
    "..ffhhhf...ggiii.hhhhhhh....gggggggiiigg...fhhhff..",
    "..fhhff..ggii....hhhhhhhhhhhggggggg...iigg..ffhhf..",
    ".fhhff..ggi......hh.ggghhhhhhhhh.gg.....igg..ffhhf.",
    ".fhhf...gi......ghhgggggg..hhhhhhhhh.....ig...fhhf.",
    "fhhf...gi...ggggghhgg..........hhhhhhhhh..ig...fhhf",
    "fhhf...gigggggggghh..............gghhhhhhhhg...fhhf",
    "fhhf...giggggggg.hh..............gg.hhhhhhhg...fhhf",
    ".fhhf...gi.gggggghhg............hhhhhhhhhig...fhhf.",
    ".fhhff..ggi....gghhggggg....hhhhhhhhh...igg..ffhhf.",
    "..fhhff..ggii....hhggggghhhhhhhhhgg...iigg..ffhhf..",
    "..ffhhhf...ggiii.hh.hhhhhhhhhggg.ggiiigg...fhhhff..",
    "...ffhhhfff..gggihhhhhhhh..ggggggggggg..fffhhhff...",
    ".....fhhhhhfff..ghhhhiiiiiiiiiggggg..fffhhhhhf.....",
    "......ffhhhhhhffffff.ggggggggg.ffffffhhhhhhff......",
    "........fffhhhhhhhhhfffffffffffhhhhhhhhhfff........",
    "...........fffhhhhhhhhhhhhhhhhhhhhhhhfff...........",
    "..............ffffffhhhhhhhhhhhffffff..............",
    "....................fffffffffff...................."
  ] };

  const rune = { x: -5, y: -6, rows: [
    ".....f.....",
    "....fHf....",
    "...fHGHf...",
    "..fHGYGHf..",
    "..fHYYGGf..",
    ".fHYYYGGHf.",
    "fHYYYYGGGHf",
    ".fHGYYGGHf.",
    "..fHGGGGf..",
    "..fHGGGHf..",
    "...fHGHf...",
    "....fHf....",
    ".....f....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const phase = t * Math.PI / 24;
    paint(sigil);
    for (let i = 0; i < 6; i++) {
      const a = phase + i * Math.PI / 3;
      paint(rune, 26 + Math.round(23 * Math.cos(a)), 40 + Math.round(11 * Math.sin(a)));
    }
    for (let i = 0; i < 3; i++) {
      const x = 16 + 10 * i;
      const k = (t + 16 - 4 * i) % 48;
      const h = Math.floor(Math.max(0, Math.sin(k * Math.PI / 32)) * (i === 1 ? 38 : 28));
      for (let y = 0; y < h; y++) {
        const w = Math.min(3, Math.ceil((h - y) / 3));
        span(x - w, 40 - y, w * 2 + 1, "c");
        span(x - w + 1, 40 - y, w * 2 - 1, "d");
        dot(x, 40 - y, y < h - 8 ? "W" : "n");
      }
      if (h) shine(x, 40 - h, 3, "n");
    }
    return canvas;
  };
})();
return teleportpad_16bit;
},
function(){
const attachment_16bit = (() => {
  // 添付する　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const page = { x: 0, y: 1, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK.............",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbbKKK............",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbbbKKK...........",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWbbKKK..........",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWbbKKK.........",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWbbKKK........",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWWbbKKK.......",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWWWbbKKK......",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWWWWbbKKK.....",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWWWWWbbKKK....",
    "KKbdnnnncccccccccccccnnnnnnbbWWWWWWWWbbKKK...",
    "KKbdnnnncccccccccccccnnnnnnbbWWWWWWWWWbbKKK..",
    "KKbdnnnncccccccccccccnnnnnnbbWWWWWWWWWWbbKKK.",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbWWWWWWWWWWWbbKKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbbbbbbbbbbbbbbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnbbbbbbbbbbbbbbbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnccccccccccccccccnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnccccccccccccccccnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnccccccccccccccccnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddddnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddddnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddddnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddddddddnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnndddddddddddddddnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbKK",
    "KKbddddddddddddddddddddddddddddddddddddddbbKK",
    "KKbddddddddddddddddddddddddddddddddddddddbbKK",
    "KKbddddddddddddddddddddddddddddddddddddddbbKK",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKK",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const loop = { x: 14, y: -2, rows: [
    ".....................KKKKKKKK...........",
    "...................KKBBBBBBBBKK.........",
    "..................KBBWWWWWWWWBBKK.......",
    ".................KBWWAAAAAAAAWWBBK......",
    "................KBWAAAAAAAAAAAAWWBK.....",
    "...............KBWAAABBBBBBBBAAAAWBK....",
    "..............KBWAABBKKKKKKKKBBAAAWBK...",
    ".............KBWAABKK........KKBBAAWBK..",
    "............KBWAABK............KKBAAWBK.",
    "...........KBWAABK...............KBAAABK",
    "..........KBWAABK.................KBABK.",
    ".........KBWAABK...................KBK..",
    "........KBWAABK.....................K...",
    ".......KBWAABK..........................",
    "......KBWAABK...........................",
    ".....KBWAABK............................",
    "....KBWAABK.............................",
    "...KBWAABK..............................",
    "..KBWAABK...............................",
    ".KBWAABK................................",
    "KBAAABK.................................",
    ".KBABK..................................",
    "..KBK...................................",
    "...K...................................."
  ] };

  const clip = { x: 14, y: 0, rows: [
    "................................K........",
    "...............................KBK.......",
    "..............................KBWBK......",
    ".............................KBAAWBK.....",
    "..............................KBAAWBK....",
    ".....................KKKK......KBAAWBK...",
    "....................KBBBBK......KBAAWBK..",
    "...................KBWWWWBK......KBAWABK.",
    "..................KBWAAAAWBK.....KBAAWBK.",
    ".................KBWAAAAAAWBK.....KBAWABK",
    "................KBWAABBBBAAWBK....KBAWABK",
    "...............KBWAABKKKKBAAWBK...KBAWABK",
    "..............KBWAABK....KBAWABK..KBAWABK",
    ".............KBWAABK.....KBAWABK..KBWAABK",
    "............KBWAABK......KBAWABK.KBAWABK.",
    "...........KBWAABK.......KBWAABK.KBWAABK.",
    "..........KBWAABK.......KBWAABK.KBWAABK..",
    ".........KBWAABK.......KBWAABK.KBWAABK...",
    "........KBWAABK.......KBWAABK.KBWAABK....",
    ".......KBWAABK.......KBWAABK.KBWAABK.....",
    "......KBWAABK.......KBWAABK.KBWAABK......",
    ".....KBWAABK.......KBWAABK.KBWAABK.......",
    "....KBWAABK.......KBWAABK.KBWAABK........",
    "...KBWAABK.......KBWAABK.KBWAABK.........",
    "..KBAWABK.......KBWAABK.KBWAABK..........",
    "..KBWAABK......KBWAABK.KBWAABK...........",
    ".KBAWABK......KBWAABK.KBWAABK............",
    ".KBWAABK.....KBWAABK.KBWAABK.............",
    "KBAWABK.....KBWAABK.KBWAABK..............",
    "KBAAWBK....KBAAABK.KBWAABK...............",
    ".KBAWABK....KBABK.KBWAABK................",
    ".KBAWABK.....KBK.KBWAABK.................",
    ".KBAAWBK......K.KBWAABK..................",
    "..KBAAWBKK....KKBWAABK...................",
    "...KBAAWBBKKKKBBWAABK....................",
    "....KBAAWWBBBBWWAABK.....................",
    ".....KBAAAWWWWAAABK......................",
    "......KBAAAAAAAABK.......................",
    ".......KBBAAAABBK........................",
    "........KKBBBBKK.........................",
    "..........KKKK..........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 48;
    const k = (t + 16) % 48;
    const dx = 8 - Math.round(8 * Math.max(0, Math.min(1, (k - 2) / 11, (44 - k) / 10)));
    paint(loop, dx, -dx);
    paint(page);
    paint(clip, dx, -dx);
    if (k > 14 && k <= 24) shine(47, 5, 5 - Math.abs(k - 19));
    return canvas;
  };
})();
return attachment_16bit;
}
]);
