window.pixelBatch("411-iso",[
function(){
const baker_iso = (() => {
  // パン職人　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", O: "#ca7026", H: "#733828", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", h: "#512531",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff"
  };
  const chef = { x: -4, y: -3, rows: [
    "...............KKKKKKKKK..................",
    ".........K...KKWWWWWWWWCKKK.....K.........",
    ".....KKKKWKKKWWWWWWWWWWWCCWKKKKKWKKKK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWCK....",
    "...KWWWWWWWWWWWWWWWCWWWWWWWWWWWCWWWWWCK...",
    "..KWWWWWWWWWWWWWWWWWCWWWWWWWWWWCCWWWWCCK..",
    ".KWWWWWWWWWWWWWWWWWWCCWWWWWWWWWCCAWWWCCAK.",
    "KWWWWWWWWWWWWWWWWWWWCCAWWWWWWWWCCASWWCCASK",
    "KWWWWWWWWWWWWWWWWWWWCCASWWCWWWCCCASWCCCASK",
    "KWWWWWWWWWWWWWWWWWWCCCASWWCWWWCCAASWCCAASK",
    "KCWWWWWWWWCWWWWWWWWCCAASWWWCCCCCAASCCCAASK",
    "KCCWWWWCWWCWWWWWWCCCCAASWWCCCCCAASSCCAASSK",
    ".KCCCCCCCWWCWWWCCCCCAASSCCCCCAAASSCAAASSK.",
    "..KCCCCCCCCCCCCCCCAAASSCCCCCAAASSAAAASSK..",
    "..KCAAAAACCCCCCCAAAASSAAAACAASSSAAASSSK...",
    "..KACSSASSAACAAAAASSSSSSASCSSSSSSSSSSK....",
    "..KAACCCCSCSSCSSSSSSCCCCCCSCCCCCSCBBK.....",
    "..KAAACCCCCCCCCSCCCCCCCCCCCCCCCCCSABK.....",
    "..KSACAACCCCCCCCCCCCCCCCCCCCCCCSAABBK.....",
    "..KSSCCCAACWWWCCCCCCCCCCCCCCAAAASSBBKK....",
    "...KSSCCCCAAAAWWWWWWWWWCCAAAAASSSBBKJK....",
    "....KSAACCCCCCCCAAAAAAAAAAAAAASBBBKJJJK...",
    "...KJKAAAAACCCCCCCCCCCCCCAAASSBBBKJJsK....",
    "...KJJKKAAAAAAAAAAAAAAAASSSSSSBKKJssssK...",
    "...KJJJJKKKAAAAAAAAAAAAASSSSKKKJssssssK...",
    "...KJJJJJJJKKKKKKKKKKKKKKKKKttttssKKssJK..",
    "...KJJJJJJJJtJJJJJtttJJttttttttssKKWKsJK..",
    "....KJJJJJttttsJJttttJtKKKttttsssKKKKsJK..",
    "....KJJJJtttttssttttttKKWWKttssssKHHKJJK..",
    "....KJJJttttssssHtttttKKWWKtssssssKKsJJK..",
    ".....KJJstttssssHtttttKKKKKsssssssssJJK...",
    ".....KHJssttsssHHtttttKHHHKssssssssJJJK...",
    "......KHHsssssHHsssssssKKKssssssHsJJJK....",
    ".......KHHHHHHHssssPPPPssssHssHHsJJJJK....",
    ".......KKhHHHHHssssPPPPsssssHHsJJJJJK.....",
    ".......KMKKhHHHHssssssssssssssJJJJJKK.....",
    "........KMRKKhhhhJsssssssssJJJJJJJKaK.....",
    ".......KWMRPPKKKhhhJJJJJJJJJJJJJKKMaK.....",
    "......KCWRRRRPPPKKKKKKJJJJJJJKKKMMASaK....",
    "......KWWRRRRRRRPPPPRRKKKKKKKRMMMMAAaK....",
    ".....KCWRRRRRRRRRRRRPPRRRRRRMMMMMcAASK....",
    ".....KCWRRRRRRRRMMMMMMMMMMMMMMMdcccASK....",
    ".....KCRRRRRRRRRMMMMMMMMMMMddddddccASaK...",
    ".....KCRRRRRRRRWcccMMMMddddddddddcccSaK...",
    ".....KRRRRRRRRWWcccdnddddddddddddcccSaK...",
    ".....KCCRRRRRRWWccddndddddddddddddcccaK...",
    ".....KCCCCCRRCCCccdddnddddddddddddcccaaK..",
    ".....KCCCCCCCCCCCcdddnddddddddaaaddccaaK..",
    ".....KACCCCCCCCCCcdddndddddaaadddddccaaK..",
    ".....KaACCCCCCCCCcdddndddddddddddddccaaK..",
    ".....KaAACCCCCCCCcddddnddddddddnnndcccaaK.",
    ".....KaaAAAACCCCCcddddnddnnnnnndddddccaaK.",
    "......KaaAAAAAAAAcddddnnndddddddddddccaaK.",
    "......KaaaAAAAAAAccdddddddddddddddddccaK..",
    ".......KaaaSAAAAAcccddddddddddddddddccK...",
    ".......KaaaaSSSSSccccdddddddddddccccKKK...",
    "........KKaaaaSSScccccddddccccccccKKhK....",
    "........KOKKKaaaacccccccccccccccKKhhhK....",
    ".......KJJOOOKKaaaaaaaacccccccKKhhhhK.....",
    "........KJJJJJJKKKaaaaaKKKKKKKhhhKKK......",
    "........KHJJJJJHHHKKKKK.....KKKKK.........",
    ".........KhHHHHHHhhhhK....................",
    "..........KKKhhhhhKKK.....................",
    ".............KKKKK........................"
  ] };
  const peel = { x: -2, y: 30, rows: [
    ".............................................KKKKKKKKKKK.....",
    ".........................................KKKKIIIIIIIIIIIKK...",
    "........K..............................KKIIIIIIIIIIIIIIIIIK..",
    ".....KKKCKKK..........................KIIIIIIIIIIIIIIIIIIIIK.",
    "...KKWWWWCCCKK......................KKIIIIIIIIIIIIIIIIIIIIITK",
    "..KCWWWWWWCCAAK....................KIIIIIIIIIIIIIIIIIIIIIIIIK",
    ".KCWWWWWWWCCCASK...................KIIIIIIIIIIIIIIIIIIIIIIITK",
    ".KWWWWWWWWCCCAAK..................KIIIIIIIIIIIIIIIIIIIIIIIITK",
    "KCWWWWWWWWCCCAASK............KKKKKKTIIIIIIIIIIIIIIIIIIIIOOTHK",
    "KCWWWWWWWCCCAAASK...........KttttsJTIIIIIIIIIIIIIIIIIIOOTTHHK",
    "KCWWWWWWCCCCAASSK..........KtttttssTTIIIIIIIIIIIIIIIOOTTTHHK.",
    "KCCCCCCCCCCAAASSK.......KKKstttttssHTTTIIIIIIIOOOOOOTTTTHHK..",
    "KCCCCCCCCCAAAStssKK.KKKKJJIsttttsssHHHTTOOOOOOTTTTTTTHHHHK...",
    "KACCCCCCCAAAtttttssKJJJIIIOstttssssHHHHHTTTTTTTTTTHHHHHHK....",
    "KAAACCCAAAAttttttsssIIIOOOOssssssssHHHHHHHHHHHHHHHHHHKKK.....",
    ".KAAAAAAAAtttttttssssOOOOOJsssssssHHKKKKKHHHHHHHHKKKK........",
    ".KSSAAAASSttttttsssssOOJJJJHsssssHHK.....KKKKKKKK............",
    "..KSSSJJJIsttttsssssHJJJHHHHKHHHHHK..........................",
    "...KJIIIIOssssssssssHHHHHKKK.KKKKK...........................",
    "..KIIOOOOOsssssssssHHKKKK....................................",
    ".KOOOOOOOJJsssssssHHK........................................",
    ".KHOOJJJJJHHssssHHHK.........................................",
    ".KHHJJHHHHHKKKHHHKK..........................................",
    "..KHHHHKKKK...KKK............................................",
    "...KKKK......................................................"
  ] };
  const loaf = { x: 34, y: 22, rows: [
    ".........KKKKKKK.........",
    "......KKKTTTTTTTKKK......",
    ".....KTTIIIFTTTTFTOK.....",
    "....KTIIIIFFFTTFFFTOK....",
    "...KTFIIIJJFFFJJFFFOOK...",
    "..KTFFFIIIJJFFFJJFFFOJK..",
    ".KTJJFFFIIIJJFFFJJFFFJJK.",
    ".KTTJJFFFITTJJFTTJJFOJJK.",
    "KTTTTJJFFFTTTJJJTTJJJJJHK",
    "KTTTTTJJFTTTTTJTTOOJJJJHK",
    "KOTTTTTJJJTTTTTTOOOJJJJHK",
    ".KTTTTTTJTTTTTOOOOJJJJHK.",
    ".KOOOOTTTTTTOOOOJJJOOHHK.",
    "..KOOOOOOOOOOOOJJOOJHHK..",
    "...KJOOOOOOOOOOOOJJHHK...",
    "....KJJJJJJJJJJJJHHHK....",
    ".....KJJJJJJJJHHHHHK.....",
    "......KKKHHHHHHHKKK......",
    ".........KKKKKKK........."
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
    const k=(t+13)%48;
    const flick=Math.max(0,1-Math.abs(k-9)/6);
    const air=Math.max(0,1-((k-16)/9)**2);
    const settle=k>25&&k<32?Math.sin((k-25)*Math.PI/7):0;
    paint(chef);
    turn(peel,14,46,(-.14*flick+.09*settle)*180/Math.PI,0,0,true);
    turn(loaf,46,31,-.31*air*180/Math.PI,-Math.round(2*air),Math.round(-16*air+3*settle),true);
    return canvas;
  };
})();
return baker_iso;
},
function(){
const hauntedmirror_iso = (() => {
  // 眠れぬ魔鏡　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", F: "#fff2ce", J: "#aa5128", f: "#49266a"
  };
  const mirror = { x: -3, y: -4, rows: [
    ".............................K.............................",
    ".................KKK......KKKHKKK......KKK.................",
    "...............KKKKKKKK.KKFFHpHYYKK.KKKKKKKK...............",
    ".............KKKKOOOKKKKFFFHpppHYYGKKKKOOOKKKK.............",
    "...........KKKKGYYYGOOOFFHHpWWppHHGOOOOGYYYGKKKK...........",
    "..........KKKGYYGGGYYYGFHHppWWpppHHOGYYYGGGYYGKKK..........",
    ".........KKGYYGGGGGGGGYHHpppppMMMMHHHGGGGGGGGYYGKK.........",
    ".........KKGYGGGGOGGGGYYHHMMMMMMMHHOHGGGGOGGGGYGKK.........",
    ".........KKGYGGOOHHHOGGYYHHMMMMMHHOOHGOHHHOOGGYGKK.........",
    "........KKGYGGOOHOHHHHHGYYHpMMMMHOOHHHHHHOHOOGGYGKK........",
    "........KKGYGGOGYGOHKHHGGGHHMMMHHOHHHHKHOGYGOGGYGKK........",
    "........KKGGYYGYGGOOKKKKOOOHHMHHHHHKKKKOOGGYGYYGGKK........",
    "........KKGGGGYGGGOHKDDhhfHHHHHHHggfffKHOGGGYGGGGKK........",
    "........KKHGGGGGGOHHKDfhhfggfHffgggffgKHHOGGGGGGHKK........",
    "......KKKKHHHGGGOHHHKffhhfggffffgggffgKHHHOGGGHHHKKKK......",
    ".....KKKKOOJJHHOHHHKgffhffgggfffggggfggKHHHOHHJJOOKKKK.....",
    "....KKOOOOOOJHHHHHKfghfhffgggffgggggfgggKHHHHHJOOOOOOKK....",
    "...KKOOOOOOJJHKKKKhfhgffffgggffgggggfggggKKKKHJJOOOOOOKK...",
    "..KKOOOOOJJHHHKGDhhhgiffffgggfffffffggggggggKHHHJJOOOOOKK..",
    ".KKOOOJJHHHHHKGGDhfhigfffggfffffffffffggggggDKHHHHHJJOOOKK.",
    "KKOOOJJHHHHKKHGDfhhfigffffffffffffffffffgggggDKKHHHHJJOOOKK",
    "KKOOOJJHKKKKYGGDfhfiggfffffffffffffffffffggggDGKKKKHJJOOOKK",
    "KKHOOOJHKOJJKGDDfhfiggffffffffffffffffffffgggDKJJOKHJOOOHKK",
    "KKHOOOJJOOOJHKDghfigggfffffffffffffffffffffggKHJOOOJJOOOHKK",
    ".KKOOOOOOOJJHKDghfiggffffffffffffffffffffffffKHJJOOOOOOOKK.",
    ".KKHOOOOOJJHHKDghfiggffffffffffffffffffffffffKHHJJOOOOOHKK.",
    ".KKHHHOOJJHHKDgghifgffffffffffffffffffffffffffKHHJJOOHHHKK.",
    "..KKHHHOHHHKGDghfifgfffffffffffffffffffffffffffKHHHOHHHKK..",
    "...KKKOYOHKGGDghffffffffffffffffffffffffffffffDDKHOYOKKK...",
    "...KKOYYYOKGGDghffffffffffffffffffffffffffffffDDKOYYYOKK...",
    "..KKOOYYYOOKGDghgfffffffffffffffffffffffffffffDKOOYYYOOKK..",
    ".KKOOYYYYYOOKDghgfffffffffffffffffffffffffffffKOOYYYYYOOKK.",
    "..KKOOYYYOOKGDghgffffffffffffffffffffffffffffffKOOYYYOOKK..",
    "...KKOOYOOKGGDghgffffffffffffffffffffffffffffffDKOOYOOKK...",
    "...KKOOOOOKGGDghggfffffffffffffffffffffffffffffDKOOOOOKK...",
    "....KKOOOKGGGDggggfffffffffffffffffffffffffffffDGKOOOKK....",
    "....KJKOOOKGGDggggfffffffffffffffffffffffffffffDKOOOKK.....",
    "....KKGGGOHKGDggggfffffffffffffffffffffffffffffKHOGGGKK....",
    "...KKGGGOOHKGDggggfffffffffffffffffffffffffffffKHOOGGGKK...",
    "..KKGGGOOHHKGDDgggfffffffffffffffffffffffffffffKHHOOGGGKK..",
    "..KKGGGOHHKHGGDggggfffffffffffffffffffffffffffDGKHHOGGGKK..",
    ".KKGGGOOHKOOHGDggggfffffffffffffffffffffffffffDGHKHOOGGGKK.",
    "KKGGGOOHHKOOHGDDgggfffffffffffffffffffffffffffDGHKHHOOGGGKK",
    "KKGGGOHHKJKKKGGDggggffffffffffffffffffffffgffDKKKHKHHOGGGKK",
    "KKGGGOOKHKGOOKGDggggfffffffffffffffffffffgfffKOOGKHKOOGGGKK",
    "KKHGGGOHKGGGOOKGDggffffffffffffffffffffffgffKOOGGGKHOGGGHKK",
    "KKHGGGOHKHGGGOHKDggfffffffffffffffffffffgffKHOGGGHKHOGGGHKK",
    ".KKGGGGOOHGGGOOKGDgfffffffffffffffffffffgffKOOGGGHOOGGGGKK.",
    ".KKHGGGGGOGGGGOHKDDffffffffffffffffffffgffKHOGGGGOGGGGGHKK.",
    ".KKHHGGGGGGGGOJJJKDDfffgffffffffffffffgffKJJJOGGGGGGGGHHKK.",
    "..KKHHHGGGGGOJOJJHKDDffgffffffffffffggffKHJJOJOGGGGGHHHKK..",
    "...KKHHHHGOOJOJJJHKGDDfgffDffffffffgffDDKHJJJOJOOGHHHHKK...",
    "....KKKHHHHHOJJJHHKGGJJfffDDDfffffgfGGJJKHHJJJOHHHHHKKK....",
    ".....KKKKHHJOJJHHKGGGGGGJJDDDffDDGGGGGGJJKHHJJOJHHKKKK.....",
    "......KKKKJOJJJHKHOGGGGGGGGYYYGGGGGGGGOJJHKHJJJOJKKKK......",
    ".....KKKJJOJJJHHKHOOOGGGGGYYYYYGGGGGOOOJJHKHHJJJOJJKKK.....",
    "....KKJJOOJJJHHKKHHJOOOOGYYYfffGGOOOOJJJHHHKHHJJJOOJJKK....",
    "...KKHOOJJJJHHKK.KHHHJJOGYYfiiffGOHJJJHHHHKKKHHJJJJOOHKK...",
    "...KKHJJJJHHHKK...KHHHHHGYYfffffOOHHHHHHKK..KKHHHJJJJHKK...",
    "...KKHHHHHHHKK.....KKHHHGGGfffffOOHHHHKK.....KKHHHHHHHKK...",
    "....KKHHHHKKK........KKKHGGGfffOOHHHKK........KKKHHHHKK....",
    ".....KKKKKKK............KKOOOOOHHKKK...........KKKKKKK.....",
    "......KKKK................KHHHHHK................KKKK......",
    "...........................KKKKK..........................."
  ] };
  const eyes = { x: 15, y: 20, rows: [
    "D......................DD",
    "DDDD.................DDYD",
    "DYYDDDD............DDYYYD",
    "DYYFYYYDDD......DDDYYKKYD",
    "DYYYYYKKYYD....DYYYYYKKYD",
    ".DYYYYKKYYD....DYYYYYKKG.",
    "..DGGYKKYGD.....DGGGGGD..",
    "...DDGGGGD.......DDDD....",
    ".....DDDD................"
  ] };
  const grin = { x: 19, y: 29, rows: [
    "..................KK",
    "K...............KKFK",
    "KKK...........KKFFK.",
    "KFFKKKKKKKKKKKFFFK..",
    ".KFFFFFFFFFFFFKFK...",
    "..KFKFKKKKKKKKFK....",
    "...KKKMMMMMKKKK.....",
    "....KKMPPPMKK.......",
    "......KKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const k=(t+35)%72;
    paint(mirror);
    if(k<23)each(mirror,(x,y,c)=>{
      const light=x+Math.round(y*.64)-3*k;
      if((light===8||light>0&&light<6)&&"fgh".includes(c)&&y>5&&y<51)dot(x,y,light<=2?"W":"i");
    });
    const open=Math.min(1,Math.max(0,(k-14)/5),Math.max(0,(64-k)/6));
    each(eyes,(x,y,c,i,j)=>{
      if(Math.abs(j-4)<=5*open)dot(x,y,open?c:"D");
    });
    if(k>24&&k<58)paint(grin,0,Math.round(Math.sin(t*Math.PI/9)));
    return canvas;
  };
})();
return hauntedmirror_iso;
},
function(){
const tapir_iso = (() => {
  // 夢見るバク　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    q: "#363047", Z: "#10959a", n: "#bcf4ff", Q: "#0b5263"
  };
  const tapir = { x: -1, y: 10, rows: [
    "...................KKKKKKKKK..................",
    "...........KKKKKKKKWWWWWWWCCKKKK..............",
    "........KKKBBBBWWWWWWWWWWWWWWCCAKK............",
    ".......KBBBBBWWWWWWWCCCCCCCWWWCCCAKK..........",
    ".....KKBBBBWWWWWWWCCWWWWWWWWWWWCCCCAK.........",
    "....KBBBBBWWWWWWCCWWWWWWWWWWWWWWCCCCAK........",
    "....KBBBBBBWWWWWWWWWWWWWWWWWWWWWCCCCAK........",
    "...KBBBBBBBWWWWWWWWWWWWWWWWWWWWWWCCCCK........",
    "..KBBBBBBBBWWWWWWWWWWWWWWWWWWWWWWCCCCDK.......",
    ".KqBBBBBBBBWWWWWWWWWWWWWWWWWWWWWCCCCCDDK......",
    ".KBBBBBBBBBBWWWWWWWWWWWWWWWWWWWWCCCCCDDK......",
    ".KBBBBBBBBBBWWWWWWWWWWWWWWWWWWWWCCCCCDDDK.....",
    "KqBBBBBBBBBBWWWWWWWWWWWWWWWWWWWCCCCCCDDDK.....",
    "KqBBBBBBBBBBWWWWWWWWWWWWWWWWWWCCCCCCADDDqK....",
    "KqBBBBBBBBBBBWWWWWWWWWWWWWWWWWCCCCCCADDDqK....",
    "KqBBBBBBBBBBBWWWWWWWWWWWWWWWWCCCCCCAADDDqK....",
    "KqDBBBBBBBBBBWWWWWWWWWWWWWWCCCCCCCAAADDqqK....",
    ".KDBBBBBBBBBBWWWWWWWWWWWWWCCCCCCCAAAADDqqK....",
    ".KDDDBBBBBBBDDWWWWWWWWWWCCCCCCCCAAAAADqqqK....",
    ".KBDDDDDDDDDDDWWWWWWWWCCCCCCCCCAAAAAADqqqKK...",
    "..KDDDDDDDDDDDWWWWCCCCCCCCCCCCAAAAAASqqqSSKK..",
    "..KBDDDDDDDDDDCCCCCCCCCCCCCCAAAAAASSSqqqBBBKK.",
    "...KBDDDDDDDDDDCCCCCCCCCCCAAAAAAASSSSqqBBBBBKK",
    "...KDqDDDDDDDDDCCCCCCCCAAAAAAAAASSSSSqqBBBBqKK",
    "....KDBqDDDDDDqCCCCAAAAAAAAAAASSSSSBBqBBBBDqKK",
    "....KKDDqqqqqqqAAAAAAAAAAAAASSSSSSBBBBBBBBDqKK",
    "....KKBDDDDqqqqqAAAAAAAAASSSSSSSBBBBBBBBBBDqKK",
    "....KKBBDDDDDDDDAAAAASSSSSSSSSBBBBBBBBBBBBDqKK",
    "....KKBBBBqDDDDDSSSSSSSSSSSSBBBBBBBBBBBBBBDqKK",
    "....KKBBBBBBqqqqSSSSSSSSBBBBBBBBBBKBBBBBBBDqKK",
    "....KKBBBBBBBDqqBBBBBBBBBBBBBBBBqKKBBBBBBBDqKK",
    "....KKDBBBBBBDqKKKKBBBBBBBBBBBBDqKKDBBBBBBDqKK",
    "....KKDACBBBAAqKK..KKKKKBBBBBBBDqKKDACBBBAAqKK",
    ".....KKABBADDSKK......KKBBBBBBBDqKKKABBADDSKK.",
    "......KKBBBDDKK.......KKBBBBBBBDqKKKKBBBDDKK..",
    ".......KKKKKKK........KKBBBBBBBDqKK.KKKKKKK...",
    "........KKKKK.........KKDBBBBBBDqKK..KKKKK....",
    "......................KKDACBBBAAqKK...........",
    ".......................KKABBADDSKK............",
    "........................KKBBBDDKK.............",
    ".........................KKKKKKK..............",
    "..........................KKKKK..............."
  ] };
  const head = { x: 15, y: 5, rows: [
    "......................KKK..........",
    ".....................KWWCK.........",
    "....................KWWWWCK........",
    "...................KWWWWWWCK.......",
    "....KKKKKK........KWWDDDDDCCK......",
    "...KKKKKKKKK......KWWDDDDDCCK......",
    "..KKCCCCCCKKK.....KWDDDDDDDCK......",
    ".KKCCCCCCCCCKK...KCWDDPPPDDCAK.....",
    ".KKCCCDDDCCCCKK..KCWDDPPPDDAAK.....",
    "KKCCCDDDDDDCCKK..KCWDDPPPDDAAK.....",
    "KKCCDDDDDDDDCCKKKBBBBBPPPPDAK......",
    "KKCDDDDDDDDDDCKBBBBBBBBBBDDAK......",
    "KKCDDDDPPPDDDCCKBSSSSSBBBBDDKK.....",
    "KKCDDDDPPPPDDCSSSBBBBBBBBBBDDDK....",
    "KKCDDDDPPPPPDDCKBBBBBBBBBBBBDDDK...",
    ".KKCDDDPPPPPDDCKBBBBBBBBBBBBDDDDK..",
    ".KKCDDDPPPPPDDCKBBBBBBBBBBBBDDDDK..",
    "..KKDDDDPPPPDDCKBBBBBBBBBBBBDDDDDK.",
    "..KKCDDDDPPPDCKBBBBBBBBBBBBBDDDDDK.",
    "...KKCDDDDDDCCKBBBBBBBBBBBBDDDDDKqK",
    "....KKKCDDDCCKBBBBBBBBBKBBDDKDDKDqK",
    "....KBBKKKKKKBBKBBBBBBKKKBDDDKKDDqK",
    "....KBBBBBBBBBKKKKBBKKKKBDDDDDDDDqK",
    "....KBBBBBBBBBBKKKKKKKKBDDDDDDDDDqK",
    "....KDBBBBBBBBBBKKKKKKDDDDDDDDDDqqK",
    "....KDDBBBBBBBBBBBKKBDDDDDDDDDDqqqK",
    ".....KDDDBBBBBPPPBDDDDDDDDDDDDqqqK.",
    ".....KDDDDDDDPPPPPDDDDDDDDDDDqqqqK.",
    "......KDDDDDDDPPPDDDDDDDDDDDqqqqK..",
    "......KDDDDDDDDDDDDDDDDDDDDqqqqqK..",
    ".......KDDDDDDDDDDDDDDDDDqqqqqqK...",
    "........KqDDDDDDDDDDDDDqqqqqqqK....",
    ".........KKqDDDDDDDDqqqqqqqqKK.....",
    "...........KKqqqqqqqqqqqqqKK.......",
    ".............KKKKqqqqqKKKK.........",
    ".................KKKKK............."
  ] };
  const nose = { x: 36, y: 26, rows: [
    "...BBBDDK............",
    "..BBBBBDDK...........",
    ".BBBBBBBDDK..........",
    "qBBBBBBBBDDK.........",
    "DBBBBBBBBBDDKKKKK....",
    "qDBBBBBBBBBBBBBDDK...",
    "qDDBBBBBBBBBBAAAAAK..",
    "qqDDBBBBBBBBAADAADSK.",
    ".qqDDBBBBBBAAADDADDBK",
    ".KqqDDBBBBBAAAAAAASBK",
    "..KqqDDBBBBSAAAAASSBK",
    "...KqqDDBBBBSSSSSBBqK",
    "....KqqDDDDDDBBBBBqqK",
    ".....KqqDDDDDDDDDqqK.",
    "......KqqqqqqqqqqqK..",
    ".......KqqqqqqqqqK...",
    "........KKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 60;
    const k=(t+29)%60, a=t*Math.PI/30, y=Math.round(Math.sin(a));
    paint(tapir);
    paint(head,0,y);
    turn(nose,42,30,-.17*Math.cos(a)*180/Math.PI,0,y);
    if(k<46){
      const r=2+Math.round(8*k/45);
      const v=34-r+y;
      for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
        const d=Math.sqrt(i*i+j*j);
        if(d<=r+.36&&d>=r-1.8)dot(51+i,v+j,d>r-.66?"Q":j>i?"Z":"n");
      }
      disc("W",51-Math.floor(r*.5),v-Math.floor(r*.5),r>5?1:0);
      if(r>5)line("n",53,v+r-3,55,v+r-4);
    }else if(k<53){
      for(let i=0;i<5;i++){
        const angle=i*Math.PI*.4;
        star(51+Math.round(10*Math.cos(angle)),23+Math.round(11*Math.sin(angle)),k<49?2:1,"n");
      }
    }
    return canvas;
  };
})();
return tapir_iso;
},
function(){
const emberhammer_iso = (() => {
  // 紅蓮の戦槌　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", h: "#512531",
    o: "#ff6b22", T: "#ea9647", F: "#fff2ce", I: "#ffdaac",
    J: "#aa5128"
  };
  const hammer = { x: -2, y: -1, rows: [
    "........................KKK.....................................",
    ".......................KDDDKKKKK................................",
    "......................KDDDSSDDDDKKK.............................",
    "......................KDDSAASSSSDDDK............................",
    ".....................KDDDACAAAASSGBDKK..........................",
    "....................KDDDACAAAASSGFqBDDK.........................",
    "....................KDDSACAAAASSFqqqBDDK........................",
    "...................KDDSACAAAASSGFqSqqqBDK.......................",
    "..................KDDDACAAAASSGFqSSSqqqBDKK.....................",
    ".................KDDDACAAAAASSFqqSSSSSqqBDDK....................",
    ".................KDDSACAAAASSGFqSSSSSSSqqBDDK...................",
    "................KDDSACAAAASSGFqSSSSSHSSSqqBDDK..................",
    "...............KDDDACAAAAASSFqSSSSSHGHSSSqqqBDK.................",
    "...............KDDACAAAAASSGFqSSSSHGGGHSSSBqqBDKK...............",
    "..............KDDSACMMMMMMMFqSSSSHGGMGGHSSSSqqBDDK..............",
    ".............KDDSACAAAASSSFMMMSSSHGMMMGGHSSSSqqBDDK.............",
    ".............KDDACAAAAASSGFSSSMSHGMMPMMGGHSSSSqqqDDK............",
    "............KDDACAAAAASSGFqSSSMHGGMPPPMMGGHSSSSBqqBDKK..........",
    "...........KDDSACAAAASSGFqSSSSHMGMPPWPRMMGGHSSSSBqqBDDK.........",
    "..........KDDSACAAAAASSGFSSSSHGMMPPWWPPRMMGGHBSSSSqqBDDK........",
    "..........KDDACAAAAASSGFSSSSHGGMMPWWWWPRRMMGGHBBSSSqqBDDK.......",
    ".........KDDSSAAAAASSGFqSSSBHGMMPWWWWWPPRRMMGGHBBBSSBqqDDKK.....",
    ".........KDDDSSAAAASSGFSSBBHGGMPWWWWWPPPRRRMMGGHBBBBBBqqBDDK....",
    ".........KDDDDDSSASSGFSBBBHGGMPPPPWWPPPRRRRRMMGGHBBBBBBqqBDDK...",
    ".........KDDDDDDBSSGFqBBBHGGMMMRPPPPPPRRRRRMMGGHBBBBBBqqOGBDDK..",
    ".........KDDDDDDDBBGFBBBBBHGGMMMRRRPPRRRRRMMGGHBBBBBBBqOGDSDDK..",
    ".........KDDDDDDDDGFBBBBBBBHGGMMMRRRRRRRMMMMGGHBBBBBBqqOGSSSDDK.",
    ".........KDDDDDDDDDDBBBBBBBBHGGMMMRRRRRRRMMGGHBBBBBBqqOGSSSCDDK.",
    "..........KDDDDDDDDDDDBBBBBBBHGGMMMRRRRRMMGGHBBBBBBqqOGDSSCSSDDK",
    "...........KKDDDDDDDDDDBBBBBBBHGGMMMRRRMMGMHBBBBBBBqqGDSSCSSDDDK",
    ".............KDDDDDDDDDDBBBBBBBHGGMMMRMMGGMHBBBBBBqqOGSSSCSDDDK.",
    "..............KDDDDDDDDDDDBBBBBHHGGMMMMMGHHMBBBBBqqOGSSSCSSDDDK.",
    "...............KKDDDDDDDDDDBBBqBHHGGMMMGGHBMMMBBBqOGDSSCSSDDDK..",
    ".................KDDDDDDDDDDBBBqBHHGGMGGHBBBBBMMMMMMMSCSSDDDK...",
    ".................KKKDDDDDDDDDDBBBBHHGGGHBBBBBBBqqOGSSSCSDDDDK...",
    "...............K..KMKDDDDDDDDDDBBBqHHGHHBBBBBBBqOGSSSCSSDDDK....",
    "..............KIKKOOMKKDDDDDDDDDDBBqHHHBBBBBBBqqGDSSCSSDDDK.....",
    ".............KTTIOOTTMMKDDDDDDDDDDBBqHBBBBBBBqqGDSSCSSDDDK......",
    ".............KMTTIITTTTMKDDDDDDDDDDBBBqBBBBBqqOGSSCSSDDDDK......",
    ".............KMMTTTITTOOMKKDDDSDDDDDDBBqBBBBqqGSSSCSSDDDK.......",
    "...........K.KOMMTTTTOOJJMMKDDDSDDDDDDBBqqBqqGDSSCSSDDDK........",
    "..........KIKJOTMMMTTTTJHHhhKKDDSSDDDDDDBBqqGDSSCSSDDDDK........",
    ".........KTTIOTTTMMMTTTTHhhK..KDDDSDDDDDDBBOGSSSSSDDDDK.........",
    ".........KMTTIITTTTMMTTTThK....KKDDSDDDDDDBGDDSSSSDDDK..........",
    ".........KMMTTTITTOJMMMThK.......KDDSSDDDDODDDSSSDDDDK..........",
    ".......K.KOMMTTTTOOJHMMMK.........KDDDSDDDDDDDDSDDDDK...........",
    "......KIKOOTMMMTTTTJHhhK...........KKDDSDDDDDDDDDDDK............",
    ".....KTTIOTTTMMMTTTTHhK..............KDDDDDDDDDDDDK.............",
    "...KKKMTTIITTTOMMTTTThK...............KKDDDDDDDDDDK.............",
    "..KYOOMMTTTITOOJMMMThK..................KKKKDDDDDK..............",
    ".KYFYOOMMTTTTOJJHMMMK.......................KKKKK...............",
    "KGGYFYOOMMMTTTTHHhhK............................................",
    "KHGGYFYOOMMMTTTThhK.............................................",
    "KHHGGYFYYOOMMTTTTK..............................................",
    ".KHHGGYFFYOOMMMTK...............................................",
    "..KHHGGYYFYOOMMMK...............................................",
    "..KhHHGGGYFYOOhK................................................",
    "...KhHHGGGYFYOOK................................................",
    "...KhhHHHGGYFYOOK...............................................",
    "....KhhHHHGGYGGOHK..............................................",
    ".....KKhhHHGGGOOHK..............................................",
    ".......KKKHHGOOHHK..............................................",
    "..........KHHHHHK...............................................",
    "...........KHHHK................................................",
    "............KKK................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 60;
    const k=(t+20)%60;
    paint(hammer);
    const reach=Math.min(1,Math.max(0,(k-4)/20),Math.max(0,(48-k)/12));
    if(reach>0){
      disc("o",34,22,Math.ceil(reach*4));
      star(34,22,Math.round(reach*3),"Y");
    }
    for(const side of [-1,1]){
      for(let j=0;j<reach*13;j++){
        const x=34+side*(j<8?Math.round(4+.45*j):j+Math.floor((j-7)*.8));
        const y=22+side*Math.min(9,3+j);
        disc("o",x,y,1);
        dot(x,y,"Y");
      }
    }
    if(k>25&&k<34)star(18,13,2,"W");
    return canvas;
  };
})();
return emberhammer_iso;
},
function(){
const pho_iso = (() => {
  // 香草のフォー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const bowl = { x: -2, y: 16, rows: [
    ".................VVV.......................................",
    "..............VVVUUUVVV....................................",
    ".............VUFFLLLFFNV................VVV......V.........",
    "............VUFFLLLLLFFNVKKKKKKKKKKKKKKVUUUVV..VVNV........",
    ".........VVVUFLLFLLLFLLFNVCCCCCCCCCWWWVUUUUUUVVNLNNV.......",
    "........VUUVFLLLLFLLFLLLFVCCCCCCCCCCCCVUULUUUUNLNNNV.......",
    ".......VUUVUFFFFLFLFLLLLFVVHHHHHHHHHHCVUUULUUNLNNNNV.......",
    ".......VUUVUFLLLFFFFFLLLFVVHHHHHHHHHHVUUUUULNLNNNNNV.......",
    "......KVUUVUFLLLLFLFLFFFFVVTTTTTTTTTVUUUUUUULNNNNNVWK......",
    "....KKVUUUVNFLLLLFLLFLLLFVVFFFFFFTTTVUUUUUUUNLNNNVCCWKK....",
    "...KWVUUUUVNNFLLFLLLFLLFVVVOOOOOOFTTVUUUUUUUNNLNVHCCCWWK...",
    "..KWWVUUUUUVNNFFLLLLLFFVVVVWWWWWOFTTTVUUUUUVUNULVHHCCCWWK..",
    ".KWWCVUUUUUVNNNFFLLLFFVVVVWWWWWWOFTTTTVVVVVFVVVVTTHHCCCWWK.",
    ".KWCCCVUUUUVVVNNNNVVVVVVVWWWWOOFFTTTFFFOHHHHJJJJHHTTHCCCWK.",
    "KWWCCHTVVVVVUVVVVVVVVVVVHHOOOFFFTTTFFOHHssssssssJJHTTHCCWWK",
    "KWWCCHTTTTFFVUVVVVVVVVVVJJHFFTTTTTFOWHssstssssstsJJHTHCCWWK",
    "KWWCCTTTFFOOWVVVVVVVVVVtsJJHTTTTTTFOHsssHHHHsttsJJJHTTCCWWK",
    "KWWCCTTTFOWWHssststssttsJJJHTTTFFFFHHHHHJJJJHHsJJJJHTTCCWWK",
    "KWWWCTTTFOWHssstsssttssJJJJHFFFFOOHHssssssssJJHJJJHTTTCWWWK",
    "KNWWWCTTFOOHJssssssssJJJJJHFFOOWWHssstssssstsJJHHHTTTCWWWNK",
    ".KWWWWTTTFFHJJJJJJJJJJJJHHOOWWWWHssststssttsJJJHTTTTTWWWWK.",
    ".KNWWWWTTTTTHJJJJJJJJJJHFOWWWWWHssstsssttssJJJJHTTTTWWWWNK.",
    ".KVNWWWWWTTTTHHJJJJHHHHWFOWWWWWHJssssssssJJJJJHTTTWWWWWNVK.",
    "..KVNNWWWWWTTTTHHHHWWWWOFFFFFFFHJJJJJJJJJJJJHHTTWWWWWNNVK..",
    "..KVVNNWWWWWWTTFFOOOOOOFFTTTFFFFHJJJJJJJJJJHTTWWWWWWNNVVK..",
    "...KVVNNNWWWWWWWFFFFFFFTTTTTTTTTTHHJJJJHHHHWWWWWWWNNNVVK...",
    "...KCVVVNNNWWWWWWWWWWTTTTTTTTTTTTTTHHHHWWWWWWWWNNNNVVVSK...",
    "....KCVVVVNNNWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWNNNNNVVVVSK....",
    "....KCCCVVVVNNNNNWWWWWWWWWWWWWWWWWWWWWWWNNNNNNNVVVVSSSK....",
    ".....KCCCCVVVVVNNNNNNNNWWWWWWWWWWNNNNNNNNNNNVVVVVSSSSK.....",
    ".....KCCCCCCVVVVVVVVNNNNNNNNNNNNNNNNNNNVVVVVVVVSSSSSSK.....",
    "......KCCCCCCCCVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAASSSSSSK......",
    ".......KCCCCCCCCCCCVVVVVVVVVVVVVVVVVVVVVAAAAASSSSSSK.......",
    "........KACCCCCCCCCCCCCCCCCCVVVCCCAAAAAAAAAASSSSSSK........",
    ".........KAAACCCCCCCCCCCCCCCCCCCAAAAAAAAAAASSSSSSK.........",
    "..........KKAAAACCCCCCCCCCCCCAAAAAAAAAAAAASSSSSKK..........",
    "............KAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSK............",
    ".............KKAAAAAAAAAAAAAAAAAAAAAAASSSSSSKK.............",
    "...............KSAAAAAAAAAAAAAAAAAAASSSSSSBK...............",
    "...............KSSCCAAAAAAAAAAAAAASSSSSSSBBK...............",
    "................KSAACCCCAAAAAASSSSSAAASBBBK................",
    ".................KAAAAAACCCCCCCCCCASSSBBBK.................",
    "..................KKAAAAAAAAAAAAASSSSSBKK..................",
    "....................KKKKAAAAAAAAASSKKKK....................",
    "........................KKKKKKKKKKK........................"
  ] };
  const sticks = { x: 19, y: -2, rows: [
    "..............................K..........",
    "............................KKJK.........",
    "..........................KKJJJJK........",
    "........................KKJJJJJHK........",
    ".......................KJJJJJJHHK........",
    ".....................KKJJJJJHHHK.....KK..",
    "...................KKJJJJJHHHKK...KKKJJK.",
    ".................KKJJJJJHHHKK...KKJJJJJJK",
    "................KJJJJJJHHKK..KKKJJJJJJJHK",
    "..............KKJJJJJHHHK.KKKJJJJJJJJHHHK",
    "............KKJJJJJHHHKKKKJJJJJJJJHHHHKK.",
    "..........KKJJJJJHHHKKKJJJJJJJJJHHHKKK...",
    ".........KJJJJJJHHKKKJJJJJJJJHHHHKK......",
    ".......KKJJJJJHHHKJJJJJJJJHHHHKKK........",
    ".....KKJJJJJHHHJJJJJJJJHHHHKKK...........",
    "...KKJJJJJHHJJJJJJJJJHHHKKK..............",
    "..KJJJJJJHJJJJJJJJHHHHKK.................",
    ".KJJJJJJJJJJJJJHHHHKKK...................",
    "KJJJJJJJJJJJHHHHKKK......................",
    "KHJHJJJJJJHHHKKK.........................",
    "KHHHHJJHHHHKK............................",
    ".KKKHHHHKKK..............................",
    "....KKKK................................."
  ] };
  const rim = { x: 10, y: 41, rows: [
    "CC.............................",
    "WWCCC........................CC",
    "..WWWWCCC................CCCWW.",
    "......WWWWWCCCCCCCCCCCCCCWWW...",
    "...........WWWWWWWWWWWWWW......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a=t*Math.PI/30, lift=(1+Math.cos(a))/2;
    const y=Math.round(15-17*lift);
    paint(bowl);
    for(let i=0;i<4;i++){
      for(let j=15+y;j<36;j++){
        const x=22+3*i+Math.round(1.3*Math.sin(a+j/4+i/2));
        line("T",x,j,x+2,j);
        line(i%2?"W":"F",x,j,x+1,j);
      }
    }
    paint(sticks,0,y);
    paint(rim);
    if(t<13)disc("I",36,18+Math.round(t*1.25),1);
    return canvas;
  };
})();
return pho_iso;
},
function(){
const clocktower_iso = (() => {
  // 街角の時計塔　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", v: "#984229",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", Q: "#0b5263"
  };
  const tower = { x: -6, y: 0, rows: [
    ".....................KKK.......................",
    "....................KYYGK......................",
    "...................KYYYYGK.....................",
    "..................KGYYYGGHK....................",
    "..................KGYYGGOHK....................",
    "..................KOGGGOOHQK...................",
    ".................KXXOOOOHZZZKK.................",
    "................KXXXXHHHZZZZZQKK...............",
    "..............KKXXXXZZXZZZZZZZZQK..............",
    ".............KZXXXXXZZXZZZZZZZZZZKK............",
    "............KZXXXXXZZXZZZZZZZZZZZZQK...........",
    "...........KZXXXXXZZZXZZZZZZZHHHHHZZKK.........",
    "..........KXXXXXXXZZZXZZZZZZHHHHHHHZZZKK.......",
    "........KKXXQXXXXZZZZXZZZZZHHHKKKHHHZZZQK......",
    ".......KZXXXXQQXXZZZZXZZZZHHKKKKKKKHHZZZZKK....",
    "......KZXXXXXXXQQZZZZXZZQQHHKKKKKKKHHZQZZZZKK..",
    ".....KZXXXXXXXXZZQQZZXQQZZHKKKKKKKKKHQZZZZZZQK.",
    "...KKXQXXXXXXXXZZZZQQQZZZHHKKKKKKKKKHHZZZZZQQQK",
    "..KZXXXQQXXXXXZZZZZZZXZZZHHKKKKKKKKKHHZZZQQQGQK",
    ".KZXXXXXXQQXXXZZZZZZZXZZZHHKKKKKKKKKHHZQQQGGQQK",
    "KZXXXXXXXXXQQZZZZZZZZXZZZHHKKKKKKKKKHHQQGGQQQQK",
    "KGGZZXXXXXXXXQQZZZZZZXZZZHHKKKKKKKKKHHGGQQQQKK.",
    "KQQGGZZZZXXXZZZQQZZZXZZZQHHKKKKKKKKKHTTQQQKK...",
    "KQQQQGGZZZZZZZZZZQQZXZQQZHHKKKKKKTTTTHQQvJK....",
    ".KKQQQQGGZZZZZZZZZZQQQZZZHHKKKTTTKKKHHvvJJK....",
    "...KKQQQQGGZZZZZZZZZXZZZZZTTTTHHHHQQvvJJJJK....",
    "....KHvQQQQGGZZZZZZZXZZZTTQQGGQQQQvvJvJJJJK....",
    "....KHhvvQQQQGGZZZZZXZZQQQGGQQQQvvJJJvJJvJK....",
    "....KHhHHhhQQQQGGZZZXQQQGGQQQQGGGGGJJvvvJJK....",
    "....KHhHHhhQQQQQQGGZZQGGQQQQGGHHHHHGGvJJJJK....",
    "....KHhHHhhQQQQQQQQGGGQQQQGGHFFHFFFFHGGJJJK....",
    "....KHHvvhhQQQQQhQQQQQQQvGHFFFFHFFFHFHHGvJK....",
    "....KHHHHhhQQQQQhvhQQQvvGHFFFFFFFFFFFFFGhJK....",
    "....KHHHHhhQQQQQhHHvvvJGHFFHFFFFFFFFFFHHGJK....",
    "....KHvHHhhQQQQQhHHHOvJGFFFFFFFFFFFFFFFFHhK....",
    "....KHhvvhhhQQQQhHHHOvGHFFFFFFFFFFFFFFFFHGK....",
    "....KHhHHTThhhQQhvvHOvGFHFFFFFFFFFFFFFFFFGK....",
    "....KHhHHHHTThhhhHhvvGHFFFFFFFFFFFFFFFFHFGhK...",
    "....KHhHHHHHHTThhHhHOGFFFFFFFFFFFFFFFFFHFGhK...",
    "....KHHvvHHHHHhTTHhHOGFFFFFFFFFFFFFFFFFFFHhK...",
    "....KHHHHhhHHHhHHvhHhGFFFFFFFFFFFFFFFFFFFGhK...",
    "....KHHHHhhQhHhHHHHvhHFHFFFFFFFFFFFFFFFFFGhK...",
    "....KHvHHhhQQQhHHHHHhGFHFFFFFFFFFFFFFFHFFGhK...",
    "....KHhvvhhQQQQQhHHHhGFFFFFFFFFFFFFFFFFFHGK....",
    "....KHhHHhhQQQQQhvvHhGFFFFFFFFFFFFFFFFFFGhK....",
    "....KHhHHhhQQQQQhHhvhGHFHFFFFFFFFFFHFFFHGhK....",
    "....KHhHHhhQQQQQhHhHOhHFFFFFFFFFFFFFFFFGhJK....",
    "....KHHvvhhQQQQQhHhHOhGHFFFHFFFFFFFFFFHGhJIK...",
    "....KHHHHhhhQQQQhvhHOhhGFFFFFFFHFFFFFHGhIIOK...",
    "....KHHHHTThhhQQhHHvvvhGHHFFFFFHFFFFHGhhOOOK...",
    "...KIHHHHHHTThhhhHHHOvhhGGHFFFFFFFHGGhhOOOOK...",
    "...KOIIHHHHHHTThhHHHOvJhhhGGHHHHHGGhhhOOOOhK...",
    "...KOOOIIHHHHHHTTvvHOvvvhhhhGGGGGhhhOOOOhhhK...",
    "...KOOOOOIIHHHHHHHHvvvJJJJhhhhhhhhhOOOhhhhK....",
    "...KhOOOOOOIIHHHHHHHOJJJJJJJIhhOOOOOhhhhKK.....",
    "...KhhhOOOOOOIIHHHHHOJJJJJIIOOOOOOhhhhKK.......",
    "....KhhhhOOOOOOIIHHHOJJJIIOOOOOOhhhhKK.........",
    ".....KKhhhhOOOOOOIIHOJIIOOOOOOhhhhKK...........",
    ".......KKhhhhOOOOOOIIIOOOOOOhhhhKK.............",
    ".........KKhhhhOOOOOOOOOOOhhhhKK...............",
    "...........KKhhhhOOOOOOOhhhhKK.................",
    ".............KKhhhhOOOhhhhKK...................",
    "...............KKhhhhhhhKK.....................",
    ".................KKhhhKK.......................",
    "...................KKK........................."
  ] };
  const bird = { x: 19, y: 11, rows: [
    "................KKK........",
    "..............KKYYYKK......",
    ".............KYYYYYGGK.....",
    ".............KYYYYYGGK.....",
    ".......KKKKKKYYYYYKKGOK....",
    "......KOOOOYYGYYYYKKGRKK...",
    ".KK..KOYYYOOOGYYYGGGORRRKK.",
    "KOOKKOOOOOYYYOOGGGGORRRRRRK",
    ".KOOOOOOOOOOOYOGGGOORRRKKK.",
    "..KOOOOOOOOOOOYOOOOKKKK....",
    "..KOOOOGOOOOOOOOOJJK.......",
    "...KOOOOGGOOOOOOJJK........",
    "..KOOOOOOOOOOOJJJK.........",
    ".KOOOOKKKJJJJJJJK..........",
    "..KKKK...KKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 8, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k=(t+36)%72;
    const x=Math.round(Math.min(1,Math.max(0,(k-20)/10),Math.max(0,(57-k)/10))*22);
    paint(tower);
    const a=Math.round(k/3)*Math.PI/12;
    line("K",25,40,25+Math.round(6*Math.sin(a)),40-Math.round(7*Math.cos(a)+2*Math.sin(a)));
    line("H",24,39,21,36,2);
    disc("O",25,40,1);
    if(x>0){
      const y=k>=30&&k<48?Math.round(Math.sin(k*Math.PI/3)):0;
      each(bird,(u,v,c)=>{if(u+x-22>=21)dot(u+x-22,v+y,c);});
    }
    return canvas;
  };
})();
return clocktower_iso;
},
function(){
const cotton_iso = (() => {
  // 綿の実　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", F: "#fff2ce",
    J: "#aa5128"
  };
  const branch = { x: -1, y: 21, rows: [
    "............................KKK............................",
    "...........................KJJJK...........................",
    "..........................KHOJJHK..........................",
    "..........................KHOJJHK..........................",
    "..........................KHOJJHK..........................",
    "..........................KHOJJHK..........................",
    ".........KK...............KHOJJHK................K.........",
    "........KVVKK.............KHOJJHK...............KJK........",
    "........KVVVVKK...........KHOJJHK..............KKKJK.......",
    ".KK.....KVVNVVVKK.........KHOJJHK.............KKVVKK.......",
    "KVVKKK...KVNUNVVVKK..K....KJOJJHK...........KKVVVVKK.......",
    "KVVVVVKKKKVNUUUNVKHKKVK..KHOJJJHK.........KKVVVNVVK.....KK.",
    ".KVNLUVVVKVVUUUUNVKKVVVK.KHOJJHHK....K...KVVVNUNVK...KKKVVK",
    ".KVVNLLUUVVVNUUUUNKKVVVK.KHOJJHK....KVK..KVNUUUNVKKKKVVVVVK",
    ".KVVNNULUUUUNUUUUNVVVNVVKKHOJJHK...KVVVKKVNUUUUVVKVVVULNVK.",
    "..KVVNNULLUUUUUULUNVVNUVVKHOJJHK...KVVVKKNUUUUNVVVUULLNVVK.",
    "..KVVVNNUULUUUUUULUVNNUNVKHOJJHK..KVVNVVVNUUUUNUUUULUNNVVK.",
    "..KVVVNNNNULLUUUULUNNUUNVVKOJJHK.KVVUNVVNULUUUUUULLUNNVVK..",
    "...KVVVNNNNNULUUUULUNUUNNVKHJJHK.KVNUNNVULUUUUUULUUNNVVVK..",
    "...KVVVVNNNNNNLLUULUUUUUNVKJHJHKKVVNUUNNULUUUULLUNNNNVVVK..",
    "....KKVVVVNNNNNNLLULUUUUNVKHJHJKKVNNUUNULUUUULUNNNNNVVVK...",
    "......KKVVVVNNNNNNLLUUUUNVKHHHJHKVNUUUUULUULLNNNNNNVVVVK...",
    "........KKKVVVNNNUUULLUUVVKHHHJJKVNUUUULULLNNNNNNVVVVKK....",
    ".......KKVVVNUUUUNNNNNLLVVKHOJJJKVNUUUULLNNNNNNVVVVKK......",
    "......KVVVNNNNNNNNNNNNNNVVKHJJJJKVVUULLUUUNNNVVVKKK........",
    ".......KKVVVNNNNNNNNNNVVVVKJJJJHKVVLLNNNNNUUUUNVVVKK.......",
    ".........KKKVVNNNNVVVVVKKKKHJHHHKVVNNNNNNNNNNNNNNVVVK......",
    "............KKKVVVVKKKK...KHHHJJKVVVVNNNNNNNNNNVVVKK.......",
    "...............KKKK.......KHHOJJHKKKVVVVVNNNNVVKKK.........",
    "...........................KHOJJHK..KKKKVVVVKKK............",
    "...........................KHOJJHK......KKKK...............",
    "...........................KHOJJHK.........................",
    "...........................KHOJJJK.........................",
    "...........................KHJOJJHK........................",
    "...........................KHHOJJHK........................",
    "............................KHOJJHK........................",
    "............................KHOJJHK........................",
    "............................KHJJJHK........................",
    "............................KHHHHHK........................",
    ".............................KHHHK.........................",
    "..............................KKK.........................."
  ] };
  const cotton = { x: 2, y: -2, rows: [
    ".....................KKKKKKK......................",
    "..................KKKCCCCCCCKKK...................",
    "................KKWWWWWWWWWCCCCKK.................",
    "...............KWWWWWWWWWWWWCCCCAK................",
    "..............KWWWWWWWWWWWWWWCCCCAK...............",
    ".............KWWWWWWWWWWWWWWWCCCCCAK..............",
    "............KWWWWWWWWWWWWWWWWCCCCCCAK.............",
    "...........KWWWWWWWWWWWWWWWWWCCCCCCAAKKKK.........",
    "..........KCWWWWWWWWWWWWWWWWWCCCWWWAWWWWCKK.......",
    "..........KWWWWWWWWWWWWWWWWWCCWWWAAWWWWWWWCK......",
    ".......KKKAAAAAAWWWWWWWWWWWWCWWCAWWWWWWWWWWCK.....",
    "......KWAAWWWWWCAAWCWWWWWWWCWCCWWWWWWWWWWWWCCK....",
    "....KKAAWWWWWWWWCCAACWWWWCCCCWAWWWWWWWWWWWWCCCK...",
    "...KWWWWWWWWWWWWWWCCACAWWCWWWCWWWWWWWWWWWWWWCCAK..",
    "..KWWWWWWWWWWWWWWWWWCCCACWWWWCWWWWWWWWWWWWWCCCAAK.",
    "..KWWWWWWWWWWWWWWWWWCCCCCWWWWCWWWWWWWWWWWWWCCCAAK.",
    ".KWWWWWWWWWWWWWWWWWWWCCCAWWWCWWWWWWWWWWWWWWCCCAAK.",
    "KWWWWWWWWWWWWWWWWWWWWCCCWWWWCWWWWWWWWWWWWWCCCCAASK",
    "KWWWWWWWWWWWWWWWWWWWCCWFFWWWWWWWWWWWWWWWWWCCCCAASK",
    "KWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWWWWWWWWWWCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWFFFFFFFWWWWWWWWWWWWWCCCCAAASSK",
    "KWWWWWWWWWWWWWWWWWWFFFFFFFFWWWWWCWWWWWWCCCCCAAASSK",
    "KWWWWWWWWWWWWWWWWCWFFFFFFFFWWWWWCWWWWCCCCCCAAASSK.",
    "KCWWWWWWWWWWWWWWCCWFFFFFFFWWWWWWCWWCCCCCCCAAASSSK.",
    "KCCWWWWWWWWWWWCCCWWFFFFFFWWWWWWWCACCCCCCAAAAASSSK.",
    "KCCCCWWWWWWCCCCCCWWWWWWWWWWWWWWCCACCCCCAAAASSSSK..",
    ".KCCCCCCCCCCCCCCCWWWWWWWWWWWWWWCCACCAAAAAASSSSK...",
    "..KCCCCCCCCCCCCCCCWWWWWWWWWWWWCCAAAAAAAAASSSSK....",
    "..KAACCCCCCCCAAAAAWWWWWWWWWWWCCAAAAAAASSSSSSK.....",
    "...KAAAAAAAAAAAAASCWWWWWWWWCCCAAASSSSSSSSSSK......",
    "....KKAAAAAAAAASSSSCCWWWCCCCCAAASSSSSSSSSKK.......",
    "......KSSSSSSSSSSSSSACCCCCCAAAAKKKKKKKKKK.........",
    ".......KKKSSSSSSSKKKKKAAAAAAAKK...................",
    "..........KKKKKKK.....KKKKKKK....................."
  ] };
  const husk = { x: 13, y: 2, rows: [
    "........KK......",
    ".......KHHKK....",
    "......KHNNHHKK..",
    ".....KHNUNNNHHK.",
    "....KHNUULUNNNK.",
    "...KHHNLLLUUUNK.",
    "..KHHNULLLUUUNK.",
    ".KHHNNLLLUUUUNK.",
    ".KHNNULLLUUUUNK.",
    ".KHNULLLUUUUNNK.",
    ".KHNULLUUUUUNNK.",
    "KHHULUUUUUUUNNK.",
    "KHHNUUUUUUUUNNK.",
    "KHHNNUUUUUUUNNK.",
    "KHJNNUUUUUUUNNK.",
    "KHHNNNUUUUUUNNK.",
    ".KHJNNNUUUUUNNHK",
    ".KHHVNNNUUUNNNHK",
    "..KHJVVNUUUNNNHK",
    "..KHHJJVVUUNNNHK",
    "..KHHJJJNVVVVNHK",
    "...KHHJJJJNNNNHK",
    "...KHHHJJJJNNNHK",
    "....KHHHJJJJNNHK",
    ".....KKHHJJJJNHK",
    ".......KHHHJJJHK",
    "........KHHHJJHK",
    ".........KKHHJHK",
    "...........KHHHK",
    "............KKHK",
    "..............K."
  ] };
  const half = { x: 26, y: 2, rows: [
    "......KK........",
    "....KKHHK.......",
    "..KKHHVVHK......",
    ".KHHVVVNVHK.....",
    ".KVVVNUNNVHK....",
    ".KVNNNUUUVHHK...",
    ".KVNNNUUUNVHHK..",
    ".KVNNNNUUUVVHHK.",
    ".KVNNNNUUUNVVHK.",
    ".KVVNNNNUUUNVHK.",
    ".KVVNNNNNUUNVHK.",
    ".KVVNNNNNNNUNHHK",
    ".KVVNNNNNNNNVHHK",
    ".KVVNNNNNNNVVHHK",
    ".KVVNNNNNNNVVJHK",
    ".KVVNNNNNNVVVHHK",
    "KHVVNNNNNVVVJHK.",
    "KHVVVNNNVVVVHHK.",
    "KHVVVNNNVVVJHK..",
    "KHVVVNNVVJJHHK..",
    "KHVVVVVVJJJHHK..",
    "KHVVVVJJJJHHK...",
    "KHVVVJJJJHHHK...",
    "KHVVJJJJHHHK....",
    "KHVJJJJHHKK.....",
    "KHJJJHHHK.......",
    "KHJJHHHK........",
    "KHJHHKK.........",
    "KHHHK...........",
    "KHKK............",
    ".K.............."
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
    const k=(t+29)%60;
    const burst=Math.max(0,Math.min(1,(k-7)/13,(55-k)/10));
    const puff=Math.max(0,Math.min(1,(k-10)/17,(53-k)/11));
    paint(branch);
    const w=Math.round(cotton.rows[0].length*puff),h=Math.round(cotton.rows.length*puff);
    for(let j=0;j<h;j++){
      const row=cotton.rows[Math.floor(j*cotton.rows.length/h)];
      for(let i=0;i<w;i++){
        const c=row[Math.floor(i*row.length/w)];
        if(c!==".")dot(27-Math.floor(w/2)+i,31-h+j,c);
      }
    }
    turn(husk,27,29,-1.42*burst*180/Math.PI,0,0,true);
    turn(half,27,29,1.38*burst*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return cotton_iso;
},
function(){
const safetyrazor_iso = (() => {
  // 床屋のひげそり　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828"
  };
  const handle = { x: -1, y: 23, rows: [
    "...........................KKKKKKK.....",
    ".........................KKGGGGGGGK....",
    "........................KGGOOMMMOOOK...",
    ".......................KGOOMMMMMMMMK...",
    ".....................KKGOOMMEMMMMMMOK..",
    "....................KGGOOMEPEEEMMMMOHK.",
    "...................KYOOMMEPEEEEEMMMOOK.",
    ".................KKYOOMEPPEEEEEMMMMOOHK",
    "................KYYOMMEPEEEEEEMMMMOOHHK",
    "...............KYOOMMEPEEEEEEMMMMMOOHK.",
    ".............KKYOMMEPPEEEEEEMMMMMMOHHK.",
    "............KGYOMMEPEEEEEEEMMMMMMMOHHK.",
    "...........KYYOMEEPEEEEEEEMMMMMMMOHHK..",
    ".........KKYOMMEPPGEEEEEEMMMMMMMOHHHK..",
    "........KGYOMEEPEYYGEEEEMMMMMMOHHHHK...",
    ".......KGOMMEEPEGYGGHEEMMMMMMOHHHHK....",
    "......KGOMMEPPEEEGOOEEMMMMMMOHHHHK.....",
    ".....KHGMMEPEEEEEEHEEMMMMMOOHHHKK......",
    ".....KGMMEPEEEEEEEEEMMMMMOHHHHK........",
    "....KGYYGPEEEEEEEEMMMMMMOHHHHK.........",
    "...KGYYYYGEEEEEEMMMMMMOOHHHHK..........",
    "..KHYYYYYGOEEEMMMMMMMOOHHHHK...........",
    "..KGYYYYHGOEMMMMMMMMOHHHHKK............",
    ".KGMYYHHGGOMMMMMMMOOHHHHK..............",
    "KHHOGGGGGOHMMMMMMOOHHHHK...............",
    ".KHOOGGOOOHMMMMMOOHHHHK................",
    ".KHHOOOOHHMMMMOOHHHHHK.................",
    "..KHHOHHHMOOOOOHHHHKK..................",
    "..KHHOOOOOOOOHHHHHK....................",
    "...KHHOOOHHHHHHHKK.....................",
    "...KHHHHHHHHHHKK.......................",
    "....KKKHHHHKKK.........................",
    ".......KKKK............................"
  ] };
  const blade = { x: 17, y: 2, rows: [
    "..............................K............",
    ".............................KDKK..........",
    "............................KDBDDK.........",
    "...........................KDBWSDDKK.......",
    "..........................KDBWSCSBDDK......",
    ".........................KDBWSCSSABDDK.....",
    "........................KDBWSCSSAAABDDK....",
    ".......................KDBWSCSSAAAACBDK....",
    "......................KDBWSCSSAAAACCCBDK...",
    "....................KKDBWSCSSAAAACCCCCBDK..",
    "...................KDBBWSCSSAAAACCCCCCWDDK.",
    "..................KDBBWCCSSAWAACCCCCCWWWDK.",
    ".................KDBBWCSSSAWWWCCCCCCWWWWCDK",
    "................KDBBWCSSSAWWWWWWCCCWWWWCDK.",
    "...............KDBBWCSSSAWWWWWWWWCWWWWCDK..",
    "..............KDBBWCSSSAAAWWWWWWWWWWWCDK...",
    ".............KDBBWCSSSAAAACWWWWWWWWWCDK....",
    "............KDBBWCSSSAWAACCCCWWWWWWCDK.....",
    "...........KDBBWCSSSAWWWWCCCCCWWWWCDK......",
    "............KDBBSSSAAAWWWWCCCWWWWCDK.......",
    ".............KDBSSSAAACCWWWWWWWWCDK........",
    "..............KBBSSSACCCCWWWWWWCDDK........",
    ".............KDDBASSCCCCCCWWWWCDDK.........",
    "............KDDBABSSACCCCWWWWCDDK..........",
    "..........KKDDBABBSSAACCWWWWCDDK...........",
    ".......KKKSSDAABBBSSSACWWWWCDDK............",
    "...KKKKSSSDDABBBBBBSSAACCCCDDK.............",
    ".KKSSSSDDDBABBBBBBBSSSSBBBDDK..............",
    "KSSDDDDDAAABBBBBBBBBBBBBBDDK...............",
    ".KDDDAAABBBBBBBBBDDDDDDDDDK................",
    "..KDDDDBBBBBBBBBDKKKKKKKKK.................",
    "...KDDBBBBBBBBBDK..........................",
    "...KDDDDBBBBBBDDK..........................",
    "....KDDDDDDBBDDK...........................",
    ".....KDDDDDDDDK............................",
    "......KKKKKKKK............................."
  ] };
  const pin = { x: 23, y: 24, rows: [
    ".....KKK.....",
    "...KKYYGKK...",
    "..KYYYYYGGK..",
    ".KYYYYYYGGOK.",
    "KGYYSSSSBGOHK",
    "KGYYSSSDBGOHK",
    "KGYYSDDBBOOHK",
    "KGGGDBBBDOOHK",
    "KOGGDBDDDOHHK",
    ".KOOOOOOOHHK.",
    "..KOOOOHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 60;
    const k=(t+29)%60;
    const open=Math.min(1,Math.max(0,(k-5)/16),Math.max(0,(56-k)/14));
    paint(handle);
    turn(blade,29,30,(1-open)*174.6,0,0,true);
    paint(pin);
    if(k>23&&k<39){
      const x=42+Math.round((k-24)*.9);
      star(x,70-x,k>27&&k<36?3:1,"W");
    }
    return canvas;
  };
})();
return safetyrazor_iso;
},
function(){
const manawell_iso = (() => {
  // 魔力を補給　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", X: "#3bd7bf", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff"
  };
  const cup = { x: -3, y: 10, rows: [
    ".......................KKKKKKKKKKKKKKKKK.......................",
    "...................KKKKYYYGGGGGGGGGGGYYYKKKK...................",
    "................KKKYYGGGGGGGGGGGGGGGGGGGGGYYKKK................",
    "..............KKYYGGGGGaaaaaaaaaaaaaaaaaGGGGGYYKK..............",
    "........KKKK.KYYGGGGaaaaaaaaaaaaaaaaaaaaaaaGGGGYYK.KKKK........",
    "......KKJJJJKYGGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGGGYKJJJJKK......",
    "....KKJOGGOJYGGGaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaGGGYGGOJJJKK....",
    "...KJOGGOOGYGGGaaaaaaaaaabbbbbbbbbbbbbaaaaaaaaaaGGGYOGGOJJJK...",
    "..KOGGOOOOYGGGaaaaaabbbbbbbbbbbbbbbbbbbbbbbaaaaaaGGGYOOGGOJJK..",
    "..KOGOOOOOYGGaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaGGYOOOGOJJK..",
    ".KHOGOOJJJGGGaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaGGGJOOGOJJHK.",
    ".KOGOOJJHHGYGaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaGGGHHOOGOJJK.",
    ".KOGOOJJHKGGYGabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaGGGGKHOOGOJJK.",
    "KHOGOJJHKKOGGYGbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGHKKHOGOJJHK",
    "KHOOGOJJKKJOGGYGbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbGGGGHHKKHOGOJJHK",
    "KHOOGOJJKKJJOGGYYabbbbbbbbbbbbbbbbbbbbbbbbbbbaGGGGHHHKKOGOOJJHK",
    ".KHOOGOJJKKJJGGGGYYGbbbbbbbbbbbbbbbbbbbbbbbGGGGGGJHHK.KOGOOJJHK",
    ".KHOOGOJJKKbJOGGGGGYYYGaabbbbbbbbbbbbbaaGGGGGGGJJHHaKKOGOOJJHK.",
    "..KHOOGOJJKbbOOnGGGGGGYYYYGGGGGGGGGGGGGGGGGGOJJHHHaaKKOGOOJJHK.",
    "..KHOOGOJJJKbbOnOOOGGGGGGGYYYYGGGGGGGGGGOOOOJHHHHaaKJOGOOJJHK..",
    "...KHOOGGOJJbbbbnOOOOOOGGGGGGGGGGGGGGGOOJJJJJHHaaaaOGGOOOJJHK..",
    "...KHOOOOGGOJbbbnbbOOOOOOOOOOOOOOOOOOOJJJJJJbbbaaaGGOOOOJJHK...",
    "....KHOOOOOGGbbbbdbbbbbOOOOOOOOOOOOOOOJJbbbbbbaaaaOOOOOJJHHK...",
    "....KHHJOOOOOGbbbdbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaOOOOJJJHHK....",
    ".....KHHHJOOOOGbbbdbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaOOJJJHHHK.....",
    "......KKHHHJOOOGbbbddbbbbbbbbbbbbbbbbbbbbbbbaaaaOJJJHHHKK......",
    "........KKHHHJJJGbbbbdbbbbbbbbbbbbbbbbbbbbbaaaaGJJHHHKK........",
    "..........KKHHHHGbbbbbbbbbbbbbbbbbbbbbbbbbaaaaGHHHHKK..........",
    "............KKHHHGbbbbbbbbbbbbbbbbbbbbbbbaaaGGHHHKK............",
    "..............KKKKGGbbbbbbbbbbbbbbbbbbbbaaaGKKKKK..............",
    "..................KKGGbbbbbbbbbbbbbbbbaaaGGK...................",
    "....................KKGGbbbbbbbbbbbbbaGGGKK....................",
    "......................KKGGGGGbbbbbaGGGaKK......................",
    "........................KKYFbGGGGGGGGKK........................",
    "........................KYFFFFFFFYYYGOK........................",
    ".......................KYFFFFFFFYYYGGOHK.......................",
    ".......................KYYYYYYYYYYGGGOHK.......................",
    ".......................KGYYYYYYYGGGOOHHK.......................",
    "....................KKKFFGGGGGGGGOOOHHFFKKK....................",
    "...................KFFFaaaOOOOOOOOHHHaaaFFFK...................",
    "..................KFFYaaaaaGYHHHHHOHaaaaaYFFK..................",
    ".................KFFOaaaaaaGYYYYYGOHaaaaaaOFFK.................",
    "................KFFOOaaaaaaGYYYYYGOHaaaaaaOOFFK................",
    "................KYYOOaaaaaaGYYYYYGOHaaaaaaOOYYK................",
    "................KYYOOOaaaaaOYYYYYGOHaaaaaOOOYYK................",
    "................KOYYOOOaaaaOGGGGGOHHaaaaOOOYYHK................",
    "................KOOYYYOOOOaaGGGGGOHaaOOOOYYYHHK................",
    ".................KOGYYYYOOOOOOOOOOOOOOOYYYYHHK.................",
    "..................KGGGGYYYYYYYYYYYYYYYYYOHHHK..................",
    "...................KGGGGGGGYYYYYYYYYOOOOOHHK...................",
    "....................KKKGGGGGGGGGGGGGOOOOKKK....................",
    ".......................KKKKGGGGGGGGGKKKK.......................",
    "...........................KKKKKKKKK..........................."
  ] };
  const moon = { x: 18, y: 25, rows: [
    "......K.............",
    "....KKFK............",
    "...KYFFYK...........",
    "..KYFYYK............",
    "..KFYFK.............",
    ".KYFYFK.............",
    ".KYYFFK.............",
    "KYYYFFFK............",
    "KYYFFFFK............",
    "KYYYYYYK............",
    "KGYYYYYYK...........",
    "KGYYYYYYYK..........",
    ".KGGYYYYYYKKK...KKK.",
    ".KGGGGGGGGGGGKKKOJJK",
    "..KGGGGGGGGGOOOJJJK.",
    "..KOOOGGOOOOOOJJJJK.",
    "...KJOOOOOOOJJJJJK..",
    "....KKJJJJJJJJJKK...",
    "......KKKJJJKKK.....",
    ".........KKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const k=(t+21)%48;
    const fill=Math.max(0,Math.min(1,(k-5)/27,(46-k)/7));
    paint(cup);
    const h=Math.round(15*fill);
    for(let j=0;j<h;j++){
      const w=8+Math.round(j*.5);
      line(j>=h-4?"d":"c",28-w,37-j,28+w,37-j);
      if(j>1)dot(30-w,37-j,"X");
    }
    if(h>0){
      const w=8+Math.round(h*.5);
      disc("n",28,38-h,w,Math.min(5,Math.ceil(h/2)));
      disc("d",28,38-h,w-3,Math.min(3,Math.ceil(h/3)));
      line("W",22,38-h,26,38-h);
    }
    paint(moon);
    for(let i=0;i<4;i++){
      const age=k-6*i;
      if(age<0||age>15)continue;
      const x=28+Math.round((i-1.5)*(10-.45*age));
      const y=1+Math.round(age*1.28);
      disc("c",x,y,2);
      disc("n",x,y,1);
      dot(x,y-2,"W");
    }
    if(k>=30&&k<41)star(25,35,2+k%3,"W");
    return canvas;
  };
})();
return manawell_iso;
},
function(){
const copydocs_iso = (() => {
  // 複製する　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const original = { x: -4, y: -9, rows: [
    ".......................KKKKKK...............",
    "...................KKKKaaaaaaKK.............",
    "...............KKKKaaaaaaaaaaaaKKKK.........",
    "..........KKKKKaaaaaaaaaaaaaaaaaaaaKK.......",
    "......KKKKaaaaaaaaaaaaaaaabbbbbbaaaaaK......",
    "..KKKKaaaaaaaaaaaaaaaabbbbbbbBBBbaaWWWK.....",
    ".KaaaaaaaaaaaaaaaabbbbbbbbCBBABBBWWWWWK.....",
    ".KaaaaaaaaaaabbbbbbbbbCCCCWBBAAABBWWWWK.....",
    "KaaaaaaaabbbbbbbbbCCCCWWWWWBBWCCABBBWWaK....",
    "KaaaabbbbbbbbCCCCCWWWWWWWWWBBWAACABBBWaaK...",
    "KaaaabbbbCCCCWWWWWWWWWWWWWWBBWAAACAABBbbaK..",
    "KaaaabbCCWWWWWWWWWWWWWWWWWWBBWAAAACCABBBbaK.",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBWAAAAAACABBBbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBWAAAAAAACABBbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBWAAAAAWWAABBbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBWAWWWWAAAABBbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBWWAAAABBBBBBbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBAABBBBBBBBCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWBBBBBBBBWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWBBBWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCbbaK",
    "KaaaabbCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCbbbaK",
    "KaaaabbCWWWWWWWWWWWWWWCCCCCCCCCCCCCAAbbbbaK.",
    "KaaaabbCWWWWWWWWWWCCCCCCCCCCCCCAAAAbbbbaaK..",
    "KaaaabbCWWWWWCCCCCCCCCCCCCAAAAAbbbbaaaaKK...",
    "KaaaabbCWCCCCCCCCCCCCCAAAAbbbbbaaaaKKKK.....",
    "KaaaabbCCCCCCCCCCCAAAAbbbbaaaaaKKKK.........",
    "KaaaabbCCCCCCAAAAAbbbbaaaaKKKKK.............",
    "KaaaabbCCAAAAbbbbbaaaaKKKK..................",
    "KaaaabbbAbbbbaaaaaKKKK......................",
    ".KaaabbbbaaaaKKKKK..........................",
    "..KKaaaaaKKKK...............................",
    "....KKKKK..................................."
  ] };
  const copy = { x: -4, y: -9, rows: [
    ".......................KKKKKK...............",
    "...................KKKKaaaaaaKK.............",
    "...............KKKKaaaaaaaaaaaaKKKK.........",
    "..........KKKKKaaaaaaaaaaaaaaaaaaaaKK.......",
    "......KKKKaaaaaaaaaaaaaaaaccccccaaaaaK......",
    "..KKKKaaaaaaaaaaaaaaaacccccccQQQcaannnK.....",
    ".KaaaaaaaaaaaaaaaaccccccccdQQWQQQnnnnnK.....",
    ".KaaaaaaaaaaacccccccccddddnQQWWWQQnnnnK.....",
    "KaaaaaaaacccccccccddddnnnnnQQWddWQQQnnaK....",
    "KaaaaccccccccdddddnnnnnnnnnQQWWWdWQQQnaaK...",
    "KaaaaccccddddnnnnnnnnnnnnnnQQWWWWdWWQQccaK..",
    "KaaaaccddnnnnnnnnnnnnnnnnnnQQWWWWWddWQQQcaK.",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnQQWWWWWWWdWQQQcaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQWWWWWWWWdWQQcaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQWWWWWWWWWWQQcaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQWWWWWWWWWWQQcaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQWWWWWWQQQQQQcaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQWWQQQQQQQQdccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnQQQQQQQQnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnQQQnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnnnnnndddddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnnnnnnndddddddddccaK",
    "KaaaaccdnnnnnnnnnnnnnnnnnndddddddddddddcccaK",
    "KaaaaccdnnnnnnnnnnnnnndddddddddddddnnccccaK.",
    "KaaaaccdnnnnnnnnnndddddddddddddnnnnccccaaK..",
    "KaaaaccdnnnnndddddddddddddnnnnnccccaaaaKK...",
    "KaaaaccdndddddddddddddnnnncccccaaaaKKKK.....",
    "KaaaaccdddddddddddnnnnccccaaaaaKKKK.........",
    "KaaaaccddddddnnnnnccccaaaaKKKKK.............",
    "KaaaaccddnnnncccccaaaaKKKK..................",
    "KaaaacccnccccaaaaaKKKK......................",
    ".KaaaccccaaaaKKKKK..........................",
    "..KKaaaaaKKKK...............................",
    "....KKKKK..................................."
  ] };
  const plus = { x: 4, y: 4, rows: [
    "................KK...........",
    "............KKKKVVK..........",
    ".........KKKVVVVVVVK.........",
    "........KVVVVVVVVVVVK........",
    "........KVVVVVVVVVNVK........",
    "........KVVVVVLLLLNVK........",
    "........KVVVLLLUUUNVK....K...",
    "........KVVVLLLUUUNVKKKKKVK..",
    "........KVVVLLLUUUNVKVVVVVVK.",
    "........KVVVLLLUUUNVVVVVVVVVK",
    "........KVVVLLLUUUNVVVVVVVVVK",
    "...KKKKKVVVVLLLUUUNVVVVLLLLVK",
    ".KKVVVVVVVVVLLUUUUULLLLUUUUVK",
    "KVVVVVVVVVVVLUUUUUUUUUUUUUUVK",
    "KVVVVVVVVVLLLUUUUUUUUUUUUUUVK",
    "KVVVVLLLLLLLLLUUUUUUUUUUUUUVK",
    "KVVVLLLLLLLLLLUUUUUUUUUUUUUVK",
    "KVVVULLLLLUUUUUUUUUUUUUNNNNVK",
    "KVVVUUUUUUUUUUUUUUNNNNNVVVVK.",
    "KVVVUUUUUUUUUUUUUUNVVVVKKKK..",
    "KVVVUUUUUUNNUUUUUUNVKKK......",
    "KVVVUNNNNNVVUUUUUUNVK........",
    ".KVVNVVVVVVVUUUUUUNVK........",
    "..KVVKKKKVVVUUUUUUNVK........",
    "...KK...KVVVUUUUUUNVK........",
    "........KVVVUUUUUUNVK........",
    "........KVVVUUNNNNVVK........",
    ".........KVVNNVVVVKK.........",
    "..........KVVVKKKK...........",
    "...........KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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
    const k=(t+28)%60;
    const u=Math.max(0,Math.min(1,(k-6)/16,(54-k)/12));
    paint(original);
    if(u>0)paint(copy,Math.round(14*u),Math.round(10*u));
    if(k>=21&&k<44){
      const y=k<30?Math.round(-4*Math.sin((k-21)*Math.PI/9)):0;
      paint(plus,14,10+y);
    }
    return canvas;
  };
})();
return copydocs_iso;
}
]);
