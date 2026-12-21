window.pixelBatch("421-16bit",[
function(){
const shepherd_16bit = (() => {
  // 丘の羊飼い　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", V: "#154336", N: "#237942",
    U: "#4db349", s: "#f39964", t: "#ffdab3"
  };

  const shepherd = { x: -1, y: 0, rows: [
    "...................KKK..................",
    ".................KKVVVKK................",
    "...............KKVVNNVVVKKK.............",
    "............KKKVVNNNNNNVVVVKK...........",
    "..........KKVVNNNJJJNNNNJJJVVKK.........",
    "........KKVVNNOOOOOOOOOOOOOOJVVKK.......",
    ".......KVVNJJJOTTTTTOOTTTTTOJJOOOK......",
    "......KVOOOOOOOTTTTTOOTTTTTOOOOOOOK.....",
    "......KVOTTTTOOTTTTTOOTTTTTOOOOOOOOK....",
    ".....KVOOTTTTOOOOOOOOOOOOOOHOOOOOOOHK...",
    ".....KVOOTTTTHOOOOOOHOOOOOOHOOOOOOOHK...",
    "....KVVOOOOOOOOOOOOOOOOOOOOHHOOOOOHHK...",
    "...KVVNHOOOOOOHHHJJJHHHHJJJHHHOOOHHK....",
    "...KVVOOOOOOOOOHHHHHHHHHHHHHHHHHHHK.....",
    "..KVVNOTHHHJJJHHHHHHttttHHHtttHHHVVK....",
    "..KVVOOTTHHHHHHHttttttttttttttttttVK....",
    "..KVVOOTTTTHHHJHtttttttttttttKKtttK.....",
    ".KVVNOOOOOtttOJHtttKKKttttttKWWKttsK....",
    ".KVVNHOOOtttttJHttKKWWKtttttKWWKtttK....",
    ".KVVNHOOttttttttttKKWWKtttttKKKKtttK....",
    ".KVVNNHHtttttttHttKKKKKtttttKHHKtttK....",
    ".KVNNNHHtttttttHttKHHHKttttttKKtttsK....",
    ".KVNNNNHHtttttHHtttKKKttttttttttttK.....",
    "KVVVNNNHHHtttHHPPPPtttttttttttttttAKK...",
    "KVVVVNNNHHHHHHtPPPPttttttHtttttttCCCAK..",
    "KVVVVVVNNHHHHsstttttttttHHHtttttWWWCAAK.",
    ".KVVVVVVNVHHHJsstttttttttHtttttWWWWCCAK.",
    "..KCVVVVVVVHHHHssstttttttttttsWWWWWCCASK",
    "..KCCCVVVVVCCHHHHsssstttttssCCHCCCCCCASK",
    "..KCCCCCVCCCCCWWHHHHsssssWCCSHCCCCCCAASK",
    "..KSCCCCCCCCCCCWWHCCCCCCCCCCCHCCCCCCASK.",
    "...KCCCCCCCCCCCCCCHCSCCCCCCCHSSSAAASSSK.",
    "...KSCCCCCCCSCCCCCCHCCCCCCCCHCSSSSSSSK..",
    "...KSSACCCCCACCCCCCCHHCCCCCHCASSSSSKK...",
    "....KSSSAAAAASCCCCCCCAHSAAAHASSVKKK.....",
    ".....KSSSSSSSSSSAAAAASSHSSHSSSVVK.......",
    ".....KVNUSSSUUUSSSSSSSNNHSHSNVVVK.......",
    ".....KVHTTTTTTTTYSSSGTTTTHTTTTHVVK......",
    ".....KVHTTTTTTTHYYYGGHTTTTTTTTHVVK......",
    "....KVVHHHHHHHHHYYYGGHHHHHHHHHHVVK......",
    "....KVNHHHHHHHHHHGGGHHHHHHHHHHHVVVK.....",
    "...KVVNNNUUUUUUUHHHHHNNNNNNNNNNNVVK.....",
    "...KVVNNNUUUUUNNNHHHNVVVNNNNNNNNVVVK....",
    "..KVVVVVNNUUNNNNNNNNVVVVVVVVVVNNNVVK....",
    "..KVVVVVVVVNNNNNNNVVVVVVVJJJVVVVVVVVK...",
    ".KVVVVVVVJJJVVVNNVVVVVVJJJJJJJJHjVVVK...",
    ".KVVVjJJJJJJJJVVVVVVVjJJJJJJJJJHjKKK....",
    "..KKKjJJJJJJJJHjKVVKKjJJJJJJJJJHjK......",
    "....KjJJJJJJJJHjKKK.KjHJJJJJJJHHjK......",
    "....KjHJJJJJJHHjK....KjHHHHHHHHjK.......",
    ".....KjHHHHHHHjK......KjjjjjjjjK........",
    "......KjjjjjjjK........KKKKKKKK.........",
    ".......KKKKKKK.........................."
  ] };

  const crook = { x: 29, y: 2, rows: [
    "............KKK.......",
    "..........KKHHHKK.....",
    "........KKHHTTTHHKK...",
    ".......KHHTIITTTTHHK..",
    ".......KHTIIIHHTTTHK..",
    "......KHTTIIKKKHTTTHK.",
    "......KHTIIIK..KHTTHK.",
    ".....KHTIIIK...KHTTTHK",
    ".....KHTIIK.....KHTTHK",
    ".....KHTTHK.....KHTTHK",
    ".....KHTTHK....KHHTTHK",
    ".....KHTTTHK...KHTTTHK",
    "......KHTTHK...KHTTHK.",
    "......KHTTTHK..KTTTHK.",
    ".......KHTTTK..KTTHHK.",
    ".......KHHTTK..KTHHHK.",
    "........KKHHK..KHOHK..",
    "..........KK...KOOHK..",
    "..............KKOOHK..",
    ".............KHOOOHK..",
    ".............KHOOHHK..",
    "..........KKKKHOOHHK..",
    ".........KGGGGGGGGK...",
    ".........KGGGGGGGGK...",
    ".........KGGGGGGGGK...",
    "..........KKKHOOHHK...",
    "..........KKKsssHHK...",
    ".........KtttttttsK...",
    ".KKKKKKK.KtttttttssK..",
    "KVVVVVVVKtttttttttsK..",
    "KVUUUUUVVtttttttttsHK.",
    "KVUUUUUUUtttttttttsHK.",
    "KVVVVVUUUHtttttttssHK.",
    "KVVVVVVVVVtttttttsHK..",
    ".KKKVVVVVVHHHsssHHHK..",
    "....KKKKVVVHHHHHHHK...",
    "........KKKHOHHHKK....",
    "..........KHOOHHK.....",
    "..........KHOOHK......",
    "..........KHOOHK......",
    ".........KHOOOHK......",
    ".........KHOOHHK......",
    ".........KHOOHHK......",
    ".........KHOOHK.......",
    ".........KHOOHK.......",
    ".........KHOOHK.......",
    "........KHOOOHK.......",
    "........KHOOHHK.......",
    "........KHOOHHK.......",
    "........KHOOHK........",
    "........KHHHHK........",
    "........KHHHHK........",
    ".........KKKK........."
  ] };

  const whistle = { x: 9, y: 24, rows: [
    "................KKK..........",
    "...............KTTJKK........",
    ".............KKtttssJK.......",
    "...........KKtttttttsJKKKK...",
    "..........KCtttttttttsTGGGK..",
    ".........KWWtttttttttsHHYGGK.",
    "........KWWWtttttttttsHHHGGHK",
    "......KKSCWWHtttttttsHHHYGGHK",
    "...KKKNUSCCCCHHtttssHHHGGGHHK",
    ".KKNUUUUSSCCCCHHHHHHHKHHHHHK.",
    "KNUUUUUUUSSCCCSSHHHKK.KHHHK..",
    "KNUUUUUUUNSSSSSNNNNK...KKK...",
    "KNUUUUNNNNNSSSNNNKK..........",
    "KNNNNNNNNNNNNNKKK............",
    "KNNNNNNNNNNKKK...............",
    "KNNNNNNNKKK..................",
    ".KKKKKKK....................."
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
    const t = frame % 60;
    const lift = Math.min(1, Math.max(0, (t - 4) / 12), Math.max(0, (50 - t) / 10));
    paint(shepherd);
    tilt(crook, 42, 33, .16 - .24 * lift, 0, -Math.round(5 * lift));
    paint(whistle, -Math.round(3 * (1 - lift)), Math.round(8 * (1 - lift)));
    for (const start of [18, 29]) {
      const age = t - start;
      if (age >= 0 && age < 8) shine(35 + age, 26 - age, age < 5 ? 2 : 1, "Y");
    }
    return canvas;
  };
})();
return shepherd_16bit;
},
function(){
const shellknight_16bit = (() => {
  // よろいのオウムガイ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    I: "#ffdf9e", F: "#fff2ce", Q: "#0b5263", Z: "#10959a",
    X: "#3bd7bf"
  };

  const shell = { x: -1, y: 3, rows: [
    ".................KKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKK................",
    "..........KKKKKKKKOOOOOOOKKKKKKK..............",
    ".........KKKKKGGGGGFFOOOOOOOOKKKK.............",
    ".......KKKKGGGGFOOOOOOOOOFFFOOOKKKK...........",
    "......KKKKGGGFFFOOOOOOOOOFFFFFOOKKKK..........",
    ".....KKKGGGFFFFFFOOOOOOOOFFFFFFFOOKKK.........",
    "....KKKGGGFOFFFFFOOOOOOOOFFFFFFFOOOKKK........",
    "....KKGGGFOOWWFFFOOOOOOOOFFFFFFAAAOOKKK.......",
    "...KKKGGFOOWWWFFFOOJJJJJOFFFFFCCCAAOHKK.......",
    "..KKKGGFOOWWWOFFJJTTTTTJJJJFFDCCCAADOKKK......",
    "..KKGGGOOWWWOOJJTTTTTTTTTJJJJDCCCAADSDKKK.....",
    "..KKGGOOWWWOOJTTTTIIIIITTTTJSDDAAADDSSSKKK....",
    ".KKKGOOOWWOOJTTTIIIIIIIIITTDSSDDDDDKSSSDKKK...",
    ".KKGOOOOOOOJTTTIIIIIIIIIIIDSSSSDDDKKKSSSDKK...",
    ".KKGGFOOOOOJTTIIIIIIOOOIAAASSSSKKKKKKKSSSKKK..",
    ".KKGGFFFOOJTTIIIIIHOOOOCCCAASSKKKKKKKKKSSDKK..",
    "KKKGGFFFFFJTTIIIIHOOOIDCCCAADSKKKKKKKKKSSSKKK.",
    "KKHGFFFFFFTTIIIIIOOOIIDCCCAADKKKKKKKKKKKSSDKK.",
    "KKHGFFFFFJTTIIIIHOOIIJDDAAADDKKKKKKKKKKKSSDKK.",
    "KKHGFFFFFJTTIIIIHOOIJJJDDDDDSKKKKKKKKKKKSSDKK.",
    "KKHOFFFFFJTTIIIIHHOIIJJJDDDSDKKKKKKKKKKKSSSKKK",
    "KKHOFFFFOJTTIIIIIHHOIIJDSSSSKKKKKKKKKKKKKSSDKK",
    "KKHOOOOOOJJTTIIIIHHHOIIDSSSSKKKKKKKKKKKKKSSDKK",
    "KKHOOOOOOOJTTIIIIIHHHHHDSSSSKKKKKKKKKKKKKSSDKK",
    "KKKHOOOOOOJJTTIIIIIIHHHDSSSSKKKKKKKKKKKKKSSDKK",
    ".KKHOOOOOOJJTTTIIIIITTTDSSSSKKKKKKKKKKKKKSSDKK",
    ".KKHOOOOOOOJJTTTIIIITTTDSSSSKKKKKKKKKKKKKSSDKK",
    ".KKKHOOOOOOJJJTTTTIIIIIDAAASKKKKKKKKKKKKKSDDKK",
    "..KKHOOOFFFFJJJJTTTTTTTCCCAASKKKKKKKKKKKSSDKKK",
    "..KKHHOFFFFFFJJJJJTTTTDCCCAADKKKKKKKKKKKSSDKK.",
    "..KKKHHOFFFFFOJJJJJJJJDCCCAADKKKKKKKKKKKSSDKK.",
    "...KKKHOOFFFOOOOJJJJJJDDAAADDKKKKKKKKKKKSDDKK.",
    "....KKHHOOFOOOOOOOOJJJJDDDDDSSKKKKKKKKKSSDKKK.",
    "....KKKHHOOOOOOOOOOOOFFFDDDSSSKKKKKKKKKSDDKK..",
    ".....KKKHHOOOOOOOOOOOFFFFFDDSSSAAAKKKKSDDKKK..",
    "......KKKHHHOOOOOOOOFFFFFFDDSSCCCAAKKSSDDKK...",
    ".......KKKKHHHOOOOOOFFFFOOODDDCCCAADSDDDKKK...",
    "........KKKKKHHHHHOOOOOOOHHHDDCCCAADDDDKKK....",
    "..........KKKKKHHHHHHHHHHHHHKDDAAADDDDKKK.....",
    "............KKKKKKKHHHHHKKKKKKDDDDDDKKKK......",
    "..............KKKKKKKKKKKKKKKKKDDDKKKKK.......",
    "..................KKKKKKK....KKKKKKKK.........",
    "..............................KKKKK..........."
  ] };

  const tentacles = { x: 31, y: 29, rows: [
    ".......KKKKKKK...........",
    "......KQXXXQQQK..........",
    "......KQXXXQZZQKKKK......",
    "......KQXXQQZZZQXXQKKK...",
    "......KQXXQQQZZZXXXXXQKK.",
    "......KQXXXQQQZZZXXXXXXQK",
    ".....KQXXXXQQQQZZZQQXXXQK",
    "....KQXXXQXQQKQQZZQQQQQQK",
    "...KQXXXQXXQQKKQZZZQQQQQK",
    "...KXXXQKXXXQQKKQZZZKKKK.",
    "..KXXXQKKQXXQQK.KQZZZK...",
    ".KXXXQQKKQXXQQK.KXXXZQK..",
    "KQXXQQK..KXXQQK.KXXXXXKK.",
    "KQQQQK...KXXXQQK.KKXXXXXK",
    "KQQQK....KQXXQQK...KKXXXK",
    ".KKK.....KQXXQQK.....KKK.",
    "..........KXXQQK.........",
    "..........KQQQQK.........",
    "..........KQQQQK.........",
    "...........KKKK.........."
  ] };

  const face = { x: 25, y: 15, rows: [
    "..........KKKKKKK..........",
    ".......KKKZZZZFFFKKK.......",
    ".....KKXXXXFFFFGGGFFK......",
    "....KXXXXXFFFGGGGGGGFK.....",
    "...KXXXXXFFFGGGGGKKKKFK....",
    "..KXXXXXXFFGGGGGKKKWWKK....",
    "..KXXXXXXFFGGGGGKKKWWKK....",
    ".KXXXXXXFFGGGGGGKKKKKKGK...",
    ".KXXXXXXFFGGGGGGKKKKKKGK...",
    "KQXXXXXXFFGGGGGGKKKKKKGQK..",
    "KQXXXXXXQFFGGGGGKZZZZKQQK..",
    "KQXXXXXQQFFGGGGGGKKKKGQQK..",
    "KQZXXXXQQFFFGGGGGGGGGFQQK..",
    "KQZXXXQQQQFFFGGGGGGGFQQQQK.",
    ".KQZXXQQQQQFFFFGGGFOOQQQQK.",
    ".KQZZXQQQPPPPQFFFQQOOOOOQK.",
    "..KQZZZQQPPPPQQQQQQQOOOOOOK",
    "..KQQZZQQQQQQQQQQQQQOOOOOK.",
    "...KQQQZQQQQQQQQQQQQQOOOK..",
    "....KKQQQQQQQQQQQQQQQOKK...",
    "......KQQQQQQQQQQQKKKK.....",
    ".......KKKQQQQQKKK.........",
    "..........KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 50) % 60;
    const hide = Math.min(1, Math.max(0, (k - 8) / 10), Math.max(0, (44 - k) / 16));
    paint(shell);
    const reach = Math.max(0, 1 - 1.33 * hide);
    const length = Math.round(tentacles.rows.length * reach);
    for (let j = 0; j < length; j++) {
      const row = tentacles.rows[Math.floor(j * tentacles.rows.length / length)];
      const shift = Math.round(3 * Math.sin(t * Math.PI / 10 + j / 4) * j / length);
      for (let i = 0; i < row.length; i++) dot(tentacles.x + i + shift - Math.round(hide * 5), 29 + j, row[i]);
    }
    face.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const x = face.x + i - Math.round(24 * hide);
        if (hide > .48 && (j < 3 || j > 12)) continue;
        if (x > 27 && (x > 30 || j >= 4 && j <= 15)) dot(x, face.y + j, row[i]);
      }
    });
    return canvas;
  };
})();
return shellknight_16bit;
},
function(){
const kiwi_16bit = (() => {
  // 夜のキーウィ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    P: "#ff8980", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", I: "#ffdf9e", F: "#fff2ce", p: "#ff90b5"
  };

  const feet = { x: 10, y: 29, rows: [
    "...KKKK.......KKKK............",
    "..KHHHHK.....KHHHHK...........",
    "..KHOOHK.....KHOOHK...........",
    "..KHOOHK.....KHOOHK...........",
    "..KHOOHK.....KHOOOHK..........",
    ".KHHOOHK.....KHHOOHK..........",
    ".KHOOOHK.....KHHOOHK..........",
    ".KHOOHHK......KHOOHK..........",
    ".KHOOHK.......KHOOOHK.........",
    ".KHOOHK.......KHHOOHK.........",
    ".KHOOHK.......KHHOOHK.........",
    "KHHOOHK........KHOOHK.........",
    "KHOOOHK........KHOOOHK........",
    "KHHTTHKK.......KHHHTTHKKKK....",
    "KHHHHHHHKKK....KHHHHHTTTTHKKK.",
    "KHHHHHHTTHHKK...KHHHHHHHHTTHHK",
    "KHHHHHHHHTTHHK..KHHHHHHHHHHHHK",
    "KHHHHKHHHHHHHK..KHHHHHHKHHHHHK",
    ".KKKKKHHHHHHHK...KKKKHHKKKKKK.",
    "......KHHKKKK.......KHHHK.....",
    "......KHHK...........KHHK.....",
    ".......KK.............KK......"
  ] };

  const kiwi = { x: -1, y: 2, rows: [
    "...............................KKKKKKK..................",
    "............................KKKKKKKKKKKKK...............",
    "...........................KKKKKJJJJJKKKKK..............",
    "..........................KKKOOOOOOOOOJJKKK.............",
    ".........................KKKOOOOOOOOOOOJJKKK............",
    "........................KKKOTTTTTTTOOOOOJJKKK...........",
    "......................KKKKOTTTTTTTTTOOOOOJJKK...........",
    "...............KKKKKKKKKKOOTTTTTTTTTOIIIOOJKKK..........",
    "...........KKKKKKKKKKKKJJOTTTTTTTTTIIKKKKIJJKK..........",
    ".........KKKKKKKJJJJJJJJJOOTTTTTTTIIKKKWWKIJKKK.........",
    ".......KKKKKOOOOOOOJJOOOHOOTTTTTTTIIKKKWWKIJHKK.........",
    "......KKKKOOOOOOOOOOOOOOHOOOTTTTTIIIKKKKKKIIHKK.........",
    ".....KKKOOOOOOOOOOOOOOOJHOOOOOOOOIIIKKKKKKIIHKKK........",
    "....KKKOOOOOOOOOOOOOOJJJHOOOOOOOOIIIKHHHHKIIOOKKK.......",
    "...KKKOOOOOOOOTTOOOJJJJJHJOOOOOOOOIIIKKKKIOOIIOKK.......",
    "..KKKOOOOOOOOTTTOOOOOJJJJHJOOOOOOOIIIIIIOOIIIIIKKK......",
    "..KKOOOOOOOTTTTOOOOOJJJJJHJJOOOOOPPPPIIIIOOIIFIOKKK.....",
    ".KKKOOOOOOTTTTOOOOJJJJJJJJHJJOOOOPPPPIIIJOOIIIFIOKK.....",
    ".KKOOOOOOOTTOOOOJJJJJJJJJJHHJJJJJJJJJJJJJHOOIIFIOKKK....",
    ".KKOOOOOOOOJOOJJJJJJJJJJJJJHHJJJJJJJJJJJHHKOOIHHIOKK....",
    ".KKOOOOOOOJOOOOJJJJJJJJJJJJJHHHHJJJJJHHHHKKKOIIFIOKKK...",
    "KKKOOOOOOJOOOOJJJJJJTJJJJJJJJJHHHHHHHHHKKKKKOOIIFIOKK...",
    "KKHOJOOOJOOOOJJJJJJTJJJJJJJJJJJJHHHHHHKKKKKKKOIIIIOKKK..",
    "KKHOOOOJOOOOJJJJJJTJJJJJJJJJJJJJJJHHHKKK...KKKOIIIIOKK..",
    "KKHOOOJJOOJJJJJJJTJJJJJJJJJJJJJJJHHHHKK.....KKOOIIIOKK..",
    "KKHJOJJJOJJJJJJJTJJJJJJJJJJJJJJJJHHHHKK.....KKKOIIIOKKK.",
    "KKHJOOJJJJJJJJJTHHJJJJJJJJJJJJJJHHHHHKK......KKOOIIIOKK.",
    "KKKJJOOJJJJJJJJHHHJJJJJJJJJJJJJJHHHJKKK......KKKOOIIOKK.",
    ".KKHJJOJJJJJJJHHHJJJJJJJJJJJJJJHHHHHKK........KKOOIIOKK.",
    ".KKHJJJOJJJJJHHHJJJJJJJJJJJJJJHHHHHHKK........KKKOOIOKKK",
    ".KKKHJJJJJJJHHHJJJJJJJJJJJJJJJHHHHHKKK.........KKOOIIOKK",
    "..KKHHJJJJJJHHJJJJJJJJJJJJJJJHHHHHHKK..........KKKOOIOKK",
    "..KKKHJJJJJJJJJJJJJJJJJJJJJJJHHHHHKKK...........KKOOIOKK",
    "...KKKHHJJJJJJJJJJJJJJJJJJJJHHHHHKKK............KKKOOOKK",
    "....KKKHHJJJJJJJJJJJJJJJHHHHHHHHKKK..............KKOOKKK",
    ".....KKKHHJJJJJJJJHHHHHHHHHHHHHKKK...............KKKOKK.",
    "......KKKHHHJJJHHHHHHHHHHHHHHHKKK.................KKOKK.",
    ".......KKKKHHHHHHHHHHHHHHHHHKKKK..................KKKKK.",
    "........KKKKKHHHHHHHHHHHHHKKKKK....................KKK..",
    "..........KKKKKKKHHHHHKKKKKKK...........................",
    "............KKKKKKKKKKKKKKK.............................",
    "................KKKKKKK................................."
  ] };

  const worm = { x: 40, y: 41, rows: [
    "...K..............",
    "..KRK.........KKK.",
    ".KRRRK......KKppMK",
    "KRRRRRKK...KppppMK",
    ".KRRRppMKKKppppMMK",
    "..KRpppppppppMMMK.",
    "...KMMppppppMMKK..",
    "....KKMMppMMMK....",
    "......KKMMMKK.....",
    "........KKK......."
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
    const k = (t + 12) % 60;
    const dip = Math.max(0, Math.min(1, (k - 4) / 13, (31 - k) / 10));
    paint(feet);
    tilt(kiwi, 19, 32, .23 * dip);
    if (k < 45) {
      const pickup = Math.max(0, Math.min(1, (k - 21) / 11));
      bend(worm, (j) => Math.sin(t * Math.PI / 6 + j * .5) + 3 * pickup, -Math.round(pickup * 8));
    }
    return canvas;
  };
})();
return kiwi_16bit;
},
function(){
const firearrow_16bit = (() => {
  // 火鳥の矢　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", o: "#ff6b22"
  };

  const arrow = { x: -1, y: -2, rows: [
    ".................................................KKKK.",
    "...............................................KKKKKKK",
    ".............................................KKKKKDDKK",
    "...........................................KKKKKDDCDKK",
    "........................................KKKKKKDDCCADKK",
    "......................................KKKKKKDDCCCADKKK",
    "....................................KKKKKDDDCCWWCBDKK.",
    "..................................KKKKKDDDCCWWWWBBDKK.",
    "................................KKKKKDDDCCWWWWWABDDKK.",
    "...............................KKKKDDDCCWWWWWCABBDKKK.",
    "...............................KKDDDCCCWWWWCCABBBDKK..",
    "...............................KKDACCCCWWCCCCBBBDDKK..",
    "..............................KKKDDAACCCCCCCABBBDDKK..",
    "..............................KKDDDDDAAAACCABBBBDDKK..",
    "..............................KKDDDDDDDAAAABBBBDDKKK..",
    "..............................KKKKDDDDDDDAAABBBDDKK...",
    "...............................KKKKKHYDDDDAABBBDDKK...",
    "..............................KKKKKHYTTHDDDAABDDDKK...",
    "..............................KKOYYYTTHHHDDAABDDKKK...",
    "...............KKK............KKOYYYTHHHKDDAAADDKK....",
    "..............KKKKK..........KKKOOYYYHHKKKDDADDDKK....",
    ".............KKKMKK.........KKKHYOOYYYKKKKDDADDKKK....",
    ".............KKMMKK........KKKHYTTOOYYYKKKDDDDKKK.....",
    ".......KKK..KKKMMKK.......KKKHYTTHHOOYYYKKKDDKKK......",
    "......KKKKKKKKMMMKKK.....KKKHYTTHHHKOOYYYKKDKKK.......",
    ".....KKKMKKKKMRMKKKKK...KKKHYTTHHHKKKOOYYKKKKK........",
    "....KKKMMMKKMMRMKKMKK..KKKHYTTHHHKKKKKOOOKKKK.........",
    "...KKKMMRMKKMRRMMMMKKKKKKHYTTHHHKKK.KKKKKKK...........",
    "...KKMMRRMMMMRRMMMMMKKKKHYTTHHHKKK...KKKKK............",
    "..KKKMRRRMMMRRRMMMRMKKKHYTTHHHKKK.....................",
    ".KKKMMRRRMMMRRRMMRRMMKHYTTHHHKKK......................",
    "KKKMMRRRRRMRRGRMRRRMMHYTTHHHKKK.......................",
    "KKMMRRGRRRMRGGRMRRRRHYTTHHHKKKKKK.....................",
    "KKMMRRGGRRRRGGRRRRRHYTTHHHKKKKKKKK....................",
    "KKMMRRGGGRRGGGRRRGGJTTHHHMMMMMMMKK....................",
    "KKMMRRGGGGRGGGRRRGGGJHHHMGMRMMMKKK....................",
    "KKKMRRGGGGGGGGRRHJGGGJHGGRRMMMKKKKKK..................",
    ".KKMMRRGGGGGGGRHYTJGGGJGRRMMMKKKKKKKK.................",
    ".KKMMRRGGGGGGGHYTTHJGGGJRMMMMMMMMMMKK.................",
    ".KKMMRRGGGGGGHYTTHHHJGGGJMMMMMMMMMKKK.................",
    ".KKMMRRGGGGGHYTTHHHGRJGGJRRRRRRMKKKK..................",
    ".KKMMRRGGGGHYTTHHHGGGGJJJRRRRRMKKKK...................",
    ".KKKMMRRRRHYTTHHHGGGGGGGRRRRMMKKK.....................",
    "..KKMMMMRHYTTHHHGGGGGGRRRRRMKKKK......................",
    "..KKMMMMHTTTHHHGGGGGRRRRRMMKKKK.......................",
    "..KKMMMHTTTHHHGGGGGGRRRRMMMKKKKK......................",
    "..KKKKHTTTHHHGGGGGGGGGRRRRRMMMKK......................",
    "..KKKHTTTHHHRGGGGGGGGGGRRRMMMKKK......................",
    "..KKHTTTHHHMRRRRRRRRRRRRRMMMKKK.......................",
    "..KKHTTHHHMMMMMMMMRRRRRRMMMKKK........................",
    "..KKHHHHHMMMMMMMMMMMMMMMMKKKK.........................",
    "..KKHHHHKKKKKKKKMMMMMMMMKKKK..........................",
    "..KKKKKKKKKKKKKKKKKKKKKKKK............................",
    "...KKKKKK......KKKKKKKKKK............................."
  ] };

  const spark = { x: 34, y: -4, rows: [
    "...............M.......",
    "..............MMM......",
    ".............MMMM...M..",
    ".......M....MMMMM.MMMM.",
    "......MMM...MMMMoMMMMM.",
    "......MMMM.MMMMooMMMM..",
    "......MMMMMMMMMooMMMM..",
    "......MMMMMMMMoooMMMM..",
    "......MMoMMMMoooMMMoMM.",
    ".MM..MMMoooMMoooGoooMMM",
    "MMMMMMMMoooooooGGooMMM.",
    "MMMMMMMMMooooooGoooMMM.",
    "MMMMMoMMMGooooGGooMMM..",
    ".MMMMoooMGGGooGGooMMM..",
    ".MMMooooGGGGGGYGoMMM...",
    ".MMMooooGGGGYYYooMMM...",
    ".MMMMMMGGGYYYYGoMMM....",
    "..MMMMMMYYYYYYMMMMM....",
    "...MMMMMMGYYYMMMMM.....",
    "....MMMMMMGMMMMMM......",
    "......MMMMMMMM.........",
    ".......MMM............."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k = (t + 10) % 48;
    if (k >= 19 && k < 40) bend(spark, (j, y) => (15 - y) * .14 * Math.sin(t * Math.PI / 3 + j / 6));
    paint(arrow);
    if (k < 29) {
      for (let i = 0; i < 7; i++) {
        const j = k - i;
        if (j < 0) continue;
        const x = 8 + Math.round(j * 1.6), y = 51 - x;
        disk(x, y, i < 4 ? 2 : 1, i < 3 ? "Y" : "o");
        if (i === 0) shine(x, y, 3);
      }
    }
    if (k > 27 && k < 37) shine(48, 4, 2, "Y");
    return canvas;
  };
})();
return firearrow_16bit;
},
function(){
const melonpan_16bit = (() => {
  // 焼きたてメロンパン　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce"
  };

  const bun = { x: -2, y: 2, rows: [
    "......................KKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKKKKK..................",
    "..............KKKKKKKKKTIIIIIIOKKKKKKKKK...............",
    "............KKKKKKITOTITTIIIITOITOTTKKKKKKK............",
    "..........KKKKKTTTOTIFFFTOTTOTIIIITOTTJKKKKK...........",
    ".........KKKKIITOOTFFFFFFTOOTFFFFIITOOTITTKKKK.........",
    "........KKKIIITOTTOTFFFFTOTWWTFFFFTOTTOTIITKKKK........",
    ".......KKKIIFTOTFFTOTFFTOTFWWOTFFFOTFITOTIITOKKK.......",
    "......KKKOTFTOTFFFFOTFTOTFFFFTOTFTOTFFITOTITJOKKK......",
    ".....KKKITOTOTFFFFFTOTOTFFFFFFTOTOTFFFFFTOTOTTTKKK.....",
    "....KKKIITOTOTFWWWFTOTOTFFFFFFTOTOTFFFFFIOTOTITTKKK....",
    "...KKKIITTFTOTFWWWTOTFTOTFFFFTOTFTOTFFFFTOTITOITTKKK...",
    "...KKITOTFFFTOTFFTOTFFFTOTFFTOTFFFTOTFFTOTIIITOTTTKK...",
    "..KKKTOTFFFFFTOTTOTFFFFFTOTTOTFFFFFTOTTOTFIIIITOOOKKK..",
    "..KKJOTFFFFFFFTOOTFFFFFFFTOOTFFFFFFFTOOTFFIIIIITJJOKK..",
    "..KKOOTFFFFFFFTOOTFFFFWWFTOOTFFFFFFFTOOTFFIIIIITOJOKK..",
    ".KKKTTOTFFFFFTOTTOTFFFWWTOTTOTFFFFFTOTTOTIIIIITOTOJKKK.",
    ".KKOIITOTFFFTOTFFTOTFFFTOTFFTOTFWWTOTFFTOTIIITOTITOJKK.",
    ".KKTIIITOTFTOTFFFFTOTFTOTFFFFTOTWWOTFFFFTOTITOTIITTOKK.",
    "KKKTIIIITOTWWFFFFFFTOTOTFFFFFFTOTOTFFFFFITOTOTIIITTTKKK",
    "KKOTTIIIITOWWFFFFFFFTOTFFFFFFFFTOTFFFFIIIITOTIIITTTTOKK",
    "KKOTTIIITOTOTFFFFFFTOTOTFFFFFFTOTOTFFIIIITOTOTIITTTTOKK",
    "KKOOTIITOTITOTFFFFTOTFTOTFFFFTOTFTOTIIIITOTITOTITTTOOKK",
    "KKOOOTITOIIITOTIFTOTFFFTOTFFTOTFFITOTIITOTIIITTTTOJOOKK",
    "KKOOJOOOTIIIIIOTTOTIIFFFTOTTOTIIIIITOTTOTIIIITJOOJOOOKK",
    "KKJOOJJOIIIIIIITOTIIIIIIITOOTIIIIIIITOTIIIIIITOJJOOOJKK",
    "KKHOOOOJOIIIIITOTTOIIIIITOTTOTIIIIITTTOTIIIITOJOOJOOHKK",
    "KKHOOOTTJOIIITOTIITOTIITOTIITOTIIIOTIITOTIIIIJOTOOOOHKK",
    "KKKJOOOTTOJITOTIIIITOTTOTIFFFTOTIOTIIIITOTIIITTTOOOJKKK",
    ".KKHOOOOTTTOJTIIIIIIITOIIIFFFIITTIIIIIIITJOTTTTOOOOHKK.",
    ".KKHJOOOOTOJOJOIIIIITOTOIIIIIITTOTIIIITOJOJOTTOOOOJHKK.",
    ".KKKHJOOOOJTTTOJOTTOTIIIOTIITOTIITOOTTJOTTTOOOOOOJHKKK.",
    "..KKHHJOOOOOTTTTOJJTTTTIITOOTITTTTTOJOTTTTTOOOOOJHHKK..",
    "..KKKHHJOOOOOTTTOJJOTTTTTOJJOTTTTTTJJOTTTTOOOOOJHHKKK..",
    "...KKKHHJOOOOOOOOTTOJTTTOOTTOJTTTOOTTOJOOOOOOOJHHKKK...",
    "....KKKHHJJOOOOOOOOTTJOJOTTTTTJOJOTTOOOOOOOOJJHHKKK....",
    ".....KKKHHHJJOOOOOOOOOOOOTTTTOJOOOOOOOOOOOJJHHHKKK.....",
    "......KKKHHHHJJOOOOOOOOOOOOOOOOOOOOOOOOOJJHHHHKKK......",
    ".......KKKKHHHHJJJOOOOOOOOOOOOOOOOOOOJJJHHHHKKKK.......",
    "........KKKKKHHHHHJJJJJOOOOOOOOOJJJJJHHHHHKKKKK........",
    "..........KKKKKHHHHHHHHJJJJJJJJJHHHHHHHHKKKKK..........",
    "............KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK............",
    "..............KKKKKKKKKHHHHHHHHHKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKKKK......................"
  ] };

  const bitten = { x: -2, y: 2, rows: [
    "......................KKKKKKKKKK.......................",
    ".................KKKKKKKKKKKKKKKKK.....................",
    "..............KKKKKKKKKTIIIIIIYKKKK....................",
    "............KKKKKKITOTITTIIIITYYYKK....................",
    "..........KKKKKTTTOTIFFFTOTTOTYYGKK....................",
    ".........KKKKIITOOTFFFFFFTOOTFYGYKKK...................",
    "........KKKIIITOTTOTFFFFTOTWWTGYYYKK...................",
    ".......KKKIIFTOTFFTOTFFTOTFWWOYYYYKKK..................",
    "......KKKOTFTOTFFFFOTFTOTFFFFTYYYGYKKKK................",
    ".....KKKITOTOTFFFFFTOTOTFFFFFFTYGYYYKKKK...............",
    "....KKKIITOTOTFWWWFTOTOTFFFFFFTOYYYYGYKKK..............",
    "...KKKIITTFTOTFWWWTOTFTOTFFFFTOTYYYGYYYKKK.............",
    "...KKITOTFFFTOTFFTOTFFFTOTFFTOTFFFGYYYYGKK.............",
    "..KKKTOTFFFFFTOTTOTFFFFFTOTTOTFFFFFYYYGYKK.............",
    "..KKJOTFFFFFFFTOOTFFFFFFFTOOTFFFFFFFYGYYKKK............",
    "..KKOOTFFFFFFFTOOTFFFFWWFTOOTFFFFFFFTYYYYKKKKK.........",
    ".KKKTTOTFFFFFTOTTOTFFFWWTOTTOTFFFFFTOYYYGYKKKKK........",
    ".KKOIITOTFFFTOTFFTOTFFFTOTFFTOTFWWTOTFYGYYYYGKKK.......",
    ".KKTIIITOTFTOTFFFFTOTFTOTFFFFTOTWWOTFFFYYYYGYYKKK......",
    "KKKTIIIITOTWWFFFFFFTOTOTFFFFFFTOTOTFFFFFYYGYYYYKK......",
    "KKOTTIIIITOWWFFFFFFFTOTFFFFFFFFTOTFFFFIIIIYYYYGKKK.....",
    "KKOTTIIITOTOTFFFFFFTOTOTFFFFFFTOTOTFFIIIITOYYGYYKKKK...",
    "KKOOTIITOTITOTFFFFTOTFTOTFFFFTOTFTOTIIIITOTIGYYYYKKKKK.",
    "KKOOOTITOIIITOTIFTOTFFFTOTFFTOTFFITOTIITOTIIIYYYGYYKKKK",
    "KKOOJOOOTIIIIIOTTOTIIFFFTOTTOTIIIIITOTTOTIIIIYYGYYYYGKK",
    "KKJOOJJOIIIIIIITOTIIIIIIITOOTIIIIIIITOTIIIIIITOYYYYGYKK",
    "KKHOOOOJOIIIIITOTTOIIIIITOTTOTIIIIITTTOTIIIITOJOYYGYYKK",
    "KKHOOOTTJOIIITOTIITOTIITOTIITOTIIIOTIITOTIIIIJOTOOOOHKK",
    "KKKJOOOTTOJITOTIIIITOTTOTIFFFTOTIOTIIIITOTIIITTTOOOJKKK",
    ".KKHOOOOTTTOJTIIIIIIITOIIIFFFIITTIIIIIIITJOTTTTOOOOHKK.",
    ".KKHJOOOOTOJOJOIIIIITOTOIIIIIITTOTIIIITOJOJOTTOOOOJHKK.",
    ".KKKHJOOOOJTTTOJOTTOTIIIOTIITOTIITOOTTJOTTTOOOOOOJHKKK.",
    "..KKHHJOOOOOTTTTOJJTTTTIITOOTITTTTTOJOTTTTTOOOOOJHHKK..",
    "..KKKHHJOOOOOTTTOJJOTTTTTOJJOTTTTTTJJOTTTTOOOOOJHHKKK..",
    "...KKKHHJOOOOOOOOTTOJTTTOOTTOJTTTOOTTOJOOOOOOOJHHKKK...",
    "....KKKHHJJOOOOOOOOTTJOJOTTTTTJOJOTTOOOOOOOOJJHHKKK....",
    ".....KKKHHHJJOOOOOOOOOOOOTTTTOJOOOOOOOOOOOJJHHHKKK.....",
    "......KKKHHHHJJOOOOOOOOOOOOOOOOOOOOOOOOOJJHHHHKKK......",
    ".......KKKKHHHHJJJOOOOOOOOOOOOOOOOOOOJJJHHHHKKKK.......",
    "........KKKKKHHHHHJJJJJOOOOOOOOOJJJJJHHHHHKKKKK........",
    "..........KKKKKHHHHHHHHJJJJJJJJJHHHHHHHHKKKKK..........",
    "............KKKKKKHHHHHHHHHHHHHHHHHHHKKKKKK............",
    "..............KKKKKKKKKHHHHHHHHHKKKKKKKKK..............",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKKKK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const k = (t + 6) % 60;
    paint(k > 16 && k < 54 ? bitten : bun);
    if (k > 16 && k < 35) {
      const age = k - 17;
      for (let i = 0; i < 4; i++) {
        const x = 33 + i * 4 + Math.round(age * .42);
        const y = 11 + i * 3 + Math.round(age * age * .09 - .7 * age);
        disk(x, y, i % 2 ? 2 : 1, "T");
        dot(x, y - 1, "I");
      }
    }
    return canvas;
  };
})();
return melonpan_16bit;
},
function(){
const snowplow_16bit = (() => {
  // 除雪車　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    Q: "#0b5263", a: "#202e63", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };

  const machine = { x: -1, y: -2, rows: [
    "...............KKKKKKK...................................",
    "..............KKKKKKKKK..................................",
    ".............KKKOOOOOKKK.................................",
    "............KKKOYYYYYOKKK................................",
    "...........KKKOGGGGGGOOKKK.........KKKKK.................",
    "...........KKHOGGGGGGOOHKK........KKKKKKKKKKK............",
    ".....KKKKKKKKOOOOOOOOOOOKKKKKKKK..KKDDDKKKKKKKKK.........",
    "....KKKKKKKKDDDDDDDDDDDDDKKKKKKKKKKKDBBDDDDDKKKKK........",
    "...KKKEEEEEEDDDDDDDDDDDDDEEEEEEKKKKDDBSSSBDDDDDKKK.......",
    "..KKKETTTTTTTTTTTTTTTTTTTTTTTTTEKKKDBBSSSSSBBDDDKK.......",
    "..KKMERRRRRRRRRRRRRRRRRRRRRRRREEMKDDBBBBSSSSSBBDKKK......",
    "..KKKMEEEEEEEEEEEEEEEEEEEEEEEEEMKKDDDDBBBBSSSSSDDKK......",
    "...KKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKKKDDDDDDBBSSSDDKKK.....",
    "....KKMRRRRKKKKKKKKKKKKKKKRRREMKKKKKKKKKDDDBBBBBDDKK.....",
    "....KKMRRRnnnnnnndQQnnnnnnnRREMKK..KKKKKKDDDBBBBDDKKK....",
    "....KKMRRKnnnnnnddQQnnnnnndKREMKK......KKDDDBBBBDDDKK....",
    "....KKMRRKnnnnnnddQQnnnnnddKREMKK......KKKDDDBBBDDDKK....",
    "....KKMRRKnnnnndddQQnnnndWdKREMKK.......KKDDDBBBBDDKK....",
    "....KKMRRKnnnnddddQQnnnnWddKREMKK......KKKDDBBBBBDDKK....",
    "....KKMRRKnnnnddddQQnnnWdddKREMKK.....KKKDBBBBBBBDDKK....",
    "....KKMRRKnnndddddQQnnWddddKREMKK....KKKDBBBBBBBDDDKK....",
    "....KKMRRKnnddddddQQnWdddddKREMKK...KKKDBBBBBBBBDDKKK....",
    "....KKMRRKnnddddddQQdddddddKREMKKKKKKKDDBBBBBBBDDDKKK....",
    "...KKKMRRKndddddddQQdddddddKREMKKKKKKDDBBBBBBBDDDDKKKK...",
    "..KKKRMRRKddddddddQQdddddddKREMRRRKKDbbbbbbbbbbbbbbbKKK..",
    ".KKKRPMRRKddddddddQQdddddddKREMPPRRKbcccccdddddccccbbKKK.",
    "KKKRPPMRRRQQQQQQQQQQQQQQQQQRREMPPPRbccccddQQQQQddcccbbKKK",
    "KKMPPPMRRRRKKKKKKKKKKKKKKKRRREMPPPacccddQQQQQQQQQddccbaKK",
    "KKMPPPMRRRRRRRRRRRRRRRRRRRRRREMPPPaccdQQQQQQQQQQQQQdcbaKK",
    "KKMPPPMRRRHHHHHHRRRRRRRRRRRRREMPPPacdQQQQQQQQQQQQQQQdbaKK",
    "KKMPPPMERRHHHHHHRRRRRRRRRRRREEMPPPacdQQQQQQQQQQQQQQQdbaKK",
    "KKMPPPPMEEBBBBBDEEEEEEEEEEEEEMPPPDadQQQQQQQQQQQQQQQQQdaKK",
    "KKMPPPPPBBBBBBBBBDMMMMMMMMMDDDDDPDadQQQQQQQQQQQQQQQQQdaKK",
    "KKMCCCCBBBBBBBBBBBDCCCCCCDBBBBBDDDdQQQQQQQQQQQQQQQQQQQdKK",
    "KKMCCCBBBBBBBBBBBBBDCCCCBBBBBBBBBDdQQQQQQQQQQQQQQQQQQQdKK",
    "KKMCCCBBBBBBAAABBBBDDCCBBBBBSSSBBBdQQQQQQQQQQQQQQQQQQQdKK",
    "KKKMRPBBBBBAAAAABBBDDPPBBBBSSSSSBBdQQQQQQQQQQQQQQQQQQQdKK",
    ".KKKMBBBBBAAAHAAABBBDRBBBBSSSHSSSBdQQQQQQQQQQQQQQQQQQQdKK",
    "..KKKKBBBAAAHHHAAABDDKBBBSSSHHHSSSadQQQQQQQQQQQQQQQQQdaKK",
    "...KKKBBBAAHHHHHAABDDKBBBSSHHHHHSSadQQQQQQQQQQQQQQQQQdaKK",
    "...KKKBBBAAAHHHAAABDDKKBBSSSHHHSSSacdQQQQQQQQQQQQQQQdbaKK",
    "...KKKDBBBAAAHAAABDDDKKBBBSSSHSSSBacdQQQQQQQQQQQQQQQdbaKK",
    "....KKKDBBBAAAAABDDDKKKKBBBSSSSSBDaccdQQQQQQQQQQQQQdcbaKK",
    "....KKKKDDBBAAADDDDKKKKKKDBBSSSDDDacccddQQQQQQQQQddccbaKK",
    "....KKKKKDDDDDDDDDKKKKKKKKKDDDDDKKabccccddQQQQQddcccbbaKK",
    ".....KKKKKKDDDDDKKKKKKKKKKKKKKKKKKKabcccccdddddccccbbaKKK",
    "......KKKKKKKKKKKKKKK..KKKKKKKKKKKKKabbbbbbbbbbbbbbbaKKK.",
    ".......KKKKKKKKKKKKK....KKKKKKKKKKKKKaaaaaaaaaaaaaaaKKK..",
    "........KKKKKKKKKKK........KKKKK...KKKKKKKKKKKKKKKKKKK...",
    "...........KKKKK....................KKKKKKKKKKKKKKKKK...."
  ] };

  const rotor = { x: 34, y: 24, rows: [
    "..........KK.......",
    ".........KbbKK.....",
    "...K.....KbbbbKK...",
    "..KbK....KbbbbnnK..",
    "..KnnK...KbbnnnnK..",
    ".KbnnnK.KbbnnnnK...",
    ".KbbnnbKGGGnnKK....",
    "KbbbnnnYYYGGK......",
    "KbbbbnHYYYGGHK.....",
    ".KKKKbHYYYGGHbKKKK.",
    ".....KHHGGGHHbbbbbK",
    "......KHHHHHbnnbbbK",
    ".....KbbHHHKbnnnbK.",
    "....KbbnnbK.KbnnbK.",
    "...KbnnnnK...KnnnK.",
    "..KbnnnnbK....KnnK.",
    "...KnnbbbK.....KK..",
    "....KKKbbK.........",
    ".......KK.........."
  ] };

  const snow = { x: 13, y: 39, rows: [
    ".................................AAAAA......",
    "..........................AAAAAAAWWWWWAAA...",
    ".....................AAAAAnnnnWWWWWWWWWWWA..",
    "......AAAAAAA......AAnnnnnnnnWWWWWWWWWWWWWA.",
    "..AAAAWWWWWWWAAAAAAnnnnnnnnnWWWWWWWWWWWWWWWA",
    ".AWWWWWWWWWWWWWWWdddddnnnnnnnWWWWWWWWWWWWWnA",
    "AWWWWWWWWWWWWWWWWWddddddnnnnnnWWWWWWWWWWWnA.",
    ".AWWWWWWWWWWWWWWWdddddnnnnnnnnnnnWWWWWnnAA..",
    "..AAAAWWWWWWWAAAAAAAAAAAAAnnnnnnnnnAAAAA....",
    "......AAAAAAA.............AAAAAAAAA........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 48;
    const phase = t * Math.PI / 24;
    paint(machine);
    tilt(rotor, 43, 33, 3 * phase);
    paint(snow, Math.round(2 * Math.cos(phase * 4)));
    const x = 17 + Math.round(4 * Math.sin(phase * 4));
    span(x - 1, 2, 3, "Y");
    if (t % 12 < 3) shine(17, 1, 2);
    for (let i = 0; i < 7; i++) {
      const age = (t + 3 * i) % 16;
      const u = 34 - age * 2;
      const v = 6 - Math.round(9 * Math.sin(Math.PI * age / 16)) + i % 3;
      disk(u, v, i % 2 ? 1 : 2, "n");
      dot(u, v - 1, "W");
    }
    return canvas;
  };
})();
return snowplow_16bit;
},
function(){
const anemone_16bit = (() => {
  // 波間のイソギンチャク　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    O: "#ca7026", Y: "#fff28a", Q: "#0b5263", m: "#981859",
    r: "#de4180", p: "#ff90b5", u: "#ffcedc", o: "#ff6b22"
  };

  const rock = { x: -2, y: 12, rows: [
    ".....................KKKKKKKKKKK......................",
    "................KKKKKKKKKKKKKKKKKKKKK.................",
    ".............KKKKKKKKKMMMMMMMMMKKKKKKKKK..............",
    "...........KKKKKKMMMMMMMMMMMMMMMMMMMKKKKKK............",
    "..........KKKKMMMMMMMMMMMMMMMMMMMMMMMMMKKKKK..........",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.........",
    "........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK.........",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK........",
    ".......KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK........",
    ".......KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK........",
    ".......KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK........",
    ".......KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK........",
    "........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK.........",
    ".........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..........",
    "..........KKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK...........",
    "...........KKKMMEMMMMMMMMMMMMMMMMMMMMMMKKK............",
    "............KKMMMEERRRMMMMMMMMMEEEEMMMKKK.............",
    "............KKKMMEEERRRRRRRRRREEEEMMMMKK..............",
    ".............KKMMEEERRPPRRRRREEEEEMMMKKKKK............",
    ".............KKMMMERRRPPRRRRREEEEEMMMDDKKKKK..........",
    "..........KKKKKMMMERRPPPRRRREEEEEEEMMDDDDKKKK.........",
    ".......KKKKKKKKMMMERRPPRRRRRREEEEEEMMMDDDDDKKKK.......",
    "......KKKKKDDDDMMERRRPPRRRRRREEEEEEMMMDDDDDDKKKKK.....",
    ".....KKKDDDBBSMMMERRRPPRRRRRRREEEEEEMMBBDDDDDDKKKK....",
    ".....KKDDSSSSSMMERRRPPPRRRRRRRREEEEEMMMAAAAAADDDKKK...",
    "....KKKDSSSSSSMMERRRPPRRRRRRRRREEEEEMMMAAAAAAADDDKK...",
    "...KKKDDSSCCCCMEEEEEPPRRRRRRRRRREEEEEMMAAAAAAAABDKKK..",
    "..KKKDDSSSCCCCMEEEEEEEEEERRRRRRREEEEEMMMAAAAAAABDDKK..",
    "..KKDDSSSSSSSSQQQMMEEEEEEEEEEERRREEMMMMMAAAAAAAABDKKK.",
    ".KKKDBSSSSSSQQQQQSSSSMMMMEEEEEEMMMMMMBBAAAAAAAAAADDKK.",
    "KKKDBSSSSSQQQQQSSSSSSBBBBMMMMMMBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDDDBBBQQQQQSSSSBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDBQQQBBBBBBBBBBBBBBDDDDDDDBBBBBBBBBBBBBBBBDDDDKK",
    ".KKKKDDDBBBBBBBBBBBBBBDDDDDDDDDDDDDBBBBBBBBBDDDDDDDKKK",
    "..KKKKDDDDBBBBBBBBBBDDDDDDDDDDDDDDDDDBBBDDDDDDDDDKKKK.",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK..",
    ".....KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const arm = { x: -4, y: -5, rows: [
    "....KKK....",
    "...KpppK...",
    "..KuuuppK..",
    ".KuuuuuppK.",
    "KmpuuupppmK",
    "KmpppppppmK",
    "KmmpppppmmK",
    ".KmmpppmmK.",
    "..KmmmmmmK.",
    "...KmmmrmK.",
    "....KprrmK.",
    "....KprrmmK",
    "....KprrrmK",
    "....KrprrmK",
    ".....KprrmK",
    ".....KrrrmK",
    "....KrrrrmK",
    "....KrrrrmK",
    "....KrrrmmK",
    "....KrrrmK.",
    "...KrrrrmK.",
    "...KrrrrmK.",
    "...KrrrmmK.",
    "...KrrrmK..",
    "...KmmmmK..",
    "....KKKK..."
  ] };

  const fish = { x: 23, y: 4, rows: [
    "............KKKKKKK.........",
    "..K......KKKOOOOOOOKKK......",
    ".KMK...KKOoWWWoooooKKOKK....",
    ".KMMK.KOooKWWWKooooKWWOOK...",
    ".KMMMKooooKWWWKYYYoKWWoOOK..",
    ".KMRMOooooKWWWKYYYoKWWoKKOK.",
    ".KMRRoooooKWWWKooooKWWKWWKK.",
    ".KMRHoooooKWWWKooooKWWKWWKHK",
    "KMRRHoooooKWWWKooooKWWKHHKHK",
    "KMRRHOooooKWWWKooooKWWoKKOHK",
    "KMRRMHooooKWWWKooooKWWoOOHK.",
    "KMMMMHHOooKWWWKooooKWWOOHHK.",
    "KMMKKKHHHOKWWWKooooKWWHHHK..",
    ".KK...KHHHKWWWKOOOOKKHHHK...",
    ".......KKHHKKKHHHHHHHHKK....",
    ".........KKKKHHHHHKKKK......",
    ".............KKKKK.........."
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
    const hide = (1 - Math.cos(a)) / 2;
    function tendril(x, y, i) {
      bend(arm, (j, v) => x + (17 - v) * .32 * Math.sin(2 * a + i * .65 + v * .07), y);
    }
    paint(rock);
    for (let i = 0; i < 5; i++) tendril(8 + 6 * i, 5 + i % 2 * 3, i);
    paint(fish, -Math.round(14 * hide), Math.round(8 * hide));
    for (let i = 0; i < 6; i++) tendril(6 + 6 * i, 15 + Math.round(4 * Math.sin(i)), i + 2);
    return canvas;
  };
})();
return anemone_16bit;
},
function(){
const peppermill_16bit = (() => {
  // こしょう挽き　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", Y: "#fff28a",
    I: "#ffdf9e"
  };

  const mill = { x: 6, y: -2, rows: [
    ".............KKKKK.............",
    "............KKKKKKK............",
    "...........KKKBBBKKK...........",
    "..........KKKBCCCBKKK..........",
    "..........KKDAAAABDKK..........",
    "........KKKKDAAAABDKKKK........",
    "......KKKKKKDBAABBDKKKKKK......",
    ".....KKKKOOOODBBBDOOJJKKKK.....",
    "....KKKOOOOOOODDDOOOOOJJKKK....",
    "...KKKOOTTTTTTTTTOOOOOOJJKKK...",
    "..KKKOOTTTIIITTTTTOOOOOOJJKKK..",
    ".KKKOOTTIIIIIIITTTTOOOOOOJJKKK.",
    ".KKJOOTIIIIIIIIITTTOOOOOOJJJKK.",
    ".KKOOOTTIIIIIIITTTTOOOOOOOJJKK.",
    "KKKOOOOTTTIIITTTTTOOOOOOOOJJKKK",
    "KKHOOOOOTTTTTTTTTOOOOOOOOOJJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOJJJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOJJJHKK",
    "KKKJJOOOOOOOOOOOOOOOOOOOJJJJKKK",
    ".KKHJJOOOOOOOOOOOOOOOOOJJJJHKK.",
    ".KKHHJJOOOOOOOOOOOOOOOJJJJHHKK.",
    ".KKKHHJJJOOOOOOOOOOOJJJJJHHKKK.",
    "..KKKHHJJJJJJJJJJJJJJJJJHHKKK..",
    "...KKKHOOOOOOOOOOOOOOOOOHKKK...",
    "...KKHYYYYYYYYYYYYYYYYYYYHKK...",
    "...KKHHOOOOOOOOOOOOOOOOOHHKK...",
    "...KKKHHHHHHHHHHHHHHHHHHHKKK...",
    "....KKKKKHHJJOOOOOJJJHHKKKK....",
    ".....KKKKHHJOOOOOOJJJHKKKK.....",
    ".......KKHHJOOTTOOJJHHKK.......",
    "......KKKHHHHHHHHHHHHHKKK......",
    "......KKHHHHHHHHHHHHHHHKK......",
    ".....KKKHHJTTTTTTTOJHHHKKK.....",
    ".....KKHHHJOTTTOOOOJJHHHKKK....",
    "....KKKHHJJOTTOOOOOOJJHHHKKK...",
    "...KKKHHHJOTTTOOOOOOJJHHHHKK...",
    "...KKHHHJJOTTOOOOOOOJJJHHHKKK..",
    "..KKKHHHJOTTTOOOOOOOJJJJHHHKK..",
    "..KKHHHJOOTTOOOOOOOOOJJJJHHKK..",
    "..KKHHHJOOTTOOOOOOOOOJJJJHHKKK.",
    "..KKHHJOOOOOOOOOOOOOOOJJJJHHKK.",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJHKK.",
    "KKKJTTTTTTTTTTTTTTTTTTTTTTTJKKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHKKKK",
    "..KKKKHHHHHHHHHHHHHHHHHHHKKKKK.",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const handle = { x: 37, y: -4, rows: [
    "....KKK....",
    "...KOOOK...",
    "..KOOOOOK..",
    ".KOIIOOOOK.",
    "KHOIIOOOOHK",
    "KHOOOOOOOHK",
    "KHHOOOOOHHK",
    ".KHHOOOHHK.",
    "..KHHHHHK..",
    "...KHHHK...",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 14, 1, 1);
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
    const t = frame % 48;
    const a = t * Math.PI / 24;
    paint(mill);
    const dx = Math.round(20 * Math.cos(a)), dy = Math.round(2 * Math.sin(a));
    for (let i = 0; i <= 21; i++) {
      const x = 21 + Math.round(i * dx / 21);
      const y = 3 + Math.round(i * dy / 21);
      disk(x, y, 2, "D");
    }
    for (let i = 0; i <= 21; i++) {
      const x = 21 + Math.round(i * dx / 21);
      const y = 2 + Math.round(i * dy / 21);
      span(x - 1, y, 3, "C");
      span(x - 1, y + 1, 3, "S");
    }
    paint(handle, dx - 21, dy);
    for (let i = 0; i < 5; i++) {
      const age = (t + i * 5) % 12;
      if (age < 7) disk(14 + 3 * i + age % 3, 47 + age, 1, i % 2 ? "j" : "K");
    }
    return canvas;
  };
})();
return peppermill_16bit;
},
function(){
const revive_16bit = (() => {
  // 復活の翼　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", J: "#aa5128",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const halo = { x: 12, y: 2, rows: [
    ".........KKKKKKKKK.........",
    ".....KKKKYYYYYYYYYKKKK.....",
    "...KKYFFFFFFFGGGGGGYYYKK...",
    "..KYGGFFFFFFFJJJJJJGGGGYK..",
    ".KYGJJJJJJJJJJJJJJJJJJJGYK.",
    "KGGYJJJJKKKKKKKKKKKJJJJYGGK",
    "KJGGKYYYKKKKKKKKKKKYYYKGGJK",
    ".KJGGGGGKYYYYYYYYYKGGGGGJK.",
    "..KJJGGGGGGGGGGGGGGGGGJJK..",
    "...KKJJJJGGGGGGGGGJJJJKK...",
    ".....KKKKJJJJJJJJJKKKK.....",
    ".........KKKKKKKKK........."
  ] };

  const feather = { x: -1, y: 7, rows: [
    "..K....................",
    ".KBK...................",
    ".KBBK..................",
    ".KBBBK.................",
    ".KABBBKK...............",
    ".KAABBBBK..............",
    ".KAACBBBBK.............",
    "KBAACCBBBBK............",
    "KBBACCCCBBBK...........",
    "KBBACWCCCABBKK.........",
    "KBBACWWCCCAABBKK.......",
    "KBBACWWWCCCCAABBKK.....",
    "KBBACCWWWCCCCAAABBK....",
    ".KBBCCWWWWCCCCAAABBK...",
    ".KBBCCWWWWWWCCCCABBK...",
    "..KBBCCWWWWWWCCCCABK...",
    "...KBBCCWWWWWWCCCABBK..",
    "..KKBBBCCCWWWWWCCCBBK..",
    ".KBBBBBACCCWWWWWCCBBK..",
    ".KBBACCAAACCCWWWWCABK..",
    "..KBBACCCCCCCCCWWCABK..",
    "..KBBACCCCCCCCCCCCCBK..",
    "..KBBBACWWCCCCCCCCCBBK.",
    "..KBBBACWWWWCCCCCCCABK.",
    "...KBBBACWWWWWCCCCCABK.",
    "...KBBBBACCWWWWWCCCABK.",
    "....KBBBBBACCWWWCCCCBK.",
    ".....KKBBBBBACCCCCCCBBK",
    "......KKBBCCCCCCCCCCBBK",
    ".....KBBAAACCCCCCCCCBBK",
    "......KBBAACCCCCCCAABBK",
    ".......KBBBACCAAAAABBK.",
    ".......KBBBBAAAAABBBK..",
    "........KBBBBBABBBBK...",
    ".........KBBBBBBBBK....",
    "..........KKKKKKKK....."
  ] };

  const heartEmblem = { x: 9, y: 15, rows: [
    ".........KKKKK.....KKKKK.........",
    ".....KKKKKKKKKK...KKKKKKKKKK.....",
    "....KKKKKKMMMKKK.KKKMMMKKKKKK....",
    "...KKKMMEEMMMMKKKKKMMEEMMMMKKK...",
    "..KKKMMEEREEEMMKKKMMEEREEEMMKKK..",
    "..KKMMEERPPPEEMMKMMEERRREEEEMKK..",
    ".KKKMMEPPPPPPPEMMMEERRPPPREEMKKK.",
    "KKKMMEPPWWWWPPPEMERRRRPPPRREEMKKK",
    "KKMMEEPPWWWWPPPRERRRRRPPPRREEMMKK",
    "KKMMEEPPWWWWPPPRRRRRRRRRRRREEEMKK",
    "KKMMERRPPPPPPPRRRRRRRRRRRRRREEMKK",
    "KKMMERRRRPPPRRRRRRRRRRRRRRRREEMKK",
    "KKKMERRRRRRRRRRRRRRRRRRRRRRREMKKK",
    ".KKMEERRRRRRRRRRRRRRRRRRRRREEMKK.",
    ".KKMMEERRRRRRRRRRRRRRRRRRREEMMKK.",
    ".KKMMMEEERRRRRRRRRRRRRRRRREEMMKK.",
    ".KKKMMMEEERRRRRRRRRRRRRRREEMMKKK.",
    "..KKKMMMEEERRRRRRRRRRRRREEMMKKK..",
    "...KKKMMMEEERRRRRRRRRRREMMMKKK...",
    "....KKKMMMEEEERRRRRRREEMMMKKK....",
    ".....KKKMMMMEEERREEEEEMMMKKK.....",
    "......KKKMMMMEEEEEEEEMMMKKK......",
    ".......KKKKMMMEEEEEEMMKKKK.......",
    "........KKKKMMMEEEMMMKKKK........",
    "..........KKKMMMEMMMKKK..........",
    "...........KKKMMMMMKKK...........",
    "............KKKMMMKKK............",
    ".............KKKMKKK.............",
    "..............KKKKK..............",
    "...............KKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 6, 1, 1);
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
    const k = (t + 33) % 60;
    const rise = Math.max(0, Math.min(1, (k - 6) / 17, (56 - k) / 11));
    const dy = Math.round(10 * (1 - rise));
    const spread = Math.round(12 * (1 - rise));
    const flap = Math.round(3 * Math.sin(t * Math.PI / 8) * rise);
    if (rise > .08) {
      feather.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const x = feather.x + i + spread;
          const y = feather.y + j + dy + Math.round(flap * (19 - i) / 19);
          if (x < 25) {
            dot(x, y, row[i]);
            dot(50 - x, y, row[i]);
          }
        }
      });
    }
    const gray = {M:"D", E:"B", R:"S", P:"A"};
    const angle = 1.35 * (1 - rise);
    const rows = heartEmblem.rows.map((row, j) => j > (1 - rise) * 28 ? row : row.replace(/[MERP]/g, c => gray[c]));
    tilt({...heartEmblem, rows}, 25, 29, angle, 0, dy);
    if (rise >= .7) tilt(halo, 25, 8, .21 * Math.cos(t * Math.PI / 15), 0, dy);
    if (k > 23 && k < 34) shine(17, 5, 1 + Math.round(2 * Math.sin((k - 24) * Math.PI / 10)));
    return canvas;
  };
})();
return revive_16bit;
},
function(){
const addressbook_16bit = (() => {
  // 連絡先を開く　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", H: "#733828", J: "#aa5128",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    V: "#154336", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff"
  };

  const book = { x: -2, y: 2, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKZZZZZZZZZZZZZZZZZZZZZZZZZZZKKKKK........",
    "......KKKZXXXXXXXXXXXXXXXXXXXXXXXXXXZZQQKKK.......",
    ".....KKKZXXXQQXXXXXXXXXXXXXXXXXXXXXXXZZXQKKK......",
    "....KKKZXXXXQQXXXXXXXXXXXXXXXXXXXXXXXXZZQQKKK.....",
    "..KKKKQXXXXXQQXXXXXXXXXXXXXXXXXXXXXXXXXZQQQKKK....",
    ".KKKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQCCVKKKK..",
    "KKKDBBBBBBDXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQCCVKKKKK.",
    "KKDWWWWCCCCDQQXZZXXXXXXXXXXXXXXXXXXXZZXZQEEEEEMKKK",
    "KKDAAAAAAABDQQXZZXXXXXXXXXXXXXXXXXXXZZXZQPPPPPPMKK",
    "KKDBAAAAABBDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQRRRRREMKK",
    "KKDDBBBBBBDDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQRRRRREMKK",
    "KKKDDDDDDDDXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQRRRRREMKK",
    ".KKKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQRRRRREMKK",
    "..KKKKQXXXXXQQXZZZZZZZZZQQQQQQQQQQQZZZXZQRRRREEMKK",
    "....KKQXXXXXQQXZZZZZZZZZQQQQQQQQQQQZZZXZQEEEEEMMKK",
    "....KKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQMMMMMMKKK",
    "..KKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQCCVKKKKK.",
    ".KKKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQOOOOOHKKK",
    "KKKDBBBBBBDXQQXZZZZQQQQQQQQQQQQQQQQZZZXZQYYYYYYHKK",
    "KKDWWWWCCCCDQQXZZZZQQQQQQQQQQQQQQQQZZZXZQGGGGGOHKK",
    "KKDAAAAAAABDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQGGGGGOHKK",
    "KKDBAAAAABBDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQGGGGGOHKK",
    "KKDDBBBBBBDDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQGGGGGOHKK",
    "KKKDDDDDDDDXQQXZZZZQQQQQQQQQQQQQQQQZZZXZQGGGGOOHKK",
    ".KKKKKQXXXXXQQXZZZZQQQQQQQQQQQQQQQQZZZXZQOOOOOHHKK",
    "..KKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQHHHHHHKKK",
    "....KKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQCCVKKKKK.",
    "....KKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQbbbbbaKKK",
    "..KKKKQXXXXXQQXZZZZQQQQQQQQQQQQQZZZZZZXZQddddddaKK",
    ".KKKKKQXXXXXQQXZZZZQQQQQQQQQQQQQZZZZZZXZQcccccbaKK",
    "KKKDBBBBBBDXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQcccccbaKK",
    "KKDWWWWCCCCDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQcccccbaKK",
    "KKDAAAAAAABDQQXZZXXXXXXXXXXXXXXXXXXZZZXZQcccccbaKK",
    "KKDBAAAAABBDQQXZZXXXXXXXXXXXXXXXXXXZZZXZQccccbbaKK",
    "KKDDBBBBBBDDQQXZZZZZZZZZZZZZZZZZZZZZZZXZQbbbbbaaKK",
    "KKKDDDDDDDDXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQaaaaaaKKK",
    ".KKKKKQXXXXXQQXZZZZZZZZZZZZZZZZZZZZZZZXZQCCVKKKKK.",
    "..KKKKQZXXXXQQXXXXXXXXXXXXXXXXXXXXXXXXZZQCCVKKKK..",
    "....KKVQZXXXQQXXXXXXXXXXXXXXXXXXXXXXXZZQCCCVKK....",
    "....KKVZQZXXQQXXXXXXXXXXXXXXXXXXXXXXZZQCCCCVKK....",
    "....KKVZZQZZZZZZZZZZZZZZZZZZZZZZZZZZZQCCCCCVKK....",
    "....KKVZZZQQQQQQQQQQQQQQQQQQQQQQQQQQQCCCCCCVKK....",
    "....KKVZZZCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCVKK....",
    "....KKVQZZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACVKK....",
    "....KKKVQZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVKKK....",
    ".....KKKVQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQVKKK.....",
    "......KKKVQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQVKKK......",
    ".......KKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVKKK.......",
    "........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........."
  ] };

  const card = { x: 11, y: 14, rows: [
    "....KKKKKKKKKKKKKKKKKKKKK....",
    "...KOOOOOOOOOOOOOOOOOOOOOK...",
    "..KOFFFFFFFFFYYYYYYYYYYYYOK..",
    ".KOGGGGGGGGGWWWCGGGGGGGGGOOK.",
    "KHGGGGGGGGWWWWWWWCGGGGGGGGOHK",
    "KHGGGGGGGWWWWWWWWWCGGGGGGGOHK",
    "KHGGGGGGGWWWWWWWWWCCGGGGGGOHK",
    "KHGGGGGGWWWWWWWWWWWCGGGGGGOHK",
    "KHGGGGGGWWWWWWWWWWWCCGGGGGOHK",
    "KHGGGGGGWWWWWWWWWWWCCGGGGGOHK",
    "KHGGGGGGCWWWWWWWWWCCCGGGGGOHK",
    "KHGGGGGGJWWWWWWWWWCCJGGGGGOHK",
    "KHGGGGGGGCWWWWWWWCCCGGGGGGOHK",
    "KHGGGGGGGJCCWWWCCCCJGGGGGGOHK",
    "KHGGGGGGGGOOOOOOOOJGGGGGGGOHK",
    "KHGGGGGGOOOCCCCCCCCOGGGGGGOHK",
    "KHGGGGOOOWWWWWWWWWCCCOGGGGOHK",
    "KHGGGGOCWWWWWWWWWWWCCCCOGGOHK",
    "KHGGGOOCWWWWWWWWWWWWWCCCOGOHK",
    "KHGGGOCWWWWWWWWWWWWWWWCCOGOHK",
    "KHGGOOWWWWWWWWWWWWWWWWCCCOOHK",
    "KHGGOCWWWWWWWWWWWWWWWWCCCOOHK",
    "KHGGGCCCCCCCCCCCCCCCCCCCCGOHK",
    "KHOGGOOOOOOOOOOOOOOOOOOOGOOHK",
    ".KHOGGGGGGGGGGGGGGGGGGGGOOHK.",
    "..KHOOOOOOOOOOOOOOOOOOOOOHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHK...",
    "....KKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const pocket = { x: 11, y: 24, rows: [
    "...........................K.",
    ".K.......................KKQK",
    "KQKK...................KKQQQK",
    "KQQQK.................KQQQZQK",
    "KQZQQK..............KKQQQXXQK",
    "KQZXXQKK..........KKQQQXXXXQK",
    "KQZXXXXQKKKKKKKKKKQQQQXXXXZQK",
    "KQZZXXXXQQQQQQQQQQQQXXXXZZZQK",
    "KQZZZZXXXXQQQQQQQQXXXXXZZZZQK",
    "KQZZZZZXXXXZZZZZZXXXXZZZZZZQK",
    "KQZZZZZZZXXZZZZZZXXZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZCCCZCCCZCCCZCCCZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZZQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZZZQQK",
    "KQZZZZZZZZZZZZZZZZZZZZZZQQQK.",
    "KQQQQQQQQQQQQQQQQQQQQQQQQKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKK...."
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
    const k = (t + 25) % 54;
    const u = Math.max(0, Math.min(1, (k - 4) / 14, (48 - k) / 16));
    paint(book);
    tilt(card, 25, 28, .23 * u, Math.round(u * 12), Math.round(3 - 16 * u));
    paint(pocket);
    return canvas;
  };
})();
return addressbook_16bit;
}
]);
