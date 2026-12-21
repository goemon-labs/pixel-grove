window.pixelBatch("451-iso",[
function(){
const firefighter_iso = (() => {
  // 放水する消防士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    t: "#ffdab3", h: "#512531", d: "#64ceff", J: "#aa5128",
    n: "#bcf4ff"
  };
  const fighter = { x: -3, y: -5, rows: [
    "..............KKKKKKKKKKK.................",
    "...........KKKRRRREPPPERRKKK..............",
    ".........KKRPEPPPPPEEEPERRRRKK............",
    "........KREPPPEEEEEEEEEPERRRRRK...........",
    ".......KPPEEEEEEEEEEPEEEPEERRKKKK.........",
    "......KPPPEEEEEPPPPPPPEEEPEKKHHKKKK.......",
    ".....KPPPPPPPPPPPPPPPPPEEKKHHGHHHKKK......",
    "....KRPPPPPPPPPPPPPPPPPKKHHGGGGGHHHKK.....",
    "...KRPPPPPPPPPPPPPPPPPKHHGGGYGGGGGHKK.....",
    "..KRRPPPPPPPPPPPPPPPPPKHGGGYYYGGGGHKK.....",
    "..KRRPPPPPPPPPPPPPPPPRKHGGYYWYYGGGHKGK....",
    "..KRRPPPPPPPPPPPPPPPRRKHGGGYYYOGGGHKK.....",
    ".KRRRGGGPPPPPPPPPPRRRRKHGGGOYOOGGGHKRKK...",
    ".KRRRRRPGGGGGPPPRRGGGGKHGGGOOOOGGGHKRRMK..",
    ".KRRRRRRRRRRRGGGGGRRRRKHGGGGGGGGGHHKRRRMK.",
    ".KRRRRRRRRRRRRRRRRRRRRKHHGGGGGGGHHKRRRRRMK",
    "KRRRPPPPPPPRRRRRRRRRPPPKHHHGGGGHHKRRRRMMMK",
    "KMRRRRRRRRRPPPPPPPPPRRRRKKHHHGHKKRMMMMMMMK",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRKKHHKMMMMMMMMMMK",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRRMKKMMMMMMMMMKK.",
    ".KMMRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMMKKKK...",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMsqK.....",
    "..KMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMsssK.....",
    "..KMRRREEEEERMMMMMMMMMMMEEMMMMMMssssK.....",
    ".KMMRRRREEEEEEEEEEEEEEEEMMMMMMMtsssssK....",
    ".KMMRRRRRMEEEEEEEEEEEMMMMMMMMMtssKKssK....",
    ".KMMRRRRRMMMMMMMMMMMMMMMMMMMtttsKKWKsK....",
    ".KMMRRRRRMMMttMMMMMMMMMMMtttttssKKKKsHK...",
    ".KMMRRRRRMMMttssHtttttKKKttttsssKHHKHHK...",
    ".KMMRRRRRMMMtsssHttttKKWWKttsssssKKsHHK...",
    ".KMMRRRRRMMMsssHtttttKKWWKtsssssssssHK....",
    ".KMMRRRRMMMMsHHHtttttKKKKKsssssssssHHK....",
    "..KMRRMMMMMDsHsttttttKHHHKssssssssHHHK....",
    "..KMMMMMMDDDDsssssssssKKKsssHHsssHHHKK....",
    "...KMMMDDDDDDsssssPPPPssssHHssHHHHHHKbK...",
    "...KMKDDDDDDDDssssPPPPsssssssssHHHHKcbbK..",
    "....K.KqDDDDDDDssssssssssssssHHHHHKcccbbK.",
    "......KKKqqDDDDDHssssssssssHHHHHHKcccbbbaK",
    "......KabKKqqqqqqqHHHHHHHHHHHHHKKccccbbbaK",
    ".....KbabbbKKqqqqqqqHHHHHHHHHKKcccccbbbbaK",
    ".....KbabbbbbKKKKKqqqKKKKKKKKcccccbbbbbaaK",
    "....KbbabbbbbbbbbbKKKbbbKKKbbbbbbbbbbbaaaK",
    "....KbaabbbbbbbbbbbbbbbbKKKbabbbbbbbbaaaK.",
    "....KbaabbbbbbbbbbbbbbbbKKKbaabbbbbaaaaK..",
    "....KbGGGGbbbbbbbbbbbbbbKKKbaaaaaaaaaaK...",
    "....KbGYYGGGbbbbbbbbbbbbKKKbaaaaYaaaKK....",
    "....KbGGGYYYGGbbbbbbbbbbbKKKYYYYGGGGaK....",
    "....KbaaGGGGYYYGGbbbbbbbGKKKGGGGGGGGaK....",
    ".....KaabbGGGGGYYYGbGYYYYKKKGGGGGGaaaaK...",
    ".....KaaaabbGGGGGGYYYGGGGKKKGGaaaaaaaaK...",
    ".....KaaaaaabbbGGGGGGGGGGKKKaaaaaaaaaK....",
    "......KKaaaaaabbbGGGGGbbbKKKaaaaaaaKK.....",
    "......KYKaaaaaaaabbbbbbbbKKKaaaaaKK.......",
    "......KYYKaaaaaaaaabbbbbaaKaaaaKKBBK......",
    "......KYYYKKaaaaaaaaaaaaaaaaaKKBBBBBK.....",
    "......KGYBBBKKaaaaaaaaaaaaaKKBBBBBBBBK....",
    "......KGBBBBBSKKKKKaaaKKKKKBBBBBBBBBBqK...",
    "......KqBBBBBBBBBBBKKKKaqqBBBBBBBBBBBqK...",
    "......KqBBBBBBBBBBBBBK.KKqqqBBBBBBBBqqK...",
    "......KqqBBBBBBBBBBBBqK..KKqqqqqBqqqqK....",
    "......KaqqBBBBBBBBBBBqK....KKqqqqqqKK.....",
    ".......KKqqqBBBBBBBBqqK......KKKKKK.......",
    ".........KKqqqqqBqqqqK....................",
    "...........KKqqqqqqKK.....................",
    ".............KKKKKK......................."
  ] };
  const hose = { x: -2, y: 27, rows: [
    "...........KKK.............................KKKKKK....",
    ".........KKaaaKK.........................KKCCCCBBK...",
    "........KcccccaaK.......................KCCWWWSSBBK..",
    ".......KcccccccaaK.....................KCWWWWWSSSBBK.",
    "......KaccccccccaaK................KKKKCWWWWWSSSSBBDK",
    "......KbcccccccccaaK............KKKttsDCWWWWWSSSBBBDK",
    "......KbccccccGGGaaaK........KKKAAttttsCWWWWWSSSBDBDK",
    "......KbccccccGGGccaaKKKKKKKKAAAWtttttssCWWWWBSBBDBDK",
    "......KabcccccGGGccccaaOOOAAAWWWWtttssssSCCCCBBBBDDDK",
    "......KabbccccGGGccctssAAAWWWWWWsssstsssHSSSSSBBDDDK.",
    "......KaabccccGGGctttttssWWWWWWWstttssssHBSSBBDDDDK..",
    ".......KaabccGGGGttttttsssWWWWWAssssssssHDDDDDDDDK...",
    "........KabbcGGGtttttssssssWAAASSssssssHDDDDDDDKK....",
    "........KaabbGGGttttttsssssASSSSSsssssHHDDDKKKK......",
    ".......KhOaabGGGsttttssssssSSSBBBDsssHHDKKK..........",
    ".....KKOOOOaaGGGssssssssssHBBBDDDDDHHHKK.............",
    "....KhOOOOOOaGGGsssssssssHHDDDDDDKKKKK...............",
    "...KhOOOOOOOJGGGasssssssHHDDDDKKK....................",
    "...KOOOOOOJJJHHaaasssHHHHDKKKK.......................",
    "..KhOOOOOJJHHHhhhaaaHHHaaK...........................",
    "..KOOOOOJJHHhhhhKKKKKKKKK............................",
    ".KhOOOOOJHHhhhKK.....................................",
    ".KhOOOOOHHhhhK.......................................",
    ".KhOOOOOHHhKK........................................",
    ".KOOOOOJHHhK.........................................",
    "KhOOOOOJHHhK.........................................",
    "KhJOOOJHHhhK.........................................",
    "KhJJOJJHHhK..........................................",
    "KhhJJJHHhhK..........................................",
    ".KhhHHHhhK...........................................",
    ".KhhhhhhhK...........................................",
    "..KKhhhKK............................................",
    "....KKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 48;
    const k=(t+22)%48;
    const flow=Math.max(0,Math.min(1,(k-6)/9,(43-k)/7));
    const recoil=Math.round(2*flow);
    paint(fighter);
    paint(hose,-recoil);
    const arc=j=>Math.round(33-j*.81+j*j*.033);
    for(let j=0;j<15*flow;j++)disc("c",45+j-recoil,arc(j),2);
    for(let j=0;j<15*flow;j++){
      const x=45+j-recoil,y=arc(j);
      line((j+k)%7<4?"n":"d",x,y-1,x+1,y-1);
      if((j-k)%7===0&&j>8)disc("d",x,y+5,1);
    }
    return canvas;
  };
})();
return firefighter_iso;
},
function(){
const mossdeer_iso = (() => {
  // 森角のしか神　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", m: "#981859", p: "#ff90b5", h: "#512531",
    N: "#206248", U: "#4db349", l: "#cef58a", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", r: "#de4180", Q: "#0b5263"
  };
  const doe = { x: -1, y: 21, rows: [
    "..............................KKKKK.......",
    ".............................KZXXZZK......",
    "..KKK.........KKKKKKKK......KXXXXXZZK.....",
    ".KZZZKK....KKKXXXXXXXXKKKKKKXXXXXXXZZK....",
    "KZZZZZZK.KKXXXXXXXXXXXXXXXXXXXXXXXXZZZK...",
    "KWWWWZZZKXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZK..",
    "KWWWWWZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZK..",
    "KWWWWWWXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZK.",
    "KZWWWWXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZK.",
    ".KWWWZXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZK.",
    ".KZWWZXXXXXWWXXXXWXXXXXXZXXXXXXXXXZZZZZZQK",
    "..KZWZXXXXXWWXXXWWXXXXXXZXXXXXXXXZZZZZZZQK",
    "...KZZZXXXXXXXWXXXXXXXXXZXXXXXXXXZZZZZZZQK",
    "...KZZZZXWXXXWWXXXWWXXXXZZXXXXXXZZZZZZZZQK",
    "...KQZZZZWWXXXXXWXWWXXXXZZZXXXZZZZZZZZZQQK",
    "...KQZZZZZXXWXXXWWXXCCXXZZZZZZZZZZZZZZZQQK",
    "...KQZZZZZZXXXXCCCCCCCCCZZZZZZZZZZZZZZZQQK",
    "....KQZZZZZZZCCCCCCCCCCCCZZZZZZYZZZZZYQQQK",
    "....KQQZZZZZZCCCCCCCCCCCCZZZZZZZYZZZYZQQQK",
    "....KKQQZZZZZCCCCCCCCCCCCZZZZZZZZYZYZQQQQK",
    "....KKQQQZZZZCCCCCCCCCCCCCZZZZZZZZYZQQQQQK",
    "....KKZQQQZZZZCCCCCCCCCCCCZZZZZZZZZQQQQQK.",
    "...KKQZXQQQQZZZZCCCCCCCCCCCZZZZZZZQQQQQQK.",
    "...KKQZXZQQQQQQZZZCCCCCCCCCCQZZQQQQQQQQKK.",
    "...KKQZXZQQQQQQQQQZZZCCCCCCCCQQQQQQQQQKK..",
    "...KKQZZXZQQKQQQQQQQQQQQQQQCCQQQQQQQQQKK..",
    "...KKQZZXZQQQKKQQQQQQQQQQQQQQQQQQQQZQQQKK.",
    "...KKQQZXZQQQKKOOOQQQQQQQQQQQQQQQZXZQQQKK.",
    "....KKYOOOOOYKKHOOOHHHKKKKKKKKKKYOOOOOYKK.",
    "....KKOOOOOOOKKHOOOHHHKK......KKOOOOOOOKK.",
    "....KKOOOOOOOKKKKKKKKKK.......KKOOOOOOOKK.",
    "....KKOOOOOHHKKKKKKKKK........KKOOOOOHHKK.",
    "....KKHOOOHHHKK...............KKHOOOHHHKK.",
    "....KKHOOOHHHKK...............KKHOOOHHHKK.",
    ".....KKKKKKKKK.................KKKKKKKKK..",
    "......KKKKKKK...................KKKKKKK..."
  ] };
  const leg = { x: 23, y: 36, rows: [
    "....KKK....",
    "...KXQQK...",
    "..KXXXQQK..",
    ".KZXXXZQQK.",
    ".KZXXXZQQK.",
    ".KZXXXZQQK.",
    ".KXXXZZQQK.",
    "KZXXXZQQQK.",
    "KZXXXZQQQK.",
    "KZXXXZQQK..",
    "KZXXXZQQK..",
    "KZXXXZQQK..",
    "KZXXXZQQK..",
    "KZZXXXQQK..",
    "KQZXXXZQQK.",
    "KQZTTOTTQK.",
    ".KOOOOOOOK.",
    "KOOOOOOOOOK",
    "KOOOOOOOOHK",
    "KHOOOOOOHHK",
    "KHHOOOOOHHK",
    ".KHOOOHHHK.",
    "..KOOOHHK..",
    "...KKKKK..."
  ] };
  const stag = { x: 8, y: 2, rows: [
    "..............K.................................",
    ".............KlK...................K......K.....",
    "...K........KlllK.................KlK....KlK....",
    "..KlK......KlllUNK...............KlllK..KlllK...",
    ".KlllK.....KlllUNK..............KlllUNKKlllUNK..",
    "KlllUNK....KUUUUNK..............KlllUNhKlllUNK..",
    "KlllUNK....KhUUNHK..............KUUUUNHKUUUUNK..",
    "KUUUUNK.....KhNHHhK..............KUUNHHHKUUNK...",
    ".KUUNHHKK...KhOHHhK..............KhNHOHHhHNhK...",
    ".KhNOOHHHKK.KhOHHhK...............KhhOHhHhhhK...",
    "..KhhHOOHHHKKhOHHhK................KhHhHhhhK....",
    "...KhhhHOOHHHHHHHhK................KHOhhhhK.....",
    "....KhhhhHOOOOHHHHK...............KhOHhhhhK.....",
    ".....KKhhhhHHHOOHHhK..............KHOHHhhK..KKK.",
    "......KKKhhhhhhHHhhK....KKKKKKKKKKHOHHHhKKKKQQQK",
    ".....KQQQQQhhhhhhhHK..KKXXXXXXXXZhOHHHhhQQQQQQQK",
    "......KQQQQQQQQhhOHHKKXXXXXXXXXXXhHHHhhQQQQQXQK.",
    ".......KQXXXXXXQhhOHHXXXXXXXXXXXXhhhhhQQQQXXQQK.",
    ".......KQQXXXXXXXhhOHHXXXXXXXXXXXXhhhZQQQXXQQK..",
    "........KQQQXXXXXXhhOHHXXXXXXXXXXXXXZZZXXXXQQK..",
    ".........KQQQQXXXXXhhHhhXXXXXXXXXXXXXZZQXXQQK...",
    "..........KKQQQQXXXXhhhQXXXXXXXXXXXXXZZZQQQK....",
    "............KKKQQQQQQhQXXXXXXXXXXXXXZZZqqQK.....",
    "..............KXXXXQQXXXXXXXXXXXXXXXZZqqWqK.....",
    "..............KXXXXXXXXXXXXXXqqqXXXXZZqqqqK.....",
    ".............KZXXXXXXXXXXXXXqqWWqXXZZZqHHqQK....",
    ".............KXXXXXXXXXXXXXXqqWWqCCCCCCqqQQK....",
    ".............KZXXXXXXXXXXXXXqqqqqCCCCCCCCCDKK...",
    ".............KZXXXXXXXXXXXXCqHHHqCCCCCCCDDDDDK..",
    ".............KZXXXXXXXXXXCCCCqqqCCCCCCCDDDDDDDK.",
    "..............KZXXXXXXXXPPPCCCCCCCCCCCCDDDDDDqK.",
    "..............KZZZXXXXXPPPPPCCCCCCCCCCCDDDDDDqK.",
    "..............KQZZZZZZZZPPPCCCCCCCCCCCCCDDDqqK..",
    "...............KQZZZZZZZCCCCCCCCCCCCCCCCCCqCCK..",
    "................KQZZZZZZCCCCCCCCCHHCCCCHHCCCK...",
    ".................KQQZZZZCCCCCCCCCCCHHHHCCCCCK...",
    "..................KQQQQQQCCCCCCCCCCCCCCCCCKK....",
    "...................KQQQQQQQCCCCCCCCCCCCCKK......",
    "....................KKQQQQQQQQCCCCCCCKKK........",
    "......................KKQQQQQQQQQKKKK...........",
    "........................KKKKKKKKK..............."
  ] };
  const flower = { x: -5, y: -6, rows: [
    ".....mmm....",
    "..mmmpppm...",
    ".mpppppprm..",
    "mppppppprm..",
    "mpppppprmpm.",
    "mpppWWWmpprm",
    ".mmmWWWppprm",
    "mpppWWYpprmm",
    "mpppprpprmm.",
    "mppprmpprm..",
    ".mmmmpprmm..",
    "..mmmmmmm...",
    ".....mmm...."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k=(t+28)%72;
    const bow=Math.min(1,Math.max(0,(k-6)/15),Math.max(0,(56-k)/16));
    const angle=.34*bow;
    paint(doe);
    turn(leg,28,40,-.87*bow*180/Math.PI,0,0,true);
    turn(stag,32,30,angle*180/Math.PI,0,0,true);
    for(const [i,[x,y]] of [[11,8],[22,6],[43,7],[50,7]].entries()){
      if(k<15+i*4||k>63-i*2)continue;
      const u=Math.round(32+(x-32)*Math.cos(angle)-(y-30)*Math.sin(angle));
      const v=Math.round(30+(x-32)*Math.sin(angle)+(y-30)*Math.cos(angle));
      paint(flower,u,v);
    }
    return canvas;
  };
})();
return mossdeer_iso;
},
function(){
const axolotl_iso = (() => {
  // えらを揺らすウーパールーパー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    m: "#981859", p: "#ff90b5", U: "#ffcedcb0", u: "#ffcedc",
    F: "#fff2ce", r: "#de4180"
  };
  const tail = { x: -1, y: 0, rows: [
    ".....K....................",
    "....KpK...................",
    "...KppK...................",
    "...KppK...................",
    "..KpppK...................",
    "..KpUppK..................",
    ".KppUppK..................",
    ".KppUppK..................",
    ".KpUUUpK..................",
    ".KpUUUpK..................",
    ".KpUUUppKK................",
    ".KpUUFUpppKKKK............",
    "KppUprFUppppppKKKK........",
    "KpUmprFmUpppppppppK.......",
    "KpUmmprFUUUppppppppK......",
    "KpUUmprFFFUUUUUpppppK.....",
    "KpUUmprrmUFFFFUUUppppK....",
    "KppUmprrmUUUUUUUUUppppK...",
    ".KpUmmprrUUUUUUUUUUpppK...",
    ".KppUmprrmUUUUUUUUUUpppK..",
    ".KppUmmprrUUUUUUUUUUppppK.",
    "..KpUUmmprrUUUUUUUUUUppppK",
    "..KppUUmmprrrUUUUUUUUUpppK",
    "..KppUUUmmpprrrUUUUUUUpppK",
    "...KppUUUmmrpprrrUUUUUppK.",
    "...KppUUUUmmmrpprrrUUUppK.",
    "....KppUUUUmmmmrpprrrUppK.",
    ".....KppUUUUUmmmmrpprrppK.",
    "......KppUUUUUUmmmmrrmmK..",
    ".......KpppUUUUUUmmmmmpK..",
    "........KKppUUUUUUUmmUpK..",
    "..........KppppppUUUUUpK..",
    "...........KppppppppppK...",
    "............KKKKKpppppK...",
    ".................KKKKK...."
  ] };
  const leg = { x: -8, y: -3, rows: [
    ".......KKK..",
    "......KrrrK.",
    ".....KmprrmK",
    ".....KrprrmK",
    "....KmprrrmK",
    "....KmprrmmK",
    "....KmprrmK.",
    "....KrprrmK.",
    "...KmppprmK.",
    "...KmppppmK.",
    "...KppppppK.",
    "..KpppppppK.",
    ".KpppppppppK",
    "KpppKpppKpK.",
    ".KpKKpppKK..",
    "..K..KpK....",
    "......K....."
  ] };
  const gills = { x: 13, y: 0, rows: [
    ".......KKK.............................KKK.......",
    "......KPrrK..K.....................K..KPrrK......",
    ".....KPPPrmKKrK...................KrKKPPPrmK.....",
    ".....KPPPrrKrrrK.................KrrrKPPPrmK.....",
    "....KKmPPPrrrrK...................KrrrPPPrmKK....",
    "...KrrmPPPrrrrrK.................KrrrrPPrmmrrK...",
    "..KrrrrrrurrrrrrK...............KrrrrrrurrrrrrK..",
    "...KrrrrrrurrrrrK................KrrrrurrrrrrK...",
    "....KKrrrrurrrrK.................KrrrrurrrrKK....",
    ".....KrrrrrurrrKK...............K.KrrurrrrrK.....",
    "....KrrrrrrPrrmKrK.............KrKKrrPrrrrrrK....",
    ".....KrrrrrrPrmrrrK...........KrrrPPPrrrrrrK.....",
    "......KKKrrrPrrrrrK...........KrrrPPPrrrKKK......",
    "..KKKKrKKrmPPPrrrK.............KrrrPrrmrKKrKKKK..",
    ".KPrrrrrrKrrrPrrrK.............KrrrPrrrKrrrrPrrK.",
    "KPPPPrrrrrKrKrPrmK.............KPrPrKrKrrrrrPPrmK",
    "KmPPPrrrrrKKrKPrrK.............KPrPKrKKrrrrrPPrmK",
    "KmmPPurrrrKrrrKPrmK...........KPPPKrrrKrrrruPrmmK",
    ".KmmrruurrrrrrKPrmK...........KPPPKrrrrrruurrmmK.",
    ".KrrrrrPurrrrrKKrmK...........KmPKKrrrrrurrrrrrK.",
    "KrrrrrrrrPPPrrrrKmK...........KmKPrrrPPPrrrrrrrrK",
    ".KrrrrrrrrPPPrrrrK.............KPPrrPPrrrrrrrrrK.",
    "..KKKrrrrrKrrPrPrmK...........KPPPrPrrKrrrrrKKK..",
    "....KKKKrKrKKKKKKmK...........KmKKKKKKrKrKKKK....",
    "...KrKKrKrrrrPPrrKK...........KKPPPrrrrrKrKKrK...",
    "..KrrrrrrrrrrrPPrmK...........KPPPPrrrrPrrrrrrK..",
    "..KPrrrrrrrPPPrrrmK...........KmPPrPPPPrrrrrrrK..",
    ".KPPPrrPuPPrrrrmmmK...........KmmmmrrrPPuPrrPrmK.",
    ".KmPPPuurrrrrrmmmK.............KmmmrrrrrruuPPrmK.",
    ".KmmmmrrrrrrrrKKK...............KKKmrrrrrrrrmmmK.",
    "..KmmrrrrrrrrK.....................KrrrrrrrrmmK..",
    "...KKrrrrKKrK.......................KrKKrrrrKK...",
    ".....KrKK..K.........................K..KKrK.....",
    "......K...................................K......"
  ] };
  const newt = { x: 8, y: 10, rows: [
    ".........................KKKKKKKKKKK............",
    "......................KKKuuuuuuuuuupKKK.........",
    "....................KKuuuuuuuuuuuuuuuupKK.......",
    "...................KuuuuuFFFFFFFFFFuuuuupK......",
    "..................KuuuFFFFFFFFFFFFFFuuuuuuK.....",
    ".................KuuFFFFFFFFFFFFFFFuuuuuuuuK....",
    "................KuuFFFFFFFFFFFFFFuuuuuuuuuuuK...",
    "...............KuuuuFFFFFFFFFFuuuuuuuuuuuuuuuK..",
    "..............KuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuK.",
    "..........KKKKKuuuuuuuuuuuuuuuuuuuuuuuuuuKKuuuK.",
    ".......KKKppppuuuuuuuuuuuuuuuuuuuuuuuuuuKKWKuumK",
    ".....KKpppppppuuuuuuuuuuuuuKKKuuuuuuuuuuKKKKuuuK",
    "...KKpppppuuuuuuuuuuuuuuuuKKWWKuuuuuuuuuKBBKuuuK",
    "..KppppuuuuuuuuuuuuuuuuuuuKKWWKuuuuuuuuuuKKuuuuK",
    ".KppppuuuuuuuupuuuuuuuuuuuKKKKKuuuuuuuuuuPPPuumK",
    ".KpppuuFFFuuuupuuuuuuuuuuuKBBBKuuuuuuuuuPPPPPumK",
    "KmpppuuuuuuuuuppuuuuuuPPPPPKKKumuuuuuumuuPPPuumK",
    "KppppuuuuuFFuuupppuuuPPPPPPPuuuumuuuumuuuuuuumK.",
    "KppppuuuuuFFuuuppppuuuPPPPPuuuuuummmmuuuuuuummK.",
    "KmpppuuuuuuuuuuuppppuuuuuuuuuuuuuuuuuuuuuuummK..",
    "KmpppuuuuuuuuuuuurpppuuuuuuuuuuuuuuuuuuuuummK...",
    ".KmpppuuuuuuuuuuuurrrppuuuuuuuuuuuuuuuuummmK....",
    ".KmppppuuuuuuuuuuuurrrrrruuuuuuuuuuuuummmmK.....",
    "..KmppppuuuuuuuuuuuumrrrrrrrrrrrmmmmmmmmmK......",
    "...KmmppppuuuuuuuuuuuummmmmmmmmmmmmmmmmKK.......",
    "....KmmpppppuuuuuuuuuuuuummmmmmmmmmmKKK.........",
    ".....KmmmpppppuuuuuuuuuuuuupppmmKKKK............",
    "......KKmmmmppppppppppppppppmmmK................",
    "........KKmmmmmmpppppppppmmmmmK.................",
    "..........KKKmmmmmmmmmmmmmmKKK..................",
    ".............KKKKKKmmmKKKKK.....................",
    "...................KKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 21, 1, 1);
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
    const a=t*Math.PI/24;
    const x=Math.round(1.5*Math.sin(a)),y=Math.round(Math.cos(2*a));
    turn(tail,19,28,.22*Math.sin(a)*180/Math.PI,x+6,y-5,true);
    for(let i=0;i<2;i++)turn(leg,0,0,.47*Math.sin(2*a+Math.PI*i)*180/Math.PI,27+i*18+x,27+y,true);
    each(gills,(u,v,c)=>dot(u+x+Math.round(2*Math.sin(v*.25+a*3)),v+y,c));
    paint(newt,x,y);
    for(let i=0;i<2;i++)turn(leg,0,0,.47*Math.sin(2*a+Math.PI*(i+1))*180/Math.PI,18+i*15+x,33+y,true);
    return canvas;
  };
})();
return axolotl_iso;
},
function(){
const feathercollar_iso = (() => {
  // 羽飾りの首輪　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    a: "#202e63", c: "#258ee8", Z: "#10959a", X: "#3bd7bf",
    d: "#a7edff", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const collar = { x: -3, y: 0, rows: [
    "......................KKKKKKKKKKKKKKKKKKK......................",
    "..................KKKKHOOOOOOOOOOOOOOOOOHKKKK..................",
    "................KKHOOOOOOOOOOOOIIIIIIIOOOOOOHKK................",
    ".............KKKOOOOOOOOOIIIIIIOOOOOOOIIIIIIOOOKKK.............",
    "............KHOOOOOOIIIIIOOOOOOOOOOOOOOOOOOOIIOOOHK............",
    "..........KKOOOOOIIIOOKKKKKKKKKKKKKKKKKKKOOOOOIIOOOKK..........",
    ".........KJOOOIIIOOKKK...................KKKOOOOIIOOJK.........",
    "........KJOOIIOOKKK.........................KKKOOOIIOJK........",
    ".......KJOOIOOKK...............................KKOOOOOJK.......",
    "......KJOIIOKK...................................KKOOOOJK......",
    ".....KJOIOOK.......................................KOOOOJK.....",
    "....KHJIOOK.........................................KOOOJHK....",
    "....KJOOOK...........................................KOOOJK....",
    "...KHJOOOK...........................................KOOOJHK...",
    "...KHJOOOK...........................................KOOOJHK...",
    "...KHJOOOKK.........................................KKOOOJHK...",
    "...KKKKKKKKK.......................................KKKKKKKKK...",
    "..KKFYYYYYFKK.....................................KKFYYYYYFKK..",
    ".KKFYYYYYYYFKK...................................KKFYYYYYYYFKK.",
    ".KKYYYYYYYYYKK...................................KKYYYYYYYYYKK.",
    ".KKYYYYYYYYYKK...................................KKYYYYYYYYYKK.",
    ".KKIIYYYYIIGKKKKKKKK.......................KKKKKKKKGIIYYYYIIKK.",
    ".KKHOIIIIYYGKKKKKKKKK.....................KKKKKKKKKGYYIIIIOHKK.",
    ".KKHOGYYYYYGKFYYYYYFKK...................KKFYYYYYFKGYYYYYGOHKK.",
    ".KKHOGYYYYYKFYYYYYYYFKKKKK........KKKKKKKKFYYYYYYYKOYYYYYGOHKK.",
    ".KKHHOGGGGGKYYYYYYYYYKGGGGKKKKKKKKGGGGGGGKYYYYYYYYKOGGGGGOHHKK.",
    "..KKHOGGGGGKYYYYYYYYYKOOOOGGGGGGGGOOOOOOOKYYYYYYYYYKGGGGGOHKK..",
    "..KKBAWWWWBKIIYYYYIIGKHHOOOOOOOOOOOOOOOOHKGIIYYYYIIKBWWWWABKK..",
    "..KKBAWWWABKHOIIIIYYGKJJHHHHHHHHHHHHHHHHJKGYYIIIIOHKBAWWWABKK..",
    "..KKBAWWWABKHOGYYYYYGKHHJJJJJJJJJJJJJJJHHKGYYYYYGOHKBAWWWABKK..",
    "..KKBAWWWBBKHOGYYYYYOKHHHHHHHHHHHHHHHHHHHKOYYYYYGOHKBBWWWABKK..",
    "..KKBAWWABKKHHOGGGGGOKHHHHHHHHHHHHHHHHHHHKOGGGGGOHHKKBAWWABKK..",
    ".KKBBWWABKKKKHOGGGGGKKKKKKKKKKKKKKKKKKKKKKKGGGGGOHKKKKBAWWBBKK.",
    ".KKBAWWBBKKKKBAWWWWBKK...................KKBWWWWABKKKKBBWWABKK.",
    ".KKBWWBBKK.KKBAWWWABKK...................KKBAWWWABKK.KKBBWWBKK.",
    ".KKAWBBKK..KKBAWWWABKK...................KKBAWWWABKK..KKBBWAKK.",
    "KKBABBKK...KKBAWWWBBKK...................KKBBWWWABKK...KKBBABKK",
    "KKBBBKK....KKBAWWABKK.....................KKBAWWABKK....KKBBBKK",
    "KKBKKK....KKBBWWABKK.......................KKBAWWBBKK....KKKBKK",
    ".KKKK.....KKBAWWBBKK.......................KKBBWWABKK.....KKKK.",
    "..K.......KKBWWBBKK.........................KKBBWWBKK.......K..",
    "..........KKAWBBKK...........................KKBBWAKK..........",
    ".........KKBABBKK.............................KKBBABKK.........",
    ".........KKBBBKK...............................KKBBBKK.........",
    ".........KKBKKK.................................KKKBKK.........",
    "..........KKKK...................................KKKK..........",
    "...........K.......................................K..........."
  ] };
  const red = { x: -8, y: -1, rows: [
    "........K........",
    ".......KMK.......",
    "......KMPMKK.....",
    ".....KMEPEMMK....",
    "....KMEEPEMMMK...",
    "...KMEEEPEEMMMK..",
    "..KMMEEEPREEMMK..",
    ".KMMEEERPRREEMMK.",
    ".KMEEEERPRREEMMK.",
    ".KMEEEERPRRREEMMK",
    "KMMEEEERPRRRPEMMK",
    "KMMMEEERRPPPRRMMK",
    "KMMMEEERRPRRRRMMK",
    "KMMMEEERRPRRRRMK.",
    ".KKMMEERRPRRREMK.",
    "..KMMEERRPRRREMK.",
    ".KMMMEEERPRRRMMK.",
    "..KMMMEERPRMMMK..",
    "..KMMMEERPMRMMK..",
    "...KMMMERPRMMMK..",
    "...KMMMERPEMMK...",
    "....KMMEPRMMK....",
    ".....KMMPMMK.....",
    "......KMMMK......",
    ".......KMK.......",
    "........K........"
  ] };
  const blue = { x: -8, y: -1, rows: [
    "........K........",
    ".......KaK.......",
    "......KanaKK.....",
    ".....KacncaaK....",
    "....KaccncaaaK...",
    "...KacccnccaaaK..",
    "..KaacccndccaaK..",
    ".KaacccdnddccaaK.",
    ".KaccccdnddccaaK.",
    ".KaccccdndddccaaK",
    "KaaccccdndddncaaK",
    "KaaacccddnnnddaaK",
    "KaaacccddnddddaaK",
    "KaaacccddnddddaK.",
    ".KKaaccddndddcaK.",
    "..KaaccddndddcaK.",
    ".KaaacccdndddaaK.",
    "..KaaaccdndaaaK..",
    "..KaaaccdnadaaK..",
    "...KaaacdndaaaK..",
    "...KaaacdncaaK...",
    "....KaacndaaK....",
    ".....KaanaaK.....",
    "......KaaaK......",
    ".......KaK.......",
    "........K........"
  ] };
  const gold = { x: -8, y: -1, rows: [
    "........K........",
    ".......KHK.......",
    "......KHYHKK.....",
    ".....KHJYJHHK....",
    "....KHJJYJHHHK...",
    "...KHJJJYJJHHHK..",
    "..KHHJJJYGJJHHK..",
    ".KHHJJJGYGGJJHHK.",
    ".KHJJJJGYGGJJHHK.",
    ".KHJJJJGYGGGJJHHK",
    ".KHJJJJGYGGGYJHHK",
    ".KHHJJJGYGYYGGHHK",
    "KHHHJJJGYYGGGGHHK",
    "KHHHJJJGYGGGGGHHK",
    "KHHHHJJGGYGGGGHK.",
    "KHHHHJJGGYGGGGHK.",
    "KHHHHJJGGYGGGHHK.",
    ".KKHJHJGGYGHHJHK.",
    "..KHHHJGGYHGGJHK.",
    ".KHHHJHJGYGGGJHK.",
    ".KHHHJJJGYGGGJHK.",
    "..KHHHJJGYGGGJHK.",
    "..KHHHJJGYGGGJK..",
    "..KHHHJJGYGGJHK..",
    "...KHHHJGYGGHHK..",
    "...KHHHJGYGHHHK..",
    "...KHHHJGYJHHK...",
    "....KHHHYGHHK....",
    ".....KHHYHHK.....",
    "......KHHHK......",
    ".......KHK.......",
    "........K........"
  ] };
  const stone = { x: 16, y: 18, rows: [
    "..........KKKKK..........",
    ".......KKKYYYYYKKK.......",
    ".....KKYFFFFFYYYYGKK.....",
    "....KYFFFFFFFFYYYYGGK....",
    "...KYFFFOzzzzXXXJYYGOK...",
    "..KYFFOzzzzzzzXXXZJGGOK..",
    "..KFFOzzzzzzzzXXXZZJGOK..",
    ".KYFOXzWWWzzzzXXXZZZHOOK.",
    ".KYFOzzWWWzzzzXXXZZZJOOK.",
    ".KYOXzzzzzzzzXXXXZZZQHOK.",
    "KYYOXXzzzzzzXXXXZZZZQHOHK",
    "KGYOXXXXXXXXXXXXZZZZQHOHK",
    "KGYOZXXXXXXXXXZZZZZZQHHHK",
    ".KYJZXXXXXXXXZZZZZZQQHHK.",
    ".KGJJZZXXXZZZZZZZZQQHHHK.",
    ".KGJJZZZZZZZZZZZZQQQHHHK.",
    "..KGJJZZZZZZZZZZQQQHHHK..",
    "..KOHJJZZZZZZZQQQQHHHHK..",
    "...KOHJJJQQQQQQQHHHHHK...",
    "....KHHHHHHHHHHHHHHHK....",
    ".....KKHHHHHHHHHHHKK.....",
    ".......KKKHHHHHKKK.......",
    "..........KKKKK.........."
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
    const a=t*Math.PI/30;
    paint(collar);
    turn(red,0,0,29+.21*Math.sin(2*a)*180/Math.PI,23,31,true);
    turn(blue,0,0,-29+.16*Math.sin(3*a+.9)*180/Math.PI,33,31,true);
    turn(gold,0,0,.25*Math.sin(a-.6)*180/Math.PI,28,31,true);
    paint(stone);
    if(t>21&&t<34)star(25,25,1+Math.round(3*Math.sin((t-22)*Math.PI/11)),"W");
    return canvas;
  };
})();
return feathercollar_iso;
},
function(){
const cannele_iso = (() => {
  // 銅色のカヌレ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const pastry = { x: -2, y: 1, rows: [
    ".........................K.........................",
    "................K.....KKKHKKK.....K................",
    ".............KKKHKKKKKTTTTOOOKKKKKHKKK.............",
    "............KHTTTTOOOTTTTTTOOOTTTTOOOHK............",
    "..........KKHTTTTTTOOTTTTTOOOTTTTTTOOOHKK..........",
    ".......KKKHKOTTTTTOOOTTTTOOOOTTTTTOOOOJKHKKK.......",
    "......KHTTTTOTTTTOOOOOOOOOOOOTTTTOOOTTTTOOOHK......",
    ".....KHTTTTTOOOOOOOOOOOOOOOOOOOOOOOTTTTTTOOOHK.....",
    ".....KOTTTTTOOOOOOOOJJJJJJJJJJJOOOOTTTTTOOOOJK.....",
    "....KHOTTTTOOOOOOJJJJJJJJJJJJJJJJJOTTTTOOOOOJjK....",
    "....KHOOOOOOOJOJJJJJjjjjjjjjjjjJJJJJOOOOOOOOJHK....",
    "...KHTOOOOOOOOJJJJjjjjjjjjjjjjjjjJJJJOOOOOOJHOHK...",
    "...KOTOOOOOOOJJJJjjjjjjjjjjjjjjjjjJJJJOOOJJHHOJK...",
    "..KjOTTJOOOJJJJJjjjjjjjjjjjjjjjjjjjJJJOJJJHHOOJjK..",
    "..KHOOOOHJJHJJJJjjjjjHHHHHHHHHjjjjjJjjjjjjjjjOJjK..",
    "..KHOOOOOOOOOJJJjjjHHHHHHHjjjjjjjjjOOOOOOOOjjjHjK..",
    "..KHOOOOOOOJJJJJJjHHHHHHHHOOOOOOOOOOOOOIIIOjjjjjK..",
    "..KHJJOOOJJJHHJJTTjHHHHHHHOOOOOOOOOIIIIIIIOjjjjjK..",
    "..KHJHHJJHHHHOOJJJTTTHHHHHOOOOOIIIIIIIIIIIOjjjjjK..",
    "..KHTHOOOOOOOOOJHJJJJTTTTTOOIIIITTTIIIIIIIOjjjjjK..",
    "..KJTHOOOOOOOJJHHOOOJJJJJJOOITTTTTTIIIIIIIOjjjjjjK.",
    ".KjJTHJJOOOJJJHHOOOOOOJTTOOOITTTTTTIIIIIIIOjjjjjjK.",
    ".KHJTHJTHJJHHHHOOOOOOJHOOOOOITTTTTTIIIIIIIOjjjjjjK.",
    ".KHJTHTTTTOHOOOOOOOJJHHOOOOOITTTTTTOOIIIIIOjjjjjjK.",
    ".KHJTJTOTTOHHJOOOJJJHHOOOOjOITTTTTTOOIIIIIOjjjjjjK.",
    ".KHJjJTOTOOHHJHJJHHHHJOOOJjOITTTTTTTIIIIIIOjjjjjjK.",
    ".KHJHJTOTOOHHJTTTOHJHJHJJHjOITTTTTTTIIIIIIOjjjjjjK.",
    ".KHJHJTOTOOHHJOTTOHJHJTTTOjOITTTTTTTIIIIIIOOjjjjjK.",
    ".KHJHJTOTOOHHJOTTOHJHJOTTOjOITTTTTTTIIIIIIOOjjjjjK.",
    ".KHJHJTOTOOJHJOTTOHJHJOTTOjOIHHHTTTTIIIIIIOOjjjjjK.",
    ".KHJHJTOTOOJHJOTTOHJHJOTTOjOITTTTTTTIIIIIIOOjjjjjK.",
    ".KHJHJTOTOOJHJOTTOHJHJOTTOjOITTTTTTTIIIIIIOOjjjjjK.",
    ".KHJHJTOTOOJHJOTTOOHHJOTTOjOOITTTTTTIIIIIIOOjjjjjK.",
    ".KHTHJTOTOOJHTOTTOOHHJOTTOjOOITTTTTTIIIIIIOOjjjjjK.",
    ".KJTHJTTTOOJJTOTTOOHHJOTTOjOOITTTTTTTIIIIIOOjjjjjjK",
    "KjJTHJTTTOOjJTOTOOOHHJOTTOjOOITTTTTTTIIIIIOOjjjjjjK",
    "KHJTHJTTTOOHJTOTOOJHHJOTTOjOOITTTTTTTIIIIIOOjjjjjjK",
    "KHJTHTTTTOOHJTTTOOJHHJOTTOjOOITTTTTTTIIIIIOOjjjjjjK",
    "KHJTJTTTTOOHJTTTOOJHHJTTTOjOOITTTTTTTIIIIIOOjjjjjjK",
    "KHJjJTTTOOOHJTTTOOJHHJTTTOjOOITTTTTTTIIIIOOOjjjjjjK",
    "KHJHJTTTOOJHJTTTOOJHHJTTTOjjOITTTTTTIIIOOOOjjjjjjjK",
    "KHJHJTTTOOJHJTTTOOHHHJTTTOjjOITTTTIIIOOOOjjjjjjHjjK",
    "KHJHJTTTOOJHJTTTOOHHHJTTTOjjOITTTIIOOOOjjjjjjjJHjjK",
    "KjHHJTTTOOJHJTTTOOHHHJTTTOjjOITIIOOOOOjjjjjjjJHjjjK",
    "KjHHJTTTOOJHJTTTOOJHHJTTTOjjOIIOOOOOjjjjjjjjJHHjjjK",
    "KjjHJTTTOOJHJTTTOOJHHJTTTOjjOOOOOOjjjjjjjjjHHHjjjjK",
    ".KjHJOOOOOJHJTTTOOJHHJTTTOjjOOOOOjjjjjjjjjjHjjjjjK.",
    ".KjjHJOOOJHHJTTTOOJHHJTTTOjjOOOjjjjjjjjjjjjjjjjjjK.",
    "..KjHHJJJHHHJTTTOOJHHJTTTOjjOjjjjjjjjjjjJJjjjjjjK..",
    "..KjjHHHHHjHJOOOOOJHHJTTTOjjjjjjjjjjjjjHHHHHjjjjK..",
    "...KjjjHjjjjHJOOOJHjHJOOOOjjjjjjjjjOJHjjjHjjjjjK...",
    "...KjjjjjjjjHHJJJHHjjHJOOOjjjjjHHJJJHHjjjjjjjjjK...",
    "....KKjjjjjjjHHHHHjjjHHJJJjjjjjjHHHHHjjjjjjjjKK....",
    "......KKKKKKjjjHjjjjjjHHHHHjjjjjjjHjjjjjKKKKK......",
    "...........KjjjjjjjjjjjjHjjjjjKjjjjjjjjjK..........",
    "............KKjjjjjKKjjjjjjjjjKKKjjjjjKK...........",
    "..............KKKKK..KKjjjjjKK...KKKKK.............",
    ".......................KKKKK......................."
  ] };
  const slice = { x: 22, y: 14, rows: [
    "........KKKKKKK...........",
    ".KKKKKKKHHHHHHHK..........",
    "KHHHTHHHHHHHHHHHKK........",
    "KjHHHTHHHHHHHHHHHHK.......",
    "KjOHHHTTHHHHHHHHHHHK......",
    "KjOOHHHHTHHHHHHHHHHHKK....",
    "KjOOHHHHHTHHHHHHHHHHHHK...",
    "KjOIIHHHHHTHHHHHHHHHHHHK..",
    "KjOIIIHHHHHTTHHHHHHHHHHK..",
    "KjOIFIIHHHHHHTHHHTTHHHHjK.",
    "KjOIFFFIIHHHHHTTTHHHHHHjK.",
    "KjOIFFFFFIHHHHHHHHHHHJJjK.",
    "KjOIFFFFFFFIHHHHHHHOJJJjK.",
    "KjOIFFFFFFFFFIHHOOJOJJJjK.",
    "KjOIFFIFFFIIFFIIOOJOJJJjK.",
    "KjOIFFFTFFIIFFIIOOJOJJJjK.",
    "KjOIIFFFFFFFFFIIOOJOJJJjK.",
    "KjOIIIFFIFFFFFIIOOJJOJJjK.",
    "KjOITFFITFFFFFIIOOJJOJJjK.",
    "KjOIFFFIIFFFFFIIOOJJOJJjK.",
    "KjOIFFFFFFFFFFIIOOJJOJJjK.",
    "KjOIFFFFFFFFFFIIOOJJOJJJK.",
    "KjOIFFFFFFFFFFIIOOJJOJJJjK",
    "KjOIFFFFFFIIIFFIIOJJOJJJjK",
    "KjOIFFFFFFIIIFFIIOJJOJJJjK",
    "KjOIFFFFFFFFFFFIIOJJOJJJjK",
    "KjOIFFTTFFFFFFFIIOJJJOJJjK",
    "KjOIFFTTFFFFFFFIIOJJJOJJjK",
    "KjOIFFFFFFFFFFFIIOJJJOJJjK",
    "KjOIFFFFFFFFFFFIIOJJJOJJjK",
    "KjOIFFFFFFFFFIIIIOJJJOJJjK",
    "KjOIIIFFFFFFFFFIIOJJJOJJjK",
    "KjOOOIIIIFFFFIIIIOJJOJJJjK",
    "KjOOOOOIIIIIIIIIIOJJOJJjjK",
    "KjJOOOOOOIIIIIIIOOJJJjjjjK",
    "KjjJJOOOOOOIIIOOOOJJjjjjK.",
    ".KjjjJJOOOOOOOOOOJjjjjKK..",
    "..KKjjjJJOOOOOOJjjjjjK....",
    "....KKjjjJJOOJJjjjjKK.....",
    "......KjjjjJJjjjjKK.......",
    ".......KKjjjjjjKK.........",
    ".........KKjjKK...........",
    "...........KK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 60;
    const k=(t+23)%60;
    const split=Math.min(1,Math.max(0,(k-4)/13),Math.max(0,(54-k)/12));
    paint(pastry);
    paint(slice,Math.round(12*split));
    for(let i=0;i<14;i++){
      const age=k-i-10;
      if(age<0||k>52+i%5)continue;
      const x=10+5*i%26,y=Math.min(11+i*3%7,age*2-3);
      line("W",x,y,x+1,y);
      dot(x,y+1,"I");
    }
    return canvas;
  };
})();
return cannele_iso;
},
function(){
const windturbine_iso = (() => {
  // 海辺の風力発電機　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };
  const mast = { x: 13, y: 7, rows: [
    "..........KK..............",
    "........KKKKKK............",
    "......KKKKCCKKKK..........",
    "....KKKKCCCCCCKKKK........",
    "..KKKKCCCCCCCCCCKKKK......",
    ".KKKCCCCCCCCCCCCCCKKKK....",
    "KKWWWWCCCCCCCCCCCCCCKKKK..",
    "KKSSWWWWCCCCCCCCCCCCCCKKK.",
    "KKSSSSWWWWCCCCCCCCCCCWCWKK",
    "KKSSBSSSWWWWCCCCCCCWWWWAKK",
    "KKSSSBBSSSWWWWCCCWWWWAAAKK",
    "KKSSBSSBBSSSWWWWWWWAAAAAKK",
    "KKSSSBBSSBBSSSWWWAAAAAAAKK",
    "KKSSSSSBBSSSSSSCAAAAAAAAKK",
    "KKSSSSSSSSSSSSSCAAAAAAAAKK",
    "KKBBSSSSSSSSSSSCAAAAAAAAKK",
    "KKBBBBSSSSSSSSSCAAAAAAAAKK",
    ".KKKBBBBSSSSSSSCAAAAAAABKK",
    "..KKKKBBBBSSSSSCAAAAABBBKK",
    "....KKKKBBBBSSSCAAABBBBKK.",
    "......KKKKBBBBSCABBBBKKK..",
    "......KBWWKKBBBBBBBKKKK...",
    "......KBWWWWKKBBBKKKK.....",
    "......KBWWWCCCKKKBBK......",
    "......KCWWWCCCSSSSBK......",
    "......KCWWWCCCSSSSBK......",
    "......KCWWWCCCSSSSBK......",
    ".....KBCWWWCCCSSSSBK......",
    ".....KBCWWWCCCCSSSBK......",
    ".....KBCWWWCCCCSSSBK......",
    ".....KBWWWWCCCCSSSBK......",
    ".....KBWWWWCCCCSSSBBK.....",
    ".....KCWWWWCCCCSSSSBK.....",
    "....KBCWWWWCCCCSDDSBK.....",
    "....KBCWWWWCCDDDDDSBK.....",
    "....KBCWWWWDDDDBBDSBK.....",
    "....KAAWWWWDBBNBBDABK.....",
    "....KBCAAACDNNNNVDSBK.....",
    "....KBWWWCCDNNNNVDSBK.....",
    "...KBBCCAAAVNNNVVDCSBK....",
    "...KBCAAAAADVVVVDDACBK....",
    "...KBAAAAAADVVVDDDAABK....",
    "...KBAAAAAADBBDDDDAABK....",
    "...KBSAAAAADDDDDAAADBK....",
    "....KSAAAAADDAAASBBDK.....",
    "....KBAAAAAAAAASSBBDK.....",
    "....KBSSSAAAAAASBDDDK.....",
    ".....KSSSSSSSSSBBDDK......",
    "......KKKSSSSSSBKKK.......",
    ".........KKKKKKK.........."
  ] };
  const blade = { x: 23, y: -8, rows: [
    "....KK.....",
    "..KKMMK....",
    ".KMRRMK....",
    ".KMPRMBK...",
    ".KMPRRMK...",
    ".KRPRRMK...",
    ".KRRRRMK...",
    ".KBWWWABK..",
    ".KBWWWWBK..",
    ".KBWWWWAK..",
    ".KBWWWWAK..",
    ".KAWWWWABK.",
    "KBAWWWWABK.",
    "KBAWWWWABK.",
    "KBAWWWWWAK.",
    "KBAWWWWWABK",
    "KBAWWWWWABK",
    "KBAWWWWWABK",
    "KBAWWWWWABK",
    "KBAWWWWWABK",
    "KBBAWWWWABK",
    ".KBAWWWABBK",
    ".KBBAWWABBK",
    "..KBAWWABBK",
    "..KBBAWABBK",
    "...KBAAABBK",
    "...KBBABBBK",
    "....KBBBBBK",
    "....KBBBBK.",
    ".....KBKK..",
    "......K...."
  ] };
  const hub = { x: 21, y: 11, rows: [
    ".......KKK.......",
    ".....KKCCAKK.....",
    "...KKWWWCCCAKK...",
    "..KCWWWWWCCCASK..",
    ".KCWWWWWWPPPASBK.",
    ".KCWWWWPPPPPPRSK.",
    ".KCWWWPPWWWPPRMK.",
    "KACCWWPPWWWPRRMDK",
    "KACCCCPPPPPRRRMDK",
    "KACCCCRPPPRRRRMDK",
    ".KAAAARRRRRRMMMK.",
    ".KSAAAAMRRMMMMDK.",
    ".KBSSSSSSMMMBDDK.",
    "..KBSSSSBBBDDDK..",
    "...KKBBBBDDDKK...",
    ".....KKDDDKK.....",
    ".......KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const t = frame % 72;
    const a=t*Math.PI/36;
    paint(mast);
    for(let i=0;i<3;i++)turn(blade,29,19,5*t+i*120,0,0,true);
    paint(hub);
    const pulse=Math.cos(a*3);
    disc(pulse>-.45?"U":"N",27,46,2);
    if(pulse>.2)star(27,46,pulse>.7?2:1,"L");
    return canvas;
  };
})();
return windturbine_iso;
},
function(){
const soapbubble_iso = (() => {
  // 虹のソープバブル　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    b: "#2a56ae", a: "#202e63", p: "#ff90b5", i: "#cbb7ff",
    h: "#9c6cfa", X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff"
  };
  const bubble = { x: 0, y: 0, rows: [
    "....................aaaaaaaaa....................",
    "................aaaaadddddddaaaaa................",
    "..............aaadddddXXXXXdddddaaa..............",
    "............aaddddXXXXXXXXXXXXXWWddaa............",
    "...........aadddXXXXXnnnnnnnXXXXXWWdaa...........",
    ".........aaddddddnnnnnnnnnnnnnnnpppWWdaa.........",
    "........aadddddnWWWnnn........nnnnpppWWaa........",
    ".......aaddddnWWWWWWnn...........nnnpppWaa.......",
    "......aaddddnWWWWWWnnn.............nnpppWaa......",
    ".....aaddddWWWWWWWWnnn..............nnpppWaa.....",
    ".....addddWWWWWWWWnnnn...............nnppWda.....",
    "....addddWWWWWWWWWnnn.................nnppWda....",
    "...addddnWWWWWWWWnnnn..................nnppWda...",
    "...adddnWWWWWWWWnnnn....................nnppda...",
    "..addddnWWWWWWnnnnn......................nppdda..",
    "..adddnWWWWWWnnnnn.......................nnppda..",
    ".aadndnnWWWnnnnnn.........................npidaa.",
    ".addnnnnnnnnnnn...........................nnidda.",
    ".adnnnnWnnnnnn............................iiiida.",
    ".adnnnWWWnn................................iiida.",
    "aadnnWWWWW.................................iiidaa",
    "addnnnWWW..................................iiidda",
    "adnnnn.W...................................iiiida",
    "adnnnn.....................................iiiida",
    "adnnnn.....................................hhhhda",
    "abnnnn.....................................hhhhba",
    "abnnnn.....................................hhhhba",
    "abbpnn.....................................hhhbba",
    "aabpnn.....................................hhhbaa",
    ".abnpn.....................................hhhba.",
    ".abnpnn...................................hhhhba.",
    ".abbnpn...................................hhhbba.",
    ".aabnpnY..................................GGhbaa.",
    "..abnpnY.................................GGGGba..",
    "..abbnpnY................................GGGbba..",
    "...abnpnY.............................W.GGGGba...",
    "...abbnpnYCCC......................WWWWWGGGbba...",
    "....abbnpnYYCC....................WWWWWGGGbba....",
    ".....abnnpppYCCC.................WWWWWYGGGba.....",
    ".....aabnppppCCCC...............WWWWWYYYGbaa.....",
    "......aabpppppCCCCCC.........CCWWWWWYYYYbaa......",
    ".......aabppppppCCCCCCCCCCCCCCCCWYYYYYYbaa.......",
    "........aabbpppppppCCCCCCCCCCCYYYYYYYbbaa........",
    ".........aabbppppppppppppYYYYYYYYYYYbbaa.........",
    "...........aabbpWWWWpppppYYWWWWYYYbbaa...........",
    "............aabbbbppWWWWWWWYYYYbbbbaa............",
    "..............aaabbbbbpppYYbbbbbaaa..............",
    "................aaaaabbbbbbbaaaaa................",
    "....................aaaaaaaaa...................."
  ] };
  const small = { x: -10, y: -10, rows: [
    "........aaaaa........",
    ".....aaadddddaaa.....",
    "....aaddndXddddaa....",
    "...addWWnnXXXpddda...",
    "..addWWWnn..Xpppdda..",
    ".aadWWWnn.....pppdaa.",
    ".adWWWnn.......pppda.",
    ".adWWnn.........ppda.",
    "adWWW...........iidda",
    "adnW.............iida",
    "adnn.............hhda",
    "abnn.............hhba",
    "abbnn...........hhbba",
    ".abnn...........GGba.",
    ".abnnn.........GGGba.",
    ".aabnpp.......YYWbaa.",
    "..abbpppp...YYppWba..",
    "...abbbpppppppWbba...",
    "....aabbbbpbbbbaa....",
    ".....aaabbbbbaaa.....",
    "........aaaaa........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const k=(t+8)%60,a=t*Math.PI/30,y=Math.round(2*Math.sin(a));
    each(bubble,(u,v,c,i,j)=>dot(u+Math.round(Math.sin(a+j/9)),v+y,c));
    if(k<32){
      const x=Math.round(47-k*.33+1.6*Math.sin(k/5));
      paint(small,x,47-k);
    }else if(k<48){
      for(let i=0;i<6;i++){
        const angle=Math.PI*i/3,r=6+(k-32)*.61;
        const x=37+Math.round(r*Math.cos(angle));
        const v=16+Math.round(r*Math.sin(angle)+(k-32)**2/37);
        disc(["d","p","G","X","h","p"][i],x,v,k<40?2:1);
        dot(x,v-1,"W");
      }
    }
    if(t%30<8)star(15,12+y,2,"W");
    return canvas;
  };
})();
return soapbubble_iso;
},
function(){
const filmreel_iso = (() => {
  // 映写フィルム　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", q: "#363047"
  };
  const reel = { x: -1, y: -3, rows: [
    "....................KKKKKK.......................",
    "................KKKKAAAAAAKKK....................",
    "..............KKAAAAAAAAAAAAAKKKKK...............",
    ".............KAAAAAAAAqqqqqCCCCCCCKKK............",
    "...........KKAAAAAAqqqqqCCCWWWCCCCCCCKK..........",
    "..........KAAAAAAqqqqDCWWWWCCCCCCCCCCCCKK........",
    ".........KAAAAAqqqqDCCWCCCCCCCCCCCCCCCCCCK.......",
    "........KAAAAAqqqqDCWWCCCCCCCCCCCCCCCCCCCCK......",
    ".......KAAAAAqqqDBCWCCCCCCCCCCCCCCCCCCCCCCCK.....",
    "......KAAAAAqqqDCCWCCCCCCCCCCCCCCCCCCCCCCCCCK....",
    "......KAAAAqqqDBWWCCCCCCCCCCCCCCCCCCCCCCCCCCK....",
    ".....KAAAAqqqDBWCSCCCCCCCCCCCCCCCCCCCCCCCCCCCK...",
    "....KAAAAqqqDBWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK..",
    "....KAAAqqqqDCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK..",
    "...KAAAAqqqDBWCSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK.",
    "...KAAAqqqqBWCSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK.",
    "..KAAAAqqqDBWCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK.",
    "..KAAAqqqqBWCSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCK",
    "..KAAAqqqDBCCACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCCK",
    ".KBAAAqqqBCCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    ".KAAAqqqDBCCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    ".KAAAqqqDBCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCK",
    ".KAAAqqqBCCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCK",
    ".KAAAqqqBCCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSCK",
    "KBAAAqqqBCCSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASCK",
    "KBAAAqqDBCSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASCK",
    "KBAAAqqDBCSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSCK",
    "KBAAAqqDBCSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSCK",
    "KBAAAqqDBCSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASCCK",
    ".KAAAqqDBCSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACCK.",
    ".KBASqqDBCSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCASCCK.",
    ".KBASqqqBCSSAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCACSCK.",
    ".KBAASqqBCCSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAACCK..",
    ".KBBASqqBCCSAAAACCCCCCCCCCCCCCCCCCCCCCCCCAASCCK..",
    "..KBASqqBBCSAAAAACCCCCCCCCCCCCCCCCCCCCCCAAACCK...",
    "..KBBASqBBCSSAAAAACCCCCCCCCCCCCCCCCCCCCAAASCCK...",
    "..KDBASqqBCCSAAAAAACCCCCCCCCCCCCCCCCCCAAASCCK....",
    "...KBBASqBBCSSAAAAAAACCCCCCCCCCCCCCCCAAAASCCK....",
    "...KDBBASBBCCSAAAAAAAAACCCCCCCCCCCCAAAAASCCK.....",
    "....KBBBASBBCSSAAAAAAAAAAACCCCCAAAAAAAASCCK......",
    ".....KBBBASBBCSSAAAAAAAAAAAAAAAAAAAAAASSCBK......",
    ".....KDBBBABBCCSSAAAAAAAAAAAAAAAAAAAASSCCK.......",
    "......KDBBBBBBCSSSAAAAAAAAAAAAAAAAASSSCBK........",
    ".......KDDBBBBBCSSSAAAAAAAAAAAAAAASSSCBK.........",
    "........KKDDBBBBCCSSSAAAAAAAAAASSSSSCBK..........",
    "..........KDDDDBBBCSSSSSSSSSSSSSSSCBKK...........",
    "...........KKKDDBBBBCCSSSSSSSSSCCBBK.............",
    "..............KKKKBBBBBCCCCCCCBBBKK..............",
    "..................KKBBBBBBBBBBKKK................",
    "....................KKKKKKKKKK..................."
  ] };
  const center = { x: 21, y: 15, rows: [
    "....DDDDD....",
    "...DCWCCAD...",
    "..DWWWWCCAD..",
    ".DWWWWWWCCAD.",
    "DCWWWWWSCCASD",
    "DCWWWSSSSBASD",
    "DCWWWSKKKBASD",
    "DCCCBSKKKBDSD",
    "DCCCCBKKKDSBD",
    "DACCCBBBDDSBD",
    "DSAAAAADSSBBD",
    ".DSAAASSSBBD.",
    "..DSSSSBBBD..",
    "...DBBBBBD...",
    "....DDDDD...."
  ] };
  const hole = { x: -5, y: -5, rows: [
    "....KKBB...",
    "..KKKDDKB..",
    ".KKDDKKKBB.",
    ".KDKKKKKKB.",
    "KKDKKKKKKB.",
    "KDKKKKKKKBW",
    "KKKKKKKKKBW",
    "KKKKKKKKBB.",
    ".KKKKKKKBW.",
    ".KKKKKKBBW.",
    ".WWKKBBWW..",
    "..WWWWWW..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const a=t*Math.PI/30,length=32+Math.round(4*Math.sin(a));
    for(let j=0;j<length;j++){
      const x=25+j,y=Math.round(38+6*Math.sin(j/7+.5)+1.5*Math.cos(a-j/6));
      for(let i=0;i<14;i++){
        let c="K";
        if(i>=3&&i<=10&&(j-t)%10!==0)c=i<5?"B":"D";
        if((i===1||i===12)&&(j+60-t)%5<3)c="W";
        if(j===length-1)c="K";
        dot(x,y+i,c);
      }
    }
    paint(reel);
    for(let j=0;j<5;j++){
      const phase=j*Math.PI*.4-a;
      const x=27+Math.round(12*Math.cos(phase)-2*Math.sin(phase));
      const y=22+Math.round(14*Math.sin(phase)-Math.cos(phase));
      paint(hole,x,y);
    }
    paint(center);
    return canvas;
  };
})();
return filmreel_iso;
},
function(){
const stealth_iso = (() => {
  // 隠密状態　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    Z: "#10959a", d: "#64ceff", F: "#fff2ce"
  };
  const hood = { x: -2, y: -2, rows: [
    "..............................KKKK..........................",
    ".........................KKKKKaaaaKK........................",
    ".......................KKaaaaaaaaaaaKK......................",
    ".....................KKaaaaaaaabbbaaaaKK....................",
    "..................KKKaaaaaabbbbbbbbbaaaaKK..................",
    "................KKbaaaaabbbbbbbbbccbbbaaaaKK................",
    "...............KbcaaaabbbbbbbbccccccbbbaaaaaKK..............",
    ".............KKcaaaabbbbbbccccccccccccbbbaaaaaK.............",
    "............KbaaaaabbbbbccccdccccccccccbbbbaaaaK............",
    "...........KaaaaabbbbbccccdddcccccccccccbbbbbaaaK...........",
    "..........KaaaabbbbbbcccddddccccccccccccccbbbbaaK...........",
    ".........KbaabbbbbbbccddddddcccccbbbbbcccccbbbbaaK..........",
    "........KbaabbbbbbccdddddddccccbbbbbbbbbbbbbbbbaaaK.........",
    ".......KbcabbbbbbcdddddddcccccbbbbbbbbbDDDbbbbbbaaaK........",
    ".......KbaabbbbcccddddddccccbbbbbbbDDDDDDDDDbbbbaaaaK.......",
    "......KbcabbbbcccdddddcccccbbbbbbbDDDDDDDDDDDbbbbaaaK.......",
    ".....KbbabbbbbcccdddccccccbbbbbbbDDDDDDDKDDDDDbbbaaaaK......",
    ".....KbbabbbbcccdddcccccbbbbbbbbDDDDDDKKKKDDDDDDbbaaaaK.....",
    "....KbbabbbbbcccddcccccbbbbbbbaDDDDDKKKKKKKKDDDDDbbaaaK.....",
    "....KbbabbbbcccddccccbbbbbbbbaDDDDDKKKKKKKKKKDDDDDDaaaK.....",
    "....KbabbbbbcccdccccbbbbbbbbDDDDDKKKKKKKKKKKKKDDDDDDaaaK....",
    "...KbbbbbbbcccdcccccbbbbbbbDDDDKKKKKKKKKKKKKKKKKDDDDDaaK....",
    "...KbabbbbbccccccccbbbbbbaDDDDKKKKKKKKKKKKKKKKKKKDDDDaaK....",
    "...KbbbbbbccccccccbbbbbbaDDDDKKKKKKKKKKKKKKKKKKKKKDDDDaK....",
    "...KbbbbbbccccccccbbbbbaDDDDKKKKKKKKKKKKKKKKKKKKKKKDDDaaK...",
    "...KbbbbbccccccccbbbbbbDDDDKKKKKKKKKKKKKKKKKKKKKKKKDDDDaK...",
    "...KabbbbcccccccbbbbbbDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKDDDaK...",
    "...KabbbccccccccbbbbbDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDK...",
    "...KabbbcccccccbbbbbbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDaK..",
    "...KaabbccccccbbbbbbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDK..",
    "...KaabbccccccbbbbbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDK..",
    "...KaabbbccccbbbbbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDK..",
    "...KaabbbccccbbbbDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDK..",
    "...KaabbbcccbbbbbDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKqqK...",
    "..KaaabbbcccFYYbDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKqqqDDqK...",
    "..KaaabbbbFFFFYYGDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKqqqDDDDDqK...",
    "..KaaaabbFFFYYYYYGDBBKKKKKKKKKKKKKKKKKKKKKKqqqDDDDBBBDDqK...",
    "..KaaaabbFFYFFYYYGDDBBBBBKKKKKKKKKKKKKKqqqqDDDBBBBBBDDqqK...",
    "...KaaaaYFYFFFYYGGODDBBBBBBBBKKKKqqqqqqDDBBBBBBBBBBDDDqDK...",
    "...KaaaaYYFFFYYYGGOqDDDBBBBBBBBBBDDDDBBBBBBBBBBBBBDDDDqK....",
    "....KaaaYYYYYYYGGOOqqqDDBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDqK....",
    "....KaaaYYYYYYYGGOHqqqqDDDDBBBBBBBBBBBBBBBBBBBBDDDDDDqqK....",
    ".....KaaGYYYYGGGOOHqqqqqKDDDDDDBBBBBBBBBBBBBDDDDDDDDDqqK....",
    ".....KaaaGGGGGGOOHqqqqqqqKKDDDDDDDDBBBBBDDDDDDDDDKKDqqK.....",
    ".....KaaaOGGGOOOHHqqqqqqqqqKKDDDDDDDDDDDDDDDDDDKKDqqqaaK....",
    ".....KaabaOOOOHHHaqqqqqqqqqqDKKDDDDDDDDDDDDDDKKDDqqqaaaaK...",
    "....KaabbbcaHHHaaaaaqqqqqqqqqqDKKDDDDDDDDDDKKDDqqqqaaaaaaK..",
    "...KaabbbbcccaaaaaaaaqqqqqqqqqqDDKKKDDDDDKKDDqqqqqaaaaaaaK..",
    "...KaabbbcccbbbbaaaaaaaqqqqqqqqqqqDDKKKKKDDDqqqqqqaaaaaaaaK.",
    "..KaabbbccbbbbbbbbaaaaaaaqqqqqqqqqqqqqqDDDqqqqqqqaaaaaaaaaaK",
    ".KaabbbccbbbbbbbbbbbaaaaaaqqqqqqqqqqqqqqqqqqqqqqaaaaaaaaaaK.",
    ".KabbbcbbbbbbbbbbbbbbbbbZaaaqqqqqqqqqqqqqqqqqqqaaaaaaaaaKK..",
    "KaaabbbbbbbbbbbbbbbbbbbbZbbbbbbqqqqqqqqqqqqqqqaaaaaaaaaK....",
    ".KaaaabbbbbbbbbbbbbbbbbbbZbbbbbbbbbbqqqqqqqqqaaaaaaaaKK.....",
    "..KaaaaabbbbbbbbbbbbbbbbbZbbbbbbbbbaaaaaaqqqaaaaaaaaK.......",
    "...KaaaaaabbbbbbbbbbbbbbbbZbbbbbbbaaaaaaaaaaaaaaaaaK........",
    "....KaaaaaaabbbbbbbbbbbbbbZbbbbbaaaaaaaaaaaaaaaaaKK.........",
    ".....KaaaaaaaaaabbbbbbbbbbbZbbaaaaaaaaaaaaaaaaaaK...........",
    "......KaaaaaaaaaaaaabbbbbbbZbaaaaaaaaaKKKKaaaaKK............",
    ".......KKaaaaaaaaaaaaaaabbbaaaaaaaaaKK....KKKK..............",
    ".........KKKKaaaaaaaaaaaaaaaaaaaaaKK........................",
    ".............KKKKaaaaaaaaaaaaaaaKK..........................",
    ".................KKKKaaaaaaaaaKK............................",
    ".....................KKKKaaaKK..............................",
    ".........................KKK................................"
  ] };
  const eyes = { x: 21, y: 20, rows: [
    ".............................K.",
    "...........................KKGK",
    ".K........................KGGGK",
    "KGKK.....................KGGGGK",
    "KGGGKK.................KKGGYGGK",
    ".KGGGGKKK.............KGGYYYGK.",
    ".KGYYGGGGKKKK.......KKGGYYYYGK.",
    ".KGGYYYYGGGGGKKK...KGGYFFYYGGK.",
    "..KGYYYYWWWYGGGGK.KGGYYFFYYGK..",
    "..KGGYYYWWWYYYGGK..KGGYYYYGK...",
    "..KGGYYYWWWYYYGK...KGGGYGGK....",
    "...KGGYYYYYYYGGK....KGGGGK.....",
    "...KGGGGGYYYYGK......KKKK......",
    "....KKGGGGGGGK.................",
    "......KKGGGKK..................",
    "........KKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 60;
    const hide=Math.min(1,Math.max(0,(t-8)/21),Math.max(0,(55-t)/18));
    const edge=Math.round((1-hide)*(hood.rows.length+5))-3;
    each(hood,(x,y,c,i,j)=>{
      const u=edge+(i+t)%4-1;
      if(j<=u)dot(x,y,j===u&&hide>0?"d":c);
    });
    const blink=Math.round(eyes.rows.length*(1-hide*.62));
    for(let j=0;j<blink;j++){
      const row=eyes.rows[Math.floor(j*eyes.rows.length/blink)];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(eyes.x+i,28-Math.floor(blink/2)+j,row[i]);
    }
    return canvas;
  };
})();
return stealth_iso;
},
function(){
const scanpay_iso = (() => {
  // かざして支払う　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#9eb2d2", c: "#258ee8", V: "#154336", N: "#237942",
    L: "#adec55", Z: "#10959a", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const reader = { x: -1, y: 1, rows: [
    "..............KKKKK..........................",
    ".............KcaaaaKKKK......................",
    "............KacccccaaaaKKK...................",
    "...........KaacddddccccaaaKKKK...............",
    "..........KabbcddddddddcccaaaaKKKK...........",
    ".........KbabbcccccdddddddccccaaaaKK.........",
    ".........KabbcccccccccdddddddccccaaaKKKK.....",
    "........KbabbccQQQcccccccddddddddcccaaaaK....",
    "........KbabbccQddQQQQcccccccdddddddccccaK...",
    ".......KbbabbccQZQddddQQQccccccccdddddddcaK..",
    ".......KbbabbccQZQQQQQdddQQQQcccccccddddcaaK.",
    "......KDbabbccQZQQQQQQQQddddQQQQccccccccaaaK.",
    "......KDbabbccQZQQQQYQYYQQQQddddQQQcccccbbbK.",
    "......KDbabbccQZQQQYFFFFYYGQQQQQdddQQQccbbbaK",
    "......KbbabbccQZQQQFFFFFFYYYQQQQQQQdZQccbbbaK",
    "......KbbabbccQZQQYFFFFFFFYYGQQQQQQQZQccbbbaK",
    ".....KDbabbccQZQQYFFFFFFFYYGOQQQQQQZQccbbbaK.",
    ".....KDbabbccQZQQYYYFFFFYYYGGQQQQQQZQccbbbaK.",
    ".....KDbabbccQZQQYYYYYYYYYYGGOQQQQQZQccbbbaK.",
    ".....KbbabbccQZQQGYYYYYYYYGGGOQQQQQZQccbbbaK.",
    ".....KbbabbccQZQQQGGYYYYYGGGOOQQQQQZQccbbbaK.",
    "....KDbbabbccQZQQQOOGGGGGGGGOHQQQQQZQccbbbaK.",
    "....KDbabbccQZQQQQHGGGGGOOOOHQQQQQZQccbbbaK..",
    "....KDbabbccQZZQQQQOOOOOOHOHQQQQQQZQccbbbaK..",
    "....KDbabbccQQQZZZZQHHOHHHHHQQQQQQZQccbbbaK..",
    "....KbbabbcccccQQQQZZZHHHQHQQQQQQQZQccbbbaK..",
    "....KbbabbcccccccccQQQZZZZQQQQQQQQZQccbbbaK..",
    "...KDbabbccccccccccccQQQQZZZZQQQQZQccbbbaK...",
    "...KDbabbccccCCCAccccccccQQQQZZZQZQccbbbaK...",
    "...KDbabbccccACCAScccccccccccQQQZZQccbbbaK...",
    "...KbbabbccccSAAASccccCCAcccccccQQQccbbbaK...",
    "...KbbabbcccccSSBDcccCCCAccccccccccccbbbaK...",
    "..KDbabbcccccDDDccccAAAASccccCCcccccbbbaK....",
    "..KDbabbccccccccccccSSSBScccCCCAccccbbbaK....",
    "..KDbabbccccCCCAcccccDDDDcccAAAAScccbbbaK....",
    "..KbbabbccccACCAScccccccccccSSSAScccbbbaK....",
    "..KbbabbccccSAAASccccCCAcccccDDBDcccbbbaK....",
    ".KDbabbcccccSSBDcccCCCAcccccccDccccbbbaK.....",
    ".KDbabbcccccDDDccccAAAASccccLLcccccbbbaK.....",
    ".KDbabbccbDDcccccccSSSBScccLLLNccccbbbaK.....",
    ".KbbabbccbDDDDDDccccDDDDcccLLNNNcccbbbaK.....",
    ".KbbaaaccbbbDDDDDDDccccccccNNNNNcccbbbaK.....",
    "KDbbbaacccccbbbbDDDDDDDcccccVVNVcccbbbaK.....",
    "KDbbbaaccccccccbbbDDDDDDDDcccVccccbbbaK......",
    "KDbbbbaaaaacccccccbbbbDDDDDDDcccccbbbaK......",
    "KDbbbbbaaaaaaaacccccccbbbbDDDDDbccbbbaK......",
    "KDDbbbbaaaaaaaaaaaccccccccbbbDDbccbbbaK......",
    ".KDbbbbbbbbaaaaaaaaaaacccccccbbbccbbbaK......",
    ".KDDbbbbbbbbbbaaaaaaaaaaaccccccccbbbaK.......",
    "..KDDbbbbbbbbbbbbaaaaaaaaaaacccccaaaaK.......",
    "...KDbbbbbbbbbbbbbbbbaaaaaaaaaaacaaaaK.......",
    "...KDDDDDbbbbbbbbbbbbbbbbaaaaaaaaaaaaK.......",
    "....KKKKDDDDbbbbbbbbbbbbbbbbaaaaaaabK........",
    "........KKKDDDDbbbbbbbbbbbbbbbbaabbbK........",
    "...........KKKDDDDDbbbbbbbbbbbbbbbbK.........",
    "..............KKKKDDDDDbbbbbbbbbbbbK.........",
    "..................KKKKDDDDbbbbbbbDK..........",
    "......................KKKDDDDbbDKK...........",
    ".........................KKKDDKK.............",
    "............................KK..............."
  ] };
  const card = { x: -2, y: -9, rows: [
    "................................KK...",
    "............................KKKKBBK..",
    ".......................KKKKKBBBBWWBK.",
    "...................KKKKBBBBBWWWWWWCBK",
    "...............KKKKBBBBWWWWWCCWWWWCBK",
    "...........KKKKBBBBWWWWCCCCCWWWWWWCBK",
    ".......KKKKBBBBWWWWCCCCWWWWWWWWWWWCBK",
    "....KKKBBBBWWWWCCCCWWWWWWWWWWWWWWWCBK",
    "...KBBBWWWWCCCCWWWWWWWWWWWWWWWWWWWCBK",
    "..KBWWWCCCCWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "..KCWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    ".KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBK",
    ".KBCWWWWWWWWWWWOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWWWWWOOOOOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHOOOGOGGOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHGGGYOGGOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHGGYOOOOOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHOOOYOGGOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHGGYGOGGOHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHGGGOOOOHHWWWWWWWWWWWWWWWWWCBK",
    "KABCWWWHOOOHHHHWWWWWWWWWWWWWWWWWCCCBK",
    "KABCWWWHHHHWWWWWWWWWWWWWWWWWCCCCCCCBK",
    "KABCWWWWWWWWWWWWWWWWWWWCCCCCCCCCBBBAK",
    "KABCWWWWWWWWWWWWWWWCCCCCCCCCBBBBBBAK.",
    "KABCWWWWWWWWWWWCCCCCCCCBBBBBBBBBAAK..",
    "KABCWWWWWWWCCCCCCCCBBBBBBBBBAAAAAK...",
    "KABCWWWCCCCCCCCBBBBBBBBAAAAAAAAKK....",
    "KABCCCCCCCCBBBBBBBBAAAAAAAAKKKK......",
    "KABCCCCBBBBBBBBAAAAAAAKKKKK..........",
    "KABBBBBBBBBAAAAAAAKKKK...............",
    "KAAABBBAAAAAAAKKKK...................",
    "KAAAAAAAAAKKKK.......................",
    ".KKAAAKKKK...........................",
    "...KKK..............................."
  ] };
  const wave = { x: -2, y: -2, rows: [
    ".KKKKK.........",
    "KQnnnQKKK......",
    "KnnnnnnnQK.....",
    "KQnnnnnnnQK....",
    ".KKKQnnnnnQK...",
    "....KKKQnnnQK..",
    ".......KQnnnQK.",
    "........KQnnnK.",
    ".........KnnnK.",
    ".........KnnnQK",
    ".........KQnnnK",
    "..........KnnnK",
    "..........KnnnK",
    "..........KQnQK",
    "...........KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const k=(t+23)%60;
    const approach=Math.min(1,Math.max(0,(k-3)/13),Math.max(0,(51-k)/14));
    paint(reader);
    if(k>=30&&k<=54){
      disc("N",21,20,5);
      disc("L",21,19,4);
      dot(19,18,"W");
    }
    paint(card,29-Math.round(3*approach),6+Math.round(6*approach));
    for(let i=0;i<3;i++){
      if(k>12+i*4&&k<36)paint(wave,23+4*i,12-4*i);
    }
    return canvas;
  };
})();
return scanpay_iso;
}
]);
