window.pixelBatch("171-16bit",[
function(){
const violinist_16bit = (() => {
  // バイオリン奏者　12fps・40コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    I: "#ffdf9e", F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const player = { x: -4, y: -2, rows: [
    "..................KKKKKKKKK.......................",
    ".....KKKKKKKK..KKKKKKKKKKKKKK.....................",
    "....KKKKKKKKKKKKKKKHHDDDDDKKKKK...................",
    "...KKKHHHHHDKKKKDDDDDDDDDDDDKKKKK.................",
    "..KKKHHHHHHHDKHDDDDDDDDHHDDDDDKKKKK...............",
    ".KKKHHHHHHHHHHDDDDDDDHHHHHHDDDDDKKKK..............",
    ".KKHHHHHHHHHDDDDDDHHHHHHHHHHHDDDDDKKK.............",
    "KKKHHHHHHHHDDDDDHHHJJHHHHHHHHHDDDDDKK.............",
    "KKHHHHHHHHDDDDDHHHJJJHHDDDDDDDDDDDDKKK............",
    "KKHHHHHHHHDDDDDHHJJJHHDDDDDDDDDDDDDDKK............",
    "KKHHHHHHHDDDDDHJJJJHHHDDDDDDDDDDDDDDKKK...........",
    "KKKHHHHHHDDDDHJJJJHHHDDDDtDDDDDDDDDDDKK...........",
    "KKKHHHHHHDDDHJJJHHHHDDDDtttDDDtDDDDDDKKK..........",
    "KKKDHHHHHDDDHJJHHHDDDDDttttDDDtttDDDDDKK..........",
    "KKKKDHHHDDDHHHHDDDDDDDDtttttDtttttDDDDKKK.........",
    ".KKKKDHHDDHHDDDDDDDDDDttttttttttttttDDDKK.........",
    ".KKKKKDHDDDDDDDDDDDDDtttttttttttttttttDKK.........",
    "..KKKKKDDDDDDDDDDttDttttttttttttttttttKKK.........",
    "...KKKKDDDDDDDDDDttttttttttttttttKKKttKK..........",
    "...KKKKKDDDDDDDDtttKKKKtttttttKKKKKKttKK..........",
    "...KKKKKDDDDDDDDtttKKKKKKKttttKKKKttttKK..........",
    "....KKKKKDDDDDDsttttttKKKKtttttttttttsKK..........",
    "....KKKKKHDDDDDsttttttttttttttttPPPPtKKK..........",
    "....KKKKKKHDDDsstPPPPPPtttttttttPPPPtKK...........",
    ".....KKKKKKDDDHssPPPPPPtttttttttttttKKK...........",
    ".....KKKKKKKDHHsssttttttttHHHHtttttsKK............",
    "......KKKKKKKKHHssstttttttttttttttsKKK............",
    ".......KKKKKKKKKHssstttttttttttttsKKK.............",
    "........KKKKKKKKMMsssttttttttMttsKKKKK............",
    ".........KKKKKKKMMMMssRRRttMMMsKKKKKKKKK..........",
    "........KKKKKKDKMMMMMRRRRRMMMMCKKKKKKKKKKK........",
    ".......KKKKKDDDDMMMMRRRRRRRMMMKKKKKKKKKKKKKK......",
    "......KKKKDDDDDDDMMMRRRRRRRMMMKKKKKKKKKKKKKKKK....",
    "......KKKKDDDDDDDMMMRRRRRRRMMCKKKKKKKKKKKKKKKKKK..",
    "......KKKKDDDDDDDMMMMRRRRRMMMDKKKKKKKKKKKKKKKKKKK.",
    ".....KKKKKDDDDDDDMMMMMRRRMMMMDKKKKKKKKKKKKKKKKKKKK",
    ".....KKKKDDDDDDDDMMDCCCWWWCMMDDKKKKKKKKKKKKKKKKKKK",
    ".....KKKKDDDDDDDDDDDDCCWWWCCDDDKKKKKKKKKKKKKKKKKKK",
    ".....KKKKDDDDDDDDDDDDCCWWWCCDDDDKKKKKKKKKKKKKKKKK.",
    "....KKKKKDDDDDDDDDDDDDCCWCCDDDDDKKKKKKKKKKKKKKKK..",
    "....KKKKKDDDDDDDDDDDDDCCWCCDDDDDDKKKKKKKKKKKKKKK..",
    "....KKKKKDDDDDDDDDDDDDCCCCCDDDDDDKKKKKKKKKKKKKK...",
    "....KKKKDDDDDDDDDDDDDDDCCCDDDDDDDDKKKKKKKKKKKK....",
    "...KKKKKDDDDDDDDDDDDDDDCCCDDDDDDDDKKKKK..KKKK.....",
    "...KKKKKDDDDDDDDDDDDDDDDCDDDDDDDDKKKKKK...........",
    "...KKKKKKKKKKKKKKKDDDDDDCDDDDDDKKKKKKKKK..........",
    "...KKKKKKKKKKKKKKKKKKKDDDDDDDDKKKKKKKKKK..........",
    "...KKKKKKKKKKKKKKKKKKKKKKKDDKKKKKKKKKKKK..........",
    "....KKKKKKKKKKKKKKKKKKKKKKKBBBBKKKKKKKKKK.........",
    ".......KKKKKKKBBBBKKKKKKKKKBBBBBBBKKKKKKK.........",
    "...........KKKBBBBBBBDKKKKKBBBBBBBDKKKKKK.........",
    "...........KKKBBBBBBBDKKKKKBBBBBBBDKKKKKK.........",
    "...........KKKBBBBBBBDKKKKKBBBBBBBDKKKKK..........",
    "...........KKKDBBBBBDDKKKKKDBBBBBDDKKK............",
    "...........KKKKDDDDDDKKKKKKKDDDDDDKKKK............",
    "............KKKKKKKKKKKK.KKKKKKKKKKKK.............",
    ".............KKKKKKKKKK...KKKKKKKKKK..............",
    "..............KKKKKKKK.....KKKKKKKK..............."
  ] };

  const violin = { x: 20, y: 19, rows: [
    "...............................KKK....",
    ".............................KKJJJKK..",
    ".................KKKKK......KJJJJJJJK.",
    "...............KKJJJJJK....KJJJJJJJJJK",
    "........KKKKK.KOOOOOOOJK...KJJJJJJJJJK",
    ".....KKKJJJJJKOOOOOOOOOJKKKKJJJFFJJJJK",
    "....KJOOOOOOOJOOOOOOOOOJJHDDFFFJJJJJK.",
    "...KOOOOOOOOOOOOOOOOOODDtttFDDDJJJHHK.",
    "..KOOOOOOOOOOOOOOODDDDFtttttHHHHHHKK..",
    ".KOOOOOOOOOOOOODDDDFFFtttttttHHKKK....",
    ".KOOOOOOOOOOOHODFFFHHHtttttttHK.......",
    "KHOOOOOOOjjOOFFFOHHHHHtttttttHK.......",
    "KHOOOOOOOjjFFOHOOHHHHHHtttttHHK.......",
    "KHOOOOOOFjjOOOOHHJJJJJHHtttHHK........",
    ".KHOOOOOOjjOOOOOHHHHHHHHHHHHK.........",
    ".KHHOOOOOjjOOOOJJHHHHKKKHHHK..........",
    "..KHHJOOOOOOOJJJHHKKK...KKK...........",
    "...KHHHHJJJJJHHHHK....................",
    "....KHHHHHHHHHHHK.....................",
    ".....KKKHHHHHKKK......................",
    "........KKKKK........................."
  ] };

  const bow = { x: 5, y: 16, rows: [
    ".............................................KK.",
    "............................................KHHK",
    "..........................................KKHHHK",
    ".........................................KHHHIK.",
    "........................................KHHHIK..",
    "......................................KKHHIIK...",
    ".....................................KHHHIKK....",
    "....................................KHHHIK......",
    "..................................KKHHIIK.......",
    ".................................KHHHIKK........",
    "................................KHHHIK..........",
    "..............................KKHHIIK...........",
    ".............................KHHHIKK............",
    "............................KHHHIK..............",
    "..........................KKHHHIK...............",
    ".........................KHHHIIK................",
    "........................KHHHIKK.................",
    "......................KKHHHIK...................",
    ".....................KHHHIIK....................",
    "....................KHHHIKK.....................",
    "...KKKKKKKK.......KKHHHIK.......................",
    "..KDDDDDDDDKKK...KHHHHIK........................",
    ".KDBBBBBBBDtttK.KHHHIIK.........................",
    "KKBBBBBBBBtttttKHHHIKK..........................",
    "KKBBBBBBBtttttttHHIK............................",
    "KKBBBBBBHtttttttHIK.............................",
    "KKBBBBBBHtttttttHK..............................",
    "KKBBBBBBHHtttttHHK..............................",
    "KKDBBBBBBHHtttHHK...............................",
    ".KKDDDDDDDHHHHHK................................",
    "..KKKKKKKKKHHHK.................................",
    "...KKKKKKKKKKK.................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const stroke = Math.sin(t * Math.PI / 10);
    paint(player);
    paint(violin);
    paint(bow, Math.round(5 * stroke), -Math.round(4 * stroke));
    return canvas;
  };
})();
return violinist_16bit;
},
function(){
const sandworm_16bit = (() => {
  // 砂漠の大口虫　12fps・44コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", m: "#981859"
  };

  const body = { x: 1, y: 5, rows: [
    "................KKKKKKKKK............",
    ".............KKKKKKKKKKKKKKK.........",
    "...........KKKKKKJJJJJJJKKKKKK.......",
    ".........KKKKKOOOOOOOOOOOJJKKKKK.....",
    "........KKKKOOTTTTTOOOOOOOOJJKKKK....",
    ".......KKKJTTTTTTTTTTTOOOOOOJJJKKK...",
    "......KKKJTTTTTTTTTTTTTOOOOOOJJJKKK..",
    "......KKHOTTTTTTTTTTTTTOOOOOOOJJHKK..",
    ".....KKKOTTTTTTTTTTTTTTTOOOOOOOJJKKK.",
    ".....KKJOOTTTTTTTTTTTTTOOOOOOOOJJJKK.",
    "....KKKOOOTGGTTTTTTTTTTOOOOOOOOOJJKKK",
    "....KKHOOOOGGTTTTTTTTTOOOOOOOOOOJJHKK",
    "....KKHOOOGGGOTTTTTOOOOOOOOOOOOOJJHKK",
    "....KKHJOOGGOOOOOOOOOOOOOOOOOOOJJJHKK",
    "....KKHJOGGGOOOOOOOOOOOOOOOOOOOJJJHKK",
    "...KKKHJJGGOOOOOOOOOOOOOOOOOOOJJJJHKK",
    "...KKOOHGGGOOOOOOOOOOOOOOOOOOJJJJHKKK",
    "..KKKOTHGGJOOOOOOOOOOOOOOOOOJJJJHHKK.",
    "..KKOOOTGGJJOOOOOOOOOOOOOOOJJJJJHKKK.",
    ".KKKOOOOHHJJJJOOOOOOOOOOOJJJJJJHHKK..",
    ".KKHOOOOOHHHJJJJJJJJJJJJJJJJJHHHKKK..",
    ".KKHJOOOOOOHHHJJJJJJJJJJJJJHHHJHKK...",
    ".KKHJOOOOOOOHHHHHJJJJJJJHHHHHJJHKK...",
    ".KKKHJOOOOOOOOHHHHHHHHHHHHHJJJHKKK...",
    "..KKHJJJOOOOOOOOOOHHHHHOOJJJJJHKK....",
    "..KKKHHJJJOOOOOOOOOOOOOJJJJJHHKKK....",
    "..KKKOHHJJJJJOOOOOOOJJJJJJJHHKKK.....",
    "..KKOOOHHHJJJJJJJJJJJJJJJHHHJKK......",
    ".KKKOOOOHHHHHJJJJJJJJJHHHHHJJKKK.....",
    ".KKHOOOOOOHHHHHHHHHHHHHHHOOJJHKK.....",
    ".KKHJOOOOOOOOOHHHHHHHOOOOOJJJHKK.....",
    ".KKHJOOOOOOOOOOOOOOOOOOOOOJJJHKK.....",
    ".KKKHJOOOOOOOOOOOOOOOOOOOJJJHKKK.....",
    "..KKHJJOOOOOOOOOOOOOOOOOJJJJHKK......",
    ".KKKOHJJJOOOOOOOOOOOOOJJJJJHKKK......",
    ".KKOOHHHJJJJJOOOOOJJJJJJJHHHKK.......",
    "KKKOOOHHHHJJJJJJJJJJJJJHHHHKKK.......",
    "KKHOOOOOHHHHHJJJJJJJHHHHHJHKK........",
    "KKHJOOOOOOHHHHHHHHHHHHHJJJHKK........",
    "KKHJOOOOOOOOOOHHHHHOOOOJJJHKK........",
    "KKKHJOOOOOOOOOOOOOOOOOJJJHKKK........",
    ".KKHHJJOOOOOOOOOOOOOJJJJHHKK.........",
    ".KKKHHJJJJOOOOOOOJJJJJJHHKKK.........",
    "..KKKHHHJJJJJJJJJJJJJHHHKKK..........",
    "...KKKHHHHHJJJJJJJHHHHHKKK...........",
    "....KKKKHHHHHHHHHHHHHKKKK............",
    ".....KKKKKKKHHHHHKKKKKKK.............",
    ".......KKKKKKKKKKKKKKK...............",
    "...........KKKKKKK..................."
  ] };

  const gullet = { x: 10, y: -1, rows: [
    ".................KKKKKKKKK...................",
    ".............KKKKKKKKKKKKKKKKK...............",
    "...........KKKKKKKOOOOOOOKKKKKKKKK...........",
    ".........KKKKKOOTTTTTTTOHHHHHKKKKKKK.........",
    "........KKKKOTTTTTTTHHHHHEEEEEHHHKKKK........",
    ".......KKKOTTTTTTTHHHHEEEIIIIIEEEHHKKK.......",
    "......KKKTTIIIIIIHHHEEIEEIIFIIMEIEEHKKK......",
    ".....KKKTTIIIIIIHHEEIIIMMMIFIMMMIIIEEKKK.....",
    "....KKKTTIIIIIIHHEIIFIIMMMIFIMMMIIFIIEKKK....",
    "...KKKTTIIIIIIHHEEEIIFIIMMIFIKKKIFIIMEEKKK...",
    "...KKTTIIIIIIHHEIEEMIIFIMKKIKKKIFIIMMMIEKKK..",
    "..KKKTTIIIIIHHHEIIMMMMIIKKKIKKKIIKKKMIIIHKK..",
    "..KKTTTIIIIIHHEIIIIMMMKIKKKKKKKIKKKKIIFIEKKK.",
    ".KKKTTTIIIIHHEEIFIIMMKKKKKKKKKKKKKKKIFIIIEKK.",
    ".KKTTTTIIIIHHEIIIFFIMKKKKKKKKKKKKKKIFIIIIEKK.",
    ".KKTTTTTIIIHHEEEMIIIIKKKKKKKKKKKKKIIIIKMMEKK.",
    ".KKTTTTTTIIHHEEEMMMMKKKKKKKKKKKKKKKKKKKMMEKKK",
    "KKKTTTTTTTHHEIIMMMMMKKKKKKKKKKKKKKKKKKKMIIEKK",
    "KKJTTTTTTTHHEIIIIIMKKKKKKKKKKKKKKKKKKIIIIIEKK",
    "KKJTTTTTTTHHEIFFFFIIKKKKKKKmmmmmKKKIIFFFFIEKK",
    "KKJTTTTTTTHHEIIIIIMKKKKKKmmmmmmmmmKKKIIIIIEKK",
    "KKJOTTTTTTHHEIIMMMMKKKKKmmmmmmmmmmmKKKKKIIEKK",
    "KKJOTTTTTTTHHEEEMMMKKKKmmmmmmmmmmmmmKKKKMEKKK",
    "KKKOOTTTTTTHHEEEMMIIIKmmmmmmmmmmmmIIIKKMMEKK.",
    ".KKJOTTTTTTHHEIIIIFIKKmmmmmmmmmmmmmIFIIIIEKK.",
    ".KKJOOTTTTTHHEEIFFIMKKmmmmmmmmmmmmmmIFFIIEKK.",
    ".KKJOOOTTTTTHHEIIIIMMKKImmmmmmmImmmmIIIIEKKK.",
    ".KKKJOOOTTTTHHHEIIMMMKIImmmImmmIImmKKIIIHKK..",
    "..KKJJOOOTTTTHHEIEEMIIFIKmmImmmIFIIKKMIEKKK..",
    "..KKKJOOOOOTTTHHEEEIIIFIKKIFImmmIFIIMEEKKK...",
    "...KKJJOOOOOOTTHHEIIIFIMMKIFIKKKIIFIIEKKK....",
    "...KKKJJOOOOOOOOHHEIIIIMMMIFIKKKIIIIEKKK.....",
    "....KKKJJOOOOOOOOHHHEIIEEIIFIIMEIIEHKKK......",
    ".....KKKJJOOOOOOOOHHHHEEEIIIIIEEEHHKKK.......",
    "......KKKJJJOOOOOOOOHHHHHEEEEEHHHJKKK........",
    ".......KKKKJJJOOOOOOOOOOHHHHHJJJKKKK.........",
    "........KKKKJJJJJJOOOOOOOJJJJJJKKKK..........",
    "..........KKKKKJJJJJJJJJJJJJKKKKK............",
    "...........KKKKKKKKJJJJJKKKKKKKK.............",
    "..............KKKKKKKKKKKKKKK................",
    "..................KKKKKKK...................."
  ] };

  const dune = { x: -1, y: 42, rows: [
    "...........................K.....................",
    ".........................KKOKK...................",
    "..........KKKK.........KKOOOOOKK.....KKKK........",
    "......KKKKOOOOK......KKOOOOGGOOOKKKKKOOOOK.......",
    ".....KOOOOGGYYOKK..KKOOOOIIIIIGOOOOOOGGOOOK......",
    "....KOOOGGYYYYGOOKKOOOGGGIIIIIGGGOOGGGGGGOOKK....",
    "...KOOGGYYYYYGGGGOOOGGGGGGGGGGGGGGGGGGGGGGOOOK...",
    "..KOGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK..",
    ".KGGYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK.",
    "KOOOYYYOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOK",
    ".KKKKKKKKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKKKK.",
    "..........KKKKKKKKKKKKKKKKOOOOOOOOOOOKKKKKKK.....",
    "..........................KKKKKKKKKKK............"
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
    const t = frame % 44;
    const rear = Math.max(0, Math.sin(t * Math.PI / 22));
    const angle = -0.27 * rear;
    bend(body, (_, y) => -(44 - y) * rear / 5);
    tilt(gullet, 28, 22, angle, -Math.round(5 * rear), -Math.round(rear * 2));
    paint(dune);
    if (t > 12 && t < 29) {
      const k = t - 12;
      for (let i = 0; i < 7; i++) {
        const height = Math.round(k * (17 - k) * (i % 3 + 1) / 19);
        disk(8 + 5 * i + Math.round((i - 3) * k / 7), 48 - height, i % 2 + 1, i % 2 ? "T" : "G");
      }
    }
    return canvas;
  };
})();
return sandworm_16bit;
},
function(){
const koala_16bit = (() => {
  // ユーカリのコアラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    V: "#154336", U: "#4db349", L: "#adec55"
  };

  const branch = { x: 4, y: -1, rows: [
    ".....................................KKKKKKKKKK.....",
    "....................................KKKKKKKKKKKKKKK.",
    "....................................KKHHHHHHHHKKKKKK",
    "...................................KKKHJJJJJHHKKVVKK",
    "...................................KKHHJJJJJVVVUUVKK",
    "...................................KKHJJTVVVVUUUVVKK",
    "...................................KKHJJTVVVULUVVKKK",
    "..................................KKKHJTVVVVLUVVVKK.",
    "..................................KKHHJTVVVLUVVVVKK.",
    "..................................KKHJJTVVLUVVVVKKK.",
    "..................................KKHJJVVUUVVVKKKK..",
    ".................................KKKHJTVVUVVHKKKK...",
    ".................................KKHJJTVUVVHHKK.....",
    ".................................KKHJJVVVJHHHKK.....",
    "................................KKKHJTVTJJHHHKK.....",
    "................................KKHHJTTJJJHHKKK.....",
    "................................KKHJJTTJJHHHKK......",
    "................................KKHJJTTJJHHHKK......",
    "...............................KKKHJTTTJJHHHKK......",
    "...............................KKHJJTTJJJHHKKK......",
    "...............................KKHJJTTJJHHHKK.......",
    "...............................KKHJTTTJJHHHKK.......",
    "..............................KKKHJTTJJJHHKKK.......",
    "..............................KKHJJTTJJHHHKK........",
    "..............................KKHJJTTJJHHHKK........",
    ".............................KKKHJTTTJJHHHKK........",
    ".............................KKHJJTTJJJHHKKK........",
    ".............................KKHJJTTJJHHHKK.........",
    ".............................KKHJJTTJJHHHKK.........",
    "............................KKKHJTTTJJHHHKK.........",
    "............................KKHJJTTJJHHHKKK.........",
    "............................KKHJJTTJJHHHKK..........",
    "...........................KKKHJTTTJJHHHKK..........",
    "...........................KKHJJTTJJJHHKKK..........",
    "...........................KKHJJTTJJHHHKK...........",
    "...........................KKHJJTTJJHHHKK...........",
    "..........................KKKHJTTTJJHHHKK...........",
    "..........................KKHJJTTJJHHHKKK...........",
    "..........................KKHJJTTJJHHHKK............",
    "..........................KKHJTTTJJHHHKK............",
    ".........................KKKJJTTJJJHHKKK............",
    ".........................KKHJJTTJJHHHKK.............",
    ".........................KKHJJTTJJHHHKK.............",
    ".....................KKKKKKHJTTTJJHHHKK.............",
    "................KKKKKKKKKKHJJTTJJHHHKKK.............",
    "............KKKKKKKKKKOOOOHHHHHHHHHHKK..............",
    ".......KKKKKKKKKKOOOOOOOOOHHHHHHHHHHKK..............",
    "....KKKKKKKKKOOOOOOOOOOHHHHHHHHHHHHHKK..............",
    ".KKKKKKKOOOOOOOOOOHHHHHHHHHHHHHHHHHKKK..............",
    "KKKKKOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHKK...............",
    "KKHHHOOOOHHHHHHHHHHHHHHHHHHHHHJJHHHKK...............",
    "KKHHHHHHHHHHHHHHHHHHHHHHHJJTTJJHHHKKK...............",
    "KKHHHHHHHHHHHHHHHHHHKKKKHJJTTJJHHHKK................",
    "KKHHHHHHHHHHHHKKKKKKKKKKHJJJJJJHHHKK................",
    "KKHHHHHHHKKKKKKKKKKKK.KKHJJJJJJHHHKK................",
    "KKKKKKKKKKKKKKK.......KKHJJJJJHHHKKK................",
    ".KKKKKKKKK............KKHJJJJJHHHKK.................",
    "......................KKHHHHHHHHHKK.................",
    "......................KKHHHHHHHHHKK.................",
    "......................KKHHHHHHHHKKK.................",
    "......................KKHHHHHHHHKK..................",
    "......................KKKKKKKKKKKK..................",
    ".......................KKKKKKKKKK..................."
  ] };

  const body = { x: 4, y: 22, rows: [
    "............KKKKKKKKK..................",
    ".........KKKKKKKKKKKKKKK...............",
    ".......KKKKKKSSSSSSSKKKKKK.............",
    "......KKKKSSAAAAAAASSSSKKKKKKKK........",
    ".....KKKSAAAAAAAAAAACCCCCKKKKKKKKK.....",
    "....KKKSCCCCCCCCCACCCCCSSSSSSSKKKKKK...",
    "...KKKSCCCCCCCCCCCCCAAAAAAAAAAASSKKKK..",
    "..KKKSCCCCCCCCCCCCSAAAAAAAAAAAAASSSKK..",
    "..KKBACCCCCCCCCCCCAAAAAAAAAAAAAAASSKKK.",
    ".KKKACCCCCCCCCCCCAAAAAAAAAAAAAAAAASSKKK",
    ".KKBAACCCCCCCCCCBAAAAAAAAAAAAAABBABBBKK",
    ".KKSAACCCCCCCCCCBAAAAAAAAAAAAAABBABBBKK",
    "KKKAAAACCCCCCCCCBBAAAAAAAAAAAAABBSBBBKK",
    "KKBAAAAACCCCCCCCCBSAAAAAAAAAAAABBSSBKKK",
    "KKBAAAAAAAASSSSSCCBBAAAAAAAAAAASSBBKKK.",
    "KKBSAAAASAAAAAAASSSBBBBSSSSSSSBBBBKKK..",
    "KKBSAAAAAAAAAAAAAASSBBBBBBBBBBBBBKKK...",
    "KKBSAAAAAAAAAAAAAAASSCCCBBBBBCCCKKK....",
    "KKKBSAAAAAAAAAAAAAAASSCCSSSSSSSCKKK....",
    ".KKBSAAAAAAAAAAAAAAASSAAAAAAAAASSKKK...",
    ".KKBBAAAAAAAAAAAAAAAAAAAAAAAAAAAASKKK..",
    ".KKKBAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK.",
    "..KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBKK.",
    "..KKKBAAAAAAAAAAAAABAAAAAAAAAAAAASSBKK.",
    "...KKBBAAAAAAAAAAASBAAAAAAAAAAAAASBBKK.",
    "...KKKBBSAAAAAAASSSBBBAAAAAAAAASSBBKKK.",
    "....KKKBBBBSSSSSBBBBBBBBSSSSSSSBBBKKK..",
    ".....KKKBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "......KKKKKBBBBBBBBKKKKKKBBBBBKKKKK....",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..........KKKKKKKKKK....KKKKKKK........"
  ] };

  const head = { x: -2, y: 0, rows: [
    ".......................KKK.........................",
    "......................KKKKK....KKK..KKKKKKK........",
    ".........KKKKKKK.....KKKSKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKSSSKKKKKKSKKKKSSSSSKKKK.....",
    ".....KKKKKSSSSSKKKKKKKKSSSSSSSSSSKKAAAAAAASSKKK....",
    "....KKKKAAAAAAASSKKAAASSSSSASSSSSAAAAAAAAAAASKKK...",
    "...KKKAAAAAAAAAAAAAAASSSSSSSSSSSSSSAAAAAAAAAASKKK..",
    "..KKKAAAAAAAAAAAAAACCSSSSSSSSSSSSSSSAAAAAAAAASSKKK.",
    "..KKAAAAAACCCAAAACCCSSSSSSSSSSSSSSASSAAACCCAAASBKK.",
    ".KKKAAACCCCCCCAACCCCCCCCSSSSSSSSSSASSSCCCCCCCASSKK.",
    ".KKAAACCCCCCCAACCCCCCCCCCCCCCCSSSSAASSSCCCCCCCSSKKK",
    ".KKAACCCCCPPAAACCCCCCCCCCCCCCCAAAAAAASSSPPPCCCCSBKK",
    "KKKAACCCPPPPAAACCCCCCCCCCCCCCCAAAAAAASSSPPPPCCCSBKK",
    "KKBAACCPPPPPAAACCCCCCCCCCCCCCCAAAAAAASSSSPPPPCCCBKK",
    "KKBACCCPPPPPAAACCCCCCCCCCCCCCCAAAAAAASSSSPPPPPCCBKK",
    "KKBACCPPPPPPAAAACCCCCCCCCCCCCAADDDAAASSSSPPPPPCCBKK",
    "KKBACCPPPPPBAAAAACCCCCCCCCCCAABBBBBAASSSSBPPPPCBKKK",
    "KKBSACPPPPPBAAAAAAACCCCCCCAAADBBBBBDASSSSBPPPCCBKK.",
    "KKKBACCPPPPBAAAAAAAAAAAAAAAACBBBBBBBASSSSBPPCCBBKK.",
    ".KKBSCCPPPPBAAAAAAAAAAAACCCCKBBBBBBBKSSSSBPCCBBKKK.",
    ".KKBBSCCPPPBSAAAAAAAAAACCCCCKBBBBBBBKCSSSBCSBBKKK..",
    ".KKKBSSCCCPPSSAAAAAAAACCCCCCKBBBBBBBKCCSSSBBBKKK...",
    "..KKBBSSSSCCBSAAAAAAACCCCCWWKBBBBBBBKPPPPBBBKKK....",
    "..KKKBBBSSSSBSSAAAAPPPPPCWWWKDBBBBBDKPPPPKKKKK.....",
    "...KKKBBBBSSSBSSSAAPPPPPWWWWWKBBBBBKWWWCCKKKK......",
    "....KKKKBBBBBBBSSSSACCCCWWWWWKKDDDKKWWWCCKK........",
    ".....KKKKKBBBBBBSSSSSCCCWWWWWWKKKKKWWWWCKKK........",
    ".......KKKKKKKKBBSSSSSCCCWWWWHHKKKWWWWCKKK.........",
    ".........KKKKKKKBBSSSSSCCCWWWWWHHWWWWCKKK..........",
    "..............KKKBBBSSSSCCCCCWWWWWCCCKKK...........",
    "...............KKKBBBBBSSSSSCCCCCBBKKKK............",
    "................KKKKBBBBBBBBBBBBBKKKKK.............",
    ".................KKKKKKKBBBBBKKKKKKK...............",
    "...................KKKKKKKKKKKKKKK.................",
    ".......................KKKKKKK....................."
  ] };

  const eyes = { x: 20, y: 15, rows: [
    "...............KK.",
    ".KK...........KWWK",
    "KWWK..........KWWK",
    "KWWK..........KBBK",
    "KBBK...........KK.",
    ".KK..............."
  ] };

  const nap = { x: 20, y: 18, rows: [
    "..............DDDDDD",
    "DDDDDD........DDDDDD",
    "DDDDDD.............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 64;
    const doze = Math.max(0, Math.sin((t - 8) * Math.PI / 48));
    const y = Math.round(3 * doze);
    paint(branch);
    paint(body);
    tilt(head, 24, 25, 0.14 * doze, 0, y);
    tilt(doze > 0.3 ? nap : eyes, 24, 25, 0.14 * doze, 0, y);
    return canvas;
  };
})();
return koala_16bit;
},
function(){
const drum_16bit = (() => {
  // 祭り太鼓　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", H: "#733828",
    T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e", F: "#fff2ce"
  };

  const barrel = { x: -1, y: 14, rows: [
    ".....................KKKKKKKKKKKKK.....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..........KKKKKKKKKKKKFFFFFFFFFFFKKKKKKKKKKKK..........",
    ".......KKKKKKKKIFFFWWWWWWWWWFFFFFFFFFFFIKKKKKKKK.......",
    ".....KKKKKKIFFWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIKKKKKK.....",
    "....KKKKIIFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIKKKK....",
    "...KKKIIFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFIIKKK...",
    "..KKKIIFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIIKKK..",
    ".KKKIIFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFIIKKK.",
    "KKKIIIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIIKKK",
    "KKHIIIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFIIIHKK",
    "KKHIIIIFFFFFWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFIIIIHKK",
    "KKHHIIIIFFFFFFWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFIIIIHHKK",
    "KKDHHIIIIIFFFFFFFFFWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIIHHDKK",
    "KKDDHHIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIHHDDKK",
    "KKDDDHHHIIIIIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIGHHHDDDKK",
    "KKKDDDHHHGHIIIIIIIIIIIFFFFFFFFFFFIIIIIIIIIIIHGGGHDDDKKK",
    ".KKKDDDDGGGHHHHIIIIIIIIIIIIIIIIIIIIIIIIIHHHHGGGGGDDMKKK",
    "..KKMDDGGGGGHHHHHHHHHHIIIIIIIIIIIHHHHHHHHHHHDGGGDDMMMKK",
    "..KKMEDDGGGDDDDHHGHHHHHHHHHHHHHHHHHHHGHHDDDDDDGDDEMMMKK",
    "..KKMMRRDGDDDDDDGGGDDDHHHHHGHHHHHDDDGGGDDDDDDDDEEEEMMKK",
    "..KKMMRRRRPDDDDGGGGGDDDDDDGGGDDDDDDGGGGGDDDDEEEEEEEMMKK",
    "..KKMMERRRRRRRRDGGGDDDDDDGGGGGDDDDDDGGGDRREEEEEEEEEMMKK",
    ".KKKMMERRRRRRRRRRGRRRRDDDDGGGDDDDRRRRGRRRRRREEEEEEMMKKK",
    ".KKMMMRRRRRRRRRRRRRRRRRRRRRGRRRRRRRRRRRRRRRRRMMEEEMMKK.",
    ".KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMEMMKK.",
    ".KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMKK.",
    ".KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMKK.",
    ".KKKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMKK.",
    "..KKMMMRRRRGRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRGMMMMMMKKK.",
    "..KKDMMMMRGGGRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMGGGMMMMDKK..",
    "..KKDDMMMGGGGGRRRRRRRRRRRRRRRRRRRRRRRRRRMMGGGGGMMDDKK..",
    "..KKDDDDMMGGGMRRRRRRRRGRRRRRRRRRRGRRRMMMMMMGGGMDDDDKK..",
    "..KKKDDDDDDGMMMMMMMMMGGGRRRRRRMMGGGMMMMMMMMMGDDDDDKKK..",
    "...KKKDDDDDDDDDMMMMMGGGGGMMMMMMGGGGGMMMMDDDDDDDDDKKK...",
    "....KKKDDDDDDDDDDDDDDGGGMMMMMMMMGGGDDDDDDDDDDDDDKKK....",
    ".....KKKKDDDDDDDDDDDDDGDDDDDDDDDDGDDDDDDDDDDDDKKKK.....",
    "......KKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKK......",
    "........KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKK........",
    "...........KKKKKKKKKKKDDDDDDDDDDDKKKKKKKKKKK...........",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    ".....................KKKKKKKKKKKKK....................."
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const strike = t % 12;
    const hit = strike === 3 || strike === 9;
    paint(barrel, 0, hit ? 1 : 0);
    for (const side of [1, -1]) {
      const swing = (1 + side * Math.sin(t * Math.PI / 6)) / 2;
      const angle = 0.81 * swing - 0.05;
      const grip = side === 1 ? 2 : 50;
      const y = 4 + Math.round(3 * swing);
      const points = [];
      for (let i = 0; i <= 23; i++) {
        points.push([grip + side * Math.round(i * Math.cos(angle)), y + Math.round(i * Math.sin(angle))]);
      }
      for (const [radius, color] of [[3, "K"], [2, "H"], [1, "T"]]) {
        points.forEach(([x, y], i) => disk(x, y, radius, radius === 1 && i < 6 ? "M" : color));
      }
      points.slice(7).forEach(([x, y]) => dot(x, y - 1, "I"));
    }
    return canvas;
  };
})();
return drum_16bit;
},
function(){
const watermelon_16bit = (() => {
  // すいかの一切れ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };

  const slice = { x: -2, y: -2, rows: [
    "..........................KKK..........................",
    ".........................KKKKK.........................",
    "........................KKKRKKK........................",
    ".......................KKKPRRKKK.......................",
    "......................KKKPPRRRKKK......................",
    "......................KKPPRRRRRKK......................",
    ".....................KKKPRRRRRRKKK.....................",
    "....................KKKPRRRRRRRRKKK....................",
    "...................KKKPPRRRRRRRRRKKK...................",
    "..................KKKPPRRRRRRRRRRMKKK..................",
    ".................KKKPPRRRRRRRRRRRMMKKK.................",
    "................KKKPPRRRRRDKRRRRRMMMKKK................",
    "................KKPPRRRRRPKKRRRRRMMMMKK................",
    "...............KKKPRRRRRRPKKRRRRREMMMKKK...............",
    "..............KKKPRRRRRRRRKKRRRRREEMMMKKK..............",
    ".............KKKPPRRRRRPPPPPRRRRREEEMMMKKK.............",
    "............KKKPPRRRRRRPPPRRRRRRRREEEMMMKKK............",
    "...........KKKPPRRRRRRRRRRRRRRRRRRREEMMMMKKK...........",
    "..........KKKPPRRRRRRRRRRRRRRRRRRRRREEMMMMKKK..........",
    "..........KKPPRRRRRDKRRRRRRRRRRRRRRRREEMMMMKK..........",
    ".........KKKPRRRRRPKKRRRRRRRRRDKRRRRREEEMMMKKK.........",
    "........KKKPRRRRRRKKKRRRRRRRRPKKRRRRRREEEMMMKKK........",
    ".......KKKPPRRRRRRKKPRRRRRRRRPKKRRRRRRREEEMMMKKK.......",
    "......KKKPPRRRRRRRRPPRRRRRRRRRKKRRRRRRRREEEMMMKKK......",
    ".....KKKPPRRRRRRRRRRRRRRRRRRRRPPRRRRRRRRREEMMMMKKK.....",
    "....KKKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMMMKKK....",
    "....KKPPRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRDKMMMMKK....",
    "...KKKPRRRRRRDKRRRRRRRRRRRRRRRRRRRRRRRRRRRPKKKMMMKKK...",
    "..KKKPEEERRRPKKRRRRRRRRRRRRRRRRRRRRDKRRRRRPPKKEMMPKKK..",
    ".KKKLFPEEERRKKKRRRRRRRRRDKRRRRRRRRPKKKRRRRRPKKEEPFLKKK.",
    "KKKNNFFPPEERKKPRRRRRRRRPKKRRRRRRRRPPKKRRRRRPPEPPFFNUKKK",
    "KKVNNLFFFPEEEPPRRRRRRRRPKKRRRRRRRRRPKKRRRREEEPFFFLNUVKK",
    "KKVVNNLFFFPEEERRRRRRRRRRKKRPPPRRRRRPPRRRREEEPFFFLNNVVKK",
    "KKKVVNULLFFPPEEERRRRRRRRPPRPPPRRRRRRRRREEEPPFFLLNNVVKKK",
    ".KKKVNUUULFFFPEEEEERRRRRRRRRRRRRRRRREEEEEPFFFLUNNNVKKK.",
    "..KKKVUUUULFFFPPEEEEEERRRRRRRRRRREEEEEEPPFFFLUUNNVKKK..",
    "...KKVVUUUULLFFFPPPEEEEEEEEEEEEEEEEEPPPFFFLLUUUNVVKK...",
    "...KKKVVVUUNNLFFFFFPPPEEEEEEEEEEEPPPFFFFFLUUUUVVVKKK...",
    "....KKKVVVUNNNLLFFFFFFPPPPPPPPPPPFFFFFFLLNUUUVVVKKK....",
    ".....KKKKVVNNNNULLLFFFFFFFFFFFFFFFFFLLLNNNUUVVKKKK.....",
    "......KKKKVVVNNUUUULLLFFFFFFFFFFFLLLUUNNNNVVVKKKK......",
    "........KKKVVVNUUUUUNNLLLLLLLLLLLUUUUUNNNVVVKKK........",
    ".........KKKKVVVUUUUNNNNUUUUUNNNNUUUUUNVVVKKKK.........",
    "..........KKKKVVVVVUNNNNUUUUUNNNNUUUVVVVVKKKK..........",
    "............KKKKVVVVVVNNUUUUUNNNNVVVVVVKKKK............",
    ".............KKKKKKVVVVVVVVVVVVVVVVVKKKKKK.............",
    "...............KKKKKKKVVVVVVVVVVVKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const nibble = { x: -2, y: -2, rows: [
    "..........................KKK..........................",
    ".........................KKKKK.........................",
    "........................KKKRKKK........................",
    ".......................KKKPRRKKK.......................",
    "......................KKKPPRRRKKK......................",
    "......................KKPPRRRRRKK......................",
    ".....................KKKPRRRRRRKKK.....................",
    "....................KKKPRRRRRRRRKKK....................",
    "...................KKKPPRRRRRRRRRKKK...................",
    "..................KKKPPRRRRRRRRRRMKK...................",
    ".................KKKPPRRRRRRRRRRRMKK...................",
    "................KKKPPRRRRRDKRRRRRMKK...................",
    "................KKPPRRRRRPKKRRRRRKKK...................",
    "...............KKKPRRRRRRPKKRRRRRKK....................",
    "..............KKKPRRRRRRRRKKRRRRRKKK...................",
    ".............KKKPPRRRRRPPPPPRRRRREKK...................",
    "............KKKPPRRRRRRPPPRRRRRRRRKKK..................",
    "...........KKKPPRRRRRRRRRRRRRRRRRRRKKKK.KKKK...........",
    "..........KKKPPRRRRRRRRRRRRRRRRRRRRRKKKKKKKKK..........",
    "..........KKPPRRRRRDKRRRRRRRRRRRRRRRREKKKMMKK..........",
    ".........KKKPRRRRRPKKRRRRRRRRRDKRRRRREEEMMMKKK.........",
    "........KKKPRRRRRRKKKRRRRRRRRPKKRRRRRREEEMMMKKK........",
    ".......KKKPPRRRRRRKKPRRRRRRRRPKKRRRRRRREEEMMMKKK.......",
    "......KKKPPRRRRRRRRPPRRRRRRRRRKKRRRRRRRREEEMMMKKK......",
    ".....KKKPPRRRRRRRRRRRRRRRRRRRRPPRRRRRRRRREEMMMMKKK.....",
    "....KKKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMMMMKKK....",
    "....KKPPRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRDKMMMMKK....",
    "...KKKPRRRRRRDKRRRRRRRRRRRRRRRRRRRRRRRRRRRPKKKMMMKKK...",
    "..KKKPEEERRRPKKRRRRRRRRRRRRRRRRRRRRDKRRRRRPPKKEMMPKKK..",
    ".KKKLFPEEERRKKKRRRRRRRRRDKRRRRRRRRPKKKRRRRRPKKEEPFLKKK.",
    "KKKNNFFPPEERKKPRRRRRRRRPKKRRRRRRRRPPKKRRRRRPPEPPFFNUKKK",
    "KKVNNLFFFPEEEPPRRRRRRRRPKKRRRRRRRRRPKKRRRREEEPFFFLNUVKK",
    "KKVVNNLFFFPEEERRRRRRRRRRKKRPPPRRRRRPPRRRREEEPFFFLNNVVKK",
    "KKKVVNULLFFPPEEERRRRRRRRPPRPPPRRRRRRRRREEEPPFFLLNNVVKKK",
    ".KKKVNUUULFFFPEEEEERRRRRRRRRRRRRRRRREEEEEPFFFLUNNNVKKK.",
    "..KKKVUUUULFFFPPEEEEEERRRRRRRRRRREEEEEEPPFFFLUUNNVKKK..",
    "...KKVVUUUULLFFFPPPEEEEEEEEEEEEEEEEEPPPFFFLLUUUNVVKK...",
    "...KKKVVVUUNNLFFFFFPPPEEEEEEEEEEEPPPFFFFFLUUUUVVVKKK...",
    "....KKKVVVUNNNLLFFFFFFPPPPPPPPPPPFFFFFFLLNUUUVVVKKK....",
    ".....KKKKVVNNNNULLLFFFFFFFFFFFFFFFFFLLLNNNUUVVKKKK.....",
    "......KKKKVVVNNUUUULLLFFFFFFFFFFFLLLUUNNNNVVVKKKK......",
    "........KKKVVVNUUUUUNNLLLLLLLLLLLUUUUUNNNVVVKKK........",
    ".........KKKKVVVUUUUNNNNUUUUUNNNNUUUUUNVVVKKKK.........",
    "..........KKKKVVVVVUNNNNUUUUUNNNNUUUVVVVVKKKK..........",
    "............KKKKVVVVVVNNUUUUUNNNNVVVVVVKKKK............",
    ".............KKKKKKVVVVVVVVVVVVVVVVVKKKKKK.............",
    "...............KKKKKKKVVVVVVVVVVVKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKKK....................."
  ] };

  const bitten = { x: -2, y: -2, rows: [
    "..........................KKK..........................",
    ".........................KKKKK.........................",
    "........................KKKRKKK........................",
    ".......................KKKPRRKKK.......................",
    "......................KKKPPRRRKKK......................",
    "......................KKPPRRRRRKK......................",
    ".....................KKKPRRRRRRKK......................",
    "....................KKKPRRRRRRRKK......................",
    "...................KKKPPRRRRRRKKK......................",
    "..................KKKPPRRRRRRRKK.......................",
    ".................KKKPPRRRRRRRKKK.......................",
    "................KKKPPRRRRRDKRKK........................",
    "................KKPPRRRRRPKKRKKK.......................",
    "...............KKKPRRRRRRPKKRRKK.......................",
    "..............KKKPRRRRRRRRKKRRKKKK.....................",
    ".............KKKPPRRRRRPPPPPRRRKKKKK...................",
    "............KKKPPRRRRRRPPPRRRRRRRKKKK..................",
    "...........KKKPPRRRRRRRRRRRRRRRRRRRKKK.................",
    "..........KKKPPRRRRRRRRRRRRRRRRRRRRRKKK................",
    "..........KKPPRRRRRDKRRRRRRRRRRRRRRRRKK................",
    ".........KKKPRRRRRPKKRRRRRRRRRDKRRRRRKKK...............",
    "........KKKPRRRRRRKKKRRRRRRRRPKKRRRRRRKK...............",
    ".......KKKPPRRRRRRKKPRRRRRRRRPKKRRRRRRKKK..............",
    "......KKKPPRRRRRRRRPPRRRRRRRRRKKRRRRRRRKKKK.KKKKK......",
    ".....KKKPPRRRRRRRRRRRRRRRRRRRRPPRRRRRRRRKKKKKKKKKK.....",
    "....KKKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKKKMMMKKK....",
    "....KKPPRRRRRRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRDKMMMMKK....",
    "...KKKPRRRRRRDKRRRRRRRRRRRRRRRRRRRRRRRRRRRPKKKMMMKKK...",
    "..KKKPEEERRRPKKRRRRRRRRRRRRRRRRRRRRDKRRRRRPPKKEMMPKKK..",
    ".KKKLFPEEERRKKKRRRRRRRRRDKRRRRRRRRPKKKRRRRRPKKEEPFLKKK.",
    "KKKNNFFPPEERKKPRRRRRRRRPKKRRRRRRRRPPKKRRRRRPPEPPFFNUKKK",
    "KKVNNLFFFPEEEPPRRRRRRRRPKKRRRRRRRRRPKKRRRREEEPFFFLNUVKK",
    "KKVVNNLFFFPEEERRRRRRRRRRKKRPPPRRRRRPPRRRREEEPFFFLNNVVKK",
    "KKKVVNULLFFPPEEERRRRRRRRPPRPPPRRRRRRRRREEEPPFFLLNNVVKKK",
    ".KKKVNUUULFFFPEEEEERRRRRRRRRRRRRRRRREEEEEPFFFLUNNNVKKK.",
    "..KKKVUUUULFFFPPEEEEEERRRRRRRRRRREEEEEEPPFFFLUUNNVKKK..",
    "...KKVVUUUULLFFFPPPEEEEEEEEEEEEEEEEEPPPFFFLLUUUNVVKK...",
    "...KKKVVVUUNNLFFFFFPPPEEEEEEEEEEEPPPFFFFFLUUUUVVVKKK...",
    "....KKKVVVUNNNLLFFFFFFPPPPPPPPPPPFFFFFFLLNUUUVVVKKK....",
    ".....KKKKVVNNNNULLLFFFFFFFFFFFFFFFFFLLLNNNUUVVKKKK.....",
    "......KKKKVVVNNUUUULLLFFFFFFFFFFFLLLUUNNNNVVVKKKK......",
    "........KKKVVVNUUUUUNNLLLLLLLLLLLUUUUUNNNVVVKKK........",
    ".........KKKKVVVUUUUNNNNUUUUUNNNNUUUUUNVVVKKKK.........",
    "..........KKKKVVVVVUNNNNUUUUUNNNNUUUVVVVVKKKK..........",
    "............KKKKVVVVVVNNUUUUUNNNNVVVVVVKKKK............",
    ".............KKKKKKVVVVVVVVVVVVVVVVVKKKKKK.............",
    "...............KKKKKKKVVVVVVVVVVVKKKKKKK...............",
    "..................KKKKKKKKKKKKKKKKKKK..................",
    ".....................KKKKKKKKKKKKK....................."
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
    const t = frame % 48;
    const cut = t < 14 || t > 41 ? slice : t === 14 ? nibble : bitten;
    const bounce = [0, 1, 3, 2, 0, -1, 0][t - 14] || 0;
    paint(cut, 0, bounce);
    if (t >= 16 && t < 23) {
      const k = t - 16;
      disk(39 + k, 12 - Math.round(k * (6 - k) / 2), 1, "R");
      disk(34 + k, 7 - Math.round(k * (6 - k) / 3), 1, "P");
    }
    return canvas;
  };
})();
return watermelon_16bit;
},
function(){
const rocket_16bit = (() => {
  // 打ち上げロケット　12fps・32コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    o: "#ff6b22"
  };

  const hull = { x: -2, y: -1, rows: [
    ".............................................KKKKKKKKK.",
    "......................................KKKKKKKKKKKKKKKKK",
    "...................................KKKKKKKKKKKRRRRRRMKK",
    ".................................KKKKKKRRRRRRRRRRRRRMKK",
    "...............................KKKKKBRRRRRRRRPPPPRRRMKK",
    ".............................KKKKKBRRRRRPWWPPPPPPRRMMKK",
    "...........................KKKKKBRRRRPWWWPPPPPRRRRRMMKK",
    ".........................KKKKKBMMMRRRPPPPRRRRRRRRRRMMKK",
    "........................KKKKBBCCMMMMRRRRRRRRRRRRRRRMMKK",
    ".......................KKKBBBCCWWMMMMMRRRRRRRRRRRRRMMKK",
    "......................KKKBBACWWWWWWMMMMMRRRRRRRRRRRMKKK",
    ".....................KKKBBAWWWWWWWWWMMMMMMRRRRRRRRMMKK.",
    ".............KKKKKKKKKKBBWWWWWWWWWWWWMMMMMMRRRRRRRMMKK.",
    "...........KKKKKKKKKKKBBWWWWWWWWWWWWWWWMMMMMRRRRRRMMKK.",
    ".........KKKKKMMMMMMMBBWWWWWWWWWWWWWWWCCMMMMMRRRRRMMKK.",
    "........KKKKMMMPPPRRBBWWWWWSSSSSBWWWWCCCCMMMMRRRRRMMKK.",
    "......KKKKMMMPPPPPRBBCWWWSSCCCSSSSBWCCCCCCCMMMRRRMMMKK.",
    "....KKKKKMMPPPPPRRBBCWWWSCCCbbbbbSSBCCCCCCCCMMMRRMMKKK.",
    "...KKKKMRPPPPPRRRBBCWWWSSCcdddcccbSSBCCCCCCCMMMMRMMKK..",
    "..KKKMRPPPPPRRRRBBCWWWWSCcdWdddcccbSBBCCCCCCCMMMMMKKK..",
    "..KKMRRPPPRRRRRBBAWWWWWSSdWWWWddccbbBBCCCCCCAMMMMMKK...",
    ".KKKMRRRRRRRRRRBAWWWWWSScWWWWWdccccbSBCCCCCCAAMMMKKK...",
    ".KKMRRRRRRRRRRBBCWWWWWDSccWWWdcccccbaBDCCCCAAAMMMKK....",
    "KKKRRRRRRRRRRMBAWWWWWWDScccWcccccccbaBDCCCAAABBMKKK....",
    "KKMMMMMMMMMMMBBWWWWWWWDSacccccccccbbaBDCAAAAABBBKK.....",
    "KKMMMMMMMMMMMBWWWWWWWWWBScccccccccbaBBCAAAAABBBKKK.....",
    "KKKKKKKKKKKKBBCWWWWWWWWDBacccccccbaaBDAAAAABBBBKK......",
    ".KKKKKKKKKKKBCCCWWWWWWWDDBaaMbbbbaaBDDAAAAABBBKKK......",
    "..........KKKBCCWWWWWWWWDDMRMaaaaaBDDAAAAABBBBKK.......",
    "...........KKKBACWWWWWWWCRRRMaaaBDDDAAAAABBBBKKK.......",
    "...........KKKDBAAWWWCCRRRRMMDDDDDDAAAAABBBBKKK........",
    "..........KKKDSSBBACCRRPPRRMCDDDAAAAAAABBBBKKK.........",
    ".........KKKDSSSSBBARRPPPRMMCCCAAAAAAABBBBKKK..........",
    ".........KKDSSSSSBBMRPPPRRMMCCAAAAAAABBBBMKK...........",
    ".........KKKDSSSBBBRPPPRRMMMAAAAAAAABBBBMMKK...........",
    "..........KKKDSBBBMPPPRRRMMAAAAAAABBBBBRMMKK...........",
    "...........KKKDBBSPPPRRRMMAAAAAAABBBBBRRMMKK...........",
    "............KKKDSMPPRRRRMMAAAAAABBBBBRRRMMKK...........",
    ".............KKKDRRRRRMMMBAAAAABBBBBRRRRMMKK...........",
    "..............KKMRRRMMMMBBBAAABBBBBRRRRRMMKK...........",
    ".............KKKRRMMMMMSDBBBABBBBRRRRRRRMMKK...........",
    ".............KKMMMMDSSSDKKBBBBBMMRRRRRRRMKKK...........",
    ".............KKKKKKKDSDKKKKBBKKMMRRRRRRMMKK............",
    "..............KKKKKKKDKKKKKKKKKMRRRRRRRMKKK............",
    "...................KKKKK..KKKKKMRRRRRRMMKK.............",
    "....................KKK.....KKKMRRRRRRMKKK.............",
    "............................KKMMRRRRRMMKK..............",
    "............................KKMMRRRRMMKKK..............",
    "............................KKMMRRRMMMKK...............",
    "............................KKMMRMMMMKKK...............",
    "............................KKMMMMMMKKK................",
    "............................KKMMMMKKKK.................",
    "............................KKMMKKKKK..................",
    "............................KKKKKKK....................",
    ".............................KKKK......................"
  ] };

  const flame = { x: 0, y: 30, rows: [
    "...........K...........",
    "..........KMK..........",
    "........KKMoYK.........",
    ".......KMMoGYYK........",
    "......KMoooGYWWK.......",
    ".....KMoooGYYWWWK......",
    "...KKMooooGYYYWWWK.....",
    "..KMoooooGGYYYYWWoK....",
    ".KMooooooGGYYYYYYYoK...",
    "KMMMKMMMoGYYYYYYGGGoK..",
    ".KKKMMMooGYYGGGGGoMMMK.",
    "...KMMMoGGGGGoooMMMMMMK",
    "...KMMMoGGooooMMMMMMMK.",
    "...KMMooGoooMMMMMMMKK..",
    "..KMMMooooMKKMMMMMK....",
    "..KMMoooMMK.KMMMKK.....",
    "..KMMoMMKK..KMKK.......",
    "..KMMMKK.....K.........",
    ".KMMMK.................",
    ".KMKK..................",
    "..K...................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const thrust = Math.sin(t * Math.PI / 32) ** 2;
    const x = Math.round(3 * thrust);
    const trail = Math.round(6 * thrust) + (t % 4 === 1 ? 1 : 0);
    for (let j = 0; j < flame.rows.length + trail; j++) {
      for (let i = -trail; i < flame.rows[0].length; i++) {
        const depth = Math.max(0, (flame.y + j - flame.x - i - 20) / 2);
        const inset = Math.round(depth * trail / (13 + trail));
        const row = flame.rows[j - inset];
        const color = row && row[i + inset];
        if (color) dot(flame.x + i + x, flame.y + j - x, color);
      }
    }
    paint(hull, x, -x);
    return canvas;
  };
})();
return rocket_16bit;
},
function(){
const seashell_16bit = (() => {
  // 真珠の貝　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    F: "#fff2ce", z: "#9cffe7", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff",
    m: "#981859", r: "#de4180", p: "#ff90b5", u: "#ffcedc"
  };

  const lid = { x: -2, y: -1, rows: [
    "........................KKKKK........................",
    "......................KKKKKKKKK......................",
    ".....................KKKKuuuKKKK.....................",
    "..............KKKKKKKKKpFFFuupKKKKKKKKK..............",
    "............KKKKKKKKKKpFFFFFuupKKKKKKKKKK............",
    "...........KKKKppprKKppFFFFFuuppKKrpppKKKK...........",
    "..........KKKppuuupprpFFWWFFFuuprppuuuppKKK..........",
    ".........KKKppuuuuupppFFWWFFFuupppuuuuuppKKK.........",
    "........KKKppuuuuuuuppFFWWWFFuuppuuuuuuuppKKK........",
    ".......KKKpppuuuuuurpuuFFWWFuuuupruuuuuupppKKK.......",
    "......KKKKppuuuuuuurpuuFFWWFuuuupruuuuuuuppKKKK......",
    ".....KKKpmppuuuuuuuppuuuFWWuuuuuppuuuuuuuppmpKKK.....",
    "....KKKpppppuuuuuurppuuuuuuuuuuuppruuuuuupppppKKK....",
    "...KKKpppppppuuuuurppuuuuuuuuuuuppruuuuupppppppKKK...",
    "..KKKppppppppuuuuurpppuuuuuuuuupppruuuuuppppppppKKK..",
    "..KKmpppmpppppuuuurpppuuuuuuuuupppruuuupppppmpppmKK..",
    ".KKKrpppmppppppuuuurppuuuuuuuuupprruuuppppppmppprKKK.",
    ".KKmppppmrpppppppuurpppuuuuuuuppprruupppppprmppppmKK.",
    ".KKmppuumrpppppppuuupppuuuuuuupppruuupppppprmpuupmKK.",
    "KKKrppuuumppppppppuuppppuuuuuppppruupppppppmmuuuprKKK",
    "KKmrpppuuurppppppruurppppuuupppprruupppppprmuuupprmKK",
    "KKmrppppuuurpppppruuurppppppppprruuuppppprruuuppprmKK",
    "KKmrrppppuuurppprrruurrrppppprrrruurrppprruuuppprrmKK",
    "KKmrrrpppmuuurrprrruuurrrppprrrruuurrprrruuuppprrrmKK",
    "KKmmrrrrrrruuurrrrrruurrrrprrrrruurrrrrruuurrrrrrmmKK",
    "KKKmrrrrrrrruuurrrrruurrrrrrrrrruurrrrruuurrrrrrrmKKK",
    ".KKmrrmmrrrrruuurrrruuurrrrrrrruuurrrruuurrrmmmrrmKK.",
    ".KKmmrrmmmmmrruuurrrruurrrrrrrruurrrruuummmmmmmrmmKK.",
    ".KKKmrrmmmmmmmmuuurrruuurrrrrruuurrruuummmmmmmrrmKKK.",
    "..KKmmrrmmmmmmmmuuumrruurrrrrruummmuuummmmmmmmrmmKK..",
    "..KKKmmrmmmfffmmmuummmuurrrrmmuummmuummmfffmmrmmKKK..",
    "...KKKmmmmmmfffffffmmmmmmmmmmmmmmmmfffffffmmmmmKKK...",
    "....KKpmmmmmffffffffffffmmmmmfffffffffffffmmmmpKK....",
    "....KKKppmmmmffffffffffffffffffffffffffffmmmppKKK....",
    ".....KKpppmmmmfffffffffffffffffffffffffffmmpppKK.....",
    ".....KKKpppmmmffffffffffffffffffffffffffmmmppKKK.....",
    "......KKKppmmmmfffffffffffffffffffffffffmmppKKK......",
    ".......KKKppmmmmfffffffffffffffffffffffmmmpKKK.......",
    "........KKKpmmmmfffffffffffffffffffffffmmpKKK........",
    ".........KKKpppppfffffffffffffffffffffpppKKK.........",
    "..........KKKKpppppppppppppppppppppppppKKKK..........",
    "...........KKKKKpppppppppppppppppppppKKKKK...........",
    ".............KKKKKpppppppppppppppppKKKKK.............",
    "...............KKKKKKKKpppppppKKKKKKKK...............",
    ".................KKKKKKKKKKKKKKKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };

  const bowl = { x: -1, y: 26, rows: [
    "...................KKKKKKKKKKKKK...................",
    "............KKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKrrrrrrrrrrrKKKKKKKKKKK.........",
    "......KKKKKKKrrrrrrrfffffffffffrrrrrrrKKKKKKK......",
    "....KKKKKKrrrrfffffffgggggggggfffffffrrrrKKKKKK....",
    "...KKKKrrrrfffffgggggggggggggggggggfffffrrrrKKKK...",
    "..KKKrrrrfffffgggggggggggggggggggggggfffffrrrrKKK..",
    ".KKKrrrfffffgggggggggggggggggggggggggggfffffrrrKKK.",
    "KKKrrrrfffffgggggggggggggggggggggggggggfffffrrrrKKK",
    "KKrrrrfffffgggggggggggggggggggggggggggggfffffrrrrKK",
    "KKrrrrrfffffgggggggggggggggggggggggggggfffffrrrrrKK",
    "KKrrrrrfffffgggggggggggggggggggggggggggfffffrrrrrKK",
    "KKmrrrrrrfffffgggggggggggggggggggggggfffffrrrrrrmKK",
    "KKmmrrrrrrrfffffgggggggggggggggggggfffffrrrrrrrmmKK",
    "KKKmmrrrrrrrrrfffffffgggggggggfffffffrrrrrrrrrmmKKK",
    ".KKKmmmrrrrrrrrrrrrrfffffffffffrrrrrrrrrrrrrmmmKKK.",
    "..KKKmmmmmrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrmmmmmKKK..",
    "...KKKmmmmmmmrrrrrrrrrrrrrrrrrrrrrrrrrmmmmmmmKKK...",
    "....KKKKmmmmmmmmmmmmrrrrrrrrrrrmmmmmmmmmmmmKKKK....",
    ".....KKKKKmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmKKKKK.....",
    ".......KKKKKKKmmmmmmmmmmmmmmmmmmmmmmmKKKKKKK.......",
    ".........KKKKKKKKKKKmmmmmmmmmmmKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKK.............",
    "...................KKKKKKKKKKKKK..................."
  ] };

  const pearl = { x: 12, y: 18, rows: [
    "..........KKKKK..........",
    ".......KKKnnnnnKKK.......",
    "......KnnWWWCCCnnnK......",
    "....KKWWWWWWWWWCCnnK.....",
    "...KiWWWWWWWWWWWCCCnK....",
    "...KWWWWWWWWWWWWWCCCnK...",
    "..KnWWWWWWWWWWWWWCCCCnK..",
    ".KiWWWWWWWWWWWWWWWCCCnfK.",
    ".KiWWWWWWWWWWWWWWWCCCnhK.",
    ".KnWWWWWWWWWWWWWWWCCCCnK.",
    "KfnCWWWWWWWWWWWWWCCCzCnfK",
    "KfnCWWWWWWWWWWWWWCCzzznfK",
    "KfinCWWWWWWWWWWWCCzzzzzfK",
    "KfinCCWWWWWWWWWCCCzzzzzfK",
    "KfhnCCCCCWWWCCCCCCzzzzzfK",
    ".KfhnCCCCCCCCCCpppCzzzfK.",
    ".KfhinCCCCCCCCpppppnzhfK.",
    ".KffhhnnCCCCCppppppphffK.",
    "..KffhhnnnCCCCppppphffK..",
    "...KffhhhhnnnnnppphffK...",
    "....KffhhhhhhhhhhhffK....",
    ".....KffffhhhhhffffK.....",
    "......KfffffffffffK......",
    ".......KKKfffffKKK.......",
    "..........KKKKK.........."
  ] };

  const lip = { x: 0, y: 35, rows: [
    ".KK.........KKKKK.....KKKKK.....KKKKK.........KK.",
    "KppKKKK...KKmmmmmKKKKKmmmmmKKKKKmmmmmKK...KKKKppK",
    "KrpuuupKKKmmmmmmmmmmmmmmmmmmmmmmmmmmmmmKKKppuuurK",
    ".KruuuuuuupmmmmmmmmmmmmmmmmmmmmmmmmmmmppuuuuuuuK.",
    "..KrruuuuuuuuuppppmmmmmmmmmmmmmpppppuuuuuuuuurK..",
    "...KrrpppuuuuuuFFFFFFFFFFFFFFFFFFuuuuuuuuppprK...",
    "....KrrppppppuuFFFFFFFFFFFFFFFFFFuuuupppppprrK...",
    ".....KrrppppppppprrppppppppppprrpppppppppprrK....",
    ".....KmmrrppppppprrrpppppppppprrppppppppprrK.....",
    "......KmmrrppppppprrppppppppprrrppppppprrrK......",
    "......KmmmrrrrpppprrrpppppppprrpppprrrrrrmK......",
    ".......KmmmrrrrrrrprrppppppprrrrrrrrrrrmmK.......",
    "........KKmmmmrrrrrrrrppppprrrrrrrrmmmmKK........",
    "..........KKmmmmmKrrrrrrrrrrrrrKmmmmmKK..........",
    "............KKKKK.KmmmrrrrrmmmK.KKKKK............",
    "...................KKKmmmmmKKK...................",
    "......................KKKKK......................"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const age = (t + 27) % 60;
    const openness = Math.min(1, Math.max(0, Math.min(age - 5, 54 - age) / 11));
    const h = Math.round(10 + 30 * openness);
    for (let y = 0; y < h; y++) {
      const row = lid.rows[Math.floor(y * lid.rows.length / h)];
      for (let x = 0; x < row.length; x++) dot(lid.x + x, 36 - h + y, row[x]);
    }
    paint(bowl);
    const rise = Math.round(21 * (1 - openness));
    pearl.rows.forEach((row, j) => {
      const y = pearl.y + j + rise;
      if (y <= 40) for (let x = 0; x < row.length; x++) dot(pearl.x + x, y, row[x]);
    });
    paint(lip);
    if (age >= 18 && age <= 40) {
      const colors = ["p", "Y", "z", "d", "i"];
      const step = age - 18;
      const x = 16 + Math.round(step * 16 / 22);
      shine(x, 25, 3, colors[Math.floor(step / 5)]);
      shine(x, 25, 1);
      if (step > 5 && step < 15) shine(28, 32, 2);
    }
    return canvas;
  };
})();
return seashell_16bit;
},
function(){
const trap_16bit = (() => {
  // 床のとげ罠　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", Y: "#fff28a"
  };

  const stone = { x: -2, y: 21, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    ".....KKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK....",
    "....KKKAACCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCCCCCAAAKKK...",
    "...KKKAACCCCCCCCCCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAKKK..",
    "..KKKACCCCAAAAAAABBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK.",
    ".KKKACCCCAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKK",
    ".KKAACCAADDDDDAAABAAAAAAAADDDDDAAAAAAAAAAAADDDDDAAAAAAKK",
    ".KKAAADDDKKKKKDDDABBAAADDDKKKKKDDDAAAAAADDDKKKKKDDDAAAKK",
    "KKKAADDKKKKKKKKKDDAABADDKKKKKKKKKDDAAAADDKKKKKKKKKDDAAKK",
    "KKSADDKKKKKKKKKKKDDAADDKKKKKKKKKKKDDAADDKKKKKKKKKKKDDAKK",
    "KKSADKKKKKKKKKKKKKDAADKKKKKKKKKKKKKDAADKKKKKKKKKKKKKDAKK",
    "KKAADDKKKKKKKKKKKDDAADDKKKKKKKKKKKDDAADDKKKKKKKKKKKDDAKK",
    "KKAAADDKKKKKKKKKDDAAAADDKKKKKKKKKDDAAAADDKKKKKKKKKDDAAKK",
    "KKAAAADDDKKKKKDDDAAAAAADDDKKKKKDDDAAAAAADDDKKKKKDDDAAAKK",
    "KKACCAAAADDDDDAAAAAAAAAAAADDDDDAAAAAAAAAAAADDDDDAAAAAAKK",
    "KKACCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASAAAAAAAAAAAAAAAAAKK",
    "KKDACCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAASAAAAAAAAAAAAAAAAKK",
    "KKDSACCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSAAAAAAAAAAAAADKK",
    "KKDSSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCCCCCCAAAASDKK",
    "KKDSSSAACCAAAAAAAAAAAAAADDDDDDDDAAAAAAAAAAAAADDAAASSSDKK",
    "KKDSSSSSSDDSSSSSSSSSSSSDMMMMMMMDDSSSSSSSSSSSSDDSSSSSSDKK",
    "KKDDSSSSSDDSSSSSSSSSSSKMMMMMMMMMDKSSSSSSSSSSSDDSSSSDDDKK",
    "KKDDDDSSSDDSSSSSSSSSSSKMMMMMMMMMDKSSSSSSSSSSSDDSBBDDDDKK",
    "KKKDDDDBBDDBBBBBBBBBBBKDMMMMMMMDDKBBBBBBBBBBBDDBBDDDDKKK",
    ".KKKDDDDDDDDDDDDDDDDDDDKDDDDDDDDKDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKDDDDDDDDDDDDDDDDDDDKKKKKKKKDDDDDDDDDDDDDDDDDDDKKK..",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const spike = { x: 3, y: 0, rows: [
    "......K......",
    ".....KAK.....",
    ".....KAK.....",
    ".....KWK.....",
    ".....KWK.....",
    "....KACBK....",
    "....KACBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "....KWCBK....",
    "...KAWCBBK...",
    "...KAWCBBK...",
    "...KAWCBBK...",
    "...KWWCCBK...",
    "...KWWCCBK...",
    "...KWWACBK...",
    "..KAWWACBBK..",
    "..KAWWACBBK..",
    "..KAWWACBBK..",
    "..KWWWACBBK..",
    "..KWWWACBBK..",
    "..KWWWACBBK..",
    ".KAWWWACBBBK.",
    ".KAWWWACBBBK.",
    ".KAWWWACCBBK.",
    ".KAWWWACCBBK.",
    ".KWWWAACCBBK.",
    ".KWWWAAACCBK.",
    "KAWWAAAABCBBK",
    "KAWAAAABBBBBK",
    "KAAAAAABBBBBK",
    "KAAAAABBBBBBK",
    ".KBAABBBBBBK.",
    "..KBBBBBBBK..",
    "...KKKKKKK..."
  ] };

  const lamp = { x: 21, y: 42, rows: [
    ".RYYYYRRR.",
    "ERYYYYRRRE",
    "ERRRRRRRRE",
    "EEEEEEEEEE",
    ".EEEEEEEE."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const age = (t + 24) % 48;
    paint(stone);
    const lift = age < 18 ? 0 : age < 22 ? (age - 17) * 8 : Math.max(0, 32 - Math.max(age - 31, 0) * 4);
    if ((age < 18 && age % 6 < 3) || (age >= 18 && age < 31)) paint(lamp);
    if (lift) {
      for (const x of [0, 17, 34]) {
        spike.rows.forEach((row, j) => {
          const y = spike.y + j + 32 - lift;
          if (y <= 34) for (let i = 0; i < row.length; i++) dot(spike.x + i + x, y, row[i]);
        });
      }
    }
    return canvas;
  };
})();
return trap_16bit;
},
function(){
const postbox_16bit = (() => {
  // 街角の郵便ポスト　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", Y: "#fff28a",
    F: "#fff2ce"
  };

  const box = { x: -1, y: -2, rows: [
    ".................KKKKKKKKK.................",
    "...........KKKKKKKKKKKKKKKKKKKKK...........",
    ".........KKKKKKKKKRRRRRRRKKKKKKKKK.........",
    ".......KKKKKRRRRRRRRRRRRRRRRRRRKKKKK.......",
    "......KKKKRRRRRPPPPPRRRRRRRRRRRRRKKKK......",
    ".....KKKRRRPPFFFFFFPPPPPRRRRRRRRRRRKKK.....",
    "....KKKRRRPPPFFFFFFPPPPPPRRRRRRRRRRRKKK....",
    "...KKKRRRPPPPPPPPPPPPPPPPPRRRRRRRRRRRKKK...",
    "..KKKRRRRRPPPPPPPPPPPPPPPRRRRRRRRRRRRRKKK..",
    ".KKKERRRRRRPPPPPPPPPPPPPRRRRRRRRRRRRRREKKK.",
    "KKKEERRRRRRRRRRPPPPPRRRRRRRRRRRRRRRRRREEKKK",
    "KKEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEKK",
    "KKMEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMKK",
    "KKKMEEPPPPPPPPPPPPPPPPPPPPPPPPPPRRREEEEMKKK",
    ".KKMMMPPPPPPPPPPPPPPPPPPPPPPPPPPREEEEMMMKK.",
    ".KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK.",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK..",
    "...KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...",
    "...KKMEEPPPRRRRRMMMMMMMMMMMRRREEEEEMMMKK...",
    "...KKMEEPPPDDDDDDDDDDDDDDDDDDDDDEEEMMMKK...",
    "...KKMEEPPDKKKKKKKKKKKKKKKKKKKKDDEEMMMKK...",
    "...KKMEEPMKKKKKKKKKKKKKKKKKKKKKKDMEMMMKK...",
    "...KKMEEPMKKKKKKKKKKKKKKKKKKKKKKDMEMMMKK...",
    "...KKMEEPMKKKKKKKKKKKKKKKKKKKKKKDMEMMMKK...",
    "...KKMEEPMDKKKKKKKKKKKKKKKKKKKKKDMEMMMKK...",
    "...KKMEEPPMDDDDDDDDDDDDDDDDDDDDDMEEMMMKK...",
    "...KKMEEPPPMMMMMMMMMMMMMMMMMMMMMEEEMMMKK...",
    "...KKMEEPPPRRRRRRRRRRRRRRRRRRREEEEEMMMKK...",
    "...KKMEEPPPRRRRRRRRRRRRRRRRRRREEEEEMMMKK...",
    "...KKMEEPPPRRRRRRRRRRRRRRRRRRREEEEEMMMKK...",
    "...KKMEEPPPRRRREEEEEEEEEEEEEEEEEEEEMMMKK...",
    "...KKMEEPPPRRRRPPPPPPPPPPPPPPREEEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRYRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRYYYRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRMMYMMREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRMMMRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRMRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEEPPPRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEERRRRRMRRRRRRRRRRRRRRRREMEEEMMMKK...",
    "...KKMEERRRRRRMEEEEEEEEEEEEEEEMEEEEMMMKK...",
    "...KKMMRRRRRRRRMMMMMMMMMMMMMMMRRMMMMMMKK...",
    "...KKKMMRRRRRRRRRRRRRRRRRRRRRRRMMMMMMKKK...",
    "....KKMMMMRRRRRRRRRRRRRRRRRRRMMMMMMMMKK....",
    "....KKKKMMMMMMMRRRRRRRRRMMMMMMMMMMMKKKK....",
    ".....KKKKKKMMMMMMMMMMMMMMMMMMMMMKKKKKK.....",
    ".......KKKKKKKKKKMMMMMMMMMKKKKKKKKKK.......",
    "........KKKKKKKKKBBBBBBBBDKKKKKKKKK........",
    ".......KKKKDDDDDKBBBBBBBBDKDDDDDKKKK.......",
    "......KKKDDDDDDDKDBBBBBBDDKDDDDDDDKKK......",
    "......KKDDDDDDDDDKDDDDDDDKDDDDDDDDDKK......",
    "......KKKDDDDDDDDDKKKKKKKDDDDDDDDDKKK......",
    ".......KKKKDDDDDDDDDDDDDDDDDDDDDKKKK.......",
    "........KKKKKKKKKDDDDDDDDDKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKKKK................"
  ] };

  const letter = { x: 9, y: 20, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKK......",
    "KSWWWWWWWWWWWWWWWWWWWSSK.....",
    "KCSSWWWWWWWWWWWWWWWWSCSK.....",
    "KCCCSSWWWWWWWWWWWWWSCCCSK....",
    "KSCCCCSWWWWWWWWWWWSCCCCSK....",
    ".KCCCCCSSWWWWWWWWWSCCCCCK....",
    ".KCCCCCCCSWWWWWWWSCCCCCCSK...",
    ".KCCCCCCCCSAWEEESACCCCCCSK...",
    ".KSCCCCCCCACSRRRCCACCCCCCSK..",
    ".KSCCCCCCACCMRRRMCCACCCCCSK..",
    ".KSCCCCCACCCCRRRCCCCACCCCSK..",
    ".KSCCCCACCCCCCMCCCCCCAACCCSK.",
    "..KSCCACCCCCCCCCCCCCCCCACCSK.",
    "..KSCACCCCCCCCCCCCCCCCCCACCK.",
    "..KSACCCCCCCCCCCCCCCCCCCCACSK",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const flap = { x: 8, y: 16, rows: [
    ".MEEEEEEEEEEEEEEEEEEEEEM.",
    "MPPPPPPPPPPPPPPPPPPPPPPPM",
    "MERRRRRRRRRRRRRRRRRRRREEM",
    "MMEEEEEEEEEEEEEEEEEEEEEMM",
    ".MMMMMMMMMMMMMMMMMMMMMMM."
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(box);
    const slide = Math.max(0, Math.min(15, Math.round((t - 11) * 1.1)));
    if (t < 25) {
      const dy = Math.max(0, 5 - t);
      letter.rows.forEach((row, j) => {
        const y = letter.y + j - slide + dy;
        if (y > 19) for (let i = 0; i < row.length; i++) dot(letter.x + i + dy, y, row[i]);
      });
    }
    const open = Math.min(3, Math.max(0, Math.min(t - 1, 27 - t)));
    paint(flap, 0, -open);
    if (!open) span(10, 20, 21, "P");
    return canvas;
  };
})();
return postbox_16bit;
},
function(){
const calculator_16bit = (() => {
  // 電卓　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    J: "#aa5128", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };

  const pad = { x: -1, y: -1, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "...KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBKKK...",
    "..KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBKKK..",
    ".KKKBSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBBKKK.",
    "KKKBCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBBKKK",
    "KKDSCCAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAASBDKK",
    "KKDACCABSVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBAAABDKK",
    "KKDACCDSVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVBDAABDKK",
    "KKDACCDVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVDAABDKK",
    "KKDACCDVNUULLLLLLUULLLUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDVNUULLLLLUULLLUUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDVNULLLLLUULLLUUUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDVNULLLLLUULLLUUUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDVNLLLLLUULLLUUUUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDVNLLLLUULLLUUUUUUUUUUUUUUUUUUUNVDAABDKK",
    "KKDACCDSVNNNNNNNNNNNNNNNNNNNNNNNNNNNNVBDAABDKK",
    "KKDACCDBSVVVVVVVVVVVVVVVVVVVVVVVVVVVVBBDAABDKK",
    "KKDACCADBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDAAABDKK",
    "KKDACCAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDACCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAABDKK",
    "KKDSCCASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASBDKK",
    "KKDSSAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSASSBDKK",
    "KKDBSSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKK",
    "KKKDBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBDKKK",
    ".KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK.",
    "..KKKDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDKKK..",
    "...KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...",
    "....KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const key = { x: 5, y: 21, rows: [
    ".KBBBBK.",
    "KWWWWWWK",
    "KCWWWCBK",
    "KCCCCCBK",
    "KBCCCBBK",
    "KKBBBBKK",
    ".KKKKKK."
  ] };

  const blue = { x: 5, y: 21, rows: [
    ".abbbba.",
    "adWWWnna",
    "acccccba",
    "acccccba",
    "abcccbba",
    "aabbbbaa",
    ".aaaaaa."
  ] };

  const enter = { x: 32, y: 35, rows: [
    "..JJJJ..",
    ".GYYYYJ.",
    "HGYYYYJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HGGGGGJH",
    "HJTTTJJH",
    ".HJJJJH.",
    "..HHHH.."
  ] };

  const readout = { x: 7, y: 9, rows: [
    ".LLLLLYYYYYYYYLLYYYYLLLLLLLLL.",
    "LLLLLYYYYYYYYLLYYYYLLLLLLLLLLL",
    "LLLLLYYYYYYYLLYYYYLLLLLLLLLLLL",
    "LLLLYYYYYYYLLYYYYLLLLLLLLLLLLL",
    "LLLYYYYYYYYLLYYYYLLLLLLLLLLLLL",
    "LLYYYYYYYYLLYYYYLLLLLLLLLLLLLL",
    "LLYYYYYYYLLYYYYLLLLLLLLLLLLLLL",
    ".YYYYYYYLLYYYYLLLLLLLLLLLLLLL."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 8, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(pad);
    const step = Math.floor(t / 8);
    const selected = [1, 9, 7, 6, 11, -1][step];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (row === 3 && col === 3) continue;
        const down = selected === row * 4 + col && t % 8 < 4;
        if (col === 3 && row === 2) paint(enter, 0, down ? 1 : 0);
        else paint(col === 3 || row === 0 ? blue : key, 9 * col, 7 * row + (down ? 1 : 0));
      }
    }
    if (step === 4 || (step < 4 && t % 8 === 3)) paint(readout);
    return canvas;
  };
})();
return calculator_16bit;
}
]);
