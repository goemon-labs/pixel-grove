window.pixelBatch("841-16bit",[
function(){
const ironsword_16bit = (() => {
  // 鉄の剣　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#434d71", S: "#6d84a9",
    A: "#a4c1de", C: "#daebf7", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const blade = { x: 7, y: -2, rows: [
    "......................................KKKKK.",
    "..................................KKKKKKKKKK",
    ".............................KKKKKKKKKKBBBKK",
    "..........................KKKKKKKKKBWWWCABKK",
    ".........................KKKKKBWWWWWWCCASBKK",
    "........................KKKBWWWWWWWCCCABSKKK",
    ".......................KKKBWWWWWWCCCCABSBKK.",
    "......................KKKBWWWWWCCCCCABBSBKK.",
    ".....................KKKBWWWWCCCCCCABBSSBKK.",
    "....................KKKBWWWWCCCCCAABBSSSBKK.",
    "...................KKKBWWWWCCCCCWABBBSSBKKK.",
    "..................KKKBWWWWCCCCCWABBBSSSBKK..",
    ".................KKKBWWWWCCCCCWABBBSSSSBKK..",
    "................KKKBWWWWCCCCCWABBBBSSSSBKK..",
    "...............KKKBWWWWCCCCCWABBBBSSASBKKK..",
    "..............KKKBWWWWCCCCCWABBBBSSAASBKK...",
    ".............KKKBWWWWCCCCCWABBBBSSAASSBKK...",
    "............KKKBWWWWCCCCCWABBBBSSAAACBKKK...",
    "...........KKKBWWWWCCCCCWABBBBSSAAACBKKK....",
    "..........KKKBWWWWCCCCAWABBBBSSAAACBKKK.....",
    ".........KKKBWWWWCCCCAWABBBBBSAAACBKKK......",
    "........KKKBWWWWCCCCAWABBBBBSAAACBKKK.......",
    ".......KKKBWWWWCCCCAWABBBBBSAAACBKKK........",
    "......KKKBWWWWCCCCAWABBBBBSAAACBKKK.........",
    ".....KKKBWWWWCCCCAWABBBBBSAAACBKKK..........",
    "....KKKBWWWWCCCCAWABBBBBSAAACBKKK...........",
    "...KKKBWWWWCCCCAWABBBBBSAAACBKKK............",
    "..KKKBWWWWCCCCAWABBBBBSAAACBKKK.............",
    ".KKKBWWWWCCCAAWABBBBBSAAACBKKK..............",
    "KKKBWWWWCCCAAWABBBBBSAAACBKKK...............",
    "KKBSAWWCCCAAWABBBBBSAAACBKKK................",
    "KKKBSWCCCAAWABBBBBSAAACBKKK.................",
    ".KKKBAACAAWABBBBBBAAACBKKK..................",
    "..KKKBAAAWABBBBBBAAACBKKK...................",
    "...KKKBAWABBBBBBAAACBKKK....................",
    "....KKKAABBBBBBAAACBKKK.....................",
    ".....KKKBBBBBBAAACBKKK......................",
    "......KKKBBBBAAACBKKK.......................",
    ".......KKKBSAAACBKKK........................",
    "........KKKBSACBKKK.........................",
    ".........KKKBSBKKK..........................",
    "..........KKKBKKK...........................",
    "...........KKKKK............................",
    "............KKK............................."
  ] };

  const grip = { x: -2, y: 29, rows: [
    "..............K.......",
    ".............KjK......",
    "............KjOjK.....",
    "...........KjHHOjK....",
    "..........KjOHHHHjK...",
    ".........KTTOOHHHHHK..",
    "........KHHOTTJJHHHHK.",
    ".......KjHHHHJTTJJHHjK",
    "......KjOOHHHHHJJJOjK.",
    "....KKTTOOJJHHHHHOjK..",
    "...KHHHOTTJJJJHHHjK...",
    "...KOGHHHJTTJJJOjK....",
    "..KHGGYYHHHJJJOjK.....",
    "..KGWWYYGGHHHOjK......",
    ".KHGWWYGGGOHHjK.......",
    ".KOGGGGGGGOHjK........",
    "KHOGGGGGGGOOK.........",
    ".KHGGGGGGGOOHK........",
    ".KHOGGGGGOOHHK........",
    "..KHOOGOOOHHK.........",
    "..KHHHOOOHHK..........",
    "...KKKHHHHK...........",
    "......KKKK............"
  ] };

  const guard = { x: 2, y: 22, rows: [
    "..KKKKKKK.................",
    ".KHHHHHHHK................",
    ".KHOWWWGGHK...............",
    ".KHOWWWGGGHK..............",
    "KHOGGYYYGGGHK.............",
    "KHOGGGYYYGGGK.............",
    "KHHOGGGYYYGGHKK...........",
    ".KHHHOGGYYYGOOOKKK........",
    "..KKHHHOGGGGYYYGOHK.......",
    "....KKHHGGYWWWYYOOHK......",
    "......KKGGJWWWYYJOHK......",
    ".......KGGJYYYYYJOHHK.....",
    ".......KGGJJYYYJJOHHK.....",
    ".......KHGGJJJJJOOHGHK....",
    "........KGGGJJJGOHGYOHK...",
    "........KHHHOOOHHHGGYOHK..",
    ".........KHHHHHHHGGGYGHHK.",
    "..........KKHHHHHOGGGYOHHK",
    "............KKKKHOOGGGYOHK",
    "................KHOOGGGOHK",
    "................KHOOGGOOHK",
    ".................KOOOGOOHK",
    ".................KHOOOOOHK",
    "..................KOOOHHHK",
    "..................KHHHKKK.",
    "...................KKK...."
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
    const t = frame % 48;
    paint(blade);
    if (t >= 6 && t <= 26) reflect(blade, t + 22);
    if (t >= 24 && t <= 30) shine(44, 4, 4 - Math.abs(t - 27));
    paint(grip);
    paint(guard);
    return canvas;
  };
})();
return ironsword_16bit;
},
function(){
const dagger_16bit = (() => {
  // 短剣　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3e5275", S: "#627fa3",
    A: "#94b9d5", C: "#cdf2ff", W: "#fffefd", j: "#482333"
  };

  const knife = { x: -2, y: -2, rows: [
    "...............................................KKK.",
    ".............................................KKKKKK",
    "...........................................KKKKKDKK",
    ".........................................KKKKKDSDKK",
    ".......................................KKKKKDSWSKKK",
    ".....................................KKKKKDSWWSDKK.",
    "...................................KKKKKDDWWWSSDKK.",
    "................................KKKKKKDDCWWASSDKKK.",
    ".............................KKKKKKKDDCWWWASBSDKK..",
    "...........................KKKKKKDDDCWWWWASBBDKKK..",
    "........................KKKKKKDDDDCWWWWAASBBSDKK...",
    "......................KKKKKKDDDCWWWWWAAASBBBSDKK...",
    ".....................KKKKDDDSWWWWWWAAAASBBBSDKKK...",
    "...........KKKKK....KKKDDSWWWWWWWAAAAASBBBBSDKK....",
    ".......KKKKKKKKKK..KKKDSWWWWWWWAAAAAASBBBBSDDKK....",
    "......KKKKKKKKKKKKKKKDSWWWWWWAAAAAAASBBBBBSDKKK....",
    "......KKKKKKAAAKKKKKDCWWWWWAAAAAAAASBBBBBSSDKK.....",
    "......KKKAAWWWWWKKDSWWWWWAAAAAAAAASBBBBBBSDKKK.....",
    "......KKKAAWWWWWAKSWWWWWAAAAAAAAASSBBBBBSSDKK......",
    "......KKKKAAAAAAABKWWWWAAAAAAAAASSBBBBBBSDKKK......",
    ".......KKKAAAAAAAABKKWAAAAAAAAASSBBBBBBASDKK.......",
    ".......KKKBBBBBBAAABKKAAAAAAAASSBBBBBBAADKKK.......",
    ".......KKKKKBBBBBAAAABBBBAAAASSBBBBBBAASDKK........",
    ".......KKKKKKKKBBAASSSAAASBASSBBBBBBAAADKKK........",
    "........KKKKKKKKKBASAWWWAABBSBBBBBBAAADDKK.........",
    "...........KKKKKKKSSBWWWAABBBBBBBBAAAADKKK.........",
    "..............KKKjSSBWWWAABBDBBBBAAAADDKK..........",
    ".............KKKjDSSBBAAABBBDBBBAAAACDKKK..........",
    "............KKKKKBDSSBBBBBBBDKBAAAACDKKK...........",
    "...........KKKjKKKBSSSBBBSBDCAKAAACDKKK............",
    "..........KKKjDBKKKDDDBBBDDDCCAKACDKKK.............",
    ".........KKKjSBBBKKKDDDDDDDACCCKCDDKK..............",
    "........KKKKKBSBBBKKKDDDDBBBACCCKDKKKK.............",
    ".......KKKjKKKBSBDDKKKDDjKKBBACCCKKKKKK............",
    "......KKKjDBKKKBDDDDKKKjKKKKBAACCCAKKKK............",
    ".....KKKjSBBBKKKDDDDDKKKKKKKKBAACCAAKKK............",
    "....KKKKKBSBBBKKDDDDDjKKK.KKKKBAAAAAKKKK...........",
    "...KKKjKKKBSBDKKKDDDjKKK...KKKKBBAAABKKK...........",
    ".KKKKjDBKKKBSDDKKKDjKKK....KKKKKBBBBBKKK...........",
    "KKKKDDCDBKKKDDDDKKjKKK......KKKKKKBBBKKK...........",
    "KKDDCCCCDBKKDDDDDjKKK........KKKKKKKKKKK...........",
    "KKDCWWWCSDKKKDDDjKKK..........KKKKKKKKKK...........",
    "KKDCWWWCCSDKKKDjKKK..............KKKKKK............",
    "KKDCCCCCSSSDKKjKKK.................................",
    "KKDCCCCSSSSSDjKKK..................................",
    "KKDDCCSSSSSDDKKK...................................",
    "KKKDSSSSSSSDKKK....................................",
    ".KKKDDDSSSDDKK.....................................",
    "..KKKDDDDDDKKK.....................................",
    "...KKKKKKKKKK......................................",
    "....KKKKKKKK......................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const move = Math.sin(t * Math.PI / 22);
    const a = move * .085;
    tilt(knife, 21, 25, a);
    if (t >= 6 && t <= 15) {
      const r = Math.round(pulse(t, 5, 9, 11, 16) * 4);
      shine(42 + Math.round(21 * a), 5 + Math.round(21 * a), r);
    }
    return canvas;
  };
})();
return dagger_16bit;
},
function(){
const spear_16bit = (() => {
  // 槍　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3e526b", S: "#7294af",
    A: "#9ac8db", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", O: "#ca7026", T: "#ea9647", I: "#ffdf9e"
  };

  const staff = { x: -3, y: -2, rows: [
    "...................................................KKKK.",
    ".................................................KKKKKKK",
    "..............................................KKKKKKDDKK",
    "...........................................KKKKKKKDSSDKK",
    ".........................................KKKKKKDDSWWSKKK",
    ".......................................KKKKKDDDSWWWSDKK.",
    ".....................................KKKKKDDSWWWWCBSKKK.",
    "....................................KKKKDDSWWWWCCBSDKK..",
    "..................................KKKKDDSWWWWCWCBBSDKK..",
    "................................KKKKKDSCWWWCCWCBBSSKKK..",
    "...............................KKKKDDSCWWWCCWCBBBSDKK...",
    "..............................KKKDDDSWWWWCCWCBBBSSDKK...",
    "..............................KKDDSCWWWWCCWCBBBSSDKKK...",
    "..............................KKDSCWWWWCCWCBBBBSSDKK....",
    "..............................KKDSWWWWCCWCBBBBASDKKK....",
    "..............................KKDSWWWCCWCBBBBASSDKK.....",
    ".............................KKKDCWWCCWCBBBBAASDKKK.....",
    "............................KKKDSCWCCWCBBBBAASSDKK......",
    "...........................KKKESCCCCWCBBBBBAASDKKK......",
    "..........................KKKRRECCCCCBBBBBAASDDKK.......",
    ".........................KKKERPRECCCBBBBSAAADDKKK.......",
    "........................KKKEEERPPECBBBBSAAASDKKK........",
    ".......................KKKRPEEERRPRBBBSSSSSDDKK.........",
    ".......................KKERRPPEERRRRBSDDDDDDKKK.........",
    "......................KKKjERRRPEEERRRDDKKKKKKK..........",
    ".....................KKKjHIERRRREEERRHKKKKKKK...........",
    "....................KKKjHITTERRRREEEHKKK................",
    "...................KKKjHITTOOHERRREHKKK.................",
    "..................KKKjHITTOOOHHERRHKKK..................",
    ".................KKKjHITTOOOHHjHEHKKK...................",
    "................KKKjHITTOOOHHjKKHKKK....................",
    "...............KKKjHITTOOOHHjKKKKKK.....................",
    "..............KKKjHITTOOOHHjKKKKKK......................",
    ".............KKKjHITTTOOHHjKKK..........................",
    "............KKKjHITTTOOOHjKKK...........................",
    "...........KKKjHITTTOOOHjKKK............................",
    "..........KKKjHITTTOOOHjKKK.............................",
    ".........KKKjHITTTOOOHjKKK..............................",
    "........KKKjHITTTOOOHjKKK...............................",
    ".......KKKjHTTTTOOOHjKKK................................",
    "......KKKjHTTTTOOOHjKKK.................................",
    ".....KKKjHTTTTOOOHjKKK..................................",
    "....KKKjHTTTTOOOHjKKK...................................",
    "...KKKjHTTTTOOOHjKKK....................................",
    "..KKKBHTTTTOOOHjKKK.....................................",
    ".KKKBABTTTOOOHjKKK......................................",
    "KKKBAWWBTOOOHjKKK.......................................",
    "KKBAWWWABOOHjKKK........................................",
    "KKBAWWAAABHjKKK.........................................",
    "KKKBAAAAAABKKK..........................................",
    ".KKBAAAAABKKK...........................................",
    ".KKBBAABBKKK............................................",
    ".KKKKBBBKKK.............................................",
    "..KKKKKKKK..............................................",
    "....KKKKK..............................................."
  ] };

  const ties = { x: 2, y: 9, rows: [
    ".......K..................",
    "......KMK.................",
    "......KMMK................",
    "......KMEMK...............",
    "......KMREMKKKK...........",
    ".....KMMRREMMMMKKKKK......",
    ".....KMERRREEEEMMMMMK.....",
    ".....KMERRRPPPPPPREMMK....",
    "......KMEERRRRRRRRREMMK...",
    ".......KMMEERRRREEERREMK..",
    "....KKKKMMMMEEEMMMMERREMK.",
    "...KMMMMRRRMMMMKKKMMMMREMK",
    "..KMMRRRRRRRRMMKKKKMMMMMK.",
    "..KMRRRRRRRRRRRMMMMRRRMMK.",
    ".KMRRRRMMMRRRRRRRRRRRMMK..",
    "KMMMMMKKKKMMRRRRRRRRRMK...",
    ".KKKKK....KMMRRRRRRRMK....",
    "...........KKMMRRRMMMK....",
    ".............KMMMMKKK.....",
    "..............KKKK........"
  ] };

  const knot = { x: 21, y: 17, rows: [
    "...KKK...",
    "..KRRRK..",
    ".KPPPRRK.",
    "KMPPPRRMK",
    "KMPPPRRMK",
    "KMMRRRMMK",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 40;
    const thrust = pulse(t, 8, 11, 14, 24);
    const d = Math.round(4 * thrust - pulse(t, 3, 6, 7, 9));
    const flutter = .20 * pulse(t, 9, 14, 16, 22) - .16 * pulse(t, 15, 21, 22, 31);
    tilt(ties, 24, 21, flutter + .04 * Math.sin(t * Math.PI / 10), d, -d);
    paint(staff, d, -d);
    paint(knot, d, -d);
    return canvas;
  };
})();
return spear_16bit;
},
function(){
const woodenshield_16bit = (() => {
  // 木の盾　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#788ca8",
    A: "#afc9d9", C: "#dfedfd", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e"
  };

  const shield = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKAAAAAAABKKKKKKKK...............",
    ".............KKKKKAAAAAAACSCCAAAABKKKKKK.............",
    "...........KKKKKAAAACCCCCWWSSSAAAAABDKKKK............",
    "..........KKKKAAAACCCCCCDDSDDSSSSSAAABDKKKK..........",
    ".........KKKAAAACCCWWWCCCDDDSSSSSSSSAAABKKKK.........",
    "........KKKAAACCCWWWWWCCKKDKKSSSSSSSSSAABDKKK........",
    ".......KKKAACCWWWWWWKKKKHHHHHKKKKSSSSSSAABDKKK.......",
    "......KKKAASCWWWWWKKHjTHHHHHHHjTHKKSSSSSASBDKKK......",
    ".....KKKAAWWSWWCKKHHHjTOOOOJJHHTHHHKKSSSWWSBDKKK.....",
    ".....KKAADDSDDKKHHHOHjTIOOOJJHHTJJHHHKKDDSDDBDKK.....",
    "....KKKACCDDDKKHHHOOHjTIOOOJJHHTJJJHHHKKDDDABBKKK....",
    "...KKKACCWWDKKHHOOOOHjTIOOOJJHHTJJJJJHHKKDSSABDKKK...",
    "...KKDACWWWKKTHOOOOOHJTIOOOJJHHTJJJJJJHjKKSSSBBDKK...",
    "..KKKACWWWCKjTOOOOOOHJTIOOOJJHHTJJJJJJHjTKSSSABDKKK..",
    "..KKDACWWCKHjTOHOOOOHJTOOOOJJHHTJJJJJJHjTHKSSSBBDKK..",
    "..KKACCCCKKHjTOHOOOOHJTOKKKKKHHTJJJJJJHjTHKKSSABDKK..",
    ".KKKACCCCKHHjTOHJOOOHJKSSSSSBKKTJJJJJJHjTHHKSSSBBKKK.",
    ".KKDCCCCCKHHjTOHJOOOKSSASSSSSSBKKJJJJJHjTJHKSSSBBDKK.",
    ".KKDCCCCKHHHjTOHJOOKSAACCCAAASSBKKJJJJHjTJHHKSSBBDKK.",
    ".KKCCCCCKHHHjTOHJOOSSACCCWWAAASSBKJJJJHjTJHHKSSABDKK.",
    "KKKCCCCCKHOHjTOHJOKSACCWWWWCAASSBBKJJJHjTJJHKSSSBBKKK",
    "KKDCCCCKKHOHjTOOJOKSAAWWWWCAAAASBBKJJJHjTJJHKKSSBBDKK",
    "KKDCCSCKHHOHjTOOJKSSAAWWCCAAAAASBBKKJJHjTTJHHKSSCBDKK",
    "KKDCWWSKHHOHjTOOOKDSAAAAAAAAAAASBBDKJJHjTTJHHKWWSBDKK",
    "KKDDDSDDHHOHjTOOOKDSBAAAAAAAAASSBBDKJJHjTTJHHDDSDDDKK",
    "KKDCDDDKHHOHjTOOOKDSSAAAAAAAAASBBBDKJJHjTTJHHKDDDBDKK",
    "KKDBCDCKHHOHjTOOOKKBSBAAAAAAACCCBBKKJJHjTTJHHKCDCBDKK",
    "KKDDCCCKKHOHjTOOOjKDBSBBSSSSSCCCBDKHJJHjTJJHKKCCCDDKK",
    "KKKDCCCCKHOHjTOOOjKDDBBBBBBBBBBBDDKHJJHjTJJHKCCCCDKKK",
    ".KKDCCCCKHHHjTOOOjOKDDBBBBBBBBBDDKJHJJHjTJHHKCCCCDKK.",
    ".KKDCCCCKHHHjTOOOjOKKDDDBBBBBDDDKKJHJJHjTJHHKCCCCDKK.",
    ".KKDCCASSKHHjTOOOjOOKKDDDDDDDDDKKJJHJJHjTJHKCCCCDDKK.",
    ".KKKDBASSKHHjTOOOjOOHjKKKDDDKKKTOJJHJJHjTHHKCCCCDKKK.",
    "..KKDDAASKKHjTOOOOOOHjTHKKKKKHjTOJJHJJHjTHKKCCCDDKK..",
    "..KKDDBASSKHjTOOOOOOHjTHOTOJJHjTOJJHJJHjTHKCCCCDDKK..",
    "..KKKDDAASSKjTOOOOOOHjTHOTOJJHjTOJJHJJHjTKCCCCDDKKK..",
    "...KKDDBAASKKTHOOOOOHjTHOTOJJHjTJJJHJJHjKKCCCCDDKK...",
    "...KKKDDBAASKKHHOOOOHjTHOTOJJHjTJJJJJHHKKSCCCDDKKK...",
    "....KKKDDBWWSKKHHHOOHjTHOTOJJHjTJJJHHHKKWWSCCDKKK....",
    ".....KKDDDDSDDKKHHHOHjTOOTOJJHjTJJHHHKKDDSDDDDKK.....",
    ".....KKKDDDDDASSKKHHHjTOOOOJJHjTHHHKKCCCDDDDDKKK.....",
    "......KKKDDDBBASSSKKHjTHHHHHHHjTHKKCCCCCCDDDKKK......",
    ".......KKKDDDBBBASSSKKKKHHHHHKKKKCCCCCCCDDDKKK.......",
    "........KKKDDDDBBBASSSSSKKSKKSCCCCCCCCDDDDKKK........",
    ".........KKKKDDDDBBBBBASSWWSSCCCCCCCCDDDKKKK.........",
    "..........KKKKDDDDDBBBBBDDSDDCCCCCCDDDDKKKK..........",
    "............KKKKDDDDDDDBBDDDCCCDDDDDDKKKK............",
    ".............KKKKKKDDDDDDDDDDDDDDDKKKKKK.............",
    "...............KKKKKKKKDDDDDDDKKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKK..................",
    "......................KKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slam = pulse(t, 9, 12, 13, 18) - .45 * pulse(t, 14, 18, 19, 25);
    tilt(shield, 24, 24, -.13 * slam, -Math.round(2 * slam), Math.round(slam));
    if (t >= 24 && t <= 37) {
      const x = 18 + t - 24;
      const y = 19 + Math.round((x - 23) ** 2 / 8);
      shine(x, y, Math.round(3 * pulse(t, 24, 27, 31, 37)));
    }
    return canvas;
  };
})();
return woodenshield_16bit;
},
function(){
const woodenstaff_16bit = (() => {
  // 木の杖　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", j: "#482333", H: "#69311e",
    J: "#9b4a25", O: "#c47133", T: "#efad55", I: "#ffe295"
  };

  const stick = { x: -2, y: -2, rows: [
    "........................KKKKKKKKKKK........",
    "......................KKKKKKKKKKKKKK.......",
    ".....................KKKKjjjjjjjjjKKK......",
    "...................KKKKjjHHHHJJJJHjKKKK....",
    "..................KKKKjHHJOOTTTTOJHjKKKK...",
    ".................KKKjjHJOOTTTTTOOOJJjjKKK..",
    "................KKKjjJOOTTTTTOOOOTTOJjjKKK.",
    "................KKjHJOTIITTOOJJOOTTTOJjjKK.",
    "...............KKKHJOTIIIOJJJJJJJOTTTOHjKK.",
    "..............KKKHHOTIIIJJHjjHHJJJJTTTHjKK.",
    ".............KKKjHJTIIIJJHjKKKjjHJJOTTJjKKK",
    ".............KKjHJTIIIJHjjKKKKKKjHJOOOJHjKK",
    "..........KKKKKjJTIIITHjKKKKKKKKjHJOOOJHjKK",
    ".........KKKKKjHOTIITJHjKKKKKKKjHJJOOJJHjKK",
    ".........KKHKKjJOTTTJJHjKKKjjjjjHJJOJJHHjKK",
    "........KKKHTHHJOTTTJHjKKKKjHHHHHJJJJHHjKKK",
    "........KKHTTTJHOTTJJHjKKKKjHHTTJJJJJHHjKK.",
    "........KKHJTJJJHTJJJHjKKKKjHJJJTTJJHHjKKK.",
    "........KKKHJJJJHJJJJHjKKKKjHHHHJJJHHjjKK..",
    ".........KKKHJJJHHJJHjKKKKKKjjHHHHHHjjKKK..",
    "..........KKKHHJHHJJHjKKK.KKKKjjHHjjjKKK...",
    "...........KKjHHHHHJHJKKKK.KKKKKjjjKKKK....",
    "..........KKKHJJHHHJJJOJKK...KKKKKKKKK.....",
    "..........KKDDJJJJJJJOJJKK.....KKKKK.......",
    ".........KKKDHHDJJJJOJJKKK.................",
    ".........KKDOIIHHHDOJJJKK..................",
    "........KKKDOOOOOHHHDJKKK..................",
    "........KKDDHHOOOOOHJJKK...................",
    "........KKJTJHHHOOODJKKK...................",
    ".......KKKJJTTJJHHHKKKK....................",
    ".......KKDHHJJJJJJDKKK.....................",
    ".......KKDHHHHHJJJKKK......................",
    "......KKKOTOHHHHHDKK.......................",
    "......KKDOOTTOHHHKKK.......................",
    ".....KKKHHHOOOOODKK........................",
    ".....KKDOOHHHOOOKKK........................",
    ".....KKDDHOOHHHDKK.........................",
    ".....KKjDDDHOOHKKK.........................",
    "....KKKjTJDDDHDKK..........................",
    "....KKjHTJJJDDKKK..........................",
    "....KKjTOJJJHjKK...........................",
    "...KKKjTJJJHHjKK...........................",
    "...KKjTOJJJHjKKK...........................",
    "..KKKjTJJJJHjKK............................",
    "..KKjHOJJJHHjKK............................",
    "..KKjHOJJJHjKKK............................",
    ".KKKjOJJJHHjKK.............................",
    ".KKjHOJJJHjKKK.............................",
    ".KKjHJJJHHjKK..............................",
    "KKKjJJJJHjKKK..............................",
    "KKjHJJJHHjKK...............................",
    "KKjHHHHJJKKK...............................",
    "KKKjHHHHjKK................................",
    ".KKjjjHjKKK................................",
    ".KKKjjKKKK.................................",
    "..KKKKKKK..................................",
    "...KKKK...................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const a = Math.sin(t * Math.PI / 30);
    tilt(stick, 3, 50, a * .066);
    return canvas;
  };
})();
return woodenstaff_16bit;
},
function(){
const axe_16bit = (() => {
  // 斧　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#40435e", S: "#677e9b",
    A: "#9eb8d2", C: "#daeeff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e"
  };

  const axe = { x: -2, y: -2, rows: [
    "........................................KKK.............",
    ".........................KKK...........KKKKKK...........",
    "........................KKKKKK........KKKjKKKKK.........",
    ".......................KKKDKKKK......KKKjHjjKKKK........",
    "......................KKKDBDDKKK.....KKjHHJHjjKKK.......",
    "......................KKDBCBDDKKKK..KKKHHJJJJHjKK.......",
    ".....................KKKBCCCBBDKKKKKKKjHJJJJHjKKK.......",
    "....................KKKDBCCCCBBDDKKKKjHJJJJJHjKK........",
    "...................KKKDBCCCCAAABDDKKjHHJJJJHjKKK........",
    "..................KKKDBCCCCCAAAABDDjHHJJJJHjjKK.........",
    "..................KKDBCCCCCAAAAAADBDDJJJJJHjKKK.........",
    ".................KKKDBCCCCAAAAAADDAADDJJJHjKKK..........",
    "................KKKDBCCCCAAAAAADDAAADDDJJHjKK...........",
    "................KKDBCCCCCAAAAAADWAASSSDJHjKKK...........",
    "................KKDDBCCCAAAAAADWAASSSSSDjjKK............",
    "................KKKDBBCAAAAAADWAASSSSSDDjKKK........KKK.",
    ".................KKDDBSAAAAADDWWWASSSDDDDKK........KKKKK",
    ".................KKKDBBSSAADDWDDADDSSDBDDKKK.....KKKKDKK",
    "..................KKDDBBSSADWAADDDSSDBBBDDKKKKKKKKKKDDKK",
    "..................KKKDDBBBDAAASSDSSDSSBBDDDKKKKKKKDDADKK",
    "...................KKKKDDDSAASSSSSDDSSSSBBDDDDDKKDDBADKK",
    "....................KKKKDDDSSSSSSSDSSSSSSBBBDDDDDBBAADKK",
    "......................KKKjDDDSSSSDSSSSSSSSSBBBDDBBSAADKK",
    ".....................KKKjHODDDDSDSSSSSSSSSSSSBBBSSACADKK",
    "....................KKKjHOOOJDDDDSSSSSSSSSSSSSSSSSCCADKK",
    "...................KKKjHOOOJJDDDSSSSSSSSSSSSSSSSSACCADKK",
    "..................KKKjHIOOJJJJDBBSSSSSSSSSSSSSSSSCCAADKK",
    ".................KKKjHIOOOJJJJDDBSSSSSSSSSSSSSSSACCAADKK",
    "................KKKjHIOOOJJJHjjDBBSSSSSSSSSSSSSACCCAADKK",
    "...............KKKjHIOOOJJJHjjKDDBSSSSSSSSSSSSAAWWCADKKK",
    ".............KKKKjOIOOOJJJHjjKKKDBBSSSSSSSSSSSAWWWAADKK.",
    "............KKKKjOIOOOJJJHjjKKKKDBBSSSSSSSSSSACWWCADKKK.",
    "...........KKKjHOIOOOJJJHjKKKKKKDBBSSSSSSSSSACWWWADDKK..",
    "..........KKKjHOOOOOJJHHjKKKK.KKDBBSSSSSSSSACWWWABDKKK..",
    ".........KKKjHOOOOJJJHjjKKK..KKKBBBSSSSSSACCCWWAADDKK...",
    "........KKKjOOOOOJJJHjKKKK...KKDBBSSSSSSACCWWCAADDKKK...",
    ".......KKKjOOOOOJJJHjKKKK....KKDBBSSSSSACCWWWAADDKKK....",
    "......KKKjOTHOOJJJHjKKK.....KKKDBBSSSSACWWWWADDDKKK.....",
    ".....KKKjOTTTHJJJJjKKK.....KKKDBBBSSAACWWWWADDKKKK......",
    "....KKKjHTTTOHJJJHjKK.....KKKDBBBBAACCWWWAADDKKKK.......",
    "....KKjHOTTOOJHJHjKKK....KKKDDBBAACCCCWWADDDKKK.........",
    "...KKKjOTTTOJJJHjKKK....KKKDDBBACCCAAAADDDKKKK..........",
    "..KKKjOTTTOJJJHjKKK.....KKDDBBBBAAADDDDKKKKKK...........",
    ".KKKjHHTTOOJJHjjKK......KKKKKDDDDDKKKKKKKKK.............",
    "KKKjHOOHOOJJJjjKKK.......KKKKKKKKKKKKKKK................",
    "KKjHOOOOHJJJHjKKK...........KKKKKKK.....................",
    "KKKjHOOOJHJHjKKK........................................",
    ".KKKjOOOJJHjjKK.........................................",
    "..KKjHOJHHjjKKK.........................................",
    "..KKKjHHjjjKKK..........................................",
    "...KKKjjjKKKK...........................................",
    "....KKKKKKKK............................................",
    ".....KKKKK.............................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const t = frame % 40;
    const lift = pulse(t, 3, 10, 12, 17);
    const chop = pulse(t, 12, 17, 19, 29);
    tilt(axe, 6, 42, .21 * chop - .105 * lift);
    return canvas;
  };
})();
return axe_16bit;
},
function(){
const hammer_16bit = (() => {
  // ハンマー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#32304a", B: "#505671", S: "#798daa",
    A: "#afc2dd", C: "#ddedf8", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e"
  };

  const mallet = { x: -2, y: -2, rows: [
    "........................KKKKKKKKKKK.....................",
    ".......................KKKKKKKKKKKKK....................",
    "......................KKKDDDDDDDDDKKK...................",
    ".....................KKKDBBBBBBBBDDKKK..................",
    "....................KKKDBCCCCCCADBDDKKK.................",
    "...................KKKDBCCCCCCADDDBDDKKK................",
    "..................KKKDBCCCCCCADDWWDBDDKKK...............",
    "..................KKDBCCCCCCADDWWWDDBDDKKK..............",
    ".................KKKDCCCCCCADDWWWDDASBDDKK..............",
    "................KKKDCCCCCCAADWWWDDAAASBDKKK.............",
    "...............KKKDCCCCCCAADWWWDDDAAAASBDKKK............",
    "..............KKKDCCCCCCAADDWWDDDAAAAAASBDKKK...........",
    ".............KKKDAACCCCAADDWWWDDAAAAAAAASBDKKK..........",
    ".............KKDSSAAACAADDWWWDDAAAAAAAAAASBDKKK.........",
    ".............KKDDDDDDDDDDWWWDDAAAAAAAAAAAASBDKKK........",
    ".............KKDSSSSSSSDWWWDDAAAAAAAAAAAAADSBDKKK.......",
    ".............KKDSAASSSSDWWDDDAAAAAAAAAAAADDBSBDKKK......",
    ".............KKDSAAASSSDDDDDAAAAAAAAAAAADDBSBSBDKKKK....",
    ".............KKDSSAAASSDDDDAAAAAAAAAAAADDBSSSBSBDKKKK...",
    ".............KKDSSSAAASDDCWAAAAAAAAAAADDBSSSSSBDBDDKKK..",
    ".............KKDSSSSAAADDCCWAAAAAAAAADDBSSSSSSDADDDDKKK.",
    ".............KKDDSSSSAADDDCCWAAAAAAADBBSSSSSSDAWCADDDKKK",
    ".............KKDDDSSSSSDDDSCCWAAAAADBSSSSSSSDAWCCCCADDKK",
    ".............KKKDDDSSSSDDDSSCCCAAADBSSSSSSSDAWCCCCAABDKK",
    "..............KKKDDDDSSDDDSSSCCCADBSSSSSSSDAWCCCCAABBDKK",
    "...............KKKDDDDSDDDSSSSCCCBSSSSSSSDAWCCCCAABSBDKK",
    "................KKKDDBDDDDBSSSSCCSSSSSSSDAWCCCCAABSSBDKK",
    "................KKjjDDBDDDBBSSSDBSSSSSSDAWCCCCCABSSSBDKK",
    "...............KKKjHODDBDDBBBSSDBSSSSSDAWCCCCCABSSSSBDKK",
    "..............KKKjHJOTDDBDBBBBSDBSSSSDAWCCCCCABSSSSBBDKK",
    ".............KKKjHJOTTTDDBBBBBBDBSSSDAWCCCCCABSSSSBBDDKK",
    "............KKKHHJOTTTOJDDBBBBBBBBBSDWCCCCCABSSSSBBDDKKK",
    "...........KKKHHHOTTTOOJJDDDBBBBBBBBDAAACCABSSSSBBDDKKK.",
    "..........KKKHHHHHTTOOJJJHHDDBBBBBBBDAAAAABSSSSSBDDKKK..",
    ".........KKKHOIHHHHOOJJJHHHKDDBBBBBBDAAAAABSSSSBDDKKK...",
    "........KKKHHOOIHHHHHJJHHHjKKDDBDDDBDAAAAABSSSBDDKKK....",
    ".......KKKHHHHOOOHHHHHHHHjKKKKDDBBBDDAAAAABSSBDDKKK.....",
    "......KKKHJJHHHOOOOHHHHHjKKKKKKDDBBBDAAAAABSBDDKKK......",
    ".....KKKjHJJJHHHOOOOHHHHKKK..KKKDDBBDAAAAABBDDKKK.......",
    ".....KKjHHHJJJHHHHOOOHHKKK....KKKDDBDAAAAABDDKKK........",
    "....KKKOTTHHJJJJHHHOOOKKK......KKKDDDAAAAADDKKK.........",
    "...KKKHOTTTHHJJJJHHHOOKK........KKKDDDDDDDDKKK..........",
    "..KKKHHHOTTTHHHJJJHHKKKK.........KKKKKKKKKKKK...........",
    ".KKKHJJHHOTTOHHHJJJKKKK...........KKKKKKKKKK............",
    "KKKHHJJJHHOOOOHHHJJKK...................................",
    "KKjHHHJJJHHHOOOHHHKKK...................................",
    "KKjjHHHJJJHHHOOOHKKK....................................",
    "KKKjHHHHJJJHHHOOKKK.....................................",
    ".KKjHHHHHJJJHHHKKK......................................",
    ".KKKHHHHHHJJJHKKK.......................................",
    "..KKjHHHHHHJJKKK........................................",
    "..KKKHHHHHHHKKK.........................................",
    "...KKjjjHHHKKK..........................................",
    "...KKKKKKKKKK...........................................",
    "....KKKKKKKK............................................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const backswing = pulse(t, 5, 12, 13, 18);
    const strike = pulse(t, 14, 18, 19, 22) + .57 * pulse(t, 21, 25, 26, 35);
    tilt(mallet, 12, 39, .22 * strike - .11 * backswing, 0, Math.round(2 * strike));
    return canvas;
  };
})();
return hammer_16bit;
},
function(){
const shovel_16bit = (() => {
  // スコップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#4a5475", S: "#7084af",
    A: "#9cb5d1", C: "#daefff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e"
  };

  const spade = { x: -2, y: -2, rows: [
    ".............KKKK............................",
    "............KKKKKKKK.........................",
    "...........KKKMMKKKKK........................",
    "..........KKKMRRMMMKKK.......................",
    ".........KKKMRPPRRMMKK.......................",
    "........KKKMRPPPRRRMKKK......................",
    ".......KKKMRPPPRRRRMMKKK.....................",
    "......KKKMRPPPRKRRRRMMKK.....................",
    ".....KKKMRWPPRKKKRRREMKKK....................",
    "....KKKMRWPPRKKKKKRRRMMKK....................",
    "...KKKMRWPPRKKK.KKRRREMKKK...................",
    "..KKKMRWPPRKKK..KKKRRRMMKK...................",
    ".KKKMRWPPRKKK....KKKRREMKK...................",
    "KKKMRPPPRKKK......KKRREMKK...................",
    "KKMRPPPRKKK.......KKRREMKK...................",
    "KKMEPPRKKK........KKRREMKK...................",
    "KKKMRRRRKKKK......KKREEKKK...................",
    ".KKMERRRRKKKK.....KKREMKKK...................",
    ".KKMEERRRRRKKKKKKKKKREMHKKK..................",
    ".KKKMEERRRRRKKKKKKKREEHTHKKK.................",
    "..KKKKMEERRRRRRRRRREEHTOOHKKK................",
    "...KKKKMEERRRRREEEEEHTOOOOHKK................",
    ".....KKKMMEEEEEEEEEHTOOOOHjKKK...............",
    "......KKKKMMMMEEEEHTOOOOHITjKKK..............",
    ".......KKKKKKKMMMHOOOOOHTTITjKKK.............",
    ".........KKKKKKKKKHOOOHTTTTITjKKK............",
    ".............KKKKKKHOHJJTTTTITjKKK...........",
    ".................KKKHjJJJTTTTITjKKK..........",
    "..................KKKKjJJJTTTTITjKKK.........",
    "...................KKKKjJJJTTTTITjKKK........",
    ".....................KKKjJJJTTTTITjKKK.......",
    "......................KKKjJJJTTTTTTjKKK......",
    ".......................KKKjJJJTTTTTTjKKK.....",
    "........................KKKjJJJTTTTTTjKKK....",
    ".........................KKKjJJJTTTTTTjKKK...",
    "..........................KKKjJJJTTTTJJjKKK..",
    "...........................KKKjJJJTTTJJJjKKK.",
    "............................KKKjJJJTJJJJJjKKK",
    ".............................KKKjJJJJJJJJJjKK",
    "..............................KKKjJJJJJJJjKKK",
    "...............................KKKjJJJJJjKKK.",
    "................................KKKjJJJjKKK..",
    ".................................KKKjJjKKK...",
    "..................................KKKjKKK....",
    "...................................KKKKK.....",
    "....................................KKK......"
  ] };

  const blade = { x: 14, y: 15, rows: [
    ".....................KKK...............",
    "....................KKKKK..............",
    "..................KKKKDKKK.............",
    ".................KKKKDBDKKKK...........",
    "............KKK.KKKDDBSBDKKKK..........",
    "...........KKKKKKKDDBSCSBDDKKK.........",
    "..........KKKBKKKDDBSCWWSBDDKKK........",
    ".........KKKBSBKDDBSCWWWCSBDDKKK.......",
    "........KKKBWSSBDBSCWWWCCASBDDKK.......",
    ".......KKKBSSWSSBSCWWWCCCCASBDKKK......",
    "......KKKBAASSWSBBWWWCCCCCCASDDKK......",
    ".....KKKBSAAASSWSBWWCCCCCCCASBDKKK.....",
    ".....KKBSSSAAASSWSBCCCCCCCCCASDDKKK....",
    ".....KKKBSSSAAASSSSBCCCCCCCCCSBDDKK....",
    "....KKKDDBBSSAAASSSBBCCCCCCCCASBDKKK...",
    "...KKKDDDBBBSSAAASSSBBCCCCCCCCSBDDKK...",
    "..KKKDDDBSCCBBSAAASSSBCCCCCCCCASBDKKK..",
    "..KKDDDBSCWWCBBSAAASSSBCCCCCCCCSBDDKK..",
    ".KKKDDBSCWWWCCBBBAAASSBCCCCCCCCASBDKKK.",
    "KKKDDBSCWWWCCCCBBBAAASSBCCCCCCCASBDDKK.",
    "KKDDBSCWWWCCCCCCBBBAAASBACCCCCCASSBDKK.",
    "KKKDDBSWWCCCCCCCCABBAASSBACCCCCCSSBDKK.",
    ".KKKDDBSCCCCCCCCCCABBBSSBAACCCCCSSBDKK.",
    "..KKKDDBSSCCCCCCCCCAABBBSBAACCCCSSBDKKK",
    "...KKKDDBBSCCCCCCCCCAAABBBAAAACCASBDDKK",
    "....KKKKDBBSCCCCCCCCCCAAABBAAAACASSBDKK",
    ".....KKKKDBBSCCCCCCCCCCCCAAAAAAAASSBDKK",
    ".......KKKDBBSCCCCCCCCCCCCCAAAAAASSBDKK",
    "........KKKDBBBSCCCCCCCCCCCCCCAAASSBDKK",
    ".........KKKKDBBSWWCCCCCCCCCCCCCSSSBDKK",
    "..........KKKKDBBBSWWWCCCCCCCCCSSSBBDKK",
    "............KKKDDBBBSSWWSCCCCSSSSSBDKKK",
    ".............KKKKDDBBBBBSSSSSSSSSBBDKK.",
    "..............KKKKKDDDBBBBBBBBBBBBDKKK.",
    "................KKKKKKDDDDBBBBBDDDDKK..",
    "..................KKKKKKKKDDDDDKKKKKK..",
    ".....................KKKKKKKKKKKKKKK...",
    ".........................KKKKKKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const dig = pulse(t, 6, 14, 22, 33);
    const lift = pulse(t, 17, 26, 29, 40);
    const d = Math.round(3 * dig);
    const a = -.135 * lift;
    const dy = d - Math.round(2 * lift);
    tilt(spade, 15, 16, a, d, dy);
    tilt(blade, 15, 16, a, d + 2, dy + 2);
    return canvas;
  };
})();
return shovel_16bit;
},
function(){
const fishingrod_16bit = (() => {
  // 釣り竿　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    V: "#154336", U: "#4db349", L: "#adec55"
  };

  const handle = { x: -3, y: 20, rows: [
    ".................KKK................",
    "................KKKKKK..............",
    "...............KKKDKKKKK............",
    "...............KKDBBDKKKKK..........",
    "..............KKKBCCBBDKKKK.........",
    ".............KKKDBCCCCBBDKK.........",
    ".............KKDBBBCCCCBKKK.........",
    "............KKKHDBBBBCCDKK..........",
    "...........KKKjJOODBBBBKKK..........",
    "..........KKKjHTOOJDDBDKK...........",
    "..........KKjHTOOJJJJDjKK...........",
    ".........KKKHJTOOJJJHjKKKK..........",
    "........KKKjADOOJJJHHjKKKKKKK.......",
    ".......KKKjHDADJJJJHjKKKKKKKKK......",
    ".......KKjHJTDAADJHKKBBBBBKKKKK.....",
    "......KKKjJTOODDBBKSAAASSSBKKKKK....",
    ".....KKKjHTOOJJJBKSAAASSSSSBKKKK....",
    "....KKKjHJTOOJJJBKAACSSSSSSBBKKK....",
    "....KKjHJTOOJJJHjSSASSSASSSSBKKKK...",
    "...KKKjHOOOJJJHjKSSKSSAAASSKBDKKK...",
    "..KKKjHJOOJJJHHjKSSKSAACDASKBDKKK...",
    ".KKKjHJOOOJJJHjKKDSKKSADCCDKBDKKKK..",
    ".KKjHJOOOJJJHjjKKKSSKKSADDCDDSSSKKK.",
    "KKKjHJOOJJJHjjKKKKDSSKKKKKDCACCSSKKK",
    "KKjHKKKOJJHHjKKKKKKDDBKKKBDDACCSSDKK",
    "KKjHWBKKJJHjjKKKKKKKDDDDDDDDAAASSDKK",
    "KKKHBWWKKKjjKKK.KKKKKKDDDKKDDSSSDDKK",
    ".KKjHBBBBKKKKK...KKKKKKKKKKKDDDDDKKK",
    ".KKjHHBBBBKKK.....KKKKKKKKKKKDDDKKK.",
    ".KKKHHHHBBKKK........KKKKK.KKKKKKK..",
    "..KKjjjjjKKKK...............KKKKK...",
    "..KKKKKKKKKK........................",
    "...KKKKKKK.........................."
  ] };

  const rod = { x: 13, y: -1, rows: [
    "..............................KKKKK....",
    ".........................KKKKKKKKKKKK..",
    ".......................KKKKKKKVVVVVDKK.",
    ".....................KKKKVUUUUUUUUDCDKK",
    "...................KKKKVUUUUUUUUVDCCCDK",
    ".................KKKDCUUUUUUVKKKKKDCDK.",
    "................KKKVDDCUUVVKKKKKKKKDKK.",
    "...............KKVVUDDCVVKKKKK....KKK..",
    "..............KKVVUUUDDKKKK............",
    "............KKKVVUUUVDDKK..............",
    "...........KKKVUUUVVKKK................",
    "..........KKKVUUUVKKK..................",
    ".........KKKVUUUVKK....................",
    "........KKKVUUUUKK.....................",
    ".......KKDAUUUUKK......................",
    ".......KKDDAUUKK.......................",
    "......KKKVDDAKK........................",
    ".....KKKVLUDDAK........................",
    ".....KKVLUUUDDK........................",
    "....KKVLUUUKKK.........................",
    "...KKKVLUUKK...........................",
    "...KKVLUUVKK...........................",
    "..KKVLUUUKK............................",
    ".KKVLUUUVKK............................",
    ".KKVUUUUKK.............................",
    "KKVUUUUVKK.............................",
    ".KKVUUUKK..............................",
    "..KKVUVKK..............................",
    "...KKVKK...............................",
    ".....KKK...............................",
    "......K................................"
  ] };

  const hook = { x: 38, y: 30, rows: [
    "..........KK...",
    ".........KDDK..",
    "........KDSSDK.",
    ".......KDDSSDDK",
    "........KDDDDK.",
    ".........KDADK.",
    ".........KDADK.",
    ".K.......KDADK.",
    "KDKK.....KDADK.",
    "KDDDKK..KDDADK.",
    "KDDDDDK.KDDADK.",
    "KDDDDK..KDDADK.",
    "KDADDK.KKDDWDK.",
    "KDDADDKDDDWDK..",
    ".KDDADDDDWDDK..",
    "..KDDACCCDDK...",
    "...KDDDDDDK....",
    "....KKKKKK....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const bendDown = 1 + Math.sin(phase);
    const dir = Math.round(2 * bendDown);
    const swing = Math.round(3 * Math.sin(phase - .6));
    rod.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = rod.x + i;
        const flex = Math.max(0, (x - 17) / 31) ** 2;
        dot(x, rod.y + j + Math.round(flex * 2 * bendDown), row[i]);
      }
    });
    paint(handle);
    for (let row = 4; row <= 32; row++) {
      const x = 48 + Math.round(swing * (row - 4) / 28);
      dot(x, row + dir, "D");
      dot(x + 1, row + dir, "S");
    }
    paint(hook, swing, dir);
    return canvas;
  };
})();
return fishingrod_16bit;
},
function(){
const torch_16bit = (() => {
  // たいまつ　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#771933", E: "#ca2130", R: "#fa321e",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ff9615", G: "#ffbf1f", Y: "#fff451", I: "#ffdf9e",
    F: "#fff9bb", o: "#ff6316"
  };

  const stick = { x: 8, y: 21, rows: [
    ".KKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKK",
    "KKjHHHHHHHHHHHHjKK",
    "KKjHJJJJJJJJJHHjKK",
    "KKjHJJJJJJJJJHHjKK",
    "KKjHJJJJJJJJJHHjKK",
    "KKKjJJJJJJJJJHjKKK",
    ".KKjJJJJJJJJJHjKK.",
    ".KKjHJJJJJJJJHjKK.",
    ".KKjHJJJJJJJJHjKK.",
    ".KKjTTJJJJJJHHjKK.",
    ".KKjTTTTTJJJHHjKK.",
    ".KKjTTTTTJJJHHjKK.",
    ".KKjHTTTTJJJHjKKK.",
    ".KKKjTTTTJJJHjKK..",
    "..KKjTTTTJOJHjKK..",
    "..KKjTTTTJOJHjKK..",
    "..KKjTTTTJOJHjKK..",
    "..KKjTTTTJOJHjKK..",
    "..KKjHTTTOJHHjKK..",
    "..KKjjTTTOJHjKKK..",
    "..KKKjTTTOJHjKK...",
    "...KKjTTTOJHjKK...",
    "...KKjJTTJJHjKK...",
    "...KKjJTTJJHjKK...",
    "...KKjHHHJHHjKK...",
    "...KKjjJJHHjjKK...",
    "...KKKjJJJHjKKK...",
    "....KKjJJJHjKK....",
    "....KKjHHHHjKK....",
    "....KKjjjjjjKK....",
    "....KKKKKKKKKK....",
    ".....KKKKKKKK....."
  ] };

  const fire = { x: -1, y: -1, rows: [
    "..................M................",
    ".................MMM...............",
    "................MMEMM..............",
    "................MMEEMM.............",
    "...............MMEEEEMM............",
    "...............MMEREEMM............",
    ".............MMMERRREEMM...........",
    "...........MMMMMRRoREEEMM..........",
    ".........MMMMMRRRooRREEMM..........",
    "........MMMMERRooooRREEMM..........",
    "........MMEERRoooooRRREMMM....M....",
    "........MMERRooooToRRREEMM...MMM...",
    "....M...MMERRoooTToRRRREMM...MMM...",
    "...MMM.MMEERRooTTToRRRREMM..MMMMM..",
    "...MMM.MMERRRooTTTooRRREMMMMMMEMM..",
    "..MMMM.MMERRooTTTTooRREEEMMMMMEMMM.",
    "..MMEMMMERRRooTTTToooREEEEMMMEEEMM.",
    ".MMMEMMMERRRooTTTTToooRREEEMMEERMM.",
    ".MMEEMMERRRooTTTTTTTooRRRREEEEERMMM",
    "MMMEEEEERRRooTTTTTTTTooRRRREEEoREMM",
    "MMEREEERRRoooTTTTTTTTooRRRRRRooREMM",
    "MMERRRERRRooTTTTTTTTTTooRRRRRooEEMM",
    "MMEERRRRRoooTTTTTTTTTTToooRRoooEMMM",
    ".MMERooRRoTTTTTTTTTTTTTTooooToREMM.",
    ".MMERRooTTTTTTTTTTTTTTTTTToTToREMM.",
    ".MMEERooTTTTTTTTTTTTTTTTTTTTooEMMM.",
    "..MMERRoTTTTTTTTTTTTTTTTTTTTooEMMM.",
    "..MMMERooTTTTTTTTTTTTTTTTTTToEMMM..",
    "...MMEERoTTTTTTTTTTTTTTTTTToEMMM...",
    "....MMERoTTTTTTTTTTTTTTTTTTEMMM....",
    "....MMMERoTTTTTTTTTTTTTTTTEMMM.....",
    ".....MMMMEoTTTTTTTTTTTTToEMMM......",
    "......MMMMMMoTTTTTTTTTMMMMMM.......",
    "........MMMMMMMMMMMMMMMMMM.........",
    "...........MMMMMMMMMMMMM..........."
  ] };

  const heart = { x: 6, y: 11, rows: [
    "............G.......",
    "............G.......",
    "...........GGG......",
    "...........GGG......",
    "..........GGYGG.....",
    "..........GYYGG.....",
    ".........GYYYGG.....",
    ".......GGYYYYGG.....",
    "......GGYYYYYGG...G.",
    "......GYYYYFYGG..GG.",
    "G....GGYYYFFYGGGGGG.",
    "GGG..GGYYFFFYYGGGYGG",
    ".GYGGGYYFFFFFYYGYYGG",
    ".GYYYGYFFFFFFYFYYYGG",
    ".GGYYYYFFFFFFFFYYYGG",
    "..GYYYYFFFFFFFFFYYGG",
    "..GGYYFFFFFFFFFFYYG.",
    "...GGYFFFFFFFFFYYGG.",
    "....GYYFFFFFFFYYGG..",
    "....GGYYYFFFFYYG....",
    ".....GGGGGGGGG......"
  ] };

  const wrap = { x: 5, y: 25, rows: [
    "...........KKKKKKKKKK...",
    ".KKKKKKKKKKjjjjjjjjjjK..",
    "KjjjjjjjjjjjTTTTTTTTJjK.",
    "KjJJTIIIIIIITTTTTTTTJHjK",
    ".KJJTTTTTTTTTJJJJJJJHHjK",
    ".KjJJJJJJJJJJJJJJJJJHHK.",
    ".KjjJJJJJJJJHHHHHJJHHjK.",
    ".KjjjjJJJJHHHHHHJHHHHK..",
    "..KjHjjjjjJJJJHHHHHHjK..",
    "..KjHHHHHjjjjjJJJjHjK...",
    "..KjjHHOOOHHHjjjjjjjK...",
    "...KjjHHHHOOOOHHHjjjK...",
    "....KjjHHHHHHjjjjjKK....",
    ".....KKjjjjjjKKKKK......",
    ".......KKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const beat = t * Math.PI / 18;
    paint(stick);
    bend(fire, (j, y) => Math.max(0, 26 - y) *
      (.105 * Math.sin(beat * 2 + y * .21) + .055 * Math.sin(beat * 5 + y * .34)),
      Math.round(Math.sin(beat * 3)));
    bend(heart, (j, y) => (29 - y) * .15 * Math.sin(beat * 3 - .7 + y * .19),
      Math.round(1.6 * Math.cos(beat * 2)));
    paint(wrap);
    return canvas;
  };
})();
return torch_16bit;
}
]);
