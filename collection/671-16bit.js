window.pixelBatch("671-16bit",[
function(){
const boxer_16bit = (() => {
  // 赤グローブのボクサー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const boots = { x: 4, y: 33, rows: [
    "........................KKKKKK.........",
    ".......KKKKKK..........KssssssK........",
    "......KssssssK........KstttttssK.......",
    ".....KstttttssK......KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "....KHtttttttsHK.....KHtttttttsHK......",
    "...KKHtttttttsHK.....KHtttttttsHKKKK...",
    "..KDDDDDDDDDDDHK.....KHDDDDDDDDDDDDDK..",
    ".KDBBBBBAABBBDDK.....KDBBBBBAABBBBBDDK.",
    "KKBBBBBBAAABBBDKK...KKBBBBBBAAABBBBBDKK",
    "KKBBBBBBBAABBBDKK...KKBBBBBBBAABBBBBDKK",
    "KKBBBBBBBAABBBDKK...KKBBBBBBBAABBBBBDKK",
    "KKCCCCCCCCCCCCCKK...KKCCCCCCCCCCCCCCCKK",
    ".KCCCCCCCCCCCCCK.....KCCCCCCCCCCCCCCCK.",
    "..KKKKKKKKKKKKK.......KKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKK.........KKKKKKKKKKKKK..."
  ] };

  const fighter = { x: 1, y: -2, rows: [
    "...............KKKKKKKK................",
    "...........KKKKcccccbbbKKKK............",
    "..........KcccccccccccccbbbKK..........",
    "........KKcccdddddcccccccbbbbKK........",
    ".......KccdddddddddddccccccbbbbK.......",
    "......KcddWWWddddddddddcccccbbbbK......",
    ".....KcdWWWWWWWdddddddddcccccbbbbKK....",
    ".....KcWWWWWbbbbbbbbbbbbbbbbbbbbbbbK...",
    "....KcddWWWbddddddddCCCCCCCCCddddddbK..",
    "....KcddddbcccccccccCCCCCCCCCccccccbbK.",
    "...KccdddabcccccccccCCCCCCCCCccccccbbaK",
    "...KcccccbabccccccccCCCCCCCCCcccccbbaK.",
    "...KcccccccbbbbbbbbbbbbbbbbbbbbbbbbaaK.",
    "..KcdddddcccbaaaaaaaaaaaaaaaaaaaaaaDbK.",
    ".KcdddddaaaccbDDDDDDDDDDDDDDDDDDDDDDDaK",
    ".KcddnnacaaacbaDtDDDDDDDDDtDDDDDDDDDDaK",
    ".KcddnacccaaabbDtDDDDDDDtttDDDDDDDDDDDK",
    "KccdddacccaaacbttttDDDDDtttDDDDDDDDtDDK",
    "KccddacccccaaabattKKWDDDtttDttDDDKtttHK",
    "KcccdacccccaaabattKKWWKtttttttKWWKtttHK",
    "KacccacccccaaabattKKKKKtttttttKKKKtttHK",
    "KacccaacccaaaabattKKKKKtttttttKKKKttsK.",
    "KacccaacccaaaabattKHHHKtttttttKHHKttHK.",
    ".KacccaacaaaabattttKKKtttttttttKKtttHK.",
    ".KabccaaaaaaabattttttttttttttttttttsK..",
    ".KaabbcaaaaabaatttttttttWWWWWtttttsK...",
    "..KaabbbaaabaassstttttttWWWWWtttssK....",
    "...KaaabbbaabbbbbbbbbbbbbbbbbbtssK.....",
    "....KaaaaaabcccccccccccccccccbbsK......",
    ".....KHaaaabcccccccccccccccccbbaHK.....",
    ".....KHtttSabbbbbbbbbbbbbbbbbbaSHK.....",
    ".....KHttttSaaaaaaaaaaaaaaaaaaWSHK.....",
    ".....KHttttSSWWWWWWWSSSSSSWWWWWSSK.....",
    ".....KHttttSSWWWWWWWWWWWSSWWWWWSSK.....",
    ".....KHttttSSWWWWWWWWWWWWWWWWWWSSK.....",
    ".....KHstttSSSWWWWWWWWWWWWWWWWWWSK.....",
    "......KHsbbbbbbbbbbbbbbbbbbbbbbbbSK....",
    ".......KbWWWWWWWWWWWWWWWWWWWWWWWWbK....",
    "......KacWWWWWWWWWWWWWWWWWWWWWWWWbaK...",
    "......KacRRRcccccccccAAccccccccRRRaK...",
    "......KacRRRcccccccccAAccccccccRRRaK...",
    "......KacRRRcccccccccAAccccccccRRRaK...",
    "......KacRRRcccccccccAAccccccccRRRaK...",
    "......KabRRRcccccccccAAccccccccRRRaK...",
    ".......KaRRRbbbbbbbbbAAbbbbbbbbRRRK....",
    "........KaaaaaaaaaaaaAAaaaaaaaaaaK.....",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const near = { x: 4, y: 15, rows: [
    ".......KKKKKK.........",
    ".....KKRRRRREKK.......",
    "....KRRRRRRRRREKK.....",
    "...KRRPPPPPRRRREEK....",
    "..KRRPWWWPPPRRRREMK...",
    ".KRRPWWWWWPPPRRRREK...",
    ".KRRWWWWWWWPPRRRREEK..",
    ".KRRPWWWWWPPPRRRREEK..",
    "KMRRRPWWWPPPRRREEEEMK.",
    "KMRRFFPPPPPRRRRRRRRMK.",
    "KMRRFFRRRRRRRRRRRRRRK.",
    "KMRRRRRRRRRRRRRRRRRRK.",
    "KMERRRRRRRRRMRRRRRRRMK",
    ".KMERRRRRRRRMRRRRRRRMK",
    ".KMMERRRRRRRMRRRRRRRMK",
    "..KMEEERRRRREMRRRRRMK.",
    "..KMMMEEEEEEEMMEEEMMK.",
    ".KMRMMMMEEEEEMMMMMMK..",
    ".KMRRRMMMMMMMMMMMMK...",
    ".KMERRRRMMMMMEEMKK....",
    "..KMEEEEEEEEEEMK......",
    "...KMMMMMMMMMMK.......",
    "....KKKKKKKKKK........"
  ] };

  const far = { x: 28, y: 15, rows: [
    "........KKKKKK.......",
    "......KKRRRRREKK.....",
    ".....KRRPPPRRRREK....",
    "....KRPPPPPPPRRREK...",
    "...KRRPWWWPPPRRRREK..",
    "...KRPWWWWWPPPRRREEK.",
    "...KRWWWWWWWPRRRREEK.",
    "..KRRRWWWWWPPRRRRREK.",
    "..KMRRRWWWPRRRRRREEMK",
    "..KMRRRRRRRRRRRRREEMK",
    ".KERRRRRRRRRRRRRREEMK",
    "KMRRRRRRRRRRRRRREEEK.",
    "KMRRRRRRRMRRRRREEEMK.",
    "KMRRRRRRRMRRREEEEMMK.",
    "KMMRRRRRMMEEEEEEMMK..",
    "KMMMRRRMMEEEEEMMMK...",
    "KMRMMMMMMMMMMMMMK....",
    "KMERMMMRREMMMKKK.....",
    ".KMEEEEEEEMKK........",
    "..KMMMMMMMK..........",
    "...KKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 13, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const beat = t % 24;
    const punch = pulse(beat, 5, 9, 10, 16);
    const bob = Math.round(1.5 * Math.sin(t * Math.PI / 6));
    const lean = Math.round(punch * 3);
    paint(boots);
    paint(fighter, lean, bob);
    const x = Math.round((t < 24 ? 7 : 10) * punch);
    const y = bob - Math.round(punch * 5);
    stroke(31 + lean, 31 + bob, 37 + x, 27 + y, 9, "K");
    stroke(31 + lean, 31 + bob, 37 + x, 27 + y, 6, "s");
    paint(far, x + 3, y + 2);
    paint(near, lean - 3 + Math.round(punch), bob + 3 + Math.round(punch * 2));
    return canvas;
  };
})();
return boxer_16bit;
},
function(){
const frostpuff_16bit = (() => {
  // 氷原の毛玉　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", p: "#ff90b5"
  };

  const feet = { x: 7, y: 39, rows: [
    ".....KKKKK..................KKKKK.....",
    "...KKDDDDDK...............KKDDDDDK....",
    "..KBBBBBBBDK.............KBBBBBBBDK...",
    ".KBBBBBBBBBDK...........KBBBBBBBBBDK..",
    ".KBBBBBBBBBDDK..........KBBBBBBBBBDDK.",
    "KBBBBBBBBBBBDK.........KBBBBBBBBBBBDK.",
    "KBBBBBBBBBBBDKK........KBBBBBBBBBBBDKK",
    "KBBBBBBBBBBBDKK........KBBBBBBBBBBBDKK",
    "KKBBBBBBBBBDDKK........KKBBBBBBBBBDDKK",
    ".KBBBBBBBBBDKK..........KBBBBBBBBBDKK.",
    ".KKBBBBBBBDKKK..........KKBBBBBBBDKKK.",
    "..KKKDDDDDKKK............KKKDDDDDKKK..",
    "...KKKKKKKKK..............KKKKKKKKK...",
    "....KKKKKKK................KKKKKKK....",
    "......KKK....................KKK......"
  ] };

  const fur = { x: -1, y: 5, rows: [
    ".......................K...............................",
    "......................KBK.........KK...................",
    ".....................KBBBK.....KKKBBK..................",
    "....................KBBCBBK.KKKBBBBBK..................",
    "...................KBBCCCBKKBBBBBBCBK..................",
    "..................KBBBCCCCBBBBBBCCCKKK.................",
    ".........KKKK....KBBBCCCCCAAAACCCCCBBBKKKKK............",
    "........KBBBBKKKKBBACCCWWWWWWWCCCCAABBBBBBBK...........",
    "........KBBBBBBBAAWWWWWWWWWWWWWWWWWAAAABBBBBK..........",
    "........KBCCBBAAWWWWWWWWWWWWWWWWWWWWWCCCCCBBK..........",
    ".......KBBCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCBBK.........",
    ".......KBBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABBK........",
    ".......KBBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCABK........",
    "......KBBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAABK.......",
    "....KKBBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWCAAK.......",
    "...KBBBAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWCAAAKK.....",
    "..KBBBBCWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWCCABBK....",
    ".KBBBCCCWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCBBKK..",
    "KBBCCCCWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBK.",
    ".KBCCCCWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCBBBBK",
    "..KBCCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABBBK.",
    "...KCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABBBK.",
    "...KACCCCWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWnnnnnCCCAAABK..",
    "...KACCCCCWWWWWWWWnnnnnWWWWWWWWWWWWWWWnnnnnnnnnCCAAK...",
    "...KACCCCCWWWWWnnnnnnnnnnnWWWCWWWWWWWnnnnnnnnnnnCCAK...",
    "...KAACCCCCWWWnnnnnnnnnnnnnWWWCCWWWWnnnnnnnnnnnnnCABK..",
    "...KAACCCCCCCnnnnnnnnnnnnnnnWWWCCCWnnnnnnnnnnnnnnnCBK..",
    "...KBAACCCCCnnnnnnnnnnnnnnnnnWWWCCCnnnnnnnnnnnnnnnCBBK.",
    "...KBAACCCCWnnnnnnnnnnnnnnnnnWWWWWWnnnnnnnnpppnnnnCCBK.",
    "..KBBACCCCCCnnnnnnnpppppnnnnnWWWDDDWnnnnnpppppppnABBBBK",
    "..KBCCCCCCCCCnnnnpppppppppnnWWWDDDDDWnnnnnnpppnnABBBBBK",
    ".KBCCCCCCCCCCCnnnnnpppppnnnWWWWWDDDWWCnnnnnnnnnAABBBKK.",
    "KBBBBBBAAACCCCCnnnnnnnnnnnWWWWWWWWWCCCCCnnnnnCAABBKK...",
    ".KBBBBBAACCCCCCCCCnnnnnWWWWWWWCCCCCCCCCCCCCCCCAABBK....",
    "..KKBBBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAACCCCCABBBK....",
    "....KKBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAACCBBBK.....",
    ".....KBBCCCAACCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAABBBBK.....",
    ".....KBCCBBAAACCCCCCCACCCCCCCCCCCCCCCAAAAAAAKKBBBK.....",
    "....KBBBBBBBBACCCCCAAAACCCCCAACCCCCCCAAAAAKK..KKK......",
    "....KBBBBBBBBBACCAAAAAACCCCCAAAAAACCAAAAABK............",
    "....KBBBBBKKKBBBAAAAAAAACCCAAAAAAAAAAAABBK.............",
    ".....KKKKK...KBBBBBAAAAAACAAAAAAAAAABBBBK..............",
    ".............KBBBBBBBKKKAAAAAAAKKKKKKBBK...............",
    ".............KBBBKKKK...KKBBBBK......KK................",
    "..............KKK.........KKBK.........................",
    "............................K.........................."
  ] };

  const ears = { x: 1, y: 0, rows: [
    ".KKK..........................................KK.",
    "KKKKKKKKK...................................KKDDK",
    "KKKKKKKKKKKK.............................KKKDDDDK",
    "KKKKKKKKKKKKK..........................KKDDDDDDDK",
    "KKKBBBKKKKKKKK.......................KKDDDDDSSDDK",
    "KKKBBBBBBBKKKKK.....................KDDDDSSSSSDDK",
    ".KKKBBBBBBBKKKKK....................KDDSSSSSSDDDK",
    ".KKKBBBBBBBBKKKKK..................KDDDSSSSSSDDDK",
    ".KKKBBBBBBBBBKKKK..................KDDSSSSSSSDDDK",
    ".KKKKBBBBBBBBKKKKK.................KDDSSSSSSSDDK.",
    ".KKKKBBBBBBBBBKKKKK...............KDDSSSSSSSDDDK.",
    ".KKKKKBBBBBBBBBKKKKK..............KDDSSSSSSSDDK..",
    "..KKKKKBBBBBBBBBKKKK..............KDSSSSSSDDDK...",
    "...KKKKKBBBBBBBKKKKK.............KDDSSDDDDDDK....",
    "....KKKKKBBBBKKKKKKK.............KDDDDDDDDDDK....",
    ".....KKKKKBKKKKKKKKK..............KKDDDDDDDK.....",
    "......KKKKKKKKKKKKKK................KKKKDDK......",
    ".......KKKKKKKKKKKK.....................KK.......",
    "........KKKKKK..................................."
  ] };

  const eyes = { x: 23, y: 25, rows: [
    ".KKKK...........KKKK.",
    "KKKWWK.........KKKWWK",
    "KKKWWK.........KKKWWK",
    "KKKKKK.........KKKKKK",
    "KKKKKK.........KKKKKK",
    "KKKKKK.........KKKKKK",
    "KKKKKK.........KbbbbK",
    "KbbbbK..........KKKK.",
    ".KKKK................"
  ] };

  const veil = { x: 16, y: 16, rows: [
    "..............AAAAA.............",
    "............WWWWWCCAA...........",
    "...........WWWWWWWCCAAAAAAA.....",
    "......AAAACWWWWWWWCCCAACCCAAA...",
    "....CCCCCCCWWWWWWWCCCCAWWCCCAA..",
    "...CWWWWWCCCWWWWWCCCCCASWWCCCAS.",
    "..CWWWWWWCCCCCCCCCCCCCASWWCCCAA.",
    ".CWWWWWWWSCCCCCCCCCCCAASWWCCCCA.",
    ".CCWWWWWWWSCCCCCCCCCAASWWCCCCCAS",
    "CCCCWWWWWCSSCCCCCCCAASSCCCCCCCAS",
    "SCCCCCCCCCCSSSAAAAASSSCCCCCCCAAS",
    "SCCCCCCCCCCCSSSSSSSSSCCCCCCCCAS.",
    ".SCCCCCCCCCCCAASSSSCCCCCCCCCAAS.",
    ".SSCCCCCCCCCAASS..SSACCCCCAAASS.",
    "..SSCCCCCCCAASS....SSSAAAAASSS..",
    "...SSSAAAAASSS......SSSSSSSSS...",
    "....SSSSSSSSS..........SSS......",
    "......SSSSS....................."
  ] };

  const flakes = { x: 5, y: 8, rows: [
    "..............WWW.........................",
    ".............WWWWW........................",
    "............dWWWWWd.......................",
    "............dWWWWWd.......................",
    "............ddWWWdd.................nnn...",
    ".............ddddd.................WWWnn..",
    "..............ddd.................WWWWWnn.",
    "..nnn............................cnWWWnnnc",
    ".dddnn...........................cnnnnnnnc",
    "bdddnnb..........................ccnnnnncc",
    "bdddnnb...........................ccnnncc.",
    "bbnnnbb............................ccccc..",
    ".bbbbb..............................ccc...",
    "..bbb....................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const shake = pulse(t, 5, 10, 24, 30);
    const x = Math.round(2 * Math.sin(t * 2.2) * shake);
    const show = pulse(t, 13, 24, 47, 58);
    paint(feet);
    paint(ears, -x, Math.abs(x));
    paint(fur, x);
    paint(eyes, x);
    paint(veil, x, -Math.round(12 * show));
    if (t < 27 || t > 54) paint(flakes, -x);
    for (const [origin, side] of [[10, -1],[14,1],[19,-1],[23,1]]) {
      const age = t - origin;
      if (age < 0 || age >= 19) continue;
      const u = 26 + side * Math.round(13 + 15 * Math.sin(age * .11));
      const v = 14 + Math.round(age * .13 * (age - 5));
      disk(u, v, 2, "d");
      disk(u, v - 1, 1, "W");
    }
    return canvas;
  };
})();
return frostpuff_16bit;
},
function(){
const zebra_16bit = (() => {
  // 草をはむシマウマ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const herd = { x: 4, y: 17, rows: [
    "..............KKKKKKKKK...............................",
    "..........KKKKWWKKWWWCBKKKKK..........................",
    "........KKWWWKKKKKWWWWKKKKCBKK........................",
    "......KKKKWWWKKKKKKWWWKKKKWCCBKK......................",
    "....KKKKKKWWWWKKKKKWWWKKKKKWWCCBKK....................",
    "...KKKKKKKKWWWKKKKKKWWKKKKKWWWCCBBK...................",
    "..KCWKKKKKKWWWWKKKKKWWKKKKKKWWWCCCBK..................",
    "..KCWKKKKKKWWWWKKKKKKWWKKKKKWWWCCCBBK.................",
    ".KCWWWKKKKKKWWWWKKKKKWWKKKKKWWWWCCCBBK................",
    ".KCWWWWKKKKKWWWWKKKKKWWKKKKKKWWWCCCBBK................",
    "KCCWWWWKKKKKWWWWKKKKKWWKKKKKKWWWCCCCBK................",
    "KCCCWWWWKKKKWWWWKKKKKWWKKKKKKWWCCCCCBBK...............",
    "KCCCWWWWKKKKKWWWKKKKWWWKKKKKWWWCCCCCBBK...............",
    "KBCCCWWWWKKKKWWWKKKKWWWKKKKKWWCCCCCBBBK...............",
    ".KCCCCWWWKKKKWWWKKKKWWWKKKKWWCCCCCCBBK................",
    ".KBCCCCCWKKKKKWWKKKKWWWKKKKCCCCCCCBBBK................",
    ".KBCCCCCCCKKKKWWWKKKWWWKKKCCCCCCCCBBBK................",
    "..KBBCCCCCKKKKKWWKKKWCCKKKCCCCCCBBBBKK................",
    "...KBBCCCCKKKKKCCKKCCCCKKCCCCCCBBBBSKK................",
    "....KBBBCCCKKKKKCCKCCCCKKCCCCBBBBBASKK................",
    "....KKSBBBCKKKKKCCKCCCCKCCCBBBBBAAASKK.....K..........",
    "....KKSSSBBBBBBCCCCCCCBKBBBBBBKAAAASKK....KVK.........",
    "....KKSSSSBBBBBBBBBBBBBBBBBBSBKAAAASKK....KVK.......K.",
    "....KKDDDDDDKAAABBBBBBBKSSSSSBKAAAASKK....KVVK.....KVK",
    "....KKDDDDDDKAAASKKKKKKKSSSSSBDDDDDDVKK...KVVK....KVVK",
    "....KKSSSSBKKDDDDDK...KKSSSSSBDDDDDDDVVK.KVUVVK.KKVVK.",
    "....KKSSSSBKKDDDDDK...KKSSSSSBKAAAASKVVVKKVUUVKKVVVVK.",
    "....KKSSSSBKKAAASKK...KKSSSSSBKAAAASKKUVVVVUUVVVVUVK..",
    "....KKKKKKKKKAAASKKK.KKKKKKKKKKAAAASKKVUUVVUUUVVUUVK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVUUUUUUVUUVK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVUUUUUUUUUVK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVUUUUUUUVK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKVVVVUUUUVK....",
    ".....KKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "............KKKKKKKK..........KKKKKKKKK..............."
  ] };

  const neck = { x: 20, y: 0, rows: [
    ".........KKKK...........K..............",
    "........KKKKKKKKK......KKKK............",
    ".........KKKKKKKKK.....KKKKKK..........",
    ".........KKCCKKKKKKKKKKKKCKKKK.........",
    "..........KKCCCCKKSSSSSKCCCCKK.........",
    "..........KKCCCAAAKKAAAASSCCKK.........",
    "..........KKKAAKKKKKAAAAAASSK..........",
    "......KKKKKKAACCKKKKKAAAAAASSK.........",
    ".....KKKKKKAKCCWWKKKKCAAAAAASSK........",
    "......KKKKKKKKCWWWKKKKCAAAAASSK........",
    "......KKKKKKKKKWWWWKKKKKAAAAASSK.......",
    ".....KKKKKAKKKKCCCCCKKWWKAAAASSK.......",
    "...KKKKKKBAKKKKKCCCCKKWWKAAAASSBK......",
    "..KKKKKKKBAAKKKKKCCCKKKKKAAAASSBK......",
    "...KKKKKKBAAKKKKKKAAKKKKKAAAASSBK......",
    "....KKKKKBSAAKKKKKAAKHHHKAADDDDDKKK....",
    "..KKKKKKKBSAAAAAKKKAAKKKBBBBBBBBBDDK...",
    ".KKKKKKKKWBSAAAAAAAAAAABBBBBBBBBBBDDK..",
    "KKKKKKKKWWBSSAAAAAAPPPBBBBBBBBBBBBBDDK.",
    ".KKKKKKKWWWBSSSAAAPPPPPBBBBBBBBBKKKDDK.",
    "...KKKKKWWWBBSSSSSSPPPBBBBBBBBBKKKKKDKK",
    "....KKKDDDWWBBBSSSSSSKBBBBBBBBBBKKKDDKK",
    "....KKKDDDDDDDBBBBSSSKBBBBBBBBBBBBBDDKK",
    "...KKKWDDDDDDDDBBBBBBBKBBBBBBBBBBBDDKK.",
    "...KKKWDDDDDDDDDDDBBBBKKBBBBBBBBBDDKKK.",
    "...KKKKWWWDDDDDDDDWKKKKKKKKDDDDDKKKKK..",
    "....KKKKKWWWWWDDDWKK...KKKKKKKKKKKKK...",
    "......KKKKKWWWWWWWKK.....KKKKKKKKK.....",
    "........KKKKKWWWWKKK.......KKKKK.......",
    "...........KKKKWWKK....................",
    "..............KKKKK....................",
    "................KK....................."
  ] };

  const tail = { x: -1, y: 23, rows: [
    "..........KK.",
    ".........KDDK",
    "........KDDDK",
    "........KDDK.",
    ".......KDDDK.",
    "......KDDDK..",
    ".....KDDDK...",
    "....KKDDK....",
    "...KKKDDK....",
    "...KKKDK.....",
    "...KKKK......",
    "...KKKK......",
    "...KKKKK.....",
    "..KKKKKKK....",
    ".KKBKKKKK....",
    "KKKBKKKKKK...",
    "KKKBKKKKKK...",
    "KKKBKKKKK....",
    "KKKBKKKKK....",
    "KKKBKKKK.....",
    ".KKKKKKK.....",
    "..KKKKK......",
    "..KKKKK......",
    "...KKK.......",
    "....K........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const dip = pulse(t, 5, 24, 36, 54);
    const chew = Math.sin(t * Math.PI / 3) * pulse(t, 32, 36, 61, 68);
    const angle = 1.04 * dip + .04 * chew;
    tilt(tail, 10, 25, .25 * Math.sin(t * Math.PI / 12));
    paint(herd);
    tilt(neck, 32, 27, angle);
    if (t > 28 && t < 66) {
      const x = 32 + Math.round(19 * Math.cos(angle) + 2 * Math.sin(angle));
      const y = 27 + Math.round(19 * Math.sin(angle) - 2 * Math.cos(angle));
      const len = Math.max(2, Math.round((66 - t) / 5));
      stroke(x, y, x + 1, y + len, 3, "N");
      stroke(x, y, x + 4, y + len, 2, "L");
    }
    return canvas;
  };
})();
return zebra_16bit;
},
function(){
const armillary_16bit = (() => {
  // 星の天球儀　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Q: "#0b5263",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const orbit = { x: 2, y: -3, rows: [
    "....................................KKK..........",
    "...................................KGGGK.........",
    "..................................KYYYGGK........",
    ".................................KYYYYYGGK.......",
    "................................KHGYYYGGGHK......",
    ".....................KKKKKKK....KHGGGGGGGHK......",
    ".................KKKKHHHHHHHKKKKKHHGGGGGHHK......",
    "..............KKKHHHHGGGGGGGHHHHKKHHGGGHHK.......",
    ".............KHHHGGGGGGGGGGGGGGGHGGHHHHHK........",
    "...........KKHHGGGGGGHHHHHHHGGGGGGGHHHHK.........",
    "..........KHHGGGGHHHHKKKKKKKHHHHGGGHHHK..........",
    ".........KHGGGGHHHKKK.......KKKHGGHHHGHK.........",
    "........KHGGGHHKKK............KGGGHHHGGHK........",
    ".......KHGYYHHK...............KGGHHHHGGGHK.......",
    "......KHGYYYKK...............KGGGHHHKHGGGHK......",
    ".....KHGYYYK.................KGGHHHK.KHGGGHK.....",
    "....KHGYYYK.................KGGGHHHK..KHGGGHK....",
    "....KHGYYK..................KGGHHHK....KHGGHK....",
    "...KHGYYYK.................KGGGHHHK....KHHGGHK...",
    "..KHHYYYK..................KGGHHHK......KHGGHHK..",
    "..KHYYYK..................KGGGHHHK.......KHGGHK..",
    "..KHYYHK..................KGGHHHK........KHGGHK..",
    ".KHGGHHK.................KGGGHHHK........KHHGGHK.",
    ".KHGGHK..................KGGHHHK..........KHGGHK.",
    ".KHGGHK.................KGGGHHHK..........KHGGHK.",
    ".KHGGHK.................KGGHHHK...........KHGGHK.",
    "KHGGHK.................KGGGHHHK............KHGGHK",
    "KHGGHK.................KGGHHHK.............KHGGHK",
    "KHGGHK................KGGGHHHK.............KHGGHK",
    "KHGGHK...............KGGGHHHK..............KHGGHK",
    "KHGGHK...............KGGHHHHK..............KHGGHK",
    "KHGGHK..............KGGGHHHK...............KHGGHK",
    "KHGGHK..............KGGHHHK................KHGGHK",
    ".KHGGHK............KGGGHHHK...............KHGGHK.",
    ".KHGGHK............KGGHHHK................KHGGHK.",
    ".KHGGHK...........KGGGHHHK................KHGGHK.",
    ".KHGGHHK..........KGGHHHK................KHHGGHK.",
    "..KHGGHK.........KGGGHHHK................KHGGHK..",
    "..KHGGHK.........KGGHHHK.................KHGGHK..",
    "..KHHGGHK.......KGGGHHHK................KHGGHHK..",
    "...KHGGHHK......KGGHHHK................KHHGGHK...",
    "....KHGGHK.....KGGGHHHK................KHGGHK....",
    "....KHGGGHK....KGGHHHK................KHGGGHK....",
    ".....KHGGGHK..KGGGHHHK...............KHGGGHK.....",
    "......KHGGGHKKKGGHHHK..............KKHGGGHK......",
    ".......KHGGGHHGGGHHHK.............KHHGGGHK.......",
    "........KHGGGHGGHHHK...........KKKHHGGGHK........",
    ".........KHGGGGGHHHKK.......KKKHHHGGGGHK.........",
    "..........KHHGGHHHHHHKKKKKKKHHHHGGGGHHK..........",
    "...........KGGGHHHGGGHHHHHHHGGGGGGHHKK...........",
    "..........KGGGHHHGGGGGGGGGGGGGGGHHHK.............",
    ".........KYYYGGHHHHHHGGGGGGGHHHHKKK..............",
    "........KYYYYYGGKKKKKHHHHHHHKKKK.................",
    ".......KHGYYYGGGHK...KKKKKKK.....................",
    ".......KHGGGGGGGHK...............................",
    ".......KHHGGGGGHHK...............................",
    "........KHHGGGHHK................................",
    ".........KHHHHHK.................................",
    "..........KHHHK..................................",
    "...........KKK..................................."
  ] };

  const globe = { x: 12, y: 12, rows: [
    "...........KKKKKKK...........",
    ".........KKbbbbbbbKK.........",
    ".......KKbbVccccbbbbKK.......",
    "......KbccVVVVcccccbbbK......",
    ".....KcdnnnUVVVdccNccbbK.....",
    "....KcdnWnnnVVVddcUUNcbbK....",
    "...KcdnWWWnnnVdddNUUUUNbbK...",
    "..KbcdVnWnnnVVdddNUUUUUUNbK..",
    "..KccVUUnnnVVdddNNUUUUUUNbK..",
    ".KbccUUUUVVVVdddNNUUUUUUUNbK.",
    ".KccVUUVVVVddddNNNUUUUUUUNbK.",
    ".KccUUUUVddddddNNNNNUUUUUUbK.",
    "KQcUUUUUVdddddNNNNNNNNNNUUNQK",
    "KQcVVUUUVVcccccNNNNNNNNNNNNQK",
    "KQcccVVVVVcccccccNNNNNNNNNbQK",
    "KQbcccccVVNNcccccccNNNNNNNbQK",
    "KQbccccccNLNNNNcccccNNNNNbbQK",
    ".KbbcccccNLLLNNNcccccNNNbbbK.",
    ".KQbccccNNNLLLLNNccccNNNbbQK.",
    ".KQbbccccNNLLLLLLNccccNbbbQK.",
    "..KQbbcccNNLLLLLNNNccbbbbQK..",
    "..KQQbbbccNLLLLNNNcbbbbbQQK..",
    "...KQQbbbbNNLLNNNbbbbbbQQK...",
    "....KQQbbbbNLNNNbbbbbbQQK....",
    ".....KQQQbbNNNNbbbbbQQQK.....",
    "......KQQQQbNNbbbbQQQQK......",
    ".......KKQQQNQQQQQQQKK.......",
    ".........KKKQQQQQKKK.........",
    "............KKKKK............"
  ] };

  const sun = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYFFYYGOOK.",
    "KGGYFFYYGGOK.",
    "KGGYYYYYGGOHK",
    "KGGGGGGGGGOHK",
    "KHGGGGGGGOOHK",
    ".KGGGGGGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    function atAngle(angle, turn, radius) {
      const u = radius * Math.cos(angle), v = 9 * Math.sin(angle);
      return [26 + Math.round(u * Math.cos(turn) - v * Math.sin(turn)), 26 + Math.round(u * Math.sin(turn) + v * Math.cos(turn))];
    }
    function circles(front) {
      for (const turn of [-.53, 1.05]) {
        for (const [width, c] of [[2,"H"],[1,"G"],[0,"Y"]]) {
          for (let i = 0; i <= 96; i++) {
            const [x,y] = atAngle((front ? 1 : -1) * i * Math.PI / 96, turn, 26);
            disk(x, y, width, c);
          }
        }
      }
    }
    const [x,y] = atAngle(a, -.53, 26);
    paint(orbit);
    circles(false);
    if (Math.sin(a) < 0) paint(sun, x, y);
    paint(globe);
    circles(true);
    if (Math.sin(a) >= 0) {
      paint(sun, x, y);
      if (t > 12 && t < 24) shine(x - 2, y - 2, 3);
    }
    return canvas;
  };
})();
return armillary_16bit;
},
function(){
const oden_16bit = (() => {
  // おでんの鍋　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const pot = { x: -1, y: 13, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    ".....KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.....",
    ".....KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK.....",
    "....KHHTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTHHK....",
    "....KHTTTHHHHFFFFFHHHHHHHGHHHHHHHIIIIIHHHHHHHHTTTHK....",
    "....KHTTTHFFWFFFFFFFFOOOOGHHOOFFFFGGGFFIOOOOOHTTTHK....",
    "....KHTTHFFWWWFYYYFFFFOOOGHHOFWWOGGGGGOFIOOOOHHTTHK....",
    "....KHTTFFWWWWWYYYYYFFFOOGHHFFWOGGGGGGGOFITTOHHTTHK....",
    "....KHTTFFFWWWYYYYYYYFFOOGHHFFWOOGGGGGOOFIHTOOHTTHK....",
    "...KHTTIFFFFWYYYYYYYFFFOTGHHFFFOOOGGGOOOFIHTTOHTTTHK...",
    "...KHTTOIFFFFFFYYYFFFFTOTGHHHFFFOOOOOOOFIHHTTOHTTTHK...",
    "...KHTTOIIFFFFFFFFFFFTTOTGHHTHFFFFOOOFFIHHTTTOHHTTHK...",
    "...KHTTHOIIIIFFFFFIITTOTTGHHTTHHHIIIIIHHHTTTTOOHTTHK...",
    "...KHTTHOOIIIIIIIIBTTOOTTGHHTTTHHHHHHHHHTTTTTTOHTTHK...",
    "..KHJTTHOOOOOTTTTBSBOOTTTGHHTTTTTHHHHHTTTTTTTTOHTTTHK..",
    "..KHTTTIIIIOOOOOBSSSIIIIIGHHIIIIIIIIIIIIIIIIIIIITTTHK..",
    "..KHTTTIIIIIIOOBSSSSBIIIIGHHIIIIIIIIIIIIIIIIIIIITTTHK..",
    "..KHTTHOTTTTTTBSSSSSSTTTTGHHTTTTTTTTTTTTTTTTTTTOHTTHK..",
    "..KHTTHOTTTTBSSSSSSBBBTTTGHHTTTTTTTTTTTTTTTTTTTOHTTHK..",
    ".KHJTTHOTTTBSSSDDSSBBSTTTGHHTTTTTTTTTOOOOOOOOOOOHTTJHK.",
    ".KHTTTHOTTBSSSSDDSSSSSBOOGHHOOOOOOOOOOOOOOOOOOOOHTTTHK.",
    ".KHTTTOOOBSSSSSSSSDDSSSOOGHHOOOOOOOOOOOOOOOOOOOOOTTTHK.",
    ".KHTTHOOBSSSSSSSSSDDSSSBOGHHOOOOOOOOOOOOOOOOOOOOOHTTHK.",
    ".KHTTHOBBBBBBBBBBBBBBBBBOGHHOOOOOOOOOOOOOOOOOOOOOHTTHK.",
    ".KJTTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTJK.",
    "KHTTTTTTTTTTTTTTTTTTTTTTTHHHTTTTTTTTTTTTTTTTTTTTTTTTTHK",
    "KHTTTTTTTTTTTTTTTTTTTTTTTHHHTTTTTTTTTTTTTTTTTTTTTTTTTHK",
    "KHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHK",
    "KHJJIIHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHHHHIIJJHK",
    "KHJJJJHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHJJJJHK",
    "KHJOOOHGGGHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHGGGHHOOJJHK",
    "KHJOOOHGGGHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHGGGHHOOJJHK",
    "KHJOOOHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHOOJJHK",
    "KHJOOOHHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHOOJJHK",
    "KHJJJJHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHJJJJHK",
    "KHJJJJHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHJJJJHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const stick = { x: 27, y: 9, rows: [
    ".................KKK.",
    "................KHIHK",
    "................KHIHK",
    "...............KHIHHK",
    "...............KHIHHK",
    "..............KHIHHK.",
    "..............KHIHHK.",
    ".............KHIHHK..",
    ".............KHIHHK..",
    "..........KKKHIHHK...",
    "........KKIIITTHHK...",
    ".......KIFFFFFITK....",
    "......KIIFFHHHIITK...",
    "......KIIFHHHHHITOK..",
    ".....KHIIHHHHHHHTOK..",
    ".....KHOIIHHHHHTOOK..",
    "....KHHTOOIHHHTOOK...",
    "....KHTTFOOOOOOOK....",
    "...KHHTFFFFOOOTHK....",
    "...KHTTFFFFFFTTK.....",
    "...KJOOOFFFFTTHK.....",
    "..KHJOOOOOFFTTK......",
    "..KHJJJOOOOOTHK......",
    ".KHTTFJJJOOOJJK......",
    ".KHTTFFFJJJJJJK......",
    "KHTTFFFFFFJJJJK......",
    "KHTTFFFFFFTHKK.......",
    ".KKHTFFFFTTHK........",
    "...KHIHFFTHK.........",
    "...KHIHHKHHK.........",
    "...KHHHK.KK..........",
    "...KHHHK.............",
    "....KKK.............."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const lift = pulse(t, 6, 23, 37, 56);
    const y = -Math.round(13 * lift);
    paint(pot);
    tilt(stick, 37, 27, .18 * lift, Math.round(3 * lift), y);
    for (const start of [22, 32]) {
      const age = t - start;
      if (age < 0 || age > 9) continue;
      const v = 25 + Math.round(age * age * .13);
      disk(33, v, 2, "J");
      disk(33, v - 1, 1, "Y");
    }
    return canvas;
  };
})();
return oden_16bit;
},
function(){
const pipeorgan_16bit = (() => {
  // パイプオルガン　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a"
  };

  const wood = { x: -2, y: 0, rows: [
    ".........................KKKKKKK.........................",
    ".......................KKKKDBBDKKK.......................",
    ".....................KKKKHDWWCCDKKKK.....................",
    "....................KKKHHHDWAABDHHKKK....................",
    "..................KKKHHHJTDDDDDDJHHHKKK..................",
    "................KKKKHHJTTTDSSSSDTTJHHKKKK................",
    "......KKK......KKKHHJDBBDTDSSSSDTDBBDHHKKK......KKK......",
    ".....KKKKK...KKKHHJJDWWCCDDWAABDDWWCCDJHHKKK...KKKKK.....",
    "....KKGGGKKKKKKHHJTTDWAABDDWAABDDWAABDTJHHKKKKKKGGGKK....",
    "...KKYYYGGKKKHHJTTTTDDDDDDDWAABDDDDDDDTTTJHHKKKYYYGGKK...",
    "..KKYYYYYGGHHJTTTTTJDSSSSDDWAABDDSSSSDTTTTTJHHYYYYYGGKK..",
    ".KKHGYYYGGGHJTTDBBDJDSSSSDDWAABDDSSSSDJDBBDTJHGYYYGGGHKK.",
    ".KKHGGGGGGGHTTDWWCCDDWAABDDWAABDDWAABDDWWCCDTHGGGGGGGHKK.",
    ".KKHHGGGGGHHTTDWAABDDWAABDDWAABDDWAABDDWAABDTHHGGGGGHHKK.",
    "..KKHHGGGHHTJJDDDDDDDWAABDDWAABDDWAABDDDDDDDJTHHGGGHHKK..",
    "..KKHHHHHHHJJJDSSSSDDWAABDDWAABDDWAABDDSSSSDJJHHHHHHHKK..",
    ".KKHHTHHHDBBDJDSSSSDDWAABDDWAABDDWAABDDSSSSDJDBBDHHJHHKK.",
    ".KKHHTTTDWWCCDDWAABDDWAABDDWAABDDWAABDDWAABDDWWCCDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDDDDDDDWAABDDWAABDDWAABDDWAABDDWAABDDDDDDDTJHHKK.",
    ".KKHHTTTDSSSSDDWAABDDWAABDDWAABDDWAABDDWAABDDSSSSDTJHHKK.",
    ".KKHHTTTDSSSSDDWAABDDWAABDDWAABDDWAABDDWAABDDSSSSDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDDWAABDTJHHKK.",
    ".KKHHTTTDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDTJHHKK.",
    ".KKHHTTTDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDTJHHKK.",
    ".KKHHTTTDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDTJHHKK.",
    ".KKHHTTTDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDDKKKKDTJHHKK.",
    ".KKHHTTTDBABBDDBABBDDBABBDDBABBDDBABBDDBABBDDBABBDTJHHKK.",
    ".KKHHTTTDDBBDDDDBBDDDDBBDDDDBBDDDDBBDDDDBBDDDDBBDDTJHHKK.",
    ".KKHHTTTTDDDDjjDDDDjjDDDDjjDDDDjjDDDDjjDDDDjjDDDDTTJHHKK.",
    ".KKHHJTTJJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJTTJJHHKK.",
    "KKHYYHJJJHYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYHJJJHYYHKK",
    "KKHGGGHHHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHGGOHKK",
    "KKHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHKK",
    "KKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHKK",
    ".KKHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHKK.",
    ".KKHOOjDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDjOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHOODDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDDOJHKK.",
    ".KKHJOODCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDCCCCCDOJJHKK.",
    "..KKHJOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOJJHKK..",
    "...KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKK...",
    "....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const key = { x: 6, y: 41, rows: [
    ".BSB.",
    "BWWCB",
    "BWWWB",
    "BWWWB",
    "BWWWB",
    "BWWWB",
    "BWWWB",
    "BWWWB",
    "BBSBB",
    ".BBB."
  ] };

  const ebony = { x: 10, y: 41, rows: [
    ".KK.",
    "KDDK",
    "KBDK",
    "KDDK",
    "KKKK",
    ".KK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const tune = [0, 2, 4, 6, 5, 3, 1, 2];
    const note = tune[Math.floor(t / 8)];
    const held = pulse(t % 8, 0, 2, 5, 7);
    paint(wood);
    for (let i = 0; i < 7; i++) {
      const x = i * 6;
      paint(key, x, note === i ? Math.round(held * 2) : 0);
      if (i === note && held > .1) {
        span(x + 7, 29, 4, "G");
        span(x + 7, 30, 4, "Y");
        span(x + 7, 31, 4, "G");
        span(x + 7, 32, 4, "O");
        if (held === 1) shine(x + 8, 30, 2);
      }
    }
    for (const i of [0,1,3,4,5]) paint(ebony, 6 * i);
    return canvas;
  };
})();
return pipeorgan_16bit;
},
function(){
const moonlake_16bit = (() => {
  // 月を映す湖　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff"
  };

  const scenery = { x: -1, y: -1, rows: [
    "............................KKKKK........................",
    ".........................KKKOOOOOKKK.....................",
    ".......................KKOGGGGGGGOOOKK...................",
    "......................KOGGGGYYYYYGGOOOK..................",
    ".....................KGGYYFFFYYYYYYGGOOK.................",
    "....................KGGYFFFFFFFYYYYYYGOOK................",
    "...................KHGYFFFFFFFFFYYYYYYOOHK...............",
    "...................KGGFFFFFFFFFFFYYYYYYOOK...............",
    "..................KHGYFFFFFFFFFFFYYYYYYOOHKK.............",
    "..................KGGFFFFFFFFFFFFFYYYYYYOODDKKK..........",
    "..................KGGFFFFFFFFFFFFFYYYYYYODDgDDDK.........",
    ".................KHGYFFFFFFFFFFFFFYYYYYYYDgigfDDK........",
    ".............KK..KHGYYFFFFFFFFFFFYYYYYYYDDiiigfDK........",
    "............KDDKKKHGYYFFFFFFFFFFFYYYYYYDDgiiigffDK.......",
    "...........KDfhDDDHOYYYFFFFFFFFFYYYYYYDDgiiiiigfDK.......",
    "...........KfhhggfDOYYYYFFFFFFFYYYYYYYDDiigggggffDK......",
    "..........KDhhggggfDOYYYYYFFFYYYYYYYYDDiiggggggffDK......",
    ".........KDfhhgggggfDYYYYYYYYYYYYYYYDDgigggggggfffDK.....",
    "........KDfhhhgggggffDYYYYYYYYYYYYYYDDigggggggggffDK.....",
    "........KfhhhhggggggffDYYYYYYYYYYYYDDgggggggggggfffDK....",
    ".......KDhhhhggggggggffDYYYYYYYYYYDDggggggfgggggfffDK....",
    "......KDfhhhhgggggggggffYYYYYYYYYDDfgggggffffgggffffDK...",
    ".....KDfhhhgggggggggggfffOYYYYYYYDDggggffaaaafgggfffDK...",
    ".....KfhhgggggffgggggggffDHHYYYYDDggggaaaaaaaaaaaffffDK..",
    "....KDfggaaaaaffffggggggffDHHHHDDfggaaaaaaaaaaaaaaaaaDKK.",
    "...KDfgaaaaaaaaaaaaffgggfffDHHDDDaaaaaaaaaaaaaaaaaaaaaaaK",
    "..KDfgaaaaaaaaaaaaaaaffggfffDKaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "..KfaaaaaaaaaaaaaaaaaaafffaaaaaaaaaaaaaaaaaaaaaaaaaaaabbK",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaaaaaabbbbbK",
    "KaaaaaaaaabbbbaaaaaaaaaaaaaabbbbbbbbbbbbbdddddddbbbbbbbbK",
    "KaaabbbbbbbbbbbbbbaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbbbcccccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaabbbbbbbbbbbK",
    "KbbbbbbbbbaaaaaaaabbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaabbbbbK",
    "KbaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaabK",
    "KbbaaaccccccccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbK",
    "KbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbK.",
    ".KbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccccccccccbbbbbbK..",
    "..KbbaaaaaaaaaddddddaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbKK...",
    "...KbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbK.....",
    "....KKbbbbbbbbbbbaaaaaaaaaaaaaaaaaaabbbbKKKKKKKKKKK......",
    "......KbbbbbbbbbbbaaaaaaaaaaaaaaaaaabbbbK................",
    ".......KKKKKKKKKbbbbaaaaaaaaaaaaaaabbbbK.................",
    "................KKbbbbccccccccccccbbbbbK.................",
    "..................KKbbbbbbbbbbbbbbbbbbK..................",
    "....................KKKKKKKKKKKKKKKKKK..................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const t = frame % 72;
    paint(scenery);
    const a = t * Math.PI / 36;
    for (let row = 0; row < 8; row++) {
      const swing = 1.9 * Math.sin(a * 2 + row * 1.3);
      const length = Math.round((18 - row * 1.7) * (.83 + .25 * Math.cos(a * 4 + row)));
      const x = Math.round(29 - length / 2 + swing), y = 29 + 2 * row;
      if (length <= 0) continue;
      span(x, y, length, row < 4 ? "G" : "T");
      if (row < 6) span(x + 2, y, Math.max(1, length - 4), "Y");
      const gap = Math.floor((t + 5 * row) % 13);
      if (gap < length - 1) span(x + gap, y, 2, row < 3 ? "b" : "a");
    }
    if (t > 8 && t < 17) shine(21, 34, 2);
    if (t > 40 && t < 50) shine(32, 40, 2);
    return canvas;
  };
})();
return moonlake_16bit;
},
function(){
const alarmclock_16bit = (() => {
  // 目覚ましの設定　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    F: "#fff2ce"
  };

  const clock = { x: 1, y: 2, rows: [
    ".....................KKKKKKK.....................",
    ".................KKKKDDDDDDDKKKK.................",
    "...............KKDDDDAAAAAAADDDDKK...............",
    ".............KKDDAAAAAAAAAAAAAAADDKK.............",
    "............KDDAAAAAADDDDDDDAAAAAADDK............",
    "...........KDAAAADDDEEEEEEEEEDDDAAAADK...........",
    "..........KDAAADDERRRRRRRRREEEEEDDAAADK..........",
    ".........KDAAAERRRRRRRRRRRRRRREEEEEAAADK.........",
    "........KDAAERRRRRRRRRMMMMMRRRRREEEEEAADK........",
    "........KDARRRPPPPMMMMBBBBBMMMMRRREEEEADK........",
    ".......KDRRRPPPPMMBBBBFFFFFBBBBMMRRREEEEDK.......",
    ".......KRRPPPPMMBBFFFWWDDDFFFFFBBMMRREEEEK.......",
    "......KRRPPPMMBBFFWWWWWDDDWWWFFFRBBMMREEEEK......",
    ".....KRRPPPMMBFFWWWWWWWDDDWWWWWRRRFBMMREEEEK.....",
    ".....KRRPPMMBFWWWWWWWWWDDDWWWWRRRRFFBMMEEEEK.....",
    "....KRRPPMMBFWWWWWWWWWWWWWWWWRRRRRRFFBMMEEEEK....",
    "...KRRRPPMBFWWWWWWWWWWWWWWWWRRRRRRWFFFBMREEEEK...",
    "...KRRRPMBFWWBBWWWWWWWWWWWWWWRRRRWWBBFFBMEEEEK...",
    "..KERRRMMBFWWBBBWWWWWWWWWWWWWWRWWWBBBFFBMMEEEEK..",
    "..KRRRRMBFWWWWBBBWWWWWWWWWWWWWWWWBBBWFFFBMEEEEK..",
    ".KMRRRRMBWWWWWWBBWWWWWWWWWWWWWWWWBBWWWFFBMEEEEMK.",
    ".KERRRMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEEK.",
    ".KERRRMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEEK.",
    ".KERRRMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEEK.",
    "KMERRMMBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFBMMEEEMK",
    "KMERRMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEMK",
    "KMERRMBFDDDDWWWWWWWWWWWWWWWWWWWWWWWWWDDDDFBMEEEMK",
    "KMERRMBFDDDDWWWWWWWWWWWWWWWWWWWWWWWWWDDDDFBMEEEMK",
    "KMEERMBFDDDDWWWWWWWWWWWWWWWWWWWWWWWWWDDDDFBMEEEMK",
    "KMEERMBFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFBMEEEMK",
    "KMEERMMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMMEEEMK",
    ".KEEERMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEEK.",
    ".KMEEEMBFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFBMEEEMK.",
    ".KMEEEMBFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFBMEEEMK.",
    ".KMEEEEMBFFWWWWWWWWWWWWWWWWWWWWWWWWWFFFFBMEEEEMK.",
    "..KMEEEMBFFWWWWBBWWWWWWWWWWWWWWWWBBWFFFFBMEEEMK..",
    "..KMEEEMMBFFWWBBBWWWWWWWWWWWWWWWWBBBFFFBMMEEEMK..",
    "...KMEEEMBFFFBBBWWWWWWWWWWWWWWWWWWBBBFFBMEEEMK...",
    "...KMMEEEMBFFBBWWWWWWWWWWWWWWWWWWFFBBFBMEEEMMK...",
    "....KMEEEMMBFFFFWWWWWWWWWWWWWWWFFFFFFBMMEEEMK....",
    ".....KMEEEMMBFFFFFWWWWWDDDWWWFFFFFFFBMMEEEMK.....",
    ".....KMMEEEMMBFFFFFFFWWDDDFFFFFFFFFBMMEEEMMK.....",
    "......KMMEEEMMBBFFFFFFFDDDFFFFFFFBBMMEEEMMK......",
    ".......KMMMEEEMMBBFFFFFDDDFFFFFBBMMEEEMMMBK......",
    "........KBMMEEEEMMBBBBFFFFFBBBBMMEEEEMMCBBK......",
    ".......KBBCMMMEEEEMMMMBBBBBMMMMEEEEMMMCCCBBK.....",
    "......KBBCCCMMMMMEEEEEMMMMMEEEEEMMMMMBBCCCBBK....",
    "......KBBCCBBBMMMMMMEEEEEEEEEMMMMMMKKBBBCCBBK....",
    ".....KBBCCCBBBKKKMMMMMMMMMMMMMMMKKK.KBBBCCCBBK...",
    ".....KBBCCBBBK...KKKKMMMMMMMKKKK.....KBBBCCBBK...",
    ".....KBBBBBBK........KKKKKKK..........KBBBBBBK...",
    ".....KBBBBBBK.........................KBBBBBBK...",
    ".....KBBBBBK...........................KBBBBBK...",
    "......KKKKK.............................KKKKK...."
  ] };

  const leftBell = { x: 0, y: 0, rows: [
    "..........KK..........",
    ".......KKKMMKK........",
    ".....KKMMMRRMMKK......",
    "....KMMMRRRRRRMMKK....",
    "...KMMRRRPPRRRRRMMKKK.",
    "..KMMRRWPPPRRRRRRREEEK",
    "..KMRRWPPPRRRRRREEPEEK",
    ".KMRRWPPPRRRRRREPPEEEK",
    "KMRRPPPRRRRRREEPEEEEK.",
    "KMRRPPRRRRRREEPEEEKK..",
    "KMRRRRRRRRMEPPEEEK....",
    "KMRRRRRRMEEPEEEKK.....",
    "KMRRRRRMEPPEEEK.......",
    "KMRRRMEEPEEEEK........",
    "KMRMMEEPEEEKK.........",
    "KMMEEPPEEEK...........",
    ".KEEPEEEKK............",
    ".KEEEEEK..............",
    ".KEEEKK...............",
    "..KKK................."
  ] };

  const rightBell = { x: 29, y: 0, rows: [
    "........KKKK..........",
    ".......KMMMMKKKK......",
    "......KMRRRMMMMMK.....",
    "....KKMRRRRRRRRMMK....",
    ".KKKMMRRPWWWRRRRMMK...",
    "KEEEMRRRPPPPPPPRRMMK..",
    "KEEPERRRRRRPPPPRRRMMK.",
    "KEEEPEERRRRRRRRRRRRMMK",
    ".KEEEPPERRRRRRRRRRRRMK",
    "..KEEEEPERRRRRRRRRRRMK",
    "...KKEEEPERRRRRRRRRRMK",
    ".....KEEEPEERRRRRRRRMK",
    "......KEEEPPEMRRRRRRMK",
    ".......KEEEEPEMRRRRRMK",
    "........KKEEEPEMMRRRMK",
    "..........KEEEPPEMMRMK",
    "...........KEEEEPEMMK.",
    "............KEEEEPEK..",
    ".............KKEEEEK..",
    "...............KEEEK..",
    "................KKK..."
  ] };

  const hammer = { x: 19, y: -2, rows: [
    "..KKKKKKKKK..",
    ".KDBBBBBBBDK.",
    "KDWWWWCCCCCDK",
    "KDAAAAAAAABDK",
    "KDBAAAAAABBDK",
    "KDDBBBBBBBDDK",
    ".KDDDDDDDDDK.",
    "..KKKDDDKKK..",
    "....KDDDK....",
    "....KDDDK....",
    "....KDDDK....",
    "....KDDDK....",
    "....KDDDK....",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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

  function stroke(x, y, endX, endY, width, color) {
    const length = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
    const offset = Math.floor(width / 2);
    for (let j = 0; j <= length; j++) {
      const u = Math.round(x + (endX - x) * j / length) - offset;
      const v = Math.round(y + (endY - y) * j / length) - offset;
      for (let a = 0; a < width; a++) {
        for (let b = 0; b < width; b++) dot(u + a, v + b, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const onset = pulse(t, 2, 24, 51, 63);
    const ringing = t >= 24 && t < 51;
    const dir = ringing ? Math.sin(t * Math.PI / 2) : 0;
    paint(clock);
    tilt(leftBell, 12, 12, .17 * dir);
    tilt(rightBell, 38, 12, -.17 * dir);
    tilt(hammer, 25, 10, dir * .59);
    stroke(25, 29, 25, 16, 2, "B");
    const angle = -.99 + onset * 1.52;
    stroke(25, 29, 25 + Math.round(11 * Math.sin(angle)), 29 - Math.round(11 * Math.cos(angle)), 4, "K");
    disk(25, 29, 4, "H");
    disk(25, 28, 3, "G");
    dot(24, 27, "W");
    return canvas;
  };
})();
return alarmclock_16bit;
},
function(){
const digspot_16bit = (() => {
  // 宝探しの印　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", U: "#4db349",
    L: "#adec55"
  };

  const mound = { x: -2, y: 24, rows: [
    "...........KKK................KKK.......KKK.............",
    "..........KKKKKK.............KKKKK....KKKKKK............",
    "..........KKVKKKK....KKK....KKKVKKK..KKKKVKK............",
    "..........KKVVVKKK..KKKKK...KKVVVKKKKKKVVVKK............",
    "...KKKK...KKKVVVKKKKKKVKKKKKKKVVVVKKKKVVVVKK..KKKK......",
    "..KKKKKKKK.KKVVVVKKKKVVVKKKKKVVVVVVKVVVVVVKKKKKKKKK.....",
    "..KKVVKKKKKKKVUVVVVHVVVVVVHHVVVVVVVVVVVVVKKKKKKVVKK.....",
    "..KKKVVVVKKKKVUUUVVVVVVVVVVJVVVVVVVVVVVVVKKVVVVVKKK.....",
    "...KKKVVVVVVVHUUUUVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK......",
    "....KKKVUUVVVVVUUUUUVVVVUUUUVVVVVVVVVVVVVVUUVVVKKK......",
    ".....KKKVUUUUUVUUUUUUUUUUUUUUUVVVVVVVVVUUUUUVVKKK.......",
    ".....KKKHVVUUUUUULLLLUUUUUUUUUUUVVVUUUUUUUUVVVKKK.......",
    ".....KKHVVUUULLLLLLLLUUUUUUUUUUUUUUUUUUUUUUVVHKKKK......",
    "....KKKVVULLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUVHHKKK.....",
    "....KKVUUULLLLUUUUUUUVVVUUUUUUUUUUUUUUUUUUUUUUUVHKKK....",
    "...KKKUUUUVVVUUUUUUVVVVVOOVVUUUUUUUUUUUUUVVVUUUUUHKKK...",
    "..KKKUUUVVVVVVVUUVVVVVOOOOOOOVVVUUUUUVVVOOOVVVVVUUKKKK..",
    ".KKKUUVVVVOOOVVVVVVVOOOOOOOOOOOOVVVVOOOOOOOOOOOVVVVVKKK.",
    "KKKVVVVJOOOOOOOOVVOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHVVKK.",
    "KKVVJJJOOTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHKKK.",
    "KKKHJJOOTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJHKKK.",
    "KKKJJJJTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHJJJJJHKK.",
    "KKHHJJJJTTTTTOOOJJJOOOOOOOOOOOOOOOOOOOOOOJHHHHHHHJJJHKKK",
    "KKKHHHJJJTTTOOOJJJJJOOOOOOOOOOJJJJJJJJJJJJJJHHHJJJJJJHKK",
    ".KKKKHHJJJJJJOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKK",
    "..KKKKKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKKK",
    "....KKKKKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKKKKKKK.",
    "......KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKK....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const mark = { x: 6, y: 13, rows: [
    ".KKKKK............KKKKK..",
    "KRPPRMK..........KRRRRMK.",
    "KRPPPRMK........KRPPRRMK.",
    "KRRPPPRMK......KRPPPRRMK.",
    "KRRRPPPRMK....KRPPPRRRMK.",
    "KMRRRPPPRMK..KRPPPRRRMMK.",
    ".KMRRRPPPRMKKRPPPRRRMMK..",
    "..KMRRRPPPRMRPPPRRRMMK...",
    "...KMRRRPPPRPPPRRRMMK....",
    "....KMRRRPRPPPRRRMMK.....",
    ".....KMRRRPPPRRRMMK......",
    "......KMRPPPRRRMMK.......",
    "......KRPPPRRRMMMK.......",
    ".....KRPPPRRRMMPRMK......",
    "....KRPPPRRRMMPPPRMK.....",
    "...KRPPPRRRMMRRPPPRMK....",
    "..KRPPPRRRMMMRRRPPPRMK...",
    ".KRPPPRRRMMKKMRRRPPPRMK..",
    "KRPPPRRRMMK..KMRRRPPPRMK.",
    "KPPPRRRMMK....KMRRRPPRRMK",
    "KPPRRRMMK......KMRRRRRRMK",
    "KRRRRMMK........KMRRRRRMK",
    "KMMMMMK..........KMRRRRMK",
    ".KKKKK............KMMMMMK",
    "...................KKKKK."
  ] };

  const box = { x: 15, y: 31, rows: [
    ".......KKKKKKKKKKKKKK........",
    "......KOOOOOOOOOOOOOOK.......",
    ".....KOYYEEEEEEEEEEYYOK......",
    "....KOGGEPPPPPPPPPPEGOOK.....",
    "...KOWWWRRRRRRRRRRREMGOOK....",
    "..KHGWWWRRRRRRRRRRREMGGOHK...",
    "..KHGWWWRRRRRRRRRRREMGGOHK...",
    "..KHGGGMRRRRHOOHRRREMGGOHK...",
    "..KTTTTTTTTHYYYYHTTTTTTTHjK..",
    ".KjTTTTTTTTHGKKOHTTTTTTTHjjK.",
    "KjjTTTTTTTTHGKKOHTTTTTTTHjjjK",
    "KjjjHOGMERRHOKKOHREEMOOHjjjjK",
    "KjjjjHOGMEEHHOOHHEEMOOHjjjjjK",
    ".KjjjjHOOMMMHHHHMMMOOHjjjjjK.",
    "..KjjjjHHHHHHHHHHHHHHjjjjjK..",
    "...KjjjjjjjjjjjjjjjjjjjjjK...",
    "....KKKjjjjjjjjjjjjjjjKKK....",
    ".......KKKKjjjjjjjKKKK.......",
    "...........KKKKKKK..........."
  ] };

  const spade = { x: 18, y: 0, rows: [
    ".............................KKKKK......",
    "...........................KKRRRRRKK....",
    "..........................KRRRRRRRRRK...",
    ".........................KRRRRKKKRRRRK..",
    "........................KKRRKKKKKKKRRKK.",
    "........................KRRKKK...KKKRRK.",
    ".......................KKRRK..KKKKKKRRKK",
    ".......................KKRRK.KHTTTHKRRKK",
    ".......................KKKRRKHTTTTHRRKKK",
    "........................KKRRRRTTTRRRRKK.",
    "........................KKKRRRRRRRRRKKK.",
    ".........................KKKKRRRRRKKKK..",
    ".........................KHKKKKKKKKKK...",
    ".........................KHTTKKKKKKK....",
    "........................KHTTTTHHHK......",
    ".......................KHTTTTTHHK.......",
    ".......................KHTTTTHHK........",
    "......................KHTTTTHHHK........",
    ".....................KHTTTTTHHK.........",
    ".........K...........KHTTTTHHK..........",
    "........KDKK........KHTTTTHHHK..........",
    ".......KDSDDK..KKK.KHTTTTTHHK...........",
    ".......KSSSSDKKBBBKHTTTTTHHK............",
    "......KDSCSSSDBCCCBHTTTTHHHK............",
    ".....KDSCCCCSDAAAABDTTTHHHK.............",
    "....KDSSCCCCCDAAAABDTTTHHK..............",
    "....KDSCCCCCCDAAAABDTTHHK...............",
    "...KDSSCWWCCCDAAAABDTHHHK...............",
    "..KDSSCWWWCCCDBAABBDDHHK................",
    ".KDSSCCWWCCCCCDBBBDSSDKK................",
    ".KDSSCWWWCCCCCCDDDSSSSSDK...............",
    "KDSSCWWWCCCCCCBBBBSSSSSSDK..............",
    "KDSSCWWCCCCCCBBBBBSSSSSDK...............",
    "KDSSWWWCCCCCBBBBBSSSSSDK................",
    "KDSSWWCCCCCBBBBBSSSSSDK.................",
    "KDSSCCCCCCBBBBBSSSSSDK..................",
    "KDDCCCCCCBBBBBSSSSSDK...................",
    ".KDCCCCCCBBBBSSSSDDK....................",
    ".KDCCCCCSBBBSSSSDDK.....................",
    ".KDCCCCSSSSSSSSDDK......................",
    ".KDSSSSSSSSSSSDDK.......................",
    ".KDSSSSSSDDDDDDK........................",
    ".KDDDDDDDKKKKKK.........................",
    "..KKKKKKK..............................."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor(j * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.floor(i * row.length / w)]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const scoop = pulse(t, 12, 25, 41, 55);
    const dig = pulse(t, 3, 12, 14, 24);
    paint(mound);
    if (scoop > 0) stretch(box, 27, 44, 1, scoop);
    paint(mark, -Math.round(4 * scoop), 0);
    tilt(spade, 47, 11, -.44 * scoop, 0, Math.round(5 * dig - 6 * scoop));
    if (t > 16 && t < 32) {
      const age = t - 17;
      const x = 31 + age, y = 34 - Math.round(.26 * age * (14 - age));
      disk(x, y, 4, "H");
      disk(x, y - 1, 3, "O");
      disk(x + 6, y + 4, 2, "J");
    }
    if (t > 26 && t < 37) shine(21, 36, 3);
    return canvas;
  };
})();
return digspot_16bit;
},
function(){
const rotatephoto_16bit = (() => {
  // 写真を回転　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const landscape = { x: 4, y: 3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbKKK..",
    ".KKKbnnnnnnnnnnnnddddddddddddddddbKKK.",
    "KKKbcccccccccccccccccccccccccccccbbKKK",
    "KKacccBSSSSSSSSSSSSSSSSSSSSSSSSBccbaKK",
    "KKaccBWWWWWWWWWWCCCCCCCCCCCCCCCCBcbaKK",
    "KKaccBAddddddddddddddddddddddddSBcbaKK",
    "KKaccBAddddddddddddddddddddddddSBcbaKK",
    "KKaccBAddddddddddddddddddddddddSBcbaKK",
    "KKaccBAddddddddddddddddddddddddSBcbaKK",
    "KKaccBAdWWWWWWWddddddddddddddddSBcbaKK",
    "KKaccBAdWWWWWWWddddddddddddddddSBcbaKK",
    "KKaccBAddddddddddddddddddddddddSBcbaKK",
    "KKaccBAnnnnnnnnnGGGnnnWWWWWWWWnSBcbaKK",
    "KKaccBAnnnnnnGGYYYGGGGWWWWWWWWnSBcbaKK",
    "KKaccBAnnnnnGYYYYYYYGGGnnnnnnnnSBcbaKK",
    "KKaccBAnnnnGYYYYYYYYYGGGnnnnnnnSBcbaKK",
    "KKaccBAnnnGYYYYYYYYYYYGGGnnnnnnSBcbaKK",
    "KKaccBAnnnGYYYYYYYYYYYGGGnnnnnnSBcbaKK",
    "KKaccBAnnnYYYYYYYYYYYYYGGnnnnnnSBcbaKK",
    "KKaccBAnnGYYYYYYYYYYYYYGGWnnnnnSBcbaKK",
    "KKaccBAnnGYYYYYYYYYYYYYGWWWnnnnSBcbaKK",
    "KKaccBAnnGGYYYYYYYYYYYGWWWWnnnnSBcbaKK",
    "KKaccBAnnOGYYVYYYYYYYYWWWWWWnnnSBcbaKK",
    "KKaccBAnnnGGVUVYYYYYYNWWWWWWWnnSBcbaKK",
    "KKaccBAnnnGVUUUVYYYYGWWWWWWWWnnSBcbaKK",
    "KKaccBAnnnVUUUUUVYGGWWWLLNNWWWnSBcbaKK",
    "KKaccBAnnVUUUUUUVVGWWLLLNNNNNNnSBcbaKK",
    "KKaccBAnVUUUUUUUUVNLLLLLNNNNNNNSBcbaKK",
    "KKaccBAVUUUUUUUUUNLLLLLNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUUUUNNLLLLLNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUUUNNLLLLLNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUUNNLLLLNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUNNLLLLNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUNLLLNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUNLLLNNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUNLLNNNNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUNLLNNNNNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUNLNNNNNNNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBAUUUUUUUUUUUUUUUUUUUUUUUNSBcbaKK",
    "KKaccBAVUUUUUUUUUUUUUUUUUUUUUUNSBcbaKK",
    "KKaccBANNNNNNNNNNNNNNNNNNNNNNNNSBcbaKK",
    "KKaccBSAAAAAAAAAAAAAAAAAAAAAAASSBcbaKK",
    "KKaccBBSSSSSSSSSSSSSSSSSSSSSSSSBBcbaKK",
    "KKabccBBBBBBBBBBBBBBBBBBBBBBBBBBcbbaKK",
    "KKKabcccccccccccccccccccccccccccbbaKKK",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const arrow = { x: 28, y: -1, rows: [
    "........KKKK....................",
    "....KKKKHHHHKK..................",
    ".KKKHHHHHGGGHHKKK...............",
    "KHHHHGGGGGGGGGHHHKK.............",
    "KHGGGGGGYYYYYGGGHHHK............",
    "KHGYWWWWWYYYYGGGGGHHK...........",
    "KHGYYYYYYGGGGGGGGGGHHK..........",
    "KHGGGGGGGGGGGGGGGGGGHHK.........",
    "KHGGGGGOOOOOGGGGGGGGOHK.........",
    "KHOOOOOOOOOOOOGGGGGGGOHK........",
    "KHHHHHHHHHHHHOOOGGGGGGOHK.......",
    ".KKKKKKKKKKKHHHOOOGGGGOHK.......",
    "............KKHHHOGGGGOOHK......",
    "..............KKHHGGGGGOHK......",
    "................KHOGGGGOHK...KK.",
    "................KHOGGGGOHK.KKHHK",
    ".................KHGGGGOOHKHOOHK",
    ".................KHGGGGOOHOOGOK.",
    "................KKHOGGGGOOGGGHK.",
    "............KKKKHHOOGGGGGGGGOHK.",
    "...........KHHHHOOOGGGGGGGGGOK..",
    "............KHOOOGGGGGGGGGGOHK..",
    ".............KHOOOGGGGGGGGGOHK..",
    "..............KKHOOOGGGGGGOOK...",
    "................KHOOOGGGGGOHK...",
    ".................KHHOOGGGOOHK...",
    "..................KKHHOOGOOK....",
    "....................KHHOOOHK....",
    ".....................KHHHOHK....",
    "......................KKHHK.....",
    "........................KHK.....",
    ".........................K......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const angle = pulse(t, 7, 29, 47, 60);
    const eased = angle * angle * (3 - 2 * angle);
    tilt(landscape, 23, 28, Math.PI / 2 * eased);
    paint(arrow, 0, Math.round(3 * Math.sin(Math.PI * angle)));
    if (t >= 29 && t <= 38) shine(39, 13, 3);
    return canvas;
  };
})();
return rotatephoto_16bit;
}
]);
