window.pixelBatch("1321-iso",[
function(){
const coffeemaker_iso = (() => {
  // コーヒーメーカー　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    M: "#86122b", O: "#b45a2c", H: "#58202a", U: "#4db349",
    T: "#ea9647", I: "#ffdf9e", J: "#8e3521"
  };
  const maker = { x: -33, y: -6, rows: [
    "...........................KKKKKKKKKKKKK...............",
    ".......................KKKKAAAAAAAAAAAAAKKKK...........",
    "...................KKKKAAAAASSSSSSSSSSSAAAAAKKK........",
    ".................KKBAAAASSSDDDDDDDDDDDDDSSSAAAAKK......",
    "...............KKBAAAASDDDBBSSSSSSSSSBBDDDDDSAAAAK.....",
    ".............KKBBAAASDBBBBSSBBBBBBBBBBBBBBBDDDSAAAK....",
    "...........KKBBBAAADBBBSSSBBBBBBBBBBBBBBBBBBBDDDAAAK...",
    ".........KKBBBBAAADBBSSBBBBBBBBBBBBBBBBBBBBBBBDDDAAAK..",
    ".......KKBBBBBBAADBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDAAK..",
    ".....KKBBBBBBBBSSDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDSSK..",
    "...KKBBBBBBBBBBSSDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDSSK..",
    ".KKBBBBBBBBBBBBSSSDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDSSSK..",
    "KSBBBBBBBBBBBBBBSSSDBBBBBBBBBBBBBBBBBBBBBBBBBDDDSSSDK..",
    "KDSSBBBBBBBBBBBBBSSSSDBBBBBBBBBBBBBBBBBBBBBDDDSSSSDDK..",
    "KDDDSSBBBBBBBBBABBSSSSSDDDBBBBBBBBBBBBBDDDDDSSSSSDDDK..",
    "KDDDDDSSBBBBBBBBABSSSSSSSSSDDDDDDDDDDDDDSSSSSSSDDDDDK..",
    "KDDDDDDDSSBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSBDDDDDDDK..",
    "KDDDDDDDDDSSBBBDBBSWWASSSSSSSSSSSSSSSSSSBBBBBDDDDDDDK..",
    "KDDDDDDDDDDDSSBDDBSSSWWWASSSSSSSSSSSSSSBBBBBBDDDDDDDK..",
    "KDDDDDDDDDDDDDSSDDSSSSSSSSSSSSSSSSSSSSSBBBBBBDDDDDDK...",
    "KDDDDDDDDDDDDDDDSDBBSSSSSSSSSSSSSSSSSSSBBBBBBDDDDDK....",
    "KDDDDDDDDDDDDDDDDDBBBBBSSSSSSSSBBBBBSSSBBBBBDDDDDK.....",
    ".KDDDDDDDDDDDDDDDDDBBBBBBBBSSSBBBBBBBSSBDDDDDDDKK......",
    ".KDBDDDDDDDDDDDDDDDBDDDBBBBBBBBBBBBBDBBDDDDDKKK........",
    ".KDBBSDDDDDDDDDDDDDBDDDDDDBBBBBBBBBDDBBDDKKK...........",
    ".KDBBSSBDDDDDDDDDDDBDDDDDDDDDDDBBBBDKKKKK..............",
    ".KDBBSSBBBDDDDDDDDDBDDDDDDDDDKKKKKKK...................",
    ".KDBBSSBBBBDDDDDDDDBDDDDDDDKK..........................",
    ".KDBBSSBBBBKKKDDDDDBDDDDDBK............................",
    ".KDBBSSBBBBKKKKKDDDDDDDBBBK............................",
    ".KDBBSSBBBBKKUUUKBDDDBBBBBK............................",
    ".KDBBSSBBBBKKUUUKBBBBBBBBBK............................",
    ".KDBBSSBBBBKKUUUKBBBBBBBBBK............................",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBK............................",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBK...KK.......................",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBK.KKSSKK.....................",
    ".KDBBSSBBBBKKRRRKBBBBBBBBBKKSSSSSSKK...................",
    ".KDBBSSBBBBKKRRRKBBBBBBBBBSSSSSSSSSSKK.................",
    ".KDBBSSBBBBKKRRRKBBBBBBBBBSSSSSSSSSSSSKK...............",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBSSSSSSSSSSSSSSKK.............",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBSSSSSSSSSSSSSSSSKK...........",
    ".KDBBSSBBBBKKKKKKBBBBBBBBBSSSSSSSSSSSSSSSSSSKK.........",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMDSSSSKK.......",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMSSSKK.....",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMDSSKK...",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMDSSKK.",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMDSSAK",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMDABK",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMDDBK",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMDDDK",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMDDDK",
    ".KDBBSSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMMDDK.",
    ".KDBBBSBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMMDDDK.",
    ".KDDBBBBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMMMDDDK..",
    "..KDDDBBBBBDDDDDBBBBBBBBBBMMMMMMMMMMMMMMMMMMMMMDDDDK...",
    "...KKDDDBBBDDDDDBBBBBBBBDDMMMMMMMMMMMMMMMMMMMDDDDDK....",
    ".....KKDDDBDDDDDBBBBBBDDDDMMMMMMMMMMMMMMMDDDDDDDKK.....",
    ".......KKDDDDDDDBBBBDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    ".........KKDDDDDBBDDDDBBADDDDDDDDDDDDDDDDDKKK..........",
    "...........KKDDDDDDDDDBBBBAAABBBBDDDDKKKKK.............",
    ".............KKDDDKKDDDDBBBSBBBDDDDKK..................",
    "...............KKK..KKDDDDBSBDDDDKK....................",
    "......................KKDDDDDDDKK......................",
    "........................KKDDDKK........................",
    "..........................KKK.........................."
  ] };
  const pot = { x: -16, y: 23, rows: [
    "..............KKKKK........................",
    ".......KKKKKKKDDDDDKKKKKKK.................",
    ".....KKAADDDDDDDDDDDDDDDAAKKKKKKKKK........",
    "....KAADDDDDDDDDDDDDDDDDDDAABBBBBBBK.......",
    "...KASDDDDDDDDDDDDDDDDDDDDDSABBSSSSSKK.....",
    "..KSWWSDDDDDDDDDDDDDDDDDDDSSSSBBBBBBSBK....",
    "..KBSSWWWWWDDDDDDDDDDDDDSSSSSDBBBBBBBSBK...",
    "..KBBSSSSSSSSSDDDDDSSSSSSSSSDDBBBBBBBBSBK..",
    "...KBBBSSSSSSSSSSSSSSSSSSSDDDDDDDDDBBBBSBK.",
    "..KBABBBBBBBBBSSSSSBBBBBBDDDABKKKKDDBBBBBK.",
    "..KBAACBBBBBBBBBBBBBBBBBBDCAABK...KDBBBBBK.",
    ".KBBACOOOOOOOOBBBBBOOOOOOJCCABBK...KDBBBBBK",
    ".KBAOOOOOOOOOOOOOOOOOOOOOOOJCABK...KDBBBBBK",
    "KBAAOOOOOOOOOOOOOOOOOOOOOOOJJAABK...KBBBBBK",
    "KBAJOOOOOOOOOOOOOOOOOOOOOOOJJJABK...KBBBBBK",
    "KBAHJJOOOOOOOOOOOOOOOOOOOJJJJHABK.KKBBBBBDK",
    "KBAHHJJJJJOOOOOOOOOOOJJJJJJJHHABKKBBBBBBBDK",
    "KBAHHHHJJJJJJJJJJJJJJJJJJJHHHHABBBBBBBBBDK.",
    ".KBDHHHHHHHJJJJJJJJJJJHHHHHHHDBBBBBBBBBDDK.",
    ".KBBDHHHHHHHHHHHHHHHHHHHHHHHDBBBBBBBBBDDK..",
    "..KBADDHHHHHHHHHHHHHHHHHHHDDABBBBBBBBDDK...",
    "...KBBDDDDHHHHHHHHHHHHHDDDDBBBBBBBDDDDK....",
    "....KBBAADDDDDDDDDDDDDDDAABBDDDDDDDKKK.....",
    ".....KKBBBAAAADDDDDAAAABBBKKKKKKKKK........",
    ".......KKBBBBBAAAAABBBBBKK.................",
    ".........KKKKBBBBBBBKKKK...................",
    ".............KKKKKKK......................."
  ] };
  const glints = { x: -11, y: 31, rows: [
    "...W...................",
    "..W.W...............A..",
    "..WW.................A.",
    ".W.W.................A.",
    ".WW...................A",
    "W.W....................",
    ".W.....................",
    ".......................",
    "II.....................",
    "II..................TT.",
    "II................TT..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 14, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 50;
    paint(maker);
    paint(pot);
    const u=t%25;
    if(u<13){
      const y=20+Math.floor(u*u/9);
      disc("H",0,y,u<3?1:2);
      dot(0,y-2,"J");
      dot(-1,y,"I");
    }
    ["A","W","B","D"].forEach((color,j)=>line(color,-3,27+j,3,27+j));
    const ripple=pulse(u,11,13,14,22);
    for(let x=-11;x<=11;x++){
      const y=36+Math.round(ripple*Math.cos(x*.8+u*.9));
      dot(x,y,x<0?"T":"J");
    }
    paint(glints);
    return canvas;
  };
})();
return coffeemaker_iso;
},
function(){
const kitchentongs_iso = (() => {
  // トング　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
  };
  const upper = { x: -1, y: -2, rows: [
    "................................CCCC....",
    "..............................CCCCCCC...",
    "............................CCCCCCCAAB..",
    "...........................CCCCCAAAAASB.",
    "..........................CCCWWAAAAAABB.",
    ".........................CCCWWWAAAAABBB.",
    ".......................CCCWWWWAAAAABAABB",
    ".......................CCWWWWAAAAAABSSBB",
    "......................CCWWWWWAAAAAABBBBB",
    ".....................CCWWWWWAAAABBBBBBB.",
    "....................CCWWWWWAAAABAABB....",
    "....................CCWWWWAAAAABSSBB....",
    "...................CCWWWWAAAAAABBBBB....",
    "...................CWWWAAAAABBBSBBB.....",
    "..................CCWWAAAAABAABBB.......",
    "..................CCCCAAAAABSSBB........",
    "..................CCCCAACCCBBBBB........",
    ".................SCCCCCCBBBBBBB.........",
    "..................SCCCCBAABB............",
    ".................CSSSSSBSSBB............",
    "................ACABBBBBBBBB............",
    "................WAASBB..BBB.............",
    "...............WCASSB...................",
    "...............WAASSB...................",
    "..............WAASSB....................",
    ".............WCASSBB....................",
    ".............WAASSB.....................",
    "............WAASSB......................",
    "...........WCASSBB......................",
    "...........WAASSB.......................",
    "..........WCASSB........................",
    "..........WAASSB........................",
    ".........WAASSB.........................",
    "........WCASSBB.........................",
    "........WAASSB..........................",
    ".......WAASSB...........................",
    "......WCASSBB...........................",
    "......WAASSB............................",
    ".....WAASSB.............................",
    "....WCASSBB.............................",
    "....WAASSB..............................",
    "...WCASSB...............................",
    "...CAASSB...............................",
    "..CAASSB................................",
    ".ACASSBB................................",
    ".CAASSB.................................",
    "AAASSB..................................",
    "BASSBB..................................",
    "BBSBB...................................",
    ".BBB...................................."
  ] };
  const lower = { x: 6, y: 16, rows: [
    "..........................................B.......",
    "........................................BBBBB.....",
    "........................................BSSSB.....",
    ".......................................BSCCCSB....",
    "......................................B.CCCCCAAA..",
    "....................................BBBBCCCCCCAAA.",
    "....................................BSSCCCCCCCAAA.",
    "...................................BSCCCCWWWWCAAA.",
    "..................................BACCCCWWWWCCAAAB",
    "................................BBBCCCWWWWWCCCAASB",
    "................................BCCCCWWWWWWCCAAAS.",
    "...............................BCCCCWWWWWWCCAABSB.",
    "..............................BACCWWWWWWWCCAABASB.",
    "............................BBBCCWWWWWWCCCCAABSB..",
    "............................BSCCWWWWWWCCCCAABSB...",
    "...........................BSCCCWWWWWCCCAAABSBB...",
    "...........................SCCCWWWWCCCCAABBSBB....",
    "..........................ACCCWWWWCCCCABBSSBB.....",
    "........................SACWCCCCCCCCAABASSBB......",
    ".......................ACWWBACCCCCAAAASSSBB.......",
    ".....................SACWAABSAAAAAAASSSBB.........",
    "....................ACWWAAASSSSASSSSSBBB..........",
    "..................SACWAAASSSBBSSSSBBBB............",
    ".................ACWWAAASSBBBBBBBBB...............",
    "...............SACWAAASSSBB.......................",
    "..............ACWWAAASSBBB........................",
    "............SAWWAAASSSBB..........................",
    "...........ACWAAAASSBBB...........................",
    ".........SAWWAAASSSBB.............................",
    "........ACWAAAASSBBB..............................",
    "......SAWWAAASSSBB................................",
    ".....ACWAAAASSBBB.................................",
    "...SAWWAAASSSBB...................................",
    "..ACWAAAASSBBB....................................",
    ".ACAAAASSSBB......................................",
    ".AAAAASSBBB.......................................",
    "BAAASSSBB.........................................",
    ".BSSSBBB..........................................",
    ".BBBBB............................................",
    "...B.............................................."
  ] };
  const arc = { x: -4, y: 38, rows: [
    ".....KKK.............",
    "....KSSSK............",
    "...KACASSK...........",
    "...KACASSK...........",
    "..KACAASSBK..........",
    "..KAWAASSBK..........",
    ".KACWASSBK...........",
    ".KACWASSBK...........",
    "KBAWASSBK......KKK...",
    "KBAWCASSK.....KSSSK..",
    "KBAWCASSK....KACASSK.",
    ".KBAWASSBK..KACAASSK.",
    ".KBAWCASSKKKACAAASSBK",
    ".KBAWACASSSACAAASSBK.",
    "..KBAWWCCCCCAAASSBBK.",
    "..KBBAAWWAAAAASSBBK..",
    "...KBBAAAAAAASSBBK...",
    "....KBBSSSSSSSBBK....",
    ".....KBBBBBBBBBK.....",
    "......KKBBBBBKK......",
    "........KKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 48;
    const close=pulse(t,6,13,16,22)+pulse(t,24,28,31,40);
    const tip=Math.round(6*close);
    turn(upper,4,48,tip*1.95,0,0,true);
    turn(lower,4,48,-tip*1.75,0,0,true);
    paint(arc);
    return canvas;
  };
})();
return kitchentongs_iso;
},
function(){
const rollingpin_iso = (() => {
  // めん棒　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c36b32", H: "#703422", T: "#e99147",
    F: "#ffe6a9", I: "#ffc779", J: "#9c4926"
  };
  const pin = { x: -31, y: -24, rows: [
    ".........................................KKKKK..........KKK....",
    ".......................................KKHHHHHKKK.....KKJJJK...",
    "......................................KHHJJOOHHHHK...KJTTTJJK..",
    ".....................................KHJJOOOTTTIHHKKKTTIIITJJK.",
    "....................................KJJJOOTTTIIIIHHHTIIFIITOJJK",
    "..................................KKJJOOOTTTIIIIIIIHHFFIIITOJJK",
    ".................................KJJJOOTIIIIIIIIIIIIHHIIITOOJJK",
    "...............................KKJJOOOIITIIIIIIIIIIIIHHTTOOJJHK",
    "..............................KJJJOOIITIIIIIIIIIIIIITHHOOOJJHHK",
    "............................KKJJOOOITTIIIIIIIIIIIITTTTHHOJJHHK.",
    "...........................KJJJOOIITIIIIIIIIIIIIITTTTTTHHJHHK..",
    ".........................KKJJOOOITTIIIIIIIIIIIITTTTTTTTHHHHK...",
    "........................KJJJOOIITIIIIIIIIIIIIITTTTTTTTTTHHK....",
    "......................KKJJOOOITTIIIIIIIIIIIITTTTTTTTTTTOHHK....",
    ".....................KJJJOOIITIIIIIIIIIIIIITTTTTTTTTTOOOOHK....",
    "...................KKJJOOOITTIIIIIIIIIIIITTTTTTTTTTTOOOOOHK....",
    "..................KJJJOOIITIIIIIIIIIIIIITTTTTTTTTTOOOOOOOHHK...",
    "................KKJJOOOITTFIIIIIIIIIIITTTTTTTTTTTOOOOOOOOHHK...",
    "...............KJJJOOIITFFIIIIIIIIIIITTTTTTTTTTOOOOOOOOOJHHK...",
    ".............KKJJOOOITTFIIIIIIIIIIITTTTTTTTTTTOOOOOOOOJJJHHK...",
    "............KJJJOOIITFFIIIIIIIIIIITTTTTTTTTTOOOOOOOOOJJJJHK....",
    "..........KKJJOOOITTFIIIIIIIIIIITTTTTTTTTTTOOOOOOOOJJJJJJHK....",
    ".........KJJJJJIITFFIIIIIIIIIIITTTTTTTTTTOOOOOOOOOJJJJJJHHK....",
    "........KJIIIIIJJJIIIIIIIIIIITTTTTTTTTTTOOOOOOOOJJJJJJHHHK.....",
    ".......KJIIIIIIIIJJJIIIIIIIITTTTTTTTTTOOOOOOOOOJJJJJJHHHK......",
    "......KJIIIIIIIIIIIJJIIIIITTTTTTTTTTTOOOOOOOOJJJJJJHHHKK.......",
    ".....KJIIIIIIIIIIIIIJJIIITTTTTTTTTTOOOOOOOOOJJJJJJHHHK.........",
    ".....KTIIIITTTTTTIIIIJJTTTTTTTTTTTOOOOOOOOJJJJJJHHHKK..........",
    ".....KIIIITTIIIITTTIIIJJTTTTTTTTOOOOOOOOOJJJJJJHHHK............",
    ".....KIIIITIHHHHHHTTIITJJTTTTTTOOOOOOOOJJJJJJHHHKK.............",
    ".....KIIITIIHHJJJHHTTIIJJTTTTOOOOOOOOOJJJJJJHHHK...............",
    ".....KIIITIHJTTTJJHHTTITJJTTOOOOOOOOJJJJJJHHHKK................",
    ".....KTIITITTIIITJJHHTIIJJOOOOOOOOOJJJJJJHHHK..................",
    ".....KTIITTIFIIITOJJHITITJOOOOOOOJJJJJJHHHKK...................",
    ".....KTIJTFFIIIITOJJHHTITJJOOOOOJJJJJJHHHK.....................",
    ".....KTTTFIIIIITOOJJHHTTIJJOOOJJJJJJHHHKK......................",
    "....KJTFFIIIITTOOJJHHHITIJJOOJJJJJJHHHK........................",
    "...KTFFIIIIITOOOJJHHHHITIJJJJJJJJHHHKK.........................",
    "..KTFIIIIIITOOOJJHHHHIITIJJJJJJJHHHK...........................",
    ".KOOOJIIITTOOJJJHHHHHIITTJJJJJHHHKK............................",
    "KOOOOOJJTOOOJJHHHIIIIIITTJJJJHHHK..............................",
    "KOOOOOOJOOOJJHHIIIIIIITTTJJHHHKK...............................",
    "KOOOOOOJJJJJHHTTTIIIITTTJJHHHK.................................",
    "KHOOOOOJJJHHHTTTTTTTTTTJJJHKK..................................",
    "KHJOOOOJJHHKKJTTTTTTTTJJJHK....................................",
    ".KHJOOOJJHK..KKJJTTTJJJJKK.....................................",
    "..KJJJJJJK.....KKKJJJJKK.......................................",
    "...KKJJJK.........KKKK.........................................",
    ".....KKK......................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 54;
    paint(pin);
    const roll=Math.sin(t*Math.PI/27);
    const offset=Math.round(2.8*roll);
    for(let i=0;i<4;i++){
      const x=[-12,0,-4,5][i]+offset;
      const y=[1,-4,6,3][i]+offset;
      const length=[13,11,12,9][i];
      for(let j=0;j<=length;j++){
        const px=x+j,py=y-Math.round(.67*j);
        const c=pin.rows[py-pin.y]?.[px-pin.x];
        if(c&&"TOI".includes(c))dot(px,py,["F","O","I","J"][i]);
      }
      if(i===1){
        stroke(x+4,y-2,x+7,y-3,1,"O");
        dot(x+6,y-2,"O");
      }
    }
    return canvas;
  };
})();
return rollingpin_iso;
},
function(){
const bottleopener_iso = (() => {
  // 栓抜き　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", R: "#fc3342", E: "#c21734",
    M: "#86122b", P: "#ff8478", T: "#ea9647", I: "#ffdf9e"
  };
  const opener = { x: 13, y: -3, rows: [
    ".......................CCCCCCCCCCA........",
    ".....................CCCCCCCCCCCCCCA......",
    "...................CCCCCCCCWWWCCCCCCA.....",
    "..................CCCCCWWWWAAAAAACCCCAA...",
    "................CCCCCWWAAAAAAAAAAAACCCAA..",
    "...............CCCCCWAAAAABBBBBBBAAAACCA..",
    "..............CCCCCWAAAABBBBBBBBBBBAAACAA.",
    "..............CCCWWAAABBBBBBBBBBBBBBAAACA.",
    ".............CCCWCAAABBBBB.......BBBBAACAA",
    "............CCCWCAAABBBB...........BBAAAAA",
    "............CCCWAAABBB..............BBAAAA",
    "............CCWCAAABB................BAAAA",
    "...........CCWCAAABB..W..............BAAAA",
    "...........CWCCAAAB..CCW..............AAAA",
    "...........CWCCAABB.CCCCWW............AAAA",
    "...........WCCAAABAAACCCCCW..........AAAAA",
    "...........CCCAAAAAAAAACCCCW.........AAAAB",
    "...........CCCAAAAAAAAAACCCCW.......AAAAAB",
    "...........CCCAABAAAAAAAACCCCWW.....AAAAAB",
    "...........CCCABBBBAAAAAAAACCCCW...AAACAB.",
    "...........ACCCABBBBAAAAAAAACCCCW.AAACABB.",
    "...........BCCCAAABBBAAAAAAAACCCCCAACAABB.",
    "...........BACCCAAABBBBAAAAAAAACCBACAABB..",
    "...........BBACCAAAABBBBAAAAAABBBACAABB...",
    "..........CCBAACCAAAAABBBBAABBBAACAABBB...",
    ".........CCCBBAACCAAAAABBBBBBAAACAABBB....",
    "........CCCCCBBBAACCAAAAABBAAAAAABBBB.....",
    "......CCCCCCCBBBBAAAAAAAAAAAAAABBBBB......",
    ".....CCCCCCCCABBBBBAAAAAAAAABBBBBBB.......",
    "....CCCCCCCCAASSBBBBBBBBBBBBBBBBB.........",
    "...CCCCCCCCAASSBBBBBBBBBBBBBBBB...........",
    "..CCCCCCCCAASSBB...BBBBBBBBB..............",
    ".CCCCCCCCAASSBB...........................",
    "ACCCCCCAAASSBB............................",
    "ACCCCCAAASSBB.............................",
    "AACCCAASSSBB..............................",
    "BAAAAASSBBB...............................",
    "BBAAASSBB.................................",
    ".BBSSSBB..................................",
    "..BBBBB..................................."
  ] };
  const grip = { x: -2, y: 23, rows: [
    "................E...EEEEE......",
    "...............TEEERRRRREEE....",
    "..............MMTEERRPPRRREE...",
    "...............MMTEEPIPPRRREE..",
    "...............RMMTEEPPPRRREEM.",
    "..............RRPMMTEEPRRRRREE.",
    ".............RRPPIMMTEEERRRREE.",
    "............RRPPPPPMMTTEERRREEM",
    "...........RRPPWPPPPMMETEERREEM",
    "..........RRPPWWWPPPPMMMTEEREEM",
    ".........RRPPWWWPPPPRRMMMTEEEM.",
    "........RRPPWWWPPPPRRRRRMMTEEM.",
    ".......RRPPWWWPPPPRRRRRRRMMTEE.",
    "......RRPPWWWPPPPRRRRRRRREMMEMM",
    ".....RRRPWWWPPPPRRRRRRRREEMMMM.",
    "....RRRPPPWPPPPRRRRRRRREEMM.M..",
    "...RRRPPPPPPPPRRRRRRRREEMM.....",
    "..RRRRPPPPPPPRRRRRRRREEMM......",
    ".MRRRPPPPPPRRRRRRRRREEMM.......",
    ".RRRRPMMMMRRRRRRRRREEMM........",
    ".RRRMMMMMMMRRRRRRREEMM.........",
    "MRRMM.....MMRRRRREEMM..........",
    "MRRMM.....MMRRRREEMM...........",
    "MRRMM.....MMRRREEMM............",
    ".MRMM.....MMRREEMM.............",
    ".MRMM.....MMREEMM..............",
    ".MMRMMMMMMMREEMM...............",
    "..MMEMMMMREEEMM................",
    "...MMMEEEEEMMM.................",
    "....MMMMMMMMM..................",
    ".......MMM....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 50;
    const pry=pulse(t,5,16,22,32)+.26*pulse(t,33,36,36,42);
    const lift=Math.round(5*pry);
    turn(opener,43,8,lift*1.15,0,0,true);
    turn(grip,43,8,lift*1.15,0,0,true);
    if(t>=18&&t<=29){
      const x=27+t-18;
      shine(x,Math.max(1,8-(t-18)),t<26?2:1);
    }
    return canvas;
  };
})();
return bottleopener_iso;
},
function(){
const clothespin_iso = (() => {
  // 洗濯ばさみ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const back = { x: -2, y: 0, rows: [
    "..............................................c........",
    ".............................................cdcc......",
    "............................................cdndccc....",
    "...........................................cdndddccc...",
    "..........................................cdndddcccbb..",
    ".........................................cdWdddcccbbbb.",
    ".......................................acdWdddcccbbbbbb",
    "......................................acnWdddcccbbbbbb.",
    ".....................................acnWdddcccbbbbbb..",
    "....................................acWWdddcccbbbbbb...",
    "...................................acWdddcccbbbbbba....",
    "..................................ccWdddcccbbbbbba.....",
    ".................................cdWdddccc...bbba......",
    "................................cdWdddcc.......a.......",
    "...............................cdndddcc................",
    "..............................cdndddcc.................",
    ".............................cdndddccc.................",
    "...........................acdndddcccb.................",
    "..........................acnndddcccbb.................",
    ".........................acnddddcccbbb.................",
    "........................acnddddcccbbbbb................",
    ".......................acndddcccbbbbbaa................",
    "......................ccndddcccbbbbbaa.................",
    "....................ccnndddcccbbbbbaa..................",
    "..................ccnnddddcccbbbbbaa...................",
    "................ccnndddddcccbbbbbaa....................",
    "..............ccncddddddcccbbbbbaa.....................",
    "............ccnnddcdddccccbbbbaaa......................",
    "..........ccncdddddcccccbbbbbaaa.......................",
    "........ccnnddcdddccccbbbbbbaaa........................",
    "......ccncdddddccccccbbbbbaaaa.........................",
    "....ccnnddcddddcccbbbbbbaaaaa..........................",
    "..ccncdddddcdccccbbbbbaaaaaa...........................",
    "ccnnddcddddcccbbbbbbaaaaaa.............................",
    ".ccddddcdccccbbbbbaaaaaa...............................",
    ".acddddcccbbbbbaaaaaaa.................................",
    "..acdccccbbbbaaaaaaa...................................",
    "...bccbbbbbaaaaaaa.....................................",
    "...abbbbbaaaaaaa.......................................",
    "....abbaaaaaaa.........................................",
    ".....aaaaaaa...........................................",
    ".....aaaaa.............................................",
    "......aa..............................................."
  ] };
  const front = { x: 9, y: 6, rows: [
    "..........................................c.......",
    ".........................................ndc......",
    "........................................nWddcc....",
    "......................................cnWddddcc...",
    ".....................................cnWddddccb...",
    "....................................nnWddddccbbb..",
    "...................................ndWddddccbbbaa.",
    "....................................dddddccbbbaaaa",
    ".....................................dddccbbbaaaa.",
    "......................................dccbbbaaaa..",
    "......................................cbbbbaaaa...",
    "......................................bbbbaaaa....",
    "......................................bbaaaaa.....",
    "......................................baaaaa......",
    ".........................cnd.........baaaaa.......",
    "........................cnddd.......baaaaa........",
    ".......................cndddddd...bbaaaaa.........",
    "......................cnddddddccbbbaaaaa..........",
    ".....................cnddddddccbbbaaaaa...........",
    "....................cnddddddccbbbaaaaa............",
    "..................cnnddddddccbbbaaaa..............",
    ".................cndddddddccbbbaaaa...............",
    "................cnddddddccbbbbaaaa................",
    "...............cnddddddccbbbaaaaa.................",
    "..............cnddddddccbbbaaaaa..................",
    ".............anddddddccbbbaaaaa...................",
    ".............cndddddccbbbaaaaa....................",
    "............andddddccbbbaaaaa.....................",
    "............cnddddccbbbaaaaa......................",
    "...........cndddddccbbaaaaa.......................",
    "...........ndddddccbbbaaaa........................",
    "..........cnddddccbbbaaaa.........................",
    ".........andddddccbbaaaaa.........................",
    ".........cnddddccbbbaaaa..........................",
    "........cbddddccbbbaaaa...........................",
    "........ndbdddccbbaaaa............................",
    ".......cnddbbccbbbaaaa............................",
    "......abddddcbbbbaaaa.............................",
    "......ndbdddccbbaaaa..............................",
    ".....cnddbbccbbbaaa...............................",
    ".....bdddddbbbbaaaa...............................",
    "....cnbdddccbbaaaa................................",
    "....nddbbccbbbaaa.................................",
    "...bdddddbbbbaaa..................................",
    "..cnbdddccbbaaaa..................................",
    "..nddbbccbbbaaa...................................",
    ".cnddddbbbbaaa....................................",
    ".nddddccbbaaa.....................................",
    "cddddccbbbaaa.....................................",
    ".cdddcbbbaaa......................................",
    "..cdccbbaaa.......................................",
    "...acbbbaa........................................",
    ".....abaaa........................................",
    "......aaa.........................................",
    ".......a.........................................."
  ] };
  const coil = { x: 12, y: 21, rows: [
    "...........K.KKKKKKK......",
    ".........KKBKCCCAADDK.....",
    ".......KKBACCWWWWAASDK....",
    ".....KKBAACCWCBBBAASSDK...",
    "...KKBAABBCWBBBBBBBSSDDK..",
    "..KBAABBBAWCBBBDDDBSSBDK..",
    ".KAABBBDDACBBBDaaaDBSBDDK.",
    "KDDBBDDDDAABBDaaaaaDBBDDK.",
    ".KDDDDDKKAABBDaaaaaDBDDDK.",
    "..KDDKK.KSAABDaaaaaDBDDDK.",
    "...KK...KDSSBBDaaaDBDDDK..",
    ".........KBSSSBDDDBDDDDK..",
    ".........KDBBBBBBDDDDDDBK.",
    "..........KDDDDDDDDDDDBDDK",
    "...........KDDDDDDDDDBBDK.",
    "............KDDDDDDABBDDK.",
    ".............KKKKKABBDDK..",
    "................KDABBDK...",
    "................KABBDDK...",
    "...............KABBDDK....",
    "..............KABBDDK.....",
    ".............KDABBDK......",
    ".............KABBDDK......",
    "............KDDBDDK.......",
    ".............KDDDK........",
    "..............KDK.........",
    "...............K.........."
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
    const open=pulse(t,5,14,22,27);
    const k=Math.round(5*open);
    turn(back,27,29,-2.5*k,0,0,true);
    turn(front,27,29,2.35*k,0,0,true);
    paint(coil);
    return canvas;
  };
})();
return clothespin_iso;
},
function(){
const nailclipper_iso = (() => {
  // 爪切り　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const bottom = { x: 0, y: 13, rows: [
    ".........KKKK.................................................",
    ".......KKAAADKKK..............................................",
    ".....KKAAAAAAADDKKK...........................................",
    "...KKAAAAAAAAAAAADDKKK........................................",
    ".KKAAAAAAAAAAAAAAAADDDKKK.....................................",
    "KAAAAAAAAAAAAAAAAAAAAADDDKKK..................................",
    "KDAAAAAAAAAAAAAAAAAAAAAADDDDKKK...............................",
    "KSSAAAAAAAAAAAAAAAAAAAAAAAADDDDKK.............KKKKK...........",
    ".KSSAWWAAAAAAAAAAAAAAAAAAAAAADDDDKKK.........KWAAAWK..........",
    ".KDSSAAWWWAAAAAAAAAAAAAAAAAAAAAADDDDKKK......KAAAAAK..........",
    "..KDDSAAAAWWAAAAAAAAAAAAAAAAAAAAAADDDDDKKK...KAAAAAK..........",
    "..KDBBSSAAAAWWWAAAAAAAAAAAAAAAAAAAAAADDDDDKKKKAAAASK..........",
    "...KDDBBBSSAAAAWWWAAAAAAAAAAAAAAAAAAAAADDDDDDKAAAASK..........",
    "...KDDDDDBBBSSAAAAWWWAAAAAAAAAAAAAAAAAAAAADDDDAAAASK..........",
    "....KKDDDDDDBBSSSAAAAWWAAAAAAAAAAAAAAAAAAAAADDAAAASKKK........",
    "......KKKDDDDDBBBSSAAAAWWWAAAAAAAAAAAAAAAAAAAAAAAASDDDKKK.....",
    ".........KKKDDDDDBBBSSAAAAWWWAAAAAAAAAAAAAAAAAAAAASDDDDDDKKK..",
    "............KKDDDDDDBBBSSAAAAWWWAAAAAAAAAAAAAAAAAASAAAASSSWSK.",
    "..............KKKDDDDDDBBBSSAAAAWWWAAAAAAAAAAAAAAASAAAAAAWSDDK",
    ".................KKKDDDDDDBBSSSAAAAWWAAAAAAAAAAAAASAAAAAWSSDK.",
    "....................KKKDDDDDBBBSSSAAAWWWAAAAAAAAAASAAAAWSSDDK.",
    ".......................KKKDDDDDBBBSSSAAAWWWAAASAASBAAWWSSDDK..",
    "..........................KKDDDDDDBBBSSAAAAWWASAASBWWASSSDDK..",
    "............................KKKDDDDDDBBBSSAAAWWAAWWAASSSDDK...",
    "...............................KKKDDDDDDBBSSSAAWWAASSSSDDK....",
    "..................................KKKDDDDDBBBSSSAASSSSDDK.....",
    ".....................................KKKDDDDDBBBSSSSSDDDK.....",
    "........................................KKDDDDDDBBSSDDDK......",
    "..........................................KKKDDDDDDDDDK.......",
    ".............................................KKKDDDDKK........",
    "................................................KKKK.........."
  ] };
  const top = { x: 1, y: 13, rows: [
    ".......CCCC.................................................",
    ".....CCCCWWWWWCCC...........................................",
    "...CCCCWWWWWWWWWWWWWCCCB....................................",
    ".CCCCWWWWWWWWWWWWWWWWWWWWWCCCC..............................",
    "CCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCB.......................",
    "BAACCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAB.................",
    "BBAAAAWWWCCCCCCCCCCWWWWWWWCCCCCCCCCCCCCAAAAAAAAB............",
    "BBBAAAAAAWWWWAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAA..........",
    "BBBBBBAAAAAAAWWWWWAACCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAA......",
    "BBBBBBBBBBBAAAAAAAWWWWAAAACCCCCCCCCCAAAAAAAAAAAAAAAAAAAAA...",
    "...BBBBBBBBBBBBAAAAAAAWWWWWAAAAACCCAAAAAAAAAAAAAAAAAAAAAAWW.",
    ".......BBBBBBBBBBBBBAAAAAAAWWWWWAAAAAAAAAAAAAAAAAAAAAAAWWABB",
    "...........BBBBBBBBBBBBBBAAAAAAAWWWWAAAAAAAAAAAAAAAAAWWABSS.",
    "................BBBBBBBBBBBBBAAAAAAAWWWWWAAAAAAAAAAWWASSSB..",
    "....................BBBBBBBBBBBBBBAAAAAAAWWWWAAAAWWAASBB....",
    "........................BBBBBBBBBBBBBBBAAAAAAWWWWAAASBB.....",
    ".............................BBBBBBBBBBBBBBAAAAAAAASBBB.....",
    ".................................BBBBBBBBBBBBBBBAASBBB......",
    "......................................BBBBBBBBBBBBBBB.......",
    "..........................................BBBBBBBBBB........",
    "..............................................BBBB.........."
  ] };
  const lever = { x: 3, y: -3, rows: [
    "....CDDDD.........................................",
    "...CCWCDDDD.......................................",
    "..CCWCWWCDDDD.....................................",
    ".CWWCCCCBWCDDDD...................................",
    "SWCCCCCBCCWBCDDDD.................................",
    "SCCCCBBCCCBCWWCDDDD...............................",
    "SCCCBCCCBBCCCCBWCDDDD.............................",
    "SCCBCCCBCCCCCBCCWBCDDD............................",
    "SSSCAABCCCCBBCCCBCWWCDDD..........................",
    "SSSSSCAACCBCCCBBCCCCBWCDDD........................",
    ".DSSSSSCABCCCBCCCCCBCCWWSDDD......................",
    ".DDDSSSSSCAABCCCCBBCCCCCWWDDDD....................",
    "..DDDDSSSSSCAACCBCCCCCCCCCWWDDDD..................",
    "....DDDDSSSSSCABCCCCCCCCCCCCWWDDDD................",
    "......DDDDSSSSSCAACCCCCCCCCCCCWWDDDD..............",
    "........DDDDSSSSSCAACCCCCCCCCCCCWWDDD.............",
    ".........DDDDDSSSSSCAACCCCCCCCCCCCWCDDD...........",
    "...........DDDDDSSSSSSAACCCCCCCCCCCCCCDDD.........",
    ".............DDDDDSSSSSSAACCCCCCCCCCCCCCDDD.......",
    "...............DDDDDSSSSSSAACCCCCCCCCCCCCCDDD.....",
    ".................DDDDDSSSSSSAACCCCCCCCCCCCCCDDD...",
    "..................DDDDDDSSSSSSAACCCCCCCCCCCCCSDDD.",
    "....................DDDDDDSSSSSSAACCCCCCCCCSSSSDDD",
    ".....................DDDDDDDSSSSSSCCCCCCCSSSSSDDDD",
    ".......................DDDDDDDSSSSSSCCCSSSSSSDDDD.",
    "........................DDDDDDDDSSSSSSSSSSSSDDDDD.",
    ".........................DDDDDDDDDSSSSSSSSSDDDDD..",
    "..........................DDDDDDDDDDDDDDDDDDDDDD..",
    "............................DDDDDDDDDDDDDD........",
    ".............................DDDD................."
  ] };
  const pivot = { x: 41, y: 15, rows: [
    ".....KKK.....",
    "..KKKWWWKKK..",
    ".KWWWAAAAAWK.",
    "KWAWWAAAAAAWK",
    "KAAADDDDDAAAK",
    "KAAAAAAAAAAAK",
    "KSAAAAAAAAADK",
    "KSAAAAAASSBDK",
    "KBAAAAAASSBDK",
    "KBSSSAAABBDDK",
    ".KSSSSSSBBDK.",
    "..KKKSSSKKK..",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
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
    const t = frame % 48;
    const press=pulse(t,4,10,12,18)+pulse(t,24,31,33,40);
    const clip=pulse(t,7,10,13,19)+pulse(t,27,31,34,41);
    paint(bottom);
    const flex=Math.round(4*clip);
    const squeeze=Math.round(7*press);
    for(const edge of [true,false])each(top,(x,y,c)=>{
      const v=y+Math.round((x-1)*flex/35);
      if(edge)disc("K",x,v,1);
      else dot(x,v,c);
    });
    turn(lever,47,19,-2.2*squeeze,0,0,true);
    paint(pivot);
    return canvas;
  };
})();
return nailclipper_iso;
},
function(){
const pencilsharpener_iso = (() => {
  // 鉛筆削り　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", C: "#deefff", W: "#fffefd", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const block = { x: -35, y: -1, rows: [
    "...................................K...........................",
    ".................................KKdKK.........................",
    "...............................KKddWddKK.......................",
    ".............................KKddWWdWWddKK.....................",
    "...........................KKddWWddbbdWWddKK...................",
    ".........................KKddWWddbbbbbbdWWddKK.................",
    ".......................KKddWWddbbbbbbbaabdWWddKK...............",
    ".....................KKddWWddbbbbbbbaaaaaabdWWddKK.............",
    "...................KKddWWddbbbbbbbaaaaaaaaaabdWWddKK...........",
    ".................KKddWWddbbbbbbbaaaaaaaaaaDDDabdWWddKK.........",
    "...............KKddWWddbbbbbbbaaaaaaaaaaDDDDDDDabdddddKK.......",
    ".............KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDabdddddKK.....",
    "...........KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDabdddddKK...",
    ".........KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDabdddddKK.",
    ".......KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabddddnK",
    ".....KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncK",
    "...KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccK",
    ".KKddWWdbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccccK",
    "KnddddbbbbbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccccccK",
    "KbnnddddbbbbaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccccccccK",
    "KbbbnnddddaaaaaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccccccccccK",
    "KbbdbbnnddddaaaaaaDDDDDDDDDDDDDDDDDDDDDDDabdddnnncccccccccccccK",
    "KbbdbbbbnnddddaaDDDDDDDDDDDDDDDDDDDDDDDbbdddnnncccccccccccccccK",
    "KbbdbbbbbbnnddddbaDDDDDDDDDDDDDDDDDDDbbdddnnaaaaaaaaccccccccccK",
    "KbbdbbbbbbbbnnddddbaDDDDDDDDDDDDDDDbbdddnnaaaaKKKKKKacccccccccK",
    "KbbdbbbbbbbbbbnnddddbaDDDDDDDDDDDbbdddnnaaKKKKKKDDKKKKacccccccK",
    "KbbdbbabbbbbbbbbnnddddbbDDDDDDDbbdddnnnaKKKKKKKKKKDDKKKcccccccK",
    "KbbdbbadbbbbbbbbbbnnddddbbDDDbbdddnnncaKKKKKKKKKKKKDDKKaccccccK",
    "KbbdbbadbbabbbbbbbbbnnddddbbbdddnnnccaKKKKKKKKKKKKKDDDKKdcccccK",
    "KbbdbbadbbadbbbbbbbbbbnnddddddnnncccaKKKKKKKKKKKKKKKDDKKacccccK",
    "KbbdbbadbbadbbabbbbbbbbbnnddnnncccccaKKKKKKKKKKKKKKKDDKKKcccccK",
    "KbbdbbadbbadbbadbbbbbbbbbbnnnccccccaKKKKKKKKKKKKKKKKDDDKKcccccK",
    "KbbdbbadbbadbbadbbabbbbbbbbdcccccccaKKKKKKKKKKKKKKKKDDDKKcccccK",
    "KbbdbbadbbadbbadbbadbbbbbbbdcccccccKKKKKKKKKKKKKKKKKDDDKKcccccK",
    "KbbdbbadbbadbbadbbadbbabbbbdccccccaKKKKKKKKKKKKKKKKDDDBKacccccK",
    "KbbdbbadbbadbbadbbadbbadbbbdccccccaKKKKKKKKKKKKKKKKDDDBKdcccccK",
    "KbbdbbadbbadbbadbbadbbadbbbdccccccaKKKKKKKKKKKKKKKDDDDKKdcccccK",
    "KbbdbbadbbadbbadbbadbbadbbbdccccccaKKKKKKKKKKKKKKKDDDBKaccccbcK",
    "KbbdbbbdbbadbbadbbadbbadbbbdccccccaaKKKKKKKKKKKKKDDDDBKdccbbaaK",
    "KbbdbbbbbbadbbadbbadbbadbbbdccccccaaKKKKKKKKKKKKDDDDBKadbbaaaaK",
    "KbbdbbbbbbbdbbadbbadbbadbbbdccccccdaaKKKKKKKKKKDDDnBKadbaaaaaK.",
    "KbbdbbbbbbbbbbadbbadbbadbbbdccccccdaaBDKKKKKKDDDDnBKadaaaaaKK..",
    "KabbddbbbbbbbbbdbbadbbadbbbdccccccddaaBDDDDDDDDnnBKadaaaaKK....",
    "KaaabbddbbbbbbbbbbadbbadbbbdcccccccdaaaBBDDDDDnBBKadaaaKK......",
    ".KaaaabbddbbbbbbbbbdbbadbbbdccccccccddaaaBBBnnBaaddaaKK........",
    "..KKaaaabbddbbbbbbbbbbadbbbdcccccccccddaaannaaadddaKK..........",
    "....KKaaaabbddbbbbbbbbbdbbbdccccccccccddnnddddddaKK............",
    "......KKaaaabbddbbbbbbbbbbbdccccccccccccbddddaaKK..............",
    "........KKaaaabbddbbbbbbbbbdccccccccccbbaaaaaKK................",
    "..........KKaaaabbddbbbbbbbdccccccccbbaaaaaKK..................",
    "............KKaaaabbddbbbbbdccccccbbaaaaaKK....................",
    "..............KKaaaabbddbbbdccccbbaaaaaKK......................",
    "................KKaaaabbddbdccbbaaaaaKK........................",
    "..................KKaaaabbbdbbaaaaaKK..........................",
    "....................KKaaaabbaaaaaKK............................",
    "......................KKaaaaaaaKK..............................",
    "........................KKaaaKK................................",
    "..........................KKK.................................."
  ] };
  const blade = { x: -29, y: 1, rows: [
    ".............................K.............",
    "...........................KKCKK...........",
    ".........................KKCWCCCKK.........",
    ".......................KKCWWCCCCCCKK.......",
    ".....................KKCWWCCCCCCCCCCKK.....",
    "...................KKCWWCCCCCCCCCCCAAAKK...",
    ".................KKCWWCCCCCCCCCCCAAAACCAKK.",
    "...............KKCWWCCCCCCCCCCCAAAACCAASSSK",
    ".............KKCWWCCCCCCCCCCCAAAACCAASSSSBK",
    "...........KKCWWCCCCCCCCCCCAAAACCAASSSSBBBK",
    ".........KKCWWCCCCCCCCCCCAAAACCAASSSSBBBBK.",
    ".......KKCWWCCCCCCCCCCCAAAACCAASSSSBBBBKK..",
    ".....KKCWWCCCCCCCCCCCAAAACCAASSSSBBBBKK....",
    "...KKCWWCCCCCCCCCCCAAAACCAASSSSBBBBKK......",
    ".KKCWWCCCCCCCCCCCAAAACCAASSSSBBBBKK........",
    "KCCWCCCCCCCCCCCAAAACCAASSSSBBBBKK..........",
    "KBCCCCCCCCCCCAAAACCAASSSSBBBBKK............",
    "KBBBCCCCCCCAAAACCAASSSSBBBBKK..............",
    ".KBBBBCCCAAAACCAASSSSBBBBKK................",
    "..KKBBBBAAACCAASSSSBBBBKK..................",
    "....KKBBBBAAASSSSBBBBKK....................",
    "......KKBBBBSSSBBBBKK......................",
    "........KKBBBBBBBKK........................",
    "..........KKBBBKK..........................",
    "............KKK............................"
  ] };
  const screw = { x: -15, y: 7, rows: [
    "...KKKKKKKKK...",
    "..KCCCCCCCCDK..",
    ".KCCCWWCCDDDDK.",
    "KCCWWCCDDDDDACK",
    "KACCCDDDDDDAAAK",
    "KAADDDDDDCAAAAK",
    "KSDDDDDAAAAAADK",
    "KBADDAAAAAABBDK",
    "KBSSAAAAASSDDDK",
    ".KSSSSSSSBBDDK.",
    "..KKSSSSSBBKK..",
    "....KKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 12, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(block);
    paint(blade);
    if(t<32)each(blade,(x,y,c)=>{
      const d=x+Math.round(y/2)+19-t;
      if(c!=="D"&&c!=="K"&&d>=0&&d<=2)dot(x,y,d===2?"C":"W");
    });
    paint(screw);
    if(t>17&&t<29)shine(-9,10,Math.round(3*pulse(t,17,21,23,29)));
    return canvas;
  };
})();
return pencilsharpener_iso;
},
function(){
const pushpin_iso = (() => {
  // 画びょう　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", A: "#abc2df", W: "#fffef9",
    R: "#fa3745", E: "#cd1737", M: "#9b1136", P: "#ff7371",
    I: "#ffada0"
  };
  const pin = { x: 22, y: -4, rows: [
    ".................................K.",
    "...............................KKBK",
    "..............................KABK.",
    "............................KKABK..",
    "...........................KAABBK..",
    "..........................KAABBK...",
    "........................KKWABBK....",
    ".......................KBWABBK.....",
    "......................KWWABBK......",
    "....................KKWAABBK.......",
    "...................KBWAABBBK.......",
    "..................KWWAAABBK........",
    "................KKWAAAABBK.........",
    "...............KBWAAAABBK..........",
    ".............KKWWAAAABBK...........",
    "............KBWAAAAABBK............",
    "...........KBWAAAAABBBK............",
    ".........KKWWAAAAABBBK.............",
    "........KBWAAAAAABBBK..............",
    "......KKBWAAAAAABBBK...............",
    ".....KBBAAAAAAABBBK................",
    "....KBBAAAAAAABBBK.................",
    "..KKBBAAAAAAABBBBK.................",
    ".KBBAAAAAAAAABBBK..................",
    "KBBAAAAAAAAABBBK...................",
    ".KAAAAAAAAABBBK....................",
    "..KAAAAAAABBBK.....................",
    "...KAAAAABBBK......................",
    "....KAAABBBBK......................",
    ".....KABBBBK.......................",
    "......KBBBK........................",
    ".......KBK.........................",
    "........K.........................."
  ] };
  const button = { x: -5, y: 0, rows: [
    "...................KKKKKK.............................",
    ".................KKEEEEEEKKK..........................",
    "...............KKEEEEEEEEEEEKKK.......................",
    "..............KEERRRRRREEEEEEEEKK.....................",
    ".............KKRPPPPPPRRRREEEEEEEK....................",
    "............KRPPPPPPPPPPPPRRREEEEEKK..................",
    "............KPPRRWWWWWWIPPPPRRREEEEEK.................",
    "...........KPRRRRRWWWWWWWIIPPPRREEEEEKK...............",
    "...........KRRRRRRRRWWWWWWIIIPPRRREEEEEK..............",
    "...........KRRRRRRRRRRIIIIIIIIIPPRREEEEEK.............",
    "..........KRRRRRRRRRRRRRRIIIIIIPPPRRREEEEK............",
    "..........KRRRRRRRRMMMMMMMMMRRRRPPPRRREEEEK...........",
    "..........KRRRRRRMMMMMMMMMMMMMMRRPPPPRREEEEK..........",
    "..........KRRRRRRMMMMMMEEEPPMMMMRRPPPPRREEEEK.........",
    "..........KRRRRRMMMMMMEEEPPPPPMMMMRPPPPRREEEEK........",
    "...........KRRRMMMMMEEEPPPPPPPPPMMMRRPPPRREEEMK.......",
    "...........KRRRMMMMEEEPPPPPPPPPRRMMMRRPPPRREEEK.......",
    "...........KRRMMMMEEEPPPPIPPPPRRRRMMMMPPPRREEEEK......",
    "............KMMMMEEEPPPPIIIPRRRRRRRMMMRPPPRREEEEK.....",
    "..........KKMMMMEEEPPPPIIIPRRRRRRRRRMMMRPPPRREEEMK....",
    ".......KKKMMMMEEEPPPPPIIIPRRRRRRRRRRRMMMRPPPRREEEK....",
    ".....KKMMMMMMMMMPPPPIIIIPRRRRRRRRRRRRRMMMRPPRREEEMK...",
    "....KMEEEEEEEMMMMMPIIIIPRRRRRRRRRRRRREMMMRPPPRREEEK...",
    "...KEEERRRRREEEEMMMMIIRRRRRRRRRRRRRREEEMMMRPPRREEEMK..",
    "..KEEPPPPRRRRRREEEMMMMRRRRRRRRRRRREEEEEMMMRPPPRREEEK..",
    ".KEPPPPPPPPPRRRRREEMMMMRRRRRRRRRREEEEEEEMMMRPPRREEEMK.",
    ".KPPPPPPPPPPPPRRRRREEMMMRRRRRRRREEEEEEEEMMMRPPPRREEMK.",
    "KEPPPPPPPPPPPPPRRRRREEMMMRRRRRREEEEEEEEEMMMMPPPRREEMK.",
    "KEPPPPPWWWWIPPPPPRRRREEMMMRRRREEEEEEEEEMMMMMRPPPREEMK.",
    "KEPPPPWWWWWIPPPPPRRRRREEMMMREEEEEEEEEEMMMMMMRPPPREEEK.",
    "KEEPPIWWWWIIPPPPPPRRRRREEMMMEEEEEEEEMMMMMMMMRPPPREEEMK",
    "KEERPIIIIIPPPPPPPPPRRRRREEMMMEEEEEEMMMMMMMMMRRPPPREMMK",
    ".KERPIIIPPPPPPPPPPPRRRRRREMMMEEEEEMMMMMMMMMMRRPPPREMK.",
    ".KERRRPPPPPPPPPPPPPRRRRRRREMMMEEEMMMMMMMMMMMRRPPPEEMK.",
    ".KEERRRPPPPPPPPPPPPRRRRRRREEMMMEMMMMMMMMMMMRRRPRREMMK.",
    "..KERRRRRPPPPPPPPPRRRRRRRRREMMMMMMMMMMMMMMRRRPPRREMK..",
    "..KEERRRRRRRPPPPRRRRRRRRRRREEMMMMMMMMMMMMMRRRPRRMMMK..",
    "...KERRRRRRRRRRRRRRRRRRRRRRREMMMMMMMMMMMRRRRPRRRMKK...",
    "....KERRRRRRRRRRRRRRRRRRRRRREMMMKKKRRRRRRRPRRRMKK.....",
    "....KEERRRRRRRRRRRRRRRRRRRRREEMMK..KKKRRRRRRKKK.......",
    ".....KEERRRRRRRRRRRRRRRRRRRREEMMK.....KKKKKK..........",
    "......KEERRRRRRRRRRRRRRRRRRREEMMK.....................",
    ".......KEERRRRRRRRRRRRRRRRRREEMMK.....................",
    "........KEERRRRRRRRRRRRRRRRREEMMK.....................",
    ".........KEERRRRRRRRRRRRRRRREMMK......................",
    "..........KKEERRRRRRRRRRRRREEMMK......................",
    "............KEEERRRRRRRRRREEMMK.......................",
    ".............KKEEEERRRRREEEMKK........................",
    "...............KKKEEEEEEEKKK..........................",
    "..................KKKKKKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 19, 1, 1);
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
    const t = frame % 40;
    const tap=pulse(t,5,10,18,33);
    const spring=pulse(t,10,13,14,18);
    const n=Math.round(3*tap-spring);
    paint(pin,n,-n);
    paint(button,n,-n+Math.round(spring));
    return canvas;
  };
})();
return pushpin_iso;
},
function(){
const fountainpen_iso = (() => {
  // 万年筆　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#3e415d", S: "#67749b",
    A: "#abc2df", C: "#daefff", W: "#fffeff", G: "#ffbd19",
    Y: "#ffeb67", H: "#78311a", T: "#ef9516", F: "#fff8cd",
    I: "#fff0a1", J: "#b44b15"
  };
  const barrel = { x: -2, y: 14, rows: [
    "...........................KKKK.............",
    "..........................KBBBBKK...........",
    "........................KKBBBBBBBKK.........",
    ".......................KWWBBBBBBBBBK........",
    ".......................KGYBBBBBBBBBBK.......",
    ".......................KGYYBBBBDDDDBBKK.....",
    "......................KDGYYBBBDDDDDDDBBK....",
    "......................KDGGYYBBDDDDDDDDBK....",
    "...................KKKDDJGGYYBBDDDDDDDDDK...",
    "..................KBBBBDDJGGYYBDDDDDDDDDBK..",
    "................KKBBBBBBDJGGGYBBDDDDDDDDDBK.",
    "...............KWWBBBBBBBDJGGGYYBDDDDDDDDDK.",
    "...............KGYBBBBBBBBDJGGGGYDDDDDDDDDBK",
    "...............KGYYBBBBDDDDDJGGGGGBDDDDDDDDK",
    "..............KDGYYBBBDDDDDDDJGGGGGGDDDDDDDK",
    "..............KDGGYYBBDDDDDDDDJJGGGGGGDDDDK.",
    "..............KDJGGYYBBDDDDDDDDJJGGGGGGGGDK.",
    ".............KDDDJGGYYBDDDDDDDDDDJJGGGGGGDK.",
    "............KDDDDJGGGYBBDDDDDDDDDDDJJJJJJDK.",
    "...........KDDDBWDJGGGYYBDDDDDDDDDDDDDJJDK..",
    "..........KDDDBWBSDJGGGGYDDDDDDDDDBDDDDDK...",
    "..........KDDBWBSSSDJGGGGGBDDDDDDDDDDDKK....",
    ".........KDDDWBSSSADDJGGGGGGDDDDDDDDDK......",
    "........KDDDWBSSSAAADDJJGGGGGGDDDDDDK.......",
    ".......KDDDWBBSSAAASSSDJJGGGGGGGGDDK........",
    ".......KDDWBBSSAAASSSBBDDJJGGGGGGDK.........",
    "......KDDWBBSSAAASSSBBBBDDDJJJJJJDK.........",
    ".....KDDSBBSSAAASSBBBBBBBDDDDDJJDK..........",
    "....KDDSBBSSAAASSSBBBBBDDDDDDDDDK...........",
    "....KDSBBSSSAASSSBBBBBDDDDDDDDKK............",
    "...KDSBBSSSAASSSBBBBBDDDDDDDKK..............",
    "..KDSDBSSSAASSBBBBBBDDDDDDDK................",
    ".KDSBBBDDAASSBBBBBBDDDDDDDK.................",
    "KDBBBBBBDDSSBBBBBBDDDDDDKK..................",
    "KDBBBBBBBDDBBBBBBDDDDDDK....................",
    "KDBBBBBBBBDDBBBDDDDDDDK.....................",
    "KDBBBBBBBBBDDBDDDDDDDK......................",
    ".KDBBBBBBBBDDDDDDDDKK.......................",
    ".KDDBBBBBBBDDDDDDDK.........................",
    "..KDDBBBBBBDDDDDDK..........................",
    "...KDDBBBBDDDDDKK...........................",
    "....KDDDDDDDDDK.............................",
    ".....KDDDDDDDK..............................",
    "......KKKDDKK...............................",
    ".........KK................................."
  ] };
  const nib = { x: 24, y: -2, rows: [
    "................................K..",
    "..............................KKHK.",
    ".............................KHHGHK",
    "............................KHHGGHK",
    "..........................KKHGGGTK.",
    ".........................KHHGGGGHK.",
    ".......................KKHHGGGGTHK.",
    "...................KKKKHHGGGYGGTHK.",
    "..............KKKKKHHHHHGGYYGGGTK..",
    "............KKHHHHHHGGYYYYYGGGTHK..",
    "..........KKHHHGGYYYYYYYYYGGGGTHK..",
    "........KKHHHYYYFFYYYYYYYGGGGTTHK..",
    "......KKHHHYYYFFFYYYYYYYGGGGGTTK...",
    ".....KHHHYYYFFFYYYYYYYYGGGGGTTHK...",
    ".....KHYYWFFFYYYYYYYYYGGGGGGTTHK...",
    "....KHHYWWWFFYYYYYYYYGGGGGGGTTK....",
    "....KHYWWWFFYYYYYYYYGGGGGGGTTHK....",
    "....KHYWWWFYYYYYYYYGGGGGGGGTTHK....",
    "...KHYWWWFFYYYYYYYGGGGGGGGTTHHK....",
    "...KHWWWFFYYYYYYYGGGGGGGGGTTHK.....",
    "...KYFWFFYYYYYYYGGGGGGGGGTTTHK.....",
    "..KHYFFFFYYYYYYGGGGGGGGGGTTHHK.....",
    "..KYFFFFYYYYYYGGGGGGGGGGTTTHHK.....",
    ".KHJYYYYYYYYYGGGGGGGGGGGITHHK......",
    ".KYYJYYYYYYYGGGGGGGGGGGITTHHK......",
    ".KYYYJYYYYYYGGGGGGGGGTITTHHK.......",
    "KHGYYYJJYYYGGGGGGGGGIITTHHK........",
    "KHHGGYYYJYGGGGGGGGTITTTHHK.........",
    ".KHHHGGYYJGGGGGGGTITTHHKK..........",
    "..KKHHTGGGJGGGGTTTTTHHK............",
    "....KHHTTGGJGGTTTTTHHK.............",
    ".....KHHHTTGJJTTTTHHK..............",
    "......KKHHTTTTJTHHKK...............",
    "........KHHHTTHJHK.................",
    ".........KHHHHHKK..................",
    "..........KKHKK....................",
    "............K......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 58;
    const roll=pulse(t,5,17,24,43);
    paint(barrel);
    const split=Math.round(roll);
    each(nib,(x,y,c)=>{
      const d=x+y-56,px=x+Math.round((17-y)*roll/12);
      const width=x-y>=40?2*split:0;
      if(x-y>=26&&(d===0||d===width+1))dot(px,y,width?"K":"H");
      else if(!(x-y>=26&&d>0&&d<=width))dot(px,y,c);
    });
    disc("D",42,14,2);
    dot(42,14,"K");
    if(t<30)each(barrel,(x,y,c)=>{
      const d=x+Math.round(y/2)-(t+21);
      if(c!=="D"&&c!=="K"&&d>=0&&d<=2)dot(x,y,d===2?"C":"W");
    });
    return canvas;
  };
})();
return fountainpen_iso;
},
function(){
const megaphone_iso = (() => {
  // 拡声器　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478"
  };
  const horn = { x: -4, y: -6, rows: [
    ".............................................KKKKKKKKK..........",
    "...........................................KKPPPPPPPPPKK........",
    ".........................................KKPPPPPPPPPPPPPK.......",
    "..........K............................KKPPPPPPPPPPPPPPPPK......",
    ".......KKKEKKK.......................KKPPPPPPPMMMMMMMMMPPPK.....",
    "......KEEEEEEEK....................KKEPPPPPDDDDDDDDMMMMMMPPK....",
    ".....KRWWWRREEEKKK.........KKKKKKKKCRPWWPDDDDDDDDDDDDSBMMMPPK...",
    "....KRWWWRRRREEMCCKKKKKKKKKCCCCCCCWRPWWWDDDDDDDDDDDDDDSBMMMPPK..",
    "...KRWWWPRRRRREEWWCCCCCCCCWWWWWWWWRWWWWDDDDDDDDDDDDDDDDSBMMMPK..",
    "..KRRPPPPRRRRREEMWWWWWBAAWWAWWWWMEPWWWDDDDDDDDDDDDDDDDDDSBMMMPK.",
    ".KERPPPPRRRRRREEMWWWWBAWWWWWWWWWEPWWWWDDDDDDDDDDDDDDDDDDSSBMMPK.",
    ".KRRPPPPRRRRRREEMWWWBAWWWWWWCWWERWWWDDDDDDDDDDDDDDDDDDDDDSBBMMK.",
    ".KRPPPPPRRRRRREEMMWBAAWWWWWWCWERPWWDDDDDDDDDDDDDDDDDDDDDDSSBMMPK",
    "KRRPPPPRRRRRRREEMMWBAWWWWWWWCMERPPDDDDDDDDDDDDDDDDDDDDDDDSSBMMPK",
    "KRRPPPPRRRRRRREEMWBACWWWWWWWCERPPPDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    "KRPPPPRRRRRRRREEMWAACWWWWWWWEERPPDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    "KRPPPPRRRRRRREEMMBACCWWWWWWMERPPPDDDDDDDDDDDDDDDDDDDDDDDDDSBBMMK",
    "KRPPPRRRRRRRREEMMBACCWWWWWWEERPPDDDDDDDDDDDDDDDDDDDDDDDDDDSSBMMK",
    "KRRRRRRRRRRREEEMBACCCWWWWWMERPPPDDDDDDDDDDDDDDDDDDDDDDDDDDSSBMMK",
    "KRRRRRRRRRRREEMMBACCCCWWCCMERPPPDDDDDDDDDDDDDDDDDDDDDDDDDSSSBMMK",
    "KRRRRRRRRRREEMMCBACCCCCCCCEERPPMDDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    ".KRRRRRRRREEMMMBAACCCCCCCMERRPPMDDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    ".KERRRRRREEMMMCBACCCCCCCCMERPPPDDDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    "..KEEEEEEEMMMACBACCCCCCCCMERPPPDDDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK",
    "...KMMEMMMMBBBABACCCCCCCMEERPPMDDDDDDDDDDDDDDDDDDDDDDDDDSSSBBMMK",
    "....KKKKKKKKKBBBACCCCCCCMEERPPMMDDDDDDDDDDDDDDDDDDDDDDDDSSBBMMK.",
    "...........KDKBBAACCCCCCMEERPPMMDDDDDDDDDDDDDDDDDDDDDDDSSSBBMMK.",
    "...........KDDKBAACCCCCCMERRPPMSDDDDDDDDDDDDDDDDDDDDDDDSSSBBMMK.",
    "...........KBBDKBAACCCCCMERRPPMSDDDDDDDDDDDDDDDDDDDDDDSSSBBMMMK.",
    "...........KBBBKBAAAAAAAMERRPPMSDDDDDDDDDDDDDDDDDDDDDSSSSBBMMK..",
    "...........KBBBBKKKBBBBAMEERPPMMSDDDDDDDDDDDDDDDDDDDDSSSBBBMMK..",
    "..........KBBSBBBBBKBBBBMEERPPMMSDDDDDDDDDDDDDDDDDDDSSSSBBMMK...",
    "..........KBBSBBBBBKKBBBMEERPPMMSSDDDDDDDDDDDDDDDDDSSSSBBBMMK...",
    "..........KBBSBBBBBKBKKBMEERRPMMSSSDDDDDDDDDDDDDDSSSSSBBBMMK....",
    "..........KBSBBBBBBKDDDKMEERRPMMSSSSDDDDDDDDDDDDSSSSSSBBMMMK....",
    "..........KBSBBBBBKBDDDKMMERRPPMMSSSSSDDDDDDDDSSSSSSSBBBMMK.....",
    ".........KBBSBBBBBKBDDDDKMEERRPMMSSSSSSSSSSSSSSSSSSSBBPMMK......",
    ".........KBBSBBBBBKBDDDDKMEERRPMMBSSSSSSSSSSSSSSSSSBBPMMK.......",
    ".........KBSBBBBBBKDDDDDKMMEERRPMMBSSSSSSSSSSSSSSSBBBPMMK.......",
    ".........KBSBBBBBKBDDDDDKKMEERRRMMMBSSSSSSSSSSSSBBBBPMMK........",
    ".........KBSBBBBBKBDDDDDKKMMEERRRMMMBSSSSSSSSSBBBBBPMMK.........",
    ".........KBSBBBBBKBDDDDK..KMMEERRRMMMBBBSSSBBBBBBPPMMK..........",
    "........KBSBBBBBBKDDDDDK..KMMMEERRRMMMBBBBBBBBBPPMMKK...........",
    "........KBSBBBBBKBDDDDDK...KMMMEERRRMMMMMMMMMMPMMEK.............",
    "........KBSBBBBBKBDDDDDK....KMMMEEERRRMMMMMMMMMEMK..............",
    ".......KDBSBBBBBKBDDDDK......KMMMEEEEERRRRREEEMKK...............",
    ".......KDSBBBBBBKDDDDDK.......KKMMMMEEEEEEEMMMK.................",
    ".......KBSBBBBBKBDDDDDK.........KKMMMMMMMMMKKK..................",
    ".......KBSBBBBBKBDDDDDK...........KKKKKKKKK.....................",
    "......KDBBBBBBBKBDDDDK..........................................",
    "......KDDDBBBBBKDDDDDK..........................................",
    ".......KKDDDDDKBDDDDDK..........................................",
    ".........KKKDDKDDDDDK...........................................",
    "............KKKDDDKK............................................",
    "...............KKK.............................................."
  ] };
  const driver = { x: 27, y: 7, rows: [
    ".....KKKKK.............",
    "....KEEEEEKK...........",
    "...KRRRRREEEKK.........",
    "..KRRRRRRRREEEKKKK.....",
    ".KRRRRRRRRRRREERRRKK...",
    ".KRRRRRRRRRRRRRRRRRMK..",
    "KMRRRRRRRRRRRWWRRRRRK..",
    "KMRRRRRRRRRMPWWPPRRRMK.",
    "KMRRRRRRRRRRPPPPPRRRRK.",
    ".KMRRRRRRRMRPPPPPRRRRK.",
    ".KMMRRRRRRRRPPPPPRRRRMK",
    "..KMMRRRRRRRPPPPPRRRMMK",
    "...KMMERRRRRRRPRRRRRMMK",
    "....KMMMERMRRRRRRRRMMK.",
    ".....KKMMMMRRRRRRRRMMK.",
    ".......KKMMMRRRRRRMMK..",
    ".........KKMMRRRMMMK...",
    "..........KMMMMMMMK....",
    "...........KKMMMKK.....",
    ".............KKK......."
  ] };
  const trigger = { x: 17, y: 26, rows: [
    "...K......",
    "..KEKK....",
    "..KEEEKK..",
    ".KEERREEK.",
    ".KERRRRREK",
    ".KERRRREEK",
    ".KRRRRREK.",
    "KEEERREEK.",
    "KEEEEEEEK.",
    ".KKEEEEK..",
    "...KKEEK..",
    ".....KK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    const t = frame % 36;
    const press=pulse(t,4,7,22,26);
    paint(horn);
    paint(trigger,-Math.round(2*press));
    const buzz=t>=7&&t<=22?[1,0,-1,0][t%4]:0;
    paint(driver,buzz);
    return canvas;
  };
})();
return megaphone_iso;
}
]);
