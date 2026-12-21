window.pixelBatch("51-iso",[
function(){
const smith_iso = (() => {
  // 鍛冶職人　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", t: "#ffdab3", i: "#ffb198", o: "#ff6b22",
    T: "#ea9647", F: "#f19c68", J: "#aa5128", j: "#482333"
  };
  const apron = { x: -1, y: 22, rows: [
    ".................KKKKKKKKKKKKKK...........",
    "...............KKBBBBBBBBBBBBBBKK.........",
    ".............KKBBBBBBAAAABBBBBBBBK........",
    "...........KKBBBBBBAAAAAAAAAAAABBBK.......",
    ".........KKBBBBBAAAAAAAAAAAAAAAAAAAKK.....",
    ".......KKBBBBBAAAAAAAAAAAjjjAAAAAAAABK....",
    "....KKKKKKKAAAAAAAAAjjjjjjjjjAAAAAAABBK...",
    "...KWWWWWCCKAAjjjjjjjjjjjjjjjjAAAAAAABK...",
    "..KWWWWWWCCCKjjjjjjjjjjjjjjHHHHHAAAAAABK..",
    ".KWWWWWWWCCCAKjjjHHHHHHHHHHHHHHHAAAAAABK..",
    "KCWWWWWWWCCCASKHHHHHHHHHHHHHHHHHjAAAAAAK..",
    "KCWWWWWWCCCCASKHHHHHHHHHHHHHHHHHjAAAABBBK.",
    "KCWWWttttsCAASKHHHHHHHHHHHHHHHHHHAABBBBBK.",
    "KCCCttttttsAASKHHHHHHHHHHHHHHHHHHBBBBBBBK.",
    "KACtttttFFtsSSKJJHHHHHHHHHHHHHHHHjBBBBBBBK",
    ".KtttFFFtttssKJJJJJHHHHHHHHHHHHHHjBBBBBBBK",
    ".KttttttttsssKJJJJJJJHHHHHHHHHHHHjBBBBBBK.",
    ".KtttttttsssJKJJJJJJJHHHHHHHHHjjjjBBBBBK..",
    ".KHOTTTTOOOOHKJJJJJJJHHHHHHHjOOjjjBBBKK...",
    ".KHOOOOOOOOOHKOOOJJJJHYGGGOOOjjjjjBBK.....",
    ".KHHHHJJJJJHHKjjjOOOOGGHHGOjjjjjHHjK......",
    ".KHHJJJOOOOOHKjjjjjjjGHHHGOjjjHHHHjK......",
    ".KHJJOOJJJJJHjKjjjjjjOGGGGOHHHHHHHjK......",
    "..KJOJJJJJJJHHKJJJJjjjjjjHHHHHHHHHjK......",
    "..KJJJJJJJHHHjKJJJJJJJHHHHHHHHHHHHHK......",
    "..KJJJJJJJJHHjKJJJJJJJHHHHHHHHHHHHHK......",
    "..KHJJJJJHHHjjKJJJJJJJHHHHHHHHHHHHHjK.....",
    "...KHHHHHHjjjKJJJJJJJJHHHHHHHHHHHHHjK.....",
    "....KKjjjjjKKJJJHHHHHHHHHHHHOOHHHHjjKK....",
    "....KjKKKKKHOOOOHHHHHHHHHOOOHHHHjjjjKHK...",
    "....KjjjjHHHHHHHOOOOOOOOOHHHHHjjjjKKHHHK..",
    ".....KKjjjjjjHHHHHHHHHHHHHHHjjjKKKHHHHK...",
    ".......KKKBjjjjjjHHHHHHHHHjjjKKHHHHHHK....",
    ".......KHHKKBBBjjjjjjHHHjjKKKKHHHHHHK.....",
    ".......KHHJJKKKBBBKjjjjKKK....KKKKKK......",
    ".......KHHHJJJJKKKJKKKKK..................",
    ".......KHHHHHJJJJJHHHHK...................",
    ".......KHHHHHHHHHHHHHK....................",
    "........KKKKKKHHHHHHK.....................",
    "..............KKKKKK......................"
  ] };
  const beard = { x: -3, y: -1, rows: [
    ".......................KKKK............",
    "..............KKK....KKqqqqKKKKK.......",
    ".............KqqqKKKKqqqDqqqqqqqK......",
    "............KqqqqqqqqqqDDDDqqqqqKKK....",
    "............KqqqDDDqqqqDDDDDDqqqqqqK...",
    ".......KK..KqqqDDDDDDDDDDDDDDDDDqqqqK..",
    "......KqqKKKqqDDDDDBBBBBBBBBDDDDDDDqK..",
    ".....KqqDqqqqDDDBBBBBBBBBBDDDDDDDDDqqK.",
    ".....KqqDDDqDDBBBBBBBBBBBBBMMMMMMMDqqK.",
    "....KqqDDDDDDBBBBBMMMMMMMMMRRRRRRRMMqqK",
    "....KqqDDDDBBMMMMMRRRRRPPPPPRRRRRRRRMqK",
    "...KqqDMMMMMMRRRPPPPPPPRRRRRRRRRRRRRRqK",
    "...KMMMRRRRRRPiiiiRRRRRRRRRMMMMMRRRRRMK",
    "...KRRRRRRRPPRRRRRRRRRRRMMMMMMMMMMMMMMK",
    "...KRRRRPPPRRRRRRRRRRRMMMMMMMtKKKKKMMMK",
    "..KKRRPPRRRRRRRRRRRMMMMMMMtttKKKKKtssK.",
    ".KEEPPRRRRRRRRRRMMMMMMKKtttttKKKKKttsK.",
    ".KPPEEPERRRRRRMMMKKKKKKKKKtttttKKWKtssK",
    "KEEEEREPRRRRMMMMtttttKKKKKKttttKKKKtssK",
    "KEEEERREEMMMMMstttttKKKtKKtttttKDDKtssK",
    ".KKERRREEMMMsstttttKKWWKttttttttKKtttsK",
    "..KERRRREMKKKKtttttKKWWKttttttsttttttsK",
    ".KERRRREEEKKKKKttttKKKKKtsttttssttttKKK",
    ".KERRRREEEKKKKKKtttKDDDKtsssssssKKKKKKK",
    ".KERRREEEKKKKKKPPPPtKKKttsssssssKKKKKKK",
    ".KERREEEEKKqKKKPPPPtttttKKsssssKKKKKKKK",
    "KEERREEEKKKqqKKKKKKKKKKKKKKKKKKKqqBqKKK",
    "KEEREEEKKKKKqDqKKKKqKKKKKKKKKKqqqBqKKK.",
    "KEEEEEEKKKKKqqDqKKKqqqKKKKKKqqqqqBqKKK.",
    ".KEEEEK.KKKKKqqDDqKKqqqKKKqqqKqBBqKKKK.",
    ".KEEEK...KKKKqqqqDqqqqqqqKKKKBBqqqKKKK.",
    "..KEEK...KKKKqqqqqDDDqqqqqqBBqqqqKKKKK.",
    "..KEK.....KKKKqqqqqqqDDDDqqqqqqqKKKKK..",
    "...K.......KKKqqqqqqqqqqDqqqqqqqKKKKK..",
    "...........KKKKKKKKqqqqqqDqqqqqKKKKK...",
    "............KKKKKKKKKqqqqDqqqqKKKKK....",
    ".............KKK.KKKKKKqqqqqKKKKKK.....",
    "..................KKKKKKKqKKKKKK.......",
    "...................KKKKKKKKKKK.........",
    ".....................KKKKKKK...........",
    ".......................KKK............."
  ] };
  const anvil = { x: 28, y: 35, rows: [
    "...............K.KKK...............",
    ".............KKCKAAAKK.............",
    "...........KKCCWWCAAAAKKK..........",
    ".........KKCCWWCCWWCAAAAAKK........",
    ".......KKCCWWCCCCCCWWCAAAAAKKK.....",
    ".....KKCCWWCCCCCCCCCCCCCAAAAAAKK...",
    "...KKCCWWCCCCCCCCCCCCCCCCCAAAAAAKK.",
    ".KKCCWWCCCCCCCCCCCCCCCCCCCCCAAAAAAK",
    "KCCWWCCCCCCCCCCCCCCCCCCCWCAAAAAABSK",
    ".KKCCCCCCCCCCCCCCCCCCCWWAAAAAABBBK.",
    "..KSSCWWCCCCCCCCCCCCWWAAAAABBBBBK..",
    "..KSSSSAWWCCCCCCCCWWAAAAABBBBBBK...",
    ".KSSSSSSSSWWWCCCWWAAAABBBBBBBKK....",
    ".KSSSSSSSSSSAWWWAAABBBBBBBBKK......",
    "..KKSSSSSSSSSSAAABBBBBBBSKK........",
    "....KKKSSSSSSSSBBBBBBBqKK..........",
    ".......KKKBSSSSBBBBqqqqKK..........",
    ".........KqBBBSBBBBqqqqAAKK........",
    "........KKqqBBBBBBBqqqqAAAAKK......",
    "......KKAAqqqqBBBBqqqqqAAAAAAKK....",
    "....KKAAAAqqqqqqBBqqqqAAAAAAAAWK...",
    "...KWAAAAAAAqqqqqqqqAAAAAAAAWWSK...",
    "...KBWWAAAAAAAAAqqAAAAAAAAWWSSSK...",
    "...KBBBWWAAAAAAAAAAAAAAAWWSSSSqK...",
    "...KqBBBBWWAAAAAAAAAAAWWSSSSqqqK...",
    "...KqqqBBBBWWAAAAAAAWWSSSSqqqqK....",
    "....KqqqqBBBBWWAAAWWSSSSqqqqKK.....",
    ".....KKqqqqBBBBWWWSSSSqqqqKK.......",
    ".......KKqqqqBBBASSSqqqqKK.........",
    ".........KKqqqqBASqqqqKK...........",
    "...........KKqqqqqqqKK.............",
    ".............KKqqqKK...............",
    "...............KKK................."
  ] };
  const hammer = { x: 22, y: 24, rows: [
    "..........................KKK.........",
    "........................KKAAAKK.......",
    "......................KKAAAAAAAKK.....",
    "....................KKAAAAAAAAAAAKK...",
    "...................KCWAAAAAAAAAAAAAKK.",
    "...................KBCCWAAAAAAAAAAAWWK",
    "...................KBSBCCWAAAAAAAWWCSK",
    "...................KBSSSBCCWAAAWWCCSSK",
    "...KKKKKKKKKKKKK...KBSSSSSBCCWWCCSSSSK",
    "..KHTTTTTTTTTTOHKKKKBSSHOOOSBCCSSSSSSK",
    ".KHOOOOOOOOOOOTTTTTKBSSHOOOSBBSSSSSSSK",
    "KHHHOOOOOOOOOOOOOOOKBSSHHHHSBBSSSSSSSK",
    ".KHHHHHHHHHHHHHOOOOKBAAHHHHSBBSSSSSSSK",
    "..KHHHHHHHHHHHHHHHHKBBSAASSSBBSSSSSSSK",
    "...KKKKKKKKKKKKKHHHKqqBBSAASBBSSSSSqqK",
    "................KKKKKKqqBBSAABSSSqqqqK",
    "......................KKqqBBBBSqqqqKK.",
    "........................KKqqBBqqqKK...",
    "..........................KKqqqKK.....",
    "............................KKK......."
  ] };
  const fist = { x: 28, y: 29, rows: [
    "....KKKKK....",
    "..KKTTTOOKK..",
    ".KOTTTTTOJHK.",
    ".KTOOOOOOOJK.",
    "KOTTTTTOOJHHK",
    "KOOOOOOHHHHjK",
    "KJOOOOOJJHHjK",
    ".KJJJJJHHHjK.",
    ".KHHJHHHHjjK.",
    "..KKjjjjjKK..",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const solid = (a,b) => !".K".includes(sample(a,b));
    for (let b = v-ry; b <= v+ry; b++) {
      for (let a = u-rx; a <= u+rx; a++) {
        let color = sample(a,b);
        if (outline && (color === "." || color === "K")) {
          color = solid(a+1,b)||solid(a-1,b)||solid(a,b-1)||solid(a,b+1) ? "K" : ".";
        }
        if (color !== ".") dot(cx+a+dx,cy+b+dy,color);
      }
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
    const swing = [0,0,.08,.24,.46,.72,.94,1.08,1.12,1.14,1.05,.8,.43,0,.12,.17,.09][t] || 0;
    paint(apron,0,-1);
    paint(beard,0,t===13 || t===14 ? 1:0);
    paint(anvil,-3,-3);
    turn(hammer,30,35,-swing*180/Math.PI,Math.round(4*swing*swing*swing),0,true);
    paint(fist,-4+Math.round(4*swing*swing*swing),1-Math.round(swing));
    const age = t-13;
    if (age>=0 && age<7) {
      for (const [vx,vy] of [[2,-2],[1,-3],[-2,-2],[-1,-4]]) {
        const x = 46+vx*age, y = 40+vy*age+Math.floor(age*age/4);
        disc("o",x,y,age<4?1:0);
        dot(x,y,"Y");
      }
    }
    return canvas;
  };
})();
return smith_iso;
},
function(){
const chestling_iso = (() => {
  // かみつき宝箱　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    m: "#981859", p: "#ff90b5", u: "#ffcedc", J: "#aa5128",
    j: "#482333", r: "#de4180"
  };
  const jaws = { x: -1, y: 2, rows: [
    ".......................................................K.",
    ".....................................................KKjK",
    "...................................................KKKKjK",
    ".................................................KKKKKKjK",
    "...................................K...........KKKKKKKKjK",
    ".................................KKJKK.......KKKKKKKKKKjK",
    "...............................KKJJJJJKK...KKKKKKKKKKKKjK",
    ".............................KKJJJJJJJJJKKKKKKKKKKKKKKKjK",
    "...........................KKJJJJJJJJJJJJKKKKKKKKKKKKKKjK",
    ".........................KKJJJJJJJJJJJJKKKKKKKKKKKKKKKKjK",
    ".......................KKJJJJJJJJJJJJKKKKKKKKKKKKKKKKKKjK",
    ".....................KKJJJJJJJJJJJJKKKKKKKKKKKKKKMKKKKKjK",
    "...................KKJJJJJJJJJJJJKKKKKKKKKKKKKKMMCMKKKKjK",
    ".................KKJJJJJJJJJJJJKKKKKKKKKKKKKKMMMMWCMKKKjK",
    ".............KKKKJJJJJJJJJJJJKKKKKKKKKKKKKKKMMMMWCCMKKGHK",
    "...........KKKKKKJJJJJJJJJJKKKKKKKKKKKKKKKCMMMMMWCCCYYGHK",
    ".........KKKKKKKKKKJJJJJJKKKKKKKKKKKKKKKMMWMMMMMCCCCGGOHK",
    ".......KKKKKKKKKKKKKKJJKKKKKKKKKKKKKKKKMMMCCMMMWCCGGOOHHK",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMWCCCMYCGGOOHHGHK",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKCMMMMMWCCCYGGOOHHGGGHK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMWCMMMWCCCjGOOHHHYGGGHK",
    "KjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMWCCMMMCCjjjOHHHHHYGGGHK",
    "KHOKKKKKKKKKKKKKKKKKKKKKKKKKCKMMMMWCCCYYjjGOjHHHOOHYGGGHK",
    "KHOOOKKKKKKKKKMMMMMMMKKKKKKKWMMMMMCCCCjjYYGOjHOOJJHYGGGHK",
    "KHOOGOOKKKKKKKMMMMMMMMMMMMMMCCMMMWCCjjYYYYGOjOJJJJHYGGGHK",
    "KHOOGOOHKKKKKKMMMMMMMMMMMMMWCCCMYCjjYYYYGGGOjJJJHHHYGGGHK",
    "KHOOGOOjjHKKKMMMMMMMMMMMMMMWCCCYjjYYYYGGGGGOjJHHOOHYGGGHK",
    "KHOOGOOJJjjHKMMMMMMMMMMMMMWCCCGGjOYYGGKKKGGOjHOOJJHYGGGHK",
    "KHOOGOOHHJJjjHMMMMMMMMMMMMCCGGOOjOGGGKKKKGGOjOJJJJHYGGGHK",
    "KHOOGOOHHHHJJjjOMMMMMMMMYYGGOOHHjOGGKKKKKGGOjJJJHHHYGGGHK",
    "KHOOGOOHHHHHHJJOOOMMMMYYGGOOHHHHjOGGKKKKGGOOjJHHOOHYYYGHK",
    "KHOOGOOHHHHHHHHOOGOOMOGGOOHHHHOOjOGGKKKKOOjjjHOOJJYYGGOHK",
    "KHOOGOOHHHHHHHHOOGOOjOOOHHHHOOJJjOGGGKKKjjjjOOJJYYGGOOHHK",
    "KHOOGOOHHHHHHHHOOGOOJOHHGGHOJJJJjOGGOKjjjjOOJJYYGGOOHHjjK",
    "KHOOGOOjjHHHHHHOOGOOHHYGGGHJJJHHjOOOjjjjOOJJYYGGOOHHjjjK.",
    "KHOOGOOJJjjHHHHOOGOOHHYGGGHJHHOOjOjjjjOOJJYYGGOOHHjjjKK..",
    "KHOOGOOHHJJjjHHOOGOOHHYGGGHHOOJJjjjjOOJJYYGGOOHHjjjKK....",
    "KHOOGOOHHHHJJjjOOGOOHHYGGGHOJJJJjjOOJJYYGGOOHHjjjKK......",
    "KHOOGOOHHHHHHJJOOGOOHHYGGGHJJJHHOOJJYYGGOOHHjjjKK........",
    "KHJOGOOHHHHHHHHOOGOOHHYGGGHJHHOOJJYYGGOOHHjjjKK..........",
    "KjHJJOOHHHHHHHHOOGOOjHYGGGHHOOJJYYGGOOHHjjjKK............",
    ".KjjHJJjjHHHHHHOOGOOJHYGGGHOJJYYGGOOHHjjjKK..............",
    "..KKjjHJJjjHHHHOOGOOHHYGGGHJYYGGOOHHjjjKK................",
    "....KKjjHJJjjHHOOGOOHHYGGGYYGGOOHHjjjKK..................",
    "......KKjjHJJjjOOGOOHHYGYYGGOOHHjjjKK....................",
    "........KKjjHJJOOGOOHHYYGGOOHHjjjKK......................",
    "..........KKjjHJOGOOHOGGOOHHjjjKK........................",
    "............KKjjHJOOjOOOHHjjjKK..........................",
    "..............KKjjHJJOHHjjjKK............................",
    "................KKjjHHjjjKK..............................",
    "..................KKjjjKK................................",
    "....................KKK.................................."
  ] };
  const lid = { x: -2, y: -1, rows: [
    "...........................................KKKKKKKKKK......",
    "........................................KKKGGGGGGGGYYKK....",
    "......................................KKGYYYYYGGGGGGGGGK...",
    "....................................KKGGGWHYHYYWWYGGGGGGK..",
    "..................................KKWGYYYYYYOHHYGWYGGGGGGK.",
    "................................KKHGJJOOOOOOHHJHHGGYGGGGGK.",
    "..............................KKJJJJOOOOOOHHJJJJJHGYYGGGGK.",
    "............................KKJJJJOOOOOOHHJJJJJJJHHGYGGGOK.",
    "..........................KKJJJJOOOOOOHHJJJJJJJJHHHGYGOOOK.",
    "........................KKJJJJOOOOOOHHJJJJJJJJHHJJHGGOOOOK.",
    "......................KKJJJJOOOOOOHHJJJJJJJJHHJJJJHOGOOOOK.",
    "....................KKJJJJOOOOOOHHJJJJJJJJHHJJJJHHHOGOOOOK.",
    "..................KKJJJJOOOOOOHHJJJJJJJJHHJJJJHHHHHOGOOOOK.",
    "................KKJJJJOOOOOOHHJJJJJJJJHHJJJJHHHHHHHOGOOOOK.",
    "..............KKJJJJHOHOOOHHJJJJJJJJHHJJJJHHHHHHHHHOGOOOOK.",
    "...........KKKJJGHYYYYYHHHJJJJJJJJHHJJJJHHHHHHHHJJHOGOOOOK.",
    ".........KKGGGGGYYYYYYYYGHHJJJJJHHJJJJHHHHHHHHJJHHHOGOOOOK.",
    ".......KKGYYYYYYYWWYYYGGGGGHJJHHJJJJHHHHHHHHJJHHHHHOGYYOGOK",
    "......KGYHHHHHGGGGGWWGGGGGGHHHJJJJHHHHHHHHJJHHHHHHHYYYGGGOK",
    ".....KYHHGYYYGHHGGGGGYYGGGGGHJJJHHHHHHHHJJHHHHHHHYYOYGOGOOK",
    "....KHHYYYOOOOOGHHGGOGYGGGGGHJHHHHHHHHJJHHHHHHHYYOGGGHOOOK.",
    "...KHYOHHHJJJHHOOGHHGGGYGGGGHHHHHHHHJJHHHHHHHYYOGGGGOOOKK..",
    "..KOYHHHJJJOOOJHHOGGHOGYGGOOHHHHHHJJHHHHHHHYYOGGGGOOOKK....",
    ".KKYOHJOOOOJJJOOJHHOGHGYOOOOHHHHJJHHHHHHHYYOGGGGOOOKK......",
    "KOGOOjjJJJJJJJJJOOHHGHOGOOOOHHJJHHHHHHHYYOGGGGOOOKK........",
    "KOOGGYHjjJJJJJJJJJJHOGHGOOOOHJHHHHHHHYYOGGGGOOOKK..........",
    "KOOOYGOOHjjJJJJJJJJHOGOGOOOOHHHHHHHYYOGGGGOOOKK............",
    ".KOOOHOGGOHjjJJJJJJJOOGGOOOOHHHHHYYOGGGGOOOKK..............",
    "..KKOOOOOGGOHjjJJJJJHOGGOOOOHHHYYOGGGGOOOKK................",
    "....KKOOOOOGGOHjjJJHHOGGOOOOHYYOGGGGOOOKK..................",
    "......KKOOOOOGGOHjjHHOGGOOOYYOGGGGOOOKK....................",
    "........KKOOOOOGGOHjjOGGOYYOGGGGOOOKK......................",
    "..........KKOOOOOGYOHOGYYYGGGGOOOKK........................",
    "............KKOOOYGOGYYOYGOGOOOKK..........................",
    "..............KKOOHOOGGGGHOOOKK............................",
    "................KKOOOOGGOOOKK..............................",
    "..................KKOOOOOKK................................",
    "....................KKKKK.................................."
  ] };
  const fangs = { x: 20, y: 17, rows: [
    ".................................KK.",
    "...............................KKWWK",
    ".............................KKWWWWK",
    "...........................KKCCWWWK.",
    ".........................KKWKCCWWWK.",
    ".......................KKWWWKKCCWCK.",
    "......................KCWWWK.KCCWCK.",
    "...................KKKCCWWWK..KCWK..",
    ".................KKWWKCCWWWK...KCK..",
    "...............KKWWWWKKCCWCK...KCK..",
    ".............KKCCWWWK..KCWCK....K...",
    "...........KKWKCCWWWK..KCCK.........",
    ".........KKWWWKKCCWCK...KCK.........",
    "........KCWWWK.KCCWCK....K..........",
    ".....KKKCCWWWK..KCWK................",
    "...KKWWKCCWWWK...KCK................",
    ".KKWWWWKKCCWCK...KCK................",
    "KCCWWWK..KCWCK....K.................",
    "KCCWWWK..KCCK.......................",
    ".KCCWCK...KCK.......................",
    ".KCCWCK....K........................",
    "..KCWK..............................",
    "...KCK..............................",
    "...KCK..............................",
    "....K..............................."
  ] };
  const tongue = { x: 31, y: 18, rows: [
    "........KKKK....................",
    "......KKmmmmKKKK................",
    "....KKmmrrrmmmmmK...............",
    "..KKmmrrrpppprrmmKK.............",
    ".KmmppppppppppprmmmK............",
    "KmrrrppppppppppuprmmK...........",
    ".KmrrmmmmmmpppppuprmK...........",
    "..KmmrrrrppmppppuprmmK..........",
    "...KmmmrrrrpmmpppurrmK..........",
    "....KmmmmrrrrpmppuprmK..........",
    ".....KKmmmmrrpmppuprmK..........",
    ".......KKmmrrrpmpuprmmK.........",
    ".........KmmrrpmpppprmK.........",
    "..........KmrrrmpppprmK.........",
    "..........KmmrrppppppmmK........",
    "..........KmmrrrppppprmmK...KKK.",
    "..........KmmrrrrppppprmmKKKmmmK",
    "...........KmmrrrrpppprrmmmrrrmK",
    "...........KmmrrrrppppuuuupppmmK",
    "............KmmrrrrpppuuuupprmK.",
    ".............KmmrrrrppppppprmmK.",
    "..............KmmrrrrrrppprrmmK.",
    "...............KmmmrrrrrrrrmmK..",
    "................KmmmrrrrmmmmK...",
    ".................KmmmmmmmmKK....",
    "..................KKKmmmmK......",
    ".....................KKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 22, 1, 1);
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
    const t = frame % 40;
    const lift = [0,0,0,0,2,5,9,12,13,13,12,11,12,13,13,12,11,12,13,12,9,4,0,2][t] || 0;
    paint(jaws);
    if (lift>5) {
      each(tongue,(x,y,c) => {
        const dx = Math.round((y-23)*.1*Math.sin(t*Math.PI/4));
        dot(x+dx-1,y+Math.max(0,11-lift),c);
      });
      paint(fangs,0,-lift);
    }
    paint(lid,0,-lift);
    return canvas;
  };
})();
return chestling_iso;
},
function(){
const otter_iso = (() => {
  // 貝を抱くラッコ　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", O: "#ca7026",
    H: "#733828", b: "#2a56ae", c: "#258ee8", w: "#dec0a1",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const back = { x: -3, y: -5, rows: [
    "......................KK....................................",
    ".....................KKKKKK.................................",
    "....................KKjjKKKK................................",
    "...................KKjjjjjjKK...............................",
    "...................KKHTTJJJjKK..............................",
    "..................KKjJJjJJjJjKK.............................",
    "..................KKjJJJOJjJjKK.............................",
    "..........KK......KKjJJJOJJjJjKK............................",
    ".........KKKKKK...KKjJJJjJJjJHjKK...........................",
    "........KKjjKKKK..KKjJJJJJJJJJjjKK..........................",
    ".......KKjjjjjjKK.KKjjOOOOJJJHHjKK..........................",
    ".......KKHTTJJJjKKKOOOOOOOOOJJJjjKK.........................",
    "......KKjJJjJJjJjOOOTOOOOOOOOOJJJKK.........................",
    "......KKjJJJOJjJOOTOOOTOOOOOOOOOJJJKKKKK....................",
    "......KKjJJJOJOOOTOOTOOOTJJJJJJJJJJJJJJJKKK.................",
    "......KKjJJJjJOOOOOTOOJJJJJJIIIIIIIIIIIIIJJKK...............",
    "......KKjJJJJOOOOOOOJJJJJJIIFFFFFIIIIIIIIIIJJKK.............",
    "......KKjjJJOOOOOOJJJJJwIIIFFFFFFFFFFFFIIIIIIJJK............",
    ".......KKjjHOOOOOJJJJJIIIFFFFFFFFFFFFFFFIIIIIIIJK...........",
    "........KKjjOOOOJJJJTTIIFFFFFFFFFFFFFFFFFIIIIIIIJK..........",
    ".........KKJJOOJJJTTIIIFFFFFFFFFFFFFFFFFFFIIIIIIIJK.........",
    ".........KKJJJHJJTJwIFFFFFFFFFFFFFFFFFFFFFFIIIIIIJJKK.......",
    "..........KJJJJJTJwIFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIJJJK......",
    ".....K....KJJJJTJJwFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIJJJJKK....",
    "...KKKKK..KJJHTJJJwIFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIJJJJJHK...",
    "..KKKjKKKKKJJHJJJJwIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIJJJJJJK...",
    ".KKjjHjjKKKJHHHJJJwIIIIIFFFFFFFFFFFFFFFFFFFFIIIIIIOJJJJJHK..",
    "KKjHJHHHjjKKJHHJJJwwIIIIIFFFFFFFFFFFFFFFFFFFIIIIIJOJJJJJHHK.",
    "KKjHHJHHHjjjJHHJJJwwIIIIIIIFFFFFFFFFFFFFFFFIIIIIIJJJJJJJHHK.",
    ".KKjHHOHHHjjHHHHJJJwwIIIIIIIIFFFFFFFFFFFFFIIIIIIJOJJJJJJHHK.",
    ".KKjHHJOOHHHjHHHHJJJwwIIIIIIIIIFFFFFFIIIIIIIIIIJJJJJJJJJHHHK",
    ".KKjjHHJHOOHHHHHHHJJJwwwIIIIIIIIIIIIIIIIIIIIIwJJJJJJJJJHHHHK",
    "..KKjjHHJJHHHHHHHHHJJJwwwwIIIIIIIIIIIIIIIIIwwJJJJJJJJJJHHHHK",
    "...KKjjHHHJJHHHHHHHJHJJwwwwwIIIIIIIIIIIIIwwwJJJJJJJJJJJHHHjK",
    "....KKKjjHHHJHHHHHHHJJHJJJwwwwwwwwwwwwwwwJJJJJJJJJJJJJHHHHjK",
    ".....KKKjjHHHHHHHHHHHHJHHJJJJwwwwwwwwwJJJJJJJJJJJJJJJHHHHHjK",
    ".......KKjjjHHHHHHHHHHHJJHHJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHjjK",
    "........KKKjjjHHHHHHHHHHHJJJHHJJJJJJJJJJJJJJJJJJJJJHHHHHHjK.",
    ".........KKKKjjjHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJHHHHHHjjK.",
    "...........KKKKKjjHHHHHHHHHHHHHHHHJJJJJJJJJJJJJJJHHHHHHjjjK.",
    ".............KKKKKjjHHHHHHHHHHHHHHHJJJJJJJJJJJJHHHHHHHjjjK..",
    "................KKKKKjjjjjHHHHHHHHHHHJJJJJJJHHHHHHHHHjjjK...",
    "..................KKKKKKKKKjjjjjjHHHHHHHHHHHHHHHHHHHjjjjK...",
    ".....................KKKKKKKKKKKKKKHHHHHHHHHHHHHHHjjjjKK....",
    "...........................KKKKKK..KKHHHHHHHHHHHjjjjjK......",
    ".....................................KKjjjjjjjjjjjjKK.......",
    ".......................................KKKjjjjjjKKK.........",
    "..........................................KKKKKK............"
  ] };
  const head = { x: 34, y: 2, rows: [
    ".....KKKKK.....................",
    "....KOTOOJK....................",
    "...KTTTTOOJK...................",
    "..KTTTTTTOOJK..................",
    ".KOTTTTHOOOJHKKKKKKK...........",
    ".KOTTHHHHHJOOOOOOOOJKKK........",
    ".KOOHHHHOOOOOOOOOOOOJJJK.......",
    ".KOOHHHOOOOTTTTOOOOOOJJJK......",
    ".KJJHHOOTTTTTTIIITTOOOJJJK.....",
    "..KJJOTTTTTTTTTTTIIIOOJJJJK....",
    "...KOTTTTTTTTTTTTTTTIIJJJJJKK..",
    "..KOOTFFTTTTTTTTTTTTTTIJJJJHJK.",
    "..KOTFFKKFTTTTTTTTTTTTTIJJJJJK.",
    ".KOTFFKKWKFTTTTTTTTTTTTIIJJJHHK",
    ".KOFFFKKKKFFFTTTFFFTTTTTIIJJHHK",
    "KJOFFFKHHKFFFFFFFFFFFTTTIIJJHjK",
    "KOIFFFFWWWWKKKKKFFFFFFFTTIIJHjK",
    "KOFFPPWWWWKKWKKKFFFFKKFFFIIJHjK",
    "KJFFOOWWWWKKKKKWWWFKKWKFFIIHHjK",
    "KJFFFWOOWWWKKKWWWWWWKKKFFIIHHjK",
    "KJIFFFWWHWWWKWWWWWWWHHKFIIIHHjK",
    "KJJFFFWWWHHHHWWWWWWWKKFFIIHHjjK",
    "KJJFFFFWWWWWWHWWWWOWPPPPIIHHjjK",
    "KJJJFFFFFFFWWHHHHWWOOPPPIHHjjjK",
    ".KJJJFFFFFFFFWWWWWFFFFIIHHHjjK.",
    ".KJJJJFFFFFFFFFFFFFFFIIHHHjjjK.",
    "..KJJJJFFFFFFFFFFFFFIIHHHjjjK..",
    "..KJJJJJJIFFFFFFFIIIHHHHjjjjK..",
    "...KJJJJJJJJIIIIIJHHHHHjjjjK...",
    "....KHJJJJJJJJJJHHHHHHjjjjK....",
    ".....KHHHHHHHHHHHHHHjjjjjK.....",
    "......KHHHHHHHHHHHjjjjjjK......",
    ".......KjjjHHjjjjjjjjjjK.......",
    "........KKKjjjjjjjjjKKK........",
    "...........KKKKKKKKK..........."
  ] };
  const farPaw = { x: 15, y: 6, rows: [
    ".....KKKKK.....",
    "....KOTOOJK....",
    "...KTTTTOOOK...",
    "..KTTTTTTTOJK..",
    ".KTTTTTTTOOJHK.",
    ".KTTTTTTOOOJHK.",
    "KOOTTTTOOOJJHjK",
    "KOOOOOOOOOJJHjK",
    "KJOOOOHHOJJHHjK",
    ".KJOOOOJHHHHjK.",
    ".KJJJJJJJHHjjK.",
    "..KHJJJHHHjjK..",
    "...KHHHHjjjK...",
    "....KjjjjjK....",
    ".....KKKKK....."
  ] };
  const clam = { x: 18, y: 11, rows: [
    ".......KKKK...........",
    ".....KKbcbbKKKK.......",
    "...KKbbWWcbbbcbK......",
    "..KbbbcdndcbWWcbK.....",
    "..KbcbcdndccdndcbKK...",
    ".KbWWccddnccnddbbcbK..",
    ".KcddncddncdndccWWcbK.",
    "KbbcddcddccdnbccnddcK.",
    "KbbcddccdcdnccdnddcbK.",
    ".KbbcdccccdccnncccbbbK",
    ".KbbccccccccccccWWcbbK",
    "..KbbcccccccnnnndddcK.",
    "..KbbccccdnnddddddcbK.",
    "...KbbccddddddddccbK..",
    "...KbbcccccdcccbbKK...",
    "....KKcccccbbbKKK.....",
    "......KbbbbKKK........",
    ".......KKKK..........."
  ] };
  const paw = { x: 23, y: 22, rows: [
    ".....KKKKKKK........",
    "...KKOOOOOOJKK......",
    "..KOTTTTTOOOJJK.....",
    ".KOTTTTTTTTOJJJK....",
    ".KOTTTTTTOOTTJJKK...",
    "KOOTTTTOOOOJJJJHjKK.",
    "KOHHHHOOOOJJJJHjjjjK",
    "KJJOOOOOJJJJJJHjjjjK",
    ".KJHHHHJJJJJHHjjjjjK",
    ".KJJJJJJJJJHHjjjjjK.",
    "..KHHJJHHHHjjjjjjjK.",
    "...KKjjjjjjjjjjjjjK.",
    ".....KKKjjjjjjjjKK..",
    "........KKjjjKKK....",
    "..........KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 23, 1, 1);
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
    const t = frame % 32;
    const bob = Math.round(1.5*Math.sin(t*Math.PI/16));
    const tap = [0,0,1,3,4,2,0,0,2,4,2,0][t] || 0;
    paint(back,0,bob);
    paint(head,0,bob);
    paint(farPaw,Math.floor(tap/2),bob-tap);
    paint(clam,0,bob+(t===5||t===10?1:0));
    paint(paw,-Math.round(tap*.75),bob-tap);
    return canvas;
  };
})();
return otter_iso;
},
function(){
const wingboots_iso = (() => {
  // 風切りの靴　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    Z: "#10959a", X: "#3bd7bf", J: "#aa5128", j: "#482333",
    z: "#9cffe7", Q: "#0b5263"
  };
  const boot = { x: 12, y: -1, rows: [
    "........KKKKKKKKKKKKK...........................",
    ".....KKKzzzzzzzzzzzzzKKK........................",
    "...KKzzzXXQQQQQQQQQXXzzzKK......................",
    "..KzzXQQQKKKKKKKKKKKQQQXzzK.....................",
    ".KzzQQQKKKKKKKKKKKKKKKQQQzzK....................",
    "KzzQQKKKKKKKKKKKKKKKKKKKQQzzK...................",
    "KXXQQKKKKKKKKKKKKKKKKKKKQQXXK...................",
    "KXXzQKKKKKKKKKKKKKKKKKKKQQXXK...................",
    "KZXXzzQKKKKKKKKKKKKKKKQzzXXQK...................",
    "KZZXXXzzQKKKKKKKKKKzzzzXXXQQK...................",
    "KZZXXXXXzzzzzzzzzzzXXXXXZZQQK...................",
    "KZZXXXXzzzzzXXXXXXXXXZZZZZQQK...................",
    "KZZXXXXXXXXXXXXXXXXXZZZZZZQQK...................",
    "KZZXXXXXXXXXXXXXXXGGYYGOZZJJK...................",
    ".KZJJXXXXXXXXXXXXGGHHHGOJJHHHK..................",
    ".KHHHJJJJXXXXXXXYGHHHHGOHHHHK...................",
    ".KQHHHHHHJJJJZZZGGHGGGGOHHQQK...................",
    ".KQZXHHHHHHHHJJJGGHHHGOZQQQK....................",
    ".KQZXXXXXHHHHHHHHGGGGOZZQHHK....................",
    ".KQZXXXXXXXXXHHHZZHHZZZHHYYHK...................",
    ".KQZXXXXXXXXXXXXZHGGHHHYYHHK....................",
    ".KQZXXXXXXXXXXXXZGGHYYYGHHHK....................",
    ".KQZXXXXXXXXXXXXZGGYHHHHGHHHK...................",
    ".KQZZXXXXXXXXXXXZZHHZZZHHYYHK...................",
    ".KQZZXXXXXXXXXXZZHGGHHHYYHHK....................",
    ".KQZZXXXXXXXXXXZZGGHYYYGHHHKK...................",
    ".KQZZXXXXXXXXXXZZGGYHHHHGGGHHK..................",
    ".KQZZXXXXXXXXXXZZZHHHHZZHHHYYHK.................",
    ".KQZZXXXXXXXXXZZZZQHGGHHHYYHHKK.................",
    ".KQZZXXXXXXXXXZZZZQGGHYYYGHHHQQK................",
    ".KQZZXXXXXXXXXZZZZQGGYHHHHGGGHHQKK..............",
    ".KQZZXXXXXXXXZZZZZQQHHHHZZHHHYYHQQKKK...........",
    ".KQZZXXXXXXXXZZZZZQQQHGGHHHYYHHQQQQQQKK.........",
    "KjQZZXXXXXXXXXZZZZZQQGGHYYYGHHHQQQQQQQQKKK......",
    "KjQZZXXXXXXXXXXZZZZQQGGYHHHHGGGHZZZZZZZQQQKK....",
    "KjQZZXXXXXXXXXXZZZZZQQHHQZQZHHHXXXXXXXXXZZQQK...",
    "KJGGZZZXXXXXXXXXZZZZZQQQQZZZZZXXzzzzzzzXXXZZQK..",
    "KOOOGGOZZXXXXXXXXZZZZZQQZZZZZQXWWWWXXXXXXXXXZK..",
    "KJOOOOGGGOZZXXXXXXZZZZQZZZZQQzzXXXXXXXXXXXXZZZK.",
    "KJQQOOOOOGGOZZZXXXZZZZZZZZQXzXXXXXXXXXXXXXZZZZK.",
    "KOJJQQQOOOOGGGZZZXXXXZZZZQXXXXXXXXXXXXXXXZZZZZQK",
    "KJOOJJJJQQOOOOGGZZZZZXXZQZZZXXXXXXXXXXXZZZZZZZQK",
    "KJJOOOJJJJJJOOOOGGZZZZZQZZZZZZZXXXXZZZZZZZZZZZQK",
    "KjJJJOOOJJJJJJOOOOGGZZQZZZZZZZZZZZZZZZZZZZZZZQK.",
    "KjjjJJJOOOJJJOOOOOOOGGZZZZZZZZZZZZZZZZZZZZZZQOK.",
    ".KjjjJJJJOOOOJJJOOOOOOGYYZZZZZZZZZZZZZZZZZZOGOOK",
    "..KKjjjJJJJjJJJJJJOQOOOOGYYYYZZZZZZZZZZZZOGGOOjK",
    "....KKjjjJjjjjJJJJJJOQOOOOOGGYYYYYYYYGGGGGOOOJjK",
    "......KKjjjjjjjjJJJJJJOOOOOOOOOGGGGGGOOOOOOOJjjK",
    "........KKjKKKKjjjJJJJJJOOOOOOOOOOOOOOOOOOJJjjK.",
    "..........K....KjjjjjJJJJJOOOOOOOOOOJOOOJJjjjK..",
    "................KKjjjjjjJJJJJJJOOOOOOJJJjjjjK...",
    "..................KKjjjjjjjJJJJJJJJJJjjjjjjK....",
    "....................KKjjjjjjjjJJJjjjjjjjjKK.....",
    "......................KKKKjjjjjjjjjjjKKKK.......",
    "..........................KKjjjjjjjKK...........",
    "............................KKKKKKK............."
  ] };
  const wing0 = { x: -9, y: 18, rows: [
    ".KKKKK..........KKKKKK............",
    "KBBBBBKKKKKKKKKKBBBBBBKK..........",
    ".KBBWWWWWBBBBBBBCWWWWCBBKK........",
    ".KBBCWWWWWWWWWWWWWWWWWWCBBKK......",
    "..KBBCCWWWWWWWWWWWWWWWWWWCBBKK....",
    "..KBBBCCWWWWWWWWWWWWWWWWWWCCBBK...",
    "...KBBBCCCWWWWWWWWWWWWWWWWWCCBK...",
    "....KBBBBCCCWWWWWWWWWWWWWWWWCBBK..",
    ".....KKBBBCCCCCCCCCCBBBWWWWWCCBK..",
    ".......KKBBBCCCCBBBBWWWBBWCWWCBBK.",
    ".........KKBBBBBWWWWWWWWWBBCCCBBK.",
    "..........KKKBWWWWWWWWWWWWWCCCBBK.",
    "........KKBBWWWWWWWWWWWWWWWWCCCBK.",
    ".......KBBBBBCCCWWWWWWBBBBBCCCCBBK",
    "........KKBCCCCCCCCBBBWWWWCCCCCBBK",
    "..........KKKBBBBBBBWWWWWCCCCCBBBK",
    ".............KKKKBWWWWWWCCCCBBBBBK",
    ".............KKBWWWWWWWCCCBBBBBKK.",
    "............KBBBCCCWWWCCBBBBKKK...",
    ".............KKBBBBCCCBBBBKK......",
    "...............KKKKBBBBKKK........",
    "...................KKKK..........."
  ] };
  const wing1 = { x: -8, y: 16, rows: [
    ".KKK.............................",
    "KBBBKKKKK........................",
    "KBBBWWWWWKKKKKKKKKKKKK...........",
    ".KBBCWWWWWWWWWWWWCCCCCK..........",
    ".KBBBCWWWWWWWWWWWWWWWCCKK........",
    "..KBBBCCWWWWWWWWWWWWWWWCBKK......",
    "..KBBBBCCWWWWWWWWWWWWWWWWCBKK....",
    "...KBBBBCCWWWWWWWWWWWWWWWWCBBK...",
    "....KKBBBCCCWWWWWWWWWWWWWWWCBBK..",
    "......KKBBCCCCCCCCCCCCCCWWWCBBK..",
    "........KBBBCCCCCCBBBBWWWCWWCBBK.",
    ".........KKBBBBBBBWWWWBBWWCCCBBK.",
    ".........KKKBWWWWWWWWWWWBBWCCBBBK",
    ".......KKBBWWWWWWWWWWWWWWWWWCBBBK",
    "......KBBBCCCCCWWWWWWWBBCCCCCCBBK",
    ".......KKBBBBCCCCCCCBBCCBBCCCCBBK",
    ".........KKKBBBBBBBBCWWWWCCCCCBBK",
    "............KKKKBWWWWWWWCCCCBBBBK",
    "...........KKBWWWWWWWWWCCCBBBBBBK",
    "..........KBBBBCCWWWWCCCBBBBBBKK.",
    "...........KKBBBBBCCCCBBBBKKKK...",
    ".............KKKKBBBBBKKKK.......",
    ".................KKKKK..........."
  ] };
  const wing2 = { x: -7, y: 14, rows: [
    ".KK.............................",
    "KBBKKKK.........................",
    "KBBBWWWKKKK.....................",
    ".KBBCWWWWWWKKKKKKKKKK...........",
    ".KBBBCWWWWWWWWWWWBBBBKK.........",
    ".KBBBBCCWWWWWWWWWWWWWCBK........",
    "..KBBBBCCWWWWWWWWWWWWWWBKK......",
    "..KBBBBCCCWWWWWWWWWWWWWWWBKK....",
    "...KBBBBCCCCWWWWWWWWWWWWWWBBK...",
    "....KKBBBCCCCCCWWWWWWWWWWWCBBK..",
    "......KKBBCCCCCCCCCCWWWWWWWCBK..",
    "........KKBBBBBBBBBBBCCWWWWCBBK.",
    "........KKKBBBCWWWWWWBBWCWWCBBK.",
    "......KKBBBBWWWWWWWWWWWBBCCCBBK.",
    ".....KBBBBWWWWWWWWWWWWWWWWCCCBBK",
    "......KKBCCCWWWWWWWWWWWWWWWCCBBK",
    "........KKBBCCCCWWWWBBBCCCCCCBBK",
    "..........KKKBBBBBBBWWCBBCCCCBBK",
    "............KKKBWWWWWWWWCCCCCBK.",
    "..........KKBWWWWWWWWWCCCCCBBBK.",
    ".........KBBBCCCWWWWCCCCBBBBBBK.",
    "..........KKBBBBCCCCCBBBBBBBKK..",
    "............KKBBBBBBBBBBKKKK....",
    "..............KKKBBBKKKK........",
    ".................KKK............"
  ] };
  const wing3 = { x: -5, y: 12, rows: [
    ".KK...........................",
    "KBBKK.........................",
    "KBBBBKKK......................",
    "KBBWWWBBKKKKKK................",
    ".KBCWWWWWWBBBBKKKKKK..........",
    ".KBBCWWWWWWWWWWWBBBBK.........",
    ".KBBBCWWWWWWWWWWWWWWCK........",
    ".KBBBCCCWWWWWWWWWWWWWCKK......",
    "..KBBBCCCWWWWWWWWWWWWWCBK.....",
    "...KKBBCCCWWWWWWWWWWWWWCBK....",
    ".....KBBCCCCCWWWWWWWWWWWBBK...",
    "......KKBBCCCCCCCCWWWWWWWBBK..",
    "........KBBBBBCCCCCCCWWWWCBK..",
    ".......KKKBBBCBBBBBBWWWWWWBBK.",
    ".....KKBBWWWWWWWWWWWBBWWCWBBK.",
    "....KBBBCCCWWWWWWWWWWWBBCCBBK.",
    ".....KKBBBCCCWWWWWWWWWWWWCCBBK",
    ".......KKBBBCCCWWWBBBWWWWCCBBK",
    ".........KKBBBBBBBCCCBBCCCCBBK",
    "........KKKKBBBBWWWWWWCCCCCBBK",
    ".......KBBBWWWWWWWWWWCCCCCCBK.",
    "........KBBCCWWWWWWCCCCCCBBBK.",
    ".........KKBBCCWWCCCCCBBBBBBK.",
    "...........KKBBCCCBBBBBBBKKK..",
    ".............KKBBBBKKKKKK.....",
    "...............KKKK..........."
  ] };
  const wing4 = { x: -4, y: 10, rows: [
    ".K...........................",
    "KBKK.........................",
    "KBBBKK.......................",
    "KBBWWBKK.....................",
    ".KBCWWWWKKKK.................",
    ".KBBCWWWWWWBKKKKK............",
    ".KBBCCWWWWWWWWBBBKKK.........",
    ".KBBBCCWWWWWWWWWWWBBK........",
    "..KBBBCCWWWWWWWWWWWWCK.......",
    "...KBBCCCWWWWWWWWWWWWCKK.....",
    "....KBBCCCWWWWWWWWWWWWCBK....",
    ".....KBBCCCCWWWWWWWWWWWCBK...",
    "......KKBBCCCCCWWWWWWWWWBBK..",
    "........KBBBBBCCCCCWWWWWCBBK.",
    "....KKKKBBBBCWBBBBBCCWWWWCBK.",
    "...KBBBBWWWWWWWWWWWBWWWWWCBK.",
    "....KBBCCCWWWWWWWWWWBBWCWCBBK",
    ".....KKBBCCCWWWWWWWWWWBCCCBBK",
    ".......KKBBCCCWWWWWWWWWWCCBBK",
    ".........KKBBBBBBBBBWWWWCCBBK",
    ".......KKKKBBBBWWWWCBBCCCCBBK",
    "......KBBBWWWWWWWWWWWCCCCCBBK",
    ".......KBBCCWWWWWWWCCCCCCCBK.",
    "........KKBBCCWWWCCCCCCBBBBK.",
    "..........KKBBCCCCBBBBBBBBBK.",
    "............KKBBBBBBBKKKKKK..",
    "..............KKKKKKK........"
  ] };
  const wing5 = { x: -2, y: 8, rows: [
    ".K.........................",
    "KBKK.......................",
    "KBBBK......................",
    "KBWWBK.....................",
    "KBCWWWKK...................",
    "KBBCWWWWKK.................",
    "KBBCCWWWWWKKK..............",
    "KBBBCCWWWWWWWKKKK..........",
    ".KBBCCWWWWWWWWWBBKK........",
    "..KBBCCWWWWWWWWWWCBK.......",
    "...KBCCCWWWWWWWWWWWCK......",
    "....KBCCCWWWWWWWWWWWCKK....",
    ".....KBCCCCWWWWWWWWWWCBK...",
    "......KBCCCCCWWWWWWWWWCBK..",
    "...KKKKKBBBBBCCCWWWWWWWBBK.",
    "..KBBBBBBBBWWBBBBBWWWWWCBBK",
    "...KBBWWWWWWWWWWWWBCWWWCCBK",
    "....KCCCWWWWWWWWWWWBCWWCCBK",
    ".....KKCCCWWWWWWWWWBWCWCCBK",
    ".......KBCCCWWWWWWWWBCCCCBK",
    "........KBBBBBBWWWWWWWCCCBK",
    ".....KKKKBBBBWWBBBCWWWCCBBK",
    "....KBBBWWWWWWWWWWBBCCCCBBK",
    ".....KBBCCWWWWWWWWWCCCCCBBK",
    "......KKBBCCWWWWCCCCCCCCBK.",
    "........KKBBCCCCCCCBBBBBBK.",
    "..........KKBBBBBBBBBBBBBK.",
    "............KKKKKKKKKKKKK.."
  ] };
  const wing6 = { x: -1, y: 7, rows: [
    ".K........................",
    "KBKK......................",
    "KBBBK.....................",
    "KBBWBKK...................",
    "KBBCWWBKK.................",
    "KBBBCWWWBKK...............",
    "KBBBCWWWWWBKKK............",
    "KBBBBCWWWWWWWBKKK.........",
    ".KBBBCCWWWWWWWWBBKK.......",
    "..KBBBCCWWWWWWWWWCBK......",
    "...KBBCCWWWWWWWWWWWCK.....",
    "....KBBCCWWWWWWWWWWWCK....",
    "....KBBBCCCWWWWWWWWWCBK...",
    ".....KBBBCCCCWWWWWWWWCK...",
    "..KKKKKBBBCCCCCWWWWWWCBK..",
    ".KBBBBBBBBBBBBCCCWWWWWCBK.",
    "..KBBCWWWWWWWWBBBCCWWWCBBK",
    "...KBBCWWWWWWWWWWBWWWWWCBK",
    "....KKBBCWWWWWWWWWBWCWWCBK",
    "......KBBCCWWWWWWWWBCCWCBK",
    "....KKKKBBBBBBWWWWWWBCCCBK",
    "...KBBBBBBBBCCBBBWWWWCCCBK",
    "....KBBWWWWWWWWWCBBWWCCBBK",
    ".....KKCCWWWWWWWWWCCCCCBBK",
    ".......KBCCWWWWCCCCCCCCBBK",
    "........KBBCCCCCCCCCCCCBK.",
    ".........KKBBBBBBBBBBBBBK.",
    "...........KKKKKKBBBBBBBK.",
    ".................KKKKKKK.."
  ] };
  const wing7 = { x: 1, y: 5, rows: [
    ".K.......................",
    "KBK......................",
    "KBBK.....................",
    "KBBBKK...................",
    "KBBWBBK..................",
    "KBCBWWBK.................",
    "KBBCWWWWKK...............",
    "KBBCCWWWWWKK.............",
    ".KBBCCWWWWWWKK...........",
    ".KBBCCWWWWWWWWKK.........",
    "..KBBCCWWWWWWWWBKK.......",
    "...KBCCWWWWWWWWWWBK......",
    "...KBBCCWWWWWWWWWWCK.....",
    "....KBBCCWWWWWWWWWWCK....",
    ".KKK.KBBCCCWWWWWWWWCBK...",
    "KBBBKKBBBCCCCWWWWWWWCK...",
    ".KBBBWWWWBBCCCCWWWWWCBK..",
    "..KBCCWWWWWBBBCCCWWWWCBK.",
    "...KBCCWWWWWWWBBCCWWWCBBK",
    "....KBCCWWWWWWWWBWCWWCCBK",
    ".....KKBCCWWWWWWWBCWWCCBK",
    "..KKKKKKBCCWWWWWWWBCWCCBK",
    ".KBBBBBBBBBBBWWWWWWCCCBK.",
    "..KBBWWWWWWWWBBBWWWCCCBK.",
    "...KBCWWWWWWWWWCBWWCCCBK.",
    "....KBCCWWWWWWWWCCCCCCBK.",
    ".....KKBCCWWWCCCCCCCCBK..",
    ".......KBBCCCCCCCCCCCBK..",
    "........KKKBBBBBBBBBBK...",
    "...........KKKKKKBBBBK...",
    ".................KKKK...."
  ] };
  const wing8 = { x: 2, y: 4, rows: [
    "..K.....................",
    ".KBK....................",
    ".KBBK...................",
    ".KBWBK..................",
    ".KBCWBK.................",
    "KBBCWWWK................",
    "KBBBCWWWK...............",
    "KBBBCWWWWKK.............",
    ".KBBCCWWWWWKK...........",
    ".KBBCCWWWWWWBKK.........",
    "..KBBCCWWWWWWWBKK.......",
    "...KBCCWWWWWWWWBBK......",
    "...KBBCCWWWWWWWWWBK.....",
    "....KBCCCWWWWWWWWWCK....",
    ".KKK.KBCCCCWWWWWWWWK....",
    "KBBBKKBBBCCCWWWWWWWCK...",
    ".KBBBWWBBBBCCCWWWWWWBK..",
    "..KCCCWWWWWBBCCWWWWWCK..",
    "...KCCCWWWWWWBBCCWWWWBK.",
    "....KCCCWWWWWWWBCCWWWCK.",
    ".....KBCCWWWWWWWBWCWWCBK",
    "..KKKKKBCCWWWWWWBWCWWCBK",
    ".KBBBBBBBBBBWWWWWBWCWCBK",
    "..KBBWWWWBBCBBBWWWWCCBBK",
    "...KCCWWWWWWWWCBCWWCCBBK",
    "....KCCWWWWWWWWBCCCCCBBK",
    "....KBBCCWWWWWWCCCCCCBBK",
    ".....KBBBCCCCCCCCCCCBBK.",
    "......KBBBBBBBCCCCCCBBK.",
    ".......KKKBBBBBBBBBBBK..",
    "..........KKKKKKBBBBK...",
    "................KKKK...."
  ] };
  const brooch = { x: 15, y: 25, rows: [
    "....KKKKK....",
    "...KGYYGGK...",
    "..KYYYYYGGK..",
    ".KYYOOYOOGOK.",
    "KYYOWWYYYOGOK",
    "KYYYWWYYYOOOK",
    "KGOYYYYYGOOOK",
    "KGGGYYYGGOOHK",
    "KOGOGGGOOOHHK",
    ".KOOOOOOOHHK.",
    "..KOOOOHHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 24;
    const phase = t*Math.PI/12;
    const lift = Math.round(2*Math.sin(phase));
    paint(boot,0,lift);
    const spread = Math.round(4*Math.sin(2*phase-.4));
    const wing = [wing0,wing1,wing2,wing3,wing4,wing5,wing6,wing7,wing8][4+spread];
    paint(wing,3,lift);
    paint(brooch,3,lift);
    return canvas;
  };
})();
return wingboots_iso;
},
function(){
const compass_iso = (() => {
  // 航海用コンパス　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", o: "#ee9627"
  };
  const compass = { x: -31, y: -36, rows: [
    "............................KKKKKKK............................",
    ".........................KKKGGGGGGGKKK.........................",
    "........................KWWWWYYYYYYGGHK........................",
    ".......................KGGYYYYYYYYYYYGGK.......................",
    "......................KGGYYYYKKKKKYYYYGGK......................",
    ".....................KHGYYYKK.....KKYYYGHK.....................",
    ".....................KGGYOK.........KOYGGK.....................",
    "....................KHGYYK...........KYYGHK....................",
    "....................KHGYOK...........KOYGHK....................",
    "....................KHGYOK...........KOYGHK....................",
    "....................KHGGOOK.........KOOGGHK....................",
    "....................KHHGYOOKKKKKKKKKOOYGHHK....................",
    ".....................KHGGOHOOYYYOOOOHOGGHK.....................",
    ".....................KHHGGHOOYYYOOOOHGGHHK.....................",
    "......................KHHHHOOYYGOOOOHHHHK......................",
    "...................KKKGGGYYYYYYYYYYYGGGGGKKK...................",
    "................KKKGYYYYYYYYYYYYYYYYYYYYYGGGKKK................",
    "..............KKGYYYYYYYYYOOOOOOOOOOOYYYYYYYGGGKK..............",
    "............KKGYYYYYWWOOOHHHHHHHHHHHHHOOOOYYYYGGGKK............",
    "...........KGYYYYYWWOHHHHHHHHHHHHHHHHHHHHHOOOYYYGGGK...........",
    ".........KKYYYYYWWHHHHHHHaaaaaaaaaaaaaHHHHHHHOOYYYGGKK.........",
    "........KGYWWWWWHHHHHaaaaSaaaaaYaaaaaSaaaaHHHHHOOYYGGGK........",
    ".......KGYYYWWHHHHaaaaaaaSaaaaaYaaaaaSaaaaaaaHHHHOYYGGGK.......",
    "......KGYYWWOHHHaaaSaaaaaaaaaaaYaaaaaaaaaaaSaaaHHHOOYGGGK......",
    ".....KGYWWOOHHHaaaaaSaaaaaaaaaacaaaaaaaaaaSaaaaaHHHOOYGGGK.....",
    "....KGYWYOOHHaaYaaaaaaaaaaaaaaacaaaaaaaaaaaaaaaYaaHHOOYGGGK....",
    "....KYWYOOHHaaaaYYaaaaaaaaaaaabccaaaaaaaaaaaaYYaaaaHHOOYGGK....",
    "...KYYWYOHHaaaaaaaYaaaaaaaaaaabccaaaaaaaaaaaYaaaaaaaHHOYYGGK...",
    "..KGYWYOHHaSaaaaaaaaaaaaaaaaaabccaaaaaaaaaaaaaaaaaaSaHHOYGGGK..",
    "..KYWYOOHaaaSaaaaaaaaaaaaaaaabbcccaaaaaaaaaaaaaaaaSaaaHOOYGGK..",
    ".KOYYYOHHaaaaaaaaaaaaaacaaaaabbcccaaaaacaaaaaaaaaaaaaaHHOYGGOK.",
    ".KGYYYOHaaaaaaaaaaaaaaabcccaabbcccaabbccaaaaaaaaaaaaaaaHOYGGGK.",
    ".KYYYOHHaSSaaaaaaaaaaaaabcccbbbccbbbcccaaaaaaaaaaaaaSSaHHOYGGK.",
    "KOYYYOHaaaaaaaaaaaaaaaaaabbcbbbbbbbcccaaaaaaaaaaaaaaaaaaHOYGGOK",
    "KOYYYOHaaaaaaaaaaaaaaaaccbbbbbbbbcccccbbaaaaaaaaaaaaaaaaHOYGGOK",
    "KOYYYOHaaaaaaaaaacccccccccbbbbbbcccccbbbbbbbbbaaaaaaaaaaHOYGGOK",
    "KOYYYOHaYYYYYccccccccccccccbbbbcccccccccccccccccccYYYYYaHOYGGOK",
    "KOYYYOHaaaaaaaaabbbbbbbbbbbbbbbbccccbccccccccccaaaaaaaaaHOYGGOK",
    "KOYYYOHaaaaaaaaaaaaaaabbbbbbbbbbbbcbbbcccaaaaaaaaaaaaaaaHOYGGOK",
    "KOGYYYOaaaaaaaaaaaaaaaaaacccbbbbbbbcbbaaaaaaaaaaaaaaaaaaOYGGGOK",
    "KHOYYYOHaSSaaaaaaaaaaaaacccbbbccbbbcccbaaaaaaaaaaaaaSSaHOYGGOHK",
    "KHOYYYOOaaaaaaaaaaaaaaaccbbaacccbbaacccbaaaaaaaaaaaaaaaOOYGGOHK",
    "KHOGYYYOHaaaaaaaaaaaaaacaaaaacccbbaaaaacaaaaaaaaaaaaaaHOYGGGOHK",
    "KHHOYYYYOaaaSaaaaaaaaaaaaaaaacccbbaaaaaaaaaaaaaaaaSaaaOYYOGOHHK",
    "KGHOOYYYOOaSaaaaaaaaaaaaaaaaaaccbaaaaaaaaaaaaaaaaaaSaOOYOGOOHGK",
    "KOHHOGYYYOOaaaaaaaYaaaaaaaaaaaccbaaaaaaaaaaaYaaaaaaaOOYOGGOHHOK",
    "KHHHHOGYYYOOaaaaYYaaaaaaaaaaaaccbaaaaaaaaaaaaYYaaaaOOYOGGOHHHHK",
    ".KGHHOOGYYYOOaaYaaaaaaaaaaaaaaacaaaaaaaaaaaaaaaYaaOOYOGGOOHHGK.",
    ".KOHHHOOGYYYYOHaaaaaSaaaaaaaaaacaaaaaaaaaaSaaaaaHOYYOGGOOHHHOK.",
    ".KHGHHOOOGYYYYOOaaaaSaaaaaaaaaaYaaaaaaaaaaaSaaaOOYOGGGOOOHHGHK.",
    "..KOGHOOOOOYYYYYOOaaaaaaaSaaaaaYaaaaaSaaaaaaaOOYOOGGOOOOOHGOK..",
    "..KHOHOOOOOOGYYYYYOOOaaaaSaaaaaYaaaaaSaaaaOOOYOOGGGOOOOOOHOHK..",
    "...KHGHOOOOOOOGYYYYYYOOOOaaaaaaYaaaaaaOOOOYYYOGGGOOOOOOOHGHK...",
    "....KOGHOOOOOOOOGYYYYYYYYYOOOOOOOOOOOYYYYYYYGGGOOOOOOOOHGOK....",
    "....KHOGHHOOOOOOOOOGYYYYYYYYYYYYYYYYYYYYYGGGOOOOOOOOOHHGOHK....",
    ".....KHOGGHOOOOooOOOOOGGGYYYYYYYYYYYGGGGGOOOOOGGOOOOHGGOHK.....",
    "......KHOOGHHOOoooooOOOOOOOOOOOGOOOOOOOOOOOGGGGGOOHHGOOHK......",
    ".......KHHOGGHHoooooGGGGGOOOOOOOOOOOOOGGGGGGGGGGHHGGOHHK.......",
    "........KKHOOGGHHoooGGGGGGGGGYYYYYYYYYGGGGGGGGHHGGOOHKK........",
    "..........KHHOOGGHHHGGGGGGGGGYYYYYYYYYGGGGGHHHGGOOHHK..........",
    "...........KKHHOOGGGHHHHGGGGGYYYYYYYYYGHHHHGGGOOHHKK...........",
    ".............KKHHOOOGGGGHHHHHHHHHHHHHHHGGGGOOOHHKK.............",
    "...............KKHHHOOOOGGGGGGGGGGGGGGGOOOOHHHKK...............",
    ".................KKKHHHHOOOOOOOOOOOOOOOHHHHKKK.................",
    "....................KKKKHHHHHHHHHHHHHHHKKKK....................",
    "........................KKKKKKKKKKKKKKK........................"
  ] };
  const pivot = { x: -5, y: -5, rows: [
    "....KKK....",
    "..KKGGGKK..",
    ".KYGGGGGOK.",
    "KYYWWYGGGOK",
    "KYYYYYGGGOK",
    "KGGGGGGGGOK",
    "KGGGGGGGOHK",
    "KOGGGOOOHHK",
    ".KHOOOHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 44, 1, 1);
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
    paint(compass);
    const drift = Math.sin(t*Math.PI/7)*Math.max(0,1-t/35)**1.4;
    const theta = -.79+.93*drift;
    const c = Math.cos(theta), s = Math.sin(theta);
    for (let y=-16;y<=16;y++) {
      for (let x=-23;x<=23;x++) {
        const u = x*c+y*s/.71, v = y*c/.71-x*s;
        const edge = Math.abs(u)/21.6+Math.abs(v)/6;
        if (edge>1.12 || Math.abs(u)>22) continue;
        let color = u>0 ? (v<0?"R":"E") : v<0?"W":"A";
        if (edge>1) color="K";
        else if (u>0 && v<0 && edge>.78) color="P";
        dot(x,y,color);
      }
    }
    paint(pivot);
    return canvas;
  };
})();
return compass_iso;
},
function(){
const shortcake_iso = (() => {
  // いちごのショートケーキ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", w: "#dec0a1", m: "#571e33", p: "#ff635d",
    h: "#512531", V: "#153938", N: "#237942", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e"
  };
  const slice = { x: -1, y: 11, rows: [
    "..................hhhhh.........................................",
    "................hhFFFFFhhhh.....................................",
    "..............hhFFWWWWWFFFFhhhh.................................",
    "............hhFFWWWWWWWWWWWFFFFhhhh.............................",
    "...........hFFWWWWWWWWWWWWWWWWWFFFFhhh..........................",
    "..........hFWWWWWWWWWWWWWWWWWWWWWWWFFFhhhh......................",
    ".........hFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFhhhh..................",
    "........hFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFhhh...............",
    ".......hFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFhhhh...........",
    "......hFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFhhhh.......",
    "......hWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFhhhh...",
    ".....hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFhh.",
    "....hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFh",
    "...hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFwwh",
    "...hWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFwwwIIh",
    "..hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFwwwFFIIIh",
    ".hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFwFFwFFFFFIIIh",
    ".hWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFwFFFFFFFFFFFIGGh",
    "hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFIIIGGGh",
    "hwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIITIGGGh",
    "hIwWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIIIIIIGTTh",
    "hIwWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFwFFFFFFFFFFFIIIIITIIIIGGGTwwh",
    "hIwwWWWWWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIITIIIIIIGGGRRWwwwh",
    "hGIwwWWWWWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIIIIIIIGGGWWWPPWwwwh",
    "hTIIwWWWWWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIIIIIIIGGGGWWWWWRPPWwwwh",
    "hGIIwwWWWWWWWWWWWFFFFFFFFFFFFFFFFFIIIIIIIIIIGGGWWWWWWWWRPPPWwwwh",
    "hTGIIwWWWWWWWWFFFFFFFFFFFFFFFFIIIIITTIIIIGGGRRRRWWWWWWRRPPPWwIIh",
    "hwGGIIwwFWFFFFFFFFFFFFFFFFFIIIIIIIIIIGGGGWWWPPPPRWWWWWRRPPPFIIIh",
    "hwGTIIwFwwFFFwFFFFFFFFFFIIIIIIIIIIGGGWWWWWWRPPPPRRWWWWRRPFFFIIIh",
    "hwTGGIIIIFwwwFFFFFFFIIIIITIIIIGGGGWWWWWWWWRPPPPPRRWFFFRRFEEFIGGh",
    "hwwTGGIIIFFFFFFFFIIIIIIIIIIGGGWRRRRWWWWWWRRPPPPPRRFFFFEEEIIIGGGh",
    "hwwwGGIIIFFFFFIIIITIIIIIGGGWWWRPPPPRWWWWWRRPPPPFRRFFFFIIIIIIGGGh",
    "hIwwTGGGGFIIIITIIIIIGGGGWWWWWWPPPPPRRWWWWRRPFFFEEEFIIIIIIIIIGTTh",
    "hIwwwTGGGIIIIIIIIGGGRWWWWWWWWRPPPPPRRFFFFRRFEEEIIIIIIIIIIGGGTTTh",
    "hIwwwwGGGIIIIIGGGWRRPRWWWWWWRRPPPPPRRFFFFEEEIIIIIIIIIIGGGGTGTTTh",
    "hGIwwwTTTIGGGGWWWRPPPPRWWWWWRRPPPPFRRFFFFIIIIIIIIIIGGGGGGGGGTOOh",
    "hGIIwwRRwGWWWWWWWPPPPPRRWWWFRRFFFFEEEIIIIIIIIIIGGGGGTGYGGOOOOOOh",
    "hGIIwwPPRWWWWWWWRPPPPPRRFFFFRREEEEIIIIIIIIIIGGGTGGGGGGOOOOOOOhh.",
    "hTGIIwPPPWWWWWWRRPPPPPRRFFFFEEIIIIIIIIIIIGGGGGGGGGGOOOOOOhhhh...",
    "hTGGIIPPPRRWWWWRRPPPFFRRFFFIIIIIIIIIIGGGGGGGGGGOOOOOOOhhh.......",
    "hTGGIIPPPRRWWWFRRFFFEEEEIIIIIIIIIIGGGGGGGYGGOOOOOOOhhh..........",
    "hOTGGIPPPRRFFFFRREEEIIIIIIIIIIGGGGGTTGGGGOOOOOOhhhh.............",
    "hOTTGGFFFRRFFFFEEIIIIIIIIIIGGGGGGGGGGOOOOOOOhhh.................",
    ".hYTGGEEEREFFFIIIIIIIIIIGGGGGGGGGGOOOOOOOhhh....................",
    ".hOTTGGGGEIIIIIIIIIIGGGGGTGGYGOOOOOOOhhhh.......................",
    ".hOOTTGGGIIIIIIIIGGGGGGGGGGOOOOOOOhhh...........................",
    "..hOTTGGGIIIIIGGGGTGGGGGOOOOOOhhhh..............................",
    "...hOTTTTIGGGGTGGGGGOOOOOOOhhh..................................",
    "...hOOTTTGGGGGGYGOOOOOOOhhh.....................................",
    "....hOTTTGGGGGOOOOOOhhhh........................................",
    ".....hOOOGOOOOOOOhhh............................................",
    ".....hOOOGGGGOhhh...............................................",
    "......hhOOOOOh..................................................",
    "........hhhhh..................................................."
  ] };
  const cream = { x: 1, y: 9, rows: [
    "............................w........................",
    "...........................wWw.......................",
    "..........................wWWw.......................",
    ".......................wwwwWWww......................",
    ".....................wwWWWWWWWww.....................",
    "..........w.........wWWWWWFFFWWWww............w......",
    ".........wWw........wWWwFFWWWWWwFFw..........wWw.....",
    "........wWWw.......wWWWFWWWWWWwwwwWw........wWWw.....",
    ".......wwWWww......wFWWWWWWWwwwWwWWw.......wwWWww....",
    "....wwwWWWWwww......wWWwwwwwWWWwwWWww....wwWWWWWww...",
    "..wwWWWWWWFWWFww...wwFFWWWWWwwwWWWWwww..wWWWFFFWWWw..",
    ".wWWWWWWFFWWWWWFw..wwwwFFFwwWWWWWWFWWFwwWWFFWWWWWFFw.",
    ".wWWWWFFWWWWWwwFFwwWwwwwwwWWWWWWFFWWWWwWWFWWWWWWwwFw.",
    "wWWWWFWWWWWWwwwwFwWWw.wwwwWWWWFFWWWWWwwFWWWWWWwwwWFFw",
    "wFWWWWWWWWwwwWWFFwWWww.wwWWWWFWWWWWWwwwwFwwwwwWWWFFw.",
    ".wWWWwwwwwWWWWWFwWWWww..wFWWWWWWWWwwwWwwFWWWWWWFFFFww",
    "wwFFWWWWWWWWWwwwWWWFWww..wWWWwwwwwWWWWWwwwFFFFFFFwww.",
    ".wwFFFFWWWFwwWWWWWFWWWFwwwFFWWWWWWWWWFFFwwwwwwwwwww..",
    ".wwwwFFFFFwWWWWWWFWWWWWWFwwFFFFWWWFFFFFFwwwwwwwwww...",
    "..wwwwwwwwwWWWWFFWWWWWwwFFwwwFFFFFFFFFwwww..www......",
    "....wwwwwwWWWWFWWWWWWwwwwFwwwwwwwwwwwwwww............",
    ".......wwwFWWWWWWWWwwwWWFFFwwwwwwwwwwww..............",
    "..........wWWWwwwwwWWWWWFFw....wwwww.................",
    ".........wwFFWWWWWWWWWFFFFww.........................",
    "..........wwFFFFWWWFFFFFFww..........................",
    "..........wwwwFFFFFFFFFwwww..........................",
    "...........wwwwwwwwwwwwwww...........................",
    ".............wwwwwwwwwww.............................",
    "................wwwww................................"
  ] };
  const berry = { x: 8, y: 0, rows: [
    ".............mm.............",
    "...........mmMMmm...........",
    ".........mmMRREMMmm.........",
    "........mMERRppRRMMm........",
    ".......mMEppppYERREMm.......",
    ".......mEppPPpEERRREMm......",
    "......mMRPPPPpppRRREMm......",
    ".....mMRPWPPppppRRRREMm.....",
    ".....mEpWPPPYEpRRRRREMm.....",
    "....mERPWPPpEERRYERREEMm....",
    "...mMEPWWPPpppRREERREEMm....",
    "...mEpWWWPpppRRRRRRREEMMm...",
    "..mMEPPPPPppRRRRRRRREEEMm...",
    "..mMppppppYERRRRRRRREEEMm...",
    "..mERpppppEERRRRRRRYEEEMm...",
    ".mMRRYEppppRRRYERRREEEEMm...",
    ".mMRREERppRRRREERRREEEEMm...",
    ".mEERRRRRpRRRRRRREEEEEMMm...",
    ".mEERRRRVERRRRRREEYEEEMMm...",
    "mMMEEVRRVVRRRRREEEEEVVMMm...",
    "mMMMVNVVVNVVREEEEEVVNNMm....",
    ".mMVNNLLVVNVVEEVVVNLLNVVmmm.",
    "..mNLLNNLLNNNVVNLLLNNNNNNVVm",
    ".mNLNNNNNNLLNNLLNNNNNNNVVmm.",
    "mVVVVVVVVVVNNNVNNNNVVVVmm...",
    ".mmmmmmmmmmNNVVmmVVVVmm.....",
    "..........mVNVm..mmmm.......",
    "...........mVm..............",
    "............m..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const solid = (a,b) => !".K".includes(sample(a,b));
    for (let b = v-ry; b <= v+ry; b++) {
      for (let a = u-rx; a <= u+rx; a++) {
        let color = sample(a,b);
        if (outline && (color === "." || color === "K")) {
          const left = solid(a-1,b), right = solid(a+1,b);
          const above = solid(a,b-1), below = solid(a,b+1);
          if (left && right) color = sample(a-1,b);
          else if (above && below) color = sample(a,b-1);
          else color = left || right || above || below ? "K" : ".";
        }
        if (color !== ".") dot(cx+a+dx,cy+b+dy,color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const lift = -Math.round(Math.sin(phase));
    paint(slice);
    paint(cream,0,lift);
    turn(berry,20,22,.09*Math.sin(phase-.6)*180/Math.PI,0,lift);
    return canvas;
  };
})();
return shortcake_iso;
},
function(){
const lighthouse_iso = (() => {
  // 岬の灯台　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", p: "#ff635d", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128"
  };
  const tower = { x: -19, y: -3, rows: [
    "..................KKK..................",
    ".................KYYGK.................",
    ".................KYYYK.................",
    "................KYYYGOK................",
    "..............KKaaGGOaKK...............",
    ".............KaaabOOObbaK..............",
    "............KaabccccbbbbaKK............",
    "..........KKaacdcccbbbbbbaaK...........",
    ".........KaabddccccbbbbbbbaaKK.........",
    "........KabcdcccccbbbbbbbbaaaaK........",
    "......KKabddcccccbbbbbbbbbbaaaaKK......",
    ".....KabcdccccccbbbbbbbbbbbbaaaaaK.....",
    "....KabcccccccccbbbbbbbbbbbbbaaaaaK....",
    "....KaaabccccccbbbbbbbbbbbbaaaaSSaK....",
    "....KaaSSSabbbbbbbbbbbbaaaaaSSSaaaK....",
    ".....KKaaaSSSSSSSSSSSSSSSSSSaaaaaK.....",
    "...KKCCCaaaaaaaaaaaaaaaaaaaaaaaCCCKK...",
    "..KCCCAAaGGYYYYYYYYYYYYYYGGGGGaAACCCK..",
    ".KCCCAAAaGGYYYYYYYYYYYYYYGGGGGaAAACCCK.",
    "KCCCAAAaaGGYYYYYYYYYYYYYYGGGGGaaAAACCCK",
    "KAAAAAaaaGGYYYYYYYYYYYYYYGGGGGaaaAAAAAK",
    "KAAAAAAaaaGGGGGGGGGGGGGGGGGGGaaaAAAAAAK",
    "KbAAAAAAaaaaGGGGGGGGGGGGGGGaaaaAAAAAAaK",
    "KbbAAAAAAAaaaaaGGGGGGGGGaaaaaAAAAAAAaaK",
    "KBbbAAAAAAAAAAaaaaaaaaaaaAAAAAAAAABaaaK",
    "KBBbAAAAAAAAAAAAAAAAAAAAAAAAAAAABBBaaaK",
    ".KBBbAAAAAAAAAAAAAAAAAAAAAAbbbbBBBaaaK.",
    "..KBbbbAAAAAAAAAAAAAAAAAAbbbbbbBaaaaK..",
    "...KKbbbbbbbAAAAAAAAAAAAAbbBBBBaaaKK...",
    ".....KKbbbbbbbbbbbbbbbbbbBBBBBBaKK.....",
    "......KSSSSAbbbbbbbbbbbbbBBCSSSSK......",
    "......KSSSAAAKCCCWWWWWCCCCCCCSSSK......",
    "......KSSSAKKKKKCWWWWWCCCCCCCSSSK......",
    "......KESSAKCdKKWWWWWWWCCCCCCSSEK......",
    ".....KEEESAKCdbKWWWWWWWCCCCCCSEEEK.....",
    ".....KEEEEAKddbKWWWWWWWCCCCCCEEEEK.....",
    ".....KEEEEEKbbbKWWWWWWWCCCRRREEEEK.....",
    ".....KEEEEEKbbbKpppPPPPRRRRRREEEEK.....",
    ".....KEEEEEKKKKKpppPPPPRRRRRREEEEK.....",
    ".....KEEEEESSSSSpppPPPPRRRRRREEEEK.....",
    ".....KEEEEEEERRRpppPPPPRRRRRREEEEK.....",
    "....KSEEEEEEERRRpppPPPPRRRRRRREEESK....",
    "....KSEEEEEEERRRpppPPPPRRRKRRREEESK....",
    "....KSSEEEEEERRRpppPPPPRKKKKKREESSK....",
    "....KSSSSEEEERRRpppPPPPRKCdKKRSSSSK....",
    "....KSSSSAAEERRRpppPPPPRKCdbKCSSSSK....",
    "....KSSSSAAACCCRpppPPPPRKddbKCSSSSK....",
    "...KSSSSSAAACCCCWWWWWWWCKbbbKCSSSSSK...",
    "...KSSSSSAAACCCCWWWWWWWCKbbbKCSSSSSK...",
    "...KSSSSAAAACCCCWWWWWWWCKKKKKCCSSSSK...",
    "...KSSSSAAAACCCCWWWWWWWCSSSSSCCSSSSK...",
    "...KSSSSAAAACCCCWWWWWWWCCCCCCCCSSSSK...",
    "...KESSSAAAACCCCWWWaaaWCCCCCCCCSSSEK...",
    "...KEESSAAAACCCCWaaHHHaaCCCCCCCSSEEK...",
    "..KEEEESAAAACCCCaHOOHHHHaCCCCCCSEEEEK..",
    "..KEEEEEEAAACCCCaHOOHHHHaCCCCCREEEEEK..",
    "..KEEEEEEEEECCCaHJOOHJJHHaCRRRREEEEEK..",
    "..KEEEEEEEEERRRaHJOOHJJHHaRRRRREEEEEK..",
    "..KEEEEEEEEERRRaHJOOHJJHHaRRRRRREEEEK..",
    "..KEEEEEEEEERRRaHJOOHJJHHaRRRRRREEEEK..",
    "..KEEEEEEEERRRRaHJOOHJGGHaRRRRRREEEEK..",
    "..KMEEEEEEERRRRaHJOOHJGGHaRRRRRREEEMK..",
    "...KMMEEEEERRRRaHJOOHJJHHaRRRRRREMMK...",
    "....KMMMEEERRRRaHJOOHJJHHaRRRRRMMMK....",
    ".....KKMMMERRRRaHJJJHJJHHaRRRMMMKK.....",
    ".......KKKMMMMMSSSSSSSSSSSMMMKKK.......",
    "..........KKKKKMMMMMMMMMKKKKK..........",
    "...............KKKKKKKKK..............."
  ] };
  const rail = { x: -18, y: 11, rows: [
    "........aa.................aa........",
    "S.......aa.................aa.......S",
    "aS......aa.................aa......Sa",
    "aaSS....aa.................aa....SSa.",
    "SaaaSS..aa.................aa.SSSaaa.",
    "Sa..aaSSaa................SaaSaaa.Sa.",
    "Sa....aaaaSSSSSSSSSSSSSSSSaaaa....Sa.",
    "Sa....Sa..aaaaaaaaaaaaaaaa..Sa....Sa.",
    "aa....Sa....Sa......Sa......Sa....aa.",
    "......Sa....Sa......Sa......Sa.......",
    "......Sa....Sa......Sa......Sa.......",
    "......aa....Sa......Sa......aa.......",
    "............aa......aa..............."
  ] };
  const beam = { x: 10, y: 9, rows: [
    "..................GG",
    "..............GGGYYY",
    "..........GGYYYYYYYY",
    "......GGYYYYYYYYFFFF",
    "..GYYYYYYYFFFFFFFFFF",
    "YYYYFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFF",
    "YYYYYFFFFFFFFFFFFFFF",
    "..GYYYYYYYYYYYYFFFFF",
    "......GGYYYYYYYYYYYY",
    "..........GGYYYYYYYY",
    "..............GGGYYY",
    "..................GG"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 11, 1, 1);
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
    const t = frame % 42;
    paint(tower);
    const x = -9+Math.min(18,Math.floor(t*.8));
    if (t<28) {
      for (let i=Math.max(-9,x-3);i<=Math.min(9,x+3);i++) {
        line(Math.abs(x-i)<2?"W":"Y",i,13,i,18);
      }
    }
    if (t>16 && t<36) {
      const length = Math.min(20,(t-16)*3,(36-t)*3);
      each(beam,(x,y,c,i) => { if (i<length) dot(x,y,c); });
    }
    paint(rail);
    return canvas;
  };
})();
return lighthouse_iso;
},
function(){
const pinepeaks_iso = (() => {
  // 朝もやの山並み　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#237942", U: "#4db349",
    d: "#64ceff", j: "#482333", n: "#257c51"
  };
  const peaks = { x: 0, y: -1, rows: [
    "....................a......................................",
    "...................aWaa....................................",
    "..................aWCWaa...................................",
    "..................aCWWAaa..................................",
    ".................aWCWWWAaa.................................",
    "................aWCWWWWWAa.................................",
    "...............aWWCWWWWWAAa................................",
    "...............aWCWWWWAWCAaa..........a....................",
    "..............aWWCWWWWWAACAaa........aCaa..................",
    ".............aWWCWWWWWWAACAAa.......aCCCaa.................",
    "............aWWCWWWWWWWAAACAaa......aCCCAaa................",
    "...........aAWCWWWWWAWWWAACAAaa....aCCCCCAaa...............",
    "...........aWCWWWAWAAAAWAAACAaa...aCCCCCCCAa...............",
    "..........aWCWWWAAWAAAAAAAACAAaa.aCCCCCCCCAAa..............",
    ".........aWWWAWAAAAAASAAAAAACCAa.aCCCCCCACCAaa.............",
    "........aaWWAWWAASAAASSAAAAAAACCaCCCCCCCCAACAaa............",
    "........aWAAAWAASSAASSSSAAAaAAAAAaCCCCCCCAACAAa............",
    ".......aWAAAAAAASSASSSSSaAAaaaAAAAaCCCCCCAAACAaa...........",
    ".......aAAddAAASSSSbbSSSaaAaaaaaaAAaCCACCCAACAAaa..........",
    "......aAdddAAASSSSSbbSSSSaaabaaaaaaACAAAACAAACAaa..........",
    ".....aaddddAASSSSSbbbSSSSaaaabaaaaaACAAAAAAAACAAaa.........",
    ".....abddccAcSSSSSbbbSSSSSaaaababaaaAAASAAAAAACCAaa........",
    "....aadddccccSSSSbbbbSSSSSaaaaabbbaaAAASSAAAAAAACCa....aaaa",
    "....abddccccSSSSbbbbbbSSSSSaaaababbaaASSSSAAAaAAAaaaaaaaaaa",
    "...abdddcbbSSSSbbbbbbbbSSSSaaaaabbbaaSSSSSaaaaaaaaaaaaaaaaa",
    "..aabddcbbbSSSbbbbbbbbbbSSSbaaaabbabaaaaaaaaaaaaaaaaaaaaaaa",
    "..abdddbbbSScbbbbbbbbbbbbSSSbbaaabaaaaaaaaaaaaabbbbbbbaaaaa",
    ".abcddbbbbScbbbbbbbbbbbbbbSSbbbbabaaaabbbbbbbbbbbbbbbaaaaaa",
    ".abddbbbbbbbbabbbbbbbbbbbbbSSbbbaaaabbbbbbbbbbbbbbbaaaaaaaa",
    "abcdbbbabbbbbbbbaaabbbbbbbbbSbaaaabbbbbbbbbbbbbbbaaaaaaaaaa",
    ".adaabbbbbbccccbbbaaaaaaabbSSSSbbbbbbbbbbbbbbbbbaaaaaaaaaaa",
    ".aabbccccccbbbbcccbbbSSSSSSSSSbbbbbbbbbbbbbbbbaaaaaaaaaaaaa",
    ".bcccbbbbbbbbbbbbSSSSSSSSSSSSbbbbbbbbbbbbbbbaaaaaaaaaaaaaaa",
    "..abbbbbbbbbbbSSSSSSSSSSSSSSbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaa",
    "..aaaaabbbbbbbbbbbbbSSSSSSSbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaa",
    "..aaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaa",
    "..aaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaa",
    "...aaaaaaaaaaaaaaaaabbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaa",
    "...aaaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "...aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "...aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...",
    "....aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.........",
    ".........aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...............",
    ".................aaaaaaaaaaaaaaaaaaaaa.....................",
    ".........................aaaaaaa..........................."
  ] };
  const mist = { x: 0, y: 23, rows: [
    ".................WWWWWCCC............",
    ".....CCCCCCCCCWWWCCCCWWWWWWWWWWWWCC..",
    "..CCWWWWWWWWWWWWWWWWWCCCCCCCCCCCC....",
    "....CCCCCCCCCCCCCCCCCCCCCCCCCCC......",
    ".......CCCCCCCCCC....................",
    "...................................CC",
    "CCCCCCCCCCCCCCCC......CCCCWWWWWWWCC.."
  ] };
  const pines = { x: -1, y: 11, rows: [
    "..............................................K..................",
    ".............................................KNK.................",
    "............................................KVNVK................",
    "............................................KNNVK................",
    "...........................................KVUNVVK...............",
    "...........................................KNUNVVK....K..........",
    "..........................................KVUUNNVVK..KNK.........",
    "..........................................KNUUNNVVK.KVNVKK.......",
    ".........................................KVUUNNNVVVKKNNNKNK......",
    ".........................................KNUUNNNVVVKVNNKVNVK.....",
    ".........................................KUNUNNNVVVKNNNKNNVK.....",
    "...........K............................KNUNUNNNVVVVKNKVUNNVK....",
    "..........KNK...................K.....K.KUNNNNVNNVVVKVKNUNNVK....",
    ".........KNNVK.................KNK...KNKNUNVNVVVVVVVVKVUNNNVVK...",
    ".........KNNNK................KVNVK.KVNVKVVVVVVVVVVVVKNUNNNVVK...",
    "........KNUNNVK...............KNNNK.KNNVKKVVUNNVVVVKKKUNNVNNVK...",
    "........KUNNNVVK.......K.....KVNNNVKVUNNVKUNUNNNVVVVKNUNVVVVVVK..",
    ".......KNUNVNNVK......KNK...KNNNVNNKNUNNVKUNUNNNVVVVKNVVVVVVVVK..",
    ".......KUNVVVVVVK....KVNVK..KNNVVVKVUNNNVVKNUNNNVVVVVKVUNNVVVVK..",
    "......KNVVVVVVVVK....KNNNK..KNVVVVKNUNNNVVKNNNVNNVVVKNUNNVNNVVK..",
    "......KNVNNVVNVVK...KUUNNVK.KVNNVVKUNNVNNVKVNVVVVVVVKUVNVVVVVVVK.",
    "......KUVNVVVVVVK..KNNUVNNK.KNNVVKNUNVVVVVVKVVVVVVVKNVVVVVVVVVVK.",
    ".....KNVVVVVVVKVVK.KNUVVVVVKNVVVVKNVVVVVVVVKUNNVVVVVKVVUNNVVVVK..",
    ".....aKVVUNNVVVKK..KNVVVVVVKKVNNVVKVUNNVVVKNUNNNVVVKNUNNNVNNVVVK.",
    "...aaVKUUNNVNNVVKa.KVUNVVNVKNVNVVVKUUNNNVVVKUNNNVVVKUNVNVVVVVVVK.",
    ".aaVVKUNVNVVVVVVVKaKUNVVVVVKVVVVVKNUNNVNNVVKNNVNNVKNVVVVVVVVKKVVK",
    "aVVNKNVVVVVVVVKKVVKNVVVVVVKVKVKjHKUVNVVVVVVVKVVVVVVKKVVKjHVKVaKK.",
    "aVVVNKKVVKjHVKNUKKNKVUNVVNVKKKKjKNVVVVVVVVVVKVVVVKKKVKKKjHjKVVa..",
    "aVVVVUUKKKjHjKNNNUKUVNVVVVVVKNKjHKVVUNNVVVVKKjHVKNVVKKKKjHjKVVa..",
    "aVVVVVVNNKjHjKNNNKNVVVVVVVKVVKKjKNUNNNVNNVVVKjHjKVVVVVVKjHjKVVa..",
    "aVVVVVVVVKjHjKNNNNKVVKjHVKNKKNKjKUNVNVVVVVVVKjHjKVVVVVVKjjjKVa...",
    ".aVVVVVVVKjjjKVVVVVKKKjHjKNNNNNKNVVVVVVVVKKVVKHjKVVVVVVVKKKaa....",
    "..aaVVVVVVKKKVVVVnnnnKjHjKVVVVVVKKVVKjHVKVVKKjjjKVVVVVVVVaa......",
    "....aaVVVVVVVVVVVVVVVKjHjKnnnnnnVVKKKjHjKVVVVKKKVVVVVVVaa........",
    "......aaaVVVVVVVVVVVVKjjjKVVVVVVVVVVKjHjKVVVVVVVVVVVVaa..........",
    ".........aaaaaaVVVVVVVKKKVVVVVVVVVVVKjHjKVVVVVVVVVaaa............",
    "...............aaaaaaVVVVVVVVVVVVVVVKjjjKVVVVVVaaa...............",
    ".....................aaaaaaaVVVVVVVVVKKKVVVaaaa..................",
    "............................aaaaaaaVVVVVaaa......................",
    "...................................aaaaa........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 72;
    paint(peaks);
    const breeze = t*Math.PI/36;
    each(mist,(x,y,c,i,j) => dot(x+Math.round(5+5*Math.sin(breeze-j/7)),y,c));
    paint(pines);
    return canvas;
  };
})();
return pinepeaks_iso;
},
function(){
const managem_iso = (() => {
  // 魔力のしずく計　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const crystal = { x: -23, y: -1, rows: [
    ".......................K........................",
    "......................KCK.......................",
    ".....................KCACK......................",
    "....................KCCAACK.....................",
    "....................KWAAACBK....................",
    "...................KWWAAAACK....................",
    "..................KCWAAAAAWCK...................",
    ".................KCWWAAaAAAWCK..................",
    "................KCWWWAabaAACWCK.................",
    "...............KSWWWAabbaaAACWBK................",
    "...............KWWWWAabbbaaACCWBK...............",
    "..............KWWWWWabbbbaaAACCWBK..............",
    ".............KWWWWWabbbbbbaaACCWCK..............",
    "............KCWWWWabbbbbbbaaaACCWCK.............",
    "...........KSWWWWaabbbbbbbbaaaCCCWCK............",
    "...........KWWWWWabbbbbbbbbaaaaCCCWBK...........",
    "..........KWCWWWabbbbbbbbbbbaaaaCCCWBK..........",
    ".........KWCWWWabbbbbbbbbbbbaaaaaCCCWBK.........",
    "........KWCWWWaabbbbbbbbbbbaaaaaaCCCCCK.........",
    ".......KCWCWWaabbbbbbbbbbaaaaaaaaaCCCCCK........",
    ".......KWCWWaabbbbbbbbbbaaaaaaaaaaaCCCCBK.......",
    "......KWCWWWabbbbbbbbbbaaaaaaaaaaaaaCCCCBK......",
    ".....KWCWWWaabbbbbbbbaaaaaaaaaaaaaaaaCCCCBK.....",
    "....KCCCWWaabbbbbbbbaaaaaaaaaaaaaaaaaaCCCCBK....",
    "...KCCCWWaabbbbbbbbbaaaaaaaaaaaaaaaaaaaCCCCBK...",
    "..KSCCWWaabbbbbbbbbaaaaaaaaaaaaaaaaaaaaCCCCBK...",
    "..KCCCWWaabbbbbbbbaaaaaaaaaaaaaaaaaaaaaaCCCCBK..",
    ".KCCCWWaabbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaCCCCBK.",
    "KSSCCCaabbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaCCBBBK",
    "KBSSCCCaabbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaCSBABK.",
    ".KBCSCCCaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaSSACBK..",
    "..KBCccCaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaabAnCBK..",
    "...KBCccccabbbbbaaaaaaaaaaaaaaaaaaaaaaabbnCBK...",
    "...KBBCccccabbbbaaaaaaaaaaaaaaaaaaaaaaSbnCCK....",
    "....KBCccccaabbbbaaaaaaaaaaaaaaaaaaaaSbAnCK.....",
    ".....KBCccccabbbbaaaaaaaaaaaaaaaaaaaSbAnCBK.....",
    "......KBCccccabbbbaaaaaaaaaaaaaaaaaSbbnCBK......",
    ".......KBCcccaabbbaaaaaaaaaaaaaaaaaSbnCBK.......",
    "........KBCcccaabbbaaaaaaaaaaaaaaaSbCnBK........",
    ".........KBCccSabbbaaaaaaaaaaaaaaSbAnBK.........",
    ".........KBCcccaabbbaaaaaaaaaaaaSSbnBBK.........",
    "..........KBCcccaabbaaaaaaaaaaaSSbCBBK..........",
    "...........KBCccSaabbaaaaaaaaaaSbABBK...........",
    "............KBCccSabbaaaaaaaaaSbbBBK............",
    ".............KBCCcaabbaaaaaaaSSbBBK.............",
    "..............KBBCSaabaaaaaaSSbBBBK.............",
    "..............KBBccSaaaaaaaSSbbBBK..............",
    "...............KBBcSSaaaaaSSbbBBK...............",
    "................KBBcSaaaaaSBbBBK................",
    ".................KBBSSaaaSSbBBBK................",
    "..................KBBSSaSSBBBBK.................",
    "...................KBBSSSBBBBK..................",
    "....................KBBSBBBBK...................",
    "....................KBBBBBBK....................",
    ".....................KBBBBBK....................",
    "......................KBBBK.....................",
    ".......................KBK......................",
    "........................K......................."
  ] };
  const glints = { x: -12, y: 15, rows: [
    "........W...................",
    ".......Wnn..................",
    "......nWn...................",
    "......Wnn...................",
    ".....Wnn....................",
    "....Wnn.....................",
    "...nWn......................",
    "...Wnn...............nn.....",
    "..nWn................nn.....",
    ".nWn........................",
    ".nWn......................d.",
    "nnn.......................d.",
    "nnn........................d",
    ".n.........................d",
    "..nnn.....................d.",
    "..nWW.....................d.",
    "..WW.....................d..",
    "...W.....................d..",
    "........................d...",
    ".......................d....",
    "......................d.....",
    ".....................d......",
    "....................d......."
  ] };
  const stand = { x: -20, y: 34, rows: [
    ".....K.............................K.....",
    "....KBK...........................KBK....",
    "....KCBK.........................KBCK....",
    "....KCWBK.......................KBWCK....",
    "...KBSCWBK.....................KBWCSBK...",
    "...KBSCCWK.....................KWCCSBK...",
    "...KBSSCCWK...................KWCCSSBK...",
    "...KBBSCCWBK.................KBWCCSBBK...",
    "...KBBSSCCWBK...............KBWCCSSBBK...",
    "....KBASCCCWBK....KKKKK....KBWCCCSABK....",
    "....KBSASCCCWBK.KKadddaKK.KBWCCCSASBK....",
    "....KBBSASCCCWBKannnnddcaKBWCCCSASBBK....",
    "....KBBBASSCCCCanWWWnnddcaCCCCSSABBBK....",
    ".....KBBSASCCCaanWWWnnddcaaCCCSASBBK.....",
    ".....KBBBSASCCadnWWWndddcbaCCSASBBBK.....",
    ".....KKBBBSASCadnnnndddccbaCSASBBBKK.....",
    "...KKWWBBBBSSaaddddddddcbbaaSSBBBBWWKK...",
    "..KWWBBBBBBSSaadddddddccdbaaSSBBBBBBWWK..",
    ".KWWBBBBABBBSaacddddcccdbbaaSBBBBBBBBWWK.",
    "KWWWBBBBAABBBSaaccccccdbbaaSBBBBBBBBBWWWK",
    "KAAABBBBAAcBBBaabcccbdbbbaaBBBSBBBBBBAAAK",
    "KAAAABBBSAccccaaabbbbbbbaaaASSSBBBBBAAAAK",
    "KSAWWAABSSAccccaaaabbbaaaaAASSBBBBAAAAAqK",
    "KSSAAWWAASAAAAccaaaaaaaaaAASBBBBAAAAAAqqK",
    "KBSSAAAWWWWWAAAAAAaaaaaASSSSBBAAAAAABqqqK",
    "KBBSAAAAAAAAWWWWAAAAAAAASSSAAAAAAABBBqqqK",
    ".KBBSAAAAAAAAAAAAAAAAAAAAAAAAASSSBBBqqqK.",
    "..KBSSSAAAAAAAAAAAAAAAAAAASSSSSSSBqqqqK..",
    "...KKSSSSSSAAAAAAAAAAAAAAASSSSBBqqqqKK...",
    ".....KKSSSSSSSSSSSSSSSSSSSBBBBBBqqKK.....",
    ".......KKKKSSSSSSSSSSSSSSSBBBBKKKK.......",
    "...........KKKKKKKKKKKKKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 9, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(crystal);
    const level = 39-Math.min(31,Math.floor(((t+22)%64)*.73));
    const water = 27+Math.round((level-25)*1.1);
    for (let y=water;y<=46;y++) {
      const width = Math.floor((19-Math.abs(y-27))*.78);
      for (let x=-width;x<=width;x++) {
        const surface = water+Math.round(Math.sin((x+t)*Math.PI/8));
        if (y<surface) continue;
        const front = y<=surface+Math.max(1,Math.round((width-Math.abs(x))*.22));
        const shade = x>4 || y>37 ? "c":"d";
        dot(x,y,front?"n":shade);
      }
    }
    for (let i=0;i<4;i++) {
      const y = 37-(t+7*i)%32;
      const x = Math.round(4*Math.sin((i*23+t)*Math.PI/16));
      if (y>level+2 && y>15 && y<36) disc("W",x,27+Math.round((y-25)*1.1),i%2);
    }
    paint(glints);
    paint(stand);
    return canvas;
  };
})();
return managem_iso;
},
function(){
const padlock_iso = (() => {
  // 解錠する南京錠　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", Z: "#1b285e",
    F: "#fff2ce"
  };
  const top = { x: -1, y: 13, rows: [
    ".................................hhhh............",
    "..............................hhhOOOOhhh.........",
    "...........................hhhOOOYYYYYYOhh.......",
    "........................hhhOOOYYYFFFFYYYYOhh.....",
    ".....................hhhOOOYYYFFOOOHHHOOOYOOhh...",
    ".................hhhhOOOYYYFFFFOHHHHHHHHHOYYOOhh.",
    "..............hhhOOOOYYYFFFFFFOHHHHHHHHHHHOYYYOOh",
    "...........hhhOOOOOYYFFFFFFFFFFOHHHHHHHHHOYYYYYOh",
    "........hhhOOOOOYYYFFFFFFFFFFFFFOOOHHHOOOYYYYYYOh",
    ".....hhhOOOOOYYYFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYOOh",
    "...hhOOOOOYYYFFFFFFFFFFFFFFYYYYYYYYYYYYYYYYYOOOOh",
    "..hOOOOYYOOHHHHHOOFFFFFFFYYYYYYYYYYYYYYYYOOOOOhh.",
    ".hOOYYYFOHHHHHHHHHOFFFYYYYYYYYYYYYYYYYOOOOOhhh...",
    ".hYYYFFOHHHHHHHHHHHOYYYYYYYYYYYYYYYYOOOOhhh......",
    "hOOYYYFFOHHHHHHHHHOYYYYYYYYYYYYYYOOOOhhh.........",
    "hOOOOYYYFOOHHHHHOOYYYYYYYYYYYYOOOOhhh............",
    "hOOOOOOYYYFFFYYYYYYYYYYYYYYOOOOOhh...............",
    "hOOOOOOOYYYYYYYYYYYYYYYYOOOOOhhh.................",
    ".hhOOOOOOOYYYYYYYYYYYYOOOOhhh....................",
    "...hhhhOOOOOYYYYYYYOOOOhhh.......................",
    ".......hhhOOOOYYOOOOhhh..........................",
    "..........hhhhOOOhhh.............................",
    "..............hhh................................"
  ] };
  const body = { x: -1, y: 20, rows: [
    "..............................................FF.",
    "...........................................FFFYY.",
    "........................................FFFYYYGH.",
    ".....................................FFFYYYGGGGH.",
    "..................................FFFYYYGGGGGOGH.",
    "...............................FFFYYYGGGGGGGGOGH.",
    "hFF.........................FFFYYYGGGGGGGGGGGOGHh",
    "hHYFF....................FFFYYYGGGGGGGGGGGGGGOGHh",
    "hHOYYFF...............FFFYYYFYYGGGGGGGGGGGGGGOGHh",
    "hHOGOYYFF..........FFFYYYFFFYYGGGGGGGGGGGGGGGOGHh",
    "hHOGOOOYYFF.....FFFYYYGGFFFYYYGGGGGGGGGGGGGGGOGHh",
    "hHOGOOOOOYYF.FFFYYYGGGGFFFFYOOOOOGGGGGGGGGGGGOGHh",
    "hHOGOOOOOOOYFYYYYGGGGGYFFFYOKKKKKOGGGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYYYGGGGGGFFFYOKKZZZKKOGGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYYGGGGGGFFFYOKKZZZZZKKOGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYGGGGGGFFFFYOKZZZZZZZKOGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYGGGGGGYFFFYYKKZZZZZZZKKGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYGGGGGYFFFYYYKZZZZZZZZZKGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYGGFFFFYYYYYGKKZZZZZKKGGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYGYFFFYYYYYGGGKZZZZZKGGGGGGGGGGGOGHh",
    "hHOGOOOOOOOGYYYFFFYYYYYYGGGKZZZZZKGGGGGGGGGGYOGHh",
    "hHOGOOOOOOOOYYFFFYYYYYYGGGGKZZZZZKGGGGGGGGGYGOGHh",
    "hHOGOOOOOOOOYYFFFYYYYYYGGGGZZZZZZZKGGGGGGGYGOGGHh",
    "hHOGOOOOOOOOYYFFYYYYYYGGGGGZZZZZZZKGGGGGYYGOGGHh.",
    "hHOGOOOOOOOOYYFYYYYYYYGGGGKZZZZZKKKGGYYYGOOGHHHh.",
    "hHOGOOOOOOOOYYYYYYYYYGGGGGKZZKKKKYYYYGOOOGHHHHh..",
    "hHOGOOOOOOOOYYYYYYYYGGGGGGKKKYYYYGGOOOGHHHHHhh...",
    "hHOGOOOOOOOOYYYYYYGGGGGGGGYYYYGGOOOGHHHHHhhh.....",
    "hHOOGGOOOOOOYYYYGGGGGGGGYYYGGOOOGHHHHHhhh........",
    ".hHOOOGOOOOOYYGGGGGGYYYYGGOOOGHHHHHhhh...........",
    ".hHHHOOGGOOOYGGGGYYYGGGOOOHHHHHHhhh..............",
    "..hHHHHOOGOOYGGYYGGGOOOHHHHHHhhh.................",
    "...hhHHHHOOOGGGGGOOOHHHHHHhhh....................",
    ".....hhHHHHOGGGOOHHHHHHhhh.......................",
    ".......hhHHHHOOHHHHHhhh..........................",
    ".........hhHHHHHHhhh.............................",
    "...........hhhhhh................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 19, 1, 1);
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
    const open = Math.min(1,Math.max(0,(t-6)/5),Math.max(0,(39-t)/4));
    const swing = Math.max(0,Math.min(1,(t-11)/6,(35-t)/6));
    paint(top);
    const co = Math.cos(.33*swing), si = Math.sin(.33*swing);
    const lift = Math.round(8*open);
    // 太い金属の弧と左右の脚を、傾きに応じて一体で描きます。
    for (let y=-10;y<=36;y++) {
      for (let x=-3;x<=41;x++) {
        const u = (x-12)*co-(y-26)*si-11.5;
        const v = (x-12)*si+(y-26)*co+9;
        const topHalf = v<0;
        const len = u<0?19:2;
        const dx = Math.abs(u)-11.5;
        const d = topHalf ? Math.hypot(u,v)-11.5:dx;
        if (Math.abs(d)>5.7 || v>len+2.5-.09*dx*dx) continue;
        const shine = topHalf ? d*(u/11.5+v/16) : (u<0?-d:d);
        let c = Math.abs(d)>4.65?"K":Math.abs(d)>3.6?"B":"A";
        if (Math.abs(d)<3.7) c = shine>2.5?"S":shine>1?"A":shine>-.5?"C":shine>-2.6?"W":"A";
        if (v>len-.7-.07*dx*dx) c = v>len+1.4-.09*dx*dx?"K":"S";
        dot(x,y-lift,c);
      }
    }
    paint(body);
    return canvas;
  };
})();
return padlock_iso;
}
]);
