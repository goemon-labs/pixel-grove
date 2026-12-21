window.pixelBatch("1561-iso",[
function(){
const orangutan_iso = (() => {
  // オランウータン　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#432636", W: "#fffef6", O: "#ea6a22",
    H: "#813624", w: "#ca8961", y: "#a06851", T: "#ff9343",
    I: "#ffc46c", J: "#b54b20", j: "#341d22", k: "#784838"
  };
  const hind = { x: -1, y: 9, rows: [
    ".......................KKKK.....................................",
    ".................KKKKKKOOOOKKKKK................................",
    "...............KKOOOOOOOOOOOOOOJKK..............................",
    ".............KKOOOOOOOOOOOOOOOOOOJKK............................",
    "...........KKOOOOOOOOOOOOOOOOOOOOOJJK...........................",
    "..........KOOOOOOOOOOOOOOOOOOOOOOOOJJK..........................",
    "........KKOOOOOTOOOOOOOOOOOOOOOOOOOJJJK.KKKKKKK.................",
    ".......KOOOOOTTTTTOOOOOOOOOOOOOOOOOOJJJKKKKKKKKK................",
    "......KOOOOTTTTTTTOOOOOOOOOOOOOOOOOOJJJJHJJJHHHKK...............",
    ".....KOOOTTTTTTTTTOOOOOOOOOOOOOOOOOOJJJJHOOOOJHHKK..............",
    ".....KOOTOOTTOTTTTOOOOOOOOOOOOOOOOOOJJJJHOOOOOJHHKK.............",
    "....KOOOTOTTOTTTTOOOOOOOOOOOOOOOOOOOJJJJJHOOOOOHHHKK............",
    "...KOOOTOOOOTTTTOOOOOOOOOOOOOOOOOOOJJJJJJHOOOOOJHHKK............",
    "...KOOTOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHOOOOOHHHKK...........",
    "..KOJJTOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHOOOOOJHHKK...........",
    "..KOJTjjjjjjjOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHOOOOOJHHjKK..........",
    "..KJJjJJJJJHHjjOOOOOOOOOOOOOOOOOOOJJJJJJHHHOOOOOOHHHKK..........",
    ".KOJjJJJJJJJJHHjOOOOOOOOOOOOOOOOOJJJJJJHHHHOOOOOOJHHKK..........",
    ".KOjJJJJJJJJJJJHjJJOOOOOOOOOOOOOJJJJJJJHHHjOOOOOOJHHjKK.........",
    ".KjJJJJJJOOJJJJHHjJJJOOOOOOOOOOJJJJJJJHHHHjOOOOOOJHHjKK.........",
    ".KjJJJOOOOOOOJJJHHjJOOOOOOOOOOJJJJJJJJHHHHHHHHHHHHHHHKK.........",
    ".KjJJJOTTTTOOOJJJHHjOOOOOOOOOJJJJJJJJHHHHjHHHHHHHHHHHKK.........",
    "KjHJJOOTOOOOOOJJJHHHjOOOOOOOJJJJJJJJHHHHHjHHHHHJJHHHHjKK........",
    "KjHJJOTOOOOOOOOJJJHHjOOOOOJJJJJJJJJHHHHHjHHHHHHJJJJJHHKK........",
    "KjHJOOOOOOOOOOOJJJHHjOOOOJJJJJJJJJHHHHHjjHHHHHHJJJJJJJKK........",
    "KjHJJOOOOOOOOOOJJJHHHjOJJJJJJJJJJHHHHHjjJHHHHHHHJJJOJJjKK.......",
    "KjHJJOOOOOOOJOOOJJHHHjJJJJJJJJJJHHHHHjjjHHHHHHHHJJJOJJHKK.......",
    "KjHJJJOOOOOOJJJOJJHHHjJJJJJJJJHHHHHHjjjjHHHHHHHHJJJJOJHKK.......",
    "KjHHJHHHHHHHHHHHHHHHHjJJJJJJJHHHHHHjjjKjHHHHHHHHJJJJOJHHKK......",
    "KjHHJHHHHHHHHHHHHHHHHjJJJJJHHHHHHHjjjKKKHHHHHHHHJJJJJOJHKK......",
    ".KjHHHHHHHHHHHHHHHHHHjJJJHHHHHHHjjjKK.KKHHHHHHHHHJJJJOJHjKK.....",
    ".KjHHHHHHHHHHHHHHHHHHjHHHHHHHHHjjjK...KKHHHOHHHHHJJHJJJHHKK.....",
    ".KjHHHHHHHHHHHHHHHHHHjHHHHHHHjjjKK.....KKjHJHHHHHJHHHJJHHKK.....",
    "..KjHHHHHHHHHHHHHHHHjHHHHHjjjjkKKK.....KKjHJHHHOHHHHHHJHHjKK....",
    "...KjHHHHHyyyyyykkkHjHHjjjjjykkDDKK.....KKjHHOOOHHHyyyyykkKKK...",
    "....KjHHHyyyywwyykkkjjyyyyyykkkDDKK.....KKjHJOOOOyyyyyyyykkDKK..",
    "....KjHHyyywwyywwkkkDjyyDykkDkDDDKK.....KKjHHOOOyyyyyyyyykkkDKK.",
    ".....KjkyyyyyyyykkkDDjjkDkkkDDDDjKK......KKjHJOkyyyyyyyykkkDDjKK",
    ".....KjkyyyyyjkkkjkDDjjkDkDDDDjjjKK......KKjHHJkkyyyyjkkkjDDDjKK",
    ".....KjkkkkkkjkkkjDDjjjDDDDDDjjKKK........KKjHHDkkkkkjkkkjDDjjKK",
    "......KjkkkkkjkDDjDjjjjjjjjjjKKKK.........KKjjHHDkkkkjkDDjDjjKK.",
    ".......KjDDDDjDDDjjjjjjjjKKKKKK............KKjjHHDDDDjDDDjjjKK..",
    "........KjjjjjjjjjjjKKKKKKKKK...............KKjjjjjjjjjjjjKKK...",
    ".........KjjjjjjjjjKKKKKK....................KKKjjjjjKKKKKKK....",
    "..........KKKKKKKKK...........................KKKKKKKKKKKK......",
    "................................................KKKKK..........."
  ] };
  const shoulder = { x: 9, y: 15, rows: [
    "..........KKKKKKK...........",
    ".........KHJJJJJJKK.........",
    "........KJJJJJJJJJHK........",
    ".......KJJJJJJJJJJJHKKKKK...",
    "......KJJJJJOJJJJJJJHHHHHK..",
    ".....KJJJJOOOOOJJJJJJHHHHK..",
    "....KHJJOOOOOOOOOJJJJJHHHK..",
    "...KHJOOOOTTTTTTOOOJJJHHHHK.",
    "...KHOOOTTIITTTOOOOOJJHHHHK.",
    "..KHJOTTIITTTTOOOOOOJJJHHHK.",
    "..KHJOTITTTTTOOOOOOOOJJHHHK.",
    "..KHOOTITTTOOOOOOOOOOJJHHHK.",
    ".KHJOTITTTOOOOOOOOOOOOJJHHK.",
    ".KHJOTTTTTOOOOOOOOOOOOJJHHHK",
    "KHHJOTTTTOOTOOOOOOOOOOJJHHHK",
    "KHHJOTTTTOOTOOOOOOOOOJJJHHHK",
    ".KHJTTOTOOOTOOOOOOOOOJJJHHK.",
    ".KHOTOOTOOOTOOOOOOOOOJJJHHK.",
    ".KHOOOOOOOOTOOOOOOOOOJJJHK..",
    ".KHOJJOOOOOOTOOOOOOOJJJJHK..",
    ".KHJJJOJOOOOTOOOOOOOJJJJHK..",
    ".KHJJJTOOOOOOTOOOOOJJJJJHK..",
    "KHHJJJJTOOOOOOOOOJOJJJJJHK..",
    "KHHHJJJTOOOOOJOOOJOJJJJJHK..",
    "KHHHJJJJTOOOJJOOJJOJJJJJHK..",
    ".KHHJJJJTOOJJJOOJOJJJHJJHHK.",
    "..KHHJJJJTOOOJJJJOJJJHJJHHK.",
    "..KHHJJJJTOOOOJJJOJJHJJJHHK.",
    "..KHHJJJJTOOOOJJJJJJHJJJHHHK",
    "..KHHHJJJJOOOOOJJJJHJJJJHHHK",
    "...KHHHJJJOOOOOJJJJHJJJJHKK.",
    "...KHHHHJJOOJOOJJJJHJJJJK...",
    "....KHHHHJJJJJOJJJJJHHHK....",
    "....KHHHHHJJJJOOJJJHHHHK....",
    ".....KHHHHHHHHHOJJJHHHK.....",
    "......KHHHHHHHHHHJHHHHK.....",
    ".......KHHHHHHHHHHHHHK......",
    "........KKHHHHHHHHHHHK......",
    "..........KKHHHHHHHHK.......",
    "............KHHHHKKK........",
    ".............KKKK..........."
  ] };
  const knuckles = { x: 19, y: 48, rows: [
    ".....KKKKKKKKK.....",
    "...KKkyyyykkkkKK...",
    "..KkyyyyyyyykkkDK..",
    ".KkyywwwwwwyyykDjK.",
    ".KkwwyyyyyyyyyyyDK.",
    "KkkkyyyyyyyyyyyyDjK",
    "KkkkkkjyyyyjyyyjjjK",
    "KkkkkkjkkkkjkDDjjjK",
    ".KkkkkjkkkkjDDjjjK.",
    ".KDDkkjkDDDjDjjjjK.",
    "..KjDDDjDDjjjjjjK..",
    "...KKjjjjjjjjjKK...",
    ".....KKKKKKKKK....."
  ] };
  const mane = { x: 11, y: 1, rows: [
    "...................KKKKKKKKKKKKK....................",
    "................KKKOOOOOJJJJJJJOKKK.................",
    "..............KKOOOOOOOJJJJJJJJJJOOKK...............",
    "............KKOOOJJOOOOOJJJJJJJOJJOOOKK.............",
    "...........KOOOOJJJJJOOOOOJJJOOOOOJJOOJK............",
    "..........KOOOTTJJJJOOOOOTTTTOOOOOOJJJOJK...........",
    ".........KOOOTTJJJJOOOOTTTTTTTTTTOOOOJJJJK..........",
    "........KOOOTTJJJJOOOOTTTTTTTTTTOOOOOOOJJJK.........",
    ".......KOOOTOOOOOOOOOTTTIIIIIDDDDDDDDOOOJJJK........",
    "......KOOOOOOOOOTOOTTTIITTTDDDkkkkkkkkkkOJJJK.......",
    ".....KOOOOOOOOOTTTTTIITTTDDkkyyyyyyyyykkkkJJHK......",
    ".....KOOOOOOOOTTTTITTTTTDkkyyyyyykkkkkkkkkkJJK......",
    "....KOOOOOOOTTTTIITTTTTDkkyyykkkkkkkkkkkkyyyJHK.....",
    "....KOOOOOOTTTIITTTTOODkyyykkkkkkkkkkkkDyDDDkHK.....",
    "....KOOOOOTTTIHHHHHTODkkykkkkkkkkkkkkDyyDDDDDDK.....",
    "...KOOOOOTTTIHHHHHHHOkkkkkykkkyykkkkDyDDDDDDDDDK....",
    "...KOOOOOTTIHHHyyjjHDkkkyyDDDDkkkykkDDDDDDDDDDDK....",
    "...KOOOOOTITHHHyjyyjkkkyDDDDDDDDDDDkDDDDDDDDDDDK....",
    "...KOJOOTTTTHHyjjjjjkkDDDDDDDDDDDDDkDDDDDDDDDDDK....",
    "...KOJOOTTTTHHyjjjjjkDDDDDDDDDDDDDDDyywwwwwwwDDJK...",
    "...KJOOOTTTTHHjjjjjDkDDDDDDDDDDDDjywwwkkkkkwwwwwK...",
    "...KJOOOTTTJHHjjjjjDkDDDDDDDDDDjywwwkkkkkkkkkwwwwK..",
    "...KJOOTTTTJHHHjjjjDDDDDDDDDDDyywwwkkjjjjKjkkwwwwK..",
    "..KJOOOTTTJJJHHjjjjDDDDDDDDDDyywwwkjjKjjKKKjkwwwwwK.",
    "..KJOOHOTTJJJTHHjjjDDDDDDDDDjywwwwkjKKKjjKjjwwwwwwK.",
    ".KJJJOHOOJJJJTOOOOOjDDDDDDDjywwwwwkjjKjjjjjjwwwwwwjK",
    ".KJJJJHOOJJJJTOOOOJjDDDDDDDjywwwwwwwjjjjjjwwwwwwwyjK",
    ".KJJJHJJJJJJJJTOOJJTDDDDDDDyywwwwwwwwwwwwwwwwDwwyyjK",
    "KJJJJHJJJJOJJJTOOJJTjDDDDDjyyywwwwwwwwwwwwwwDwwyyjjK",
    "KJJJKKJJJOOJJJTOJJJOjDDDDDjyyywwwwwDwwwwwDDDwwyyyjK.",
    ".KKKKJJJOOOJJJJTJJOOOjDDDDjjyyywwwwwDDDDDwwwyyyyjjK.",
    "....KJJJOOOJJOJJTJOOOjDDDDjjyyyyyywwwwwwwwyyyyyyjjK.",
    "....KJJJOOOJOOOJJJOOOOjDDDDjjyyyyyyyyyyyyyyyyyyjjK..",
    "...KJJJJJJKJJJJJJJOOOOHjDDDjjjyyykkyyyyyyyyyyjjjK...",
    "...KJJKKKKKJJJJJJOOJOOOHjjDDjjjyyyykkkkkkyyjjjjK....",
    "....KK...KJJJJJJOOJJOOOOHjjDDjjjjjyyyyyyyjjjjjK.....",
    ".........KJJJKKKJOJJJOOOHOjjjjDjjjjjjjjjjjjjKK......",
    "..........KKK...KJJJJJOOJHJJjjjjjjjjjjjjjKKK........",
    ".................KJJJJJJJJKKJJjjjjjjjjJKK...........",
    "..................KJJJKKKKKJJJJJJJJJKKK.............",
    "...................KKK....KJJJKKKKKK................",
    "...........................KKK......................"
  ] };
  const eyes = { x: 37, y: 15, rows: [
    "...............KKK.",
    "..............KKWWK",
    "..............KKWWK",
    ".KKKK.........KKKKK",
    "KKKWWK........KJJJK",
    "KKKWWK.........KKK.",
    "KKKKKK.............",
    "KJJJJK.............",
    ".KKKK.............."
  ] };
  const rest = { x: 37, y: 18, rows: [
    "..............K..KK",
    "..............KKKK.",
    "K...KK.........KK..",
    "KKKKK..............",
    ".KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
    const t = frame % 64;
    const breathe=Math.sin(t*Math.PI/32),dy=Math.round(breathe);
    paint(hind);
    stretch(shoulder,23,51,1,1-.07*breathe);
    paint(knuckles,0,1);
    paint(mane,1,dy-2);
    paint(t>=29&&t<=31?rest:eyes,1,dy-2);
    return canvas;
  };
})();
return orangutan_iso;
},
function(){
const quail_iso = (() => {
  // ウズラ　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffef6", H: "#5c3121", s: "#fa9376",
    w: "#da9752", y: "#965739", T: "#bf8144", F: "#fff3cd",
    I: "#f3cc86", J: "#905428", r: "#bc6655"
  };
  const body = { x: -1, y: 9, rows: [
    "..................KKKKKK...............................",
    "...............KKKTTTTTTKKKKKKKK.......................",
    ".............KKTTTKKKKIIIIIIIIwwKKKK...................",
    ".KKKKKK.....KTTKKKIIIIHHIIIIIIIIIIwwKKK................",
    "KHHHHHHKK....KKKIIIHHHIIIIIIIIIIIIIwwwTKK..............",
    "KHHIHHHHHKKKKKIIIHHIIIIIIIIIIIIIIIIIwwwwTKK............",
    ".KHJIIJJJHHHwIHHHIIIIHHHIIIIIIIIIIIIwwwwwTTK...........",
    ".KHHJJIIJJJIHHIIIIIHHHHHTTHHIIIIIIIIIwwwwTTTKK.........",
    ".KHHHJJJIIIHIIIIIHHHTTTwwwTHHHIIwwwwwwwwwwwTTwK........",
    "..KHHJJJJwIHIIIHHTTTTTTIIIwwwJHwwwIIIIIIIIIIIwwK.......",
    "..KKHHJJJIHIIHHHTTTFIIITTTTTTwJHIIIIIIIIIIIIIIIwK......",
    ".KHHHHHJwHIIHHHTTFFITTTTTTTTTTwJHIIIIIIIFFFFFIIIIK.....",
    "..KHHTTwwIIHHHTFFITTHHTTTJJJJJwJHHIIIFFFFFFFFFFFIIK....",
    "...KHHHwwwHHHTFITTTHHTTTTJJJJJJwJHIFFFFFFFFFFFFFFFIK...",
    "...KHHHwwwHJTTITTHHTTIHHJJJJJJJJJHHFFFFFFFFFFFFFFFFIK..",
    "....KHTwwHJTIITTHHTIIHHJJJJJJJJJJHHFFFFFFFFFFFFFFFFFK..",
    ".....KTwHJTITTTHHTIHJHJJHHJJJJJJJJHFFFFFFFFFFFFFFFFFFK.",
    ".....KTHJIITTTHTIIJJHJHHHTTTTJJJJJHFFFFFFIIIIIIIIIIFFK.",
    ".....KTHITTTTHIIHJHJJHHTIIHHHHJJJJHHFFFFFFIIIIIIIIIIFFK",
    ".....KTHJJJHTIHHJHJHHTIIHHHHHTTTTHHHFFJTFFFIIIIIIIIIIFK",
    ".....KwHJJHTHHJJHJHTIIHHHHHHTIHHHHHFFFJTFFFFFIIIJTIIIIK",
    ".....KwJJHHHHJHJHTIIHHJHHTHTIHHHHHHFFFFTFFFJTFIIJTIIFFK",
    ".....KHJJJJJJJHTIIHHJJHTIHTIJHHHHHFFFFFTFFFJTFFFFTFFFFK",
    ".....KHJJJJJJTIIHHJJHTIIHHTJHHHHHHFFFFFJFFFFTFFFFJFFFFK",
    ".....KHJJJJHTHHHJJHHIIHHHTIJHHHHHFFFFFFFFFFFJFFFFFFFFFK",
    ".....KHHHHHHHHJJHJTIHHJHTIJHHHHHHFFJTFFFFFFFFFFFFFFFFK.",
    "......KHHHHHHHJJHTHHJJHTHHJHHHHHFFFJTFFFJTFFFJTFFFFFFK.",
    ".......KKHHHHHHHHHHJHHHHHJHHHHFJTFFFTFFFFTFFFFJFFFFFK..",
    "........KJyHHHHHHHHHHHHHHHHIIIFJTFFFJFFFFJFFFFFFFFFFK..",
    ".........KJJyyyyyHHHHHHwwIIIIIIFTFFFFFFFFFFFFFFFFFFK...",
    "..........KJJJJyyyywwwwwwIIIIIIIJFFFFFFFFFFFFFFFFFK....",
    "...........KHJJJJJJJwwwwwwIJTIIIIFFFFFFFFFFFFFFFIHK....",
    "............KHHJJJJJJwwwwwwITIIIIIIFFFFFFFFFFFIIHK.....",
    ".............KKHHHHJJJwwwwwwJIIIIIIIIIFFFFFIIIIHK......",
    "...............KHHHHHHHwwwwwwwIIIIIIIIIIIIIIIHHK.......",
    "................KKHHHHHHHwwwwwwwIIIIIIIIIIIHHsrKKK.....",
    "..................KKHHHHHHHHwwwwwwwwwwwHHHHsrrssrrK....",
    "....................KKKHHHHHHHHHHHHHHHHHHrrrsrrrrrK....",
    ".......................KrrsHHHHHHHHHHrrrrrKrrsrrrrK....",
    ".......................KrrsKKKKKKKKKKKKKKKKrrrrKKK.....",
    ".......................KrrsrK..............KrrrK.......",
    ".......................KrrsrKKK.............KKK........",
    ".....................KKKrsssssrKKK.....................",
    "....................KrrssrrsrrssrrK....................",
    "....................KrrrrrrrsrrrrrK....................",
    "....................KrrrrrKrrsrrrrK....................",
    ".....................KKKKKKrrrrKKK.....................",
    "...........................KrrrK.......................",
    "............................KKK........................"
  ] };
  const head = { x: 23, y: -1, rows: [
    "..............KKKKKKKKK..................",
    "...........KKKHJJJJJJJJKKK...............",
    ".........KKJJJJJJJJJJJJJJJKK.............",
    "........KJJJJJJJJJTTTTTJJJJJK............",
    "......KKJJJJJJTTTTTTTTTTTTJJJKK..........",
    ".....KJJJJJJTTTTIITTTTTTTTTTHJJK.........",
    "....KJJJJJTTTIIITTTTHHHHHHHHHHJK.........",
    "...KJJJJTTTIITTTHHHHHHIIIIHHHHHJK........",
    "...KJJJTTIITTTHHHHHIIIIIIIIIIIHJJK.......",
    "..KJJJTTITTTHHHHIIIIIIIIFFFFFIIIJK.......",
    ".KJJJJIITTTHHIIIIFFFFFFHHHHHIIIIIK.......",
    ".KJJJITTTHIIIIFFFIIIHHHHHHHHHHHHHK.......",
    ".KJJTTTTIIIFFFIIIHHHHHHHHHHHHHHHHHK......",
    "KHJJTIIIFFFIIIHHHHHHHHHHHHHHHHHHHHHKK....",
    "KHJIIIFFIIIIHHHHHHHHHHHHHHHHHHHTTHHHHK...",
    "KIIIIIIIIIHHHHHHHHHHHHHHHHHHHTIIIITHHHK..",
    "KIIIIIIIHHHHHHHHHHHHHHHHHHHHHTTTTTIITHHK.",
    "KIIIIIHHHHHHHHHHHHHHHHHHHHHHHTTTTTTTTTHK.",
    "KIIIHHHHHHHHHHHHHwwwwwHHHHHHHTTHHHHyyTHHK",
    "KIHHHHHHHHHHHwwwwwwssssFHHHHHHHHyyyHHHHK.",
    "KIIHHHHHHHwwwwwwwwssssFFFHHHHHHHHHHHHHK..",
    ".KHHHHHHHHHwwwwwwwFFFFFFHHFHHFFFHHHHKK...",
    "..KHHHHHHHHIIwwwFFFFFFHHFFFFFFFFFFKK.....",
    "...KHHHHHIIIIIIFFFFFHHFFFFFFFFFFFK.......",
    "...JHHHIIIIIHHIIFFHHFFTFFFFFFFFFFK.......",
    "....JHHIIIIIIIHHHHFFTTFFFFFFFFFFK........",
    ".....JHHIIIIITTTTTTTFFFFFFFFFFKK.........",
    "......JJHHIIIIIIIIFFFFFFFFFFFK...........",
    "........JJHHIIIIIIIIIFFFFFJKK............",
    "..........JJJHHHHHHHHJJJJJ...............",
    ".............JJJJJJJJ...................."
  ] };
  const eye = { x: 43, y: 10, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };
  const blink = { x: 43, y: 13, rows: [
    "K....K",
    "KK..KK",
    ".KKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 50;
    const tuck=pulse(t,5,13,18,30);
    paint(body);
    const x=-Math.round(2*tuck),y=Math.round(3*tuck);
    paint(head,x,y);
    paint(t===15||t===16?blink:eye,x,y);
    return canvas;
  };
})();
return quail_iso;
},
function(){
const vulture_iso = (() => {
  // ハゲワシ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#362637", B: "#5c5b7a", S: "#8496b8",
    C: "#dfeefa", W: "#fffef6", M: "#7a1536", P: "#cf6963",
    G: "#ffb735", Y: "#ffe673", O: "#e2841c", H: "#5b3128",
    p: "#ff9290", u: "#ffcbaf", J: "#864c31"
  };
  const body = { x: 0, y: 15, rows: [
    ".........................KKK.........................",
    ".....................KKKKDDDKK.......................",
    "...................KKDDDDDDDDDKKK....................",
    "..................KDDDDDDDDDDDDDDKK..................",
    "................KKDDDDDDDDDDDDDDDDDKK................",
    "...............KDDDDDBBBDDDDDDDDDDDDDKK..............",
    "..............KDDDBBBDDDDDDDDDDDDDDDHHHKK............",
    ".............KDDDBDDDDDHHHHDDDDDDDDDDHHHHKK..........",
    "............KDDDBDDHHHJJHHHHHDDDDDDDDJJJJHHK.........",
    "...........KDDBBDDHHJJJJJJJHHHHDDDDDDJJJJJJJK........",
    "...........KDBDDDHJJJJJJJJJJJHHHHDDDDJJJJJJJJK.......",
    "..........KDBDDHJJJJOOOOOJJJJJHHHDDDDDJJJJJJJJK......",
    ".........KDDDDHJJJOOJJJJJJJJJJJHHDDDDDJJJJJJJJJK.....",
    ".........KDDDHJJOOJJJJJJJJJJJJJJHDDDDDJJJJJJJJJK.....",
    "........KDDDHHJOJJJJJJJJJJJJJJJJJDDDDDJJJJJJJJJJK....",
    ".......KDDDHHJJJJJJJJJJHHJJJJJJJHDDDDDJJJJJJJJJJK....",
    ".......KDDDHJJJJJJJJJJHHHHHJJJHHHDDDDDJJJJJJJJJJJK...",
    "......KDDDHHJJJJHHJJJHHJHHHHHHHHHDDDDJJJJJJJJJJJJK...",
    "......KDDDHJJHHHJJHJHJJHHHHHHHHHHDDDDJJJJJJJJJJJJK...",
    ".....KDDDHHHHHJJHHJJJHHHHHHHHHHHDDDDDJJJJJJJJJJJJK...",
    ".....KDDDHHHJJHHHHHHHHHHHHHHHHHDDDDDJJJJJJJJJJJJJK...",
    "....KDDDHHHJHHHHHHHHHDHHHHHHHHDBDDDJJJJJJJJHJJJJJK...",
    "....KDDDHHHHHHHHHBHHDHHHHHHHDDBDDDDJJJJJJJJJHJJHJK...",
    "...KDDDHHHHHHHHBBHHDHHHHBHHDDBDDDDJJJJJJJJJJHJHJJK...",
    "..KDDDDDDDDHHBBHHDDHHHBBHHDDBDDDDJJJJJJJJJJJJHJJHK...",
    "..KDDDDDDDDBBDDDDDDDDBDDDDDDDDDDJJJJJJJJJJJJJJJJHK...",
    ".KDDDDDDDBBDDDDDDDDBBDDDDDDDDDDJJJJJHJJJJJJJJJJJK....",
    ".KBDDDDDBDDDDDDDDBBDDDDDBDDDDDJJJJJJJHJJJJJJJJJHK....",
    "KBDDDDDDDDDDDDDDBDDDDDDDDDDDDJJJJJJJJJHJJJHJJJJK.....",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDHJJJJJJJJJJHJHHJJJJHK.....",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDHHJJJJJJJJJJJHJJJJJHK......",
    "....KDDDDDDDDDDDDDDDDDDHHHHHHJJJJJJJJJJJJJJJHKK......",
    "....KDDDDDDDDDDDDDDDHHHHHHHHHHJJJJJJJJJJJJJHJJHKK....",
    "....KDDDDDDKKKDDDDDDDHHHHHHHHHHJJJHJJJJJJHHHHJJJHK...",
    "...KDDDKKKK...KDDDDDDDHHHHHHHHHHHHHJJJJHHHJOOOOJJJK..",
    "....KKK........KDDDDDDDDHHHHHHHHHHHHHHHHHJOJJHJOOHDK.",
    "................KKDDDDDDDDHHHHHHHHHHHHHHHJJOJHJJJDDDK",
    "..................KKDDDDDDDDDHHHHHHHHHHKKHJJOJHJJJJDK",
    "....................KOODDDDDDDDHHHHHHJK.KHJJJJHKJJKK.",
    "...................KOOOGGGJJOOOJHHKKKK...KHJDDHKKK...",
    "...................KOOGOOOGGGGOOOK.......KHHDDDK.....",
    "..................KOOGOOOGOOJOGGHDK.......KHHHK......",
    ".................KODGOOJOOGOJOOODDDK.......KKK.......",
    ".................KODOOKKJOOGOJOOOODK.................",
    ".................KDOOK.KJOOOOJKOOKK..................",
    "..................KKK...KJODDJKKK....................",
    "........................KJJDDDK......................",
    ".........................KJJJK.......................",
    "..........................KKK........................"
  ] };
  const neck = { x: 22, y: 3, rows: [
    ".............KKKKKKKKKK.................",
    "..........KKKuuuuuuuuuuKK...............",
    "........KKuuuuuuuuuuuuuuuKK.............",
    ".......KuuuuuWWWuuuuuuuuuuuK............",
    "......KuuuWWWWWWWuuuuuuuuuuuK...........",
    ".....KuuuWWWWWWWuuuuuuuuuuuuuK..........",
    "....KuuuWWWWWWWuuuuuuuuuuuuuuK..........",
    "...KuuuuuWWWuuuuuuuuuuuuuuuuuuK.........",
    "..KuuuuuuuuuuuuuuuuuuuuuuuuuuuK.........",
    "..KuuuuuuuuuuuPPuuuuuuuuuuuuuuuK........",
    "..KuuuuuuuuuuuuuPPPuupppuuHHHuuKK.......",
    ".KuuuuuuuuuuuuuuuuuPPuuuuHOOOHHHHK......",
    ".KuuuuuuuuuuuuuuuuuuuuuuHOYYYYYYOHKK....",
    ".KuuuuuuuuuuuuuuuuuuuuuHOYYWWWWWYOHHK...",
    ".KuuuuuuuuuuuuuuuuuuuuHOGYYYYYYYYYYOHK..",
    ".KuuuuuuPpppuuuuuuuuuHOGYYYYHYYYYYYYOHK.",
    ".KpuuuuppPppuuuuuuuuuHOGGGGHHHYYYYYYOHK.",
    ".KpuuuuppPPPPuuuuuuuuHHGGGGGHGGGGGYYYHK.",
    "..KpuuuuuuuuuuuuuuuuuHHGGGGGGGGGGGGGYOHK",
    ".KMpppuuuuuuuuuuuuuuuHHOOOOOOOGGGGGGGOHK",
    ".KMppppppuuuuuuuuuuuuHHHHOOOOOOOGGGGGOHK",
    ".KMPppppppuuuuuuuuuuuuHHHHHHHOOOOOGGGOHK",
    "KMMPPpppppppuuuuuuuuuuuHHHHHHHHHHOGGOOHK",
    "KMMPPPppppppppuuuuuuuuPMMHHHHHHHHOOGOHK.",
    "KMMPPPPPppppppppPPPPPMMMMMKKKKKKHOOOOHK.",
    "KMMPPPPpPPPPPPPPPPPMMMMMMK.....KHOOOHK..",
    "KMMPPPPpPPMMPPMMMMMMMMMKK......KHOOHK...",
    "KMMPPPpPPMMMPMMMMMMMKKK........KHOHK....",
    "KMMPPPpPPPPPPPPKKKKK............KHK.....",
    ".KMPPPPPPPPPPPPK.................K......",
    ".KMPPPPPPPPPPPPK........................",
    ".KMMMMMMMPPPPPPK........................",
    ".KMMMMMMMMMMMMMK........................",
    ".KMMMMMMMMMMMMMK........................",
    ".KMMMMMMMMMMMMMK........................",
    ".KMMMMMMMKKKKKK.........................",
    "..KKKKKKK..............................."
  ] };
  const ruff = { x: 17, y: 21, rows: [
    ".......KK.....................",
    ".....KKSSK....................",
    "...KKSSSCK....................",
    "..KSSSCWWCK..K................",
    "..KSCWWWWWKKKSK......KK.......",
    "..KSWWWWWWCSSSCKK..KKSSK......",
    ".KSCWWWWWWWSCCWCCKKSSCCCK.....",
    ".KSWWWWWWWWCWWWWWCCCWWWCSK....",
    ".KCWWWWWWWWWWWWWWWWWWWWWCK....",
    ".KWWWCCWWWWWWWWWWWWWWWWWCSK...",
    "DCCCCCCWWWWWWWWWWWWWWWWWWCSD..",
    "DCCCCCCCWWCWWWWWWWWWWCCWWCSD..",
    ".DSSCCCCWCCCWWWWWWWWWCCCCCCSD.",
    "..DDSSSSCWCCWWWWCCWWCCCCSCCSD.",
    "....DDSSCCWWCWCCCCCCCCCSSSDSSD",
    "......DSSCCCCCCCCCSSCCCSSSDDD.",
    "......DSSCCCSSCCCCSSSSSSSSD...",
    "......DSSSSSSSSSCSSSSSSDSSD...",
    "......DSSSSSSSSSSSSSSSD.DD....",
    ".......DDDDDDSSSSDSSSSD.......",
    "............DSSSD.DDSD........",
    ".............DSD....D.........",
    "..............D..............."
  ] };
  const look = { x: 37, y: 14, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJJJJK",
    ".KKKK."
  ] };
  const shut = { x: 37, y: 17, rows: [
    "K....KK",
    "KK..KK.",
    ".KKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 9, 1, 1);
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
    const t = frame % 56;
    const lean=pulse(t,6,20,27,46);
    const x=Math.round(3*lean),y=Math.round(2*lean)-4;
    paint(body);
    paint(neck,x,y);
    paint(t===24||t===25?shut:look,x,y);
    paint(ruff,Math.round(lean),3+Math.round(lean));
    return canvas;
  };
})();
return vulture_iso;
},
function(){
const goose_iso = (() => {
  // ガチョウ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", B: "#5c5b7a", S: "#7984a8", A: "#a9b9da",
    C: "#dee9f8", W: "#fffef6", P: "#ffac96", G: "#ffb51b",
    O: "#ee6819", H: "#783b28", T: "#e5964e", J: "#a64e29"
  };
  const body = { x: -1, y: 21, rows: [
    "..K..............KKKKKKKKK........................",
    ".KAKK........KKKKWWWWWWWWWKKKK....................",
    ".KCAAKK...KKKCWWWWWWWWWWWWWWWWKK..................",
    ".KCCWWAKKKCCCWWCCWWWWWWWWWWWWWWWKK................",
    "KAACCCWWACCCCCCCWWWWWWWWWWWWWWWWWWKK..............",
    "KAACCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWK.............",
    ".KAWWWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWKK...........",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..........",
    "...KCCWWWWWWWWWWWWWWWWWWCCCWWWWWWWWWWWWWK.........",
    "...KWCCCWWWWWWWWWWWWWCCCWWWCCWWWWWWWWWWWWK........",
    "...KAWCCCCCWWWWWWCCCCCWWWWWWWWWWWWWWWWWWWWK.......",
    "...KAWWCCCCCCCCCCCCCCWWWWWWWWWWWCWWWWWWWWWWK......",
    "....KWWWCCCCCCCCCCCWWWCCCCWWWWCCWWWWWWWWWWWWK.....",
    "....KAWWWWCCCCCCCWWWCCWWWCCCCCWWWWWWWWWWWWWWWK....",
    "....KAWWWWWWWWWWWWCCWWCCCCWWWWWWWWWWCWWWWWWWWWK...",
    "....KAAWCCCCWWWWWWCCCCCCCWWWWWWWWWWWCWWWWWWWWWWK..",
    "....KAACWCCCCCCCCCCCCCCCWWWWWWWWWWACCWWWWWWWWWWWK.",
    ".....KAAWWCCCCCCCCCCCCWWWWWWAWWWWACCSWWWWWWWWWWWWK",
    ".....KAACWWWWCCCCCWWWWWWWWWAWWWWCACCWWWWWWWWWWWWWK",
    ".....KAAACWWWWWCCCCCWWWWWAAWWWCCACCSAWWWWWWWWWWWWK",
    "......KAAAACCAAACCCCCWWAAWWWCCAACCSAWWWWWWWWWWWWWK",
    "......KSAAAACCCCWWWWWCCCCCCCAACCCSSWWWWWWWWWWWWWK.",
    ".......KAAAAAACCCCCCCCCCCCAACCCSSSWWWWWWWWWWWWWCK.",
    "........KAAACAAASCCCCCCCAACCSSSSSWWWWWWWWWWWWWCK..",
    "........KSAAACCCAASSSSSSSSSSSSSAWWWWWWWWWWWWWCK...",
    ".........KSSAACCCCCASSSSSSSSSAWWWWWWWWWWWWWCCSK...",
    "..........KKSAAACCCCCCAAAAWWWWWWWWWWWWWWWCCCSK....",
    "............KSSAAACCCCCCCCCWWWWWWWWWWWWCCCSSHKK...",
    ".............KKSAAAAACCCCCCCCCCCCCCCCCCCASSJJHHK..",
    "...............KKSSAAAAACCCCCCCCCCCCCASSSOOOOJJHK.",
    ".................KJSSSAAAAAAAAAAAAASSSSHOOOOOOJJK.",
    ".................KJOJJSSSSSSSSSSSSSSOOOOHHOOJJHHHK",
    ".................KJJJOOOOJJJKKKKKHJJOOJJJJHJJJHHK.",
    ".................KJOGGGGGGTOOJKK.KHHHJJJJHHHJJHHK.",
    "................KJOOGGGGGGGTOOJJK.KKKHHHHHKKKHHHK.",
    "................KJOGGGGJGGGGTTOOJK...KKKKK...KKK..",
    "................KJOOGGGGJGGGGGTOOK................",
    "................KJOOGGGGGJJGGOOJJJK...............",
    ".................KJOOGGOOOOJOOOJJK................",
    "..................KJJJOOOOJJJOOJJK................",
    "...................KKKJJJJJKKKJJJK................",
    "......................KKKKK...KKK................."
  ] };
  const neck = { x: 25, y: -1, rows: [
    ".........KKKKKKKKKK.................",
    ".......KKCWWWWWWWWWK................",
    ".....KKCWWWWWWWWWWWWKK..............",
    "....KCCWWWWWWWWWWWWWWWK.............",
    "...KCCWWWWWWWWWWWWWWWWWK............",
    "..KCCWWWWWWWWWWWWWWWWWWK............",
    ".KCCWWWWWWWWWWWWWWWWWWWWK...........",
    ".KCCWWWWWWWWWWWWWWWWWWWWK...........",
    "KCCWWWWWWWWWWWWWWWWWWWWWK...........",
    "KCCWWWWWWWWWWWWWWWWWWWOWK...........",
    "KCCWWWWWWWWWWWWWWWWWWOOOK...........",
    "KCCWWWWWWWWWWWWWWWWWWOOOOK..........",
    "KCCWWWWWWWWWWWWWWWWWOOOGOKK.........",
    "KCCWWWWWWWWWWWWWWWWWOOOOGGOKKK......",
    "KCCWWWWWWWWPPPPWWWWWOOOOOHHGGGKKK...",
    "KCCCWWWWWWPPPPPWWWWJOOOOOOOOOOGGGKK.",
    "KACCWWWWWWPPPPWWWWWJJOOOOOOOOOOOOOOK",
    "KACCCWWWWWWWWWWWWWWWJJOOOOOOOOOOTOOK",
    ".KACCCCWWWWWWWWWWWWCCAJJJOOOOOOOOOJK",
    "..KACCCCWWWWWWWWWCCCAKKKKJJJJJJJJJJK",
    "...KACCCCCCCCCCCCCAKK....KKKKJJJJKK.",
    "....KAAACCCCCCCCAAK..........KKKK...",
    ".....KAAAAAAAAAAAAK.................",
    ".....KACCCWWWWCCAK..................",
    ".....KACCCWWWWWCAK..................",
    "....KACCCCWWWWWCAAK.................",
    "....KACCCCWWWWWWCAK.................",
    "....AACCCWWWWWWWCAAK................",
    "...ACACCCWWWWWWWWCAAK...............",
    "..ACCACCCWWWWWWWWWCAAK..............",
    "..ACACCCWWWWWWWWWWWCAK..............",
    ".ACCACCCWWWWWWWWWWWCCAK.............",
    "ACCCACWCWWWWWWWWWWWWCCK.............",
    "ACCCCAWCWWWWWWWWWWWWWCAK............",
    ".ACCCAWWCWWWWWWWWWWWWCAK............",
    ".ACCCAWWCWWWWWWWWWWWWCAK............",
    "..ACCWAWCWWWWWWWWWWWWWAK............",
    "..ACCCAWWCWWWWWWWWWWWWAK............",
    "...ACCWWWWCWWWWWWWWWWWAK............",
    "...ACCCWWWCWWWWWWWWWWWAK............",
    "....ACCWWWWCWWWWWWWWWCK.............",
    ".....ACWWWWWWWWWWWWWWAK.............",
    "......ACWWWWWWWWWWWWAK..............",
    ".......AWWWWWWWWWWWWAK..............",
    "........ACWWWWWWWWWAK...............",
    ".........AACWWWWWWAAK...............",
    "...........CCCWWCAAC................",
    "..............CCCCC................."
  ] };
  const bill = { x: 43, y: 13, rows: [
    ".KKKKKKK.........",
    "KHHHHHHHKKK......",
    "KHOOHHHHHHHKKK...",
    "KHHOOOOOHHHHHHKK.",
    "KHHHHOGGGOOOHHHHK",
    ".KKHHHHOOGGGOOOK.",
    "...KKHHHHOOOOHHK.",
    ".....KKHHHHHHHK..",
    ".......KKKKKKK..."
  ] };
  const eyes = { x: 39, y: 7, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KBBBK",
    ".KKK."
  ] };
  const blink = { x: 39, y: 10, rows: [
    "K...K",
    "KK.KK",
    ".KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    paint(body);
    const sway=Math.round(1.8*Math.sin(t*Math.PI/30));
    const open=pulse(t,10,17,21,27);
    turn(bill,45,15,.42*open*180/Math.PI,sway,0,true);
    bend(neck,(_,y)=>sway*Math.min(1,Math.max(0,(32-y)/14)));
    paint(t>=18&&t<=20?blink:eyes,sway);
    return canvas;
  };
})();
return goose_iso;
},
function(){
const javasparrow_iso = (() => {
  // ブンチョウ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20172a", D: "#363143", B: "#515170", S: "#8188aa",
    A: "#afb7cc", C: "#dfeefa", W: "#fffef6", M: "#7a1536",
    q: "#282439", w: "#ceb3b0", m: "#991647", p: "#ff928f",
    F: "#ffe0d4", r: "#dd4761"
  };
  const tail = { x: -1, y: 24, rows: [
    "................KK........",
    "..............KKqqKKKK....",
    ".............KqqqqqqqqKKK.",
    "...........KKBBBBBBBqqqqqK",
    "..........KBBBBBBBBDDDDDDK",
    "........KKBBBBBBBDDDDDDDK.",
    "......KKBBBBBBqDDDDDDDqK..",
    ".....KBBBBBBqqDDDDBBqqK...",
    "...KKBBBBBqqDDDDBBDqqK....",
    ".KKBBBBDqqDDDDBBDqqqqK....",
    "KDBBDDqqDDDBBBDqqqqqK.....",
    "KDDDqqDDDBBDDqqqqqKK......",
    "KqDDDDDBBDqqqqqqKK........",
    ".KDDDBBqqqqqqqKK..........",
    ".KDDqqqqqqqqKK............",
    ".KqqqqqqqqKK..............",
    "..KKqqqqKK................",
    "....KKKK.................."
  ] };
  const bird = { x: 6, y: -1, rows: [
    "..............................KKKKKKKKKKK.................",
    "...........................KKKqDDDDDDDDDDKKK..............",
    ".........................KKqDDDDDDDDDDDDDDDDK.............",
    ".......................KKqDDDDDDDDDDDDDDDDDDDKK...........",
    "......................KqDDDDDBBBBBBBBBBDqqDDDDDK..........",
    ".....................KqDDDDBBBBBBBBBDDDqqqqDDDDDK.........",
    "....................KqDDDBBBBBBBBBDDDDDDDqqqDDDDK.........",
    "...................KqqqqqqqBBBBDDDDDDDDDDDDDqqDDDK........",
    "..................KqDqqqqqBBqDDDDDDDDDDDDDDDDDqDDK........",
    ".................KqDqqqqBBDDDDDDDDDDDDMDDDDDDDqqDK........",
    ".................KqDDDDBDDDDDDDDDDDMMrrrMMDDDDDqqDK.......",
    "................KqDDDBBDDDDDDDDDDDMrppppprMDDqDqqDK.......",
    "................KqDDBDDDDDDDDDDDDMrppppprrrMqMqqDDK.......",
    "..............KKKqDDDDDDDDDDDDDqqMppppprrrrMMrMqqqqK......",
    "............KKAAqDDDDDDDDDDDDqqqMrrrrrrrrrrrMrppMqqK......",
    "...........KAAAAqDDDDDDDDDDqqqqqMrrrrrrrrrrrMpWWWpqK......",
    ".........KKAAAAAqDDDDDDqqqqqqqWWMrrrrrrrrrrrMppppWWqKK....",
    "........KAAAAAAAqqDDqqqqqqqqWWWWWMrrrrrrrrrMpppppppWqqK...",
    ".......KAAAAAAAAqqDDCWWWWWWWWWWWWMrrrrrrrrrMpppppppppMqK..",
    "......KAAAAAAAAAqqDDCWWWWWWWWWWWWWMrrrrrrrMpppppppppppMqK.",
    ".....KAAAAAAAAAAqqqCCWWWWWWWWWWWWWWMMrrrMMrppppppppppppMqK",
    ".....KAAAAAAAAAAqqqCCWWWWWWWWWWWWWWWWWMqMMrrrpppppppmmmMqK",
    "....KAAAAAAAAADDDqqCCWWWWWWWWWWWWWWWWWWqMMmmmmmmmmmmrrrqK.",
    "...KAAAAAAAAADDDDqqCCWWWWWWWWWWWWWWWWWWqMMrrrrrrrrrrrMMqK.",
    "...KAAAAAAAADDDDBqqqCCWWWWWWWWWWWWWWWWWqMMrrrrMrrrMMMMqK..",
    "..KAAAAAAADDDDBSSAqqCCWWWWWWWWWWWWWWWWWqMMMMMMrMMMMMqqK...",
    "..KAAAAAADDDBSSAAAqqqCCWWWWWWWWWWWWWWWWWqMMMMMMMMMqqKK....",
    "..KAAAAADDBBSAAAAAAqqCCCWWWWWWWWWWWWWWWCqqMMMMMMqqKK......",
    "..KAAAADDBBAAAAAAASSqqCCCWWWWWWWWWWWWWCCqqqqMMqqKK........",
    "..KAAADDDBAAAAASSSSSSqqqCCCWWWWWWWWWCCqqqqqqqqSK..........",
    "..KAAADDBAAAASSBBBSASBqqqqCCCCCCCCCCCqqqqqqqSSSK..........",
    "..KAADDBSAASSBBSSABBBSSSqqqqqCCCCCqqqqqqqqAASSSSK.........",
    "..KAADDBAASSSSSAASSSSSSSSqqqqqqqqqqqqqqqAAAAASSSK.........",
    "..KSDDBASSSSSAASSSSSSSSSBBBDqqqqqqqqqAAAAAAAASSSK.........",
    "..KBDBSSSSSAASSSSSSSSBBSBBBDDAASSAAAAAAAAAASSSSSK.........",
    "..KDBSSSSAASSSSSSSBBDSSBBBDDAAAAASSAAAAAASSSSSSSK.........",
    "..KDSSSAASSSSSSSBBDSSBBBBDDDAAAAAASSSAASSSSSSFSSK.........",
    ".KDBBBBBSSSSSSBBDSSBBBBDDDDFFAAAAAAASSSSSSSSSFSBK.........",
    ".KDBBBBBBBBDDDSSSBBBBDDDDDFFFFFFFFAAAASSSSFFFFSK..........",
    "KDBBBBDDDDDBSSBBBBBDDDDDFFFFFFFFFFFFFFFFFFFFFFSK..........",
    "KDDDDBBBBBBBBDDDDDDDDDFFFFFFFFFFFFFFFFFFFFFFFwBK..........",
    ".KKDDDDDDDDDDDDDDDDDFFFFFFFFFFFFFFFFFFFFFFFFFSK...........",
    "...KKKBDDDDDDDDDDDFFFFFFFFFFFFFFFFFFFFFFFFFFwBK...........",
    "......KBBSSSSwwwwwFFFFFFFFFFFFFFFFFFFFFFFFFwBK............",
    ".......KBBSSSSwwwwFFFFFFFFFFFFFFFFFFFFFFFFwBK.............",
    "........KBBSSSwwwwwFFFFFFFFFFFFFFFFFFFFFFwBK..............",
    ".........KBBBSSwwwwwFFFFFFFFFFFFFFFFFFFFwBK...............",
    "..........KBBBSSwwwwwwFFFFFFFFFFFFFFFFwwBK................",
    "...........KKBBBBwwwwwwwFFFFFFFFFFFwwwBBK.................",
    ".............KKBBBBwwwwwwwwwwwwwwwwwBBKK..................",
    "...............KKBBBBBBwwwwwwwwwBBBBmKK...................",
    ".................KKrBBBBBBBBBBBBBmmrrrmKKKK...............",
    "..................KrprrKKKKKKKKKKrrmmmrrrrmK..............",
    "..................KrprK.......KrrKmrrmmmmmrK..............",
    "..................KrprK........KK.KKmrmmmmmK..............",
    "..................KrprrKK...........KmrrKKK...............",
    "..................KrrppprKKKK........KmK..................",
    ".................KKpprrrpppprK........K...................",
    "................KppKrpprrrrrpK............................",
    ".................KK.KKrprrrrrK............................",
    "......................KrppKKK.............................",
    ".......................KrK................................",
    "........................K................................."
  ] };
  const openEye = { x: 41, y: 11, rows: [
    ".KKKKK.",
    "KKKKWWK",
    "KKKKWWK",
    "KKKKKKK",
    "KKKKKKK",
    "KBBBBBK",
    ".KKKKK."
  ] };
  const closedEye = { x: 41, y: 14, rows: [
    "KK...KK",
    "KKKKKK.",
    ".KKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 52;
    const flick=pulse(t,13,19,21,30)-.3*pulse(t,30,33,34,40);
    turn(tail,16,30,.38*flick*180/Math.PI,1,0,true);
    paint(bird);
    paint(t>=19&&t<=21?closedEye:openEye);
    return canvas;
  };
})();
return javasparrow_iso;
},
function(){
const saury_iso = (() => {
  // サンマ　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffd742",
    b: "#235594", a: "#192c54", Z: "#0c8aa3", J: "#af5126",
    z: "#76f7e8"
  };
  const tail = { x: -14, y: -17, rows: [
    "....D..............",
    "....DD.............",
    "....DDD............",
    ".....BDD...........",
    ".....BBDD..........",
    ".....DBBDD.........",
    ".....DBbDDD........",
    "......DBbDDD.......",
    "......DBbBDDD......",
    ".......DBbBDDD.....",
    ".......DBbSBDD.....",
    "........DBbSBDD....",
    "........DBSSSBDD...",
    ".........DSSSSDDD..",
    ".........DBSSSSDD..",
    ".........BBSSSSSDD.",
    "........BBSSSASBBD.",
    "........BSSSASAADDD",
    ".......SSSAASBDDDDD",
    ".....DSSSASBBDDDDDD",
    "....DSSSSSBBDDD....",
    "...DSSSBBBDDD......",
    ".DDDBBBBDDD........",
    "DDDBBDDDD..........",
    "..DDDDD............"
  ] };
  const fish = { x: -1, y: -9, rows: [
    "........aa........................................",
    "........aaaa......................................",
    "........abbaaa....................................",
    ".......aaSbbbaa...................................",
    ".......aaSbbbba...................................",
    ".......aabSbbbaa..................................",
    ".......abbSbbbba..................................",
    ".aaaaaaaaaaaaaaaaa................................",
    ".aabbbbbbAAAAAAAAaaaa.............................",
    "aAAabZZZZZbbbbbbbAAAAaa...........................",
    "aaAAAaZzzZZZZZZZbbbbbAAaa.........................",
    ".aaAAAAAZzzzZZZZZZZbbbbbbaa.......................",
    "..aaAACCCAZZzzzzZZZZZZbbbbbaa.....................",
    "....aAACWWWCCZZZzzzZZZZZZbbbbaa...................",
    ".....aAACWWWWWWWZZZzzzzZZZZbbbaaa.................",
    ".....BaBACCWWWWWWWWZZZZzzzZZZbbaaa................",
    ".....BSaBACCWWWWWWWWWWZZZZzzZZZbbaa...............",
    ".....BBBaBACCCWWWWWWWWWWZZZZzzZZZbaaa.............",
    "..........BACCCCWWWWWWWWWWZZZZzaZZZaaa............",
    "...........BAACCCCWBBBWWWWWWZZaZZaAKKKAa..........",
    "............aBACCBBSAASBBBWWWWaZaAKKWWKAa.........",
    "..............BACCBBBSAAASSSBaWWaAKKWWKAaa........",
    "...............BBACCBBBSSAASBaWWaAKKKKKAaaa.......",
    ".................BAACCBBBBSSBBaWaAKBBBKAaaaa......",
    "..................BBAACCBBBBBBaWaAAKKKAAaZaaa.....",
    "...................SBBAACCCCCCaCWaAAAAAaAAaaaa....",
    "...................SSBBBAAACCCCaCCCaaaCCCAAaaaa...",
    "..................BSBB.BBBAAACCCaCCCCCCKJCAAAaaa..",
    "..................BB.....BBBAAAAACCCCJJJKKJJAAaa..",
    "............................BBAAAAAJJGGGGGKKKJJJa.",
    "...............................BBBBBJJJGGGGGGKKKKJ",
    ".....................................BJJJJJGGGGGGG",
    ".........................................JJJJJJJJ."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 37, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const a=t*Math.PI/16,drift=Math.round(1.6*Math.sin(a));
    turn(tail,2,0,Math.sin(a+.7)*.19*180/Math.PI,0,drift,true);
    for(const edge of [true,false]){
      each(fish,(x,y,c)=>{
        const u=Math.min(28,x);
        const v=y+Math.round((1.6-u/30)*Math.sin(a-u/10));
        if(edge)disc("K",x,v,1);
        else dot(x,v,c);
      });
    }
    return canvas;
  };
})();
return saury_iso;
},
function(){
const gardeneel_iso = (() => {
  // チンアナゴ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", B: "#594557", S: "#998997",
    C: "#efdebd", W: "#fffef6", P: "#ff7f7d", G: "#ffb735",
    q: "#26192c", F: "#fff7da"
  };
  const eel = { x: -22, y: -30, rows: [
    ".............................WWWWWWW............",
    "..........................WWWWWWWWWWWWW.........",
    ".......................CFWWWWWWWWWWWWWWWW.......",
    ".....................CFFWWWWWWWWWWGGGGWWWW......",
    "...................CFFFWWWWWWWWWGqqqqqGWWWW.....",
    ".................SCFFFWWWWWWWWWGqqqqqqqGWWWW....",
    "................CFFFFCWWBBWWWWWGqqqWWWqGWWWW....",
    "..............CCFFFFFFWWBBWWWWWqqqqWWWqqGWWWW...",
    ".............CFFFFFFCFWWWWWWWWGqqqqWWWqqGWWWW...",
    "...........SFFFFFFFFCFWWWWWWWWGqqFqqqqqqWWWBWW..",
    "..........SCFFFFFFFFCFWWWWWWWWWGqqqqqqqGWWWBWWW.",
    "..........CFFFFFqqqqqqWWWWWWWWWGqqqqqqqGWWWBWWW.",
    ".........SCFFFFqqqqqqqqWWWWWWWWWGqqqqqGWWWWWWWWC",
    ".........CCFFFqqqqqqqqqWWWWWWWWWWGGGGWWWWWWWWWWC",
    "........SCFFFFqqqqqqqqqFWWWWWWWWWWWWWWWWWWWWWWDC",
    "........CCFFFFqqqqqqqqqFFWWWWWWPPPWWWWWDWWWWWDC.",
    ".......SCFFFFFqqqqqqqqqCFFWWWWPPPPPWWWWWDDDDDCC.",
    ".......CCFFFFFqqqqqqqqqCCBBFWWWPPPWWWWWWWFF.....",
    "......SCFFFFFFqqqqqqqqCCCBBFFFFWWWWWWWFFFF......",
    "......SCCFFFFFFqqqqqqCSSSCCCFFFFFFFFFFFFC.......",
    "......SCCFFFFFFFFFFFCSSB..CCCCCCFFFFFCCC........",
    "......BSCFFFFFFFFFFCCS.......CCCCCCCCC..........",
    "......BSCFFFFFFFFFFCS...........................",
    "......BSCFBBFFFFFFFFC...........................",
    "......BSCFBBFFBBFFFFC...........................",
    "......BSCFFFFFBBFFFFF...........................",
    ".......SCFFFFFFFWWWWFF..........................",
    ".......SCCFBBFFWWWWWWFF.........................",
    ".......SCCFBBFFFWWWWWWFFF.......................",
    ".......BSCCFFFFFqqqqqWWWWFFF....................",
    ".......BSSCCFFFqqqqqqqqWWWWFFF..................",
    "........BSSCCFFqqqqqqqqqWWWWWFF.................",
    ".........BSSCCFqqqqqqqqqWWWWWWWF................",
    "..........BSSCCqqqqqqqqqWWWWWWWFF...............",
    "...........BBSCqqqqqqqqqFWWBBWWWFF..............",
    "............BBSqqqqqqqqqFFFBBWWWWFF.............",
    ".............BBSqqqqqqqqFFFFFWWWWWFF............",
    "..............BBSSqqqqqFFFFFFFWWWWFF............",
    "................BBBSSCCCCFFFFFFWBBFFC...........",
    "..................BBBSSSCCBBFFFFBBFFC...........",
    ".....................BBSSCBBFFFFWWFFF...........",
    ".......................BBSCCFFFFWWFFF...........",
    "............CFFFFFF....CFFSCFFFFFWFFF...........",
    "........FFFFFFWWWFFFFFFFFFFDDDDFFFFFF...........",
    ".....CFFFFFWWWWWWWWBBWFWWWDDDDDDFFFFF...........",
    "....CFFWWWWWWWWWWWWBBWWWWDDDDDDDFFFFC...........",
    "...CFFFWWWFBBFFFFFFWWWWFFDDDDDDDFFCC............",
    "..CFFBBFFFFBBFFFFFFFFFFFFDDDDDDDFCSS............",
    ".CFFFBBFFFFFFFFFFFFFFFFFFDDDDDDCCSB.............",
    "BFFFFFFFCCCCCCCCCCCCCFFFFFDDDDCCS...............",
    "SFFFFFFCSSSSSBBBSSSSCCCCCCCSSSSS................",
    "SFFFFCCS..........BBBBSSBBBBBB..................",
    "CFFFFC..........................................",
    "CFBBF...........................................",
    "SCBBWF..........................................",
    ".SFFWF..........................................",
    ".BCFWWF.........................................",
    "..SFFWWF........................................",
    "...CFFFWW.......................................",
    "....BSCFFWF.....................................",
    ".......BSFF....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 39, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a=t*Math.PI/32;
    const shift=y=>Math.round((26-y)*.072*Math.sin(a-(26-y)/13));
    const adjacent=(row,col)=>row&&row[col]!==undefined&&row[col]!==".";
    for(const edge of [true,false]){
      each(eel,(x,y,c,i,j)=>{
        const u=x+shift(y);
        if(!adjacent(eel.rows[j],i-1)||!adjacent(eel.rows[j],i+1)){
          if(!adjacent(eel.rows[j-1],i+shift(y)-shift(y-1))&&!adjacent(eel.rows[j+1],i+shift(y)-shift(y+1)))return;
        }
        if(edge)disc("K",u,y,1);
        else dot(u,y,c);
      });
    }
    return canvas;
  };
})();
return gardeneel_iso;
},
function(){
const clione_iso = (() => {
  // クリオネ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242148", S: "#4876b4", A: "#5eace2", W: "#fffefa",
    R: "#f33743", P: "#ff626d", Y: "#fff18b", s: "#ff9740",
    p: "#ffa19c", o: "#ee5e33", d: "#78d3ff", z: "#85efed",
    n: "#b6f2ff", r: "#da3e71"
  };
  const angel = { x: -14, y: -29, rows: [
    ".........................KKK....",
    ".......................KKSSSK...",
    "...KKKK...............KSSdddSK..",
    "..KAAAAK........KKKKK.KSdWddSK..",
    "..KAnAAAKK..KKKKdddddKSddWpdSK..",
    ".KAnWWWAASKKddnnnnnnnnnnWdpdSK..",
    ".KAWnpnnASddnnnnnnnnnnnnnnddSK..",
    "KAnnppppnAdnnnnWWWWnnnnnnnndSK..",
    "KAnnppppnnAnnWWWWWWWnnnnnnnndK..",
    "KAAnpppppnWWWnWWWWpppppnnnnnnK..",
    ".KAnnppppWWWWWpppppppppppnnnndK.",
    ".KAnnppWWWWWWWpppppppppsspnnndK.",
    ".KAnnnnWWWWWWpppppppppsssspnnndK",
    ".KAAnnWWWWWWWppppppppssssspnnndK",
    ".KAAnnWWWWWWpppppppssssssspWnndK",
    ".KAAnWWWWWWWPspssssssssssspWWndK",
    ".KAAAWWWWWpPPsssssssssssssWWWndK",
    ".KAAAdWWWpPPrrsssssssssssPWWndAK",
    ".KAAAdddnnPPrrrrrsssssrrrPpWndAK",
    ".KAAAAddnnpPrRRRRrrrrrrrrPpndAK.",
    ".KSAAAdddrrrRsssRRRrrrrrrpndAAK.",
    ".KSAAAAddrrRsssssRRRrrrrrndAAK..",
    ".KSSAAAAArRYYsssssRRrrrrnAAAK...",
    ".KSSSWWArrYYYsssssoRRrrAAAAK....",
    ".KSSAWWArRYYYsssssoRRrAAAAK.....",
    ".KSSdWWArsYYYsssssooRrrAnK......",
    ".KSSdWWnRsYYssssssooRrrnnSK.....",
    ".KSAdWWWRsssssssssooRrrnnAK.....",
    ".KSAdWWWRsssssssssooornnndSK....",
    "KSSAnWWWRsssssssssooornnndAK....",
    "KSAdnWWWRssssssssoooorznndASK...",
    "KSAdnWWWRssssssssoooRrznnAASK...",
    "KSAdnnWWRsssssssooooRznnnASSK...",
    "KSSdnnWWRRsssssoooooRznnnASK....",
    "KSSdnnWWRRosssoooooRRznndASK....",
    "KSSAnnWWRRoooooooooRrznnAASK....",
    ".KSSnnnnRRooooooooRRznnnASK.....",
    ".KSSnnnWRRRooooooRRnznnnASK.....",
    "..KSnnnnWRRooooooRRnnnnASSK.....",
    "..KSAnnnWRRRooooRRnnnnnASK......",
    "...KSnnnnrRRoooRRnnnnnASSK......",
    "...KSnnnnnrrRoRRnnnnnnASK.......",
    "....KdnnnnnrrrrrnnnnnASSK.......",
    "....KSnnnnnnrrrnnnnnAASK........",
    ".....KdnnnnnnrnnnnnAASSK........",
    ".....KAdnznnnnnnnndAASK.........",
    ".....KSddznnnnnnndAASSK.........",
    ".....KSddznnnnnddAAASK..........",
    ".....KSAddznnnddAAASSK..........",
    "......KAddznnnddAASSK...........",
    "......KSddzznddAASSK............",
    "......KSAddnddAAASK.............",
    "......KSAddddAAASK..............",
    "......KSSddddAASSK..............",
    "......KSSAddAASSK...............",
    ".......KSAdAASSK................",
    ".......KSAAAASK.................",
    "........KSAASK..................",
    "........KSAKK...................",
    ".........KK....................."
  ] };
  const right = { x: 6, y: -20, rows: [
    "...................SSS....",
    "..................AAdAAA..",
    ".................AAdddAAA.",
    "...............AAAddnddAA.",
    "..............AAAddnnddAA.",
    ".............AAAddnWWddAAA",
    "............AAAddnWnnddAAA",
    "...........AAAAddnWndddAAA",
    "...........AAAddnWnndddAA.",
    "..........AAAddnWnnndddAA.",
    ".........AAdddnnWnnddddAA.",
    "........SdddnnnWnnndddAAA.",
    "......ddddnnnnnnnnddddAA..",
    "....dddnnnnnnnnnnnzddAAA..",
    "..dddnnnnnnnnnnnnzdddAAA..",
    "SSdnnnnnnnnnnnnnnzddAAA...",
    "SSdnnnnnnnnnnnnnzdddAAA...",
    ".SSdnnnnnnnnnnndzddAAA....",
    ".SSdnnnnnnnnnndzdddAAA....",
    ".SSdnnnnnnnnddzdddAAA.....",
    ".SSdnnnnnnndzzdddAAA......",
    "..SddnnnnddzddddAAAA......",
    "..SddnndddddddAAAAA.......",
    "..SSdddddddddAAAAA........",
    "..SSdddddddAAAAAA.........",
    "...SdddAAAAAAAAA..........",
    "...SSSAAAAAAAA............",
    "...SSSSAAAAAA............."
  ] };
  const left = { x: -31, y: -11, rows: [
    "......SS...................",
    ".....SSSSSS................",
    "...SSSAAdASS...............",
    "..SSSAddddASS..............",
    "..SAdddnddddASS............",
    ".SAAddnWWndddASS...........",
    ".SAddnWWWnnnddASS..........",
    ".SAdnWWWWnnnnnddASS........",
    "SSAdnWWWnnnnnnnnddASS......",
    "SSddWWWWnnnnnnnnnnnddASS...",
    "SAddWWWnnnnnnnnnnnnnndddSS.",
    "SAddWWnnnnnnnnnnnnnnnnnndd.",
    "SAdddnnnWnnnnnnnnnnnnnnnnn.",
    ".AAdddnnnWnnnnnnnnnnnnnnnn.",
    ".AAdddnnnnWnnnnnnnnnnnnnnn.",
    ".SAddddnnnnWnnnnnnnnnnnnnnS",
    ".SSddddnnnnnnnnnnnnnnnnnnnS",
    "..SSddddnnnnnnnnnnnnnnnnndS",
    "...SAddddznnnnnnnnnnnnnnndS",
    "...SSAAdddzznnnnnnnnnnnnndS",
    "....SSAAddddzzzznnnnnnnnnSS",
    ".....SSAAAddddddzzzdddddSS.",
    "......SSSAAAAdddddddddAAS..",
    "........SSSAAAAAAAAAAAAS...",
    ".........SSSSAAAAAAAAAS....",
    "...........SSSSSSAAAS......",
    "..............SSSSS........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 44;
    const a=t*Math.PI/22;
    const lift=Math.round(1.7*Math.cos(a*2-.4));
    const flap=.41*Math.sin(a*2);
    const change=x=>Math.round((Math.abs(x)-6)*flap);
    for(const fin of [right,left]){
      for(const edge of [true,false]){
        each(fin,(x,y,c,i,j)=>{
          const outside=(u,v)=>(fin.rows[v]?.[u]||".")===".";
          const value=change(x),v=y+lift-value;
          if((outside(i,j+1)||outside(i,j-1))&&outside(i-1,j-value+change(x-1))&&outside(i+1,j-value+change(x+1)))return;
          if(edge)disc("K",x,v,1);
          else dot(x,v,c);
        });
      }
    }
    bend(angel,(_,y)=>Math.max(0,y)*.07*Math.sin(a*2-y/12),lift);
    return canvas;
  };
})();
return clione_iso;
},
function(){
const centipede_iso = (() => {
  // ムカデ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#27142a", D: "#292039", B: "#3e3654", S: "#5b5381",
    A: "#8385ba", W: "#fffefa", R: "#f33743", P: "#ff7f7d",
    O: "#ed6918", H: "#91242a", s: "#d1cefe", T: "#ff9f3d",
    J: "#c33d22"
  };
  const shell = { x: -6, y: -7, rows: [
    ".......K.....",
    "...KKKKBKK...",
    "..KSSSSSSBK..",
    ".KSAssASSBBK.",
    ".KAsAAASSSBK.",
    "KSAAAASSSSBBK",
    "KSSSSSSSSBBBK",
    "KSSSSSSSSBBBK",
    "KSSSSSSSBBBBK",
    "KBSBSSBBSBDDK",
    "KDSSBBSSBDBK.",
    "KDBDDBBBDBDK.",
    ".KDBBDDDBDK..",
    "..KDDBDDDK...",
    "...KDDDKK....",
    "....KKK......"
  ] };
  const face = { x: -9, y: -9, rows: [
    ".....KKKKKKKK.......",
    "...KKRRRRRRRRK......",
    "..KOPPPPPPPRRRK.....",
    ".KORTTTPPPPPPRRK....",
    "KOOTRRPPPPPPPRRRK...",
    "KOORRRRRRRRKKKRRJK..",
    "KOORRRRRRRKKWWKRJK..",
    "KOOTRRRRRRKKWWKRJHK.",
    "KOOTRRRRRRKKKKKRJJK.",
    "KHOTRRRRRRKBBBKRJJK.",
    "KHJOTRRRRRJKKKJOJHK.",
    "KHJJOTRRRRJJJJJHHHK.",
    ".KHJOOOOOOJJJJJHTHHK",
    ".KHHJJOOOOHHHJJHHTHK",
    "..KHHJJJJJHOHHJJHHHK",
    "...KHHJJJJJHOHHKKHHK",
    "....KHHHHHHHOHHHHHK.",
    ".....KKKHHHHHOOHKK..",
    "........KKKKKHHK....",
    ".............KK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 43, 1, 1);
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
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
    const t = frame % 36;
    const a=t*Math.PI/18;
    const joints=[];
    for(let i=0;i<8;i++){
      const x=11-i*5;
      const y=Math.round(x*.36+3.6*Math.sin(i*.86-1)+Math.sin(i*.58+a));
      joints.push({x,y});
    }
    for(const [width,color] of [[3,"K"],[1,"O"]]){
      joints.forEach(({x,y},i)=>{
        for(const side of [-1,1]){
          const wave=Math.sin(a*2-i*.63+side);
          const u=x-side*2;
          const v=y+side*(11+Math.round(1.8*wave));
          const end=i===7?x-6:u-(wave>.7?3:2);
          stroke(x-side,y+side*3,u,v,width,color);
          stroke(u,v,end,v+(i===7?side*4:2*side),width,color);
          if(width===1)line("T",u,v,u,v-side);
        }
      });
    }
    const y=joints[0].y+3;
    for(const s of [-1,1]){
      const tip=28-Math.round(2*Math.cos(a+s));
      const v=y+1+Math.round(13*s+Math.sin(a+s)*2);
      for(const [w,c] of [[3,"K"],[1,"O"]]){
        stroke(19,y-1,24,v,w,c);
        stroke(24,v,tip,v+s*2,w,c);
      }
    }
    for(const pt of joints.slice().reverse())paint(shell,pt.x,pt.y);
    paint(face,17,y);
    return canvas;
  };
})();
return centipede_iso;
},
function(){
const waterskater_iso = (() => {
  // アメンボ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#3a242b", B: "#56547b", A: "#b7c7e0",
    W: "#fffef6", G: "#ffb735", Y: "#ffe673", H: "#6c3629",
    T: "#cb8444", I: "#ffca7d", J: "#aa5225"
  };
  const body = { x: -23, y: -13, rows: [
    ".....KKKKK.......................................",
    "...KKDDDDDKKKKK..................................",
    ".KKDDDHHHHHDDDDKK................................",
    "KDHHJIIIIIIJHHDDDKKK.............................",
    ".KDHHHJJJJJIIIJHDDDDKKK..........................",
    "..KDDHHHHJJJJJIIIHHDDDDKKKKKK....................",
    "..KDDDHHHHHJJJJJJIIJJJJJHHHHHKKK.................",
    "...KDDDHHHHHHHJJJJJJJJJJJJJJHHHHK................",
    "....KDDDDHHHHHHHHJTTTIITJJJJJJHHHKK..............",
    ".....KDDDDHHHHHHHHDHJJJIIITJJJJJHHHK.....KKK.....",
    "......KKDDDDHHHHHDDHHDDJJJJTTTJJJJHHKKKKKKKKK....",
    "........KKDDDDHHHDDHHHHDDJJJJJTTJJJHTTTJKBBBKK...",
    "..........KKDDDDHHDHHHHHHDDDGGJJJJJTTTTKAAWBKKK..",
    "............KKDDDDDDHHHHHHHJDDGGJJJTTYKBAWWWKKKK.",
    "..............KKDDDDDHHHHHHHHHDDGGJTTTKBBBWBKKKK.",
    "................KKDDDDHHHHHHHHHHDDDJTTKKBBKKKKKK.",
    "..................KKDDDJJHHHHHHHHHDJJJTKKKKKKKJJK",
    "....................KKDDDJJJJHHHHHDDJKKKKKKKKGJJK",
    "......................KDDDDDHJJHHHDDKAAABKKKJJJJK",
    ".......................KKKDDDDDDDDDKAAAWBBKKJJJK.",
    "..........................KKKKDDKKDKAAWWWKKKJJDK.",
    "..............................KK..KKBBBWBKKKJDDK.",
    "..................................KKBBBBKKKKDDK..",
    "..................................KKKKKKKKKKDK...",
    "...................................KKKKKKKKKK....",
    "....................................KKKKKKK......",
    ".....................................KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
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
    const t = frame % 36;
    const a=t*Math.PI/18,push=pulse(t,5,15,17,32);
    const advance=Math.round(4*push);
    const dx=advance-2,dy=Math.round(dx/2);
    for(const [w,c] of [[4,"K"],[2,"H"],[1,"T"]]){
      for(const side of [1,-1]){
        const knee=6-Math.round(14*push);
        const end=-4-Math.round(17*push);
        const v=side*(24-Math.round(4*push));
        function leg(x,y,u,v,width=w){
          const px=(x,y)=>dx+Math.round(x-y*.25);
          const py=(x,y)=>dy+Math.round(y+x*.43);
          stroke(px(x,y),py(x,y),px(u,v),py(u,v),width,c);
        }
        leg(0,0,-12,10*side);
        leg(-12,10*side,-24,14*side);
        leg(6,0,knee,14*side);
        leg(knee,14*side,end,v);
        leg(11,0,14,11*side);
        leg(14,11*side,18,18*side);
        leg(18,0,28,side*(8+Math.round(Math.sin(a)*2)),Math.max(1,w-1));
      }
    }
    paint(body,dx,dy);
    return canvas;
  };
})();
return waterskater_iso;
}
]);
