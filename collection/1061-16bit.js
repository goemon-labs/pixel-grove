window.pixelBatch("1061-16bit",[
function(){
const glasses_16bit = (() => {
  // 眼鏡　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", A: "#719bd6", C: "#ddf7ff",
    W: "#ffffff", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", Y: "#fff28a", d: "#93d7fa",
    n: "#caedff"
  };

  const temples = { x: 1, y: 5, rows: [
    "KJH.............................................JHK",
    "KHJJH.........................................JJHHK",
    "KKHHJH.......................................JHHHKK",
    ".KKKHJJH...................................JJHHKKK.",
    "...KKHHJH.................................JHHHKK...",
    "....KKKHJHK.............................JJHHKKK....",
    "......KKHJJHK.........................JJHHHKK......",
    ".......KKHHJHK.......................JHHHKKK.......",
    ".........KKHJJHK...................JJHHKKK.........",
    "...........KHHJHK.................JHHHKK...........",
    "............KKHHK.................HHKKK............",
    "..............KKK.................KKK.............."
  ] };

  const rims = { x: 0, y: 1, rows: [
    "..........KKKKK.......................KKKKK..........",
    ".......KJTTOOOOOKK.................KJTTOOOOOKK.......",
    "..KKKKKTTJHHHHHjjKK...............KTTJHHHHHjjKKKKKK..",
    ".HHJJKJJJHH...HHHjjK.............KJJJHH...HHHjjKJJHH.",
    "KYYYKJJJ.........HHjK..KKKKKK...KJJJ.........HHjKYYYK",
    "KYYYjJJ...........HHjKKKKTTTKK.KjJJ...........HHjYYYK",
    "KKKKjH.............HjKKHHHHHHHKKjH.............HjKKKK",
    ".KKjH...............HjKHHHKHHHKjH...............HjKK.",
    "..KjH...............HjKHKKKKKHKjH...............HjK..",
    ".KjHH...............HHjKK...KKjHH...............HHjK.",
    ".KjH.................HjK.....KjH.................HjK.",
    ".KjH.................HjK.....KjH.................HjK.",
    ".KjH.................HjK.....KjH.................HjK.",
    ".KjHH...............HHjK.....KjHH...............HHjK.",
    "..KjH...............HjK.......KjH...............HjK..",
    "..KjH...............HjK.......KjH...............HjK..",
    "..KKjH.............HjKK.......KKjH.............HjKK..",
    "...KjHH...........HHjK.........KjHH...........HHjK...",
    "....KjHH.........HHjK...........KjHH.........HHjK....",
    ".....KjjHHH...HHHjjK.............KjjHHH...HHHjjK.....",
    "......KKjJJJJJJJjKK...............KKjJJJJJJJjKK......",
    ".......KKKjjjjjKKK.................KKKjjjjjKKK.......",
    "..........KKKKK.......................KKKKK.........."
  ] };

  const lenses = { x: 4, y: 4, rows: [
    "......ddddd.......................ddddd......",
    "....dddnnnddd...................dddnnnddd....",
    "...dnnCCnnnnnd.................dnnCCnnnnnd...",
    "..dnnCWWnnnnnnd...............dnnCWWnnnnnnd..",
    ".dnnCWWWnnnnnnnd.............dnnCWWWnnnnnnnd.",
    ".dAAWWWnnCCnnnnd.............dnnWWWnnCCnnnAA.",
    "dnAWWWnnCCCnnnnnd...........dnnWWWnnCCCnAAAAd",
    "dnCWWAAnCCnnnnnnd...........dnCWWnnnCCnAAAAnd",
    "dnCCnAACCCnnnnnnd...........dnCCnnnCCCAAAnnnd",
    "AdnnnnCCCAnnnnndA...........AdnnnnCCCAAAnnndA",
    ".dnWnnCCAAAAnnnd.............dnWnnCCAAnnnnnd.",
    ".AdnnnnnnAAAdddA.............AddddAAAnnnnndA.",
    ".AAdnnnnnndddddA.............AAdddddnnnnndAA.",
    "..AAdddnnndddAA...............AAddddnndddAA..",
    "...AAAdddddAAA.................AAAdddddAAA...",
    "....AAAAAAAAA...................AAAAAAAAA....",
    ".......AAA.........................AAA......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 21, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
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
    const t = frame % 54;
    paint(temples);
    paint(rims);
    paint(lenses);
    if (t >= 3 && t <= 34) reflect(lenses, 2 * (t - 3));
    return canvas;
  };
})();
return glasses_16bit;
},
function(){
const wristwatch_16bit = (() => {
  // 腕時計　12fps・120コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", M: "#7e1933",
    E: "#ee2138", R: "#f43c49", j: "#3d2022", H: "#6a3021",
    J: "#a24c2b", O: "#c06d39", T: "#efab66"
  };

  const watch = { x: -3, y: -2, rows: [
    "..............KKKKKKKKKKKKKKK.................",
    "............KKKKKKKKKKKKKKKKKKK...............",
    "...........KKKKDDDDDDDDDDDDDKKKK..............",
    "...........KKjHJOOOJJJHHHHHHHjKK..............",
    "..........KKKjHJOOOJJJHHHHHHHjKKK.............",
    "..........KKDjHTOOOJJJHHHHHTHjDKK.............",
    "..........KKDjHTOOOJJJHHHHHTHjDKK.............",
    ".........KKKDjHTHJJJJJJJJJHTHjDKKK............",
    "........KKKKBBBHHJJJJJJJJJHHBBBKKKK...........",
    "........KKWWWWSHHJJDDDDDJJHHSAWWWKK...........",
    ".......KKKWWWWSDDDDSSSSSDDDDSAWWWKKK..........",
    ".......KKBSCCDDSSSCCCCCASSSSDDAASBKK..........",
    ".......KKBSDDSCWWWWWCCCCCCCASSDDSBKK..........",
    "......KKKDDSWWWWWWWDDDDDCCCCCSSSDDKKK.........",
    ".....KKKDDWWWWWWDDDBBBBBDDDCCSSASDDKKK........",
    "....KKKDDWWWWWDDBBBAAAAABBBDDSSSASDDKKK.......",
    "....KKDDWWWWDDBBAAAAAKKAAAABBDDSSASDDKK.......",
    "...KKKDWWWWDBBAAAAACCKKCAAAAABBDSSASDKKK......",
    "..KKKDBWWWDBBAABCCCWWKKWCCBBAABBDSSABDKKK.....",
    "..KKDDWWWDBBAACCWWWWWKKWWWWCCAABBDSSSDDKK.....",
    "..KKDBWWWDBAACWWWWWWWWWWWWWWWCAABDSSSBDKK.....",
    ".KKKDCWWDBACCWWWWWWWWWWWWWWWSKKCABDSSSDKKK....",
    ".KKDBWWDDBABWWWDDDWWWWWWWWWSKKKBABDDSSBDKKKK..",
    ".KKDBWWDBACWWWWDSDDWWWWWWWSKKKWWCABDSSBDKKKKK.",
    "KKKDCWWDBCCWWWWDDSDDWWWWWSKKKWWWCCBDSSBDBBBKKK",
    "KKDDCWWDBCWWWWWWDDSDDWWWKKKKWWWWWCBDSSSDDCCBKK",
    "KKDBCWDBACWWWWWWWDDSDDWKKKKWWWWWWCABDSSBDCCBKK",
    "KKDBCCDBCWWWWWWWWWDDDDKKKWWWWWWWWWCBDSSBDSSBKK",
    "KKDBCCDBCKKKKWWWWWWDDKKKWWWWWWWKKKKBDSSBDDDDKK",
    "KKDBACDBCKKKKWWWWWWWDKKWWWWWWWWKKKKBDSSBDSSBKK",
    "KKDBBCDBCWWWWWWWWWWWWWWWWWWWWWWWWWCBDSSBDSSBKK",
    "KKDDBCCDCWWWWWWWWWWWWWWWWWWWWWWWWWCDSSBDDSSBKK",
    "KKKDBACDBCWWWWWWWWWWWWWWWWWWWWWWWCBDSSBDBBBKKK",
    ".KKDBACDBCWWWWWWWWWWWWWWWWWWWWWBWCBDSABDKKKKK.",
    ".KKDBBADDCCBWWWWWWWWWWWWWWWWWWWBCCDDWWBDKKKK..",
    ".KKKDBSCDBCWWWWWWWWWWWWWWWWWWWWWCBDWWWDKKK....",
    "..KKDBBACDBCWWWWWWWWWWWWWWWWWWWCBDWWWBDKK.....",
    "..KKDDBSADBCCWWWWWWWWWWWWWWWWWCCBDWWBDDKK.....",
    "..KKKDBBSADBBCWBBWWWWKKWWWBBWCBBDWWWBDKKK.....",
    "...KKKDBBSADBBCCWWWWWKKWWWWCCBBDWWWBDKKK......",
    "....KKDDBBSADDBBCCCWWKKWCCCBBDDSWWBDDKK.......",
    "....KKKDDBBSSADDBBBCCKKCBBBDDSSSBBDDKKK.......",
    ".....KKKDDBBBSSADDDBBBBBDDDSSSBBBDDKKK........",
    "......KKKDDBBBBSSSSDDDDDSSSSBBBBDDKKK.........",
    ".......KKBSDDBBBBBBSSSSSBBBBBBDDSBKK..........",
    ".......KKBSCCDDBBBBBBBBBBBBBDDAASBKK..........",
    ".......KKKSCCCSDDDDBBBBBDDDDSAAASKKK..........",
    "........KKSSSSSHHJJDDDDDJJHHSSSSSKK...........",
    "........KKKKBBBHHJJJJJJJJJHHBBBKKKK...........",
    ".........KKKDjHTHJJJjjjJJJHTHjDKKK............",
    "..........KKDjHTOOOJjjjHHHHTHjDKK.............",
    "..........KKDjHTOOOJjjjHHHHTHjDKK.............",
    "..........KKKjHJOOOJJJHHHHHHHjKKK.............",
    "...........KKjHHHHHHHHHHHHHHHjKK..............",
    "...........KKKKDDDDDDDDDDDDDKKKK..............",
    "............KKKKKKKKKKKKKKKKKKK...............",
    "..............KKKKKKKKKKKKKKK................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 9, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 120;
    paint(watch);
    const angle = Math.floor(t / 2) * Math.PI / 30;
    const x = Math.sin(angle), y = -Math.cos(angle);
    stroke(18 - Math.round(3 * x), 26 - Math.round(3 * y), 18 + Math.round(11 * x), 26 + Math.round(11 * y), 1, "E");
    disk(18, 26, 2, "M");
    disk(18, 26, 1, "R");
    dot(17, 25, "W");
    return canvas;
  };
})();
return wristwatch_16bit;
},
function(){
const kettle_16bit = (() => {
  // やかん　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2a2637", B: "#474459", S: "#727891",
    A: "#9fb1d0", C: "#dee8fd", W: "#fffef9"
  };

  const handle = { x: -2, y: -1, rows: [
    "..................KKKKKKKKKKKK.................",
    "................KKKKKKKKKKKKKKKK...............",
    "..............KKKKKDDDDDDDDDDKKKKK.............",
    "............KKKKKDDDDBBBBBBBBDDKKKKK...........",
    "...........KKKKDDDBBBBBSSSSSBBBDDKKKKK.........",
    "..........KKKDDDBSSACCCCCCSSSSBBBDDKKKK........",
    ".........KKKDDDBSAAAASSSSSSSSSSSBBBDDKKK.......",
    ".........KKDDDBAAAAABBBBBBBBBBBBBBBBBDKKK......",
    "........KKKDBSAAAABBBDDDDBBBBBBBBBBSSBDKKK.....",
    ".......KKKDBSSAABBBDDDDDDDDDDDBBBBBSSSDDKK.....",
    "......KKKDBSSSSBBDDDDDDDDDDDDDDBBBBBSSBDKKK....",
    "......KKDDSSSSBDDDDKKKKKKKKKKKDDDBBBSSSBDKKK...",
    ".....KKKDBSSSBDDDDK...........KDDDBBBSSBDDKK...",
    ".....KKDDBSSBBDDKK..............KDDBBSSSBDKK...",
    ".....KKDBSSSBDDK.................KDBBBSSBDKK...",
    ".....KKDBSSBDDD..................KDDBBBBBDKK...",
    "....KKKBBSSBDDK...................KDDBBBBDKKK..",
    "....KKDBBSBBDD....................KDDBBBBDDKK..",
    "....KKDBSSBBDD.....................KDBBBBDDKK..",
    "....KKDBSBBBD......................KDBBBBBDKK..",
    "....KKDBBBBDD.....................KKDBAAAAAKK..",
    "....KKKSSSSSSK....................KKKDAAAAAKK..",
    ".....KKCCCSSSDKK...................KKDAAAAAKK..",
    ".....KKCCCSSSDKK...................KKDAAAAAKKK.",
    "....KKKCCCSSSDKKK..................KKDAAAAADKK.",
    "...KKKDCCCSSSDDKK..................KKDAAAAADKK.",
    "..KKKDDSSSSSSDDKK..................KKDDDDDDDKK.",
    ".KKKDDDDDDDDDDKKK..................KKKDDDDDDKKK",
    ".KKDDDDDDDDDDKKK....................KKDDDDDDDKK",
    ".KKDDDDDDDDDDKK.....................KKDDDDDDDKK",
    "KKKDDDDDDDDDKKK.....................KKDDDDKKKKK",
    "KKDDDDDDDDDKKK......................KKKKKKKKKK.",
    "KKDDDDDDDDKKK........................KKKKKK....",
    "KKKKKKKKKKKK...................................",
    ".KKKKKKKKKK...................................."
  ] };

  const pot = { x: -2, y: 15, rows: [
    "..............................................KKKKKKK....",
    "............................................KKKKKKKKKKK..",
    "...........................................KKKKAAAAAKKKK.",
    "..........................................KKKAADDDDDAAKKK",
    "..........................................KKADDDDDDDDDAKK",
    "..................KKKKKKKKKKK.............KKBAADDDDDAABKK",
    "..............KKKKKKKKKKKKKKKKKKK.........KKKBBAAAAABBKKK",
    ".....KKKKK.KKKKKKKKKKKKKKKKKKKKKKKK.......KKKBBBBBBBBBKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....KKKBBCCBBBCSBKK.",
    "...KKKAAAKKKBKKKKKKKKKKKKKKKKKKKKKKKK....KKBBSCCWWCSBBKK.",
    "..KKKCCCAAKBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBSCCWWWCSBKKK.",
    ".KKKCWWCCAADDKKKKKKKKKKKKKKKKKKKKKDDKKKKKKBSSCCWWCSSBKK..",
    ".KKDACCCAAADDDDKKKKKKKKKKKKKKKKKDDDSBBKKBBBSCCWWWCSSBKK..",
    ".KKDAAAAAAADCDDDDDDKKKKKKKKKDDDDDDASSSBBBBSCCCWWCSSBBKK..",
    ".KKDDAAAAADDWWWDDDDDDDDDDDDDDDDDCCAASSSBSCCCCCCCCSSBBKK..",
    ".KKKDDAAADDWWWWWWAAADDDDDDDSSSSSSCCAAASSBCCCCCCCSSBBKKK..",
    "..KKKDDDDDWWWWWWCCAAAAAAAAAASSSSSSCAAAASBBCCCCCSSSBBKK...",
    "..KKKBDDDWWWWWWWCCAAAAAAAAAACSSSSSSSAAASSBCCCCSSSBBKKK...",
    "..KKBSCCWWWWWWWCCCAAAAAAAAAAASSSSSSSSAAASBBCCSSSBBBKK....",
    ".KKKBSCCWWWWWWWCCCAAAAAAAAAAACSSSSSSSSAASSBSSSSBBBKKK....",
    ".KKBSACCWWWWWWCCCCCAAAAAAAAACCSSSSSSSSAAASBBSSSBBKKK.....",
    "KKKBSACCWWWWWWCCCCCAAAAAAAAACCCSSSSSSSAAASSBSSBBBKK......",
    "KKBSACCWWWWWWCCCCCAAAAAAAAACCCCSSSSSSAAAASSBBBBBKKK......",
    "KKBSACCWWWWCCCCCCAAAAAAAAAACCCSSSSSSSAAAACCSBBBKKK.......",
    "KKBSACCWWCCCCCCCAAAAAAAAAACCCCSSSSSSSAACCCCSBKKKK........",
    "KKBSAWWWCCCCCCCAAAAAACCCCCCCCCSSSSSAAACCCCSSBKKK.........",
    "KKBSSWWWWWCCCCCCCCCCCCCCCCCCCSSSSAAAACCCSSSSBKK..........",
    "KKKBSAAWWWCCCCCCCCCCCCCCCCAAASSAAAACCCCASSSSBKK..........",
    ".KKBSAAAAACCCCCCCAAAAAAAAAAAAAAAAACCCCAASSSBKKK..........",
    ".KKBSAAAAACCCCCCCCAAAAAAAAAAAAAAAACCAAASSSSBKK...........",
    ".KKBSSAAAAAAACCCCCCCCAAAAAAAAAAAAAAAAASSSSSBKK...........",
    ".KKBBSSAAAAAAAAAACCCCAAAAAAAAAAAAAAAASSSSSBBKK...........",
    ".KKKBBSBBAAACCCCCCCCCCCCCCCCCCCCAAASSSSSSBBKKK...........",
    "..KKKBBSSBBBAAAAAAAAAAAAAAAAAAAAAASSSSSSBBKKK............",
    "...KKKBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.............",
    "....KKKBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKK..............",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK................."
  ] };

  const lid = { x: 6, y: 13, rows: [
    "............KKKKKKK............",
    "...........KDDDDDDDK...........",
    "..........KDAAAASSSDK..........",
    ".........KKBBBBBBBBDKK.........",
    ".........KKDBBBBBBDDKK.........",
    "..........KKDDDDDDDKK..........",
    ".....KKKKKKCKKKKKKKCKKKKKK.....",
    "...KKACCCCCCBBBBBBBCCCCCCAKK...",
    "..KACCWWWWWWBBBBBBBCCCCCCCCAK..",
    ".KACCCWWWWWWWWWCCCCCCCCCCSSSAK.",
    "KAAACCCCCCCCCCCCCCCCCSSSSCCAAAK",
    "KBAAAACCCCCCCCCCCCSSSCCCCAAAABK",
    ".KBAAAAAAAACCCCCCCCCAAAAAAAABK.",
    "..KBBAAAAAAAAAAAAAAAAAAAAABBK..",
    "...KKBBBBBBAAAAAAAAABBBBBBKK...",
    ".....KKKKKKBBBBBBBBBKKKKKK.....",
    "...........KKKKKKKKK..........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(handle);
    paint(pot);
    const tap = pulse(t, 7, 10, 11, 15) + .8 * pulse(t, 15, 18, 19, 23);
    paint(lid, 0, -Math.round(3 * tap));
    return canvas;
  };
})();
return kettle_16bit;
},
function(){
const toaster_16bit = (() => {
  // トースター　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef5", R: "#f43c49",
    I: "#edb47c", F: "#ffebbc", w: "#bb7251"
  };

  const body = { x: -2, y: -2, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".........KKKKKBBBBBBBBBBBBBBBBBBBBBBBBKKKKK.......",
    ".......KKKKKFFFFFFFFFFFFFFFFFFFFFFFFIIBBKKKKK.....",
    "......KKKKBFFFFWWWWWWWWWWWWWWWFFFFFFFFIBBBKKKK....",
    ".....KKKBBFFFBBBBBBBBBBBBBBBBBBBBBBBBBFIIBBBKKK...",
    "....KKKBwIFFBDSSSSSSSSSSSSSSSSSSSSSSSDBFIIwBBKK...",
    "....KKBwIFFBBDDDDDDDDDDDDDDDDDDDDDDDDDBBFFIwBKKK..",
    "...KKKBFFFFBBBBBBBBBBBBBBBBBBBBBBBBBBBBFFFFIBBKK..",
    "...KKBwFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIwBKKK.",
    "..KKKwIFFFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBFFFFIIBBKK.",
    "..KKwIFFFBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBFFFIIwBKKK",
    ".KKKIFFFBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBFFIIwBBKK",
    ".KKwIIFBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBIIIIwBKK",
    "KKKwFIIFBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBIIIBBBBKK",
    "KKBwFFIIIWWWWWWWWWWWWWWWWWWWWWWWWWWIIIIIIIIIBDDDKK",
    "KKBwFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIBDDDKK",
    "KKBwFFFWWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIBDDDKK",
    "KKBwFFFWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIBDDDKK",
    "KKBwFFFWWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIBDDDKK",
    "KKBwFFFWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIBDDDKK",
    "KKBwFFFWWWWFFFFFFFFFFFFFFFFFFFFFSSSFFFFFFFIIBDDDKK",
    "KKBwIFFWWWWFFFFFFFFFFFFFFFFFFAAAAAAASFFFFFIIBDDDKK",
    "KKBwIFFWWWFFFFFFFFFFFFFFFFFFFACWWCCDDSFFFFIIBDDDKK",
    "KKBwIFFWWWFFFFFFFFFFFFFFFFFFAACWWCDDDSFFFFIIBDDDKK",
    "KKBwIFFWWWFFFFFFFFFFFFFFFFFFAACCCCDDASBFFFIIBDDDKK",
    "KKBwIFFWWWFFFFFFFFFFFFFFFFFFAAAAADDDASBFFFIIBDDDKK",
    "KKBwIFFWWWFFFFFFFFFFFFFFFFFFBAAAADDASSBFFFIIBDDDKK",
    "KKBwIFFFWWFFFFBBBBBBBBBFFFFFFAAAAAAASBFFFFIIBDDDKK",
    "KKBwIFFFFFFFFBSSSSSSSSBBFFFFFBBBSSSBBBFFFFIIBDDDKK",
    "KKBwIIFFFFFFFFBBBBBBBBBFFFFFFFBBBBBBBFFFFFIIBDDDKK",
    "KKBwwIIFFFFFFFFFFFFFFFFFFFFFFFFFBBBFFFFFFIIIBBBBKK",
    "KKBSwwIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIwBBBBKK",
    "KKBSSwwIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIwwwwSBKK",
    "KKBBSSwwIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIwwwwSBBKK",
    "KKKBBSSwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwSBBKKK",
    ".KKKBBAACCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSBKKK.",
    "..KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKK..",
    "...KKKBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBKKK..",
    "....KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKDBBBBBBBBDDKKKKKKKKKKKKKKKKDBBBBBBBBDDKK....",
    "....KKKDDDDDDDDDKKKKKKKKKKKKKKKKKKDDDDDDDDDKKK....",
    ".....KKKDDDDDDDKKK..............KKKDDDDDDDKKK.....",
    "......KKKKKKKKKKK................KKKKKKKKKKK......",
    ".......KKKKKKKKK..................KKKKKKKKK......."
  ] };

  const knob = { x: 42, y: 11, rows: [
    ".......KKK...",
    "......KBBBK..",
    ".KKKKKBCCCBK.",
    "KDDDDDWWWWBDK",
    "KDSSSDSSSSBDK",
    "KDSSSDSSSSBDK",
    "KDDDDDBSSBBDK",
    "KDDDDDDBBBDK.",
    ".KKKKKKDDDK..",
    ".......KKK..."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const push = pulse(t, 4, 13, 36, 40);
    const rebound = pulse(t, 40, 42, 43, 47);
    paint(body);
    paint(knob, 0, Math.round(12 * push - 2 * rebound));
    if (push > .94) span(12, 27, 8, "R");
    return canvas;
  };
})();
return toaster_16bit;
},
function(){
const microwave_16bit = (() => {
  // 電子レンジ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#252335", B: "#363950", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", M: "#7e1933",
    R: "#f43c49", H: "#733828", J: "#975124", O: "#bf6822",
    T: "#e88c29", G: "#ffbf2f", I: "#ffbd4b", F: "#ffec9d",
    Q: "#0e454a", Z: "#007a77", X: "#39e59e", a: "#242b46"
  };

  const oven = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    ".KKKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBWWWWWWWWWWABKKK.",
    "KKKBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBWWWWWWWWWWWABKKK",
    "KKBACCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCBBWWWWWWWWCCCCABKK",
    "KKBACBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBCBBWWaaaaaaaaCCABKK",
    "KKBABBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBWaQQQQQQQQaCABKK",
    "KKBABDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDSDBBBWaQQQQQQQQaCABKK",
    "KKBABDDDKDDDDDDDDDDDDDDDDDDDDDDDKDDSASBBBWaQXXXXXXQaCABKK",
    "KKBABDDKDBBBBSSBBBBBBBBBBBBBBBBBDKSWWASBBWaQXXXXXXQaCABKK",
    "KKBABDDKDBaaSSSBBBBaDDDDDDDDaaaBDKSWWASBBWaQQQQQQQQaCABKK",
    "KKBABDDKDBBSSSBBBBaDDDDDDDDaaaaBDKSWWASBBWWaaaaaaaaCCABKK",
    "KKBABDDKDBSSSBBBBaDDDDDDDDaaaaBBDKSWWASBBWWWWWWWWCCCCABKK",
    "KKBABDDKDBSSBBBBaDDDDDDDDaaaaBaBDKSWWASBBWWWWWWWWCCCCABKK",
    "KKBABDDKDBBBBBBBDDDDDDDDaaaaBaaBDKSWWASBBWWBSBWWWBSBCABKK",
    "KKBABDDKDBBBBBBDDDDDDDDaaaaBaaaBDKSWWASBBWBCCCBWBCCCBABKK",
    "KKBABDDKDBBBBBDDDDDDDDaaaaBaaaaBDKSWWASBBWBBSBBWBBSBBABKK",
    "KKBABDDKDBBBBDDDDDDDDaaaaBaaaaaBDKSWWASBBWWBBBWWWBBBCABKK",
    "KKBABDDKDBBBDDDDDDDDDDDDDaaaaaaBDKSWWASBBWWWWWWWWCCCCABKK",
    "KKBABDDKDBaDDDDDDDDDDDDDDDDDDDaBDKSWWASBBWWBSBWWWBSBCABKK",
    "KKBABDDKDBDDDDDDDDDDDDDDDDDDDDDBDKSWWASBBWBCCCBWBCCCBABKK",
    "KKBABDDKDBBDDDDDDDDDDDDDDDDDDDBBDKSWWASBBWBBSBBWBBSBBABKK",
    "KKBABDDKDBBBBBBBDDDDDDDDDBBBBBBBDKSWWASBBWWBBBWWWBBBCABKK",
    "KKBABDDKDBBBBBBBBBBBBBBBBBBBBBBBDKSWWASBBWWWWWWWWCCCCABKK",
    "KKBABDDKDDDDDDDDBBBBBBBBBDDDDDDDDKSAAASBBWWWWWWWWCCCCABKK",
    "KKBABDDDKDDDDDDDDDDDDDDDDDDDDDDDKDDSASBBBWWXXXXXWRRRCABKK",
    "KKBABDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDDSDBBBWZXXXXXZRRRMABKK",
    "KKBABDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBWZZZZZZZMMMMABKK",
    "KKBABBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBWWZZZZZWCMMCABKK",
    "KKBAABBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBCBBWWWWWWWWCCCCABKK",
    "KKBAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCBBWWWWWWWWCCCCABKK",
    "KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBAAAAAAAAAAAABKKK",
    ".KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAAAAAAAAAAABKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKKK...",
    "....KKDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDDKK....",
    "....KKKKKKKKKKKKK.......................KKKKKKKKKKKKK....",
    ".....KKKKKKKKKKK.........................KKKKKKKKKKK....."
  ] };

  const warm = { x: 7, y: 7, rows: [
    "...................................GGGGGG",
    "HHHHHHHHHHHHHHHHHHHHHHH............GGGGGG",
    "HGJJJJJIJJJJJJJJJJJJJGH..................",
    "HGFFFFIIIIIIIIIIIIITOGH..................",
    "HGOTIIIIIIIIIIIIIIITOGH..................",
    "HGOTITTITTTTTTTTTTTTOGH..................",
    "HGOITTITTTTTTTTTTTTTOGH..................",
    "HGOTTITTTTTTTTTTTTTTOGH..................",
    "HGOTITTTIIIIIIITTTTTOGH..................",
    "HGOIIIIIFFFFFFFIIIIIOGH..................",
    "HJIIFFFFFFFFFFFFFFFIIJH..................",
    "HIIFFFFFFFFFFFFFFFFFIIH..................",
    "HOIIFFFFFFFFFFFFFFFIIOH..................",
    "HHOIIIIIFFFFFFFIIIIIOHH..................",
    "HHHOOOOOIIIIIIIOOOOOHHH..................",
    "...HHHHHOOOOOOOHHHHH.....................",
    ".......HHHHHHHHH........................."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(oven);
    if (t >= 7 && t < 53) {
      paint(warm);
      const a = (t - 7) * Math.PI / 15;
      const x = Math.round(6 * Math.cos(a)), y = Math.round(2 * Math.sin(a));
      span(16 + x, 18 + y, 5, "W");
      span(16 - x, 18 - y, 5, "O");
      dot(18 - x, 18 - y, "T");
    }
    return canvas;
  };
})();
return microwave_16bit;
},
function(){
const ricecooker_16bit = (() => {
  // 炊飯器　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#343045", B: "#4a516e", S: "#7d88ab",
    A: "#a5b9d5", C: "#dfecf8", W: "#fffef9", R: "#f43c49",
    P: "#ff8980", Q: "#334440", Z: "#569171", X: "#a4d78d"
  };

  const cooker = { x: -2, y: 5, rows: [
    ".....................KKKKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKKKKKKSSSSSSSSSKKKKKKKKKKK...........",
    ".........KKKKKKSSSSSSSKKKKKKKKKSSSSSSSKKKKKK.........",
    ".......KKKKKSSSSKKKKKKKKKKKKKKKKKKKKKSSSSKKKKK.......",
    ".....KKKKKSSSKKKKKKKKKKKKKKKKKKKKKKKKKKKSSSKKKKK.....",
    "....KKKKSSDKKKKKKKKAAKKKKKKKKKKKKKKKKKKKKKDSSKKKK....",
    "...KKKSSSDKKKKKAAAAKKKKKKKKKKKKKKKKKKKKKKKKDSSSKKK...",
    "..KKKSSDDKKKKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSKKK..",
    ".KKKSSDDKKKKSKKKKKKKKKDDDDDDDDDKKKKKKKKKKKKKKDDSSKKK.",
    ".KKBSSDKKKKSKKKKDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKDSSBKK.",
    "KKKSSDDKKKSKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKDDSSKKK",
    "KKBSSDDKKSKDDDDDDDDDDDBBBBBBBBBDDDDDDDDDDDKKKKDDSSBKK",
    "KKBSSDDDKKKDDDDDDBBBBBBBBBBBBBBBBBBBDDDDDDKKKDDDSSBKK",
    "KKBBSSDDDKDDDDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDKDDDSSBBKK",
    "KKBBSSDDDDKDDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDKDDDDSSBBKK",
    "KKBBBSSDDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDSSBBBKK",
    "KKBSBBSSSDDDDDDDDBBBBBBBBBBBBBBBBBBBDDDDDDDDSSSBBSBKK",
    "KKBSABBBSSDDDDDDDDDDDDBBBBBBBBBDDDDDDDDDDDDSSBBBASBKK",
    "KKBSACCBBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSBBBCAASBKK",
    "KKBSACCWWBBBSSSSDDBSSSSSSSSSSSSSSSBDDSSSSBBBACCAASBKK",
    "KKBSACCWWWWBBBBSSBSACCCCCCCCCCCCCASBSSBBBBCAACCAASBKK",
    "KKKBSACWWWWWWWWBBSACCCQQQQQQQQQCCCASBBWWWWCAACCAASBKK",
    ".KKBSACWWWWWWWWBSACCCQZXXXXXXXZQCCCASBWWWWCAACAAASBKK",
    ".KKBSACWCCWWWWBSACCCCQZXXXXXXXZQCCCCASBWWWCAACAAASBKK",
    ".KKBSACWCCCCWWBSACCCCQZZZZZZZZZQCCCCASBWWWCAACAAASBKK",
    ".KKBSACWWCCCCWBSACCCCCQQQQQQQQQCCCCCASBWWWCAACAAASBKK",
    ".KKBSACCWWWCCCBSAACCCCCCCCCCCCCPPPRAASBWWWCAACAAASBKK",
    ".KKBSACCCWWWCCBBSAACCSSSSCSSSSCPPPRASBBWWWCCCCAASSBKK",
    ".KKBSSACCWWWWCCBBSAACSSSSCSSSSCRRRRSBBWWWWCCCCASSBBKK",
    ".KKBSSACCCWWWWWCBBSAAAAAAAAAAAAAAASBBWWWWCCCCAASSBKKK",
    ".KKBBSSACCCCWWWWWBBSSSSSSSSSSSSSSSBBWWWWCCCCAASSBBKK.",
    ".KKKBBSAACCCCCWWWWBBBBBBBBBBBBBBBBBWWWCCCCAAASSBBKKK.",
    "..KKKBSSAAACCCCCWWWWWWWWWWWWWWWWWWWWWCCCCAAASSSBKKK..",
    "...KKBBSSSAAACCCCCWWWWWWWWWWCCCCCCCCCCCAAASSSSBBKK...",
    "...KKKBBSSSSAAACCCCCCCCCCCCCCCCCCCCCAAAASSSSSBBKKK...",
    "....KKKBBBSSSSAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBKKK....",
    ".....KKKKBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBKKKK.....",
    "......KKKDDBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDKKK......",
    ".......KKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKK.......",
    ".......KKKDDDDDDDDKKKKKKKKKKKKKKKKKDDDDDDDDKKK.......",
    "........KKKDDDDDDKKKKKKKKKKKKKKKKKKKDDDDDDKKK........",
    ".........KKKKKKKKKK...............KKKKKKKKKK.........",
    "..........KKKKKKKK.................KKKKKKKK.........."
  ] };

  const lid = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK.....................",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKKKKCCCCCCCCCKKKKKKKKKK............",
    "..........KKKKKKCCCCCWWWWWWWWWCCCCCCCKKKKKK..........",
    "........KKKKKCCWWWWWWWWWWWWWWWWWWWWWCCCCKKKKK........",
    "......KKKKKCWWWWWWWWWCCWCCCCCWWWWWWWWWWCCCKKKKK......",
    ".....KKKKCWWWWWWWWCCCCCCWWWWWCCCWWWWWWWWWCCCKKKK.....",
    "....KKKCWWWWWWWCCCCCCWWWWWWWWWWWCWWWWWWWWWWCCCKKK....",
    "...KKKCWWWWWWCCCCCCCWWWSSSSSSSWWWCWWWWWWWWWWCCCKKK...",
    "...KKCWWWWWWCCCCCCCWWWDBBBBBDDDWWWCWWWWWWWWWWCCCKK...",
    "..KKKWWWWWWCCCCCCACWWSDDDDDDDDDSWWCAWWWWWWWWWWCCKKK..",
    "..KKCWWWWWWCCCCCWACWWWSSSSSSSSSWWWCAWWWWWWWWWWCCCKK..",
    ".KKKWWWWWWCCCCCWWAACWWWSSSSSSSWWWCAAWWWWWWWWWWWCCKKK.",
    ".KKCWWWWWCCCCCCWWWAACWWWWWWWWWWWCAAWWWWWWWWWWWWCCCKK.",
    "KKKCWWWWCCCCCCWWWWWAACCCWWWWWCCCAAWWWWWWWWWWWWWCCCKKK",
    "KKACCWWWWCCCCWWWWWWWWAAACCCCCAAAWWWWWWWWWWWWWWCCCCAKK",
    "KKAACWWWWWWCWWWWWWWWWWWWAAAAAWWWWWWWWCCCCWWWWWCCCAAKK",
    "KKAACCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWWWCCCCAAKK",
    "KKBAACCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWWWWWCCCCAABKK",
    "KKBAACCCWWWWWWWWWWWWWWWWWWWWWCCCCWWWWWWWWWWCCCCCAABKK",
    "KKKBAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAABKKK",
    ".KKBAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK.",
    ".KKKBAAAAWWWWWCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKKK.",
    "..KKKBBAAAAWWWWWCCCCCWWWWWWWWWCCCCCCCCCCCCAAAABBKKK..",
    "...KKKBBAAAAAWWWWWCCCACCCCCCCCCACCCCCCCCAAAAABBKKK...",
    "....KKKKBBAAAAAWWWCCAACCCCCCCCCAACCCCAAAAAABBKKKK....",
    ".....KKKKKBBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBBKKKKK.....",
    ".......KKKKKBBBBAAAAAAAAAAAAAAAAAAAAABBBBKKKKK.......",
    ".........KKKKKKKBBBBBSSSSSSSSSSSBBBBBKKKKKKK.........",
    "...........KKKKKKKKKKKBBBBBBBBBKKKKKKKKKKK...........",
    "...............KKKKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKKK....................."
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
    paint(cooker);
    const open = pulse(t, 6, 23, 33, 53);
    stretch(lid, 24, 6, 1, 1 - .32 * open, 0, -2 - Math.round(5 * open));
    return canvas;
  };
})();
return ricecooker_16bit;
},
function(){
const electricfan_16bit = (() => {
  // 扇風機　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#5681ab", A: "#9dbdd8",
    C: "#cdeafa", W: "#fffef9", R: "#f43c49", b: "#1358a4",
    c: "#158de4", d: "#49d4ff", n: "#9ff8ff"
  };

  const fan = { x: -2, y: -2, rows: [
    "...................KKKKKKK...................",
    "...............KKKKKKKKKKKKKKK...............",
    "............KKKKKKKKBBBBBKKKKKKKK............",
    "...........KKKKKBBBBAAAAABBBBKKKKK...........",
    ".........KKKKBBBAAAACCCCCAAAABBBKKKK.........",
    "........KKKKBBAACCCCWWWWWCCCCAABBKKKK........",
    ".......KKKBBAACCWWWWWWWWWWWWWCCAABBKKK.......",
    "......KKKBAACCWWWWWWWWWWWWWWWWWCCAABKKK......",
    ".....KKKBAACWWWWWWWWAAAAAWWWWWWWWCAABKKK.....",
    "....KKKBAACWWWWWWAAAWWWWWAAAWWWWWWCAABKKK....",
    "....KKBAACWWWWWAAWWWWWWWWWWWAAWWWWWCAABKK....",
    "...KKKBACWWWWAAWWWWWWWWWWWWWWWAAWWWWCABKKK...",
    "..KKKBACWWWWAAWWWWWWCCCCCWWWWWWAAWWWWCABKKK..",
    "..KKBAACWWWAAWWWWCCCWWWWWCCCWWWWAAWWWCAABKK..",
    "..KKBACWWWWAWWWWCCWWWWWWWWWCCWWWWAWWWWCABKK..",
    ".KKKBACWWWAWWWWCWWWWWWWWWWWWWCWWWWAWWWCABKKK.",
    ".KKBACWWWWAWWWCWWWWWWWWWWWWWWWCWWWAWWWWCABKK.",
    ".KKBACWWWAWWWCCWWWWWWWWWWWWWWWCCWWWAWWWCABKK.",
    "KKKBACWWWAWWWCWWWWWWWWWWWWWWWWWCWWWAWWWCABKKK",
    "KKBAACWWWAWWWCWWWWWWWWWWWWWWWWWCWWWAWWWCAABKK",
    "KKBACWWWAWWWCWWWWWWWWWWWWWWWWWWWCWWWAWWWCABKK",
    "KKBACWWWAWWWCWWWWWWWWWWWWWWWWWWWCWWWAWWWCABKK",
    "KKBACWWWAWWWCWWWWWWWWWWWWWWWWWWWCWWWAWWWCABKK",
    "KKBACWWWAWWWCWWWWWWWWWWWWWWWWWWWCWWWAWWWCABKK",
    "KKBACWWWAWWWCWWWWWWWWWWWWWWWWWWWCWWWAWWWCABKK",
    "KKBAACWWWAWWWCWWWWWWWWWWWWWWWWWCWWWAWWWCAABKK",
    "KKKBACWWWAWWWCWWWWWWWWWWWWWWWWWCWWWAWWWCABKKK",
    ".KKBACWWWAWWWCCWWWWWWWWWWWWWWWCCWWWAWWWCABKK.",
    ".KKBACWWWWAWWWCWWWWWWWWWWWWWWWCWWWAWWWWCABKK.",
    ".KKKBACWWWAWWWWCWWWWWWWWWWWWWCWWWWAWWWCABKKK.",
    "..KKBACWWWWAWWWWCCWWWWWWWWWCCWWWWAWWWWCABKK..",
    "..KKBAACWWWAAWWWWCCCWWWWWCCCWWWWAAWWWCAABKK..",
    "..KKKBACWWWWAAWWWWWWCCCCCWWWWWWAAWWWWCABKKK..",
    "...KKKBACWWWWAAWWWWWWWWWWWWWWWAAWWWWCABKKK...",
    "....KKBAACWWWWWAAWWWWWWWWWWWAAWWWWWCAABKK....",
    "....KKKBAACWWWWWWAAAWWWWWAAAWWWWWWCAABKKK....",
    ".....KKKBAACWWWWWWWWAAAAAWWWWWWWWCAABKKK.....",
    "......KKKBAACCWWWWWWWWWWWWWWWWWCCAABKKK......",
    ".......KKKBBAACCWWWWWWWWWWWWWCCAABBKKK.......",
    "........KKKKBBAACCCCWWWWWCCCCAABBKKKK........",
    ".........KKKKBBBAAAACCCCCAAAABBBKKKK.........",
    "...........KKKKKBBBBAAAAABBBBKKKKK...........",
    "............KKKKKBSCBBBBBSSBKKKKK............",
    "...............KKBSCCCAAASSBKK...............",
    "...........KKKKKKBSCCCAAASSBKKKKKK...........",
    "........KKKKKKKKKBSCCCAAASSBKKKKKKKKK........",
    ".......KKKKKAAAAWBSCCCAAASSBAAAAAKKKKK.......",
    "......KKKAWWWWWWWBSCCCAAASSBWWWCCCAAKKK......",
    ".....KKKAWWWWWWWWBSCCCAAASSBWWWWCCCCAKKK.....",
    "....KKKACCWWWWWWWWWWWWWWWWWWWWWCCCCCCAKKK....",
    "....KKSSACCCCCCBBBBWWccccCCRRRRCCCCCASSKK....",
    "....KKBSSAACCCCBBBBCCccccCCRRRRCCCAASSBKK....",
    "....KKKBSSSSAAAAACCCCCCCCCCCAAAAASSSSBKKK....",
    ".....KKKBBBSSSSSSSAAAAAAAAASSSSSSSBBBKKK.....",
    "......KKKKKBBBBBBSSSSSSSSSSSBBBBBBKKKKK......",
    ".......KKKKKKKKKKBBBBBBBBBBBKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKKKKKK................"
  ] };

  const vanes = { x: 4, y: 4, rows: [
    "...............bbbb.............",
    "............bbbbccccbb..........",
    "...........bbccddddddcbb........",
    ".........bbbcnnnndddddccb.......",
    "........bbcdnnnnddddddccb.......",
    "........bccdnnddddddccccbb......",
    "........bccndddddccccccbb.......",
    "........bcddddddccccccbb........",
    "........bcdddddccccccb..........",
    "........bccdddccccccb...........",
    "........bbcddcccccccb...........",
    ".........bccdccccccb............",
    ".........bbcddcccccb..bbbb......",
    "..........bccdcccccccccccccb....",
    "..bb.......bcccccccccccccccccb..",
    ".bbccbb....bcbbbbcccdddddddcccb.",
    ".ccccccbbbbbbbbbbbccccddddddccb.",
    "bcccccccccccccccbbcccccddddndcb.",
    "bccdccccccccccccccbcccccdddnndcb",
    ".bcddcccccccccccccccccccdddnndcb",
    ".bddddcccccccccdccbbccccdddnnncb",
    ".bcdddddddccccdccc.bcccccddnndcb",
    "..cddddddddddddccb.bbccccddnddb.",
    "..bcdnndddddddccb...bccccddddcb.",
    "...bddnnndddddcbb...bccccddddb..",
    "....cdnnnnnddccb....bbccddddcb..",
    "....bccddddcccbb.....bccdddcb...",
    ".....bbccccccbb......bcccccb....",
    ".......bbccbb........bccccb.....",
    ".........bb..........bbccb......"
  ] };

  const grille = { x: 2, y: 2, rows: [
    "...............SSSSSSS...............",
    "............SSS...A...SSS............",
    "..........SS......A......SS..........",
    "........SS........A........SS........",
    ".......S..A.......A.......A..S.......",
    "......S...A.....AAAAA.....A...S......",
    ".....S.....A.AAA..A..AAA.A.....S.....",
    "....S......AA.....A.....AA......S....",
    "...S......A.A.....A.....A.A......S...",
    "...S.....A...A....A....A...A.....S...",
    "..SA....A....A....A....A....A..AA.S..",
    "..S.AA.A......A...A...A......AA...S..",
    ".S....AA......A.SSSSS.A.....AA.....S.",
    ".S....A.AA....ACCCAAAS....AA..A....S.",
    ".S....A...AA.ACCCCCAAAS.AA....A....S.",
    "S.....A.....ACCWWnnnAASS......A.....S",
    "S....A......AACWnnnnnAAS.......A....S",
    "S....A......AAAcnnnnncASB......A....S",
    "SAAAAAAAAAAAAAAcnnnnncASBAAAAAAAAAAAS",
    "S....A......BAAccnnnccSSB......A....S",
    "S....A.......AAAcccccASB.......A....S",
    "S.....A.....ABAAAcccASBBA.....A.....S",
    ".S....A...AA..BBSSSSSBB..AA...A....S.",
    ".S....A.AA.....BBBBBBB.....AA.A....S.",
    ".S....AA.......A.BBB..A......AA....S.",
    "..S.AA.A......A...A...A......A.AA.S..",
    "..SA....A.....A...A....A....A....AS..",
    "...S.....A...A....A....A...A.....S...",
    "...S......A..A....A.....A.A......S...",
    "....S......AA.....A.....AA......S....",
    ".....S......AAAA..A..AAA.A.....S.....",
    "......S....A....AAAAA.....A...S......",
    ".......S...A......A.......A..S.......",
    "........SSA.......A........SS........",
    "..........SS......A......SS..........",
    "............SSS...A...SSS............",
    "...............SSSSSSS..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 10, 1, 1);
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
    paint(fan);
    tilt(vanes, 20, 20, t * Math.PI / 18);
    paint(grille);
    return canvas;
  };
})();
return electricfan_16bit;
},
function(){
const airconditioner_16bit = (() => {
  // エアコン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", U: "#44f075",
    L: "#baff73"
  };

  const unit = { x: -2, y: -1, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK...",
    "..KKKACWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKKK..",
    "..KKACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKKK.",
    ".KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAKKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKACSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAKK",
    "KKACSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAKK",
    "KKACSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAKK",
    "KKACSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAKK",
    "KKACSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAKK",
    "KKACSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAKK",
    "KKBCSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCBKK",
    "KKBCSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCBKK",
    "KKBCSWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBBBBBBCCCCBKK",
    "KKBCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBDDDDBCCCCBKK",
    "KKBCCCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCBBBBBBCCCCBKK",
    "KKBACCCWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABKK",
    "KKBAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABKK",
    "KKBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAABKK",
    "KKBSASSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSAABKK",
    "KKBSAAADKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKDAAASBKK",
    "KKBBSAADKKKKKBKKKKKKKKBKKKKKKKKKBKKKKKKKKBKKKKKKKDAAABBKK",
    "KKKBBAADKKKKKBKKKKKKKKBKKKKKKKKKBKKKKKKKKBKKKKKKKDAABBKKK",
    ".KKKBBADKKKKKBKKKKKKKKBKKKKKKKKKBKKKKKKKKBKKKKKKKDAABKKK.",
    "..KKKBADKKKKKBKKKKKKKKBKKKKKKKKKBKKKKKKKKBKKKKKKKDABKKK..",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK...",
    "....KKSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const flap = { x: 3, y: 20, rows: [
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    ".BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAB",
    ".BAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB.",
    ".BAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB.",
    ".BBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB.",
    "..BBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB..",
    "...BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..."
  ] };

  const open = { x: 2, y: -1, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    ".KAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAK.",
    "KBAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABK",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const level = pulse(t, 6, 18, 48, 63);
    paint(unit);
    if (t >= 4 && t <= 64) {
      span(43, 16, 4, "U");
      span(43, 15, 3, "L");
    }
    if (level <= .45) {
      paint(flap, 0, Math.round(4 * level));
    } else {
      const sway = 1.65 * pulse(t, 21, 31, 35, 47);
      const y = 19 + Math.round(7 * level + sway);
      paint(open, 0, y);
    }
    return canvas;
  };
})();
return airconditioner_16bit;
},
function(){
const vacuumcleaner_16bit = (() => {
  // 掃除機　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", M: "#86122b",
    E: "#c21734", R: "#fc3342", P: "#ff8478"
  };

  const body = { x: -2, y: 21, rows: [
    "...........KKKKKKK...............",
    ".........KKKKKKKKKKKKKK..........",
    ".......KKKKKDDDDDKKKKKKKKKKKK....",
    ".....KKKKKDDDMMEEDDDDDKKKKKKKK...",
    "....KKKKDDDEEERRRREMMMBBBBBBKKK..",
    "....KKDDDERRPPRRRRPPEBCCCCAABKKK.",
    "...KKKDMERRPWPRRRRPPDSSSSSSSBDKK.",
    "...KKDMERPWWPRRRRRRPDSSSSSSSBDKK.",
    "..KKKDERPDDDDDRRRRRRDBSSSSSBBDKK.",
    "..KKDMRDDDKKKDDDRRRRRDBBBBBBDKKK.",
    ".KKKDDDKKKBBBKKKDDRRRRDDDDDDDKK..",
    ".KKDDDKBBBBBBBBBKDDRRRRRRRREDKKK.",
    "KKKEDKBBBBSSSBBBBKDRRRRRRREEDDKK.",
    "KKDDKBBBSSAAASSBBBKDRRRRREEEMDKKK",
    "KKDDKBBSSCCCAASSBBKDRRRREDDDDDDKK",
    "KKDDKBBSCWWCCAASBBKDDDDDDDDDDDDKK",
    "KKDKBBSDACCCAAADSBBKDDBBBBBEEMDKK",
    "KKDKBBSDAAAAAAADSBBKDBEEEEEMMDKKK",
    "KKDKBBSDDAAAAADDSBBKDEDDDMMMDDKK.",
    "KKDDKBBSDDAAADDSBBKDDDDDDDMDDKKK.",
    "KKKDKBBSSDDDDDSSBBKDDDDBDDDDDKK..",
    ".KKDKBBBSSDDDSSBBBKDDDBSBDDDKKK..",
    ".KKKDKBBBBSSSBBBBKDDDBSSSBDDKK...",
    "..KKDDKBBBBBBBBBKDDDDDBSBDDDKK...",
    "..KKKDDKKKBBBKKKDDKKDDDBDDDKKK...",
    "...KKKKDDDKKKDDDKKKKKDDDDDKKK....",
    "....KKKKKDDDDDKKKKKKKKDDDKKK.....",
    "......KKKKKKKKKKK...KKKKKKK......",
    "........KKKKKKK......KKKKK......."
  ] };

  const hose = { x: 16, y: -1, rows: [
    "..........KKKKKKKKK........",
    "........KKDDDDDDDDDKK......",
    ".......KDDBBDBBBBBBDDKK....",
    ".....KKDDBSSDSSSSSDSDDDK...",
    "....KDDDBASSDSSSSSDSBBDDK..",
    "...KDDBBDAABDBBBBDSSSBBDK..",
    "...KDBBADABBBBBBBDBSSSDDDK.",
    "..KDBBAAADBDDDDDDDDBSDSBDK.",
    "..KDBAAABBDDKKKKKKDDDSSSDK.",
    ".KDDAAABBDDK......KDDBSSBDK",
    ".KDSDDBBDKK........KDBBBBDK",
    "KDBSSBDDDK.........KDBBBBDK",
    "KDBSSBBBDK.........KDBBBBDK",
    "KDDDDDDBDK.........KDBBBBDK",
    "KDBSSBBDK..........KDBBBBDK",
    "KDBSSBBDK..........KDBBDDDK",
    "KDBSSBBDK..........KDDDDDDK",
    "KDBBBBDDK..........KDDDKKK.",
    "KDBBDDBDDK..........KKK....",
    "KDDBBBBBDK.................",
    ".KDBBBBBDK.................",
    ".KDBBBBBDDK................",
    ".KDDBBDDBDK................",
    "..KDBDBBBDDK...............",
    "..KDDBBBBBDK...............",
    "...KDBBBBBDK...............",
    "...KDBBBBBBDK..............",
    "...KDDBBBBBDK..............",
    "....KDBBBDKK...............",
    "....KDDKKK.................",
    ".....KK...................."
  ] };

  const wand = { x: 34, y: 8, rows: [
    "..KKKKK..............",
    ".KDDDDDK.............",
    ".KDSSDDK.............",
    ".KDSSDDK.............",
    ".KDSSSDK.............",
    ".KDDSSDDK............",
    ".KDDSSDDK............",
    ".KDDSSDDK............",
    ".KDDDDDDK............",
    "..KDDDDDK............",
    "..KDDDDDK............",
    "..KDDDDDK............",
    "..KDDDDDBK...........",
    "...KAACABK...........",
    "...KAACABK...........",
    "....KACABK...........",
    "....KACABK...........",
    "....KAACABK..........",
    "....KAACABK..........",
    "....KBACABK..........",
    ".....KACABK..........",
    ".....KAACABK.........",
    ".....KAACABK.........",
    ".....KBACABK.........",
    "......KACABK.........",
    "......KAACAK.........",
    "......KAACABK........",
    "......KBDDDDDK.......",
    "......KBDDDDDK.......",
    ".......KDDDDDK.......",
    "......KDDDDDDDKK.....",
    "....KKDDBBBBBBDDK....",
    "...KDDBBBBBBBBBBDKK..",
    "..KDBAAAAAAABBBBBBDK.",
    ".KBSSSSSSSSSSSSSSSBDK",
    ".KBSSSSSSSSSSSSSSSBDK",
    ".KRPPPPPPPRRRRRRRRRDK",
    "KDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKK."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const sweep = Math.round(3.5 * Math.sin(t * Math.PI / 27));
    hose.rows.forEach((row, j) => {
      const y = hose.y + j;
      for (let i = 0; i < row.length + sweep; i++) {
        const x = hose.x + i;
        const dx = Math.round(sweep * Math.min(1, Math.max(0, (x - 21) / (15 + sweep))));
        dot(x, y, row[i - dx]);
      }
    });
    paint(body);
    paint(wand, sweep);
    return canvas;
  };
})();
return vacuumcleaner_16bit;
},
function(){
const iron_16bit = (() => {
  // アイロン　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", M: "#7e1933",
    E: "#bf1c39", Y: "#fff28a", a: "#183783", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", n: "#9afaff", o: "#ff6b22"
  };

  const iron = { x: -2, y: -4, rows: [
    "................KKKKKKKKKKKKKKK.........................",
    "..............KKKKKKKKKKKKKKKKKK........................",
    ".............KKKKBBBBBBBBBBBBBKKK.......................",
    "...........KKKKBBBBBBBBBBAAAAABKKK......................",
    ".........KKKKKBBBAAAAAAAAACCCCABKKK.....................",
    "........KKKKAAAAAACCCCCCCWWWWCCABKKK....................",
    ".......KKKBAACCCCWWWWWWWWWWWWWCCABKKKK..................",
    "......KKKBAACWWWWWWWWWWWWWWWWWWWCABKKKK.................",
    "......KKBAACWWWWWWWWWWWWWWWWWWWWWCBBBKKK................",
    ".....KKKBACWWWWWWWWWWWWWWWWWWWWWWWCCCSKKK...............",
    "....KKKBAACWWWWWWWWWWWWWWWWWWWWWWBSSSSBKK...............",
    "....KKBAAAAAWWWWWWWWWWWWWWWWWWWWWBSSSSBKK...............",
    "...KKKAACAAAWWWWWWBBBBBBBBBBBWWWWWBBBBKKK...............",
    "...KKBACWAAAWWWWBBKKKKKKKKKKBBWWWWWBBBKKK...............",
    "...KKBACWWWWWWBBKKK........KKBWWWWWWCBBKK...............",
    "...KKBACWWWWWWBBK...........KBBCWWWWWABKKK..............",
    "...KKBACWWbbbbBB............KKBCCCWWWCBBKK..............",
    "...KKBAbbbbbbbBK.............KBBCCCCWWABKKK.............",
    "...KKBAbbbbWWBB..............KKBBCCCCCABBKK.............",
    ".KKKKBACWWWWWBB...............KBBCCCCCCABKKK............",
    "KKKKKBAWWWWWWBBKKKKKKKKKKKKKKKKKBBCCCCCABBKK............",
    "KKBBBBBBBBBWWBBKKKCWWWWWWWCBBBBBBBCCCCCCABKKK...........",
    "KKBBBBBBBBBBBBBBBBBBBBBBBaaaaaaaBBBBCCCCABBKK...........",
    "KKBabcccccccccccccccccccccccccbaaaBBBBCCCABKKK..........",
    "KKBabcddnWWWWWWWnnnnnnnddddcccccbaaaBBBBCABBKKK.........",
    "KKBabcddnnnnnnnnnnnnnnndddddddccccbaaaaBBBABBKKK........",
    "KKBabccdddddddddddddddddddddddddccccbbaaaBBABBKKK.......",
    "KKBabccddddddddddddddddddddddddddddcccbbaaaBABBKKK......",
    "KKBabccccMMMMMMddddddddddddddddddddddcccbbaaBABBKKK.....",
    "KKBabcccMEEEEEEMcccccccdddddddddddddddccccbbaBBBBKK.....",
    "KKBBacccMEEEEEEMcccccccccccccccdddddddddcccbbaBBBKKK....",
    "KKBBabbbbMMMMMMccccccccccccccccccccddddddcccbbaBBBKK....",
    "KKBBabbbbbbbbbbbbccccccccccccccccccccccdddcccbbaBBKKK...",
    "KKBCCCCCCCCCCCCCCbbcccccccccccccccccccccccccccbbBBBKK...",
    "KKBCCCWWWWWWWWWCCCCbbccccccccccccccccccccccccccbbBBKKK..",
    "KKBCCCCCCCCCCCCCCCCCCbbbbbbbbbbbbbbbbCCCCCCCCCCCCCCBKKK.",
    "KKBCCCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCBKK.",
    "KKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKBSCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAASSSSKK",
    "KKBSCCCDDDCCCDDDCCCDDDCCCCCCAAAAAAAAAAAAAAAAAAAAAASSSSKK",
    "KKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK",
    "KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const x = Math.round(2 * (1 - Math.cos(t * Math.PI / 27)));
    paint(iron, x);
    if (t >= 7 && t < 33) {
      span(7 + x, 25, 6, "Y");
      span(7 + x, 26, 6, "o");
      span(8 + x, 25, 2, "W");
    }
    return canvas;
  };
})();
return iron_16bit;
}
]);
