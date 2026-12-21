window.pixelBatch("721-iso",[
function(){
const shogiplayer_iso = (() => {
  // 盤上の棋士　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", f: "#49266a"
  };
  const sage = { x: -3, y: -1, rows: [
    "...........KKKKKKK.........................",
    "........KKKKKKKKKKKKK......................",
    ".......KKKKCWWCCCCKKKK.....................",
    "......KKWWWWWWWWWWCCAKK....................",
    ".....KKWWWWWWWWWWCCCAAKK...................",
    "....KKWWWWWWWWWWWCCCCAAKKKKK...............",
    "...KKCWWWWWWWWWWCCCCCCCCKKKKKKK............",
    "..KKCCWWWWWWWWWWWWWWWWWCCCCCKKKK...........",
    "..KKCCWWWWWWWWWWWWWWWWWWWCCCCCAKKK.........",
    "..KKCCCCCWWWWWWWWWWWWWCCCCCCCCCAKKK........",
    "..KKACCWWWWWWWWCCCCCCWWWCCCCCCAAAAKK.......",
    "..KKAAWWWWWWWCCCWWWWWCCCCCCCCCCCAAAKK......",
    "...KKCWWWWWCCWWWCCCCCCCCCCCCCCCCCCAAKK.....",
    "...KKCWWWWCWWCCCCCCCCCCCCCCAAAACCCCCKK.....",
    "..KKCCWWCCWCCCCCWCCCCCCCCAAAAAAAAAAAAKK....",
    "..KKCCCCWWCCCCWWCCCCCCCAAAAAttAAAAAAAAKK...",
    ".KKACCCWCCCCWWCCCCCCCAAAAAttttttAAAAAAKK...",
    ".KKACCCCCCWWCCCCCCCAAAAtttttttttttADDAAKK..",
    ".KKAACCCCWCCCCCCCCAAADDDDDtttttttDDDDDDKK..",
    ".KKACCCCCCCCCCCCCAADDDDDDDDDDtttDDDDDDDDKK.",
    "KKAAAAACCCCCCCCAAAADDDDDDDDDDttttDDttDDtKK.",
    "KKAAAAAAACCCCCAAAAADDDDtDDDDDtttttttttttKK.",
    "KKAAAAAAAAAAAsAAAAAAtttttttttttttttKKtttKK.",
    ".KKAAAAAAAAAttAAAAAttttKKKttttttttKKWKttKK.",
    ".KKAAAAAAAstttAAAAAtttKKWWKtttttttKKKKttKK.",
    ".KKSAAAAAAttttttAAttttKKWWKtttttttKDDKttKK.",
    ".KKSAAAAAstttttttsttttKKKKKttstttttKKttsKK.",
    "..KKSSAAAstttttttsttttKDDDKttsssttttPPPsKK.",
    "...KKSSSAsstttttsstPPPPPKKttttttttttPPPKK..",
    "...KKSSSSSsstttssstPPPPPtttttttttHtttssKK..",
    "....KKSSSSssssssssstttttttttHHttHtttssKK...",
    ".....KKSSSSSsssSssssttttttttttHHtttssKK....",
    "....KKiKBSSSSSSSSssssstttttttttttsssKfKK...",
    "...KKiiiKKBBBBBBBBBssssssstttsssssKKgffKK..",
    "...KKiiiiiKKBBBBBBBBBsssssssssssKKggggfKK..",
    "..KKiiiiiiiiKKKBBBBBBBBBBBKKKKKKigggggfKK..",
    "..KKiiiiiiiiiiiKKKKKKKKKKKChCCCiChggggfKK..",
    ".KKiiiiiiiiiiiihhhhgihCCCCCCCCCihhgggfffKK.",
    ".KKiiiiiiiiiiiihhhhghihCCCCCCCiChhhggfffKK.",
    ".KKiiiiiiiiiiihhhhhghhihCCCCCCihhhgggfffKK.",
    ".KKiiiiiiiiiihhKKKKKKKhiiCCCCiChgggggfffKK.",
    ".KKhiiiiiiiihhKFFFFFttKhhihCiChggJJgffffKK.",
    ".KKhhiiiiiihhKFFFFFFtttKJhihiJJJJGGJffffKK.",
    ".KKhhhhhhhhhKFFFFFFFtttsKGJJJGGGGJJJJffffKK",
    "..KKhhhhhhhhKFFFFFFFttssKJGGGJJJJJJJfffffKK",
    "..KKhhhhhhhKttFFFFttttssHKJJJJJJJJJffffffKK",
    "...KKhhhhhhhKttssssssssHKJJJJJJJJffffffffKK",
    "...KKgghhhggKstttttsssHHKJJJJgggfffffffKKK.",
    "..KKhKgggggggKssssssHHHKgggggggffffffKKKK..",
    ".KKhiiKKggggggKHHHHHHHKfffffggfffffKKfK....",
    ".KKiiiCCKKKKKKKKKKKKKKfffffffffffKKffK.....",
    "KKhiCCCCCCCCAAAKKKKKfffffffffffKKffffK.....",
    "KKhCCCCCCCCCCCAShgggKKKKKffffKKfffffK......",
    "KKCCCCCCCCCAAAASSggffKgggKKKKffffffK.......",
    "KKACCCCCCAAAAASSBgffKgggggffffffffK........",
    "KKAAAAAAAAAASSSBBfffKgffffffffffKK.........",
    ".KKSAAAAASSSSSBBfffKffffffffffKK...........",
    "..KKSSSSSSSBBBBffKKffffffffKKK.............",
    "...KKKBBBBBBBfKKKKKKKKKKKKK................",
    "....KKKKKKKKKKKKK..........................",
    "......KKKKKKKK............................."
  ] };
  const board = { x: 21, y: 30, rows: [
    ".....................KKK...................",
    "...................KKOOOKK.................",
    ".................KKOOIIIOOKK...............",
    "...............KKOOOIIIIIOOOKK.............",
    ".............KKOOIIIOOIOOIIIOOKK...........",
    "...........KKOOOIIIIIOOOIIIIIOOOKK.........",
    ".........KKOOIIIOOIOOIIIOOIOOIIIOOKK.......",
    ".......KKOOOIIIIIOOOIIIIIOOOIIIIIOOOKK.....",
    ".....KKOOIIIOOIOOIIIOOIOOIIIOOIOOIIIOOKK...",
    "...KKOOOIIIIIOOOIIIIIOOOIIIIIOOOIIIIIOOOKK.",
    "..KFFIIIOOIOOIIIOOIOOIIIOOIOOIIIOOIOOIIIFFK",
    "..KJJFFIIOOOIIIIIOOOIIIIIOOOIIIIIOOOIIFFOOK",
    "..KJJJJFFIIIOOIOOIIIOOIOOIIIOOIOOIIIFFOOOOK",
    "..KJJJJJJFFIIOOOIIIIIOOOIIIIIOOOIIFFOOOOOOK",
    "..KJJJJJJJJFFIIIOOIOOIIIOOIOOIIIFFOOOOOOOOK",
    "..KJJJJJJJJJJFFIIOOOIIIIIOOOIIFFOOOOOOOOOOK",
    "..KJJOJJJJJJJJJFFIIIOOIOOIIIFFOOOOOOOOOOOOK",
    "..KJJJOOJJJJJJJJJFFIIOOOIIFFOOOOOOOOOOOOOOK",
    ".KKJJJJJOOJJJJJJJJJFFIIIFFOOOOOOOOOOOOOOOOK",
    "KKKHHJJJJJOOJJJJJJJJJFFFOOOOOOOOOOOOOOOOHHK",
    "KKKHHHHJJJJJOOJJJJJJJJTOOOOOOOOOOOOOOOHHHHK",
    "KKKKKHHHHJJJJJOOJJJJJJTOOOOOOOOOOOOOHHHHKKK",
    "KKKJIKKHHHHJJJJJOOJJJJTOOOOOOOOOOOHHHHKKOHK",
    "KKKJOOOKKHHHHJJJJJOOJJTOOOOOOOOOHHHHKKOJJHK",
    ".KKKOOOJJKKHHHHJJJJJOOTOOOOOOOHHHHKKOOOJJK.",
    "..KKKKKKKKKKKHHHHJJJJJTOOOOOHHHHKK..KKKKK..",
    "...KKKKKKK...KKHHHHJJJTOOOHHHHKK...........",
    "....KKKKK......KKHHHHJTOHHHHKK.............",
    ".................KKHHHHHHHKKK..............",
    "..................KKKHHHKKHKK..............",
    "..................KKJKKKJJHKK..............",
    "...................KKOOOJJKK...............",
    "....................KKKKKKK................",
    ".....................KKKKK................."
  ] };
  const arm = { x: 14, y: 28, rows: [
    "...............KKK.........",
    "............KKKfffKKKK.....",
    "..........KKffiiihCCCfKKK..",
    ".......KKKfhiWWiiiCCCBfffK.",
    "....KKKhhiiWWiiiiiCCCBfffK.",
    "..KKhhiiiWWiiiiiiiCCCCBffK.",
    ".KhhiiiWWiiiiiiiiiiCCCBffK.",
    ".KiiiiiiiiiiiiiiiiiCCCBffK.",
    ".KhiiiiiiiiiiiiiiiiCCCBffK.",
    ".KhhiiiiiiiiiiiiiihCCCCBffK",
    ".KfhhiiiiiiiiiihhhhhCCCBffK",
    "KffhhhiiihhhhhhhhhhhCCCBffK",
    "KffhhhhhhhhhhhhhhhhhCCCBffK",
    "KffhhhhhhhhhhhhhhhhhCCCCBfK",
    "KffhhhhhhhhhhhhhhhhhhCCCBfK",
    "KffffhhhhhhhhhhhhhhffCCCffK",
    ".KffffffhhhhhhhhhfffffffKK.",
    "..KfffffffffhhhffffffKKK...",
    "...KfffffffffffffKKKK......",
    "....KKKKffffffKKK..........",
    "........KKKKKK............."
  ] };
  const piece = { x: 37, y: 33, rows: [
    "........KK.....",
    "......KKTIK....",
    "....KKTIFFIKK..",
    "..KKFFFFIIFFTK.",
    ".KFFIIIIIIIIFTK",
    ".KTIIIIIIIIITTK",
    ".KIIIIIIIIIITHK",
    "KTIIIIIIIIITTHK",
    "KIIIIIIIIIITHK.",
    "KTTTTIIIIITTHK.",
    "KHHHTTTTTTTHK..",
    "KHHHHHHHTTTHK..",
    ".KKKHHHHHHHK...",
    "....KKKKHHHK...",
    "........KKK...."
  ] };
  const hand = { x: 32, y: 28, rows: [
    "....KKKKKKK.......",
    "..KKFFFFFttKK.....",
    ".KFFFFFsssstsK....",
    "KtFFFFHttsssssKK..",
    "KFFFttssstttssssK.",
    "KtFtttttssssttssHK",
    "KttHttttttssstssHK",
    "KstHHHtttttsHtssHK",
    ".KssHHHHttssHtssHK",
    "..KKHHHHHHHHHsssHK",
    "....KKKKHHHHHHHHHK",
    "........KKKKKHHHK.",
    ".............KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 60;
    const lift=pulse(t,2,14,20,24),reach=pulse(t,27,36,44,59);
    const h=Math.round(8*lift),u=Math.round(3*lift-9*reach),y=-h-Math.round(4*reach);
    paint(sage);
    paint(board,-2,-1);
    turn(arm,23,35,(-.36*lift-.21*reach)*180/Math.PI,Math.round(u/2)-1,Math.round(y*.48)+5,true);
    paint(piece,Math.round(3*lift)-2,-h-1);
    paint(hand,u,y+3);
    if(t>=24&&t<=27){
      const i=t-24;
      stroke(49+i,37-i,52+i,34-i,2,"G");
      stroke(50+i,40,53+i,40,2,"Y");
    }
    return canvas;
  };
})();
return shogiplayer_iso;
},
function(){
const chimneyimp_iso = (() => {
  // レンガの煙突ぼうや　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", O: "#ca7026",
    H: "#733828", q: "#363047", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const boots = { x: 2, y: 36, rows: [
    ".....................KKKKKKKK.........",
    "....................KDDBBBBDDK........",
    "....................KDDBBBBDDK........",
    "..KKKKKKKK..........KDDBBBBDDK........",
    ".KDDBBBBDDK.........KDDBBBBDDK........",
    ".KDDBBBBDDK.........KDDBBBBDDK........",
    ".KDDBBBBDDK.........KDDBBBBDDKKKK.....",
    ".KDDBBBBDDK.........KDDBSSSSSSBBBKK...",
    ".KDDBBBBDDK.........KDSSSSSSSSSBBBDK..",
    ".KDDBBBBDDKKKK......KSSSSSSSSSSSSBDDK.",
    ".KDDBSSSSSSBBBKK...KBSSSSSSSSSBBBBDDqK",
    ".KDSSSSSSSSSBBBDK..KBBSSSSSSBBBBBDDDqK",
    ".KSSSSSSSSSSSSBDDK.KBBBBBBBBBBBBDDDqqK",
    "KBSSSSSSSSSBBBBDDqK.KDBBBBBBBDDDDqqqK.",
    "KBBSSSSSSBBBBBDDDqK..KDDDDDDDDDqqqqK..",
    "KBBBBBBBBBBBBDDDqqK...KKqqqqqqqqqKK...",
    ".KDBBBBBBBDDDDqqqK......KKKKKKKKK.....",
    "..KDDDDDDDDDqqqqK.....................",
    "...KKqqqqqqqqqKK......................",
    ".....KKKKKKKKK........................"
  ] };
  const brick = { x: -3, y: -2, rows: [
    "....................KK......................",
    "..................KKKKKK....................",
    "................KKKKTTKKKK..................",
    "..............KKKKTTIITTKKKK................",
    "............KKKKTTIITTIITTKKKK..............",
    "..........KKKKTTIITTHHTTIITTKKKK............",
    "........KKKKTTIITTHHHHHHTTIIHTKKKK..........",
    "......KKKKTIIITTHHHHKKHHHHHHIITTKKKK........",
    "....KKKKTIITHTHHHHKKKKKKHHHHTTIITTKKKK......",
    "..KKKKTIITTTHHHHKKKKKKKKKKHHHHTTIITTKKKK....",
    ".KKKTIITTTHHHHKHHKKKKKKKKKKKHHHHTTIITTKKKK..",
    "KKIIITTTHHHHKKKKKKKKKKKKKKKKKKHHHHTTIITTKKK.",
    "KKJIITTTTHKKKKKKKKKKKKKKKKKKKKKKHHHHTTIIIIKK",
    "KKJTTIITTTTKKKKKKKKKKKKKKKKKKKKKKKTTTTIITOKK",
    "KKJJJTTIITTTTKKKKKKKKKKKKKKKKKKKTTTTIITTOOKK",
    "KKJJJJJTTIITTTTKKKKKKKKKKKKKKKTTTTIITTOOOOKK",
    "KKJJJJJJJTTIHTTTTKKKKKKKKKKKTTTTIITTOOOOOOKK",
    "KKHJJJJJJJJTHIITTTTKKKKKKKTTTTHITTOOOOOOOOKK",
    "KKHHHJJJJJJJHTTIITTTTKKKTTTTIIHTOOOOOOOOHHKK",
    ".KKHHHHJJJJJHJJTTIITTTTTTTIITTHOOOOOOOHHHHKK",
    "..KKKHHHHJJJHJJJJTTIITTTIITTOOHOOOOOHHHHKKK.",
    "...KKKKHHHHJHJJJJJJTTIIITTOOOOHOOOHHHHKKKK..",
    "....KJJKKHHHHJJJJJJJJTTTOOOOOOHOHKHHKKOK....",
    "....KHHJJKKHHHHJJJJJJJTOOOOOOOHKKWKKOOHK....",
    "....KTTHHJJKKHHHHJJJJJTOOOOOHHKWWWWWKHTK....",
    "....KJJTHHHJJKKHHHKKKKKOOOHHHKWWWWWWWKOK....",
    "....KJJJHOTHHHJKKKWWWWWKHHHHKKWWWWWKWKOK....",
    "....KJJJHOJTTHHJKWWWWWWWKHKKKWWWWWKKKWKK....",
    "....KJJJHOJJJTTKWWWWWCCCWKOOKWWWWKKKWKKK....",
    "....KJJJHOJJJJKWWWWWCKKKCWKHKWWWWKKKKKKK....",
    "....KHHJHJJJJJKWWWWCKKKWWCKTKWWWWKKKKKKK....",
    "....KTTHHJJJJJKWWWWCKKKWWCKOKWWWWKKKKKKK....",
    "....KJJTTHHJJJKWWWCKKKKKKKCKHKWWWKKKKKKK....",
    "....KJJJJTTHHJKWWWCKKKKKKKCKHKWWWWKKKKOK....",
    "....KJJJJJJTTHKWWWCKKKKKKKCKHOKKKKKKKOOK....",
    "....KJJJJJJJJHKWWWWCKKKKKCKOKKTTTTTOOKKK....",
    "....KJJJJJJJJHOKWWWCKKKKKCKKTTTTTTKKKKKKK...",
    "....KHHJJJJJJHOJKWWWCKKKCKTKTTTTTKKDDDDKKK..",
    "....KTTHHJJJJPPPPPPWWCCCKTKOTTTTKKKKKKKDKKK.",
    "....KJJTHHHJJPPPPPPKKKKKHOKOTTTTKKKKKKKDKKK.",
    "....KJJJHOTHHHJJJJJJJJIOHOKOOOOOKKKKKKKKKKK.",
    "....KJJJHOJTTHHJJJJJJJIOHOOKOOOOOKKKKKKKKK..",
    "....KJJJHOJJJTTHHJJJJJIOHOOKJJJJJJKKKKKKK...",
    "....KJJJHOJJJJJTTHHJJJIOHOHHKKHHHHHHHKKK....",
    "....KJJJHJJJJJJJJTHHHJIOHHTTHOKKKKKKKOOK....",
    "....KHHJJJJJJJJJJJHOTHHHTTOOHOOOOOOOOOHK....",
    "....KHHHHJJJJJJJJJHOJTTTOOOOHOOOOOOOHHHK....",
    ".....KKHHHHJJJJJJJHOJJIOOOOOHOOOOOHHHHK.....",
    ".......KKHHHHJJJJJHOJJIOOOOOHOOOHHHHKK......",
    ".........KKHHHHJJJHJJJIOOOOOOOHHHHKK........",
    "...........KKHHHHJJJJJIOOOOOHHHHKK..........",
    ".............KKHHHHJJJIOOOHHHHKK............",
    "...............KKHHHHJIOHHHHKK..............",
    ".................KKHHHHHHHKK................",
    "...................KKHHHKK..................",
    ".....................KKK...................."
  ] };
  const puff = { x: -11, y: -12, rows: [
    ".......BBBBBBBBB.......",
    "......BWWWWWWWWCB......",
    ".....BWWWWWWWWWWCB.....",
    "....BBWWWWWWWWWWWBB....",
    "...BWWWWWWWWWWWWWWCB...",
    "..BWWWWWWWCCCCCWWWWCB..",
    ".BWWWWWWCBBBBBCCCWWWCB.",
    ".BCWWWWCB.....BCCCWWCB.",
    ".BCWWWCB.......BCCCWBB.",
    ".BWWWWB.........BCCWWB.",
    "BWWWWCB.........BCCCWCB",
    "BWWWWCB.........BCCCWCB",
    "BWWWWCB.........BCCCWCB",
    "BCWWWCB.........BCCCWBB",
    "BCCWWCB.........BCCCCBB",
    ".BCWWCB.........BCCCCB.",
    ".BWWWCCB.......BCCCCCB.",
    ".BCWWWCCB.....BCCCCCBB.",
    ".BCCCWCCCBBBBBCCCCCCBB.",
    "..BCCCWCCCCCCCCCCCCBB..",
    "...BCCBWCCCCCCCCCBBB...",
    "....BBCCCWCCCCCCBBB....",
    ".....BCCCCCBCCCBBB.....",
    "......BBBBBBBBBBB......",
    ".......BBBBBBBBB......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const push=pulse(t,2,10,11,15)+pulse(t,20,26,27,31);
    const pop=pulse(t,11,14,15,20)+pulse(t,27,30,31,36);
    paint(boots);
    stretch(brick,18,44,1+.07*push,1-.12*push+.055*pop,-Math.round(pop),0);
    for(const start of [12,28]){
      const f=((t-start+60)%60)/29;
      if(f>=1)continue;
      const size=(.18+Math.min(.82,f*2.3))*(start===12?1:.68)*Math.min(1,(1-f)*5);
      const x=Math.round(36+15*Math.sin(f*1.86));
      const y=Math.round(37-33*f**1.6);
      stretch(puff,0,0,size*.8,size,x,y);
    }
    return canvas;
  };
})();
return chimneyimp_iso;
},
function(){
const wildebeest_iso = (() => {
  // 草原のヌー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", q: "#363047",
    w: "#dec0a1", y: "#9b7d71", J: "#aa5128", k: "#63515a"
  };
  const bull = { x: 0, y: 5, rows: [
    "...........................K......KK.............",
    "..........................KqK...KKqqK............",
    ".........................KqqKKKKqqqqK............",
    ".....................K..KqqqKqqqqqqqqKKKK........",
    "....................KqKKqqqqqqqqqqqqqqqqqKKK.....",
    "...................KqqqqqqyyyyyyyqqqqqqqqqqqK....",
    "...................KqqqwwwwwwwwwyyyyqqqqqqqqK....",
    "..................KqqwwwwwwwwwwwwyyyyyqqqqqqK....",
    "..................KywwwwwwwwwwwwwwyyyyykqqqqK....",
    ".................KwwwwwwwwwwwwwwwwyyyyykkqqqK....",
    "................KywwwwwyyyywDDDwDwyyyyyykkqqqK...",
    "..............KKqwwwyyykkkwDDDyDywyyyyyykkqqqK...",
    "............KKqqwyyyyykkkwyDDDyDyyyyyyyykkkqqK...",
    ".........KKKyqyyyykkkwkkkyDDDyDyyyyyyyyykkkDqK...",
    "........KkwwyyyywkkkykkkyyDDDDyyyyyyyyyykkkkqK...",
    "......KKwwwyyywwykkkykkkyDDDyDyyyyyyyyyykkkkK....",
    ".....KkwwwyywwyykkkykkkyyDDDyDyyyyyyyyyykkkkDK...",
    "....KkwwwwwwyyykkkyykkkyDDDDyDyyyyyyyyykkkkkDK...",
    "...KkywwwwyyyyykkkyykkkyDDDDyDyyyyyyyyykkkkDDK...",
    "..KDkwwwyyyyyyykkkyyykkyyDDDyDyyyyyyyykkkkkDDK...",
    "..KDywwyyyyyyyyykkyyykkyyDDDyyyyyyyyykkkkkkDDK...",
    "..KDywwwyyyyyyyykkyyykkyyyDDyykyyyyykkkkkkDDDK...",
    "..KDyywyyyyyyyyykkyyykkyyyDDykkDyyykkkkkkDDDDK...",
    "..KDyyyyyyyyyyyykkyyykkyyyDDkkkDyykkkkkkkDDDK....",
    "..KDyyyyyyyyyyyyykyyykkyyyyDkkkDykkkkkkkDDDDK....",
    "..KDyyyyyyyyyyyyykyyyykyyyyDkkkDkkkkkkkDDDDDK....",
    "..KDkyyyyyyyyyyyykyyyykyyykkkkDDkkkkkkDDDDDDK....",
    "..KDkkyyyyyyyyyyyyyyyykyykkkkDDDkkkkDDDDDDkDK....",
    "..KDqkkkyyyyyyyyyyyyyykkkkkkDDDDkkkDDDDDDDkDK....",
    "..KDqqkkkkyyyyyyyyyykkkkkkkDDDDkkDDDDDDDDkkDK....",
    "..KqqqqkDkkkkkkkkkkkkkkkkDDDDDDDDDDDDDDDkkkDK....",
    "..KqqqqqyykkkkkkkkkkkkkDDDDDDDDDDDDDDDkkkkkDK....",
    ".KqqqqqDyyyDkkkkkkkkDDDDDDDDDDDDDDDDKDkkkkkDK....",
    ".KqqqqqDyyykkDDDDDDDDDDDDDDDDDDDDKKKKDkkkkkDK....",
    ".KqqqqDDyyykkDKKKDDDDDkkDDKKKKKKK...KDkkkkkDK....",
    "KqqqqqKyyyykkDK.KDkkkkkkDK..........KDkkkkkDK....",
    "KqqqqKDyyyykkDK.KkkkkkkDDK..........KDkkkkkDK....",
    "KqqKKKDyyykkDDKKDkkkkkkDK...........KDkkkkkDK....",
    ".KK..KDyyykkDK.KkkkkkkDDK...........KDkkkkkDK....",
    ".....KDyyykkDKKDkkkkkkDK............KDkkkkkDK....",
    ".....KDyyyykkKKDkkkkkkDK............KDkkkBBBKKK..",
    ".....KDKKKKKKKKDkkkkkkDK............KDBBBBBBBDDK.",
    ".....KKqqqqqqqKDDkkkkkkKKK..........KBBBBBBBBDDqK",
    ".....KKqqBBBBqqKDkkDDDDDDDK.........KBBBBBBBDDDqK",
    ".....KKqqqqqqBqqKDDDDDDDDDqK........KDDDDDDDDDqqK",
    ".....KKqqqqqqqBqKDDDDDDDDqqqK........KqDDDDqqqqK.",
    ".....KKqqqqqqqqBqKDDDDDqqqqK..........KKKqqqKKK..",
    ".....KKqqqqqqqqqqqKqqqqqqqK..............KKK.....",
    ".....KKqqqqqqqqqqqKDDDKKKK.......................",
    ".....KKqqqqqqqqqqKKKKK...........................",
    "......KKKKKKKKKKKK...............................",
    ".......KKKKKKKKKK................................"
  ] };
  const leg = { x: 24, y: 23, rows: [
    "....KKKKK.......",
    "...KyyyykK......",
    "..KyyyyyykK.....",
    ".KyyyyyyykkK....",
    ".KyyyyyyykkK....",
    "KyyyyyyyykkDK...",
    "KyyyykkkykkDK...",
    "KyyyyyykkkkDK...",
    "KyyDyyykkDkDK...",
    "KkyDyyykkDkDK...",
    "KkkDyyyykkDDK...",
    "KkkDyyyykkDDK...",
    ".KkDDyyykkDK....",
    ".KDkDyyykkDK....",
    "..KDDyyyykkK....",
    "...KDyyyykkDK...",
    "...KDDyyykkDK...",
    "....KDyyykkDK...",
    "....KDyyykkDK...",
    "....KyyyykkDK...",
    "...KDyyyykkDK...",
    "...KDyyykkDDK...",
    "...KDyyykkDK....",
    "...KyyyykkDK....",
    "..KDyyyqqqqK....",
    "..KqqqqqqqqqK...",
    "..KqqBBBBBqqqK..",
    "..KqqqqqqqBqqK..",
    "..KqqqqqqqqBqqK.",
    "..KqqqqqqqqqqqqK",
    "..KqqqqqqqqqqqqK",
    "..KqqqqqqqqqqqK.",
    "...KKKKKKKKKKK.."
  ] };
  const mask = { x: 22, y: -2, rows: [
    "..K.....................................",
    ".KKK....................................",
    "KKDKK...................................",
    "KKDDKK............................K.....",
    "KKDDKK...........................KKK....",
    "KKDSDKK.........................KKDKK...",
    "KKDSSDKK..........KKK..........KKDAKK...",
    "KKDDCSKKKKK...KKKKKKKKKKK....KKKKAAKK...",
    "KKDDSCSDKKKKKKKKKKDDDKKKKKKKKKKDDAAKK...",
    "KKDDDSCSDDDKKKDDDDDDDDDDDKKKKDDAAADKK...",
    "KKDDDSSCSSSDDDDDDDDDDDDDDDDAAAAAAADKK...",
    ".KKDDDSSCCSSSSSSSSSDDDDDDAAAAAAAAAKK....",
    "..KKDDSSSSCCCSSSBBBBBDDDDDAAAAAAADKK....",
    "..KKDDDDSSSSSSBBDDDDDBBBBDDDAAADDKK.....",
    "...KKDDDDDDSBBDDDDDDDDDDDDDDDDDDDKK.....",
    ".KKKkKDDDDBBDDDDDDDDDKKKDDDDDDKKKDK.....",
    "KkkkkkKKDDDDDDDDDDKKKDDwKKKKKKDDDkK.....",
    ".KkwkkkkKKKDDDKKKKDDDDDDwwwwwyKKkkK.....",
    "..KkwwkkkkyKKKwwDDDDDDDwwwwwwKWWKkDK....",
    "...KkkwwkkyywwwwwwwKKywwwwwwwKKKKDDK....",
    "...KkkkkwwyyywwwwwKKWKywwwwwwwKKyDDK....",
    "....KkkkkkyyyywwwwKKKKywwwwwwwwyyyDK....",
    ".....KkkkkkyyyyyyyKJJKyywwwwwwwyyyDK....",
    "......KKKKKyyyyyyyyKKyyyywwwwwwwyyyK....",
    "..........KkyyyyyyyyyyyyywwwwwwwyyyK....",
    "..........KkkyyyyyyyyyyyyywwwwwwwyyyK...",
    "...........KkkkyyyyyyyyyyywwwwwwwyyyyK..",
    "............KkkkkkkyyyyyyyyyyyyyyykkyK..",
    ".............KkkkkkkyyyyyyyyyyyyyyKKKyK.",
    ".............KqDkkkkkyyyyyKKKyyyyyKKKkK.",
    "............KqqqDDDDDDyyyyKKKyyyyyKKKkDK",
    "............KqqqDqqDDDyykyKKKyyyykkkkDDK",
    "............KqqqDqqqqqqykkyyyyykkkkkDDDK",
    "............KqqqDqqqqqqqykkkkkkkkkkDDDK.",
    "............KqqqDqqqqDqqqqkDDDkkkDDDDK..",
    ".............KqqDqqqqDqqqqqDDDDDDDDDK...",
    ".............KqqDqqqqDqqqqqqqKKKKKKK....",
    ".............KqqqqqqqDqqqqqqqK..........",
    ".............KqqqqqqqDqqqqqqqK..........",
    ".............KqqqKKqqDqqqqqqK...........",
    ".............KqKK.KqqDqqqqqqK...........",
    "..............K...KqqqqqqqqqK...........",
    "..................KqqqqKqqqqK...........",
    "...................KqqqKKqqK............",
    "...................KqqK..KqK............",
    "...................KqK....K.............",
    "....................K..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 56;
    const kick=Math.sin(Math.PI*2*(t%12)/12)*pulse(t,0,4,20,24);
    const lower=pulse(t,13,26,31,36),lift=pulse(t,31,36,39,53);
    paint(bull);
    turn(leg,30,31,.37*kick*180/Math.PI,0,-Math.round(3*Math.abs(kick)),true);
    turn(mask,39,19,(.41*lower-.36*lift)*180/Math.PI,Math.round(2*lower)-3,Math.round(4*lower-4*lift)+1);
    return canvas;
  };
})();
return wildebeest_iso;
},
function(){
const coralwand_iso = (() => {
  // 泡立つサンゴの杖　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", c: "#258ee8", o: "#ff6b22",
    X: "#3bd7bf", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const rod = { x: -2, y: 2, rows: [
    "......................KKK.....................................",
    ".....................KREEK....................................",
    "....................KRRREMK...................................",
    ".................KKKKRRREEK...................................",
    "................KREEKMRRREMK..................................",
    "...............KRRREMMRRREMK..................................",
    "...............KRRREEKRRREMK..................................",
    "...............KMRRREMRRREEK..................................",
    "...............KMRRREMMRRREMK.................................",
    "................KRRRREERRREMK.................................",
    "................KMRRRREERREMK.................................",
    "................KMMRRRRREEEMK.................................",
    ".................KMMMRRRREEMK.................................",
    "..................KMMMRRRREMK.................................",
    "...................KKMMMREEMMK................................",
    ".....................KMREEMMMK........................KKK.....",
    "...................KKRRRREMEMK.......................KREEK....",
    ".................KKRRRRREEMEMK......................KRRREMK...",
    "................KRRRRRREEMMEEKKKKK.................KRRREEMK...",
    "...............KRRRRREEMMMRYYYYYGGK................KRRREMMK...",
    "..............KRRRREEMMMMYYzzzzzzXGK..............KRRREEMKKK..",
    ".............KRRREEMMMMKYYzWWWzzzXXOK.............KRRRRRRREEK.",
    ".............KRRREMMMSSKYYzWWWzzzXXGOK...........KRRRRRRRRREMK",
    "............KRRREEMBCSSYYzzzzzzzXXXQOHK.......KKKRMRRRRRRREEMK",
    "............KRRREMMBSCSGYXzzzzzzXXXQOHEKKKKKKKRRRRMMMMMMMMMMMK",
    "...........KRRREEMKBBSCGGXzzzzXXXXQQOHRREEREERRRRRRMMMMMMMMMK.",
    "...........KMREEMMKKBBSGGGXXXXXXXQQOHHRRRRRREERRREEMMMKKKKKK..",
    "...........KMMMMMSSKKBBOGGQXXXXXQQQOHHRRRMRRREEEMMMMMK........",
    "............KMMMCSSSKABBOGGQQQQQQQOHHEMMRMMRRREEMMMKK.........",
    ".............KKBSCSSSCWBBOOOOOOOOHHHREMMMMMMRRREMKK...........",
    "..............KBBSCSSSWWBBOOOOOHHHHRREEKMMMMRRREEK............",
    "............KKKKBBSCSSSSSSAHHHHHHHMRRREMKKKKMRRREEK...........",
    "...........KSSSKKBBSCCCCSSBBBBKKKKMRRREMK..KMMRRREMK..........",
    "..........KBCSSSKABBSSSSSSBBBK....KMREEMK...KMMREEMK..........",
    "..........KBSCSSSCWBBBBBBBBBK.....KMMMMMK....KMMMMMK..........",
    "..........KBBSCSSSWWBBBBBBBK.......KMMMK......KMMMK...........",
    "........KKKKBBSCSSSSSSASBBK.........KKK........KKK............",
    ".......KSSSKKBBSCCCCSSBBBK....................................",
    "......KBCSSSKCBBSSSSSSBBBK....................................",
    "......KBSCSSSCWBBBBBBBBBK.....................................",
    "......KBBSCSSSWWBBBBBBBK......................................",
    "....KKKKBBSCSSSSSSSSBBK.......................................",
    "...KSSSKKBBSCCCCSSBBBK........................................",
    "..KBCSSSACBBSSSSSSBBK.........................................",
    "..KBSCSSSWWBBBBBBBBBK.........................................",
    "..KBBSCSSSWCBBBBBBBK..........................................",
    "..KdddddzXSSSSSBBBK...........................................",
    ".KddWWCdzzXCSSBBBK............................................",
    ".KdWWWWCzzXSSSBBK.............................................",
    "KzdWWWCdzzXQBBBK..............................................",
    "KzdCCCCdzXXQBBK...............................................",
    "KzzzdddzzXXQBBK...............................................",
    ".KzzzzzXXXQBBK................................................",
    ".KXXXXXXQQQBK.................................................",
    "..KQQQQQQQBK..................................................",
    "...KKKBBBKK...................................................",
    "......KKK....................................................."
  ] };
  const foam = { x: -15, y: -15, rows: [
    "............aaaaaaa............",
    ".........aaannnnnnnaaa.........",
    ".......aanWWWWWWnnnnndaa.......",
    "......anWWWnnnnWnnddnndda......",
    ".....aWWWWWWnnnnnnnnddndda.....",
    "....aWWnWWWWWnnnnnnnnndddda....",
    "...anWWWWWWWnnnnnnnnnnndddca...",
    "..anWWWWWWWWnndddddnnnnndddca..",
    "..anWWWWWWWndddddddddnnndddca..",
    ".anWWWWWWndddddddddddddnnddcca.",
    ".anWnWWWndddddddddddddddnddcca.",
    ".andnnnnddddddddddddddddddddca.",
    "anndnnnnddddddddddddddddddddcaa",
    "annnnnndddddddddddddddddddddcaa",
    "anndnnndddddddddddddddddddddcaa",
    "anndnnndddddddddddddddddddddcaa",
    "adndnnndddddddddddddddddddddaaa",
    "adndnnndddddddddddddddddddddaaa",
    "addddnnddddddddddddddddddddzaaa",
    ".adddnnddddddddddddddddddddzaa.",
    ".addddnnddddddddddddddddddzaaa.",
    ".adddddnddddddddddddddddddzaaa.",
    "..addddddddddddddddddddddzaaa..",
    "..acdddddddddddddddddddddzaaa..",
    "...accddddddddddddddddddzaaa...",
    "....acccddddddddddddddzzaaa....",
    ".....acccdddddddddddzzaaaa.....",
    "......aaaccdddddddzzaaaaa......",
    ".......aaaaaaaaaaaaaaaaa.......",
    ".........aaaaaaaaaaaaa.........",
    "............aaaaaaa............"
  ] };
  const small = { x: -6, y: -6, rows: [
    "...aaaaaaa...",
    "..anWWWnnda..",
    ".aWWWnddnnda.",
    "anWWWnnndndca",
    "aWWWnnnndddca",
    "andnnnnndddca",
    "andddndddddca",
    "andddddddddza",
    "adndddddddcza",
    "acdddddddczaa",
    ".acccdddczza.",
    "..aaccazzaa..",
    "...aaaaaaa..."
  ] };
  const fish = { x: -11, y: -7, rows: [
    "...........K.........",
    ".........KKoKKK......",
    ".K.....KKFooooTKKK...",
    "KMK...KTFFFGGooTToK..",
    "KMoK.KGooFFFGGGTTooK.",
    "KMooKTGGGFFFGGTTKoooK",
    ".KMooTGGGGFFFTTKKoooK",
    ".KMooTTTTTFFFTTKKoooK",
    ".KMooJJTTTFFFToooooJK",
    ".KMooooJJTFFFoooooJJK",
    ".KoooooooFFFoooooJJK.",
    "KMooMMKooFFFooJJJJK..",
    "KMMKKK.KKKFJJJJKKK...",
    ".KK.......KKKKK......"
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
    const t = frame % 64;
    const a=t*Math.PI/32,split=pulse(t,17,31,43,57);
    const y=Math.round(14-split*4+1.5*Math.sin(a));
    paint(rod);
    stretch(foam,0,0,1-.28*split,1-.28*split,38,y);
    for(const sign of [-1,1])if(split>0){
      const x=38+sign*Math.round(9+split*6);
      const dy=sign<0?Math.round(8-split*15):Math.round(7+3*Math.sin(a*3));
      stretch(small,0,0,split,split,x,y+dy);
    }
    turn(fish,0,0,.13*Math.sin(4*a)*180/Math.PI,39-Math.round(3*Math.cos(a)),y+Math.round(1.5*Math.sin(a*2)));
    return canvas;
  };
})();
return coralwand_iso;
},
function(){
const galette_iso = (() => {
  // そば粉のガレット　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", m: "#981859", p: "#ff90b5",
    o: "#ff6b22", T: "#ea9647", u: "#ffcedc", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", r: "#de4180"
  };
  const crust = { x: -1, y: 0, rows: [
    "..........................KKK...............................",
    "........................KKHHHKKKKK..........................",
    ".......................KHHTTTHHHHTKK........................",
    ".....................KKHHTTTTTTTTHHTKK......................",
    "....................KHHTTOTIIIIIITHHTTK.....................",
    "..................KKHHTTOIIIIIIIIITHHTTKK...................",
    ".................KHHHTOOIIIIJOTIIIITHHHTTKK.................",
    "...............KKHHTTOIIIIIIITIJIIIIHHHHTTTK................",
    "..............KHHHTTOIIIIIIIIIIITTTTTHHHTTTTKK..............",
    "............KKHHHTTIIIIIIIITTTTTTTTTTTHHTTTTTTK.............",
    "...........KHHHTTIIIIIIIITTTTTTTTTTTHHHYYTTTTTTKK...........",
    ".........KKHHHTTIJOTIIITTTTTTTTTTHHJJHHYYYYTTTTTTKK.........",
    "........KHHHTTIIIITIJTTTTTTTTTHHJJJHrrrrYYYYTTTTTTTK........",
    "......KKHHHTTIIIITTTTTTTTTHHJJJJrrrrrrrrrYYYYTTTTTTTKK......",
    ".....KHHHHTTTTTTTTTTTTTHHJJJrrrrrrrrrrrrrrrYYYYTTTTTTTKK....",
    "....KHHHTTTTTTTHHTTTHHJJJrrrrrrrrrrrrrrrrrrrYYYYTTTTTTTTK...",
    "...KTHTTTTIIOITHHHHJJJrrrrrrrrrrrrrrrrrrrrrrrYYYYYTTTTTTTK..",
    "...KHTIIIIIIOITHHHJrrrrrrrrrrrrrrrrrrrrrrrrrrrYYYYYTTTTTTK..",
    "..KTTIIIIIIIIOITHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrYYYYYTTTTTTK.",
    ".KHHTIIIIIIIIOITHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrYYYYYYTTTTK.",
    ".KHTIIIIJOTIIIOTHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrYYYYYYTHHK.",
    ".KTTIIIIITIJIIOTTHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrYYYHTTHTTK",
    "KTTIIIIIIIIIIIOITHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrYYHTTTHHTTK",
    "KTTTIIIIIIIIIIIOTHHrrrrrrrrrrrrrrrrrrrrrrrrrrrrrHTTTTTTHTTHK",
    "KHTTTTIIIIIIIIIOTTHrrrrrrrrrrrrrrrrrrrrrrrrrrHTTTTTTTTHHTHHK",
    "KHTTTTTTIIIIIJOTHHHHrrrrrrrrrrrrrrrrrrrrrrHHTTTTTIITTHHHHHHK",
    "KHTTTTTTTTIIHHTTJTTHHHHHHrrrrrrrrrrrrrrrHTTTTTIIIITTTHHHHHK.",
    "KHTTTTJOTTTHHTTTIIITTTTTTHHHHHHHrrrrrHTTTTTIIIIITTTTHHHHHK..",
    "KHTTTTTTTJHTTTTIIIIIIIIIITTTTTTHHHHHTTTIIIIIIITJOTTHHHHKK...",
    "KHHTTTTHHTTTTIIIIIIIIIIIIIIIIIITTTTTIIIIIIIIITTITHJHHHK.....",
    ".KHTHHHTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTIITHHHHHHK.....",
    ".KHTTTTHTTTTTTIIIIIIIJOTIIIIIIIIIIIIIIIIITTTITTHHHHHHK......",
    "..KHHTTTTHTTTTTTIIIIIITIJIIIIIIIIIIIIJOTTTTITHHHHHHHK.......",
    "..KHHHHTTTTHTTTTTTOOIIIIIIIIIIIIIIIIIITTJIITHHHHHHKK........",
    "..KHHHHHHTTTTHTTTTTTOOIIIIIIIIIIIIIITTTTITHHHHHHHK..........",
    "...KKHHHHHHTTTHHTTTTTTOOOIIIIIIIIITTTTTTTHHHHHHHK...........",
    ".....KKHHHHHHHTTHHTTTTTTTOOIIIITTTTTTTTHHHHHHHKK............",
    ".......KKHHHHHHHTTHHTTTTTTTOOOOJOTTTTTHHHHHHHK..............",
    ".........KKHHHHHHHTTHHTTTTTTTTTTTTJTTHHHHHHHK...............",
    "...........KKKHHHHHHHHHHTTTTTTTTTTTHHHHHHHKK................",
    "..............KKHHHHHHHHHHTTTTTHHHHHHHHHHK..................",
    "................KKHHHHHHHHHHHHHHHHHHHHHKK...................",
    "..................KKKHHHHHHHHHHHHHHHHHK.....................",
    ".....................KKHHHHHHHHHHHHHHK......................",
    ".......................KKHHHHHHHHHHKK.......................",
    ".........................KKHHHHKKKK.........................",
    "...........................KKKK............................."
  ] };
  const ham = { x: 28, y: 7, rows: [
    ".......mm.................",
    "......mmrmm...............",
    ".....mmrrrrmmm............",
    ".....mmrrrprrmmm..........",
    "....mmrrrpppprrmmm........",
    "...mmrrrrpppupprrmm.......",
    "..mmrrrrppuupuupprmm......",
    "..mmrrrpuupppppuuprm......",
    ".mmrrrrppppppppppuprm.....",
    "mmrrrrrppppppppppuprrm....",
    "mmrrrrrpppppppppppuprmm...",
    ".mrrrrrppppppppppppuprmm..",
    ".mmrrrrpppppppppppppuprm..",
    ".mmrrrrpppppppppppppuprrm.",
    "..mrrrrppppppppppppupuprrm",
    "..mrrrrppppuuupppuuppprrm.",
    "...rrrrpppppppuuupppprrm..",
    "...mrrrpppppppppppprrrm...",
    "...mrrrrrrrrpppppprrrm....",
    "....rrrrrrrrrrrrrrrrm.....",
    "....mmmmrrrrrrrrrrrm......",
    "........mmmmmmrrrrm.......",
    "..............mmmm........"
  ] };
  const egg = { x: 12, y: 11, rows: [
    ".........FWGGGGGGGWWW........",
    "......FWWYYGGGGGGGGGWWWW.....",
    ".....FWGYYYYYYYGGGGGGTWWW....",
    "...FWWGYYWWWWYYYGGGGGGoWWWW..",
    "..FWWWGYYWWWWYYYGGGGGGGWWWWW.",
    ".FFWWGGYYYYYYYYYGGGGGGGoWWWW.",
    ".WWWWGGGYYYYYYYGGGGGGGGoWWWWW",
    "FWWWWGGGGGGGGGGGGGGGGGGoWWWWW",
    "WWWWWGGGGGGGGGGGGGGGGGoJWWWWW",
    "WWWWWGGGGGGGGGGGGGGGGoJJWWWWW",
    "WWWWWWGGGGGGGGGGGGGGooJWWWWWW",
    "FWWWWWTTTTGGGGGGGGoooJJWWWWWF",
    "TWWWWWWoTTTTTTToooooJJWWWWWWT",
    "TFFWWWWWWoooooooooJJWWWWWWWFT",
    ".TFFFFWWWWWJJJJJJJWWWWWWWFFT.",
    "..TFFFFWWWWWWWWWWWWWWWWWFFT..",
    "...TTFFFFFWWWWWWWWWWWFFFTT...",
    "....TTFFFFFFFFFFFFFFFFFTT....",
    ".....TTTTFFFFFFFFFFFTTTT.....",
    "........TTTTTTTTTTTTT........",
    "............TTTTT............"
  ] };
  const flap = { x: 30, y: 2, rows: [
    ".jj..........................",
    "jJJjjj.......................",
    "jJJJJJjj.....................",
    "jHJTTJJJjj...................",
    "jHJTTTTTJJjj.................",
    ".jHJTTITTTJJjj...............",
    ".jHJTTIIITTTJJj..............",
    "..jJJTTIIIITTJJjj............",
    "..jHJTTIIIIOTTTJJjj..........",
    "..jHJJTTIIIIOOTTJJJj.........",
    "...jHJTTIIIIIIOTTTJJjj.......",
    "...jHJJTIIIIIIIOOTTTJJjj.....",
    "....jHJTTIIOOIIIIOOTTJJJjj...",
    "....jHJTTIIOOIIIIIIOTTTJJJj..",
    ".....jJJTTIIIIIIIIIIOOTTTJJj.",
    ".....jHJTTIIIIIIJJIIITOTTTJj.",
    ".....jHJJTTIIIIIOOJIIIOTTTJj.",
    "......jHJTTTIIIJITOIIITOTTTJj",
    "......jHJJTTIIIIIIIIIIIOTTTJj",
    ".......jJJTTTIIIIIIIITTOTTTJj",
    ".......jHJJTTTIIITIIIIITTJJJj",
    ".......jHJJTIIIIIITTTTTJJJJHj",
    "........jHJJJJJTTTTTTJJJJHHHj",
    "........jHJJJJJJJJJJJJJHHHHj.",
    ".........jHHHHHJJJJJJHHHHjj..",
    ".........jHHHHHHHHHHHHHjj....",
    "..........jjjjjHHHHHHjj......",
    "...............jjjjjj........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 23, 1, 1);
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
    const t = frame % 64;
    paint(crust);
    paint(ham);
    paint(egg);
    const lift=pulse(t,8,23,37,52),x=Math.round(5*lift),y=-Math.round(9*lift);
    if(lift)for(const [u,v] of [[38,15],[42,21],[47,25]]){
      stroke(u,v+2,u+x+2,v+y-1,3,"G");
      stroke(u,v+2,u+x+2,v+y-1,2,"Y");
    }
    turn(flap,45,20,.35*lift*180/Math.PI,x,y,true);
    if(t>19&&t<33){
      const s=t-26;
      star(25+s,16+Math.round(s/3),Math.round(4-Math.abs(s)/2),"Y");
    }
    return canvas;
  };
})();
return galette_iso;
},
function(){
const speedskiff_iso = (() => {
  // 水面を駆けるモーターボート　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };
  const hull = { x: 1, y: 5, rows: [
    "............................KK..........................",
    "...........................KKKKK........................",
    ".........................KKKbbKKKKK.....................",
    "........................KKKbbbbbKKKKK...................",
    ".......................KKbbbbddbbbbKKKK.................",
    "....................KKKKbbbbdnnddbbbbKKK................",
    "........KK........KKRRKKbbdnnWWnnnddbbbKK...............",
    "......KKKKKK.....KRRRRRKbbnnnnnWWdddddbKK...............",
    "....KKKKDDKKKK.KKRRRRWKbbbnnnnnnndddWdbbKK..............",
    "..KKKKDSSSDDKKKRRRRWWWKbbbbnnnnnddddWddbKK..............",
    ".KKKSSSSSSSSSDKKRPWWCCKbbbbnnnnndddddWdbKK..............",
    "KKSSSSSSSSSSSSSDKWWDCDKbbbbbnnnddddddWdbbKK.............",
    "KKBBSSSSSSSSSSDDKDDDDCKbbbbbnnnddddddWdbbKK.............",
    "KKBBBBBBSSSSDDDDKDDDDCKbbbbbnnddddddddWdbKK.............",
    "KKBBBBBBBBBBDDDDKDDDDKbbbbbbbnddddddddWdbKRKK...........",
    "KKRRBBBBBBBBDDRKDDDDDKbbbbbbbdddddddddddbbKRRKK.........",
    "KKDBRRRRBBBBRRDKDDDDDKbbbbbbbddddddddddbbbKWPRRKK.......",
    "KKDBBBBBRRRRDDDKDDDDDDKbbbbbbbdddddddbbbbKWWWWRRRK......",
    "KKDBBBBBBBBDDDDKRRWDDDDKbbbbbbdddddbbbbKKWWWWWWPRRK.....",
    ".KKDDBBBBBBDDDKRRRRRRRDDKbbbbbbddbbbbKKWWWWWWWWWPRRK....",
    "..KKKDDDDBBDKKRRRRRRRRRRRKKbbbbbbbbKKWWWWWWWWWWWWWPRK...",
    "...KKDADDDKKCRRRRRRRRRRRRRRRbbbbbKKWWWWWWWWWWWWWWWWPRK..",
    "...KKDADDDKCCCCCRRRRRRRRRRRRRRRKKWWWWWWWWWWWWWWWWWWWRRK.",
    "...KKDADDDKCCCCCCCCCRRRRRRRRRKKRRWWWWWWWWWWWWWWWRRRRRRRK",
    "...KKDADDDKCCCCCCCCCCCCRRRRRRRRRRRRRWWWWWWWWWRRRRRRRRCMK",
    "...KKDADDDKCCCCCCCCCCCCCCCRRRRRRRRRRRRWWRRRRRRRRRRWCCWK.",
    "..KKDADDDDKMMBCCCCCCCCCCCCCCCWRRRRRRRRRRRRRRRRRWWCCCWMK.",
    "..KKDADDDKMBBMMMBBCCCCCCCCCCCCCCCRRRRRRRRRRWWCCCCCCCMK..",
    "..KKDADDDKMMMBBBMMMBBCCCCCCCCCCCCCCCWRRRCCCCCCCCCCCWK...",
    "..KKDADDDKMMMMMMBBBMMMBBCCCCCCCCCCCCCCCCCCCCCCCCCCWMK...",
    "..KKDADDDKKKMMMMMMMBBBMMMBBBCCCCCCCCCCCCCCCCCCCCWMMK....",
    "..KKDDDDDKK.KKKMMMMMMMBBBMMMBBBCCCCCCCCCCCCCCCBBMMK.....",
    "...KKKDDDKK....KKMMMMMMMBBBBMMMBBBCCCCCCCCCMMMBMMMK.....",
    "....KKKKKK.......KKKMMMMMMMBBBBMMMBBBBMMMMMBBMMMMK......",
    "......KKK...........KKMMMMMMMMBBBBMMMMBBBBBMMMMMK.......",
    "......................KKKMMMMMMMMBBBBBBBBMMMMMKK........",
    ".........................KKMMMMMMMMMBBBMMMMMMK..........",
    "...........................KKKMMMMMMMMMMMMMKK...........",
    "..............................KKMMMMMMMMMKK.............",
    "................................KKKKKKKKK..............."
  ] };
  const prop = { x: 1, y: 28, rows: [
    ".KKKKK.........",
    "KSSSSSK........",
    "KSCSSSSK.......",
    "KSSCSSSK.......",
    "KSSSCSSSK......",
    ".KSSSCSCKK.....",
    "..KKSWCWWCK....",
    "...KWWWWCCSK...",
    "...KCWWCCSBK...",
    "...KCCCCSSBSK..",
    "....KSSSBBSSSK.",
    ".....KKBSSSSSSK",
    ".......KSSSSSK.",
    ".......KSSSSSK.",
    "........KKSSK..",
    "..........KK..."
  ] };
  const splash = { x: -5, y: 26, rows: [
    "ddd.......................................",
    "ddd.......................................",
    ".bb.......................................",
    "..bbb.....................................",
    "...bbbb...................................",
    "...ccbbbbb................................",
    "....ccccbbbb..............................",
    "...bbbccccccbb............................",
    ".....bbddccccccbbb........................",
    ".......bdWWddcccccbbbbb...................",
    ".........bdWWddddcccccbbbbbbb.............",
    "bbbbbbbbbbbbdWWdddddddccccbbbbbbbb........",
    "..bbccnnbbbbbddWWWddddddddddcbbbbbbbb.....",
    ".....cccnnnccccdddWWdddddWWWWWdccbbbbb....",
    "..bbbbbccccnnncccdddWWWWWdddddWWWccccbb...",
    "....bbbbbcccccnnnnnddddddddddddddWWWcccb..",
    "........bbbccccccccnnnnccccddddddddcWWbbb.",
    "...........bbbbbbbbbcccccccccccbbbbbbbbbbb",
    "...............bbbbbbbbbbbbbbbbbbbbbbb....",
    "......................bbbbbbbbb..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
    const a=t*Math.PI/24,run=pulse(t,4,14,32,45);
    const lift=-.14*run+.024*Math.sin(4*a),y=Math.round(Math.sin(3*a));
    paint(splash,Math.round(2*Math.cos(a*3)));
    turn(hull,8,30,lift*180/Math.PI,0,y,true);
    turn(prop,8,36,a*7*180/Math.PI,0,y,true);
    if(run)for(let i=0;i<6;i++){
      const f=((t+i*2)%12)/12,x=8-Math.round(13*f);
      const v=36-Math.round((6+i%3*3)*Math.sin(f*Math.PI)*run);
      disc("d",x,v,1+i%2);
      dot(x,v-1,"W");
    }
    return canvas;
  };
})();
return speedskiff_iso;
},
function(){
const oystercap_iso = (() => {
  // きのこの胞子紋　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", w: "#dec0a1", y: "#9b7d71",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const log = { x: -4, y: 1, rows: [
    "...........KKKKKKK..KKK.......",
    ".......KKKKTTTTTTTKKLLUKK.....",
    "......KTTTTTTTTTTTLLLLLUNK....",
    ".....KTTTHHHJJJJJULLLLUUNVK...",
    "....KTTHHJJJJJJJJULLLUUUNVK...",
    "...KTTHHJJJHHHHLLNUUUUUNVVK...",
    "...KTTHHLLUHHLLLLLNNNNNVVK....",
    "...KTTLLLLLUULLLLUUNVVVTTK....",
    "....KULLLLUUULLLUUUNVHTTK.....",
    "...KjULLLUUUNUUUUUNVVTTjK.....",
    "...KjNUUUUUNVNNNNNVVTTjjK.....",
    "...KjjNNNNNVVTTVVVHjjjjjK.....",
    "...KjjjjVVVJJJJHHHHjjjjjjK....",
    "...KjjjjHJOJJJJHHHHjjjjjjK....",
    "....KjjjHJJOJJJHHHHjjjjjjK....",
    "....KjjjHJJOJJJHHHHjjjjjjK....",
    "....KjjjHJJOJJJHHHHjjjjjjK....",
    "....KjjjHJJJOJJHHHHjjjjjjK....",
    "....KjjjHHJJOJJHHHHjjjjjjK....",
    "....KjjjjHJJOJJHHHHjjjjjjK....",
    "....KjjjjHJJOJJHHHHjjjjjK.....",
    "....KjjjjHJJOJJHHHHjjjjjK.....",
    "....KjjjjHJOJJJHHHHjjjjjK.....",
    ".....KjjjHJOJJHHHHHjjjjjK.....",
    ".....KjjjHHOJJHHHHHjjjjjK.....",
    ".....KjjjHHOJJHHHHHjjjjjK.....",
    ".....KjjjHHOJJHHHHHjjjjjK.....",
    ".....KjjjHHOJJjHHHHjjjjjK.....",
    ".....KjjjHOJJJjHHHHjjjjjK.....",
    ".....KjjjjOJJJjHHHHjjjjjK.....",
    ".....KjjjjOJJJjHHHHjjjjjK.....",
    ".....KjjjjOJJJjHHHHjjjjjK.....",
    ".....KjjjjOJJjHHHHHjjjjK......",
    "......KjjjOJJjHHHHHjjjjK......",
    "......KjjOJJJjHHHHHjjjjK......",
    "......KjjOJJJjHHHHHjjjjK......",
    "......KjjOJJJjHHHHHjjjjK......",
    "......KjjOJJJJjHHHHHjjjK......",
    "......KjjOJJJJjHHHHHjjjK......",
    "......KjjOJJJJHjHHHHjjjjK.....",
    "......KjjOJJJJHHjHHHjjjjK.....",
    ".....KjjjOJJJJJHjHHHHjjjK.....",
    ".....KjjjJOJJJJHHjHHHjjjjK....",
    "....KKLLUJOJJJJJHHHHHjjjjK....",
    "...KLLLLLUNJJJJJHHHHHjjjjK....",
    "..KULLLLUUNVJJJJHHHHHHjjjjK...",
    "..KULLLUULLUJJJJJHHHHHjjjjK...",
    "..KNUUULLLLLUNJJJHHHHHjjjjjK..",
    "..KKLLULLLLUUNVJJHHHHHjjjjjK..",
    ".KLLLLLUNLUUUNVJJJHHHHHjjjjK..",
    "KULLLLUUNVUUNVVJJJHHHHHjjjjjK.",
    "KULLLUUUNVNNVVJJJJJHHHHjjjjjK.",
    "KNUUUUUNVVVVJJJJJJJHHHHjjjjjK.",
    ".KNNNNNVVHJJJJJJJHHHHHHHjjjjjK",
    "..KKVVVjHHJJJHHHHHHHHHHHjjjjjK",
    "...KjjjjHHHHHHHHHHHHHHHHjjjjK.",
    "...KjjjjHHHHHHHHHHHHjjjjjjKK..",
    "...KjjjjHHHHjjjjjjjjjjjjjK....",
    "....KKKKKjjjjjjjjjjjjjjjK.....",
    ".........KKKKKKKKjjjjjKK......",
    ".................KKKKK........"
  ] };
  const high = { x: 8, y: -1, rows: [
    "..........................KKKKKKKKKKKKKKK.......",
    "......................KKKKwwwwwwwwwwwwwwwKK.....",
    "...................KKKwwwwIIIwwwwwwwwwwwwwwK....",
    "................KKKwwwIIIIIIIIwwwwwwwwwwwwwwK...",
    "..............KKwwwIIIIIIIIIIIwwwwwwwwwwwwwwwK..",
    "............KKwwIIIIIIIIIIIFFFFwwwwwwwwwwwwwywK.",
    "..........KKwwIIIIIIIFFFFFFIIwwwwwwwwwwwwwwwyywK",
    ".........KwwIIIIIIIFFIIIIIIIwwwwwwwwwwwwwyyyyyK.",
    "........KwIIIIIIIFFIIIIIIIIwwwwwyywywwwwwyyyFFFK",
    "......KKwIIIIIIIIIIIIIIIIIwwwwyyyyyyyyyyyyyyIIK.",
    ".....KwwIIIIIIIIIIIIIIIIIwwwwyyyyyyyyyyyyFywyyK.",
    ".....KIIIIIIIIIIIIIIIIIwwwwwyyyywFyFyyyyyywFyK..",
    "....KwIIIIIIIIIIIIIIIIwwwwyyyyFyFFFFFyFFywwyyK..",
    "...KwIIIIIIIIIIIIyIIwwwwwwyyyFFyFFFFyFFywwwyyK..",
    "...KIIIIIIIIIIyyyyyyyywyyyyyFFyFFFFyFFFwwwKKK...",
    "..KwIIIIIIIIIIyyyyyyyyyyyyFFFyFFFFFwwFwKKK......",
    "..KwwIIIIIIwyyyyywyyyyyyyyFFyFFFwFwwKKK.........",
    "..KywwwwwwwyyyyFFyFFFFyFFFFFwwFwwKKK............",
    "..KyywwwwwyyyyFFyFFFFyFFFwFwwKKKK...............",
    "..KyyywwyyyyFFFyFFFFFwwFwwKKK...................",
    "...KyyyyyyyFFFyFFFwFwwwKKK......................",
    "....KyyyyyFFFFwwFwwwKKK.........................",
    "...KFFyyFFFwFwwwKKKK............................",
    "..KFFFFywFwwwKKK................................",
    ".KFFFFFwwwKKK...................................",
    "KFFFwFwKKK......................................",
    ".KFKKKK.........................................",
    "..K............................................."
  ] };
  const middle = { x: 9, y: 16, rows: [
    ".....................................KKK............",
    ".............................KKKKKKKKwwwKKKKKK......",
    ".........................KKKKwwwwwwwwwwwwwwwwwKK....",
    ".....................KKKKwwwwIIwwwwwwwwwwwwwwwwwK...",
    "...................KKwwwwIIIIIIIIwwwwwwwwwwwwwwwwK..",
    "................KKKwwIIIIIIIIIIIIwwwwwwwwwwwwwyywK..",
    "..............KKwwwIIIIIIIIIIFFFFwwwwwwwwwwwwyyyyKK.",
    "............KKwwIIIIIIIFFFFFFIIIwwwwwwwwwwwyyyyyywwK",
    "...........KwwIIIIIIIFFIIIIIIIIwwwwwwwwwwwwyyyKwywK.",
    ".........KKwIIIIIIIFFIIIIIIIIIwwwwwwwwwwyyyyyFywFFFK",
    "........KwwIIIIIIIIIIIIIIIIIwwwyywywwwwwyyyFFywwIIK.",
    ".......KwIIIIIIIIIIIIIIIIIIwwyyyyyyyyyyyyyyFywwwyyK.",
    "......KwIIIIIIIIIIIIIIIIIwwwyyyyyyyyyyyyFFFywwwFyK..",
    ".....KwIIIIIIIIIIIIIIIIwwwwyyyywFyyyyyyyFFFwwwwyyK..",
    "....KwIIIIIIIIIIIIIIIwwwwyyyyFyFFyFFyFFywFwwwKKKK...",
    "...KwIIIIIIIIIIIyIIwwwwwwyyyFyFFyFFyFFFwwwKKK.......",
    "...KIIIIIIIIIyyyyyyyywyyyyyFyFFyFFFwwFwKKK..........",
    "..KwwIIIIIIIIyyyyyyyyyyyyFFyFFFwwFwwKKK.............",
    "..KywwwwwwwyyyyyyyyyyyyyyFFwwFwwwKKK................",
    "..KywwwwwwyyyFwFFyFFyyFywFwwwKKKK...................",
    "..KyywwwwyyyyyFFyFFyFFFwwwKKK.......................",
    "...KyyyyyyyFyFFyFFFwwFwKKK..........................",
    "...KyyyyyyFyFFFwwFwwKKK.............................",
    "...KFyyyyFFwwFwwKKKK................................",
    "..KFFFFywFwwwKKK....................................",
    ".KFFFFFwwwKKK.......................................",
    "KFFFwFwKKK..........................................",
    ".KFKKKK.............................................",
    "..K................................................."
  ] };
  const low = { x: 9, y: 34, rows: [
    ".............................KK...........",
    "......................KKKKKKKwwKKKKKK.....",
    "..................KKKKwwwwwwwwwwwwwwwKK...",
    "...............KKKwwwwIIIIwwwwwwwwwwwwwK..",
    ".............KKwwwIIIIIIFFFFwwwwwwwwwwwKK.",
    "...........KKwwIIIFFFFFFIIwwwwwwwwwwwwwwwK",
    ".........KKwwIIIFFIIIIIIIwwwwwwwywwwwwyyK.",
    "........KwwIIIFFIIIIIIIIwwwwwyyyyyyyywyyFK",
    "......KKwIIIIIIIIIIIIIIwwwwwwyyyyyyyyyyyK.",
    ".....KwwIIIIIIIIIIIIIIwwwwwyyywwFwFFyyyyK.",
    "....KwIIIIIIIIIIIIIIwwwwwwyyyFwFFyFFyFFK..",
    "....KIIIIIIIIIIIIIIwwwwwwyywFFyFFFFywyyK..",
    "...KwIIIIIIIIIyyyyywywwyyyFFFFFFyFFywyyK..",
    "..KwIIIIIIIIIyyyyyyyyyyyyFFFFyFFFFywwyK...",
    "..KwIIIIIIIyyyyyyFwyFyyFFFFFyFFFFywwyyK...",
    "..KywwwwwwwyyyFwFFFFFFFFFFFyFFFFFwwwKK....",
    "..KywwwwwyyFyFFFFFFFFFFFFFFFFFwFwKKK......",
    "...KyywwyyyFFFFFFFFFFFFFwFwwFKKKK.........",
    "...KyyyyyFFFFFFFFFFFFwFwwwKKK.............",
    "....KFyyFFFFFFFFFFwFwwwKKK................",
    "...KFFFFFFFFFFFwFwwwKKK...................",
    "...KFFFFFFFFwFwwKKKK......................",
    "..KFFFFFFwFwwKKK..........................",
    ".KFFFFwFwwKKK.............................",
    "KFFFFwwKKK................................",
    ".KFKKKK...................................",
    "..K......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 72;
    paint(log);
    paint(high);
    paint(middle);
    paint(low);
    for(let i=0;i<8;i++){
      const j=t-i*4;
      if(j<0||j>=40)continue;
      const k=j%20,start=j<20?19:36;
      const x=25+(i*7)%22+Math.round(2*Math.sin(j/3))-(j<20?0:4);
      const y=start+Math.round(13*((k+1)/20)**1.4);
      if(k<16){
        line("G",x,y,x+1,y);
        dot(x,y-1,"Y");
      }else star(x,y,2,"Y");
    }
    return canvas;
  };
})();
return oystercap_iso;
},
function(){
const threadneedle_iso = (() => {
  // 糸を通す　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a"
  };
  const needle = { x: 0, y: 1, rows: [
    "............................................KKKKKKKK.....",
    "...........................................KBCCCAAAAK....",
    ".........................................KKBCCCWWWCCAK...",
    "........................................KBCCWWWCCCCCCBK..",
    ".......................................KBCCWCCCBBBBBCABK.",
    "......................................KBCCWCCBBBBBBBCCBK.",
    "....................................KKCCWWCCBBBSSSBBCCBBK",
    "...................................KBCCWCCBBBSSBBBBBCABBK",
    "..................................KBCCWCCBBSSSBBKKKKCABBK",
    ".................................KBCCWCCBBSSBBBK..KBAABBK",
    "................................KBACWCCBBSSBBKK...KAAABBK",
    "...............................KBBCWCCCBSSBBK....KSAAABBK",
    "...............................KBCCWCCBBSBBK.....KAAABBBK",
    "..............................KBCCWCCBBSSBK.....KAAABBBK.",
    ".............................KBACWCCCBSSBBK....KAAABBBK..",
    "............................KBBCWCCCCBSSBK...KKAAAABBBK..",
    "............................KBCCWCCCCBSBBK..KSAAAABBBK...",
    "...........................KBCCWCCCCCBSBKKKKAAAAABBBK....",
    "..........................KBACWCCCCCCBBSSSSAAAAABBBK.....",
    ".........................KBACWCCCCCCCCCCSSAAAAABBBBK.....",
    ".........................KBCWCCCCCCCCCSSAAAAAABBBBK......",
    "........................KBCCWCCCCCCCSSCAAAAABBBBBK.......",
    ".......................KBACWCCCCCCSSCCAAAAABBBBBK........",
    "......................KBACWCCCCCCSCCAAAAABBBBBKK.........",
    "......................KBCWCCCCCCSCCAAAABBBBBBK...........",
    ".....................KBCWCCCCCCSCCAAABBBBBBKK............",
    "....................KBACWCCCCCSCCAAABBBBBBK..............",
    "...................KBACWCCCCCSCCAABBBBBBBK...............",
    "..................KBACWCCCCCSCCAABBBBBBKK................",
    "..................KBCWCCCCCSCCABBBBBBBK..................",
    ".................KBACWCCCCSCCBBBBBBBKK...................",
    "................KBACWCCCCSCABABBBBBK.....................",
    "...............KBACWCCCCSCABABBBBBK......................",
    "...............KBCWCCCCSCABABBBBBK.......................",
    "..............KBACWCCCSCABABBBBBK........................",
    ".............KBACWCCCSCABBBBBBBK.........................",
    "............KBACWCCCSCABBBBBBKK..........................",
    "............KBCWCCCCCABBBBBBK............................",
    "...........KBAWCCCCCABBBBBBK.............................",
    "..........KBACWCCCAABBBBBBK..............................",
    ".........KBACWCCCAABBBBBBK...............................",
    ".........KBAWCCCABBBBBBBK................................",
    "........KBAWCCCABBBBBBBK.................................",
    "........KACWCCABBBBBBBK..................................",
    ".......KBAWCCABBBBBBBK...................................",
    "......KBAWCCABBBBBBBK....................................",
    "......KACCAABBBBBBKK.....................................",
    ".....KACCAABBBBBBK.......................................",
    "....KBACABBBBBBBK........................................",
    "....KACABBBBBBBK.........................................",
    "...KAAABBBBBBBK..........................................",
    "..KAAABBBBBBBK...........................................",
    "..KABBBBBBBKK............................................",
    ".KABBBBBBKK..............................................",
    ".KBBBBBKK................................................",
    "KBKBBKK..................................................",
    ".KBKK....................................................",
    "..K......................................................"
  ] };
  const loop = { x: -1, y: 7, rows: [
    ".............KKKKKKK...........................",
    ".........KKKKEEEEEEEKKKK.......................",
    ".......KKEEEERRRRREEEEEEK......................",
    "......KEERRRREEEEERRRREEEK.....................",
    "....KKERREEEEEEMMMEEEEREEEK....................",
    "...KEEREEEEMMMMMMMMMMMEREEEK...................",
    "..KERREEEMMMMMMKKKMMMMMEREEMK..................",
    ".KMREEEEMMMKKKK...KKKKMMREEEK..................",
    ".KMREEMMMKK...........KMEREEMK.................",
    ".KMREEMMK.............KMEREEMK.................",
    ".KEREEMK.............KEERPEEMK.................",
    "KMREEEMK............KERRPEEEMK.................",
    "KMREEMMK..........KKERPPREEMMK.................",
    "KMREEEK..........KEERPEEREEMK..................",
    "KMEREEEK.......KKERRPEEREEEMK..................",
    "KMMEREEMKK..KKKEERPPEEEREEMMK..................",
    ".KMMRPPEEEKKEEERRPEEMMREEEMK...................",
    "..KMERRPPEEERRPPPEEMMEREEMMK...................",
    "..KMMEEERPPPPPEEEMMMEREEEMK....................",
    "...KMMMMEEEEEEMMMMMMREEEMMK....................",
    "....KMMMMMMMMMMMMKKMREEMMK.....................",
    ".....KKKMMMMMMKKK.KMREEMK......................",
    "........KKKKKK....KMREEMK......................",
    "..................KMREEMK......................",
    "..................KMREEEK......................",
    "..................KMEREEEK.....................",
    "..................KMMEREEMKKKKKKKK.............",
    "...................KMMREEEEEEEEEEEKK...........",
    "....................KMERRRRRRRRREEEEK..........",
    "....................KMMEEEEEEEEERREEEK.........",
    ".....................KMMMMMMMMMMEEREEEKK.......",
    "......................KMMMMMMMMMMMEREEEEKK.....",
    ".......................KKKKKKKKKMMMERREEEEKKK..",
    "................................KKMMEERREEEEEK.",
    "..................................KMMMEERRREEMK",
    "...................................KMMMMEEEEEMK",
    "....................................KKMMMMMMMMK",
    "......................................KKMMMMMK.",
    "........................................KKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const pull=pulse(t,5,36,48,68),through=Math.max(0,(pull-.45)/.55),finish=Math.min(1,pull/.45);
    const path=[[25,17]];
    for(let i=1;i<=22;i++){
      const f=i/22;
      path.push([Math.round(25+f*(7+13*finish)),Math.round(17-(2+finish*2)*f-Math.sin(f*3.14)*4)]);
    }
    for(const [c,w] of [["K",5],["M",4],["R",3],["P",1]]){
      for(let i=1;i<path.length;i++)stroke(...path[i-1],...path[i],w,c);
    }
    paint(loop);
    paint(needle);
    if(through){
      for(const [c,w] of [["K",5],["M",4],["R",3],["P",1]]){
        for(let i=0;i<Math.round(14*through);i++){
          const a=i/14,b=(i+1)/14;
          stroke(45+i,13+Math.round(15*a+3*Math.sin(4*a)),46+i,13+Math.round(15*b+3*Math.sin(4*b)),w,c);
        }
      }
      if(through<.36)star(45,13,3,"Y");
    }
    return canvas;
  };
})();
return threadneedle_iso;
},
function(){
const guardstack_iso = (() => {
  // 防御を重ねる　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const barrier = { x: 6, y: 11, rows: [
    "......................K....................",
    "....................KKaKK..................",
    "..................KKaanaaKK................",
    "................KKaannWnnaaKK..............",
    "..............KKaannWWnWWnnaaKK............",
    "............KKaabnWWnnnnnWWnbaaKK..........",
    "..........KKaabnWWnnnnannnnWWnbaaKK........",
    "........KKaaannWnnnnaaaaannnnWWnaaaKK......",
    "......KKaaannWWnnnaaaanaaaannnnWWnaaaKK....",
    "....KKaaabnWWnnnaaaannnnnaaaannnnWWbaaaKK..",
    "..KKaaabnWWnnnaaaannnncnnnnaaaannnnWnbaaaK.",
    ".KaaabnWWnnnaaaannnnccAccnnnnaaaannnnnnbaaK",
    "KaaabdWnnnaaaannnnccWWAAAccnnnnaaaannnnnbaK",
    "KaaabddddaaannnnccWWWWAAAAAccnnnnaaannnbbaK",
    "KaaabddWdannnnccWWWWWWAAAAAAAccnnnnanccbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnaccbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnacbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnacbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddWdannccWWWWWWWWAAAAAAAAAccnnabbbbbaK",
    "KaaabddddanncccWWWWWWWAAAAAAAAcccnnabbbbbaK",
    "KaaabddddannccccWWWWWWAAAAAAAAcccnnabbbbbaK",
    "KaaabddddannncccWWWWWWAAAAAAAcccnnnabbbbbaK",
    "KaaabddddaannnnccWWWWWAAAAAAccnnnnaabbbbbaK",
    "KaaabdddddaaannnncWWWWAAAAAcnnnnaaabbdbbbaK",
    "KaaabdddddddaaannnccWWAAAccnnnaaabbddbbbbaK",
    "KaaaabddddddddaannnnccAccnnnnaabbddbbbbbaaK",
    "KaaaaaabdddddddaaannnncnnnnaaabbdbbbbbaaaK.",
    ".KaaaaaaabdddddddaaannnnnaaabbddbbbbaaaaK..",
    "..KKaaaaaaabddddddaaaanaaaabddbbbbaaaaKK...",
    "....KKaaaaaaabddddddaaaaacddbbbbaaaaKK.....",
    "......KKaaaaaabbddddddaccdbbbbbaaaKK.......",
    "........KaaaaaaabbdddddcbbbbbaaaaK.........",
    ".........KKaaaaaaabbdddcbbbaaaaKK..........",
    "...........KKaaaaaaabbdbbaaaaKK............",
    ".............KaaaaaaaabaaaaaK..............",
    "..............KKaaaaaaaaaaKK...............",
    "................KKaaaaaaKK.................",
    "..................KKaaKK...................",
    "....................KK....................."
  ] };
  const stone = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "..KKPPPPRKK..",
    ".KPPPPPPRREK.",
    "KRPPWWWPPPREK",
    "KPPPWWWPPRREK",
    "KPPPPPPPRREEK",
    "KRPPPPPRRREEK",
    "KRRRRRRRREEMK",
    "KRRRRRRREEMMK",
    "KEERREEEEMMMK",
    ".KEEEEEEMMMK.",
    "..KKMMMMMKK..",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const phase=(t+25)%64;
    paint(barrier);
    for(let j=0;j<2;j++){
      const f=pulse(phase,3+j*9,10+j*9,54-j*6,61-j*6);
      const points=[[28,10],[49,21],[49,42],[28,53],[7,42],[7,21],[28,10]]
        .map(([x,y])=>[x+5*j*Math.sign(x-28),y+4*j*Math.sign(y-31)]);
      for(const [color,width] of [["K",5],["O",4],["G",3],["Y",1]]){
        for(let i=0;i<f*6;i++){
          const [x,y]=points[i],[u,v]=points[i+1],k=Math.min(1,f*6-i);
          stroke(x,y,x+Math.round((u-x)*k),y+Math.round((v-y)*k),width,color);
        }
      }
    }
    if(phase>=18&&phase<48){
      const f=(phase-18)/30,x=4+Math.round(38*f);
      const y=Math.round(f<.5?4+2*(f*2)**2:6-5*Math.sin((f-.5)*5));
      const scale=pulse(phase,17,21,43,48);
      stretch(stone,0,0,scale,scale,x,y);
      if(phase>30&&phase<38)star(24,9,6-Math.abs(34-phase),"Y");
    }
    return canvas;
  };
})();
return guardstack_iso;
},
function(){
const lineheight_iso = (() => {
  // 行間の調整　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const page = { x: 10, y: -15, rows: [
    "................................KKKKK.........",
    "..............................KKSSSCSKK.......",
    "............................KKSSSCAASSSKK.....",
    "..........................KKSSSCAAWWSCCSSKK...",
    "........................KKSSSCAAWWWWSWCCCSSKK.",
    "......................KKSSSCAAWWWWWWSWCCCSSSSK",
    "....................KKSSSCAAWWWWWWWWSWCCWCCSSK",
    "..................KKSSSCAAWWWWWWWWWWSWWWCCSSAK",
    "................KKSSSCAAWWWWWWWWWWWWSWCCSSWAAK",
    "..............KKSSSCAAWWWWWWWWWWWWWWSCSSWWWAAK",
    "............KKSSSCAAWWWWWWWWWWWWWWWWSSWWWWWAAK",
    "..........KKSSSCAAWWWWWWWWWWWWWWWWWWWWWWWWWAAK",
    "........KKSSSCAAWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "......KKSSSCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "....KKSSSCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "...KSSSCAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "...KSSSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "..KSSSCACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    ".KSSSCAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    ".KSSSCAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAK.",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWAAK.",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAAAK.",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAAAAK..",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWWWCCAAAAAAK...",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWWWCCAAAAAAKK....",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWWWCCAAAAAAKK......",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWWWCCAAAAAAKK........",
    "KSSSCAAWCWWWWWWWWWWWWWWWWWCCAAAAAAKK..........",
    "KSSSCAAWCWWWWWWWWWWWWWWWCCAAAAAAKK............",
    "KSSSCAAWCWWWWWWWWWWWWWCCWAAAAAKK..............",
    "KSSSCAAWCWWWWWWWWWWWCCWWAAAAKK................",
    "KSSSCAAWCWWWWWWWWWCCWWAAAAKK..................",
    "KSSSCAAWCWWWWWWWCCWWAAAAKK....................",
    "KSSSCAAWCWWWWWCCWWAAAAKK......................",
    "KSSSCAAWCWWWCCWWAAAAKK........................",
    "KSSSCAAWCWCCWWAAAAKK..........................",
    "KBBBBAAWCCWWAAAAKK............................",
    "KBBBBAAWWWAAAAKK..............................",
    "KBBBBAAWAAAAKK................................",
    "KBBBBAAAAAKK..................................",
    ".KKBBBBAKK....................................",
    "...KKKKK......................................"
  ] };
  const tip = { x: -4, y: -9, rows: [
    "..........KKK..........",
    ".........KbbcK.........",
    "........KbbcncK........",
    ".......KbbnndccK.......",
    ".....KKbbnddddccKK.....",
    "....KbbnndddddccccK....",
    "...KbbndddddddcccccK...",
    "..KbbaddddccccccccccK..",
    ".KbbaccccccccccccccccK.",
    "KbbaccccccccccccccccccK",
    "KbbaaaaaaaaaaaaaaaaaaaK",
    "KbbaaaaaaaaaaaaaaaaaaaK",
    "KbbaaaaaaaaaaaaaaaaaaaK",
    ".KKKKKKKKKKKKKKKKKKKKK."
  ] };
  const rule = { x: 24, y: 8, rows: [
    "....................a",
    "..................SSa",
    "................SSbba",
    "..............SSbbbba",
    "............SSbbbbaaa",
    "..........SSbbbbaaaa.",
    "........SSbbbbaaaa...",
    "......SSbbbbaaaa.....",
    "....SSbbbbaaaa.......",
    "..SSbbbbaaaa.........",
    "SSbbbbaaaa...........",
    "abbbaaaa.............",
    "abaaaa...............",
    "aaaa.................",
    "aa..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 23, 1, 1);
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
    const t = frame % 56;
    const delta=Math.round(12-4*Math.cos(t*Math.PI/28));
    paint(page);
    for(const y of [-delta,0,delta])paint(rule,0,y);
    stroke(8,29-delta,8,21+delta,9,"K");
    stroke(8,29-delta,8,21+delta,7,"b");
    stroke(8,29-delta,8,21+delta,4,"c");
    stroke(7,29-delta,7,21+delta,2,"d");
    paint(tip,0,26-delta);
    turn(tip,8,0,180,0,24+delta);
    return canvas;
  };
})();
return lineheight_iso;
}
]);
