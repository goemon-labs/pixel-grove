window.pixelBatch("641-iso",[
function(){
const fieldmedic_iso = (() => {
  // 救護隊の衛生兵　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", t: "#ffdab3", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const medic = { x: -2, y: -2, rows: [
    "................KKKKKKKKK.....................",
    ".............KKKKKKKKKKKKKKK..................",
    "...........KKKKKUUUUUUUUUKKKKK................",
    ".........KKKKULLLLLLLUUUUUUUKKKK..............",
    "........KKKLLLLLLLLLLLUUUUUUUUKKK.............",
    ".......KKULLLLLLLLLLLLLUUUUUUUUUKK............",
    "......KKLLLLLYYYLLLLLLLLUUUUUUCCUKK...........",
    ".....KKLLLYYYLLLLLLLLLLLUUUUCCCCUUKK..........",
    "....KKULLYLLLLLLLLLLLLLLUUUUCCCCUWWKK.........",
    "...KKULLYLLLLLLLLLLLLLLLUUUUCWWWWWWWKK........",
    "..KKULLYLLLLLLLLLLLLLLLLUUWWWWWWWWWNNKK.......",
    "..KKULYLLLLLLLLLLLLLLLLUUWWWWWWWWUUNNKK.......",
    ".KKUULLLLLLLLLLLLLLLLLLUUUWWWCCCCNNNNVKK......",
    ".KKUULLLLLLLLLLLLLLLLLUNNNNNNCCCCNNNNNKKK.....",
    ".KKUULLLLLLLLLLNNNNNNNNNNNNNNCCCCNNNNNNKKKK...",
    "KKUUUULNNNNNNNNNNNNNNNNNNNNNNCCNNNNNNNNNNKKK..",
    "KKNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNLLLLNNNNNKK.",
    "KKNNLLLNNNNNNNNNNNNNNNNNNNLLLLLLLLNNNNNNNNNNKK",
    "KKNNNNNLLLLNNNNNNNLLLLLLLLNNNNNNNNNNNNNNNNVVKK",
    "KKNNNNNNNNNLLLLLLLNNNNNNNNNNNNNNNNNNNNNNVVKKK.",
    "KKVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVKKKK..",
    ".KKKVVVNNNNNNNNNNNNNNNNNNNVVVVVVVVNNNNKKKK....",
    "..KKKKKVVVVNNNNNNVVVVVVVVVNNNNKKKKKKKKsHK.....",
    "...KqqtKKKNVVVVVVNKKKKKKKKKKKKttttKKWKsHK.....",
    "....KqFFFFKKKKKKKKttttKKWWKtttttttKKKKsHK.....",
    "....KqtFFFssssVVVtttttKKWWKtttttttKNNKHHK.....",
    "....KqtttsttssVVVtttttKKKKKtttttttsKKsHHK.....",
    ".....KsttttssHVVVVttttKNNNKttttttssssHHHK.....",
    "....KUUsssssHHVVVVtttttKKKtttttsssssHHHK......",
    "....KUUUHHHHHttVVVtPPPPttttttHHHsssHHHHK......",
    "...KUUUUUDDqqssVVVVPPPPttttssssssHHHHHK.......",
    "...KUUUUUUDDDDsVVVVVVssssssssssHHHHHHK........",
    "..KUUUUUUUUUDDDDVVVVVVssssssHHHHHHHKK.........",
    "..KUWWWWWUUUUUNDDVVVVVVHHHHHHHHHHNK...........",
    "..KAWWWWWWWWWWANNNVVVVVHHHHHHHNNNNVK..........",
    "..KAWWWWWWWWWWWWWAVVVVVHHHNNNNNNNNVK..........",
    "..KAAAAWWWWWWWWWWAAVHHHIIHHNNNNNNNNK..........",
    "...KAAAAAAAAWWWWWAAHHHHHHIHHHNNNNNNVK.........",
    "...KNNNAAAAAtFtttAANNHHHHHIIHHNNNNNVK.........",
    "....KNNNNNNFFFFFttNNNNHHHHHHIHHHHHHHK.........",
    "....KVVNNNFFFFFFttsNNNNNHHHHHHHHJJHHHK........",
    ".....KKVVtFFFFFtttssNNHHHHHHHHHJHHHHHK........",
    ".......KVtFFFFtttsssHHHHJJJHHHHHHHHHHVK.......",
    "......KVVttstttttsssJJJJHHHHHHHHHHHHNVK.......",
    "......KVVtttsttssssHHHHHHHHHHHHHHNNNNVK.......",
    "......KVVssttssssssHHHHHHHHHHUUNNNNVVVVK......",
    "......KVVVssssssssHHHHHHNNUUNNNNNVVVVVVK......",
    "......KVVVVsssssHHNNNNNUUUNNNNNVVVVVVOKK......",
    ".......KKVVVHHHHHVVNNNNNNNNNVVVVVVVJJJOKK.....",
    ".........KKVVVVVVVVVVVVNNNVVVVVVVJJJJJJKK.....",
    ".........KKVVOOJVVVVVVVVVVVVVVJJJJJJJJJKK.....",
    ".........KKOOJIIIIIVVVVVVVVVJJJJJJJJJJqKK.....",
    "........KKOJJJJJJJJJJJJVVVJJJJJJJJJJHHqKK.....",
    "........KKJJJJJJJJJJJJJJJKDDDDDDDDDHHHqKK.....",
    "........KKJJJJJJJJJJJJJJJKJJJJJJJJHHHHqKK.....",
    "........KKHJJJJJJJJJJJJJqKHJJJJJJJHHqqqKK.....",
    "........KKHJJJJJJJJJJJHHqKHHHHHHHHHHqqKK......",
    "........KKHJDDDDDDDDDHHHqKKHHHHHHHHHKKK.......",
    "........KKHJJJJJJJJJHHHHqKKKKKKKKKKKKK........",
    "........KKHHHJJJJJJJHHqqqKKKKKKKKKKK..........",
    ".........KKHHHHHHHHHHHqqKK....................",
    "..........KKKHHHHHHHHHKKK.....................",
    "...........KKKKKKKKKKKKK......................",
    ".............KKKKKKKKK........................"
  ] };
  const satchel = { x: 11, y: 28, rows: [
    ".......................KKKKK...",
    "...................KKKKMMMMMKK.",
    "...............KKKKMMMMMMMPPRRK",
    "..........KKKKKMMMMMMMPPPPPPRRK",
    "......KKKKMMMMMMMMPPPPPPPPRRRRK",
    ".KKKKKMMMMMMMPPPPPPPPPRRRRRRRRK",
    "KMMMMMMMMPPPPPPPPPRRRRRRRRRRRRK",
    "KMMMRPPPPPPPPRRRRRWWRRRRRRRRRRK",
    "KMMMRPPPPRRRRRRWWWWWRRRRRRRRRRK",
    "KMMMRRRRRRRRRRRWWWWWRRRRRRGGGRK",
    "KMMMRRRRRRRRRRRWWWWWRRWWRRGGGMK",
    "KMMMRRRRRRRRRRRWWWWWWWWWMMGGGMK",
    "KMMMRRRRRRRRRWWWWWWWWWWWMMGGGMK",
    "KMMMRRRRRRRWWWWWWWWWWWWWRRREEMK",
    "KMMMRRGGGMMWWWWWWWWWWWRRRRREEMK",
    "KMMMMMGGGMMWWWWWWWWWRRRRRRREEMK",
    "KMMMMMGGGRRWWRRWWWWWRRRRRRREEMK",
    "KMMMMEGGGRRRRRRWWWWWRRRRRRREEMK",
    "KMMMMEERRRRRRRRWWWWWRRRRRREEEMK",
    "KMMMMEERRRRRRRRWWWRRRREEEEMMMMK",
    "KMMMMEERRRRRRRRRRREEEEMMMMKKKK.",
    "KMMMMEERRRRRREEEEEMMMMKKKK.....",
    "KMMMMEERREEEEMMMMMKKKK.........",
    "KMMMMEEEEMMMMKKKKK.............",
    ".KKMMMMMMKKKK..................",
    "...KKKKKK......................"
  ] };
  const roll = { x: 20, y: 19, rows: [
    "...........KKKKKK....",
    ".......KKKKCCCCSSK...",
    ".....KKCCCCWWWWCSSK..",
    "...KKCCWWWWWWWWWCSSK.",
    "..KWWWWWASWWWWWWCSSBK",
    ".KWWWBBBAASWWWWWCASBK",
    ".KWBBCCCBBAWWWWCASSBK",
    "KWWBBBBCCBSSWCCAASSBK",
    "KWBCCCCBCCBSCAAASSBBK",
    "KABCBBCBCCBSAASSSBBK.",
    "KABCCCCBCCBBSSSBBBK..",
    "KAABCCCCCBBBBBBBBK...",
    ".KSBBCCCBBBBBBBKK....",
    ".KSSSBBBBBBKKKK......",
    "..KBBBBBBBK..........",
    "...KKKKKKK..........."
  ] };
  const hand = { x: 33, y: 26, rows: [
    "...KKKKKK.....",
    "..KFFttttKK...",
    ".KFFFFtFtttK..",
    "KtFFFttHFtttK.",
    "KtFFttsHttttsK",
    "KstttssHttttsK",
    ".KssssHtttttsK",
    ".KtHHHtttttsHK",
    ".KttttttttssHK",
    "..KtttttssHHK.",
    "...KssssHHHK..",
    "....KKHHHKK...",
    "......KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 56;
    const lift=pulse(t,4,16,42,51),pull=pulse(t,14,25,32,44);
    const h=Math.round((1-lift)*12),x=Math.round(12*pull);
    paint(medic);
    if(lift>0){
      stroke(31,33,40+x,31+h,9,"K");
      stroke(31,33,40+x,31+h,7,"N");
      stroke(33,30+h,40+x,30+h,7,"B");
      stroke(33,29+h,40+x,29+h,5,"W");
      paint(roll,5,h+2);
    }
    paint(satchel,0,3);
    paint(hand,x,h-1);
    return canvas;
  };
})();
return fieldmedic_iso;
},
function(){
const flyingclog_iso = (() => {
  // さまよう木靴　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", T: "#ea9647", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const eyes = { x: 8, y: 2, rows: [
    "......................KKK........",
    "...................KKKdccKKK.....",
    "........KKK.......KddddddcccK....",
    ".....KKKdccKKK...KddnnndddccbK...",
    "....KddddddcccK.KdnWWWnnndcccbK..",
    "...KddnnndddccbKKnWWWWWnnncccbK..",
    "..KdnWWWnnndcccbKWWWWWWWnnKKKbbK.",
    "..KnWWWWWnnncccbKnWWWWWnnKKKKKbK.",
    ".KdWWWWWWWnnKKKbbKnWWWnnKKWWWKKaK",
    ".KdnWWWWWnnKKKKKbKnnnnnnKKWWWKKaK",
    "KcdnnWWWnnKKWWWKKaKnnnnnKKWWWKKaK",
    "KcdnnnnnnnKKWWWKKaKdnnncKKKKKKKaK",
    "KccdnnnnnnKKWWWKKaKcccccKKKKKKKaK",
    "KccccdnnncKKKKKKKaKcccccKKZZZKKK.",
    "KbccccccccKKKKKKKaKcccccKZZZZZKK.",
    ".KccccccccKKZZZKKKbbbbbbbKZZZKK..",
    ".KbcccccccKZZZZZKKbbbbbbbbKKKaK..",
    "..KbbbbbbbbKZZZKKKabbbbbaaaaaK...",
    "..KbbbbbbbbbKKKaK.KaaaaaaaaaK....",
    "...KabbbbbaaaaaK...KKDaaaDKK.....",
    "....KaaaaaaaaaK.....KDDDDDK......",
    ".....KKDaaaDKK......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK.......KDDDDDK......",
    "......KDDDDDK........KKKKK.......",
    "......KDDDDDK....................",
    ".......KKKKK....................."
  ] };
  const clog = { x: 5, y: 19, rows: [
    ".............................KKKKKK...................",
    ".........................KKKKGYHHHHKKK................",
    ".KKKK..................KKYYYHHHYYYYHHHK...............",
    "KHTTHKK........KKKKKKKKYYYHHYYIIIYYYYGHK..............",
    "KHGGHHHKKKKKKKKHHHHHHHHHHHYYIIIIIIIIYYGHK.............",
    "KHGGGHHHHHHHHHHHHHHHHHHHYYYIIIIIIIIIIIYGHK............",
    "KHGGGYYHJHHJJJHHHHHHHHHYYIIIIIIIIIIIIIIYYHK...........",
    "KHGGGGYYHHHHHHHHHHHHHHYYIIIIIIIIIIIIIIIIIHK.........K.",
    "KHTGGGYYYYHHHHHHHHHHHYYYYYYIIIIIIIIIIIIIIIHK.......KHK",
    "KHTGGGGYYYYYYYYHHHHHYYYYYYYYYYYIIIIIIIIIIYYHK.....KHHK",
    "KHTGGTTTGGGGYYYYYYYYYYYYYYYYYYYYYIIIIIIIYYYYHK...KHHHK",
    ".KJGGGGGTTTTTTGGGGGGYYYYYYYYYYYYYYYYIIYYYYYYYHK..KHGHK",
    ".KHGGGGGGGGGGGTTTTGGGGGGGYYYYYYYYYYYYYYYYYYYYYGKKYYTHK",
    ".KHGGGGGGGGGGGGGGGTTTTGGGGYYYYYYYYYYYYYYYYYYYYYYYYGHHK",
    ".KHTGGGGGGYYYGGGGGGGGGTTTGGYYYYYYYYYYYYYYYYYYYYYGGTHHK",
    ".KHTGGOOGGGGGYYYYGGGGGGGGTTGYYYYYYYYYYYYYYYYYYYGGTTHHK",
    ".KHTGGGGOOOGGGGGGYYYYYYYYYGTGGYYYYYYYYYYYYYYYYGGITTHHK",
    ".KHTGGGGGGGOOOOGGGGGGGGGGGGGTGGYYYYYYYYYYYYYGGGITTHHK.",
    ".KHTTTGGGGGGGGGOOOGGGGGGGGGGGTTGYYYYYYGGGGGGGGITTTHHK.",
    ".KHTTTTTTGGGGGGGGGOOOOOGGGGGGGGTTTTTGGGGGGGGGITTTTHK..",
    ".KHHJTTJJTTTGGGGGGGGGGGOOOOGGGGGGGGGTTTTTGGIIGTTTHHK..",
    "..KHJJJTTJJTTTTGGGGOOGGGGGGOOGGGGGGGGGGIIIIGGTTJTHK...",
    "..KHHHJJJJTJJJTTTTGGGOOGGGGGGOOGGGGGGIIGGGTTTTJTHHK...",
    "..KHHHHHJJJJJTJJTTTTTTGOOGGGOOGGGGGGGGTTTTTTJJHHHK....",
    "...KKHHHHHHJJJJTJJJTTTTTTOOOGGGGGGTTTTTTTTTJJJHHK.....",
    ".....KKKHHHHHJJJJJTJJJTTTTTTTTTTTTTTTTTTTTJJJHHK......",
    "........KKHHHHHHJJJJJTJJTTTTTTTTTTTTTTTTJJJHHHK.......",
    "..........KKKHHHHHJJJJJTJJJJJJJJJJJJJJJJJHHHHK........",
    ".............KKKHHHHHJJJJJTTTTTJJJJJJJJHHHHHK.........",
    "................KKKHHHHJJJJJJJJJJJJJJHHHHHHK..........",
    "...................KKHHHHHHHHJJJJJJHHHHHHHK...........",
    ".....................KKKHHHHHHHHHHKKKKKKKK............",
    "........................KKKKKKKKKK...................."
  ] };
  const aft = { x: -3, y: 13, rows: [
    "........KKKKK...........",
    ".......KBBBBBK..........",
    "......KBWWWAABK.........",
    ".....KBBWWWWAABK........",
    ".....KBCWWWWAABBK.......",
    ".....KBBCWWWWAABK.......",
    ".....KBBBBBWWAABBK......",
    "....KBWWWAABWWAABK......",
    "...KBBWWWWAABWAABBK.....",
    "...KBCWWWWWAABWAABK.....",
    "...KBBCWWWWWAABBABBK....",
    "...KBBACWWWWWWAABABK....",
    "..KBBBBBBBWWWWWAABBBK...",
    ".KBWWWWWAABBBBBBCCCBK...",
    "KBBWWWWWWWWWWWWWWWWCCK..",
    "KBCWWWWWWWWWWWWWWWWCCAK.",
    "KBBCCCWWWWWWCWWWWWWCCABK",
    "KBBACCCCCCCCCWWWWWCCCABK",
    "KBBBBBACCCCCCWWWWCCCCABK",
    ".KBBBBBBBBBBCCCCCCCCAABK",
    "..KBBBBBBBBBACCCCCAAABBK",
    "...KKKBBBBBBBAAAAAAABBK.",
    "......KKKKKKBBBAABBBBK..",
    "............KKKKBBBKK...",
    "................KKK....."
  ] };
  const fore = { x: 35, y: 7, rows: [
    "...........KKKKK........",
    "..........KBBBBBK.......",
    ".........KBWWWAABK......",
    "........KBWWWWAABBK.....",
    ".......KBBWWWWCABBK.....",
    ".......KBWWWWCAABBK.....",
    "......KBBWWWWBBBBBK.....",
    "......KBWWWWBWWWAABK....",
    ".....KBBWWWBWWWWAABBK...",
    ".....KBWWWBWWWWWCABBK...",
    "....KBBWBBWWWWWCAABBK...",
    "....KBWBWWWWWWCAAABBK...",
    "...KBBBWWWWWWCBBBBBBBK..",
    "...KBCCCBBBBBBWWWWWAABK.",
    "..KWWWWWCCWWWWWWWWWAABBK",
    ".KWWWWWWCCAWWWWWWWWCABBK",
    "KCWWWWWWCCABWWWWCCCAABBK",
    "KCWWWWWCCCABCCCCCCAAABBK",
    "KCWWWWCCCCABCCCAAABBBBBK",
    "KCCCCCCCCAABBBBBBBBBBBK.",
    "KACCCCCAAABBBBBBBBBBBK..",
    ".KAAAAAAABBBBBBBBBKKK...",
    "..KBAABBBBBBKKKKKK......",
    "...KKBBBKKKK............",
    ".....KKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const lift=pulse(t,6,16,32,44),kick=pulse(t,2,6,7,13);
    const y=-Math.round(7*lift),beat=Math.sin(t*Math.PI/4)*lift;
    turn(fore,41,25,-.45*beat*180/Math.PI,0,y,true);
    paint(eyes,0,y-Math.round(5*kick+beat));
    turn(clog,48,43,.12*kick*180/Math.PI,0,y,true);
    turn(aft,14,31,.61*beat*180/Math.PI,0,y-Math.round(4*kick),true);
    return canvas;
  };
})();
return flyingclog_iso;
},
function(){
const fiddlercrab_iso = (() => {
  // 潮だまりのシオマネキ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", r: "#de4180"
  };
  const legs = { x: 2, y: 31, rows: [
    "..............................KKK................",
    ".............................KJJJKK..............",
    "..............KKKK.........KKHTIJJJKK............",
    "............KKJJJJK.......KJKHJTIIJJJKK..........",
    "..........KKJJTIIJHKKK...KHTKHHJJTIIJJJKK........",
    "........KKJJTIIJJJKJJJK.KKHJTKHHHJJTIIJJJK.......",
    "......KKJJTIIJJJHKJTIJHKHKHHJTKHHHHJJTIIJJK......",
    ".....KJJTIIJJJHHKJTIJJHKHTKHHJTKKHHHHJJTIJJK.....",
    "....KJTIIJJJHHHKJTIJJHHKHTIKHHJTIKKHHHHJTJJHK....",
    "...KHTJJJJHHHHKHTIJJHHKKHTIJKHHJTIJKKHHHTJJJK....",
    "...KJTJJHHHHKKKJTIJHHK.KJTIJHKHHJTIJJKKHJTJJJK...",
    "..KHTJJJHHKK.KJTIJJHK.KHTIJJHKKHHJTJJJKHHJTJJJK..",
    "..KJTJJHHK..KJTIJJHHK.KHTIJHHK.KHHJTJJJKHHJTJJHK.",
    ".KHTJJJHK..KHTIJJHHK..KHTIJHK...KHHJTJJHKHHTJJJK.",
    ".KJTJJHHK..KJTJJHHK...KHTIJJK....KHHTJJJKKHJTJJHK",
    "KHTJJJHK..KHTJJJHK....KHJTJJHK....KHJTJJJKHHJJJHK",
    "KHJJJHHK..KHTJJHHK....KHHTJJJK....KHHJTJJJKHHHHHK",
    "KHHHHHK...KHTJJHK......KHJTJJHK....KHHJTJJHKHHHK.",
    ".KHHHK....KJTJJHK......KHHTJJJK.....KHHJJJHKKKK..",
    "..KKK....KHTJJJHK.......KHJTJJHK.....KHHHHHK.....",
    ".........KHTJJHHK.......KHHTJJJK......KHHHK......",
    ".........KHJJJHK.........KHJTJJHK......KKK.......",
    ".........KHHHHHK.........KHHJJJHK................",
    "..........KHHHK...........KHHHHHK................",
    "...........KKK.............KHHHK.................",
    "............................KKK.................."
  ] };
  const crab = { x: 4, y: 9, rows: [
    "......................KKK............",
    "....................KKKKKKK..........",
    "...................KKKFFIKKK.........",
    ".........KKK......KKFFFFFIIKK........",
    ".......KKKKKKK...KKFFFFFFIITKK.......",
    "......KKKFFIKKK..KKFFFFKKKITKK.......",
    ".....KKFFFFFIIKKKKIFFFKKWWKTHKK......",
    "....KKFFFFFFIITKKKIFFFKKWWKTHKK......",
    "....KKFFFFKKKITKKKIFFFKKKKKTHKK......",
    "...KKIFFFKKWWKTHKKIIIIKHHHKTHKK......",
    "...KKIFFFKKWWKTHKKTIIIIKKKTHHKK......",
    "...KKIFFFKKKKKTHKKKTIIITTTHHKK.......",
    "...KKIIIIKHHHKTHKKKTTTTTTHHHKK.......",
    "...KKTIIIIKKKTHHKKKKHTTHHHHKK........",
    "....KKTIIITTTHHKFIIIKHHHHJHKK........",
    "....KKTTTTTTHHHKFFFFIKHIJJHKKK.......",
    ".....KKHTTHHHHKFFFFFFKHIJJHKTTKK.....",
    "....KIFKHHHHJHKFFFFFFKHJJJHKTTTJK....",
    "...KIFFFKHIJJHKFFFIIIKHHHHHKITTTJK...",
    "..KIFFFFKHIJJHKIIIIIIIKHHHKIITTTJJK..",
    ".KIIFFFFKHJJJHKIIIIIIIIKKKIIIIITTJJK.",
    ".KIFFFFFKHHHHHKIIIIIIIIIIIIIIIIITJJK.",
    "KIIFFFFIIKHHHKIIIIIIIIIIIIIIIIIITJJHK",
    "KIIIFIIIIIKKKIIIIIIIIIIIIIIIIIIIIJJHK",
    "KIIIIIIIIIIIIIIIIIIIIIIIIIIIPPPPIJJHK",
    "KIIIIIIIIIIIIIIIIIIIIIIIIIIIPPPPIIJHK",
    "KIIIIIIIIIIIIPPPPIIIIIIIIIIIIIIIIJHHK",
    "KTIIIIIIIIIIIPPPPIIIMIIIIIMIIIIJJHHHK",
    "KTTIIIIIIIIIIIIIIIIIIMrrrMIIIIJJJHHHK",
    ".KTTTTIIIIIIIIIIIIIIIIIMIIIIJJJJHHHK.",
    ".KJTTTTTTTTTTIIIIIIIIIIIIJJJJJHHHHHK.",
    "..KJTTTTTTTTTTTTTIIIITJJJJJJJHHHHHK..",
    "...KJJTTTTTTTTTTTTTJJJJJJJJHHHHHHK...",
    "....KJJJJJJJJJJJJJJJJJJJJHHHHHHHK....",
    ".....KKHJJJJJJJJJJJJJJHHHHHHHHKK.....",
    ".......KKHHHHJJHHHHHHHHHHHHHKK.......",
    ".........KKKHHHHHHHHHHHHHKKK.........",
    "............KKKKKKKKKKKKK............"
  ] };
  const little = { x: -2, y: 19, rows: [
    "..K................",
    ".KMK...............",
    ".KMMK..............",
    ".KMMK......K.......",
    ".KMRMK....KMK......",
    ".KMRRMK..KMMMK.....",
    "KMMRRRK..KMMMK.....",
    "KMMRRRMKKMRMMMK....",
    "KMMRPRRMRRRRMMK....",
    "KMMMRPRRRRRRMK.....",
    ".KMMRRPPPRRMMK.....",
    "..KMMRRRRRMMK......",
    "..KMMMMRRMMK.......",
    "...KMMMMMMMKKK.....",
    "....KHTMMMJJJJKK...",
    "....KHTTTTTTTJJJKK.",
    ".....KHTTTTTTTTJJHK",
    ".....KHHJTTTTTTTJJK",
    ".....KHHHHJJJTTJJHK",
    "......KKHHHHHHJJHHK",
    "........KKKKHHHHHHK",
    "............KKKKKK."
  ] };
  const great = { x: 31, y: 1, rows: [
    "..............KK.............",
    ".............KMMKK...........",
    "..............KMMMKK.........",
    "..............KMEMMMKK.......",
    "...............KMEEMMMK......",
    "...............KMPEEMMMK.....",
    "................KMPEEMMMK....",
    ".......KK.......KMEPPEEMK....",
    "....KKKMMK......KMEEEPEEMK...",
    "...KMMMMMMKK....KMEEREPEEMK..",
    "...KMEEEEEMMKKKKKKEERRPEEMMK.",
    "..KMMRRRREMMMPPPRRMERRRPEEMK.",
    "..KMERWRREEMMPPPPPMERRWWEEMMK",
    ".KMMEPWRRREMMPPPPPMERRWWPEEMK",
    ".KMEEPRWRREMMMPPMMMERRWWPEEMK",
    ".KMEEPRWRREMMMMMMEEERRWWEEEMK",
    "..KMEPRRRRREMMMEEERRRRRREEEMK",
    "..KMERPRRRREMEEERRRRRRRREEEMK",
    "..KMERPRRRREEERRRRRRRRRRREEMK",
    "...KERPRRRRRRRRRRRRRRRRRREEMK",
    "...KMRPRRRRRRRRRRRRRRRRRREMMK",
    "...KMERPRRRRPPPPPRRRRRRRREMMK",
    "...KRMRRPRRRPPPPPRRRRRRRREMMK",
    "...KRMRRRPPPPPPPPRRRRRRREEMMK",
    "...KRRMRRRRRRRRRRRRRRRREEEMMK",
    "...KRRRRRRRRRRRRRRRRRREEEEMK.",
    "...KERRRRRRRRRRRRRRRREEEEMMK.",
    "....KERRRERRRRRRRRREEEEMMMK..",
    "....KEEERMEERRREEEEEEEMMMMK..",
    ".....KEEEEEEEEEEEEEEMMMMMK...",
    "......KEEEEEEEEEMMMMMMMMK....",
    ".......KMEEEMMMMMMMMMMMK.....",
    ".....KKIIMMMMMMMMMMMMMK......",
    "...KKIIIIIIMMMMMMMMMKK.......",
    "..KIIIIIIIITTTJJHKKK.........",
    ".KIIIIIIITTTTJJHHK...........",
    "KTIIIIITTTTJJHHHK............",
    "KTIIITTTTJJHHHHK.............",
    "KTTTTTTJJHHHHKK..............",
    "KHTTTJJHHHHKK................",
    "KHHHJHHHHKK..................",
    ".KHHHHHKK....................",
    "..KKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const wave=pulse(t,6,17,31,47);
    paint(legs);
    paint(crab);
    turn(little,13,37,.26*Math.sin(t*Math.PI/6.75)*180/Math.PI,4,1,true);
    stroke(34,38,34+Math.round(12*wave),38-Math.round(4*wave),6,"H");
    stroke(34,37,34+Math.round(12*wave),37-Math.round(4*wave),4,"T");
    turn(great,35,39,(.29-.8*wave)*180/Math.PI,-3+Math.round(15*wave),-Math.round(4*wave),true);
    return canvas;
  };
})();
return fiddlercrab_iso;
},
function(){
const eyepatch_iso = (() => {
  // 海賊の眼帯　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    q: "#363047"
  };
  const patch = { x: 1, y: 11, rows: [
    "......................................KKKK........",
    "................................KKKKKKKKKKKK......",
    "..........................KKKKKKKKKKKKKKKKKKKK....",
    "....................KKKKKKKKKKKKKKKKKKKKqqqqKKK...",
    "..............KKKKKKKKKKKKKKKKKKKKqqqqqDDDDqqqKK..",
    "........KKKKKKKKKKKKKKKKKKKKqqqqDBBBBBBBDDDDqqqqK.",
    "....KKKKKKKKKKKKKKKKKKqqqqDBBBBBBBBBBBBBBBBBBDqqqK",
    "...KKKKKKKKKKKKKqqqDDBBBBBBBBBBBBBBBBBBBBBDDDDDqqK",
    "..KKKKKKKKqqDDDBBBBBBBBBBKKKKKBBBBBBBBDDDDDDDDDqqK",
    ".KKKKKqqDDDBBBBBBBBSSSKKKWWWWWKKKBDDDDDDDDDDDDDqqK",
    "KKKKKqqDDBBBBSSSSSSBKKWWWWWWWWWWAKKDDDDDDDDDDDDqqK",
    "KKKKqqDDBSSSSBBBBBBKWWWWWWWWWWWWWAAKDDDDDDDDDDDqqK",
    "KKKqqDBBSBBBBBBBBBKWWWWWWWWWWWWWWWAAKDDDDDDDDDDqqK",
    "KKKqDBBBSBBBBBBBBKWWWWWWWWWWWWWWWWAASKDDDDDDDDDqqK",
    ".KKqDBBSBBBBBBDDKWWWWWWWWWWWWWWWKKKAASKDDDDDDDqqqK",
    ".KKqqDSBBBBDDDDDKWWWWWWWWWWWWWWKKKKKASKDDDDDDDqqqK",
    ".KKKqDBBBBBDDDDKWWWWWKKKWWWWCCKKKKKKKCBKDDDqDDqqqK",
    ".KKKqDBBBBDDDDDKWCCKKKKKKKCCCCKKKKKKKSBKDDDqDDqqqK",
    ".KKKqDBBBBDDDDDKWCCKKKKKKKCCCCKKKKKKKSBKDDqDDDqqqK",
    ".KKKqqDBBDDDDqDKACCKKKKKKKCCCCCKKKKKSSBKDDqDDDqqqK",
    ".KKKqqDBBDDDDqDKACCKKKKKKKCCCCCCKKKSSSBKDqDDDDqqqK",
    "..KKqqDBDDDDDDqDKACKKKKKKKCCDCCCCCSSSBKWKqDDDDqqqK",
    "..KKqqDDDDDDDDqDKACCCKKKCCCDDCCCCCSSSBKWWWDDDqqqqK",
    "..KKKqqDBDDDDDCCCKCCCCCCCCCDDDCCCSSSSKWWWWDDDqqqK.",
    "..KKKqqDDBDDDCCCCKCCCCCCCCDDDDCCSSSSKWWWWWDDqqqqK.",
    "..KKKqqDDBDDDCCCCCKCCCCCCCCCCCCSSSBKAAKWKDDDqqqK..",
    "...KKqqDDDBDDCCCCCAKKCCCCCCCCCSSSSKAKKKqDDDqqqqK..",
    "...KKqqqDDBDDDCCCAAAKCCCCCCCCKSSSSKKKDDqDDDqqqK...",
    "....KKqqDDDBDDDDKKKKAKCCCKCCCKSSSKKDDDqDDDqqqqK...",
    "....KKqqqDDBDDDDDqDKKKCCCKCCSKSSSKKKDDqDDDqqqK....",
    ".....KKqqDDDBDDDDDKKKKCCCKCCSSSKKAAKWKDDDqqqqK....",
    ".....KKqqqDDBDDDCCCAAAKKKKKKKKKAAAWWWWWDDqqqK.....",
    "......KKqqqDDBDCCCCCAAAKKKDDKKKKAAWWWWWDqqqqK.....",
    "......KKqqqDDDBCCCCCAKKKDDDDDDDKKKWWWWWDqqqK......",
    ".......KKqqqDDDCCCCCKKqqqqDDDDqqDDKKWKDqqqqK......",
    "........KqqqqDDDCCCKDDDDDDqqqqDDDDBBDDqqqqK.......",
    ".........KqqqDDDDDBDDDDDDDDDDDDDDBDDDqqqqK........",
    "..........KqqqDDDDDBBDDDDDDDDDDBBDDqqqqqK.........",
    "...........KqqqqDDDDDBBBBDDDDBBDDDqqqqqK..........",
    "............KqqqqqDDDDDDDBBBBDDDDqqqqKK...........",
    ".............KKqqqqqDDDDDDDDDDDqqqqqK.............",
    "...............KqqqqqqDDDDDDDqqqqqqK..............",
    "................KqqqqqqqDDDqqqqqqqK...............",
    ".................KKqqqqqqqqqqqqqKK................",
    "...................KKKKqqqqqKKKK..................",
    ".......................KKKKK......................"
  ] };
  const clasp = { x: 42, y: 11, rows: [
    "............KK.",
    ".........KKKYHK",
    ".....KKKKYYYYHK",
    "..KKKYYYYYYYGHK",
    ".KGYYYYYYGGGGHK",
    "KHWWYGGGGDDGGHK",
    "KHWWGDDDDDDGGGK",
    "KHWWDDDDDGGGGGK",
    "KHWWDDGGGGGGGHK",
    "KHGGDDGGGDDGGHK",
    "KHGGDDDDDDDGGHK",
    "KHGGDDDDDGGGGHK",
    "KHGGDGGGGGGGHHK",
    "KHGGGGGGGHHHHHK",
    "KHGGGHHHHHHHKK.",
    "KHHHHHHHHKKK...",
    "KHHHHKKKK......",
    "KHKKK..........",
    ".K............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const latched=pulse(t,5,18,51,58),arc=Math.round(35+26*latched);
    for(const [radius,color] of [[4,"K"],[3,"D"],[1,"B"]]){
      for(let j=0;j<=arc;j++){
        const a=Math.PI+j*.055;
        const x=26+Math.round(Math.cos(a)*24);
        const y=21+Math.round(Math.sin(a)*(11+7*latched)-Math.cos(a)*4);
        disc(color,x,y,radius);
      }
    }
    paint(patch);
    paint(clasp,Math.round(4*(1-latched)),-Math.round(9*(1-latched)));
    for(const [x,y,start] of [[23,30,19],[34,28,26],[23,30,33],[34,28,40]]){
      if(t>=start&&t<start+7){
        disc("E",x,y,2);
        disc("R",x,y,1);
        dot(x+1,y-1,"W");
      }
    }
    return canvas;
  };
})();
return eyepatch_iso;
},
function(){
const anmitsu_iso = (() => {
  // 抹茶のあんみつ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a", H: "#733828",
    c: "#258ee8", m: "#981859", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", d: "#64ceff",
    J: "#aa5128", j: "#482333", n: "#bcf4ff", r: "#de4180",
    Q: "#0b5263"
  };
  const dessert = { x: -1, y: 4, rows: [
    "................................KKKKKKKKK....................",
    "..............................KKVVVVVVVVVKK..................",
    "............................KKVVUUUUUUUUUVVKK................",
    "...........................KVVLLLLLLLUUUUUUVVK...............",
    "..........................KVLLLLLLLLLLUUUUUUUVK..............",
    ".........................KVLLLLLLLLLLLLUUUUUUUVK.............",
    ".............KKKKKKKKK..KVLLLLLLLLLLLLLUUUUUUUUVK............",
    "...........KKmmrmmmmmMKKVLLLLLLYYYYLLLLUUUUUUUUUVK...........",
    "..........KmrrrrrrmmmmMVULLLLLYLLLLLLLLUUUUUUUUUNVK..........",
    ".........KrrrrrrrmmrrmVULLLLYYLLLLLLLLLUUUUUUUUUNNVK.........",
    "........KrmmmmMrrmmmmMVULLLYLLLLLLLLLLUUUUUUUUUUNNVK.........",
    ".......KrmmrrmMMrMMMMMVULLLLLLLLLLLLLLLLLUUUUUUUNNVK.........",
    "......KmrmmmmMMjrrjMjVUULLLLLLLLLLLLLULLLUUUUUUUNNVVK........",
    ".....KmrrMMMmmmmMrrmmVUUULLLLLLLLLLUUUUUUUUUUUUUNNVVK........",
    ".....KmrrrjmmrrmMMmmmVUUUULLLLLLLLUUUUUUUUUUUUUNNNVVK........",
    ".....KmmmmMmmmmMMjmmmVUUUUUUUUUUUUUUUUUUUUUUUUUBBBBBKK.......",
    "....KmmrrmMMMMMMjjmMMVUUUUUUUUUUUUUUUUUUUUUUUBBWWWWWBBK......",
    "....KmmmmMMjjMjjjmmmjVUUUUUUUUUUUUUUUUUUUUUUBWWWWWWWWABK.....",
    "....KMMMMMjBBBBBmmmmMVUUUUUUUUUUUUUUUUUUUUUUBWWWWWWWWCBnK....",
    "...KnWjMjBBWWWWWBBrmMMVUUUUUUUUUUUUUUUUUUUUBWWWWWWWWWCABnK...",
    "..KnWWMMBWWWWWWWWABMMjVUUUUUUUUUUUUUUUUUUUNBWWWWWWWWCCABWnK..",
    ".KnWWWMMBWWWWWWWWCBMjjVNUUNUUUUUUUUUUUUUUPRRWWWWWWWWCCABWWnK.",
    ".KnWWSWBWWWWWWWWWCABjBBBBBUNNUUUUUUUUUUPPPPPRRWWWWCCCASBWWnK.",
    "KnnWWSABWWWWWWWWCCABBWWWWWBBUNUBBBBBUNPPPPPPPRRWCCCCAASBWWnnK",
    "KnnWWSABWWWWWWWWCCBWWWWWWWWABBBWWWWWBPPWWWPPRRRECCAAASBjWWnnK",
    "KnnWWSBBWWWWWWCCCABWWWWWWWWCBWWWWWWWRPPWWWPPRRREMAASSSBSWWnnK",
    "KQnWWSBBCCWWCCCCABWWWWWWWWWCBWWWWWWWRPPPPPPRRRREMSSSBBCWSWnQK",
    "KQnWWWSSBCCCCCAAABWWWWWWWWCBWWWWWWWWRPPPPPRRRREEMBBBCWWASWnQK",
    ".KQnWWWjBAAAAAASSBWWWWWWWWCBWWWWWWWWRRRRRRRRREEEMAWWWAAASnQK.",
    ".KQQnWWWjBBSSSSSBBWWWWWWCCCBWWWWWWWWERRRRRRREEEMMAACAAABSQQK.",
    "..KQQnWWWjjBBBBBBBCCWWCCCCABWWWWWWCCCERRRREEEEMMBBACABBBWQK..",
    "...KQQnnWWWjjSSBBBBCCCCCAAABCCWWCCCCAAEEEEEEEMMSBBBBBBWWQK...",
    "....KQQnnWWWWjjSSBBAAAAAASSSBCCCCCAAASBMEEMMMMjjSSBBWWSQQK...",
    ".....KQQQnnnWWWWjSSBBSSSSSBBBAAAAAASSSBjjMMMjWWWWnWWSQdcK....",
    "......KQcQQnnnWWWWWWWBBBBBBBBBBSSSSSBBjjWWWWWWWnWWQQddcQK....",
    "......KQQcWQQQnnWWWWWWWWSSSBBBBBBBBBWWWWWWWnnWWWQQddddcQK....",
    "......KQQQcWddQQQQnWWWWWWWWWWBBBSSWWnnnnWWWWWQQAAddddccK.....",
    ".......KQQcWdddAAQQQQQQQQnnnnWWWWWWWWWWWQQQQAAAAAddddcQK.....",
    ".......KQQQcWddAAAAAAAAQQQQQQQQQQQQQQQAAAAAAAAAAddddccQK.....",
    "........KQQcWdddAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAddddcQK......",
    "........KQQQcWddAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdddccQK......",
    ".........KQQccWWdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdddccQK.......",
    "..........KQQccdWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAndccQK........",
    "..........KQQcccdWWAAAAAAAAAAAAAAAAAAAAAAAAAAdncccQK.........",
    "...........KQQcccddWAAAAAAAAAAAAAAAAAAAAAAAdnncccQQK.........",
    "............KQQcccddddAAAAAAAAAAAAAAAAAAdnnndccQQQK..........",
    ".............KQQQcccdddnnnnnnAAAAAAAAnnnndccccQQQK...........",
    ".............KdnQQQcccccdddddnnnnnnnndcccccccQQQQK...........",
    ".............KddnnQQQcccccccdddddcQQQQQQQQQQQQnQQK...........",
    ".............KcdnnnnQQQQQQQQQQQQQQQQQQQQQQQnnccQQK...........",
    ".............KccnnnnnnQQQQQQQQQQQQQQQQQQnnnccccQQK...........",
    "..............KccdnnnnnnnnnnnnnnnnnnnndddddccQQQK............",
    "...............KcdddnnnnnnnnnnnnnnnnnddddddQQQQK.............",
    "................KKdddddddnnnnnnnnnnnndccccQQQKK..............",
    "..................KKdddddddddddddddddcccccQKK................",
    "....................KKKKKddddddddddddcKKKKK..................",
    ".........................KKKKKKKKKKKKK......................."
  ] };
  const syrup = { x: 9, y: 22, rows: [
    "......HHH...................",
    ".....HHHHH..................",
    "...HHHHTHHHH........HHHH....",
    "..HHHTTHTTHHH......HHHHHHHH.",
    ".HHTTHHjHHHHHH....HHHHHHHHHj",
    "jHTHHjjjjjHHHHH..jHJHHHHHHHj",
    "jHHHjjj.jjjHHHHj.HJHHjjjjjjj",
    "jjjjj.....jjHHHHJJHHHjjjjjj.",
    ".jjj.......jHHHJHHHHjj......",
    "...........jjHHHHHHjj.......",
    "............jjjjjjjj........",
    ".............jjjjjj........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    paint(dessert);
    const coat=pulse(t,9,26,48,61);
    if(coat>0) stretch(syrup,11,28,coat,1);
    if(t<32){
      const x=11+Math.round(coat*23);
      const y=Math.round(Math.min(1,t/10)**2*27);
      const top=2+Math.max(0,t-23)*3;
      stroke(x,top,x,y,4,"j");
      stroke(x-1,top,x-1,y,1,"J");
      disc("H",x,y,2);
    }
    if(t>25&&t<53){
      const y=Math.min(38,31+Math.floor((t-26)/2));
      stroke(23,31,23,y,3,"j");
      disc("H",23,y,2);
      dot(22,y-1,"T");
    }
    return canvas;
  };
})();
return anmitsu_iso;
},
function(){
const windsurf_iso = (() => {
  // 水上のヨットボード　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#84e3ffcc", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", a: "#202e63",
    d: "#64ceff", I: "#fff7bc", Q: "#0b5263"
  };
  const sail = { x: 4, y: -1, rows: [
    ".....................KKK....................",
    "....................KDDDK...................",
    "...................KMDDDMK..................",
    "..................KMMCDDRK..................",
    "..................KMPCDDRMK.................",
    ".................KMPRCDDRRK.................",
    "................KMMPRCDDRRMK................",
    "...............KMMPRACDDRRRK................",
    "...............KMPRRACDDRRRMK...............",
    "..............KMPRRAACDDRRRRK...............",
    ".............KMRPRAAACDDRRRRMK..............",
    "............KMMPRAAACCDDARRRMK..............",
    "............KMPRRAACACDDARRRRK..............",
    "...........KMPRRAAACACDDAARRRMK.............",
    "..........KMRPRAAACAACDDAARRRRK.............",
    ".........KMMPRRAACAAACDDAAARRRMK............",
    "........KMMPRRAAACAAACDDAAARRRRK............",
    "........KMPRRAAACAAAACDDAAAARRRMK...........",
    ".......KMRPRRAAAAAAAACDDAAAARRRRK...........",
    "......KMRPRRRRRRAAAAACDDAAAAARRRK...........",
    ".....KMMPRRRRRRRRRRAACDDAAAAARRRMK..........",
    ".....KMPRRRRRRRRRRRRRCDDAAAAARRRRK..........",
    "....KMRPRRRRRRRRRRRRRCDDRAAAAARRRMK.........",
    "...KMRPRRYYRRWRRRRRRRCDDRRRRAARRRRK.........",
    "..KMRPRRAAAYWRRRRRRRRCDDRRRRRRRRRRMK........",
    "..KMPRRAqqSSAYYYRRRRRCDDRRRRRRRRRRRK........",
    ".KMRPRRAqqqqSSSSYYYRRCDDRRRRRRRRRRRMK.......",
    "KMRPRRAAqqqqqqqqSSqYYCDDRRRRRRRRRRRMK.......",
    "KMRRRRaaAAqqqqqqqqSSqCDDRRRRRRRRRRRRK.......",
    "KMRRRAAAaaAAAAqqqqqqSSqDYYYRRRRRRRRRMK......",
    "KMMRRAAAAAaaAAAAAqqqqqSSqAAYYARRRRRRRK......",
    "KMMRRRRAAAAAaaAAAAAqqqqqSSqAAYYYARRRRMK.....",
    "KMMRRRRRRAAAAAaaAAAAAqqqqqSSqAAAYYRRRRK.....",
    "KMMMMRRRRRRAAAAAaaAAACDqqqqqSSqAAARRRRMK....",
    ".KMMMMMRRRRRRAAAAAaaACDDAqqqqqSSqAARRRRK....",
    "..KKMMMMMRRRRRRRAAAAaCDDAAAqqqqqqAARRRRK....",
    "....KKMMMMMMRRRRRRAAACDDaaaAAqqqqAAARRRMK...",
    "......KKMMMMMMRRRRRRACDDAAAaaaaaaAAARRRRK...",
    "........KKMMMMMMRRRRRCDDAAAAAAAAAaaaaRRRMK..",
    "..........KKMMMMMMMRRCDDRRRRRRAAAAAAARRRRK..",
    "............KKMMMMMMMDDDRRRRRRRRRRRRRRRRRMK.",
    "..............KKMMMMMDDDRRRRRRRRRRRRRRRRRRK.",
    "................KKMMMDDDMMMMMMMMMRRRRRRRRRMK",
    "..................KKMDDDMMMMMMMMMMMMMMMMMMMK",
    "....................KDDDKKMMMMMMMMMMMMMMMMK.",
    ".....................KKK..KKKKKKKKKKMMMMMK..",
    "....................................KKKKK..."
  ] };
  const deck = { x: 4, y: 30, rows: [
    ".......KKKKK........................................",
    ".....KKHGGGGKKKK....................................",
    "...KKHGGYYYGGGGGKKKKK...............................",
    ".KKGGYYYYYYYYYYGGGGGGKKK............................",
    "KGGYYYYYYYYYYYYYYYYGGGGGKK..........................",
    "KHGGGYYYYYYYYYYYYYYYYYYGGGKK........................",
    ".KOGGGGGYYYYYYYYYBBDDYYYYYYGKK......................",
    ".KHOGGGGGGGYYYYYDDDBCCCCCYYYYGKK....................",
    ".KHHOGGGGGGGGGYYDDDCCCCCCCYYYYYGKK..................",
    ".KHHOOOGGGGGGGGGDDDDCCCCCDDDYYYYYGKK................",
    "..KHHOOOOGGGGGGGGDDDDDDDDBBDDDYYYYYGKK..............",
    "..KHHHOOOOOGGGGGGGGDDDDDDDDBBDDYYYYYYGKKKK..........",
    "...KHHHHOOOOOGIIGGGGGDDDDDDDDDDYYYYYYYYGGGKKKKK.....",
    "....KKHHHHOOOOOGIIGGGGGGDDDDDDDYYYYYYYYYYGGGGGGKKKK.",
    "......KKHHHHOOOOOGIIIGGGGGDDDDYYYYYYYYYYYYYGGGGGGGOK",
    "........KKHHHHOOOOOGGIIGGGGGGGGGGYYYYYYYYYYYYGGGGOHK",
    "..........KKHHHHOOOOOGGIIIGGGGGGGGGGYYYYYYYGGGGGOHK.",
    "............KKHHHHOOOOOOGGIIIGGGGGGGGGYYYGGGGGGOOHK.",
    "..............KKHHHHOOOOOOOOGIIGGGGGGGGGGGGGGOOOHK..",
    "................KKHHHHOOOOOOOOOIIIIIGGGGGGGGOOOHHK..",
    "..................KKHHHHHHOOOOOOOOOOIIIIGOOOOOHHK...",
    "....................KKHHHHHHHHHOOOOOOOOOOOOOHHHK....",
    "......................KKKHHHHHHHHHHHOOOOHHHHHKK.....",
    ".........................KKKKKKHHHHHHHHHHHHKK.......",
    "...............................KKKKKKHHHHKK.........",
    ".....................................KKKK..........."
  ] };
  const foam = { x: 1, y: 33, rows: [
    "..Q................",
    ".QdQQ..............",
    "..QWdQQ............",
    "...QWWdQQ..........",
    "....QdWWdQQ........",
    "....QdddWWdQ.......",
    ".QQQQQddddWWQ......",
    "QdddddddddddWQ.....",
    ".QdddWWWdddddWQ....",
    "..QdddddWWWdddWQ...",
    "...QQQdddddddddWQ..",
    "......QQQQddddddWQ.",
    "..........QQQQQdddQ",
    "...............QQQ."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const phase=t*Math.PI/24,gust=pulse(t,4,17,27,42);
    const y=Math.round(Math.sin(phase*2));
    turn(sail,26,39,(.23*gust-.07)*180/Math.PI,0,y,true);
    paint(deck,0,y);
    const age=t%12;
    paint(foam,-Math.round(age*.46),y-Math.round(gust));
    if(age<10){
      const v=39-Math.round(.21*age*(10-age));
      disc("d",4-age,v,2);
      disc("W",4-age,v-1,1);
    }
    return canvas;
  };
})();
return windsurf_iso;
},
function(){
const wisteria_iso = (() => {
  // 藤の花房　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", u: "#ffcedc",
    J: "#aa5128", f: "#49266a"
  };
  const vine = { x: -3, y: -5, rows: [
    "....................K.........................................",
    "...................KVKK.......................................",
    "..................KVUVVKK.....................................",
    "...................KVUUVVKK..................K................",
    "...................KVLUUVVVK............KKKKKVKKK..K..........",
    "..................KVNNLUUUVVK.........KKVVVVVUVVVKKVK.........",
    "..................KVNNLUUUUVVK.......KVVUUUUUUUUNVVUVKKK......",
    "...KK............KVUUUNLNNNVVVK....KKVLUUUVVVVVVNLUVTTJJK.....",
    "..KVVKKKKKKKK....KVUUUULNNNNVVVK..KVVLLUUVLLLLLLVVUVTTTJHK....",
    ".KVUUVVVVVVVVK...KVUUUUULNNNNVVK.KVLLLUUVULLLLLLLLVVTTJJHK....",
    "..KVUUUUUVVVVVKK..KVUUUULUNNNNVVKVLLLUUUVUULUULLLLLLVJHHHK....",
    "...KVLUUUUUVVVVVK.KVUUUUULUNNNNNVLLLUUUVUUUULUUUUULLLVHHK.....",
    "...KVNLUUNNNNVVVVKKVUUUUUULUNNNVLLLLUUUUVUUUULLUUUUUULVK......",
    "...KVUULLNNNNNNNNVKVUUUUUULUUUNVLLLUUULLVUUUUUULUUUUUUUVK.....",
    "...KVUUUULNNNNNNNNVKVUUUUUULUUVLLLUULLUUVUUUUUUULUUUUUUUVK....",
    "...KVUUUUULUUNNNNNNVVLLUUUULUUVLLULLUUUUUVUUUUUUULUUUUUUUVK...",
    "....KVUUUUULUUUUUNNNVVLLUUUULUVLULUUUUUUNNVNNNUUUULLUUUUUUVK..",
    "....KVUUUUUULLUUUUUUNVVLLUUULUVLUUUUUUUNNNNVNNNNNNUULUUUUUVK..",
    ".....KVUUUUUUULUUUUUUVVLLLLUULUVUUUUUUNNNVVKVNNNNNNNNLUUUUVK..",
    "......KVUUUUUUULUUUUUUVVLLLLULUUVVVUVVVVVKK.KVNNNNNNNNLLNUUVK.",
    ".......KVLUUUUUULLUUUUVJVLLLLULUUVKVKKKKK....KVVVVNNNNUULNVK..",
    ".......KKVLLLUUUUULUUUVHHVLLLLLUUVKK..........KVVVVVUUUUULVK..",
    "....KKKTTTVLLLLLUUULUUVHKKVVLLLLVK.............KKVVVVVUUUUUVK.",
    "..KKTTTTTTTVVLLLLLLLUUVK..KKVVVVK................KKVVVVVVVUUVK",
    ".KTTTTTTTTJJHVLLLLLLLVK.....KKKK...................KKKKKKKVVK.",
    "KTTTTTTJJHHHHHVVVVVVVK....................................KK..",
    "KHTTJJHHHHHHKKKKKKKKK.........................................",
    "KHHHHHHHHKKK..................................................",
    ".KHHHHKKK.....................................................",
    "..KKKK........................................................"
  ] };
  const left = { x: -3, y: 14, rows: [
    "...........K..........",
    "..........KVK.........",
    ".........KVVVK........",
    "....KKK..KVVVK..KKK...",
    "...KfffKKKVVVKKKfffK..",
    "..KfiihffKVVVKffiiifK.",
    ".KfiiihhhfVVVfiiiiiifK",
    ".KfiiihhhfffffiiiiiifK",
    ".KfiiWhhhfiiifgWggggfK",
    ".KffffhhfiiiihfffgggfK",
    ".KfiihffiiiihfiiifggfK",
    "KfiiihhfiiWhfiiiiiffK.",
    "KfiiihhhffffiiiiiiffK.",
    "KfiiWhhhfiiifWggggfK..",
    "KfiihfffiiiihffffgfK..",
    "KfiifiihfiihhfiiiffK..",
    ".KffiiihhfhhfiiiiifK..",
    "..KfiiihhfffiiiiiifK..",
    "..KfiiWhfiiifWggggfK..",
    "..KfiihffiiihfggfffK..",
    "..KfiifiiffhhfffiifK..",
    "...KffiiihhfhfiiiiifK.",
    "....KfiiihhfffiiiiifK.",
    "....KfiiihfiiifggggfK.",
    "....KfiihfiiiihfgggfK.",
    ".....KfiifiiihhfggfK..",
    ".....KfhhfiihhhfggfK..",
    "......KffiifffhhffK...",
    ".......KfffiiifffK....",
    "........KfiiiihfK.....",
    "........KfiiihhfK.....",
    "........KfiihhhfK.....",
    "........KfihhhhfK.....",
    "........KfhiihhfK.....",
    "........KfhhhhgfK.....",
    "........KfhhgggfK.....",
    ".........KfgggfK......",
    "..........KfffK.......",
    "...........KKK........"
  ] };
  const middle = { x: 14, y: 9, rows: [
    "............K............",
    "...........KVK...........",
    "..........KVVVK..........",
    "....KKK...KVVVK...KKK....",
    "...KfffKK.KVVVK.KKfffK...",
    "..KfiihffKKVVVKKffiiifK..",
    ".KfiiihhhfKVVVKfiiiiiifK.",
    ".KfiiihhhhfffffiiiiiiifK.",
    "KfiiiWhhhfiiiiifgWgggggfK",
    ".KffffhhhfiiiihffffgggfK.",
    ".KfiihfffiiiihffiiifggfK.",
    "KfiiihhhfiiWhfiiiiiifgfK.",
    "KfiiihhhfiffffiiiiiiffK..",
    "KfiiWhhhhfiiifgWggggfK...",
    "KfiifffhfiiiihfgfffgfK...",
    "KfifiihfiiiihhhfiiiffK...",
    ".KfiiihhfiWhhhfiiiiifK...",
    ".KfiiihhhfffffiiiiiifK...",
    ".KfiiWhhhfiiifgWggggfK...",
    ".KfiihhfffiiihfggffffK...",
    ".KfiiifiihfihhhffiiifK...",
    "..KfhfiiihhfhhhfiiiiifK..",
    "...KffiiihhhfffiiiiiifK..",
    "....KfiiihhfiiifiggggfK..",
    "....KfiihffiiiihfgfggfK..",
    "....KfiffiffiihhffifffK..",
    ".....KfiiihhfhhfiiiiifK..",
    ".....KfiiihhfffiiiiiifK..",
    ".....KfiiihfiiifiggggfK..",
    ".....KfifhfiiiihfggggfK..",
    ".....KffiffiiiffifgggfK..",
    ".....KfiihhfifiiiifgfK...",
    "....KfiiihhfffiiiiifK....",
    "....KfiiihfiiifggggfK....",
    "....KfiihfiiiihfgggfK....",
    ".....KfiifiiihhfggfK.....",
    ".....KfhhfiihhhfggfK.....",
    "......KffiifhhhhffK......",
    ".......KfffifhhffK.......",
    "........KfiiifgfK........",
    ".......KfiiihhffK........",
    ".......KfiihhhfK.........",
    ".......KfihhhhfK.........",
    ".......KfhiihhfK.........",
    ".......KfhhhggfK.........",
    "........KfhggfK..........",
    ".........KfgfK...........",
    "..........KfK............",
    "...........K............."
  ] };
  const right = { x: 33, y: 5, rows: [
    "...........K..........",
    "..........KVK.........",
    ".........KVVVK........",
    "....KKK..KVVVK..KKK...",
    "...KfffKKKVVVKKKfffK..",
    "..KfiihffKVVVKffiiifK.",
    ".KfiiihhhfVVVfiiiiiifK",
    ".KfiiihhhfffffiiiiiifK",
    ".KfiiWhhhfiiifgWggggfK",
    ".KffffhhfiiiihfffgggfK",
    ".KfiihffiiiihfiiifggfK",
    "KfiiihhfiiWhfiiiiiffK.",
    "KfiiihhhffffiiiiiiffK.",
    "KfiiWhhhfiiifWggggfK..",
    "KfiiffffiiiihffffgfK..",
    "KfifiihfiiihhfiiiffK..",
    ".KfiiihhfWhhfiiiiifK..",
    ".KfiiihhhfffiiiiiifK..",
    ".KfiiWhhfiiifWggggfK..",
    ".KfiihhffiiihfggfffK..",
    ".KfiiifiiffhhfffiifK..",
    "..KfhfiiihhfhfiiiiifK.",
    "...KffiiihhfffiiiiifK.",
    "....KfiiihfiiifggggfK.",
    "....KfiihfiiiihffggfK.",
    "....KfiffiffihffifffK.",
    ".....KfiiihhffiiiiifK.",
    ".....KfiiihfffiiiiifK.",
    ".....KfiiifiiifggggfK.",
    ".....KfiifiiiihfgggfK.",
    "......KfifiiihhfggfK..",
    "......KfhfiihhhfggfK..",
    ".......KfffffhhfgfK...",
    "........KfiiifhffK....",
    "........KfiiifgfK.....",
    ".......KfiiihhffK.....",
    ".......KfiihhhfK......",
    ".......KfihhhhfK......",
    ".......KfhiihhfK......",
    ".......KfhhhggfK......",
    "........KfhggfK.......",
    "........KfgggfK.......",
    ".........KfffK........",
    "..........KKK........."
  ] };
  const petal = { x: -4, y: -3, rows: [
    "...fff...",
    "..fuuif..",
    ".fuiiihf.",
    "fihiiihgf",
    ".fihhhgf.",
    "..fffff.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 72;
    const phase=t*Math.PI/36;
    paint(vine);
    for(const [spray,offset] of [[left,.1],[right,1.7],[middle,.85]]){
      bend(spray,j=>j*.13*Math.sin(phase*2-j*.08-offset));
    }
    if(t>27&&t<59){
      const age=t-28;
      turn(petal,0,0,.2*age*180/Math.PI,44+Math.round(Math.sin(age*.33)*5),31+Math.round(.73*age));
    }
    return canvas;
  };
})();
return wisteria_iso;
},
function(){
const notifier_iso = (() => {
  // 未読を知らせる　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const tray = { x: -1, y: 20, rows: [
    ".......................................KKK...............",
    ".....................................KKbbbKK.............",
    "...................................KKbbbbbbbKK...........",
    ".................................KKbbbbKKbbbbbKK.........",
    "...............................KKbbbbKKKKKKbbbbbKK.......",
    ".............................KKbbbbKKKKKKKKKKbbbbbKK.....",
    "...........................KKbbbbKKKKKKKKKKKKKKbbbbbKK...",
    ".........................KKbbbbKKKKKKKKKKKKKKKKKKbbbbbKK.",
    ".......................KKbbbbKKKKKKKKKKKKKKKKKKKKKKbbbccK",
    ".....................KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbK",
    "...................KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbK",
    ".................KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbK",
    "...............KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbK",
    ".............KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbK",
    "...........KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbK",
    ".........KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbK",
    ".......KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbK",
    ".....KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbK",
    "...KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbK",
    ".KKbbbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbK",
    "KccbbKKKKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqK",
    "KaaccbKKKKKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqK",
    "KaaaaccbKKKKKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqKK.",
    "KaaaaaaccbKKKKKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqKK...",
    "KaaaaaaaaccbKKKKKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqKK.....",
    "KaaaaaaaaaaccbKKKKKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqKK.......",
    "KaaaaaaaaaaaaccbKKKcbbbbbbbbbbbbbbbbbbbbbbqqqqKK.........",
    "KaaaaaaaaaaaaaacccbbbbbbbbbbbbbbbbbbbbbbqqqqKK...........",
    "KaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbqqqqKK.............",
    "KaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbqqqqKK...............",
    "KaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbqqqqKK.................",
    "KaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbqqqqKK...................",
    "KqqaaaaaaaaaaaaabbbbbbbbbbbbbbqqqqKK.....................",
    "KqqqqaaaaaaaaaaabbbbbbbbbbbbqqqqKK.......................",
    ".KKqqqqaaaaaaaaabbbbbbbbbbqqqqKK.........................",
    "...KKqqqqaaaaaaabbbbbbbbqqqqKK...........................",
    ".....KKqqqqaaaaabbbbbbqqqqKK.............................",
    ".......KKqqqqaaabbbbqqqqKK...............................",
    ".........KKqqqqabbqqqqKK.................................",
    "...........KKqqqqqqqKK...................................",
    ".............KKqqqKK.....................................",
    "...............KKK......................................."
  ] };
  const back = { x: 4, y: 9, rows: [
    "................................KKK.....",
    "..............................KKBBBKK...",
    "............................KKBBBBSSSKK.",
    "..........................KKBBBBSSWWSSSK",
    ".......................KKKBBBBSSWWWWCCSK",
    ".....................KKBBBBBSSWWWWWWCCSK",
    "...................KKBBBBSSSWWWWWWWWCCSK",
    ".................KKBBBBSSWWWWWWWWWWWCCSK",
    "...............KKBBBBSSWWWWWWWWWWWWWCCSK",
    "............KKKBBBBSSWWWWWWWWWWWAWWWCCSK",
    "..........KKBBBBBSSWWWWWWWWWWWAAAWWWCCSK",
    "........KKBBBBSSSWWWWWWWWWWWAAAAWWWWCCSK",
    "......KKBBBBSSWWWWWWWWWWWAAAAAWWWWWWCCSK",
    "....KKBBBBSSWWWWWWWWWWWAAAAAWWWWWWWWCCSK",
    "...KBBBBSSWWWWWWWWWWWAAAAWWWWWWWWWWWCCSK",
    "...KBBSSWWWWWWWWWWWAAAAWWWWWWWWWWWWWCCSK",
    "..KBBBWWWWWWWWWWWAAAAWWWWWWWWWWWWWWWCCSK",
    ".KBBBSWWWWWWWWAAAAAWWWWWWWWWCWWWWWWWCCSK",
    ".KBBSSWWWWWWAAAAAWWWWWWWWCCCCWWWWWWWCCSK",
    "KBBBCCWWWWAAAAWWWWWWWWWCCCCCWWWWWWWWCCSK",
    "KBBSCCWWWAAAWWWWWWWWWCCCCWWWWWWWWWWWCCSK",
    "KBBSCCWWWAWWWWWWWWWCCCCWWWWWWWWWCCWWCCSK",
    "KBBSCCWWWWWWWWWWWCCCCWWWWWWWWWCCCCWWCCSK",
    "KBBSCCWWWWWWWWCCCCCWWWWWWWWWCCCCWWWWCCSK",
    "KBBSCCWWWWWWCCCCCWWWWWWWWCCCCCWWWWWWCCSK",
    "KBBSCCWWWWCCCCWWWWWWWWWCCCCCWWWWWWWWCCSK",
    "KBBSCCWWWCCCWWWWWWWWWCCCCWWWWWWWWWWWCCSK",
    "KBBSCCWWWCWWWWWWWWWCCCCWWWWWWWWWWWCCSSSK",
    "KBBSCCWWWWWWWWWWWCCCCWWWWWWWWWWWCCSSSSK.",
    "KBBSCCWWWWWWWWCCCCCWWWWWWWWWWWCCSSSSKK..",
    "KBBSCCWWWWWWCCCCCWWWWWWWWWWWCCSSSSKK....",
    "KBBSCCWWWWCCCCWWWWWWWWWWWCCCSSSSKK......",
    "KBBSCCWWWCCCWWWWWWWWWWWCCSSSSSKK........",
    "KBBSCCWWWCWWWWWWWWWWWCCSSSSSKK..........",
    "KBBSCCWWWWWWWWWWWWWCCSSSSKKK............",
    "KBBSCCWWWWWWWWWWWCCSSSSKK...............",
    "KBBSCCWWWWWWWWCCCSSSSKK.................",
    "KBBSCCWWWWWWCCSSSSSKK...................",
    "KBBSCCWWWWCCSSSSSKK.....................",
    "KBBSCCWWCCSSSSKKK.......................",
    "KBBSCCCCSSSSKK..........................",
    "KBBSCCSSSSKK............................",
    "KBBSSSSSKK..............................",
    "KBBSSSKK................................",
    ".KBSKK..................................",
    "..KK...................................."
  ] };
  const card = { x: 10, y: 15, rows: [
    ".................................KKK.....",
    "..............................KKKBBBKK...",
    "............................KKBBBBBSSSKK.",
    "..........................KKBBBBSSSWWSSSK",
    "........................KKBBBBSSWWWWWCCSK",
    "......................KKBBBBSSWWWWWWWCCSK",
    "....................KKBBBBSSWWWWWWWWWCCSK",
    ".................KKKBBBBSSWWWWWWWWWWWCCSK",
    "...............KKBBBBBSSWWWWWWWWWWWWWCCSK",
    ".............KKBBBBSSSWWWWWWWWWWAAWWWCCSK",
    "...........KKBBBBSSWWWWWWWWWWWAAAAWWWCCSK",
    ".........KKBBBBSSWWWWWWWWWWWAAAAWWWWWCCSK",
    "......KKKBBBBSSWWWWWWWWWWWAAAAWWWWWWWCCSK",
    "....KKBBBBBSSWWWWWWWWWWWAAAAWWWWWWWWWCCSK",
    "...KBBBBSSSWWWWWWWWWWWAAAAWWWWWWWWWWWCCSK",
    "...KBBSSWWWWWWWWWWWAAAAAWWWWWWWWWWWWWCCSK",
    "..KBBBWWWWWWWWWWWAAAAAWWWWWWWWWWWWWWWCCSK",
    ".KBBBSWWWWWWWWWAAAAWWWWWWWWWCCWWWWWWWCCSK",
    ".KBBSSWWWWWWWAAAAWWWWWWWWWCCCCWWWWWWWCCSK",
    "KBBBCCWWWWWAAAAWWWWWWWWWCCCCWWWWWWWWWCCSK",
    "KBBSCCWWWAAAAWWWWWWWWWCCCCWWWWWWWWWWWCCSK",
    "KBBSCCWWWAAWWWWWWWWCCCCCWWWWWWWWCCCWWCCSK",
    "KBBSCCWWWWWWWWWWWCCCCCWWWWWWWWCCCCCWWCCSK",
    "KBBSCCWWWWWWWWWCCCCWWWWWWWWWCCCCWWWWWCCSK",
    "KBBSCCWWWWWWWCCCCWWWWWWWWWCCCCWWWWWWWCCSK",
    "KBBSCCWWWWWCCCCWWWWWWWWWCCCCWWWWWWWWWCCSK",
    "KBBSCCWWWCCCCWWWWWWWWWCCCCWWWWWWWWWWWCCSK",
    "KBBSCCWWWCCWWWWWWWWCCCCCWWWWWWWWWWWCCSSSK",
    "KBBSCCWWWWWWWWWWWCCCCCWWWWWWWWWWCCCSSSSK.",
    "KBBSCCWWWWWWWWWCCCCWWWWWWWWWWWCCSSSSSKK..",
    "KBBSCCWWWWWWWCCCCWWWWWWWWWWWCCSSSSSKK....",
    "KBBSCCWWWWWCCCCWWWWWWWWWWWCCSSSSKKK......",
    "KBBSCCWWWCCCCWWWWWWWWWWWCCSSSSKK.........",
    "KBBSCCWWWCCWWWWWWWWWWWCCSSSSKK...........",
    "KBBSCCWWWWWWWWWWWWWCCCSSSSKK.............",
    "KBBSCCWWWWWWWWWWWCCSSSSSKK...............",
    "KBBSCCWWWWWWWWWCCSSSSSKK.................",
    "KBBSCCWWWWWWWCCSSSSKKK...................",
    "KBBSCCWWWWWCCSSSSKK......................",
    "KBBSCCWWCCCSSSSKK........................",
    "KBBSCCCCSSSSSKK..........................",
    "KBBSCCSSSSSKK............................",
    "KBBSSSSSKKK..............................",
    "KBBSSSKK.................................",
    ".KBSKK...................................",
    "..KK....................................."
  ] };
  const lip = { x: 13, y: 25, rows: [
    "..........................................K.",
    "........................................KKaK",
    "......................................KKaaaK",
    "....................................KKaaccaK",
    "..................................KKaaccbbaK",
    "................................KKaaccbbbbaK",
    "...............................KaaccbbbbbbaK",
    "...............................KacbbbbbbbbaK",
    "..............................KacbbbbbbbbbaK",
    "..............................KabbbbbbbbbbaK",
    ".............................KacbbbbbbbbbbaK",
    ".............................KacbbbbbbbbbbaK",
    "............................KacbbbbbbbbbbbaK",
    "............................KabbbbbbbbbbbbaK",
    "..........................KKacbbbbbbbbbbbbaK",
    "........................KKaacbbbbbbbbbbbbbaK",
    "......................KKaaccbbbbbbbbbbbbaaaK",
    "........KKK.........KKaaccdbbbbbbbbbbbaaaaaK",
    "......KKaaaKK.....KKaaccdddbbbbbbbbbaaaaaaK.",
    "....KKaacccaaK..KKaaccndddbbbbbbbbaaaaaaKK..",
    "..KKaaccbbbccKKKaaccnnddbbbbbbbbaaaaaaKK....",
    ".KaaccbbbbbbcaaaccnnddbbbbbbbbaaaaaaKK......",
    "KaccbbbbbbbbbcccdnddbbbbbbbbaaaaaaKK........",
    "KabbbbbbbbbbbbbdddbbbbbbbbaaaaaaKK..........",
    "KabbbbbbbbbbbbbdbbbbbbbbaaaaaaKK............",
    "KabbbbbbbbbbbbbbbbbbbbaaaaaaKK..............",
    "KabbbbbbbbbbbbbbbbbbaaaaaaKK................",
    "KabbbbbbbbbbbbbbbbaaaaaaKK..................",
    "KabbbbbbbbbbbbbbaaaaaaKK....................",
    "KabbbbbbbbbbbbaaaaaaKK......................",
    "KabbbbbbbbbbaaaaaaKK........................",
    "KabbbbbbbbaaaaaaKK..........................",
    "KabbbbbbaaaaaaKK............................",
    "KabbbbaaaaaaKK..............................",
    "KabbaaaaaaKK................................",
    "KaaaaaaaKK..................................",
    "KaaaaaKK....................................",
    "KaaaKK......................................",
    "KaKK........................................",
    ".K.........................................."
  ] };
  const badge = { x: 36, y: 1, rows: [
    ".........KKKKK.........",
    "......KKKRRRRRKKK......",
    ".....KRRRRRRRRRREK.....",
    "....KRRRRRRRRRRRREK....",
    "...KRRPWPPPRRRRRREEK...",
    "..KRRWWWWWPPRRRRRREEK..",
    ".KRRPWWWWWPPPRRRRREEEK.",
    ".KRRPWWWWWPPPRRRRRREEK.",
    ".KRRPPPWPPPPPRRRRRREEK.",
    "KRRRRPPPPPPPRRRRRRREEMK",
    "KRRRRRPPPPPRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRRRRREEMK",
    "KERRRRRRRRRRRRRRRREEEMK",
    "KERRRRRRRRRRRRRRRREEMMK",
    ".KERRRRRRRRRRRRRREEMMK.",
    ".KEEERRRRRRRRRRREEEMMK.",
    ".KEEEEERRRRRRREEEEMMMK.",
    "..KEEEEEEEEEEEEEEMMMK..",
    "...KEEEEEEEEEEEMMMMK...",
    "....KEEEEEEEEMMMMMK....",
    ".....KMMMMMMMMMMMK.....",
    "......KKKMMMMMKKK......",
    ".........KKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const k=(t+26)%60;
    const first=pulse(k,4,9,10,16),second=pulse(k,16,21,22,28);
    const scale=pulse(k,2,8,44,51)*(.86+.33*(first+second));
    paint(tray);
    paint(back);
    paint(card,0,-Math.round(11*pulse(k,25,36,46,57)));
    paint(lip);
    if(scale>0) stretch(badge,47,12,scale,scale,0,2);
    return canvas;
  };
})();
return notifier_iso;
},
function(){
const deflect_iso = (() => {
  // 攻撃を受け流す　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", J: "#aa5128", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const blade = { x: -1, y: 3, rows: [
    ".................................................KK.",
    ".............................................KKKKBBK",
    ".........................................KKKKBBBAABK",
    ".......................................KKBBBBAAWWCBK",
    "......................................KBBAAAWWWWSCK.",
    ".....................................KBAAWWWWWWSCBK.",
    "....................................KBAWWWWWWWSSCBK.",
    "...................................KBAWWWWWWWSSCBBK.",
    "..................................KBAWWWWWWWSSSCBK..",
    ".................................KBAWWWWWWWSSSSCBK..",
    "................................KBAWWBWWWWSSSSCBBK..",
    "...............................KBAWWBWWWWASSSSCBBK..",
    "..............................KBAWWBWWWWASSSSCBBK...",
    ".............................KBAWWBWWWWASSSSSCBBK...",
    "............................KBAWWBWWWWASSSSSCBBK....",
    "...........................KBAWWBWWWWASSSSSCBBK.....",
    ".........................KKBAWWBWWWWAWSSSSCBBK......",
    "........................KBBAWWBWWWWAWSSSSCBBK.......",
    ".......................KBBAWWBWWWWWWSSSSCBBK........",
    "......................KBBAWWBWWWWWWSSSSCBBK.........",
    ".......KKKK..........KBBAWWBWWWWWWSSSSCBBK..........",
    "......KHHHHKK.......KBBAWWBWWWWWWSSSSCBBK...........",
    ".....KHYYOOHHKK....KBBAWWBWWWWWWSSSSCBBK............",
    "....KHYYYYYOOHHK..KBBAWWBWWWWWWSSSSCBBK.............",
    "...KHHGYYYYYYOOHKKBBAWWBWWWWWWSSSSCBBK..............",
    "...KHHGGGYYYYYOOHBBAWWBWWWWWWSSSSCBBK...............",
    "...KHHHOGGGYYYYOOHHHHBWWWWWWSSSSCBBK................",
    "....KHHHHOGGGYYYYYYYGHHWWWWSSSSCBBK.................",
    ".....KHHHHHOGGYYnnnddGGHWWSSSSCBBK..................",
    "......KHHHHHHYYnWWnddcGOHSSSSCBBK...................",
    ".......KKHHHHYnnWWnddcbOHSSSCBBK....................",
    ".........KKHYYdnnnnddcbOOHSCSBK.....................",
    "..........KHGYddddddccbOOHCSBK......................",
    "..........KHGYdddddccbQOHHSBK.......................",
    "..........KHGGccccccbbQOHHBK........................",
    "..........KHGGGbccbbbQOHHOHK........................",
    "...........KHGGGbbQQQOHHYOOHK.......................",
    "..........KHHOOOOOOOOHHHYYOOHK......................",
    "..........KOOHHOOOOHHHHYYYYOHHK.....................",
    ".....KKKKKGOOOHHHHHHHHHGYYYOOHK.....................",
    "....KHHHHHOGOOJJHHHHHHHGYYYYOHHK....................",
    "...KHYYYGGHOGGJHHKKKKHHHGYYYOOHK....................",
    "..KHYYYYYGGHJJGHK....KHHGYYYYOHHK...................",
    ".KHYYWWYYGGOHHHGK....KHHHGYGYOHHK...................",
    "KHYYYWWYYGGOOHKK......KHHGGGOOHHK...................",
    "KHYYYYYYGGGOOHK.......KHHHOOOHHHK...................",
    "KHGYYYYGGGGOHHK........KHHHHHHHK....................",
    "KHGGGGGGGGOOHHK.........KHHHHHK.....................",
    "KHOGGGGGGOOHHHK..........KHHHK......................",
    ".KHOOGOOOOHHHK............KKK.......................",
    "..KHOOOOHHHHK.......................................",
    "...KHHHHHHHK........................................",
    "....KHHHHHK.........................................",
    ".....KKKKK.........................................."
  ] };
  const orb = { x: -7, y: -7, rows: [
    "....QQQQQQQ....",
    "...QdddddccQ...",
    "..QnWnnnddccQ..",
    ".QnWWWnnndccbQ.",
    "QdWWWWWnncccbbQ",
    "QdnWWWnnncccbbQ",
    "QdnnWnnnncccbbQ",
    "QcnnnnnnnccbbbQ",
    "QccnnnnncccbbaQ",
    "QccccccccbbbaaQ",
    "QbccccccbbbbaaQ",
    ".QbbbbbbbbaaaQ.",
    "..QbbbbbbaaaQ..",
    "...QaaaaaaaQ...",
    "....QQQQQQQ...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const parry=pulse(t,11,17,20,33);
    turn(blade,17,36,(.19-.47*parry)*180/Math.PI,0,0,true);
    if(t>=4&&t<=28){
      const age=t-17;
      const x=33+Math.round(Math.abs(age)*1.62),y=25-Math.round(Math.max(0,age)*2.12);
      stroke(x,y,x+(age<0?4:-5),y+(age<0?0:7),4,"d");
      paint(orb,x,y);
    }
    if(t>=17&&t<26){
      const age=t-17;
      for(const [u,v] of [[2,1],[-1,-1],[0,-2],[1,2],[-2,0]]){
        const x=30+age*u,y=25+age*v;
        disc("G",x,y,age<4?2:1);
        dot(x,y,"W");
      }
      if(age<=4) star(30,25,6-age,"Y");
    }
    return canvas;
  };
})();
return deflect_iso;
},
function(){
const filesort_iso = (() => {
  // 大きさで整列　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", U: "#4db349", L: "#adec55",
    d: "#64ceff"
  };
  const red = { x: -3, y: 17, rows: [
    "..........K......",
    "........KKMK.....",
    ".....KKKMMMMK....",
    "....KMMMMMMMMK...",
    "...KMMMMMMMMMK...",
    "...KMMMMMMPPMK...",
    "..KEMMMPPPPPMMK..",
    "..KEEMPPPPEEMMK..",
    "..KEEEPEEEEEMMEK.",
    ".KEEEEEEEEEEREEMK",
    ".KEEEEEEEEWWREEMK",
    ".KEEMEEWWWWWREEMK",
    ".KEEMWWWWWRRREEMK",
    ".KEERWWRRRRRREEMK",
    ".KEERPPRRRRRREEMK",
    ".KEERPPRRRRRREEMK",
    ".KEERPPRRRRRREEMK",
    ".KEERPPRRRRRREEMK",
    "KEEERPPRRRMMREEMK",
    "KEEERPPRMMMMREEMK",
    "KEEMRPPRMMRRREEMK",
    "KEEMRPPRRRRRREMMK",
    "KEEMRPPRRRRRMMMMK",
    "KEEMRPPRRRMMMMKK.",
    "KEEMRRRMMMMMKK...",
    "KEEMRMMMMMKK.....",
    ".KEMMMMKKK.......",
    "..KMMKK..........",
    "...KK............"
  ] };
  const gold = { x: -3, y: 8, rows: [
    "..........K......",
    "........KKHK.....",
    ".....KKKHHHHK....",
    "....KHHHHHHHHK...",
    "...KHHHHHHHHHK...",
    "...KHHHHHHYYHK...",
    "..KOHHHYYYYYHHK..",
    "..KOOHYYYYOOHHK..",
    "..KOOOYOOOOOHHOK.",
    ".KOOOOOOOOOOGOOHK",
    ".KOOOOOOOOWWGOOHK",
    ".KOOHOOWWWWWGOOHK",
    ".KOOHWWWWWGGGOOHK",
    ".KOOGWWGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    ".KOOGYYGGGGGGOOHK",
    "KOOOGYYGGGGGGOOHK",
    "KOOOGYYGGGGGGOOHK",
    "KOOHGYYGGGGGGOOHK",
    "KOOHGYYGGGGGGOOHK",
    "KOOHGYYGGGHHGOOHK",
    "KOOHGYYGHHHHGOOHK",
    "KOOHGYYGHHGGGOOHK",
    "KOOHGYYGGGGGGOHHK",
    "KOOHGYYGGGGGHHHHK",
    "KOOHGYYGGGHHHHKK.",
    "KOOHGGGHHHHHKK...",
    "KOOHGHHHHHKK.....",
    ".KOHHHHKKK.......",
    "..KHHKK..........",
    "...KK............"
  ] };
  const blue = { x: -3, y: -1, rows: [
    "..........K......",
    "........KKaK.....",
    ".....KKKaaaaK....",
    "....KaaaaaaaaK...",
    "...KaaaaaaaaaK...",
    "...KaaaaaaddaK...",
    "..KbaaadddddaaK..",
    "..KbbaddddbbaaK..",
    "..KbbbdbbbbbaabK.",
    ".KbbbbbbbbbbcbbaK",
    ".KbbbbbbbbWWcbbaK",
    ".KbbabbWWWWWcbbaK",
    ".KbbaWWWWWcccbbaK",
    ".KbbcWWccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    ".KbbcddccccccbbaK",
    "KbbbcddccccccbbaK",
    "KbbbcddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddccccccbbaK",
    "KbbacddcccaacbbaK",
    "KbbacddcaaaacbbaK",
    "KbbacddcaacccbbaK",
    "KbbacddccccccbaaK",
    "KbbacddcccccaaaaK",
    "KbbacddcccaaaaKK.",
    "KbbacccaaaaaKK...",
    "KbbacaaaaaKK.....",
    ".KbaaaaKKK.......",
    "..KaaKK..........",
    "...KK............"
  ] };
  const arrow = { x: 44, y: 4, rows: [
    "......KKKKKKKK....",
    ".....KVVVVVVVVK...",
    ".....KVLLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVWLLUUUVK...",
    "....KVVLLLUUUVK...",
    "....KVVLLLUUUVK...",
    "..KKKVVLLLUUUVKKK.",
    ".KVVVVVLLLUUUVVVVK",
    ".KVULLLLLLUUUUUUVK",
    "KVVVULLLLLUUUUUVK.",
    ".KVVUULLLLUUUUUVK.",
    ".KVVVUUULLUUUUVK..",
    "..KVVVUUULUUUVVK..",
    "..KVVVUUUUUUUVK...",
    "...KVVVUUUUUVVK...",
    "...KVVVVUUUVVK....",
    "....KVVVUUUVVK....",
    "....KVVVVUVVK.....",
    ".....KVVVVVVK.....",
    ".....KVVVVVK......",
    "......KVVVVK......",
    "......KVVVK.......",
    ".......KVK........",
    "........K........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 60;
    const first=pulse(t,4,17,45,56),second=pulse(t,17,30,41,47);
    const shift=Math.round(14*first),lift=Math.round(5*Math.sin(first*Math.PI));
    const pass=Math.round(14*second),rise=Math.round(6*Math.sin(second*Math.PI));
    paint(blue,shift+pass,12-Math.round((shift+pass)*.42)-lift-rise);
    paint(gold,28-pass,Math.round(pass*.42)+rise);
    paint(red,14-shift,6+Math.round(shift*.42)+lift);
    paint(arrow,0,Math.round(4*pulse(t,3,24,35,46)));
    return canvas;
  };
})();
return filesort_iso;
}
]);
