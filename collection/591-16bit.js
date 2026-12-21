window.pixelBatch("591-16bit",[
function(){
const milkmaid_16bit = (() => {
  // 牧場のミルク売り　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", s: "#f39964", t: "#ffdab3"
  };

  const merchant = { x: -1, y: -1, rows: [
    "...............KKKK............................",
    ".............KKBBBBKKKKK.......................",
    "...........KKBBBbbbBBBBBKKK....................",
    ".........KKBBBbbbWWcccbbBBBK...................",
    ".......KKBBBbbWWWcccccccbbbBK..................",
    "......KBBBbccddddcccccccccbbBK.................",
    ".....KBBbbcdddddcccccccccccbbbK................",
    "....KHBbbdddddccccccccccbbbbbbbK...............",
    "....KBbcddddccccccccbbbbbbbbbbbbK..............",
    "...KHBccddccccccbbbBBBBBBBBBBBBBBK.............",
    "..KHBccccccccbbbbbBBBBJJJJJJJJJJK..............",
    "..KBbcccccccbbbbBBBBOJJJJJJJJJJJK..............",
    "..KbbcccccbbbbbBBBOOOJJJJtJJJJJJtK.............",
    ".KBbbccccbbbbbBBOOOOOJJJttttJJJJtK.............",
    ".KBbccccbbbbBBOOOOOOtJJJtttttJJJJtK............",
    ".KBbccbbbbbBBOOOOOtttJJttttKKKJJJtK............",
    ".KBbcbbbbbBBBOOOKKKttJttttKKWWKtJtK............",
    ".KBBbbbbbBBBOOJKKWWKttttttKKWWKtttK............",
    ".KBBcccbbBBBJttKKWWKttttttKKKKKtttK............",
    ".KcdddddcbBJtttKKKKKttttttKKKKKttsK............",
    "KccdnnddccbttttKKKKKttttttKZZZKttK.............",
    "KccdddddccbatttKZZZKtttttttKKKttsK.............",
    "KcccccccccbattttKKKtttttttttPPPPK..............",
    "KacccccccbaaPPPPPPttttttttttPPPPK......KKKKKKK.",
    ".KaacccbSSSSSPPPPPtttHtttHttttsK...KKKKSWWWWWSK",
    "KDDaaaACCCAAASttttttttHHHttttsKKKKKSWWWWWWWWWSK",
    "KDDDBACCCCCAAASstttttttttttsKKKSWWWWWWWWWWWWWSK",
    ".KDBBCCWWWCCAASSssstttttsssQSWWWWWWWWWWWWWWWWSK",
    ".KDBAACWWWCAAAASHHsssssAAAASSWWWWWWWWWWWWWWSSSK",
    "..KBAAACCCAAAAASBRRRRRMWAAAASWWWWWWWWWWSSSSSSSK",
    "..KDAAAAAAAAAAASBMMMMMMWWAAASWWWWWWSSSSSSSSSKK.",
    "..KDBAAAAAAAAASSBMMMMMMWWWAASSSSSSSSSSSSKKKK...",
    "...KDAAAAAAAAASBWWWWWWWWWWAASSSSSSSSKKKK.......",
    "...KDBAAAAAAASBBWWWWWWWWWWWAAAASSKKK...........",
    "....KKBBSSSSSBBAWWWWWWWWWWWWAAASSK.............",
    ".....KQBBBBBBBAAWWWWWWWWWWWWAAASSBK............",
    "....KQQBSBBBAAAAAWWWWWWWWWWAAASSSBK............",
    "....KQQBSAAAAAAAAWWWWWWWWWWAAASSSBK............",
    "....KQQZSSCAAAAAAWWWWWWWWWWAASSSSQK............",
    "....KQQZCWWWAAAAAAWWWWWWWWWASSSSBQK............",
    "....KQZCWWWWAAAAAAWWWWWWWWCAASSBBZQK...........",
    "....KQZCCWWWAAAAAAAWWWWWWWCCAABBZZQK...........",
    "...KQQZCCCCCCCCAAAAWWWWWWWCCCASZZZZQK..........",
    "...KQQZSCCCCCCCCSCCCCCWWWCCCAASZQQQQK..........",
    "...KQQQQSSCCCCCASSCCCCCCWCCAASSQQQQQQK.........",
    "...KQQQQQSSSSSSSSSSSCCCCCAASSSQQQQKKK..........",
    "....KKKKHQQQSSSQQQSSSSSSSSSSSQKKKK.............",
    ".......KHOOOOOOJHKQQQSSSSSHHHHHK...............",
    ".......KHHHHHHHHHHKKKHJJJJJJJJHHK..............",
    "......KHJJJJJJJJJHHKDJJJJJJJJJJHDK.............",
    ".....KDJJJJJJJJJJJHDDHJJJJJJJJHHDK.............",
    ".....KDHJJJJJJJJJHHDKDHHHHHHHHHDK..............",
    "......KDHHHHHHHHHHDK.KDDDDDDDDDK...............",
    ".......KDDDDDDDDDDK...KKKKKKKKK................",
    "........KKKKKKKKKK............................."
  ] };

  const churn = { x: 23, y: 16, rows: [
    "...........KKKKKKK...........",
    ".......KKKKCCCCCCCKKKK.......",
    ".....KKCCCCCSSSSSCCCCCKK.....",
    "....KCCCSSSWWWWWWWSSSCCCK....",
    "....KCCSWWWWWWWWWWWWWSCCK....",
    "...KCCSWWWWWWWWWWWWWWWSCCK...",
    "...KBCCSWWWWWWWWWWWWWSCCBK...",
    "....KCCCSSSWWWWWWWSSSCCCK....",
    "....KBBCCCCCSSSSSCCCCCBBK....",
    "....KCBBBBBCCCCCCCBBBBBCK....",
    "...KCCBSAACBBBBBBBASSSBCCK...",
    "..KCCCBSAACCCCCCAAASSSBCCCK..",
    ".KBCCBSSAACCCCCCAAASSSBBCCBK.",
    ".KCCBSSASSSSSSSSSSSSSSSBBCCK.",
    "KBCCBSAASSSSSSSSSSSSSSSSSBCBK",
    "KBCBSAAACCCCCCCAAAAAASSSSSBBK",
    "KBBSAAACCCCCCCAAAAAAAASSSSSBK",
    "KBBSAACCCCCCCCAAAAAAAASSSSSBK",
    "KBBSAACCWWCCCCAAAAAAAASSSSSBK",
    ".KBSAACCWWCCCCAAAAAAAASSSSSBK",
    ".KBSAACCWWCCCCAAAAAAAASSSSSBK",
    ".KBSAACCWWCCCCAAAAAAAASSSSSBK",
    ".KBSAACCWWCCCCAAAAAAAASSSSSBK",
    ".KBSAAACWWCCCAAAAAAAAASSSSSBK",
    ".KBSAAACWWCCCAAAAAAAAASSSSSBK",
    ".KBSAAACWWCCCAAAAAAAAASSSSSBK",
    ".KBSAAACCCCCCAAAAAAAAASSSSSBK",
    ".KBSAAACCCCCCAAAAAAAAASSSSSBK",
    ".KBSAAACCCCCCAAAAAAAAASSSSSBK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KBBBBCCCCCCCCCCCCCBBBBBBBBBK",
    "..KBSSAAAAAAAAAAAAAAAASSSBBK.",
    "...KBSSSSSSSSSSSSSSSSSSBBBK..",
    "....KBSSSSSSSSSSSSSSSSBBKK...",
    ".....KBBBBBBBBBBBBBBBBBK.....",
    "......KKKKKKKKKKKKKKKKK......"
  ] };

  const hands = { x: 11, y: 24, rows: [
    "....................................KKK....",
    "...................................KsssK...",
    "..................................KtttttK..",
    ".................................KtFFFtttK.",
    "............KKK..................KFFFFFttK.",
    ".........KKKsssKK...............KHtFFFtttHK",
    "........KtttttttsK..............KHtttttttHK",
    ".KKKKKKKKtFFFFFtssK.............KHtttttttHK",
    "KXXXXXXQttFFFFFttsK..............KHtttttHK.",
    "KXXXXXXXttFFFFFttsHK.............KHHsssHHK.",
    "KXXXXXXXtttttttttsHK..............KHHHHHK..",
    "KXXXXXXXHtttttttssHK...............KHHHK...",
    "KQQQXXXXXtttttttsHK.................KKK....",
    "KQQQQQQQQHHHsssHHHK........................",
    ".KKKQQQQQQHHHHHHHK.........................",
    "....KKKKKQQQHHHQQK.........................",
    ".........KKKKKKKK.........................."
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
    const a = t * Math.PI / 30;
    const angle = .18 * Math.sin(a);
    paint(merchant);
    tilt(churn, 36, 33, angle);
    const y = 21 + Math.round(1.6 * Math.cos(a * 2));
    const x = 37 + Math.round(12 * angle);
    span(x - 6, y, 13, "W");
    disk(x - Math.round(4 * Math.sin(2 * a)), y - 1, 2, "W");
    tilt(hands, 36, 33, angle);
    return canvas;
  };
})();
return milkmaid_16bit;
},
function(){
const copperowl_16bit = (() => {
  // からくりフクロウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    z: "#9cffe7", a: "#202e63"
  };

  const caseOwl = { x: -1, y: 18, rows: [
    ".......................KKKKKKK.......................",
    "...................KKKKJJJJJJJKKKK...................",
    "................KKKOOOOOOOOOOOJJJJKK.................",
    "..............KKOOOOOOOOOOOOOOOOOJJJKK...............",
    ".............KOOOGGGGGGGGGOOOOOOOOOJJJK..............",
    "............KOOGGGGGGGGGGGGGOOOOOOOOJJJKK............",
    "..........KKQQGGGGGGGGGGHHHHHOOOOOOOOJJQQKK..........",
    ".........KQZZQQQQQGGGHHHDDDDDHHHOOOOQQQQQQQK.........",
    "........KQZZZZZQQQQQHDDDDDDDDDDDHHQQQQQQZZZQK........",
    "......KKQZZZXXXZZQQQDDDDDDDDDDDDDHQQZZZZZZZZQKK......",
    ".....KQQZXXXXXZZZQQDDDDDDDDDDDDDDDHQZZZXXXZZZQQK.....",
    "....KQQZZXXXXXZZQQQDDDDDDDDDDDDDDDDQQZZXXXXZZZQQK....",
    "....KQQZXXXXXZZZQQDDDDDDDDDDDDDDDDDQQZZXXXXXZZZQK....",
    "...KQQZZXXXXXZZQQQDDDDDDDDDDDDDDDDDDQQZZXXXXXZZQQK...",
    "...KQQZZXXXXZZZQQQDDDDDDDDDDDDDDDDDDQQZZZXXXXXZZQK...",
    "...KQZZXXXXZZZQQQDDDDDDDDDDDDDDDDDDDDQQZZZXXXXXZQK...",
    "..KQQZZXXXXZZZQQQDDDDDDDDDDDDDDDDDDDDQQZZZZXXXXZQQK..",
    "..KQQZXXXXZZZQQQQDDDDDDDDDDDDDDDDDDDDQQQZZZZXXXZZQK..",
    "..KQZZXXZZZZZQQQDDDDDDDDDDDDDDDDDDDDDDQQZZZZZZZZZQK..",
    ".KQQZZZZZZZZQQQQDDDDDDDDDDDDDDDDDDDDDDQQQZZZZZZZZQQK.",
    ".KQZZZQQZZZQQQQDDDDDDDDDDDDDDDDDDDDDDDQQQZZZZZQQZZQK.",
    ".KQZQQQZZZQQQQQHDDDDDDDDDDDDDDDDDDDDDHHQQQZZZZZQQZQK.",
    "KQQQQKQZZQQQQQHHDDDDDDDDDDDDDDDDDDDDDHHQQQQQZZZQKQQQK",
    "KQQKKQQZQQQQJJHHDDDDDDDDDDDDDDDDDDDDDHHJQQQQQZZZKKKQK",
    ".KK.KQQQQQKHHJJHHDDDDDDDDDDDDDDDDDDDHHJJHHQQQQQZQK.K.",
    "....KQQQQK.KHHJJHHDDDDDDDDDDDDDDDDDHHJJHHKKKQQQQQK...",
    "...KQQQKK...KHHJGGHDDDDDDDDDDDDDDDHHHYYHK...KKQQQQK..",
    "...KQKK....KOGHHGGGGDDDDDDDDDDDDDHHYYYYOOK....KKQQK..",
    "....K.....KHGGGHHGGGGDDDDDDDDDDDHYYYYYGGOHK.....KK...",
    "..........KHGGGJJHHGGGGHDDDDDHHYYYYYJGGGOHK..........",
    "..........KHOGGJJGGHGGGGHHHHHHYYYYGJJGGOOHK..........",
    "...........KHOGJJGOOHKGGHHHHHHYYHOGJJGOOHK...........",
    "............KHOJJOOHK.KKKKKKKKKKKHOJJOOHK............",
    ".............KHJJHHK.............KHJJHHK.............",
    "..............KKKKK...............KKKKK.............."
  ] };

  const bob = { x: 19, y: 25, rows: [
    ".....KKK.....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
    "....KYOOK....",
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

  const face = { x: 4, y: -1, rows: [
    "...........................................K.",
    ".KK......................................KKHK",
    "KHHKKK................KKKK..............KHHHK",
    "KHOOHHKKK..........KKKHHHHKKKK.........KHHOHK",
    "KHOOOOHHHKKK...KKKKHHHGGGHHHHHKKKK...KKHHOOHK",
    "KHOOOOOOHHHHKKKHHHHHHYYYGGHHHHHHHHKKKHHHOQOHK",
    "KHOOQQOOOOHHHHHHHHOOYYXXXGGOOHHHHHHHHHOQQQOK.",
    ".KOOQQXXQOOOHHHOOOOHGYzzzGGHOOOOOOHHHOQQQQOK.",
    ".KOOQQQXXXXOOOOOOOOHGQzzzQGHOOGGGGGOQQQQQQHK.",
    ".KOOQQQQGGGGGGGGGOOHHGzzzGHHGGGGGGGGGOQQQQHK.",
    ".KOOQQQGGGGGGGGGGGOOHHGQGHHGGYYYYYGGGGOOQQHK.",
    ".KHOQQGYYYYYaaaGGGGOOHHHHHGGYYYYaaaGGGGOHOHK.",
    ".KHOOGYYYaaaaaaaaaGGOOHHHGGYYYaaaaaaaGGGOOHK.",
    ".KHOGGYYaaaaaaaaaaaGGOXXXGGYYaaaaaaaaaGGOOHK.",
    ".KHOGYYaaaaaaaaaaaaaGOOXXGGYaaaaaaaaaaaGOOHK.",
    ".KHOGGYaaaaaaaaaaaaaGOOXHGGGaaaaaaaaaaaGOOHK.",
    ".KHHGGYaaaaaaaaaaaaaGOOHHGGaaaaaaaaaaaaaOOHK.",
    "..KHGGaaaaaaaaaaaaaaaOOHHGGaaaaaaaaaaaaaOOHK.",
    "..KHGGaaaaaaaaaaaaaaaOOHHGGaaaaaaaaaaaaaOOHK.",
    "..KHGGaaaaaaaaaaaaaaaOOHHOGGaaaaaaaaaaaOOOHK.",
    "..KHOGGaaaaaaaaaaaaaOOOHHHOGaaaaaaaaaaaOOHK..",
    "..KHHOGaaaaaaaaaaaaaOOHHGHHOGaaaaaaaaaOOHHK..",
    "...KHOOaaaaaaaaaaaaaHHGGGGGHOOaaaaaaaOOOHK...",
    "....KHOOaaaaaaaaaaaHGGGGGGGGHOOOaaaOOOHHHK...",
    "....KHHOOaaaaaaaaaOOHGGGGGGHHHHOOOOOHHHHK....",
    ".....KHHOOOOaaaOOOOHHHGGGGGHQHHHHHHHHHKK.....",
    "......KHHHHOOOOOHHHHQHGGGGHQOOOHHHHHHHK......",
    ".......KHHHHHHHHHHOOOQHGGGHOOOOOHHHHHK.......",
    "........KHHHHHHHOOOOOOQHGHOOOHHHHHHHK........",
    ".........KHHHHHOOOOOOOOHHHHHHHHHHHKK.........",
    "..........KKHHHHHHHOOOOHHHHHHHHKKK...........",
    "............KKKKHHHHHHHHHHHKKKK..............",
    "................KKKKHHHHKKK..................",
    "....................KKKK....................."
  ] };

  const back = { x: 6, y: 1, rows: [
    "...............KKKKKKKKK...............",
    "...........KKKKQQQQQQQQQKKK............",
    "........KKKZZZZZZZZZZZZZQQQKKK.........",
    ".......KZZZZZZZZZZZZZZZZZZZQQQK........",
    ".....KKZZZZXXXXXXHHHHHZZZZZZQQQKK......",
    "....KZZZXXXXXXHHHGGGGGHHHZZZZZQQQK.....",
    "...KZZZXXXXXXHGGGGGGGGGGGHZZZZZQQQK....",
    "...KZZXXXXXXHGGGGXXXXXGGGGHZZZZQQQQK...",
    "..KZZZXXXXXHGGGXXXXXXXXZGGGHZZZZQQQK...",
    "..KZZXXXXXHGGGXXXXXXXXXXZGGGHZZZQQQQK..",
    ".KZZZZXXXHGGGXXXXXOOOXXZZZGGGHZZZQQQHK.",
    ".KZZZZXXXHGGXXXGGGGGGGOZZZZGGHZZZQQQQK.",
    ".KZZZZZXXHGGXXXGYYYYYGOOZZZGGHZZZQQQQK.",
    "KHZZZZZZHGGXXXGGYYYYYGGOZZZZGGHZZQQQQHK",
    "KHZZZZZZHGGXXXGGYYYYYGGOHZZZGGHZZQQQQHK",
    "KHQZZZZZHGGZZZGGGGGGGGGOHZZZGGHZQQQQQHK",
    "KHQZZZZZHGGZZZHGGGGGGGOOHZZZGGHZQQQQQHK",
    "KHQQZZZZHGGZZZZGGGGGGGOHZZZZGGHQQQQQQHK",
    ".KHQZZZZZHGGZZZHHHOOOHHHZZZGGHZQQQQQHK.",
    ".KHQQZZZZHGGZZZZHHHHHHHZZZZGGHQQQQQQHK.",
    ".KHHQQQZZHGGGZZZZZHHHZZZZZGGGHQQQQQHHK.",
    "..KHQQQQZZHGGGZZZZZZZZZZZGGGHQQQQQQHK..",
    "...KHQQQQQQHGGGZZZZZZZZZGGGHQQQQQQHK...",
    "...KHHQQQQQQHGGGGQQQQQGGGGHQQQQQQHHK...",
    "....KHHHQQQQQHGGGGGGGGGGGHQQQQQHHHK....",
    ".....KKHHQQQQQHHHGGGGGHHHQQQQQHHKK.....",
    ".......KHHHHQQQQQHHHHHQQQQQHHHHK.......",
    "........KKHHHHHQQQQQQQQQHHHHHKK........",
    "..........KKHHHHHHHHHHHHHHHKK..........",
    "............KKKKHHHHHHHKKKK............",
    "................KKKKKKK................"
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
    const a = t * Math.PI / 18;
    const turn = Math.PI * 2 * Math.max(0, Math.min(1, (t - 18) / 30));
    const ratio = Math.cos(turn);
    const side = ratio < 0 ? back : face;
    const shift = Math.round(4 * Math.sin(turn));
    paint(caseOwl);
    tilt(bob, 25, 26, .41 * Math.sin(a));
    const width = .46 + .54 * Math.abs(ratio);
    side.rows.forEach((row, j) => {
      const v = side.y + j;
      for (let i = 0; i < row.length; i++) {
        const x = 25 + shift + Math.round((side.x + i - 25) * width);
        dot(x, v, row[i]);
      }
    });
    if (ratio > .26) {
      const iris = Math.round(2 + 3.5 * Math.abs(Math.sin(a + .7)));
      for (const [x,y] of [[17,17],[37,16]]) {
        const u = 25 + shift + Math.round((x - 25) * width);
        const size = Math.round(iris * width);
        disk(u, y, size, "X");
        disk(u + 1, y, Math.max(1, size - 2), "K");
        disk(u + 2, y - 2, 1, "W");
      }
    }
    return canvas;
  };
})();
return copperowl_16bit;
},
function(){
const anteater_16bit = (() => {
  // オオアリクイの歩み　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    y: "#9b7d71"
  };

  const tail = { x: -1, y: 14, rows: [
    ".......KKKK.............",
    "......KDDDDKKKKK........",
    ".....KDDDDDDDDDDK.......",
    "....KDDBBBBDDDDDDK......",
    "....KDBBBSSBBBBDDDK.....",
    "...KDDSSSSSSSBBBDDDK....",
    "..KDDBBBBSSSSSSBBDDDK...",
    "...KDDDBBBSSSASSSBDDDK..",
    "....KDDBBSSSASSSSBBDDDK.",
    "...KDDBSSSSASSSSBBBBDDDK",
    "...KDBSSSSASSSSSBBBBBDDK",
    "..KDBSSBSASSSSSSBBBBBDK.",
    "..KDBBBSASSSSSSBBBBBDDK.",
    ".KDBDBBASSSSSSSBBBBBDK..",
    ".KDDDBSSSSSSSSBBBBBDDK..",
    "KDDDDBSSSSSSBBBBBBBDK...",
    ".KKDBSSSSSBBBBBBBBDDK...",
    ".KDDBSSSBBBBBBBBBDDK....",
    ".KDBSSBBBBBBBBBBDDDK....",
    ".KDBBBBBBBBBBBBDDDK.....",
    ".KDBBBBBBBDBBBDDDK......",
    ".KBBBBBDDDDBBDDKK.......",
    ".KBBDDDDDDDBDDK.........",
    "KDDDDDDDDKDDDK..........",
    "KDDDDDKKKDDKK...........",
    "KDDKKK..KDK.............",
    ".KK......K.............."
  ] };

  const body = { x: 11, y: 8, rows: [
    "................KKKK.............",
    "..............KKDDDDKKKKK........",
    "............KKDDBBBBDDDDDK.......",
    "..........KKDWWWBBBSSBBBDDK......",
    "........KKKKWWWWWSSSSSBBBDDKK....",
    "......KKKKKKKKWWWWSSSSSSBBBDDK...",
    ".....KDDBKKKKKKKWWWSSSSSSBBBDDK..",
    "....KDDBSKKKKKKKKKWWSSSSBBBBBDDK.",
    "....KDBBSSKKKKKKKKKKWSSSBBBBBBBDK",
    "...KDBBSSSKKKKKKKKKKKKSBBBBBBBBBK",
    "..KDDBSSSSSKKKKKKKKKKKKKBBBBBBBDK",
    ".KDDBSSSSSSSKKKKKKKKKKKKKBBBBBBK.",
    ".KDBBSSSSSSSKKKKKKKKKKKKKBBBBBDK.",
    "KDBBSSSSSSSSSKKKKKKKKKKKKKBBBBDK.",
    "KDDSSSSSSSSSSKKKKKKKKKKKKKWBBDDK.",
    ".KDDSSAASSSSSSKKKKKKKKKKKKKWBDK..",
    ".KDDDBAASSSSSSKKKKKKKKKKKKKKWDK..",
    "..KDDAAADDSSSSSKKKKKKKKKKKKKWDK..",
    "..KDDAABBDDDDSBBKKKKKKKKKKKKKK...",
    "...KAAABBBBDDDDBKKKKKKKKKKKKKK...",
    "...KAABBBBBBBDDDDKKKKKKKKKKKKKK..",
    "....KDBBBBBBDDDDDKKKKKKKKKKKKK...",
    "....KBBBBBBBDDDDDDKKKKKKKKKKK....",
    "....KBBBBBBDDDDDDDDWWKKKKKK......",
    "...KBBBBBBBDDKKKKKDDWWDKK........",
    "...KBBBBBBDDDK....KKKKK..........",
    "..KDBBBBBBDDK....................",
    "..KDBBBBBDDDK....................",
    "..KDDBBBBBDK.....................",
    "...KDBBBBBDK.....................",
    "...KDBBBBBBDK....................",
    "...KDBBBBBBDK....................",
    "...KDDDDDDDDDK...................",
    "....KKKKKKKKK...................."
  ] };

  const arm = { x: 28, y: 24, rows: [
    "........KK.......",
    "....KKKKBBK......",
    "..KKBBCCCBK......",
    ".KBCCCWWCBK......",
    ".KBCWWWWCBK......",
    ".KBCWWWWBBK......",
    ".KBCWWWCBK.......",
    ".KBCWWWCBK.......",
    "KBCCWWWCBK.......",
    "KBCCWWWBBK.......",
    "KBCCWWCBBKK......",
    "KBCCWWCCCBBK.....",
    "KBCCWWWCCCBBK....",
    "KBBCWWWWCCCBBKK..",
    ".KBCWWWWDDCCCBBK.",
    ".KBBCCCWDDCCCCBBK",
    ".KBBCCCCDDBBBBBK.",
    ".KBBBBBBDDBBBBK..",
    "..KKKKKBBBBBBK...",
    ".......KKKKKK...."
  ] };

  const face = { x: 30, y: 11, rows: [
    "...KKK...K..................",
    "..KyyyKKKBK.................",
    ".KyyyyyBBSBK................",
    "KDyyyyyDSSSBKK..............",
    "KDyyyyyDAAASSBK.............",
    "KDDyyyDDAAAASSBK............",
    ".KDDDDDKKKKKAASBK...........",
    "..KDDDKKKKWWKAASBK..........",
    "..KSSSKKKKWWKKAABK..........",
    "..KBSSSSKKHHKKKAABK.........",
    "...KSSSSSKKKKKKAASBK........",
    "...KBSSSSSSKKKKKAASBK.......",
    "...KBSSSSSSSSAAKKAABK.......",
    "....KBBSSSSSSSAAAAASBK......",
    "....KBBBBBBSSSSAAAAASBK.....",
    ".....KKKBBBBBSSSSAAASBK.....",
    "........KKKKBBSSSSAAASBK....",
    "............KBBSSSSAAASBK...",
    ".............KBBSSSSSASSBK..",
    "..............KBBSSSSSASBK..",
    "...............KBBBSSSDDDBK.",
    "................KBBBSDSSDDK.",
    ".................KBBDDDDDDDK",
    "..................KBBDDDDDK.",
    "...................KBBDDDK..",
    "....................KKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const a = t * Math.PI / 18;
    const pace = .36 * Math.sin(a * 2);
    tilt(tail, 18, 22, .21 * Math.cos(a));
    tilt(arm, 33, 28, -pace, 2, -1 - Math.round(Math.max(0, 3 * Math.cos(a * 2))));
    paint(body);
    tilt(arm, 33, 28, pace, -2, Math.min(0, Math.round(3 * Math.cos(a * 2))));
    tilt(face, 36, 18, .08 + .27 * Math.sin(a));
    return canvas;
  };
})();
return anteater_16bit;
},
function(){
const crystalveil_16bit = (() => {
  // 星読みのヴェール　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const veil = { x: -1, y: 2, rows: [
    "........................KKK.........................",
    "....................KKKKfffKKKK.....................",
    ".................KKKfffffffffffKKKK.................",
    ".............KKKKffffffgggggfffffffKKKK.............",
    ".........KKKKffffgggggggggggggggggfffffKKKK.........",
    ".......KKffgggggggggggggggggggggggggggggfffKK.......",
    "......KfggggggggggggggggggggggggggggggggggggfK......",
    "......KfggggggggggggggggggggggggggggbbbbbgggfK......",
    "......KfggggggggggggggggggbbbbbbbbbbbbbiigggfK......",
    "......KfgggggghhhbbbbbbbbbbbbbbbbbbbiiiiigggfK......",
    "......KfgghhhhhhhbbbbbbbbbbbbbbbbbbhiiiibggffK......",
    "......KffghhihhhhcccbbbbbbbbbbbbbhhhiiiigggffK......",
    "......KffghiihhhbccddcccbbbbbbbbhhhbiiiigggffK......",
    "......KffgiiihhhbddddcccbbbbbbhhhhhbiiibgggfK.......",
    "......KffhiiihhhbddddccbbbbbhhhhhhhbiiibgggfK.......",
    "......KffhiiihhhcdddcccbbbbhhhhhhhhiiibbgggfK.......",
    "......KffiiiihhbcdddcccbbbbhhhhhhhbiiibbggffK.......",
    "......KffiiihhhbddddccbbbbbhhhhhhhbiiibgghffK.......",
    "......KfgiiihhhbddddccbbbbbhhhhhhhbiiibgghffK.......",
    "......KfgiiihhhbdddccbbbbbbhhhhhhbbiiibgghhfK.......",
    "......KfiiiihhbbdddccbbbbbbhhhhhhbbiiiigghhffK......",
    ".....KfgiiiihhbcdddccbbbbbbhhhhhhbbbiiigghhffK......",
    ".....KfgiiiihhbcdddcbbbbbbhhhhhhhhbbiiigghhhffK.....",
    ".....KfgiiiihhbcddccbbbbbbhhhhhhhhbbiiigghhhffK.....",
    "....KfgiiiihhbbdddccbbbbbbhhhhhhhhbbbiibghhhffK.....",
    "....KfgiiiihhbbddcccbbbbbbhhhhhhhhbbbiibghhhhffK....",
    "....KfgiiihhhbbddcccbbbbbbhhhhhhhhhbbbibghhhhffK....",
    "...KffgiiihhhbcdccccbbbbbbhhhhhhhhhbbbiigghhhgffK...",
    "...KfghiihhhbbccccccbbbbbbhhhhbhhhhbbbiigghhhhffK...",
    "..KffghiihhhbbccccccbbbbbbhhhhbhhhhbbbbigghhhhgffK..",
    "..KffhiihhhhbbccccccbbbbbbhhhhbhhhhhbbbigghhhhgffK..",
    "..KfghiihhhhbbccccccbbbbbbhhhhbhhhhhbbbbgghhhhhffK..",
    ".KffghihhhhbbbccccccbbbbbbhhhhbbhhhhbbbbbghhhhhgffK.",
    ".KffhhihhhhbbcccccccbbbbbbhhhbbbhhhhbbbbbghhhhhgffK.",
    ".KfghhhhhhhbbcccccccbbbbbhhhhbbbhhhhhbbbbghhhhhhgffK",
    "KfGgghhhhhhbbccccbgbbbbbbhhhhbbbgghhhbbbbghhhhhhYYfK",
    "KffGGgghhhbbbbbbggYGbbbbbhhhbbbgGGggggbbbghhhYYYfKK.",
    ".KfffGGgghbbbbgYYYffGgbbbhhhbbgYgfGGGGggggYYYffKK...",
    "..KKfffGGgbbYYYfffKKfGgbbhhbbgYfKKffffGGYYffKKK.....",
    "....KKfffGYYfffKKK..KfGGbhhbgYfK..KKKKffffKK........",
    "......KKfffKKKK......KffGhbgYfK.......KKKK..........",
    "........KKK...........KKfGgYfK......................",
    "........................KfYfK.......................",
    ".........................KfK........................",
    "..........................K........................."
  ] };

  const circlet = { x: 3, y: -1, rows: [
    "......................K.....................",
    ".....................KHK....................",
    ".KK.................KHHHK................KK.",
    "KHHKK..............KHHaHHK.............KKHHK",
    "KHOHHKK..........KKHHanaHHKK.........KKHHOHK",
    "KHOGOHHKKK......KHHHadnnaHHHK......KKHHOYOHK",
    "KHOGYGOHHHKK..KKHHHHadWWnHHHHKK..KKHHOYYGOHK",
    "KHOOYYYGOHHHKKHHHHHadWWWnaHHHHHKKHHHOYYGOOHK",
    "KHOOYYGGGGOHHHHHHHadWWWnnnaHHOHHHHOYGGGGOOHK",
    ".KHOGYYYGGYGOHHHHaddWWdnnnnaHHOHOYYYYYGGOHK.",
    ".KHOHYYYGGHYYGOHHadWWWdnnnnnHHGOYYHYYYGGHHK.",
    ".KHOHYYYGGHYYYHHadWWWddccnnnaHHYYYHYYYGGHHK.",
    ".KHOHHGGGHHYYHHadWWWdddccccnnaHHYYHHGGGHHHK.",
    ".KHOOHHHHHYYYYHHaWWddddcccccaHHGGGGHHHHHOHK.",
    ".KHHHOHHHOYYYGGHHacccccccccaHHGGGGGOHHHHHHK.",
    "..KKHHHHOOOOOGGHHaacccccccaaHHGGGOOOOHHHKK..",
    "....KKKHHHOOOOOGHHacccccccaHHGGOOOOHHKKK....",
    ".......KKHHHHOOOGHHacccccaHHGOOOOHHKK.......",
    ".........KKKHHHOOOHHacccaHHOOOOHKKK.........",
    "............KKHHHOOHaacaaHOOOHKK............",
    "..............KKHHOOHaaaHOOHHK..............",
    "................KHHHHHaHHHHKK...............",
    ".................KKHHHHHHHK.................",
    "...................KHHHHHK..................",
    "....................KKHKK...................",
    "......................K....................."
  ] };

  const pendant = { x: -5, y: -1, rows: [
    ".....K.....",
    "....KHK....",
    "...KHcHK...",
    "..KHcdcHK..",
    "..KHcWccK..",
    ".KHcWdccHK.",
    "KHHWdddccHK",
    "KHcddddccHK",
    ".KHccddcHK.",
    ".KHHcccHHK.",
    "..KHHcHHK..",
    "...KKHKK...",
    ".....K....."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const a = t * Math.PI / 33;
    const wave = y => 4 * Math.sin(a - y * .105) * (y / 44) ** 2;
    bend(veil, (j, y) => wave(y));
    paint(circlet);
    for (const [x,y,delay] of [[9,40,0],[25,43,17],[39,39,34]]) {
      const angle = .23 * Math.sin(a - delay * .08);
      const u = x + Math.round(wave(y));
      tilt(pendant, 0, 0, angle, u, y);
      if (t >= delay && t < delay + 11) shine(u - Math.round(angle * 5), y + 5, 2);
    }
    if (t >= 51) shine(23, 8, 3);
    return canvas;
  };
})();
return crystalveil_16bit;
},
function(){
const mangoshave_16bit = (() => {
  // マンゴーかき氷　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    d: "#64ceff"
  };

  const glass = { x: 0, y: 17, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    "...........KKKKKKKSSSSSSSSSSSSSSSKKKKKKK...........",
    ".......KKKKSSSAAAAAAAAAAAAAAAAAAASSSSSSSKKKK.......",
    ".....KKSSAACCCCCCCCCCCCCCCCCAAAAAAAAAASSSSSSKK.....",
    "...KKSAACCCCCWWWWWWWWWCCCCCCCCCAAAAAAAAAASSSSSKK...",
    "..KSAAACCCCCCWWWWWWWWWCCCCCCCCCCAAAAAAAAAAASSSSSK..",
    ".KSAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAASSSSSK.",
    "KBSAAAAAAAACCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAASSSSSBK",
    "KBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBK",
    "KBBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBK",
    ".KBBBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBK.",
    "..KBBBBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSBBBBK..",
    "...KKBBBBBBSSSAAAAAAAAAAAAAAAAAAASSSSSSSBBBBBBBK...",
    "....KBBABBBBBBBBBBSSSSSSSSSSSSSSSBBBBBBBBBBAABK....",
    ".....KBAAACdBBBBBBBBBBBBBBBBBBBBBBBBBBBCAAAABBK....",
    ".....KBBAAACCdddddddBBBBBBBBBBBdddddddCAAAABBK.....",
    "......KBBAAACCdddddddddddddddddddddddCCAAAABBK.....",
    "......KBBAAAACWWdddddddddddddddddddddCAAAABBK......",
    ".......KBBAAAAWWWWddddddddddddddddddCAAAAABBK......",
    ".......KBBBAAAAWWWWWdddddddddddddddCAAAAABBK.......",
    "........KBBBBAAACWWWWWddddddddddddCAAAAABBK........",
    ".........KBBBBAAACCWWWdddddddddddAAAAABBKK.........",
    "..........KKBBBBAAAAAAAdddddCCCCAAAABBBK...........",
    "............KKBBBAAAAAAAAAAAAAAAAABBBKK............",
    "..............KKBBBAAAAAAAAAAAAABBBBK..............",
    "................KKBBBBBBBBBBBBBBBBKK...............",
    "..................KKKBAAAAAASBKKKK.................",
    "...............KKKKKABAAAAAASBSKKKKK...............",
    ".............KKAACCCCBAAAAAASBAAAASSKK.............",
    "............KSAACCCWWBSAAAASSBAAAAASSSK............",
    "............KAAAACCCCCBSSSSSBAAAAAAASSK............",
    "...........KBSAAAAAAAAABBBBBAAAAAAASSSBK...........",
    "............KBBAAAAAAAAAAAAAAAAAAASSBBK............",
    ".............KBBBBBBAAAAAAAAASSBBBBBBK.............",
    "..............KKBBBBBBBBBBBBBBBBBBBKK..............",
    "................KKKKKBBBBBBBBBKKKKK................",
    ".....................KKKKKKKKK....................."
  ] };

  const ice = { x: 2, y: 0, rows: [
    "...................BBBBBB.....................",
    ".................BBCCCCCABB...................",
    "................BCWWWWWCCCAB..................",
    "...............BCWWWWWWWCCCABB................",
    "...............BCCWWWWWCCCCASABB..............",
    "..............BACCCCCCCCCCCASAAAB.............",
    "..............BWSCCWWWWWCCASSCAAB.............",
    ".............BCCWWWWWWWWWWSSCCCAAB............",
    "...........BBSCWWWWWWWWWWWWWCCCAASB...........",
    ".........BBACSWWWWWWWWWWWWWWWCCAASBBB.........",
    ".......BBCCWWSWWWWWWWWWWWWWWWCAASSAAABB.......",
    "......BACWWWWWWWWWWWWWWWWWWWWWAASCCCAAAB......",
    ".....BACCWWWWWWWWWWWWWWWWWWWWWSSCCCCCAAAB.....",
    ".....BCCCWWWWWWWWWWWWWWWWWWWWWSWWCCCCCAAAB....",
    "....BSCCWWWWWWWWWWWWWWWWWWWWWSWWCCCCCCCAAB....",
    "....BSCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAASB...",
    "....BSAWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAASB...",
    "...BBCAWWWWWWWWWWWWWWWWWWWCCCCCCAAAAAAAAASB...",
    "..BCCCCWWWWWWWWWWWWWWWWCCCCCCCCCCCWWCCCAAAB...",
    ".BCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWWCCCAAB..",
    "BCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWCCCCAAB.",
    "BCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCWCCCCAASB",
    "BCCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAASB",
    "BSCCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAASB",
    ".BSCCCCCCCCCWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAASB",
    "..BSSSAAAAASSWWWWWWWWWWWWWWWCCCCCCCCCCCCCAASB.",
    "...BSSSSSSSSSAWWWWWWWWWWWWWCCCCCCCCCCCCAASSSB.",
    "....BBSSSSSAAAAWWWWWWWWWWWCCCCCSAAAAAAASSSSB..",
    "......BBBSSSSSSSSAWWWWWAAAAAAASSSSSSSSSSSBB...",
    ".........BBBSSSSSSSSSSSSSSSSSSSSSSSSSSBBB.....",
    "............BBBBBBBSSSSSSSSSBBBBBBBBBB........",
    "...................BBBBBBBBB.................."
  ] };

  const fruit = { x: 7, y: 5, rows: [
    "...............................HH.......",
    "...........................HHHHJJH......",
    ".........................HHJJYYYGJH.....",
    "........................HYYYYYYGGJH.....",
    "........................HYYYYYGGGGJH....",
    "........HH..............HYYYYGGGGGJH....",
    "....HHHHJJH............HJOGGGGGGGGJJH...",
    "..HHJJYYYGJH...........HJJGGGGGGOOOJH...",
    ".HYYYYYYGGJH..........HHJJGGOOOOOOOJH...",
    ".HYYYYYGGGGJH.....HHHHJJHJOOOOOOOOJJH...",
    ".HYYYYGGGGGJH...HHJJYYYGJHOOOOOOOJJH....",
    "HJOGGGGGGGGJJH.HYYYYYYGGJHOOOOJJJJJH....",
    "HJJGGGGGGOOOJH.HYYYYYGGGGJHJJJJHHHHH....",
    "HJJGGOOOOOOOJH.HYYYYGGGGGJHHHHHHHHJJH...",
    ".HJOOOOOOOOJJHHJOGGGGGGGGJJHHHJJYYYGJH..",
    "..HOOOOOOOJJHHJJJGGGGGGOOOJHYYYYYYGGJH..",
    "..HOOOOJJJJJYYYJJGGOOOOOOOJHYYYYYGGGGJH.",
    "...HJJJJYYYYYYGGJOOOOOOOOJJHYYYYGGGGGJH.",
    "....HHHHYYYYYGGGGOOOOOOOJJHJOGGGGGGGGJJH",
    ".......HYYYYGGGGGOOOOJJJJJHJJGGGGGGOOOJH",
    "......HJOGGGGGGGGJJJJJHHHHHJJGGOOOOOOOJH",
    "......HJJGGGGGGOOOJHHH.....HJOOOOOOOOJJH",
    "......HJJGGOOOOOOOJH........HOOOOOOOJJH.",
    ".......HJOOOOOOOOJJH........HOOOOJJJJJH.",
    "........HOOOOOOOJJH..........HJJJJHHHH..",
    "........HOOOOJJJJJH...........HHHH......",
    ".........HJJJJHHHH......................",
    "..........HHHH.........................."
  ] };

  const drop = { x: -4, y: -5, rows: [
    "...HHH...",
    "..HGGGH..",
    ".HYYYGGH.",
    ".HYYYGGH.",
    "HJYYYGGJH",
    "HJGGGGGJH",
    "HJGGGGGJH",
    ".HJGGGJH.",
    ".HJJJJJH.",
    "..HJJJH..",
    "...HHH..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const k = (t + 32) % 60;
    paint(glass);
    ice.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = ice.x + i, y = ice.y + j;
        const flow = y * .83 + Math.abs(x - 24) * .6 + 2 * Math.sin(x * .8);
        const c = row[i];
        if (c === ".") continue;
        const wet = flow < Math.min(32, k, (60 - k) * 2);
        const tint = c === "W" ? "Y" : c === "C" ? "G" : c === "B" ? "H" : "T";
        dot(x, y, wet ? tint : c);
      }
    });
    paint(fruit);
    if (k > 29 && k < 49) {
      const age = k - 30;
      const y = 25 + Math.round(.068 * age * age);
      if (age < 13) for (let j = 25; j < y; j++) span(38, j, 3, "G");
      paint(drop, 39, y);
    }
    return canvas;
  };
})();
return mangoshave_16bit;
},
function(){
const marketstall_16bit = (() => {
  // 朝市の果物屋台　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", I: "#ffdf9e", V: "#154336",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const stand = { x: 2, y: 9, rows: [
    "...KKKK..................................KKKK...",
    "..KHJJHK................................KHJJHK..",
    ".KHIIIIHK..............................KHTTTTHK.",
    ".KHOOOJHK......KK......................KHOOOJHK.",
    ".KHOOOJHK...KKKVVK.....................KHOOOJHK.",
    ".KHOOOJHK..KRRRVVK.....................KHOOOJHK.",
    ".KHOOOJHK.KPPPRRK......................KHOOOJHK.",
    ".KHOOOJHKKPPPPPRRK.....................KHOOOJHK.",
    ".KHOOOJHKMRPPPRRRMKKK..................KHOOOJHK.",
    ".KHOOOJHKMRRRRRRRMKVVK........KKK......KHOOOJHK.",
    ".KHOOOJHKMMRRRRRMMRVVK.......KTTTK.....KHOOOJHK.",
    ".KHOOOJHPPMMRRRMMPRRK.......KGGGTTK....KHOOOJHK.",
    ".KHOOOJPPPPMMMMMPPPRRK.....KGGGGGTTK...KHOOOJHK.",
    ".KHOOOMRPPPRMMMPPPRRRMK...KJTGGGTTTJK..KHOOOJHK.",
    ".KHOOOMRRRRRRMRRRRRRRMKK..KJTTTTTTTJK..KHOOOJHK.",
    ".KHOOOMMRRRRRMMRRRRRMMVVK.KJJTTTTTJJK..KHOOOJHK.",
    ".KHOORRMMRRRMMMMRRRMMRVVK.KTJJTTTJJTTK.KHOOOJHK.",
    ".KHOPPPRMMMMMPRMMMMMPRRKKKGGGJJJJJGGTTKKHOOOJHK.",
    ".KHPPPPPRMMMPPPRMMMPPPRRHGGGGGJJJGGGGTTKHOOOJHK.",
    ".KMRPPPRRMRPPPRRMRPPPRRRJTGGGTTJTGGGTTTJHOOOJHK.",
    ".KMRRRRRRMRRRRRRMRRRRRRRJTTTTTTJTTTTTTTJHHHHJHK.",
    ".KMMRRRRRMMRRRRRMMRRRRRMJJTTTTTJJTTTTTJJJJJJHHK.",
    ".KHHTIIIIIIIIIIITTTTTHHHHHTTTTTTTTTTTTTTTTTTHHK.",
    ".KHHTTTTTTTTTTTTTTTTTHHHHHTTTTTTTTTTTTTTTTTTHHK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    ".KHHJJOOOOOOOOOOOOOOOHHHHHOOOOOOOOOOOOOOOJJJHHK.",
    ".KHHJJOOOOOOOOOOOOOOOHHHHHOOOOOOOOOOOOOOOJJJHHK.",
    ".KHHJJJJJJJJJJJJJJJJJHHHHHJJJJJJJJJJJJJJJJJJHHK.",
    ".KHHJJJJJJJJJJJJJJJJJHHHHHJJJJJJJJJJJJJJJJJJHHK.",
    ".KJIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIJK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHK",
    "KHJOOOOOOOOOOOJJJJOOOOOOOOOOOOOOJJJJOOOOOOOOJJHK",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK.",
    ".KHHHHHHHJJJJJJJJJHHHHHHHHHHHHHHJJJJJJJJJJJHHHK.",
    ".KHOOOJJJJJJJJJJKKKKKKKKKKKKKKKKKKJJJJJJJJJJJHK.",
    ".KHOOOJJJJJJJJKK..................KKKJJJJJJJJHK.",
    ".KHJOJJJJJJKKK.......................KKKHJJJJHK.",
    ".KHHJJHHKKK............................KHHJJHHK.",
    "..KHHHHK................................KHHHHK..",
    "...KKKK..................................KKKK..."
  ] };

  const roof = { x: -1, y: -1, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK........",
    ".......KOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYOK.......",
    "......KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOHK......",
    "......KaHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHaK......",
    "......KaccccccCCCCCCccccccCCCCCCccccccCCCCCCCHaaK......",
    ".....KaccddcccCWWCCCcddcccCWWCCCcddccccWWCCCCCaaaK.....",
    "....KaacdddccCWWWCCCcddcccCWWCCCCddccccWWWCCCCCaaaK....",
    "....KacdddcccCWWCCCcdddcccCWWCCCCdddccccWWCCCCCaaaaK...",
    "...KacdddcccCWWWCCCcddccccCWWCCCCcddccccWWWCCCCCaaaK...",
    "..KacdddccccWWWCCCCcddccccCWWCCCCcddcccccWWWCCCCCaaaK..",
    ".KaadddccccCWWCCCCCdddccccCWWCCCCCdddccccCWWCCCCCCaaaK.",
    ".KadddcccccWWWCCCCcddcccccCWWCCCCCcddcccccWWWCCCCCaaaK.",
    "KacddcccccCWWCCCCCcddcccccCWWCCCCCcddcccccCWWCCCCCCaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const hem = { x: 0, y: 11, rows: [
    "...KKKKK...KKKKK...KKKKK...KKKKK...KKKKK...KKKKK...",
    "..KbbbbbK.KAAAAAK.KbbbbbK.KAAAAAK.KbbbbbK.KAAAAAK..",
    ".KbdddddbKAWWWWWAKbdddddbKAWWWWWAKbdddddbKAWWWWWAK.",
    "KaccccccbSCCCCCCAaccccccbSCCCCCCAaccccccbSCCCCCCASK",
    "KaccccccbSCCCCCCAaccccccbSCCCCCCAaccccccbSCCCCCCASK",
    "KabccccbbSACCCCAAabccccbbSACCCCAAabccccbbSACCCCAASK",
    ".KabbbbbaKSAAAAASKabbbbbaKSAAAAASKabbbbbaKSAAAAASK.",
    "..KaaaaaK.KSSSSSK.KaaaaaK.KSSSSSK.KaaaaaK.KSSSSSK..",
    "...KKKKK...KKKKK...KKKKK...KKKKK...KKKKK...KKKKK..."
  ] };

  const orange = { x: 28, y: 11, rows: [
    "....KKK....",
    "...KTTTK...",
    "..KGGGTTK..",
    ".KGYYGGTTK.",
    "KJTGGGTTTJK",
    "KJTTTTTTTJK",
    "KJJTTTTTJJK",
    ".KJJTTTJJK.",
    "..KJJJJJK..",
    "...KJJJK...",
    "....KKK...."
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
    const k = (t + 26) % 60;
    const roll = Math.min(1, Math.max(0, (k - 6) / 16), (60 - k) / 14);
    paint(stand);
    const dx = Math.round(11 * roll);
    const dy = Math.round(12 * roll - 2.3 * Math.abs(Math.sin(roll * Math.PI * 2)));
    tilt(orange, 33, 16, roll * 3.2, dx, dy);
    paint(roof);
    for (let i = 0; i < hem.rows[0].length; i++) {
      const offset = Math.round(1.5 * Math.sin(t * Math.PI / 15 + i * .16));
      const h = hem.rows.length + offset;
      for (let j = 0; j < h; j++) {
        const row = hem.rows[Math.floor(j * hem.rows.length / h)];
        dot(hem.x + i, hem.y + j, row[i]);
      }
    }
    span(40, 31, 6, "T");
    return canvas;
  };
})();
return marketstall_16bit;
},
function(){
const spiralgalaxy_16bit = (() => {
  // 星雲の渦　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", u: "#ffcedc"
  };

  const core = { x: 16, y: 17, rows: [
    ".......ggggggg.......",
    "....ghhhhhhhhhggg....",
    "...hiiiiiiihhhhhgg...",
    "..hiiiiYYYYYGhhhhgg..",
    ".hiiiYFFFFFFYYGhhhgg.",
    ".hhiYFFFFFFFYYYGhhgg.",
    "fhhhYYFFFFFFYYYGOhggf",
    "fhhhYYYWWFFFWWWGOhggf",
    "fhhhOYYWWFFFWWWOOhggf",
    ".fhhhOOYYFFFGOOOhggf.",
    ".ffhhhOOOFFFOOOhggff.",
    "..ffghhhhOOOhhgggff..",
    "...ffffgggggggffff...",
    ".....fffffffffff.....",
    "........fffff........"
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
    const t = frame % 84;
    const a = (t + 12) * Math.PI / 42;
    const paths = [];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j <= 85; j++) {
        const angle = a + i * Math.PI + j * .066;
        const r = 4 + j * .28;
        const x = r * Math.cos(angle), y = r * Math.sin(angle) * .59;
        const u = 26 + Math.round(.92 * x + .39 * y), v = 24 + Math.round(.92 * y - .39 * x);
        const weight = 1 + Math.round(3.4 * Math.sin(j * Math.PI / 91));
        paths.push([u,v,weight,j]);
      }
    }
    for (const [x,y,r] of paths) disk(x, y, r + 1, "a");
    for (const [x,y,r,j] of paths) disk(x, y, r, j < 49 ? "g" : "b");
    for (const [x,y,r,j] of paths) {
      disk(x, y, Math.max(0, r - 2), j < 48 ? "h" : "c");
      if (j % 12 === 5) disk(x, y, 1, j < 45 ? "u" : "n");
    }
    paint(core);
    for (const [x,y,s] of [[6,12,0],[33,4,23],[47,27,41],[12,41,63],[36,39,12]]) {
      const bright = (t + s) % 84 < 27;
      shine(x, y, bright ? 2 : 1, bright ? "W" : "d");
    }
    if (t % 42 < 16) shine(26, 23, 5, "W");
    return canvas;
  };
})();
return spiralgalaxy_16bit;
},
function(){
const checkin_16bit = (() => {
  // 入場を確認　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#154336", U: "#4db349",
    L: "#adec55", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const reader = { x: 10, y: 22, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK........",
    "......KDabbbbbbbbbbbbbbbbbbbbbbbbbbDDK.......",
    ".....KDDabccccccccccccccccccccccccbbDK.......",
    ".....KDabcddddddddddddddddddddcccccbDDK......",
    "....KDDabcdddddddddddddddddddccccccbbDK......",
    "....KDabcddddDDDDDDDDDDDDDDDDDDDccccbDDK.....",
    "....KDabcddddDaaaaabbaaaaabbaaaDDcccbbDK.....",
    "...KDDbcddddDaaaaabbbaaaabbbaaaaDccccbDDK....",
    "...KDabcddddDaaaabbbaaaabbbaaaaaDDcccbbDK....",
    "..KDDbcddddDaaaabbbaaaabbbaaaaaaaDccccbDDK...",
    "..KDabcddddDaaabbbaaaabbbaaaaaaaaDDcccbbDK...",
    "..KDbcddddDaaabbbaaaabbbaaaaaaaaaaDccccbDDK..",
    ".KDDbcddddDaabbbaaaabbbaaaaaaaaaaaDDcccbbDK..",
    ".KDbcddddDaabbbaaaabbbaaaaaaaaaaaaaDccccbDDK.",
    "KDDbcddddDDDbbDDDDDbbDDDDDDDDDDDDDDDDcccbbDK.",
    "KDbcccdddddddddddddccccccccccccccccccccccbDDK",
    "KDabccdddddddcccccccccccccccccccccBBBDDcbbbDK",
    "KDabbcccccccccccccccccccccccccccBBRRRRRDbbaDK",
    "KDaabbcccccccccccccccccccccccccBBRPPPRRRDaaDK",
    "KDaabbbccccccccccccccccccccccccBMPPPPPRRMKaDK",
    "KDaaabbbbbbbbbbbbbbbbbbbbbbbbbbBMRPPPRRRMKaDK",
    "KDaaabbbbbbbbbbbbbbbbbbbbbbbbbbKMMRRRRRMMKaDK",
    "KDaaaaaAAAAAAAAAAAAAAAaaaaaaaaaaKMMMMMMMKaaDK",
    "KDaaaaaAAAAAAAAAAAAAAAaaaaaaaaaaaKKMMMKKaaaDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKaaaaaDK",
    "KDDaaaaDDDDDDDDDDaaaaaaaaaaaaaaaaaaaaaaaaaDK.",
    ".KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK..",
    "..KDDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK...",
    "...KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const badge = { x: -1, y: -1, rows: [
    "....KKKKK.................KKKKK.",
    "...KVLLVVK...............KVUUUVK",
    "...KVLLLVVK.............KVUUUUVK",
    "...KVVLLLVVK...........KVUUUUUVK",
    "...KVVVLLVVK..........KVUUUUUVVK",
    "...KVVVLLLVVK.........KVUUUUVVVK",
    "....KVVVLLLVVK.......KVUUUUVVVK.",
    ".....KVVVLLLVVK.....KVUUUUUVVK..",
    ".....KVVVVLLVVK....KVUUUUUVVK...",
    "......KVVVLLLVVKK.KVUUUUUVVVK...",
    ".......KVVVLLHOOHKVUUUUUVVVK....",
    ".....KKKKVVVHYYYYHVUUUUVVVK.....",
    "....KSSSSSSSHGGGOHSSSSSSSK......",
    "...KSWWWWWWWHGGGOHCCCCCCCSK.....",
    "..KSAAAAAAADHOGOOHDAAAAAASSK....",
    ".KSAWWWWWWDDHHOOHHDDWWWWWWSSK...",
    "KBAAWWWWWWWDDHHHHDDWWWWWWWASBK..",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWASBK..",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWASBK..",
    "KBAAWWWWWWWWWbbbWWWWWWWWWWASBK..",
    "KBAAWWWWWWcccccccbWWWWWWWWASBK..",
    "KBAAWWWWWWcdddddcbbWWWWWWWASBK..",
    "KBAAWWWWWccdddddccbWWWWWWWASBK..",
    "KBAAWWWWWccdddddccbaWWWWWWASBK..",
    "KBAAWWWWWcccccccccbaWWWWWWASBK..",
    "KBAAWWWWWacccccccbbaWWWWWWASBK..",
    "KBAAWWWWWWcccccccbaWWWWWWWASBK..",
    "KBAAWWWWWWaabbbbbaaWWWWWWWASBK..",
    "KBAAWWWWWbbcccccbbbbWWWWWWASBK..",
    "KBAAWWWbcccccccccccbbbWWWWASBK..",
    "KBAAWWbcccccccccccccbbbWWWASBK..",
    "KBAAWbcccccccccccccccbbbWWASBK..",
    "KBAAWbbcccccccccccccbbbbWWASBK..",
    "KBAAWbbbcccccccccccbbbbbWWASBK..",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWASBK..",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWASBK..",
    "KBAAWWWWWWWWWWWWWWWWWWWWWWASBK..",
    "KBAAWWWBBBBBBBBBBBBBBBWWWWASBK..",
    "KBAAWWWBBBBBBBBBBBBBBBWWWWASBK..",
    "KBSAWWWWWWWWWWWWWWWWWWWWWWSSBK..",
    ".KBSAAAAAAAAAAAAAAAAAAAAASSBK...",
    "..KBSAAAAAAAAAAAAAAAAAAASSBK....",
    "...KBSSSSSSSSSSSSSSSSSSSSBK.....",
    "....KBBBBBBBBBBBBBBBBBBBBK......",
    ".....KKKKKKKKKKKKKKKKKKKK......."
  ] };

  const approved = { x: 42, y: 40, rows: [
    "..UUUUU..",
    ".UWWWUUU.",
    "VLWWWLUUV",
    "VULLLUUUV",
    "VVUUUUUVV",
    ".VVVVVVV.",
    "...VVV..."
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
    const k = (t + 10) % 60;
    const approach = Math.max(0, Math.min(1, (k - 4) / 14, (51 - k) / 12));
    const x = Math.round(12 * approach);
    paint(reader);
    tilt(badge, 14, 22, .22 * (1 - approach), x, -Math.round(3 * approach));
    if (k >= 18 && k <= 33) {
      const v = 15 + Math.round((k - 18) * 1.34);
      span(12, v - 1, 27, "c");
      span(12, v, 27, "n");
      span(12, v + 1, 27, "c");
      shine(37, v, 2);
    }
    if (k >= 32 && k < 56) {
      paint(approved);
      if (k < 40) shine(45, 42, 2);
    }
    return canvas;
  };
})();
return checkin_16bit;
},
function(){
const craftqueue_16bit = (() => {
  // 製作の進み具合　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", z: "#9cffe7"
  };

  const bench = { x: -1, y: 21, rows: [
    "........KKK...KKK...KKK...KKK...KKK...KKK...KKK........",
    ".......KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.......",
    ".......KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.KYYHK.......",
    ".......KHGGHKKHGGHKKHGGHKKHGGHKKHGGHKKHGGHKKHGGHK......",
    ".......KHGGHKKHGGHKKHGGHKKHGGHKKHGGHKKHGGHKKHGGHK......",
    "....KKKHGGGGKHGGGGKHGGGGKHGGGGKHGGGGKHGGGGKHGGGGKKK....",
    "...KJJJHGGGGHHGGGGHHGGGGHHGGGGHHGGGGHHGGGGHHGGGGHJJK...",
    "..KJIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHTTJK..",
    ".KJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJK.",
    "KHOOOBBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBBBOOJHK",
    "KHOOCCCAOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOCCCAOOJHK",
    "KHOODAAADOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOODAAADOJHK",
    "KHJOOAAAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAAJJJHK",
    ".KHJOJDJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDJJJHK.",
    "..KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKHOOOOOOOJHKKKKKKKKKKKKKKKKKKKKKKKHOOOOOOOJHKK....",
    ".....KHOOOOOOOJHKKKKKKKKKKKKKKKKKKKKKKKHOOOOOOOJHK.....",
    ".....KHOODDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDOJHK.....",
    ".....KHODSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDJHK.....",
    ".....KHDBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDDHK.....",
    ".....KKBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDKK.....",
    ".....KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDKK.....",
    ".....KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDKK.....",
    ".....KKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDKK.....",
    ".....KKDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDDKK.....",
    ".....KHKDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBDDKHK.....",
    "......KHKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHK......",
    ".......KHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const grip = { x: -1, y: 3, rows: [
    "...............KKKKKKK......",
    "..............KHHHHHHHK.....",
    "...............KGGGGGHHK....",
    "................KGGGGGHHK...",
    "....KKK..........KGGGGGHHK..",
    "...KGGGKKKKKKKKKKKHGzzzGHHK.",
    "..KYYYGGHHHHHHHHHHHzzzzzGHHK",
    ".KYYYYYGGJJJTTJJJJzzzzzzzHHK",
    "KHGYYYGGGHJJTTTJJQzzzzzzzQHK",
    "KHGGGGGGGHJJJTTTJQzzzzzzzQK.",
    "KHHGGGGGHHOJJJTTTQQzzzzzQQK.",
    ".KHHGGGHHOOOHHHTTHQQzzzQQHK.",
    "..KHHHHHDDOODDDDDDDQQQQQHK..",
    "...KHHHKKKKKKKKKKKHGQQQHHK..",
    "....KKK.........KHGGGGGHK...",
    "...............KHHGGGGHK....",
    "...............KHGGGGHHK....",
    "..............KHHHHHHHK.....",
    "...............KKKKKKK......"
  ] };

  const blade = { x: 22, y: 5, rows: [
    "................KKKKK...........",
    "......KKKKKKKKKKBBBBBKK.........",
    ".KKKKKBBBBBBBBBBCCCCCBBKK.......",
    "KBBBBBBCCCCWWWWWWWWWWCCBBK......",
    "KBCCCCCWWWWWWWWWWWWWCCCCBBKK....",
    "KBCCWWWWWWWWWWWWWWCCCCCCCCBBKK..",
    "KBCCCCCCCCWWWWWWCCCCCCCCCCCCBBK.",
    "KBSSSSSSSSSSSSSSSSSSSSSCCCCCCBBK",
    "KBSSSSSSSSSSSSSSSSSSSSSAAAAABBK.",
    "KBAAAAAAAAAAAAAAAAAAAAAAAABBKK..",
    "KBAAAAAAAAAAAAAAAAAAAAAABBKK....",
    "KBBBBBBAAAAAAAAAAAAAAABBBK......",
    ".KKKKKBBBBBBBBBAAAAABBBKK.......",
    "......KKKKKKKKKKBBBBBKK.........",
    "................KKKKK..........."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 44) % 72;
    const p = Math.max(0, Math.min(1, (k - 3) / 35, (69 - k) / 12));
    paint(bench);
    for (let x = 0; x < Math.round(37 * p); x++) {
      span(8 + x, 42, 1, "L");
      for (let y = 43; y < 47; y++) dot(8 + x, y, x % 6 === 5 ? "N" : "U");
    }
    const reach = Math.floor(p * blade.rows[0].length);
    blade.rows.forEach((row, j) => {
      for (let i = 0; i < reach; i++) {
        if (row[i] !== ".") dot(blade.x + i, blade.y + j, i === reach - 1 && p < 1 ? "Y" : row[i]);
      }
    });
    paint(grip);
    if (k >= 38 && k < 53) shine(49, 12, 2 + Math.round(2 * Math.sin((k - 38) * Math.PI / 15)));
    return canvas;
  };
})();
return craftqueue_16bit;
},
function(){
const archivebox_16bit = (() => {
  // 保管する　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", U: "#4db349", L: "#adec55", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const back = { x: -1, y: 15, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.K....",
    "....KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKHK...",
    "....KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK...",
    "...KHHHHJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHHHHK..",
    "...KHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK..",
    "..KHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK..",
    "..KHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK..",
    "..KHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHK.",
    ".KHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHK.",
    ".KHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK.",
    "KHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHK.",
    "KHHHHHJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHK",
    ".KHHHHJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHK",
    "..KKHHJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHKK.",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJHjK...",
    "...KjJJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJHjK...",
    "...KjJJJJDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJJHjK...",
    "...KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK...",
    "...KjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjK...",
    "...KjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjK...",
    "....KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK....",
    ".....KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const green = { x: 5, y: 2, rows: [
    "...KKKKKKKKK...........................",
    "..KVVVVVVVVVK..........................",
    ".KVVLLLLLLLVVK.........................",
    "KVVYYYYYYYYLVVK........................",
    "KVLLLLLLLLLLLVK........................",
    "KVLLLLLLLLLLLVKKKKKKKKKKKKKKKKKKKKKK...",
    "KVLLLLLLLLLLLVVVVVVVVVVVVVVVVVVVVVVVK..",
    "KVLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLVVK.",
    "KVLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUVVK",
    "KVULLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUULLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVK",
    ".KVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVK.",
    "..KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const amber = { x: 6, y: 8, rows: [
    "..............KKKKKKKKKK...............",
    ".............KHHHHHHHHHHK..............",
    "............KHHYYYYYYYYHHK.............",
    "...........KHHWWWWWWWWYYHHK............",
    "...........KHYYYYYYYYYYYYHK............",
    "...KKKKKKKKKHYYYYYYYYYYYYHKKKKKKKKKK...",
    "..KHHHHHHHHHHYYYYYYYYYYYYHHHHHHHHHHHK..",
    ".KHGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGHK.",
    "KHGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGHK",
    "KHGGGGGGGGGGGGGYYYYYYYYGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    ".KHGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const white = { x: 5, y: 13, rows: [
    "...........................KKKKKKKKK.....",
    "..........................KBBBBBBBBBK....",
    ".........................KBWWWWWWWWWBK...",
    "........................KBWWWWWWWWWWWBK..",
    ".......................KBWWWWWWWWWWWWWBK.",
    ".......................KBWWWWWWWWWWWWWBK.",
    "...KKKKKKKKKKKKKKKKKKKKKBWWWWWWWWWWWWWBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBWWWWWWWWWWWWWBK.",
    ".KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBK.",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWAAAAAAAAAAAAAAWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    ".KBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const front = { x: 0, y: 26, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "..KHTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOHK..",
    ".KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHK.",
    "KjJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOOOYYYYYYYYYYYYYYYYYYYOOOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGGHHHHHHHHHHHHHHHHHGOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGHFFFFFFFFFFFFFFFFFHOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGHFFFFFFFFFFFFFFFFFHOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGHFFFFFFFFFFFFFFFFFHOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGHFFFFFFFFFFFFFFFFFHOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHGHFFFFFFFFFFFFFFFFFHOHOOOOOOOOOJJHjK",
    "KjJJJTTTTTOOOOHOGHHHHHHHHHHHHHHHHHOOHOOOOOOOOOJJHjK",
    "KjJJJJJJJJJJJJJHOOOOOOOOOOOOOOOOOOOHJJJJJJJJJJJJHjK",
    "KjJMJBBBJJJJJJJJHHHHHHHHHHHHHHHHHHHJJJJJJJJBBBJMHjK",
    "KjJMJAAAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAAJMHjK",
    "KjJMDAAADJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDAAADMHjK",
    "KjHMMAAAMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMAAAMMHjK",
    ".KjMMMDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDMMMjK.",
    "..KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK..",
    "...KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const lid = { x: -1, y: 16, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "....KDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDK....",
    "...KDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDK...",
    "...KDabcccccccccccccccccccccccccccccccccccccbbbaDK...",
    "..KDDbdddddddddddddddddddddddddccccccccccccccbbbaDK..",
    "..KDabdddddddddddddddddddddddddcccccccccccccccbbbDK..",
    ".KDDbbcccccccccccccccccccccccccccccccccccccccccbbaDK.",
    ".KDbbcccccccccccccccccccccccccccccccccccccccccccbbDK.",
    "KDDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaDK",
    "KDbSSWWWWWWWWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSbDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const catchPlate = { x: 19, y: 26, rows: [
    "..KKKKKKKKK..",
    ".KHOOOOOOOHK.",
    "KHFFFFYYYYYHK",
    "KHGGGGGGGGOHK",
    "KHGGGGGGGGOHK",
    "KHGGGGGGGGOHK",
    "KHGGHHHHHGOHK",
    "KHGGHHHHHGOHK",
    "KHOGHHHHHOOHK",
    "KHHOOOOOOOHHK",
    ".KHHHHHHHHHK.",
    "..KKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 7, 1, 1);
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
    const t = frame % 84;
    const k = (t + 12) % 84;
    paint(back);
    for (const [sheet, start, shift] of [[green, 14, 23],[amber, 22, 18],[white, 30, 13]]) {
      const down = Math.max(0, Math.min(1, (k - start) / 10, (84 - k) / 10));
      const offset = Math.round(shift * down);
      sheet.rows.forEach((row, j) => {
        const y = sheet.y + j + offset;
        if (y >= 32) return;
        for (let i = 0; i < row.length; i++) dot(sheet.x + i, y, row[i]);
      });
    }
    paint(front);
    if (k >= 39 && k < 73) {
      const drop = Math.min(1, (k - 39) / 10, (73 - k) / 8);
      const dy = -Math.round(16 * (1 - drop));
      paint(lid, 0, dy);
      const latch = Math.max(0, Math.min(1, (k - 49) / 5, (67 - k) / 5));
      tilt(catchPlate, 25, 29, (1 - latch) * Math.PI, 0, dy);
      if (k >= 54 && k < 61) shine(23, 29, 2);
    }
    return canvas;
  };
})();
return archivebox_16bit;
}
]);
