window.pixelBatch("861-16bit",[
function(){
const house_16bit = (() => {
  // 家　12fps・84コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    j: "#482333", H: "#743b29", J: "#9d522c", O: "#cf7436",
    T: "#efa35c", G: "#ffbf2f", Y: "#fff28a", I: "#fedca6",
    F: "#fff3d5", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    k: "#805e58", y: "#9d7e72", w: "#c9afa0"
  };

  const cottage = { x: -2, y: -2, rows: [
    "................................KKKKKKKKKKKKKK...........",
    "...............................KKKKKKKKKKKKKKKK..........",
    "..............................KKKHJJJJJJJJJJHKKK.........",
    "..............................KKHIIIIITTTTTTTHKK.........",
    "..............................KKHOOOOOOOOOOOJHKK.........",
    "..................KKKKKKKKKKKKKKHJOOOOOOOOOJJHKK.........",
    "...............KKKKKKKKKKKKKKKKKHHJJJJJJJJJJHHKK.........",
    "..............KKKKKMMMMMMMMMMMKKKHHHHHHHHHHHHKKK.........",
    ".............KKKMRRRREEEEEEEMMMMMMMMMMMMOJJHHKK..........",
    "............KKKMRPPRERRRRRRRRRRRRRRRRRREMJJHHKK..........",
    "............KKMRWPPRMMRPPPPPPPREERRRRRRREMJHHKK..........",
    "...........KKKMWPPREMMMRRRRRRRREEERRRRRRREMHHKK..........",
    "..........KKKMRWPPEMEMMMRRRRRRRREEERRRRRREEMHKK..........",
    ".........KKKMRWPPEMMMEMMRRRRRRRRREERRRRRRREEHKK..........",
    ".........KKMRPPPREMMMEMMMMMMMMMMMEEEMMMMMMMMMKKK.........",
    "........KKKMRPPREMMwMMEMMMMMMMMMMMEEMMMMMMMMMMKKK........",
    ".......KKKMRPPPEMMMFwMMEMMMRPPPPPPPPRREERRRRREMKKK.......",
    "......KKKMRPPPEMMMHHFMMMEMMERRRRRRRRRREEERRRRREMKKK......",
    ".....KKKMRRPPREMMFHHFFMMMMMMRRRRRRRRRRREEERRRREEMKKK.....",
    ".....KKMERPPPEMMwFHHFFwMMMMMMRRRRRRRRRRREERRRRREEMKKK....",
    "....KKKMRPPPEMMMFFHHFFFwMMEMMMMMMMMMMMMMEEEMMMMMMMMKK....",
    "...KKKMRPPPEMMMFFFHHFFFFwMMEMMMMMMMMMMMMMEEMMMMMMMEKKK...",
    "..KKKMRRPPREMMFFFFHHFFFFFMMMMMMEPPPPPRRRRRRRRRRRRREMKKK..",
    "..KKMERPPPEMMFFFFFHHFFFFFwMMMMMMRRREEERRRRRRRRRRRREEMKKK.",
    ".KKKMRRPPEMMMJJJJJJJJJJJJFwMMMMMMRRREEERRRRRRRRRRRREEMKKK",
    "KKKMRRRREMMMFJJJJJJJJJJJJFFwMMEMMERRREEERRRRRRRRRRRREEMKK",
    "KKMERRRREMMFFFFFFFFFFFFFFFFFwMMMMMEEEEEEEEEEEEEEEEEEEEMKK",
    "KKMRRRREMMFFFFFFFFFFFFFFFFFFwMMMMMEEEEEEEEEEEEEEEEEEEEMKK",
    "KKMEEEEMMMFFFFFFFFFFFFFFFFFFFwMMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKMMMMMMMwwwwwwwwwwwwwwwwwwwwwwMMMMMMMMMMMMMMMMMMMMMMMMKK",
    "KKKKKMMMHHHHHHHHHHHHHHHHHHHHHHHHHwwwwwwwwwwwwwwwHHjKKKKKK",
    ".KKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHwwwwwwwwwwwwwwwHHjKKKKK.",
    "....KKjJJFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHjKK....",
    "....KKjJJFFjjjjjjjjFFFFFFFFFFFFFFFFFFjjjjjjjjFFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFFFFFjjjjjjFFFFFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFFFjjjjjHHHjjFFFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFFFjHHHHHHHHjjFFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFFjHHJJJJJJHHjFFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFFjHJJJHJJJJHjjFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFjHHOOOHJJJJJHjFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFjHJOOOHJJJHJHjFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFjjjjjjjjjjFjHJOOOHJJJHJHjFjjjjjjjjjjFFHHjKK....",
    "....KKjJJFHHHHHHHHHHFjHJOOOHJJJGJHjFHHHHHHHHHHFFHHjKK....",
    "....KKjJJFHHHHHHHHHHFjHJOOOHJJYYGHjFHHHHHHHHHHFFHHjKK....",
    "....KKjJJFFFFFFFFFFFFjHJOOOHJHHGHHjFFFFFFFFFFFFFHHjKK....",
    "....KKDDwwwwwwDDDwwwwjHJOOOHJJHHHHjwwwwwDDDwwwwwwDDKK....",
    "....KKDwwwwwwwwywwwwwjHJOOOHJJJHJHjwwwwwwywwwwwwwwDKK....",
    "....KKDwwwwwwwwywwwwwjHJOOOHJJJHJHjwwwwwwywwwwwwwwDKK....",
    "....KKDywwwwwwyyywwwwjHJOOOHJJJHJHjwwwwwyyywwwwwwyDKK....",
    "....KKDyyykwwwwwwwwkyjHJOOOHJJJHJHjkywwwwwwwwwkyyyDKK....",
    "....KKDyyykwwwwwwwwkyjHJOOOHJJJHJHjkywwwwwwwwwkyyyDKK....",
    "....KKDyyykwwwwwwwwkyjHJOOOHJJJHJHjkywwwwwwwwwkyyyDKK....",
    "....KKDDDDDDDDDDDDDDDjHHHHHHHHHHHHjDDDDDDDDDDDDDDDDKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const glass = { x: 9, y: 32, rows: [
    "Annjjddd",
    "Annjjddd",
    "Annjjddd",
    "HHHHHHHH",
    "HHHHHHHH",
    "AccjjcAc",
    "AccjjAcc",
    "Accjjccc"
  ] };

  const light = { x: 9, y: 32, rows: [
    "GFFjjYYY",
    "GFFjjYYY",
    "GYYjjYYY",
    "HHHHHHHH",
    "HHHHHHHH",
    "GGGjjIII",
    "GGGjjIII",
    "GGGjjIII"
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
    const t = frame % 84;
    paint(cottage);
    paint(t >= 14 && t < 54 ? light : glass);
    paint(t >= 25 && t < 68 ? light : glass, 26);
    return canvas;
  };
})();
return house_16bit;
},
function(){
const shop_16bit = (() => {
  // 店　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", E: "#bf1c39",
    R: "#f43c49", P: "#ff8980", j: "#482333", H: "#713727",
    J: "#aa5128", O: "#ca7026", T: "#efa053", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff1c9", Q: "#0b5263",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const shop = { x: -2, y: -2, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK....",
    "...KKKJIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTTTTTTJKKK...",
    "...KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK...",
    "...KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHKK...",
    "...KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...",
    "...KKMMEEEEEEAAAAAAEEEEEEAAAAAAEEEEEEAAAAAAEEEEEEMMMKK...",
    "...KKHDRRRRREWWWWWARRRRREWWWWWARRRRREWWWWWARRRRREDDHKK...",
    "...KKDEPPPPPECCCCCAPPPPPECCCCCAPPPPPECCCCCAPPPPPREDDKK...",
    "..KKKDRRRRREWWWWWWARRRRREWWWWWARRRRRREWWWWWARRRRREDDKKK..",
    "..KKDDRRRRREWWWWWWARRRRREWWWWWARRRRRREWWWWWARRRRRREDDKK..",
    ".KKKDRRRRRREWWWWWARRRRRREWWWWWWARRRRREWWWWWWARRRRREDDKKK.",
    ".KKDDRRRRRREWWWWWARRRRRREWWWWWWARRRRREWWWWWWARRRRRREDDKK.",
    "KKKDRRRRRREWWWWWWARRRRRREWWWWWWARRRRRREWWWWWWERRRRREDDKKK",
    "KKDDRRRRRREWWWWWWARRRRRREWWWWWWARRRRRREWWWWWWARRRRRREDDKK",
    "KKDDEEEEEEEAAAAAAAEEEEEEEAAAAAAAEEEEEEEAAAAAAAEEEEEEEDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK",
    "KKKKKHOTIHHHHHHHHHHHHHHHHHHHHHHHHHFjJJJJJJJJJJJJjTJHKKKKK",
    ".KKKKHOTIHOQQQQQQQQQQQQQQQQQQQQQOHFjJJJJJJJJJJJJjTJHKKKK.",
    "...KKHOTIHOQQQQQQQQQQQQQQQQQQQQQOHFjJHHHHHHHHHHJjTJHKK...",
    "...KKHOTIHOQnnnnnnnnjJjnnnnnnnnQOHFjJHHHHHHHHHHJjTJHKK...",
    "...KKHOTIHOQnnnnnnnnjJjAAnnnnnnQOHFjJHQQQQQQQQHJjTJHKK...",
    "...KKHOTIHOQnnnnnnWWjJjAnnnnnnnQOHFjJHcddddddcHJjTJHKK...",
    "...KKHOTIHOQdddddWWWjJjddddddddQOHFjJHcddddCCcHJjTJHKK...",
    "...KKHOTIHOQddddWWWAjJjddddddddQOHFjJHcdddCCCcHJjTJHKK...",
    "...KKHOTIHOQdddWWWAAjJjddddddddQOHFjJHcddCCCdcHJjTJHKK...",
    "...KKHOTIHOQddWWWAAAjJjddddddddQOHFjJHcdCCCddcHJjTJHKK...",
    "...KKHOTIHOQdWWWAAAdjJjdddddddCQOHFjJHcCCCdddcHJjTJHKK...",
    "...KKHOTIHOQdWWAAAddjJjddddddCCQOHFjJHcCCddddcHJjTJHKK...",
    "...KKHOTIHOQdWAAAdddjJjdddddCCCQOHFjJHccccccccHJjTJHKK...",
    "...KKHOTIHOQAAAAccccjJjccccCCCCQOHFjJHccccccccHJjTJHKK...",
    "...KKHOTIHOQAAAcccccjJjcccCCCCcQOHFjJHQQQQQQQQHJjTJHKK...",
    "...KKHOTIHOQAAccccccjJjccCCCCccQOHFjJHHHHHHHYYHJjTJHKK...",
    "...KKHOTIHOQAcccccccjJjcCCCCcccQOHFjJOOOOOOOGGGJjTJHKK...",
    "...KKHOTIHOOOOOOOOOOjjjOOOOOOOOOOHFjJOOOOOOHHGHHjTJHKK...",
    "...KKHOTHJJJJJJJJJJJJJJJJJJJJJJJJHFjJOHJJJJJHHHJjTJHKK...",
    "...KKHOHIIIIIIIIIITTTTTTTTTTTTTTTTHjJHJOOOOOJHHJjTJHKK...",
    "...KKHOHJOOOOOOOOOOOOOOOOOOOOOOOJJHjJHOOOOOOOJHJjTJHKK...",
    "...KKHOHHJJJJJJJJJJJJJJJJJJJJJJJJHHjJHOOOOOOOJHJjJJHKK...",
    "...KKHOJHHHHHHHHHHHHHHHHHHHHHHHHHHHjJHOOOOOOOJHJjJJHKK...",
    "...KKHOJOOOOOOHHOOOOOOOOOHHOOOOOOOHjJHOOOOOOOJHJjJJHKK...",
    "...KKHOJOOOOOOHHOOOOOOOOOHHOOOOOOOHjJHOOOOOOOJHJjJJHKK...",
    "...KKHOJOOOOOOHHOOOOOOOOOHHOOOOOOOHjJHJOOOOOJJHJjJJHKK...",
    "...KKHOJJJJJJJHHJJJJJJJJJHHJJJJJJJHjJHHJJJJJJHHJjJJHKK...",
    "...KKHJJJJJJJJHHJJJJJJJJJHHJJJJJJJHjJOHHHHHHHHJJjJJHKK...",
    "...KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJjJJJJJJJJJJJJjJHKKK...",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjHKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const hem0 = { x: 1, y: 14, rows: [
    ".RPPPPP..",
    ".RRRRRRE.",
    "KRRRRRREK",
    "KRRRRRREK",
    "KEEEEEEEK",
    "KKEEEEEKK",
    ".KKMMMKK.",
    "..KKKKK.."
  ] };

  const hem1 = { x: 8, y: 14, rows: [
    ".WWWWWW..",
    ".WWWWWWC.",
    "KWWWWWWCK",
    "KWWWWWWCK",
    "KCCCCCCCK",
    "KKCCCCCKK",
    ".KKBBBKK.",
    "..KKKKK.."
  ] };

  const hem2 = { x: 15, y: 14, rows: [
    ".RPPPPP..",
    ".RRRRRRE.",
    "KRRRRRREK",
    "KRRRRRREK",
    "KEEEEEEEK",
    "KKEEEEEKK",
    ".KKMMMKK.",
    "..KKKKK.."
  ] };

  const hem3 = { x: 22, y: 14, rows: [
    ".WWWWWW..",
    ".WWWWWWC.",
    "KWWWWWWCK",
    "KWWWWWWCK",
    "KCCCCCCCK",
    "KKCCCCCKK",
    ".KKBBBKK.",
    "..KKKKK.."
  ] };

  const hem4 = { x: 29, y: 14, rows: [
    ".RPPPPP..",
    ".RRRRRRE.",
    "KRRRRRREK",
    "KRRRRRREK",
    "KEEEEEEEK",
    "KKEEEEEKK",
    ".KKMMMKK.",
    "..KKKKK.."
  ] };

  const hem5 = { x: 36, y: 14, rows: [
    ".WWWWWW..",
    ".WWWWWWC.",
    "KWWWWWWCK",
    "KWWWWWWCK",
    "KCCCCCCCK",
    "KKCCCCCKK",
    ".KKBBBKK.",
    "..KKKKK.."
  ] };

  const hem6 = { x: 43, y: 14, rows: [
    ".RPPPPP..",
    ".RRRRRRE.",
    "KRRRRRREK",
    "KRRRRRREK",
    "KEEEEEEEK",
    "KKEEEEEKK",
    ".KKMMMKK.",
    "..KKKKK.."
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
    const t = frame % 48;
    paint(shop);
    const wave = t * Math.PI / 24;
    [hem0, hem1, hem2, hem3, hem4, hem5, hem6].forEach((hem, i) => {
      paint(hem, 0, Math.round(.8 * Math.sin(wave - i * .82)) - 1);
    });
    return canvas;
  };
})();
return shop_16bit;
},
function(){
const door_16bit = (() => {
  // 扉　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    j: "#462023", H: "#683122", J: "#994722", O: "#be6828",
    T: "#df8c3a", G: "#ffbf2f", Y: "#fff28a", I: "#ffcd78",
    F: "#fff2ce"
  };

  const frameWood = { x: -2, y: -2, rows: [
    "...................KKKKKKKKK...................",
    "..............KKKKKKKKKKKKKKKKKKK..............",
    "............KKKKKKKKHHHHHHHKKKKKKKK............",
    "...........KKKKHHHHHJJJJJJJHHHHHKKKK...........",
    ".........KKKKHHHJJHHTTOOOOOOHHJJHHKKKK.........",
    "........KKKKHHOTTTHHTTTTTOOOHHOJJJHKKKK........",
    ".......KKKHHOTTTTTHHTTTOOOOHHHOOOJJHHKKK.......",
    "......KKKHHOTTTTTTHHOOOOOOOHHOOOOOOJJHKKK......",
    ".....KKKHHOTIITTOOHHKKKKKKKHHOOOOOOOOJHKK......",
    ".....KKHHOTIIIOOOKHHKKKKKKKHHKKOOOOOOOJKKK.....",
    "....KKKHOTIIIOOKKKKKKKKDDDDDDKKKKOOOOOOHKKK....",
    "...KKKHOTIIIOKKKKDDDDDDDDDDDDDDKKKKOOOOJHKKK...",
    "..KKKHOTIIIOKKKKDDDDDDDDDDDDDDDDDKKKJOOOHHKK...",
    "..KKHHTIIIOKKKDDDDDDDDDDDDDDDDDDDDKKJJJOOHKKK..",
    ".KKKHOTIIOKKKDDDDDDDDDDDDDDDDDDDDDDKKJJJJHHKK..",
    ".KKHHTTTTKKKDDDDDDDDDDDDDDDDDDDDDDDKKKJJJJHKKK.",
    ".KKHHTTTOKKDDDDDDDDDDDDDDDDDDDDDDDDDKKJJJHHHKK.",
    ".KKHOHTTKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKHHJJHKK.",
    "KKKOTTHHKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDHJJJJHKK.",
    "KKHOTTTTHKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKJJJHKKK",
    "KKHOTTTKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJHKK",
    "KKHOTTTKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJHKK",
    "KKHOTTTKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOTTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKHOJJHKK",
    "KKHOOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOTOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKOOJJHKK",
    "KKHJOOOKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJHKK",
    "KKHJJJJKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKJJJJHKK",
    "KKHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHKK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const panel = { x: 3, y: 5, rows: [
    ".................KKKKKK.............",
    "............KKKKKjjjjjjKK...........",
    "..........KKjjjjjjHHHHHjjKK.........",
    "........KKjjjHHHHHJJJJHHHjjKK.......",
    ".......KjjjHHJJJJJHJJJJJHHHjjK......",
    "......KjjHHJJOOOOTHTOOOJJJHHHjK.....",
    ".....KjHHHJOOTTTTTHOOOOOOHHJHHjK....",
    ".....KjHJOOOTTTTTOHOOOOOOHHJJHjjK...",
    "....KjHJOOHHTTTOOOHTTOOOOHHOJHHjK...",
    "....KjHJOTHHTTTOOOHTTOOOOHHOOJHHjK..",
    "...KjHJOTTHHTTTOOOHTTOOOOHHOOJJHjjK.",
    "..KjjHOTTTHHTTOOOOHTTOOOOHHOOJJHHjK.",
    ".KKDKJOTTTHHTTOOOOHTTOOOOHHOOJJJHjK.",
    "KKDDDKKKKKKKTTOOOOHTTOOOOHHOOJJJHHjK",
    "KKBBDKBBBBBDKKOOOOHTTOOOOHHOOJJJHHjK",
    "KKBBDKDDDDSSDDKKOOHTTOOOOHHOOJJJHHjK",
    "KKBBDKDDDDSSDDDKKOHTTOOOOHHOOJJJHHjK",
    "KKBBDKDDDDDDDDKKOOHTTOOOOHHOOJJJHHjK",
    "KKDDDKDDDDDDKKOOOOHTTOOOOHHOOJJJHHjK",
    "KKKDKKKKKKKKTOOJOOHTTOOOOHHOOJJJHHjK",
    ".KKKKOOTTTHHTOOJOOHTTOOOOHHOOJJJHHjK",
    ".KjHJOOTTTHHTOOJOOHTTOOOOHGGGHJJHHjK",
    ".KjHJOOTTTHHTOOJOOHTTOOOHYYYGGHJHHjK",
    ".KjHJOOTTTHHTOOJOOHTTOOHYFFYYGGHHHjK",
    ".KjHJOTJTTHHTOOJOOHTTOOHGYYYGGGHHHjK",
    ".KjHJOTJTTHHTOOJOOHTTOOHGGGGGGGHHHjK",
    ".KjHJOTJTTHHTOOJOOHTTOOHHGGGGGHHHHjK",
    ".KjHJOTJTTHHTOOJOOHTTOOHHHGGGHHHJHjK",
    ".KjHOOTJTTHHTOOOOOHTTOOHJHHHHHJHJHjK",
    ".KjHOOTJTTHHTOOOOOHTTOOHJJjjHJJHJHjK",
    ".KjHOOTJTOHHTOOOOOHTTOOJHJjjJJHJJHjK",
    ".KKDKOTJTOHHTOOOOOHTTOOJOHHHHHJJJHjK",
    "KKDDDKKKKKKKTOOOOOHTTOOJOHHOJJJJJHjK",
    "KKBBDKBBBBBDKKOOOOHTTOOJOHHOJJJJJHjK",
    "KKBBDKDDDDSSDDKKOOHTTOOJOHHOJJJJJHjK",
    "KKBBDKDDDDSSDDDKKOHTTOOJOHHOJJJJJHjK",
    "KKBBDKDDDDDDDDKKOOHTTOOJOHHOJJJJJHjK",
    "KKDDDKDDDDDDKKOOOOHTTOOJOHHOJJJJJHjK",
    "KKKDKKKKKKKKTOOOOOHTTOOJOHHOJJJJJHjK",
    ".KKKKOOOTOHHTOOOOOHTTOOOOHHOJJJJJHjK",
    ".KjHOOOOOOHHTOOOOOHTTOOOOHHOJJJJJHjK",
    ".KjHOOOOOOHHOOOOOOHTTOOOOHHOJJJJJHjK",
    ".KjHJJJJJJHHJJJJJJHJJJJJJHHJJJJJJHjK",
    ".KjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjK",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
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
    const t = frame % 68;
    const open = pulse(t, 10, 26, 34, 55);
    paint(frameWood);
    stretch(panel, 5, 25, 1 - open * .34, 1);
    return canvas;
  };
})();
return door_16bit;
},
function(){
const window_16bit = (() => {
  // 窓　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 68;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    j: "#482333", H: "#733828", J: "#ad5026", O: "#d17638",
    T: "#efa754", I: "#ffe395", b: "#3877ad", c: "#5aa9e6",
    d: "#80d3ff", n: "#bbf2ff"
  };

  const outer = { x: -2, y: -2, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    ".KKKHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTHKKK.",
    ".KKjOHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHjKK.",
    ".KKjOOHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHTHjKK.",
    ".KKjTOOHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHjKK.",
    ".KKjTOOHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKKKKKKKKHKHOHjKK.",
    ".KKjTOOHOOOOOOOOOOOOOOOOOOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjjjjjjjjjjjjjjjTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbbbbbbbbbbbbbbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnnWWCCCCCTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnWWWCCCCbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnWWWCCCCnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnWWWCCCCnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnWWWCCCCnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnWWWCCCCnnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbWWWCCCCdddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbWWCCCCddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbCCCCCdddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjCCCCCddddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjCCCCdddddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjCCCddddddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjCCcccccccccccbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOTTTTTTTTTTTTTTTTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOOOOOOOOOOOOOOOOOOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOOOOOOOOOOOOOOOOOOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHHHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnnnnnnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnnnnnnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnnnnnnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbnnnnnnnnnnnnbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbddddddddddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbdddddddddddCCTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbddddddddddCCCTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbdddddddddCCCbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbddddddddCCCdbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbdddddddCCCddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbddddddCCCdddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbdddddCCCddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjTOOHOjbdddddCCdddddbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjOOOHOjbbbbbbbbbbbbbbTOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjOOOHOjjjjjjjjjjjjjjjjOHDDDDDDDDDDDDDDDDDDDKHOHjKK.",
    ".KKjOOOHOOOOOOOOOOOOOOOOOOHDDDDDDDDDDDDDDDDDDDKHHHjKK.",
    "KKKHJJJHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHKK",
    "KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    "KKHOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK",
    "KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const right = { x: 24, y: 5, rows: [
    "jjjjjjjjjjjjjjjjjjjjj",
    "jTTOOOOOOOOOOOOOOOOHj",
    "jITjjjjjjjjjjjjjjjjHj",
    "jITjbbbbbbbbbbbbbbjHj",
    "jITjbnnnnnnnnnnnnbjHj",
    "jITjbnnnnnnnnnnnnbjHj",
    "jITjbnnnnnnnnnnnnCjDD",
    "jITjbnnnnnnnnnnnCCjDD",
    "jITjbnnnnnnnnnnCCCjDD",
    "jITjbnnnnnnnnnCCCCjDD",
    "jITjbddddddddCCCCbjDD",
    "jITjbdddddddCCCCdbjHj",
    "jITjbddddddCCCCddbjHj",
    "jITjbdddddCCCCdddbjHj",
    "jITjbddddCCCCddddbjHj",
    "jITjbdddCCCCdddddbjHj",
    "jITjbccCCCCccccccbjHj",
    "jHHHHHHHHHHHHHHHHHHHj",
    "jHTTTTTTTTTTTTTTTTTOj",
    "jHOOOOOOOOOOOOOOOOOOj",
    "jHOOOOOOOOOOOOOOOOOOj",
    "jHHHHHHHHHHHHHHHHHHHj",
    "jITjbnnnnnnnCCCCCCjHj",
    "jITjbnnnnnnCCCCCCbjHj",
    "jITjbnnnnnCCCCCCnbjHj",
    "jITjbnnnnCCCCCCnnbjHj",
    "jITjbdddCCCCCCddWbjHj",
    "jITjbddCCCCCCddWdbjHj",
    "jITjbdCCCCCCddWddbjHj",
    "jITjbCCCCCCddWdddbjDD",
    "jTTjCCCCCCddWddddbjDD",
    "jTTjCCCCCddWdddddbjDD",
    "jTTjCCCCccWccccccbjDD",
    "jTTjCCCccccccccccbjDD",
    "jTTjCCcccccccccccbjHj",
    "jTTjCbbbbbbbbbbbbbjHj",
    "jTTjjjjjjjjjjjjjjjjHj",
    "jHHHHHHHHHHHHHHHHHHHj",
    "jjjjjjjjjjjjjjjjjjjjj"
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

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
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
    const t = frame % 72;
    const open = pulse(t, 12, 25, 36, 56);
    paint(outer);
    stretch(right, 44, 24, 1 - open * .39, 1);
    if (t >= 10 && t <= 48) {
      for (let y = 9; y <= 39; y++) {
        if (y > 21 && y < 27) continue;
        const x = t - Math.round(y / 2);
        if ((x >= 9 && x <= 19) || (x > 28 + Math.round(6 * open) && x < 40)) {
          span(x, y, 2, "W");
        }
      }
    }
    return canvas;
  };
})();
return window_16bit;
},
function(){
const table_16bit = (() => {
  // テーブル　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#61301f", J: "#985329", O: "#c77734",
    T: "#e7a05d", I: "#ffd68b", F: "#fff1bc"
  };

  const table = { x: -2, y: -2, rows: [
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".........KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "........KKKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKKK",
    "........KKHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITJHKK",
    ".......KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "......KKKHTTTTTTTTTOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    ".....KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJHKK",
    "....KKKHTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTOOHJHKK",
    "...KKKHHTTTIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTOOHJJHKK",
    "...KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOTTTTTTTTOOHJJJHKK",
    "..KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHJJJJHKK",
    ".KKKHTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOTOHJJJJJHKK",
    "KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHJJJJHKKK",
    "KKHTTIIIFFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIITOOHJJJJHKKK.",
    "KKHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOHJJJJHHKK..",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJJJJHHHKK..",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHJJJHHHHHKK..",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHJJJHHHHHHKK..",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJJHHHHHHHKK..",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJHHHHHHHHKK..",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    "KKKKKHJJJJJJJHJJJJJJJJJJJJJJJJJJJJJJJHJJJJJJJHHHHHHHHHKK..",
    ".KKKKHOOOOOJJHJJJJJJJJJJJJJJJJJJJJJJJHOOOOOJJHHHHHHJJHKK..",
    "...KKHOOOOOJJHJJJJJJJJJJJJJJJJJJJJJJJHOOOOOJJHHHHJJJJHKK..",
    "...KKHOTTOOJJHHHHHHHHHHHHHHHHHHHHHHHHHOTTOOJJHHHJJJJJHKK..",
    "...KKHOTTOOJJHHHHHHHHHHHHHHHHHHHHHHHHHOTTOOJJHKHJJJJJHKK..",
    "...KKHOTTOOJJHKKHJJJJJHKKKKKKKKKKKKKKHOTTOOJJHKHJJJJJHKK..",
    "...KKHOTTOOJJHKKHJJJJJHKKKKKKKKKKKKKKHOTTOOJJH.HJJJJJHKK..",
    "...KKHOTTOOJJHK.HJJJJJHKK..........KKHOTTOOJJH.HJJJJJHKK..",
    "...KKHOTTOOJJHK.HJJJJJHKK..........KKHOTTOOJJH.HJJJJJHKK..",
    "...KKKOTTOOJJHK.HJJJJJHKK..........KKHOTTOOJJH.HJJJJJHKK..",
    "....KKHTTOOJHKK.HJJJJJHKK..........KKKHTTOOJHK.HJJJJJHKK..",
    "....KKHTTOJJHKK.HJJJJJHKK...........KKHTTOJJHK.HJJJJJHKK..",
    "....KKHTTOJJHKK.HHHHHHHKK...........KKHTTOJJHK.HHHHHHHKK..",
    "....KKHTTOJJHKK.KKKKKKKKK...........KKHTTOJJHK.KKKKKKKKK..",
    "....KKHTTOJJHKK.KKKKKKKK............KKHTTOJJHK.KKKKKKKK...",
    "....KKHOOOJJHKK.....................KKHOOOJJHKK...........",
    "....KKHHHHHHHKK.....................KKHHHHHHHKK...........",
    "....KKHHHHHHHKK.....................KKHHHHHHHKK...........",
    "....KKHOOOJJHKK.....................KKHOOOJJHKK...........",
    "....KKHOOOJJHKK.....................KKHOOOJJHKK...........",
    "....KKHHHHHHHKK.....................KKHHHHHHHKK...........",
    "....KKKKKKKKKKK.....................KKKKKKKKKKK...........",
    ".....KKKKKKKKK.......................KKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 64;
    const pass = pulse(t, 7, 50, 51, 62);
    paint(table);
    if (t >= 7 && t < 51) {
      for (let row = 0; row < 3; row++) {
        const x = Math.round(42 * pass) + 5 - row * 4;
        const y = 3 + row * 4;
        for (let j = 0; j < 10; j++) {
          if (x + j > 10 - row * 4 && x + j < 49 - row * 4) {
            dot(x + j, y, j >= 3 && j < 7 ? "F" : "I");
          }
        }
      }
    }
    return canvas;
  };
})();
return table_16bit;
},
function(){
const chair_16bit = (() => {
  // 椅子　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", H: "#633222", J: "#9b4d28", O: "#cd722c",
    T: "#f19b49", I: "#ffcf79"
  };

  const chair = { x: -2, y: -2, rows: [
    "................KKKK...............................",
    "..............KKKKKKKKKK...........................",
    ".............KKKKHHKKKKKK..........................",
    "...........KKKKHHHTTHHHKK..........................",
    "..........KKKKHHTTTTOHHKK..........................",
    "........KKKKHHOTTTTOOHHKK..........................",
    ".......KKKKHHTTTTOOOOJHKK..........................",
    ".....KKKKHHOITTTOOOOOJHKK..........................",
    "....KKKKHOIITTOOOOOOJJHKKK.........................",
    "..KKKKHHTITTTOOOOOJJJHHHKK.........................",
    ".KKKKHOTITTOOOOOOJJHHHJHKK.........................",
    "KKKHOTIITOOOOOOJJJHHTJJHKK.........................",
    "KKHOTITTOOOOOOJJHKKTTJJHKK.........................",
    "KKHOTTOOOOOOJJKKK.KTTJJHKK.........................",
    "KKHOOOOOOOJJJHK...KTTJJHKK.........................",
    "KKHOOOOOOJJHHHK...KTTJJHKK.........................",
    "KKHOOOOJJKKHHOK...KTTJJHKK.........................",
    "KKHJJJJKKKKHOOK....KTJJHKK.........................",
    "KKHHHHHK..KHOOHK...KTJJHKK.........................",
    "KKKHJHHK..KKOOHK...KTTJJKKK........................",
    ".KKHJTTJK..KOOHK...KTTOOHKKKKKKKKKKKKKKKKKKKKKKK...",
    ".KKKHTTJK..KOOHK..KKOOOOHKKKKKKKKKKKKKKKKKKKKKKKK..",
    "..KKHTTJK..KOOOKKKOOOOOHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKHTTTKK..KOOHOOOOOHHHHTTTTTTTTTTTTTTTTTTTTTOHKKK",
    "..KKHJTTJK..KOOOOOOHHHJJHTTTTTTTTTTTTTTTTTTTTIJJHKK",
    "..KKHJTTJKKKKOOOOHHHJJHHHTTTTTTTTTTTTTTTTTTTIJJJHKK",
    "..KKKHTTJKKOOOOHHHTHHHHTTTTTTTTTTTTTTTTTTTIIJJJJHKK",
    "...KKHTTOOOOOHHHOOOHHOOOOOOOOOOOOOOOOOOOOOOJJJJJHKK",
    "...KKHTTOOOHHHTTTTTTTTTTTTTTTTTTTTTTTTTTIOOJJJJJHKK",
    "...KKHTTHHHHTTTTTTTTTTTTTTTTTTTTTTTTTTIIOOJJJJJJHKK",
    "...KKHJTTJJHTTTTTTTTTTTTTTTTTTTTTTTTTIOOOJJJJJJHKKK",
    "...KKHHTTJJHIIIIIIIIIIIIIIIIIIIIIIIIIOOOJJJJJHJHKK.",
    "...KKKHTTJJHOOOOOOOOOOOOOOOOOOOOOOOOHOOJJJJJHJJHKK.",
    "....KKHJJJJHOOOOOOOOOOOOOOOOOOOOOOOOHOJJJJHHJJJHKK.",
    "....KKHHHHHHOOOOOOOOOOOJJJJJJJJJJJJJHJJJHHOOJJJHKK.",
    "....KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJJHHJOOJJJHKK.",
    ".....KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHJOOJJHKKK.",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKHJOOJJHKK..",
    ".....KKHTTOJJJHKKKKHJJJJHKKKKKKHTTOJJJHKHJOOJJHKK..",
    ".....KKHTTOJJJHKKKKHJJJJHKKKKKKHTTOJJJHKHJOOJJHKK..",
    ".....KKHTTOJJJHKKKKHJJJJHKK..KKHTTOJJJHKHJOOJJHKK..",
    ".....KKHTTOJJHKKKKKHJJJJHKK..KKHTTOJJJHKHJOOJJHKK..",
    ".....KKHTTOJJHKK.KKHHHHHHKK..KKHTTOJJHKKHJJJJJHKK..",
    ".....KKHTTOJJHKK.KKHHHKKKKK..KKHTTOJJHKKHJJJJJHKK..",
    ".....KKHTTOJJHKK.KKKKKKKKK...KKHTTOJJHKKHHHHHHHKK..",
    ".....KKHTTOJJHKK..KKKKK......KKHTTOJJHKKKKKKKKKKK..",
    ".....KKHTTOJJHKK.............KKHTTOJJHKKKKKKKKKK...",
    ".....KKHTTOJJHKK.............KKHTTOJJHKK...........",
    ".....KKHHHHHHHKK.............KKHHHHHHHKK...........",
    ".....KKHHHHHHHKK.............KKHHHHHHHKK...........",
    ".....KKHOOOJJHKK.............KKHOOOJJHKK...........",
    ".....KKHJJJJJHKK.............KKHJJJJJHKK...........",
    ".....KKHHHHHHHKK.............KKHHHHHHHKK...........",
    ".....KKKKKKKKKKK.............KKKKKKKKKKK...........",
    "......KKKKKKKKK...............KKKKKKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const lift = pulse(t, 8, 23, 28, 43);
    tilt(chair, 33, 50, lift * .105);
    return canvas;
  };
})();
return chair_16bit;
},
function(){
const bed_16bit = (() => {
  // ベッド　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", H: "#702f1e", J: "#9d502d",
    O: "#cc7433", T: "#ea9c48", I: "#ffdf9e", a: "#202e63",
    b: "#1d4eab", c: "#337ce2", d: "#5bb8ff", n: "#9fe8ff"
  };

  const bed = { x: -2, y: -2, rows: [
    "..............KKKKK......................................",
    "............KKKKKKKK.....................................",
    "..........KKKKKJJJKKK....................................",
    ".........KKKKHJTTTJKKK...................................",
    "........KKKHHHOOOOJHKK...................................",
    "......KKKKHHJHOOOOJHKK...................................",
    "...KKKKKKHHJTHOOOOJHKK...................................",
    "..KKKKKHHJOTTHOOOOJHKK...................................",
    ".KKKJJJJOTTIIHOOOOJHKK...................................",
    "KKKJIIIJTTITOHOOOOJHKK...................................",
    "KKHOOOOJHIOOOHOOOOJHKKK..................................",
    "KKHOOOOJHOOOOHOOOOJHKKKK.................................",
    "KKHJOOJJHOOOOAAAWWWCCAKKKK...............................",
    "KKHHJJJHHOOOAWWWWWWWWCCKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "KKHOHHHJHOOAWWWWWWWWWWCCBKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "KKHOTTOJHOAWWWWWWWWWWCCAABBBBBBBBBBBBBBBBBBBBBBBBBBKKK...",
    "KKHOTTOJHAWWWWWWWWWWCCCAABWWWWWWWWWWWWWWWWWWWWWWWWCBKKK..",
    "KKHOTTOJHWWWWWWWWWWCCCAAABWWWWWWWWWWWWWWWWWWWWWWWCCSBKKK.",
    "KKHOTTOJHWWWWWWWWCCCCCAABBWWWWWWWWWWWWWWWWWWWWWWCCCSSBKKK",
    "KKHOTTOJHWWWWWWWCCCCCAAABBWWWWWWWWWWWWWWWWWWWWWCCCCCSSBKK",
    "KKHOTTOJHWWWWWWCCCCCAAABBWWWWWWWWWWWWWWWWWWWWWWCCCCCSSBKK",
    "KKHOTTOJHWWWWCCCCCAAAABBWWWWWWWWWWWWWWWWWWWWWWCCCCCCSSBKK",
    "KKHOTTOJHCWCCCCCCAAAABWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCSSBKK",
    "KKHOTTOJHCCCCCCAAAABBWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSBKK",
    "KKHOTTOJHAAAAAAAAABBWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCSSSSBKK",
    "KKHOTTOJHBAAAAAAABCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSBKK",
    "KKHOTTOJHBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSBKK",
    "KKHOTTOJHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSBKK",
    "KKHOTTOJHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSBBKK",
    "KKHOTTOJHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSBBBHKK",
    "KKHOTTOJHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSBBJJHKK",
    "KKHOTTOJHCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBBJJHHKK",
    "KKHOOOOJHSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBJJJHHHKK",
    "KKHOOOOJHSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBJJHHHJHKK",
    "KKHOOOOJHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBJJJHHJJJHKK",
    "KKHOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJHHJJJHHKK",
    "KKHOOOOJHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJHHHHHHHHKKK",
    "KKHOOOOJHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHKKKKKKKK.",
    "KKHOOOOJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJHKKKKKKK..",
    "KKHOOOOJHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHOOOOOJHKK.......",
    "KKHJOOJJHHKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHJOOOJJHKK.......",
    "KKKHJJJHHHKK..........................KKHHJJJJHHKK.......",
    ".KKKHHHHHKKK..........................KKKHHHHHHKKK.......",
    "..KKKKKKKKK............................KKKKKKKKKK........",
    "...KKKKKKK..............................KKKKKKKK........."
  ] };

  const quilt = { x: 12, y: 11, rows: [
    "............KKK...........................",
    "...........KBBBKKKKKKKKKKKKKKKKKKKKK......",
    "..........KBWWWWWCBaaaaaaaaaaaaaaaaaKK....",
    ".........KBWWWWWCBnnnnnddddddddddddcaaKK..",
    "........KBWWWWWCBnnnnnddddddddddddcccbaaK.",
    ".......KBWWWWWCBnnnnnddddddddddddcccccbbaK",
    "......KBWWWWWCBnnnnnddddddddddddcccccbbbaK",
    ".....KBWWWWWCBdnnnnddddddddddddcccccbbbbaK",
    "....KBWWWWWWCBnnnndddddddddddcccccbbbbbbaK",
    "...KBWWWWWWCBnnnndddddddddddcccccbbbbbbbaK",
    "..KBWWWWWWCBnnnddddddddddddcccccbbbbbbbbaK",
    ".KBWWWWWWCBnndddddddddddddcccccbbbbbbbbbaK",
    "KBWWWWWWCBddddddcccccccccccccbbbbbbbbbbbaK",
    "KBCCWWWCBcccccccccccccccbbccbbbbbbbbbbbbaK",
    "KBCAACCBccbbccddccccccccbbccbbbbbbbbbbbbaK",
    "KBCAACCBccbbccddcccccdccbbccbbbbbbbbbbbaK.",
    "KBCAACCBccbbccddcccccdccbbccbbbbbbbbbbaK..",
    "KBCAAACBccbbccddcccccdccbbbcbbbbbbbbaaK...",
    "KBCCAACCBcbbccddcccccdcccbbcbbbbbbbaaK....",
    "KBCCAACCBcbbccddcccccdcccbbcbbbbbbaKK.....",
    "KBCCAACCBcbbccddcccccccccbbcbbbbaaK.......",
    "KBCCAACCBbbbbbbbbbbbbbbbbbbbbbbaaK........",
    "KBBBBBBBBaaaaaaaaaaaaaaaaaaaaaaaK.........",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };

  const foot = { x: 38, y: 21, rows: [
    "...KKK...",
    "..KJJJK..",
    ".KJIIIJK.",
    "KHOOOOJHK",
    "KHJOOJJHK",
    "KHHJJJHHK",
    "KHOHHHJHK",
    "KHOOOOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOTTOJHK",
    "KHOOOOJHK",
    "KHJOOJJHK",
    ".KHJJJHK.",
    "..KHHHK..",
    "...KKK..."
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
    const puff = pulse(t, 9, 21, 23, 38);
    paint(bed);
    bend(quilt, (j, y) => y < 24 ? 0 : (24 - y) * .21 * puff, -Math.round(2 * puff));
    paint(foot);
    return canvas;
  };
})();
return bed_16bit;
},
function(){
const bookshelf_16bit = (() => {
  // 本棚　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 70;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", j: "#482333", H: "#74351f", J: "#9e5227",
    O: "#cb7130", T: "#efa54e", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffe69c", V: "#154336", N: "#237942", U: "#4db349",
    a: "#202e63", b: "#2a56ae", c: "#258ee8", f: "#49266a",
    g: "#7241b1", h: "#9c6cfa"
  };

  const caseWood = { x: -2, y: -2, rows: [
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJKKK.",
    "KKKJIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTJKKK",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJHKK",
    "KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK",
    "KKKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHKKK",
    ".KKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKK.",
    ".KKjTTOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJjKK.",
    ".KKjTTOHEEEMHHHHHNNNVHHHHHHHHHHHHHHbbbbaHJJJjKK.",
    ".KKjTTOHRREMHHHHHUUNVOOHHHHHHHHHHHHcccbaHJJJjKK.",
    ".KKjTTOHIIIMbbbbaIIIVGOHHHHHHHHHHHHIIIIaHJJJjKK.",
    ".KKjTTOHRREMcccbaUUNVIIHHHHHHHHHHHHcccbaHJJJjKK.",
    ".KKjTTOHRREMIIIIaUUNVGOHHHHHHHHHHHHcccbaHJJJjKK.",
    ".KKjTTOHRREMcccbaUUNVGOHHHHHHHHHHHHcccbaHJJJjKK.",
    ".KKjTTOHRREMcccbaUUNVGOHHHHHHHHHHHHcccbaHJJJjKK.",
    ".KKjTTOHTTTMTTTTaTTTVTTHHHHHHHHHHHHTTTTaHJJJjKK.",
    ".KKjTTOjEEEMbbbbaNNNVOOHjjjjjjjjjjjbbbbajJJJjKK.",
    ".KKjTTOjMMMMaaaaaVVVVHHHjjjjjjjjjjjaaaaajJJJjKK.",
    ".KKjTTjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjJJjKK.",
    ".KKjTTjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjJJjKK.",
    ".KKjTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJjKK.",
    ".KKjTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJjKK.",
    ".KKjTTOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJjKK.",
    ".KKjTTOHHHHHHHHHHHbbbbbaHHHHHHHHEEEMHHHHHJJJjKK.",
    ".KKjTTOHNNNNVHHHHHccccbaOOHHHHHHRREMgggfHJJJjKK.",
    ".KKjTTOHUUUNVNNNVHIIIIIaGOHHEEEMIIIMhhgfHJJJjKK.",
    ".KKjTTOHIIIIVUUNVHccccbaIIHHRREMRREMIIIfHJJJjKK.",
    ".KKjTTOHUUUNVIIIVHccccbaGOHHIIIMRREMhhgfHJJJjKK.",
    ".KKjTTOHUUUNVUUNVHccccbaGOHHRREMRREMhhgfHJJJjKK.",
    ".KKjTTOHUUUNVUUNVHccccbaGOHHRREMRREMhhgfHJJJjKK.",
    ".KKjTTOHTTTTVTTTVHTTTTTaTTHHTTTMTTTMTTTfHJJJjKK.",
    ".KKjTTOHNNNNVNNNVHbbbbbaOOHHEEEMEEEMgggfHJJJjKK.",
    ".KKjTTOjVVVVVVVVVjaaaaaaHHHjMMMMMMMMffffjJJJjKK.",
    ".KKjTTjTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTjJJjKK.",
    ".KKjTTjOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOjJJjKK.",
    ".KKjTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJjKK.",
    ".KKjTTjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjJJjKK.",
    ".KKjTTOHHHHHHHHHHHHHHHHNNNVHHHHHHHHHHHHHHJJJjKK.",
    ".KKjTTOHbbbaHHHHEEEEEMHUUNVHHHggggfHHHHHHJJJjKK.",
    ".KKjTTOHccbabbbaRRRREMHIIIVOOHhhhgfEEEEMHJJJjKK.",
    ".KKjTTOHIIIaccbaIIIIIMHUUNVGOHIIIIfRRREMHJJJjKK.",
    ".KKjTTOHccbaIIIaRRRREMHUUNVIIHhhhgfIIIIMHJJJjKK.",
    ".KKjTTOHccbaccbaRRRREMHUUNVGOHhhhgfRRREMHJJJjKK.",
    ".KKjOOOHccbaccbaRRRREMHUUNVGOHhhhgfRRREMHJJJjKK.",
    ".KKjOOOHTTTaTTTaTTTTTMHTTTVTTHTTTTfTTTTMHJJJjKK.",
    ".KKjOOOjbbbabbbaEEEEEMjNNNVOOHggggfEEEEMjJJJjKK.",
    ".KKjOOOjaaaaaaaaMMMMMMjVVVVHHHfffffMMMMMjJJJjKK.",
    ".KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK.",
    ".KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHKK.",
    ".KKHJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKK.",
    ".KKHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHKK.",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const volume = { x: 23, y: 6, rows: [
    ".KKKKKK.",
    "KPPPEEMK",
    "KPPPREMK",
    "KYYYYYMK",
    "KRRRREMK",
    "KRRRREMK",
    "KRRRREMK",
    "KRRRREMK",
    "KRRRREMK",
    "KTTTTTMK",
    "KEEEEEMK",
    "KMMMMMMK",
    ".KKKKKK."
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

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const read = pulse(t, 9, 23, 29, 46);
    paint(caseWood);
    tilt(volume, 27, 17, .33 * read, 0, Math.round(1.5 * read));
    return canvas;
  };
})();
return bookshelf_16bit;
},
function(){
const sofa_16bit = (() => {
  // ソファ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#801634", E: "#bb173b", R: "#ea384a",
    P: "#ff7970", j: "#482333", H: "#733828", J: "#aa5128"
  };

  const sofa = { x: 0, y: -2, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "........KKKKKKKMMMMMMMMMMMMMMMMMMMMMMMKKKKKKK.........",
    ".......KKKKMMMMMEEEEEEEEEEEEEEEEEEEEEEMMMMKKKK........",
    "......KKKMMMEEERRRRRRRRRRRRRRRRRRRRRREEEEMMMKKK.......",
    ".....KKKMMERRRRPPPPPPPPPPPRRPPPPPPPPPPRRREEMMKKK......",
    ".....KKMMERRRPPPPPPPPPPPPREERPPPPPPPPPPPRRREMMKKK.....",
    "....KKKMERRPPPPPPPPPPPPPRREERRPPPPPPPPPPPPRREMMKKK....",
    "...KKKMERRPPPPPPRRRRRRRRRREERRRRRRRPPPPPPPPRREMMKK....",
    "...KKMERRRPPPPPRRRRRRRRRRREERRRRRRRRRRRRPPPRREEMKK....",
    "...KKMRRRPPPPRRRRRRRRRRRRREERRRRRRRRRRRRRRPPRREMKK....",
    "...KKMRRRPPPRRRRRRRRRRRRRREERRRRRRRRRRRRRRRRRREMKKK...",
    "...KKMRRPPRRRRRRRPRRRRRRRREERRRRRRRRPRRRRRRRRREMMKK...",
    "..KKKMRRRRRRRRRRPPPRRRRRRREERRRRRRRPPPRRRRRRRREEMKK...",
    "..KKMERRRRRRRRRMMPMMRRRRRREERRRRRRMMPMMRRRRRRREEMKK...",
    "..KKMERRRRRRRRRRMMMRRRRRRREERRRRRRRMMMRRRRRRRREEMKK...",
    "..KKMERRRRRRRRRRRMRRRRRRRREERRRRRRRRMRRRRRRREREEMKK...",
    "..KKMERRRRRRRRRRRRRRRRRRRREERRRRRRRRRRRRRRRREREEMKK...",
    "..KKMERRRRRRREERRRRRRRRRRREERRRRRRRRRRRRRRRERRREMKK...",
    "..KKMERRRRRREEERRRRRRRRRRREERRRRRRRRRRRRRRRERRREMKKK..",
    "..KKMERRRREEEERRRRRRRRRRRREERRRRRRRRRRRRRRERRRREMMKK..",
    ".KKKMERRREEEERRRRRRRRRRRRREERRRRRRRRRRRRRRRRRRREEMKK..",
    ".KKMMERRREERRREEEERRRRRRRRRRRRRREEEERRRRRRRRRRREEMKK..",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMKK..",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMKK..",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMKK..",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMKKK.",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEMMKK.",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMKK.",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMKK.",
    ".KKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMKK.",
    "KKKMEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMKK.",
    "KKMEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEMKKK",
    "KKMEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEMKK",
    "KKMEEEMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMEEEEMKK",
    "KKMEEEMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMEEEEMKK",
    "KKMEEEMMEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMEEEMMKK",
    "KKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK",
    ".KKKMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK.",
    "..KKMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKKK..",
    "..KKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK...",
    "...KKjHJJJHHjKKKKKKKKKKKKKKKKKKKKKKKKKKKjHJJJHHjKK....",
    "...KKKjHHHHjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjHHHHjKKK....",
    "....KKKjjjjKKK.........................KKKjjjjKKK.....",
    ".....KKKKKKKK...........................KKKKKKKK......",
    "......KKKKKK.............................KKKKKK......."
  ] };

  const left = { x: 7, y: 21, rows: [
    "...EEEEEEEEEEEEEE...",
    "..EPPPPPPPPPPPPPPE..",
    ".ERRPPPPPPPPPPPPPPE.",
    "MRRRPPPPPPPPPPPPPPEM",
    "MRRPPPPPPRRRRRRRRREM",
    "MRRRRRRRRRRRRRRRRREM",
    "MRRRRRRRRRRRRRRRRREM",
    "MRRRRRRRRRRRRRRRRREM",
    "MEREEEEEEEEEEEEEEEEM",
    ".MEEEEEEEEEEEEEEEEM.",
    "..MEEEEEEEEEEEEEEM..",
    "...MMMMMMMMMMMMMM..."
  ] };

  const right = { x: 26, y: 21, rows: [
    "...EEEEEEEEEEEEEE...",
    "..EPPPPPPPPPPPPPPE..",
    ".ERPPPPPPPPPPPPPPEE.",
    "MRPPPPPPPPPPPPPPPREM",
    "MRRRRRRRRRRRRRRPPPEM",
    "MRRRRRRRRRRRRRRRRREM",
    "MRRRRRRRRRRRRRRRRREM",
    "MRRRRRRRRRRRRRRRRREM",
    "MEREEEEEEEEEEEEEEEEM",
    ".MEEEEEEEEEEEEEEEEM.",
    "..MEEEEEEEEEEEEEEM..",
    "...MMMMMMMMMMMMMM..."
  ] };

  const arms = { x: -1, y: 15, rows: [
    ".....KKKK.....................................KKKK.....",
    "....KEEEEK...................................KEEEEK....",
    "...KEPPPPEK.................................KEPPPPEK...",
    "..KEPPPPPEEK...............................KEPPPPPEEK..",
    ".KERPPPPPPEEK.............................KERPPPPPPEEK.",
    "KMRRPPPPRRREMK...........................KMRRPPPPRRREMK",
    "KMRPPPPRRRREMK...........................KMRPPPPRRRREMK",
    "KMRPPPPRREEEMK...........................KMRPPPRRREEEMK",
    "KMRPPPRRREEEMK...........................KMRPPPRRREEEMK",
    "KMRPPPRRREEEMK...........................KMRPPPRRREEEMK",
    "KMRRPPRRREEEMK...........................KMRRPPRRREEEMK",
    "KMRRPPRRREEEMK...........................KMRRPRRRREEEMK",
    "KMRRPRRRREEEMK...........................KMRRPRRRREEEMK",
    "KMRRPRRRREEEMK...........................KMRRRRRRREEEMK",
    "KMRRRRRRREEEMK...........................KMRRRRRRREEEMK",
    "KMRRRRRRREEEMK...........................KMRRRRRRREEEMK",
    "KMRRRRRRREEEMK...........................KMRRRRRRREEEMK",
    "KMERRRRRREEEMK...........................KMERRRRRREEEMK",
    ".KMMMMMMMMMMK.............................KMMMMMMMMMMK.",
    "..KMMMMMMMMK...............................KMMMMMMMMK..",
    "...KMEEEEMK.................................KMEEEEMK...",
    "....KMMMMK...................................KMMMMK....",
    ".....KKKK.....................................KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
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
    const t = frame % 60;
    const sink = pulse(t, 7, 14, 20, 29) - .35 * pulse(t, 24, 29, 30, 36);
    paint(sofa);
    paint(right);
    stretch(left, 17, 32, 1, 1 - .27 * sink);
    paint(arms);
    return canvas;
  };
})();
return sofa_16bit;
},
function(){
const desk_16bit = (() => {
  // 机　12fps・66コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", j: "#482333", H: "#693021", J: "#914322",
    O: "#c26a34", T: "#e89748", I: "#ffd78b"
  };

  const desk = { x: -2, y: -2, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK",
    ".....KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHKK",
    "....KKKHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITOJHKK",
    "....KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJHKK",
    "...KKKHTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOTTTTTOJJHKK",
    "..KKKHTTOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJHKK",
    "..KKHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJJHKK",
    ".KKKHTTTTTTTTTTOOOOOOOOOOOOOOOOTTTTTTTTTTTTTTTTTTTTOJJJHKK",
    ".KKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJHKK",
    "KKKHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOJJJHKKK",
    "KKHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOJJJHKK.",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJHKKK.",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJJHHKK..",
    "KKHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHJHHHKK..",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHJHHHKK..",
    "KKHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHKK..",
    "KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..",
    "KKKKHOOOOOJHJJJJJJJJJJJJJJJJJJHOOjjjjjjjjjjjjjjjjHHHHHKK..",
    ".KKKHTTTOOJHOOOOOOOOOOOOOOOOOOHOOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHOOOOOOOOOOOOOOOOOOHOOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHJOOOOOOOOOOOOOOOOOHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHJOOOOOOOOOOOOOOOOOHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHJOOOOOOOOOOOOOOOOOHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHJJJJJJJJJJJJJJJJJJHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHHHHHHHHHHHHHHHHHHHHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHHHHHHHHHHHHHHHHHHHHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKKKKKKKKKKKHTOjHJJJJJJJJJJJHjjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKKKKKKKKKKKHTOHTTTTTTTTTTTTTHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOHOOOOOjOOjOOOJHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOHOOOOjIIIIjOOJHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOHOOOOjjOOjjOOJHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOHJOOOOjjjjOOJJHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOHHJJJJJJJJJJJHHjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOjHHHHHHHHHHHHHjjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOjjjjjjjjjjjjjjjjHHHHHKK..",
    "..KKHTTTOOJHHJJJJJHKK.......KKHTOjHJJJJJJJJJJJHjjHHHHHKK..",
    "..KKHTTTOOJHHJJJJHHKK.......KKHTOHTTTTTTTTTTTTTHjHHHHHKK..",
    "..KKHTTTOOJHHJJHHKKKK.......KKHOOHOOOOOjOOjOOOJHjHHHJHKK..",
    "..KKHTTTOOJHHHKKKKKK........KKHOOHOOOOjIIIIjOOJHjHHJHHKK..",
    "..KKHTTTOOJHKKKKKK..........KKHOOHOOOOjjOOjjOOJHjHHJHKKK..",
    "..KKHHHHHHHHKKK.............KKHOOHJOOOOjjjjOOJJHjHJHHKK...",
    "..KKHHHHHHHHKK..............KKHOOHHJJJJJJJJJJJHHjJHHKKK...",
    "..KKHOOOOOJHKK..............KKHOOjHHHHHHHHHHHHHjjHHKKK....",
    "..KKHJOOOJJHKK..............KKHOOjjjjjjjjjjjjjjjjHKKK.....",
    "..KKHHJJJJHHKK..............KKHJJJJJJJJJJJJJJJJJHHKK......",
    "..KKKHHHHHHKKK..............KKHHHHHHHHHHHHHHHHHHHKKK......",
    "...KKKKKKKKKK...............KKKKKKKKKKKKKKKKKKKKKKK.......",
    "....KKKKKKKK.................KKKKKKKKKKKKKKKKKKKKK........"
  ] };

  const drawer = { x: 30, y: 16, rows: [
    "..KKKKKKKKKKKKK..",
    ".KHJJJJJJJJJJJHK.",
    "KHIIIIITTTTTTTTHK",
    "KHOOOOOjOOjOOOJHK",
    "KHOOOOjIIIIjOOJHK",
    "KHOOOOjjOOjjOOJHK",
    "KHJOOOOjjjjOOJJHK",
    "KHHJJJJJJJJJJJHHK",
    ".KHHHHHHHHHHHHHK.",
    "..KKKKKKKKKKKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 66;
    const slide = pulse(t, 9, 24, 34, 53);
    const dx = -Math.round(3 * slide);
    const dy = Math.round(5 * slide);
    paint(desk);
    if (dy > 0) {
      for (let j = 0; j < dy; j++) {
        const d = Math.round(j * dx / dy);
        span(30 + d, 17 + j, 17, "J");
        span(32 + d, 17 + j, 13, "j");
        span(30 + d, 17 + j, 2, "T");
        span(45 + d, 17 + j, 2, "T");
        span(44 + d, 24 + j, 2, "H");
      }
    }
    paint(drawer, dx, dy);
    return canvas;
  };
})();
return desk_16bit;
}
]);
