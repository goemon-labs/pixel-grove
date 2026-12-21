window.pixelBatch("441-16bit",[
function(){
const teamaster_16bit = (() => {
  // お茶の先生　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", V: "#154336", U: "#4db349",
    L: "#adec55", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", r: "#de4180", p: "#ff90b5", u: "#ffcedc",
    s: "#f39964", t: "#ffdab3"
  };

  const master = { x: -3, y: -2, rows: [
    ".........KKKKKKK.........................",
    ".......KKKKKKKKKKK.......................",
    "......KKKKDDDDDKKKK......................",
    ".....KKKBBBBBBBDDKKK.....................",
    "....KKKBBBBBBBBBDDKKKKKK.................",
    "...KKKBBBBBBBBBBBDDKKKKKKKKK.............",
    "..KKKRRRBBBBBBBBBBDDKKKKKKKKKK...........",
    ".KKKPPPRRBBBBBBBBBDDKKKKKKKKKKK..........",
    "KKKPPPPPRRBBBBBBBBBKKKKKKKKKKKKK.........",
    "KKMRPPPRRRMBBBBKKKKKKDDDKKKKKKKKKK.......",
    "KKMRRRRRRRMGBKKKKDDDDDDDDDDKKKKKKKK......",
    "KKMMRRRRRMMPPPKDDDDBBDDDDDDDDDKKKKKK.....",
    "KKKMMRRRMYYPPPPGGBBBBDDDDDDDDDDDKKKKK....",
    ".KKKMMMMMYYPPPPMGGGBDKKDDDDDDDDDDKKKKK...",
    "..KKKMMMKMPPPPPMGGGGGKKKKDDDDDDDDDKKKK...",
    "...KKKKKKMMPPPMMDDGGGttKKKKKDDDDDDKKKKK..",
    "....KKKKKKMMMMMDDKKKKttttKKKKKKDDDDKKKKK.",
    "...KKKKKKDDMMMDDKKKKttttttttKKKKKKDDKKKK.",
    "...KKKKKKKKKKKKKKKKKttttttttttKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKtttttttttttDDDDKKKKK..",
    "...KKKKKKKtttKKKKttDDDDDttttttttttKKHKK..",
    "...KKKKKKtttttKttttttttttttttttttttttKK..",
    "...KKKKKtttttttttttttttttttttttttttttKK..",
    "...KKKKHtttttttHttKKKttKKKtttKKKtttttKK..",
    "....KKKHtttttttHttKKKKKKKKtttKKKKKtttKK..",
    "....KKKHHtttttHHttttKKKKtttttttKKKtttKK..",
    "....KKKKHHtttHHtPPPPPtttttttttttPPPtKKK..",
    ".....KKKKHHHHHttPPPPPtttttttttttPPPtKK...",
    ".....KKKKKHHHHtttttttttttttttttttttKKK...",
    "......KKKKKKKHHttttttttttEEEEtttttKKK....",
    ".......KKKKKKKHHtttttttttttttttttKKKK....",
    "......KKKKDKKKKKHtttttttttttttttCCCKKKK..",
    ".....KKKDDDgKKKKKHHtttttttttttCCCCDDKKKK.",
    ".....KKDDDfhhhKKKKKKKHtttttgCCCCCgDDDDKKK",
    "....KKKDffghhhhhhhKKKKKCCCgCCCCCCgDDDDDKK",
    "....KKDDffhhhhhhhhhiiiCCCCCCCCCCggDDDDDKK",
    "....KKDffghhhhhhhhhhiiiCCCCCCCCggffDDDDKK",
    "....KKDfrrrhhhhhhhhhhiiCCCCCCCgggffDDDDKK",
    "...KKKDfppphhhppphhhhiiiCCCCCggggfffDDDKK",
    "...KKDfMpppMhuuupphhhhiiiCCCgggggfffDDDKK",
    "...KKDfgppphuuuuuppJJJJJJJJJJJJJJJJfDDDKK",
    "..KKKDfghMhMpuuupppMYYYYYYYYYYYYYGJfDDDKK",
    "..KKDDgghhhMpppppppMYYYYYYYYYYYYYGJfDDDKK",
    "..KKDfghhhhMMpppppMMEEEEEEEEEEEEEEJfDDKKK",
    "..KKDgghhhhhMMpppMMEEEEEEEEEEEEEEEJfDDKK.",
    ".KKKDghhhhhhhMMMMMGGGGGGGGGGGGGGGGJDDDKKK",
    ".KKDffhhhhhhggMMMJJJJJJJJJJJJJJJJJJDDDDKK",
    ".KKDffffgggrrrgggggffffffffffffffffDDDDKK",
    ".KKKDDfffggpppgggffffffDDDfffffffffDDDDKK",
    "..KKKKDDffMpppMffffffDDDDDDDDffffffDDDKKK",
    "...KKKKKDDDpppffffDDDDgggggDDDDDDffDDDKK.",
    ".....KKKKDDDMfffDDDggggggggggggggfDDDDKK.",
    ".......KKKDfDDDfffffffffffffffffffDKKKKK.",
    "........KKKDDDDDDDDDDDDDDDDDDDDDDDKKKKK..",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const bowl = { x: 25, y: 31, rows: [
    "...........KKKKKKK...........",
    "......KKKKKBBBBBBBKKKKK......",
    "....KKBBBBVVVVVVVVVBBBBKK....",
    "..KKBBVVVVUUUUUUUUUVVVVBBKK..",
    ".KKBVVUUUUUUUUUUUUUUUUUVVBKK.",
    ".KBVVUUUUUUUUUUUUUUUUUUUVVBK.",
    "KKKBVVUUUUUUUUUUUUUUUUUVVBKKK",
    ".KKKBBVVVVUUUUUUUUUVVVVBBKKK.",
    ".KKKKKBBBBVVVVVVVVVBBBBKKKKK.",
    "..KKKKKKKKKBBBBBBBKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKK......",
    "...........KKKKKKK..........."
  ] };

  const whisk = { x: 38, y: 19, rows: [
    "..........KKKK..",
    ".........KHTTHK.",
    ".......KKKHTTHK.",
    ".....KKtttssTHK.",
    "....KtttttttsHK.",
    "...KtttttttttsK.",
    "...KtttttttttsHK",
    "...KtttttttttsHK",
    "...KHtttttttsHHK",
    "....KHHtttssHHK.",
    "....KJHHHHHHHK..",
    "...KJIHIHHHHK...",
    "...KJIHIOIJK....",
    "..KJIHIOIIJK....",
    "..KIIHIOIIJK....",
    ".KJIIHIOIJK.....",
    ".KIIHIOIIJK.....",
    "KJJJHIOIIJK.....",
    ".KKKKJJJJJK.....",
    ".....KKKKK......"
  ] };

  const rim = { x: 11, y: 35, rows: [
    "...............KK.......................KK...",
    "..............KKKKK...................KKKKK..",
    "..............KKKKKKK...............KKKKKKK..",
    ".KKKKKKK.......KKKKKKKKKKKKKKKKKKKKKDDDDKK...",
    "KiiiiiSSKK.....KKDDDDKKKKKKKKDDDDDDDDDtttK...",
    "KiiiiiiiSSKKKKKtttssADDDDDDDDDDDDDDDDtttttK..",
    "KiiiiiiiiiiSStttttttsADDDDDDDDDDDDDDtttttttK.",
    "KiiiiiiiiiiiiSSttttttsGGGDDDDDDDDDDHtttttttHK",
    "KSSiiiiiiiiiiiiSSttttsHDDGGGTTTTTTTHtttttttHK",
    "KSSSSiiiiiiiiiiSSttttsHDDDDDDDDDDDDHHtttttHHK",
    ".KKSSSSSiiiiiiiSStttsHHDDDDDDDDDDDDDHHtttHHK.",
    "...KKSSSSSiiiiiSStssHHDDDDDDDDDDDDDKKHHHHHK..",
    ".....KKKSSSSSSSSSHHHHKKDDDDDDDDDDKKKKKHHHK...",
    "........KKSSSSSSSHHKKKKKKKKDDDDKKKKKK.KKK....",
    "..........KKKKKKKKK..KBBBBBBBBBBBBBK.........",
    "......................KKKKKKKKKKKKK..........",
    ".......................KKKKKKKKKK............"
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
    const t = frame % 36;
    const a = t * Math.PI / 6;
    paint(master);
    paint(bowl);
    tilt(whisk, 47, 26, .49 * Math.sin(a), 0, Math.round(Math.cos(a)));
    for (let i = 0; i < 4; i++) {
      const k = (t + 3 * i) % 12;
      const x = 32 + i * 4 + Math.round(Math.sin(a));
      disk(x, 37 - Math.round(3 * Math.sin(k * Math.PI / 12)), k < 6 ? 2 : 1, "L");
      dot(x, 36 - Math.round(3 * Math.sin(k * Math.PI / 12)), "F");
    }
    paint(rim);
    return canvas;
  };
})();
return teamaster_16bit;
},
function(){
const rockshark_16bit = (() => {
  // 岩礁のサメ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f"
  };

  const rock = { x: 9, y: 0, rows: [
    ".....................K..........................",
    "....................KDK.........................",
    "...................KDDDK........................",
    "................K..KDDDK........................",
    "...............KDKKDDBDDK.......................",
    "..............KDDDKDBSDDK.......................",
    "..............KDDDDDBSBDDK......................",
    ".............KDDBDDBASBDDK......................",
    "............KDDBBBBAASBBDDK.....................",
    "...........KDDDBBSAASSBBDDK.....................",
    "...........KDDBSSAAASSBBDDDK....................",
    "..........KDDDSSAAASSSSBBDDK....................",
    "..........KDDBSAAAASSSSBBDDK....................",
    "...........KDBSSAASSSSSBBBDDK...................",
    "...........KDBBSSASSSSSBBBDDK...................",
    "............KDBSSSSSSSSBBBDDDKKKK...............",
    "............KDBSSSSSSSSBBDDDDDDDDKK.............",
    "...........KDDBSSSSSSSBBBBBDDDDDDDDK............",
    ".........KKDDBSSSSSSBBBBBBBBBBBBDDDDK...........",
    "........KDDBSSSSSSSSSBBBBBBBBBBBBBBDDKK.........",
    ".......KDDBSSSSDDSSSSSSDDDBBBBBBBBBBBDDK........",
    "......KDDBSSSSSDDDSSSSSSDDDDDDBBBBBBBBDDK.......",
    ".....KDBBSSSSSSSDDSSSBBBBDDDDDDDDBBBBBBDDK......",
    "...KKDBBSSSSSSSSDDDBBBBBBDGGGDDDDDBBBBBBBDKK....",
    "..KDDBSSSSSSSSSBBDDBBBBBBBDGGGKKGDBBBBBDDBDDKK..",
    ".KDBBSSSSSSSSBBBBDDDBBBBBBBDGGKKGDDBBBBDDBBBDDK.",
    "KDBBSSSSSSSSSBBBBDDDBBBBBBBBGGKKGGDBBBBBBBBBBDDK",
    ".KDBBSSSSSSSBBDBDDDBBBBBBBBBDGGGGGDDBBBBBKKKKKKK",
    "..KDBBBSSSSSBDDDDDBBBBBBBBBBBDDKKKKKKKKKWWWWWKK.",
    "...KDBBBBSSBDDDDDBBBBBBBBKKKKWWKKWWWWWKKKWWWWKK.",
    "....KDBCCBBDDDDDBDDBBBBBBKWWWWWKKWWWWWKKKWWWKK..",
    ".....KDBCCDDDDBBBDDDBBBBBKKWWWWKKKWWWKKKMMWWMK..",
    "......KDBBDDDBBBBBDDDBCCCKKKWWMMMMWWWMMMMMWMK...",
    ".......KKDDDBBBBBBDDCCCCCMMMWWMMMMMWMMMMMMMK....",
    ".......KDDBBBBBBDDCCCCCCCKMMMWMMMMMWMMMMMKK.....",
    "......KDDBBBDDDDCCCCCCCCCKKMMMMMMMMMMMMMKK......",
    ".....KDDDDDDDDDDCCCCCCCCCKKKMMMMMMMMMMMKK.......",
    "....KDDDDDKKKDDDDCCCCCCCCDKKKMMMMMMMMKK.........",
    ".....KKKKK...KDDDDDCCDDDDDDDKKKKKKKKK...........",
    "..............KKKKDDDDDDDDDDDDKKKKK.............",
    "..................KKKKKKKKDDDDDKK...............",
    "..........................KKKKK................."
  ] };

  const tail = { x: 0, y: 13, rows: [
    ".K..................",
    "KDKK................",
    "KDDDKK..............",
    "KDDDDDK.............",
    ".KDSDDDKK...........",
    ".KDSSSDDDKK.........",
    ".KDDSSSSDDDK........",
    ".KDDSSSSSDDDK.......",
    "..KDDSSSSSDDDK......",
    "..KDDSSSSSSDDDK.....",
    "..KDDDSSSBSSSDDK....",
    "...KDDDSSSBBSSDDK...",
    "....KDDDDSSBBBSDDK..",
    ".....KKDDDSBBBBSDDK.",
    ".......KDSSSBBBSDDK.",
    "......KDDSSBBBBBDDDK",
    ".....KDDSSBBBBBBDDDK",
    ".....KDSSBBBBBBDDDDK",
    "....KDSSSBBBBDDDDDK.",
    "...KDDSSBBBDDDDDKK..",
    "..KDDSSBBDDDDDKK....",
    "..KDSSBDDDDDKK......",
    ".KDDDDDDDDKK........",
    "KDDDDDDDKK..........",
    ".KKKKKKK............"
  ] };

  const jaw = { x: 32, y: 30, rows: [
    "................K....K.",
    "........K......KWK.KKDK",
    ".......KWK.....KWKKDDDK",
    ".KKKKKKKWWKKKKKWWWDCCK.",
    "KDDDDDDDWWWDDDDWWWCCDK.",
    "KDDDDDDWWWWDDDWWWWCCDK.",
    ".KCCCCCWWWWWCCCCCCCDK..",
    ".KDCCCCCCCCCCCCCCCDDK..",
    ".KDCCCCCCCCCCCCCDDKK...",
    "..KDDDCCCCCCDDDDKK.....",
    "..KDDDDDDDDDDDKK.......",
    "...KKKKKKKKKKK........."
  ] };

  const chip = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KSSSK..",
    ".KAAASSK.",
    "KDAAASSDK",
    "KDAAASSDK",
    "KDDSSSDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const open = Math.max(0, Math.sin((t - 4) * Math.PI / 30));
    tilt(tail, 16, 27, .3 * Math.sin(a * 2));
    paint(rock);
    tilt(jaw, 34, 35, -.24 + .53 * open);
    for (const start of [14, 21]) {
      const k = t - start;
      if (k >= 0 && k < 13) tilt(chip, 0, 0, k * .32, 45 + Math.round(.86 * k), 34 + Math.round(k * k * .12));
    }
    return canvas;
  };
})();
return rockshark_16bit;
},
function(){
const crane_16bit = (() => {
  // 丹頂の舞　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    R: "#f43c49", H: "#733828", I: "#ffdf9e"
  };

  const crane = { x: -2, y: 17, rows: [
    "....................KKKKKKKKKKKK............",
    "................KKKKKKKKKKKKKKKKKKKK........",
    "..............KKKKKKKAAAAAAASSSKKKKKKK......",
    ".............KKKKAAAAAAAAAAAAAAASSSKKKK.....",
    "............KKKAAACCCCCCCCCAWWWWWASSSKKK....",
    "...........KKKAACCCCCCCCCWWWWWWWWWWWSSKKK...",
    "..........KKKAACCCCWWWWWWWWWWWWWWWWWWWSKKK..",
    "..........KKAAACCCCWWWWWWWWWWWWWWWWWWWWSKKK.",
    "..........KKAAACCCCCCWWWWWWWWWWWWWWWWWWWSKK.",
    ".........KKKAAAACCCCCWWWWWWWWWWWWWWWWWWWSKKK",
    ".......KKKKBAAAAAACCWWWWWWWWWWWWWWWWWWWWWBKK",
    ".....KKKKKDBAAAAAAAAWWWWWWWWWWWWWWWWWWWWWBKK",
    "....KKKKDDDBSAAAAAAAWWWWWWWWWWWWWWWWWWWWWBKK",
    "....KKDDDDDDBSAAAAAAAWWWWWWWWWWWWWWWWWWWBKKK",
    "...KKKDDDDDDBBSAAAAAAWWWWWWWWWWWWWWWWWWWBKK.",
    "...KKDDDDDDDDBBSSAAAAAWWWWWWWWWWWWWWWWWBKKK.",
    "..KKKDDDDDDDDDBBSSSSSAAWWWWWWWWWWWWWWWBKKK..",
    "..KKDDDDDDDDDDDBBBSSSSSSSWWWWWWWWWWWBBKKK...",
    ".KKKDDDDDDDDDDDDDBBBBBSSSSSSWWWWWBBBKKKK....",
    ".KKDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBDDDKKK....",
    "KKKDDDDDDDKDDDDDDDKKKKKBBBBBBBKKKKKDDDKK....",
    "KKDDDKKKKKKDDDDDKKKKKKKKKDDKKKKKKKKKDDKKK...",
    "KKKKKKKKKKDDDKKKKKK...KKKDDKKKK...KKDDDKK...",
    ".KKKKK.KKDDKKKKKK......KKDDKK....KKKKDDKK...",
    ".......KKKKKKK........KKKDDKK..KKKKDDDDKK...",
    "........KKKK..........KKDDDKKKKKKKDDDDKKK...",
    "......................KKDDKKKKKKDDDDKKKK....",
    "......................KKDDBBKKDDDDDKKKK.....",
    "......................KKDDKKBBBDDKKKK.......",
    "......................KKDDKKKDDKKKKK........",
    "......................KKDDKKKKKKKK..........",
    "......................KKDDKKKKKK............",
    "......................KKDDKKKKKKKKKK........",
    "......................KKDDDDDDKKKKKKK.......",
    "......................KKDDDDDDDDDDDKK.......",
    "......................KKDDKKKDDDDDDKK.......",
    "......................KKKKKKKKKKKKKKK.......",
    ".......................KKKK.KKKKKKKK........"
  ] };

  const neck = { x: 25, y: 0, rows: [
    ".........KKKK...................",
    ".......KKRRREKKK................",
    "......KRRRRRRREEK...............",
    ".....KRRRRRRRRREWK..............",
    ".....KERRRRRRREEEWK.............",
    "....KDWEERRREEKKWWWK............",
    "....KWWEEEEEEKWWKWWWK...........",
    "...KDWWWWWEEEKWWKHHHKKKK........",
    "...KDWWWWWWWWKHHKHIIIHHHKKKK....",
    "...KDDWWWWWWWWKKWHHHHIIIIHHHKKK.",
    "....KDDWWWWWWWWWWHHHHHHHHIIIHHHK",
    "....KDDDWWWWWWWWWHHHHHHHKKKKKKK.",
    ".....KDDDDWWWWWDDKKKKKKK........",
    "......KDDDDDDDDDK...............",
    ".......KKKDDDKKK................",
    "........KKCCCKKK................",
    "........KKCCCKKK................",
    ".........KKCCKKKK...............",
    ".........KKCCDKKK...............",
    ".........KKCCCKKK...............",
    "........KKCCCCDKKK..............",
    "........KKCCCCDKKK..............",
    "........KKCCCDDKKK..............",
    ".......KKKCCCDKKKK..............",
    ".......KKCCCDDKKK...............",
    "......KKKCCCDDKKK...............",
    ".....KKCCCCDDDKKK...............",
    "....KKCCCCCDDKKKK...............",
    "..KKCCCCCCDDDKKK................",
    ".KCCCCCCCDDDKKKK................",
    "KCCCCCCCCDDKKKK.................",
    ".KKCCCCCDDKKKK..................",
    "...KKCCKDKKKK...................",
    ".....KKKKKKK....................",
    ".......KKKK.....................",
    ".........K......................"
  ] };

  const far = { x: 29, y: 1, rows: [
    "....................KK..",
    "..................KKKKK.",
    "................KKKKKKK.",
    "..............KKKKKKKK..",
    "............KKKKKKKKKK..",
    "..........KKKKKKKKKKKK..",
    ".........KKKKKKKKKKKK...",
    "........KKKKKKKSKKKKK.K.",
    ".......KKKKKKSSSKKKKKKKK",
    ".......KKKKKSSSKKKKKKKKK",
    "......KKKKKSCSSKKKKKKKK.",
    ".....KKKKSCCSSKKKKKKKKK.",
    "....KKKKSCCCSSKSSSKKKK..",
    "...KKKKSCCCSSSSSSKKKKK..",
    "..KKKSCCCCCSSSCCSKKKK...",
    "..KKSCCCCCSSCCCSKKKKK...",
    ".KKKSCCCCCCCCCSKKKKK....",
    "KKKKCCCCCCCCCSSKKKK.....",
    "KKKSCCCCCCCCCSKKKK......",
    "KKKCCCCCCCCCSKKKK.......",
    "KKKCCCCCCCCSKKKK........",
    "KKCCCCCCCCSKKKK.........",
    "KKCCCCSSSKKKKK..........",
    "KKSSSSSSKKKKK...........",
    "KKSSSSSKKKKK............",
    "KKSSSKKKK...............",
    ".KKKK..................."
  ] };

  const wing = { x: -2, y: -1, rows: [
    "....K............................",
    "...KKKK..........................",
    "...KKKKKK........................",
    "...KKKKKKKK......................",
    "...KKKKKKKKK.....................",
    "...KKKKKKKKKK....................",
    "....KKKKKKKKKKK..................",
    ".K..KKKKKKKKKKKK.................",
    "KKKKKKKKKSKKKKKKK................",
    "KKKKKKKKKSSSKKKKKKK..............",
    "KKKKKKKKKKSSSSKKKKKK.............",
    ".KKKKKKKKKSSCSSSKKKKK............",
    ".KKKKKKKKKSSSCCSSSKKKKK..........",
    ".KKKKKKKKKSSSCCCCSSSKKKK.........",
    ".KKKKKKSKKKSSSCCCCCSSSKKK........",
    "..KKKKKKSSKSSSCCCCCCCSSKKK.......",
    "..KKKKKKSSCSSSSCCCCWCCSSKK.......",
    "..KKKKKKKSSCCSSCCCCCWCCSKKK......",
    "...KKKKKKKSSCCCSCCCCWWCSSKK......",
    "..KKKKKSSKKSSCCWCCCCCWWCSKKK.....",
    ".KKKKKKKSSSSSSCCWWCCCWWWCSKK.....",
    "..KKKKKKKSSSSSSCCWWCCCWWWSSKK....",
    "...KKKKKKKSSCCSSCCWWWCWWWCSKK....",
    "....KKKKKKKSSCCCCCWWWWWWWWCSKK...",
    ".....KKKKKKKKSCCCCCWWWWWWWWSSK...",
    "......KKKKSSSKSCCWWCWWWWWWWWSKK..",
    ".......KKKKSSSSSSCWWWWWWWWWWWSK..",
    "........KKKKKSSCCSCCWWWWWWWWWWKK.",
    ".........KKKKKKSCCCCCWWWWWWWWCSK.",
    "............KKKKKSCCCCCWWWWWWSKKK",
    "...........KKKKKKKKCCCCCWWWWSKKK.",
    "..........KKKKKKSSSSSCCCCCWSSKK..",
    "...........KKKKKKKKSSSSCSSSSKK...",
    "..............KKKKKKKKKKSSSKK....",
    "..................KKKKKKKKK......",
    ".......................KKK......."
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
    const spread = (1 + Math.cos(t * Math.PI / 30)) / 2;
    function fold(part, cx, cy, angle) {
      const scale = .56 + .44 * spread;
      const x = Math.round(cx + (part.x - cx) * scale);
      const y = Math.round(cy + (part.y - cy) * scale);
      const rows = [];
      for (let j = 0; j < Math.floor(part.rows.length * scale); j++) {
        const row = part.rows[Math.floor(j / scale)];
        let line = "";
        for (let i = 0; i < Math.floor(row.length * scale); i++) line += row[Math.floor(i / scale)];
        rows.push(line);
      }
      tilt({x, y, rows}, cx, cy, angle * (1 - spread));
    }
    fold(far, 31, 25, .77);
    paint(crane);
    fold(wing, 24, 28, -.95);
    tilt(neck, 32, 30, -.28 * spread + .06);
    return canvas;
  };
})();
return crane_16bit;
},
function(){
const sandals_16bit = (() => {
  // 天狗の一本歯下駄　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e"
  };

  const back = { x: 7, y: 2, rows: [
    ".........................KKK....................",
    "........................KGGGK...................",
    ".......................KYYYGGK..................",
    "......................KHYYYGGHK.................",
    "......................KHYYYGGHK.................",
    "......................KHHGGGHHMK................",
    ".....................KRRHHHHHRMMKKKKKKKKKK......",
    "....................KRRRRHHHRRRMMHHHHHHHHHK.....",
    "...................KRRRRRRMMMRRRRMMTTTTTTTHK....",
    "..................KRRRMRRMMMMMRRRRMMTTTTTTTK....",
    ".................KRRRMMRRMMTTMMMRRRMMTTTTTTTK...",
    "...............KKRRRMMRRRMMTTTMMMRRRMMTTTTTTHK..",
    "............KKKHRRRMMMRRMMMTTTTTMMRRRMMTTTTTTHK.",
    ".........KKKHHHRRRMMMMRRMMIIITTTTMMRRRMMTTTTTTK.",
    "......KKKHHTTTRRRMMMMRRRMMIIITTTTTMMRRMMTTTTJJHK",
    "...KKKHHTTTTTRRRMMMMMRRMMMITTTTTTTTMMMMMTTJJJHK.",
    ".KKHTTTTTTTTTRRMMMMIMRRMMTTTTTTTTTTTMMMMJJJJHHK.",
    "KHTTTTTTTTTTTMMMMMIIRRRMMTTTTTTTTTTTJJJJJJJHHK..",
    "KHTTTTTTTTTIIMMMMITMRRMMTTTTTTTTTTJJJJJJJJHHHK..",
    "KHTTTTTTIIIIIIITTTTMRRMMTTTTTTTJJJJJJJJJJHHHK...",
    "KHJTTTIIIIIITTTTTTMRRRMMTTTJJJJJJJJJJJJHHHHHK...",
    "KHHTTTIIITTTTTTTTTMRRMMTJJJJJJJJJJJHHHHHHHHK....",
    ".KHTTTTTTTTTTTTTTTMRRMMJJJJJJJJJHHHHHHHHHKK.....",
    ".KHJJTTTTTTTTTTTTJMMMMJJJJJJJHHHHHHHHKKKK.......",
    ".KHJJJJJJTTTTJJJJJMMMMJJJHHHHHHHHKKKK...........",
    ".KHJJJJJJJJJJJJJJJJJJJHHHHHHHHHKK...............",
    ".KHHHHJJJJJJJJJJJJJHHHHHHHJJJJJK................",
    ".KHHHHHHHHHJJJJHHHHHHHHJJJJJJJJK................",
    "..KKKHHHHHHHHHHHHHHOOOJJJJJJJJJK................",
    ".....KKKKKKHHHHHOOOOOOJJJJJJJJJHK...............",
    "...........KKKKHOOOOOOJJJJJJJJJHK...............",
    "..............KHOOOOOOJJJJJJJHHHK...............",
    "..............KHHHOOOOJJJJJHHHKK................",
    "...............KHHHHOOJJHHHHKK..................",
    "................KKHHHHHHHKKK....................",
    "..................KKHHHKK.......................",
    "....................KKK........................."
  ] };

  const front = { x: -1, y: 17, rows: [
    "..........................KKK....................",
    ".........................KGGGK...................",
    "........................KYYYGGK..................",
    ".......................KHYYYGGHK.................",
    ".......................KHYYYGGHMK................",
    ".......................KHHGGGHHMMK...............",
    "......................KRRHHHHHPRMMKKKKKKKKKK.....",
    ".....................KRRRRHHHRRPRMMHHHHHHHHHK....",
    "...................KKRRRRPRRMRRRPRRMMTTTTTTJHK...",
    "..................KMRRRRRPRRMMRRRPRRMMTTTTTTJK...",
    ".................KMRRRRRPRRRMMMRRRPRRMMTTTTTTHK..",
    "................KMRRRRRMPRRMMMMMMRRPRRMMTTTTTJK..",
    ".............KKKMRRRRRMMPRRMMTTMMMRRPRRMMTTTTTHK.",
    "..........KKKHHMRRRRRMMRPRRMMIIIIMMRRPRRMMTTTTTK.",
    "......KKKKHTTTMRRRRRMMMPRRRMMIIIITMMRRRRMMTTTJJHK",
    "...KKKHHTTTTTMRRRRRMMMMPRRMMITTTJJJMMRRRMMJJJJHK.",
    ".KKHTTTTTTTTTMRRRRMMMIRPRRMMTJJJTTTTMMMMMMJJJHHK.",
    "KHTTTTTTTTTTTMRRRMMMIMPRRRMMJTTTTTTTTMMMMMJJJHK..",
    "KHTTTTTTTIIIIMMMMMMTTMPRRMMTTTTTTTJJJJJJJJJJHHK..",
    "KHTTTTTIIIIIIMMMMMTJJMRRRMMTTTTJJJJJJJJJJJJHHK...",
    "KHJTTTTIIITTTTTTJJJTMRRRRMMJJJJJJJJJJJJJJHHHHK...",
    "KHHTTTTTTTTTTTJJTTTTMRRRRMJJJJJJJJJJJHHHHHHHK....",
    ".KHTTTTTTTTTTTTTTTTJMRRRMMJJJJJJJJHHHHHHHHKK.....",
    ".KHJJJJJTTTTTTTJJJJJMRRRMMJJJJHHHHHHHHKKKK.......",
    ".KHJJJJJJJJJJJJJJJJJMMMMMJJHHHHHHHKKKK...........",
    ".KHHHJJJJJJJJJJJJJJJMMMMMHHHHHHKKK...............",
    ".KHHHHHHHJJJJJJJJJJJHHHHHHHJJHK..................",
    "..KKHHHHHHHHHJJJHHHHHHHHJJJJJHK..................",
    "....KKKKHHHHHHHHHHHHOOJJJJJJJJK..................",
    "........KKKKHHHHOOOOOOHJJJJJJJHK.................",
    "............KKKHOOOOOOHJJJJJJJHK.................",
    "..............KHOOOOOOHJJJJJJHHK.................",
    "..............KHHHOOOOHJJJJHHHK..................",
    "...............KKHHHOOHJJHHHKK...................",
    ".................KKHHHHHHHKK.....................",
    "...................KKHHHKK.......................",
    ".....................KKK........................."
  ] };

  const maple = { x: -1, y: -3, rows: [
    ".......K........",
    "......KEK.......",
    "......KEK....K..",
    "..K...KEEK..KEK.",
    ".KEKKKEEEKKKEEK.",
    "..KEEKEEEEEEEK..",
    "..KEEEEEEEEEEK..",
    "...KEEPEEEEEEK..",
    ".KKKEEEPEEEEK...",
    "KEEEEEEPEEEEEKK.",
    "KEEEEEEEPEEEEEEK",
    ".KEEEEEEPEEEEKK.",
    ".KEEEEEOEEKKK...",
    "..KKKKKOKK......",
    ".....KOK........",
    ".....KOK........",
    "......K........."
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
    const hop = Math.max(0, Math.sin(a));
    paint(back);
    tilt(front, 22, 48, -.16 * hop, 0, -Math.round(7 * hop));
    const x = 11 + Math.round(6 * Math.sin(a));
    tilt(maple, 6, 6, a, x - 6, Math.round(4 + 6 * Math.cos(a)));
    return canvas;
  };
})();
return sandals_16bit;
},
function(){
const roastcorn_16bit = (() => {
  // 屋台の焼きとうもろこし　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const corn = { x: -1, y: 0, rows: [
    "...........................KKKKK...KKKKK............",
    "..........................KYYYGGK.KYYYGGKKKKK.......",
    ".........................KGFFYGGGKGFFYGGYYYGGK......",
    ".........................KGFFYGGGJGFFYGGYYYGGGK.....",
    ".......................KKKGGGGGGGJGGGGGGYYYGGGK.....",
    "......................KYYYJGGGGYYYJGGGGGGGGGGGKKK...",
    ".....................KGFFYJJJJGFFYJJYYYJGGGGYYYGGK..",
    ".....................KGFFYGJJJGFFYGGYYYJJJJGYYYGGGK.",
    "...................KKKGGGGGGGJGGGGGGYYYGJJJGYYYGGGK.",
    "..................KYYYJGGGGYYYJGGGGGGGGGGGJGGGGGGGK.",
    ".................KGFFYJJJJGFFYJJYYYJGGGGYYYJGGGGGJK.",
    ".................KGFFYGJJJGFFYGGYYYJJJJGYYYJJGGGTTK.",
    "...............KKKGGGGGGGJGGGGGGYYYGJJJGYYYGTGGGTTTK",
    "..............KYYYJGGGGYYYJGGGGGGGGGGGJGGGGGTGGGTTTK",
    ".............KGFFYJJJJGFFYJJYYYJGGGGYYYJGGGGTTTTTTTK",
    ".............KGFFYGJJJGFFYGGYYYJJJJGYYYJJGGGJTTTTTJK",
    "...........KKKGGGGGGGJGGGGGGYYYGJJJGYYYGTGGGJJJJJJJK",
    "..........KYYYJGGGGYYYJGGGGGGGGGGGJGGGGGTGGGTJJJJJK.",
    "...K.....KGFFYJJJJGFFYJJYYYJGGGGYYYJGGGGTTTTTTTJJK..",
    "..KVK....KGFFYGJJJGFFYGGYYYJJJJGYYYJJGGGJTTTTGGGTTK.",
    "..KVVKK..KGGGGGGGJGGVGGGYYYGJJJGYYYGTGGGJJJJTGGGTTTK",
    "..KVVVVK.KJGGGGYYYJGVGGGGGGGGGJGGGGGTGGGTJJJTGGGTTTK",
    "..KVNVVVKKJJJJGFFYJVVYYJGGGGYYYJGGGGTTTTTTTJTTTTTTTK",
    "..KVNNVVVKKJJJGFFYGVVVYJJJJGYYYJJGGGJTTTTGGGJTTTTTJK",
    "..KVNNVVVVVKJJGGGGGVNVYGJJJGYYYGTGGGJJJJTGGGJJJJJJJK",
    "..KVNNNVVVVVYYJGGGVVNVGGGGJGGGGGTGGGTJJJTGGGTJJJJJK.",
    "..KVNNNVVVVVVYJJYYVNNVGGYYYJGGGGTTTTTTTJTTTTTTTKKK..",
    "..KVNNNNVVVVVYGGYVVNNVJGYYYJJGGGJTTTTGGGJTTTTTJK....",
    ".KVVNULNVVVVVGGGVVNNNVJGYYYGTGGGJJJJTGGGJJJJJJJK....",
    ".KVNNULNNVVVVVGGVVNNNVVGGGGGTGGGTJJJTGGGTJJJJJK.....",
    ".KVNNNULNVVVVVYVVNNNNVVJGGGGTTTTTTTJTTTTTTTKKK......",
    ".KVNNNULNNVVVVVVVNNNVVVJJGGGJTTTTGGGJTTTTTJK........",
    ".KVNNNUULNVVVVVVNNUNVVVGTGGGJJJJTGGGJJJJJJJK........",
    ".KVNNNUULUNVVVVVNUUNVVGGTGGGTJJJVVGGTJJJJJK.........",
    ".KVNNNNUULNVVVVNNUNNVGGGTTTTVVNNVTTTTTTKKK..........",
    ".KVNNNNUULUVVVNNUUNNVGGGVVVNNNNVJTTTTTJK............",
    "..KVNNNUUUUVVNNUUNNNVVVVNNNNNNVVJJJJJJJK............",
    "..KVNNNUUUUUNNUUUNNVVVNNNNNNNVVGTJJJJJK.............",
    "...KVNNNUUUUNNUUUNVNNNLLLNNVVVTTTTTKKK..............",
    "....KVNNUUUUUUUUNNNNLLLLLNVVVTTTTTJK................",
    "....KVVNUUUUUUUUNLLLLLLNNVVVJJJJJJJK................",
    ".....KVNNNUUUUULLLLLLVVVVVVVKJJJJJK.................",
    ".....KVVNNNNNUULLLVVVVVVVVVK.KKKKK..................",
    "....KHOVVVVVVVVVVVVVVVVVVVK.........................",
    "...KHOIOOOHHHKKKKKKKKKKKKK..........................",
    "..KHOIOOOHHHK.......................................",
    ".KHOIOOOHHHK........................................",
    "KHOIOOOHHHK.........................................",
    "KHOOOOHHHK..........................................",
    "KHOOOHHHK...........................................",
    "KHHHHHHK............................................",
    "KHHHHHK.............................................",
    ".KKKKK.............................................."
  ] };

  const charcoal = { x: 15, y: 7, rows: [
    "........................OJO..",
    ".......................OHHHO.",
    "......................OJHHHJO",
    ".......................OJJJO.",
    "........................OJO..",
    ".................OJO.........",
    "................OHHHO........",
    "...............OJHHHJO.......",
    "........OJO.....OJJJO........",
    ".......OHHHO.....OJO..OJO....",
    "......OJHHHJO........OHHHO...",
    ".......OJJJO........OJHHHJO..",
    "........OJO..........OJJJO...",
    "......................OJOJO..",
    ".......................OHHHO.",
    "..OJO.................OJHHHJO",
    ".OHHHO.........OJO.....OJJJO.",
    "OJHHHJO.......OHHHO.....OJO..",
    ".OJJJO.......OJHHHJO.........",
    "..OJO.OJO.....OJJJO..........",
    ".....OHHHO.....OJO...........",
    "....OJHHHJO..................",
    ".....OJJJOOJO................",
    "......OJOOHHHO...............",
    "........OJHHHJO..............",
    ".........OJJJO...............",
    "..........OJO................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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
    const k = (t + 17) % 60;
    const turn = Math.min(1, Math.max(0, (k - 4) / 13), Math.max(0, (55 - k) / 10));
    // 穂の両端を保ち、粒と焼き色を串の軸に沿って回す。
    const roll = Math.round((turn - 1) * 4);
    const kernel = color => color && "JOGYFT".includes(color);
    corn.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = corn.x + i, y = corn.y + j;
        const depth = Math.max(0, 1 - ((x + y - 50) / 19) ** 2);
        const offset = Math.round(roll * depth);
        const sample = corn.rows[j - offset]?.[i - offset];
        const color = kernel(row[i]) && kernel(sample) && x - y > -16 ? sample : row[i];
        dot(x, y, color);
      }
    });
    charcoal.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = charcoal.x + i, y = charcoal.y + j;
        if (x + y < 30 + 36 * turn && kernel(corn.rows[y + roll - corn.y]?.[x + roll - corn.x])) {
          dot(x + roll, y + roll, row[i]);
        }
      }
    });
    if (k >= 15 && k < 48) {
      const length = Math.min(18, k - 14);
      for (let j = Math.max(0, k - 32); j <= length; j++) {
        const x = 25 + Math.round(j * .61 + Math.sin(j * .51));
        const y = j + 11;
        disk(x, y, 1, "H");
        dot(x, y, "O");
      }
    }
    return canvas;
  };
})();
return roastcorn_16bit;
},
function(){
const jetski_16bit = (() => {
  // 水上バイク　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", Q: "#0b5263", Z: "#10959a", d: "#64ceff",
    n: "#bcf4ff"
  };

  const hull = { x: 6, y: 4, rows: [
    ".....................KKKKKKKKKKK....................",
    "....................KDDAAAAADDDDK...................",
    "....................KDDDDDDDDDQDK...................",
    "....................KDDDDDDDDDQQQKK.................",
    ".....................KKKKKKKDDQdQQQKK...............",
    "...........................KDDQdddQQQKK.............",
    "............................KDQQddddQQQKK...........",
    "............................KDDQddnnddQQQK..........",
    "........KK.................KDDDQddnnndddQQK.........",
    ".....KKKDDKK...............KDDDQdddnnndddQQK........",
    "....KDDDDKKDKK.............KDDDQMMMdnnnddQQK........",
    "....KDDKKKKKKKKKK.......KKKKDDMMMRRRRMMMMdQQKKK.....",
    "....KDDKKKKKKKKKKKKKKKKKKKKKMMMRPPPPPPPRRROOOMMKKKK.",
    "...KDDDBKKKKKKKKKKKKKKKKKKMMMRPPPPPPPPPPPYYYGPRRRMMK",
    "...KDDBBKKKKKKKKKKKKKKKKKMMRPPPPPPPPPPPPPHGGGHRRMMK.",
    "...KDDBBKKKKKKKKKKKKKKKMMRRPPPPPPPPPRRRRRRGGGRRMMMK.",
    ".KKKDDBBKKKKKKKKKKKKKMMRRPPPPPPRRRRRRRRRRRRHRRMMMK..",
    "KMRRRRMMMMKKKKKKKKKMMRRPPPPPRRRRRRDDDRRRRRRRRRMMK...",
    "KMRRRRRRRRRRRRMMMMMRRPPPPRRRRRRDDDDDDRRRRRRRCCMMK...",
    ".KMRRRWWWWWRRRRRRCCCPPRRRRRRRDDDDDDRRRRRCCWWCMMK....",
    ".KMRRRWWWWWWWWWRRCCCCCRRRRDDDDDDRRRRCCCWWWWCMMMK....",
    ".KMRRRRRRRWWWWWRRRRCCCCCDDDDDDRRCCCCWWWWWWCMMMK.....",
    "..KMRRRRRRRRRRRRRRRRRCCCDDDRCCCCCWWWWWWWWCCMMK......",
    "..KMRRRRRRRRRRRRRRRRRDDDCCCCCCWWWWWWWWWCCCMMMK......",
    "...KCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCMMMK.......",
    "...KMCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCMMMK........",
    "...KMCCCCCCCCCCCWWWWWWWWWWWWWWWWCCCCCCCMMDK.........",
    "....KMCCCCCCCCCCCCCCCCWWWWWWCCCCCCCCCMMDDK..........",
    "....KMMMMMMMMCCCCCCCCCCCCCCCCCCCCCCMMMDKK...........",
    ".....KKDDDDDMMMMMMMMMMMMMMCCCCCCCMMMDDK.............",
    "......KDDDDDDDDDDDDDDDDDDDMMMMMMMMDDDK..............",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const jet = { x: -2, y: 15, rows: [
    "....QQQ............",
    "..QQnnnQQ..........",
    ".QnnWnnnnQ.........",
    "QnnWWWnnnnQ........",
    "QnWWWWWnnnQ........",
    "QnnWWWnnnnQ........",
    ".QnnWnnnnZQ........",
    "..QQnnnddddQ.......",
    "....QZddddddQ......",
    ".....QddddddQ......",
    ".....QZddddddQ.....",
    "......QddddddZQ....",
    "......QdddddddQ....",
    ".......QddddddZQ...",
    "........QZdddddZQ..",
    "........QZZddddZZQ.",
    ".........QZZZdddZQ.",
    "..........QZZZZdZZQ",
    "..........QZZZZZQQ.",
    "...........QZZQQ...",
    "............QQ....."
  ] };

  const wake = { x: 3, y: 29, rows: [
    "....WWW.nnnnnnn.................................",
    ".WWWWWWWWWnnnnnnnnnZZZZZZZZZZ...................",
    ".WWWWWWWWWnnnnnnnnnndddddZZZZZZZZZZZZ...........",
    "WWWWWWWWWWWnnnnnnnnnnddddddddddddZZZZZZZZ.......",
    ".WWWWWWWWWnnnnnnnnnnddddddddddddnnnnnnnZZZZQQ...",
    "dWWWWWWWWWnnnnnnnnnddddddddddnnnnnnnnnnnnnZZQQQ.",
    ".dddWWWdnnnnnnndddddWWWWWWWdddddnnnnnnnZZZZQQQQQ",
    "..QQdddddddddddddWWWWWWWWWWWWWdddZZZZZZZZQQQQQQ.",
    "....QQQQZZZZddddddddWWWWWWWZZZZZZZZZZQQQQQQQQ...",
    "........QQQQQQQQZZZZZZZZZZZZZQQQQQQQQQQQQ.......",
    ".................QQQQQQQQQQQQQQQ................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const jump = Math.max(0, Math.sin(a));
    const y = -Math.round(5 * jump);
    bend(jet, (j, v) => Math.sin(j / 3 + a * 6) + jump * (32 - v) * .25, y);
    tilt(hull, 19, 30, -.19 * jump, 0, y);
    paint(wake, Math.round(Math.sin(a * 3)), 0);
    for (let i = 0; i < 5; i++) {
      const k = (t + 3 * i) % 12;
      disk(14 - k, 29 + y - Math.round((10 + i * 2) * Math.sin(k * Math.PI / 12)), 1, "n");
    }
    return canvas;
  };
})();
return jetski_16bit;
},
function(){
const pomegranate_16bit = (() => {
  // はじけるザクロ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", T: "#ea9647", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const fruit = { x: -2, y: -2, rows: [
    ".........................................KKKKK.......",
    ".....................................KKKKKKKKKKK.....",
    ".........KKKKKKK.................KKKKKKKKKVVVKKKKK...",
    "........KKKKKKKKKKKKK.........KKKKKKKKVVVVVVVVVKKKKK.",
    "......KKKKVVVVVKKKKKKKKKKKK..KKKKKVVVVVVVVVVVUUUUKKKK",
    ".....KKKKVVNNNVVVVVVKKKKKKKKKKKVVVVVVUUUUUUUUUUUVVVKK",
    "....KKKVVNNNNNNNNNVVVKKTHHKKKKVVVUUUUUUUUUUUNNNVVVKKK",
    "..KKKKVVNNNNNNNNNNNVVVKTHHKKKVVVUUUUUUUUUNNNNNNVVKKK.",
    ".KKKKVVNNNNNNNNNNNNNVVVHTHKVVVVUUUUUUUNNNNNNNVVVKKK..",
    "KKKVVNNNNNNNNNNNNNNNNVVHTHVVVVUUUUUUNNNNNNVVVVVKKK...",
    "KKVVNNLLLLLLLLNNNNNNNNVVTVVVVUUUUNNNNNNUUVVVVVKKK....",
    "KKKVVVLLLLLLLLLLLLLLLNNVVVVVUUNNNNNNNUUUVVVVKKKK.....",
    ".KKKKVVVNNNNNLLLLLLLLNNNVVVUNNNNNNUUUUVVVVVKKKK......",
    "..KKKKKVVVNNNNNNNNNNNVVKHTHVNNNVVVVVVVVVVVKKK........",
    "....KKKKKVVVNNNNVVVKKKEEEEEEEEEVVVVVVVVVVKKK.........",
    "......KKKKKVVVKKKKEERRRRRRRRREEEEEEKKKKKKKK..........",
    "........KKKKKKKKRRRRRRRRRRRRRRRRREEEEKKKKK...........",
    "..........KKKKRRRRRRRRRRRRRRRRRRRRREEEEKKKK..........",
    ".........KKKRRRRRPPRRRRRRRRRRRRRRRRRREEEEKKK.........",
    "........KKKRRRRPPRRRRRRRRRRRRRRRRRRRRREEEEKKK........",
    ".......KKKRRRPPRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK.......",
    "......KKKRRRPPRPPPRRRRRRRRRRRRRRRRRRRRRREEEEKKK......",
    "......KKRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRREEEEKK......",
    ".....KKKRRRPPFFFFPPPPRRRRRRRRRRRRRRRRRRRREEEEKKK.....",
    ".....KKRRRRPPFFFFPPPPPRRRRRRRRRRRRRRRRRRRREEEEKK.....",
    "....KKKRRRRPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEEEKKK....",
    "....KKERRRRPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRREEEEKK....",
    "....KKRRRRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRREEEEKK....",
    "...KKKRRRRRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREEEKKK...",
    "...KKMRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEMKK...",
    "...KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRRREEEMKK...",
    "...KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRRREEEMKK...",
    "...KKMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRRREEEMKK...",
    "...KKMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRREEEEMKK...",
    "...KKKEERERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKKK...",
    "....KKMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK....",
    "....KKMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK....",
    "....KKKMEEEEMMRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKKK....",
    ".....KKMEEEEMMMRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMKK.....",
    ".....KKKMEEEEMMMRRRRRRRRRRRRRRRRRRRRRRREEEEEEKKK.....",
    "......KKMMEEEEMMMMRRRRRRRRRRRRRRRRRRRREEEEEEMKK......",
    "......KKKMMEEEEMMMMRRRRRRRRRRRRRRRRREEEEEEEMKKK......",
    ".......KKKMMEEEEEMMMRRRRRRRRRRRRRREEEEEEEEMKKK.......",
    "........KKKMMMEEEEMMEEERRRRRRREEEEEEEEEEMMKKK........",
    ".........KKKKMMMEEEEEEEEEEEEEEEEEEEEEEMMKKKK.........",
    "..........KKKKMMMMEEEEEEEEEEEEEEEEEEMMMKKKK..........",
    "............KKKKMMMMMMEEEEEEEEEMMMMMMKKKK............",
    ".............KKKKKKMMMMMMMMMMMMMMMKKKKKK.............",
    "...............KKKKKMMMMMMMMMMMMKKKKKK...............",
    "..................KKKMMMMMMMMMMMKKK..................",
    "...................KKMMMMMMMMMMKKK...................",
    "...................KKMMMMMKMMMMKK....................",
    "...................KKMMMKKKKMMKKK....................",
    "...................KKMKKKKKKKMKK.....................",
    "...................KKKKKK..KKKKK.....................",
    "....................KKK.....KKK......................"
  ] };

  const flesh = { x: 13, y: 12, rows: [
    "...........MM................",
    "..........MHHMM..............",
    ".........MHIIHHMMM...........",
    "........MHIIIIIHHHMM.........",
    ".......MHIRRRIIIIHHHMM.......",
    ".......MIPPPRRIIIIIHHHM......",
    "......MHMPFFRRMIRRRIIHHM.....",
    ".....MHIMPPPRRMPPPRRIIHM.....",
    "....MHIIMMRRRMMPFFRRMIIHM....",
    "...MHIRRRMMMMMMPPPRRMIIHHM...",
    "...MHPPPRRMMRRRMRRRMMIIIHM...",
    "..MHMPFFRRMPPPRRMMMMIIIIIHM..",
    "..MHMPPPRRMPFFRRMMMRRRIIIIHM.",
    "..MHMMRRRMMPPPRRMIPPPRRIIIHM.",
    "..MHIMMMMMMMRRRMMMPFFRRMIIIHM",
    ".MHIIIMRRRIMMMMMIMPPPRRMIIIHM",
    ".MHIIIPPPRRIMMRRRMMRRRMMIIIHM",
    ".MHIIMPFFRRMIPPPRRMMMRRRIIIHM",
    "MHIIIMPPPRRMMPFFRRMMPPPRRIHM.",
    "MHIIIMMRRRMMMPPPRRMMPFFRRMHM.",
    ".MHIIIMMMMMIMMRRRMMMPPPRRMHM.",
    ".MHIIIIMMMRRRMMMMMIMMRRRMMHM.",
    "..MHIIIIIPPPRRMMMRRRMMMMMHM..",
    "..MHHIIIMPFFRRMIPPPRRMMMHM...",
    "...MHIIIMPPPRRMMPFFRRMIHM....",
    "...MHHIIMMRRRMMMPPPRRMHM.....",
    "....MHIIIMMMMMIMMRRRMMHM.....",
    "....MHHIIIMMMIIIMMMMMHM......",
    ".....MHHHIIIIIIIIMMMHM.......",
    "......MMHHHHIIIIIIIHM........",
    "........MMMMHHHHIIHM.........",
    "............MMMMHHM..........",
    "................MM..........."
  ] };

  const seed = { x: 26, y: 32, rows: [
    "...MMM...",
    "..MRRRM..",
    ".MPFFRRM.",
    "MMPFFRRMM",
    "MMPPPRRMM",
    "MMMRRRMMM",
    ".MMMMMMM.",
    "..MMMMM..",
    "...MMM..."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 32) % 72;
    const split = Math.min(1, Math.max(0, (k - 8) / 20), Math.max(0, (65 - k) / 14));
    paint(fruit);
    if (split > 0) {
      flesh.rows.forEach((row, j) => {
        const y = j + flesh.y;
        const w = Math.max(0, (15 - .04 * (y - 29) ** 2) * split);
        const ridge = 27 + Math.round(2 * Math.sin(j / 3));
        for (let i = 0; i < row.length; i++) {
          const x = flesh.x + i;
          if (Math.abs(x - ridge) <= w) dot(x, y, row[i]);
        }
      });
    }
    if (k > 29 && k < 48) {
      const age = k - 30;
      const y = Math.round(Math.min(15, age * age * .18) - (age > 9 ? 3 * Math.abs(Math.sin((age - 9) * Math.PI / 7)) : 0));
      paint(seed, age, y);
    }
    return canvas;
  };
})();
return pomegranate_16bit;
},
function(){
const compassdividers_16bit = (() => {
  // 製図用コンパス　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const cap = { x: 17, y: -1, rows: [
    "......KKKKK......",
    ".....KEEEEEK.....",
    "....KEPPPPPEK....",
    "...KMRPPRRREMK...",
    "...KMRPPRRREMK...",
    "...KMRPPRRREMK...",
    "...KMRBBBBBEMK...",
    "...KBSSSSSBBBK...",
    "..KSAAAEEESSBBK..",
    ".KSARRRRRRRESBDK.",
    ".KSARPPPPPREEBBK.",
    "KSSRRPPOOORRESBK.",
    "KSSRRPYYYGRREMBDK",
    "KSSRRRHGGGHREMBDK",
    "KDSMRRRGGGREEMBDK",
    ".KSSRRRRHRREMBDK.",
    ".KDSMMMEEEMMMBDK.",
    ".KDDBMMMMMMMBDDK.",
    "..KDDDBMMMBDDDK..",
    "...KDDDDDDDDDK...",
    "....KKKDDDKKK....",
    ".......KKK......."
  ] };

  const left = { x: 5, y: 9, rows: [
    ".................K.......",
    "................KDKK.....",
    "...............KDDDDKK...",
    "...............KDBDDDDKK.",
    "..............KDBABBDDDDK",
    "..............KDAAAABBDK.",
    ".............KDBAAAAADDK.",
    ".............KDACCAABDK..",
    "............KDBCCCAADDK..",
    "............KDACCAABDK...",
    "...........KDBCCCABDDK...",
    "..........KDDACCAABDK....",
    "..........KDBCCCABDDK....",
    ".........KDDACCABBDK.....",
    ".........KDBCCCABDK......",
    "........KDDACCABDDK......",
    "........KDACCCABDK.......",
    ".......KDDCCCABDDK.......",
    "......KDDACCABBDK........",
    "......KDDCCCABDDK........",
    ".....KDDACCABBDK.........",
    ".....KDDCCCBBDDK.........",
    "....KDDACCABDDK..........",
    "....KDDCCCBBDK...........",
    "...KDDACCBBDDK...........",
    "...KDDAAABBDK............",
    "..KDDAAABBDDK............",
    "..KDDBBBBBDK.............",
    "..KDDBBBBDDK.............",
    ".KDDBBBBBDK..............",
    ".KDDWBBBDDK..............",
    ".KDDWBBDDK...............",
    ".KDWBBDDK................",
    ".KDWBDDK.................",
    ".KWBDDK..................",
    "KDWDKK...................",
    "KDDK.....................",
    "KDK......................",
    ".K......................."
  ] };

  const pencil = { x: 22, y: 9, rows: [
    "......K...................",
    "....KKDK..................",
    "..KKDDSDK.................",
    ".KDDSSSSK.................",
    "KDDSSSSSDK................",
    "KDDSSCCSSK................",
    ".KDDSCCCSDK...............",
    ".KDDSSCCSSK...............",
    "..KDDSCCCSDK..............",
    "..KDDSSCCSSK..............",
    "...KDDSCCCSDK.............",
    "...KDDSSCCSSK.............",
    "....KDDSCCCSDK............",
    "....KDDSSCCCSDKKKK........",
    ".....KDDSSCCSDKGGGK.......",
    ".....KDDSSCHGGGGGGK.......",
    "......KDDHGGGGGGbHK.......",
    "......KDDHGGGbbbbHHK......",
    "......KDDDbbbbbbbbHK......",
    ".......KDDHddbbbbbHHK.....",
    ".......KDDDdddbbbbbHK.....",
    "........KDDHddbbbbbHHK....",
    "........KDDDdddbbbbbHK....",
    ".........KDDHddbbbbbHHK...",
    ".........KDDDdddbbbbbHK...",
    "..........KDDHddbbbbbHHK..",
    "..........KDDDdddbbbbbHK..",
    "...........KDDbddbbbbbHHK.",
    "...........KDKKdddbbbbbHK.",
    "............K.KbddbbbbbHHK",
    "...............KdddbbbbbHK",
    "...............KbddbbbIIHK",
    "................KddbIIIIHK",
    "................KbIIIIIIHK",
    ".................KHIIIIIK.",
    "..................KKHIIKK.",
    "....................KHKKKK",
    ".....................KKKK.",
    ".......................K.."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 46) % 72;
    const spread = Math.min(1, Math.max(0, (k - 3) / 10), Math.max(0, (67 - k) / 9));
    const arc = Math.max(0, Math.min(1, (k - 13) / 37));
    const angle = 2 * Math.PI * arc;
    const scale = Math.cos(angle) * spread;
    const x = Math.round(20 * scale);
    const y = Math.round(6 * Math.sin(angle));
    const lean = Math.round(x / 2);
    for (let i = 0; i <= Math.floor(128 * arc) && k < 63; i++) {
      const a = i * Math.PI / 64;
      disk(25 + Math.round(20 * Math.cos(a)), 45 + Math.round(6 * Math.sin(a)), 1, "c");
    }
    function leg(part, dx, dy) {
      part.rows.forEach((row, j) => {
        const h = part.y + j - 12;
        for (let i = 0; i < row.length; i++) {
          const u = part.x + i + lean + Math.round(dx * h / 33);
          const v = 12 + Math.round(h * (1 + dy / 33));
          dot(u, v, row[i]);
          if (dy > 0 && j > 0) dot(u, v - 1, row[i]);
        }
      });
    }
    leg(left, 19 - lean, 0);
    leg(pencil, x - 20 - lean, y);
    paint(cap, lean);
    return canvas;
  };
})();
return compassdividers_16bit;
},
function(){
const itemfusion_16bit = (() => {
  // 素材の合成　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const anvil = { x: -2, y: 22, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK........",
    ".........KKBWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCBKK........",
    ".........KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK........",
    ".KKKKKKKKKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKKKKKKKK.",
    "KKKKKKKKKKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKKKKKKKKKK",
    "KKDDDDDDDDDBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBDDDDDDDDKK",
    "KKKDBCCCCCCCCCCCCSSSSSSSSSSSSSSSSSSSSSSSSSSBCCCCCCBDKKK",
    ".KKKDCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCDKKK.",
    "..KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK..",
    "...KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKKK...",
    "...KKKDDBBBBBBBBBBSSSSSSSSSSSSBBBBBBBBBBBBBBBBDDKKK....",
    "....KKKDDDDBBBBBBBBSSSSSSSSSSSBBBBBBBBBBBBDDDDDKKK.....",
    ".....KKKKKDDDDDDDBBBSSSSSSSSSSBBBBBBDDDDDDDDDKKKK......",
    "......KKKKKKKKKDDDDDBSSSSSSSSBBBBDDDDDDDDDKKKKKK.......",
    ".........KKKKKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKK.........",
    "..............KKKKDDDDDDDDDDDDDDDDDDDKKKKKK............",
    "................KKDDDBBBSSSSSBBBDDDDKKK................",
    "................KKDDDBBBBSSSBBBBDDDDKK.................",
    "................KKKDDBBBSSSSBBBBDDDKKK.................",
    "...............KKKKDDBBBSSSSBBBBDDDKKKKK...............",
    "..............KKKDDDDBBSSSSBBBBBBBDDDKKKKK.............",
    "............KKKKDDDBBBBSSBBBBBBBBBBDDDDKKKK............",
    "...........KKKKDDDBBBBSBBBBBBBBBBBBBBDDDDKKK...........",
    "..........KKKDDDDBBBBBBBBBBBBBBBBBBBBBBDDDKK...........",
    "..........KKDDAAAAAAAAAAAAAAAAAAAAAAAAAADDKK...........",
    "..........KKDDAAAAAAAAAAAAAAAAAAAAAAAAAADDKK...........",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...........",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const amber = { x: 0, y: 3, rows: [
    "..........KKKK........",
    "......KKKKJJJJK.......",
    ".....KJJJJJYYYJK......",
    "....KJJYYYYYYYYJK.....",
    "....KJGGYYYYYYYYJK....",
    "...KJJGGWWYYYYYYYJK...",
    "...KJGGWWWYYYYYYYYK...",
    "..KJGGGWWYYYYYYYYYYK..",
    ".KJGGGWWWGYYYYTTTTOJK.",
    ".KJGGWWWGGTTTTTTTTOOJK",
    "KJGGGWWGGGTTTTTTTOOJJK",
    ".KJGGGGGGTTTTTTTTOOJK.",
    "..KJGGGGGTTTTTTTOOJJK.",
    "..KJOGGGGTTTTTTTOJJJK.",
    "...KJOGGTTTTTTTOOJJK..",
    "....KJOGTTTTOOOOJJJK..",
    ".....KJJJJJJJJJJJJK...",
    ".....KJJJJJJJJJJJJK...",
    "......KJJJJJJKKKKK....",
    ".......KKKKKK........."
  ] };

  const aqua = { x: 31, y: 1, rows: [
    "............K........",
    "..........KKaK.......",
    "........KKaaaaK......",
    "......KKaaanaaaK.....",
    "....KKaaannndaaaK....",
    "..KKaaannnnnddaaaK...",
    ".KaaannnnnnndddbaK...",
    ".KacnWWWnnnnddddbaK..",
    ".KaccWWWnnnndddddbaK.",
    ".KacccccccnnddddddbaK",
    ".KacccccccccddddddbaK",
    ".KacccccccccdddddbaaK",
    "KaacccccccccbddddbaK.",
    "KaaccccccccbbdddbbaK.",
    "KaaccccccccbbbddbbaK.",
    "KaabccccccbbbbdbbaaK.",
    "KaaabbccccbbbbbbbaK..",
    "KaaaaabbcbbbbbbaaaK..",
    ".KKaaaaabbbaaaaaKK...",
    "...KKaaaaaaaaKKK.....",
    ".....KKaaaKKK........",
    ".......KKK..........."
  ] };

  const fusion = { x: 11, y: -3, rows: [
    "..............K.............",
    ".............KfK............",
    "............KfgfK...........",
    "..........KKfgigfKK.........",
    ".........KffgiiiggfK........",
    "........KffhiihhiggfK.......",
    ".......KffhiiihhiiggfK......",
    "......KfghiiWhhhhiiggfK.....",
    "....KKfgiiiWWhhhhiiiigfKK...",
    "...KffgiiWWWihhhhhiiiiggfK..",
    "..KffhiiWWWWhhhWWWiiiiiggfK.",
    ".KffhiiWWWWihhhWWWhiiiiiggfK",
    "KffhiiiiiWWhhhhhhfffffgggffK",
    ".KffhiiiiiiffffffhhgggggffK.",
    "..KffhiiiiihhhhhhhgggggfffK.",
    "...KffhiiiiihhhhhhgggggffK..",
    "...KffghiiiihhhhhhggggfffK..",
    "....KffghiiihhhhhggggfffK...",
    ".....KffgiiiihhhhgggffffK...",
    "......KffhiiihhhhggffffK....",
    ".......KffhiihhhgggffffK....",
    "........KffhiihhggffffK.....",
    ".........KfghihhgffffK......",
    "..........KfghhgffffK.......",
    "..........KffghgfffK........",
    "...........KffgffKK.........",
    "............KfffK...........",
    ".............KfK............",
    "..............K............."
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
    const k = (t + 6) % 60;
    paint(anvil);
    if (k < 20 || k > 50) {
      const n = k < 20 ? Math.max(0, k - 8) / 12 : (60 - k) / 10;
      const x = Math.round(13 * n), y = Math.round(4 * n);
      tilt(amber, 10, 13, n * .46, x, y);
      tilt(aqua, 41, 12, -n * .6, -x, y);
    } else {
      paint(fusion, 0, Math.round(2 * Math.cos((k - 20) * Math.PI / 14)));
    }
    if (k >= 18 && k <= 29) {
      const u = k - 18;
      for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI / 6;
        shine(25 + Math.round(2 * u * Math.cos(angle)), 19 - Math.round(1.6 * u * Math.sin(angle)), 2, "Y");
      }
      if (u < 6) shine(25, 14, 6 - u);
    }
    return canvas;
  };
})();
return itemfusion_16bit;
},
function(){
const resize_16bit = (() => {
  // ウィンドウを広げる　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", J: "#aa5128", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    b: "#2a56ae", d: "#64ceff"
  };

  const pointer = { x: 4, y: -1, rows: [
    ".....K................",
    "....KJK...............",
    "...KJGJK......KKKKKKK.",
    "..KJGGGJK....KJJJJJJJK",
    ".KJGYYGGJK...KJOGGGOJK",
    "KJGGYYYGGJK..KJOYGGOJK",
    ".KJGGYYYGGJK.KJOYGGOJK",
    "..KJGGYYYGGJKKJOYGGOJK",
    "...KJGGYYYGGJKJOYGGOJK",
    "....KJGGYYYGGJJOYGGOJK",
    ".....KJGGYYYGGJOYGGOJK",
    "......KJGGYYYGGOYGGOJK",
    ".......KJGGYYYGGGGGOJK",
    "...KKKKKKJGGYYYGGGGOJK",
    "..KJJJJJJJJGGYYGGGGOJK",
    "..KJGYYYYYYYGGGGGGGOJK",
    "..KJGGGGGGGGGGGGGGGOJK",
    "..KJGGGGGGGGGGGGGGGOJK",
    "..KJOOOOOOOOOOOOOOOOJK",
    "..KJJJJJJJJJJJJJJJJJJK",
    "..KJJJJJJJJJJJJJJJJJJK",
    "...KKKKKKKKKKKKKKKKKK."
  ] };

  const landscape = { x: 0, y: 0, rows: [
    ".QQQQQQQQQQQQ.",
    "QddddddddddddQ",
    "QddddddddYdddQ",
    "QdddddddYYYddQ",
    "QddddUdYYYYYdQ",
    "QdddUUUdYYYddQ",
    "QddUUUUUdYNddQ",
    "QddUUUUUUNNNdQ",
    "QdUUUUUNNNNNNQ",
    "QUUUUUNNNNNNNQ",
    ".QQQQQQQQQQQQ."
  ] };

  const second = { x: 0, y: 0, rows: [
    ".VVVVVVVVVVVV.",
    "VXXXXXXXXXXXXV",
    "VXXXXWXXXXXXXV",
    "VXXXWWWXXXXXXV",
    "VXXWWWWCCCCCXV",
    "VXXXWWWCCCCCXV",
    "VXXXXZZXXXXXXV",
    "VXXXZZZZZZZXXV",
    "VXZZZZZZZZZZZZ",
    "VZZZZZZZZZZZZZ",
    ".VVVVVVVVVVVV."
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
    const k = (t + 28) % 60;
    const progress = Math.min(1, Math.max(0, (k - 6) / 20), Math.max(0, (55 - k) / 16));
    const w = 34 + Math.round(16 * progress), h = 38 + Math.round(7 * progress);
    for (let j = 0; j < h; j++) {
      const edge = Math.min(j, h - j - 1);
      const trim = Math.max(0, 3 - edge);
      span(trim, j, w - trim * 2, "K");
      if (edge < 2) continue;
      const body = j < 10 ? "b" : j < h - 3 ? "C" : "S";
      span(trim + 2, j, w - 4 - 2 * trim, body);
      if (j > 11 && j < h - 5) span(4, j, w - 8, "W");
      if (j === 2) span(4, j, w - 8, "d");
    }
    for (const [x, c] of [[6, "R"], [12, "G"], [18, "L"]]) disk(x, 6, 2, c);
    paint(landscape, 5, 13);
    paint(second, 5 + Math.round(16 * progress), 25 - Math.round(12 * progress));
    paint(pointer, w - 20, h - 15);
    return canvas;
  };
})();
return resize_16bit;
}
]);
