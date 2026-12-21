window.pixelBatch("651-iso",[
function(){
const deejay_iso = (() => {
  // 夜のディスクジョッキー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    c: "#258ee8", t: "#ffdab3", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", U: "#4db349", L: "#adec55", F: "#fff2ce",
    r: "#de4180", f: "#49266a"
  };
  const dj = { x: -3, y: -2, rows: [
    "........................KKKKKKKKK....................",
    "....................KKKKffWWWWBffKKKK................",
    "..................KKffffWWWWWWBBhffffKK..............",
    "................KKffhhWWWWWWWWBBhhhhgffKK............",
    "...............KffhhWWWWWWWWBBBBhghhhggffK...........",
    "..............KfhhhWWWWWWWBBBBBhhhghhhgggfK..........",
    ".............KfhhhWWWWWWBBBBBhhhhhhghhhgggfK.........",
    "............KfhhhhWWWWBBBBBhhhhhhhhhghhggggfK........",
    "...........KfhhhhWWWWBBBBhhhhhhhhhhhhghgggggfK.......",
    "..........KfhhhhWWWWWBBhhhhhhhhhhhhhhhgggggggfK......",
    "..........KfhhhWWWWWBBBhhhhhhhhhhhhhhhgggggggfK......",
    ".........KfhhhhWWWWBBBhhhhhhhhhhhhhhhhggggggggfK.....",
    ".........KfhhhhWWWBBBhhhhhhhhhhhhhhDDDhgggggggfK.....",
    "........KfhhhhhWWWBBhhhhhhhhhhhhDDDDDDDDggggggffK....",
    "....KKKKKfhhhhKKKKKKKhhhhhhhhhhhDDDDDDDDDDggggffK....",
    "...KffffffhhhKWWWWWWAKhhhhhhhhhhDDDDDDDDDDfgggffK....",
    "..KfhhhhhfhfKWWWWWWWWAKhhhhhhhfDDDDDDDDDDDDffffffK...",
    "..KfhhhhhffKWWWWWWWWWWAKfffffffDDDGGGGGGDDDfffffffK..",
    ".KfhhhhhhfKWWWWiiiiiWWAAKffffGGGGGffffffGGGfffffffK..",
    "KffffffhhKWKKKiiiiiihWAACKffffffffffffffffffffffffK..",
    ".KfffffffKKtttKKiiiiihAACKfffffffffffffffffffffffK...",
    "..KfffffKFFFFttsKiiiihAACKfffffffffffttttfffffffK....",
    "...KfffKFFFFFFttsKiihhgACBKfffffKKKtttttttKKtsssK....",
    "....KKKtFFFFFsttssKihhgACBKKttttKttttttttKKWKssHK....",
    ".....KKtFFFsstttssDKhgBCCBKtttKKKttttttttKKKKssHK....",
    ".....KKtFssFtttsssBKhgBCCBKttKKWWKtttttttKHHKssHK....",
    ".....KKtttttttssssBDKgBCBBKttKKWWKttttttttKKssHHK....",
    ".....KKtttttsssssHBDKBCCBKtttKKKKKtttttttssssHHHK....",
    ".....KKsttsssssssHBDKBCBBKtttKHHHKtttttssssPPPHK.....",
    ".....KKsssssssssHHBDKCBBBKPPPtKKKtttMMMssssHHHHK.....",
    "......KKsssssssHHSBDKBBBKPPPPttttttMMMMMsHHHHHKK.....",
    "......KKSssssHHHSBBDKBBKsttttttsssssrrrsHHHHHDDDK....",
    "......KKSSSHHHSSSBDDKBKHsssssssssssssHHHHHHHDDDDDKK..",
    "......KKSSSSSSSSSBDKBKDDDHHssssssHHHHHHHHHBBBBBDDDDK.",
    ".....KKSSSSSSSSSSBDKKDDDDDDDHHHHHHHHHHHgBBBBBBBDDDDDK",
    ".....KKSSSSSSSSSSBDKDDDBDDDDDDDDDggggYggBBBBBBBDDDDK.",
    ".....KKSSSSSSSSSBBDKDBBBgggYggggggggYggBBBBBBBBDDDDK.",
    ".....KKSSSSSSSSSBDDKDDBBBgggYgYYGgYYgggBBBBBBBBDDDK..",
    ".....KKSSSSSSSSSBDKDDDDBBggggYYYGOgggggBBBBBBBBBDDK..",
    ".....KKDSSSSSSSBBDKDDDDDBggggYYGGOgggggBBBBBBBBBDK...",
    ".....KKDDSSSSSBBDDKDDDDDDBgggGGGOHgggggBBBBBBBBBK....",
    "......KKDDSSSBBDDKDDDDDDDBggggOOHgggggBBBBBBBBBBK....",
    "......KKDDDDDDDDDKDDDDDDDDggggggggggggBBBBBBBBBBK....",
    ".......KKKDDDDDKKDDDDDDDDDDgggggggggggBBBBBBBBBBK....",
    "........KKKKKKKDDDDDDDDDDDDggggggBBBBBBBBBBDDDKK.....",
    "..........KDDDDDDDDDDDDDDDDDDBBBBBDDDDDDKKKKKK.......",
    "..........KDDDDDDDDDDDDDDDDDDKKKKKKKKKKK.............",
    "...........KDDDDDDKKKKKKKKKKK........................",
    "............KKKKKK..................................."
  ] };
  const console = { x: -1, y: 26, rows: [
    ".....................KK.......................................",
    "...................KKAAKK.....................................",
    ".................KKAAAAAAKK...................................",
    "...............KKAAAAAAAAAAKK.................................",
    ".............KKAAAAAAAAAAAAAAKK...............................",
    "...........KKAAAAAAAAAAAAAAAAAAKK.............................",
    ".........KKAAAAAAAAAAAAAAAAAAAAAAKK...........................",
    ".......KKAAAAAAAAAAAAAAAAAAAAAAAAAAKK.........................",
    ".....KKAAAAAABBBBKKKBBBBAAAAAAAAAAAAAKK.......................",
    "...KKAAAAAABBKDDDDDDDDDKBBAAAAAAAAAAAAAKK.....................",
    ".KKAAAAAABBKDDDKKKKKKKDDDKBBAAAAAAAAAAAAAKK...................",
    "KCCAAAAABBKDDKKKRRRRRKKKDDKBBAAAAAAAAAAAAAAKK.................",
    "KBBCCAAABKDDKKKRRRRRRRKKKDDKBAAAAAAAAAAAAAAAAKK...............",
    "KBBBBCCAKKDDKKKRRRWRRRKKKDDKKAAAAAAAAAAAAAAAAAAKK.............",
    "KDDBBBBCKKDDKKKRRRRRRRKKKDDKKAAAADAAAAAAAAAAAAAAAKK...........",
    "KDDDDBBBKKKDDKKKRRRRRKKKDDKKKAAADAAAAAAAAAAAAAAAAAAKK.........",
    ".KKDDDDBqKKKDDDKKKKKKKDDDKKKKAADAAAABAAAAAAAAAAAAAAAAKK.......",
    "...KKDDDDqDKKKDDDDDDDDDKKKKKADWWWWABAABBBBKKKBBBBAAAAAAKK.....",
    ".....KKUUUDDDKKKKKKKKKKKqKAADAAAAABABBKDDDDDDDDDKBBAAAAAAKK...",
    "......KDDDDDDDDDDDDDDDqqAAADAAAABBBBKDDDKKKKKKKDDDKBBAAAAAAKK.",
    ".......KKKKUUUDBBBBCCAAAAAAAAAABABBKDDKKKcccccKKKDDKBBAAAAAACK",
    "..........KDDDDDDBBBBCCAAAAAAABAABKDDKKKcccccccKKKDDKBAAAACCSK",
    "...........KKKKLLLDBBBBCCAAAAAAAAKKDDKKKcccWcccKKKDDKKAACCSSSK",
    "..............KDDDDDDBBBBCCAAAAAAKKDDKKKcccccccKKKDDKKCCSSSSDK",
    "...............KKKKLLLDBBBBCCAAAAKKKDDKKKcccccKKKDDKKKSSSSDDDK",
    "..................KDDDDDDBBBBCCAAqKKKDDDKKKKKKKDDDKKKKSSDDDDK.",
    "...................KKKKRRRDBBBBCCAqDKKKDDDDDDDDDKKKKKSDDDDKK..",
    "......................KDDDDDDBBBBCCADDKKKKKKKKKKKqKSDDDDKK....",
    ".......................KKKKcccDBBBBCCADDDDDDDDDqqSDDDDKK......",
    "..........................KDDDDDDBBBBCCAAACCSSSSDDDDKK........",
    "...........................KKKKcccDBBBBCCCSSSSDDDDKK..........",
    "..............................KDDDDDDBBBASSSDDDDKK............",
    "...............................KKKKcccDBASDDDDKK..............",
    "..................................KDDDDDDDDDKK................",
    "...................................KKKKDDDKK..................",
    ".......................................KKK...................."
  ] };
  const hand = { x: 36, y: 40, rows: [
    "...KKKKKKK...",
    "..KtFFFtttK..",
    ".KFFFFFFtttK.",
    "KtFFFFFttttsK",
    "KtFFFFFttttsK",
    "KtttttttttssK",
    "KttttttttssHK",
    "KttttttsssHHK",
    ".KstttsssHHK.",
    "..KHssHHHHK..",
    "...KKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const phase=t*Math.PI/24,scratch=Math.sin(phase*4);
    const x=42+Math.round(scratch*5),y=Math.round(1.5*Math.sin(phase*2));
    paint(dj,0,y+1);
    paint(console);
    for(const [cx,cy,a] of [[17,39,phase*3],[42,48,scratch*1.45+1]]){
      const u=Math.round(7*Math.cos(a)),v=Math.round(3*Math.sin(a));
      line("A",cx+u-1,cy+v,cx+u+1,cy+v);
      line("B",cx-u,cy-v,cx-u+1,cy-v);
    }
    stroke(41,34+y,x,44,9,"K");
    stroke(41,34+y,x,44,7,"g");
    stroke(40,33+y,x-1,42,2,"h");
    paint(hand,x-42,y);
    return canvas;
  };
})();
return deejay_iso;
},
function(){
const stitchbear_iso = (() => {
  // 縫い目のクマ人形　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", c: "#258ee8",
    t: "#ffdab3", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", Q: "#0b5263"
  };
  const looseEar = { x: 1, y: -2, rows: [
    "........KKKKKKK........",
    "......KKTTTTTTOKK......",
    ".....KIIIIIITTTTOK.....",
    "....KIIIIIIIITTTTOK....",
    "...KIIIIIHHHHHTTTOOK...",
    "..KIIIIHHHHHHHHHTOOOK..",
    ".KTIIIHHHHFFtHHHHOOOJK.",
    ".KTIIIHHFFFFFttHHOOOJK.",
    "KTTIIHHFFFFFFttIHHOOJHK",
    "KTTTIHFFFFFFFtttIHOJJHK",
    "KTTTTHFFFFFFtttIIHOJJHK",
    "KOTTTHtFFFFttttIIHJJJHK",
    "KOTTTHttttttttIIOHJJHHK",
    ".KOOTTItttttIIIOOJJHHK.",
    ".KOOOOHIIIIIIIOOHJHHHK.",
    "..KOOOOHIIIIOOOHJHHHK..",
    "...KJJOOOHOOOHJJHHHK...",
    "....KJJJJJJJJJHHHHK....",
    ".....KHHJJHHHHHHHK.....",
    "......KKHHHHHHHKK......",
    "........KKKKKKK........"
  ] };
  const stuffed = { x: 4, y: -2, rows: [
    ".................................KKKKKKK.........",
    "...............................KKTTTTTTOKK.......",
    "..............................KIIIIIITTTTOK......",
    ".............................KIIIIIIIITTTTOK.....",
    "............................KIIIIIHHHHHTTTOOK....",
    "...........................KIIIIHHHHHHHHHTOOOK...",
    "................KKKKKKKKKKKKKIIHHHHFFtHHHHOOOJK..",
    ".............KKKTTTTTTTTTTTTOKKKHFFFFFttHHOOOJK..",
    "...........KKTTTTTTTTTTTTTJTTTTOKKFFFFttIHHOOJHK.",
    ".........KKTTTTTTTTIIIIIIIIJTTTTOOKKFFtttIHOJJHK.",
    ".......KKTTTTTTIIIITTTTTTTTJTTTTTOOOKKttIIHOJJHK.",
    "......KTTTTTTIITTTTTTTTTTTTTJHHTTTOOOJKtIIHJJJHK.",
    ".....KTTHTTTTTTTTTTTTTTTTTHHHTTTTTOOOOJKIOHJJHHK.",
    "....KTTTTHJTTTTTTTTTTTTTTTTTTJTTTTTOOOOJKOJJHHK..",
    "...KTHTTTJHQTTTQQTTTTTTTTTTTTJTTTTTOOOOJJKJHHHK..",
    "..KTTTHTJTTHQQccQTTTTTTTTTTTTJHHTTTOOOOOJHKHHK...",
    "..KTTTTHQQQQccccQQTTTTTTTTTHHHTTTTHOOOOOJJKHK....",
    ".KTTTTJTHccccccccQTTTTTTTTTTTTJTTTHHOOOOJJHK.....",
    ".KTTTJTTTcQQcccccQQTTTTTTTTTTTJTTHGHOOOOJJJK.....",
    "KTTTTTTTQQccccccccBBBDDTTTTTTTJTTHYHHOOOJJJHK....",
    "KTTTTTTTTTcccccccBKKKKKDTTTHHHHHHGYGHHHHHHJHK....",
    "KTTTTTTTTTQcccccBWKKKKKKqTTTHHGGGGYGGGGHHJJHK....",
    "KTTTTTTTTTQccccDKKIKKKIKKqTTTHHGGGYGGGHHJJHHK....",
    "KTTTTTTTTTTQcQcDKKKIKIKKKqTTTTOHGGYGGHJJJJHHK....",
    "KOTTTTTTTTTQcQQDKKKKIKKKKKTTTOOHGGGGGHJJJJHHK....",
    "KOTTTTTTTTTTQQQDKKKIKIKKKKFFFFFGGGHGGGJJJHHHK....",
    "KOOTTTTTTTTTQQQqKKIKKKIKKKFFFFHGHHIHHGHJJHHHK....",
    "KOOOTTTTTTTTTTTTqKKKKKKKKFFFFFHHIIIIHHHJHHHHK....",
    ".KOOOTTTTTTTTTTTTqKKKKKKFFFFHHHHHIIITTHHHHHK.....",
    ".KOOOOOOTTTTTTTTTTKKKKKFFFFHHHHHHHIITTOHHHHK.....",
    "..KOOOOOOOOOOOOOOOOOIFFFFFFFHHHHHIITTTOHHHK......",
    "..KJOOOOOOOOOOOOOOOOIIFFFFFFFIHIIIITTTOHHHK......",
    "...KJJOOOOOOOOOOOOOOIIIIIIIHIIHIIHTTTOOHHKOK.....",
    "....KJJJOOOOOOOOOOOOTIIIIIIIHHIHHTTTOOOHKTTOK....",
    ".....KJJJJJJJOOOOJJJJTIIIIIIIITTTTTOOOHKITTTOK...",
    "......KHJJJJJJJJJJJJJJTTTTTTTTTTTOOOOHKIITTTOOK..",
    ".......KKHJJJJJJJJJJJJJOTTTTTTOOOOOOKKIIITTTOOJK.",
    "........KKKHHHJJJJJJJHHHHOOOOOOOOOKKIIIITTTTOOJK.",
    "........KTTKKHHHHHHHHHHHHHHHHHHHKKIIIIIITTTTOOJK.",
    ".......KTTTTTKKKHHHHHHHHHHHHHKKKTIIIIIITTTTOOJJK.",
    ".......KTTTTTTTTKKKKKKKKKKKKKIIITTTTTTTTTTOOOJJK.",
    ".......KTTTTTTTTTTTFFFFFFJFFFIIITTTKKKKKKKOOOJHK.",
    ".......KTTTTTTTTTTTFFFFFFJFFIIIIOKKTTTTTTTKKJJHK.",
    ".......KTTTTTTTTTTIFFFFFFJHHIIIIKTTTTTTTTTTOKHHK.",
    ".......KKKKKKKTTTTIFFFFHHHFIIIIKTTTTTTTTTTTOOKHK.",
    ".....KKTTTTTTTKKTTIIFFFFFFJIIIKTTTTTTTTTTTTTOOK..",
    "....KTTTTTTTTTTOKTIIIIFFIIJIIKTTTTTTTIIITTTTOOJK.",
    "...KTTTTTTTTTTTOOKIIIIIIIIJHHKTTTTTIIIIIITTTOOJK.",
    "..KTTTTTTTTTTTTTOOKIIIIIHHHIIKTTTTIIIIIIIITTOOJK.",
    ".KTTTTTTTIIITTTTOOJKIIIIIIIJKTTTTTIIJIJIJITTOOJHK",
    ".KTTTTTIIIIIITTTOOJKTTIITTTJKTTTTIIIJIJIJTTTOOJHK",
    ".KTTTTIIIIIIIITTOOJKTTTTTTTJKTTTTIIIIIIITTTTOOJHK",
    "KTTTTTIIJIJIJITTOOJHKTTTTTTOKOTTTTIIIITTTTTOOJJHK",
    "KTTTTIIIJIJIJTTTOOJHKJOOOOOOKOTTTTTTTTJJTTOOOJHHK",
    "KTTTTIIIIIIITTTTOOJHKJJJOOOOOKOTTTTTTTTTTOOOJJHK.",
    "KOTTTTIIIITTTTTOOJJHKHHHHHHHHKOOOOTTTTTTOOOJJJHK.",
    "KOTTTTTTTTJJTTOOOJHHKHHHHHHHKKJOOOOOOOOOOOJJJHHK.",
    ".KOTTTTTTTTTTOOOJJHKKKKKKKKK..KJOOOJOOOOJJJJHHK..",
    ".KOOOOTTTTTTOOOJJJHK...........KJJJJJJJJJJHHHK...",
    ".KJOOOOOOOOOOOJJJHHK............KHJJJJJHHHHHK....",
    "..KJOOOJOOOOJJJJHHK..............KKHHHHHHHKK.....",
    "...KJJJJJJJJJJHHHK.................KKKKKKK.......",
    "....KHJJJJJHHHHHK................................",
    ".....KKHHHHHHHKK.................................",
    ".......KKKKKKK..................................."
  ] };
  const paw = { x: 3, y: 28, rows: [
    ".......KKK.......",
    "....KKKTTTKKK....",
    "...KTIIIITTTOK...",
    "..KIIIIIIITTTOK..",
    ".KTIIIIIIITTTOJK.",
    ".KIIIIIIIITTTOOK.",
    "KTIIIIIOITTTOOOJK",
    "KTTIOIIOTTTTOOJJK",
    "KTTTOTTTOTTOOOJHK",
    "KTTTTOTTOTOOOJJHK",
    "KOTTTOTTTOOOJJHHK",
    ".KOOOOOOOOOJJJHK.",
    ".KJOOOOOOJJJHHHK.",
    "..KJJJJJJJJHHHK..",
    "...KHHJJHHHHHK...",
    "....KKKHHHKKK....",
    ".......KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 10, 1, 1);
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
    const t = frame % 68;
    const tug=pulse(t,9,27,47,63);
    const dx=-Math.round(6*(1-tug)),dy=Math.round(7*(1-tug)),hand=Math.round(7*tug);
    turn(looseEar,13,13,-.37*(1-tug)*180/Math.PI,dx,dy,true);
    paint(stuffed);
    for(const [width,color] of [[3,"M"],[1,"R"]]){
      stroke(10+dx,13+dy,11,19,width,color);
      stroke(11,19,3+dx,25+hand,width,color);
      stroke(3+dx,25+hand,10,34+hand,width,color);
      stroke(10,34+hand,2,39+hand,width,color);
    }
    paint(paw,0,hand);
    if(t>=27&&t<37) star(13,12,2,"Y");
    return canvas;
  };
})();
return stitchbear_iso;
},
function(){
const hippo_iso = (() => {
  // 水浴びカバ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#665586", S: "#9786b9",
    A: "#c3b6df", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    c: "#258ee8", p: "#ff90b5", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const water = { x: -3, y: 30, rows: [
    "....................KKKKKKKKKKKKKKKKKKKKKKK....................",
    "...............KKKKKddddddnnnnnnnnnnnddddddKKKKK...............",
    "............KKKddddnnnnnnnnnnnnnnnnnnnnnnnnnddddKKK............",
    ".........KKKdddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddKKK.........",
    ".......KKdddnnnnnnnWWWWWnnnnnnnnnnnnnnnnnnnnnnnnnnndddKK.......",
    ".....KKdddnnnWWWWWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddKK.....",
    "....KdddnnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddK....",
    "...KdddnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddK...",
    "..KdddnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddK..",
    "..KdddWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddK..",
    ".KddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddK.",
    "KdddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddQK",
    "KdddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddQK",
    "KcdddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddddQQK",
    "KcddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWddddQQK",
    "KccdddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWWddddQQQK",
    ".KcccdddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWWdddddQQQK.",
    "..KccccddddddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndWWdddddQQQQK..",
    "...KcccccddddddddddnnnnnnnnnnnnnnnnnnnnnnnnndWWWWdddddQQQQQK...",
    "....KcccccccddddddddddddddnnnnnnnnnnndddddWWWddddddQQQQQQQK....",
    ".....KcccccccccdddddddddddddddddddddddddddddddddQQQQQQQQQK.....",
    "......KKccccccccccccdddddddddddddddddddddddcQQQQQQQQQQQKK......",
    "........KKKccccccccccccccccccccccccccccQQQQQQQQQQQQQKKK........",
    "...........KKKQQcccccccccccccccccQQQQQQQQQQQQQQQQKKK...........",
    "..............KKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQKKKK..............",
    "..................KKKKKKQQQQQQQQQQQQQQQKKKKKK..................",
    "........................KKKKKKKKKKKKKKK........................"
  ] };
  const ears = { x: 2, y: -2, rows: [
    "...................................KKKKKK....",
    "..................................KSSSSSBK...",
    ".................................KSSSASSSBK..",
    "................................KSSAASSSSSBK.",
    "...KKKKKK......................KSSASSSSSSSBBK",
    "..KSSSSSBKK...................KSSSASSSSSSSBBK",
    ".KSSSSSASBBK..................KSSASpppppSSBBK",
    "KSSSSAASSSBBK.................KSSSpppppppSBBK",
    "KSSSASSSSSSBBK................KSSSpppppppSBBK",
    "KSSSASSSSSSSBBK...............KSSSpppppppSBBK",
    "KSSASpppppSSBBK...............KSSSpppppppBBBK",
    "KSSSpppppppSBBK...............KSSSpppppppBBBK",
    "KSSSpppppppSBBK...............KBSSSpppppBBBK.",
    "KSSSpppppppSBBK................KBSSSSSBBBBK..",
    "KBSSpppppppSBBK.................KBBBBBBBBK...",
    "KBBSpppppppSBBK..................KBBBBBKK....",
    ".KBBSpppppSBBBK...................KKKKK......",
    "..KBBSSSSSBBBK...............................",
    "...KBBBBBBBBK................................",
    "....KKBBBBBK.................................",
    "......KKKKK.................................."
  ] };
  const animal = { x: -1, y: 7, rows: [
    "........................................KKKKK................",
    "....................KKKKKKKKKKKKK.....KKAAASSKK..............",
    ".................KKKSSSSSSSSSSSSSKKK.KAAAAAASSSK.............",
    "...............KKSAAAAAAAAASSSSSSSSSKAAAAAAAASSSK............",
    ".............KKSAAAAAAASSAAAASSSSSSSSAAAAAAAASSSK............",
    "............KSAAAAAAAAAASSSAAASSSSSSAAAAAAAAASSSSK...........",
    "...........KAAAAAAAAAAAAASSSAASSSSSSAAAAAAAASSSSSK...........",
    "..........KAAAAAAAAAAAAAASSSAAASSSSSAAAAAAAKKKSSSBK..........",
    ".........KAAAAAAAAAAAAAAASSSSAASSSSSAAAAAAKKWWKSSBK..........",
    "........KSAAAAAAAAAAAAAASSSSSAASSSSSSAAAAAKKWWKSSBK..........",
    ".......KSAAAAAASAAAAAAAKKKSSSBSSSSSSSSSSSSKKKKKSSBK..........",
    "......KSSAAAAAASAAAAAAKKWWKSSBSSSSSSSSSSSSKBBBKSBBK..........",
    "......KSAAAAAAASSAAAAAKKWWKSSBSSSSSSSSSDDDDDKKSBBKKK.........",
    ".....KSSAAAAAAASSSSSSSKKKKKSSBSSSDDDDDDAAAAADDDDDDDDKK.......",
    ".....KSSAAAAAAASSSSSSSKBBBKSBBDDDAAAAAAAAAAAAAAAAAAADDK......",
    "....KSSSSAAAAAAASSSSSSSKKKSDDDAAAAAAAAAAAAAAAAAAAAAAAADK.....",
    "....KSSSSAAAAAAASSSSSSSSSDDAAAAAAAAAAAAAAAAAAAAAABBBAASDK....",
    "....KSSSSSAAAAAAASSSSSSSDAAAAAAAAAAAAAAAAAAAAAAABBBBBAASDK...",
    "....KSSSSSSAAAAAABSSSSDDAAAAAAAAAAACCCCAAAAAAAAABDDDBAASSDK..",
    "....KSSSSSSSSSPPPPPPPDAAAAAAAABBBAAAAAAAAAAAAAAABDDDBAASSSDK.",
    "....KSSSSSSSSSPPPPPPDAAAAAAAABBDDDAAAAAAAAAAAAAADDDDDASSSSDK.",
    "....KSSSSSSSSSPPPPPDAAAAAAAAABBDDDAAAAAAAAAAAAAABDDDBASSSSBDK",
    "....KSSSSSSSSSSSSSSDAAAAAAAABBDDDDDAAAAAAAAAAAAAADDDSSSSSBBDK",
    "...KSSSSSSSSSSSSSSDAAAAAAAAAABBDDDAAAAAAAAAAAAAAASSSSSSSSBBDK",
    "..KSSSSSSSSSSSSSSDAAAAAAAAAAABBDDDAAAAAAAAAAAAAASSSSSSSSBBBDK",
    ".KSSSSSSSSSSSSSSSDAAAAAAAAAAAABBBAAAAAAAAAAAAAASSSSSSSSBBBDDK",
    ".KSSSSSSSSSSSSSSSDAAAAAAAABAAAAAAAAAAAAAAAAAAASSSSSSSSBBBDDDK",
    "KSSSSSSBSSSSSSSSSDAAAAABAAAAAAAAAAAAAAAAAAAASSSSSSSSBBBBDDDK.",
    "KSSSSSSSBSSSSSSSSDAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSBBBDDDDK..",
    "KSSSSSSSSBSSSSSSSDAAAAAAAABAAAAAAAAAAAASSSSSSSSSSBBBBDDDDDK..",
    "KSSSSSSSSSBBBSSSSSDAAAAAAAAAAAAAAAAASSSSSSSSSSSSBBBDDDDDDK...",
    "KSSSSSSSSSSBBBBBBBDSSSSAAAAAAAASSSSSSSSSSSSSSSBBBBDDDDDDKK...",
    "KSSSSSSSSSSSBBBBBBBDSSSSSSSSSSSSSSSSSSSSSSSBBBBBDDBBDDDDKK...",
    "KSSSSSSSSSSSSDBBBBBBDSSSSSSSSSSSSSSSSSSSBBBBBDDBBBDDDDDDKK...",
    "KSSSSSSSSSSSSSSDDDBBKDSSSSSSSSSSSSSSBBBBBBBDBBBDDDDDDDDDKK...",
    "KBSSSSSSSSSSSSSSSDDDDKDDSSSSSSBBBBBBBBBBBBBBDDDDDDFDDDDKK....",
    ".KBSSSSSSSSSSSSSSSSSDKBBDDDBBBBBBBBDDDDDDDDDDDDFFFFDDDDKK....",
    ".KBBBSSSSSSSSSSSSSBBBBKBBBBDDDDDDDDDDDDDDDDDBBBDDDDDDDKK.....",
    "..KBBBBBSSSSSSBBBBBBBBBKKBBBBFFFFDDDDDBBBBBBBDDDDDDDKKK......",
    "...KBBBBBBBBBBBBBBBBBBBBDKDBBBBBBBBBBBBBBBDDDDDDDDDKKK.......",
    "....KBBBBBBBBBBBBBBBBBDDDDKKDDDBBBBBDDDDDDDDDDDDDKKK.........",
    ".....KDBBBBBBBBBBBBDDDDDDDDDKKKDDDDDDDDDDDDDDDKKKKK..........",
    "......KKDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKDKKKKKKKKKK............",
    "........KKDDDDDDDDDDDDDDDKK....KKKKKKKKKKKKKKK...............",
    "..........KKKDDDDDDDDDKKK.............K......................",
    ".............KKKKKKKKK......................................."
  ] };
  const ripple = { x: 0, y: 41, rows: [
    ".c......................................................c.",
    "cccc..................................................cccc",
    "Qcccnn..............................................cccccQ",
    "QQccccnnn..........................................nncccQQ",
    ".QQQccccWWWnn..................................nnnncccQQQ.",
    "...QQQcccccWWWWWWW.......................WWWnnncccccQQQ...",
    ".....QQQccccccccnnnnnnn............nnWWWWnnccccccccQQ.....",
    ".......QQQcccccccccccccnnnnnnnnnnnnccccccccccccccQQQ......",
    ".........QQQQQcccccccccccccccccccccccccccccccccQQQ........",
    ".............QQQQQQQccccccccccccccccccccccQQQQQQ..........",
    "...................QQQQQQQcccccccQQQQQQQQQQ...............",
    ".........................QQQQQQQQQ........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const k=(t+35)%72,surface=pulse(k,12,28,47,65);
    const lift=pulse(k,2,9,62,71),y=Math.round(31-8*lift-23*surface);
    const twitch=Math.sin(t*Math.PI/3)*pulse(k,17,26,40,50);
    paint(water);
    for(const part of [ears,animal]){
      each(part,(x,h,c)=>{
        const v=h+y+(part===ears?Math.round(2*twitch):0);
        if(v<=48-Math.round(.008*(x-28)**2)) dot(x,v,c);
      });
    }
    bend(ripple,j=>Math.sin(t*Math.PI/12+j*.2));
    return canvas;
  };
})();
return hippo_iso;
},
function(){
const moonboots_iso = (() => {
  // 月面歩行の脚装具　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", q: "#363047",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const boot = { x: -3, y: -1, rows: [
    "...................KKKKKKKKKKKKK.............................",
    "...............KKKKKKKKKKKKKKKKKKKK..........................",
    ".............KKKKKKWWWWCCCCCWWWWKKKKK........................",
    "............KKKAAAASCqqqqqqqqqCCCWWKKK.......................",
    "...........KKAAAAAASSBqqqqqqqqqqqCCWWKK......................",
    "..........KKSAAnnnddSSDBBBBBBBqqqqCCWWKK.....................",
    "..........KKAAnWWnddcSBBBBBBBBBBBqqCCCKK.....................",
    "..........KKAdnWWnddcbBBBBBBBBBBBBCCCCKK.....................",
    ".........KKSAdnnndddcbBDBBBBBBBBBCCCCDKK.....................",
    ".........KKSSddddddccbBDBBBBBBCCCCCBBDKK.....................",
    ".........KKSScddddccbQDDCCCCCCCCAABBBDKK.....................",
    "..........KKSbcccccbQQDCCCCCCAAAAABDDDKK.....................",
    "..........KKBSbccbbQQDDCCCCCCAAABDDDDKK......................",
    "..........KKDBBbbbQQDDDAAAAAABBBBDDBDKK......................",
    "...........KKDBBBBDDDDAAAAAAABBBSBBBDKK......................",
    "......KKKKKKKKDDDDDDDBAAAAAAWWCCSBBBDKK......................",
    "...KKKKKKKKKKKKKKCCCDBAAAAAAWWCCSBBBDKK......................",
    "..KKKKWWCCCCCCCWWKKKDBAAAAAAWWCCSBBBDKK......................",
    ".KKWWCCCCCCCCCCCCCWWKBAAAAAAWWCCSBBBDKK......................",
    "KKWWWWWWWWWWCCCCCCCWWKAAAAAAWWCCSBBBDKK......................",
    "KKCCCCCCCCCCCCCCCCCCCKAAAAAAWWCCSBBBDKK......................",
    "KKCCCCCCCCCCCCCCCCCCCKAAAAAAWWCCSBBBDKK......................",
    "KKACCCCCCCCCCCCCCCCCDKAAAAAAWWCCSBBBDKK......................",
    "KKBCCCCCCCCCCCCCCABBDKCCAASAWWCCSBBBDKK......................",
    "KKBBAACCCCCCCCAAADDDDKCCAAASCCCCSBBBDKK......................",
    ".KKBAAAAAAAAAABBBDDDKnnddcASSCCCSBBBDKK......................",
    "..KKKKAAAAAAAABBBKKKnnnnddcSSBCCSBBBDKK......................",
    "...KKKKKKKKKKKKKKdnnnnnnddcbSBSSSBBBDKCK.....................",
    "......KKKKKKKKACCnnnnnndddcbSBDSSBBBDKWK.....................",
    "............KKAACdnnnndddccbSBDSSBBBDKWCKKK..................",
    "............KKAAAddddddddccbBBDSSBBDDKWWCDDKKKKKKK...........",
    "............KKAAAdddddddccbbBBDSSDDDDKWWWCCCDDDDDDKKKK.......",
    "............KKSAAcddddcccbbQBDDBBDDKKWWWWWWWCCCCCCDDDDK......",
    ".............KKSSbccccccbbQQBDBBBKKWWWWWWWWWWWWWWWCCCCDK.....",
    ".............KKSSSbbbbbbbQQBDDKKKWAAWWWWWWWWWWWWAWWWWCCDK....",
    "..............KKBSSQbbQQQQBDDKCCCWWWAAWWWWWWWWAAWWWWWWCCDK...",
    "...............KKBBBBBBBBDDDKCCCCCWWWWAAAAAAAAWWWWWWWWWWCDK..",
    "...............KDKDBBBDDDDDKCCCCCCCWWWWWWWWWWWWWWWWWWWWWWCDK.",
    "...............KDSKKDDDDDKKCCCCCCCCCWWWWWWWWWWWWWWWWWWWWCCCSK",
    "...............KDSSSKKKKKCCCCCCCCCCCCCWWWWWWWWWWWWWWWWCCCCCSK",
    "...............KDSSSSSSSSBBCCCCCCCCCCCCWWWWWWWWWWWWWCCCCCCCSK",
    "...............KDDDSDDDDSSSBBCCCCCCCCCCCWWWWWWWWWWCCCbdbCCCSK",
    "...............KDDDDDDDDSSSSSBBBCCCbddbCCWWWWWWWCCCbddbbCCBDK",
    "................KKDDDDDSSSSSSSSSBBCbbbdddbCCCCCCCbddbbbbBBSDK",
    "..................KKDDDDDSSSSSSSSSBbbbbbbdddddddddbbbbbBSSSDK",
    "....................KKDDDDDSDDDDSSSSBbbbbbbbbbbbbbbbbBSSSSSDK",
    "......................KKDDDDDDDDSSSSSSBBbbbbbbbbbbbBSSSSSDDDK",
    "........................KKDDDDDDSSSSSSSSBBBBBBBBBBSSSSSDDDDK.",
    "..........................KKDDDDDDSSSSSSSSSSSSSSSSSSSDDDDKK..",
    "............................KKDDDDDDDDDDSSSSSSSSSSSDDDDDDK...",
    "..............................KKDDDDDDDDSSSSSSSSSDDDDKKKK....",
    "................................KKDDDDDDDDDDDDDDDDDKK........",
    "..................................KKDDDDDDDDDDDDDKK..........",
    "....................................KKKKKKKKKKKKK............"
  ] };
  const spring = { x: 0, y: 19, rows: [
    "..QQQ............",
    ".QbbbQQ..........",
    ".QcbbbbQQ........",
    "QQbccbbbbQQ......",
    ".QQbbccbbbbQQ....",
    "..QQQbbccbbQQQQ..",
    "..QQQQQbQQQbbbbQ.",
    ".QbbbQQQbnnddbbQQ",
    ".QcbbbbQQddbbbbQQ",
    "QQbccbbbbQQbbQQQQ",
    "QQQbbccbbbbQQQQQ.",
    "QQQQQbbccbbQQQQ..",
    "QQQQQQQbQQQbbbbQ.",
    ".QbbbQQQbnnddbbQQ",
    ".QcbbbbQQddbbbbQQ",
    "QQbccbbbbQQbbQQQQ",
    "QQQbbccbbbbQQQQQ.",
    "QQQQQbbccbbQQQQ..",
    "QQQQQQQbQQQbbbbQ.",
    ".QQQQQQQbnnddbbQQ",
    "..QQbbnnnddbbbbQQ",
    ".QbbnnddbbbbbQQQQ",
    "QQddbbbbbbQQQQQQ.",
    "QQbbbbQQQQQQQQQ..",
    "QQQQQQQQQQQQQ....",
    ".QQQQQQQQQ.......",
    "..QQQQ..........."
  ] };
  const heel = { x: -2, y: 37, rows: [
    "........KKKKK........",
    "....KKKKWWWWWKKKK....",
    "..KKWWCCCCCCCCCWWKK..",
    ".KWCCCCCCCCCCCCCCCWK.",
    "KWCCCCCCCCCCCCCCCCCWK",
    "KCWWCCCCCCCCCCCCCCCCK",
    "KCCCWWCCCCCCCCCCCCCCK",
    "KSCCCCWWWWWWWWWCCCCDK",
    "KSCCCCCCCCCCCCCCCBBDK",
    "KBCCCCCCCCCCCSSSSBBDK",
    "KBSSCCCCCCCCCSSSSDDDK",
    ".KSSSSSSCCCCCBBBDDDK.",
    "..KKSSSSSSSSSBBBDKK..",
    "....KKKKSSSSSKKKK....",
    "........KKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 19, 1, 1);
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
    const t = frame % 54;
    const compress=pulse(t,4,10,11,17),jump=pulse(t,12,23,26,42),letGo=pulse(t,12,17,23,34);
    const y=Math.round(-10*Math.sin(jump*Math.PI/2));
    const sy=1-.42*compress+.32*letGo,h=Math.round((sy-1)*18);
    paint(boot,0,y);
    stretch(spring,8,23,1,sy,0,y);
    paint(heel,0,y+h);
    return canvas;
  };
})();
return moonboots_iso;
},
function(){
const baklava_iso = (() => {
  // ピスタチオのバクラヴァ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const bottom = { x: -1, y: 14, rows: [
    "............................K............................",
    "..........................KKHKK..........................",
    "........................KKHHYHHKK........................",
    "......................KKHHYYYYYHHKK......................",
    "....................KKHHYYYYGYYYYHHKK....................",
    "..................KKHHYYYYGGYGGYYYYHHKK..................",
    "................KKHHYYYYGGYIIIYGGYYYYHHKK................",
    "..............KKHHYYYYGGYIIYYYIIYGGYYYYHHKK..............",
    "............KKHHYYYYGGYIIYYYYYYYIIYGGYYYYHHKK............",
    "..........KKHHYYYYGGYIIYYYYYYYYYYYGGGGGYYYYHHKK..........",
    "........KKHHYYYYGGYIIYYYYYYYYYYYYGGGGGGGGYYYYHHKK........",
    "......KKHHYYYYGGYIIYYYYYYYYYYYYYGGGGGGGOGGGYYYYHHKK......",
    "....KKHHYYYYGGYIIYYYYYYYYYYYYYYGGGGGGOOGGGGGGYYYYHHKK....",
    "..KKHHYYYYGGYIIYYYYYYYYYYYYYYYGGGGGGOGGGGGGGGGGYYYYHHKK..",
    ".KHHYYYYGGYIIYYYYYYYYYYYYYYYYGGGGGOOGGGGGGGGGGGGGYYYYHHK.",
    "KHGYYYGGYIIYYYYYYYYYYYYYYYYYGGGGGOGGGGGGGGGGGGGGGGGYYYGHK",
    "KHJGGYYGGGYYYYYYYYYYYYYYYYYGGGGOOGGGGGGGGGGGGGGGGGYYGGOHK",
    "KHJJJGGYYGGGYYYYYYYYYYYYYYGGGOOGGGGGGGGGGGGGGGGGYYGGOOOHK",
    "KHJJJIJGGYYGGGYYYYYYYYYYYGGGOGGGGGGGGGGGGGGGGGYYGGOIOOOHK",
    "KHJJTJIIJGGYYGGGYYYYYYYYGGOOGGGGGGGGGGGGGGGGYYGGOIIOTOOHK",
    "KHHJJTTJIIJGGYYGGGYYYYYGGOGGGGGGGGGGGGGGGGYYGGOIIOTTOOHHK",
    "KHHHHJJTTJIIJGGYYGGGYYGOOGGGGGGGGGGGGGGGYYGGOIIOTTOOHHHHK",
    "KHNHHHHJJTTJIIJGGYYGGGOGGGGGGGGGGGGGGGYYGGOIIOTTOOHHHHUHK",
    "KHNVNNHHHJJTTJIIJGGYYGGGGGGGGGGGGGGGYYGGOIIOTTOOHHHHNNUHK",
    "KHVVNNVLLHHJJTTJIIJGGYYGGGGGGGGGGGYYGGOIIOTTOOHHHLLLNNUHK",
    "KHVVVNVLLHHHHJJTTJIIJGGYYGGGGGGGYYGGOIIOTTOOHHHHNLLLLNVHK",
    "KHJVVVVVNVNNHHHJJTTJIIJGGYYGGGYYGGOIIOTTOOHHHHNNNNNVVVOHK",
    "KHJJIVVVVVNNVLLHHJJTTJIIJGGYYYGGOIIOTTOOHHHLLUNNNVVVIOOHK",
    "KHJJJIIVVVVNVLLHHHHJJTTJIIJGGGOIIOTTOOHHHHULLUUNVVIIOOOHK",
    "KHHJJTJIIVVVVVNVNNHHHJJTTJIIYIIOTTOOHHHHNNULNVVVIIOOTOHHK",
    "KHHHHJTTJIIVVVVVNNVLLHHJJTTJIOTTOOHHHLLUNNUVVVIIOOTTHHHHK",
    ".KHHHHHJTTJIIVVVVNVLLHHHHJJTTTOOHHHHNLLUUNVVIIOOTTHHHHHK.",
    "..KHHHHHHJTTJIIVVVVVNVNNHHHJYOHHHHNNNLNVVVIIOOTTHHHHHHK..",
    "...KKHHHHHHJTTJIIVVVVVNNVLLHHHHLLNNNNVVVIIOOTTHHHHHHKK...",
    ".....KKHHHHHHJTTJIIVVVVNVLLHHHLLLNNNVVIIOOTTHHHHHHKK.....",
    ".......KKHHHHHHJTTJIIVVVVVNVNNLUNVVVIIOOTTHHHHHHKK.......",
    ".........KKHHHHHHJTTJIIVVVVVNNLVVVIIOOTTHHHHHHKK.........",
    "...........KKHHHHHHJTTJIIVVVVNVVIIOOTTHHHHHHKK...........",
    ".............KKHHHHHHJTTJIIVVVIIOOTTHHHHHHKK.............",
    "...............KKHHHHHHJTTJIIIOOTTHHHHHHKK...............",
    ".................KKHHHHHHJTTTOTTHHHHHHKK.................",
    "...................KKHHHHHHJTTHHHHHHKK...................",
    ".....................KKHHHHHHHHHHHKK.....................",
    ".......................KKHHHHHHHKK.......................",
    ".........................KKHHHKK.........................",
    "...........................KKK..........................."
  ] };
  const top = { x: 1, y: -1, rows: [
    "..........................K..........................",
    "........................KKHKK........................",
    "......................KKHHYHHKK......................",
    "....................KKHHYYYYYHHKK....................",
    "..................KKHHYYYYGYYYYHHKK..................",
    "................KKHHYYYYGGYGGYYYYHHKK................",
    "..............KKHHYYYYGGYIIIYGGYYYYHHKK..............",
    "............KKHHYYYYGGYIIYYYIIYGGYYYYHHKK............",
    "..........KKHHYYYYGGYIIYYYYYYYIIYGGYYYYHHKK..........",
    "........KKHHYYYYGGYIIYYYYYYYUUUYGGGGGYYYYHHKK........",
    "......KKHHYYYYGGYIIYYYYYYYYULLUNGGGGGGGYYYYHHKK......",
    "....KKHHYYYYGGYIIYYYYYUUUYYULLUNGGGGGOGGGYYYYHHKK....",
    "..KKHHYYYYGGYIIYYYYYYULLUNYUUUUUUGGOOGGGGGGYYYYHHKK..",
    ".KHHYYYYGGYIIYYYYYUUUULLUNYYVULLUNUUUGGGGGGGGYYYYHHK.",
    "KHGYYYGGYIIYYYYYYULLUUUUNUUUGULLUULLUNGGGGGGGGGYYYGHK",
    "KHJGGYYGGYYYYYYYYULLUNVVULLUNUUUNULLUNGGGGGGGGYYGGOHK",
    "KHJJJGGYYGGYYYYYYUUUNVYUUULUNUUUVUUUNVGGGGGGYYGGOOOHK",
    "KHJJJIJGGYYGGYYYYYVVVYULLUNNULLUNGVVVGGGGGYYGGOIOOOHK",
    "KHJJTJIIJGGYYGGYYYYYYYULLUNVULLUNGGGGGGGYYGGOIIOTOOHK",
    "KHHJJTTJIIJGGYYGGYYYYOUUUNVGUUUNVGGGGGYYGGOIIOTTOOHHK",
    "KHHHHJJTTJIIJGGYYGGYOGGVVVGGGVVVGGGGYYGGOIIOTTOOHHHHK",
    "KHNHHHHJJTTJIIJGGYYGGGGGGGGGGGGGGGYYGGOIIOTTOOHHHHLHK",
    "KHNVNNHHHJJTTJIIJGGYYGGGGGGGGGGGYYGGOIIOTTOOHHHHNLLHK",
    "KHVVNNVUUHHJJTTJIIJGGYYGGGGGGGYYGGOIIOTTOOHHHHLLNLLHK",
    "KHVVVNVUUHHHHJJTTJIIJGGYYGGGYYGGOIIOTTOOHHHUUNLLNVVHK",
    "KHJVVVVVNVNNHHHJJTTJIIJGGYYYGGOIIOTTOOHHHHLUUNNNVVOHK",
    "KHJJIVVVVVNNVUUHHJJTTJIIJGGGOIIOTTOOHHHHLLLUNVVVIOOHK",
    "KHJJJIIVVVVNVUUHHHHJJTTJIIYIIOTTOOHHHUUULLLVVVIIOOOHK",
    "KHHJJTJIIVVVVVNVNNHHHJJTTJIOTTOOHHHHLUUUUNVVIIOOTOHHK",
    "KHHHHJTTJIIVVVVVNNVUUHHJJTTTOOHHHHLLLUNVVVIIOOTTHHHHK",
    ".KHHHHHJTTJIIVVVVNVUUHHHHJYOHHHUUNLLLVVVIIOOTTHHHHHK.",
    "..KHHHHHHJTTJIIVVVVVNVNNHHHHHHUUUNNNVVIIOOTTHHHHHHK..",
    "...KKHHHHHHJTTJIIVVVVVNNVUUHLLUNNVVVIIOOTTHHHHHHKK...",
    ".....KKHHHHHHJTTJIIVVVVNVUULLLUVVVIIOOTTHHHHHHKK.....",
    ".......KKHHHHHHJTTJIIVVVVVNLLNVVIIOOTTHHHHHHKK.......",
    ".........KKHHHHHHJTTJIIVVVVVVVIIOOTTHHHHHHKK.........",
    "...........KKHHHHHHJTTJIIVVVIIOOTTHHHHHHKK...........",
    ".............KKHHHHHHJTTJIIIOOTTHHHHHHKK.............",
    "...............KKHHHHHHJTTTOTTHHHHHHKK...............",
    ".................KKHHHHHHJTTHHHHHHKK.................",
    "...................KKHHHHHHHHHHHKK...................",
    ".....................KKHHHHHHHKK.....................",
    ".......................KKHHHKK.......................",
    ".........................KKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 54;
    const shift=pulse(t,7,23,34,48);
    paint(bottom);
    paint(top,Math.round(8*shift)-2,-Math.round(3*shift));
    for(const [start,u,v] of [[18,46,18],[22,41,22],[28,50,17]]){
      const age=t-start;
      if(age<0||age>13) continue;
      const x=u+Math.round(6*Math.sin(age*.2)),y=v+Math.round(.16*age*age);
      disc("V",x,y,2);
      disc("L",x,y-1,1);
    }
    return canvas;
  };
})();
return baklava_iso;
},
function(){
const barn_iso = (() => {
  // 牧場の赤い納屋　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const building = { x: -2, y: -3, rows: [
    "........................KKKKKKKK...............................",
    ".......................KKKKKKKKKKKKKKKKK.......................",
    "......................KKaaaaaaaaKKKKKKKKKK.....................",
    ".....................KKaSaaaaaaaaaaaaaaaKKKK...................",
    "....................KKBSaSSaaaaaaaaaaaaaaaKKKK.................",
    "...................KKBSBBaaSSaaaaaaaaaaaaaaaKKKK...............",
    "..................KKBSBBBBBaaSSaaaaaaaaaaaaaaaKKKK.............",
    ".................KKBSBBBBBBBBaaaSaaaaaaaaaaaaaaaKKKK...........",
    "...............KKKBSBBBBBBBBBBaaaSSaaaaaaaaaaaaaaaKKKK.........",
    "..............KKKBSBBBBBBBBBBaBBBaaSSaSSSSSSSSaaaaaaKKK........",
    ".............KKBSSBBBBBBBBBBaBBBBBBaaSSaaaaaaaSSSSSSSSKK.......",
    "............KKBSBBBBBBBBBBBaBBBBBBBBBSBaaaaaaaaaaaaaaaSKK......",
    "...........KKBSBBBBBBBBBBBaBBBBBBBBBSBaaaaaaaaaaaaaaaaSKK......",
    "..........KKBSBBBBBBBBBBBaBBBBBBBBBSBaaaaaaaaaaaaaaaaaaSKK.....",
    ".........KKBSBBBBBBBBBBBaBBBBBBBBBSBaaKKKKKKaaaaaaaaaaaaSKK....",
    "........KKBSBBBBBBBBBBBaBBBBBBBBBSBaaKEEEEEWKaaaaaaaaaaaaSKK...",
    ".......KKBSBBBBBBBBBBBaBBBBBBBBBSBaaKEEEEWWDWKaaaaaaaaaaaSKK...",
    "......KKBSBBBBBBBBBBBaBBBBBBBBSSBaaKEEEWWDDDWEKKaaaaaaaaaaSKK..",
    "......KKBBSSBBBBBBBBaBBBBBBBBSBBaaKEEWWDDDDDWEEEKKaaaaaaaaaSKK.",
    ".....KKaBBBBSSBBBBBaBBBBBBBBSBBaaKEWWDCDDDDSWEEEEEKKaaaaaaaSKK.",
    ".....KKaBaBBBBSSBBaBBBBBBBBSBBaaaKWDDDCDDSSDWEEEEEEEKKaaaaaaSKK",
    ".....KKaBaaaBBBBSaBBBBBBBBSBBaaaKDDDDDCSSDDDWEEEEEEMRWKKaaaaaKK",
    "....KKaBaaaaaaBBBBSSBBBBBSBBaaaKWDDDDSSDDDDDWEEEEREWWWWMKKaaKK.",
    "....KKaBaaaaaaaaBBBBSSBBSBBaaaKEWDDSSDCDDDDWWEEMRWWWWREMRCKKK..",
    "...KKaBaaaaaaaaaaaBBBBSSBBaaaKEEWSSDDDCDDWWEEREWWWWMRREMRCCK...",
    "...KKaBaaaaaaaaaaaaaBBBBBaaaKEEEWDDDDDCWWEEMRWWWWHEMRREMRCCK...",
    "...KKBaaaaaaaaaaaaaaaBBBBaaKEEEEWDDDDWWEEREWWWWHHHEMRREMRCCK...",
    "..KKaBaaaaaaaaaaaaaaaBBBaaKEEEEEWDDWWEEMRWWWWHHKjHEMRREMRCCK...",
    "..KKBaaaaaaaaaaaaaaaaBBBaaKEEEEEWWWEEREWWWWHHKKKjHEMRREMRCCK...",
    "..KKBaaaaaaaaaaaaaaaBBBaaKEEEEEEWEEMRWWWWHHKKKKKjHEMRREMRCCK...",
    ".KKBaaaaaaaaaaaaaaaaBBBaaKEEEEEEEREWWWWHHKKKKKKKjHEMRREMRCCK...",
    ".KKBaaaaaaaaaaaaaaaBBBBaKEEEEEEMRWWWWHHKKKKKKKKKjHEMRREMRCCK...",
    "KKaaaaaaaaaaaaaaaaaBBBaaKEEEEREWWWWHHKKKKKKKKKKKjHEMRREMRCCK...",
    "KKaaaaaaaaaaaaaaaaaBBBaaKEEMRWWWWHHKKKKKKKKKKKKKjHEMRREMRCCK...",
    ".KKaaaaaaaaaaaaaaaBBBaaKEREWWWWHHKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KKaaaaaaaaaaaaaaBBBaaKRWWWWHHKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMKKaaaaaaaaaaaaBBBaKWWWWHHKKKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMESKKaaaaaaaaaBBBaaKWWRHjKKKKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMESEMKKaaaaaaaBBBaaKMRRHjKKKKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMESEMREKKaaaaBBBaaKEMRRHjKKKKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMESEMREEMKKaaBBBaaKEMRRHjKKKKKKKKKKKKKKKKKKKKjHEMRREMRCCK...",
    "..KMESEMREEMREKKaaaaKREMRRHjKKKKKKKKKKKKKKKKKKKKjHEMRRECCCCK...",
    "..KMESEMREEMREEMKKaaKREMRRHjKKKKKKKKKKKKKKKKKKKKjHEMRCCCCEEK...",
    "..KMESEMREEMREEMREKKRREMRRHjKKKKKKKKKKKKKKKKKKKKjHECCCCEEKK....",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKKKKKKKKKKKjjHCCCEEKK......",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKKKKKKKKKjjjjHCEEKK........",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKKKKKKKjjjjjjHEKK..........",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKKKKKjjjjjjjjKK............",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKKKjjjjjjjjKK..............",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKKKjjjjjjjjKK................",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKKKjjjjjjjjKK..................",
    "..KMESEMREEMREEMREWWRREMRRHjKKKKKjjjjjjjjKK....................",
    "..KMESEMEEEMREEMREWWRREMRRHjKKKjjjjjjjjKK......................",
    "..KMCCEEEEEMREEMREWWRREMRRHjKjjjjjjjjKK........................",
    "..KMMMCCEEEMEEEMREWWRREMRRHjjjjjjjjKK..........................",
    "...KKMMMCCEEEEEMREWWRREMRRHjjjjjjKK............................",
    ".....KKMMMCCEEEMEEWWRREMRCHjjjjKK..............................",
    ".......KKMMMCCEEEEWWRRECCCHjjKK................................",
    ".........KKMMMCCEEWWRCCCCEHKK..................................",
    "...........KKMMMCCWWCCCEEKK....................................",
    ".............KKMMMWCCEEKK......................................",
    "...............KKMCEEKK........................................",
    ".................KEKK..........................................",
    "..................K............................................"
  ] };
  const left = { x: 25, y: 27, rows: [
    "..........M.",
    "........MMWM",
    "......MMWWWM",
    "....MMWWWCCM",
    "..MMWWWWCCCM",
    ".MWWWWEECCWM",
    "MWWWRREECCWM",
    "MWWWRRECCCWM",
    "MWWWWRECCEWM",
    "MWWWWRCCCEWM",
    "MWWWWWCCEEWM",
    "MWEWWWCCEEHM",
    "MWEWWCCCEHHM",
    "MWERWCCCEHHM",
    "MWERRCCWEHWM",
    "MWERCCCWWEWM",
    "MWERCCWWWEWM",
    "MWERCCWWWWWM",
    "MWECCCEWWWWM",
    "MWECCREWWWWM",
    "MWCCCREEWWWM",
    "MWCCRREEWWSM",
    "MWCCRRWWSSSM",
    "MCCCWWSSSSM.",
    "MCCWSSSSMM..",
    "MWSSSSMM....",
    "MSSSMM......",
    "MSMM........",
    ".M.........."
  ] };
  const right = { x: 35, y: 22, rows: [
    "..........M.",
    "........MMWM",
    "......MMWWWM",
    "....MMWWWCCM",
    "..MMWWWWCCCM",
    ".MWWWWEECCWM",
    "MWWWRREECCWM",
    "MWWWRRECCCWM",
    "MWWWWRECCEWM",
    "MWWWWRCCCEWM",
    "MWWWWWCCEEWM",
    "MWEWWWCCEEWM",
    "MWEWWCCCEEWM",
    "MWERWCCCEEWM",
    "MWERRCCWEEWM",
    "MWHRCCCWWEWM",
    "MHHRCCWWWEWM",
    "MHHRCCWWWWWM",
    "MHECCCEWWWWM",
    "MWECCREWWWWM",
    "MWCCCREEWWWM",
    "MWCCRREEWWSM",
    "MWCCRRWWSSSM",
    "MCCCWWSSSSM.",
    "MCCWSSSSMM..",
    "MWSSSSMM....",
    "MSSSMM......",
    "MSMM........",
    ".M.........."
  ] };
  const hay = { x: 25, y: 32, rows: [
    "........HHHHHHH........",
    "......HHYYYJGGGHH......",
    "....HHYYYYYYJJGGGHH....",
    "...HYYYYYYYYYYJGGGOH...",
    "..HYYYYTTTTTYYYJJGGOH..",
    ".HGYYTTYYYYYTTYGGJGOHH.",
    ".HYYTYYIOOOOYYTGGJGOOH.",
    "HGYTYIIYYYYYOYYTGGJOOHH",
    "HGYTIYYYYYYYYOYTGGJOOHH",
    "HGTYIYYOOOOYYYOYTGJOOHH",
    "HGTIYYOYYYYOYYOYTOJOOHH",
    "HGTIYYOYYYYOYYOYTOOJHHH",
    "HGTYYOYYYOOYYOYYTOOJHHH",
    "HOTYYYOYYYYYYOYYTOJHHHH",
    ".HOTYYYOYYYYOOYTOJHHHH.",
    ".HOTYYYOYYOOYYYTOJHHHH.",
    "..HOTYYYOOYYYYTHJHHHH..",
    "...HHTTYYYYYTTHJHHHH...",
    "....HHHTTTTTHHHHHHH....",
    "......HHHHHHHHHHH......",
    "........HHHHHHH........"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const doors=pulse(t,5,17,46,59),roll=pulse(t,16,34,40,51);
    const x=Math.round(10*doors),y=Math.round(x/2);
    paint(building);
    paint(left,-x,y);
    paint(right,x,-y);
    if(roll>0) turn(hay,36,42,4.5*roll*180/Math.PI,Math.round(6*roll),Math.round(6*roll-3*Math.sin(Math.PI*roll)),true);
    return canvas;
  };
})();
return barn_iso;
},
function(){
const geyser_iso = (() => {
  // 温泉の間欠泉　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const spring = { x: -2, y: 25, rows: [
    ".........................KKKKK...............................",
    ".......................KKWWWWWKK....KKKKK....................",
    "................KKKKK.KWCWWWWWCWK..KWWWWWK...................",
    "..............KKWWWWWKWWWCCCCCCCWKKWWWWWWWK..................",
    ".............KWCWWWWWWWWWWWWWWWWWWWWWWWCCCCKKKKKK............",
    "............KWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKK..........",
    "..........KKKCCWWWWWWQQQQQQQQQQQQQQQQQQQWWWWWWWWWCWK.........",
    ".........KWWCWWWWWQQQQQQQQQcccccccQQQQQQQQQWWWWWCCCWK........",
    "........KWWWWWWQQQQQcccccccccccccccccccccQQQQQWWWWCCK........",
    ".......KWWWWWWQQQcccccccccccccccccccccccccccQQQWWWWCCK.......",
    "......KWCWWWQQQcccccccccdddddddddddddcccccccccQQQWWWBWK......",
    "......KCWWWQQccccccddddddddnnnnnnnnnnnddddccccccQQWWWCWK.....",
    ".....KCWWWWQccccdddnnnnnnnndddddddddddnnnnnddccccQWWWWCK.....",
    "....KWAWWWQcccdddnnddddddddddddddddddddddddddddcccQWWWWWK....",
    "...KWWAWWWQccddnndddddddddddddddddddddddddddddddccQWWWCWWK...",
    "..KWWWSWWWQcdnnddddddddddddddddddddddddddddddddddcQWWWCWWWK..",
    ".KWWWCWWWWWcdddddddddddddddddddddddddddddddddddddcWWWWBCWWWK.",
    ".KWWCCCCWWWcdddddddWWdddddddddddddddddddWWdddddddcWWWSBCCWWK.",
    "KWWCCCCCCWWWcddddddddWWWddddddddddddddWWddddddddcWWWABBCCWWWK",
    "KCCCACACCCWWWcddddddddddWWWWWWWWWWWWWWdddddddddcWWWCCBCCBCWWK",
    "KACCSCACCCCWWWWcdddddddddddddddddddddddddddddcWWWWCCBWCSBCCWK",
    "KACCSASCCCCCCWWWWccdddddddddddddddddddddddccWWWWCCCCBWABBCCCK",
    "KSACCASACCCCCCAWWWWWccccdddddddddddddccccWWWWWCCCCCSBCCBCCCCK",
    "KSACCCAAAACCCCASBBWWWWWWWWWcccccccWWWWWWWWWCCCCCCASSBCBCCCCBK",
    "KSSACCACAAAAAASSBCCCCCWWWWWWWWWWWWWWWWWCCCCCBCCCAASBCCBWWCSBK",
    "KBSAAAACCCAAAASCCCCCCASBCCCCCCCCBCCCCCCCCCCSBCCCASBBCSBCWSBBK",
    "KBSCAASCCCCCCSAACCCCASBBCCCCCCCSBACCCCCCCAABBAAASSBASSBCCCBDK",
    ".KSACCSACCCCCCAAAAAASSBCCCCCCCASBAAACCCCASBBAAAASCAASBCCCBDK.",
    ".KBAAACAAACCCCCCAAAASCSACCCCCAABBCAAAAAASSBCCCSBCCSSBBCCCBDK.",
    "..KBAAAAAAAAAAAASSBCCCCAACCCCASBCCCSAAAASCCCASBBAASSBCCSBBK..",
    "...KBBAAAAAAAAAASACCCCCSAAAAASSCCAASBCCCCCCASBBAAACCCAASBBK..",
    "....KBACCCCCCCCAAAAAAAASSAAAASCCAAABBAAAAAASSBCCCCCCAAABBK...",
    ".....KSCCCCCCCCCCCAAAAACCAAACCCCASBBCAAAAAASCCCCCCBCASBBBK...",
    ".....KSACCCCCCCCCAAASBBCCCAAAAAASSBCCCCCBCCCCCCCCSBASSBKK....",
    "......KAAAACCCCCCASSBBCCCCCCAAAASCCCCCCSBCCCCCAASBBASKK......",
    ".......KAAAAAAAAASSSBCCCCCAABBCCCCCCCASSBCCCCASSBBKKK........",
    "........KKKAAAAAASACCCCCCASBBBCCCCCCAASBBAAAASSSBK...........",
    "...........KKKKKKAAAAAAAASSBAACCCCCCASBBAAAAASKKK............",
    ".................KKAAAAAASKKAAAAAAAASSBKKKKKKK...............",
    "...................KKKKKKK..KKAAAAAASKK......................",
    "..............................KKKKKKK........................"
  ] };
  const column = { x: 10, y: 1, rows: [
    "............QQQQQ....................",
    "..........QQWWWWWQQ..................",
    ".........QWWWWWWWWnQQQQQ.............",
    "........QWWWWWWWWWnnWWWWQQ...........",
    ".......QWWWWWWWWWWWndWWWWnQQ.........",
    ".......QWWWWWWWWWWWndWWWWWnnQ........",
    "......QWWWWWWWWWWWWnncWWWWnndQ.......",
    "......QWWWWWWWWWWWnnddWWWWnndQ.......",
    "......QWWWWWWWWWWWnnddWWWWnndcQ......",
    ".....QQWWWWWWWWWWWWWdcWWWWWndcWQQ....",
    "...QQWWWWWWWWWWWWWWWWWWWWWWWncWWnQ...",
    "..QWWWWWWWWWWWWWWWWWWWWWWWWWWnWWndQ..",
    ".QWWWWWWWWWWWWWWWWWWWWWWWWWWWndWWnQ..",
    ".QWWWWWWWWWWWWWWWWWWWWWWWWWWWndcWndQ.",
    "QWWWWWWWWWWWWWWWWWWWWWWWWWWWnnddnndQ.",
    "QWWWWWWWWWWWWWWWWWWWWWWWWWWnnndcnndQ.",
    "QWWWWnWWWWWWWnnWWWWWWWWWWWnnnddcnddQ.",
    "QWWWWWnnnnnnnnndWWWWWWWWnnnnddccndcQ.",
    "QnWWWWdnnnnnndddWWWWnnnnnndddccnddcQ.",
    ".QnnnnnddddddddccWWWnnnnddddccnddccQ.",
    ".QdnnnddcddddccccWWWdddddccccnddccQ..",
    "..QddddccccccccnnWWWnncccccddddcccQ..",
    "...QQcccQQQQcddnnWWWnndccQcdddcccQ...",
    ".....QQQ...QcddnnWWWnndccQQQcccQQ....",
    "..........QcdddnnWWWnndccQ..QQQ......",
    "..........QcdddnnWWWnndccQ...........",
    "..........QcddnWnWWWnndccQ...........",
    "..........QcddnWnWWWnndccQ...........",
    "..........QcddnWnWWWnndccQ...........",
    "..........QcddWnWWWWnndcccQ..........",
    "..........QdddWnWWWWnnddccQ..........",
    ".........QcdddWnWWWnnnndcccQ.........",
    ".........QcddnWnWWWnnnnddccQ.........",
    "........QccddWnWWWWnnnnndcccQ........",
    ".......QccdddWnWWWWnnnnnddccQ........",
    ".......QcdddWnnWWWnnnnnnndcccQ.......",
    ".....QQcddddWnWWWWnnnnnnnddccQQ......",
    "....QccddddWWWWWWWnnnnnnnndccccQQ....",
    "..QQccdddWWWWWWWWWnnnnnnnnnndccccQQ..",
    ".QcccddddWWWWWWWWWnnnnnnnnnnnddccccQ.",
    "QccccccddWWWWWWWWWWWWWWWWWWnnndddcccQ",
    ".QQcccccccddWWWddWWWWWWWWWWWccccccQQ.",
    "...QQQQccccccdddddWWWWWWWWWccccQQQ...",
    ".......QQQQccccccccccccccccQQQQ......",
    "...........QQQQQQQQQQQQQQQQ.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 7, 1, 1);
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
    const k=(t+28)%72,up=pulse(k,10,24,33,51);
    paint(spring);
    if(up>0) stretch(column,28,41,.75+.25*up,up,Math.round(Math.sin(k*1.3)));
    for(const [origin,side] of [[19,-1],[22,1],[26,-1],[29,1]]){
      const age=k-origin;
      if(age>=0&&age<22){
        const x=28+side*Math.round(10+age*.52),y=14-Math.round(.18*age*(15-age));
        disc("Q",x,y,3);
        disc("d",x,y,2);
        disc("W",x,y-1,1);
      }
    }
    return canvas;
  };
})();
return geyser_iso;
},
function(){
const photolab_iso = (() => {
  // 写真の現像　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", Y: "#fff28a", O: "#ca7026", H: "#733828",
    c: "#258ee8", Z: "#10959a", X: "#3bd7bf", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff", Q: "#0b5263"
  };
  const tray = { x: 0, y: 25, rows: [
    ".....................................K.......................",
    "...................................KKRKK.....................",
    ".................................KKRRRRRKK...................",
    "...............................KKRRRRRRRRRKK.................",
    ".............................KKRRRRRMMMRRRRRKK...............",
    "...........................KKRRRRRMMMMMMMRRRRRKK.............",
    ".........................KKRRRRRMMMMMQQMMMMRRRRRKK...........",
    ".......................KKRRRRRMMMMMQQQQQQMMMMRRRRRKK.........",
    ".....................KKRRRRRMMMMMQQQQQXXQQQMMMMRRRRRKK.......",
    "...................KKRRRRRMMMMMQQQQQXXXXXXQQQMMMMRRRRRKK.....",
    ".................KKRRRRRMMMMMQQQQQXXXXXXXXXXQQQMMMMRRRRRKK...",
    "...............KKRRRRRMMMMMQQQQQXXXXXXXXXXXXXXQQQMMMMRRRRRKK.",
    ".............KKRRRRRMMMMMQQQQQXXXXXXXXXXXXXXXXXXQQQMMMMRRRRPK",
    "...........KKRRRRRMMMMMQQQQQXXXXXXXXXXXXXXXXXXXXXXQQQRRRRPPRK",
    ".........KKRRRRRMMMMMQnQQQXXXXXXXXXXXXXXXXXXXXXXXXXRRRRPPRRRK",
    ".......KKRRRRRMMMMMQnnQQXXXXXXXXXXXXXXXXXXXXXXXXXRRRRPPRRRRRK",
    ".....KKRRRRRMMMMMQnnQQXXXXXXXXXXXXXXXXXXXXXXXXXRRRRPPRRRRRRRK",
    "...KKRRRRRMMMMMQnnQQXXXXXXXXXXXXXXXXXXXXXXXXXRRRRPPRRRRRRRRMK",
    ".KKRRRRRMMMMMQnnQQXXXXXXXXXXXXXXXXXXXXXXXXXRRRRPPRRRRRRRRMMMK",
    "KPRRRRMMMMMQnnQQXXXXXXXXXXXXXXXXXXXXXXXXQRRRRPPRRRRRRRRMMMMK.",
    "KEPPRRRRMQQnQQXXXXXXXXXXXXXXXXXXXXXXXXQRRRRPPRRRRRRRRMMMMKK..",
    "KEEEPPRRRRQQXXXXXXXXXXXXXXXXXXXXXXXXQRRRRPPRRRRRRRRMMMMKK....",
    "KEEEEEPPRRRRQQXXXXXXXXXXXXXXXXXXXXQRRRRPPRRRRRRRRMMMMKK......",
    "KEEEEEEEPPRRRRQQXXXXXXXXXXXXXXXQQRRRRPPRRRRRRRRMMMMKK........",
    "KMEEEEEEEEPPRRRRQQXXXXXXXXXXXQQRRRRPPRRRRRRRRMMMMKK..........",
    "KMMMEEEEEEEEPPRRRRQQXXXXXXXQQRRRRPPRRRRRRRRMMMMKK............",
    ".KMMMMEEEEEEEEPPRRRRQQXXXQQRRRRPPRRRRRRRRMMMMKK..............",
    "..KKMMMMEEEEEEEEPPRRRRQQQRRRRPPRRRRRRRRMMMMKK................",
    "....KKMMMMEEEEEEEEPPRRRRRRRPPRRRRRRRRMMMMKK..................",
    "......KKMMMMEEEEEEEEPPRRRPPRRRRRRRRMMMMKK....................",
    "........KKMMMMEEEEEEEEPPPRRRRRRRRMMMMKK......................",
    "..........KKMMMMEEEEEEERRRRRRRRMMMMKK........................",
    "............KKMMMMEEEEERRRRRRMMMMKK..........................",
    "..............KKMMMMEEERRRRMMMMKK............................",
    "................KKMMMMERRMMMMKK..............................",
    "..................KKMMMMMMMKK................................",
    "....................KKMMMKK..................................",
    "......................KKK...................................."
  ] };
  const paper = { x: 7, y: -1, rows: [
    ".....................................KK.",
    ".................................KKKKAAK",
    "..............................KKKAAAAWAK",
    "...........................KKKAAAWWWWWAK",
    "........................KKKAAAWWWWWWWWAK",
    ".....................KKKAAAWWWWWWWWWWWAK",
    ".................KKKKAAAWWWWWWWWWWWWWWAK",
    "..............KKKAAAAWWWWWWWWWWWWWWWWWAK",
    "...........KKKAAAWWWWWWWWWWWWWWWWWWWWWAK",
    "........KKKAAAWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "....KKKKAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "..KKAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCBK.",
    "KBAWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCBBBKK..",
    "KBAWWWWWWWWWWWWWWWWWWWWWCCCCCCBBKKKK....",
    "KBAWWWWWWWWWWWWWWWWWWCCCCCCBBKKK........",
    "KBAWWWWWWWWWWWWWWCCCCCCCBBKKK...........",
    "KBAWWWWWWWWWWWCCCCCCCBBKKK..............",
    "KBAWWWWWWWWCCCCCCBBBKKK.................",
    "KBAWWWWWCCCCCCBBKKKK....................",
    "KBAWCCCCCCCBBKKK........................",
    "KBACCCCCBBKKK...........................",
    "KBACBBBKKK..............................",
    "KBBKKKK.................................",
    ".KK....................................."
  ] };
  const boat = { x: 13, y: 5, rows: [
    "...........................dd",
    "........................ddddd",
    ".....................dddddddd",
    "..................ddddddddddd",
    "...............dddddddddEdddd",
    "...........dddddddEEEEEEddddd",
    "........ddddddddddEEEEEdddddd",
    ".....ddddddddddddKEEEdddddddd",
    "..ddddddddddddddWKEEddddddddd",
    "dddddYYYYYdddddWWKFdddddddddd",
    "dddddYYYYYdddddWWKFFdddddddAA",
    "dddYYYYYYYYdddWWWKFFFdddAAAAA",
    "dddYYYYYYYYdddWWWKFFFFAAAAAAA",
    "ddYYYYYYYYYddWWWWKFFFFFAAAAAA",
    "ddYYYYYYYYddWWWWWKFFFFFFAAAAA",
    "ddYYYYYYYYdWWWWWWKFFFFFFFAAcc",
    "dddYYYYYAAAWWWWWWKFFFFFFFFccc",
    "dddYYYYYAAWWWWWWWKFFFFFFccccc",
    "ddAAAAAAAWWWWWWWWKFFFcccHHHcc",
    "AAAAAAAAAWWWWWWWWKcccHHHHHccc",
    "AAAAAAAAWWWWWWWccKHHHOOOHcccc",
    "AAAAAAAAWWWccccHHKOOOOOOHcccc",
    "AAAAAccWcccHHHHOOKOOOHHHccccc",
    "AAccccccHHHOOOOOOOHHHHHHcccZZ",
    "cccccccHHHOOOOOHHHHHHHHcdddZZ",
    "cccccnnccHOHHHHHHHHHHdddZZZZZ",
    "ccnnnccccHHHHHHHHHZddZZZZZZZZ",
    "cnccccccCCHHHHHZZZZZZZZZZZZ..",
    "ccccccCCnnnZZZZZZZZZZZZZ.....",
    "cccccnnnZZZZZZZZZZZZZ........",
    "cccccZZZZZZZZZZZZZ...........",
    "ccZZZZZZnZZZZZZ..............",
    "ZZZZZnnnZZZ..................",
    "ZZnnnZZZ.....................",
    "ZZZZZ........................",
    "ZZ..........................."
  ] };
  const rim = { x: 0, y: 36, rows: [
    ".........................................................KKK.",
    ".......................................................KKPPEK",
    ".....................................................KKPPEEEK",
    "...................................................KKPPEEEEEK",
    ".................................................KKPPEEEEEEEK",
    "...............................................KKPPEEEEEEEEEK",
    ".............................................KKPPEEEEEEEEEEEK",
    ".KKK.......................................KKPPEEEEEEEEEEEEEK",
    "KRPPKK...................................KKPPEEEEEEEEEEEEEMMK",
    "KRRRPPKK...............................KKPPEEEEEEEEEEEEEMMMK.",
    "KRRRRRWWKK...........................KKPPEEEEEEEEEEEEEMMMKK..",
    "KRRRRRRRWWKK.......................KKPPEEEEEEEEEEEEEMMMKK....",
    "KRRRRRRRRRWWKK...................KKPPEEEEEEEEEEEEEMMMKK......",
    "KERRRRRRRRRRWWKK...............KKPPEEEEEEEEEEEEEMMMKK........",
    "KMEERRRRRRRRRRWWKK...........KKPPEEEEEEEEEEEEEMMMKK..........",
    "KMMMEERRRRRRRRRRWWKK.......KKPPEEEEEEEEEEEEEMMMKK............",
    ".KMMMMEERRRRRRRRRRPPKK...KKPPEEEEEEEEEEEEEMMMKK..............",
    "..KKMMMMEERRRRRRRRRRPPKKKPPEEEEEEEEEEEEMMMMKK................",
    "....KKMMMMEERRRRRRRRRRPPPEEEEEEEEEEEEMMMMKK..................",
    "......KKMMMMEERRRRRRRRRREEEEEEEEEEEMMMMKK....................",
    "........KKMMMMEERRRRRRRREEEEEEEEEMMMMKK......................",
    "..........KKMMMMEERRRRRREEEEEEEMMMMKK........................",
    "............KKMMMMEERRRREEEEEMMMMKK..........................",
    "..............KKMMMMEERREEEMMMMKK............................",
    "................KKMMMMEEEMMMMKK..............................",
    "..................KKMMMMMMMKK................................",
    "....................KKMMMKK..................................",
    "......................KKK...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 72;
    const k=(t+44)%72,rise=pulse(k,6,25,56,68);
    const y=Math.round((1-rise)*28);
    paint(tray);
    for(const layer of [paper,boat]){
      each(layer,(x,h,c,i,j)=>{
        const v=h+y;
        if(v>52-Math.round(Math.abs(x-23)*.5)) return;
        if(layer===boat&&(j>(k-20)*1.4||k>59)) return;
        dot(x,v,c);
      });
    }
    paint(rim);
    if(k>25&&k<46){
      const v=46+Math.round((k-25)/3);
      disc("Z",20,v,2);
      dot(19,v,"W");
    }
    return canvas;
  };
})();
return photolab_iso;
},
function(){
const wavecount_iso = (() => {
  // 次の群れが来る　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", R: "#f43c49", Y: "#fff28a", H: "#733828",
    q: "#363047", o: "#ff6b22"
  };
  const cliff = { x: -3, y: 24, rows: [
    "....................................KKKKKKKKKKKKK...............",
    "..................................KKDDDDDDDDDDDDDKK.............",
    "................................KKDDSSSSSSSSSSSSSDDKKK..........",
    "..............................KKDDSSSSSSSSSSSSSSSSSDDDKKK.......",
    "...................KKKKKKKKKKKDDSSSSSSSSSSSSSSSSSSSSSSDDDKK.....",
    ".................KKDDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSSSSSSSSDDKK...",
    "...............KKDDSSSSSSSSSSSSSDDSSSSSSSSSSSSSSSSSSSSSSSSSDDK..",
    ".............KKDDSSSSSSSSSSSSSSSSSDDDSSSSSSSSSSSSSSSSSSSSSAASDK.",
    "..........KKKDDSSSSSSSSSSSSSSSSSSSSSSDDDSSSSSSSSSSSSSSAAAASDDDK.",
    ".........KDDDDDDDDDDDDSSSSSSSSSSSSSSSSSSDDSSSSSSSSSAAASSDDDDDDK.",
    ".......KKDSSSSSSSSSSSSDDSSSSSSSSSSSSSSSSSSDDSSSAAAASSSDDDDDDDK..",
    "......KDDSSSSSSSSSSSSSSSDDSSSSSSSSSSSSSSSAASDAASSSSDDDDDDDDDDK..",
    ".....KDSSSSSSSSSSSSSSSSSSSDDSSSSSSSSSAAAASDDDDDDDDDDDDDDDDDDDK..",
    "...KKDSSSSSSSSSSSSSSSSSSSSSSDDSSSSAAASSDDDDDSSSSSSSSSSSSDDDDDK..",
    "..KDDSSSSSSSSSSSSSSSSSSSSSSSSSDAAASSSDDDDDDSSSSSSSSSSSSSSDDDDK..",
    ".KDSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDDDDDDDDDDSSSSSSSSSSSSSSSSDDDK..",
    "KDSAASSSSSSSSSSSSSSSSSSSDDSSSSSSSSSSSSDDDDSSSSSSSSSSSSSSSSSSDK..",
    "KDDBSAAAASSSSSSSSSSSSSSDSSSSSSSSSSSSSSSSDDSSSSSSSSSSSSSSSSSSSDK.",
    ".KDBBBSSSAAAAAASSSSSSDDSSSSSSSSSSSSSSSSSSSDDSSSSSSSSSSSSSSSSASDK",
    ".KDDBBBBBSSSSSSAAAAADSSSSSSSSSSSSSSSSSSSSSSSDDSSSSSSSSSSSSAASDDK",
    "..KDBBBBBBBBBDDSSSDDSSSSSSSSSSSSSSSSSSSSSSSSSSDDSSSSSSSSAASDDDDK",
    "..KDDBBBBBBBBBDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSAASDSSSSSAASSDDDDK.",
    "..KDDBBBBBBBBBDDDSAAASSSSSSSSSSSSSSSSSSSSSAAASDDDAAAAASSSDDDDDK.",
    "...KDDBBBBBBBBBDDBBSSAAAASSSSSSSSSSSSSSSAASSDDDDDSSSSSSDDDDDDDK.",
    "...KDDDDDBBBBBBDDDBBBBSSSAAAAAASSSSSSAAASSDDDDDDDDDDDDDBDDDDDDK.",
    "....KDDDDDDDDBBBDDBBBBBBBSSSSSSAAAAAASSSDDDDDDDDDDDDDDDBDDDDDK..",
    ".....KKKDDDDDDDDDDDBBBBBBBBBBDDSSSSSSSDDDDDDDDDDBDDDDDBDDDDDDK..",
    "........KKKKDDDDDDDBBBBBBBBBBDDDDDDDDBDDDDDDDDDDBDDDDDBDDDDDK...",
    "............KKKKKDDDBBBBBBBBBBDDDDDDDBDDDDDDDDDDBBDDDDDDDDDK....",
    ".................KDDBBBBBBBBBBDDDDDDDBDDDDDDDDDDDDDDDDDDDKK.....",
    ".................KDDDBBBBBBBBBBDDDDDBDDDDDDDDDDKDDDDDDDDK.......",
    "..................KDDBBBBBBBBBBDDDDDBDDDDDDDDDDKKKKKDDKK........",
    "..................KDDDDDBBBBBBBBDDDDBDDDDDDDDDK.....KK..........",
    "...................KDDDDDDDDDBBBDDDDDDDDDDDDKK..................",
    "....................KKKDDDDDDDDDDDDDDDDDDDKK....................",
    ".......................KKKKKDDDDDDDDDDDKKK......................",
    "............................KKKKKDDDDKK.........................",
    ".................................KKKK..........................."
  ] };
  const rearLeft = { x: -3, y: 6, rows: [
    "........................K.",
    ".K.....................KKK",
    "KKK...................KKKK",
    "KKKKK................KKKKK",
    "KKDKKK..............KKKDKK",
    "KKDDDKK............KKKDDKK",
    "KKDDDDKKK.KK......KKKDDDKK",
    "KKDDDDDKKKBBKKKKKKKKDDDDKK",
    "KKDDDDDDBBKKKKKKKKDDDDDKKK",
    ".KDDDDBBDDDDDDDDDDDDDDDKK.",
    ".KDDDBDDDDDDDDDDDKKKDDDKK.",
    ".KKDDBDDDDDDDDDDKKKKKKDKK.",
    ".KKDBDDDDDDDDDKKKKKKKKKKK.",
    ".KKDDDDDDDKKKKKKKKKKKKKKK.",
    ".KKDDDDKKKKKKKKKKKKKKKKKK.",
    ".KKDDDKKKKKKKKKKKKKKKKKKKK",
    ".KKDDDKKKKKKKKKKKKKKKKKKKK",
    ".KKDDKKKKKKKKKKKKKKKKKKKKK",
    ".KKDKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKqKK..",
    "....KqqKKKKKKKKKKKKqqKK...",
    ".....KKqqKKKKKKKKqqKKK....",
    "......KKKqqqKKKqqKKKK.....",
    ".......KKKKKqqqKKKKK......",
    ".........KKKKKKKKK........"
  ] };
  const rearRight = { x: 35, y: 3, rows: [
    "........................K.",
    ".K.....................KKK",
    "KKK...................KKKK",
    "KKKKK................KKKKK",
    "KKDKKK..............KKKDKK",
    "KKDDDKK............KKKDDKK",
    "KKDDDDKKK.KK......KKKDDDKK",
    "KKDDDDDKKKBBKKKKKKKKDDDDKK",
    "KKDDDDDDBBKKKKKKKKDDDDDKKK",
    ".KDDDDBBDDDDDDDDDDDDDDDKK.",
    ".KDDDBDDDDDDDDDDDKKKDDDKK.",
    ".KKDDBDDDDDDDDDDKKKKKKDKK.",
    ".KKDBDDDDDDDDDKKKKKKKKKKK.",
    ".KKDDDDDDDKKKKKKKKKKKKKKK.",
    ".KKDDDDKKKKKKKKKKKKKKKKKK.",
    ".KKDDDKKKKKKKKKKKKKKKKKKKK",
    ".KKDDDKKKKKKKKKKKKKKKKKKKK",
    ".KKDDKKKKKKKKKKKKKKKKKKKKK",
    ".KKDKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKK.",
    "...KKKKKKKKKKKKKKKKKKqKK..",
    "....KqqKKKKKKKKKKKKqqKK...",
    ".....KKqqKKKKKKKKqqKKK....",
    "......KKKqqqKKKqqKKKK.....",
    ".......KKKKKqqqKKKKK......",
    ".........KKKKKKKKK........"
  ] };
  const front = { x: 12, y: 24, rows: [
    ".KKK........................KKK.",
    "KKKKKKKKKK.............KKKKKKKKK",
    "KKDDDKKKKKKKKKKKKKKKKKKDKKKKKDKK",
    "KKDDDDDDDDKKKKKKKKKKKDDKKKKKDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDKKKKKDDDKK",
    "KKDDDDDDDDDDDBBDDDDDKKKKKKKDDDKK",
    "KKDDDDDDDDDBBDDDDDDKKKKKKKDDDKKK",
    ".KDDDDDDDBBDDDDDDKKKKKKKKDDDDKKK",
    ".KDDDDDBBDDDDKKKKKKKKKKKKKDDDKK.",
    ".KKDDBBDDDKKKKKKKKKKKKKKKKKKDKK.",
    ".KKDBDDDDKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKDDDDDKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKDDDDDKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKDDDDKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKDDDKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKDDKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKDKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKqKKKKKK.",
    "...KKKKKqqKKKKKKKKKKKKqqKKKKKK..",
    "....KKKKKKqqKKKKKKKKqqKKKKKKK...",
    ".....KKKKKKKqqqKKKqqKKKKKKKK....",
    ".....KKKKKKKKKKqqqKKKKKKKKKK....",
    "......KKKKKKKKKKKKKKKKKKKKK.....",
    "........KKKKKKKKKKKKKKKKK.......",
    ".........KKKKKKKKKKKKKKK........",
    "............KKKKKKKKK..........."
  ] };
  const eyes = { x: -8, y: -2, rows: [
    "RR............RRR",
    "RRRR........RRRRR",
    "RRYYRR....RRYYRR.",
    "RRYRYRR..RRYRYRR.",
    ".RRRRRR..RRRRRR..",
    "..RRR......RRR..."
  ] };
  const warning = { x: 24, y: 0, rows: [
    ".KKKKKKK.",
    "KHHHHHHHK",
    "KoYooooHK",
    "KYYYoooHK",
    "KYYYoooHK",
    "KYYYoooHK",
    "KYYYoooHK",
    "KHYYYooHK",
    "KHYYYoHK.",
    "KHYYYoHK.",
    "KHYYYoHK.",
    "KHHYooHK.",
    "KHHoooHK.",
    "KHHoooHK.",
    ".KHooHK..",
    ".KHHHK...",
    "..KHK....",
    "...K....."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(cliff);
    paint(rearLeft);
    paint(rearRight);
    if(t>12&&t<47) paint(eyes,10,21);
    if(t>20&&t<49) paint(eyes,48,18);
    paint(front);
    if(t>4&&t<45) paint(eyes,28,40);
    const alert=pulse(t,22,28,41,49);
    if(alert>0){
      for(const sign of [-1,0,1]) turn(warning,28,17,sign*.91*alert*180/Math.PI,0,2-Math.round(alert*3),true);
    }
    return canvas;
  };
})();
return wavecount_iso;
},
function(){
const quickreply_iso = (() => {
  // 返信する　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", F: "#fff2ce", n: "#bcf4ff", Q: "#0b5263"
  };
  const envelope = { x: -2, y: 5, rows: [
    ".........................KKKK........................",
    ".....................KKKKBBBBKKK.....................",
    "....................KBBBBBBBBBBBKKK..................",
    "....................KBBBBBBBBBBBBBBKK................",
    "..................KKBBBBBBBBAABABBBBBKK..............",
    ".................KBBBBBBBAAAAAAAABBBBBBKK............",
    ".................KBBBBBBAAAAAAAAAAAABBBBBKKK.........",
    "................KBBBBBBBAAAAAAAAAAAAAAABBBBBKKK......",
    "...............KBBBBBBAAAAASSSASAAAAAAAAABBBBBBKK....",
    "..............KBBBBBBAAAASSSSSSSSASAAAAAAAAABBBBBK...",
    ".............KKBBBBBBAAASSSSSSSSSSSSSSAAAAAAAAABBBK..",
    "............KBBBBBBBAAASSSSSSSSSSSSSSSSSSSASAAAABABK.",
    "...........KBBBBBBAAAASSSSSSSSSSSSSSSSSSSSSSSASAAAABK",
    "...........KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "..........KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    ".........KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "........KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    ".......KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "......KBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    ".....KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    ".....KBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "...KKBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "..KBBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "..KBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    ".KBBBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBBAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAABK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAABBBK",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAABBBKKK.",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAABBBKKK....",
    "KBBBBASSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAABBBKKK.......",
    "KBBBBASSSSSSSSSSSSSSSSSSAAAAAAAAAAAAABBBKKK..........",
    "KBBBBASSSSSSSSSSSSSSSAAAAAAAAAAAAABBBKKK.............",
    "KBBBBASSSSSSSSSSSSAAAAAAAAAAAAABBBKKK................",
    "KBBBBASSSSSSSSSAAAAAAAAAAAAABBBKKK...................",
    "KBBBBASSSSSSAAAAAAAAAAAABBBBKKK......................",
    "KBBBBASSSAAAAAAAAAAAABBBKKKK.........................",
    "KBBBBAAAAAAAAAAAAABBBKKK.............................",
    "KBBBBAAAAAAAAAABBBKKK................................",
    "KBBBBAAAAAAABBBKKK...................................",
    "KBBBBAAAABBBKKK......................................",
    ".KBBBABBBKKK.........................................",
    "..KKBBKKK............................................",
    "....KK..............................................."
  ] };
  const letter = { x: 6, y: 4, rows: [
    ".............................K.........",
    "..........................KKKbK........",
    ".......................KKKbbbnbKK......",
    "....................KKKbbbddQnnbbK.....",
    "................KKKKbbbdddddQnnnnbKK...",
    ".............KKKbbbbddddddddQnnnnnbbK..",
    "..........KKKbbbddddddddddddQnnnnnnnbK.",
    ".......KKKbbbdddddddddddddddQnnnnnnnnbK",
    "....KKKbbbddddddddddddddddddQnnnnnnQQbK",
    ".KKKbbbdddddddddddddddddddddQnnnQQQccbK",
    "KbbbddddddddddddddddddddddddQQQQQddccbK",
    "KbccddddddddddddddddWWWdddddQQQQdddccbK",
    "KbccddddddddddddWWWWWWWdddddQddddddccbK",
    "KbccdddddddddWWWWWWWdddddddddddddddccbK",
    "KbccddddddWWWWWWddddddddddCCdddddddccbK",
    "KbccddddWWWWWddddddddddCCCCCdddddddccbK",
    "KbccddddWWddddddddddCCCCCCdddddddddccbK",
    "KbccddddddddddddCCCCCCCddddddddddddccbK",
    "KbccdddddddddCCCCCCCdddddddddddddddccbK",
    "KbccddddddCCCCCCdddddddddddddddddddccbK",
    "KbccddddCCCCCddddddddddddddddddddddccbK",
    "KbccddddCCddddddddddCCdddddddddddddccbK",
    "KbccddddddddddddCCCCCCdddddddddddddccbK",
    "KbccdddddddddCCCCCCCdddddddddddddddccbK",
    "KbccddddddCCCCCCdddddddddddddddddddccbK",
    "KbccddddCCCCCddddddddddddddddddddddccbK",
    "KbccddddCCdddddddddddddddddddddddddccbK",
    "KbccdddddddddddddddddddddddddddddddccbK",
    "KbccdddddddddddddddddddddddddddddddccbK",
    "KbccdddddddddddddddddddddddddddddddccbK",
    "KbccdddddddddddddddddddddddddddddddccbK",
    "KbccddddddddddddddddddddddddddddcccccbK",
    "KbccdddddddddddddddddddddddddccccccbbbK",
    "KbccddddddddddddddddddddddccccccbbbKKK.",
    "KbccdddddddddddddddddddccccccbbbKKK....",
    "KbccddddddddddddddddccccccbbbKKK.......",
    "KbccddddddddddddcccccccbbbKKK..........",
    "KbccdddddddddcccccccbbbKKK.............",
    "KbccddddddccccccbbbbKKK................",
    "KbccdddccccccbbbKKKK...................",
    "KbccccccccbbbKKK.......................",
    "KbcccccbbbKKK..........................",
    "KbccbbbKKK.............................",
    "KbbbKKK................................",
    ".KKK..................................."
  ] };
  const flap = { x: 1, y: 16, rows: [
    "................................................K.",
    "..............................................KKSK",
    ".............................................KSSCK",
    "............................................KKCWCK",
    "...........................................KSSWWCK",
    "..........................................KSCWWWCK",
    ".........................................KKWWWWWCK",
    "........................................KSSWWWWWCK",
    ".......................................KSWWWWWWWCK",
    "......................................KSWWWWWWWWCK",
    ".....................................KSCWWWWWWWWCK",
    "....................................KSWWWWWWWWWWCK",
    "..................................KKSWWWWWWWWWWWCK",
    ".................................KSSWWWWWWWWWWWWCK",
    ".................................KCWWWWWWWWWWWWWCK",
    ".K.K...........................KKSWWWWWWWWWWWWWWCK",
    "KSKSK.K.......................KSSWWWWWWWWWWWWWWWCK",
    "KCSCSKSK.K...................KKWWWWWWWWWWWWWWWWWCK",
    "KCWWWSWSKSK.K...............KSSWWWWWWWWWWWWWWWWWCK",
    "KCWWWWWWSWSKSKKK.........KKKAWWWWWWWWWWWWWWWWWWWCK",
    "KCWWWWWWWWWSWSCSKKK..KKKKAAAFAAAWWWWWWWWWWWWWWWWCK",
    "KCWWWWWWWWWWWWSWSCSKKAAAAFFFFFFFAWAWWWWWWWWWWWWWCK",
    "KCWWWWWWWWWWWWWWWSWAAFFFFWFFFFFFFAFAWWWWWWWWWWWWCK",
    "KCWWWWWWWWWWWWWWWWAFFWWWWFFFFFFFFFFFAAAWWWWWWWWWCK",
    "KCWWWWWWWWWWWWWWWWFWWFFFFFFFFFFFFFFFFFFAAWWWWWWWCK",
    "KCWWWWWWWWWWWWWWAAWFFFFFFFFFFFFFFFFFFFFFFAAAWWWWCK",
    "KCWWWWWWWWWWWWWAFFFFFFFFFFFFFFFFFFFFFFFFFFFFAWAWCK",
    "KCWWWWWWWWWWWWWFFWFFFFFFFFFFFFFFFFFFFFFFFFFFFAFACK",
    "KCWWWWWWWWWWWWAFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCK",
    "KCWWWWWWWWWWWAFWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCK",
    "KCWWWWWWWWWWAFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCK",
    "KCWWWWWWWWWWFFWFFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCKKK.",
    "KCWWWWWWWWAAWWFFFFFFFFFFFFFFFFFFFFFFFCCCCCCKKK....",
    "KCWWWWWWWAFFFFFFFFFFFFFFFFFFFFFFFFCCCCCCKKK.......",
    "KCWWWWWWWFFWFFFFFFFFFFFFFFFFFFFCCCCCCKKK..........",
    "KCWWWWWWAFWFFFFFFFFFFFFFFFFFCCCCCCKKK.............",
    "KCWWWWWAFWFFFFFFFFFFFFFFFCCCCCCKKK................",
    "KCWWWWAFFFFFFFFFFFFFFCCCCCCCKKK...................",
    "KCWWWWFFWFFFFFFFFFCCCCCCCKKK......................",
    "KCWWAAFWFFFFFFFCCCCCCKKKK.........................",
    "KCWAFFWFFFFFCCCCCCKKK.............................",
    "KCWFFFFFFCCCCCCKKK................................",
    "KCAFFFCCCCCCKKK...................................",
    "KCFCCCCCCKKK......................................",
    "KCCCCCKKK.........................................",
    "KCCKKK............................................",
    ".KK..............................................."
  ] };
  const arrow = { x: 15, y: 7, rows: [
    "........................KK...................",
    ".......................KVVKK.................",
    ".......................KVVVVKK...............",
    ".......................KVUUVVVKK.............",
    ".......................KVULLUVVVKK...........",
    ".......................KVULULLUVVVKK.........",
    "......................KVVULUUULLUVVVKK.......",
    "......................KVVULUUUUULLUUVVKK.....",
    "......................KVVULUUUUUUULLUUVVKK...",
    "......................KVVULUUUUUUUUULLUUVVKK.",
    "...................KKKVVVULUUUUUUUUUUULLUUVVK",
    "...............KKKKVVVVVULLUUUUUUUUUUUUUUVVVK",
    ".............KKVVVVVVULLLUUUUUUUUUUUUUUUVVVVK",
    "...........KKVVVVVULLWWUUUUUUUUUUUUUUUUVVVVK.",
    "..........KVVVVUULWWWUUUUUUUUUUUUUUUUNVVVVK..",
    ".........KVVVUULWWUUUUUUUUUUUUUUUUUUNVVVVK...",
    ".......KKVVNULWWUUUUUUUUUUUUUUUUUUUNVVVVK....",
    "......KVVVNLWWUUUUUUUUUUNNUUUUUUUUNVVVVK.....",
    ".....KVVVNWWUUUUUUNNNNNNNNUUUUUUUNVVVVK......",
    ".....KVVNLUUUUUNNNNNNNNNNVNUUUUUNVVVVK.......",
    "....KVVVULUUUNNNNNNNNVVVVVNUUUNNVVVVK........",
    "....KVVULUUUNNNNNVVVVVVVVVVUUNNVVVVK.........",
    "...KVVULUUUNNNVVVVVVVVVVVVVUNNVVVVK..........",
    "...KVNLUUNNNNVVVVVVVVVVVKVVNNVVVVK...........",
    "..KVNULUNNNVVVVVVVVVKKKKKVVNVVVVK............",
    "..KVNLUUNNVVVVVVKKKK....KVVVVVVK.............",
    ".KVVLUUNNVVVVVKK........KVVVVVK..............",
    ".KVNUUNVVVVVVK..........KVVVVK...............",
    ".KVNUNNVVVVVK...........KVVVK................",
    ".KVUUNVVVVVK............KVVK.................",
    ".KVUNNVVVKK.............KVK..................",
    ".KVNNVVVK................K...................",
    ".KVNNVVK.....................................",
    "KVNNVVK......................................",
    "KVNNVVK......................................",
    "KVNVVK.......................................",
    "KVVVVK.......................................",
    "KVVVK........................................",
    "KVVVK........................................",
    "KVVK.........................................",
    "KVVK.........................................",
    "KVK..........................................",
    ".K..........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 58;
    const k=(t+27)%58;
    const move=pulse(k,4,18,30,45),reply=pulse(k,15,28,39,53);
    paint(envelope);
    paint(letter,-Math.round(6*move),9-Math.round(14*move));
    paint(flap);
    if(reply>0) stretch(arrow,16,46,reply,reply);
    return canvas;
  };
})();
return quickreply_iso;
}
]);
