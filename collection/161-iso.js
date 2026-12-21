window.pixelBatch("161-iso",[
function(){
const fisher_iso = (() => {
  // 釣り人　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", d: "#64ceff",
    J: "#aa5128", j: "#ffd29e", n: "#bcf4ff", Q: "#0b5263"
  };
  const angler = { x: -3, y: -6, rows: [
    "...............KKKKKKKKKKK.......................",
    "............KKKcccccccccccKKK....................",
    "...........KcdddddddddcccccccK...................",
    ".........KKddddddddddddcccccccKK.................",
    "........KcdddddddddddddcccccccccK................",
    ".......KcdddddddnnnnnnndccccccccbK...............",
    "......KcddddddnndddddddccccccccccbK..............",
    ".....KcdddddnndccccccccccccccccccbbK.............",
    ".....KcdddnncccccccccccccccccccccbbKK............",
    "....KccdcccccccccccccccccccccccccbbacKK..........",
    "...KdcccccccccccccccccccccccccccccbadccKK........",
    "..KddccccccccccccccccccccccccccccccaddcccK.......",
    ".KdddcccccccccccccccccccccccccccccccdddcccK......",
    ".KdddcccccccccccccccccccccccccccccccdddccccK.....",
    "KcdddcccccccccccccccccccccccccccccccdddcccccK....",
    "KcdddacccccccccccccccccccccccccccccadddcccccK....",
    "KcdddaacccccccccccccccccccccccccccaadddcccccK....",
    "KccddaddcccccccccccccccccccccccccaaaddccccccK....",
    "KccaddaaddacccccccccccccccccccaaaaaddcccccccK....",
    "KbccaadaaadddaacccccccccccaaaaaaaaddcccaaccaK....",
    "KabcccaaaaaaaddaaaaaaaaaaaaaaaaaadcccaacccaaK....",
    "KaabccccaaaaaaaddddddddddddaaaaccccaaccccaaaK....",
    ".KaaccccccaaaaaaaaaaaaaaaaaaacccaaaccccaaaaK.....",
    "..KabbcccccccaaaaaaaaaaaaaccccaacccccaaaaaK......",
    "...KbbbbccccccccaaaccccccaaaaaccccbbaaaaaK.......",
    "....KKbbbbbccccccccaaaaaacccccbbbbaaaaaKK........",
    "....KJKKbbbbbbbccccccccccccccbaaaaaaaKKjK........",
    "....KJJJKKKbbbbbbbbbbbbbbbbbbaaaaaKKKtttK........",
    "....KJJJJJJKKKKbbbbbbbbbbbbbbaKKKKttttttK........",
    "....KHJJJJJHHHHKKKKKKKKKKKKKKKtttttKKttttK.......",
    "....KHJJJJJJHHHHHHHHHHHHttttttttttKKWKtttK.......",
    "....KHHJJJJJHHHHHHHHHHttKKKtttttttKKKKtttK.......",
    ".....KHHHJJJJHsssHHHtttKKWWKttttttKbbKtttK.......",
    ".....KHHHHHJJsssssHttttKKWWKtttttttKKttttK.......",
    ".....KHHHHHHsssssssttttKKKKKtttttttttttttK.......",
    "......KHHHHHsssssssttttKbbbKtttttttttttttK.......",
    ".......KHHHHssssssstttttKKKtttttttttttttK........",
    ".......KHHHHHsssssttPPPPttttttttttHtttttK........",
    "........KHHHHHssssttPPPPtttttHttHHtttttKK........",
    "........KKHHHHHHHsstttttttttttHHttttttKQKK.......",
    "........KKKKHHHHHHsstttttttttttttttttKXQOOKK.....",
    "........KYYYKjjjjHHssstttttttttttttsKXQQYYOOK....",
    ".......KYYYYYKKjjjjjjsssstttttttssKKZZQQYYYOOK...",
    "......KGYYYYYYYKKKjjjjjjsssssssKKKZZZZQQYYYYOOK..",
    ".....KHYYYYYYYYYOOKKKKKKKKKKKKKZZZZZZZQYYYYYYOOK.",
    ".....KHYYYYYYYYYOOHKXXXXXXQXXZZZZZZZQQQYYYYYYOOHK",
    ".....KGYYYYYYYYYOOHKXXXXXXQXXZZZZZQQQQYYYYYYYGOHK",
    "....KHYYYYYYYYYGOOHKXXXXXQXXXZZZZZQQGGYYYYYYGOOHK",
    "....KHYYYYYYYYYGOOHKXXXXQQZZZZZZZZHHOGGGYYYGGOOHK",
    "....KHYYYYYYYYYGOOHKXXXQQZZZZZGGGGGHHHOGGGGGOOHHK",
    "....KGYYYYYYYYYOOHHKXXXQQOOGGHGGGGGGHHHHOGOOOHHK.",
    "...KHYYYYYYYYYGOOHKQXXQQGOOGGHGGGGGGOOHHHHHHHHK..",
    "...KHYYYYYYYYYGOOHKQQQQQGGGGGHGGGGGGOOOHHHHHHK...",
    "...KHGYYYYYtttGOOHKGGQQGGGGGGGHGGGGGGOOHHKKKK....",
    "...KHGYYYYtttttOHHKGGGGGGGGGGGHGGGGGGOOHHK.......",
    "...KHGGYYttttttsHKGGGGGGGGOOGGHGGGGGGOOOHHK......",
    "...KHHGGtttttttssKYYGGGGGGOOGGHGGGGOOOOOHHK......",
    "....KHHGtttttttssKGGYYYYGGGGGGHGOOOOOOHHHK.......",
    ".....KHHttttttsssKGGGGGGGGGGGGHOOOOHHHHKK........",
    ".....KKHtttttsssHKOGGGGGGGGOOOHOHHHHHKKAK........",
    "......KKsstsssssHKOOOOOOOOOOOHHHHHHKKSSSAK.......",
    "........KssssssHKOOOOOHHHHHHHHHHHKKSSSSSSK.......",
    ".........KsssHHKHHHHHHHHHHHHHHHKKSSSSSSSSK.......",
    ".........KKHHHKHHHHHHHHHKKKKKKKSSSSSSSSSDK.......",
    "........KASKKKSKKKKKKKKKKKBSSSSSSSSSSBBBDK.......",
    "........KSSSSSSSSSSSSSSSKKBBBBSSSSSSBBDDDK.......",
    "........KSSSSSSSSSSSSSSSK.KBBBBBBBBBBBDDK........",
    "........KBSSSSSSSSSSSSSDK..KKKBBBBBBBKKK.........",
    "........KBSSSSSSSSSSBBBDK.....KKKKKKK............",
    "........KBBBBSSSSSSBBDDDK........................",
    ".........KBBBBBBBBBBBDDK.........................",
    "..........KKKBBBBBBBKKK..........................",
    ".............KKKKKKK............................."
  ] };
  const hand = { x: 32, y: 36, rows: [
    "....KKKKK....",
    "..KKtttttKK..",
    ".KtttttttssK.",
    ".KttttstttsK.",
    "KttttttstsssK",
    "KtttttttssssK",
    "KstttttssssHK",
    ".KssssssssHK.",
    ".KsssssssHHK.",
    "..KKHHHHHKK..",
    "....KKKKK...."
  ] };
  const float = { x: 54, y: 35, rows: [
    ".....KKK.....",
    "....KMRMK....",
    "....KMRMK....",
    "....KMRMK....",
    "...KPPPPRK...",
    "..KPPPPPRRK..",
    ".KPPPPPPRREK.",
    ".KPPPPPPRREK.",
    "KRPWWWWWWWEMK",
    "KRWWWWWWWWWMK",
    "KWWWWWWWWWWWK",
    "KCWWWWWWWWWCK",
    "KECWWWWWWWCMK",
    ".KRCCCCCCCMK.",
    ".KEEEEEEEMMK.",
    "..KEEEEMMMK..",
    "...KMMMMMK...",
    "....KMRMK....",
    "....KMMMK....",
    "....KMMMK....",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const t = frame % 56;
    const pull = (1-Math.cos(t*Math.PI/28))/2;
    paint(angler);
    const tip = 19-Math.round(13*pull);
    for (const edge of [true,false]) for (let i=0;i<=56;i++) {
      const u = i/56;
      const x = 38+Math.round(22*u);
      const y = Math.round((1-u)*41+tip*u-50*u*(1-u));
      if (edge) disc("K",x,y,1);
      else dot(x,y,"T");
    }
    const lift = Math.round(20*pull);
    line("B",60,tip,60,40-lift);
    paint(float,0,-lift);
    paint(hand);
    return canvas;
  };
})();
return fisher_iso;
},
function(){
const ghost_iso = (() => {
  // シーツのおばけ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", E: "#bf1c39", M: "#7e1933", p: "#ff90b5",
    r: "#de4180"
  };
  const sheet = { x: 0, y: 1, rows: [
    ".....................WWWWWWWWWWW.......................",
    "..................WWWWWWWWWWWWWWWWC....................",
    "................WWWWWWWWWWWWWWWWWWWWC..................",
    "...............WWWWWWWWWWWWWWWWWWWWWWC.................",
    ".............WWWWWWWWWWWWWWWWWWWWWWWWCCA...............",
    "............WWWWWWWWWWWWWWWWWWWWWWWWWWCCA..............",
    "...........WWWWWWWWWWWWWWWWWWWWWWWWWWWWCCA.............",
    "..........WWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCA............",
    "..........WWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCA............",
    ".........WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAA...........",
    "........WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAA..........",
    "........WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAA..........",
    ".......WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAA.........",
    ".......WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKCAAA.........",
    "......WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKCKAAAB........",
    "......WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKCCCKAAA........",
    "......WWWWWWWWWWWWWWWWKKKKKWWWWWWWWWWKKKKCKKWAA........",
    "......WWWWWWWWWWWWWWWKKKCCCKWWWWWWWWKKKKKKKKKAA........",
    "......BCCCCWWWWWWWWWWKKKCCCKWWWWWWWWKKKKKKKKKAA........",
    ".....WACCCCWWWWWWWWWKKKKCCCKKWWWWWWWKKKKKKKKKAAB.......",
    ".....WACCCCWWWWWWWWWKKKKKKKKKWWWWWWWWKKKKKKKWAAB.......",
    ".....CACCCCWWWWWWWWWKKKKKKKKKWWWWWWWWKKKKKKKWCAB.......",
    ".....CACCCCWWWWWWWWWKKKKKKKKKWWWWWWWWWKKKKKWWCBB.......",
    ".....CACCCCWWWWWWWWWKKKKKKKKKWWWWWWWWWWKKKWWWCBB.......",
    ".....BACCCCWWWWWWWWWWKKKKKKKWWWWWWWWWWWWWWWWWCA........",
    ".....AACCCWWWWWWWWWWWKKKKKKKWWWWWWWWWWWWWWWWWCA........",
    ".....AACCCWWWWWWWWWWWWKKKKKWWWWKKKKKWWWWWWWWWCA........",
    ".....AACCCWWWWWWWWWWWWWWWWWWWKKKKKKKKKWWWWWWWWAB.......",
    ".....AAACCWWWWWWWWWWWWWWWWWWKKKKKKKKKKKWWWWWWWCA.......",
    ".....AACACWWWWWWCWWWWWWWWWWKKKKKKKKKKKKKWWWWWWCA.......",
    ".....AACACWWWWWWCCWWWWWWWWWKKKKMMMMMKKKKWWWWWWCCB......",
    ".....AACCAWWWWWWCCCWWWWWWWWKKMMMMMMMMMKKWWWWWWWCB......",
    ".....AACCAWWWWWWCCCCWWWWWWWWKMMMMMMMMMKWWWWWWWWCA......",
    ".....AACACWWWWWWCCCCWWWWWWWWWMMMMMMMMMWWWWWWWWWCCB.....",
    "....BAACACWWWWWWCCCCCWWWWWWWWWWMMMMMWWWWWWWWWWWCCB.....",
    "....AAACACWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCWWWWWWWCCB....",
    "....AACCAWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCCWWWWWWCCB....",
    "....AACACWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCCWWWWWCCCAB...",
    "....AACAWWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCCCWWCCCCCCB...",
    "....ACCCWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAB..",
    "...BACCWWWWWWWWCCCCCCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAB..",
    "...BACCWWWWCCCCCCCCCCCWWWWWWWWWWWWWWWCCCCACCCCCCCCCAAB.",
    "...ACCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWCCCCCCCACCCCCCCCCAB.",
    "..BACCCCCCCCCCCCCCCCCCCWWWWWWWWWWCCCCCCACCCACCCCCCCAAAB",
    "..BACCCCCCCCCCCCCCCCCCCWWWWWWWWWCCCCCAAAAACCAACCCCAAAAB",
    ".BACCCCCCCAAACCCCAACCCCCCWWWWWCCCCCAAAAAAAAACCACAAAAAB.",
    ".BACCCCCCAAAAAACAAAACCCCCCCWWCCCCCAAAABBBBAAAACAAAAABB.",
    ".AAAACCAAAAAAABBBAAACCCCCCCCCCCCAABBBBBBBBBBAAAAAABBB..",
    "BAAAAAAAAABBBBBBBBAAACCCCCCCCCCAABBBBBBBBBBBBBBAABBBB..",
    "BBAAAAAABBBBBB...BBAAACCCCCCCCAABBBB.....BBBBBBBBBBB...",
    ".BBBAABBBBB......BBAAAAAACCCAAABBBB.......BBBBBBBBB....",
    "...BBBBBB.........BBAAAAAAAAAABBBB..........BBBBB......",
    ".....BB............BBAAAAAAAABBBB............BB........",
    "....................BBAAAAAABBB........................",
    "....................BBBBBBBBBB.........................",
    ".....................BBBBBBBB.........................."
  ] };
  const tongue = { x: 27, y: 29, rows: [
    "...KKKKKKK...",
    "..KMMMMMMMK..",
    ".KMrrrrrrrMK.",
    "KMrrrEErrrrMK",
    "KMrrrEErrrrMK",
    "KMrrrEErrrrMK",
    "KMrrrEErrrrMK",
    "KMrrrErrrrrMK",
    "KMrrrrrrrrrMK",
    "KMrrppprrrrMK",
    "KMrrppppprrMK",
    ".KMrrppprrMK.",
    "..KMMrrrMMK..",
    "...KKMMMKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 48;
    const phase = t*Math.PI/24;
    const bob = Math.round(2*Math.sin(phase));
    for (const edge of [true,false]) {
      each(sheet,(x,y,c,i,j)=>{
        const dx = Math.round(Math.max(0,y-28)*Math.sin(phase*2+y/5)/8);
        if (!edge) dot(x+dx,y+bob,c);
        else if (i<10 || i>40 || j<10 || j>38) disc("K",x+dx,y+bob,1);
      });
    }
    const length = Math.round(12*Math.max(0,Math.sin(phase)));
    each(tongue,(x,y,c)=>{
      const v = y+length-12;
      if (v>=32) dot(x,v+bob,c);
    });
    return canvas;
  };
})();
return ghost_iso;
},
function(){
const raccoon_iso = (() => {
  // 洗うアライグマ　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    d: "#64ceff", F: "#fff2ce"
  };
  const raccoon = { x: -4, y: -3, rows: [
    "................................................KKKKK...........",
    "..............................................KKAAAAAKK.........",
    ".............................................KCCCCCAAASK........",
    "............................................KCCCCCCCAAASK.......",
    ".......................KKKKK...............KCCCCCCDDDAASSK......",
    ".....................KKAAAAAKK............KACCCCDDDDDDDSSBK.....",
    "....................KCCCCCAAASK....KKKKKKKKCCCCDDDDDDDDDSBK.....",
    "...................KCCCCCCCAAASKKKKAAAAAAAAACCCDDDDPPPDDSBDK....",
    "..................KCCCCCCDDDAASAAAAAAAAAAAAAAAAADDPPPPPDDBDK....",
    ".................KACDCCDDDDDAACCCCCCCCCAAAAAAAAAAAAPPPPDDBDK....",
    ".................KCCDDDDDDAACCCCCCCCCCCCCAAAAAAAAAAAAPPPDBDK....",
    "................KACCCPDDDACCCCCCCCCCCCCCCAAAAAAAAAAAAAPDBDDK....",
    "................KAACCPPPDDDCCCCCCCCCCCCCCCAAAAAAAAAAAAADBDK.....",
    "................KAAAADPPPPCCCCCCCCCCCCCCCCAAAAAAAAAAAAAASDK.....",
    "................KAAAADPPDCCCCCCCCCCCCCCCCCAAAAAAAAACCCCCCK......",
    "................KSAAAADDCCCCCCCCCCCCCCCCCAAAAAAAAACCCCCCCCK.....",
    ".................KSSAADCCCCCCCCCCCCCCCCCSSAAAAACCCCCCCCCCCCK....",
    ".................KSASACCCCCCCCCCCCCCCCCCSSSSCCCCCCCCDDDDDDDDK...",
    "..................KSSACCCCCCCCCCCCCCCCCACSSSSSWWWCCDDDDDDDDDDK..",
    "...............KKKKSSSACCCCCCCCCCCCCCCCCWSSSSSWWWDDDDKKDDDDDDK..",
    ".............KKDDKSSSSAACCCCCCCCDDDDCCCCWSSSSSSWDDDDKKWKDDDDDDK.",
    "...........KKDDDDKSSSSSAAACCCCDDDDDDDDDDDSSSSSSDDDDDKKKKDDDDDDK.",
    ".........KKDDDDDKSSSSSSAAAAADDDDDDDKKKDDDDSSSSSSDDDDKBBKDDDDDDDK",
    ".......KKDDDDDDDKSSSSSSSAADDDDDDDDKKWWKDDDSSSSSSDDDDDKKDDDDDDDDK",
    "......KDDDDDDDDKSSSSSSSSDDDDDDDDDDKKWWKDDDSSFFFFFFFDDDDDDDDDDDK.",
    ".....KDDDDDDDDDDKSSSSSDDDDDDDDDDDDKKKKKDDDFFFKKSSSKKFDDDPPPDCCCK",
    "....KDDDDDDDDDDDKSSSDDDDDDDDDDDDDDKBBBKDFFFFKKKKKKKKKFFDPPPCCCCK",
    "...KDDDDDDDDDDDKSSDDDDDDDDDDDDDDDDDKKKDDFFFFKKKKKKKKKFFDDCCCCCK.",
    "...KDDDDDDDDDDKSSSSDDDDDDDDDDDDDDDDDDDDFFFFFKKKKKKKKKFFFWCCCCK..",
    "..KDDDDDDDDDDDDKSSSSSDDDDDDDDDPPPPDDDDDFFFFFFKKKKKKKFFFFWCCCK...",
    "..KDDDDDDDDDDDDDKKSSSSSDDDDDDDPPPPDDDDDFFFFFFFFFDFFFFFFFCCCK....",
    "..KDDDDDDDDDDDDDDDKSSSSSCDDDDDDDDDDDDDDDFFFFDFFFDFFFDFFWCCK.....",
    ".KDSAAADDDDDDDDDASSKKSSSSCCCCDDDDDDWWWWWFFFFFDDDFDDDFFFCCK......",
    ".KSSAAAAADDDDDDDDSSSDKSASSSCCCCWWWWWWWWWWWFFFFFFFFFFFCCCBK......",
    ".KSAAAAAAAADDDDDDSSBDKKKSSAACCCCCWWWWWWWWWWWFFFFFFFWCCCKK.......",
    ".KSAAAAAAAAAAADDDDBDKKSSKSSSSCCCCCCWWWWWWWWWWWWWWWWCCBKK........",
    "KDSAAAAAAAAAAAASDDKDKKSAAKBSSSSCCCCCCCCCCCWWWWWWWCBBBKBK........",
    "KDSAAAAAAAAAAAASSBKKKKSAADKKBBBSSSCCCCCCCCCCCCCCBBBKKBBK........",
    "KDSSAAAAAAAAAAAASBBKKSSSADSSKKKBBBBBBBBBCCCCCBBBKKKSSSBBK.......",
    "KDSSAAAAADDDDDDDDDDBKSSSADDSSSSKKKKBBBBBBBBBKKKKSSSSSSBBK.......",
    ".KDDDDDDDDDDDDDDDASDKSSSSADBSSSSSSSKKKKKKKKKCDSSSSSSSSSBBK......",
    ".KKDDDDDDDDDDDDDAAADKSSSSSDDBSSSSSSSSSSSSBBCCDSSSSSSSSSBBK......",
    ".KKDDDDDDDDDDDAAAADDKSSSSSSDDDBSSSSSSSSSSBBDCCDSSSSSSSSBBDK.....",
    "..KKDDDDDDDDDAAAAADDKSSSSSSSDDDBSSSSSSSSSBBDCCDSSSSSSSSBBDK.....",
    "..KKDDDDDDDAAAAAADDDKSSSSSSSSSDDDBSSSSSSBBDDCCCDSSSSSSSBBDK.....",
    "...KKDDDDDAAAAAAADDDKSSSSSSSSSSDDDDBSSSBBBDCCCCDSSSSSSSBBDK.....",
    "...KKDDDAAAAAAAADDDDKSSSSSSSSSSSADDDDBBBDDDCCCCCDSSSSSBBDK......",
    "....KKDSSAAAAAAADDDDDKSSSSSSSSSSAAADDDDDDDCCCCCCDDBBBBBDDK......",
    "....KDDSSSAAAAADDDDDDKSSSSSSSSSSSAACCDDDCCCCCCCCCDDDDDDDK.......",
    ".....KDDSSSSAAADDDDDDKBSSSSSSSSSSAAACCCCCCCCCCCCCCCDDDAAK.......",
    "......KDDSSSSSDDDDDDDDKBSSSSSSSSSAAAACCCCCCCCCCCCCCCAAAAK.......",
    ".......KDDSSSSDDDDDDDDAKBSSSSSSSSSAAAACCCCCCCCCCCCCAAAAKK.......",
    "........KDDDSDDDDDDDDDAKBBBSSSSSSSSAAAACCCCCCCCCCCAAAAKBDK......",
    ".........KDDDKDDDDDDDDSSKBBBBBBBBBBBAAAAACCCCCCCAAAAAKBBDDK.....",
    "..........KKKKKKDDDDDDSSSKDBBBBBBBBBBAAAAAAAAAAAAAAAKBDBDDK.....",
    "............KKKKKKDDDDBBBBKKDBBBBBBBBBBAAAAAAAAAAAKKBBDDDDK.....",
    "..............KKKKKKKKDDDKSSKDDDDDDDDDDDDDAAAAADKKBDDDDDDK......",
    "................KKKKKKDDKSSSSKKDDDDDDDDDDDDDDDKKBDDDDDDDK.......",
    "...................KKKKKBSSSSSSKKKKDDDDDDDKKKKDDDDDDDDKK........",
    ".......................KBBBBBBBBBBBKKKKKKK...KKKKKKKKK..........",
    ".......................KBBBBBBBBBBDBBDDDDK......................",
    "........................KBBBBBBBBBDDDDDDK.......................",
    ".........................KDBBBBBDDDDDDDK........................",
    "..........................KKDDDDDDDDDKK.........................",
    "............................KKKKKKKKK..........................."
  ] };
  const paw = { x: 29, y: 33, rows: [
    "....KKKKKKK...........",
    "...KBSSSBBBKKKK.......",
    "..KSSSSSSSSSBBBKKK....",
    ".KBSSSSSSSSSSSSBBBK...",
    ".KSSSSSSSSSSSSSSSBBK..",
    "KDBSSSSSSSSSSSSSSBBBK.",
    "KDBSSSSSSSSSSSSSDDBBK.",
    "KDBBBSSSSSSSSSSSSBDDDK",
    ".KDBBBBBSSSSSSSSSBBBDK",
    ".KDDBBBBBBBBSSSBDDBBDK",
    "..KDDDDBBBBBBBBBBBDDK.",
    "...KKDDDDDDBBBBBBBDDK.",
    ".....KKKDDDDDDDDDDDK..",
    "........KKKKDDDDDKK...",
    "............KKKKK....."
  ] };
  const rightPaw = { x: 38, y: 38, rows: [
    ".............KKKK.....",
    "..........KKKBBBBKK...",
    ".......KKKBSSSSSSBBK..",
    ".....KKBSSSSSSSSSBBDK.",
    "...KKSSSSSSSSSSSSBBBK.",
    "..KSSSSSSSSSSSSSSBBBDK",
    ".KDSSSSSSSSSSSSSSBBBDK",
    ".KBSSSSDSSSSSSSBBBBDDK",
    "KDBSDSSSDSSSBBBBBBBDK.",
    "KDBSSDSSDBBBBBBBBDDDK.",
    "KDDBBDBBBBBBBBBDDDDK..",
    ".KDBBBBBBBBBDDDDDKK...",
    ".KDDDBBBBDDDDDDKK.....",
    "..KDDDDDDDDDKKK.......",
    "...KKDDDDKKK..........",
    ".....KKKK............."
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
    const rub = Math.round(3*Math.sin(t*Math.PI/4));
    paint(raccoon);
    paint(rightPaw,-rub,-1);
    paint(paw,rub);
    for (let i=0;i<3;i++) {
      const age = (t+3*i)%8;
      const x = 50+age+i;
      const y = 42-age*2+Math.round(age*age/5)-i*2;
      disc("d",x,y,1);
      dot(x,y-1,"W");
    }
    return canvas;
  };
})();
return raccoon_iso;
},
function(){
const fan_iso = (() => {
  // 舞いの扇　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#f19c68"
  };
  const pin = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KBSBBBK...",
    "..KSSSSBBBK..",
    ".KSSYYYGGBBK.",
    "KBSYFFYYGOBDK",
    "KBSYFFYGGOBDK",
    "KBBYYYGGGOBDK",
    "KBBGGGGGOHDDK",
    "KBBOOOOOHHDDK",
    ".KBBHHHHHDDK.",
    "..KDDDDDDDK..",
    "...KDDDDDK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 56, 1, 1);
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
    const age = (t+28)%56;
    const spread = 0.12+0.88*Math.min(1,age/15,(56-age)/15);
    const start = -1.05, arc = 2.1*spread;
    // 骨から先に、折り目に沿って金紙を重ねる。
    for (let i=0;i<=12;i+=2) {
      const a = start+arc*i/12;
      const x = Math.round(17*Math.sin(a));
      const y = Math.round(-18*Math.cos(a)-0.22*x);
      line("K",0,0,x,y,2);
      line("B",0,0,x,y);
    }
    for (let y=-48;y<=0;y++) {
      for (let x=-34;x<=34;x++) {
        const v = -(y+0.22*x)/1.1;
        const radius = Math.hypot(x,v);
        const angle = Math.atan2(x,v);
        const unit = (angle-start)/arc;
        if (radius<14 || radius>36 || angle<start-0.04 || angle>start+arc+0.04) continue;
        const sector = unit*12;
        const ridge = Math.abs(sector-Math.round(sector))*radius*arc/12;
        let c = Math.floor(sector)%2 ? "G" : "Y";
        const wave = radius-18-Math.sin(sector*1.9)*1.75;
        if (Math.abs(wave)<1.2) c="O";
        if (Math.abs(wave-2.5)<0.8) c="T";
        if ((unit-0.5)**2*2400+(radius-26.5)**2<31) c="R";
        if (ridge<0.7) c = c==="R" ? "E" : "T";
        if (radius>33) c="M";
        if (unit<0 || unit>1 || radius>=35 || radius<15) c="K";
        dot(x,y+2,"K");
        dot(x,y+1,c==="K" ? "K" : "H");
        dot(x,y,c);
      }
    }
    paint(pin);
    return canvas;
  };
})();
return fan_iso;
},
function(){
const taco_iso = (() => {
  // 彩りタコス　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#512531", V: "#153938", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const shell = { x: -5, y: 4, rows: [
    "...................................K..K..................................",
    "..............................KKKKKKKKKKKK.K.............................",
    "............................KKKKKKKGKKGKKKKKK............................",
    ".........................KKKKKGGGGGGGGGGGGKGKKK..........................",
    "......................KKKKKKGGIIGGGGGGGGGGGGGKKK.........................",
    ".....................KKKKGGGIIGGGGGGGGGGGGGGGGGKKK.......................",
    "....................KKGGGIIIGGGGGGGGGGGGGGGGGGGMMMKK.....................",
    "...................KKKGGIGGGGGGGGGGGGGGGGGGGGMMRRRMMKK...................",
    ".................KKKGGIIGGGGGGGGGGGGGGGGGGGMMRRRRRRRMMK..................",
    "................KKKGIIGGGGGGOGGGGGGGGGGGGGMIIRRRRRRRIIMK.................",
    "..............KKKGGGGGGGGGGYOOGGGGGGGGUYOOMEEIIRRRIIPPMK.................",
    ".............KKKGGIIGGGGGGGOOGGGGGUULLLLUUMEEEEIIIPPPPMK.................",
    "............KKGGGIGGGGGGGGGGGGGGLLLLLLLLLLMEEEEERPPPPPMK..KKK............",
    "............KKGGIGGGGGGGGGGGGGGULLLLLLULLLMEEEEERPPPPPMUKKMMMKK..........",
    "...........KKGGIGGGGGGGGGGGUULLLLLLLLLLLLLMMMEEERPPPMMMUMMRRRMMKK........",
    "..........KKGGIGGGGGGGGGGLLLLLULLLLUUULLLLMMMMMERPMMMMMMRRRRRRRMMKK......",
    ".........KKGGIGGGGGGGGGGULLLLLULLLLUUULLLLUMMMMMMMMMMMIIRRRRRRRIIMUKK....",
    "........KKGGIGGGGGGGGGGGLLLLLLUUUUUUUUUUUUUUUMMMMMMMLMEEIIRRRIIPPMLLUK...",
    ".......KKGGGGGGGGGGGUULULLLLUUUUUUOUUUUUUOUUUUUMMMUULMEEEEIIIPPPPMLLUUK..",
    ".......KKGGIGGGGGGLLLLLULLLLUUUUTTTTOUUTTTTOUUUUOUUULMEEEEERPPPPPMLUUUK..",
    "......KKGGIGGGMMMULLLLLUUUUUUUUTTTTOOJTTTTOOUUTTTTOUUMEEEEERPPPPPMUUUUK..",
    ".....KKGGGIGMMRRRMMLLLLUUUUOUUOOTTOOJHOTTOOJHTTTTOOUUMMMEEERPPPMMMUUUNK..",
    ".....KKGGIMMRRRRRRRMMUUUUTTTTOOOOOOJJHOOOOJJHOTTOOJUUMMMMMERPMMMMMUUUNK..",
    "....KKGGGMIIRRRRRRRIIMUUTTTTOOJOJJJJHOJJJJJHOOOOOJJHTTMMMMMMMMMMMUUNNK...",
    "....KKGGIMEEIIRRRIIPPMUUOTTOOJHOOJHJJJJJJHJJJJJJJJHOOTTOMMMMMMMUUOOJVK...",
    "...KKGGGGMEEEEIIIPPPPMUOOOOOJJHOJHJJJJJHHJJJJJHJHJJJOOOOJJMMMTTTOOOOJJK..",
    "...KKGGGGMEEEEERPPPPPMOOOJJJJHOJJJHHHHHHHHHHHHHHJJJJJJJJJHOTTTTOOJOOJJHK.",
    "..KKGGGGGMEEEEERPPPPPMOJOOJHJJJJJJHHHHHhhhHHHHhhHHHHHHJHJJJOTTOOJHOOJJHHK",
    "..KKGGGGYMMMEEERPPPMMMJHOOHJJJJJHHHhhhhhHHHHhhhHHHHHHhHJJJJOOOOJJHOJJJHHK",
    "..KKGGUULMMMMMERPMMMMMJHOJJHHHHHHHhhHHHHHHHHHHHHHHHhhhHHHHHHJJJJHOJJJJHhK",
    ".KKGLLLLLUMMMMMMMMMMMJHOJJJJHHHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHhJHJJJJJJHHhK",
    ".KKULLLLLUUTMMMMMMMJHJJJJJJHHhhhhHHHHHHHHHHHHHHHHHHHHHHHHHhhhHJJJJJHHHhhK",
    ".KKLLLLLLLTTTTMMMOOHJJJJJHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHhhK.",
    "KKULLLLUUUOTTOOJHOOJHHHHHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHhhhK..",
    "KKULLLLUUUOOOOJJHOJJJHHHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHhhhKK...",
    "KKUUUUUUUUUJJJJHOJJJJHhhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KKUUUUOUUOOJJHJJJJJJHHhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KKUUTTTTOOOOHJJJJJHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KKGTTTTOOJOOJHHHHHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KKGOTTOOJHOOJJHHHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK......",
    ".KKOOOOJJHOJJJHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK........",
    "..KKJJJJHOJJJJHhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...........",
    "...KKJHJJJJJJHHhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.............",
    "....KHJJJJJHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK................",
    ".....KHHHHHHHhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...................",
    "......KHHHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.....................",
    "......KHHhhhHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK........................",
    ".......KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK...........................",
    "........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.............................",
    "..........KHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK................................",
    "...........KKHHHHHHHHHHHHHHHHHHHHHHKKK...................................",
    ".............KHHHHHHHHHHHHHHHHHHHKK......................................",
    "..............KHHHHHHHHHHHHHHHKKK........................................",
    "...............KKHHHHHHHHHHKKK...........................................",
    ".................KHHHHHHHKK..............................................",
    "..................KKHHKKK................................................",
    "....................KK..................................................."
  ] };
  const front = { x: -1, y: 11, rows: [
    "..................................K..K................",
    ".............................KKKKKGKKGKKK.K...........",
    "...........................KKGGGGGGGGGGGGKGK..........",
    "........................KKKGGIIGGGGGGGGGGGGGKK........",
    ".....................KKKGGGIIGGGGGGGGGGGGGGGGGK.......",
    "....................KGGGIIIGGGGGGGGGGGGGGGGGGGGK......",
    "...................KKGGIGGGGGGGGGGGGGGGGGGGGGGGJK.....",
    "..................KGGIIGGGGGGGGGGGGGGGGGGGGGGGGGGK....",
    "................KKGIIGGGGGGOGGGGGGGGGGGGGGGGGGGGGJK...",
    "...............KGGGGGGGGGGYOOGGGGGGGGGYOOGGGGGGGTTK...",
    ".............KKGGIIGGGGGGGOOGGGGGGGGGGOOGGGGGGGTTTTK..",
    "............KGGGIGGGGGGGGGGGGGGGGGGGGGGOGGGGGTTTTTTJK.",
    "............KGGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTJK.",
    "...........KGGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTK.",
    "..........KGGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTTJK",
    ".........KGGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGTYOTTTTTTTTJK",
    "........KGGIGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTOOOTTTTTTTJK",
    ".......KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTOTTTTTTTTJK",
    ".......KGGIGGGGGGYOOGGYOOGGGGGGGGGGGGTTTTTTTTTTTTTOOJK",
    "......KGGIGGGGGGGOOGGGOOGGGGGGGGGGOGGTTTTTTTTTTTTTOOJK",
    ".....KGGGIGGGGGGGGOGGGGOGGGGGGGGGYOOTTTTTTTTTTTTOOOJJK",
    ".....KGGIGGGGGGGGGGGGGGGGGGGGGGGGOOTTTTTTTTTTOOOOOJJJK",
    "....KGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTOOOOOOJJJJK.",
    "....KGGIGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTOOOOOJJJJJJK..",
    "...KGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTOOOOOJJJJJJJKK...",
    "...KGGGGGGGGGGGGGGGGGGGGGGGGGTTTTTOOOOOOJJJJJJKKK.....",
    "..KGGGGGOGGGGGGGGGGGGGGGGGGGGTTTOOOOOJJJJJJKKK........",
    "..KGGGGYOOGGGGYOOGGGGGGGGGGTTOOOOOJJJJJJJKK...........",
    "..KGGGGOOGGGGGOOGGGGGGGGTTTOOOOOJJJJJJKKK.............",
    ".KGGGGGGGGGGGGGOGGGTGTTTOOOOOJJJJJJKKK................",
    ".KGGGGGGGGGGGGGGTTTGTOOOOOOJJJJJJKK...................",
    ".KGGGGGGGGGGGTTTGGGOOOOOJJJJJJKKK.....................",
    "KGGGGGGGGGGTTGGGOOOOOJJJJJJJKK........................",
    "KGGGGGGGTTTGGOOOOOOJJJJJJKKK..........................",
    "KGGGGTTTGGGOOOOOJJJJJJKKK.............................",
    "KGGTTGGGOOOOOJJJJJJJKK................................",
    "KGGGGOOOOOOJJJJJJKKK..................................",
    "KGGOOOOOJJJJJJKKK.....................................",
    "KGOOOJJJJJJJKK........................................",
    ".KOJJJJJJKKK..........................................",
    ".KJJJJKKK.............................................",
    "..KJKK................................................",
    "...K.................................................."
  ] };
  const tomato = { x: 20, y: 13, rows: [
    ".......K.......",
    ".....KKPKK.....",
    "...KKPPRPPKK...",
    ".KKPPRIIRRPPKK.",
    "KIPRRIPRRRRRPIK",
    "KEIIRRRRRRRIIRK",
    "KEEEIIRRRIIRRRK",
    "KEEEEEIIIRRRRRK",
    "KEEEEEEPRRRRRRK",
    "KMEEEEEPRRRRRMK",
    "KMMMEEEPRRRMMMK",
    ".KMMMMEPRMMMMK.",
    "..KKMMMMMMMKK..",
    "....KKMMMKK....",
    "......KKK......"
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
    const t = frame % 40;
    const fall = Math.min(14,Math.floor(t*t/11));
    const bounce = [1,3,4,3,2,0][t-13] || 0;
    paint(shell);
    turn(tomato,27,20,0.65*(1-fall/14)*180/Math.PI,0,fall-14-bounce,true);
    paint(front,12,10);
    return canvas;
  };
})();
return taco_iso;
},
function(){
const tent_iso = (() => {
  // 森のテント　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#f19c68", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const tent = { x: 0, y: -2, rows: [
    ".....................KKK............................................",
    "..............KKK..KKDDDK...........................................",
    ".............KDDDKKHDDDDK...........................................",
    ".............KDDDDDDDDDDK...........................................",
    ".............KDDDDDDDDDHKK..........................................",
    "..............KDDDDDDDTOHHKK........................................",
    "...............KKDDDDGGGTOHHKK......................................",
    "................KOIIIGGGHGTOHHKK....................................",
    "................KIIIIIIGHGGGTOHHKK..................................",
    "...............KHIIIIIIHIGGGGGTOHHKK................................",
    "...............KOIIIIIIHIIIGGGGGTOHHKK..............................",
    "..............KHIIIIIIHIIIIIIGGGGGTOHHKK..........KKK...............",
    "..............KOIIIIIIHIIIIIGGGGGGGGTOHHKK.KKK...KDDDK..............",
    ".............KHTIIIIIHIIIIGGGGGGGGGGGGTOHHKDDDK.KDDDDK..............",
    ".............KOIIIIIIHIIGGGGGGGGGGGGGGGGTOHDDDDKDDDDDK..............",
    ".............KOIIIIIIHGGGGGGGGGGGGGGGGGGGGTDDDDDDDDDK...............",
    "............KHGIIIIIHGGGGGGGGGGGGGGGGGGGGGGGDDDDDDDK................",
    "............KOIIIIIGHGGGGGGGGGGGGGGGGGGGGGGGGDDDDDK.................",
    "...........KHTIIIIIHGGGGGGGGGGGGGGGGGGGGGGGGGTDDDK..................",
    "...........KOGIIIIGHGTGGGGGGGGGGGGGGGGGGGGGGTTGGGJK.................",
    "...........KOGIIIIGHGTGGGGGGGGGGGGGGGGGGGGGGTJGGGGJK................",
    "..........KHTIIIIGHGTGGGGGGGGGGGGGGGGGGGGGGGTGGGGGGK................",
    "..........KOGIIIIGHGTGGGGGGGGGGGGGGGGGGGGGGTJGGjGGGJK...............",
    ".........KHTGIIIGHGTGGGGGGGGGGGGGGGGGGGGGGGTGGGjjGGGJK..............",
    ".........KOGIIIIGHGTGGGGGGGGGGGGGGGGGGGGGGTJGGjjjGGGGJK.............",
    "........KHTGIIIGHGGTGGGGGGGGGGGGGGGGGGGGGGTJGGjKjjGGGJK.............",
    "........KHTGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGTGGjjKKjjGGGJK............",
    "........KOGIIIGGHGTGGGGGGGGGGGGGGGGGGGGGGTJGGjKKKjjjGGGJK...........",
    ".......KHTGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGTGGjjKKKKjjGGGJK...........",
    ".......KOGGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKjjjGGGJK..........",
    "......KHTGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGTGGGjKKKKKKjjjGGGJK.........",
    "......KHTGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKKKKjjjGGJK.........",
    "......KOGGIGGHGGTGGGGGGGGGGGGGGGGGGGGGGTGGGjKKKKKKKKjjjGGGJK........",
    ".....KHTGIIGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjjKKKKKKKKKjjjGGGJK.......",
    ".....KOTGIGGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKKKKKKjjjjGGJK.......",
    "....KHTGGGGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjjKKKKKKKKKKKjjjjGGJK......",
    "....KOTGGGGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKKKKKKKKjjjjGGGJK.....",
    "...KHOGGGGGHGGTGGGGGGGGGGGGGGGGGGGGGGGGGGjKKKKKKKKKKKKKjjjjGGJJKK...",
    "..KKHTGGGGGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKKKKKKKKEKKjjjjGGDDDK..",
    ".KDDDTTGGGGHGTGGGGGGGGGGGGGGGGGGGGGGGGGGjKKKKKKKKKKEFFFFRjjjjGDDDK..",
    ".KDDDITTTGHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjjKKKKKKKKREFPPPPRRjjjGDDDDK.",
    ".KDDDTIITTHGTGGGGGGGGGGGGGGGGGGGGGGGJGGjKKKKKKKRREFRRRRRRRHHjjDDDDK.",
    ".KDDDTTTIITTTGGGGGGGGGGGGGGGGGGGGGGJGGGjKKKKKRRRRFERRRRRRRHHjGGDDDDK",
    "KDDDDOOTTHIITTTTTTTGGGGGGGGGGGGGGGGJGGjKKKKRRRRFFTEERRRRREHGGJJDDDDK",
    "KDDDDJOOHTTTIITTTTTTTTTTTTTTTGGGGGJGGGjKKRRRRFFTTPEEEEEEEHHJJJKKDDDK",
    "KDDDKHJJHOOTTTIITTTTTTTTTTTTTTTTTTJGGjKRRRRFFTTPPPPEEEEEHJJJKK.KDDDK",
    "KDDDKKKHJJOOOTTTIITTTTTTTTTTTTTTTTGGGRRRRFFTTPPPPEEMMMMJJJKK....KKK.",
    "KDDDK..KKHJJOOOTTTIITTTTTTTTTTTTTJGGPRRFFTTPPPPEEMMMMJJJKK..........",
    ".KKK.....KKHJJOOOTTTIITTTTTTTTTTTGGGPRRRTPPPPEEMMMMJJJKK............",
    "...........KKHJJOOOTTTIITTTTTTTTJGGGPPPPPPPEEMMMMJJJKK..............",
    ".............KKHJJOOOTTTIITTTTTTJGGjMPPPPEEMMMMGJJKK................",
    "...............KKHJJOOOOTTIITTTJGGGjMMMEEMMMMGJJKK..................",
    ".................KKHJJOOOOTTIITJGGjKKMMMMMMGJJKK....................",
    "...................KKHJJOOOOOTJDDDjKHHHGGGJJKK......................",
    ".....................KKHJJOOOOJDDDjHHGGGJJKK........................",
    ".......................KKHJJOJGDDDjGGGJJKK..........................",
    ".........................KKHJJDDDDGGJJKK............................",
    "...........................KKHDDDDJJKK..............................",
    ".............................KDDDJKK................................",
    ".............................KDDDK..................................",
    ".............................KDDDK..................................",
    "..............................KKK..................................."
  ] };
  const door = { x: -16, y: -1, rows: [
    "................K................",
    "...............KVK...............",
    "...............KNVK..............",
    "..............KVNVK..............",
    "..............KNUNVK.............",
    ".............KVNUNVK.............",
    ".............KNUUNNVK............",
    "............KVNULNNVK............",
    "............KNUULVNNVK...........",
    "...........KVNUULVNNVK...........",
    "...........KNUUULUVNVVK..........",
    "..........KVNUULUUVUNVK..........",
    "..........KNUUULUUVUNVVK.........",
    ".........KVNUUULUUVNUNVK.........",
    ".........KNUUNULUUNVUNVVK........",
    "........KVNUUNULUUNVNUNVK........",
    "........KNUUNNULUUNVNUNVVK.......",
    ".......KVNUUNNULUUNVNUNVVK.......",
    ".......KNUUUNNLUUUUNVNUNVVK......",
    "......KVNUUUNNLUUUUNVNUNVVK......",
    "......KNUUUNNNLUUUUNVNUNNVVK.....",
    ".....KVNUUUNNNLUUUUNVNNUNVVK.....",
    ".....KNUUUUNNULUUUUUNVNUNNVVK....",
    "....KVNUUUUNNUULUUUUNVNNUNVVK....",
    "....KNUUUUNNNUULUUUUNVNNUNVVVK...",
    "...KVNUUUUNNNUUULUUUNVNNUNNVVK...",
    "...KNUUUUUNNNUUULUUUNNVNNUNVVVK..",
    "..KVNUUUUUNNNUUUULUUUNVNNUNNVVK..",
    "..KNUUUUUNNNNUUUULUUUNVNNNNNVVVK.",
    ".KVNUUUUUNNUUUUUUUUUUNNNNNNNNVVK.",
    ".KVVVVVVVVVVVVVVNNNNNNNNNNNNNVVVK",
    "KVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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
    paint(tent);
    const pull = (1-Math.cos(t*Math.PI/24))/2;
    const w = door.rows[0].length;
    const width = Math.round(w*(1-0.59*pull));
    door.rows.forEach((row,j)=>{
      const dx = Math.round((w-width)*(0.5-j/66));
      for (let i=0;i<width;i++) {
        const c = row[Math.floor(i*w/width)];
        if (c===".") continue;
        const x = door.x+i+dx;
        dot(47+x,18+door.y+j-Math.round(j*pull*0.2)-Math.floor(x/2),c);
      }
    });
    return canvas;
  };
})();
return tent_iso;
},
function(){
const rainbow_iso = (() => {
  // 雨上がりの虹　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", Y: "#fff28a",
    b: "#2a56ae", o: "#ff6b22", g: "#7241b1", U: "#4db349",
    d: "#64ceff", f: "#633b70"
  };
  const clouds = { x: -35, y: -20, rows: [
    ".......................................................KKKKK.............",
    ".....................................................KKWWWWWKK...........",
    "...................................................KKWWWWWWWWWKK.........",
    "..................................................KWWWWWWWWWWWWCK........",
    "..................................................KWWWWWWWWWWWWWK........",
    ".................................................KWWWWWWWWWWWWWWCK.......",
    "................................................KWWWWWWWWWWWWWWWCCK......",
    "..............................................KKWWWWWWWWWWWWWWWWCCKKK....",
    ".............................................KWWWWWWWWWWWWWWWWWWCCWWCK...",
    "............................................KWWWWWWWWWWWWWWWWWWWCAWWCCK..",
    "...........................................KWWWWWWWWWWWWWWWWWWWCCAWWWCAK.",
    "...........................................KWWWWWWWWWWWWWWWWWWWCAAWWCCAK.",
    "..........................................KWWWWWWWWWWWWWWWWWWWWCAAWWCCASK",
    ".............KKKKK........................KWWWWWWWWWWWWWWWWWWWWCCWWCCCASK",
    "...........KKWWWWWKK......................KCWWWWWWWWWWWWWWWWWWWCCCCCCAASK",
    ".........KKWWWWWWWWWKK.....................KCWWWWWWWWWWWWWWWWWWCCCCCAASK.",
    "........KWWWWWWWWWWWWCK....................KCCCCCCWWWWWWWWWWWCCCCCAAASSK.",
    "........KWWWWWWWWWWWWWK....................KCACCWWCCWWWWWWWCCCCCCAASSSSK.",
    ".......KWWWWWWWWWWWWWWCK....................KCAAAAWWWWWCCCCCCCCCASSSSSK..",
    "......KWWWWWWWWWWWWWWWCCK...................KACCSSSSCCCCCCCCCCCSSSSSSSK..",
    "....KKWWWWWWWWWWWWWWWWCCKKK..................KKAACCCCCCCCCCCAAAASSSSKK...",
    "...KWWWWWWWWWWWWWWWWWWCCWWCK...................KKAAAAAAAAAAASSSSSSKK.....",
    "..KWWWWWWWWWWWWWWWWWWWCAWWCCK....................KKKSSSSSSSSSSSKKK.......",
    ".KWWWWWWWWWWWWWWWWWWWCCAWWWCAK......................KKKKKKKKKKK..........",
    ".KWWWWWWWWWWWWWWWWWWWCAAWWCCAK...........................................",
    "KWWWWWWWWWWWWWWWWWWWWCAAWWCCASK..........................................",
    "KWWWWWWWWWWWWWWWWWWWWCCWWCCCASK..........................................",
    "KCWWWWWWWWWWWWWWWWWWWCCCCCCAASK..........................................",
    ".KCWWWWWWWWWWWWWWWWWWCCCCCAASK...........................................",
    ".KCCCCCCWWWWWWWWWWWCCCCCAAASSK...........................................",
    ".KCACCWWCCWWWWWWWCCCCCCAASSSSK...........................................",
    "..KCAAAAWWWWWCCCCCCCCCASSSSSK............................................",
    "..KACCSSSSCCCCCCCCCCCSSSSSSSK............................................",
    "...KKAACCCCCCCCCCCAAAASSSSKK.............................................",
    ".....KKAAAAAAAAAAASSSSSSKK...............................................",
    ".......KKKSSSSSSSSSSSKKK.................................................",
    "..........KKKKKKKKKKK...................................................."
  ] };
  const rainbow = { x: -33, y: -37, rows: [
    "..................................KKKKKKKKKK....................",
    "..............................KKKKEEEEEEEEEEKKKK................",
    "...........................KKKEEEEEEERRRRRRRRREEKK..............",
    ".........................KKEEEEEERRRRRRRRRRRRRRRRRKK............",
    ".......................KKEEEEERRRRRRRRRRRRRRRRRRRRRRK...........",
    "......................KEEEEERRRRRRRRRoooooooRRRRRRRRRKK.........",
    "....................KKEEEERRRRRRRoooooooooooooooRRRRRRRK........",
    "...................KEEEEERRRRRRoooooooooooooooooooRRRRRRK.......",
    "..................KEEEERRRRRRoooooooooYYYYooooooooooRRRRRK......",
    ".................KEEEERRRRRoooooooYYYYYYYYYYYYoooooooRRRRRK.....",
    "................KEEEERRRRooooooYYYYYYYYYYYYYYYYYooooooRRRRK.....",
    "...............KEEEERRRRoooooYYYYYYYYYYYYYYYYYYYYYoooooRRRRK....",
    "..............KEEEERRRRooooYYYYYYYUUUUUUUUUUUYYYYYYoooooRRRRK...",
    ".............KEEEERRRoooooYYYYYUUUUUUUUUUUUUUUUYYYYYoooooRRRK...",
    "............KEEEERRRooooYYYYYUUUUUUUUUUUUUUUUUUUYYYYYooooRRRRK..",
    "...........KEEEERRRooooYYYYUUUUUUUdddddddddUUUUUUUYYYYooooRRRK..",
    "..........KEEEERRRooooYYYYUUUUUddddddddddddddUUUUUUYYYYoooRRRRK.",
    ".........KEEEERRRooooYYYYUUUUddddddddddddddddddUUUUYYYYooooRRRK.",
    ".........KEEERRRRoooYYYYUUUUddddddbbbbbbbdddddddUUUUYYYYoooRRRK.",
    "........KEEEERRRoooYYYYUUUddddddbbbbbbbbbbbbdddddUUUUYYYoooRRRRK",
    ".......KEEEERRRoooYYYYUUUdddddbbbbbbbbbbbbbbbdddddUUUYYYYoooRRRK",
    ".......KEEERRRoooYYYYUUUddddbbbbbbbggggbbbbbbbddddUUUUYYYoooRRRK",
    "......KEEEERRRoooYYYUUUddddbbbbbggggggggggbbbbbddddUUUYYYoooRRRK",
    "......KEEERRRoooYYYUUUddddbbbbgggggggggggggbbbbbdddUUUYYYoooRRRK",
    ".....KEEEERRoooYYYUUUddddbbbbgggggggfgggggggbbbbddddUUUYYYooRRRK",
    ".....KEEERRRoooYYYUUUdddbbbgggggKKKKKKKfgggggbbbbdddUUUYYYoooRRK",
    "....KEEEERRoooYYYUUUdddbbbggggKK.......KffggggbbbdddUUUYYYoooRRK",
    "....KEEERRRoooYYUUUdddbbbggggK.........KfffgggbbbdddUUUYYYoooRRK",
    "...KEEEERRoooYYYUUUdddbbbgggK...........KffggggbbbddUUUYYYoooRRK",
    "...KEEERRRoooYYUUUdddbbbgggK............KfffgggbbbdddUUYYYoooRRK",
    "..KEEEERRoooYYYUUUddbbbgggK.............KfffgggbbbdddUUYYYoooRRK",
    "..KEEERRRoooYYUUUdddbbbggK..............KfffgggbbbdddUUYYYoKKKK.",
    "..KEEERRRooYYYUUUddbbbgggK..............KfffgggbbbdddUUYKKK.....",
    ".KEEEERRoooYYYUUdddbbbggK...............KfffgggbbbdddKKK........",
    ".KEEERRRoooYYUUUdddbbgggK...............KfffgggbbbKKK...........",
    ".KEEERRRooYYYUUUddbbbggK.................KKfgggKKK..............",
    ".KEEERRoooYYYUUdddbbbggK...................KKKK.................",
    "KEEEERRoooYYUUUdddbbgggK........................................",
    "KEEERRRoooYYUUUddbbbgggK........................................",
    "KEEERRRooYYYUUUddbbbgggK........................................",
    "KEEERRRooYYYUUUddbbbgggK........................................",
    "KEEERRRooYYYUUdddbbbgggK........................................",
    "KEEERRoooYYYUUdddbbbgggK........................................",
    "KEEERRoooYYYUUdddbbbggK.........................................",
    "KEEERRoooYYYUUdddbbKKK..........................................",
    "KEEERRoooYYYUUddKKK.............................................",
    "KEEERRoooYYYKKKK................................................",
    "KEEERRoooKKK....................................................",
    ".KKERRKKK.......................................................",
    "...KKK.........................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 44, y + 55, 1, 1);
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
    const t = frame % 64;
    const elapsed = (t+36)%64;
    const end = Math.PI*Math.min(elapsed/30,1);
    each(rainbow,(x,y,c)=>{
      const angle = Math.atan2(Math.max(0,-y-x*0.32),-x*1.14);
      if (angle<=end) dot(x,y,c);
    });
    paint(clouds);
    if (elapsed>=28 && elapsed<=38) star(22,-22,5-Math.abs(elapsed-33),"W");
    return canvas;
  };
})();
return rainbow_iso;
},
function(){
const magnet_iso = (() => {
  // 馬蹄磁石　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a"
  };
  const magnet = { x: -21, y: -26, rows: [
    ".............................KKK........................",
    "...........................KKBBBK.......................",
    "..........................KBBBBWWK......................",
    "........................KKBBBWWWWCK.....................",
    "......................KKBBBWWWWWCCCK....................",
    ".....................KEEDWWWWWAAACCCK...................",
    "...................KKEEEDDWWAAAAAACCCK..................",
    ".................KKEEEPPPDDAAAAAAAACCK..................",
    "...............KKEEEPPPRRRDDAAAAAAAABBK.................",
    "..............KEEEPPPPRRRRRDDAAAAABBBSK.................",
    "............KKEEEPPPRRRRRRRRDDAABBBSSSK.................",
    "..........KKEEEPPPRRRRRRRRRRRDDBBBSSSSK.................",
    ".........KEEEPPPRRRRRRRRRRRRRRDDSSSSSSK.................",
    ".......KKEEEPPPRRRRRRRRRRRRRREMSSSSSSSK.................",
    "......KEEEPPPRRRRRRRRRRRRRREMMMSSSSSSDK.................",
    ".....KEEPPPRRRRRRRRRRRRRREEMMMMSSSSDDDK.................",
    "....KEEPPPPPRRRRRRRRRRREEMMMMMMSSSDDDK..................",
    "...KEEPPPPRRRRRRRRRRRREMMMMMMMMSDDDKK...................",
    "..KEEPPPPRRRRRRRRRRREMMMMMMMMMMDDDK............KK.......",
    "..KEEPPPRRRRRRRRRREEEMMMMMMMMMMDKK............KBBK......",
    ".KEEPPPRRRRRRRRREEEEEMMMMMMMMMKK............KKBBBCK.....",
    ".KEPPPPRRRRRRRREEEEEEMMMMMMMKK............KKBBBACCCK....",
    "KEEPPPRRRRRRRREEEEEEEMMMMMMK.............KBBBAAAACCK....",
    "KEEPPPRRRRRRREEEEEEEEMMMMKK............KKDBBAAAAAACCK...",
    "KEEPPPRRRRRRREEEEEEEMMMKK............KKERDDAAAAAAAACCK..",
    "KEPPPPRRRRRRREEEEEMMMKK............KKEERRRDDAAAAAAAWWWK.",
    "KEPPPPRRRRRREEEEMMMMK.............KEERRRRRRDDAAAAWWWWWBK",
    "KEPPPPRRRRRRREEMMMKK............KKERRRRRRRRRDDAWWWWWBBBK",
    "KEEPPPRRRRRRREMMKK............KKERRRRRRRRRRRRDDWWWBBBSSK",
    "KEEPPPRRRRRRREMK............KKEERRRRRRRRRRRRRRDDWBBBSSSK",
    "KEEPPPRRRRRRRREK...........KEERRRRRRRRRRRRRRPPPDDBSSSSSK",
    "KEEEPPPRRRRRRRREKKK......KKERRRRRRRRRRRRRRPPPEEESSSSSSSK",
    "KEEEPPPPRRRRRRRRREEKKKKKKEERRRRRRRRRRRRRPPPEEEEMSSSSSSSK",
    "KEEEEPPPRRRRRRRRRRRREEEERRRRRRRRRRRRRRRPPPEEEMMMSSSSSDDK",
    "KEEEEPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMMMMMSSSSDDDK",
    "KEEEEEPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPPPEEEMMMMMMMSSDDDKK.",
    "KMEEEEEPPPPPRRRRRRRRRRRRRRRRRRRRRRPPPEEEMMMMMMMMDDDDK...",
    "KMEEEEEEEPPPPPRRRRRRRRRRRRRRRRRRPPPEEEMMMMMMMMMMDDKK....",
    ".KMEEEEEEEPPPPPPPRRRRRRRRRRRRRPPPEEEMMMMMMMMMMMMKK......",
    ".KMEEEEEEEEEPPPPPPPPPRRRRRRPPPPEEEMMMMMMMMMMMMMK........",
    "..KMEEEEEEEEEEEPPPPPPPPPPPPPPEEEEMMMMMMMMMMMMKK.........",
    "..KMMEEEEEEEEEEEEEEEPPPEEEEEEEMMMMMMMMMMMMMKK...........",
    "...KMMEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMMKK.............",
    "....KMMEEEEEEEEEEEEEEMMMMMMMMMMMMMMMMMMMK...............",
    ".....KMMMEEEEEEEEEEEEMMMMMMMMMMMMMMMMMKK................",
    "......KMMMMEEEEEEEEEEMMMMMMMMMMMMMMMKK..................",
    ".......KKMMMMEEEEEEEEMMMMMMMMMMMMMKK....................",
    ".........KKMMMMMMEEEEMMMMMMMMMMMMK......................",
    "...........KKMMMMMMMMMMMMMMMMMKKK.......................",
    ".............KKKKMMMMMMMMMMKKK..........................",
    ".................KKKKKKKKKK............................."
  ] };
  const pin = { x: 27, y: -21, rows: [
    ".....KKK..........",
    "....KABWK.........",
    "...KAAABWK........",
    "...KDAAABWK.......",
    "...KDDAAABWKK.....",
    "....KDDAAAAWWK....",
    ".....KDDAAAABWK...",
    "....KDDDDAAAABWK..",
    "....KDWADDDAAABWK.",
    "...KDAWAADDDAAABDK",
    "...KAWAAADDDDABBDK",
    "..KAWAADDKKKDDDDDK",
    ".KDAAADDK...KDDDK.",
    ".KAAADDK.....KKK..",
    "KAADDKK...........",
    ".KKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 47, 1, 1);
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
    const pull = Math.max(0,Math.min(1,(t-3)/12,(41-t)/10));
    const snap = Math.round(7*pull*pull);
    paint(magnet);
    turn(pin,28,-7,0.22*(1-pull)*180/Math.PI,7-snap,snap-7,true);
    if (t>14 && t<20) star(28,-7,3-Math.abs(17-t),"Y");
    return canvas;
  };
})();
return magnet_iso;
},
function(){
const target_iso = (() => {
  // 命中の的　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 95;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", H: "#733828",
    b: "#2a56ae", d: "#64ceff", F: "#fff2ce"
  };
  const target = { x: -23, y: -29, rows: [
    "......................KKKKKKKKKK.....................",
    "...................KKKSSSSSSSSSSKKK..................",
    ".................KKSSSSSSSSSSSSSSSSKK................",
    "...............KKSBBBBBBBBBBSSSSSSSSSKK..............",
    ".............KKBMMMMMMMMMMBBBBBSSSSSSSSK.............",
    "...........KKMMPMRRRRRRRRMMMMBBBBSSSSSSSK............",
    "..........KMMPPPRRRRRRRRRRRRMMMBBBBSSSSSSKK..........",
    "........KKMPPPPPRRRRRRRRRRRRRRMMMBBBSSSSSSSK.........",
    ".......KMPPPPPPPPRRRRRRRRRRRRRRRMMBBBSSSSSSSK........",
    "......KMPWPPPPPPPRWWWWWWRRRRRRRRRRMBBBBSSSSSSK.......",
    ".....KMPWPPPPPPWWWWWWWWWWWWWRRRRRRRMMBBBSSSSSK.......",
    ".....KPWPPPPPWWWWWWWWWWWWWWWWWRRRRRRMMBBBSSSSSK......",
    "....KPWPPPPPWWWWWWWWWWWWWWWWWWWRRRRRRMMBBSSSSSSK.....",
    "...KMMPPPPPWWWWWWWWWWWWWWWWWWWWWWRRRRRMBBBSSSSSK.....",
    "...KMPPPPPWWWWWWWWWWPPPPWWWWWWWWWWRRRRRMBBBSSSSSK....",
    "..KMMPPPPWWWWWWWWPPPPPPPPPPWWWWWWWWRRRRMMBBSSSSSSK...",
    "..KMPPPPPWWWWWWPPPPPPPPPPPPPPWWWWWWWRRRRMBBBSSSSSK...",
    ".KMMPPPPWWWWWWPPPPPPPPPPPPPPPPWWWWWWCRREEMBBBSSSSSK..",
    ".KMPPPPPWWWWWPPPPPPPPPPPPPPPPPPWWWWCCRREEMMBBSSSSSK..",
    ".KMPPPPWWWWWWPPPPPPFFFFFFFPPPPPPWWWCCCREEEMBBBSSSSK..",
    ".KMPPPPWWWWWPPPPPFFFFFFFFFFFPPEEEWWCCCEEEEMMBBSSSSSK.",
    "KMMPPPWWWWWPPPPPFFFFFFFFFFFFFEEEEECCCCCEEEEMBBSSSSSK.",
    "KMPPPPWWWWWPPPPPFFFFFFFFFFFFFFEEEECCCCCEEEEMBBBSSSSK.",
    "KMPPPPWWWWWPPPPFFFFFFFFFFFFFFFFEEEECCCCCEEEMMBBSSSSK.",
    "KMPRRRWWWWWPPPPFFFFFFMMMMFFFFFFEEEECCCCCEEEEMBBSSSSSK",
    "KMRRRRWWWWPPPPFFFFFFMMRRRMFFFFFFEEEECCCCEEEEMBBSSSSSK",
    "KMRRRRWWWWPPPPFFFFFMRRRRRRMFFFFFEEEECCCCCEEEMBBBSSSSK",
    "KMRRRRWWWWPPRRFFFFFMRRRRRRRMFFFFFEEECCCCCEEEMMBBSSSSK",
    "KMRRRRWWWWRRRRFFFFFMRRRRRRRMFFFFFEEEECCCCEEEEMBBSSSSK",
    "KMRRRRWWWWRRRRFFFFFMRRRRRRRMFFFFFEEEECCCCEEEEMBBSSSSK",
    "KMRRRRWWWWRRRRFFFFFMRRRRRRRMFFFFFEEEECCCCEEEEMBBSSSSK",
    "KMMRRRWWWWWRRRFFFFFMRRRRRRRMFFFFFEEEECCCCEEEEMBBSSSSK",
    ".KMRRRWWWWWRRRRFFFFFMRRRRRRMFFFCCEEEECCCCEEEEMBBSSSSK",
    ".KMRRRRWWWWRRRRFFFFFFMRRRMMFCCCCCEEEECCCCEEEEMBBSSSSK",
    ".KMRRRRWWWWWRRRRFFFFFFMMMMCCCCCCEEEECCCCCEEEEMBBSSSSK",
    ".KMMRRRWWWWWRRRRFFFFFFFCCCCCCCCCEEEECCCCCEEEEMBBSSSK.",
    "..KMRRRRWWWWWRRRRFFFFCCCCCCCCCCREEEECCCCCEEEEMBBSSSK.",
    "..KMRRRRWWWWWRRRRRCCCCCCCCCCCCCRREEECCCCCEEEMMBSSSSK.",
    "..KMMRRRRWWWWWRRRRRCCCCCCCCCCCRRREECCCCCEEEEMBBSSSSK.",
    "...KMRRRRWWWWWWRRRRRRCCCCCCCRRRRRECCCCCCEEEEMBBSSSK..",
    "...KMMRRRRWWWWWWRRRRRRRRRRRRRRRRRRCCCCCEEEEEMBBSSDK..",
    "....KMRRRRWWWWWWWRRRRRRRRRRRRRRRRCCCCCCEEEEMMBSDDK...",
    ".....KMRRRRWWWWWWWRRRRRRRRRRRRRRCCCCCCEEEEEMBDDDDK...",
    ".....KMMRRRRWWWWWWWWRRRRRRRRRRCCCCCCCCEEEEMMDDDDK....",
    "......KMRRRRRWWWWWWWWWWRRRRCCCCCCCCCCEEEEEMDDDDK.....",
    ".......KMRRRRRWWWWWWWWWWWWCCCCCCCCCCEEEEEMMDDDDK.....",
    ".......KMMRRRRRRWWWWWWWWWWCCCCCCCCCEEEEEEMDDDDK......",
    "........KMMRRRRRRWWWWWWWWCCCCCCCCCEEEEEEMDDDDK.......",
    ".........KMMRRRRRRRWWWWWWCCCCCCCEEEEEEEMMDDDK........",
    "..........KKMRRRRRRRRRRWWCCCCEEEEEEEEEMMDDKK.........",
    "............KMMRRRRRRRRRRRRREEEEEEEEMMMDDK...........",
    ".............KMMMRRRRRRRRRREEEEEEEEMMDDKK............",
    "..............KKMMMRRRRRRRREEEEEEMMMDKK..............",
    "................KKMMMMRRRRREEEMMMMDKK................",
    "..................KKKMMMMMMMMMMDKKK..................",
    ".....................KKKKKKKKKKK....................."
  ] };
  const arrow = { x: -35, y: -2, rows: [
    "..................................KKK.",
    "................................KKCCBK",
    ".............................KKKCWWBBK",
    "..........................KKKCCWWCBBK.",
    "........................KKBCCWWCCBBBK.",
    ".......................KBCCWWCCCBBBBK.",
    "........................KBCCCCCBBBBK..",
    ".........................KKBCCBBBBBK..",
    ".........................KHGGBBBBBK...",
    "........................KHGHHHBBBBK...",
    ".......................KHGHHHKKBBBK...",
    "......................KHGHHHK.KBBK....",
    "....................KKHGHHHK...KBK....",
    "...................KHGGHHHK.....K.....",
    "..................KHGHHHHK............",
    ".................KHGHHHHK.............",
    "................KHGHHHKK..............",
    "..........KKKKKKHGHHHK................",
    ".......KKKbbbbHHCHHHK.................",
    "......KbbbbddHGCHHHK..................",
    ".....KbbddddHGCHHHK...................",
    "...KKbdddddHCCHHbbK...................",
    "..KbddddddHCHHHbbbK...................",
    ".KbddddddHCHHHbbbK....................",
    "KbbbbbbHGCHHHbbbbK....................",
    ".KKKKKHGHHHHbbdbbK....................",
    "....KHGHHHHbbdbbK.....................",
    "...KHGHHHdbddbdbK.....................",
    "...KHHHHbddbddbK......................",
    "...KHHHKbdbdbbK.......................",
    "....KKKKbdbbKK........................",
    "......KbbbbK..........................",
    "......KbbbK...........................",
    "......KbKK............................",
    ".......K.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 55, y + 40, 1, 1);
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
    paint(target);
    const age = (t+16)%48;
    if (age>=6) {
      const shift = Math.max(0,10-age)*3;
      const wobble = [0.1,-0.14,0.1,-0.07,0.05,-0.04,0.02][age-10] || 0;
      turn(arrow,0,0,wobble*180/Math.PI,-shift,shift,true);
    }
    return canvas;
  };
})();
return target_iso;
},
function(){
const scissors_iso = (() => {
  // 切り取り　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", c: "#258ee8", m: "#981859",
    p: "#ff90b5", u: "#ffcedc", d: "#64ceff", r: "#de4180"
  };
  const band = { x: 13, y: -20, rows: [
    ".KK............",
    "KmrKKKK........",
    "KmrpuupKKKK....",
    "KmrpuupppppKKK.",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrrrrrppppprmK",
    "KmruuuurrrrprmK",
    "KmrpuupuuuurrmK",
    "KmrpuupppppuumK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrpuupppppprmK",
    "KmrppppppppprmK",
    "KmmrrrrppppprmK",
    ".KKmmmmrrrrprmK",
    "...KKKKmmmmrrmK",
    ".......KKKKmmmK",
    "...........KKK."
  ] };
  const top = { x: -29, y: -27, rows: [
    "........KKKKKK.................................................",
    "......KKccccccKKK..............................................",
    "....KKcCCCCCCCCccK.............................................",
    "...KcddddCCCCCCCCcKK...........................................",
    "..KcddddddCCCCCCCCccK..........................................",
    "..KcddddddBBBCCCCCCCcK.........................................",
    ".KcdddddBBBBBBBBCCCCcK.........................................",
    ".KcddddBBccccccBBCCCCcK........................................",
    ".KddddBBccccccccBBCCCCcK.......................................",
    "KcddddBBcKKKKKKccBCCCCcK.......................................",
    "KcddddBcK......KcBBCCCcK.......................................",
    "KcddddBcK.......KcBddCCK.......................................",
    "KccdddBBK.......KcBdddCcK......................................",
    ".KcddddBK.......KBBddddcK......................................",
    ".KcddddBBK......KBBddddcK......................................",
    ".KccddddBBKKKKKKBBddddccK......................................",
    ".KcccddddBBBBBBBBdddddcKBK.....................................",
    "..KccdddddddBBBddddddccKABK....................................",
    "...KcccddddddddddddddccKAABK...................................",
    "...KccccddddddddddddccKAAAABK..................................",
    "....KcccccddddddddccccKAAAAABK.................................",
    ".....KKccccccccccccccKAAAAAABK.................................",
    ".......KcccccccccccKKBAAAAAAABK................................",
    "........KKKccccccKKDBBBAAAAAAABK...............................",
    "...........KKKKKK..KDBBBAAAAAAABK..............................",
    "...................KDDBBBAAAAAAABK.............................",
    "....................KDDBBBAAAAAAAAKK...........................",
    ".....................KDDBBBAAAAWAAABK..........................",
    "......................KDDBBBAAAAWWAAAKK........................",
    ".......................KDBBBBAAAAAWAAABK.......................",
    "........................KDBBBBAAAAAWWAAAKK.....................",
    "........................KDDBBBBAAAAAAWWAABKK...................",
    ".........................KDDBBBBAAAAAAAWAAABK..................",
    "..........................KDDBBBBBAAAAAAWWAABKK................",
    "...........................KDDDBBBBAAAAAAAWAAABK...............",
    "............................KDDDDBBBBAAAAAAWWAAAKK.............",
    ".............................KKDDDBBBBBAAAAAAWAAABK............",
    "...............................KKDDDBBBBAAAAAAWWAAAKK..........",
    ".................................KDDDBBBBBAAAAAAWAAABK.........",
    "..................................KKDDDBBBBAAAAAAWWAAAKK.......",
    "....................................KDDDDBBBBAAAAAAWWAABKK.....",
    ".....................................KKDDDBBBBBAAAAAAWAAABK....",
    ".......................................KKDDDBBBBAAAAAAWWAABKK..",
    ".........................................KDDDDBBBBAAAAAAWWAABK.",
    "..........................................KKDDDBBBBAAAAAAAWWWBK",
    "............................................KKDDDBBBBAAAAAAAABK",
    "..............................................KDDDBBBBBAAAAAABK",
    "...............................................KKDDDBBBBBBBBBBK",
    ".................................................KDDDDBBBBBBBBK",
    "..................................................KKDDDDDDDDDDK",
    "....................................................KKDDDDDDDDK",
    "......................................................KKKKKKKK."
  ] };
  const bottom = { x: -30, y: -7, rows: [
    ".......................................................KKKKKKKK.",
    ".......................................KKKKKKKKKKKKKKKKBBBBBBBBK",
    "..............................KKKKKKKKKBBBBBBBBBBBBBBBBCCCCCCCCK",
    "............................KKBBBBBBBBBCCCCCCCCCCCCCCCCWWWWCCCBK",
    ".............K............KKBBCCCCCCCCCCCCCCCCCWWWWWWWWCCCCCCBDK",
    "........KKKKKcKKKK......KKBBCCCCCCCCCCCCWWWWWWWCCCCCCCCCCCCCBBDK",
    "......KKcccCCCCCccKK..KKBBCCCCCCWWWWWWWWCCCCCCCCCCCCCCCCCCCBBBK.",
    ".....KccCCCCCCCCCCCcKKBBCCCCWWWWCCCCCCCCCCCCCCCCCCCCCCAAAABBBDK.",
    "....KcCCCCCCCCCCCCCCcKCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAABBBBBBDDK.",
    "...KcCCCCCCCCCCCCddddcKCCCCCCCCCCCCCCCAAAAAAAACCBBBBBBBBBBDDDK..",
    "..KcCCCCCBBBBBBBBdddddcKCCCCCCCCCAAAAACCCBBBBBBBBBBBBDDDDDDDK...",
    ".KcCCCCCBBcccccBBBddddcKCCCCCCCCCCCBBBBBBBBBBDDDDDDDDDDDDDKK....",
    ".KcCCCdBBccccccccBBddddcKCCCCCBBBBBBBDDDDDDDDDDDDDDDDKKKKK......",
    "KcddddBBccKKKKKccBBddddcKCCCBBBBDDDDDDDDDDDDDKKKKKKKK...........",
    "KcddddBccK....KKKcBddddcKCBBBBDDDDDDDKKKKKKKK...................",
    "KcddddBcK.....KDKcBddddcKBBBDDDDKKKKK...........................",
    "KcddddBK......KDDKBddddcKBDDDDKK................................",
    "KcddddBBK......KKBBddddcKDDDKK..................................",
    "KcddddBBKK.....KBBddddccKDKK....................................",
    "KccddddBBBKKKKKBBdddddccKK......................................",
    "KccdddddBBBBBBBBdddddccK........................................",
    ".KccddddddddddddddddcccK........................................",
    ".KcccddddddddddddddcccK.........................................",
    "..KcccdddddddddddccccK..........................................",
    "...KcccccdddddccccccK...........................................",
    "....KccccccccccccccK............................................",
    ".....KKccccccccccKK.............................................",
    ".......KKKKcKKKKK...............................................",
    "...........K...................................................."
  ] };
  const rivet = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "..KKWWCWWKK..",
    ".KWCCCCCCCWK.",
    "KWCCCCCCWCCWK",
    "KWCCCCWWCBCWK",
    "KCCCWWCBBCCCK",
    "KCCWCBBCCCCCK",
    "KCCCBCCCCCCCK",
    "KACCCCCCCCCDK",
    "KBCCCCCCCABDK",
    "KBAACCCCABDDK",
    ".KAAAAAABBDK.",
    "..KKAAAABKK..",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 38, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const angle = t<40 ? 0.34*Math.max(0,Math.sin(t*Math.PI/10)) : 0;
    const cut = Math.max(0,Math.min(10,t-25));
    each(band,(x,y,c)=>{
      const dy = y>6+Math.floor((x-20)*0.25) ? cut : 0;
      dot(x,y+dy,c);
    });
    turn(top,0,0,-angle*180/Math.PI,0,0,true);
    turn(bottom,0,0,angle*180/Math.PI,0,0,true);
    paint(rivet);
    return canvas;
  };
})();
return scissors_iso;
}
]);
