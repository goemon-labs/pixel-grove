window.pixelBatch("881-16bit",[
function(){
const car_16bit = (() => {
  // 乗用車　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#82badf", C: "#b5eaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", G: "#ffbf2f", F: "#fff2ce",
    a: "#182560", b: "#1243a0", c: "#126be1", d: "#44baff"
  };

  const carBody = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKKKKKKK..........................",
    "...............KKKKKKKKKKKKKKKKKKKK........................",
    ".............KKKKKaaaaaaaaaaaaaaKKKKK......................",
    "...........KKKKKaaaAAACCCCCCCCCccaKKKKK....................",
    "..........KKKKaabAAAAAccccccccccccbaKKKK...................",
    ".........KKKabbAAAKKKKKKKKKKKKKKKcccbaKKK..................",
    ".........KKabccAKKKBBBBKKKBBBBBBKKKccbaKK..................",
    "........KKKaccKKKBBCCCCKKKBACCCCCBKKKcbKKK.................",
    "........KKabcKKBAWWWCCAKKKBACCCCWWBBKKcaKKK................",
    ".......KKKaccKBAWWWCCAAKKKBACCCWWWCABBKbaKKK...............",
    "......KKKabcKKAWWWCCAAAKKKBACCWWWCCCABBcaaKK...............",
    "......KKaacKKBWWWCCAAAAKKKBACWWWAACCCABKbaKKK..............",
    ".....KKKabKKBCWWCCAAAAAKKKBAWWWAAAAAAABBKbaKKK.............",
    "...KKKKabcKBCCWCCAAAAAAKKKBAWWAAAAAAAAABKcaaKKK............",
    "..KKKKabbKKCCCCCAAAAAAAKKKBAAAAAAAAAAADDDDDaKKKKKKK........",
    ".KKKaabbKKBBBBBBBBBBBBBKKKBBBBBBBBBBBBAAAADaaaKKKKKKK......",
    ".KKaabbcKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDAAAADDbaaaaaKKKK.....",
    ".KKaabbdddddddddddddddddKddddddddddddDDDDDDDddddbaaaKKK....",
    "KKKaRRRMddddddddddddddddKdddddddddddddDDDDDdddddddbaaKKK...",
    "KKaPPPPRMdddddddddddddddKddCCCCBddddddDDDDdddddddddcaaKK...",
    "KKaPPPPRMdddddddddddddddKccBBBBBcccccccccccddddddDWWWWKKK..",
    "KKaRRRRRMddddcccccccccccKcccccccccccccccccccccccDFWWWWFKKK.",
    "KKaMRRRMMcccccccccccccccKccccccccccccccccccccccDFFWWWWFFKK.",
    "KKaMMMMMMcccccccccccccccKccccccccccccccccccccccDGGWWWWFDKK.",
    "KKabMMMMccccKKKKKcccccccKccccccccccccccccKKKKKcDGGFFFFDDKKK",
    "KKabbcccccKKKKKKKKKcccccKccccccccccccccKKKKKKKKKDDDDDDDbaKK",
    "KKabbccccKKKKKKKKKKKccccKcccccccccccccKKKKKKKKKKKDDDDDbbaKK",
    "KKaBSSBcKKKKKKKKKKKKKcccKccccccccccccKKKKKKKKKKKKKcBSSSBaKK",
    "KKBSASSKKKKKKKKKKKKKKKccKcccccccccccKKKKKKKKKKKKKKKSAASSBKK",
    "KKBSASSKKKKKKKKKKKKKKKSSSSSSSSSSSSSSKKKKKKKKKKKKKKKSAASSBKK",
    "KKBBSSKKKKKKKKKKKKKKKKKDDDDDDDDDDDDKKKKKKKKKKKKKKKKKSSSBBKK",
    "KKKBBBKKKKKKKKKKKKKKKKKDDDDDDDDDDDDKKKKKKKKKKKKKKKKKBBBBKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKaaaaaaaaaaaaKKKKKKKKKKKKKKKKKaaKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const wheel = { x: -7, y: -7, rows: [
    "......DDD......",
    "...KDDDDDDDK...",
    "..KDDDKKKDDDK..",
    ".KDDKKSSSKKDDK.",
    ".KDKKSAAASKKDK.",
    ".DDKSAADAASKDD.",
    "KDKSAADCDAASKDK",
    "KDKSADCCCDASKDK",
    "KKKSAADCDAASKKK",
    ".KDKSAADAASKDK.",
    ".KKKKSAAASKKKK.",
    ".KKKKKSSSKKKKK.",
    "..KKKKKKKKKKK..",
    "...KKKKKKKKK...",
    "......KKK......"
  ] };

  const spokes = { x: -4, y: -4, rows: [
    "...WW....",
    "...WW....",
    ".........",
    "BB.......",
    "BB.....CC",
    ".......CC",
    ".........",
    "....BB...",
    "....BB..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 20, 1, 1);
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
    const t = frame % 24;
    const y = Math.round(.78 * Math.sin(t * Math.PI / 3));
    paint(carBody, 0, y);
    for (const x of [12, 41]) {
      paint(wheel, x, 29);
      tilt(spokes, 0, 0, t * Math.PI / 6, x, 29);
    }
    return canvas;
  };
})();
return car_16bit;
},
function(){
const truck_16bit = (() => {
  // トラック　12fps・30コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#586078", S: "#8795b1",
    A: "#acc4dc", C: "#dfebf5", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#fa3035", P: "#ff8980", H: "#733828",
    Y: "#fff28a"
  };

  const chassis = { x: 0, y: 25, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBBBBDDDDDDDDDDDBBKKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKBBBBBBBBBBBBBBDSSSSSSSSBDBBKKBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBBBBBBBBBBBBBDSSSSSSSSBDBBKKBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDBBBBBBBBBDDDKKDBBBBBDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKDBBBBBBBBBDKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKDBBBBBBBBBDKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...............KDDDDDDDDDDDK.KK........................",
    "................KKKKKKKKKKK............................"
  ] };

  const box = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK.",
    "KKKSWWWWWWWWWWWCCCCCCCCCCCCCCCCCSKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK",
    "KKBABWWWWWWWWWWWWWWWWWWWWWWWWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKSSBWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABWCCWWCCWWCCWWCCWWCCWWCCWWWBSBKK",
    "KKBABAAAAAAAAAAAAAAAAAAAAAAAAAABSBKK",
    "KKBEPPAAAAAAAAAAAAAAAAAAAAAAAAABSBKK",
    "KKBEPPSSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKBEEESSSSSSSSSSSSSSSSSSSSSSSSSSSBKK",
    "KKKEEESSSSSSSSSSSSSSSSSSSSSSSSSSBKKK",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const cab = { x: 31, y: 5, rows: [
    "...KKKKKKKKKKKKK...........",
    "..KKKKKKKKKKKKKKK..........",
    ".KKKMMMMMMMMMMMKKK.........",
    ".KKMMPWWWWPPPPEMKKK........",
    "KKKMEPPPPPPPPPREMKKK.......",
    "KKMMRRRRRRRRRRRREMKKK......",
    "KKMERKKKKKKKKKKKKEMKK......",
    "KKMERKCCCCCCCCCBKRMKKK.....",
    "KKMERKCCCCWWCCABKKEMKK.....",
    "KKMERKCCCWWWCAAABKRMKK.....",
    "KKMERKCCWWWCAAAABKRMKKK....",
    "KKMERKCWWWCAAAAABKKEMKK....",
    "KKMERKCWWCAAAAAAABKRMKKK...",
    "KKMERKCCCAAAAAAAABAABMKK...",
    "KKMERKCCAAAAAAAAADAABDKK...",
    "KKMERKCAAAAAAAAAADBBBDKKK..",
    "KKMERKAAAAAAAAAAADBBBDMKK..",
    "KKMERKKKKKKKKKKKKKDDDEMKK..",
    "KKMEPPPPPPPPPPPPRRRRREMKK..",
    "KKMERRMMMMRRRRRRRRRHHHHKKK.",
    "KKMERRMMMMRRRRRRRRHYWWWHKK.",
    "KKMERRRRRRKKKRRRRRHYWWWHKK.",
    "KKMERRRKKKKKKKKKRRHYWWWHKK.",
    "KKMERRKKKKKKKKKKKRHYYYYHKK.",
    "KKMEEKKKKKKKKKKKKKEBSSSBKKK",
    "KKMEEKKKKKKKKKKKKKBSAASSBKK",
    "KKMMKKKKKKKKKKKKKKKSAASSBKK",
    "KKKKKKKKKKKKKKKKKKKBSSSBBKK",
    ".KKKKKKKKKKKKKKKKKKBBBBBKKK",
    "................KKKKKKKKKK.",
    ".................KKKKKKKK.."
  ] };

  const tire = { x: -7, y: -7, rows: [
    "......DDD......",
    "...KDDDDDDDK...",
    "..KDDDKKKDDDK..",
    ".KDDKKSSSKKDDK.",
    ".KDKKSSSSSKKDK.",
    ".DDKSSSDSSSKDD.",
    "KDKBSSDADSSBKDK",
    "KDKBSDAAADSBKDK",
    "KKKBBSDADSBBKKK",
    ".KDKBBSDSBBKDK.",
    ".KKKKBBBBBKKKK.",
    ".KKKKKBBBKKKKK.",
    "..KKKKKKKKKKK..",
    "...KKKKKKKKK...",
    "......KKK......"
  ] };

  const lug = { x: -4, y: -4, rows: [
    "...WWW..",
    "...WWW..",
    "........",
    "........",
    "........",
    "BB......",
    "BB....AA",
    "......AA"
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
    const t = frame % 30;
    paint(chassis);
    paint(box, 0, Math.round(Math.sin((t - 1) * Math.PI / 5)));
    paint(cab, 0, Math.round(Math.sin((t + 1) * Math.PI / 5)));
    for (const x of [10, 42]) {
      paint(tire, x, 33);
      tilt(lug, 0, 0, t * Math.PI / 5, x, 33);
    }
    return canvas;
  };
})();
return truck_16bit;
},
function(){
const train_16bit = (() => {
  // 電車　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", H: "#733828", Y: "#fff28a", F: "#fff2ce",
    N: "#13724a", U: "#1caf68", L: "#73e968", Q: "#0b5263",
    b: "#1d4880", c: "#3776b4", d: "#6eb6db"
  };

  const wheel = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKDDDKK..",
    ".KKDBBBDKK.",
    ".KDBBSBBDK.",
    "KDBBSSSBBDK",
    "KDBSSSSSBDK",
    "KDBBSSSBBDK",
    ".KDBBSBBDK.",
    ".KKDBBBDKK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };

  const rim = { x: -1, y: -3, rows: [
    "CC...",
    "CC...",
    ".....",
    "..DDD",
    "..DDD"
  ] };

  const coach = { x: -2, y: 7, rows: [
    ".......KKKKKKKKKKKKK.KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".....KKKBSSSSSSSSSBKKKDDDDDDDDDDDDDKKBSSSSSSBKKKK............",
    "....KKKBSAAAAAAAASSBKKDDDDDDDDDDDDDKBSAAAAASSBKKKKKK.........",
    "...KKKDBBSSSSSSSSSBBDDDDDDDDDDDDDDDDBBSSSSSSBBDDKKKKKK.......",
    "..KKKDDSBBBBBBBBBBBSSSSSSSSSSSSSSSSSSBBBBBBBBSSSDDDKKKK......",
    "..KKDDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSSSSSDDKKK.....",
    ".KKKDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSDKKK....",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKSSDKKK...",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKSSDKKK..",
    "KKDACCCCCCCCSSCCCCCCSSCCCCCCCCSSCCCCCCSSCCCCCCCKKQQQKKSDDKK..",
    "KKDACKKKKKKKSSDDBKKDSSKKKKKKKKSSDKBKKDSSKKKKKKKKKccccKKSDKK..",
    "KKDACKbddddCSSDDBddDSSddddddddSSDdBddDSSddddcbbKKddddQKKDKKK.",
    "KKDACKbdddCCSSDDBddDSSddddWWddSSDdBddDSSdddCcbbKKdddWWQKDDKK.",
    "KKDACKbddCCCSSDDBddDSSdddWWWddSSDdBddDSSddCdcbbKKddWWWQKSDKK.",
    "KKDACKbdCCCdSSDDBddDSSddWWWdddSSDdBddDSSdCddcbbKKdWWWccKKDKK.",
    "KKDACKbCCCccSSDDBccDSScWWWccccSSDcBccDSSCccccbbKKdWWcccQKDKK.",
    "KKDACKbCCcccSSDDBccDSSWWWcccccSSDcBccDSScccccbbKKddccccQKDKK.",
    "KKDACKbcccccSSDDBccDSSWWccccccSSDcBccDSScccccbbKKdccccccKDKKK",
    "KKDACKbcccccSSDDBccDSSccccccccSSDcBccDSScccccbbKKcccccccKKDKK",
    "KKDACKbbbbbbSSDDBbbDSSbbbbbbbbSSDbBbbDSSbbbbbbbKKcccccccQKDKK",
    "KKKACSSSSSSSSSSSBSSSSSSSSSSSSSSSSSBSSSSSSSSSSSSSKQQQQQQQQKDKK",
    ".KKACCCCCCCCCCCCBCCCCCCCCCCCCCCCCCBCCCCCCCCCCCCCKQQQQQQQQKDKK",
    ".KKLLLLLLLLLLLLLBLLLLLLLLLLLLLLLLLBLLLLLLLLLLLUUKKKKKKKKKKDKK",
    ".KKUUUUUUUUUUUUUBUUUUUUUUUUUUUUUUUBUUUUUUUUUUUUUKKKKKKKKKKDKK",
    ".KKUUUUUUUUUUUUUBUUUUUUUUUUUUUUUUUBUUUUUUUUUUUUUUUUHYYHUUUDKK",
    ".KKRRMNNNNNNNNNNBNNNNNNNNNNNNNNNNNBNNNNNNNNNNNNNNNHYFYYHNNDKK",
    ".KKRRMNNNNNNNNNNBNNNNNNNNNNNNNNNNNBNNNNNNNNNNNNNNNHHYYHHNNDKK",
    ".KKMMMAAAAAASSAABAAASSAAAAAAAASSAABAAASSAAAAAAAABBBHHHHBBBDKK",
    ".KKMMMAAAAAASSAABAAASSAAAAAAAASSAABAAASSAAAAAAAABBBBBBBBBBDKK",
    ".KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDDDDDBBBBBBBBBBDKK",
    ".KKSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBDKKK",
    ".KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBKKK.",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKBSSSSBSSSSSBBBKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKBSSSSBSSSSSBBBKKKKKKKKKKKKKKKKKKKK....",
    ".....................KKBBBBBBBBBBBBBBKK......................",
    ".....................KKKKKKKKKKKKKKKKKK......................",
    "......................KKKKKKKKKKKKKKKK......................."
  ] };

  const wire = { x: 16, y: -2, rows: [
    "..KKKKKKKKKKKKKKKK..",
    ".KDSSSSSSSSSSSSSSDK.",
    ".KDDDDDDDDDDDDDDDDK.",
    "..KKKKKDDADDDKKKKK..",
    "....KKDAADDDDDKK....",
    "..KKDAADKKKKDDDDKK..",
    ".KDAADDK....KDDDDDK.",
    "KDADDKK......KKDDDDK",
    "KDDDDK........KDDADK",
    ".KDDDDKK....KKDAADK.",
    "..KKDDDDKKKKDAADKK..",
    "....KDDDDDDAADDK....",
    ".....KKDDDADDKK.....",
    ".......KKDDKK.......",
    ".........KK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const dy = Math.round(.83 * Math.sin(t * Math.PI / 6));
    for (const x of [8, 17, 38, 47]) {
      paint(wheel, x, 45);
      tilt(rim, 0, 0, t * Math.PI / 6, x, 45);
    }
    paint(coach, 0, dy);
    paint(wire, 0, dy);
    return canvas;
  };
})();
return train_16bit;
},
function(){
const smartphone_16bit = (() => {
  // スマートフォン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#282536", B: "#50506a", S: "#858499",
    A: "#acbfe0", C: "#c5f2ff", W: "#fffefd", a: "#113c85",
    b: "#1552bf", c: "#197fe9", d: "#53baff", n: "#89dcff"
  };

  const phone = { x: -3, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKAAAAAAAAAAAAAAAAAAABBBKKK.....",
    "....KKKCDDDDDDDDDDDDDDDDDDDDDDBKKK....",
    "...KKKCDKKKKKKKKKKKKKKKKKKKKKKDBKKK...",
    "..KKKCDKKKKKKKKKKKKKKKKKKKKKKKKDBKKK..",
    ".KKKCDKKKKKKKKKKKKKKKKKKKKKKKKKKDBKKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKABDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKABDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKABDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    "KKABDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBSKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBSKK",
    "KKKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBSKK",
    "KKKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBSKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBSKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBBKK",
    "KKBBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKKK",
    "KKKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDBKK.",
    ".KKSDKKKKKKKKKKKKKKKKKKKKKKKKKKKSDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSDBKK.",
    ".KKBDKKKKKKKKKKKKKKKKKKKKKKKKKKKSDBKK.",
    ".KKKBDKKKKKKKDAAAAAAAAAADKKKKKKKSBKKK.",
    ".KKKKBDKKKKKKDDDDDDDDDDDDKKKKKKDBKKKK.",
    "..KKKKBDKKKKKKKKKKKKKKKKKKKKKKDBKKKK..",
    "...KKKKBDDDDDDDDDDDDDDDDDDDDDDBKKKK...",
    "....KKKKBBBBBBBBBBBBBBBBBBBBBBKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const screen = { x: 3, y: 4, rows: [
    "..bbbbbbbbbbbbbbbbbbbbbb..",
    ".bnnnnnnnnnnnnnnnnnnddddd.",
    "bnnnnnnnnnnnnnnnnnnddddddb",
    "bnnnnnnnnWWnnnnnnndddddddb",
    "bnnnnnnnWWWnnnnnnddddddcdb",
    "bnnnnnnWWWnnnnnnddddddccdb",
    "bnnnnnWWWnnnnnnddddddcccdb",
    "bnnnnWWWnnnnnnddddddcccccb",
    "bnnnWWWnnnnnnddddddccccccb",
    "bnnWWWnnnnnnddddddcccccccb",
    "bnWWWnnnnnnddddddcccccccdb",
    "bnWWnnnnnnddddddcccccccddb",
    "bnnnnnnnnddddddcccccccdddb",
    "bnWWnnnnddddddcccccccddddb",
    "bnWWnnnddddddcccccccddddcb",
    "bnnnnnddddddcccccccddddccb",
    "bnnnnddddddcccccccddddcccb",
    "bnnnddddddcccccccdddcccccb",
    "bnnddddddcccccccdddccccccb",
    "bnddddddcccccccdddcccccccb",
    "bddddddcccccccdddccccccccb",
    "bdddddcccccccdddccccccccbb",
    "bddddcccccccdddccccccccbbb",
    "bdddcccccccdddccccccccbbbb",
    "bddcccccccddcccccccccbbbbb",
    "bdcccccccddcccccccccbbbbbb",
    "bdccccccddcccccccccbbbbbbb",
    "bdcccccddcccccccccbbbbbbbb",
    "bdccccddcccccccccbbbbbbbcb",
    "bdcccddcccccccccbbbbbbbccb",
    "bdccddcccccccccbbbbbbbcccb",
    "bdcdcccccccccccbbbbbbccccb",
    "bddcccccccccccbbbbbbccccbb",
    "bdcccccccccccbbbbbbccccbbb",
    "bcccccccccccbbbbbbccccbbbb",
    "bccccccccccbbbbbbccccbbbbb",
    "bcccccccccbbbbbbcccccbbbbb",
    "bccccccccbbbbbbcccccbbbbbb",
    "bcccccccbbbbbbcccccbbbbbcb",
    "bccccccbbbbbbcccccbbbbbccb",
    ".bccccbbbbbbcccccbbbbbccb.",
    "..bbbbbbbbbbbbbbbbbbbbbb.."
  ] };

  const camera = { x: 10, y: 2, rows: [
    "..KKKKKKKK..",
    ".KDDDDDKKAK.",
    "KKDDDDDKBBBK",
    "KKKKKKKKKBKK",
    ".KKKKKKKKKK.",
    "..KKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  function reflect(part, lineX, dy = 0) {
    part.rows.forEach((row, j) => {
      const y = part.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = part.x + i;
        const d = x + Math.round(y / 2) - lineX;
        const c = row[i];
        if (c === "." || c === "K" || c === "D") continue;
        if (d >= 0 && d <= 2) dot(x, y + dy, d === 2 ? "C" : "W");
      }
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    paint(phone);
    const glow = pulse(t, 4, 12, 38, 49);
    const tones = glow > .72 ? { b:"c", c:"d", d:"n", n:"C" }
      : glow < .3 ? { b:"a", c:"b", d:"c", n:"d" } : {};
    screen.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        dot(screen.x + i, screen.y + j, tones[row[i]] || row[i]);
      }
    });
    if (t >= 12 && t < 39) reflect(screen, 1 + (t - 12) * 2);
    paint(camera);
    return canvas;
  };
})();
return smartphone_16bit;
},
function(){
const laptop_16bit = (() => {
  // ノートパソコン　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Q: "#162f62",
    b: "#1c60be", c: "#1a91e5", d: "#53c6ff", n: "#87e0ff"
  };

  const lid = { x: 2, y: -1, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..KBWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAABK..",
    ".KBSSKKKKKKKKKKKKKKKKKKBBBKKKKKKKKKKKKKKKKKKSBBK.",
    "KDSSKKKKKKKKKKKKKKKKKKKBBBKKKKKKKKKKKKKKKKKKKSBDK",
    "KDSKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKBDK",
    "KDSKQCCCCCCCCCCCCnnnnnWWWWnnnnnnndCCCdddddddQKBDK",
    "KDSKQCCCCCCCCCCCnnnnnWWWWnnnnnnndCCCddddddddQKBDK",
    "KDSKQCCCCCCCCCCnnnnnWWWWnnnnnnndCCCdddddddddQKBDK",
    "KDSKQCCCCCCCCCnnnnnWWWWnnnnnnndCCCddddddddddQKBDK",
    "KDSKQCCCCCCCCnnnnnWWWWnnnnnnndCCCdddddddddddQKBDK",
    "KDSKQCCCCCCCnnnnnWWWWnnnnnnndCCCddddddddddddQKBDK",
    "KDSKQCCCCCCnnnnnWWWWnnnnnnndCCCdddddddddddddQKBDK",
    "KDSKQCCCCCnnnnnWWWWnnnnnnndCCCddddddddddddddQKBDK",
    "KDSKQCCCCnnnnnWWWWnnnnnnndCCCdddddddddddddddQKBDK",
    "KDSKQCCCnnnnnWWWWnnnnnnndCCCdddddddddddddddcQKBDK",
    "KDSKQCCnnnnnWWWWnnnnnnndCCCdddddddddddddddccQKBDK",
    "KDSKQCnnnnnWWWWnnnnnnndCCCddddddddddddddcccbQKBDK",
    "KDSKQnnnnnWWWWnnnnnnddCCCddddddddddddddcccbbQKBDK",
    "KDSKQnnnnWWWWnnnnnnddCCCddddddddddddddcccbbbQKBDK",
    "KDSKQnnnWWWWnnnnnnddCCCdddddddddddddccccbbbbQKBDK",
    "KDSKQnnWWWWnnnnnnddCCCdddddddddddddccccbbbbbQKBDK",
    "KDSKQnWWWWnnnnnnddCCCdddddddddddddccccbbbbbbQKBDK",
    "KDSKQWWWWnnnnnnddCCCdddddddddddddccccbbbbbbbQKBDK",
    "KDSKQWWWnnnnnnddCCCddddddddddddcccccbbbbbbbbQKBDK",
    "KDSKQWWnnnnnnddCCCddddddddddddcccccbbbbbbbbbQKBDK",
    "KDSKQWnnnnnnddCCCddddddddddddcccccbbbbbbbbbbQKBDK",
    "KDSKQnnnnnnddCCCdddddddddddccccccbbbbbbbbbbbQKBDK",
    "KDSKQnnnnnddCCCdddddddddddccccccbbbbbbbbbbbbQKBDK",
    "KDSKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKBDK",
    "KDBSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "..KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const keyboard = { x: -2, y: 29, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "...KKKDCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK....",
    "...KKDDCCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCCBDKK....",
    "...KKDCCCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCCCBKKK...",
    "..KKKDCCCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCCCBDKK...",
    "..KKDDCCCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCSSSCCCADKKK..",
    "..KKDACCCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCDDDCCCCBDKK..",
    "..KKDCCCCSSSCSSSCSSBSSSSSSSSSSSSSSSSBSSSCSSSCSSSCCCCADKK..",
    ".KKKACCCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBCCCCCCCCCCCCCCCCBKKK.",
    ".KKDACCCCCCCCCCCCCCCCCSSSSSSSSSSSSSCCCCCCCCCCCCCCCCCCADKK.",
    ".KKDACCCCCCCCCCCCCCCCCAAAAAAAAAAAAASCCCCCCCCCCCCCCCCCADKKK",
    "KKKACCCCCCCCCCCCCCCCCSAAAAAAAAAAAAASCCCCCCCCCCCCCCCCCCADKK",
    "KKDACCCCCCCCCCCCCCCCCSAAAAAAAAAAAAASSCCCCCCCCCCCCCCCCCADKK",
    "KKDWWWWWWWWWWWWWWWWWSSSSSSSSSSSSSSSSSWWWWWWWWWWWWWWWCABDKK",
    "KKDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBDDSSSSSSSSSSDDBBBBBBBBBBBBBBBBBBBDKK",
    "KKKDDBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBDDKKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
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
    const t = frame % 64;
    const angle = pulse(t, 3, 17, 42, 58);
    const open = .72 + .28 * Math.sin(angle * Math.PI / 2);
    stretch(lid, 26, 32, 1, open);
    paint(keyboard);
    return canvas;
  };
})();
return laptop_16bit;
},
function(){
const pencil_16bit = (() => {
  // 鉛筆　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#8a3a48",
    R: "#ef6480", P: "#ffabb8", H: "#733828", J: "#aa5128",
    O: "#cd7814", T: "#ef961a", G: "#ffca14", Y: "#ffed73",
    I: "#ffdfa4", F: "#fff2ce"
  };

  const pencil = { x: -2, y: -2, rows: [
    ".........KKKKK..........................................",
    ".......KKKKKKKKKK.......................................",
    "......KKKKMMMKKKKK......................................",
    "....KKKKMMMRRMMMKKK.....................................",
    "...KKKKMMRRPRRRRMKKK....................................",
    "..KKKMMRRRFFPPRRRMKKK...................................",
    "..KKMMRRRFFFPPPRRDMKK...................................",
    ".KKKMRRPFFFPPPPPDBDKKK..................................",
    ".KKMMRPFFFPPPPPDBSBDKKK.................................",
    "KKKMRPFFFPPPPPDBSSSBDKKK................................",
    "KKMMPPFFPPPPPDBASSSSBDKKK...............................",
    "KKMRRPPPPPPPDBAAAASSBBDKKK..............................",
    "KKMRRPPPPPPDBAAAAAABSSBDKKK.............................",
    "KKKRRRPPPPDBAAAAAABASSSBDKKK............................",
    ".KKRRRRPPDBWAAAAABAAASSSBDKKK...........................",
    ".KKMRRRPDBWWWAAABAAASAABDOHKKK..........................",
    ".KKKMMRDBWWWWWABAAASAABDTGOHKKK.........................",
    "..KKKMDBCCWWWWBAAASAABDOTTGOHKKK........................",
    "...KKKKDBCCWWBWWASAABDTTOTTGOHKKK.......................",
    "....KKKKDBCCBWWWSAABDGTTTOTTGOHKKK......................",
    "......KKKDBBCWWSWWBDGGGTTTOTTGOHKKK.....................",
    ".......KKKDBCCSWWBDYYGGGTTTOTTGOHKKK....................",
    "........KKKDBSCWBDYYYYGGGTTTOTTGOHKKK...................",
    ".........KKKDBCBDWYYYYYGGGTTTOTTGOHKKK..................",
    "..........KKKDBDOYWYYYYYGGGTTTOTTGOHKKK.................",
    "...........KKKDHOOYWYYYYYGGGTTTOTTGOHKKK................",
    "............KKKHHOOYWYYYYYGGGTTTOTTGOHKKK...............",
    ".............KKKHHOOYWYYYYYGGGGTTOTTGOHKKK..............",
    "..............KKKHHOOYWYYYYYGGGGTTOTTGOHKKK.............",
    "...............KKKHHOOYWYYYYYGGGGTTOTTGOHKKK............",
    "................KKKHHOOYWYYYYYGGGGTTOTTGOHKKK...........",
    ".................KKKHHOOYWYYYYYGGGGTTOTTGOHKKK..........",
    "..................KKKHHOOYWYYYYYGGGGTTOTTGOHKKK.........",
    "...................KKKHOOOYWYYYYYGGGGTTOTTGOHKKK........",
    "....................KKKHOOOYWYYYYYGGGGTTOTTGJHKKK.......",
    ".....................KKKHOOOYWYYYYYGGGGTTOTTJTJKK.......",
    "......................KKKHOOOYWYYYYYGGGGTTOJJTJKKK......",
    ".......................KKKHOOOYWYYYYYGGJJJJJTTTJKK......",
    "........................KKKHOOOYWYYYYYGJTTTTIITJKK......",
    ".........................KKKHOOOYWYYYYYJTIIIIITTKKK.....",
    "..........................KKKHOOOYYYYYYJTIIIIIITJKK.....",
    "...........................KKKHOOOJJJJJJTIIIIIITJKK.....",
    "............................KKKHOOJTTTTTIIIIIIITTKKK....",
    ".............................KKKHOJTTIIFFFIIIIITTJKKK...",
    "..............................KKKHOTFFFFFFFIIIIITJKKK...",
    "...............................KKKHTTFFFFFFFFIIITKKKKK..",
    "................................KKKJJTTFFFFFFFITBKKKKK..",
    ".................................KKKKJJTTFFFFFBBABKKKK..",
    "..................................KKKKKKJJTFFBAABBKKKKK.",
    "....................................KKKKKKKJKKBBBBBKKKK.",
    ".......................................KKKKKKJKKBBBKKKK.",
    "..........................................KKKKKKKKBBKKKK",
    "............................................KKKKKKKKKKKK",
    "...............................................KKKKKKKKK",
    ".................................................KKKKKKK",
    "...................................................KKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const pen = t * Math.PI / 24;
    const mark = pulse(t, 3, 22, 24, 39);
    const x = Math.round(4 * mark - 2);
    const y = t < 27 ? Math.round(1.2 * Math.sin(pen * 6)) : -Math.round(2 * pulse(t, 27, 33, 38, 47));
    tilt(pencil, 50, 50, .03 * Math.sin(2 * pen), x, y);
    return canvas;
  };
})();
return pencil_16bit;
},
function(){
const notebook_16bit = (() => {
  // ノート　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", a: "#152963",
    b: "#18469d", c: "#1a81e4", d: "#56bcff", n: "#abe9ff"
  };

  const pages = { x: 2, y: 0, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKbbSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSbKKK.",
    "KKKbcSWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCSbKKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCACBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBaKK",
    "KKacBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKacBCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBaKK",
    "KKaccBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBbaKK",
    "KKabcBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBbbaKK",
    "KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK",
    ".KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const cover = { x: 3, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK..",
    ".KbddnnnnnnnnnnnnnnnnnnnnnddddddddddddbbK.",
    "KacdddddddddWWWWWdddddddddddddddddddddcbaK",
    "KacdddddaadnnnnnnnnnnnnnddddddddddddddcbaK",
    "KabbbbbbaadnnnnnnnnnnnnnddddddddddcccccbaK",
    "KabbbbbbaaddcdddddddddddddddddcccccccccbaK",
    "KabbbbbbaaddcdddddddddddccccccccccccAccbaK",
    "KabbbbbbaaddccddddccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccAccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddcccccccccccccccccccccccccccbaK",
    "KabbbbbbaaddccccccccccccccccccccccccccbbaK",
    "KabbbbbbaaddccccccccccccccccccccccccbbbbaK",
    "KabbbbbbaaddccccccccccccccccccccccbbbbbbaK",
    "KabbbbbbaaddccccccccccccccccccbbbbbbbbbbaK",
    "KabbbbbbaaddccccccccccccbbbbbbbbbbbbbbbbaK",
    "KabbbbbbaaddcbbbbbbbbbbbbbbbbbbbbbbbbbbbaK",
    ".KbbbbbbaaddbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    ".KbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const binding = { x: -3, y: 2, rows: [
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK...",
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK...",
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK...",
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK...",
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK...",
    "..KKKKKKKKKK...",
    ".KDDDDDDDDDDK..",
    "KDDCWWWCCCSDDK.",
    "KDBCWWWCCCSSDKK",
    "KDBSSSSSSSSDDK.",
    ".KDDDDDDDDDDK..",
    "..KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 8, 1, 1);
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
    const t = frame % 62;
    const turn = pulse(t, 6, 22, 25, 44);
    const scale = 1 - .19 * turn;
    paint(pages);
    stretch(cover, 5, 22, scale, 1);
    if (turn > .25) {
      const x = 5 + Math.round(38 * scale);
      for (let j = 2; j <= 41; j++) {
        dot(x - 1, j, "d");
        if (j < 12) dot(x - 2, j, "n");
      }
    }
    paint(binding);
    return canvas;
  };
})();
return notebook_16bit;
},
function(){
const book_16bit = (() => {
  // 本　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#76162c", E: "#a62329", R: "#cf3632",
    P: "#ff8980", j: "#401824", H: "#651c1c", J: "#9c3425",
    O: "#b54e27", T: "#cd8d3a", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffd586", F: "#ffeec4"
  };

  const block = { x: -2, y: -2, rows: [
    "................................KKKK.....................",
    "..............................KKKKKKK....................",
    "...........................KKKKKKMMKKK...................",
    "........................KKKKKKKMEEMMKK...................",
    "......................KKKKKKMEEEEEEMKKK..................",
    "...................KKKKKKMMEEEEEEEEMMKKK.................",
    "................KKKKKKKMEEEEEEEEEEEEMMKK.................",
    "..............KKKKKKMEEEEEEEEEEEJJEEEMKKK................",
    "...........KKKKKKMMEEEEEEEEEEJJIIJJEEMMKK................",
    "........KKKKKKKMEEEEEEEEEEJJIIIIIIJEEEMKKK...............",
    "......KKKKKKMEEEEEEEEEEJJIIIIIIFFIIJEEMMKKK..............",
    "...KKKKKKMEEEEEEEEEEJJIIIIIIIFFFFFIJJEEMMKK..............",
    ".KKKKKKMEMMEEEEEEJJJIIIIIIIFFFFFFFFIJEEEMKKK.............",
    "KKKKMMMJHHMMEEJJJIIIIIIIFFFFFFFFFFFIIJEEMMKKK............",
    "KKMMMJJJHHMMJJIIIIIIIIFFFFFFFFFFFFFFIIJEEMMKK............",
    "KKMHJJJJJHHMMIIIIIIFFFFFFFFFFFFFFFFFFIJEEEMKKK...........",
    "KKMHJJJJJHHMMIIIIFFFFFFFFFFFFFFFFFFFFFIJEEMMKK...........",
    "KKMHHJJJJJHHMMIFFFFFFFFFFFFFFFFFFFFFFFIIJEEMKKK..........",
    "KKMHHJJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFIIEEMMKKK.........",
    "KKMMHHJJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFIJEEMMKK.........",
    "KKMMHHJJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFIJEEMKKK........",
    "KKMMHHHJJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFIIEEMMKKK.......",
    "KKMMHHHJJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFIIEEMMKK.......",
    "KKMMHHHHGJJJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFIJEEMKKK......",
    "KKMMMHHHGGGJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIEEMMKK......",
    "KKMMMHHGGGGGJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFIIEEMKKK.....",
    "KKKMMMHGGGGGGJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIIEMMKKK....",
    ".KKMMMGGGGGGGJJHHMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIEEMMKK....",
    ".KKKMMGGGGGGGGJHHMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIEEMKKK...",
    "..KKMMMGGGGJJJJJHMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIIEMMKKK..",
    "..KKMMMGGGHJJJJJHHMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFIIEMMKK..",
    "..KKKMMMGGHJJJJJJHMMMFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTEMKKK.",
    "...KKMMMGHHJJJJJJHHMMMFFFFFFFFFFFFFFFFFFFFTTTTTTTTTEMMKK.",
    "...KKKMMMHHHJJJJJJHMMMFFFFFFFFFFFFFFFTTTTTTTTTTTTTTTEMKKK",
    "....KKMMMHHHJJJJJJHHMMMFFFFFFFFFTTTTTTTTTTTTTTTTTTTTEMMKK",
    "....KKMMMMHHHJJGGGGHMMMFFFTTTTTTTTTTTTTTTTTTTTTTTTTTEEMKK",
    "....KKKMMMHHHJGGGGGHHMMMTTTTTTTTTTTTTTTTTTTTTTTTTTFIEEMKK",
    ".....KKMMMHHHHGGGGGGHMMMTTTTTTTTTTTTTTTTTTTTTTTFFFFIEEMKK",
    ".....KKKMMMHHGGGGGGGHHMMMTTTTTTTTTTTTTTTTTTFFFFIIFFIEEMKK",
    "......KKMMMHGGGGGGGJJHMMMTTTTTTTTTTTTTTTFFFFIIIFFFFIEEMKK",
    "......KKMMMMGGGGGJJJJHHMMMTTTTTTTTTTTFFFIIIIFFTTFIIIEEMKK",
    "......KKKMMGGGGGJJJJJJHMMMTTTTTTTFFFFIIIFFTTTTIIIIIIEEMKK",
    ".......KKMMMGGGHJJJJJJHHMMMTTTFFFFIIIFRRMTIIIIIIIIJJEEMKK",
    ".......KKMMMGGGHJJJJJJJHMMTFFFFIIIFRRRRRMIIIIIJJJJEEMMMKK",
    ".......KKKMMMGHHHJJJJJJMMMFIIIIFMRRRRRRRMIIJJJEEEMMMMKKKK",
    "........KKMMMGHHHJJJJJMMMIIFFFFFMRPRRRRRMJJEEEMMMMKKKKKK.",
    "........KKKMMMHHHHJJJMMMMFFFIIIIMRPRRRRRMEEMMMMKKKKKKK...",
    ".........KKMEMMHHHJHMMMMFIIIIIIIMRPRRRRRRMMMKKKKKKK......",
    ".........KKMMMMHHHHHMMMMIIIIJJJJMRPRRRRRRMKKKKKK.........",
    ".........KKKMEMMHHHHHMMIIJJJEEEEMRPRRRRRRMKKK............",
    "..........KKMMEMHHHHHMMJJEEEEEEMMRRRRMRRRMKK.............",
    "..........KKKMEMMMHHHMMEEEEEMMMKMRRRMMMMRMKK.............",
    "...........KKMMMMMMMMMMEEMMMKKKKMRRMMKMMMMKK.............",
    "...........KKKKMMMMMMMMMMKKKKKKKMRMMKKKKMMKK.............",
    "............KKKKKKKMMMKKKKKKK.KKMMMKKKKKKKKK.............",
    "..............KKKKKKKKKKKK....KKMMKKK..KKKK..............",
    "..................KKKKK.......KKMKKK.....................",
    "..............................KKKKK......................",
    "...............................KKK......................."
  ] };

  const cover = { x: -1, y: -1, rows: [
    "..................................KK..................",
    "...............................KKKjjK.................",
    "............................KKKjjJJjjK................",
    "..........................KKjjJJJEEJjK................",
    ".......................KKKjJJIIEEEEEjjK...............",
    "....................KKKjjJIIIEEEMMEEJjK...............",
    ".................KKKjjJJIIEEEEMRRMMEEjjK..............",
    "..............KKKjjJJIIIEEEMMRRRRRMEEJjK..............",
    "...........KKKjjJJIIIEEEEMRRRRRRRRMMEEHjK.............",
    ".........KKjjJJJIIEEEEMMRRRRRRRRRRRMEEJjjK............",
    "......KKKjjJJIIIEEEEMMRRRRRRRRRRRRRMMEEHjK............",
    "...KKKjjJJJIIEEEEMMRRRRRRRRRRRRRRRRRMEEJjjK...........",
    ".KKjJJJJJJHHEEEMMRRRRRRRRRRRRRRRRRREMMEEJjK...........",
    "KjJJJOOJJJHHHMMRRRRRRRRRRRRRRRRRRREEMMEEJjjK..........",
    "KjHJJOOOJJGGHEMRRRRRRRRRRRRRRRRRREEEEMMEEJjK..........",
    "KjHJJJOOGYGGGHMMRRRRRRRRRRRRRRREEEEEEMMEEJHjK.........",
    "KjHHJJGYYYYGGHEMRRRRRRRRRRRRRREEEEEEEEMMEEJjjK........",
    "KjjHGYYYYYYGGGHMMRRRRRRRRRRRREEEEEEEEEMMEEEHjK........",
    ".KjHHGYYYYGGGGHEMRRRRRRRRRRREEEEEEEEEEEMMEEJjjK.......",
    ".KjjHGYYGGGGJHHHMMRRRRRRRRREEEEEEEEEEEEEMEEEHjK.......",
    "..KjHHGGGGOJJJHHEMRRRRRRRREEEEEEEEEEEEEEMMEEJHjK......",
    "..KjjHGGJOOJJJHHHMMRRRRRREEEEEEEEEEEEEEEEMEEEHjK......",
    "...KjHHJJOOOJJJHHEMRRRREEEEEEEEEEEEEEEEEEMMEEJHjK.....",
    "...KjjHJJJOOJJJHHHMMRREEEEEEEEEEEEEEEEEEEEMEEEJjK.....",
    "....KjHHJJOOOJJJHHEMREEEEEEEEEEEEEEEEEEEEEMMEEJHjK....",
    "....KjjHJJJOOJJJHHHMMEEEEEEEEEEEEEEEEEEEEEEMEEEJjjK...",
    ".....KjHHJJOOOJJJHHEMEEEEEEEEEEEEEEEEEEEEEEMMEEJHjK...",
    ".....KjjHJJJOOJJJHHHMMEEEEEEEEEEEEEEEEEEEEEEMEEEJHjK..",
    "......KjHHJJOOOJJJHHEMEEEEEEEEEEEEEEEEEEEEEEMMEEJHjK..",
    "......KjjHJJJOOJJJHHHMMEEEEEEEEEEEEEEEEEEEEEEMEEEJHjK.",
    ".......KjHHJJOOOJJJHHEMEEEEEEEEEEEEEEEEEEEEMMMMEEJHjK.",
    ".......KjjHJJJOOJJJHHHMMEEEEEEEEEEEEEEEEMMMMTTEEEEJHjK",
    "........KjHHJJOOOJJGGHEMEEEEEEEEEEEEEMMMMTTTEEEEJHHHjK",
    "........KjjHJJJOOGGYYGHMMEEEEEEEEEMMMMTTTEEEEJHHHHHHjK",
    ".........KjHHJJGGYYYYGHEMEEEEEEMMMTTTTEEEEJHHHHHHHjjjK",
    ".........KjjHGGYYYYYGGGHMMEEMMMTTTEEEEEJHHHHHHHjjjjKK.",
    "..........KjHHGYYYGGGGGHEMMMTTTEEEEJJHHHHHHjjjjjKKK...",
    "..........KjjHGGGGGGGJHHHMTTEEEEJJHHHHHHjjjjjKKK......",
    "...........KjHHGGGGOJJJHHEEEEJJHHHHHHjjjjjKKK.........",
    "...........KjjHGGJOOJJJHHHJJHHHHHjjjjjjKKK............",
    "............KjHHJJOOOJJJHHHHHHjjjjjjKKK...............",
    "............KjjHJJJOOJHHHHHjjjjjKKKK..................",
    ".............KjHHJJHHHHjjjjjjKKK......................",
    ".............KjjjHHHjjjjjjKKK.........................",
    "..............KjjjjjjjjKKK............................",
    "...............KKjjjKKK...............................",
    ".................KKK.................................."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lift = pulse(t, 9, 23, 28, 47);
    paint(block);
    const angle = -.079 * lift;
    tilt(cover, 9, 23, angle, -Math.round(lift), -Math.round(lift));
    return canvas;
  };
})();
return book_16bit;
},
function(){
const mug_16bit = (() => {
  // マグカップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#514968", S: "#8180a0", A: "#a7b5d3",
    C: "#dce9fb", W: "#fffcf6"
  };

  const cup = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKK..............................",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK.......................",
    ".......KKKKKKKKKKKWWWWWWWWWKKKKKKKKKKK....................",
    ".....KKKKKKCWWWWWWWWWWWWWWWWWWWWWCKKKKKK..................",
    "...KKKKKCWWWWWWWWWBBBBBBBBBWWWWWWWWWCKKKKK................",
    "..KKKKWWWWWWBBBBBBBBBBBBBBBBBBBBBWWWWWWKKKK...............",
    ".KKKCWWWWBBBBBBBBSSSSSSSSSSSBBBBBBBBWWWWCKKK..............",
    "KKKCWWWBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBWWWCKKK.............",
    "KKCWWWWBSSSSSSSSSSSSAAAAAAAAASSSSSSSSBWWWWCKK.............",
    "KKCWWWBSSSSSSSAAAAAAAAAAAAAAAAAAAAASSSBWWWCKKKKK..........",
    "KKCWWWSSSSSSAAAAAAAAAAACCCCCCCCCAAAAASSWWWCKKKKKKK........",
    "KKBCWWWSSSSAAAAAAAACCCCCCCCCCCCCCCCCAAWWWCBAAAAKKKKK......",
    "KKBBCWWWSSSSAAAAAACCCCCCCCCCCCCCCCCCCWWWCBBCCCCAAKKKK.....",
    "KKBABBWWWWWSSSAAAAACCCCCCCCCCCCCCCCCWWWBBSBCWWWCCAAKKK....",
    "KKBAWBBBCWWWWWWWWSSSAAACCCCCCCCCWWWWCBBBASBWWWWWWWWAKKK...",
    "KKBAWWBBBBBCWWWWWWWWWWWWWWWWWWWWWCBBBBBAASBWWWWWWWWWAKK...",
    "KKBAWWWWWBBBBBBBBBWWWWWWWWWBBBBBBBBBCAAAASBBBWWWWWWWWKKK..",
    "KKBAWWWWWWWWBBBBBBBBBBBBBBBBBBBBBCCCCAAAASBKKKBWWWWWWWKKK.",
    "KKBACWCCWWWWWWWWWWBBBBBBBBBWWWWWWCCCCAAAASBKKKKKWWWWWWAKK.",
    "KKBACWCCCCCCWWWWWWWWWWWWWWWWWWWWCCCCCAAAASBKKKKKKWWWWWAKK.",
    "KKBACWCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBKK..KKBWWWWAKK.",
    "KKKACWCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBKK..KKKWWWWWKKK",
    ".KKBCWWCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBKK...KKSWWWWAKK",
    ".KKBAWWCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAASBKKK...KKKWWWWAKK",
    ".KKBAWWCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAASBKK.....KKSWWWAKK",
    ".KKBAWWCCCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAASBKK.....KKSWWWAKK",
    ".KKBAWWCCCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAASBKK.....KKSWWAAKK",
    ".KKBAWWCCCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAASBKK....KKKSWWABKK",
    ".KKBACWCCCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAASBKK....KKSSWWAKKK",
    ".KKBACWCCCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAASBKK...KKKSWWAAKK.",
    ".KKBACWWCCCCCCWWWWWWWWWWWWWWWWWCCCCCCAAASBKK...KKSSWCAAKK.",
    ".KKBACWWCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBKK.KKKKSWCAABKK.",
    ".KKBACWWCCCCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBKKKKKKSWCAABKKK.",
    ".KKBSCWWCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAAASBSKKKSSCAAAABKK..",
    ".KKBBACWCCCCCWWWWWWWWWWWWWWWWWWCCCCCAAAASBBSSSCAAAAABKKK..",
    ".KKKBACCWCCCCWWWWWWWWWWWWWWWWWWCCCCAAAASSBAAAAAAAAABKKK...",
    "..KKBAACCWCCCWWWWWWWWWWWWWWWWWCCCCCAAAASBBAAAAAAABBKKK....",
    "..KKBSACCCWWCWWWWWWWWWWWWWWWWCCCCCAAAASSBBAAAAABBBKKK.....",
    "..KKBBAACCCCWWWWWWWWWWWWWWWWCCCCCAAAAASSBBBBBBBBKKKK......",
    "..KKKBSAACCCCCWWWWWWWWWWWWWCCCCCAAAAASSBBBBBBBKKKKK.......",
    "...KKKBSAAACCCCCWWWWWWCCCCCCCCCAAAAAASSBKKKKKKKKK.........",
    "....KKBSSSAACCCCCCCCCCCCCCCCCCAAAAAASSBBKKKKKKK...........",
    "....KKKBSSSAAACCCCCCCCCCCCCAAAAAAASSBBBKKK................",
    ".....KKKBBSSSAAAAACCCCCAAAAAAAAASSSBBBKKK.................",
    "......KKKABBSSSAAAAAAAAAAAAASSSSSBBBKKKK..................",
    "......KKBBAABBSSSSAAAASSSSSSSSBBBBBBBKK...................",
    "......KKKBBAAABBBBBSSSSSSSBBBBBBAABBKKK...................",
    ".......KKKBBBAAAAAAABBBBBBBAAAAABBBKKK....................",
    "........KKKKBBBBBBAAAAAAAAABBBBBBKKKK.....................",
    ".........KKKKKKKKKBBBBBBBBBKKKKKKKKK......................",
    "...........KKKKKKKKKKKKKKKKKKKKKKK........................",
    ".................KKKKKKKKKKK.............................."
  ] };

  const gloss = { x: 6, y: 18, rows: [
    "WW..................",
    "WWWW................",
    "WWWW................",
    "WWWW................",
    "WWWWWW..............",
    "WWWWWW..............",
    "WWWWWW..............",
    "WWWWWW..............",
    "WWWWWW..............",
    "WWWW................",
    "WWWW................",
    "WWWW................",
    ".WWW................",
    ".WWW................",
    "..W.................",
    "..W.................",
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "....................",
    "..........AAAAAAAAAA"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    paint(cup);
    const x = Math.round(2 * Math.cos(a) + 1);
    paint(gloss, x);
    const reflection = Math.round(3 * Math.sin(a));
    span(13 + reflection, 13, 11, "W");
    span(16 + reflection, 14, 7, "W");
    return canvas;
  };
})();
return mug_16bit;
},
function(){
const glass_16bit = (() => {
  // コップ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#415174", S: "#719bc6", A: "#97ceeddc",
    C: "#cef5ffe9", W: "#efffff", x: "#96d9fc48"
  };

  const wall = { x: -2, y: -2, rows: [
    ".................KKKKKKKKKKKKK..................",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".......KKKKKKKKKKKBBBBBBBBBBBKKKKKKKKKKK........",
    ".....KKKKKKKBBBBBBWWWWWWWWWWWBBBBBBKKKKKKK......",
    "...KKKKKBBWWWWWWWWSSSSSSSSSSSWWWWWWWWBBKKKKK....",
    "..KKKKBWWWWSSSSSSSSSSSSSSSSSSSSSSSSSWWWWBKKKK...",
    ".KKKBWWWSSSSSSSSSxxxxxxxxxxxxxSSSSSSSSSWWWBKKK..",
    "KKKBWWWSSSxxxxxxxxxxxxxxxxxxxxxxxxxxxSSSWWWBKKK.",
    "KKBWWWSxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxSWWWBKKK",
    "KKBCWWxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxWWCBBKK",
    "KKBBCWWxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxWWCBBBKK",
    "KKBBCCCWWWxxxxxxxxxxxxxxxxxxxxxxxxxxxWWWCCCBSBKK",
    "KKBSBBCCWWWWWWWWWxxxxxxxxxxxxxWWWWWWWCCCCBBASBKK",
    "KKBSxxBBWWWWWCCCCCWWWWWWWWWWWCCCCCCCCCCBBAAASBKK",
    "KKKSxAACBBWWWWWCCCCCCCCCCCCCCCCCCCCCBBBxAAAASKKK",
    ".KKBSAACCCAxWWWBBBCCCCCCCCCCCBBBBBBxxxxxCAAABKK.",
    ".KKBSAACCCCCAxxxxxBBBBBBBBBBBxxxxxxxxxCCCAASBKK.",
    ".KKBSAACCCCCAxxxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK.",
    ".KKBSAACCCCCAxxxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK.",
    ".KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK.",
    ".KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK.",
    ".KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxxxCCCCAASBKK.",
    ".KKBSxAACCCCCxxxxxxxxxxxxxxxxxxxxxxxxCCCAAASBKK.",
    ".KKKSxAACCCCCxxxxxxxxxxxxxxxxxxxxxxxxCCCAAASKKK.",
    "..KKBSAACCCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSAACCCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSAACCCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSAAACCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK..",
    "..KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxCCCCAASBKK..",
    "..KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxxxCCCCAASBKK..",
    "..KKBSSAACCCCAxxxxxxxxxxxxxxxxxxxxxxCCCCAASBKK..",
    "..KKKBSAACCCCAxxxxxxxxxxxxxxxxxxxxxxCCCCASBKKK..",
    "...KKBSAACCCCCxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK...",
    "...KKBSAACCCCCxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK...",
    "...KKBSAAACCCCxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK...",
    "...KKBSAAACCCCxxxxxxxxxxxxxxxxxxxxxxCCCAASBKK...",
    "...KKBSAAACCCCAxxxxxxxxxxxxxxxxxxxxCCCCAASBKK...",
    "...KKBSxAACCCCAxxxxxxxxxxxxxxxxxxxxCCCCAASBKK...",
    "...KKBSxAACCAxxxxxxxxxxxxxxxxxxxxxxCCCCAASBKK...",
    "...KKBSSAAAxxxxxxxxxxxxxxxxxxxxxxxxxACAASSBKK...",
    "...KKKBSAAxxxxxxxxxxxxxxxxxxxxxxxxxxxAAASBKKK...",
    "....KKBSAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxAASBKK....",
    "....KKBACAxxxxxxxxxxxxxxxxxxxxxxxxxxxAAASBKK....",
    "....KKBSACCxxxxxxxxxxxxxxxxxxxxxxxxCCCCSSBKK....",
    "....KKBSACCCCCCCxxxxxxxxxxxxxxxxxCCCCCASSBKK....",
    "....KKKBSSCCCCCCCCCCCCCCCCCCCCCCCCCCASSSBKKK....",
    ".....KKKBSSSCWWWWWWCCCCCCCCCCCCCCCSSSSSBKKK.....",
    "......KKKBBSSWWWWWWWWWWWWCCCCCCCSSSSSBBKKK......",
    ".......KKKBBBSSSSSWWWWWWWSSSSSSSSSSBBBKKK.......",
    "........KKKKBBBBBSSSSSSSSSSSSSSBBBBKKKKK........",
    ".........KKKKKKKBBBBBBBBBBBBBBBKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK............",
    "...............KKKKKKKKKKKKKKKKK................"
  ] };

  const shineGlass = { x: 6, y: 14, rows: [
    "WW............................",
    "WWWW..........................",
    "WWWW......CC..................",
    "WWWW.....CCC..................",
    "WWWW....CCC...................",
    ".WWWW..CCC....................",
    ".WWWW.CCC.....................",
    ".WWWW.CC......................",
    ".WWWW........................C",
    ".WWWW.......................CC",
    ".WWWW.......................CC",
    ".WWWW......................CCC",
    ".WWWW......................CC.",
    ".WWWWW.....................CC.",
    ".WWWWW.....................CC.",
    "..WWWW....................CCW.",
    "..WWWW....................CCW.",
    "..WWWW....................CCW.",
    "..WWWW....................CWC.",
    "..WWW.....................CW..",
    "..WWW.....................CW..",
    "...W.....................CCW..",
    "...W.....................CWC..",
    "...WWW...................CW...",
    "...WWW....................W...",
    "...WWW........................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 60;
    paint(wall);
    const x = Math.round(2 * Math.sin(t * Math.PI / 30));
    paint(shineGlass, x);
    span(15 + 2 * x, 13, 9, "W");
    span(16 + 2 * x, 42, 6, "C");
    return canvas;
  };
})();
return glass_16bit;
}
]);
