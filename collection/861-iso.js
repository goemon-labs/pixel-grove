window.pixelBatch("861-iso",[
function(){
const house_iso = (() => {
  // 家　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#cf7436", H: "#743b29", c: "#258ee8",
    w: "#c9afa0", y: "#9d7e72", T: "#efa35c", d: "#64ceff",
    F: "#fff3d5", I: "#fedca6", J: "#9d522c", j: "#482333",
    k: "#805e58", n: "#bcf4ff"
  };
  const cottage = { x: -2, y: -3, rows: [
    "............................................KK...................",
    "..........................................KKKKKK.................",
    "........................................KKKKIIKKKK...............",
    "......................................KKKKIIjjIIKKKK.............",
    ".....................................KKKIIjjjjjjIIKKK............",
    "...................................KKKTTjjjjjjjjjjITKK...........",
    ".................................KKjjKJJTTjjjjjjjTTOKK...........",
    "...............................KKjjPPKJJJJTTjjjTTOOOKK...........",
    ".............................KKjjPPRPKHHJJJJTTTOOOOHKK...........",
    "...........................KKjjPPRPPRKHHHHJJJIOOOHHHKK...........",
    ".........................KKjjPPRPPEPRRKHHHHHJIOHHHHKjK...........",
    ".......................KKjjPPRPPRRREPRKJHHHHHHHHHHHKjK...........",
    ".....................KKjjPWRPPRRRRRREPKjTJHHHHHjHHHKRjK..........",
    "................KKKKKjjPWWPEPRRRRRRRERKjjTTJHHHjHjjKREjK.........",
    "...............KjjjjjPWWPPRREPRRRRRRREEKjjjTTOHjjjjKREjK.........",
    "..............KjREEPPRPPRRRRREPRRRREERPPKKjjjjjjjKKEERPjK........",
    "............KKjRPPPEEPRRRRRRRERRREERPPRRRRKKjjjKKEERPPRRjK.......",
    "...........KjjRPRREPEPRRRRRRRREEERPPRRRRRRREKKKEERPPRRRRjK.......",
    "..........KjRWPRRREPEEPRRRRRREERPPEPRRRRRRRREEERPEPRRRRRRjK......",
    ".........KjRWPRRREEEPEEPRRREERPPRRREPRRRRRREERPPRREPRRRRRMjK.....",
    "........KjRWRRRREEEEEPERREERPPRRRRRREPRRREERPPRRRRREPRRRREjK.....",
    ".......KjWWRRRREEMEEEPEEERPEPRRRRRRRERREERPPRRRRRRRERRREERPjK....",
    ".....KKjWPRRRREEMMMEEEPEPPRREPRRRRRRREERPPEPRRRRRRRREEERPPRRjK...",
    "....KjjWPRRREEMMMMMEEEEPERRRREPRRRREERPPRRREPRRRRRREERPPEPRRjK...",
    "...KjRWPRRREEMMMMMjMEEEPERRRRERRREERPPRRRRRREPRRREERPPRRREPRRjK..",
    "..KjRPRRRREEMMMMjjjMMEEEPERRRREEERPEPRRRRRRRERREERPPRRRRRREPRMjK.",
    ".KjRPRRRREMMMMjjFJHjMEEEEPERREERPPRREPRRRRRRREERPEPRRRRRRRERREjK.",
    "KjRPRRRREMMMjjwFFJHHjMEEEPEEERPPRRRRREPRRRREERPPRREPRRRRRRREEMMjK",
    "KjERRREEMMjjJJJJFJHHjMMEEEPEPPRRRRRRRERRREERPPRRRRREPRRRREEMMMMjK",
    "KjEEREMMjjHHwFJJJJHHFjMEEEPEEPRRRRRRRREEERPPRRRRRRRERRREEMMMMMMjK",
    "KjEEEMjjHHJJHHFFJJJJFFjMEEEPEEPRRRRRREERPPEPRRRRRRRREEEMMMMMMMMjK",
    ".KjEMjHOHwHHJJHHFJJJJJjMMEEEPEEPRRREERPPRRREPRRRRRREEMMMMMMMMMjK.",
    "..KjjKHOHFFFHHJJHJHHJJJjMEEEPEERREERPPRRRRRREPRRREEMMMMMMMMMjjK..",
    "...KKKHOHFFFFFHHJJHHFFJJjMEEEPEEERPEPRRRRRRRERREEMMMMMMMMMjjKK...",
    ".....KHOHFFFFFFFHHJJHHFFjMEEEEPRPPRREPRRRRRRREEMMMMMMMMMjjKK.....",
    ".....KHOHFFFOOFFFFHHJJHHFjMEEEPERRRRREPRRRREEMMMMMMMMMjjHjK......",
    ".....KHOHFFFjjOOFFFFHHJJHHjMEEEPERRRRERRREEMMMMMMMMMjjjHHjK......",
    ".....KHOHFFFjjjjOOFFFFHHJJjMEEEEPRRRRREEEMMMMMMMMMjjjjjHHjK......",
    ".....KHOHFFFjjjjjjOOFFFFHHJjMEEEPERRREEMMMMMMMMMjjjjjjjHHjK......",
    ".....KHOHFFFjjjjjjjjOOFFFFHHjMEEEPREEMMMMMMMMMjjjjjjjjjHHjK......",
    ".....KHOHFFFjjjjjjjjjjOOFFFFjMEEEEEMMMMMMMMMjjjjjjjjjjjHHjK......",
    ".....KHOHFFFjjjjjjjjjjjjOFFFHjMEEEEMMMMMMMjjjFjjjjjjjjjHHjK......",
    ".....KHOHFFFjjjjjjjjjjjjjFFFJHjMEEEMMMMMjjJJjFjjjjjjjjjOHjK......",
    ".....KHOHFFFjjjjjjjjjjjjjFFFJHjMEEEMMMjjJJJJjFjjjjjjjOOHHjK......",
    ".....KHOHFFFjjjjjjjjjjjjjFFFJHjjMMMMjjHJJHJJjFjjjjjOOHHHHyK......",
    ".....KHOHFFTjjjjjjjjjjjjjFFFJHjJjMjjJJHJJHJJjFjjjOOHHFFyyyK......",
    ".....KkwHFFHTTjjjjjjjjjjjFFFJHjJjjjJJOHJJHJHjFjOOHHFFyyyykK......",
    ".....KkwwwFFHHTTjjjjjjjjjFFFJHjJjjHTOOHJJHJHjOOHHFFkyyykkkK......",
    ".....KkywwwwFFHHTTjjjjjjjFFFJHjJjjHTOOHJJHJHjHHFFyykykkkkkK......",
    ".....KyyyywwkwFFHHTTjjjjjFFFJHjJjjHTOOHJJHJHjFFyyyykkkDkkDK......",
    ".....KkkyDyykwwwFFHHTTjjjFFFJHjJjjHTOOHJJYGHjyyyykkkkkDDDK.......",
    ".....KkkkDyykywwwwFFHHTTjFFFJHjJjjHTOOHJHGOHjyykkkkkkDDKK........",
    "......KKkDkkyyyywwkwFFHHTTFFJHjJjjHTOOHJHHJHjkkDkkkDDKK..........",
    "........KKkkkkyDyykwwwFFHHFFJHjJjjHTOOHJJHJHjkkDkDDKK............",
    "..........KKkkkDyykywwwwFFFFJHjJjjHTOOHJJHJHjkkDDKK..............",
    "............KKkDkkyyyywwkwFFJHjJjjHTOOHJJHJHjDDKK................",
    "..............KKkkkkyDyykwwwHHjJjjHTOOHJJHHjjKK..................",
    "................KKkkkDyykywwwwjyyjHTOOHHHjjKK....................",
    "..................KKkDkkyyyywwkyyjHOOHHjjKK......................",
    "....................KKkkkkyDyykkkjHHHjjKK........................",
    "......................KKkkkDyykkkjHjjKK..........................",
    "........................KKkDkkkkkjjKK............................",
    "..........................KKkkkDDKK..............................",
    "............................KKDKK................................",
    "..............................K.................................."
  ] };
  const west = { x: 0, y: 0, rows: [
    "nn.........",
    "nndd.......",
    "Wdddjn.....",
    "HHddjnnd...",
    "HHHHjdndcc.",
    "ccHHHHddccc",
    "cdcdHHHHcdd",
    "dcccjdHHHHd",
    "ccccjcdcHHH",
    "..ccjccdccH",
    "....jcdcccc",
    "......cccdd",
    "........ccc",
    "..........c"
  ] };
  const westLit = { x: 0, y: 0, rows: [
    "FF.........",
    "FFFY.......",
    "FFFYjY.....",
    "HHFYjYYY...",
    "HHHHjYYYYY.",
    "GGHHHHYYYYY",
    "GGGGHHHHYYY",
    "GGGGjGHHHHY",
    "GGGGjGIIHHH",
    "..GGjGIIIIH",
    "....jGIIIII",
    "......IIIII",
    "........III",
    "..........I"
  ] };
  const east = { x: 0, y: -2, rows: [
    ".....nn",
    "...djdd",
    ".nddjHH",
    "nddHHHH",
    "WHHHHdd",
    "HHHdjcc",
    "Hcccjcd",
    "cdccj..",
    "ccc....",
    "d......"
  ] };
  const eastLit = { x: 0, y: -2, rows: [
    ".....YY",
    "...YjYY",
    ".FFYjHH",
    "FFFHHHH",
    "FHHHHGI",
    "HHHGjGI",
    "HGGGjGI",
    "GGGGj..",
    "GGG....",
    "G......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 84;
    paint(cottage);
    paint(t>=14&&t<54?westLit:west,11,34);
    paint(t>=25&&t<68?eastLit:east,45,35);
    return canvas;
  };
})();
return house_iso;
},
function(){
const shop_iso = (() => {
  // 店　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#713727", q: "#363047", c: "#258ee8",
    T: "#efa053", d: "#64ceff", I: "#ffdf9e", J: "#aa5128",
    j: "#482333", n: "#bcf4ff", Q: "#0b5263"
  };
  const shop = { x: -8, y: 2, rows: [
    "..................K.........................................",
    "................KKTKK.......................................",
    "..............KKTTTTTKK.....................................",
    "............KKTTTHHHTTTKK...................................",
    "........K.KKTTTHHHOOHHTTTKK.................................",
    ".......KIKTTTHHHOOOOOOHHTTTKK...............................",
    ".......KTIIHHHOOOOOOOOOOHHTTTKK.............................",
    ".......KHTTIIHHOOOOOOOOOOOHHTTTKK...........................",
    ".....KKjHHHTTIIHHOOOOOOOOOOOHHTTTKK.........................",
    "....KjjPPHHHHTTIIHHOOOOOOOOOOOHHTTTKK.......................",
    "...KjDPPPPPHHHHTTIIHHOOOOOOOOOOOHHTTTKK.....................",
    "..KjDPPPPPPPEHHHHTTIIHHOOOOOOOOOOOHHTTTKK...................",
    ".KjDDRRPPPPPEWWHHHHTTIIHHOOOOOOOOOOOHHTTTKK.................",
    ".KjDRRRRRPPEEWWWWHHHHTTIIHHOOOOOOOOOOOHHTTTKK...............",
    ".KjDRRRRRRREWWWWWWAHHHHTTIIHHOOOOOOOOOOOHHTTTKK.............",
    ".KjRRRRRRREECWWWWWAPPHHHHTTIIHHOOOOOOOOOOOHHTTTKK...........",
    "KjRRRRRRREECCCCWWAAPPPPHHHHTTIIHHOOOOOOOOOOOHHTTTKK.........",
    ".KjDRRRRREECCCCCCAPPPPPPEHHHHTTIIHHOOOOOOOOOOOHHTTTKK.......",
    ".KjDDDRREECCCCCCAARPPPPPEWWHHHHTTIIHHOOOOOOOOOOOHHTTTKK.....",
    "..KjjDDDEECCCCCAARRRRPPEEWWWWHHHHTTIIHHOOOOOOOOOOOHHTTTKK...",
    "...KKjjDDDCCCCCAARRRRRREWWWWWWAHHHHTTIIHHOOOOOOOOOOOHHTTTKK.",
    ".....KKjjDDDCCAARRRRRREECWWWWWAPPHHHHTTIIHHOOOOOOOOOOOHHTTTK",
    ".......KOjjDDDAARRRRREECCCCWWAAPPPPHHHHTTIIHHOOOOOOOHHTTIIJK",
    ".......KOIjjjDDDRRRRREECCCCCCAPPPPPPEHHHHTTIIHHOOOHHTTIIJJJK",
    ".......KOIjQnjjDDDRREECCCCCCAARPPPPPEWWHHHHTTIIHHHTTIIJJJJJK",
    ".......KOIjQnnnjjDDDEECCCCCAARRRRPPEEWWWWHHHHTTIITIIJJJJJJJK",
    ".......KOIjQddnCCjjDDDCCCCCAARRRRRREWWWWWWAHHHHTTIJJJJJJJJJK",
    ".......KOIjQdddCCCCjjDDDCCAARRRRRREECWWWWWAPPHHHHjJJJJJJJJHK",
    ".......KTTjQdCCCCCCnOjjDDDAARRRRREECCCCWWAAPPPPHHEjJJJJJHHJK",
    ".......KTTjQCCCCCCCdOjnjjDDDRRRRREECCCCCCAPPPPPPEEjJJJHHJJJK",
    ".......KTTjQCCCCCdddOjnnnjjDDDRREECCCCCCAARPPPPPEDjJHHJJJJJK",
    ".......KTTjQCCCcddddOjddnnnjjDDDEECCCCCAARRRRPPEEDjHJJJJJOJK",
    ".......KTTjQCCCcccddOjddddnWWjjDDDCCCCCAARRRRRREDDjJJJJOOJJK",
    ".......KTIjQCccccccnOjdddWWCCCCjjDDDCCAARRRRRREEDDjJJOOJHJJK",
    ".......KTIIIQQcccnncOjdWWddCCCCCQjjDDDAARRRRREEDDjJOOJJJHJJK",
    ".......KTTIIIIQQncccOjccdCCCCCCdQjIjjDDDRRRRREEDjJJJHJJJHJJK",
    ".......KTTTTIIIIQQccOjccCCCCCdddQjIJjjjDDDRREEDjJJJJHJJJHJJK",
    ".......KTOTTTTIIIIQQOjcccCCCCdddQjIJjOQjjDDDEEjJJJJJHJJJHJJK",
    ".......KTOOHTTTTIIIIOjccccCcccddQjIJjOQddjjDDjjJJJJJHJJJHJJK",
    ".......KTOOHOOTTTTIIIIQQccccccccQjIJjOQddddjjOjJOJJJHJJJHJJK",
    ".......KTJOHOOOOTTTTIIIIQQccccccQjIJjOQddddCCOjJOJJJHJJJHJJK",
    ".......KTJJHOOOOHOTTTTIIIIQQccccQjTJjOQcdCCnnOjJOJJJHJJJHJJK",
    ".......KHHJJJJOOHOOOTTTTIIIIQQccQjTJjOQcCnnddOjJOJJJHJJJHJJK",
    ".......KHHHHJJJJHOOOOHTTTTIIIIQQQjTJjOQcncccdOjJOJJJHJJJHJJK",
    "........KjHHHHJJHJOOOHOOTTTTIIIIQjTJjOQccccccOjJOJJJHJJJHJJK",
    ".........KKjHHHHJJJJOHOOOOTTTTIIIITJjOQQcccccOjJOJJJHJJJHJJK",
    "...........KKjHHHHJJJHOOOOHOTTTTIIIJjOOOQQcccOjJOJJJHJJJHJJK",
    ".............KKjHHHHJJJJOOHOOOTTTTIJjOOOOOQQcOjJOJJJHJJJHJJK",
    "...............KKjHHHHJJJJHOOOOHTTTJjOOOOOOjQOjJTJJJHJJJHJJK",
    ".................KKjHHHHJJHJOOOHOOTJjOOOOOOHHjjJTJJJHJJJHJJK",
    "...................KKjHHHHJJJJOHOOOJjOJJOOOHYGjJTJJJHJJJHJJK",
    ".....................KKjHHHHJJJHOOOJjOJTJJOjGGjJTJJJHJJJHJJK",
    ".......................KKjHHHHJJJJOJjOJTTTJJjjjJTJJJHJJJHJJK",
    ".........................KKjHHHHJJJJjOJTTTTTJOjJTJJJHJJJHJOK",
    "...........................KKjHHHHJJjOJJTTTTJOjJTJJJHJJJOOJK",
    ".............................KKjHHHJjOOOJJTTJOjJTJJJHJOOHJJK",
    "...............................KKjHJjjOOOOJJJOjJTJJJOOJJHJjK",
    ".................................KKjjjjjOOOOJOjJTJOOHJJJjjjK",
    "...................................KKjjjjjOOOOjJTOJJHJjjjjjK",
    ".....................................KKjjjjjOOjJTJJJjjjjjjK.",
    ".......................................KKjjjjjjJTJjjjjjjKK..",
    ".........................................KKjjjjJTjjjjjKK....",
    "...........................................KKjjJHjjjKK......",
    ".............................................KKjHjKK........",
    "...............................................KKK.........."
  ] };
  const hem0 = { x: -7, y: 16, rows: [
    "qRR....",
    "qPRRR..",
    "qRPPRRR",
    "qRRRPPR",
    "qRRRRRR",
    "qERRREE",
    ".qMEEEM",
    "..qMMMq",
    "...qqq."
  ] };
  const hem1 = { x: -1, y: 19, rows: [
    "qWW....",
    "qWWWW..",
    "qWWWWWW",
    "qWWWWWW",
    "qWWWWWW",
    "qCWWWCC",
    ".qBCCCB",
    "..qBBBq",
    "...qqq."
  ] };
  const hem2 = { x: 5, y: 22, rows: [
    "qRR....",
    "qPRRR..",
    "qRPPRRR",
    "qRRRPPR",
    "qRRRRRR",
    "qERRREE",
    ".qMEEEM",
    "..qMMMq",
    "...qqq."
  ] };
  const hem3 = { x: 11, y: 25, rows: [
    "qWW....",
    "qWWWW..",
    "qWWWWWW",
    "qWWWWWW",
    "qWWWWWW",
    "qCWWWCC",
    ".qBCCCB",
    "..qBBBq",
    "...qqq."
  ] };
  const hem4 = { x: 17, y: 28, rows: [
    "qRR....",
    "qPRRR..",
    "qRPPRRR",
    "qRRRPPR",
    "qRRRRRR",
    "qERRREE",
    ".qMEEEM",
    "..qMMMq",
    "...qqq."
  ] };
  const hem5 = { x: 23, y: 31, rows: [
    "qWW....",
    "qWWWW..",
    "qWWWWWW",
    "qWWWWWW",
    "qWWWWWW",
    "qCWWWCC",
    ".qBCCCB",
    "..qBBBq",
    "...qqq."
  ] };
  const hem6 = { x: 29, y: 34, rows: [
    "qRR....",
    "qPRRR..",
    "qRPPRRR",
    "qRRRPPR",
    "qRRRRRR",
    "qERRREE",
    ".qMEEEM",
    "..qMMMq",
    "...qqq."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 6, 1, 1);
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
    const t = frame % 48;
    paint(shop);
    const wave=t*Math.PI/24;
    [hem0,hem1,hem2,hem3,hem4,hem5,hem6].forEach((hem,i)=>{
      paint(hem,0,Math.round(.8*Math.sin(wave-i*.82))-1);
    });
    return canvas;
  };
})();
return shop_iso;
},
function(){
const door_iso = (() => {
  // 扉　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    G: "#ffbf2f", Y: "#fff28a", O: "#be6828", H: "#683122",
    q: "#363047", T: "#df8c3a", F: "#fff2ce", I: "#ffcd78",
    J: "#994722", j: "#462023"
  };
  const arch = { x: -6, y: -14, rows: [
    ".........................KKKKKKKKKKK..............",
    "......................KKKTTTTTTTTTTTKK............",
    "....................KKTTTTTTTTTTTTTTTTKK..........",
    "..................KKTTTTTTTTTIHHHHTHHTHHKK........",
    ".................KTTTTTTTTIHHTTTOTOOTOTTHHKK......",
    "...............KKTTTTTTTIHHTTOOOOOOOOOOOOTTHK.....",
    "..............KTTTTTTTIHTTTOOOOOOTTTTOOOOOOHHK....",
    ".............KTTTTTTTIHTOOIOOTTTTJJJJTTTTOOTTHK...",
    "............KTTTTTTIHHOOIITTTqqJqqqqJJJJJTOOOTHK..",
    "...........KTTTTTTIHTTIITTJqqqqqqqqqqqqqJOTTOTHK..",
    "..........KTTTTTTIHOIITTqqqqqqqqDqDqqqqqJJJOTOHHK.",
    ".........KTTTTTTITTITTJJqqqqqDDDDDDDqqqqqJJOOOTHK.",
    "........KTTTTTTIHOITJJqqqqqDDDDDDDDDDDqqqqJJOOTHK.",
    ".......KTTTTTTIHTITJJqqqDDDDDDDDDDDDDDDDqqqJOOOTK.",
    ".......KTTTTTIHTITJqqqDDDDDDDDDDDDDDDDDDqqqJJOOTHK",
    "......KTTTTTIHOITJJqqqDDDDDDDDDDDDDDDDDDDqqJJOOTHK",
    ".....KTTTTTTITITOJqqDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    ".....KTTTTTITOTJJqqDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "....KTTTTTIHOIJJqqqDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "....KTTTTTIHIOJqqqDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "...KTTTTTIHTIOJqqDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "...KHJTTTITIOJqqqDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "..KHJJHHITOIJJqqDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "..KHJHHHHTIOJqqDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    ".KHJJHHHHOIOJqqDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    ".KHJHHHHHIOJqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    ".KHJHHHHTIOJqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    ".KHJHHHHIOOJqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    ".KHJHHHHIOJJqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJJHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJJOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIJJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOTHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJOOHHK",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqjJHHKK.",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqHHKK...",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDDDqKKK.....",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDDDKKK........",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDDDDKK...........",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDDDKKK.............",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDDDDKK................",
    "KHJHHHHTIOJjqqDDDDDDDDDDDDDDDKKK..................",
    "KHJHHHHTOOJjqqDDDDDDDDDDDDDKK.....................",
    "KHJHHHHTOOJjqqDDDDDDDDDDKKK.......................",
    "KHJHHHHTOOJjqqDDDDDDDDKK..........................",
    "KHJHHHHTOOJjqqDDDDDKKK............................",
    "KHJHHHHTOOJjqqDDDKK...............................",
    "KHJHHHHTOOJjqqKKK.................................",
    "KHJHHHHTOOHHKK....................................",
    ".KKHHHHTHHKK......................................",
    "...KKHHHKK........................................",
    ".....KKK.........................................."
  ] };
  const panel = { x: 2, y: -7, rows: [
    "........................j.j.........",
    ".....................jjjjjHjjj......",
    "...................jjHHHHHHHjHjj....",
    "................jjjHHJJJJJJHHHHHj...",
    "..............jjHHHHJTOJOOJHJJHHj...",
    "..............jHJJJHTTOOOOJHTTJJHj..",
    "............jjHJOOJHTTOOOOJHTTJJHHj.",
    "...........jHHJJOOJHTTOOOOJHTTOOJHj.",
    "..........jHHJOOOOJHTTOOOOJHTTOOJHH.",
    ".........jjHJTOOOOJHTTOOOOJHTTOOJJHj",
    ".........HHHTTOOOOJHTTOOOOJHTTOOOJHj",
    "........jHJHTTOOOOJHTTOOOOJHTTOOOJHj",
    ".......jHJJHTTOOOOJHTTOOJOJHTTOOOJHj",
    "......jHHOJHTTOOOOJHTTOOJOJHTTOOOJHj",
    "......jHJOJHTTOOOOJHTTOOJOJHTTOOOJHj",
    "......HJJOJHTTOOOOJHTTOOJOJHTTOOOJHj",
    ".....jHJOOJHTTOOOOJHTTOJOOJHTTOOOJHj",
    ".....HJOOOJHTTOOOOJHTTOJOOJHTTOOOJHj",
    "....jHJOOOJHKTKOOOJHTTOJOOJHTYYYOJHj",
    "....jHJOOKKKqKqKKKJHTTOJOOJHFFFYYJHj",
    "....KJOKKqqqBDDDqOJHTTOJOOJFFFFYYGHj",
    "..KKqKKqqBBBBDDqKOJHTTOJOOYFFFFYYGOj",
    ".KqqqqqBBDBSDDqKOOJHTTOJOOYYYYYYGOJj",
    "KqSBqBBDDDDDDqKOOOJHTTOJOOGYYYYGGOJj",
    "KqSBqDDDDDDDqqOOOOJHTTOJOOjGGGGGOJHj",
    "KqSBqDDDDqqqKKOOOOJHTTOJOOjjOOOOJJHj",
    "KqSBqDDqqKKKTTOTOOJHTTOJOOjjjJJJjJHj",
    "KqBBqqqKKJJHTTOTOOJHTTOJOOjjDDjjjJHj",
    "KqqqqKKOOJJHTTOTOOJHTTOOOOjjDDjjOJHj",
    "KqqqKJOOOJJHTTOTOOJHTTOOOOJjjDjHOJHj",
    "KqKKHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    ".K.jHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOOJJHTTOTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOOJJHKTKTOOJHTTOOOOJHTTOHOJHj",
    "...jHJOOJKKKqKqKKKJHTTOOOOJHTTOHOJHj",
    "...jKJOKKqqqBDDDqOJHTTOOOOJHTTOHOJHj",
    "..KKqKKqqBBBBDDqKOJHTTOOOOJHTTHJJJHj",
    ".KqqqqqBBDBSDDqKOOJHTTOOOOJHTJHHHHjj",
    "KqSBqBBDDDDDDqKOOOJHTTOOOOJHJHHjjj..",
    "KqSBqDDDDDDDqqTOOOJHTTOOJJHHHjj.....",
    "KqSBqDDDDqqqKKOOOOJHTJJJHHjjj.......",
    "KqSBqDDqqKKKTTOOOOJHJHHHjj..........",
    "KqBBqqqKKOJHTTOOJJJHHjjj............",
    "KqqqqKKOJOJHTTJJHHHjj...............",
    "KqqqKJOOJOJHJJHHjjj.................",
    "KqKKHJOOOJJHHHjj....................",
    ".K.jHJJJJHHjjj......................",
    "...jHJHHHjj.........................",
    "...jHHjjj...........................",
    "...jjj..............................",
    "...j................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 22, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 68;
    const open=pulse(t,10,26,34,55);
    paint(arch);
    const width=Math.round(32*(1-open*.34));
    for(let i=-3;i<=width;i++){
      const column=i<0?i:Math.round(i*32/width);
      const dx=5+column-panel.x;
      const drop=Math.round(5*open*column/32);
      for(let j=0;j<panel.rows.length;j++){
        const c=panel.rows[j][dx];
        if(c&&c!==".")dot(5+i,panel.y+j+drop,c);
      }
    }
    return canvas;
  };
})();
return door_iso;
},
function(){
const window_iso = (() => {
  // 窓　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    O: "#d17638", H: "#733828", b: "#3877ad", c: "#5aa9e6",
    T: "#efa754", d: "#80d3ff", I: "#ffe395", J: "#ad5026",
    j: "#482333", n: "#bbf2ff"
  };
  const outer = { x: -6, y: -17, rows: [
    ".........................................KKKK..........",
    "......................................KKKTTTTKK........",
    "...................................KKKTTTTTTTTTKK......",
    "................................KKKTTTTTTTTTTIIIjK.....",
    ".............................KKKTTTTTTTTTTIIIITOjK.....",
    "..........................KKKTTTTTTTTTTIIIITTTTOjK.....",
    ".......................KKKTTTTTTTTTTIIIITTTTTTJOjK.....",
    "....................KKKTTTTTTTTTTIIIITTTTTTJJJJOjK.....",
    ".................KKKTTTTTTTTTTIIIITTTTTTJJJjjjHOjK.....",
    "..............KKKTTTTTTTTTTIIIITTTTTTJJJjjjDDjHOjK.....",
    "...........KKKTTTTTTTTTTIIIITTTTTTJJJjjjDDDDDjHOjK.....",
    "........KKKTTTTTTTTTTIIIITTTTTTJJJjjjDDDDDDDDjHOjK.....",
    ".....KKKTTTTTTTTTTIIIITTTTTTJJJjjjDDDDDDDDDDDjHOjK.....",
    "..KKKTTTTTTTTTTIIIITTTTTTJJJjjjDDDDDDDDDDDDDDjHOjK.....",
    ".KTTTTTTTTTTIIIITTTTTTJJJjjjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KTTTTTTTTIIIITTTTTTJJJjjjjjjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KTTTTTIIIITTTTTTJJJjjjjjjIJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KTTTTIITTTTTTJJJjjjjjjIIIHJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KTTTTIjTTTJJJjjjjjjIIIHHHbJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJTTIjTJJjjjjjjIIIHHHbbbCJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHIjTJjjjjIIIHHHbbbCCCnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjIIHHHbbbnCWCCCnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbbbnnnCWCCCnCJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnnnWCCCnnnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnnCCCCnnCdJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnCWCCCdCddJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnCWCCdCdddJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnCWCCCddddcJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbddWCCCddccccJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbdCCCCcccccccJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbCWCCCccccccbJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbWCCCccccbbbTTjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbCCCccbbbTTTOOjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbCCbbbTTTOOOHJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbCCTTTOOOHHHbJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHTTTOOOHHHbbbCJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTTOOOHHHbbbnCCnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTOHHHbbbnnnCCCnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbbbnnnnnnCCnnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnnnnnCCCnnJjDDDDDDDDDDDDDDDDDjHOjK.....",
    "KHJHHHjTJjjTHbnnnnnnnCCnnnJjDDDDDDDDDDDDDDDDDjJOjK.....",
    "KHJHHHjTJjjTHbnnnnnnCCddddJjDDDDDDDDDDDDDDDDDjJjjKK....",
    "KHJHHHjTJjjTHbnnnnnCCCddndJjDDDDDDDDDDDDDDDDjjjTTjjKK..",
    "KHJHHHjTJjjTHbnndddCCddndcJjDDDDDDDDDDDDDjjjTTTTTTTjjK.",
    "KHJHHHjTJjjTHbddddCCddcnccJjDDDDDDDDDDjjjTTTTTTTTTTIIjK",
    "KHJHHHjTJjjTHbdddCCcccncccJjDDDDDDDjjjTTTTTTTTTTIIIOOjK",
    "KHJHHHjTJjjTHbddcCCccccccbJjDDDDjjjTTTTTTTTTTIIIOOOOOjK",
    "KHJHHHjTJjjTHbccCCCccnbbbOJjDjjjTTTTTTTTTTIIIOOOOOOHHjK",
    "KHJHHHjTJjjTHbccCCcbnbOOOjjjjTTTTTTTTTTIIIOOOOOOHHHjjK.",
    "KHJHHHjTJjjTHbcCCbbOOOjjjjTTTTTTTTTTIIIOOOOOOHHHjjjKK..",
    "KHJHHHjTJjjTHbbbOOOjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK....",
    "KHJHHHjTJjjTHOOOjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK.......",
    "KHJHHHjTJjjTOjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK..........",
    "KHJHHHjTJjjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK.............",
    "KHJHHHjjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK................",
    "KHJHjjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK...................",
    "KHjjTTTTTTTTTTTIIIOOOOOOHHHjjjKKK......................",
    "KjTTTTTTTTTTIIIOOOOOOHHHjjjKKK.........................",
    "KjHJJTTTTIIIOOOOOOHHHjjjKKK............................",
    "KjHHHJJJIOOOOOOHHHjjjKKK...............................",
    "KjHHHHHOOOOOHHHjjjKKK..................................",
    ".KjjHHHOOHHHjjjKKK.....................................",
    "..KKjjHHHjjjKKK........................................",
    "....KKjjjKKK...........................................",
    "......KKK.............................................."
  ] };
  const right = { x: 0, y: 0, rows: [
    "jjjjjjjjjjjjjjjjjj",
    "jJIIIIIIIIIIIIIIIj",
    "jJHHHHHHHHHHHHHHTj",
    "jJbbbbbbbbbbbbbHTj",
    "jJCCCCWCnnnnnnbHTj",
    "jJnCCCCWCnnnnnbHTj",
    "jJnnCCCCWCnnnnbHTj",
    "jJCnnCCCCWCnnnbHTj",
    "jJnCnnCCCWCnnnbHTj",
    "jJddCddCCCWCddbHTj",
    "jJdddCdCCCCWCdbHTj",
    "jJddddddCCCCWCbHTj",
    "jJcccccccCCCCWbHTj",
    "jJccccccccCCCCbHTj",
    "jJcccccccccCCCbHTj",
    "jJbbbbbbbbbbCCbHTj",
    "jTTTTTTTTTTTTTTTTj",
    "jOOOOOOOOOOOOOOOTj",
    "jJHHHHHHHHHHHHHHTj",
    "jJbbbbbbbbbbbbbHTj",
    "jJCCCnnnnnnnnnbHTj",
    "jJnCCCnnnnnnnnbHTj",
    "jJnnCCCnnnnnnnbHTj",
    "jJnnCCCnnnnnnnbHTj",
    "jJnnnCCCnnnnnnbHTj",
    "jJndddCCCdddddbHTj",
    "jJdndddCCCddddbHTj",
    "jJddndddCCCdddbHTj",
    "jJccnccccCCcccbHTj",
    "jJcccncccCCCccbHTj",
    "jJccccncccCCCcbHTj",
    "jJbbbbbnbbbCbbbHTj",
    "jJOOOOOOOOOOOOOOTj",
    "jjjjjjjjjjjjjjjjjj"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 25, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const open=pulse(t,12,25,36,56);
    paint(outer);
    const width=Math.round(17*(1-open*.39));
    for(let i=0;i<=width;i++){
      const x=39-i;
      const j=17-Math.round(i*17/width);
      const y=5+Math.floor(-.33*x)+Math.round(2*open*i/width);
      for(let k=0;k<34;k++)dot(x,y+k,right.rows[k][j]);
    }
    if(t>=10&&t<=48){
      for(let y=9;y<=35;y++){
        if(y>=21&&y<=24)continue;
        const x=t-Math.round(y/2);
        if(x>=8&&x<19)line("W",x,y+Math.floor(-.33*x),x+1,y+Math.floor(-.33*(x+1)));
        if(x>25+Math.round(6*open)&&x<35){
          const h=y+Math.floor(-.33*x)+Math.round(2*open*(39-x)/width);
          line("W",x,h,x+1,h);
        }
      }
    }
    return canvas;
  };
})();
return window_iso;
},
function(){
const table_iso = (() => {
  // テーブル　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#c77734", H: "#61301f", T: "#e7a05d",
    F: "#fff1bc", I: "#ffd68b", J: "#985329"
  };
  const table = { x: -2, y: -2, rows: [
    "......................KK.........................................",
    "....................KKHHKK.......................................",
    "..................KKHHIIHHKK.....................................",
    "................KKHHTIITIIHHKK...................................",
    "..............KKHHTIITTTTTIIHHKK.................................",
    "............KKHHIIITTTTTTTTTIIHHKK...............................",
    ".........KKKHHTOIIITTTOTTTTTTTIIHHKK.............................",
    "........KHHHTIITOOTIITTOOTTTTTTTIIHHKK...........................",
    "......KKHITIITTTTTOOTIITTOOTTTTTTTIIHHKK.........................",
    "....KKHHJIIITTTTTTTTOOTIITTOOTTTTTTTIIHHKK.......................",
    "..KKHHTIIJJTIITOOTTTTTOOTIITTOOTTTTTTTIIHHKK.....................",
    ".KHHTIITTTTJJTIITOOTTTTTOOTIITTOOTTTTTTTIIHHKK...................",
    "KHIIITTTTTTTTJJTIITOOTTTTTOOTIITTOOTTTTTTTIIHHKK.................",
    "KHOIIOTTOOTTTTTJJTIITOOTTTTTOOTIITTOOOTTTTTTIIHHKK...............",
    "KHOOOIIOTTOOTTTTTJJTIITOOTTTTTOOTIITTTOOOTTTTTIIHHKK.............",
    "KHOOTOOIIOTTOOTTTTTJJTIITOOTTTTTOOTIITTTTOOTTTTTIIHHKK...........",
    "KHJJOTTOOIIOTTOOTTTTTJJTIITOTTTTTTOOTIITTTTOOTTTTTIIHHKK.........",
    "KHHJJJOTTOOIIOTTOOTTTTTJJTIIOOTTTTTTOOTIITTTTOOTTTTTIIHHKK.......",
    ".KHHHJJJOTTOOIIOTTOOTTTTTJJTIIOOTTTTTTOOTIITTTTOTTTTTTIIHHKK.....",
    "..KHHHHJJJOTTOOIIOTTOOTTTTTJJTIIOOTTTTTTOOTIITTTTTTTTTTTIIHHKK...",
    "..KHHHHHHJJJOTTOOIIOTTOTTTTTTJJTIIOOTTTTTTOOTIITTTTTTTTTTTIIHHK..",
    "..KHJHHHHHHJJJOTTOOIIOTOOTTTTTTJJTIIOOTTTTTTOOTIITTTTTTTTTTTIIHK.",
    "..KHJHHHHHHHHJJJOTTOOIIOTOTTTTTTTJJTIITTTTTOOOOOTIITTTTTTTTTTTIHK",
    "..KHJHHHHHHHHHHJJJOTTOOIIOOOTTTTTTTJJTIITTTOTOOOOOTIITTTTTTTIIOHK",
    "..KHJHHHHHHHHHHHHJJJOOOOOIIOIOTTTTTTTJJTIITTTTTOTTOOTIITTTIIOOOHK",
    "..KHJHJHHHHHHHHHHHHJJJOOOOOIIIIOTTTTTTTJJTIITTTTTTTTOOTIIIOOOOOHK",
    "..KHJHJJOHHHHHHHHHHHHJJJOOOOOIIIIOTTTTTTTJJTIITTTTTTTTOOOOOOOOJHK",
    "..KHJHJJOTOHHHHHHHHHHHHJJJOOOOOIIIITTTTTTTTJJTIITTTTIIOOOOOOJJHHK",
    "..KHJHJJOTOJOHHHHHHHHHHHHJJJOOOOOIIOTTTTTTTTTJJTIIIIOOOOOOJJHHHK.",
    "..KHJHJJOTOJOHKHHHHHHHHHHHHJJJOOOOOIIOTTTTTTTTTJJIOOOOOOOJHHHHK..",
    "..KHJHJJOTOJOHKKKHHHHHHHHHHHHJJJOOOOOIIOTTTTTTIIOOOOOOOJHHHHHHK..",
    "..KHJHJJOTOJOHK..KHHHHHHHHHHHHHJJJOOOOOIIOTTIIOOOOOOOJHHHHHHHHK..",
    "..KHJHJJOTOJOHK..KHJJHHHHHHHHHHHHJJJOOOOOITIOOOOOOOJHHHHHHHHHHK..",
    "..KHJHJJOTOJOHK..KHHJJJHHHHHHHHHHHHJJJOOOOTOOOOOOJHHHHHHHHHHHHK..",
    "..KHJJJJOOOJOHK..KHHHHJOOHHHHHHHHHHHHJJJOOTOOOJJHHHHHHHHHHHHOHK..",
    "..KHJJJJOOOJOHK...KHHHHHHHHHHHHHHHHHHHHJJJTOJJHHHHHHHHHHHHOJOHK..",
    "..KHJJJJOOOJOHK....KHHHHHHHKKHHHHHHHHHHHHJJJHHHHHHHHHHHHOTOJOHK..",
    "..KHJJJJOOJOOHK.....KKHHHKK..KKHHHHHHHHHHHHHHHHHHHHHHHJJOTOJOHK..",
    "..KHJJJJOOJOOHK.......KKK......KKHHHHHHHHHHHHHHHHHHHJHJJOTOJOHK..",
    "..KHJJJJOOOOOHK..................KKHHHHHHHHHHHHHHHKHJHJJOTOJOHK..",
    "..KHJJJJOOOOOHK....................KHHHHHHHHHHHHKKKHJHJJOTOJOHK..",
    "..KHHJJJOOOOHHK....................KHJHHHHHHHHHK..KHJHJJOTOJOHK..",
    "..KHHHHJOOHHHHK....................KHJHJJHHHJOHK..KHJJJJOOOJOHK..",
    "...KHHHHHHHHHK.....................KHJHJJOTOJOHK..KHJJJJOOOJOHK..",
    "....KHHHHHHHK......................KHJHJJOTOJOHK..KHJJJJOOOJOHK..",
    ".....KKHHHKK.......................KHJHJJOTOJOHK..KHJJJJOOJOOHK..",
    ".......KKK.........................KHJHJJOTOJOHK..KHJJJJOOJOOHK..",
    "...................................KHJHJJOTOJOHK..KHJJJJOOOOOHK..",
    "...................................KHJHJJOTOJOHK..KHJJJJOOOOOHK..",
    "...................................KHJHJJOTOJOHK..KHHJJJOOOOHHK..",
    "...................................KHJJJJOOOJOHK..KHHHHJOOHHHHK..",
    "...................................KHJJJJOOOJOHK...KHHHHHHHHHK...",
    "...................................KHJJJJOOOJOHK....KHHHHHHHK....",
    "...................................KHJJJJOOJOOHK.....KKHHHKK.....",
    "...................................KHJJJJOOJOOHK.......KKK.......",
    "...................................KHJJJJOOOOOHK.................",
    "...................................KHJJJJOOOOOHK.................",
    "...................................KHHJJJOOOOHHK.................",
    "...................................KHHHHJOOHHHHK.................",
    "....................................KHHHHHHHHHK..................",
    ".....................................KHHHHHHHK...................",
    "......................................KKHHHKK....................",
    "........................................KKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const pass=pulse(t,7,50,51,62);
    paint(table);
    if(t>=7&&t<51){
      for(let row=0;row<3;row++){
        const start=Math.round(42*pass)-8;
        const x0=[17,10,4][row];
        const y0=[2,5,8][row];
        for(let j=0;j<10;j++){
          const d=start+j;
          if(d>1&&d<39)dot(x0+d,y0+Math.floor(d/2),j>=3&&j<7?"F":"I");
        }
      }
    }
    return canvas;
  };
})();
return table_iso;
},
function(){
const chair_iso = (() => {
  // 椅子　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#cd722c", H: "#633222", T: "#f19b49",
    I: "#ffcf79", J: "#9b4d28"
  };
  const chair = { x: -4, y: -3, rows: [
    "........................K.............................",
    "......................KKHKK...........................",
    "....................KKHHIHHKK.........................",
    "..................KKHHIITIIHHK........................",
    "................KKHHIITTIIIIIHK.......................",
    "..............KKHHIITTIIIIITHHK.......................",
    "............KKHHIITTIIIIITTTHHK.......................",
    "..........KKHHIITTIIIIITTTTTHHK.......................",
    "........KKHHIITTIIIIITTTTTTOHHK.......................",
    "......KKHHIITTIIIIITTTTTTOOOHHK.......................",
    "....KKHHIITTIIIIITTTTTTOOOJOHHK.......................",
    "..KKHHIITTIIIIITTTTTTOOOJJOHHHK.......................",
    ".KHHIITTIIIIITTITTTOOOJJOHHHHK........................",
    "KHIITTIIIIITTIITTOOOJJOHHHHHK.........................",
    "KHHIIIIIITTIITTOOOJJOHHHHHOOK.........................",
    "KHHJHIITTIITTOOOJJOHHHHHTTOOK.........................",
    "KHHJHTTIITTOOOJJOHHHHHJJTTOOK.........................",
    "KHHJHTTTTOOOJJOHHHHHKJJJTTOOK.........................",
    "KHHJHTTOOOJJOHHHHHKKKJJJTTOOK.........................",
    "KHHJHOOOOOOHHHHHTOK.KJJJTTOOK.........................",
    "KHHJHOOOOHHHHHJTTOK.KJJJTTOOK.........................",
    "KHHHHOOHHHHHKJJTTOK.KJJJTTOOK.........................",
    ".KHHHHHHHHKKKJJTTOK.KJJJTTOOK.........................",
    "..KHHHHHOOK.KJJTTOK.KJJJTTOOKK........................",
    "..KJJHTTOOK.KJJTTOK.KJJJTTOOHHKK......................",
    "..KJJJTTOOK.KJJTTOK.KJJJTTOOTTHHKK....................",
    "..KJJJTTOOK.KJJTTOKKHHHJTTHHTTTTHHKK..................",
    "..KJJJTTOOK.KJJTTOHHOHHJHHHHTTTTTTHHKK................",
    "..KJJJTTOOK.KJJTTOOTTTTHHHTTTTTTTTOTHHKK..............",
    "..KJJJTTOOK.KJJTTOTTTTTTTTTTTTTTOOTTITHHKK............",
    "..KJJJTTOOKKHJJTTOTTTTTTTTTTTTOOTTIITTTTHHKK..........",
    "..KJJJTTOOHHOHJTOHTTTTTTTTTTOOTTIITTTTTTTTHHKK........",
    "..KJJJTTOOOTTHHHHHTTTTTTTTOOTTIITTTTTTTTTTOTHHKK......",
    "..KJJJTTOOTTTTHHHTTTTTTTOOTTIITTTTTTTTTTOOTTITHHKKK...",
    "..KJJJTTOOTTTTTTTTTTTTOOTTIITTTTTTTTTTOOTTIITTTTHHHK..",
    "..KHHJTTHHTTTTTTTTTTOOTTIITTTTTTTTTTOOTTIITTTTTTTTIHK.",
    "..KHHJHHHHTTTTTTTTOOTTIITTTTTTTTTTOOTTIITTTTTTTTIITTHK",
    "..KHJHHHTIITTTTTOOTTIITTTTTTTTTTOOTTIITTTOTTTTIITTOOHK",
    "..KHJJJJJITIITOOTTIITTTTTTTTTTOOTTIITTTOOTTTIITTOOOOHK",
    "..KHJJJJJJJITOITIITTTTTTTTTTOOTTIITTTOOTTTIITTOOOOOOHK",
    "..KHHJHJJJJJJIIIITTTTTTTTTOOTTIITTTOOTTTIITTOOOOOOHOHK",
    "..KHHHHHHJJJJJJITIITTTTTOOTTIITTTOOTTTIITTOOOOOOHHHHHK",
    "..KHHHHHHHHJJJJJJITIITOOTTIITTTTOTTTIITTOOOOOOHHHHHHHK",
    "..KHJHHHHHHHHJJJJJJITOITIITTTTTTTTIITTOOOOOOHHHHHHHHHK",
    "..KHJHJHHHHHHHHJJJJJJIIIITTTTTTTIITTOOOOOOHHHHHHHHOOHK",
    "..KHJHJOTHHHHHHHHJJJJJJITIITTTIITTOOOOOOHHHHHHHHOTOOHK",
    "..KHJHJOTOOHHHHHHHHJJJJJJITIIITTOOOOOOHHHHHHHHHJOTOOHK",
    "..KHJHJOTOOHKHHHHHHHHJJJJJJITTOOOOOOHHHHHHHHHJHJOTOOHK",
    "..KHJHJOTJOHKKKHHHHHHHHJJJJJTOOOOOHHHHHHHHKKHJHJOTJOHK",
    "..KHJHJOTJOHK..KKHHHHHHHHJJJTOOOHHHHHHHHKK.KHJHJOTJOHK",
    "..KHJHJOTJOHK....KKHHHHHHHHJTOHHHHHHHHKK...KHJHJOTJOHK",
    "..KHHHJOOJHHK......KKHHHHHHHTHHHHHHHKK.....KHHHJOOJHHK",
    "..KHHHHHHHHHK........KKHHHHHHHHHHHKK.......KHHHHHHHHHK",
    "...KHHHHHHHK..........KHJHHHHHHHKK..........KHHHHHHHK.",
    "....KKHHHKK...........KHJHJHHHOHK............KKHHHKK..",
    "......KKK.............KHJHJOTOOHK..............KKK....",
    "......................KHJHJOTOOHK.....................",
    "......................KHJHJOTOOHK.....................",
    "......................KHJHJOTJOHK.....................",
    "......................KHJHJOTJOHK.....................",
    "......................KHJHJOTJOHK.....................",
    "......................KHHHJOOJHHK.....................",
    "......................KHHHHHHHHHK.....................",
    ".......................KHHHHHHHK......................",
    "........................KKHHHKK.......................",
    "..........................KKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 60;
    const lift=pulse(t,8,23,28,43);
    turn(chair,23,59,lift*.105*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return chair_iso;
},
function(){
const bed_iso = (() => {
  // ベッド　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#cc7433", H: "#702f1e",
    b: "#1d4eab", a: "#202e63", c: "#337ce2", T: "#ea9c48",
    d: "#5bb8ff", I: "#ffdf9e", J: "#9d502d", n: "#9fe8ff"
  };
  const bed = { x: -3, y: -5, rows: [
    "......................KKK........................................",
    "....................KKHHHKK......................................",
    "...................KHHHHHHHK.....................................",
    "..................KHHHTTTHHHK....................................",
    ".................KHHIITTTIIHHK...................................",
    ".................KHHJIIIIIOHHK...................................",
    "................KKHHJJJITOOHHK...................................",
    "..............KKHHTHJJJTTOOHHK...................................",
    "............KKHHTTTHJJJTTOOHHK...................................",
    "..........KKHHTTTTTHJJJTTOOHHK...................................",
    "....KKK.KKHHTTTTTTTHJJJTTOOHHK...................................",
    "..KKHHHKHHTTTTTTTTIHJJJTTOOHHK...................................",
    ".KHHTTTHHTTTTTTTIIOHJJJTTOOHHK...................................",
    "KHIITTTIIHTTTTIIOTTHJJJTTOOHHK...................................",
    "KHJIIIIIOHTTIIOTTOOHJJJTTOOHHK...................................",
    "KHJJJITOOHIIOTTOOOOHSSSSSSOHHK...................................",
    "KHJJJTTOOHOTTOOOOOSSACCWWWSSHK...................................",
    "KHJJJTTOOHTOOOOOSSACWWWWWWWCSSKK.................................",
    "KHJJJTTOOHOOOOOSACWWWWWCCCCWWASSK................................",
    "KHJJJTTOOHOOOSSCCWWWWWWWWWWWWWCASK...............................",
    "KHJJJTTOOHOSSCCWWWWWWWWWWWWWWWCCASK..............................",
    "KHJJJTTOOHSCCWWWWWWWWWWWWWWWWWCCASK..............................",
    "KHJJJTTOOHCCWWWWWWWWWWWWWWWWWCCAASK..............................",
    "KHJJJTTOOHWWWWWWWWWWWWWWWWWCCCCASK...............................",
    "KHJJJTTOOHWWWWWWWWWWWWWWWCCCCCAASKK..............................",
    "KHJJJTTOOHWWWWWWWWWWWWWCCCCCAAAASBBKK............................",
    "KHJJJTTOOHWCCCCWWWWWWCCCCCAAAAASWWWBBKK..........................",
    "KHJJJTTOOHCWWWWWWWWCCCCCAAAAASSWWWWWWBBKK........................",
    "KHJJJTTOOHACCWWWWCCCCAAAAAASSWWWWWWWWWWBBKK......................",
    "KHJJJTTOOHAWWCCCCCCAAAAAASSWWWWWWWWWWWWWWBBKK....................",
    "KHJJJTTOOHAAAWWCCAAAAAAASWWWWWWWWWWWWWWWWWWBBKK..................",
    "KHJJJTTOOHSAAAAWWAAAAASSWWWWWWWWWWWWWWWWWWWWWBBKK................",
    "KHJJJTTOOHHSSAAAAAAASSWWWWWWWWWWWWWWWWWWWWWWWWWBBKK..............",
    "KHJJJTTOOHHHHSSSAASSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBKK............",
    "KHJJJTTOOHHHHHHHSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBKK..........",
    "KHJJJTTOOHHHHHHHWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBKK........",
    "KHJJJTTOOHHHHHHAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBKKKK....",
    "KHJJJTTOOHHHHBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBHHKK..",
    "KHJJJTTOOHHBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBHHK.",
    "KHJJJTTOOHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBIHK",
    "KHJJJTTOOHBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWABOHK",
    "KHJJJTTOOHOBBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAABOHK",
    "KHJJJTOOOHJOOBBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAABOHK",
    "KHHHJTOHHHHJJOOBBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWWWWWAAAAAAABOHK",
    "KHHHHHHHHHHHHJJOOBBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWWWWWAAAAAAAAABOHK",
    ".KHHHHHHHHHHHHHJJOOBBHHSSBBBBBBCCAAWWWWWWWWWWWWWWWAAAAAAAAAABBOHK",
    "..KKHHHKKHHHHHHHHJJOOBBHHSSBBBBBBCCAAWWWWWWWWWWWAAAAAAAAAABBHBOHK",
    "....KKK..KKHHHHHHHHJJOOBBHHSSBBBBBBCCAAWWWWWWWAAAAAAAAAABBHHBHOHK",
    "...........KKHHHHHHHHJJOOBBHHSSBBBBBBCCAAWWWAAAAAAAAAABBHHBBTHOHK",
    ".............KKHHHHHHHHJJOOBBHHSSBBBBBBCCAAAAAAAAAAABBHHBBTTOHOHK",
    "...............KKHHHHHHHHJJOOBBHHSSBBBBBBCCAAAAAAABBHHBBTTOOHHOHK",
    ".................KKHHHHHHHHJJOOBBHHSSBBBBBCAAAAABBHHBBTTOOHHHHOHK",
    "...................KKHHHHHHHHJJOOBBHHSSBBBCAAABBHHBBTTOOHHHHHHHHK",
    ".....................KKHHHHHHHHJJOOBBHHSSBCABBHHBBTTOOHHHHHHHHHHK",
    ".......................KKHHHHHHHHJJOOBBHHSSBHHBBTTOOHHHHHHHHHHHK.",
    ".........................KKHHHHHHHHJJOOBBHHHBBTTOOHHHHHHHHHHHKK..",
    "...........................KKHHHHHHHHJJOOBBBTTOOHHHHHHHHKKKKK....",
    ".............................KKHHHHHHHHJJOTTOOHHHHHHHHKK.........",
    "...............................KKHHHHHHHHJOOHHHHHHHHKK...........",
    ".................................KKHHHHHHHHHHHHHHHKK.............",
    "...................................KKHHHHHHHHHHHKK...............",
    ".....................................KHHHHHHHHHK.................",
    "......................................KHHHHHHHK..................",
    ".......................................KKHHHKK...................",
    ".........................................KKK....................."
  ] };
  const quilt = { x: 10, y: 14, rows: [
    "...................BKK.............................",
    ".................BBWWBKK...........................",
    "...............BBWWWWWWBKKK........................",
    "..............BWWWWWWWWWWABKK......................",
    "............BBWWWWWWWWWWWWWABKK....................",
    "...........BWWWWWWWWWWWWWWABnddKK..................",
    ".........BBWWWWWWWWWWWWWABnndddddKK................",
    ".......BBWWWWWWWWWWWWWABBndddddddddKK..............",
    "......BWWWWWWWWWWWWWAABnddddddddddcddKK............",
    "....BBWWWWWWWWWWWWWABBdddddddddddddccddKK..........",
    "..BBWWWWWWWWWWWWWABBdddddddddndddddddccddKK........",
    ".BWWWWWWWWWWWWWAABBddddddddnndddnnnnddcccddKK......",
    "BWWWWWWWWWWWWWABBBdddddddnndddddddddnndccccddK.....",
    "KAWWWWWWWWWWABBBdddddddnndddddddddddddnndccccdK....",
    "KAWAWWWWWWAABBBddddddnndddddddddddddddddddcccccK...",
    "KAWCCAWWAABBBddddddnndddddddddddddddddddddccccccK..",
    "KAWAACCABBBBdddddnnddddddddddddddddddddddddcccccaK.",
    "KAWAAACABBdnndddnddddddddddddddddddddddddddccccccK.",
    "KAWAAACABBcddnnddddddddddnndddddddddddddddddcccccaK",
    "KAWAAACABBcccddddddddddnnddddddddddddddddddcccbbbaK",
    "KAWAAACABBcccccddddddnndddddddnddddddddddcccbbbbbbK",
    "KAWAAACABBcccdcccdddddddddddnndddddddddccccbcbbbbbK",
    "KAAAAACABBcccdccccccddddddnnddddddddddcccbbbcbbbbbK",
    "KAAAAACABBcccdccccccccddddddddddddddccccbcccbcbbbbK",
    "KAAAAACABccccdccccccccccddddddddddccccccbbbbbcbbbbK",
    "KBAAAAAABbcccdcccccccbccccddddddccccccbbbbbbbbcbbbK",
    ".KBBAAAABbbbccdccccccbccccccddcccccccbabbbbbbbbbbbK",
    "..KKBBAABbbbbbdccccccbcccccccccccccbbbabbbbbbbbbbbK",
    "....KKBBBaabbbbdbccccbccccccccccccbbbbabbbbbbbbbbaK",
    "......KKBaaaabbbbbbcbcccccccccccbcbbbbabbbbbbbbaaaK",
    "........KKKaaaabbbbbbbccccccccccbcbbbbabbbbbbaaaaK.",
    "...........KKaaaabbbbbbbcccccccbbcbbbbabbbbaaaaKK..",
    ".............KKaaaabbbbbbbcccccbbcbbbbabbaaaaKK....",
    "...............KKaaaabbbbbbbccbbbcbbbabaaaaKK......",
    ".................KKaaaabbbbbbbbbbbbbbaaaaKK........",
    "...................KKaaaabbbbbbbbbbaaaaKK..........",
    ".....................KKaaaabbbbbbaaaaKK............",
    ".......................KKaaaabbaaaaKK..............",
    ".........................KKaaaaaaKK................",
    "...........................KKaaKK..................",
    ".............................KK...................."
  ] };
  const foot = { x: 34, y: 37, rows: [
    "....KKK....",
    "..KKHHHKK..",
    ".KHHTTTHHK.",
    "KHIITTTIIHK",
    "KHJIIIIIOHK",
    "KHJJJITOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTTOOHK",
    "KHJJJTOOOHK",
    "KHHHJTOHHHK",
    "KHHHHHHHHHK",
    ".KHHHHHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const t = frame % 60;
    const puff=pulse(t,9,21,23,38);
    paint(bed);
    bend(quilt,(j,y)=>y<39?0:(39-y)*.21*puff,-Math.round(2*puff));
    paint(foot);
    return canvas;
  };
})();
return bed_iso;
},
function(){
const bookshelf_iso = (() => {
  // 本棚　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#cb7130",
    H: "#74351f", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    h: "#9c6cfa", g: "#7241b1", V: "#154336", N: "#237942",
    U: "#4db349", T: "#efa54e", I: "#ffe69c", J: "#9e5227",
    j: "#482333", f: "#49266a"
  };
  const caseWood = { x: -11, y: -1, rows: [
    "....................................KKKKKK.........",
    ".................................KKKHHIIHHKK.......",
    "..............................KKKHHIIITTIIHHKK.....",
    "............................KKHHIIITTTTTTTIIHHKK...",
    ".........................KKKHTIITTTTTTTTTTTTIIHHKK.",
    "......................KKKHTIIITTTTTTTTTTTTTTTTIIHIK",
    "...................KKKHTIIITTTTTTTTTTTTTTTTTTTTTIIK",
    "................KKKHHIIITTTTTTTTTTTTTTTTTTTTTIIIOOK",
    ".............KKKHHIIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJK",
    "..........KKKHHIIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJHK",
    ".......KKKHHIIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJOJJHK",
    "....KKKHHTIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJbbbOJJHK",
    "..KKHHTIIITTTTTTTTTTTTTTTTTTTTTIIOOOOOJJjabccbOJJHK",
    ".KHTIIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJjjHacIIIOJJHK",
    "KTIITTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJjjjHHHaIccbOJJHK",
    "KHTTTTTTTTTTTTTTTTTTTTIIIOOOOJJJjjjHHHHHHacccbOJJHK",
    "KHJJTTTTTTTTTTTTTTTIIIOOOOJJJjjjHHHHHHHHHacccbOJJHK",
    "KHOJOOTTTTTTTTTTIIIOOOOJJJNNjOOHHHHHHHHHHacccbOJJHK",
    "KHOJJJOOTTTTTIIIOOOOJJJjVNUNHGOHHHHHHHHHHacTTTOJJHK",
    "KHOHJJJJOOTIIOOOOJJJjjjHVUIIHIIHHHHHHHHHHaTbbbOJJHK",
    "KHOHHHJJJJOOOOJJJEEjHHHbVIUNHGOHHHHHHHHHHabaaaTJJHK",
    "KHOHJHHHJJJJOOOMEREHbbbbVUUNHGOHHHHHHHHHjaaTTTOJJHK",
    "KHOHJJJHHHJJTOOMRIIacccIVUUNHGOHHHHHHHjjTTTOOOjJJHK",
    "KHOHJJJJJHJJTOOMIREaIIIbVUUNHTTHHHHjjjTTOOOjjjOJJHK",
    "KHOHJJJJJHJJTOOMRREacccbVUTTHOOHjjjTTTOOjjjjjjOJJHK",
    "KHOHJJJJJHJJTOOMRREacccTVTNNHHHjTTTOOOjjEEjjjjOJJHK",
    "KHOHJJJJJHJJTOOMRREaTTTbVNVVHTTTOOOjjjEEREjgggOJJHK",
    "KHOHJJJJJHJJTOOMRTTabbbaVVTTTOOOjjjjjMRRIIfhhgOJJHK",
    "KHOHJJJJJHJJTOOMTEEaaaaTTTOOOjjjjjjjjMIIREfIIIOJJHK",
    "KHOHJJJJJHJJTOOMEMMaTTTOOOjjjbjjjjjHHMRRREfhhgOJJHK",
    "KHOHJJJJJHJJTOOMMTTTOOOjjjbbbbjjOHHEEMRRREfhhgOJJHK",
    "KHOHJJJJJHJJTOTTTOOOjjjjabcccIHOOMEREMRRREfhhgOJJHK",
    "KHOHJJJJJHJJTOOOOjjjjjjjacIIIbHGIMRIIMRRREfTTTOJJHK",
    "KHOHJJJJJHJJTOjjjjjjjjjHaIcccbHIOMIREMRRTTfgggOJJHK",
    "KHOHJJJJJHJJTOOjjNNjNNNHaccccbHGOMRREMTTEEffffTJJHK",
    "KHOHJJJJJHJJTOOVNUNVUUNHaccccbHGOMRTTMEEMMfTTTOJJHK",
    "KHOHJJJJJHJJTOOVUIIVIIIHaccccbHGTMTEEMMMTTTOOOjJJHK",
    "KHOHJJJJJHJJTOOVIUNVUUNHaccccTHTOMEMMMTTOOOjjjOJJHK",
    "KHOHJJJJJHJJTOOVUUNVUUNHacTTTbHOHMMTTTOOjjjjjjOJJHK",
    "KHOHJJJJJHJJTOOVUUNVUUNHaTbbbaHHTTTOOOjjjjjjjjOJJHK",
    "KHOHJJJJJHJJTOOVUUNVTTTHabaaaTTTOOOjjjjjgjjEEEOJJHK",
    "KHOHJJJJJHJJTOOVUTTVNNNHaaTTTOOOjjjjjjgggMERREOJJHK",
    "KHOHJJJJJHJJTOOVTNNVVVVTTTOOOjjjNjjjfghhIMRIIIOJJHK",
    "KHOHJJJJJHJJTOOVNVVVTTTOOOjjjVNNNjjHfhIIgMIRREOJJHK",
    "KHOHJJJJJHJJTOOVVTTTOOOjjjjjjVUUIHHOfIhhgMRRREOJJHK",
    "KHOHJJJJJHJJTOTTTOOOjjjjjjEEjVIINHOOfhhhgMRRREOJJHK",
    "KHOHJJJJJHJJTOOOOjjjjjjEEEREHVUUNHGIfhhhgMRTTTOJJHK",
    "KHOHJJJJJHJJTOjjjjjjjjMRRRIIHVUUNHIOfhhhTMTEEEOJJTK",
    "KHOHJJJJJHJJTOOjjjjjHHMIIIREHVUUNHGOfhTTgMEMMMTTTOK",
    "KHOHJJJJJHJJTOOjjbbHbbMRRRREHVUUNHGTfTggfMMTTTOOOOK",
    "KHOHJJJJJHJJTOOabcbacbMRRRREHVUUTHTOfgffTTTOOOOOOHK",
    "KHOHJJJJJHJJTOOacIIaIIMRRRREHVTTNHOHffTTOOOOOOHHHK.",
    "KHOHJJJJJHJJTOOaIcbacbMRRRTTHVNNVHHTTTOOOOOHHHKKK..",
    "KHOHJJJJJHJJTOOaccbacbMTTTEEHVVVTTTOOOOOHHHKKK.....",
    "KHOHJJJJJHJJTOOaccbaTTMEEEMMHTTTOOOOOOHHKKK........",
    "KHOJHJJJJHJJTOOacTTabbMMMMTTTOOOOOOHHHKK...........",
    "KHHHJJHJJHJJTOOaTbbaaaMTTTOOOOOOHHHKKK.............",
    "KHJJHHJJHHJJTOOabaaaTTTOOOOOOHHHKKK................",
    "KHJJJJHHJJJJTOOaaTTTOOOOOOHHHKKK...................",
    "KHHJJJJJHHJJTOTTTOOOOOOHHHKKK......................",
    ".KHHHJJJJJHHTTOOOOOOHHHKKK.........................",
    "..KKHHHJJJJJOOOOOHHHKKK............................",
    "....KKHHHJJJOOHHHKKK...............................",
    "......KKHHHJHHKKK..................................",
    "........KKKKKK....................................."
  ] };
  const volume = { x: 20, y: 12, rows: [
    "....KKK.",
    ".KKKPPPK",
    "KMEPPPPK",
    "KMEPYYYK",
    "KMYYRRRK",
    "KMERRRRK",
    "KMERRRRK",
    "KMERRRRK",
    "KMERTTTK",
    "KMTTEEEK",
    "KMEEMMMK",
    "KMMMKKK.",
    ".KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 64;
    const read=pulse(t,9,23,29,46);
    paint(caseWood);
    turn(volume,24,22,.33*read*180/Math.PI,0,Math.round(1.5*read),true);
    return canvas;
  };
})();
return bookshelf_iso;
},
function(){
const sofa_iso = (() => {
  // ソファ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#ea384a", E: "#bb173b", M: "#801634",
    P: "#ff7970", O: "#ca7026", H: "#733828", J: "#aa5128",
    j: "#482333"
  };
  const sofa = { x: -3, y: -1, rows: [
    ".......................................KKKKKKK..................",
    "....................................KKKMMMMMMMK.................",
    ".................................KKKMMMPPPPPPPMK................",
    "..............................KKKMMMPPPPPPPPMPPMK...............",
    "...........................KKKMMMPPPPPPPPEEEEMMMMK..............",
    "........................KKKMMMPPPPPPPPEEERREEEEMMMK.............",
    "......................KKMMMPPPPPPPPEEEPPPPPRPEEEMMK.............",
    "...................KKKMMPPPPPPPPEEEPPPPPPPPPRREEMMK.............",
    "................KKKMMMPPPPPPPEEEPPPPPPPPPRRRRREEMMK.............",
    ".............KKKMMMPPPPPPPMMEPPPPPPPPPRRRRRRRRMEMMK.............",
    "..........KKKMMMPPPPPPPPMMMERPPPPPPRRRRRRRRRRRMEMMK.............",
    ".......KKKMMMPPPPPPPPEEEEMMEPPPPPPPRRRRRRRRRRRMEMMK.............",
    "......KMMMPPPPPPPPEEERREEEEPPPPPRRRRRRRRRRRRRRMEMMK.............",
    ".....KMPPPPPPPPEEEPPPPPRPEERPPPRRRRRRRRRRRRRRRMEMMK.............",
    "....KMPPPPPPEEEPPPPPPPPPRERRRRRRRRRRRRRRRRRRRRMEMMK.............",
    "...KMPPPPEEEPPPPPPPPPRRRRERPRRRRRRRRRRRRRRRRRRMEMMK.............",
    "..KMPPPPEPPPPPPPPPRRRRRRRERPRRRRRRRMMMERRRRRRRMEMMMKK...........",
    "..KMPPPERPPPPPPRRRRRRRRRRERPRRRRRRRMMMREEEERRRMEMMMMMK..........",
    ".KMPPPMEPPPPPPPRRRRRRRRRRERPRRRRRRREPPRRRRRRRRMEMMMMMMKK........",
    "KMPPPPEPPPPPRRRRRRRRRRRRRERPRRRRRRRRRRRRRRRRRRMEMMMMMMMMKK......",
    "KMPPPMERPPPRRRRRRRRRRRRRRERPRRRRRRERRRRRRRRRRRMEMMMMMMMMMMKK....",
    "KMEPMERRRRRRRRRRRRRRRRRRRERRRRRRRERRRRRRRRRRRREEMMMMMMMMMMMMKK..",
    "KMEEMERPRRRRRRRRRRRRRRRRRERRRRRRERRRRRRRRRRRREEEMMMMMMMMMMMMMMK.",
    "KMEEMERPRRRRRRRMMMERRRRRRERRRRRRRRRRRRRRRRRREEEEMMMMMMMMMMMMMMMK",
    "KMEEMERPRRRRRRRMMMREEEERRERRRRREREERRRRRRRRREEEEMMMMMMMMMMMMMEEK",
    "KMEEMERPRRRRRRREPPRRRRRRRERRRRRRERRRRRRRRRREEEEEMMMMMMMMMMEEEEEK",
    "KMEEMERPRRRRRRRRRRRRRRRRRERRRRRERRRRRRRRREEEEEMMMMMMMMMEEEEEEEEK",
    "KMEEMERPRRRRRRERRRRRRRRRRERRREERRRRRRREEEEEEMMMMMMMEEEEEEEEEEEEK",
    "KMEEMERRRRRRRERRRRRRRRRRRERRRRRRRRREEEEEEMMMMMMMEEEEEEEEEEEMMEEK",
    "KMEEMERRRRRRERRRRRRRRRRRRERRRRRREEEEEEMMMMMMMEEEEEEEEEEEMMMEEEEK",
    ".KMEMERRRRRRRRRRRRRRRRRREERRREEEEEEEEMMMMMEEEEEEEEEEEEMMEEEEEEEK",
    ".KMEMERRRRREREERRRRRRRRREEEEEEEEEEEMMMMEEEEEEEEEEEEMMMEEEEEEEEEK",
    ".KMEEERRRRRRERRRRRRRRRREEEEEEEEEMMMMEEEEEEEEEEEEMMMEEEEEEEEEEEEK",
    ".KMEEERRRRRERRRRRRRRREEEEEEEEMMMMEEEEEEEEEEEEMMMEEEEEEEEEEEEEEEK",
    ".KMEEERRREERRRRRRREEEEEEMEMMMEEEEEEEEEEEEEMMMEEEEEEEEEEEERREEEEK",
    ".KMEEERRRRRRRRREEEEEEMMMMMMEEEEEEEEEEEEEMMEEEEEEEEEEEERRREEEEEEK",
    ".KMEEERRRRRREEEEEEMMMMMMMMEEEEEEEEEEEMMMEEEEEEEEEEEERREEEEEEEMMK",
    ".KMEEERRREEEEEEEEMMMMMMMEEEEEEEEEEMMMEEEEEEEEEEEERRREEEEEEMMMMMK",
    ".KMEEEEEEEEEEEEMMMMMMEEEEEEEEEEMMMEEEEEEEEEEEERRREEEEEEEMMMMMKK.",
    ".KMEEEEEEEEEMMMMMMEEEEEEEEEEMMMEEEEEEEEEEEEERREEEEEEEMMMMMJJJK..",
    ".KMEEEEEEMMMMMMEEEEEEEEEEEMMEEEEEEEEEEEEERRREEEEEEMMMMMMHOJJJK..",
    "..KMEEMMMMMMEEEEEEEEEEEMMMEEEEEEEEEEEERRREEEEEEMMMMMMKjjHOJjjK..",
    "...KMMMMMEEEEEEEEEEEEMMEEEEEEEEEEEEERREEEEEEEMMMMMKKKKjjjjjjjK..",
    "....KMMMEEEEEEEEEEEEEEEEEEEEEEEEERRREEEEEEMMMMMKKK....KKjjjKK...",
    "....KMMMMMEEEEEEEEEEEEEEEEEEEERRREEEEEEMMMMMMKK.........KKK.....",
    "....KjMMMMMMEEEEEEEEEEEEEEEERREEEEEEEMMMMMKKK...................",
    "....KjjjMMMMMMEEEEEEEEEEERRREEEEEEMMMMMKKK......................",
    ".....KKjjjMMMMMMEEEEEEERREEEEEEMMMMMMKK.........................",
    ".......KKKKKMMMMMMEEEEEEEEEEMMMMMMKKK...........................",
    "............KKMMMMMMEEEEEEMMMMMKKK..............................",
    "..............KKMMMMMEEMMMMMKKK.................................",
    "................KKMMMMMMMMKK....................................",
    "..................KHMMMJJJK.....................................",
    "..................KHHHOJJJK.....................................",
    "..................KjjHOJjjK.....................................",
    "..................KjjjjjjjK.....................................",
    "...................KKjjjKK......................................",
    ".....................KKK........................................"
  ] };
  const right = { x: 25, y: 20, rows: [
    "..............M............",
    "...........MMMMMM..........",
    ".......MMMMMMMRRRMM........",
    "....MMMMMMMRRRRRPPPMM......",
    "..MMMMMMRRRRRPPPPPPPPMM....",
    ".MMMMRRRRRRPPPPPPRRRPPPMM..",
    "MMMRRRRRPPPPPRRRRRRRRRRRPM.",
    "MMMRRRPPPPRRRRRRRRRRRRRRRRM",
    "MMMRRRRPPPPPRRRRRRRRRRRRRRM",
    "MMMRRRRRRPPPPPRRRRRRRRRRRRM",
    "MMMERRRRRRRPPPPPPRRRPRRRRPM",
    "MMMEEERRRRRRRPPPPPPRRRPPPRM",
    "MMMEEEEERRRRRRRPPRRPPPRRRRM",
    "MMMEEEEEERRRRRRRRPPRRRRREEM",
    "MMMMEEEEEEERRRRPPRRRRREEEEM",
    ".MMMMMEEEEEEERRRRRREEEEEEEM",
    "..MMMMMMEEEEEEERREEEEEEEEEM",
    "...MMMMMMMEEEEEEEEEEEEEEMMM",
    ".....MMMMMMMEEEEEEEEMMMMMMM",
    ".......MMMMMMMEEEMMMMMMMMM.",
    ".........MMMMMMMMMMMMMMMM..",
    "...........MMMMMMMMMMM.....",
    ".............MMMMMMM.......",
    "...............MM.........."
  ] };
  const left = { x: 9, y: 26, rows: [
    "................MM..............",
    ".............MMMRRMM............",
    "..........MMMRRRRRRRMM..........",
    "......MMMMRRRRRPPPRRRRMM........",
    "...MMMMRRRRRPPPPPPPPRRRRMM......",
    ".MMMRRRRRRPPPPPPRRRPPPRRRRMM....",
    "MMRRRRRPPPPPRRRRRRRRRRRPRRRRMM..",
    "MMRRRPPPPRRRRRRRRRRRRRRRRRRRRRM.",
    "MMRRRRPPPPPRRRRRRRRRRRRRRRRRRREM",
    "MMRRRRRRPPPPPRRRRRRRRRRRRRPPRREM",
    "MMERRRRRRRPPPPPPRRRPRRRRPPRRRMEM",
    "MMEEERRRRRRRPPPPPPRRRPPPRRRREMEM",
    "MMEEEEERRRRRRRPPRRPPPRRRRREEMEEM",
    "MMEEEEEERRRRRRRRPPRRRRREEEEEMEEM",
    "MMMEEEEEEERRRRPPRRRRREEEEEEEEEEM",
    ".MMMMEEEEEEERRRRRREEEEEEEEEEEMMM",
    "..MMMMMEEEEEEERREEEEEEEEEEMMMMM.",
    "....MMMMMEEEEEEEEEEEEEEMMMMMM...",
    "......MMMMMEEEEEEEEMMMMMMMM.....",
    "........MMMMMEEEMMMMMMMM........",
    "..........MMMMMMMMMMM...........",
    "............MMMMMMM.............",
    "..............MM................"
  ] };
  const armBack = { x: 36, y: 12, rows: [
    "....KKK...................",
    "..KKPEEKKK................",
    ".KRPPPPEEEKK..............",
    ".KPPPPPPPEEEKK............",
    "KMRPPPPPPPPEEMKK..........",
    "KMRRPPPPPPPPPEEMKK........",
    "KMRRRPPPPPPPPPPEEMKK......",
    "KEMRRRRPPPPPPPPPPEEMKK....",
    "KEMMMRRRRPPPPPPPPRPPRRKK..",
    "KEERMMMRRRRPPPPPPPPPPRRMK.",
    "KEEERRMMMRRRRPPPPPPPPRREMK",
    "KEEEEERRMMMRRRRPPPPPRRREMK",
    "KEEEEEEERRMMMRRRPPPRRREEMK",
    "KEEEEEEEEERRMMMRRPRRREEMMK",
    "KEEEEEEEEEEERRMERPREEEMMMK",
    "KEEEEEEEEEEEEEMREPREEMMEMK",
    "KEEEEEEEEEEEEEMRRPRMMMEEMK",
    "KMMEEEEEEEEEEEMRRRRRREEEMK",
    "KMMMMEEEEEEEEEMRRRRRREEEMK",
    ".KKMMMMEEEEEEEMRRRRRREEEMK",
    "...KKMMMMEEEEEMRRRRRREEEMK",
    ".....KKMMMMEEEMRRRRRREEEMK",
    ".......KKMMMMEMERRRRREEMMK",
    ".........KKKMMMEERRRREMMK.",
    "............KKMMEEEEEEMK..",
    "..............KKMEEEEEK...",
    "................KKMMKK....",
    "..................KK......"
  ] };
  const armFront = { x: -1, y: 26, rows: [
    "....KKK...................",
    "..KKPEEKKK................",
    ".KRPPPPEEEKK..............",
    ".KPPPPPPPEEEKK............",
    "KMRPPPPPPPPEEMKK..........",
    "KMRRPPPPPPPPPEEMKK........",
    "KMRRRPPPPPPPPPPEEMKK......",
    "KEMRRRRPPPPPPPPPPEEMKK....",
    "KEMMMRRRRPPPPPPPPRPPRRKK..",
    "KEERMMMRRRRPPPPPPPPPPRRMK.",
    "KEEERRMMMRRRRPPPPPPPPRREMK",
    "KEEEEERRMMMRRRRPPPPPRRREMK",
    "KEEEEEEERRMMMRRRPPPRRREEMK",
    "KEEEEEEEEERRMMMRRPRRREEMMK",
    "KEEEEEEEEEEERRMERPREEEMMMK",
    "KEEEEEEEEEEEEEMREPREEMMEMK",
    "KEEEEEEEEEEEEEMRRPRMMMEEMK",
    "KMMEEEEEEEEEEEMRRRRRREEEMK",
    "KMMMMEEEEEEEEEMRRRRRREEEMK",
    ".KKMMMMEEEEEEEMRRRRRREEEMK",
    "...KKMMMMEEEEEMRRRRRREEEMK",
    ".....KKMMMMEEEMRRRRRREEEMK",
    ".......KKMMMMEMERRRRREEMMK",
    ".........KKKMMMEERRRREMMK.",
    "............KKMMEEEEEEMK..",
    "..............KKMEEEEEK...",
    "................KKMMKK....",
    "..................KK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const t = frame % 60;
    const sink=pulse(t,7,14,20,29)-.35*pulse(t,24,29,30,36);
    paint(sofa);
    paint(armBack);
    paint(right);
    stretch(left,32,47,1,1-.27*sink);
    paint(armFront);
    return canvas;
  };
})();
return sofa_iso;
},
function(){
const desk_iso = (() => {
  // 机　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#c26a34", H: "#693021", T: "#e89748",
    I: "#ffd78b", J: "#914322", j: "#482333"
  };
  const desk = { x: -2, y: -2, rows: [
    "....................K............................................",
    "..................KKHKK..........................................",
    "................KKHHTHHKK........................................",
    "..............KKHHTTTTTHHKK......................................",
    "............KKHHTTTTTTTTTHHKK....................................",
    "..........KKHHTITTTTTTTTTTTHHKK..................................",
    "........KKHHTTOOIITTTTTOOTTTTHHKK................................",
    "......KKHHTTTTTTOOIITTTTTOOTTTTHHKK..............................",
    "....KKHHTITTTTTTTTOOIITTTTTOOTTTTHHKK............................",
    "..KKHHTOTTIITTTTTTTTOOIITTTTTOOTTTTHHKK..........................",
    ".KHHTTTTOOTTIITTTTTTTTOOIITTTTTOOTTTTHHKK........................",
    "KHTIITTTTTOOTTIITTTTTTTTOOIITTTTTOOTTTTHHKK......................",
    "KHJTTIITTTTTOOTTIITTTTTTTTOOIITTTTTOOTTTTHHKK....................",
    "KHJOOTTIITTTTTOOTTIITTTTTTTTOOIITTTTTOTTTTTHHKK..................",
    "KHJJJOOTTIITTTTTOOTOIITTTTTTTTOOIITTTTTTTTTTTHHKK................",
    "KHHJJJJOOTTIITTTTTOOOOIITTTTTTTTOOIITTTTTTTTTTTHHKK..............",
    "KHHHHJJJJOOTTIITTTTTOOOOIITTTTTTTTOOIITTTTTTTTTTTHHKK............",
    ".KHHHHHJJJJOOTTIITTTTTOOOOIITTTTTTTTOOIITTTTTTTTTTTHHKK..........",
    "..KHHHHHHJJJJOOTTIITTTTTOOOOIITTTTTTTTOOIITTTTTTTTTTTHHKK........",
    "...KKHHHHHHJJJJOOTTIITTTTTOOOOOITTTTTTTTOOIITTTTTTTTTTTHHKK......",
    "...KTHHHHHHHHJJJJOOTTIITOTTTOOTOOOTTTTTTTTOOIITTTTTTTTTTTHHKK....",
    "...KJHHJJHHHHHHJJJJOOTTIIOOTTTOOTTOOTTTTTTTTOOIITTTTTTTTTTTHHKK..",
    "...KJHHJOOJHHHHHHJJJJOOTTIIOOTTTOOTTIITTTTTTTTOOIITTTTTTTTTTTHHK.",
    "...KJHHJJJOOJHHHHHHJJJJOOTTIIOOTTTOOTTIITTTTTTTTOOIITTTTTTTTIITHK",
    "...KJHHJJJJJOOJHHHHHHJJJJOOTTIIOOTTTOOTTIITTTTTTTTOOIITTTTIITTOHK",
    "...KJHHHHJJJJJOOJHHHHHHJJJJOOTTIIOOTTTOOTTIITTTTTTTTOOIIIITTOOOHK",
    "...KJJHHHHHJJJJJOOJHHHHHHJJJJOOTTIIOOTTTOOTTIITTTTTTTTIIIIOOOOOHK",
    "...KJHJOHHHHHJJJJJOOJHHHHHHJJJJOOTTIIOTTTTOOTTIITTTTIITTOOOOOOHHK",
    "...KJHJOTOHHHHHJJJJJOOJHHHHHHJJJJOOTTIITTTTTOOTTIIIITTOOOOOOHHHHK",
    "...KJHJOTOOKHHHHHJJJJJOOOHHHHHHJJJJOOTTIITTTTTOOIIIIOOOOOOHHHHHK.",
    "...KJHJOTOOKKKHHHHHJJJJJOjjHHHHHHJJJJOOTTIITTTIIOOOOOOOOHHHHHHK..",
    "...KJHJOTOOK..KKHHHHHJJJOjjjjHHHHHHJJJJOOTTIIITTOOOOOOHHHHHHKK...",
    "...KJHJOTOOK....KKHHHHHJOjjjjjjHHHHHHJJJJOOTTTOOOOOOHHHHHHHJK....",
    "...KJHJOTOJK.....KJHHHHHOjjjjjjjjHHHHHHJJJJJTOOOOOHHHHHHJHHJK....",
    "...KJHJOTOJK.....KJHJOHHOjjjjjjjjjjHHHHHHJJJTOOOHHHHHHJJJHHJK....",
    "...KJHJOTOJK.....KJHJOTOOjjjjjjjjjjjjHHHHHHJTOHHHHHHOJJJJHHJK....",
    "...KJHJOTOJK.....KJHJOTOOjjjjjjjjjjjjjjHHHHHTHHHHHOJJJJJJHHJK....",
    "...KJHJOTOJK.....KJJJOTOOjTTjjjjjjjjjjjjjHHHHHHHOJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KJJJOOOOjOTTTjjjjjjjjjjjjTHHHOJJJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KJJJOOOOjOTOOTTjjjjjjjjjjTjJJJJJJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KJJJOOOOjOTOOOOTTjjjjjjjjTjJJJJJJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KJJJOOOOjOTOOOOOOTTjjjjjjTjJJJJJJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KHHJOOHOjOTOOOHIIOOTTjjjjTjJJJJJJJJJJJJJHHJK....",
    "...KJHJOTOJK.....KHHHHHHOjHHOOOHTTIIOOTTjjTjJJJJJJJJJJJJJHHJK....",
    "...KJJJOTOJK......KKHHHKOjHHHHOHjjTjOOOOTTjjJJJJJJJJJJJJJHHJK....",
    "...KJJJOOOJK........KKKKOjjjHHHHHHjjHOOOJJjjJJJJJJJJHJJJJHHJK....",
    "...KJJJOOOJK...........KOjTTjjHHHHHHHOOOJJjjJJJJJJJJHJJJJHHJK....",
    "...KJJJOOOOK...........KOjOTTTjjHHHHHOOOJJjjJJJJJJJJHJJJJHHJK....",
    "...KJJJOOOOK...........KOjOTOOTTjjHHHHOOJJjjJJJJJJJJHJJJJHHJK....",
    "...KHHJOOHHK...........KOjOTOOOOTTjjHHHHJJjjJJJJJJJJHJJJJHHJK....",
    "...KHHHHHHHK...........KOjOTOOOOOOTTjjHHJJjjJJJJJJJJHJJJJHHJK....",
    "....KKHHHKK............KjjOTOOOHIIOOTTjjHHjjJJJJJJJJHJJJHHHJK....",
    "......KKK..............KjjHHOOOHTTIIOOTTjjTjJJJJJJJJJJHHHHHJK....",
    ".......................KjjHHHHOHjjTjOOOOTTjjJJJJJJJJHHHHHHJjK....",
    "........................KKjjHHHHHHjjHOOOJJjjJJJJJJJHHHHHJjjjK....",
    "..........................KKjjHHHHHHHOOOJJjjJJJJJHHHHHJjjjjK.....",
    "............................KKjjHHHHHOOOJJjjJJJHHHHHHjjjjKK......",
    "..............................KKjjHHHHOOJJjjJHHHHHHjjjjKK........",
    "................................KKjjHHHHJJjjHHHHHjjjjKK..........",
    "..................................KKjjHHJJjjHHHHjjjKK............",
    "....................................KKjjHHjjHHjjjKK..............",
    "......................................KKjjHjjjjKK................",
    "........................................KKjjjKK..................",
    "..........................................KKK...................."
  ] };
  const drawer = { x: 23, y: 25, rows: [
    ".jj...............",
    "jTTjj.............",
    "jOTTTjj...........",
    "jOTOOTTjj.........",
    "jOTOOOOTTjj.......",
    "jOTOOOOOOTTjj.....",
    "jOTOOOHIIOOTTjj...",
    "jHHOOOHTTIIOOTTjj.",
    "jHHHHOHjjTjOOOOTTj",
    ".jjHHHHHHjjHOOOJJj",
    "...jjHHHHHHHOOOJJj",
    ".....jjHHHHHOOOJJj",
    ".......jjHHHHOOJJj",
    ".........jjHHHHJJj",
    "...........jjHHJJj",
    ".............jjHHj",
    "...............jj."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const slide=pulse(t,9,24,34,53);
    const dx=-Math.round(3*slide),dy=Math.round(5*slide);
    paint(desk);
    if(dy>0){
      for(let j=0;j<dy;j++){
        const x=24+Math.round(j*dx/dy),y=26+j;
        for(let i=0;i<16;i++)dot(x+i,y+Math.floor(i/2),i<2||i>=14?"T":"j");
        line("H",x+16,y+8,x+16,y+14,2);
        line("J",x+16,y+8,x+16,y+13);
      }
    }
    paint(drawer,dx,dy);
    return canvas;
  };
})();
return desk_iso;
}
]);
