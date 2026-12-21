window.pixelBatch("741-iso",[
function(){
const ribbonathlete_iso = (() => {
  // 新体操のリボン選手　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", m: "#981859",
    t: "#ffdab3", p: "#ff90b5", X: "#3bd7bf", T: "#ea9647",
    d: "#64ceff", F: "#fff2ce", J: "#aa5128", j: "#482333",
    n: "#bcf4ff", r: "#de4180"
  };
  const athlete = { x: -5, y: -1, rows: [
    "..........KKKKKKK..........................",
    "........KKKKKKKKKKK........................",
    ".......KKKOOOOOOJKKK.......................",
    "......KKOOOOTTOOOOJKK......................",
    ".....KKOOOTTOOTTTOOJKK.....................",
    "....KKOOTTOOOOOOOOOJJKK....................",
    "...KKOOTOOOOOOOOOYOJJHKKKKKK...............",
    "...KKOOOOOOOOOOYYYYGJHKKKKKKKK.............",
    "..KKOOOOOOOOOOYYYYYGOmJJJJJHKKKK...........",
    "..KKOOOOOOOOJJYYYYGGOmOOJJJJJHKKK..........",
    "..KKOOOOOJJJmmGGGGGOOmHHHHJJJJHHKK.........",
    "..KKJOOOOOOmmppGGGOOHHHHHHHHHHJHHKK........",
    "..KKJOOOOmmmpmmmHOJJJJJJJHHHHHHHjHKK.......",
    "...KKJJOmmppmmHHJJHHHHHHHHHHHHHHHjjKK......",
    "...KKJJmmpmmmHHJHHHHHHHHHHHHHHHHHHHjKK.....",
    "....KKHmmmmOHJJHHHHHHHHHHHHjjjjHHHHHKK.....",
    ".....KKmmmOOJHHHHHHHHHHHHjjjjjjjjjjjjKK....",
    "......KKJJOHHHHHHHHHHHHjjjjjjjjjjjjjjjKK...",
    "......KKJJHHHHHHHHHHHjjjjjjjjjtjjjjjjjKK...",
    ".....KKJJJOOOOHHHHHjjjjjjjjjtttttjjttjjKK..",
    ".....KKJJJJOOOjjjjjjjjjjjjtttttttttttttKK..",
    ".....KKHJJJJJJjjjjjtjjjjttttttttttKKtttKK..",
    ".....KKHJJJJJJtjjjjtttttKKtttttttKKWKtttKK.",
    ".....KKHJJJJJsttjjtstttKKWKttttttKKKKtttKK.",
    "......KKHJJJJstttjtstttKKKKttttttKbbKtttKK.",
    "..KKKKKKHHJJJstttttstttKbbKtttttttKKtttKK..",
    ".KFFFttKHHHHJstttttsttttKKtttttttttPPPtKK..",
    "KFFFFFtsKHHHHsstttssPPPPPttttMMMMttPPPtKK..",
    "KFFFFttsKHHHHHssssstPPPPPttttMppMtttttKK...",
    "KFFFtttstKHHHHHHssssttttttttttrrtttttsKK...",
    "KtttttsHttKHHHHHHHssstttttttttttttttsKssKK.",
    "KsssssHHtttKHHHHHHHssstttttttttttttsKFFtsHK",
    ".KHHHHHtttttKjHHHHHHsssstttttttttssKttttssK",
    "..KKHHHHsttttKKjjjjjjjsssssssssssKKtttttsHK",
    "....KKHHHHsttttKKjjjjjjjjsssssKKKdaKtsssHHK",
    "......KKHHHHssssKKKKKKKKKKKKKKdddcaKsHHHHHK",
    ".....KKSSSHHHHHHKaannddddddddddddcaKHHHKKK.",
    "....KKSCCCSKHHHHHKaadnndddddddnndcaKKKK....",
    "....KKSCWCSSKKKKKKaadddnndddnndddaKK.......",
    "....KKSCCWCSKK..KKaWWcdddnnnddWWaKK........",
    "....KKSCCWCSSKK.KKaaaWWWWdddWWaaKK.........",
    "....KKSCCCWCSKK.KKaaccccWWWWaaaKK..........",
    "....KKSCCCCCSSKKKaaccccWWWcccaaaKK.........",
    "....KKSCCCCCSSKKaXXcccccWcccccaaaKK........",
    "....KKSSCCCCSSKacccXXccccccccccXXaKK.......",
    "....KKSSSCCCSKaccccccXXccccXXXXcaaaKK......",
    ".....KKSSSSCKaaacccccccXXXXaaaaaaaaaKK.....",
    "......KKKSSSSKaaaaccaaaaaaaaaaaaaaaKK......",
    ".......KHKKSSKKKaaaaaaaaaaaaaaaaaKKK.......",
    "........KHHKKttFKKaaaaaaKKKaaaaKKKK........",
    ".........KKHHtttttKKaaKKFFsKKKKKK..........",
    "...........KHHHtttssKKHFFFssHKK............",
    "............KHHHHsHHHKHtFFFssK.............",
    ".............KKHHHHHKKHtFFFssHK............",
    "...............KKKKK.KHHFFFssHKKKKK........",
    "......................KHFFKKKKKKKKKKK......",
    "......................KHKKWWWWWWCCAKKK.....",
    "......................KKWWWWWWWWWWCCAKK....",
    ".....................KKCWWWWWWWWCCCCAAKK...",
    ".....................KKCWWWWWWCCCCCAASKK...",
    ".....................KKCCCCCCCCCCAAASSKK...",
    "......................KKAAAAAAAAAASSSKK....",
    ".......................KKKSSSSSSSSSKKK.....",
    "........................KKKKKKKKKKKKK......",
    "..........................KKKKKKKKK........"
  ] };
  const hand = { x: 29, y: 27, rows: [
    "...KKKKK...",
    "..KFFFFtK..",
    ".KFFFFFttK.",
    "KFFFFFFttsK",
    "KFFFFFtttsK",
    "KtFFFtttssK",
    "KtttttssssK",
    "KsttttssHHK",
    ".KsssssHHK.",
    "..KHsHHHK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const a=t*Math.PI/12;
    const x=43+Math.round(4*Math.sin(a)),y=28+Math.round(8*Math.cos(a));
    const path=[[x,y]];
    for(let i=1;i<=56;i++){
      const s=i/56,u=a-6.28*s,k=Math.min(1,s*6);
      path.push([Math.round(x+(46+10*Math.sin(2*u)-x)*k),Math.round(y+(28+22*Math.cos(u)-y)*k)]);
    }
    for(const [color,width] of [["m",5],["r",3],["p",2]]){
      for(let i=1;i<path.length;i++)stroke(...path[i-1],...path[i],width,color);
    }
    paint(athlete);
    stroke(34,32,x,y,4,"K");
    stroke(34,32,x,y,2,"Y");
    paint(hand);
    return canvas;
  };
})();
return ribbonathlete_iso;
},
function(){
const woodpeckerbot_iso = (() => {
  // ねじ巻きキツツキ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", X: "#3bd7bf", T: "#ea9647", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128"
  };
  const wood = { x: 43, y: 6, rows: [
    "...........KK......",
    ".........KKTHKK....",
    "........KTTITTHKK..",
    "......KKTIITIITTHK.",
    "....KKTIITTTTTITTTK",
    "...KTIITTTTTTTTTTHK",
    "..KTTTTTTTTTTTTTOHK",
    "..KTTJTTTTTTTTOOOHK",
    "..KTTTTTTJTTTOOOOHK",
    "..KTTTTTTTTOOOOOOHK",
    "..KTTTTTTTTOOOOOOHK",
    ".KHTTTTTTTJOOOOOOHK",
    ".KHTTTTTTTJOOOOOHHK",
    ".KHTTTTTTJJOOOOOHHK",
    ".KHTTTTTTJJOOOOOHHK",
    ".KTTTTTTTJJOOOOHOHK",
    ".KTTTTTTTTJOOOOHOHK",
    "KHTTTTTTTTJOOOOHOHK",
    "KHTTTTHTTTJOOOOHOHK",
    "KHTTHHTHJJJOOOOHOHK",
    "KHTHTTJHJJJOOOOHOHK",
    ".KTTHHJHJJJOOOHOOHK",
    "..KHHHJHJJJOOOHOOHK",
    "...KHHHJJJJOOOHOOHK",
    "....KHHJJJJOOOHOOHK",
    "....KHHJJJJOOOHOOHK",
    "....KHHJJJJOOOHOOHK",
    "....KHHJJJJOOOOHOHK",
    "....KHHJJJJOOOOHOHK",
    "....KHHJJJJJOOOHOHK",
    "....KHJHJJJJOOOHOHK",
    "...KHHJJHJJJOOOOOHK",
    "...KHHJJHJJJOOOOOHK",
    "...KHHJJJHJJOOOOOHK",
    "...KHHJJJHJJOOOOOHK",
    "...KHHJJJHJJOOOOOHK",
    "...KHHJJJHJJOOOOOHK",
    "...KHJJJJHJJOOOOOHK",
    "...KHJJJJHJJOOOOOHK",
    "...KHJJJJHJJOOOOOHK",
    "...KHJJJJHJJOOOOOHK",
    "...KHJJJHJJJOOOOOHK",
    "...KHJJJHJJJOOOOOHK",
    "..KHHJJJHJJJOOOOOHK",
    "..KHJJJJHJJJOOOOHHK",
    "..KHJJJJHJJJOOOHHHK",
    "..KHJJJJHJJJOOOHHHK",
    "..KHJJJJHJJJOOHHHK.",
    "..KHHHJJJJJJOHHHK..",
    "...KKHHHHHJJHHHK...",
    ".....KKKHHHHHHK....",
    "........KKKHHK.....",
    "...........KK......"
  ] };
  const body = { x: -1, y: 20, rows: [
    "....................KKKKKKKKK..............",
    ".................KKKcccccccccKKK...........",
    "................KcccccccccccccccK..........",
    "..............KKcccccccccccccccccKK........",
    ".............KccccccccccccccccccccbK.......",
    "............KccccccccccccccccACCCAAAK......",
    "....KKKKKK..KcccccKKccccccccCCCCCCAAAK.....",
    "...KYYYYOOKKccccKKaaKKKKcccCCCCCCCCAAAK....",
    "..KHYYYYYYOOccKKdddddccaKKKCCCCCCCCAAAAK...",
    "..KGYYYYYYYYOOddddddddcccaaKCCCCCCCCAAASK..",
    "..KHGGYYYYYYYYOOdddddGccccaKCCCCCCCCAAASSK.",
    "..KHOGGGYYYYYYOOHdYYYYYGGcbaKCCCCCCAAAASSK.",
    "..KHHHOGGGYYYYGOHYYYYYYGGObbKCCCCCCAAAASSK.",
    "...KHHHHOGGGGGOOHYYYYYYGGObbaKCCCCCAAAASSBK",
    "....KKHHHHOGGOOOHYYYYYGGGOHbaKCCCCAAAAASSBK",
    "......KKHHHHHHHHHYYHHHHHOOHbaKCCCCAAAAASSBK",
    "........KKHHHHHHGGGGGGGGOOHbaaKCCAAAAASSSBK",
    "........KKccccddcGGGGGOOOHbaaaKCAAAAAASSSBK",
    "........KKbccccccOOOOOOOHHbaaKAAAAAAASSSSBK",
    "........KKacccccccHOOHHHHbaaaKAAAAAAASSSBBK",
    "........KKabcccccccbbHbbbaaaKAAAAAAASSSSBBK",
    ".......KKaaabbbbbbbbbbbaccaKAAAAAAASSSSBBBK",
    ".......KKaaaabbbbbbbbcccaaKAAAAAAASSSSSBBK.",
    ".......KKaaccccccccccaaaaaKAAAAASSSSSSBBBK.",
    "......KaKaaaaaaaaaaaaaaaaKSSSSSSSSSSSBBBBK.",
    ".....KaKaaaaaaaaaaaaaaaaKSSSSSSSSSSSBBBBK..",
    "....KaaKaaaaaaaaaaaaKKKKbbSSSSSSSSBBBBBK...",
    "...KaaaKaaaaKKKKKKKKbbbbbbbBSSSSBBBBBBK....",
    "..KaaabcKKKKbbaabbbbbbbbbaaaBBBBBBBBBK.....",
    ".KaaabcbbbaaaaaaaaaaaaaaaaaaaBBBBBBBK......",
    ".KaabcaaaaaaaaaaKaaaaaaaaaaaaaaaGGOHKK.....",
    ".KaaaaaaaaaaaaKK.KGGaaaaaaaaaKKGGYYYGGKKK..",
    ".KaaaaaaaaaKKK...KGGGOHKKKKKKKYYYYYYYYGGOK.",
    "KaaaaaaaKKK......KGGGOHKK...KYYYYYYYHGGGOOK",
    "KaaaaaKK.........KGGYYYGGKKKKGYYYYYGGHGOOHK",
    "KaaKKK..........KYYYYYYYYGGOKGGGGGGGGOHOHHK",
    ".KK............KYYYYYYYHGGGOOKOOOOOOOOHHHK.",
    "...............KGYYYYYGGHGOOHKKKKHHHHHKKK..",
    "...............KGGGGGGGGOHOHHK...KKKKK.....",
    "................KOOOOOOOOHHHK..............",
    ".................KKKHHHHHKKK...............",
    "....................KKKKK.................."
  ] };
  const winding = { x: -2, y: 16, rows: [
    ".....KKKKK.......",
    "...KKGGGGGKK.....",
    "..KGGYYYYGGGKK...",
    ".KGGYGGGGGGGGHK..",
    ".KGYGGHHHGGGGHHK.",
    "KGYGGHHHKKGGGGHK.",
    "KGGGHHHK..KGGGHHK",
    "KGGGHHK...KGGGHHK",
    "KGGGHHK...KGGGHHK",
    "KGGGGHK..KGGGGHHK",
    ".KGGGGHKKGGGGHHHK",
    ".KGGGGGGGGGGGHHK.",
    "..KGGGGGGGGGHHHK.",
    "...KHGGGGGHHHHK..",
    "....KGGGGGHHKK...",
    "...KKGGGGGHHK....",
    "..KGGGGGGGGGKK...",
    ".KGGYGGGGGGGGHK..",
    ".KGYGGHHHGGGGHHK.",
    "KGYGGHHHKKGGGGHK.",
    "KGGGHHHK..KGGGHHK",
    "KGGGHHK...KGGGHHK",
    "KGGGHHK...KGGGHHK",
    "KGGGGHK..KGGGGHHK",
    ".KGGGGHKKGGGGHHHK",
    ".KGGGGGGGGGGGHHK.",
    "..KGGGGGGGGGHHHK.",
    "...KHGGGGGHHHHK..",
    "....KKHHHHHHKK...",
    "......KKKKKK....."
  ] };
  const head = { x: 6, y: 0, rows: [
    ".................K...........................",
    "................KMK..........................",
    "................KMMK.........................",
    "................KMMMK........................",
    "...KK..........KMMRMK........................",
    "..KMMKKK.......KMMRRMK.......................",
    "...KMMMMKKK....KMRRRMMK......................",
    "...KMMRRMMMKKK.KMRRRRMMKKKKK.................",
    "....KMMRPRMMMMKMMRRddddddcccKKK..............",
    ".....KMMRPPRRMMMddddddKKKKKKKccK.............",
    ".....KMMMRRPRRRdddddddYYYYYGGKKcKK...........",
    "......KMMMRRPcddddddYYYYYYYYGGOKbbK..........",
    ".......KMMRRcdddddKYYYYWWWAAGGGOKbbK.........",
    ".KKKKKKKMMMRdddddKYYYAWWWWWKABGOOKbK.........",
    "KMMMMMMMMMMddddddKYYYWWWWKKWWWGGOKbbK........",
    ".KMMMMMMRRcdddddKGYYWWWWKKKWWWKGOHKbaK.......",
    "..KKMMMMMMcdddddKGYYWWWWKKKWWWKOOHKbaK.......",
    "....KMMMMMcdddddKGYAWWWKKKKKKKKKOHKbaK.......",
    ".....KKMMMcdddddKGGAWWWKKKKKKKKKOHKbaK.......",
    ".......KMccdddddKGGAAAAKKKKKKKKKOHKbaaK......",
    "........KcccddddKGGGAAAAKKXXXKKOHHKGHaK......",
    "........KcccccddKOGGBAAAKKXXXKKHHHKYYYGKKK...",
    ".........KcccccccKOGGBBBBKKKKKHHHKGGGGYYGHKK.",
    ".........KcccccccKOOODBBBBDKDDHHHKGGGGGGGGGHK",
    ".........KbccccccWKOOOODDDDDHHHHKHHHHOOOHHKK.",
    ".........KbbcccccWWKHHOOHHHHHHHKHOOOOHHKKK...",
    "..........KbbccccWWWKKHHHHHHHKKWHHHHHKK......",
    "...........KbbbbbbWWWWKKKKKKKWWWHHWKK........",
    "...........KabbbbbWWWWWWWWWWWWWWWWWK.........",
    "............KabbbbbWWWWWWWWWWWWWWWK..........",
    ".............KKabbbbbWWWWWWWWWWWKK...........",
    "...............KaaaaaaaWWWWWWWaK.............",
    "................KKKaaaaaaaaaKKK..............",
    "...................KKKKKKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const k=t%20,peck=pulse(k,6,9,10,14),recoil=pulse(k,0,5,6,9);
    paint(wood);
    paint(body);
    stretch(winding,5,30,1,.21+.79*Math.abs(Math.cos(t*Math.PI/20)));
    turn(head,23,27,(.18*peck-.14*recoil)*180/Math.PI,-Math.round(7*(1-peck)),-Math.round(2*peck));
    if(k>=9)for(let i=0;i<3;i++){
      const u=k-9,x=48-Math.round(u*(1.2+.32*i)),y=26-Math.round((2+i)*u-.35*u*u);
      stroke(x,y,x+2,y+i-1,2,"J");
      line("I",x,y,x+1,y);
    }
    return canvas;
  };
})();
return woodpeckerbot_iso;
},
function(){
const porcupine_iso = (() => {
  // 森のヤマアラシ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", O: "#ca7026",
    H: "#733828", q: "#363047", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const belly = { x: 4, y: 22, rows: [
    "..............KKKKKKKKKKK.......KKKKKKK................",
    "..........KKKKBBBBBBBBBBBKKKKKKKKKKKKKKKKK.............",
    "........KKDBBBBBBBBBBBBBBBBBDKKKJJJJJJJKKKKK...........",
    ".......KDBBBBBBBBBBBBBBBBBBKKJJJOOOOOOJJJJKKKK.........",
    ".....KKDBBBBBBBBBBBBBBBBBKKJJJJJJHOOOOOJJJJJKKK........",
    "....KDDBBBBBBBBBBBBBBBBBKOJJJJJJJHHOOOOOJOJJJHKK.......",
    "...KDDBBBBBBBBBBBBBBBBBKOOJJJPPPJHHOOTTTOOOJJJHKK......",
    "...KDDBBBBBBBBBBBBBBBBKOOJJJPPPPPHHjOOOOTTTOJJHHKK.....",
    "..KDDDBBBBBBBBBBBBBBBKOOOHJJPPPPPHHjOOOOOOOTTOHHHKK....",
    "..KDDDBBBBBBBBBBBBBBKJOOOHJJPPPPPHjjOOOOOOOOOTOHHjKK...",
    ".KDDDDBBBBBBBBBBBBBBKJOOOOHHHPPPHjjOOOOKKKOOOOOOHHKK...",
    ".KDDDDDBBBBBBBBBBBBKJOOOOOHHHHHHjjjOOOKKWWKOOOOOOHjKK..",
    ".KDDDDDDBBBBBBBBBBBKJJOOOOOjjjjjjjOOOOKKWWKOOOOOOHjKK..",
    "KHHDDDDDDBBBBBBBBBBKJJOOOOOOOjjjOOOOOOKKKKKOOOOOOOjKK..",
    "KHHDDDDDDDDBBBBBBBBKJJJOOOOOOOOOOOOOOOKJJJKTTOOOOOOKK..",
    "KHHHDDDDDDDDDDBBBBBKJJJJJOOOOOOJJJOOOOTKKKTTTTTOOOOOKK.",
    "KHHHDDDDDDDDDDDDDDDKJJJJJJJJJJJJJJTTTTTTTTTTTTTTTOOOKK.",
    "KHHHHDDDDDDDDDDDDDDKHJJJJJJJJJJTTTTPPPPPTTTTTTTTTTTOOKK",
    "KHHHHHHDDDDDDDDDDDDDKHJJJJJJJJJJTTTPPPPPTIIIITTTTTTOKK.",
    "KHHHHHHHDDDDDDDDDDDDKHHJJJJJJJJJJTTTTIIIIIIIIIIIITTKK..",
    ".KHHHHHHHHDDDDDDDDDDDKHHHJJJJJJJJJIIIIIIIIIIIIIjIIIKK..",
    ".KHHHHHHHHHHHHDDDDDDDDKHHHHHHHHHHHHIIIIIIIIIIIjIIITKK..",
    "..KHHHHHHHHHHHHHHHHHHHHKHHHHHHHHHHHHIIIIIjjjjjIITKKK...",
    "..KHHHHHHHHHHHHHHHHHHHHHKjHHHHHHHHHHHjIIIIIIIIKKKKK....",
    "...KHHHHHHHHHHHHHHHHHHHHHKKjjjjjjjjjjjjjTTTjKKKKK......",
    "....KHHHHHHHHHHHHHHHHHHHHHHKKjjjjjjjjjjjjjKKHHjK.......",
    ".....KjHHHHHHHHHHHHHHHHHHHHHjKKKjjjjjjjKKKJHHHjK.......",
    ".....KJJjHHHHHHHHHHHHHHHHjjjjjjjKKKKKKKJHHDHHjjK.......",
    "....KJJJJJjjjjHHHHjjjjjjjjjjjjjjjjjHKHHHHHDjjjK........",
    "...KJJJJJJJJjjjjjjjjjjjjjjjjjjjjjJJHHKjjjjDjjK.........",
    "...KJJJJJJJHHHjjjjjjjjjjjjjjjjJJJJJHHjKKKKKKK..........",
    "...KHHJJHHDHHjjKKKKKKKKKKKKJJJJJJJHHHjK................",
    "....KHHHHHDjjjK...........KHHJJHHDHHjjK................",
    ".....KjjjjDjjK.............KHHHHHDjjjK.................",
    "......KKKKKKK...............KjjjjDjjK..................",
    ".............................KKKKKKK..................."
  ] };
  const quill = { x: -4, y: -27, rows: [
    "....K....",
    "...KDK...",
    "...KCK...",
    "...KWK...",
    "...KWDK..",
    "..KDWDK..",
    "..KCWCK..",
    "..KCWCK..",
    "..KWCCK..",
    "..KWCCDK.",
    "..KWCCDK.",
    ".KDWCCDK.",
    ".KCWCCDK.",
    ".KCCCCDK.",
    ".KCCCBDK.",
    ".KDDDBDDK",
    ".KDDDBDDK",
    ".KDDDBDDK",
    ".KWWWWSDK",
    ".KWWWWSDK",
    ".KWWWWSDK",
    "KDDDDDBDK",
    "KDBDDDBDK",
    "KDBDDDBDK",
    "KDBDDDBDK",
    "KDBDDDDDK",
    "KDDDDDDDK",
    "KDDDDDDDK",
    ".KDDDDDK.",
    "..KDDDK..",
    "...KDK...",
    "....K...."
  ] };
  const nose = { x: 47, y: 35, rows: [
    "....KKKKK....",
    "...KSSSBBK...",
    "..KSSSSSBBK..",
    ".KSSSSSSBBDK.",
    "KBSSSSSBBBDqK",
    "KBSSSSBBBDDqK",
    "KBBBBBBBDDqqK",
    ".KDBBBBDDqqK.",
    "..KDDDDDqqK..",
    "...KqqqqqK...",
    "....KKKKK...."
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
    const fan=pulse(t,15,24,34,60),sniff=Math.round(1.5*Math.sin(t*Math.PI/4)*pulse(t,0,3,12,17));
    for(let j=0;j<10;j++){
      const f=j/9;
      turn(quill,0,0,(-1.65+.8*f+fan*(f*1.14-.09))*180/Math.PI,Math.round(24+9*f),Math.round(39-10*f),true);
    }
    paint(belly);
    for(let j=0;j<7;j++){
      const f=j/6;
      turn(quill,0,0,(-1.92+f*.91+fan*.74*f)*180/Math.PI,Math.round(24+8*f),Math.round(39-6*f),true);
    }
    paint(nose,Math.abs(sniff),sniff);
    return canvas;
  };
})();
return porcupine_iso;
},
function(){
const masquerade_iso = (() => {
  // 舞踏会の仮面　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", Z: "#10959a", X: "#3bd7bf", I: "#ffdf9e",
    z: "#9cffe7", f: "#49266a", Q: "#0b5263"
  };
  const frameArt = { x: 0, y: 14, rows: [
    ".......................................................K.",
    ".....................................................KKGK",
    "....................................................KGYGK",
    "...................................................KGYGGK",
    ".................................................KKYYGGGK",
    ".K..............................................KGYGGfGGK",
    "KYKK..........................................KKGYGfffGGK",
    "KGYYKK...................................KKKKKGYYGffffGGK",
    "KHGGYYKK...........................KKKKKKGYYYYYGGffgfGGHK",
    "KHGGGGYYKK.....KKKKKKK............KGYYYYYYGGGGGfffggfGGHK",
    ".KGffGGGYYKKKKKGYYYYYGKK.........KGYGGGGGGffffffgggffGGK.",
    ".KHffffGGGYYYYYYGGGGGYYGKK...K.KKGYGfffffffggggggggffGGK.",
    ".KHGffggfGGGGGGGfffffGGYYGKKKGKGYYGffgggYYYYYYYhhhgfGGGK.",
    "..KGffggggggffffffgggffGGYYGGGGYGGfggYYYYYYHHYYYggffGGGK.",
    "..KHGffgggggggiiiiiggggffGGGWWiGffggYYYHHHHHHHHYYgffGGGK.",
    "..KHGffgggiiYYYYYYYiiggggffWWWihGggYYHHHHHHHHHHHYgfGGGHK.",
    "...KGGffggiYYYYYYYYYYYigggGWWWihGGYYHHHHHKKKKKHHOffGGGHK.",
    "...KGGffggYYHHHHHHHHYYYggGGWWiihGYYHHHKKK.....KHOfGGGHK..",
    "...KHGGffiYHHHHHHHHHHHYYYgGiiihfOYHHHK.......KHOOfGGGHK..",
    "...KHGGffiYHHHKKKKHHHHHHYYGhhhffYHHHK.......KHOOfGGGHK...",
    "....KGGGffOHKK....KKKHHHHYgGfffGYHHK.......KHOOffGGGHK...",
    "....KHGGffOYK........KKHHYYfGGGGOHK.....KKKHOOffGGGHK....",
    "....KHGGGffOHK.........KHHYfGGGGOOHKKKKKHHOOOfGGOOGHK....",
    ".....KHGIGGOOHKK........KHYffGGGfOOOHHOOOOOfGGOOGGHK.....",
    ".....KHHGIIGfOOHKKK....KKHOffGGfffgOOOOOffGOOOGGHHHK.....",
    "......KHHGGIGfOOOHHKKKKHHOOfffGfffggffffOOOGGGHHHHK......",
    ".......KHHHGIIGfOOOOOOOOOOffffffffffffOOGGGHHHHHKK.......",
    "........KHHHGGIIIGfOOOOfffffffffffffOOGGHHHHHHKK.........",
    ".........KKHHGGGGIIIIIffffffffffffGOGGHHHHHKKK...........",
    "...........KHHHHGGGGGGIIIfffffffffOGHHHHKKK..............",
    "............KHHHHHHHHHGGGIfffffffOGGHHKK.................",
    ".............KKKHHHHHHHHHGIfffffOGGHKK...................",
    "................KKKKKKHHHHGIIfffGGHHK....................",
    "......................KKKHHGGIfGGHHK.....................",
    ".........................KHHGGIGGHK......................",
    "..........................KHHGGGHK.......................",
    "...........................KHHGHHK.......................",
    "............................KHHHK........................",
    ".............................KHK.........................",
    "..............................K.........................."
  ] };
  const plume = { x: -1, y: -1, rows: [
    "..........KKK...........",
    "........KKQQQKKK........",
    "......KKQQQQQQQQKK......",
    ".....KQQZZZZQQQQQQK.....",
    "....KQQZZZZXXZZZQQQK....",
    "...KQQZZXXXzzXXZZZQQK...",
    "..KQQZXXWWzXQXXXXZZZK...",
    ".KQQZZXzWWXXQXZXXXXZZK..",
    ".KQZZXXzXXXQXXXXZQQQQQK.",
    ".KQZZXzXXXXQXXXXXZZQKK..",
    ".KQZXXzXXXXQXZZZZZZZQQK.",
    "KQQZXzXXXXQXXZZZQQZZZQQK",
    "KQQZZXXXXXQXXXZQQQQQQQQK",
    "KQQZZXXXXXQZXXZQQQQQQQK.",
    "KQQQZZXXXXZQZXZQQQQKQQK.",
    ".KQQQZZXXXZQZZZQQQQQKK..",
    "..KQQQZXXXZQZZQQQQQQK...",
    "...KKQQZXZXQZZQQQKQQQK..",
    "....KKQQZZXZQZQQQKKKQK..",
    "...KQQQQZZXZQZQQQQK.K...",
    "....KKQQQZZXQQQQQQK.....",
    "......KKKZZXQQQQQQK.....",
    "........KQZXZQQQQQK.....",
    ".........KZZXQQQQK......",
    ".........KQZXQQQQK......",
    "..........KZQQQQK.......",
    "..........KQQQQQK.......",
    "...........KQQQK........",
    "...........KQQQK........",
    "............KQK.........",
    ".............K.........."
  ] };
  const drop = { x: 39, y: 33, rows: [
    "......KKK......",
    ".....KGGGK.....",
    "....KGGGGGK....",
    "....KGGYGGK....",
    "...KGGGYGGGK...",
    "...KGGYGGGGK...",
    "..KGGGYKGGGGK..",
    "..KGGYGKGGGGK..",
    "..KGGGGGGGGGK..",
    "...KGGGMGGGK...",
    "....KGMMMGGK...",
    "....KGMEMGK....",
    "....KMMREMK....",
    "...KMMRREMK....",
    "...KMMRRREMK...",
    "..KMMRPRREEMK..",
    ".KMMRRPRRREMK..",
    ".KMMRPRRRREEMK.",
    "KMMRWWRRRRREMK.",
    "KMMRWWRRRRREEMK",
    "KMMRWWRRRREEEMK",
    "KMERRRRRRREEMMK",
    "KMMRRRRRREEEMK.",
    "KMMEERRREEEMMK.",
    ".KMMEEEEEEEMMK.",
    "..KMEEEEEEMMK..",
    "..KMMMMMMMMK...",
    "...KMMMMMMK....",
    "....KKMMMK.....",
    "......KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const a=t*Math.PI/28;
    bend(plume,(i,y)=>.17*(24-y)*Math.sin(a*2+.058*y));
    turn(drop,46,36,(.38*Math.sin(a*2-1.1)+.08*Math.sin(a))*180/Math.PI,0,0,true);
    paint(frameArt);
    if(t>8&&t<19)star(29,31,Math.round((5-Math.abs(13-t))*.8),"Y");
    return canvas;
  };
})();
return masquerade_iso;
},
function(){
const cannoli_iso = (() => {
  // クリームのカンノーリ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    O: "#ca7026", H: "#733828", V: "#154336", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const roll = { x: 3, y: 1, rows: [
    "................................KKKKKKK...............",
    "..............................KKIIIITTTKK.............",
    "............................KKIIIIIITTTTTKK...........",
    "...........................KIIIIIIJJJTTTTTTKK.........",
    "..........................KIIHJOJJIITJJJTOTTTK........",
    "..........................KIHTJJOOIITTTTJJOOOOK.......",
    ".........................KIHTJIIIIIIITTOOOJOOOOK......",
    "........................KIJTTITTTTTTOOJOOOOJJOOOK.....",
    ".......................KHJTTITTTTTTTTTTOJOOOOJOOOK....",
    "......................KHTTIITTTTTTTTTTTTTJHOJJJOOK....",
    ".....................KHTTITTTITTIFTTTTTTOJHHJJJJJOK...",
    "....................KHTTITTTITTOTJTTTTTOOOJHJJJJJJJK..",
    "...................KHTTITTTITTTTTTTTTTOOOOJJHJTHJJJK..",
    "..................KJTTITTTITTTTTTTTTTOOOOOOJJTHJJJJK..",
    ".................KJTIITTIITTTTTTTTTTTOOOOOOOJTHHHHHJK.",
    "...............KKJTITTTITTTTTIFTTTTTOOOOOOOOTHHHHHHHK.",
    "..............KHTTITTTITTTTTOTJTTTTOOOOOOOOIFJJHHHHHK.",
    ".............KHTTITTTITTTTTTTTTTTTOOOOOOOOOTJJJHHHHHHK",
    "............KJTTITTTITTTTTTTTTTTTOOOOOOOOOTHOOJJHHHHHK",
    "...........KJTIITTTITTTTTTTTTTTTOOOOOOOOOTHOOOJJJHjjjK",
    "..........KJTITTTTITTTTTTTTTTTTOOOOOOOOOOTHOOOOJJJHjjK",
    "........KKJTITTTIITTIFTTTTTTTTOOOOOOOOOOTHOOOOJJJJHjjK",
    "......KKIIIIIITITTTOTJTTTTTTTOOOOOOOOOOTHOOOJJJJJJJHK.",
    "....KKIIIIIIIIFIITTTTTTTTTTTOOOOOOIFOOTHOOOJJJJJJJHHK.",
    "...KIIIIIIIIOTJIIIITTTTTTTIFOOOOOOTJOTHOOOJJJJJJJJHjK.",
    "..KIIIIIIJJJJJIIIIIIOTTTTOTJOOOOOOOOTHOOJJJIFJJJJHHjK.",
    ".KIIIIJJJJJJJJJJJIIIIOTTTTOOOOOOOOOTHOOJJJOTJJJJHHjK..",
    ".KIIIJJJJjjjjjjJJJJIFIOTTOOOOOOOOOTHOOJJJJJJJJJHHHK...",
    "KIIIJJJjjjjjjjjjjJOTJIIOOOOOOOOOOTHOJJJJJJJJJJHHHjK...",
    "KIIIJJjjjjjjjjjjjjjJJIIIOOOOOOOOTHOJJJJJJJJJHHHHHK....",
    "KIIJJjjjjjjjjjjjjjjjJJIIOOOOOOOTHOJJJJJJJJJHHHjKK.....",
    "KIIJjjjjjjjjjjjjjjjjjJIIIOOOOOTHJJJJJJJJJJHHHKK.......",
    "KIIJjjjjjjjjjjjjjjjjjJJIIOOOTTHJJJJJJJJJHHHHK.........",
    "KIJJjjjjjjjjjjjjjjjjjjJIIIOTHHJJIFJJJJJHHHKK..........",
    "KIJjjjjjjjjjjjjjjjjjjjjJIIOHJJJOTJJJJJHHHK............",
    "KIJjjjjjjjjjjjjjjjjjjjjJIIOOJJJJJJJJHHHHK.............",
    "KIIjjjjjjjjjjjjjjjjjjjjJIIOOJJJJJJJHHHHK..............",
    "KIIjjjjjjjjjjjjjjjjjjjjjJIOOJJJJJJHHHKK...............",
    ".KIJjjjjjjjjjjjjjjjjjjjjJIOOJJJJJHHHK.................",
    ".KIIjjjjjjjjjjjjjjjjjjjjJIOOJJJHHHHK..................",
    ".KOIjjjjjjjjjjjjjjjjjjjjIIOOJJHHHKK...................",
    "..KIIjjjjjjjjjjjjjjjjjjJIIOOJHHHK.....................",
    "..KOIJjjjjjjjjjjjjjjjjjJIIOOHHHK......................",
    "...KOIjjjjjjjjjjjjjjjjjIIOOHHHK.......................",
    "....KOIjjjjjjjjjjjjjjjJIIOOHKK........................",
    ".....KOIjjjjjjjjjjjjjJIIOOHK..........................",
    "......KOIIjjjjjjjjjjJIIOOOK...........................",
    ".......KOOIIjjjjjjIIIOOOOK............................",
    "........KKOOOIIIIIIOOOOOK.............................",
    "..........KKOOOOOOOOOOKK..............................",
    "............KKKOOOOKKK................................",
    "...............KKKK..................................."
  ] };
  const cream = { x: 3, y: 24, rows: [
    "..........KKKKK.........",
    ".......KKKWWWWWKKK......",
    "......KWWWWWWWWWWCK.....",
    ".....KWWWWWWWWWWWWCK....",
    "....KWWWWWWWWWWWWWWCK...",
    "...KWWWWWWWWWWWWWWCCCK..",
    "...KWWWWWWWWWWWWWWCCCK..",
    "..KWWWWWWWWWWWWWWWCCCCK.",
    "..KWWWWWWWWWCWWWWWCCSCK.",
    "..KWWWWWWWWWCCWWWWCCSCK.",
    ".KWWWWWWWWWWWCWWWWWCSCSK",
    ".KWWWWWWWWWWCCSWWWWWCCSK",
    ".KWWWWWWWWWCCCSWWWWWCCSK",
    ".KCWWWWWWWCCCCSWWWWCCCSK",
    ".KWCWWWCWCCCCSWWWWWCCCSK",
    "KWWCCCCWCCCCSSWWWWCCCCSK",
    "KWWWCCCCCCSSSSWWWCCCCCSK",
    "KCWWWWSSSSSWWWWCCCCCCSSK",
    ".KCWWWCCWWWWWWWCCCCCSSK.",
    ".KCCCCCCWWWWWWWWCCCSSK..",
    "..KCCCCWWWWWWWWCCCSSK...",
    "...KKSSWWWWWWWCCCSSK....",
    ".....KKCWWWWWCCCCSK.....",
    ".......KCCCCCCCCSK......",
    ".......KCCCCCCCSSK......",
    "........KKSSSSSKK.......",
    "..........KKKKK........."
  ] };
  const back = { x: 34, y: 2, rows: [
    "........KKKKKKK..........",
    ".....KKKWWWWWWWKK........",
    "...KKWWWWWWWWWWWCKK......",
    "..KWWWWWWWWWWCWWWCCK.....",
    ".KWWWWWWWWWWWWWWWWCCK....",
    ".KWWWWWWWWWWWWWWWWWWCK...",
    ".KWWWWWWWWWWWWWWWWWWCCK..",
    ".KWWWWWWWWWWWWWWWWWWCCCK.",
    "KWCWWWWWWWWWWWWWWWWWCCCK.",
    "KWWCCCCWWWWWWWWWWWWWCCCSK",
    "KWWWWSSWWWWWWWWWWWWCCCCSK",
    "KCWWWWWWWWWWWWWWWWWCCCCSK",
    "KCWWWWWCWWWWWWWWWWCCCCCSK",
    ".KCCWWWCWWWWWWWWWWWCCCSSK",
    ".KCCCCCCWWWWWWWWWWWWCSSK.",
    "..KCCCCWWWWWWWWWWWWWCSSK.",
    "..KCCCCWWWWWWWWWWWWCCSK..",
    "...KCCCWWWWWWWWWWWWCCSK..",
    "....KKSWWWWWWWWWWWCCSSK..",
    "......KCWWWWWWWWCCCSSSK..",
    ".......KCCWWWCCCCCSSSK...",
    "........KCCCCCCCSSSSK....",
    ".........KKSSSSSSSKK.....",
    "...........KKKKKKK......."
  ] };
  const red = { x: 0, y: 25, rows: [
    "..........K....",
    ".........KVK...",
    "........KVVVK..",
    ".......KVVVK...",
    "......KVVVK....",
    "......KVVVK....",
    ".....KVVVK.....",
    "....KVVVK......",
    "...KVVVK.......",
    "...KVVVK.......",
    "...KVVVK.......",
    "...KVVVK.......",
    "....KVVVKK.....",
    "....KMRRRMK....",
    "..KKRRMMMRRKK..",
    ".KRRWWWRRRRREK.",
    ".KRRWWWRRRRRRK.",
    "KRRRRRRRRRRRRMK",
    "KRRRRRRRRRRRRMK",
    "KRPRRRRRRRRREMK",
    "KRRRRRRRRRREEMK",
    "KERRRRRRREEEMMK",
    ".KERRRREEEEMMK.",
    ".KMEEEEEEEMMMK.",
    "..KKMEEMMMMKK..",
    "....KKMMMKK....",
    "......KKK......"
  ] };
  const nut = { x: -2, y: -2, rows: [
    ".VV..",
    "VLLUV",
    ".VLUU",
    "..VV."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const k=(t+34)%60,fill=pulse(k,3,20,48,57),garnish=pulse(k,19,28,45,53);
    stretch(back,40,18,.55+.45*fill,.55+.45*fill,Math.round(2*fill),-Math.round(3*fill));
    paint(roll);
    stretch(cream,14,37,.6+.4*fill,.6+.4*fill,-Math.round(3*fill),Math.round(2*fill));
    if(garnish){
      const y=-Math.round(15*(1-garnish));
      stretch(red,7,44,garnish,garnish,-2,y+1);
      for(const [u,v] of [[11,34],[16,44],[44,3],[53,8],[55,16]])paint(nut,u,v+y);
    }
    return canvas;
  };
})();
return cannoli_iso;
},
function(){
const iceyacht_iso = (() => {
  // 氷上のそり帆船　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", o: "#ff6b22", d: "#64ceff",
    J: "#aa5128", n: "#bcf4ff"
  };
  const runner = { x: 0, y: -1, rows: [
    "...............................KKK..........................",
    "..............................KYYGK.........................",
    ".............................KYYYYGK........................",
    "............................KYYYYGGOK.......................",
    "............................KGYYGGOOK.......................",
    "............................KGGGGOOHK.......................",
    ".............................KOOOOHK........................",
    ".............................KBHHHBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    ".............................KBASSBK........................",
    "............KKK..............KBASSBK........................",
    ".........KKKcccKK............KBASSBK........................",
    ".......KKaccnncccKKK.........KBASSBK........................",
    "....KKKccccccannncccKKK......KBASSBK........................",
    "..KKaccccccaaaaaannccccKK....KBASSBK........................",
    ".KaddccccaaaaaaaaaannncccKKK.KBASSBK........................",
    ".KaaadddcccaaaaaaaaaaannncccKKBASSBK.....................K..",
    "..KaaaaaddcccaaaaaaaaaaaannncccASSBK....................KaK.",
    "..KabbaaaadddcccaaaaaaaaaaaanncccSBKKKKKKKKK..........KKcaK.",
    "...KbbbbbaaaadddcccaaaaaaaaaaannncccccccccccKKKKKKKKKKcccaK.",
    "...KabbbbbbbaaaadddccaaaaaaaaccccnnnnnnnnnccccccccccccccaaK.",
    "..KKKbbbbbbbbbbaaacddcccaaacccccccccccccccnnnnnnnnccccccaK..",
    ".KKKKaabbbbbbbbbbbaaadddccYYcccccccccccccccccccccccccddaaK..",
    "KKBCCKKaaabbbbbbbbbbaaaadYYYYYYccccccccccccccccccccddccaaK..",
    "KKBCWWCKKKaaaabbbbbbbbbaaaYYYYYYYYYcccccYYYYcccccddccaaaaK..",
    "KKBCCCWWCCKKKaaaabbbbbbbbbaaYYYYYYYYYYYYYYYYYddddcbaaaaaK...",
    "KKBBBCCCWWWCCKKKaaaabbbbbbbbbaaYYYYYYYYYYYYYdccbbbaaaaaK....",
    "KKBBBBBCCCCWWWCKKKKaaaabbbbbbbbbaacYYYYYcccbbbbbbaaaaKK.....",
    ".KKKBBBBBCCCCCWWCCKKBCaaaabbbbbbbbbbbcccbbbbbbbbaaaaK.......",
    "..KKKKBBBBBBCCCCWWWWWWCBKaaaaabbbbbbbbbbbbbbbbbaaaaK........",
    "....KKKKKBBBBBCCCCCCCCBKKKKKaaaaabbbbbbbbbbbbbaaaaK.........",
    "......KKKKKKBBBBCCCCCBBKK...KKKaaaaaaaaaaaaaaaaaKK..........",
    ".........KKKKKBBBBBBBBKK.......KKKaaaaaaaaaaaaaDK........K..",
    "............KKKKKBBBKKK..........KKBCCCWWCCKKKBDK......KKKK.",
    "..............KKKKKKKK...........KKBBBCCCWWWCCKKKKK..KKKKBKK",
    ".................KKK.............KKBBBBBCCCCWWWCKKKKKKKBCBKK",
    "..................................KKKBBBBBCCCCCWWCCKKBCCBKK.",
    "...................................KKKKBBBBBBCCCCWWWWWWCBKK.",
    ".....................................KKKKKBBBBBCCCCCCCCBKK..",
    ".......................................KKKKKKBBBBCCCCCBBKK..",
    "..........................................KKKKKBBBBBBBBKK...",
    ".............................................KKKKKBBBKKK....",
    "...............................................KKKKKKKK.....",
    "..................................................KKK......."
  ] };
  const sail = { x: 1, y: 2, rows: [
    ".............................K.",
    "............................KBK",
    "...........................KBBK",
    "...........................KBBK",
    "..........................KBCBK",
    ".........................KBCCBK",
    "........................KBBCCBK",
    "........................KBCSCBK",
    ".......................KBCCSCBK",
    "......................KBBCCSCBK",
    "......................KBCWCSCBK",
    ".....................KBBWWCSCBK",
    "....................KBBoWWCSCBK",
    "...................KBBoJWWCSCBK",
    "...................KBoGWWWCSCBK",
    "..................KBoGJWWWCSCBK",
    ".................KBoGoWWWWCSCBK",
    "................KBoGoJWWWWCSCBK",
    "................KooGoWWWWWCSCBK",
    "...............KooGoooJWWWCSCBK",
    ".............KKooGoooooooJCSCBK",
    "............KBooGGGGooooJCCSCBK",
    "...........KBooooooooooJWCCSCBK",
    ".........KKBBJJJJoooooJWWCCSCBK",
    "........KBBCWWWWJJJooJWWWCCSCBK",
    "......KKBCCWWWWWWWooJWWWWCCSCBK",
    "...KKKBCCWWWWWWWWJoJWWWWWCCSCBK",
    ".KKBBCCCWWWWWWWWJoWWWWWWWCCSCBK",
    "KBBBCCCWWWWWWWWWoWWWWWWWWCCSCBK",
    ".KKBBAACCCWWWWWoWWWWWWWWWCCSCBK",
    "...KKKBAAAACCCJCWWWWWWWWWCCSCBK",
    "......KKKBBAAJACCCCCCCWWWCCSCBK",
    ".........KKKBBBAAACCCCCCCCCSCBK",
    "............KKKBBBAAAACCCCCCCBK",
    "...............KKKKBBBAAAACCCBK",
    "...................KKKBBBBAACBK",
    "......................KKKBBBBBK",
    ".........................KKKBBK",
    "............................KK."
  ] };
  const jib = { x: 34, y: 8, rows: [
    ".K..................",
    "KSK.................",
    "KSSK................",
    "KSSK................",
    "KSWSK...............",
    "KSWWSK..............",
    "KSWWSK..............",
    "KSWWWSK.............",
    "KSWWWCSK............",
    "KSWAWWSK............",
    "KSWAWWCSK...........",
    "KSWAWWWCSK..........",
    "KSWAWWWCSK..........",
    "KSWAWWWWCSK.........",
    "KSWAWWWWWCSK........",
    "KSWAWWWWWCSSK.......",
    "KSWAWWWWWWCSK.......",
    "KSWWAWWWWWCCSK......",
    "KSWWAWWWWWWCSSK.....",
    "KSWWAWWWWWWCCSK.....",
    "KSWWAWWWWWWWCCSK....",
    "KSWWAWWWWWWWCCSSK...",
    "KSWWAWWWWWWWWCCSK...",
    "KSWWAWWWWWWCCCCCSK..",
    "KSWWAWWWCCCCCCCCSSK.",
    "KSWWACCCCCCCCCCCCSK.",
    "KSCCCCCCCCCCCSSSSSSK",
    "KSCCCCSSSSSSSSSSKKK.",
    "KSSSSSSSSSKKKKKK....",
    "KSSSKKKKKK..........",
    ".KKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a=t*Math.PI/24,wind=.5+.5*Math.sin(a),h=Math.round(Math.sin(a*3));
    paint(runner,0,h);
    stretch(sail,31,32,.82+.27*wind,1,0,h);
    bend(jib,(i,y)=>wind*Math.sin(i/8)*3,h);
    for(let j=0;j<7;j++){
      const k=(t+2*j)%12;
      const x=12-k*2+Math.round(k*.65);
      const y=43-Math.round((3+j%4)*wind*Math.sin(k*Math.PI/12));
      stroke(x,y,x+2,y,2,j%2?"n":"d");
      dot(x,y-1,"W");
    }
    return canvas;
  };
})();
return iceyacht_iso;
},
function(){
const lotuspod_iso = (() => {
  // 蓮の実のシャワー　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", Y: "#fff28a", q: "#363047", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const lotus = { x: 6, y: 16, rows: [
    ".......KKKKK.........................................",
    "......KNUNNNK........................................",
    "......KUUUNNK........................................",
    ".....KUUUUUNVK.......................................",
    ".....KUUUUUNVK.......................................",
    ".....KUUUUUNVK.......................................",
    ".....KUUUUUNVK.......................................",
    ".....KUUUUUUVK.......................................",
    ".....KUUUUUUVK.......................................",
    ".....KUUUUUUVK.......................................",
    ".....KUUUUUUNK.......................................",
    ".....KUUUUUUNK........KKKKKKKKKKKK...................",
    ".....KVULUUUNVK..KKKKKLLLLLLLLLLLUKKKKKK.............",
    ".....KVULUUUNVKKKLLLLLLLYYYYYYYYLLLLLLUUKKK..........",
    "......KULUUUNKKLLLLLYYYYLLLLLULLLLLLLLLLUUUKK........",
    "......KULUUKKLLLLLYYLLLLLLLLLULLLLLLLLLULLUUUKK......",
    "......KULUKLLLLLYYLLULLLLLLLLULLLLLLLLULLLLLUUUK.....",
    "......KULKLLLLYYLLLLLULLLLLLULLLLLLLLULLLLLLLUUUK....",
    "......KUKLLLYYLLLLLLLULLLLLLULLLLLLUULLLLLLLLLUVK....",
    "......KUKLYYLLLLLLLLLLULLLLLULLLLLULLLLLLLLLVVVVK....",
    "......KKULLLUULLLLLLLLLULLLLULLLLULLLLLLLLVVVVVK.....",
    "......KUULLLLLUUULLLLLLLULLLULLLULLLLLLVVVVVKKK......",
    "......KUULLLLLLLLUUULLLLLULLULLULLLUVVVVVVKK.........",
    ".....KKUUULLLLLLLLLLUUULLULULUULUVVVVVVKKK...........",
    ".....KKUUUULLLLLLLLLLLLUUUUUUUVVVVVVKKK..............",
    ".....KKUUUUUUUUUUUUUUUUUUUULLVVVVKKKKKKKKKKKKKKKKKKK.",
    ".....KKUUUUUUUUUUUUUUUUUNNNNNLLLLUUUUUUUUUUUUUUUUUUUK",
    "....KUKUUUUUUUUUUUUUUNNNUNUNUNUUNLLLLUUUUUUUUUUUUUUUK",
    "....KUKNUUUUUUUUUUUNNUUUUNUUNUNNUUUNNLLLLUUUUUUUUUUNK",
    "....KUKNNUUUUUUUNNNUUUUUNUUUNUUUNUUUUUUNNLLUUUUUUUNNK",
    "...KUUKVNNUUUUNNUUUUUUUNUUUUNUUUUNUUUUUUUUNNNUUUUNNVK",
    "...KULKVVNNUNNUUUUUUUUNUUUUUNUUUUUNUUUUUUUUUUNNUNNVVK",
    "...KULUKVNNNUUUUUUUUUNUUUUUUNUUUUUUNUUUUUUUUUUUNNNVK.",
    "..KUULUUKVVNNNUUUUUUUNUUUUUUNUUUUUUUNNUUUUUUUNNNVVK..",
    "..KUULUUKVVVNNNNUUUUNUUUUUUUUNUUUUUUUUNUUUUNNNNVVVK..",
    "..KULUUUNKKVVNNNNNNNUUUUUUUUUNUUUUUUUUUNNNNNNNVVKK...",
    "..KULUUUUVKKVVVNNNNNNNNNNUUUUNUUUUNNNNNNNNNNVVVK.....",
    ".KUUUUUNUVK.KVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVK......",
    ".KUUUUUNNVK..KKVVVVVVVNNNNNNNNNNNNNNNVVVVVVVKK.......",
    ".KUUUUUNVK.....KKKVVVVVVVVVVVVVVVVVVVVVVVKKK.........",
    "KUUUUUNNVK........KKKKVVVVVVVVVVVVVVVKKKK............",
    "KUUUUUNNVK............KKKKKKKKKKKKKKK................",
    "KVUUUNNVK............................................",
    "KVNUNNNVK............................................",
    ".KVVVVVK.............................................",
    "..KVVVK..............................................",
    "...KKK..............................................."
  ] };
  const pod = { x: -2, y: 0, rows: [
    ".............KKKKKKKKK.............",
    ".........KKKKLLLLLLLLLKKKK.........",
    ".......KKLLLYYYYYYYLLLLLLLKK.......",
    ".....KKLYYYYUYYYYYYYUYYLLLLLKK.....",
    "....KYYYYYUVVVUYYYUVVVUYYYLLLLK....",
    "...KYYYYYYVVVVVYYYVVVVVYYYYLLLLK...",
    "..KYYYYYYYUNVVUYYYUNVVUYYYYULLLLK..",
    ".KLYYYYUYYYYUYYYYYYYUYUYYUVVVULLLK.",
    ".KYYYUVVVUYYYYYYUYYYUVVVUVVVVVLLLK.",
    "KLLYYVVVVVYYYYUVVVUYVVVVVUNVVULLLLK",
    "KLLYYUNVVUYYYYVVVVVYUNVVUYYULLULLLK",
    "KLLLYYYUYYYYYYUNVVUYYYUYYYYLUVVVULK",
    "KNLLLYYYYYUYYYYYUYYYYYYYUYLLVVVVVNK",
    "KNLLLLLLUVVVUYYYYYYYYYUVVVULUNVVUNK",
    ".KNLLLLLVVVVVYYYYUYLLLVVVVVLLLULNK.",
    "..KNLLLLUNVVULLUVVVULLUNVVULLLLNK..",
    "..KNNLLLLLULLLLVVVVVLLLLULLLLLNNK..",
    "...KKNNLLLLLLLLUNVVULLLLLLLLNNKK...",
    ".....KNNNLLLLLLLLULLLLLLLLNNNK.....",
    ".....KNNNNNNNLLLLLLLLLNNNNNNNK.....",
    "......KNNUUNNNNNNNNNNNNUUNNNNK.....",
    "......KNNUUUNUUUNUUUUUUUUNNNK......",
    ".......KNNUUNUUUNUUUUUUUNNNK.......",
    "........KNNUUNUUNUUUUUNNNNK........",
    ".........KNNNUNUUNUUUNNNNK.........",
    "..........KKNNUNUNUNNNNNK..........",
    "............KNNNUNNNNNNK...........",
    ".............KNNNNNNNNK............",
    "..............KKKNNNNK.............",
    ".................KKKK.............."
  ] };
  const seed = { x: -5, y: -5, rows: [
    "...KKKKK...",
    "..KSSSBBK..",
    ".KSCCSSBDK.",
    ".KSCCSSBDK.",
    "KBSSSSBBDqK",
    "KBSSSBBBDqK",
    "KDBBBBBDDqK",
    ".KBBBBDDqK.",
    ".KDDDDDqqK.",
    "..KqqqqqK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const lean=pulse(t,4,17,32,48);
    paint(lotus);
    turn(pod,15,24,.54*lean*180/Math.PI,0,0,true);
    for(let j=0;j<2;j++){
      const age=t-15-j*7;
      if(age<0){
        const a=.54*lean,u=7-4*j,v=-16+6*j;
        paint(seed,15+Math.round(u*Math.cos(a)-v*Math.sin(a)),24+Math.round(v*Math.cos(a)+u*Math.sin(a)));
      }else if(age<38){
        const f=Math.min(1,age/18),hop=Math.max(0,age-18);
        const x=Math.round(28-j*6+f*11+hop*.33);
        const y=Math.round(14+j*4+(24-j*3)*f*f-12*Math.sin(f*Math.PI)-Math.abs(Math.sin(hop*Math.PI/9))*(8-.4*hop));
        turn(seed,0,0,age*.31*180/Math.PI,x,y,true);
      }else{
        const size=Math.min(1,(age-37)/9);
        stretch(seed,0,0,size,size,22-4*j,8+6*j);
      }
    }
    return canvas;
  };
})();
return lotuspod_iso;
},
function(){
const pincushion_iso = (() => {
  // 針山のまち針　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", p: "#ff635d",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff"
  };
  const cushion = { x: -1, y: 15, rows: [
    ".....................KKK............K..................",
    "....................KKKKKKK.......KKKK.................",
    "...................KKVVVKKKK....KKKKVKK................",
    "....................KKUVVVVKK.KKKKUVVKK................",
    "....................KKLUUVVVKKKKUUUVVKK................",
    "....................KKKLLUUVVKUUUUVVKKK................",
    "..................KKKKKKVLLUUUUUUUVVKKKKKKKK...........",
    "................KKKKVVVKKVULUUUUUVVVVVVKKKKKK..........",
    "..............KKKKVVVVVUUUVLUUUUUVVVUUUUUVVVKK.........",
    ".............KKKVVVUUUUUUUUULUUUUUUUUUUVVVVKRRKK.......",
    "..........KKKKVVVUUUUUUUUUUULUUUUUUUUVVVVKKRRRRRK......",
    "........KKRPPPKKKVVVVVVVVUUULUUUUUUVVVVKKPRRRRRRRK.....",
    ".......KRPPPPPPPPKKKKVVVUUUVUUUUUVVVVKKMPPRRRRRRRRK....",
    "......KPPPPPPPPPPPMMMKKVUUVVVUUUVVVKKEMPMMRRRRRRRREK...",
    ".....KPPPPPPPPPPPMMPPPKUUVVVVVUVVVVKREMMPPMRRRRRRRREK..",
    "....KRPPPPPPPPPPMMRPPKVUVVVKKVVVVVKRRREMPPMpRRRRRRREK..",
    "...KRPPPPPPPPPPMMRPPPKVVVKKPPKKVVKRRRREEMPRMpppRRRREEK.",
    "...KPPPPPWPPPPMMMRPPPKVKKPPPPPRKKRRRRREEMMRMRRRpRRREEK.",
    "..KRPPPWWPPPPPMMRRPPPWKWPPPPPPRRRRRRRREEEMRRMRRRpRREEMK",
    ".KRRPPWPPPPPPMMMRPPPPWWWPPPPPRRRRRRRRREEEMMRMRRRRpREEMK",
    ".KRRPPWPPPPPPMMRRMMMMMPPPPPPPRRRRRRRRMMMMMMRRMRRRRREEMK",
    ".KRRPWPPPPPPMPMRMMMMMMMPPPPPRRRRRRRRMMMMMMMRRMRRRREEEMK",
    ".KRRPPPPPPPPMMMRRMMMMMPPPPPRRRRRRRRRRMMMMMMMRRMRRREEEMK",
    "KRRRRRPPPPPMPMMRRRRPPPPPPPRRRRRRRRRRREEEEEMMRRMRREEEMMK",
    "KRRRRRRRRRRMRMMRRRRRPPPPRRRRRRRRRRRRREEEEEMMRRMREEEEMMK",
    "KRRRRRRRRRRMRMMRRRRRRRRRRRRRRRRRRRRRREEEEEMMRRRMEEEMMMK",
    ".KRRRRRRRRRMRMMRRRRRRRRRRRRRRRRRRRRREEEEEMMMRRRMEEEMMMK",
    ".KRRRRRRRRRRMMMRRRRRRRRRRRRRRRRRRRRREEEEEMMMRREMEEMMMK.",
    ".KRRRRRRRRRRMMMRRRRRRRRRRRRRRRRRRRREEEEEEMMMEEEEEMMMMK.",
    ".KERRRRRRRRRMMMRRRRRRRRRRRRRRRRRRREEEEEEEMMMEEEEMMMMMK.",
    "..KRRRRRRRRRMMMRRRRRRRRRRRRRRRRRREEEEEEEMMMMEEEMMMMMK..",
    "...KRRRRRRRRMRMERRRRRRRRRRRRRRRREEEEEEEEMMMEEEMMMMMK...",
    "...KERRRRRRRRRMERRRRRRRRRRRRRRREEEEEEEEMMMMEMMMMMMMK...",
    "....KEERRRRRRRMMERRRRRRRRRRRRREEEEEEEEMMMMMMMMMMMMK....",
    ".....KEEEEEEEEEMEERRRRRRRRRREEEEEEEEEEMMMMMMMMMMMK.....",
    "......KEEEEEEEEMMEEEERRRREEEEEEEEEEEEMMMMMMMMMMKK......",
    ".......KMMEEEEEEMEEEEEEEEEEEEEEEEEEEMMMMMMMMMMK........",
    "........KKMMMMMMMMEEEEEEEEEEEEEEEEEMMMMMMMMMKK.........",
    "..........KKKMMMMMMEEEEEEEEEEEEEEEMMMMMMMMKK...........",
    ".............KKMMMMMEEEEEEEEEEEEMMMMMMMMKK.............",
    "...............KKKKMMEEEEEEEEEMMMMMMMMKK...............",
    "...................KKMMMMEMMMMMMMMMMKK.................",
    ".....................KKMMMMMMMMMMMKK...................",
    ".......................KKKMMMMMKKK.....................",
    "..........................KKKKK........................"
  ] };
  const yellowPin = { x: 0, y: 4, rows: [
    ".....KKKKK...........",
    "....KYYYGGK..........",
    "...KYYYYYGGK.........",
    "..KYYYYYYGGGK........",
    ".KYYWWWYYGGGOK.......",
    ".KYYWWWYYGGGOK.......",
    "KGYWYYYYGGGOOHK......",
    "KGGYYYYGGGGOOHK......",
    "KGGGGGGGGGOOHHK......",
    ".KGGGGGGGOOOHK.......",
    ".KOGGGGOOOOHHK.......",
    "..KOOOOOOOHHK........",
    "...KOOOHHHHBK........",
    "....KHHHHHCBK........",
    ".....KKKKWCBBK.......",
    "........KBWCBK.......",
    ".........KWCBK.......",
    ".........KWCBBK......",
    ".........KBWCBK......",
    "..........KWCBBK.....",
    "..........KBWCBK.....",
    "...........KWCBBK....",
    "...........KBWCBK....",
    "............KWCBK....",
    "............KWCBBK...",
    "............KBWCBK...",
    ".............KWCBBK..",
    ".............KBWCBK..",
    "..............KWCBBK.",
    "..............KBWCBK.",
    "...............KWCBBK",
    "...............KBWCBK",
    "................KWCBK",
    "................KBBBK",
    ".................KKK."
  ] };
  const bluePin = { x: 19, y: 0, rows: [
    ".....KKKKK.....",
    "....KdddccK....",
    "...KdddddccK...",
    "..KddddddcccK..",
    ".KddWWWddcccbK.",
    ".KddWWWddcccbK.",
    "KcdWddddcccbbaK",
    "KccddddccccbbaK",
    "KcccccccccbbaaK",
    ".KcccccccbbbaK.",
    ".KbccccbbbbaaK.",
    "..KbbbbbbbaaK..",
    "...KbbbaaaaK...",
    "....KaaaaaK....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KWCBK.....",
    ".....KBBBK.....",
    "......KKK......"
  ] };
  const greenPin = { x: 36, y: 6, rows: [
    "..........KKKKK.....",
    ".........KLLLUUK....",
    "........KLLLLLUUK...",
    ".......KLLLLLLUUUK..",
    "......KLLWWWLLUUUNK.",
    "......KLLWWWLLUUUNK.",
    ".....KULWLLLLUUUNNVK",
    ".....KUULLLLUUUUNNVK",
    ".....KUUUUUUUUUNNVVK",
    "......KUUUUUUUNNNVK.",
    "......KNUUUUNNNNVVK.",
    ".......KNNNNNNNVVK..",
    ".......KBNNNVVVVK...",
    ".......KWCVVVVVK....",
    ".......KWCBKKKK.....",
    "......KBWCBK........",
    "......KWCBBK........",
    ".....KBWCBK.........",
    ".....KWCBBK.........",
    "....KBWCBK..........",
    "....KWCBBK..........",
    "...KBWCBK...........",
    "...KWCBBK...........",
    "...KWCBK............",
    "..KBWCBK............",
    "..KWCBBK............",
    ".KBWCBK.............",
    ".KWCBBK.............",
    "KBWCBK..............",
    "KWCBBK..............",
    "KWCBK...............",
    "KBBBK...............",
    ".KKK................"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const thrust=pulse(t,9,18,38,55),hit=pulse(t,16,19,20,26);
    const y=Math.round(3*hit);
    paint(bluePin,0,y);
    stretch(cushion,26,56,1+.025*hit,1-.1*hit);
    paint(yellowPin,0,y);
    const shake=Math.sin((t-17)*Math.PI/2)*pulse(t,16,18,19,31);
    const x=Math.round(5*(1-thrust)),h=y-Math.round(10*(1-thrust));
    turn(greenPin,38,36,.14*shake*180/Math.PI,x,h,true);
    return canvas;
  };
})();
return pincushion_iso;
},
function(){
const walljump_iso = (() => {
  // 壁を蹴って跳ぶ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdaac", J: "#aa5128"
  };
  const wall = { x: 40, y: -1, rows: [
    ".........KK...........",
    ".......KKAAKK.........",
    ".....KKAAAAAAKK.......",
    "...KKAAAAAAAAAAKK.....",
    ".KKAAAAAAAAAAAAAAKK...",
    "KCWWAAAAAAAAAAAAAAAKK.",
    "KBACWWAAAAAAAAAAAWWCCK",
    "KBABCCWWAAAAAAAWWCCSSK",
    "KBABBBCCWWAAAWWCCSSSSK",
    "KBABBBBBCCWWWCCBBSSSSK",
    "KBABBBBBBBCCCSSBBSSSSK",
    "KBABBBBBBBBASSSSSSBSSK",
    "KBAABBBBBBBASSSSBBSSSK",
    "KDBBAABBBBBASSBBSSSSSK",
    "KDDDBBAABBBASBSSSSSDDK",
    "KKDDDDBBBBBASSSSSDDDDK",
    "KBKKDDDDBBBASSSDDDDKKK",
    "KBABKKDDDDBASDDDDKKSSK",
    "KBABBBKKDDDDDDDKKSSSSK",
    "KBABBBBBKKDDDKKSBBSSSK",
    "KBABBBBBBBKKKSSSBBSSSK",
    "KBABBBBBBBBASSSSSSBSSK",
    "KBAABBBBBBBASSSSBBSSSK",
    "KDBBAABBBBBASSBBSSSSSK",
    "KDDDBBAABBBASBSSSSSDDK",
    "KKDDDDBBBBBASSSSSDDDDK",
    "KBKKDDDDBBBASSSDDDDKKK",
    "KBABKKDDDDBASDDDDKKSSK",
    "KBABBBKKDDDDDDDKKSSSSK",
    "KBABBBBBKKDDDKKSSBBSSK",
    "KBABBBBBBBKKKSSSSBBSSK",
    "KBABBBBBBBBASSSSSSBSSK",
    "KBAABBBBBBBASSSSBBSSSK",
    "KDBBAABBBBBASSBBSSSSSK",
    "KDDDBBAABBBASBSSSSSDDK",
    "KKDDDDBBBBBASSSSSDDDDK",
    "KBKKDDDDBBBASSSDDDDKKK",
    "KBABKKDDDDBASDDDDKKSSK",
    "KBABBBKKDDDDDDDKKSSSSK",
    "KBABBBBBKKDDDKKBBSSSSK",
    "KBABBBBBBBKKKSSBBSSSSK",
    "KBABBBBBBBBASSSSSSBSSK",
    "KBAABBBBBBBASSSSBBSSSK",
    "KDBBAABBBBBASSBBSSSSSK",
    "KDDDBBAABBBASBSSSSSDDK",
    "KKDDDDBBBBBASSSSSDDDDK",
    "KBKKDDDDBBBASSSDDDDKKK",
    "KBABKKDDDDBASDDDDKKSSK",
    "KBABBBKKDDDDDDDKKSSSSK",
    "KBABBBBBKKDDDKKSBBSSSK",
    "KBABBBBBBBKKKSSSBBSSSK",
    "KBABBBBBBBBASSSSSSBSSK",
    "KBAABBBBBBBASSSSBBSSSK",
    "KDBBAABBBBBASSBBSSSSSK",
    "KDDDBBAABBBASBSSSSSDDK",
    ".KDDDDBBBBBASSSSSDDDDK",
    "..KKDDDDBBBASSSDDDDKK.",
    "....KKDDDDBASDDDDKK...",
    "......KKDDDDDDDKK.....",
    "........KKDDDKK.......",
    "..........KKK........."
  ] };
  const arrow = { x: 0, y: 2, rows: [
    "...KKKK..................................",
    "..KYYYGKKKKKKK...........................",
    "..KYYYYYYYYGGOKKKKKK.....................",
    ".KHHYYYYYYYYYYYYGGGOKKKK.................",
    ".KHHYYYYYYYYYYYYYYYGGGGOK................",
    "..KHGYYYYYYYYYYYYGGGGGOHK................",
    "..KHGYYYYYYYYGGGGGGGOOHK.................",
    "..KHHGYYYYYGGGGGGGGOHHK..................",
    "..KHHGYYYYGGGGGGGOOGOK...................",
    "...KHGYYYYGGGGGGOOGGGOK..................",
    "...KHOGYYYGGGGOOGGGGGGOK.................",
    "...KHHGYYYGGGOOGYGGGGGGOK................",
    "...KHHGGYGGGGOGGGYGGGGGGOK...............",
    "....KHGGYGGGOOGGGGYGGGGGGOK..............",
    "....KHOGGGGGOOGGGGGYGGGGGGOK.............",
    "....KHHGGGGOOHOOGGGGYYGGGGGOK............",
    "....KHHGGGGOHHHOOGGGGGYGGGGGOK...........",
    ".....KHGGGOHKHHHHOGGGGGYGGGGGOK..........",
    ".....KHOGGOK.KHHHHOGGGGGYGGGGGOKK........",
    ".....KHHGOHK..KKHHHOGGGGGYGGGGGGOK.......",
    ".....KHHOOK.....KHHHOGGGGGYGGGGGGOK......",
    "......KHOHK......KHHHOGGGGGYGGGGGGOK.....",
    "......KHHK........KHHHOGGGGGYGGGGGGOK....",
    "......KHK..........KHHHOGGGGGYGGGGGGOK...",
    ".......K............KHHHOGGGGGYGGGGGGOK..",
    ".....................KHHHOGGGGGYGGGGGGOK.",
    "......................KHHHOOGGGGYGGGGGOOK",
    ".......................KHHGGGGYYGGGGGGOOK",
    ".......................KGGGGYYGGGGGGGGOOK",
    ".....................KKGGGYYGGGGGGGGGGOOK",
    "...................KKGGGYYGGGGGGGGGGGOOOK",
    ".................KKGGGYYGGGGGGGGGGGGOOOHK",
    "...............KKGGGYYGGGGGGGGGGGGOOOOHK.",
    ".............KKGGGGYGGGGGGGGGGGGOOOOOHK..",
    "............KGGGGYYGGGGGGGGGGGOOOOOHHK...",
    "..........KKGGGYYGGGGGGGGGGGOOOOOHHHK....",
    "........KKGGGYYGGGGGGGGGGGGOOOOHHHKK.....",
    "......KKGGGYYGGGGGGGGGGGGOOOOHHHKK.......",
    "....KKGGGYYGGGGGGGGGGGGOOOOOHHKK.........",
    "...KGGGYYGGGGGGGGGGGGOOOOOHHKK...........",
    "..KGGYYGGGGGGGGGGGGOOOOOHHHK.............",
    ".KGGYGGGGGGGGGGGGOOOOOHHHKK..............",
    ".KGGGGGGGGGGGGGGOOOOHHHKK................",
    "KHGGGGGGGGGGGGOOOOHHHKK..................",
    "KHGGGGGGGGGGOOOOOHHKK....................",
    "KHGGGGGGGGOOOOOHHKK......................",
    "KHOGGGGGOOOOOHHHK........................",
    "KHHOOOOOOOOHHHKK.........................",
    "KHHHOOOOOHHHKK...........................",
    ".KHHHHHHHHKK.............................",
    "..KHHHHHKK...............................",
    "...KKKKK................................."
  ] };
  const boot = { x: -1, y: -1, rows: [
    ".....KKKKKKKKKKK..............",
    "...KKIIIYYYYYIIIKK............",
    "..KIYYHHHHHHHHHYYIK...........",
    ".KIYHHHHHHHHHHHHHYIK..........",
    "KYYHHHHHHHHHHHHHHHYYK.........",
    "KGYYHHHHHHHHHHHHHYYHK.........",
    "KGGYYYHHHHHHHHHYYYHHK.........",
    "KOGYYYYYYYYYYYYYOOHHK.........",
    "KOOYYYYYYYYYYGGGOOHHK.........",
    ".KOGGYYYYYYYYGGGHHHK..........",
    "..KGGGGGGGGGGOOOHHK...........",
    "..KMGGGGGGGGGOOOGGK...........",
    "..KMHHGGGGYYYYGGHHMKK.........",
    "..KMRPHHHHYOOYHHEMMMMKKK......",
    "..KMRPRRRRYYYYREEEEMMMMMKK....",
    "..KMRPRRRRRRRRRRRRRRRREMMMK...",
    "..KMRPRRRRRRRRRRRRWWWWRREEMK..",
    "..KMRRPPRRRRRRRRRRRRRRWWRREMK.",
    ".KDDRRRRPPRRRRRRRRRRRRRRRRRMK.",
    ".KDTTDRRRRPPRRRRRRRRRRRRRREEMK",
    ".KDDDTTDRRRRRRRRRRRRRRRRREDDMK",
    ".KDJJDDTTDDRRRRRRRRRRRRDDDTTMK",
    ".KDDDJJDDTTDDRRRRRREEDDTTTDDDK",
    ".KDDDDDJJDDTTDDEEEDDDTTDDDJJDK",
    "..KKDDDDDJJDDTTDDDTTTDDJJJDDDK",
    "....KKDDDDDJJDDTTTDDDJJDDDDKK.",
    "......KKKDDDDJJDDDJJJDDDDKK...",
    ".........KKDDDDJJJDDDDDKK.....",
    "...........KKKDDDDDDDKK.......",
    "..............KKDDDKK.........",
    "................KKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 56;
    const run=pulse(t,3,15,16,37),t2=pulse(t,16,30,34,50);
    paint(arrow);
    paint(wall);
    const x=Math.round(1+14*run-t2*2),y=Math.round(30-6*run-t2*26);
    turn(boot,12,13,(-.25*run+.44*t2)*180/Math.PI,x,y,true);
    if(t>14&&t<23){
      star(41,36,7-Math.abs(t-18),"Y");
      star(38,42,2,"Y");
    }
    return canvas;
  };
})();
return walljump_iso;
},
function(){
const bugreport_iso = (() => {
  // 不具合を報告　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const board = { x: -2, y: -13, rows: [
    ".........................KK...........KKKKK....",
    "....................KKKKKHHKK......KKKHHHHHKK..",
    "...................KHHHHHHHHKK...KKHHHHHHHHHHK.",
    ".................KKKHHHKKKKKSKKKKHHHHHHHHIHHHHK",
    "................KHHHHHHAAAAAASKKHHHHHHIIIOOOHHK",
    "................KHHHKKKCCCCAASBKHHHHIIOOOJJOHHK",
    "...............KHHHHCCCCCCDAASSKHKKKKOJJJJJOHHK",
    "..............KHHHHKCCCDDDFDSSBKKAASKJWCCJJOHHK",
    "..............KHHHKCCCDFFFFDSSBWAAASKWWCCJJOHHK",
    ".............KHHHHACCDFFFFFDWWWWAAASKWWCCJJOHHK",
    "............KKHHHKACCDFFFFWWWWWAAAASKWWCCJJOHHK",
    "..........KKHHHHHKACADFWWWWWAAAAAAASKWWCCJJOHHK",
    ".......KKKHHHHHHHKAAWWWWWWAAAAAAASSSKWWCCJJOHHK",
    ".....KKHHHHHHHHKKKWWWWWAAAAAAAASSBBBWWWCCJJOHHK",
    "...KKHHHHHHHHKKWWWWWAAAAAAAASSSBBKKKWWWCCJJOHHK",
    "..KHHHHHHHIIIAWWWWAAAAAAAASSBBBKKWWWWWWCCJJOHHK",
    ".KHHHHHHIIOOKAWAAAAAAAASSSBBKKKWWWWWWWWCCJJOHHK",
    ".KHHHHHIOOJJKAAAAAAASSSBBBKKWWWWWWWWWWWCCJJOHHK",
    ".KHHHIIOJJWWKAAAAASSBBBKKKWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWKAASSSBBKKKWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWKSSBBBKKWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWKSBKKKWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWKKKWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWWWWSSWWWWWWCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWWWSSSSSWWWWWCCCJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWWWWSSSSSWWWWWCCBBBJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWWWWSSSSSWWWWWCCCBBBBBJJOHHK",
    "KHHHHIJJCWWWWWWWWWWWSSSSSSWWWWWCCBBBBBJJJJJOHK.",
    "KHHHHIJJCWWWWWWWWWSSSSSWWWWWCCCBBBBBJJJJJHHHK..",
    "KHHHHIJJCWWWWWWSSSSSWWWWWWCCBBBBBJJJJJHHHHHHK..",
    "KHHHHIJJCWWWWWSSSSWWWWWCCCBBBBBJJJJJHHHHHHHK...",
    "KHHHHIJJCWWWWWSWWWWWCCCBBBBBJJJJJHHHHHHHHKK....",
    "KHHHHIJJCWWWWWWWWWCCBBBBBBJJJJJHHHHHHHKKK......",
    "KHHHHIJJCWWWWWWCCCBBBBBJJJJJHHHHHHHHKK.........",
    "KHHHHIJJCWWWWCCBBBBBJJJJJJHHHHHHHKKK...........",
    "KHHHHIJJCWCCCBBBBBJJJJJHHHHHHHHKK..............",
    "KHHHHIJJCCBBBBBJJJJJHHHHHHHHKKK................",
    "KHHHHIJJBBBBBJJJJJHHHHHHHHKK...................",
    "KHHHHIJJBBJJJJJHHHHHHHHKKK.....................",
    "KHHHHIJJJJJJJHHHHHHHKKK........................",
    "KHHHHIJJJJHHHHHHHHKK...........................",
    "KHHHHOJJHHHHHHHKKK.............................",
    ".KKHHHHHHHHHHKK................................",
    "...KHHHHHHKKK..................................",
    "....KKHHKK.....................................",
    "......KK......................................."
  ] };
  const bug = { x: 12, y: 8, rows: [
    ".........K...........",
    ".....KKKKSKKKK.......",
    "....KSSSSSSSBBK......",
    "...KSSSSSSSSSBBK.....",
    "..KSSSSSDDDSSBBDK....",
    "..KSSDDDDDDDDDBDK....",
    "..KSDDDDDDDDDDDDK....",
    "..KBDDDPKPPPRRDDK....",
    "..KDDPRRKRRPPPPRK....",
    "...KRRRRKRRPPPPREK...",
    "..KRWWWRRKRRRRRRREK..",
    ".KRRWWWRRKRRRRRRREEK.",
    ".KRRRRRRRKRRRRRRREEK.",
    "KRRKKKRRRKRRRRRRRREMK",
    "KRKKKKKRRKRRRRKKKREMK",
    "KRRKKKRRRRKRRKKKKKEMK",
    "KRRRRRRRRRKRRKKKKKMMK",
    "KERRRRRRRRKRRKKKKKMMK",
    ".KRRRRRRRRKRRRKKKMMK.",
    ".KEERRRRRRKRRRREMMMK.",
    "..KEEERRRRRKREMMMMK..",
    "...KEEEEEEEKEMMMMK...",
    "....KMEEEEMKMMMMK....",
    ".....KKMMMMMMMKK.....",
    ".......KKKKKKK......."
  ] };
  const warning = { x: -17, y: -14, rows: [
    ".................K...............",
    "...............KKOKK.............",
    "..............KHOGOOK............",
    ".............KHHGGGOOK...........",
    ".............KHOFGGOOK...........",
    "............KHOFGYGGOOK..........",
    "...........KHHOFYYYGOOK..........",
    "...........KHOFGYYYGGOOK.........",
    "..........KHHGFYYYYYGGOK.........",
    "..........KHOFGDDDDDGGOOK........",
    ".........KHOGFYDDDDDYGGOOK.......",
    "........KHHOFYYDDDDDYYGOOK.......",
    "........KHOGFYYDDDDDYYGGOOK......",
    ".......KHOOFYYYDDDDDYYYGGOK......",
    "......KHHOFGYYYDDDDDYYYGGOOK.....",
    "......KHOGFYYYYDDDDDYYYYGGOK.....",
    ".....KHOOFGYYYYDDDDDYYYYGGOOK....",
    "....KHHOGFYYYYYYYYYYYYYYYGGOOK...",
    "....KHOOFYYYYYYYYYYYYYYYYYGOOK...",
    "...KHHOGFYYYYYYKKKKKYYYYYYGGOOK..",
    "...KHOGFYYYYYYYKKKKKYYYYYYYGGOK..",
    "..KHOOGGYYYYYYYKKKKKYYYYYYYGGOOK.",
    ".KHHOGGYYYYYYYYYYYYYYYYYYYYYGGOK.",
    ".KHOOGGGGGGGGGGGGGGGGGGGGGGGGGOOK",
    "KHHOGGGGGGGGGGGGGGGGGGGGGGGGGGGOK",
    "KHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOK.",
    ".KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOK.",
    ".KHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 21, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(board);
    const step=Math.round(2*Math.sin(t*Math.PI/4));
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const x=20+12*s,y=15+j*5;
      stroke(20+s*5,y,x,y+(j===1?-step:step)*s,3,"K");
    }
    stroke(18,11,13+step,8,2,"K");
    stroke(20,11,25+step,8,2,"K");
    paint(bug,-2,-2);
    const size=pulse((t+24)%48,12,17,38,44),pop=pulse((t+24)%48,15,17,18,22);
    stretch(warning,0,0,size+.15*pop,size+.15*pop,43,4);
    return canvas;
  };
})();
return bugreport_iso;
}
]);
