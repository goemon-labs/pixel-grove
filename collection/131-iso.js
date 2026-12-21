window.pixelBatch("131-iso",[
function(){
const chef_iso = (() => {
  // フライパンの料理人　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", q: "#363047", s: "#f39964", t: "#ffdab3",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const chef = { x: -2, y: -8, rows: [
    "..................KKKKKKK.......................",
    "................KKWWWWWWWKK.....................",
    "..............KKWWWWWWWWWWWKK.KKKKK.............",
    ".............KWWWWWWWWWWWWWWWKWWWWWKKK..........",
    "............KWWWWWWWWWWWWWWWWWWWWWWWWWK.........",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWK........",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.......",
    "......KKKWWWWWWWWWWWWWWWWWWWWWWWCWCWWWWWWK......",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWCK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWCCAWWWWWWWCK.....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAWWWWWWWCAK....",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAWWWWWWWCAK....",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWAWWWWWWWCAK....",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWCAK....",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK....",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAK....",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWWWWWWWWCCAAK....",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWWWWWWWCCAAK.....",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWWWWWWCCAAAK.....",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWWWWCCCAAAK......",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWWCCCCAAAK.......",
    ".KWWWWWWWWWWWCWWWWWWWWWWWWWCWWWWCCCAAAAK........",
    ".KWWWWWWWWWWWWCWWWWWWWWWWWWCWWCCAAAAAAK.........",
    "..KWWWWWWWWWWWCCCWWWWWWWWWCAAAAAAAASSK..........",
    "...KCWWWWWWWCCCCAAAAAAAAAACAAAAAAAASSK..........",
    "....KCCCCCCCCCAAAAAAAAAAAAAAAAAAAASSKK..........",
    "....KKAACCCAAAAAAAAAAAAAAAAAAAAAABBKHHK.........",
    "....KOKAAAAAAAAAAAAAAAAAAAAAAABBBSKsHHK.........",
    "...KOOOKAAABBAAAAAAAAAAAAAABBBSSSKtttHHK........",
    "...KOOOOKKKAABBAAAAAAAAABBBAAAKKKtttttHK........",
    "...KOOJJJJJKKKKBBBBBBBBBAAKKKKtttKKtttsK........",
    "...KOJJJJJJJJJJKKKKKKKKKKKttttttKKWKtttK........",
    "...KOOJJJJJJJJJJJJJJJJJtttttttttKKKKttttK.......",
    "...KOOOJJJJJJJJJJtttttKKKtttttttKHHKttttK.......",
    "...KJOOOJJJJJJJJJttttKKWWKtttttttKKtttttK.......",
    "...KJJOOOJJJJJJJtttttKKWWKttttttttttttttK.......",
    "...KJJJOOOJJJJJJtttttKKKKKttttttPPPPttttK.......",
    "....KJJJJOOJJJJttttttKHHHKttttttPPPPttttK.......",
    "....KHJJJJJJJJJtttttttKKKtttttttttttttttK.......",
    ".....KHJJJJJJJsstPPPPPtttttttttttttttttK........",
    "......KHJJJJJJsssPPPPPtttttttttHttttttsK........",
    ".......KHHHJJJJssttttttttttHHHHtttttttK.........",
    ".......KKHHHHHHHsstttttttttttttttttttKKK........",
    "......KCWKHHHHHHHssstttttttttttttttsKCSSKK......",
    ".....KAWWWKKHHHHHHsssstttttttttttssKWWCCSSKK....",
    "....KBCWWWWWKKHHHHHHssssssstsssssKKMWWWWCCSSK...",
    "....KBCWWWWWWWKKKKHHHHHsssssssKKKMMMWWWWWWCSSK..",
    "....KBCWWWWWWWCSSBKKKKKKKKKKKKRRMMMWWWWWWWWCSSK.",
    "....KBCWWWWWWWCSSBKMMMRRRRMRRRRRMMMWWWWWWWWCSSBK",
    "....KAWWWWWWWWCSSBKWMMMMMMMMRRRRRMMCWWWWWWWCSSBK",
    "...KBCWWWWWWWWASSBKWWWMMMMWWRRRRRMMACCWWWWCASSBK",
    "...KBCWWWWWWWCASSBKWWWWWWWWWWRRRRMMAAACCCCAASSBK",
    "...KBCWWWWWWWCASSBKWWWWWWWWWWRRRRMMBSAAAAAASSBBK",
    "...KBCWWWWWWWCSSBBKWWDDWWWWWWMRRRRBBBBSSSSSSBBK.",
    "...KBAWWWtttttSSBKWWWDDWWWWWWMMMRRCCBBBBBBBBBK..",
    "...KBACWttttttsSBKWWWWWWWWWWWMMMMMCCSSBBBBBBK...",
    "...KBAAtttttttssBKWWWWWWWWWWWWMMMCCCSSKKKKKK....",
    "...KBBAtttttttssBKWWWWWWWWWWWWDDWWCCCSK.........",
    "....KBBttttttsssKWWWWDDWWWWWWWDDWWCCCSSK........",
    ".....KBsttttsssHKWWWWDDWWWWWWWWWWWCCSSSK........",
    ".....KKsssssssHHKCWWWWWWWWWWWWWCCCSSSSSK........",
    ".....KSKsssssHHKCCCCWWWWWCCCCCCCSSSSSSSK........",
    "......KSKssHHHKCCCCCCCCCCCCCCCSSSSSSSKK.........",
    ".......KSKKKKKSSSSSSSSCCCCCCSSSSSSKKKSK.........",
    "........KSSSSSSSSSSSSSSSSSSSSSSKKKSSSDK.........",
    "........KKKKKKKKKKSSSSSSSSSSKKKSSSSSSDK.........",
    "........KASSSSSSSSKKKKKKKKKKSSSSSSSBBDK.........",
    ".......KSSSSSSSSSSSSSSSKBBSSSSSSSBBDDK..........",
    ".......KBSSSSSSSSSSSSSDKBBBBBBBBBBBDDK..........",
    ".......KBSSSSSSSSSSSSSDKKKBBBBBBBBBKK...........",
    ".......KBSSSSSSSSSSSBBDK..KKKKKKKKK.............",
    "........KBBSSSSSSSBBDDK.........................",
    "........KBBBBBBBBBBBDDK.........................",
    ".........KKBBBBBBBBBKK..........................",
    "...........KKKKKKKKK............................"
  ] };
  const pan = { x: 34, y: 34, rows: [
    ".............KKKKKKKKKKKKK........",
    "..........KKKAAAqqqqqqqAAAKKK.....",
    "........KKAqqqqqqqqqqqqqqqqqAKK...",
    ".......KAqqqqqqqqqqqqqqqqqqqqqAK..",
    "......KAqqqqqqqqqqqqqqqqqqqqqqqAK.",
    ".....KAqqqqqqqqqqqqqqqqqqqqqqqqqAK",
    ".....KBqqqqqqqqqqqqqqqqqqqqqqqqqBK",
    "...KKDBAqqqqqqqqqqqqqqqqqqqqqqqqAK",
    "..KSSSBBAAqqqqqqqqqqqqqqqqqqqqAABK",
    ".KDDDDBBBqAAqqqqqqqqqqqqqqqqAABBDK",
    "KDDDDDDBBBBqAAAAAqqqqqqqqAAABBBDDK",
    ".KDDDDDDSSBBBBBBqAAAAAAAABBBBDDDDK",
    "..KDDKKDBBSSSBBBBBBBBBBBBBBBDDDDK.",
    "...KK..KBBBBBSSSSSSSSSSSBBDDDDDK..",
    "........KKBBBBBBBBBBBBBDDDDDDKK...",
    "..........KKKBBBBBBBBBBDDDKKK.....",
    ".............KKKKKKKKKKKKK........"
  ] };
  const hand = { x: 33, y: 39, rows: [
    "....KKK....",
    "..KKtttKK..",
    ".KttttttsK.",
    ".KtttttttK.",
    "KttttttttsK",
    "KttttttttsK",
    "KsttttsssHK",
    ".KssssssHK.",
    ".KsssssHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };
  const cake = { x: 43, y: 32, rows: [
    "......KKKKKKKKK......",
    "...KKKTTTTTTTTTKKK...",
    "..KTTTIIIIIIGGGTTTK..",
    ".KTIIIGGGGGGGGGGGTTK.",
    "KITTGGGGGGGGGGGGGTTIK",
    "KITTGGGGGGGGGGGGGTTIK",
    "KIITTTGGGGGGGGGTTTIIK",
    "KOTIIITTTTTTTTTIIITHK",
    "KJTTTIIIIIIIIIIIJJJHK",
    "KJJOOTTTTTTTTOOOHHHHK",
    ".KJOOOOOOOOOOJJJHHHK.",
    "..KKKOOOOOOOOJJJKKK..",
    ".....KKKKKKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const age = t-6;
    const h = age>=0 && age<16 ? age*(16-age)/4 : 0;
    const angle = t<5 || t>23 ? 0 : -0.15*Math.cos((age+1)*Math.PI/9);
    paint(chef);
    turn(pan,38,44,angle*180/Math.PI,0,0,true);
    turn(cake,53,37,h ? age*180/16 : 0,0,-Math.round(h),true);
    paint(hand);
    return canvas;
  };
})();
return chef_iso;
},
function(){
const treant_iso = (() => {
  // 森の長老樹　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#512531", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const oak = { x: -7, y: 1, rows: [
    "......................KKKKKKKKKKKKK..................",
    "..................KKKKTTHHHTTTHHHTTKKKK..............",
    "................KKTHTTTTTIIIIIIITTTTTHTKK............",
    "..............KKHTTTIIIIIIIIIIIIIIIIITTTHKK..........",
    ".............KHTLLLLLIOOOOOOOOOOOOOIIIIITJHK.........",
    "...........KKTLLLLLLLLUTTTTTTTTTTTTTOOIIJITTKK.......",
    "..........KTTLLLLLLLLUUVOOOOOOOOOTTTTTTJIIITTTK......",
    "..........KHLLLLLLLLUUNVIIIIIIIIIOOTTJJTOIIITHK......",
    ".........KLLLULLLLLUUNNVITTTTTTTIIIOJTTTTOIIITHK.....",
    "........KLLLLLUUULLNLLLLLTTTTTTTTIIJJJJTTOIIITHK.....",
    ".......KLLLLLLLLLNLLLLLLLLUTTTTTIIIOOTTTTOIIITHK.....",
    ".......KLLLLLLLLLLLLLLLLLUUVIIIIIOOTTTTTOIIITHHK.....",
    ".......KULLLLLLUULLLLLLLUUNVOOOOOTTTTTTOIIITTHHK.....",
    "........KUUUUUUUNULLLLLUUNNVTTTTTTTTOOIIIITTHHhKKK...",
    ".........KNLLLLLLUUUUUUNNVVOOOOOOOOIIIIITTHHHKKKKKK..",
    ".........KLLLLLLLUNTNNVVVIIIIIIIIIIIITTTHHKKKNNNNNKK.",
    ".........KLLLLLLUUVHTTTTHIIIIIIITTTTTHHHKKNNLLLLLNKK.",
    ".........KULLLUUNNVHHKKKKKKTTTHHHHHHHHKKNNLLUNNNNNVKK",
    ".........KJNNNNNVVKKKUULLLNKKHHHHHHHHKNNULNNNNNVVVKK.",
    ".........KJJJHOOOKUUULLUUULLNKKKHOOJKNULLNNNVVVVVKK..",
    ".........KJJJHOOKUULLUUUUUUULLNNKKJJKULNNNVVVVKKKK...",
    ".........KJJJHOOKVUUUNNVVUUUUULLNNKKVNNNVVVKKKhKK....",
    ".........KJJJHOOKVVVVVVVVVVUUUUUUNVKKVVVVKKGGhOK.....",
    ".........KJJJHOOOKVVVVVKKVVVVVUUNNVKJKVKKKYYGKhK.....",
    ".........KJJJHOOOOKKKKKOOKKVVVVVVVVKJHKKKOYYGOhK.....",
    ".........KJJHOOOOOOOHOOOhKKKKKVVVVKJJHhKKOYYGOhK.....",
    ".........KJJHOOOOOOOHOOOKKKGYYKKKKJJJHhKKOGGGOhK.....",
    ".........KJJHOOOOOOOHOOhKKOGYYGGOJJJJJhKKKOOOKhK.....",
    ".........KJJHOOOOOOHOOOhKKOGYYGGOJJJJJJhKKOOOhhK.....",
    ".........KJHJOOOOOOHOOOhKKOOGGGOJJJJJJJOhhKhhhhK.....",
    "........KKJHJOOOOOOHOOOOKKKOOOOOJJTTTTJJHhhhHhhK.....",
    ".......KOKJHJOOOOOOHOOOOhKKKOOOJTTJJJJJJHHHHHhhK.....",
    "......KOOKJHJOOOOOHOOOOOOhhKKKhJJJJJJJJJHHHHHhhK.....",
    ".....KhOOKJHJOOOJOHOOOOOOOHhhhOOJJJJJJTJHHhHHhhJK....",
    ".....KJOOKJHJOOOJOHOOOOOOHOOOOOOOTJHTTHTHhHHHhhJK....",
    ".....KOOOKJHJOOOJOHOOOOOOHOOOOOTTHTTHHHHHHHHHhhJK....",
    "....KhOOJKJJHOOOJOHOOOOJOHOhhTTHHHHHHHHHHHHHHhJK.....",
    "....KJJJJKJJHOOOJOHOOOOJOHOOOhhHHHHHHHHHJHHHHhJK.....",
    "...KJJOHOKHJHOOJOOOHOOOJOHOOOOJHHHHJHHHJJHHHHhJK.....",
    "..KJOOJHJKHJHOOJOOOHOOOJOHOOOOJOHOJJHJJJJHHHHhhK.....",
    ".KHOJJJHHJKHHOOJOOOHOOJOOOHOOOJOOOJJHJJJHHHHhhK......",
    ".KHOJJHHHHKHHJOJOOOHOOJOOOHOOOJOOOJJHJJJHHHhhhK......",
    ".KJOJJHHOHHKKJJJOOOHOOJOOOHOOJOOOOJJJJJJHhhhKK.......",
    "KHOJJJHOOJHHHKJJJJOOOOOOOOHOOJOOOOJJJJJHhhhKHhK......",
    "KHOJJHHJJJHHHHKKJJJJJJOOOOHOOJOOOOJHHHHHhKKJHHhK.....",
    "KHJJJHHJHHHhhKKOKKJJJJJJJJHJJJJJJJHHHHHKKJJOJHHhK....",
    "KHHHHHhhhhhhKOJJhhKKKKJJJJJJJJJJJJHKKKKhhJJJJHHhhK...",
    ".KHHHKhhhhhKOJJJhhhJJJKKKKKKKKKKKKKJOJhhhhJJJHHhhK...",
    "..KKK.KKKKKJJOJHhhhhHJJJJOJHHhKhhhJJJJHhhhhHHHhhhK...",
    ".......KhhhJJJJhhJhhhhJJJJOJHHhKhhhJJJHHhhhhhhhhK....",
    "........KhhhJJJhhJOhhhhHJJJOJHHhKhhhHHHhhhhhhhhK.....",
    ".........KhhhHHhhJJOhhhhhJJJJHHhhKhhhhhhhKKhhhK......",
    "..........KhhhhhhJJJOJhhhhJJJHHhhKKhhhhhK..KKK.......",
    "...........KhhhhhhJJJJHhhhhHHHhhhK.KhhhK.............",
    "............KhhhhhhJJJHHhhhhhhhhK...KKK..............",
    ".............KKKKhhhHHHhhhhhhhhK.....................",
    ".................KhhhhhhhKKhhhK......................",
    "..................KhhhhhK..KKK.......................",
    "...................KhhhK.............................",
    "....................KKK.............................."
  ] };
  const arm = { x: 29, y: 7, rows: [
    "................KKKKK............",
    "..............KKLLLUUKK..........",
    ".............KULLLLLUUNKKKKKK....",
    "............KKLLLLLUUUUKLLLUUKK..",
    "..........KKLULLLLLLLUUNLLLLUUNK.",
    ".........KULLUUULUULLLUULLLUUUUK.",
    ".........KLLLULLUULLLLLUUNLUUUUNK",
    "........KULLLLUUULLLLLUUUUUUUUNVK",
    "........KUUUUUNNULLLLLUUUUNUUUNVK",
    "........KUUUUUUUUUUUUUUUUNVUNNVK.",
    ".........KUUUUUUUUUUUUUUUNVNNVVK.",
    ".........KNNUUNNNUUUUUUNNVVVVJK..",
    "..........KKVVVVVNNUUNNNVVOOJJK..",
    "...........KOOOJHKHVVVVVKOOOJJK..",
    "...........KOOOJHOHOJJHHOOOJJHK..",
    "...........KOOOJJOHOJJHJOOOJJHK..",
    "...........KHOOOJJHOJJHOOOOJJK...",
    "...........KHHOOOJHOJJHOOOJJHK...",
    "............KHHOOOHJJJHOJJJHHK...",
    ".............KHHOOHHHHHJJHHHK....",
    ".............KJHHOJHHHHHHHKK.....",
    "............KKOOHHHHHHHhKK.......",
    "..........KKOOOOOHHHJHHhK........",
    ".......KKKOOOOOOOOOJJHhhK........",
    ".....KKOOOOOOOOOOOOJHHhK.........",
    "...KKOOOOOOOOOOOOOJJHhhK.........",
    "..KOOOOOOOOOOOOOJJJHHhK..........",
    ".KOOOOOOOOOOOOJJJJHHhhK..........",
    "KJOOOOOOOOOOJJJJHHhhhK...........",
    "KJOOOOOOOJJJJJHHhhhhK............",
    "KJJOOOOJJJJJHHhhhhKK.............",
    "KhJJJJJJJHHhhhhhKK...............",
    "KhhJJJJHHhhhhhKK.................",
    ".KhhhhhhhhhKKK...................",
    "..KhhhhhhKK......................",
    "...KKKKKK........................"
  ] };
  const leaf = { x: -1, y: -5, rows: [
    ".......KKKKK.",
    ".....KKUUUUUK",
    "...KKUUUULLNK",
    "..KUUUULLUNNK",
    ".KUUUULUUUNNK",
    ".KUULLUUUNNNK",
    ".KULUUUUNNNK.",
    "KULUUUNNNNNK.",
    "KUUNNNNNNNK..",
    ".KNNNNNNNK...",
    "..KNNNKKK....",
    "...KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const stretch = Math.max(0,Math.sin(t*Math.PI/36));
    paint(oak);
    turn(arm,37,35,(0.27-0.61*stretch)*180/Math.PI,0,0,true);
    if (t>=13 && t<=44) {
      const age = t-13;
      turn(leaf,5,0,age*30/Math.PI,42+Math.round(4*Math.sin(age/3)),age+11,true);
    }
    return canvas;
  };
})();
return treant_iso;
},
function(){
const otterhound_iso = (() => {
  // 名犬の配達　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#258ee8", h: "#512531", X: "#2c4fb0",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    Q: "#0b5263"
  };
  const tail = { x: -2, y: 5, rows: [
    "......KKKKK..............",
    ".....KIIIIIKK............",
    "....KFFFFFIIFK...........",
    "...KFFFFFFFFFK...........",
    "...KFFFFFFFFFK...........",
    "..KFFFFFFFFFFK...........",
    "..KFFFFFFFFFOK...........",
    ".KFFFFFFFFFFK............",
    ".KFFFFIFFFFFK............",
    "KOFFFFIFFFFFK............",
    "KOFFFIFFFFFK.............",
    "KOFFIFFIFFFK.............",
    "KOFIFFFIFFK..............",
    "KOFFFFFIFOK..............",
    "KOFFFFFIIOK..............",
    "KOFFFFFIIOK..............",
    "KOFFFFFIIOhK.............",
    "KhOIIIIIOJHhK............",
    ".KOOOOOOOOJHhK...........",
    ".KhJOOOOOOOHHKK..........",
    "..KhJJOOOOOOOHHKK........",
    "..KhhJJOOOOOOOOHHKK......",
    "...KhhJJOOOOOOOOOHHKK....",
    "....KhJJJOOOOOOOOOOHHKK..",
    ".....KhJJJJOOOOOOOOOJHhK.",
    ".....KhhhJJJJOOOOOOOOHHK.",
    "......KhhhhJJJJOOOOOJHHhK",
    ".......KKhhhhJJJJOOJJHHhK",
    ".........KKhhhhJJJJJJHhhK",
    "...........KKhhhhHHHHhhK.",
    ".............KKhhhhhhhhK.",
    "...............KKhhhhKK..",
    ".................KKKK...."
  ] };
  const dog = { x: 5, y: 0, rows: [
    ".........................KKKKKKKKK...................",
    "......................KKKTFFFFFFTTKKK.....KKK........",
    "....................KKTTTTTFFFFFFTTTOKK.KKOOJKK......",
    "................KKKKKTTTTTTFFFFFFITTTOOKKOOOOOJK.....",
    "..............KKJJJHHKKTTTTTFFFFFFITTTOOOKTTOOOJK....",
    ".............KJOOOOJJHHKTTTTFFFFFFFTTTTOOOKTOOOJJK...",
    "............KJOOOOOOJJHhKTTTTFFFFFFITTTOOOJKOOOJJJK..",
    "...........KJOOOOOOOOJHHKTTTTFFFFFFFITTOOOOJKOOJJJK..",
    "...........KJOOOOOOOOJHHhKTTTTFFFFFFITTOOOOJKKOJJJHK.",
    "..........KJOOOOOOOOOJJHhKTTTTFFFFFFITTOOOOHHHKJJJHK.",
    "..........KJOOOOOOOOJJHHhKTTTTTFFFFFFTTOOHHJJHKJJJJK.",
    ".........KJOOOOOOOOJJJHHhKJJJJTFFFFFFITOOOOJJJKJJJJK.",
    "........KJOOOOOOOOJJJJHhhKTTTTTIFFFFFITOOOKKJJKJJJJhK",
    "........KJOOOOOOOJOJJHHhKTTTTTTIFFFFFIOOOKKWKJHKJJHhK",
    ".......KJOOTOOOOJOJJJHhhKKKKTTTIFFFFFFOOOKKKKJHKJJHhK",
    ".......KJOTOOOOJJJJJHHhKKKWWKTTIFFFFFFIOOKJJKJHKJJHhK",
    "......KhOOTOOOOOJJJJHhhKKKWWKTTIIFFFFFIIIOKKJHHKJJHhK",
    ".....KOOOTOOOOOJJJJHHhKTKKKKKTTIFFFFFFFFFIJJJHHKJHHhK",
    ".....KOOTOOOOOOJJJJHhhKTKJJJKFFFFFFFFKKKKKFFHHHKJHhhK",
    "....KOOOTOOOOOOOJJJJhKTTTKKKFFFFFFFKWWBBBKKKFIHKHHhK.",
    "....KOOOTOOOOOOOJJJJKTTTTTFFFFFFFFFBBBBBBBKKFFIKHHhK.",
    "...KOOOOTOOOOOOOJJJJHKTTTFFFFFFFFFKKBBBBBKKKKFIIKhhK.",
    "...KOOOOOOOOOOOJJJJHHKTTOFFFFFFFFFFKKKKKKKKKFFIIKhhK.",
    "...KJOOOOOOOOOJJJJJHhKOOFFFFFFFOFFFKKKKKKKKKFFIIOKK..",
    "...KJOOOOOOOOJJJJJJHhKOOFFFFFFFFFOFFFKKHKKFFFHIIOKK..",
    "...KJJOOOOOJJJJJJJHHhKOOFFFFFFFJFFFFFFFHFFFHHIIOOK...",
    "....KJJJJOOOOJJJJHHhKOOOOFFFFFFFFHHFFFHHHHHIIIOOK....",
    "....KJJJJJJJJJJJHHhhKJJJJFFFFFFFFFFHHHFFFIIIIOOOK....",
    ".....KJJJJJJJJHHHhhKJJJJJJIFFFFFFFFFFFIIIIIOOOOK.....",
    ".....KHHJJJJHHHHhhhKHHJJJJJIIIIIIIIIIIIIIOOOOOK......",
    ".....KKKHHHHHHhhhKKcKKHHHHHHHOIIIIIIIIOOOOOOKK.......",
    "....KTTTKhhhhhhhKcccccKKKHHHHHHHOOOOOOOOOKKKKQ.......",
    "....KTTTTKKKKKKKcccccccccKKKKKKKKKKKKKKKKXQQKQ.......",
    "...KTTTTTTTTTQKXccccccccccccccccccccccXXXXQQKQ.......",
    "...KTTTTTTTTTQKXXcccccccccccccccccccccXXXXQQKQ.......",
    "..KKTTTTTTTTTOQKYYYGGcccccccccccccccccXXQQQKQ........",
    ".KKOTTTTTTTTTOQYYYYYGOccccccccccccccccQQQQKQK........",
    ".KKOTTTTTTTTOOQYYYYGGOccccccccccccXXXXQQKKQHKK.......",
    "KKHOOTTTTTTOOOQGYYGGGOccccccccccccXXXXKKQQJHKK.......",
    "KKHOOOTTTOOOOOQGGHHHOHKKKKcccccccKKKKKQQOJJHKK.......",
    "KKHOOOOOOOOOOOQOOOOOHHQQQQKKKKKKKQQQQQJOOJJHKK.......",
    "KKHOOOJOOOOOOOJQHOHHHQIIFFQQQQQQQOOOOJJOOJJHKK.......",
    "KKHOJOOJJOOOJJJJQQQQQIIIIIIIIIIIOOOOJJJOOJJHKK.......",
    "KKHOJJOOOJJJJJJJHHHOOOIIIIIIIIOOOOOJJJOOOJJHKK.......",
    "KKHOOJJJJJJJJJHHHHOOOJOOOOOOOOOOOJJJJOOFFFJHKKK......",
    "KKHOOOJJJJJJJHHHHJJJJJJOOOOOOOOJJJJJFFFFFFFFIJKK.....",
    "KKHOFFFHHHHHHHHHJJJJJJJJJJJJJJJJJJJFFFFFFFFFFIJKK....",
    "KKHFFFFFHHHHHHHJJJJJJHHHHHHJJJJJKFFFFFFFFFFFIIJHKK...",
    "KKFFFFFFFFFFFIHHHHHHHHHHHHHHHJJHKFFFFFFFFFIIIIJHKK...",
    "KKFFFFFFFFFIIIIJHKHHHHHHHOOOOJJHKIFFFFFFFIOIJOHHKK...",
    "KKIFFFFFFFIOIJOHHKKKKHOOOOOFFFJHKKIIIIIIIJJJJHHKK....",
    ".KKIIIIIIIJJJJHHKK.KKHOFFFFFFFFFIJKHJJJJJJHHHHKK.....",
    "..KKHJJJJJJHHHHKK..KKHFFFFFFFFFFFIJKKHHHHHKKKKK......",
    "...KKKHHHHHKKKKK...KKFFFFFFFFFFFIIJHKKKKKKKKKK.......",
    "....KKKKKKKKKKK....KKFFFFFFFFFIIIIJHKKKKKK...........",
    "......KKKKK........KKIFFFFFFFIOIJOHHKK...............",
    "....................KKIIIIIIIJJJJHHKK................",
    ".....................KKHJJJJJJHHHHKK.................",
    "......................KKKHHHHHKKKKK..................",
    ".......................KKKKKKKKKKK...................",
    ".........................KKKKK......................."
  ] };
  const news = { x: 26, y: 19, rows: [
    "...........................KK.....",
    ".........................KKWWK....",
    ".......................KKWWWWWK...",
    ".....................KKWWWWWWWWK..",
    ".................KKKKWWWWWWWWAWWK.",
    "................KREWWWWWWWWAAWSWWK",
    "..............KKRRREWWWWWAAWSSWWK.",
    "............KKWWRPREWWWAAWSSWWCCK.",
    "..........KKWWWWWRPREWAWSSWWCCCCCK",
    "........KKWWWWWWWRPREWWSWWCCCCCCBK",
    "......KKWWWWWWWWAARRREWWCCCCCCBBBK",
    "....KKWWWWWWWWAAWWRRRECCCCCCBBBBK.",
    "...KWCCCWWWWAAWSSWWRRRECCCBBBBKK..",
    "..KCCCCCCCWWWSSWWWCRRRECBBBBKK....",
    ".KCCBBBBBCCWWWWWCCCCRRREBBKK......",
    ".KCBBWWWBBCWWWCCCCCCRRREKK........",
    "KCCBWBBBWBCCCCCCCCCBBREK..........",
    "KCCBBWWBWBCCCCCCCBBBBKK...........",
    "KCCBBWBBWBCCCCCBBBBKK.............",
    "KSCBBBWWBBCSCBBBBKK...............",
    ".KCCBBBBBCCBBBBKK.................",
    ".KSCCCCCCCSBBKK...................",
    "..KSSCCCSSBKK.....................",
    "...KSSSSSKK.......................",
    "....KKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    turn(tail,16,31,0.34*Math.sin(t*Math.PI/4)*180/Math.PI,0,0,true);
    paint(dog);
    turn(news,44,28,0.07*Math.sin(t*Math.PI/8)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return otterhound_iso;
},
function(){
const boomerang_iso = (() => {
  // 飛鳥のブーメラン　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828"
  };
  const wood = { x: -1, y: 0, rows: [
    "....KKKKKKKKKK........................................",
    "...KEEEEEEGYEEKK......................................",
    "..KEEERRRRYGGOOEKK....................................",
    ".KEERRRPPGYGGGGOOEKK..................................",
    "KEERRPPRRYGGGGOORREEKK................................",
    "KEEPPRRRGYGGGOOPWWRREEKKK.............................",
    "KERRRRRRYGGGGOOWWWWWWRPEGKK...........................",
    "KERRRRRYGGGGOOWWRWWWPPWGYGGKK.........................",
    "KEERRRRYGGGOOWWWWWPPWWPYGGGGOKK.......................",
    "KMEERRYGGGOOWWWWPPWWWRGYGGGOOOEKKK....................",
    "KMMEERGGGGOWWWPPWWWWRGYGGGOOOREEEEKK..................",
    "KMMEEGGGGOORPPWRWWWROYGGGGOOPRRREEEEKK................",
    ".KMMEEGGOOWWWWWWRRRRYGWWWOORRPPRRREEEEKK..............",
    "..KMMEEEOWWWRRRRRRROYGGGOWWWWRRPPRRREEEEKK............",
    "..KMMMEEEEEERRRRRROYGGGOOORRWRRRRPPRRREEEEKK..........",
    "...KMMMMEEEEEERRROYGGGWWWWWWWRRRRRRPPRRREEEEKK........",
    "....KMMMMMEEEEEEROGGGGOORRRRRRRRRRRRRPPRRREEEEK.......",
    ".....KMMMMMMEEEEOGGGGOORRRRRRRRRRRRRRRRPYRRREEEKK.....",
    "......KKMMMMMMEEEOGGOORRRRRRRRRRRRRRRRYYGYYRRREEEK....",
    "........KKMMMMMMEOEOOERRRRRRRRRRRRRRGYGGRGGYYRRREEKK..",
    "..........KKMMMMMOEOEEEERRRRRRRRRRRYYGRRWRRGGYYRRREEK.",
    "............KKMMMOMOEEEEEERRRRRRRGYGRRWWRRRRRGGYRRREEK",
    "..............KKMOMOMMEEEEEERRRGYYGRRWRRRRRRRRGGGHREEK",
    "................KKMOMMMMEEEEEEGYGGMMRRRRRRRPRMMGGGHEEK",
    "..................KKMMMMMMEEEHHGGGGMMRRRRRRMMMGGGHREEK",
    "....................KKMMMMEEEEHHHGGGMMMRRMMMGGGHRRREEK",
    "......................KKMEEERRRPHHGGGGMMMMGGGHHRRREEEK",
    "......................KEEEERRPPRRHHHGGGMGGGGHHRRREEEEK",
    "....................KKEEERRPPRREEEHHHGGGGGHHRRREEEEEMK",
    "...................KEEERRRPRRREERRRRHHHGHHHRRREEEEEMMK",
    ".................KKOOERRPPRRREERRRRRRHHHHHRREEEEEMMMMK",
    "................KOGGOOPPRRREEERRRRRRRRRHRREEEEEEMMMMK.",
    "..............KKOGGGGOORRREEERRRRRRRRRRREEEEEEEMMMMK..",
    "............KKEEEOGGGGOOEEEERRRRRRRRRREEEEEEEMMMMKK...",
    "...........KEEERROYGGGWWWWWWWRRRRRRREEEEEEEMMMMMK.....",
    ".........KKEEERPPROYGGGOOORRWRRRRRREEEEEEMMMMMMK......",
    "........KWWWRRPRRRROYGGGOWWWWRRRREEEEEEMMMMMMKK.......",
    "......KKOOWWWWWWRRREYGWWWOORRRREEEEEEEMMMMMKK.........",
    ".....KGGGOOPPPWRWWWEOYGGGGOOREEEEEEEMMMMMKK...........",
    "...KKEGGGGOWWWPPWWWWEGYGGGOOOEEEEEMMMMMKK.............",
    "..KEERYGGGOOWWWWPPWWWRGYGGGOOOEEMMMMMMK...............",
    ".KEERPPYGGGOOWWWWWPPWWRYGGGGOOEMMMMMKK................",
    ".KEEPRRYGGGGOOWWRWWWPPWGYGGOOOMMMMKK..................",
    ".KEERRRRYGGGGOOWWWWWWEPEGOOOOOMMKK....................",
    ".KERRRRRGYGGGOORWWEEEEEEOOOOOOMK......................",
    ".KERRRREEYGGGGOOEEEEEEEMOOOOOKK.......................",
    ".KEERREERGYGGGGOOEEEEEMMOOOKK.........................",
    ".KEERRRRRRYGGOOEEEEEMMMMOKK...........................",
    ".KEEERRREEGYEEEEEEMMMMMKK.............................",
    ".KMEEEEEEEEEEEEEMMMMMMK...............................",
    ".KMMEEEEEEEEEEMMMMMMKK................................",
    ".KMMMEEEEEMMMMMMMMKK..................................",
    "..KMMMMMMMMMMMMMKK....................................",
    "...KMMMMMMMMMMKK......................................",
    "....KMMMMMKKKK........................................",
    ".....KKKKK............................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 16, 1, 1);
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const progress = Math.min(1,Math.max(0,(t-4)/25));
    turn(wood,21,26,720*progress,0,0,true);
    return canvas;
  };
})();
return boomerang_iso;
},
function(){
const pear_iso = (() => {
  // 洋梨のしずく　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    u: "#2ea1ff", d: "#64ceff", F: "#fff2ce"
  };
  const fruit = { x: 1, y: -3, rows: [
    ".........................................KKK...........",
    "........................................KHHHK..........",
    ".......................................KHOOOHK.........",
    "..................KKKKK...............KHOTOOHHK........",
    ".............KKKKKVVVVVKKK...........KHHTOTOHHK........",
    "............KVVVVVNNNNNVVVKKK........KHOTTOHHHK........",
    "..........KKVVUUUUUUUUUUNNVVVKK.....KHOTOOOHHK.........",
    ".........KVVUUUUULUUUUUUUUNNNNVK...KHHTOOOHHHK.........",
    "........KVUUUUULLUUUUUUUUUUUNNNNK..KHOTOOHHHK..........",
    "......KKUUUUUULUUUUUUULLLLLUUUNNNKKHHTOOOHHK...........",
    ".....KVUUUUUUULUUULLLLUUUUULLLLUNNKHHTOOHHHK...........",
    "....KVUUUUUUULULLLUUNNUNNNNUUUULLLVKHTOOHHK............",
    "...KVNUUUUUUULLUNNNNNNNUUNNNNNNNNNNVKTOOHHK............",
    "...KVUUUUUULLNVNNNNNNNNNNUNNNNNNNNNNVKOOHHK............",
    "..KVUUUUULLNNNNVVNNNNNNNNNUUNNNNNNNVKOOHHHK............",
    "..KUUUULLNNNNNNNNVVNNNNNNNNNUNNNNVKKTOOHHKK............",
    ".KVUULLNNNNNNNNNNNNVVNNNNNNNNNNVVKHHTOOHHULK...........",
    ".KULLNNNNNNNNNNNNNNNNVVVVVVNNVVKKNHHOOOHHNULK..........",
    "KVVVVVNNNNNNNNNNNNNNNNNNNNNVVKKUUUHHHHHHHULLLK.........",
    ".KKVVVVVVVVVVVNNNNNNNNVVVVVKKYYYUUUHHHHHULLLLK.........",
    "...KKKKVVVVVVVVVVVVVVVVVKKKYYYYYYYYYHHHLLLLLLUK........",
    ".......KKKKKKKVVVVVVKKKK.KLYYYYYYYYYYYYLLLLLLUK........",
    "..............KKKKKK.....KLYYYYYYYYYYYLLLLLLLUK........",
    ".........................KLYYYFFYYYYLLLLLLLLLUK........",
    ".........................KLLYYFFYYYLLLLLLLLLUUK........",
    ".........................KLLYYYYYLLLLULLLLLLUUK........",
    "........................KLLLLLLLLLLLLYLLLLLLUUK........",
    ".......................KLLLLLLLLLLLLLLLLLLLLUUK........",
    ".......................KLLLLLLLLLLLLLLLLLLLLUUNK.......",
    "......................KLLLLLLLLLLLLLLLLLLLLLUUUK.......",
    ".....................KLLLLLLLLLLLLLLLLLLLLLLUUUNK......",
    "....................KLLLLLLLLLLLLLLLLLLLLLLLLUUUK......",
    "...................KLLYYYYYLLLLLLLLLLLLLLLLLLUUUNK.....",
    "..................KLYYYYYYYYLLLLLLLLLLLLLLLLLLUUUNK....",
    ".................KLYYYYFFYYYYLLLLLLLLLLLULLLLLLUUUK....",
    "................KLYYYFWWWFYYYLLLLLLLLLLLYLLLLLLLUUUK...",
    "...............KLLYYFWWWWFFYYYYLLLLLLLLLLLLLLLLLUUUNK..",
    "..............KLLYYYWWWWWFFYYYYYYLLLLLLLLLLLLLLLLUUUK..",
    ".............KLLLYYFWWWWWFFYYYYYYYLLLLLLLLLLLLLLLLUUUK.",
    "............KLLYYYYFWWWWWFYYYYYYYYYYLLLLLLLLLLLLLLLUUK.",
    "............KLYYYYFFWWWWFFYYYYYYYYYYYLLLLLLLLLLLLLLLUUK",
    "...........KLYYYYYFFWWWFFYYYYYYYYYYYYYLLLULLLLLLLLLLUUK",
    "...........KYYYYYYFFFFFFFYYYYUYYYYYYYYLLLYLLLLLLLLLLUUK",
    "..........KLYYYYYYYFFFFFYYYYYYYYYYYYYYLLLLLLLLLLLLLLUUK",
    "..........KLYYYYYYYYFFYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLUUK",
    "..........KLYYYYYFFFYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLUUK",
    "..........KLYYYYYFFFYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLUUK.",
    "..........KLLYYYYFFFYYYYYYYYYYYYYYLLLLLLLLLLLULLLLLUUK.",
    "..........KLLLYUYYYYYYYYYYYYYYYYLLLLLLLLLULLLYLLLLUUNK.",
    "..........KLLLLYYYYYYYYYYYYYLLLLLLLLLLLLLYLLLLLLLUUUK..",
    "..........KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNK..",
    "..........KLLLLLLLLLLLULLLLLLLLLULLLLLLLLLLLLLUUUUNK...",
    "...........KLLLLLLLLLLYLLLLLLLLLYLLLLLLLLLLLUUUUUNK....",
    "...........KLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNVK....",
    "............KLLLLLLLLLLLLLLLLLLLLLLLULLLUUUUUUNNVK.....",
    ".............KLLLLLLLLLLLLLLULLLLLLLYLUUUUUUNNVVK......",
    ".............KULLLLLLLLLLLLLYLLLLLLLUUUUUUUNNVVK.......",
    "..............KULLLLLLLLLLLLLLLLLLUUUUUUUNNVVVK........",
    "...............KKULLLLLLLLLLLLLLUUUUUUUNNVVVVK.........",
    ".................KUULLLLLLLLLLLUUUUUUUNNVVVKK..........",
    "..................KKUULLLLLLLLUUUUUUNNVVVKK............",
    "....................KKUULLLLLUUUUUUNVVVKK..............",
    "......................KKKKULLUUUUVVKKKK................",
    "..........................KKKKKKKKK...................."
  ] };
  const drop = { x: -1, y: -1, rows: [
    ".....K.....",
    "....KbK....",
    "....KbK....",
    "...KbdbK...",
    "...KbdbK...",
    "..KbdddbK..",
    ".KbdddudbK.",
    ".KdWWdddbK.",
    "KbdWWddduBK",
    "KbddWddubBK",
    "KbddddubbBK",
    ".KbuubbdbK.",
    ".KbbddbbK..",
    "..KbbbbK...",
    "...KKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(fruit);
    if (t<36) {
      const rows = Math.min(drop.rows.length,4+Math.floor(t/2));
      const fall = Math.round(Math.max(0,t-22)**2/6);
      each(drop,(x,y,c,i,j)=>{
        const offset = j-drop.rows.length+rows;
        if (offset>=0) dot(x,15+offset+fall,c);
      });
    }
    return canvas;
  };
})();
return pear_iso;
},
function(){
const submarine_iso = (() => {
  // 黄色い潜水艇　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    o: "#ee9627", d: "#64ceff", I: "#ffdf9e", n: "#bcf4ff"
  };
  const tube = { x: 24, y: -3, rows: [
    "...KKKKKK...........",
    "..KBAABBBKK.........",
    ".KSAAAAABBBKKKKK....",
    ".KAAAAAAAAABBBBBKK..",
    "KDAAAAAAAAABBBaaaBK.",
    "KDAAAAAAAABBBaaaaaK.",
    "KDAAAAAAAABBaanddcaK",
    "KDAAAAASAABBaandcccK",
    "KDSAAASSSSBBaacccccK",
    "KDSSASSBBSBBaacccccK",
    "KDSSSSSBBDBBaacccccK",
    "KSDBBBBBDDDBBacccccK",
    "KSDDDDDDDDKBBBacccK.",
    "KSAADDDSBDKKKBBBBK..",
    "KSAPPPPPBDK..KKKK...",
    "KPPPPPPPPPK.........",
    "KPPPPPPPPPK.........",
    "KPPPPPPPPPK.........",
    "KRPPPPPPEMK.........",
    "KRPPPPPREMK.........",
    "KERPPPPRMMK.........",
    "KERRRRREMMK.........",
    "KSARRRREBDK.........",
    "KSAAAAASBDK.........",
    "KSAAAAASBDK.........",
    "KSAAAAASBDK.........",
    "KSAAAAASBDK.........",
    "KSAAAAASBDK.........",
    "KBAAAAASBDK.........",
    "KBSSAAABDDK.........",
    ".KSSSSSBDK..........",
    "..KKSSSKK...........",
    "....KKK............."
  ] };
  const body = { x: 8, y: 12, rows: [
    "..................KKKKKKK.................................",
    "...............KKKYYYYYYYKKK..............................",
    ".............KKYYYYYYYYYYYYYKK............................",
    "............KYKKKKKKKKKKKKKKYYK...........................",
    "...........KKKGGGGGGGGGGGGGGKKKK..........................",
    ".........KKGGGGGGGGGGGGGGGGGGGGGKKK.......................",
    ".......KKGGGGGGGGYYYYYYYGGGGGGGGGGGKKK....................",
    "....KKKKGGGGGGGGGYYYYYYYYYYYGGGGGGGGGGKK..................",
    "..KKGGKGGGGGGGGGGYYYYYYYYYYYYYGGGGGGGGGGKK................",
    ".KGGGKGGGGGAAAGGGGYYYYYYYYYYYYYYGGGGGGGGGGK...............",
    ".KOGKoGGGAAAAAAAGGGYYYYYYYYYYYYYYYGGGGGGGGGKK.............",
    ".KOGKGGGAAaaaaaAAGGGGYYYYYYYYYYYYYIYGGGGGGGGGK............",
    ".KOKoGGGAaannaaaAGGGGGGYYYYYYYYYYYYIIYGGGGGGGGKK..........",
    ".KOKoGGAAannnddcAAGGGGGGGYYYYYYYYYYYYIIGGGGGGGGGK.........",
    "KHOKooGAaandddddaAGGGGGGGGGYYYYYYYYYYYYIIGGGGGGGGK........",
    "KHHKooGCaacdddddcCGGGGGAAAGGGYYYYYYYYYYYGIGGGOYGGGK.......",
    "KHHKOooBaacdddddcBGGGAAAAAAAGGGGGYYYYYYYGGIGGGOYGGGK......",
    "KHHKOooBAaccdddccBGGAAaaaaaAAGGGGGGGGGGGGGGGGGOYGGGGK.....",
    ".KKKOOoHBaacccccBHGGAaannaaaAGGGGGGGGGGGGGGGGGGOYGGGGK....",
    "...KOOoHHBacccccHHGAAannnddcAAGGGGGGGGGGGGGGGGGGOYGGGK....",
    "....KOOoHHBBBBBHHGGAaandddddaAGGGGGGGGGGGGGGGGGGGOYGGGK...",
    "....KOOOoHHHHHHHGGGCaacdddddcCGGGGGAAAGGGGGGGGGGGOYGGGoK..",
    ".....KOOOoHHHHHGGGGBaacdddddcBGGGAAAAAAAGGGGGGGGGGOYGGGK..",
    ".....KOOOOoooGGGGGGBAaccdddccBGGAAaaaaaAAGGGGGGGGGOYGGGoK.",
    "......KOOOOooooGGGGHBaacccccBHGGAaannaaaAGGGGGGGGGOYGGGoK.",
    ".......KOOOOooooGGGHHBacccccHHGAAannnddcAAGGGGGGGGOYGGGoOK",
    ".......KHOOOOOooooGGHHBBBBBHHGGAaandddddaAGGGGGGGGOYGGGooK",
    "........KHOOOOOoooooGHHHHHHHGGGCaacdddddcCGGGGGGGGOYGGGooK",
    ".........KHOOOOOOoooooHHHHHGGGGBaacdddddcBGGGGGGGGOGGGoooK",
    "..........KHHOOOOOOoooooGGGGGGGBAaccdddccBGGGGGGGOGGGoooOK",
    "...........KHHOOOOOOOooooooGGGGHBaacccccBHGGGGGGGOGGooooOK",
    "............KHHHOOOOOOOooooooooHHBacccccHHGGGGGGOGoooooOOK",
    ".............KKHHOOOOOOOOOooooooHHBBBBBHHGGGGGooOoooooOOOK",
    "...............KHHHOOOOOOOOOOooooHHHHHHHoooooooOooooOOOOK.",
    "................KKHHHOOOOOOOOOOOOoHHHHHooooooOOoooOOOOOOK.",
    "..................KHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK..",
    "...................KKHHHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOK...",
    ".....................KKHHHHHHHOOOOOOOOOOOOOOOOOOOOOOHK....",
    ".......................KKKHHHHHHHHOOOOOOOOOOOOOOOHHHK.....",
    "..........................KKKHHHHHHHHHHHHHHHHHHHHHKK......",
    ".............................KKKKHHHHHHHHHHHHHHKKK........",
    ".................................KKKKKKKKKKKKKK..........."
  ] };
  const propeller = { x: 2, y: 12, rows: [
    "....KKK....",
    "...KRRMK...",
    "..KRPPPMK..",
    "..KRPRRMMK.",
    "..KPRRRRMK.",
    "..KRRRRRMMK",
    "..KRRRRRMMK",
    "..KRRRRRMMK",
    "..KRRRRRMMK",
    "..KMYYGRMMK",
    ".KYYYYYGGMK",
    "KYYYYYYGGOK",
    "KYYYYYGGGOK",
    "KGYYYGGGOOK",
    "KGGGGGGOOHK",
    "KOGGGOOOHHK",
    ".KOOOOOHHK.",
    ".KEEHHHMMK.",
    ".KEEEEEMMK.",
    ".KEREEEMMK.",
    ".KEREEEMMK.",
    ".KEREEEMMK.",
    "..KREEEMMK.",
    "..KEREEMMK.",
    "...KERMMK..",
    "....KMMMK..",
    ".....KKK..."
  ] };
  const bubble = { x: -2, y: -2, rows: [
    ".ccc.",
    "cnncc",
    "cnn.c",
    "cc..c",
    ".ccc."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const y = Math.round(1.5*Math.sin(t*Math.PI/24));
    const lift = Math.max(0,Math.sin(t*Math.PI/24));
    paint(tube,0,y+6-Math.round(7*lift));
    paint(body,0,y);
    turn(propeller,7,25,0.32*Math.sin(t*Math.PI/2)*180/Math.PI,0,y,true);
    const age = t%12;
    if (age>1) paint(bubble,3-Math.floor(age/2),24-age);
    return canvas;
  };
})();
return submarine_iso;
},
function(){
const cherryblossom_iso = (() => {
  // 桜の花　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", m: "#981859", p: "#ff90b5", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", u: "#ffcedc",
    F: "#fff2ce", r: "#de4180"
  };
  const leaves = { x: -14, y: 3, rows: [
    "................K...............KKKKKKKKKKKKKK.....",
    "...............KLKKKKKKKKKKKKKKKVVVVVVVVVVVVVVK....",
    "...............KKLLVVVVVVVVVVVVUUUUUUUUUUUUUUUUK...",
    "..............KUUUULLUUUUUUUUUUUUUUUUUUUUUUUUUVKK..",
    "..............KKUUUUULLUUUUUUUUUUUUUUUUUUUUUUNNNNK.",
    ".............KNNNNUUUUULLUUUUUUUUUUUUUUUUUUUUNNNNK.",
    ".............KVNNNNUUUUUULLUUUUUUUUUUUUUUUUULLNNVK.",
    "..........KK.KVVVNNNUUUUUUULLLLUUUUUUUUUUULLNNNNVVK",
    "........KKNNKKKVVVNNNNUUUUUUUUULLLLUUUULLLNNNNNVVVK",
    ".......KNNNNNNNNVVVVNNNUUUUUUUUUUUULLLLUNNNNNNNVVK.",
    ".....KKNNNNNNNNVNNVVVVNNNUUUUUUUUUUUUUNNNNNNNNVVVK.",
    "....KNNNNNNNNNNVNNNVVVVNNNUUUUUUUUUUNNNNNNNNNVVVK..",
    "..KKNNNNNNNNNNNVNNNNVVVVNNNUUUUUUNNNNNNNNNNVVVVVK..",
    ".KNNNNNNNNNNNNNVNNNNNVVVVNNNNUUNNNNNNNNNNNVVVVVK...",
    "KNNNNNNNNNNNNNNNVNNNNNVVVVVNNNNNNNNNNNNNVVVVVVVK...",
    "KNNNNNNNNNNNNNNNVNNNNNNVVVVVNNNNNNNNNNVVVVVVVVK....",
    ".KNUUUUUUUUUUNNNVNNNNNNNVVVVVVVVVVVVVVVVVVVVKK.....",
    ".KNNUUUUUUUUUUUUVUUUUUUUNVVVVVVVVVVVVVVVVVVK.......",
    ".KNNNUUUUUUUUUUVUUUUUUUNNNVVVVVVVVVVVVVVVKK........",
    ".KNNNUUUUUUUUUVUUUUUUUUNNNKKVVVVVVVVVVVVK..........",
    "..KNNNUUUUUUUUVUUUUUUUNNNK..KKVVVVVVVVKK...........",
    "..KNNNNUUUUUUVUUUUUUUNNNNK....KKKKKKKK.............",
    "..KNNNNNNUUUVUUUUUUNNNNNK..........................",
    "...KNNNNNNVVNUUUNNNNNNNNK..........................",
    "....KKNNVVNNNNNNNNNNNNNK...........................",
    "......KKNNNNNNNNNNNNNKK............................",
    "........KKNNNNNNNNNKK..............................",
    "..........KKKKKKKKK................................"
  ] };
  const petal = { x: -14, y: -30, rows: [
    "......mmmmm.......mmmmmm.....",
    "....mmmmmmmm.....mmmmmmmm....",
    "...mmmmppppmm...mmppppprmm...",
    "..mmmrpuWWWpmm.mmppuuWuprmm..",
    "..mrpuWWWWWWpm.mppuWWWWWrmm..",
    ".mmpuWWWWWWWummmpuWWWWWWprmm.",
    ".mmpuWWWWWWWWpmpuWWWWWWWprmm.",
    ".mrpWWWWWWWWWupuuWWWWWWWupmm.",
    "mmrpWWWWWWWWWWuuWWWWWWWWupmm.",
    "mmrpuWWWWWWWWWWuWWWWWWWWupmmm",
    "mmrpuWWWWWWWWWWWWWWWWWWWpprmm",
    "mmrpuuWWWWWWWWWWWWWWWWWWpprmm",
    "mmrppuuWWWWWWWWWWWWWWWWuprrmm",
    "mmrppuuWWWWWWWWWWWWWWWWuprrmm",
    ".mmrppuuWWWWWWuWWWWWWWupprrm.",
    ".mmrppuuWWWWuuuuWWWWWuupprmm.",
    ".mmrrpppuWuuuuuuWWWWuupprrmm.",
    ".mmrrppuppuuuuuuuWpuuppprmm..",
    ".mmrrpppuupuuuuuuupuppprrmm..",
    "..mmrrppuuupuuruupupppprmm...",
    "..mmrrpppuupuuruupuppprrmm...",
    "...mmrrpppuupurupupppprmm....",
    "...mmrrrpppupuruppppprrmm....",
    "....mmrrrppppurppppprrmm.....",
    ".....mrrrrpppprpppprrmm......",
    ".....mmrrrrrpprppprrmmm......",
    "......mrrrrrrprprrrmmm.......",
    "......mmrrrrrrprrrrmm........",
    ".......mmrrrrrrrrrmmm........",
    "........mmmrrrrrrmmm.........",
    ".........mmmrrrrmmm..........",
    "...........mmmrmmm...........",
    "............mmmmm............",
    "..............m.............."
  ] };
  const center = { x: -9, y: -11, rows: [
    "..........YYG.......",
    "...YYG....YYG.......",
    "...YYG....GGO..YYG..",
    "...GGO....GO...YYG..",
    "YYG..OG...G...GGGO..",
    "YYGG..OFFFFY.GO.....",
    "GGOOGuFWWFFYYOr..YYG",
    "...uOFFWFFYYYGGGGYYG",
    "YYGGGYFFFYYYGGOOOGGO",
    "YYGOOYYYYYYGGOprrm..",
    "GGOuuOGYYGGGOGGYYG..",
    ".ppuYYGGGOOOpOOYYG..",
    ".pppYYGpppYYGrrGGO..",
    ".rppGGOpppYYGrrmmm..",
    "..rpppppprGGOrmmm...",
    "...rrrrrrrrrmmmm....",
    "....mrrrrmmmmmm.....",
    ".......mmmmm........"
  ] };
  const bud = { x: -15, y: -18, rows: [
    "............KKKKKKK............",
    "..........KKppuuuupKK..........",
    "........KKuuuWWWWuuuuKK........",
    ".......KuuWWWuuuuWWuuupK.......",
    "......KuuWuuuuuuuuuuuuuuK......",
    ".....KuuWuuuuuuuuuuuuuuuuK.....",
    "....KuuWuuuuuuuuuuuuuuuuuuK....",
    "...KpuWuuuupuuuuuuuuuuuuuprK...",
    "...KuWuuuuupuuuuuuuuuuuppprK...",
    "..KpuuuuuupuuuuuuuuuupppppprK..",
    "..KpuuuuuupuuuuuuuupppppppprK..",
    ".KppuuuuupuuuuuuuuppppppprrprK.",
    ".KppuuuuupuuuuuuuupppppprrprrrK",
    ".KppuuuuupuuuuuuuppppprrpprrrrK",
    ".KppuuuuupuuuuuuppppprrprrrrrrK",
    "KrpppuuupuuuuupppppprrprrrrrrrK",
    "KrrpppuupuuupppppprrrprrrrrrrmK",
    "KprrppppppppppppprrrrprrrrrrrmK",
    "KprrpppppppppppprrrrprrrrrrrrmK",
    "KprrrppppppppprrrrrrprrrrrrrrmK",
    ".KprrrppppppprrrrrrprrrrrrrrrK.",
    ".KprrrrppppprrrrrrrprrrrrrrrrK.",
    ".KpprrrppprrrrrrrrprrrrrrrrrmK.",
    ".KpUrrrrprUrrrrrrrrrrrrrrrrrmK.",
    "..KpUUrrrrrUUrrrrrrrrrrrrrrVK..",
    "..KrVUUUrrrUUUrrrrrrrrrrrVUVK..",
    "...KrVUUUrrrUUUUrrrrrrrrUUVK...",
    "...KrVVUUUUrUUUUUVrrrrUUUUVK...",
    "....KrVUUUUUUUUUUUUVUUUUUVK....",
    ".....KVVUUUUUUUUUUUUUUUUUVK....",
    "......KVVUUUUUUUUUUUUUUUVK.....",
    "......KVVVUUUUUUUUUUUUUVVK.....",
    ".......KVVVUUUUUUUUUUVVVK......",
    ".......KVVVVVVUUUUUVVVVVK......",
    "........KVVVVVVVVVVVVVKK.......",
    ".........KKVVVVVVVVVKK.........",
    "...........KKKKVVVKK...........",
    "...............KKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const time = (t+24)%64;
    paint(leaves);
    if (time<7) paint(bud);
    else {
      const spread = Math.min(1,(time-7)/13);
      for (let i=0;i<5;i++) {
        const fall = i===4 ? Math.max(0,time-47) : 0;
        const angle = (i-2)*Math.PI*0.4*spread - fall*0.04;
        const c = Math.cos(angle), s = Math.sin(angle);
        // 花弁の回転面を上から見下ろす。縁に厚みをつける。
        for (let y=-26;y<=26;y++) {
          for (let x=-32;x<=32;x++) {
            const u = Math.round(x*c+y*s/0.8)-petal.x;
            const v = Math.round(y*c/0.8-x*s)-petal.y;
            const color = petal.rows[v]?.[u];
            if (!color || color===".") continue;
            const dx = x+Math.round(fall/2);
            const dy = y+Math.round(fall*0.82);
            dot(dx,dy+2,"m");
            dot(dx,dy+1,color==="m" ? "m" : "r");
            dot(dx,dy,color);
          }
        }
      }
      paint(center);
    }
    return canvas;
  };
})();
return cherryblossom_iso;
},
function(){
const bonfirework_iso = (() => {
  // 打ち上げ花火　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", R: "#f43c49", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", e: "#9d2037", p: "#ff635d", o: "#ff6b22",
    J: "#aa5128"
  };
  const core = { x: -6, y: -7, rows: [
    "......J......",
    "......YJ.....",
    ".....JYJ.....",
    ".....YYYJ....",
    "...WWWWWYG...",
    "..YWWWWWWYo..",
    ".JWWWWWWWYGJ.",
    "YYYYWWWWWGoJJ",
    ".JYYYWWWGGoJ.",
    "..GYYYGGGoo..",
    "...oGGGooo...",
    ".....ooo.....",
    "......JJ.....",
    "......J......"
  ] };
  const ember = { x: -3, y: -3, rows: [
    "..RGR..",
    ".RYWGR.",
    "pRYYGRR",
    "pRGGGRR",
    "epRGRRM",
    ".eeeRM.",
    "..MMM.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 29, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const age = (t+30)%48;
    if (age<16) {
      const y = 29-age*2;
      for (let i=0;i<10 && y+i<35;i++) {
        const x = i<5 ? 0 : (i+age)%3-1;
        disc(i<4 ? "G" : "o",x,y+i,i<4 ? 1 : 0);
      }
      paint(core,0,y);
    } else {
      const u = age-16;
      if (u<18) paint(core);
      for (let j=0;j<18;j++) {
        const a = j*Math.PI/9;
        const radius = (j%2 ? 28 : 20)*(1-(1-u/32)**3);
        for (let k=3;k>=0;k--) {
          const r = Math.max(0,radius-2.5*k);
          const x = Math.round(r*Math.cos(a));
          const y = Math.round(r*Math.sin(a)*0.84+u*u/96-(k>0 ? k*u/36 : 0));
          if (k===0 && u<21) {
            if (j%2) paint(ember,x,y);
            else star(x,y,2,"G","Y");
          } else if (k<(32-u)/4) {
            const tone = j%2 ? (k>1 ? "o" : "R") : "G";
            disc(tone,x,y,k===0 ? 1 : 0);
            if (k===0 && u<26) dot(x,y,"Y");
          }
        }
      }
    }
    return canvas;
  };
})();
return bonfirework_iso;
},
function(){
const trophy_iso = (() => {
  // 優勝トロフィー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", o: "#ee9627", F: "#fff2ce",
    J: "#aa5128", j: "#482333", k: "#b56b42"
  };
  const cup = { x: -31, y: 1, rows: [
    ".........................KKKKKKKKKKKKK..........................",
    "....................KKKKKFFFFFFFFFFFFFKKKKK.....................",
    "..................KKFFFFFFYYYYYYYYYYYFFFFFFKK...................",
    "................KKFFFFWWWWWOOOOOOOOOOYYYYFFFFKK....KKKKK........",
    "...............KFFFYWWOOOHHHHHHHHHHHHHHHOYYYFFFK.KKJJJJJKKK.....",
    "..............KFFFWWOOHHHHHHHHHHHHHHHHHHHHHOYFFFKJJJOGGGOJJK....",
    ".............KFFWWOOHHHHHJJJJJJJJJHHHHHHHHHHHYFFFKOGGOOOGGGOK...",
    "............KFFFYOOHHJJJJJJJJJJJJJJJJJHHHHHHHHYFFFKOOOOOOOOGOK..",
    "............KFFYOOHJJJJJOOOOOOOJJJJJJJJJHHHHHHHYFFKOFFFFOOOGOK..",
    "............KYYYOJJJOOOOOOOOOOOOOOOJJJJJJJHHHHHYYYKOJHJJFFFOGOK.",
    "............KYYYOJJOOOOOOOOOOOOOOOOOJJJJJJHHHHHYYYKHHHHHJJOOGOK.",
    "............KYYYYJOOOOOOOOOOOOOOOOOOOJJJJJHHHHYYYYKHKKKHHJJOGOHK",
    "........KKKKKGYYYYOOOOOOOOOOOOOOOOOOJJJJHHHHHYYYYHKK...KHJJOGOHK",
    ".....KKKJJJJKGGYYYYOOOOOOOOOOOOOOOOJJJHHHHHOYYYYHHK....KHJJOGOHK",
    "....KJJOGGGOKOGYYYYYYYOOOOOOOOOJJJHHHHHHOYYYYYYOHHK....KJJOGOOHK",
    "...KOGGGOOOGKOOYYYYYYYYYYYOOOOOOOOOOOYYYYYYYYOOOHHK....KJJOGOOHK",
    "..KOGOOOOOOOOKOOYYYYYYYYYYYYYYYYYYYYYYYYYYYOOOOHHK....KJJOGOOHK.",
    "..KOGOOOFFFFOKGOGGYYYYYWWYYYYYYYYYYYYYGGGGGOOHHHJK...KJJOYOOOHK.",
    ".KOGOFFFJJHJOKGoGGGGYYYYYWWYYYYYYYYYYGGGGGGHHHHOJK.KKJJJYGOOHK..",
    ".KOGOOJJHHHHHKGooOGGGGGGGYYYYYYYYYYYYYHOOOOHHOOOJKKJJJOYGOOHHK..",
    "KHOGOJJHHKKKHKGooOOOGGGGGGGGGGGGGGGGYRYYHOOJJOOOJKJJOGYOOOOHK...",
    "KHOGOJJHK...KKKooOOOoGGYYGGGGGGGGGGGRPRRYYHJJOOJKJOGYYOOOOHK....",
    "KHOGOJJHK.....KooOOOoGGYYYYGGoooGGGYWWPPRRYYHOOJKGYYOOOOJHHK....",
    "KHOOGOJJK.....KGoOOOoGGYYYYGGoooGGYRWWRRRREYHOOJKYOOOOJHHHK.....",
    "KHOOGOJJK.....KGoOOOOoGGYYYGGoooGYYPRRRRREMHOOJJKOOOJHHHKK......",
    ".KHOOGOJJK.....KoOOOOoGGYYYGGoooGYRRRRRREEYHOOJKJJJHHHKK........",
    ".KHOOOYOJJK....KooOOOoGGYYYGGoooYYYMMRREEMHJOJJKHHHHKK..........",
    "..KHOOGYJJJKK...KoOOOOoGYYYGGoOoHYYYMMMEEYHJJJKHHHKK............",
    "..KHHOOGYOJJJKK.KoOOJOoGGYYGGoOooHHYYYMEMHJJJJKKKK..............",
    "...KHOOOOYGOJJJKKKoOJJOoGGGGGoOOoGHHYYYMYHJJJK..................",
    "....KHOOOOYYGOJJJKoOJJJoGGGGGOOOoGGHHYYYHHJJHK..................",
    "....KHHJOOOOYYGGGGKoOJJOoGGGGOOOoGGHHHHYHJJHK...................",
    ".....KHHHJOOOOYYOOOKOJJJOGGGGOJOoGGoHHHHHJHK....................",
    "......KKHHHJOOOOOOOOKOJHJOGGGOJOoGGOHHHHHHK.....................",
    "........KKHHHJJJJJJJJKKJHHOGGOJJoGoJHHHHKK......................",
    "..........KKHHHHHHHHHHKKKHHOGoJJooJHHHKK........................",
    "............KKHHHHHHKK..KKKJHoOHoHHHKKK.........................",
    "..............KKKKKK....KYYKKKKKKKKKOHK.........................",
    "........................KGYYYYYYGGGOOHK.........................",
    ".........................KGGGGGGGOOHHK..........................",
    "..........................KOOOOOOOHHK...........................",
    "..........................KGYHHHHHOJKKK.........................",
    "..........................KGYYYYYGOJKOOKK.......................",
    ".........................KKGYYYYYGOJKOOOOKK.....................",
    ".......................KKKFGYYYYYGOJFKOOOOOKK...................",
    ".....................KKOKFYOYYYYYGOJYFKOOOOOOKK.................",
    "...................KKOOOKYYOGYYYYGJJYYKOOOOOOOOKK...............",
    ".................KKOOOOKYYYYGGGGGOJYYYYKOOOOOOOOkK..............",
    "...............KKOOOOOKYYGYYYGGGGOYYYJYYKOOOOOkkJK..............",
    "..............KkkOOOOKYYYOYYYYYYYYGGOJYYYKOOkkJJJK..............",
    "..............KHHkkOOKOYYOGGGYYYYYOOJJYYHKkkJJJJJK..............",
    "..............KHHHHkkKOOYYGGGGGGGOOOJYYHHKJJJJJJJK..............",
    "..............KHHHHYHkKOGYYYYGGGGOYYYYHHKJJJJJJJJK..............",
    "..............KHHHHGYYHKGGGGGYYYYYOOOHHKJJJJJJJJjK..............",
    "..............KHHHHGJGYYKGGGGGGGGGOOOHKJJJJJJJjjjK..............",
    "..............KjjHHGGGGGYKKKKGGGGGKKKKJJJJJJjjjjK...............",
    "..............KjjjjHGGGGGGYYHKKKKKJJJJJJJJjjjjKK................",
    "...............KKjjjjHGGGGJGHHOJJJJJJJJJjjjjKK..................",
    ".................KKjjjjHGGGGHHOJJJJJJJjjjjKK....................",
    "...................KKjjjjHGGHHOJJJJJjjjjKK......................",
    ".....................KKjjjjHHHOJJJjjjjKK........................",
    ".......................KKjjjjHOJjjjjKK..........................",
    ".........................KKjjjjjjjKK............................",
    "...........................KKjjjKK..............................",
    ".............................KKK................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 11, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const y = -Math.round(4*Math.max(0,Math.sin(t*Math.PI/24)));
    paint(cup,0,y);
    if (t>=6 && t<=21) {
      const x = -17+Math.round(34*(t-6)/15);
      const lip = 10+Math.round(8*Math.sqrt(1-x*x/350));
      star(x,y+lip,[1,2,3,2][t%4],"W");
    }
    return canvas;
  };
})();
return trophy_iso;
},
function(){
const linkchain_iso = (() => {
  // リンクをつなぐ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const left = { x: -30, y: -11, rows: [
    "........................KKKKKKKKK........",
    ".....................KKKdddddddccKK......",
    "....................KcdddddddddddccKK....",
    "..................KKdnndddddddddddccbK...",
    ".................KddnnddddddddddddcccbK..",
    "...............KKdnnddddccccccccddccccK..",
    "..............KdnnndddccccccccccccccccbK.",
    "............KKdnndddccccbbbbbccccccccccK.",
    "...........KdnnndddcccbbbaaabbcccccccccbK",
    ".........KKdnndddccccbbaaaaaaabccccccccbK",
    "........KdnnddddcccbbbaaaaaaaaaccccccccbK",
    "......KKdnndddccccbbaaaaaaaaaaacccddcccbK",
    ".....KddnddddcccbbbaaaaaKKKKKKaacdddcccbK",
    "....KdnndddccccbbaaaaaaK......KcddddccbbK",
    "...KddddddcccbbbaaaaaKK.......KcdddcccbbK",
    "...KddddccccbbaaaaaaK.........KddddcccbaK",
    "..KdddddccbbbaaaaaKK.........KdddddccbbaK",
    ".KcddddccbbaaaaaaK.........KKdndddcccbaaK",
    ".KddddcccbaaaaaKK.........KddndddcccbbaaK",
    "KcddddccbbaaaaK.........KKdnndddcccbbaaK.",
    "KcdddcccbaaaKK.........KddnndddcccbbaaaK.",
    "KcdddcccbaaK.........KKdnndddccccbbaaaK..",
    "KcdddcccbaK.........KdnnndddcccbbbaaaK...",
    "KcdddccccbK.......KKdnndddccccbbaaaaaK...",
    "KccddcccccK......KdnnndddcccbbbaaaaaK....",
    "KccccccccccKKKKKKdnndddccccbbaaaaaaK.....",
    "KccccccccccccdddnnddddcccbbbaaaaaKK......",
    "KaccccccddddddddddddccccbbaaaaaaK........",
    "KaccccccdddddddddddcccbbbaaaaaKK.........",
    "KaacccccccdddddddccccbbaaaaaaK...........",
    ".KabbccccccccccccccbbbaaaaaKK............",
    ".KaabbcccccccccccbbbaaaaaaK..............",
    "..KaaabbbbbcbbbbbbaaaaaaKK...............",
    "..KaaaaaabbbbbbaaaaaaaaK.................",
    "...KaaaaaaaaaaaaaaaaaKK..................",
    "....KKaaaaaaaaaaaaaaK....................",
    "......KKaaaaaaaaaKKK.....................",
    "........KKKKKKKKK........................"
  ] };
  const right = { x: -10, y: -23, rows: [
    "........................KKKKKKKKK........",
    ".....................KKKnnnnnnnndKK......",
    "....................KnnWWWnnnnnnnddKK....",
    "..................KKnWWWWnnnnnnnnnndXK...",
    ".................KnWWWnnnnnnnnnnnnnddXK..",
    "...............KKnWWWnnnndddddnnnnnnddK..",
    "..............KnWWWnnnndddXXddddnnnnddXK.",
    "............KKnWWWnnnddXXXXXXXdddnnnddXK.",
    "...........KnWWWnnndddXXXZZZXXXddnnnddXXK",
    ".........KKWWWWnnnddXXXZZZZZZZXXdnnnddXXK",
    "........KnWWWnnndddXXZQZZZZZZZZXdnnnddXXK",
    "......KKWWWWnnnddXXXZZZZQQQQQQZXdnnnddXXK",
    ".....KnWWWnnnddXXXZQZZZQKKKKKKQZdnnnddXXK",
    "....KnWWWnnnddXXXZZZZQQK......KXnnnnddXXK",
    "...KnWWnnnddXXXZQZZZQKK.......KnnnnnddXZK",
    "...KnWnnnddXXXZZZZQQK.........KnnnnndXXQK",
    "..KnWnnnddXXZQZZZQKK.........KnWnnnddXXZK",
    ".KnnnnnddXXZZZZQQK.........KKnWWnnddXXZZK",
    ".KnnnnndXXZZZZQKK.........KnWWWnnndXXZZQK",
    "KdnnnnddXZZZQQK.........KKnWWWnnndXXXZZK.",
    "KdnnnndXXZZQKK.........KnWWWnnnndXXXQZQK.",
    "KnnnnndXXQQK.........KKnWWWnnnddXXXQZQK..",
    "KdnnnnddXZK.........KnWWWnnnnddXXZQZZK...",
    "KdnnnnddXXK.......KKnWWWnnnddXXXZZZZQK...",
    "KdnnnndddXK......KnWWWnnndddXXZQZZZQK....",
    "KddnnnnddddKKKKKKWWWWnnnddXXXZZZZQQK.....",
    "KXddnnnnnnnnnnnnWWWnnndddXXZQZZZQKK......",
    "KZdddnnnnnnnnnnWWWnnnddXXXZZZZQQK........",
    "KZXdddnnnnnnnnnnnnnddXXXZQZZZQKK.........",
    "KQZXddddnnnnnnnnnnddXXXZZZZQQK...........",
    ".KZXXXddddddnnddddXXXZQZZZQKK............",
    ".KQZXXXXdddddddXXXXXZZZZQQK..............",
    "..KZZZXXXXXXXXXXXXZQZZZQKK...............",
    "..KQZZZZZXXXXXZZQZZZZQQK.................",
    "...KQQZZZZZZZZZZZZZZQKK..................",
    "....KKQQZZZZZZZZZQQQK....................",
    "......KKQQQQQQQQQKKK.....................",
    "........KKKKKKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 45, y + 43, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const apart = Math.round(6*Math.max(0,Math.sin((t-19)*Math.PI/20)));
    const lift = Math.round(apart*0.65);
    paint(left,-apart,lift);
    paint(right,apart,-lift);
    // 手前で輪が交差する部分だけ、左の輪を上に通す。
    if (apart<6) {
      each(left,(x,y,c)=>{
        if (y+lift+0.65*(x-apart)>1) dot(x-apart,y+lift,c);
      });
      if (t>4 && t<12) star(-7,-7,4-Math.abs(t-8),"W");
    }
    return canvas;
  };
})();
return linkchain_iso;
}
]);
