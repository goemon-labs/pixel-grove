window.pixelBatch("561-16bit",[
function(){
const surfer_16bit = (() => {
  // 波乗りの少年　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", s: "#f39964",
    t: "#ffdab3"
  };

  const wave = { x: -1, y: 30, rows: [
    "...............aaaaa.............................",
    "............aaannWWWaaa..........................",
    ".......aaaaannWWWWWWWWWa.........................",
    "......aabbbnnnWWWWWWWWWna........................",
    "....aaaWWWnnnWWWWWWWWWWWCaa......................",
    "...aWWWWWWnnnnWWWWWWWWWWWWCa.....................",
    "..anWWWWWWnnnnWWWWWWWWWWWWWCa....................",
    ".anWWWWWWWWnnnnnnWCWWWWWWWCCCa...................",
    ".annWWWWWWWWnnnnnnCCCWWWCCCCCa...................",
    ".annWWWWWWWWWnnnnnCCCCCCCCCCCa...................",
    "..annnnWWWnnnnnncddCCCCCCCCCaa...................",
    "...annnnnnnnnnnccdddCCCCCCCaaaa..................",
    "...aabbnnnnnccccddddddCCCccbaaaaaa...............",
    "..aaabbcccccccccddddddddccccaaaaaaaaaa...........",
    "..aabccccccccccdddddcddddcccbbaaaaaaaaaa.........",
    ".aaaccccccccccddddcccbbddccccbbbbbbaaaaaaa.......",
    ".aabbbcccccccddddcccbbbbbbbcccbbbbbbbbbaaaa......",
    "aaaaabbbcccccddccccbbbbbbbbbbbbbbbbbbbbbbaaaa....",
    ".aaaaaaabbccdcccccbbbbbbbaabbbbbbbbbbbbbbbbaaaa..",
    "....aaaaaaabcccccbbbbbbaaaaaaabbbbbbbbbbbbbbbaaa.",
    "........aaaaabccbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "............aaaabbbaaaaaaaa...aaaaaaaaaaaaaaaaaa.",
    "..............aaaaaaaaaaa..........aaaaaaaa......",
    "................aaaaaaa..........................",
    "..................aaa............................"
  ] };

  const board = { x: 6, y: 32, rows: [
    "..............................................KK.",
    "..........................................KKKKMMK",
    "......................................KKKKMMMRRMK",
    "..................................KKKKGGGRRRRREK.",
    "..............................KKKKMGGGGGGRRRREMK.",
    "...............KKKKKKKKKKKKKKKMMMGGGGGGRRRREEMMK.",
    ".KKKKKKKKKKKKKKMMRRRRRRRRRRRWWWWWGGGRRRREEEEMMK..",
    "KMRRRRRRRRRRRRRRRRRRWWWWWWWWWWWWWREEEEEEEEMMMMK..",
    ".KMERRRRRRRRRRRRWWWWWWWWWWWWWEEEEEEEEEEEMMMMKK...",
    "..KMEERRRRRRRRRRWWWWWREEEEEEEEEEEEEEEEMMMKKK.....",
    "..KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMKKK........",
    "...KMMMMMMMMMEEEEEEEEEEEEMMMMMMMMKKKKK...........",
    "....KKKKKKKKMMMMMMMMMMMMMKKKKKKKK................",
    "............KKKKKKKKKKKKK........................"
  ] };

  const legs = { x: 13, y: 22, rows: [
    "...........KKKKKKKK............",
    ".........KKaaaaaaaaK...........",
    "........KaaaaaaaaaaaK..........",
    ".......KaaabbbbbbbbaK..........",
    ".....KKaabbbbbbbbbbbaK.........",
    "....KaaabbbbbbbbbbbbbaK........",
    "..KKaabbbbbbbbbbbbbbbnnK.......",
    ".KaccbbbbbbbbbbbbbbbnnnKKKK....",
    "KaacccbbbbbbbbbbbbbnnnbaHHHKKK.",
    ".KaaccccbbbbabbbbbnnnbassHHHHHK",
    "..KaaccccbbaaaabbbnnbassssssHHK",
    "..KHaabccaaaHaaaabbaassssssHHHK",
    "..KHsaabaaaHHHHaaaaasssssssHHHK",
    "..KHssaaaHHHHHKKKaaHHHHssssHHHK",
    "..KHHOOaOOOOOK...KKKTTTTTTTTHHK",
    "..KHOOOOOOOOOOK...KTTTTTTTTTTK.",
    "...KOOOOOOOOOOK....KTTTTTTTTK..",
    "....KOOOOOOOOK.....KHssssHHK...",
    ".....KHHsssHK......KHsssHHHK...",
    ".....KHHHHHHK......KHHHHHHK....",
    "......KHHHHHK......KHHHHHK.....",
    ".......KKKKK........KKKKK......"
  ] };

  const rider = { x: 0, y: -1, rows: [
    "...........KK........KKKKKKKK.......................",
    "..........KJJKKKKKKKKJJJJJJJJKK.....................",
    "..........KJJJJJJJJJJJJJJJJJGGJK....................",
    "...........KJGGJJJJJJJJJJGGGGGGJKK..................",
    "...........KJJGGGGJJJGYYYYYYYGGGJsK.................",
    "...........KJJJGGYYYYYYYYYYYYYYYGJJK................",
    ".....KKKKKKJJJJGGGYYYYYYYYYYGGGGGGJJK...............",
    "....KJJJJJJJJJJJGGGYYYYYGGGGGGGGGGJJJK..............",
    ".....KJJGGGGGGGYYYYYYYYGGGGGGGJGGGGJJsK.............",
    "......KJJGGGYYYYYYYYYGGGGGGGGsJJJGGGJJK.............",
    ".......KKJJGGGGGYYYYGGJJJGGJsssJJJJGGJsK............",
    "........KJJJJGGGGGGGGJJJJGJsssssJJJJJJJK............",
    "......KKJJGGGGGGGGGGJJsJJJJssssKKKJJJJJK............",
    ".....KJJGGGGGGGGGGJJKKKJJJssssKKWWKsssJJK...........",
    "......KJJGGGGGGGJJJKKWWKJsssssKKWWKssssK............",
    ".......KJJJGGJJJsJsKKWWKssssssKKKKKsssK.............",
    "........KKJJJJJssssKKKKKssssssKBBBKsssK.............",
    "..........KJJJJOsssKBBBKsssssssKKKsssOK.....KKKKK...",
    "..........KJJJJOPPPPKKKsssssssssssssOK.....KsssssK..",
    "...........KJJJOPPPPsssssWWWWWJssssOKKKKKKKstttsssK.",
    "............KKJJOOOssssssJJJJJJsssOKKsssssJtttttssJK",
    "..............KJJOOOOssssJJJJJJsOOssssssssJstttsssJK",
    "...............KQJJOOOOOsssssOOOZQssssssssJJsssssJJK",
    "...KKKKK...KKKKsQXXXXJJOOOOOXXXXZQsssssJJJJJJJJJJJK.",
    "..KsssssKKKsssssQXXFFFXXXXXXXXXXZQJJJJJJJJJJJJJJJK..",
    ".KssssssssssssssQZXFFFFFFXXXXXXZZQJJJJJJJKKKKKKKK...",
    "KJsssssssJsssssssQZXXFFFFFFXXXZZQKKKKKKKK...........",
    "KJsssssssJsssJJJJJQZXXXXFFFFFFZQK...................",
    "KJJsssssJJJJJJJJJJJQZXXXXXFFFFFFK...................",
    ".KJJJJJJJJJJJJJKKKKKQZZZZZZZZFFFK...................",
    "..KKJJJJJJJJKKK.....KQQQQQQQQKKK....................",
    "....KKKKKKKK.........KKKKKKKK......................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const dy = Math.round(2 * Math.cos(a)), tiltBoard = .12 * Math.sin(a);
    bend(wave, (j,y) => 2 * Math.cos(a + .25 * j), dy);
    tilt(board, 26, 39, tiltBoard, 0, dy);
    tilt(legs, 26, 39, tiltBoard, 0, dy);
    const bendKnee = Math.round(2 + 2 * Math.cos(a * 2));
    tilt(rider, 24, 27, -.13 * Math.sin(a * 2), Math.round(2 * Math.sin(a)), dy + bendKnee);
    for (let i = 0; i < 2; i++) {
      const j = (t + i * 6) % 12;
      if (j < 10) disk(14 - j, 37 + dy - Math.round(7 * Math.sin(j * Math.PI / 10)), 2, "W");
    }
    return canvas;
  };
})();
return surfer_16bit;
},
function(){
const aloeimp_16bit = (() => {
  // とげ葉の小僧　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Q: "#0b5263", X: "#3bd7bf", z: "#9cffe7", p: "#ff90b5"
  };

  const sprout = { x: 1, y: -1, rows: [
    "....................................K...........",
    "............K.....................KKVK..........",
    "...........KVKK.................KKVVVK..........",
    "...........KVVVK..............KKVVVVVK..........",
    "............KVVVKK...........KVVVVNVK...........",
    "............KVNVVVK.........KVVVNNNVK...........",
    "............KVNNVVVK........KVVNNNVVK...........",
    ".............KVNNVVVK......KVVVNNNVVK...........",
    ".............KVNNNVVK......KVVNNNNVVK...........",
    ".............KVVNNNVVK.....KVVNLLNVK............",
    "..............KVNUUVVVK...KVVNNLLVVK............",
    "..............KVNUUUVVVK..KVVNLLLVVK............",
    ".............K.KVNUUNVVK.KVVNNLLNVVK.......KKKK.",
    ".KKK........KVKKVNUUUNVVKKVVNLLLVVK...KKKKKVVVVK",
    "KVVVKKKKK..KVVVKVNNUUNNVVKVNNLLNVVK..KVVVVVNNVK.",
    ".KVVVVVVVKKKVVNVKVNUUUNVVVVNNLLNVK.KKVVVNNNNVK..",
    "..KVNNVVVVVVVNNNVVNNUUNNVVNXXLLVVKKVVVNNNUNVVK..",
    "...KVNUUNNVVLLNNNVVNUUUNVVNXXLNVKKVVNNNUUNVVK...",
    "....KVNUUUUULLNNNNVNNUUNVNNLLLNVKVNNNNUNNVVK....",
    ".....KVNNUUUUUUNNNNNNUUUNNNLLNNVNNNNUUNNNVK.....",
    "......KVNNUUUUUUNNNNNNUUNNNLLNNNNNNUNNNNVVK.....",
    ".......KVNNNUUUUUNNNNNUUVVNNNNNNNUUNNNNVVK......",
    ".......KKVNNNNNUUUNNVVVLVVVNNNNVUVNNNNVVKK......",
    "......KVVVVVVVVLVVVVVLLLLVVVNVVVLVVNNVVVVVK.....",
    ".....KVVVVVVVVLLLLVLLLLLLLVVVVLLLLVNVVVVVK......",
    "......KKVVVVVLLLLLLLLLLLLLLVLLLLLKKKVVVLK.......",
    "........KUVVULLLLLLKKKLLLLLLLLLLKKWWKLLLK.......",
    ".......KVUUULLLLLLKKWWKLLLLLLLLLKKWWKLLLLK......",
    ".......KVUUULLLLLLKKWWKLLLLLLLLLKKKKKLLLLK......",
    ".......KVUUULLLLLLKKKKKLLLLLLLLLKKKKKLLLLK......",
    "........KNUUULLLLLKKKKKLLLLLLLLLKVVVKLLLK.......",
    "........KVNUULLLLLKVVVKLLLLLLLLLLKKKLLLLK.......",
    "........KVVNULLPPPPPKKLLLLVVVVLLLLPPPPPLK.......",
    ".........KVVNNLPPPPPLLLLLVVVVVVLLLPPPPPK........",
    "......KKK.KVVNNLLLLLLLLLLVVpppVLLLLLLLK.........",
    "...KKKNNNKKKVVVNLLLLLLLLLLVpppLLLLLLLK..........",
    "..KUUUUUUUNVUVVVVNLLLLLLLLLLLLLLLLLVK...........",
    "..KUUUUUUUNNUUUVVVVVLLLLLLLLLLLLLVNVK...........",
    ".KUUUUUUUUUNUUUUUVVVVVVVLLLLLVVVUNNVK...........",
    ".KUUUUUUUUUNVQQQQQYYYVVVVVVVLLYYYNNVK...........",
    ".KUUUUUUUUUNVQQQQQYYLLLLLLLLLLLYYNNVK...........",
    ".KVUUUUUUUNNVQQQQQYYLLLLLLLLLLLYYNVK............",
    "..KUUUUUUUNVQQQQQQUYLLLLLLLLLLLYNNVK............",
    "..KVVVNNNVVVQQQQUUUYYLLLLLLLLLYYNVKK............",
    "...KVVVVVVVQQQVNNNUUYYLLLLLLLYYNVVNNK...........",
    "....KKVVVKKUUUVVNNNNNYYYLLLYYYNVVUUNNK..........",
    "......KKKKUUUUUVVVNNNNNNYYYNNVVVUUUUNVK.........",
    ".........KVUUUUUVVVVNNNNNNNVVVVUUUUNNVK.........",
    ".........KVVUUUUUUVVVVVVVVVVVUUUUUNNVVK.........",
    "..........KVVVUUUUUNNVVVVVVUUUUUNNVVVK..........",
    "...........KVVVVVVVVVVVKKVVVVVVVVVVVK...........",
    "............KKKVVVVVKKK..KKKVVVVVKKK............",
    "...............KKKKK........KKKKK..............."
  ] };

  const arm = { x: 33, y: 35, rows: [
    ".KKKKKK..KKK.....",
    "KVUUUUVKKNNNKK...",
    "KVUUUUUUUUUUUNK..",
    "KVUUUUULLLLLUNNK.",
    "KVVVUUULLLLLUUNK.",
    "KVVVVUULLLLLUUNVK",
    ".KKVVUUUUUUUUUNVK",
    "...KKVUUUUUUUNNVK",
    ".....KUUUUUUUNVK.",
    ".....KVVVNNNVVVK.",
    "......KVVVVVVVK..",
    ".......KKVVVKK...",
    ".........KKK....."
  ] };

  const gel = { x: 17, y: 0, rows: [
    ".......Q.......",
    "......QQQ......",
    ".....QQXQQ.....",
    ".....QXzXQQ....",
    "....QQzzzXQQ...",
    "...QQXzWWXXQ...",
    "..QQXzWWWzXQQ..",
    "..QXzWWWzzXXQQ.",
    ".QQXWWWzzzzXXQQ",
    "QQXzWWzzzzzXXQQ",
    ".QQXzzzzzzXXXQQ",
    ".QQXXzzzzXXXQQ.",
    "..QQXXXzXXXXQQ.",
    "..QQQXXXXXXQQ..",
    "...QQQQXXQQQ...",
    ".....QQQQQQ....",
    ".......QQ......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const k = (t + 24) % 54;
    const send = Math.max(0, Math.min(1, (k - 4) / 10, (39 - k) / 11));
    const lift = k > 6 && k < 16 ? Math.round(3 * Math.sin((k - 6) * Math.PI / 10)) : 0;
    paint(sprout, 0, lift);
    tilt(arm, 35, 35, -1.35 * send, 0, lift);
    if (k > 8 && k < 51) {
      const u = Math.min(1, (k - 8) / 26);
      const x = Math.round(23 * u);
      const y = u === 1 ? 34 - Math.round(14 * Math.abs(Math.sin((k - 34) * Math.PI / 16))) : Math.round(34 * u - 23 * Math.sin(u * Math.PI));
      paint(gel, x, y);
    }
    return canvas;
  };
})();
return aloeimp_16bit;
},
function(){
const pangolin_16bit = (() => {
  // うろこのセンザンコウ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    I: "#ffdf9e", F: "#fff2ce", m: "#981859", p: "#ff90b5",
    k: "#63515a", w: "#dec0a1"
  };

  const belly = { x: 5, y: 6, rows: [
    ".................KK..................",
    "................KHHKK................",
    "...............KHHHHHKKK.............",
    "..............KHHHHHHHHHKKK..........",
    ".............KHHHHHHHHHHHHHKK........",
    "...........KKHHHHHHHHHHHHHHHHKK......",
    "..........KHHHHHHHHHHHHHHHHHHHHK.....",
    ".........KHHHHHHHHHHHHHHHHHHHHHK.....",
    "........KHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".......KHHHHHHHHHHHHHHHHHHHHHHHHK....",
    "......KHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    ".....KHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "...KHHHHHHHHHHTTTHHHHHHHHHHHHHHHHHHK.",
    "...KHHHHHHHHTTTTTTTTHHHHHHHHHHHHHHHHK",
    "..KHHHHHHHTTTTTTTTTTTTTHHHHHHHHHHHHHK",
    "..KHHHHTTTTTTTTTTTTTTTTTTHHHHHHHHHHK.",
    "..KHHTTTTTTTTTTTTTTTTTTTTTTTHHHHHHHK.",
    ".KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHK..",
    ".KHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHK..",
    ".KHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTHK...",
    "KHHHHHHTTTTTTTTTTTTTTTTTTTTTTTHHHK...",
    "KHHHHHHHTTTTTTTTTTTTTTTTTTTTTHHHHK...",
    ".KKHHHHHHTTTTTTTTTTTTTTTTTTTHHHJHK...",
    "...KKKHHHHHTTTTTTTTTTTTTTTHHHHHJHK...",
    ".....KHOOHHHHHHHHHHHHHHHHHHHHHOJHK...",
    ".....KHOOOOOHHHHHHHHHHHHHHOOOOOJHK...",
    ".....KHJOOOOOOJHHHHHKKKHOOOOOOOJHK...",
    "......KHJOOOOJJFFFKK..KHJOOIIIJIIIK..",
    ".......KHJOFFFHFFFK....KHJOIIIJIIIK..",
    "........KHJFFFKFFFK.....KHJIIIHIIIK..",
    ".........KHFFFKFFFK......KHIIIKIIIK..",
    "..........KKKK.KKK........KKKK.KKK..."
  ] };

  const scales = { x: -1, y: 4, rows: [
    "..........................KKKK.....................",
    ".....................KKKKKHHHHKK...................",
    "....................KHHHHHHHHHHHKK.................",
    "...................KHHHHHHHHHHHHHHKK...............",
    "..................KHHHHHjjjHHHHHHHHHKK.............",
    "................KKHHHHjjHHjjjjjjjjHHHHKK...........",
    "...............KHjjjjHJJTTTOjjjHHjjjjjHHK..........",
    ".............KKjjHHjjjjjOOOOHHjTTTOjjjHHK..........",
    "............KjHJJTTTOjjjOOJJHjOOOOOHHjjjjKKKK......",
    "............KjHJOOOOOHjjjJHHHjjjOJJHjjHHjjjjjK.....",
    "..........KKKHOOOOOJjjHHjjjjjHHjjjjjjJTTTOjjjK.....",
    "........KKjjjHOOOJjHJJTTTOjjjTTTOjjjjOOOOOHHjK.....",
    "......KKjjHHjjjjjjjHJOOOOOHHjOOOOHHjjjjOJJHjK......",
    ".....KjHJJTTTjjHHjjjjjOOJJHjOOOJJHjjHHjjjjjjK......",
    ".....KjHJOOjHJJTTTOjjjJJjjjjOJJHHHjJTTTOjjjjK......",
    ".....KHOOOOjHJOOOOOHHjjjHHjjjjjjjjjOOOOOHHjK.......",
    "....KjHOOOJHOOOOOjjjjHJJTTTOjjjHHjjjjjJJHjHHKK.....",
    "....KjJJHHjHOOOjjHHjjjjjOOOOHHjTTTOjjjHHHjHjjjKKKK.",
    "....KjHHjjjJJjHJJTTTOjjjOOJJHjOOOOOHHjjjjjjHHjjjjjK",
    "....KHjjHHjjjjHJOOOOOHHjJJHjjjOOOJJHjjHHjjjjjTOjjjK",
    "...KjHJJTTTOjHOOOOOJjjjHHjjHHjjjjjHHjJTTTOjjjOOHHjK",
    "...KjHJOOOjjjHOOOJjjHHjjjjjTTTOjjjHjjOOOOOHHjJJHjK.",
    "...KHOOOjjHHjjjjjHJJTTTOjjjOOOOHHjjjOOOOJJHjJHHHjK.",
    "..KjHOjHJJTTTOjjjHJOOOOOHHjOOJJHjjjOOOJJHHHjHHHjjK.",
    "..KjJJjHJOOOOjjjHOOOOOJJHjOJJHHHjjJJHHHHHHjjHHjjK..",
    "..KjHHHOOOOjjHHjjjjjJJHHHjHHHHHjjjHHHHHHHjjHjjjK...",
    "..KHHjHOOjHJJTTTOjjjHHHHjjHHHHjjHHHHHHHjjjjjjKK....",
    ".KjHHjJJHjHJOOOOOHHjHHHjjHHHjjjKjHHjjjjjjjjjK......",
    ".KjjjjHHHHOOOOOJJHjHHjjjjjjjjKKKjjjjjjjKKKKK.......",
    "..KKHHHHjHOOOJJHHHjjjjjjjjjjK...KKKKKKK............",
    "...KjHHjjJJHHHHHHjjjjKKKKKKK.......................",
    "..KHjjjjjHHHHHHHjjKKK..............................",
    "..KHHHHHHHHHHHjjjK.................................",
    ".KHHHHHjHHjjjjjKK..................................",
    ".KHHHHHjjjjjjjK....................................",
    "KHHHHHKKKKKKKK.....................................",
    ".KKKKK............................................."
  ] };

  const snout = { x: 30, y: 15, rows: [
    "........KK................",
    "....KKKKHHKK..............",
    "...KOOOHOHHHKK............",
    "..KOOOOOOTTHHHKK..........",
    ".KOOOOOOOTTTTHHHK.........",
    "KHOOOOOOOHTTTTTHHK........",
    "KHOOOOOOOHTTTTTTHK........",
    "KHHOOOOOHHTKKKTTHHK.......",
    "KHHHOOOHHTKKWWKTTHK.......",
    "KHHHHHHHTTKKWWKTTHHK......",
    "KHHOHHHTTTKKKKKTTTHK......",
    "KHHHOOOTTTKHHHKTTTTHK.....",
    ".KHHOOOTIIIKKKTTTTTHK.....",
    ".KHHOOOOTIIIIIITTTTTHK....",
    ".KHHHOOOTTIIIIIIIITTHHK...",
    ".KHHHOOOOOOOIIIIIIITkkkK..",
    ".KHHHHOOOOOHHOIIIIIwwwwwK.",
    ".KHHHHOOHHHHHHHOOIDwwwwwDK",
    ".KHHHHHKKKKKKHHHHOOwwwwwK.",
    "..KKKKK......KKHHHHODDDK..",
    "...............KKHHHKKK...",
    ".................KKK......"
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
    const t = frame % 60;
    const lean = .5 - .5 * Math.cos(t * Math.PI / 30);
    const reach = Math.sin(Math.min(1, Math.max(0, (t - 17) / 24)) * Math.PI);
    paint(belly);
    tilt(scales, 20, 28, .12 * lean);
    const angle = .38 * lean;
    const x = Math.round(34 + 17 * Math.cos(angle) - 9 * Math.sin(angle));
    const y = Math.round(23 + 17 * Math.sin(angle) + 9 * Math.cos(angle));
    for (let j = 0; j < Math.round(reach * 11); j++) {
      const u = x + j, v = y + 2 + Math.round(5 * Math.sin(j * .26));
      span(u, v, 2, "m");
      span(u, v + 1, 2, "p");
    }
    tilt(snout, 34, 23, angle);
    return canvas;
  };
})();
return pangolin_16bit;
},
function(){
const oarstaff_16bit = (() => {
  // 潮騒の櫂　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", Q: "#0b5263", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", r: "#de4180"
  };

  const oar = { x: 0, y: -1, rows: [
    ".......................................KKK.............",
    "......................................KaaaKKKK.........",
    ".....................................KabbbbbaaK........",
    "....................................KabbcbbbbaaK.......",
    "...................................KabbdddddbbaaK......",
    "..................................KabbdddddcbbbaaK.....",
    ".................................KabbdddddcccbbbaaK....",
    "................................KabbdddddnncccbbbaK....",
    "...............................KabbdddddnnncccccbbaK...",
    "..............................KabbcddddnnncccccccbbaK..",
    ".............................KabbcddddnnncccccccbbbbaK.",
    "............................KabccddddnnnccccccccbbbbbaK",
    "...........................KabccddddnnnccccccacbbbbbbaK",
    "..........................KabccddddnnnccccccacbbbbbbbaK",
    ".........................KabccddddnnnccccccaabbbbbbbbaK",
    "........................KabccddddnnnccccccaacbbbbbbbbaK",
    ".......................KabcGGGGGOnnccccccaaabbbbaabbaK.",
    "......................KabGGYYYGGGGOcccccaaabbbaaabbaK..",
    ".....................KabGYYYSSSSSGGOcccaaaaaaaaabbaK...",
    "....................KabGGYACCCAAASGGOaaaaaaaaaabbaK....",
    "....................KabGYACCCCCAAASGOOaaaaaaaabbaK.....",
    "...................KabcGGCCWWWCCAASSOOaaaaaaabbaK......",
    "...................KabGGAAnnnWCAAAASGOaaaaaabbaK.......",
    "...................KacHGAAnnnCAAAAASBOHaaaabbaK........",
    "...................KacHGAAnnnAAAAAASBOHaaabbaK.........",
    "..................KaccHGBAAAAAAAAASSBOHaabaaK..........",
    "..................KacccOGAAAAAAAArSBOOaabaaK...........",
    ".................KKabccHOBAAAAAArrrBOHabaaK............",
    "................KGGHbbcHHOBBSSSSSrBOHHbaaK.............",
    "................KGGGHbbcHHOBBBBBBBOHHbaaK..............",
    "................KHGGGHbbcHHHOBBBOHHHbaaK...............",
    ".................KHGGGHbbcHHHHHHHHHbaaK................",
    "..................KHGGGHbbbbbHHHbbbaaK.................",
    "..................KOHGGGHbbbbbbbaaaaK..................",
    ".................KOIIHGGGHbaaaaaaKKK...................",
    "................KOIIIOHGGGHKKKKKK......................",
    "...............KOIIIOOOHGGGHK..........................",
    ".............KKOIIIOOOHHHGGHK..........................",
    "............KHJJJJHOOHHKKHHHK..........................",
    "...........KHJJJJJHOHHK..KKK...........................",
    "..........KHTJJJJJHHHK.................................",
    ".........KHJJTJJJJHHK..................................",
    "........KHJJJJTTJHHK...................................",
    ".......KHTJJJJJJTHHK...................................",
    "......KHJJTJJJJHHHK....................................",
    ".....KHJJJJTTJHHHK.....................................",
    "....KHTJJJJJJTHHK......................................",
    ".KKKHJJTJJJJHHHK.......................................",
    "KGGHHJJJTTJHHHK........................................",
    "KGGGHHJJJJTHHK.........................................",
    "KHGGGHHJJHHHK..........................................",
    "KHHGGGHHHHHK...........................................",
    ".KHHGGGHHHK............................................",
    "..KHHGGGHHK............................................",
    "...KHHGGHHK............................................",
    "....KHHHHHK............................................",
    ".....KHHHHK............................................",
    "......KKKK............................................."
  ] };

  const drop = { x: 42, y: 6, rows: [
    "..bbb..",
    ".bdddb.",
    ".bWWdb.",
    "bnWWdQb",
    "bQnddQb",
    "bQdddQb",
    ".bQQQb.",
    "..bQb..",
    "...b..."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 32) % 60;
    const a = k * Math.PI / 30;
    function water(front) {
      for (let i = 0; i < 60; i++) {
        const theta = a - i * .054;
        if ((Math.sin(theta) > 0) !== front || k < 7 || k > 50) continue;
        const u = 21 * Math.cos(theta), v = 8 * Math.sin(theta);
        const x = Math.round(29 + u * .89 - v * .45);
        const y = Math.round(23 + v * .89 + u * .45);
        const width = i < 18 ? 3 : i < 42 ? 2 : 1;
        disk(x, y, width, "c");
        disk(x, y - 1, width - 1, "n");
      }
    }
    water(false);
    paint(oar);
    water(true);
    if (k < 16) shine(28, 21, 3);
    if (k > 37 && k < 52) {
      const age = k - 38;
      paint(drop, Math.round(8 * Math.sin(age / 7)), Math.round(1.5 * age));
    }
    return canvas;
  };
})();
return oarstaff_16bit;
},
function(){
const caramelapple_16bit = (() => {
  // お祭りのりんご飴　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    F: "#fff2ce", o: "#ff6b22"
  };

  const apple = { x: -2, y: -1, rows: [
    "...................KKKK...........KKKK..............",
    "...............KKKKKKKKKK......KKKKKKKKK............",
    "............KKKKKKKKMMKKKKK.KKKKKKKMMKKKKK..........",
    "...........KKKKKMMMMEEMMKKKKKKKKMMMMEEMKKKKK........",
    "..........KKKMMMEEERREEEMMKKKMMMMMEEERREMKKKKK......",
    ".........KKKMEEERRPPRRREEEMMMMMMEERRPPRREEMKKKK.....",
    ".........KKMERPPPPPMMRRRREEEMMEEMMPPPPPPRREEMKKK....",
    "........KKKRPPPPPPPPMMMMMRREMMMMMPPPPPPPPPREEMKK....",
    ".......KKKRPPPPPPPPRRRMMMMMMMMMFFFPPPPPPPPPREMKKK...",
    "......KKKMRPPPPRRRRRRRRMMMMMMMMFFFPPPPPPPPPREEMKK...",
    "......KKMRPPPPPRRRRRRRRRRMMMRRRRRRRPPPRRPPPPREMKKK..",
    ".....KKKRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPREMMKK..",
    "....KKKEPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPREEMKKK.",
    "....KKERPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK.",
    "...KKKRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMKKK",
    "..KKKEPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMKK",
    "..KKERPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK",
    ".KKKERRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMKK",
    ".KKEEERPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    ".KKEEERRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    "KKKMEERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    "KKMMEEERRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMKK",
    "KKMMEEERRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFEEEMMKKK",
    "KKKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFEEEMMKK.",
    ".KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRFPEEEMMKK.",
    ".KKKMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPFPEEEMMKK.",
    "..KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPFPEEEEMMKK.",
    "..KKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEEMMMKK.",
    "..KKKMMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEEEMMKKK.",
    "...KKMMEERRRRRRRRRRRRRRRRRRREEEERRRREEPPEEEEEMMKKK..",
    "...KKKMMEEoRRRRRRRRRRRRRRREEEEEEEEEEEEEEEEEEMMMKK...",
    "....KKKMMEEooERRRRRRRRRRoooEEEEEEEEEEEEEEEEMMMKKK...",
    ".....KKKMMEooooERRRoooooooEEEEEEEEEEEEEEEEEMMKKK....",
    "......KKMMEEoooooooooooooEEEEEEEEEEEEEEEEEMMKKK.....",
    "......KKKMMEEoooooooGGGGEEEEEEEEEEEEEEEEEMMMKK......",
    ".......KKKMMEooooGGGGGGGEEEEEEEEEEEEEEEMMMMKKK......",
    "........KKKMMMoooGGGGoEEMMMEEEEEEEEEEMMMMMKKK.......",
    ".........KKKMMMMEooooEMMMMMMMMMEEEEMMMMMKKKK........",
    "..........KKKKMMMMEEMMMMMMMTTJMMMMMMMMKKKKK.........",
    "...........KKKKKMMMMMMMMOTTTTJHKMMMKKKKKK...........",
    ".............KKKKKMMMKKHOTTTTJHKKKKKKKK.............",
    "...............KKKKKKKKHOTTTTJHKKKKK................",
    ".................KKKKKKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHOIITTJHKK...................",
    ".....................KKHJTTTTJHKK...................",
    ".....................KKKHJJJJHKKK...................",
    "......................KKKHHHHKKK....................",
    ".......................KKKKKKKK.....................",
    "........................KKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 54;
    const a = t * Math.PI / 27;
    paint(apple);
    const x = Math.round(12 + 5 * Math.sin(a)), y = Math.round(12 + 2 * Math.cos(a) - (x - 12) * .4);
    disk(x, y, 3, "P");
    disk(x, y - 1, 2, "W");
    span(x + 1, y - 3, 4, "W");
    span(x + 1, y - 2, 3, "W");
    span(x - 3, y + 4, 2, "F");
    span(x - 3, y + 5, 2, "F");
    if (t >= 11 && t < 46) {
      const age = t - 11;
      const end = Math.min(49, 35 + Math.floor(age / 2));
      for (let j = 35 + Math.max(0, age - 19); j <= end; j++) span(25, j, 2, "E");
      disk(26, end, 2, "M");
      disk(26, end - 1, 2, "R");
      dot(25, end - 2, "F");
    }
    return canvas;
  };
})();
return caramelapple_16bit;
},
function(){
const hovercraft_16bit = (() => {
  // 小さなホバークラフト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    d: "#64ceff", n: "#bcf4ff"
  };

  const skirt = { x: 1, y: 28, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK......",
    ".....KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.....",
    "....KDBSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "...KDBBSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    ".KDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDK.",
    "KKDDDDDBBBKKBBBBBBKKBBBBBBKKBBBBBBKKBBBBBBKKBBBBDDDDKK",
    "KKKDDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDDKKK",
    ".KKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKK.",
    "..KKKDDDDDKKKDDDDDKKKDDDDDKKKDDDDDKKKDDDDDKKKDDDDKKK..",
    "...KKKDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDKKK...",
    "....KKKDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDDDDDKKDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const boat = { x: 0, y: 0, rows: [
    "...........KKKKK........................................",
    "........KKKDDDDDKKK.....................................",
    ".......KDDDSSSSSDDDK....................................",
    "......KDDSSSSSSSSSDDK...................................",
    ".....KDSSSSDDDDDSSSSDK..........KKK.....................",
    "....KDSSSDDDKKKDDDSSSDK........KRRRK....................",
    "...KDSSSDKKK...KKKDSSSDK......KPPPRRK...................",
    "..KDSSSDK.........KDSSSDK....KMPPPRRMK..................",
    "..KDSSDK...........KDSSDK....KMPPPRRMK..................",
    ".KDSSSDK...........KDSSSDKKKKKMMRRRMMKKKK...............",
    ".KDSSDK.............KDSSDJJJJJJMMMMMJJJJJK..............",
    ".KDSSDK.............KDSSJTTTTTTTMMMTTTTTTJK.............",
    "KDSSSDK.............KDSHJOOOOOOOOOOOOOOOJJHK............",
    "KDSSDK...............KDSHJJJJJJJJJJJJJJJJHK.............",
    "KDSSDK...............KDSSHHHHHHHHHHHHHHHHBK.............",
    "KDSSDK...............KDSSBWWaaaaaaaDDaaaWBBK............",
    "KDSSDK...............KDSBBWWadnnnnnDDndaaWBK............",
    "KDSSDK...............KDSBWWWadnnnnnDDdddaaBBK...........",
    "KDSSSDK.............KDSSBWWaadnnnnnDDddddaWBBK..........",
    ".KDSSDK.............KDSSBWWaadnnnnnDDdddddaWBBK.........",
    ".KDSSDK.............KDSSBWWadnnnnndDDdddddaaWBK.........",
    ".KDSSSDK...........KDSSBWWWadnnnnddDDddddddaaBBK........",
    "..KDSSDK...........KDSSBWWaadnnddddDDdddddddaWBBK.......",
    "..KDSSSDKKKKKKKKKKKDSSSBWWaadddddddDDddddddddaWBBK......",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK.....",
    "..KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBKK...",
    "...KCOOOOOOOOOOOOOOOOOOOOOOWWWWWOWWWWWOOOOOOOYYYYYYYBKK.",
    "...KBOTTTTTTTTTTTTTTTTTTTTTWWWWWTWWWWWTTTTTTTYYYYYYYBBBK",
    "...KBOTTTTTTTTTTTTTTTTTTTTTWWWWWTWWWWWTTTTTTTTTTTTOOOCK.",
    "....KBOOOOOOOOOOOOOOOOOOOOOWWWWWOWWWWWOOOOOOOOOOOOOOCBK.",
    "....KBOOOOOOOOOOOOOOOOOOOOOWWWWWOWWWWWOOOOOOOOOOOOOCBK..",
    "....KBOOOOOOOOOOOOOOOOOOOOOWWWWWOWWWWWOOOOOOOOOOOOCBK...",
    ".....KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBK...",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const rotor = { x: 5, y: 3, rows: [
    ".....K.......",
    "....KSKK.....",
    "..KKSSWSKK...",
    ".KSSWWWWSSK..",
    "KSSWWWWWWSK..",
    ".KSSWWWWWSK..",
    "..KSWWWWWSK..",
    "...KSWWWWSK..",
    "...KSSWWSSSK.",
    "....KSWGGGSK.",
    ".....KYYYGGK.",
    "....KHYYYGGHK",
    "....KHYYYGGHK",
    "....KHHGGGHHK",
    ".....KHHHHHK.",
    "......KHHHK..",
    ".......KKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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
    const t = frame % 48;
    const pressure = .5 + .5 * Math.sin(t * Math.PI / 24);
    const y = -Math.round(pressure * 4);
    skirt.rows.forEach((row, j) => {
      const v = skirt.y + j + Math.round((1 - pressure) * (1 - j / skirt.rows.length) * 5);
      for (let i = 0; i < row.length; i++) dot(skirt.x + i, v - 3, row[i]);
    });
    paint(boat, 0, y);
    for (let i = 0; i < 3; i++) tilt(rotor, 13, 15, t * Math.PI / 8 + i * Math.PI * 2 / 3, 0, y);
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 4) % 16;
      const x = 13 - age;
      const v = 42 - Math.round(Math.sin(age * Math.PI / 16) * (3 + 6 * pressure));
      disk(x, v, 3, "d");
      disk(x - 1, v - 1, 2, "W");
    }
    return canvas;
  };
})();
return hovercraft_16bit;
},
function(){
const bamboogrove_16bit = (() => {
  // 竹林の木漏れ日　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const forest = { x: -1, y: -1, rows: [
    "..........KK...........KKKKKKKKKKK................KKK...",
    ".........KVVKK........KLLLLLUUUUUUK..........KKKKKNNNK..",
    "..........KVVVKKK....KVLLLLLUUUUUUVK......KKKNNNNNNNK...",
    "..........KVVLVVVKK..KVVVVVVVVVVVVVK.....KNNNNLLLNNK....",
    "...........KVVLLVVVKKKVVVVVVVVVVVVVK....KNNLLLLLNNK.....",
    "........KKKKVVLLLLVVVKKVVLUUUNNNNVK....KNNLLLLNNNK......",
    ".......KLLLLLVVLLLLVVVKVVLUUUNNNNVK...KNNLLLLNNKK.......",
    "......KVLLLLLUVVLLLLVVKVVLUUUNNNNVK..KNNLLLNNNK.........",
    "......KVVVVVVVVVVLLLVVVVVLUUUNNNNVK..KNLLLNNNK..........",
    "......KVVVVVVVVVVLLLLVVVVLUUUNNNNVK.KNLLNNNNK...........",
    ".......KVVLUUNNVVVLLLLVVVLUUUNNNNVKKNLLNNNKKKKKK........",
    ".......KVVLUUNNNVVVLLLLVVLUUUNNNNVKNLNNKVVVVVVUUK.......",
    ".......KVVLUUNNNVVVVLLLVVLUUUNNNNVVVVVVVVUUUUVVUVK......",
    ".......KVVLUUNNVVVVVVLLLVVUUUNNNNVKVUUUUUUUUUUUVVK......",
    ".......KVVLUUNNVUVVKVVLLLVUUUNNNNVVVVVVUUUUUUUUUVKK.....",
    "..KKKKKKVVVVVVVVVVVKKKVVLLVLUUUUUVVVKKKVVVVUUUUUUUVK....",
    ".KVVVVVVVVUUUUUVVVVVKKVVVLVLUUUUVVVK...KVVVVVVVVUUUVK...",
    ".KKKVVUUUUUUUUUUUUUVVVVVVVLVVVVVVVVK...KVVLVVVVVVVVVVK..",
    "KVVKKKKVVUUUUUUUUUUUUUUVVVVVVVVVVVVK...KVVLUNNNVKVVVVVK.",
    "KVVVK..KVVVVVUUUUUUUUUUUUUUUVVVVNVK....KVVLUNNNVKKKKKKK.",
    ".KVVVK.KLLLLVVVVVVVVVVVVVVVVVVVNNVK....KVVLUNNNVK...KKNK",
    "..KVVVKVLLLLVUUVUVKKKKKVVLUVVVNNNVK....KVVLNNNNVK.KKNNK.",
    "...KVVVVVVVVUUVVVVK...KVVLVVVNNNNVK....KVVNNNNNVKKNNLNK.",
    "....KVVVVVVVUUVVVVK...KVVLVVUNNNNVK....KVNNUNNNVKNNLNK..",
    ".....KVVVVLUUVNNVK....KVVLUUUNNNNVK...KNNNNUNNNNNNLLNK..",
    "......KVVVVUUVNNVK....KVVLUUUNNNNVK..KNNNNLLLNNNNLLNK...",
    "......KVVVUUVNNNVK....KVVLUUUNNNNVK.KNNNNNLLNNNNLLNNK...",
    ".......KVVVVVNNNVK....KVVLUUUNNNNVKKNNNNNNVVNNNLLNNK....",
    ".......KVVVVUNNNVK....KVVLUUUNNNNVKKNNNNNVVNNNNLLNNK....",
    ".......KVUVVVNNNVK....KLLLLLUUUUUUKNNNNNNVLNNNLLNNK.....",
    "....KKKKUUVVVVNNVKK..KVLLLLLUUUUUUVNNNNNVVNNNLLNNNK.....",
    "...KVVVVVVVVVVVVVVVK.KVVVVVVVVVVVVNNNNNNVVNNLLNNNK......",
    "....KKVVVLLLLLLLLVVVKKVVVVVVVVVVVVNNNNNKVNNLLNNNK.......",
    "......KVVVVLLLLLLLLVVVKVVLUUUNNNNNNNNNNKVNLNNNNVK.......",
    "......KVLLLVVVLLLLLLVVVVVLUUUNNNNNNNNNKKNLNNNNNVK.......",
    "......KVLLLLLUVVVLLLLLVVVLUUUNNNNNNNKK.KNNLUNNNVKKKKKK..",
    "......KVVVVVVVVVVVVLLLLVVVUUUNNNNNNK..KNVVLVVVVVVVVVVVK.",
    "......KVVVVVVVVVVVKVVLLLLVVUUNNNNNK....KVVVVVVVVVUUVVK..",
    ".......KVVLUUNNNVK.KKKVLLLVVUNNNNVK.KKKVVVVVVUUUUUVKK...",
    ".......KVVLUUNNNVK....KVVLLLVVNNNVKKVVVVVUUUUUUUVVK.....",
    ".......KVVLUUNNNVK....KVVLULLVVNNVVVVUUUUUUUUUVVVK......",
    ".......KVVLUUNNNVK....KVVLUUUNVVVVUUUUUUUUUUVVVVVK......",
    ".......KVVLUUNNNVK....KVVLUUUNVVVVVVVVVVVVVVVVVVVK......",
    ".......KVVLUUNNNVK....KLLLLLUUUUUUKKVVVVVVVUNNNVK.......",
    ".......KVVLUUNNNVK...KVLLLLLUUUUUUVKKKKKVVLUNNNVK.......",
    ".......KVVUUUNNNVK...KVVVVVVVVVVVVVK...KVVUUNNNVK.......",
    ".......KVVUUUNNNVK...KVVVVVVVVVVVVVK...KVVUUNNNVK.......",
    ".......KVVNNNNNNVK....KVVNNNNNNNNVK....KVVNNNNNVK.......",
    "........KVVVVVVVK......KVVVVVVVVVK......KVVVVVVK........",
    ".........KVVVVVK........KVVVVVVVK........KVVVVK.........",
    "..........KKKKK..........KKKKKKK..........KKKK.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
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
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const drift = y => (49 - y) * .05 * Math.sin(a + y * .045);
    bend(forest, (j, y) => drift(y));
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 18) % 72;
      if (age >= 40) continue;
      const y = age + 6;
      const x = Math.round((i % 2 ? 45 : 29) - age * .49 + drift(y));
      const size = 1 + Math.round(2 * Math.sin(age * Math.PI / 40));
      shine(x, y, size, "Y");
      dot(x, y, "W");
    }
    return canvas;
  };
})();
return bamboogrove_16bit;
},
function(){
const trumpet_16bit = (() => {
  // 金のトランペット　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e",
    F: "#fff2ce"
  };

  const tubes = { x: -1, y: 17, rows: [
    "...KKK...........................................",
    "..KSSSK..........................................",
    ".KSWWWSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KBAAAASBHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KBAAAASBHHGGGHHYYYYYYYYYYYYYYYYYYYYYYGGGHHYGGGHHK",
    "KBAAAASBGGGGGGGHGGGGGGGGGGGGGGGGGGGGGGGGHHGGGGHHK",
    "KBAAAASBGGGGGGGGHGGGGGGGGGGGGGGGGGGGGGGGGHHGGGHHK",
    "KBSAASSBGGGGGGGGHGGGGGGGGGGGGGGGGGGGGGGGGHHGGGHHK",
    ".KBSSSBGGHHHHHGGGHHHHHHHHHHHHHHHHHHHHHGGGHHHHHHHK",
    "..KBBBGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKHGGGHHKKKKK.",
    "...KKHGGGK...........................KGGGGHHK....",
    "...KHGGGK............................KGGGGHHK....",
    "...KHGGGK............................KHGGGHHK....",
    "...KHGGGK............................KHGGGHHK....",
    "...KHGGGK.............................KGGGGHHK...",
    "...KHGGGK.............................KGGGGHHK...",
    "....KHGGGK............................KHGGGHHK...",
    "....KHGGGK.KKKKKKKKKKKKKKKKKKKKKKKKKKKKHGGGHHK...",
    "....KHGGGKKOOOGGGHOOOOOOOOOOOOOOOOOOOOOOGGGGHHK..",
    ".....KHGGGKGGGGGHGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK..",
    ".....KHGGGGGGGGGHGGGGGGGGGGGGGGGGGGGGGGGHGGGHHK..",
    "......KHGGGGGGGHOOOOOOOOOOOOOOOOOOOOOOOOHGGGHHK..",
    ".......KHHGGGHHOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHK..",
    "........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const mouth = { x: 9, y: 6, rows: [
    "....................................KKK......",
    "...................................KOOOK.....",
    "..................................KGGGOOK....",
    ".................................KGGGGGOOK...",
    "................................KGGYGGJGOK...",
    "................................KGYYYJJJOHK..",
    "...............................KGYFFJJJJJOK..",
    "...............................KGYFFJJJHJOK..",
    "...............................KYYFFJJHHHJHK.",
    "......KKK....KKK....KKK........KYYFFJHHHHHOK.",
    ".....KHOHK..KHOHK..KHOHK......KGYFFFJHHHHHOK.",
    "....KHYYYHKKHYYYHKKHYYYHK.....KGYFFJJHHHHHOK.",
    "....KHGGOHKKHGGOHKKHGGOHK....KHGYFFJJHHHHHOK.",
    "....KHGGOHKKHGGOHKKHGGOHK...KKHGGFFJJHHHHHJHK",
    "....KHGGOHKKHGGOHKKHGGOHK.KKHHFGGFFJHHHHHHHHK",
    "....KIIIIIIIIIIIIIIIIIIIKKHHOGFGGGJJHHHHHHHHK",
    "....KIIIIIIIIIIIIIIIIIIIHHOGGFFGGGJJHHHHHHHHK",
    "....KHGGOHKKHGGOHKHHGGOHOGGGFFFGGGJJHHHHHHHHK",
    "..KKKHGGOHHHHGGOHHHHGGOHYYYFFFGGGGJJHHHHHHHHK",
    ".KHHHHGGOHOYHGGOHYYHGGOHYYYFFGGHGGJJHHHHHHHHK",
    ".KHOOHGGOHYYHGGOHYYHGGOHGGGGGGGHGGJJHHHHHHHHK",
    ".KHOGHGGOHYYHGGOHGGHGGOHGGGGGGGHGGJJJHHHHHJHK",
    "KHHOOHGGOHOOHGGOHGGHGGOHGGGGGGGGGGGJJHHHHHOK.",
    "KHHHHHGGOHHHHGGOHOOHGGOHOOOOOOGGOGGJJHHHHHOK.",
    ".KKKKHGGOHKKHGGOHHHHGGOHOOOOOOOOHGGJJHHHHHHK.",
    "....KHGGOHKKHGGOHKKHGGOHHHOOOOOOHOGJJHHHHHHK.",
    "....KHOOOHKKHOOOHKKHOOOHKKKHHOOOHOOJJJHHHJHK.",
    "....KHHOHHKKHHOHHKKHHOHHK..KKHHOOHOOJJJHJHK..",
    ".....KHHHK..KHHHK..KHHHK.....KKHHHOOJJJJJHK..",
    "......KKK....KKK....KKK........KHHOOOJJJOHK..",
    "................................KHHOOOJOHK...",
    ".................................KHHOOOHHK...",
    "..................................KHHHHHK....",
    "...................................KHHHK.....",
    "....................................KKK......"
  ] };

  const valve = { x: 12, y: 7, rows: [
    "..KKKKK..",
    ".KBSSSBK.",
    "KBWWWCCBK",
    "KBSAASSBK",
    "KBBSSSBBK",
    ".KBBBBBK.",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KCCBK..",
    "..KBBBK..",
    "...KKK..."
  ] };

  const sound = { x: 0, y: -7, rows: [
    "OO...",
    "YOO..",
    "YOO..",
    ".YOO.",
    ".YOO.",
    "..YOO",
    "..YOO",
    "..YOO",
    "..YOO",
    ".YOOO",
    ".YOO.",
    ".YOO.",
    "YOO..",
    "YOO..",
    "OO...",
    "OO..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    paint(tubes);
    for (let i = 0; i < 3; i++) {
      const u = (t + 36 - i * 10) % 36;
      const depth = Math.min(1, u / 3, Math.max(0, (12 - u) / 4));
      paint(valve, 7 * i, Math.round(5 * depth));
    }
    paint(mouth);
    for (let i = 0; i < 2; i++) {
      const age = (t + 6 * i) % 12;
      if (age < 10) paint(sound, 53 + Math.round(age * .7), 23);
    }
    return canvas;
  };
})();
return trumpet_16bit;
},
function(){
const miningnode_16bit = (() => {
  // 採掘の手ごたえ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", X: "#3bd7bf", z: "#9cffe7"
  };

  const meter = { x: 2, y: 2, rows: [
    "..................KKKKKKKKKKKK..................",
    "..............KKKKHHHHHHHHHHHHKKKK..............",
    "............KKHHHHLLLLLLLLLLLLHHHHKK............",
    "..........KKHHHGGGLLLLLLLLLLLGGGGHHHKK..........",
    "........KKHHGGGGGGLLLLLLLLLLLGGGGGGGHHKK........",
    "......KKHHGGGGGGGGLLLLLLLLLLLGGGGGGGGGHHKK......",
    ".....KKHRGGGGGGGGGLLLLLLLLLLGGGGGGGGGRRRHKK.....",
    "....KHHRRGGGGGGGGGLLLLLLLLLLGGGGGGGGGRRRRHHK....",
    "...KHHRRRRGGGGGGGGGGOOOOOOOOGGGGGGGGRRRRRRHHK...",
    "..KHRRRRRRGGGGGGOOOOHHHHHHHHOOOOGGGGRRRRRRRRHK..",
    ".KHHRRRRRRRGGGOOOHHHKKKKKKKKHHHOOOGRRRRRRRRRHHK.",
    "KHHRRRRRRRRRROHHHKKK........KKKHHHORRRRRRRRRRHHK",
    "KHORRRRRRRROOHHKK..............KKHHOORRRRRRRROHK",
    ".HOORRRRRROOHKK..................KKHOORRRRRROOH.",
    "..OOORRRROHHK......................KHHORRRROOO..",
    "...OOORROHHK........................KHHORROOO...",
    "....OOOOHHK..........................KHHOOOO....",
    ".....OOHHK............................KHHOO.....",
    ".......KK..............................KK......."
  ] };

  const rock = { x: 1, y: 21, rows: [
    "........................KKKKKKKK..................",
    "...............KKKKKKKKKDDDDDDDDKK................",
    "..............KDDDDDDDDDDDBBBDDDDDKK..............",
    "..............KDDDDDDDBBBBBBBBBBDDDDKKKKKKK.......",
    ".............KDDDDBBBBBBBBBBBBBBBBDDDDDDDDDK......",
    ".............KDDBBBBBBBBBBBBBBBBBBBBBDDDDDDDK.....",
    "............KDDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDK.....",
    "...........KKDDDBBBBBBBBBSSSSSSSSSSSBBBBDDDDDK....",
    ".........KKDDDDBBBBBBBBSSSSSSSSSSSSSSBBBBDDDDK....",
    ".......KKDDDDDDBBBBBBSSSSSSSSSSSSSSSSSSBBBDDDDK...",
    ".....KKDDDDDDDBBBBBSSSSSSSSSSSSSSDDSSSSSBBBDDDK...",
    "....KDDDDDDAABSSDDSSSSSSSSSSSSSSSDDSSSSSSBBDDDDK..",
    "....KDDDSSAAAAAADDSSSSSSSSSSSSSSSDDDSSSBBBBBDDDK..",
    "...KDDBSSAAAAAAADDDSSSSSSSSSSSSSSSDDBBBBBBBBDDDDK.",
    "...KDDBSAAAAAAAAADDSSSSSSSSSSSSBBBDDDBBBBBBBDDDDK.",
    "...KDBSSAAAAAAAASDDDSSSSSSSBBBBBBBBDDBBBBBBBBDDDDK",
    "..KDDBSAAAAAAAASSSDDSSSSSBBBBBBBBBBDDDBBBBBBBDDDDK",
    "..KDBSAAAAAAAASSSSDDDSSBBBBBBBBBBBBBDDBBBBBBBDDDDK",
    ".KDDBAAAAAAAASSSSSSDDBBBBBBBBBBBBBBBDDDBBBBBBBDDK.",
    ".KDBSSSSSSSSSSSSSSSDDBBBBBBBBBBBBBBBBDDBBBBBBBDDK.",
    ".KDBSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBDDBBBBBBDDDK.",
    "KDBSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBDDDDK..",
    "KDDDBSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBDDDDDDK..",
    ".KDDDDBBSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBDDDDDDDDK..",
    "..KKDDDDDBBBSSSSSBBBBBBBBBBBBBBBBBBBBDDDDDDDDDK...",
    "....KKDDDDDDBBBSSBBBBBBBBBBBBBBDDDDDDDDDDDDDDDK...",
    "......KKDDDDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.........",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKK............"
  ] };

  const gem = { x: 14, y: 12, rows: [
    "...........K............",
    "..........KVKK..........",
    ".........KVNVVKK........",
    "........KVNLNNVVKK......",
    "......KKVNULLLNVVVK.....",
    ".....KVNNWWLLLLNNVVK....",
    "....KVNUWWWLLLLLLNVK....",
    "...KVNUWWWzLLLLLLLVVK...",
    "..KVNUWWWzULLLLLLLNVK...",
    "..KVNWWWzzULLLLLLLLVK...",
    "..KVNWWzzUULLLLLLLLVVK..",
    "..KVUUUzzUULLLLLLLLNVK..",
    ".KVNUUzzzULLLLLLLLLLVVK.",
    ".KVNUUzzUULLLLLLLLLLVVK.",
    ".KVNUzzzUULLLLLLLLLLVVK.",
    ".KVUUzzUUULLLLLNNLLLLVVK",
    ".KVUUzzUUULLLLNNNNNLLVVK",
    ".KVUUUUUUULLLNNNNNNNNVK.",
    "KVNUUUUUUULLNNNNNNNNVVK.",
    "KVUUUUUUXXLNNNNNNNNNVK..",
    "KVUUUXXXXXXXNNNNNNNVK...",
    "KVUXXXXXXXXXXNNNNNNVK...",
    ".KVUXXXXXXXXXXNNNNVK....",
    "..KVUXXXXXXXXXXXNNK.....",
    "...KVXXXXXXXXXXXXVK.....",
    "....KVXXXXXXXXVVVK......",
    ".....KVXXXVVVVKKK.......",
    "......KVVVKKKK..........",
    ".......KKK.............."
  ] };

  const needle = { x: 20, y: 0, rows: [
    ".KKKKKKKKKK.",
    "KMMMMMMMMMMK",
    "KMRPRRRRRMMK",
    ".KRRPRRRRMK.",
    ".KMRPRRRMMK.",
    ".KMRRPRRMK..",
    "..KMRPRRMK..",
    "..KMRRRMK...",
    "...KRRRMK...",
    "...KMRMK....",
    "...KMRMK....",
    "....KMK.....",
    "....KMK.....",
    ".....K......"
  ] };

  const chip = { x: -5, y: -6, rows: [
    "....K......",
    "...KVKK....",
    "..KVVUVKK..",
    "..KVUULLVK.",
    ".KVVULLLUVK",
    ".KVULLLUVVK",
    "KVULLLUUVVK",
    ".KVLLUUVVK.",
    "..KVUUUVVK.",
    "..KVVUVVVK.",
    "...KVVVVK..",
    "....KVKK...",
    ".....K....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 7, 1, 1);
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
    const a = k < 18 ? -.84 + k * .086 : k < 29 ? .71 - (k - 18) * .071 : k < 46 ? 0 : -.84 * (k - 46) / 14;
    const crack = Math.max(0, Math.min(1, (k - 28) / 5, (55 - k) / 10));
    paint(meter);
    tilt(needle, 25, 31, a);
    paint(rock);
    paint(gem, 0, Math.round(2 * crack));
    if (crack > 0) {
      for (let i = 0; i < Math.round(14 * crack); i++) {
        const x = i < 5 ? 23 + i : i < 10 ? 33 - i : 14 + i;
        span(x, 36 + i, 2, "D");
      }
      const u = Math.max(0, Math.min(1, (k - 28) / 19));
      if (u < 1) tilt(chip, 0, 0, u * 5, 26 + Math.round(18 * u), 33 - Math.round(18 * Math.sin(u * Math.PI)));
      if (k < 37) shine(24, 34, 3, "Y");
    }
    return canvas;
  };
})();
return miningnode_16bit;
},
function(){
const shoppingreceipt_16bit = (() => {
  // 購入明細　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", V: "#154336",
    U: "#4db349", L: "#adec55", X: "#3bd7bf", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", n: "#bcf4ff"
  };

  const machine = { x: -2, y: -1, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "......KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK......",
    "......KKDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDDKK......",
    ".....KKKDbbccccccccccccccccccccccccccccccbbDKKK.....",
    ".....KKDDbcnnnnnnnnnnnnnnnnnnnnnncccccccccbDDKK.....",
    "....KKKDbbcnnnnnnnnnnnnnnnnnnnnnncccccccccbbDKKK....",
    "....KKDDbccccccccccccccccccccccccccccccUUUcbDDKK....",
    "...KKKDbccDDDDDDDDDDDDDDDcccccccccccccUUUUUbbDKKK...",
    "...KKDDccDXXXXXXXXXXXXXXSDcccccccccccVUUUUUVbbDKK...",
    "..KKKDbcKBXXXXXXXXXXXXXXBDKccccccccccVUUUUUVbbDKKK..",
    "..KKDbccKDBBBBBBBBBBBBBBDDKccccccccccVVUUUVVcbbDKK..",
    ".KKKDccccKDDDDDDDDDDDDDDDKccccccccccccVVVVVccbbDKKK.",
    ".KKDbbbbbbKKKKKKKKKKKKKKKbbbbbbbbbbbbbbVVVbbbbbbDKK.",
    "KKKDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDKKK",
    "KKDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaaaDKK",
    "KKDaaaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaaaDKK",
    "KKDaaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaaDKK",
    "KKDaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaDKK",
    "KKDaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaDKK",
    "KKDaaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaaDKK",
    "KKDaaaaBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBaaaaDKK",
    "KKDaaaaaBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const paper = { x: 6, y: 20, rows: [
    "BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB",
    "BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSSSSSSSSWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSSSSSSSSWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSWWWWWWWWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSSSSSSWWWWWWCCAB",
    "BACWWWSSSSSSSSSSSSSSSSSSSSWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAB",
    "BWWWWBBWWWWBBWWWWBBWWWWBBWWWWBBWWWWB",
    ".BWWWB.BWWWB.BWWWB.BWWWB.BWWWB.BWWWB",
    "..BWB...BWB...BWB...BWB...BWB...BWB.",
    "..BBB...BBB...BBB...BBB...BBB...BBB.",
    "...B.....B.....B.....B.....B.....B.."
  ] };

  const approval = { x: 23, y: 33, rows: [
    "....................KKKKK.",
    "...................KLLUUVK",
    "..................KLLLUUVK",
    ".................KLLLUUUVK",
    "................KLLLUUUUVK",
    "...............KLLLUUUUVVK",
    "..............KLLLUUUUVVK.",
    ".KKKKK.......KLLLUUUUVVK..",
    "KLLUUVK.....KLLLUUUUVVK...",
    "KLLLUUVK...KLLLUUUUVVK....",
    "KULLLUUVK.KLLLUUUUVVK.....",
    "KUULLLUUVKLLLUUUUVVK......",
    "KVUULLLUULLLUUUUVVK.......",
    ".KVUULLLLLLUUUUVVK........",
    "..KVUULLLLUUUUVVK.........",
    "...KVUULLUUUUVVK..........",
    "....KVUUUUUUVVK...........",
    ".....KVUUUUVVK............",
    "......KVVVVVK.............",
    ".......KKKKK.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const t = frame % 60;
    const k = (t + 36) % 60;
    const feed = Math.max(0, Math.min(1, (k - 4) / 20, (57 - k) / 10));
    paint(machine);
    paper.rows.forEach((row, j) => {
      const y = paper.y + j - Math.round((1 - feed) * paper.rows.length);
      if (y < 20) return;
      for (let i = 0; i < row.length; i++) dot(paper.x + i, y, row[i]);
    });
    if (k > 24 && k < 49) {
      const n = Math.round(approval.rows[0].length * Math.min(1, (k - 24) / 9));
      approval.rows.forEach((row, j) => {
        for (let i = 0; i < n; i++) dot(approval.x + i, approval.y + j, row[i]);
      });
    }
    if (k < 24 && k % 6 < 3) disk(38, 9, 2, "L");
    return canvas;
  };
})();
return shoppingreceipt_16bit;
}
]);
