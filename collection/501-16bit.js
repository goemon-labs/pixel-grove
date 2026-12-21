window.pixelBatch("501-16bit",[
function(){
const fencer_16bit = (() => {
  // 白銀のフェンシング選手　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", a: "#202e63", b: "#2a56ae",
    n: "#bcf4ff"
  };

  const backLeg = { x: -1, y: 31, rows: [
    "..........KKKKKKKKKKK.",
    ".........KBBBBBBBBBBBK",
    ".........KBAAAABBBBBBK",
    "........KBBAWWAAAAABBK",
    "........KBAWWWWWAABBK.",
    ".......KBBAWWWWAAABBK.",
    ".......KBAWWWWWAABBBK.",
    ".......KBAWWWWAABBBBK.",
    "......KBAWWWWAABBBBK..",
    "......KBAWWWAAABBBBK..",
    "......KAWWWWAABBBBK...",
    ".....KBAWWWABBBBBK....",
    "...KKKAWWWBBBBBBK.....",
    "..KBBBBBBBBBBBKK......",
    ".KBWWWWWCCCCBK........",
    "KDAAAEEEEEEABDK.......",
    "KDBAAEEEEEEBBDK.......",
    ".KDBBBBBBBBBDK........",
    "..KDDDDDDDDDK.........",
    "...KKKKKKKKK.........."
  ] };

  const lead = { x: 12, y: 31, rows: [
    "...KKKKKKKKKKK...........",
    "..KBBBBBBBBBBBK..........",
    "..KBAAAAAAAAAABK.........",
    ".KBBAWWWWWWWWWAK.........",
    ".KBBAAWWWWWWWWABK........",
    ".KBAAAAAWWWWWWWABK.......",
    "KBBAAAAAAWWWWWWABBK......",
    "KBBBBAAAAAAWWWWWABK......",
    ".KKBBBBBBAAWWWWWABBK.....",
    "...KKKKBBBASSSSSSBBK.....",
    ".......KBBAAWWWAABBK.....",
    "........KBBAWWAAABBK.....",
    "........KBBAWAAAABBKKK...",
    "........KBBABBBBBBBBBBK..",
    "........KBBBWWWWWCCCCCBK.",
    ".........KDAAAAAAEEEEEBDK",
    ".........KDBAAAAAEEEEEBDK",
    "..........KDBBBBBBBBBBDK.",
    "...........KDDDDDDDDDDK..",
    "............KKKKKKKKKK..."
  ] };

  const coat = { x: -2, y: -2, rows: [
    "................KKKKKKK.............",
    ".............KKKSSSSSSSKKK..........",
    "...........KKSSAWWWWWBBBBBKK........",
    "..........KSAWWWWWWBBBaaaaaBKK......",
    ".........KSWWWWWWBBBaaaaaaaaaBK.....",
    "........KSWWWWWWBBaaaaaaDbaaaaaK....",
    ".......KSWWWWWWBBaaaaaDbbbbaaaaaK...",
    "......KBWWWWWWBBaaaaDbAASbbbbaaaaK..",
    "......KWWWWWWWBBaaDbbAAASbbbbbaaaK..",
    ".....KBWWWWWWBBaaaDbAAASbbbbbbbaaaK.",
    ".....KWWWWWWWBBaaabAAASSbbbbbbDDaaK.",
    ".....KWWWWWWWBBaaDbAASSbbbbbDDDDaaK.",
    "....KBWWWWWWBBaaabbSSSbbbbDDDDDDaaaK",
    "....KBWWWWWWBBaaabbSSbbbbbDDDKKKKKaK",
    "....KBWWWWWWBBaabbSSSbKKKKKKKKKWKKaK",
    "....KBSWWWWWBBaabSKKKKKCCCKKKWWDDaaK",
    "....KBSWWWWWBBaaDSKKKCCCCCDDDDDDDaaK",
    ".....KBSWWWWWBBaDDDbbCCCDDDDDDDDDaK.",
    "....KKBSSWWWWBBaaDDDDbDDDDDDDDDDaaK.",
    "...KSSBBSSWWWBBaaDDDDDDDDDBBBDDDaaK.",
    "..KAAAABSSSWWWBBaaDDDDDBBBDDDDDaaK..",
    ".KAWWCABBSSSAWBBaaDDDDDDDDDDDDaaaK..",
    ".KCWWCCABBSSSSSBBaaDDDDDDDDDDDaaBK..",
    "KBACCCAAABBSSSSSBBaDDDDDDDDDDaaBK...",
    "KBAAAAAAABBMMERRRRBBaaaaaaaaaBKK....",
    "KBAAAAAAABWMMERRRRRRRRaaaaaBBK......",
    ".KBAAAAABWWMMEEEERRRRRRRREEBKK......",
    ".KBBSSSBBWWWSMMMEEEEERRRREEEEEK.....",
    "..KBBBBBCWWBAAAMMMMMEEEEEEEEEEK.....",
    "...KBBBCCCCBAAAAAMMMMMMMMEEEEEK.....",
    "...KBBBBCCCBAAAAAAAAMMMMMMWSBK......",
    "....KBBBBBCBAAAAAAAAAWMMMMWSBK......",
    ".....KKBBBBBAAAAAAAAAWWWWWWSBK......",
    ".......KKBBBSAAAAAAAAWWWWWWSBK......",
    ".........KKBBSAAAAAAAWWWWWWBK.......",
    "...........KKBSAAAAAAAAASSBK........",
    "...........KBBBBBBBBBBBBBBBBK.......",
    "...........KBBBBBBBBBBBBBBBBK.......",
    "............KKKKBBBBBBBBKKKK........",
    "................KKKKKKKK............"
  ] };

  const foil = { x: 12, y: 22, rows: [
    ".......................KKK.................",
    ".....KKK..............KSSSK................",
    "..KKKSSSKK........KKKKCCCAAK...............",
    ".KAAAAAAASK..KKKKKSSSCCCCCSSK..............",
    ".KACWWCCASSKKWWWWAAASCWWCCSAK.....KKKKKKKK.",
    "KAACWWCCAASWWWWWAAAABCWWCCSABKKKKKWWWWWWWSK",
    "KAACCCCCAASBWWWDSAAABACCCAASBWWWWWSSSSSSSSK",
    "KAAAAAAAAASBWWWDSSSSBAAAAAASBSSSSSSKKKKKKK.",
    "KBAAAAAAASSBWWWDDSSSBAAAAAASBDKKKKK........",
    ".KAAAAAAASBAAAAADDSSBSAAAAASBK.............",
    ".KBBBSSSBBBAAAAADDDDDBAAAAABK..............",
    "..KBBBBBBBBBBBBBBBDDDBBSSSBBK..............",
    "...KKBBBBBBBBBBBBBBKKKBBBBBK...............",
    ".....KKKKKKKKKKKKKK...KBBBK................",
    ".......................KKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const beat = (t + 17) % 48;
    const k = Math.max(0, Math.min(1, (beat - 12) / 5, (35 - beat) / 11));
    const x = Math.round(5 * k), y = Math.round(3 * k);
    paint(backLeg);
    paint(lead, x);
    tilt(coat, 16, 34, .14 * k, Math.round(3 * k), y);
    tilt(foil, 18, 29, -.46 * (1 - k), x, y);
    if (beat >= 17 && beat <= 22) shine(57, 30, 2, "n");
    return canvas;
  };
})();
return fencer_16bit;
},
function(){
const florabbit_16bit = (() => {
  // 花冠の空うさぎ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    H: "#733828", G: "#ffbf2f", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const tail = { x: -1, y: 22, rows: [
    ".KK.....................",
    "KNNKKK..................",
    "KNNNNNKK................",
    ".KNLNNNNK...............",
    ".KNNLNNNNK..............",
    "..KNNLNNNK..............",
    "..KNNNLNNNK.............",
    "...KNNNNNNKK............",
    "...KNNNNNNNUK...........",
    "...KUUUVVVUUUK..........",
    "..KVUUVKKKKKK...........",
    "..KUUVK.................",
    ".KVUUK..............KKK.",
    ".KVUUK............KKNNNK",
    ".KVVUUK...KKKK..KKNLLNNK",
    "..KVUUUKKKUUUVKKNLLNNNNK",
    "..KVVUUUUUUUVVNLLNNNNNK.",
    "...KVVVUUUVVNLLNNNNNKK..",
    "....KVVVVVVVNNNNNNKK....",
    ".....KKVVVKKNNNNKK......",
    ".......KKK..KKKK........"
  ] };

  const bunny = { x: 10, y: -1, rows: [
    "..........................KK..........",
    "........KK..............KKMMKKK.......",
    ".....KKKMMK............KMMrrMMMKK.....",
    "...KKMMMrrMK.........KKMMrrrprMMMK....",
    "..KMMMrrprrMKK......KMMrrrpppprrMK....",
    "..KMrrpuuprrrMK....KMMrrpppuuprrMK....",
    "..KMrppuuuurrrMK...KMrrppppuupprMK....",
    "..KMrpuuuuuuprMMK..KMrrpppuuuppMMK....",
    "...KMruuuuuupprMK..KMrrpppuupprMMK....",
    "...KMrpuuuuuuppMMKKKMrrppuuupprMMK....",
    "...KMrpppuuuupppMKppprrppuupprrMMK....",
    "...KMrrpppuuuupppuuuuupruuupprMMK.....",
    "....KMrrppppuupppuuGGGppruppprMMK.....",
    ".....KMrrrpppprppuuYYYpprMrrrMMK......",
    "......KMMrrppuupppHYYYHprMurrMMK......",
    ".......KMMrrMuuMpppYYYprMMurrMZK......",
    "........KMMrMuuuMMppHrrMMuurrMZZK.....",
    "........KMMMMMrrrMMMMMMMMrrrMMXZZK....",
    ".........KMXzMMMMMzMMMzzMMMMMXXXZZK...",
    ".........KXXzzMMMzzzzzzzzMMMXXXXXZZK..",
    ".........KXzzzzzzzzzzzzzzzXXXXXXXZZK..",
    "........KZXXzzzzzKKKKzzzzXXXXXKKKZZZK.",
    "........KXXXzzzzKKKWWKzzzXXXXKKWWKZZK.",
    ".......KQXXXXXXzKKKWWKzWWWWWXKKWWKZZQK",
    ".......KQXXXXXXzKKKKKKWWWWWWWKKKKKZZQK",
    ".......KQXXXXXXXKKKKKKWWWWWWWKKKKKZZQK",
    ".......KXXXXXXXXKKKKKKWWWWWWWKZZZKZZQK",
    "......KXXXXXXXXXKZZZZKWWWWWWWWKKKWWZQK",
    ".....KXXXXXXXXXWWKKKKWWWWmmmWWWppppWK.",
    "....KXXXXXXXXXpppppWWWWWWmmmWWWppppWK.",
    "...KXXzzXXXXXXpppppWWWWWWWQWWWWWWWWWK.",
    "..KZXXzzzzXXXXXXWWWWWWWWQQWQQWWWWWWK..",
    "..KXXXzzzzzQXXXXXWWWWWWWWWWWWWWWWWK...",
    "..KXXXXzzzzzQQXXXXWWWWWWWWWWWWWWWK....",
    ".KQXXXXXzzzzzQQQXXZWWWWWWWWWWWWWK.....",
    ".KQZXXXXXXXXXCQQQQQZZZZWWWWWQQQK......",
    ".KQzzzzzzzzzXCWWQQQQQQQQQQQQQXK.......",
    ".KzzzzzzzzzzzXWWWWWWQQQQQZZZZZXK......",
    "KzzzzzzzzzzzzzXWWWWWWZZZZzzzZZXQK.....",
    "KzzzzzzzzzzzzzXQWWWWWZZzzzzzzzXQK.....",
    "KzzzzzzzzzzzzzXQWWWWWQzzzzzzzzzQK.....",
    "KQzzzzzzzzzzzXQQCWWWWWQzzzzzzzQK......",
    ".KQzzzzzzzzzXQQCCCCCWWWQQzzzQQK.......",
    "..KQQQXXXXXQQQZZCCCCCCCCCQQQKK........",
    "...KQQQQQQQQQQQQQQCCCCCKKKKK..........",
    "....KKQQQQQKKQQQQQKKKKK...............",
    "......KKKKK..KKKKK...................."
  ] };

  const near = { x: -1, y: 18, rows: [
    ".KKKKKKK..................",
    "KVVVVVVVKKKKKKK...........",
    "KVNUUUVVVVVVVVVK..........",
    ".KVNLLLUUUUVVVVVK.........",
    ".KVNULLLLLLLUUNVVKK.......",
    ".KVVNUULLLLLLLLNVVVK......",
    "..KVNNUUULLLLLLLUNVVK.....",
    "..KVVNUUVUULLLLLLUNVVK....",
    "..KVVNNUUVVUULLLLUUNVK....",
    "...KVVNUUUUVUUULLLUNVVK...",
    "...KVVNNUUUUVUUUULLUNVK...",
    "...KVVVNNLNUUVVUUUUUUVVK..",
    "....KVVNNNLNNNNVUUUUUNVK..",
    "....KVVVNNNLLNNNVVNUUUVVK.",
    ".....KVVVVNNNLNNNNVNNNNVK.",
    "......KKVVVNNNNNNNNNNNNVVK",
    "........KKVVVNNNNNVVVVVVVK",
    "..........KKVVVVVVVKKKKKK.",
    "............KKKKKKK......."
  ] };

  const far = { x: 33, y: 19, rows: [
    "..................KK.",
    "...............KKKVVK",
    "...........KKKKVVUUVK",
    ".........KKVVVVUUUVK.",
    "........KVVVVUUULLVK.",
    ".......KVVVUUUULLLVK.",
    ".......KVVUUUULLLVK..",
    "......KVVUUUULLLVVK..",
    ".....KVVUUULLLLUVK...",
    "....KVVVUULLLLUVVK...",
    "....KVVUULLLUUUVVK...",
    "...KVVUULLLUUUVVK....",
    "..KVVUUULLUVVVVVK....",
    ".KVVUUUVVVVVVVVK.....",
    ".KVVVVVVVVVVVKK......",
    "KVVVVVVVVVVKK........",
    ".KKKKKKKKKK.........."
  ] };

  const petal = { x: 3, y: 14, rows: [
    "....mmmm..",
    "...mppppm.",
    "..mppuupm.",
    "..mpuuuppm",
    ".mppuupppm",
    "mppuuupppm",
    ".mpuupppm.",
    "..mppppm..",
    "...mmpm...",
    ".....m...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const a = (t + 10) * Math.PI / 24;
    const dy = Math.round(2.5 * Math.sin(a));
    const wing = .46 * Math.cos(a * 2);
    tilt(far, 37, 33, -wing, 0, dy);
    tilt(tail, 19, 36, .25 * Math.sin(a - 1), 0, dy);
    paint(bunny, 0, dy);
    tilt(near, 23, 33, wing, 0, dy);
    if (t >= 5 && t < 42) {
      const age = t - 5;
      const x = Math.round(4 - age / 7 + 4 * Math.cos(a * 2));
      tilt(petal, 8, 19, 2 * a, x, age - 7);
    }
    return canvas;
  };
})();
return florabbit_16bit;
},
function(){
const rhino_16bit = (() => {
  // ちびサイ　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    I: "#ffdf9e", F: "#fff2ce", p: "#ff90b5"
  };

  const paw = { x: 23, y: 29, rows: [
    "....KKKKKK....",
    "...KBBBBBBK...",
    "..KBSSSSSSBK..",
    ".KBSSAASSSSBK.",
    "KBSSAAAASSSSBK",
    "KBSAAAAAASSSBK",
    "KBSAAAAAASSSBK",
    "KBSAAAAAASSSBK",
    "KBSAAAAAASSSBK",
    "KBSSAAAASSSSBK",
    "KBSSSAASSCCCBK",
    "KBSSSWWSCCCCCK",
    ".KBSWWWWCCCCCK",
    "..KBSWWSSCCCK.",
    "...KBBBBBBKK..",
    "....KKKKKK...."
  ] };

  const calf = { x: 0, y: 8, rows: [
    "................KKKKKKK.....................",
    "...........KKKKKBBBBBBBKKK..................",
    ".........KKSSSSSSSSSSSSSBBKK................",
    "........KSSSSSSSSSSSSSSSSSBBKK..............",
    ".......KSSSSAAAAAAASSBBSSSSBBBK.............",
    "......KSSSAAACCAAAAAABBSSSSSBBBK............",
    ".....KSSSAAACCCAAAAAASBSSSSSSBBBK...........",
    "....KSSSAACCCCAAAAAABSBSSSSSSSBBBK..........",
    "....KSSSACCCCAAAAAAABSASSSSSSSBBBBK.........",
    "...KSSSACCCAAAAAAAAABSAASSSSSSSBBBK.........",
    "...KSSSSCCAAAAAAAAAASBASSSSSSSSBBBDK........",
    "...KSSSSAAAAAAAAAAAASBASSSSSSSSBBBBK........",
    "...KSSSSSAAAAAAAAAABSBSSSSSSSSSBBBBK........",
    "..KDSSSSSSAAAAAAAAABSSSSSSSSSSSBBBBDK.......",
    "..KDSSSSSSSSAAAAAAABBSSSSSSSSSSBBBBDK.......",
    "..KDSSSSSSSSSSSSSSSBBSSSSSSSSSSBBBBDK.......",
    "..KDBSSSSSAAAAAAAAABBBSSSSSSSSBBBBBDK.......",
    "..KDBSSSSSAAAAAAAAASBBSSSSSSSSBBBBBDK.......",
    ".KDDDBSSSSAAAAAAAABBBBBSSSSSSBBBBBDK........",
    "KBBDDBBSSSAAAAAAAASSSBBSSSSSBBBBBBDK........",
    "KBBDDBBSSSAAAAAAAASSSBBBSSSBBBBBBBDK........",
    "KBBBKDBSSSAAAAAAASSSBBBBSSBBBBBBBDK.........",
    ".KBDKDBSSSAAAAAAASSSBBBBBBBBBBBBDDKKKKKKK...",
    ".KDDDKBSSSAAAAAAASSBBBBBBBBBBBBDDKKBBBBBBK..",
    "KDDDDDBSSAAAAAAASSSBBBBBBBBBBBDDKKBAAAAAABK.",
    "KDDDDDBSSAAAAAAASSSBBBBBBBBBDDDKKDSSSSSSSBDK",
    "KDDDDDBBSAAAAAASSSBBBBBBBBDDDDK.KDSSSSSSSBDK",
    ".KDDDKKBSAAAAAASSSBBBBBDDDDDKK..KDSSSSSSSBDK",
    "..KDK.KBSAAAAAASSSBBDDDDDDKK....KDSSSSSSSBDK",
    "...K..KBSAAAAASSSBBBDDSSBDK.....KDSSSSSSSBDK",
    "......KBSAAAAASSSBBSSSSSBDK.....KDSSSSSSSBDK",
    "......KBSAAACCSSWWBSSSSBBDK.....KDSSSSSSSBDK",
    "......KBSSSCCCCWWWWBBBBBDK......KDBSSSSSBBDK",
    "......KBSSSCCCCWWWWDDDDDK........KDBBBBBBDK.",
    "......KBBBBBCCBBWWKKKKKK..........KDDDDDDK..",
    ".......KKKKKKKKKKK.................KKKKKK..."
  ] };

  const head = { x: 19, y: 2, rows: [
    ".KKKK..............................",
    "KBBBBKKKK............KK............",
    "KBAAABBBBK........KKKBBK...........",
    "KBAAAAAABBK.....KKBBBBBK...........",
    "KBBAppAABBBK...KBBBBpBBK.......K...",
    "KBBApppAABBBKKKBBBBpBCBK......KBK..",
    "KBBAApppABBBBBBBBBBpBCBK......KBK..",
    ".KBBAApppBBSSSSSBBBBBCBK.....KBIK..",
    "..KBBBABSSSSSSSSSSSBCCCBK....KBIBK.",
    "...KBBSAAAAAAAAASSSBCCCBK...KBIIBK.",
    "....KSAAAAAAAAAAASBBCCCBK...KBIIBK.",
    "...KSAAAAAAAAAAAAABBCCCBBK.KBIFIIK.",
    "..KBSAAAAAAAAAAAAABCCCCCBBKKBFWWIBK",
    "..KSSAAAAAAAAAAAABBCCCCCBBKBFWWWIBK",
    ".KBSSAAAAAAAAAAAABBBCCCCBBBFWWWIIBK",
    ".KSSSAAAAAAAAAAAAASBCCCBBIFFWWFIIBK",
    ".KSSSSAAAAAAKKKKASSSSCBBIFFWWWIIBK.",
    "KDSSSSSAAAAKKKWWKSSSSSBIFFWWWIIIBK.",
    "KDSSSSSSSSSKKKWWKSAAABIFFFWWFIIIBK.",
    "KDSSSSSSSSSKKKKKKCCCCCBIFFFFIIIBBK.",
    "KDBSSSSSSSSKKKKKKCCCCCBBIIFIIIIBK..",
    "KDBSSSSSSSSKBBBBKCCCCCCBIIIIIBBBK..",
    ".KBBSSSSSSSSKKKKCCCCCCCCBIIBBBBSK..",
    ".KDBSSSSSSSSAACCCCCCCCCCBBBBBAASSK.",
    ".KDBBSSSSSPPPPPCCCCCCCCCABBAAAADSK.",
    "..KDBBSSSSPPPPPAACCCCCAADDDAAADDDBK",
    "..KDDBBBSSSBAAAAAAAAAAADDDDDAAADSBK",
    "...KDDBBBBBBSAAAAAAAAAAADDDAAASSSBK",
    "....KDDBBBBBBSAAAAAAAAAAAAAAASSSBK.",
    ".....KDDDBBBBBSAAAAADAAAAAAASSSBBK.",
    "......KDDDDBBBBSSSAAADDAASSDDDBBK..",
    ".......KKDDDDDBBSSSSSSSDDDDSSBBK...",
    ".........KKKDDDBBBBSSSSSSSBBBBK....",
    "............KKKKKBBBBBBBBBBBKK.....",
    ".................KKKBBBBBKKK.......",
    "....................KKKKK.........."
  ] };

  const puff = { x: 45, y: 23, rows: [
    "......S...",
    "...SSSWS..",
    "..SCCWWWS.",
    ".SCCWWWWWS",
    "SCCCCWWWS.",
    ".SCCCCWS..",
    "..SCCCS...",
    "...SSS...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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
    const k = (t + 8) % 54;
    const scrape = k < 26 ? Math.sin(k * Math.PI / 6) : 0;
    const snort = Math.max(0, 1 - Math.abs(k - 32) / 7);
    paint(calf);
    tilt(paw, 29, 30, .28 * scrape, 0, Math.min(0, Math.round(scrape * 3)));
    tilt(head, 28, 23, .045 * scrape - .14 * snort);
    for (let i = 0; i < 2; i++) {
      const age = k - 30 - i * 3;
      if (age >= 0 && age < 9) paint(puff, 1 + age - i * 3, -2 + age * (i ? 1 : -1) + 2 * i);
    }
    return canvas;
  };
})();
return rhino_16bit;
},
function(){
const chakram_16bit = (() => {
  // 日輪の戦輪　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const rim = { x: -1, y: -1, rows: [
    "......................KKKKKKKKK......................",
    "..................KKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKAAAAAAAKKKKKKKK...............",
    ".............KKKKKKAAAACCCCCCCAAAAKKKKKK.............",
    "............KKKKAAACCCCWWWWWCCCCCCAAAKKKK............",
    "..........KKKKAACCCWWWWWWWWWCCCCCCCCCAAKKKK..........",
    ".........KKKKAACWWCWWWWWHHHHHHCCCCCCCCAAKKKK.........",
    "........KKKAACCWWWCHHHHYYYYYYYHHHHCCCCCCAAKKK........",
    ".......KKKAACCWWWHHHYYYGGGGGGGYYYHHHCCCCCAAKKK.......",
    "......KKKAACCWWWHYYYGGGHHHHHHHGGGYYYHHCCCCAAKKK......",
    ".....KKKAACCWWWHYYGGHHHKKKKKKKHHHGGYYHHCCCCAAKKK.....",
    ".....KKAACCWWWYYGGHHKKKKKKKKKKKKKHHGGYYHCCCCAAKK.....",
    "....KKKACCWWWYYGHHKKKKKK.....KKKKKKHHGYYHCCCCAKKK....",
    "...KKKACCWWWYYGHHKKKK...........KKKKHHGYYHCCCCAKKK...",
    "...KKAACWWWYYGHKKKK...............KKKKHGYYHCCCAAKK...",
    "..KKKACWWWHYGHKKKK.................KKKKHGYHHCCCAKKK..",
    "..KKACWWWHYGHHKK.....................KKHHGYHCCCCAKK..",
    "..KKACWWHYYGHKKK.....................KKKHGYYHCCCAKK..",
    ".KKKACCCHYGHKKK.......................KKKHGYHCCCAKKK.",
    ".KKACCCHHYGHKK.........................KKHGYHHCCCAKK.",
    ".KKACCCHYGHKKK.........................KKKHGYHCCCAKK.",
    ".KKACCCHYGHKK...........................KKHGYHCCCAKK.",
    "KKKACCCHYGHKK...........................KKHGYHCCCAKKK",
    "KKACCCHYGHKKK...........................KKKHGYHCCCAKK",
    "KKACCCHYGHKK.............................KKHGYHCCCAKK",
    "KKACCCHYGHKK.............................KKHGYHCCCAKK",
    "KKACCCHYGHKK.............................KKHGYHCCCAKK",
    "KKACCCHYGHKK.............................KKHGYHCCCAKK",
    "KKACCCHYGHKK.............................KKHGYHCCCAKK",
    "KKACCCHYGHKKK...........................KKKHGYHCCCAKK",
    "KKKACCCHYGHKK...........................KKHGYHCCCAKKK",
    ".KKACCCHYGHKK...........................KKHGYHCCCAKK.",
    ".KKACCCHYGHKKK.........................KKKHGYHCCCAKK.",
    ".KKACCCHHYGHKK.........................KKHGYHHCCCAKK.",
    ".KKKACCCHYGHKKK.......................KKKHGYHCCCAKKK.",
    "..KKACCCHYYGHKKK.....................KKKHGYYHCCCAKK..",
    "..KKACCCCHYGHHKK.....................KKHHGYHCCCCAKK..",
    "..KKKACCCHHOOHKKKK.................KKKKHGYHHCCCAKKK..",
    "...KKAACCCHOOOOKKKK...............KKKKHGYYHCCSSAKK...",
    "...KKKACCCCHOOOOHKKKK...........KKKKHHGYYHCCSSSKKK...",
    "....KKKACCCCHYOOOOKKKKKK.....KKKKKKHHGYYHCCSSSKKK....",
    ".....KKAACCCCHYOOOOHKKKKKKKKKKKKKHHGGYYHCCSSSAKK.....",
    ".....KKKAACCCCHHYOOGHHHKKKKKKKHHHGGYYHHCCSSSAKKK.....",
    "......KKKAACCCCHHYYYGGGHHHHHHHGGGYYYHHCCSSSAKKK......",
    ".......KKKAACCCCCHHHYYYGGGGGGGYYYHHHCCCCSSAKKK.......",
    "........KKKAACCCCCCHHHHYYYYYYYHHHHCCCCCCAAKKK........",
    ".........KKKKAACCCCCCCCHHHHHHHCCCCCCCCAAKKKK.........",
    "..........KKKKAACCCCCCCCCCCCCCCCCCCCCAAKKKK..........",
    "............KKKKAAACCCCCCCCCCCCCCCAAAKKKK............",
    ".............KKKKKKAAAACCCCCCCAAAAKKKKKK.............",
    "...............KKKKKKKKAAAAAAAKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  const flame = { x: 9, y: 4, rows: [
    "................KKKK.........",
    "............KKKKMMMMKK.......",
    "....KKK..KKKMMEEEEEMMMKKK....",
    "...KGGGKKMMMEEEEEEEEEEEEMKK..",
    "..KYYYGGMMEEEERRRRRREEEMMMMK.",
    ".KYYEEEGGEEGGGRRRRREEMMMMMK..",
    "KHGPPPRGGHGGGGRRREEEMMMMKK...",
    "KHGMRRRMGHGGGGRRREMMMMKK.....",
    "KHHGRRRGHHGGGGRRRREMMMK......",
    ".KHHGMGHHEGGGGGRRREEMMMK.....",
    "..KHHHHHMMEGGGGGRRREEEMMK....",
    "...KHHHKKKMEEGGGREEEEEEMMK...",
    "....KKK...KMMEEGGREMMMEEMMK..",
    "...........KMMEEERREMMMMMMMK.",
    "............KMMEEEEEEMMKMMMMK",
    ".............KMMMEEEEEMKKKKK.",
    "..............KKMMMEEEMMK....",
    "................KKKMMEEMMK...",
    "...................KKMMMMK...",
    ".....................KKKMMK..",
    "........................KK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const turn = t * Math.PI / 24;
    paint(rim);
    for (let i = 0; i < 3; i++) tilt(flame, 25, 25, turn + i * Math.PI * 2 / 3);
    for (let i = 0; i < 2; i++) {
      const a = turn + i * Math.PI - .8;
      const x = Math.round(25 + 22 * Math.sin(a)), y = Math.round(25 - 22 * Math.cos(a));
      shine(x, y, 2 + Math.round(Math.sin(turn * 3)), "W");
    }
    return canvas;
  };
})();
return chakram_16bit;
},
function(){
const gyoza_16bit = (() => {
  // 羽根付き焼き餃子　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", F: "#fff2ce", b: "#2a56ae", c: "#258ee8"
  };

  const plate = { x: -1, y: 20, rows: [
    ".........................KKK...........................",
    ".....................KKKKTTTKKKKK......................",
    "...............KKKKKKCCCTTTTTTTTTKKKKKKKKKKKK..........",
    "...........KKKKCCCCCCCTTTTTTTTTTTTTTTTTTTTTTTK.........",
    ".........KKCCCCCCCCCCTTIIIIITTTTTTTTTTTTTTTTTK.........",
    ".......KKCCCTTTTTTTIIIIIIIIIIIIIIIITTTTTTTTTTTK........",
    ".....KKCCCCTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIbKK......",
    "....KCCCCWWTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIICCbK.....",
    "...KCCCWWWTTIIIIIIIOIIIIIIIIIIIIIIIIIIITTTIIIITCCbK....",
    "..KCCCWWWTTIIIIIIIOOOIIIIIIIIIIIIIIIITTTTTIIIITCCCbK...",
    ".KcCCWWWTTTIIIIIIOOOOOIIIIIIIIIIIITTTTTTIIIIIITWCCcbK..",
    ".KCCWWWWTTIIIIIIIIOOOIIIIIIIIIIITTTTTTIIIIIIIITTWCCbbK.",
    "KcCCWWWTTIIIIIIIIIIOIIIIIIIIIIIITTTIIIIIIIITTTTTWCCcbK.",
    "KcCCWWTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOTTTWWWWWCCcbbK",
    "KccCCWWTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOOOWWWWWWCCccbbK",
    "KbcCCCWWTTIIIIIIIIIIIIIIIIIIIIIIIIIITTOOOWWWWWWCCCcbbbK",
    "KDccCCCWWTTIIIIIIIIIIIIIIIIIIIIIIITTTTTTWWWWWWCCCccbbDK",
    ".KbccCCCCTTTIIIIIIIIIIIIIIIIIIIITTTTTTTTWWWWCCCCccbbbK.",
    ".KDbcccCCCTTTIIIIIIIIIIIIIITTTTTTTTTTTTWWWCCCCcccbbbDK.",
    ".KDDbccccCCTTTIIIIITTTTTTTTTTTTTTTTTTTTCCCCCccccbbbDDK.",
    "..KDDbbWWWcCCTTTTTTTTTTTTTTWWWWWCCCCCCCCCCccccbbbbDDK..",
    "...KDDbWWWWWcccCCTTTTTCCCCCCCCCCCCCCCCccccccbbbbbDDK...",
    "....KDDDbWWWWWWccccccCCCCCCCCCCCccccccccccbbbbbDDDK....",
    ".....KKDDDbWWWWWWcccccccccccccccccccccbbbbbbbDDDKK.....",
    ".......KDDDDbbWWWWWbbbcccccccccbbbbbbbbbbbbDDDDK.......",
    "........KKDDDDDDWWWbbbbbbbbbbbbbbbbbbbbDDDDDDKK........",
    "..........KKKDDDDDDDDDDbbbbbbbbbDDDDDDDDDDKKK..........",
    ".............KKKDDDDDDDDDDDDDDDDDDDDDDDKKK.............",
    "................KKKKKKKDDDDDDDDDKKKKKKK................",
    ".......................KKKKKKKKK......................."
  ] };

  const crisps = { x: 5, y: 17, rows: [
    "............KKKKK.................",
    "........KKKKFFFJJKK...............",
    ".....KKKJJJFOFFFFFJKK.............",
    "....KFFFFFFFFOFFFFFFJKK...........",
    "...KFFFFFFFFFFOFFFFFFFJK..........",
    "..KJFFFOFFFFFFFOFFFFFFFJK.........",
    "..KFFFFFOOFFFIIIIFFFFFFFJK........",
    ".KJFFFFFFIOIIITTTIIIIFFFJK........",
    ".KFFFFFIIITTTTTTTTHHHHIITJK.......",
    ".KFFFITTTTTTJHHHHFFFFHHHTTJK......",
    "KFFTTTTTTJJHHHHFFFFFFFFFHJK.......",
    "KJTTTTTHHHHFFFFFFTTFFFFFFHHK......",
    "KJJJTTTHFFFFFFFFFTTTFFFFFFHHK.....",
    ".KJJJJJHFFFTTFFFFFTTFFFOOFFIHK....",
    "..KKJJHFFFFTTTFFFFTTTIFOOOFFIHK...",
    "....KKHFFFFFTTIFFFITTIIIOOFFFIHK..",
    "....KHFFFFIITTTIIIIIIIIIOOOIIIHK..",
    "....KHFFIIIIITTIIIIOOIIIIOOIIIIHK.",
    "...KHOIIIIIIIIIIOJJJJOIIIIIIIIIOHK",
    "....KHOOOOOOOJJJJJJJJOOOIHHHOOOHK.",
    ".....KHOOOJJJJJJJJOOOOHHHHHHOHHK..",
    "......KHHOJJJJOOOOOOOOHHHHOHHKK...",
    ".......KKHOOOOOOOOOHHHHHHHHHK.....",
    ".........KHHHHHHHHHKKKKKKKKK......",
    "..........KKKKKKKKK..............."
  ] };

  const bite = { x: 19, y: 0, rows: [
    "......................KKK...........",
    ".....................KOOHK..........",
    "....................KOOOHK..........",
    "....................KIOHHK..........",
    "...................KIOOHK.......KKK.",
    "...................KIOHHK......KTTHK",
    "..................KIOOHK......KITTHK",
    "..................KIOHHK.....KITTHHK",
    ".................KIOOHK.....KITTHHK.",
    ".................KIOHHK....KITTHHK..",
    "................KIOOHK....KITTHHK...",
    "................KIOHHK...KITTHHK....",
    "...............KIOOHK...KITTHHK.....",
    ".............KKKIOHHK..KITTHHK......",
    "........KKKKKFHHHOHK..KITTHHK.......",
    "......KKHHHFFFTFITHKKKITTHHK........",
    "....KKFFFFFFFFTFFFFFFITTHHK.........",
    "...KHHFTFFFFFFFTFFTFITTHHK..........",
    "..KHTFFFTFFFFFFTFFFTTTHHK...........",
    "..KHTFFFFTFFFFFFFITTTHHFHK..........",
    ".KHTFFFFFTIFFFFIITTTHHIFFHK.........",
    ".KHTFFFIIITIIIIITTTHHIIIIHK.........",
    ".KHFFIIIIIIIIIITTTHHTIIIIIHK........",
    "KHTIIITTTTIIIITTTHHTTHHHTTHHK.......",
    "KHTTTJJJJJJJJJJHHHTHHHHHTTTK........",
    ".KHHTJJJJJJJJJJJJHHHHHTTTHHK........",
    "..KHHHTTTTTTTTTTTHHHTTHHHHK.........",
    "...KKHHHHHHHTTTTTTHHHHHKKK..........",
    ".....KKKKKKHHHHHHHHKKKK.............",
    "...........KKKKKKKK................."
  ] };

  const crack = { x: 33, y: 28, rows: [
    "JJ..........",
    "JJJ.........",
    ".JJJ........",
    "..JJJ.......",
    "...JJJ......",
    "...JJJ......",
    "...J........",
    "..OOOOOOOOOO",
    "..OOOOOOOOOO"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const rise = Math.max(0, Math.min(1, (k - 8) / 16, (56 - k) / 15));
    paint(plate);
    if (rise > .3) paint(crack);
    paint(crisps);
    tilt(bite, 34, 23, -.16 * rise, Math.round(2 * rise), 6 - Math.round(15 * rise));
    if (k >= 14 && k < 24) {
      const j = k - 14;
      disk(38 + Math.round(j / 2), 27 + Math.round(j * j / 10), 1, "O");
    }
    return canvas;
  };
})();
return gyoza_16bit;
},
function(){
const snowmobile_16bit = (() => {
  // 雪原のスノーモービル　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a",
    F: "#fff2ce", b: "#2a56ae", d: "#64ceff", n: "#bcf4ff"
  };

  const track = { x: 3, y: 29, rows: [
    ".......KKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBKKK....",
    "...KKKBBBBBBBBBBBBBBBBBBBKK...",
    "..KKKBBBSBBBBBBBBABBBBBBBBKK..",
    ".KKKKBBSSSBBKKBBAAABKBBBBBKKK.",
    "KKKBKBSSSSSBKKBAAAAAKBBBBBKKKK",
    ".KKKKKBSSSBKKKKBAAABKKBBBKKKK.",
    "..KKKKKBSBKKBBKKBABKKKKKKKKK..",
    "...KKKKKKKKBBBBKKKKKBBKKKKK...",
    "....KKKKKKBBBBBBKKKBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKK......."
  ] };

  const sled = { x: -1, y: 4, rows: [
    "...........................KKKK...........................",
    "..........................KBBBBKKKK.......................",
    "..........................KBBbbbBBBK......................",
    "...........................KBbbddbbBK.....................",
    "........................KKKKBBbddnnbBK....................",
    "..................KKKKKKDDDKBBbbdnnndBK...................",
    ".................KDDDSSSSSSDDBbbddnnddK...................",
    ".................KDDDDDDDDDDDBBbddnnnddK..................",
    ".................KDDDDDDDDDDDBBbbddnnddBK.................",
    "..................KKKKKKKDDDDKBbbddnnnddBK................",
    ".........................KDDDDBBbbddnndddBK...............",
    ".........................KDDDDDBbbddnnndddBK..............",
    "..........................KDDMMMMMMMMMMMMdbBK.............",
    "...........................KMMMMEEEEEEEEEMMBK.............",
    "..........................KMMMMERRRRRPPPEEEMMK............",
    "........KKKKKKKKKKKKKKKKKKMMMMERRPPPPPPPRREEMMKK..........",
    ".......KDDDDDDDDDDDDDDDDDMMMMEPPPPPPPPRRRRRREEMMKK........",
    "......KDSSSSSSSSSSSSSSSSMMMMERPPPPRRRRRRRRRRREEMMMK.......",
    ".....KDBBBBBBBBBBBBBBBBMMMERRRRRRRCRRRRRRRDDRRREEMMK......",
    "....KKBBBBBBBBBBBBBBBBMMMERRRRRRCCRRRRKKRRDDYYDDREMK......",
    ".KKKKKBBBBBBBBBBBBBBBMMMERRRRRCCCRRRRKKKRRKKYYFFFDMMK.....",
    "KMMMMMMMMMMMMMMMMMMMMMMERRRRCCCCRRRRKKKRRKKKDYFFFYEMK.....",
    "KMEEEEEECCCCCCCCEEEEEEERRRCCCCCRRRRKKKRRKKKDDYYYYYEMK.....",
    "KMMEEEEEEECCCCCCCCCCCCCCCCCCCCRRRRRKKRRKKKRRDYYYYYDMK.....",
    ".KMMEEEEEEEECCCCCCCCCCCCCCCCCRRRRRRRRRRKKRRRDDDYYYDEMK....",
    ".KMMMMEEEEEEEECCCCCCCCCCCCCCRRRRRRRRRRRRRRREEEEDDDDEMK....",
    ".KMMMMMMMMEEEEEEEEEEEEEEEEERRRRRRRREEEEEEEEEEEEEEEMMMK....",
    "..KKKKKMMMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMK.....",
    ".......KKKKKKKKMMMMMMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMKK......",
    "...............KKKKKKKMMMMMMMMMMMMEEEEEEEEEEMMMMKK........",
    "......................KKKKKKKKMMMMMMMMMMMMMMMMDK..........",
    "..............................KKKKKDDSMMMMMMDCDK........K.",
    "..................................KDDDSSSDKDCDDK......KKDK",
    "...................................KDDDSSSDDCDDK....KKDDDK",
    "....................................KDDDSSSDCDK...KKDDDCDK",
    "...............................KKKKKKKDDDSSCDDKKKKDDDCCDK.",
    "..............................KDDDDDDDDDDDDDDDDDDDDCCDDDK.",
    "...............................KDDAAAAAAAAAAAAAAACCDDDDDK.",
    "................................KDDDDDDDDDDDDDDDDDDDDDKK..",
    ".................................KDDDDDDDDDDDDDDDDDDKK....",
    "..................................KKKKKKKKDDDDKKKKKK......",
    "..........................................KKKK............"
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
    const t = frame % 36;
    const a = t * Math.PI / 18;
    const jump = Math.sin(a) ** 4;
    paint(track);
    for (let i = 0; i < 5; i++) {
      const x = 26 - (t + 4 * i) % 20;
      span(x, 41, 2, "S");
    }
    tilt(sled, 9, 29, -.22 * jump);
    for (let i = 0; i < 3; i++) {
      const j = (t + 4 * i) % 12;
      const y = 40 - Math.round(Math.sin(j * Math.PI / 12) * (7 + i));
      const x = 10 - j;
      disk(x, y, 2, "A");
      disk(x, y - 1, 1, "W");
    }
    return canvas;
  };
})();
return snowmobile_16bit;
},
function(){
const pitcherplant_16bit = (() => {
  // ウツボカズラの袋　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", z: "#9cffe7", a: "#202e63",
    d: "#64ceff", n: "#bcf4ff"
  };

  const vine = { x: 0, y: 0, rows: [
    "............................KKKKK.................",
    "....KKKK................KKKKVVVVVKKKKK............",
    "...KUUVVK............KKKVVVVVUUUUUUVVVKKKKKK......",
    "...KUUUVVKK.........KVVVVUUUUUUUUUUUUUUUUVVVKKK...",
    "...KVUUUUVVK.......KVVVUUUUUUUULLLUUUUUUUUUUUVVK..",
    "...KVVUUUUVVK....KKVVVUUUUULLLLLLLUUUUUUUUVVVKK...",
    "....KVVVUUUVVKK.KVVVUUUULLLLLLLLUUUUVVVVVVVKK.....",
    ".....KVVVUUUVVVKVVUULLLLLLLLUUUUVVVVVVVVVKK.......",
    "......KKVVUVVVLVVULLLLLLLUUUUUVVVVVVVVVKK.........",
    "........KVVVNVVVVVLLLUUUUUUUVVVVVVVKKKK...........",
    ".........KVNNNVVLVVVVVVUUUVVVVVKKKK...............",
    "........KVVNUNNVVVLLLLVVVVVVVKK...................",
    ".......KVVNULLNVVVVVVVLUUULNNVVK..................",
    ".......KVVNULLNNVVVVVVUUUUUNNVVK..................",
    "......KVVNUULLNNNVVKKVUUUUUVNNVVKKKKKKK...........",
    ".....KVVVNUULLNNNVVKKVUUUUUVNNVVOOOOOOOKKKK.......",
    ".....KVVNUUULLNNNVVKKVVUUUVVOOOOLLMMMMMOOOOKKK....",
    ".....KVNNUUULLNNNVVK.KVVVVVOLLMMMMjjjjjMMMMOOOK...",
    "....KVVNUUUULLNNNVVK..KVVVLLMMjjjjjjjjjjjjjMMLOK..",
    "....KVNNUUUULLNNNNVK..KOLLLLMjjjjjjjjjjjjjjjMLLOK.",
    "....KVNUUUULLLNNNNVK.KOLLLLMjjjjjjjjjjjjjjjjjMLLOK",
    "....KNNUUUULLUNNNNVK.KOLLLLLMjjjjjjjjjjjjjjjMLLLOK",
    "...KVNNUUUULLUNNNNVK.KOLLYYYYEEjjjjjjjjjjjjMMLLLOK",
    "...KVVNUUUULLUNNNNVK.KHOLYYYYEEMMMjjjjRRMMMLLLLOHK",
    "...KVVNNUUULLUNNNNVK..KHOLLLLEEFFFFFFMRRLLLLLLOHK.",
    "...KVVNNUUULLUNNNNVK...KHOOOLEEFFFFFFLRRLLLOOOHK..",
    "...KVVNNUUULLUNNNVVK....KHHHOOOOLLLLLLLOOOOHHHK...",
    "....KVVNUUULLUNNNVK.....KMERHHHHOOOOOOOHHHHMMK....",
    "....KVVNUUULUNNNVVK......KERTTTTHHHHHHHREEEMMK....",
    "....KVVNUULUUNNNVVK......KMRTTTRRGGGRRREEEMMK.....",
    "....KVVNUULUNNNVVK.......KMETTTRRGGGRRREEEMMK.....",
    "....KVVVUULUNNNVVK......KMMETTTRRGGRRRREEMMMK.....",
    ".....KVVNLUNNNVVVK.....KMMMTTTTRGGGRRREEEMMMK.....",
    ".....KVVNLUNNVVVK......KMMETTTTRGGGRRREEEMMMK.....",
    ".....KVVLUNNNVVVK.....KMMMTTTTRRGGGGRREEEEMMK.....",
    "....KVVNLUNNVVVK.....KMMMETPPTRRGGGGRREEEEMMK.....",
    "...KVVVNNNNVVVK......KMMMTTPPRRRGGGGRRREEEMMK.....",
    "...KVVNNNNVVKK.......KMMETPPPRRRGGGGRRREEEMMK.....",
    "..KVVVNNNVVK.........KMMRTPPRRRRGGGGGRREEEEMK.....",
    ".KVVVNNVVVK..........KMERPPPRRRRGGGGGRREEEEMK.....",
    "KVVVVVVVKK..........KMMRRPPRRRRRGGGGGRREEEEMK.....",
    ".KKKKKKK............KMEETPPRRRRRGGGGRRRREEMMK.....",
    "....................KMEETTTTRRRRGGGGRRRREEMMK.....",
    "....................KMMETTTTRRRRRGGRRRRREMMMK.....",
    ".....................KMEETTTRRRRRGGRRRREEMMK......",
    ".....................KMEEETTRRRRRGRRREEEMMMK......",
    "......................KMEERTTRRRRGRREEEEMMK.......",
    ".......................KEEEETRRRRRREEEEMMMK.......",
    ".......................KMMEEEEERREEEEEMMMK........",
    "........................KMMMEEEEEEEEMMMKK.........",
    ".........................KKMMMMEEEMMMKK...........",
    "...........................KKKKMMMKKK.............",
    "...............................KKK................"
  ] };

  const cap = { x: 22, y: 6, rows: [
    "............KKKKK...........",
    "..........KKVVVVVKKKKKK.....",
    "........KKVVUUUUUNNNVVVK....",
    "......KKVVUUUULLLLLUUUVVKK..",
    "....KKVVVULLLLLLLLLUUUUNVVK.",
    "...KVVVUUULLLLLUUUUUUUUUNNVK",
    "..KVVVUUUUUUUUUUUUNNNNNNVVK.",
    "..KVVNNNNNNNNNNNNNNNNNVVVK..",
    ".KVNNNNNNNNNNNNNVVVVVVVKK...",
    ".KNNNNNKVVVVVVVVVKKKKKK.....",
    "KVVKKKK.KKKKKKKKK...........",
    ".KK........................."
  ] };

  const drop = { x: 36, y: 2, rows: [
    "...aaa...",
    "..addda..",
    ".anWWdda.",
    "aQnWWddQa",
    "aQnnnddQa",
    "aQQdddQQa",
    ".aQQQQQa.",
    "..aQQQa..",
    "...aaa..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const k = (t + 22) % 60;
    const tip = Math.max(0, Math.min(1, (k - 22) / 9, (48 - k) / 12));
    paint(vine);
    tilt(cap, 24, 15, .35 * tip);
    if (k < 9) paint(drop, -3, k - 9);
    else if (k < 32) paint(drop, -3 + Math.round(4 * tip), Math.round(5 * tip));
    else if (k < 38) paint(drop, 1, 5 + Math.floor((k - 31) ** 2 / 5));
    if (k >= 38 && k < 46) {
      const d = k - 37;
      span(40 - d, 20, d + 1, "z");
      disk(40 - d, 18 - Math.round(Math.sin(d * Math.PI / 8) * 3), 1, "n");
    }
    return canvas;
  };
})();
return pitcherplant_16bit;
},
function(){
const abacus_16bit = (() => {
  // 珠をはじくそろばん　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const frameWood = { x: -1, y: 1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "..KGGGTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOGGGK..",
    "..KYYYJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJYYYK..",
    ".KHYYYHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHYYYHK.",
    "KjJYYYJJJHHHJJJJJJHHHJJJJJJHHHJJJJJJHHHJJJJJJHHHJYYYHjK",
    "KjJTHJKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKJHJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKJJJHjK",
    "KjJTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJHjK",
    "KjJTTjOTTTTTTTTTTTTTTTTTTTTTFTTTTTTTTTTTTTTTTTTTOjJJHjK",
    "KjJTTjOOOOOOOOOOOOOOOOOOOOOFFFOOOOOOOOOOOOOOOOOOOjJJHjK",
    "KjJTTjjjjjjjjjjjjjjjjjjjjjjjFjjjjjjjjjjjjjjjjjjjjjJJHjK",
    "KjJTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJHjK",
    "KjJTTJKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJTTJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJJJJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJJJJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJJJJK.KHIHK....KHIHK....KHIHK....KHIHK....KHIHKJJJHjK",
    "KjJGGGKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKKKKKKHIHKGGGHjK",
    "KjHYYYJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJYYYHjK",
    ".KHYYYHIIIIIIIIIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHYYYHK.",
    "..KYYYJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJYYYK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const bead = { x: 0, y: -2, rows: [
    "..OGGGG..",
    ".OYYYGGO.",
    "OGGGGGOOH",
    ".OOOOOOH.",
    "..HHHHH.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 16) % 72;
    paint(frameWood);
    for (let i = 0; i < 5; i++) {
      const x = 5 + 9 * i;
      const lift = Math.max(0, Math.min(1, (k - 5 * i) / 3, (66 - k - 2 * i) / 4));
      const upper = i === 2 ? Math.max(0, Math.min(1, (k - 28) / 4, (55 - k) / 4)) : 0;
      paint(bead, x, 9 + Math.round(3 * upper));
      for (let j = 0; j < 3; j++) {
        const raised = j <= (i % 3) ? Math.round(5 * lift) : 0;
        paint(bead, x, 27 + 5 * j - raised);
      }
    }
    return canvas;
  };
})();
return abacus_16bit;
},
function(){
const frostlock_16bit = (() => {
  // 氷結状態　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const fist = { x: 1, y: 7, rows: [
    ".........................KKKKKK.................",
    "........................KKKKKKKK................",
    ".................KKKKKKKKKHHHHKKKKKKKK..........",
    "................KKKKKKKKKHTTTTHKKKKKKKK.........",
    "...............KKKHHHHKKHOIIIIHHKKJJJKKK........",
    "..............KKKHTTTTHjOOIIIIOHjJTTTJKKK.......",
    ".............KKKHOOIIIHjOOIIIIOHJOIIIJJKKKKK....",
    ".............KKjOOOIIIOjOOOOOOOjOOIIIOJjKKKKK...",
    ".............KKjOOOIIIOjOOOOOOOjOOIIIOJjKHHKKK..",
    ".............KKjOOOOOOOjOOOOOOOjOOOOOOJjHTTHKKK.",
    ".............KKjOOOOOOOjOOOOOOOjOOOOOOJHOOOHHKKK",
    ".............KKjOOOOOOOjOOOOOOOjOOOOOOjOOOOOHjKK",
    "....KKKKKKKKKKKjOOOOOOOjOOOOOOOjOOOOOOjOOOOOHjKK",
    "...KKKKKKKKKKKKjOOOOOOOjOOOOOOOjOOOOOOjOOOOOHjKK",
    "..KKKOOOOOOOKKKjOOOOOOOjHOOOHHHHHHHHHHHHHHHOHjKK",
    ".KKKOYYYYYYYOKHjHOOOOOHHjHOHHOOOOOOOOOOOOOHHHjKK",
    "KKKOGGGGJJGGOHHJjHOOOHHjOjHHOTTTIIIITTTTOOOHHjKK",
    "KKHGIIIGJJGGGHHJOjHHHHjOOHHOIIIIIIIITTOOOOOOHjKK",
    "KKHGIIIGJJGGGHHJOOjjjjOHHHOTIIIIITOOOOOOOOOHHjKK",
    "KKHGIIIGJJGGGHHJOOOOOOHHOOTTTTTOOOOOOOOOOOHHHjKK",
    "KKHGIIIGJJGGGHHJOOOOOHHOOTTTTTOOOOOOOHHHHHHHjKKK",
    "KKHGIIIGJJGGGHHJOOOOHHOOTTTTTTOOHHHHHHHHHHHjKKK.",
    "KKHGIIIGJJGGGHHJOOOHHOOOOTTTTOOOHHJJJJJHKjjKKK..",
    "KKHGIIIGGGGGGHHJOOOHHOOOOOOTOOOHHHJJJJJHKKKKK...",
    "KKHGIIYYYGGGGHHJOOOOHHOOOOOOOOOHHOJJJJJHKKKK....",
    "KKHGIHYYYGGHGHHJOOOOHHOOOOOOOOHHHOOJJJJHKK......",
    "KKHGIHYYYGGHGHHHOOOOOHOOOOOOOOHHOOJJJJHHKK......",
    "KKHGIHHGGGHHGOHHOOOOOHHOOOOOOHHHJJJJJHHKKK......",
    "KKHGGGHHHHHGGOHHHHJJJJHOOOHHHHHJJJJJHHKKK.......",
    "KKHGGGGHHHGGGOHOHHHJJJHHHHHHHJJJJJJHHKKK........",
    "KKHGGGGGJJGGGOHOOHHHJJJHHHHJJJJJJJHHKKK.........",
    "KKHGGGGGJJGGGOHOOOHHHHHHHHHHHHHHHHHKKK..........",
    "KKHGGGGGJJGGGOHOOOOHHHHHHHHHHHHHHHKKK...........",
    "KKHGGGGGJJGGGOHOOOOOJJHKKKKKKKKKKKKK............",
    "KKHOGGGGJJGGOOHJJJJJJHKKKKKKKKKKKKK.............",
    "KKKHOGGGJJGOOHHHHHHHHKKK........................",
    ".KKKHOOOOOOOHKKKKKKKKKK.........................",
    "..KKKHHHHHHHKKKKKKKKKK..........................",
    "...KKKKKKKKKKK..................................",
    "....KKKKKKKKK..................................."
  ] };

  const frost = { x: -1, y: 0, rows: [
    "........................KKKK..........................",
    ".....................KKKaaaaKKKK......................",
    ".................KKKKaaabbbbaaaaKKKKK.................",
    "..............KKKaaaabbnnddbbbbbaaaaaKKKK.............",
    "............KKaaaabbnnnnnddddddbbbbbaaaaaKKK..........",
    "...........KaaabbbnnnnnndddddddddddbbbbbaaaaK.........",
    "..........KaabbnnnnnnnnndddddddddddddddbbbbaaK........",
    "..........KabnnnWWnnnnnnddddddddddddddddddnbaK........",
    ".........KaanWWWWWnnnnndddddddddddddddddnnnnaaK.......",
    "........KaabWWWWWnnnnnnddddddddddddddddnnnnnbaK.......",
    "........KabnWWWWWnnnnndddddddddddddddddnWWnnnaaK......",
    ".......KabbWWWWWnnnnnnddddddddddddddddddWWnnnbaK......",
    "......KaabWWWWWWnnnnnccdddddddddddddddddWWWnnnaaK.....",
    "......KabbWWWWWnnnnccccccddddddnnnddddddnWWnnnbaK.....",
    ".....KabbWWWWWnnnccccccccccdnnnnnndddddddWWnnnnbaK....",
    "....KabbWWWWnnnncccccccccnnnnnnndddddddddWWnnnnbaK....",
    "...KaabcWWnnnndccccccccnnnnnnddddddddddddWWWnnnnbaK...",
    "...KabbWnnnndddccccccccnnnddddddddddddddddWWnnnnbaK...",
    "..KabbdnnnnddddcccccccccccddddddddddddddddWWnnnnnbaK..",
    ".KabbcdnndddddddcccccccccdddddddddddddddddWWnnnnnbaK..",
    ".KabcdndddddddddcccccccccddddddddddddddddddnnnnnnnbaK.",
    "KabbddddddddddddcccccccccddddddddddddddddddnnnnnnnbaK.",
    "KabcddddddddddddccccccccdddddddddddddddddddnnnnnnnnbaK",
    "KabccdddddddddddccccccccdddddddddddddddddddnnnnnnnnbaK",
    "KabbcdddddddddddcccccccddddddddddddddddddddcnnnnnnbbaK",
    "KabbcddddddddddddccccccddddddddddddddddddddcnnnnnnbaaK",
    ".KabbcdddddddddddcccccddddddddddddddddddddddnnnnnbbaK.",
    ".KabbcdddddddddddcccccddddddddddddddddddddddcnnnnbbaK.",
    ".KabbcdddddddddddccccdddddddddddddddddddddddcnnnbbbaK.",
    ".KabbbcddddddddddccccdddddddddddddddddddddddcnnnbbbaK.",
    ".KabbbcddddddddddcccdddddddddddddddddddddddcccnbbbbaK.",
    ".KabbbcdddddddddddccddddddddddddddddddddddccccnbbbaaK.",
    ".KabbbbcddddddddddcddddddddddddddddddddddccccbbbbbaK..",
    ".KabbbbcddddddddddcddddddddddddddddddddccccccbbbbbaK..",
    ".KabbbbbdddddddddcccddddddddddddddddddccccccbbbbbbaK..",
    ".KaabbbbcddddddddnnnccdddddddddddddddccccccbbbbbbbaK..",
    "..KabbbbcdddddddnnnnnnccddddddddddddccccccbbbbbbbbaK..",
    "..KabbbbbdddddddnnnnnnnnccdddddddddcccccbbbbbbbbbaaK..",
    "..KabbbbbcdddddnnnnnnnnnnnccdddddcccnccbbbbbbbbbbaK...",
    "..KabbbbbcddddcnnnnnnnnnnnnnccddccnnccbbbbbbbbbbbaK...",
    "..KaabbbbbddddnnnnnnnnnnnnnnnnccnnnncbbbbbbbbbbbaaK...",
    "...KaabbbbcddcnnnnnnnnnnnnnnnnnnnnncbbbbbbbbbbaaaK....",
    "....KaaabbbdcnnnnnnnnnnnnnnnnnnnnnnbbbbbbbbbaaaKK.....",
    ".....KKaabbccnnnnnnnnnnnnnnnnnnnnnbbbbbbbbaaaKK.......",
    ".......KaabbbbbbbbnnnnnnnnnnnnnnnnbbbbbbbaaKK.........",
    "........KaaabbbbbbbbbbbbbbbbnnnnnbbbbbbaaaK...........",
    ".........KKaabbbbbbbbbbbbbbbbbbbbbbbbaaaKK............",
    "...........KaaaaaaaaaaaabbbbbbbbbbbaaaKK..............",
    "............KKKKKKKKKKKKaaaaaaaaaaaaKK................",
    "........................KKKKKKKKKKKK.................."
  ] };

  const crack = { x: 14, y: 5, rows: [
    ".......................W.....",
    "......................Waa....",
    "......................Waa....",
    ".....................Waa.....",
    ".....................Waa.....",
    "....................Waa......",
    "...................Waaa......",
    "...................Waa.......",
    "..................Waaa.......",
    "..................Waa........",
    ".................Waa.........",
    "................Waaa.........",
    "................Waa..........",
    "......aaa......Waaa..........",
    "....aaaaaaaaa..Waa...........",
    "...a....aaaaaaWaaa...........",
    ".aa.........aaaWaa...........",
    "a...............Waa..........",
    ".................Waa.........",
    "..................Waa........",
    "...................Waa.......",
    "..................Waaa.......",
    ".................Waaa........",
    "................Waaa.........",
    "..............WWaaa..........",
    ".............Waaaa...........",
    "............Waaa.............",
    "...........Waaaaaaaaaaa......",
    "..........Waaa.........a.....",
    ".........Waaa...........a....",
    "........Waaa.............aa..",
    ".......Waaa................a.",
    ".....WWaaa..................a",
    "....Waaaa....................",
    "...Waaaa.....................",
    "..Waaa.......................",
    ".Waaa........................",
    ".aaa.........................",
    ".aa.........................."
  ] };

  const fragment = { x: -4, y: -5, rows: [
    ".....b...",
    "....bnb..",
    "...bnnb..",
    "..bnnndb.",
    "..bnnndb.",
    ".bnnndddb",
    "bnnnndddb",
    ".bdnnddb.",
    "..bddddb.",
    "...bbdb..",
    ".....b..."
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
    const k = (t + 28) % 60;
    paint(fist);
    if (k < 39) {
      const limit = Math.max(0, 52 - k * 2);
      for (let y = limit; y < frost.rows.length; y++) {
        const row = frost.rows[y];
        for (let i = 0; i < row.length; i++) {
          const c = row[i];
          const x = frost.x + i, v = frost.y + y;
          const glove = fist.rows[v - fist.y]?.[x - fist.x];
          if (glove && glove !== "." && i > 10 && i < 42 && y > 11 && y < 37 && (c === "c" || c === "d")) {
            const shade = "KjH".includes(glove) ? "b" : "JOT".includes(glove) ? "c" : "n";
            dot(x, v, shade);
          } else dot(x, v, c);
        }
      }
      if (k >= 30) paint(crack);
    } else if (k < 52) {
      const age = k - 39;
      for (let i = 0; i < 6; i++) {
        const a = (i + .25) * Math.PI / 3;
        const x = Math.round(25 + (12 + age) * Math.cos(a));
        const y = Math.round(24 + (12 + age) * Math.sin(a) - age + age * age * .08);
        tilt(fragment, 0, 0, a + age * .39, x, y);
      }
    }
    return canvas;
  };
})();
return frostlock_16bit;
},
function(){
const pushpinboard_16bit = (() => {
  // メモを留める　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", p: "#ff90b5",
    u: "#ffcedc"
  };

  const board = { x: -2, y: 5, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK..",
    ".KKKJIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTTJKKK.",
    "KKKJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJKKK",
    "KKHOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOJHKK",
    "KKHOOOOHHOOOOOOOOOOOOOOOOOOOOaaaOOOOOcccOOOOOOHHOOOJHKK",
    "KKHOOOHHTTTTTTTTTTTTTTTTTTTTTaddddaadnnccTTTTTTHHOOJHKK",
    "KKHOOOHOTIIIIIIIIIIIIITTTTTTTannnndadnnccaaaTTTOHOOJHKK",
    "KKHOOOHOTTTTTTTTTTTTTTTTTTTTaannnnnadddccadddddaHOOJHKK",
    "KKHOOOHOTTTTTTTTTTTTTTTpppTTadnnnnnaacccaannnndaHOOJHKK",
    "KKHOOOHOTTTTTTTTTTTpppppppTTadnnnnnnaaaaannnnndaHOOJHKK",
    "KKHOOOHOTTTTTTTGGGppppuuupTTannnnnnnnaaannnnnndOHOOJHKK",
    "KKHOOOHOTTTpppYYYGGuuuuuupTTannnnnnnnnnnnnnnnnaOHOOJHKK",
    "KKHOOOHOppppuHYYYGGHuuuuuppTannnnnnnnnnnnnnnndaOHOOJHKK",
    "KKHOOOHOpuuuuHYYYGGHuuuuuppadnnnnnnnnnnnnnnnndaOHOOJHKK",
    "KKHOOOHOpuuuuHHGGGHHuuuuuupadnnnnnnnnnnnnnnnndaOHOOJHKK",
    "KKHOOOHOMpuuuuHHHHHuuuuuuupadnnnnnnnnnnnnnnnndaOHOOJHKK",
    "KKHOOOHOTpuuuuuHHHuuuuuuuupannnnnnnnnnnnnnnnndTOHOOJHKK",
    "KKHOOOHOTpuuuuuuuuuuuuuuuupdnnnnnnnnnnnnnnnnndTOHOOJHKK",
    "KKHOOOHOTppuuuuuuuuuuuuuuuadnnnnnnnnnnnnnnnnddTOHOOJHKK",
    "KKHOOOHOTMpuuuuuuuuuuuuuuuadddddnnnnnnnnnnnndaTOHOOJHKK",
    "KKHOOOHOTMppuuuuuuuuuuuuuuaaaaddddddddddnnnndaTOHOOJHKK",
    "KKHOOOHOTTppuuuuuuuuuuuuuuppMaaaaaaadddddddddTTOHOOJHKK",
    "KKHOOOHOTTppuuuuuuuuuuuuuuupMTTTTTTaaaaaaadddTTOHOOJHKK",
    "KKHOOOHOTTpppuuuuuuuuuuuuuupMTTTTTTTTTTTTaaaaTTOHOOJHKK",
    "KKHOOOHOTTMppuuuuuuuuuuuuuuppTTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTppuuuuuuuuuuuuuuppTTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTpppuuuuuuuuuupppppMTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTpppuuuupppppppppppMTTTTTOOOTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTMppppppppppppppMMMMTTTTTOOOTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTMpppppppppMMMMMMTTTTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTTpppMMMMMMMMTTTTTTTTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHOTTTTMMMMMMMTTTTTTTTTTTTTTTTTTTTTOOOOTTTOHOOJHKK",
    "KKHOOOHOTTTTMMMTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOHOOJHKK",
    "KKHOOOHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHOOJHKK",
    "KKHOOOOHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHOOOJHKK",
    "KKHOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const memo = { x: 14, y: 14, rows: [
    "..KKKKKKKKKKKKKKKKKKKK..",
    ".KHOOOOOOOOOOOOOOOOOOHK.",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHFFFFFFFFFFFFFFFFFFFYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHYYYYYYYYYYYYYYYYYYYYHK",
    "KHHOOOOOOOOOOOOOOOOOOHHK",
    ".KHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKKKKKKKKK.."
  ] };

  const curl = { x: 28, y: 29, rows: [
    "IIIIIIIII",
    "IWWWWWWIH",
    "IWWWWWIHO",
    "IWWWWIHOO",
    "IWWWIHOOO",
    "IWWIHOOOO",
    "IWIHOOOOO",
    "IIHOOOOOO",
    "IHOOOOOOO"
  ] };

  const pin = { x: 23, y: 7, rows: [
    "....KKKKK....",
    "..KKRRREEK...",
    ".KRPPPPPREK..",
    "KRRPWWPPRREK.",
    "KRRPPPPPRREMK",
    "KRRRRRRRRREMK",
    "KMRRRRRRREMMK",
    ".KMMRRREEMMK.",
    "..KMMMMMMMK..",
    "...KSMMMKK...",
    "...KSSKK.....",
    "..KSSSK......",
    "..KSSK.......",
    "...KK........"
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
    const k = (t + 25) % 48;
    paint(board);
    if (k >= 4) {
      const enter = Math.max(0, (13 - k) / 9, (k - 43) / 5);
      tilt(memo, 26, 18, -.19 * enter, -Math.round(6 * enter), -Math.round(13 * enter));
      if (k >= 26 && k < 40) paint(curl);
    }
    if (k >= 14 && k < 43) {
      const drop = Math.max(0, 19 - k, k - 39);
      paint(pin, drop, -2 * drop);
      if (k === 20 || k === 21) shine(25, 18, 2, "W");
    }
    return canvas;
  };
})();
return pushpinboard_16bit;
}
]);
