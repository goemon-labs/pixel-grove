window.pixelBatch("1411-16bit",[
function(){
const testtube_16bit = (() => {
  // 試験管　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", Y: "#c8ff96", V: "#0a4533",
    N: "#0b753c", U: "#0faf4a", L: "#80f36b", b: "#0b61bb",
    d: "#39d9ff", n: "#9af5ff"
  };

  const tube = { x: -1, y: 1, rows: [
    "............................KKK................",
    "...........................KKKKKK..............",
    "..........................KKKSKKKK.............",
    ".........................KKKSACSKKK............",
    "........................KKKSACACSKKKK..........",
    "........................KKSACAAAASKKKK.........",
    ".......................KKKACCAAAAASSKKK........",
    "......................KKKSACAAAAAAAASKKKK......",
    ".....................KKKSACCAAAAAAAAASKKKK.....",
    "....................KKKSACCAAAAAAAAAAAASKKK....",
    "...................KKKSACCnAAAAAAAAAAAAASKKKK..",
    "...................KKSACWWAAAAAAAAAAAAAAASKKKK.",
    "..................KKKACWWWnAAAAAAAAAAAAACAASKKK",
    ".................KKKSCWWWnnnAAAAAAAAAAAACCAASKK",
    "................KKKSCWWWnnnnnAAAAAAAAAACCAASKKK",
    "...............KKKSACWWnnnnnnnAAAAAAAACCAASKKK.",
    "..............KKKSACWWWnnnnnnnnAAAAAACAAASKKK..",
    "..............KKSACWWWnnnnnnnnnnAAAAAAAASSKK...",
    ".............KKKACWWWnnnnnnnnnnnnAAAAAASSKKK...",
    "............KKKSCWWWnnnnnnnnnnnnnCAAAAASKKK....",
    "...........KKKSCWWWnnnnnnnnnnnnnnCCAAASKKK.....",
    "..........KKKSCWWWnnnnnnnnnnnnnnCCAAASKKK......",
    ".........KKKSCCWWnnnnnnnnnnnnnnCCAAASKKK.......",
    "........KKKSACWWWnnnnnnnnnnnnnCCAAASSKK........",
    "........KKSACWWWnnnnnnnnnnnnnCCAAASSKKK........",
    ".......KKKSCWWWnnnnnnnnnnnnnnCAAASSKKK.........",
    "......KKKSCWWWnnnnnnnnnnnnnnCCAASSKKK..........",
    ".....KKKSCWWWnnnnnnnnnnnnnnCCAAASKKK...........",
    "....KKKSCWWWnnnnnnnnnnnnnnCWAAASKKK............",
    "...KKKSCCWWnnnnnnnnnnnnnnCWAAASSKK.............",
    "...KKSCCWWWnnnnnnnnnnnnnnCWAASSKKK.............",
    "..KKKSCWWWnnnnnnnnnnnnnnCWCASSKKK..............",
    ".KKKSCWWWnnnnnnnnnnnnnnCWCASSKKK...............",
    "KKKSCCWWnnnnnnnnnnnnnnCCCASSKKK................",
    "KKSCCCCnnnnnnnnnnnnnnCCCCSSKKK.................",
    "KKSCCCnnnnnnnnnnnnnnnCCCSSKKK..................",
    "KKSCCCnnnnnnnnnnnnnnCCCSSSKK...................",
    "KKSCCCnnnnnnnnnnnnnCCCSSSKKK...................",
    "KKSCCnnnnnnnnnnnnnCCCSSSKKK....................",
    "KKSCCnnnnnnnnnnnnCCCASSKKK.....................",
    "KKSACnnnnnnnnnnnnCCCSSKKK......................",
    "KKSACCnnnnnnnnnnCCCSSKKK.......................",
    "KKSSACCnnnnnnnnCCCSSSKK........................",
    "KKKSACCCnnnnCCCCCSSSKKK........................",
    ".KKKSAACCCCCCCCASSSKKK.........................",
    "..KKKSSAAACCCASSSSKKK..........................",
    "...KKKSSSAAASSSSKKKK...........................",
    "....KKKKKSSSSSKKKKK............................",
    ".....KKKKKKKKKKKK..............................",
    "........KKKKKKK................................"
  ] };

  const rim = { x: 24, y: -1, rows: [
    ".....KKKKKK.............",
    "....KBBBBBBK............",
    "...KBBWWWWBBK...........",
    "..KBBCCCbbABBKK.........",
    "..KBCCbbbbbbABBK........",
    ".KBCCbbbbdbbbbBBK.......",
    "KBCCCCbbddddbbbBBK......",
    "KBAWWCCbbdddddbbABK.....",
    "KBAWWWCCbbdddddbbABKK...",
    "KBAAWWWCCCbdddddbbABBK..",
    "KBBAAWWWWCCbdddddbbAABK.",
    ".KBBAAWWWWCCbbdddbbbAABK",
    "..KBBBAAWWWCCbbdddbbCABK",
    "...KKBBAAWWWCCbbdddbCABK",
    ".....KBBAAWWCCCCbbbbCABK",
    "......KBBAAAACCCCbbCCABK",
    ".......KKBAAAAACCCCCABBK",
    ".........KBBAAAACCAABBK.",
    "..........KBBAAAAAABBK..",
    "...........KKBBAAABBK...",
    ".............KKKBBBK....",
    "................KKK....."
  ] };

  const liquid = { x: 4, y: 19, rows: [
    "..............NNNV..........",
    ".............NLLUUUNNNNV....",
    "............NLLLLLUUUUUUNNVV",
    "............LLLLLLLLUUUNNVV.",
    "...........NLLLLLLLUUUNNVV..",
    "..........NLLLLLLLUUUUNNVV..",
    ".........NLLLLLLLUUUUNNVV...",
    "........NLLLLLLLLUUUNNVV....",
    ".......NLLLLLLLLUUUNNVV.....",
    ".......NLLLLLLLUUUUNNV......",
    "......NLLLLLLLUUUUNNV.......",
    ".....NLLLLLLLUUUUNNVV.......",
    "....NLLLLLLLUUUUNNVV........",
    "...NLLLLLLLUUUUNNNV.........",
    "..NULLLLLLLUUUUNNV..........",
    "..NLLLLLLLUUUUNNV...........",
    ".NLLLLLLLUUUUNNVV...........",
    "NULLLLLLUUUUNNNV............",
    "NUULLLLUUUUUNNV.............",
    "NUULLLUUUUUNNV..............",
    "NUULUUUUUUNNV...............",
    "NNUUUUUUUNNN................",
    "NNUUUUUNNNNV................",
    "VNNUUNNNNNV.................",
    ".VNNNNNNVV..................",
    "..VVNNVV....................",
    "....VV......................"
  ] };

  const light = { x: 6, y: 19, rows: [
    "............WW",
    "...........WWW",
    "..........WWW.",
    "..........WW..",
    ".........WWW..",
    "........WWW...",
    ".......WWW....",
    "......WWW.....",
    "......WW......",
    ".....WWW......",
    "....WWW.......",
    "...WWW........",
    "..WWW.........",
    "..WW..........",
    ".WWW..........",
    "WWW...........",
    "WW............",
    "..............",
    "..............",
    "..............",
    "W.............",
    ".W............",
    "..............",
    "..............",
    ".....CCC......"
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(tube);
    const level = Math.round(23 + Math.sin(a));
    liquid.rows.forEach((row, j) => {
      const y = liquid.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = liquid.x + i;
        const depth = y - level - Math.round(1.2 * Math.sin(a * 2 + x * .43));
        if (depth >= 0 && row[i] !== ".") dot(x, y, depth < 2 ? "Y" : row[i]);
      }
    });
    for (const [delay, x, y] of [[0,10,39],[10,13,37],[17,19,34]]) {
      const age = (t + delay) % 24;
      const h = y - Math.round(age * .69);
      if (h <= level + 1 || age > 17) continue;
      const u = x + Math.round(age * .39 + Math.sin(age * .33));
      disk(u, h, age < 3 ? 1 : 2, "V");
      disk(u, h, 1, "L");
      dot(u, h - 1, "W");
    }
    paint(light);
    paint(rim);
    return canvas;
  };
})();
return testtube_16bit;
},
function(){
const conicalflask_16bit = (() => {
  // 三角フラスコ　12fps・52コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", n: "#9af5ff", f: "#46146e",
    g: "#7a20c9", h: "#ac4cfd", i: "#de9cff", u: "#ffddff"
  };

  const flask = { x: -2, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKK...............",
    ".............KKKKKKKKKKKKKKKKKKKKK..............",
    "............KKKSSSSSSSSSSSSSSSSSKKK.............",
    "...........KKKSWWWWWWWWWWWWWWWWWSKKK............",
    "...........KKBCCCCCCCCCCCCCCCCCCSBKK............",
    "...........KKBSCCCCCCCCCCAAAAAASSBKK............",
    "...........KKKBSSSSSSSSSSSSSSSSSBKKK............",
    "............KKKBBBBBBBBBBBBBBBBBKKK.............",
    ".............KKKBAAAAAAAAAAAAABKKK..............",
    "..............KKBAAAAAAAAAAAAABKK...............",
    "..............KKBAAAAAAAAAAAAABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    "..............KKBCWWnnnnnnnnCABKK...............",
    ".............KKKBCWWnnnnnnnnCABKKK..............",
    ".............KKBAWWWnnnnnnnnCCABKK..............",
    "............KKKBWWWnnnnnnnnnnCABKKK.............",
    "............KKBAWWnnnnnnnnnnnCCABKKK............",
    "...........KKKBWWWnnnnnnnnnnnnCABBKK............",
    "...........KKBAWWnnnnnnnnnnnnnCCABKKK...........",
    "..........KKKBWWWnnnnnnnnnnnnnnCCABKK...........",
    ".........KKKBCWWnnnnnnnnnnnnnnnnCABKKK..........",
    ".........KKBAWWWnnnnnnnnnnnnnnnnCCABKKK.........",
    "........KKKBWWWnnnnnnnnnnnnnnnnnnCABBKK.........",
    "........KKBAWWnnnnnnnnnnnnnnnnnnnCCABKKK........",
    ".......KKKBWWWnnnnnnnnnnnnnnnnnnnnCCABKKK.......",
    "......KKKBAWWnnnnnnnnnnnnnnnnnnnnnCCABBKK.......",
    "......KKBAWWWnnnnnnnnnnnnnnnnnnnnnnCCABKKK......",
    ".....KKKBCWWnnnnnnnnnnnnnnnnnnnnnnnnCCBBKK......",
    ".....KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnCCABKKK.....",
    "....KKKBCCCnnnnnnnnnnnnnnnnnnnnnnnnnnCCABKKK....",
    "....KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABBKK....",
    "...KKKBCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABKKK...",
    "..KKKBCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCBBKKK..",
    "..KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABBKK..",
    ".KKKBCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABKKK.",
    ".KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABBKK.",
    "KKKBCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABKKK",
    "KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCABBKK",
    "KKBACCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCAABKK",
    "KKBCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAABKK",
    "KKBCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAABKK",
    "KKBACCCCCCCCCCCCCCCCCCCnnnnnnnnnnnnnnnnnCCCAABKK",
    "KKBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABKK",
    "KKKBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAABKKK",
    ".KKKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBKKK.",
    "..KKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const fluid = { x: 3, y: 18, rows: [
    "..............hhhhhhhh................",
    ".............hiiiiiihhh...............",
    ".............iiiiiiihhh...............",
    "............hiiiiiihhhhh..............",
    "............iiiiiiihhhhhg.............",
    "...........hiiiiiiihhhhhh.............",
    "..........fiiiiiiihhhhhhhg............",
    "..........hiiiiiiihhhhhhhhf...........",
    ".........hiiiiiiiihhhhhhhhg...........",
    ".........hiiiiiiihhhhhhhhhhg..........",
    "........hiiiiiiiihhhhhhhhhhgf.........",
    ".......fhiiiiiiiihhhhhhhhhhhg.........",
    ".......hiiiiiiiihhhhhhhhhhhhhg........",
    "......fhiiiiiiiihhhhhhhhhhhhhgf.......",
    ".....fhiiiiiiiiihhhhhhhhhhhhhhg.......",
    ".....fhiiiiiiiihhhhhhhhhhhhhhhgf......",
    "....fhiiiiiiiiihhhhhhhhhhhhhhhhgf.....",
    "....hhiiiiiiiiihhhhhhhhhhhhhhhhgg.....",
    "...fhiiiiiiiiihhhhhhhhhhhhhhhhhhgf....",
    "..fhhiiiiiiiiihhhhhhhhhhhhhhhhhhggf...",
    "..fhiiiiiiiiihhhhhhhhhhhhhhhhhhhhgg...",
    ".fhhiiiiiiiihhhhhhhhhhhhhhhhhhhhhggf..",
    ".fhiiiiiiiihhhhhhhhhhhhhhhhhhhhhhhggf.",
    "fhhiiiiiiihhhhhhhhhhhhhhhhhhhhhhhgggf.",
    "fgiiiihhhhhhhhhhhhhhhhhhhhhhhhhhhggggf",
    "fggghhhhhhhhhhhhhhhhhhhhhhhhhhhhggggff",
    "ffggggggggggggggggggggggggggggggggggf.",
    ".ffggggggggggggggggggggggggggggggggff.",
    "..ffffffffffffffffffffffffffffffffff.."
  ] };

  const light = { x: 4, y: 25, rows: [
    "........WW........................",
    ".......WWW........................",
    ".......WW..................C......",
    "......WWW...................C.....",
    "......WW....................C.....",
    ".....WWW.....................C....",
    ".....WW......................C....",
    "....WWW.......................C...",
    "...WWW........................C...",
    "...WW..........................C..",
    "..WWW.............................",
    "..WW..............................",
    ".WWW..............................",
    ".WW...............................",
    "..................................",
    "..................................",
    "WW..............................C.",
    "WW.......................iiiiiiiiC",
    "WW.......................iiiiiiii.",
    "WW................................",
    "...WWWWWWWWWW....................."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const a = t * Math.PI / 26;
    paint(flask);
    fluid.rows.forEach((row, j) => {
      const y = j + fluid.y;
      for (let i = 0; i < row.length; i++) {
        const x = i + fluid.x;
        const wave = (x - 21) * Math.sin(a * 2) * .26 + 1.4 * Math.cos(x * .23 + a * 2);
        const depth = y - 30 - Math.round(wave);
        if (row[i] === "." || depth < 0) continue;
        dot(x, y, depth === 0 ? "u" : depth < 3 ? "i" : row[i]);
      }
    });
    for (const [side, delay] of [[1,0],[-1,13]]) {
      const fall = (t + delay) % 26;
      if (fall < 5 || fall > 17) continue;
      const y = 23 + Math.round((fall - 5) * .68);
      const x = 21 + side * Math.round(2 + (y - 17) * .59);
      disk(x, y, 1, "g");
      dot(x, y - 1, "i");
    }
    paint(light);
    return canvas;
  };
})();
return conicalflask_16bit;
},
function(){
const beaker_16bit = (() => {
  // ビーカー　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4",
    C: "#dbf3ff", W: "#fffffc", b: "#0b61bb", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };

  const beaker = { x: -2, y: -2, rows: [
    "...............KKKKKKKKKKKKK...................",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".....KKKKKKKKKKKCCCCCCCCCCCKKKKKKKKKKKKK.......",
    "...KKKKKKCCCCCCCSSSSSSSSSSSCCCCCCCKKKKKKKKKKKK.",
    "..KKKKCCCCSSSSSSSSSSSSSSSSSSSSSSSCCCCCCKKKKKKKK",
    ".KKKCCCSSSSSSSSSAAAAAAAAAAASSSSSSSSSCCCCCCCCCKK",
    "KKKCCCSSSSAAAAAAAAAAAAAAAAAAAAAAASSAAAAAAACCCKK",
    "KKCCCSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACBCKK",
    "KKACCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCBBCKKK",
    "KKKACCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCBBCSKKK.",
    ".KKAAACCCCAAAAAAAAAAAAAAAAAAAAAAACCCCCCCAASKK..",
    ".KKSCAAAACCCCCCCAAAAAAAAAAACCCCCCCCAAACAASKKK..",
    ".KKSCCCAAAAAAAAACCCCCCCCCCCAAAAAAAAACCAASKKK...",
    ".KKSCCCCnnAAAAAAAAAAAAAAAAAAAAAAAnnCCCAASKK....",
    ".KKSCCCCnnnnnnnnAAAAAAAAAAAnnnnnnnnCCAASKKK....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCAASKK.....",
    ".KKSACCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCAASKK.....",
    ".KKSSCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCAASSKK.....",
    ".KKKSSCCCCnnnnnnnnnnnnnnnnnnnnnnnCAAASSKKK.....",
    "..KKKSSACCCCCCCCnnnnnnnnnnnCCCCCAAAASSKKK......",
    "...KKKSSSAAACCCCCCCCCCCAAAAAAAAAASSSSKKK.......",
    "....KKKKSSSSSAAAAAAAAAAAAAAASSSSSSSKKKK........",
    ".....KKKKKKSSSSSSSSSSSSSSSSSSSSKKKKKKK.........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "..........KKKKKKKKKKKKKKKKKKKKKK..............."
  ] };

  const markings = { x: 4, y: 1, rows: [
    "...WWWWWWWW....................",
    "...WWWWWWWW....................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    ".WWWWWW........................",
    ".WWWWWW........................",
    "...............................",
    "...............................",
    "WW.............................",
    "WW.............................",
    "WW.C..............WWWWWWWWWB...",
    "WW.C..............BBBBBBBBBB...",
    "WW.C...........................",
    "WW.C...........................",
    "WW.C...........................",
    "WW.C...................WWWWB...",
    "WW.C...................BBBBB...",
    "WW.C...........................",
    "WW.C...........................",
    "WW.C...........................",
    "WW.C..............WWWWWWWWWB...",
    "WW................BBBBBBBBBB...",
    "WW.............................",
    "WW.............................",
    "WW.............................",
    "WW.....................WWWWB..C",
    "WW.....................BBBBB..C",
    "WW............................C",
    "WW............................C",
    "WW............................C",
    "WW................WWWWWWWWWB..C",
    "WW................BBBBBBBBBB..C",
    "WW............................C",
    "WW............................C",
    "WW............................C",
    "WW............................C",
    "..............................C",
    "...............................",
    "...............................",
    "...............................",
    ".....WWWW......................",
    ".....WWWWWWW...................",
    "........WWWW..................."
  ] };

  const water = { x: 3, y: 22, rows: [
    "..dddd...........................",
    "..dddddddddd.....................",
    "..dddddddddddddd.................",
    "..dddddddddddddd.................",
    "..dddddddddddddd.................",
    "..ddddddddddddd..................",
    "..ddddddddddddd..................",
    "..ddddddddddddd..................",
    "..ddddddddddddd..................",
    "..ddddddddddddd..................",
    "..ddddddddddddd..................",
    "..ddddddddddddccccccc............",
    "..ddddddddddddcccccccccccc.......",
    "..ddddddddddddccccccccccccccc....",
    "..ddddddddddddccccccccccccccccc..",
    ".bddddddddddddcccccccccccccccccb.",
    ".cdddddddddddccccccccccccccccccc.",
    "bbdddddddddddccccccccccccccccccbb",
    ".bcddddddddddccccccccccdddddcccb.",
    ".bbbcdddddddcccccccccccdddddcbbb.",
    "...bbbbdddccccccccccccccccbbbb...",
    "......bbbbbbcccccccccbbbbbb......",
    "............bbbbbbbbb............"
  ] };

  const surface = { x: 3, y: -5, rows: [
    "..........nnnnnnnnnnnd...........",
    "....nnnnWWWnnnnnnnnnnnnnnnnd.....",
    "..nnnWWWWWWnnnnnnnnnnnnnnnnnndd..",
    ".nnnnWWWWnnnnnnnnnnnnnnnnnnnnndd.",
    "ddnnnnnnnnnnnnnnnnnnnnnnnnnnndddd",
    "bdddnnnnnnnnnnnnnnnnnnnnnnndddddb",
    ".bddddddddnnnnnnnnnnnddddddddddb.",
    "..bbbdddddddddddddddddddddddbbb..",
    ".....bbbbbbdddddddddddbbbbbb.....",
    "...........bbbbbbbbbbb..........."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(beaker);
    const level = 22 - Math.round(2 * Math.sin(t * Math.PI / 27));
    for (let y = level; y < 40; y++) {
      span(3, y, 33, "b");
      span(4, y, 29, "c");
    }
    paint(water);
    paint(surface, 0, level);
    const ripple = (t % 27) / 27;
    if (ripple > .1 && ripple < .93) {
      const width = Math.round(13 * ripple), height = Math.ceil(3 * ripple);
      for (let x = -width; x <= width; x++) {
        const h = Math.round(height * Math.sqrt(1 - (x / width) ** 2));
        dot(18 + x, level - 1 - h, "d");
        dot(18 + x, level - 1 + h, "W");
      }
    }
    paint(markings);
    return canvas;
  };
})();
return beaker_16bit;
},
function(){
const microscope_16bit = (() => {
  // 顕微鏡　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", R: "#f43c49",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", a: "#183783",
    c: "#128fea"
  };

  const frameBody = { x: -2, y: 5, rows: [
    ".............KKKKKKK.........................",
    "...........KKKKKKKKKKKKK.....................",
    ".........KKKKKBBBBBKKKKKK....................",
    ".......KKKKKBBSSSSBBBBBKKK...................",
    "......KKKKBBSSSCCCCSSBBBKK...................",
    ".....KKKBBCCCCCCCCCSSSBBKKK..................",
    ".....KKBSCCCCCCCCCCCSSSBBKKK.................",
    "....KKKSCWWCCCCCCCCCSSSBBBKK.................",
    "...KKKBCWWWCCCCCCCSSSSSSBBKKK................",
    "..KKKBCWWWCCCCCSSSSSSSSBBBBKK................",
    "..KKBCCWWCCCSSSSSSSSSBBBBBKKK................",
    ".KKKBCWWWCCSSBBBBBBBBBBBKKKK.................",
    ".KKBCWWWCCSSBBBBBBBBBBKKKKK..................",
    ".KKBCWWCCCSSBBBKKBBBKKKKK....................",
    ".KKBCCCCCSSBBBKKKKKKKKK......................",
    ".KKBCCCCCSSBBKKKKKKKK........................",
    ".KKCCCCCSSSBBKK..............................",
    ".KKCCCCCSSSBBKK..............................",
    ".KKCCCCCSSSBBKK..............................",
    ".KKBCCCCSSSBBKK..............................",
    ".KKBCCCCSSSBBKK..............................",
    ".KKBBCCSSSSBBKK..............................",
    ".KKKBCCSSSSBBKK..............................",
    "..KKBCCSSSSBBKKK.............................",
    "..KKKBCSSSSBBBKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKBCSSSSBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "...KKKBSAASSBBBKDAAAAAAAAAAAAAAAAAAAADDKKKK..",
    "....KKBBAAASDDKSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    "....KKKBBAAADDDKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".....KKBBBAADDDDDDDDDDDDDDDDDDDDDDDDDDKKKK...",
    ".....KKKBBSAAASSSBBBBKKKKKKKKKKKKKKKKKKKK....",
    "......KKKBBSAAASSSBBBBKKKKKKKKKKKKKKKKK......",
    ".......KKKBBSAAASSSBBBKKKKKKKKKKKKKKK........",
    "........KKKBBSAASSSBBBBKKKKKKKKKKKKKKKK......",
    ".......KKKKKSSSSSSSBBBDSSSKKKKKSSBDKKKKK.....",
    ".....KKKKKCCCCCCCCCCCCDBSSSSSSSSBBDCCCKKK....",
    "...KKKKKCCCCCCCCCCCCCCCDBBBBBBBBBDCCCCCKKK...",
    "..KKKKCCCCCCCCCCCCCCCCCCDDDDDDDDDCCCCCCCKKK..",
    ".KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK.",
    "KKKCCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCKKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBDKK",
    "KKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const scope = { x: 11, y: -2, rows: [
    ".................KKKKKK........",
    "................KKKKKKKK.......",
    "................KKKBBKKKK......",
    "..............KKKKKBBBKKKK.....",
    ".............KKKKCKKBBBKKKK....",
    "............KKKKKWKKKBBBKKKK...",
    "..........KKKKCKKKWKKKBBBKKKK..",
    ".........KKKKCCWKKKCKKKBBBKKKK.",
    "........KKKCCWWWWKKKSKKKBBBKKKK",
    ".....KKKKKCCWWWWCCKKKSKKKBBBKKK",
    "....KKKKKCCWWWCCCSSKKKDKKKBBKKK",
    "....KKBBBBWWWCCCSSSSKKKDKKKKKKK",
    "...KKKBBBBBBBBBBBSSDDKKKKKKKKKK",
    "..KKKBCCCCCCCCCCCBDDDKKKKKKKKKK",
    "..KKDSSSSSSSSSSSSBDDKKKKKKKKKK.",
    "..KKDSSSSSSSSSSSSBDKKKKKK......",
    "..KKDSSSSSSSSSSSSBDKK..........",
    "..KKDBSSSSSSSSSSBBDKKKK........",
    ".KKKKDBBBBBBBBBBBDKKKKKK.......",
    ".KKBBBBBDDDDDDDDDDDDSSKKK......",
    ".KKBBBBBDDDDDBSSBDSSSSSKKK.....",
    "KKKBBBBBDDDDBWWWWBSWSSSSKKK....",
    "KKBBBBBKKKKKBAAASBKSWSGSSKKK...",
    "KKBBBBBKKKKKBAAASBKSSGSSSSKK...",
    "KKBBBBBKK.KKRRRRRRKKGSWSSKKK...",
    "KKKKKKKKK.KKBSASSBKKSSSSKKK....",
    ".KKKKKKK..KKKKKKKKKKKSSKKK.....",
    "..........KKKKKKKKKKKKKKK......",
    "..........KKKKKKKKKKKKKK.......",
    "...........KKKKKKKK............"
  ] };

  const knob = { x: 4, y: 10, rows: [
    "......KKKKK......",
    "....KKBBBBBKK....",
    "...KBSSSSSBBBK...",
    "..KSAAADDDSSBBK..",
    ".KSAADDcccDDSBDK.",
    ".KSADDcccccDDBBK.",
    "KSSADcccccccDSBK.",
    "KSSDacccccccaDBDK",
    "KSSDacccccccaDBDK",
    "KDSDaacccccaaDBDK",
    ".KSSDaacccaaDBDK.",
    ".KDSDDaaaaaDDBDK.",
    ".KDDBDDaaaDDBDDK.",
    "..KDDDBDDDBDDDK..",
    "...KDDDDDDDDDK...",
    "....KKKDDDKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 60;
    const focus = pulse(t, 4, 17, 22, 35) + .5 * pulse(t, 34, 40, 44, 51);
    paint(frameBody);
    paint(scope, 0, Math.round(focus * 3));
    paint(knob);
    const a = focus * 4 - 2.6;
    stroke(12, 18, 12 + Math.round(3 * Math.cos(a)), 18 + Math.round(3 * Math.sin(a)), 2, "C");
    span(22, 37, 9, focus < .3 ? "c" : focus < .75 ? "G" : "Y");
    if (focus > .55) {
      span(23, 36, 7, "Y");
      span(24, 36, 5, "W");
      span(24, 38, 5, "I");
    }
    if (focus > .86) span(23, 31, 6, "W");
    return canvas;
  };
})();
return microscope_16bit;
},
function(){
const balance_16bit = (() => {
  // 天秤　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", F: "#fff8cd"
  };

  const central = { x: 11, y: -2, rows: [
    "............KKKKK............",
    "...........KKKKKKK...........",
    "..........KKKGGGKKK..........",
    ".........KKKYYYGGKKK.........",
    "........KKKYFFYYGGKKK........",
    "........KKHGYYYGGGHKK........",
    "........KKHGGGGGGGHKK........",
    "........KKHHGGGGGHHKK........",
    "........KKKHHGGGHHKKK........",
    ".........KKKHHGGGKKK.........",
    "..........KKKHGGGKK..........",
    "..........KKKKGGGKK..........",
    "..........KKHTGGGKK..........",
    "..........KKHTGGGKK..........",
    "..........KKHTGGGKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    "..........KKHYTTHKK..........",
    ".........KKKHYTTHKKK.........",
    "........KKKHOOOOOHKKK........",
    "........KKHYYYYYYYHKK........",
    "........KKHOTTTTOOHKK........",
    "........KKHHOOOOOHHKK........",
    "........KKKHHHHHHHKKK........",
    "........KKKKHYTTHKKKK........",
    ".......KKKKHHTTTHHKKKK.......",
    "......KKKJJJJJJJJJJJKKK......",
    ".....KKKJYYYYYYYYYYYJKKK.....",
    ".....KKHGGGGGGGGGGGGJHKK.....",
    "...KKKKHGGGGGGGGGGGGJHKKKK...",
    "..KKKKKHJGGGGGGGGGGJJHKKKKK..",
    ".KKKOOOOOOOOOOOOOOOOOOOOOKKK.",
    "KKKOGFFFFFFFFGGGGGGGGGGGGOKKK",
    "KKHOYYYYYYYYYYYYYYYYYYYYOOHKK",
    "KKKHOOOOOOOOOOOOOOOOOOOOOHKKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const bow0 = { x: 7, y: 3, rows: [
    "............................KKKKKKK...",
    "..........................KKHHHHHHHK..",
    ".................K......KKHHYYGGGGHHK.",
    "................KHKK..KKHYYYGGGGGJJJK.",
    "...............KHGGHKKHYYGGGGHHGYYYGHK",
    "...............KGGGGGHHGGGGHHHHHHGGGHK",
    "......KKKKKKKKKHGGGGGGGGGGHHKKHHHGGGK.",
    ".....KHHHHHHHHHGGGGGGGGGHHKK..KKKKHK..",
    "....KHHYGGGGGGGGGGGGGGHHHK........K...",
    "...KHHYGGFFFFFGGGGGGGGHKK.............",
    "..KHGYGGGGGGGGGGGGGGGHHK..............",
    ".KHGYGGHHHHHHHHGGGGGGHK...............",
    ".KHYGGHHKKKKKKKKHGGGHHK...............",
    ".KJJJHKK........KHHGHHK...............",
    "KYYYGK...........KKHHK................",
    "KHGGGHK............KHK................",
    ".KGGGK..............K.................",
    "..KHK.................................",
    "...K.................................."
  ] };

  const bow1 = { x: 7, y: 3, rows: [
    ".............................KKK......",
    "...........................KKHHHKKK...",
    ".................K.......KKHHYGHHHHK..",
    "................KHKK...KKHHYYGGGGGHK..",
    "...............KHGGHKKKHHYYGGGGGGJJJK.",
    "...............KGGGGGHHYYGGGGHHGYYYGK.",
    "......KKKKKKKKKHGGGGGGGGGGGHHKHHHGGGHK",
    ".....KHHHHHHHHHGGGGGGGGGGHHKK.KKHGGGHK",
    "...KKHHYGFFFFFGGGGGGGGGHHKK.....KKHKK.",
    "..KHHGYGGGGGGGGGGGGGGGHKK.........K...",
    ".KHGYYGGGGGGGGGGGGGGGHHK..............",
    ".KHYGGGHHHHHHHHGGGGGGHK...............",
    ".KJJJHHKKKKKKKKKHGGGHHK...............",
    "KYYYGKK.........KHHGHHK...............",
    "KHGGGHK..........KKHHK................",
    "KHGGGK.............KHK................",
    ".KKHK...............K.................",
    "...K.................................."
  ] };

  const bow2 = { x: 7, y: 4, rows: [
    "............................KKKK......",
    ".................KK.......KKHHHHKKK...",
    "................KHHKK...KKHHYYGGHHHK..",
    "...............KHGGHHKKKHHYYGGGGGGGK..",
    "......KKKK.....KGGGGGHHHYYGGGGGGGJJJK.",
    ".....KHHHHKKKKKHGGGGGGGGGGGGGHHHYYYGK.",
    "...KKHHYGGGHHHHGGGGGGGGGGGHHKKKHHGGGHK",
    "..KHHGYGGFFFFFGGGGGGGGGHHHKK...KKGGGHK",
    ".KHGYYGGGGGGGGGGGGGGGGHHKK.......KHKK.",
    ".KGYGGGHHHHGGGGGGGGGGHHK..........K...",
    ".KJJJHHKKKKHHHHGGGGGGHK...............",
    "KYYYGKK....KKKKHHGGGHHK...............",
    "KHGGGHK........KHHHGHK................",
    "KHGGGK..........KKHHHK................",
    ".KKHK.............KHK.................",
    "...K...............K.................."
  ] };

  const bow3 = { x: 6, y: 5, rows: [
    "..................K..........KKKK......",
    ".................KHKK......KKHHHHKKKK..",
    "........KK......KHHGHKK..KKHHYYYGHHHHK.",
    "......KKHHKKKK..KHGGGHHKKYYYYGGGGGGGHK.",
    "....KKHHYGHHHHKKHGGGGGGHHGGGGGGGGGJJJK.",
    "...KHHGYGGFFGGHHGGGGGGGGGGGGGGHHHYYYGHK",
    "..KHGYYGGGGGFFFGGGGGGGGGGGGHHKKKHHGGGHK",
    "..KGYGGGHHHHGGGGGGGGGGGGHKKKK...KKGGGHK",
    ".KJJJGHHKKKKHHHHGGGGGGGHK.........KHKK.",
    "KYYYGHKK....KKKKHGGGGGHK...........K...",
    "KHGGGHK.........KHHGGGHK...............",
    ".KGGGK...........KHHGHK................",
    "..KHK.............KHHHK................",
    "...K...............KHK.................",
    "....................K.................."
  ] };

  const bow4 = { x: 6, y: 5, rows: [
    "...................K..........KKK......",
    "..................KHK.......KKHHHKK....",
    ".......KKKKK....KKHGHKK..KKKHHYYHHHKK..",
    ".....KKHHHHHKKKKHHGGGHHKKHHYYYGGGGHHHK.",
    "...KKHHGYGGGHHHHGGGGGGGHHYYGGGGGGGGGHK.",
    "..KHGGYYGGFFFFFGGGGGGGGGGGGGGGHHGGJJJK.",
    "..KGYYGGGGGGGGGGGGGGGGGGGGGHHKKHHYYYGHK",
    ".KJJJGGHHHHHGGGGGGGGGGGGHHHKK..KKHGGGHK",
    "KYYYGHHKKKKKHHHHGGGGGGHHHKK......KGGGHK",
    "KHGGGHK.....KKKKHGGGGGHKK.........KHKK.",
    "KHGGGK..........KHGGGHK............K...",
    ".KKHK...........KHHGHHK................",
    "...K.............KHHHK.................",
    "..................KHK..................",
    "...................K..................."
  ] };

  const bow5 = { x: 6, y: 5, rows: [
    "...................K...................",
    ".......KKK........KHK.........KKK......",
    ".....KKHHHKKKK..KKHGHKK...KKKKHHHKK....",
    "...KKHHGYGHHHHKKHHGGGHHKKKHHHYYYHHHKK..",
    "..KHGGYYGGFFGGHHGGGGGGGHHYYYYGGGGGHHHK.",
    "..KGYYGGGGGGFFFGGGGGGGGGGGGGGGGGGGGGHK.",
    ".KJJJGGHHHGGGGGGGGGGGGGGGGGGGHHHGGJJJK.",
    "KYYYGHHKKKHHHHGGGGGGGGGGGHHHHKKHHYYYGHK",
    "KHGGGHK...KKKKHHGGGGGGHHHKKKK..KKHGGGHK",
    "KHGGGK........KKHGGGGGHKK........KGGGHK",
    ".KKHK...........KHGGGHK...........KHKK.",
    "...K............KHHGHHK............K...",
    ".................KHHHK.................",
    "..................KHK..................",
    "...................K..................."
  ] };

  const bow6 = { x: 6, y: 5, rows: [
    ".......KKK.........K...................",
    ".....KKHHHKK......KHK..................",
    "...KKHHGYGHHKK..KKHGHKK.....KKKKK......",
    "..KHGGYYGGFGHHKKHHGGGHHKKKKKHHHHHKK....",
    "..KGYYGGGGGFFGHHGGGGGGGHHYYYYYYYHHHKK..",
    ".KJJJGGHHHGGGFFGGGGGGGGGGGGGGGGGGGHHHK.",
    "KYYYGHHKKKHHGGGGGGGGGGGGGGGGGGGGGGGGHK.",
    "KHGGGHK...KKHHGGGGGGGGGGGGGHHHHHGGJJJK.",
    "KHGGGK......KKHHGGGGGGHHHHHKKKKHHYYYGHK",
    ".KKHK.........KKHGGGGGHKKKK....KKHGGGHK",
    "...K............KHGGGHK..........KGGGHK",
    "................KHHGHHK...........KHKK.",
    ".................KHHHK.............K...",
    "..................KHK..................",
    "...................K..................."
  ] };

  const bow7 = { x: 6, y: 5, rows: [
    ".......KKK..........K..................",
    "...KKKKHHHKK......KKHK.................",
    "..KHGGGYYGHHKK..KKHGHHK................",
    "..KGYYYGGGFFHHKKHHGGGHHK....KKKKK......",
    ".KJJJGGGGGGGFFFHGGGGGGHKKKKKHHHHHKK....",
    "KYYYGGHHHHGGGGGGGGGGGGGHHYYYYYYYHHHKK..",
    "KHGGGHKKKKHHHHGGGGGGGGGGGGGGGGGGGGHHHK.",
    "KHGGGK....KKKKHHGGGGGGGGGGGHHHHHGGGGHK.",
    ".KKHK.........KKGGGGGGHHHHHKKKKHHGJJJK.",
    "...K...........KHGGGGHHKKKK....KHYYYGK.",
    "................KGGGHHK.........KHGGGHK",
    "................KHGHHK...........KGGGK.",
    ".................KHHK.............KHK..",
    ".................KHK...............K...",
    "..................K...................."
  ] };

  const bow8 = { x: 6, y: 4, rows: [
    ".......KKK............................",
    "....KKKHHHKK.......KK.................",
    "...KHGGYYYHHKK...KKHHK................",
    "..KHYYYGGGGFHHKKKHHGGHK...............",
    ".KJJJGGGGGGGFFHHHGGGGGHK....KKKKK.....",
    "KYYYGGHHHHGGGGFGGGGGGGGKKKKKHHHHHK....",
    "KHGGGHKKKKHHGGGGGGGGGGGHHYYYYYYYHHKK..",
    "KHGGGK....KKHHGGGGGGGGGGGGGGGGGGGHHHK.",
    ".KKHK.......KKHHGGGGGGGGGGGGGGGGGGGHHK",
    "...K..........KKGGGGGGGGGGGHHHHHGGGGHK",
    "...............KHGGGGGHHHHHKKKKHHJJJHK",
    "................KGGGGHHKKKK...KHYYYGHK",
    "................KHGHHHK........KHGGGHK",
    ".................KHHKK..........KGGGHK",
    ".................KHK.............KHKK.",
    "..................K...............K..."
  ] };

  const bow9 = { x: 6, y: 3, rows: [
    ".......KKK............................",
    "....KKKHHHKK..........................",
    "...KHGGGYYHHKK......K.................",
    "..KHGYYYGGGGHHKK..KKHK................",
    ".KJJJGGGGGGFGHHHKKHGGHK...............",
    "KYYYGGHHHHGGFFGHHGGGGGHK..............",
    "KHGGGHHKKHHHGGFGGGGGGGGKKKKKKKKKK.....",
    "KHGGGKK..KKHHGGGGGGGGGGHHHHHHHHHHK....",
    ".KKHK......KKHHGGGGGGGGGGYYYYYYYHHKK..",
    "...K.........KKHGGGGGGGGGGGGGGGGGHHHK.",
    "..............KHGGGGGGGGGGGGGGGGGGGHHK",
    "...............KHGGGGGHHHHHHHHHHGGGGHK",
    "...............KHGGGGHKKKKKKKKKHHJJJHK",
    "...............KHHGHHK.........KYYYGHK",
    "................KHHKK..........KHGGGHK",
    "................KHK.............KGGGHK",
    ".................K...............KHKK.",
    "..................................K..."
  ] };

  const bow10 = { x: 6, y: 3, rows: [
    "....KKKKKKK...........................",
    "...KHHHHHHHKK.........................",
    "..KHHGGGYYHHHK......K.................",
    ".KJJJYYYGGGFHHKK..KKHK................",
    "KYYYGGGGGGGGFHHHKKHGGHK...............",
    "KHGGGHHHHHGGGFFHHGGGGGHK..............",
    ".KGGGKKKKKHHGGGFGGGGGGGKKKKK..........",
    "..KHK.....KKHGGGGGGGGGGHHHHHKKKKK.....",
    "...K........KHHGGGGGGGGGGYYYHHHHHK....",
    ".............KKHGGGGGGGGGGGGYYYYHHKK..",
    "..............KHGGGGGGGGGGGGGGGGGHHHK.",
    "...............KHGGGGGHHHHHGGGGGGGGHHK",
    "...............KHGGGGHKKKKKKKKHHGGGGHK",
    "...............KHHGHHK........KHHJJJHK",
    "................KHHKK..........KYYYGK.",
    "................KHK............KHGGGHK",
    ".................K..............KGGGK.",
    ".................................KHK..",
    "..................................K..."
  ] };

  const pivot = { x: 20, y: 6, rows: [
    "....KKK....",
    "...KGGGK...",
    "..KYYYGGK..",
    ".KYFEEEGGK.",
    "KHGPPPRGGHK",
    "KHGMRRRMGHK",
    "KHHGRRRGHHK",
    ".KHHGMGHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  const pan = { x: -10, y: -3, rows: [
    "......KKKKKKKKK......",
    "..KKKKJJJJJJJJJKKKK..",
    ".KJJJJGGGGGGGGGJJJJK.",
    "KJFFFFGGGGGGGGGGGGGJK",
    "KHFFFFFFFGGGGGGJJJJHK",
    ".KHGGFFFFJJJJJJGOOOHK",
    ".KHGGYYYYGGGGGGOOOHK.",
    ".KHOGGYYYGGGGGGOOOHK.",
    "..KHOGGGYYGGGGGOOHK..",
    "...KHHOOOOOOOOOHHK...",
    "....KHHHHHHHHHHHK....",
    ".....KKKKKKKKKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    paint(central);
    const swing = Math.sin(t * Math.PI / 18) * (1 - t / 72) ** 1.18;
    const shift = Math.round(swing * 6);
    for (const side of [-1, 1]) {
      const x = 25 + side * 16, y = 13 + side * shift;
      for (const spread of [-8, 8]) {
        stroke(x, y, x + spread, y + 15, 2, "K");
        stroke(x, y, x + spread, y + 15, 1, "T");
      }
      paint(pan, x, y + 15);
    }
    paint([bow0, bow1, bow2, bow3, bow4, bow5, bow6, bow7, bow8, bow9, bow10][shift + 5]);
    paint(pivot);
    return canvas;
  };
})();
return balance_16bit;
},
function(){
const atom_16bit = (() => {
  // 原子　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", a: "#153b84", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };

  const electron = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KcccK..",
    ".KdWWccK.",
    "KaWWWccaK",
    "KadddccaK",
    "KaacccaaK",
    ".KaaaaaK.",
    "..KaaaK..",
    "...KKK..."
  ] };

  const nucleus = { x: -8, y: -8, rows: [
    ".........KKK.....",
    "....KKK.KGGGK....",
    "...KRRRKYYYGGK...",
    "..KPWWRRFFYYGGK..",
    ".KMPWWRRMYYGGGHK.",
    ".KMPPPRRMGGGGGHK.",
    ".KMMRRRMMGGGGHHK.",
    ".KPMMMMMHGMMMHK..",
    "KMRPMMMRHMRRRMK..",
    "KMRRRRGGGPWWRRMK.",
    "KMMRRYFFGGWWRRMMK",
    ".KMMJYFFGGJPRRMMK",
    "..KMJYYYGGJRRMMMK",
    "...KJJGGGJJMMMMK.",
    "....KJJJJJMMMMK..",
    ".....KJJJKMMMK...",
    "......KKK.KKK...."
  ] };

  const orbits = { x: -25, y: -22, rows: [
    "............KKKKKKKK...........KKKKKKKK............",
    "...........KKccccccKKK.......KKKnnnnncKK...........",
    "..........KKnKKKKKKccKKK...KKKnnKKKKKKcKK..........",
    "..........KnnK....KKcccKK.KKnnnKK....KccK..........",
    "..........KnKK.....KKKccKKKnnKKK.....KKcK..........",
    ".........KKnK........KKccKnnKK........KcKK.........",
    ".........KnnK.........KKcnnKK.........KccK.........",
    ".........KnKK.........KKnncKK.........KKcK.........",
    ".........KnKK........KKnnKccKK........KKcK.........",
    ".........KnnK........KnnKKKccK........KccK.........",
    ".........KKnK.......KKnKK.KKcKK.......KcKK.........",
    "..........KnK......KKnKK...KKcKK......KcK..........",
    "..........KnKKKKKKKKnKKKKKKKKKcKKKKKKKKcK..........",
    ".........KKnKKcccccnnccccccccccccccccKKcKK.........",
    ".......KKKcncccKKKKnKKKKKKKKKKKcKKKKcccccKKK.......",
    "....KKKKcccKnKKKKKnKKKKKKKKKKKKKcKKKKKcKcccKKKK....",
    "...KKcccKKKKnKKKKnnKKKKKKKKKKKKKccKKKKcKKKKcccKK...",
    "..KKccKKK..KnKKKKnKKKKKKKKKKKKKKKcKKKKcK..KKKccKK..",
    ".KKccKK....KKnKKnnKKKKKKKKKKKKKKKccKKcKK....KKccKK.",
    "KKccKK......KnKKnKKKKKKKKKKKKKKKKKcKKcK......KKccKK",
    "KccKK.......KnKnKKKKKKKKKKKKKKKKKKKcKcK.......KKccK",
    "KcKK........KKnnKKKKKKKKKKKKKKKKKKKccKK........KKcK",
    "KcK..........KnKKKKKKKKKKKKKKKKKKKKKcK..........KcK",
    "KnKK........KKnnKKKKKKKKKKKKKKKKKKKccKK........KKnK",
    "KnnKK.......KnKnKKKKKKKKKKKKKKKKKKKcKcK.......KKnnK",
    "KKnnKK......KnKKnKKKKKKKKKKKKKKKKKcKKcK......KKnnKK",
    ".KKnnKK....KKnKKnnKKKKKKKKKKKKKKKccKKcKK....KKnnKK.",
    "..KKnnKKK..KnKKKKnKKKKKKKKKKKKKKKcKKKKcK..KKKnnKK..",
    "...KKnnnKKKKnK..KnnKKKKKKKKKKKKKccK..KcKKKKnnnKK...",
    "....KKKKnnnKnKKKKKnKKKKKKKKKKKKKcKKKKKcKnnnKKKK....",
    ".......KKKnnnnnKKKKnKKKKKKKKKKKcKKKKnnncnKKK.......",
    ".........KKnKKnnnnnnnnnnnnnnnnccnnnnnKKcKK.........",
    "..........KnKKKKKKKKnKKKKnKKKKcKKKKKKKKcK..........",
    "..........KnK......KKnKKKKKKKcKK......KcK..........",
    ".........KKnK.......KKnKKKKKcKK.......KcKK.........",
    ".........KnnK........KnnKKKccK........KccK.........",
    ".........KnKK........KKnnKccKK........KKcK.........",
    ".........KnKK.........KKnccKK.........KKcK.........",
    ".........KnnK.........KKccnKK.........KccK.........",
    ".........KKnK........KKccKnnKK........KcKK.........",
    "..........KnKK.....KKKccKKKnnKKK.....KKcK..........",
    "..........KnnK....KKcccKK.KKnnnKK....KccK..........",
    "..........KKnKKKKKKccKKK...KKKnnKKKKKKcKK..........",
    "...........KKccccccKKK.......KKKnnnnncKK...........",
    "............KKKKKKKK...........KKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const balls = [];
    for (let i = 0; i < 3; i++) {
      const axis = Math.PI * i / 3;
      const a = t * Math.PI / 30 + i * 2.2;
      const along = 24 * Math.cos(a), across = 9.5 * Math.sin(a);
      const x = Math.round(along * Math.cos(axis) - across * Math.sin(axis));
      const y = Math.round(across * Math.cos(axis) + along * Math.sin(axis));
      balls.push({x, y, front: across >= 0});
    }
    paint(orbits);
    for (const p of balls) if (!p.front) paint(electron, p.x, p.y);
    paint(nucleus);
    for (const p of balls) if (p.front) paint(electron, p.x, p.y);
    return canvas;
  };
})();
return atom_16bit;
},
function(){
const dna_16bit = (() => {
  // DNA　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#424560", S: "#6b769b", C: "#dcf1ff",
    W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7"
  };

  const rung = { x: -12, y: -2, rows: [
    "..KKKKKKKKKKKKKKKKKKKKK..",
    ".KBSSSSSSSSSSSSSSSSSSSBK.",
    "KBWWWWWWWWCCCCCCCCCCCCCBK",
    "KBBSSSSSSSSSSSSSSSSSSSBBK",
    ".KBBBBBBBBBBBBBBBBBBBBBK.",
    "..KKKKKKKKKKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 11, 1, 1);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase = t * Math.PI / 30;
    const strands = [];
    for (let y = 0; y <= 46; y++) {
      const a = phase + y * Math.PI / 15;
      const x = Math.round(12 * Math.cos(a));
      if (y % 5 === 3 && Math.abs(x) > 3) stretch(rung, 0, 0, Math.abs(x) / 12, 1, 0, y);
      for (const side of [-1, 1]) {
        strands.push({x: side * x, y, z: side * Math.sin(a), red: side === 1});
      }
    }
    for (const front of [false, true]) {
      for (const [radius, offset] of [[4,0],[3,1],[2,2],[1,3]]) {
        for (const p of strands) {
          if (front && p.z < (offset === 0 ? .48 : .18)) continue;
          const colors = p.red ? ["K","M","R","P"] : ["K","a","c","d"];
          let c = colors[offset];
          if (p.z < .18 && offset > 1) c = offset === 2 ? (p.red ? "E" : "b") : colors[2];
          if (offset === 3 && p.z > .85) c = "W";
          disk(p.x - (offset > 1 ? 1 : 0), p.y - (offset === 3 ? 1 : 0), radius, c);
        }
      }
    }
    return canvas;
  };
})();
return dna_16bit;
},
function(){
const bacterium_16bit = (() => {
  // 細菌　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#f1fb80", V: "#12482e",
    N: "#18733a", U: "#39ad32", L: "#91df38"
  };

  const cell = { x: 9, y: -1, rows: [
    "..........................KKKKK...........",
    ".......................KKKKKKKKKKK........",
    ".....................KKKKKKVVVKKKKKK......",
    "....................KKKKVVVNNNVVVKKKK.....",
    "...................KKKVNNNNUUUUNVVVKKK....",
    "..................KKKVNUUUULLLUUNNVVKK....",
    "................KKKKVNULLYYYYYLUUNNNKKK...",
    "...............KKKKVNULLYYYYYLLLLUNNNKKK..",
    "..............KKKVNNULYYYYYYLLLLLLUNNVKKK.",
    ".............KKKVNNULYYYYUUUUUULLLUUNNVKK.",
    "............KKKVNUULYYYYUUYYYUUULLUUNNVKKK",
    "...........KKKVNUULYYYUUUNYYYNUUULUUNNNVKK",
    "..........KKKVNULWWYYUULLLYYYLLUULUUUNNVKK",
    "........KKKKVNULYWWYUULLLLLNLLLUUUUUUNNVKK",
    ".......KKKKVNULYYYYUULLNNLLLLLUUULUUUNVVKK",
    "......KKKVNNULWWYUUULNNNNNNLLLUYYLUUUNVKKK",
    ".....KKKVNNULWWWUULLNNNNNNNNLUUYYUUUNNVKK.",
    "....KKKVNNULWWWUULLLNNLLLLNNLUULUUUNNVVKK.",
    "...KKKVNNULWWWUULLLLNNLLLLLUUULUUUUNNVKKK.",
    "...KKVNNUUYWWUULLLLLNNNLLLLLLLLUUUNNVVKK..",
    "..KKKVNNUYYYUULLLNNLLNNLLUVLLLVUUNNNVKKK..",
    "..KKVNNUYYYYULLLNNNNNNNLUUULLLUUNNNVKKK...",
    ".KKKVNULYYYUULNNNNNNNNNUUUULVUUNNVVKKK....",
    ".KKVNUUYYYUULNNNNLLLNNNUULLUUNNNVVKKK.....",
    "KKKVUULYYUULNNNLLLLLUUUULUUUNNNVVKKK......",
    "KKVNULYYYULLNNLLLLLUUUULUUUNNVVVKKK.......",
    "KKVNULLLLUULUUULLLUUUUUUUNNNVVKKKK........",
    "KKVNUULLLUUUYYYLUUUULUUUNNNVVKKKK.........",
    "KKVVUULLLUUNYYYNYYULUUUNNVVVKKK...........",
    "KKVVUUULLUUUYYYUYYUUUNNNVVVKKK............",
    "KKVVNUULLLLUUNUULUUUNNNVVVKKK.............",
    "KKKVNNUUUUULLUUUUUUNNVVVVKKK..............",
    ".KKKVNNUUUUUUUUUUNNNVVVVKKK...............",
    "..KKVVNNUUUUUUUUNNNVVVKKKK................",
    "..KKKVVVNNNNNNNNNVVVVKKKK.................",
    "...KKKVVVNNNNVVVVVVVKKK...................",
    "....KKKKVVVVVVVVVVKKKK....................",
    ".....KKKKKVVVVKKKKKKK.....................",
    ".......KKKKKKKKKKKK.......................",
    ".........KKKKKK..........................."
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
    const t = frame % 48;
    const wave = t * Math.PI / 24;
    const rise = Math.round(Math.sin(wave));
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI / 7;
      const u = 21 * Math.cos(a), v = 10 * Math.sin(a);
      const x = 29 + Math.round(.76 * u + .65 * v);
      const y = 18 + rise + Math.round(-.65 * u + .76 * v);
      const direction = a - .7 + .4 * Math.sin(wave * 2 - i * 1.15);
      const endX = x + Math.round(6 * Math.cos(direction)), endY = y + Math.round(6 * Math.sin(direction));
      stroke(x, y, endX, endY, 3, "K");
      stroke(x, y, endX, endY, 1, "U");
      dot(endX, endY, "L");
    }
    for (const width of [4, 2]) {
      let x = 16, y = 30 + rise;
      for (let i = 1; i <= 20; i++) {
        const nx = 16 - Math.round(i * .76 + Math.sin(wave * 2 - i * .38) * i * .1);
        const ny = 30 + rise + Math.round(i * .79 + i * .17 * Math.sin(wave * 2 - i * .4));
        stroke(x, y, nx, ny, width, width === 4 ? "K" : "L");
        x = nx; y = ny;
      }
    }
    paint(cell, 0, rise);
    return canvas;
  };
})();
return bacterium_16bit;
},
function(){
const planet_16bit = (() => {
  // 環のある惑星　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15",
    O: "#db7510", T: "#dc7027", G: "#f7a038", Y: "#ffeb67",
    I: "#ffd977", F: "#fff3bb"
  };

  const globe = { x: -17, y: -17, rows: [
    ".............KKKKKKK...............",
    "..........KKKTTTTTOHKKKK...........",
    "........KKTGGGGGTTTTTOHHKK.........",
    ".......KTGGGGGGGGGTTTTTOHHK........",
    "......KGGGGGGGGGGGGGTTTTOOHK.......",
    ".....KGGGGGGGGGGGGGGGTTTTOOHK......",
    "....KGGGGGGGGGGGGGGGGGTTTTOOHK.....",
    "...KTGGGGGGGGGGGGGGGGGTTTTTOOHK....",
    "...KGGGGGGGGGGGGGGGGGGGTTTTOOHHK...",
    "..KTGGGGGGGGGGGGGGGGGGGTTTTTOOHHK..",
    ".KOGGGGGGGGGGGGGGGGGGGGGTTTTOOOHK..",
    ".KOGGGGGGGGGGGGGGGGGGGGGTTTTOOOHHK.",
    ".KTGGGGGGGGGGGGGGGGGGGGGTTTTTOOHHK.",
    ".KTGGGGGGGGGGGGGGGGGGGGGTTTTTOOHHK.",
    "KOTGGGGGGGGGGGGGGGGGGGGGTTTTTOOOHK.",
    "KOTTGGGGGGGGGGGGGGGGGGGTTTTTTOOOHHK",
    "KOTTGGGGGGGGGGGGGGGGGGGTTTTTTOOOHHK",
    "KOOTTGGGGGGGGGGGGGGGGGTTTTTTOOOOHHK",
    "KOOTTGGGGGGGGGGGGGGGGGTTTTTTOOOOHHK",
    "KHOTTTGGGGGGGGGGGGGGGTTTTTTTOOOHHHK",
    ".KOOTTTGGGGGGGGGGGGGTTTTTTTOOOOHHK.",
    ".KOOTTTTTGGGGGGGGGTTTTTTTTTOOOOHHK.",
    ".KOOOTTTTTTGGGGGTTTTTTTTTTOOOOOHHK.",
    ".KHOOOTTTTTTTTTTTTTTTTTTTOOOOOHHHK.",
    "..KHOOOTTTTTTTTTTTTTTTTTOOOOOHHHK..",
    "..KHOOOOTTTTTTTTTTTTTTTOOOOOOHHHK..",
    "...KHOOOOOTTTTTTTTTTTOOOOOOOHHHK...",
    "....KHOOOOOOOTTTTTOOOOOOOOOHHHK....",
    ".....KHOOOOOOOOOOOOOOOOOOOHHHK.....",
    "......KHHOOOOOOOOOOOOOOOHHHHK......",
    ".......KHHHOOOOOOOOOOOHHHHHK.......",
    "........KHHHHHOOOOOHHHHHHHK........",
    ".........KKHHHHHHHHHHHHHKK.........",
    "...........KKKKHHHHHKKKK...........",
    "...............KKKKK..............."
  ] };

  const mark = { x: -13, y: -11, rows: [
    ".....WWW",
    "....FWWW",
    "...FFF..",
    "...FF...",
    "..FFF...",
    ".FFF....",
    ".FF.....",
    "........",
    "YY......",
    "YY......"
  ] };

  const rear = { x: -27, y: -14, rows: [
    "..........................................KKKKKKKKK....",
    ".....................................KKKKKOOOOOOOOOKK..",
    ".................................KKKKOOOOYYYYYYYYOOOOK.",
    "..............................KKKOOOYYYYYYYYYYYYYYYOOOK",
    "...........................KKKOOOYYYYYYIIIIIIYYYYYYOOOK",
    ".........................KKOOOYYYYIIIIKKKKKIIIIYYYYYOK.",
    ".......................KKOOYYYYIIKKKKK.....KKIIYYYYKK..",
    "....................KKKOYYYYIIKKK............KIYKKK....",
    "..................KKOOYYYIIKKK................KK.......",
    "................KKOOYYYIIKK............................",
    "...............KOOYYYIKKK..............................",
    ".............KKOYYYIKK.................................",
    "...........KKOYYYIIK...................................",
    "..........KOOYYYIKK....................................",
    "........KKOYYYIKK......................................",
    ".......KOOYYYIK........................................",
    "......KOOYYIIK.........................................",
    ".....KOYYYIIK..........................................",
    "....KOYYYIIK...........................................",
    "...KOYYYYIK............................................",
    "..KOOYYYIIK............................................",
    ".KOOYYYYIK.............................................",
    ".KOOYYYYK..............................................",
    "KOOYYYKK...............................................",
    "KOOKKK.................................................",
    ".KK...................................................."
  ] };

  const front = { x: -27, y: -11, rows: [
    "....................................................KK.",
    ".................................................KKKOOK",
    "...............................................KKYYYOOK",
    "..............................................KYYYYOOK.",
    ".............................................KIYYYYOOK.",
    "............................................KIIYYYOOK..",
    "............................................KIYYYYOK...",
    "...........................................KIIYYYOK....",
    "..........................................KIIYYYOK.....",
    ".........................................KIIYYOOK......",
    "........................................KIYYYOOK.......",
    "......................................KKIYYYOKK........",
    "....................................KKIYYYOOK..........",
    "...................................KIIYYYOKK...........",
    ".................................KKIYYYOKK.............",
    "..............................KKKIYYYOOK...............",
    "............................KKIIYYYOOKK................",
    ".......KK................KKKIIYYYOOKK..................",
    "....KKKYIK............KKKIIYYYYOKKK....................",
    "..KKYYYYIIKK.....KKKKKIIYYYYOOKK.......................",
    ".KOYYYYYIIIIKKKKKIIIIYYYYOOOKK.........................",
    "KOOOYYYYYYIIIIIIYYYYYYOOOKKK...........................",
    "KOOOYYYYYYYYYYYYYYYOOOKKK..............................",
    ".KOOOOYYYYYYYYOOOOKKKK.................................",
    "..KKOOOOOOOOOKKKKK.....................................",
    "....KKKKKKKKK.........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    paint(rear);
    paint(globe);
    const travel = t * Math.PI / 36;
    for (let v = -15; v <= 15; v++) {
      for (let u = -15; u <= 15; u++) {
        const radius = u * u + v * v;
        if (radius > 238) continue;
        const depth = Math.sqrt(240 - radius);
        const a = Math.atan2(u - v * .38, depth) - travel;
        const h = v + .37 * u + depth * .19;
        const band = Math.floor(h + .85 * Math.sin(3 * a + h * .11));
        const warm = (band + 32) % 9;
        const dark = u + v > 9 || (depth < 5 && u + v > 1);
        let c = dark ? "O" : "G";
        if (warm <= 2) c = dark ? "J" : "T";
        if (warm >= 7 || (warm === 6 && Math.sin(a * 4) > .1)) c = dark ? "T" : "I";
        if (warm === 8 && !dark && u + v < 3) c = "F";
        if (h > 8 && h < 11) c = dark ? "H" : "O";
        dot(u, v, c);
      }
    }
    paint(mark);
    paint(front);
    const h = (t % 36) / 36;
    if (h > .1 && h < .85) {
      const a = (1 - h) * Math.PI;
      const x = Math.round(24 * Math.cos(a)), y = Math.round(-x * .38 + 7.65 * Math.sin(a));
      shine(x, y, h > .4 && h < .58 ? 2 : 1);
    }
    return canvas;
  };
})();
return planet_16bit;
},
function(){
const fullmoon_16bit = (() => {
  // 満月　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#ae5126", O: "#e88431",
    G: "#f6ad3b", Y: "#ffe884", I: "#ffd564", F: "#fff7bc"
  };

  const moon = { x: -2, y: -2, rows: [
    "....................KKKKKKKKKK.....................",
    "................KKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKIIIIIGGOKKKKKKK...............",
    "............KKKKKIIYYYYYIIIIIIGGOKKKKK.............",
    "..........KKKKKYYFFFFFYYYYYYIIIIGGOKKKKK...........",
    ".........KKKKYFFFFFFFFFFFYYYYYIIIIGGOKKKK..........",
    "........KKKYFFFFFFFFFFFFFFFYYYYYIIIIGOOKKK.........",
    ".......KKKYFFFFFFFFFFFFFFFFFYYYYYIIIIGOOKKK........",
    "......KKKYFFFFFWWFFFFFFFFOOOFYYYYYIIIIGGOKKK.......",
    ".....KKKYFFFFFWWWFFFFFFFOOOOOFYYYYYIIIIGOOKKK......",
    ".....KKYFFFFWWWWFFFFFFFOOGGGGGFYYYYYFIIGGOOKKK.....",
    "....KKKYFFFWWWWYYYYYFFFFGGGGGGGYYYYYIFIIGGOOKKK....",
    "....KKYFFFWWWYYYYYYYYFFFFGGGGGFYYYYYYIFIIGGOHKK....",
    "...KKKYFFFWWYYOOOYYYYYFFFFFFFFYYYYYYYIIFIGGOOKKK...",
    "...KKYYFFFYFOOOOOOOFYYYYYFFFYYYYYYYYYYIIIGGGOHKK...",
    "..KKKYFFFYFOOGGGGGGGFYYYYYYYYYYYYOOOYYIIIGGGOOKKK..",
    "..KKGYFFYYOOGGIIIGGGGYYYYYYYYYYYOOOOOYIIGGGGGOHKK..",
    ".KKKGYFFFFOGGIIIIIGGGGYYYYYYYYYFFGGGGGIIGGGGGOOKKK.",
    ".KKHYYFFFFOGIIIIIIIGGGYYYFYYYYYYFFFFFYYGGGGGGOOHKK.",
    ".KKHYYFFFFFGGIIIIIGGGGYYYFFFYYYYYFFFYYGGGGGGGOOHKK.",
    ".KKGYYYFFYFFGGIIIGGGGYYYFFFFFFYYYGGGGGGFOFGGGGOHKK.",
    "KKKGYYYYYYFFFGGGGGGGFYYYFFFFFFFFGGGGGGFOOOFGGGOOKKK",
    "KKHGYYYYYYYFFFFFFFFFFOOOFFFFFFFGGGGGGGOOGGGGGGOOHKK",
    "KKHGIYYYFFFFFFFFFFFFOOOOOFFFFFFGGGGGGFOGGGGGGGOOHKK",
    "KKHGIYYYFFFFFFFFFFFOOGGGGGFFFFFYGGGGGFOGGGGGGGOOHKK",
    "KKHGGYYYYFFFFFFFFFFOGGGGGGGFFFYYGGGGGFFGGGGGGGOOHKK",
    "KKHGGYYYYYFFFFFFFFFOGGGGGGGFFYYYGGGGGGFFGGGGGGOOHKK",
    "KKHOGIYYYYYFOFFFFFFFGGGGGGGFYYYYYYYGGGFFFFFGGOOOHKK",
    "KKHHGGIIYYFOOOFFFFFFFGGGGGFYYYYYOOOYYIGFFFGGGOOHHKK",
    "KKKHGGIIIFOOGGGFFFFFFFFFFYYYYOOOOOOOOOGGGGGGGOOHKKK",
    ".KKHGGIIIFFGGGGGYFFFFFFFYYYYOOOGGGGGGGOIIGGGGOOHKK.",
    ".KKHOGGIIFFFGGGFIOYYYYYYYYYFOOGGIIIGGGGFGGGGOOOHKK.",
    ".KKHHGGGIIFFFFFIOOOYYYYYYYYOOGIIIIIIIGGGGGGGOOHHKK.",
    ".KKKHOGGIIIFFFIFFGGGYYYYYYFOGIIIIIIIIIGGGGGOOOHKKK.",
    "..KKHHGGGIIIIIIIFFFYYYYYYYFOGIIIIIIIIIGGGGGOOHHKK..",
    "..KKKHOGGIIIIIIIIFIIIYYYYYFFGIIIIIIIIIGGGGOOOHKKK..",
    "...KKHHOGGIIIIIIIIIIIOOOYYYFOGIIIIIIIGGGGOOOHHKK...",
    "...KKKHOOGGIIIIIIIFOOOOOOOFFFOGGIIIGGGGFOOOOHKKK...",
    "....KKHHOGGGIIIIIIOOGGGGGGGIFFFGGGGGGGFGOOOHHKK....",
    "....KKKHHOOGGGIIIFFGIIIIIGGGIFFFFFFFFFOOOOHHKKK....",
    ".....KKKHHOOGGGIIIFFGGGGGGGIGGGGFFFGYYOOOHHKKK.....",
    "......KKKHHOOGGGIIFFFFFFFFFGGGGGGGYYYYOOHHKKK......",
    ".......KKKHHOOOGGGGIIFFFIIIGGGGGYYYYYOOHHKKK.......",
    "........KKKHHHOOOGGGGGGIIIGGGGGYYYYOOHHHKKK........",
    ".........KKKHHHHOOOOOGGGGGGGOOOYYOOHHHHKKK.........",
    "..........KKKKHHHHOOOOOOOOOOOOOOOHHHHKKKK..........",
    "...........KKKKKHHHHHHOOOOOOOHHHHHHKKKKK...........",
    ".............KKKKKHHHHHHHHHHHHHHHKKKKK.............",
    "...............KKKKKKKHHHHHHHKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKK.................",
    ".....................KKKKKKKKK....................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }



  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    moon.rows.forEach((row, j) => {
      const y = moon.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = moon.x + i;
        let c = row[i];
        const r = Math.hypot(x - 23, y - 23);
        if (c !== "." && c !== "K" && r > 19.5) {
          const v = Math.cos(Math.atan2(y - 23, x - 23) - a + 2.42);
          if (v > .56 && r > 21) c = "F";
          if (v > .88 && r > 20.5) c = "W";
          if (v > .1 && v <= .56 && r > 21) c = "Y";
        }
        dot(x, y, c);
      }
    });
    return canvas;
  };
})();
return fullmoon_16bit;
}
]);
