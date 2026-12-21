window.pixelBatch("1551-iso",[
function(){
const banjo_iso = (() => {
  // バンジョー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", O: "#cd702f",
    H: "#7e3823", y: "#a07253", T: "#ec9345", F: "#fff1c0",
    I: "#ffd588", J: "#ab4e27"
  };
  const body = { x: -30, y: -33, rows: [
    "..............................................KKKKK..............",
    ".............................................KDDDDDK.............",
    "............................................KDDDDDDDKK...........",
    "...........................................KDDWCCCWDDDKKK........",
    ".........................................KKKDDCCCCCDJJDDDK.......",
    "........................................KDDDDDCCCCCDTTTJJDK......",
    ".......................................KDDDDDDCCCASDSHHHJJDK.....",
    "......................................KDDWCCCDAAASBDSSHHHJJDK....",
    "......................................KDDCCCCDAAASBDOOOHHHJJDK...",
    "......................................KDDCCCCCDDDDDSOIOHHHHJJDK..",
    "......................................KDDCCCASDSTHHHOOOHHHHHJDK..",
    "......................................KDDAAASBDSSHHHHOOOHHHJHDK..",
    "......................................KDDAAASBDOOOHHHOIOSHJJHDK..",
    "......................................KDHDDDDDSOIOHHHOOOSDDDDDDK.",
    "................................KKKKK.KDHHHHHIJOOOHHHHSSDWCCCWDDK",
    "...............................KDDDDDK.KDHHHHOIJJJHHHHHSDCCCCCDDK",
    "..............................KDDDDDDDK.KDDOOBDIJOOOHHJJDCCCCCDDK",
    ".............................KDDWCCCWDDKKDODDDBDIOIOSJJJDCCCASDDK",
    ".............................KDDCCCCCDDKDODDDDDBBOOOSDDDDDAASBDDK",
    ".............................KDDCCCCCDDDODBDDDDDDBSSDWCCCWDASBDDK",
    ".............................KDDCCCASDSODDDBDDDDDOBSDCCCCCDDDDHDK",
    ".............................KDDAAASBDSSDDDDBBDDOHHHDCCCCCDHHHHDK",
    ".............................KDDAAASBDOOODDDDDBOHHHHDCCCASDHHHDK.",
    ".............................KDHDDDDDSOIODDDDDOBHHHHDAAASBDDDDK..",
    ".............................KDHHHODDDOOOBDDDOHHHHHDDAAASBDDKK...",
    "..............................KDHODDDDDDDDBDOHHHHHDDHDDDDDHDK....",
    "....................K.........KDODBDDDDDDDDBHHHHHDKDHHHHHHHDK....",
    "...................KCK......KKDODDDBDDDDDDOHHHHHDK.KDHHHHHDK.....",
    "...........K.....KKCWAKK...KDDODDDDDBBDDOHHHHHHDK...KDDDDDK......",
    "..........KCKKKKKWCASBCWKKKDODBDDDDDDDBOHHHHHHDK.....KKKKK.......",
    ".........KCWACCCCCCBBBCCCCDODDDBDDDDDDOBHHHHHDK..................",
    "........KKASBCCHHHHHHHHHHDODDDDDBBDDDOHHHHHHDK...................",
    ".......KCCBBBHTTFWWWWWFFDODDDDDDDDBDOHHHHHDDK....................",
    "....K.KCCCHHTWWWWWWWWWWWDHODDDDDDDDBHHHHHDKK.....................",
    "...KCKCCHHTWWWWWWWWWWWWWDHHODDDDDDOHHHHHDK.......................",
    "..KCWACHTWWWWWWWWWWWWWWWWDHHOODDDOHHHHHDK........................",
    "..KASBHTWWWWWWWWWWWWWWWWWWDHHHODOHHHHHDK.........................",
    "..KBBBHWWWWWWWWWWWWWWWWWWWWDHHHOHHHHHDK..........................",
    "..KCCHWWWWWWWWWWWWWWWWWWWWWWDHHHHHHHDCK..........................",
    ".KCCHTWWWWWWWWWWWWWWWWWWWWWWWDHHHHHDHCCK.........................",
    ".KCCHTWWWWWWWWWWWWWWWWWWWWWWWWDHHHDTHCCK.........................",
    "KCWAHTWWWWWWWWWWWWWWWWWWWWWWWWWDHDFTHCWAK........................",
    "KASBHTWWWWWWWWWWWWWWWWWWWWWWWWWWDFFTHASBK........................",
    "KBBBHTWWWWWWWWWWWWWWWWWWWWWWWWWWWFFTHBBBK........................",
    "KCSBHTWWWWWWWWWWWWWWWWWWWWWWWWWWWFFTHCSBK........................",
    "KCSBHTFWDWWWWWWWWWWWWWWWWWWWWWWWFFFTHCSBK........................",
    "KCSBCHHHJDWWWWWWWWWWWWWWWWWWWWWFFFTHCCSBK........................",
    "KCSBWHJTJJDWWWWWWWWWWWWWWWWWWWFFFFHCWASBK........................",
    "KBDDSBHJTJJDDWWWWWWWWWWWWWWWFFFFFTHASBDDK........................",
    ".KSBBBHHHTTJJDWWWWWWWWWWWWFFFFFFTHCBBBDK.........................",
    ".KSCSBCHHHJTJJDFFWWWWWFFFFFFFFTHHCCCSBDK.........................",
    ".KSCSBBHHHHJTJJDFFFFFFFFFFFFTCHCCCBCSBDK.........................",
    ".KBCSBABHHHHHJHTFFFFFFFFFTTHCWACCBBCSBDK.........................",
    ".KBCSBAABBHHHHHHHHHHCHHHHHCCASBBBBBCSBDK.........................",
    "..KBDDAAAABBHHCCCCCCWACCCCCCBBBSBBBBDDK..........................",
    "..KBBAAAAACSBBBBBBCASBCBBBBBCSBSBBBDDDK..........................",
    "...KBBAAAACSBAAABBBBBBBBBAASCSBSBBBDDK...........................",
    "....KBSAAACSBAAAAAACSBAAAAASCSBSBBDDK............................",
    ".....KSSAACSBAAAAAACSBAAAAASCSBSBDDK.............................",
    "......KSSSBDDAAAAAACSBAAAAASBDDDDDK..............................",
    ".......KSSSSSAAAAAACSBAAAAASBBDDDK...............................",
    "........KKSSSSSSSAABDDAASBBBBBDKK................................",
    "..........KKKSSSSSSSSSSSSBBBKKK..................................",
    ".............KKKKSSSSSSSKKKK.....................................",
    ".................KKKKKKK........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 41, 1, 1);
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
    const t = frame % 48;
    paint(body);
    for(let i=0;i<3;i++){
      const slide=t-4*i-2;
      const strum=slide>=0&&slide<15?Math.round((1-slide/15)*1.6*Math.sin(slide*2)):0;
      const u=-11+i+strum,v=7+i+strum;
      line(i%2?"B":"y",-20+i,14+i,u,v);
      line(i%2?"T":"I",u,v,17+i,-18+i);
    }
    const bounce=t>=4&&t<25&&t%4<2?1:0;
    stroke(-19,9+bounce,-11,16+bounce,2,"H");
    stroke(-19,9+bounce,-11,16+bounce,1,"T");
    return canvas;
  };
})();
return banjo_iso;
},
function(){
const frenchhorn_iso = (() => {
  // ホルン　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#8893b6", C: "#daeaff",
    W: "#fffefb", G: "#ffb51d", Y: "#ffe469", O: "#e27b14",
    H: "#883b20", F: "#fffdd2", I: "#ffe1ab", J: "#b45214",
    j: "#602323"
  };
  const pipes = { x: -32, y: -30, rows: [
    "..................................KKKKKKKKKK.....................",
    ".................................KjjjjjjjjjjKK...................",
    "................................KjYYYYYYYYYYjjKK.................",
    "...............................KjYYYYFFFFFYYIYjjKK...............",
    "...............................KjYYOFOOOGGGGYIIYjjK..............",
    "..............................KjJYYOFOOOOOGGGGYIIYjK.............",
    "..............................KjYYOFOGGGOOOOGGGGYIIjK............",
    ".............................KjJYYFOJJJJGGGGOOGGGYYIjK...........",
    "....KK.......................KjJGYFJJJJJJJJJGGOGGGGYIjKK.........",
    "...KjjK......................KjJGYFJJJJJJJJJJJGGOGGGYIjjK........",
    "..KjJJjK.....................KjJGYFJJJJjjJJJJJJJGOGGGYIYjK.......",
    ".KjGGJJjK....................KjJJYYJJJjjjjjJJJJJJOOGGGYYjK.......",
    ".KjFFGJJjK....................KjJGYYJJjjjjjjjJJJJJOOGGGYYjK......",
    "KjGFFGGJJjK...................KjJGYYJJjjjjjjjjjJJJJOOGGGYYjK.....",
    ".KjFFFGJJjKKKKKKKKKKKKKKKKK...KjJJGYYJjjjjjjjjjjJJJJOOGGGYYjK....",
    ".KjGFFGGJJjjjjjjjjjjjjjjjjjKKKKKjJGGYYJjjjjjjjjjjJJJOOGGGYYjK....",
    ".KjGFFGGIIIGGGGGGGGGGGGGGOOjjjjKjJJGYYJJjjjjjjjjjjJJJOOGGGYYjK...",
    ".KjGGGGGJJGIIIIIIIIIIIIIGGGGGOOjjFJJGYYJjjjjjjjjjjjJJJOOGGGYYjK..",
    "..KjGGGGJJGGGGGGGGGGGGGGGGGGGGGGjFYJGGYYJjjjjjjjjjjJJJOOGGGYYjK..",
    "..KjGGGGGJHHHHHHHHHHHHHHHGGGGGGjYFYJJGGYYJjjjjjjjjjjJJJOOGGGYYjK.",
    "...KjGGGJJHHHHHHHHHHHHHHHHHHHGGjYFYYJJGYYYJjjjjjjjjjjJJOOGGGYYjK.",
    "....KjGGJJjjjjjjjjjjjjjjjHHHHHHjFYYYYJJGGYYJjjjjjjjjjJJOOOGGYYjK.",
    ".....KjJJjjjYYYYYYYYYYYYYjjjjHjYFYYYYGJJGGYYJJjjjjjjjJJOOOGGGYGjK",
    "......KjjjOYGGGGGGGGGGGGGGYYOjjFYYYYYGGJJGGYYYJJjjjjjJJOOOGGGYYjK",
    ".......KjYYGGGGGGGGGGGGGGGGGYjYFYYYYGGGGJJGGYYYOJFjjJJJOOOGGGYYjK",
    "......KjYGGGOOOOOOOOOOOOOOGGGjFYYYYGGGGGGJJGGYYYYOFFOOOOOOGGYYGjK",
    ".....KjGYGGOOHHHHHHHHHHHHHHOjYIIYYYGGGGJJJJJJGGYYYYOFFOOOGGGYYGjK",
    ".....KjGYGOOHHjjjjjjjjjjjjHHIIOOYYGGGGGOOOOOJJGGGYYYYYFFFFFYYYjK.",
    ".....KjGYGOOHjFFFjjGYYFFFIIIOOOOOGGGOOOOOOOOOJJJGGGYYYYYYYYYYGjK.",
    ".....KjGYGOOjFFFjGYFFFFIIOOOOOOOOGGOOOOOOOOOOOOJJJGGGGGYYYGGGjK..",
    ".....KjGYGOOjFFjGYFFFIIOOOOOOOOOOOGOOOOOOOOOOOOOOJJJJGGGGGGJjK...",
    ".....KjGYGOOjjjGFFIIIOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHJJJJJJjjK....",
    ".....KjGGYYOOOjjIIOOOOOOOOOOOOOOOOOOOOOOOOHHHHHjjjjjjjjjjjKK.....",
    ".....KjHGGGYYOIIOOOOOOOOOOOOOOOOOOOOOOOHHHHjjjjGGOjKKKKKKK.......",
    "....KjjHHGGGGYOOOOOOOOOOOOOOOOOOGGOOOOHHjjjOjGGGGOJjK............",
    "....KjGjHHOGGGOOOOOOOOOOOOOOOOGGOHHHOHHjOOjGJjGGGGOjK............",
    "....KjGFjHHHOGHOOOOOOOOOOOOOGGOHHHHHHHjGOOjGOjOGGGOjK............",
    "...KjGYFFjjHHHHOOOOOOOOOOOGGOHHHHHHHHjYGOOjGOjJGGGOJjK...........",
    "...KjGYFFYOjjHHOOOOOOOOGGGOHHHHHOHHHjGYGOOjGOjJGGGGJjK...........",
    "...KjGYFFGJjGjjOOOOOOGGOHHHHHOOOHHjjOYGGOOjGOjjOGGGJjK...........",
    "...KjGYFFGjjGYFHOOOGGOHHHHHOOOOHHjOYYGGOOHjGJjjOGGGJjK...........",
    "...KjGYFFGjjGYFHOGGOHHHHjHHHHHHHjYYGGGOOHHjOJjjOGGGJjK...........",
    "...KjGYFFGjjOGYHOOHHHHHHGjjHHHHjGGGGGOOHHjGJjjjOGGOJjK...........",
    "...KjGGYFYGjjGGHHHHjKKjHHOGjjHjGGGGOOOHHjGOjjjJGGGOjjK...........",
    "...KjOGYFYGjjJGHHYGGjjKjHHHOOjOOOOOOHHHjGOJjjjOGGGJjjK...........",
    "...KjOGYYFGGjjJGGYYYGOjjjjHHHHHHHHHHHjjGOJjjjJGGGOJjjK...........",
    "....KjOGYYYGjKjJGGGYYGGGOJjjjjjjjjjjjGGOJjjKjOGGGOjjK............",
    "....KjOGGYYYGjKjJOGGGGGGGGGGGGGGGGGGGOJjjjKjOGGGOJjjK............",
    "....KjOOGGYYYGjjjJJOGGGGGGGGGGGGGGGOJJjjjjjOGGGOJJjjK............",
    ".....KjJOGGYYYGOjjjJJJOOOGGGGGOOOJJjjjjjjJOGGGOJjjjK.............",
    "......KjOOGGYYYGGOjjjJJJJJJJJJJjjjjjjjjjOGGGGOJjJjK..............",
    "......KjJOOGGGYYGGGOjjjjJJJJJJJjjjjjjJOGGGGGOJjJjjK..............",
    ".......KjJOOOGGGYYGGGGOJjjjjjjjjjJJOOGGGGGOOJjJjjK...............",
    "........KjJOOOGGGGGGGGGGGGGOOOOOGGGGGGGGGOJjJJjjK................",
    ".........KjJJOJOGGGGGGGGGGGGGGGGGGGGGGOOJJjJjjjK.................",
    "..........KjjJOOJOOOGGGGGGGGGGGGGGGOOOJjjJJjjjK..................",
    "...........KKjJJOOOJJOOOOOOOOOOOOOJJjjJJJjjjKK...................",
    ".............KjjJJJOOOOJJJJJJJJJjjJJJJjjjjjK.....................",
    "..............KKjjjJJJJOOOJJJJJJJJjjjjjjjKK......................",
    "................KKKjjjjJJJJJJJJjjjjjjjKKK........................",
    "...................KKKKjjjjjjjjjjjKKKK...........................",
    ".......................KKKKKKKKKKK..............................."
  ] };
  const keyPart = { x: -3, y: -6, rows: [
    ".KKKKK.",
    "KCWWWCK",
    "KWWWWWK",
    "KWWWWWK",
    "KSSSBBK",
    "KSSSBBK",
    ".KGYGHK",
    ".KGYGHK",
    ".KGYGHK",
    ".KGYGHK",
    "KYYYYYK",
    "KOOOOOK",
    "KOOOOOK",
    ".KGGGHK",
    ".KHHHHK",
    ".KHHHHK",
    "..KKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 54;
    paint(pipes);
    for(let i=0;i<3;i++){
      const push=pulse(t,i*7+3,i*7+8,i*7+13,i*7+18);
      paint(keyPart,-15+6*i,2-3*i+Math.round(3*push));
    }
    if(t>=23&&t<47){
      const a=(t-23)*Math.PI/24;
      shine(-4+Math.round(21*Math.cos(a)),10+Math.round(15*Math.sin(a)),1+(t%4===0?1:0),"F");
    }
    return canvas;
  };
})();
return frenchhorn_iso;
},
function(){
const castanets_iso = (() => {
  // カスタネット　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", W: "#fffefa",
    R: "#fa3a48", E: "#bb1531", M: "#781935", P: "#ff827e",
    H: "#773520", b: "#1a54b2", a: "#1b2b61", c: "#198be8",
    t: "#df2238", p: "#ff5758", h: "#381629", d: "#55cdff",
    n: "#bdffff"
  };
  const lower = { x: -30, y: -14, rows: [
    ".................KKKKKKKKKKKKKKKKK............................",
    ".............KKKKaaaaaaaaaaaaaaaaaKKKKK.......................",
    "...........KKaaaaaaaaaaaaaaaaaaaaaaaaaaKKK....................",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK.................",
    ".......KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK...............",
    "......KaaaaaaaaaaDDDDDDDDDDDDDDDDDaaaaaaaaaaaaaKK.............",
    ".....KaaaaaaaDDDDhhhhhhKKhhhhhhhhhDDDDaaaaaaaaaaaKK...........",
    "...KKaaaaaaDDDhhKKKKKKKKKKKKKKKKKKhhhhDDDDaaaaaaaaaK..........",
    ".KKDaaaaaaDDhhKKKKKKKKKKKKKKKKKKKKKKKKhhhDDDaaaaaaaaKK........",
    "KDDaaaaaDDDhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhhDDaaaaaaaaK.......",
    "KDDaaaaaDDhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhDDaaaaaaaK......",
    "KDDaaaaDDhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhDDaaaaaaK.....",
    "KDaaaaaDDhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDaaaaaaK....",
    "KDaaaaDDDhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDaaaaaaK...",
    "KDaaaaDDDhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDDaaaaaK..",
    "KDaaaaDDDDhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDaaaaaK..",
    "KDdaaaaDDDhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDaaaaaK.",
    "KDdaaaaDDDDhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhDDDaaaaK.",
    "KDdaaaaaDDDDhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhDDaaaaK.",
    "KDcdaaaaaDDDDhhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhDDDaaaaK",
    "KDcdaaaaaDDDDDhhhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhDDDaaaaK",
    "KDccdaaaaaaDDDDhhhhhhhKKKKKKKKKKKKKKKKKKKKKKKKKKKKKhhhDDDaaaaK",
    "KDDcddaaaaaaDDDDDhhhhhhhhKKKKKKKKKKKKKKKKKKKKKKKKhhhhDDDaaaaaK",
    "KDDccddaaaaaaDDDDDDhhhhhhhhhhKKKKKKKKKKKKKKKKKKhhhhhDDDDaaaadK",
    ".KDbccddaaaaaaaDDDDDDDhhhhhhhhhhhhhhhhKKhhhhhhhhhhhDDDDaaaaadK",
    "..KKcccddaaaaaaaaDDDDDDDDhhhhhhhhhhhhhhhhhhhhhhhhDDDDDDaaaaadK",
    "...KbcccdddaaaaaaaaDDDDDDDDDDhhhhhhhhhhhhhhhhhDDDDDDDaaaaaadcK",
    "....KbcccdddaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaaddcK",
    "....KbbcccddddaaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDDDaaaaaaaddcbK",
    ".....KbbccccddddaaaaaaaaaaaaaDDDDDDDDDDDDDDDDDaaaaaaaaaaddccK.",
    "......KbbccccdddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddcbK.",
    "......KabbcccccddddddaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaddddcccbK.",
    ".......KabbbcccccdddddddaaaaaaaaaaaaaaaaaaaaaaaaaadddddcccbK..",
    "........KabbbcccccccdddddddddaaaaaaaaaaaaaaaaadddddddcWccbK...",
    ".........KaabbbnnccccccddddddddddddddddddddddddddddcWWccbbK...",
    "..........KKabbbbnnnccccccddddddddddddddddddddddccWWWcbbbK....",
    "............KaabbbbbnnnncccccccccdddddddddccccccWWWcbbbaK.....",
    ".............KaaabbbbbbcnnnncccccccccccccccnnnccccbbbbaK......",
    "..............KKaaabbbbbbbbcnnnnnnnnnnnnnnnccccbbbbbaaK.......",
    "................KKaaaabbbbbbbbbbbbccccccbbbbbbbbbbaaKK........",
    "..................KKKaaaaabbbbbbbbbbbbbbbbbbbbbaaaKK..........",
    ".....................KKaaaaaaaabbbbbbbbbbbaaaaaaKK............",
    ".......................KKKKaaaaaaaaaaaaaaaaaaKKK..............",
    "...........................KKKKKKKKKKKKKKKKKK................."
  ] };
  const loop = { x: -31, y: -30, rows: [
    ".............KKKKKK........",
    "...........KKDDDDDDKK......",
    ".........KKDDBBBBBBDDK.....",
    "........KDDBWWWWWWBBBDK....",
    ".......KDBWWWWWWWWWBBBDK...",
    "......KDBWWWWWWWWWWWBBBDK..",
    ".....KDBWWWWWWWBBWWWWBBDK..",
    "....KDBWWWWWWBBBBBBWWWBBDK.",
    "....KDWWWWWBBBDDDBBBWWBBDK.",
    "...KDWWWWWBBBDKKKDBBWWBBBDK",
    "..KDBWWWWWBBDK...KDBBWBBBDK",
    "..KDWWWWWBBDK....KDBBWBBBDK",
    ".KDBWWWWBBDK.....KDBBWBBBDK",
    ".KDBWWWWBBDK.....KDBBWBBBDK",
    ".KDWWWWBBDK......KDBBWBBBDK",
    "KDBWWWWBBDK...K..KDBBWBBBDK",
    "KDBWWWWBDK..KKHK.KDBWWBBBDK",
    "KDBWWWBBDKKKHHHKKDBBWBBBBDK",
    "KDBWWWBBDKHHHHHKKDBBWBBBDK.",
    "KDBWWWBBDHHHHHHHDBBWWBBBDK.",
    "KDBWWWBBDHHHHHHHDBBWBBBBDK.",
    "KDBWWWBBDHHHHHHDBBWWBBBDK..",
    "KDBWWWBBDHHHHHDBBWWBBBBDK..",
    "KDBWWWWBBDHHHDBBBWBBBBDK...",
    ".KDBWWWBBBDDDBBBWBBBBDK....",
    ".KDBBWWWBBBBBBWWBBBBBDK....",
    ".KHDBBWWWWBBWWWBBBBBDK.....",
    ".KHDBBBWWWWWWBBBBBBDK......",
    ".KHHDBBBBBBBBBBBBBDK.......",
    ".KHHHDBBBBBBBBBBDDK........",
    ".KHHHHDDBBBBBBDDHHK........",
    ".KHHHHHHDDDDDDHHKK.........",
    ".KHHHHHHHHHHHHKK...........",
    ".KHHHHHHHHHHKK.............",
    ".KHHHHHHHHKK...............",
    ".KHHHHHHKK.................",
    ".KHHHHKK...................",
    ".KHHKK.....................",
    "..KK......................."
  ] };
  const gloss = { x: -21, y: -21, rows: [
    ".................PPP.........................",
    ".........PPPPPPPPPPPP........................",
    "......PPPWPPPPPPPPPP.........................",
    "....PWWWWWWPPPPP.............................",
    "..PWWWWWWWPPPPP..............................",
    ".PWWWWWWPPPPP................................",
    "PPPWPPPPPPP..................................",
    ".PPPPPPP.....................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    "............................................P",
    "..........................................PP.",
    "......................................PPPP...",
    "...................................PPP......."
  ] };
  const knot = { x: -25, y: -12, rows: [
    "BWB........",
    "BWB........",
    "BBWB.......",
    "BBWB.......",
    ".BBWB......",
    ".BBWBMMM...",
    "..BBWWBhMM.",
    "..BBBBWBhMM",
    "..MBBBBBhhM",
    "..MMhBBBhMM",
    "...MMhhhMM.",
    ".....MMM..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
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
    const t = frame % 40;
    const snap=pulse(t,5,9,11,15)+pulse(t,18,21,23,29);
    paint(lower);
    paint(loop,0,-3);
    const rise=(1-snap)*.32;
    for(const edge of [true,false])for(let x=-29;x<=29;x++){
      const h=Math.sqrt(1-(x/29.54)**2);
      const center=-1+.13*x-(x+23)*rise;
      const bottom=Math.round(center+17*h);
      const top=Math.round(center-20*h-2);
      for(let y=top;y<=bottom;y++){
        const v=y-center;
        let c="R";
        if(edge){
          disc("K",x,y,1);
          continue;
        }
        if(v>14*h)c="M";
        else if(v>10*h)c="E";
        else if(v>6*h)c="t";
        else if(y-top<2&&x<12)c="p";
        dot(x,y,c);
      }
    }
    each(gloss,(x,y,c)=>dot(x,y+Math.round(1-(x+23)*rise),c));
    paint(knot,0,Math.round(-4*rise));
    return canvas;
  };
})();
return castanets_iso;
},
function(){
const maraca_iso = (() => {
  // マラカス　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", G: "#ffbf55", Y: "#fff393",
    O: "#cd702f", H: "#7e3823", p: "#ff5255", V: "#124135",
    N: "#287843", U: "#43b746", L: "#b1ed58", l: "#cef58a",
    T: "#ec9345", I: "#ffd588", J: "#ab4e27"
  };
  const maraca = { x: -29, y: -27, rows: [
    "....................................KKKKKKKKKK..............",
    ".................................KKKRRRRRRRRRRKK............",
    "...............................KKRRRRRRRRRRRRRRRKK..........",
    "..............................KRRRRpRRRRRRRRRRRRRRKK........",
    "............................KKRpppPPPPPPPPRRRRRRRRRRK.......",
    "...........................KRpppPPWWWPPPPPPRRRRRRRRREK......",
    "..........................KRpPPWWWWWWPPPPPRRPPPRRRRRREK.....",
    ".........................KGpPWWWWWWWPPPPPPRRPPPRRRRRRREK....",
    "........................KYPPWWWWWWPPPPPPPRRRPPPRRRRRRREMK...",
    ".......................KYPPPWWWPPPPPPPPRRRRRRRRRRRRRRREEK...",
    "......................KYYPPPPPPPPPPPPPpRRRRRRRRRRRRRRREEMK..",
    ".....................KNYPPPPPPPPPPPpppRRRRRRRRRRRRRRRREEMK..",
    ".....................KYYYPPPPPPPPpppppRRRRRRRRRRRRRRRREEMMK.",
    "....................KLYYYYGppppppppppRRRRRRRRRRRRRRRRREEMMK.",
    "...................KLLYYYYGpppppppppRRRRRRRRRRRRRRRRREEEMMMK",
    "...................KLLUYYYYGpppppppRRRRRRRRRRRRRRRRRREEEMMMK",
    "..................KLLLUYYYYGpppppRRRRRRRRRRRRRRRRRRRREEEMMMK",
    "..................KLLLUYYYYYGppRRRRRRRRRRRRRRRRRRRRREEEEMMMK",
    "..................KLLLLYYYYYGRRRRRRRRRRRRRRRRRRRRRRREEEMMMMK",
    ".................KLLLLLUYYYYYGRRRRRRRRRRRRRRRRRRRRREEEEMMMMK",
    ".................KLlLLLUYYYYYGRRRRRRRRRRRRRRRRRRRREEEEMMMMMK",
    ".................KLLlLLLUYYYYYORRRRRRRRRRRRRRRRRREEEEMMMMMMK",
    "................KNLLlLLLNYYYYYORRRRRRRRRRRRRRRRREEEEEMMMMMMK",
    "................KNULLLLLLNYYYYYORRRRRRRRRRRRRRREEEEEMMMMMMMK",
    "................KEULLLLLLNYYYYYYORRRRRRRRRRRRREEEEEMMMMMMMK.",
    "...............KOEUULLLLLLNYYYYYORRRRRRRRRRRREEEEEMMMMMMMMK.",
    "...............KOENUUULLLLNYYGGGGORRRRRRRRRREEEEEMMMMMMMMK..",
    "...............KOENUUUUUUUUNGGGGGGORRRRRRRREEEEEMMMMMMMMMK..",
    "...............KOGENUUUUUUUUNGGGGGGORRRRREEEEEEMMMMMMMMMK...",
    "...............KOGENNUUUUUUUNNGGGGGGORREEEEEEMMMMMMMMMMMK...",
    "...............KHOGENNUUUUUUUNGGGGGGOOEEEEEEMMMMMMMMMMMK....",
    "..............KHHOGEENUUUUUUUUNGGGGGGJJEEEMMMMMMMMMMMMK.....",
    ".............KTTIHOGENNUUUUUUUUNGGGGGGOJMMMMMMMMMMMMMK......",
    "...........KKTIIIHOOMENNUUUUUUUUVGGGOOOOJMMMMMMMMMMMK.......",
    "..........KHTIIIIIHOOMMVVUUUUUUUNVOOOOOOOHHMMMMMMMMK........",
    ".........KTTIIIIIIHHOOMMVNNNNNNNNNVOOOOJJJJHHMMMMMK.........",
    ".......KKTIIIIIITTOHOHOMMVNNNNNNNNNVVJJJJJJJJHHHKK..........",
    "......KHTIIIIIITOOOOHOHHMMVVNNNNVVVVVVJJJJJJJJKK............",
    ".....KTTIIIIIITOOOOOJHHGHMMVVVVVVVVVVVVVVJJJKK..............",
    "....KTIIIIIITTOOOOJJJHHHOGHMVVVVVVVVVVVVVKKK................",
    "..KKTIIIIIITOOOOOJJJHHHHHHHHHKKKKVKKKKKKK...................",
    ".KJJJJJIIITOOOOOJJHHHHHKKKHKK....K..........................",
    ".KTTTIIJTTOOOOJJJHHHHHK...K.................................",
    "KOOOITTTJOOOOJJJHHHHKK......................................",
    "KHHOOTTTJJOOJJHHHHHK........................................",
    "KHHHOOTTTJJJJHHHHHK.........................................",
    "KHHHHOOTTJJJHHHHKK..........................................",
    ".KHHHOOTTTJHHHHK............................................",
    ".KHHHHOOTTJJHHK.............................................",
    "..KHHHOOTTJHKK..............................................",
    "...KHHOOTJJK................................................",
    "....KOOOJJJK................................................",
    ".....KKKKKK................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 43, 1, 1);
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
    const t = frame % 46;
    const swing=pulse(t,1,8,17,28);
    const a=.164*swing*Math.sin((t-8)*Math.PI/4.5);
    turn(maraca,-22,18,a*180/Math.PI,0,Math.round(2*a),true);
    return canvas;
  };
})();
return maraca_iso;
},
function(){
const ocarina_iso = (() => {
  // オカリナ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", q: "#171a39", b: "#0076c7",
    Z: "#065ab0", X: "#039fd9", u: "#23c8f4", z: "#53e4ff",
    Q: "#143769"
  };
  const flute = { x: -31, y: -24, rows: [
    "..........KKKKKKKKKKK..........................................",
    "........KKXXXXXXXXXXXKKK.......................................",
    ".......KXXuuuuuuuuuXXXXXKKKKK..................................",
    ".....KKuuuuuuuuuuzzzzzzWzzzzzK.................................",
    "....KXuuuuuuuuzzzWWzzzWWWzzzzK.................................",
    "...KXuuuuuuzzWWWWWWWzzzWzzzzXKK................................",
    "...KuuuuuuzWWWWWWWzzzzzzzzzXXXXKK..............................",
    "..KuuuuuuWWWWWWWzzzzzzzzzzXXXXXXXK.............................",
    ".KXuuuuuzzWWzzzzzzzzzzzXXXXXXXXzXXKK...........................",
    ".KuuuuuuzzzzzzzzzzzzXXXXXXXXXXXXzzXXKK.........................",
    ".KuuuuuuuuuXXXXXQqqqQXXXXQqqqQXXXXzzXXK........................",
    "KuuuuuXXXXXXXXXQqqqqqQXXQqqqqqQXXXXXzzXKK......................",
    "KuuXXXXXXXXXXXXQqqqqqQXXQqqqqqQXXXXXXXzzXKK....................",
    "KuXXXXXXXXXXXXXQqqqqqQXXQqqqqqQXXXXQqqqQzzXK...................",
    "KXXXXXXXXXXXXXXzQZZZQzXXzQZZZQzXXXQqqqqqQXzzKK.................",
    "KXXXXXXQqqqQXXXXzzzzzXXXXzzzzzXXXXQqqqqqQXXXzzK................",
    "KXXXXXQqqqqqQXXXXXXXXXXXXXXXXXXXXXQqqqqqQXXXXXzKK..............",
    "KXXXXXQqqqqqQXXXXXXXXXXXXXXXXXXXXXzQZZZQzXXXXXXzXK.............",
    "KbXXXXQqqqqqQXXXXXXXXXXXXXXXXXXXXXXzzzzzXXXXXXXXzXKK...........",
    "KZbXXXzQZZZQzXXXXXXXXXXQqqqQXXXXXXXXXXXXXXXXXXXXXzzXK..........",
    "KZbbXXXzzzzzXXXXXXXXXXQqqqqqQXXXQqqqQXXXXQqqqQXXXXXzXKK........",
    "KQZbbbXXXXXXXXXXXXXXXXQqqqqqQXXQqqqqqQXXXQqqqQXXXXXXzXXK.......",
    ".KZZbbbXXXXXXQqqqQXXXXQqqqqqQXXQqqqqqQXXXQZZZQXXXXXXXXXXK......",
    ".KQZZbbbbbXXQqqqqqQXXXzQZZZQzXXQqqqqqQXXXzzzzzXXQqqqQXXXXKK....",
    "..KZZZZbbbbbQqqqqqQXXXXzzzzzXXXzQZZZQzXXXXzzzXXXQqqqQXXXXXbK...",
    "..KQZZZZbbbbQqqqqqQXXXXXXXXXXXXXzzzzzXXXXXXXXXXXQZZZQXXXXXXbK..",
    "..KQQZZZZZbbzQZZZQzbbbbbbbbbbbbbbbbbbbbbbbbbbbbbzzzzzbbbbXXXbK.",
    "...KQQZZZZZZbzzzzzbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbzzzbbbZZZbbbbK",
    "....KQQZZZZZZZZbbbbbbbbbbbbbbbbbbbbbbbbbbZZZZZZZZZZZZZZzzzbbbbK",
    "....KQQQZZZZZZZZZZZbbbbbbbbZZZZZZZZZZZZZZZZZZZZZZZZZZZZzzzZZZZK",
    ".....KQQQZZZZZZZZZQXXXXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZbbZZK",
    "......KQQQZZZZZZZZZzXXXXXXXXXXQQZZZZZZZZZZZZZZZZZZZZQQQQbbQQQQK",
    ".......KQQQQZZZZZQzzzzXXXXXXXZZZZZZQQZZZZZZZQQQQQQQQQQbbQQQQQQK",
    "........KQQQQQZZZZZZzXXXXXXXZZZZZZQQZZQQQQQQQQQQQQQbbbQQQQQQKK.",
    ".........KQQZZZQQzzzZZZXXXXXZZZZZZQQQQQQQQQQQQbbbbbQQQQQQKKK...",
    "..........KQQQQQZzWzXXXXXXXZZZZZZQQQQQQQQQbbbbQQQQQQQQKKK......",
    "...........KKQQQzWzzXXXXXXZZZZZZQQQQQQQQQQQQQQQQQQKKKK.........",
    ".............KQzzWzXXXXXXZZZZZZQQQQQQQQQQQQQKKKKKK.............",
    ".............KQzWzXXXXXXXZZZZZZQQQQQQQKKKKKK...................",
    ".............KzzWzXXXXXXZZZZZZQQKKKKKK.........................",
    "............KQzWzXXXXXXZZZZZZQQQK..............................",
    "............KzzzzXXXXXZZZZZZZQQK...............................",
    "...........KuXzzXXXXXXZZZZZZQQQK...............................",
    "...........KQuuXXXXXXZZZZZZQQQK................................",
    "..........KQQQquuQXXZZZZZZQQQK.................................",
    "..........KQQbQqquuQZZZZZuQQQK.................................",
    "...........KKQbbQqquuQQuuQQQK..................................",
    ".............KKQbbQqquuQQQQK...................................",
    "...............KKQbbQqQQQQQK...................................",
    ".................KKQbQQQQQK....................................",
    "...................KKQQQKK.....................................",
    ".....................KKK......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 56;
    const a=Math.sin(t*Math.PI/28)*.079;
    turn(flute,0,0,a*180/Math.PI,0,0,true);
    const holes=[[-22,-7],[-13,-12],[-4,-12],[6,-9],[12,-3],[3,-2],[-6,-3],[-16,0]];
    const i=Math.floor(t/5);
    if(i<holes.length){
      const [x,y]=holes[i];
      const u=Math.round(x-a*y),v=Math.round(y+a*x);
      line(t%5<3?"W":"z",u-1,v+3,u+1,v+3);
    }
    return canvas;
  };
})();
return ocarina_iso;
},
function(){
const trombone_iso = (() => {
  // トロンボーン　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", G: "#ffc523", Y: "#ffed76",
    O: "#d97a12", H: "#883b20", h: "#632424", F: "#fffbd0",
    J: "#ad531d"
  };
  const horn = { x: -29, y: -24, rows: [
    "........KKKKKKK.............................................",
    ".....KKKGGGGGJJKKK..........................................",
    "....KGGGGYYYGGGGJJKK........................................",
    "...KGGYYYGGGYYYGGGJJKK.........................KKKKKKK......",
    "..KHGYGGGFFFFFGYYGGGJJKK......................KHHHHHHHK.....",
    "..KGGYGFFOOOOOFFGYYGGGJJKKK.................KKHGGGYYYYHK....",
    ".KGGYGFOOJJJOOOOFFGYYGGGJGGKK..............KHHGGYFFFFYYHK...",
    "KHGYGGOJJHHHHHJOOOFHFYYGYGGGGKK...........KHGGYYFYOGGFFYHK..",
    "KOGYGOJJJHHHHHHHJOHOHFFYGYYGGGGKK........KHGGYYFOOOOOGGFYHK.",
    "KOGYGOJJHHKKKKHHHHGOOHFFFGGYYGGGGKKKKK..KHJGYYFOJJJOOGGYYHK.",
    "KOGYGOJHHK....KKHHGOOHHGGFFGYYYGGGGHHHKKHJGYYFJJJJJJOOGGYYHK",
    "KOGYGOJHK.....KKHHGOOHHOGGGFFYYYYGGGGGGHJGGYYFJJJJJJOOGGYYHK",
    "KOGYGOJHK...KKHHHHGOOHHHOOGGGFFYYYYYYYGHGGYYFJJhhhhJJOGGYYHK",
    "KOGYGGJJK..KHHBBBHGOOHHHHOOOGGGFFYYYYYHJGYYYFhhhhhhJJOGGYYHK",
    "KOGGYGJJHKKHAWAABBHOOHHKHHHOOOGGGFFFFYHGGYYFJhhhhhhhJOGGYYHK",
    "KHOGYGOJHKKHWWAABBHOOHHKKHHHOOOOGGGGYHJGYYYFhhhhhhhhJOGGYYHK",
    "KHOGYGGJJKHAWWAABBHOOHHK.KKHHOOOOOGGGHJGYYFhhhhhhhhhJOGGYYHK",
    "KHOGGYGJJHHWWWAABBHOOHHK...KHHHOOOOOHJGGYYFhhhhhhhhhJOGGYYHK",
    ".KHOGYGGJJHWWAAABBOHHHHK....KHHHOOOOHJGYYJhhhhhhhhhhJOGGYYHK",
    ".KHOGGYGGJHWWAAABBGOOHHKK....KHHHOOOHJGYYJhhhhhhhhhhJOGGYYHK",
    ".KHHOGGYGGHWAASABGGGGOOHHKK...KHHHHOHJGYYJhhhhhhhhhJOOGGYYHK",
    "..KHJOGGYYHAAASBBGGGGGGOOHHK...KKHHHJGGYYhhhhhhhhhhJOGGYYHK.",
    "..KHHJOGGGHAASABHHHGGGGGGOOHK....KHHJGGYYhhhhhhhhhhJOGGYYHK.",
    "...KHHJOOGGHBBBHHHHHHGGGGGOHHK....KHJGGYYhhhhhhhhhJOGGYYYHK.",
    "....KHHJOOGGHHHGHHHHHHHGGOOHHK....KHJGGYYhhhhhhhhhJOGGYYHK..",
    ".....KHHHJOOGGGYHHGHHHHHHHHHHK....KHJGGFYhhhhhhhhJOGGYYYHK..",
    "......KHHHJOOOGGHHGOOHHHHHHHK.....KHJGGFYhhhhhhhJOOGGYYHK...",
    ".......KKHHHJOOOHHGOOHHHHHHK......KHJJGYFJhhhhhhOOGGYYHK....",
    ".........KHHHHJOHHGOOHHGGGJJK.....KHJJGYFOhhhhJOOGGYYYHK....",
    "..........KKHHHHHHGOOHHYYGJJHK.....KHJGGFYOOOOOOGGYYYHK.....",
    "............KKHHHHHOHHHGGGOJHK.....KHJJGYFOOOOOGGYYYHK......",
    "..............KKHHHHHHOOOOJJHK.....KHJJGGYFYGGGYYYYHK.......",
    "................KKHHHHJOOJJJHK......KHJJGGYYYYYYYJHK........",
    "..................KHHHHHHHHHHK.......KHJJGGYYYYGJHK.........",
    "...................KKKHHHHHHK.........KHJJJJJJJHHK..........",
    "......................KKKKKK...........KHHJJJHHKK...........",
    "........................................KKHHHKK.............",
    "..........................................KKK..............."
  ] };
  const slide = { x: -7, y: -2, rows: [
    ".KKK...............................",
    "KBCBKK.....K.......................",
    "KBBWCBKK..KHK......................",
    "KBBBWWCBKKHOHK.....................",
    ".KBBBBWWCHGOOHK....................",
    "..KKBBBBHHFOOHHK...................",
    "....KKBBHHFOOHHK...................",
    "......KKHHFOOHHBKK.................",
    ".KKK...KHHFOOHHWCBKK.KKK...........",
    "KBCBKK.KHHGOOHHBWWCBKHHHKK.........",
    "KBBWCBKKHHGOOHHBBBWWHGOOHHKK.......",
    "KBBBWWCBHHGOOHHKBBBHGGGGOOHHKK.....",
    ".KBBBBWWHHGOOHHKKKBHHGGGGGOOHHK....",
    "..KKBBBBHHGOOHHK..KHHHGGGGGFOOHK...",
    "....KKBBHHGOOHHK...KHHHHGGGGFOOHK..",
    "......KKHHGOOHHBKK..KHHHHHGGGFOHHK.",
    ".......KHHHOHHHWCBKK.KHHHHHGGGFOHK.",
    "........KHHHHHBBWWCBKKKKHHHHGGFOHHK",
    ".........KHHHKBBBBWWCBHHHKHHGGGFHHK",
    "..........KHK.KKBBBBWHGOOHHHGGGFHHK",
    "...........K....KKBBHGGGGOOGGGGOHHK",
    "..................KKHHGGGGGGGGOOHHK",
    "...................KHHHGGGGGGOOHHHK",
    "....................KHHHHGGOOHHHHK.",
    ".....................KHHHHHHHHHHK..",
    "......................KHHHHHHHHK...",
    ".......................KKHHHHKK....",
    ".........................KKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 37, 1, 1);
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
    const t = frame % 50;
    const extension=pulse(t,3,14,17,28)+.52*pulse(t,26,33,35,44);
    const shift=Math.round(5*extension),back=Math.round(shift*.4);
    const lift=Math.round(back/2);
    paint(horn,-back,-lift);
    for(const y of [2,10]){
      stroke(-6-back,y-3-lift,5,y+3,5,"K");
      stroke(-6-back,y-3-lift,5,y+3,3,"G");
    }
    paint(slide,shift-back,Math.round((shift-back)/2));
    for(const y of [2,10]){
      line("Y",-6-back,y-4-lift,0-back,y-1-lift);
    }
    return canvas;
  };
})();
return trombone_iso;
},
function(){
const koto_iso = (() => {
  // 琴　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", G: "#ffbf55",
    O: "#cd702f", H: "#7e3823", T: "#ec9345", F: "#fff1c0",
    I: "#ffd588", J: "#ab4e27"
  };
  const board = { x: -31, y: -20, rows: [
    "..........................................KK.KKK...............",
    "........................................KKTGKDDDKKKK...........",
    "......................................KKTGGTDDIDDDDDKK.........",
    "....................................KKTGGTDGGDIDIIDDDDK........",
    "..................................KKTGGTTDDDHDIDIDDDDDDK.......",
    "................................KKTGGTTTTTJDDDDDIDGGDDDDKK.....",
    "..............................KKTGGTTTTTJJJJJJDDIDIDGGDDDDK....",
    "............................KKTGGTTTTTJJJJJJJJJDDDIDDDGDDDDK...",
    "..........................KKJIGTTTTTJJJJJJJJJJJJJDIDIDDGDDDDK..",
    "........................KKJIITTTTTJJJJJJJJJJJJJJJDDDIDDDGGDDDK.",
    "......................KKJIITTTTTTJJJJJJJJJJJJJJJJJJDIDIDDDGDDK.",
    "....................KKJIITTTTTTJJJJJJJJJJJJJJJJJJJJDDDIDDDDGDDK",
    "..................KKJIIGTTTTTJJJJJJJJJJJJJJJJJOJJJJJJDIDDDDDDDK",
    "................KKJIIGTTTTTJJJJJJJJJJJJJJJJJOOJJJJJJJDDDHDDHHDK",
    "..............KKJIIGTTTTTJJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJHHDK",
    "............KKJIIGTTTTTJJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJJJHHDK",
    "..........KKJIIGTTTTTJJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJJJJOHHDK",
    "........KKJIIGTTTTTTJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJJJJOOJHHDK",
    "......KKJJIGTTTTTTJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJJJJOOJJJHHDK",
    ".....KJJGGTTTTTTJJJJJJJJJJJJJJJJOOJJJJJJJTTJJOHHJJJJOOJJJJHHHDK",
    "....KDGGTTTTTTJJJJJJJJJJJJJJJJOOJJJJJJJTTJJJHHJJJOOOJJJJHHHHDDK",
    "..KKDDDTTTTTJJJJJJJJJJJJJJJJOOJJJJJJJJTJJJHHJJJOOOJJHHHHHHDDDK.",
    ".KDDDDGDTTJJJJJJJJJJJJJJJJOOJJJJJJJJTTJJHHJJJOOOJJHHHHHHDDDKK..",
    "KDDDDDGDDDJJJJJJJJJJJJJJOOJJJJJJJJTTJJOHJJJOOOJHHHHHHHDDDDK....",
    "KDDDDDGDGDDJJJJJJJJJJJOOJJJJJJJJTTJJOHHJJOOOJHHJHHHHDDDDKK.....",
    "KGGGGDDDGDDDJJJJJJJJOOJJJJJJJJTTJJOHHJJJOOJHHJHHHHDDDDKK.......",
    "KTTTDDDDGDGDDJJJJJOOJJJJJJJJTTJJOHHJJJOOJHHJJHHHDDDDKK.........",
    "KDDDTTTDDDGDDDJJJJJJJJJJJJTTJJJHHJJJOOJHHJJHHHDDDDKK...........",
    "KDDDDDDDTDGDGDDJJJJJJJJJTTJJJHHJJJOOJHHJJHHHDDDDDK.............",
    "KDDDDDDDDDDDGDDDJJJJJJTTJJJHHJJJOTJJHJJHHHDDDDDKK..............",
    "KDDDDDDDDDDDGDGDDJJJJTJJJHHJJJOTTJHHJHHHDDDDDKK................",
    "KDDDDDDDDDDDDDGDDDJJJJJHHJJJOTTJHHJHHHHDDDDKK..................",
    "KDDDODDDDDDDDDGDGDDJJHHJJJOTTJHHJHHHHDDDDKK....................",
    "KDHJDOODDDDDDDDDDDDDHJJJOTTJHHJHHHHDDDDKK......................",
    "KDDHJJDTODDDDDDTDDDDJJOTTJJHJJHHHDDDDDK........................",
    ".KDHHHJJTTODDDDDTDDDOTTJJJJJHHHDDDDDKK.........................",
    ".KDDHHHHJJTOODDDTDDDTJJJJJHHHDDDDDKK...........................",
    "..KDDHHHHHJDDODDTDDJJJJJHHHDDDDDKK.............................",
    "...KKDDHHHHJDODDDDDJJJHHHDDDDDKK...............................",
    ".....KDDHHHHJDODDDDJHHHDDDDDDK.................................",
    "......KKDHHHHJDDDJHHHDDDDDDKK..................................",
    "........KDDHHHHHHHHDDDDDDKK....................................",
    ".........KKDHHHHHDDDDDDKK......................................",
    "...........KDDDDDDDDDKK........................................",
    "............KKDDDDDKK..........................................",
    "..............KKKKK............................................"
  ] };
  const bridges = { x: -11, y: -16, rows: [
    "...................D...",
    "..................DWD..",
    "..................DWWD.",
    ".................DWWFD.",
    ".................DWWFID",
    "...............DDWFDIID",
    "..............DWDFIDDJD",
    "..............DWWDD..D.",
    ".............DWWFD.....",
    ".............DWWFID....",
    "...........DDWFDIID....",
    "..........DWDFIDDJD....",
    "..........DWWDD..D.....",
    ".........DWWFD.........",
    ".........DWWFID........",
    ".......DDWFDIID........",
    "......DWDFIDDJD........",
    "......DWWDD..D.........",
    ".....DWWFD.............",
    ".....DWWFID............",
    "...DDWFDIID............",
    "..DWDFIDDJD............",
    "..DWWDD..D.............",
    ".DWWFD.................",
    ".DWWFID................",
    "DWFDIID................",
    "DFIDDJD................",
    ".DD..D................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 37, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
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
    const t = frame % 56;
    paint(board);
    for(let i=0;i<5;i++){
      const x=-25+2*i,y=2+2*i;
      const step=t-i*5;
      const move=step>0&&step<11?Math.round(1.4*Math.sin(step*2)*(1-step/12)):0;
      const middle=x+20,v=y-11+move;
      line(i%2?"I":"W",x,y,middle,v);
      line(i%2?"I":"W",middle,v,x+40,y-20);
      if(step>0&&step<10)shine(x+4*step,y-2*step,1,"W");
    }
    paint(bridges);
    return canvas;
  };
})();
return koto_iso;
},
function(){
const shamisen_iso = (() => {
  // 三味線　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    W: "#fffefa", G: "#ffbf55", O: "#cd702f", H: "#7e3823",
    q: "#291f31", T: "#ec9345", F: "#fff2d3", I: "#ffd588",
    J: "#ab4e27"
  };
  const instrument = { x: -31, y: -34, rows: [
    "............................................KKKK.................",
    "..........................................KKKKKKK................",
    ".........................................KKKKKKKKK...............",
    "........................................KKKKBBqqKKK...K..........",
    ".......................................KKKBBBSBqqKKKKKKK.........",
    ".......................................KKKBSSBBBqqKKKKJKKK.......",
    ".....................................KKKKBBSBBBBqqKKJJTJKKK......",
    "...................................KKKKKKBSBBBBqqqKJTTTTTJKK.....",
    "..................................KKKKKKKqBBBBBqqKTTTDDTTTJKK....",
    ".................................KKKKBBqqKqBBqqqqKqTDDDDDTJJKK...",
    "................................KKKBBBSBqqKqqqqqKqqqqDDDDDDJKK...",
    "................................KKKBSSBBBqqKqqKKqqqGIGDDDDJDKK...",
    "...............................KKKBBSBBBBqqKKKJTDqqGGGDDDJJKK....",
    "...............................KKKBSBBBBqqqKDJTDDDDGGGDDJJDKK....",
    "...............................KKKqBBBBBqqKDJTDDDDDDDDDDJDKK.....",
    "...............................KKKqqBBqqqqKqIJTDDGIGDDDJDKKKK....",
    "...............................KKDKqqqqqqKqqqqJTDGGGqqJDKKKKKK...",
    "................................KKDKqqqKKqqqGIGIJGGGqqKKBBqqKKK..",
    ".................................KKDKKKDBBqqGGGqIJqqqKBBBSBqqKKK.",
    "..................................KKDDDBBqqqGGGqHIJJqKBSSBBBqqKKK",
    "...................................KKKBBqqqqqqqHqqDDKBBSBBBBqqKKK",
    "...................................KKBBqqqqqqqHqqDDKKBSBBBBqqqKKK",
    "..................................KKBBqqqqqqqHqqDDKKKqBBBBBqqKDKK",
    ".................................KKBBqqqqqqqHqqDDKKKKqqBBqqqqKKK.",
    "................................KKBBqqqqqqqHqqDDKKKKDKqqqqqqKDKK.",
    "...............................KKBBqqqqqqqHqqDDKK..KKDKqqqKKDKK..",
    "..............................KKBBqqqqqqqHqqDDKK....KKDKKKDDKK...",
    "..................KKKK.......KKBBqqqqqqqHqqDDKK......KKDDDKKK....",
    "...............KKKIIIHKKK...KKBBqqqqqqqHqqDDKK........KKKKKK.....",
    "..............KIWWWWWFIIHKKKKBBqqqqqqqHqqDDKK..........KKK.......",
    ".............KIWWWWWWWWFIIHKBBqqqqqqqHqqDDKK.....................",
    "...........KKWWWWWWWWWWWWFKBBqqqqqqqHqqDDKK......................",
    "..........KHWWWWWWWWWWWWWKBBqqqqqqqHqqDDKK.......................",
    ".........KHWWWWWWWWWWWWWKBBqqqqqqqHqqDDKK........................",
    "........KIWWWWWWWWWWWWWKBBqqqqqqqHqqDDKK.........................",
    ".......KWWWWWWWWWWWWWWWKDBBqqqqqHqqDDKK..........................",
    ".....KKWWWWWWWWWWWWWWWWWKDBBqqqHqqDDKK...........................",
    "....KHWWWWWWWWWWWWWWWWWWWKDBBBHqqDDKOK...........................",
    "...KHWWWWWWWWWWWWWWWWWWWWWKDBDDqDDKIOK...........................",
    "..KHIWWWWWWWWWWWWWWWWWWWWWWKDDDDDKWFIOK..........................",
    "..KOWWWWWWWWWWWWWWWWWWWWWWWWKDDDKWWFIOK..........................",
    ".KHFWWWWWWWWWWWWWWWWWWWWWWWWWKDKWWFIOHK..........................",
    ".KOWWWWWWWWWWWWWWWWWWWWWWWWWWWKWWFIIHTK..........................",
    "KOIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWFIIOHHK..........................",
    "KTOFWWWWWWWWWWWWWWWWWWWWWWWWWWWFIIOHTHK..........................",
    "KJOIFWWHWWWWWWWWWWWWWWWWWWWWWFFIIOHTHHK..........................",
    "KJTOIHHTHHWWWWWWWWWWWWWWWWWWFFIOOHOHHHK..........................",
    "KJJHHTITTTHHWWWWWWWWWWWWWWWFIIOHTOHHHDK..........................",
    "KJJHTTTIITTTHHWWWWWWWWWWWFIIOOHTOHHHHDK..........................",
    "KDHDDTTTTIITTTHHWWWWWWWFFIIOHHTOHHHHDDK..........................",
    "KDHODDTTTTTITTTDHWWWWFFIIOOHHOOHHHHDDK...........................",
    "KDDHOODTTTTTTTDHFFFFFIIIOHHHOHHHHHDDDK...........................",
    ".KDHDDODTTTTTDHIFFFIIIOOHHTOHHHHDDDDK............................",
    ".KDDHDDOODTDDDHOIIIIOOHHHTOHHHHDDDDK.............................",
    "..KDDHDDDODDDHTHOOOOHHHTTOHHHHDDDDK..............................",
    "..KDDDHHDDDDHJJTTTHHHTTOOHHHHDDDKK...............................",
    "...KDDDDHHHHJJJJJHTTTOOHHHHHDDDK.................................",
    "....KKDDDDDJJJJJJHHOOHHHHHDDDDK..................................",
    "......KKDDDDDJJJJHHHHHHHHDDDDK...................................",
    "........KDDDDDDJJHHHHHHDDDDDK....................................",
    ".........KKDDDDDDDHHHDDDDDKK.....................................",
    "...........KKDDDDDDDDDDDDK.......................................",
    ".............KKDDDDDDDDKK........................................",
    "...............KKKDDDKK..........................................",
    "..................KKK............................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 42, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 48;
    paint(instrument);
    for(let i=0;i<3;i++){
      const t0=t-3-i*8;
      const sway=t0>0&&t0<=15?Math.round((1-t0/16)*1.75*Math.sin(t0*1.85)):0;
      const x=-22+i,y=13+i;
      line(i===1?"T":"J",x,y,-5+i,1+i+sway);
      line(i===1?"O":"I",-5+i,1+i+sway,15+i,-19+i);
      dot(x,y,"G");
      if(t0>=1&&t0<=8)shine(-5+Math.round(2.35*t0)+i,1+i-Math.round(2.35*t0),1,"W");
    }
    stroke(-23,9,-14,16,2,"H");
    stroke(-23,9,-14,16,1,"T");
    return canvas;
  };
})();
return shamisen_iso;
},
function(){
const cymbal_iso = (() => {
  // シンバル　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", G: "#ffbe20", Y: "#ffe672",
    O: "#dc7c15", H: "#883b20", T: "#f59925", F: "#fffbd0",
    I: "#fff494", J: "#ad531d"
  };
  const brass = { x: -31, y: -17, rows: [
    ".........................FFYYYYYYYYYYY.........................",
    "...................FFFFFFFGGGGGGGGGGGYYYYYYY...................",
    "................FFFFYYGGGGGGYYYYYYGGGGTOOGGYYYY................",
    ".............FFFFYYYGGGGGGIYYHHHHHYYGGTTTTTOOTYYYY.............",
    "...........FFFFYYYYYYGYYIIWYHHKKKHHYYGGGGTTOOOOOOYYY...........",
    ".........FFFYYIIYYYYYGGIIWYYHKKKKKHYYGGGOOTTOOJJJJJYYY.........",
    ".......FFFFYIIIIFYYYYYIIWFYYHHKKKHHYYGGGTOOOOOOJJJJJOYYY.......",
    "......FFFYIIIIFYYYYYYYIWFFFYYHHHHHYYYGGGTOOOJJJJOJJJJJOYY......",
    ".....FFYYIIIFFYIIIYYYYIWFFFFFYYYYYYYYGGGTOTOJJJJJOOJJJJOYY.....",
    "....FFYYYYYYYYIIIFYYYYWIFIIIIIIIIYYYGGGGTOJJJOJJJJJOJJJJJYY....",
    "...YYYYYYYYYYYYYYYYYYYIFIIIIIIIIYYYYGGGGTOJJJJOOJJJJOJJJJOGG...",
    "..YYYGGGGYYYYYYYYYYYYYFIIIIIIIIYYYYGGGGGTOOJJJJJOJJJJTOOOOTGG..",
    ".YYYGGGGYGGGGYGYYYYYTYYYYIIIYYYYYYGGGGGTTOTOOJJJJTOOOOTOOOOTGG.",
    ".YYGGGGYGGGGYGGGGYGGTGYYYYYYYYYYGGGGGGTTOJTJJTOOOOTOOOOTOOOOGG.",
    "YYYTGGGGTGGGGTGGYYGOTGGGYYYYYGGGGGGGGTTOOJTOOTTOOOTOOOOTOOOOGGG",
    "YYGTGGGTTGGGTGGGGTGOTTGGGGGGGGGGGGGGTTOOJTTOTOGTTTOGTOOOTOOOTGG",
    "YYGTGGGTGGGGTGGGGTGOTTTGGGGGGGGGGGTTTOOJJTTOTOGTTTOGTTOOTOOOTGG",
    "YYGTGGGTGGGGTGGGGTGJOTTTTGGGGGGTTTTOOJJJTTOJTOGTTTOGTTOOTOOOTGG",
    "YYGTGGGTGGGGTGGGGTGJOTTTOTTTTTTTOOOJJJJTTTOJTOGTTTOGTOOOTOOOTGG",
    "YYGTGGGTTGGGTGTTGOTTJOOTTTOOOOOOOJJJJTTTOOJTTOGTTTOGTTOOTOOOTGG",
    "YYYTGGGGTGTTGOTTGGOOOJOOTTTTJJJJJJJTTTTOOJGGTGGTTOGTTTOGOOOOGGG",
    "JYYTTGTGOTTTGOTOOTOOOJJJOOOOTTTTTTTOOOOJJGGTTGGGTOGTTTOGTTOOGGJ",
    "HYYGOTTTGOTTOTOOOOOOJJJJJJJOOOOOOOOOJJJGGGGYYGGGTGTTTOGTTTOGGGH",
    ".JYYGOTTTTOOOOTOJJJJOJJJOOJJJJJJJJJJJGGGGGYGGGGTGGGGTGTTTOGGGJ.",
    ".JJYYGOOOOTOOJJOOJJJJJOTOOOTTTTTTTTTGTTYYGGGGGYYGGGTGGGTOGGGJJ.",
    ".HJJYYOOOOOOJJJJJOJJJJOOOTGGOOOOOOOGGGGGGGGGGYGGGGTGGGGTTGGJJH.",
    "..HJJYYTOJJJOOJJJJJOOOOOOOTTTTTTTTTTTTGGTTGYGGGGGYGGGGTGGGJJH..",
    "...HJJYYOJJJJJOJJJJJOOTTOOOTTTTTTTTTOOOGGGGGGGGGYGGGGTGGGJJH...",
    "....HJJYYYOJJJJJOOJOOOOOOTGGGGGGGGGGGTTTGGGTTGGGGGGTGGGGJJH....",
    ".....HJJJYYYJJJJJJOTTOOOTTTTTTTTTTTTTTTTOTGGGGGGGTTGGGJJJH.....",
    "......HJJJJYYYOJJOOOOOTTGGOOOOOOOOOOOGGGGTGGGGTTGGGGJJJJH......",
    ".......HHJJJJYYYYTOOOOOOTTTTTTTTTTTTTTTTTTTOTGGGGGJJJJHH.......",
    ".........HHJJJJJYYYYTTOOOTTTTTTTTTTTTTOOOGGGGGGJJJJJHH.........",
    "...........HHJJJJJJYYYGGGGGGGGGGGGGGGGGGGGGGJJJJJJHH...........",
    ".............HHHJJJJJJJJJGGGGGGGGGGGGGJJJJJJJJJHHH.............",
    "................HHHHJJJJJJJJJJJJJJJJJJJJJJJHHHH................",
    "....................HHHHHHJJJJJJJJJJJHHHHHH....................",
    "..........................HHHHHHHHHHH.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const ring=pulse(t,1,5,8,37);
    const a=ring*Math.sin(t*Math.PI/4+1.5);
    const shift=x=>Math.round(3*a*(x/29)**3);
    for(const edge of [true,false])for(let x=-31;x<=31;x++){
      const h=17.38*Math.sqrt(1-(x/31.51)**2);
      const b=17.28*Math.sqrt(1-(x/31.39)**2)+3;
      const z=3*a*(x/29)**3;
      const top=Math.ceil(z-h),bottom=Math.floor(z+b);
      for(let y=top;y<=bottom;y++){
        const v=Math.max(Math.ceil(-h),Math.min(Math.floor(b),y-shift(x)));
        const c=brass.rows[v-brass.y][x-brass.x];
        if(c===".")continue;
        if(edge)disc("K",x,y,1);
        else dot(x,y,c);
      }
    }
    if(ring>0){
      const x=Math.round(Math.cos(t*.31)*25);
      const y=Math.round(Math.sin(t*.31)*13+shift(x));
      shine(x,y,Math.round(1.5*ring),"F");
    }
    return canvas;
  };
})();
return cymbal_iso;
},
function(){
const trebleclef_iso = (() => {
  // ト音記号　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", G: "#ffc523", Y: "#ffed76",
    O: "#d97a12", H: "#883b20", F: "#fffbd0", I: "#ffe1ab",
    J: "#ad531d"
  };
  const clef = { x: -17, y: -29, rows: [
    ".................KKKK...............",
    "................KGFFGKK.............",
    "...............KJGGGFFGK............",
    "..............KOJGGGGGFGK...........",
    ".............KOOJJJGGGFGJK..........",
    ".............KOOOJJJJGGFGJK.........",
    "............KOOOJJJJJGGGGJK.........",
    "...........KOOOJJJKKJJGGGJJK........",
    "...........KOOOJJJK.KYGGGJJK........",
    "...........KOOFJJK..KYGGGJJK........",
    "...........KOOFJK...KYGGGJJK........",
    "...........KOOFJK...KYGGGJJK........",
    "...........KOOFJK...KYGGGJJK........",
    "...........KOOFJK..KYGGGGJJK........",
    "...........KOOOFK..KYGGGJJJK........",
    "...........KJOOFJKKYGGGGJJJK........",
    "...........KJOOFJKKYGGGJJJK.........",
    "............KOOFJKYGGGGJJJK.........",
    "............KJOOFYGGGGJJJK..........",
    "............KJOOYGGGGJJJJK..........",
    ".............KOYGGGGJJJJK...........",
    "............KYYGGGGJJJJK............",
    "...........KYGGGGGJJJJK.............",
    "..........KYGGGGGJJJJKKKK...........",
    ".........KGGGGGJJJYGGGGGGKKK........",
    ".......KKGGGGGJJGGGGGGGGGGGGK.......",
    "......KGGGGGGJGGGGIGGGGGGGFGGKK.....",
    ".....KGGGGGGGGGGIIGGGJJGGGGFFGGK....",
    "....KGGFGGGGGGIIGGJJJJJJJJGGGFGGK...",
    "...KGGFGGJJGIIGGJJJJJJJJJJJGGGFGJK..",
    "..KJGFGGJJJIGGJJJJOYJJKKJJJJJGGFGJK.",
    "..KGWGGJJJGIGGJJJJOOYK..KKKJJGGGGJK.",
    ".KJWFGGJJJIGGGJJJJOOYJK....KJJGGGJJK",
    ".KGWGGJJJJIGGGJJKKOOYJK.....KJGGGJJK",
    "KJWFGGJJJJGGGGJJKKOOYJK.....KJGGGJJK",
    "KJWGGJJJKJJGGGGJKKJOOYK.....KGGGGJJK",
    "KJWGGJJJKKJGGGGJKKJOOYJK...KJGGGGJJK",
    "KJGGGJJK.KJJGGGJJKKOOYJK.KKGGGGGJJJK",
    "KJGGGGJK..KJJJJJJKKOOYJKKGGGGGGGJJJK",
    "KJGGGYGGKKKKJJJJJKKJOOYGGGGGGGGJJJK.",
    "KJJGGGYYGGGKKJJJKKKJOOYGGGGGGJJJJJK.",
    ".KJJGGGGYYYYGGGGGGYYOOOGGGGJJJJJJK..",
    "..KJJJGGGGGGYYYYYYGGOOOGGJJJJJJJK...",
    "...KJJJJJGGGGGGGGGGGJOGOJJJJJJKK....",
    "....KJJJJJJJJJJJJJJJJOGOJJJJKK......",
    ".....KKJJJJJJJJJJJJJJOOGJJKK........",
    ".......KKHJJJJJJJJJJJOOGJK..........",
    "......KHHGHHKKKKKKKKKJOGOK..........",
    ".....KHFFYYGHK......KJOGOJK.........",
    "....KHYFWFYGOHK......KOOGJK.........",
    "....KHYWWWYGOHJK.....KOOGJK.........",
    "....KHYYWYGOOHJK....KOOOGJK.........",
    "....KHGGGGOOJHOKKKKKOOOGJJK.........",
    "....KHOOOOOJHHOOOOOOOOOGJJK.........",
    ".....KHOOJJHHOOOOOOOOOJJJK..........",
    "......KHHHHHJJJOOOOOJJJJJK..........",
    ".......KJHJJJJJJJJJJJJJJK...........",
    "........KKJKKKKJJJJJJJKK............",
    "..........K....KKKKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 40, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const swing=pulse(t,3,11,13,20)-.42*pulse(t,20,25,27,33);
    const k=1+swing*.065;
    stretch(clef,0,0,1-.055*swing,k,0,-Math.round(swing));
    const path=[[-8,22],[-2,26],[5,23],[5,16],[3,8],[1,2],[-1,-7],[-4,-14],[-4,-21],[1,-26],[6,-18],[3,-11],[-6,-4],[-12,3],[-14,9],[-7,14],[0,14],[8,12],[14,6],[12,0],[4,-3],[-5,1],[-4,8]];
    if(t>=9&&t<9+path.length){
      const [x,y]=path[t-9];
      shine(Math.round(x*(1-.055*swing)),Math.round(y*k-swing),t%4<2?1:2,"F");
    }
    return canvas;
  };
})();
return trebleclef_iso;
}
]);
