window.pixelBatch("601-iso",[
function(){
const pitcher_iso = (() => {
  // マウンドの投手　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    t: "#ffdab3", h: "#512531", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const groundleg = { x: 7, y: 34, rows: [
    ".......KKKKK.......",
    "......KCCCSSK......",
    ".....KCWWWCSSK.....",
    "....KCWWWWWCSSK....",
    "...KACWWWWWCASBK...",
    "...KACWWWWWCASBK...",
    "...KCWWWWWWCASBK...",
    "..KACWWWWWWCASBK...",
    "..KACWWWWWCAASBK...",
    "..KACWWWWWCASSBK...",
    "..KACWWWWWCASBBK...",
    "..KACWWWWWCASBK....",
    "..KCWWWWWWCASBK....",
    ".KACWWWWWWCASBK....",
    ".KACWWWWWCAASBK....",
    ".KACWWWWWCASSBK....",
    ".KAMMRRRRRRMBBK....",
    ".KAMMRRRRRRMBK.....",
    ".KBMMRRRRRRMBK.....",
    ".KBMMRSSSSSBBKKK...",
    "..KSSSSSSWWWBBBDK..",
    ".KSSSSSSSSSSWWWDDK.",
    "KBSSSSSSSSSBBBBDDqK",
    "KBBSSSSSSBBBBBDDDqK",
    "KBBBBBBBBBBBBDDDqqK",
    ".KDBBBBBBDDDDDqqqK.",
    "..KDDDDDDDDDqqqqK..",
    "...KKKqqqqqqqKKK...",
    "......KKKKKKK......"
  ] };
  const stride = { x: 20, y: 35, rows: [
    "....KKKKK...............",
    "...KSSSSSK..............",
    "..KCWWWCSSK.............",
    ".KAWWWWWCSSK............",
    ".KAWWWWWWCSSK...........",
    "KBAWWWWWWWCSSK..........",
    "KBACWWWWWWWCSSK.........",
    "KBARCWWWWWWWCSSK........",
    ".KBARCWWWWWWWASSK.......",
    ".KBBARCWWWWWWASSK.......",
    "..KBBRACWWWWWASSBK......",
    "...KBBRAWWWWWASSBK......",
    "....KBBRWWWWWASSBK......",
    ".....KBRWWWWWASSBK......",
    ".....KBMMRRRRRRMBK......",
    ".....KBMMRRRRRRMBK......",
    ".....KBMMRRRSSSBBKKKK...",
    "......KMSSSSSSWWWBBBDK..",
    "......KSSSSSSSSSSWWWDDK.",
    ".....KBSSSSSSSSSBBBBDDqK",
    ".....KBBSSSSSSBBBBBDDDqK",
    ".....KBBBBBBBBBBBDDDDqqK",
    "......KDBBBBBBDDDDDqqqK.",
    ".......KqDDDDDDDqqqqqK..",
    "........KKKKqqqqqKKKK...",
    "............KKKKK......."
  ] };
  const player = { x: -1, y: -1, rows: [
    ".............KKKKKKKKKKKKK....................",
    "..........KKKKKKKKKKKKKKKKKKK.................",
    "........KKKKKCCWWPPPPECCCAKKKKK...............",
    ".......KKKCWWWWWWPPPEECCCCCAAKKK..............",
    "......KKCWWWWWWWWEEEMMCCCCCCAAAKK.............",
    ".....KKWWWWWWWWWAAWWWWWCCCCCCAAAKK............",
    "....KKWWWWWWWWAAWWWWWWWCCCCCCAAAAKK...........",
    "...KKCWWWWWWWAWWWWWWWWWCCCCRCAAAASKK..........",
    "..KKCWWWWWWWAWWWWWWWWWCCCCRCRCAAASSKKKKKKK....",
    ".KKCCWWWWWWWAWWWWWWWWCCCCRCCCRCAASSSKKKKKKKK..",
    ".KKCCWWWWWWAWWWWWWWWCCCCCRRRRRRRRRRRRRRRRRKKK.",
    "KKACCCWWWWAWWWWWWWWCCRRRRPPPPPPPPPPPPPRRRRRRKK",
    "KKCCCCCWWWAWWWWWWCRRRPPPPRRRRRRRRRRRRRRRRRRRKK",
    "KKACCCCCCCACCCCCRRRRRRRRRRRRRRRRRRRRRRRRRRRMKK",
    "KKACCCCCCCACCCCRRRRRRRRRRRRRRRRRRRRRRRRRRMMMKK",
    "KKAACCCCCACCCCCRRRRRRRRRRRRRRRRRRRRRRRMMMMKKK.",
    ".KKAACCCCACCCCCMMRRRRRRRRRRRRRRRRRMMMMMMMKKK..",
    ".KKAAAACCACCCCKKMMMMMMMMMMMMMMMMMMMMMMKKKK....",
    "..KKAAAAKKKKKKjjKKMMMMMMMMMMMMMMMMKKKKKKK.....",
    "...KKKKKOOOjjjjjjjKKKKKKKKKKKKKKKKKssHK.......",
    "...KJJJJtttjjjjjFFjjjFFFttttttttKKWKssK.......",
    "...KJJJttttjjjjFFFFFFKKKttttttttKKKKsHK.......",
    "....KJttttttjjjtttttKKWWKtttttttKHHKsHK.......",
    "....KJttttttjjHtttttKKWWKttttttttKKssHK.......",
    "....KHtttttssjHtttttKKKKKttttttttsssHHK.......",
    ".....KstttsssHHtttttKHHHKtttttttsssHHHK.......",
    ".....KsssssssHHttttttKKKttttttsssssHHK........",
    "......KssssHHHttPPPPPPtttttttssssHHHHK........",
    ".......KHHHHHtttPPPPPPtttttHHHHsHHHHK.........",
    "........KHHHHHssttttttttsssssssHHHHK..........",
    ".........KjjHHHssssssssssssssHHHHHK...........",
    "..........KBjjjjHsssssssssHHHHHHHK............",
    "..........KBBAjjjjHHHHHHHHHHHHHWBK............",
    ".........KBBAAAAAAAjjHHHHHHHWWWWBK............",
    ".........KBBAAAAAAAWWWWWMWWWWWWWWBK...........",
    ".........KBBAAAAAAAWWWWWMWWWWWWWWBK...........",
    ".........KBBAAAAAAAAWWWWWMWWWWWWWABK..........",
    ".........KBAAAAAAAAAWWWWWMWWWWWWWABK..........",
    ".........KBAAAAAAAAAWWWWWMWWWWWWWWABK.........",
    "........KBBAAAAAAAAAWWWWWMWWWWWWWWABK.........",
    "........KBAAAAAAAAAAWWWWWWMWWWWqqqqBBK........",
    "........KBqqqqAAAAAAAAWWWWMWqqqqqqqKK.........",
    "........KBqqqqqqqqAAAAAAWWqqqqqqqqqK..........",
    ".........KqqqqqqqqqqqqAGGGGqqqqqqKK...........",
    "..........KKqqqqqqqqqqqGGGGqqqKKK.............",
    "............KKKKqqqqqqqGGGGqKK................",
    "................KKKKqqqqqKKK..................",
    "....................KKKKK....................."
  ] };
  const mitt = { x: 23, y: 22, rows: [
    "................KKKKKKK........",
    "...........KKKKKJOOOJJJKK......",
    "..........KJJJOOOOOOJJJJHK.....",
    ".........KJJTJJJOOOOOJHOJJK....",
    ".........KJJTTJJJJOOOJOOOJHK...",
    "........KJJTJJTJJJOOOJOOOJHHK..",
    "....KKKKKJJTJJTJJIOOOJIOOJOJJK.",
    "...KWWWWWWJJJJJTJJIOIIOIOOOOJHK",
    "..KWWWWWWWJJJJJJTJJIHOOOIOOOJHK",
    ".KWWWWWWWWJJJJJJJJHHJHOOHHOOJHK",
    "KBWWWWWWWWJJJJJJJHJJJOHHJOOOJHK",
    "KAWWWWWWWWWJJJJJJJJJHHOJOOOJJHK",
    "KBAWWWWWWWWJJJJJJJJHHHHHOOOJHHK",
    "KBAAWWWWWWWHHJJJJJJHHHHHOOOJHK.",
    "KBBAAAAAAAAAHHHJJJHHHHHhHOJJHK.",
    ".KBBSAAAAASSSHHHHHHHHhhhHHHHHK.",
    "..KBBBBBBBBBBBhhhhhhhhhhhHHHK..",
    "...KBBBBBBBBBKKKhhhhhhhKKKKK...",
    "....KKKKKKKKK...KKKKKKK........"
  ] };
  const hand = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KFFFttK...",
    "..KFFFFFttK..",
    ".KFFFFFFttsK.",
    "KFFFFFFFttssK",
    "KFFFFFFtttssK",
    "KtFFFFttttsHK",
    "KttttttttssHK",
    "KstttttsssHHK",
    ".KsssssssHHK.",
    "..KssssHHHK..",
    "...KHHHHHK...",
    "....KKKKK...."
  ] };
  const ball = { x: -5, y: -5, rows: [
    "...KKKKK...",
    "..KWWRWWK..",
    ".KWWWWRRCK.",
    "KWWWWWRRCAK",
    "KEWWWWWWRRK",
    "KWEEWWWCCAK",
    "KWREWWCCABK",
    "KCCCECCAABK",
    ".KACEAABBK.",
    "..KBBBBBK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 54;
    const windup=pulse(t,4,13,17,24),pitch=pulse(t,17,24,32,47);
    const dx=Math.round(5*pitch-2*windup),dy=Math.round(2*pitch-windup);
    paint(groundleg);
    turn(stride,26,41,-.79*windup*180/Math.PI,Math.round(7*pitch),-Math.round(8*windup),true);
    paint(player,dx,dy);
    paint(mitt,dx-Math.round(12*pitch+7*windup),dy+2+Math.round(4*pitch-2*windup));
    const cock=pulse(t,3,13,19,23),cast=pulse(t,18,23,26,44);
    const x=Math.round(7-5*cock+34*cast),y=Math.round(39-14*cock-9*cast+3*pitch);
    stroke(14+dx,33+dy,x,y,8,"K");
    stroke(14+dx,33+dy,x,y,6,"E");
    stroke(14+dx,32+dy,x,y-1,3,"R");
    disc("S",14+dx,33+dy,5);
    disc("W",15+dx,32+dy,4);
    paint(hand,x,y);
    if(t<23||t>=47)paint(ball,x+1,y-4);
    else if(t<27)paint(ball,44+3*(t-23),25-(t-23));
    return canvas;
  };
})();
return pitcher_iso;
},
function(){
const puffcastle_iso = (() => {
  // 雲上のくじら城　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    p: "#ff90b5", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const tail = { x: -3, y: 15, rows: [
    "....................KKKK.........",
    "...................KCCCAK........",
    ".................KKCCCCCAK.......",
    "................KCCCCCCCAAK......",
    "...KKKK........KCCCCCCCCAAK......",
    "..KWWWWKKK.....KCCCCCCCCAAK......",
    "..KWWWWWWWKK..KCCCCCCCCCAAK......",
    ".KWWWWWWWWWAKKCCCCCCCCCCAAK......",
    "KAAWWWWWWWWWWSCCCCCCCCCAAAK......",
    "KAAWWWWWWWWWWCCCCCCCCCCAAK.......",
    "KAAAWWWWWWWWWCCCCCCCCCAAAK.......",
    ".KAAAWWWWWWWWCCCCCCCCAAAAK.......",
    ".KAAAAWWWWWWWCCCCCCCCAAAK........",
    "..KAAAAAWWWWWCCCCCCCAAAK.........",
    "...KAAAAAWWWWCCCCCAAAAK..........",
    "....KAAAAAAAWACCCAAAAK...........",
    ".....KAAAAAAAAAAAAAABK...........",
    "......KAAAAAAAAAAAASSKK..........",
    ".......KKAAAAAAAWWWCSSSKK........",
    ".........KBACWWWWWWWWCSSSKK......",
    ".........KBAAWWWWWWWWWWCSSSKK....",
    "..........KBACWWWWWWWWWWWCSSSK...",
    "..........KBAACWWWWWWWWWWWWCSSK..",
    "...........KBAAACWWWWWWWWWWWASSK.",
    "...........KBBAAAACWWWWWWWWWASSK.",
    "............KBBSAAAACWWWWWWWASSBK",
    ".............KBBBSAAAACWWWWCASSBK",
    "..............KKBBBSAAAAAAAAASSBK",
    "................KKBBBSAAAAAASSBK.",
    "..................KKBBBSSSSSSBBK.",
    "....................KKBBBBBBBBK..",
    "......................KKBBBBKK...",
    "........................KKKK....."
  ] };
  const city = { x: 8, y: -1, rows: [
    ".................KKK...................",
    ".............KKKKGGHK..................",
    "..........KKKGGGGGGHK..................",
    ".........KGGGGGGYYYHK..................",
    "..........KKGGGGGGGHK..................",
    "............KKKKGGGHK..................",
    "................KKKHKK.................",
    "................KKaHaKK................",
    "................KKcdaaKK.....K.........",
    "...............KKadbbaKK....KKK........",
    ".........K....KKacdbbbaKK..KKaKK.......",
    "........KKK..KKacdcbbbaaKKKKadaKK......",
    ".......KKaKK.KKccdcbbbbaaKKKcdaKK......",
    "......KKadaKKKacdccbbbbbaKKadbbaKK.....",
    "......KKcdaKKaccdcccbbbbbaKcdbbaKK.....",
    ".....KKadbbKaccdccccbbbbbbaKcbbbaKK....",
    ".....KKcdbbKccccccccbbbbbbaaKbbbaaKK...",
    "....KKadcbKaccccccccbbbbbbbaKbbbbaKK...",
    "....KKcdcKacccccccccbbbbbbbbaKbbbbaKK..",
    "...KKadccbKAaaaaccccbbbbaaaBKcbbbbaKK..",
    "..KKacdcccKAWWaaaaaaaaaaaWSBKcbbbbbaKK.",
    "..KKadccccKAWWWWWWaaaaaWASSBKcbbbbbaKK.",
    ".KKaccccccKAWWWWWWWWHWAAASSBKcbbbbbbaKK",
    ".KKaccccccKAWWWWWWQQHWAAASSBKcbbbaaaKK.",
    "KKacccccccKAWWWWWGGGHGGGASSBKaaaaaWBKK.",
    ".KKaaaacccKAWWWWWGGGHGGGASSBKaaaWSSBKK.",
    ".KKAWaaaaaKAWWWWWGGGHGGGASSBKWWAASSBKK.",
    ".KKAWWWWaaKAWWWWWWQQHWAAASSBKQQAASSBKK.",
    ".KKAWWWWWWKAWWWWWWWWHWAAASSBKQQAASSBKK.",
    ".KKAWWWWQQKAWWWWWWWWWWAAASSBKQQAASSBKK.",
    ".KKAWWWWQQKAWWWWWWWWWWAAASSBKQQAASSBKK.",
    ".KKAWWWWQQKAWWWWWWWWWWAAASSBKQQAASSBKK.",
    ".KKAWWWWQQKSWWWWWWWWWWAAASSBKWWAASSBKK.",
    ".KKAWWWWQQKSSWWWWWWWWWAAASBBKWWAASSBKK.",
    ".KKAWWWWWWWKSAAWWWWWWWAASBBKWWWAASSBKK.",
    ".KKAWWWWWWWAKAAAAAAAAASSSBKWWWWAASSBKK.",
    ".KKAWWWWWWWAAKKAAAAAAASSKKWWWWWAASSBKK.",
    ".KKAWWWWWWWAASSKKKKKKKKKWWWWWWWAASSBKK.",
    ".KKAWWWWWWWAASSBKKKKKKKSAAWWWWWAABBBKK.",
    ".KKSWWWWWWWAASSBKK....KKAAAAAAASSBBKK..",
    ".KKSAAWWWWWAABBBKK.....KKKAAAAASSKKK...",
    "..KKAAAAAAASSBBKK.......KKKKKKKKKKK....",
    "...KKKAAAAASSKKK..........KKKKKKK......",
    "....KKKKKKKKKKK........................",
    "......KKKKKKK.........................."
  ] };
  const whale = { x: 10, y: 25, rows: [
    ".................KKKKKKKKKKKKKKKKK.................",
    "...............KKWWWWWWWWWCCCCCCCCKKKK.............",
    ".............KKWWWWWWWWWWWWCCCCCCCCCAAKK...........",
    "........KKKKKCWWWWWWWWWWWWWWWWWWWWWWCAAAKK.........",
    ".....KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAK........",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAKK......",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK....",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK...",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK..",
    "KWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK.",
    "KWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KWWWWWWWWWWWWWCCCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KWWWWWWWWWWWWWWACCCCCCACWWWWWWWWWWWWWWWWWWWWWWCCCAK",
    "KCWWWWWWWWWWWWWCCAAAAAAACCCCCCCWWWKKKWWWWWWWWCCCAAK",
    ".KCWWWWWWWWWWCCCCCAAAWWWCACCCCCCWKKWWKWWWWWCCCCAAAK",
    "..KCCCCCCCCCCCCCAAAAWCCCCCCAAAAACKKWWKWWWCCCCCAAABK",
    "..KCCCCCCCCCCCAAAAACCCCCCCCCCCCCCKKKKKCCCCCCAAAABBK",
    "..KACAAACAAAAAAAAACCCCCCCCCCCCCCCKZZZKCCCAAAAAABBBK",
    "..KACCCCAAAAAAACCCCCCCCCCCCCCCCCAAKKKAAAAAAAASSBBBK",
    "..KAACCCCCCCCCCCCCCCCCCCCCCCppppppWWWWWWWDSSSSBDBBK",
    "...KAAACCCCCCCCCCCCCCCCCWWWWppppppWWWWWWWWDDWDDBBK.",
    "...KAAAAACCCCCCCCCCCCCWWWWWWWWWWWWWWWWWWAWWWDWBBBK.",
    "....KAAAAAAACCCCCCCCWWWWWWWWAWWWWWAWWWWWAWWWWWWBK..",
    "....KSAAAAAAAAAAAAAWWWWWWWWWAWWWWWAWWWWWWAWWWWWBK..",
    ".....KSAAAAAAAAAAAAWWWWWWWWWAWWWWWWAWWWWWAWWWWBK...",
    "......KSSAAAAAAAAAWWWWWWWWWWWAWWWWWAWWWWWWAWWWK....",
    ".......KSSSSAAAAAAWWWWWWWWWWWAWWWWWAWWWWWWAWWK.....",
    "........KKSSSSSSSSSWWWWWWWWWWAWWWWWWAWWWWWWKK......",
    "..........KBSSSSSSSSWWWWWWWWWAWWWWWWAWWWWBK........",
    "...........KKBBSSSSSSSSWWWWWWWWWWWWWWBBBKK.........",
    ".............KKBBBBBBBBBBBBBBBBBBBBBBBKK...........",
    "...............KKKKBBBBBBBBBBBBBBBKKKK.............",
    "...................KKKKKKKKKKKKKKK................."
  ] };
  const fin = { x: 14, y: 41, rows: [
    "............KKKKKK.",
    "......KKKKKKBCCCCBK",
    ".....KBBCCCCCWWWBBK",
    "....KBBCCWWWWCCCBK.",
    "...KBCCWWCCCCCCBBK.",
    "..KBCWWCCCCCCCCBBK.",
    ".KBCCCCCCCCCCCBBBK.",
    "KBBCCCCCCCCCCCBBK..",
    "KBBCCCCCCCCCCBBBK..",
    "KBBCCCCCCCCBBBBK...",
    "KBBCCCCCBBBBBKK....",
    "KBBCCBBBBBBKK......",
    "KBBBBBBBBKK........",
    "KBBBBBBKK..........",
    ".KKKKKK............"
  ] };
  const jet = { x: 37, y: 11, rows: [
    ".....XXZZ.........ZZZZ....",
    "...XXXXXZZ.....ZZZXXZZZ...",
    "..XXXXXXXZZ...ZXXXZZXZZZ..",
    ".XXXXZZXXXZZ.QXZZZZZZXZZZ.",
    ".XXXZQQQXXXZZZXZZQQQQZXZZQ",
    "XXXZZQQQQXXXQXZZZQQQQQZZZQ",
    "QXZZQQ..QQXXZXZZQQ...QQQQQ",
    "QQQQQ....QXQXZZZQ.....QQQ.",
    ".QQQ......XZXZZQQ.........",
    "..........QnZZZQ..........",
    "..........QnZZQQ..........",
    "..........QnQQQ...........",
    "..........XnQQQ...........",
    "..........XnXZQ...........",
    "..........XnXZQ...........",
    "..........XnXZQ...........",
    "..........XnXZQ...........",
    "..........XXXZQ...........",
    "..........QXZZQ...........",
    "..........QQQQQ...........",
    "...........QQQ............"
  ] };
  const crown = { x: 39, y: 0, rows: [
    "..........K..........",
    ".........KHK.........",
    "........KHGHK......K.",
    ".K......KHGGK.....KHK",
    "KHK....KHGGGHK..KKHHK",
    "KHGKK..KHGGGGHKKHHGHK",
    ".KGGHKKHGGGGGGKHHGGK.",
    ".KHGGGKHGPPEGGHGGGGK.",
    ".KHGGGGGPPPPMGGGGGHK.",
    "..KGGGGGPPPEMGGGGGHK.",
    "..KHGGGGMEEMMGGGGGHK.",
    "...KGGGGGMMMYYYYGGHK.",
    "...KGYYYYYYGGGGGGHK..",
    "...KHGGGGGGGGGGGGHK..",
    "....KGGGGGGHHHHHHHK..",
    "....KHHHHHHHKKKKKK...",
    ".....KKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const phase=t*Math.PI/30;
    const bob=Math.round(1.4*Math.sin(phase));
    const spout=pulse(t,6,18,36,50),lift=Math.round(11*spout);
    turn(tail,17,39,.32*Math.sin(phase*2)*180/Math.PI,4,bob,true);
    paint(city,0,bob);
    paint(whale,0,bob);
    turn(fin,28,43,-.22*Math.sin(phase*2+.5)*180/Math.PI,0,bob,true);
    if(spout>0)stretch(jet,49,29,1,spout,-1,bob);
    paint(crown,-1,bob+12-lift-Math.round(3*pulse(t,17,20,22,27)));
    if(t>18&&t<39){
      const y=16+Math.round((t-19)*.56)+bob;
      disc("c",57,y,2);
      disc("n",57,y-1,1);
      if(t<26)star(47,5+bob,2,"W");
    }
    return canvas;
  };
})();
return puffcastle_iso;
},
function(){
const alligator_iso = (() => {
  // 大あくびのワニ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    Y: "#fff28a", p: "#ff90b5", i: "#ffb198", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", F: "#fff2ce"
  };
  const gator = { x: -1, y: 9, rows: [
    ".........................K.....................",
    "........................KVK....................",
    "........................KVVK....K..............",
    ".................K.....KVVVK...KVK.............",
    "................KVK....KVNVVK..KVVK............",
    "................KVVK..KVVNNVVKKVVVK............",
    ".K.............KVVVK..KVNVNVVVKVNVVK...........",
    "KVKK...........KVNVVK.KVNVVNVVVVNNVVK..........",
    "KVUVKK........KVVNNVVKVNVVVVVVVNVNVVVK.........",
    ".KUUUVK...K...KVNVNVVVVVVVVVVVVNVVNVVK.........",
    ".KVUUUVKKKVK..KVNVVNVVVVVVVVVVNVVVVVVVK........",
    ".KVLUUUVVKVVKKVNVVVVVVVVVVVLLVVVVVVVVUNK.......",
    ".KVULLUUUVVVKKVVVVVVVVLLLLLLVVVVVVVVUUUNK......",
    "..KULLLLUVNVVVVVVVVVVLLLLLLLVVVVVVUUUUUUNK.....",
    "..KVULLLVVNNVVVVVVVLLLLLLLLLLLUUUUUUUUUUNK.....",
    "..KVULLLVNVNVVVLLLLLLLLLLLLLLLUUUUUUUUUUNNK....",
    "...KUULLVNVVNVVLLLLLLLLLLLLLLUUUUUUUUUUUNNK....",
    "...KUULVNVVVVVVVLLLLLLLLLLLLUUUUUUUUUUUUNNVK...",
    "...KVUUVVVVVVVVLLLLLLLLLLLLUUUUUUUUUUUUNNNVK...",
    "....KUVVVVVVVVKKKLLLLLLLLUUUUUUUUUUUUUUNNNVK...",
    "....KUVVVVVVKKLLUKKUUUUUUUUUUUUUUUUUUUNNNNVK...",
    "....KVUUUUUKLLLLLUUKUUUUUUUUUUUUUUUUUUNNNVVK...",
    "....KVVUUUKLLLLLLUUNKUUUUUUUYYYYYYYUUNNNNVVK...",
    ".....KVVUKULLLLLLUUNVKUUUYYYYYYYYKKKYYNNVVVK...",
    ".....KVVVKLLLLLLLUUNNKUYYYYYYYYKKLLUKKYYVVK....",
    "......KVVKLLLLLLUUUUUUKKKYYYYYKLLLLLUUKYYVK....",
    ".......KKKULLLUUUUUUUUUUUKYYYKLLLLLLUUNKYYK....",
    "........KKUUUUUUUUUUUUUUUUKYKULLLLLLUUNVKYK....",
    "........KKUUUUUUUUUUUUUUUUKYKLLLLLLLUUNNKYKK...",
    "........KKNUUUUUUUUUUUUFFUKYKLLLLLLUUUUUUKKKK..",
    ".........KKUUUUUUUUFFUUFFKYYKULLLUUUUUUUUUUUKK.",
    ".........KKUUUUUUUUFFUUFFKYYKUUUUUUUUUUUUUUUUKK",
    "..........KKUUUUUUUFFUUKKVVVKUUUUUUUUUUUUUUUUKK",
    "...........KKKKUUUUUKKKKKKKKKNUUUUUUUUUUUUFFUKK",
    "............KKKKKKKKKKK.....KKUUUUUUUUFFUUFFKK.",
    "...............KKKKK........KKUUUUUUUUFFUUFFKK.",
    ".............................KKUUUUUUUFFUUKKK..",
    "..............................KKKKUUUUUKKKKK...",
    "...............................KKKKKKKKKKK.....",
    "..................................KKKKK........"
  ] };
  const lower = { x: 28, y: 24, rows: [
    "......KKKKKKK....................",
    "..KKKKMMMMMMMKKKKKK..............",
    ".KMMMMMMMMMMMMMMMMMKKK...........",
    "KMMMMMMMMMppppppMMMMMMKKK........",
    "KMMMMMMpMppppppppppppMMMMKKK.....",
    "KMMMMMMMFMpiiippppppppppMMMMK....",
    ".KMMMMMMWFMpppiiiipMppppppMFMK...",
    "KNYMMMMMFWMpppppppMFMiiiipMWFMK..",
    "KNYYMMMFFWFMppppppMWFMppppMFWMMK.",
    ".KNYYYMFFFWMMpppppMFWMpppMFFWFMMK",
    ".KNNYYMFFFWFMMMMpMFFWFMppMFFFWMMK",
    "..KNNYYMMMMMMMMMMMFFFWMppMFFFWFMK",
    "...KKNNYYYYYYYMMMMFFFWFMMMMMMMMNK",
    ".....KNNNNYYYYYYYYMMMMMMMMMYYYYNK",
    "......KKKNNNNYYYYYYYYYYYYYYYYYYK.",
    ".........KKNNNNNNNYYYYYYYYYYYNNK.",
    "...........KKKKNNNNNNNNNNNNNNKK..",
    "...............KKKKKKKKKKKKKK...."
  ] };
  const upper = { x: 22, y: 8, rows: [
    ".........KKKKK...........................",
    "......KKKUUUUUKKK..KKKKK.................",
    ".....KULLLLLUUUUUKKULUUUKK...............",
    "....KLLLLLLLLUUUUULLLLLUUUK..............",
    "...KLLLLLLLLLUUUUUULLLLLUUUK.............",
    "..KULLLLLLLLLLUUUUUNLLLLUUUNK............",
    "..KLLLLLLLLLLLUUUUUULLLLUUUNK............",
    ".KULLLLLLLLLLUUUUUUUNLLLUUUNNK...........",
    ".KLLLLLLLLLLLUUUUUUUNLLLUUUNNK...........",
    "KULLLLLLLLLLLUUUUUUUNVLUUUUNNVK..........",
    "KUULLLLLLLLLUUUUUUUUNNLUUUUNNVK..........",
    "KUULLLLLLLLUUUUUUUUUNNUUUUUNNVK..........",
    "KUUULLUUUUUUUUUUUUUUUVUUUUNNNVKKKKKKKK...",
    "KUUUUUUUUUUUULLLLLLLUUUUUUNNNVKLLLLLUUK..",
    "KUUUUUUUUULLLLLLLLLLLLLLLLUUUVLLLLLLUUNK.",
    "KUUNPPPPPPPLLLLLLLLLLLLLLLLLLLLLLLLLUUUNK",
    "KUUNPPPPPPPLLLLLLLLLLLLLLLLLLLLLLLVVVUNNK",
    "KUUNNUUUUUUUULLLLLLLLLLLLLLLLNNNLVVVVVNNK",
    ".KUUNNUUUUUUUUULLLLLLLLLLLLLLNNNUUVVVNNVK",
    ".KNUUNNUUUUUUUUUULLLLLLLLLLLLNNNUUUNNNVVK",
    "..KNUUNNNUUUUUUUUUUUULLLLLLLLLNNNNNNVVVK.",
    "..KNNNUNNNNUUUUUUUUUUUUUUUULLLLVVVVVVVUNK",
    "...KNNNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUUUUNK",
    "....KVNNNNNNNNNNNUUUUUUUUUUUUUUUUUUUUUUNK",
    ".....KVVVVVVVVVVVVVVVNUUUUUUUUUUUUUUUNNK.",
    "......KKKVVVVVVWWWWWWVNNNNNVVVVVVVVVVVK..",
    ".........KKKKKKVWWWWWVVVVVVWWWWWWVNKKK...",
    "..............KVWWWWVKKKKKKVWWWWWVK......",
    "...............KVWWWVK....KVWWWWVK.......",
    "...............KVWWWVK.....KVWWWVK.......",
    "................KVWVK......KVWWWVK.......",
    "................KVWVK.......KVWVK........",
    ".................KVK........KVWVK........",
    "..................K..........KVK.........",
    "..............................K.........."
  ] };
  const eyes = { x: 31, y: 14, rows: [
    ".............KK.",
    ".KKK........KKWK",
    "KKWWK.......KKKK",
    "KKWWK.......KNNK",
    "KKKKK........KK.",
    "KNNNK...........",
    ".KKK............"
  ] };
  const lids = { x: 30, y: 17, rows: [
    ".............V....V",
    "V......V......V.VV.",
    ".V....V........V...",
    "..VVVV............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const open=pulse(t,11,24,38,54);
    const hinge=-.67*open*180/Math.PI;
    paint(gator);
    turn(lower,31,29,.13*open*180/Math.PI,0,0,true);
    turn(upper,30,27,hinge,0,0,true);
    turn(t<6||t>54?lids:eyes,30,27,hinge);
    return canvas;
  };
})();
return alligator_iso;
},
function(){
const tonfa_iso = (() => {
  // 雷光のトンファー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const weapon = { x: 2, y: 1, rows: [
    "......................................K..............",
    ".....................................KqK.............",
    "....................................KqcqK............",
    "...................................KqdccqKK..........",
    "..................................KqddnccqqK.........",
    ".................................KqcdndnccbqK........",
    "................................KqcdndddnnccqK.......",
    "...............................KqcdnddddddnccqK......",
    "..............................KqcccdddddddddccqKK....",
    "..............................KqaGcccddddddddccqqK...",
    "..............................KqaaGcccddddddccbbbqK..",
    "..............................KqabaGccccddcccbbbbbqK.",
    "..............................KqaabaGcccccccbbbbbbbqK",
    ".............................KBqaaabaGcccccbbbbbbbGqK",
    "............................KBAqaaaabaGGccbbbbbbbGaqK",
    "...........................KBABBqaaaabaaGbbbbbbbGaaqK",
    "..........................KBABBBBqaaaabbaGbbbbbGaaaqK",
    ".........................KBABBBBBBqaaaaabaGbbbGaaaaqK",
    "........................KBABBBBBBBBqqaaaabaGbGaaaaqK.",
    ".......................KBABBBBBBBBBBBqaaaabaGaaaaqK..",
    ".....................KKGYGGGBBBBBBBBqDqaaaabaaaaqK...",
    "....................KYYYYYYGGGBBBBBqDDDqaaaaaaaaqK...",
    "...................KYYYnnnddGGGBBBqDDDDDqaaaaaaqK....",
    "..................KYYnWWWnnddcGOBqDDDDDDKqqaaaqK.....",
    ".................KYYdnWWWndddcbOODDDDDDK.KKqaqK......",
    "................KBYYdnnnnnddccbOODDDDDK....KqK.......",
    "...............KBGYYddddddddcbbOOHDDDK......K........",
    "..............KBAGGYcdddddcccbQOOHDDK................",
    ".............KBABGGGbccccccbbQQOHHDK.................",
    "........K...KBABBBGGGbcccbbbQQOHHOKK.................",
    ".......KqK.KBABBBBOGGGGQQQQQOOHHHOOHK................",
    "......KqcqKBABBBBBBOOOOOOOOOOHHHYYHOOK...............",
    ".....KqdccqABBBBBBBBOOOOOOOHHHHYYHYYOOK..............",
    "....KqddnccqqBBBBBBBBHHHHHHHHHYYHYYYYOHK.............",
    "...KqcdndnccbqBBBBBBBBqHHHHHGGYHYYYYYHOOK............",
    "..KqcdndddnnccqBBBBBBqDDDDDHHGHYYYYYHYYOOK...........",
    ".KqcdnddddddnccqBBBBqDDDDDDqHHGGGYYHYYYYOHKK.........",
    "KqcccdddddddddccqBBqDDDDDDqKKHHGGGHYYYYYHYGGKK.......",
    "KqaGcccddddddddccqqDDDDDDqK..KHHHHGYYYYYYYYYGGKK.....",
    "KqaaGcccddddddccbbbqDDDDqK....KHHHGGYGYYYFFFYGGOK....",
    "KqabaGccccddcccbbbbbqDDqK......KKHHGGYYFFYYYGGGOK....",
    "KqaabaGcccccccbbbbbbbqqK.........KHHGYFYYYYYGGGOHK...",
    "KqaaabaGcccccbbbbbbbGqK...........KHGYYYYYYGGGGOHK...",
    "KqaaaabaGGccbbbbbbbGaqK............KGYYYYYGGGGOOHK...",
    ".KqaaaabaaGbbbbbbbGaaqK............KGGGGGGGGGOOOHK...",
    "..KqaaaabbaGbbbbbGaaaqK............KOGGGGGGGOOOHHK...",
    "...KqaaaaabaGbbbGaaaaqK.............KOGGGGOOOOHHK....",
    "....KqqaaaabaGbGaaaaqK..............KHOOOOOOHHHHK....",
    ".....KKqaaaabaGaaaaqK................KKHOHHHHHKK.....",
    ".......KqaaaabaaaaqK...................KKHHHKK.......",
    "........KqaaaaaaaaqK.....................KKK.........",
    ".........KqaaaaaaqK..................................",
    "..........KqqaaaqK...................................",
    "...........KKqaqK....................................",
    ".............KqK.....................................",
    "..............K......................................"
  ] };
  const arc = { x: 6, y: 5, rows: [
    "....................................H..",
    "..................................HHGH.",
    "................................HHGGYGH",
    "..............................HHGGYWGH.",
    "............................HHGGYWWGH..",
    "...........................HGGYWWGHH...",
    ".........................HHGYWWGHH.....",
    ".......................HHGGYWGHH.......",
    ".....................HHGGYYGHH.........",
    "...................HHGGYYGGH...........",
    "..................HGGYYGGHH............",
    ".................HGYYGGHH..............",
    "................HGYYYGGGGH.............",
    ".................HGGGYYYYGH............",
    "..................HHHGYYGH.............",
    ".................HHGGYGGH..............",
    "................HGGYYGHH...............",
    "..............HHGYYGGH.................",
    ".............HGGYGGHH..................",
    "...........HHGWYGHH....................",
    ".........HHGGWGGH......................",
    "........HGGWWGHH.......................",
    ".......HGYWGGH.........................",
    "......HGYGGHH..........................",
    ".......HGYYGGH.........................",
    "........HGGYYGH........................",
    ".........HGYGH.........................",
    "........HGYGH..........................",
    ".......HGYGH...........................",
    "......HGYGH............................",
    ".....HGYGH.............................",
    "....HGYGH..............................",
    "...HGYGH...............................",
    "..HGYGH................................",
    ".HGYGH.................................",
    "HGYGH..................................",
    ".HGH...................................",
    "..H...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const angle=pulse(t,18,32,48,49)*360;
    turn(weapon,27,28,angle,0,0,true);
    if((t<=14||t>42)&&t!==5&&t!==11){
      paint(arc,t%3-1,t%2);
      star(42,7,t%4+1,"W");
      star(8,40,3,"Y");
    }else if(t>32&&t<40)star(27,28,3,"W");
    return canvas;
  };
})();
return tonfa_iso;
},
function(){
const kakuni_iso = (() => {
  // 豚の角煮　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", t: "#ffdab3",
    N: "#237942", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333", Q: "#0b5263"
  };
  const bowl = { x: -1, y: 11, rows: [
    "...........................KKKKKKKKKKK...........................",
    "......................KKKKKZZZZZZZZZZZKKKKK......................",
    "...................KKKXXXXXXXXXXXXXZZZZZZZZKKK...................",
    "................KKKXXXXXXXXXXXXXXXXXXXZZZZZZZZKKK................",
    "..............KKXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZKK..............",
    "............KKXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZKK............",
    "...........KXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZZK...........",
    ".........KKXXXXXXXXXXXXXXWWWWWWWWWWWWWWWXXZZZZZZZZZZZZKK.........",
    "........KZXXXXXXXXXWWWWWWWWWWWWWWWWWWWWWWWWWWWZZZZZZZZZZK........",
    ".......KZXXXXXXWWWWWWWWjjjjjjjjjjjjjjjjjjjWWWWWWWWZZZZZZZK.......",
    "......KZXXXXWWWWWWjjjjjjjjjjjjjjjjjjjjjjjjjjjjjWWWWWWZZZZZK......",
    ".....KZXXWWWWWWjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjWWWWWWZZZK.....",
    ".....KXWWWWWjjjjjjjjjjHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjWWWWWZK.....",
    "....KZWWWWjjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjjWWWWZK....",
    "...KZWWWjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjWWWQK...",
    "...KWWWjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjWWWK...",
    "..KWWWjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjWWWK..",
    ".KWWWjjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjWWWK.",
    ".KWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWK.",
    "KWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWK",
    "KWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWK",
    "KWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWK",
    "KZWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWQK",
    "KZWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWQK",
    ".KZWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWQK.",
    ".KZZWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWQQK.",
    "..KZZWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWQQK..",
    "..KZZZWWWWjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjWWWWQQQK..",
    "..KZZZCWWWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWWWQQQQK..",
    "...KZWCCCWWWWWWjjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjWWWWWWQQQWQK...",
    "...KZWWCCCCCWWWWWWjjjjHHHHHHHHHHHHHHHHHHHHHjjjjWWWWWWQQQQQWWQK...",
    "....KZWWZCCCCCCWWWWWWWWjjjjjjjjjjjjjjjjjjjWWWWWWWWZZQQQQQWWQK....",
    ".....KZWWZZZCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWZZZZZZQQQQWWQK.....",
    ".....KZZWWWZZZZCCCCCCCCCCWWWWWWWWWWWWWWWCZZZZZZZZZQQQQWWWQQK.....",
    "......KZZWWWWZZZZZZCCCCCCCCCCCCCCCCCCCCCCZZZZZQQQQQQWWWWQQK......",
    ".......KZZZWWWWWZZZZZZZZZCCCCCCCCCCCCCCCZZZZQQQQQWWWWWQQQK.......",
    "........KQZZZWWWWWWWZZZZZZZZZZZZZZZZZZZZZQQQQWWWWWWWQQQQK........",
    ".........KKQZZZZWWWWWWWWWWWZZZZZZZZZZZWWWWWWWWWWWQQQQQKK.........",
    "...........KQQZZZZZZWWWWWWWWWWWWWWWWWWWWWWWWWQQQQQQQQK...........",
    "............KKQQQQQZZZZZZZZWWWWWWWWWWWQQQQQQQQQQQQQKK............",
    "..............KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK..............",
    "................KZXQQQQQQQQQQQQQQQQQQQQQQQQQQQQQK................",
    ".................KZXXXQQQQQQQQQQQQQQQQQQQQQXZZQK.................",
    ".................KZZXXXXXXXQQQQQQQQQQQXXXXZZQQQK.................",
    "..................KZXXXXXXXXXXXXXXXXXXXXXXQQQQK..................",
    "...................KKXXXXXXXXXXXXXXXXXZZZZQQKK...................",
    ".....................KKXXXXXXXXXXXXXXZZZZZKK.....................",
    ".......................KKKKXXXXXXXXXXZKKKK.......................",
    "...........................KKKKKKKKKKK..........................."
  ] };
  const braise = { x: 6, y: 3, rows: [
    "............................jj...............",
    "..........................jjJJjj.............",
    "........................jjJJOOOJjj...........",
    "......................jjJJTTTTTOOJjj.........",
    "....................jjJJTTOOJJOOOOOJjj.......",
    "..................jjJJTTOOOOOOJJOOOOOJjj.....",
    "................jjJJOTOOOOOOOOOOJJOOOOOJjj...",
    "..............jjJJOTTIIIOOOOOOJJOOOOOOOOOJjj.",
    "............jjJJOTIIIOOOOOOOJJOOOOOOOOOOOOOOj",
    "..........jjJJOTIIOOOOOOOOJJOOOOOOOOOOOOOOHHj",
    ".........jOJOOIIOOOOOOOOJJOOOOOOOOOOOOOOHHOOj",
    ".........jHOOJOOOOOOOOOOOOOOOOOOOOOOOOHHOOIIj",
    ".........jTFHOOJOOOOOOOOOOOOOOOOOOOOHHOOIITTj",
    ".......jjjITFFHOOJOOOOOOOOOOOOOJOOHHOOIITTTTj",
    ".....jjJJjIIITFFHOOJJOOOOOOOJJOOHHOOIITTTTTTj",
    "...jjJJOTjtIIIITFFHOOJJOOOJJOOHHOOIITTTTTTHHj",
    ".jjJJOTIIjtttIIIITFFHOOJJJOOHHOOIITTTTTTHHHHj",
    "jOJOOIIOOjHttttIIIITFFHOOOHHOOIITTTTTTHHJJHHj",
    "jHOOJOOOOjHJHttttIIIITFHJHOOIITTTTTTHHJJHHHHj",
    "jTFHOOJOOjHHJJHttttIIIITOOIITTTTTTHHJJHHHHHHj",
    "jITFFHOOJjHHHHJJHttttIIIIITTTTTTHHJJHHHHHHHHj",
    "jIIITFFHOjHHHHHHJJHttttITTTTTTHHJJHHHHHHHHjjj",
    "jtIIIITFFjHHHHHHHHJJHtttTTTTHHJOHHHHHHHHjjjjj",
    "jtttIIIITjjHHHHHHHHHJJHtTTHHJOOHHHHHHHjjjjjj.",
    "jHttttIIIjjjjHHHHHHHHHJJJHJOOHHHHHHHjjjjjj...",
    "jHJHttttIIjjjjjHHHHHHHHHJJOHHHHHHHjjjjjj.....",
    "jHHJJHttttIjjjjjjHHHHHHHJHHHHHHHjjjjjj.......",
    "jHHHHJJHttttIjjjjjjHHHHHJHHHHHjjjjjj.........",
    "jjHHHHHJJHttttIjjjjjjHHHJHHHjjjjjj...........",
    "jjjjHHHHHJJHtttTTjjjjjjHJHjjjjjj.............",
    ".jjjjjHHHHHJJHtTTHHjjjjjjjjjjj...............",
    "..jjjjjjHHHHHJJJHJOOHjjjjjjjj................",
    "....jjjjjjHHHHHJJOHHHjjjjjj..................",
    "......jjjjjjHHHJHHHjjjjjj....................",
    "........jjjjjjHJHjjjjjj......................",
    "..........jjjjjjjjjjj........................",
    "............jjjjjjj..........................",
    "..............jjj............................"
  ] };
  const front = { x: 5, y: 16, rows: [
    ".................................HHH................",
    "...............................HHjjjHH..............",
    ".............................HHjjJJJjjHH............",
    "...........................HHjjJJOOOJJjjHH..........",
    ".........................HHjjJJTTTTTOOJJjjHH........",
    ".......................HHjjJJTTOOJJOOOOOJJjjHH......",
    ".....................HHjjJJTTOOOOOOJJOOOOOOJjjHH....",
    "..........H........HHjjJJOTOIIIOOOOOOJJOOOOOOJjjHH..",
    ".........HGH.....HHjjJJOTIIIOOOOOOOJJOOOOOOOOOOJjjH.",
    "........HGYGH...HjjJJOTIIOOOOOOOOJJOOOOOOOOOOOOOOOjH",
    "......HHGYGGH..HjOOOOIIOOOOOOOOJJOOOOOOOOOOOOOOOHHjH",
    "...HHHYGYGGGGHHHjHHOOOOOOOOOOJJOOOOOOOOOOOOOOOHHOOjH",
    "..HYYYYGYGGGGGGOjTFHHOOOOOOOOOOOOOOOOOOOOOOOHHOOIIjH",
    ".HYYYYGYGGGGGGGGOIIFFHHOOJOOOOOOOOOOOOOJOOHHOOIITTjH",
    "HGYYYGYGGGGGGGGGOHIIIFFHHOOJJOOOOOOOOJOOHHOOIITTTTjH",
    "HGYYGYGGGGGGGGGOOOtIIIIFFHHOOJJOOOJJOOHHOOIITTTTTTjH",
    "HGYGGGGGGGGGGGGOOHtttIIIIFFHHOOJJJOOHHOOIITTTTTTHHjH",
    "HGGGGGGGGGGGGOOOHHHttttIIIIFFHHOOOHHOOIITTTTTTHHHHjH",
    "HOGGGGGGGGGOOOOHHHJHHttttIIIIFFHJHOOIITTTTTTHHJJHHjH",
    ".HOOOOOOOOOOOOHHHHHJJHHttttIIIITOOIITTTTTTHHJJHHjjjH",
    "..HHOOOOOOOHHHHHjjjHHJJHHttttIIIIITTTTTTHHJJHHjjjjjH",
    "...HHHHHHHHHHHHHjjjjjHHJJHHttttITTTTTTHHJJHHjjjjjjH.",
    "......HHHHHHH...HjjjjjjHHJJHHtttTTTTHHJOHHjjjjjjHH..",
    ".................HHjjjjjjHHJJHHtTTHHJOOHjjjjjjHH....",
    "...................HHjjjjjjHHJJHJHJOOHjjjjjjHH......",
    ".....................HHjjjjjjHHJJJOHjjjjjjHH........",
    ".......................HHjjjjjjHJHjjjjjjHH..........",
    ".........................HHjjjjjjjjjjjHH............",
    "...........................HHjjjjjjjHH..............",
    ".............................HHjjjHH................",
    "...............................HHH.................."
  ] };
  const onion = { x: 16, y: -1, rows: [
    ".........................HHHH..",
    "....HHH...........HHHHHHHHCCHH.",
    "...HHCHH.........HHCHHCCCCWWCH.",
    "...HCWCHH....HHHHHCWCCWWWWCCHH.",
    "...HHCWCHHHHHHCCCHCWCWCCCCHHH..",
    "....HHCWCHHCCCWWWCWCHCHLHHH....",
    ".....HHCWCCHWWCCCCWCHHLNLH.....",
    ".....HHHCWWCHCHHHCWCHLNLHH.....",
    "....HHCHHCCWCHHHHCWCLNLHH......",
    "....HCWCCHHCWCCCCWCHNLHH.......",
    "...HHHCWWCCHCWHCCWCLLHHHH......",
    "..HHCWHCCWWCCHCWWCHHCCCCHHHH...",
    ".HHCWCHHHCCHCCWCCHHCWWWWCCCHHH.",
    "HHCWCHHHLHCCWWCHCHHHCCHCCCCCCHH",
    "HCWCHLLLHCWWCCHWWCCCCCCWWWWWWCH",
    "HHHLLNNNCWCCHHHCCWWWWWWCCCCCCHH",
    ".HLNNLLLHCHHH.HHHCCCCCCHHHHHHH.",
    ".HHLLHHHHHH.....HHHHHHHH.......",
    "..HHHH........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 54;
    const jiggle=Math.sin(t*.73)*pulse(t,0,6,13,26);
    paint(bowl);
    stretch(braise,31,29,1,1+.085*jiggle);
    paint(onion,Math.round(jiggle),Math.round(-2*jiggle));
    bend(front,(j,y)=>(38-y)*.08*jiggle);
    if(t>=19&&t<42){
      const y=30+Math.round(Math.min(1,(t-19)/17)**2*10);
      if(t<35)stroke(42,30,42,y,2,"H");
      disc("j",42,y,t>38?1:2);
      disc("O",42,y-1,1);
    }
    if(t>=7&&t<=13)star(31,21,2,"W");
    return canvas;
  };
})();
return kakuni_iso;
},
function(){
const taxi_iso = (() => {
  // 街のタクシー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    l: "#cef58a", d: "#64ceff", I: "#ffdaac", n: "#bcf4ff"
  };
  const cab = { x: -1, y: -1, rows: [
    ".......................KKKKKKKKKKK............................",
    "......................KIIYYYYYYYIIK...........................",
    ".....................KIYYYYYYYYYYYIK..........................",
    "....................KYYYYYYYYYYYYYYYK.........................",
    "....................KGYYYYYYYYYYYYYHK.........................",
    "...................KKGYYYYYYYYYYYYOHK.........................",
    ".................KKLLGYYYYYYYYYGGOOHVKK.......................",
    "...............KKLLllOYYYYYYYYYGGOOHLLLKK.....................",
    "..............KLLllLLOGYYYYYYYYGGOHHllLLLKKK..................",
    "...............KKLLLLLGGGGGGGGGOOHHLLLllLLLdK.................",
    "..............KKKKKLLLLGGGGGGGGOOHLLLLLLLnndK.................",
    "............KKKKKKKKKaLLLLLLLLLLLLLLLLLnnnnddK................",
    "...........KKKKKKKKKKKKaaLLLLLLLLLLLLnnnnndddK................",
    "..........KKKKKKKKKKKKKKKaaLLLLLLLLnnnnnnnddddK...............",
    ".........KKKKKKKKKKKKKKKKdddaaLLLnnnnnnnnnddddK...............",
    ".........KKKKKKKKKKKKKKKKdddddaaddnnnnnnnddddddK..............",
    ".........KKKKKKKKKKKKKKKKdddddaaNdnnnnnnnddddddK..............",
    "........KKKKKKKKKKKKKKKKKddddddaNddnnnnnddddddddK.............",
    "........KKKKKKKKKKKKKKKKKddddddaaNddnnnnddddddddKK............",
    ".......KKKKKKKKKKKKKKKKKKdddddddaNdddnnndddddddddVKK..........",
    ".....KKLLKKKKKKKKKKKKKKKKdddddddaNNddnnddddddddddUVVK.........",
    "...KKLLLLKKKKKKKKKKKKKKKKddddddddaNdddnddddddddVLLUVVKK.......",
    "..KLLLLLKKKKKKKKKKKKKKKKKddddddddaNNdddddddddVLLLLLLUVVKK.....",
    ".KPPPPRLKKKKKDDKKKKKKKKKKNaaddddddNNdddddddVLLLLLLLLLLUVVK....",
    "KVRRRRRUKKKKKDDDDDDKKKKKKNNNNaaaddNNNddddVLLLLLLLLLLLLLLVVK...",
    "KVRRRRRUKKKKDDDDDDDDDDKKKNNNNNNaaaaNNddVLLLLLLLLLLLLLLLLLVVK..",
    "KVRRRRRKKKKKDDDDDDDDDDKKNNNNNNNNNaaNNVLLLLLLLLLLLLLLLLLLUVVK..",
    ".KWWNNNKKKKKKKKKKDDDDDKKLLLLLNNNNNNNNNLLLLLLLLLLLLLLLLLUUUVVK.",
    ".KWWWWWKKKBBBBBDDKDDDDDKLLLLLLLLLLLNNNLLLLLLLLLLLLLLLUUUUUUVK.",
    ".KNWWWWKKBBBBBBDDDKDDDDKULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUHHVVK",
    ".KVWWWWKBBBBBBBBDDqKDDDKUUUUULLLLLLLLLLLLLLLLLLLLLLUUUUHHHHUVK",
    ".KVNNWKBBBACCASBDDqqKDDKUUUUUUUULLLLLLLLLLLLLLLLLUUUUHHHGGHVVK",
    ".KVNAAKBBCCCCAASDDqqKDDKUUUUUUUUUUULLLLLLLLLLLLLUUUHHHGGHHHWVK",
    "..KNAAKBBCCBBBASDDqqKDDKNNNUUUUUUUUUUUULLLLLUUUUUHHHGGHHHHHWVK",
    "..KNAKDBACCBBBASDDqqKKDDWWNNNNUUUUUUUUUUUUUUUUUHYHGGHHHHHHHWVK",
    "..KVAKDDAABBBBqBDqqqKKDDWWWWWNNNNUUKKKKKKKUUUHYYWGHHHHHHHHHWVK",
    "...KKKDDSAABBqSBDqqKKKDDWWWWWWWWNNKBBBBBDDKHYYWWYHHHHHHHHWWVK.",
    ".....KKDDSSqqqBDqqqKKKKKWWWWWWWWWKBBBBBBDDDKWWYYYHHHHHHWWVAAK.",
    ".....KKDDBSSBBDDqqKKKAKKAANWWWWWKBBBBBBBBDDqKYYYYHHHHWWVAAAAK.",
    ".....KKqqDDDDDDqqKKKKAAAAAAAANWKBBBACCASBDDqqKYYHHWWWVAAAAAAK.",
    "......KKqqqqqqqqKKKKAAAAAAAAAAAKBBCCCCAASDDqqKHHWWWVAAAAAAAAK.",
    ".......KKqqqqqKKKKKKKVVAAAAAAAAKBBCCBBBASDDqqKWWWVAAAAAAAAVK..",
    "........KKKKKKKKKKK..KKKVVAAAAKDBACCBBBASDDqqKKVAAAAAAAAVKK...",
    ".........KKKKKKKKK......KKKVVAKDDAABBBBqBDqqqKKAAAAAAAVKK.....",
    "..........KKKKKKK..........KKKKDDSAABBqSBDqqKKKAAAAAVKK.......",
    "..............................KKDDSSqqqBDqqqKKAAAAVKK.........",
    "..............................KKDDBSSBBDDqqKKKAAVKK...........",
    "..............................KKqqDDDDDDqqKKKKVKK.............",
    "...............................KKqqqqqqqqKKKKKK...............",
    "................................KKqqqqqKKKKKK.................",
    ".................................KKKKKKKKKKK..................",
    "..................................KKKKKKKKK...................",
    "...................................KKKKKKK...................."
  ] };
  const door = { x: 5, y: 7, rows: [
    ".........KK........",
    "........KVVKK......",
    ".......KVaaVVKKK...",
    ".......KaaddaVVVKK.",
    "......KVadddddaVVVK",
    ".....KVaaddnddddaVK",
    ".....KVaddndddddaVK",
    "....KVaadndddddcaVK",
    "...KVaaddnddddccaVK",
    "...KVaadnddddcccaVK",
    "..KVaadnddddccccaVK",
    ".KVVaadddddcccccaVK",
    ".KVaadddddccccccaVK",
    "KVLLVaaddcccccccaVK",
    "KVUULLLLaadcccccaVK",
    "KVUDDUUULLLVaaccaVK",
    "KVUUUDDDUUULLLLaaVK",
    "KVUUUUUUUUUUUUULLVK",
    "KVUUUUUUUUUUUUUUUVK",
    "KVUUUUUUUUUUUUUUUVK",
    "KVWWUUUUUUUUUUUUUVK",
    "KVWWWWWWUUUUUUUUUVK",
    "KVVKKWWWWWWUUUUUUVK",
    ".KK..KKKVWWWWWWUUVK",
    "........KKWWWWWWWVK",
    ".........KVWWWWWWVK",
    "..........KVVWWWWVK",
    "..........KVVVVWWVK",
    "...........KVVVVUVK",
    "............KKVVVVK",
    "..............KKVVK",
    "................KK."
  ] };
  const lit = { x: 21, y: 0, rows: [
    ".....WYY.....",
    "..WWWWWWWYY..",
    "YWWWWWWWWWWYG",
    "YWWWWWWWWWWYG",
    "YWWWWWWWWWWGG",
    "..YYYYYYYGG..",
    ".....GGG....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const brake=Math.round(pulse(t,4,12,15,19)*2);
    const open=pulse(t,19,29,43,52);
    const y=(t<10||t>55)&&t%4===0?1:0;
    paint(cab,brake,y);
    if(t>=12&&t<54){
      paint(lit,brake,y);
      if(t<20)star(23+brake,y+2,3,"W");
    }
    each(door,(x,v,c)=>{
      const drop=Math.round((22-x)*open*.48);
      const u=x+Math.round((22-x)*open*.39);
      dot(u+brake,v+drop+y,c);
    });
    return canvas;
  };
})();
return taxi_iso;
},
function(){
const physalis_iso = (() => {
  // ほおずきの実　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", o: "#ff6b22", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const vine = { x: 1, y: -1, rows: [
    "............K...............................................",
    "..........KKNKK.............................................",
    ".........KULUNNKK...........................KKKKK...........",
    ".........KUULLUNNKK......................KKKVVVVVKKKKKK.....",
    ".........KUUUULLUNVK..................KKKVVVVVVVVVVVVVVKKKK.",
    ".........KVUUUUULUNNKK..............KKVVVVVVVVVUUUUUUUUNVVVK",
    ".........KVVVUUUULLUNVK............KVVVUUUUUUUUUUUUUULLVVVK.",
    "..........KVVVVUUUULUNNKK.........KVVVUUUUUUUUUUUUULLNNVVVK.",
    "...........KKVVVUUUULLUNNKK......KVVUUUUUUUUUUUULLLNNNVVVK..",
    ".............KKVVVUUUULLUNNKKK.KKVVUUUUUUUUUULLLUNNNNVVVK...",
    "...............KVVVUUUUULLUNNNKVVVUUUUUUUUULLUUNNNNNNVVVK...",
    "................KKVVVUUUUULLLUVVUUUUUUUULLLUNNNNNNNNVVVK....",
    "..................KVVVVVNNNVUVVUUUUUULULNNNNNNNNNNNVVVK.....",
    "................KKKVNNNNVVVVVVUUUULLLNNUUNNNNNNNNNNVVK......",
    "...............KVNNNVVVVVVVVVNNLLLNNNNNNNUUNNNNNNNVVVK......",
    "..............KVNVVVVVVVVVVVVLLNNNNNNNNNNNNUNNNNVVVVK.......",
    "..............KVNVVVVKKKKKKKVVVVNNNNNNNNNNNNNVVVVVVK........",
    "...........KKKVNNNKKK.......KVVVVVNNNNNNNNVVVVVVVKK.........",
    "..........KNNNNNNNNK.........KVVVVVVNNNVVVVVVVVKK...........",
    ".........KNNNLLLNNNNK.........KKKVVVVVVVVVVVVKK.............",
    ".......KKLLLLNNNLLNNNK..........KVULUNNVVVVKK...............",
    "......KLLNNNNNNNNNLLNK...........KULUNNKKKK.................",
    ".....KNNNNNNNNNNooNNNNK..........KULUNNK....................",
    "....KNNNNYYYNNNoooooNNNKK........KUULUNVK...................",
    "....KooGYGGGNNToooooooNNHK.......KUULUNNK...................",
    "..KKHoGGYGGNNGGTooooooJHHHK......KVULUNNK...................",
    ".KHHooGYGGGNGGGToooooooJHHK......KVULUNNK...................",
    "KHHooGYGGGGGGGGoTooooooJHHHK......KUUUNNK...................",
    "KHJooGYGGGGGGGGoTooooooJHHHK......KUUUNVK...................",
    "KHJooYGGGGGGGGooTooooooJHHHK......KVVNVVK...................",
    "KHooGGGGGGGGGGooTooooooJJHHHK.....KVVVVVK...................",
    "KHooGGGGGGGGGGoToooooooJJHHHK......KKKKK....................",
    "KHooGGGGGGGGGooToooooooJJHHHK...............................",
    "KHooGGGGGGGGGooTooooooJJJHHHK...............................",
    "KHooGGGGGGGGoooTooooooJJJHHHHK..............................",
    "KHooGGGGGGGoooToooooooJJHHHHHK..............................",
    "KHooGGGGGGGoooTooooooJJJHHHHK...............................",
    "KHHooGGGGoooooToooooJJJHHHHK................................",
    "KHHooooooooooTooooooJJHHHHK.................................",
    ".KHHoooooooooToooooJJHHHHK..................................",
    ".KHHooooooooToooooJJJHHKK...................................",
    "..KHHooooooToooooJJJHHK.....................................",
    "..KHHHJoooTooooJJJJHHK......................................",
    "...KHHJJJJTJJJJJJHHHK.......................................",
    "....KHHJJTJJJJJHHHKK........................................",
    "....KHHJTJJJJHHHKK..........................................",
    ".....KHHJJJHHHKK............................................",
    ".....KHHJHHKKK..............................................",
    "......KHHKK.................................................",
    ".......KK..................................................."
  ] };
  const berry = { x: 25, y: 26, rows: [
    "..........KKKKKKK..........",
    "........KKRRRRRRRKK........",
    "......KKPPPPPPRRRRRKK......",
    ".....KRPPPPPPPPRRRRRRK.....",
    "....KPPPPPPPPPPPRRRRRRK....",
    "...KRPPPPPPPPPPPRRRRRRRK...",
    "..KRPPPPPPWPPPPPRRRRRRREK..",
    "..KPPPWWWPPPPPPPRRRRRRREK..",
    ".KRPPPWWWPPPPPPPRRRRRRREEK.",
    ".KRPPPWWWPPPPPPRRRRRRRRREK.",
    ".KRPPPPPPPPPPPPRRRRRRRREEK.",
    "KRRPPPPPPPPPPPRRRRRRRRREEMK",
    "KRRRPPPPPPPPPRRRRRRRRRREEMK",
    "KRRRPPPPPPPRRRRRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRRRRRRRREEEMK",
    "KRRRRRRRRRRRRRRRRRRRRREEEMK",
    "KRRRRRRRRRRRRRRRRRRRREEEMMK",
    "KRRRRRRRRRRRRRRRRRRREEEEMMK",
    ".KRRRRRRRRRRRRRRRRRREEEMMK.",
    ".KRRRRRRRRRRRRRRRREEEEMMMK.",
    ".KERRRRRRRRRRRRRREEEEPMMMK.",
    "..KRRRRRRRRRRRRREEEEPMMMK..",
    "..KEERRRRRRRRREEEEEPMMMMK..",
    "...KEEEEEEEEEEEEEEPMMMMK...",
    "....KEEEEEEEEEEEMMMMMMK....",
    ".....KMEEEEEEEMMMMMMMK.....",
    "......KKMMMMMMMMMMMKK......",
    "........KKMMMMMMMKK........",
    "..........KKKKKKK.........."
  ] };
  const huskLeft = { x: 19, y: 24, rows: [
    ".................HHH.",
    "............HHHHHJJJH",
    ".........HHHJJJJJJJJH",
    "........HJJJJJJooooJH",
    ".......HJJooooooGToJH",
    "......HJJoooooGGGToJH",
    ".....HJJJooooGYGTooJH",
    ".....HJJoooGGYGGTooJH",
    "....HJJoooGYYGGToooJH",
    "...HJJooGGYGGGGToooJH",
    "..HJJJoGGYGGGGoToooJH",
    ".HJJJooGGYGGGGTooooJH",
    ".HJJoooGYGGGGoTooooJH",
    ".HJJoooGYGGGGToooooJH",
    ".HJJoIoYGGGGGToooooJH",
    ".HJJoIGYGGGGTooooooJH",
    "HJJJoIYGGGGGTooooooJH",
    "HJJJoIGGGGGGTooooooJH",
    "HJJJooGGGGGGTooooooJH",
    "HJJJooGGGGGGTooooooJH",
    ".HJJoooGGGGGTooooooJH",
    ".HJJJooGGGGGTooooooJH",
    "..HJJoooGGGGTooooooJH",
    "...HJJooGGGoTooooooJH",
    "...HJJJooGGoTooooooJH",
    "....HJJooGGoTooooooJH",
    "....HJJJooGooToooooJH",
    ".....HJJJooooToooooJH",
    "......HJJoooooTooooJH",
    "......HJJJooooTooooJH",
    ".......HJJJooooToooJH",
    "........HJJoooooTooJH",
    ".........HHJooooTooJH",
    "...........HJJoooToJH",
    "............HJJJJToJH",
    ".............HHJJJTJH",
    "...............HJJJJH",
    "................HJJJH",
    ".................HHJH",
    "...................H."
  ] };
  const huskRight = { x: 37, y: 24, rows: [
    ".HHHHH...............",
    "HHHHHHHHHHHH.........",
    "HJJJJJHHHHHHH........",
    "HJooJJJJJJJHHH.......",
    "HJGoooooJJJJHHH......",
    "HJTGooooooJJJHH......",
    "HJTTGToooooJJJHH.....",
    "HJTTGTTooooJJJJHH....",
    "HJTTTGTTooooJJJHHH...",
    "HJTTTGTToooooJJJHH...",
    "HJTTTGTToooooJJJJHH..",
    "HJoTTTGTToooooJJJJHH.",
    "HJoTTTGTToooooJJJJHH.",
    "HJoTTTGTTooooooJJJHH.",
    "HJoTTTGTTooooooJJJHH.",
    "HJoTTTGTTToooooJJJHHH",
    "HJoTTTGTTTooooJJJJHHH",
    "HJoTTTTGTTooooJJJJHHH",
    "HHoTTTTGTTooooJJJJHHH",
    "HHoTTTTGToooooJJJJHHH",
    "HHoTTTTTTooooJJJJHHH.",
    "HHoTTTTToooooJJJJHHH.",
    "HHoTTTTToooooJJJHHH..",
    "HHoTTTTTooooJJJJHHH..",
    "HHooTTTooooJJJJHHH...",
    "HHooTTTooooJJJHHH....",
    "HHooTTToooJJJJHHH....",
    "HHooTToooJJJJHHH.....",
    "HHooTTooJJJJHHH......",
    "HHooTooJJJJHHH.......",
    "HHooToJJJHHHH........",
    "HHooooJJHHHH.........",
    "HHoooJJHHH...........",
    "HHooJJHHH............",
    "HHoJJHHH.............",
    "HHJHHHH..............",
    "HJHHHH...............",
    "HHHH.................",
    "HHH..................",
    ".H..................."
  ] };
  const calyx = { x: 23, y: 21, rows: [
    "..............KKK.............",
    "..........KKKKVVVKK...........",
    ".........KVVNNNNNVVK..........",
    ".......KKVNNLLLNNNNVKK........",
    "......KVVNLLNNNLLLNNNVK.......",
    ".....KVNLLNNNNNNNLNNNNNKK.....",
    "...KKVLLNNNNNNNNLNVNNNNNNK....",
    "..KVNNNNNNVVNNNNLNVVVVVNNNKK..",
    ".KVNNNVVVKKKVNNLNNVVKKVVVVVVK.",
    "KVVVKKKKK..KVVNNNVVK..KKKKVVVK",
    ".KKK........KVVNNVVK......KKK.",
    ".............KVVNVK...........",
    "..............KVVVK...........",
    "..............KVVK............",
    "...............KVK............",
    "................K............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 9, 1, 1);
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
    const t = frame % 72;
    const open=pulse(t,9,27,49,67);
    paint(vine);
    paint(berry);
    turn(huskLeft,37,25,.63*open*180/Math.PI);
    turn(huskRight,38,25,-.61*open*180/Math.PI);
    paint(calyx);
    if(t>28&&t<39)star(34,34,Math.round(3*Math.sin((t-28)*Math.PI/11)),"W");
    return canvas;
  };
})();
return physalis_iso;
},
function(){
const approvalstamp_iso = (() => {
  // 承認のスタンプ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", m: "#571e33", g: "#ffdb56", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const paper = { x: -1, y: 19, rows: [
    ".......................................K........................",
    ".....................................KKCKK......................",
    "...................................KKCCWCCKK....................",
    ".................................KKCCWWWWWCCK...................",
    "...............................KKCCWWWWWWWWWCKK.................",
    ".............................KKCCWWWWWWWWWWWWCCKK...............",
    "...........................KKCCWWWWWWWWWWWWWWWWCCK..............",
    ".........................KKCCWWWWWWWWWWWWWWWWWWWWCKK............",
    ".......................KKCCWWWWWWWWWWWWWWWWWWWWWWWCCK...........",
    ".....................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK.........",
    "...................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK.......",
    ".................KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK......",
    "...............KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK....",
    ".............KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKK..",
    "...........KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK.",
    ".........KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK",
    ".......KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCK",
    ".....KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSWWWCCCK",
    "...KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSASSCCCCK",
    ".KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSAAAASSCCCK",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSAAAAAAASSCK",
    "KSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAASSK",
    "KSSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAASSCK",
    ".KSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAASSCCSK",
    "..KSSCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSAAAAAAAASSCSSSK",
    "...KSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSAAAAASSSSSSK.",
    "....KSSCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSASSSSSSKK..",
    ".....KSSCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCSSSSSSSKK....",
    "......KSSCCWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCCCSSSSKK......",
    ".......KSSCCWCWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCCCSSSSSK........",
    "........KSSCCWCCWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCCCSSSSSKK.........",
    ".........KSSCCWWCWWWWWWWWWWWWWWWWWWCCWWWWWCCCCSSSSKKK...........",
    "..........KSSCCWWCWWWWWWWWWWWWWWWCCWWWWWCCCCCSSSKK..............",
    "...........KSSCCWWCWWWWWWWWWWWWCCWWWWWCCCCCSSSKK................",
    "............KSSCCWWCWWWWWWWWWCCWWWWWCCCCCSSSSK..................",
    ".............KSSCCWWCCWWWWWCCWWWWWCCCCCSSSSKK...................",
    "..............KSSCCWWWCWWCCWWWWWCCCCCSSSSKK.....................",
    "...............KSSCCWWWCCWWWWWCCCCCSSSSKK.......................",
    "................KSSCCWWWWWWWCCCCCSSSSKK.........................",
    ".................KSSCCCCCCCCCCCSSSSKK...........................",
    "..................KSSCCCCCCCCSSSSKK.............................",
    "...................KSSSSSSSSSSSKK...............................",
    "....................KSSSSSSSSKK.................................",
    ".....................KKKKKKKK..................................."
  ] };
  const seal = { x: 16, y: 35, rows: [
    "............RRRRRRRR.......",
    "........RRRRRRRRRRRRRRR....",
    "......RRRRRRR......RRRRR...",
    ".....RRRR.............RRRR.",
    "...RRRR....EEEEEEEE....RRR.",
    "..RRR....EEEEEEEEEEEE...RRR",
    ".RRR...EEEEE......EEEE...RR",
    ".RR...EEE...........EE...RR",
    "RRR..EEE............EE...RR",
    "RR...EE.............EE...RR",
    "RR...EE............EEE..RRR",
    "RR...EE...........EEE...RR.",
    "RR...EEEE......EEEEE...RRR.",
    "RRR...EEEEEEEEEEEE....RRR..",
    ".RRR....EEEEEEEE....RRRR...",
    ".RRRR.............RRRR.....",
    "...RRRRR......RRRRRRR......",
    "....RRRRRRRRRRRRRRR........",
    ".......RRRRRRRR............"
  ] };
  const stamp = { x: 9, y: -1, rows: [
    ".................KKKKKKKKK................",
    "...............KKRPPPRRRRRKK..............",
    ".............KKPPPPPPPPRRRRRKK............",
    "............KRPPPPPPPPPPRRRRRRK...........",
    "...........KRPPPPPPPPPPPRRRRRRRK..........",
    "..........KRPPPWWWWPPPPPRRRRRRREK.........",
    "..........KPPPPWWWWPPPPPRRRRRRREK.........",
    ".........KRPPPPWWWWPPPPRRRRRRRREEK........",
    ".........KRPPPPPPPPPPPRRRRRRRRREEK........",
    "........KRRPPPFFPPPPPRRRRRRRRRREEMK.......",
    "........KRRRPPPPPPPPRRRRRRRRRRREEMK.......",
    "........KRRRRRRRRRRRRRRRRRRRRREEEMK.......",
    "........KRRRRRRRRRRRRRRRRRRRREEEMMK.......",
    "........KRRRRRRRRRRRRRRRRRRRREEEMMK.......",
    ".........KRRRRRRRRRRRRRRRRRREEEMMK........",
    ".........KRRRRRRRRRRRRRRRREEEEMMMK........",
    ".........KKRRRRRRRRRRRRRREEEEMMMgKK.......",
    ".......KKggERRRRRRRRRRREEEEEMMMMgggKK.....",
    ".....KKggggIEEERRRREEEEEEEMMMMMIgggggKK...",
    "...KKggggIIggEEEEEEEEEEEMMMMMMggIIgggggKK.",
    ".KKggggIIgggYGGMEEEEEMMMMMMMGGYgggIIggggYK",
    "KYYggIIggggYYGGRPMMMMMMMMMEMGGYYggggIIYYOK",
    "KJJYYggggggGGGGEPPPPPPPPRREMGGGGggggYYOOOK",
    "KJJJJYYggggGGGGERRPPPPPPREMMGGGGggYYOOOOOK",
    "KJJJJJJYYggGGGGGRRRRRRREEEMGGGGHYYOOOOOOOK",
    "KJJJJJJJJYYOGGGGGGRRRRREEGGGGGHHOOOOOOOOOK",
    "KJJJJJJJJJJOOGGGGGGGGGGGGGGGOOHHOOOOOOOOOK",
    "KJJJJJJJJJJJOGGGGGGGGGGGGGGGHHHOOOOOOOOOHK",
    "KHHJJJJJJJJJJGGGGGGGGGGGOOOOHHOOOOOOOOHHHK",
    "KHHHHJJJJJJJJJJGGGGGGGGGOOOOOOOOOOOOHHHHK.",
    ".KmHHHHJJJJJJJJJJJJGGGGGOOOOOOOOOOHHHHmmK.",
    ".KmmmHHHHJJJJJJJJJJJgOOOOOOOOOOOHHHHmmmmK.",
    "..KmmmmHHHHJJJJJJJJJgOOOOOOOOOHHHHmmmmKK..",
    "...KKmmmmHHHHJJJJJJJgOOOOOOOHHHHmmmmKK....",
    ".....KKmmmmHHHHJJJJJgOOOOOHHHHmmmmKK......",
    ".......KKmmmmHHHHJJJgOOOHHHHmmmmKK........",
    ".........KKmmmmHHHHJgOHHHHmmmmKK..........",
    "...........KKmmmmHHHHHHHmmmmKK............",
    ".............KKmmmmHHHmmmmKK..............",
    "...............KKmmmmmmmKK................",
    ".................KKmmmKK..................",
    "...................KKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 48;
    const down=pulse(t,8,14,17,25);
    const impact=t>=14&&t<=16;
    const slide=Math.round(4*(1-down));
    paint(paper,0,impact?1:0);
    if(t>=14&&t<45)paint(seal,0,impact?1:0);
    paint(stamp,slide,Math.round(16*down)+(impact?1:0));
    if(impact){
      stroke(3,38,7,40,2,"G");
      stroke(56,36,52,38,2,"G");
    }
    return canvas;
  };
})();
return approvalstamp_iso;
},
function(){
const expbook_iso = (() => {
  // 経験値を受け取る　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const book = { x: 0, y: 18, rows: [
    ".............................................KKKK.............",
    "........................................KKKKKHIIIK............",
    ".................KKKKK..............KKKKIIIIIFFFIMK...........",
    "..............KKKFFFFFKKKK........KKIIIFFFFFFFFFIIMK..........",
    "..........KKKKFFFFWWWFFFFFKK.....KIIFFFFFFFFFFFFFIRK..........",
    ".......KKKFFFFFWWWWWWWWWWFFFKK.KKIIFFFFFFFFFFFFFFIIMK.........",
    ".....KKFFFFWWWWWWWWWWWWWWWWWFFKIIFFFFFFFFFFFIIFFFFIRK.........",
    "....KFFFWWWWWWWWWWWWWWWWWWWWWWIIFFFFFFFFFIIIFFFFFFIRMK........",
    "...KHFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFIIIFFFFFFFFFIIRK........",
    "...KHFWWWWWWWWWWWWWTTTTTWWWWWWTFFFFFIIFFFFFFFFFFFFFIRMK.......",
    ".KKKHFWWWWWWWTTTTTTWWWWWTTTWWWTFFFFFFFFFFFFFFFTTFFFIIRMK......",
    "KMRRHFWWWWTTTWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFTTTFFFFFFIRRK......",
    "KMRRHFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFTTTTFFFFFFFFFIIRMK.....",
    "KMRRHFFWWWWWWWWWWWWIIIWWWWWWWWTFFFFFFTTFFFFFFFFFFFFFIIRRK.....",
    "KMRRHFFWWWWWWWWIIIIWWWIIIWWWWWWTFFFFFFFFFFFFFFFFFFFFFIHRMK....",
    "KMRRHFFWWWWWIIIWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFIIRRMK...",
    "KMRRHFFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFIHRRK...",
    "KMRRHFFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFIIRRMK..",
    "KMRRHTFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFIIHRRK..",
    "KMRRHTFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFFIHRRMK.",
    "KMRRHTFWWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFFIIHRRK.",
    "KMRRHTFFWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFFFIHRRMK",
    "KRRRHTFFWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFFFIIHRRK",
    "KRRRHTFFWWWWWWWWWWWWWWWWWWWWWWWTFFFFFFFFFFFFFFFFFFFFFFIIIIHRRK",
    "KRRRHTFFWWWWWWWWWWWWFFFFFWWWWWWTFFFFFFFFFFFFFFEEFFFIIIIITTHRRK",
    "KRRRHTFFWWWWFFFFFFFFFFFFFFFWWWWTFFFFFFFFFFFEEEEEIIIIITFFTTHRRK",
    "KRRRHTFFFFFFFFFFFFFFFFFFFFFFFWWITFFFFFFFFFFEEEEEEITFFFTTTTHRRK",
    "KRRRHTFFFFFFFFFFFFFFFFFFFFFFFFFFTFFFFFFFFIIEEEEEEFFTTTTTHHHRRK",
    "KRRRHTFFFFFFFFIIIIIIIIITTFFFFFFFTFFFFFFIIIIEEEEEETTTTHHHHRRRRK",
    "KRRRHTIIIIIIIITTTTTTTTTIITTFFFFFTFFFFIIITTFEEEEEEEHHHHRRRRRMMK",
    "KRRRHTTTTTTTTTTTTTTTTTTTTIITTFFFTFFFIITFFFTEEEEEEEHRRRRRMMMMMK",
    "KRRRHHHHHTTTTTTTTTTTTTTTTTTIITTFTFIITFFTTTTTEEEEEEERRMMMMMMMMK",
    "KRRRRRRHHHHHHHHHHTTTTTTTTTTTTIITTIITTTTTTTHHEEEEEEEMMMMMMMMKK.",
    ".KMMRRRRRRRRRHHHHHHHHHHHHTTTTTTTITTTTTTHHHRREEEEEEEMMMMMKKK...",
    ".KMMMMMMMMRRRRRRRRRHHHHHHHHHHTTTTTTTHHHRRRRREEEEEEEEMKKK......",
    "..KKKMMMMMMMMMMMRRRRRRRRRHHHHHHTTTHHHRRRRMMMEEEMMEEEK.........",
    ".....KKKKMMMMMMMMMMMMMRRRRRRRHHHHHHHRRMMMMMMEEMMKKKK..........",
    ".........KKKKKMMMMMMMMMMMMMMRRRRHHMMMMMMMMMMEKKK..............",
    "..............KKKKKMMMMMMMMMMMMMMMMMMMMMMMKKK.................",
    "...................KKKKMMMMMMMMMMMMMMMMKKK....................",
    ".......................KKKKKMMMMMMKKKKK.......................",
    "............................KKKKKK............................"
  ] };
  const empty = { x: -1, y: 1, rows: [
    "...........K...........",
    "..........KAK..........",
    "..........KASK.........",
    ".........KAAAK.........",
    ".........KAAASK........",
    "........KAAWASK........",
    ".....KKKKAWWASSKKK.....",
    ".KKKKSSSAAWWAASSSSKKKK.",
    "KSAAAAAAAWWWWASSSSSSSSK",
    "KBSAAAAAWWWWWAAAAAASSBK",
    "KBBSAAAAAWWWWAAAAASSBBK",
    ".KBBSSAAAWWWAAAASSSBBK.",
    "..KBBSSAAAWAAASSSSBBK..",
    "...KBBSAAAAASSSSSBBK...",
    "....KBSAAAASSSSSSBK....",
    ".....KAAAASSSSSSSK.....",
    ".....KAASSSSSSSSSSK....",
    "....KSASSSSBSSSSSSK....",
    "....KSSSSBBBBBSSSSK....",
    "....KSSBBBBKBBBBSSK....",
    "....KBBBBKK.KKBBBBK....",
    "....KBBKK.....KKBBK....",
    ".....KK.........KK....."
  ] };
  const gold = { x: -1, y: 1, rows: [
    "...........K...........",
    "..........KYK..........",
    "..........KYGK.........",
    ".........KYYYK.........",
    ".........KYYYGK........",
    "........KYYWYGK........",
    ".....KKKKYWWYGGKKK.....",
    ".KKKKGGGYYWWYYGGGGKKKK.",
    "KGYYYYYYYWWWWYGGGGGGGGK",
    "KHGYYYYYWWWWWYYYYYYGGHK",
    "KHHGYYYYYWWWWYYYYYGGHHK",
    ".KHHGGYYYWWWYYYYGGGHHK.",
    "..KHHGGYYYWYYYGGGGHHK..",
    "...KHHGYYYYYGGGGGHHK...",
    "....KHGYYYYGGGGGGHK....",
    ".....KYYYYGGGGGGGK.....",
    ".....KYYGGGGGGGGGGK....",
    "....KGYGGGGHGGGGGGK....",
    "....KGGGGHHHHHGGGGK....",
    "....KGGHHHHKHHHHGGK....",
    "....KHHHHKK.KKHHHHK....",
    "....KHHKK.....KKHHK....",
    ".....KK.........KK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 66;
    const k=(t+46)%66;
    paint(book);
    for(let i=0;i<3;i++){
      const age=k-14*i,x=20*i,y=i===1?-3:1;
      const bounce=Math.round(3*pulse(age,10,13,14,18));
      paint(age<10||k>61?empty:gold,x,y-bounce);
      if(age>0&&age<11){
        for(const side of [-1,1]){
          const u=30+side*Math.round((10-age)*1.55);
          star(u,36-age,age<7?2:3,"G");
        }
      }
      if(age>=11&&age<=16)star(x+7,y+9-bounce,3,"W");
    }
    return canvas;
  };
})();
return expbook_iso;
},
function(){
const zipfile_iso = (() => {
  // ファイルを圧縮　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const page = { x: -2, y: -2, rows: [
    "...............................KKKKK.................",
    "..........................KKKKKAAAVAKK...............",
    "....................KKKKKKAAAAAWWWVVAAK..............",
    "..............KKKKKKAAAAAAWWWWWWWWVUVVAK.............",
    ".........KKKKKAAAAAAWWWWWWWWWWWWWWVUUUVAK............",
    "...KKKKKKAAAAAWWWWWWWWWWWWWWWWWWWWVULLUVAKK..........",
    "..KAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWVULLLUVAAK.........",
    ".KBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVULLLLUVVVK........",
    ".KBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVULLLLLULUVK.......",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVULLLLLLLLUVK......",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVULLLLLLLLLUVKK....",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVULULLLLLLLLUVVK...",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVUUUUUULULLLLUUVK..",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVUUUUUUUUUUULLUUVK.",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVUUUUUUUUUUUUUVVVVK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVUUVVVVVVVVVVVCCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVVVVVVVWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVVWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAK",
    "KBBACCWWWWWWWWAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAK",
    "KBBACCWWWAAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAK",
    "KBBACCWAAAAAAAWWWWWWWWWWWWDDDDDWWWWWWCCCCCCCCCCCAAAAK",
    "KBBACCWAAWWWWWWWWWWWWDDDDDCCCDDCCCCCCCCCCCAAAAAAAAAAK",
    "KBBACCWWWWWWWWWWWWWWWDDCCCCCCDDCCCCCCAAAAAAAAAAABBBK.",
    "KBBACCWWWWWWWWWWWWWWCDDCCCDDDDDAAAAAAAAAAABBBBBBBBBK.",
    "KBBACCWWWWWWWWCCCCCCCDDDDDAAAAAAAAAAABBBBBBBBBBBBBK..",
    "KBBACCWWWCCCCCCCCCCCAAAAAAAAAAABBBBBBBBBBBBBBBKKKK...",
    "KBBACCCCCCCCCCAAAAAAAAAAAABBBBBBBBBBBBBBKKKKKK.......",
    "KBBACCCCCAAAAAAAAAAABBBBBBBBBBBBBBBKKKKK.............",
    "KBBAAAAAAAAAAABBBBBBBBBBBBBBBKKKKKK..................",
    "KBBAAAAAABBBBBBBBBBBBBBBKKKKK........................",
    "KBBBBBBBBBBBBBBBBBKKKKKK.............................",
    "KBBBBBBBBBBBKKKKKK...................................",
    "KBBBBBBKKKKK.........................................",
    ".KKKKKK.............................................."
  ] };
  const pull = { x: 15, y: 2, rows: [
    ".....KKKKKKK.....",
    "...KKCCCCCCCKK...",
    "..KCCAAWWWWACCK..",
    ".KCAWWWWWWWWAACK.",
    "KCAWWWWWWWWWAAACK",
    "KAAWWWWWWWWAAAAAK",
    "KAAAWWWWAAAAAAAAK",
    "KSADDDDDDDDDDDADK",
    "KSADWAAAAAAAADBDK",
    "KBADWAAAAAAAADBDK",
    "KBSDWABBBBBAADDDK",
    ".KSDWABDDDDAADDK.",
    "..KDWABDDDDAADK..",
    "..KDWABDDDDAAADK.",
    "...KWABDDDDAAADK.",
    "...KWABBBBBAAADK.",
    "...KDAAAAAAAAADK.",
    "...KDAAAAAAAAADK.",
    "...KDAAAAADDDDDK.",
    "...KDDDDDDDDDDDK.",
    "...KDDDDDDKKKKK..",
    "....KKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 10, 1, 1);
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
    const t = frame % 56;
    const close=pulse(t,5,26,38,53);
    const y=28-Math.round(28*close);
    paint(page);
    for(let i=3;i<=47;i++){
      const gap=Math.round(4*Math.min(1,Math.max(0,(y+5-i)/11)));
      for(const dir of [-1,1]){
        const x=dir===-1?17-gap:25+gap;
        const v=i-dir;
        line("N",x,v,x+3,v);
        line("U",x+1,v,x+2,v);
        const tooth=(i%6<3)===(dir===-1);
        const start=dir===-1?x+1:x-(tooth?4:0);
        line(["A","S","D"][i%3],start,i,start+(tooth?6:2),i);
      }
    }
    paint(pull,0,y);
    if(t>26&&t<36)star(19,6,3,"W");
    return canvas;
  };
})();
return zipfile_iso;
}
]);
