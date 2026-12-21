window.pixelBatch("231-iso",[
function(){
const woodcutter_iso = (() => {
  // 森のきこり　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 99;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", t: "#ffdab3", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const woodsman = { x: -4, y: -13, rows: [
    "..........KKK..........................",
    "........KKMMMKK........................",
    ".......KMMPPRMMK.......................",
    "......KMPPPPPRRMKKKKKK.................",
    ".....KMPPPPPPRREMMMMMMKKK..............",
    "....KMPPPPPPPRREERRRRRMMMKK............",
    "....KMPPPPPPRRREEPPRRRRRRMMKK..........",
    "....KMRPPPPRRRREMPPPRRRRRRRMMK.........",
    "....KMRRRRRRRREEMPPPPRRRRRRRRMK........",
    "....KMERRRRREEEMMPPPPRRRRRRRRRMK.......",
    "....KMREEEERRRRRRRRRRRRRRRRRRREMKK.....",
    "...KMRPRRRRRRRRRRRRRRRRRRRRRRRRRMMK....",
    "...KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK...",
    "..KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK..",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK.",
    "KMRRRRRRRRRRPPPPPRRRRRRRRRRRRRRRRRRRRMK",
    "KMRRRRPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRMK",
    "KMRRPEPPRPPPRPPPRPPPPPPPPRRRRRRRRRRRRMK",
    "KMERPPEPRPPPRPPPRPPPPPPPPRRRRRRRRRRRMMK",
    "KMEEPPPERPPPRPPPRPPPPPPPPRRRRRERRREMMMK",
    "KMEERRPERPPPRPPPRPPPPPPRRRERRREREEEMMMK",
    ".KMMMRRRRERRRPPPRRRRRRRRRREREEEEEEMMMK.",
    "..KKJMMMMMEERERRRRRRRRRRREEEEMMMMMtKK..",
    "...KOOOOOOMMMMMEREEEEEEEMMMMMtttttttK..",
    "..KJOOOOOOOOOIIMMMMMMMMMIIIIttttttttK..",
    "..KJOOOHHOOOtIIIIIIIIIIIIIItttttKKttsK.",
    "..KJJOOHttTHHIIIIIIIIKKIIItttttKKWKtsK.",
    "..KJJOOttttTHHHIIIIIKKWKIttttttKKKKtsK.",
    "..KJJJtttttTsHHHIIIIKKKKtttttttKBBKtsK.",
    "..KJJJttttTTsJHHIIIIKBBKttttttttKKtssK.",
    "..KJJJTttTTTsJHHHPPPtKKttstttssOtttssK.",
    "..KJJJTTTTTsHJJHHPPPPtttssssssssOtsssK.",
    "..KHJJsTTsssHJJHHHtttttHsssssssOOHHsK..",
    "...KJJJsssHHJJJJHHttttHHOssssOOOOHHHK..",
    "...KHJJHHHHTJJJJHHHHHHHHHOOOOOOOHHHHHK.",
    "....KHHJHJOTJJJJHJHHHHHHHHHHHHHHHHHHHHK",
    "....KHHHHJOJJJJJJHJHHHHHHHHHHHHHHHHHHHK",
    ".....KHHHHJOJJJJJHJJJHHHHHHHHHHHHHHHHHK",
    "......KHHHJJOOJJJJHJJJJHJJJJHHHHHHHHHK.",
    ".....KRKHHHJJJOJJJHJJJJHJJJJJJJJJJHHHK.",
    ".....KRPKjHHHJJOJJJHJJJJHJJJJJJJJHHHK..",
    ".....KMKRKHHHHHJJJJJHHJJHJJJJJJJHHHHK..",
    "....KMMKRRKHHHHHHJJJJJJJHJJJJJJHHHHK...",
    "....KRKRRRRKKHHHHHHJJJJJJJJJJHHHHHK....",
    "....KKERMMRMMKKHHHHHHHHJJJJHHHHHKKK....",
    "....KKRRRRMMMMPKKHHHHHHHHHHHHHKKMMK....",
    "....KKERRRRMMMMPPKKKKKHHHHHHKKjMMMK....",
    ".....KERRRRMMMPMMMMMMMKKKKKKjjMMMK.....",
    ".....KEEEMRMMMPPPPMPPRREEMKjjMMMMK.....",
    ".....KKEEEMMMMRRRRMRRREEMKjEMMMMMK.....",
    "....KTKKEEMMMMRRRRMRREEEMKEMMMMMKTK....",
    "....KOOKMMMMMMEEEEMEEEMMMKMMMMMKOOK....",
    "....KOOKKKMMMMMMMMMMMMMMKMMMMMMKOOK....",
    "....KHOOKMKKKKMMMMMMMKKKMMMMMMKOOjK....",
    "....KHHOOKKMMEKKKKKKKMMMMMMMKKOOjjK....",
    "....KHHOOOOKMMMMMMMMMMMMMMMKOOOHjjK....",
    "....KHHOOOOOKKKMMMMMMMMMKKKOOHHHjjK....",
    ".....KHHOOOOOOOKKKKKKKKKYHHHHHHjjK.....",
    ".....KbHHHOOOOOOOOOGIIYYYIIHHjjjaK.....",
    ".....KbBHHHHHHOOOOOGGGIIIYYHjjjaaK.....",
    "......KbBbHHHHHHHHHOGGGYYYYHjbaaKJKK...",
    "......KbBBBbbbHHHHHOOOGYYOOBaaaaKJJTK..",
    ".......KKBBBBBBbbbbbOOOOOOObaaKKJTTJK..",
    ".....KKJJKKBBBBBBBBBBBOOObbbKKJTTJJJK..",
    "....KTJJJJJKKKKBBBBBBBBbKKKKTTTJJJJJK..",
    "....KHTTJJJJJJJKKKKKKKKKHHHHHJJJJJJjK..",
    "....KHHJTTJJJJJJJJJJJTKHHHHHHJJJJjjjK..",
    "....KHHHJJTTJJJJJJJTTJKHHHHHHJJjjjjK...",
    "....KjHHHHJJTTJJJTTJJJKKKHHHHjjjjKK....",
    "....KjHHHHHHJJTTTJJJJJK..KKKHHjKK......",
    ".....KjHHHHHHHHJJJJJJjK.....KKK........",
    "......KHHHHHHHHJJJJjjjK................",
    ".......KKHHHHHHJJjjjjK.................",
    ".........KKHHHHjjjjKK..................",
    "...........KKKHHjKK....................",
    "..............KKK......................"
  ] };
  const axe = { x: 15, y: 6, rows: [
    "....................KKKK................",
    "...................KDDJJK...............",
    "...................KDSSDHK..............",
    "..................KDDAASSSKKKK..........",
    "..................KDBSSAASSSSSKKKKK.....",
    ".................KHDBBBSSAAAAASSSSSKKK..",
    ".................KDDBBBBBSSSSSAAAASSSSK.",
    "................KJDBBBBBBBBBSSSSSSSCSSK.",
    "...............KHODBBBBBBBBBBBSSSSSCSWK.",
    "...............KJDBBDBBBBBBBBBBSSSSCSWSK",
    "..............KHODBBBDDBBBBBBBBSSSSCSWSK",
    "..............KJOJDBBBBDDBBBBBBSSSSCSWSK",
    ".............KJOJJJDBBBBBDBBBBBSSSSCSWSK",
    "............KHOJJJHHDBBBBBBBBBSSSSSCSWDK",
    "............KJOJJHHKKDBBBBBBBSSSSSCSWSK.",
    "...........KHOJJJHK..KDBBBBBBSSSSSCSWDK.",
    "...........KJOJJHHK...KDBBBBSSSSSCSWSK..",
    "..........KHtttJHK.....KDBBSSSSSSCSWDK..",
    ".........KttttttsK......KDBBSSSSCSWDK...",
    "........KttttttttsK......KDBSSSCSWDDK...",
    "........KttttttttsK.......KDBSCSWDDK....",
    "......KKKtttttttssK........KDSSWDDK.....",
    "....KKHHHttttttssJK.........KDWDKK......",
    "...KHHtttHHttsssJJK..........KDK........",
    "..KHttttttsHssJJJK............K.........",
    ".KHttttttttsHJJKK.......................",
    ".KHtIIIIIttsHKK.........................",
    "KHtttttttttsJHK.........................",
    "KHttttttttssJHK.........................",
    "KHstttttttsJJHK.........................",
    ".KHtttttsssJHK..........................",
    ".KHsssssssJJHK..........................",
    ".KHHJssJJJJHK...........................",
    ".KJOHHJJJHHK............................",
    "KHOJJJHHHKK.............................",
    "KHJJJHHKK...............................",
    "KHHHHHK.................................",
    ".KHHHK..................................",
    "..KKK..................................."
  ] };
  const stump = { x: 33, y: 43, rows: [
    "..........KKKKKKK..........",
    "......KKKKIIIIIIIKKKK......",
    "....KKIIIIIIIIIIIIIIIKK....",
    "..KKIIIIIIITTTTTIIIIIIIKK..",
    ".KIIIIIITTIIIIIIITTIIIIIIK.",
    ".KIIIITTIIITTTTTIIITTIIIIK.",
    "KIIIITTIITTTTTTTTTIITTIIIIK",
    "KTIIITTIITTTTTTTTTIITTIIITK",
    "KTIIITTIITTTTTTTTTIITTIIITK",
    "KOIIIITTIIITTTTTIIITTIIIIHK",
    "KOTTIIIITTIIIIIIITTIIIITTHK",
    "KHOTTIIIIIITTTTTIIIIIHTJHHK",
    "KHOTTTTTIIIIIIIIIIITTHJJHHK",
    "KOHTTTHTTTTTTTTTTOOOOHJJHHK",
    "KOHTTTHTTTTTTTTHTOOOOHJJHHK",
    "KJHTTTHTTTTTTTTHTOOOOHJJHHK",
    "KJHTTHTTTTTTTTTTHOOOOHJJHHK",
    ".KHOTHTTTTTTTTTTHOOOOHJHHK.",
    ".KJOOHTTTTTTTTTTHOOOOHHHHK.",
    "..KKOOOOTOTTTTTTHJJJJHHKK..",
    "....KKOOOOOOOOOHOJJJJKK....",
    "......KKKKOOOOOOOKKKK......",
    "..........KKKKKKK.........."
  ] };
  const block = { x: 38, y: 35, rows: [
    "....KKKK.",
    "..KKIITTK",
    ".KITIIIIK",
    "KITIIIIIK",
    "KTIIIIIIK",
    "KTTIIIIIK",
    "KOTTIIIIK",
    "KOTTTTTTK",
    "KOTTTTTTK",
    "KOTTTTTTK",
    "KOTTHTTTK",
    "KOTTHTTTK",
    "KOTTHTTTK",
    "KOTTHTTTK",
    "KOTTHTTTK",
    "KJTTHTTTK",
    "KJOOTTTTK",
    ".KOOOOOOK",
    "..KKOOOOK",
    "....KKKK."
  ] };
  const chunk = { x: 45, y: 35, rows: [
    ".KKKK....",
    "KTTIIKK..",
    "KIIIITIK.",
    "KIIIIITIK",
    "KIIIIIITK",
    "KIIIIITTK",
    "KIIIITTHK",
    "KTTTTOJHK",
    "KTTTOOJHK",
    "KTTTOHJHK",
    "KTTTOHJHK",
    "KTTTOHJHK",
    "KTTTOHJHK",
    "KTTTOHJHK",
    "KTTTOOJHK",
    "KTTTOOJHK",
    "KTTTOJHHK",
    "KOOJJJHK.",
    "KOOJJKK..",
    ".KKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 23, 1, 1);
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
    const swing=Math.min(1,Math.max(0,Math.min((t-6)/5,(33-t)/12)));
    const split=Math.min(1,Math.max(0,Math.min(t-10,42-t)/4));
    paint(woodsman);
    paint(stump);
    turn(block,43,50,-0.51*split*180/Math.PI,0,0,true);
    turn(chunk,48,50,0.59*split*180/Math.PI,0,0,true);
    turn(axe,24,32,1.14*swing*180/Math.PI,0,Math.round(2*swing),true);
    if(t>10 && t<18){
      const k=t-10;
      disc("I",49+k,39-k*2+Math.round(k*k/4),1);
    }
    return canvas;
  };
})();
return woodcutter_iso;
},
function(){
const bonefish_iso = (() => {
  // 浮遊する骨魚　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#733828", c: "#258ee8",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", n: "#bcf4ff"
  };
  const tail = { x: -1, y: -1, rows: [
    ".KK................",
    "KHHKK..............",
    "KHIHHKKK...........",
    "KHTIIHHHKK.........",
    "KHHIFIIHHHK........",
    ".KHTIFFIIHHK.......",
    ".KHHIIIFFIHK.......",
    ".KHHTIIIIFHHK......",
    ".KHHTIIIIFIHK......",
    ".KHHHTIIIIFIHK.....",
    "..KHHTTTIIFIHHK....",
    "...KHHTITTTFIHK....",
    "....KHHTIITTTTHK...",
    ".....KHHTIIITTHHK..",
    "......KHHTIIIITHK..",
    ".......KHHTIIIITHK.",
    "......KHHTIIIFITHK.",
    "......KHHIIFFIITTHK",
    ".....KHHTFFIITTHHK.",
    "....KHHTIIITTHHKK..",
    "....KHTIITTHHKK....",
    "...KHHTTTHHHK......",
    "..KHHTTHHHKK.......",
    "..KHHHHHKK.........",
    ".KHHHHKK...........",
    "..KKKK............."
  ] };
  const rib = { x: -6, y: -14, rows: [
    "..K.........",
    ".KTK........",
    "KTTTK.......",
    "KHTTTK......",
    "KHTFTK......",
    ".KHTFTK.....",
    ".KHTFTK.....",
    "..KHTTTK....",
    "..KHTTTK....",
    "...KTTTKK...",
    "...KFFFIIK..",
    "..KFFFFFITK.",
    "..KFFFFFITK.",
    ".KIFFFFIITHK",
    ".KIFFFIIITHK",
    ".KIIIIIITTHK",
    "..KIIIITTHK.",
    "..KTTTTTHHK.",
    "..KTHHHHHK..",
    "..KTTTHKK...",
    "..KTTTK.....",
    "..KHTTTK....",
    "..KHITTK....",
    "...KTITTK...",
    "...KHITTTK..",
    "...KHHITTTK.",
    "....KHHHTHK.",
    ".....KKHHHK.",
    ".......KKK.."
  ] };
  const skull = { x: 29, y: 8, rows: [
    "...............KKKKK................",
    ".........KKKKKKHHHHHKK..............",
    "........KHHHHHHHTIIIHHKK............",
    ".......KHHHIIIIIFTFIIIHHKK..........",
    ".....KKHHHIIFFFFFFTFFFIIHHK.........",
    "....KHHHHIFFFFWWWWWTWFFFIIHK........",
    "...KHHHIIFFFWWFFFFTFFFFFFIIHK.......",
    "..KHHHIIFFWWHHHHHTFFFFFFFIIHK.......",
    ".KHHHIIFWWFHHHHHHHHTFFFFFFIIHK......",
    ".KHHIIFFFHHHHHKKKKHHTFFFFFFITHK.....",
    ".KHHIFFFFHHHKKKKKKKKHFFFFFFIITHK....",
    ".KHTFFFFHHHKKKKKKKKKKFFFFFFFITHK....",
    "KHHTFFFHHHKKKKKKKKKKKHIIIIIIIITHK...",
    "KHTIIFFHHHKKKKKKKKKKKKIIIIIIIITHK...",
    "KHTIIFFHHKKKKKKKKKKKKKIIIIIIIIITHK..",
    "KHTIIFFHHKKKKKKKKKKKKKIIIIIIHIITHK..",
    "KHTIIIIHHKKKKKKKKKKKKKIIIIIIHHITHK..",
    ".KHTTIIHHKKKKKKKKKKKKKIIIIIIKHITTHK.",
    ".KHTTTTHHKKKKKKKKKKKKKIIIIIIKHHITHK.",
    ".KHTTTTTHKKKKKKKKKKKKIIIIIIHHKHITHK.",
    ".KHHHTTTHHKKKKKKKKKKKIIIIIIKKKHHTHK.",
    "..KKHHHTTIIKKKKKKKKKIIIIIIIHHHTTTTHK",
    "...KKKHHHHIIIKKKKKKTIIIIIITTTTTTTTHK",
    "...KHHKKHHIIIIIKKIFIIIITTFIIIITTHHK.",
    "...KHHHTKKHIIIHHHHIFIITTTIFIIIHHHK..",
    "...KHHHTTIKIIIHHHHIFIIHTTTFIIHHHK...",
    "...KHHHHTTIKIKKKHHHIFIHHHHIFIKKK....",
    "....KHHHTTIIKFFHKKKIIHHHHHKIK.......",
    "....KHHHTTIIFFFFHIIKIKHHKKKIK.......",
    "....KHHHTTTIIFFFIIIFKFKKKKKKKKKK....",
    "....KHHHHTTIIFFFFFFFFFFHHHHHHHHHK...",
    "....KHHHHTTTIIFFFFFFFFFFHHTIITHHK...",
    ".....KHHHHHTTTIIFFFFFFFFFFIITHHK....",
    "......KKHHHHHHTTIIIIIIIIIITTTHHK....",
    "........KKHHHHHHHTTTTTTTTTTTHHK.....",
    "..........KKKHHHHHHHHHHHHHHHKK......",
    ".............KKKKKKHHHHHKKKK........",
    "...................KKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 20, 1, 1);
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
    const t = frame % 32;
    const phase=t*Math.PI/16;
    const wave=i=>Math.round((1.5+i*0.46)*Math.sin(phase-i*0.63));
    paint(tail,0,wave(5));
    for(let i=4;i>=0;i--){
      turn(rib,0,0,Math.sin(phase-i*0.63)*180/(8*Math.PI),35-5*i,25-Math.round(i*2.5)+wave(i),true);
    }
    paint(skull,0,wave(0));
    disc("c",45,24+wave(0),3);
    disc("n",45,24+wave(0),t%16<8?2:1);
    return canvas;
  };
})();
return bonefish_iso;
},
function(){
const hamster_iso = (() => {
  // 頬袋のハムスター　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", p: "#ff90b5", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const hamster = { x: -2, y: -6, rows: [
    "........................................KKKKK........",
    "......................................KKTITTTKK......",
    "....................................KKIIIIIITTTKK....",
    "...................................KTIIIIIIIITTTOK...",
    "......HHHHHHHKK....................KIIIIIttsITTTTK...",
    "....HHTIITTTTHHKK....KKKKKKKKKKKKKKIIIItttttssTTTOK..",
    "...HTIIIIIITTTOHTKKKKTTTTTTTTTTTTTKKKIttttttsssTTOOK.",
    "..HIIIIIIIITTTOOHKTTTTTTTTTTTTTTTTTTTKKKttttssspTOOK.",
    ".HTIIIIIIIITTTOOJHIIIIIIIIITTTTTTTTTTTTOKtttssspTOOK.",
    ".HIIIIIIIJJJTTOOJHIIIIIIIIIITTTTTTTTTTTTTKKsssppJOOJK",
    "HTIIIIIJJJJJJJOOOJHIIIIIIIIIITTTTTTTTTTTTTOKssppJOJJK",
    "HTIIIIJJJpppppJOJJHIIIIIIIIIIITTTTTTTTTTTTOOKppJJOJJK",
    "HTTIIJJJppttpppJJJHIIIIIIIIIIIIIITTTTTTTTTTOOKpJOJJK.",
    "HTTTTJJpttppttppJHIIIIIIIIIIIITTTTTTTTTTTTTOOOKJOJJK.",
    "HTTTTJJpppppppppHIIIIIIIIIIIIITTTTTTTTTTTTTTOOOKJJJK.",
    "HOTTTJJppppppppHIIIIIIITTIIIIITTTTTTTTTTTTTTOOOJKJK..",
    "HOOTTJJpppppppHIIIITITTTTTIIITTTTTTTTTTTTTTTOOOJJK...",
    ".HOOOOJppppppHITTTTITTTTTTTIITTTTTTTTTTTTTTTOOOOJK...",
    ".HJOOOOJppppHTTTTIITTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJK..",
    "..HJJJJJJppHTTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOJJK..",
    "..KHHJJJJJHITTTTTTTTTTTTTTTTTTTTIIITTTTTTTTOOOOOJJK..",
    "...KHHHHHHITTTTTTTTTTTTTTTTTTTIIIIFIITTTTTKKKTOOJJHK.",
    "...KTTHHHTTTTTTTTTTTTTTTTTTTTIIIFFFFIITTTKKWWKTOJJHK.",
    "...KTTTTTTTTTTTTTTTTTTTTTTTTIIIFFFFFFIITTKKWWKTOOJHK.",
    "...KTTTTTTTTTTTTTTTTKKKKKTTTIIIFFFFFFFITKKKKKKKOOOHK.",
    "...KTTTTTTTTTTTTTTTTKKWWKTTFIIFFFFFFFFIFKWKKKKKTOOJK.",
    "...KTTTTTTTTTTTTTTTKKKWWKKTFFIFFFFFFFFFFKKHHHKKOOOOK.",
    "...KTTTTTTTTTTTTTTTKKKKKKKFFFFFFFFFFFFFFFKHDHKTOOOOK.",
    "...KTTTTTTTTTTTTTTTKWKKKKKFFFFFFFFFFFFFFFKKKKKTPPPOJK",
    "...KOTTTTTTTTTTTTTTKKHHHKKFFFFFFFFFFFFFFFFKKKIPPPPPJK",
    "....KTTTTTTTTTTTTTTKKHDHKKFFFFFFsssssFFFFFFFFFPPPPPJK",
    "....KTTTTTTTTPPPPPFFKKKKKFFFFFFsPPPsssFFFFFFFFPPPPPJK",
    "...KTTTTTTTPPPPPPPPPKKKKKFFFFFFHsssHHFFFFFFFFFFPPPJJK",
    "...KTTTTTTTPPPPPPPPPFFFFFFFFFFFFHHHHFFFFFFFFFFFFIJJJK",
    "...KTTTTTTTPPPPPPPPPFFFFFFFFFFFFFHHFFFFFFFFFFFFFFTJJK",
    "...KTTTTTTTTTPPPPPFFFFFFFFFFFFFFHFFHFFFFFFFFFFFFFTJK.",
    "..KKTTTTTTTTTFFFFFFFFFFFFFFFFFHHWWHWHHFFFFFFFFFFFTJK.",
    "..KOKTTTTTTTTFFFFFFFFFFFFFFFFFFFWWHWWFFFFFFFFFFFTTJK.",
    "..KOKOTTTTTTTFFFFFFFFFFFFFFFFFFFCCHCCFFFFFFFFFFFTTK..",
    "..KOKOOTTTTTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTK...",
    "..KOOKOOOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTK...",
    "..KOOOKOOOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTK....",
    "..KJOOOKJOOOOOOFFFFFFFFFFFFFFFFFFFFFFFFFFTTTTTTKK....",
    "...KOOOOKKJJJJJJJFFFFFFFFFFFFFFFFFFIIIITTTTTTTKJK....",
    "...KOOOOOOKKJJJJJJJFFFFFFFFFFFIIIIIITTTTTTTTKKJJK....",
    "...KJOOOOOOOKKKKKKKKKTTTIIIIIITTTTTTTTTTTTKKTJJJK....",
    "....KJOOOOOOOOOOIIFFFKKKKTTTTTTTTTTTTTKKKKFFJJJK.....",
    "....KJJOOOOOOOOOIIIFFFFFFKKKKKKKKKKKKKFFFFFFJJJK.....",
    ".....KJJJOOOOOOOTIIFFFFFFFFFFFFFFFFFFFFFFFFFJJJK.....",
    ".....KJJJJJJOOOOOTIFFFFFFFFFFFFFFFFFFFFFFFFFtttKK....",
    "......KJJJJJJJJJJJTFFFFFFFFFFFFFFFFFFFFFFFFFttttsK...",
    ".......KJJJJJJJJJJTTFFFFFFFFFFFFFFFFFFFFFFFtttttssK..",
    "........KJJJJJJJJJJTTFFFFFFFFFFFFFFFFFFFFFttttttssJK.",
    ".........KHJJJJJJJJJTTFFFFFFFFFFFFFFFFFFFttttttsssJK.",
    "..........KHHHtttttttJTTFFFFFFFFFFFFFFFttttttsssssJK.",
    "..........KKttttttttttsJJJFFFFFFFFFFFJJssssssssssJK..",
    ".........KttttttttttttsssJJJJJJJJJJJJJKKsssssssJJK...",
    ".........KtttttttttttssssHHHJJJJJJJKKK..KKJJJJJKK....",
    ".........KttttttttttsssssHHHHKKKKKK.......KKKKK......",
    ".........KsttttsttssssssHKKKK........................",
    ".........KsssssssssssssHHK...........................",
    "..........KKsssssssssHHKK............................",
    "............KKHHHHHHHKK..............................",
    "..............KKKKKKK................................"
  ] };
  const left = { x: 2, y: 24, rows: [
    "........HHHHHHHHH........",
    "......HHFFFFFFFFIHH......",
    "....HHFFFFFFFFFFFFFHH....",
    "...HFFFFPPPPPPPPPFFFIH...",
    "..HFFFFPPPtttPPPPPFFFIH..",
    "..HFFFFPPPPPPPPPPPFFFFH..",
    ".HFFFFFPPPPPPPPPPPFFFFIH.",
    ".HFFFFFFPPPPPPPPPFFFFFIH.",
    "HFFFFFFFFFFFFFFFFFFFFFITH",
    "HIFFFFFFFFFFFFFFFFFFFFITH",
    "HIFFFFFFFFFFFFFFFFFFFITTH",
    ".HIFFFFFFFFFFFFFFFFFITTH.",
    ".HIIIFFFFFFFFFFFFFFIITTH.",
    "..HIIIIIIIIFFFFFIIITTTH..",
    "..HIIIIIIIIIIIIIIITTTTH..",
    "...HIIIIIIIIIIIITTTTTH...",
    "....HHTIIIIIITTTTTTHH....",
    "......HHTTTTTTTTTHH......",
    "........HHHHHHHHH........"
  ] };
  const right = { x: 37, y: 20, rows: [
    "......HHHHH......",
    "....HHFFFFFHH....",
    "...HFFFFFFFFIH...",
    "..HFFFPPPPPFFIH..",
    ".HFFFPtttPPPFFIH.",
    ".HFFFPPPPPPPFFIH.",
    "HFFFFPPPPPPPFFITH",
    "HFFFFFPPPPPFFFFIH",
    "HFFFFFFFFFFFFFIIH",
    "HFFFFFFFFFFFFFITH",
    "HFFFFFFFFFFFFFITH",
    "HIFFFFFFFFFFFIITH",
    "HIIFFFFFFFFFIITTH",
    ".HIIIIIIIIIIITTH.",
    ".HIIIIIIIIIITTTH.",
    "..HIIIIIIIITTTH..",
    "...HTIIITTTTTH...",
    "....HHTTTTTHH....",
    "......HHHHH......"
  ] };
  const seed = { x: 26, y: 31, rows: [
    ".......K.......",
    "......KDK......",
    ".....KDDDK.....",
    "....KDDADDK....",
    "...KDDCAADDK...",
    "..KDDDCDAADDK..",
    "..KDDWCDAAADDK.",
    ".KDDDWDDDAAADK.",
    ".KDDCWDDDAAADK.",
    ".KDDCWDDDAAADK.",
    "KDDDCCDDDDAADDK",
    "KDDDCCDDDDAADDK",
    "KDDDCCDDDDDADDK",
    "KDDDDCCDDDDADDK",
    ".KDDDCCDDDDDDK.",
    ".KDDDDCDDDDDDK.",
    ".KDDDDCDDDDDK..",
    "..KDDDDDDDDK...",
    "...KKDDDDKK....",
    ".....KKKK......"
  ] };
  const paws = { x: 15, y: 34, rows: [
    ".........................K..........",
    "......................KKKtKKKK......",
    ".....................KttttttttK.....",
    "..........K.........KststttttttKK...",
    "......KKKKtKKK......KsttstttttttsK..",
    ".....KttttttttK....KHssttstttttttK..",
    "...KKtttttttstsK...KHssstttttttttsK.",
    "..KstttttttsttsK....KHsssttttttttsK.",
    "..KtttttttsttssHK...KHsssttttttttsHK",
    ".KstttttttttsssHK....KHHssssstssssHK",
    ".KsttttttttsssHK......KHHsssssssHHK.",
    "KHsttttttttsssHK.......KHHHHHHHHHK..",
    "KHsssstsssssHHK.........KKHHHHHHK...",
    ".KHHsssssssHHK............KKKKKK....",
    "..KHHHHHHHHHK.......................",
    "...KHHHHHHKK........................",
    "....KKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 52;
    const feed=Math.min(1,Math.max(0,Math.min(t-4,34-t)/8));
    const y=-Math.round(feed*8);
    const puff=Math.min(1,Math.max(0,Math.min(t-12,46-t)/5));
    paint(hamster);
    if(puff){
      const shift=Math.round(puff*2);
      paint(left,-shift);
      paint(right,shift);
    }
    if(t<16 || t>46) paint(seed,0,y);
    paint(paws,0,y+(feed===1?t%2:0));
    return canvas;
  };
})();
return hamster_iso;
},
function(){
const clawguard_iso = (() => {
  // からくり鉤爪　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828"
  };
  const bracer = { x: -8, y: -5, rows: [
    ".............KKKKKKKKKK..........................",
    "...........KKGGOOOOOOOOKK........................",
    "..........KGGGGGGOOOOOOOOK.......................",
    "........KKGGGGGGGGGOOEEEOOK......................",
    ".......KYYYYGGGGGRRREEEEEEEKK....................",
    "......KYYYYYYYYRRRRRRREEEEEEEKKKK................",
    ".....KYYYYYYYYPPPRRRRRRRGOOYYHOOOK...............",
    ".....KYYYYYYYPPPPPPRRRGGHYYHOOEEOOK..............",
    "....KYYYYYYYPPPPPPPPPGHYYGRREEEEEEEKK............",
    "...KYYYYYYYPPPPPPPPYYHYGRRRRRREEEEEEEKKK.........",
    "...KYYYYYYPPPPPPPPYYYHYPPRRRRRRREEYYYGGOKK.......",
    "..KYYYYYYYPPPPPPPYYYHYPPPPPRRRRYYYYYYYYYGGK......",
    "..KYYYYYYPPPPPPPPYYHYPPPPPPPPRYYYYYYYYYYYGGK.....",
    ".KYYYYYYRRRPPPPPYYYHPPPPPPPPPYYYYYYYYYYYYYGGK....",
    ".KGGYYYYRRRRRPPYYYHPPPPPPPPPYYYYYYYYYYYYYYGGOK...",
    ".KGGGGYRRRRRRRRYYYHPPPPPPPPYYYYYYYYYYYYYYYYGGHK..",
    "KGGGGGGRRRRRRRYYYHPPPPPPPPYYYYYYYYYDDBDDDYYGGOK..",
    "KGGGGGGRRRRRRRYYYHRPPPPPPPYYYWWYYDBBSSSBBDDGGGHK.",
    "KGGGGGGRRRRRRYYYHRRRRPPPPYYYWWWWDBSSSSSSSBDDGGOK.",
    "KGGGGGRRRRRRRGYYHRRRRRRPOYYYYWWDBSSSSSSSSSBDGGOK.",
    "KGGGGGRRRRRRRGGHRRRRRRRRGYYYYYDBSSSSSSSSSSBDDGOK.",
    "KOOGGGRRRRRRGGGHRRRRRRRHYYYYYYDSSSSDDDDDSSBBDGOMK",
    "KOOOOORRRRRRGGGHRRRRRRROYYYYYDBSSSDOGGODDSSBDGOMK",
    "KOOOOOEERRRRGGGHRRRRRRRGYYYYYDBSSDOGGGYODSSBDGOMK",
    "KGGOOOEEEERRGGGHRRRRRRHGYYYYDBSSDOGGGYHODSSBDGOMK",
    "KGGGGOEEEEEEGGGHRRRRRROGYYYYDBSSDOGYYHGODSBBDGOMK",
    ".KGGGGEEEEEEOGGHRRRRRROGYYYYDBSSDOYHHGGODSBBDOHMK",
    ".KGGGGEEEEEEOOOHRRRRRROGYYYYDBBSDOHGGGOODSBDDOHK.",
    ".KHHGGGEEEEEOOOHEERRRMOGYYYYDBBSDOOGGOOODBBDDOHK.",
    "..KHHHHEEEEEGOOHEEEERMOGYYYYDBBSDOOOOOODBBDDOHMK.",
    "...KHHHMMEEEGGOHEEEEEMOGGYYYDDBBDDOOOODBBBDDOHMK.",
    "....KHHHMMMEEGGHEEEEEMOGGYYYDDBBBDDDDDBBBDDOOHK..",
    ".....KHHHMMMMGGGEEEEEMOOGGYYDDDBBBBBBBBBDDDOHMK..",
    "......KHHHMMMHGGEEEEEMHOOGGYYDDDBBBBBBBDDDOHHK...",
    ".......KKHHMMMHHMEEEEEHOOOGGGDDDDDDBDDDDDOOHMK...",
    ".........KKKKMMHHMMEEEHHOGOGGGDDDDDDDDDDOOHMK....",
    ".............KKMHHMMMEMHOOGOOGGGDDDDDDOOOHMMK....",
    "...............KKHHMMMMHHOOGGGGGGGGGGOOOHHMK.....",
    ".................KHHMMMMHHOOOOGGGGOOOOOHHMK......",
    "..................KHHMMMMHHOOOOOOOOOOHHMMK.......",
    "...................KKKKMMMHHHOOOOOHHHHMMK........",
    ".......................KKMMHHHHHHHHHMMMK.........",
    ".........................KMMMMMHMMMMMKK..........",
    "..........................KKMMMMMMMKK............",
    "............................KKKKKKK.............."
  ] };
  const top = { x: 25, y: 7, rows: [
    ".........................KKKKKKK.......",
    "..................KKKKKKKDDDDAAAKKKK...",
    "................KKDDDDDAAAAWWWWWAADDKK.",
    ".............KKKDDDAWWWWWWWWWAASSAAADDK",
    "...........KKDDDAAWWWWWWWAASSSSAADDKKK.",
    "........KKKDDAAWWWWWWWAASSSAAKKKKKK....",
    ".....KKKDDAAAWWWWWWWAASSADKKK..........",
    "...KKDDAAAWWWWWWWWAASSDDKK.............",
    ".KKDAAAAWWWWWWWWAASSDDKK...............",
    "KDAAAAWWWWWWWWAASSADKK.................",
    "KDAAAAAWWWWWAASSADKK...................",
    "KDDAAAAAWWAAAAADKK.....................",
    "KDDAAAAAAAAAAAKK.......................",
    ".KDAAAAAAAAADK.........................",
    ".KDDAAAAAADDK..........................",
    ".KDDAADDDDDK...........................",
    ".KDDDDDDDDK............................",
    ".KDDDDKKKK.............................",
    "..KKKK................................."
  ] };
  const middle = { x: 27, y: 16, rows: [
    ".KK....................................",
    "KDDKKK.................................",
    "KDDDDDKK...............................",
    "KDDDSSDDKKK............................",
    "KDDDSSSSWWDKKK.........................",
    "KDDDDSSSWWWWWDKKK......................",
    "KDDDDSSWWWWWWWWDDKKK...................",
    "KDDDDSSWWWWWWWWWWWDDKK.................",
    "KDDDDDSSAAWWWWWWWWWWWDKKK..............",
    "KDDDDDSSSSAAAWWWWWWWWWWDDKK............",
    "KDDDDDDDSSSSSAAAWWWWWWWWWWDK...........",
    ".KKDDDDDDDDSSSSSAASWWWWWWWWWKK.........",
    "...KKKDDDDDDDDSSSSAAASWWWWWWWDK........",
    "......KKKKDDDDDDSSSSSAAASWWWWWWK.......",
    "..........KKKDDDDDDSSSSSAAASWWWWK......",
    ".............KKKDDDDDDSSSSSAASSWWK.....",
    "................KKKDDDDDDSSSSAASSSKK...",
    "...................KKKKDDDDDDSSAASSDK..",
    ".......................KKKDDDDDDDAASDK.",
    "..........................KKKKKKDDDDDDK",
    "................................KKKKKK."
  ] };
  const bottom = { x: 25, y: 24, rows: [
    "....K..........................",
    "...KDKK........................",
    "...KDSDKK......................",
    "..KDDSSCDKK....................",
    "..KDDDSCCCDKK..................",
    ".KDDDDSSCWCCDKK................",
    ".KDDDDSSCCWWCSDKK..............",
    "KDDDDDSSCCCCWCCSDK.............",
    ".KDDDDDSSCCCCWWCCDK............",
    "..KDDDDSSCCCCCCWCCDK...........",
    "...KDDDSSSCCCCCCWWCDK..........",
    "....KKDDSSSSCCCCCCWCDK.........",
    "......KDDDSSSSCCCCCWCDK........",
    ".......KDDDSSSSSCCCCWCDK.......",
    "........KKDDDSSSSSCCCWSDK......",
    "..........KKDDDSSSSSCCWSDK.....",
    "............KDDDSSSSSSCWSDK....",
    ".............KKDDDSSSSSSCDK....",
    "...............KKDDSSSSSSSDK...",
    ".................KDDSSSSSSDK...",
    "..................KKDDSSSSSK...",
    "....................KKDSSSSDK..",
    "......................KDSSSSK..",
    ".......................KDSSSDK.",
    "........................KDDSSK.",
    ".........................KKDSK.",
    "...........................KDDK",
    "............................KDK",
    ".............................K."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 22, 1, 1);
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
    const t = frame % 42;
    const age=(t+10)%42;
    for(const [i,blade] of [middle,top,bottom].entries()){
      const reach=Math.max(0,Math.min(1,(age-2)/4,(32-age-4*i)/5));
      const x=Math.round(23*(reach-1));
      const y=Math.round((1-reach)*(i===1?10:i===2?-24:-9));
      each(blade,(u,v,c)=>{ if(u+x>=18) dot(u+x,v+y,c); });
    }
    paint(bracer);
    if(age>=8 && age<=15){
      const k=age-8;
      star(33+3*k,21+k,2,"W");
    }
    return canvas;
  };
})();
return clawguard_iso;
},
function(){
const pizza_iso = (() => {
  // とろけるピザの一切れ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#87df73", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const slice = { x: -4, y: -3, rows: [
    "....................KKKKK........................................",
    "..................KKHHHHHKK......................................",
    "................KKHHTTTJJHHK.....................................",
    "..............KKHHTTIIITJJJHK....................................",
    ".............KHHTTIIIIIITJJHHK...................................",
    "............KHJTIIIIIIIIITJJHK...................................",
    "...........KHJTIIIIIIIIIITJJHHK..................................",
    "..........KHJTIIIIIIIIIIITJJHHK..................................",
    ".........KHJTIIITOTTIIIITOJJHHK..................................",
    "........KHHTIIIITTTIIIITOOJJHHK..................................",
    "........KHTIIIIIIIIIIITOOJJHHHKK.................................",
    ".......KHJTIIIIIIIIITTOOJJJHHPRRKK...............................",
    "......KHJTIIIIIIIITTOOOJJJHHHPRRROKK.............................",
    ".....KHJTIIIIIIIIITOOJJJHHHHPPRRREOOKK...........................",
    "....KHHTIIIIIIIIITOJJJHHHHHRRPRRREGGOOKK.........................",
    "....KHTIIIIIIIIITOOJJHHHHHRRRRRREEYGGGOOKK.......................",
    "...KHHTIIIIIIIITOOJJHHHHERRRRREEEMYYYGGGOOKK.....................",
    "...KHTIIIIIIIITOOJJJHHNEEEEEEEEENNNNYYYGGGOOKK...................",
    "..KHHTIIIIIIIITOJJJHHHNNMMMMMMNNUUNNNNYYYGGGOOKK.................",
    "..KHTIIIIIIIITOJJJHHHNNNYYMMNNUULLUUNNNNYRRRRROOKK...............",
    ".KHHTIIIIIIIITOJJHHHVVNNNYYVUULLNNNNUUNNVPPPPPRROOKK.............",
    ".KHTIIIIIIIITOJJHHHYYVNNNYYVLLNNVVVVNNNNVPPPPPRRRGOOKK...........",
    "KHHTIIIIIIIITOJJHHYRRRVNVYYVLNNVVVVVVVVVVPPPPPRRREGGOOKK.........",
    "KHHTIIIITTOTOJJHHHPPPPVVVRYVLNNVYYYYVVVVRRRRRPRRREYGGGOOKK.......",
    "KHHTIIIIOTTTOJJHHPIPPPPPRRRVUNNVYYYYYEERRRRRRRRREEYYYGGGOOKK.....",
    "KHHTIIIIIIITJJHHHPPPPPPPRRRVNNNVYNNYYMNEERRRRREEEMYYYYGGGGOOKK...",
    "KHHTIIIIIIITJJHHRRRRRRRPRRRVVVVVNNNNNNNNEEEEEEEEMYGGGTTTGGGGOOKK.",
    "KHHTIIIIIIITJJHHERRRRRRRRREEVVVGVNNNNNNVMMMMMMMMGGGGGGGGTTTGGGOOK",
    "KHHTIIIIIIITJJHHEEERRRRREEEMGGGGVVVNNNVVGGMMMFFFFFGGGGFFFGGGGGOOK",
    "KHHTIIIIIIOTJJHHMEEEEEEEEEMGGGGGGGVVVVVGGFFFFGGGGGFFFFGGGGGGGOOOK",
    "KHHTIITIIIITJJHHGMMMMMMMMMGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOEEEEEEEK",
    "KHHTIITIIIITJJHHGGGGMMMGGGGGGGGGGGGGOOOOGOOEEEEEEEEEEEEEETTTTTTHK",
    "KHHOTIITIITOJJHHGGGGGGOOOOOOOOEEEEEEGEEEGEETTTTTTTTIIIIIIIJJJJJHK",
    "KHHOOTITTTOOJJHHEGGGGGEEEEOOOOOTTTTTTGGGTTTTTTTJJJJJJJJJJJJJJJJHK",
    "KHHHOOTTTTTJJHHHTGGGIIIIIITOOOTTTTTTJJJJJJJJJJJJJJJJJJJJJHHHHHHHK",
    ".KHHJOOOOOJJJHHTTTTTTTTTTJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHKKKKKK.",
    ".KHHHHJJJJJHHHHJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHKKKKKKKKKKK.......",
    "..KHHHHHHHHHHHJJJJJJJJJJJHHHHHHHHHHHHKKKKKKKKKK..................",
    "...KHHHHHHHHHJHHHHHHHHHHHHKKKKKKKKKKK............................",
    "....KKHHHHHHHHHKKKKKKKKKKK.......................................",
    "......KKKKKKKKK.................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 20, 1, 1);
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
    const t = frame % 40;
    const stretch=(1-Math.cos(t*Math.PI/20))/2;
    for(const [x,y,len] of [[41,30,7],[51,29,4]]){
      const top=y-Math.round((x-10)*0.27*stretch);
      const end=y+len+Math.round(stretch*6);
      for(let j=top-2;j<end;j++){
        for(let i=-1;i<3;i++) dot(x+i,j,i<0 || i>1?"J":"Y");
      }
      disc("O",x,end,2);
      disc("Y",x,end-1,1);
    }
    turn(slice,10,25,-0.28*stretch*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return pizza_iso;
},
function(){
const ferriswheel_iso = (() => {
  // 夜の観覧車　96コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    V: "#154336", U: "#4db349", L: "#adec55", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", I: "#ffdf9e", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const legs = { x: -22, y: -4, rows: [
    "......................K.......................",
    "....................KKZKK.....................",
    "...................KXnXZQK....................",
    "...................KXnnXZQK...................",
    "..................KXnXnXZZK...................",
    "..................KXnXXnXZQK..................",
    ".................KXnXXXXnXZQK.................",
    ".................KXnXXXXnXZZK.................",
    "................KXnXXZZXXnXZQK................",
    "................KXnXXZQXXXnXZQK...............",
    "...............KXnXXZZQQXXnXZZK...............",
    "...............KXnXXZQQQQXXnXZQK..............",
    "..............KXnXXZZQKKQXXXnXZQK.............",
    "..............KXnXXZQQK.KQXXnXZZK.............",
    "..............KXnXZZQK..KQQXXnXZQK............",
    ".............KXnXXZZQK...KQXXXnXZQK...........",
    ".............KXnXXZQK.....KQXXnXZZK...........",
    "............KXnXXZZQK.....KQQXXnXZQK..........",
    "............KXnXXZQQK......KQXXnXZZK..........",
    "...........KXnXXZZQK........KQXXnXZQK.........",
    "...........KXnXXZQQK........KQXXXnXZQK........",
    "..........KXnXXZZQK..........KQXXnXZZK........",
    "..........KXnXXZQQK..........KQQXXnXZQK.......",
    ".........KXnXXZZQK............KQXXXnXZQK......",
    ".........KXnXXZQQK.............KQXXnXZZK......",
    ".........KXnXZZQK..............KQQXXnXZQK.....",
    "........KXnXXZZQK...............KQXXXnXZQK....",
    "........KXnXXZQK.................KQXXXXZZK....",
    ".......KXnXXZZQK................KKXXXXXXXQK...",
    ".......KXnXXZQQK............KKKKnnXXXXXXXXXKK.",
    "......KXnXXZZQK.........KKKKZZZZZZnnXXXXXXXnnK",
    "......KXnXXZQQK....KKKKKZZZZZZZZQQZZnnXXXnnXXK",
    ".....KXnXXZZQKKKKKKZZZZZZZZZZZZZQQQQZZnnnXXQQK",
    ".....KXnXXZQQKZZZZZZZZZZZZZZQQQQQQQQQQZXXQQQQK",
    "...KKXXXXZZZZZZZZZZZZZZZQQQQQKKKKKKKQQQQQQQKK.",
    ".KKXXXXXXXZZZZZZZZZQQQQQQKKKK.......KKQQQKK...",
    "KnnXXXXXXXXXZZQQQQQQKKKKK.............KKK.....",
    "KZZnnXXXXXXXnnQKKKKK..........................",
    "KQQZZnnXXXnnXXK...............................",
    "KQQQQZZnnnXXQQK...............................",
    ".KKQQQQZXXQQQQK...............................",
    "...KKQQQQQQQKK................................",
    ".....KKQQQKK..................................",
    ".......KKK...................................."
  ] };
  const rim = { x: -22, y: -26, rows: [
    ".......................HHHHHHHHHHH...........",
    ".....................HHGGGGGGGGGGGHH.........",
    "...................HHGGYYYYYYYYYYYGGHH.......",
    "..................HGGYYYGGGGGGGGGYYYGGH......",
    "................HHGYYYGGHIIIIIIIIGGYYYGH.....",
    "...............HGGYYGGIIII......IIIGGYYGH....",
    "..............HGYYGGIII...........IIHGYGH....",
    ".............HGYYGHII..............IIHGYGH...",
    "............HGYYGII.................IIGYYGH..",
    "...........HGYYGII...................IHGYGH..",
    "..........HGYGGII.....................IGYYGH.",
    ".........HGYGHII......................IHGYGH.",
    "........HGYYGII........................IGYGH.",
    ".......HGYYGII.........................IGYYGH",
    ".......HGYGII..........................IHGYGH",
    "......HGYGHI...........................IHGYGH",
    ".....HGYYGII...........................IHGYGH",
    ".....HGYGHI............................IHGYGH",
    "....HGYGHI.............................IIGYGH",
    "....HGYGII.............................IHGYGH",
    "...HGYGHI..............................IHGYGH",
    "...HGYGII..............................IHGYGH",
    "..HGYYGI...............................IHGYGH",
    "..HGYGHI...............................IGYYGH",
    "..HGYGI................................IGYGH.",
    ".HGYGHI...............................IIGYGH.",
    ".HGYGHI...............................IHGYGH.",
    ".HGYGII...............................IHGYGH.",
    ".HGYGI................................IGYGH..",
    "HGYYGI...............................IHGYGH..",
    "HGYGHI...............................IGYYGH..",
    "HGYGHI..............................IIGYGH...",
    "HGYGHI..............................IHGYGH...",
    "HGYGHI.............................IIGYGH....",
    "HGYGHI.............................IHGYGH....",
    "HGYGHI............................IHGYGH.....",
    "HGYGHI...........................IIGYYGH.....",
    "HGYGHI...........................IHGYGH......",
    "HGYGHI..........................IIGYGH.......",
    "HGYYGI.........................IIGYYGH.......",
    ".HGYGI........................IIGYYGH........",
    ".HGYGHI......................IIHGYGH.........",
    ".HGYYGI.....................IIGGYGH..........",
    "..HGYGHI...................IIGYYGH...........",
    "..HGYYGII.................IIGYYGH............",
    "...HGYGHII..............IIHGYYGH.............",
    "....HGYGHII...........IIIGGYYGH..............",
    "....HGYYGGIII......IIIIGGYYGGH...............",
    ".....HGYYYGGIIIIIIIIHGGYYYGHH................",
    "......HGGYYYGGGGGGGGGYYYGGH..................",
    ".......HHGGYYYYYYYYYYYGGHH...................",
    ".........HHGGGGGGGGGGGHH.....................",
    "...........HHHHHHHHHHH......................."
  ] };
  const axle = { x: -7, y: -6, rows: [
    ".....KKKKKKK.....",
    "...KKYYYYYGGKK...",
    "..KGYYYYYYYYGOK..",
    "..KYYYYYPPPYYOK..",
    ".KYYYYPWWPPRRYOK.",
    ".KYYYYPWWPPRRYOK.",
    "KGYYYPPPPPPRRMOHK",
    "KGGYYRPPPPRRRMOHK",
    "KGGYYRPPPRRRMMHHK",
    ".KGGYYRRRRRMMOHK.",
    ".KOGGYMRRRMMMHHK.",
    "..KOOOOYMMMHHHK..",
    "..KHOOOOOOHHHHK..",
    "...KKHHHHHHHKK...",
    ".....KKKKKKK....."
  ] };
  const apple = { x: -7, y: -6, rows: [
    ".......K.......",
    "......KHK......",
    ".....KYGGK.....",
    ".....KOGOK.....",
    "...KKPHHHPKK...",
    ".KKPPPPPPPPPKK.",
    "KPPPPPPPPPPPPPK",
    "KMPPPPPPPPPPPMK",
    "KMMMPPPPPPPMMMK",
    "KPMMMMPPPMMMMPK",
    "KRPPMMMMMMMPPRK",
    "KMnRPPMMMPPnRMK",
    "KMnnnRPMPCCCMMK",
    "KMnnnCRMCCCCMMK",
    "KMRRnCMMCCMRRMK",
    "KMRRRRMMMRRRRMK",
    "KMMMRRRRRRRMMMK",
    ".KMMMMRRRMMMMK.",
    "..KKMMMMMMMKK..",
    "....KKMMMKK....",
    "......KKK......"
  ] };
  const pear = { x: -7, y: -6, rows: [
    ".......K.......",
    "......KHK......",
    ".....KYGGK.....",
    ".....KOGOK.....",
    "...KKLHHHLKK...",
    ".KKLLLLLLLLLKK.",
    "KLLLLLLLLLLLLLK",
    "KVLLLLLLLLLLLVK",
    "KVVVLLLLLLLVVVK",
    "KLVVVVLLLVVVVLK",
    "KULLVVVVVVVLLUK",
    "KVnULLVVVLLnUVK",
    "KVnnnULVLCCCVVK",
    "KVnnnCUVCCCCVVK",
    "KVUUnCVVCCVUUVK",
    "KVUUUUVVVUUUUVK",
    "KVVVUUUUUUUVVVK",
    ".KVVVVUUUVVVVK.",
    "..KKVVVVVVVKK..",
    "....KKVVVKK....",
    "......KKK......"
  ] };
  const sky = { x: -7, y: -6, rows: [
    ".......K.......",
    "......KHK......",
    ".....KYGGK.....",
    ".....KOGOK.....",
    "...KKdHHHdKK...",
    ".KKdddddddddKK.",
    "KndddddddddddnK",
    "KanndddddddnnaK",
    "KaaanndddnnaaaK",
    "KnaaaannnaaaanK",
    "KcnnaaaaaaanncK",
    "KancnnaaannncaK",
    "KannncnanCCCaaK",
    "KannnCcaCCCCaaK",
    "KaccnCaaCCaccaK",
    "KaccccaaaccccaK",
    "KaaacccccccaaaK",
    ".KaaaacccaaaaK.",
    "..KKaaaaaaaKK..",
    "....KKaaaKK....",
    "......KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 39, 1, 1);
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
    const t = frame % 96;
    paint(legs);
    paint(rim);
    const cars=[apple,pear,sky];
    const positions=[];
    for(let i=0;i<6;i++){
      const a=t*Math.PI/48+i*Math.PI/3;
      const x=Math.round(20*Math.cos(a)),y=Math.round(23*Math.sin(a)-8*Math.cos(a));
      positions.push([x,y,cars[i%3]]);
      line("H",0,0,x,y,2);
      line("G",0,0,x,y);
      line("Y",0,-1,x,y-1);
    }
    for(const [x,y,car] of positions) paint(car,x,y);
    paint(axle);
    return canvas;
  };
})();
return ferriswheel_iso;
},
function(){
const coconuttree_iso = (() => {
  // 南の島のヤシ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    J: "#aa5128"
  };
  const trunk = { x: -1, y: 10, rows: [
    ".........................KKKKKKKKKKKK.",
    "........................KJOOOOOJJJJHHK",
    "........................KJOTOOOJJJJHHK",
    "........................KJOTOOJJJJJHHK",
    "........................KJOTOOJJJJHHK.",
    ".......................KJOTOOOJJJJHHK.",
    "...................KKKKKJOTOOJJJJJHHK.",
    "..................KJOOOOJOOOOJJJJJHHK.",
    "..................KJOTOOJJOOJJJJJHHK..",
    "..................KJOTOOHJJOJJJJJHHK..",
    "..................KJOTOOHHHJJJJHHHHK..",
    ".................KJOTOOOOJHHHHHHHKK...",
    "...............KKKJOTOOOJJJJHHHHK.....",
    "..............KJOOJOOOOOJJJJJJHHK.....",
    "..............KJOTJJOOOJJJJJJHHK......",
    "..............KJOTHHJJOJJJJJJHHK......",
    "..............KJOTHHHHJJJJHHHHHK......",
    ".............KJOTOOOHHHHHHHHHKK.......",
    "...........KKKJOTOOOJJJHHHHHK.........",
    "..........KJOOJOOOOOJJJJJJHHK.........",
    "..........KJOTJJOOOJJJJJJHHK..........",
    "..........KJOTHHJJOJJJJJJHHK..........",
    "..........KJOTHHHHJJJJHHHHHK..........",
    ".........KJOTOOOHHHHHHHHHHK...........",
    ".........KJOTOOOOJJHHHJJHHK...........",
    "........KJJOOOOOOJJJJJJJHHK...........",
    "........KJJJOOOOJJJJJJJHHK............",
    "........KJHHJJOOJJJJJJJHHK............",
    "........KJHHHHHJJJJJHHHHHK............",
    ".......KJOTOHHHHHHHHHHHHK.............",
    "......KKJOTOOOOHHHHJJJHHK.............",
    ".....KJOJOOOOOOJJJJJJJHHK.............",
    ".....KJOJJOOOOJJJJJJJHHHK.............",
    ".....KJOHHJJOOJJJJJJJHHHK.............",
    ".....KJOHHHHHJJJJJHHHHHK..............",
    "....KJOTOOHHHHHHHHHHHHHK..............",
    "....KJOTOOOOOHHHHJJJJHHK..............",
    "....KJOOOOOOOJJJJJJJJHHHK.............",
    "....KJJJOOOOJJJJJJJJHHHHK.............",
    "....KHHJJJOOJJJJJJJJHHHHK.............",
    "....KHHHHHHJJJJJHHHHHHHK..............",
    "....KJOHHHHHHHHHHHHHJHHK..............",
    "....KJOTOOOHHHHHJJJJJHHK..............",
    "....KJOHHHJHHJJJJJJJJHHK..............",
    "....KHHHJJHHHHOHJHHHHHK...............",
    "..KKHHJJHHHHHHOHHJHHHHK...............",
    ".KHHHJHHHHHHHOHHHHJJHHK...............",
    "KHHHHHKHHHHHHOHHHHHHJHHK..............",
    ".KKKKK.KKKHHOHHHHHHHHHHHK.............",
    "........KHHHHHKKKKKKKKKK..............",
    "........KHHKKK........................",
    ".........KK..........................."
  ] };
  const palm = { x: -1, y: -4, rows: [
    "......................................KKKK.....................",
    "....................................KKVVVVKKKKK................",
    "..................................KKVNNNNNNNVVVK...............",
    ".................................KVVNNNNUUUUNNVVKK.............",
    "................................KVVNNUUUUUUUUUUNVVK............",
    "....................KKKK........KVNNUUUUUUNNNNNNNNVK...........",
    "...............KKKKKVVVVKK.....KVNNVUUUUUVVVVVKKKKK............",
    "..............KVVVNNNNNNNVKK...KNNVVUVUUVKKKKK.................",
    "............KKVVNNUUUUNNNNVVK.KVNVVUVVUVK...KKKK...............",
    "...........KVVNUUUUUUUUUUNNVVKKVVVVVVVVVK.KKVVVVKK.............",
    "..........KVNNNKKKKNUUUUUUNNVKVVVVVVVVVKKKVVVUUUUUK.KKK........",
    "...........KKKKVVVVKKUUUUUVNNKVVVVVVVKKVUUUULLLLUKKKUVVK.......",
    "........KKK.KUUUUUVVVKKKVUVVKVVNVVVVKVUUUULLUUUULKLLUUUVK......",
    ".......KVVUKKKULLLLUUUUVKKUVKVVNVVVKVUULLLUUNNNNNUUULLUUNKK....",
    "......KVUUULLKLUUUULLUUUUVKVVKVNNVKKULLUUNNNNNNNNNNNNNLLUVVK...",
    "....KKNUULLUUUNNNNNUULLLUUVKVKNNNNKKKKKKNNNNVVVVNNNNNNNULNVVK..",
    "...KVVULLNNNNNNNNNNNNNUULLUKNNNUUNNVVVVVKKKKKKKVVVNNVVNNNUVVVK.",
    "..KVVNLUNNNNNNNVVVVNNNNNNUNUUUUUUNNNUUUUUUUUUUVKKKVVVVVNNNUVVK.",
    ".KVVVUNNNVVNNVVVVVVVVVVKKUUUUULLUUNNLLLLLLUUUUUUVKKVVVVVVNNVVK.",
    ".KVVUNNNVVVVVKVVKKKKKKKVVNULLLUULLNNNUUUUULLUUUUUUVKKVVKVVVNVK.",
    ".KVVNNVVVVVVK.KKVUUUUUUUUNUUUUUUUULNNNNNUUUULLLUUUUVVKK.KVVVVVK",
    ".KVNVVVKVVKKKKVUUUUUULLLLNNUUUUUUUUNNNNNNNNNNUULLUUUVK...KKVVVK",
    "KVVVVVK.KKKKVUUUUUULLUUUUUNUUUUUUUNNNVNNNNNNVNKUULUUNVK....KVVK",
    "KVVVKK...KVVUUUULLLUUUUNNNNNUUUUUNNNKVVNNVVVVKKNNULUUNK.....KVK",
    "KVVK.....KVUUULLUUNNNNNNNNNNUUUUNNNN.KKVVVVVKKNNNULUUUNK.....K.",
    "KVK.....KVNUULUUKNVNNNNNNVNNNUUNNNN....KKVVK.KVNNVULUUNK.......",
    ".K......KNUULUNNKKVVVVNNVVNNNUNNNN.......KK..KVVVVKULUUVK......",
    ".......KNUUULUNNNKKVVVVVKKNNNN.NNN...........KVVKKKUULUVK......",
    ".......KNUULUVNNVK.KVVKK...NNN..N.............KK.KVNUUUVVK.....",
    "......KVUULUKVVVVK..KK.....NN....................KVVNUUVVK.....",
    "......KVULUUKKKVVK.........NN....................KVVVUUNVK.....",
    ".....KVVUUUNVK.KK..........N......................KVVNUNVK.....",
    ".....KVVUUNVVK....................................KVVVNNVK.....",
    ".....KVNUUVVVK.....................................KVVNNK......",
    ".....KVNUNVVK.......................................KVVNK......",
    ".....KVNNVVVK........................................KVVK......",
    "......KNNVVK.........................................KVVK......",
    "......KNVVK...........................................KVK......",
    "......KVVK.............................................K.......",
    "......KVVK.....................................................",
    "......KVK......................................................",
    ".......K......................................................."
  ] };
  const fruit = { x: 16, y: 13, rows: [
    ".................KKKKK.....",
    "...............KKTTTOOKK...",
    ".....KKKKK....KTTTTTTOOJK..",
    "...KKTTTOOKK.KTTTHHTOHOOJK.",
    "..KTTTTTTOOJKKTTTHHTHHOOJK.",
    ".KTTTHHTOHOOKOTTTTTHTOOOJHK",
    ".KTTTHHTHHOOKOTTTTTTOOOOJHK",
    "KOTTTTTHTOOOKOTTTTTOOOOJJHK",
    "KOTTTTTTOOOOKOOOOOOOOOJJJHK",
    "KOTTTTTOOOOJKOOOOOOOOJJJHHK",
    "KOOOOOOOOOJJJKJOOOOOJJJHHK.",
    "KOOOOOOOOJJJHKJJJJJJJJHHHK.",
    ".KJOOOOOJJJHHKKHJJJJHHHHK..",
    ".KJJJJJJJJHHHK.KKHHHHHKK...",
    "..KHJJJJHHHHK....KKKKK.....",
    "...KKHHHHHKK...............",
    ".....KKKKK................."
  ] };
  const nut = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKTTTOOKK...",
    "..KTTTTTTOOJK..",
    ".KTTTHHTOHOOJK.",
    ".KTTTHHTHHOOJK.",
    "KOTTTTTHTOOOJHK",
    "KOTTTTTTOOOOJHK",
    "KOTTTTTOOOOJJHK",
    "KOOOOOOOOOJJJHK",
    "KOOOOOOOOJJJHHK",
    ".KJOOOOOJJJHHK.",
    ".KJJJJJJJJHHHK.",
    "..KHJJJJHHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 64;
    paint(trunk);
    const wind=Math.sin(t*Math.PI/16);
    each(palm,(x,y,c)=>dot(x+Math.round((18-y)*wind/6),y,c));
    paint(fruit);
    if(t<56){
      const k=Math.max(0,t-18);
      const y=k<11?Math.round(0.24*k*k):25-Math.max(0,Math.round((k-11)*(21-k)/4));
      const x=Math.min(16,Math.round(k*0.7));
      turn(nut,0,0,x*0.25*180/Math.PI,30+x,26+y,true);
    }
    return canvas;
  };
})();
return coconuttree_iso;
},
function(){
const explosive_iso = (() => {
  // 導火線の爆弾　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", o: "#ff6b22", T: "#ea9647", I: "#ffdf9e",
    J: "#a84d2f"
  };
  const bomb = { x: -3, y: 4, rows: [
    ".............................KKKKKKKKKKK.........",
    "..........................KKKDDDDDDDDDDDKKK......",
    ".........................KDDDIIIIWWWIIIIDDDK.....",
    "........................KDIIYWWWWYYYYYYYYIIDK....",
    ".......................KDIIWWYOOOOOOOOOYYYIIDK...",
    "......................KDIWWYOOOHHHHHHHOOOYYYIDK..",
    ".....................KDIIYYOOOHHHHHHHHHOOOYYIIDK.",
    "....................KKDYYYYOOHHHHHHHHHHHOOYYYYDK.",
    ".................KKKBBDYYYYOOOHHHHHHHHHOOOYYYYDK.",
    "..............KKKBBBBBDGYYYYOOOHHHHHHHOOOYYYYHDK.",
    "............KKBBBBSSSBDGGYYYYYOOOOOOOOOYYYYYHHDK.",
    "...........KBBBSSSSBBBDOGYYYYYYYYYYYYYYYYYYOHHDK.",
    "..........KBBSSSBSSSBBDOOYYYYYYYYYYYYYYYGGOOHHDK.",
    "........KKBSSSSSSSSSSSSDOGYYYYYYYYYYYYGGGGOHHDK..",
    ".......KBBSSSSSSSSSSSSSDOGGGGYYYYYYYYYGGOHHHHDK..",
    "......KBBSSSSSSSSSCCCSqDOOGGGGGGGGGGGGOOOHHHHDK..",
    "......KBSSSSSCCCCSCCCSqDOOIGGGGGGGGGGGOOOOOHHDK..",
    ".....KBBSSSCCCCCCCSSSSqDOOIGGGGGGGGGGGTOOOOHHDK..",
    "....KBBSSSCWWWWWCCSSSSqDOOIGGGGGGGGGGGTOOOOHHDK..",
    "...KBBBSSCWWWWWWCCSSSSqqDOIGGGGGGGGGGGTOOOHHDK...",
    "...KBBSSSWWWWWWWCCSSSSSqqDIOOOGGGGGGGGTOOHHDDK...",
    "..KBBBSSSWWWWWWCCCSSSSSSqqDOOOOOOOOOOOTOOHDDDDK..",
    "..KBBBSSSWWWWWCCCSSSSSSSSSqDDDOOOOOOOOODDDDDDDK..",
    "..KBBBSSSCCCCCCCSSSSSSSSSSSBqqDDDDDDDDDDDDDDDDK..",
    ".KBBBBSSSSCCCCSSSSSSSSSSSSSBBBBBBBBBBDDDDDDDDDDK.",
    ".KBBBBSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBDDDDDDDDDDK.",
    ".KBBBBSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBDDDDDDDDDDK.",
    ".KBBBBSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBDDDDDDDDDDDK.",
    "KBBBBBBSSSSSSSSSSSSSSSSSBBBBBBBBBBBBDDDDDDDDDDDqK",
    "KBBBBBBSSSSSSSSSSSSSSSSBBBBBBBBBBBBDDDDDDDDDDDDqK",
    "KBBBBBBBSSSSSSSSSSSSSBBBBBBBBBBBBBBDDDDDDDDDDqqqK",
    "KBBBBBBBBBSSSSSSSSSBBBBBBBBBBBBBBBDDDDDDDDDDDqqqK",
    "KBBBBBBBBBBBBSSSBBBBBBBBBBBBBBBBBDDDDDDDDDDDDqqqK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDqqqK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDqqqK",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDqqK.",
    ".KBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDqqqK.",
    ".KDBBBBDDBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDqqqK.",
    ".KDBBBBBDDBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDBqqqK.",
    "..KDBBBBDDDDDBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDBqqK..",
    "..KDDBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBqqqK..",
    "..KDDDBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDqBqqqK..",
    "...KDDDDBBqDDDDDDDDDDDDDDDDDDDDDDDDDDDDDqBqqqK...",
    "...KDDDDDDDqDDDDDDDDDDDDDDDDDDDDDDDDDDDqqBqqqK...",
    "....KDDDDDDDqDDDDDDDDDDDDDDDDDDDDDDDDDqqBqqqK....",
    ".....KDDDDDDDqqDDDDDDDDDDDDDDDDDDDDDqqqBqqqK.....",
    "......KDDDDDDDDqqDDDDDDDDDDDDDDDDDqqqBBqqqK......",
    "......KDDDDDDDqDDqqDDDDDDDDDDDDDqqqqBqqqqqK......",
    ".......KqDDDDDDqqDDqqqqqqqqqqqqqqqqBqqqqqK.......",
    "........KKDDDDDDqqqDDqqqqqqqqqqqqqqqqqqKK........",
    "..........KqDDDDDDqqqqqqqqqqqqqqqqqqqqK..........",
    "...........KqqqDDDDDqqqqqqqqqqqqqqqqqK...........",
    "............KKqqqqqqqqqqqqqqqqqqqqqKK............",
    "..............KKKqqqqqqqqqqqqqqqKKK..............",
    ".................KKKqqqqqqqqqKKK.................",
    "....................KKKKKKKKK...................."
  ] };
  const fuse = { x: 29, y: -3, rows: [
    ".............KKKKKK............",
    "..........KKKTTTTTTKKK.........",
    "........KKTTIIIIIIHTTTKK.......",
    ".......KTIIIJIIIIIHIITTTK......",
    "......KIIIIIIJIIIIHIIIOTTKK....",
    ".....KIITIIIIJTTIHIIIIOITTTK...",
    "....KHIHITITTTJHHHTIIOIIIITTK..",
    "....KIIIHTTTHHJHHHHHTOIIIIITTK.",
    "...KHIIIIHTHHHHKKHHHOHIIIIITTHK",
    "...KIIIITHHTKKK..KKKHHHTIIITTHK",
    "..KIJIIITTHK........KKHHHTTTHHK",
    ".KHIIJITTHHK..........KHHHHHHK.",
    ".KIIIIJTHHK............KKHHHK..",
    "KHIIIITJHK...............KKK...",
    "KHIIITTHHK.....................",
    "KHHTTTHHK......................",
    ".KHHHHHK.......................",
    "..KHHHK........................",
    "...KKK........................."
  ] };
  const spark = { x: -9, y: -10, rows: [
    ".........M.........",
    "........MoM........",
    "........MoM........",
    ".MM....MoooM.......",
    "MooMMM.MoooM....MM.",
    ".MooooMooooMMMMMooM",
    "..MoYYGGGGGGGooooM.",
    "...MoYYYGGGGYYYoM..",
    "...MMGYYWWWYYYooM..",
    ".MMoGGYWWWWWYYGM...",
    "MoooGGGWWWWWYGGM...",
    ".MMMGGGWWWWWYGGM...",
    "....MGYYWWWYYGooM..",
    "...MoGYYYYYYYGoooM.",
    "...MoYYYGGGYYMMoooM",
    "..MooooMMooooM.MMM.",
    ".MooMMM..MooM......",
    "..MM.....MooM......",
    "..........MoM......",
    "...........M......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 15, 1, 1);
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
    const burn=Math.min(17,Math.floor(t*0.45));
    const x=52-burn;
    const y=x<40?44-x:x<47?3:3+Math.round((x-47)/2);
    const flash=t>20 && t%(t>36?4:8)<2;
    each(bomb,(i,j,c)=>dot(i,j,flash&&c==="D"?"M":flash&&c==="B"?"R":c));
    each(fuse,(i,j,c)=>{ if(i<=x) dot(i,j,c); });
    turn(spark,0,0,t*0.41*180/Math.PI,x,y);
    return canvas;
  };
})();
return explosive_iso;
},
function(){
const heartcards_iso = (() => {
  // めくる切り札　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", I: "#ffdf9e"
  };
  const front = { x: -18, y: -24, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..",
    ".KSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSK.",
    ".KSCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCSK.",
    "KSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSK",
    "KSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK",
    "KSCWWWWWRWWWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWWRRRWWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWRRRRRWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWWRRRWWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWWWRWWWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASK",
    "KSCWWWWWWRRRRRRRWWWWWRRRRRRRWWWWWWASK",
    "KSCWWWWWRRRRRRRRRWWWRRRRRRRRRWWWWWASK",
    "KSCWWWWRRRRRPPPRRRWRRRRRRRRRRRWWWWASK",
    "KSCWWWRRRWWWPPPPRRRRRRRRRRRRRRRWWWASK",
    "KSCWWWRRRWWWPPPPRRRRRRRRRRRRRRRWWWASK",
    "KSCWWRRRWPPPPPPRRRRRRRRRRRRRRRRRWWASK",
    "KSCWWRRPPPPPPPRRRRRRRRRRRRRRRRRRWWASK",
    "KSCWWRRPPPPPPRRRRRRRRRRRRRRRRRRRWWASK",
    "KSCWWRRRPPPRRRRRRRRRRRRRRRRRRRRRWWASK",
    "KSCWWRRRRRRRRRRRRRRRRRRRRRRRRRRRWWASK",
    "KSCWWMRRRRRRRRRRRRRRRRRRRRRRRRRMWWASK",
    "KSCWWWRRRRRRRRRRRRRRRRRRRRRRRRRMWWASK",
    "KSCWWWMRRRRRRRRRRRRRRRRRRRRRRRMWWWASK",
    "KSCWWWWMRRRRRRRRRRRRRRRRRRRRRMMWWWASK",
    "KSCWWWWMMRRRRRRRRRRRRRRRRRRRMMWWWWASK",
    "KSCWWWWWMMRRRRRRRRRRRRRRRRRMMMWWWWASK",
    "KSCWWWWWMMMRRRRRRRRRRRRRRRMMMWWWWWASK",
    "KSCWWWWWWMMMRRRRRRRRRRRRRMMMWWWWWWASK",
    "KSCWWWWWWWMMMRRRRRRRRRRRMMMWWWWWWWASK",
    "KSCWWWWWWWWMMMRRRRRRRRRMMMWWWWWWWWASK",
    "KSCWWWWWWWWWMMMRRRRRRRMMMWWWWWWWWWASK",
    "KSCWWWWWWWWWWMMMRRRRRMMMWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWMMMRRRMMMWWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWWMMMRMMMWWWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWWWMMMMMWWWWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWWWWMMMWWWWWWWWWWWWWWASK",
    "KSCWWWWWWWWWWWWWWWMWWWWWWWWWRWWWWWASK",
    "KSCWWWWWWWWWWWWWWWWWWWWWWWWRRRWWWWASK",
    "KSCWWWWWWWWWWWWWWWWWWWWWWWRRRRRWWWASK",
    "KSCWWWWWWWWWWWWWWWWWWWWWWWWRRRWWWWASK",
    "KSCWWWWWWWWWWWWWWWWWWWWWWWWWRWWWWWASK",
    "KSCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK",
    "KSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSK",
    ".KSCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCSK.",
    ".KSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSK.",
    "..KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };
  const reverse = { x: -18, y: -24, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "..KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK..",
    ".KOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOK.",
    ".KOGGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGOK.",
    "KOOGYYYaaaaaaaaaaaaaaaaaaaaaaaYYYGOOK",
    "KOYGYaaaaaaaaaaaaaaaaaaaaaaaaaaaYGGOK",
    "KOYYYaaaYbbbbbbbbbbbbbbbbbbbaaaaYYGOK",
    "KOYYaaaYYYbbbbbbbbbbbbbbbbbbbbaaaYGOK",
    "KOYYaaYYYYYbbbbbbbbbbbbbbbbbbbaaaYGOK",
    "KOYYaabYYYbbbbbbbbbbbbbbbbbbbbbaaYGOK",
    "KOYYaabbYbbbbbbGGGGGGGbbbbbbbbbaaYGOK",
    "KOYYaabbbbbbbGGbbbbbbbGGbbbbbbbaaYGOK",
    "KOYYaabbbbbbGbbbbbbbbbbbGbbbbbbaaYGOK",
    "KOYYaabbbbbGbbbbbbbbbbbIbGbbbbbaaYGOK",
    "KOYYaabbbbGbbbbbbbbbbbIYIbGbbbbaaYGOK",
    "KOYYaabbbGGbbYbbbbbbbIYYYIGGbbbaaYGOK",
    "KOYYaabbbGbYYbWbbbbbbbIYIbbGbbbaaYGOK",
    "KOYYaabbGbbYYWbbbbbbbbbIbbbbGbbaaYGOK",
    "KOYYaabbGbYYWbbbbbbbbbbbbbbbGbbaaYGOK",
    "KOYYaabbGYYYWbbbbbbbbbbbbbbbGbbaaYGOK",
    "KOYYaabGbYYWYbbbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYWYbbbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYbbbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYYbbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYYbbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYYYbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYYYbbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbYYYYYYYbbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabGbGYYYYYYYbbbbbbbbbbbbGbaaYGOK",
    "KOYYaabbGbGYYYYYYYYbbbbbbbGbGbbaaYGOK",
    "KOYYaabbGbGYYYYYYYYYYYYYGGGbGbbaaYGOK",
    "KOYYaabbGbbGGYYYYYYYYYGGGGbbGbbaaYGOK",
    "KOYYaabbbGbbGGGYYYYYGGGGGbbGbbbaaYGOK",
    "KOYYaabbbGGbbGGGGGGGGGGGbbGGbbbaaYGOK",
    "KOYYaabbbbGbbbbGGGGGGGbbbbGbbbbaaYGOK",
    "KOYYaabbbbbGbbbbbbbbbbbbbGbbbbbaaYGOK",
    "KOYYaabbbbbbGbbbbbbbbbbbGbbbbbbaaYGOK",
    "KOYYaabbbbbbbGGbbbbbbbGGbbbbbbbaaYGOK",
    "KOYYaabbbbbbbbbGGGGGGGbbbbbbYbbaaYGOK",
    "KOYYaabbbbbbbbbbbbbbbbbbbbbYYYbaaYGOK",
    "KOGYaaabbbbbbbbbbbbbbbbbbbYYYYYaaYGOK",
    "KOGYaaabbbbbbbbbbbbbbbbbbbbYYYaaaYGOK",
    "KOGYYaaaabbbbbbbbbbbbbbbbbbbYaaaYYGOK",
    "KOGGYaaaaaaaaaaaaaaaaaaaaaaaaaaaYGGOK",
    "KOOGYYYaaaaaaaaaaaaaaaaaaaaaaaYYYGOOK",
    ".KOGGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGOK.",
    ".KOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOK.",
    "..KKOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKK..",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 46, y + 45, 1, 1);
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
    const t = frame % 48;
    const angle=Math.PI*Math.min(1,Math.max(0,Math.min(t-4,44-t)/12));
    const cos=Math.cos(angle);
    const face=cos<0?front:reverse;
    const width=Math.max(4,Math.round(face.rows[0].length*Math.abs(cos)));
    const slope=-0.5+Math.sin(2*angle)*0.42;
    if(width===4){
      for(let i=-2;i<=2;i++) line(Math.abs(i)===2?"K":i===0?"Y":"O",i,-22,i,22);
      line("K",-1,-23,1,-23);
      line("K",-1,23,1,23);
    } else for(let side=3;side>=0;side--){
      for(let i=0;i<width;i++){
        const x=i-Math.floor(width/2);
        const index=Math.round(i*(face.rows[0].length-1)/(width-1));
        for(let j=0;j<face.rows.length;j++){
          const c=face.rows[j][index];
          if(c===".") continue;
          const tint=cos<0?"B":"H";
          dot(x-side,face.y+j+Math.round(x*slope)-Math.round(side/2),!side||side===3&&c==="K"?c:face.y+j<-20?(cos<0?"A":"G"):tint);
        }
      }
    }
    if(t>=17 && t<26) star(-8,-5,4-Math.abs(21-t),"W");
    return canvas;
  };
})();
return heartcards_iso;
},
function(){
const filter_iso = (() => {
  // 絞り込み　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", m: "#981859", p: "#ff90b5", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", u: "#ffcedc",
    d: "#64ceff", n: "#bcf4ff", r: "#de4180"
  };
  const back = { x: -3, y: 6, rows: [
    "..................KKKKKKKKKKKKKKKKKKKKK..................",
    ".............KKKKKdddddddddddddddddddddKKKKK.............",
    "..........KKKdddddddnnnnnnnnnnnnnnddddddddddKKK..........",
    ".......KKKddddddnnnbbbbbbbbbbbbbbbbbbbdddddddddKKK.......",
    ".....KKdddddnnbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdddddddKK.....",
    "....KdddddnbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddddddK....",
    "...KddddbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddddK...",
    "..KdddnbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbddddK..",
    ".KdddbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbdddK.",
    "KddddbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbddddK",
    "KdddbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbdddK",
    "....bbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbb....",
    "....bbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbb....",
    ".....bbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabb.....",
    ".....bbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabb.....",
    ".......baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab.......",
    "........baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab........",
    "...........aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...........",
    "..............aaaaaaaaaaaaaaaaaaaaaaaaaaaaa..............",
    "...................aaaaaaaaaaaaaaaaaaa..................."
  ] };
  const funnel = { x: -3, y: 17, rows: [
    "Kdddb...............................................bdddK",
    "Kdddb...............................................bdddK",
    "Kdddd...............................................ddddK",
    "Kcddd...............................................dddaK",
    "Kccdddd...........................................ddddaaK",
    "KcccdddWW........................................ddddaaaK",
    "KccccddddWW...................................ddddddaaaaK",
    "KbcccddddddWWW.............................ddddddd..aaaaK",
    "KbbccdddddddddWWWWaaaaaaaaaaaaaaaaaaaaaddddddddbbbbbaaaaK",
    ".KbbcdddddddddddddWWWWddddddddddddddddddddddccbbbbbbaaaK.",
    "..KbbdddddddddddddddddWWWWdddddddddddddcccccccbbbbbbaaK..",
    "...KbccddddddddddddddddddddddddddddddcccccccccbbbbaaaK...",
    "....KcccccdddddddddddddddddddddddddddcccccccccbaaaaaK....",
    ".....KKccccccddddddddddddddddddddddddcccccccbbaaaaKK.....",
    ".......KKKccccccccdddddddddddddddddddccbbbbbbbaKKK.......",
    "..........KKbcccccccccccccccccccccccbbbbbbbbaKK..........",
    "............KbcdccccccccccccccccccccbbbbbbbaK............",
    ".............KbdccddddddccccccccccccbbbbbbaK.............",
    "..............KbdccdddddcccccccccccbbbbbbaK..............",
    "...............KcdccdddddccccccccccbbbbbbK...............",
    "................KcdcdddddccccccccccbbbbbK................",
    ".................KcddddddcccccccccbbbbbK.................",
    "..................KccddddcccccccccbbbbK..................",
    "...................KccddddcccccccbbbbK...................",
    "....................KccdddcccccccbbbK....................",
    "....................KcccddccccccbbbaK....................",
    "....................KcdcddccccccbbbaK....................",
    "....................KcddddddcddccaaaK....................",
    "....................KcddddddddaaabbaK....................",
    "....................KcdddddddddccbbaK....................",
    "....................KbdddddddddccbbaK....................",
    "....................KbcddddddddccbaaK....................",
    ".....................KcdcddddddcbaaK.....................",
    "......................KccccccccbbaK......................",
    ".......................KKccccccbKK.......................",
    ".........................KKKKKKK........................."
  ] };
  const yellow = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKYYGKK....",
    "...KYYYYYGGK...",
    "..KYWWYYYGGGK..",
    ".KYYWWYYYGGGOK.",
    "KGYYYYYYYGGGOHK",
    "KGYYYYYYGGGGOHK",
    "KGYYYYYGGGGOOHK",
    "KGGGGGGGGGOOOHK",
    "KOGGGGGGGOOOHHK",
    ".KOGGGGOOOOHHK.",
    "..KOOOOOOOHHK..",
    "...KHOOHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };
  const pink = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKuupKK....",
    "...KuuuuuppK...",
    "..KuWWuuupppK..",
    ".KuuWWuuuppprK.",
    "KpuuuuuuuppprmK",
    "KpuuuuuupppprmK",
    "KpuuuuupppprrmK",
    "KppppppppprrrmK",
    "KrppppppprrrmmK",
    ".KrpppprrrrmmK.",
    "..KrrrrrrrmmK..",
    "...KmrrmmmmK...",
    "....KKmmmKK....",
    "......KKK......"
  ] };
  const green = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKLLUKK....",
    "...KLLLLLUUK...",
    "..KLWWLLLUUUK..",
    ".KLLWWLLLUUUNK.",
    "KULLLLLLLUUUNVK",
    "KULLLLLLUUUUNVK",
    "KULLLLLUUUUNNVK",
    "KUUUUUUUUUNNNVK",
    "KNUUUUUUUNNNVVK",
    ".KNUUUUNNNNVVK.",
    "..KNNNNNNNVVK..",
    "...KVNNVVVVK...",
    "....KKVVVKK....",
    "......KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 14, 1, 1);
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
    const t = frame % 44;
    paint(back);
    for (const [i,item] of [yellow,pink,green].entries()){
      const k=Math.max(0,t-i*3-3);
      if(t<26 && k<=11) paint(item,11+i*14,[5,2,6][i]+Math.round(k*k/7));
    }
    paint(funnel);
    if(t>=20 && t<36){
      const h=Math.floor((t-20)*(t-20)/19);
      each(green,(x,y,c,i,j)=>{ if(j+h>=9) dot(25+x,43+j+h,c); });
    }
    return canvas;
  };
})();
return filter_iso;
}
]);
