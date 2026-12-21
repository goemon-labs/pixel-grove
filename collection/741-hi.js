window.pixelBatch("741-hi",[
function(){
const ribbonathlete_hi = (() => {
  // 新体操のリボン選手　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "bbf6ff 8be4fc 63c9f2 39a7e5 263a95 161441 202567 edffff 2683c6 275c99 152248 213f74 eb9262 d76d4e aa4c43 4b1d32 ffb27a ffd19e ffe2b6 7d3040 a4afd1 ffffff f8fcff e0ecfc 64beff 2876df 429dfb 2754be c2d3e9 8984a6 3e3652 635476 ff8e9f 0e7d8e 62e4d2 0b5b73 10415a 31c2be 159fa6 0f223e 9fddff fff6da a3502a c17136 e2984c 271226 863e29 652d2b 532136 451d2b 100e1c dd476a ce771e ffdc66 a95520 843728 ffffe3 ffc438 eca02b".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvw";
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

  const gymnast = layer(10, 9, 85, `
.....................................l
.................................kklkillkn
...............................kkiihhhiihhln
..............................kiiihhhhhhhhhgl
.............................kiiihhihhihhhh89B
.............................kiihhihhhhhih872A
............................liihhihhihhhh8719Anknlkllllnlllj
............................lihhihhihhhhh978Akjhghihhhghhhkj
............................kihihhihhihh8729Akjhiihhggkgghggj
...........................lhhhhhihhihh9q18Agkljhghgiiiiggkkj
............................lihiihhihhqqrsthgkjggiiiihggkkkkkj
............................khhhhhhhhhsurvmgkljiiighggllkkkkkj
............................nghhhhhhhsrrrvqmkliiggkgklliillllnj
.............................lhhhhhh81svvwmkliihggkkiiijjjjjjjj
.............................ngggggg91tmqmmkiikggiiikljHGGHGEJ
..............................nkggg8188AmklligggiiglnjHHHHHCCF
...............................njk908BAklljiiggiiklljHHHlllHCF
.................................n90BAjjjjgigkiillljHHlllHHHCF
.................................808BAgghgkgkiillljHHHHHHHHjHF
.................................93BAlhggkkkiiHJjjHHHjjjHHjjCF
.................................BAA.lgkgkkkDIHGJHHHHHHjjjoHCCJ
......................................nkkgklEIHGFGHHHHHHHooHCDDJ
......................................nggklEHHHGDFHHHHHHHHHHHHHFF
.......................................lgkllEGGCFGHHWWHHHHHHDEF
.......................................nkkklJG9CFGHHHHHHHHHHDF
.......................................njllnj71BCGHHHHHHHHHppp
.........................................jjn9122ACCCHHHHHHHHHF
...........................................njB3ACCCCCCHHHHHEJF
..............................................AEJCDDDCDDDEEEFF
...............................................DHJFFFDEEEEFF
...........................................9..DHHHHHHFFFFF
......................................88988B..DHHHHHHGF
......................................KKT112BDHHHHHHHHF.9
.....................................8KNV222BHGHHHHHHHH939
.....................................8TSST122BHHHHHHHH88TTV
..................................DEE11VSST122BHHHHH982KNSU9B
................................EDCDF111TSV122BHHHH82TTSKUU8A
...............................EEEEJJ111VSSV111BHH9TTNSUU389A
..............................DIIfIHJJ111VSSV12198TNSUU333889B
.............................DfIIIGCFF1111TSU112KTSSU22333889A
............................DIHIHGGCFEJ111VSSTTTSKUU222233389AJ
............................EIIHGCCDFDF1111VNNSSUU222200003889B
...........................DIIIGCDDDFDF11111TSKU22220003300089A
..........................EIIICDDDEFCDDJ1111VUU112000222333388AJ
.........................DIIIGDEDEFCCCDF11111122000222223333389B
........................EIHIGDEDJFCCCDDEF1111120012122233333389AJ
........................DIIIDDDJFCCCCCEFXZ111112222122222333389AJ
.......................EfIICDDEFGCCCDDFYYYZ1111121171223233338ACCE
......................DIIICDDEFGCCCCDFTYYYYZZ17122212222233388ACCCJ
.....................DIHIGDDEFGCCCDDFSNTYYYYYX1122212222333338ACCCF
....................DIHHGDDEFGCCCDFFVSSSTTYYYY1ZZ222223333338ACCCCCJ
..................DEHGGCDDEFCCCCDF.8XTSSKSTKVYYYYZ2222233388AECCDCDF............DEJ
.................EHHGCDEEEFCCCCCF..BabVUVSSSSTTTTTTTTTVTTVVAGJCDDCDCJ..........DIGF
...............EDHGGCDEJJFCCCCDF....9ZYYYVUUUVSNSS1UVVUNSUUGGGJDCDDDF.........EIGEFJ
..........J..EDHHGCDEJJFFCCCCDF.....9ZYYYbbYYbUUUU1bcXZVU.EGCCGECCCDDJ.......DIHDEFF
...DDDDEDJIIIIIICDEEEFFCCCCDDF......9ZYYbbbbbbbbb171ccTUadJGGCCECCCDEF......DIHDEFFFF
..DIHIIIIIIHIGGDEEFFFCCCCCDFF.......8ZYbbbbbbbbbbc1cXTUZd..JGCCCECCDEFEEEEEDIHDEFFF
DDIHHHGGCFCCCDEEFFCCCCCDDDF........81Zbcbcccbbbbbc1c000ad...JCCCJCCDEJCCDDDHGCEFFF
EHHGHHGGCFEEEEFFCDDCDDDDFF........812addddddddb00000UZZd....JCCCCEHCDCEIIIIGDEFFF
JFFFHGGCDFFFFFEDEDDDEFFF.........81422222222000ddddddddd.....JCCDEGCIIIIGGCDJFFF
....ECCFFFFFFFFFFFFFF...........8124R442222222222233138A......EDDJCCCCCCDDEJFFF
....JFF........................912ReOOO00422222223231333B.....JDDDEGCDDEJJJFFF
...EF.........................822ReOOO00QQ666202333171R4R4.....JDDJCEEEJFFFFF
.............................822ReeOO00PQ5522003333R1OOOO6......JEEJFFFFEJFF
............................822ReeOO00P552233033333R1OOOOO4.....JEEJJJJJFFF
...........................8233ReOO001533232003333RQOOOQQQQ6.....JFFFFFFFF
..........................9333ReOO00P12333330333345655QQQQP5A
..TKKT....................933ROOQ00P1712233003333338886555PR6
..KLLLT...................93ROQQ00R531333330333333388888895555
..KLLLMV.................984PPRRRR533133330033333888889899BAAAA
..KLLLLV.................9466555553333333303833388888889BBAAAAAA
..KLLLMMV...............8888888833338333300333888888899AAAA
..TLLLMMV...............989999998883888330888998889899A
..KLLLMMMV.............8899AAAAAA8888888888AAAAA89999BA
..KLLLLMNV.............BAAA..HHHHAA8988889ACDEFGBAAA9BAB
..TMLLMMMNT.................DHHHHHHBA8999ACCDDFGGCCCAAAA
..TMLL33MNKV................EHHHIHHHGBAAACCCDFHGGCCCEF
..KM33MMMNKU................EHHHIHHHGGGGCCCCDFHGGGCCDF
..TMLLMMMNKKV...............EHHIIHHHGGGCGCCDFHGGGCCCDF
..KMLLMM33KKU...............EHHIHHHHGGGGCCCDFHGGGGCCEF
.TNNL333NSKKKV..............EHHIHHHHGGGGDDCDFHGGGCCDF
..V33LMMMSKKKKU.............EHHHHHHHGGGGCDDFHHHGGGCDF
...TLLMMNSKTTUE.............EHHHHHHHGGCGCCDDHHHGGCCDF
...VMLMNNSTTTUHDE...........EHHHHHHHGCCGCCDDDHGGGCCDF
....TLMMNSKTTUHHHJ..........EHHHHHHGGCGCCCFIDHGGGCCDF
....TLMNNSTTUDGGHHE.........EHHHHHHGCGCCCDFHHDGGGCCDF
.....TMMNSKTUDHGHHHEJ.......EHHHHHHCCCCCCDFHHDGGGCDF
.....VMNNSKVUGDGGHGGGJ......EHHHHHHCCCCCDFHHHDHGGCCF
......TNSKTUGGDDGGGGGGE.....EHHHHHGCCCCCDFHHHDDGGCDF
......VUUUUUIIGDDGGGGGGEJ...EHHHHHGCCCCCDFHHHHDGGCF
..........JCGIIGDDDGGGGGGJ..EHHHHHCCCCCDFHHHHHDGGCF
...........JCCGIIGDDDGGGGGJ.EHHHHHCCCCDDFHHHHHDDGCF
............JGCGGIIGDDDGGGCEGHHHHCCCCCDDFHHHHGGDGCF
.............JCGGCIIIGDDDCCGCHHHHCCCCDDFJHHHHHGDCF
..............JCCCCCIIICDDDCCHHHHCCDDDDF.EIHHHGGCF
...............JCCCCCCCIIIDDHHHHHDCDDDDF.EIHHHGGCF
................JCCCCCCCCIICCHHHDDDDDEF..DIHHHGGCF
.................JCDCCCCCCCCCHHDCDDDDEF..EIHHHGGDD
..................FFCCCCDCCDDHDDDDDDDEF..EIHHHGDDF
....................JDDDCDDDDDDDDDEEEF...EIHHHDDCF
.....................JFDDDDDDDDEDDEEF....EIHHDDGCF
.......................JFDEEEEDDDJJF.....EIHHDGGCF
.........................JFFFDDFFFF......EIHIDGGCF
.........................................EIHIDGGCF
.........................................EIHIHGGGGJ
.........................................EIDIHGGGCF
.........................................EIDIHGGCCF
.........................................EIHIHGGCCF
........................................EHHHIHGGGDF
.........................................EIHIGGGCDF
.........................................EIHIHGGGCF
.........................................EHHIHGGCDF
.........................................EIHHHGGGCF
.........................................EHHHHGGCDF
.........................................JGHHGGGCDF
..........................................EHHHGGCCF
..........................................EHHHGCCDF
..........................................EIHHGCCDF
..........................................EHHGGGCF
..........................................EHHGIGCF
..........................................JHHHIGCF
...........................................EHHICDF
...........................................EHGICF
...........................................EHGICF
...........................................EHGICF
..........................................KEHGICF
..........................................TKKKKKKT
..........................................KLLLLLMNT
..........................................KLMLLMMMMTT
..........................................TLLLLLLMMMMT
..........................................KLLLLMMLLLMMTV
..........................................TLLLMMMMMLLLLMV
..........................................KLLLMMMMMMMMLLLTV
.........................................TMMMMMNNMMNMMNNNNNTV
..........................................TMMMNNNNNNNNNNNNNNU
..........................................TNNNNSSSNSSSSSSSSSSV
...........................................TSKKKKSSKKSKKKKKKTU
...........................................VUUUUUKKTTTTTTTTTU
.................................................VUUUUUUUUUU
`);

  const fist = layer(84, 58, 13, `
...DEEJ
DDDHHGFEDJ
EHHHFFFEEJE
EHHFEHFEHFDEJ
EHFEHGFEGFDHF
EGFDHGEHGFDGF
ECFEHFEHGEHGF
JFFEGFEHFDHGF
.EGJFFEGFEHF
.ECCCGJFFEGF
..JCCCCDDJFF
...JFFEFFF
......F
`);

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

  const {sin, cos, round, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const a=t*pi/12,x=116+round(9*sin(a)),y=74+round(18*cos(a)),points=[[x,y]];
    for(let i=1;i<=88;i++){
     const s=i/88,u=a-2*pi*s,k=min(1,s*6);
     points.push([round(x+(124+21*sin(2*u)-x)*k),round(y+(74+46*cos(u)-y)*k)]);
    }
    for(const [c,w,d] of [[0xff49185e,7,1],[0xff8839cf,5,0],[0xffb7aeff,3,-1],[0xffd0d6ff,1,-2]]){
     for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[m,n]=points[i];
      line(u+d,v,m+d,n,w,c);
     }
    }
    place(gymnast);
    line(90,64,x,y,5,0xff2b1d45);line(90,63,x,y-1,3,0xff38c4ff);line(90,62,x,y-2,1,0xffe3ffff);
    place(fist);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return ribbonathlete_hi;
},
function(){
const woodpeckerbot_hi = (() => {
  // ねじ巻きキツツキ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "451d2b 863e29 652d2b c17136 a3502a e2984c 9a4126 f5bf71 be592a 481929 db7a2e 271226 ef9b43 fdbd62 ffd98b fff3c3 72302b 202567 161441 394f75 2b3b60 171c37 101124 ffdc66 202c4b a95520 777d9e f4fffa ffffff dbe7f2 b3c8dd ce771e 23203b 532136 5d597d 97a5c2 423858 ffffe3 eca02b ffc438 fff29a 843728 f8fcff e0ecfc c2d3e9 3e3652 8be4fc 64beff 429dfb 526b90 708daf 9fc3dd 263a95 e6ffff 2876df 9fddff 2754be e4faff a4afd1 8984a6 635476 9c1831 c52633 ffaa85 6f1232 fff0d5 420f2b ff795b fc5046 e8363b 2683c6 275c99 63c9f2 bbf6ff 152248 39a7e5 213f74 1c1729 31c2be".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=";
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

  const post = layer(116, 24, 32, `
..........................0
.........................10
........................2342
.......................255332
......................25536430
.....................2755893332
....................153388943442
...................17758A893344B
.................113336CA694141B
................175568CA86944420
...............15558DDEE8693434B
..............25338DDEEA86941110
.............17778EDEECA8693441B
............15386EEEDDA88694412B
...........1778EEEEDDCA886944410
..........1558EEEEDDCCA88694112B
........11778EEEEDDDDCAA8694411B
........1558EEE2EDDDCCA88894411B
.......1788FEEE2DDDDCAAC8693334B
......178EEEEE22EEDCCAA88691141B
.....158EEEEEE2DEDDCAAA88694441B
....158FCEEEEE2FDDDCCCA88694441B
....66EDEEEDE22EEDCCCAA88691112B
...176EEFEEEE2EDED2CAAA88694441B
..1758EEDEEEE2EEED2CCAAA8691142B
.1775DEDEDEEE2EED2CCAAA88G94341B
2755EEDDDDDE2EDDD2CCCAA88694412B
1755E6DDDDDE2EED22CCCAA88694441B
153338EDDDE22DDD2CCCAAA86694411B
155758EDDD22ECDD20CCCAA86694112B
255538DDD22EEDDD2BCCCAA886914110
275558DD22DEEEE2D0CCAAA88694411B
277776D22DEEDDD2D20CA8A86G91142B
253358D2DDEEDED222BCCAA886914110
155556DDDDDEDDED20BCAAA86694341B
133338DDDDDDDEDD200CAAA886911110
173556DDDDDDDDEDD230AAA866944110
133538DDDDDDEDDDC22BCA888691122B
155538DDDDDEEEDCC22BCAA88694111B
155556DDDDDEDDDDC2230A888G94112B
153758DDDDDEED222532BC8A66941120
153538DD221221334442BAA88694344B
1535311255533441122228A88G94111B
2553524333344122BBBC28888G94112B
2333324441111BBBCCCCA2A88691112B
27575212222BBEDDCDCCA2888691412B
153530BBBBBDDDDDDCCAA2286G91122B
27575333GDDDDDDDDCCCAA286694142B
253434444GECDDDDCCCCAA286G91112B
1534443343G9DDDDDCCCA8286G94441B
004443433344GDDDCCDCAA286G92120B
..0B444344434GDCCCCCAA288694112B
....0314443334GECCCCAA286G91422B
.....BB34333333G9ACCCA286891222B
.......BB43444433GACDA268694412B
.........212144444GCAA286G91112B
..........0B4333353GAC286G944410
............014443436C286G94112B
.............23533336C286G94111B
.............1343336CC286G91212B
............1535338DC8286G92120B
...........15533336DCC28EG94112B
..........13344438DCCC2AEG94141B
..........2333338DCDCA28EG94122B
.........15333336DDCCA22EG91112B
........15333538EEDACA82EG91411B
.......15533338EEEDCCA82EG92222B
......155555558EEDDDAA82EG94441B
......2533333AEEDDDCDA82EG92212B
.....15353558EDEDDDCA882EG91411B
....253333338EEDDDDCAA82EG91222B
...135333538EEEDDDCCAA82EG94112B
..244343448EDEDDDCCCAA82EG94111B
...23335356EEEDEDDDAC882EG92122B
...2333558EDEDDDDDCAAA82EG91220B
...233348EDEDDDDDDCAAA82EG91212B
...25556CDDEDDDDDDCAA882EG91112B
...134336EEDDDDDDDCAAA82EG91110B
...253436EEDDDDDCCAAAA82EG94111B
...133436EDDDDDDDCCAA882EG92210B
...253336DDDDDDDDCCAAA826G91112B
...134336DDDDCDDDCCAA8826G92220B
...134336DDDDCD2DCCAA8828G91212B
...153338DEECD22DCA8A6286G91120B
...233536DDDD222DCAAC8286G91210B
...134446DDD22D2DCCAAA266G91442B
...233446DD22DD2CCCAA2866G92120B
...253336DDDDDD2DCAAA2866G94210B
...244446DDDDDD2DDCAA2866G92220B
...133556DDDDDC2DCAA2A886G91112B
...233336DDDDDD2DCAA28866G92202B
...253556DDDDDD2DCAA28886G91112B
...134446DDDDDD2DCA2AA866G91110B
...254346DDDDDD2CCC288886G91112B
...233336CADDDD2CCAAA8868G92220B
...144446EDDDDD2CCAAA8A66G91120B
...233336DDDDDD2CCAAAA866G91122B
...253336DCDDDD2CCAAA6866G9222BB
...153436DDDDDD2CCAAA886G911112B
...234446DCDDDD2CACAA886G922222B
...153346EDDDDD2CCAA8866G911112B
...244446DDDDDD2DAAA88869122220B
...033346DDCDDD2CAAAA8869111112B
...244446DCDDDD2CA8AA8869222202B
...235556DCDDDC2CAAA88691212200B
...234336CCDDCC2AAAAA8691122122B
...244446DDDCCC2CAAA88691112120B
...234336DCCACC2CAAAA6911112220B
...241416CCCCCCCAACAA8914112120B
...233436CAAAAACCCAA88914111112B
...23444G999999CAAA889222120220B
...253353333344G999999111111112B
...2444443411441111212222222200B
...2343434414111111114111411110B
...1344441112222122221222222200B
...2343414114114144111112211120B
...2411221222211211221111122220B
...2341111111122222200020022000B
...2421211112121122022200000000B
...BBBBBBBBBBBBBBBBBBBBBBBBBBBBB
`);

  const body = layer(23, 58, 84, `
......................................VVVVVPVVVVVVVVPPVVVVPPP
...................................VVVNeNNNNNNNNNNNNNNNNNNdddPPP
..................................VeeeNNNNNNNNNNNNddNddddddddNNcf
..................................VeNeeNNNNNNNNNNNNNNNNNdNdddddcX
..................................VbeeeeeeQYYYQQQYYYaNNNNNNNNNddX
.................................VbbbQQQYQRSRRRRRSSSTYQYYYbbbeeeef
.................................PQQQSSSSRTZQQQZZUUUTRSSSUYYaeeeNX
...............................QQQSSSRUZQYYYaYYQQQZZZUUUZZRRUaNNdX
.............................QQSSSRUZQQYYWWWWWWWWWWWWWZQYQZZQQaddX
............................QSSRUZQQQWWWWNeNNNNNNNNNNNaWWWQQYQWdcXO
..........................QQSRUQYQWWWNNNNNNNddddddddddddddaWWWdccXwwx
.........................QSSRZYQWWeNNNNNNddddddddddcddcccdcdcccccXSSgwx
.......................QQSSUQYWWoVNddddddccccccccccccccccccccVcVVXgggggx
......................QSSRZYQWoooPccccccVVVVVVVVVVVVVVVVVVPVVPVVPXggggghxy
.....................QSSUQYWWoooofccccVVVVVVVVVVVPVPPPVPPPPPPPPPfXggghhghhy
....................QSSUQYWoooooooPcccVqVVVVVVVVVVVVPVPPPPVPPPPPXgggggghhhhy
...................QSSUYYWooooooooqqqqqmqqqqqqqHVVVVVPVVPPPPPPPPXgggggghhhhiy
..................QSSUYYWooooooqqqtrtttmlllllttmqqHccccccccVVVVVXggggghhhhiiy
..................YSUYYWnooooqqtrrtllmmsssssmmmlrrmqHVVVVVVVVXXXggggghhhhiiiix
.................QSRQYWooooqutrtlllllmPssssmmmmlllltsqHXXXXXXSSSgggggghhhhiiiiy
................YSSQYWnoouqtrtlllllVVVePPfsmmlllllmmllsHSSSSSgSgggggghhhhiiiiij
................YSUYWoooqtrtllkkllVbbbeeeNPmllllllmmssuuHSSSSSSgggghhhhhhhhiiiiy
...............QSTQQWnoqrrtllkkllVbbeeYdNNcflllllmmmsuquISSSSSSgggggghhhhhiiiiwj
..............YRSQYWnnurtllkkllllPbeQQTYacPXlllllmssuuuquISSSSSggggghhhhhiiiiwwwy
..............YSZYWnnurrtkkklllllVbeQSTUWVPXOOKOOOOuuqqquISSSSSgggghhhhhhhiiiwwxj
..............YSQQWnqrrtkkllllllPeeYUTTUQWPfXJJJKJKOLquuquISSSSSgggghhhhhhiiiwwxj
.............YRRQWnqrrkklllllllllPbNYUUZWPXXJKKKKKKKKLqqqHISggSgghghghhhhiiiiwwwwy
.............YSZQWqrrkklllllllllmPNdaWQWWfXXJJJKKKKOKMqqHHISgSgggghgghhhhiiiiiwwxj
.............aZQQWqrkktllllllllKKfdVPcWfPXfXnJJJKKKKKKLHHIISSSSggggghhhhiiiiwiwwxy
..............aWWqrrktllllllllKooofPVVPffXXnnJJJJJKOKOMqHHISgSSggggghhhhYiiiwwwwwxy
..............KnqtrklllllllllKpoooofXXPXXXnnnJJJJJKOOOMHHHIIgSSgggghhhhSTaiiiwwwxxj
..............OnqrkkllllllllKpqqqqHonoXonnnnnnnJJJKKOOMIIIIgggggghhhhhYTTUWiiwwwxyj
..............KqrrkllllllllKooqrrsInooonnnnnnnnJJJJKOMMIIIIgggggghhhhhhaZWiiiwwwxyj
..............OqrktlllllllKpoqttsHIonoqqqqHnnnJJJJJKMIIIIIIggggghhhhhhhiWiiiwwwwxyj
..............qtkklllllllKpoqtrmqIIoooqrruInnnnJJJKMHIIIIIggggggghhhhhhhiiiiwwwxxyj
..............qrktllllllKpoqltmuHIIonqttsHInnnqqqqHIIIIIIIgggggghhhhhhihiiiwwwwwxyj
.............qrttllllllKpoqmtmsHIIooqtrmqHInnnqrrsIIIIIIIIgggggghhhhhhhhiiiiwwwwxyj
.............qrtllllllOpoqmlmsHIIooqltmuHHInnqrtsHIIIIIIISgggggghhhhhhhiiiiiiwwxxyjM
............qttlllllllOpoqlmsqIIkoqmtmsHIInnqtrmqHIIIIIIIggggggghhhhhhhhiiiwwwwxxxyj
............qrlllllllKooqmlsuHIkkqmlmsqIInnqltmuHIIIIIIIgggggggghhhhhiiiiiiwwwwxxyj
............qrllllllKooqmmsuqHkkoqlmsqHInnqmtmsHIIIIIIIIgggggggghhhhhhiiiiiwwwwxxyj
...........qttllllllOoqlmuuqHkknqmlsuHInnqmlmsqIIIIIIIIggggggggghhhhhhiiiiiwwwwxxyj
...........qrllllllKoqlmuqqHkknqmmsuqHInnqlmsqHIIIIIIIgggggggggghhhhhhhiiiiiwwwwxyj
...........qrlllllKonqtsqqqkknqlmuuqHInnqmlsuHIIIIIIIggggggggggghhhhhhiiiiiiwwxxxyj
..........qttlllllKnqlmqHHIknqlmuuqqInnqmmsuqHIIIIIIgggggggggggghhhhihiiiiwiwwwxxyj
..........qrlllllKoqtluHHqInnqtsqqqInnqlmuuqHIIIIIIIggggggggggghhhhhiiiiiiwwwwwxxyj
..........qtmmmmmKqtluHHHInnqlmqHHIJnqlmuqqqIIIIIIghggggggggggghhhhhhhiiiwwwwwxxxyj
..........qtlllmOqltuHIHInnqtluHHqIJJqtsqqqIIIIIIghhgggggggghhghhhihiiiiiiwwwwxxxyj
.........qttlllOJqtsqIIInnqtluHHHIMMqlmqHqIIIIIIhhgghgggggggggghhhiiiiiiiiwwwxxxyj
.........qtmllmOJqtqIIInJqltuHIHIqHqtluHHqIIIIIhhhhgggggggggghghhhhhiiiiiwiwwwwxxj
.........HtmmmOKKHuIIIJJJqtsqIIIqHqtluHHHIIIIyhhhhhgghggghggggghhhhhYiiiiwwwwwxxyj
.........qtmmmOKOIIIIIKKMqtqIIIHHqltuHIHIIIInnxghhgggggghgggghghhhhSTaiiiwwwwwxxj
.........HtmmOKKKOOOOMMMHquIIIqHHqtsqIIIIInnJnxhhhhhhgghggggghhhhhYTUZWiiwwwwwwxj
.........qtmlKOOOOMMMIIIHIIIIIqHHqtqIIIInnnnnnxhhhhgghhghggggghhhhhaUWiiiiwwwwxxj
........qlllOKOMMMIIIIIHHqqqqqqHIHuIIInnJnJJnJnxhhhghhhggghhghhhhhhiWiiiwwwwwxxj
........HtmmLMMHHIIIIIHHHqqqqHHIIHIIIInnJJJJnnJyhhhhhhhhhgghhhhhhhiiiiiiwiwwwxxj
........qtmmuHHIIIIIIIHHqqqqHIIIJJJJJnJnnJJJJJJJxhhhhhhghhhhhhhhhhiiiiiiiwwwwxj
........qtmuHHIIIIIIIIHHqIIIIJJJJJJJJJJJJJJJJJJJyhhhhghhhhhhhhhhhhiiiiiiiwwwwxj
........HtuqHHIIIIIIIIIIIKJJJJJJJJJJJJJJJJJJJJJJJyhhhhhghhhhhhhhhhiiiiiiiwwwxj
........quHHHIIIIIIIIOLKKKKJJJJJJJJJJJJJJJJJJJJJJJxhghhhhhhhhhhhihiiiiiiwwwxj
.......OHIIIIIIsssuIOOKLKKJJKJJJJJJJJJJJJJJJJJJJJJyhhhhhhhhhhhhhhiihiiiiwwwxj
.......qlmmmmmsssuILOOKKMMKKJJKJJJJJJJJJJJJJJJJJKJJyhhhhhghhhhhhhhiiiiiiiwwj
......qmmmmmmssssILOOKKKKKLKKKKKKKJKJJKJKJJJJJKKJKKKyhhhhhhhhhhhihiiiiiwwwj
.....qmmmmmsssssuIOOOKKKKKOLKKKKKKKJJJKKKKJKJKJKKJKKKyjhhhhhhhhhhihiiiiwjj
....qmmmmssssssuILOOKKKKKKOOLMKKKKKKKKKKKKKKKKKKKKKKKKKyhhhhhhhihhhiiwwj
....qmmsssssssuILOOOKKKKOOLLMNLMKOKKKKKKKKKKKKKKKKKKKKKKjjhhiiihiiiiwjj
...qmssssssuusILLOOKKKKKOOMMPNQQLMKOOKKKKKKKKKKKKKKKKKOOJJjjjjjijjjjj
..qmsuuuuuIIIIILLOOKKKKOMM..PQRSTUMMMOOOKKOKKKKKKKOKOJJJKKOKMMMjaX
.qsuuIIIIIKLMLLOOOKKKOOM....VQRSTUUWXLMMOOOOOOOOKKKKKKKKKMMMSTTUWX
HIIIIpooJOLLLLLOOKKOKMM.....YUTTUUUQW...LMMMMMMMKMMMMMMMMYTTTUUUQW
..KpponKOLLLLLLOOKKMM.......PYUUUUZWX...........M........PYUTUUQWX
..OvoJKOLLLLLLOOOKM.........PaUZUZQWX....................PaZZZZQWX
.OpoJOOLLLLLLOOOMM..........PNaWQWWVX....................VNWWQWWcX
.OnOOLLLMLLLLOMM............PNbNWcPcX....................PNbNWcPcX
LMMMMMMMMMMMMM..............PNbNdcPVX....................VNbNdcVcX
............................VNeNdcPVX....................PNeNdcPcX
............................PNbNdcPVX....................PNeedcPVX
............................PNbNdcPcX....................VNbNdcPcX
...........................VVVPVVVVVPVPVVVP.............VVVVPVVVVVPPVPPP
........................VVVeNNNNNNNNNNNNNNdPVP.......VVVeeNNeNNNNNNNNNNdPVP
.......................VbbbeeeeeeeeeeeeeeNNeeNf.....VbbbeeeeeeeeeeeeeeNNeeNf
.......................PbbbbbbbbbbbbbbeeeeeeeNX.....VbbbbbbbbbbbbbbbbbeeeeNX
.......................VeeeeNNNNNNNNNNNNNNddddX.....VeeeeeNNNNNNNNNNNNNdddcX
.......................PeNNdNdNNdddddddddddcdcX.....VeNNdNNdddddddddddddcccX
.......................PdccccVcVVcVVVVVVVVVVVPX.....VdccccVcccVVVVVVVVVVVVPX
.......................fcVVVVVVVVVVVVVPPPPPPPPX.....PcVVVVVVVVVVVVPPVPPPPPPX
........................fXXdccccccccVcVcVVVXXX.......fXXdccccccVcVVccVVVXXX
...........................XXXXXXXXXXXXXXXX.............fXXXXXXXXXXXXXXX
`);

  const key = layer(13, 51, 34, `
.........VPVVVVVVP
.......VVbbbbbbbecPf
......VbbbbbbbbbddNdf
.....VbbbbbNddddccddNf
....VbbbbNcVVVVVVVcdNNf
...VebbbdVPVPPVPPVdNNNdf
..VebbbNVVPPPXVPPcdNNddcf
..VbbbNVVPPXX.fXVcddddcVX
.VNebNVVVPX.....fddddccVcf
.VbbbcVVPX.......fdddcccVX
VNebNcVPX.........fdddccVVf
VbebdcVX...........PedccVPX
PebbdcVX...........PeddVPfX
PbbNcVPX...........PNdcVPfX
VbbNVVPX...........fcdcVPfX
PbbNVPX.............fedVffX
PbbNcVX.............PedVffX
PbbdcVX.............PedVffX
Pbedccdf...........PNNdVPPX
PbedccVX...........PedcPPPX
PbNdcVPX...........PedcPPPX
PeNdccVX...........PedcPPPX
fddddcVcf.........PeNdVfPPX
.PdddccVVf.......PeedcPfPX
.fdddccVVcf.P...PeeddPfPPX
..PddVVVVVPVNPVPeeNdVffPX
..fdcVVVVNeNdNNdPPdVXfPPX
...fcVVNeeeNNNNdccfXXfPXPPPPPf
....fVPeebbeQNNddcXXffXNNNNNddPP
.....VNNebQQTYYdddcfXXeeeeeNeeNNf
.....VNNeQSSTTUaddVXXbbbbbbeeeeef
.....PNNNYRSTUUWdcVXNNNNNNNddddddf
....PdNdYUTTTUUQWccPXddddddddccccX
.....PNNNYUUUUZWccVXVVVVVVVVVVVPX
.....PdddaUZZZQWccVXfVVPVPPPPPfPX
.....fddddaWQWWccVPXNfVVVcVVVVXX
....VbPcdcccWccccVXdNNfXXXXXXX
...VebfccccccccVVVXNNNdf
..VNbbbfXVVVcVPPXXdNNddcf
..VbbbNVVfXXPXXXVcddddccX
.VNebNVVVPX.X...fddddccVcf
.VbbbcVVPX.......fdddccVVX
VNebNcVPX.........fdddcVVVf
PbNbdcVX...........PedccVPX
VebbdcVf...........PeddVPfX
PbbNcVPf...........PNdcVPfX
PbbNVVPX...........fcdcVPfX
VbbNVVX.............PedVPfX
PbbdcVX.............PedVffX
PbbdcVX.............PedVffX
Pbedcccf...........PeedPPPX
PbedccVX...........PedcPPPX
PbNdcVVX...........PedcPPPX
PeNdccVX...........PedcPPPX
fdddccVVf.........VeNdVfPPX
.PdddccVVf.......PeNdcfPPX
.fdddccVVcf.....PeeNdPfPPX
..PddcVVccdPf.PPeeNdVffPX
..fdcVVVcdebdPebeNNVXfPPX
...fVVVVcdNNeeeNNdVXffPX
....fVVVcdddddNdcVXXffX
.....fVcccccccVVPfXfXX
......fccccVPPPPfXXXX
.......XXdVPfffffXXX
.........fXXXXXXXX
`);

  const head = layer(30, 12, 97, `
...................................z
...................................z
..................................+-*
......z..........................+/-:
.......zzz......................+//;;*
........z(z+zz.................+//-;((*
.........z///;+zz.............+//--;)):
.........*;;--//(z++z........+//---()+)*
..........*((----///(zz*....+//--/-)))+:
...........*(;;;---;;--)zzz+///-/-;)+++)*
............z((((;;---)(;-////----;)++)))*
............*()(((;((----;;-/-----()+))++:
.............*())((()))(------/--;(+))++++*...q
..............*)(()+)))(;----/--;;)))++uquuuuumuq]uuuH
...............z()++++)(;--//---;(()uqulll[]]]]][_[&msquq
...............*)++++)(;---/---;;uuull[[[[!kk!!!![[[]]&msqqq
................*+++)((;------;;ulll[]kkkk!!!!!!___[[[]]&mmsH
.................*+))(;;;-;--;uull[[%kkkkk!!!!!!!!__[@@&&&&&sqH
..................z;(;;;;;;;;ull][k%kkkk!kk!!!!!__@@@mmmmmmssssH
..................z/;-----;uulm[kkkkkkkkk!!!!!!!@@mlmmmmmmmmmsssqH
zzzzz+zz+zzz+z+zzz-/-//---ullm[kkkkkkkkkk!!k!!@@lllxmmmmmmmsmmssssH
.**;-//////---;--/---/--;ull][kkkkkkkkkkkkk!@@wwwwPhwwwwxxymmmsssssH
...*((------------------ulmm]%kkkkkkkkkkkk!@gVVVVVePPVVPhhhwxxsssssuH
....*)+))))++))(;-----(+ulm[%kkkkkkkkkkkk!@VVbbbbbebbeNcPfhhhixxsssuI
.....*:)+zzzzz+)((((()+ulm[kkkkkkkkkkkkk!@VbbbbeeeeONdcdeNfhhhiiysssuH
.......*:+**zzz+))))++ulm[kkkkkkkkkkkkk!@VbbbbeOOOOnOOOLNNNfhiiiixxssuH
.........*::+zz)))))+zulm[kkkkkkkkkkkk!@VebbbOOnnnnJ?JJJOLNdfhhhiiiysuI
............*::()++++ulm[kk!kkkkkkkkk!@VebbbKnonn???????JKLdcfhhiiiwyuuH
...............*:::)zul[k!!!kkkk!k!kk!VNeebKnnn???????]???KLccfhhiiiixuI
...................*umm[k!kkk!!k!k!k!@VbebOnnoo????[S[k[]]KKMcXiiiiiiiyuH
....................ul]k!!!!!k!!!!!!@VNeebKnno????SSSSSkk_&KMVVfhiiiiwjuI
....................ul]!!!!!!!!!!!!_@PbeeOnnn????SSSSSSS!!_&KLPXhhiiiwwyI
...................ulm[!!!!!!!!!!!!!@PbeeOnnn????[SSSSSk!!_@OMfXihiiiiwwyH
...................ul[!___!!!!!!!!_@gPbeeOnnn???]!kkSkk!!!_]@MfXhiiiiiiwjI
...................ql]____!_!____!_@gVbbeOnnn????]!!!!!!!_[@OMfXihiiiiwxjI
...................ql][[_________!_@PebeLJJn?????&!!!!!!__[@?LMPXiiiiiwwwy
...................u[_[[[________[@ggPbeNOJJJ?????&____[[[@?OMfXihiiiiwwxj
...................q][][]][QYY___[@ggPbeNOJJJ??????@@@[@@@??OMPXhiiiiiiwxj
..................qm][]][]QSTUa[[[@ggPbNNOJJJ?????????@?????LMPXiiiiiiwwxjI
...................q]]]]]]YTUUW][]@hgPeNNLKJJ???????????????LMPXVPiiiwwwxj
...................q&@@@@@aUUZW@@@@ghfddddLKKJ?????????????LMPPXeNPPiwwwwxj
...................qmmmmmmmWWWghhhhhhgPddcLKKKJ???????????OOMPXeeebbPPPwxj
...................ummmmmmmmlwhhhhghggfdcccLKKK??=======??OMPPXbbbbbbbbVPj
...................qmmmmmmmmmxhhhhhhhhhfccVVLKOKK???????LOMPPXbbbbbbbbbbbPVP
...................HssmmmmmmmwihhhhhhhhgfcVVVLMOOOOO?LLOMMffXbeeeeeeeeeNebbbPPf
....................qmsmmmmmmxiihhhhhhhhhfVVVccMMMMLMMMMXffXPeeeeeNeNNNNNNNbbbbPP
....................qsmmmmmmmmxhihhhhhhhhhfVVccVVPPMPffXXfXi6eeeeeNNNNNNNNNNNNbbbPPf
....................HssmssmmmmwihihhhhhhhhhfXdVVPPPfffXXXXiiP6822222NNNNNNNNNdNNdbbbPf
.....................qsssmsmmmyiiihhhhhhhhhhhfXXXXPXXXXXiiiiV8DDEED22222222ddddddddbbbbPf
.....................HssssmmmmmyiQYYiihhhhhhhhhhhiXiiiiiiiiiP8DDDDDDEEEEEED22222222cccbbVPf
......................qssssmsmmsQSTUaiihhhiihiihhhihiiiiiiiiP6CDDDDDDDDEEDEEEEEEDD222222222fff
......................HsssssmssmYTTUWiiiiihhhhhhiiiiiiiiiiiiP6CCDCDDDDDDDDDDDDDDDCCCCCCAAG22222GG
.......................HssssssssaUUZWiiiiiihhiiiiiiiiiiiiwiwPd6DCCCCCCDDCDDDDDCCCCAAA9999G9
........................qssssssssWWWiiiiiiiiiiiiiiiiiiiiiiwwPd6DCCCCCCCCCCCCCACA99999
........................qusssssssssywwwwiiiiiiiQYYiiwwiiwwwwfX6CCCCCAACCCC999999
.........................HuussssssssyjwwwiwiiiQSTUawiwwwwwwwwx6CAAAA999999
..........................HuusssssssssywwwwwwwYTTUWwwwwwwwwwwxG99999
...........................HIuusuusssssyjwxxwwaUUZWwwwwwwxxxyyjjII
.............................HuquusssuussyjjwxxaWWxwxxxxxxyjjjuI
..............................HIuuuussuusuusyjjjjjjyjjjjjjjuuII
................................HuqquuuuuuuuuuuuuuujuuqusuqqI
.................................HIIuqquuuuuuuuquuuusuuuuIII
....................................HIIqqqqqqqqqquuuuuIII
.......................................IIIIIIIuIIIIIII
..............................................I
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

  const {cos, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const k=t%20,peck=pulse(k,6,9,10,14),recoil=pulse(k,0,5,6,9);
    place(post);place(body);
    place(key,0,0,0,25,83,1,.21+.79*abs(cos(t*pi/20)));
    place(head,-round(15*(1-peck)),-round(4*peck),.18*peck-.14*recoil,68,75);
    if(k>=9)for(let i=0;i<3;i++){
     const u=k-9,x=124-round(u*(2.6+.73*i)),y=68-round((4+2*i)*u-.72*u*u);
     line(x,y,x+4,y+2*i-2,5,0xff293e86);line(x,y-1,x+4,y+2*i-3,3,0xff62bdfd);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return woodpeckerbot_hi;
},
function(){
const porcupine_hi = (() => {
  // 森のヤマアラシ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "602929 803b29 a3532b 431e2d 271526 bf6a33 d48e55 b56b46 ffd895 ffe8b8 efb76d 965040 6c3343 d5864e f8b777 652d2b e2984c 451d2b c17136 a3502a 271226 863e29 100e1c ffffff 63c9f2 be592a 9a4126 fdbd62 ffd98b ef9b43 db7a2e 72302b 481929 292136 393047 807e93 1c1729 a8aac0 625e72 dbe7f2 48445a f8fcff a4afd1 97a5c2 e0ecfc c2d3e9 3e3652 8984a6 202c4b 171c37 101124 708daf 526b90 394f75 2b3b60".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrs";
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

  const belly = layer(39, 53, 103, `
......................................00110030
...................................130D55255523000003
................................000DD5252225255DD25551103
..............................11DDD5D555555D222222525DDD2004
...........................130255DD5D525555D525525555552225203
.........................1155555DDDD5255DD5555555255555252255214
.......................105552555555D55DDDD5555555DD225222255552103
.....................01ED55D555ED555555D5DD552525D5D210202225251223
....................0ED5D5555DDED55555D5552525201011155D5000000112200
..................10ED5DD2D555DDD52555DDD552111ED5D555DDEEEEDD51110524
.................0DED5D5255DDDD55DDDDDE53511DDD5DD555511DD5DD55DEE50324
................055D5D55DDDDEDDD0011011022DD5D5D5555D111DDDD5DDDEEDDD033
..............00EDDDD55555DD000125555D551DDDDDDDDDDDE11ED5DD5DEDDDD555500
.............05EDD5D5DDD5110D52225D5DD20D2D55DD5D5DD11DDDDDD5DDEDDDD5DEDD3
............1DD55D55555105D5252555DDD525D55DD5DD11111DEEDDEDDEEE5D5D5DDED500
...........15555DD55D015D55D25255D5521555DDED1111EEEEEED55D22EDE55DD5ED5DD553
..........1D5D5D5DDD15D55D52555D5D5551525DDEDDDDDDEEDEDEDD202EDED5D5DDED555553
..........1D55DD5D115D5DDDD552DDDD5515D55EDDD5DDDEDEDEDD101D000DDD5DDDEDD555DD0
.........0D5D5DDD05D55D55D5DD55D55D15555DE55D5DDDEDEDD11DDDDD5500DEDDDDD55DD5553
........1555D5D0055DD5555525DDD5D55052D5DDDDD5DEDDDE51DDDDDD555523EDDE5D5D55D5D23
.......0D5DDDD0552DDDDD5D55DDED55551555DDDDDDDEEED2221DDDDDFD55524EDD5DDDDDD5D5523
.......0D555D05525555D5D255DDD55D51DD5EDD555EDDEDDD51DDDDFFGFH55523D5D5DD5DDD555520
......1D5D5D0522D5DED5D255D5DD55250DDEDD5555DEEDDDD1DDDDFGGIIJK52213D55D55DD5552553
......1555DD15555DDD5555D55ED555251D5DDDD5DDEEEDDDD0DDDFGIIDIJLH52145D5DDE5D255525D3
.....0DDDD50D55D5D5DD5555DDDD522D0DDDEDD5EDEDEEDDDD1DDFIIIDDJJLFK2145D5DDDD555555D520
.....0D5DD1525D55DDD555555EDD55550DDDDDDDDEDEDEDDDD0DDFIIDDIJJLFK214511D55D555D5DDD54
....0D55505555D55DD5DDDDDDD5D25551DDD5DDDEEEEDD555E0DDFIDDIJJLLFK213111DDD5D55DDD25253
....0D55515555DDDD5D5DDDDD5D5D5DD1DDD55DEEDDEDD5DE05D5FIDIIIJLFHK211415DD2255555D52253
...155D2025DDDD55255D5DDDD525555D155DDDDDDDDDDD5EDD0DHJJDDIJLLFFKK141DD555D55DDD5225553
...055551525D5555555DDD55D5555DDD0D5DDEDEDD5DDDDEDE0D5FIJDIJLLFHK214DDDD55D5D1552225253
...0525125555DD5555DDDDD55555DDD05255DEDDD55D5DEEED055HIJDJJJLFHK204D5D55511150325525D53
..155550D5D5DDD5555D5D55D555D55553255DED5D5555EDDDD055FJJJJJLFFHK10455551152243403555553
..0D250555D5DD5D2DDD5555DD5DD5555322DDDD5DDD5DDDEE5325KJJJJJLLFHK1045551D5214525333352220
..0D5215D555D555DDDDDD555DDDD5552D1EDE555DD5DDDDDD5D322KJJJLLLHK1045D5502244DHHHHMH342224
..12551D555D5525DD5D5555DD5DD5555505DD55555DDEED22222022KJLLFFK104DD5D534455HHHMMMMMH2214
.02523555DD52DDDDDD5D5D55DDD55552D055D55555DD2222DDDD3112KKLKK100455D5DD555HHHMMMMMNMH2550
.052205525555555D55D255DDDD5D5555D515DD55DD5D5D5D5DDED34111K100445DD5DDDD5HHHMMMMMNNNMH224
.02250D555552D5D5D5255D5D5555255555055555EEDD5DDD5EEE5DD3440444555D55DDD5DHHHMMMMNNNNNH2144
.352505552552555D5222DD55D55552D55D3525DDDE555555DEEE5D55554DDDD52DDDD5555HHHMMMMMNNNMH2253
.055505222555DD552555DD5555255DD5D551D55E5D55DD5EDDDD555555DD55525DDDD555HHHMMMMMMMNMMMH2244
.0525352255DDDD252555D55552525555522055D5DDD5DDDDD55555D5DD5DD5D1155D55225HHHMMMMMMMMMH52144
.0525122555DDD5525D55DDD55255D5D5555355DD5555555DDDDD55DDDDD555111D5555225HHHMMMMMMMMMH222143
.05532125555252255555555255555D5552220E55D55DDDED55D5D55DDDDD52115DD52525DHHHMMMMMMMMMH121123
35552022555222255D555D5222D5D522222250DD52D55DDDDD5255DDDDD25211D5D55555555HHHMMMOOMMH12221113
021220225D5522225555525552D55555222253D55555DDDD5D25555D5511111D5D55255555D2HHHMMMMMH1212121210
1221112225522222555D55525D52D5225255D50D55555DDD5522DD511112555D5555222555522HHHHMHH222122521013
311110552522525255555222555522225252223555DDDD5D2555DD55225555555225222555222225H2221122222110003
11012055222225555525222225522225552522052D55DD55255D555555555DDD522529995221222522PPPPPPPPPPPPQ003
0100131221152255222522225552222252251120D5DD5D522555DD522555D555522225D99992225PPPRSSRSRSSRRRRTQPQ0
011023222121552552122555522112255555212122D5225522552521555DD52222225D522119999SSSRRRRRRRRRRTTTTTUPPQ
.01112322122225222225525221251225222122355D5252125252255255222222252252222PPTRS9999RSSRRRRRRRTTTTUTUPQQ
.3011230022225222121255252221222552121220522222225222555225555222252521222QTTRRRRRR9999RRRRRRRTTTTUUPPW
..301131125251121222552522222555522111223525122222222552DD5522222222511122QRRRRRRRRSSR999RRRRTRTTTUUUPW
..3100131252222212252522122252212122122232252222221155255522212225999999999999RRRRRRRRRRRRRRTTTTTTUUPPW
...03003121222221255221212122212111222511022212255555255525212255222212122PRT999999999999RRRRTTTTTUUPQW
...30300012212221225212122122122122221121322255550221225521112225221222111QRTRRRRRRRRRRRRRRRTTTTUUUUUQW
....3000011110112222221122222212212522211012212144222252211115252111011212PRTTRTRRRR99999RTTTTTTUUUPPQW
....4301101101112222111111221112222111201102211401422252211115552102122222PT999999999TTTTTTTTUTUUHHPPVW
.....01004101112222211112221122212222001010221400113512121112212201999999999UTTTTTTHHHTTTTTTTTHHHPPPQVW
.....301303011112121001222112021211210011130040000104111112121199999121100VVPUUUTTTTTTHHHTUHHHUUPPQQVVW
......3303331221011111222111211112100100112340100111110102222110111121100001VWUPUUUTTUUTHHHUPPPQWWWWWWW
......433330312010101222211101212111100111031000110030041121101010011110000100VVPPPUUUPPPWWWWWWW
.......3330031101100122101101112110001111111010000000033320000031111110000111103VWWWWWWWW4444444
.......40310030103111110111112000011111211000001000333030444444401000333010103343303344444444444
........003003403311101010110110130011110030001100333333303343434444440330000343334334444444
........401143434310010000011110000011013300001003304030334443344434444444433444444444444
.........30033443400110030110000301101003001000333433330343434444444444444444444444444
.........334444444340030011111330001011330000013433433343344444444444444444444444114
.........3444444444433433010030301001333333003333430333444444334444444444444442222104
.....................3403000333330000303003003344300444444444444444444444445522222104
.......................44043303030333033330034443343444444444444444444455522522221104
.........................3444340033333430333343343334444.......02255555555222222211134
..........................354444034444333343444444444...........302252225522222111104
.....................1000050000344444444344444444...........0000150000322222222111034
....................155555255521322667764667034............05555555552132767667667034
..................0155555555222210368868968874...........1055555552222220388789688B4
.................0555555555555222114A8BA8BA8B4..........05555555555522221138BAA7A8C4
.................1555555555522222114BA8BA8BAAB..........0555555555522222114AABAAB6AB
................055555555555222221114BCCBCCBCB.........055555555555522221104BCBCBBCB
................05555555555555222110444BB4BB.BB........0555555555525222111044BB4BB.BB
................052555555552522221104...C..C..C........055555555555222221104..C..C..C
...............02255555552522222211034................02225555555552222111034
................052522552522222111104..................352255525522222111034
................022222222222222111034..................022222222222222111034
................312222222667667677034..................322222222667667667034
.................01222222689688688B4....................02122222688788788B4
.................31112111BA8BA87A8B4....................311111117A87AA7A8B4
..................44111111B6ABAABA8B.....................44111111B6ABAABA8B
....................4000000BCCBCCBCB.......................4000000BCCBCCBCB
.....................44444344BB4BB.BB.......................44444344CB4CB.BB
..........................4...C..C..C............................4...C..C..C
`);

  const muzzle = layer(128, 98, 19, `
.........X
.....YYYYZYXXa
...YYZbbZZZZZcXX
..YZbdddbZZcccceX
.YZdddddddZZccceea
.YZZZdddZZZccceeYM
.YZZZZZZZZccccceYM
XccZZZZZZZcccMMMeXM
.XZcccZZccccMMMMMM
.XcccccccccceMMMXM
.aecccccceeceeYYXM
..aeeceeeeeeeYXXM
...aMeYYYeYYXXMM
.....MMMMXMMMM
.........M
`);

  const spine = layer(-7, -59, 15, `
.......a
.......f
......Xf
......Xf
......af
......afa
......XfM
......XfM
.....XZfM
.....XZfM
.....XcfM
.....Xggg
.....ghNN
.....Nhff
....ffhff
....ffhii
....iihii
....iihii
....ijhjj
....ikhkk
...kkZhcca
...XZZhceM
...XZhceeM
...aZhceeM
...XZhceYM
...XZhceeM
...XZhceYM
...XZhceeM
...XZhceYM
..XZchcceeM
..XZchceeeM
..XZchcceYM
..XZchceeYM
..XZchceeYM
..agghgllgl
..gNNhNNNfN
..NNNhfffff
.NNfNhffffff
.ffNfhfffffi
.ffffhffffii
.ffffhfiiiij
.iiiihiiiijj
.iiiihiiijjj
.iiiihiiiijj
.iiijhijjjjk
.jkkhhkkkkkYM
.kcchcceeeYXM
.XcchcceeYYXM
.XcchcceeYYXM
XccchcceeYYXM
accchcceeeYYXM
XccchcceeYYYaM
XccchcceeeYXXM
accchcceeYYXaM
accchceeeYYYXM
XccchcceeeYYaM
XccchcceeYYYXaM
XccchcceeYYYXaM
XccchcceYeYXXaM
XceehcceYYYYXaM
XcccccceeYYXXaM
acccccceeYYYXaM
XceeccceYYYXXaM
XcceeceeYYYXXaM
XeecceeYeYYXaMM
aeeeeeeYYYYXaaM
.aeeeeeeYYXXaM
.aeYeeeYYYYaaM
..MMeYYYYXXMM
....MMMMMMM
`);

  const short = layer(-7, -50, 15, `
.......m
.......f
......mf
......mf
......nf
......mfo
......mfo
.....mpfo
.....mpfo
.....lgfl
.....NhfN
.....Nhff
....ffhff
....ffhii
....iihii
....iihii
....ihhjj
...kkhkkkk
...mphqrro
...mphqrso
...mphqqro
...mphqrso
...mphqqro
...mphqrro
...mphqqro
..mpphqrrro
..mpqhqqrso
..mpqhqrrso
..glghglgll
..NNNhNNNNN
..NfNhfNfff
..NNNhfffff
.NNNNhffffff
.ffffhfffiii
.fffihfiiiii
.iiiihiiiiij
.iiihhiiijjj
.iiihiiiiijjg
.iijhjijjjjkk
.ikkhkkkkkkmo
.kqqhqqrrssmo
.mqqhqqrrrsmo
.mpqhqqrrssmo
mqqqhqqqrrssmo
nqqqhqqrrssmmo
nqqqhqqrrsssmo
mqqqhqqrrrsmno
mqqqhqqrrsssno
mqqqhqqrrrssmmo
mqqqhqqrrrsmmno
mqrqhqqrssssmno
mqqqqqqrrssmmno
nqqqqqqrrsssmno
mqrrqqqrrssmmno
mqqrrqrrsssmmno
mrrqqrrsrssmnoo
nrrrrrrssssmnno
.nrrrrrrsssmno
.nrsrrrssssnno
..oorssssmmoo
....ooooooo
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

  const {sin, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const fan=pulse(t,15,24,34,60),sniff=round(3*sin(t*pi/4)*pulse(t,0,3,12,17));
    for(let j=0;j<10;j++){
     const f=j/9;
     place(spine,round(70+22*f),round(101-31*f),-1.65+.8*f+fan*(f*1.14-.09),0,0);
    }
    place(belly);
    for(let j=0;j<7;j++){
     const f=j/6;
     place(short,round(66+15*f),round(101-23*f),-1.92+f*.91+fan*.74*f,0,0);
    }
    for(let j=0;j<5;j++){
     const f=j/4;
     place(spine,round(72+10*f),round(115-18*f),-2.03+f*.76+fan*.38*f,0,0,.8,.64);
    }
    place(muzzle,abs(sniff),sniff);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return porcupine_hi;
},
function(){
const masquerade_hi = (() => {
  // 舞踏会の仮面　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "62e4d2 0e7d8e 0b5b73 10363a 31c2be 159fa6 a4f8da 10415a 0f223e e6fff5 ce771e 843728 ffffe3 532136 ffc438 eca02b a95520 fff29a ffdc66 9c1831 c52633 fc5046 6f1232 ff795b 420f2b ffaa85 ffd6d0 fff0d5 e8363b ffaeb7 fff6e8 5e2c94 422162 ce9bff b479f7 25163f 7c3ec0 eac9ff fdf8ff 9458e5".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcd";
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

  const feather = layer(13, 13, 48, `
.....00
.....200
......200111111121121112
...221133004444444040004212
....1004333055444444444400422
....100446630044444444444444427
....2200456633040044044404444447
....24200447663000400004404444447
....1442200076630004400044444444527..27
....1455770047663000000044040444578828
....14004722007663700000004444588..17
....142000257007663700000044448...157
.2..144200075200766320000040044221418121222
..11444420007527076652222000444010582277518
..14544007700755707635544420000164282755518
..25444000220075527663155544401602185855517
...20047002520075557663111555166128484555557
...24404700755707555763781121294228185555518
...74400010075570711566328881961718282777517
....20400240075570815563442269422878575515117
....10000075207552781166354294121828188885118
22110007000752075557788633575172182888...7888
.24040402000757075157006632172728781827
..7444400100075707155222633817887287817777
...74400075000752071555566316942787848457....44
....20000075700255771111163294172878185557..44
....70002007520755577881163341771828785555744
.....740220075207515700881637172878282255544
......20072007570715522227633888728785177447.44
.......700270075207155554566390272880285445144
........00022002557811115546341778781854451447
........200075075557888111563377287878445544117
........7200025075157007811633778787844254411448
....2....72007550711522227886388778844124477448
.....222..7200755071555545216332728442844114428
......7420172007557711111542663778744844884428
.......74200250025577881115766372878744..448844
........7220425075557448811276338782441244..44
.........272075507555222288816332784465447744
.........74220755071555545226663778442448.44
..........747707557711151552966388885445744..44
...........7422025577881115745633888441144..44
............275225157448811171633784451447.44
............74757751522228881766388445441844
.............742577155555521696637878441144
..............27552711111542906633884411448
..............747557888111574526338441144278
...............7525574478121717633844144128
................275152227888178663811441228
................747155555221690663814411278
.................25711111542905663344122278
.................75578811557452663344222278
..................755558812171786331222278
...................75555188817886631222288
...................75555511178886632222788
....................2511551111116632227788
....................7111111111116632278888
.....................211111111216633788888
.....................71111112222663388
......................21111222283633
......................722228888.3333
.......................8888.....3333
................................3333
.................................333
.................................333
.................................333
`);

  const jewel = layer(111, 89, 28, `
.............AAB
.............ACD
.............AED
.............AED
.............AFD
.............AAG
............ACHEG
...........AHCIIEB
...........GIIIEFD
...........BEEEEFD
............BEFFD
.............DDD
.............GED
.............GAG
............ACHEG
...........GHCGIEB
...........AHIGEFD
...........BEAHGFD
............ACJEG
............GCJEFB
...........ACKLMAB
..........ACCKNLMAB
..........ACKNNLOAFB
.........ACKPNNLNMFEB
.........GCKPNQNLMFED
........ACKRPNNNLLJEIB
.......ACCJRPQNNNNLMED
.......GCKRRPQNNNLLOEEB
......ACCKRRQNNNNNLLMFB
......ACKRRRQNNNLLLLOFFB
.....ACCKRRQQNNNNLLLLMAD
.....ACKPPRQNNNNLLLLSOAFB
....ACCKPPQQNNNNNLLLLSMAD
....ACJNNNQQNNNNNLLLLSOAFB
...ACCKNNQQQNNNLLLLLLSOAGD
...ACKNNNTNNNNLLLLLLSSSMGD
..ACCJNNQTNNNNLLLLLLSSKOGAB
..GCHJNNNUNNNNLLLLLLSSKOGGD
..ACKNLTUUUTNNLLLLLSSSSKMBD
.GCCJNLNNUNNNNLLLLLSSSKJOBD
.GCHJLLNNTNNNNLLLLLSSKKJOGD
.GCHJLNNNTNNNNLLLLSSSSKKKOFB
.GCIKNNNNNNNNNLLLLSSSSKJOAAD
.ACJSSLNNNNNNNLLSSSSSKKKOAAD
GHHIJLSLNNNNNNLSSSSSSKKKOAAD
.GCIJSSSSNNNNNSSSSSSKKKKOAAD
.GCIJSSSSSLNNNSSSSSKKKSJOAGD
.GCIJKSSSSSSNNSSSSSKKSKJOAD
.GIEJKKKSSSSSSSSSSKKJKJOAAD
.BEEEMKKSSSSSSSSSKKKSKJOAGD
..GEEAMKKKKSKKSKKKKSKMOGGD
..BEFAAMJJKKKKKKKKKKJOOGGD
...BFAGGMOKJJJJJJKKJOBBGD
....BGBGAFOOOOOOOOOOBBDD
.....BDAAFFAGGGGBBDDBD
.......BDEAGBBBBBDDDD
.........BDDDDDDDD
`);

  const mask = layer(15, 55, 131, `
..................................................................................................................................B
.................................................................................................................................G
G...............................................................................................................................GB
.G.............................................................................................................................AFB
.GG..........................................................................................................................GAIAD
.GCAG.......................................................................................................................AHCFD
.ACCIAG....................................................................................................................GHHFGD
.GIHCCIG.................................................................................................................AGHHEAGD
..GCVHIIAG.....G...................................................................................................G...GGHCHIFWGD
..GCHVIHCIAG...G...................................................................................................G.AGHCHIIEWGD
..ACHVVIIHHEAAAHG.................................................................................................AHBHCHIIIEVWGD
..AHIVXVIIEIHIIIII..............................................................................................AIIIIIIIIIVVYZGD
..GIIVYYaVEIICCIFAII.........................................................................................GGIICCIFAIIaVbXZGBD
...GCVYXXYIICCHGFFFIIAG..................................................................................GGAGHIICCHGAAFIIcbdZGD
...GCIVXXIYAAAAIAABDHIEAAAAAG........AGAAAAAAAAGG................G...............AGAGAGAGGGGGGAGGGGGGGAGACCCCIIAAAAIGABBcIYaZGD
...GCIaXIIAAHHHIIIEBGIICCCCCIAAAAAAAACCCCCCCCCCCEAAG.............G............AAAICCCCCCCCCCCCCCCCCCCCCCCCIIIIAAIHHIIIEGGIIaZBD
...GCIaXICAHHCHJEEEFBFIIHHHHCCCCCCCCCCCHHHHHHHHIHCCEAGG.........AHB.........AAIHHHIIIIIHHHHHHHCHHHHHHHHIHHVVICAIHCHJIEEFBFIZGBD
...AIEVIICGIHKKPJJEFDFIIHHHHHHCCCCHHCCCVHHHHHHIIIIIHCCEB.......ACHEG......AAIHHIIIaaVVVVaaaVVaVaVVVVVVVVVacIICGIHJKNJMEFDFIIBD
...GFEAICHGIIJRNLOEADFFIBaaaaaaVaVaaaaabaVaaaaVIIIIIIIEEGG....ACCIEFB....AIHIIIVVabbbbbbXXbbbbbbbbbbbbbbbbAICHAIIJRNLMEFDFFIBD
....GGCIIGEIJLNNLKOFADAIBBDbbbbbbbbbbbcbbbbbbbXaVaVIIEEHCEG..ACCHIFAFB.AGIIIIaabbbbXXXXXXXXXXXXXXXXXbXXXGBCIIGEEJLNLLKOFADGIBBD
....AHBIFFGIIJLLSOFADBBIDXXbXXbbXXXXXXXXXXbbbXbbbbXVVEIIIEEBACCHHVFAFEBIHIIaabbbXXXXXXXXXXXXXXXXXXXXXXXXXXBIFFGIEJLLSOFADBBIDD
....AHEIFFGEEMOKOOFADBDIXXXXXXXXXXbbbXbbXbXXXXXXbXXXXVVIEEEACCHaaXVVEIIBEIabbbXXXXXXXXXXXXXXXXXXXXXXXXXXXXbIFFAEEMOSOOFADBDID
....GEFIBFBFEEEOFFAGDBDIXXXXXXXXXXXXbbbbXbXbbXXXXXXXXXXVVEACCCabXXYYWIIEBabbbbbbXXXXXXYXXXXXYXXXXXXXXXXXXbXIBFBFEEFOFFFGDBDID
....GFFIIBDBFAAFAAGDDDIIXXXXXXXXXXXXXXbXXbXbXXXXXXXXXXXXXACCCabXXXXYYWEFFBbbbbXbXXXXXXYXXXXXYXYXYYXXXXXXXXbIIBDBFFFFAAGDDDIID
.....GIFIXYGBDDADDDDIFIAHHHHHHHXXXXXXXXXXXXXbXXXXXXXXXXXAHCCCVbXbXXYYZEFFFBbbbbXbXbXXXXXYYYXYXXXXXXXHHHHHHHGIHCGBDDADDDDaZIBD
.....GHEIIXBFEEDGBBD.IIEEGAAAAGHHHHHHHHAGXXXXXXXXXXXXXXGEHHCabbcbXXYYdWFAABDbXXbXXXXXXYXXYAAHHHHHHHHAAGAAGCCII.BEEEDBBBDaIID
.....GHEaIXXBEFABBD..I................HHHHAGXXXXXXXXXXXXGCHHaXcccXXYYdZGGBDbbbXbbXXXXYYAAHHHH................I..BEEABBDaVIBD
.....GHEaXIIXBFGBDFII....................HHHHGGXXXXXXXXXGHHIaXbcXXXYYdZGGBDbbbbbXXXXAGHHHH....................IIGBFGBDVIIZBD
.....GIEVYAIIYBGDYII........................HHHGAGXYXXXYBIIIaXXXXXYYYaZGBDbbbXbXXAAAHHH........................IIaBGDaIIBBBD
.....GFEVdAIBIIIIIAF...........................HHEBYXYYYYGCVYXXXYXYYddaZBDbbbbbXACHH...........................ADIIIIIGFDDD
......GHIVGEBYYYYYBFE...........................HHFBYYYYYGHEVXYYYYYYdaZGBDbbbbXACHH...........................FGDVVVVVGADDD
......ACIWYGHBYYYYYGE............................HHFBYYYYGEEaXYYYYYddaZBDbbbbbGCHH............................GDVVVVVGIDZDD
......AIEIVAEBYYYYYGI.............................HHDdYYYYGHVYYYYYdddaZBDbbbXXGHH.............................BDVVVVVGFDBD
......GEIIVGABYYYYYYGI.............................HHBdYdYGIWYYYYYddaaZDbbbbXAHH.............................GDVVVVVVGADBD
.......GCIVYGFBYYYYYBE..............................HHBYdYBEEVdddddaVZBDbbXXAHH..............................BDVVVVVGFDBDD
.......GHIIVBABYYYYYYGE..............................HHBdddGHWdddddaVZBDbXbAHH..............................GDVVVVVVGFDBDD
.......GIIIWYGBYYYYYYGE...............................HHddYGIFWdaaaVZBDXXXbHH...............................BDVVVVVVGDBDD
........GCHHVGEBYXYYYYGE...............................HBdYGFAAZZVZZGBDXbXAH...............................ADVVVVVVGFDBBD
........GHIHVGEBXYYYYYGI................................EBYYBAFEEZGBBBDXXAC................................BDVVVVVWGADBBD
........BIIIVYGHBXYYYYGE................................EEDYYGEIEABBBDXXGCE................................BDVVVVVGEDBDD
.........GIIIVGIBYXYYYYBFA...............................EDddBEEEABBDXXXGC...............................BBDVVVVVWGADBBD
.........BIIIWBEBYYYYYYYBDAA..............................FDYdBEEGBBDXXGC..............................BBDDaVVVVVVGGDDD
..........GIIIVGHGYXYYYYddBDGA.............................DddYGFABDXYYG.............................BBDDaaaaVVVVAEDBBD
..........BIIIVGEFBYYYYYddddBDFE.......................FAGGDdddBFGDYddaBFAAF.......................GBDDaaaaaaVVVGEGDBD
...........GIIWBDFEGGYddddddddBDEE..................EFADDDDaaaadBGDaaaVaBDDDFAA..................GBDDaaaaaaaVVGGAGDDBD
...........BEIEVYBEEFGddddddddddDDDDFAAAAAGGGGGAAAAADDDaaaaaaaaaaDVVVVVVVVVaBDDAGAAEEFFFFAAAAGGDDDDaaaaaaaaaVGEAGDBBBD
............GEEVdYBDFFGGddddddaaaaaaBDDDDDDDDDDDDDDDaVVVaaaaaaaaaaVVVVVVVVVVaaaBDDDDDDDDDDDDDDDaaaaaaaaaaVVGGFGDDBBBD
............BEEFVXYdBFAABddddddaaaaaaaaaaaaaaaaaaaVVVVVaaaaaaaaaaaVVVVVVVVVVVaVVaaVaaaaaaaaaaaaaaaaaaaaaaVAEAGDBBBBD
.............BFFVYddaBDAAGBdddaaaaaaaaaaaaaaaaaaVaVaaVVaaaaaaaaaaaVVVVVVVVWVVVVVVVVVVaaVaaaaaaaaaaaaVaaaGGFGDDZBBBBD
..............BFWZdaaaaBFFFBddaaaaaaaaaaGGGGGGGGBaaaVVVVaaaaaadaaaVVVVVVVVWVVVVVVVGGGGGAGGGVaaaaaaaaVVVAEAGDVZBBBBD
...............GEEWZdaaaBDEEGGGGGCABGGGCABAAACABABGCGBVaaaaaaaaaaaVVVVVWWWWVVCABGGFCABAAFCGGBGGCABGGGGGFADDVZZBBBD
...............BEFFFWWaaadBIIEEFFGEDDDDGEDDDDGEDDEEGEDBVaaaaaddaaaVVVVVVWWWWGGIDFADGIDDDDGIDDDDGEDFFFFAGDVWZBBBBBD
................BFFFFFWZdaaBDDDDDBDDaaaBDDaaaBDDVDDBDDABGBaddddaaaVVVWVWWGGGEBDDDDVBDDVVVBDDVVVBDDDDDDDDVVZBBBBBD
.................BFAAFFFWZdaaaaaaaaaaaaaaaaaaaaaaaVVDDDAGDdddaaddVVVVVVWVGEFDDDVVVWVVVVVVVVVVVVVVVVVVVVVZZBBBBBD
..................BDFFFFAFZZdaVVVVVVVVVVVVVVVVVVVVVVVVVDDDdddddddaVVVVVVWBDDWWWWWWWWWWWWWWWWWWWWWVVVVWWZBBBBBBD
....................BFAAFFAAZZZZZZZZZZZZZZZZZZZZZZZZZZZZdddddddddaVVVVVVWWZZZZZZZZZZZZZZZZZZZZZZZZZZZZZBBBBBBD
.....................BDFFAAAGGGBBBBBBBBBBGGGGGGAAAAAAFFFWdddddddaaVVVVWWWWZBGGGGGGGGGGGGGBBBBBBBBBBBBBBBBBBDD
.......................BFGGGGGBBBBBBBBBBBGGGGGAAAAAAFFFFEWdddddddaVVVWVWWZBBBGGGGGGGGGGGBBBBBBBBBBBBDBBBDBD
........................BDDAGBBBBBDBBBBBBBBGGGGAAAAAAAFEEEWdddddYaVVVWVWZBBBBGGGGGGGGGGBBBBBBBBBBBBBBBDBDD
...........................BDDDDDDDDDDDDDDDDDDDDDDDDDDEEEEEWdddYdaVVVVWZBBBBBBBBBBBBBBBBBBDDDDDDDDDBDBDD
......................................................BEEEEFWdYYdaVVVWZBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDD
.......................................................BEEFFFVYYdaVVWZBBBBBD
........................................................BFFFFWdddaVVVZBBBBD
.........................................................BFFFFWddaVWZBBBBD
..........................................................BFFFFWdaWZBBBBD
...........................................................BFFFAZVZBBBBD
............................................................BAAAAZBBBBD
.............................................................BAAAGBBBD
..............................................................BAAGBBD
...............................................................BAGBD
................................................................BGD
.................................................................D
`);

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
  function oval(x,y,rx,ry,color){
   x=Math.round(x);y=Math.round(y);
   for(let j=-Math.floor(ry);j<=ry;j++){
    if(y+j<0||y+j>=size)continue;
    const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/(ry||1))**2)));
    for(let i=Math.max(0,x-half);i<=Math.min(size-1,x+half);i++)data[(y+j)*size+i]=color;
   }
  }
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {sin, round, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const a=t*pi/28;
    bend(feather,(y,s)=>[.17*(71-y)*sin(2*a+.024*y)+7,0]);
    place(jewel,-3,0,.38*sin(2*a-1.1)+.08*sin(a),125,92);
    place(mask);
    if(t>8&&t<19)glint(77,83,round((5-abs(13-t))*1.8));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return masquerade_hi;
},
function(){
const cannoli_hi = (() => {
  // クリームのカンノーリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "fff9f2 fffffd e8effb 978096 74536b d6d9e3 b6abc1 4b3545 fffedf a5421c c95c1d e17d26 ffb652 802e20 ffd385 59212b f69c38 fff3cb 451d2b 652d2b c17136 a3502a 863e29 271226 145041 0a1b2a 1c714d 10363a a6e958 249459 9c1831 3ab570 fc5046 c52633 ff795b fff0d5 e8363b 6f1232 ffaa85 420f2b 21643b 32883c 7bce43 124337 102636 50ae3c".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghij";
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

  const rear = layer(90, 28, 53, `
..........................6
......................666686663
....................6682222220033
..................66822288800000263
.................5880288800000002223
............66665808888888880000666666663
..........668888580888888880806688888820263
........6588200688888888888865880008002222263
.......588220886888888888866888088088000022223
.......682288886800856666606666638880000002224
......68228888868056888888080000063088000022223
.....6802888883065880800800800000026300000022254
.....6882888888688088888880800000002230000022254
.....6822888885888888888888080000002223000022264
.....6808088858888888888888880000000222300222257
.....6800088580888888888881111111111122230022554
.....6800006888888888888811111111111112224225567
....560000068888888888811111111111111122542225673
...68620006888888888811111111111111111122532556723
..6883220068088888881111118888800011111225425567224
..6808320680888888811111888888800011111125535672224
.688884226808888888811111888080000011111225766722254
.688888326800088888888111118008000011111155737022267
.682888846800888888888881118800000011111156770022257
.682808806808888888888888888000000021111116402222267
30020800300008888888880888800000000011111156402222564
.302000003808880888088880000000000021111116702222267
.602000006000008088808800800000000022111116732225267
.602200006000000000880000000000000022111116423255567
.320200006200000008000000000000002222665556725355537
..3222020320006600000000000000022222665555672245567
..3522222262200660000000000000222226655556722554637
...42522223220006600000000002222226625555672255767
....475552532222066600000202222226655556670222547
.....6445653222200266022200222266655555537222557
.....6004777322222226622266666652555556370225567
.....6000000732222222666662222525555566722225567
.....6000000003522222222222252555556667022222267
.....6200000000355222552252555555666372222252567
.....3202200000047555555555555556637764222552537
......42222202202237565666566666677567222252267
.......322222222222247777767777772256725252267
.......355222222222255563740002225556755522637
........4452222255555667702022225555375526377
..........475525666667722222222255567666377
............47777777702222222555556377777
.................4252222222255525637
..................47555525555222677
....................4456222222677
......................447767777
..........................7
`);

  const pastry = layer(18, 33, 127, `
..................................................................................AAAAAA9
.............................................................................AA9A9BCBBBB99999D
..........................................................................ABAAA9AAAAA9E9FBBBA9DAA
.......................................................................AAB9GGGBGBBGGBGBGAEADAAA9EEA
.....................................................................9AACGGGBGGGGBBBBAAAAABBADAAA9D99
....................................................................BBCCGGGGAGGBGGGAAAAAAABABB99AAADB99
...................................................................BCCCCCGGGGCEEGGBGGBAAABAAABAA9DAADGB9D
..................................................................AECCGGCCCGEEEGGCGGBBBAADAAAAAAABDAA99BBD
................................................................9AHCGCEECCEEEBGGGCGGCGBGBABAABCABAB99AADBBD
...............................................................9CCCCCGAEEECCGGGBBBGCCCGGGBA99GABBBAAADAADGG9
..............................................................ACCGCGCEEECECCCCGGBGGEDAAGCBABBABBABDAAA9AGDBGAD
............................................................AAHECGGCEEGCCCGCGCGGGGGGAAAGGGGABB9ABABBA9ADADBCGF
...........................................................ACEHCCCCEECGGEECCCGHGGGGGEEAGAGGBBAAAAAAGB9A99DDBABD
.........................................................AAHCCECCEEEGGEGECCCGCGGGGGGGACGBBBB9AAAAAAAAAA9A9DDBBBD
........................................................AAECECEEEEGCCGCEGCGCEAGGBGGGGGCGGGGABAAAABBABADFADAFGBBCD
.......................................................ACEEECEEEECECCCCCCEECGCGCCGGGGGGCGCGBBEEABAAAABAG9FAADBAABD
.....................................................ADCCCEECEEECCCCHGCCCCECCHGGCCCGGGCCGGGBBBBABBBB9A99AFBAADGBBD
....................................................AAEECCCCEECCECCCGCGECGGECCCCCCGBBBCGGGGBBBABABABAAB99FBAAFGAAA9
..................................................ABHECCCCCEECECCEEECCCGGHCECHCCGGEBBGGGGGGGGBB9BEBBAA99FBBDAADBBBBD
.................................................AGECGCCCEECHCCEEEECCGGGCCCCECCCGGGGGGGGECCGG9BBBBBBBBA9DBAABADBBABD
................................................BAEEEEHCEECCGEECCCECEGCEGCCGCEGGGGGBGCGGGGBGGGBBABBABB9ADBAAAAADBAAA9
..............................................AGEHCEEEEEECCCCCCECECCCCAAAGGGCCGCGGCCCCGGGGGBGGGBBBAABAAADBAAAAAADABBF
.............................................AAEHHCEEEECEECGCGGAECCCEGAAAACCCGCGGCGACGGGBGGCBGGBBBABBBADF9EEAABADBBABD
...........................................A9BCGECEEEEEEBEEHCADAACCCCCEEAGCCCCCHGGCEGGGBGBBGCBCBB9ABAAFBBBBBBBAAADAB9D
..........................................A9HECBEGCEECEEBEECCEEAACCEGEECCGGCGGGCCCGCGGBGGBCGGGGBB9ABAFBBBBBBBBAAAFEBAF
.........................................ABECCEEGEECCEEEECBECCDAGCECEEGCCCGCGCCGCCGCBGGGGGGGGBBEGAAFFBBBBBBBBBAAAADBABD
.......................................AAAHCECCCEECCCCCCEECECCCGCECEECEAAACGGGGCGCCEGGGBBBGGBGBGG9FBBBBBBBBBBBABAAFABAF
......................................GAHHCEEHEEECCGEECCCECCCCCCCCEECGEAAAAGCGADAACCGGGGBGGGGGCBAFGGBCBBBBBBBBBABAADBABF
....................................AABEBCEEEEECCCECECCCHEEECGCGEEEGGCCHEGCGCGAAGAAGGGGBBGBGBABFFBGBCGBBBEBBB9BAAAAFBEAD
...................................AABECCEECEECECCCCCECCCCCECEDAECCCCGGEAGGCCCEEAACCCBCGGGBBBGFGGGGBGBBBBBBBBBBBAB9FB9AF
.................................AGBEEGGHCCEECECECHCGGEEEEEEAAAACCCGGEECCCGGCGGGGCGGGACBBBGAAFGGBGGBGBBB9BBEBBBABAAADABBF
................................ACBHCCCGCEECCEEEEECCCCCEECEECEEDCGCGCGCCCCCGCGGGCGCGGCGGGGAFFGGEGGGBBGBBBBBBBBBAAAAAFB99F
...............................A9ACCCEECEECCCCCEECCGCEGCHCCCEEECHCCAAAAECCGCCGBCGBGCGGGGBAFGEGGGGGGGBG9BBBBBBBABABAAAB9BF
..............................A9ECCCECEEGGEEECEECECGGGCECCEEEEGEAGCAAAACCCGGGGCGGBGACGGGBFGGGGGGGBGBBACAA9999AAAAAAF9FBA9D
............................EAEHGCCECEEGCGCCCCCECCCCCCGCCEEECECGHCGCEEACCGGCCGGCBBGCGBGFFAGGGGGGGBBBACGGGGGCHCAAAE999A9DAF
...........................A9ECCCCCCEEECCECHGCCCECCGCCCGHECGECCCCGCCGBCCCCCCCGGGGGGBCBFAGGGGGGGGG9BACGGGCCCGGGEEAAHEEGBDBBD
..........................AACCGCHGEEECCEEAAAGGCHCEHCCCCEECCCGCCCCCCCGGGGGGCGHCGCGGGGGFGGGGEGAGGGBAACGCCEGCGGGC999EHEBBADBAF
.........................DBECACCCGEHECEECAAAACEEECGHCCEEGCGCCCECCCGCGGGGCGECCGBEGBBBFGGGGGGGGGGG9CEECEGGCBCC999GEGCGGGBBD9F
.......................9ABHCGCGCEHGCEECCCHEADGCCEEGCEEECCGCGGCCGGCGGGGGGCGGCGGGBBBFFGGGGGGGGGEGACCCCGCCGGC999GEEGGGGBGB9EAF
......................A9ECCEEBGEECGCCCAAACGGGGGGCEEEEEGCGGGCGGGCECEECBGGCGGGCGGGBFGGGGGGGGGEG9ACCGGGGGEC999BEEEGGCGEEBBBDAAF
.....................ABCGCGCGCGCGCCGCAAAACCCCCGCCCHCGCCCGGGAGCCBCGGCGGBGAGGGGGBBFGGGGGGGGGGGAGCCGGCCCGG99GEEECGGCGGEBGGGBDDF
....................ADGGGGGCGEA99A9AA99999A9HGCGCCCCGCCCCCGCCGGGGCGGEBBGBGGBGGFDGAGGGGGEGGGACCGGGECCC99GGEECGGBGGGGCGGBBGF9F
...................AGGGGCGAAAAHEEEEEEEEEECCG9999GCCBGGGGGCCGGEGGGGCCGBBGGGGBBFGGGGGGGGGGGAGGGGGCCGC999GEECCBGGBGCGBEBBAGBBDD
..................BGBBGA9AHHHHHHHHHHHHHHHHHGCCGBA9DCCGGGCGGGGGGCHCCHGGBBBEBBFGGGGGGGGGGGACCGCCEGC999GEEEGGBGCCCCGG9BBGGBBBFF
................9DBAGAAHHHHHHHHHEEEEEHHHHHHHHHBBGGB9DCGCCCCGCAAAGGCCGGGBGGFFGEGGGGEGGGGACGCCCGG999EEEEEBECCCCGGGGGGBGBGBAAFD
................ACDAHHHHHHEEEEEEEEIECCECCCCHHHHHBBBBBDACCGGGAAAGGCGCGGGGBFGGGAGGGGGGGAACCGCGG999CCEEGGCCCGGGGGBGBCGGBEBAGGGE
...............ACAHHHHHHHEEJIIIJIJKIIIJJIICGGGHBBBBBBAA9GCBGGEEAGGGGEBBGFGGGGGGGGGGGBCCGCGAAA99EEEGCGCGCGGBGGGCCCGBGEEBBGBAD
..............ACHHHHHHHJJJJKKKKKKKLKKKKKKLIIIIGBBBBABBBB9CGGGGGGGGGCGGFFGEGGGGGGGGG9CCGGCGAAADGEGGGGCCBBBGCGCGBGGGGEEGBGBAAAD
.............AAHHHHHHJIKKKKKLLLKKKLLLLLLLLLLLMINBBBABBBBBA9CBBBGGGGGBFGGEGGGGGGGG99GGGCC99EAAEGCCGBCGGGGCHCGEBGBGGEEBBBBBBBBF
............AHHHHHHJJKKLLLKKKKLLLKL3LLLLLLLLMMMMINABBBABBBB9BGBGBGGBFCGGGGGGGGGGAGGCGC9E9GADAACCCCCBGGGGHBGGGBGGBEEBBABGBBA9D
...........AHHHEHIJKKLKKLLLK633333623333333LLMMMMJINBABBBBBBDBGBBBBFCCGGGGGGGGGDCCCC9999EEEEAAGGGGGCCCCGBGGEGBGEBEBGBBBGAAAAB9
..........AHHHEHJKKKKLKKLL6622222222222255534MMMMMJJNABBBBBBGDBBBFFCGGGGGGGGGAACCC9E99GEECGACGGGCCCHGGGGGGCGGBGBEEBBGAAGAABAAF
..........HHEEEJKLLKLLL6332222525225255555556334MMJJJNBBABBAGFCBFGGGGGGGGGGGAEEE9999GGECEGGCGGCCBGGBGGGGCGEBBGBEEGBAABABABA9DDF
.........HHECEJKLLLLKL622222222222225225555555564MJJJJNBBBBAGG9FGGGGGGAAAGAAEC999BEEGECCGGGECCCGGGBGGBCBBBBGGGEEBAABACBABGADF
........HHCEJIKLLLLL6622222222222225222555555556634JJJJINAAAGGGDGGGGGAAAAACC9999CEEEEGEGCGCAAAGGGGCGGBBGGGGGBEEABCBABBA9A99F
.......HHCCEIKLLLLL622222222222222222222525555556664JJJINAAAGGGGDGGGGGEEAC99999EEECBGGHCCCAAAABGCCGGGGBBABGBEEBBBBBAB9A99FF
......HHECCJLLLLLL62222222222222222222252525555565664JJIINBBGGGGFGGGGE9999999EEEACGGCGCCCGGEEAGCG9BGGBBG9BBEEBBGAEAAAAB9F
.....HHHCCJLLLLLL6222222222222222222222252525555556664IIIINAGGGGBDGGGBG9B99CEEECCCECCEGGGGCHCGGGBGGCBBBABBEEBAAAAAAADA9F
.....HHCCILLLLLL622222222222222222222222252255555556664JIIINGGGGBFG999999EEEEGCCCGCGEAAACCCGGGGGGCBBBAABBEEBAEAABAAA9FF
....HHCCCJLLLLL62222222222222222222222222222555555556664IIINGGBGBBD99B9CEEEACGCGGGGGAAAACCGBGGGGGBBBABBEGEBAABBAAA99F
....HHCCJLLLLL6222222222222222222222222225255555555666637ININGGBBAF999EEEGCGCGCGBGCCCEHABGGGGBGBBBGGGGHEAABBBBBA9D9F
...HHCCILLLLLL6222222222222222222222222222222555555656667IINNNBBBAF9EEHECCGCCGGCCCCCGBBGGGGEBBCGBBBBBEEBBBBBBAA9DFF
...HHCCILLLLL322222222222222222222222222222555555555666337IINNGBBBBDEEGCCGCGGECCCCGBGGGCCGBBBBGGGGBEEEAGBBAA9A99F
..HHCCIMMLMLL322222222222222222222222222222255555556666337IINNNGBBBFCCGGBCGCECCCBGGGGCGGGBGGGGBBABEEBBBBAA9ABBAF
..HHCCIMMMLL32252222222222222222222222222252255555556666337NNNNBBBAFCACGCCGGGBGGGCCGGBGGGBCGABBBBEEBAA9GAAAB9AF
..HHGCJLMLML32522222222222222222222222222222555555566666337NNNNBBBAFGGCAGCGGAAAAGGBBBGGGGGGBBBBEEEBAAAABBBG9FF
.HHCCJLMMMMM62222222222222222222222222222255555555556666337NNNNNBBAFEGCGEGGGAAAAGGBGGGGBGBAGBGEEAAEABAAAA9DF
.HHGCIMMMMM3255222222222222222222222222225555555555556666334NNNNBBBBDGGGCCCHEEAGGGCGCABEBBGGBEEAAACBBAAA99F
.HHGCIMMMMM3252222222222222222222222222222555555555666666347NNNNBBBAFGCCGCCGBGCGCCBCBABBGGBEEEBABABAAA9DFF
.ACGCIMMMMM3225222222222222222222222222522252555555656666347NNNNBBBAFGGGGBGGGCCEGGBBGGGGABEEBBBAB99AAA9F
.ACGCIMMMMM3252222222222222222222222222222255555556666663347NNNNBBBAFAGBGGGCGGGBBBAGBBCBAEEBBBDAA9ABAAF
ACGCCIMMMMM3222222222222222222222222222255555555565666663347NNNNBBAAFGGGGCCGBBBBGGABBBBEECBAAAA9AAA9FF
9CGGGIMMMMM3222252222222222222222222222252555555555666663347NNNNBAAAFCGGGGGBGHCGGBBBBBEEBB999BAAA9DF
ACGGIJMMMM455552222222222222222222222525255555555566666663347NNNNBAAFGGBBBGGCGBBABBGBEEBAADBABA9ADF
9CGGGIMMMMM4252552222222222222222222252255555555566666666347NNNNBBAAFBBGGGGGGBAGBBGEEEAABBABFD99DF
ACGGGIMMMMM3555525222222222222222222255525555556666666633347NNNNBBAAFCGCEBBGGGGBBGEEABBBABAA99CFF
AGGGGIMMMMM3255522222522222222252252555555555556666666363347NNNNBAAFCGGBBCBGGGBAAEEABBAA9999A9F
9CGGGIMMMMM3255555552222552222222525555555555566566666633347NNNNBBAFGBGBGGBGGBAEEEGGBAE9A9AAAF
9GGGGIMMMMM3555552252522222222525555555555555556666663633347NNNNBBAF9BEGGGBBABEEBBBFAA9BAA9FF
9GGGGIMMJMM4655555555225252525255555555555555666666666333347NNNNAAAFBGBGAABBGEEAAG9AABBAADF
.9CGGNJMMMMM45555555555525555255255555555555566666666333347NNNNNBAFAEBBAABBGEEAAAAABAAAD9F
.9GGGGIMMMMM36555555555525555555555555555555556666663333347NNNNBBAFAAABBBBBBAAAEEAAA99DFF
.9GGGGIJMMMM46655555555555555555555555556555666666633333447NNNNBBAFEABGBBBBAABBAA9999AF
.9GGGGNJMMMJJ466565555555555555555555555565666666663333347NNNNNBAFG9GBBAAABBBBA9999AAF
.9GGGGGIJJMMM466655555555555555555555565566666666363334477NNNNBAAFBBBABEABBAA9AAAAA9F
..9GGGGNJJJMMM3666655555555555555656566666666663633333447NNNNNBAFAAAABBBBAA9BAAABDFF
..9GGGGGNJJMMM4666566565555556565556656666666636333334447NNNNBBAFAAAABAAAAAABBBADF
..DBGGGGGIMMJMM46666656666555666566666666666636633344477NNNNBBAFGEEAA9AAAAAA9999F
...9GGGGGNMJMMMM766666666556655666666666666333333333477NNNNNBBAFGBAAAAACEEA99DFF
...DGGGGGGNJMMMMJ4666666666666666666666663663333344477NNNNN9BAFAAAABABBBA9999F
....9GGGGGGNJMMMMM43666666666666666666666633333334477NNNNNA9AFAABBAAAAA9A999F
....DGGGGGGGNJMMMMM433666666666666666636333333334777INNNN999AFBAAADAAAAABAFF
.....DGGGGGGNNMJMMMM7733666666633663333333333344477IIINNN999FABAAAA9BBAADF
......DGGGGGGCNMMMMJMM433333663363333333333444477IIIINN9999FBBAAEHABAA9DF
.......9GGGGGGCNMMMMJMM7773333333333333333444777IIIINN9999F9A9AAAG99999F
.......9GGGGGGGCNMJJMMMMMM7734434443444444777IIIIINNN9999FAAABAA999FFFF
........DGGGGGCCENNMJMMMMMMM777777747777777JJJIININN9999FABAAAD9FFF
.........DGBGGCCCEHNNMJJMMMMMMMJJJM7JJJJJJJJJININN999DDFBAA9BFFFF
..........DFGGCCCEHHHNNMJJJMMMJJJJJJJJJJJJIIIINN9999DFFAADFFF99F
............DGGCEEEHEEENNNNMJJJJJJJJJIJIIINNNN999999F99FFF9ADDF
.............DFCEEEHEEECCCCNNNNNNNJNNNNNNNBAAA9AD9FFFFF99A9DFF
...............DCEEEHEECCCGGGGGGGGNGGGBBBBBAAA99FFFF9AA99DFF
................DFHEEEECCCGGGGGGGGGGBBBBBBAAA9FF9D9999D9FF
..................DFFECGGGGGGGGGGGGBGBBBBAAFFF9A9999DFFF
.....................DFFFCGBGBBBBBBBBBBFFFFD9D9999FFF
.........................DFFFFFFFFFFFFFDDDDD9FFFFF
...................................DFFFFFFFFF
`);

  const filling = layer(25, 78, 53, `
..........................6
......................666686663
....................6682222220063
..................66822288800002263
.................6888288088000002223
............66666800888888088000666666663
..........668888688888888888806688888020263
........6688208688088888888865888000002222233
.......688228886888888888866888888880000022223
.......682288886808855666586666638888800002224
......58228888868866888888088800266880000022254
.....6002888883055880808880000000026380000022254
.....6802888888588888888880800000202230000022257
.....6822888886888888888880800000020223000022257
.....6888088858888888888888880000000022302022264
.....6800880688888888888881111111111122230222564
.....6800885808888888888811111111111112254222254
....560000068888888888811111111111111122242225643
...68620006808888888811111111111111111122532556754
..6883200068888888881111118880000011111225455567254
..6888320600888888811111888880800011111125535672254
.680083226808888888811111888800000011111256753722554
.688888426888888888888111118800000011111156467022257
.682088846808888888888881110800000011111155770022257
.682808886000088888888888888080000001111116400022257
60020008600088888888888888008000000011111156400222567
.682008006800888088880088000000000001111116722222267
.602000006800008808888088080000000022111116432225267
.322200006000000880080088000000000222111116724255567
.322200006200000000080000000000002222665556722455567
..3222220320006600000000000000002022662556672245567
..3222222260200660000000000002022226655556722254667
...45522223220006600000000200222226625556672225437
....445552262220066600000002222226625555672222547
.....6445663222020266020222222266655555637222557
.....3004777322222226602266666622555556372222564
.....3000008445222222666662222255555556702222567
.....6000000004222222222222225255555667002222267
.....3200000000455522225225555555566370222222567
.....4222000000044555555555555565637764222552667
......32222200200247566655566663377567225552237
.......322222222222247777467777772256755252267
.......355222222225255566770022225556755522637
........4752222555555667702022225255375526677
..........475625666667702222222255567666377
............47777777722222222255556377777
.................4552222222255525667
..................44252255555222377
....................4456222222677
......................477767777
..........................7
`);

  const cherry = layer(16, 89, 32, `
..............................OP
.............................OP
...........................QR
.........................QRP
........................QP..SS
.......................QP..SS
......................QP..SS
.....................OP.SS
....................QRSS
...................OPSS
..................QRSS
..................OSS
.................QRS
................OTPS
................OPS
...............QTPS
...............ORSS
..............OTPS
..............ORSS
..............ORS
.............UVRS
........XXUUXWXUUXU
......XXYYYYYYYWWWWXU
.....XYYYYYYYYWWWWWaab
....XYYYcccYYYWWYWWWWab
...XYYYcccccZYYYWWWWWaab
..XYYYccZcccYYYYWWWWWWaab
..UYYccZccccYYYWYWWWaaaad
.XYYYcccccccYYYYWWWWWaaaXb
.UYYYcccccccYYYYWWWWWaaaXd
.XYYYYYYYYYYYYYYWWWWWaaaXd
.UYWYYYYYYYYYYWWWWWWaaaaXd
UWWWYYYYYYYYYWYWWWWWaaaXWUd
.UYWWWYYYYYYWWWWWWWWaaaaWd
.UWWWWWWYWYWYWWWWWaWaaaXWd
.UaWWWWWWWWWWWWWWWaaaaXWWd
.baWWWWWWWWWWWWWaaaaaaXWXd
..UaaWWWWWWWWWaWWaaaaXWWd
..baaaaWaWWWaaaaaaaaXXWXd
...baaaaaWaaaaaaaaXXWWXd
....baaaaaaaaaaXaXXWWXd
.....bXXaaaaaXaXXWWWXd
......ddXXXUWWWWWUXdd
........dddddUddddd
.............d
`);

  const nut = layer(-6, -6, 12, `
....e
...fSee
..fSSSSee
.fSSSSSggefh
eSSSSSSSSSfi
.eSSSSSSSjfi
.eSSSSSSSjfi
.eSSSSSSSjei
.fSSSSgjjfei
.ejjggjjfeii
.hiijfffii
....hiii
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
    const t = frame % 60;
    const k=(t+34)%60,fill=pulse(k,3,20,48,57),garnish=pulse(k,19,28,45,53);
    place(rear,4*fill,-7*fill,0,116,53,.55+.45*fill);
    place(pastry);
    place(filling,-7*fill,4*fill,0,51,103,.68+.32*fill);
    if(garnish){
     const y=-round(30*(1-garnish));
     place(cherry,-2,y,0,29,121,garnish);
     for(const [u,v] of [[47,102],[57,119],[114,24],[133,37],[140,51]])place(nut,u,v+round(y*(u>100?.34:1)),u*.8,0,0);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cannoli_hi;
},
function(){
const iceyacht_hi = (() => {
  // 氷上のそり帆船　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "2754be 777d9e 5d597d ffffff dbe7f2 23203b 429dfb 423858 2876df 161441 202c4b 171c37 101124 97a5c2 b3c8dd f4fffa 2b3b60 394f75 708daf 9fc3dd e4faff 263a95 202567 64beff 9fddff 213f74 e6ffff 275c99 152248 2683c6 63c9f2 bbf6ff 8be4fc edffff 39a7e5 ffc438 532136 a95520 ffdc66 ce771e eca02b 843728 526b90 ffffe3 fff29a 8984a6 635476 a4afd1 3e3652 c2d3e9 e0ecfc f8fcff 98222a be3619 64182a ffbb39 dc5115 ff9720 f87817 fff4bf ffda76".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxy";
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

  const runner = layer(31, 13, 117, `
....................................................................b
.................................................................dddcbdf
................................................................diiicccZf
...............................................................dcihicZZZef
...............................................................bcihicZZZea
...............................................................dccchccZZea
..............................................................bZcccccZZZeda
...............................................................bcZZZZZZeda
...............................................................bZZZZZZeeda
...............................................................beZZZeeedba
................................................................feeeeddba
.................................................................faadaaa1
.................................................................GK4agGCED
.................................................................GK4IgGCDDD
.................................................................AK4IgGC.D1
.................................................................GK4IgGC..ED
.................................................................AK4IHAC..D1
.................................................................AK4IgGC...DD
.................................................................GK4IgAC...D1
.................................................................GK4IgGC....ED
.................................................................GK4IgGC....DED
.................................................................GK4IgAC.....11
.................................................................GK4IgGC......DD
.................................................................AK4IgGC......D1
.................................................................GK4IHAC.......DD
.................................................................AK4IgAC.......D1
.................................................................GK4IHAC........DD
.................................................................AK4IgGC........DE1
.................................................................GK4IHGC.........11
.................................................................GK4IHGC..........DD
.................................................................AK4IHAC..........D1
.................................................................AK4IHAC...........DD
.................................................................GK4IHAC...........11
.................................................................AK4IHAC............DD
.................................................................AK4IHAC............DD1
.................................................................AK4IHAC.............11
.................................................................AK4IgAC..............D1
.................................................................GK4IHAC..............11
.................................................................AK4IHAC...............DD
.................................................................AK4IHAC...............11
.................................................................AK4IHAC................DD
.................................................................AK4IHAC................1D1
.................................................................AK4IHAC.................11
.................................................................AK4IHAC..................D1
.................................................................AK4IHAC..................11
.................................................................AK4IHAC...................D1
.................................................................AK4IHAC...................11
.................................................................AK4IHAC....................DD
.................................................................AK4IHAC....................1D1
.................................................................GK4IHAC.....................12
.................................................................AK4IHAC......................D1
.................................................................AK4IHAC......................11
.................................................................AK4gHAC.......................D1
.................................................................GK4gHAC.......................12
.................................................................AK4gHAC........................DD
.................................................................AK4IHAC........................1D1
.................................................................AK4IHAC.........................12
.................................................................AK4gHAC..........................D1
.................................................................AK4IHAC..........................12
.................................................................AK4IHAC...........................D1
.................................................................AK4IHAC...........................12
.................................................................AK4IHAC............................D1
.................................................................AK4IHAC............................111
.................................................................AK4IHAC.............................22
.................................................................GK4gHAC..............................11
.................................................................AK4IHAC..............................12
.................................................................AK4IHAC...............................11
.................................................................AK4IHAC...............................12
.................................................................AK4gHAC................................11
.................................................................AK4gHAC................................1D1
.................................................................AK4IHAC.................................22
.................................................................AK4gHAC..................................11
.................................................................AK4gHAC..................................12.....A
.................................................................AK4gHAC...................................11...GB
.................................................................AK4gHAC...................................12.AGICM
.................................................................AK4gHAC....................................11JKLM
.................................................................AK4IHAC..................................AA17LL89
.................................................................AK4gHAC................................AAJKLLN89HB
.................................................................AK4gHAC..............................AOOO00NN889GC
.................................................................AK4gHAC...........................AOOOOL0NNN689GAC
.................................................................AK4gHAC........................OOOOOL0NNNNN6689AAC
.................................................................AK4gHAC....................OOOOOJLL0OONNNPN669AAAC
.................................................................AK4gHAC.................OOOOAGL0LQQQQQRSOOONN9AAAAC
.................................................................AK4gHAC.............OOOOOGG0LLQQQQRRRPSQOOOO9BBBCC
.................................................................AK4gHAC.........OOOOO.AALL0QQQQTRTUUSQQOOOON9BBCC
GGGGAGGGGGGGGGGGAGGAAGGAGAAGGGGAGGGAGGAAGAGAGGAGAGGAAAGAAGAAGAAAAAAAABAC......OOOO..A0LLLQQQTRRRVVWUSONNNNNN9BBCC
GJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIggIgIgIggIgIIgIIIIgIggggggggggggbCAC..OOOOO..LLLLOOORRRRXXXXXVSS666666699BCC
BCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCddcbbCOOO.LL0L0OONORRTVVVXVWWWUS666666689BBCC
BM...............................................................dhhcZZf0LL0OOOONTRRRVVVWWWWWUUYS666666869BBCC
.ALOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOdihcZZaONONNNTRTWWVWWWWWWUUUYSS666666899BBBCC
.GLOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOONNONONNOObcccZZZdaNRRRTWWWWWWUWWUUUUYYS666666689BBBCCC
.ALRRRRTTTRTTTRRRTTRRTRRTRTRRTRRTRTTRRRRRTTRRRTRRRRRRRRRRRRRRRRRRbZZZZdaRRWWWWUUUUUUUUYYYYTTS686666889BBCBCC
.ALORUUUUWWWWWWWWWWUWUUUUWWUWUUWWUUUUWUUUUUUUUUUUUUUUUUUUUUUUUUUUbZeeddaUUYYYYYYYYTTTTTTTRSS688866899BBBBCC
.ALNNPYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYTTTYTYYTYYTTTYYTTYYTTTTTTTTTAfadaaCTTTTTTTRTTRTRRRRRS888888809BBBCBCC
.GLN6NPYYYYYTYYYYYTYYYYYTYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRRRBJIaGACRRRRRRRRRRRRRRRRS800088809BBBCCCC
.ALN666PYYTTTTTTTTTTTTTTTTTTTTTTTTTTRRTTRRRRRRRTRRRRRRRRRRRRRRSSSSCgHGCSSSSSSSSSSSSSSSSS000000L09BCCCCCCC
.AL66688PUYYYYYYYYYYYYYYYYYYYYYYYYYYSSSSSSSSSSSSSSSSSSSSSSSSSS80000CCC000000bbbbbdbf000L00LL0L99CBCCCBCC
.AL688888PSSSSSSSSSSSSSSSSSSSSSSSSSS00000000000000000000000dbbddbbdbbdddbffbhhhhhhhaLLLLLLLLM9BBCCCBBCC
.AL688880000000000000000000000000000000000dddbbdbbbdddbbbbbcccccccZZccZZcafaaaaaaaaaLLLLLLMM9BBBCCBBCC
.GL8880088000000000000000000000dbdbbdbbbbbcccZZZZZZZZZZZaafaaaaaaaaaaaaaa0L0LLLLLLL0LLLLLL99CCBCBBBCC
.GL8880000080000000000000000000beeeeeedaafaaaaaaaaaaaaaa000LL000L000000L00L00LLLL000LLLLL9CCCCCBBBCC
.AM9808008880327000031200003170faaaaaaa000000000000000000000L0000L00LL000LLLL0LLLLL0LL0L9BBBBBCBBBC
.AKJM96866666145666624566662456686688886888886888886868888888808888888888880088080880809BBCBBBBBBBC
.AKgHGM96866675568687556886755888888888888888888880088080800009999999999999999999999999BBBBBBBBBBC
.AgGHHHGM96888808808880880880080000809999999999999999999999999BBBAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBCC
.BCCHGGHHGM99999999999999999999999999AAAGGGGGGGGGGGGGGGGAAAAAABBBAAAAAAAAAAABBBBBBBBBBBBBBBBBABCGC
....BCHGGHHGHHGGGGGAAAAABBBBBBBBBBBAAAAGGGGHGHGGGGGGGGGAAAAAAABBAAAAAAAAAAABBBCBBBBBBBBBBBAAABCHGC
......BCHGGHHGHGGGAAAAABBBBBBBBBBBAAAGGGGGGHGHGGGGGGGAAAAAAAAABBAAAAAAAAABBBBBCCCCCCCCBBBBAAAC5HAC
........BCHGGGGGGGAABBBBBBBBBBBBBBAAGGGGGHGGHGGGAGGGAAAAAAAAAAABBBBBBBBBBBBCCCCCCCCCCCCCCCCCCC5HAC
..........BCHGGGGAABBBBBBBBBBAAAAAAGGGGGGHGGGGGGAAAAABBBBBBBBBBBCCCCCCCCCCCCCCC..........G234D5HAC
............BCGAAAABBBBBBBBBAAAAAAAGGGGGGGGGGGAAACCCCCCCCCCCCCCC.........................G234D5GAC
..............BCGBBBCCCBBBBBBBAAAACCCCCCCCCCCCCCC........................................G13415GAC
................BCCCCCCCCCCCCCCCCC.............7.........................................A23415GAC..................7
....................A234D5AAC.................2..........................................G234D5AAC.................2
....................A23E15AAC................25..........................................A23415AAC................27
....................A23415AAC...............1E5..........................................A13415ABC...............1E5
....................A23415ABC..............1445..........................................A23415ABC..............24E5
....................A13E15ABC.............23F35..........................................A2F415ABC.............13F35
....................A23E15ABC............233335..........................................A23415ABC............133335
....................A2FE15ABC...........2FF3345..........................................A2FE15ABC...........13F33E5
....................A2FE15ABC..........2F433ED5..........................................A2FE15ABC..........2F433EE5
....................A2FE15ABC.........2F433EED5..........................................A23E15ABC.........24433EEE5
..2221112212211211212112222222212222224433EEED5........................22111222122221212122212222222121222244334EED5
...1FFFFFFFFFFF4F444F42142744444444444433EEDDD5.........................1FFFFFFFFFFFFFFFF4F1142744444444444433EEDED5
...2433333333333333333134E53333333333333DDDDDD5.........................2433333333333333333134E53333333333333EDDDD15
...1EEEEEEEEEEEEEEEEE2E44E15DDDDDDDDDDDDD11125..........................24EEEEEEEEEEEEEEEE2444ED5DDDDDDDDDDD1111115
...2EDDDDDDDDDDDDDDDDD2EED5111111111111222225...........................2EDDDDDDDDDDDDDDDD12EED51D1111111111222225
...2DDD1111111111111117515511112112222222225............................2DDDD111111111111117515511111111222222275
...2ED1111111111111111115211112222222222225.............................2EDD111111111111111115111112122222222275
...2ED111111111111111111112111211222122225..............................2ED111111111111111111111121211122122225
...2EDDDDDDDDDDDDDDDDDDDDDD1DD11111111115...............................2EDDDDDDDDDDDDDDDDDD11D1D1111111111115
...7555555555555555555555555555555555555................................7555555555555555555555555555555555555
....BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB
`);

  const mainSail = layer(31, 22, 65, `
................................................................2
................................................................7
...............................................................25
...............................................................27
..............................................................147
.............................................................2Fj5
.............................................................2Fk5
............................................................2Flk5
...........................................................2Fllk5
...........................................................1Fjlm5
..........................................................2Flnlm5
.........................................................2Fln3jk5
........................................................1Flnn3jm5
........................................................2Flo33jm5
.......................................................1Flon33jm5
......................................................2Flon333jm5
......................................................2lon3333jk5
.....................................................2Flon3333jm5
....................................................2Floo33333jm5
...................................................2Flpn333333jm5
...................................................2loo3333333jm5
..................................................1Fjpo3333q33jm5
.................................................1Flpo3333q33njm5
................................................2Flpo3333q333njk5
................................................2lpoo333r3333njm5
...............................................1Flpo333rs3333njk5
..............................................1Flpo333rs33333njm5
.............................................1Flpp333rs3t3333njm5
............................................2Flpoo33uq3t33333njm5
............................................2l3pp33uvst333333njm5
...........................................2l3pp33uvst3333333njk5
..........................................2Fl3p33utst33333333nkm5
.........................................1Flpp33utwt33nnnnnnnnnm5
........................................2Fl3pnnutwtnnnn333333njm5
.......................................1Fl3pp3uxwty3333333333njm5
.......................................2l3pp3uxvtyy3333333333njm5
......................................1l3pp3uxttyy33333333333njm5
.....................................1Fj3p3uxttyy333333333333nkm5
....................................1Fl3p3rxytyy3333333333333nkm5
...................................2Fl33puyytyy33333333333333nkm5
..................................1Fl3ppuyytyy333333333333333njm5
.................................24l3pputytyy3333333333333333nkm5
.................................2l33putytyy33333333333333333nkm5
................................2l33putytyys33333333333333333njm5
...............................1j33putttyys33333333333333333jnkm5
..............................2Fj33utttyys33333333333333333jjnkm5
.............................1Fl33utttyyus3333333333333333lljnkm5
............................1Fl3puyttyywwtrrrrrq3333333333ljjnkm5
...........................1Fl33uyytyytttttttttttttttqqnnnnnnnnm5
..........................1Fl33uyyttyttttttttttttttss333lljljnkm5
.........................2Fl33uyyttttttttttvwurttts3333llllljnkm5
........................1Fl33uyttttttruwwvvurqttss33333llllljnkm5
.......................1Fl33rvwrqqqqqruwvvurrtts333333llllljjnkm5
......................2Fl33rqssssssssssvtwrttss333333nlllljjjnkm5
.....................2Fl333333333333333rxutts3333333nnlllljjjnkm5
....................1Fl3p3333333333333rxvtss33333333lnlllljjjnkm5
...................1Fl3pp333333333333rytts333333333nnllllljjjnkm5
..................1Fl33p333333333333uttts333333333nnnlllljljjnkm5
.................1Fl3p3333333333333utts3333333333nnnnllllljjjnkm5
................2Fl333333333333333rvts3333333333nnnnnlllljjjjnkm5
...............1Fl33333333333333rrts333333333333nnnllllllljjjnkm5
..............1Fl3p333333333333rwt3333333333333nnnnlnllllljjjnkm5
.............1Fl3p333333333333rss3333333333333nnnnllllllljljjnkm5
............2Fl3p333333333333rt33333333333333nnnnnnnlllllljjjnkm5
...........1Fl3p333333333333rs333333333333333onnnnnllllllljjjnkm5
..........1Fl3p33333333333rq3333333333333333nnnnnnllllllljljjnkm5
.........1llpp33333333333rs3333333333333333nnnnnnnlnllllljjjjnkm5
........2lp3p33333333333q33333333333333333oonnnnnnnlllllljjjjnkm5
.......2lppp33333333333q333333333333333333onnnnnnnnlllllljjjjnkm5
.....22lpooooooooooooooopooooppoooooooooononnnnnnnnllllljjjjjnkm5
....14joonnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnkm5
...1Fjkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm5
..2F4EDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD1D1111111111125
.2ED1111222122222222222222222222222222222222222222222222277272775
77555555555555555555555555555555555555555555555555555555555555555
`);

  const jib = layer(104, 30, 35, `
2
2
22
22
1E2
1E42
14E7
1ElE2
14j442
14ljE7
14ljE42
14lpj442
14lppj47
24lppk442
24E33pj45
14E3333j47
14E3p33k442
14E333p3j47
24E33p333j47
14E3333p3k442
14E33333p3k45
24E3333p33k442
24E3333p333j447
14E3p333p333j47
14E3pp333333k447
14E3333333333j447
24E3p3333pp333j47
24E333333p3333k447
24E3p333p33p3p3j45
14Ep333333333333k42
14E3p33333p333ppk4E7
2EE3p33333333pp3pjE5
14E3pp3333333p3ppk447
1EEppp3333333p3pppjEE7
14EEpp33333p3pp3p3pkE7
14lEppp3333333p3pppkEE7
24lEp333333p3pp3ppppkEE7
1ElEpp33333pp33pppppokE5
24lEppp33333p3pppppppmEE7
2EjEpp3p333333pppEEEEEEEE7
1ElEpppEEEEEEEEEEEpopookD5
24EEEEEE3333ppp3pppppookDD5
24lEpppp3333p3ppppppooookD5
2ElEppp3333333ppppppoooomDD7
2ElEppp3p33333ppppppooonnjDD5
2ElEppppp3333ppppppppooonnk15
2ElEppp33p3pppppppopoooonnmDD7
2ElEppppp33ppppppoopooonnnnj117
1ElEppppp33pppppppoooooonnllEE5
2ElEppp333ppppppoooooonnnEEEm117
2ElEppp3pppppppppooooEEEEnnljk125
2ElEppppppppppppooEEEEnnnlljmkm25
2ElEpppppppppppEEEEooonllmmm112277
2EjEppppopppEEEEpoooonmmmD111227555
2ElEpppopEEEEpopooommmDDD1112555
2ElpppEEEEpopooommmDDDDD11155
1EjEEEoopoooommmEEEEDDDD555
2EEpoooooommmEEEEEEDD555
2EjonnommmEEEEEEDDD55
2ElnmmmEEEEEEEDD555
2EkmEDDEEEEEDE55
2EEDDDDEDDD555
2EEDDDDD555
2DDDDD55
211555
755
`);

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
    const t = frame % 48;
    const a=t*pi/24,wind=.5+.5*sin(a),h=round(2*sin(3*a));
    place(runner,0,h);
    place(mainSail,0,h,0,95,95,.82+.27*wind,1);
    bend(jib,(y,f)=>[wind*sin((y-30)/19)*7,h]);
    for(let j=0;j<7;j++){
     const k=(t+2*j)%12,x=44-round(k*3),y=141-round((7+j%4*2)*wind*sin(k*pi/12));
     line(x,y,x+4,y,3,j%2?0xfffff6bb:0xfff2c963);oval(x,y-1,1,1,0xffffffff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return iceyacht_hi;
},
function(){
const lotuspod_hi = (() => {
  // 蓮の実のシャワー　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "145041 1c714d 66d888 3ab570 10363a a5efa0 249459 0a1b2a 7bce43 a6e958 32883c d5f97a 50ae3c 21643b 124337 102636 0b5b73 0e7d8e a4f8da ffffff 62e4d2 31c2be 10415a 159fa6 0f223e 393047 807e93 292136 625e72 1c1729 48445a a8aac0 b3c8dd 100e1c".split(" ").map(hex => {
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

  const lotus = layer(35, 67, 113, `
...............000
..............12234
.............1523364
.............0523614
.............0533617
............15233617
............1823367
............0823317
............0823667
...........05823617
...........0883367
...........0822367
...........0823367
..........15823367
..........15823367
..........0582367
..........1582367
.........15882367
.........15823367......................................111011111111010
.........05823367...............................1111111222222223323233101000
.........15823367...........................10012AADAAAAAADADAAADDADAD2232330110
........05282337.........................11AAADAA999999999999899998888DDADDDE3331110
........05283337.....................99ADAA99999988888BBBBBBBBBBBBBBBB9988888DADDD33000
........05582337....................AA999998899BBBBBBBB99899889989888BBBBBBBBB888CADDDE00
........15282337..................AA99A9989BBBBB99989999989999998889889988888BBBBC8888CDADD
........15823367................AA99899BBBBB999999999999999989899888889A88888888888CCCC88CCEDEE
.......052823367..............AA99899BBBA99999999999999A99999998998999988888888888888C8C99CEF644
.......05583337.............AA9989BBB9999AA999999999999999999999999989A88888888888888C899AF677
.......15282337............A9999BBB9999999AA99G999999999A999999999899999988888888888899AAF67
.......15282337..........AA988BBB99999999999HHIGG9999999A999999999989A9988898888888999AF677
.......15582237.........A999BBB999999999999HIJKLLM9999999999999999999999899888888899AFF67
......155583367........A999BB9999999999999GKKKKLNHO999999A9999999999A9998988888899AAF677
......052883337.......A99BB9999999999999999MLLLNNO9999999A9999999999988988988899AAFF67
......055823367......A9BBB999999999999999999MOHOOA99999999999999999999898998999ACF677
......05283337......A9BB9899999999999999999999O999A9999999A999999999998998999AAFF77
......15582337.....A9BB9999999999999999999999999999AA99999A99999999998988999A8F37
.....155283337....A9BB999999999999999999999999999999AA99999A9999A998999899A8FF77
.....052583367...A8BBAAAA9999999999999999999999999999AA9999A999999999999A88F37..................................4
.....052282337..A88888989AAAAAAA9999999999999999999999AA999A999A999999AA8FF77...........................00444444
.....052282337..A98888898999999AAAAAAA999999999999999999AA9AA99998999A88F37.....................04444444444611E7
.....052883337.A9888889988898999999999AAAAAAA999999999999AA9A9A9899A98FF77.............44444444444666DDDDDDDDE07
.....052833337A888888889889999989999999999999AAAAAAA999999AAA9999AA88F37....4444444444443333DDDDDDDDDCCCCAAAF107
....052282337DC88888888889989999999999999999999999AAAAAAAAAAA9994444444444444402233DDADDDDDD888CCCCCCAAAAAADF107
....152283337.D88888888989988899899999999999999999999989AA999A944444444A99999999999999999998CCCCCACCCAAAAADF107
....052282237.DC888888888888999989999999999989999999999999AAA9A9AA99AAAAAAAAAAAAAAAAAAAAAAA9999999999AAAAADF107
....05228233706D8888888B8888888898989889988999889899999AAA899AA9AAA9999999888888C88CCCCCCCAAAAAAAAAAAAAAADF1107
....052883337.4D88888888B888888899888998898889989999AAA8889988A998AAAA999888888888CC8CCCCCCCCCCCAACAAAAADF1107
....052883337..0D88888888B88888888989889888889999AAA8888899888AA98888AAA999888C8CC88CCCCCCCCCCCCCAAAAAADF11007
....052882337..4E888888888B8888888888888889999AA898888889988888A9888888AAA999C88C8CCCCCCCCCCCCACCAAAAAADF11007
...1522822337...4DC88C88888B888888888889999AAA88888888899888888A998888888AAA999CCCCCCCCCCCCCCAAAAAAAAADF11007
...0522833367....DCC8C888888B88888889999AA88888888888899A8888888A98888C8888CAA999CCCCCCCCCCACCAAAAAAADF110107
...0222823337...05DCCCCCC88888888999AAA8888888888888889A88888888A988888CC8CCCCAA999CCCCCCCAAAAAAAAAADF111007
...0522833367..152ECCCC888C8C8999AAA8888888888888888899888888C8CA998CCCCCCCCCCCCAAA999CCCAAAAAAAAADDF1111107
...052883337..12333DCCCCCCCC99AAA8C88888888888888888998888CC8888CA9CCCCCCCCCCCCCCCCAA99CAAAAAAAAADFF1110007
...022882337.123336ECCCCCCCCAA8C8C8C88888888888888C99C88C88CC88CCA9CCCCCCCCCCCCCCCCCAAA999AAAAAADF111110047
...05288336715333611DAACCCCCCCCCCCCCC8C88C8C88C88C99C888CCCCCC8CCC99CCCCCCCCCCCCCCAACCAAA99AAADDF111110047
..022288333123336000EAAACCCCCCCCCCCCCCCCC8CCCCCCC99CC8CCCCCCCCCCCCA9CCCCCCCCCCAACAAAAAAAAAAADDFF111100047
..0222833315223600047DAAAACCCCCCCCCCCCCCCCCCCCCC99ACCCCCCCCCCCCCCCC9CCCCCCCCCCAAAAAAAAAAAADDFF11111010047
..022282315223610047.EDDADAAAAACCCCCCCCCCCCCCCC99ACCCCCCCCCCCCCCCCC99CACCAAAAAAAAAAAAAAADDDF111110000047
..02228215222611047...DADDDDAAAAACCCCCCCCCCCCC99ACCCCCCCCCCCCCCCCCCA9AAAAAAAAAAAAAAADADDFFF111010100047
..0228805222611047....EFFFFFFDDDDAAACCAACAACA99ACCCCCCCCCCCCCACAAAAA9AAAAAAAAAAAAAADDDFF11111100000047
..022815222361107...........4EFFFFFAAAAAAAAAC9BBBBCAAACCCAAAACAAAAAAA9AAAAAAADADDDDFFF111110011000447
..02212323611107..............47616EFFFFFFADAAAAAABBBBBBBAAAAAAAAAAAA9AAAAADDDDFFFF11111110000000477
..1203333611107.................7761666666EFFFFFADDDADAAABBBBAAAADDDDADDDDDFFFF1111110101000000447
.1220363610107....................47111616166666FFFFFFADDDDDDDDDDFFFFFFFFFF1111111111001000004477
.023036100047.......................477111611666611616EFFFFFFFFFF111111111111111111000000004477
.02206100047...........................777111111111111111111111111111111111101010000000044477
.0224104447...............................7777711001111111111111111111110000100000000444777
.0228477777....................................47777100100011111111111010000000044444777
.0238833367.........................................477777710000000000404044444477777
.0228833337................................................477777777777777777777
.0238833367
.0228833337
03338333367
03322333367
03332333337
03333333367
02333333367
03333333367
46333333367
.433333367
..4366637
...47777
`);

  const pod = layer(13, 19, 73, `
.............................BBBBBBBBBBBBBBB
.......................BBBBBBAAAAAA9AAAAAAAABDD
....................BBBBA99999B99B9999A9999998DAADD
.................BBBA99B9999999999AD44444DE8989988DADAD
...............BBB9B999A999999999A477777774E999888988AADD
.............BB9BB9AA44444DE9B99A47777777774E9898888888CDDE
...........BB9B999A477777774D99A9777777777778E98988888888CDDD
..........BBB9999A47777777774E9A4477777777744F99988888888C8CEDE
........BB999999A9777777777778D89447777777448AF99999888888CCCADE
.......BB9999999A4477777777744FD844444444444CF9999888888888CCCCEDE
......BB99999B9D89447777777448AD89444444444DAF99989988D88888CCCCEAE
.....BB999999999D844444444444AF9E9B99444999DF99998AA44444DD8CCCCCDAD
....AB999999B99BD88444444444DCF99EBB89999DDF99999A477777774ECCCCCCDAE
....A9999999D9BBBE8B99444999DF9BB9FFFFCFFFF99999A47777777774ECCCCCEAF
...A9999AA44444ADBEBB89999DDF999BB99D9F99999999AB777777777778ECCCCAEAE0
..AA999A477777774EBEFFFCFFFF9BBBAD44444AD999999A4477777777744ECCCCAEDDE
..A999A47777777774EB9BBF9B9BBB9A477777774E9999D8844777777744CAFCCAAAEDE
.AA99A9777777777778EBBB99B99BBA47777777774E9999D844444444444CFCCCCCDFDDE
.DA99D4477777777744F9B99BB9B9A9777777777778E999E88444444444DCFCCCACAFDEF
.AA9D8944777777744CCF9999B999A4477777777744F9999E8B99444999DFCCCCCAAFDEF
.A888D844444444444CF99999999D8944777777744CAF9999EBB89999DDFCCCCCAAADFEF
.DD98E88444444444AAF999999999D844444444444AF999898EFFFCFFFFCCCCCCAADFDEF
D8A988E8B99444999DF99999A9999E88444444444DAF9988888888F88CACCCCCCCAAFDDEF
.DA8889EBB89999DDF99AA44444DD9E8B99444999DF8A898888888AD44444DDCAAADFDEF
.AD88888EFFFCFFFF99A477777774E9EBB89999DAA44444AD8888A477777774EAAADFDEF
.A9D88888899F99999A47777777774E9EFFFCFFA477777774E88A47777777774EADFDDEF
.A8D8888888999999A9777777777778E9899F9A47777777774EA9777777777778EDFDDEF
.EC8A888888889889A4477777777744F99988AB777777777778A4477777777744FFDEEEF
.ED8D88888888888D88447777777448AF8888A447777777774D8944777777744CAFDDEF
..DC8DCC888888888D844444444444CF8888D8944777777744CD844444444444CFDDDEF
..EE88EC888888888E88444444444DAF88888D844444444444AE88444444444ACFDDEF7
...ED88DCC8C888888E9B99444999DF888888D88444444444DAFE8B99444999DFDDEF47
....D8C8EECCC888888EBB89999DDF88888888E8B99444999DFCAEBB89999DDFDDDEF7
.....E8888DCCC8C8CCCEFFFCFFFF888C888CCCEBB89999DEFCCCAEFFFCFFFFDDDEF7
......E8C88EFCACCCCCCC88F8CCCCCCCC8CCCCCEFFFCFFFFCAAAAAADDFFAADDEEF7
.......EE8888EFCACCCCCCCCCCCCCCCCCCCCCCCCCCCFCCAAAAAADDDFFAAAADDFF7
........EE8C888EEFCAACCCCCCCCCCCCCCCCCCCACAAAAAAAADDDFFFAAAADDDFF7
........43EF8C8888EFFCAAAACCCCCCAACACCAAAAAAAAADDDFFFCAAAAADDFFF7
.........43EEF8888888EFFFAAAAAAAAAAADADDDDDDDDFFFFCCCCAAADDFFADF
..........03E8EF888888888EFFFFFFFFFDFFFFFFFFFFCCCCCCCAAAAFFCADF7
..........433E88EF8CCC8888888888888E8C888CC8CCCCCCAAAAAFFCCADF7
...........433E888FFFF88CC88888888888C8C8CCCCCCACAAFFFF88CCADF
............033E888888EFFF888CC8CCCC8CCCCCCCCCAFFFFAD9888CADF
.............433E8888888D8EFFFFFFFFFCFFFFFFFFFF8CCCD9888CCAF
..............033E888888F88888CFE8CCFFD98CADD988CCD9888CCAAF
..............0232F8888C8E8888CFD9CCAFD98CAFD988CD9888CCAAF
...............4333F888C88E888CCD88CAFE88CAA988CD9888CCAFF
................4233F8CCCCE88CCCE88CAFD9CCD988DD9988CACF7
.................4333FFC8CCE8CCCCE8CAD98CD988D9988CCCFF7
..................43333ECCCCFCCCCE8CAD98CD98D9988CCCF17
...................47332ECCCCECCCD8CAD98D98D9988CAFF17
.....................4222FCCAECCCDCCD98D99D998CCCF617
......................4332FCAAECCFCCD9D98D988CCFF617
.......................4223FFCAECADCE8DDD98CCCF6617
........................43332FAFCADCDDD988CAFF6667
.........................47333FAEADDDD88CCAF666617
...........................4223FAEEDD88CAFF666617
............................4333FFFD8CAAF6666617
.............................7366FFDCAFF3366667
..............................47733EFF33366667
.................................777366336667
....................................47736667
.......................................7777
`);

  const seed = layer(-8, -10, 17, `
........P
.....PPPQRPR
....PQQQQQSST
...PQQQQQSSSUR
..PQVVWWWQSSSUT
..PVVWWWWQSSSSX
.PQQWWWWWQQSSUUT
.PQQJWWWQQSSSUPX
.PQQWWWQQSSSSUPX
.PQQQQQQQSSSUUPX
RSSSQQQQSSSSSUURX
.RQSSQSSSSSSUUPX
.RSQQSQSSSSUUUPX
.RSSSSSSSSSUUPRX
.TUSSSSSSUUUUPRX
..RUSSSUUUUUPRX
..TUUUUUUUUPPRX
...TUUUUUPPPRX
....TPPPPPRRX
.....TXXRXXX
........X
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

  const {sin, cos, round, max, min, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const lean=pulse(t,4,17,32,48),a=.54*lean;
    place(lotus);
    place(pod,0,0,a,50,77);
    for(let j=0;j<2;j++){
     const age=t-15-j*7,u=17-10*j,v=-42+13*j;
     if(age<0)place(seed,50+u*cos(a)-v*sin(a),77+v*cos(a)+u*sin(a));
     else if(age<38){
      const f=min(1,age/18),hop=max(0,age-18);
      const x=round(86-j*15+f*25+hop*.72);
      const y=round(49+j*8+(51-j*4)*f*f-28*sin(f*pi)-abs(sin(hop*pi/9))*(18-.9*hop));
      place(seed,x,y,age*.31,0,0);
     }else place(seed,67-10*j,35+13*j,0,0,0,min(1,(age-37)/9));
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lotuspod_hi;
},
function(){
const pincushion_hi = (() => {
  // 針山のまち針　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "c52633 9c1831 7bce43 32883c 102636 10363a fc5046 1c714d 145041 ff795b 21643b 50ae3c a5efa0 ebffbc 0a1b2a e8363b 66d888 3ab570 249459 124337 ffaa85 6f1232 fff0d5 420f2b a6e958 d5f97a ffdc66 ffc438 eca02b ce771e a95520 532136 5d597d dbe7f2 b3c8dd 423858 ffffff 97a5c2 23203b 777d9e fff29a 843728 ffffe3 8be4fc 63c9f2 39a7e5 2683c6 275c99 152248 213f74 bbf6ff edffff f4fffa ffffc2".split(" ").map(hex => {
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

  const velvet = layer(17, 58, 120, `
............................................................33J
...........................................................3O24
..........................................................3OB34
.........................................................3PB34
........................................................3P234
.....................................................2.3P234
......................................................3O234
.....................................................A2B34
.....................................................8ABB4
.....................................................8ABBJ.....................1
.....................................................7A2B3J....00010010000222016100010111
....................................................7DA2B34511066600788822299996666669666L011
.....................................00000001000001187A2B34878778887CD222E69996F66FF6699F966611
.............................101010209017777777787787CA2B34GHI5DCCCD2228E96696666F6F6F66666F6FF10L
.........................F000696666622222DDDDDDDDCC7CGA22B3JHHI5H222GI8E6966996666696666966666F6F01L
.......................0F6K9969666696655222222GGHH7GGGA22B34HHII52GH785E9996969F6666696F666F666FFFF60L
.....................F06966696966F6F69665EI7I222227GGGJB2B34HHIIEII785E6969999999996F6966696666FFF6FFFL
...................009969999996966666F96695EI88878HHGGGA2B34HII78E785E666666691196966666F696F6FFFFFFF0F11
.................0199666669999669996916999695E78IH8HHGHAB334HII7E785E566666666911699666669696969F6FFFF0F6L
................09666996666699996699116669K96F5EHH5HHHHJ4444II77E85EDG886999999KL19666666669666666FFF0F6001
..............606K996F666666999K996L16696900067G5I75HHHHHHIII78E75E222CI8516699991199K696669666666FF6FF6660L
.............06699699969669996969911966990K9K7GGGEE75I7III7778EI5E7II2222225999KK611996666699999666F6FFFFFF01
............096669999M969999969K911699900K997GH22275E5EEE7EEEE58E8778558872222269991166669F6699FF6FFFF66F066F1
...........09966699999K9996F969991999616999822277855EEEEEE228EEEEEEEEEEEEEEE0F12969611696696999696F66F6FF6F6FFL
..........6969969K9KK99666999K9919966166682225EEEEEE96665IH28EEE6F6666966F6FFFF199669116666699699666FF6F0606FF01
.........F9696666969666996669K61196FF666222EEE999669696965I28E666F66699666FFFFFF11K9691166669696996F6FFFFFF66F0FL
........199666996696KK999699991199F9K62229F99FK99996666699825E66F6FFK66696666FFF0FL6K991166F6669699F6F6F6FF6F60FN
.......F696999696696K9999669691690996969666699KK9K96669666582E96K6F696996666FF6FFFF196691166666969699666F6FFFFFFFN
.......19999969696699K699K999199069666999K999K9KK99999699K952969666666696966FFFF600FL96991166969669F99660FFF66FF00L
......1669K9996966999KKKK99911991K9909KK69699K999996699966992696666666969966FFFFFF00L996991966666969F99F6FFFFF000FL
.....16669999699696999K69K66166F996KK99KK999999999K99K699699299669F999K696F6FFF0FFFF0L99669166FFF996969906FFF66FFF0L
.....166996999999969699KK99119199999969969699K99K9K9K96999669269966F666666K66F66FFFF0FN9F961166F966666F99FF6FFF0F00L
....F6669666999K969999M999K190969969999K9699K69999K9K6969699996K966F6696999F66FFFFFFF00N9666116966969FFF99FFFF0F0FF1N
....09666669996K99966699K9199F96996999K99969996K9KKK999696969999K6666FF6999F66FFFF0FFFFN69669166669FF6FF699FF0FFFF00N
...1999699K9999K9699699KKK19096F9999K999K999996999K9K969699969M6K6699699666666FFFFF01F001999F6166666FFFFFF9900FF00000L
...09666F9999KKK9K96669KK0K9096K699KK9K9K9696699999996996666996999699666666906F6F0FF0FFFN6996611F6F6666F6FF9FFFFF0000L
...199FF9999M9KK69999699K1KF966K99999K99KK9K999K699K9K9999696999996666666666F66F66F1FFF0FL6666FL6FFFF66F6FFF9FFF00F01N
..09F69969999996K99999991K906699996999KK9999699M9999K9KM6669969K9699996F6669666F66660000FL9666611666F66F6FFF99F0000FF1N
..09699669969969996969991K0969969666999KK99K9666K999999966969996999996666FFF6966FFF0F0F0FFL999661F69F6F66FFFF990F00001N
..09699669699K9K9K999991191966999999969K999999969669KK996666696996999966F66FF6066F6FFF0F00N9966611F6FF6F69F0F090F0F0F0N
.F66966999966K99K9699990990K6696966696K69MK9969M96KK99K6K9996999966K96K6FF66F666F6F1F000F0N9666F6166F66F696FF069F00000N
.09669999966699K6K96666160996999K696966999M99699996699K996696999999969666F66F6F66F6000000F0N9669F1FFF6FFFFFFFFF9000101N
.0696669969966969MKK699191996966966996699K99996966699K999KK69969669999666666666666FFFFF0101N96666F1FF6FF66FFF0F900FF01NL
.066699999966969K9K99919916669966K9699696M999699966999699K66969699699669FF666F96666F0FF0100N9969F61FF66FF69F60FF900001LN
.1966969996966969996961KFF96699696996999699K9K9966699KK99K96996699F6996F66F6FF66F96FFF0001001690F61F66FFFFF06F0F90100LNN
.0666969996666699969K91909F99999K9669666999K99696996999K9999669696699666F6FF6FF6FFF6F0000111N66666F16FF66066FFF09001101N
.09F99999999669999K99K1K1669966K99696696969996K9996966K996999966FF966966FF666FFFFF66FF000101N696F6F1F60FF0FFFFFF990011NN
016F66996966999996KKK91916669669K6K66969K6999KK99969999K9699966969F66666F666FF66F6FFFF00010LNF96F6F1FFFF066FF0FF091101NN
0666699996966696996K616909F69669K6999969996K9KKK999666969K69966699669969FFF6F66FFF6F010F0011NF6666F1F0FF0FFFFFF0091111LN
11666696669666996699619916F69999699KK969996F9K69696669669K999666666F6666666F66606FFF66F0010LLF6K9FF1F66F00F6FFF009001LNN
106666996699666669699196099696969K999K69696699K966969969999669669666666696FFF6FF0FFFFFF00101NFFFF691F6F0FF0FFFFF09011LNN
00FFFF969996699969696169166696966996969969999699999969969999996966669966666F6FFF00660FF00101NFF66661F0FF00FFF0FF09101LNN
L16F6F96K6666966969661906FF09699K96996969969969699699K999669969666666969666FF6F0FF0666F01F10LL666F61F6F0F000FFF0F01L1LN
.1666696969999666999F16K06969666969K999999F966999969996999966966696666696696666600FF0FF0F00LNF6FF6F166FFF0000F00F010LLN
.066F69966969F996666619919666966669966969966696999969666F9666669666F6F6F6FF6F90FF0F0FFFF0011NFF1F6F1FF000000F0F00011LNN
.0F66699696696696696611K066FFF99F9999F699999999696K999696F69966K96FF66FFFFF6960FFF60F0FF000LN0FFF6F1FFF00F010F0000111NN
.1FFF96966969669FF69961909FF6666666996969669699699999696696F669669966F6FF6F66FF0F000F0F00011NFFF0FF166FFFFFF10000001LNN
.01FF6F96666669666969619066966FF66699699F99999699999F9969F69996969F96FFFFF66F66F000000F0F011NFF1FFF1FFFF0FF000001001NN
.L1F6FF69666666666FF691F0669666F966669969669666999996666696669696666F6FFFFFF6FFF0000061F000LNFFFFF01F0FFF0F1F0010111NN
..16FFFF99F66F96966F6F1909F66F66F6996996996666666669969666666669666F66F6FFF6FFFFFF0F0F001001NFFFFF1F0FFF00010100111NLN
..00F666696FF69666666611166F66F669F9696696696666666696966666666666666FFFF606F6FF000FF0000111NF6F0F1FFFFFF000110100LNN
..1066FFFF9FF6F66699F661606FFFF6F6996696699966F69666696999666FF969666FFF0FFFF660F0FF0011011NF6F00F100FF00F0011010LNNN
...LFF6F6FF96F666F666F6161F6666666FF6666K66966969999669969666FF666966FFFF00F1FFFFF001111001N60F0F1F0F000FF0010L11LNN
...1L6FFFFF6F6696F9606FL1L66FF9966F6FF6669996FF966669669666FFFFFF666FFF0F6FF00FFF00F000011LNFF00F0F0000F00010111LNNN
...LL6FFFFFFFF666F9660661F16F699F66F66996F699FF6F6F6F6666666FF66F66F6FFF60000FFFF0F0011111NFFFF0111010FF0100011LNNN
....L1F6F6F6FF666666F6F6110FF6F9666F66F669669666F6F969F6666966FF66FFFF66000006FFF000111L11NF0FFF10F0000F0100FLLNNNN
.....LFFF0F0FFF66F69FF6661LF66F6F6FFF66F969669666FF6F9666666FF6FFF6F96F6FFFFFFFF000F10111LNFFFF1101000000011L1LNNN
.....LN6F69FFF60FFF666F6F0116F6FFFF9F6FFFF96696FF66F669966F666F6F6FFF6FFF00FFF0F0001L011LNF000F1000001110011LLNNN
......L1F0F0F0F666F6F6FFF61LF66F666F6F6FF6F9666666FFF6F696F66F666F966FFF0FFF0F00F0000611LN000F100F0100101110LNLNN
.......L0FFF0F0FFF666FFF00111F666FFFFFF6666F696FFFFFF06666FFFFFF6F6FFFFFFF0FF0F00000011LN0F00110F10011111L0LNLNN
........L000F0F0F6FFF6FF6FF11FFF6F6F66F6F6FF66F666FF66F666666F6FFF666FFFFF00000F01000001NF10F1000110011LL11NLNN
........LL00F00FFF0F6FF0FF60100F6FF6F66F6FFFF66F6F666FF66F66FF60F0FFFFFF6F0F00101101011N010F0F100011L11LLLNLNN
..........LF0F01FF166FFF0FFF0L0FFFF6FFF6F0F6666F66FFF6FFF6F66FFF00F00060FF00F000L000111N000000100100011NNNNNN
...........1FF0F0FFFFFFF06FF6F1000FF6FFFFFFFFFF66F6FFFFF6FFFFFFF0F00F0FFFF00F011011111N0F6010110110111LNNNNN
............L0100F0FFF0FFFFFF0FL100FFFFFF0F66F6FF6666FF00F066FFFFFF00F0FFF0000111101LNFL1001010011101LNNNN
.............L0110F0FFF6FFFFFF0010FFFFFF000FFF6F6F66FFF0F06F0FFF00F0F0F60FFF01111111N000000110L111LLNNNNN
..............NN1L0F0FF6FF1F001111FFFFF0F0FF0F6F6FFF0FFF0F0F0FFFF0F00600F00F01111L1LN0000111111LLLNNNNN
................L0LFFF00F0FF01F11L0FF0FFFF00FF06FF6FFF00F00FFF0F0F0001001F111110L1LN10001011L1LNNNNNNN
.................LN00F0100000001111010FFFF1F0FFF6FFFF0FFF06FFFF0FF00000011010011LNN1110111L1NNNLNNNN
...................NN006000F0000101110F000600F00F0FFFF0F000F0FFF00F0100110001001NNL111111NNNNNNNNN
.....................NN01000L0010111111F001001F00FF00FF00110FF0F0010111001111L1NNNNNNNNNNLLNNNNN
.......................NN00F000L10100011110F10100F0FFFFF600F01000F0110110011LLNNNNNNNNNNNNNNN
.........................NNNN011L1LL1F1NN11L1100110F000F6000100001110100111LNNNNNNNNNNNNNNN
.............................NNNLNNNN1NNNL011111100000000001111F10100L1LLLLN
.....................................N....LLN0011110111001001101100011LLNNN
.............................................NN111000011111110110111LLNN
...............................................LNN1L10010011LLLL11LNNN
..................................................LNNNNNNLLNNNNNNNN
..........................................................N
`);

  const amber = layer(14, 29, 42, `
............T
........TUUTQUUTU
......TTQQQQRQQQRUU
.....TQeQQQQRQRRRSSf
....TeQeeQaQQQQRRRSSf
...TQQQeaaaaaQQRRRRRSU
..TQQQeaaaaaaQQQRRRSSSf
..TQQQaaaaaaaQRRRRRRSSV
.TQQQQaaaaaaQQRQRRRSSSTf
.UQQQQaaaaaQQRQRRRRSSSTV
.TQQQQgeaQQQQQRQRRRRSSTV
.UQQQQQQQQQQQQRRRRRSSSTV
URQQRQQQQQQQQRRRRRRSSSTUV
.UQRRQRQQQRQRRRRRRSSSSUV
.TRRRRRQRQQRRRRRSRSSSTUV
.URRRRRRRRRRRRRRRSSSSTUV
.fRRRRRRRRRRRRRSRSSSTTUV
..URRRRRRRRRRRSSSSSTTUV
..fSSRRRRSRSSSSSSTTTTTV
...fSSSSRRSSSSSSSTTTTV
....fSSSSSSSSSTTTTUTV
.....fSTSSTSSTTTTUTV
......fVTUTUTTUUTVVW
........fVVVUVVVVXYZ
............V..WYaXYZ
................WaaYZ
................ZXaYYZ
.................WaYbZ
.................WXabZ
..................WaYYZ
..................ZYaYZ
...................WaYYZ
...................ZaaYZ
....................ZaYYZ
.....................Wabc
.....................ZabZ
......................aabZ
......................Zabc
.......................aadZ
.......................ZadZ
........................aabZ
........................Zabc
.........................aac
.........................ZaYZ
..........................aac
..........................ZaXZ
...........................aac
...........................ZaXZ
............................aac
............................Zac
.............................aYZ
.............................ZaZ
..............................aaZ
..............................Zac
...............................aZ
...............................ZaZ
................................aZ
................................ZaZ
.................................aZ
.................................aaZ
..................................aZ
..................................Za
...................................aZ
...................................Za
....................................aZ
....................................aa
.....................................aZ
.....................................aa
......................................a
......................................aa
.......................................a
.......................................aa
........................................a
........................................ZZ
.........................................c
`);

  const blue = layer(61, 21, 25, `
............k
........kkkkhlkll
......kkhhhhhhhhiln
.....khhhhhhiiiiijin
....khhhohahhhiiiijjl
...khhhoaaaaahiiiiiijn
..khhhoaaaaaahhiiiijjkn
..khhoaaaaaaahhiiiijjjm
.khhhoaaaaaahhhiiiiijjkn
.lhhhhaaaaahhiiiiiiijjkm
.lhihhpoahhhhhhiiiijjjkm
.khhhhhhhhhhhihiiiiijjkm
lihhhhhhhhhhhhiiiiijjjklm
.liiiiihhhhiihiiiijjjkkm
.kiiihihhhiiiiiiijjjjkkm
.kiiiiiiiiiiiiijjjjjjklm
.niiiiiiiiiiiiijjjjjkklm
..ljiiiiiiiiiijjjjkkklm
..njjiiijiiijjjjjjkkkkm
...njjjjjjjjjjjjjkkkkm
....njjjjjjjjjjjkkkkm
.....njkjjjjjkkkklkm
......mmkkkkklllkmm
........nmmmlmmmm
..........Wambc
..........Wadbc
..........Wadbc
..........Wadbc
..........Wadbc
..........ZaWbc
...........adc
...........adc
...........adc
...........adc
...........abc
...........abc
...........abc
...........abc
...........aYc
...........aYc
...........aYc
...........aYc
...........aYc
...........aXc
...........aYc
...........aXc
...........aYc
...........aYc
...........abc
...........abc
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
...........aZ
............Z
............c
`);

  const green = layer(101, 40, 38, `
.........................A
.....................3333OA33A
...................33OOOO2OOO2AJ
..................3OPOOOOO222222A
.................3OOOPOaOO2O2222BJ
................3OOPPaaaaaO22222BBJ
...............3OOOPaaaaaaOO22222BBJ
...............3OOPaaaaaaaO222222BB4
..............AOOOPaaaaaaOO222222BBBJ
..............3OOOOaaaaaOOOO2222BBB34
..............3OOOOrOaOOOOOO2222BBB34
..............3OOOOOOOOOOO222222BBB34
.............A2OOOOOOOO22O222222BB33A4
..............AO22O2OOOOOO22222BBBB34
..............A22222OOO2222222BBBB334
..............322222O222222222BBBB3A4
..............JB22222222222BBBBBB33A4
...............A22222222222BBBBB33A4
...............JBBB222B22BBBBBB33334
................JBBBB2BBBBBBBB33334
.................JBBBBBBBBBB333334
..................J33B33B3B333A34
.................da44333333AA344
.................aabdJ444A4444
................aaXdc....4
................aabc
...............aaYbc
..............WaXdc
..............aabc
.............aabbc
.............aqdc
............aXbc
............aqdc
...........aXbc
..........aabdc
..........aYdc
.........aWbc
........aabdc
........aWdc
.......aadc
.......aWdc
......aWdc
.....aaWc
.....addc
....a.Zc
....aWc
...a.Wc
..aaWc
..a.Z
.a.Wc
aa.c
a.W
.Wc
.Z
`);

  const dimple = layer(51, 101, 9, `
....1
.1111111
111111111
.1111111
.999999
`);

  const hole = layer(98, 91, 9, `
....1
.1111111
111111111
.1111111
.999999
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

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const thrust=pulse(t,9,18,38,55),hit=pulse(t,16,19,20,26),y=round(7*hit);
    place(blue,0,y);
    place(velvet,0,0,0,74,143,1+.025*hit,1-.1*hit);
    place(dimple,0,y);
    if(thrust>.83)place(hole,0,y);
    place(amber,0,y);
    const shake=sin((t-17)*pi/2)*pulse(t,16,18,19,31);
    place(green,round(13*(1-thrust)),y-round(30*(1-thrust)),.14*shake,102,93);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pincushion_hi;
},
function(){
const walljump_hi = (() => {
  // 壁を蹴って跳ぶ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "6e6e90 575470 e0eaff becae4 a3acce 2b3b60 202c4b 3e374f 8489ac ffffff 231c30 526b90 101124 394f75 171c37 fff29a ffdc66 ffc438 eca02b 532136 451d2b 271226 652d2b c17136 a95520 ce771e ffffe3 e2984c f5bf71 a3502a 863e29 843728 ffe8ad 9c1831 ff795b ffaa85 fc5046 6f1232 c52633 420f2b fff0d5 e8363b".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef";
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

  const wall = layer(113, 14, 34, `
.....1100000110010101001100011
...01223222233333322234333323407
.50322222222222222222222212444441
.6020200000000000001100010111704A
5893299999999999292222201224A40007
5124293333333333443444414440A80000
6042293333333443434444114440A00000
6032093333343444444441144440A40000
6033093334444444444441444440A00000
6044023344444444444441744488A00000
6033223334444444444484114880A80000
6033224444444444444444418480A00000
6034224444444433444444118881A00000
6033224444444444444481188881A80000
6133224444444444484811888881A00000
6034224444444888888118888881A10000
6044224444448888888888088881A00000
6033234444444488888888848881A80000
6048134488888888888448888881A00000
6138140080007111111111111111A00000
61847AAAAAAAAAAAAAAAAAAAAAAAA00000
61448880800080000088801100081000AA
6B180800008100000000100800000007A
6BA00880000080000111100011770177A
6BBAA1111011111717111717711117AAC
6BDBBAAAAAAAAAAAAAAAAAAAAAAAAA6EC
6BBBB0101100101111001100010011ECC
6BD80222332223333232323433323411C
6B0322222222222222222222222348881
6B8302000000000000000110080117087
6822299999999999992222292224A40087
6123293333333333444444444440A80000
6032293333333444434444444440A80000
6022193333343444444444444440A80000
6033023333444444444444444440A80000
6133023443444444444444844488A80000
6134223344444444444484444840A80000
6023224444444444444444844880A00000
6134224444444433444444888881A00000
6144224444444444444884888881A80000
6134224444444444488888888881A80000
6134224444444884488888888881A10000
6148224444448488888888088881A00000
6044234444448888888888848881A00000
6044134488888888888448888881A00000
6044180080017111111111111111A00000
61847AAAAAAAAAAAAAAAAAAAAAAAA00000
61848080000080801008800001000000AA
6B080800888011088881101000000007A
6B780808101100801007111001110111A
6BD7A0011111011177117117777711AAC
6BDBBAAAAAAAAAAAAAAAAAAAAAAAAAECC
6BDBB0000011000101011000110011ECC
6BD00923333339223323232444434307C
6B0222222222222222222222212334807
6B030200000000000011011110111704A
6122299999999929992222201224A40007
6123293333333333444444414440A80000
6132293333334343434444114440A80000
6042023333333444444441144440A80000
6123023334444444444441444440A80000
6033023433344444444441744448A00000
6044224434444444444484118440A80000
6033224344444444444444814880A80000
6133224444444433444448118880A00000
6038224444444444444441188881A00000
6044224444444448444411888881A80000
6133224444444884888118888881A80000
6134224444444484888888088881A00000
6038234444448888888888848881A00000
6034134488848888888448888881A80000
6044140080117111111111111111A00000
61407AAAAAAAAAAAAAAAAAAAAAAAA00000
61848800888880011008088110000000AA
6B088880080880000800001111010007A
6D7008008010000081100110010707A1A
6DD770117111001171177111777A77AAC
6BDDD7AAAAAAAAAAAAAAAAAAAAAAAAECC
6DDDB1110008110011010010000111ECC
6DD08922233222223343223234444411C
6D022222222222222222222222233440A
6B8202000000000010000110181117087
6123299999999999222222292224A80081
6122293333333333344444444440A40000
6022293333333343334444444440A80000
6132193333443344444444444440A80000
6133123333884444444444444440A40000
6033023443344444444444844448A80000
6044223444444444444484444440A80000
6144224444444444444444488880A00000
E034224444444433444484888880A80000
6134224444444444444844888880A00000
6044224444444444488888888880A80000
6133224444444888888888888881A80000
E134224444444448888888088881A00000
6048234444444888888888848881A10000
6134124488888888888448888881A80000
6033140081117111111111111111A00000
60087AAAAAAAAAAAAAAAAAAAAAAAA00000
618888400000080000108008010000001A
ED784800088800110008000110100007A
6D781008088001001800177010070777A
6DDAA00007171101177111111177A7AAC
6DDDD7A7AAAAAAAAAAAAAAAAAAAAAAECC
6DDDD0000000111100110001100101ECC
6DD00292233333222334433333333411C
6D029222222222222222222221244334A
6D020200000000000001110010011708A
6023299999999999222222201224A8004A
E123293333333334344444414440A80000
6032293333334444434444114440A80000
E122023333344444444441144440A00000
6034023333884444444441444440A00000
6123123444344444444441744488A80000
6133224434444444444484114880A80000
6044224444444444444448814880A00000
6133224444444433444448118880A80000
E124224444444444448481188881A80000
6144224444444448884811888881A00000
E044224444444888488118888881A80000
6134224444448448888888088881A00000
E134234444448888888888848881A00000
E044134488888888888448888881A00000
E034180080001111111111111111A00000
60487AAAAAAAAAAAAAAAAAAAAAAAA00000
618884480801800880010808101110007A
ED18880010088000100000111010000AA
6D781108000000100100111711010177A
6DDAA000107711011111777111777AAAC
65DDD7AAAAAAAAAAAAAAAAAAAAAAAACCC
E5DD5D55DDDDDDDDDD555556666EEECCC
.E55D55DDDDDDDDDDDD555556666EECC
.CC55555555555555555556666EECCCC
...CCCCCCCCCCCCCCCCCCCCCCCCCCC
`);

  const arrow = layer(17, 16, 84, `
M
.UUUM
.UWWRUUUM
.UWOWWWSTUUUM
.MRRPPPORSSSNUUUUM
..MWPGHHPPPOSWWWWRUUUM
..UWOHFHHHHHOPPOSWWWWNUUUM
..USNOHFFFIIHGGHOPPORSWWWNMMUM
..MNNPHQFFFFFFGGGGGGOPPVRSWWSTUUUUK
...MSPIQFFFFFFFFFFGGGGGGPOOVNNSSSSNMMMM
...USOHHQFFFFFFFFFFFFFGGGGGGOPOONNSWWWRMMMK
...URTOHQFFFFFFFFFFFFFFFFGGGGGGHOPOVSSSWWSNMUMM
...MTTOHQFFFFFFFFFFFFFFFFFFFFHGHGGHHOOPORRRSSSTMMMKK
....MRPHQQFFFFFFFFFFFFFFFFFFFFFFFHHHHHHIOOOONTTTML
....MSVHHQFFFFFFFFFFFFFFFFFFFFFFFFFFFIHIHIIPOVVJL
....URNOGQFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIPPOJKL
....MTNOGQFFFFFFFFFFFFFFFFFFFFFFFFFFHHIIIIIPJKL
.....MWPGGQFFFFFFFFFFFFFFFFFFFFFHHHHHIHIIIPJKL
.....UWVGGQFFFFFFFFFFFFFFFFGGHGHHHHHHHHIIPJKL
.....USROGQFFFFFFFFFFFFGGGGGGGHHHHHHHHIIIJKL
.....MRROGQQFFFFFFFFFFGGGGGHHGHHHHHHHHIIJKL
......MWOGGQFFFFFFFFFFGGGGHHHHHHHHHHHHIJKL
......MWVGHQFFFFFFFFFGGGGGGHHGHHHHHHIIJKL
......USROGQQFFFFFFFFGHGGGGGHHHHHHHHIJKL
......KRRPGHQFFFFFFFFGGGGGHGHHHHHHHIJKLM
.......MWOHGQFFFFFFFGGHGGHHHHHHHHHIJKLNNM
.......MWROGQFFFFFFFGGGHHHHHHHHHHIJKLONNNM
.......MSNOGQQFFFFFFGHGHHHHHHHHHIJKLGGONNNM
.......KNNOHGQFFFFFHGHHHHHHHHHIIJKLGGGGPONNM
........MWVHHQFFFFFGHHHHHHHHHIJJMLGGGHFQGONNM
........MWROGQQFFFHHHHHHHHHHIJMLLGGGGGGGGGONNMM
........MRNOHHQFFFHHHHHHHHHIJMLQQQGGGGGGGGGORSNK
........KNNOHHQFFFHHHHHHHHIJMLGGQQQGGGGGGGHGONTTM
.........MWVHHFFFHHHHHHHHIJMLGGGGQQQGGGGGGGHHOTTTK
.........MWROHFFFIHHHIHIIJMLGGGGGGGQQGGGGGHHHHOTTUM
.........MRNOHHFFHHHHHHIJMLNOGGGHGGGQQGGGGGHHHIOUUUK
.........KNNOIIFIIHIHIIJULNNNOGGHHGGGQQQGGGGHHIIOUUTK
..........MSVIIFIIIIIIJML.KNNNOHHHHGGGQQQGGGGHIIIOOUTK
..........MSTOIIIIIIPJML...KNNTOHHHHGGGQQQGGGGIIGGIVTTK
..........MNTOIIIIIPJUL.....KTTTOHHHHGGGQQQGGGGGHHIIOTNK
..........KUTOIPPIPJUL.......KLTNOHHIHGGGQQQGGGGGIIIHONNMK
...........MRVPPPPJML..........KTNVHIIHHGGGQQGGGGGIIHHVSWRK
...........MRTOOOJML............KNNVVHHHHGGGQQGGGGGHHHGORRRK
...........MNTOVJML..............KNNNVHHHIGGGQQQGGGGHHGGVRRRM
...........KUTVJML................KTNTVHHIIGGGQQQGGGGGGGGVRRRK
............MNMML..................KTTTOIIIIGGGQQQGGGGGGGGORRNK
............MTML....................KTTTOIIIPGGGQQQGGGGGGGGVNNNK
............MUL......................KTTUOIPPPGGGQQQGGGGGGGGPONNK
............KL........................KUMMVPPPIGGGGQQGGGGGGQQGVNTK
.......................................KLUUVPPPIGGGGQQGGGGGGGHHOTTMM
.........................................KUUOIPPIGGGGQQQGGGGHHHHORRTK
..........................................KUUVPPPHHGGGQQQGGGGHHHIONTTK
...........................................KUUVJIHHHGGGQQQGGGGHHHHVTTTK
............................................KUUTVHHGGGGGQQQGGGGHHHHOTTTK
.............................................KTTTVHGGGGGGQQQGGGGHHHHOTTTK
..............................................KTTNVGGGGGGGGQQGGGGHHIHVTTTK
...............................................KTNNVGGGHGGGGQQGGGGHIIIOVTTK
................................................KNNNVGHHHGGGGQQQGGGHHGFIVTUK
.................................................KNTTVHHHHGGGGQQQGGGGHHIIVUUK
..................................................KLNNVHHIIGGGGQQQGGGGIIIIVUUMK
....................................................KNNVIPPIIGGGQQQGGGGIIPPVNNUK
.....................................................KNTVJIIIIGGGQQQGGGGIIIIVTUUK
......................................................KTTTVIIIIGGGGQQGGGGPIIIVUUUK
.......................................................KTTTVIIIIGGGGQQGGGGIIIIVUUL
........................................................KTTTVIIIHGGGGQQQGGGIIIHVUTK
.........................................................KTNNVIHHHGGGGQQQGGGIHHHVTL
..........................................................MSNNOFHHHGGGGQQGGGGHIIJTTL
.........................................................USSRROQGGGHGQQQQGGGGGIPJTTL
.......................................................MMSSRPPFFGGGQQQQGGGGGGGIPJUUL
.....................................................MMSWSPPFQFGGQQQQGGGGGGGGGIIJUUL
...................................................MMSWSPPFQFFFQQQQGGGGGGGGGGPPPJUML
.................................................MUSWSPPFQFFFQQQQGGGGGGGGGGGOPPPJML
...............................................MMWWWSPFQFFFFQQQGGGGGGGGGGGOOPPPJUUL
..............................................UWWWSPPFFFFFQQQQGGGGGGGGGGVOOOOPJMML
............................................UMWWSPPFQFFGQQQQGGGGGGGGGGGVOOOOJJMMUL
..........................................MUWWWPPQQQFFQQQQGGGGGGGGGGGVVVVOJJMMMLL
........................................UMWWWPPQQQFFQQQQGGGGGGGGGGGVVVVVJJKKKML
......................................UMWWWPOQQQFFQQQQGGGGGGGGGGGVVVVVVJKKKKLL
....................................MUSWWWPQQQQQFQQQGGGGGGGGGGGVVVVJVJJLLKLL
..................................MMSWWSPPQQQQQQQQQGGGGGGGGGGVVVVJVJJLLLLL
.................................MRWSSPPQQQQQQQQQGGGGGGGGGGGOVVJVJJLLLLL
...............................UUSSRPPQQQQQQQQQGGGGGGGGGGGOOOVVJJLKLLL
.............................MMRSSOPQQQQQQQQQGGGGGGGGGGGOOOOVJJKKLLL
...........................UMRSRPPFQQQQQQQQGGGGGGGGGGGOOOOVVJKKLLLL
.........................MURSROPFQQFQQQQQGGGGGGGGGGGOOOOVOJJKLLLL
.......................UURSRNPGQFFFFQQQQGGGGGGGGGGOOOOVOJJKKKLL
......................URWRNPPGFGGFQQQQGGGGGGGGGGOOOOVOJJKKKLL
....................UUSSRPPGFFGGQQQQGGGGGGGGGGGOOOVOJJKKKLL
..................UUSWSPPGQFGGQQQQGGGGGGGGGGGOOOVOJJKKKKL
................MMSWSPPFQFGGQQQQGGGGGGGGGGGPOOOVJJKKKKLL
..............MMSWSPPFQFGGGQQQGGGGGGGGGGGPPPOOOJKKKKLL
............MUSWWSPQQFGGGQQQQGGGGGGGGGGPPPOOOJJKKKLL
...........USWWSPPQQFFGQQQQGGGGGGGGGGIPPPOOJJKKKLL
.........UUWWSPPQQQFFQQQQGGGGGGGGGGGPPPPPJJMKKLL
........USWWPPQQQFFQQQQGGGGGGGGGGGPIPPPJJMMKLL
........UWSPQQQFFQQQQGGGGGGGGGGGPPPPPJJUMMML
.......USSPQQFFFGQQGGGGGGGGGGGOPPPPPJUUMMLL
.......UWPQQFFGGGGGGGGGGGGGGOOPPPPJJUMMLL
......USWPQFFGGGGGGGGGGGGGVOOOOPJJUMULL
......MWROQFGGGGGGGGGGGGGVVOOOJJUMULL
......MWROQFGGGGGGGGGGGVVVVOJJUUULL
......MRNOQGGGGGGGGGGVVVVVJJMMMUL
......KNNOFGHGGGGGGVVVVVJJMMMMLL
.......MNVHHHIGGGOVVVJVJKKKMLL
.......KNNVHHPPOOOVJVJJKKKLL
........MNTVIPOOOVVJJKLKLL
........KTUUVJJJJJJKKLLL
.........KLTUMMKKLLLLL
...........KLUMKLLLLL
.............KLLLL
`);

  const boot = layer(17, 80, 65, `
....PPPPPPPOPPPPPPPPPPPOPPPOOOPPPPOOPO
..PPFGGFGFGGGGGGGGGGGGGGGGGGGGGGGGGGGIOV
.PFFFGGGGGGGGGGGGGGGGGGGGGHGGGGGHGGHHHHHV
.PQQQQFQQQQFQFFFFFFFFFFFFFFFFFFFFFFFFGGGJ
PQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQFQV
PQFFFFFFFFFFFFFFFFFGFGGGFFGFGGGGGGGGGGHGHJ
OFFFFFFGGFGGGGGGGGGGGGGGGGGGGGGGGHGHHHHHIJ
OFFGFGGGGGGGGGHHHHGHHHHHHHHHHHHHHHHHIHHHIJ
OHGHHHHHIHHIHIHHHIIIIIIIIIIIIIIIIIIIIIIIPJ
VIIIIPPPIPPPPPPPPPPPPPPPPPPPPPOPPPPPOOPOOJ
.OIIPPPPPPPPPPPPPPPPPOPPPOPOPOOOOOOOOOOOJ
.VPPPPPPPPPPPPPPPPPPPPOOPOPPOPPOOOOOOOOOJ
..VJHIIIIIIIPIPIIPPPPPPPPPPPPPPPPPPPPPJJ
....VJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ
......XYYYYYYYZYYZZZZYZZZYYYYYYYYYYYab
......cYYYYYYYYYZYZZZZZZYYYYYYYYYYaYad
......cYYZYYYYYYYYYYYZYYYYYYYYYYYYaaad
......cYYZYYYYYYYZYZZZYYYYYYYYYYYYaYad
......cYYZYYYYYYYYYYZYYYYYYYYYYYYaaaad
......cYYZYYYYYYYYYYYYYYYYYYYYYYYaYYad
......XYZZYYYYYYYYZYYYYYYYYYYYYYYYaYad
......cYZYYYYYYYYYZYZYYYYYYYYYYaaYYaad
......XYZYYYYYYYYYYYYYYYYYYYYYYaYaYYab
......XYZYYYYYYYYYYYZYYYPPPPPPPOYYaaad
......XYYYYYYYYYYYYYYYYPGQQQQFQGVaaaad
......UUUUUUUUUUUMUUUUPFFQFFGHFHIVUMMM
.....TSSSSSSSSRRSRRSRROFFFMMMMGPPJRRRNK
....UWWWWWWWWWWWWWWWWWPQFMMMMMMPVJWWWWWK
....USSSSRRSRRRRRRRRRROQFMMFFFFFFJRRRNTL
....MRRRRNNNNRNNNNNNNNOQGMMMMMMOVJNTTTTL
....MTTUUUUUUUUUUUUUUUOQGMMMMMMVOJMMMMML
.....KTUUMUUUUMMMMMMMMOGHPMMMMVVPJMMKMLb
......LLLLLLLLLLLLLLLLOHIOPPOOJOOJLLLLaaX
......XYYYYYYYYYYYccZYYVOOPVVJVOJZYYYabaaXX
......cYaYYYYYYYYcZZZYYYVJJJJJJJYYYYbbYXXaaXb
......XYaYYaYYYYceeZeZZZZZZZZZZZZZZbbZZZYbaaaXXb
.....XYZYYYYYYcceeeeeeeeeeeeeeeeeebbeeeeeeXcbaaaXXXXXXb
.....XYZYaaYYceeeeeeeeeeeeeeeeeeebbeeeeeeeeeeXXbaaaaaffXb
.....cYZYaYcceeeZZZZZZZZZZZZZZZZbbZZZZYYZZZZYZZYXXXXXXXbcXb
....cYaZaacZZZZZZZZZZZZYZZYYYYYYbZYYYYYYYYYYZZZYZZYYYZYYXXcXb
....XaaZYcZZZZZZZYZZZZZZYYYZYYYYbYYYYYYYYYYYYYZZZZZYYYYYYaXXcbXb
....cYaZcZZZYZZZYYZYYZYYYYYYYYYYbYYYaYYYYYYYYYYYYYZZZZaYaaYaXXbd
...XaacZZYYYYYYYYYYYYYYYaaaaaaaabaaaYYYYaaaYYYaaaYaaaZZaaaaaYadd
...XXcZZYYYYYYYYYYYaaaaaaaaaaaabbaafaaaaaaaaaaaaaaaaaaZZaaaaffdd
...XXYaZYaaaaaaaaffffffffffffffbfffffffffffffffffffffffZZfffccdd
..caXafZfaaffffccccccccccccccccbccccccccccccccccccccccccZZcccXdd
..XaXffffffccccccccccccccccccccbcccccXcXXcXcXXXXXXXXXXXXXXXXXXdd
..XaXfffcccccccccccccccccccccccbcXXccXXXcXcXXccXXXXXXXXXXXXXXXdd
..XaXaffcccccccccccccccccccccccbccccccccccXXcXXcXcXXXXXXXXXXXXdd
..XaXYaaPPPOPOOPPPOPPPPPPPPOOPOPPOOPPPPOPOOOOOPOOOPPPOOOPOOPOOOV
..PPPPPPFFFFFFGGFGGFFGGGGGFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHGHHHJ
..OGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHIIHHIIIHIIIIIIIIIIIIIIIIJJJJJJd
..VJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJMMMMMK
..USSSSSSSSSSSSSSSSSSSSSSSSSSSSSSRSSRSSRRRRRRRRRRRRRRRRRRRRRRRNL
..MSSSSSSSSSSSRSRRSSRRRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRNNTL
..MSSSSSSSSSSSSSSRRRRRRRRRRSRRSRRRRRRRRRRRRRRRRRRRRRRRRNRRRRNNTL
..MSSRNNRRRRRNNRRRNNNNRRRRRNNRRRRRNNNRRRRNNNNNNNNNNNNNNNNNNNNNTL
..USRRRNNNNNRRNNNNNTLLRRNNNNNNNNNNNNNNNNNNNTTNNNNTNNTNTNTTTNTTTL
..URNNNNNNNNNNNTTNTLddKNNNNTTTTTTTTTTTTTTTTTTUTUUTTUUUUUUUUUUUUL
..MTTUUUUUUUUUUUUUUL...KTUUUUUUUUUUUUUUUUUUUMLLLLLLLLLLLLLLLLLLLL
..KLLLLLLLLLLLLLLLL.....KLLLLLLLLLLLLLLLLLLLL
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
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {round, abs} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 56;
    const run=pulse(t,3,15,16,37),jump=pulse(t,16,30,34,50);
    place(arrow);
    place(wall);
    const x=round(2+27*run-4*jump),y=round(-2-14*run-56*jump);
    place(boot,x,y,-.25*run+.44*jump,46,109);
    if(t>14&&t<23){
     glint(114,96,13-2*abs(t-18));glint(106,113,4);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return walljump_hi;
},
function(){
const bugreport_hi = (() => {
  // 不具合を報告　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "be592a 9a4126 777d9e dbe7f2 202c4b 526b90 8984a6 e0ecfc f8fcff 708daf 965040 ffd895 efb76d d48e55 6c3343 394f75 101124 c2d3e9 a4afd1 3e3652 2b3b60 b3c8dd 97a5c2 5d597d 863e29 db7a2e fff3c3 ffd98b fdbd62 f4fffa 171c37 423858 ef9b43 72302b 451d2b 23203b ffffff 481929 e2984c 652d2b 271226 e4faff c17136 a3502a 9fc3dd b56b46 ffe8b8 635476 fffff4 292136 625e72 1c1729 393047 48445a 100e1c 9c1831 c52633 420f2b e8363b ff795b fc5046 ffd6d0 fff0d5 ffaa85 6f1232 dc5115 be3619 ffe8ad fff4bf ffbb39 ffda76 ff9720 98222a f87817 eca02b ce771e a95520 64182a fff29a ffdc66 ffffe3 843728 f5bf71 807e93 ffc438 532136".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>|";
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

  const board = layer(17, 11, 107, `
.....................................................4
................................................K44KKi44KK4
..............................................KKfffii6ii99F4U
.............................................KfffI6II8IIIlFFFU
...........................................KKffII8888788876lKK44
..........................................KiiII8a888888877776lFFU
..........................................KiI888aaa88887777HHHlKG
.........................................K9I888aaaaa84888777HHHl5U
.........................................K9I88aaaaKKK94KU777HHHJ5G
........................................K9I888aaaKiiij999U777HHHl5U
........................................K9688888KiiDDkjA95U7HHHIJFG
........................................K9I87888KiDmmkkBA5G77HHIJKG
................................22222222K9I88884ijBkkBBCDEFG7HHIJKG2NN22NNV
..........0100000100000110101122333333345677778849ABCBCDEFGHHHHI6JKG3LLLLLMNN01110010111110100011
......OP10QRQRRQQRRRRRRRRRSSR2TT3333333349687778U55AEDEEFKGHHHIIJKGLLLLLLLLLMVSSRSSSRSSSSWSSWSSWW01XY
....O00RRRSSSSWWSWWSWWSWWWWSW2T333333333496877778UFKKEKK4GHHHHIIJKGLLLLLLLLLLZWWWPPPWPWWPWWPPWWPPWWP1XY
...OPRRRRRRaaaaaaaaaaaaaaaaa2TTTTT33TT3TK567777777UGG4GGG7HHHII6JKG333333LLLLLVaaaaaaaaaaaaaaa8SWSSSSWbY
..Oc1RSSaaaaaaaaaaaaaaaaaaaaNaa2222222222222222NN2N2N222NN2N22NNN2NN2222NNNN3LZaaaaaaaaaaaaaaa8aa8WWP0bdY
..O1RRRaaaaaaaaaaaaaaaaaaaaaN22T3T3TTTT333333333333333333333333333LL333L33LMNVZ8888888888888888aa88WPPW1Y
.Oc1SSWaaaaaaaaaaaaaaaaaaaaa22T3333333333333333333333333333333333LLLL3L3LLLLLZZ88888888888888888877P000bdY
.Oc0RSSaaaaaaaaaaaaaaaaaaaaa2aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa333V88888888888888888877U001Xde
.O0RRRaaaaaaaaaaaaaaaaaaaaaa2aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaTTTZ888888888888888888888P0PP1e
.O0SRSaaaaaaaaaaaaaaaaaaaaaa2aTTTTTTTTTTTTTTTTTTTTTTTTTTTT3TT3333333333333LLLLZaaaaaaaaaaaaa88888877PPP0bY
Oc0RRRaaaaaaaaaaaaaaaaaaaaaaNTTTTT3K3T3333333333333333333333333333333L33KLLLLMZaaaaaaaaaaaaaaa888877UPP0bdY
Oc1SSSaaaaaaaaaaaaaaaaaaaaaa2T3TT3f9U33L33LLL3LL33L3LLLLLLLLLLLLLLLLLLLf9ULLLMZaaaaaaaaaaaaaaaa88877GPP1bYe
Oc1SSSaaaaaaaaaaaaaaaaaaaaaaN3L3L4955GMLMLLLMLLMMMMMMMMMMMMMMMMMMMMMMM4995GMM2Zaaaaaaaaaaaaaaaa88877GP00bYe
Oc0SSWaaaaaaaaaaaaaaaaaaaaaaNMMMM2UFG22222222222222222222222222222N222NUFGNNNNZaaaaaaaaaaaaaaaaa8877G001bYe
Oc0RSRaaaaaaaaaaaaaaaaaaaaaaVMMM222G222222222222222222NN22NNNNNNNNNNNNNNGNNNNNZaaaaaaaaaaaaaaaaa8877G000bYe
Oc0SSWaaaaaaaaaaaaaaaaaaaaaaNNM2222222222222222222222222N2222NN2NNNN2NNNNNNNNZZaaaaaaaaaaaaaaaaa8877G101bYe
Oc1RSSaaaaaaaaaaaaaaaaaaaaaaVVVLMMMMMMMMMMM2M222M222222222222222222222222222ZZZaaaaaaaaaaaaaaaaa8877GP0PbYe
Oc0RSSaaaaaaaaaaaaaaaaaaaaaaaNMVZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZVZaaaaaaaaaaaaaaaaaa8877G000bYe
Oc0RRSaaaaaaaaaaaaaaaaaaaaaaaVLMLLMMLLMMLMLMMMMMMMMMMMMMMMMMMMMMMMMMMM22MMM22Zaaaaaaaaaaaaaaaaaa8877GP00XYe
dc0SSWaaaaaaaaaaaaaaaaaaaaaaaaVZMMMM222222222222222222222222222222N2N2NN2N2ZZaaaaaaaaaaaaaaaaaaa8877GPP0bYe
Oc1SWWaaaaaaaaaaaaaaaaaaaaaaaaaaVZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZaaaaaaaaaaaaaaaaaaaaa8877G111bYe
Oc0RSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877GP01bYe
Oc0SWWaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G001bYe
Oc0RRRaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877GPP0bYe
Oc1SSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G001bYe
Oc1RRRaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G0P0bYe
Oc1SWSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G000bYe
Oc1RSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G001bYe
Oc0SSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G111bYe
dc0SWSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G0P1bYe
Oc1SSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa887HG001XYe
Oc1RSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa887HG000XYe
dc1RWSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa787HGPPPbYe
Oc1SWWaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa887HG101bYe
Oc1RSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa88HHG000bYe
dc0WWWaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa8877G11XbYe
Oc0SSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa87H7G001bYe
Oc0SWWaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa88H7G10XbYe
Oc0SRSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa7777G001bYe
Oc1SSWaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77H7GP00bYe
dc1SWSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG0P1XYe
dg0SSSaaaaaaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa87HHG101XYe
Oc1SWWaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
Oc1WWWaaaaaaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
Oc1SSWaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg0RSSaaaaaaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG0P0bYe
Og0WSWaa8aaaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG101bYe
dg1RSSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG0P0bYe
dc0WWWaaaaaaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG111bYe
Oc0SSSaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bYe
Oc0WWPaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
Oc0WWSaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg1RWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bYe
Oc1SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG100bYe
Og0RSSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG101bYe
dc1SWWaaa8aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG00XbYe
dg1WSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG000bYe
Oc1WWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg0SSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bYe
Og0WSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG111bYe
Oc0SSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG000bYe
Og1WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bYe
dg1SSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
dc0SWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
dg0WWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dc1SSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG01XbYe
dc1WPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG1XXbYe
dg1SSSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bYe
dg0WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGX1XbYe
dc1SSWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
dc0WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG10XbYe
Og0SWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dc1SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG1XXbYe
dc0WPWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dc1WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
Og1WWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg1SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
Og1WPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg0WWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bee
Og0WPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11Xbee
dg0WWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bee
dg0PPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
Og0SWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg1SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bee
dg0SWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG01XbYe
Og1SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGX11bYe
dg0PPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11Xbee
dg0WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG011bee
Og1WPWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGXXXbee
dg1SWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG101bYe
dg1WPWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG1XXbYe
dg1WPWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG001bYe
Og1WWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGX1Xbee
dg0SWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG111bYe
dg0W0Paa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11Xbee
Og0WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11bbee
dg1WWWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG11XbYe
dg1WPWaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG111bee
dg0WWSaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG111bee
dg0WPPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG1XXbee
dg1WWPaa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHG101bYe
dg0W0Paa88aaaHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGXXbbee
dg1WWPaa88aaaHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHaaaaaa77HIG1X1bee
dg1WPPaa88aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HHGXXbbee
dg0WWPaa888aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77HIHG01XbYe
dg1WWPaa888aaaaHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHaa777IIGXXXbYe
dg1WWWaa8888aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa7777IHG11bbee
dg1WPPa8888888aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa77777HIIG01XbYe
dg0WPP8888888888888887777787877777777777777777777777777777777777777777777777777777777777777777777HIIGXXbbee
dg0PWW4aa8888888788888888778787777777777777777777777777777777777777777777777777777777777777777H7HII4G11Xbee
dgX00P4a888888787788788878777777777777777777777777777777777777777777777777777777777777777777777H7IIUGXbXbee
dhh1SWU887H888888878887777777777777777777777777777777777777777777777777777777777777777777777H77IIIIUG1XbYee
dhh1P0P48H777HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHHHIIHIIIIIIIIUGXXbbYee
.dgXPWW45FF777HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHHIIHHIIIIIIIIIIKK4UG1XXbee
.dgh100UFKKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFKFFFKFFKKFKKKKKKKKKKK4UUU4G1bbYee
.dhhX111UGGFKKK44K444K4444K444444444444444444444444444444444444444444444444444444U44444444UUUUUUGGGXbXbYee
.YhhhXb0010UGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGXXbbbbYYee
..dhhhhbbbP110111111101111XXXXXX1bXXXXXX1XXXXXXX1X1XX1X1111XXXX11XXXXXXbXXXXXXXbXXXbXXXbXXbXbbbbXbbbYYYee
..YhhhhhhhXbbbbbbbXbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbdYYYYYYe
...YhOhhhhhhhhhhhhhggggggggggggggggggggggggggggggggggggghhghgghhhhhhhhhhhhhhOhOOOOOOOOOOddOddddddddYYYee
....YehhOhhhhhhhhhgghggggggggggggggggggggggggggggggggggggghhhhhhhhhhhhhhhhhhOOOOOOOOOOOOOddddddddYYYYee
......YeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhOOhOOOOOOOOOOOOOdddddddddYYYYeeee
..........Yeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
`);

  const bug = layer(46, 60, 49, `
........................n
...................nnnnnonnnnp
.................qnooooororrrqpp
................qooroororrrrrrrqp
..............qnoooooooo4rrrrrrrqpp
.............nooro444444944444Uqqqqp
.............noKK4ii9i99999995F44Uqs
............n4Kffi999999995555F5FK4Up
............Kffffi99999995555FFFFKKKU
..........4Kffffii999999955555FFKKKKK4U
.........4iiiffffii9995t99t555FFKKK4KKKU
........K999iffffiutuutvs5tuuuutKKKKKK4KU
.......K9999iftttuwwuwuvs9txyyyytutKKK44KG
.......49999uuyyywuuuutvs5uxyyywyxyuutKK4G
......4955tuxxyyywuuuutvs5uxyywyyyyxxxt*KFG
.....495tuxxxyyywwwuuutvs5tyyyyyxxxxxyxxt*FG
.....45u-xzzzzzyyywuuutvs5tyywyxxxxxxxxxyy*G
....4uu-zzzz+zzyywwwuutvs5tyyyxxxx-xxxxxyyy*G
....4u-zz+zzzzyyywwwuutvs5tyyyxx----xxxxyyyy*
...4u-zz+zzzzxxyyyywuutvs5uywxxx--+--xxxyyyyw*
...u--zzzzzxxxxyyywwwutvs5uyyxxx-++--xxxyyyyw*
..u---+++-xxxxyyyyywwutvs5uyyxx--+++-xxxyyyyyw*
..uxx-+++--xxxxyyyywwu*vs5tyyxx--+++-xxxyyyywwv
..uxx-+++-xxxxxyyyywwutvs5uyyxx--+++-xxxxxyyyww*
.uxxx-+++-xxxyxyyyywwwtvs5tyyxx--++--xxxyyyyyywv
.uxxx----xxxxyyyyyywwutvs5tyyxxx--+--xxxyyyyywwv
.uxxx-----xxxxyyyyywwutvsFuxxxxxx---xxxxyyyyywuv
.uxxxxxxxxxxxyyyyywwwwtvs5uxyxxxxxxxxxxxyyyyywuv
.uxxxxxxxxpppxyyyywwwutvsFuxyxxxxxxxpppxxyyywwwu*
uxxxxxxxxpppppyyyyywwwtvsFuxxyxxxxxpppppyyyywwwuv
uxxxxxxxpppppppyyywwwutvsFtxyxxxxxpppppppyyyywwuv
uxyxxxxxpppppppyywwwwutvsFtxyxyxxxpppppppyyywxuv
txyxxxxxpppppppyywwwuutvsFuyyxxyxxpppppppyyywxuv
tyyyxxxxypppppyywwwwwutvsFuyyyyxxyxpppppyyywxxuv
*yyyxxxyxypppyyyywwwuutvsFuyyyxyxxyypppyyyywxwuv
.txyyyyyyxyyyyyywwwwuuuvsFuyyyyxyyxyyyyyyywwxwuv
.txyyyyyyyyyyyyywwwwuuuvsFtyyyyyyyyyyyyyyywxxwuv
.uxyyyyyyyyyyywwwwwwutuvsFtywyyyyyyyyyyyywwxwuv
.tyyyyyyyyyyyyywwwwuuuuvsFtywyyyyyyyyyyyywwxwuv
.*yyyyyyyyyyyywwwwuuuutvsFtwwwyyyyyyyyyyywxwuuv
..tyyyyyyyyypppwwuuututvsFtwwwyyyypppyyywxxwuv
..twyyyyyyypppppuwuuwutvsFtwwwwyypppppyyxxwwuv
..*wwyywyyypppppwuutut*vsFtwwwwwypppppwwxwuuv
...*wwwywwwpppppuuutut*vsFtwuwwwwpppppwxwuuv
....*wwwwwwwpppuuuuwut*vsFtwuwwwwwpppxxwwuv
.....twwwwwwwwuuuuwutttvsFuutuuwwwwwxxwwuvv
.....*vwwwwwwuuuutuutt*vsFtuutuwwwwwwwuuv
.......*wuwwuuuuuuuttt*vsKtuuttuuuwwwuuv
........*vutuuuuuutttt*vsFtuuutuuuuuuvv
..........*vuttuuttttt*vsFtuutttttuvv
............*vvvt******vsKtutttvvvv
................vvvvvvvvsG*vvvv
........................G
`);

  const alert = layer(-35, -33, 71, `
.................................OOOOd
...............................OO//:/:Od
..............................O;/(((():cY
.............................O//(([[)]]:!d
.............................d/(([[[]][]!Y
............................O/(([[[[])]%%!Y
............................O:([[@___&%%%?Y
...........................O/(([_===,,&%/%!Y
...........................O/([[@##,,,~/%/?e
..........................O/(([_=##=,,,&//%!Y
.........................O:(([[_##===,,~////!Y
.........................O/([[_=##=,=,,,~///?e
........................O/(([[_##==,=,=,~//:/!Y
........................O/([[_###=====,,,&///!Y
.......................O/(([_=##========,,&//]:Y
......................d^/([[_##==========,~/%]]!Y
......................O/(([_###========,==,&]%]?e
.....................O:(([[_##===========,=~%%%]!Y
.....................O/([[@###===nnnnp==,,=,&%]]!Y
....................O:(([_###===n<<<ors,==,,,&]]]!Y
....................O:([[_##===n<<<orrqs====,~]]]?e
...................O/[([_=##===poooorqns==,=,,~]]]!Y
..................O^:([[_##====noooorqns===,,,~])]]!Y
..................d/(([_###====noooorqns==,,,,,&]%%?e
.................d/(([_=##=====noooorqns,,,,,,,,&%%%!Y
.................d/([[_###=====nooorrqns,=,==,,,~%%%?e
................O:(([@###======poooorqns==,,=,,,,&%/%!Y
...............O^/([[_##=======noooorqns,=,,,,,,,~/%%%!Y
...............d/[([_=##=======pooorrqns=,,,,,,,,,&%//?Y
..............d^/([_=##========nooorqqns,,,,,,,,,,,&//%!Y
..............O/(([_###========pooorqqps,,,,,,,,,,,~///?e
.............d:[([_=##=========nroorqqps,,,,,,,,,,>>~//%!Y
.............O:([[_##=,========prrorqqps,,,,,,,,,,,>~///?e
............O:[([_=##=====,==,,,poorqns,,,,,,,,,,>>,>&//%!Y
...........O^:([[_##===,===,=,=,noorqns,,,,,,,,,,>,>>~/%%/!Y
...........O/[([_###,,,=,=,,,,==porrqns,,,,,,,,>,,,>>>&%//?e
..........O^/([_=##,=,,,=,=,,,,,poorqns,,,,,,,,,,>>>>>>~/:/!Y
..........d/(([_##,,,,,,,,,,,,,,porrqns,,,,,,,>,>>>>>>>~:::?e
.........O:[([_,##,,,,,,,,,,,,,,norrqns,,,,,,,,>>>>>>>>>~::/!Y
........d^/([[_##,,,,,,,,,,,,,,,prrqqns,,,,>>>>>>>>>>>>@|:///!Y
........d/[([_,##,,,,,,,,,,,,,,,srrrqns,>,>,>>>>>>>>>>@>@~///?e
.......O^:([_,##,,,,,,,,,,,,,,,,,srqns,>>,>>,>>>>>>>>>@@@@~//%!Y
.......d/[[[_##,,,,,,,,,,,,,,,,,,,sss,,,,>>>>>>>>>>@@@@@@@~://?e
......O^:([_,##,,,,,,,,,,,,,,,,,,>,,,>,>>>>>>>>>>>@>@@@@@@_~//%!Y
......d/(([_##>>>>>>,,,,,,,,>,,,,>>p,>,>>>>>>>>>>>>@@@@@@@@~/%%?e
.....O/[([_>##>>>>>,>>,,,,,,,>,>nnnrppp>>>>>>>>@>@@@@@@@@@__~%%]!Y
....d^/([_@##>>>>>>>>>,,,>>,>,>nooorrrqs>>>>>>>>>@@@@@@______~]]]!Y
....O:[[[_###>>>>>>>>>>>>>>>>>>pooorrrns>>>>>>>@@@@@@@@@___&&|]]%?e
...O^:([_@##_@@>@>>>>>>>>>>>>>>nororrrqs>>>>@@@@@@@@@____&_&&&~%%%!e
...d/([[_##@@_@@>@@@>>>>>>>>>>prrrrrrqqps@@@@@@@@@@______&&&&&|%%%?e
..O/[([_@##_@_@@@@@>@>>>>>>>>>>prrrrqqns@@@@@@@@@_@_____&&&&~&&&%/%!Y
.d^:()_@##_@@____@@@@@>@>>@>@>>nqrqqqqps@@@@@@@@@_____&&&&~&&&~&~%%/?e
.d^/([_@##_@_@@___@@@@@@@@>@>@@sqnnqnpss@@@@@@______&&&&&~&&~&&~~%::?e
.d:[[[&@__@__________@@@@@@@@@@@ssspsss@@@@@_______&&&&&~&&~~~~~&~:!?e
d^:())_@@@@____________@@@@@@@@@@@@s@@@@_@______&_&&&&&&&&&&&~~&~|:::?Y
d^:)])_@___________&&___&_________________&&&&&~&~~~~~~~~~~~~~~~~|!!!?e
dc!]]%&|~|~|~|~||||~~~|||||||||||||||||||||||||||||||||||||||||||!????e
dcg:%//:::!!!!!!!::://////////:::::::::::!!!!!!!!!!::://////:::!!!???de
dcg!?%/:!!!!???!!!::://////::::!!!!!!!!!!!!!????!!!!:::///:::!!!!???Ode
dgghg!?????????????????????????????????????????????????????????????OdYe
YgOhhhhhghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhOOOhOOOOOddYde
.YehOOddOOdddOddOdddddddddddddddddddddddddddddddddddddddddddYdYYYYYYee
...Yeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee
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
    const t = frame % 48;
    const step=round(5*sin(t*pi/4));
    place(board);
    for(const s of [-1,1]){
     for(let j=0;j<3;j++){
      const x=70+29*s,y=77+j*14,v=y+(j===1?-step:step)*s;
      line(70+13*s,y,x,v,7,0xff1c0e10);
      line(x,v,x+4*s,v+(j-1)*6,5,0xff371c17);
      line(70+15*s,y-1,x,v-1,1,0xff9e7d77);
     }
     line(70+4*s,67,70+16*s+step,57,5,0xff1c0e10);
     oval(70+16*s+step,57,3,3,0xff371c17);
    }
    place(bug);
    const size=pulse((t+24)%48,12,17,38,44),pop=pulse((t+24)%48,15,17,18,22);
    place(alert,111,54,0,0,0,size+.15*pop);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bugreport_hi;
}
]);
