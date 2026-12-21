window.pixelBatch("751-hi",[
function(){
const netcaster_hi = (() => {
  // 湖の投網漁師　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "ffdc66 ffc438 eca02b ce771e a95520 fff29a be3619 dc5115 ffda76 ffbb39 ff9720 f87817 64182a e4faff 9fc3dd 708daf 526b90 394f75 2b3b60 202c4b 101124 48445a 625e72 807e93 393047 292136 171c37 100e1c 1c1729 a8aac0 9a4126 532136 843728 ffe8ad 863e29 451d2b e2984c 271226 98222a fff4bf ffe2b6 ffffe3 652d2b a3502a db7a2e be592a 481929 ef9b43 c17136 f5bf71 72302b fdbd62 4b1d32 64beff 9fddff 429dfb 2876df 8be4fc 263a95 2754be e6ffff 161441 202567 eb9262 ffb27a d76d4e ffd19e aa4c43 7d3040 777d9e f4fffa 5d597d 423858 ffffff b3c8dd dbe7f2 97a5c2 23203b".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const angler = layer(17, 12, 70, `
................................wwwxwxwxxw
.............................xxwrrsssvvvvtxww
...........................wxrrsrsrrttuttvvvv+w
.........................xxrsrrrrrrrrtrrrtttutu+
.......................uxrrsrrrvvttttrtttutrtttuw
.....................xxtrrrrvvvrrsrrrrturrrttuuxu+w
....................ursrsvvvttrsrstttrttrtttuututuu+
...................wssrrvvrrssrrtttrrrrttuuttrtttxxz
.................xustrrvvrrrrtttttrttttuutttrttxxuuu+
................wrsrttvvrrrrtrtrrrrtttttrttuttuuuuuuu+
...............xrttrvvvrrttrrrttttuutttttttuututtuuxx+
..............xrtrrvvrttttttrttttttvvvvvvvvvvvvuuuuuux+
.............xrrrrvvtttttstruuttvvvwxxxxwxwxwwxxxwwwwww+
w............wrrrvvttrrrrtuutvvvvsrrrrrrrrrrrrrrrrrrrrtz
.ww.........xrttrttsrttuuuxvvvsssrrrrrrrrrrrrrrrrrrrrtuz
..wwxw.....xrtt4rrrtttuxwvvyyyyyyyyyyysyysssssssssssssrz
...+trww+..w3330344ttxxyyyyyyyyyyyyyyyyyyysssssssssssssz
....wrsrtx+35f50012Wxyysssssssrrrrrrrrrrtrrttttttttttttz
....+tttttt45ff0012Vyssssrrrrrttrttttttttttzzzzzzzzzzzzzz
.....+ttttt355f0112Vssrrrrtttrttttutzzzzzzz+zzzzzz--q
......+ttt4100011123VrrttttttuuzzzzzwxzzzzzzZZ****-/q
.......+ttt40011113Vtutuuuuuzzz+zzzzzzghhbbbbbZZb*-/q
........wrt31111123Vxxxxxzzzzzzz:*****Zbb********--/q
........wrrW2222334Vwxzzzz;;*(:::**************RR--/q
.......xrrttWVV3VVVxzzz;;;:;-q*:*********RRR**RR*--/q
......wrttvvxxxVzuzz+mh/::;*-qb***********eRRRR**--/-(
.....xrvvvvxwxwzzzhhhm;*::;*-/q:*******eee********--//(
...xxvvvxwwwwwzZmhmmmmh;:;;*-qZ*********************///(
..wvvuwwwww++z.gmmmhhhY;*;**/qhZ******************ee*/;((
.wuuwwzzzzzzz..gmmmYhhh(*---/qhhg******************eeZ*(qq
wzzzzz.........gmhhYhhhh;--/qmmhYg*************ggggmmhbq
...............333334Yhh(q/qqhYhYYgZ********gggmhhhhYYb
............43311111134hhhqhhhhhhhhhZ******ghhhhYYYgggb
.............311121000044YhhhhhmhhYYYZZ***gYbbbbbbbbbbio
.............3221ff000000WYhhmhYgYhhYhYZ*gbb***/gZgYYbio
.............42110fff0000034hgYhhhhhYggggbgZZZgZhhmYZbijo
..............4000000ff00000WhhhhhhYYghZbmYhYeeeeeebbqijk
..............310000000fff000WYYghYYhYYYYYYYYYYYYgZgbiijjo
..............40000000000ff000WYhhhYYhgYhYYhhggggggZbijjjk
...............40000000000ff000WhhYggYhYYYYYgYgYggZZbijjjjo
..............3400000000000ff010WgggYYYYYYgYggYYYZbbiijjjUk
.............3fW110000000010ff0114WYYYYggYgYgYZZZZZbijjjUUUo
............3fff4011000100000ff1111WgZggYhYgZgZgZZgbjjjjUUoko
...........3f5334334W100101001f1111244gggZgZZZZZZbbbijjUUkk
...........3f30000011W01101111111122224WggggZbZbbiiijjUUk
..........333000111112411111111121222233WZgbbbbiiijjUUkk0W
..........3000000011112W111111212222232334WbbiiiiiijkkV001WV
.........300000000011112W22222222222233344WWVliiijjk23V122V
........30000000000111222W2222222333333444WVUliijkk2222W23V
........300000000000111223W2332322333344WVVUUiikk222222V23V
........400000000001111223VVVV334333444WVV0UUkk112222223W3V
........300000000101111123V550VVVV4WWWVVV00UU01121222233V3V
........450000000011111123V5550050VVVVVV000UU11152222223W3V
........300000000001111223V5555500000055000UUXgZ522222333WV
.......3000000000011111223V0505505000500000UUYmb522222333VV
.......3000000000011111223V5550050005000000UUZbb5222222333W
.......4010000000011112223V0505505000000000UU1115122223334V
.......3000000001111111223V5550055050000000UU1115222223334V
.......3010000010111122233V5550550000000001UU11152222223333W
.......4010000111111112233V0005050000000011U111152222233334V
......30111011111111122233V0005000000000011U1112522223333344W
......31111111111111122234V000500000000001UU1112522223333344V
......41111111111112222334V000000100000111UU112152222333334WV
......31111111111222222334V000000000110111UU12225222233333344W
......4222111111112222334WV000110001011111UU11225223333333444V
......4322222122222222334WV000001100001111UU22225223333334444WV
.....4W33222222222223334WVVV11000111011111UU2XgZ522333334444WV
.......WW232222222333344VV0011110101111111UU1gab52233333444WV
.........WV33222323344VV001111000011111111UU2Zbb55223333444WV
...........WV2333334VV01111101110011111111UU222225533333444V
...........40WV344VV1111111110111101111111U1222222533334444V
...........4500VVV111111111100101111011121U122222335334344V
...........400040111111111100101111111111UU22222233533344WV
.......g...450031211111111101111111111111UU2222222335334WV
........YYYYYYYYYYgYYYYYg0110101111111111UU22222223355434V
........YnnnnjjjjjjjjjjUjUjjjUYYgYYYggYgggU2222233333554V
........gXXX33333343433443444WoXXXXX3333333334gggggggggggZb
........YXn3555555050000000001Wonnn355ffff5ff2Wnnnnnnnnnab
........gn355555505500000000011Waaa355ggggggg3Vaaaaaaaamhb
........gn455000000000110101112Vmam3f5gggggggWVmmmmmmmmhhb
........Ya401111111122222222223Vhhh3f0gggggggWVhhhhhhhYhYb
........ghYW23333334XgZ3344444VkgYY3f0ggggggg4VgggggggggZb
........ZbbjWVVVVVVVgmbVVVVVVVokbYg402W4244W43Vggggggggggb
.........45jpllpppplZbbliiijjUok3ZbW2WW34WWV44Vbbbbbbbbbbb
.........35UpllpplllllllliijjUok4444WVVVVVVVVV332333334V
........450UplplllllllliiiijjUok334444333UU333333333334V
........455UlllllllllllliiijUUok344444443UU333322322333V
........300oilllllllllliiijjUUok444444444UU3332222222222W
.......40000oiiiiiliiiiijjjUUok4444444444UU3333233322223V
.......400000okkkkkkkkkkkkkkkk344444444444U4333333333334V
.......40110010100155553332333343444444444U4433333333334V
.......400101100001123555333335555544W4444UU444333333334VJJQ
......400000000001123333355555534444WW4W4WUU4XYZ33333333VIK
......401011000023223333333333333444W4W54WUU4Yab333222222VK
......4011111112333333333333333334444455WWUU4Zbb333333233VK
.....3011111112343333333333333334444455WWWUU4444444333334VK
.....411111124444333333333233334444455WW6WUU4444444333334VK
.....41111234444433335555555333344455WW7966U4W44444333334VK
.....40113444444443343333333555555554W7899966W44444333333Vc
....30623W4444444433434333333334344467ddddddd6666666666666c
....403766767777666644334333334344478889899998889889899999C
....43W68888888888896666776666766778999999999999999999A9ABC
...WVVVV69999AA9AAA9999999999999999AAAABABBAAAABABBBABABBBC
........cBB7B7B7BBB7B77BB77B777777777777767777677666666666C
.........6B77667776677767666666666666666666666666666666666C
.........cCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
..........IDDDDDDDDDDDDDEEDEEEQ........QHIIIJJJJJJJJJJJJJKR
..........JEEFFFFFFFFFFGFGGGGHK........PQKKKKKKKKKKKKKKKKLR
..........QHHHHHIHHIIIIIIIIIIJK........PMMMMMMMNNNNNMMMLLLR
...........QHIIIJJJJJJJJJJJJJKR........PMMMMMMNMNMNMMMMLLLR
...........PQKKKKKKKKKKKKKKKKLR........PMMMMMMMNNNMMMMMLLOR
...........PMMMMMMMNNNNNMMMLLLR........PMMMMMMMMMMMMMLLLLLR
...........PMMMMMMNMNMNMMMMLLLR........PMMMGMMMMMMMMMMMLLOR
...........PMMMMMMMNNNMMMMMLLOR........PMMMGMMMMMMMMMMLLLOR
...........PMMMMMMMMMMMMMLLLLLR........PMMLGMMMMMMMLLLLLLOR
...........PMMMGMMMMMMMMMMMLLOR........PMMLGMMMMMMLMMLLLLLR
...........PMMMGMMMMMMMMMMLLLOR........PMLGGMMMMMMMLLMLLLOR
...........PMMLGMMMMMMMLLLLLLOR........PMLGMMMMMMMMLMLLLLOR
...........PMMLGMMMMMMLMMLLLLLR........PMLGMMMMMMMLLLLLLLOR
...........PMLGGMMMMMMMLLMLLLOR........PMLGMMMMMMMLMLLLLLOR
...........PMLGMMMMMMMMLMLLLLOR........SMLMMMMMMMLLLLLLLLLLSSS
...........PMLGMMMMMMMLLLLLLLOR........PLLLMMMMLLLLMLLLLLLLLLOSPS
...........PMLGMMMMMMMLMLLLLLOR........SMLLLLMLLLLLLLLLLLLLLLOLOPS
...........SMLMMMMMMMLLLLLLLLLLSSS.....SOOOOOPOOOOOPOOOPPPOPOOPPOOS
...........PLLLMMMMLLLLMLLLLLLLLLOSPS.OOTTTNTNTTNTNNGGGGGNNNNNNNNNMPS
...........SMLLLLMLLLLLLLLLLLLLLLOLOPSOTTTTNNNTTNNNNNNNNNGGGGGNNNNNMR
...........SOOOOOPOOOOOPOOOPPPOPOOPPOOTTTTTTTTTTTNNNNNNNNNNNNNNNNNMMMR
..........OOTTTNTNTTNTNNGGGGGNNNNNNNNPTTTTTNNNNNNNNNNNNNNNNNNNNNNMMMMR
..........OTTTTNNNTTNNNNNNNNNGGGGGNNNONNNNNNMMNNNMMNMMMMMMMMMMMMMMMMLR
.........OTTTTTTTTTTTNNNNNNNNNNNNNNNNSNNMMMMMMMMMMMMLLMLLLLLLLLLLLLLOR
.........PTTTTTNNNNNNNNNNNNNNNNNNNNNNMPMLLLLLLLLLLLLLLLLOOLLOOOOOOOOR
.........ONNNNNNMMNNNMMNMMMMMMMMMMMMMMSRLOPPPPPPPPPPPPPPPPPPPPPPPSPRR
.........SNNMMMMMMMMMMMMLLMLLLLLLLLLLLLRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR
..........PMLLLLLLLLLLLLLLLLOOLLOOOOOOOOR
..........SRLOPPPPPPPPPPPPPPPPPPPPPPPSPRR
...........RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR
`);

  const fist = layer(-9, -8, 19, `
.........;
.....//;/:;/;(
..../e:////;;-(
..;//;/:***-q;/;(
../::::*--/qq(;eq
./***---qqq;::;::(
.;*--/qq/:*;:*;::q
./;-/q:*;:*/:*;:*q
;*;-/q:*;:*/:*;:*qq
.;;*-q:*;:*/:*;:*q
.;;*-(**(:*;**(:*q
.(;*--(*q;*q;*q;*q
..;**-qqq(qq(qq(qq
..;--/q-----//;qq
..(///q/////;;q
...(qqqqq;qqqq
.........q
`);

  const lead = layer(-5, -5, 11, `
.....J
..III)JIJ
.IE))[]!IQ
.I)%%%%@!K
.I]%[@_&?K
J][[@&&]!?K
.J]@)&]!?K
.J!)))!!?K
.QG!?]??JK
..KKK?KKK
.....K
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=(t+24)%64,cast=pulse(k,7,23,36,58),wave=pulse(k,6,14,15,26);
    const x=80+round(35*cast),y=91+round(7*cast-26*wave),width=9+20*cast;
    const hx=57+round(26*cast),hy=87-round(17*wave+5*cast);
    place(angler);
    const ex=round(39+13*cast),ey=round(89-9*cast-11*wave);
    for(const [w,c,d] of [[19,0xff2b1d45,0],[17,0xff2a59be,0],[15,0xff38c4ff,-1],[9,0xff66dcff,-3],[3,0xffe3ffff,-6]]){
     line(32,70+d,ex,ey+d,w,c);
     line(ex,ey+d,hx,hy+d,w,c);
    }
    line(ex-1,ey-6,ex+5,ey+2,1,0xff2e7adb);
    line(ex+1,ey-6,ex+7,ey+1,1,0xff9af2ff);
    line(hx-8,hy-7,hx-7,hy+6,3,0xff2a59be);
    line(hx,hy,x,y,5,0xff583842);line(hx,hy,x,y,3,0xffffffff);
    place(fist,hx,hy);
    const rim=(j,s)=>{
     const v=(j-3)/3;
     return [x+round(v*width*s),y+round((36-11*v*v)*s)];
    };
    for(const [c,w] of [[0xff7d595d,3],[0xffffffff,1]]){
     for(let j=0;j<=6;j++){
      line(x,y,...rim(j,1),w,c);
      if(j>0)for(const s of [.46,.74,1])line(...rim(j-1,s),...rim(j,s),w,c);
     }
    }
    if(cast>.6)for(let j=1;j<=6;j++)for(let s of [.46,.74])line(...rim(j-1,s),...rim(j,s+.26),1,0xfffcece0);
    for(let j=0;j<=6;j++)place(lead,...rim(j,1));
    if(k>=24&&k<37)for(let j=0;j<7;j++){
     const h=round(sin((k-24)*pi/12)*(9+j%3*7)),u=90+9*j;
     oval(u,138-h,4,4,0xffe5a739);oval(u,136-h,3,2,0xfffce48b);oval(u-1,135-h,1,1,0xffffffff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return netcaster_hi;
},
function(){
const cuckoohouse_hi = (() => {
  // からくり家の精　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "dc5115 be3619 fff4bf ffda76 ffbb39 f87817 98222a ff9720 64182a ce771e a95520 fff29a ffdc66 ffc438 843728 eca02b ffffe3 532136 420f2b 9c1831 6f1232 652d2b 451d2b 271226 ef9b43 db7a2e 863e29 c17136 a3502a 1c1729 625e72 48445a 393047 292136 100e1c c52633 fdbd62 e8363b e2984c be592a 9a4126 fc5046 72302b ffd98b 481929 f5bf71 fff3c3 ffffff 64beff f66385 ff795b ffe8ad 807e93 ffaa85 fff0d5 263a95 202567 429dfb 2754be 2683c6 63c9f2 9fddff bbf6ff e6ffff 275c99 2876df 39a7e5 161441 213f74 8984a6 e0ecfc a4afd1 635476 c2d3e9 8be4fc edffff 152248 f8fcff 3e3652 ff8e9f".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const legs = layer(30, 109, 83, `
...................00011...................................00011
..................0223456.................................0223456
..................1233708.................................0233708
..................0234718.................................1234716
..................0234708.................................1234708
..................0234708.................................1234708
..................1234708.................................1234718
..................1234718.................................0234508
..................1234718.................................0234518
..................0234718.................................1234718
..................0234718.................................1234518
..................1234518.................................1234518
..................0234518.................................1234518
..................0234518.................................1234518
..................1234518.................................0234518
..................1234518.................................0234518
..................1234518.................................1247518
..................1234518.................................1234518
..................1247518.................................1237518
..................1244518.................................1234518
..................1247518.................................1237518
..................1247518.................................1247518
..................1247518.................................1247518
..................129AA18.................................1299A18
.................AA9BBCA8.................................19BBC99A
..............9A9C9BCCCDA.................................9BCDDCCCA9E
...........9A9BCC99CDDDCDA...............................9ADDFFFDDCCC9AA
........A99BBBCD9GEFF9FFDDE.............................9BAFF999FFDDDBCCA9E
......A9GCCDDDD9GBDEFAAFGDDE...........................9BCGAF9AAAAFFFFDDDCGAE
....9ACDF999999ACDF9EHH99FDDE.........................9CD9A9EHHHHH9AAAA99DDDDAE
..A9CFFAAEHHHHH9C9AHH50EHFFFH.........................AC9EHH75EHFFEHHHHHHF99DDDAE
A9CD9AHHHH....9CFAH88888.E9FH.........................ADAH.68888EFFDE....EHHHFDFFAE
AF9HHH........ADAH........E9H.........................A9H........AFDH........HHHDFH
EHH...........9FAH........EHH.........................EHH........EF9H...........HHH
.............AC9H.................................................E9DH
.............AFH...................................................E9H
.............EHH...................................................EHH
`);

  const house = layer(10, 26, 115, `
.......................................................ZZJZJ
.................................................J...ZZssssfZJ...J
................................................ZoK.ZsssrJorsfJ.ZoK
...............................................ZrofKssrrrJoooffZrobK
..............................................ZsrfbbKrrrZrJoffZsrofbJ
.............................................ZsrrffbbKrZsrfKfZrrrofffJ
............................................ZrrrrofbbbZssofbKroroofffbK
...........................................ZooooofffrZssrobbZJroofffffbK
..........................................ZroofooffrZssrrfbZbfKroffffffbK
.........................................ZrooffffbrZssrrrfZbbfoKrbffffffbK
.......................................JJofffbbbZrrZsrrroZZbfoofKrbbbbbbZJIJ
......................................ZoKKbbbbbZrrZssrrfJKZbfofbbKrbZZZZJIZoJ
.....................................ZrfbKKbffbrrZssrrfJKKZbfffbbbKrZZZJIZrofK
....................................ZsrofbJJffrrZssrrfJKKJZbbfbbbbbKrJJIZsroffK
...................................ZsrrobbbKbrrZssrrfZKKKJZbbbbbbbZZKrKZrrroffbKZZZZZJK
..................................ZrrrrofbbbKbZssrrfZKKKJIIfbbZZZZZZbKZrorroffffKooooofK
.................................ZroooooffrrbJrroofZKKKKIKKKbZZZJZZbffKrroooffffbJssssssK
................................ZroooooffrrbbZKbbbbJKKKIIIIZKZJJZJZZbbZIrrffffffbbKooofbI
...............................ZrooffffbrrbbZJIKbbZKKKIILLLKZKIZJZJJZJIbbrrbfffffbbKbbbbI
.............................ZJofffbbbZrrZZZJIJJKbZKIIIMMLLLKZZKJZZZJIbbbbrrbfbbbbZZIJJJI
............................ZoJKbbbbbZrrZZZJIJJJJKKKIIMMMLLLQKbbIZZJIfKbbZZrrbbZZZJIZoKI
...........................ZrfbKKfffbrrJJJJIJJJJJKLQLQQQQQQQLQLQQQLMfffKbZZbrrZZZJIZsffK
..........................ZsofffJJffrrJJKIIJJJQQQLjcccjcccRcRRRRRcRSLQQLKIbZZrrJJIZsroffJ
.........................ZsrroffbKfrrZJKIJJJQQppjjjcccccccccRccccccccccRLLKbZZrrJZsrrofffJ
........................ZrrroofbbbKbbZJIJJJQjcccRRRXXXXXXXTXXXXXXTTTRRSRRSMKZZJKZrorooffffK
.......................ZroooooffrrbKZJIJJJLjjjccXXXVVVVVVVVVVVVVVVWWTXTRRRRMKJJZorrooofffbbK
......................ZroofooffrrbbZKIJJJJLjcRXXUUUVVVVVVVVWWVWWWVWWVVWTTQSNbIZoofrrofffffbbK
.....................ZrofffffbrrZZZJIKJJJQcccXUUUVVVVVVVVVVVVVVVVVVWWVWWWYSSMJKfbfbrrbbffffbbK
...................JJooffbbbZrrbZZJIJJJJJLjccXUUUUVVUVVVVVVVVVVVVVVVVVWWWYQQNbZKbbbZrrbfbbbbZZIJ
..................ZoKKfbbfbZrrZZZJIJJJJJJLcRXUUUUUVUVVVVVVVVVVVVVVVVVWWWWWYLMbZbKbbZZrrbZbZZJIZoK
.................ZrffJKbffbrrJJJJIJJJJJKKQjcXUUUUUUUUUVVUVVVVVVVVVVVVVWWWXYQNZZbZKbZZZrrZZZJIZrffK
................ZsrfffKJffrrJJKIIJJJJJKKQcccXUUUUUUUUUUUUVVVVVVVVVVVVWWWWWYSSNbZbZKIbZZrrJJIZsrofbJ
...............ZsrrfffbKfrrZJKIJJJJJJKIIQjcXqUUUUUUUUUUUVUVVVUUVVVVVVVVWWWVYQMZZbbbbKbZZrrJZrrroffbJ
..............ZrrrooffbbKbbZKIJJJJJKKILLLcRXqUUUUUUUUUUUUVUVVVVVUVVVVVVWWVWYLNbbZZbZZIZZJKZrorroffffK
.............ZroooofffrrbKZJIJJJJJJKILLMLcRXUUUUUUUUUUUUUUVVUUVVVVWWVWVVWWWYLNbZbZZZZJIJKZrrroooffffbJ
............ZooooooffrrbbZKIJJJJJJKILLMMQcRXqUUUUUUUUUUUVVUVUVVVVVWVWWWWWWWYLNZbbbZZJZZIJoffrrffffffbbK
...........ZroofffbbrrZZZJIKJJJJJKILMMMNQjcTUUUUUUUVUUVUVVVVVUVVWWWWWWWWWWWYQNKbZZZJZZZJKfbfbrrbffffffbK
.........JJoffffbbZrrZZZJIJJJJJKKILLMMMNQRRXqUUUUUUUUVVVVVVVVVVVVWWWWWWWWWXYMNSKZJJZZZZZZKbbbZrrbbfbbbZJIJ
........ZoKKffbfbZrrZZZJIJJJJJKIILMMMNNaLccXUUVVUVUVVUVVWVWWWWWWWWWWWWWWWWXYQNSSKIZZZZZZZJKbbZZrrbZZZZJIZoJ
.......ZrfbJKbffbrrJJKJIJJJJJKILLLMMMNOOLcRTUUUUVVVVVVVVWWWWWWWWWWWWWWWWWWXYLNSSSSKZZZJZJJJKbZZZrrZZZJIZrofJ
......ZsrfffKJffrrJKKIIJJJJJKILLLMMNNOOPQRSTUVVVVVVVVWWWWWWWWWWWWWWWWWXWXXXYMNQSQQQIZZZJJJZZKIbbZrrZJIZsrofbK
.....ZsrrfbfbKfrrZJKIJJJJJJKILLLMMNaOOOOLRRXVVVVVVVVVWWWWWWWWWWWWWWWXWXXXXTYLNMSQQQQKZJZJJZZZZKbZZrrJZrrrofffK
....ZrrrrfffbbKbbZJIJJJJJJKILLLMMNPOPPPPLQSYWVVWVVWWWWWWWXWXXXXXXXXXXXXXXXXYNNRMQQQQQKJJZZZZZZbKZZJKZrrroofffbK
...ZroooooffrrbKZJIJJJJJKKILLMMMNaaOOOOOOMcSTVWWVWWWXXXXXXXXXXXXXXXXXXXXXTYLNSSSMQQQQQKJZZZZZbbbIJKZrrroooffffbK
..ZroooooffrrbbZKIJJJJJKIILLMMMNOPOOOPPPPLRRXWWWWWWXXXXXXXXXXXXXXXTXTTXTTTYLNNNNNMQQQQLKZZZZbbbbbIZoffrrffffffbbK
.ZroofffbbrrbbJJIKJJJJKILLLMMNNOOaOaOOPOPQRRTWWWXXXXXXXXXXTTXTTXTTTTTTTTTYYLNPPPPPMQQLLMIZZbbbbbbJKfbbbrrbbffffbbK
JoofffbbZrrZZZJIJJJJJKILLLLMNOPPOPOPdPddPMSRSTXXXXTTTTTTTTTTTTTTTTTTTTTTYYMNNeeddeeMLMMLLKbbbbbbbffKbbbZrrbfbbbbZJI
.KbbbfbZrrZZZJIJJJJJKILLLMMNOOOOPOPPdPdPdPQSSYXTTTTTTTTTTTTTTTTTTYYYYYYYYYMNddeddeeeNNLLQQKbbbbbffffKbbZZrrbZZZZJI
..KbfbbrrJJJJIJJJJJKILLMMMNOOPPPdPPPdPddddMQQLYYTYYTTYTYYYYYYYYYYYYYYYYYYLMNdeedededeeMQQQQIbZbfffffbKbZZbrrZZZJI
..JJffrrJJKIIJJJJKKILLLMMNPPPddPPdddddddddddddddddddeeddedddeeeedddeeeeeeeddeeegdddedddMQQQQIIffffbbbbKIbZZrrJJI
.QKKfrrZJKIJJJJJKIILLMMMNNPPddddedddedhhhhhhhhhhhhhhhhaahaaaaaaaaaaaaaaaaaaaaaaOgeeeeeeeMQQSSSIfffbbbbbJKZZZrrJI
.LpJKbbZKIJJJJJKILLLLMNNQNddPdddeddddehhhhhhhaaahhhaaaaaaaaaaaaaaaaaaaaaaaaaaaaOideeeeeeQMQSSSSIbbbbbZJJKKbZJKIN
.LpKfKZJIZJJJJKILLLMMNHSQNddeeededdddeaaOOOOOOOOOOOOOOOOOOOOOOPOOOOPPPPPPPPPPPPPideeddeeLjMSSSRRKbbbZJJKKIKJKILN
.LcRKbKIZZJJKKILLLLMNHRSQNdddedeeddeegPddddddddddddddddddddddeddddedeedeeeeeeeeeieeeedggLjjMSSRRRIbZZJJKKIIKIIMN
.MRRRKIbZJJJIILLLLMNjcRSQNkhkkhkkhhhhhgiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiOaOOaOPgQjjcMRRRRRIZJJJKKIIIIMNN
..LRRSSKIIIILLLLLMNcjcRSLNOaaaOaaOOaOOOOOOOOPPPOOOPOOOOPPOOOPOOOOOOOPPPPPPPPdPddPdPdPPeiLccccMRRRRSIIJKIIIIIMMNN
..MRSSSSQQLLLLLMMNccjcRSQNhhaaaaaOaaaaaOaaOOOOaaaaaaOOaaOOOOOOPOOOOOPOPOPOOPPOPOPOOOOPPiQccjcRMRRSSQSIIIIIMNMNN
...MSSSSQQLLLLMNNQccccRSLNPPPPPOPPPOOPPPPPOOPPPPOPOOOOOOPPOPPPPdPPPPdddddPddPPdPPddddddiQjcccRSNSQQSSQLMMMNNNNN
....MSQQQQLLMMN..QccccRSLNOaaOOaOOaOOOOOPOOOYOOOOPOPPOPPPOPPPPPPPPOOPPPPPPPOPPPOPYPOddeiLccjcRSQNNSSQLLMMNNNNN
.....MNSQLMMNN...LccjcRSLNPPdPPPPPOPOOPOOYYYYYYYPPPPdPPdPddddddeeddddddPPdPPPPYYYYYYYPeiQccjcRSLN.NQLLLMMNNNN
.......MNNNN.....QccccRSLNPdPdPPPPPPPPPPYYYYYYYYYPPdPPPPPPddPdPPPPPddddddddddYYYYYYYYYgiLccccRSQN..NNLMNNNNN
.................LccjcRSLNPdPPdPdPPPPddeYYYYYYlYYgeeeeegeegedddeeddeeeeeeeeeeYYYYYYlYYgiQccccRSLN....NNNNN
.................LccccRSLNiiiiiiiiiiiiiYYYYYlllllYiiiiiiiiiiiiiiiiiiiiiiiiiiYYYYYlllllYSQccccRSLN
.................LccccRSLNdededddededeYYYYYYlllllYYddeddeddddedededdeeeeeeeYYYYYYlllllYYQccccRSLN
.................LccccRSLNhhahhaaaaaaaYYYYYlllllllYaOaOOaaOaOOOOOOOOOOaaOOOYYYYYlllllllYQccccRSLN
.................LccccRSLNaaaaOaaaaaaaYYYYYYlllllYYaaaaaaaaOaOOOOOPOOOOaOOOYYYYYYlllllYYQccccRSLN
.................QccccRSLNOPOOOOOOOOOOYYYYYYlllllYYOOPPPPOPOPPPPPPPdPPdPPPOYYYYYYlllllYYLccccRSLN
.................LccccRSLNOOOOOaOaOOaOYYYYYYYYlYYYYOOOOOOPOPOOOPPPPPOPPOOPOYYYYYYYYlYYYYLccccRSLN
.................QccccRSLNOOPOOOOOOPPYYYYYYYYYYYYYYYPPPdPdPPOPOOOPOPOPPPPdYYYYYYYYYYYYYYYccccRSLN
.................QcccRRSLNOOOOOOaOOOOOYYYYYYYYYYYYYPPPPPPPdPPPPdddPPPPPPPPPYYYYYYYYYYYYYQccccRSLN
.................QcccRRSLNPPPdPPPPPdPdYYYYYYYYYYYYYPdddPdPdddddddddddeedeedYYYYYYYYYYYYYLcccRRSLN
.................LccccRSLNPPdPdddddeedYYYYYYYYYYYYYeddedeeeddeeeeeedeeeegeeYYYYYYYYYYYYYLccccRSLN
.................QccccRSLNiiiiiiiiiiiiYYYYYYYYYYYYYiiiiiiiiiiiiiiiiiiiiiiiiYYYYYYYYYYYYYLccccRSLN
.................LccccRSLNedeedddededeYYYYYYYYYYYYYeeeeeeeeeededeeeeededdddYYYYYYYYYYYYYLcccRRSLN
.................LcccRSSLNhhhhhhhhhhhaaYYYYYYYYYYYaaaaaaaaaaaaaahaaahahaahhhYYYYYYYYYYYgLccccRSLN
.................LcccRRSLNOaOOaaOOOOaaOOYYYYmmYYYOPPPOOPPPPPPPPPOPPOPOOOOPOOPYYYYmmYYYdiLccccRSLN
.................LccccSSLNaaahhaaaaaaaOaYYYYYYYYYOOOaOOOOOOOaaOaaaOOOOOaOPPOOYYYYYYYYYdiQccccRSLN
.................LcccRRSLNOaOOOOOPOPPOPOPnYYYYYYPOOPPPPPPOPPPOPPPPPPPPPPddPdddnYYYYYYdeiLcccRRSLN
.................QccccRSLNaaaaaOOaOOPnnnnnnnnnPOPOOOOaOaaOOOOOOJPOPOPPPPPPnnnnnnnnnPddeiLccccRSLN
.................LccccRSLNOOPPPPPPOPnnnnnnnnnnnPdPPPPPPPPdPdPdZoKdddddPdPnnnnnnnnnnnddeiQcccRSSLN
.................LcccRSSLNPdddPPPdPPdnnnnnnnnnPPOPOPPPPPPPddJZoooKddeeddddnnnnnnnnndPPeiLcccRSSLN
.................LccccRSLNdeedeeeeeddeeednddeeedeeeeeeeeeeJKooooofKdeeeeeegeggngggggggiiLccccRQLN
.................LcccRSSLNiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiKfofffbIKiiiiiiiiiiiiiiiiiiLLcccRRSLN
.................LcccRRSLNdededededdddeeddededdeddddeeeeeededKfffIIeeedeeeeddeeeeeedeegLLcccRSQLN
.................LcRcRSSLNahhhhhaaaaaaaaaOOOOOOaaOaaOOOaaOaahaKIIaaaOaOOOOOOOPOPOPPOOPdgLccccSQLN
.................LcccRSQLNhhhahhhhahaaaaaaOOaaaaaOaOOaOaOOaaaOaaaaOOaOOOaOOOOOOOOaOaOOPiLcccRRQLN
.................Lccc9RQLNOOOOOOOPOPOPOPPOOPPOPOOOOOOOOPOOPOPPPPPPPPPPPPdPdPdPdPddPPPddiLcRcASSLN
.................LccGCAQLNaOOOOaaOOOOaOOaOaaOOaOaaaaaOOOOOOOOPOOPPOPPPOOOPPOOPOPPPPOOddiLccGCASLN
.................LcACDDHLNOOPPPOOPPPPPPPPPPOPPPPPPPPOPPPPdPPdPPdPPddddddPPPPdPddddPPddgiLcACDDHLN
.................LRcEDHQLNOOPOOOOOOOOOOOOOOOPOOPPPPPPdPPPPPPPPPPPPOPPPPPOPOPPPPPPPPdddeiLcREFHQLN
.................LRRRHSQLNQQQQQQQQQQQQLQQQQQQQLQQQQQLQQQQQQLLLQQQQQQQQQLLLQLQLQLLLLQLQLLLRRRHSQLN
.................MRRRRSQLNjjcjjjjcjjcjccjjjcjcccccccccccccccccccccccccccccccccccccccccccMRRRRSQMN
.................LMRSSSLNjcjjcjjjjccjccjjcjccccccccccccccccccccccccccccccccccccccRcRccccRMRRSSQNN
.................QjNNNNNjjjjjjjjjjjcccjcjjjccjccjjjccccjccccccccccccccccccccccccccccccccccMNNNNRM
.................LpjjjjjcjcjjjccccjjjccccccccccccccccccccccccccccccccccccccccRccRRRRRccccRcRRRRRN
.................LccccccccccccccRccRRccccRcRRcRRcRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSN
.................MccRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRRSRSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQN
..................LRSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSQSSSQSQQSSSSQQQQQQQQQQQQQQQQQQQQQQQQQLN
..................MNQQQQLLQLLLQQLLLQLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLMMMLMMMNN
....................MNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN
`);

  const door = layer(52, 49, 34, `
.........99AA9AA9AAAAAA9A
.....F9A9CDDDCCCDCCCCCCDD9AAE
....9BBCBCBDCDCDCMCCCCCDDBCCCE
...9BCCCCQQQQQQQQMLQLLLQLDDF9FE
..FBDDQLQjpjjjjjjMjjjcccRLLLDFFE
.9BCCQjjjjjjjjjjjMjccccRRRRSMFFFH
.ABCQccccjjjjjjjcMjccccRRSSQQM9AH
.ABCLjcccjjjjjjjjMjcccRRRSSQLND9H
.ACDQjccccjjjjjccMccccRRRSQQLNF9H
9BCQccccjjccjjcjcMccccRRSSSQQLMFFE
9CDLccccccjcccjcjMcccRcRSSQQQMN9AH
ACDLccccccjcjcjccMcccRRSSSQQQLNFAH
9CDQcRcccccjccccjMcccRSSSSQQLMN9AH
9CCQcccccccjcjcccMccRSSSSSQQLMN9AH
ACCLRccccccccccccMcRRRRSSSQLLMN9AH
9BDLRRcccccccccccMcRRRRSSSQLLMN99H
ACDQcRcccccccccRRMRRRRSSSQQLLMN9AH
AFDLcRcRcccA9ARRRMRRR99ASQQQLMNAAH
9DFLRRRRcc9GCDERRMRR9GCDEQQQLMN9AH
E9FLcRRcccACDDHRRMRRACDDHQQLLMNEEH
.ECLRRRRRcEDDFHRRMRREDDFHQLLLMNAH
.ACMRRRRcRREHHRRRMRRSEHHQQQLLMNEH
.ADDLRRRRRRRRRRRRMRSSSSQQQLLMN9AH
.AFFLRRRRRRRRRRRRMRRSSSQQQLLMNAEH
..EFMRRRRRRRRRRRRMSSSSSQQLLLMNEH
...HAMSSSRRRRRRRRMSRSSSQQLLMNEH
....EFMNNRSSSRSSSMSSQQQQQNNNHH
.....EHHHMNNNNNNNMNNNNNNNHHHH
.........HHHHHHHHMHHHHHHH
.................M
`);

  const bird = layer(40, 38, 65, `
......................................*
.................................xxxxx@*xxx*
...............................xx@@@@@y@y@y:**
.............................xx@@@++@@@@yyyyyy**
............................x@@@@++@@@@y@yyyyy::(
...........................x@@@++++@@@@@@yyyyy:::(
..........................x@@@++++++@@@@@yyyyyy:::(
..........................x@@+++___++@@@@yyyTyyy::(
.........................x@@@@+_____+@@@@yTTTTT::::(
.......................xx@y@@@++____+@@@@TTTTTlT::xx(
....................xxx@x@@@@@@++++++@@@TTTTTlllT::x&
..................xx@@@@*@y@@@@@++++@@@@TTTTlllll::x&
.................x@@@@@@*@y@@@@@@@@@@@@yTTTTTlllT::x&
..t............xx@@@@@+@x@yy@@@@@@@@@@@TTTTTTTlTTTxx&
...t..........x@@@@@+++*yyyy@y@@@@@@@@@yTTTTTTTTT::x*&
...utt.......x@@@@@@++_+*@yyy@@@@@@@@yy@TTTTTTTTTxxx&
....tvtt....x@y@@@+++___xyyyyy@@@@@yy@yyTTTTTTTTTxx*&
....wmmwt...x@@@@@@++___*yyyy@@yyy@yyyyyyTTTTTTTxxx*&
....tmmmtt.x@y@@@@+++___*:yyyyyyyyyyyyyyyyTTTTT:xxx*&9A
.....tmmuuwx@y@@@@@+++__(:y:yyyyyyyyyyyyy:::T::xxxxx&GGAAA
.....tmmmtwtyy@@@@@@+++++(::yyyyyyyyyyyyy::::::xxxx&BBCBBCAAE
......tmmwmmwty@@@@@+@+@@@*::::u:yyyyyy:::::::xxxx&CCCCDDCDDDEEEH
......wmmtmz+++ttt@@@@@@@@wtttuy:::y::::::::xxxxxx&DDDDFFFHHH
......ummmtmmv-++++++tttttzzzw;::::::::::xxxxx*:x&F99A9HHH
.......tm*tv/vmm/vz-++++z-zvtu;:::::::::xxxxxxxx&F9AHHH
.......tmm*u/vv/wvmzzzmvmmvtuu;xx:::::xxxxxx*x&&EHHH
tuttwwwmvv*ytvwtw/mmmvvv//uuu;?(&xx*xxx****x&&%!x*&
..tvvmmvvv*:uwutw/v/wwwwtu;ut;???(&&&&*&&&&&%%%]!*&
...u/vvvvv*:yu;w///ttttuu;;t;????????[&?[[[%%%%]=x&
....u////v/*:yy;;/tuuuu;;u;;??????????[[[[[[%%%]=&
.....u;////(:::yy;;;;;;;;;????????[[[[[[[[[%%%]])=
.......u////*:::yyyyyy)[[[[????[?[[[[[[[[[%%%%])=
........u/ww(:::yyy:y:][[[[[[[[?[[[[[[[[[%%%%%])=
.........u;;;(::::::::!%[[[[[[[[[[[[[[%%%%%%]]])=
..............(:x::::::!%%%[[[[[[[[%%[%%%%%]]])=
...............(&:::::::!%%%[[%%[[%%%%%%%%]]))=
.................(xx:x:x:!=%]%A9E%%%%%%9AE))==
..................(&xx*xxxx!=9DDH]]%]]9DDH==
....................(&&x**xAADDHH==)A9DDHH
.......................&&&&ADFH&&&&=9DDH
...........................EHH&.....EHH
`);

  const gasp = layer(66, 103, 15, `
.......Y
....YYYYYYY
..YYYYYYYYYYY
.YYYYYYYYYYYYY
.YYYYYYYYYYYYY
.YYYYYYYYYYYYY
YYYYYYYYYYYYYYY
.YYYYYY,YYYYYY
.YYY,,,,,,,YYY
.YY,,,,,,,,,YY
..YY,,,,,,,YY
....YYY,YYY
.......Y
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }

  const {sin, round, max, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const pop=pulse(t,13,20,35,45),open=pulse(t,5,14,45,53);
    const j=max(0,min(1,(t-15)/15)),y=-round(16*sin(pi*j));
    place(legs,0,y);place(house,0,y);
    place(door,0,y,0,53,63,1-open,1);
    if(pop){
     const x=round(pop*43);
     line(68,76+y,74+x,76+y,9,0xff2b1d45);
     line(68,74+y,74+x,74+y,5,0xff38c4ff);
     place(bird,x,y,0,70,75,.4+.6*pop,pop);
     place(gasp,0,y);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cuckoohouse_hi;
},
function(){
const chinchilla_hi = (() => {
  // 砂浴びチンチラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "4e4260 7f86a7 646480 31283f 9da9c8 b5c6e4 cedff5 ffaeb7 ffd6d0 ff8e9f f66385 dd476a b73558 541842 862050 e8f5ff 100e1c fffeff ffffff 8be4fc a4afd1 c2d3e9 f8fcff e0ecfc 8984a6 635476 3e3652 292136 393047 807e93 625e72 48445a 1c1729 fff6e8".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWX";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const tail = layer(12, 47, 55, `
....................0
..................10
................223
...............1423........0
..............1513......110
............11443...2221553
...........2544151226656510
...........1444555266545413
..........24454565256555443..2222
.........24455555526545545512566400
.........254556565255555555666555550
......5.25455655552655555556555556440
......5.25456655556655566555555554410
......5.254566655662256665545565555450
......5.2665566566562652654666555445440
......512656655666552252555565654414440
......5526566266556552224456656444445553
..2....522666266556552424665655544444413
...2...552656655555556525665655554554413
...205.252256655655544525555454444455143
...245.255226265665545552655551455444423
...2451665266256665645552264444445454413
...25566545662265555255562554445554114410
...26555566666266562265662245454554144443
...22555566656225622565555225455441414143
...02555446666522526565555225455541134443
....02555666665222555554554555454423.0440
....12555666664422565455445555444413..3410
....15255666655525565554455555544443...043
....25455665555225655555565554144513....30
....26556665552255655555556554114443.....0
....06666655552665555555554444144443
0...16656645565665554555556451455413
.21266556655566655555555555545555413
.26656656656556655544555454545544513
.04555456656565655555665554444545443
..0665456655566545555554415445444513
..2555566656555555465544455555445413
..0545566656555556656445154545414113
...254566655555556565544445554541443
...244566654455566644445555555113543
...04446665444555655555444554443.343
....0566665456555554454454544413..33
....2566665555555555454565454413
....04566655555555545555544415450
2....0554555566554445555544445543
.0...0655556555555556565441455443
.010.06545655555555664555445454553
.244265565566555555545454454545413
.045545565665455455455444444555413
..255456555644255655545455554444413
..154454555555255565444145555414413
..241555445555255555545445444441413
..3154545441442555441455555541144453
...265545445452554544545454444114413
...254454154552455154454441444154413
...255444154452441145454444444545113
...341441455224541455555414444454123
....24141444225144555445441144444123
....05445455521114444441414144411423
..3.014455544214144554114144414111440
...24144544142245444114144444444114410200
....24414411122444554444444141114444444420020
....011444141222445114141454112211444412141412200
.....3444441444245411145544141444444111111411112200200
......241111441224144114411441414141112111112120022003
......211141444421114444411114411114121144222222220333
.......32244444424214114441144411111111214220202200333
........0241144122144444142144414122211141222002203333
........0411441112114442214414414121241112220220033333
.........311112212241411211444411121121110220220333333
..........24111111244212114144112212141210200203333333
..........03122111441121111411122222121220220003333333
............312144111121141412221111222002000033333333
.............31142111221111222011221122020020333333333
..............3111122221142112021212200002200333333333
...............311212121121212012210000002033333333333
................32021121122222221120030000033333333333
.................0022222122022122200030003333333333333
..................331112202022122020302000333333033333
....................0222220200022003023333333333333333
.....................330332222200000323333333333333333
.......................3332002023303003333333333333333
..........................3330300000033333333333333333
.............................3330333333333333333333333
................................33333333333333333333333
`);

  const mouse = layer(35, 28, 105, `
........................................1
..................................1211225221112..........................2
...............................21IIIIIIIIIIII65222..................21121611122
..............................4IIIIIII555IIII455540..............122IIIIIIIIIII112
............................1IIII556556C6455555455500...........16IIIIII655IIIIII40
...........................IIII565BBBBB7CBBBC455555440........12IIIIF66655C6F66IIII12
..........................III55BBB77777777779BBC5554552......1IIII666BBBBB7BBBBC5III52
.........................III65A77877777777999779C5554442....1IIIF66BB77777777779BC5I440
........................II6FBB7777777777779979999CC555542..1III556B787777777777999C54440
.......................II66B7877777777777C77799999AC45441016II66BB77777777777779999BC4442
......................II66B777777777BBBAB7BBCBC9999AE544142FI66B7877777777777779999AAE443
.....................III6B77777777B88X888888887BC99AAE5414106F6B877877777777777799999D4440
.....................II55B87778778887778888779799C99AD45541066A877777877777777777999AAE1440
....................II56B777778888878788X887788777BA9AC551123B777788878778777777979999AE443
....................II6B8777788BX7888X8778777877999CAAAE54413B777788888877777777799999AE4440
...................II65B777788B87XX88877788887999799EAAE544410777788878777777777799999AAE113
...................II6B777778AXX8X8787788777779777799EAAE44113112787878888777777779999AAE440
...................II5B777778AX8888888X77879787799999DABE44420665111112878777777799999AAAE110
..................II66B777788X8788888877788777999979A9EBD44142055666565222777777799999AABD223
..................II5B777778A888X8877788887797798979AACABE4412355555555665227777779999AABD413
..................II6B7777788XX8877777878877777797AA999CBD4142366555555555552277999999AABD123
..................II5B77778887877877877777777899999999AEBE444236665556555555550777999AAABD223
..................265B77778C7777878777777787999799999BCEBD4141066655565555555550799999AABE123
..................266C77778A77787787778779799799799AAABDBD441235565555555555555509999AAAABD23
..................155B77787C8887777787797777797999AAAABEBD441206666665556555555539999AAABD2220
.................155B997787A797787888997777977A9A999AABDABD14203665666555555555552999AAABD123
..................255C7777C79878877777787779999999AAABBBDD14123666666655555555555509AAAABD113
..................264C79777C78879978777779999799AAAA9BBDBD4112366666666556655555550AAAABCD203
..................264C77777C89977788877977777999AAAAAABDBD44123666666656555655555550AABBCD223
..................254B79797B7978779997798799AAA99A9ABBCDCD12120666666566565555555553AABBCD113
..................245B99977C7889799977779999979A99AAABBDCD111236666666666565555555550ABCD1103
..................144C99979A999797977997997777AAAAAAAABDCD222036666666555665555555543BBCD2003
..................2444C7997B9997779779A97999A999AAABBBEED1212036666666666565555555543BCD2203
................11F255B99999B97988999997799AAAAAAABCBCDCD12103666666665665552555555450CD2223
...............4FF5254CA9999B97AA8877999AA999A9BABBABCECD21123666666666662222G22555543D11003
..............4F6662415C99999BA99988A999997AAABBAABBBECD1221036666666656222GGGGG25554322033
.............1F66446211CA9999C9979988A99A99ABAAABABBEDCD412236666666666222GGGGIII2544322203
............1F6615652444EAAAA9CAAAA988888ABAA9AAABBCDCD412103666666666622GGGGIIIII54431223
...........1FF64555662141CA9A99E9AAAAAABA8888BACCBBDCD111203666666666622GGGGGIIIIIG554023
..........1F6615566550141CAAAA9AE9AAABA999ABABCABCDBCD112223666666665622GGGGGIIIIIG544333
.........2H6F16555566F3444EAAAAAAEBBAAABBBCBBAABCDBED1111236666666565522GGGGGGIIIGG55440
........1FF6256656566662414EBBAAAAEEABCCBBCCBBCDDCCD12220366666666666522GGGGGGGGGGG45443
........2FF15565656F5FF60414EEAAAAAACDDDDBEDDEDBCDD22222366666666566622GGGGGGGGGGGGG54443
.......1F61555656566F666601114EABBBABAABBEBBBCCCD21222036666666565555522GGGGGGGGGGG454443
......2F6F1565556566666F6531111EDDBBBBBBCCCCCDDD122200366666656665556522GGGGGGGGGGG4444440
......16F1656565665666F66660121444EDDDDCDDDDD141121003666665656665565522GGGGGGGGGGG44444440
.....2F516656555656656665F6F33211111441D12112222120335656666666665556522GGGGGGGGGGG44444443
.....1F616665655665II66F66F5550221111111112222200236556665555655655555522GGGGGJGGG4444444410
....2F626665556665II5F6F66666550331222222022202333655555555565555555555222GGGJGGG24444444113
....1662556666556II6566FFF6666666633333323333335566656566655565555555555222GGGGG24O4444144410
...2552555556F66II655F6F66665566F56666253555555555655655655555555555555552222G22KKIKKKKKO11110
...156255655666II56566F6FFF6666565666F25555555555555556555555555559555555LKL2IIIIIMIIMMMMOKO110
...4626655556FF45566666F6FF666566656666255555555555555555555599999999999KIIIIMMIMMMMMMMMMMMNKO20.......44
..2562554566564F66655566F6F66F5566556660555555555555555555559999999999999IIIIIIIIIIIIMMMMMNNNNRRRRW4444
..1525454566644666555666FFF66666656665KM25555555555555555555599999999999MIIIIIIIIIMIMMMMMMMNNSTU4444
..252555566644664FF656546F4F666556565KMN0555555551111112555555555595KIMMIIIIIIIIIIIIMMMMMMMN44444UVVG
..1F266556654I644FF566445446F666655KKMNNM25545511HHFFFF512555555545KIMIIIIIIIIIIIIIMIMMMM4444UUUUVVSG
.26515656655II446F6F54454466FF6F655KMNNNM044451FHFFFFF6665055555555KIMMIMIIIIIIIIIMIMM4444MNWVVVVVSRG
.25155566565I646F666446444666FF665KMNMMMMM24451FFFFFFF6654055554454KMMIMIIMIIIMIIMMM44MMMMMNNWSSSSRG
.16165656666I45FF6664664466FF6666KMMMMMMMM0441FFFFF6F6654440455544KNMMMIMIMIIIIIMIMMMMMMMMNNNN44444444444
.2626556555I66665F66666466666666KMNNNMMMMMM242666F6FF66544134445444OMMMMIMMMMMMIIMMM44444444444LKQ
.16256665656666666666666566F6666KMMMMMMMMMM041656666655444134444444KNMMMMMMMMMMMMMMMMMMNNNNNWWLLKP
.16266656546566666666F656664655KMNMMMMMMMMMM21655566645444104444444ONNMMMMMMMMMMMMMN444WNNNWWLLLKQ
.2525465664I66665446F656564451KMNMNMMMMMMMMM01F556655444441344444444ONNNMMMMMMMMMNNMNNN44444LLLKQ
.152566664I5666664F666412141252211110MMMMMMM1555555554444410444444441PNNNNNNMNNNNNNNNNNNNNLL44444
2442556564I6665646666266545566665655410MMMMMM2655555444414104441441444PLLNNNNNNNNNNNNNNLLLLLKKQ..44444
.1145565666666646664666644466655565655510MMMM26555554111111344444111111PQLLLNNNNNLLLLLLLLKKKQQ........444
.251555656664444266666666455565555656544122MM1655555411111311114411111111PQQLLLLLLLKKKKKKQQQ
.25245566654464456566F6644656565655555444442M2655554411141303312111111111111PQQQQQKQQQQQQ33
.1625445565464665565666445666565556655444444216555544111113MNM03312211112112222200Q033333
.26165555645246555656564F6666665665665655544415555544111413NMMMNM3331222222222203333333
.26244555446466566655666F66655555565655444144255554441114440MMMNNLNN3333320003333333KOQ
.1515544655466656665566F446656555666655644541426555444141440MMNMNMMMNLLLL3333333LLKKKOQ
.05245544426655F6666565F466566656O5555564454541655544411I4440MMMMNLNNNLNNLLLOLOQLKKKKOQ
..205554551665F66656F6546F6KKKOOKMOKKKKO54441125555441111I4450NMNNNNNNNLOKKPLKQLKKKKKOQ
..151555445666F666655644KKKMMMMMMNMMMNNNOOO444425544441414I4450LNMKOOKKOMMMLPKQLKKKKKKOQ
..25154454555F665655664KMMMNMMMMNMNNNNNNNNLOO11054444411444I44KKKKIIIIIIMNLOQOQLKKKKKOQ
..212444166566F6F5565KMMMMMMMMMMMMMMMMNNNLLLLO44044444144444IKMMMMMMMMNNLKOOQKQLKKKKKOQ
...20445256556F66F66KMMMMMMMMMMMMMNNMNNNNNNLLLP4104444411414KIMNNNNLLLLKOKQQLKQLKKKKKOQ
...2521425666656FFFKMMMMMMMIIIIIIIIINNNNNNNLLLLP12044444411KIMMMNLLKKOOOQQLKKOQKKKKKKOQ
...040451555656F66KMMMMMMMMMMMMMMMMIIMNNNNNNLLLLP2304444111KMNNLLKOOOPOQNLKOOQKKKKKKOOQ
....0404265565566KMNMMMMMMMMMMMMMMMMIINNNNNNLLLLKP0M0441111PLNLKKKOOPQQKKKKKKPKKKKKOOOQ
....2420444566665KMNMMMMMMMMMMMMMMMMMIINNNNNLLLLLQ20N0411111OKKKOOOQQ3KLKLLLKPKKKKKKOPQ
.....24116555565KMNMMMMMMMMMMMMMMMMMNMIINNNNLLLLLKPNNN034111PQKOOQQ223LLLKOKOQKKKKKKPQ
.....21226464555KMNNMMMMMMMMMMMMMMMMMNNNNNNNLLLLKOQNNNNP331222PQQ22223LLKKOOQKKKKKOOPQ
......2525446546KMMNNMMMMMMMMMMMMMMMNMNNNNNLLLLLKOQNNNNNON03312000003LKKKKKOQKKKKKOOPQ
......2524445555OMMNMNMMMMMMMMMMMMMNMNNNNNLLLLLLLOQNNNNNPNLLL3333333KKKKKKKOQKKKOOOOQ
.......00554445ONNNNMMMMMMMMMMMMMMNNNNNNNNLLLLLLKKOQNNNNNOKLNNLLLKLKLLLKKKPQKKKKOOOPQ
........21545455OMNNNNMMMMMMMMMMNMNNNNNNNNLLLLLKKOQNNNNNLLKNNLKKKLLLKLKOKPQKKKKKOOPQ
........02545445KMNNNNMMNNMNMNNMNNNNNNNNNLLLLLKKKOQNLNLLLLPLKLLNLNKLKKOKKQKKKKKKOPQ
.........3254555ONNNNNNNNMNNNNNNNNNNNNNLLLLLLLKKKOQLLLLNLLLOLNLLLLKKKKLOQKKKKKOOOPQ
..........044445ONLNNNNNNNNNNNNNNNNNNNNNLLLLLLKKKOQLLLLLLLLLOKNKLLKLKOOQKKOKKOOOPQ
...........244454OLNNNNNNNNNNNNNNNNNNNLLLLLKKKKKOQNLLLLLLLLLLOLLKLKKKKKOKKMOKOKKKO
............15441OLLNLNNNNNNNNNNNLNLLNLLLLKKKKKKOQLLLLLLLLLLLONLLKKIIIIMMIMMMMMMMNOP
............242444PLLNLLLNNNLNLNLLLLLLLLLLLOKKOOQLLLLLLLLLLLLLOKKIIIMMMIMMMMMMMMMMNNOO
.............031114PLLLLLLNLLLLLLLKKOKKKKKKMOOKKOOOOOLLLKLKLLLKIIIIIIMIIMMMMMMMMMMMMMMP
...............01111PKLLLLLLLLLKOKIIIIIMIMMMMMMMMMMMNOOOLLLKLKKIIIIIIIIMIMMMMMMMMMMMMNQ
................03211PKKLLLLLKKIIIIIIIMMMMMMMMMMMMMMM4MNOOKKKOIIMMMMMMMMMMMNMMNN4NNNNNLQ
..................0312PQKKKKKIIIIIIIMMIIMMIMMMMMM4MMM44MMMOPKKOMMMMMMNNNNNNN4NNN44LLLLQ
...................33312PQQKIIIIIIIIIIMMMMMMMMMMM44MMM44NMMQKKPNNNNNNNNNNNLL44NLL44LKKQ
.....................20333OMMIMMMMMMMMMMMMMMMMMMMM4NNNN44NNLQKOPQNLLLLLLLLLLL4LKKL44QQ
......................03103OMNMNMMMNNNNNNNNNNNNNNNN4LNLL44LQOOPPOPQLKKKKKKKKOO4OOOQ44
........................330PQNNNNNNNNNNNLNNNLNLLLLL44LLLK4QQQQQQQ..QQQQQQQOQQQ44QQ..4
...........................33PQLLLLLLLLLLLLLLLLLLLLK4KKKQQ................Q....4
..............................3PQQLKKKKKKKKKOKKKOOOOOQQQ
.................................0PQQQQQQQQOQQQQQQQQQ
..........................................3Q
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }

  const {sin, round, max, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const roll=max(0,min(1,(t-13)/28)),tucked=pulse(t,6,16,38,50);
    const x=round(8*sin(roll*pi)),y=-round(tucked*(2+14*sin(roll*pi)**2));
    if(tucked<.96)place(tail,x,0,0,67,103,1-.7*tucked,1-.55*tucked);
    place(mouse,x,y,roll*2*pi,82,82);
    for(let j=0;j<14;j++){
     const seed=(j*7+t)%17,dust=round(sin(seed*pi/17)*tucked*(9+j%4*8));
     const u=20+j*9+(j*j%5),v=134+(j*7)%6-dust;
     oval(u,v,j%3?1:3,j%3?1:2,0xff439bef);oval(u-1,v-1,1,0,0xffd7f5ff);oval(u-4,v+3+j%3,1,1,0xff439bef);
     if(j%2===0)oval(u+4,v-2,1,1,0xff6db7ef);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chinchilla_hi;
},
function(){
const embertongs_hi = (() => {
  // 火蜥蜴の火ばさみ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "292136 393047 9c1831 a8aac0 c52633 ffaa85 625e72 e8f1ff fff0d5 fc5046 be3619 1c1729 dc5115 ff9720 98222a 807e93 48445a ffbb39 ffda76 ce771e a95520 ffc438 ffdc66 eca02b 532136 843728 fff29a f87817 6f1232 100e1c ffffe3 64182a 420f2b ff795b e8363b 171c37 b3c8dd 202c4b 2b3b60 101124 708daf 9fc3dd 394f75 526b90 e4faff 652d2b 5d597d 777d9e f4fffa ffffff dbe7f2 423858 97a5c2 23203b".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqr";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const ember = layer(88, 34, 44, `
......................0
..................111230
.............1111144452610
........111117744488859A260B
........1774444888CCCCCDE2FG0B
.......1F3348CCCCCHHHHHDDAHHFGB
.......173458CHHHHHHDHDDDDDHHH600
......1F3348CIJJJJJKJKKJJKJKKHHHF00
......17348CIIJLMMMMMMMMLMLNODEHHHF00
.....1F345CIIJMMMMMMMMMMLLLLNPDAAHH360B
.....1734CIIJMMQQQQQMMMMLLLLLLPRRES6FGT
....1F34CIHIJQQQUUUQQMMMLLLLLNNPRRAES0T
....1745CIHJMMQQUUUQQMMMMMLLLLNNPRRCE0T
...1F34CHHKMMMMMQQQQMMMMMMLLLNLNNPRRCEVB
...174CHHHJMMMMMMMMMMMMMLLLLLLNNNJPCAV1T
..1F4CHHDJMMMMMMMMMMMMLLLLLLLNNNJKOOCV0T
..17CHDHKLLLLLLLMMLLLLLLLLLLNNJJOOCCVW11B
.1FADDDDDPNLLLLLLLOOOLLNLLLNNJOORRCCV4S0T
.129EDDDDHPNLLLLNODHHPOOLNNJOORRRRCV42WBT
0BF25ADDDDDPNNLNODDDDDDDOOOORRRRCCCV42W0G
.002XEDDDDDDPNNNODDDDDDDDDRRRRRRCCV44241BB
.0010XARHHDDDPJODDDDDDDDDRRRRR0RCCV42206BT
.060F0ARRHHHDDODDDDRRDDRRRRRR1F11B4420F6TT
..00F300RRRHHHDDRRRRDRRRRRR117HFF1001FFGT1B
..006F6F0RRRRHHRRRRRRRRRRR1F36H666FFFFG1T0T
..BF1GF661BRRRHHRRRRRRCR0G3FFHHF63F6GG11TWT
...00F3FGGTCCCCHRRCRCRG1FF6FFH6FGGG6GGG1TB0T
...10666GGTVVVVHCACCAAA16FF33H6F1666GG1G1TT
...031FFF66B99YHHVVVVVVGF6FFHH666F661100TT
...B6BF66GGT99YYH44YY440F6GFH6F6FGG1111T0T
....07066GGT99Y4H2Y944416G6GHHG61GGG11TBT
....03166F6GBY422HYYY440GF6F6HH6G6G61T01T
....B60GF66GG01B4HHYY4420F6G6GHHG6G0BTBT
.....07066GG6FF110HHHY2206GG66FHH100TBT
.....0F0G6666G6G66TYHHH21F666GGGHH1TBBT
.....B6B6G6GGG66G1TYY4HHB6GGGG1GGHHBBT
......0SBGGGGF6660BB942S0G1666G60TBB0T
......070G1GGG1GGGGTY42SS0FGG100TTBBT
......0GTTT101GGG611B22SSB6G00TTBBBT
......BT100BTGG11110T22SS0G01TTTTBBT
........BT010TTB00116B2SSB1TTTTTTBT
..........BT1GG1BTG10T2SSTTBBTTTTTT
............BGGGGSBTT0BSSWBBTTTT
.............TT6G11WWTTSWBBTTT
...............BTG110WWWBTTT
.................TT10BBTT
...................TTTT
`);

  const upper = layer(38, 31, 64, `
...............................................................B
..............................................................B
............................................................0B
..........................................................10GT
.........................................................13GZ
.......................................................a176ZT
.....................................................0aa7FbT
...................................................01aa7cbdT
..................................................17aa7cedT
................................................017aa7cfgd
..............................................1177aaccfhdT
............................................01377aacfihcd
............................................1773aacffhcdT
...........................................0F33aacfehccd
...........................................07FaaffehgcdT
..........................................1F3aafeehgcbd
..........................................17aafeehgcjjT
.........................................1Faafeeegccjj
.........................................07abeehgccjjj
........................................0FaacfehgcbjjT
........................................03abffehccjjjT
.......................................1FFabfeegcbjjT
.......................................03aabfehgcjjjT
......................................1FFaFcfehccjj0T
.....................................1FFFacffehgcjj0T
.....................................036FabfeegacjjT
.....................................0F6aabeeegacjjT
.....................................0F6a6cfeehacdjT
.....................................0F6acfeeeagcdjj
.....................................13aabfeehagcdjj
....................................1FFaFbehhhagcdGjB
....................................036aFceehhagcd6jjB
....................................0F6abeeehgagcZ6jjT
....................................0Fa6behhhagggcdGjGB
....................................03aFbehhgaccbdG1GGGB
...................................1FFabeehhcacbd1111110T
...................................03aacehhgaabbd0000BBT
...................................0Fabehhhaabbd00000BT
...................................0Fabehhgacbbd0000BT
...................................03aeehgabbbd00000BT
..................................1FabehhaabbZd0000BT
..................................03aeehaabbZd0000BT
..................................0aaehhacbZd1000BT
..................................aacfhhcbbZd1000BT
..................................abfeegcbZd1000BT
.................................aFbfehccbZd100BT
................................aabfeegccZd1100T
................................aFbfegccbdd1000T
...............................aFbfehccbd11100T
..............................aaFbehgcbd11110T
.............................aaFbehgcbd11110T
............................1aF6begcbd111110T
...........................1FF66bhcZd111110T
..........................13F66becZd111110T
.........................133F66bgZd011111T
........................133F66bgbd0111111T
.......................133FF66bcd0011110T
......................173FFF6bcd1011111T
.....................173FFF66bd10011111T
....................1773FFF6bd1B001111T
...................17733FFF6Z1BB00111T
..................07733FFF661BB000111T
..................0733FFFF6GBBB00111T
..................07FFFFFF60BBB0011T
..................17FFFFF61BBBB0011T
.................1773FFF6GBBBB0010T
.................07FFFFF61BBBB000T
.................17FFFFF60BBB0001T
................0373FFFFGBBBB000T
................073FFFF61BBBB010T
................073F4422SBBBB000T
...............03744X558X22B000T
...............07458XXXX88XS010T
...............0485X9XX5X599200T
...............255XXXXXX5X99YST
..............148XX9XX55X99YYST
..............485XXXX55XX9YY4YS
..............48XX99X55XXYY444W
.............455XX9XX5X9Y44222W
.............28XXX9X559442222SW
............485XXXXX59Y422222SW
............285XX9X55Y442222SW
...........288XXX9X594442222SW
...........485XX9XXXY442222SW
..........288XXX9X5944422222W
..........285XX99XXY444222SW
.........488XXX9XX94442222SW
.........285XX99XXY444222SW
........258XXX99X94444222SW
........422XX99XX444422SSWT
.......25822X99XY444422SSW
.......285XX229X4444222SWT
......458XXX99224444222SWT
......485XX99992224422SWT
.....4522XX999Y4422222SWT
.....28522X9994444422SW0T
....258XXX229Y2444222SWT
....485XXX9922444422SW0T
...458XXX999Y2224422SW0T
...2822XX9992242222SW0T
..258X22X9942444422SW0T
..285XXX2292244422SW00T
.458XXXX9922244422SW0T
.485XXX99Y2222442SW00T
4555XXX9942242222SW00T
28X5XXX9Y22444422W00T
28XXX9944S244422SW00T
2X999Y442S24442SWBTTT
2999Y444S244442SW
.2994442224442SW
.S9Y4422224422SW
..SY422224442SW
...S2S2244422W
....SW42244WW
......WWWWW
`);

  const lower = layer(17, 54, 118, `
....................................................................................................................0
....................................................................................................................B
...................................................................................................................1B
..................................................................................................................1FB
.................................................................................................................13GT
.................................................................................................................031T
................................................................................................................13F0T
...............................................................................................................133G0T
..............................................................................................................133FG0T
.............................................................................................................133F610T
.............................................................................................................07FFG10T
............................................................................................................03cbcbb0T
...........................................................................................................03aaffhd0T
..........................................................................................................03aafehgd00T
.........................................................................................................1aaifehgcdBT
......................................................................................................10aaaifehgcddT
..................................................................................................1010aaaieehggcdBT
...............................................................................................000377aacfeehgccdBBT
...........................................................................................10003773aabbieehgcdd0BT
........................................................................................10037773aaaacffehhgcd00BT
....................................................................................0010777aaaaaaFFbfehhgccd0BBT
.......................................................................000000000001077aaaaaaFcbbbbbfehgcccd0BBBT
......................................................................13777777777aaaaaabbbbbbeeeeeehhgcbdd0BBBT
....................................................................1133F333aaaaaabbbceeeeeeehhghgggccbd0B00BT
..................................................................1037333aaaaccffeeeefehhhgggggcgccbbbd00BBBT
................................................................11F73F33aabcfffeehhhhhggggccbccaaaaddd0BBBTTT
..............................................................11F73F33aabfffeehhhhggccccaaaaaaaadddBBBBTTT
.............................................................1F33FFFaacfffhhhggccaaaaaaaaddd00000BBBTTT
...........................................................11FFFFFaaaffeehggcaaaaaddd11000BB00B0BBTT
.........................................................11F3FFcaaafehhggcbcdddG11000000BBTTTTTTTT
.......................................................01F3FFbbaaehhhgcbccdd1111100TTTTTTT
.....................................................01F3F6bcaaahgggcbbddd11TTTTTTT
....................................................1F3F6Fcaaahgccbbbdd111TT
..................................................10FF66baaaggcbZbddd1111T
................................................11F3F6bcaahgcbbbdd11111TT
..............................................11F3F66caahhgcbZdd111111T
............................................10F7FFFbaahhgcbbbd011110TT
..........................................01373FFccaaeggcbbdd001101T
.........................................1373FFFcefehgccbdd000111TT
.......................................0133FFFccfehhgcbbd0000110T
.....................................10373FFccffehgcbcdd0000001T
..................................222223FFFcefeehgcbddB000010TT
................................248888X22bbfehggcbcdBBB00000T
..............................44588855559SehhgcbcddBBB0000TT
............................44X8888855X9YYSgccbddBBBB00B0T
...........................4X85558885X9YYYYSbbdBBBBB000TT
.........................44XXX5558885XYYYY4WddBBBBB0B0T
.......................44X5XX5555885X9YY4Y4YSBBBBB0BTT
.....................24X2XX5555888859YY44442WBBBBBBT
....................4585225555888859Y4222222WBBBB0T
..................4455X5525558888XY42222222SWBBBTT
................44825X555X258888XY22S2222SSSWBTT
..............2488522555XX258859422222S2SSWWTT
............04888555259XX5525XY4222222S2SSWW
..........144825555592XXX552244222S222SSSWW
........1445882255XX92XX5X9424222SSS2SSWWW
......14458855525XX99X2X9Y4422222SSSSSSWW
....00488855555X2XX9X9224444422SSSSSSSW
....44885555555X299944224444222SSSSSWW
...4888555555XXX92Y4S2422442222SSSWW
..48855555555XXXY222224424222SSSWW
.48855555555XX942S2244442222SSSW
.2855555555X94SSSS224444422SSWW
2885555555X94SSSSS2244442SSWW
2855X5555XY2SSSSS22224442WW
28XXXXXX94SSWSSS22442422W
259999YY4SSSSSS2224422WW
S9999YYY2SSSWSS22444WW
.299YYY42SWWSS2242WW
.S9YYY44SSWSS2224W
..SYY442SSSSSS2WW
...SY222SSSS2WW
....SW2SSWSWW
......SWWWW
`);

  const joint = layer(50, 84, 29, `
..............K
.........JJJJJQKJJKK
.......JJUUUUUUUUQMNKP
......JUUUUQQQQMMLNMQMP
....JJUUUUQQQQkMLLLLMMMKP
...JMUUUUUllllmkklkMMMQQNP
...JUQUUUlnnmnnnoabcZQMNJO
..JMQUUUlnnnnmmooachdMLNJNP
..JUQUUlmnnnmmooacecdpNJNNO
.JQUUUlmonnnmmmocegdlapJJJJP
.JUQUUkmnnnnmmmbfhdllqrJJJKO
.KUQQQlonmnnmoobhdlllqrKKKPO
.KUUUQlnnmnnoochgdlllqrJKKPO
KQUQQkanomnnmcghdllllqlrKPPKO
.KUQMMkoomnnbhgdqllllqrKPPPO
.JUQMMkoomnmbcdaqlkllqrPPPKO
.KQMMLkaooncgcdaqlkllqrPPKKO
.PLLLLpaaocgbdaaqlkkklrOPKKO
..KLLLLpacebdaaqqlkkkrOPPKO
..PLLLNKpbcdaaaqqlkkrOOPKKO
...KLNJKJZddqaaqlkkrPOPPKO
...PNKKJJJprrrqrrrrPOOPPJO
....POJJJJNNJJrKKKPOOPPOO
......PJKNNJJKKPKPPOOPO
.......OOLJJKKKPPPOOOO
.........POOOOKOOOOO
..............O
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }

  const {sin, round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const close=pulse(t,6,19,51,59),lift=pulse(t,19,30,40,51),y=-round(21*lift),gap=.21*(1-close);
    place(ember,0,y);place(upper,0,y,-gap,64,97);place(lower,0,y,gap,64,97);place(joint,0,y);
    if(lift>0)for(let j=0;j<4;j++){
     const f=(t+j*4)%16,x=109+round(14*sin(j*2+f/5)),v=68+y+round(f*f*.24);
     oval(x,v,2,3,0xff1778f8);oval(x,v-1,1,2,0xff9af2ff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return embertongs_hi;
},
function(){
const samosa_hi = (() => {
  // 三角のサモサ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "9c1831 ffaa85 fc5046 d48e55 fffff4 145041 3ab570 21643b 50ae3c 7bce43 a6e958 d5f97a 32883c 102636 0a1b2a 6c3343 c52633 420f2b fff5d7 249459 ffffc2 124337 1c714d 10363a b56b46 965040 ffe8b8 e8363b ffd895 efb76d 6f1232 ff795b 66d888 eca02b ffdc66 ffc438 a95520 843728 652d2b fff29a ce771e 863e29 451d2b c17136 532136 a3502a 271226 e2984c f5bf71 ca6520 87321b ffc459 e58a2b a54a19 ffd87c fba63c 61202a fff4b6".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuv";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const dish = layer(12, 47, 65, `
................................0
.......................GG00GGGGG20GG0GGGG0
...................G0GGVVVVVVVVV3V22V2V22200G0
................G0GVVVV33333OO33IO333333OO222R000
..............GGVVVV333444444444I444444IQTO3PR22R00
............GGV1113344444IIIIIIIMQIQQQSSTSIQTO3ORRR00
...........GV1113444444MM5M555MM7M5MMMM5M5SSQ44QOPRRRU
.........GG1113I444MMMMW7777787CACC7CC77765555I44QOPRR00
........GV113I44IMMWC7C89AAAAAAAABAAAAA987C7LJ55QI4SOORGU
.......GV11Q4IIMMWC8AABBBBBBBBBBBBBBBBB9BB988C7J5NQIITPRGU
......GV11IIQMMWACAAABBBBBBBBB999AABBBB988888BCCLJ55STTPGGU
.....G113IIMMW98CABBBBBBAAABAAKK9AB9AAACCB89998997LJ55TTPGGU
....G213IIMWW8AABBBB9AABBAABA9999999BA9AA98898989C9DMMNTTPGGU
...GV11QIMW6CBABBB99AAABBA8AAAABAAAAAA99999889998998LMMNT3PGGU
...G1134MW67KABBKCAA9AAABAABBB99KAAA9AAAAC9998889988CLMM53FGGH
..GV13QM66CAABB99AAA99AABBBAKKACC999ABAAA99989899C99C8DMMN3PGGU
..01234MW67ABB9AAAA9999BA9ABB88A9999AAA99KA9A998898C8CLMMEOFGGH
.GV13QM66CABBAABBAA9A899ABBAB88AAA999A997799888898C888C7MMN3PGGU
.G21OI5W6CABBAAAKKA9CKAA9BKABKK88AA99C9C999A998888LLL8CDM5EOFG0H
.012OIM66998999889B999A999AAAAA9999KK9A9C9A998887A8C887DM5EPFG0H
.01234M6L99999A9AAAA9899CC9AA9BAA888C9A99A88877C898CC8C7D5EOFG0H
.01OQ5666C999A9AAA9A99A9KAA9AK999A78999988999889C8CCCCCDM55E3F0H
0212O456679899999AAAA999A8BBAA9AAK9779989D777B9898CCCCLDM5EOFG0GH
.012345667889899A9889A99A999ABB9AA989999A99A998C878C997D55E3FG0H
.G123I5J668887799KA999C9999BB99A998989K98999888CCC77CLDM5NEOFG0H
.012PQ5JJJ788888999A9A99BB9998K9A97988A88BB88888C7777LDMM5E3FGGH
.0212OQ5JJ6787889899A9989989999AC98989889888CA8CC97CLDM55EOFGGGH
.UR12PQ5JJJ678CC8989989987CC89899989CCC8C88CCC97C79DDM55NEOFGRGH
..0112OSNJJJ6LC88889B98A77888998899AAC8A8LC8CC8C77DDMM5NEOF00GH
..0R1RPSSNJJJJDL8C888898998C87C88BBCC888D997CCC77DDM55NE33F0GGH
...011RPTTNJMJJJDD8C888C8C8888CCC8888CC7CCC77L7DDM55NNE3OF0RGHH
...UR112PTTNEMMJJJDLLC8C8LCCCCCCCCC88CC777LL7DDMM5NNEE3OFGRG0H
...GURRRRPTTTNEJMJJJDDDDCCC8CL77C7788777LDDDDMMM55EEO3OF0RG0HH
...02URRRRPT333NEMMJJMJJLDLLDDDD7DDDDDDDDMMMM55NEEOOOOFGRGGH0H
....0VURRRRPF3OOONEM5MMMMMMJMMMMDMMMMMMMMM55N5EEPOPOFF0RG0H00H
....022UGRRRRPFOPOONEEEMMM555555M55555555NEEEEPPPOFFGRGG0H00UH
....022VURGRRRRPF3OO33TEEEEEEEEE5EEEEEEEEEFFFFPPFFG0RRG0H00UH
.....0VVVUHGGGRRRPFFT33TT333OOOOEOOOOOPPPFFFFFFFG0GRGGHH0000H
.....G2222VUGGGGRRRRPFFS33OOPPPPOPPPPPPPFFFFFGG0GRGGGHGG0000H
.....U222V2VUHGGGRGRGRGFFFFFFFFFOFFFFFFFFFGGGGRRGGGHHGGG000H
......022V22VVUHGGGGGGGGGGGGGGGGFGGGGGGGG000RGGG0HHGGGGG000H
......U2222VVVVVUHHGGGGGGGGGGGGGGGGGGGG0GRGGGGHHHRGGGGG0000H
.......02V22VVVVVVVHHHH000000000G0000GGGGGHHHHRRRRRGGGGG00H
.......U222V22VVVVVVVVVUHHHHHHHHGHHHHHHHHHRRRRRRRRGGGGGG00H
........02222VV2VVV2VVVV22222222H222222R2RRRRRRGRRGGGGGG0H
........U222VVVVV2V2VV2222V222222222222222RRRRRRRRGGGG0G0H
.........U2V2222VVVVV2V2222222222222222222RRRRRRRGGGGGG0H
..........022222VVVVV2VVV2222222222222222RRRRRRRRGGGGG0H
..........U22222VV222V2V22V222222222222RRRRRRRRRGGGGGG0H
...........U222V2V222V2222222222222222RRRRRRRRRGRGGGG0H
............U2222222V222222222222222222RRRRRRRRGGGGG0H
.............U222222222222222222222222RRRRRRRRRRGGG0H
..............U222VV222222222222222222R2RRRRRRRRGG0H
...............UH222222222222222222RR2RRRRRRRRRGGGH
.................U222222222222222222RR2RRRRRRGGGHH
..................HH2222222222222222R2RRRRRRGGHH
....................UHH222222222222222RRRRGGHH
.......................UHH22RRRRRRRRRRRGRHHH
..........................HHHHHHHHHHHHHHH
`);

  const inside = layer(68, 44, 48, `
.....................a
...................eXZa
................XaaYYZXabc
..............XaYdddddYZXeacfccg
...........eXYYdddYYYYddddXabhhg
...........eZYddYYYYYYYYYYYYYaig
...........eYYYYYYYYYYYYYYYYeihhg
.........ffadYYYYYYYYYYYYYYXeijjk
.........fhaYYYYYYYYYYYYYYXXaijhjc
.........cheYYYYYYYYYYYYYZZXeihjjk
.........fhaYYYYYYYYYYYYYZXXeihjhg
.........cleYZZZZYZZZZYZZZXeaihlhhc
.........flaYZZYYZYZYZYZZZXeaihhhjg
........fhheYZZZXZZZZZZZZXXeeihhhhhg
........cllaXZZZXXZXXXXXXXXXaillhljk
........cmbbiZXZZZZXCZZXXeeeaihlhhjk
........cllhlbiXeC7CA7C7Xeeaiihllljhg
........fmhhlhlCCAAA9AA97Liihhhhhhjjk
.......cllllhlCABBBAAA9988Lllllhllhhhg
.......fmmlhlhCBBKKBAA9998LhhhlOhhhhhk
.......cmmllmCAABKKBAA99988Ll3TSOhhlhg
.......cmlllmCAABBBAAA9999TOOQQSTOPhhhg
.......fmllmhCAAAAAAAA99TOQIIIIIQST3Ohg
.......fmmlm79AAAAAA93TQQIIIQQQQIIIITOPk
......chlhmla7A9AA9AA3SQIIQQQQQQQQQQQQQOF
......clhleXZa99999993QQQQQQQQQQQQQQQQ3Fk
......cXaaYYZXab99999OIQQQQQQQQQQQQQQT3Fk
.....XaYdddddYZXea998OQQQQQQQQQQQQQQTTOFk
..eXYYdddYYYYddddXab83QQQQQQQQQQQQQSST3Fhg
..eZYddYYYYYYYYYYYYYaOQQQQQQQQQQQQQSTT3Fjg
..eYYYYYYYYYYYYYYYYei3QSSSSQSSSSQSSST3OFjjg
..adYYYYYYYYYYYYYYXeiOQSSQQSQSQSQSSST3OFjfk
..aYYYYYYYYYYYYYYXXai3QSSSaSSSSSSSSTT33Fhfg
..eYYYYYYYYYYYYYZZXeiOTSeXZaSTTTTTTTTTOFhjjk
..aYYYYYYYYYYYYYZXXePXaaYYZXab3SSTT333OFjjjk
..eYZZZZYZZZZYZZZXeXaYdddddYZXeaT3T33OFFhjjjg
..aYZZYYZYZYZYZZeXYYdddYYYYddddXab3OFFjfjfjjk
..eYZZZXZZZZZZZZeZYddYYYYYYYYYYYYYaihjjjjjffk
..aXZZZXXZXXXXXXeYYYYYYYYYYYYYYYYeihjjjfjjjfjg
.bbiZXZZZZXeZZXXadYYYYYYYYYYYYYYXeijhjjjfjfjfk
...cbiXeXXXeeXeXaYYYYYYYYYYYYYYXXaihjhjffjjffcg
...fhjiiXeXXeaeeeYYYYYYYYYYYYYZZXeihhjhfffjfffg
...clllliiXaab7iaYYYYYYYYYYYYYZXXeijhhjjffjfjccg
...fhhjllhbC7CA7C7ZZZZYZZZZYZZZXeaihjhhfjffffck
...clhhhhCCBAAAAA977YYZYZYZYZZZXeaijhjfjfffcccg
..fjhhhjCABBBAA99998LXZZZZZZZZXXeeij7hhfffffcck
..chjjjhCBBKKBAA9999DXXZXXXXXXXXXCCCAC77fffffck
..fjjhjCAABKKBAA99988LZZXeZZXXeCCBBA9AA97Lffcgk
..fjhjhCAAABBAAAA999CDXXXeeXeXCABBBAAAA998Lfgk
..cjhjj7AAAAAAA99998CDXeXXeaee7BBKKBAA9998Dcgk
.cjjhh79AAAAAAA9998887DiXaabaCAABKKBAA99988Lck
..chhfj7AA99AA999998CDhhbiiiiCAABBBAAA9998CDck
..cjjfj7999999999988CDjhjhlOhCAAAAAA9A9998CDgk
..fjjjjL899a9999888C7Dhhj3TSO99AAAA9A999988CD
..cjfhjh7eXZa98888C7DjTOOQQSTOP99AA9999988CDk
..chfjXaaYYZXab88CCCTOQIIIIIQST3O999999888CDk
..fjXaYdddddYZXea3TQQIIIQQQQIIIITOP99898887Dk
.eXYYdddYYYYddddX3SQIIQQQQQQQQQQQQQOF888CCDgk
.eZYddYYYYYYYYYYY3QQQQQQQQQQQQQQQQ3F88CCCCDk
.eYYYYYYYYYYYYYYYOIQQQQQQQQQQQQQQT3F8C77DDgk
.adYYYYYYYYYYYYYYOQQQQQQQQQQQQQQTTOF7DDDcggk
.aYYYYYYYYYYYYYYX3QQQQQQQQQQQQQSST3FDcgcggkg
.eYYYYYYYYYYYYYZZOQQQQQQQQQQQQQSTT3Ffccgcgkk
.aYYYYYYYYYYYYYZX3QSSSSQSSSSQSSST3OFccfckgk
.eYZZZZYZZZZYZZZXOQSSQQSQSQSQSSST3OFccgcgkk
.aYZZYYZYZYZYZZZX3QSSSTSSSSSSSSTT33Fcggkkkk
.eYZZZXZZZZZZZZXXOTSSSTTSTTTTTTTTTOFcgckgkk
.aXZZZXXZXXXXXXXPPFSTSSSST3SSTT333OFgcggkkk
bbiZXZZZZXeZZXXeeeaPFT3TTT33T3T33OFFcggkkk
...biXeXXXeeXeXeeaiifFFT3TT3O33OFFgccgggkk
....ciiXeXXeaeeaiicffcfFFTOOPOFFgcggkkgkkk
....cfgiiXaabaiifccccccffPFFFFggggkcgcgggk
....ccccgbiiiiggcgcgccccccccgkkkkkgkgkkkkk
....kkkgkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
`);

  const west = layer(31, 32, 65, `
....................................................nnno
...................................................npppqro
..................................................rssptqtqr
.................................................rstptrrrno
.................................................rpqqtrrrqo
................................................nttprnrrrnu
................................................rprrnnnrrrqo
...............................................rrnqqnnqrrrqu
...............................................rnnnqqnqrrrro
..............................................nnqqqnnqqrrrru
.............................................ntnqqnrnnnoorrqr
.............................................oopqtnornnnrrrno
............................................rrtpqtronnnnnrrru
............................................rnsqtnnunnnnnrrrto
...........................................rnvsttrnunnsnrrrrru
..........................................npnsttrnruqrnnnnrrru
..........................................rnstttnnuqntnnnrrrrs
.........................................prssttnnnuqqnnnrnrrrpp
.........................................rnstqnnnrutqqnrqturrpp
........................................nrstttnnnruqqqqnnnrrrro
........................................nrstpnqnnrutttrnnrrorru
.......................................rnstptrqrnrutqtnqrnrurrns
......................................nqsspprttqqrutttrrnrrurrrn
......................................nnspnntqnrrrutqnnqprurrrru
.....................................nnsspprtqqnruttqqpsppprrnnoo
.....................................rsvvsrqqqqnuqqttqppppprnnu
....................................nnspssrtqqnuttqqttpppppnnu
...................................nrssttrttqqutttqqtqupppnou
...................................nnstpntqqqnutqtttqurnnnou
..................................rrsspprtttquptnnqqurrooou
..................................nsvvprptqqutpttnqurrrnru
.................................nrsptprtttuppptqsnnrrnru
.................................nssspnpttquspptqnnnrnrs
................................rrspprpttqusspttqonrrru
...............................nrspsppptqupsppttpqrrrno
...............................nsvpppptqutvvppptptuqrrqo
..............................nrspppppsutssttttptptrrrnu
..............................rsppprtttutstttttttspprrrqo
.............................qrsppnptqupssttttptppppprrnu
............................rrspspppputpstptnttqppppprrnno
............................nsspppppusssptptqqtqtpspppprnu
...........................ppssppppnuppsppptqtqtttppppprnno
...........................ppsppptnnnpstpppttqttttppppprrro
..........................ppppppttnnpsstqtttttqqtqqqqtorrnnu
..........................ppnsprputssspptttptqtttqttttqrrou
.........................rssssrptuppspttppppppttqtqtqttrru
........................pqsspprtutpssttpttpppppptttqqurru
........................psnssnptuppsptpptpptpsppptqqurru
.......................ppnnnppppppsspppppptppppppqqurru
.......................pppnpspppppstttttppttppppppprru
......................pppppppppptsptttttttptpttpspppu
.....................npppptnppppsspttptppptttpsppppp
.....................rssppnpttupspptpntttqtttpppppp
....................nnsspnpttqutsptspttqttqtqpppppo
....................nsptprpttuppppppptttnpppptpprru
...................nnstprptppupppptppqtttttqtqurrrno
...................nsssprpttupptttppttttqsppppqonrro
..................qpsspootqqupppppptptptqpppqtquqqrru
.................nnspppptttqutptptttsspttpppttttunnru
.................rpspppsnnnntppttppppptttqtqtqqtunqrns
................rrsppnptnnqutpptttttppptqtqqqtqqtunropp
................npsppnssnnquttqttpttttttttqqqqqpqunqppp
...............rpsttnttttqutsppttpqttptpttttnqsppqopsppp
..............rnpstntttqtquppppptpttttptttqqnqppptoppppp
..............rpspprtqttqupttptqqttqpppttqqqqqpppnqpppppo
.............nrsppppqqqqqupttttttqttqqttqqqqnnqqnqquqprnu
.............nnsppspppqqqutppttqtttqttttnqpqtqnqqqqnurrrno
............pppstpppppqqutpptttqqqtqnntqtqtqnqnqqnqqnsrrrru
............ptsprpppppqnuttsttppqtqqqtttttqtqnqqnqnrunnnuu
...........ppnntrnpppqqqutqptqqqttqtqqqqqqqtnnqnqnnnunnou
..........pppnnrqnqqqqnuttsppptptqqnnqspppntqnnnrrnurpsp
..........ntpnnrqnqqqqqqqqpppptpqqpptnppppnqnqnnnnnurpp
.........nnsstrnnnpppnuuqqpppptsppsppqppppqnqnqnnrorru
.........ppsqnnrrpspppqqqqpppqtpppppppqqqqqnnnnornrru
........spppnrqrrppppptqnqqtqttppppppnnntpppnqnnrrru
.......rpppprnnrrupppttspptqnnqspppppnnqnspppsnnrrru
.......nqppnnrruuqsppqqpppptqnpppppnqnqqnppppnnnrrnu
......oonsrnoourrnpppqqppppqqqpppppsppnqqpppnnnnrrou
......rqsnnruurnqsqpnqqpspppnqqpppppppqqnnnrrnnrurrno
.....qqqsqouqnnrnnnnqqqpppppnqnnqqqppptnrnnnqnrrurnnu
....rnrsqonnrnrnrnnnqqnppppnnnnqnqnqqnqnrrrnrrounrrou
....nqnsnnnqnrrpsppspqqnqpqqqqnqnnqnqqnnrnrornourrnrsp
...rnqsnnnqqrrspppppppqnqnqnnnnsppqnnnnspprrrouunrrqpp
...nnsppnnqnnnpppppppnnnqqnnnnppppqnnnnppprooounnrnnpp
..nprsnnorqnnnppponrrrnnnnrrrnrpppnnrnoopoooouuqnrrroou
..npnrrrnnnnrnrrrrooorornnnouuuuuuuouuuuuuuuuuurrrrnqqu
.nqqouuouoouopsppuoououpssssssssspppsssrnnnrrrrnrrrroou
ruqqppqqsssssppppvvsvsssnrnnqqnnpppprrqnornnrrnrrrroooru
..onqnnnqnnrnnpprnnqnrnroonnnnrrppppnroorrrnrnnoorrrruu
...uqnnqnnnrnnroqqnnrnrnnrrrrrrrrpnrrorornrrroooooouu
....rqqnnnrrnnnnnnornnqqnnrrrnnnrnrrorororooooruuuu
.....onronoonrrrorrrrrroooorrrnnooororuuuuuuuuu
......ouuuuuuuouuuuuuuuuuuuuuuuuuuuuuu
`);

  const east = layer(80, 33, 59, `
.........r
..........r
..........rnr
..........nttnr
..........rntrqnr
...........rpttto
...........rttntto
...........nttstto
...........rttsstto
............nptppto
............nptsstto
............rptnsppo
............rsprpsppr
............rptntspppo
.............ppprtsppo
.............ppprpssppo
.............ppppptsppo
.............ppppppsspps
..............rpppppsppu
..............npprppssppn
..............snnrppssppo
..............nnnnopsssppo
..............nnprvsppspppo
.............nsppnppspssppo
............nsppnvssrspspppo
...........npppnspvsospssspo
..........npppnspsppsrppnnstt
.........qqpprsppppppopsnnpto
........npppprspppppttrppspppo
.......npppprpppppppssorsppppss
......npppspptppppssnnnospvpppo
.....nspppppppspppspnnnrrspsppsn
....rppppqpppssptstppspsospsspnn
.....oppppptppppsppppppsorvvspptt
......rttrpspsvspsppssspssptssppu
......opppnsssvvppppppspppppsspppo
.......opprpsppsspspsssspppppssspo
........rpttssspppsppssssppposspppo
........opprpssspppppspssspoosspppto
.........oqtopsptspppppssspopopspttu
..........rpprpsppppppspssspooprtptto
..........opprssssssptssppppopopottpu
...........rpsrssspsptppptsspopotottts
...........rttrspspsspppppspsopopupttn
..........nppnspssppptppppppsprpopottnn
.........nsppppspppsstspppptttotupotqtu
........nppppssspsppssnnttspspprttpotpto
.......nptppptttppppsspnpqnnpppotpoutptto
......nptrstptpspppppppppppnpptpnputrtttu
.....nptrptppppppppptpppppptppptotpootttto
....pptqpppttttpvvppsppppttptppptnnttotttu
...pppnptppppptpppppnnsstppttpptpotpootttto
..ppppppptpppttppsppnnppppptttpppprptoootto
.rppppptppppsspqppppppspsptptttpspsppputtqqo
..oppppstpspptttppppsppptpptptpsppppppootttqo
...ppppssppppptttppppppppstptttttppppptoqqtqu
...opposttptpppsnnppppptpppttttttppppqquuqqqqo
....ottrsppptppnnnpppspptpptpsntpttsrtttuqqqqu
.....pptrspptpptnnptpptptsstpnnttttpotttuoqqqqo
.....pppspspptpttttptttttppppqtttttttrtttoqqqqu
......pppppsptptptpspppppptptttqtqtqtnttttoqqqqo
......ptppptsppptpppppttppqqtttqttqqqotpqtuoqqqu
.......oqtrtpstptppppptttpppttqttttttqrpqqqoqqnto
........rttnttppppppppqptpptptppqtqtqqrtttquoqqnno
........rqttrtttpppppptqptptppttttqqtqotqqqqoqnnnu
.........rttrtttptppppttspptttttqtqnqqqotqqnqonnsnn
.........nttprptttttttqqppptqpttqqqqqntrqtqqnunsnnn
........nttttnpttqqtttttpppttpqtqqnqqnqoqtqqsnspnnno
.......rtqqptqqtpttpqqtttqsnnptqtqqnqqqqotqqnppppqnu
......ppqqqqntqttqpttttqqqnnnpttqqtnntqqrqqqnnppnnrno
.....pppqqqqrtqsnnqqqqqqtqnntqtttqqnqqnqospqtqnnunrru
....nnqqttqqtqqnnntttqtqptqqtqqttqqnnnqnppppqnnnurrrro
...oonqqtqqnqnqttqtqtttsppptpppppqqnnnqnnpppqnnnnurnnoo
..nnnnnnqqrnqqqnqqqtqtppppppsppptqtqnnnnsnqqqnnqqruooou
.rqnrnnnnqnnnqqqntnnttpppppppppptqnqnnqnnnosnnnnrourooou
.rnnnnnnnnqnrnqqtnqtqqqpppnqpppprrqqnnsppprnnnnnrouoooou
.rnnnnnnnnqnnqnqnnnttqtnnqnnnnnnqqqnnpppppoqnqnnrouoooooo
.rnnnnnrnnqnrnqnnppntttqnnqnqqqqqqnqnpppppooqnnnrrruoooou
.rqnnnnnnqnqnqrsspppqnqtnqttnnrtqqqnqnpppouoqqnrrrououoouo
.rnrrnrnnnoonrnpppppnqsppqqqrnnnrnqrnnrooooonqnnroouooououu
.rnsppprnnrnnqspppppnpppppqqrnrrnnqnrrrrouoooqrorppouououu
.rnppppqnnnnnqpppppnrpppppnnnnnnrrnrnnnorrrrrnorpsppuuoouu
.rnppprnrnnnnrnpspprrnpppqnnnnrnrnrrnrroooroouuupppppouuuu
rnnrrrnrrrrrrnrppppoorronrrnroornorououooououuuopppppouuu
.rnqqrououuuuuuppppuououuuuuuuuspsppssssssuuuuuuopppuoouu
.orrrnrrrrrrrrrrrpnnnsssvssssssspppprrrrrroooououoouuouuu
..orrrrrrrrrrrrrrnrnnnnnnnrnnnnnpppprrrrrooooooooooouuouu
..orrnrrorrrrrrrrrrrnrrnnnrnnnrrrppnrrroooooooouooouuuuu
...rrrrrrrrrrrnrrnnrrnrnnrrrrrrrrrrrrrooooooooooououuuuu
...onrrrrooooooooooooororrrrrrrroooooouoouuuuuuuuuuuuuuu
....ouuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu
`);

  const pea = layer(-10, -10, 21, `
..........C
......CCCCA7CC7
....CCAAAAAAA9877
...CAAAAAAA9A9998L
..CAAABBBAAA999988L
..CAABBBBAAA999988D
.CAABBBBBBAAA999988L
.7AABBBBBBAA999988CD
.7AABBBBAAA9999988CD
.CAAAAAAAAA9A99988CD
7999AAAAAA9999998887D
.7A99A9A99999998887D
.7999AA9A99999988C7D
.C999999999999888C7D
.L89999999998888CC7D
..7889999889888CC7D
..7888888888888CCCD
...L8C88888CCCC7CD
....LDCCCCCC77CDD
......LDDD7DDDD
..........D
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {sin, round, max, min, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=(t+29)%64,split=pulse(k,8,17,46,60),f=max(0,min(1,(k-16)/26)),x=round(11*split);
    place(dish,-1,-9);
    if(split>0)place(inside);
    place(west,-x,0,-.11*split,82,107);
    place(east,x,0,.11*split,89,107);
    if(k>=16&&k<52){
     const hop=abs(sin(f*pi*2))*(1-f)*19,s=min(1,(52-k)/6);
     place(pea,88+round(38*f),100+round(35*min(1,f*2)-hop),0,0,0,s);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return samosa_hi;
},
function(){
const lumberyard_hi = (() => {
  // 丸太の製材所　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "97a5c2 b3c8dd 423858 5d597d 23203b 777d9e f8fcff 171c37 202c4b 2b3b60 526b90 708daf 101124 9fc3dd e4faff 451d2b a3502a 863e29 f5bf71 e2984c c17136 271226 394f75 652d2b ffe8ad be592a 9a4126 ffd98b fdbd62 fff3c3 ef9b43 db7a2e 72302b 481929 ffffff dbe7f2 48445a 393047 1c1729 292136 100e1c f4fffa ffe8b8 d48e55 b56b46 fff5d7 ffd895 efb76d 965040 6c3343 8984a6 a4afd1 635476 c2d3e9 e0ecfc 3e3652 a95520 ce771e fff29a ffffe3 ffdc66 ffc438 eca02b 843728 532136".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const shed = layer(20, 12, 127, `
................................................................................................................38
.............................................................................................................53327
..........................................................................................................3ffff3127
.......................................................................................................3ffff55ff2127
....................................................................................................3ffff5ffYYZZ21027
.................................................................................................3ff3f5ZffffffZZZ20027
..............................................................................................5fff332Y3ZZZffffZZZZ20027
...........................................................................................3fff53fffZ2f3ZZZZZZZZZZ120027
........................................................................................53ff33ffffZZ112f3ZZZZZZZZ114054M7
.....................................................................................ffff3Y21ZZZZZZZZ1122ZZZZZZZ11113502M7
..................................................................................ffff55fZ2Y31ZZZZZZ1114f3ZZZZZ1111002002M7
...............................................................................ffff5YfYffZ2Y21Z1ZZZ1111023ZZZZ111100052002M7
...........................................................................3ff3f5fffffffZZZ3Y311Z1111110023ZZZ1110000540002M7
........................................................................5fff352Y3ZZZZfZZZZZZ221111Z11110052ZZZ11100553345552M7
.....................................................................5fff55fffZ2f2ZZZZffZZZZ1221Z111110005421Z1000044443333328C
..................................................................33ff33ZffZZZ112Y3ZZZZZZZ111403111100005552310444432222226664
...............................................................ffff3f21ZZZZZZZ11122ZZZZZZZ11102211110000553224433322226666687C
............................................................ffff35fZ2Z311ZZZZ11114Y3ZZZZZ111100231110055334444222226666888887C
.........................................................ffff5fffffZ2Z21Z1ZZZZ111122ZZZZZ111100521000544443222266666788898AAM7
......................................................ff3f5ffffffffZZ2f31111Z11110023ZZ1111100054444443323266666778889AAAAAMMC
...................................................fff352Z3ZZZZfffZZZ122111Z111110052ZZZ11110553343223226666878989AAAAAAAMMMMC
................................................fff55ffZZ2121ZZZfZZZZZ1221Z11110000542Z110000444422266666788888AAAAAAAMMMMCCCC
.............................................5ff35ZffZZZZ1213ZZZZZZZZ11253111100000554310444422266666788888ABAAAAAAAMACCCC777C
.........................................ffff3Y21ZZZZZZZZ1122ZZZZZZZ111022111100005532244222266667888888BBAAAAAAAAACCC777CC77C
......................................ffff55fZ2Z31ZZZZZZ1114Z3ZZZZZ111110231110055334444266668889888BBBBBBAAAAACCCC77CC7CCCCCC
...................................ffff5fYfYfZ2Z2111ZZZZ110123ZZZZZ11110052100054444266666888988DDDDBDBBBBBCCCC777C7CCCCCCL
................................ff3f5ZffffffZZZ2Z31111Z11110023ZZZZ11000054444443366668888888EEEDDDDDDDDCCC877C7CCCCCCJKGHL
.............................fff552Y31ZZffffZZZZ221111111110052Z1Z11100553345366668888988EEEEEEEDEDECCCC877777CCCCIIIJJKGHL
..........................fff53fffZ2f2ZZZfZZZZZ11221111111005542ZZ10000444666649988888EEEEEEDDDECCCC877777CCCCFGHIJIIIJKGNL
.......................3ff35fffZZZ112Z3ZZZZZZZZ11423111110000552310444466669998989EEEEDDDDDDDCCC877777CCCCJJKHLHHIINIJJKGNL
...................ffff3Y21ZZZZZZZZ1123ZZZZZZZ11112211110005553224466664M99998DDDDDDBBBBBCCCC87777CCCCIIIIJKGHLHHJINIJKKGHL
................ffff55fZ2f31ZZZZZZ111413ZZZZZ11111023110005533466664M999999DDBBBBBBBABCCC877877CCCFJHIIIIIJKGHLHHIJNNJJKGNL
.............ffff5fffffZ2f31ZZZZZZ111123ZZZZZ11110002100554466664999889BBBBBBBAAAACCCC77877CCCCJKHLGHIIIIIJKGHLHHIJINJKKGHL
..........ff3f5ZffffffZZZ2f31Z11Z11111023ZZZ111100034244666649999889BBBBBBBAAACCCC77777CCCCIIJJKGNLGHJJNIJKKGNLHNJIINJJKGNL
.......fff532Y3ZZZfZfZZZZZ32111Z111110052Z1Z11110553666649889889BBBBBBBAAAACCC87777CCCCGHIJIIIJKGNLGHJINIJKKGNLGHIJINJKKGNL
....fff35ffZZ2f31ZZZZZZZZZ1221Z111110005421Z1000566664888888BBBBBBBAAAACCCC7877CCCCJJGFJHIJIIIJKGNLKHJINNJKKGNLHHIJINNKKGNL
.3ff35fffZZZZ12f3ZZZZZZZZ11433111100000552311666647788899BBBBBAAAAAACCC8888CCCCIIIJJGHLKHJJNIJJKGNLGHIJINJJKGNLNHIJIINKKGNL
88331ZZZZZZZ11122ZZZZZZZZ1102211110000553666644778888BBBBBBAAAAACCCC988CCCCJNJIIIIJKGHLJHIJNIJKKGHLKNJIINJKKGNLGHJJIJNKKGNL
.83Y31ZZZZZZZ114Z3ZZZZZZ11110231100056666644778988BBBBAAAAAACCCC988CCCCNNNKKHIIIIJJKGHLKHJJNNJKKGHLGHJJINJKKGNLNHJJIINKKGNL
.83Y211ZZZZZ111023ZZZZZ11100002100666644779888BBBBBAAAAAMCCC9999CCCOOIIIKGFJHIJIIJKKGNLKHIIJNJJKGHLGNJJINNKKGHLGHJJJINKKGNL
.83YZ31Z1Z111111023ZZZ11100003666644777898AAAAAAAMMMMCCCC999CCCCHIJIIIJJGHLKHIJNIJJKGNLJHIIJNJKKGHLHHJIIJNKKGNLNHJJJNJJKGNL
.83Z12111Z11110105311111116666647779889AAAAMMMMMMMCCC999CCCCHFJKHIIIIIJJGNLJNJJNIJKKGNLKNIJINJKKGNLKNJIIINKKGNLHNJJINJKKGNL
.82111211111110055421Z1666644447888MMMAMMMM9M9CCCC89CCCCIIIJKGFJNJJIIIJKGNLJNIJNNJJKGNLKHJJINNKKGNLGNIJIINJKGNLHHJJJNJKKGNL
.8E3fZZ21Z1110005556666444488898MMMMMM9999CCCC88CCCCHIIIIIJKGNLKHIIIIJJKGHLKHJJINJJKGHLKHIJIINKKGNLGHIJJINKKGNLNHJJINJKKGNL
.8E3YZ1211110006666624488889MMMMM999999CCC78CCCCJJJIHIJIIIJKGHLJNJJNIJKKGHLKHIJJNJKKGNLKNJIJINKKGNLKHJJINJKKGNLHHIJINJKKGNL
.8E3Y1533116666633444989MMMMM999999CCCC7CCCCPPPQQQQQPPQPPQPQQQPPQPPQPQPQPPQQQPQQQPPPQQQQPPPQPQPQQPQQPQQFNJKKGNLHNJJNIJKKGNL
.8E3Y0336666054448899MMMMM999999CCC7CCCCRRSRRTSRRRRTTRRRRRRRRRSRRRRRSSSSSSSRSSRRSRSRRRRRRRRSSRRSSSSSSUVWFJKKGNLGHJJNJJKKGNL
.8E36666644448899MMMMM999999CCCCCCCCSUSSSUSUUUSUSUUUUUSSUSSSSUUUUUUUUUVVUVUVVUUUUUUUUUUVUUVUVUUUUVVVVVVVWJKKGNLHHJJNJJKGGNL
.866644M88889MMMMMM99999CCCCCCCCCSSSSSRRSRRSSSRSSSRRSSSSSSSUSSSSUSUUSUSUUUSSUUUSSSUSSSUSUSSSUUUUUUVUUVVVXJKGGNLHHJJJJJKGGNL
.8EBBB9898MMMMMMM9999CCC553CCUSUUUUUUUUUSUUSUUUVUUUUVVVUVUVVVVVUUVVUVUUUUVUUVVVVVVVVVPVVVVPVVVVPVP552VPQXJKKGNLHHJJJIJKKGNL
.8E989BBBBBAAAAAACCCCCC5YZ12SUSSSUSRSSSRRUSSUSUUUUUUVVUVVUVUVUVUUUUUUSUUUSSSSSUUUUUUUVUUVVVUVVVUU5YZ12VPXJKKGNLGNJJJIJKGGNL
.88BBBAAAAAAMMCCCCCCCJP3ZZ14UUUVVUUUVUUVVUVVUVUUVVVVUUUUUUVVVVVVVVVVUVVVPPVPPPPPPPPPVPPPVPVVVVVVU3Z114VQXJKKGNLHNJJJJJKGGNL
.88AAAAAAMCCCCCCCHHHIJQ31104UUUUUUVVVVVVVPPVVVPVPVVVPVVVVUVVUVUVUVUVVVVVVPVPVPVPPPPPPPPPQPPPPPPPP21104PQXJKKGNLHHJJJJJKGHNL
.88MMMCCCCCCCHJKHIINIJIQ244PPPPPPPPVVVPPPPPPPPPPPQPPQPQQPQQQPPPPPPQQQPPPQPPQQPQQQPQPPPPQPQQPQPQQQQ444QWXLJKKHNLHNJJJJJKGGNL
.8M7CCCCC....NIKNIIHJJIIXXXXXXWXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXNLJKKGNLNNJJJJJKKGNL
.7CCC........HJJHIJHIIJIIJKGGNLNJKGKKGKGKGKGGKGGKGKKGKKKKKGKGGKKGKGGGGGGGKKKGKGGGKGHGGGHGGGHFNJJIIIJKKGNLJKKGNLGNJJJJJKGGNL
.............NJKHIIHIJJIJJKKGNLNGGGGKGKKGKGGGGKGGHGGGHHHHHHHHHHHGHHHGHGHHGGHHGGGGHGHHHHHHNNNFHJJJIJJKKGNLJKKGNLHNJJJJJKKGNL
.............NJJHIJHJJIIIJKGGHLFKGKGKKKKKKGGKKGKKGGGGGGGGGHGGGGGGGGGGGGGGGGGGHGGGGGHHHHHHHHNNHJJIIJJKKGNLJKKGNLHNJJJJJKGGNL
.............HKKHIJHIJIIIJKGGNLNGGGHGGGHGHGHGGHHNHHHHHNHNHHNHHHHHHHHHHHHHHHNNNNNNNNNNFNNNNNNFHJIIIJJKGGNLJKGGNLNHJJJJJKGHNL
.............NJKHIIHIJIIJJKKGNLNKKKGGGGHHHHHHHGGHHGHHGHHGHHHGHHHHHGHHHGHHHHHNNNNNNNNNNNNNHHNNHJJJIJJKGGNLJKKGNLHNJJJJKKKHNL
.............HKKHIIHJJIIIJKKGNLNHGHHNNHHNNNNNFNNNNNNNNNNNNNNNNNNFFNFFNNFFNNFFNNFFFFNNNFFNFFFLNJJJIJJKKGNLJKGGNLNNJJJJJKGGNL
.............NJJHIJHJJJIJJKKGNLFHNFNFNNNNNNNNNNNHNNNNHNNNFNNNNFFFFFFLFFLLLLFLFFFFFNFFFNFFNNNFHJJIIJJKGGNLJKKGNLNHJJJJJKGHNL
.............NJJNJINJJJIJJKKGNLaLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNJJJIJJKKGNLJKGHNLHNJJJJJKGHNL
.............HKKHJJHJJIIJJKGGNLaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbabbabbbbbbbbbbbbcNJJIIJJKKGNLKKGHNLHNJJJJJKGGNL
.............HIKHIJNJJJIJJKGGNLaNHNNHNHNNNNNNNHNNNNFNNNNNNNNNNNNNNFNNNFNFFFNFNNNNNNFFNNNNFNNFNIJJIJKKKGNLJKKGNLHHJJJJKKGHNL
.............NJKHJIHJJJJJJKGGNLHJJJKKKJJKKKKKKKKKGGKGKKKKKJKJKKKJKKKJKKJKKKKKKGGHHGGGGGHGHGHNHJJIJJJKGHNLJKGGNLHNJJJJJKGHNL
.............NJKHJJNJJJIJJKKGNLNJJKKJJJKKKKKKKKKGKKGGGKGKGKKKKGKGKGKKKKKGGKKGGGGGGGGGGGGGGGHNHJJJIJJKKGNLKKGHNLHNJJJJKKGGNL
.............HKKHJINJJJIJJKGGNLNKKGGGGGKGGGGGKGGGGGGKKGKGGGGKGGGGGHHHGHHHHHHHHHHHHHHHHGHGGGHNHJJJIJJKGGNLJKGGNLNNJJJJJKGHNL
.............NIJHJIHJJIIJJKKGNLFKKKKKKKGKKGGGGKKKGKKKKKKKKKKKGGKGKGGGHGGHHGGGGGGGHGGGHGHGHGGNNJJJJJJKGHNLJKGHNLHHJJJJJKGHNL
.............NJKNJJHJJIJJJKGHNLNGGHHHGGGHGHHGHHGGHHGGHGGGGHHHHHHHHNHNNHNNNHHNHNHNNHHHHHHNHNNLHJJIIJJKGGNLJKGGNLNNJJJJKKGHNL
.............HIJHJJNJJJJJJKGGNLNKGGGGGGKKKGGGGGGGGGGHGHGGGHGHGHHHHHGHHHGGGGHGGGHHGHGHHHHHHHNFHJJIJJKKGGNLJKGGNLGNJJJJJKGHNL
.............NKKNJJNJJJJJJKGGNLFGGHHHHHHGGGHGGHHGHHNHNNNNHNFNNNNNNNHNNNNNNNNHNNHNNNNNNNNNNNNLHJJJIJJKGHNLKKGGNLNHJJJJJKGHNL
.............HJJNIJNJJJJJJKKGNLNGGHHHHHHHHNHHHHHNNHHNHHHHHHNHNHNNHNHNHHHHHNNNNNNFNNNFNFFFNNNFNJJJJJJKKGNLJKGGNLHNJJJJKKGHNL
.............NKKNJJNJJJJJKKGHNLFGNHNHNNFFNFNNFFFLLLFLLLFLFLFFNFFFFFNNFFNNFFNFFFFFFLLLLLLLLLLLHJJJJJJKGGNLJKGHNLHNJJJJJGGHNL
.............HKGNJJNJJIIJJKKGNLaLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNJJJJJJKGGNLJKGGNLNNJJJJKKGHNL
.............NJJHJJHJJJIJJKGGNLaaaaaaaaaaaaaaaaaaaaaaabaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcHJJIJJKKKGNLKKGHNLHHJJJJKKGHNL
.............HKGNJJHJJIJJKKGGNLaHHHNNNNHHHNNNNNNNNNFHNNNNNNNNNNFHHNHNNNNNNFNFNNNNFFNNNFNFNFFLNJJJIJJKGGNLJKGGNLNNJJJJKKGHNL
.............HJKHJJNJJJJJKKGGNLNJJKJJKJJJJIJJJJIJIJJJJJKJJKKKKGGGKGKGGKKKKKKJKKJJKKKKJJKKKKKHHJJJIJKKGHNLJKGHNLHHJJJJKGGHFL
.............NKKHJJHJJJJJJKGGNLFKGKGKGGKKKGKGGKKGKGGGGGGGGGHKGGGHGGGHGGGHGGGGGGGGGHHHGHHHHHHNHJJJIJKKGHNLJKGHNLHNJJJJKKGHNL
.............NJKNJJNJJJIJKKGHNLFJKKJKKKKJJKKJKJKKGKGGKGKGGKGGKGGKGGGKKKKGKGGKKGGGGGGHGGGGHHHNNJJJJJKKGGNLJKGHNLHNJJJJJKGHFL
.............HKGNJJNJJJJJJKGHNLNKKGGGKGGKGGGGGHGGGGHGHGGGHHGHGHHGGGGGGGGGHGHHHHHHNNNNHHHHNNNFHJJJJJKKGHNLKKGHNLNNJJJJKKGHFL
.............NJKNJJHJJJJJKKGGNLNJJKKGKKGKGGGKGGGGGGGGGGGGGGGGGGHGGGGGGGHGHGHGHHHGHGHGHHGGHHNNNJJJJJJKGHNLKKGHNLNNJJJJKGGHFL
.............NJKHJJHJJJIJKKGGNLNKHGHHGHHHHHHHHHHGHGGGGGHGHGGHHHHHHNHNNNNNNNNNNNNNNNNNNNNNHNNNHJJJJJJKGHNLKKGHFLNNJJJJKGGHNL
.............HKJNJJNJJJJJKKGGNLFKGGGGHHHHHHHHHHHHHHHGHHHHGHHGHHGHHHHNHHHHHNHHHHHHNNNNHNNNNNNFHJJJJJKKGHNLJGGHFLHNJKJJKKGHNL
.............NKGNJJNJJJJJKKGGNLFHHHHHHHHHHHHHGHHHNHNNNNNNNNNFNFFNNFNFFFNFNNNNNNNNNNHNNNNNNNNLHJJJJJKKGHNLKKGHFLNNJJJJKGGHFL
.............NIJHJJHJJJJJKKGGNLLNFFFFFFFFNNNFNFFNNNNNFFFFNFFNFFFFFFFFLFFLLFLFFLFLLFLFFFLFFLLLHJJJJJKKGHNLKGGHNLHNJJJJKKGHNL
.............HJKNJJHJJJJJKKGHNLaLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLHJJJJJKKGHNLKKGHNLHNJJJJKKGHFL
.............NKGNJJNJJJJJKKGGNLaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdbdbcNJJJJJKKGHNLKKGHNLFNJKJJKKGHFL
.............HJJHJJHJJJJJKKGHNLaHNNNNNHNNNNNHNNNNHHNNNHNNNNNHNFHHNNFNNNNNNNNNNNFNNNNNFNFNNFNFNJJJJJKKGGNLKGGHNLHHKKJJKGGHFL
.............HKKNJJNJJJJJKKGHNLHKJJKKKJKGGGKKKGKKKGKGKKGKKKKKKKKKKKGKKGKKGGGKGGGGHGGGHGGGKGGHNJJJJJKKGHNLKGGHNLNNJKJJKKGHFL
.............NJKNJJHJJJJJKKGHNLNJKJJKKKKKKKKKKKKKKJJKKJJKKKGGKKGGKKGGGGGKGGKKGKKGGKGGGGGKKGGNNJJJJJKKGHNLKKGHNLNNJKJJKGGHFL
.............NKGNJJHJJJJJKKGHNLNGKGGGGGKKGGGGGGKGGGKGGGGGGGGGGHHGHHHHHHHHGHHGHHHGGHHGGHHHHHNFNJJJJJKKGHNLKKGHNLNNKJJJKGGHNL
.............NIJNJJHJJJJJKKGGNLFKGGKGKGKKKKJKKJKKKKKKKGKGKGGGGGGGGGGGHHGGGGGGGGGKGGGGGHGGHHHNNJJJJJKKGHNLKKGHFLHNKJJKKGGHNL
.............NKKHJJNJJJJJKKGHNLNGHGGGGHGGGGGGGGHGGGGGHHHHHHHGHGHHGHHHHHHGHHGGHHNHHHNNNNHNNFNFNJJJJJKKGGNLKGGHFLNNJKKKKGGHFL
.............NKGHJJNJJJJJJGGHNLNJKKGKKKGKKKGKGGGHHHGHHHNHHHHHHHHHHGHGHHHGGGGHHHGHHHHHHHHHHNNFNJJJJJKKGHNLKKGHNLNNKKKKKGHHFL
.............NKKHJJNJJJJJKKGHNLNKGGHHGHHHHHHHHHHHHGHHHGHHHHHHHHHNHNNNNNNNNNNFNNFNNNNFNHNNHNNNNJJJJJKKGHNLKKGHFLNFGGGGGGHNFL
.............NJGHJJNJJJJJKKGHNLFGGGHHNHNNNNHNFFNFNNNNNNHNNHHNHHHHHNHNHNNNNNNNFFNFFFFFFFNNFFFLNJJJJJKKGHNLKGGHFLNFFLLLLLLLL
.............NKKHJJNJJJJJKKGHNLFHNNNNNNNNNFNNFNNNFNNFNNNFFFFFFFFFFFFFFFFFFFFFFFFNFNFFFFFFFFLFNJJJJJKKGHNLKGGHFLNNL
.............HKKNJJHJJJJJKKGHNLbLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNJJJJJKKGHFLKGGHFLFLL
.............NJJHJJNJJJJJKKGHNLbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdbbdddddddddddddddcNJJJJJKKGHFLGGHNFLHHL
.............NKGNJJHJJJJJKKGHNLbHNNNNHHNNNNNNNNHFHNNNFHNNNNNNNNNFNFNFNFFNFNFNNFNFNNNNNNNNFFFLNJKJJJKKGHNLLLLLLNFFL
.............NKKNJJNJJJJJKGGHFLHJIJJIJJIIIJJJJJJJJJKJKKKJKKKKJKKKJJKKKKKKJJKJKJKKKKKKKKKGGGGHNJJJJJKGGHNLHGHHHHNNL
.............NGGHJJNJJJJJKGGHNLFKKGKGKKKKKKKGKGGGGGGGGGGHHGGGGGKGGGGGGGGGGHGHGHHHHHHHHHHHHHHNNJJJJJKKGHNLNNNNNNNFL
.............NJKNJJNJJJJJKGGHNLNJKKJKKGKKKKGKKGGKGKGKKGKKKKKKKKKKKKGKKGKKGGGGHHHHGHGGGHHGGHHNNJJJJJKKGHNLHHHHNHHNL
.............NKHNJJHJJJJJKGGHNLFKKKGGKGGGGGGGGGGGHHHGGGGGGGGGHHHGHGHGHHHHGHGHHHHHHGHHHHHHNNNNNJJJJJKKGHNLNNNFNFNNL
.............HJKNJJHJJJJJKGGHFLNKGGGGGGGGGGGGKKGKGGKGGGKGKGGGHGHHHHNHNNHHNHNHHHHGHGGGHGGGGHHNNJJJJJKKGHNLNNNNFFNFL
.............NJKNJJNJJJJJKKGHNLFKHGHHHHHHHHHHHHHHGHGGHHGHHGHHHHHHHHHHHHNHNHNHNNNHHHHNHNNHNNNFNJJJJJKGGHNLNNNNHHNFL
.............NKKHJJHJJJJJKGGHFLNKGGGGHGGGHGHHGHHHHHNHHHNNNNNHNHNNNNNNNNHHHHHNHNHHHHNNNNNNFNFLNKJJJJKGGHNLNNHNHNHFL
.............NKKNJJHJJJJJKKGHNLFHHHHHHHHGHGHGGGGGNHHHHHNHHNNNNNNNHNFNNNNNFNNNNNNNNNNNNFNNNFNLNJJJJJKGGHNLNHNNNNFFL
.............NGKNKJNJJJJJKGGHNLLHFFNFFNNFFFFFFFFLFLLFLFFFFFFFFNNFFFFFFNFFFLLLLLLFLLLLLLLLLLLLNJJJJJKKGHNLHNHNNNNFL
.............NKKNJKHJJJJJKKGHFLbLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNJJJJJKKGHFLHHHHNNNFL
.............NGGNJJNJJJJJKKGHNLbbbbbbbbbbbbbbbbbbbbbbbbbbbbdddddddddddddddddddddddddddddddddeNKJJJJKKGHFLNFFFNFFFL
.............HKKHJKNJJJJJKKGHFLbbbbbbbbbbbbbbbbbbbbbbbbbbddbddddddddddddddddddddddddddddddddeNJKJJJKKGHFLNNNNNNNNL
.............NKGNJJNJKJJJKGGHFLbbbbbbbbbbbbbbbbbbbbbbbbdbbbdbdbdddddddddddddddddddddddddddddeNKJJJJKGGHFLFNNFFNFLL
.............HJKNKJNJKJJJKKGHNLbbbbbbbbbbbbbbbbbbbbbbbbdbbdbdbdddddddddddddddddddddddddddddceNJKJJJKKGHFLHHHNNHNHL
.............NKGNJKNKKJJJKKGHNLccccccccccccccccccccccccceececceceeeeeeeeeeeeeeeeeeeeeeeeeeeeeHKJJJKKGGHNLFFFNFFNLL
.............NKKNKJNJJJJJKGGHNLeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeNKKJJJKGGHNLHHHHHNNFL
.............NGHNJKNJJJJKKKGHNLKKKKGHFLLFGGGGGGHNFLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNJKJJJKGGHNLNNHNNNNFL
.............HGGNJKNKKJJJKGGHFLKKKGGHFL..FLLLLLLLL...........................................NKKJJJKGGHFLFNFFFFFFL
.............NJKNJKNKKJJJKKGHFLKKKGGHFL......................................................NKJJJJKGHHNLNNNHNNFNL
.............NKGNJKNJKJJJKGGHFLGGGGHNFL......................................................NKKJJKKGGHFLNNFFFFNFL
.............NJJNJKNJJJJJKKGHFLLLLLLLL.......................................................NJKJJJKGGHNLNNNNNNNNL
.............NGKNKKNJKJJJKGHHNLNNL...........................................................NKKJJKKKGHFLNNNNNNNLL
.............HJGNKKNKKKJJKGGHFLHHF...........................................................NKJJJKKGGHNLHHHHHNHFL
.............NGHFKGNKKKJKKGGHFLHNL...........................................................NJKJJKKGGHFLNNNFNNNFL
.............NGGGFLNJKJJJKGGHFLHHL...........................................................NJKJJKKGGHFLNNNNNNFFL
.............NKGKGGNJKJJKKGHHFLNFL...........................................................NJJJJKKGGHFLFNNFFFFFL
.............NKGGGKNKKJJJKGGHFLHHL...........................................................HJKJJJKGHHFLNFFHNNNFL
.............FGGGGHNKKJJKGGGHFLNNL...........................................................NKKKJKKGHHFLNFFFFNNFL
.............FKKGHGNKKJKKGGGHFLNFF...........................................................NKKJKKGGGHFLNNNNNFNFL
.............NKGHHHNKKKKKKGGHFLHNL...........................................................NKKKKKGGHHFLNNNNNNHNL
.............NHFFFFNKKKKKKGGHFLNNL...........................................................NKKKKKGGHHFLFLLLLLLLL
.............FLLLLLFGGGGGGGHNFLLLL...........................................................FGGGGGGHHNFLLLLLLLLLL
....................LLLLLLLLLL................................................................LLLLLLLLLL
`);

  const log = layer(11, 87, 67, `
.............N
.........HHNHINHHNHHHHHHNHNHHNNHNNNNNHHHNHHHHHNHHHHNNNHNNFN
.......HHIOIQIIIJJNNIIOIIIIIJIIIJJJJJJJJJJJJIJJIJIIIJIIJHHIHN
......HIIPPPSQPWJJJKFJJJJJJJJJJKJKJKKKKKGKKKKKKGKKJGKGNHOIIJKNF
.....HIPPSSSUSSUQQKKGNJJJJJJJJJJIJJJJJJJKJJJJJJJJIJJJJHOOIJJKGF
....HIPSSSSSSUUUUVWKGGFKKKKKKKJKJKKKKKJJJJJKKKKKKKKKGHOOIIIJKGHN
...HIPSSSSHHHHHUUUVWKGGFPQQQPPPQPQPPQPPPPPPQPQPQQPQQQPQQQQQWKGHHF
...HIQSSSHHSSUHHUUVXKGHFSSSUSUSUSSUUUUUUUUVUVVUVVUVVVUVVVUVUWGHHL
..HIPSSHHSSSSSUUHHUVWGGHFSSSSSSSSSUSSSUUUUUUUUUUVVVVVUVVVVUVXGHHL
..HJPSSHSSSSSSUUUHUVXGGHLVVVVVVVVVPVVVPPPPVVVVVVVVVPPVUVVVPPXHHHKF
.HJPSSHSSSSSSSUUUHHVVWHHHFXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXGHHHGL
.HJPSSHSSSSHHHSUUUHVPXHHNLJJJJJKJJKKKKJKKKJKJKKJKKKNJIOOIIJKKHHHGL
.HJQSHHSSSHHSHHUUUHHPXHHNLKGGKKKGKGKGKKGKKKKKKKKKGGNJJOOIJJKKHHHGL
.HJQSHSSSHHSUSHHUUVHPXHHNLJJJJKKJJJJKKKKKKKKKKKKGGGNJJOOIJJKGHHHGL
.HJPSHSSSHSSSUUHUUVHPXHHNLKKKKKGKKKKKKGKKGKKGGGGGHHNJJOOIJJKGHHHGL
NKQUUHSSSHSSUUUHUUVHVQXHNFLKJJJKJKKKKKJKKJGKKKGKKKNKJJOOJJJKGHHHGHL
.NJQSHSSSHUSUUUHUVVHPXHHFLKKKKKKGKGGGGKGGGGHGGGGGGHNJJIOIJJKGHHHHL
.NJPUHUSSHHSUUHUUVVHPXHHNLKJJKKKKKGGGKGGGGGGGGKGKKKNJJOOJJKKGHHHGL
.NJQUHHUUUNHUHHUVVVVPXHNNLKGGGGGGKKGGGGHGHHGHGGHGGHHJJOOJJJKGHHNGL
.NKPUUHUUNNHHHUVVVVPQXHNFLGGHGGGGGKGGKKGKKKKGKKKGKKHJJOOIJKKGHHHHL
.FKWVUHUNNUUUVVVVVPPQXHNFLGGGGHGHGGGGGHGGGGGHGGGHHHNKJIOJJKKGHNHGL
..NKQUVNNUUUVVVVVHPQXHHNLGGGGGGKKGKKKGGKGGGGHHHGHNHFKJIOJKKKGHNNGL
..FKQVNNHVVVVVVVHHPQXHHNLNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNKGHNNL
...NKNNVVHHVVVHHHPQXHHNLGHGGGGGHHHHHHHHHNNNNNNNHNNNNNKIOJJKKGHNNL
...NKWVVVVVHHHVPPPQXHHNLKKGGGGGGGGGGHHHHHHHHHHHHHHNNFKIOJJKGHHNNL
....FKWPPVPVPPPPQWXHHHLNHHNHHHNNNHNHNNNNNNNNNNHHNNNHNFIOJKKGGNFL
.....FKWXPPPPQQQXXGHNLHHGHHHHHHHHNNHHHNHHHHNNHHHHHHHHNNIJKKGHNL
......FKGXXXQXXXGGHHLNFFFNNFFFNNFFFFFFFFFFNFFFFFFFFFFFFLKKKHHLL
.......FLKGGXKGGGHLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLGLL
.........FLLLGLLLL........................................L
.............L
`);

  const plank = layer(89, 96, 56, `
Hgggggggggggggggggggggggggggggggggggggggggggggggggghhihm
NPRSSRSRRSRRRRSRRRSRRRRRRSSRSSSSSRRSRSRSSSSSSSUSUUUhjjkn
NQTRRRRRSSRSSSSSSUUUUUUUSUUUUUUUSSSSSSSSSSSUSSSUUUUhggln
HQRSSSUSSSSUUUUUUSUUSUUUUUUUVUUVUUVVUUUVVVVVVVVVVUViggln
HPSSSSSSUUUUUUUUUSUSSUSUSUUSUSUUSSUUUUUUUVUUVVVVVVVhggln
NQSSUVURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVPhggln
NQUUUVUUVUUUUUUVUVUUUUUVVUVVUUVVVPPPVVPPVVPVVPVVVVViggln
NQPQPPPPPQPPPPPPPQQPQQQQQQWQQQQQQWQQQQQWQWQQQQQQQQQigkhn
NWXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXigkln
NKKKGGKKGGHGGGHHHHGHHHGHHHHHHGGHHGGGGHGGHGHHGGHHHHNikkln
NJKKKKKGGGKGGGGGGGGGGHHGHGHHHHGHHHHHHGGHHHHHHHGHHHNmnnnn
NGHNHHHNHNNNHHHNNHHNHNHHHNHHHHHHNNNHNNNFFNNFFFFFFFFFFNL
NLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL
`);

  const blade = layer(51, 63, 63, `
............................33
............................3f3........3
............................5YZ3......5Z3
..................353......5YfZ133...5fZ52
..................3YZ353...5YZZfY13..3Y054
..................3YYYYZ355YYff5Z1135ff0553
..................3Yffff5553555f555555305052....52
..................5YY555YYYffYfffffffZ133352..35Y2
.................5Y55YYYffffffffZZZZZ11Z103333YYf12
.........33555555Y5YYYYYfffffffofZZZZ11100002YYYZ04
..........5YYYYY55YYYYYYfpoopppYoopooq110005033Z054
..........3ZZff5YYYYYYpppYY5555555556rooo0000003054
..........31Zf5ffYYYppYY555566Y6666s5556roq00000304
...........3Y5fffYYpYY55YYYY66Y6666srrr555sq05000312....32
...........55ffffYpY55YYYYYY66Y6666srrrss556q0000521333304
........5555fZffppY55Y998YYY66Y666ssrr998ss55oq50012fYf04
......55fY5fZZfp655YY9DBA7Y66YY66sssr8DBA76655sq00112Z034
....55fYYf5fZZZp55YYY8BBACY666Y6sssrr8BBACs6655t001140334
...30ZZZf5fZZZp65YYYY7AAACY66666sssrr7AAMC66sr55q51112334
....20ZZ5ZZZZp656YYYYY7CCYY66666sssrsr7CCY6srpr5rq1111234
.....3115fZZp655YYYYYYYYYYY6666sssssrrss66srprr55rq111434
.....315ZZZZp556YYYYYYYYYYYY666urssrrss66srrrrrr5pt110024
......33Z1Zp656YYYYYYYYYYYYvvvvwuvuurs666srrrrrpp5pq100402
.....5Y5ZZZo556YYYYYYYYYYvvxxxxwxwyzuu66srrrrrppp5ot0004003332
....5Y5Z1ZZp566YYYYYYYYYvwxxwwwwzzzwxyusrsrrrpppoo5t000021Z034
...5YY3ZZZp656YYYYYYYYYvwxxxwww3zzyywz+-srrrpppppo5oq00545344
..5fYf3Z1ZoY56YYYYYYYYYvxxxx555Z333yy+v*srrpppppoo5qt00542244
.5ffZf3Z11p566YYYYY666vwxxx5ZffZZ882+vv+-pooooooooq5t0054244
3111ZZ3Z1Zo566YYYY6666vxwx5ffYfZ18802vvu*oooooooqqq5t0054244
.221115Z1Zo56Y98866666uxww3ZfYfZ88104vv-*ooooo988qq5t005424
...21Z5Z1Zo5Y9BBA76666vxww5ZZZY881104vu-*oopo9BBA7q5t005424
....33111o65Y9BBMC666uwxw31ZZZ88810054u-u*ooo8BBACq5ot05544
....5Y3Z11o568BAMC6s66uxyy3Z1Z8811054u--*oooo7BAACq5t0054352
....5Y511Zo5YY7CC66666uxyy31188110054---*ooooo7CCqo5t005455032
...3YY3Z11o5YYY6666666uwzy30881000034--u*ooooqqqqqo5t0054550054
...3YY3Z11o5YY6666666suzzz+288005534---u*oooqqqqqoo5t005423334
..5YYf3111oY566sssssrrpuzzvu2445444-*--*qqqqqttqqq5ot05542224
..5YZ13111qs56sssssrrpp-zvuuv+v4uu--*-u*qqqqtttqqo5ot0554224
.5Z10021111o56ssssrrrprp-v-v++vu-u-**u*qqqqttttqoo5t0055424
.2442113Z11o55sssrrrrrpoo-*+vuuu--****qqqqqtttqqo5ot005424
.....213111qs5ssrrrrrpooqpp****u****qqqqqqqtttqqo5ot00544
......321111o55rrrrrrpoqpprrppp*oooqqqqqqqttttqo5ot0055402
......3Y3111qr55rrsrpoqopprpppppoooqqqqqtttttqq55ot0054504
......3Y21111qr5rsrpoq997rpppppooooqqq887tttqqo5ot000545512
......3YZ21111qr5rpoq9BDA7rppppoqqoqq9DBA7ttqq55t30054235504
......3YZ031111q55ooo8BBACrppppoqqoqq8BBMCttq55t33054232344
......3Y0521111qp55oo7BAMCrppoooqqooq7BAMCtq55ot330542344
......513352111Ztto55p7CCrrppoooqoooqqCCCtq55tt33304444
.....51444402111ZZqo55pprrppooooqooqqtttt55qt3333344
.....24....25211ZZfqoo55rrppoooqqqoqqtt555qt33333434
............3Z21ZZffttrp5555oooqqqoq555tttt3333343502
............3Z0211ffYYtttro555555555ttttt333323423554
............3Z0324fYfffZZqtttttotttttt555333344422334
............3152222ffffZZ111111t1100005553324444444444
............253444424fZZZ111111110000053334444
.............3244..31244Z10000010000555444244
.............24....21111444444404444444332224
....................21Z0534400543332444322224
.....................3Z034..25335324...244324
.....................21034...2455324......444
......................254......2534
.......................4........234
.................................44
`);

  const rail = layer(19, 111, 124, `
....55555555555555555555555555555555555555335555555555555335353555555555535355333535535553355535355535333335335535335333
..55fffZffffffZZZfZfffZfZfZfZfZZffZZZZfZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ1ZZZZZZZZZ1Z1ZZZ1Z1032
.95YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZ47
.5YYYYYY8YYYYYYYYYYYYY9YYYYYYYYYYYYY8YYYYYYYYYYYYY9YYYYYYYYYYYYY9YYYYYYYYYYYYY9YYYYYYYYYYYYY8YYYYYYYYYYYYY8YYYYYYYYYYYYY8Y2
93ffff99B87fffffffff99D87fffffffff99D87ZffffZfff99B87ZZZZfZfZZ99B97ZZZZZZZZZ99B87ZZZZZZZZZ99B87ZZZZZZZZZ99B87ZZZZZZZZZ99B877
83fZZf9EBACZZZZZZZZZ9EBACZZZZZZZZZ9EBA7ZZZZZZZZZ9EBACZZZZZZZZZ8EBACZZZZZ1ZZ19EBAC11Z1Z11118EBAC1111111119EBAC1111111119EBACC
95ZZ18BBAAMC11111118BBBA9C11111118ABBAMC10111018ABAAMC11111108ABAAMC01000008ABBA9C00000008BBBAMC00000008BBBA9C00000008ABBAMC
9300008AAMC5555555558AAMC5555555558AAMC5555555558AAMC5555555558AAMC5555555558AAMC5555553358AAMC5533553338AAMC3553333338AAMCC
9D30557C9CC5555555557C9CC5555555557CMCC5555555557C9CC5555555557C9CC3553335557C9CC5353333337C9CC3333333337C9CC3333333337C9CCC
8B241000C0000000000000C0000000000000C0000000000000C0000000055000C5055555555550C5555555555555C5555555555555C5555555555555C49C
8AAA44444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444998C
89MM99999999999999999999999999999999999999999999999999999999998998989999888889988889888988888888888888888888888888888888887C
.8MM9M9M999999999999999999999999999999999999999999999999999999999988998988899998888888898888898898888988888888888888888887C
.7AAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAMAAMAAAMAAMAAMMAMAAMMMAMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM999C
..7CMMMMMMMMMM9MMMMMMM9MMMM9M9999M999999M99M99999999M9999999999999999999999999999999999999999999999999999999999999999999CC
....CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const cut=pulse(t,4,34,40,54);
    place(shed);
    place(log,round(18*cut));
    if(cut>.28){
     place(plank,0,0,0,89,101,(cut-.28)/.72,1);
    }
    place(blade,0,0,t*pi/7,82,94);
    place(rail);
    if(t>9&&t<39)for(let i=0;i<4;i++){
     const k=(t+i*3)%12,x=66-k*2,y=92-round(sin(k*pi/12)*(21+i*5));
     line(x,y,x+4,y+i%2*3,4,0xff439bef);oval(x,y-1,1,1,0xff9af2ff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lumberyard_hi;
},
function(){
const balloonflower_hi = (() => {
  // 星のキキョウ　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "1c714d 145041 10363a ebffbc 3ab570 0a1b2a 66d888 a5efa0 249459 a6e958 124337 21643b 102636 32883c 50ae3c 7bce43 d5f97a 7c3ec0 5e2c94 ce9bff 422162 eac9ff b479f7 25163f fdf8ff 9458e5 8984a6 635476 3e3652 a95520 ce771e ffffe3 ffdc66 ffc438 843728 532136 eca02b fff29a 263a95 2754be 8be4fc 64beff 429dfb 213f74 202567 275c99 9fddff 2683c6 39a7e5 152248 63c9f2 ffffff 2876df 161441 e6ffff a4afd1 f8fcff e0ecfc bbf6ff c2d3e9".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwx";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const stem = layer(21, 45, 115, `
...................................................................................012
..................................................................................0345
.................................................................................03605
................................................................................13605
................................................................................17885
...............................................................................03405
..............................................................................13605
.............................................................................176805
.............................................................................17805
............................................................................07405
...........................................................................07405
...........................................................................17805
..........................................................................07405
.........................................................................074005
.........................................................................16815
........................................................................07415
.......................................................................064015
.......................................................................16815
......................................................................07405
.....................................................................076015
.....................................................................07815
....................................................................074015...99
....................................................................07815..99
...................................................................07681599
...................................................................1741599
..................................................................0768199
.................................................................0764099
.................................................................074895
................................................................076895
................................................................134995
...............................................................076995
...............................................................079905
..............................................................176905
..............................................................079905
.............................01..............................076905
....BA..................1....12..............................179805
.....0BBBB010000000100112....161.............................09905
......14BABBBB666666666641....12............................069805
.......148AA99BBBA46644442....261...........................199005
.......184499CA999BDDA66641....11..........................069815.............................1..................BC
........1646996AC99999BDBB42...061.........................099005............................08010000011110001BAC2
.........26669966AC999999FA2...162........................169805...........................014444488888888BBAAC15
..........166699966AC99999C42...162.......................169815.........................00664448888880DBBCC0015
..........07666699666ACFFFFB42..162.......................098015.......................106644444444BBBBFAC990015
..........1766666996666AFFFFB5...162.....................069815.......................0666446444DDBFFCCC8990015
..........16666666699666BFFFFA2..162.....................099015.....................006666664BDB9FECC889980015
..........17666666669966AFFFFFA...162...................069815....................017666666DD99FCCC4499888805
..........176666666669944BFFFFEA..162...................169015..................1066666646D99FFC4449944488805
..........066666666664699AFFFFEA..1462..................199115.................067666666DB99FCC4499944888885
..........0646666464646499BFFEEEA..162.................069815................0076666666D999FC44999444484885
..........166466464444444499EEEEEA.1462................169015..............0077666666DD99FFC66994444444885
..........1644444444444444499EEEDDA.165................199012............0077666666BDG99FCC49944444444485
..........164444444444444844999EDDDA2462..............1698115...........0766666666BG999FC699644444444485
..........144444444444448888A999DDDC.162..............069015..........0066666666DD9999FC999464444444485
BA........1444444444448488888AE99DBBA1662.............199015........00766666666B9999FF9994444444444485
.1BBBB00001444448444888888888ADD999BAA665............0698015......10666666666DB9999FC9966444444444485
..14BABBB418888888888888880000BBB999AAA662...........069815.......166666666DD99FF9F99664644444444485
...0444BA225580008888888000000ABBBA999C662...........069805......064464664D99999F994444664444444485
...144499AA99255580008000000011CBAAA99C1662.........0799015......1644444DD99FFF99C4644444444444485
....1444996AAA99B255500011112255AAACACC1662.........1698015.....0644444D99FFF999C6444444444444485
.....184669966AA9999B55555555555CACCCCC26662........169815......04444BD9FFF999C44444444444444485
......1444699966ACC999A66666642..CCCCC..1642........079805.....1444DBFFFF999FC44444444444444485
......1446666996666A999BB66666601.......26442......1794805.....144BFFFF9999EC44444444444484485
.......1666666699666A9999B66666661.......1665......1794012....04DBFEFF999ECC44444444444448885
........2666666699966A9999DA66646411.....26442.....1698015....1DFFEE999EEC444444444888888885
.........1666666669996AC9999A64644442.....1442.....079805....DDEEE999EEEC488448444488488885
..........26666666669966A99F9BA44444412...16442...1799805...DEEE999EEEEC888488888888888805
...........16666666666996AF9FFFA44444442..24445...1694805.BDDD9999EEDCC888888888888888805
...........166666666666999AFF9FFA444444412.14442..1698005BDD9999DDDDC0088888888888800005
............266666666666699AFFFFFBA4444444124445..1698015B9999DDDBBC0000808088000005555
.............2666666666666499FFFFFFA4444488514442.169805.B99DDBDBBC1110000000005555
..............24666666666464999FFFFFBA448888244451699805.BDDBBBBCC1112221115555
...............16466664664444499FFFEFFA88888514482694805.ABBBBBC55555555555
...............2664666644444444A99EEEEEBA888024485698805..ACCCC...................1..................BA
................2464444444444444C999EEEEEA88854888594805.....................10010411110100111111BBAA2
.................24444444444444444A999EEEEA8802488598002...............01100066666444444488888BBBAC15
..................24444444444444888CE99EDDDBA05848898005..........010006666664664444444448BBBBAAC015
...................14444444484484488AE999DDDDA128899005.....10010067776666666666664444BBBBFFCC990015
...................244444488488888888AED999DDDBA8890505.....06666666666666666666644BBD9FFFC99988805
....................248444888888888888ADD9999BBBA890505....066666666666666666666BDD99FFC9999888805
.....................288888888888880000CDDD999BAABA0025....066666666666666666DBB99FFF999944488885
......................288888888880800000CDBBB999AAAA055...0666666666666666DBD9999F999944444888855
.......................180088000000000011ACBBA9999AAC02...1666666666666DDD999F9F999444444448855
.......................25550000000000011112AAAAA9999C05..06666666666DDD99999F999C444444444885
...........................25550111111112222CAAAAC99C112.16466666BBD999999999CC6444444444855
...............................25551225555555ACCCACCC0150646446BB999FFF9999CC4444444444885
...................................55555555555CCCCCCC0111644BDD99FFF999FFCC44444444448855
...............................................ACCCC01104BBD999FF999FFECC44444444448855
...............................................1498501DBBFFFFF9999FFECC44444444488885
...............................................14980BDEEEEE9999FFEECC444444448488855
...............................................1490BEDD999999EEEECC884888888888805
...............................................1490B999999DEEEDCC8888888880805555
...............................................1980B999DBDDDDCC88888800005555
...............................................1980BDDBDDBBCC111111005555
...............................................1980BDBBBBCC5555555555
...............................................19800ACCCC
...............................................1980115
...............................................1480115
...............................................1480125
...............................................1480115
...............................................1480115
...............................................1480025
...............................................1480125
...............................................1801125
...............................................2012225
................................................25555
`);

  const violet = layer(11, 34, 75, `
..................................HI
..................................HJK
..................................IIK
.................................HJIJK
.................................HHIJJK
................................HLIJIJK
................................HLHJKJJK
...............................HLMLHNMJJK
...............................ILMOHKMJJK
..............................HLJMOHMMJJJK
..............................HLHMLHHKMJJK
.............................HLJHMMPHKMJJJI
............................HLJJHMMPHMMJJJMK
............................HLLHOMMPHPMJJJMMK
...........................HLLLHOMMMHHMJJJJMMI
...........................HLLJHOMMMHPMKJMMMMMK
..........................HJJLHOOJMJHPHMJMMMMMMK
.........................HLJLLIOJMMMHHIMMMMMMPPPK
.........................ILJLJHOJMMJHHIMMMMMMMPPN
.........................HJLLJIOJMMJHHHMKMMMMPPPN
.........................IJLJHOOJJMJHHHMNMMMMHHHHHHHHHHHHII
.........................IJLJHOJMJMMHHIMNMMMHMJJJJJJJJJJJJJHIIK
.....................HIHHILMJIOJMJMPHHIKMMMPJMJJLLLLLLLLLJJJJJMIHHII
...................HHJJJJMIHHHHHKJMPHHIKMHHJMJJLLJJJJJJJJLLLMJMJJMMPIIIHIKK
.................HHJLJJJJMJJJMMMKMMPIHQIHJJJJLLLJHHHHHHHHHHHHHHHHMMHIIIKIN
...............HHLLJJJJJJJMMMMMMPKMHIHQHJJJJLLJHHOOOOOOOOOOOLLMMMMOJPKNHN
............HHHLLJJJJJJJJJJMMMMMMHHHHHRIIIHIJJJHOOOOLLLLLJJMMMMJJHHHNPPN
........HHHHLLLJJJJJJJJJJJJMJJMMHOOLOQRLLLJMIJHOOOOLLLLLMMMMMPPHHHNNPPN
....HHHHLLLLJJJJJJJJJJJJJJJJMMHHLLLLLQSLJJJMMIIOOOLLLMMMMPHHHHHHHMMMMPN
IIHHJJLLMMMJJJJJJJJJJJJJJJMMJHLLLLLLTUUTJJJMMMMIOLMMMMMPIIHHHPHNMMMMPN
.IMHHHHHHHMMMMMMMHHHHIJJJJJJHLLLLLLLTVWXYJJMMMPPKMMMPHIKHHHHPHMMMMMPN
..IJIKMJHHOOOOOOMMMMMMMMIJJJHLJLLLLTWWXXZJJMMMPPKJMHIHHHIHHHMMMMMMPN
...INJIMJJHHHHHLLLLJMMLMMMMHJJJLLLLLTXTaZJMMMPPPHKHHHHKIHHMMMMJMMMN
.....IJMMMMJJJHHHHHMMMMJLOHJJJLJLLLLUUWTTJJMTTPPHHKQKKIHMMMMMMMMMN
......KJKKMMMMMMMMHHHHHHLQQJJJUTTYLUbbWXXYMUbWYQQRRSKIMMNNMMMMMMPN
.......IJJKMMMMMMPPPMJLHHHQRRUVbWYUbVbWWXXYWVWXYSINIMMMNJJMMMMMPN
.......KJJJKMHHPMMMMJJLJJMHJJUWWXXUbVbWWXaZWXXXZHINJIJJJMMMMMMMPN
........KJJJKNHHHHPMMMMPHHHJJTXXXZUWWWWXXaZYXaaZHINMMHIMMMMMMMPN
.........KMJLJKHHPMJMPMMMIMMJJZZZTXXWWXXXaUZYZZHHIKNJMMIIMMMMPPN
..........KJJLLKNMMMPHHIIMIJMJJJJJTWWXXXXaZPPPHHHINLJMMMMIMPPPN
...........KMMLLMKMHHHHIIKIJMMJJJJUXXXXaaUZPPHHHIINJLLMMMKPPPPN
............KMMLLMKNPHHIKKIJMJJJJJYXaXaaaUZYPHHHIKNJJLLMMMKPHN
.............KMMLLMMKNHIKNHMMMMMUUWYaUaUUZbWYPHHIKNIJJLLMMNNN
..............KMPLLMPPKNNPKMMMJMTVWXYZTZZVWWXYHHIKNJIHILLMMK
...............KMPPLLLPPPPPKMMMMTXXXZMZMTXWXaZHHINJLOMKJLLPN
................KNPHPPLLLLLLIMMMYXXaZMMMYXXaZHHINMLJMHPKMLPK
..................KNPPHHHHHHIMMMQYZZMMMMPZZZQRHINMMMHHHKMLMMK
...................HKHIIIIIIIKMMSMJMMMMMMPPPRSHNJJMPHHHNMMLPK
..................HJJNNNNNNNNNNQMMMMMMMMMPPPHRRHJJMMHHMJKMLMPK
..................HJJJJJJJJHMLQSKMMMPPMPPPPHNNSSHMPMMPMMNMLMPN
..................HJJJJJJJHMMJRHOKNNNNPNNNNNNMJJHHHHMMMMMKLPPN
..................HJJJJJJJHMMJHHLMMHPPNMMLPPNMMMPHHHPMMMHNLLPN
..................HJJJJJJJMOMHHOJMMHHINMLLPHNIMMPHHHPMMPHNMLHN
..................HJMJJJJHMLJHOJMMIHHKNMLPPHNJKMMIHHMMMMHPKLPN
..................IMJJJJJMOJHHLPMIIIIKNMLPPNJJJKMMHMHMPMHHNPHN
...................IJJJJHMLJHLMMIIIINKNLLPHNJJMJKMMMJHPPMHKPHN
...................HJJJJMMMHJJMMIIIKNNMLPPHNMJMMMMMMMHHHMMHKHN
...................HJJJJMOHHJPMIIIKNMMLLPHNMJMMMMMMMMPHHHMMNHN
...................IJJJMLLHMPMHIIKNMMLLPPNMMMMMMMMMMMMHHHHMNHN
...................HJMMMOHHPMHHIKNMLLLPPNMMMMMMMMMMMMMMPHHHMKHK
...................IJMMHLHPMMHIKNMLLMPPN.KMMPPMMMMMMMMMMHHHMMIN
...................IMMMLHMHMHINNLLMMPNN...KNNNNMPPPPPPPMMIHHNIN
...................IMMMOHHMHHNLLLMPPN..........KNNNNPHPHMMNPNKN
...................IMMIHHMMHNMLPPPNN................KNPHIMHKMKN
...................HMHHHMMNNMPPNNN....................KNNHIIKNN
..................IPPIHKMNMPPNN..........................NNKKNKN
..................IPHIINMPPNN..............................KNNKN
..................IPIPNHNNN...................................NN
..................HHKNIN
..................IHINN
..................IIN
..................KN
`);

  const balloon = layer(87, 17, 46, `
......................ce
.....................dce
....................dfcec
..................cdfgcegdc
.................dffhgcegggc
................dfffgfcefgggi
...............dffgjffcefggggc
..............dfffjhffcefgggggi
.............dkfflmnffcefggfgggc
............dffflomnffcefggfggggi
...........dffflomlnffceffgfgggggi
..........dfffleoomnffcefgggggggggi
.........dfffjepoolnffceffffgfgggggi
........dfffleoommlnffceffffggggggqgi
.......dfffleoooomlnffceffffffgggggqgi
.......dkflepooommlnffceffffggggggggqqi
......dfflepoooommlnffcefffgfggggggggqr
.....cffleooooommmjnffceffggggggggggqqqi
.....dfloooooommmljnffcefffffggggggqqqqqi
....dfloooommmmmmljnffceffffgggggggqgqqqr
....clmmmmmmmmlljnnnffcefffggggggggggqqqqi
...djllmmmmlllnnnfffffcefffgggggggggqqqqqdi
...dfhjjjllnnnffccccccccccccgggggggqqqqqqdr
..dfffhnnnnccccccccccccccccccccccgqqqqqqqddi
.ccccccccccceeeeeeeeeeeeceeeeccccccccccqqddr
ceeeeeeeeeeeeffffffccgeeecfggeeeeeeeeeeecccc
..dffffffffffffffffcceefeefgggggggggqqqceeeeee
.dggggggffffffffffcceegffeeggggggggqqqqqdddcr
.cggggfffffffffffccfeffgggecggggggqqqqqqdddcr
.dggggggfgffffffccceegfgggeecggggqqqqqqqdddcr
.cfggggfgfggffffcceefggggggeegggggqqqqqqdddcir
.cggggggfgffffgcceegfgggggggeeggggqqqqqqdddcr
.dgggggggggfffcceefgggggggggceeqgqqqqqqddddcr
.cqgggggggfgfgccefgggggggggggceqqgqqqqqddddcr
.cqqgggggggggcceegggggggggggggeeqqqqqqddddcr
..cgggggggggcceegggggggggggggggeeqqqqdddddcr
..cggggggggcceegggggggggggggggqceeqqqqddddcr
..cqqgqggggccegggggggggggggqqqqqceqqqddddcr
..iqggggggcceeggggggggggggqqgqqqqeeqdddddcr
...cgqgggcceegggggggggggqgqqqqqqqceedddddir
...cqqqqqceeggggggggggggqqqqqqqqqqceedddcir
...cqqqqceeggggqggggggggqqqqqqqqqqdceedccr
...idqqcceqqggqqggqqqggqqqqqqqqqqdddceccir
....cqqceeqqgqgqqgqqqqqqqqqqqqqdddddceecir
....cqceeqqqqqqqqqqqqqqqqqqqqqddddddcceer
....cceeqqqqqqqqqqqqqqqqqqqdqqdddddddccee
....iceddqqqqqqqqqqqqqqqqdddddddddcdcccce
......irdddqqqqqqqqqqqqqqqdddddddddciirrr
........irddddqqqqqqdqddqddddddddccirr
..........irdddqdqqqddqdddddddccccrr
............rrdddqdddddddddddcccrr
..............rrdcdddddddddccrrr
................irdcddddcccrr
..................rrcccccrr
....................irrrr
`);

  const petal0 = layer(-13, -38, 27, `
..............c
.............ci
.............cfc
.............cci
............ddigi
............dcifi
...........dkciffi
..........dkdgiffr
.........dkfgkdgffi
.........dkdgfdggfi
........dkfdggdrggfi
.......dkfdgggdrgffr
......dkffdgggdrgfggi
......dkkdsgggdigffgr
.....dkkkdsgfddqgggggi
....dkfkdskgfdqdgfggggi
...dkfkkcsfgfddcggggggqi
...ckfkfdsfgfddcgggggqgqi
...dkkfdskfgfdddgggggqqqr
..dfkkfcsffgfddqgiggggqqqi
..dfkfdssffgfdddgrgggqqqdr
.dfkkfdskgfggdddgrggggqqdr
.dfkffdsfggkgddcgrgggqqqdr
.dfkfdsskggfddccgrgggqqqdr
dfggkdsfgqggdddiggggqqqqdr
cgggkcggddggdddiggggqqqqddi
igggkgigddggddciggggqqqddcr
.cggkggidqggdddiggqqqqqddcr
.cggkgggiqggdddrgqqqqqdddcr
.iqgkggggigggddrgqqqqqdddcr
..cgkgggggiggddggqqqqqddcr
..cgqkgggggcgddggqqqdddcr
..cqqgqqqggiggdggqqqddcr
..cqqqqqqqqgigggqqqdddcr
...iqqqqqqqqqgggqqdddcr
....irqdqqqqqqggdqddcr
......irqdqqqqgqdddcr
........irddqqddddcr
..........irdcdddcr
............irdccr
..............irr
`);

  const petal1 = layer(-1, -16, 38, `
.........ddddddddddcc
.......ddffffffffffffcdc
......dfffffkkkkkkkffffgcdc
....ddffffkkkfffffkkkkkkffgcdc
...dffffkkkdddddddddddcffggffgci
..dfffkkkffdssssssssskqcdddddcgqcdcccr
..dffkffffdssskkkkkkfgfksgggggccccirr
.dffffffffdsskkkkkffggggggkfqdddirqr
.dfffffffdsskkkkgggggqgfgqddddrrqqr
.dffffffdssggggggqddddqddddcrgggqr
.dffffffdsgggfqdcccdddddccrggggqr
.cfffffdsggfgdciddddqddcggggggqr
.dfffffdgggddddddddddcgggggggqr
dfggffdggqddddcdqqdgggrgggggqr
dfgfffggdddiicddggggrggggggqr
dfgffddddrrrrggggrrgfggggggr
dggggggggggggggggfgffggggqr
cgggggggggggfggggggggggggqr
cggggggggggfggggggggggggqr
cqqgggggggggggggggggggggqr
.irqqqggggggggggggggqgqqr
...irqqqgggggggggqqqqqqr
.....irqqqqqqqqqqgqqqrr
.......irqqqqqqqqddrr
.........irrqddddrr
............irrrr
`);

  const petal2 = layer(-5, -3, 28, `
...............dc
........dddddddfgi
..ddddddfffffffgfgc
..dggffkffffffffgggcc
..dggfffffffffffkkgggi
.dggfffffffffffffkkgggi
.cggfgggffffffffffkggggi
.cfffggdggdcfffffffkgggi
.dffffggdgggddddcfffkggqi
.cffffggddggggssfcdcikgqr
.dfffffggddkgggkkkkqrgkqr
dffffffggqddkkggfgqdrggkqi
dfffffffgcsddkkgfqddiggkqr
dfffffffggskdffggddgfigkqr
dfffffffggffddfqgdqgqrgkqqi
dffffffffggsfddqdgqgqrgkqdr
cfffffffffggfgdqdgggqqikqdr
dgffffffffigggddqgggqdrkqdr
igfffffffffiggdddgggdcrkkdr
.cgfgfffffffigdddgggdcrqkdr
.cgffffffffffggqgdgqgdqikdr
..igggfffffgfggggddqggcrqdr
...iggfgggfgggggggdqdgirddr
....igggggffggggggqddggrdcr
.....iggggggggggggqdddgrdcr
......igggqggggggggqddggicr
.......irrrgqqqggqggdddggcr
...........irrrqdqqggdddgir
...............irqqqgidqrr
.................idddgiqrii
..................irdcciiir
....................ircriir
......................irirr
........................rrr
..........................ir
`);

  const petal3 = layer(-23, -3, 30, `
.................ddddddi
.............ddddfffggqr
.........dcddffffggggqqqi
.......ddffkkffffggggggqr
......dfkffffffffffggggqqc
......dkfffffffffffgggggqi
.....dkfffffffffffggdgggqqi
.....dkfffffffffgggdgggggqr
....dkfffffffffgggddgiggggqi
....dkffffffffgggddggrggqqqi
...dkffffffffggdsddggrgggqqqi
..dkffffkffffgksddfggrgggqqqr
..dfffffffffggksddqgcrgggqqqdi
..dkffffffddgkkddfdgcrgggqqqdr
..cfffffffdgffddkqggcrgggkkdr
..ckffffffggfkdsfggdcrgggkqdr
..cffffffggffdskggddcrgqkkqdr
..cffffffgsfddkggcdcciggkqdr
...cffffggfddkgggcccccikkqdr
...dffffgsddkfggcccirrrkqqdr
..dffgggkfdkgggccciirgkkqdr
..cfggggsddgggcccirrggkqqdr
..dggggkddgggdcicrgqkkqqrr
..cgggdddqggddirrgkkkqdr
..cgggkdqggdccrgkkkqqqr
..dggdddcgddrrkkkqqqrr
.dggdddcggrrgkkqqqrr
.cqqddiggrgqqqqrrr
.cddgcggqqqqrrr
.cdcqrdqrrrr
.ccirrrr
.dicr
ddrr
ir
`);

  const petal4 = layer(-35, -17, 39, `
...................ddcdc
................dddffffgcdddc
..............ddffffgfggfffgqdc
.......dddddddkkfffffffffggggggi
dddddddkkfkkkkfffffffffgggggggggi
cggffkkgfffffffffffffffffgfggggqr
.igdcdddggggffffffffffffgggggggqqi
..cfcgddfddgggggcfffffffffggggggqqi
...ifcgfdddssssgggggdcffffggggggggr
....cfggfkkdddkfkkkgggggfgfgggggqqqi
....iffigggfffdddggffssggggggggqqqqi
.....iffiggggfggddddkkkggcggggggqqqqi
......iffigggggqqgfddddgfkgggggqqqqqr
.......cffigqqdgggffkfddddddcgggqqqqdi
.......iffkiqdcddggggqqqqdddddggggqddr
........cfkkidcdgffggggddccggdddggqddci
.........cfkkirggfgqdgggggggggggqqqddcr
.........cgfkkfiggqddccggrrrrqqqqqddcr
..........iggkkgiqdddciiirrqqqqqqddcr
...........cggkkgirdciirrqqqqqqqddcr
...........irggkkggrrrrqqqqqqqdddcr
.............iggkkkqqqqqqqqdddddcr
..............iqqqkkkkkkkddddddcr
...............irqqqqqdqkkddddcr
.................iqddddcccccccr
..................irrrrrrrrrir
............................r
`);

  const pollen = layer(-10, -10, 21, `
..........d
......ddddkcddc
....ddsskkjtQQqcc
...dsssljltpuvRqqi
..dkkQleeetuvvShqqi
..dkpuQRweTvvxSmhdr
.dftuuvUWUWTUTomndgi
.cfRuvUbWbWWXaYmmhqr
.cflRvUWVWWXXaZttQqr
.dfleSUWWVWXXaZpuvRr
cgjooTXWWWXXXaUZvvSdr
.cfjeQTWXXXXXUZvvxSr
.cfjtuTXXXXaaUZRSSdr
.dgtpuYaaaaUUTZljnqr
.igRvvvZZZUZZZljnddr
..cgRvSSmmZpuvRlncr
..cggSnmllQuuvSnccr
...igfkhnnQvvxSicr
....irsgggnRSScrr
......irrrqrrrr
..........r
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {max, min} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const f=pulse(t,7,29,44,63);
    place(stem);place(violet);
    if(f<.9)place(balloon,0,0,0,109,49,1-.54*f,1-.5*f);
    if(f>0)for(let j=0;j<5;j++){
     const s=min(1,.18+max(0,1.2*f-j*.09));
     place([petal0,petal1,petal2,petal3,petal4][j],109,49,0,0,0,s);
    }
    if(f>.42)place(pollen,109,49);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return balloonflower_hi;
},
function(){
const bunsen_hi = (() => {
  // 実験のガスバーナー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "ce771e a95520 9c1831 c52633 6f1232 ffffe3 ffc438 843728 ff795b fc5046 e8363b ffdc66 eca02b 532136 ffaa85 fff29a 202c4b 420f2b 625e72 48445a 1c1729 2b3b60 171c37 101124 100e1c 394f75 dbe7f2 f4fffa ffffff b3c8dd 97a5c2 777d9e 9fc3dd 708daf 5d597d 393047 a8aac0 807e93 423858 23203b 526b90 292136 e8f1ff e4faff 451d2b be3619 98222a ff9720 dc5115 ffbb39 64182a ffda76 f87817 fffff4 263a95 202567 2754be 275c99 161441 213f74 9fddff 64beff bbf6ff 429dfb 2683c6 8be4fc 63c9f2 152248 2876df 0b5b73 10415a 0e7d8e 62e4d2 0f223e a4f8da a4afd1 8984a6 39a7e5 31c2be f8fcff 159fa6 635476 e0ecfc 3e3652 c2d3e9".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const base = layer(12, 60, 138, `
.........................................Y
.................................VVVVVVVVGYVVVVYVY
..............................VVVRGGGGGGGeGGGGGGMTYVc
............................VVRGGGXXXXXeeeeeeeeePGGMUYY
..........................VVRRLXXXeeeeeeeeeeeeeeeeePMUVYc
.........................VQQQGXXXXXXeeeeeeeeeeeePePPPMVVYc
.........................YQQMeeeeeeeePePePePPPPPPPPPPLNVYd
........................YTTTQMPPPPPPPPPPPPLLPLLLLLLLGNVYYcd
.........................YTTTTNPLLLPLLLLLLLLLLLLLGGGNVVYcd
.........................YTUTTTNNNLGGGGGGGGMGGGMMNNNVVYccd
.........................VcdTUTTTTNNNNNNNMNNNNNNNVUVVYYdd
.........................VQQcdTTUTTTTTTTTNTTTUUUUUVYYddUd
.........................VQQVQcddTUTUUUUUTUUUUUUVVddddUVd
.........................VQQVQQQQcdddddddUddddddddTTVdUVd
.........................VQQYQQQQRSSSRRRQdQQTUVVVVTUVdUVd
.........................VQQVQQQQRSSSRRRRQQQTUVVVVTUVdUVd
.........................VQQVQTQQSSSSSRRQRQQTUVVVVTUVdUVd
.........................YQQVQTQQSSSSRRRRRQTUVVVVVTUVdUVd
.........................VQTYQTQQSSSSRRQQRQTUUVVVVUUVdUVd
.........................VQTVQQQQSSSSRRRQQTTUUVVVVTUVdUVd
.........................VQQYQQQQSRSSRRQQQTTUVVVVVTUVdUVd
.........................YQQYQQQQSRSSRRQQQTTUUVVVVTUVdUVd
.........................VQTYQTQQSSSSRRRQQTTUVVVVVUUVdUVd
.........................YQTYQTQQSSSSRQQQQTTUVVVVVTUVdUVd
.........................VQTVQTQQSSSSRQRQQTTUVVVVVUUVdUVd
.........................VQTYQQQQSSSSRQQQQTUUVVVVVUUVdUVd
.........................YQTVQQQQSSSSRQQQTTTUVVVVVTUVdUVd
.........................YQQYQTQQSSSSRRQQTTTUVVVVVTUVdUVd
.........................YQTYQQTQSRSSRQQQQTTUVVVVVUUVdUVd
.........................YQTVQTTQSRSSRQQQTTTUVVVVVTUVdUVd
.........................VQQVQTQQSRSSRQQQTTTUVVVVVUUVdUVd
.........................YQTYQTQQSRSSRQQQTTTUVVYVVUUVdUVd
.........................YQTVQTQQSRSSRQQZKTUUVVVVVUUVdUVd
.........................YQTVQTQQSRSSRZZbIKKUVVYVVUUVdUVd
.........................VTTYQTQQSRSSfbbbIIZOVVVVVUUVdUVd
.........................YQTYTTTQSRSSfbIbIJZOVVVVVUUVdUVd
.........................YQTYQTQQSRSZIIIIIJZfOYYVVUUVdUVd
.........................VQTYTTTQSRSfIIIIIJZKOVYYVUUVdUVd
.........................VQTVQTTQSRSfIIIIJZZKOVVVVUUVdUVd
.........................YTTYQTTQSRSfIIIIJZfKOYVYYUUVdUVd
.........................YQTYTTQQSRSfIIIIJZfKOVYYYUUVdUVd
.........................VQTYTTTTSRSfIIIIJZfKOVYYYUUVdUVd
.........................YTTVQTTTSRSKIIIIJZZKOVYVYUUVdVVd
.........................VQTVTTTQSRSfIIIJJZfKOYYVYUVVdUVd
.........................YQTYTTTQSRSfJJJJJZfOOYYYYUUVdUVd
.........................VTTYTTTQSRSKJJIJZZfKOYYYYUUVdUVd
.........................YTTYTTTTSRSRfJJJJZKOVYYVYUVVdUVd
.........................YTTYTTTTSRRROJJJJfKOVYYYYUVYdUVd
.........................YVVVVVVVVVVVVVVVVVYVYVYYVYVYYYYd
.........................VRRRRRRRRRRRQRRQRQQQQQQQQQQQQQTc
.........................YSSSSSSSSSSSSSSSSSSSSSRSSRRRRRQd........0122201233230122201222233322224
.........................YRQQQQQQQQQQQQQQQQQQQQTQTTTTTT0000000000567005671110567805678888888889A24
.........................YTUVVVVVVVVVVYVVYYVYVVYYYVYY10FBFBBBBBB15CDB05CDB6B15CD115CD99999999999AA4
.........................cVVRRRRSSSSSRSRRRRQQQTTTTTTQ0FFFBBBBBBB05CDB05CDBB605CD605CDEEEEEEEE999AAA24
.....................TTTTVVQQQRRRSSSSRRRRRQQTTUUUUUU055555F55F5F15CDF15CDFFF05CDB05CDEEEEEEEEEEE9A9AA4
.................TTTTTTTTVQQQQQRSSSSRRRRRRQQQTUUUUUU05555555555505CD505CD55515CD515CD999999999EEE9A9AA4
.............TTTTTTThhWWWVQQQQQRRSSSRRRQQQQQTTUUUUUU05FFFFFFFFFF15CDF15CDBBB05CD605CD99999999999EE99AAA4
...........TTTTTWWXXWWWWWVQQQQQQRSSSRRRRRQQQTTUUVUUV1FFBFFBBBBBB15CDB15CDBB60F0D6150D999999999999EEE9AAA24
.........TTTTWXXXWWWWWWWXYQTQQQRRSSSRRRQRQQQTTUUUVVV0FBBBBBBB6661FCD6150D6661FCD6150D9999999999999EEE9A9AA4
.......TTTTXeXXXXWWWWWWWXVQQTQQQRSSSRQRQQQQQTTUUUVVV1B66666C666C150DC050DCCC1F0DC15CD99999999999999EEE99AAA4
.....TTTTXeXXXXWWWWWWWWZZVQTTQQQRSSSRQQQQQTTUUVVVVVV0CCCC0000000050D0150D0011F0D11F0D9999999999999999EEE9AAA4
....TTTXeeXXXXWWWWWWZZZaaYQTTQQQRRSRQQTTTTTTUUVVVYVY7CCC000000001F0D01F0D1111FCD11F0D22333339999999999EEE9AAA24
...TTTeeeXXXWWWWWZZZaaaaaVTTTTTQQRSRQTTTTTTTUVVYVVVYU1C0000000001F0D01F0D0111F0D71F0D222333339999999999EEE9999A4
..TTTeeXXXWWWWWWZbbabbbaaYTTTTTTQRSRQQTTTTTUUVVVYVYVU7DCCCC0C00C0F0D01F0D0001F0DD1F0D2222233339999999999EEE99AAA4
.GTTeeXXXWWWWWZZbbbbbbbbaYUTTTTTQRSRQTTTTTTUUVVVYYVYUUVDDDDDDDDD7F0DD7F0DDDD7F0DG7F0D4222233333A9999999999EEE9AAAH
.GTTeXXWWWWWWZbbbbbbbbbbacUTTUTTQRRRQTTTTTTUUVVVYYVYUVVYdJJJJJIII7DJJK7DLLGGG7DMMN7D44444222233339999999999EEE99AA24
.GTeXXXWWWWWWZbbIbbbbbbbaaYUUUTTQRSRQTTTTTUUUVVYYYYYUVVdJZJZZJIIIIJJJOPLLGGGGGMMMNHHHHHHH2223333339999999999EEE9999AH
MeTTXXXXXXXefIIIIIIIbIbbbacdUUUUTQRQTTUUUUUVVVYYcYYYVVddZZZZZZIJJJJZJZOMMMMMMMMMGGN......HH333333233999999999EEE99AAA4
.MTTeeeePPLLLfIIIIIIIIIIIbaccddddddddddddddddddddddddddffZZZZZJJJJJJZONNNNNNNNMMMN.........43222233339999999999EEE99AA44
.GTTeePPPLLLLfIJJIIIIIIIbbbagcdddddddddddddddddddddddZfZZZffZZJJJJZZfONNNNNNNMMGMN..........H2423333339999999999EEE999AA4244224422444
.MePPPPPLLLLLLKOIIIIIIIIbbbaggaaabbbIIIIIIIIIJJJJJZZZZffffZfffJJJJZOONNNNNNMMMMMGN...........HH333333322999999999EEE99A9888888888999A4H
.ZMPPPPLLLLLGGGGKIJJIIIIIbbaaggabbbbIIIIIIIIIJJJJZZZZffffffffZJZZZONNNNNNNNMMGGMNO.............H2222222339999999999EE999999999999999AA3H
fIIMPPLLLLLGGGGGGKOOIJJIbbbaggaabbIIIIIIIIIIIJJJJJZZffffffffffZOOONNNNNNNMMMGGMNfKO.............H3222223339999999999EEE99999999999999933H
.fIIMLGLLLGLLGGGGGGGKOOIIIbbggaabbbIIIIIIIIIIJJJJZZZfZffffffOOONNNNNNNNMMMMGMGNfKO...............H2422322332999999999EEEEEEEEEEEEEE99933H
.fIIINNLGGLLGGGGGGGMMMMKOOOOgaabbIIJJIJJIIJJJJJZZZZfffKOOOOONNNNNNNNNMMMMMMMNNffKO................HH2222232229999999999999999999999999933H
.KJIIIINNLGGGGGGGGMMMMMNNNMMOOOOOOOOOOOOOIOOOOOOOOOOOOONNNNNNNNNNNNNNMMMMMNNfffKKO..................H222222233999999999999999999999999932H
..KIIIIIINNLGMGGMMMNNMMNNMMGGGGGGLGLGGGGGOMMMMMMMMMMMMNNNNNNNNNNNNNMMMMMNNfffKKKO....................H22224222329999999999999999999999922H
...fIIIIIIINNNGMNMMNNMMNNMGGGGGGLLLGGGGMGMMMMMMMMMMMMNNNNNNNNNNNNNNMMNNNffffffKO......................42442222222999999999999999999999224H
...KKIJIJIIIIINNNMNNNMMMMMGGLLLLGGGGGGMMMMMMMMMMMMMMNNNNNNNNNNNNNMNNNZfffffffKOO.......................HH22222222299999999999999999999222H
.....KIJIIIIIIIIINNNNGMMMMGLLLLLGGGGMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNZZZfZffffKKO...........................H2222224224999999999999999922224H
......KOIIIIIIIIIIIIINNNNNNPGGGGMMMMMNNNNMNNNNNNNNNNNNNNNNNNNNZZZZZZZfffffKOO.............................H224242224444444444222222242444H
........KJJJIIIIIIIIIIIIIIINNNNNNNNNNNNNNMNNNNNNNNNNNNNNJJJZZJZZZZZZZZffffO................................H2442222444444444444244224444H
.........KOOIJIIIIIIIIIIIIIIIIIIIIIIIIIIINIIIIIIIJJIJJJJJJJJZJZZZZZZfffOOO..................................HH22224444444444444444444444H
............KOIIJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJJJJJJJZZZZZZZffOO.......................................H244444H444H44444444444HHH
..............KOOOIIJJIIIIIIIIIIIIIIIIIIIIIIIJIJIJIJJJJJJJJJZZZZZOOOO..........................................HH24HHHHHHHHHHHHHHHHHHHH
..................KOOOIIIJJIIIIIIIIIIIIIIIIJJIIJJJJJJJJJZZZZZOOOO................................................HHHHHHHHHHHHHHHHHHHH
......................OOOOOIIIIJJJJJJJJJJIJJJJJJJJJJJJJZOOOOO
...........................OOOOOOOOOOOOOOJOOOOOOOOOOOOOO
.........................................O
`);

  const valve = layer(56, 106, 25, `
............1
........0100F1011
......005555255BC11
.....055333382334FB7
....05iiEE88888892467
...0F3iiEE88889999A2C7
..0B38iiiEE888999AAA4C7
..05388iiEEE888999AA40D
.0F388EiiiEE8899999A3407
.153888EiiiE188999AA3H1D
.0528888Ei00F179999A3H7D
.05388888i05B6D999AA3H7D
1F29998881BB660D9AAA32H1D
.152898998166CDE99AA3H7D
.1528999887DCDDEEAA33H7D
.1F299999999DiiEEAA32H1D
.764A99999999iiiEE332H1D
..162AA99A9A9iiiEE32H7D
..764AAAAAAAAAiiii23H1D
...7C4A3AAAAAA3iii3H7D
....704H333333223HH7D
.....700HHHH2HHHHD7D
......7D6011H77DDDD
........DDDD1DDDD
............D
`);

  const orange = layer(41, 32, 26, `
..........2
.
...........2
...........22
...........2j2
...........2884
...........28j82
...........28jk84
...........28jk9H
...........28jlk82
...........2mnno894
...........2jnlnk9H
...........2jnnnlk94
...........3jnnllo994
..........38jnnnllk9H
..........28jn1lllk9A4
..........3mpn1nllqkAH
2........38jpn11llloAA4
22.......28jnn17llqqkAH
2922.....3jnln0B7lqqoAA4
398822..28jnn0FB7lqqqk3H
2999992388jnn0FBB1qqmo3H
399j98888jnll1FBB7qqmo334
299jmj999mnll0FBB67qmo32H
299jlljjmnlll0FBB67qmmk2H
3AAjllnlllll0FBBB667mjo2H
2AAjqqllllll1rBB66C7mmo22H
.2Akq1qllllrrrrr66C0Dmo24H
.4AAjq101qrrrrrrrC0Dqjo2HH
..2Akqq160rrrrrrrC0Dmo24HH
..43Ajm16rrrrrrrrrDmo22HH
...43koq16rrrrrrr0Do224HH
....433k1CrrrrrrrDjo24HH
.....4H3o7DrrrrrDDo4HHH
.......4H3oooroooo4HHH
.........HHHHHHHHHH
`);

  const blue = layer(37, 10, 32, `
.................s
.................t
.................s
.................t
.................t
................ut
................sv
................svt
................svw
................uxt
...............syxzt
...............syxzw
...............syxzzt
...............uyv+-t
...............syv+--t
..............uyzvx+-t
..............syzvx+--t
..............sy*/:+--w
..............sy*//;+--t
..............syv//;+--t
.............syzv///+--(t
.............syz)///x+-(w
.......s.....syz[/:::+-((t
.......t.....syz[//::+-((w
......uzt....syz[//:::+-((t
......szt...uyz][/::::+(((w
.....uyzzt..syz)![::::+x(((t
....uyzzzt..syz)!%:::::+(((w
....uyzzzzs.syz]![:::::+x(uut
...uyzzzzzzuyy)@!_[::::++x(uw
...uyzzzzzzyyz)@!&%::::?+*xuut
..szzzzzzzzzyv)@!&=[::???+*xsw
..szzvzzzzzzz*)@_&=%:::??+*v;w
..uzzxzzzzzz*]@@&&==[????*+;uuw
.uzzzvvzzzz*/)@!_,&#%????*++usw
.uz-zv:vzzz*/)@_S,~#%????*v+usw
.uzz-v::xz*/:)@_S,~=#[??**v;usw
.sz-v::::v/:)@_SS,~##%??**v;usst
sz-z*::::/::)@_SS,,&##%?**v;ussw
sz-zv::+::::)@_SS,^~#]%?**v;ustw
s---v::+::::]_SSSS^~#]][***;sstw
sz-zv:+::::]@_SS,,,^~]])%**;sstw
s---v?+:?:]@_SS,S,,^~]])%v*;ustw
sz--v++?:]@!_SSSS,,^<])[%?v;sstw
s---*+??]@!!_S,,,,,^~]][%?v;sstw
t---v*?]!!!_S,,,,,^^^~)[%*x;sstw
.sz-x*)===!_S,,,,,^^^~][%*v;sstw
.sz-zv?)!!_^,,,,,^^^>&~[%*v;sstw
.s---v*)!==_,,,,,^^^_<)[%x;ustw
.t---xv)===_,^,,^^^>_<)[%v;sstw
..s---v[==!_^^^^^^>_<])[%;ustw
..s---x*)!!&^^^^^^>_<][%%uusw
...t---x)!=_>^^^>>>_<)%v;uusw
....t---)=#____>>__<]%;;ussw
.....t-([%%~<<<~<<<<%;((uww
......tw----;%%%%%%%;uuuw
........ww--(-((((((uwww
..........wwwwwwwwwww
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function bend(p,move){
   for(let j=0;j<p.h;j++){
    const [x,y]=move(p.y+j,j/(p.h-1));
    const v=Math.round(p.y+j+y);
    if(v<0||v>=size)continue;
    for(let i=0;i<p.w;i++){
     const color=p.pixels[j*p.w+i],u=p.x+i+Math.round(x);
     if(color&&u>=0&&u<size)data[v*size+u]=color;
    }
   }
  }

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const flow=pulse(t,10,21,46,56),drift=sin(t*pi/4);
    place(base);
    place(valve,0,0,flow*pi*.8,68,118);
    if(flow<.43)bend(orange,y=>[(66-y)*.12*drift,0]);
    else{
     const h=round((1-flow)*27);
     bend(blue,(y,f)=>[(66-y)*.06*sin(f*7+t*pi/4),round((1-f)*h)]);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bunsen_hi;
},
function(){
const cursebreak_hi = (() => {
  // 呪いを解く　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "5e2c94 422162 ce9bff eac9ff 7c3ec0 fdf8ff b479f7 9458e5 25163f 292136 393047 807e93 625e72 a8aac0 48445a 1c1729 202c4b 171c37 e8f1ff 777d9e 394f75 526b90 2b3b60 101124 100e1c".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNO";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const vortex = layer(13, 13, 135, `
.................................................................00001
...............................................................0035324001
..............................................................03532676264001
.............................................................435322677747227001
.............................................................05332267777777633601
............................................................03532226774400166233601
............................................................0522226670223260402233601
............................................................052266740432266226006623701
............................................................0266774142666662626601662271
............................................................166774011677777666666601677701
.............................................................067400111777477722266660072271
.............................................................1740011811740477722226666166771
..............................................................14001181118887447722226770077401
...............................................................88018881000418874772222667176641
.................................................................1888801104444187477222677014401
......................................................................888874044418747722276710001
..........................................................................188744401874772277710001
.............................................................................8870004187772277710041
...............................................................................888400417442227710441
..................................................................................1844418777227714471
....................................................................................140041774227717771
..............................................000000000000001........................884401704224717778
..........................................00002333333333222641001......................1011887722771778
......................................0000233540040000000000001601001...................8800087722471761
...................................000333300002267777744774477700012701...................800084722771778
.................................0035530042266640000008888884444740101711..................80001442274148
...............................00353440322670400888888888888888888877410011.................80001442448478
.............................003534032267400888811888888888888888018887741111................80041472471748
...........................0035304332740088811188888.............8888488877161................8444072244848
..........................035300332770088111888......................88878871101...............8471442248048
........................00530032224008811188............................884817171...............877144244108
.......................0353422622408811188................................88417118...............877844248008
.....................0055442222400811188....................................8818711...............87617224808
....................035502262200881188........................................888418...............17144248008
...................05530267220081818............................................81418..............17414444108
..................05534262201181188..............................................81411..............84717448008
.................0533426220188118.................................................88411..............1714444818
................0553466221181118...................................................81418.............8440440818
...............0553426220181118.....................................................8888..............1414408008
..............0553026221181118.......................................................8818.............8441444118
.............0353426220181118.........................................................888..............141444888
............0353026220181118...........................................................118.............844144818
............053400220181118.....................1......................................881..............140744808
...........053020020008118...................00188......................................818.............841444818
..........053300022018118..................00188.........................................81..............16040888
.........033303002418118.................00188...........................................818.............17074888
.........053426004081118...............00188..............................................81.............841744818
........033202000008118..............000188...............................................81..............18444888
.......033203600008118..............04088..................................................88.............12140888
.......052026200081118.............00688...................................................8..............16070888
......033202600008188.............04688...................................................................17170888
......05202620008118.............00788....................................................................10070888
.....033206620018118............04688......................................................................1040888
.....05206720018118............00788.......................................................................1144888
....033206720018018...........04788........................................................................1614888
....052067220081118..........03018.........................................................................1604888
...033206722008118...........04788.........................................................................1614888
...052067720081118..........04788..........................................................................1614888
...03206740008118..........030108..........................................................................1614888
..023207440008118..........00788...........................................................................1604888
..036067400001118.........047808...........................................................................1164888...........00001
..03606740000118..........00488............................................................................106088..........002332411
.022207400000018.........007808............................................................................117088.........02526676641
.036614401100118.........00488.............................................................................104888........0232666777408
.036614001800188........030088.............................................................................014888........0322667774008
022666181180118.........007808............................................................................070488........022666667400001
136666678800018........020488.............................................................................161088........036666674000018
036667600100118........030088.............................................................................107888........026777741111118
167777411110188........007808.............................................................................017888........027770101111188
147774011110888........007808............................................................................171088.........027742611188888
.1774001188088........020488.............................................................................106888........022603266711188
.1440001188008........034788.............................................................................10788.........126032267481188
..84000118800.........002488............................................................................171488.........127022667488888
...8841188800.........006088............................................................................10788..........02702667408188
.....88888.00........0307088...........................................................................071488.........066602667408188
...........00........0307808...........................................................................10488..........127032674088888
...........00........0304808..........................................................................171888..........02602267708888
...........00........0307808..........................................................................00488..........066602624408888
............00.......0307808.........................................................................10488...........036026224088888
............00.......0307808.........................................................................11888..........062602622408888
............00.......0507808........................................................................00488...........127026220088888
............00.......0507718.......................................................................00088............12602622408888
.............00......0507788......................................................................00488............162026220188888
.............00......05074871....................................................................00088.............03606622018888
.............00......05064808...................................................................00488.............022066220188888
..............0......05064808..............1...................................................00488.............062606722018888
..............00.....05077808.............10..................................................01888..............036027220188888
..............00.....02077718..............11...............................................111888..............022066620188888
...............00....161777848.............11..............................................01888...............162606622018888
...............00.....13074808.............111...........................................01888.................136026220188888
...............00.....13067108..............11.........................................10888..................022026220188888
................00....020777141.............111......................................11188...................022026620018888
................00....171777848..............111......................................8.....................022602622018888
.................00....020778441.............188...........................................................0626026220188888
.................00....030777148..............111.........................................................0266036220188888
..................00...0617778441.............1111.......................................................0666026220188888
...................00..1771777148..............0111.....................................................0626026220188888
...................00...1207748041.............11711...................................................0626026220188888
....................00..0617777108..............88711.................................................0220026220188888
....................000.14707748041..............81711..............................................10620226220188888
.....................00..17177771008..............88711............................................06320262200188888
......................00.14707274118...............814111........................................006600662201188888
.......................00.17172248101...............1141101....................................0063206672201888888
.......................000147172771001...............88141411................................0062200672208188888
........................000171772771001...............801411011............................01632006672288888888
.........................000470722771001...............88884110101......................000636106674018888888
..........................000417422480448................8117410101001.............1010062210066440888888888
...........................000017724714478................888874010127100111011111023220110667401888888888
............................000417727717771.................88188740100010155533300001026777011888888888
.............................000877227717771..................8808887744777000110667776740011888888888
..............................000144227417778...................880188884447474444000001188888888888
...............................0008442274177711...................8888408888888888888888888888888
................................1000442247116278......................88884011118888888888888
................................100007422774174411........................888888888888888
.................................800000422744147641
..................................8040004227441140411
...................................844400022277484764101
....................................8477000022444114726011
.....................................877780000044441174770111
......................................877784000004744014446701111
.......................................8744884400000044014447622711118
........................................84000840020000000101477763333718
.........................................8840088440220000000000066666600000000
...........................................8001180000222200000000000000000000
............................................801108801002220447444866774018
.............................................880011880110000440440867401118
...............................................8011118801000000001864011188
................................................880111188011000188741188888
..................................................8818888888011818011888888
....................................................88188811888880018888888
......................................................88188100000001888888
........................................................888011000001888888
...........................................................88840000188888
..............................................................8884188888
.................................................................88888
`);

  const skull = layer(40, 27, 81, `
........................................9
.................................99A9AA9B9A99AAAA999
.............................AAAABBBCBDDDDBCCBBDBDBE9AAAF
.........................A9AEDBBBCCBBBBBBBCCBBBCBCECDBBBEAAF
......................999DDBDCCCCBDBBBBBCBBBCCBCBCBBCCCECCBCAF
....................9ABDDBBBCCBBBBBBCBBGGGGHBCCBCCBCEECBBBCCEE99
..................AABIDBBBBBBDGJJJJJJJGKKKKKGGHGGGGGHCBBBCEECBCC99
................AABDDCCCBBGJJJJKKKLKLKLKKKKKKKKKKKKKMHHGHECECCCCCA9
..............AABDDCCCBGJJJKLLKKKKKKKKKKKKKKKKKMMKKMMKKMMHGHCCCEEEC9F
.............EDBBCBBDGJJJLKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMKMMHHEBCCECEF
............ADBBBBBGJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMMHHEEEEEC9
...........ABCBBDDGJJKKKKKKKKKKKKJJKKKKKKKKKKKKKKKKKKKKMMMMMMGGGNCCCCEE9
.........AEBBDDBGJJKKKKKKKKKKKJJJKKLKKKKKKKKKKKKKKKKKKKMMMMMMMMMGHHEAEECO
.........ABBDDBGJJKKKKKKKLKJJJKKKKLLKKKKKKKKKKKKKKKKKKKMMMMMMMMMMGGNECEEO
........EIBCBBGJJKKKKKKKJJJKLKKLKLKLLLLKKKKKKKKKKKKKKMMMMMMMMMMMMMGGHEAEEF
.......EDBBCCMJJKKKKKKJJKKKLKLKLLLKKLKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMGGNAEECF
......EBBCBDGJJKKKKKKKKLLKLKLLKKLLLKKKLKKKKKKKKKKKKKKKKKKMMMMMMMMMGGGGHCCEO
.....ADBDDDGLJKKKKKLKKKLLLLKLKLLKKKKKKKKLKKKKKKKKKKKKKKKKKMMMMMMMMMMGGGNAAEF
.....ABBDBBGJJKKKKKKLLLKLKKLLLLKKLKKLKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMGGGGNAAEO
....ADDBCCGJJKKKKKKKKKKLLLKLKLLKLLKKLKKKKKKKKKKKKKKKKKMKMMMMMMMMMMGGGGGGNEEAF
....ADCCBGKJKKKKKKKLKKKLKLLLLLKLKLLLKKLKLLKKKKKKKKKKKKKMKMMMMMMMMMMMGGGGGNEEF
...EBBBDBGJJKKKKJKLKLKLKLLLLKLKKKKKLLLKKKKKKKKKKKKKKKKKKMKKMMMMMMMMMGGGGGNEAAF
...9DDBBGKJKKKKJJKKKKKKKKLKKLKKKKKKLLLKKLKKKKKKKKKKKKKKKMMMKMMMMMMMMGGGGGHNAAO
...ADBBBGJJKKKJJKLKKKKKKKLKLKKKKKLKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMGMGGGGGGNE9F
..ABCBCBGJKKKJJKKKKKKKLKKKKKKLLKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMMMGGGGGGGHNEEF
..9BBCDGJJKKJJKKKKKKKKKKLLKKLKKLKKKLLKKKKKKKKKKKKKKKKKKMMKMMMMMMMMMMMGGGGGHNA9O
..ABBBCGJKKJJKKKKKKKKKKKKKKKKLKKKKLKKKKKKKKKKKKKKKKKKMMKMMMMMMMMMMGGGGGGHHHNA9O
.EDBBBBGKKJJKKKKAA9KKKLKLKKLKKLKKKKKKKKKKKKKKKKKKKKKKMKMMMMMMMAA9GGGGGGGGGHHN9O
.9BCBBGKMKJKKKAAIIC99KKKKKKKKLKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMAABDE99GGGGGGHHHNAA9
.9DBBCHKMMKKAAIIDCBDCFKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMADIBEEBB49GGGGHHNNAAO
.ABBCCGKMMAAIIBEAECCEE99KKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMAADBEA9ACBB49FGGHHNNN9O
.ABCEBGMAAIICAA9OCEEAEBE99KKKKKKKKKKKKKKKKKKKKKKMMMMMMM9ADIBA9FFOCEEC4E9FHHNA99O
.9CCCHAAIBCA9OOOKFA99EEBIB99KKKKKKKKKKKKKKKKKKKKKKMMMAAIIDCAFF9OGFOOEE4AE9FAA99O
.9BBBB9BEOOOOOOOOOFOAAECBIIBFKKKKKKKKKKKKKKKKKMMKMKMAIIIBE9FFOOOOOOOFOO4EAOAAE9O
.EBCBCFOOMMMOOOOOOOOFEECBBBCE9FKKKKKKKKKKMKKKMMMMMAAIIDBAFFOOOOOOOOOOHNNOOOAEAFF
ACBCBBBNMMMMOOOOOOOOOFCCCCCEBDE9FKKMMKKKMKMKMMMMAADIIDB9FFOOOOOOOOOOONAEAAAEA99O
ACBBBBCCHMMOOOOOOOOOOOFCCEEEECBBE9FKKKMMKMMMMMAADIIDBC9FFOOOOOOOOOOOOOEAAA9AAAAO
ABBBCCCECHOOO0OOOOOOOOOFEEAAAEEECCAFKKMMKMMMMAIIIDDBAFFFOOOOOOOOOOO1OOOAA9AAAA9AO
9ECCCCBBCNOOOO00OOOOOOOOFA9AAEEEEEAE9FMMMMM9AIIDDDC9FFOFOOOOOOOOO41OOOOA9EAAAAFO
.ABCCCCCCOOOOOO0440OOOOOOFOAAAAAAAEBCOMMMMMAIIDDBE9FFOOOOOOOOO4401OOOOOOAAA9999O
.ABCBCCEOOOOOOO0233440OOOOOFAA99AECCECFMMM9DIDDCE9FFOOOOOOO4443378OOOOOOO999AAAO
.9CEEBCBBOOOOOOO42333340OOOOFA9AAEEEEAOMMM9IBBCA9FFOOOOOO44333368OOOOOOOAAAA99FO
.ACBBBBCCOOOOOOO03322332000OOO9AAEAA9FOMMM9CCEA9FFOOOO44433322668OOOOOOOAA999AFO
.9DCBBCECBOOOOOOO1232223336040FAAEA9FOMMMMM9EA9FOOO4443333322678OOOOOOOAA9FAAA9O
.9BCECEBCBOOOOOOOO0222226333670OOE9FOOGMMGGFOEFFOO4323332222668OOOOOOOO99AA999O
.9CCCCCBEEEOOOOOOO02262266333748OOOOGMGGGGMGGFOOO06233322626678OOOOOOOA9AAA999O
.9E9CCECECCOOOOOOOO066766677448OOOGGGGGGGGGGGGGOOO466666667778OOOOOOOOEEAA99AFO
..FC9CECCCCOOOOOOOO188887444008OOONGGGGGGGGGGGHOOO077777788888OOOOOOOOAA999AF9O
..AC49BCBCCCOOOOOOOOOOOO188888OOOOCNGHGGGGGHGHNOOOO188888OOOOOOOOOOOO99944AAOFO
..9B4B99ECCBOOOOOOOOOOOOOOOOOOOOOOEENNGOHGGGHNEOOOOOOOOOOOOOOOOOOOOOO9A449AEO9O
..9CA4DB9CCBCOOOOOOOOOOOOOOOOOOOECCBBCNOGHHNNEEAEOOOOOOOOOOOOOOOOOOOE449ABCAOO
..9CA4BBB9EEEOOOOOOOOOOOOOOOOOOECCBCCEEOOHNNAEAECEOOOOOOOOOOOOOOOOOO4499BCEAOF
..9BA4BBBB99EOOOOOOOOOOOOOOOOCCECCECECOOONNEEEEEAEAAOOOOOOOOOOOOOO44A9ABBCE9OO
..AB9D4BBDBBFCEEEECCCCEEEECCBECEEECCCEOOOOECECEEAAAEAAEA9AAAEAAA9449ADDBCCE9OO
..AAAB4BBBBBBFAEECCEAEEECEECEEECCCCCCEOOOOCEEEAEAAEAAAAA9EAA99A9AAAADDBBCCA9OO
..FO9B4BBBBBCC9FEEEECCEECEEEECCCECEEEOOOOOOEAAACEEAAAAEAEAA99A9AAA9DBBBBCEA9OO
....9BB4BBBBBCCEFAEECCCEEEEEBCCEEAEECOOOOOOOEECEAAAAAAAAA99AAAA9ADDDBBBCEEA9OO
....9CC44BCBBCCEEFCEEAACECCCEEEEECCEOOOOOOOOEEAAAEEEEE999AAA9AAADBBDBBCCEEA9O
....9OCB44CBBCCEEAFOAEECCECEEEECCEAEOOOOOOOOOAAECAEEA9AEEEAAA99BBBBBBCCCEEAOO
......FBC44CCCCEA9OECECEEEECECCECEEEOOOOOOOOOEEEEAAAAAAAAAF9A99BBBBBCCCEAAO
.......FOBB44CEAA9OEEEEEEECCEECEEEEOOOOOOOOOOOAEAEEAAAA999A99AFCBCBCCCCEOO
.........FBCC44A9OEEEEEECCEEEEEECEEOOAEOOOOOOOOEEEAAA99A9AAA9FF9CCCCCCEO
..........FCEE44AOEACCCCEEACCCCEEAEAEEEAOOOOAEEEAAAAAAAEEA99999FCCCCEEO
...........OOEE44EACECAEAACCECEEAAAEEEA9EEAAAEEE9AAEAAAA99AAAA999CCEOO
............FFEAOEEAEEEECCCCEAEAACEEAAAAACAAAA9AAEEE9A99AAA9999F9CCO
.............9FOAEAACCCEEEAEECCEEAEAAAEEAE9AEEAEEAAA99A9A999FF9FOOO
..............OA9EEECEEA9EEECEAA9AAAAEEA9AAAEEEA99A9EAEA99F9A9AO
...............OECEEEAADB9FEEAADBA9AEAADB9FAAAADB9FEAAADB99A99FO
................9CEAEADDBCOAAADDBCO9AADDBCOAAAIDBCFAAADDBCFA9FFO
................AEAEADBBBCAFADDDBCAFADDDBCEFADDDBCAFADDDBCAFF9FO
................9EEE9DDDBCAO9DDBBEAO9DDBBCAOADDBBEAO9BDBBCAO99FO
.................FCEADBBBC9OABBBCCAOABDBBC9OADBBBE9OABBBBE9OFFO
.................9EE9BBBCE9O9BBBCE9OABBBCCAOABBBCE9OABBBCE9OFFO
.................9EE9BBBCE9OABBBCEAO9BBBCE9OABBBCEAO9BBBCEAOA9O
.................OEA9BBBCE9O9BBBCEAO9BBBCEAOABBBCE9OABBBCE9OFOO
..................9EABBBCE9O9BBBCE9O9BBBCE9O9BBBCE9OABBBCE9OFFO
..................9CACBCCE9O9CBBCE9O9CBBCE9OACBCCE9O9CBBCE9O9O
..................OAFCCBCE9OFCBCCE9OFCBCEA9OFCBCCE9O9CBCEE9O9O
...................9E9CCCAO9A9CCCAOFF9CCCAOFF9CCEAOF99CCCAOFFO
...................FEFOEEOO9FFOCEOOF9FOEEOOFFFOEEOOOFFOCEOOFFO
...................OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOFOOOOOO
`);

  const west = layer(55, 87, 31, `
.......................0
......................01
....................04221
...................425268
.................042226621
................4353226668
..............4453222266661
............445552255266668
...........45552225522666771
.........4455322255226666778
........455522255222266667471
......44555222552222266677748
.....4555222552222226766777471
...445552225522222264777444471
.442552225522222227444440004008
.43232225522222222104444010018
.0322255222222222204444000018
.036255222222222210444400018
.43255222222222220044400018
.03222222222222220444400018
.4322222222222211044440018
.432222222222211104440018
.03332222222411100444018
.0533222222640100477408
.4533222222640004777408
.0533222222640044444408
.45332222226444444444471
.053332244444444444447771
.4534444444444444444477771
.05332444444444444444477741
.053322444444444444444777441
.0532222444444444444447774441
.05326667444444444444477440408
.0326677774444444444447401018
01266777740444444444444011108
..167777740044444444444011108
...17777400444444444444111108
....1774404476444444444111108
.....17404447664444444411118
......1844447666444444441008
........14477667444444441008
.........1476677444444441008
..........176674747444441008
...........16777744444441008
............886744740444408
..............1744444044448
...............144440014448
................14400100448
.................1400000048
..................180044008
....................144448
.....................14748
......................1778
.......................178
........................88
`);

  const east = layer(77, 87, 29, `
.1
..0
..100
...4240
...022340
....0225500
....023255300
.....0352253200
.....135222233240
......0552552232240
......055525522226600
.......0552225522267700
.......055322255522277701
........0532222255522277701
........453222222255222276601
........452222222222552222678
.......4552222222222255276748
......45522222222222222746748
.....435222222222222274447748
....4335222222222222444447748
....4332222222222224444446748
...43232222222222674444477748
..422222222222222674447776748
.4222222222222222674777776748
06662235222222222777777777748
.1666623553222227777777777748
..162223553222777777777777748
...16235553277777777777777748
....0225557777777777777777748
....1223557777777777777777748
.....123557777777777777777748
......13557777777777777777748
.......0557777777777777777408
.......0557777777777777777488
.......05577777777777774048
.......0577777777777770008
.......057777777777770008
.......05777777777770008
.......0577777777774008
.......057777777774408
.......05777777777708
......45577777777748
......0577777776778
......057777776678
......05777776678
......0577776678
......057776678
......05772668
......0573278
.....4335368
.....033328
.....02338
.....0228
.....068
.....08
.....1
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function line(x,y,u,v,w,color){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
   const r=(w-1)/2;
   for(let j=0;j<=n;j++)oval(x+(u-x)*j/n,y+(v-y)*j/n,r,r,color);
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {sin, cos, round, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const apart=pulse(t,8,23,53,69),fade=pulse(t,29,40,53,64),y=round(14*apart);
    place(vortex,0,0,t*pi/36,80,80);
    place(skull,0,0,0,80,68,1-fade);
    place(west,-2*y,-y,-.65*apart,71,114);
    place(east,2*y,-y,.65*apart,89,114);
    if(t>=15&&t<44)for(let i=0;i<=min(75,(t-15)*3);i++){
     const a=i*pi/37.5,x=80+round(50*sin(a)),v=77-round(50*cos(a));
     if(i>0)line(80+round(50*sin(a-pi/37.5)),77-round(50*cos(a-pi/37.5)),x,v,5,0xffffffff);
     oval(x,v,2,2,0xffffffff);
     if(i===(t-15)*3)glint(x,v,9);
    }
    if(fade)for(let i=0;i<10;i++){
     const a=i*pi/5+.063*t,r=(24+20*(i%2))*fade,x=80+round(cos(a)*r),v=77+round(sin(a)*r);
     oval(x,v,i%2*2+3,i%2*2+3,0xff2ba0ec);glint(x,v,i%2?6:3);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cursebreak_hi;
},
function(){
const offlineread_hi = (() => {
  // オフラインで読む　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "863e29 d48e55 fffff4 fff5d7 2754be 64beff 9fddff e6ffff 429dfb 2876df bbf6ff 161441 b56b46 6c3343 652d2b 451d2b f5bf71 965040 72302b 271226 481929 263a95 ffe8b8 ffd895 ef9b43 202567 efb76d db7a2e be592a 9a4126 c17136 a3502a e2984c fdbd62 ffd98b ffe8ad fff3c3 e8363b ffaa85 6f1232 fc5046 202c4b 2b3b60 171c37 8be4fc 101124 e4faff c52633 9fc3dd 526b90 394f75 9c1831 ff795b 420f2b 145041 1c714d a5efa0 ebffbc 21643b 249459 32883c a6e958 66d888 7bce43 50ae3c d5f97a 3ab570 10363a 124337 0a1b2a ffffff f8fcff 102636 e0ecfc ffffc2 c2d3e9".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_";
  function layer(x, y, w, dots) {
    const rows = dots.trim().split("\n");
    const pixels = new Uint32Array(w * rows.length);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") pixels[j * w + i] = palette[alphabet.indexOf(row[i])];
      }
    });
    return { x, y, w, h: rows.length, pixels };
  }

  const right = layer(75, 40, 60, `
....................................1CCC1C1CP1CCCCCCCCCH
............................1111C4LL44L4L4L4PNNNNQQQQQ1D
......................4444444444466558888558B333333311CD
....................114556677776666588999589B33333331CCD
..............00011123455566777666558999A889B2223333CCCDE0EF
.............0G1132333455A67776666658999A889B3333333CCHDI0EJ
............0112333333455A57776666658999A884B3333333CCHDK0EJ
...........11323333322L55A56776666658894A899B3333333CCHDKEEJ
..........133333322233455A56777666558944A889B3333333CCHDKEEJ
.........1333332223333L55A56777666558944A884B3333333CCHDKEFJ
.......113M33222333333455A56776666589444A884B3333333CCHDKEFJ
......1333332233333333455A56776666589944A884B3333333CCCDKEFJ
.....13M33223333333333455A56776666589944A884B3333333CCHDKEEJ
.....1MM32233333333333L55A56776655589444A894B3333333CCHDKEFJ
....1MM322333333333333455A67776655889944A894B3333333CCHDKEFJ
...1MM3323333333333333L55A56776565589944A884B3333333CCHDKEFJ
..01M33333333333333333455A56776655889444A894B3333333CCHDKEEJ
.01MM33333333333333333455A56776655889944A884B3333333CCHDKEFJ
01MMM33333333333333333L55A56776655589444A894B3333333CCHDKEFJ
01MMM33333333333333333455A56776555589444A894B3333333CCHDKEFJ
0CMMN33333333333333333L55A56776555889444A884B3333333CCHDKEFJ
01MNN33333333333333333L55A56776565889444A894B3333333CCHDKEFJ
ECMNM33333333333333333458A56776655889444A894B3333333CCHDKEFJ
01MNN33333333333333333L55A56776555889444A894B3333333CCHDKEFJ
E1MNN33333333333333333L58A56776555889444A894B3333333CCHDKEFJ
E1MNN33333333333333333458A56776555889444A894B3333333CCHDKEFJ
01MNM33333333333333333458A56776555889444A894B3333333CCHDKEFJ
01MNM3O333333333333333458A56776555889444A994B3333333CCHDKEFJ
ECMNN3O333333333333333L55A56776555889444A994B3333333CCHDKEFJ
0CMNN3O333333333333333L58A56776555889444A994B3333333CCHDKEFJ
0CMNN3O333333333333333L58A56776555889444A894B3333333CCHDKEFJ
E1MNN3O333333333333333L58A56776555889444A994B3333333CCHDKEFJ
ECMNN3O333333333333333L58A567765558894L4A994B3333333CCHDKEFJ
ECNNN3O333333333333333L58A56776558889444A894B3333333CCHDKEFJ
0CMNN3O333333333333333458A56776555889444A994B3333333CCHDKEFJ
01MNN3O333333333333333L55A56776555889444A994B3333333CCHDKEFJ
ECMNN3O333333333333333L58A567765558894L4A994B3333333CCHDKEFJ
01MNN3O333333333333333458A56776555889444A994B3333333CCHDKEFJ
01MNN3O333333333333333L88A56776555889444A994B3333333CCHDKEFJ
0CMNN3O333333333333333488A56776555889444A994B3333333CCHDKEFJ
01NNN3O333333333333333L58A567765588894L4A994B3333333CCHDKEFJ
01MNN3O333333333333333L88A5677655889944LA994B3333333CCHDKEFJ
0CMNN3O333333333333333L58A5677658888944LA994B3333333CCHDKEFJ
E1MNN3O333333333333333L88A56775888899444A994B3333333CCHDKEFJ
E1MNN3O333333333333333L88A567758888894L4A994B3333333CCHDKEFJ
0CNNN3O333333333333333458A567758888894L4A994B3333333CCHDKEFJ
01NNN3O333333333333333488A567758888894LLA994B3333333CCHDKEFJ
0CNNN3O333333333333333L88A5676588888944LA994B3333333CCHDKEFJ
ECNNN3O333333333333333L58A856658888944L4A994B3333333CCHDKEFJ
E1MNN3O333333333333333L88A5566588889944LA994B3333333CHHDKEFJ
E1NNN3O333333333333333L58A5566588988944LA99LB3333333CCHDKEFJ
0CNNN3O333333333333333L88A5566589B8894444944B3333333CCHDKEFJ
01NNN3O333333333333333L88A856658B3B8944LL99LB3333333CCHDKEFJ
ECNNN3O333333333333333L88A85668B333B94L4L994B3333333CCHDKEFJ
E1NNN3O333333333333333L88A8565B33333B44L494LB3333333CCHDKFFJ
ECMNN3O333333333333333L888985B3333333P444994B3333333CHHDKEFJ
ECMNN3O333333333333333L88988B333333333PL4994B3333333CCHDKFFJ
ECMNN3O333333333333333L8899B33333333333BL99LB3333333CHHDKEFJ
01NNN3O333333333333333L999B3333333333333P994B3333333CCHDKFFJ
ECNNN3O333333333333333L99B333333333333333B94B3333333CHHDKFFJ
ECNNN3O333333333333333L9B33333333333333333B4B3333333CCHDKEFJ
ECNNN3O333333333333333LB3333333333333333333BB3333333CCHDKEFJ
ECNNN3O333333333333333B33333333333333333333333333333CHHDKEFJ
ECNNN3O333333333333333333333333333333333333333333333CHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333CCHDKEFJ
ECNNN3O333333333333333333333333333333333333333333333CCHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333CHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333CHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333CHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333CCHDKEFJ
ECNNN3O333333333333333333333333333333333333333333333CHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333HHHDKEJJ
ECNNN3O333333333333333333333333333333333333333333333CHDDKFFJ
ECNNN3O333333333333333333333333333333333333333333333HHHDKFFJ
ECNNN3O333333333333333333333333333333333333333333333HHHDKFJJ
ECNNN3O333333333333333333333333333333333333333333333CHDDKFFJ
ECNNN3O3333333333333333333333333333333QQQ111111C1CCCCHHDKEFJ
0CNNN3O333333333332222222222222222222222222222222CCCCHDDKFFJ
ECNNN33333333322222NNNNNNNNNNNNQQNQQQQQQQ111111CCCCHHHHDKFFJ
ECNQN3333322223NNNNNNNNNNNNNNNNNNQQQQQQQQ111111CCCCCCHHDKFJJ
ECNQN3332223QNNNNNNNNNNNNNNQQQQQQQQ1Q1Q11111CCCCCCHHHHDDKFFJ
ECNNN33223QQNQNNNNNNNNQQQNQDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKFJJ
ECNQN333QQQQNNNNNNQQQNDDDDDOOOOOORRRRRRRRRSSSSSTTTTTTTIKKFFJ
E1NNN33QQQQQNNQQQQDDDDOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOIIKKFJJ
ECNQNQQQQQQNQQQDDOOOOOOOOOOOOOOOORORRRRRRRRSSSSSTTTTTIIKKFFJ
ECNNQQQQQQQQDDOOOOOORRRORRRRRRRRRRRRRRSSSSSSTTTTTTIIIIKIKFJJ
ECNNQQQQQQDDRRKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKFJJ
ECNQQQQQDDRKKKUUUUUUUUUUUUUUUUUUUUVVVVVVVVV000000EEEEEEFFFFJ
ECQQ11DDRKKVVUUUUUUUUUUUUUUUUUVUVVUUVVVVVVVV0000000EEEEFFFJJ
ECQ1DDKKKVUVUUUVVUVUVUVVUVVVVVVVVVVVVVVV000000E0EEEFEFFFFJJJ
EC1DKKVVVVVVVVVJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ
EHDKVVVVVVVVJJJ
EUUVVVVVVVJJ
EUVVVVVJJJ
EV00VJJ
E0JJJ
FJ
`);

  const left = layer(14, 40, 64, `
.....111111111111111111111111C
.....1MMM33333333333223223223MCC1111C
.....1MMM333333333333333333333333333MCC1C
000001MMM33333333333333333333333333MM333MC1HE00EE00F
0WWWWCMMM333322222222222222222222222222MM3MMC1CWWWUF
0WWSS1MMM333333333333333333333333333332222MMMMNCCUUVF
EWWSX1MMM3333333333333333333333333333333322222NNNCCUVE
0WWSX1MMM3333333333333333333333333333333333332222NNCHVF
0WUSX1MMM3333333333333333333333333333333333333332222QCVF
0WWSX1MMM33333333333333333333333333333333333333333N22QCJ
0WUSXCMNM333333333333333333333333333333333333333333322QHF
0WUSXCMNM3333333333333333333333333333333333333333333322QHF
EWWSX1MNM333333333333333333333333333333333333333333333221HF
0WUTX1MNM3333333333333333333333333333333333333333333333Q11HF
0WWSXCMMM33333333333333333333333333333333333333333333333Q11H
0WWSX1MNN33333333333333333333333333333333333333333333333311CH
EWWTX1MNN333333333333333333333333333333333333333333333333311DE
0WWSXCMNM33333333333333333333333333333333333333333333333331CCHF
0WUSXCMMN3333333333333333333333333333333333333333333333333111CHF
EWUTX1MNN33333333333333333333333333333333333333333333333331CCCDJ
0WUSX1MNN33333333333333333333333333333333333333333333333331CCHDJ
0WUSX1MMM3333333333333333333333333333333333333333333333333CCCHDJ
0WUSX1MNN3333333333333333333333333333333333333333333333333CCCHDJ
EWUSXCMNN33333333333333333333333333333333333333333333333331OCHDJ
0WUTXCMNM3333333333333333333333333333333333333333333333333COCHDJ
EWUTX1MNM3333333333333333333333333333333333333333333333333COCHDJ
0WUSXCMNN3333333333333333333333333333333333333333333333333COCHDJ
0WWSXCMNN3333333333333333333333333333333333333333333333333COCHDJ
0WUSXCMNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTX1MNN3333333333333333333333333333333333333333333333333COCHDJ
EWUSX1MNN3333333333333333333333333333333333333333333333333COCHDJ
0WUTXCMNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTX1MNN3333333333333333333333333333333333333333333333333COCHDJ
0WUSX1MNN3333333333333333333333333333333333333333333333333COCHDJ
0UUSX1MNN3333333333333333333333333333333333333333333333333COCHDJ
EWUSX1NNN3333333333333333333333333333333333333333333333333COCHDJ
0UUTOCMNN3333333333333333333333333333333333333333333333333COCHDJ
EWUSXCMNN3333333333333333333333333333333333333333333333333COCHDJ
0UUSX1MNN3333333333333333333333333333333333333333333333333COCHDJ
0WUTXCMNN3333333333333333333333333333333333333333333333333COCHDJ
0WUTOCNNN3333333333333333333333333333333333333333333333333COCHDJ
0WUSXCMNN3333333333333333333333333333333333333333333333333COCHDJ
EUUTO1NNN3333333333333333333333333333333333333333333333333COCHDJ
EWUSO1NNN3333333333333333333333333333333333333333333333333COCHDJ
0WUSX1MNN3333333333333333333333333333333333333333333333333COCHDJ
EWUSXCNNN3333333333333333333333333333333333333333333333333COHHDJ
EWUTXCMNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTX1MNN3333333333333333333333333333333333333333333333333COHHDJ
0UUTO1NNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTXCNNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTXCMNN3333333333333333333333333333333333333333333333333COCHDJ
EWUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EWUTOCNNN3333333333333333333333333333333333333333333333333COCHDJ
EUUTXCNNN3333333333333333333333333333333333333333333333333COHHDJ
0UUTX1NNN3333333333333333333333333333333333333333333333333COCHDJ
EUUSOCMNN3333333333333333333333333333333333333333333333333COHHDJ
EWUTXCMNN3333333333333333333333333333333333333333333333333COHHDJ
EUUTX1NNN3333333333333333333333333333333333333333333333333COHHDJ
0UUTXCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUSOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCMNN3333333333333333333333333333333333333333333333333COCHDJ
EUUSXCNNN3333333333333333333333333333333333333333333333333COCHDJ
EUUTO1NNN3333333333333333333333333333333333333333333333333COCHDJ
EUUSOCNNN3333333333333333333333333333333333333333333333333COHDDJ
0UUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
0UUSOCNNN3333333333333333333333333333333333333333333333333COCDDJ
EUUTOCNNN3333333333333333333333333333333333333333333333333COCHDJ
EUUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUSOCNNN3333333333333333333333333333333333333333333333333COCHDJ
EUUTO1NNN3333333333333333333333333333333333333333333333333COHDDJ
0UUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUSOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCNNN3333333333333333333333333333333333333333333333333COHDDJ
0UUTOCNQN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCNQN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCNNN3333333333333333333333333333333333333333333333333COHHDJ
EUUTOCNNNNQQQQNNQNNNNNNNNNNNNNNNNNNN3333333333333333333333HOHHDJ
EUVTO1NQNNQQQ222222222222222222222222222222223333333333333COHDDJ
EUUSOCNNNQQQQNQQNNNNNNNNNNNNNNNNNNNNNNNQQQQQ22233333333333COHDDJ
EUUTOCNQQQQQQQNNNNNNNNNNNNNNNNNNNNNNNNQNQQQQQQQ22333333333COHDDJ
EUUTOCQ1Q1QQQQQQQQQQQNQQNQQQQNNQQNQQQNNQQQQQQQQ11221333333COHHDJ
EUUTOHDDDDDDDDDDDDDDDDDDOOOOOOOOOOOOOOOOQQQQQQQQ1112223333COHDDJ
EUVTOOORRROOOOOOOOOOOOOOOOOOOOOOOOOOODDOOOOOQ11Q1111122333COHDDJ
EUUTORRRRRROROROOOOOOOOOOOOOOOOOOOORORRRRRRHOOOO11111C1C33COHHDJ
EUUTORRRRROROOOOOOOOOOOOOOOOOOOOOOORRRRRRRRRRRSDOOOOO1CCCCCOHDDJ
EUVTRSSRSSRRRRRRRRRRRRORORRRORRRRRRRRRRRRRSSSSSSSSDDOOOCCCHCHDDJ
EUUIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKRSSSSSDDCCCCHHDDJ
EUVVVVVVVVVUUUUUUUUUUUUUUUUUUUUUUUVUVVVVVVVVV00KKKSTTTTDDCHCHDDJ
EV000V0VVVVVVVVVVVVVVVVUVVVVVUVVVVVVVVVVVV00000000KKKSTTTDDCHDDJ
FJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJV00000KKKTIIDDDDJ
...............................................JJJ0EEEEEKKKTIDDJ
..................................................JJJ0EEEEEKKKKJ
.....................................................JJEFFEFFFJJ
.......................................................JJJEFFFJJ
..........................................................JJJFJJ
.............................................................JJJ
`);

  const cover = layer(73, 39, 59, `
.......SSSSSSSSSSSTSS444444L4444L44L4L4LLPTTSTSTTTTT
....SSSYYYYYYYYYYaaaa45667777666665888859BXXXOOOOORSTTI
...SXYYXXXXYYXYYYYYYYL5556777666658999989BOOOOOORRRRRRSI
...SXXXXXXX222222222245556777666658999989B33333333MRRSTK
..0SXXXXX222222222222455A6777665558999489B23333333M3MSTIF
.0SXXXXXX223333333333L55A6777665558944494BMMMMMMMMMMNSTTIF
.ESXXXOX223O333333333455A6777666558944494BMMMMMMMMMMMMTTKJ
.ESXXXOX223O333333333L55A6777666559444489BMMMMMMMMMMNNTIKJ
VGSXXXOX223O333333333455A5777656589444489BMMMMMMMMMMNNTIKVJ
EWSXXXOX223O333333333L55A6777665589444484BMMMMMMMMMMNNTIK0J
EGSXXXOX223O333333333455A6777656589444484BMMMMMMMMMMNNTIK0F
0GTXXXOX223O333333333455A6776555889444499BMMMMMMMMMMNNTTKEJ
0GSXXXOX223O333333333455A5776655889444494BMMMMMMMMMMNNTIK0J
EWSXXXOX223O333333333455A5777665889444484BMMMMMMMMMMNNTTKEJ
EZSXOOOX223O333333333L55A5776665889444494BMMMMMMMMMMNNTTK0J
0WTXXXOX223O33333333M455A5777665889444484BMMMMMMMMMMNNTIK0J
EWSXOXOX223O333333333455A5777655589444484BMMMMMMMMMMNNTTK0J
0WSXOXOX223O333333333455A5776655889444494BMMMMMMMMMMNNTIKEF
0WSXOXOX223O333333333L55A5777655889444494BMMMMMMMMMMNNTIKEJ
0GTXOXOX223O333333333455A6777555889444494BMMMMMMMMMMNNTIK0F
EGSXXXOX223O33333MM3ML58A5776555889444494BMMMMMMMMMMNNTIKEJ
EGSXOXOX223O3333M333M458A5777555889444494BMMMMMMMMMMNNTIKVJ
EWSXXOOX223O33333333M458A5776555889444494BMMMMMMMMMMNQTIK0J
EWTXOOOX223O333M33MM3455A5776655889444494BMMMMMMMMMMNQTIK0F
0GSXXOOX223O33333M3MM455A5776555889444494BMMMMMMMMMMNNTIKEF
0GTXOOOX223O33M3333MM455A5776555889444494BMMMMMMMMMNNNTIK0J
0WTXOOOX223O3333333M3458A5776555889444494BMMMMMMMMMNQNTIKEF
0GSXOOOO223O333MMMMMML55A5776555889444494BMMMMMMMMMNQQTIKFJ
0GSXOOOX223O33MMMMMMM458A5776555889444494BMMMMMMMNNNQNTIK0F
EUTXOXOX223O3M33M3MMML58A57765558994L4494BMMMMMMMMMMQQTIKEJ
EWSXOOOX223O33MMMMMMM455A5776555899444494BMMMMMMMNMMQQTIK0J
0USXOOOX223O3MMMMMMMM458A5776555889444494BMMMMMMNNNMQQTIK0J
0GTXOOOX223O33MMMMMMML58A5776555899444494BMMMMMMNNNNQQTIKEJ
0UTOOOOO223OM3MMMMMMML58A5776555899444L94BMMMMNMMMNNQQTIKFJ
0GTXOOOX22MO3MMMMMMMML58A5776558894444494BMMMMNNNNNNQQTIKEJ
0WSOOOOO223OM3MMMMMMML58A57765588944L4494BMMMMMNMNNNQQTIK0J
EWSXOOOO23MOMMMMMMMMML88A57765588994L4L94BMMMNMNNNMNQQTIK0J
EWTOOOOO22MOMMMMMMMMML58A57765888994L4494BMMMNNNMNNNQQTIKEJ
EWSXOOOX22MOMMMMMMMMML88A57765888944L4L94BMMNNNMNNNNQQTIK0F
EWSXOOOX23MOMMMMMMMMML58A57768888944L4L94BNMMNNMMNNNQQTIKEJ
0WSOOOOX22MOMMMMMMMMML58A57768888844L4494BMNMNNNNNNNQQTIKEJ
EGSXOOOX33MOMMMMMMMMML88A57758888944L4494BNNNNNMNNNNQQTIK0F
EWSXOOOO33MOMMMMMMMMML58A56658888994LLL94BNMNNNNNNNNQQTIKEJ
0WSXOOOO33MOMMMMMMMMML88A5665888894444L94BMMNNNNNNNNQQTIKEJ
EUTXOOOO33MOMMMMMMMMML88A566588889944LL94BMNNNNNNNNNQQIIKEJ
EWTXOOOO33MOMMMMMMMMML88A8665889994444L94BNNNNNNNNNNQQTIKEJ
EUSOOOOO23MOMMMMMMMMML58A86759BBB844L4L94BNNNNNNNNNNQQTIKEJ
0GSXOOOX33MOMMMMMMMMML88A8568BMMMP94L4L9LBMNNNNNNNNNQQTIKFJ
EWTOOOOO33MOMMMMMMMMML88A856BMMMMMB4L4L94BNNNNNNNNNNQQIIKEJ
EUTOOOOO33MOMMMMMMMMML88885BMMMMMMMBL4L94BNNNNNNNNNNQQTIKEJ
EGTOOOOO33MOMMMMMMMMML8899BMMMMMMMMMP4494BNNNNNNNNNNQQTIKEJ
EUTOOOOX33MOMMMMMMMMML899BMMMMMMMMMMMP494BNNNNNNNNNNQQIIKEJ
0USOOOOO33MOMMMMMMMMML99BMMMMMMMMMMMNNP94BNNNNNNNNNNQQTIK0J
EUSOOOOO33MOMMMMMMMMML4BMMMMMMMMMMMMNNNB4BNNNNNNNNNNQQTIKFJ
EWTOOOOO33MOMMMMMMMMMPBMMMMMMMMMMNMNNNNNBBNNNNNNNNNNQQTIKEJ
0WTOOOOO33MOMMMMMMMMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNNNNQQTIKJJ
EUTOOOOO33MOMMMMMMMMMMMMMMMMMMNNMMMNNNNNNNNNNNNNNNNNQQTIKEJ
EUTOOOOO33MOMMMMMMMMMMMMMMMMMNMNMMNNNNNNNNNNNNNNNNNNQQTIKFJ
EWTOOOOO33MOMMMMMMMMMMMMMMMMMMNMMMNMNNNNNNNNNNNNNNNNQQTIKFJ
0USOOOOO33MOMMMMMMMMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNNNNQQIIKEJ
0VTOOOOO33MOMMMMMMMMMMMMMMMNMNNNNMNNNNNNNNNNNNNNNNNNQQTIKFJ
EWTOOOOO33MOMMMMMMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNNNNNNQQTIKFJ
EWTOOOOO33MOMMMMMMMMMMMMMMMNNMMNNNNNNNNNNNNNNNNNNNNNQQTIKFJ
EGTOOOOO33MOMMMMMMMMMMMMMMMMNMNNNNNNNNNNNNNNNNNNNNNNQQIIKEJ
EUTOOOOO33MOMMMMMMMMMMMMMNNMNNNNNNNNNNNNNNNNNNNNNNNNQQTKKFJ
0UTOOOOO33MOMMMMMMMMMMMMNMMMNNNNNNNNNNNNNNNNNNNNNNNNQQTIKEJ
EVTOOOOO33MOMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNNQQTIKEJ
0UTOOOOO33MOMMMMMMMMMMMMMNMNNNNNNNNNNNNNNNNNNNNNNNNNQQTKKEJ
EWTOOOOO33MOMMMMMMMMMMMNMNNNNNNNNNNNNNNNNNNNNNNNNNNNQQTKKFJ
EUTOOOOO33MOMMMMMMMMNMMNNNMNNNNNNNNNNNNNNNNNNNNNNNNNQQIIKEJ
0WTOOOOO33MOMMMMMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIIKFJ
0UTOOOOO33MOMMMMMMMNMMNNMNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIKKFJ
0WTOOOOO33MOMMMMMMMMMNMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIIKEJ
EUTOROOO33MOMMMMMMNMNMNNMNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIKKFJ
EUTOOOOO33MOMMMMMNNMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIIKEJ
EUTOROOO33MOMMMMMMNMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIKKFJ
EUTOOOOO33MOMMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIIKEJ
EUTOOOOO33MOMMMMMNNNMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQQIKKJJ
EWTOOOOO33MOMMNMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNQ1IIKJJ
EUTOROOO3MMOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO11IKKEJ
0UTOOOOOMMMMMMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN11IKKFJ
EUTROROOO3MMMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN11IIKKFJ
EVTRRRORRMNNNQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ1Q1Q11111IIKKFJ
EUUTORRRRRRNQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ1QQQ111TTIIKEEJ
EVVTRRRRRRRRRROOOOOOOOOOOOOOOOORORRRRRRRSSRSSSSSTTTTTIKKFJJ
EUUIRSRRRRRROOOOOOOOOOOOOOOOOOOOORORRRRRRSSSSSSSSTTIIIKKFFJ
FVVVIKKRRRRRRRRRRRRRRRRRRORRRRRRRRRRSSSSSSSSSTTTTTIIKKKFFFJ
.EVVVVVIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKEEEEFJ
.E00EEE0EE0EEEEEE0E0000E0EE00EE00E0EEEEFEFEEFFFFFFEFFFFFJJ
.EVV00VV00VVV000000000E0EEEEEEEEFFFEEEEEEEE000EE00000EEEEJ
..F0EE0E0000000000E000E0EE0EEEEEFEEEFEFFEEFFFFFFFEEEFJFFJ
...FJJ00FFEFFFEFFFFFEFFFFEFEFFEEEEEEEEFEEFFEEFFJJJFJJJJJ
......FJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ
`);

  const noSignal = layer(86, 9, 62, `
...E00EE
..0llllpF
.0lcccccpF
0WpcqqcccpF
EWlqqqecccpF
EWpeeeeecccpF
EVpebebeecccpF
F00dbbbeeecccpF...........gggggggffff
.F00pbbbbeecccpF.....gg4444444LLL444LLLLgf
..F00pbbbeeecccdF.g44L465iiiiiiiiiiiii58L44Lf
...F00pbbeeeecccpF466iiiii55558555555iiiii58LLgf
....F00dbbbbeecccpFiii65565558555855555555iii6L4Ph
.....F00dbbbbeecccpF777676666BBBBB7666667777iii77Pfh
......F00dbbbeeecccpF66BBBBBBffhhhPBBBBB6556666ii6LPh
.......F00dbbbbeecccpFBgfffhhhhhhhfffgooPBB58558iii5LPh
.......gF00dbbbeeecccpFffjjjjjjjjjjjjjnogooPB58858iii5Ph
......g46F00dbbeeeecccdFj.............hjjoffgPB88888ii8Ph
....gg46iiF00dbbbeeecccdF................hjjgfgPB8988ii8Pfh
...gL45ii89J00dbbbbeecccdF.ggggggfff........hjgffPB999ii9LPh
..gL88ii994BF00dbbbeeecccpF4L44444LLL4Lgf.....hjggfP444ii44Bh
..g48ii44LBffF00dbbbbbecccpFiiiiiiiii58LLLh.....jfhhP4444iLBj
.fkL9944LBffjjF00dbbbbeecccpF5555555iiiii5LLh....jjggP4LLLLBnh
.fkP9444Bffj...J00pbbbbbecccpF7667777777iii7LPh....hooPLLLLBgj
.hnnPBBBffj...ggJ00dbbbbbecccdFBB655555655iii6Pff...jnnBB4BBhj
..foggfffj...g447F00dbbbbeecccdFfPBBBB588858ii5LPh...jnogBfhjj
..hjoffjj...g46iiiF00dbbbbebcccdFfggooBBB8888ii88Ph...jgfhjjj
....hjj....g46ii588J00dbbbbeecccdFjjngfggPB8888ii8Ph...jjjjj
..........g45ii8999BJ00dbbbbeecccdF.hjjgfggB9499ii9Bh
.........gkL8i44LBBffJ00dbbbbbbcccdF...hjgffBBLL4iLBnh
.........fkL994LBffhjjF00dbbbbbbcccdF....hjgffB4L4LBoj
.........fmP94LBfffj...F00dbbbbebcccdFf....hfhfP4LPBfj
.........hnoPBBfhjj...ggF00dbbbbbbcccdFfh...jjooBBBgfj
..........hoggffj....g447F00dbbbbbecccdFPh....hnngfhj
...........hjfjj....g47ii6J00dbbbbbecccdFPh....jofhjj
.............j....fg46ii555F00dbbbbbecccdJPfh...jjj
..................g46ii5889BFE0dbbbbbbcccdFPj
.................gkL58899BBhjJE0dlbbbbbcccdFBh
.................fkL44LLBhjhjjJE0dlbbbbbcccdJj
.................fmP44BBhjjj...J00dlbbbbbcccdJ
.................hnoPBfhjj......J00dlbbbbbcccdF
..................hoghjjj........FEEdbbbbbbcccdJ
...................hjjjj..........FEEdbbbbbbcccdJ
...............................L...JE0dllbbbbcccdJ
............................4445L4L.FEEdbbbbbbcccdJ
...........................45765559P.JE0dbblbbbcccdJ
...........................46765589B..JE0dllbbbbcccdJ
...........................46655889P...JE0dlblbbbcccdJ
..........................L855558894B...JEErlbbbbbcccdJ
...........................L5888899B.....JEEdllbbbbcccdF
...........................L8888994B......JE0dlllbbbcccdJ
...........................L999944LB.......JEEdlblbbbcccdJ
............................PBB4BBB.........JEEdllllbbcccdJ
...............................B.............JEEdllblbbcccdJ
..............................................JEErllllbbccbrJ
...............................................JEEdllllbbblr0J
................................................JEEdlllbllprEJ
.................................................JEErlllllprFJ
..................................................JEEdlpppprFJ
...................................................JEEdrrrrFJJ
....................................................JEEEFFFJJ
.....................................................JEFJJJJ
......................................................JJJJJ
`);

  const done = layer(-29, -29, 59, `
.............................s
......................tttttttutststss
...................tttvvvvvvvwvvvvvuxsss
.................ttvvvyyyyyyyzwwyywywu+xss
...............ttvvyyyzz-zzzz--z----*www+xss
.............ttvvyyzzz-////////////----*wwu:ss
............tuvyyzz-////////---////------*ywv+;
...........tuvyzz-////zzz-zzz-------------**(++s
.........ttuvyz-////zzzzzzzzz-------------***(++ss
........t+vyyz-///zzzzzzzzzzzzzz---------**-**ywv:;
........tvyzz///zzzzzzzzzzzzzzzzzz----------***y(x)
.......tuyz-///zzzzz/zzzzzzzzzz-zzz--------*[[[**(x;
......tuuyz///zz///////zzzzzzzzzz---------[[[[[[]!xx;
.....t+uyz///zzzz///////z/zzzzzzzzz-z----[[[[[[[%;(xx;
.....tvyz-//zzz///@@@@////zzzzzzzz------[[[[[[[[[];(x)
....t+yz-//zzz///@@@@@@///zzzzzz--z----t[[[[[[[[]%)y(x;
....tvyz//zzzz////@@@@@/////zzzzzz-z-zt[[[[[[[[[]%)y!x)
...t+yz-//zzz////@@@@@@@@//zzzzzzzzz-t[[[[[[[[[%%s)yy(x;
...tuyz//zzzzz//@@@@@@@@///zzzzzzzzzz[[[[[[[[[[]%s)yy(t)
..t+yz-zzzzzzz///@@@@@@@///zzzzzz-zz[[[[[[[[[[%%s;)yyy(t;
..suy---zzzzzz////@@@@@/////zzzzzz-[[[[[[[[[[%%s;;)yyy!s)
..tuyz-z-zzzzzzz//@/@/@///zzzzzzz-[[[[[[[[[[%%ss;)**yw!;)
.t+yz-zzzzzzzzz//////////zzzzzzzz[[[[[[[[[[%%ss;)***yyy(t;
.tuw---zzzzz[[[z/z/////zz/zzzzzz[[[[[[[[[[%%ss;)**y*yyw!;)
.tuwz--zzz[[[[[[[z/z/zzzzzzzzzz[[[[[[[[[[%%;s;)***y*yyw!;)
.suw-----t[[[[[[[[zzzzzzzzzzzz[[[[[[[[[[%%s;;)*****y*yw!;)
.suwz---t[[[[[[[[[[zzzzzzzzzz[[[[[[[[[[%%ss;)******yyyw!;)
.svwz---s[[[[[[[[[[[zzzzzzzz[[[[[[[[[]]%%s;)*******yyyw!;)
.tvyz---s[[[[[[[[[[[[zzzzz-s[[[[[[[[[]%%s;)*******yyyyw!s)
s+w-----tv[[[[[[[[[[[[zzz-z[[[[[[[[]]%%s;;)*******yyyyyy!t)
.svw----tv[[[[[[[[[[[[]zz-[[[[[[[[[]%_;;;)-******yyyyyw!s)
.svy----sv+[[[[[[[[[[[[]z[[[[[[[][[%%;s;)*--******yyyyw!s)
.svw----;+::[[[[[[[[[[[[[[[[[[[[[[%%;s;)---******yyyyyw!s)
.svy-----;:::][[[[[[[[[[[[[[]]]]]%%;s;)-*-******y*yyywy!t)
.svw------;:xx][[[[[[[[[[[[[]][]%_;;;)---********yyyyyy!t)
.suw-------;xxx][[[[[[[[[[[]]]]%%s;;)**-*********yyyywy!t)
.s+(**------;xxx][[[[[[[[]]]]]%_s;;)*--*********yyyyy*y!t)
..svw-*------;xxx]][[[]][]]]]%%s;;)-*--******yy*yyyywy!t)
..tuw*-*------;xxt]][]]]]]]]%%ss;)-**-*******yyyyyyy*y!t)
..;:(**--------;ttt]]][]]]]]%%s;)**-*-********yyyyywyy!t)
...s:w****-*----;ttt]]%]]]%%_s;;)-***********yyyyyy*y!s)
...;:(***-*---*--;ttx]%]%%_%s;;)***********y*yyyyw**y!t)
....s:w***-*--*---;tx::]%_ss;;)************yyyyyyw*y!s)
....;:(******--***-;x:xtttss;)************yyyyyyy*yw!t)
.....s:(*******-****;:ttss;;)***********yyyyyyyw*yy!s)
.....s:x(************;))))))*********yy*yyyyyywyyw!tt)
......;xxw****************************yyyyyyyw**y!ts)
.......;x(yy***********************y*yyyyyyww*yyw!s)
........s:(yyyy****************yyy*yyyyyyyyyyyww!s)
........;xs(!yy*y*y*******y*y*yyyyyyyyyywy**yy!!st)
.........;)tt(yyyyy**yyyy*yyyyyyyyyyyyyywyyyw!ss))
...........;tt(yyyyyy*yyyy*yyyyyyyyyyyy**yyw!ss)
............;ss(!ywyyyyyyyyyyyyyyywywyyyyy!!;s)
.............;)tt(!ywwyyyyyyywyyywwyyyyw!!);))
...............;)xt(!!wwwwwwwwwyyyyyw!!!))))
.................)):tt!!!!!!!y!!!!!!!)))))
...................)))xtss;;s!;;;;;)))))
......................;))))))s)))))))
.............................)
`);

  function pulse(t,a,b,c,d){
   return Math.max(0,Math.min(1,(t-a)/(b-a),(d-t)/(d-c)));
  }
  function place(p,dx=0,dy=0,angle=0,ox=p.x+(p.w-1)/2,oy=p.y+(p.h-1)/2,sx=1,sy=sx){
   if(sx<=0||sy<=0)return;
   dx=Math.round(dx);dy=Math.round(dy);
   const {x,y,w,h,pixels}=p;
   if(!angle&&sx===1&&sy===1){
    for(let j=0;j<h;j++){
     const v=y+dy+j;
     if(v<0||v>=size)continue;
     for(let i=0;i<w;i++){
      const color=pixels[j*w+i],u=x+dx+i;
      if(color&&u>=0&&u<size)data[v*size+u]=color;
     }
    }
    return;
   }
   const c=Math.cos(angle),s=Math.sin(angle);
   const mx=(x+(w-1)/2-ox)*sx,my=(y+(h-1)/2-oy)*sy;
   const cx=ox+dx+c*mx-s*my,cy=oy+dy+s*mx+c*my;
   const rx=(Math.abs(w*sx*c)+Math.abs(h*sy*s))/2,ry=(Math.abs(w*sx*s)+Math.abs(h*sy*c))/2;
   for(let j=Math.max(0,Math.floor(cy-ry));j<=Math.min(size-1,cy+ry);j++){
    for(let i=Math.max(0,Math.floor(cx-rx));i<=Math.min(size-1,cx+rx);i++){
     const u=Math.round((c*(i-cx)+s*(j-cy))/sx+(w-1)/2);
     const v=Math.round((c*(j-cy)-s*(i-cx))/sy+(h-1)/2);
     if(u<0||u>=w||v<0||v>=h)continue;
     const color=pixels[v*w+u];
     if(color)data[j*size+i]=color;
    }
   }
  }

  const {round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 68;
    const shut=pulse(t,6,23,46,62),dx=-round(25*shut);
    place(right,dx);
    if(shut<=.5)place(left,dx,0,0,76,74,1-2*shut,1);
    else place(cover,dx,0,0,76,74,2*shut-1,1);
    place(noSignal);
    const k=pulse(t,23,30,43,50)+.14*pulse(t,27,30,31,35);
    place(done,111,114,0,0,0,k);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return offlineread_hi;
}
]);
