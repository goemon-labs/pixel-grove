window.pixelBatch("811-iso",[
function(){
const mouse_iso = (() => {
  // ネズミ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#666071", S: "#9b94a3",
    A: "#aeadbd", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", m: "#981859", p: "#ff90b5",
    u: "#ffcedc"
  };
  const tail = { x: -2, y: 14, rows: [
    "....KKK.................",
    "...KpppK................",
    "..KMupppK...............",
    "..KMpuppMK..............",
    "..KMMupppK..............",
    "...KMpuppMK.............",
    "...KMMupppK.............",
    "....KMpuppMK............",
    "....KMMuppMK............",
    ".....KMuppMK............",
    ".....KpupuMK............",
    "....KMuppuMK............",
    "....KpupuMMK............",
    "...KMuppuMK.............",
    "...KpupuMMK.............",
    "..KMuppuMK..............",
    "..KpupuMMK..............",
    ".KMuppuMK...............",
    ".KpupuMMK...............",
    "KMuppuMK................",
    "KMupuMMK................",
    "KMuppMK.................",
    "KMuppMK...........KKKK..",
    "KMuppMK.........KKppppK.",
    "KMupppKK......KKppuuppMK",
    "KMpuppppKKKKKKppuuppppMK",
    "KMMpuuppppppppuuppppMMMK",
    ".KMMppuuuuuuuuppppMMMMK.",
    "..KMMMppppppppppMMMMKK..",
    "...KMMMMMMMMMMMMMMKK....",
    "....KKMMMMMMMMMMKK......",
    "......KKKKKKKKKK........"
  ] };
  const mouse = { x: 7, y: 1, rows: [
    "..............KKKKKKKKK...........KKKKKKKKK...........",
    "............KKKKKKKKKKKKK.......KKKKKKKKKKKKK.........",
    "..........KKKKAAAAAAAASKKKK....KKKSSSSSSSSSKKK........",
    ".........KKKACCCCAAAAAASSKKK.KKKSSSSSSSSSSSSSKKK......",
    "........KKACCCCCCCCAAAAASSSKKKKSSSSSmmmmmmmSSSKKK.....",
    ".......KKACCCCCCCCCCAAAAASSSKSSSSSmmuuuuuppmmSBBKK....",
    "......KKACCCCCCmmuuuuummASSSSKSSSmuuuuuuuuuppmSBKK....",
    ".....KKACCCACmmuuWWuuuuummSSSSKSmuuuuuuuuuuuppmBBKK...",
    "....KKAACCACmuWWWuuuuuuuuumSSSBKuuuuuuuuuuuuuppmBDKK..",
    "....KKACCACmWWuuuuuuuuuuuuumSSBKuuuuuuuuuuuuupppBBKK..",
    "...KKAACACmWuuuuuuuuuuuuuuupmSSBKuuuuuuuuuuuuuppmBKK..",
    "...KKAAACCmuuuuuuuuuuuuuuuuumSSBKuuuuuuuuuuuuuppmBDKK.",
    "...KKAAACmpuuuuuuuuuuuuuuuuupmSBKuuuuuuuuuuuuupppDDKK.",
    "..KKSAAACmpuuuuuuuuuuuuuuuuupmSBDKDuuuuuuuuuuupppDDKK.",
    "..KKSAAAAppuuuuuuuuuuuuuuuuuppBBDKSDDDuuuuuuuupppDDKK.",
    "..KKSAAAmppuuuuuuuuuuuuuuuuuppmBDKAASSDDuuuuupppmDDKK.",
    "..KKSAAAmppuuuuuuuuuuuuuuuuuppmBDKAAASSSDuuuupppmDKK..",
    "..KKSSAAmppuuuuuuuuuuuuuuuuuppmBDKAAAASSSDDuppppDDKK..",
    "..KKSSAAApppuuuuuuuuuuuuuuupppBDDKAAAASSSSSDpppmDDKK..",
    "..KKSSSSAmppuuuuuuuuuuuuuuuppmBDDKAASSSSSSSSDpmDDKK...",
    "...KKSSSSmpppuuuuuuuuuuuuupppmDDKAASSSSSSSSSBDDDKK....",
    "...KKSSSSSmppppuuuuuuuuuppppmDDDKASSSSSSSSSSSDDDKK....",
    "...KKSSSSSmppppppuuuuuppppppmDDDKASSSSSSSSSSSSDKK.....",
    "....KKSSSSSmpppppppppppppppmDDDKASSSSSSSSSSSSSDK......",
    "....KKBSSSSSmpppppppppppppmDDDDKSSSSSSSSSSSKKSSDK.....",
    ".....KKBSSSSSmmpppppppppmmDDDDKSSKKKSSSSSSKKWKSSDK....",
    "....KAAKBSSSSSSmmmpppmmmDDDDDKSSKKWWKSSSSSKKKKSSSDK...",
    "...KAAAAKBBBBBBBBBBBBBBDDDDDKASSKKWWKSSSSSKHHKSSSDK...",
    "..KAAAAAAKDBBBBBBBBBDDDDDDDKASSSKKKKKSSSSSSKKSSSSSDK..",
    ".KSAAAAAACKKDDDDDDDDDDDDDKKASSSSKHHHKSSSSSSSCCCSSSDK..",
    ".KAAAAAAACCCKKDDDDDDDDDKKAASSSSSSKKKSSSSSSCCCCCCCCSDK.",
    ".KAAAAAAACCCDSKKKKKKKKKAAAASSSSSSSSSSSSSSCCCCCCCCCSDK.",
    "KSAAAAAAAACCCDSSSAAAAAAAAASSSSSSSSSSSSSCCWWWCCCCCCCDK.",
    "KSAAAAAAAAAACDSSSSSAAAAAASSSPPPPPPSSSWWWWWWWWWWWCCCDK.",
    "KSAAAAAAAAAAADSSSSSSSSSSSSSSPPPPPPCCWWWWWWWWWWWWWCCCDK",
    "KSSAAAAAAAAAAADSSSSSSSSSSSSSSSSSCCCWWWWWWWWWWWWWWWCCDK",
    "KSSSAAAAAAAAAADSSSSSSSSSSSSSSCCCCCCWWWWWWWWWWWWWDWCDK.",
    ".KSSSSAAAAAAAAADSSSSSSSSSSSCCCCCCCCWWWWWWWWWWWDDWWDK..",
    ".KSSSSSSSAAAAAADBSSSSSSSSSSSCCCCCCCCWWWWWDDDDDWWWDK...",
    ".KSSSSSSSSSAAAAADBSSSSSSSSSSCCCCCCCCCWWWWWWWWWWWDK....",
    "..KSSSSSSSSSSSSSSDBBBSSSSSSSSCCCCCCCCCCCCWWWSSDDK.....",
    "...KSSSSSSSSSSSSSSDDBBBBBSSSSCCCCCCCCCCCCCSSSDKK......",
    "....KSSSSSSSSSSSCCCCDDBBBBSSSSCCCCCCCCCCCSSDDK........",
    ".....KBSSSSSSSSSSCCCCDDDDDDSSSSSSSCCCCCSSDDpKK........",
    "....KKuBBBBSSSSSBBCCCCCDDDDDDSSSSSSSSSSDDuppmKK.......",
    "...KKuuuDBBBBBBBBBCCCCCCCCDDDDDDSSSSSDDuumppmKK.......",
    "...KKpuuuuDDDBBBBBDCCCCCCCCCCCCCDDDDDpppppmmmKK.......",
    "...KKppppppppDDDDDDDDCCCCCCCCCCCCCKppppppmmmKK........",
    "....KKppppppmmmKKKKKKKKCCCCCCCCCKKKKKmmmmmKKK.........",
    ".....KKKmmmmmKKK.KKKKKKKuuCCCuuppKKKKKKKKKKK..........",
    "......KKKKKKKKK......KKuuuuuuuuppmKK.KKKKK............",
    "........KKKKK........KKpuuuuuumppmKK..................",
    ".....................KKppppppppmmmKK..................",
    "......................KKppppppmmmKK...................",
    ".......................KKKmmmmmKKK....................",
    "........................KKKKKKKKK.....................",
    "..........................KKKKK......................."
  ] };
  const nose = { x: 51, y: 29, rows: [
    "....KKK....",
    "..KKuupKK..",
    ".KuuuuuppK.",
    ".KuWWuuppK.",
    "KuuWWuppppK",
    "KpuuuppppMK",
    "KppppppppMK",
    ".KppppppMK.",
    ".KMpppMMMK.",
    "..KKMMMKK..",
    "....KKK...."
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
    const t = frame % 56;
    const a=t*Math.PI/28;
    const sniff=Math.round(Math.sin(7*a)*pulse(t,4,9,29,38));
    bend(tail,(j,y)=>(43-y)*.1*Math.sin(a+y*.13));
    paint(mouse);
    for(let j=0;j<3;j++)stroke(53,35+sniff,37+j,36+(j-1)*4-sniff,1,"B");
    paint(nose,0,sniff);
    return canvas;
  };
})();
return mouse_iso;
},
function(){
const squirrel_plain_iso = (() => {
  // リス　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", O: "#d96f2c",
    H: "#733828", T: "#f3a444", F: "#fff2ce", I: "#ffdf9e",
    J: "#ae4b26", j: "#482333"
  };
  const plume = { x: 0, y: 6, rows: [
    "................KKKK............",
    "..............KKjjjjKKKK........",
    "...........KKKjjjjjHHjjjK.......",
    ".........KKjjjjjjHHJJHHjjK......",
    "........KjjjjjjHHJJJJJJHHjKK....",
    ".......KjjjjjHJJJJOOOOJJJHHjK...",
    "......KjjjjHJJOOOOIITTOOJJJjjK..",
    ".....KjjjHHJJOOIIIOOOOTTTOJJjjK.",
    "....KjjjHHJJOOIOOOOOOOOOOOOJjjK.",
    "...KjjjHHJOOIIOOOOJOOOOOOOJjjK..",
    "...KjjjHJOOIOOOOJJJJOOOOOOJjjK..",
    "..KjjjHJOOTOOOJJHHHJOOOOOJHjjK..",
    "..KjjHHOOOTOOJJHjHJJOOOOOJHjjK..",
    "..KjHHJOOTOOOHjjjHJOOOOOJJjjK...",
    ".KjjHHJOOTOOHHKjHJJOOOOJJHjjK...",
    ".KjjHJOOTOOOHHjjHHJOOJJJJjjjK...",
    ".KjjHJOOTOOJHKjjjHJJJJJJHjjK....",
    "KjjjJJOTOOTJHKKjjjHJJJHHjjjK....",
    "KjjjJJOTOOTHHK.KjjjHHHHjjjK.....",
    "KjjjJOOTOTJHHK..KjjjHjjjjjK.....",
    "KjjHJOOTOTOHjK...KjjjjjjjK......",
    "KjjHJOOTOTOHjK....KKKKKKK.......",
    ".KjHHOOTOOTHjK..................",
    ".KjHHJOTOOTJHjKK................",
    ".KjHHJOOOOOOHHjjK...............",
    ".KjHHJJOOOOOJHHjjK..............",
    ".KjHHJJjOOOOHHHHjjKK............",
    ".KjjHJJjOOOOOHHHHjjjKKK.........",
    "..KjHHJJjOOOOHHHHHHjjjjKKKK.....",
    "..KjHHJJjOOOOOHHHHHHHHjjjjjKKK..",
    "..KjjHJJjOOOOOHJHHHHHHHHHjjjjjK.",
    "..KjjHJJjOOOOOOHHJJHHHHHHHHHjjK.",
    "...KjHHJJjOOOOOJJHHJJJHHHHHHHHK.",
    "...KjjHHJjJJOOOOJJJHHJJJJHHHHHK.",
    "....KjHHHJjJJOOOOJJJJHHJJJJHHHK.",
    ".....KjHHHJjJJOOOOJJJJJJJJJHHjK.",
    ".....KjjHHHJjjJJOOJJJJJJJJJHHjK.",
    "......KjjHHHJJjJJOOJJJJJJJJHHjK.",
    ".......KjjHHHHJjjJJOJJJJJJJHHjK.",
    ".......KjjjHHHHHJjjJJJJJJJHHjjjK",
    "........KjjjHHHJHHHjjJJJJJHHjjjK",
    ".........KjjjHHHJJHHHHJJJJHHjjjK",
    "..........KKjjHHHHJJJHHHJJHHjjjK",
    "............KjjjHHHHHJJJHHHjjjjK",
    ".............KKjjjjjHHHHHHHjjjjK",
    "...............KjjjjjjjjHHHjjjjK",
    "................KKjjjjjjjjjjjjjK",
    "..................KKKjjjjjjjjjjK",
    ".....................KKKKKKjjjjK",
    "...........................KKKK."
  ] };
  const squirrel = { x: 14, y: 0, rows: [
    "...............K.......................K.........",
    ".............KKKK.....................KKK........",
    "............KKKHKK...................KKHKK.......",
    "...........KKHHHHKK.................KKHHKK.......",
    "...........KKHHOHHKK...............KKHHHKK.......",
    "...........KKHHOOHHKK.............KKHHHHKK.......",
    "............KKHOOOHHKKKKKKKKKKKKKKKHHHJHKK.......",
    "............KKHOOOOHHKKKKKKKKKKKKKHHHJJHKK.......",
    "............KKHOOOOOHHTTTTTTTTTTTHHHJJJHHKK......",
    "............KKHHOPOTTTTTTTTTTTTTTTOOJJJHHKK......",
    ".............KKHOTTTTTTTTTTTTTTTTTTTOOJHHKK......",
    ".............KKHTTTTTTTTTTTTTTTTTTTTOOOHHKK......",
    ".............KKTTTTTTTTTIIIIITTTTTTTTOOOHKK......",
    "............KKTTTTTTTIIIIIIIIITTTTTTTOOOJKK......",
    "...........KKTTTTTTIIIIIIIIIITTTTTTTTOOOOJKK.....",
    "...........KKTTTTIIIIIIIIIIITTTTTTTTTOOOOJKK.....",
    "..........KKTTTTIIIIIIIIIITTTTTTTTTTTOOOOJJKK....",
    "..........KKTTTIIIIIIIIITTTTTTTTTTTTTOOKKJJKK....",
    ".........KKTTTTTIIIIITTTTTTTTTTTTTTTOOKKWKJHKK...",
    ".........KKTTTTTTTTTTTTTTTTKKKTTTTTTOOKKKKJHKK...",
    ".........KKTTTTTTTTTTTTTTTKKWWKTTTTIIIKHHKJHKK...",
    ".........KKTTTTTTTTTTTTTTTKKWWKTTIIIIIIKKIIHKKK..",
    ".........KKTTTTTTTTTTTTTTTKKKKKFFFWWWWWWWIHHHKKK.",
    ".........KKTTTTTTTTTTTTTTFKHHHKFWWWWWWWWHHHHHjKKK",
    ".........KKOTTTTTTTTTTTFFFFKKKFWWWWWWWWWHHHHjjKKK",
    ".........KKOTTTTTTTTTIFFFFFFFFWWWWWWWWWWjjjHjKKKK",
    ".........KKOOOTTTTTIIPPPPPFFFFWWWWWWWWWWWWKHKFIKK",
    "..........KKOOOTTTTIIPPPPPFFFFWWWWWWWWWWWWWHWFKK.",
    "..........KKOOOOOOOOIFFFFFFFFFFWWWWWWWWWWHHWFFKK.",
    "..........KTKOOOOOOOIFFFFFFFFFFFWWWWWHHHHWWFFFKK.",
    ".........KTTKJOOOOOOOFFFFFFFFFFFFFWWWWWWWFFFFFKK.",
    "........KTTTTKJJOOOOOIFFFFFFFFFFFFFFFFFFFFFFFKK..",
    ".......KTTTTTTKJJJJJJIIFFFFFFFFFFFFFFFFFFFFFKK...",
    ".......KTTTTTTTKJJJJJJIIIFFFFFFFFFFFFFFFFFKKK....",
    "......KTTTTTTTTTKHJJJJIIIIIIFFFFFFFFFFFKKKKK.....",
    "......KTTTHHHTTTTKKHHHHHHIIIIIIIIIIIKKKKKK.......",
    "......KHHHTTTHHHTWWKKKHHHHHHHHIIIIKKKKK..........",
    ".....KHTTTTTTTTOHWWWWWKKKKKKKKKKKKIIK............",
    "....KHTTTTTTTTTTOHWWWWWWWWWWWFFFFFIIOK...........",
    "...KHTTTIIIIITTTTOHWWWWWWWWWFFFFFFIIOK...........",
    "..KHTTTITTTTTTTTTOOHWWWWWWWWFFFFFIIIOK...........",
    ".KHTTTITTTTTTTTTTOOJHWWWWWWFFFFFFIIIOK...........",
    ".KHTTITTTTTTTTTTTOOJHWWWWWFFFFFFIIIIOK...........",
    "KHTTTTTTTTTTTTTTTOOJHHWWFFFFFFFFIIIIOK...........",
    "KHTTTTTTTTTTTTTTOOOJJHFFFFFFFFFIIIIOOK...........",
    "KHTTTTTTTTTTTTTTOOOJHHFFFFFFFFIIIIIOOK...........",
    "KHTTTTTTTTTTTTTOOOJHHHFFFFFFFIIIIIOOOK...........",
    "KHTTTTTTTTTTTTOOOOJHHHFFFFFFIIIIIOOOK............",
    "KHOTTTTTTTTTTOOOOJJHHHFFFFFIIIIIIOOOK............",
    "KHOOTTTTTTTOOOOOJJHHHHFFIIIIIIIIOOOOK............",
    ".KHOOOOOOOOOOOOJJJHHHIIIIIIIIIIOOOOKK............",
    ".KHJOOOOOKKKKOJJJHHHHIIIIIIIIOOOOOJJHK...........",
    "..KHJOKKKOOOOKKKKKHHIIIIIIIOOOOOOOJJHHK..........",
    "...KHKOOOOOOOOOOOOKKKOOOOOOOOOOOOJJJHHjK.........",
    "....KKOOOOOIIIIIIIIOOKOOOOOOOOOJJJJHHHjK.........",
    "....KKOOOOOOOOOOOOOIIOKKOOOOOJJJJJHHHjjK.........",
    "....KKHOOOOOOOOOOOOOOIIOKHJJJJJHHHHHjjK..........",
    "....KKHHHOOOOOOOOOOOjOOOOKHHHHHHHjjjjK...........",
    ".....KKKHHOOOOOOOOOOOjOOOKjjjjjjjjjKK............",
    "......KKKHHHHOOOOOOOOOjOOKKKKKKKKKK..............",
    "........KKKHHHHHHHOOOOHHHKK......................",
    ".........KKKKKHHHHHHHHHHKK.......................",
    "...........KKKKKKKKKKKKKK........................",
    "..............KKKKKKKKKK........................."
  ] };
  const paws = { x: 24, y: 31, rows: [
    "....KKKKK...................",
    "...KHHHHHK..................",
    "..KHJOJJJHK.................",
    ".KHOOOOOJJHK...........K....",
    "KHHOOOOOOJJHK........KKHKK..",
    "KHOOTTOOOOJJHKKKKKKKKOOOHHK.",
    "KHHOOOTTTOOJJHHHHHHHHOOOJHjK",
    "KHHOOOOOOTOJJJOOOOJJJHOOJHHK",
    "KHHHOOOOOOIOOOOOOOOOJJHOJHHK",
    ".KHHHOOOOOOIIOOOTTTOJJHHJHHK",
    "..KHHHOOOOOOTIITJJJJOJHHJHjK",
    "...KHHOOOOOOOOOOOOOOJJHHHHjK",
    "...KHHHOOOOOOOOOOOOOJJHHHjjK",
    "....KHHHOOOOOOOOHHHHHHHHHjK.",
    ".....KHHHJOOOOJJJHHHHHHjjjK.",
    "......KHHHHHHHHHHHHHHHjjjK..",
    ".......KHHHHHHHHHHHHHKKKK...",
    "........KHHHHHHHHKKKK.......",
    ".........KKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const a=t*Math.PI/30,hold=pulse(t,12,22,34,45);
    bend(plume,(j,y)=>(48-y)*.07*Math.sin(a+.06*y),-Math.round(1.4*Math.sin(a)));
    paint(squirrel);
    turn(paws,30,36,-.27*hold*180/Math.PI,-Math.round(2*hold),0,true);
    return canvas;
  };
})();
return squirrel_plain_iso;
},
function(){
const deer_iso = (() => {
  // シカ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", O: "#c87738",
    H: "#653728", T: "#d9934a", F: "#fff2ce", I: "#ffdf9e",
    J: "#984e2f"
  };
  const deer = { x: -1, y: -1, rows: [
    ".........................KKK...........................KKK.......",
    "........................KKKKK.........................KKKKK......",
    ".......................KKHOHKK.......................KKHOHKK.....",
    ".....................K.KKHOHKK...K...............K...KKHOHKK.K...",
    "....................KKKKKHOHKK..KKK.............KKK..KKHOHKKKKK..",
    "...................KKHKKKHIHKK.KKHKK...........KKHKK.KKHIHKKKHKK.",
    "..................KKHTHKKHIOHKKKHTHKK.........KKHTHKKKHOIHKKHTHKK",
    "..................KKHTHKKHHIHKKKHTHKK.........KKHTHKKKHIHHKKHTHKK",
    "...................KKHTHKKHIHKKKHTHKK.........KKHTHKKKHIHKKHTHKK.",
    "...................KKHTTHHHOIKKKHTHKK.........KKHHTKKKIOHHHTTHKK.",
    "....................KKHHTTTHIOHHTHKK...........KKHTHHOIHTTTHHKK..",
    ".....................KKKHHHHHIIHTHKK...........KKHTHIIHHHHHKKK...",
    "......................KKKKHHHHHIIHHKK.KKKKKKKKKKHHIIHHHHHKKKKKK..",
    "........................KKKKKHHHHHOHKKHHHHHHHHHHOHHHHHKHHHHHHHHK.",
    "..........................KKKKKHHHOHHHTTTTTTTTOHHHHHKHHHHHHHHHHHK",
    ".............................KKKKHHHTTTTTTTTTTTTOHHHHHHHHHHOOHHK.",
    "...............................KKHTTTTTTTTTTTTTTTOOHHHHHOOOOHHHK.",
    "...............................KHTTTTTTTTTTTTTTTTTOOHHOOOOPHHHK..",
    "..............................KHTTTTTTTTOOOTTTTTITTTJOOOPPOHHHK..",
    ".............................KHTTTTTTOOOTTTOOTTTIIITTJPPOOHHHK...",
    ".............................KHTTTTTTTTTTTTTTTTTTIIITJOOOHHHHK...",
    "............................KHTTTTTTTTTTTTTTTTTTTIIIITJHHHHHK....",
    "............................KHTTTTTTTTTTTTTTTTTTTIIIITTHHHHK.....",
    ".KKK........................KHTTTTTTTTTTTTTTTTTTTTIIIITHHKK......",
    "KHHHKKKK....................KHTTTTTTTTTTTTTTTHHHHHHHHHTTHK.......",
    "KHHHHHHHKK..................KHTTTTTTTTTTTTTHHIFFFFFFFFHHHHKKK....",
    ".KFFFFFHHHKKKKKKKKKKK.......KHTTTTTTTTTTTTHIFFFFFFFFFFFFFHHHHK...",
    ".KHFFFFFFHHTTTTTOOOOOKKKK...KHOTTTTTTTTTTHIFFFFFFFFFFFFFFFHHHHK..",
    "..KHFFFFOOTTTTTTTTTOOOOOOKKKKHOOTTTTTTTTHIIFFFFFFFFFFFFFHHHHHHHK.",
    "..KHHFFOOTTTTTTTTOOTTTTOOOOOKHOOOTPPPPPTHIIFFFFFFFFFFFFHHHHHHKHHK",
    "...KHHOOTTTTTTTITOOOJOOTTOOOJJHOOOPPPPPOHIIFFFFFFFFFFFFHHHHHKKHHK",
    "...KHHOTTTTTTTFFFOOOIJOOOTTOJJHJOOOOOOOOHIIIFFFFFFFFFFFHHHHKKKHHK",
    "....KOOTTTITTTTTTOOFFFOOOOOJJJOHJJOOOOOOOHIIIFFFFFFFFFFFKKKKKFHHK",
    ".....KOTTFFFTTTTOOOOJJHOOIOJJJOOHJJJJJJJJJHIIIIFFFFFFFFFKKFFFFHHK",
    ".....KOTTTTTTTTTOOOOJJHOFFFJJOOOOHHJJJJJJJJHIIIIFFFFKKKKFFFFFIHHK",
    ".....KOTTTTTTTTOOOOIJJHOOOJJJOOOOOHHHHHHHHHHHIIIIIIFFFFFFFFIIHHK.",
    ".....KOOOTTTTTIOOOFFFJHOOOOJIOOOOOFFHHHHHHHHHHHIIIIIIIIIIIIIHHK..",
    ".....KOOOIOOOFFFOOOJJJHIOOOFFFOOOOFFFFHHHHHHHHHHHHIIIIIIIIHHHK...",
    ".....KOOFFFOOOOOOOJJJHFFFOOOOOOOOOFFFFFFFFFFKKKHHHHHHHHHHHHHK....",
    ".....KJOOOOOOOOOOJJJHHHOOOOOOOOOOOFFFFFFFFFFHKKKKKHHHHHHHHKK.....",
    ".....KKOOOOOJJOJJJJJHHOOOOOOOOOOOOFFFFFFFFFJHKK...KKKKKKKK.......",
    ".....KKOOOOOJJJJJHJHHHOOOOOOOOOOOFFFFFFFFFFJHKK..................",
    ".....KKOOOOJJJJJHJHHHOOOOOOOOOOOFFFFFFFFFFJJHKK..................",
    "....KKOOOOOJJJJHHHHHOOOOOOOOOOJJFFFFFFFFFFJJHKK..................",
    "....KKOOOOOJJJHHHHHIOOOOOOOOOOJJJFFFFJFFFJJJHKK..................",
    "...KKOJOOOOJJHHHHHIIIIIIOOOOOOJJJFFFFJJHHJJJHKK..................",
    "...KKOJOOOJJHJKKHJHHIIIIIIIIIIIIJJFFJJJKHJJJHKK..................",
    "...KKOJOOOJHJKKKHJJJJHHHIIIIIIIIIIIFJJKKHJJJHKK..................",
    "...KKOJOOJJHJKKKHJJJJHKKKHHHHHHHHHHKKKKKHJJJHKK..................",
    "...KKOJOJJHJK.KKHHJJJHKK.KKKKOOOJHKK..KKHJJJJKK..................",
    "...KKOJJJJJJK..KKHJJJHKK...KKOOOJHKK..KKHJJJJHKK.................",
    "...KKHOOJJJKK..KKHJJJHKK...KKOOOJHKK..KKHHJJJHKK.................",
    "...KKHOOOJHKK.KKKKKKKKKK...KKOOOJJKK...KKHJJJHKK.................",
    "....KKOOOJHKK.KKKHHHHHKKK..KKHOOOJHKK..KKHJJJHKK.................",
    "....KKOOOJHKK.KKKKKKKKKKK..KKHOOOJHKK.KKKKKKKKKK.................",
    "...KKKKKKKKKK.KKKKKKKKKKKK..KKOOOJHKK.KKKHHHHHKKK................",
    "...KKKHHHHHKKKKKKKKKKKKKKK..KKOOOJHKK.KKKKKKKKKKK................",
    "...KKKKKKKKKKK.KKKKKKKKKK..KKKKKKKKKK.KKKKKKKKKKKK...............",
    "...KKKKKKKKKKKK.KKKKKKKK...KKKHHHHHKKKKKKKKKKKKKKK...............",
    "...KKKKKKKKKKKK............KKKKKKKKKKK.KKKKKKKKKK................",
    "....KKKKKKKKKK.............KKKKKKKKKKKK.KKKKKKKK.................",
    ".....KKKKKKKK..............KKKKKKKKKKKK..........................",
    "............................KKKKKKKKKK...........................",
    ".............................KKKKKKKK............................"
  ] };
  const ear = { x: 16, y: 14, rows: [
    ".KKKKKKKKK..........",
    "KHHHHHHHHHKK........",
    "KHOOOOOOOOHHKK......",
    ".KHOOOOOOOOOHHKK....",
    ".KHHOPPOOOOOOOHHKK..",
    "..KHHOPPPPOOOOOOHHK.",
    "..KHHOOPPPPPPPOOOOHK",
    "...KHHOOPPPPPPPPOHHK",
    "...KHHHOOPPPPPPOHHHK",
    "....KHHHHOOPPOOHHHHK",
    ".....KKHHHHHOOHHHHHK",
    ".......KHHHHHHHHHKK.",
    "........KKHHHKKKK...",
    "..........KKK......."
  ] };
  const eye = { x: 38, y: 20, rows: [
    "..KKK..",
    ".KKWWK.",
    ".KKWWK.",
    "KKKKKKK",
    ".KKKKK.",
    ".KHHHK.",
    "..KKK.."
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
    const perk=pulse(t,12,16,17,24)+pulse(t,27,30,31,38);
    paint(deer);
    turn(ear,32,21,.37*perk*180/Math.PI,0,0,true);
    if(t===41||t===42||t===62||t===63)stroke(39,23,43,24,2,"K");
    else paint(eye);
    return canvas;
  };
})();
return deer_iso;
},
function(){
const bear_iso = (() => {
  // クマ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", O: "#9c5c36", H: "#552b21", T: "#cb8650",
    I: "#ffd392", J: "#7d4026", j: "#391f24"
  };
  const paws = { x: 1, y: 25, rows: [
    ".....KKK...........KKK........KKK.............KKK.........",
    "...KKHHHKK.......KKHHHKK....KKHHHKK.........KKHHHKK.......",
    "..KHJJJHHHK.....KHHHHHHHK..KHJJJHHHK.......KHHHHHHHK......",
    ".KJJJJJJJHHK...KHHHHHHHHHKKJJJJJJJHHK.....KHHHHHHHHHK.....",
    "KjJJJJJJJHHjK.KjHHHHHHHHHKjJJJJJJJHHjK...KjHHHHHHHHHjK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJJJJJJHHK.KHHHHHHHHHHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJHJJJJJJHHK.KHHHJJJJJJHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJHJJJHHHHK.KHHJJJJJJJJKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJJHHHJJHHK.KHJJJJJJJJHKJJJJJJJJJHHK...KHHHHHHHHHHHK....",
    "KJJJOOOOOOOOJKKHJJJJJJJJHKJJJJJJJJJHHK...KHHHJJJJJJHHHK...",
    "KJJOOOOOOOOOOJKHHJJJJJHHHKJJJJJJJJJHHK...KHHJJJJJJJJHHHK..",
    "KJOOOOOOOOOOOJHKHHHHHHHHHKJJHJJJJJJHHK...KHJJJJJJJJHHHHHK.",
    "KOOOOOOOOOOOJJHjKHHHHHHHHKJJJHJJJHHHHK...KHJJJJJJJJHHHHHjK",
    "KOOOOOOOOOOJJJHjKHHHHHHHHKJJJJHHHJJHHK...KHHJJJJJHHHHHHHjK",
    "KJOOOOOIOJIJJIjjKKjjHjjjjKJJJOOOOOOOOJK..KHHHHHHHHHHHHHjjK",
    ".KJJJJHjJHjHHjjK..KKKKKKKKJJOOOOOOOOOOJK..KHHHHHHHHHHHjjK.",
    "..KHJJJjHHjHjjK..........KJOOOOOOOOOOOJHK..KHHHHHHHHjjjK..",
    "...KjHHHHjjjjK...........KOOOOOOOOOOOJJHjK..KjjHjjjjjjK...",
    "....KKKKKKKKK............KOOOOOOOOOOJJJHjK...KKKKKKKKK....",
    ".........................KJOOOOOIOJIJJIjjK................",
    "..........................KJJJJHjJHjHHjjK.................",
    "...........................KHJJJjHHjHjjK..................",
    "............................KjHHHHjjjjK...................",
    ".............................KKKKKKKKK...................."
  ] };
  const bear = { x: 0, y: 1, rows: [
    "................................................KKKKKKK.......",
    "...............................................KKKKKKKKK......",
    ".......................KKKKK..................KKOOOOOOJKK.....",
    ".....................KKjjjjjKK...............KKOOOOOOOOJKK....",
    "....................KjjOOOOJjjK....KKKKKKKKKKKOOOOOOOOOOJKK...",
    "...................KjOOOOOOOOJjKKKKjjjjjjjjjjjOOOOOjjjOOJJKK..",
    "..................KjOOOOOOOOOJJjjjjJJJJJJJJJJJjjjjjjjjjjJJHKK.",
    ".................KjOOOOOOOOOOJJJJJJOOOOOOOOOOOJJJjjjjjjjjJHKK.",
    "................KjOOOOOOjjjjjJJJHOOOOTTTTTTTOOOOOJJjjjjjjHHKK.",
    "................KjOOOOOjjjjjjjJJJOTTTOOOOOOOOOOOOOJJHjjjjHHKK.",
    ".............KKKjJOOOOjjjjjjjjjJJHOOOOOOOOOOOOOOOOOJJHjjjHjKK.",
    "..........KKKOOOjJOOOjjjjHHHHHjjHHOOOOOOOOOOOOOOOOOOJJHjjHjKK.",
    "........KKOOOOOOjJOOOjjjHHHHHHHjHHOOOOOOOOOOOOOOOOOOOJJHjjjKK.",
    "......KKOOOOOOTTjJOOOjjjHHHHHHHjHHOOOOOOOOOOOOOOOOOOOJJJHjKK..",
    ".....KOOOOOOTTOOjJJJOjjjHHHHHHHjHHOOOOOOOOOOOOOOOOOOOOJJJjK...",
    "....KOOOOOTTOOOOOjJJJjjjHHHHHHHjHOOOOOOOOOOOOOOOOOOOOOJJJJjK..",
    "...KOOOOTTOOOOOOOjJJJJjjHHHHHHHHHOOOOOOOOOOOOOOOOOOOOOOJJJjK..",
    "..KJOOOOOJOOOOOOOOjJJJJjjHHOOOHHOOOOOOOOOOOOOOOOOOOOOJJJJJJjK.",
    "..KOOOOOJOOOOOOOOOOjHJJJjOOjjHHOOOOOOOOOOOOOOOOOOOOOKKJJJJJjK.",
    ".KOOOOJJOOOOOOOOOOOOjHHHOHHHHHOOOOOOOOOOOOOOOOOOOOOKKWKJJJJJjK",
    ".KOOJJOOOOOOOOOOOOOOjJJHHHHHJJOOOOOKKKOOOOOOOOOOOOOKKKKJJJJJjK",
    "KOOOOOOOOOOOOOOOOOOOjJJJJJJJJJJOOOKKWWKOOOOOOOOOOOJKHHKJJJJJjK",
    "KOOOOOOOOOOOOOOOOOOOjJJJJJJJJJJJOOKKWWKOOOOOOOOOOJJJKKJJJJJJjK",
    "KOOOOOOOOOOOOOOOOOOOjJJJJJJJJJJJJJKKKKKOOOOOOOJJJJJJJJJJJJJJjK",
    "KOOOOOOOOOOOOOOOOOOOjJJJJJJJJJJJJJKHHHKJJJJJJJJJJJJJJJPPPPJJjK",
    "KOOOOOOOOOOOOOOOOOOOjJJJJJJJJJJJJJJKKKJJJJJJJJJJJJJJJJPPPPJJjK",
    "KOOOOOOOOOOOOOOOOOOOjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK",
    "KJJOOOOOOOOOOOOOOOOOOjJJJJJJJJJPPPPPJJJJJJJJJJJJJJJJJJJJJJJjK.",
    "KJJOJJOOOOOOOOOOOOOOOjHJJJJJJJJPPPPPJJJJJJJJJJJJJJJJJJJJJJjjK.",
    "KJJJJJJJOOOOOOOOOOJOOjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK.",
    "KJJJJJJJJJJOOOOOJJOOOOjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjK..",
    "KJJJJJJJJJJJJJJHJJOOOOjHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJjjjK..",
    "KJJJJJJJJJJJJJJJHJJOOOOjHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJjjjK...",
    "KJJJJJJJJJJJJJJJHJJOOOOjHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJjjjjK...",
    "KJJHJJJJJJJJJJJJJHJOOJJOjHHHHHHHHHHJJJJJJJJJJJJJJJJJjjjjjK....",
    "KJJJHJJJJJJJJJJJHJJJOJJJJjHHHHHHHHHHHHJJJJJJJJJJJjjjjjjjK.....",
    ".KJJHJJJJJJJJJJJHJJJHOJJJJjHHHHHHHHHHHHHHHHHHHHjjjjjjjjK......",
    ".KJJJHJJJJJJJJJHJJJJHJJJJJJjjHHHHHHHHHHHHHHHjjjjjjjjjjK.......",
    ".KJJJHHJJJJJJJJHJHHJJHJJJJJJjjjHHHHHHHHHHjjjjjjjjjjjjK........",
    ".KJJJJJHHJJJJJHHHHHHJHJJJJJJJJjjjjjjjjjjjjjjjjjjjjjKK.........",
    ".KJJJJJJJJJJJJJHHHHHJJHJJOJJJJJJjjjjjjjjjjjjjjjjjKK...........",
    ".KJJJJJJJJJJJJHHHHHHHJHJJJOJJJJJJJJjjjjjjjjjjjKKK.............",
    ".KJJJJJJJJJJJKKjjjjHHJJHHJOJJJJJJJJJJHHHHHjjjK................",
    ".KJJJJJJJJJJK..KKjjjjjJJJHJOOJJJJJJJHHHHHjjKK.................",
    ".KJJJJJJJJJK.....KKjjjjHJJJJJOOJJJJJHHHHjjK...................",
    "..KJJJJJJJK........KKKKjHHJJJJJJJJJJJHHKKK....................",
    "...KKJJJJK.............KKKHJJJJJJJJHHKK.......................",
    ".....KKJK.................KKHJJHHHHKK.........................",
    ".......K....................KKKKKKK..........................."
  ] };
  const muzzle = { x: 35, y: 22, rows: [
    ".........IIIIIIT.........",
    "......IIIIIKKKKKKKKK.....",
    "....IIIIIIKKBBBBBBBDK....",
    "...IIIIIIKBBIIIBBBBDKK...",
    "..IIIIIIKDDBBBBBBBBDDKT..",
    ".IIIIIIIKKDBBBBDDDDDDKIO.",
    ".IIIIIIIIKDDDDDDDDDDKIIO.",
    "TIIIIIIIIKKKDDDDDDKKKIIIH",
    "TIIIIIIIIIKKKKDDKKKKIIIIH",
    "TIIIIIIIIIIKKKKKKKKIIIIIH",
    "TTIIIIIIIIIIIKKKKIIIIIIOH",
    "TTTIIIIIIIIIIIIHIIIIIIIHH",
    ".TTTTIIIIIIIIIIHIIIHHIHH.",
    ".TTTTTIIIHHIIHHIHHHIIHHH.",
    "..TTTTTTIIIHHIIIIIIOHHH..",
    "...OTTTTTTIIIIIIIOHHHH...",
    "....OOOOOOOOOOOOHHHHH....",
    "......HOOOOOOHHHHHH......",
    ".........HHHHHHH........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const lift=Math.sin(t*Math.PI/15);
    const nose=pulse(t,14,19,22,29)+pulse(t,30,33,35,42);
    paint(paws);
    const h=Math.round(lift);
    paint(bear,0,h);
    paint(muzzle,1,2+h-Math.round(2*nose));
    return canvas;
  };
})();
return bear_iso;
},
function(){
const wolf_iso = (() => {
  // オオカミ　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#495579", S: "#707f9e",
    A: "#9cb9d0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", p: "#ff90b5"
  };
  const tail = { x: -1, y: 22, rows: [
    "...............KKKK....",
    "...........KKKKDDDDK...",
    "..........KDDDDDBDDDK..",
    ".........KDDDDBBSSDDK..",
    "........KDDDBSSSSSDDDK.",
    "........KDBSSSSSSBDDDK.",
    ".......KDBBSSSSSSBDDDDK",
    "......KDDBSSSSSSBBBDDDK",
    ".....KDDBBSSSSSSBBBDDK.",
    ".....KDDBSSSSSSBBBBDDK.",
    ".....KDBBSSSSSSBBBDDDK.",
    ".....KDBSSSSSSBBBBDDK..",
    "....KDDBSSSSSBBBBDDDK..",
    "....KDDBSSSSBBBBBDDDK..",
    "....KDBBSSBBBBBBDDDK...",
    "....KDBBSBBBBBBBDKDK...",
    "...KDDBBBBBBBCBDDKK....",
    "...KDDBBCBBBCCDDK......",
    "..KDDBBCCBCCCBDDK......",
    "..KDDCCCCCCCCDDK.......",
    ".KDDCCCCCCCCDDDK.......",
    ".KDDBCCCCCCCDDK........",
    "KDDBBBCCCCCDDK.........",
    ".KKDDCCCCDDDK..........",
    "..KDDCCDDDDK...........",
    ".KDDCDDDDDK............",
    ".KDDDDDDKK.............",
    "KDDDKKKK...............",
    ".KKK..................."
  ] };
  const wolf = { x: 5, y: -1, rows: [
    "................KK......................................",
    "...............KKKKK...........................K........",
    "..............KKDDKKKK.......................KKKK.......",
    "..............KKDDDDKKKK....................KKKDKK......",
    "..............KKDSDDDDKKK..................KKDDDKK......",
    "..............KKDSSSDDDDKK...............KKKDDSDKK......",
    "..............KKDSSSSSDDDKK.............KKKDSSSDKK......",
    "..............KKDDSpSSSSDDKK..........KKKDDSSpSDKK......",
    "...............KKDSppSSSSDDKK.......KKKKDSSSppSDKK......",
    "...............KKDSSppSSSSDKK...KKKKKKDDSSSpppSDKK......",
    "...............KKDSSppppSSSDKKKKKKKKDDSSSSpppSSDKK......",
    "...............KKDSSpppppSSDDKKKDAAAASSSSppppSSDKK......",
    "...............KKDDSppppppSSAAAAAAAAAAASpppppSSDKK......",
    "...............KKDDSSpppppSAAAAAAAAAAAAAAppppSDKK.......",
    "...............KKDDSSppppAAAAAAAAAAAAAAAAAApSSDKK.......",
    "...............KKDDSSpppAAAAAAAAAAAAAASSSSppSSDKK.......",
    "...............KKDDSSSSppAAAAAAAAAAAAASSSSSSSSDKK.......",
    "...............KKDDDSSSSSSSAAAAAAAAAAASSSSSSSSDKK.......",
    "................KKDDSSSSSSSSSAAAAAAAAASSSSSSSSDKK.......",
    "...............KKKDDSSSSSSSSSAAAAAAAAASSSSSSSSDKK.......",
    "............KKKBBKDSSSSSSSSSSSAAAAAAAASSSSSSSSSKK.......",
    "..........KKBBBBBKDSSSSSSSSSSSSAAAAAAASDDDSSSSSSKKK.....",
    ".........KBBSASSSKSSSSSCCSSSSSSSAAAAAADCCCDDDDDSSKKK....",
    "........KBAAAAAAKSSSSCCCCCCSSSSSAAAAADCCCCCCCCCDDDDKK...",
    ".......KBAAAAAAKSSSSCCCCCWWCCSSSSAADDCCCWWWWCCBBBBDDKK..",
    "......KBAAAAAAKKSSCCCCCWWWWWWWCSSWDCCCWWWWWWWBBBBBBDDKK.",
    "......KSAAAAAKDSSCCCCCWWWWWWWWWWWDCCWWWWWWWWBBBBBBDDKDKK",
    "......KAAAAAKDSCCCCCWWWWWWWWWWWWDCWWWWWWWWWWBBBBBDDDKDKK",
    ".....KBAAAAKDDCCCCCWWWWWWWWWWWWWDCWWWWWWWWWWDDDDDDDKKDKK",
    ".....KSAAAAAKDDDCCCCWWWWWWWWWWWWDCWWWWWWWWWWWDDDDDKKCDKK",
    ".....KSAAAAAAKKDDDCCCCWWWWWWWWWDCCCWWWWWWWWWWWKKKDKCDKK.",
    "....KKSAAAAAAAAKKDDDDCCCWWWWWWWDCCCWWWWWWWWWWWWDDWCCDKK.",
    "....KKSSAAAAAASSSKKDDDCCCCCCCWWDCCCWWWDDWWWWWDDWWCCCDKK.",
    "...KKDSSSAAASSSSSSSKKCCCCCCCCCWWDCCCCWWWDDDDDWWWWCCDKK..",
    "...KKDSSSSSSSSSSSSSSKCCKKCCCCCCCWDCCCCCWWWWWWCCCCDDKK...",
    "...KKDSSSSSSSSSSSSSSSKKBBKKCCCCCCCDCCCCCCCCCCCCDDKKK....",
    "...KKSSSSSSSSSSSSSSSBBBBBBWKKCCCCCCDDDDDCCCCCDDKKKK.....",
    "..KKDSSSSSSSSSSSSDSBBBBBBCWWWKKCCCKKKKKKDDDDDKKKK.......",
    "..KKDSSSSSSSSSSSSDBBBBCCCCCWWWWKKKWCCCCWKKKKKKK.........",
    "..KKSSSSSSSSSSSSDBCCCCCCCCCWWCCWWWWCCCCCCCCKK...........",
    ".KKDSSSSSSSSSSSBCCCCCCCCCCCWCCCWWWCCCCCCCCDKK...........",
    ".KKDSSSSSSSSSSBDBBCCCCCCCCCCCCCCWWCCCCCCCBDKK...........",
    ".KKDSSSSSSSSSSBDBDDDCCCCCCCCCCCCWCCDCCCCBBDKK...........",
    ".KKSSSSSSSSSSKDDBBDDDDCCCCCCDCCCCCCDDCCBBBDKK...........",
    "KKDSSSSSSSSSSDKDBBBBBDDDCCDDDDCCCCDDDCBBBBDKK...........",
    "KKDSSSBSSSSSDKKDDBBBSSSKKDDDDDCCCCKKDBBBBBDKK...........",
    "KKDSSSSSSSSDK.KKDSSSSSSSKDSSSBBCCKKKDBBBBBDKK...........",
    "KKDSSSSSSSKK..KKDSSSSSSSKDSSSBBDCKKKDBBBBBBKK...........",
    "KKDDSSSSBBKK..KKBSSSSSSBKDSSSBBDKKKKDBBBBBBDKK..........",
    ".KKDSSSSBBDKK..KKBBBBBDBKDSSSBBDKKKKDDBBBBBDKK..........",
    ".KKDDSSSSBBKK..KKDBBBBDDKDSSSBBDKK.KKDBBBBBDKKK.........",
    "..KKDSSSSBBDKKK.KKKKDDDKKDSSSBBDKK.KKDBBBSSSKKKK........",
    "..KKDDSSSWWCKKKK.KKKKKKKKDSSSSBBKK.KKDSSSSSSSBBKK.......",
    "...KKDWWWWWWCCAKK...KKKKKDSSSSBBDKKKKDSSSSSSSBBKK.......",
    "...KKDWWWWWWCCAKK......KKDDSSSBBDKKKKBSSSSSSBBBDKK......",
    "...KKCWWWWCCCAASKK......KKDSSSBBDKKKKKBBBBBDBBDKK.......",
    "....KKCCCCCDAASKK.......KKDSSSWWCKKKKKDBBBBDDDDKK.......",
    "....KKAAAAADSSSKK.......KKDWWWWWWCCAKKKKKDDDKKKK........",
    ".....KKKKSSDKKKK........KKDWWWWWWCCAKKKKKKKKKKK.........",
    "......KKKKKKKKK.........KKCWWWWCCCAASKK..KKK............",
    ".........KKK.............KKCCCCCDAASKK..................",
    ".........................KKAAAAADSSSKK..................",
    "..........................KKKKSSDKKKK...................",
    "...........................KKKKKKKKK....................",
    "..............................KKK......................."
  ] };
  const gaze = { x: 35, y: 15, rows: [
    "D.................D",
    "DDD.............DD.",
    "KKKDD........KDDD..",
    ".KGGKKK.....KKGGK..",
    ".KYWKKK.....KWGYK..",
    ".KYGKKK.....KKGGK..",
    "..KGKK.......KKK...",
    "...KK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 68;
    const a=t*Math.PI/34;
    bend(tail,(j,y)=>Math.sin(2*a-j*.09)*(y-24)*.16);
    paint(wolf);
    const narrow=pulse(t,15,21,26,31);
    stretch(gaze,44,19,1,1-.65*narrow,-4);
    return canvas;
  };
})();
return wolf_iso;
},
function(){
const lion_iso = (() => {
  // ライオン　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#d37624", H: "#733123",
    T: "#eba139", F: "#fff2ce", I: "#ffdf9e", J: "#ab4822",
    j: "#482333"
  };
  const tuft = { x: -1, y: 3, rows: [
    "....K.................",
    "...KHK................",
    "...KHHK...............",
    "..KHJHHK..............",
    "..KHJJHK..............",
    ".KHJOJJHK.............",
    ".KHJOJJHHK............",
    "KHJJOJJJHK............",
    "KHJOJJJJJHK...........",
    ".KJOJJJJJHK...........",
    ".KHJOJJJJHHK..........",
    ".KHJOJJJJHHK..........",
    ".KHJJJJJHHK...........",
    "..KHHJJHHHK...........",
    "..KHHHHHHK............",
    "..KHHHHHHK............",
    "...KHHHHHK............",
    "...KHTGGHK............",
    "...KHTGGHK............",
    "...KHTGGHK............",
    "...KHTGGGK............",
    "...KHGTGGHK...........",
    "...KHHTGGGK...........",
    "....KHGTGGHK..........",
    "....KHHTGGGGKK........",
    ".....KHGTTGGGGKK......",
    ".....KHHGGTTGGGGKK....",
    "......KHHHGGTTGGGGKK..",
    ".......KHHHHGGTTGGGGK.",
    "........KKHHHHGGTTGGHK",
    "..........KKHHHHGGGGHK",
    "............KKHHHHHHHK",
    "..............KKHHHHK.",
    "................KKKK.."
  ] };
  const body = { x: 5, y: -1, rows: [
    "......................................K.................",
    "....................................KKKK................",
    "..........................KK.......KKKjKK...............",
    ".........................KKKKKKK.KKKjjjjKK..............",
    "............K..........KKKjjKKKKKKKjjjjjKK...KKKK.......",
    "...........KKKK.....KKKKKjjJJJJJKjjjjJjjjKKKKKKKKK......",
    "..........KKjKKKK.KKKKKJJJJJJJJJJJJJJJjjjKKKKjjjjKK.....",
    "..........KKjjjKKKKKJJJJJJJJJJJJJJJJJJJjjjjjjjjjjKK.....",
    "...........KKjjjjKJJJJJJJJJJJJJJJJJJJJJHHjjjjjjjjKK.....",
    "...........KKjjJjJJJJJJJJJJJJJJJJJJJJOJJHHGYYGGjjKK.....",
    "...........KKjjJJHHHHHJJJJJOOOOJJJJOOJOOJYYYYYGGjKK.....",
    "..........KKKjjHHYYYGGHHJJOJJJJJJOOJJJJJYYYYYYGGOKK.....",
    ".........KKKKKHYYYYYYGGOHOJJGYYYYYGGGGGGYYYYYHGGOHKK....",
    "........KKjjjHYYYYYYYYGGOHYYYYYYYYYYGGGGGYYHHHHHOHKK....",
    ".......KKKjjJHYYYYYHHHGGOHYYYYYYYYYYYGGGGGGHHHHHHHKK....",
    "......KKKKKJHGYYYYHHHHHGOHHYYYYYYYYYYYGGGGGGHHHHHHjKK...",
    ".....KKJJJJJHGYYYHHHHJHHOHHYYYYYYYYYYYGGGGGGGGHHHHjjKK..",
    "......KKJJJJHGYYYHHJJJJJOHHYYYYYYYYYYYGGGGGGGGHHHjjjjKK.",
    ".......KKJJJHGGGHHHJJJJJHHHYYYYYYYYYYYGGGOOOGGGHHjjjjKK.",
    ".......KKJJJHOGGGHJJJJJJJHHYYYYYYYYYGGGOOGGGOOGGHjjjKK..",
    ".......KKJJJJHOGGHHJJJJJHHGOOYYYYGGGGGGGGGGGGGGGOHjjKK..",
    ".......KKJJJJHOOOOHJJJJJHOOGGOOGGGGGGGGGGGGGGGGGGHjKK...",
    "......KKJJJJJJHHOOOHHJHOOGGGGGGGGGGGGGGGGGGGGGGGGHjKK...",
    "......KKJJJJJJJHHHHHHHHHGGGGGGGGGGGGGGGGGGGGGGGGGOjKK...",
    "......KKJJJJJJJJJHHHHHGGGGGGGGGGGGGGGGGGGGGGGGGGGOjKK...",
    "......KKJJJJJJJJJGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjKK...",
    "....KKYKJJJJJJJJJGGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjjKK..",
    "...KGYYKJJJJJJJJJGGGYGGGGGGGGGGGGGGGGGGGGGGGPPPPGGjjjKK.",
    "...KYYYKHJJJJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGPPPPGGjjjKK.",
    "..KYYYKjHJJJJJJJJGGGGGGGPPPPPGGGGGGGGGGGGGGGGGGGGGjjjjKK",
    ".KGYYYYKHJJJJJJJJGGGGGGGPPPPPGGGGGGGGGGGGGGGGGGGGGjjjKK.",
    ".KYYYYYKHHJJJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjjKK..",
    "KGYYYYYKHHHJJJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjjKK...",
    "KGGYYYYYKHJJJJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjjjKK..",
    "KGGYYYYYKHJJHJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOjjjKK..",
    "KGGGGGGGKJJHHHJJJJJGGGGGGGGGGGGGGGGGGGGGGGGGGGGGjjjjjKK.",
    "KGGGGGGGKJHHHHHJHHHHGGGGGGGGGGGGGGGGGGGGGGGGGGGjjjjjjKK.",
    "KTGGGGGGKjHHHHHJHHHHHGGGGGGGGGGGGGGGGGGGGGGGGGjjjjjjjjKK",
    "KTTTTTTTKjjHHHHHJHHHHOGGGGGGGGGGGGGGGGGGGGGGGOjjjjjjjKK.",
    "KTTTTTTTKjjHHHHHJHHHHHHOGGGGGGGGGGGGGGGGGGGOjjjjjjjKKK..",
    ".KOTTTTKjjjjHHHHHJHHHHHHOOOOOOOGGGGGGGGGOOOjjjjjjKKKK...",
    ".KTTTTTKjjjKjHHHHHJJHHHHHHOOOOOOOOOOOOOOOjjjjjjjjKK.....",
    ".KKTTTTTKKKTKjHHHHHHJJHHHHHHOOOOOOOOOOOjjjjjjjjjjKK.....",
    ".KKTTTTTTTTTKjjHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjKK.....",
    ".KKTTTTTTTTTOKjjHHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjKK.....",
    ".KKTTTTTTTTOOKjjjjHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjKK.....",
    ".KKTTTTTTTOOOOKjjjjjjjjjHjjjHjjjjjjjjjjjjKKKjjjjjKK.....",
    ".KKTTTTTTTOOOOKjjjjjjjjjjHjHjjjjjjjjjjjKKGGOKKKKKK......",
    ".KKGGTTTTTJJJJJKKKKKjjjjjjHjjjjjjjjjjjKGGGGOOKKKK.......",
    ".KKGGGGTTOKKKKGJJJJJKjjjjjjjjjjjjjjjjKGGGGGOOKK.........",
    ".KKGGGGGOOKKKKTGGGGTTKjjjjjjjKKKKKjjKKGGGGGOOKKK........",
    ".KKGGGGGGTTKKKTTTTTTJOKKjjjjjKOOKKKKKKGGGGGGTTKKK.......",
    "KKTGGGGGGTTTOKOOTTOOJOJJKjjjKGOOKKKKKTGGGGGGTTTOKK......",
    "KKGGGGGGGTTOOKKKOOOJJJJKKKjKGGOOKK.KKGGGGGGGTTOOKK......",
    "KKTGGGGTTTTJOKKKKKKKKKKKKGKGGGOOKK.KKTGGGGTTTTJOKK......",
    "KKTTTTTTJOOJJKK.KKKKKKKKKGGGGGOOKKKKKTTTTTTJOOJJKK......",
    "KKOOTTOOJOJJJKK........KKGGGGGGTTKKKKOOTTOOJOJJJKK......",
    ".KKKOOOJJJJKKK........KKTGGGGGGTTTOKKKKOOOJJJJKKK.......",
    "..KKKKKKKKKKK.........KKGGGGGGGTTOOKKKKKKKKKKKKK........",
    "....KKKKKKK...........KKTGGGGTTTTJOKK..KKKKKKK..........",
    "......................KKTTTTTTJOOJJKK...................",
    "......................KKOOTTOOJOJJJKK...................",
    ".......................KKKOOOJJJJKKK....................",
    "........................KKKKKKKKKKK.....................",
    "..........................KKKKKKK......................."
  ] };
  const jaw = { x: 35, y: 31, rows: [
    ".....HHHHHHHHH.....",
    "...HHFFFFFFFFIHH...",
    "..HFFFFFFFFFFFIIH..",
    ".HFFFFFFFFFFFIIIIH.",
    "HFFFFFFFFFFFFIIIIHH",
    "HFFFFFFFFFFIIIIIHHH",
    "HIIFFFFFIIIIIIIHHHH",
    ".HIIIIIIIIIIIIHHHH.",
    "..HIIIIIIIIHHHHHH..",
    "...HHHHHHHHHHHHH...",
    ".....HHHHHHHHH....."
  ] };
  const face = { x: 32, y: 25, rows: [
    "................HHH......",
    ".....HHHHHHHHHHHFFFHHH...",
    "...HHFFFFHHHHHHHFFFFFFH..",
    "..HFFFFFHKKKKKKKHFFFFFFH.",
    ".HFFFFFFFKKKKKKKFFFFFFFFH",
    "HFFFFFFFFFKKKKKFFFFFFFFFH",
    "HFFFFFFFFFFHHHFFFFFFFFFFH",
    "HFFFFFFFFFFFHFFFFFFFFFFFH",
    "HFFFFFFFFFFFHFFFFFFFFFFFH",
    "HFFFFFFFFFFFHFFFFFFFFFFH.",
    ".HFFHHFFFFFHFHHFFFHHFFH..",
    "..HFFFHHHHHFHHHHHHFHHH...",
    "...HHFFFFFHH...HHHH......",
    ".....HHHHH..............."
  ] };
  const eyes = { x: 35, y: 20, rows: [
    "...............KKK.",
    ".KKK..........KKWWK",
    "KKWWK.........KKWWK",
    "KKWWK.........KKKKK",
    "KKKKK.........KHHHK",
    "KHHHK..........KKK.",
    ".KKK..............."
  ] };
  const shut = { x: 34, y: 24, rows: [
    "KK...KK.......KK...KK",
    ".KKKKK.........KKKKK."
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
    const t = frame % 72;
    const yawn=pulse(t,13,24,32,42);
    turn(tuft,10,29,.18*Math.sin(t*Math.PI/18)*180/Math.PI,0,0,true);
    paint(body);
    paint(jaw,-3,Math.round(5*yawn));
    if(yawn){
      const h=Math.round(6*yawn);
      stroke(41,33,41,33+h,11,"j");
      disc("R",41,36+h,3,2);
    }
    paint(face,-3);
    paint(yawn>.16?shut:eyes,-3,-1);
    return canvas;
  };
})();
return lion_iso;
},
function(){
const tiger_iso = (() => {
  // トラ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", O: "#e7761c", H: "#733828",
    p: "#ff90b5", T: "#ffa226", F: "#fff2ce", I: "#ffecbd",
    J: "#b74c12"
  };
  const tail = { x: 1, y: 4, rows: [
    "....KKKKK.............",
    "...KKKKKKK............",
    "..KKKKKKKK............",
    ".KKKKKKKKK............",
    ".KKKKKKKOK............",
    ".KKKKKKOKK............",
    "KKKKKOOOK.............",
    "KOOOOOOKK.............",
    "KOOOOOOK..............",
    "KOOOKKKK..............",
    "KKKKKKK...............",
    "KKKKOOK...............",
    "KOOOOOKK..............",
    "KOOOOOOK..............",
    "KOOOOOOK..............",
    "KKOOOOOK..............",
    ".KOOKKKK..............",
    ".KKKKKKK..............",
    ".KKKOOOK..............",
    ".KOOOOOKK.............",
    ".KOOOOOOKK............",
    ".KOOOOOOOKK...........",
    ".KKOOOOOKOK...........",
    "..KKOOOKOKKKKKKK......",
    "...KKOKOKOOOOOOKKKKKK.",
    "....KKOKOOOOOOOOOOOOKK",
    "....KKKOOOOOOOOOOOOOOK",
    ".....KKOOOOOOOOOOOOOOK",
    "......KKOOOOOOOOOOOOOK",
    ".......KKKKKKOOOOOOOKK",
    "............KKKKKKKKK."
  ] };
  const body = { x: 6, y: 18, rows: [
    "...........KKKKKKKK................................",
    "........KKKOOOOKKOOKKKKK...........................",
    "......KKOOOOKKKKKOOOOOOHKKKK.......................",
    ".....KOOTTTTKKKKKOOKKKKKOOIIKKK....................",
    "....KOTTTTKTKKKKKOOKKKKKOOOOIIIKK..................",
    "...KOTTTKKKTTKKKKOOKKKKOOOOOOOIIIKK................",
    "...KTTKKKKKTTKKKKOOKKKKOOOOOOOOIIIIK...............",
    "..KTTTTKKKKTTKKKKOKKKKKOOOOOOOOOIIIIK..............",
    "..KTTTTKKKKKTKKKKOKKKKOOOOOOOOOOOIIIIK.............",
    ".KTTTTTTKKKKTTKKKOKKKKOOOOOOOOOOOOIIIIK..KKKKK.....",
    ".KTTTTTTKKKKTTTKKOKKKOOOOOOOOOOOOOOIIIIKKKKKKKK....",
    ".KKKTTTTTKKKTTTKKOKKKOOOOOOOOOOOOOOOIIIIKJJJJJKK...",
    ".KKKKKKTTTTKTTTTKOOKKOOOOOOOOOOOOOOOOIIIIOOOOJJKK..",
    "KKKKKKKKKKKTTTTTOOJKOOOOOOOOOOOOOOOOOIIIIOOOOJJKK..",
    "KKKKKKKKKKKKKTTOOOJKOOOOOOOOOOWOOOOOOOIIIIOOOJJHKK.",
    ".KTKKKKKKTTTTTJOOOJOOOOOOOOOOWWWOOOOOOIIIIOOOJJHKK.",
    ".KTTOOOOOOOTTTJOOOJOOOOOOOOOWWWWWOOOOOIIIIOOOJJHKK.",
    ".KTTOOOOOOKKTOJOOJJOOOOOOOWWWWWWWWOOOOIIIIOOOJJHKK.",
    ".KOTOOKKKKKOOJOOJJJOOOOOOWWWWWWWWWWOOOIIIIIOOJJHKK.",
    ".KOKKKKKKKOOOJOOJJJOOOOOWWWWWWWWWWWWOOIIIIOOOJJHKK.",
    "..KKKKKKKOOOOJOJJJOOOOOWWWWWWWWWWWWWWIIIIIOOOJJHKK.",
    "..KKKKKOOOOOJOJJJJOOOOOWWWWWWWWWWWWWWIIIIIOOOJJHKK.",
    "..KKKOOOOOOJOJJJJOOOOOOWWWWWWWWWWWWWIIIIIHOOOJJHKK.",
    ".KKHOOOOOOJOOJJJOOOOOOOWWWWWWWWWWWWWIIIIIOOOOJJHKK.",
    ".KKKOOOOOOOOJJJIIIOOOOOWWWWWWWWWWWWWIIIIOOOOOJJHKK.",
    ".KKKOOOOOOOOJHHHIIIIIIOWWWWWWWWWWWWIIIIHKKKKJJHKK..",
    ".KKKKKKOOOOKKKFHHHIIIIIWWWWWWWWWWWWIIHKKKKKKKKKKK..",
    ".KKKKKKKTJJHKKFFFFHHHIIIWWWWWWWWWWIHKKKKKKKOJJHKK..",
    ".KKHTTTTTJJHKKFFFFFFFHHHHWWWIIWWWWKKKKHOOOOOJJHKK..",
    ".KKHTTWWWWWHKKIFFFIIHIIHKKKWWTTJJHKKKKHOOFFFFIHKK..",
    ".KKHWWWWWWWWIKIIIIIIHIHHKKKKWKKJJHKKKKHFFFFFFFIIKK.",
    ".KKWWWWWWWWWWIKHIIIHHHHHKKKKKKKKKKKKKKFFFFFFFFIIHKK",
    ".KKWWWWWWWWWIIKKKHHHHHKKKKKKKKTJJHKKKKFFFFFFFFIIHKK",
    ".KKWWWWWWWWWIIKKKKKKKKKKKHTTTTTJJHKKKKFFFFFFFIIIHKK",
    ".KKWWWWWWHWIHBKK.KKKKK.KKHTTWWWWWHKKKKIFFFIIHIIHHKK",
    ".KKIWWWWIHIIHBKK.......KKHWWWWWWWWIKKKIIIIIIHIHHHKK",
    "..KKIIIIIHBBHKK........KKWWWWWWWWWWIKKKHIIIHHHHHKK.",
    "...KKKBBBHBKKK.........KKWWWWWWWWWIIKKKKKHHHHHKKK..",
    "....KKKKKKKKK..........KKWWWWWWWWWIIKK.KKKKKKKKK...",
    "......KKKKK............KKWWWWWWHWIHBKK...KKKKK.....",
    ".......................KKIWWWWIHIIHBKK.............",
    "........................KKIIIIIHBBHKK..............",
    ".........................KKKBBBHBKKK...............",
    "..........................KKKKKKKKK................",
    "............................KKKKK.................."
  ] };
  const ears = { x: 19, y: 0, rows: [
    ".............................KKKKKKK.....",
    "...........................KKTTTTTTTKK...",
    "..........................KTTTTTTTTTTOK..",
    ".....KKKKKKK.............KTTTTTKKKTTTTOK.",
    "...KKTTTTTTTKK...........KTTTKKKKKKKTTOK.",
    "..KTTTTTTTTTTOK.........KTTTKKKKKKKKKTOOK",
    ".KTTTTTKKKTTTTOK........KTTKKKKKpppKKKOOK",
    ".KTTTKKKKKKKTTOK........KTTKKKpppppppKOOK",
    "KTTTKKKKKKKKKTOOK.......KTKKKpppppppppKJK",
    "KTTKKKKKpppKKKOOK.......KTKKKpppppppppKJK",
    "KTTKKKpppppppKOOK.......KTKKKpppppppppKJK",
    "KTKKKpppppppppKJK.......KOTKKpppppppppJJK",
    "KTKKKpppppppppKJK........KOKKpppppppppJK.",
    "KTKKKpppppppppKJK........KOOKKpppppppJJK.",
    "KOTKKpppppppppJJK.........KJOKKKpppKJJK..",
    ".KOKKpppppppppJK...........KKJJKKKJJKK...",
    ".KOOKKpppppppJJK.............KKKKKKK.....",
    "..KJOKKKpppKJJK..........................",
    "...KKJJKKKJJKK...........................",
    ".....KKKKKKK............................."
  ] };
  const face = { x: 20, y: 6, rows: [
    ".................KKKKKKKKK................",
    ".............KKKKTTTKKKKKKKKK.............",
    "...........KKTTTKKTTKKKKKKTTKKK...........",
    ".........KKTTKKKKKTTTKKKKTTTKKKKK.........",
    "........KTTTTKKKKKTTTKKKKTTTKKKKKK........",
    "......KKTTTTTTKKKKTTTKKKKTTTKKKKOKK.......",
    ".....KTTTTTTTTKKKKKTTTKKKTTTKKKKTTOK......",
    "....KTTTTTTTTTTKKKKKKKKKTTTKKKKTTTTOK.....",
    "....KTTTTTTTTTTKKKKTKKKKTTTKKKKTTTTTK.....",
    "...KTTTTTTTTTTTTKKKTKKKKTTTKKKTTTTTTTK....",
    "..KTTTTTTTTTTTTTTTKTTKKKTTTKKTTTTTTTTOK...",
    "..KKKTTTTTTTTTTTTTTTTKKTTTTTTTTTTTTTTTK...",
    ".KTKKKKTTTTTTTTTTTTTTTKTTTTTTTTTTKKTTKJK..",
    ".KKKKKKKKTTTTKKTTTTTTTTTTTTTTTTKKTTTTKJK..",
    "KTKKKKKKKKKTTTTKKKKTTTTTTTTTTKKKKTTTKKKJK.",
    "KKKKKKKKKKKKKTTTKKKKKTTTTTTTTKKWWKTTKKKJK.",
    "KTTTTKKKKKKTTTTKKWWKTTTTTTTTTKKWWKTKKKJJK.",
    "KKKKTTTTTTTTTTTKKWWKTTTTTTTTTKKKKKTTTCCCK.",
    "KKKKKKKKTTTTTTTKKKKKTTTTTTTTTKHHHKCCCCCCK.",
    "KKKKKKKKKKKTTTTKHHHKTTTTTCCCCCKKKCCWWWWCK.",
    "KKKKKKKKKKKKTTTTKKKTTTTCWWWWWWWWWWWWWWCCCK",
    "KCCCCCKKKKKKKKTTTTTTTCHHHHHHHHWWWWWWWCCCCK",
    "KOKKKCCCCCCCCCCTTTTCWWHPPPPPPHWWWWWWWCCCCK",
    ".KTKKKKKKWWCCCCCCCWWWWWHPPPPHWWWWWWWCCCKK.",
    ".KOKKKKKKKWWWWWWWWWWWWWWHHHHWWWWWHWWCCCK..",
    "..KOKKKKKKKWWWWWWHWWWWWWWDDWWWWWWWWWWWCCK.",
    "..KCCCCCKKKKWWWWWWWHWWWWWDWDWWWWWWWWWCCK..",
    "...KCCCCCCCWWWWWWWWWWWWWWDWWDDDDWWWCCKK...",
    "....KCCKKKCCWWWWWWWWWDDDDWWWWWWWWCCJK.....",
    "....KJCCKKKKKWWWWWWWWWWWWWWWWWWCCJJJK.....",
    ".....KJOCKKKKKWWWWWWWWWWWWWWWCCCJJJK......",
    "......KKJCKKKKKWWWWWWWWWWWWWCCCJJKK.......",
    "........KJJCCKKKCCCCWWWWWWCCCCCJK.........",
    ".........KKJJCCCCCCCCCCCCCCCCCKK..........",
    "...........KKJJCCCCCCCCCCCCCCK............",
    ".............KKKKCCCCCCCKKKKK.............",
    ".................KKKKKKK.................."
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
    const t = frame % 64;
    const swish=t*Math.PI/32;
    bend(tail,(j,y)=>Math.sin(swish-.08*y)*Math.max(0,30-y)*.2);
    paint(body);
    const perk=pulse(t,16,19,20,26);
    stretch(ears,40,14,1+perk*.1,1-.26*perk,-1);
    paint(face,-1);
    return canvas;
  };
})();
return tiger_iso;
},
function(){
const elephant_plain_iso = (() => {
  // ゾウ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#4b5678", S: "#758db2",
    A: "#99b5da", C: "#c7e4f8", W: "#fffefd", P: "#ff8980",
    p: "#ff90b5", u: "#ffcedc", F: "#fff2ce"
  };
  const body = { x: -1, y: 13, rows: [
    ".................KKKKKKKKK...........................",
    ".............KKKKAAAAAAAAAKKKK.......................",
    "...........KKAAAAAAAAAAAAAAAAAKKK....................",
    "..........KAAAAAAAAAAAAAAAAAAAAAAKK..................",
    "........KKAAAAAAAAAAAAAAAAAAAAAAAASKK................",
    ".......KSAAAAAAAAAAAAAAAAAAAAAAAAAAASK...............",
    "......KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASK..............",
    "......KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASKK............",
    ".....KSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSK...........",
    "....KSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSK..........",
    "....KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSK..........",
    "....KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSKKKKK.....",
    "...KSSSASAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSKKKKK....",
    "...KSSSASAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBBKK...",
    "...KSSSASSAASAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSBBKK..",
    "...KSSSASSSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSBBKK.",
    "...KSSSASSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSSSSBBDKK",
    "...KSSASSSSSSSSSAAAAAAAAAAAAAAAAASSSSSSSSSSSSSSSSBDKK",
    "...KSSASSSSSSSSSSSSAAAAAAAAAAASSSSSSSSSSSSSSSSBSSBDKK",
    "..KDSSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSBDKK",
    "..KDSSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSBDKK",
    "..KDSSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBSSBDKK",
    "..KDKSSSSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSSSSBBSSBDKK",
    "..KDKSSSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSSSSBBBSSBDKK",
    ".KDBKSSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBSSBDKK",
    ".KDBKSSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSSSBBBBSSSBDKK",
    ".KDBKSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSSSBBBBBSSSBDKK",
    ".KDDKSSSSSSSSSSSBSSSSSSSSSSSSSSSSSSSSSSBBBBBBDSSSBDKK",
    ".KDDKSSSSSSSSSSBBBBSSSSSSSSSSSSSSSSBBBBBBBBBDSSSSBDKK",
    ".KDDKASSSSSSSSSBBBBBBBBSBBBBBBBBBBBBBBBBBBDDSSSSSBDKK",
    "KDDDKASSSSSSSDDBBBBBBBBBSSBBBBBBBBBBBBBBDDDDSSSSSBDKK",
    "KDDDKASSSSSAAADBDDBBBBBBBBSSBBBBBBBBBBDDDDDSSSSSSBDKK",
    "KDDDKASSAAAAAASBDDDDDDDBBBBBBBBBBBDDDDDDDSSSSSSSSBDKK",
    "KDDDKAAAAAAAAASBKSDDDDDDDDDDDDDDDDDDDDDDSSSSSSSSSBDKK",
    "KDDDKABBAAAAABBBKSSAADDDDDDDDDDDDDDDDDKKSSSSSSSSSBDKK",
    "KDDDKAAABBBBBASBKBSAAABAADDDDDDDDDAASBKKSBBSSSSSBBDKK",
    "KDKKKAAAAAAAASSBKBBAAABAAAKAAAAAAAAASBKKSSSBBBBBSBDKK",
    ".K.KKAAAAAAAASSSKKDBABDDADKAAAAAAAAASBKKSSSSSSSSBBDKK",
    "...KKAAACAAACSSSKKKKDDDDDKKAAAAAAAAASBKKSSSSSSSSBBBKK",
    "...KKAACCCACCCSBKKKKKKKKKKKAAAAAAAAASBKKSSSASSSABBBKK",
    "...KKSACCCSCCCBBKK..KKKKKKKAAAAAAAAASBKKSSAAASAAABDKK",
    "...KKSSCCCSCCCBBKK.......KKABBAAAAABBBKKBSAAABAAADDKK",
    "....KKBSCSBBCBBKK........KKAAABBBBBASBKKBBAAABAAADDKK",
    ".....KKKBBBBBKKK.........KKAAAAAAAASSBKKKDBABDDADDKK.",
    "......KKKKKKKKK..........KKAAAAAAAASSSKKKKKDDDDDKKK..",
    "........KKKKK............KKAAACAAACSSSKK.KKKKKKKKK...",
    ".........................KKAACCCACCCSBKK...KKKKK.....",
    ".........................KKSACCCSCCCBBKK.............",
    ".........................KKSSCCCSCCCBBKK.............",
    "..........................KKBSCSBBCBBKK..............",
    "...........................KKKBBBBBKKK...............",
    "............................KKKKKKKKK................",
    "..............................KKKKK.................."
  ] };
  const head = { x: 20, y: 3, rows: [
    "..............KKKKKKK..............",
    "...........KKKAAAAAAAKKK...........",
    ".........KKAAAAAAAAAAAAAKK.........",
    "........KAACCCCCCCCCCCCCAAK........",
    "......KKACCCCCCCCCCCCCCCCCAKK......",
    ".....KACCCCCCCCCCCCCCCCCCCAAAK.....",
    "....KAACCCCCCCCCCCCCCCCCCCCAAAK....",
    "....KACCCCCCCCCCCCCCCCCCCCAAAAK....",
    "...KACCCCCCCCCCCCCCCCCCCCAAAAAAK...",
    "..KAACCCCCCCCCCCCCCCCCCCAAAAAAASK..",
    "..KACCCCCCCCCCCCCCCCCCAAAAAAAAASK..",
    ".KAACCCCCCCCCCCCCCCCAAAAAAAAAAAASK.",
    ".KAACCCCCCCCCAAAAAAAAAAAAAAAAAAASK.",
    ".KAAACCCCCCCCAAAASSSAAAAAAAAAAAASK.",
    "KAAAACCCCCCCAAASSAAASSAAAAAAAAAASBK",
    "KAAAAACCCCCCAAAAAAAAAAAAAAAAAAASSBK",
    "KAAAAAACCCCCAAAAKKWWKAAAAAAAAAASSBK",
    "KAAAAAAAAAAAAAAAKKWWKAAAAAAAAAASSBK",
    "KAAAAAAAAAAAAAAKKKKKKKAAAAAAAAASSBK",
    "KAAAAAAAAAAAAAAKKKKKKKAAAAAAAAASSBK",
    "KAAAAAAAAAAAAAAKKBBBKKAAAAAAAAASBBK",
    "KAAAAAAAAAAAAAAAKBBBKAAAAAAAAASSBBK",
    "KAAAAAAAAAAAAAAAKKKKKAAAAAAAAASBBBK",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBK.",
    ".KAAAAAAAAAAAPPPPPPAAAAAAAAASSBBBK.",
    ".KAAAAAAAAASSPPPPPPAAAAAAAASSBBBBK.",
    "..KAAAAAASSSSSSSSSAAAAAAASSSSBBBK..",
    "..KAAAAAAASSSSSSSSSSSSSSSSSSSBBBK..",
    "...KAAAAAAASSSSSSSSSSSSSSSSSSBBK...",
    "....KSAAAAASSSSSSSSSSSSSSSSSSBK....",
    "....KSSAAAAASSSSSSSSSSSSSSSSSBK....",
    ".....KSSSSSSSSSSSSSSSSSSSSSSSK.....",
    "......KKSSSSSSSSSSSSSSSSSSSSSK.....",
    "........KBBSSSSSSSSSSSSSSSSSSK.....",
    ".........KKBBBBSSSSSSSSSSSSSK......",
    "...........KKKBBSSSSSSSSSSKK.......",
    "..............KKKKKKSSSSKK.........",
    "....................KKKK..........."
  ] };
  const ear = { x: 4, y: 3, rows: [
    "...........KKKKK................",
    ".........KKBBBBBKKKKK...........",
    ".......KKBBSSSSSSBBBBKK.........",
    ".....KKBBSSSSAAAASSSSSBK........",
    "....KBBSSAACCCCCCAASSSSBK.......",
    "...KBSSSAACCCCCCCCCAASSSSKK.....",
    "...KBSSACCCCCCCCCCCCAAASSSBK....",
    "..KBSSSCCCCCCCCCAAAAAAAASSSBK...",
    "..KBSSACCCCCAppppAAAAAAAASSSBK..",
    "..KBSAACCCCAppppuupppAAAAASSBK..",
    ".KBSSACCCCppppuuuuuuupAAAAASSBK.",
    ".KBSSACCApppuuuuuuuuuuppAAAASBK.",
    ".KBSSACAAppuuuuuuuuuuuuppAAAASBK",
    "KBSSSAAAAppuuuuuuuuuuuupppAAASBK",
    "KBSSSSAAAppuuuuuuuuuuuuuppAASSBK",
    "KBSSSSAApppuuuuuuuuuuuuupAAASBK.",
    "KBSSSSAAppppuuuuuuuuuuuppAASSBK.",
    "KBSSSSAAppppuuuuuuuuuuupAAASBK..",
    "KBSSSSAAppppuuuuuuuuuuupAASSBK..",
    ".KBSSSAAApppuuuuuuuuuupAAASSK...",
    ".KBSSSSAApppuuuuuuuuuupAAASBK...",
    ".KBSSSSAAApppuuuuuuuuppAASSBK...",
    ".KBSSSSSAApppppuuuuuupAAASBK....",
    ".KBSSSSSAAApppppuuuuppAASSBK....",
    ".KBBSSSSSAApppppppupppAASSK.....",
    "..KBSSSSSAAApppppppppAASSBK.....",
    "..KBBSSSSSAApppppppppAASSK......",
    "...KBBSSSSAAAppppppppASSBK......",
    "....KBSSSSSAAAApppppASSSBK......",
    "....KBBSSSSSAAAAAAppASSSK.......",
    ".....KBSSSSSSSAAAAAASSSBK.......",
    "......KBSSSSSSSAAAASSSSBK.......",
    "......KBBSSSSSSSSSSSSSBK........",
    ".......KBBBSSSSSSSSSSSBK........",
    "........KBBBSSSSSSSSSBK.........",
    ".........KKBBBSSSSSBBBK.........",
    "...........KKBBBSBBBKK..........",
    ".............KKBBBKK............",
    "...............KKK.............."
  ] };
  const tusk = { x: 35, y: 31, rows: [
    "....KK.............",
    ".KKKBBK............",
    "KBBBFFBK...........",
    "KBFWFFFBK..........",
    "KBFWFFFBBK.........",
    "KBFFWFFFBK.........",
    ".KBFWFFFFBKK.......",
    ".KBFFWFFFBBBKKKK...",
    ".KBFFWFFFFFBBBBBKK.",
    ".KBFFFWWFFFFFFFBBBK",
    ".KBBFFFFWWFFFFFFFK.",
    "..KBBFFFFFWFFFFFBK.",
    "...KKBBFFFFFFFBBK..",
    ".....KBBBBBBBBBK...",
    "......KKBBBBKKK....",
    "........KKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 72;
    const curl=.085+.915*pulse(t,9,28,38,62),flutter=Math.sin(t*Math.PI/12);
    paint(body);
    paint(head);
    let x=46,y=25;
    const trunk=[[x,y]];
    for(let i=0;i<23;i++){
      const a=.14+.010*i+curl*.202*Math.max(0,i-7);
      x+=Math.sin(a);
      y+=Math.cos(a);
      trunk.push([Math.round(x),Math.round(y)]);
    }
    for(const [c,r] of [["K",5],["B",4],["S",3],["A",2]]){
      for(let i=0;i<trunk.length;i++){
        const [a,b]=trunk[i];
        disc(c,a,b-(c==="A"?1:0),r-(i>13?1:0));
      }
    }
    disc("A",46,22,4);
    for(let i=2;i<20;i+=6){
      const [u,v]=trunk[i];
      line("B",u-2,v,u+1,v);
    }
    paint(tusk);
    stretch(ear,33,19,.94+flutter*.11,1+flutter*.05);
    return canvas;
  };
})();
return elephant_plain_iso;
},
function(){
const panda_plain_iso = (() => {
  // パンダ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#383247", B: "#595672", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980"
  };
  const panda = { x: 0, y: 11, rows: [
    "..............KKKKKKKKKK.................................",
    "...........KKKWWWWWWWWWWKKKK.............................",
    "........KKKWWWWWWWWWWWWWWKKWKKK..........................",
    ".......KWWWWWWWWWWWWWWWWKKKKKKWKK........................",
    "......KWWWWWWWWWWWWWWWWWKKDDKKKKKKKKK....................",
    ".....KWWWWWWWWWWWWWWWWWKKDDDDDDKKKKKKKKK.................",
    "....KWWWWWWWWWWWWWWWWWKKDDDDBDDDDDDKKKKKKKK..............",
    "...KWWWWWWWWWWWWWWWWWWKKDDBBBDDDDDDDDDKKKKKKK............",
    "..KWWWWWWWWWWWWWWWWWWKKDBBBBBDDDDDDDDDDDKKKKKK...........",
    "..KWWWWWWWWWWWWWWWWWWKKBBBBBBBDDDDDDDDDDKKKKKK...........",
    ".KCWWWWWWWWWWWWWWWWWKKDBBBBBBBDDDDDDDDDDKKKKKK...........",
    ".KCWWWWWWWWWWWWWWWWWKKBBBBBBBBDDDDDDDDDDDKKKKKK..........",
    ".KCWWWWWWWWWWWWWWWWKKDBBBBBBBDDDDDDDDDDDDKKKKKK..........",
    "KACCWWWWWWWWWWWWWWWKKBBBBBBDDDDDDDDDDDDDDKKKKKKK.........",
    "KACCWWWWWWWWWWWWWWKKDBBBBDDDDDDDDDDDDDDDDKKKKKKKKKK......",
    "KACCCWWWWWWWWWWWWWKKDBBBDDDDDDDDDDDDDDDDDKKKKKKDKKKK.....",
    ".KCCCCWWWWWWWWWWWWKKBBBDDDDDDDDDDDDDDDDDDKKKKKKDDDDKK....",
    ".KCCCCCWWWWWWWWWWWKDBBBDDDDDDDDDDDDDDDDDDDKKKKKDDDDDKK...",
    ".KDCCCCCWWWWWWWWWWKBBBDDDDDDDDDDDDDDDDDDDDKKKKKDDDDDKK...",
    ".KDDDCCCCDDWWWWWWWKBBBDDDDDDDDDDDDDDDDDDDDKKKKKDDDDDKKK..",
    ".KDDDDDDDDDDDWWWWWKDBDDDDDDDDDDDDDDDDDDDDDKKKKKKDDDDDKK..",
    ".KDDDDDDDDDDDDDWWWKDBDDDDDDDDDDDDDDDDDDDDDKKKKKKDDDDDKK..",
    ".KDDDBBBDDDDDDDDWKDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKDDDDDKK..",
    ".KDBBDDDBBBDDDDDCKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKDDDDDKK..",
    ".KDDDDDDDDDBDDDDDKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKDDDDKK..",
    ".KDDDDDDDDDDBDDDDKKDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKDDDDKK..",
    ".KDDDDDDDDDDDDDDDKKDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKDDDDKK..",
    ".KDDDDDDDDDDDDDDDKKKDDDDDDDDDDDDDDDDDDDDDDKKKKKKKDDDDKK..",
    ".KDDDDDDDDDDDDDDDDKKKDDDDDDDDDDDDDDDDDDDDKKKKKKKDDDDDKK..",
    ".KDDDDDDDDDDDDDDDAAKKDDDDDDDDDDDDDDDDDDDKKKKKKKKDDDDDKK..",
    ".KDDDDDDDDDDDDDDDAAKKKDDDDDDDDDDDDDDDDDKKKKKKKKDDDDDDKK..",
    ".KDDDDDDDDDDDDDDBBAAKKKDDDDDDDDDDDDDDDDKKKKKKKKDDDDDDKK..",
    ".KDDDDDDDDDDDDDDBBBBBKKKDDDDDDDDDDDDDDKKKKKKKKDDDDDDDKK..",
    ".KDDDDDDDDDDDDDKBBBBBBKKKDDDDDDDDDDDDKKKKKKKKKDDDDDDDKK..",
    ".KKDDDDDDDDDDDDKDDDBBBKKKKDDDDDDDDDDKKKKKKKKKDDDDDDDDKK..",
    ".KKDDDDDDDDDDDKKDDDDDDDKKKKDDDDDDDDDKKKKKKKDDDDDDDDDDKK..",
    ".KKDDDBBBBDDDDKKDDDDDDDKKKKKKKKDDDDKKKKKKKDDDDDDDDDDDKK..",
    ".KKDBBBBBBBDDDDKKDDDDDDKKDKKKKKKKKKKKKK.KKDDDDDDDDDDDDKK.",
    ".KKDBBBBBBDDDDDDKKKKDKKKKDDDKKKKKKKDKK..KKDDDDDDDDDDDDKKK",
    ".KKDBBBBBDDDDDDDKKKKKKKKKDDDDDKKKDDDKK..KKDDDDDDDDDDDDDKK",
    ".KKDDDDDDDDDDDDDKKKKKKKKKDDDDDDDDDDDKK..KKDDDDDDDDDDDDKKK",
    ".KKDDDDDDDDDDKDKKK.KKKKKKDDDBBBBDDDDKK..KKDDDDDDDDDDKDKKK",
    ".KKDDDDDDDKDDKKKKK.....KKDBBBBBBBDDDDKK.KKDDDDDDDKDDKKKKK",
    "..KKDDDDDDKDDKKKK......KKDBBBBBBDDDDDDKK.KKDDDDDDKDKKKKK.",
    "..KKKKDDDDKKKKKK.......KKDBBBBBDDDDDDDKK.KKKKKDKKKKKKKK..",
    "...KKKKKKKKKKKK........KKDDDDDDDDDDDDDKK..KKKKKKKKKKKK...",
    "....KKKKKKKKK..........KKDDDDDDDDDDKDKKK...KKKKKKKKK.....",
    "......KKKKK............KKDDDDDDDKDDKKKKK.....KKKKK.......",
    "........................KKDDDDDDKDDKKKK..................",
    "........................KKKKDDDDKKKKKK...................",
    ".........................KKKKKKKKKKKK....................",
    "..........................KKKKKKKKK......................",
    "............................KKKKK........................"
  ] };
  const head = { x: 14, y: 0, rows: [
    ".......KKKKKKK..................KKKKKKK.......",
    ".....KKBBBBDDDKK..............KKDBBDDDDKK.....",
    "....KBBBBBBBBDDDK............KDBBBBBBDDDDK....",
    "...KBBBBBBBBBDDDDK..........KBBBBBBBBDDDDDK...",
    "..KBBBBBBBBBBDDDDDK........KDBBBBBBBBDDDDDDK..",
    ".KDBBBBBBBBBBDDDDDDK.......KBBBBBBBBBDDDDDDK..",
    ".KBBBBBBBBBBBDDDDDDKKKKKKKKDBBBBBBBBBDDDDDDDK.",
    ".KBBBBBBBBBBBDDDDDDWWWWWWWWWWWBBBBBBDDDDDDDDK.",
    "KDBBBBBBBBBBDDDDWWWWWWWWWWWWWWWWWBDDDDDDDDDDK.",
    "KDBBBBBBBBBDDDWWWWWWWWWWWWWWWWWWWWWDDDDDDDDDK.",
    "KDDBBBBBBBDDWWWWWWWWWWWWWWWWWWWWWWWWWDDDDDDKK.",
    "KDDDDBBDDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWDDDDDKK.",
    "KDDDDDDDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWDDDKKK.",
    ".KDDDDDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWDKKK..",
    ".KDDDDDDWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK..",
    ".KDDDDDWWWWCWWWWWWWWWWWWWWWWWWWWWWWDDDWWCCK...",
    "..KDDDWWWWCWWWWWWWWWWWWWWWWWWWWWWDDKKDDWWCCK..",
    "...KDDWWWCWWWWWWWWWWWWWWWWWWWWWWWDKKKKKDDCCK..",
    "....KWWWWCWWWWWWWWWDDDKKDWWWWWWWDKKKKKKKDCCAK.",
    "....KWWWWCWWWWWWWWDKKKKKKKWWWWWWDKKKKKKKKDCAK.",
    "....KWWWCWWWWWWWDDKKKKKKKKKWWWWWDKKKKKKKKDCCK.",
    "....KWWWCWWWWWWWDKKKKKKKKKKWWWWWDKKKKKKKKKDCK.",
    "...KWWWWWWWWWWWDDKKKKKKKKKKWWWWWDKKKKKKKKKDAAK",
    "...KWWWWWWWWWWDDKKKKKKKKKKKWWWWWDKKKKKKKKKDWAK",
    "...KWWWWWWWWWWDDKKKKKKKKKKKWWWWWWDKKKKKKKKDWAK",
    "...KWWWWWWWWWWDDKKKKKKKKKKKWWWWWWDKKKKKKKKDWWK",
    "...KWWWWWWWWWWDDKKKKKKKKKKWWWWWWWWWKKKKKKKDWWK",
    "....KWWWWWWWWWDDKKKKKKKKWWWWWWWWWWWWWKKKKDWWWK",
    "....KWWWWWWWWWDDKKKKKKKWWWWWKKKKKKWWWWKKDDWWWK",
    "....KWWWWWWWWWDDDKKKKKWWWWWKBBKKKKWWWWPPPPPWWK",
    "....KWWWWWWWWWDDDDDKKDWWWWWKKKKKKKWWWPPPPPPPWK",
    ".....KWWWWWWWWWDDDDDDWWWWWWWKKKKKWWWWWPPPPPWWK",
    ".....KCWWWCWWWWWDDDDDWWWWWWWWWKKWWWWWWWWWWWWCK",
    "......KCWWCWWPPPPPPPWWWWWWWWWWWKWWWWWWWWWWWWCK",
    ".......KCCWCWPPPPPPPWWWWWWWWWWWDWWWDWWWWWWWCK.",
    "........KCCCCPPPPPPPWWWWWWDWWDDWDDDWWWWWWWCCK.",
    ".........KCCCCWWWWWWWWWWWWWDDWWWWWWWWWWWWCCK..",
    "..........KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCK...",
    "...........KACCCWWWWWWWWWWWWWWWWWWWWWWWCCK....",
    "............KKACCCWWWWWWWWWWWWWWWWWWWCCCK.....",
    "..............KKCCCCCWWWWWWWWWWWWWCCCCCK......",
    "................KKCCCCCCCCCCCCCCCCCCCKK.......",
    "..................KKKCCCCCCCCCCCCCKKK.........",
    ".....................KKKKKKKKKKKKK............"
  ] };
  const eyes = { x: 34, y: 19, rows: [
    "...............KKK.",
    "..............KKWWK",
    ".KKK..........KKWWK",
    "KKWWK.........KKKKK",
    "KKWWK.........KBBBK",
    "KKKKK..........KKK.",
    "KBBBK..............",
    ".KKK..............."
  ] };
  const closed = { x: 33, y: 22, rows: [
    "..............SS....S",
    "...............SSSSS.",
    "S....SS..............",
    ".SSSSS..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 64;
    const x=Math.round(2*Math.sin(t*Math.PI/32)),y=Math.round(1.5*Math.sin(t*Math.PI/16));
    paint(panda);
    paint(head,x,y);
    const blink=t===19||t===20||t===48||t===49;
    paint(blink?closed:eyes,x,y);
    return canvas;
  };
})();
return panda_plain_iso;
},
function(){
const monkey_iso = (() => {
  // サル　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", O: "#ce7635",
    H: "#613022", q: "#281620", s: "#f39964", t: "#ffdab3",
    p: "#ff90b5", T: "#ea9647", I: "#ffdf9e", J: "#9b4923"
  };
  const tail = { x: -1, y: 18, rows: [
    ".........KKKKKK....................",
    "........KOOOOJJKKKKK...............",
    "......KKOOOOOOOOOOJJK..............",
    ".....KOOOOOOOOOOOOOJJK.............",
    "....KOOOOJTTTOOOOOOOJJK............",
    "...KOOOOJTHHHTTTTHOOOJJK...........",
    "..KOOOJTTHHKKHHHHHHOOOJJK..........",
    "..KOOOTHHHK..KKKKKHHOOOJJK.........",
    ".KOOOJJHKK........KHHOOOJHK........",
    ".KOOOJHHK..........KHOOOJHK........",
    ".KOOOJHK............KOOOJHK........",
    ".KOOOJHK............KOOOJHK........",
    "KOOOJJHK.....KKK....KOOOJHK........",
    "KOOOJHHK....KOJJKK..KOOOJJK........",
    "KOOOJJK....KOOOOJJK.KHOOOJHK.......",
    "KHOOOJHK..KOOOOOOJJKKHOOOJHK.......",
    "KHOOOJHK.KOOOJOOOOJHKKOOHJHK.......",
    ".KOOOJHK.KHOJJHOOOJHKKOOHJHK.......",
    ".KOOOJJK.KHHHHHOOOJHKKOOHJHK.......",
    ".KHOOOJJKKKHHHKOOOJHKKOOHJHK.......",
    ".KHOOOOOJJKKKKKOOOJHKKOOOHHK.......",
    "..KHOOOOOOJJKOOOOOJHKKOOOHJK.......",
    "..KHHHOOOOOOOOOOOJJHKKHOOHJHK......",
    "...KHHHHOOOOOOOJJHHHKKHOOHJHK......",
    "....KKHHHHOOOJJHHHHK..KOOHJHK......",
    "......KKHHHHHHHHHKK...KOOOHHK......",
    "........KKHHHHHKK.....KOOOHHK......",
    "..........KKKKK.......KOOOJHK......",
    "......................KHOOOHHK.....",
    "......................KHOOOJHK.....",
    ".......................KOOOJHK.....",
    ".......................KOOOJJKK....",
    ".......................KHOOOOJJK...",
    ".......................KHHOOOOJJK..",
    "........................KHHOOOOJJK.",
    ".........................KHHHOOOJHK",
    "..........................KHHHOJJHK",
    "...........................KKHHHHHK",
    ".............................KHHHK.",
    "..............................KKK.."
  ] };
  const body = { x: 17, y: 28, rows: [
    "..........KKKKK..KKKKK........KKKKK.......",
    ".........KHHHHHKKOOOOOKKK....KHHHHHK......",
    "........KHJOJJJHOOOOOOOOOKK.KHJOJJJHK.....",
    ".......KHOOOOOJJHOOOOOOOOOOKHOOOOOJJHK....",
    "......KHHOOOOOJJHHOOOOOOOOOHHOOOOOJJHHK...",
    "......KHOOOOOOOJHHOOOIIIIIOHOOOOOOOJHHK...",
    "......KHOOOOOOOJHHOIIIIIIIIHOOOOOOOJHHK...",
    "......KHOOOOOOOJHHIIIIIIIIIHOOOOOOOJHHK...",
    "......KHOOOOOOOJJHIIIIIIIIIHOOOOOOOJJHK...",
    ".....KOHOOOOOOOJJHHIIIIIIIIHOOOOOOOJJHHK..",
    ".....KOHHOOOOOOOJHHIIIIIIIIHHOOOOOOOJHHK..",
    ".....KOHHOOOOOOOJHHIIIIIIIIHHOOOOOOOJHHK..",
    "....KOOHHOOOOOOOJHHIIIIIIIIHHOOOOOOOJHHK..",
    "....KOOOHOOOOOOOJJHIIIIIIIIIHOOOOOOOJHHK..",
    "....KOOOHOOOOOOOOJJHIIIIIIIIHOOOOOOOJHHK..",
    "....KOOOHHOOOOOOOOJJHIIIIIIHHOttsOOOJHHK..",
    "...KKOOOHHOOOOOOOOOJJHIIIIIHttttttsJJHHK..",
    "..KOOOOOHHHOOOOOOOOOtJHHIIHtttttttssJHHK..",
    "..KOOOOOOHHHOOOOOttttttsHIHtttttttssHHHK..",
    ".KOOOOOOOOHHHOOOtttssttssHtttttstsssHHK...",
    "KOOOOOOOOOOHHHOstttttssssHHtttttssssHHK...",
    "KOOOOOOOOOOOHHHsttttttsssHHtKKKKKKKsHHK...",
    "KOOOOOOOOOOOOHHssttsssssHHHKsttttttKKK....",
    "KOOOOOOOOOOOOOHHssssssHHHHKstttttHtttKK...",
    "KOOOOOOOOOOOKKsHHHHHHHHHHKsstttttHttHtKK..",
    "KOOOOOOOOOKKstttHHHHHHHHKKssttttHtttHttKK.",
    "KJOOOOOOOKHstttttHHHHHttKHsssttttttHtttKK.",
    ".KJOOOOOKHssttttttHttttsKKHssstttttttttKK.",
    "..KJJJJKHHsttttttttttttKOKHHssssttttttsHKK",
    "..KHJJJKHsstttttttttttsKOOKHHsssssssssHKK.",
    "...KKHHKHsstttttttttssHKHKKHHHsssssssHHKK.",
    ".....KKHHsssstttttsssHKKK.KKKHHHHHHHHHKK..",
    "......KKHHsssssssssHHKK....KKKKHHHHHHKK...",
    "......KKHHHHsssssHHKKK.......KKKKKKKKK....",
    ".......KKHHHHHHHHKKKK..........KKKKKK.....",
    "........KKKKKKKKKKK.......................",
    ".........KKKKKKKK........................."
  ] };
  const monkey = { x: 10, y: 0, rows: [
    "..........................K..........................",
    ".........................KHK.........................",
    ".........................KHHK........................",
    ".................KK......KHOHKK......................",
    "................KHHKKKKKKHHOOHHKKK...................",
    ".................KHHHHHOOOOOOOOOOJKKK................",
    ".................KHHOOOOOOOOOOOOOOOJJK...............",
    ".................KKOOOOOOOOOOOOOOOOOOJKK.............",
    "................KOOOOTTTOOOOOOOOOOOOOJJJK............",
    "...............KOOTTTOOOTTTOOOOOOOOOOOJJJKKKKKKK.....",
    "..............KOOTOOOOOOOOOOOOOOOOOOOOJJJJOOOOOJK....",
    "........KKKKKKOOTOOOOOOOOOOtttOOOOOsssssssJOOOOOJK...",
    "......KKHHHHHHHTOOOOOOOstttttttttOstttttttsJOOOOJJK..",
    ".....KHHTTTTOOOHHOOOOOsttttttttttttttttttttspppOJJJK.",
    "....KHTTTTTTTTOOOHOOOsttttttttttttttttttttttsssppJJK.",
    "...KHTTTTpppppOOOJHOsttttttttttttttttttttttttsssppJHK",
    "..KHTTTpppppppppOOJssttttttttttttttttttttttttsssspJHK",
    ".KHTTTpppppssspppOJsstttttttttttttttttttqqqtttsssppHK",
    ".KHTTpppppssssspppssttttttqqqttttttttttqqWWqttsssppHK",
    "KHOTTppppsssssssppsstttttqqWWqtttttttttqqWWqttsssppHK",
    "KHOTppppsssHHHssspsstttttqqWWqtttttttttqqqqqttsssppHK",
    "KHOTppppsssHssHsspsstttttqqqqqsstttttstqHHHqttsspppHK",
    "KHOOppppssHsssssspsstttttqHHHqttttttttttqqqtttspppHK.",
    "KHOOppppssHsssssspssstttssqqqtttttttttttttttttspppHK.",
    "KHOOppppssssssssspsssttstttttttttttttttttttttssppHK..",
    "KHJOOppppsssssssppssststtttttttttttttttttttPPPsHHK...",
    ".KHJOpppppssssspppsssPPPPPttttttHtttHttttttPPPtHK....",
    ".KHJJJpppppssspppHHssPPPPPtttttttHtHtttttttttttK.....",
    "..KHJJJpppppppppHHHsstttttttttttttttttttttttttttK....",
    "...KHJJJJpppppHHHHHJstttttttttttttttttttttttttttK....",
    "....KHHHHHHHHHHHHHJJstttttttttttttttttttttttttttK....",
    ".....KHHHHHHHHHHHJJJsstttttttttttttttttttttttttK.....",
    "......KKHHHHHHHJJJJJsstttttttHtttttttttttHtttttK.....",
    "........KKKKKKKKJJJJssstttttttHHtttttttHHtttttsK.....",
    "................KHJJJsssttttttttHHHHHHHttttttsK......",
    ".................KKHHJsssstttttttttttttttttssK.......",
    "...................KHHHssssstttttttttttttsssK........",
    "....................KKKHsssssssstttttssssssK.........",
    ".......................KKKsssssssssssssssKK..........",
    "..........................KKKsssssssssKKK............",
    ".............................KKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const tip=pulse(t,12,25,33,46);
    bend(tail,(j,y)=>(y-48)*.09*Math.sin(t*Math.PI/36+j*.1));
    paint(body);
    turn(monkey,36,29,tip*.22*180/Math.PI,-3,0,true);
    return canvas;
  };
})();
return monkey_iso;
}
]);
