window.pixelBatch("821-16bit",[
function(){
const villager_16bit = (() => {
  // 村人　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", V: "#154336",
    N: "#237942", U: "#4db349", s: "#f39964", t: "#ffdab3",
    y: "#9b7d71", w: "#dec0a1"
  };

  const legs = { x: 6, y: 35, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKjjjjjjjjjjjjjjjjjjjjjjKK...",
    "..KKjHHHHHHHHHHHHHHHHHHHHjKK...",
    "..KKjHHHHHHHHHHHHHHHHHHHHjKK...",
    "..KKjHHHHHHHHHHHHHHHHHHHHjKK...",
    "..KKjHJJJJJJHHHHHHHHHHHHHjKK...",
    "..KKjHJJJJJJHHjjjHHJJJJHjjKK...",
    "..KKjHJJJJJJHjjjjHHJJJJHjKKK...",
    "..KKjHHHHHHHHjjjjjHHHHHHjKKK...",
    "..KKjHHHHHHHjjjKjjHHHHHHjKKKK..",
    ".KKKHHHHHHHHHjjKKjjHHHHHHHHKKK.",
    "KKKHOOOOOOOOOHKKKjHOOOOOOOOHKKK",
    "KKjJJJJJJJJJJHjKKjJJJJJJJJJHjKK",
    "KKjHJJJJJJJJHHjKKjHJJJJJJJHHjKK",
    "KKKjHHHHHHHHHjKKKKjHHHHHHHHjKKK",
    ".KKKjjjjjjjjjKKKKKKjjjjjjjjKKK.",
    "..KKKKKKKKKKKKK..KKKKKKKKKKKK..",
    "...KKKKKKKKKKK....KKKKKKKKKK..."
  ] };

  const shirt = { x: 1, y: 24, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKK...........",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "...KKKKyyyyyNNNNIIIIIIIIIIIKKKKKKK.....",
    "..KKKwFFFwwwyNNNIIIIIIIIIIIVKyyyKKK....",
    "..KKwFFFFFwwwyUNNIIIIIIIIIIVwwwwwKKK...",
    ".KKKFFFFFFFwwyyUUFFFFFFFFFUwFFFwwwKK...",
    ".KKwwFFFFFwwwwyUUIFFFFFFFFUFFFFFwwKKK..",
    ".KKwwFFFFwwwwwyHUUFFFFFFFIHwFFFwwwHKK..",
    ".KKwFFFwwwwwwwyHUUIFFFFFFIHwwwwwwwHKK..",
    ".KKHFFwwwwwwwyyHUUIIFFFFIUHwwwwwwwHKK..",
    ".KKKHyyyyyHwwyHUUUUIIFFFIUUHwwwwwHKKK..",
    ".KKHFFFFFFFHyHHUUUUIIFFIIUUHHyytttKKK..",
    ".KKHHtttyyHHHHUUUUUIHOOOHUUUHHFFFttKKK.",
    ".KKKFFFttHHHHjjjjjjHYYYYYHjjjFFFFFttKKK",
    "KKKFFFFFttHHHHHHHHHHOHHHOHHHHtFFFtttHKK",
    "KKHtFFFtttHHHHHHHHHHHOOOHHHHHtttttttHKK",
    "KKHtttttttHNNNNNNNVVHHHHHNNNHHtttttHHKK",
    "KKHHtttttHHVVVVVVVVKKKVVVVVVVHHtttHHKKK",
    "KKKHHtttHHVVVVVVVVKKKKKKVVVVKKHHHHHKKK.",
    ".KKKHHHHHKKKKKKKKKKK.KKKKKKKKKKHHHKKK..",
    "..KKKHHHKKKKKKKKKKK....KKKKKKKKKKKKK...",
    "...KKKKKKK....................KKKKK....",
    "....KKKKK.............................."
  ] };

  const head = { x: -2, y: -2, rows: [
    ".......................KKKK................",
    ".....................KKKKKKKK..............",
    "..........KKKKKK...KKKKKjjKKKKKK...........",
    ".........KKKKKKKKKKKKKjjjjjjKKKKKK.........",
    ".........KKjjjjKKKKKjjjjjjjjjjjKKKK........",
    ".........KKjjjHHjjjjjjjjjjJJJJjjjKKK.......",
    "........KKKjjjHHHHHHjJJJOTTJJJJJjjKKKK.....",
    "......KKKKKjjHHHHHHJJOOTTTTJJJJOOjjKKKK....",
    "....KKKKKjHHHHHHOOOJOOOTTTJJJJJOOOJjjKKK...",
    "..KKKKKjHHHHHOOTTTJOOOOOOJJJJJJJOOOJHjKKK..",
    ".KKKKjjjHHHHOTTTTTOOOOOJJJJJJJJJJOOOHHjKK..",
    ".KKjjjjHHHHOOTTTJOOOOJJJJJJJJJJJHJOOJJjKKK.",
    ".KKKKjjHHHOOOOOJOOJJJJJJJJJJJJJHHHJJJJJjKK.",
    "..KKKjHHHOOOOJJJJJJJJJJJJJHHJJHHHHHHJJJjKK.",
    "..KKjjHHOOJJJJJJJJJJJHJJJHHHJHHHHsHHHJJHKKK",
    ".KKKjHHHHJJJJJJJJJJHHJJHHHFFHHHHHHHHHJJHjKK",
    ".KKjjHHHJJJJJJHJJJHHHHHHHFFFHHFFFtttHHJHjKK",
    "KKKjHHHJJJJJHHJJJHHHtHHFFFFFHFFFFFtttHJjjKK",
    "KKjjHHHJJJJHHHJHHHHttHFFFFFFFFFFFFFttsHjKKK",
    "KKKKjjjJJJJHHJHHHHHttFFFFFFFFFFFFFFFtsjjKK.",
    ".KKKKjJJJJHHHHHHHHtttFFFFFFFFFFFFFFFttjjKK.",
    "..KKjjJJJsttttHHHtttFFFFFFFFFFFFFFFFFtjKKK.",
    ".KKKjHJHsttttttHstttFFFFFFFFFFFFFFFFFtjKK..",
    ".KKjjHHHsstPPttsstttFFFFFFFFFFFFFFFPPPKKK..",
    ".KKKjjHHssstttssPPPttFFFFFFFFFFFFFPPPPPKK..",
    "..KKKKjjHsssssPPPPPPPFFFFFFFFFFFFFFPPPKKK..",
    "...KKKKKjHHsssstPPPtttFFFFHFFFHHFFFtKKKK...",
    ".....KKKKjjHjjsstttttttFFFFHHHFFFFtKKKK....",
    ".......KKKKjjjjsssttttttFFFFFFFFFsKKK......",
    "........KKKKjjjjjsstttttttFFFFFtKKKK.......",
    "..........KKKKjjjjssssstttttsssKKKK........",
    "...........KKKKKKKKKKKsssssKKKKKK..........",
    ".............KKKKKKKKKKKKKKKKKKK...........",
    ".....................KKKKKKK..............."
  ] };

  const eyes = { x: 17, y: 15, rows: [
    "..............KK.",
    ".KKK.........KWWK",
    "KKWWK........KWWK",
    "KKWWK........KKKK",
    "KKKKK........KKKK",
    "KKKKK........KHHK",
    "KHHHK.........KK.",
    ".KKK............."
  ] };

  const blink = { x: 17, y: 18, rows: [
    "...............KKK",
    "KK..KK.......KKKKK",
    "KKKKKK.......KKK..",
    ".KKKK............."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lift = Math.round(Math.sin(t * Math.PI / 15));
    paint(legs);
    paint(shirt, 0, lift);
    paint(head, 0, lift);
    paint(t === 14 || t === 15 || t === 48 || t === 49 ? blink : eyes, 0, lift);
    return canvas;
  };
})();
return villager_16bit;
},
function(){
const child_16bit = (() => {
  // 子ども　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#352034", H: "#572c29",
    J: "#7e402b", O: "#b6643f", T: "#eca270", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", b: "#2a56ae", c: "#258ee8",
    s: "#f39964", t: "#ffdab3"
  };

  const shoes = { x: 5, y: 32, rows: [
    "......KKKKK........KKKKK........",
    ".....KKKKKKK......KKKKKKK.......",
    "....KKKsssKKK....KKKsssKKK......",
    "...KKKsFFFsKKK..KKKsFFFsKKK.....",
    "...KKHttttsHKK..KKHttttsHKK.....",
    "...KKHttttsHKK..KKHttttsHKK.....",
    "...KKHttttsHKK..KKHttttsHKKKK...",
    "..KKKHttttsHKKK.KKHttttsHKKKKK..",
    ".KKKEEEEEEEEEKKKKKHsEEEEEEEEKKK.",
    "KKKEPPPPPPPPPEKKKKKEPPPPPPPPEKKK",
    "KKMRRRRRRRRRREMKKKMRRRRRRRRREMKK",
    "KKMERRRRRRRREEMKKKMERRRRRRREEMKK",
    "KKKMFFFFFFFFFMKKKKKMFFFFFFFFMKKK",
    ".KKKMMMMMMMMMKKK.KKKMMMMMMMMKKK.",
    "..KKKKKKKKKKKKK...KKKKKKKKKKKK..",
    "...KKKKKKKKKKK.....KKKKKKKKKK..."
  ] };

  const toes = { x: 5, y: 30, rows: [
    "......KKKKK........KKKKK.........",
    ".....KKKKKKK......KKKKKKK........",
    "....KKKsssKKK....KKKsssKKK.......",
    "...KKKsFFFsKKK..KKKsFFFsKKK......",
    "...KKHttttsHKK..KKHttttsHKK......",
    "...KKHttttsHKK..KKHttttsHKK......",
    "...KKHttttsHKK..KKHttttsHKK......",
    "..KKKHttttsHKK..KKHttttsHKKK.....",
    ".KKKKHsMMMsHKK..KKHsttMMMKKKK....",
    ".KKMRPPPPRMMKKKKKKMRPPPPRMMKKKK..",
    "KKKMRRRRRRRRMKKKKKMRRRRRRRRMKKKK.",
    "KKMMRRRRRRRRRRMKKMMRRRRRRRRRRMKKK",
    "KKMMFFMRRRRRRRRMKMMFFMRRRRRRRRMKK",
    "KKKKMMFFMMMRRRMMKKKMMFFMMMRRRMMKK",
    ".KKKKKMMFFMMMMMMKKKKKMMFFMMMMMMKK",
    "...KKKKKMMFFMMMMKKKKKKKMMFFMMMMKK",
    ".....KKKKKKKKKKKKK..KKKKKKKKKKKKK",
    ".......KKKKKKKKKK.....KKKKKKKKKK."
  ] };

  const jumper = { x: -2, y: 21, rows: [
    "...........KKKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK...........",
    ".......KKKKKJJJJJJJJJJJJJJJJJJKKKKK.........",
    ".....KKKKKJGGGGGGGGGGGGGGGGGGGJJKKKKK.......",
    "...KKKKKJGGGGGGGGGGGGGGGGGGGGGGGJJKKKK......",
    "..KKKKJGGGGGGGGGYYYYYGGGGGGGGGGGGGJJKKK.....",
    "..KKJGGGGGGGGGGGYYYYYYYYYYGGGGGGGGGJJKKK....",
    "..KKKJGGGGGGGGGYYYYYYYYYYYYGGGGGGGGGGJKKK...",
    "..KKKtttGGGGJGGYYYYYYYYYYYYYGGGGGGGGtttKKK..",
    ".KKKFFFttJJJJGYYYYYYYYYYYYYYGGGGGGGFFFttKKK.",
    "KKKFFFFFttKJGGYYYYYYYYYYYYYYYGGJGGFFFFFttKKK",
    "KKHtFFFtttHJGGGGGGGGGGGGGGGGGGGJJHtFFFtttHKK",
    "KKHtttttttHJJJJJJJJJJJJJJJJJJJJJKHtttttttHKK",
    "KKHHtttttHHJJJJJJJJJJJJJJJJJJJJJJHHtttttHHKK",
    "KKKHHtttHHKbbccccccbbKKbbcccccbbKKHHtttHHKKK",
    ".KKKHHHHHKKbbbbbbbbbKKKKbbbbbbbbbKKHHHHHKKK.",
    "..KKKHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const bob = { x: -1, y: -2, rows: [
    "..................KKKKKKKKK...............",
    "............KKKKKKKKKKKKKKKKKK............",
    "...........KKKKKKKKjjjjjjjKKKKKKK.........",
    "..........KKKjjjjjjjJJJJJJjjjKKKKKK.......",
    "........KKKKjJJJJJJJJJJJJJJJjjjjKKKK......",
    ".......KKKKjJJJJJJJJJJJHHHHHHHHjjjKKK.....",
    "......KKKjjJJJJJHHHHHHHHHHHHHHHHjjjKK.....",
    ".....KKKjjJJJJHTTJJJJJHHHHHHHHJJHHjKKK....",
    "....KKKjjJJJHTTTTJJJHHHHHHHHHHJJJHHjKKK...",
    "....KKjjjJHTTHHHHHJJHJJJJJJHHHHHJJHHjKKK..",
    "...KKKjjJOOTHHHHJJJJHJJJJJJHHHHHHHHHjjKK..",
    "..KKKjjJOOOHHHJJJJJHHHHHHHHHHHHHHHHHHjKKK.",
    "..KKjjJJOHHHHHJJJHHHHHHHHHHHHHHHHHHHHHjKK.",
    ".KKKjJJOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK.",
    ".KKjjHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK.",
    ".KKjjHHHHHHHHHHHHHHHHHHHHHHHFHHHHHHHHHHKK.",
    ".KKjjHHHHHHHHHHtHHHHHHFFFFFFFFFFFFFFsHHKK.",
    ".KKjHHHHHHHHHHHtttKKKFFFFFFFFFFFKKFFtsjKK.",
    ".KKjHHjHHHHHHHtttKKWWKFFFFFFFFFKWWKFtsjKKK",
    ".KKjHHjjjHstsHtttKKWWKFFFFFFFFFKWWKFFtHjKK",
    "KKKjHHjjjstttstttKKKKKFFFFFFFFFKKKKFFtHjKK",
    "KKjjHHjjstttttsttKKKKKFFFFFFFFFKKKKFFtHjKK",
    "KKjjHHjjsstttssttKHHHKFFFFFFFFFKHHKFtHHjKK",
    "KKjHHHHjssstssPPPtKKKFFFFFFMFFFFKKPPPHHjKK",
    "KKjHHHHjjsssPPPPPPPFFFFFFFMMMFFFFPPPPPHjKK",
    "KKjHHHHjjjssstPPPtttFFFFFMMMMMFFFFPPPHHjKK",
    "KKjjHHHjjjjjjstttttttFFFFFPPPFFFFFtHjjjjKK",
    "KKKjjjHjjjjjjjsstttttttFFFFMFFFFtjjjjjjKKK",
    ".KKKjjjjjjjjjjjssstttttttFFFFFtsjjjjjKKKK.",
    "..KKKKjjjjjjjjjjjssssstttttsssKKKKKKKKKK..",
    "...KKKKKKjjjjjjKKKKKKsssssKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKK....KKKKKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const rise = pulse(t, 6, 10, 19, 25);
    const y = Math.round(-3 * rise + pulse(t, 24, 26, 27, 30));
    const bounce = pulse(t, 8, 11, 12, 16) + pulse(t, 23, 28, 29, 34);
    paint(rise < .5 ? shoes : toes);
    paint(jumper, 0, y);
    bend(bob, (j, row) => row > 21 && row < 28 ? -bounce : 0, y - 2 - Math.round(bounce));
    return canvas;
  };
})();
return child_16bit;
},
function(){
const farmer_16bit = (() => {
  // 農家　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2cd", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", s: "#df8d56",
    t: "#ffbd83"
  };

  const farmer = { x: 1, y: 7, rows: [
    "........KKKKKKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKjjjjjjjjjjsssssjjjjjjjKKK....",
    ".....KKKjjjjjjjsssssssssssssjjjjKK....",
    ".....KKjjjjjjsssssssssssssssssjjKKK...",
    "....KKKjjjJJJJJJJJJJJJJJJJJJJJsHjKKK..",
    "...KKKjjjJJJJJJJJJJJJJJJJJJJJJJsHjKK..",
    "..KKKjHHJJJJJJJJJJJJJJJJJJJJJJJJsjKKK.",
    "..KKjjHHJJJJJJJJJJJJJJJJJJJJJJJJssjKK.",
    "..KKjjHJJJJJJJJJJJJJJJJtJJJtttJJJsjKKK",
    "..KKjjJJJJJJJJJJJtJJJtttJJJtttKKttHjKK",
    "..KKKjHJJJJJJJJJtKKKtttttJtttKWWKtsjKK",
    "...KKjjHstsJJJJtKKWWKttttttttKWWKttKKK",
    "...KKjjstttsJtttKKWWKttttttttKKKKttKK.",
    "...KKjstttttstttKKKKKttttttttKHHKttKK.",
    "...KKKsstttsstttKHHHKtttttttttKKPPPKKK",
    "....KKssstssstHPPKKKtttttttttttPPPPPKK",
    "....KKjsssssPPPPHPPtttttttttHtttPPPKKK",
    "....KKKjssssstPPPttttttHttHHttttKKKKK.",
    "...KKKKKjjjjssttttttttttHHtttttKKKKK..",
    "..KKKKKSSjjjjssstttttttttttttsKKK.....",
    "..KKAAAAAAjjjjjssssstttttsssjSSKKK....",
    ".KKKACWWCCASSccaAAAsssssAaccaASBKK....",
    ".KKAACWWCCAASccaAAAAAAAAAaccaASBKK....",
    ".KKAACCCCCAASBGbbbbbbbbbbbGaaASBKK....",
    ".KKAAAAAAAAASBGGcccccccccGGGaASBKK....",
    ".KKBAAAAAAASSBGcccccccccccGbaASBKK....",
    ".KKKBSSSSSBSBccccaddddddcccbaSSBKK....",
    ".KKBWWWWWWWBBccccacccccccccbaSBKKK....",
    ".KKBBtttSSBBcccccacccccccccbaBaKK.....",
    ".KKKFFFttBBabccccaaaaaaaccbbabaKK.....",
    "KKKFFFFFttbaabbbbbbbbbbbbbbaabaKKK....",
    "KKHtFFFtttHbaaaaaaaaaaaaaaaabbbaKK....",
    "KKHtttttttHbcccccaaKaabbccccbbbaKK....",
    "KKHHtttttHHbbbbbbaaKKaabbbbbbbbaKK....",
    "KKKHHtttHHaaaaaaaaKKKKaaaaaaaaaaKK....",
    ".KKKHHHHHjjjjjjjjjKKKKjjjjjjjjjKKK....",
    "..KKKHHHKjJJJJJJHjKKKKjJJJJJJHjKKK....",
    "...KKKKKKjJJJJJJHjKKKKjJJJJJJHjKKKK...",
    "....KKKKKjHHHHHHHHKKKKjHHHHHHHHHHKKK..",
    "......KKKHOOOOOOOOHKKKjHOOOOOOOOOHKKK.",
    "......KKjJJJJJJJJJHjKKjJJJJJJJJJJHjKK.",
    "......KKjHJJJJJJJHHjKKjHJJJJJJJJHHjKK.",
    "......KKKjHHHHHHHHjKKKKjHHHHHHHHHjKKK.",
    ".......KKKjjjjjjjjKKKKKKjjjjjjjjjKKK..",
    "........KKKKKKKKKKKK..KKKKKKKKKKKKK...",
    ".........KKKKKKKKKK....KKKKKKKKKKK...."
  ] };

  const hat = { x: -2, y: -1, rows: [
    ".......................KKKKK...................",
    "..................KKKKKJJJJJKKKK...............",
    "................KKJJJJJGGGGGGJJJKK.............",
    "..............KKJJGGGGGYYYYYGGGGJJK............",
    ".............KJJJGYFFFFFYYYYYYYGGGJK...........",
    "............KJJGGYYYYYYYYYYYYGGGGGGJK..........",
    "............KJGGGYYYYYYYYYYGGGGTTTGGJK.........",
    "...........KJJGTTTYYYYYYYYYGGGGGGGGGJJK........",
    "...........KJGGYYYYYYGGGGGGGGGGGGGGGGJK........",
    "...........KJGGHHHHHHHHHHHHHHHHHHGGGGJK........",
    "........KKKHHHHHTTTTTTTTTTTTTTTJJJJHHHJK.......",
    "....KKKKTTTTGGGGGGGGGGGGGGGGGGGGGGTTTTTKKKK....",
    "..KKTTTTGGFFFFYYGGGGGGGGGGGGGGGGGGGGGGGGTTTKK..",
    ".KTTGGYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGTK.",
    "KTGGGGYYYYYYGGGGGGGGGGGGOOOOOOOOGGGGGGGGGGGGGTK",
    "KHTGGGGGGGGGGGGOOOOOOOOOTTTTTTTTTTTTTTJJJJJTTHK",
    ".KHHJJJJJGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHK.",
    "..KKHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHHKK..",
    "....KKKKHHHHHHHHTTTTTTTTTTTTTTTHHHHHHHHKKKK....",
    "........KKKKKKKKHHHHHHHHHHHHHHHKKKKKKKK........",
    "................KKKKKKKKKKKKKKK................"
  ] };

  const rest = { x: 27, y: 26, rows: [
    "....KKK......",
    "...KSSSK.....",
    "..KAAAAAK....",
    ".KAWWCAAAK...",
    ".KCWWCCAAK...",
    "KBACCCAAABK..",
    "KBAAAAAAABK..",
    "KBAAAAAAABK..",
    ".KBAAAAABK...",
    ".KBBSStttK...",
    "..KBBFFFttK..",
    "...KFFFFFttK.",
    "..KHtFFFtttHK",
    "..KHtttttttHK",
    "..KHHtttttHHK",
    "...KHHtttHHK.",
    "....KHHHHHK..",
    ".....KHHHK...",
    "......KKK...."
  ] };

  const elbow = { x: 27, y: 24, rows: [
    ".............KKK....",
    "............KtttK...",
    ".....KKK...KFFFttK..",
    "..KKKSSSKKKFFFFFttK.",
    ".KAAAAAAASHtFFFtttHK",
    ".KACWWCCCCHtttttttHK",
    "KAACWWCCCCHHtttttHHK",
    "KAACCCCCCCCHHtttHHK.",
    "KAAAAACCCCBBHHHHHK..",
    "KBAAAABBBBBBBHHHK...",
    ".KAAAABBBBBBKKKK....",
    ".KBBBSSSBBBK........",
    "..KBBBBBBBK.........",
    "...KKBBBKK..........",
    ".....KKK............"
  ] };

  const reach = { x: 27, y: 11, rows: [
    "............KKK....",
    "..........KKtttK...",
    ".........KtFFFttK..",
    "........KtttFFFttK.",
    ".......KtttttFtttHK",
    "........KttttttttHK",
    "........KHttttttHHK",
    ".........KHHtttHHK.",
    "..........KHHHHHK..",
    "..........KHHHHHK..",
    "..........KHttsHK..",
    "..........KHttsHK..",
    "..........KHttsHK..",
    "..........KHttsHK..",
    ".....KKK..KHttsHK..",
    "..KKKSSSKKKHttsHK..",
    ".KAAAAAAASKHttsHK..",
    ".KACWWCCASSHsssHK..",
    "KAACWWCCABWHsssHK..",
    "KAACCCCBWWWHsssHK..",
    "KAAAAABWWWWHHHHHK..",
    "KBAAAABWWWWHHHHHK..",
    ".KAAAABWWWBHHHHHK..",
    ".KBBBSBBBBBBBKKK...",
    "..KBBBBBBBBKK......",
    "...KKBBBKKK........",
    ".....KKK..........."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const tip = pulse(t, 13, 18, 28, 34);
    paint(farmer);
    if (t < 9 || t >= 39) paint(rest);
    else if (t < 12 || t >= 35) paint(elbow);
    tilt(hat, 8, 14, -.105 * tip, 0, -2);
    if (t >= 12 && t < 35) bend(reach, (j, y) => (31 - y) * tip * .025, -Math.round(3 * tip));
    return canvas;
  };
})();
return farmer_16bit;
},
function(){
const merchant_16bit = (() => {
  // 商人　12fps・50コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#ac5734", O: "#d58041", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", s: "#ffad64", t: "#ffdab3"
  };

  const feet = { x: 6, y: 38, rows: [
    "......KKKKKKKKKKKKKKKKK..........",
    ".....KKKKKKKKKKKKKKKKKKK.........",
    "....KKKHHHHHHHHHHHHHHHKKK........",
    "...KKKHJJJJJJJJJJJJJJHHKKK.......",
    "..KKKHJJJJJJJJJJJJJJJJHHKKK......",
    "..KKjJJJJJJJJJJJJJJJJJJHjKK......",
    "..KKjHJJJJJJJJJJJJJJJJHHjKKKKK...",
    "..KKKjHJJJJJJJJJJJJJJHHjKKKKKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHOOGGGGGOOHjjjjjHOOOGGGGOOHKKK",
    "KKjHJJJJJJJJHHjKKKjHJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHjKKKKKjHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjKKK.KKKjjjjjjjjjKKK.",
    "..KKKKKKKKKKKKK...KKKKKKKKKKKKK..",
    "...KKKKKKKKKKK.....KKKKKKKKKKK..."
  ] };

  const coat = { x: 3, y: 23, rows: [
    "........KKKKKKKKKKKKKKKKKKKK.........",
    ".......KKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKffffffffffffffffffKKKKK.....",
    "...KKKKKfffgggggggggggggggfKKKKKKK...",
    "..KKKKggggggggggggggggggggffgggKKKK..",
    ".KKKhiiihhhgggggggggghhhhhhhhhhhgKKK.",
    ".KKhiiiiihhhggggggggghhhhhiiiiihggKK.",
    "KKKiiiiiiihhggggggggghhhhhiiiiihhgKKK",
    "KKhhiiiiiGhhhgggggggghhhhhiiiiihhgfKK",
    "KKhhhiiiGGGhhgfgggggghhhhhhhhhhhhgfKK",
    "KKhhhhhhGGGGGgfgggggghhhfhhhhhhhggfKK",
    "KKfhhhhGGGGGGGfgggggghhhhhhhhhhhgfKKK",
    "KKKhhhhhGGGGGGGgggggghhhhfffgggfffKK.",
    ".KKfhhhhhGGGGGggggHORRRHhhfffffffKKK.",
    ".KKKffgggggGGGYYYHYPPPEYHGGGfffGKKK..",
    ".KKKffffffffGGGGGHOMEEEMHGGGGGGGKK...",
    ".KKffgGfffGGGGGGGHHOEEEHHGGGGGGGKK...",
    ".KKffgHHHHHHHHHHHHHHHMHHHHHHHHHHKK...",
    ".KKffgggggggggggggggghhhhhhgggffKK...",
    ".KKfffggggggggggggggghhhhgggggffKK...",
    ".KKffffTTTTTYYYYYYYYYTTTTTTTTfffKK...",
    ".KKKfffTTTTTTTTTTTTTTTTTTTTTTfffKK...",
    "..KKKKfffffffffffffffffffffffKKKKK...",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };

  const merchant = { x: 5, y: 7, rows: [
    "................KKKKKK.............",
    "............KKKKJOOOOOKKKK.........",
    "..........KKJOOOOOOOOOOOOOKK.......",
    "........KKJOOOOOOOOOOOOOOOOOKK.....",
    ".......KJOOOOOOOOOsssssOOOOOOOK....",
    "......KJOOOOOOsssssssssssssOOOOK...",
    ".....KJJOOOOKKKKKKssssssssKKKKKK...",
    "..KKKJJOOOssKKKKKKssssssssKKKKKOK..",
    ".KjjjJJOOsssssssssssssssssssssssK..",
    ".KjjsssOOsssssssssssssssssssssssOK.",
    ".KjssssssssssssssssssssssssssssssK.",
    ".KssssssssssssssssssssOOOssssssssK.",
    "KOsssssssOssssssssssstttsssssssssK.",
    "KOsssssssOsssssssssKJsssssJsssssK..",
    "KOOsOOOsOjjjsssssKKKKsssssKKKjjsjK.",
    ".KOYYYGOjjjKKssKHHHHKKJJJKHHHKKjjK.",
    "..KHGGGjjjjjKKKKKKKKKKKKKKKKKKKKKK.",
    "...KGGjjjjjjjKKKKKKKKKsHKKKKKKKKjjK",
    "...KjHjjjHHHHHHHKKKKHHHHHHKKKKKjjjK",
    "....KjjjjjHHHHHHHHHHHHHHHHHHHjjjjjK",
    "....KjjjjjjHHHHHHHHHHHHHHHHHHjjjjK.",
    ".....KjjjjjjHHHOOOHHHHHHHHHjjjjjK..",
    "......KjjjjjjHHHHHHHHHHHHjjjjjjK...",
    ".......KKjjjjjHHHHjjjHJJJjjjjKK....",
    ".........KKjjjjjjjjjjjjHjjjjK......",
    "...........KKjjjjjjjjjjjjjKK.......",
    ".............KKKKKjjjjjjKK.........",
    "..................KKKKKK..........."
  ] };

  const turban = { x: 0, y: -2, rows: [
    "................KKKKKKKKK................",
    "..........KKKKKKKKKKKKKKKKKKKKK..........",
    "........KKKKKKKKKCCCCCCCKKKKKKKKK........",
    "......KKKKKCCCCCWWWWWWWWCCCCCCKKKKK......",
    "....KKKKKCCCWWWWWWWWWWWCCCCCCCMMKKKKK....",
    "...KKKKCCCWWWWWWWWWWWCCCCOOOMMRRRMKKKK...",
    "..KKKCCCWWWWWWWWWWWWCCCCGGGGGRRRRRRMKKK..",
    ".KKKCCCWWWWWWWWWWWCCCCCGYRRRGGRRRRMCCKKK.",
    ".KKACWWWWWWWWWWWCCMMRRRYYPRRGGRRMMCCCAKK.",
    "KKKCWWWWMMRRPPPPRRRRRRHGPPPRMGHMMCCCCCKKK",
    "KKARRRRRPPPPRRRRRRRRRRHGMPRRMGHCCCCSSCAKK",
    "KKARRRRRRRRRRRRRRRRRRMHGMRRRMGHCCCSSCCAKK",
    "KKARRRRRRRRRRMMMMMMMMMMHGMMMGHCCCSSCCAAKK",
    "KKBMMMMMMMMMMMMMMMMMMMMHHOMOHHCSSSCCCABKK",
    "KKKAASCMMMMMMMMMMCCCCCCCHHHHHCSSCCCCAAKKK",
    ".KKBASSCCCCCCCCCCCCCCCCCCHHHSSSCCCAAABKK.",
    ".KKKBASSCCCCCCCCCCCCCCCSSSSSCCCCAAAABKKK.",
    "..KKKBSSSSSSCCCCCCSSSSSCCCCCCCAAAABBKKK..",
    "...KKKKBBASSSSSSSCCCCCCCAAAAAAAABBKKKK...",
    "....KKKKKBBAAAAAAAAAAAAAAAAAAABBKKKKK....",
    "......KKKKKBBBBBBAAAAAAABBBBBBKKKKK......",
    "........KKKKKKKKKBBBBBBBKKKKKKKKK........",
    "..........KKKKKKKKKKKKKKKKKKKKK..........",
    "................KKKKKKKKK................"
  ] };

  const look = { x: 17, y: 15, rows: [
    ".KKK...........KK.",
    "KKWWK.........KWWK",
    "KKWWK.........KWWK",
    "KKKKK.........KKKK",
    "KHHHK.........KHHK",
    ".KKK...........KK."
  ] };

  const smile = { x: 17, y: 18, rows: [
    "..KK............KK",
    "KKKKKK........KKKK",
    "KKKKKK........KKK."
  ] };

  const hands = { x: 8, y: 27, rows: [
    ".......................KKK.......",
    "...............KKKKK..KOOOK......",
    ".............KKOOOJJKKtttOOK.....",
    "....KKK.....KOtttttOJtttttOOKK...",
    ".KKKfffKK..KOOttttssOJtttOOOHfKK.",
    "KfhhhggffKKKOOttssssOJHOOOOOHfffK",
    ".KhhhhhggGGKOOsssssOOJHOOOOHHGffK",
    ".KfghhhhhGGfHOsssOOOJHHOOOHHGGfK.",
    "..KfgghhhGGgfHHOOOJJHHHHHHHfGGfK.",
    "..KfggggGGGfffHHHHHHHffHHHffGGfK.",
    "...KffggGGgfffffHHHfffffffffffK..",
    "....KKffGGffffffffKKKKKKKfffffK..",
    "......KKKffffKKKKK.......KKKKK...",
    ".........KKKK...................."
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

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    const bow = pulse(t, 8, 17, 22, 34);
    const nod = Math.round(3 * bow);
    paint(feet);
    bend(coat, (j, y) => bow * (42 - y) / 7);
    paint(merchant, nod, nod);
    paint(turban, nod, nod - 3);
    paint(bow > .38 ? smile : look, nod, nod);
    paint(hands, Math.round(2 * bow), 2 - Math.round(pulse(t, 3, 10, 28, 38)));
    return canvas;
  };
})();
return merchant_16bit;
},
function(){
const soldier_16bit = (() => {
  // 兵士　12fps・54コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", s: "#f39964", t: "#ffdab3"
  };

  const boots = { x: 5, y: 32, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKK......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "..KKaaaaaaaaaaaaaaaaaaaaaaKK.....",
    "..KKaaaaaaaaaaaaaaaaaaaaaaKK.....",
    "..KKaabbbbbbbbbbbbbbbbbbaaKK.....",
    "..KKaabbbbbbbbbbbbbbbbbbaaKK.....",
    "..KKaabbbbbbbbbbbbbbbbbbaaKK.....",
    "..KKaabbbbbbbbbaaabbbbbbaaKK.....",
    "..KKaabbbbbbbaaaaabbbbbbaaKK.....",
    ".KKKjHHHHHHjbaaKaajHHHHHHjKKK....",
    ".KKjOOOOOOOOjaaKajHJJJJJHHjKK....",
    ".KKjJJJJJJJHjaKKKjJJJJJJJHjKK....",
    ".KKjjjjjjGGGjaKKKjjjjjjTTTjKK....",
    ".KKjjjjjjGGGjKKKKjjjjjjTTTjKKKK..",
    ".KKjJJJJJJJHjKKKKjHJJJJJHHjKKKKK.",
    "KKKjHHHHHHHHHjKKKjjHHHHHHHHHHjKKK",
    "KKjOOOOOOOOOOOjKKjOOOOOOOOOOOOjKK",
    "KKjHJJJJJJJJHHjKKjHJJJJJJJJJHHjKK",
    "KKjjHHHHHHHHHjjKKjjHHHHHHHHHHjjKK",
    "KKKjjjjjjjjjjjKKKKjjjjjjjjjjjjKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKK..KKKKKKKKKKKKKK.."
  ] };

  const guard = { x: -1, y: -2, rows: [
    "...................KKKKKKKKK..............",
    "............KKKKKKKKKKKKKKKKKK............",
    "..........KKKKKKKKKKBBBBBBBKKKKK..........",
    "........KKKKKBBBBBBAAAASSSBBBKKKKK........",
    "......KKKKKBBBBBAAAAACCCAAASBBBKKKK.......",
    ".....KKKKBBBSAAAACCCCCCCCCAAASBBBKKK......",
    "....KKKBBBSAAACCCWWCCCCCCCCCAAASBBKKK.....",
    "....KKBBBSAAACCWWWWCCCCCAAAAAAAAABBKKK....",
    "...KKKBBSAAACWWWWWCCAAAAAAAAAAAAASBBKKK...",
    "..KKKBBSSAACCWWWCCCAAAAAAAAAAAAAAASBBKK...",
    "..KKBBSSAACCCCCCCCAAAAAAAGGGAAAAAASSBKKK..",
    "..KKBBSAAAAAAAADDDDDDDDDYYYGGDDDDDDDBBKKK.",
    ".KKKBBADDDDDDDDcccbbbbbHYYYGGHbbbbbbbDKKKK",
    ".KKDDDDDDccccccbbbbbbbbHYYYGGHbbbbbbbbDDKK",
    ".KKDbccccbbbbbbbbbbbbbbHHGGGHHbbbbbbbbDDKK",
    ".KKDbbbbbbbbbbbDDDDDDDDDHHHHHDDDDDDDDDDKKK",
    ".KKDbbbbDDDDDDDDBBBBBBBBBHHHDDDDDDDDDDDKK.",
    ".KKDDDDDDDDAABBBDDDDDDDDDDDtttttHHDDDDKKK.",
    ".KKDDDBAAAWAABBDDDDKKKtttttttttttKKtDDKK..",
    ".KKKDDBAAWWWABBDDDKKWWKtttttttttKWWKtHKK..",
    "..KKKDBBDDWDDBBDDDKKWWKtttttttttKWWKttKK..",
    "...KKDDBADDDBBBDDtKKKKKtttttttttKKKKttKK..",
    "...KKDDBAADABBBDttKKKKKtttttttttKKKKttKK..",
    "...KKDDBAAAABBBDttKBBBKtttttttttKBBKtKKK..",
    "...KKDDBBBAABBDDPPPKKKtttttttttttKKttKK...",
    "...KKKDBBBBBBBDDPPPPttttttttttttttttKKK...",
    "...KKKDDDDBBBBDDPPPtttttttHHHHtttttKKK....",
    "..KKKKDDDDDDDDDDstttttttttttttttttKKK.....",
    ".KKKAAAAAAADDDDDssstttttttttttttKKKK......",
    "KKKACCWWWCCAAASCCsssssstttttssBBKKK.......",
    "KKAACCWWWCCAAAASCCCCCsssssCCCCCBaKK.......",
    "KKAACCCCCCCAAAASBWWWWWWWWWCCCCCBaKK.......",
    "KKAAAAAAAAAAAAASBWWWWWWWWCCCCCCBBKK.......",
    "KKBAAAAAAAAAAASBBWWWWWWWCCCCCCSSBKK.......",
    "KKKBAAAAAAAAASBBaWWWWWWCCCCCCCSSBKK.......",
    ".KKBAAAAAAAAAABBaWWWWCCCCCCCCCSBBKKK......",
    ".KKBBBBBBBBBBBBBCCCCCCCCCCCCCSSBaaKK......",
    ".KKKKaBSSSSSBbbaSSCCCCCCCCCSSSBBaaKK......",
    "..KKKBCCCCCCCBaaSSSSSSHOOOHSSSBbaaKKK.....",
    "...KKBSHHHASSBaHHHHHHHYYYYYHHHHHHHDKK.....",
    "...KKBJJJHHSBBHHHHHHHHOHHHOHHHHHHHDKK.....",
    "..KKKJJJJJHHBDDDDDDDDHHOOOHHDDDDDDDKK.....",
    "..KKKHJJJHHHKbbbbbbbaaHHHHHbbbbbbaaKK.....",
    "..KKKHHHHHHHKbaaaaaaaaKabbbbbaaaaaaKK.....",
    "..KKKKHHHHHKKaaaaaaaKKKKaaaaaaaaaaaKK.....",
    "..KKKKKHHHKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKK..KKKKKKKKKKKKK......",
    "....KKKKKKKKK.............................",
    ".....KKKKKKK..............................",
    "......KKKKK..............................."
  ] };

  const rest = { x: 26, y: 25, rows: [
    ".....KKK......",
    "..KKKSSSKK....",
    ".KAAAAAAASK...",
    ".KACWWCCASSK..",
    "KAACWWCCAASK..",
    "KAACCCCCAASBK.",
    "KAAAAAAAAASBK.",
    "KBAAAAAAASSBK.",
    ".KAAAAAAASBK..",
    ".KBBBabbbbaK..",
    "..KBabcccbbaK.",
    "...KabcccbbaK.",
    "...KaabHHHaaK.",
    "....KaJJJHHK..",
    "....KJJJJJHHK.",
    "...KKHJJJHHHKK",
    "...KKHHHHHHHKK",
    "...KKKHHHHHKKK",
    "....KKKHHHKKK.",
    ".....KKKKKKK..",
    "......KKKKK...",
    ".......KKK...."
  ] };

  const out = { x: 26, y: 25, rows: [
    ".....KKK.........KKK....",
    "..KKKSSSKK......KHHHK...",
    ".KAAAAAAASK....KJJJHHK..",
    ".KACWWCCASSK..KJJJJJHHK.",
    "KAACWWCCAASK.KKHJJJHHHKK",
    "KAACCCCCAASBKDKHHHHHHHKK",
    "KAAAAAAAADbbbbKKHHHHHKKK",
    "KBAAAADbbbbbbbbKKHHHKKK.",
    ".KAAAADbbbbbbbbbKKKKKK..",
    ".KBBBSDbbbbbDDDDDKKKK...",
    "..KBBBDDDDDDDDDDDKKK....",
    "...KKBDDDDDDDKKKK.......",
    ".....KKKKKKKK..........."
  ] };

  const salute = { x: 26, y: 11, rows: [
    "..........KK..........",
    ".........KDDKKK.......",
    ".........KDHHDDKKK....",
    "........KDHJJHHDDDKK..",
    ".........KDHHJJJHDDDK.",
    ".........KDDHHHHJJHDK.",
    "..........KDHHHHHHHDK.",
    "...........KDHHHHHDK..",
    "...........KDDHHHHDK..",
    "...........KBDDDDDDBK.",
    "...........KBAAAAASBK.",
    "...........KBSAAASSBK.",
    "...........KBBSSSSBBK.",
    "............KBBBBBBDK.",
    ".....KKK....KDDbccbDK.",
    "..KKKSSSKK..KDDbccbDK.",
    ".KAAAAAAASK.KDDbccbbK.",
    ".KACWWCCASSKKDDbccbbDK",
    "KAACWWCCAASKDDDbccbbDK",
    "KAACCCCCAADDDDbbccbDDK",
    "KAAAAAAADDbbbbbbccbDK.",
    "KBAAAADDbbbbbbbbbbDDK.",
    ".KAAAAADDbbbbbbbbDDK..",
    ".KBBBSSSDbbbbDDDDDK...",
    "..KBBBBBBDDDDDKKKK....",
    "...KKBBBKKKKKK........",
    ".....KKK.............."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const stand = pulse(t, 5, 9, 30, 37);
    const dy = -Math.round(stand);
    paint(boots);
    paint(guard, 0, dy);
    if (t < 7 || t > 34) paint(rest, 0, dy);
    else if (t < 10 || t > 31) paint(out, 0, dy);
    else paint(salute, 0, dy);
    return canvas;
  };
})();
return soldier_16bit;
},
function(){
const swordsman_16bit = (() => {
  // 剣士　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    E: "#bf1c39", R: "#f43c49", P: "#ff8980", j: "#482333",
    H: "#733828", J: "#aa4923", O: "#da712d", T: "#ffb964",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce", V: "#154336",
    Q: "#0b5263", Z: "#10959a", s: "#f39964", t: "#ffdab3"
  };

  const scarf = { x: -10, y: 22, rows: [
    "...........KKK............",
    ".......KKKKMMMKKK.........",
    ".....KKMMMRRRMMMMKKK......",
    "....KMMMRRPPRRREEMMMKKK...",
    "...KMMRPPPRRRRRRRREEEMMKK.",
    "...KMRRRRRRRRRRRRRRREEEMMK",
    "..KMMRRRREERRRRRRREEEEMMMK",
    "..KMRREEEEERRRRREEEEEMMMMK",
    ".KMEEEMMEEEERRMMMMMMMMMMK.",
    ".KMMMMMMEEEEEMMKKKKMMMMMK.",
    "KMMMMKKMMEEMMKK....KKKKK..",
    ".KKKK..KMEMMK.............",
    ".......KMMMK..............",
    ".......KMKK...............",
    "........K................."
  ] };

  const lower = { x: -6, y: 32, rows: [
    "......................KKKKKKKKKKK..........",
    "............KKKKKKKKKKKKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKDDDDDDDDDKK.........",
    "...........KKDDDDDDDDDDDDDDDDDDDKKK........",
    "..........KKKDDBBBBBBBBBBBBBBBBDDKK........",
    "..........KKDDBBBBBBBBBBBBBBBBBDDKKK.......",
    "..........KKDDBBBBBBBBBBBBBBBBBBDDKK.......",
    ".........KKKDBBBBBBBBBBBBBBBBBBBDDKKK......",
    "........KKKDBBBBBBBBBBBDDBBBBBBBBDDKK......",
    "......KKKKKDBBBBBBBBBDDDDDDBBBBBBDDKKK.....",
    ".....KKKKKjHHHHHjBBDDDKDDDDDjHHHHHjDKK.....",
    "....KKKKKjOOOOOOOjDDDKKKDDDjOOOOOOOjKKK....",
    "..KKKKKKHGGGGGGGGjDDKKKKKDDjGGGGGGGGDKK....",
    ".KKKKKKHHjJJJJJJHjDKKK.KKKKjJJJJJJHjDKKK...",
    "KKKKKKHHHjJJJJJJHjKKK...KKKjJJJJJJHjKKKKK..",
    "KKGGHHHHHHHHHHHHHjKK.....KKjHHHHHHHHHHHKKK.",
    "KKGGGHHHOOOOOOOOOHKKK....KKjHOOOOOOOOOOHKKK",
    "KKKGGHjHJJJJJJJJHHjKK....KKjHJJJJJJJJJHHjKK",
    "KKKGGGKjHHHHHHHHHjKKK....KKKjHHHHHHHHHHjKKK",
    "KKKKGGKKjjjjjjjjjKKK......KKKjjjjjjjjjjKKK.",
    "KKKKKKKKKKKKKKKKKKK........KKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKK..........KKKKKKKKKKKK..."
  ] };

  const hero = { x: -6, y: -3, rows: [
    "........................KKK..................",
    "......................KKKKKK.................",
    ".....................KKKKjKK...KKKK..........",
    "............KKKK....KKKjjjKKKKKKKKKK.........",
    "...........KKKKKKKKKKKjjHjKKKKKKjjKK.........",
    "...........KKjjKKKKKKjjHJjKKjjjjjjKK.........",
    "...........KKjjjjKKjjjHJJjjjjjHHjjKK.........",
    "...........KKjjjjjjjjHJJJjjjHHJHjKKKKKK......",
    "...KKKKKK.KKKjjJHjjjHJJJJjHHJJJHjjKKKKKKKK...",
    "..KKKKKKKKKKjjjJJJHHJJTTHHHJJJJjjjjjjjKKKKK..",
    "..KKjjjjKKKKjjjJJJJJJTTTHHJJJJHOOOjjjjjjjKK..",
    "..KKKjjjjjjjjjjjJJJJJTTJJJJJJJHOOOOOOHHjKKK..",
    "...KKjjHHHHHjjjjJJJJTTTJJJJJJJJJJOOOOJjjKK...",
    "...KKKJJJJJHHHHHJJJJTTJJJJJHHHJJJJJHHHjKKK...",
    "....KKjjJJJJJJJJJJJJJJJJJJHHHHHHHHHHHjjjKKK..",
    ".KKKKKKjjHJOOOOOOJJJJJHJJJHHHHHHFHHHHHjjjKK..",
    "KKKKKjjjjHHOOOOOOJJJJHJJJHHFFHHHFFHHHHHHjKKK.",
    "KKjjjjjHHHHJJJJJJHJHHHJJHHFFFHHFFFHHHHHHHjKKK",
    "KKKjjHHHHJJJJJHHHJJHHHHHHFFFFHFFFHHHHHjjjjjKK",
    ".KKKKjjHJJHHsHHHHJHHHHHHHHFFFFFFFHHWKtsjKKKKK",
    "..KKKKjjjjHHHHHHJHHHKKWHHHFFFFFFFKWWKFtKKKKK.",
    "....KKKKjjHsttHHHHHtKKWWKFFFFFFFFKKKKFtKK....",
    "...KKKjjjHstttttHHttKKKKKFFFFFFFFKKKKFtKK....",
    "...KKjjjHHsstttsstttKKKKKFFFFFFFFKQQKtKKK....",
    "...KKKjjjHssstsssPPPKQQQKFFFFFFFFFKKFtKK.....",
    "....KKKjjjjsssssPPPPPKKKFFFFFFFFFFFFtjKK.....",
    ".....KKKjjjjsssssPPPttttFFFHHHHFFFFtjKKK.....",
    "......KKKjjjjjjHsstttttttFFFFFFFFFtjKKK......",
    ".......KKKjjjjjjjssstttttttFFFFFtsRKKK.......",
    "......KKKZZZMjjjjjjssssstttttsssjRMMKK.......",
    "......KKZZZZZMMMRRRjjjjsssssRRRPPRMMKK.......",
    ".....KKKZZZZZZMMMMRRRRRRRRRRRPPRRMMMKK.......",
    ".....KKZZZZZZZZMMMMMMRRRRRRPPRRMMMMQKK.......",
    ".....KKZZZZZZZZZMMMMMMMMMRRRRMMMMZZQKKK......",
    ".....KKZZZZZZZZZZZQMMMMMMMMMMMMZZZZQVKK......",
    ".....KKVZZZZZZZZZQQVHHHHOMMMMZZZZZZQVKK......",
    ".....KKKZZZZZZZZZQVHHHJJJOVZZZZZZZQQVKK......",
    "......KKVjHHHHHjQVVHJJJJJJJZZZZZZZQVKKK......",
    "......KKjOOOOOOOjVHHHHJJHOOVVVQQQVVVKK.......",
    "......KKjHtttJHHjKKKKKKHYYYYVVVVVVVKKK.......",
    "......KKjFFFttHjjHHHHHHHOHHOHHVVVKKKK........",
    ".....KKKFFFFFttjKKKKKKKHHOOHHKKKKKKKK........",
    ".....KKHtFFFtttHZZZZVVVVHHHHZZZZZZVKKK.......",
    ".....KKHtttttttHZZZVVVKVVVVVVZZZZZVVKK.......",
    ".....KKHHtttttHHVVVVVKKKKVVVVVVVVVVVKK.......",
    ".....KKKHHtttHHVVVVKKKKKKKKKKKVVVVVVKK.......",
    "......KKKHHHHHKKKKKKKK..KKKKKKKKKKKKKK.......",
    ".......KKKHHHKKKKKKK.........KKKKKKKK........",
    "........KKKKKKK..............................",
    ".........KKKKK..............................."
  ] };

  const weapon = { x: 23, y: 5, rows: [
    "..........................K.",
    "........................KKDK",
    "......................KKDDDK",
    "....................KKDDDWDK",
    "...................KDDDWWADK",
    "..................KDDWWWWADK",
    "..................KDWWWWAAK.",
    ".................KDDWWWASDK.",
    "................KDDWWWWSSDK.",
    "................KDWWWWASADK.",
    "...............KDDWWWACSDK..",
    "..............KDDWWWWCSADK..",
    "..............KDWWWWACSDK...",
    ".............KDWWWWACSDK....",
    "............KDDWWWWCSADK....",
    "............KDWWWWSCSDK.....",
    "...........KDWWWWACSDK......",
    "..........KDDWWWWCSAK.......",
    "..........KDWWWWSCSDK.......",
    ".........KDWWWWACSDK........",
    "........KDDWWWWCSDK.........",
    "....KKK.KDWWWWSCSDK.........",
    "...KYGHKDWWWWACSDK..........",
    "...KGYYGGGGWWSSDK...........",
    "...KHGGYYYGGSSSDK...........",
    "....KHHYYYGGHSDK............",
    ".....KHYYYGGHDK.............",
    "....KtttGGGHHHKK............",
    "...KFFFttHHHGGGHK...........",
    "..KFFFFFttHHGGGGHK..........",
    ".KHtFFFtttHKHHGGHK..........",
    ".KHtttttttHKKKHHHK..........",
    ".KHHtttttHHK..KKK...........",
    "KGGHHtttHHK.................",
    "KGGGHHHHHK..................",
    ".KGGGHHHK...................",
    "..KKGGKK....................",
    "....KK......................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 15, 1, 1);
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
    const t = frame % 48;
    const breath = Math.sin(t * Math.PI / 24);
    const y = Math.round(breath);
    tilt(scarf, 11, 27, .14 * Math.sin(t * Math.PI / 12), 0, y);
    paint(lower);
    paint(hero, 0, y);
    tilt(weapon, 29, 36, .072 * breath, 0, y);
    return canvas;
  };
})();
return swordsman_16bit;
},
function(){
const wizard_16bit = (() => {
  // 魔法使い　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#7866bc", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", P: "#ff8980", j: "#482333", H: "#733828",
    J: "#aa5128", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", Q: "#0b5263", Z: "#10959a", X: "#3bd7bf",
    a: "#211d53", b: "#394589", f: "#49266a", g: "#7241b1",
    h: "#9c6cfa", i: "#cbb7ff", s: "#f39964", t: "#ffdab3"
  };

  const robe = { x: -1, y: 11, rows: [
    "....................KKKKKKK...............",
    ".................KKKKKKKKKKKKK............",
    "...............KKKKKKsssssKKKKKKK.........",
    "..........KKKKKKKKsssssssssssKKKKK........",
    ".........KKKKKKKsssssssssssSSSSSKKKKK.....",
    "......KKKKKWWWWWWWWWWWWWWWWWWWWWWKKKKK....",
    ".....KKKKKWWWWWWWWWWWWWWWWWWWWWWSBBBKK....",
    ".....KKAAAWWWWWWWWWWWWWWWWWWWWSSSSBBKK....",
    "....KKKAAWWWWWWWWWWWWWWWWWWWSSSSSSSBKK....",
    "....KKBAWWWWWWWWWWWWWWSSSSSSSSSSSSSBKK....",
    "....KKAAWWWWWWWWWWWWtSSStSSSStttSSSSKK....",
    "...KKKAWWWWWWWWSWWSKKKSttSSttttKKttsKK....",
    "...KKBAAWWWWWSSSSSKKWWKtttttttKWWKttKK....",
    "...KKBAAWtWWSSSSStKKWWKtttttttKWWKttKK....",
    "...KKBAAWtttSSSSStKKKKKtttttttKKKKttKK....",
    "..KKKBAAWtttSSSSStKZZZKtttttttKZZKtKKK....",
    "..KKBAAAAWtttSSPPPtKKKtttttttttKKttKK.....",
    "..KKBAAAAWWtttPPPPPtttttttttttttttBKK.....",
    ".KKKBABAAWWWWWSPPPtttttttHHHtttttBKKK.....",
    ".KKBBBBAAWffWAASstttttttttttttttBBKK......",
    ".KKBKBBAAfffGGGBssstttttttttfffGGKKK......",
    ".KKKKBAAfggfffGGGfsssGGGfffffGGGGKK.......",
    "..KKKBAffhgggfffGGGGYZZZGffGGGGGKKK.......",
    "..KKBBffghhhgggfGGGHYXXXGHGGGGffKKK.......",
    "..KKBfffhhhhhhgffffHQXXXQHGGfggffKK.......",
    "..KKKffghhhhhgfffffHHXXXHHTYTfgffKKK......",
    "..KKfffhhhhgggffghhhHHQHHffYTfgfffKK......",
    "..KKffghhgggggfghhhhhHHHhhfYTfggffKKK.....",
    "..KKGGGGGGGGGGfghhhhhhhhhhfTYTfgfffKKK....",
    ".KKKGGGGtttGGGfhhhhhhhhhhhffYTfggfffKK....",
    ".KKffffFFFttfffhhhhhhhhhhhffYTfggfffKKK...",
    ".KKfffHFFFttHffhhhhhhhhhhhhfYTffggfffKK...",
    ".KKKffHFFFttHghhhhhhhhhhhhhfTYTfgggffKKK..",
    ".KKKfgHHtttHHghhhhhhhhhhhhhffYTfggggffKKK.",
    ".KKffGGHHHHHghhhhhhhhhhhhhhffYTfGGGGGGfKK.",
    "KKKfgGGGHHHGGGGhhhhhhhhGGGGGGGGGGGGGGGfKKK",
    "KKfffffgGGGGGGGGGGGGGGGGGGGGGGGGGgffffffKK",
    "KKKKKfffffffffGGGGGGGGGGggggffTTffffffKKKK",
    ".KKKKKKjHJJfffffffffffffffffffffffHjKKKKK.",
    "....KKKKjHHHHHHHjKKKKKKjHHHHHHHHHHjKKKK...",
    "......KKKjjjjjjjKKKKKKKKjjjjjjjjjjKKK.....",
    ".......KKKKKKKKKKK....KKKKKKKKKKKKKK......",
    "........KKKKKKKKK......KKKKKKKKKKKK......."
  ] };

  const sleeve = { x: 26, y: 28, rows: [
    ".....KKKKK.............",
    ".KKKKKKKKKK............",
    "KKKKKKfffKKK...........",
    "KKffffgggfKKK..........",
    "KKfgggghhgfKKKK........",
    "KKfgggghhhgfKKKK.......",
    "KKfggggghhhgffKKK......",
    "KKffggggghhhGGfKKKK....",
    "KKffgggggghGGYgfKKKK...",
    "KKffgggggggGYhhtttKKK..",
    "KKffggggggGGYhFFFttKKK.",
    "KKfffggggGGYgFFFFFttKKK",
    "KKKKfffggGYgHtFFFtttHKK",
    ".KKKKKffGGGgHtttttttHKK",
    "...KKKKKGGfgHHtttttHHKK",
    ".....KKKKKfffHHtttHHKKK",
    ".......KKKKKffHHHHHKKK.",
    ".........KKKKKKHHHKKK..",
    "...........KKKKKKKKK...",
    "..............KKKKK...."
  ] };

  const hat = { x: -7, y: -2, rows: [
    ".............................KKK....................",
    "..........................KKKaaaKKK.................",
    ".......................KKKaaaaaaaaaK................",
    ".....................KKaaaaaaffaaaK.................",
    "....................KaaaaffbbfaaaK..................",
    "...................KaaffbbbbffaKK...................",
    "..................KaafbbbbbffaK.....................",
    ".................KaafbbbbbffaaaK....................",
    "................KaabbggbbffffaaaK...................",
    "...............KaabbgggbbbffffaaaK..................",
    "..............KaabbgggbbbbbffffaaK..................",
    ".............KaafbgggbbbbbbbffffaaK.................",
    ".............KafbbggGGGbbbbbffffaaaK................",
    "............KafbbbbYYYGGGGGGGGGGGGaaK...............",
    "............KafHGGYYgggGGGGGGGGGGGGaaK..............",
    "...........KaGGGGHGiiihGGHGGGGGGGGGGaaK.............",
    "...........KaGGGGHGfhhhfGHBBBBBBBBBBBBaKK...........",
    "..........KafHGGGHHGhhhGHHBBBBBBBBBBBBBBBKKK........",
    ".........KKafBBBBBHHGfGHHBBggggggggggBBBBBBBKKK.....",
    ".......KKBBBBBBBBghHHHHHgggggggggggggggggBBBBBBKK...",
    "....KKKBBBBBBghhhhggHHHggggggggggggggggggggggBBBBKK.",
    "..KKaaBBBBhhhhgggggggggggggaaaaaaaggggggggggggggaaaK",
    ".KaaaBgghhggggggggggaaaaaaaaaaaaaaaaaaaaagggggaaaaK.",
    ".KaaggggggggggaaaaaaaaaaaaaaKKKKKKKKKaaaaaaaaaaaaK..",
    "KaaBBaggggaaaaaaaaaaKKKKKKKK.........KKKKKKaaaaKK...",
    ".KKaaaaaaaaaaaaaKKKK.......................KKKK.....",
    "...KKKKaaaaaKKKK....................................",
    ".......KKKKK........................................"
  ] };

  const tip = { x: 18, y: -2, rows: [
    "....KKKKK..............",
    "..KKaaaaaKKKKK.........",
    "KKaaaggggaaaaaK........",
    "...bbggggggggaaK.......",
    "...bbbbbgggggbaaKK.....",
    "...aaaaabbbbbbbbaaK....",
    "...aaaaaaabbbbbbbaaK...",
    "...KKaaaaaaaaabbbbaaK..",
    ".....KaaaaaaaaaaaaaaaK.",
    "......KKaaaaaaaaaaaaaK.",
    "........KaaaaaaaaaaaaK.",
    ".........KKKKaaaaaaaaaK",
    ".............KKKKaaaaaK",
    ".................KKaaaK",
    "...................KKaK",
    ".....................K."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const cast = pulse(t, 7, 16, 23, 36);
    const sway = Math.sin(t * Math.PI / 14);
    paint(robe);
    tilt(sleeve, 30, 33, -.82 * cast, Math.round(2 * cast), 1);
    paint(hat, 0, -1);
    bend(tip, (j, y) => Math.max(0, y) * sway * .21, -1);
    return canvas;
  };
})();
return wizard_16bit;
},
function(){
const healer_16bit = (() => {
  // 治癒師　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", H: "#733828", J: "#aa5128",
    T: "#ea9647", Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    s: "#f39964", t: "#ffdab3"
  };

  const robe = { x: 1, y: 22, rows: [
    "..........KKKKKKKKKKK................",
    ".........KKKKKKKKKKKKKKKKKKKKK.......",
    "........KKKBBBBBBBBBKKKKKKKKKKK......",
    "........KKBAAAAAAAAAAAAAAAABBKK......",
    "......KKKKBAAAAAAAAAAAANNNNNBKKK.....",
    ".....KKKKBAAANNNNNNUUUUUUUUUUBKK.....",
    ".....KKNNUUUUUUUUUUUUUUUUUUUUUKKK....",
    ".....KKKNNUUUUUUUUUUUUUUUUUUUUUKK....",
    ".....KKKBNNUUUUUUUUUUUUUUUUUUUYKKK...",
    ".....KKBBNNNUUYYUUUUUUUUUUUUYYUUKK...",
    "....KKKBBANNNNUUYYUUUUUUUUYYUUNNKK...",
    "....KKBBBCCCNNNNNUYYUUUUYYUNNNBBKK...",
    "...KKKBBACCCCWNNNNNNYYYYNNNNCABBKK...",
    "...KKBBBACCCCWAAWNNNNNNNNNCCCCABKK...",
    "..KKKBBAACCCCWAAWWWNNNNNNWCCCCABKKK..",
    "..KKBBBACCCCCWAAWWWWWWWNNNCCCCABBKK..",
    "..KKBBAACCCCCAAAWWWWWWWWNNWCCCCABKK..",
    "..KKBBAACCCCWAAAWWWWWWWWNNWCCCCABKKK.",
    ".KKKBAACCCCCWAAAWWWWWWWWNNWCCCCCABKK.",
    ".KKBBAACCCCCAAAAWWWWWWWWNNWCCCCCABKK.",
    ".KKBAAACCCCCAAAAWWWWWWWWNNWWCCCCCBKKK",
    "KKKBNNNUUCCWAAAAWWWWWWWWNNNUUUUCCABKK",
    "KKBANNNNNUUUUAAAWWWUUUUUUNNNNNNNNABKK",
    "KKBBBANNNNNNNUUUUUUNNNNNNNNNNNNNNBKKK",
    "KKKKBBBAANNNNNNNNNNNNNNNNNNNCCABBKKK.",
    ".KKKKKBBBBAAANNNNNNNCCCAAAAAABBBKKK..",
    "...KKKKKBBBBBBBBBBBBBBBBBBBBBBBHKK...",
    ".....KKKKKHJJJJJJHKKKKKHJJJJJJHKKK...",
    ".......KKKKHHHHHHKKKKKKKHHHHHHKKK....",
    ".........KKKKKKKKKK...KKKKKKKKKK.....",
    "..........KKKKKKKK.....KKKKKKKK......"
  ] };

  const hood = { x: 0, y: -1, rows: [
    "...................KKKK..................",
    "...............KKKKBBBBKKKKK.............",
    "............KKKBBBAACCCCBBBBKKK..........",
    "...........KBBBBCCCCCCWWWWWABBBK.........",
    "..........KBBCCCWWWWWWWWWWWWWCABK........",
    "........KKBACCWWWWWWWWWWWWWWWWWCBKK......",
    ".......KBACCWWWWWWWWWWWWWWCCCCCCCBBK.....",
    "......KBBCWWWWWWWWWWWCCCNNNCCCCCCABBK....",
    ".....KBBCWWWWWWWWWWCCNNNUUUNNCCCCCABBK...",
    ".....KBCCWWWWWWWWVNNUUUUUUUUUUUNCCCBBK...",
    "....KBBCWWWWWWWVNUUUUUUUUUUUUUUUUNCCBBK..",
    "....KBCCWWWWWCVNULLUUUUJJJJJUUUUUUNCABK..",
    "...KBBCWWWWWCNUULLLJJTTTTTIIIITJUUUCCABK.",
    "...KBCCWWWWCNULLLLJTTIIIIIIIIIITJJUNCABK.",
    "..KBBCWWWWWNULLLJJTIIFFIIIIIIIIITTUUVABK.",
    "..KBCCWWWWCNULLJTIIFFFFIIIIITTIIITTUUVBBK",
    "..KBCCWWWCNUUUJTIFFFFFIITIITtTTTTTTNNVBBK",
    "..KBCCWWCCNUUUJTIFFFIIITTITFFttTTTTTNNVBK",
    "..KBBWWWCCNUUUJIIIIIITTFTTFFFFFFtTTTNNVBK",
    "..KBBWWCCNUUUJJIFIIITTFFTFFFFFFFFttTNNVBK",
    "..KBBWCCCNUUUJTIFIIITFFFFFFFFFFFFFtJNVBBK",
    "..KBBCCCCNUUUJTFIIIITFFFFFFFFFFFFFttNVBBK",
    "..KBBACCNUUUUJIFIIIITFFFFFFFFFFFFFFtNVBK.",
    "..KBBACCNUUUJJIIIIITTFFFFFFFFFFFFFFtNVBK.",
    "..KBBACCVNUUJJIIIIITFFFFFFFFFFFFFPPPVABK.",
    "..KBBACCCVNUJJTIIIPPPFFFFFFFFFFFPPPPPABK.",
    ".KBBAACCCCNNNJTIIPPPPPFFFFFFFFFFFPPPVBBK.",
    ".KBBAAACCCCNNJTTIIPPPtFFFHFFFHFFFtVVBBK..",
    ".KBAAAACCCCVNNTTIIIITttFFFHHHFFFtJVBBK...",
    "KBBAAAACCCCCVVTTTIIIITttttFFFttsJVBBK....",
    "KBBBBAAAAAAAAVTTTIIIITsstttttssJVBKK.....",
    ".KKBBBBBBAAAAAATTTTTTJJsssssJJJVBK.......",
    "...KKKKBBBBBBBBBJTTTTJJJJJJJJBBKK........",
    ".......KKKKKKKKKJJJTJJJJJJJBKKK..........",
    "................KJJJJJKKKKKK.............",
    ".................KKKKK..................."
  ] };

  const eyes = { x: 20, y: 18, rows: [
    ".KK........KK.",
    "KWWK......KWWK",
    "KWWK......KWWK",
    "KKKK......KKKK",
    "KNNK......KNNK",
    ".KK........KK."
  ] };

  const pray = { x: 19, y: 21, rows: [
    "HH..HH.....HH..HH",
    "HHHHHH.....HHHHHH",
    ".HHHH.......HHHH."
  ] };

  const right = { x: 24, y: 28, rows: [
    "...KKK..........",
    "..KsssK.........",
    ".KHtttHKKK......",
    ".KFFFttKBBK.....",
    ".KFFFttBCCBK....",
    "KHFFFttHNCCBK...",
    "KHtttttHNCCCBK..",
    "KHtttttHNCCCBBK.",
    ".KHtttHNCCCCCBBK",
    ".KHsssHNCCCCCBK.",
    ".KHHHHHNCCCCBBK.",
    ".KBBHNNCCCCCBK..",
    "..KKBNNBBCCBK...",
    "....KKBBBBBBK...",
    "......KKKBBK....",
    ".........KK....."
  ] };

  const left = { x: 6, y: 28, rows: [
    "................KKK....",
    "...............KsssK...",
    "....KK........KtttttK..",
    "...KBBKK.....KtFFFtttK.",
    "..KBBAWBKKK..KFFFFFttK.",
    "..KBWWWWWBBKKHtFFFtttHK",
    ".KBWWWWWWWWABHtttttttHK",
    "KBAWWWWWWWWUNHtttttttHK",
    "KBAWWWWWWWWNUNHtttttHK.",
    "KBAWWWWWWWWNUNHHsssHHK.",
    "KBAWWWWWWWWWNUNHHHHHK..",
    "KBAAWWWWWWWWNUNNHHHK...",
    "KBBAAAWWWAAAANUNNKK....",
    ".KBBAAAAAAAAANNNNK.....",
    "..KBBBAAABBBBBNNNK.....",
    "...KKBBBKKKKKKKKK......",
    ".....KKK..............."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const fold = pulse(t, 8, 21, 43, 55);
    const y = Math.round(Math.sin(t * Math.PI / 17));
    const dx = Math.round(3 * (1 - fold));
    const handY = 3 - Math.round(2 * fold) + y;
    paint(robe);
    paint(hood, 0, y);
    paint(fold > .7 ? pray : eyes, 0, y);
    paint(right, dx, handY);
    paint(left, -dx, handY);
    return canvas;
  };
})();
return healer_16bit;
},
function(){
const thief_16bit = (() => {
  // 盗賊　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    G: "#ffbf2f", Y: "#fff28a", V: "#103630", N: "#19604a",
    U: "#258464", L: "#61c297", s: "#f39964"
  };

  const legs = { x: -2, y: 28, rows: [
    "...........KKKKKK.........................",
    "..........KKKKKKKKKKKKKKK.................",
    "..........KKKKKKKKKKKKKKKKKKK.............",
    ".........KKKKKKKKKKKKKKKKKKKKK............",
    ".........KKKDDDDKKKKKKKKKKKKKKKK..........",
    "........KKKKDDDDDDDDDDDDKKKKKKKKK.........",
    "........KKKDDDDDDDDDDDDDDDDDKKKKKK........",
    ".......KKKKDDDDDDDDDDDDDDDDDDKKKKKKK......",
    ".......KKKDDDDDDBBDDDDDDDDBBDDKKKKKKK.....",
    "......KKKKDDDDBBBBDDDDDDDDBBBBDDKKKKKK....",
    "......KKKDDDBBBBBDDKKKDDDDDBBBBBDKKKKKK...",
    ".....KKKKDDDBBBDDKKKKKKKDDDDDBBBBDKKKKK...",
    "...KKKKHHDDDDDDDKKKKKKKKKKKDDDDBBKKKKKK...",
    "..KKKKHJJHHHHDDKKKKKKKKKKKKDDDDDKKKKKK....",
    ".KKKHHJJJJJHHHHKKKKKKKKKKKKjHHHHHjKKKK....",
    "KKKHHGGJJJJJJHKKKKKK.KKKKKjOOOOOOOjKK.....",
    "KKHHHJJGGJJJHHKKKKK...KKKKjGGGGGGGjKKKKK..",
    "KKHjHHHHHGGHHHjKKK....KKKKjHJJJJHHjKKKKKK.",
    "KKjHJJJJJJJJJHHjKK....KKKKjHHHHHHHHHHHHKKK",
    "KKjHJJJJJJJJJHHjKK....KKKKHOOOOOOOOOOOOHKK",
    "KKjjHHHHHHHHHHjjKK.....KKKjHHHHHHHHHHHHjKK",
    "KKKjjjjjjjjjjjjKKK......KKKjjjjjjjjjjjjKKK",
    ".KKKKKKKKKKKKKKKK........KKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKK..........KKKKKKKKKKKKKK.."
  ] };

  const coat = { x: -8, y: 18, rows: [
    "....................KKKK.............................",
    "...................KKKKKKKKK.........................",
    "...................KKjjKKKKKKKKK.....................",
    "..................KKKjjjjjjKKKKKKKKK.................",
    "..................KKjjjjjjjjjjjKKKKKKKKK.............",
    "...............KKKKKjjjjjjjjjjjjjjjKKKKKKKK..........",
    "...........KKKKKKKKjHHHHHjjjjjjjjjjjjjjKKKKK.........",
    "........KKKKKKKKVVVDDDHHHHHHHHHHHHjjjjjjjjKK.........",
    "......KKKKKKVVVVDDDDDDDJHHHHHHHHHHHHHHHjjjKK.........",
    ".....KKKKVVVVNNDDHHHHDDDJJJJJHHHHHHDDDDDDKKK.........",
    "....KKKVVVNNNUDDOOHHHDDDDJJJJJJJJJHHJJHDDDKKK........",
    "...KKKVVNNUUUDDOOOHHHDDDJJJJJJJJJJJHJJJHDDDKKK.......",
    "...KKVVNUUNNNDOOOHHHHDDJJJJJJJJJJJJHHJJJHDDDKK.......",
    "..KKKVNNNNNNDOOOHHHHDDDJJJJJJJJJJJJHHHJJJHDDKKKKK....",
    ".KKKVNNNHHHDDOOHHHHDDDJJJJJJJJJJJJJDHHHJJJBBDKKKKK...",
    "KKKVNNHJJJJJHDHHHHHDDHHHHHKKHOOOHKKKDHHHJBBHHHDDKKK..",
    "KKVVVHHJJJJJHHDBHHDDKKKKKKJHYYYYYHKKKDHHBHJJJJJHDKKK.",
    "KKKKKHHJJJJJHHDKBDDJJJJJJJKHOjjjOHKKKKHHHHJJJJJHHDKKK",
    ".KKKKHHHHHHHHHDKBKKKKKKKKKKHHOOOHHHjjKDBHHJJJJJHHDKKK",
    "...KKKHHHHHHHDKKKKKKKKKjjjjjHHHHHjjjKKBBHHHHHHHHHDKKK",
    "...KKKKKHHHDDKKKKKKKKKKKKKKKKKjjjjjjKKBBKHHHHHHHDKKKK",
    "....KKKKKKKKKKKKK.....KKKKKKKKKKKKKKKKKKKKKHHHDDKKKKK",
    ".....KKKKKKKKKKK.............KKKKKKKKKKKKKKKKKKKKKKK.",
    "......KKKKKKKKK.........................KKKKKKKKKKK..",
    "........KKKKK............................KKKKKKKKK...",
    "...........................................KKKKK....."
  ] };

  const hood = { x: -1, y: -2, rows: [
    "..........................KKKKKK..............",
    "......................KKKKKKKKKKKK............",
    "...................KKKKKKKKVVVVKKKKKK.........",
    ".................KKKKKKVVVVVNNNVVKKKKKK.......",
    "................KKKKVVVVNNNUUUNNNVVVKKKK......",
    "..............KKKKVVVNNNUUUUUUUUUNNVVVKKK.....",
    "............KKKKKVVNNNUUUUUUUUUUUUUNNVVKK.....",
    "...........KKKKVVVNNUUULLUUUUUUUUNNNNNVKKK....",
    ".........KKKKVVVNNUUULLLLUUUUVVNNNNNNNNVKKK...",
    "........KKKKVVNNUUULLLLLNNNVVVVVVVVNNNNNVKK...",
    ".......KKKVVVNUUULLLLLNNNVVVVVKKKKVVVVNNVKKK..",
    ".......KKVVNNUUUULLLUNNNVVVVKKKKKKKKKKVNNVKKK.",
    "......KKKVNNUUUUUUUUNNVVVVKKKKKKKKKKKKKVNNVKK.",
    "......KKVVNNUUUUUUUNVVVVVKKKKKKKKKKKKKKKVNNKKK",
    ".....KKKVNNUUUUUUNNVVVVKKKKKKKKKOOOKKKKKKVNVKK",
    ".....KKVVNUUUUUNNNVVVKKKKKKKOOOOOOOOOOOKKKVVKK",
    "....KKKVNNUUUNNNNVVVKKKKKKOOsssssssssssOOKKVKK",
    "....KKVVNUUNNNNNVVVKKKKKOOssssssssssssssOKKVKK",
    "...KKKVNNNNNNNNVVVVKKKOOsssssssssssssssssOKVKK",
    "...KKVVNNNNNNNVVVVKKOOsssssssssssssssssssOKVKK",
    "...KKVNNNNNNNVVVVKOOOssssssssssDDDDDDDssssKVKK",
    "..KKKVNNNNNNVVVVKKKOOOsssDDDDDDDDDDDDDDDDDDVKK",
    "..KKVVNNNNNVVVVVKKKKDDDDDDDDDDDDBBBDDDDDDDDVKK",
    "..KKVNNNNNVVVVVKKDDDDDDDDDDDBBBBDKKKKKKKKKVVKK",
    ".KKKVNNNNVNNVVVVKKDDDDDDDDDDDKKKKKKKKKKKKDVKKK",
    ".KKVVNNNNNUUNNVVVVKDDDDDDKKKKKKKKKKKKKKKDKVKK.",
    ".KKVVNNNNNNNUUNNVVVDDDDKKKKKKKKKKKKKKKKDDVKKK.",
    "KKKVNNNNVVVNNNUUNNVVDDDDDKKKKKKKKKKKKKDDVVKK..",
    "KKVVNNVVVVVVNNNNUUNNVDDDDDDDDKKKKKKKDDDVVKKK..",
    "KKVVVVKKKKVVNNNNNNUUNVVDDDDDDDDDDDDDDVVVKKK...",
    "KKKKKKKKKKKKKNNNNNNNNNNNVVVDDDDDDDDDVVKKKK....",
    ".KKKKKK..KKKKKKKNNNNNNNNVVVVVVVVVVVVKKKKK.....",
    "............KKKKKKKKKVNNNVVVVVVVVVKKKKK.......",
    "...............KKKKKKKKKKKKVVVVVKKKKK.........",
    "....................KKKKKKKKKKKKKKK...........",
    "..........................KKKKKKK............."
  ] };

  const left = { x: 21, y: 13, rows: [
    ".................K",
    "KKKK..........KKK.",
    "KKKKKKKK.....KKWK.",
    "..KKKKKK.....KWWK.",
    "..KKWWK......KGGK.",
    "..KKKKK.......KK..",
    "..KGGGK...........",
    "...KKK............"
  ] };

  const right = { x: 22, y: 13, rows: [
    ".................K",
    "KKKK...........KK.",
    "KKKKKKKK......KWWK",
    "...KKKKK......KWWK",
    "...KKWWK......KGGK",
    "...KKKKK.......KK.",
    "...KGGGK..........",
    "....KKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const creep = pulse(t, 12, 28, 35, 50);
    const x = Math.round(3 * creep);
    const y = Math.round(2 * creep);
    paint(legs);
    bend(coat, (j, row) => creep * (43 - row) / 5, y);
    paint(hood, x, y);
    paint(t >= 6 && t < 42 ? right : left, x, y);
    return canvas;
  };
})();
return thief_16bit;
},
function(){
const king_16bit = (() => {
  // 王様　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", Y: "#fff28a",
    F: "#fff2ce", s: "#f39964", t: "#ffdab3"
  };

  const mantle = { x: -6, y: 22, rows: [
    "...............KKKKKKKKKKKKK........................",
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".............KKKMMMMMMMMMMMKKKKKKKKKKKKKK...........",
    ".............KKMMMMMMMMMMMMEEEEEEEEEEMMKKK..........",
    "............KKKMEEEEEEEEEEEEEEEEEEEEEEMMKK..........",
    "............KKMMEEEEEEEEEEEEEEEEEEEEEEMMKKK.........",
    "...........KKKMRRREEEEEEEEEEEEEEEEEEEEEMMKK.........",
    "..........KKKMMRRRRRRREEEEEEEEEEEEEEREEMMKKK........",
    "..........KKMMERRRRRREEEEEEEEEEEEEEERREEMMKK........",
    ".........KKKMMRRRRRRREEEEEEEEEEEEEEEEREEMMKKK.......",
    ".........KKMMERRPPRREEEEEEEEEEEEEEEEERREEMMKK.......",
    "........KKKMMERPPPRREEEEEEEEEEEEEEEEERRREMMKKK......",
    ".......KKKMMEERPPRREEEEEEEEEEEEEEEEEEERRREMMKK......",
    ".......KKMMMERPPPRREEEEEEEEEEEEEEEEEEERRREMMKKK.....",
    "......KKKMMEERPPRREEEEEEEEEEEEEEEEEEEERRRREMMKK.....",
    "......KKMMMEEPPPRREEEEEEEEEEEEEEEEEEEEERRRRMMKKK....",
    ".....KKKMMEEPPPRREEEEEEEEEEEEEEEEEEEEEERRRRRMMKK....",
    "....KKKMMMEEPPRRREEEEEEEEEEEEEEEEEEEEEEERRRRMMKKK...",
    "....KKMMMEEPPPRREEEEEEEEEEEEEEEEEEEEEEEERRRRRMMKK...",
    "...KKKMMEEEPPRRREEEEEEEEEEEEEEEEEEEEEEEERRRRRMMKKK..",
    "...KKMMMEERRRRREEEEEEEEEEEEEEEEEEEEEEEEEERRRRRMMKK..",
    "..KKKMMEEERRRRREEEEEEEEEEEEEEEEEEEEEEEEEERRRRRMMKKK.",
    ".KKKMMEEERRRRREEEEEEEEEEEEEEEEEEEEEEEEEEERRRRREMMKK.",
    ".KKMMEEERRRRRREEEEEEEEEEEEEEEEEEEEEEEEEEEERRRRRMMKKK",
    "KKKMMEERRRRRREEEEEEEEEEEEEEEMMMMEEEEEEEEEERRRRREMMKK",
    "KKMMEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMEEEEEEEEEEMMMMKK",
    "KKKMMEEEEEEEEEEEEMMMMMMMMMKKKKKKMMMMMMMMEEEMMMMMKKKK",
    ".KKKKMMEEEEMMMMMMMMKKKKKKKKKKKKKKKKKMMMMMMMMMMKKKKK.",
    "..KKKKKMMMMMKKKKKKKKKKKKKKK....KKKKKKKKKMMMMKKKKK...",
    "....KKKKKKKKKKKKKKKK...............KKKKKKKKKKKK.....",
    "......KKKKKKK..........................KKKKKK......."
  ] };

  const robe = { x: 0, y: 21, rows: [
    "........KKKKKKK..............KKKKKKK.......",
    ".....KKKKKKKKKKKK..........KKKKKKKKKKK.....",
    "....KKKKKCCCCCKKKKK.......KKKKCCCCCKKKK....",
    "...KKKWWWWWWWWWCKKKK.....KKKWWWWWWWCCKKK...",
    "..KKKWWWWWWWWWWWCBKKK...KKKWWWWWWWWWCCKK...",
    "..KKWWWWWWWWWWWWWCBKK...KKWWWWWWWWWWWWKKK..",
    ".KKKWWWWWWWWWWWWWCAKKKKKKKWWWWWWWWWWWWWKKK.",
    ".KKBWWWWWWWWWWWWWCABKKKKKBWWWWWWWWWWWWWWKK.",
    ".KKWWWWBBWWWWWWWCAABEEEEEBAWWWWWWWWBBWWWKK.",
    ".KKWWWWBBWWWWWWCAABBRRRRRBBAWWWWWWWBBWWWKK.",
    "KKKWWWWWWWWWCCAAABBRRRRGGGBAAACCCCWWWWWKKK.",
    "KKRRWWWWWWWAAAAABBBRRGGGGGRBAAAAAAAWWWEKKK.",
    "KKRRRWWWWWAAAABBBBEEMMGGGGGRBBBAAABBBREMKK.",
    "KKRRRRWWWBBBBBBBEEEEMMGGGGGRRRBBBBBRRREMKK.",
    "KKMRRRRRRBBBBBMEEEEEMMRRRGGRRMRRRRRRREEMKK.",
    "KKKBAAAAAABREMEEEEEMMPPPRRGRRRRRBAAAAAABKKK",
    "KKBWWWWWWWWBMMOOOOOOMPPPRRMOOOMBWWWWWWWWBKK",
    "KKBBAAAAAABBMYYYYYYYMPPPRRMYYYYBBAAAAAABBKK",
    "KKKBBBBBBBBMHOOOOOOOMMRRRMMOOOOHBBBBBBBBKKK",
    "KKHtFFFtttHEHHHHHHHHHMMMMMHHHHHHHtFFFtttHKK",
    "KKHtttttttHEEEEEEEMMGGMMMGGGRRREHtttttttHKK",
    "KKHHtttttHHEEEEEEEMMGGGGGGGGRRREHHtttttHHKK",
    "KKKHHtttHHGGGGYYYYYYYYGGGGGGGGGGGHHtttHHKKK",
    ".KKKHHHHHMGGGGGGGGGGGGGGGGGGGGGGGGHHHHHKKK.",
    "..KKKHHHKMEEEEEEEMMGGGGGGGGGGEEMHHKHHHKKK..",
    "...KKKKKjMMMMEEEEMMGGGGGGGGGGEMOOOHKKKKK...",
    "....KKKKjJJJMMMMMMMMMMMMMMMMMMJJJJHjKKK....",
    "......KKjJJJJJJJJJHjKKKjJJJJJJJJJJHjKK.....",
    "......KKjHJJJJJJJHHjKKKjHJJJJJJJJHHjKK.....",
    "......KKKjHHHHHHHHjKKKKKjHHHHHHHHHjKKK.....",
    ".......KKKjjjjjjjjKKK.KKKjjjjjjjjjKKK......",
    "........KKKKKKKKKKKK...KKKKKKKKKKKKK.......",
    ".........KKKKKKKKKK.....KKKKKKKKKKK........"
  ] };

  const face = { x: 2, y: -5, rows: [
    "........................KKK.............",
    ".......................KKKKK............",
    "..............KKK.....KKKYKKK...........",
    "..KKK........KKKKK....KKYYYKK......KKK..",
    ".KKKKK......KKKYKKK...KKHYHKK.....KKKKK.",
    "KKKYKKK.....KKYYYKK..KKKTGTKKK...KKKYKKK",
    "KKYYYKKK....KKHYHKKK.KKHGGTHKK.KKKKYYYKK",
    "KKKYTKKKK..KKKTTTHKKKKKTGGGTKKKKKKHTYKKK",
    ".KKHTTHKKK.KKHTYTTHKKKHGGGGTHKKKHTTTHKK.",
    ".KKKTTTHKKKKKTGYYTTKKHTGGGGGTKHHTTTTHKK.",
    "..KKHGTTTKKKHTYYYGTHCTGOOOGGTHTTTGTHKKK.",
    "..KKHTGTTTHKTGYYYYGTHGGGGGGGTTTGGGTHKK..",
    "..KKHTGGTTTHTYYYYYGGTGYRRRGGGGGGGTTHKK..",
    "..KKHTTGGGTTGYYYYYYGGYYPRRGGGGGGGTTHKK..",
    "..KKHTTGGGGTGYYYYYYGHGPPPRMGHGGGGTTHKK..",
    "..KKKHTTGGGGYYYYYYGGHGMPRRMGHGGGGTHHKK..",
    "..KKWHHOOOOOOOOOOOOOHGMRRRMGHOOOOHHKKK..",
    ".KKKWHYYYYYYYYYYYYYYYHGMMMGHYYYYYYHKK...",
    ".KKCWHOGGGGGGGGGGGGGGHHOMOHHGGGGOOHKKK..",
    ".KKCWHHOOOOOOOOOOOOOOOHHHHHOOOOOOHHBKK..",
    "KKKCWWHHHHHHHHHHHHHHHHHHHHHHHHHHHHBBKK..",
    "KKCCWWWWWsstttWWWWWWWtttttttWWWWWWCBKKK.",
    "KKCWWWWWWsstttWWWWttttttttttttKKttCBBKK.",
    "KKCWWWWWttttttttKKKttttttttttKWWKtCBBKK.",
    "KKCWWWstttttsttKKWWKtttttttttKWWKttBBKK.",
    "KKCWWstttttttstKKWWKtttttttttKKKKttBBKK.",
    "KKBWWsstttttsstKKKKKtttttttttKHHKttBBKK.",
    "KKKCWssstttssstKHHHKttttttttttKKPPPBKKK.",
    ".KKCCWsssssssPPPKKKttttttttttttPPPPPKK..",
    ".KKBCCCWsssPPPPPPPttttttttttttttPPPBKK..",
    ".KKKBCCCWCsstPPPtttttttttttttttttBBKKK..",
    "..KKBBCCCCCsstttttttttttttttttttBBBKK...",
    "..KKKBBCCCCCssstttttttttttttttsBBBKKK...",
    "...KKKBBCCCCCssstttttttttttttsBBBKKK....",
    "....KKKBBCCCCCCssssstttttsssBBBBKKK.....",
    ".....KKKKBBBCCCCCCCsssssCBBBBBKKKK......",
    "......KKKKBBBBBBCCCCCBBBBBBBBKKKK.......",
    "........KKKKKBBBBBBBBBBBBBKKKKK.........",
    ".........KKKKKKKBBBBBBBKKKKKKK..........",
    "............KKKKKKKKKKKKKKK.............",
    "...............KKKKKKKKK................"
  ] };

  const beard = { x: 10, y: 19, rows: [
    "................KKK............",
    "...............KsssK...........",
    ".K............KFFFttKKK........",
    "KB..........KKJtttttJWWKK......",
    "KBACKKKKKKKKWWWtttttWWWWWKKKKK.",
    "KBACCWWWWWWWWWWWJJJWWWWWWWWWWWK",
    "KBAACBWWWWWWWWWWWBWWWWWWWWWWWBK",
    "KBAACCBWWWWWWWWBBMBBWWWWWWWWBK.",
    "KBAAACWBWWWWWBBBMMMMBBWWWWWBBK.",
    "KBAAACCWBBBBBBCCMMMWWWBBBBBABK.",
    "KBBAACCWWWWWWWWWWWWWWCCCCCCABK.",
    "KBBAAACWWCCWWWWWWWWWAAACCAABK..",
    ".KBBAACCAACCWWWWWWWCAAAAABBK...",
    ".KBBAAAAAAACCCWWWCCABBBBBBK....",
    "..KBBBBBBBAAACCCCCABBKKKKK.....",
    "...KKKBBBBBAAACCAABBBK.........",
    "......KKKKBBBBBBBBBBK..........",
    "..........KKBBBBKKKK...........",
    "............KKKK..............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 13, 1, 1);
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const nod = pulse(t, 9, 17, 21, 32);
    const sway = Math.sin(t * Math.PI / 16);
    const offset = Math.round(2 * nod);
    bend(mantle, (j, y) => sway * (y - 25) / 12);
    paint(robe);
    paint(face, Math.round(nod), offset);
    paint(beard, Math.round(nod), offset + 1 + Math.round(.65 * Math.sin((t - 5) * Math.PI / 16)));
    return canvas;
  };
})();
return king_16bit;
}
]);
