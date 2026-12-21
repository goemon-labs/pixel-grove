window.pixelBatch("491-16bit",[
function(){
const glassblower_16bit = (() => {
  // ガラス職人　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", t: "#ffdab3",
    o: "#ff6b22"
  };

  const artisan = { x: -1, y: -1, rows: [
    ".............KKKKK................",
    ".........KKKKHHHHHKKKK............",
    ".....KKKKHHHHHHHHJHHHHKK..........",
    "....KHHHHHHHHHHHJJJHHHHHKKKKKK....",
    "....KHHHHHHHHHHHJJOJJHHHHHHHHHK...",
    "....KHHJJHHHHHHJJOOOJJHHHHJJJHHK..",
    "...KHHHOOJJJJHHJJOOOJJJJJOOOOJHK..",
    ".KKHHHHHJOTTTJJJOOOOOOOOOOOOJJJHK.",
    "KHHHHHHHJJTTTTTOOOOOOJJJOOOJJJJHK.",
    "KHHHHHHHJJJHTTTTTOOJJHJJJJJJJJJJHK",
    "KHJJJJHHHJHHHHTTTJJHHHHHJJJJJJHHHK",
    "KHJJJJJJJJHtHHHHHHHHHtHHHHJJHHHKK.",
    "KHHJJJJJJHHtttHDDDDDDttHHHHDDDtK..",
    "KHHJJJJJJHHtttDSSSSSSDIIIHDSSSDK..",
    "KHHHJJJDDDDDDDBBKKAABDDDDDBBAADDK.",
    "KHHHHJtDDDDDKBBKKAAAKBDKKBBAAAKDKK",
    ".KHHHttDDDDDKBKKAAAKKKDKKBAAAKKKKK",
    ".KHHttttttttKBKAAAKKKKDKKDAAKKKDKK",
    "..KstHHHtttsKDBAAKKKKDDKIKDBKKDKIK",
    "..KstHHHtttstKDBKKKKDDKIIIKDDDKIIK",
    "..KsstttttssttKDDDDDDKIIIIIKKKIIIK",
    "...KsstttssttttKKKKKKIIIIIIIIIIIK.",
    "....KssssstttPPPPPIIIIIIIHHHIIIIK.",
    ".....KsssssttPPPPPIIIIIIHHHHHIIK..",
    "......KWWsssttttttttIIIIIHHHIKK...",
    ".....KWWWWssssttttttttIIIIIHK.....",
    "....KWWWSSSSSsssstttttsssHHHK.....",
    "...KSWAAAAAAASSHsssssWWHHHHHSK....",
    "...KSACWWWCAAASSHHHHHHHHHHHHSK....",
    "...KACCWWWCCAAASHHHHHHHHHHHHSK....",
    "...KAACCCCCAAAASCCJJJJJJJJHHSK....",
    "...KAAAAAAAAACCCCCCJJJJJJJHHSK....",
    "...KBAAAAAACCCCCCCCCCJJJJJHHSK....",
    "...KSBAAASSSCCCCCCCCCCJJJJJHSK....",
    "....KBBBSSSSSSSCCCCCCJJJJJJHK.....",
    ".....KBBBBBSSSSSSSCCCTTTTJJHHK....",
    "......KSSBBCCCSSSSSSHHHHHJJHHK....",
    ".......KSSHHJJOCCSSSHHHHHJJHHK....",
    "........KSHHJJOOOOHHHHHHHJJHHK....",
    ".......KDBHHJJOOOOHHHHHHHJJJHK....",
    "......KKBBHHJJOOOOOJJJJJJJJJHK....",
    "......KKBHHHJJJJJJJJJJJJJJJJHHK...",
    "......KKBHHHHHHHHHHHHHHHHHHHHHK...",
    "......KKBHHHHHHHHHHHHHHHHHHHHHK...",
    "......KHHHHHHHHHKKKKBHHHHHHHHHHK..",
    ".....KHJJOOOOOJHHKKKHJJOOOOOOJHHK.",
    "....KDJJJJJJJJJJHDKDJJJJJJJJJJJHDK",
    "....KDHJJJJJJJJHHDKDHJJJJJJJJJHHDK",
    ".....KDHHHHHHHHHDK.KDHHHHHHHHHHDK.",
    "......KDDDDDDDDDK...KDDDDDDDDDDK..",
    ".......KKKKKKKKK.....KKKKKKKKKK..."
  ] };

  const pipe = { x: 15, y: 20, rows: [
    "..................KKK......KKK..",
    "...........KKKKKKKtttKKKKKKDOOK.",
    "..........KCCWWWWFFFttWWWWDDOODK",
    "..........KCCCCCFFFFFttCCCDDOODK",
    "..........KBBBBHtFFFtttHBBDDOODK",
    "...........KKKKHtttttttHKKKDOOK.",
    ".............KKHHtttttHHK..KKK..",
    "....KKKKK..KKsssHHtttHHK........",
    "..KKtttssKKssssssHHHHHHK........",
    ".KtFFFFFtssssssssHHHHHHK........",
    "KttFFFFFttsssssHHHHHHKK.........",
    "KttFFFFFttsHsHHHHHHKK...........",
    "KtttttOtttsHHHHHHKK.............",
    "KHtttttOtsHHHHHKK...............",
    ".KHHtttOsHHHHKK.................",
    "..KHHHHHHHHKK...................",
    "..KHHHHHHKK.....................",
    "...KKKKKK......................."
  ] };

  const puff = { x: 13, y: 20, rows: [
    "..IIIIIt...",
    "IIIFFFIIIt.",
    "IIPPPPFIIt.",
    "IIPPPPIIIts",
    ".sIIIIItss.",
    ".sssssssss.",
    "....sss...."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 29) % 72;
    const breath = Math.min(1, Math.max(0, k / 18), Math.max(0, (39 - k) / 8));
    paint(artisan);
    if (breath > .4) paint(puff, Math.round(2 * breath) - 1);
    paint(pipe);
    const size = 2 + Math.round(6 * Math.min(1, k / 25, (72 - k) / 13));
    const x = 44 + size;
    const cool = Math.round(19 * Math.min(1, Math.max(0, (k - 32) / 16)));
    for (let y = -size; y <= size; y++) {
      for (let u = -size; u <= size; u++) {
        const d = u * u + y * y;
        if (d > size * size + size / 2) continue;
        const cold = cool > size - u;
        const rim = d > (size - 1) ** 2;
        const light = (u + 1) ** 2 + (y + 2) ** 2 < (size - 2) ** 2;
        const color = cold ? (light ? "n" : "d") : (light ? "G" : "o");
        dot(x + u, 23 + y, rim ? "K" : color);
      }
    }
    if (size >= 4) shine(x - 2, 21, size > 6 ? 2 : 1, cool < 8 ? "Y" : "W");
    if (k > 47 && k < 56) shine(x + 4, 26, 2);
    return canvas;
  };
})();
return glassblower_16bit;
},
function(){
const teapotspirit_16bit = (() => {
  // 化け急須　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7"
  };

  const feet = { x: 13, y: 43, rows: [
    "....KKKKK..........KKKKKK....",
    "...KZZZZZK........KZZZZZZK...",
    "..KZzzzzzZK......KZzzzzzzZK..",
    ".KZXXXXXXZZK....KZXXXXXXXZZK.",
    "KQZXXXXXXZZQK..KQZXXXXXXXZZQK",
    ".KQZXXXXZZQK....KQZXXXXXZZQK.",
    "..KQZZZZZQK......KQZZZZZZQK..",
    "...KQQQQQK........KQQQQQQK...",
    "....KKKKK..........KKKKKK...."
  ] };

  const kettle = { x: -1, y: 15, rows: [
    ".................................................KKKKKKK....",
    "..........KKKKK........KKKKKKKKK................KGGGHQQQK...",
    ".......KKKXXXXXKKKKKKKKYYYYYYYYYKKKKK...........KGGGGGHQK...",
    "......KQXXXXXXXXXQYYYYYQQQQQQQQQYYYYYKK.........KHHGGGGGHKK.",
    ".....KZXXXXZZZXXYYQQQQQQQQQQQQQQQQQQQYYKK......KQQXHHGGGGGHK",
    "....KZXXXZZZZZKYYQQQQQQQQQQQQQQQQQQQQQYYKK.....KQZXXXHHGGGHK",
    "...KZWWZZZZQQQOOYYQQQQQQQQQQQQQQQQQQQYYOOK....KQQXWXXZZHHHHK",
    "..KQXWWZZQQQQKKOOOYYYYYQQQQQQQQQYYYYYOOOKKK...KQZXWXXZZZQKK.",
    "..KZXWWZQQQKKXKKOOOOOOOYYYYYYYYYOOOOOOOKKK...KQQZWXXZZQKK...",
    ".KQZXXZQQKKKXXKKKKOOOOOOOOOOOOOOOOOOOKKKKZK..KQQXWXXZQK.....",
    ".KQXXZZQK..KXXZZKWWKKKKOOOOOOOOOKKKKKKKZZZZKKQQZWXXZQK......",
    ".KZXXZQQK.KXXXZZWWWKKKKKKKKKKKKKKKKKKKZZZZZKKQQXWXXZQK......",
    "KQZXXZQK..KXXZZWWWXXXXXKKKKKKKKKXXZZKWKZZZZZQQZWXXZZQK......",
    "KQZXXZQK.KXXXZWWWXXXXXXXKWWKXXXXXXXKWWWKZZZZQXXXXXZQQK......",
    "KQZXXZQK.KXXXZWWXXXXXXXKWWWWKXXXXXKWWWKKKZZZZXXXXZZQK.......",
    "KQZZXXQK.KXXZZXXXXXXXXKWWWKKKKXXXXKWWWKKKZZZZXXXXZZQK.......",
    "KQQZXXZKKQXXZZXXXXXXXXKWWWKKKKXXXXKWWWKKKZZZZQXXZZQQK.......",
    ".KQZXXXQKQXXXZZXXXXXXXKWWWKKKKXXXXXKWWKKZZZZZQXZZZQK........",
    ".KQZZXXZKQZXXXZXXXXXXXKWWWKKKKXXXXXXKWKZZZZZZQZZZQQK........",
    ".KQQZZXXXQZXXXZZXXXPPPPKWWWWKXXXXXXXZKZPPPPZZQZQQQK.........",
    "..KQZZZXXQZZXXXZXXXPPPPXKWWKXXXXXXXXZZZPPPPZZQQQQK..........",
    "..KQQZZZXXQZXXXXZXXXXXXXXKKXXKXXXKZZZZZZZZZZQQQQK...........",
    "...KQQZZZZQZZXXXXZZXXXXXXXXXXXKZKZZZZZZZZZZZQQKK............",
    "....KQQQZZQQZZZXXXZZXXXXXXXZZZZKZZZZZZZZZZZQQK..............",
    ".....KQQQQZQZZZGGQXZZZXXZZZZZZZZZZZZZYYQZZZQK...............",
    "......KQQQQQQZZQQGGGQZZZZZZZZZZZZYYYYQQQZZQK................",
    ".......KKKQQQQZZZQQQGGGGQZZZZYYYYQQQQQZZZQQK................",
    "..........KKKQQQZZZZQQQQGGYYYQQQQQZZZZZQQQK.................",
    ".............KKQQZZZZZZZQQQQQQZZZZZZZZQQKK..................",
    "...............KQQQQZZZZZZZZZZZZZZZQQQQK....................",
    "................KKQQQQQZZZZZZZZZQQQQQKK.....................",
    "..................KKQQQQQQQQQQQQQQQKK.......................",
    "....................KKKKQQQQQQQKKKK.........................",
    "........................KKKKKKK............................."
  ] };

  const cap = { x: 13, y: 7, rows: [
    "...........KKKKK...........",
    "..........KGGGGGK..........",
    ".........KGYYYGGGK.........",
    "........KHYYYYYGGHK........",
    "........KHGYYYGGGHK........",
    "......KKKHHGGGGGHHKKK......",
    "....KKXXXXHHHHHHHXXZZKK....",
    "...KXXzzWWWWHHHXXXXXXZZK...",
    "..KXXzzzWWWWzzzzXXXXXXZZK..",
    ".KQXXXzzzzzzzzzXXXXXXXZZQK.",
    ".KOOOOOOOOOOOOOOOOOOOOOOOK.",
    "KOYYYYYYYYYYYYYYYYYYYYYYYOK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOHK",
    ".KHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KKKKQQQQQQQQQQQQQQQKKKK..",
    "......KKKKQQQQQQQKKKK......",
    "..........KKKKKKK.........."
  ] };

  const steam = { x: 24, y: 7, rows: [
    ".....BBBBB.....",
    "..BBBWWWWWBBB..",
    ".BWWWWWWWWWWWB.",
    "BWWWWAAAAAWWWWB",
    "BWWAABBBBBAAWWB",
    "BWWWWBBBBBWWWWB",
    "BAWWWWWWWWWWWAB",
    ".BAAAWWWWWAAAB.",
    "..BBBAAAAABBB..",
    ".....BBBBB....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const k = (t + 12) % 60;
    const a = Math.PI * k / 15;
    const hop = n => n < 0 || n > 12 ? 0 : 1 - ((n - 6) / 6) ** 2;
    const lift = hop(k - 4) + .67 * hop(k - 16) + .4 * hop(k - 28);
    const dy = Math.round(1.2 * Math.sin(a));
    paint(feet);
    paint(kettle, 0, dy);
    tilt(cap, 26, 19, .26 * lift * Math.cos(k * Math.PI / 9), 0, dy - Math.round(6 * lift));
    if (k >= 9 && k < 34) {
      const u = (k - 9) / 25;
      const x = 6 + Math.round(6 * Math.sin(u * Math.PI));
      paint(steam, x, 5 - Math.round(17 * u));
      if (k < 20) disk(36, 17 - Math.round(10 * u), 1, "W");
    }
    return canvas;
  };
})();
return teapotspirit_16bit;
},
function(){
const flyingfish_16bit = (() => {
  // 波間のトビウオ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", Z: "#10959a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const swell = { x: 0, y: 35, rows: [
    "...............................................aaa.....",
    "..............................................aWWWa....",
    ".............................................aWWWWWaa..",
    "........aaa.................................aWWWWWWWna.",
    "......aaWWWaa.........................a......aWWWWWna..",
    ".....aWWWWWWWa.....................aaana....annWWWdaa..",
    "....aWWWWWWWWWaa..................aWWWnnaa..annnddddaa.",
    "....anWWWWWWWnnna................aWWWWWnnaaannnddddbaaa",
    "....annnWWWnnnnnnaa...............aWWWnnnnannnndddbbbaa",
    "...annnnnnnnnnnnnnna.............annnddnnnnnnndddbbbaa.",
    "..annnnnnccnnnnnnnnnaaaaaaaaaaaaaddddddddnnnndddbbbaaa.",
    ".annnnnncccccccccnnnncccaaaaaCCCCdddddbbdddndddbbbbaa..",
    "annnnnbbccccccccccccccccccCCCCCCCddbbbbbbbdddbbbbbaaa..",
    ".aaabbbbccccbbbccccccccbbbCCCCddbbbbbbbbbbbbbbbbbaaa...",
    "..aaaabbccbbbbbbbbbbaaaaaaaaaaabbbbbbbbbbbbbbaaaaaaa...",
    "...aaaaaabbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa....",
    ".....aaaaaabbbaaaaaa......aaaaaaaaaaaaaaaaaaaaaa.......",
    "......aaaaaaaaaaaa................aaaaaaaa.............",
    "..........aaaaa........................................"
  ] };

  const farFin = { x: 4, y: 0, rows: [
    ".KKKKKK.......................",
    "KaaaaaaKKKKKKK................",
    ".KaaccccaaaaaaKKK.............",
    "..KaacccccccccaaaKK...........",
    "...KaaccccccccccaaaKKK........",
    "....KaacdddccccccccaaaKK......",
    ".....KaacddddnnddccccaaaK.....",
    "......KaacdddnnnddddnccaaK....",
    ".......KaaccddnnnndddnccaK....",
    "........KaaccddnnnndddncaaK...",
    ".........KaaccdddnnnddndcaaK..",
    "..........KaaccdddnnnddndcaaK.",
    "...........KaaaccddnnnddnccaK.",
    "............KaaaccddnnnndncaaK",
    ".............KaaaccddnnnnnccaK",
    "..............KKaaccdddnnnncaK",
    "................KaacccddnnccaK",
    ".................KaacccdcccaaK",
    "..................KaaccccccaK.",
    "...................KaacccaaaK.",
    "....................KaaaaaaaK.",
    ".....................KKaaaaaK.",
    ".......................KKKaaK.",
    "..........................KK.."
  ] };

  const fish = { x: -1, y: 12, rows: [
    ".KK.....................................................",
    "KaaKK...................................................",
    "KaaaaK......................KKKKKKKKKKKKKKK.............",
    "KaacaaK...................KKaaaaaaaaaaaaaaaKK...........",
    "KaaccaaK...............KKKaabbbbbbbbbbbbbbbaaKKK........",
    ".KadccaaK............KKaaabbbbccccnnnnccccccbaaaKK......",
    ".KaadccaaK........KKKaabbbbbccnnnnnnnnccccKKKKbaaaK.....",
    ".KaacdccaaK.....KKaaabbbbccnnnnnnnnccccccKKKWWKcbaaKK...",
    ".KaaccdccaaK.KKKaaabbbcccccnnnnccccccccccKKKWWKcccbaaK..",
    "..KaaccdccaaKaaabbbbcccccccccccccccbbbbbAKKKKKKbbbbbaaK.",
    "...KaaccdccaaabbbbcccccccccccccCCCCCCCCCCKKKKKKAAAbbbaaK",
    "....KaaccaaabbbbbbbbbACCCCCCCCWWWWWWWBWWWKZZZZKCCCCKKKK.",
    ".....KaacccAAAAAACCCCCWWWWWWWWWWWWWWWWBWWWKKKKWCKKKAAaK.",
    "....KaaccccaaAAAAAAACCCCCWWWWWWWWWWWWWBWWPPPPCCCCCAAaK..",
    "....KacccccaaaaaaAAbAAAACCCCCWWWWWWWWWWBWPPPPCCCAAaaK...",
    "...KaaccccaaaaaKKKbbbbAAAAAACCCCCCCCCCCBCCCCCAAAaaKK....",
    "...KaccccaaaaKKKKbbbbbbbaAAAAAAAAAACCCCCCAAAAAaaKK......",
    "..KacccaaaaKK.KbbbbbbbKKKKaaaAAAAAAAAAAAAAAAaaKK........",
    ".KaccaaaaKK..KbbbbbKKK....KKKKaaaaaaaaaaaaaaKK..........",
    ".KaaaaaKK...KbbKKKK...........KKKKKKKKKKKKKK............",
    "KaaKKKK......KK.........................................",
    ".KK....................................................."
  ] };

  const nearFin = { x: 0, y: 21, rows: [
    "........................KKKKKK......",
    ".....................KKKaaaaaaKKKKK.",
    "..................KKKaaabcccbaaaaaaK",
    "................KKaaaaddddddcccbbaK.",
    "...............KaaacdnnddddnccbbaK..",
    ".............KKaacdnnnnddnnccdbaaK..",
    "............KaaaddnnnndcnccbdbaaK...",
    "...........KaaadnnnnddnnccddbaaK....",
    "..........KaabdnnnndcncccdbbaaK.....",
    "........KKaabnnnndcnnccbdbaaaK......",
    ".......KaaacnnnndcncccbdbaaKK.......",
    "......KaaannnndcnnccbddaaKK.........",
    ".....KaaannnnccnccbbdaaaK...........",
    "...KKaabdnndcccbbbbdaaKK............",
    "..KaaabdddcccbbbbbaaKK..............",
    ".KaaabddcbbbbbaaaaKK................",
    "KaaabbbbaaaaaaKKKK..................",
    ".KKKaaaaaaKKKK......................",
    "....KKKKKK.........................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 60;
    const k = (t + 27) % 60;
    const progress = Math.max(0, Math.min(1, (k - 5) / 46));
    const air = Math.sin(progress * Math.PI);
    const fold = (1 - Math.min(1, air * 1.8)) ** 2;
    const dy = Math.round(21 * (1 - air));
    const pitch = -.24 * Math.sin(2 * Math.PI * progress);
    tilt(farFin, 31, 22, pitch - .53 * fold, 0, dy);
    tilt(fish, 31, 22, pitch, 0, dy);
    tilt(nearFin, 31, 22, pitch + .4 * fold, 0, dy);
    bend(swell, (j, y) => Math.sin(k * Math.PI / 15 + y / 3), Math.round(Math.cos(k * Math.PI / 10)));
    for (let i = 0; i < 5; i++) {
      const age = k - (i < 3 ? 4 : 44) - 2 * (i % 3);
      if (age < 0 || age > 12) continue;
      const y = 42 - Math.round((3 + i % 2) * age * (1 - age / 12));
      const x = (i < 3 ? 12 : 35) + i * 3 + Math.round((i % 2 ? 1 : -1) * age * .6);
      disk(x, y, 2, "c");
      disk(x, y - 1, 1, "n");
    }
    return canvas;
  };
})();
return flyingfish_16bit;
},
function(){
const kaleidoscope_16bit = (() => {
  // 魔法の万華鏡　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", n: "#bcf4ff",
    f: "#49266a", p: "#ff90b5", u: "#ffcedc"
  };

  const barrel = { x: 4, y: -1, rows: [
    ".............................KKKKKKKKKKKK...........",
    "...........................KKMMHHHHHHHHHHK..........",
    "..........................KMMHHOGYYYYYYYOHKK........",
    ".........................KMEHOGYFFFFFFFFYOHHK.......",
    ".......................KKMEHOYYYFFFFFFFFYYYHHKK.....",
    "......................KMMHOGYYYYYYYYYYYYYYYYOHMK....",
    "....................KKMEHOGGGYYYYYGGGGGGGGYYYOHHK...",
    "...................KMMEERPHOOOOYGGGGGGGGGGGGGGOHHK..",
    "..................KMMEEPPPPPHHOOOOOOGGGGGGGGGGOOHK..",
    "................KKMEERPPPPPPPRRHHHOOOGGGGGGGGGGOHHK.",
    "...............KMMEEPPPPPPPPRRRRRHHHOOGGGGGGGGGOOHK.",
    ".............KKMMERPPPPPPPPRRRRRRRRHHOOOGGGGGGGOOHK.",
    "............KMMEGYYYYPPPPPRRRRRRRRRRHHOOOGGGGGGOOHK.",
    "...........KMMEEGYYYYYYYYYRRRRRRRRRRRHHOOOGGGGGGOHHK",
    ".........KKMMEPPHHHGYYYYYYYYYRRRRRRRRRHHOOGGGGGGOOHK",
    "........KMMEEPPPPPPHHHHGGYYYYGGHRRRRRRRHHOOGGGGGOOHK",
    "......KKMMEPPPPPPPPPPRRHHHHGGGGGHRRRRREEHHOOGGGOOOK.",
    ".....KMMMEPPPPPPPPPPRRRRRRRHHHGGGHGGGEEEEHOOGGGOOHK.",
    "....KMMEPPPPPPPPPPPRRRRRRRRRRRHGGYYYGGEEEHHOOGOOOHK.",
    "..KKMMEPPPPPPPPPPPRRRRRRRRRRRRRHHYYYGGHEEHHOOOOOHHK.",
    ".KMMMPPPPPPPPPPPPRRRRRRRRRRRRRRRHYYYGGHEEEHOOOOOHK..",
    "KMMEPPPPPPPPPPPPRRRRRRRRRRRRRRRRHHGGGHHEEEHOOOOHHK..",
    ".KERRPPPPPPPPPPRRRRRRRRRRRRRRRREEHHHHHEEEEHHOOHHK...",
    "..KERRPPPPPPPRRRRRRRRRRRRRRRRREEEEHHHGHEEEHHOHHK....",
    "...KERRPPPPPRRRRRRRRRRRRRRRRREEEEEEHGOOHEEMHHHMK....",
    "....KERRPPPRRRRRRRRRRRRRRRRREEEEEEEEHOOHEMMHHMK.....",
    ".....KERRPRRRRRRRRRRRRRRRRREEEEEEEEEEOOHMMMHMK......",
    "......KERRRRRRRRRRRRRRRRRREEEEEEEEEEEOOOHMMMK.......",
    ".......KERRRRRRRRRRRRRRRREEEEEEEEEEEEHOOHMMMK.......",
    "........KERRRRRRRRRRRRRREEEEEEEEEEEEEMOOHMMK........",
    ".........KERRRRRRRRRRREEEEEEEEEEEEEEEMOOHMK.........",
    "..........KERRRRRRRRREEEEEEEEEEEEEEEMMOOOHK.........",
    "...........KERRRRRRREEEEEEEEEEEEEEEMMMHOOHK.........",
    "............KERRRRREEEEEEEEEEEEEEEMMMMMOOHK.........",
    ".............KERRREEEEEEEEEEEEEEEMMMMMMOOHK.........",
    "..............KEREEEEEEEEEEEEEEEMMMMMMKHHHK.........",
    "...............KEEEEEEEEEEEEEEEMMMMMMMKKKK..........",
    "................KEEEEEEEEEEEEEMMMMMMMK..............",
    ".................KEEEEEEEEEEEMMMMMMMK...............",
    "..................KEEEEEEEEEMMMMMMMK................",
    "...................KEEEEEEEMMMMMMMMK................",
    "....................KEEEEEMMMMMMMMK.................",
    ".....................KEEEMMMMMMMMK..................",
    "......................KEKKMMMMMMK...................",
    ".......................K..KMMMMMK...................",
    "...........................KMMMK....................",
    "............................KMK.....................",
    ".............................K......................"
  ] };

  const rim = { x: -1, y: 13, rows: [
    "................KKKKKKKK.................",
    "............KKKKYYYYYGJJKKKK.............",
    "..........KKYYYYYYYYYYYYYGJJKK...........",
    "........KKYYYYYYYFFFFYYYYYYGJJK..........",
    ".......KYYYYYFFFFFFFFOOYYYYYYGJKK........",
    "......KYYYYWWFFFFFKKKKKKOOOYYYGJJK.......",
    ".....KYYYYWWWOKKKKaaaaaKKKKOOYYGJJK......",
    "....KYYYYWWWKKKaaabbbbbaaaKKKOYYGJJK.....",
    "...KYYYYWWWKKaabbbaaaaabbbaaKKOYYGJHK....",
    "...KYYYWWWKaabbaaaaaaaaaaabbaaKOYGGJK....",
    "..KYYYWWWKaabaaaaaaaaaaaaaaabaaKOYGJJK...",
    "..KYYYWWKaabaaaaaaaaaaaaaaaaabaaKOGGJHK..",
    ".KYYYYOKKabaaaaaaaaaaaaaaaaaaabaKKOGJJK..",
    ".KYYYYOKabaaaaaaaaaaaaaaaaaaaaabaKOGGJK..",
    ".KYYYOKKabaaaaaaaaaaaaaaaaaaaaabaKKOGJHK.",
    ".KYYYOKabaaaaaaaaaaaaaaaaaaaaaaabaKOGJJK.",
    "KYYYYOKabaaaaaaaaaaaaaaaaaaaaaaabaKOGJJK.",
    "KYYYYKKabaaaaaaaaaaaaaaaaaaaaaaabaKKGGJHK",
    "KYYYOKabaaaaaaaaaaaaaaaaaaaaaaaaabaKOGJHK",
    "KYYYOKabaaaaaaaaaaaaaaaaaaaaaaaaabaKOGJHK",
    "KYYYOKabaaaaaaaaaaaaaaaaaaaaaaaaabaKOGJHK",
    "KGYYOKabaaaaaaaaaaaaaaaaaaaaaaaaabaKOGJHK",
    "KHYYOKfbaaaaaaaaaaaaaaaaaaaaaaaaabfKOJJHK",
    "KHYYYKKabaaaaaaaaaaaaaaaaaaaaaaabaKKGJJHK",
    ".KYYYOKabaaaaaaaaaaaaaaaaaaaaaaabaKOGJHK.",
    ".KGYYOKfbaaaaaaaaaaaaaaaaaaaaaaabfKOGJHK.",
    ".KHYYOKKabaaaaaaaaaaaaaaaaaaaaabaKKOJJHK.",
    "..KGYYOKfbaaaaaaaaaaaaaaaaaaaaabfKOGJHK..",
    "..KHYYOKKabaaaaaaaaaaaaaaaaaaabaKKOJJHK..",
    "..KHGYYOKfabaaaaaaaaaaaaaaaaabafKOGJJJK..",
    "...KHGYYOKfabaaaaaaaaaaaaaaabafKOGJJJJK..",
    "....KHGYYOKffbbaaaaaaaaaaabbffKOGJJJJK...",
    "....KHHGYYOKKffbbbaaaaabbbffKKOGJJJJK....",
    ".....KHHGGYOKKKfffbbbbbfffKKKOGJJJJK.....",
    "......KHHGGGOOKKKKfffffKKKKOOGJJJJK......",
    ".......KHHHGGGOOOKKKKKKKOOOGJJHJJK.......",
    "........KKHHHGGGGGOOOOOGGGJJHHHKK........",
    "..........KKHHHHHGGGGGJJHHHHHKK..........",
    "............KKHHHHHHHHHHHHHKK............",
    "..............KKKKHHHHHKKKK..............",
    "..................KKKKK.................."
  ] };

  const glass = { x: -4, y: -13, rows: [
    "....a....",
    "...ana...",
    "..annca..",
    ".acWWuca.",
    "acnWWuuca",
    "acnnpuupa",
    ".acnpupa.",
    ".acnpppa.",
    ".aanppaa.",
    ".aacppaa.",
    "..aapaa..",
    "..aacaa..",
    "...aaa...",
    "....a...."
  ] };

  const hub = { x: 15, y: 29, rows: [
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
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const a = t * Math.PI / 36;
    const spread = .5 - .5 * Math.cos(2 * a);
    paint(barrel);
    paint(rim);
    for (let j = 0; j < 6; j++) {
      const angle = a + j * Math.PI / 3;
      const radius = 6 * spread;
      const x = Math.round(Math.sin(angle) * radius);
      const y = -Math.round(Math.cos(angle) * radius);
      const turn = angle + Math.PI * spread;
      const dx = Math.round(Math.sin(turn) * 6);
      const dy = -Math.round(Math.cos(turn) * 6);
      tilt(glass, 0, 0, turn, 19 + x - Math.round(spread * dx), 33 + y - Math.round(spread * dy));
    }
    paint(hub);
    if (t < 8 || t > 65) shine(9, 19, 2);
    if (t > 28 && t < 40) shine(33, 42, 2);
    return canvas;
  };
})();
return kaleidoscope_16bit;
},
function(){
const stewpot_16bit = (() => {
  // ほかほかシチュー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    T: "#ea9647", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const pot = { x: -2, y: 11, rows: [
    "........................KKKKKKKKKKK........................",
    "..................KKKKKKKKKKKKKKKKKKKKKKK..................",
    "...............KKKKKKKKKKAAAAAAAAAKKKKKKKKKK...............",
    "............KKKKKKKAAAALLLHHHHHHHHAAAAAAKKKKKKK............",
    "...........KKKKKAAAHHHLLLLLHHHHHHHHHHHHHAAAKKKKK...........",
    ".........KKKKAAAHHHHHNLLLLLNIIIIIIHHHHHHLLLAAAKKKK.........",
    "........KKKKAHHHHHHIVNLLLLLNUFFFFFIIIIILLLLLHHAKKKK........",
    ".......KKKAAHHHHIIFFVLLLLLNNUVFFFFFFFFNLLLLLNHHAAKKK.......",
    ".......KKAAHHHIFFFFFVLLNNNNUUVFFFFFFFVNLLLLLNHHHAAKK.......",
    "....KKKKKAHHIIFFFIIITVVNNNUUVVFFFFFFFVNNLLLNNIIHHAKKKKK....",
    "...KKKKKAWHIIFFFTTTTTTVVVVVVVFFFFFOOFVVNNNNNUFIIHWAKKKKK...",
    "..KKKBBBAWHIFFFOTTTTTTFFFVVVFFFFFOOOOOVVNNNUUVFIHWABBBKKK..",
    ".KKKBCCCAWWIIFFOOTTTTOFFFFFFFFFFFOOOOOOVVVUUUFIIWWACCCCKKK.",
    ".KKBBCCCDAWWIIFOOOOOOOFFFFFFFFFFOTTTTTOWWFFVFIIWWADCCCCBKK.",
    "KKKBBBDDDAAWWHIFOWWWOFFFFFFFFFFOOTTTTTOFFFFFIHWWAADDDBBBKKK",
    "KKBBBDDDKDAAWWWWWWWWWWFFFFFFFFFWOOOOOOFFFIIWWWWAADKDDDBBBKK",
    "KKBBBDDKKMDDAWWWWWWWIIIIIFFFFFFFFOOOIIIIWWWWWWADDMKKDDBBBKK",
    "KKBBBDKKKKMMDAAAWWWWWWWWWIIIIIIIIIWWWWWWWWWAAADMMMKKKDBBBKK",
    "KKDBBBDKKKMEMDDDAAAWWWWWWWWWWWWWWWWWWWWWAAADDDMMMKKKDBBBDKK",
    "KKKBBBBBKKMERMMMDDDAAAAAAWWWWWWWWWAAAAAADDDMMMEMMKKBBBBBKKK",
    ".KKDBBBBBBMMRRPMMMMDDDDDDAAAAAAAAADDDDDDMMMEEEEMMBBBBBBDKK.",
    ".KKKDBBBBBMMERPFFMMMMMMMMDDDDDDDDDMMMMMMRREEEEEMMBBBBBDKKK.",
    "..KKKDDDBBMMERRFFFPPRRRRRRMMMMMMMMMMMMRRREEEEEEMMBBDDDKKK..",
    "...KKKKKDDMMERRPFFPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMDDKKKKK...",
    "....KKKKKKMMERRPFFPPRRRRRRRRRRRRRRRRRRRRREEEEEEMMKKKKKK....",
    ".......KKKKMMRRPFFPPRRRRRRRRRRRRRRRRRRRRREEEEEMMMKKK.......",
    ".........KKMMERRPPPPRRRRRRRRRRRRRRRRRRRRREEEEEMMKKK........",
    ".........KKMMERRPPPPPRRRRRRRRRRRRRRRRRRRREEEEEMMKK.........",
    ".........KKMMMRRPPPPPRRRRRRRRRRRRRRRRRRRREEEEEMMKK.........",
    ".........KKKMMMERPPPPRRRRRRRRRRRRRRRRRRREEEEEMMMKK.........",
    "..........KKKMMMMERPPRRRRRRRRRRRRRRRRREEEEEEMMMKKK.........",
    "...........KKKMMMMEEERRRRRRRRRRRRRRREEEEEEMMMMKKK..........",
    "............KKKMMMMMMEEEEEEEEEEEEEEEEEEEEMMMMKKK...........",
    ".............KKKKMMMMMMMMMMEEEEEEEEEMMMMMMMMKKK............",
    "..............KKKKKMMMMMMMMMMMMMMMMMMMMMMMKKKK.............",
    "................KKKKKMMMMMMMMMMMMMMMMMKKKKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKKKKKKKK................",
    "....................KKKKKKKKKKKKKKKKKKK...................."
  ] };

  const ladle = { x: 21, y: -2, rows: [
    "....................HHH...",
    "...................HHTHH..",
    "..................HHTTTHH.",
    ".................HHTTTTTHH",
    ".................HHHTTTHHH",
    ".................HHHHTHHHH",
    "................HHIHHHHHH.",
    "................HHITHHHHH.",
    "...............HHITTOHHH..",
    "..............HHTITOOHHH..",
    "..............HHITOOHHH...",
    ".............HHITTOHHHH...",
    ".............HHITOOHHH....",
    "............HHITTOHHH.....",
    "...........HHTTTOOHHH.....",
    "...........HHTTOOHHH......",
    "..........HHTTTOHHHH......",
    "..........HHTTOOHHH.......",
    "......HHHHHTTTOHHH........",
    "...HHHHHHHTTTOOHHH........",
    "..HHHHTTTHHHOOHHH.........",
    ".HHTIIIITTTTHHHHH.........",
    "HHHTTTOOOTTTHHHH..........",
    "HHTTOOOOOOOTTHH...........",
    "HHHOOOOOOOOOHHH..........."
  ] };

  const foam = { x: 19, y: 20, rows: [
    "...OOOOO...",
    "..OFFFFFO..",
    ".OFWWWFFFO.",
    "OIWWWWWFFIO",
    "OIFWWWFFFIO",
    "OIIFFFFFIIO",
    ".OIIIIIIIO.",
    "..OOIIIOO..",
    "....OOO...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(pot);
    const x = Math.round(11 * Math.cos(a));
    const y = Math.round(3 * Math.sin(a));
    tilt(ladle, 28, 21, .16 * Math.cos(a) - .17, x, y);
    span(21 + x, 23 + y, 10, "F");
    span(25 + x, 24 + y, 7, "W");
    const age = t % 24;
    if (age < 6) disk(24, 24, 1 + Math.floor(age / 3), "Y");
    else if (age <= 15) paint(foam, 0, -Math.floor((age - 6) / 3));
    else if (age < 22) {
      const d = age - 15;
      disk(23 - d, 22 - Math.round(d * (6 - d) / 2), 1, "W");
      disk(26 + d, 21 - Math.round(d * (6 - d) / 3), 1, "Y");
    }
    return canvas;
  };
})();
return stewpot_16bit;
},
function(){
const crossing_16bit = (() => {
  // 遮断機のある踏切　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a"
  };

  const post = { x: -2, y: -1, rows: [
    "..KKKKK....................KKKKK.",
    ".KKKKKKK..................KKKKKKK",
    ".KKKKKKKKKKK...........KKKKKKKKKK",
    ".KKKBBKKKKKKK.........KKKKKKBBKKK",
    ".KKKBBBBKKKKKKK.....KKKKKKKBBBKKK",
    ".KKKKBBBBBKKKKKK...KKKKKKBBBBKKKK",
    ".KKKKKKBBBBKKGKKKKKKKYYKBBBBKKKKK",
    "..KKKKKKKBBKGGGKKDKKYGGKBBKKKKKK.",
    "...KKKKKKKKGYGGGKKKYGGGGKKKKKKK..",
    "....KKKKKKKGGYYGGGYGGGGGGKKKKK...",
    ".....KKKKKKGGGYYYGGGGGGGKKKKK....",
    ".......KKKKKGDYYYGGDGGGKKKKK.....",
    ".......KK.KKKDYYYGGDGGKKK.K......",
    "......KKKKKKYDDGGGDDGGGKKKKK.....",
    ".....KKKKKKYGGDDDDDGYGGGKKKKK....",
    "....KKKKKKKGGGGDDDGGGYYGKKKKKK...",
    "...KKKKKKKKKGGGGKKKGGGGKKKKKKKK..",
    "..KKKKKKKKKKKGGKKBKKGGKKKKKKKKKK.",
    "..KKKKDDDDDKGGKKBBBKKGDDDDDKKKKK.",
    "..KKDBBBSSSSDKKBBBBDDBBBSSSSDKKK.",
    "..KBSSSSSSSSDDBBBBBBSSSSSSSSDDKK.",
    ".KBBSSSSSEEMBDKBBBBBSSSSSEEMBDKK.",
    ".KBBEEEEEEEMMDDDDDBBEEEEEEEMMDDK.",
    "KBBEEERRREEEMBDDDBBEEERRREEEMBDK.",
    "KBBEEERRREEEMKDKDBBEEERRREEEMKDKK",
    "KBBEEEEEEEEEMKDKDBBEEEEEEEEEMKDKK",
    "KKBKEEEEEEEMMKDKDKBKEEEEEEEMMKDKK",
    ".KBBEEEEEEEMKDKDDDBBEEEEEEEMKDKK.",
    ".KKBKKKMMMKKKDKGGGKBKKKMMMKKKDKK.",
    ".KKKDKKKKKKKDKKYGGKKDKKKKKKKDKKK.",
    "..KKKKDKKKDKKKYYGGGKKKDKKKDKKKK..",
    "...KKKKKKKKKKGYYGGGGKKKKKKKKKK...",
    "....KKKKKKKKKGYYGGGGKKKKKKKKK....",
    ".......KKK.KKGYYGGGDKK.KKK.......",
    "...........KKGYYGBBDKK...........",
    "...........KKGYYBBBDKK...........",
    "...........KKGBBBBBDKK...........",
    "...........KKBBBBBBDKK...........",
    "...........KKBBBBBBDKK...........",
    "..........KDDDDDDDDDDDK..........",
    ".........KDSSSSSSSSSSSDK.........",
    "........KDBBBBBBBBBBBBDDK........",
    ".......KKBBBBBBBBBBBBBBDKK.......",
    ".......KKBBBBBBBBBBBBBBDKK.......",
    ".......KKBBBBBBBBBBBBBBDKK.......",
    ".......KKBBBBBBBBBBBBBBDKK.......",
    ".......KKBBBBBBBBBBBBBBDKK.......",
    ".......KKBBBKKKKKKKKKKBDKK.......",
    ".......KKDBBKKKKKKKKKKDDKK.......",
    "........KKDBBBBBBBBBBDDKK........",
    ".........KKDDDDDDDDDDDKK.........",
    "..........KKKKKKKKKKKKK..........",
    "...........KKKKKKKKKKK...........",
    "..............KKKKK.............."
  ] };

  const arm = { x: 14, y: 35, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDSSSGYYYYYGSSSSSGYYYYYGSSSSSGYYYYYGSPPEK.",
    "KKBBBGGGGGGGBBBBBGGGGGGGBBBBBGGGGGGGBBPPEKK",
    "KKBBBGGGGGGGBBBBBGGGGGGGBBBBBGGGGGGGBBEEEKK",
    "KKDBGGGGGGGBBBBBGGGGGGGBBBBBGGGGGGGBBBEEEKK",
    ".KKGGGGGGGDDDDDGGGGGGGDDDDDGGGGGGGDDDDEEEK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const hinge = { x: 8, y: 32, rows: [
    ".....KKKKK.....",
    "...KKDDDDDK....",
    "..KBSSSBBBDK...",
    ".KBSSSSSBBBDK..",
    ".KSSAAGGGBBDDK.",
    "KBBSAYYYGGBBDK.",
    "KBBBHYYYGGHBDKK",
    "KBBBHYYYGGHBDKK",
    "KKBBHHGGGHHDDKK",
    ".KBBBHHHHHBDKK.",
    ".KKBBBHHHBDKKK.",
    "..KKKDDDDDKKK..",
    "...KKKKKKKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  const lamp = { x: 0, y: 18, rows: [
    ".....RRR.....",
    "...RRRRRRR...",
    "..RRPPPRRRR..",
    ".MRYWWYPRRRM.",
    ".RPYWWYPPRRR.",
    "MRRPPPPPRRRRM",
    "MRRRPPPRRRRRM",
    "MERRRRRRRRREM",
    ".MRRRRRRRRRM.",
    ".MERRRRRRREM.",
    "..MEERRREEM..",
    "...MMEEEMM...",
    ".....MMM....."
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
    const drop = Math.max(0, Math.min(1, (k - 8) / 20, (66 - k) / 14));
    const angle = -.55 * (1 + Math.cos(drop * Math.PI));
    paint(post);
    const right = Math.floor(k / 6) % 2;
    paint(lamp, right * 16);
    if (k % 6 < 3) shine(5 + 16 * right, 22, 2, "Y");
    tilt(arm, 15, 39, angle);
    paint(hinge);
    return canvas;
  };
})();
return crossing_16bit;
},
function(){
const marigold_16bit = (() => {
  // 鉢植えのマリーゴールド　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", o: "#ff6b22"
  };

  const pot = { x: 6, y: 31, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKJJJJJJJJJJJJJJJJJJJJJJJJJKKK..",
    ".KKKJIIIIIIIIIIITTTTTTTTTTTTTTJKKK.",
    "KKKJOOIIIIIOOOOOOOOOOOOOOOOOOOJJKKK",
    "KKHOOOIIIIIOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKKHJOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK",
    ".KKKHJJJJJJJJJJJJJJJJJJJJJJJJJHKKK.",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHKK...",
    "...KKHJJOTTTTTTOOOOOOOOOJJJJHHKK...",
    "...KKKHJOOTTTTTOOOOOOOOOJJJJHKKK...",
    "....KKHJOOTTTTTOOOOOOOOOJJJJHKK....",
    "....KKHJJOTTTTOOOOOOOOOOJJJJHKK....",
    "....KKHJJOTTTTOOOOOOOOOJJJJHHKK....",
    "....KKKHJOOTTTOOOOOOOOOJJJJHKKK....",
    ".....KKHJJOOOTOOOOOOOOOJJJJHKK.....",
    ".....KKHHJJJOOOOOOJJJJJJJJHHKK.....",
    ".....KKKHHHJJJJJJJJJJJJJHHHKKK.....",
    "......KKKKHHHHHHHHHHHHHHHKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKKKK........."
  ] };

  const leaves = { x: -1, y: 3, rows: [
    "..........................K......................",
    ".........................KVK.....................",
    ".........................KVVK....................",
    ".........................KVVK....................",
    ".........................KVVVK...................",
    ".........................KVUVK.K.................",
    "........................KVVUVVKVK................",
    "......................KKKVVUVVVVK................",
    ".....................KVVKVVUVVVVK................",
    "................KKKK.KVVVVUUVVVK.................",
    "...............KVVVVKKVVVVUUVVVK.................",
    "...............KVVVVKVVVUUUVVVVK.................",
    "...............KVUUVVVVVUUUVVVVK.................",
    "...............KVUUVVVVVVUUVVVK..................",
    "...............KVUUUVKVVVUUVVVK....KKK...........",
    "......KKK.......KVUUVVKVVVUVVK....KNNVK..........",
    ".....KVVVKKKK...KVUUVVKKVVUVVK...KNNNVK..........",
    "......KVVVVVVK..KVUUUVK.KVVVK....KNNVVK..........",
    ".KKKKKKVVVVVVVK..KVUUVVK.KVK....KNNNVK...........",
    "KVVVVVVVVVVNVVVKKVVUUUVK..K.....KNNVVK...KKK.....",
    "KVVVNNUUVVVVNNVVKVVVUUVK.......KNNNVK...KVVVK....",
    ".KVVVNUUUUNNNNNNVVVVUUVVK....K.KNNVVK.KKVVVVK....",
    ".KVVVVNUUUUNNNNNNVVVUUUVK...KVKNNNVVVKVVVVVVK....",
    "..KVVVVVNUUUUNNNNNVVVUUVK..KVVVVNVVVVVVVVVVVKKKK.",
    "..KVVVVVVNUUUUNNNNVVVUUVVK.KVVVVVVVVVVVVVVVVNNVVK",
    "...KKKVVVVVVUUUUNNNVVUUUVKKVVVVNNVVVVVVVNNNNNVVK.",
    "......KKVVVVVUUUUNNVVVUUVKKVVVNNNNNVVVNNNNNVVVVK.",
    "......KVVVVVVVVUUUUNVVUUUVVVVNNNNNNNLLNNNVVVVVK..",
    "......KVVVVKKVVVUUUUVVVUUVVVVNNNNLLLNNNNVVVVVK...",
    ".......KKKKKVVVVVVUUNVVUUVVVNNLLLNNNNNNVVKKKK....",
    "...........KVVVVVVVVNVVUUVVNLLNNNNNNNVVVVK.......",
    "............KKKKKVVVVVVVVVVVVVVVVVVVVVKKK........",
    ".................KKKKKVVUUNNVVVVVVKKKK...........",
    "......................KVVVVVVKKKKK...............",
    "......................KVVVVKK....................",
    ".......................KKKK......................"
  ] };

  const sun = { x: 0, y: -2, rows: [
    "...........KKK...........",
    ".......KKKKOOOKKKK.......",
    "......KOOOTTTOOOOOK......",
    ".....KTTTOOTTTOOTOOK.....",
    "....KTTTTTOOTOOOHTOOK....",
    "...KOOOTTGGGHGGGHOOOHK...",
    "..KTTTOOYYYGGYYGGOOOHOK..",
    ".KTTTTGGGYYGGJYGGJGHHOOK.",
    "KHOTTYYYGGYGGGYGGJGGOOOHK",
    "KHOOJYYYGGGGFYGGJJGGJOOHK",
    "KHHTJYYYFFFOOOOYJYGGJOHHK",
    ".KTTJJGGOYYYYGYYOGGJJHHK.",
    "KHOTTYYYGYJGGGJYJJJJHHOHK",
    "KHOOJYYYGFFGGGOYJJJGJOOHK",
    "KHHTJYYYYOYYJOYOYYGGJOHHK",
    ".KHOJJGJYYYYYYYJGGGJJHHK.",
    ".KHOOJJJYYYOGOYJJJJJHHHK.",
    ".KHHOOJJJGGGJJGGJJJHHHHK.",
    "..KHHOHOJJJJJJJJJOOOHHK..",
    "...KHHHHOJJJOJJJHHHHHK...",
    "....KHHHHOOOHHOOHHHHK....",
    ".....KKKHHHHHHHHHKKK.....",
    "........KHHHKHHHK........",
    ".........KKK.KKK........."
  ] };

  const gold = { x: 27, y: 2, rows: [
    "........KKK........",
    "....KKKKoooKKKK....",
    "...KoooGGGoooooK...",
    "..KGGGooGGooHGooK..",
    ".KHGGGoGGGGGHGooHK.",
    ".KHoooYYYGGGGGooHK.",
    ".KGGGGGGYGGJGJoHHK.",
    "KHGGYYYGOOOJGJGHoHK",
    "KHGJYYGYYYGJJJGJoHK",
    "KHGJYYYJGGGJJGGJHHK",
    "KHGJJYYYGGGJGGJJHHK",
    "KHGGJYYYGJJJJJJHoHK",
    "KHHoJJGGGJJJJJooHHK",
    ".KHHHJJJJJJJJHHHHK.",
    "..KHHGJJJJJJoHHHK..",
    "...KHHoooHHooHHK...",
    "....KHHHHHHHHHK....",
    ".....KHHHKHHHK.....",
    "......KKK.KKK......"
  ] };

  const bud = { x: 37, y: 16, rows: [
    "....KKK....",
    "...KTTTK...",
    "..KGGGTTK..",
    "..KGGGTTK..",
    ".KJGGGTTJK.",
    ".KNTTTTTNK.",
    "KVNNTTTNNVK",
    "KVUNNNTNNVK",
    "KVVNNNNNNVK",
    ".KVVNNNNVK.",
    "..KKNNVKK..",
    "....KKK...."
  ] };

  const bloom = { x: 35, y: 14, rows: [
    "......KKK......",
    "....KKTTTKK....",
    "...KTTTGTTTK...",
    "..KGGGTTTTJTK..",
    ".KJGGGGGGGJTJK.",
    ".KJTTYOOOYJTJK.",
    ".KGGOYYYGYOJJK.",
    "KJGGGJGGGJJJTJK",
    "KJGJOYGGGYOTTJK",
    "KJJJGYYJYYTTJJK",
    ".KJJJTOTOJJJJK.",
    "..KJJJJJJJJJK..",
    "...KKJJJJJKK...",
    ".....KKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 72;
    const a = Math.sin(t * Math.PI / 36);
    const b = Math.sin((t - 5) * Math.PI / 36);
    const sway = y => (34 - y) * a * .1;
    bend(leaves, (j, y) => sway(y));
    paint(pot);
    paint(sun, Math.round(sway(10)), Math.round(b));
    paint(gold, Math.round(sway(11) + b), -Math.round(b));
    const x = Math.round(sway(21));
    paint(bud, x);
    const open = Math.max(0, Math.min(1, (t - 14) / 13, (64 - t) / 11));
    if (open > 0) {
      bloom.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const u = bloom.x + i - 42, v = bloom.y + j - 21;
          if (Math.abs(u) <= 2 + 4 * open && Math.abs(v) <= 3 + 3 * open) dot(42 + x + u, 21 + v, row[i]);
        }
      });
    }
    return canvas;
  };
})();
return marigold_16bit;
},
function(){
const waterlevel_16bit = (() => {
  // 水平を合わせる　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#10959a"
  };

  const level = { x: -2, y: 10, rows: [
    "...KKKKK..........................................KKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDKKK.",
    "KKKDSSSDOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOODSSSDKKK",
    "KKKBBBBDKFFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYYYYYYYYYKBBBBDKKK",
    "KKKBAABDKGFFFFFFFFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKBAABDKKK",
    "KKKBAABDKYFFFFFJJJJJJJJJJJJJJJJJJJJJJJJJJJJYYYYYYKBAABDKKK",
    "KKKBAABDKYYYYYJOKKKKKKKKKKKKKKKKKKKKKKKKKKJJYYYYYKBAABDKKK",
    "KKKBAABDKGGGGJOKKNNNNNNNNNNNNNNNNNNNNNNNNKKJJGGGGKBAABDKKK",
    "KKKBAABDKGGGJOKKNULLLLLLLLLLLLLLLLLLLLLLUNKKJJGGGKBAABDKKK",
    "KKKBAABDKGGHOKKNUYWWWWWWWWWYYYYYYYYYYYYYYUNKKJHGGKBAABDKKK",
    "KKKBAABDKGGHKKNULYYYYYYYYYYYYYYYYYYYYYYYYLUNKKHGGKBAABDKKK",
    "KKKBAABDKGGHKVULLLLLLLLLLLLLLLLLLLLLLLLLLLLUVKHGGKBAABDKKK",
    "KKKBAABDKGGHKVULLLLLLLLLLLLLLLLLLLLLLLLLLLLUVKHGGKBAABDKKK",
    "KKKBBBBDKGGHKVUULLLLLLLLLLLLLLLLLLLLLLLLLLUUVKHGGKBBBBDKKK",
    "KKKBBBBDKGGHKVUUULLLLLLLLLLLLLLLLLLLLLLLLUUUVKHGGKBBBBDKKK",
    "KKKBBBBDKGGHKVNUUULLLLLLLLLLLLLLLLLLLLLLUUUNVKHGGKBBBBDKKK",
    "KKKBBBBDKGGHKKVNUUUUUUUUUUUUUUUUUUUUUUUUUUNVKKHGGKBBBBDKKK",
    "KKKBBBBDKGGHJKKVNNNNNNNNNNNNNNNNNNNNNNNNNNVKKJHGGKBBBBDKKK",
    "KKKBBBBDKGGGHJKKVNNNNNNNNNNNNNNNNNNNNNNNNVKKJHGGGKBBBBDKKK",
    "KKKBBBBDKGGGGHJKKVVVVVVVVVVVVVVVVVVVVVVVVKKJHGGGGKBBBBDKKK",
    "KKKBBBBDKTTTTTHJKKKKKKKKKKKKKKKKKKKKKKKKKKJHTTTTTKBBBBDKKK",
    "KKKBBBBDKTTTTTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTTKBBBBDKKK",
    "KKKBBBBDKTHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHTKBBBBDKKK",
    "KKKBBBBDKOHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHOKBBBBDKKK",
    "KKKDBBDDKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKDBBDDKKK",
    "KKKKDDDKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKDDDKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKK..........................................KKKKK..."
  ] };

  const bubble = { x: 22, y: 19, rows: [
    "...ZZZ...",
    "..YYYYY..",
    ".YWWWYYY.",
    ".FWWWFYY.",
    "VYFFFYYYV",
    "VYYYYYYYV",
    "VYYYYYYYV",
    ".VYYYYYV.",
    ".VVZZZVV.",
    "..VVVVV..",
    "...VVV..."
  ] };

  const marks = { x: 20, y: 18, rows: [
    "KK.........KK",
    "BK.........BK",
    "BK.........BK",
    "BK.........BK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK",
    "KK.........KK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const k = (t + 30) % 60;
    const rise = Math.max(0, Math.min(1, (k - 35) / 15));
    const fall = Math.max(0, Math.min(1, (22 - k) / 15));
    const lean = k < 33 ? fall : rise;
    const angle = -.25 * lean;
    const u = k < 7 ? 9 : k < 24 ? 9 * (24 - k) / 17 : k < 35 ? -2 * Math.sin((k - 24) * Math.PI / 11) : 9 * rise;
    const x = Math.round(u * Math.cos(angle)), y = Math.round(u * Math.sin(angle));
    tilt(level, 26, 24, angle);
    tilt(bubble, 26, 24, angle, x, y);
    tilt(marks, 26, 24, angle);
    if (k >= 29 && k < 34) shine(25, 22, 2);
    return canvas;
  };
})();
return waterlevel_16bit;
},
function(){
const routeplan_16bit = (() => {
  // 経路を表示　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const map = { x: -2, y: 9, rows: [
    ".................KKKKK.............................KKKK.",
    "..............KKKKKKKKKKK.......................KKKKKKKK",
    "...........KKKKKKKWWWKKKKKKK.................KKKKKKKWWKK",
    ".........KKKKKKWWWWWWWWWKKKKKK.............KKKKKKWWWWWKK",
    "......KKKKKKWWWWWWWWWWWWWWWKKKKKK.......KKKKKKWWWWWWWWKK",
    "...KKKKKKKWWWWWWWUUNNWWWWWWWWKKKKKKK.KKKKKKKWWWWWWLLWWKK",
    ".KKKKKKWWWWWWWUUULLNNNNNWWWWWWWWKKKKKKKKKWWWWWWLLLLLWWKK",
    "KKKKWWWWWWWWUUIILLLNNUUNNNNWWWWWWWWKKKWWWWWWLLLLLLLLWWKK",
    "KKWWWWWWWUIIIIWWLLLNNUUIIUNNNNNWWWWWWWWWWLLLLLLLLLLLWWKK",
    "KKWWWWULIIIIIIWWLLLNNUUIIUUUUUNNNNWWWWLLLLLLLLLLLLLLWWKK",
    "KKWWULLLIIIIIIWWLLLNNUUIIUUUUUUUUNNNLLLLLLLLLLLLLLLLWWKK",
    "KKWWULLIIIIIIIWWWLLNNUIIIUUUUUUUUUUNLLLLLLLLLLLLLLLLWWKK",
    "KKWWnLLIIIIIILLWWLLNNUIIUUUUUUUUUUUNLLLLLLLLLLLLLLLLWWKK",
    "KKWWnnIIIIIILLLWWLLNNUIIUUUUUUUUUUUNLLLLLLLLLLLLLWWWWWKK",
    "KKWWddnnIIILLLLWWLnNNUIIUUUUUUUUUUUNLLLLLLLLLLLWWWWWWWKK",
    "KKWWddddnnnLLLnWWnnNnUIIUUUUUUUUUUUNLLLLLLLLWWWWWWLLWWKK",
    "KKWWdddddddnnnnWWddNnnIIUUUUUUUUUUUNLLLLLWWWWWWWLLLLWWKK",
    "KKWWdddddddddddWWWdNcIIIUUUUUUUUUUUNLLLWWWWWWLWWLLLLWWKK",
    "KKWWddddddddddddWWdNcIInnUUUUUUUUUUNLWWWWWLLLLWWLLLLWWKK",
    "KKWWnnddddddddddWWdNcIIcnnnUUUUUUUUNLWWWLLLnnnWWLLLLWWKK",
    "KKWWULnnddddddddWWnNcIIccnnnnUUUUUUNLLLLLnnnnnWWnnnnWWKK",
    "KKWWULLLnnndddnnWWLNnccccccnnnnUUUUNLLnnnnnndWWWnnnnWWKK",
    "KKWWULLLLLLnnnLLLLLNNnnccccccnnnnUUNnnnnnndddWWdddddWWKK",
    "KKWWULLLLLLLLLLLFFFNNUnncccccccdnnnNnnnddddddWWdddddWWKK",
    "KKWWULLLLLLLLFFFFFFNFUUnnccccccccdnNnddddddddWWdddddWWKK",
    "KKWWULLLLLFFFFFFFLFNFFFUUnnccccccccNdddddddnnWWdddddWWKK",
    "KKWWULLFFFFFFFLLLLLNFFFFFUUnnccccccNdddddnUUUWWnnnnnWWKK",
    "KKWWUFFFFFFLLLLLLUUNNUFFFFFUUnnccccNdddnLUUUWWWUUUUnWWKK",
    "KKWWUFFFLLLLLLLUUUUNNUUUFFFIIIIIIIINdnLLLUUUWWUUUUULWWKK",
    "KKWWULLLLLLLLUUUUUUNNUUUUUFIIIIIIIINLLLLUUUUWWUUUUULWWKK",
    "KKWWULLLLLLUUUUUUUUNNNNUUUUUUUUUUUUNLLLLUUUUWWUUUUULWWKK",
    "KKWWULLLLUUUUUUUUWWWWNNNNNUUUUUUUUUNLLLUUUUUULLLLLWWWWKK",
    "KKWWULLUUUUUUUWWWWWSWWWWNNNNNNUUUUUNLLLLLLLLLLLWWWWWWWKK",
    "KKWWUUUUUUUUWWWWWWBSBWWWWWWNNNNNNUUNLLLLLLLLWWWWWWWWBBKK",
    "KKWWUUUUUWWWWWWBBBBSBBBBWWWWWWWNNNNNLLLLLWWWWWWWWBBBBBKK",
    "KKWWUUWWWWWWBBBBBBBBBBBBBBBWWWWWWWNNLLWWWWWWWWBBBBBBBBKK",
    "KKWWWWWWWWBBBBBBBBKKKBBBBBBBBWWWWWWWWWWWWWWWBBBBBBBBKKKK",
    "KKWWWWWBBBBBBBBKKKKKKKKKBBBBBBBBWWWWAWWWWBBBBBBBBKKKKKK.",
    "KKWWBBBBBBBBKKKKKKK.KKKKKKKBBBBBBBBWAWBBBBBBBBKKKKKKK...",
    "KKBBBBBBBBKKKKKK.......KKKKKKBBBBBBBABBBBBBBKKKKKK......",
    "KKBBBBBKKKKKK.............KKKKKKBBBBABBBBKKKKKK.........",
    "KKBBKKKKKKK.................KKKKKKKBBBKKKKKKK...........",
    "KKKKKKKK.......................KKKKKKKKKKK..............",
    ".KKKK.............................KKKKK................."
  ] };

  const start = { x: 2, y: 32, rows: [
    ".....KKK.....",
    "..KKKbbbKK...",
    ".KcccccccbK..",
    ".KcdnnddcbbK.",
    "KccdWWWWccbK.",
    "KccdWWWWccbaK",
    "KcccWWWWccbaK",
    "KaccWWWWcbbaK",
    ".KcccccccbaK.",
    ".KaaabbbaaaK.",
    "..KaaaaaaaK..",
    "...KKaaaKK...",
    ".....KKK....."
  ] };

  const goal = { x: 34, y: 15, rows: [
    ".....KKKKK.....",
    "...KKEEEEEK....",
    "..KRPPPRRREK...",
    ".KRPPPFFFRREK..",
    ".KPPPFFFFFREEK.",
    "KRRPFFFMFFFREK.",
    "KRRRFFMMMFFREMK",
    "KRRRFFFMFFFREMK",
    "KMRRRFFFFFREEMK",
    ".KRRRRFFFRREMK.",
    ".KMRRRRRRREMMK.",
    "..KMMEEEEEMMK..",
    "...KMMMMMMMK...",
    "....KKMMMKK....",
    "......KKK......"
  ] };

  const flag = { x: 38, y: -2, rows: [
    "..KKK.............",
    ".KOOOK............",
    "KYYYGK..KKK.......",
    "KHGGGHKKOOOKK.....",
    ".KGGGOOYYYYGOKK...",
    "..KHYFFFYYYYYGOKK.",
    "..KYYFFFYYYYYYYGOK",
    "..KYYYYYGGGGGGGOOK",
    "..KYYYGGGGGGGGOOK.",
    "..KYGGGGGGGGGOOOK.",
    "..KYGGGGGGGGGGOK..",
    "..KYGGGOOOOGGGGOK.",
    "..KYOOOKKKKOOOGGK.",
    "..KYHKK....KKKKOOK",
    "..KYHK.........KK.",
    "..KYHK............",
    "..KYHK............",
    "..KYHK............",
    "..KYHK............",
    "..KYHK............",
    "..KYHK............",
    "..KYHK............",
    "..KHHK............",
    "..KHHK............",
    "..KHHK............",
    "...KK............."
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
    const k = (t + 45) % 72;
    paint(map);
    const trail = [[12,36],[16,35],[20,36],[24,35],[26,32],[25,28],[24,24],[26,21],[30,21],[33,23],[36,24],[40,22]];
    const count = Math.min(trail.length, Math.floor(k / 3), Math.max(0, (72 - k) * 2));
    for (let i = 0; i < count; i++) {
      const [x, y] = trail[i];
      disk(x, y, 1, "a");
      span(x - 1, y - 1, 2, "b");
      dot(x, y, "c");
    }
    paint(start);
    paint(goal);
    if (k >= 36 && k < 65) {
      const angle = -.98 * (1 - Math.min(1, (k - 36) / 7, (65 - k) / 4));
      tilt(flag, 41, 21, angle);
      if (k > 43 && k < 52) shine(43, 4, 2);
    }
    return canvas;
  };
})();
return routeplan_16bit;
},
function(){
const musicbox_16bit = (() => {
  // オルゴールの再生　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    j: "#482333", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", m: "#981859",
    r: "#de4180", u: "#ffcedc"
  };

  const caseBody = { x: 0, y: 17, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..........",
    "....KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK.........",
    "...KHHGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHK.........",
    "...KHGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHHK........",
    "..KHHGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHK........",
    "..KHGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHHK.......",
    ".KHHGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHK.......",
    ".KHGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHHK......",
    "KHHGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHK......",
    "KHGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGHK......",
    "KHGGGGDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDGGGGHK......",
    "KHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK......",
    "KHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK......",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKK.",
    "KjrrrrrrrrrrrrrrrrOGGGGGGGOrrrrrrrrrrrrrrrmGGGGGGGK",
    "KjrGGrrrrrrrrrrrrrOGGGGGGGOrrrrrrrrrrrrGGrmGGGGGGGK",
    "KjrGGjjjjjjjjjjjjjOGGHHHGGOjjjjjjjjjjjjGGrmHHHHHHHK",
    "KjrGGMmmmmmmmmmmmmOGGHHHGGOmmmmmmmmmmmMGGMmHHHHHHHK",
    "KjrGGMmmTTmmmmmTTmOGGHHHGGOmTTmmmmmTTmMGGMmjKKKKKK.",
    "KjrGGMmmTTTTmTTTTmOOGGGGGOOmTTTTmTTTTmMGGMmjK......",
    "KjrGGMMMMTTTTTTTMMMOOGGGOOMMMTTTTTTTMMMGGMmjK......",
    "KjrGGMMMMMMTTTMMMMMMOOGOOMMMMMMTTTMMMMMGGMmjK......",
    "KjmGGjjjjjjjjjjjjjjjjOOOjjjjjjjjjjjjjjjGGMmjK......",
    ".KjGGOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGHjK.......",
    ".KHGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYHK.......",
    ".KHHHOOOOOHOOOOOOOOOOOOOOOOOOOOOOHOOOOOHOHHK.......",
    "..KHYYYYYYYHHHHHHHHHHHHHHHHHHHHHHYYYYYYYHHK........",
    "..KHHOOOOOHHKKKKKKKKKKKKKKKKKKKKHHOOOOOHHK.........",
    "...KHHHHHHHK....................KHHHHHHHK..........",
    "....KKKKKKK......................KKKKKKK..........."
  ] };

  const barrel = { x: 6, y: 17, rows: [
    "......KKKKKKKKKKKKKKKKKKKK......",
    "..KKKKBAAAAAAAAAAAAAAAAAABKKKK..",
    ".KHOHBWWWWWWWWWWWWWWWWWWWCBHOHK.",
    "KHYYYHWWWWWWWWWWWWWWWWWWWCHYYYHK",
    "KHGGOHCCCCCCCCCCCCCCCCCCCCHGGOHK",
    "KHGGOHCCCCCCCCCCCCCCCCCCCCHGGOHK",
    "KHGGOHAAAAAAAAAAAAAAAAAAAAHGGOHK",
    "KHOOOHBAAAAAAAAAAAAAAAAAABHOOOHK",
    "KHHOHHBBBBBBBBBBBBBBBBBBBBHHOHHK",
    ".KHHHDBBBBBBBBBBBBBBBBBBBBDHHHK.",
    "..KKKKDDDDDDDDDDDDDDDDDDDDKKKK..",
    "......KKKKKKKKKKKKKKKKKKKK......"
  ] };

  const comb = { x: 9, y: 27, rows: [
    ".HOOOOOOOOOOOOOOOOOOOOOOH.",
    "HYYYYYYYYYYYYYYYYYYYYYYYYH",
    "HHOOOOOOOOOOOOOOOOOOOOOOHH",
    ".HHHHHHHHHHHHHHHHHHHHHHHH."
  ] };

  const cover = { x: -1, y: 16, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "....KHHmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmHHK....",
    "....KHmrGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGmmHK....",
    "...KHHmOOOrrrrrrrrrrrrrHrrrrrrrrrrrrrGGGmHHK...",
    "...KHmOOOrrrrrrrrrrrrrHYHrrrrrrrrrrrrrGGGmHHK..",
    "..KHmmOOrrrrrrrrrrrrHHWWYHHrrrrrrrrrrrrGGmmHK..",
    ".KHmmOOOrrrrrrrrrrrHHYWWYYHHrrrrrrrrrrrGGGmmHK.",
    ".KHmOOOrrrrrrrrrrrHHYYYYYYYHHrrrrrrrrrrrGGGmHK.",
    "KHmmOOmmmmmmmmmmmmmHHYYYYYHHmmmmmmmmmmmmmGGmmHK",
    "KHMMMMMMMMMMMMMMMMMMHHHYHHHMMMMMMMMMMMMMMMMMMHK",
    "KHMHOOOOOOOOOOOOOOOOOOHHHOOOOOOOOOOOOOOOOOOHMHK",
    "KHHYYYYYYYYYYYYYYYYYYYYHYYYYYYYYYYYYYYYYYYYYHHK",
    "KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const lid = { x: 2, y: 0, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK....",
    "...KmuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuumK...",
    "..KmrrOOOOOOOOOOOOOOOOOOOOOOOOOOOOOrmmK..",
    ".KmrrOYYYYYYYYYYYYYYHYYYYYYYYYYYYYYOrmmK.",
    "KjrrOGGGjjjjjjjjjjjHGHjjjjjjjjjjjGGOOrmjK",
    "KjrHGGGjmmmrrrrrrrHGYGHrrrrrrrmmjjGGOHmjK",
    "KjrHGGjmmPPPPPPPPPGWWYGHPrrrrrrmmjjGOHmjK",
    "KjrHGDmmmrrrrrrrrHGWWYGHrrrrrrrrmmjDOHmjK",
    "KjrHGDmmrrrrGGrrHGGWWYYGHrrGGrrrrmjDOHmjK",
    "KjrHGDmmrrGGGGGHGGYYYYYGGHGGGGGrrmjDOHmjK",
    "KjrHGDmmmGGGGGGGHGGYYYGGHGGGGGGGmmjDOHmjK",
    "KjrHGDjmmGGrrrrGGHGGYGGHGGrrrrGGmjjDOHmjK",
    "KjrHGGDjmmmrrrrrrrHGGGHrrrrrrrmmjjDGOHmjK",
    "KjmHOGGDjjjjjjjjjjjHGHjjjjjjjjjjjDGOOHmjK",
    ".KjmHOGGDDDDDDDDDDDDHDDDDDDDDDDDDGOOHmjK.",
    "..KjmHOHOOOOOHOOOOOOOOOOOOOHOOOOOHOHmjK..",
    "...KjmHYYYYYYYHHHHHHHHHHHHHYYYYYYYHmjK...",
    "....KjHHOOOOOHHjjjjjjjjjjjHHOOOOOHHjK....",
    ".....KKHHHHHHHKKKKKKKKKKKKKHHHHHHHKK.....",
    ".......KKKKKKK.............KKKKKKK......."
  ] };

  const key = { x: 46, y: 23, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KGGYYGK..",
    ".KGYYHGGGK.",
    ".KGGHKHGGK.",
    "KGGHK.KHGGK",
    "KGGHKKKHGGK",
    "KGGGGGKHGGK",
    ".KYYYGGGGK.",
    "KHYYYGGHGK.",
    "KHYYYGGHK..",
    "KHHGGGHHK..",
    ".KHHHHHGGK.",
    ".KGHHHHGGK.",
    "KGGHKKKHGGK",
    "KGGHK.KHGGK",
    "KGGHK.KHGGK",
    ".KGGHKHGGK.",
    ".KGGGHGGGK.",
    "..KGGGGGK..",
    "...KGGGK...",
    "....KKK...."
  ] };

  const note = { x: 28, y: 5, rows: [
    "......aa......",
    ".....adcaa....",
    ".....adbccaa..",
    ".....adbbbcba.",
    ".....adbbbbba.",
    ".....adbabbbba",
    ".....adbaaabba",
    "...aaadba..aa.",
    "..abbbbba.....",
    ".adnncbba.....",
    "aaccccbba.....",
    ".accccca......",
    "..aaaaa.......",
    "...aaa........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 72;
    const k = (t + 34) % 72;
    const open = Math.max(0, Math.min(1, (k - 10) / 12, (67 - k) / 10));
    paint(caseBody);
    const winding = k < 17 ? Math.PI * k / 8 : 0;
    const height = .23 + .77 * Math.abs(Math.cos(winding));
    key.rows.forEach((row, j) => {
      const y = 33 + Math.round((key.y + j - 33) * height);
      for (let i = 0; i < row.length; i++) dot(key.x + i, y, row[i]);
    });
    if (open > 0) {
      paint(barrel);
      const speed = k - 10;
      for (let i = 0; i < 7; i++) {
        const x = 13 + 3 * i;
        const y = 18 + (Math.floor(speed / 2) + i * 5) % 8;
        span(x, y, 2, "B");
        dot(x, y - 1, "W");
        const pluck = (speed + 5 * i) % 8 < 2;
        const tip = pluck ? 22 : 24;
        for (let j = tip; j <= 27; j++) span(x, j, 2, "G");
        span(x, tip, 2, pluck ? "W" : "Y");
      }
      paint(comb);
    }
    const panel = open < .42 ? cover : lid;
    const pivot = open < .42 ? 17 : 19;
    const scale = open < .42 ? 1 - open * 2 : (open - .42) / .58;
    panel.rows.forEach((row, j) => {
      const y = pivot + Math.round((panel.y + j - pivot) * scale);
      for (let i = 0; i < row.length; i++) dot(panel.x + i, y, row[i]);
    });
    for (let i = 0; i < 2; i++) {
      const age = k - 23 - 14 * i;
      if (age < 0 || age > 19) continue;
      const x = Math.round(6 + 8 * i + Math.sin(age * .36) * 2);
      paint(note, x, 3 - age);
    }
    return canvas;
  };
})();
return musicbox_16bit;
}
]);
