window.pixelBatch("681-iso",[
function(){
const snowshoer_iso = (() => {
  // かんじきの雪旅人　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", m: "#981859", t: "#ffdab3",
    i: "#cbb7ff", h: "#9c6cfa", o: "#ff6b22", g: "#7241b1",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", f: "#49266a"
  };
  const shoe = { x: -1, y: 43, rows: [
    "..........KKKKKKKKK............",
    ".....KKKKKKKKKKKKKKKK..........",
    "...KKTTTKKSSBBBBBSSKKK.........",
    "..KTTTTKSOBBBBBBBBBBSKK........",
    ".KTTTJKSBBOBBBBBIBBBBSKK.......",
    "KHTTJJKBBBBOBBBBIBBBBBKKK......",
    "KHTTJJKBBBBOBBBBBIBBBBKTTK.....",
    "KHTTJJKBBBBBOBBBBIBBBqKJTTK....",
    "KHTTJTKDBBBOBBBBBBIDqqKHJTTK...",
    ".KHTTJKDDDBOBBBBBBIqqqKJJJTHK..",
    ".KHHTTHKDDOBBBBDDDIqqKJIJJHTTK.",
    "..KHHTTJKKBBBBBDDIDKKJJIJHJTTK.",
    "...KHHTTJJKKKKKKKKKTTJJIHJJTTHK",
    "....KHHHTTJJJJJJJJHJITTHIJJTTHK",
    ".....KHHHHTTJJJJJJJJJJHJIJTTTHK",
    "......KKHHHHTTTTJJJJJJJJTTTTHHK",
    "........KKHHHHHHTTTTTTTTTTHHHK.",
    "..........KKKHHHHHHHHHHHHHHHK..",
    ".............KKKKHHHHHHHHKKK...",
    ".................KKKKKKKK......"
  ] };
  const hiker = { x: -1, y: -2, rows: [
    "....................KKKKK...........................",
    "...................KKKKKKK..........................",
    "..................KKBBBBBKK.........................",
    ".................KKBWWWWCBKKKKKK....................",
    "................KKBWWWWWWWBKKKKKKK..................",
    "...............KKBWWWWWWWWCBhhhhKKKK................",
    ".............KKKBWWWWWWWWWCABhhhhhKKKK..............",
    "............KKKiBWWWWWWWWCCABhhhhhhhKKK.............",
    "...........KKhiiBWWWWWWWWCCABhhhhhhhhhKK............",
    "..........KKiiiiBWWWWWWCCCASBhhhhhhhhhhKK...........",
    ".........KKiiiiiBCCWWCCCCAASBhhhhhhhhhhhKK..........",
    "........KKhiiiiiiBCCCCCAAASBghhhhhhhhhhhgKK.........",
    ".......KKhiiiiiigiBAAAAASSBiighhghhhhhhhggKK........",
    "......KKhhiiiiigiiiBSSSSSBiihhhhhghhhhhhgggKK.......",
    "......KKhhiiiigiiiigBBBBBhhhhhhhhhhhhhhhgggKK.......",
    ".....KKhBBBBBBBhhhhhiiiiiiiiiiiiiiiihhhhhggfKK......",
    "....KKKBWWWWWWCBiiiihhhhhhhhhhhhhhhhhhhhhhhfKK......",
    "...KKBBWWWWWWWWCBBhhhhhhhhhhhhhhhhhhhhhhhhhhfKK.....",
    "..KKBWWWWWWWWWWWCABhhhhhhhhhfffffhhhhhhhhhhhhKK.....",
    "..KKBWWWWWWWWWWWCCBhfffffffffffffffffhhhhhhhffKK....",
    ".KKBWWWWWWWWWWWWCCABffffffffhhhhhffffffffhhffKK.....",
    ".KKBWWWWWWWWWWWWCCABKKKKKKKKKKKKKKKKKffffffffKK.....",
    "KKBWWWWWWWWWWWWWCCASBKtttttttttttttttKKKKffKKK......",
    "KKBWWWWWWWWWWWWWCCASBKttttttKKtttttttttKKKKHHK......",
    "KKBWWWWWWWWWWWWWCAASBKtttttKKWKttttttttKKKKHHK......",
    "KKBWWWWWWWWWWWWWCAASBKtttttKKKKtttttttsKHHKHHK......",
    "KKBCWWWWWWWWWWWCAASSBKtttttKHHKtttttssssKKHHKK......",
    ".KKBCCWWWWWWWWCAAASBKtttttttKKtttttsssssPPPHKKK.....",
    ".KKBCCCCWWWWWCAAASSBKttPPPPPttttssssssHHHHHTooKK....",
    "..KKBACCCCCCAAAASSBKtttPPPPPtsssssmmmHHHHHKTTooKK...",
    "..KKBAAAAAAAAASSSSBKssssssssssssssHHHHHHHhKTTooKK...",
    "...KKBBAAAAASSSSBBKssssssssssssHHHHHHHHhhhKTTooJKK..",
    "...KKKKBSSSSSSSBKKhhHHHHHHHHHHHHHHHHHhhhhffKToooKK..",
    "...KKTTKBBBBBBBKfffffhhhHHHHHHHHHhhhhfffffKTooooKK..",
    "..KKTTTTKKKKKKKfffffffffhhhhhhhfffffffffffKToooJJKK.",
    "..KKTTTTTTTTTToKKffffffffffffffffffffffffKiihhoJJKK.",
    "..KKTTTTTTTTTooooKKffffffffffffffffffffKKiiiiiiJJKK.",
    ".KKoTTTTTTTTToooJJKKKKfffffffffffffKKKKiiiiiiihhKK..",
    ".KKoTTTTTTiiihhoJJKoooKKfffffKKKKKKoooiiiiiiihhhgKK.",
    ".KKoTTTTTiiiiiiiJJKoooooKKKKKGGGooKoohiiiiiiihhhgfKK",
    "..KKoTTTiiiiiiihhKoooooooooooGGGoooKohiiiiiihhhhgfKK",
    "..KKoooiiiiiiihhhgKooooooooooJoooooKJhiiiiihhhhggfKK",
    "..KKoohiiiiiiihhhgfKoooooooooJooooooKhhhhhhhhhgggfKK",
    "...KKohiiiiiihhhhgfKoooooooooYYYooooKghhhhhhhgggffKK",
    "...KKJhiiiiihhhhggfKoooooooooYYYoooooKghhhhggggffKK.",
    "....KKhhhhhhhhhgggfKAooooooooJooAWWWWAKgggggggffKK..",
    "....KKghhhhhhhgggffKWWWWAooAWJWWWAAAAAAKgggffffKK...",
    ".....KKghhhhggggffKAAAAAWWWWAAAAAAAAAAADKfffffKK....",
    "......KKgggggggffKOAAAAAAAAAAAAAAAJJBBDDDKKKKKK.....",
    ".......KKgggffffKOOOOOOAAAAAAJJJJJBBDDDDKKKKKK......",
    "........KKfffffKBJJJJJJJJJJJJJJJBBDDDDDK............",
    ".........KKKKKKBBBBBJJJJJJJJJBDDDDDDDKK.............",
    "..........KKKKKKDDDBBBBBDDDDDDDDDDDKK...............",
    "................KKKKKDDDDDDDDDKKKKK.................",
    ".....................KKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const t = frame % 36;
    const phase=t*Math.PI/18;
    for(let i=0;i<2;i++){
      const a=phase+i*Math.PI;
      const x=i*24+Math.round(3*Math.cos(a)),lift=Math.max(0,Math.sin(a));
      const y=-2-4*i-Math.round(6*lift);
      turn(shoe,13,52,-.2*lift*180/Math.PI,x,y,true);
      const age=(t+i*18+18)%36;
      if(age<9){
        for(const side of [-1,1]){
          const u=x+13+side*(9+Math.round(age*.73));
          const v=53-4*i-Math.round(age*(9-age)*.42);
          disc("A",u,v,2);
          disc("W",u,v-1,1);
        }
      }
    }
    paint(hiker,Math.round(Math.sin(phase)),-Math.round(Math.abs(Math.sin(phase))*2));
    return canvas;
  };
})();
return snowshoer_iso;
},
function(){
const geodebat_iso = (() => {
  // 鉱洞の宝石コウモリ　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", q: "#363047", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", f: "#49266a"
  };
  const crystal = { x: 14, y: 8, rows: [
    "...................K..............",
    "..................KfK.............",
    "..................KfK.............",
    ".................KfffK............",
    ".................KfhfK............",
    "................KfhiffK...........",
    ".K..............KghiffK...........",
    "KfKK...........KfhiiffK.........K.",
    "KfffKK.........KghiifffK.......KfK",
    "KfhfffKK......KghWWiiffK.....KKffK",
    ".KhhgfffKK....KhhWWiiffK....KffffK",
    ".KhihhgfffKK.KghhWWiifffK..KfffgfK",
    ".KfhihhggfffKghhhiiiigffKKKffgggfK",
    ".KfhiihhgggffghhhiiiigfffffgghggfK",
    ".KfhhiiihgggghhhhhiiggfffgghhhgffK",
    "..KhhiiiihhgghhhhhiigggggghhhhgffK",
    "..KhhhiiiihhgghhhhiggggghhhhhggffK",
    "..KghhhhhhhhhghhhhhhgghhhhffhggffK",
    "..KfhhhhhhhhfffhhhhhhhhhffKKhggfK.",
    "...KhhhhffffgKKKfffhhhffhKKWKgffK.",
    "...KhhffhhggKKWWKhhfffhhhKKKKgffK.",
    "...KhhhhhgggKKWWKhhhhhhhhKffKgffK.",
    "...KghhhggggKKKKKhhhhhhhhhKKggffK.",
    "...KghhgggggKfffKhhhhhhhhggggfffK.",
    "....KhgggggggKKKghhhhhhggggggfffK.",
    "....KggggggggggggghhhggggggggfffK.",
    "....KgggggggggggggKKKKggggggffffK.",
    "....KfgiigggggggggWKKWggghhffffK..",
    "....KffgiiiiggggggWggWhhhhffffK...",
    ".....KfgiiiiiiiggghhhhhhhffffK....",
    ".....KffgiiiiiiihhhhhhhhffffK.....",
    ".....KfffgiiiiiihhhhhhhfffKK......",
    "......KfffgiiiiihhhhhhfffK........",
    ".......KfffiiiiihhhhhhffK.........",
    "........KfffiiiihhhhhffK..........",
    ".........KffgiiihhhhffK...........",
    "..........KffgiihhhffK............",
    "...........KffiihhffK.............",
    "............KffihfKK..............",
    ".............KfffK................",
    "..............KfK.................",
    "...............K.................."
  ] };
  const leftShell = { x: 4, y: 4, rows: [
    ".........................KKK.",
    ".....................KKKKKKKK",
    "..................KKKKKKKDDDK",
    "................KKKKKDDDDBBSK",
    "...............KKKDDDBBBBSSSK",
    ".............KKKDDBBBBBSAAAK.",
    "............KKKDDBBBBAAAAAK..",
    "..........KKKDDBBBBSAAAAAK...",
    ".........KKKDDBBBSAAAAAAK....",
    ".......KKKDDDBBSSAAAAAAK.....",
    "......KKKDDDBSSSAAAAAAAK.....",
    ".....KKDDDDSSSSAAAAAAAK......",
    "....KKDDDBBSSSAAAAAAAAK......",
    "....KKDDBBSSAAAAAAAAAAK......",
    "....KKDBBBSAAAAAAAAAAAK......",
    "...KKDDBBSAAAAAAAAAAAAK......",
    "...KKDDBBSSAAAAAAAAAAAAK.....",
    "...KKDBBSSSSAAAAAAAAASSSK....",
    "...KKDBBSSSSSAAAAAAASSSSSK...",
    "..KKDDBSSSSSSSAAAASSSSSSSSK..",
    "..KKDDBSSSSSSSSASSSSSSSSSSK..",
    "..KKDBSSSSSSSSSSSSSSSSSgSSDK.",
    "..KKDBSSSSSSSSSSSSSSSgggggDDK",
    ".KKDDBBBBBBBBBBBBBBBggggggghK",
    ".KKDDBDDDBBBBBBBBBBgggggiihgK",
    ".KKDBBDDDDDDDBBBBgggggiihhhgK",
    ".KKDBBBDDDDDDDDDggggiihhhhggK",
    "KKDDBBBDDDDDDDDDggghhhhhhggK.",
    "KKDDBBBBDDDDDDDDggghhhhhhggK.",
    "KKDDDBBBDDDDDDDDDgghhhhhggK..",
    ".KKDDBBBBDDDDDDDDghhhhhggK...",
    ".KKDDBBBBDDDDDDDDghhhgggK....",
    "..KKDDBBBDDDDDDDDghggggK.....",
    "..KKDDBBBBDDDDDDDDggggK......",
    "..KKDDDBBBDDDDDDDDggggK......",
    "...KKDDBBBBDDDDDDDggBBK......",
    "...KKDDBBBBDDDDDDBBBBBK......",
    "....KKDDBBBBDDDBBBBBBBK......",
    "....KKDDBBBBDBBBBBBBBBK......",
    "....KKDDBBBBBBBBBBBBBBBK.....",
    ".....KKDDBBBBBBBBBBBBBBBK....",
    ".....KKDDBBBBBBBBBBBBBBSSK...",
    "......KKDDDBBBBBBBBBBBBSSAK..",
    "......KKDDDDDBBBBBBBBBSSSSSK.",
    ".......KKDDDDDDBBBBBBBBSSSSSK",
    "........KKKDDDDDDBBBBBBBSSSSK",
    ".........KKKKDDDDDDBBBBBSSSSK",
    "...........KKKKDDDDDDBBBBSSSK",
    ".............KKKDDDDDDDBBBSBK",
    "...............KKKDDDDDDDBBDK",
    "................KKKKDDDDDDDK.",
    "..................KKKKDDKKK..",
    "....................KKKKKK...",
    "......................KK....."
  ] };
  const rightShell = { x: 25, y: 3, rows: [
    "........KKK....................",
    ".......KKKKKK..................",
    "......KKDDDKKKK................",
    "......KDBBBDDKKKK..............",
    "......KSSBBBBDDKKKK............",
    "......KAAASSBBDDDKKKK..........",
    ".....KAAAAASSSBDDDDKKK.........",
    "....KAAAAAASSSSSSDDDDKK........",
    "...KAAAAAAAASSSSSSSDDDKK.......",
    "..KAAAAAAAAASSSSSSSSDDKK.......",
    ".KAAAAAAAAASSSSSSSSSSDDKK......",
    ".KAAAAAAAASSSSSSSSSSSBDKK......",
    "KAAAAAAASSSSSSSSSSSSSSDDKK.....",
    "KAAAAAASSSSSSSSSSSSSSSSDKK.....",
    "KAAAAASSSSSSSSSSSSSSSSSSDKK....",
    "KAAASSSSSSSSSSSSSSSSSSSSDDKK...",
    "KAASSSSSSSSSSSSSSSSSSSSSSDKK...",
    ".KSSSSSSSSSSSSSSSSSSSSSBBDDKK..",
    "..KSSSSSSSSSSSSSSSSSSBBBBDDKK..",
    "...KSSSSSSSSSSSSSSBBBBBBBDDDKK.",
    "....KSSSSSSSSSSSBBBBBBBBBBDDKK.",
    "....KSDDDDDDDDDDBBBBBBBBBBDDDKK",
    ".....KDDDDDDDDDDDDDDDDDDDDBDDKK",
    "......KDDDDDDDDDDDDDDDDDDBBDDKK",
    "......KDDDDDDDDDDDDDDDDBBBBBDKK",
    "......KggDDDDDDDDDDDDDBBBBBBDKK",
    "......KggggDDDDDDDDDDBBBBBBDDKK",
    "......KgggDDDDDDDDDBBBBBBBBDDKK",
    ".....KgggDDDDDDDDDBBBBBBBBDDDKK",
    ".....KgggDDDDDDDDBBBSSBBBBDDKK.",
    "....KgggDDDDDDDDBSSSSSSBBDDDKK.",
    "...KgggDDDDDDDSSSSSSSSSSDDDDKK.",
    "..KgggBBDDDSSSSSAASSSSSSDDDDKK.",
    ".KgggBBBSSSSSSAAASSSSSSSSDDDKK.",
    "KggBBBSSSSSSAAAASSSSSSSSDDDDKK.",
    "KBBBBBSSSAAAAAASSSSSSSSDDDDDKK.",
    "KBBBBSSAAAAAASSSSSSSSSSDDDDKK..",
    "KBBBBAAAAAAASSSSSSSSSSDDDDKK...",
    "KBBBSAAAAAASSSSSSSSSSDDDDKK....",
    "KBBBSAAAAASSSSSSSSSSDDDDDKK....",
    ".KBSSAAAASSSSSSSSSSDDDDDKK.....",
    "..KSAAASSSSSSSSSSSSDDDDKK......",
    "...KAASSSSSSSSSSSSDDDDKK.......",
    "....KSSSSSSSSSSSSDDDDKK........",
    ".....KSSSSSSSSSSDDDDKK.........",
    "......KSSSSSSSDDDDDDKK.........",
    "......KSSSSSDDDDDDDKK..........",
    "......KSSSDDDDDDDDKK...........",
    "......KSDDDDDDDDDKK............",
    "......KDDDDDDDDKKK.............",
    "......KDDDDKKKKKK..............",
    ".....KDKKKKKKKK................",
    "....KKKKKKK....................",
    ".....KK........................"
  ] };
  const onyxLeft = { x: -1, y: 3, rows: [
    "...K......................",
    "..KqK.....................",
    "..KqqK....................",
    "..KqBqK...................",
    "..KqBBqK..................",
    "..KqBSBqK.................",
    ".KqqBSSBqK................",
    ".KqqBSASBqK...............",
    ".KqqBSAASBqK..............",
    ".KqqBSAAASBqK.............",
    ".KqqSAAAAAASqK............",
    ".KqBSAAAAAAASqK...........",
    ".KqBSSSSSAAAASK...........",
    ".KqBSSSSSSSSSSSK..........",
    ".KqDDBBSSSSSSSSSK.........",
    ".KqBDDDBBBBBBSSSSK........",
    "KqqBDDDDDBBBBBBBBBK.......",
    "KqqBBDDDDDDDBBBBBBBK......",
    "KqqqBDghhDDDDDBBBBBBK.....",
    "KqqqqBDghhhDDDDDBBBBBK....",
    "KqqqqqDggiihhggDDBBBBqK...",
    "KqqqqqqDgghiiihggBBBBqqK..",
    ".KqqqqqDggghhhhhhgBBBqqK..",
    ".KqqqqqqDgggggggggDBBqqK..",
    "..KqqqqqDggggggggggBBqqK..",
    "..KqqBBqqqggggggggggBqqK..",
    "..KqqBBBBBqqggggggggqqqK..",
    "...KqqBBBBBBBBDggggggqqqK.",
    "...KqqBBBBBBBBBBBggggDqqK.",
    "...KqqBBBBBBBBBBBBBDggqqK.",
    "....KqqBBBqBBBBBBBBBqDDqK.",
    "....KqqBqqqBBBBBBBBBqqqqK.",
    ".....KqqqqKKBBBBBBBBBqqqK.",
    ".....KqqKK.KqBBBBBBBBqqqK.",
    "......KK....KBBqqqBBBBqqK.",
    "............KqBqqqqBBBqqK.",
    ".............KqqqqqKBBBqK.",
    ".............KqqqqKKqqBqqK",
    "..............KqqK..KqqqqK",
    "..............KqK....KqqqK",
    "...............K......KqqK",
    "......................KqqK",
    ".......................KqK",
    "........................K."
  ] };
  const onyxRight = { x: 36, y: 4, rows: [
    "......................K...",
    ".....................KqK..",
    "....................KqqK..",
    "...................KqBqK..",
    "..................KqBBqK..",
    ".................KqBBBqK..",
    "................KqBBBBqqK.",
    "...............KqBBSBBqqK.",
    "..............KqBBSSBBqqK.",
    ".............KqBBSSSBBqqK.",
    "............KqBSSSSSSBqqK.",
    "...........KqBSSSSSSSBBqK.",
    "...........KBSSSSBBBBBBqK.",
    "..........KBBBBBBBBBBBBqK.",
    ".........KBBBBBBBBBBBDDqK.",
    "........KBBBBBBBBBBDDDBqK.",
    ".......KBBBBBBBBBDDDDDBqqK",
    "......KBBBBBBBDDDDDDDBBqqK",
    ".....KBBBBBBDDDDDhhgDBqqqK",
    "....KBBBBBDDDDDhhhgDBqqqqK",
    "...KqBBBBDDgghhiiggDqqqqqK",
    "..KqqBBBBgghiiihggDqqqqqqK",
    "..KqqBBBghhhhhhgggDqqqqqK.",
    "..KqqBBDgggggggggDqqqqqqK.",
    "..KqqBBggggggggggDqqqqqK..",
    "..KqqBggggggggggqqqBBqqK..",
    "..KqqqggggggggqqBBBBBqqK..",
    ".KqqqggggggDBBBBBBBBqqK...",
    ".KqqDggggBBBBBBBBBBBqqK...",
    ".KqqggDBBBBBBBBBBBBBqqK...",
    ".KqDDqBBBBBBBBBqBBBqqK....",
    ".KqqqqBBBBBBBBBqqqBqqK....",
    ".KqqqBBBBBBBBBKKqqqqK.....",
    ".KqqqBBBBBBBBqK.KKqqK.....",
    ".KqqBBBBqqqBBK....KK......",
    ".KqqBBBqqqqBqK............",
    ".KqBBBKqqqqqK.............",
    "KqqBqqKKqqqqK.............",
    "KqqqqK..KqqK..............",
    "KqqqK....KqK..............",
    "KqqK......K...............",
    "KqqK......................",
    "KqK.......................",
    ".K........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const k=(t+28)%66,open=pulse(k,6,23,45,59);
    const lift=-Math.round(6*open+1.4*Math.sin(t*Math.PI/11)*open);
    const unfold=Math.max(0,(open-.36)/.64),fold=Math.max(0,1-open/.6);
    const flap=1+.1*Math.sin(t*Math.PI/5.5);
    if(unfold>0){
      stretch(onyxLeft,18,26,unfold,flap,0,lift);
      stretch(onyxRight,41,26,unfold,flap,0,lift);
    }
    paint(crystal,0,lift);
    if(fold>0){
      const x=Math.round(6*(1-fold));
      stretch(leftShell,12,27,fold,1,x,lift);
      stretch(rightShell,46,27,fold,1,-x,lift);
    }
    if(k>19&&k<45){
      star(32,17+lift,Math.round(2.5+Math.sin(t*.55)),"i");
      star(32,17+lift,1,"W");
    }
    return canvas;
  };
})();
return geodebat_iso;
},
function(){
const cormorant_iso = (() => {
  // 羽を乾かす鵜　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    q: "#363047", c: "#258ee8", N: "#237942", T: "#ea9647",
    n: "#bcf4ff"
  };
  const torso = { x: 6, y: 22, rows: [
    "......................KKKK.............",
    "...................KKKBBBBKKK..........",
    ".................KKBBBBBBBBBBKK........",
    "................KBBBBBBBBBBBBBBK.......",
    "..............KKBBBBBBBBBBBBBBBBK......",
    ".............KBBBBBBBBBBBBBBBBBBBK.....",
    "............KBBBBBBBBBBBBBBBBBBBBBK....",
    "............KBBBBBBBBBBBBBBBBBBBBBK....",
    "...........KBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..........KBBBBBBBBBBBBBBBBBBBBBBBBK...",
    "..........KBBBBBBBBBBBBBBBBBBBBDDDDK...",
    ".........KBBBBBBBBBBBBBBBDDDDDDDDDDDK..",
    ".........KBBBBBBBBBDDDDDDDDDDDDDDDDDK..",
    ".........KBBBDBDDDDDDDDDDDDDDDDDDDDDK..",
    ".........KDDDDBDDDDDDDDDDDDDDDDDDDDDK..",
    "........KDDDDDDBDDDDDDDDDDDDDDDDDDDDK..",
    "........KDDDDDDBDDDDDDDDDDDDDDDDDqqK...",
    "........KDDDDDDBDDDDDDDDDDDqqqqqqqqK...",
    "........KDDDDDDBDDDDDqqqqqqqqqqqqqqK...",
    "........KDDDDDDDBqqqqqqqqqqqqqqqqqqK...",
    ".........KqqqqqqBBqqqqqqqqqqqqqqqqK....",
    ".........KqqqqqqqqBBqqqqqqqqqqqqqqK....",
    ".......KKKqqqqqqqqqqBBBqqqqqqqqqqK.....",
    ".....KKKKKKqqqqqqqqqqqqBBqqqqKKKHK.....",
    "...KKKKKKKKqqqqqqqqqqqqqKKKKKKKKHK.....",
    "..KKKKKKKDDDqqqqqqKKqqqqqqqKKKKTTTK....",
    ".KKKKKKDDDDDDKKKKKKKKKKKKKKKKTTTTTTKK..",
    ".KKKKDDDDDDDDDKKKKKKKKKKKKKKTTTTHTTTTK.",
    ".KKKDDDDDDDKKKKKKKKKKKKKKKKTTTTTTHTTTTK",
    "KKKKKKKKKKKKKKKKHTTKKKKKKKTTTTTTTHTTTK.",
    "KKKKKKKKKKKKKKKKTTTTHTTTTKKTTTTTTTHTK..",
    ".KKKKKKKK.....KTTTTTTHTTTTKKKTTTTTTK...",
    ".............KTTTTTTTHTTTK...KKKKKK....",
    "..............KTTTTTTTHTK..............",
    "...............KKTTTTTTK...............",
    ".................KKKKKK................"
  ] };
  const head = { x: 24, y: 1, rows: [
    "..........KKKKKKK................",
    ".........KBBBBBBBK...............",
    ".......KKBBBBBBBBBKK.............",
    "......KBBBBBBBBBBBBDK............",
    "......KBBBBBBBBqqqBDK............",
    ".....KBBBBBBBBqWWNqDDK...........",
    ".....KBBBBBBBqNWWNNqDK...........",
    "....KBBBBBBBBqNNNNNqDqK..........",
    "....KBBBBBBBBqNNNNNqDqK..........",
    "....KBBBBBBBBBqNNNqGGOKKKKKKK....",
    "....KBBBBBBBWWWqqqGGGGGGGGGGOKKK.",
    "....KBBBBBWWWWWOOGGGGGGGGGGGGGGGK",
    "....KBBBWWWWWWWOGGGGGGGGGOOOOOOOK",
    "....KBDBWWWWWWOOGGGOOOOOOGGOOOOOK",
    "...KqBBDDWWWWWOOGGGGOOOOOOOOOKOOK",
    "...KBBBqDWWWWWWOOOOOOOOOOKKKKKOK.",
    "...KBBBBBWWWWWWWWOOOOKKKK....KOK.",
    "...KBBBBBBWWWWWWWWKKK.........K..",
    "...KBBBBBBBDWWWWWK...............",
    "...KBBBBBBBDDqKKK................",
    "...KqBBBBBBBDqK..................",
    "...KqBBBBBBBDqK..................",
    "...KqBBBBBBBDqK..................",
    "....KBBBBBBBDqK..................",
    "...KqBBBBBBBDqK..................",
    "...KBBBBBBBDDqK..................",
    "..KqBBBBBBBDDqK..................",
    "..KBBBBBBBDDqqK..................",
    "..KBBBBBBBDDqK...................",
    ".KqBBBBBBBDqqK...................",
    ".KBBBBBBBDDqK....................",
    "KqBBBBBBBDDqK....................",
    "KBBBBBBBDDqqK....................",
    "KBBBBBBBDDqK.....................",
    "KqBBBBBDDqqK.....................",
    "KqBBBBBDDqK......................",
    "KqqDBDDDqqK......................",
    ".KqqqqqqqK.......................",
    "..KqqqqqK........................",
    "...KKKKK........................."
  ] };
  const left = { x: 0, y: 6, rows: [
    "....K.......................",
    "..KKqKK.....................",
    ".KqqDqqK....................",
    "KqqBDDqqK...................",
    "KqBBBDDqqK..................",
    "KqqBBBDDqqK.................",
    "KqqqBBBDDqqK................",
    "KqqqqBBBDDqqK...............",
    ".KqqqqBBBDDqqK..............",
    "..KqqqqBBBDDqqK.............",
    "..KqqqqqBBBDDqqK............",
    "..KqqqqqqBBBDDqqK...........",
    "..KqqqqDqqBSBDDqKK..........",
    "..KqqqqqDqBBSSDqqqK.........",
    "...KqqqqqDqBBBSDqqqKK.......",
    "...KqqqqqqDBBBBSSqqqqK......",
    "...KqqqqqqqDBBBBBSSqqqK.....",
    "....KqqqqqqqDBDBBBBSqqK.....",
    "....KqqqqDqqDBBDBBBBSBqK....",
    "....KqqqqqDqqDBDBBBBSBqK....",
    "....KqqqqqqDqqDBDBBBBSBqK...",
    "....KqqqqqqqDqqBBDBBBSBqK...",
    ".....KqqqqqqqDDqBBDBBBSqqK..",
    ".....KqqqqqqqqqDBBDBBBBBqK..",
    ".....KqqqqqDqqqqDBBDBBBBDqK.",
    "......KqqqqqDDqqqDBBBBBBBDK.",
    "......KqqqqqDqDqqqBBBBBBBDqK",
    ".......KqqqqqqqDDqBBBBBBBDDK",
    ".......KqqqqqqqqqDBBBBBBDDqK",
    "........KqqBqqqqqqBBBBBDDDqK",
    "........KqqqBDDqqqDBBBDDDDqK",
    "........KqqqqDqDDDDDDDDDDqqK",
    ".........KqqqqqDqqDDDDDDqqqK",
    "..........KqqqqqqqqqDDDqqqK.",
    "...........KKqqqqqqDqqqqqK..",
    ".............KKqqqqqqqqKK...",
    "...............KKqqqqqK.....",
    ".................KKKKK......"
  ] };
  const right = { x: 31, y: 9, rows: [
    ".......................K....",
    ".....................KKqKK..",
    "....................KqqDqqK.",
    "...................KqqDDDqqK",
    "..................KqqDDDDDqK",
    ".................KqqDDDDDqqK",
    "................KqqDDDDDqqqK",
    "...............KqqDDDDDqqqqK",
    "..............KqqDDDDDqqqqK.",
    ".............KqqDDDDDqqqqK..",
    "............KqqDDDDDqqqqqK..",
    "...........KqqDDDDDqqqqqqK..",
    "..........KKqDDDBDqqDqqqqK..",
    ".........KqqqDBBDDqDqqqqqK..",
    ".......KKqqqDBDDDqDqqqqqK...",
    "......KqqqqBBDDDDDqqqqqqK...",
    ".....KqqqBBDDDDDDqqqqqqqK...",
    ".....KqqBDDDDDDDqqqqqqqK....",
    "....KqDBDDDDDDDDqqDqqqqK....",
    "....KqDBDDDDDDDqqDqqqqqK....",
    "...KqDBDDDDDDDqqDqqqqqqK....",
    "...KqDBDDDDDDqqDqqqqqqqK....",
    "..KqqBDDDDDDqDDqqqqqqqK.....",
    "..KqDDDDDDDDDqqqqqqqqqK.....",
    ".KqDDDDDDDDDqqqqDqqqqqK.....",
    ".KDDDDDDDDDqqqDDqqqqqK......",
    "KqDDDDDDDDqqqDqDqqqqqK......",
    "KDDDDDDDDDqDDqqqqqqqK.......",
    "KqDDDDDDDDDqqqqqqqqqK.......",
    "KqDDDDDDDDqqqqqqDqqK........",
    "KqDDDDDDDDqqqDDDqqqK........",
    "KqqDDDDDDDDDDqDqqqqK........",
    "KqqqDDDDDDqqDqqqqqK.........",
    ".KqqqDDDqqqqqqqqqK..........",
    "..KqqqqqDqqqqqqKK...........",
    "...KKqqqqqqqqKK.............",
    ".....KqqqqqKK...............",
    "......KKKKK................."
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
    const t = frame % 72;
    const k=(t+25)%72,open=pulse(k,4,20,49,67);
    const shake=Math.sin(t*Math.PI/3)*.11*pulse(k,17,22,32,42);
    function spread(wing,pivot,side){
      if(open===1){
        turn(wing,pivot,32,side*shake*180/Math.PI,0,0,true);
        return;
      }
      const width=.47+.53*open;
      each(wing,(x,y,c)=>{
        const distance=x-pivot;
        dot(pivot+Math.round(distance*width),y+Math.round(Math.abs(distance)*(1-open)*.86),c);
      });
    }
    spread(right,36,-1);
    paint(torso);
    turn(head,29,31,.29*pulse(k,25,38,49,61)*180/Math.PI,0,0,true);
    spread(left,22,1);
    for(let i=0;i<3;i++){
      const age=k-19-4*i;
      if(age<0||age>12) continue;
      for(const side of [-1,1]){
        const x=29+side*(17+Math.round(.8*age));
        const y=19+Math.round(.25*age*(age-9))+4*i;
        disc("c",x,y,2);
        disc("n",x,y-1,1);
      }
    }
    return canvas;
  };
})();
return cormorant_iso;
},
function(){
const rosepin_iso = (() => {
  // 薔薇のブローチ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", m: "#571e33", I: "#ffdf9e",
    J: "#aa5128"
  };
  const gold = { x: -2, y: 5, rows: [
    "...........................................................K.",
    ".........................................................KKHK",
    ".......................................................KKHHHK",
    ".....................................................KKHHHGHK",
    "...................................................KKHHHGYGK.",
    ".................................................KKHHHGYYGHK.",
    "...............................................KKHHHHGYYIGHK.",
    ".KKKKKKKKKKKKKKK.............................KKHHHHGYYYIGHHK.",
    "KHHHHHHHHHHHHHHHKKK........................KKHHHHGYYYGOIGHHK.",
    "KHYYIYYYYGGGGGHHHHHKKK....................KHHHHHGYYYGGIGHHHK.",
    "KHGOYIIYYYYYYYYYYHHHHHKKK................KHHHHHYYYYGGIGGHHK..",
    "KHHGOYYIYYYYYYYYYYYGHHHHHKK.............KHHHHHYYYYGGOIGGHHK..",
    ".KHGGOOYIYYYYYYYYYYYGGGHHHHK............KHHHHYYYYGGOIJGHHHK..",
    ".KHGGGGOGIIYYYYYYYYYYYGGGHHHKK.........KHHHHYYYYGGOJJGGHHK...",
    ".KHHGGGGOGGIYYYYYYYYYYYYGGHHHHK........KHHHYYYGGGOIGGGHHHK...",
    ".KHHGGGGGOOGIIYYYYYYYYYYYGGGHHHK......KHHHYYYGGGGOIGGGHHK....",
    ".KHHHGGGGGGOGGIYYYYYYYYYYYGGGHHHK....KHHHYYYGGGGOIGGGHHHK....",
    "..KHHGGGJJJJJGGIYYYYYYYYYYYGGGHHHKK..KHHHYYGGGGIIGGGGHHK.....",
    "..KHHGGGGGGGGOOGIIYYYYYYYYYGGGGGHHHKKHHHYYGGGIIGGGGGHHK......",
    "...KHHGGGGGGGGGOGGIIYYYYYYYYGGGGGHHHKHHYYGGGIOGGGGGHHHK......",
    "...KHHGGGGGGGGGGOGGGIIYYYYYYYGGGGGHHHHYGGGIIGGGGGGHHHK.......",
    "....KHHGGGGGGGGGGOOGGGIIIYYYYYGGGGGGHYGGIIGGGGGGHHHHHK.......",
    ".....KHHGGGGGGGGGGGOOGGGGIIYYYYGGGGGYGIIGGGGGGGHHHHHK........",
    ".....KHHHGGGGGGGGGGGGOOGGGGIIYYYGGGGGIOGGGGGGGHHHHKK.........",
    "......KHHHGGGGGGGGGGGGGOOGGGGYYYGGGOOGGGGGGGHHHKKK...........",
    "......KHHHHHGGGGGGGGGGGGGOOGGYYGGOOGGGGGHHHHKKK..............",
    ".......KHHHHHGGGGGGGGGGGGGGYYYYYGGOGHHHHHKKK.................",
    "........KKHHHHGGGGGGGGGGGGYYYYYYGGOHHKKKK....................",
    "..........KKKHHHHHHHHHHHHYYYYYYYGGOOK........................",
    ".............KKKKKKKKKKKKGYYYYGGGGOHK........................",
    "........................KGGGGGGGOOOHK........................",
    ".........................KGGGGOOOOHK.........................",
    ".........................KHOOOOOHHHK.........................",
    "..........................KKHHHHHKK..........................",
    "............................KKKKK............................"
  ] };
  const petals = { x: 6, y: 0, rows: [
    ".....................KKKKKKKK................",
    "....................KMMMMMMMMK...............",
    "............KK.....KMRRRRRRRRMK..............",
    ".........KKKMMKKKKKMRRRRRRRRRRMK.............",
    ".......KKMMMEMMMMMMRRRPPPPPPREEMK............",
    "......KMMREEEMMMMMRRPPRRRRRREEEEMK...........",
    ".....KMRRREEPPPPMRPPRRRRRRRRREEEMMKKK........",
    "....KMRRRRPPEEMMRRRRRRRRRREEERRMMMMMMKK......",
    "...KMRRRPPREEEMMRRRRRRRRRREEEEMRMMRRRMMK.....",
    "...KMRRRRRREEEEMRRRRRRRRREEEEMMRMMMPRRRMK....",
    "...KMRRRRRREEEMRRRRRRRRREEEEMMMMRmMRRRRRMK...",
    "..KMRRRRRRRREEMRRRRRRRREEEEMMMMMmmMRRRRRRMK..",
    "..KMRRRRRRRREEMRRRRRRREEEEEMMMMmmmMRRRRRRRMK.",
    "..KMRRRRRRRREEMRRRRRREEEEEMMMMmmmmMRRRRRRRRMK",
    "..KMRRRRRRRRREMRRRRREEEEEMMMMmmmmmMRRRRRRRRMK",
    "...KMRRRRRRRREMRRRREEEEEMMMMMmmmmMMRRRRRRRRMK",
    "..KMMRRRRRRRREEMRREEEEEMMMMMmmmmmMRMMRRRRRRMK",
    ".KMMMRRRRRRRREEMREEEEEMMMMMmmmmmmMRRRMEEEERMK",
    ".KMEEMRRRRRRRREMREEEEMMMMMmmmmmmMRRRRRMEEEEMK",
    "KMEEEMRRRRRRRREEMEEEMMMMMmmmmmmMRRRRRRRMEEEMK",
    "KMEEEEMRRRRRRREEEMEMMMMMmmmmmmMRRRRRRRRMEEMK.",
    "KMREEEEMRRRRRRREEEMMMMMmmmmmmMEERRRRRRRRMMMK.",
    "KMRRRRRRMMRRRRREEEEMMMmmmmmmMMEERRRRRRRRMMK..",
    "KMRRRRRRRRMRRRREEEEMMMMMMMMMRRMERRRRRRRRMK...",
    "KMRRRRRRRRRMMMMREMMMEEMEERRRRRMERRRRRRRRRMK..",
    "KMRRRRRRRRRRRRRMMRRRRRMERRRRRRMEERRRRRRRRMK..",
    ".KMRRRRRRRRRRRRRRRRRRMERRRRRRRMEERRRRRRRRMK..",
    "..KMRRRRRRRRRRRRRRRRMERRRRRRRRMEERRRRRRRRMK..",
    "...KMRRRRRRRRRRRRRRMERRRRRRRRRMEEERRRRRRMK...",
    "....KMRRRRRRRRRRRRMERRRRRRRRRMEEEERRRRRRMK...",
    ".....KMMRRRRRRRMMMERRRRRRRRRRMMEEERRRRRRMK...",
    "......KKMMMMMMMEEEERRRRRRRRRRMMEEEERRRRMK....",
    "........KKKMMEEEEERRRRRRRRRRMMMEEEERRRMK.....",
    "...........KMEEEERRRRRRRRRRMMMMMEEERMMK......",
    "............KMEERRRRRRRRRRMMMMMMEMMMKK.......",
    ".............KMRRRRRRRRRRMKKKKKMMKKK.........",
    "..............KMRRRRRRRRMK.....KK............",
    "...............KMMMMMMMMK....................",
    "................KKKKKKKK....................."
  ] };
  const rose = { x: 10, y: 1, rows: [
    "..............MMMMMMM..............",
    "..........MMMMERREEEEMMMM..........",
    ".........MERRRRRRRRREEEEMM.........",
    ".......MMRRREEEEERRRREEEEEMM.......",
    "......MRREEEERPPPREEEREEEEEMM......",
    ".....MRRERPPPPEEEERREEEEEEEEMM.....",
    "....MRRERPEEEEEEEEEERREEEEEEMMM....",
    "...MREWWWEEEEMMMMEEEEERREEEEEMMM...",
    "..MEERWWWEMMMMMMMMMMMEEERREEEMMmM..",
    "..MERPEEMMMMMMMMMMMMMMMMEEREEMMMM..",
    ".MERPEEMMMMMMMMMMRRRRMMMMEEREEMMmM.",
    ".MEREMMMMMMMMRRRRRPPPPRMMMEEREMMmM.",
    ".MERMMMMMMMMRRPPPPRRRRPPRMMMEREMmM.",
    ".MERMMMMMMMRRPRRRRRMMRRRPPRMMEMMmM.",
    "MEEERMMMMMMRPRRRRPMMMMMRRRRMMMMMmmM",
    "MEEEEMMMMMRPRRRPPMMMMMMMRRREMMMMmmM",
    "MEEEEMMMMRPRRPPRRMMMMMMRRRRMMPREmmM",
    ".MEEEMMMMMRRRRRRMMMMMMRRRRMMPRMmmM.",
    ".MEEEEMMMMRRMMMMMMMMMRRRRMMPRMMmmM.",
    ".MMEEEMMMMMMMMMMMMMRRRRMMPPRMMMmmM.",
    ".MMEEEEMMMMRMMMMRRRRRMMPPRMMMMEmmM.",
    "..MMEEEEMMMERRRRRRMMMPPRRMMMMEmmM..",
    "..MMMMEEEMMMMEEEMMMMRRRMMMMEEEmmM..",
    "...MMMMMRRRRMMMMMRRRMMMMMMEEmmmM...",
    "....MMMMMMMMRRRRRMMMMMMMMEmmmmM....",
    ".....MMMMMMMMMMMMMMMMMMEmmmmmM.....",
    "......MmMMMMMMMMMMMMMEmmmmmmM......",
    ".......MMmmmmmmmMMEEmmmmmmMM.......",
    ".........MmmmmmmmmmmmmmmmM.........",
    "..........MMMMmmmmmmmMMMM..........",
    "..............MMMMMMM.............."
  ] };
  const chain = { x: 23, y: 30, rows: [
    ".....H.....",
    "....HHH....",
    "....HGH....",
    "....HGH....",
    "....HGH....",
    "....HGH....",
    "....KKK....",
    "...KWWCK...",
    "..KWWWCAK..",
    ".KCWWWCASK.",
    ".KCCCCCABK.",
    ".KACCAASBK.",
    "..KAAASBK..",
    "...KSBBK...",
    "...KKKKK...",
    "..KWWWCAK..",
    ".KCWWWCCSK.",
    ".KWWWWCASK.",
    ".KCCCCCASK.",
    ".KCCCCASBK.",
    ".KSAAASSBK.",
    "..KSSSBBK..",
    "...KKKKK...",
    "..KCWWCAK..",
    ".KWWWWCCAK.",
    ".KWWWWCCAK.",
    "KCWWWWCCASK",
    "KCCCCCCAABK",
    "KACCCCAASBK",
    ".KAAAAASBK.",
    ".KSASSSBBK.",
    "..KBBBBBK..",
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
    const angle=Math.sin(t*Math.PI/16)*.32,s=.78+.24*pulse(t,6,28,43,61);
    turn(chain,28,34,angle*180/Math.PI,0,0,true);
    paint(gold);
    stretch(petals,28,19,s,s);
    paint(rose);
    if(t>23&&t<34) star(18,8,3,"W");
    if(t>40&&t<49) star(27-Math.round(20*angle),55,2,"W");
    return canvas;
  };
})();
return rosepin_iso;
},
function(){
const friedrice_iso = (() => {
  // 五目チャーハン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", N: "#237942", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e"
  };
  const rice = { x: -1, y: 16, rows: [
    "..............................KKK........................",
    "..................K..KKKKKKKKKYOOK.......................",
    ".................KTKKYYGGGGGYYYOOOKKK....................",
    ".............KKKKTTTTYYYYYYYYYYGOYYGGKKKK................",
    "............KGGGYYTTTTYYYYYYYYGGYYYGGGGTTK...............",
    "..........KKKGGGYYYYTTYYYYYYYYYGYYYYFGGTTTK..............",
    ".........KYYGYGGYYYYYYYYPPPYYYYYGOYYFGYYTTGK.............",
    ".........KYYYGYYYYYYNLNIPPPIIFYYONLNGGOOGTTGKKKK.........",
    "........KGYYGGGYYYYNLLNHIIIHHFFYNLLNGOOOTTTGTTTTK........",
    "......KKIIYYYGYYYYYNNNHHHHHHHYYFNNNPPPOGTTGGGTTTK........",
    ".....KYYIIIYYYYYYYYYYYYYHHHYFYYYGIIPPPIIGGTGGTTK.........",
    ".....KYYYIIYYYYPPPIYYYYTYYYYIYGGGHHIIIHHGTGGGTTTK........",
    "......KYYYYYYIIPPPIIYYTTTYYYYGGGGHHHHHHHGGGGGTTTK........",
    ".....KGYYYYYYHHIIIHHYYYFYYYYGGGGGGGHHHGGGGNLNTTOOK.......",
    ".....KGGYYYYYHHHHHHHFYYYYGGGGGGGGGGGGYGGGNLLNTOOOK.......",
    ".....KYYGYGGYYYHHHYYIYGGGGGGNLNGGGGGGGGGYNNNTOOTOKK......",
    ".....KYYOOGGGGGGGGGGGGGGGGGNLLNGGGGFGGGGYYOOOTYYOPPK.....",
    "....KPGYTOOGGGNLNGGGGGGGGGGNNNGGGGFFFNLNGGTOTYYYORPPK....",
    "...KPRGTTTOGGNLLNGGPPPGGGGGTTGGGYYFFNLLNIFTTTYYOOFFRPK...",
    "..KPRRGOTOTGGNNNGIIPPPIIGGGTTTGFYYYGNNNIIFTTTOYYOFFRRPK..",
    ".KPRRFFGOTTTGGGGGHHIIIHHGGGGTTGIYGITGGIIFTTTIYYYIFFFRRPK.",
    ".KPRFFTTGGTTGGGGGHHHHHHHGGGGGGGGGIIIGTPPPYTIIYYOIFFFFRPK.",
    "KPRRFFTTTTGGGGTTGYYFHHGGGGGGGGGGGTITIIPPPIIOIOIIIIFFFRRPK",
    "KPRRFFFTTTTGGGTTFYYYGGGGGGGGGGGGGTYYHHIIIHHOOYYIIIFFFRRPK",
    "KRRRFFFIITTGGGGTIYGOOGFGGNLNGGTTTTYYHHHHHHHGYYYIIIFFFRRRK",
    "KRRRFFFIIIITTTGGGGGOOFFFNLLNTTYYTTTYYGHHHYGGYYIIIIFFFRRRK",
    "KRRRRFFIIIIITTTTTYTTTTFYNNNTTYYYTTOOGTTOYYGGIIIIIIFFRRRRK",
    "KRRRRRFFIIIIIOTTYYYTTTTYYYTTTIITOOOOTTTOOYIIIIIIIFFRRRRMK",
    "KRRRRRFFIIIIIIIOOYTTTTTTYYTOOIIITOOOTTOOIIIIIIIIIFFRRRRMK",
    "KERRRRRRFIIIIIIIIIOOYYOOOOOYYYIITTYYIIIIIIIIIIIIFRRRRRMMK",
    "KERRRRRRRFIIIIIIIIIOYYYOOOYYYYOOTYYYIIIIIIIIIIIFRRRRRMMMK",
    ".KERRRRRRRRFIIIIIIIIOYYIIIYYIIIIIYYIIIIIIIIIIFRRRRRRMMMK.",
    ".KEERRRRRRRRRFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIFRRRRRRREMMMK.",
    "..KEERRRRRRRRRRFFIIIIIIIIIIIIIIIIIIIIIIIFFRRRRRRREEEMMK..",
    "...KEERRRRRRRRRRRRRRFIIIIIIIIIIIIIIIFRRRRRRRRRREEEEMMK...",
    "....KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMMK....",
    ".....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMMK.....",
    "......KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMMKK......",
    "........KKRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMKK........",
    "..........KKKRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEKKK..........",
    ".............KKKRRRRRRRRRRRRRRRRRRRREEEEEKKK.............",
    "................KKKKKKRRRRRRRRRRRRRKKKKKK................",
    "......................KKKKKKKKKKKKK......................"
  ] };
  const spoon = { x: 16, y: 9, rows: [
    ".....................................KKK...",
    "....................................KCSSK..",
    "...................................KCCCSSK.",
    "..................................KCCWASSBK",
    ".................................KCCWAASSBK",
    "................................KBCWCASSBBK",
    "................................KCCWASSBBK.",
    "...............................KCCWAASSBK..",
    "..............................KCCWAASSBBK..",
    ".............................KBCWCASSBBK...",
    ".............................KCCWASSBBK....",
    "............................KCCWAASSBK.....",
    "...........................KCCWAASSBBK.....",
    "..........................KBCWCASSBBK......",
    "..........................KCCWASSBBK.......",
    ".........................KCCWAASSBK........",
    "........................KCCWAASSBBK........",
    ".......................KCCWAASSBBK.........",
    "......................KBCCWASSBBK..........",
    "......................KCCWASSBBK...........",
    ".....................KCCWAASSBK............",
    "....................KCCWAASSBBK............",
    "..............KKKKKKBCCWASSBBK.............",
    "..........KKKKCCCCCCCCWASSBBK..............",
    "........KKCCCCCCCCCCCCCASSBK...............",
    "......KKCCCCCAAAAAAAACCCCBBK...............",
    ".....KCCCCAAAAAAAAAAAAACCBK................",
    "....KCCCAAAAAAAAAAAAAAACCCK................",
    "...KCCAAAAAAAAAAAAAAAAAACCK................",
    "..KCCAAAAAAAAAAAAAAAAAACCK.................",
    ".KCCAAAAAAAAAAAAAAAAAAACCBK................",
    ".KCCAAAAAAAAAAAAAAAAAWCCBK.................",
    "KCCAAAAAAAAAAAAAAAAWWCCBBK.................",
    "KCCCAAAAAAAAAAAAAWWCCCBBK..................",
    "KBCWWAAAAAAAWWWWWCCCCBBBK..................",
    ".KCCCWWWWWWWAACCCCCBBBBK...................",
    ".KBBCCCCCCCCCCCCCBBBBKK....................",
    ".KBBBBBCCCCCCBBBBBBBK......................",
    "..KKBBBBBBBBBBBBBBKK.......................",
    "....KKBBBBBBBBKKKK.........................",
    "......KKKKKKKK............................."
  ] };
  const mouthful = { x: 18, y: 29, rows: [
    "...........H.........",
    "..........HYH........",
    "......HHHHYYYHHHH....",
    "....HHYYYYYYOFFYYH...",
    ".HHHYYYYYYYOOOYYYH...",
    "HYYYYYYYYYYYOPPYGGH..",
    "HYYYYNLNYYYIIPPPIGTH.",
    "HYYYNLLNYYGHHIIIHYTOH",
    "HYYYNNNGGGGHHHHHHYOOH",
    "HTYYGGGGGGGGGHHHYYOOH",
    "HTTTGGGGGGGGIIIYYYIH.",
    ".HTTGGGGGGGYTIGYYIH..",
    "..HHTTTTTTYYTGGGYYH..",
    "....HHOOOOYTTTGIYH...",
    "......HHHYYYTIIHH....",
    "........HYYHHHH......",
    ".........HH.........."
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
    const dip=pulse(t,4,13,18,27),lift=pulse(t,16,29,39,55);
    const x=Math.round(lift*4-dip*4),y=Math.round(3*dip-12*lift);
    paint(rice);
    paint(spoon,x,y);
    if(t>12&&t<46) paint(mouthful,x,y);
    for(const [u,start] of [[24,27],[34,30],[30,34],[21,37]]){
      const age=t-start;
      if(age<0||age>10) continue;
      const v=26+Math.round(age*.14*age);
      stroke(u,v,u+2,v+1,2,"O");
      stroke(u,v,u+1,v,2,"Y");
    }
    return canvas;
  };
})();
return friedrice_iso;
},
function(){
const handcar_iso = (() => {
  // 線路の保線車　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", T: "#ea9647",
    F: "#fff2ce", J: "#aa5128"
  };
  const car = { x: 0, y: 11, rows: [
    "........................KKKKKKK.........................",
    ".......................KDDDDDDDK........................",
    "......................KDHHHHHHHDK.......................",
    ".....................KDHTTHHHHHDK.......................",
    ".....................KDHTTTTGHHHDK......................",
    "....................KDHTTTGGYHHHDK......................",
    "....................KDHTTTGGYGHHDK......................",
    "...................KDHTTTTTGGYHHHDK.....................",
    "...................KDHTTTTHGGYGHHDK.....................",
    "..................KDHTTTTTHHGGYHHHDK....................",
    "................KKKDHTTTTHHHGGYHHHDK....................",
    "..............KKGGDHTTTTTHHHGGYGHHDK....................",
    "............KKGGGGDHTTTTHHHDHGGYHHHDK...................",
    "..........KKGGGGGDHTTTTTHHDDHGGYGHHDK...................",
    "........KKGGGGGGGDHTTTTHHHDDHGGGYHHDK...................",
    "......KKGGGGGGGGDHTTTTTHHDGKDHGGYHHHDK..................",
    "....KKGGGKKKKKKKDHTTTTHHHDGGDHGGYGHHDK..................",
    "..KKGGGKKDDDDDDDKKTTTTHHDGGGGDHGGYHHDK..................",
    ".KYYGKKBSSSSSBDDDDKTTHHHDGGGGDHGGYGHHDK.................",
    ".KBBKBSSSAASSSSBDDDKTHHDGGGGGDHGGYGHHDK.................",
    ".KBKBSAAADSDDSSSBDDDKHHDGGGGGGDHGGYHHDK.................",
    ".KKBSADDDDSDDDDSSBDDKHDGGGGGGGDHGGYGHHDKK...............",
    ".KKSADDDDDSDDDDDSSDDDKDGGGGGGGDHGGGYHHDGGKK.............",
    ".KBASSDDDDSDDDDSSSBDDKGGGGGGGGGDHGGYGHHDGGGKK...........",
    ".KSSDDSDBBBBBDSDDSSDDKGGGGGGGGGDHGGYGHHDGGGGGKK.........",
    ".KSSDDDBBCCABBDDDSSDDDKGGGGGGGGDHHGGYHHDGGGGGGGKK.......",
    "KBSDDDDBCCCCABDDDDSBDDKGGGGGGGGGDHGGYGHHDGGGGGGGGKK.....",
    "KBSDDDBACCCAADBDDDSBDDKGGGGGGGGGDHGGGYHHDGGGGGGGGGGKK...",
    "KBSSSSBACCAASDBSSSSBDDKYGGGGGGGGGDHGGKKKKKKKGGGGGGGGGKK.",
    "KBSDDDBSAAASSDBDDDSBDDKJYYGGGGGGGDHKKDDDDDDDKKGGGGGGGYYK",
    "KBSDDDDBSSSSDBDDDDSBDKJFFJYYGGGGGKKBSSSSSBDDDDKGGGGYFFOK",
    ".KSSDDDBBDDDBBDDDSSDDKTJJFFJYYGGKBSSSAASSSSBDDDKGYFFOOOK",
    ".KSSDDSDBBBBBDSDDSSDDKTTTJJFFJYKBSAAADSDDSSSBDDDKFOOOOOK",
    ".KBSSSDDDDSDDDDSSSBDKTTTTTTJJFKBSADDDDSDDDDSSBDDKOOOOOOK",
    "..KSSDDDDDSDDDDDSSDDKTTTTTTTTJKSADDDDDSDDDDDSSDDDKOOOOOK",
    "..KBSSDDDDSDDDDSSBDKHTTTTTTTTKBASSDDDDSDDDDSSSBDDKOOOOOK",
    "...KBSSSDDSDDSSSBDK.KKHTTTTTTKSSDDSDBBBBBDSDDSSDDKOOOHHK",
    "....KBSSSSSSSSSBDK....KKHTTTTKSSDDDBBCCABBDDDSSDDDKHHHHK",
    ".....KKBSSSSSBDKK.......KKHTKBSDDDDBCCCCABDDDDSBDDKHHKK.",
    ".......KKKKKKKK...........KKKBSDDDBACCCAADBDDDSBDDKKK...",
    "............................KBSSSSBACCAASDBSSSSBDDK.....",
    "............................KBSDDDBSAAASSDBDDDSBDDK.....",
    "............................KBSDDDDBSSSSDBDDDDSBDK......",
    ".............................KSSDDDBBDDDBBDDDSSDDK......",
    ".............................KSSDDSDBBBBBDSDDSSDDK......",
    ".............................KBSSSDDDDSDDDDSSSBDK.......",
    "..............................KSSDDDDDSDDDDDSSDDK.......",
    "..............................KBSSDDDDSDDDDSSBDK........",
    "...............................KBSSSDDSDDSSSBDK.........",
    "................................KBSSSSSSSSSBDK..........",
    ".................................KKBSSSSSBDKK...........",
    "...................................KKKKKKKK............."
  ] };
  const lever = { x: 4, y: 6, rows: [
    "...KKKK...........................................",
    "..KDDDDKKK........................................",
    ".KBBBBDDDDKK......................................",
    "KqBBBBBBBDDDK.....................................",
    "KqBBBBBBBBBDDKKKK....KKKKK........................",
    "KqqDBBBBBBBDDqSBBKKKKYYYYGKK......................",
    ".KqqqDDBBBBDDqSSSSBGYYYYYGGOK.....................",
    "..KqqqqqDDDDqqSSSSSYYYWWCGGOK.....................",
    "...KKqqqqqqqqqqSSSYYYWWWCCGOOK....................",
    ".....KKKqqqqqqqqqqYYWWWWCABOOKKK..................",
    "........KKKKKKKqqqGYCCCCCABOHSBBKKK...............",
    "...............KKKGGACCCABDOHSSSSBBKKKKKKK........",
    ".................KOGGAAABDOHHSSSSSSSSBDDDDKKK.....",
    "..................KOGGBDDOHHqqSSSSSSSBBBBDDDDKK...",
    "..................KHOOOOOHHHqqqqqSSSqBBBBBBBDDDK..",
    "...................KKHHHHHKKKKqqqqqqqBBBBBBBBBDDK.",
    ".....................KKKKK....KKKqqqqqDBBBBBBBDDqK",
    ".................................KKKKqqqDDBBBBDDqK",
    ".....................................KqqqqqDDDDqqK",
    "......................................KKqqqqqqqqK.",
    "........................................KKKqqqqK..",
    "...........................................KKKK..."
  ] };
  const rod = { x: 6, y: 35, rows: [
    "...KKK...............................",
    "..KCCCK..............................",
    ".KWWWCAK.............................",
    "KCWWWCABKK...........................",
    "KCCCCCADEEKKK........................",
    "KACCAABDREEEEKK......................",
    ".KAABBDMERRREEEKK....................",
    "..KDDDMMMMEERREEEKKK.................",
    "...KKKKKMMMMMERREEEEKK...............",
    "........KKMMMMMERRREEEKK.............",
    "..........KKKMMMMEERREEEKKK..........",
    ".............KKMMMMMERREEEEKK........",
    "...............KKMMMMMERRREEEKKKKK...",
    ".................KKKMMMMEERREEEWWCK..",
    "....................KKMMMMMERRWWWCAK.",
    "......................KKMMMMMCWWWCABK",
    "........................KKKMMCCCCCABK",
    "...........................KKACCAABDK",
    ".............................KAAABDK.",
    "..............................KDDDK..",
    "...............................KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 36;
    const a=t*Math.PI/9,twist=Math.sin(a)*.42;
    const x=Math.round(5*Math.cos(a)),y=Math.round(5*Math.sin(a));
    paint(car);
    const u=27+Math.round(15*Math.cos(twist)-5*Math.sin(twist));
    const v=16+Math.round(15*Math.sin(twist)+5*Math.cos(twist));
    stroke(u,v,38+x,51+y,5,"D");
    stroke(u,v,38+x,51+y,3,"R");
    turn(lever,27,16,twist*180/Math.PI,0,0,true);
    paint(rod,x,y);
    return canvas;
  };
})();
return handcar_iso;
},
function(){
const rainshower_iso = (() => {
  // 綿雲とにわか雨　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const cloud = { x: -2, y: -1, rows: [
    "..........................KKKKKKK............................",
    ".......................KKKWWWWWWWKKK.........................",
    ".....................KKWWWWWWWWWWWWCKK.......................",
    "....................KWWWWWWWWWWWWWWWCCK.KKKKK................",
    "...................KWWWWWWWWWWWWWWWWWCCKCCCCCKKK.............",
    "...............KKKKWWWWWWWWWWWWWWWWWWCCCWWWWCCCCKK...........",
    "............KKKCCCWWWWWWWWWWWWWWWWWWWWCCAWWWWWCCCAK..........",
    "...........KCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAWWWWCCCCAK.........",
    "..........KWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAWWWWCCCCAAK........",
    ".........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWCCCCCAAK.......",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWCCCCCAAK.......",
    ".......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAASWWWWWCCCASK......",
    "......KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAWWWWWWWWCCCKK.....",
    ".....KKWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWCCCAK....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWCCCCAK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWWWWWCCCCAAK..",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAWWWWWWWCCCCAASK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWWWWCCCCAAAK.",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWWWCCCCCAAAK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWCCCCAASWWWCCCCCCAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAWWWWWWWCCCCAASWWCCCCCCAAAASK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASWWWWWCCCCAAASWCCCCCCCAAASSK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWWCCCCCAAASCCCCCCCAAAASSK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAWWWCCCCCAAASSCCCCCCAAAASSSK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAAWWCCCCCAAAASSCCCCCAAAAASSK.",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWCCCCAASCCCCCCAAAASSSCCCAAAAAASSSK.",
    ".KCCCCCCCWWWWWWWWWWWWWWWWWCCCCCAASCCCCCAAAASSSCCAAAAAAASSSSK.",
    ".KACCCCCCCWWWWWWWWWWWWWWWCCCCCAAASCCCCAAAASSSSAAAAAAASSSSSK..",
    "..KAACCCCCCCWWWWWWWWWWWCCCCCCAAASSCCAAAAASSSSAAAAAAASSSSSK...",
    "...KAAAAAAAAAACCCCCCCCCCCCCCAAASSSAAAAAASSSSAAAAASSSSSSSK....",
    "....KSAAAAAAAACCCCCCCCCCCCAAAASSSAAAAASSSSSSSSSSSSSSSSKK.....",
    ".....KKSSSSSSSSACCCCCCCCAAAAASSSAAAASSSSSSKKKSSSSSSSKK.......",
    ".......KKKKSSSKKAAAAAAAAAAASSSSSSSSSSSSSSK...KKKKKKK.........",
    "...........KKK..KAAAAAAAASSSSSSSSSSSSSKKK....................",
    ".................KKSSSSSSSSSKKKKKKKKKK.......................",
    "...................KKKSSSKKK.................................",
    "......................KKK...................................."
  ] };
  const rainbase = { x: -1, y: 18, rows: [
    "...............CCCCCC...............CCCAAAA...............B",
    "C............CCCCCCCCC.............CCCCAAAAS............SSB",
    "CC..........CCCCCCCCCCCC.........CCCCCAAAASSSB.........SSBB",
    "CCCC......CCCCCCCCCCCCCCC.......SCCCCAAAAASSSBA......SSSSBB",
    "CCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASSCCCAAAAASSSBBAAAAAASSSSBBB",
    "ACCCCCCCCCCCCCCCCCCCCCCCCCCAAAASSCCAAAAASSSSBBAAAAASSSSSBB.",
    "AACCCCCCCCCCCCCCCCCCCCCCCCAAAASSBAAAAAASSSSBBBAAASSSSSSBBB.",
    ".AAAAAAACCCCCCCCCCCCCCCCCAAAAASSBAAAAASSSSBBBAASSSSSSSBBBB.",
    ".SAAAAAAACCCCCCCCCCCCCCCAAAAASSSBAAAASSSSBBBBSSSSSSSBBBBB..",
    "..SSAAAAAAACCCCCCCCCCCAAAAAASSSBBAASSSSSBBBBSSSSSSSBBBBB...",
    "...SSSSSSSSSSAAAAAAAAAAAAAASSSBBBSSSSSSBBBBSSSSSBBBBBBB....",
    "....BSSSSSSSSAAAAAAAAAAAASSSSBBBSSSSSBBBBBBBBBBBBBBBB......",
    "......BBBBBBBBSAAAAAAAASSSSSBBBSSSSBBBBBB...BBBBBBB........",
    "..........BBB..SSSSSSSSSSSBBBBBBBBBBBBBB...................",
    "................SSSSSSSSBBBBBBBBBBBBB......................",
    "..................BBBBBBBBB................................",
    ".....................BBB..................................."
  ] };
  const puddle = { x: 1, y: 44, rows: [
    "..................KKKKKKKKKKKKKKKKKKK..................",
    "...........KKKKKKKdddddddddddddddddddKKKKKKK...........",
    ".......KKKKdddddddddnnnnnnnnndddddddddddddddKKKK.......",
    ".....KKdddddnnnnnnnnnnnnnnnnnnnnnnnnndddddddddddKK.....",
    "...KKddddnnnnnnnnWWWWWnnnnnnnnnnnnnnnnnnddddddddddKK...",
    "..KdddnnnnnWWWWWWnnnnnnnnnnnnnnnnnnnnnnnnnndddddddddK..",
    ".KdddnnnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndWdddddddK.",
    "KddddnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWdddddddddK",
    "KndddnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWWWdddddddddnK",
    "KnddddnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWWWWnnddddddddddnK",
    "KdnddddddnnnnnnnnnnnnnnnnnnnnnnnnnWWWnnnddddddddddddnQK",
    "KcdnddddddddcccnnnnnnnnnnnnnnnnnnnnnnddddddddddddddnQQK",
    "KccddndddddddddcccccnnnnnnnnnddddddddccccddddddddncQQQK",
    ".KcccnnnddddddddddddcccccddddddccccccddddddddddnccQQQK.",
    "..KccddnnnnndddddddddddddccccccddddddddddddnccccQQQQK..",
    "...KKddddddnnnnnnnddddddddddddddddddddddddddQQQQQQKK...",
    ".....KKdddddddddddnnnnnnnnnnnnnnnnnndcccccccQQQQKK.....",
    ".......KKKKddddddddddddddddddddddddcccccccccKKKK.......",
    "...........KKKKKKKdddddddddddddddddccKKKKKKK...........",
    "..................KKKKKKKKKKKKKKKKKKK.................."
  ] };
  const splash = { x: -9, y: -11, rows: [
    ".........Q.........",
    "........QdQ........",
    ".Q......QddQ.....Q.",
    "QdQ....QdddQ....QdQ",
    "QddQQ..QddddQ.QQddQ",
    ".QddnQQddnddQQdddQ.",
    ".QddnnQddnnddddndQ.",
    "..QdnnndnnndddnndQ.",
    "..QddnndnnnnnWndQ..",
    "..QddWWWnnnWWnndQ..",
    "...QdnnnWWWnnndQ...",
    "...QdddddddddddQ...",
    "....QQQQQQQQQQQ...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 60;
    const k=(t+23)%60,rain=pulse(k,4,13,44,54);
    paint(puddle);
    paint(cloud);
    stretch(rainbase,28,25,.91+.09*rain,rain);
    for(let i=0;i<3;i++){
      const age=k-10-i*4,v=age%13;
      if(age<0||age>38) continue;
      const x=12+16*i,y=[51,55,52][i];
      if(v<9){
        const u=y-22+v*2;
        stroke(x,u,x,u+5,3,"c");
        stroke(x,u+1,x,u+4,1,"n");
      }else stretch(splash,0,0,1,v===10?1:.62,x,y);
    }
    return canvas;
  };
})();
return rainshower_iso;
},
function(){
const schedulepin_iso = (() => {
  // 予定を確定　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    H: "#733828", b: "#2a56ae", c: "#258ee8", t: "#ffdab3",
    o: "#ff6b22", V: "#154336", N: "#206248", U: "#4db349",
    L: "#adec55", d: "#64ceff", J: "#aa5128", Q: "#0b5263"
  };
  const calendar = { x: -3, y: -10, rows: [
    "..............................................K.............",
    "............................................KKBKK...........",
    "...........................................KBBBBBK..........",
    "..........................................KBBBBBBKK.........",
    "..........................................KBBBBKKBKK........",
    ".........................................KBBBBKABBDKK.......",
    "........................................KBBBBBAAABDKKKK.....",
    ".......................................KBBBBBKAWABDKBBBKK...",
    ".......................................KBBBBKAAWABDKBDDBBK..",
    "....................................KKKBBBBKAAAWABDKDbbbDDK.",
    "...........KK...................KKKKBBBBBBBKDAAWABDKbdbbcQDK",
    "..........KBBKK..............KKKBBBBBBBBBBDKDDAWABDKdccccQDK",
    ".........KBBBBBKK........KKKKBBBBBBBBBBDDDbbKDAWABDKcccccQDK",
    "........KBBBBBKKBK...KKKKBBBBBBBBBBDDDDbbbdddKAWABDKQccccQDK",
    ".......KBBBBBKBBKKKKKBBBBBBBBBBBDDDbbbbdddcccKAAABDKQccccQDK",
    "......KBBBBBKAABDKBBBBBBBBBBDDDDbbbddddcccccQKAAABDKQccccQDK",
    "......KBBBBKAAABDKBBBBBBDDDDbbbbdddcccccccccQKDABDDKcccccQDK",
    ".....KBBBBKAAWABDKBBBDDDbbbbddddccccccccccccQKDDDDKQcccccQDK",
    "....KKBBBBAAAWABDKDDDbbbddddcccccccccccccccccKKDDKccccccQQDK",
    "...KBBBBBKDAAWABDKbbbdddcccccccccccccccccccccQcKKccccbbbQQDK",
    "...KBBBBBKDDAWABDKdddccccccccccccccccccccccccccccbbbbQQQADDK",
    "..KBBBBDDKKDAWABDKccccccccccccccccccccccccccccbbbQQQQWWCADDK",
    ".KBBBBBbbbdKAWABDKQcccccccccccccccccccccccbbbbQQQWWWWWWCADDK",
    "KBBBBBbdddcKAWABDKQccccccccccccccccccccbbbQQQQWWWWWWWWWCADDK",
    "KBBBBDbcccQKAAABDKQccccccccccccccccbbbbQQQWWSWWWWWWWWWWCADDK",
    "KBBBQcccccQKAABBDKccccccccccccccbbbQQQQWWWWWSWWWWWWWWWWCADDK",
    "KBBBQcccccQKDADDDQccccccccccbbbbQQQWWWWWWWWWSWWWWWWWWAACADDK",
    "KBBBQccccccKDDDDKcccccccbbbbQQQQWWWWWWWWWWWWSWWWWAAAAAACADDK",
    "KBBBQccccccQKDKKcccccbbbQQQQWWWSWWWWWWWWWWWWSWWAAAAAAWWCADDK",
    "KBBBQccccccccKcccbbbbQQQWWWWWWWSWWWWWWWWWWWWSWWAAWWWWWWCADDK",
    "KBBBQcccccccccbbbQQQQWWWWWWWWWWSWWWWWWWAAAWWSWWWWWWWWWWCADDK",
    "KBBBQcccccbbbbQQQWSWWWWWWWWWWWWSWWWAAAAAAAWWSWWWWWWWWWWCADDK",
    "KBBBQccbbbQQQQWWWWSWWWWWWWWWWWWSWWAAAAAWWWWWSWWWWWWWWWWCADDK",
    "KBBBQQbQQQWWWWWWWWSWWWWWWWWWAWWSWWAWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBQQQWWWWWWWWWWWSWWWWWAAAAAWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWAAAAAAAWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWAAAWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWAAWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWAAAAAAWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWAAAAAAWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWAAWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCADDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWCCCDDDK",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWWWWCCCCCCCDDK.",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWWWSWCCCCCCCDDDDK..",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWWWWCCSCCCCDDDDDDDK...",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWWWWWCCCCCCCDDDDDDDDDDK...",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSWWWCCCCCCCDDDDDDDDDDDKKK....",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWWWWSCCCCCCCDDDDDDDDDDKKKK.......",
    "KBBBDACWWWWWWWWWWWSWWWWWWWWWCCCSCCCDDDDDDDDDDDKKK...........",
    "KBBBDACWWWWWWWWWWWSWWWWWCCCCCCCCDDDDDDDDDDKKKK..............",
    "KBBBDACWWWWWWWWWWWSWWCCCCCCCDDDDDDDDDDDKKK..................",
    "KBBBDACWWWWWWWWWWCSCCCCCDDDDDDDDDDDKKKK.....................",
    "KBBBDACWWWWWWWCCCCCCCDDDDDDDDDDDKKK.........................",
    "KBBBDACWWWCCCCCCCDDDDDDDDDDDKKKK............................",
    "KBBBDACCCCCCCCDDDDDDDDDDKKKK................................",
    ".KBBDACCCCDDDDDDDDDDDKKK....................................",
    "..KBDDCDDDDDDDDDDKKKK.......................................",
    "...KBDDDDDDDDDKKK...........................................",
    "....KKDDDDKKKK..............................................",
    "......KKKK.................................................."
  ] };
  const knob = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKotoooKK...",
    "..KttttttoooK..",
    ".KttYYYttooooK.",
    ".KtYYYYYtooooK.",
    "KotYYYYYoooooJK",
    "KotYYYYYoooooJK",
    "KoooYYYoooooJJK",
    "KoooooooooooJHK",
    "KooooooooooJJHK",
    ".KoooooooJJJHK.",
    ".KJooooJJJHHHK.",
    "..KJJJJJHHHHK..",
    "...KHHHHHHHK...",
    "....KHoooHK....",
    "....KHHoHHK....",
    ".....KHHHK.....",
    ".....KHHHK.....",
    "......KHK......",
    ".......K......."
  ] };
  const tick = { x: 32, y: 19, rows: [
    ".....................KKKKK..",
    "....................KNLNNNK.",
    "...................KNLLLNNVK",
    "..................KVLLWUUNVK",
    "..................KULWLUNNVK",
    ".................KNLLWUUNNVK",
    "................KNLLWUUNNVVK",
    "...............KVLLWUUNNNVK.",
    "...............KULWLUNNNVVK.",
    "..............KNLLWUUNNVVK..",
    ".............KVLLWUUNNVVK...",
    "..KKKKK......KULWLUNNNVK....",
    ".KNLNNNK....KNLWLUUNNVVK....",
    "KVLLWNNNK..KVLLWUUNNVVK.....",
    "KUULLWNNNKKKULWLUNNNVK......",
    "KVUULLWLNNNNLWLUUNNVVK......",
    "KVNUULLWLNNLWLUUNNVVK.......",
    "KVVNUULLWLLLWUUNNNVK........",
    ".KVVNUUULWLWLUNNNVVK........",
    "..KVVNUUULWLUUNNVVK.........",
    "...KVVVNUULUUNNVVK..........",
    "....KVVVNUUUNNNVK...........",
    ".....KKVVNUNNNVVK...........",
    ".......KVVVVVVVK............",
    "........KVVVVVK.............",
    ".........KKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const k=(t+8)%60;
    const slide=pulse(k,3,9,48,52)+pulse(k,12,18,48,54)+pulse(k,21,27,48,56);
    const x=8+Math.round(13*slide),y=-Math.round(4*Math.abs(Math.sin(slide*Math.PI)));
    paint(calendar);
    paint(knob,x,17+y+Math.floor((x-28)*-.28));
    const check=pulse(k,28,33,45,51);
    if(check>0) stretch(tick,44,35,check,check);
    if(k>31&&k<38) star(53,25,2,"W");
    return canvas;
  };
})();
return schedulepin_iso;
},
function(){
const streak_iso = (() => {
  // 連続記録　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    o: "#ff6b22", j: "#482333"
  };
  const brazier = { x: -1, y: 22, rows: [
    ".............................................KKKKK.........",
    "..............KKKKK....................KKKKKKKKKKKK........",
    "........KKKKKKKKKKKK.KKKKKKKKKKKKKKKKKKKKKKKKDDDDDKK.......",
    ".......KKKKKKKDDDDDKKYYYYYYYYYYYYYYYYGKDDDDDDBBBBDDKK......",
    "......KKDDDDDDBBBBDDKGGGGGYYYYYYYGGGGKDDBBBBBBBBBBDKK......",
    ".....KKDDBBBBBBBBBBDKYYYYYYYYYKKKKKYYKDBBBBBBBBBBBBDKK.....",
    ".....KKDBBBBBBBBBBBBDKjjKKKKKKDDDDDKKDDBBBBBBBBBBBBDDKK....",
    "....KKDDBBBBBBBBBBBBDDKKDDDDDDBBBBDDKDBBBBBBBBBBBBBBDKK....",
    "....KKDBBBBBBBBBBBBBBDKDDBBBBBBBBBBDKBBBBBBBBBBBBBBDqDKK...",
    "...KKDBBBBBBBBBBBBBBDqKDBBBBBBBBBBBBDKBBBBEEBBBBBBqqqDKK...",
    "..KGKDBBBBBEEBBBBBBqqKDDBBBBBBBBBBBBDDKBEEBBEEBBqqqqqDKGK..",
    ".KGKDBBBBEEBBEEBBqqqqKDBBBBBBBBBBBBBBDKEBBBBBBEEqqqqDKYYGK.",
    ".KGKDDBEEBBBBBBEEqqqKDBBBBBBBBBBBBBBDqDKBBBBBDqEqqqqDKYYGK.",
    "KGYKDDDBBBBBBBDqEqqqKDBBBBBEEBBBBBBqqqDKBBDDDqEqqqqqDKYYYGK",
    "KGYKDDDDDBBDDDqEqqqKDBBBBEEBBEEBBqqqqqDKDDDDDqEqqqqqDKYYYGK",
    "KGYKDDDDDDDDDDqEqqqKDDBEEBBBBBBEEqqqqDKDDDDDqEqqqqqDKjYYYGK",
    "KHGKDDDDDDDDDqEqqqqKDDDBBBBBBBDqEqqqqDKDDDDDqqqqqqqDKjYYGHK",
    "KGGYKDDDDDDDDqqqqqqKDDDDDBBDDDqEqqqqqDKDDDDqqqqDDKKKjYYYGHK",
    "KGHGYKKDDDDDqqqqDDKKDDDDDDDDDDqEqqqqqDKKDDDDKKKKKjjYYYYGHHK",
    "KGYHGGYKKDDDDKKKKKjKDDDDDDDDDqEqqqqqDKjjKKKKjjjjjjYYYGGHHHK",
    ".KGYHHGGYKKKKjjjjjjjKDDDDDDDDqqqqqqqDKjjjjjjjjjYYYYGGHHHHK.",
    ".KGGYYHHGGYYYYYjjjjjjKKDDDDDqqqqDDKKKjjjjjjjYYYYYGGHHHHHHK.",
    ".KGGGGYYHHGGGYYYYYYYjjjKKDDDDKKKKKjjjjjYYYYYYYGGGHHOHHHHHK.",
    "..KGGGYGYYHHHGGGGYYYYYYYYKKKKYYYYYYYYYYYYYGGGGHHHOOHHHHHK..",
    "..KOGGGYYGGGGYHHHHGGGGGGGGYYYYYYYGGGGGGGGHHHHOOOOHHHHHHHK..",
    "...KOGGGGYYGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHOOOOOOOHHHHHHHK...",
    "....KOOGGGGYYGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOHHHHHHHHK....",
    ".....KOOOGGGGYYYYYGGGGGGGGGGGGGOOOOOOOOOOOOOHHHHHHHHHK.....",
    "......KKOOOOOOGGGGYYYYYYGGOOOOOOOOYYYYYYOHHHHHHHHHHKK......",
    "........KHOOOOOOOOOOOOOOYYYYYYYYYYOOOOHHHHHHHHHHHHK........",
    ".........KKHOOOOOOOOOOOOOOOOOOOOOOHHHHHHHOOOHHHHKK.........",
    "...........KKKHHHOOOOOOOOOOOHHHHHHHHHOOOOHHHHKKK...........",
    "..............KKKHHHHHOOOOOOOOOOOOOOOHHHHHKKK..............",
    ".................KKKKHHHHHHHHHHHHHHHHHKKKK.................",
    ".....................KKKKKKKKKKKKKKKKK....................."
  ] };
  const spark = { x: -8, y: 13, rows: [
    "........M........",
    "........MM.......",
    "........MMM......",
    "........MRMM.....",
    "........MRRM.....",
    ".......MRRRMM....",
    ".......MRRRRMM...",
    "......MMRRRRMM...",
    "..M...MRRRRRRM..M",
    "..MM.MMRRRRRRM.MM",
    "..MM.MMRoRRRRM.MM",
    ".MMMMMMoooRRRMMMM",
    ".MMRMMRoooRRMMMRM",
    ".MRRRMoooooRMMRRM",
    ".MRRRooooooRRRRRM",
    "MRRRRooooYooRRRRM",
    "MRRRooooYYooRRRMM",
    "MMRRooooYYoooRRMM",
    ".MRRoooYYYYooRRMM",
    ".MRRooYYYYYoRRMM.",
    "..MRooYYYYYoRMMM.",
    "..MRRooYYYYRRMM..",
    "...MRRRYYYoRMM...",
    "...MMMRYRoRMMM...",
    "....MMMMRRMMM....",
    "......MMMMMM.....",
    "........MM......."
  ] };
  const blaze = { x: 5, y: -1, rows: [
    ".................H............................",
    "................HMHH..........................",
    "................HMMMH.........................",
    "................HMMMMH........................",
    ".................HMoMMHH......................",
    ".................HMooMMMH.....................",
    ".................HMMooMMMHH...................",
    ".................HMMoooMMMMH..................",
    "..................HMoooooMMMH.................",
    "..................HMMoGoooMMMH................",
    "..................HMMoGGoooMMH................",
    ".................HMMooGGooooMMH.........H.....",
    "................HMMoooGGGooooMMH.......HMH....",
    "..............HHMMooooGGGGoooMMH......HMMH....",
    "...H.........HMMooooooGGGGooooMMH.....HMMMH...",
    "..HMH.......HMMoooooooGGYGGoooMMH....HMMoMH...",
    "..HMMH.....HMMoooooooGGGYGGooooMMH..HMMooMH...",
    "..HMMMH...HMMoooooooGGGYYGGGoooMMH.HMMoooMMH..",
    "..HMMMMH..HMMooooooGGGGYYGGGoooMMH.HMooooMMH..",
    ".HMMoMMMH.HMMoooooGGGGYYYGGGoooMMHHMMoooooMH..",
    ".HMMooMMMHHMMooooGGGGGYYYGGGoooMMHMMooooooMH..",
    ".HMMooooMMHHMooooGGGGYYYYYGGoooMHMMoooooooMMH.",
    ".HMMoooooMMHMMoooGGGGYYYYYGGoooMHMoooooGooMMH.",
    ".HMMooooooMMMMooGGGGYYYYYYGGooMMMoooooGGooMMH.",
    ".HMMoooooooMMMooGGGGYYYYWYGGooMMoooooGGGooMMMH",
    ".HMooooooooooMooGGGYYYYYWYGGooMMooooGGGGoooMMH",
    ".HMoooGoooooooooGGGYYYYWWWGGooMoooooGGGGoooMMH",
    "HMMoooGGGoooooooGGYYYYYWWWGGoooooooGGGGGoooMH.",
    "HMMooooGGGGoooooGGYYYYWWWWYGooooooGGGGGGoooMH.",
    "HMMooooGGGGGGooGGGYYYYWWWWYGGGGGGGGGGGGGooMH..",
    "HMMMoooGGGGGGGGGGGYYYWWWWWWYGGGGGGYGGGGoooMH..",
    ".HMMooooGGGGGGGGGGYYYWWWWWWYYGGGYYYGGGGooMMH..",
    ".HMMMoooGGGGGGGGGYYYWWWWWWWYYGYYYYGGGGoooMH...",
    "..HMMoooGGGGYYYGGYYYWWWWWWWYYYYYYYGGGoooMMH...",
    "..HMMMoooGGGGYYYYYYWWWWWWWWWYYYYYGGGoooMMH....",
    "...HMMoooGGGGGYYYYYWWWWWWWWWYYYYYGGGoooMMH....",
    "...HMMMoooGGGGYYYYWWWWWWWWWWYYYYGGGoooMMH.....",
    "....HMMoooooGGGYYYWWWWWWWWWYYYYYGGoooMMMH.....",
    "....HMMMoooooGGGYYYWWWWWWWYYYYYGoooMMMMH......",
    ".....HMMMMooooGGGGYYWWWWYYYYYGGooMMMMHH.......",
    ".....HMMMMMMooooGGGGYYWYYYYGGooMMMMHH.........",
    "......HHMMMMMMoooooooGYYYGGooMMMMHH...........",
    "........HHHMMMMMoooooooMMMMMMMMHH.............",
    "...........HHMMMMMMMMMMMMMMHHHH...............",
    ".............HHHMMMMMHHHHHH...................",
    "................HHHHH........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const k=(t+38)%72,merge=pulse(k,26,37,52,64);
    paint(brazier);
    for(let i=0;i<3;i++){
      const s=pulse(k,3+i*8,10+i*8,30,37);
      if(s>0) stretch(spark,0,35,1,s,28+Math.round((i-1)*15*(1-merge)),i===1?2:0);
    }
    if(merge>0){
      const shift=Math.round(2*Math.sin(t*.65));
      stretch(blaze,28,38,.5+.5*merge,merge,shift);
    }
    for(const [base,start] of [[10,33],[36,36],[18,43],[42,47]]){
      const age=k-start;
      if(age>=0&&age<12){
        const x=base+Math.round(Math.sin(age*.5)*4);
        disc("o",x,19-2*age,2);
        disc("Y",x,18-2*age,1);
      }
    }
    return canvas;
  };
})();
return streak_iso;
},
function(){
const cuttrack_iso = (() => {
  // 音声を切り出す　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", L: "#adec55", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const strip = { x: -5, y: -9, rows: [
    ".........................................................K.....",
    "......................................................KKKDKK...",
    "....................................................KKDDDDDDK..",
    ".................................................KKKDDDDDDDDDK.",
    "..............................................KKKDDDDDDDDDDDDDK",
    "............................................KKDDDDDDDDDDSSSBBDK",
    ".........................................KKKDDDDDDDDDDSSSSSBBDK",
    "......................................KKKDDDDDDDDDDSSSSSBBBBBDK",
    "....................................KKDDDDDDDDDDSSSSSSBBaaaBBDK",
    ".................................KKKDDDDDDDDDDSSSSSBBBaaaaaBBDK",
    "...............................KKDDDDDDDDDDSSSSSBBBaBaaaaaaBBDK",
    "............................KKKDDDDDDDDDSSSSSSBBaaaaBaaaaaaBBDK",
    ".........................KKKDDDDDDDDDDSSSSSBBBaaaaaaBaaaaaaBBDK",
    ".......................KKDDDDDDDDDDSSSSSBBBaaaaaaaaaBaaaaaaBBDK",
    "....................KKKDDDDDDDDDDSSSSSBBaaBaaaaaaaaaBaaaaaaBBDK",
    ".................KKKDDDDDDDDDDSSSSSBBBaaaaBaaaaaaaaaBaaaaaaBBDK",
    "...............KKDDDDDDDDDDSSSSSSBBaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "............KKKDDDDDDDDDDSSSSSBBBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    ".........KKKDDDDDDDDDDSSSSSBBBaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    ".......KKDDDDDDDDDDSSSSSSBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "....KKKDDDDDDDDDDSSSSSBBBaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "...KDDDDDDDDDDSSSSSBBBBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "..KDDDDDDDDSSSSSSBBaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaQQQBBDK",
    ".KDDDDDDDSSSSSBBBaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaQQaaaBBDK",
    ".KDDDDSSSSSBBBaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaQBQaaaaaBBDK",
    "KDDDDDSSSBBaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaQQQaBaaaaaaBBDK",
    "KDDDBBBBBaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaQQaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBQQQaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaQQBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaQQaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaQQQaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBQQaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaQQBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaQQQaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBaaQQaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaaaaBQQaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaBBDK",
    "KDDDBBaaaaaaBaaaaaaQQQBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBBBDDK.",
    "KDDDBBaaaaaaBaaaaQQaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaBBDDDDDK.",
    "KDDDBBaaaaaaBaQQQaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaBBBDDDDDDK..",
    "KDDDBBaaaaaQBQaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaBBBDDDDDDDDK...",
    "KDDDBBaaaQQaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaBBDDDDDDDDKKK....",
    "KDDDBBQQQaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaaaBBBBDDDDDDDDKK.......",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaaaBBBDDDDDDDDKKK.........",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaaaaBBDDDDDDDDKKK............",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBaaBBBDDDDDDDDKK...............",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaaaBBBDDDDDDDDKKK.................",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaaaaBBBDDDDDDDKKK....................",
    "KDDDBBaaaaaaBaaaaaaaaaBaaaaBBBDDDDDDDDKK.......................",
    "KDDDBBaaaaaaBaaaaaaaaaBaaBBDDDDDDDDKKK.........................",
    "KDDDBBaaaaaaBaaaaaaaaaBBBDDDDDDDDKK............................",
    "KDDDBBaaaaaaBaaaaaaBBBDDDDDDDDKKK..............................",
    "KDDDBBaaaaaaBaaaaBBDDDDDDDDKKK.................................",
    "KDDDBBaaaaaaBaBBBDDDDDDDDKK....................................",
    "KDDDBBaaaaaBBBDDDDDDDDKKK......................................",
    "KDDDBBaaaBBDDDDDDDDKKK.........................................",
    "KDDDBBBBBDDDDDDDDKK............................................",
    "KDDDBBDDDDDDDDKKK..............................................",
    ".KDDDDDDDDDKKK.................................................",
    "..KDDDDDDKK....................................................",
    "...KKDKKK......................................................",
    ".....K........................................................."
  ] };
  const grip = { x: -5, y: 1, rows: [
    "........K..",
    "......KKHK.",
    "...KKKYOHK.",
    "..KYYYGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOYHK",
    ".KHYYGYYYHK",
    ".KHYYYYYGHK",
    "KYYYYYGGGHK",
    "KYYGGGGGGHK",
    "KGGGGGJGGHK",
    "KGGJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGFJGGHK",
    "KGFJGGGGGHK",
    "KGGGGGGGGHK",
    "KGGGGGGGHHK",
    "KGGGGGHHHK.",
    "KGGHHHGOHK.",
    "KHHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGGOHK.",
    ".KHYYGOOHK.",
    ".KHOOOOOHK.",
    ".KHOOOHHK..",
    ".KHHHHKK...",
    ".KHKKK.....",
    "..K........"
  ] };
  const headmark = { x: -5, y: 0, rows: [
    ".KKKKKKKKK.",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBWWWWWWWBK",
    "KBBWWWWWBBK",
    ".KBBWWWWBK.",
    "..KBWWWBK..",
    "..KBBWBBK..",
    "...KBBBK...",
    "....KBK....",
    ".....K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 17, 1, 1);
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
    const t = frame % 66;
    const trim=pulse(t,3,18,50,62);
    const left=Math.round(3+trim*11),right=Math.round(51-trim*11);
    const slope=x=>Math.floor((x-27)*-.38);
    paint(strip);
    const heights=[2,4,7,3,10,6,2,4,6,11,8,4,7,10,5,3,7,4,5,9,3,5,2];
    for(let i=0;i<heights.length;i++){
      const x=5+i*2,h=heights[i],y=23+slope(x);
      const inside=x>left&&x<right&&t>=18&&t<54;
      stroke(x,y-h,x,y+h,1,inside?"L":"d");
      dot(x,y-h,inside?"Y":"n");
    }
    if(t>=19&&t<=50){
      const x=15+Math.round(24*(t-19)/31),y=slope(x);
      stroke(x,6+y,x,35+y,2,"W");
      paint(headmark,x,y);
    }
    paint(grip,left,slope(left));
    paint(grip,right,slope(right));
    return canvas;
  };
})();
return cuttrack_iso;
}
]);
