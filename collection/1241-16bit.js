window.pixelBatch("1241-16bit",[
function(){
const saltshaker_16bit = (() => {
  // 塩入れ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", X: "#8fbce483"
  };

  const glass = { x: -1, y: -2, rows: [
    "............KKKKKKKKKKKK..............",
    ".......KKKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKKWWWWWWWCCAKKKKKKKKK......",
    "....KKKKWWWWWWWWWWDDDWWWWCCAAKKKK.....",
    "...KKKCWWWWDDDWWWDDDDDWWWWCCCAAKKK....",
    "..KKKCWWWWDDDDDWWWDDDWWWDDDCCCAAKKK...",
    "..KKCCCWWWWDDDWWWWWWWWWDDDDDCCCAAKK...",
    "..KKSCCCWWWWWWWWDDDWWWWWDDDCCCAASKK...",
    "..KKKSCCCCCCCWWDDDDDCCCCCCCCCAASSKKK..",
    "..KKBSSSCCCCCCCCDDDCCCCCCCCAASSSSBKK..",
    "..KKBSASSSSSSCCCCCCCCCASSSSSSSSSSBKK..",
    "..KKBSACWSSSSSSSSSSSSSSSSSSSASSSSBKK..",
    "..KKBSACWWWCCCSSSSSSSSSAAAAAASSSSBKK..",
    "..KKBSACWWWCCCCAAAAAAAAAAAAAASSSSBKK..",
    "..KKKSABBBBBBBBBBBBBBBBBBBBBBBBSSKKK..",
    "...KKKBBBBBCCCCCCCCCCCCCCBBBBBBBKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKAAAAAAAAAAAAAAAAAAAAAAAAKK.....",
    "....KKKAAXXCCCCCCCCXXXXXXXXXXAAKKK....",
    "...KKKAAXXCCCCCCCCXXXXXXXXXXXXAAKKK...",
    "...KKBAAXCCCCCCCCCXXXXXXXAXXXXAABKK...",
    "..KKKAAXXCCCCCCCCXXXXXXXXXAXXXXAAKKK..",
    ".KKKBAXXCCCCCCCCXXXXXXXXXXXAXXXXABKKK.",
    ".KKBAXXCCCCCCCCCXXXXXXXXXXXXAAXXXABKK.",
    "KKKBAXCCCCCCCCCXXXXXXXXXXXXXXXAXXABKKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXAXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXABKK",
    "KKBAAXXXXXXXXXXXXXXXXXXXXXXXXXXXXAABKK",
    "KKBBAAXXXXXXXXXXXXXXXXXXXXXXXXXXAABBKK",
    "KKKBBAAXWWWWWWWWWWWWXXXXXXXXXXXAABBKKK",
    ".KKKBBAAWWWWWWWWWWWWAAAAAAAAAAAABBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const glint = { x: 4, y: 18, rows: [
    "......WW.....................",
    ".....WWW.....................",
    ".....WW......................",
    "....WWW......................",
    ".WWWWW.......................",
    ".WWWW........................",
    ".WWW.........................",
    "AWWWCC.......................",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AWWWCC...................SS..",
    "AA..CC...................SS..",
    "AA.......................SS..",
    "AA.......................SS..",
    "ACCC.....................SS..",
    "ACCC.....................SSCC",
    "ACCC.....................CCCC",
    "AA......................CCCC.",
    "........................CC..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 9, 1, 1);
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
    const a = t * Math.PI / 30;
    const sway = (y) => Math.round(4 * Math.sin(a) * (47 - y) / 47);
    bend(glass, (j, y) => sway(y));
    for (let x = 4; x <= 31; x++) {
      const h = 26 + Math.round((x - 18) * .26 * Math.sin(a - .85) + Math.abs(x - 17) * .12);
      for (let y = h; y <= 43; y++) {
        if (Math.min(x - 4, 31 - x) < 2 - (43 - y)) continue;
        let c = x > 25 || y >= 40 ? "C" : "W";
        if ((13 * x + 19 * y) % 47 < 2) c = x > 25 ? "A" : "C";
        dot(x + sway(y), y, c);
      }
    }
    bend(glint, (j, y) => sway(y));
    return canvas;
  };
})();
return saltshaker_16bit;
},
function(){
const ketchup_16bit = (() => {
  // ケチャップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffffb", M: "#80142b", E: "#be1325",
    R: "#f02b22", P: "#ff7550", I: "#ffada0"
  };

  const jar = { x: -2, y: 12, rows: [
    ".......KKKKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKKKK......",
    "......KKEEEEEEEEEEEEEEEEEMKK......",
    "......KKEEEEEEEEEEEEEEEEEMKK......",
    "......KKERRRRRRRRRRRRRREEMKKK.....",
    ".....KKKERRRRRRRRRRRRRREEMKKKK....",
    ".....KKMMMMMMMMMMMMMMMMMMMMMKK....",
    "....KKKMMMMMMMMMMMMMMMMMMMMMKK....",
    "...KKKEERRRPPPPPPPPRRRREEEEMKKK...",
    "..KKKERRRPPPPPPPPRRRRRRREEEEMKKK..",
    ".KKKERRRPPPPPPPRRRRRRRRRREEEMMKKK.",
    ".KKERRRPPPPPPRRRRRRRRRRRRREEEMMKK.",
    ".KKERRRPPPPPRRRRRRRRRRRRRRREEEMKK.",
    "KKKERRWWWPPRRRRRRRRRRRRRRRREEEMKKK",
    "KKERRRWWWPPRRRRRRRRRRRRRRRREEEMMKK",
    "KKERRPWWWPRRRRRRRRRRRRRRRRREEEMMKK",
    "KKERRPWWWPRRRRRRRRRRRRRRRRREEEMMKK",
    "KKERRRPPPPRRRRRRRRRRRRRRRRREEEMMKK",
    "KKKERRPPPPRRRRRRRRRRRRRRRRREEEMMKK",
    ".KKERRPPPPPRRRRRRRRRRRRRRREEEMMKKK",
    ".KKMERRPPPPRRRRRRRRRRRRRRREEEMMKK.",
    ".KKMERRPPPPRRRRRRRRRRRRRRREEEMMKK.",
    ".KKKERRRRRRRRRRRRRRRRRRRRREEEMMKK.",
    "..KKMERRRRRRRRRRRRRRRRRRREEEMMKKK.",
    "..KKMERRPPPRRRRRRRRRRRRRREEEMMKK..",
    "..KKMERRPPPRRRRRRRRRRRRRREEEMMKK..",
    ".KKKMERPPPPRRRRRRRRRRRRRREEEMMKKK.",
    ".KKMERRIIPPRRRRRRRRRRRRRRREEEMMKK.",
    ".KKMERRIIPPRRRRRRRRRRRRRRREEEMMKK.",
    ".KKMERRIIPPPRRRRRRRRRRRRRREEEMMKK.",
    ".KKMERPIIPPPRRRRRRRRRRRRRREEEMMKK.",
    ".KKMRRPIIPPPRRRRRRRRRRRRRRREEMMKKK",
    "KKKERRRPPPPPRRRRRRRRRRRRRRREEEMMKK",
    "KKMERRRPPPPPRRRRRRRRRRRRRRREEEMMKK",
    "KKMEERRRRRRRRRRRRRRRRRRRRREEEEMMKK",
    "KKMMEEERRRRRREEEEEEEEEEREEEEEMMKKK",
    "KKKMMEEEEEEEEEEEEEEEEEEEEEEEMMMKK.",
    ".KKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const cap = { x: 3, y: -2, rows: [
    ".........KKKKKK.........",
    "........KKKKKKKK........",
    "........KKMMMMKK........",
    ".......KKKMMMMKKK.......",
    ".......KKCWWCCSKK.......",
    "......KKKCWWCCSKKK......",
    "......KKSWWWCCSSKK......",
    "......KKCWWCCCSSKKK.....",
    ".....KKKCWWCCCCSSKK.....",
    ".....KKCWWWCCCCSSKK.....",
    "...KKKKCWWCCCCCSSKKKK...",
    "..KKKKSWWWCCCCCSSSKKKK..",
    ".KKKSSSSSSSSSSSSSSSSKKK.",
    "KKKSWWWWWWCCCCWCCCCCSKKK",
    "KKBAWWWWAACCAAWAAAAASBKK",
    "KKBAWWWWAACCAAWAAAAASBKK",
    "KKBAWWWWAACCAAAAAAAASBKK",
    "KKBSAAAAAACCAAAAAAASSBKK",
    "KKKBSSSSSSSSSSSSSSSSBKKK",
    ".KKKBBBBBBBBBBBBBBBBKKK.",
    "..KKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 11, 1, 1);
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
    const squeeze = pulse(t, 6, 12, 16, 22) + .7 * pulse(t, 23, 28, 29, 36);
    const rise = Math.round(2 * squeeze);
    jar.rows.forEach((row, j) => {
      const y = jar.y + j;
      const inset = Math.round(3 * squeeze * Math.max(0, 1 - Math.abs(y - 35) / 10));
      const w = row.length - inset * 2;
      for (let i = 0; i < w; i++) {
        const tx = Math.round((row.length - 1) * i / (w - 1));
        dot(jar.x + inset + i, y, row[tx]);
      }
    });
    paint(cap, 0, -rise);
    return canvas;
  };
})();
return ketchup_16bit;
},
function(){
const teapot_16bit = (() => {
  // ティーポット　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0",
    C: "#d8e3ff", W: "#fffffa", a: "#1c296a", b: "#2340a2",
    c: "#336ad7", d: "#6f9fff"
  };

  const vessel = { x: -2, y: 5, rows: [
    "......................KKKKKKKKKKK........................",
    "..................KKKKKKKKKKKKKKKKKKK....................",
    "................KKKKKKKaaaaaaaaaKKKKKKK.....KKKKKKKKKKK..",
    "...............KKKKaaaaaaaaaaaaaaaaaKKKK...KKKKKKKKKKKKK.",
    ".........KKKKKKKKaaaaaaaaaaaaaaaaaaaaaKKK..KKBAAAAAAABKKK",
    "......KKKKKKKKKKaaaaaaaaaaaaaaaaaaaaaaaKKK.KKKbbbbbbbbbKK",
    ".....KKKKKWWWWWKKaaaaaaaaaaaaaaaaaaaaaKKKK..KKbbbbbbbbbKK",
    "....KKKAWWWWWWWWKKKaaaaaaaaaaaaaaaaaKKKKKK..KKKBWWWAABKKK",
    "...KKKWWWWAAAAWWWKKKKKKaaaaaaaaaKKKKKKKKK...KKBBWWWABBKK.",
    "..KKKWWWAAAAAWWWWWWKKKKKKKKKKKKKKKKKCAAKKK.KKKBWWWAABBKK.",
    ".KKKAWWAAAABWWWWWWWWWWWWKKKKKKKWWCCCCCAAKKKKKBWWWWAABKKK.",
    ".KKAWWAAABBBWWWWWWWWWWWWWWWWWWWWWCCCCCCASKKKKBWWWWAABKK..",
    ".KKAWWAABBBWccWWWWWWWWWWWWWWWWWWWWCCCCCAbbKKBWWWWAABKKK..",
    "KKKWWAABBKKWcdddWWWWWWWWWWWWWWWWWWCCbbbbbbSWWWWWWAAKKK...",
    "KKAWWAABKKWbbdddWWcccWWWWWWWWWWWbbbbbbbbbbbWWWWWAABKK....",
    "KKAWWABBKKWbbccdWWddccccbWWWbccccbbbbbbbbbbWWWWWAAKKK....",
    "KKAWWABKKKWWWbbcWWddcccccccccccbbbbbbbbbbWWWWWWAABKK.....",
    "KKAWWABKKKWWWWWbWWbccccccccccbbbbbbbbbbWWWWWWWWABBKK.....",
    "KKAAWWAKKKWWWWWWWWWbbbbcccbbbbbbbbbbbAWWWWWWWWAABBKK.....",
    "KKBAWWABKKCWWWWWWWWWWWWbbbbbbbbWWWCCBBAWWWWWAAABBKKK.....",
    "KKKAAWWAKKCWWWWWWWWWWWWWWWWWWWWWWWCCCBAAWWAAAAABBKK......",
    ".KKAAWWWAKACWWWWWWWWWWWWWWWWWWWWWCCCCBBAAAAAAABBKKK......",
    ".KKBAAWWWWSCWWWWWWWWWWWWWWWWWWWWWCCCCBBAAAAAASSKKK.......",
    ".KKKBAAAWWWCCWWWWWWWWWWWWWWWWWWWCCCCCBBAAAAASSSKK........",
    "..KKKBAAAAWACCWWWWWWWWWWWWWWWWWCCCCCCCBBAASSSSKKK........",
    "...KKKBAAAASCCCWWWWWWWWWWWWWWWCCCCCCCCBBASSSSKKK.........",
    "....KKKBBBAAACCCCWWWWWWWWWWWCCCCCCCCCCBBBSSKKKK..........",
    ".....KKKKKBBSACCCCCCWWWWWCCCCCCCCCCCCAAASSSKKK...........",
    "......KKKKKKKAACCCCCCCCCCCCCCCCCCCCCAAAASSKKK............",
    ".........KKKKKAACCCCCCCCCCCCCCCCCCCAAAASSKKK.............",
    "............KKKAACCCCCCCCCCCCCCCCCAAAASSKKK..............",
    ".............KKKSAACCCCCCCCCCCCCAAAASSSKKK...............",
    "..............KKKSbbbbbSSSSSSSSbbbbbbbKKK................",
    "...............KKKbbbbbbbbbbbbbbbbbbbbKK.................",
    "...............KKSSSSSbbbbbbbbbbSSSSSSKK.................",
    "...............KKKSBCCCCCCCCBBBBBBBBSKKK.................",
    "................KKKBBBBBBBBBBBBBBBBBKKK..................",
    ".................KKKKKKKKKKKKKKKKKKKKK...................",
    "..................KKKKKKKKKKKKKKKKKKK...................."
  ] };

  const lid = { x: 10, y: -5, rows: [
    "............KKKKKKK............",
    "..........KKKKKKKKKK...........",
    ".........KKKKcccbbKKK..........",
    "........KKKcdddddcbKKK.........",
    "........KKccdWWddccbKKK........",
    "........KKccdddddccbaKK........",
    "........KKcccccccccbaKK........",
    "......KKKKacccccccbaaKKK.......",
    ".....KKKKKKaacccbbaaAKKKKK.....",
    "...KKKKAAWBBaaaaaaaBBAAKKKKK...",
    "..KKKKAWWWWBBBaaaBBBWWAAAKKKK..",
    ".KKKAWWWWWWWWBBBBBWWWWWWAAAKKK.",
    "KKKAWWWWWWWWWWWWWWWWWWWWWAAAKKK",
    "KKAAAAWWWWWWWWWWWWWWWWWAAAAAAKK",
    "KKbccAAAWWWWWWWWWWWWAAAAAAbbbKK",
    "KKBbcccccAAAAAAAAAAAAAcccbbbBKK",
    "KKKBbbcccccccAAAAAcccccbbbbBKKK",
    ".KKKBBbbbbbcccccccbbbbbbbBBKKK.",
    "..KKKKBBBBBbbbbbbbbbBBBBBKKKK..",
    "...KKKKKKKKBBBBBBBBBKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKKK.........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const lift = pulse(t, 5, 13, 16, 22) + .6 * pulse(t, 22, 26, 27, 32) + .35 * pulse(t, 32, 35, 35, 39);
    paint(vessel);
    lid.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = lid.x + i;
        const dy = Math.round(lift * (4 + (x - 25) * .1));
        dot(x, lid.y + j - dy, row[i]);
      }
    });
    return canvas;
  };
})();
return teapot_16bit;
},
function(){
const papercup_16bit = (() => {
  // 紙コップ　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
  };

  const cup0 = { x: -1, y: 5, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAABKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKKK",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAABKK.",
    ".KKKCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKKK.",
    "..KKBWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK..",
    "..KKBdnnnnndddddddddddddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnnnddddddddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnnnddddddddddddddddddddddcccKK..",
    "..KKBdnnnWWWnnnnddddddddddddddddddddddcccKK..",
    "..KKBSdnnWWWnnnndddddddddddddddddddddcccSKK..",
    "..KKKBdnnWWWnnnnnddddddddddddddddddddcccKKK..",
    "...KKBdnnWWWnnnnnddddddddddddddddddddcccKK...",
    "...KKBdnnWWWnnnnnddddddddddddddddddddcccKK...",
    "...KKBdnnWWWnnnnnddddddddddddddddddddcccKK...",
    "...KKBdnnWWWnnnnnddddddddddddddddddddcccKK...",
    "...KKBdnnnnnnnnnnddddddddddddddddddddcccKK...",
    "...KKKSdnnnnnnnnndddddddddddddddddddcccSKK...",
    "....KKBdnnnnnnnnnnddddddddddddddddddcccKKK...",
    "....KKBdnnnnnnnnnnddddddddddddddddddcccKK....",
    "....KKBdnnnnnnnnnnddddddddddddddddddcccKK....",
    "....KKBSSSSddnnnnndddddddddddddddccSSSSKK....",
    "....KKBCWWWSSSSSSSSddddddddSSSSSSSSAAABKK....",
    "....KKBAWWWWWWWWWWWSSSSSSSSCCCCCCCCAAABKK....",
    "....KKKBWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK....",
    ".....KKBWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK.....",
    ".....KKBWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK.....",
    ".....KKBWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK.....",
    ".....KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.....",
    ".....KKBAWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.....",
    ".....KKKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK.....",
    "......KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK......",
    "......KKBCWWWWWWWWWWWWWCCCCCCCCCCCAABKK......",
    "......KKBACCCCCCCCCCCCCCCCCCCCCCCAAABKK......",
    "......KKKBAACCCCCCCCCCCCCCCCCCCCAAABKKK......",
    ".......KKKBAAAAAAAAAAAAAAAAAAAAAAABKKK.......",
    "........KKKBBBBBBBBBBBBBBBBBBBBBBBKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const cup1 = { x: 0, y: 5, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKKK",
    ".KKBWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAABKK.",
    ".KKKCdnnnnddddddddddddddddddddddddddcccKKK.",
    "..KKBdnnnnnnnnndddddddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddddddcccKK..",
    "..KKBdnnWWWnnnndddddddddddddddddddddcccKK..",
    "..KKBdnnWWWnnnndddddddddddddddddddddcccKK..",
    "..KKBdnnWWWnnnnnddddddddddddddddddddcccKK..",
    "..KKBdnnWWWnnnnnddddddddddddddddddddcccKK..",
    "..KKBSdnWWWnnnnnddddddddddddddddddddcccKK..",
    "..KKKBdnWWWnnnnndddddddddddddddddddcccSKK..",
    "...KKBdnWWWnnnnndddddddddddddddddddcccKKK..",
    "...KKBdnnnnnnnnndddddddddddddddddddcccKK...",
    "...KKBdnnnnnnnnndddddddddddddddddddcccKK...",
    "...KKBdnnnnnnnnnnddddddddddddddddddcccKK...",
    "...KKBdnnnnnnnnnnddddddddddddddddddcccKK...",
    "...KKBdnnnnnnnnnnddddddddddddddddddcccKK...",
    "...KKBSSSSddnnnnndddddddddddddddccSSSSKK...",
    "...KKKBWWWSSSSSSSSddddddddSSSSSSSSAABKKK...",
    "....KKBWWWWWWWWWWWSSSSSSSSCCCCCCCCAABKK....",
    "....KKBWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK....",
    "....KKBWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK....",
    "....KKBWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK....",
    "....KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK....",
    "....KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK....",
    "....KKBAWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK....",
    "....KKKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK....",
    ".....KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK.....",
    ".....KKBCWWWWWWWWWWWWWCCCCCCCCCCCAABKK.....",
    ".....KKBACCCCCCCCCCCCCCCCCCCCCCCAAABKK.....",
    ".....KKKBAACCCCCCCCCCCCCCCCCCCCAAABKKK.....",
    "......KKKBAAAAAAAAAAAAAAAAAAAAAAABKKK......",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const cup2 = { x: 1, y: 5, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKKK",
    ".KKBWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAABKK.",
    ".KKBdnnnnddddddddddddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddddddcccKK.",
    ".KKKdnnnWWnnnndddddddddddddddddddddcccKK.",
    "..KKdnnnWWnnnndddddddddddddddddddddccSKK.",
    "..KKdnnnWWnnnnnddddddddddddddddddddccSKK.",
    "..KKdnnnWWnnnnnddddddddddddddddddddccSKK.",
    "..KKSdnnWWnnnnnddddddddddddddddddddccSKK.",
    "..KKBdnnWWnnnnndddddddddddddddddddcccSKK.",
    "..KKBdnnWWnnnnndddddddddddddddddddcccKKK.",
    "..KKBdnnnnnnnnndddddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddddccSKK..",
    "..KKBdnnnnnnnnnnddddddddddddddddddccSKK..",
    "..KKKdnnnnnnnnnnddddddddddddddddddccSKK..",
    "...KKdnnnnnnnnnnddddddddddddddddddccSKK..",
    "...KKSSSSddnnnnndddddddddddddddcSSSSSKK..",
    "...KKBWWWSSSSSSSSddddddddSSSSSSSSAABKKK..",
    "...KKBWWWWWWWWWWWSSSSSSSSCCCCCCCCAABKK...",
    "...KKBWWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK...",
    "...KKBCWWWWWWWWWWWWWWWWWCCCCCCCCCAABKK...",
    "...KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK...",
    "...KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK...",
    "...KKBAWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK...",
    "...KKKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK...",
    "....KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK....",
    "....KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK....",
    "....KKBCWWWWWWWWWWWWWCCCCCCCCCCCAABKK....",
    "....KKBACCCCCCCCCCCCCCCCCCCCCCCAAABKK....",
    "....KKKBAACCCCCCCCCCCCCCCCCCCCAAABKKK....",
    ".....KKKBAAAAAAAAAAAAAAAAAAAAAAABKKK.....",
    "......KKKBBBBBBBBBBBBBBBBBBBBBBBKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const cup3 = { x: 2, y: 5, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK",
    ".KKBWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK.",
    ".KKBWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKK.",
    ".KKBCWWWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK.",
    ".KKBdnnnnddddddddddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddddcccKK.",
    ".KKBdnnWWWnnnndddddddddddddddddddcccKK.",
    ".KKBdnnWWWnnnndddddddddddddddddddcccKK.",
    ".KKBdnnWWWnnnndddddddddddddddddddcccKK.",
    ".KKBdnnWWWnnnndddddddddddddddddddcccKK.",
    ".KKBSdnWWWnnnndddddddddddddddddddcccKK.",
    ".KKKBdnWWWnnnnndddddddddddddddddcccSKK.",
    "..KKBdnWWWnnnnndddddddddddddddddcccKKK.",
    "..KKBdnnnnnnnnndddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddcccKK..",
    "..KKBdnnnnnnnnndddddddddddddddddcccKK..",
    "..KKBSSSSdnnnnnddddddddddddddccSSSSKK..",
    "..KKBCWWWSSSSSSScddddddSSSSSSSSCAABKK..",
    "..KKBCWWWWWWWWWWWSSSSSSSCCCCCCCAAABKK..",
    "..KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK..",
    "..KKBCWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK..",
    "..KKBAWWWWWWWWWWWWWWWWWCCCCCCCCAAABKK..",
    "..KKKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK..",
    "...KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK...",
    "...KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK...",
    "...KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK...",
    "...KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK...",
    "...KKBCWWWWWWWWWWWWWCCCCCCCCCCCAABKK...",
    "...KKBACCCCCCCCCCCCCCCCCCCCCCCAAABKK...",
    "...KKKBAACCCCCCCCCCCCCCCCCCCCAAABKKK...",
    "....KKKBAAAAAAAAAAAAAAAAAAAAAAABKKK....",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const cup4 = { x: 3, y: 5, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKBCWWWWWWWWWWWWWWWWWWWWCCCCCCCAAABKK",
    "KKKCWWWWWWWWWWWWWWWWWWWWCCCCCCCAABKKK",
    ".KKBWWWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK",
    ".KKdnnnnddddddddddddddddddddddddcccKK",
    ".KKdnnnnnnnnndddddddddddddddddddcccKK",
    ".KKdnnnnnnnnndddddddddddddddddddcccKK",
    ".KKdnnnWWnnnndddddddddddddddddddcccKK",
    ".KKdnnnWWnnnndddddddddddddddddddcccKK",
    ".KKdnnnWWnnnndddddddddddddddddddcccKK",
    ".KKdnnnWWnnnndddddddddddddddddddcccKK",
    ".KKSdnnWWnnnndddddddddddddddddddcccKK",
    ".KKBdnnWWnnnnndddddddddddddddddcccSKK",
    ".KKBdnnWWnnnnndddddddddddddddddcccKKK",
    ".KKBdnnnnnnnnndddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddcccKK.",
    ".KKBdnnnnnnnnndddddddddddddddddcccKK.",
    ".KKBSSSSdnnnnnddddddddddddddccSSSSKK.",
    ".KKBCWWWSSSSSSScddddddSSSSSSSSAAABKK.",
    ".KKBAWWWWWWWWWWWSSSSSSSCCCCCCCAAABKK.",
    ".KKKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKKK.",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBWWWWWWWWWWWWWWWWWCCCCCCCCAABKK..",
    "..KKBCWWWWWWWWWWWWWCCCCCCCCCCCAABKK..",
    "..KKBACCCCCCCCCCCCCCCCCCCCCCCAAABKK..",
    "..KKKBAACCCCCCCCCCCCCCCCCCCCAAABKKK..",
    "...KKKBAAAAAAAAAAAAAAAAAAAAAAABKKK...",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const rim = { x: -2, y: -2, rows: [
    "................KKKKKKKKKKKKKK.................",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "......KKKKKKKKKKKWWWWWWWWWWWCKKKKKKKKKKK.......",
    "....KKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWKKKKKKK.....",
    "..KKKKKWWWWWWWWWWWSSSSSSSSSSSWWWWWWWWWCKKKKK...",
    ".KKKKWWWWWWSSSSSSSSAAAAAAAAAAASSSSSSWWWWCKKKK..",
    ".KKWWWWSSSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSWWCKKK.",
    "KKKWWWSSSAAAAAAAAAAAAACCCCCCCCCAAAAAAAAASWCCKKK",
    "KKWWWSSSAAAAAAAACCCCCCCCCCCCCCCCCCCCCAAAASWCCKK",
    "KKCWWWSAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCAAACCCKK",
    "KKCWWWWSAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAWCCCKK",
    "KKSCCWWWWAAAAACCCCCCCCCCCCCCCCCCCCCCCCCACCCCSKK",
    "KKKSCCCWWWWWAAAACCCCCCCCCCCCCCCCCCCCCWCCCCCSKKK",
    ".KKKSSCCCCWWWWWWWWWAAACCCCCCCCCWWWWCCCCCCSSKKK.",
    "..KKKSSSCCCCCCWWWWWWWWWWWWWWCCCCCCCCCCCSSSKKK..",
    "...KKKKSSSSSCCWWWWWWWWWWWWCCCCCCCCCSSSSSKKKK...",
    "....KKKKKSSSSSSSSSCCCCCCCCCCCSSSSSSSSSKKKKK....",
    "......KKKKKKSSSSSSSSSSSSSSSSSSSSSSSKKKKKK......",
    "........KKKKKKKKKKKSSSSSSSSSKKKKKKKKKKK........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..................KKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
    const t = frame % 40;
    const flex = pulse(t, 4, 11, 13, 19) + .45 * pulse(t, 21, 24, 25, 29);
    const squeeze = Math.round(flex * 4);
    paint([cup0, cup1, cup2, cup3, cup4][squeeze]);
    stretch(rim, 21, 7, 1 - squeeze / 24, 1 + squeeze / 20);
    return canvas;
  };
})();
return papercup_16bit;
},
function(){
const laundrybasket_16bit = (() => {
  // 洗濯かご　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", C: "#dbf1ff", W: "#fffef9",
    Q: "#192f60", b: "#1067ae", c: "#1d96d2", d: "#4ed6fa",
    n: "#9efbff"
  };

  const basket = { x: -2, y: -3, rows: [
    ".....................KKKKKKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKKKKKdddddddddddKKKKKKKKKKKK..........",
    ".......KKKKKKKKdddddddnnnnnnnnnnndddddddKKKKKKKK.......",
    ".....KKKKKKddddnnnnnBQCCCCCCCCCCQQBnnnnnddddKKKKKK.....",
    "....KKKKdddnnnnnnnnBQQQQQQQQQQQQQQQBnnnnnnnndddKKKK....",
    "...KKKddnnnWWnnQQQQBQQQQQQQQQQQQQQQBQQQQnnnnnnnddKKK...",
    "..KKKdnnnWWWWQQQQQQBBQQQQQQQQQQQQQBBQQQQQQQQnnnnndKKK..",
    ".KKKdnnWWWWWQQbbbbbbBBBBBBBBBBBBBBBbbbbbbQQQQQnnnndKKK.",
    "KKKdnWWWWWQbbbbbbbbbbbbcccccccccbbbbbbbbbbbbQQQQnnndKKK",
    "KKdnnWWWQbbbbbbbbcccccccccccccccccccccbbbbbbbbQQnnnndKK",
    "KKdnnnQQbbbbbbcccccccccccccccccccccccccccbbbbbbQQnnndKK",
    "KKdnnnnbbbbbbcccccccccccccccccccccccccccccbbbbbbnnnndKK",
    "KKcdnnnQbbbbcccccccccccccccccccccccccccccccbbbbQnnndcKK",
    "KKBcdnnnnbbbbcccccccccccccccccccccccccccccbbbbnnnndcBKK",
    "KKKccdnnnnnbbbcccccccccccccccccccccccccccbbbnnnnndccKKK",
    ".KKBccddnnnnnnbbbcccccccccccccccccccccbbbnnnnnnddccBKK.",
    ".KKbBcccdddnnnnnnnnnnnbcccccccccbnnnnnnnnnnndddcccBKKK.",
    ".KKbcBBccccddddnnnnnnnnnnnnnnnnnnnnnnnnnddddccccBBbKK..",
    ".KKBcdnBBcccccnnnnnnddnnnnnnnnnnndddddddccccccBBbbbKK..",
    ".KKKcdnnnBBBccnnnnnnnnnnnndddddddccccccccccBBBccbbBKK..",
    "..KKbcnnbbnnBBBBcccnnnnnnncccccccccccccBBBBcbbnbbbKKK..",
    "..KKbcnnbQQnnnnnBBBBQQQQQQQQQQQQQQQBBBBdddccbQQnbbKK...",
    "..KKbcdnnbQQnnnnndBQQQQQQQQQQQQQQQQQBdddddcbQQnbbbKK...",
    "..KKbcdnnbQQnnnnnBQQQQQQQQQQQQQQQQQQQBddddcbQQnbbbKK...",
    "..KKKcdnnbQQnnbbnBBQQQQQQQQQQQQQQQQQBBbbndcbQQnbbBKK...",
    "...KKcdnnbQQnnbQQnBBQQQQQQQQQQQQQQQBBdbQQncbQQnbbBKK...",
    "...KKbcdnnbQQnbQQndWbbnWWWWWWWWWbbnBddbQQnbQQncbbBKK...",
    "...KKbcdnnbQQnnbQQndbQQnddbbndddbQQndbQQncbQQnbbbKKK...",
    "...KKbcdnnbQQnnbQQndbQQnddbQQnddbQQndbQQncbQQnbbbKK....",
    "...KKBcdnnnbQQnbQQndbQQnddbQQnddbQQndbQQnbQQncbbBKK....",
    "...KKKcddnnbQQnbQQndbQQnddbQQnddbQQndbQQnbQQncbbBKK....",
    "....KKcddnnbQQnbQQndbQQnddbQQnddbQQndbQQnbQQncbbBKK....",
    "....KKbcdnnbQQnnbQQndbQQndbQQndbQQndbQQndbQQncbbBKK....",
    "....KKbcdnnnbQQnbQQndbQQndbQQndbQQndbQQnbQQncbbbBKK....",
    "....KKBcddnnbbnnbQQndbQQndbQQndbQQndbQQnbbnccbbbKKK....",
    "....KKKcddnnnnnnbQQndbQQndbQQndbQQndbQQndccccbbBKK.....",
    ".....KKcddnnnnnnbQQndbQQndbQQndbQQndbQQndccccbbBKK.....",
    ".....KKcddnnnnnnnbQQnbQQndbQQndbQQnbQQndcccccbbBKK.....",
    ".....KKbcddnnnnnnbbndbQQndbQQndbQQnbbnddcccccbbBKK.....",
    ".....KKbcddnnnnnnnnddbQQndbQQndbQQndddddccccbbbBKK.....",
    ".....KKBcddnnnnnnnnddbbnddbQQndbbnddddddccccbbBKKK.....",
    ".....KKKcddddddnnnndddddddbbndddddddddddccccbbBKK......",
    "......KKbccdddddddddddddddddddddddddddccccccbbBKK......",
    "......KKBbbccdddddddddddddddddddddcccccccccbbBBKK......",
    "......KKKBbbbcccBBBBBBBBBBBBBBBBBBBBBBBBcbbbBBKKK......",
    ".......KKKBBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBBBKKK.......",
    "........KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 11, 1, 1);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const flex = pulse(t, 4, 14, 18, 27) + .38 * pulse(t, 27, 31, 32, 38);
    basket.rows.forEach((row, j) => {
      const pinch = Math.round(3 * flex * Math.max(0, 1 - j / 35));
      const w = row.length - 2 * pinch;
      const y = basket.y + j;
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i * (row.length - 1) / (w - 1))];
        dot(basket.x + pinch + i, y, c);
      }
    });
    return canvas;
  };
})();
return laundrybasket_16bit;
},
function(){
const sponge_16bit = (() => {
  // スポンジ　12fps・42コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", J: "#ae4621", O: "#d76622", T: "#ff9836",
    G: "#ffbf23", Y: "#ffe577", I: "#ffd18b", F: "#fff3bc",
    V: "#12482e", N: "#18733a", U: "#259647", L: "#74c93a"
  };

  const foam = { x: -2, y: -2, rows: [
    "...............KKKKKKKKKKKK...........................",
    ".............KKKKKKKKKKKKKKKKKKK......................",
    "............KKKKUUUUUUUUUUKKKKKKKKKKK.................",
    "..........KKKKUULLLLLLLLLLLUUUUKKKKKKKKKKKK...........",
    ".........KKKKULLLLLLLLLLLLLLLLLLLUUUKKKKKKKKKKKK......",
    ".......KKKKULLLYYLLLLLLLLLLLLLLLLLLLLLLUUVKKKKKKKKK...",
    ".....KKKKKULLYYYYLLLLLLLLLLLLLLLLLLLLLLLLLUUUUVKKKKK..",
    "....KKKKULLLYYYYLUUUUUULLLLLLLLLLLLUUUUUUUUUUUUUUVKKK.",
    "..KKKKUULLYYYYLLUUUUUUUUUUUNNNNUUUUUUUUUUUUUUUUUUUVKK.",
    ".KKKKULLYYYYYLLUUUUUUUUUUUUNNNNUUUUUUUUUULLLLUUUUUUKKK",
    "KKKULLLYYYYLLLUUUUUUNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK",
    "KKULLLLYYLLLUUUUUUUUNNUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNKK",
    "KKUUULLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUNNUUUUUUUUUUNNNKK",
    "KKNUUUUULLUUUULLLUUUUUUUUUUUUUUUUUUUUNNUUUUUUUUUNNNVKK",
    "KKNUUUUUUUUUUUUUULLLLUUUUUUUUUUUUUUUUUUUUUUUUUNNNNNVKK",
    "KKNNNNUUUUUUUUUUUUUUULLLUUUUUUUUUUUUUUUUUUUUUNNNNNVVKK",
    "KKVNNNNNNNNNUUUUUUUUUUUUUUUUULLLLUUUUUUUUUUNNNNNVVVOKK",
    "KKGVVNNNNNNNNNNNNNUUUUUUUUUUUUUUULLLLUUUUNNNNNVVVTTOKK",
    "KKGYVVVVNNNNNNNNNNNNNNNNUUUUUUUUUUUUUUUUNNNNNVVVTTTOKK",
    "KKGYYVVVVVVVVVNNNNNNNNNNNNNNNNUUUUUUUUNNNNNVVVTTTTTOKK",
    "KKGYYYYYVVVVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVTTTTTTOKK",
    "KKGYYYYYYYYYYVVVVVVVVVVVNNNNNNNNNNNNNNNNVVVTTTTTTTTOKK",
    "KKGYYYYYYOYYYFFFFFVVVVVVVVVVVVNNNNNNNNVVVTTTTTTTTTTOKK",
    "KKGYYYYYOOGYYFFFFFFFYYYYVVVVVVVVVVVVVVVVTTTTTTTTTTTOKK",
    "KKGYYYYOOGGGYYYYYYYYYYYYYYYYYVVVVVVVVVTTJTTTTTJOTTTOKK",
    "KKGYYYYYGGGGGYYYYYYYYYYOYYYYYYYYYYGGTTTJJJTTTJOOOTTOKK",
    "KKGYYYYYYGGGYYYYYYYYYYOOGYYYYYYYYYGGTTTTJTTTJOOOOOOOKK",
    "KKGYYYTYYYGYYYYYYYYYYOOGGGYYYYYYYYGGTTTTTTTTTJOOOTOOKK",
    "KKOGYTTTYYYYYYYYTYYYYYGGGGGYYYYYYYGGTTTTTTTTTTJOTOOJKK",
    "KKJOGGTYYYYYYYYTTTYYYYYGGGYYYYYYYYYGGTTTTTTTTTTTOOJJKK",
    "KKKJOOGGYYYYYYYYTYYYYIIIGYYYYYYYYYYGGTTTTJTTTTTTOOJKKK",
    ".KKKJOOGGGGYYYYYYYYYYYYYYYYYYYYYYYYGGTTTJJJTTTTOOJJKK.",
    "..KKJJOOOGGGGGGYYYYYYYYYYYYYYTYYYYYGGTTTTJTTTTOOJJKKK.",
    "..KKKJJOOOOOOGGGGGGYYYYYYYYYTTTYYYYGGTTTTTTTOOOJJJKK..",
    "...KKKJJJJOOOOOOOGGGGGGYYYYYYTYYYYYGGTTTTTOOOJJJJKKK..",
    "....KKKKKJJJJJOOOOOOOGGGGGGGGGYYYYYGGTTTOOOJJJJJKKK...",
    ".....KKKKKKKKJJJJJJOOOOOOGGGGGGGGGGGGTGOOOJJJJKKKK....",
    "........KKKKKKKKKJJJJJJJOOOOOGGGGGGGGGOOJJJJKKKKK.....",
    "............KKKKKKKKKJJJJJJJOOOOOGGGOOJJJJJKKKK.......",
    "................KKKKKKKKKKJJJJJJJOOOJJJJJKKKK.........",
    "....................KKKKKKKKKKJJJJJJJJJKKKKK..........",
    ".........................KKKKKKKKKJJJKKKKK............",
    ".............................KKKKKKKKKKK..............",
    ".................................KKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const t = frame % 42;
    const pressure = pulse(t, 5, 12, 15, 21) - .24 * pulse(t, 21, 24, 24, 29) + .15 * pulse(t, 29, 31, 32, 36);
    stretch(foam, 25, 34, 1 + pressure * .09, 1 - pressure * .32);
    return canvas;
  };
})();
return sponge_16bit;
},
function(){
const faucet_16bit = (() => {
  // 蛇口　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#515778", S: "#7182ad", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff"
  };

  const tap = { x: -2, y: 2, rows: [
    "......................KKKKKKKKK.........................",
    ".....................KKKKKKKKKKK........................",
    "....................KKKKBBBBBKKKK.......................",
    "....................KKKCCCAAAAKKK.......................",
    "....................KKKSSSSSSBKKK.......................",
    "....................KKKSWWSSSBKKK.......................",
    "....................KKKSWWSSSBKKK.......................",
    "....................KKKSWWSSSBKKK.......................",
    "......KKKKK.........KKKSWWSSSBKKK.......................",
    ".....KKKKKKK........KKKSWWSSSBKKK.......................",
    "....KKKACAKKK.......KKKSWWSSSBKKK.......................",
    "...KKKCCCCCKKK.....KKKKBWWSSBBKKKK......................",
    "..KKKCCWCCCCKKK...KKKBKKBBBBBKKBKKK.....................",
    "..KKACWWWCCCAKK..KKKBCCKKKKKKKAABKKK....................",
    "..KKACWWWSCCAKK.KKKBSSSSSSSSSSSSBBKKK...................",
    ".KKKCWWWWWSCCKKKKKKSSSSSSSSSSSSSSBKKK...................",
    ".KKACWWWWWSSCAKKKKKSSWWWWSSSSSSBBBKKKKKKKKKKKKKK........",
    ".KKACWWWWWSSCAKKKKKSSWWWWSSSSSSBBBKKKKKKKKKKKKKKK.......",
    ".KKACCWWWSSSSSSSSSKSSWWWWSSSSSSBBBKAAAAAAAAAAASKKK......",
    "KKKCCCWWWSWWWWWWWWKSSWWWWSSSSSSBBBKWWWWWWWWWWCASKKK.....",
    "KKACCCSWBAAAAAAAAAKSSWWWWSSSSSSBBBKWWWWWWWWWWWWASKKK....",
    "KKACCCSSBAAAAAAAAAKSSWWWWSSSSSSBBBKCCCCCCCCCCWWWASKKK...",
    "KKACCSSSBAAAAAAAAAKSSWWWWSSSSSSBBBKCCCCCCCCCCCWWWABKKK..",
    "KKACCSSSBAAAAAAAAAKSSWWWWSSSSSSBBBKAAAAAAAACCCCWWWABKKK.",
    "KKACCSSSBAAAAAAAAAKSSWWWWSSSSSSBBBKAAAAAAAAAACCCWWASBKK.",
    "KKACCSSSBAAAAAAAAAKSSWWWWSSSSSSBBBKAASSSSAAAACCCCAASBKK.",
    "KKAACSSSBAAAAAAAAAKSSSSSSSSSSSSBBBKBBBSSSSSSACCCCAASBKK.",
    "KKBACSSSBSAAAAAAAAKSSSSSSSSSSSSBBBKBBBBBSSSSACCCCAASBKK.",
    "KKKACSSSSBSSSSSSSSKBSSSSSSSSSSSSBBKBKKBBBSSSACCCCAASBKK.",
    ".KKACCSSSSBBBBBBBBBKBSSSSSSSSSSBBKBKKKKKBSSSACCCCAASBKK.",
    ".KKAACSSSSSSSAKKKKKKKBBBBBBBBBBBKKKKKKKKBBBBBBBBBBBBBKK.",
    ".KKBACSSSSSSSBKKKKKKKKKKKKKKKKKKKKKKKKKBCCCCCCAASSAABKKK",
    ".KKBACSSSSSSSBKK...KKKKKKKKKKKKKKK..KKKSSCCCCSSSSSSSBKKK",
    ".KKKAACSSSSSAKKK....KKKKKKKKKKKKK...KKKSSCCCCSSSSSSSBKKK",
    "..KKBAASSSSSBKK.....................KKKBSCCCCSSSSSSBBKKK",
    "..KKKBAASSSBKKK.....................KKKKBBBBBBBBBBBBKKKK",
    "...KKBBAASBBKK.......................KKKKKKKKKKKKKKKKKK.",
    "...KKKBBBBBKKK........................KKKKKKKKKKKKKKKK..",
    "....KKKBBBKKK..........................KKKKKKKKKKKKKK...",
    ".....KKKKKKK............................................",
    "......KKKKK............................................."
  ] };

  const knob = { x: 18, y: 1, rows: [
    "....BBBBB....",
    "..SSSRRRSBB..",
    ".SACRWRRRSBB.",
    "SAAMMRRRMMSB.",
    "SSAAMMMMMSSBK",
    "SSSSSMMMSSSBK",
    "KSSSSSSSSSBBK",
    ".KSSSSSSSBBK.",
    ".KKKBBBBBKKK.",
    "..KKKKKKKKK..",
    ".....KKK....."
  ] };

  const drop = { x: 38, y: 37, rows: [
    ".....KKK.....",
    "....KKKKK....",
    "...KKKbKKK...",
    "...KKbcbKK...",
    "..KKKcdcKKK..",
    ".KKKbddcbKKK.",
    ".KKbcdddcbKK.",
    "KKKbddddcbKKK",
    "KKbdWWdddcbKK",
    "KKbdWWdddcbKK",
    "KKbcddddccbKK",
    "KKbcdddcccbKK",
    "KKKbcccccbKKK",
    ".KKbbbcbbbKK.",
    ".KKKbbbbbKKK.",
    "..KKKKKKKKK..",
    "...KKKKKKK..."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 60;
    const turn = pulse(t, 3, 16, 29, 43);
    const drip = pulse(t, 15, 30, 38, 41);
    if (drip > 0) {
      const y = Math.round(6 * pulse(t, 34, 39, 42, 44) ** 2);
      stretch(drop, 44, 39, drip, drip * .82, 0, y);
    }
    paint(tap);
    const angle = turn * Math.PI / 2;
    const arms = [];
    for (let i = 0; i < 4; i++) {
      const a = angle + i * Math.PI / 2;
      arms.push([24 + Math.round(13 * Math.cos(a)), 6 + Math.round(5 * Math.sin(a))]);
    }
    arms.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of arms) {
      stroke(24, 6, x, y, 7, "K");
      stroke(24, 6, x, y, 4, "B");
      stroke(24, 5, x, y - 1, 3, "A");
      disk(x, y - 1, 5, "K");
      disk(x, y - 1, 3, "A");
      span(x - 2, y - 2, 3, "W");
    }
    paint(knob);
    return canvas;
  };
})();
return faucet_16bit;
},
function(){
const showerhead_16bit = (() => {
  // シャワーヘッド　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", Z: "#027c89",
    z: "#92ffdc", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };

  const handle = { x: -2, y: -2, rows: [
    ".............................KKKKKKKKK..................",
    "..........................KKKKKKKKKKKKKKKK..............",
    "........................KKKKKKCCCCCABKKKKKKK............",
    "......................KKKKKCWWWWWCCCCCAABKKKKK..........",
    ".....................KKKKWWWWWWWWWWWCCCCAABKKKK.........",
    "...................KKKKWWWWWWWWWWWWKKKKKCCABBKKK........",
    "..................KKKKWWWWWWWWWWWWWnnndcKKKKBBKKK.......",
    "..................KKWWWWWWWWWWWWnnnnnnnnndccKKBKKK......",
    ".................KKKWWWWWWWWWnnnnnnBBBBBnnndccKBKKK.....",
    "................KKKWWWWWWWWWnnnnBBBSSSSSBBBnddcKBKK.....",
    "................KKWWWWWWWWWnnnBBSSCCCCCASSSBBndcKKKK....",
    "................KKWWWWWWWWnnnBSSCCCCCCCCCAASSBddcKKKK...",
    "...............KKKWWWWWWWnnnBSCCCCCCCCCCCCCASSBddcKKKK..",
    "...............KKWWWWWWWnnnBSCCCCCCCCCCCCCCCASSBdccKKK..",
    "...............KKWWWWWWnnnBSCCCCCCCCCCCCCCCCCASSBdcKKKK.",
    "...............KKWWWWWKnnnBSCCCWWCCCCCCCCCCCCAASBdccKKK.",
    "...............KKWWWWWnnnBSCCCWWWCCCCCCCCCCCCCAASBccKKK.",
    "...............KKWWWWWnnnBSCCCWWCCCCCCCCCCCCCCAASBdcKKK.",
    "...............KKCWWWWnnnBCCCWWWCCCCCCCCCCCCCCCASBdccKKK",
    "...............KKCWWWKnnBSCCWWWCCCCCCCCCCCCCCCCAASBccKKK",
    "...............KKAWWWKnnBSCCWWCCCCCCCCCCCCCCCCCAASBccKKK",
    "...............KKBCWWKdnBSCCCCCCCCCCCCCCCCCCCCCAASBccKKK",
    "...............KKKCCWKcnBSCCCCCCCCCCCCCCCCCCCCCAASBccKKK",
    "................KKCCWKbnBSACCCCCCCCCCCCCCCCCCCAAASBcbKKK",
    "...............KKKACCCKdnBSCCCCCCCCCCCCCCCCCCCAASBccKKKK",
    "..............KKKABACCKcdBSACCCCCCCCCCCCCCCCCAAASBccKKK.",
    ".............KKKAAWACCKbdBSACCCCCCCCCCCCCCCCCAAASBcbKKK.",
    "............KKKAAWWBACKbcdBSACCCCCCCCCCCCCCCAAASBccbKKK.",
    "............KKAAWWWWBACKbcBSSACCCCCCCCCCCCCAAASSBcbKKKK.",
    "...........KKKAWWWDWBBAKKbcBSSAACCCCCCCCCAAAASSBcbKKKK..",
    "..........KKKAWWWDDDABBAKbbcBSSAAACCCCCAAAAASSBcbbKKKK..",
    ".........KKKAWWWDDDSSABBAKbbcBSSAAAAAAAAAAASSBcbbKKKK...",
    "........KKKAWWWDDDSSSDABBAKbbcBBSSSAAAAASSSBBcbbKKKK....",
    ".......KKKAWWWDDDSSSDDDSBBBKbbbcBBBSSSSSBBBcbbbKKKK.....",
    "......KKKAWWWDDDSSSDDDDDSSBBKKbbbbbBBBBBbbbbbKKKKK......",
    ".....KKKAAWWDDDSSSDDDDDSSSBBBKKKbbbbbbbbbbbKKKKKK.......",
    "....KKKAAWWDDDSSSDDDDDSSSBBBKKKKKKKbbbbbKKKKKKKK........",
    "...KKKAAWWDDDSSSDDDDDSSSBBBKKKKKKKKKKKKKKKKKKKK.........",
    "..KKKAAWWWWDSSSDDDDDSSBBBBKKK.KKKKKKKKKKKKKKK...........",
    "..KKAAWWWWWASSDDDDDSSBBBBKKK......KKKKKKK...............",
    ".KKKAAWWWWAAADDDDDSSBBBBKKK.............................",
    ".KKAAAWWWAAAAADDDSSBBBKKKK..............................",
    "KKKAKKAAAAAAAASDSSBBBKKKK...............................",
    "KKAAKKKAAAAAASSSSBBBKKK.................................",
    "KKBBAKKKAAAASSSSBBBKKK..................................",
    "KKBBBCKKKAASSSSBBKKKK...................................",
    "KKKBBBCKKKSSSSBBKKKK....................................",
    ".KKSBBBCKKKSSBBBKK......................................",
    ".KKKSBBBCKKKSBBKKK......................................",
    "..KKKSBBBCKKKBBKK.......................................",
    "...KKSSBBBSKKKKKK.......................................",
    "...KKKSSBBBBKKKKK.......................................",
    "....KKBBBBBBBKKKK.......................................",
    "....KKKBBBBBBKKKK.......................................",
    ".....KKKKKKBBKKK........................................",
    "......KKKKKKKKK.........................................",
    "..........KKKK.........................................."
  ] };

  const button = { x: 8, y: 28, rows: [
    ".......K....",
    "......KBK...",
    ".....KzZZK..",
    "....KzZZZBK.",
    "...KzZZZBBBK",
    "..KzZZZBBBK.",
    ".KzZZZBBBK..",
    "KBZZZBBBK...",
    ".KZZBBBK....",
    "..KBBBK.....",
    "...KBK......",
    "....K......."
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
    const t = frame % 54;
    const push = pulse(t, 4, 9, 18, 22) + pulse(t, 29, 33, 42, 47);
    const step = Math.round(push * 2);
    paint(handle);
    paint(button, step, -step);
    const angle = pulse(t, 7, 16, 31, 42) * .72;
    for (let ring = 0; ring <= 2; ring++) {
      const count = [1, 6, 12][ring];
      for (let i = 0; i < count; i++) {
        const a = angle + i * 2 * Math.PI / count;
        const x = 35 + Math.round(4.6 * ring * Math.cos(a));
        const y = 19 + Math.round(4.6 * ring * Math.sin(a));
        disk(x, y, 1, "b");
        dot(x, y, "a");
        dot(x, y + 1, "d");
      }
    }
    return canvas;
  };
})();
return showerhead_16bit;
},
function(){
const detergent_16bit = (() => {
  // 洗濯洗剤　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", Q: "#104362", b: "#1957b7",
    c: "#128fea", d: "#48d4fc", x: "#38caf8bb"
  };

  const bottle = { x: -2, y: 4, rows: [
    ".......................KKKKKKKKKKKKKK........",
    "......................KKKKKKKKKKKKKKKK.......",
    ".....................KKKBSSSSSSSSSSBKKK......",
    ".....................KKBCCCCCCCCCCCCBKK......",
    ".....................KKBAAAAAAAAAAASBKK......",
    ".............KKKKKKKKKKBAAAAAAAAAAASBKK......",
    "...........KKKKKKKKKKKKBAAAAAAAAAAASBKK......",
    "..........KKKKWWWWWWWWWBAAAAAAAAAAASBKK......",
    "........KKKKSWWWWWWWWWWBSAAAAAAAAASSBKKK.....",
    ".......KKKKWWWWWWWWWWWWBBSSSSSSSSSSBBSKKK....",
    ".....KKKKSWWWWWWWWWWWWWWBBBBBBBBBBBBCASKK....",
    "....KKKKSWWWWWWWAAAAAAAWWWWWCCCCCCCCCASKKK...",
    "...KKKSWWWWWWWAAAAAAAAWWWWWWWWWCCCCCCASSKK...",
    "...KKSWWWWWWAAAAAKKKAAWWWWWWWWWCCCCCCAASKK...",
    "..KKKCWWWWAAAKKKKKKKAAWWWWWWWCCCCCCCCAASKKK..",
    "..KKSWWWWWAAKKKKKKKAAAWWWWWWCCCCCCCCCCASSKK..",
    ".KKKCWWWWAAKKK...KKAAAWWWWWWCCCCCCCCCCASSKK..",
    ".KKCWWWWWAKKK...KKKAAAWWWWWCCCCCCCCCCCASSKK..",
    "KKKCWWWWAKKK....KKAAAAWWWWWCCCCCCCCCCCAASKKK.",
    "KKCWWWWWKKK.....KKAAAWWWWWCCCCCCCCCCCCAASSKK.",
    "KKCWWWWAKK.....KKKAAAWWWWWCCCCCCCCCCCCAASSKK.",
    "KKSCWWWAKKK....KKAAAAWWWWCCCCCCCCCCCCCAASSKK.",
    "KKKCWWWAAKK...KKKAAAWWWWCCWWCCCCCCCCCCAASSKK.",
    ".KKACWWWAKK..KKKAAAAWWWWCWWWCCCCCCCCCCAASSKK.",
    ".KKSCWWWAKKKKKKAAAAWWWWCWWWCCCCCCCCCCAASSKKK.",
    ".KKSACWWAKKKKKAAAAWWWWWCWWCCCCCCCCCCCAASSKK..",
    ".KKKACWWAAAKKAAAAWWWWWCWWWCCCCCCCCCCCAASSKK..",
    "..KKACCWWAAAAAAAAWWWWCWWWCCCCCCCCCCCCAASSKK..",
    "..KKSACWWAAAAAAAWWWWWCWWCCCCCCCCCCCCCAASSKK..",
    "..KKSACCWAAAAWWWWWWWCCCCCCCCCCCCCCCCCAASSKK..",
    "..KKKAACWWWWWWWWWWWWWCCCCCCCCCCCCCCCAASSKKK..",
    "...KKSACCWWWWWWWWWWCWCCCCCCCCCCCCCCCAASSKK...",
    "...KKSACCWWWWWWWWWWWCCCCCCCCCCCCCCCCAASSKK...",
    "..KKKSACCWWWWWWWWWCWCCCCCCCCCCCCCCCCAASSKKK..",
    "..KKSACCWWWWWWWWWWCCCCCCCCCCCCCCCCCCCAASSKK..",
    "..KKSACCWWWWWWWWWWCCCCCCCCCCCCCACCCCCAASSKK..",
    "..KKSACCWWWWWWWWWWCCCCCCCCCCCAACCCCCCAASSKKK.",
    ".KKKAACCWWWWWWWWWCCCCCCCCCCAACCCCCCCCAAASSKK.",
    ".KKSACCWWWWWWWWWWCCCCCCCCCACCCCCCCCCCCAASSKK.",
    ".KKSACCWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCAASSKKK",
    "KKKAACCCWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCAAASSKK",
    "KKSAAACCCWWWWCCCCCCCCCCCCCCCCCCCCCCCCAAAASSKK",
    "KKSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSKKK",
    "KKKSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSSKK.",
    ".KKKSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSKKK.",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..",
    "...KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const cap = { x: 16, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKK..",
    "..KKbCCCCCCCCCCCCCbbQKK..",
    "..KKbCCCCCCCCCCCCCxbQKK..",
    ".KKKbxdddxxddxxxxxxbbKKK.",
    ".KKQbxdddxxddxxxxxxbbQKK.",
    ".KKQbxdddxxddxxxxxxbbQKK.",
    ".KKbxxdddxxddxxxxxxxbQKK.",
    ".KKbxxdddxxddxxxxxxxbbKK.",
    "KKKbxxdddxxddxxxxxxxbbKKK",
    "KKcdddddddddddcccccccccKK",
    "KKcdddddddddddcccccccccKK",
    "KKbbbbbbbbbbbbbbbbbbbbbKK",
    "KKbbbbbbbbbbbbbbbbbbbbbKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 13, 1, 1);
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
    const turn = pulse(t, 3, 19, 23, 40);
    const dy = -Math.round(4 * turn);
    paint(bottle);
    paint(cap, 0, dy);
    for (let i = 21; i <= 35; i++) {
      const k = (i + 15 - Math.round(14 * turn)) % 5;
      if (k < 2) {
        stroke(i, 2 + dy, i, 7 + dy, 1, k ? "c" : "d");
        if (k === 0 && i < 30) dot(i, 2 + dy, "W");
      }
    }
    return canvas;
  };
})();
return detergent_16bit;
},
function(){
const dustpan_16bit = (() => {
  // ちりとり　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 72;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2",
    W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371"
  };

  const scoop = { x: 6, y: 5, rows: [
    "...................KKKKKKKKKKK..................",
    "..............KKKKKKKKKKKKKKKKKK................",
    ".............KKKKKKKMEEEEPMMMKKKKK..............",
    "............KKKMEEEEEEEEEPPPMMMKKKKK............",
    "...........KKKMEEEEEEEEEEPPPPPMMMKKKKK..........",
    "..........KKKMEPPEEEEEEEEEEPPPPPMMMKKKKK........",
    ".........KKKMEPPPEEEEEEEEEEEEPPPPPPMMKKKKK......",
    "........KKKMEPPPEEEEEEEEEMEEEEEPPPPPPEMKKKKK....",
    ".......KKKMEPPPEEEEEEEEEMMEEEEEEEEPPPPPEMKKKK...",
    "......KKKMEPPPEEEEEEEEEMMEEEEEEEEEEEPPPPPEMKK...",
    ".....KKKMEPPPEEEEEEEEEMMMMMMMEEEEEEEEEPPPEMKKK..",
    "....KKKMEPPPEEEEEEEEEMMRRMMMMMMMEEEEEEEEEEEMKKK.",
    "...KKKMEPPPEEEEEEEEEMMRRPPPRRMMMMMMEEEEEEESSKKKK",
    "..KKKMEPPPEEEEEEEEEMMRPPPPPPPPRRRMMMMMMEESSSBBKK",
    ".KKKMEPPPEEEEEEEEEMMPPPPPPPPPPPPPRRRMMMMSSSBDDKK",
    "KKKMEPPPEEEEEEEEEMMPPPPPPPPPPPPPPPPRRRRSSSBDDDKK",
    "KKMEEPPEEEEEEEEMMMPPPPPPPPPPPPPPPRRRRRSSSBDDDBKK",
    "KKEEEEEEEEEEEEMMPPPPPPPPPPPPPPPRRRRRRSSSBDDDBKKK",
    "KKMEEEEEEEEEEMMPPPPPPPPPPPPPRRRRRRRRSSSBDDDBKKK.",
    "KKMMEEEEEEEEMMPPPPPPPPPPPPRRRRRRRRRSSSBDDDBKKK..",
    "KKMMMEEEEEEMMPPPPPPPPPPPPPRRRRRRRRSSSBDDDBKKK...",
    "KKMMMEEEEEMMRPPPPPPPPPPPPRRRRRRRRSSSBDDDBKKK....",
    "KKEMMMEEEMMRRPPPPPPPPPPPRRRRRRRRSSSBDDDBKKK.....",
    "KKEERMMEMMRRPPPPPPPPPPPPRRRRRRRSSSBDDDBKKK......",
    "KKMERRRMMRRRPPPPPPPPPPPRRRRRRRSSSBDDDBKKK.......",
    "KKMEERREERRRPPPPPPPPPPRRRRRRRSSSBDDDBKKK........",
    "KKKEERRREERPPPPPPPPPPRRRRRRRSSSBDDDBKKK.........",
    ".KKKEERREERPPPPPPPPPPRRRRRRSSSBDDDBKKK..........",
    ".KKMEERRRERRPPPPPPPPRRRRRRSSSBDDDBKKK...........",
    ".KKMEEERREERRPPPPPPPRRRRRSSSBDDDBKKK............",
    ".KKKKEERREERRRPPPPPPRRRRSSSBDDDBKKK.............",
    "..KKMEERRREERRRPPPPPRRRSSSBDDDBKKK..............",
    "..KKMEEERREERRRPPPPRRRSSSBDDDBKKK...............",
    "..KKMEEERRRERRRRPPPRRSSSBDDDBKKK................",
    "..KKKMEEERREERRRRPPRSSSBDDDBKKK.................",
    "...KKMEEERRRERRRRRPSSSBDDDBKKK..................",
    "...KKMEEEERREERRRRSSSBDDDBKKK...................",
    "...KKMKEEERREERRRSSSBDDDBKKK....................",
    "...KKKMEEEEEEEKRSSSBDDDBKKK.....................",
    "....KKMKEEEEEEKSSSBDDDBKKK......................",
    "....KKMMKKEEEESSSBDDDBKKK.......................",
    "....KKKMMMKKESSSBDDDBKKK........................",
    ".....KKKKMMKKSSBDDDBKKK.........................",
    "......KKKKMMKKBDDDBKKK..........................",
    "........KKKKMMBDDBKKK...........................",
    ".........KKKKKMKKKKK............................",
    "...........KKKKKKKK.............................",
    ".............KKK................................"
  ] };

  const grip = { x: -2, y: -2, rows: [
    ".......KKKK.................",
    "......KKKKKKKK..............",
    ".....KKKRRKKKKK.............",
    "....KKKRRPPRMKKK............",
    "...KKKRPPPWWRMKKK...........",
    "..KKKRRKKKWWWRMKKK..........",
    ".KKKRRKKKKKWWWRMKKK.........",
    "KKKRRKKKKKKKWWWRMKKK........",
    "KKRRRKKKKKKKPWWWRMKKK.......",
    "KKRRRKKKKKKKPPWWWRMKKK......",
    "KKRRRRKKKKKRRPPWWPRDKK......",
    "KKMRRRRKKKRRRPPPPPPRKKK.....",
    "KKDMRRRRRRRRRRPPPPPPRKKK....",
    "KKKDMMRRRRRRRRRPPPPPPRKKK...",
    ".KKKDDMRRRRRRRRRPPPPPPRKKK..",
    "..KKKKDMRRRRRRRRRPPPPPPRKKK.",
    "...KKKKDMRRRRRRRRRPPPPRMMKKK",
    ".....KKKDMMRRRRRRRRPRRMMDDKK",
    "......KKKDDMRRRRRRRRRMMDDKKK",
    ".......KKKDDMRRRRRRMMMDDKKK.",
    "........KKKKDMMRRRMMMDDKKK..",
    ".........KKKKDMMRMMMDDDKK...",
    "...........KKKDDMMMDDDKKK...",
    "............KKKDDMDDDKKK....",
    ".............KKKKDDDKKK.....",
    "..............KKKKDKKK......",
    "................KKKKK.......",
    ".................KKK........"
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
    const t = frame % 48;
    const tilt = pulse(t, 3, 15, 20, 32) + .32 * pulse(t, 32, 35, 36, 42);
    const rise = Math.round(4 * tilt);
    stretch(scoop, 25, 49, 1, 1 + .05 * tilt);
    paint(grip, 0, -rise);
    return canvas;
  };
})();
return dustpan_16bit;
}
]);
