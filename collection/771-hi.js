window.pixelBatch("771-hi",[
function(){
const umbrellaspin_hi = (() => {
  // 和傘の傘回し　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "e0ecfc 3e3652 1d2148 242e66 8984a6 2a3d7e 635476 c2d3e9 15162b 863e29 271226 c17136 451d2b 652d2b ffe8ad f5bf71 a3502a a4afd1 e2984c f8fcff 100e1c 3d5799 b9d1f0 859ed4 5b74b7 481929 a95520 843728 ffc438 532136 9a4126 72302b db7a2e be592a ebfbff ffffff 292136 393047 1c1729 48445a 625e72 807e93 a8aac0 e8f1ff ce771e eca02b ffdc66 fff29a ffffe3 9c1831 fff0d5 ff795b e8363b 420f2b 6f1232 ff8e9f c52633 d76d4e ffd19e aa4c43 7d3040 4b1d32 eb9262 ffb27a ffe2b6 fc5046 ffaa85 ffd98b fdbd62 ef9b43".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()";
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

  const performer = layer(21, 49, 93, `
..........................................c
.........................................cbcc
.......................................acebdbcK
.....................................aaeddeedbbaK..4
...................................ccededebbbbdbdac6.....c
.....................aaaaaaaaaaaaaadeeedddbdddebbbbacaaaaK
....................beffgghhhhhhcbeddddbdddeddbbddbbbacheK
..................bbffeeeffgggaaefdbddedddebbdbddddbbabaKbc
.................bfgfeeeffggcaeddbbdbaadbdbbbdbbbbabbbddacK
................bffeeeefffgbeeddddebeeKdbbbddbbbbbddddbaabbaK
...............bffeeeefffccedbeeeddbedKdbdbaabababbaabbbdbdbK
..............affeeeeffabeedddddddbadbKbdbaaabbbabbacabbbbacK
..............ageeeefcaeddedeedddddbdKbbbababaabcaacabbaacccK
.............affeeefaeddddddbdiQRdbeKbbbabbaaKKKcaacccccaabcK
.............afddebideeddbbiQQSjTdadKbbbbaccKKKKKKKKKKaaaaccK
.............afdiiikQiQdiQQkjiTTTbaKbbabccacKZZZZZZZZZKKKcKcK
.............aailmlkkkSRkSjTTTbabadcbbacaccKZZZZZZZZZZZ00KKaKK
.............afQlmlnkSjTTTTbbdbdbdaccaabbaKZZZZZZZZZZZZZ071KKK
.............aiilkopnSjRdbbbdbdbbaccabaaKKZZZZZZZZZZZZZ0076KKKK
...........QQQQSknppqrjiTbdddbaaaaacaaaKKZZZZZZZZZZZZZZ0771KKK
...........QSjTQkSsqrjjTddbbbbababccaacKZZZZZZZZaaaaaaZ0071KK
...........RTTaQSSSrjjiTdbabdbbbbbccacKZZZZZZaaaaZZZZaaa71KK
..............aRjjjjiiQTbbdbdabaaaaccKZZZZZZZZZZZZZZZZZ071KK
..............ceRTTiTTTdbbda4aacbaacKZZZZZZZZZZZZZZZZZKK71K
...............ceeeTcbdbbaHHJ44baccKZZZZZZZZZKKKKZZZKKK771
................ceddcaaabHZJJ006ccKZZZZZZZZZZZZZKKKKAAZZZ76
................cdeddcaabHJJJ071KKJJZZZZZtZZZZZZZZZAZZZZZZZ6
.................cddbbcbd4JJJJ71cKJJZZZtttttZZZZZZZZZZZZZZZZZ
.................cdbbbKa4JJJ000H1JJJJZtttttttZZZZZZZZZZ777HH461
..................KbbbdKa4JJ0071K00JJtttttttttZZZZZZZZZZ77HH41
...................cbdddc40007H1K00JJZtttttttZZZZZZZZZZZZHH41
....................addbK6777H4100J00JZtttttZZZZZZZZZZZZZZ41
....................cbbaaa11H11K000000ZZZtZZZZZZZZZZuuuuuu41
.....................Kaaabab1KKK000000ZZZZZZZZZZZZZuuuuuu441
......................Kabaaaaa60000000000ZZZZZZZZZZZZZHHH41
..................33555aaaabbab4077000707707ZZZZZZZZZHHH461.............4
................3..3NMNcaabbaabb67H777777777777ZZZZZHHH461.............H6
.............535N535NNHHcadaaabaa61117777777777HHHHHHH46112..........HHJ06
...........65MYMNNH443HZ6cbaaaaaccKKK6117HHHHHHHHHHH4661L58.........HZZJ06
.........476YMMMNOH71O32JKKKKKKKKKKKKKKK6111HH4444661118538553....HHZJJJ006
........H071YMMMNH071NOO3340714JJJJJJJJH4MHJ61111111OOO8438MMN2.44ZZZJZJJJ6
.......54071MMMMN4071OOONN40714JJJJJJJJJJ44J01NNN3MMNN87H612MN33MHZJZZZJJJJ6
......5Y40H1MMMMN47H1ONOONH77133JJJJJJJJJJJ441NN3YYMY87HH13353YYM6JJZZJJJJJ12
.....5YM40H1MMMM4J71NOOOOH071NNN332JJJJJJJJJJ445YYMM877H135MYMMMHHHJJJJJJJ0J6
....5MMHJ01MMMMN4071NOOOO4071ONNNOO222JJJJJJJJ3MNNO877335MMMMMMMHZ6JJJJJJJ0J1.............2
....3MN4J71MN5555553NOOOO4071LLLL558JJJJJJJJ05NMNO85554MMMMNNNNN4JJ4JJJJJJ0006H4...33333338
....5MN4J7335NMNNMNO353L4J013333388JJJJJJJJJ5NNNO55MMMMMZ6NNNNNN4JJ6JJJJJ00006Z6333OOOOLL58
...5NNN40715MNNMMMMMMMM34J0133238JJJJJJJJ003HH433MMMMNHJJ6NNNNNNN4JJ40J00000006J6ONOOLLL538
...3NNHJ01N5NNONNOOOOOLM33013288000JJ0000J03HJJMMMMNNN6JJJ6NNONOO4JJ60J00070071J1OOOOLLL538
...5NNHJ01O3OOOOOOOOOLLOMO2338N610H44J000335MMMMMMMNNNN4JJ1NOOOLL54J0400077777711OOOOLL5338
...5NO4J01O3OOOOOOOOOLOOOML3M353N64JJ6533MMMMJJ1MMMNNNN4JJ6OOLL5556J060077HH7HH11OOOLL55538
...5NNHJ01OO3NNOOOOOLOOOHHML3MMM334JJ6MMMMMMM4JJ6MMNNNNN4J065555553400477HHHH11J1OOOL555538
..5MNHJ01NOO5MNNNOOOOOOL4JJML3MNM56JJMMMNNMMM6JJ1NNNNNNO6JJ1555553360067H4411N4J1OOOL555538
..3MN4J01OOO3MNNNOOOOOOLHJJ1ML353MMMMJ6NNNNNNN4JJ6NNNOOLL4006553533360H44118NN4JJ6OLL5555338
..3NN4J01OOO3NONNOOOOOLO6JJ6LMNMMMM4JJ1NNNONNN4J01NOLL5L54001555333367H111NNNO4J01OLL5553328
..3MN4J01OOO3ONOOOOOOOOOL4JJ6OMMONN6JJ1OOONONN6J01LLL555560771533323811101NNNN4J01LLL5553328
..3M4J01OOOO33NNNOOOOOOOO4JJ6OOOONOO4JJ6OOOOOOL400655555556071533388NN4J01NNOO4J01L555533328
..3M4J01OOOO53NNNNONNOLOO6JJ6OOONNOO6J06OOLL5556001555555567H13388NNON4J01OOOL4J015L55553328
..3M4J01OOO5N3NNOOOOLLLLLO4J06ONNNOOO40065353333607635355331118801NNOO6J01OLOO6J01L555533328
..3M4J01OOO3N5OOOOOLLLLLLL4J01OONOOOL407135333334071333333388NN401NOOOO401OOLLL401L555533328
..34JJ1NON32O3LOLOL55LLLL54J01OLLLLL56001333333360H13322388P3NN4006OOOO4076LLLL4006555333328
..54J01NNNOO283OOOL555555554J015555555607133333336MMM2888QQQRNN4071OOOO4071LOLL4J715553332288
.5M4J01NNNO4JJ5NOL3555555554001555555540H133333MMMM28828SSSSTNN4071OOOO4071OLLL407155533288
.3NHJ01NNOL4J03O53333MMM3556071555555567H13MMMMM2288328TTTTTT3N4071OOOO4071LOLL4071533388
.34JJ1NOL55HJ0352222353MMMMM60765555535MMMMM32888833328UUVVP53O6071OOOO6071LLLL60715888
.34JJ1LLL54J0128888885322223MMMMM353MMMM338888333333228UUUVP5288471LLOOO471LLL554718
.3400155554J01L5534J6288888867H1MMMMM388881888888888888UUVPP538.61188OOL111L8888611
.3MM015555400155554001228888211188888888WWWWWWXXXXUUUUUVVVPP538......8888888
.400MMM553H001L553H0018PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPL55L2
24J0133MMM0015555H0013801NOOOHJ01OL554J01LLLL4J1LLLL6JJ1LL555538
....188534MMM555540013801OOOOHJ01L555HJ0155LL4JJ6LLLL4JJ65555538
.......284001MMM5400128J1OOOOHJ0155554J0155LL4JJ1LLLL4JJ15555558
...........188L3MMM018J01OOOO4J015555HJ01555L4J01LLLL4J01LLLLLLL8
..............28861MM8J01NNNO4J0155554J0155556J01LLLL6J06LLL55L58
.............JJ1MM8888J01NNNO4J0153534J01355554J1L5LLL4J065555538
.............J01NNNNN4J1NNNO54J0155354J01555554J06LLLL4001LL55558
.............J01NNNN4JJ1NNO554J0155336J01535554001LLLL6001LLLLLLL2
.............J01ONNN4J01NO555HJ015533540133555400155LLL4006LLLLL58
.............J1NNNNN4J01O55554J0155353401333556001555554001LL5L558
............J01NNNNN4J01555554J0155555407135553601355556001LLLLL58
............J01ONOON4J01555554J01555534071335334076353554071LLLLLL8
............J01OOOOO4J01355554J0155553407133553407133333407155L5558
............01OOOOOO4J13355554J015555540713353340713333367715555538
............01OOOOL4J0133355540015555340713333360713333336776555558
............01OOOO54J013333354J015553340713353336713333224771555LLL2
............01OOL5340013233354J0155555407133533347H63322267H13335L58
............1OOO53240013223334J0135555407135533347H133322267H6233538
............1NO53234001222333401353355407135533347H13322226HH1223338
............1O523334001222222401333333607133553367H123222247412888888
............3L222224012288888401888888867188533226H12222286H418HH1BBA
............28888886118889AA0611BC77777611..888886118888844111A611BGA
.................DEFDBGAAA77777CGBDCHH1BBA..9IIII61111111111AAA1BGGGA
.................DFFCAAHHH444444CBGA611BGA..CBBBBGBBBGGBGGGGGGGGG9G9A
.................9IIII61111111111AAA1BGGGA...DGGGGGGGGGG9999999999DA
.................CBBBBGBBBGGBGGGGGGGGG9G9A...CA99DDDDDDDDDDDCDDDCCAA
..................DGGGGGGGGGG9999999999DA......CAAAAAAAAAAAAAAAAAA
..................CA99DDDDDDDDDDDCDDDCCAA....KKKKKKKKKKKKKKKKKKKKKK
....................CAAAAAAAAAAAAAAAAAA
..................KKKKKKKKKKKKKKKKKKKKKK
`);

  const handle = layer(77, 45, 43, `
9999D
9IFIC
9IIIIC
9IIIIC
DBkIBID
.DkkIIC
.DIkIIID
..DkkIIC
..DIkIIIC
...DkkIIC
...DIkIIID
....9kkIIC
....CIkIIIC
.....DkIIIC
.....DIkIIID
......DkIIBC
......DkkIBA
......DIkIIID
.......DkkIIC
.......DIkIIIC
........DkkIIC
........DIkIIIC
.........DkkIIA
.........CIkIIIC
..........DkkIIC
..........DIkIIIC
...........DkkIIC
...........CIkIIIC
............DkkIIA
............DIkIIIC
.............DkkIIA
.............CIkIIIC
..............DkIIIC
..............DIkIIIC
...............DkIIIC
...............CkkIIIC
................DkIIIA
................DkkIIIC
.................DkIIIC
.................CkkIIIC
..................DkIIvA
.................xvvvvvvvvy
.................xwwvwwvwwwx
................vxwwxwwywww-xy
...............vwwvvxyzzyzy-+z
...............vwv*wwvxyx+zx+z
...............vvww----+xxyx+z
..............xvw-++++++-+zx+zz
..............vw-+vxzzzzzzzx+z
..............xw-+vz-x+zx+zx+z
..............x-+vvz-yzzyzzzzz
..............x+vvz+-+++++vxz
..............yzzzzvvvvvvxxzBC
..................zzzzxzzzzBBA
......................z.CkkBGBC
.........................DkBBBAv
.........................Cxvvvvvvvvy
..........................xwwvwwvwwwx
.........................vxwwxwwywww-xy
........................vwwvvxyzzyzy-+z
........................vwv*wwvxyx+zx+z
........................vvww----+xxyx+z
.......................xvw-++++++-+zx+zz
.......................vw-+vxzzzzzzzx+z
.......................xw-+vz-x+zx+zx+z
.......................x-+vvz-yzzyzzzzz
.......................x+vvz+-+++++vxz
.......................yzzzzvvvvvvxxz
...........................zzzzxzzzzA
.............................QkzSjjT9C
.............................RkkSSiiRA
..............................QSSjiiT9A
..............................QSkjiiSRA
...............................QSjijSRDC
...............................RjjiSSjRA
................................QijSSjTDC
................................RiSSSijRA
.................................QkkjiiTDA
.................................RkkijiiRA
..................................QSjjQQTDC
..................................RjjiiQSTA
...................................QjjQQiTA
...................................RjQRQQTA
....................................RQRQTAA
.....................................TTT
`);

  const canopy = layer(13, 34, 133, `
..................................................................Q
................................................................QikQQ
................................................................QmkST
...............................................................QkkkSjT
...............................................................QQSSjTT
..............................................................imRTiTTkR
..............................................................ilkkTSSjT
.............................................................uQSSSjjjiTn
....................................................ununuuuuunuQiiiQRTuuunnnuuun
.............................................uuuuuuupppppppppppRTSjjTTppp/nnuuuunuuunns
........................................uuuuup::pp:::::::::::::::RTT/ppppppppppp/nunun/nunus
....................................uuuu:pp:::::::::ppppppppppppppppppppppp//pp/ppppp/nuuunnsnnn
.................................uunp::::::::ppppppppppppppppppppppppppppp/p/p////p///pp/p/p/nnnnsnn
..............................uuupp:::::ppppppppppppppppppppppppppppppp/pp/pp///pp////////////////nnnnn
...........................uuu::::::ppppppppppppppppppppppppppppppppp//p//p//pp/////////////////q////qnnsn
........................nuup::::ppppppppppppppppppppppppp/p/pppppp/p///////////////////////////qqqqqqq//qnnss
......................uu:::://p/ppppppp//p/pp//pp///p/p/////p///////////////////////////qqq/qqqqqqqqqqqqqqqqnsnn
...................uuu:::////////////////////////p//////////////////////////////////qqqqqqqqqqqqqqqqqqqqquuuuunsns
................uuu:::////////////////////////////////////////////////////qqq/qqq/qqqqqqqqqqqqqqqququuuuuuuuuuunnnsns
..............nuu:::qqqqqqqqqqq//q////q////qq/q/q/qq/q/q///qq/q/qq//qqqqqqqqqqqqqqqqqqqquqqquuuuuuuuuuuuuuunnnnnunnnsns
............uuu::uuuuuuuuqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqququuuuuuuuuuuuuuuuuuunnnnnnnnnssssssss/ns
..........unnuuunnnnnnnnnnnnnuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuunnnnnnnnnnnnnnnsnssssrrrrrrrrrrrrrrrss/ns
........nssssrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrsr/ns
......nuppppppppppp////////////q////q/qqqqq//q/qq//qq/qqqqq/qq/qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq/qqq/qq/qns
....uuppp/p////////qqqqqqq/qqqqq/qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqquuqququququuuqqqqqqqqqqqqqqqqr
...n/p///////qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqququqqqqqqqquqqqqqqqquuquuuuuuuuuuuuuuuuquuuuuuuuuuuuuuuuuuuuuuuuquqqquqns
.nu//q/qqqqqqqqququqqqqqqquqqquqqqqqquuuquuuuqquqquuuquuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuusr
.n/qqquuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuunnunuuuunuunnnnnnnnnnnunnnunnnnunnunnnnnnnnnnnnnnnnnnnunnnrA
iiiQiiiQiiiiiiQiiiiQiiiiiiiiiiiiiQQiQiiiQiiQiiiiQiiQiQQQiiiQQiQQiQiQiQiQiiQQiQQQiiiiiiQiiiiiQiQQQQiQQQiiQiQQQQiQQQQiiQiQQiQiQQQQQQQQR
QkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkSkkkkkkSkkkSkSSkSSSkkSSSSkSSSkSkSSSSSkSSSSSSSSSSSSSSSSSSSSSSSSSSSST
RTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT
.............AAAAAAAAG99999999G9GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG9GG999999999999999D9DDDDDDCDCDCCCAAAAAAAA
.....................AAAAAAAAAAAAGG99G999GGG9G9GGG9GG9G99999G99G99G9999999999999999999D9D9DD9DDDDDDDAAAAAAAAAAAA
.................................AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
..................................................................A
`);

  const measure = layer(-12, -10, 25, `
......XXXXXXXXUUUXXUUUUUP
.....X((((((9DDDDDDDDCAP
QiiiX;;(DCCCBBBGGG99DA)P
.QkUCCCCAAAAAAAAAAAAA)P
.VVVVPPPPPPPPPPPPPPPPPP
.ikkklmmlllkkkSjjjjSjjT
.Qkmmmmmmmmmmmmmmmmmmmm
.ikkklmmllllkkSjjiiSSiT
.ikkklmmlllkkSSjiiiSjiT
.QkkklmmlkkkkSSjiiiSjiT
.QkkUlmmlkkkkSSiiiijjiT
.ikkUlmmlkSSSSjiiiijjiT
.QkkUlmmlSSSSSjiiiijjiT
.QkkUlmmkSSSSjjiiQijjiT
.QkSUlmlkSSSSjiiQQijjiT
.QkSUkllkSSSSSjiQQQjjiT
.QkSUkllkSSSSjjiQQijjiT
.QkSUkllkSSSSjiiQUUUUUT
.QjjjSllSjjjjjiQRRQiiiT
.RTTTTTTTTTTTTTTTTTTTTT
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

  const {sin, cos, round, floor, abs, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const phase=(t+9)%60,a=phase*pi/30;
    place(performer);place(handle);place(canopy);
    for(let i=0;i<8;i++){
     const x=29+(i*13+floor(t*26/15))%104;
     line(79+round((x-79)*.26),47,x,60,1,0xff32126f);
    }
    const f=(phase%30)/30,x=79+round(31*cos(a)),h=34+round(abs(x-79)/5-12*sin(pi*f));
    place(measure,x,h,f*pi*2,0,0);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return umbrellaspin_hi;
},
function(){
const bambooghost_hi = (() => {
  // 節穴の竹おばけ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "7bce43 249459 66d888 3ab570 1c714d 145041 10363a 0a1b2a 124337 a5efa0 ebffbc 50ae3c 102636 100e1c 21643b a6e958 32883c 292136 393047 1c1729 48445a a95520 ce771e ffdc66 fff29a ffc438 eca02b 843728 451d2b ffffff 532136 d5f97a efb76d d48e55 b56b46 965040 ffd895 6c3343 ffe8b8 fff5d7 f8fcff e0ecfc 635476 8984a6 a4afd1 c2d3e9 3e3652 ffffe3 ff8e9f fffff4 9c1831 c52633 ff795b fc5046 e8363b b73558 dd476a 862050 6f1232 ffaeb7 f66385 ffd6d0 420f2b 541842".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-";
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

  const bamboo = layer(11, 66, 138, `
...........................................44444444454454455444444554545544545455554544555
.........................................4429999999999A99999A9AAAA99999999992222232333311445
........................................42222222999999999999999999999999222222223333111114446
........................................49222229999299999999999999922922222222233333311114447
.......................................4222222222929999999999999999929222222223333333111444446
.......................................5222222222299999999999999999299222222223233333111444557
.......................................4232222229229999999999999999222992222233233331111444557
.......................................4222222222999999999999999992299922222232333331114445567........................................0
.......................................5232222222929299999999999999922222222332333331114445557.......................................00
.......................................4222222222292299999999999992222222222233333331144445567......................................00
.......................................4232222222299999999999999929992222222233333311444445567.....................................00
.......................................4222222229222999999999999999929222222223333111144455567....................................007
.......................................4244444444444444444444444444444444545444545544555545567...................................407
.......................................4499999999999999292992992922229222222222222222222222356..................................4007
......................................499999999999999929992922292222222222222222222222222232236................................4007
......................................4A9992229992922922222222222222222222222222222223232333337..............................450057
.....0................................522222222222233233333333333333333333333333333333333131317......................0......510057
.....00...............................631333331313331331131111111111111111111111111111111144447.....................00.....4300447
......00...............................6714444444445444445555555544555555555555555555555555577.....................00.....4310147
.......00..............................5267777777777777777777777777777777777777777777777777767....................407....53300147
.......5045............................5233E0B0000000FFFF0FF0FFFFF000000000BBBBBBGGEEEE8CC5567...................400....423001117
........0035...........................4233E0BB000000000F00FFFF0F0000600000BBBBBGGGEEE88CC5567..................4007...423003117
........50015..........................4222E0B000000000000FF0F666666666666666BBBGGEEE888CC5567.................40057.44230031147
.........503345........................4233E0BB000000000FFF66H666666666666666666GGEEEE88CC5567................41057.42233033117
.........5103226.......................4233E00BB00000000F666HIJHHHHHJJ666666666666EEEE88CC5567...............530057423330033317
..........5002226......................4233E0BB0B0000006666HIIKKKKKKKIHJJHJJJHJ66666EE88CC5567..............530014722230033317
..........520022256....................4232E0B000000066666HKIKIKKKIIKIKKKKKIKIIJHJJHJJJDCC5567.............5330114732200333317
...........520222225...................4222E0B0000006666HHKIKKKKILKKIIKKIIIIIIIIIIHHHMJDCC5567...........44230014722200333317
...........4200222225..................4233EBB0B0006666HKKKKKKMMMNLMLKKKIIIIIIIIIHMMMNMMLC5567..........422300314722203333317
...........622002222255................4333E0BB0006666HKKKKKKMNNNONNPLKIKKKKIIIIIMNNNONNPL5567.........422330331172300333317
............422022222226...............5333E0BBBB6666HKKKKKKMNNOOOOOPQLKKKKIIIIIMNNOOOOOPQR567........4223303331723003333317
............5222022222226..............4333E0BBB666HHKKKKKKMNOOOOOSOOOQRKKKKIIIMOOOOOOSOOOQR67.......4233200333173002333317
.............52200222222255............5333E0BB066HKKKKKKKMNOOOOOSSSOOPQRKKKIIMNOOOOOSSSOOPQR7......42222303333170033333317
.............522200222222226...........5233EBBB66HKIKKKKKKMNOOOTOSSSOOOQUKKKIIMNOOOTOSSSOOOMU7.....422223033331730323333317
..............522202222222225..........5233EBBB6HIIIIKKKKKMOOOOTOSSSOOOMRKKKIIMOOOOTOSSSOOOQU7....422223003333170033333337
..............5222202222232336.........4233EBBJHIIIIKKKKKMNOOOOOOSSSOOOOQRKIIMNOOOOOOSSSOOOOQR...4922230033333170323333317
...............5222002222323236........5233E0B6JIIIKKKKKKLNOOOOOOSSSOOOOMUKKILNOOOOOOSSSOOOOMU..5922233033333317332333317
...............5222202223222237........4333EBB66JIIKIKKKKLNOOOOOOSSSOOOOMUKIILNOOOOOOSSSOOOOMU..5222220333333173223333317
................592220222232337........5333EBB66JIIIKKKKKLNOOOOOSSSSSOOOMUIKILNOOOOOSSSSSOOOMU..422220033333317333333317
................5222220322233336.......5233EBB666JIKKKKKKMNOOOOOOSSSOOOOMUIIILNOOOOOOSSSOOOOMU.5222320333333317223333317
................6222220032333336.......5233EB6666JIKIKKKKLPOOOOOOSSSOOOOMUIIILPOOOOOOSSSOOOOMU.422220233333317333333317
.................5222220323333336......4233EBB6666DKIKIKKRPOOOOOOSSSOOOOLUIIIRPOOOOOOSSSOOOOMU522320033333331733333337
.................5222332023333317......4333EBB66666JKKIIKILPOOOOOSSSOOOMUIIIIILPOOOOOSSSOOOMU742222033333333173333177
..................622222003333317......53338BB66666DIIIKKKLPOOOOOSSSOOOLUIIIIILQOOOOOSSSOOOMU7233303333333317333337
...................633233033333116.....4333EBB666666JIIKIKRQQOOOOSSSOOMLUIIIIIRQQOOOOSSSOOMLU722300333333317333317
....................63332303333317.....5333EBB666666JIIIIKKRQOOOOOSOOOLUIIIIIIIRQOOOOOSOOOLUD73300333333317333117
.....................6333300333317.....53338BBV666666JIIIIKIRQQOOOOOMLUIIIIIIHIHRQQOOOOOMLUDD7330333333317333177
......................6333300333116....43338BBV666666DIIIIIIIRMMMOLLLUIIIIIIHHHHHRMMMOLLLUDDDD3003333317733317
.......................633330033117....5333EBBVB666666DIIIIIIIRUULUUUIIIIIIHHHHHHHRUULUUUDDD67003333317333337
........................633330311116...5333EBBVB6666666JIIIIIIIIIUIIIIIIHIHHHHHHHHJJJUJJDDD66703333317333117............................00
.........................63330011147...5333EBBVBB666666DIIIIIIDDDDDDDDDDDDDDDDDDDDDDDDDDDD55670333117333177......................4555000
..........................6131001147...5233EBBVBBV666666JIIHIHIDDDDDDDDDDDDDDDDDDDDDDDJDDC556713317733317...............454444554400007
............4444455544545..6111004447..4333EBGVBBVB66666DHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDCC55673117013117........4455554423233333000457
00554444444422222222222225..611004447..4333EBBVBBVBB66666JHHJHHHDDDDDDDDDDDDDDDDDDDDDDDCCC5567117011177........4222222223333300011447
..0003222222222222222223235..611004446.4333EBGVBBVBBB6666DDDDHJHHDDDDDDDDDDDDDDDDDDDDD8CCC56671701147........54922223223330000311477
...6600022222222222222222335..64100457.53338BGVBBVBBBB0666666DDDHJDDDDDDDDDDDDDDDDDDDD8CCC5667700147.......44922222222300003333317
.....6330002222222222222222345.7440057.5333EBBVBBVBBB0B006666666DDDDDDDDDDDDDDDDDDDDDD8CCC556700447.......49922222222000333333117
......6722200002222222222233336.64005565333EBBVBBVBBB0B000B66666666DDDDDDDDDDDDDDDDDDD8CCC56670477......449222222200032333333317
........623222000022222332333336.6400675333EBGVBBVBBB00BBBBBBB666666DDDDDDDDDDDDDDDDDDCCCC656757.......422222220000333333333317
.........672222220000333333333336.650075333EBGVBBVBBVBB0BBBBBBBBBBBBDDDDDDDDDDDDDDD8888CCC66777......4522223000033333333333117
...........633232323000033333313156600643338BGVBBVBBVBBBBBBBBBBBBBBBBGDDDDDDDDDDDEE8888CCC5567......4222300003333333333333177
............67323333333000013111111670053338BGVBBVBBVBBBBBBBBBBBBBGBGBGDDDDDDDDEEEE888CCCC5667....5423300003333333333311117
..............63133333333100000111146705333EBBVBBVBBVBBBBBBBBBBBBBBBBGGGGDDDDEEEEE8888CCCC5667..54330000333333333331111117
...............6713113111111100000444665333EBGVBBVBBVGBBBBBBBBBBBBBGBGGGGGGGEEEEEE8888CCCC5667543000003311111111111111147
.................61144144444444400000565333EBBVBBBBBVGBBBBBBBBBBBBBBBBGGGGGEGEEEEEE888CCCC666700000111111111111111144447
..................67777777777455556000053138BGGBBBBGVBBBBBBBBBBBBBGGBGGGGGGGGEEE8EE88CCCCC66670055544444444444444447777
.............................77777777704444444444444444444444454544554444554544454445455455446777777777777777777777
.....................................44999999922292292929922222292222222222222222222222222223356
....................................4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9A999A99999996
....................................4A90000000000000000000000000000000000000000000000000000000027
...................................592222222222222222222222222222222332232222233333233333333333317
....................................5333331331113113111111111111111111111111111111111114111144447
....................................6444444444444444444444444444544454455555555555555555555555667
.....................................67311111111111111111111111111111141114144111144414444444477
.......................................6777777777777777777777777777777777777777777777777777777
.......................................5113331313313333333333333333113311111144444444555566677
.......................................6111111133313333333333333333331111111111444445555566677
........................................51111111331333333333333333333131111111444444455566677
........................................61411111133333333333333333333131111111444444555556677
.........................................671441111111111311111111111111111444444445555566677
...........................................67777777777777777777777777777777777777777777777
`);

  const joint = layer(46, 63, 63, `
......EGGEEGGEEGEEEEEEEEEEGGEEEEEEEEEEEEEEEEEEEEEEEEEEEE8
.....GFF0FFFFFFFFFFFFVFVVFFVVFFFFFFFFFF0F000000BBBBBBGGGE8
....E00000000F0F00FFFFFFFFFFFFF0F0FF00000000BBBBBGGGGEEEE88
....E000000000FFF0FFFFFFFFFFFFF00F0F000000BBBBBBBGGGGEEE8CC
....E00000000000F0FFFFFFFFFFFFFF0F0000000BBBBBBBBGGGGEEE8CC
....E0BB0000000000F0FFF0FFFF0000F0000000B00BBBBBBGGGGEE88CC
....E00B0000000000FF0FFFFFF00F000000000000BBBBBBBGGGEEE88CC
....E0B00B000000F0FFF00FFFFF000F000000000BBBBBBBBGGEEE888CC
....E0BB0000000000F0FF00F00F0000000000000BBBBBBBGGEEEE888CC
....E0BBB000000000000FFF0F0F00000000000B0BBBBBGGGGEEEE888CC
....E0BBB0B00000000000F0000F000000000000BBBBBBGGGEEEEE888CC
....E0BB0BB000000000000000000000000BB0BBBBBBGBGGEEEEEE888CC
....E0BBB0B00000BBB0B0000B0B000BBBBBBBBBBGGGGGGEEEEE8E888CC
....E0BBBB0000BBBBBB0BBBBBBBBBBBBBBBBBBBGGGGGGEEEEEE88888CC
...444444444444444444445545444444545454445454444554455555556
.4499999999999992229992922229222222222222222222222222222222356
.4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA99A99AA9A9A9A9AA99997
4AAA99VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV22236
592992222222222222222222222222222222222232332333323333333333317
533333111133333311111111111111111111111111111111111111411144447
.5144444444444444444444444454444454554554455555555555555555567
.6731111111111111111111111111111111414414141111144444444444477
...677777777777777777777777777777777777777777777777777777777
......CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
`);

  const top = layer(45, 36, 65, `
.............................................................8
.................................................YXXXXYYYYZEEC
...........................................XYYYXXcccaaaaaWXYYZ
.......................................YXYXccccccaaaaaaWWWWWWXYZ
....................................XYYddcdcccccaaaaaaaWWWXWXXXYZ
.................................XXXdddccccccccaaaaaaWaWWWWXXXYYb
..............................XXXdddccccccccccc55655656656WXXXYZb
............................XXdddddcccccccc5555111444455567XXYYZb
.........................XXXdddccdcdcccc5551111444445555677YXYYYb
.......................XXddddddddcdcc5553331111444445556677YYYYZb
.....................XXddddddcddcc5553331111114444455666777XYYZb
...................XXddddcdcddd555333131111114444456666677YXYYZb
.................XYddddcdddcd5523333311111111444555666777XYYYZb
................Xddcdcddcc565323333311111111445555566677XXYXYb
..............YXdcccdddc553323333331131111445555555667XXXYYYbC
............XXddcdcccc5522333333333311111444555555667XXXXYYbCC
...........Xddcccccd55333333333333111144445555556677WXXXXYb8CC
..........Xdcccccd55333333333333311144444454555577WXXXXYYb88CC
........XXdcccccc53O3333333333111114444444455O67WWXXXXYbb888CC
.......Xcdccccc5531OO33333111114444444444445OO7WWWXXXYbE8888CC
......Xcccccc5533131OOO3333114114444444445OOOWWWWWWXXbEE8888CC
.....Xcacccc5131133133OOOOO114114444444OOOOWWWWWWXXbbEE8888CCC
....Xcccccc531111113311144OOOOOOOOOOOOO77aaWWWWWXbbEEEE88888CC
...Xcaccc553111113111141444441444444777aaWWWWWXXbEEEEEE88888CC
..Xcaaaa5111111111114444411444444477aaaWWWWWXWbbEGEEEEE88888CC
.Xcaacc511111111444444414144444777aaWaaWWWWXbbGGEGEEEEE88888CC
.Yaaac5144144444444444444444777aaaaaaWaWWWbbGGGEGGEEEE888888CC
Xaaaaa6144444444444444444777aaaaaaaaWWWWbbGGGGGGEGEEEEE88888CC
Yaaaaa6445555444444444777aaaaaaaaaaWWbbbGGGGGGGGEEEEEE888888CC
Yaaaaa7555555555557777aaaaaaaaaaWWWbbBBBBGGGGGGEGEEEEE888888CC
YaaaWaW77777777777aaaaaaaaaaaWWabbbBBGGBGGGGGGGEEEEEEE88888CCC
YWWWWWWaaWWaWaaaaaaaaaaaaaWWabbbBBBBGBBGBGGGGGEEEEEEE88888C8CC
YWWWWWWWWWWaaaaaaaaaaaWWWWbbbBBBBBBBBBGBBGGGGGGEEEEEEE8888CCCC
.ZbWWWWaWaWaaaaaWWWWWWbbbbBBBBBBBBBBBBBBGGGGGGEGEEEE8E88888CCC
..8ZbbWWWWWWWWWWbbbbbbBBBBBBBBBBBBBBBGGGGGGGGGEGEEEEEE888888CC
..EBBBZbbbbbbbbbBBBBBBBBBBBBBBBBBBBBGGGGGGGGGGEEEEEE888888CCCC
..EBGBBBBGGGBBBBBBBBBBBBBBBBBBBBBBBBBBGGGGGGGGEEEEEEE888888CCC
..EBBBBBGGBGBBBBBBBBBBBBBBBBBBBBBBBBBGGGGGGGGGEEEEEEE88888CCCC
..EBGGGGGGGGGBGBBBBBBBBBBBBBBBBBBBBGGGBGGGGGGEGEEEEEE888C88CCC
..8BGGGGGGBGGBBBBBBBBBBBBBBBBBBBBBBGGGGGGGGGGGEEEEEE88888CCCCC
..84444444444444444444454455445544454444455555555545554445556C
.44999999929299992229922229222222222222222222222222222222222356
.4AAAAFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF9999997
4A99999999999999999999999999999999999999922292222292922222222236
5999922222222222222222222222222222222223232233233333333333333317
5333333331113331111311111111111111111111111111111114141441114147
.51444444444444444444444444544444545455555455555555555555555567
.67311111111111111111111111111111111141111111144444144144444477
...6777777777777777777777777777777777777777777777777777777777
`);

  const chick = layer(57, 26, 64, `
..................................i
............................iihiiifhiihhg
..........................iieeeeeefeeffffhg
........................iieeeTTTTTTTTTfffjjhg
.......................ieeeeTTeeefeeffffffjjjh
......................ieeeTTeeeeeeefffffffffjjg
.h...................ieeTTeTTeeeeeeffeeffffffjjg
..ih................ieeTTTTTTTTeeeeeeeeffffffjjjg
..hehh.............ieeeeeTTTTTTTTeeeeffffffffjjjig
..hffeih...........iefeeTTTTTTTTTeeeeefffffffjjjik
..hffeefhh........iefeeeTTTTTTTTTeeeeeeffffffjjjjig
g..hefeeeehhh.....ieeeeeTTTTTTTTTeeeeeeffDfffjjjjik
.hiiefTTfeTTehg..iefeeeeeTTTTTTTeeeeeeeDDDDDjjjjjiig
.hfifffTTTeeeeeihheeeeeeeeTTTTTeeeeeeeDDDDDDDfjjjiik
..hgjjjjfTTTeeeTTehgeeeeeeeTTeeeeeeeeeDDDTTDDjjjiiik
..hfhjjjfffTTTeeeeeehiheeeeeeeeeeeeeffDDDDDDDfjjjihk
...hgjjjjjfffTTTefeeTefhgeeeeeeeeeeeeDDDDDDDDDjjjihk
...hfhfjjjjjfffTTTeeeeeffhhgeeeeeeeeefDDDDDDDjjjjiihk
....hgffjjjjjjfffTTTeefffeejhhgffeffffDDDDDDDjjLjihk
....hehfjjjjjjjjfffTTffeffjihkeffeefffDDDDDDDjjjMLhk
.....hgfjjjijjjjjjffffffjihgkffefffffffDDDDDjjjjLNLML
.....gegjjjjjiiijjjjjjiiiihkffffffffffffjDjjjjijMllllLML
......hegjjjjiiiiijiiiiiiihkfffffffffffjfjjjjjiiMOOONOONLL
......gfegjjjiiiiiiiiiiihhkfffffffmmmmmmmjjjjjiiMONNNNNNNNLLR
.......hffgjjjjiiiiihhhhhkfffffffmmmmmmmmmjjiiiiLNNPPPPQQQPQURRR
.......gfffgjjiiiiihhhhhhkfffffffjmmmmmmmjiiiiihLPMMMMLLUUUU
........hfffgjiiiiihhhhgkfffjjjjjfjjjjjjjiiiiiiiLQMMUUUU
........gffffgkjjihihggkjjjjjfjjjjjjjjjiiiiiiijiRUUU
.........gfffffgjhhhhggkjjjjjjjjjjjjjjjiiiiiijikhk
..........hfffffkkkiggkiijjjjjjjjjjjjiiiiiihjikhhk
..........gffffffffgkkfgiiiiiiiijiijiiiiihiihkhhgk
...........gjjjffffffffjkkihiiiiiiiiiiihiiikkhhgkk
............gjffffjjjfffjjgkiiihhhihhhiiikkhihhk
.............hjjjfjjfjjjjjjjgkkkkkikkkkkkiihhkk
.............hjjjjjjjjjjjjjjjjjjijkiiiiihhhhk
..............gkjjjjjjjjjjjjiijiiiiiiiihhhkk
................gjiijjjijijiijiiiiiiiihhkk
.................giijiiiiiiiiiiiiiihhhkk
..................kkiihiiiiiiiiihhhhkk
....................kkkihhhhhhhhkkkk
.......................kkkkkkkkk
`);

  const edge = layer(62, 45, 48, `
.............................................YXZ
............................................YaWb
...........................................Xaabb
..........................................YaabC
.........................................Yccb8C
.......................................YYddbE8C
......................................XnnbbEECC
....................................YYddbBGE8CC
...................................YccbbGGGE8CC
.................................YYcabBGGGE88CC
...............................XYaabbBGGGE888CC
.............................YXccbb0BGGEEE88CCC
...........................YYaaab0BBBGEEEECCCCC
.........................XYaaabbBBBGGEEE88CC
.......................XYaabbb0BBGGGGEE8CC
....................XYYWXbb000BBBGGEEECC
.................YYYXXXbbF000BBGGEECCC
..............YYYXXXbbbF00BBBGGGGCC
..........XXYYWWXbbbFF00BBBBGGGCC
.....XYXYYWWXbbbb0F0000BBBGGGCC
YYYYYaaaabbbbE0000000BBBGGCCC
Yaaabbbbb880000BBBBBBBGGCC
Zbbb8C8CCCCBBBBBGBGGBGCC
...........CCCCCCCCCCC
`);

  const tongue = layer(81, 119, 61, `
opppppppppppppo
.pqqqrrrrrrrrst
.orrttuuuuuuuuv.............................................w
..prrvmmxxmmmmyt
..orrrtzmmyyymmvo..........................................o
..osrrrzzmmmmmxxt.........................................ow
...osrstzzmxxxxxxt.......................................pp+
...orrrrvzzxxxxxxv......................................po+
....orrrqtzzxxxxxxt....................................pso+
....orrrqtxzzxxxxxxt..................................ospo+
.....orqqqvxzzxxxxxxt................................ossp+
.....wqrqqqvxzzxxxxxxv..............................psspp+
......oqqqqqtxzzxxxxxxt...........................opsspp+
......wqqqqqtxxzzxxxxxxv.........................orssppp+
.......wqqqqqvxxzzxxmxxxtv.....................oprsvssp+
........oqqqqqtmmzzxxxmxxmtv.................oorrtvsssp+
........wqrrrrvmmxzzmmxmmmmmtuv...........pootttt-sssp+
.........wrrrqrvmmmmzzzmmmmmmmmttttv.oottttttyuut-ssp+
..........wrrrqqvmmmmmzzzzmmmmmmmmmytttyyyyyyuut-sspp+
...........orrrrrtmmmmmmmzzzyymyyyyymyyyuzzzuut-sssp+
...........wrrrrrvmymmmmmmyyzzyyyyyyyyzzzzutut-sssp+
............wrrrrrvyyyyyyyyyyyyyyyyuzzzuuuttt-sspp+
.............wrsrrrtyyyyyyyyyyyyyuuuuuuuttv--sppp+
..............++rssv---yuuuuuuuuuuuttttt---pppp++
................wssssssv------utttt-----pppppo+
.................++sssssssssssv----sssppppoo++
...................w+spssssssppsppppppppoo++
.....................++pppppppppppppooo+++
.......................w++++popooooo+++
............................++++++++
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
    const t = frame % 72;
    const phase=(t+35)%72,a=pulse(phase,6,14,53,61),b=pulse(phase,19,27,45,52),bird=pulse(phase,26,33,40,46);
    const first=round(11*a),second=first+round(11*b);
    place(bamboo);
    if(a)place(joint,0,-first);
    if(b)place(joint,0,-second);
    place(top,0,-second);
    if(bird)place(chick,round(5*bird),-second+round(1*bird),0,83,55,.75+.13*bird,.87*bird);
    if(bird)place(edge,0,-second);
    bend(tongue,y=>[(y-119)*.19*sin(y*.16-t*pi/9),0]);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return bambooghost_hi;
},
function(){
const quetzal_hi = (() => {
  // 長尾のケツァール　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "652d2b 863e29 451d2b c17136 a3502a e2984c 271226 ef9b43 124337 7bce43 f5bf71 50ae3c 32883c 21643b a6e958 102636 0b5b73 10415a 0e7d8e 31c2be 159fa6 62e4d2 e6fff5 a4f8da 0f223e 145041 1c714d 66d888 10363a 249459 0a1b2a 8be4fc 3ab570 a5efa0 fc5046 e8363b c52633 9c1831 420f2b a95520 be3619 98222a 843728 64182a 532136 6f1232 dc5115 ffbb39 d5f97a ebffbc 100e1c ffffff ce771e ffffe3 ffdc66 9a4126 ffc438 be592a fdbd62 72302b 481929 f66385 dd476a 862050 b73558 541842 ff8e9f ffaa85 ff795b fff29a eca02b db7a2e".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]";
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

  const twig = layer(11, 60, 138, `
.D
..CD
..C9D
..CBBCD
..D99EECD
..C999EEE8
..DEEEEEEED
..DEEEEEEEED
..DEEEEEEEEED
..D9EEEEEEEEE8
...DEEEEEEEEEE8
...CEEEEEEEEE998
...8EEEEEEEEE9998
....DEEEEEEEE999F................................................................................................................00102
....DEEEEE99E99BB8.............................................................................................................003334422
....D99E99999E9BBB8...........................................................................................................15555333346
.....899999999EBBCF..........................................................................................................133343777446
......D999999BBEBCF........................................................................................................105347777444442
....10899999BBBBECCF......................................................................................................1777775553333446
..015A58B9BBBBBBCEDF...................................................................................................7777734434433444116
.17777558BBBBBBCCDE88............................................................................................1077777555353555333333446
.077777778FBCBCCCDDFF0001000...............................................................................1107777734343433433433344444106
0A777777777FFCDCDD8FF5AAAAA300000110................................................................0010777777353555355353533353344344116
0553555777777FFD8FFFF773334433533334010001112................................................10010777777743444443343433343344444411110006
0535555555537778FFFFF777777777775553555555533001010010001000.....................1100000007777777733333333335553355535333443444414110066
03355355333553333337777777777777777777777777355533535533344100001000001101001777777777777774334344444343434333334444333434443141411106
0335535555535335535353533333777777777777777777777777777777777777777777777777777777744434434335333335353354333344444444111441441411016
.03433333334443333333333555553555555553557777777777777777777777777777733333353334344444444444433433333333333433333444444441441111066
.244434444444444444433334443333533333553355333333334433444444334434344434333333433343433334443443444114444444114114444441444141106
..2634144334433333333353000000034343433333343335355555535555353533334334443434443333333353333333333334344444414114414141144414006
....2262641111114144444433343300000000000004434433343444343444444444433444443444444444444344400000000000011011111111111100200266
.........266666444441344444444343343333343000000000000033343443434434430000000000000000000000044441441144111114441111111666666
...............266666410000014414144144444441144444411000000000000000000444444444414111111000011110110100112220006666666
.....................26266664111111143433334343444444444444444444444444444344444441444414414141144410111011666666
............................2666226641111101001111111101111444441444441411111000100100010000220000006666666
....................................2666666662410000010000111100144114414444100101000011110066666666
..............................................2666666666666666661000020200022666666666666666
................................................................6666666666666
`);

  const outer = layer(24, 65, 70, `
............................................................G
..........................................................GGH
.......................................................IGGJJKG
.....................................................GILIIIGIIH
...................................................IILJIMMMMMNJH
.................................................IGLLIIMMNNLLJKKH
...............................................GILLJIMMMMNNLLKIIOH
..............................................INLLGGMMMMMNNLKIIGOIG
............................................IILLLIMMMMMMMNLKIIIGOIIH
...........................................INNLIIMMMMMMMNJIIGGGGOIGIH
.........................................IGNLLINMMMMMMNLKGGGGGGGOGGGHO
........................................INNLLINNNMNNMLJIGGGGGGGHOGGHO
.......................................INLLLINNNNNNNLKIGGGGGGHHOIGGO
......................................INLNLINNNNNNLJIIIGGGHHHOOIIGO
.....................................INLNLINNLNNNLKIIIIGGGOOOIIGGGO
....................................INNLLILNLNNNJIIIIIIGOOIIIIIIGO
...................................INNLLILLLNNNKIIIIIGGOKIIIIIGGO
..................................INNNLLINLNNNIIIIIIGOOKIKIIIIGGO
.................................GNLNNNILLNNNIIIIIIIOKKIKIIIIIGO
.................................INLNLGLLLNNIIIIIIOOKKKIKIIIIGO
................................INLLLLGNLNNKGIIIIOKKKKKKKKIIGO
...............................INNNNNILLNNKGIIIIOJKKKKKKKIIIIO
...............................INLNLILLNNKGGIIIOJKKKKKKKIIIGO
..............................INNNNNINNNJIGGIIOKJKKKKKKKIIIO
.............................INNNLNGLNNJIGGIGOJKJKKKKKKIIIOO
............................INNNNLLGNNNKGGIGOJJJKKKKKKKIIO
............................INLNNLLGNNJIGGGOJJJKKJKKKKIOO
...........................INNNLLNINNJJGGGGOJJJKJKKKKIO
...........................INNLNLNGNNJIGGGOJJJJKJKKKIO
..........................INNLNLLNNNJKGGGGOJJJJJJKKIO
..........................INNNLNNLINJKGGGOJJJJJJJIIO
.........................GNLLNNNNNILLKGGGOJJJKKKIIO
.........................GNLNLLLNNIJJIGGOJJJJJJIIO
.........................GNLLLLLNNIJKIGGOJJJJJIIO
.........................GNNLNLLNNIJKGGGOJJJJIIO
........................GNLLNLLLNIIJKGGOJJJJIIKO
........................GNNLLLLNNINJKIIOJJJIIKO
........................GNLLNLLNNINLKIIOJJIIJKO
........................GNLLLLLNGINLIIIOJIIJKKO
........................INLLLLNNGIJJIIIOIIJJKO
........................GNLLLLNNGIJKIIOJIJJJKO
........................GNLLLLNLGIJKIIOJIJJJKO
........................GNLLLLNLGILKIIOJIJJJKO
........................GNLLLLNLGILJIIOJIJKJKO
........................GNLLLLNLIILKIIOJIJJKO
........................GNLLLNNLIMLKIIOIIJJKO
........................GNLLLNLLIMLKIOJIJJJKO
........................GNLLLNLLIMLKIOJIJJJKO
........................GLLLLNLLIMLJKOJIJJKO
........................GNLLLNLLIMLKIOJIJJKO
........................GNLLLNLIIMJKIOJIJJKO
........................GNLLLNLIGMJIOJJIJKO
........................GLLLLNIIMMJIOJJJJKO
........................GNLLNLIGMLKIOJJJJKO
........................GLLLNIIGMJIOJJJJKO
........................GNLLNILGMJIOJJJJKO
........................GNLLIILGMKIOJJJKKO
........................ILLLILIMNIOJJJJKO
.......................GNLLINLGMJIOJJJJKO
.......................GNLLILGMNIIOJJJKO
.......................GLLINLGMJIOJJJJKO
.......................GLIINLGMIOJJJJKO
......................ILLINLIMJIOJJJJKO
......................GNLNNGMNIOJJJJKO
......................ILLNLGMKIOJJJJKO
.....................GNLNNGMJIOJJJJKO
.....................GNLNGMJGOJJJJKO
....................GNLNNNJGOJJJJKO
....................INNNGJGOJJJJKO
...................INNNGJIOJJJJKO
..................GLNNGJIOJJJJKO
.................GLNNIKIOJJJJKO
................ILNNGKOOJJJJKO
...............GLNNIIOJJJJJKO
..............INNNIOOJJJJKJO
............GINNGIOJJJJJKOO
...........GNNNGOOJKJJKKO
.........GGNNGHOJJJJKKOO
.......GGNNNHOJJJKKKOO
.....GINNNHOJKKKKOOO
...GGKNNGOKKKOOOO
HHHHHOOOOOOOO
`);

  const inner = layer(60, 69, 40, `
..............................P
.............................QRS
..........................IGGGGTS
.........................IMMNNLHTS
........................IMNNNLLJHTS
.......................INNNNLLJLJHTS
......................GNNNNLLJJJKOTQS
.....................QINNNLLJJKKIOQQQS
....................QINLLLLJKKKKIOTQQPS
...................QINLLLLJKKKKKIOQQPPUS
...................INLLLLJKKKKIIOQQQPU
..................QINLLVVKIKKIIOQQQPU
.................QGLLLVVVIIIIGOQQQQU
.................QGNLVVVIIIIGOTTTQU
................QINLLVVIIIIGOTTQQU
................QINLVVIIGIGOTTTQU
...............QINLVVKIIIGOWWTQU
...............QINLVVIIIGOWTTTTU
..............PINLVVKIIGGOTWTTU
..............PGNLVVIIIHOWWWTU
..............QGNVVKIIGOWWTWTU
.............QGNNVVIIIGOWWWTU
.............QGNLVVIIGOWWWTTU
.............PINLVKIIGOWWWTU
.............PGNVVKIIOWWWWTU
............QXINVVKKIOWWWWTU
............QGNNVVIIIOWWWTU
............PGNLVVKIOWWWWTU
............PGJLVVKIOWWWWTU
............PGJLVVKIOWWWWTU
............PXGLVVKIOWWWTU
............PXILVVKIHWWWWU
............PXILVVKIOWWWWU
............PXGNVVKIOWWWTU
............PXGJJVKIOWWWTU
...........QXXHJJVKIOWWWTU
...........PXRRGLVVIHWWWTU
...........PXRRGJVVKJHWWTU
...........PXRXHKJVKKOWWTU
..........QXRRRRGLVKIOWWTU
..........PXRRXRGJVKIOWWTS
..........PXRRRRHJJVKJHWWWS
..........PXRRRRRGJVJIOWWTU
..........PXRRRRRHKVVIOWWTU
..........PXRRRRRRGLVIOWWTU
..........PRRRRRRRGJVKJHWTU
..........SRRRRRRRHKVVKOWWWS
...........PXRRRRRRGLVIOWTTU
...........PRRRRRRRGLVIOWWTU
...........PRRRRRRRGJKVOWWTTS
...........SRRRRRRRHKKVOWTTTU
............PXRRRRWWGKVVTTTQU
............PRRRRRRWGKIVTTTU
............SRRRRRRRGKIVTTQU
.............PRRRRRWGJGVVTTU
.............PRRRRRGLKHOVTTU
.............SRRRRRGJGOTVTTU
..............PRRRRGKGOWTVQU
..............PRRRRGIGOWVVU
..............PRRRGJGOWVVTU
..............PRRRGKOWVVTU
..............PRRIKGVVVTTU
..............PRGKGVVTWTU
.............PRGJIVVWWTU
.............PRGIVVWWTTU
............QRIVVVWWWTU
............PIVVWWWTTU
...........QGVVWWWTUU
..........QVVVWWTTU
.........PVVWWTTUU
........QVVWTWUU
......PGVVTTUU
.....QGOTTUU
...QPHOUUU
..PUUUU
PSU
`);

  const quetzal = layer(46, 18, 95, `
....................................................Q
.............................................QQQPQQQRQPPQPQQ
..........................................QQPRXRXRRRWRRRRXRTQPP
........................................PTXWXWRRRXRRWRRWRWRRWWTPP
......................................QTXRXCCCCDCCCCCCCDCCCDWTWTWQP
....................................QPXXCCCEEEEEEEEEEEEE99EBCDWWWWTPP
...................................QRXCCEEE999EEE9999E99999999DCDWTTTS
..................................TXCCEE9EEEEEE9EEEEEEEEE999999998TTTQS
.................................QnC9E9EEEEEEEEEEEEEE99E9E99999999DDWTWS
................................QXCE999EEEEEEEEEEEEEEEEEE9999999B99BDWWWS
...............................TXCE9EEEEEEEEEEEEEEEEEEEE9EEE999999BBB8WWQS
..............................PRCEEEEEEEEEEEEEEEEEEEEEEE99E99999999BBBDQQQP
..............................QXCEEEEEEEEEEEEEEEEEEEEEEEE9E999999999BBB8QQU
.............................QXCEE9EEEEEEEEEEEEEEEEEEEE99EE9999999BB9BBB8QTS
.............................QRCEEEEEEEEEEEEmmmmmEEEEEEEEE9E99999999BBBBC8TS
............................TRCE9E9EEEEEEmmmmEEEEmmmmmmmmE9E99999999BBBBB8QQS
............................TRCEE9EEEEEmmmEEEEEEEEEEEEEEEmmmmPPPQPoPPPPBBC8QS
...........................QRCE99EEEmmmmEEEEEEEEEEEEEEEEE9QPQXXooo2oooRPQPFQPU
...........................QRC999E9mmEEEEEEEEEEEEEEEEEEEQQnnXoo2222222ooRWPSSS
..........................PPRC999E9EEEEEEEEEEEEEEEEEEEQQXXXXoo222222p22ooWTTPS
.........................QRQD9999999999EEEEEEEEEEEEEQQXXXXXXo2222oopppoooWWTTU
........................QRRPRD99999EEE9EEEEEE9EEEEEQXXRXXXXoo222oopppppoooTTQTS
.......................QRRRQRRD9999999EEEE9EEEEEE9QXRXXXRXXoo222ooopppooooTTTQU
......................QRRRSWWRD9999999EE9EEEEE999QXRRXXXXXXo2222oooopoooooTTTQQS
.....................QRRRRRPWWR8999999999999EEEQQXRRRRRRRXooo22ooooooooooooTQQQQS
....................QRRRRRRPRRRRD999999999999EQWRRRRWRRRRRRoo222ooooooooooTTTQQQq
....................QRRRRRRPRRWW8F99999999999PSSWWWWWWWRWRRoo222ooooooooooTTTqqqrdd
....................PXRRRRRQRWRWTW899999mm999999SUWWWWRRRRRooo22ooooooooooqqqrrrrrudd
....................PXRRRRQQPQQQPWR8B9999mm9999999SUURWWRWRRooo22ooJoooooTd))))))))s[dd
....................PXQQPQWRRWWWTPCC89DCDBCmm9DCDB9BBSURWWRRoooooo2ooooooTqrrr))ss))))sdd
...................QQQPQPPSWWWWWWCmmEDmmECmmmmmmEDB9BBBSUUWWWoooooooooooTTqr))s)su[[u)))udd
...................QRPnXXXWSGGGWCmmECmEEDEEECmEE998BBBBBB8SURRRoooooooWTTTdr))suqqqus)su))[dg
..................QRRQXRRWGIMNLmmE9BDE9BDE9BDE99BBFBBBBBCC8TSRWWWWoWWWTTTqrr)s[dgdq[u[[[qqdddgi
.................PRRPXXXRTGMNmmmDE9CDE9CCE9CDE9CCCFBCCBCCCFTTSRWRWWWWWTTTdrsuqdggdq[qddddgiii
.................QXRPXRWTINLmmJDm9BCmEBDE9BDmEBCDFCBCCCCCCD8TTSWWWWWWTTTTdtuqdggdq[qdddgiii
................QRRQXERWTImmLJKDm9CDm9CDm9CDm9CDFCCDDDCDFFFFFQPSWWWWTTTTTdtvvvvvvvvtttxxxi
...............QXRQREETQImmLJKDmEBDmEBDmEBDmEBCDFDDFFFFFWWTQQPQPSWWWTTTTdgtwwwwwwww7]yyi
..............PXRRPEEWQQINNJKKDm9CDm9CDm9CDm9CDFIGGQQTTTTTQQPQQQPPWTTTTTTQv777ww777yy
..............QRRQREWTQILNJKIQCEBDDEBDDEBDDEBDFIMNLGHQTQTQQPPPPQQUUUUTQQQQxyyyyyyyy
.............QRRRQEWTPPGNNKIPCm9CDE9CCE9CDm9CFGMNLLJOQQTQQPPPPQQPPPSSUUUUUajU
............QXRRPEEWQPGNNJIICE9CCE9CDE9CCEBCDFNNLLJKOQQTPQPQQQPQPSUUSUz+-aacU
...........QXRRRQEWQQSGNJIDDBBDDBBCDBBCDBBDDFGNLLJKKOQQPPPPPPPQQSSUUUzz+*/aaj
...........QXRRQERWQPGNLCDBCDDBBDD9BDDBBFFFFINNLJKKIOQQQSPPPPPPSSUUzzzz+/aaacS
..........QXRRREERTPUND8888888D8FFD8FFFFEWQQGNNJKIIIOPSPSSPSSPSUU::zzz+/ZZaaaj
.........QRRRRQERWQQGNLKIGPEWQPPGNJKGQREWQQILNJKIIGOPSSSSPPSUUU:::zzzz+/ZZaabc
.........QRRRQEXWQPGNNJIGPERWQPINLKIGPEWTQQGNNKIIGOUSUUUUUUU:::z:zzz++/ZZaZabc
........QRRRQEETQQUNNJIGOEERTPUNNJKIQEETQPGNNJIGGO::U:::::::::zzzz+++/ZZZZaabc
.......QRRRQEEQPPUNNLIGOQERWQPGNLKIGQEWTQPGNLKGGOYY:;;:YY:;;zYY+;;/YY/;;ZZaabc
......QRRRQEEQPUUGNJIGOPERWTPUNNJIGQERTQPINLKIGO-YYz;;zYYz;;zYY/;;ZYYZ;;ZZaabc
......QRWPEEPPUWINNGGOQEETPQINNLIIOEEWQPUNNJKGGOYY-;;+YY+;;/YY/;;YYYZ;;ZZaabc
.....QRWQEESUUWINNHOOPEEQPUINNJIGOQERTQUGNLJIGO(Y(Y;Y-Y//;/YYYY;ZYYZZ;ZZaaabc
....QWWPEESURWINNHOWPEEPPUILNKIGOPERWQQUNNJIGO(Y((;Y(YYY;YYYYY;YYYZZ;ZZZaaabc
...QWWPEESUWWNNNOOWQEESUUILNNGGOQEETPQGNNLIGOYYY(;;YYYY;;YYYY;;YYYZ;;ZZZaaabc
...PTUEEUURWNNIOWWQEEPUWILNNGOOQEEQPUINNJKGO(YY(;;YYYY;;YYYY;;ZYYZ;;ZZaaaaabc
..PUUEEUQWWNNIOWWQEEUUWINNNOOTPEEPPUILNIGGOYYYYY;YYYYY;YYYYY;YYYZZ;ZZZaaaabc
.PU.EEUTPWNNOOWWEEEUWWINNHOWTPEESUUILNNGOOYYYYYYYYYYYYYYYYZYYZZZZZZZZaZaaabc
...EEQQQWNNOWWWEEUUWWINNOOWQQEEUUUGLNNHOYYYYYYYYYYYYYYYZYYZZZZZZZZZaaZaaabc
..PUQTQPNNOTWWEEUTWWNNIOTTPEEQUUZGNNHOOYYYYYYYYYYYYYYYYZZZZZZZZZZZaaaaaabac
.PUQTQPGOTTTWEEUWWTNNOOTTEEQUUjaNNNOOZYYZYYYYYYZYYZYYYYYZZZZZZZZZZZaaaaaac
PUQQQQIOTTTTPUTTTTNNOTTUEEUUTTTNNOOZZZZZZZYZYYYYYYYYZZZZZZZZZZZaZaaaaaaac
.PSSQHOTQTTPUTTTTGOTUUUEEUTTTNNKOaaZZZZZZZZZZYZZZZZZZZZZZZZZZaZaaaaaabac
....SPQQQQPUTTQTGOUUTTPSUTTTNNOOTjaaZZZZZZZZZZZZZZZZZZZZZZZaZaZaaaaabac
....QQPQPQQQQQUGOQTQTPUTTTTGHOTTTTjaaaaZZZZZZZZZZZZZZZZZZZaaaaaaaabacc
....QQPQPPPUUUPPPQQQSUTQQTGOTTTTTTTjbaaaaZaaZaZZZZaZaZaaZaaaaaaabbacU
...PQQPPUUU...SUUUQQQQQQQGOTQTQTQTQTjbbaaaaaaZZZZaZaaaaaaaaaaaabaccU
...PPUUU..........SUUUQQQPQQQQQQQQQQQjbbbaaaaaaaaaaaaaaaaaabbaaccU
..PSU.................UUUUUQPPQQQQQQQQbbaabbbbbbbbbbbbbbbbaacccUU
...........................UUUUUQPPPPPjcccccccccccccccccccccUUklf
................................UUUUUUPPPPPPPPPSSSSSSSSUUUUUhlfhlf
......................................SUUUUUUUUUUUUUUUUU..flfflfflf
.......................................defgeh.ff..........dfhgfh.fh
.......................................gffgfh.ef..........gefgef.eh
........................................ehieh.fh...........ehieh.eh
........................................f..f..f............f..f..f
........................................f..f..f............f..f..f
........................................h..h..f............h..h..h
`);

  const crest = layer(72, 10, 39, `
................D
................8
.................D
...........D.....8...D
...........8D..m.D8..8
............8..m.D8...D
......8.....8D..m8B8..8...D
.......D..m..DD.m.D8m.D8..8
........DDmm.D98m.D98.D8...D
.D8.....898m.D998mDB8mD9D..D
..88DDD..89C8.D98mDBB8DBB8.DD
....889DCDD99DDB98DBBF8BBF.D98
......8EE98B99DB9BDBBB8DB98DB98
mmmm...89E98B998B998BBB8BB98B9B8
...mmmm.D99989998BBB8BBB8BB98BB98
.......m899998B998BB98BBB8BB98B998
........mm999989998BB98BBB8BB98BB98
........mmmB99989998B998BBB8BB98B998
.........mmmB9998B998BB98BBB8BB98B998
..........mmB999989B98BB98BBB8BB98BBB8
..........8BBB9B9BFB9B8BBB8BBB8BBBFB9B8
...........8BBBBBCFBBCFBBCFBCCFBBCFBCCF
...........8BBBCCCFCCDFCCCFCCDFCCCFCCCF
............DBCDCDFCCDFDCDFDCDFDDDFDCDF
............8CDDDDFD8DF88DF88DFD88F888F
.............FFFFFFFFFFFFFFFFFFFFFFFFF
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

  const {sin, max, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const lift=pulse(t,5,14,29,52);
    place(twig);
    const wave=(y,delay)=>{
     const f=t-delay-(y-70)*.215;
     return max(0,y-76)*.19*sin(f*pi/13)*pulse(f,0,7,21,35);
    };
    bend(outer,y=>[wave(y,7),0]);
    bend(inner,y=>[wave(y,11),0]);
    place(quetzal);
    place(crest,0,0,0,99,34,1,.46+.54*lift);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return quetzal_hi;
},
function(){
const rocketsatchel_hi = (() => {
  // 蒸気の飛行かばん　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "863e29 652d2b e2984c c17136 451d2b 271226 f5bf71 a3502a ffe8ad fdbd62 ce771e a95520 fff29a 843728 ffdc66 ffffe3 ffc438 532136 eca02b 9a4126 ef9b43 ffd98b db7a2e be592a 72302b 481929 263a95 2754be 9fddff 202567 e6ffff 64beff 429dfb 2876df bbf6ff 161441 fff3c3 8be4fc 777d9e f4fffa 5d597d ffffff fffff4 dbe7f2 423858 fff5d7 b3c8dd 171c37 ffe8b8 97a5c2 23203b e8363b ffd895 c52633 efb76d 8984a6 a4afd1 c2d3e9 635476 f8fcff e0ecfc 3e3652".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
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

  const leather = layer(38, 29, 84, `
...................................00011000011101
..............................001006666686666666210111
............................0086666666666626222222622314
..........................00686666666666666622222223333711
.........................0666666666666666622622222223333371
........................062622666666666662622222222233377774
.......................06226666644444444444444444444333377704
......................0222224444444444444444444444444444770704
......................0622244444444444444444444444444444477005
.....................022224444444444444444444444444444444400004
.....................022244444444444444444444444444444444440005
....................02222444444444444444444444444444444444400014
....................02322444444444444444444444444444444444400015
....................02332444444444444444444444444444444444400145
....................12332444444444444444444444444444444444401145
....................02332444444444444444444444444444444444400145
...................0232224444444444444444444444444444444444001114
................0001233334444444444444444444444444444444444011145101
...........00000666133333244444444444444444444444444444444011114522301104
.........006662622221333332444444444444444444444444444444000114537733233711
........06868626666612333322444444444444444444444444444400111145232232333334
...100000000001001000100111000110010011011110001101101101000001111001011111010104
.0788888688886666666626262222266666666266666266666622626622222222222222223222222314
.0299999999999999999999999999999999999999999999999999999999999999999999999999999775
062262222222232222332323222226266622622222232323232332233233333332333333333333333374
122622226226222222226622232322332333333333323233223222232232332223373777773777777705
1233332232322323A222222222222332233333773737373333333223333332333333B333733733777704
16226622222222AACBD22233323323222222322222222332333333333373773777AAEBD3233333333375
02223232222323BFEGH37377337737777733733737773373373337337773777777BFEGD7777777770005
1622222223222BEEGGIH322333223332322223332223333333773333333333337BEEEGAH377337777005
12333377773373BGGIH77737377737377777337333377777777700707007777777BGGIH7070777000045
12222332333377DHAHH32232233323332337337337333777773737773777733373DHAHH7770777770015
1333773773777777H777707777770077770007070000007007077770700000000001H000100001011045
173777777777333733333337337377777700000000000777700777033777707777707000001000010145
.1707000007770077007700700000000007770770000000010001011011111111101110101101001045
.4477707000000770011111111111111111001000100010101011011111414144141414414441414455
..04545555555555555555555555555555555555555555555555555555555555555555555555555555
..16233332332J9K9999999999LL9L999LLLLLL99L9L999999999KKKKMMMMNNNNNNJJOP37707700015
..06226222222N99KK999999999L99L9LL9LLLLL9L99999999999KKKKMMMNNNNNJNJJOP77700000005
..03337373333J9KK99999999999L9L9LLLL99L9L999999999999KKKMMMMMNNNNJJJJOP00000111145
..06222223222J9KKK99999999999LLLL9L99L99999999999999KKKMMMMMMNNNNNJJJOP77077000715
..03332233223N9K9K999999999L999LLLLL9L9L99L9999999999KKMMMMMMNNNNNNJJOP70000100014
..02262226262N9K999999999999LL99L9LLL9L999999999999KKKMMMMMMNNNNNNJJJOP77777700705
..13232332333NKKKKK99999999999LL9L9L999L99999999999KKMMMMMMMMNNNNNJJJOP00001001045
..06222232323N9KK9K99999999999L999LL99999999999999KKKMMMMMMMMNNNNJJJJOP37377707015
..16322232333NKKKKK99999999999999LLLLL9L999999999KKKMKMMMMMMMNNNNNJJJOP00011001015
..12233223232N9KK9K999999999999999999LL999999999KKKKKMMMMMMMNNNNNJJJJOP00111011145
..03733377733NKKKK999999999999999999999999999999KKKKMMMMMMMMNNNNNJJJJOP07770700015
..02333323233N9KKKKK9999999999999L9999L99999999KKKKMKKMMMMMMNNNNNJJJJOP10110010115
..12333222622JKKKK999999999999999999L999999999KKKKKKMKMMMMMNNNNNNJJJJOP07007000015
..03333333333NKKKK999999999999999999999999999KKKKKMKMMMMMMMMNNNNNJJJJOP77770001015
..16222222222JKKK999999999999999999999999999KKKKKKKMMMMMMMNMNNNNNJJJJOP07700700015
..12333377733NKKKKK9999999999999999999999KKKKKKKKKKMKMMMMMNMNNNNNJJJJOP01010110115
..12232222232NKKKKKK99999999999999999999KKKKKKKKKKKKMMMMMMMNNNNNJNJJJOP77000000115
..13777337377J9KKKKK99999999999999999999KKKKKKKKKKKKMMMMMMMNNNNNJJJJJOP00011011145
..02332232223N9KKKKK9K99999999999999999KKKKKKKKKKKMKMMMMMMNNNNNNNJJJJOP00000000015
..12332332322J9KKKKKKKK9999999999999KKKKKKKKKKKKKKKMMMMMMMMMNNNNJJJJJOP10101010115
..13333332333NKKKKKK99999999999999999KKKKKKKKKKKKKKMKMMMMMNMNNNJNJJJOOP07770071015
..16322222332NKKKKKK9K9999999999999KKKKKKKKKKKKKKKMKKMMMMNMNNNNNJJJJJOP07000000115
..13233333223J9KKKKKK999999999999K9KKKKKKKKKKKKKKKKKMMMMMMNNNNNJJJJJOOP01111011145
..02333337333JKKKKKK9K99999999999KKKKKKKKKKKKKKKKKMMMMMMMMMNNNNJJJJJJOP77007000015
..03337337733JKKKKKKK999K9999999KKKKKKKKKKKKKKKKKKMMMMMMMMNNNNNNJJJJOOP11111111145
..12323322322JKKKKKKKK999999999KKKKKKKKKKKKKKKKKMMMMMMMMMNNNNNNNJJJJOOP00000001115
..03337337333JKKKKKKKK99999999KKKKKKKKKKKKKKKKKKMKMMMMMMMNNNNNNJJJJJJOP11111111145
..02333333222NKKKKKKKK9K9999KKKKKKKKKKKKKKKKKKKKKMMMMMMMMNMNNNNJJJJJOOP70000000015
..12333373333NKKKKKKKK99999KKKKKKKKKKKKKKKKKKKKMMMMMMMMMMNNNNNNJJJJJOOP00100111145
..12232322232JKKKKKKKKKK999KKKKKKKKKKKKKKKKKKKKKKMMMMMMMNNNNNNNJJJJJOOP01000001115
..13333733377JKKKKKKKK99KKKKKKKKKKKKKKKKKKKKKKKKMKMMMMMMMNNNNNJJJJJJOOP00011111445
..13333773333JKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMNNNNNNNNJJJJJJPP00000110145
..00007001001100101100001000100000101000000011000101100110011011010001011110100115
.0066262226226662666666666662222262233232222222223222222222222323333223232333333314
.7899999999999999999999999999999999999999999999999999999999999999999999999999999235
022222222222622222232333333333333333233232322322332332233333337733373333373337337705
186626666626266266222222222222226622662222362332233323233223222323323222223323333705
0622232332323332B333322333333233323333333333373377777773333373337333B737777777770014
06222622332233AAEBD23222262662222222323223333333333333333333322323AAEBD3333737777005
13223222332232BFEGH33333333333333337777777333773737733373337377777AFEGH0077000007015
1333233233223BEEEGAH232223222233737337777773337333333333223333737BEEEGIH777737070015
12333733333733BGGIH33777373737373733333377373773777777777707707777BGGIH3733777777705
12322232223323DHIHH73777777007077777737733733333737377777770070007DHAHH7000007707015
1737373333373373H337333377777737337737777770007777770007777007777707H777707070001015
133377707777700000007000000770777777777707000000010101100110010000017000700000010145
.4333333777777777777777007777077707777007000777000770707077000000000000100010100045
.1400111111141111110011101011111114411444444414444414414141111411114144445554544555
...455555455555555555555555555555555555555555555555555555555555555555555555555555
.........450141110111111001111114111114411441111411114114441444444555545555
...........45555000111111411111114111111111101011111111441444444444455555
................4555555555555555555555555555555555555555555555555555
`);

  const tank = layer(24, 32, 49, `
.................AAAAAABAAAABBB
..............AAAFFFFFFCCCEEGIIBBB
.............AECCCFFFCCCCEEGIIIGEGD
.............BCECCFFFCCCCEEGIIIIGIH
.............AAAAAAABBABABBBBAABBDD
...........AACCCCCEEEEEEEEEEEEEEEGBD
...........AFFFFFFFFFFFFFFFFFCFCCCCD
..........AFCCCCCCCCCCCCCCCECCEEEEGED
..........BCECEEEEEEEEEEEEGGEGGGGGGIH
..........BGGGGIIIIIIIIIIIIIIIIIIIIAH
...........BAAAAAAAAAAAAQAABBBBBBBDH
...........DHGIIIRQRQRRRSQRRRRRQRTHH
............DDRQRUUUUSRQSSSSSVVVWXQRQ
...........RRRUUUURRRRSSRRRRQVWWXXWXXQQ
..........RUUUUURRSSSYYYYYSSVQRRQXXXXXXT
........RRSSSURRYYYYYYSSSSSVVVVVWQQXXXXXQQ
.......RSSSSURSYYSSSSSSSSSSVVVVVWWWQQXXXVWT
......RSVSSSRYYSSSSSSSSSSVSVVVVWWWWXXTXXWWWT
......RSSSRYYVVSSSSSSSSSSSSVVVVWWWWXXXTXWWWT
.....RSVSRYYVSSSSSSSSSSSSSSVVVVVWWWXXRRTWWWXT
....RSVVRVVVVSVSSSSSSSSSSVVVVVVWWWWXXRRRQWWXZ
....RSVVQVVRRRRRRQRQRRRRRRRQRRRRQQRQRTRQTZWWXT
...RAAAAAAAAAAAABAAAAAABAABBAABBBAAABBABABAADZ
..AACCEECECCEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGBB
.ACCCCCCEECCEEECEEEEEEEEEEEEEEEEEEEEEEEEGGEGGGGD
.AFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCH
AFFFCNNJCCCCCCCCCCCCCCNJJCCCCCCCCCCCCCEECNJJEEEED
AFCCNa9KOEECCEEEEEEEEJa9KOEEEEEEEEEEEGEGNa9KOGGIH
BEEEJ9KKPEEEEGGGGGGGGN99KPGGGGGGGGGGGGGGJ99KPIGIH
DGGGOKKMPIIIIIIIIIIIIOKKMPIIIIIIIIIAIIAIOKKMPAAAH
.BIAAOPPAAAAAAAAAAAAAAPPPBAAABBABABAABBBBOPPBBDH
.DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAABBABBBBBBBBDH
..DHGIIIIIIIIIIIIIIIIIAAAAAAIIAAAAAAAAAAAAAAAHH
..RVDHHHHHHHHHHHHHHHHHHHHYYHHHHHHHHHHHHHHHHHHRZ
..QVWWVVQVVWVVbVVSSVVVVYYYVWWWWWXXXRRRQTZWXXXRZ
..RWWVVVQVWVVVbVVSVVSYYVVVVWWWXXXXXRRRQTZWXXXRZ
..QVWVWVQVYVVVbVVVVYYYVVVVWWWWWXXXXXRRQTZXXXXRZ
..RVWWWVRVYVVVbVYYYSSSVVVVWWWWWXXXXRRRQTZXXXXRZ
..QVWWVVQVWVVVbYYVSVSSVVVVWWWWWXXXXRRQQTZWXXRRZ
..QVWVVVQVWWVVbVVVVSVYYVVVWWWWWWXXXRRRQTZXXXRRZ
..QWWWVVQVYVVVbVVVVYYYVVVWWWWWWXXXXRRQQTZXXXXRZ
..QWWWWWRVYWVVbVYYYYVVVVVVWWWWXXXXRRRRQTZXXXXRZ
..QWWWWVRWWVVVbYYVVVVVVVVWWWWWWXXXRRRQQTZXXXXRZ
..QVWWWVQVWWVVbVVVVVVVVVVWWWWWXXXXXRRRQTZXXXXRZ
..QVWWWWQVYWVVbVVVVVVVVVVWWWWWXXXXXRRQQTZXXXRRZ
..RWWWWWQVYWVVbVVVVVVVVVVWWWWWWXXRXRRQQTZXXXXRZ
..QVWWWVQVWWVVbVVVVVVVVVVWWWWWXXXXXRRQQTZXXXRRZ
..QVWWWWQVWWVVbVVVVVVVVVVWWWWWXXXXRRRRQTZXXXRRZ
..QWWWVVQWYWVVbVVVVVVVVVVWWWWWXXXXXRRQQTZXXXXRZ
..RWWWVWQWYWWVbVVVVVVVVVWWWWWWXXXXRRQQQTZXXXRRZ
..QVWWWVQVWWVVbVVVVVVVVVVWWWWXXXXXRRRQQTZXXXRRZ
..RVWWWWQWWWWWbVVVVVVVVVWWWWWWXXXRRRRQQTZXXRXRZ
..RVWWWVQWYWWVbVVVVVVVVVWWWWWWXXXRRRRQQTZXXXRQZ
..QWWWWWRWYWWVbVVVVVVVVWWWWWWXXXXRRRQQQTZXXXRRZ
..RWWWWVQWWWWWbVVVVVVVWWWWWWXXXXXXRRRQQTZXXXRRZ
..QWAAAAAAAAAAAABAAAAAAAABAAABBAABABBAAABBBADQZ
..AACCECCCCEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGGBD
.ACCCCCECCEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEGEGEGD
.AFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCH
AFFCFNNOFCCCCCCCCCCCCCNNOCCCCCCCCCCECCEECNNJEEEEH
BFCCNa9KOCEEEEEEEEEEENa9KOEEEEEEEEEEEEEGNa9KOGGIH
BEEEJ99KPEEEGGGGEEGGGJ9KKPGGGGGGGGGGGGGGN99KPIIIH
DGGGJKKKPIIIIIIIIIIIIOKKMPIIIIIIIIIIIIIIJKKMPAAAH
.BIIAOPPAAAAAAAAAAAAABOPPAABABBAABBBBBBBBOPPBBDH
.DIAAAAAAAAAAAAAAAAAAAAAAAABBAAAAABBABBBBABBBDBH
..DHGIIIIIIIIIIIIIIIIAAIIIIAAAAAAAAAAAAAAAAAAHH
..QXDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH
...TXXWWWWWTZZZZZZZZZZZZZZZZZZZZZZZZZZQQXXRZ
....TXWWWWWVVSUUSVVWWWWWWWXXXXRRRQQQQQQQXRZ
.....QWWWWWVVSUUSVVWWWWWWXWXXXRRRQQQQQQQXRZ
.....TXWWWWVVSSUSVWWWWWWWWXXXXXRRQQQQQQQRZ
......TWWWWWVSSUSVVWWWWWWWWXXXRRQQQQQQQTZ
.......TWWWVVSSSSVVWWWWWWWXXXXRRQQQQQQTZ
........QWWVVAAAAAAAAAAAAABABBABAABBQTZ
........TWWWVBFFFFFFFFCCCCCCCEEGGGIHQQZ
.........TWWVBFFFFFCCCCCCEEEEEGIIIAHTZ
..........TWAFFFFFFCCCCCEEEEEEGIIAAHZ
...........TAFFFFFFCCCCCEEEEGGGIIAAAD
............BFFFFFCCCECCCEEEEGGIAAABH
...........ACCFFFFFCCCEEEEEEGGGIAAABD
...........BCCFFFFFCCECEEEEEEGIIAAAAAD
..........ACCCFFFFFCEEECEEEEEGIAAAAAAH
..........BCCCFFFFFEEEEEEEGGGIIAAAAAAAD
.........ACEECFFFFCEEGGGGGGGGIIIAAAAAAH
.........AEEECFFFFEEEGGGGGGGIIIAAAAAAAAD
........BEEEECCFFCEEEGGGGGGGIIIAAAAAAAAH
........AEEEEECCFCEEGGGGGGGIIIIABABBAAAGD
.......AEGEEEECFCCEGGGGGGGGGIIAAABAAAAAIID
....AAAAAAAAAAAAAAAAAAAABAABBABBBABBABABAAAB
..AACCCCCCECEECEEEECEEEEEEEEEEEEEEEEEEEEEEGGBD
..AFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFCCCFFCCCCCCCH
.AFCFCCCCCCCCCCCCCCCCCCCCCCCECCEEECEECEEEEEEEED
.ACCEEEEEEEEEEEEEEEEEEEEEGEEEGEGGGGEGGGGGGGGGIH
.DGGGGIGIIIIGIIIIIIIIIIIIIIIIIIIIIIIIIIIAAIAAAH
..BIAAAAAAAAAAAAAAAAAAAABAAABABABBBBBBBBBBBBDH
..DHGIIIIIIIIIIIIIIIIIIIIIIIIIAAAIAIAAIIAAAAHH
....DHHHH011110111111111111111111111114HHHHH
........02232233323233333333333333333774
.......4323333333333333337773373377777775
........47700000000000000000000011111115
.........555555555555555555555555555555
`);

  const meter = layer(51, 45, 59, `
.............................1
......................010000061100014
...................0008886666B6666623104
.................00888AAAAAAACABBABAB23701
...............0088AAAFFFFFFFFFFFFFCIBAB7711
.............0088AAFFFFFCCCCCCECCEEGGEEIBD7711
............0888AFFFFFFFCCCCCcECEEEGGGIGCGB7774
...........088AAFFFFFFFccccccdcccceeIGGGGGGBD774
.........0066ACFFFFFcccfddddfgdddddheciGGGCFED0711
........0666ACCCFFccdffggggggggggggjhhkeiEECEED7774
........066ACCCFFcffdggggggggjgggggjgjkkkeCEEGGD705
.......062ACCCCFcddggggjjlljjjljjjjjjjgjkkeEEGGID034
......022ACCCCccdggggjjjjlljjjljjjlljjjjjmkeiGGIID334
.....062AECECcddgggjjljjjlljjjljjjlljjjjjjmnniIIIID334
.....022AFECCcdggjjjjlljjjljjjljjjlljjjlmjmmnoIIIAH335
....022ACCECcdggjjjjjjljjjlljjljjlljmjllmmmjmciAIAID334
....06AECECcdggjjlljjjlljjljjjjjjllmjmlmmmmmmmciAIIID35
...022ACEEcdhggjjllljjjljjjjjjjjjjjjmllmmmmppqnciIIAH374
...02AECEEchggjjjjllljjjjjjjjjjjjjmmjlmmmrrpppmcoAAAAD75
..022BCEEchhggjjjjjlljjjjjjjjjjjmjmmmmmmrrrmppqcciAABH774
..122ACEEehggjlljjjjjjjjjjjjjjjjjjjmmmmrrrmmmppmeoABDH705
..12AECECchggjjjlljjjjjjjjjjjmjmmmmmmmmrmmmmmppqeoAABAD05
.023BCEEchggjjjjjlljjjjjjjjjjmmjmmmmmmmmmmmmrppmmeiBBBH774
.123BCEEchggjjjjjjjjjjjjjjmjjjjjmmmmmmmmmrrrrmppqeoBDDH705
.023BCEEchgglllljjjjjjjjjjmmmmmmmmmmmmmmmmmmmmppqioBDDH705
.123BCECehgglllllljjjjjjjmjmmmmmmmmmmmmmmmmmmmppqioDDDH705
.123AFECehggjjjjljjjjjjjmjmmmmmmmmmmmmmmmmmmrrppqioDDDH705
.123AFCCchggjjjjjjjjjjjmmmmmmmmmmmmmmmmmmmrrrrrpqioBBBH705
.02BECCekjjjjjjjjjjjjjjmmmmmmmmmmmmmmmmmmmmmmmmmqqioBBAH05
1333BFECehjgjjjjjjjmjjjmmmmmmmmmmmmmmmmmmmmmmmmqsioDBDH7005
.133AFCCekggjjjjjjjmmmmmmmmmmmmmmmmmmmmmmmmmmmmqsioBBBH705
.123BFCCehggjjjjjmjjmmmmmmmmmmmmmmmmmmmmmmmmmmmqsioBBBH705
.023BFCCchggjjjjjjmmjmmmmmmmmmmmmmmmmmmmmmmmmmmqsioBAAH705
.123BFCCekjjjjjjjmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmssioBAAH705
.123BFEEekjjjjjmjmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmssioBAAH705
.133BEEEEehjjjmjmjmmmmmmmmmmmmmmmmmmmmmmmmmmmqsfioBBAAH715
.4333BFEEekmjjmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmqfsioBAAH7005
..133BCEEekkjjmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmffeioAAAH005
..033DGEGGekmmmmmmmmmmmmmmmmmmmmmmmmmmmmqqmqqfsioBBAAH005
..1333BGGIikkjmmmmmmmmmm0000101114mmmmmmmmmqffeioBABH0705
...133DGIIGikmmmmmmmmmm188888886664mmmmmmmqffseoBBAAH705
...4333DIGGGikmfmmmmmmm137777700005mmmmmqqqfseoBBABH7705
....1333BGGIIekmffmmmmmm4555555555mmmqmmqffseoDBBBH7705
....4333BGIIIiknmffmmmmmmmmmmmmmmmmmmmmqffseeoBBAAH7705
.....1333DIIIIiokmfffmmmmmmmmmmmmqmqmqfffseooBBBBH7705
.....13333DIIAAAikkqfffmmmmmmmmmmqmmfffsceoDDBBBH17705
......43333DAAAABikkkqffffqqqmsssffffsnccoDDDBBH11705
.......43333DAABBBiokknqsfffffffffssnccooHDDBBH11105
........13333DBDBAIIiooknnnnnsnnnnnnoooHHDDDBH11115
........437322DHAIAIIIIiooooonooooooDHHHHDDHH111115
.........4533266DAAIIIIIABBBBoBBBBDDHHHHHDH1111155
...........432668DHGAAIAABBBBBBBBBDDHHHHHH111115
............4226668DHHIABDDDDBDDDDDHHHHH1111415
.............456686623DHHHHHHBHHHHHHH001014455
...............45666223333333H33377700011155
.................4562333333333773777001155
...................555337777737777700555
......................455555575555555
.............................5
`);

  const cloud = layer(-18, 1, 35, `
......tuuvuuuuuvuuuuvuuuuuttuuw
.......uffffffffffffffffffffxw
.......vffffffffxffffffxxxfxyw
.......vfffuffxxffffxfxxfffxyz
.......uuuufuutfffxffxxxffxyvt
......vvffffffxutxxxfffxuyvvvz
.....ufffffffxxxytffuuuufuuutw
.....uffffffffxxywuvffffffffxut
....ufffffffffxxyvfffffffxfxxxyt
....ufffffffxxxxuffffffffffxxxyyw
....uffffffxxxuxufffffffffxxxxyyw
..vtxfffffvuuufuuutffffffffxxxyyvt
..ufufffuuffffxffxyttfffffxxxxxyvww
..vfuxxvfffffffffxxyytffffxxxxyyvz
..vftxufffffffffxxxxyywfffxxxxyyvw
.uffftuffffffffffxxxyywfxxxxxxyyvuz
.ufffvfffffffffffxxxyyytfxxxxxyyuz
.ufxxufffffffffffxxxxyvwxxxxxyyyuz
ttyyxuffffffffffxxxxyyvwxxxxyyyvuz
..txfufxfffffffxxxxyyyvwxxyyyyvvuz
...uuxxxfffffffxxxxxyyvuwyyyyvvuzz
....uufxxfffxxxxxxxyyyuzyyyyvvuuzw
....uufxxxxxxxxxxxyuuufuutvvvuuzzw
....tuxxxxxxxxxxxyuffffffxtuuzzz
....utyyxxxxxxxxyvfffffxxxxtzuz
....tftyxyxxxxyyufffffffxxxytz
....uxtyyyyyyyyyuffffffxxxxvwz
...uwyvtyvyyyyyyufffffffxxyvww
.....wtywwvvvvvuxxfffxfxxxxyuw
.......wwywzzwuzufxfxfxxxyyvzuz
.........wwvvuuvfuutxxxxxyyvzw
...........tufffffxytxxyyyvuz
............uffffxxyzyyyyvuz
............uffffxxywvvvvuz
...........uxfffxxxyvzuzzz
............tffxxxyvzyzuuz
............uxxxxyyvzuuww
............tyyyyvvuzuuz
.............wwwvzzzvuw
...............wzvvvtz
................tvuuz
.................wzz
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

  const {sin, cos, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=(t+30)%64,pressure=pulse(k,5,21,43,57),run=pulse(k,18,26,42,54),dy=-round(run*(13+2*sin(k*pi/8)));
    place(leather,0,dy);
    for(const x of [0,64]){
     const f=((k+(x?6:0))%12)/12;
     if(run)place(cloud,x+48,126+dy,0,0,0,.68+.32*f,.84*run*(.32+.68*sin(f*pi)));
     place(tank,x,dy);
    }
    place(meter,0,dy);
    const a=3.36+pressure*2.85,x=round(80+16*cos(a)),y=round(73+16*sin(a));
    line(80,73+dy,x,y+dy,5,0xff32126f);line(80,73+dy,x,y+dy,3,0xff4650fc);
    oval(80,73+dy,5,5,0xff371c17);oval(78,71+dy,2,2,0xffffffff);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return rocketsatchel_hi;
},
function(){
const okonomiyaki_hi = (() => {
  // ソースをかけるお好み焼き　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "be592a b85924 d67835 ffe8b8 ffffff 10363a 32883c a34720 f49b55 87331c c52633 ff8e9f 6f1232 9c1831 fc5046 420f2b ff795b e8363b 702521 531924 351426 ffc45a be6028 fff4c1 ffda89 9e4427 54202b 76302a eea53f da822e d2764a b45738 e79a64 ffce97 ffe3b2 f2b880 fff8d7 702631 91422f".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabc";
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

  const pancake = layer(13, 34, 135, `
...................................................................P
.....................................................MMMMMMMMPMMPPMOMPMMMMPPMMMMMP
...............................................MMMMMMNNNNNNNNNNNNNNONNNNNNNNNNNNOSPPMPPP
..........................................MMMMMNNNNNNNOOOOOOOOOOOOOILOOOOOOOLLLLLLOOOOLTPPPPP
......................................MMMMNNNNNNNNNON99I9III99IIIII7IIII99IIIII99ISLSSSSLOOLTPPMP
...................................MMMNNNNNNNNN99IIII11171121122211711172121117177I9IIIJSSSTSOOOTPMR
................................MMMNNNNNNNNII9912111211112222227171777711717711177771117IJIISSSSLNOSPPP
..............................MMONNNONN99II11117112222222017112211111771171101179997771711179IIISLLONNLPR
...........................MMMONNOON99I12217122220001127333017121111717117033311170301771117117IJJILOONNLPPP
.........................MMONNNOO79912211122221103431112344301111211117170344361113433001779799977799JOONNNLPP
.......................MMONOLOO99212112220111103344622120344430111127570334430661733444330171177977977IJOOONNLPR
.....................MMONOLO7I92177122223330103443361152103344301122560344430226117033446607770007999979I9JLLONSPR
....................MLNOLOI91111122271213443304430166521111634443012166443017211171770334643003337777777779IJLLOOSR
..................MMOOLL9I1171222271111103344303012121212116033443305364307127172271777036443304397777779777I9ILSSSPR
.................MLNOLL9771222221111122123064433017222212117610334453033151111221117111000334430077797997777799JSSLOTR
...............MMOOLL9I17112221221111210344533445011211211111110034443305111121221177033344034443097977779799799JJSSTTPP
..............MLNOLL771712207121222222034456603543311121121120033033444333077117210033444330033443097919793309979IJTTLOSR
.............MOOLL9921112233300121110334430121063443011222103334433005344433002103344443307715034433777703443779IIIJISSTTR
............MLOLL9111122173444330203346331122226634430121033444530115203344433303444330011175110334430033443379II999IKTTTTR
..........MMLOLL9111122171033454330444662221121260344430334453501752121203334443303307717711771710344304443077779999I9JTTTTPR
.........MLNOL9I7111221111170554443303061111228212033445044566112521212111103344433011711117717171034443007917779799IIIIJTLOTR
.........MOLLI71172212211121050033443301121621212033035443011621117112111033400334433021117717111700334430111797999999I9IJSTMQ
........MLLL9777722112215103344430344430121666203344403344330122111122113354330103344330717777571034405454307777979III999IJMMTR
.......MLOLL91112211112503544433020364433011666344433010344430221111710345430171170334430117757033443505344330779799999I9IKMTTTR
......MOOLLI17100011103345453301211266344302036443306611033444300252103443311111112103443307110344430197034443307999I909II9JTTTTR
.....MLLLL92177333303344435007111118866344330443301116121153644435003344301227717177103344300334430711779033444330990333I9I9KTTTMR
.....MNLLI1111234443330330111111222221603354303082221651552206344435003321121211711775203443304450171771199033444330344399IIIJTMMQ
....MLLLL91722003334443301622112112122665534430222212515122116033454433011212111711757170334430577111171997970334453300099999KMMPMR
....MOLL911110344403344443601211111112054403444302812111112112100533444330012117111111103303443077177711775903303534443309I9IIJPMPQ
...MLLLI17103344330700334466301511120334430133443012122117122033543ABBBC44BAD111717670334440344430677771750334443003344443309IIKPPMR
...MOLLI7113443302711710634443511110344330111034633022212211AD4443AABBEF3AABGC01710663444366133443667777033444330777033344439IIKPMPQ
..MLLL9771733301167721216033444301334430212221036643021ABAADBEC33AABBEHF6AAGBC3303346443051617034436070334433009977979703343III9JPPMR
..POSLI17720001176677177161033443364430252221512064443AEBBBBBBBBBDACHAF16DAEBF4DC044330116161170334430344330779977799999I000II9IKPPPQ
..MOLLI71721127121671151215220334466312521115112103344CEHHHHHHEEBBBBBBBBAACEBFDBBC3007712662117170344430309779999777797I9I9I0IIIKPPRQ
.MLOL97170300722262115112512103034463011111212252150334CFFFFFHAAAHHHHEEEBBBBBBBBDDC3071775671171900334433079979797777779I90333999KPPMR
.POLLI1773443301165111122120334403344502121222512533303AEBCDBCFFFFFFFHHHHHHHEEEBBBBBBBBC1111171733440334433009799977979I903443IIIKPMPQ
.POLLI1713344433056121111033544301035430221222003344533CEBBAABBHHF121CFFFFFFHHHHHHHHEEHHC1117103454309033444330999997795334430IIJKPPRQ
.MOLLI11120334444330117033454301211053445021033444453021DEDBBHAFF3023344460DFFFFFFFFHHHHF71110345307779703354433007999534443099JIKPPPQ
.POLL91772110033444330334443306211257335430354443300DD25DDBBHDF444330443017CHBFAFBEFFFFF43503344309799797753344445300334530IIIJIJKPPPQ
.MNSS9277217717033344330433016662121210344350433011AADBDABBHDF03344433001117DBECBEHF11334530443311177757779900335443304530999IIJJKPMPQ
PLLLI1111271177000033643301716162121750033443005127ABBBDBBAAFF10033344430177DBBFHAF1111034433061777995797779797033344430099IIIJJJKKMMMQ
.POSL9177211103345440634433016612612533440344350277DHHHBBBDFHF0344303344430DDHBFAF1117100334436777995797797977033003344430II9JIIIKPPPQ
.MNLLJ117270334453300663444307112660334430033443301CFHHHHBBBBDC44301103344ADDHBFCBC71033440544660171979979970334443303344430IIIJJKMMPQ
.PNLOI7170334443301111103344330112634433017103444530DAADHHHHBBBAC0621170ABDBCHBFFHF1034443503344330777979003344433099903344330IJJKMMMQ
.MNLOI1773444300775112111033443003344306677210335543ABBBBBBBBBBBBBBDADDDADDBADBHCFF33443077770344633079033444433066I9I9I033443IIJKMMPQ
.MOLLI9773330711757711111270344334433116671121205344AEHHHHHHHHEHEEEBBBBBBBBBBBBCF334433511999103366433034443300979699999990343IJJKMMMQ
.PSLLJ9917007777711171111227033443002116611112122035CFFFFFFHHHAAAHHHHHHHEHEEHHHFFC433051777797975364643305309957996I99999I0000IIKKMMMQ
.MRNOOI7773333071177711111270333443012116777111726500334DDECFFFFFFFFFFFFFFFFFFFFFF30177777777775030363445330957795I9I9II903339IJKMMMQQ
.PPNNL99793444335177111211733440344330117571112226603303DCHAFCABFFCFFFHHHHFF54DBFF43017717179790344406334443350759699II033443IIKKMMMQQ
.PPLLLI9790334455307777770334430033443025177711200634433DAFFFFCAABBEAFCFFHFF33DBHFC443077577953344330770333454330966990344430IIKKMMMQQ
.MMPLLL9797203354430776633445371170344330716710333443307CFFF33CABBHAF34FFFAF07DHAFF344305110534433079779900334443666I034430JIIJKMMPQRQ
RSSRSSLJ977797033444300644450176771033443076633454330115771770AHHADF304DBAF171CADFF034533003444307777797999903334463034430IJIJJKMTMQPRQ
PPLSSLLLJ97971170334433645311116171110344430644533011115777111DADFF4430DADF1717FF799053443044309979797799999I96033643303IJIIIJKMMPQMPQQ
PPSSRLLLLJ99777717033443501717166177710334433033061171577111770CF033463CFF17117797977703444300979797979799I9996900354430JIIJKKMMMMQMRRQ
PMSSMPLLTK99977703340344331771597771003303344430076111577791033443303664301717777979770033444300995I9779797II96634533443IIJJKKMMPQMMPQQ
RPSMLPSLSSJ9779734433033463015717603344433033444336115116670344430777064433777175777033440334443359I799999II903344300333IIJJKMMMPQMMMQQ
.PSLSLRSSSSJ999933307970366307171664443301510334443300171633443571711703344301157670344330703344433009797II03344530III0JJJKKMMTRQTMMMQ
.RLLLLLRSSTSI997709777766364430033643301751577033444533006344357717617770344501976334430777970334443330II03344450II9IIIIJKKPPMPQMPPTPQ
.PPLLLLTRSLSI797979779996033443054330771175617710035444330033677971619717035443006644309999977703334443300445309JJI9IIIJJKKTTPQPPMPRQQ
RRMSSSSSSPSTTJ99777797796970344530077711661667779970333444300659777667977753344304430I97977799799I033444433500IIIIIIIJJJJKMTPQMMPMPPQQQ
.PRMTSLLLPTMMTJJ7977977779700334430777717657177177710305344435679777779795790344330077999999795990030033444330IIIIIIJJJKKMMPMQMMMMMRQQ
.PSPSSLLLLRQTTTTJ99979799033440365330797751177779903345353344430797179577705303344307775I9I9759033444465334443IJIJIJJJKMMMPQQMMMMMMRRQ
.PSRTSSLLMLTRMMTTJI99999934433705644330977717771703444359703344330797577035444303444305I9I9I903354433056I03343IJJIJJKKTTMPQPPPMMMPMRQQ
.PSTPSSMMMMMMRTTTTJJ9797733309779634443309777770334430595777053443075033354433090334433069I0364543309II6III000IJIKJKKPMMPQRMPPRPPPRRQQ
.PSTRSTMMMMTMSRTMMTMJ9I990009977990334443309903344430975777959034433334454300579990334436633464300II5IIIJIIJIIIJJKKMMMPPQMMPLPPPPLRRQQ
.PTTRRTTMMMMLLTRQTTTMJKI9II99997979703344433304443069999797579903344304330I95I59999903444630036I9II5IIJJJIJJIJJKKKMRMPQQMMMLLLRRLLRRQQ
.RTTRRMSSTTTTMMTTRTMMTTJ9I99I97997999900334443300097699777779703303443007999959999979003344433099I9IIJJJJIJJIJJKMPMPMQMTLLLLLLRPLRRRQQ
..PSRRRTTTSMMMMMMSRQTTMMJKII9III999997903033444433076999999903344403444309I69I999I9903300334443399I9JIJJJIIKKKKMMMMMQMPOLLLLLMPLLRRQQ
..PTTRRRMSMMMMMMSMSTRMPRMPJJ9JII999979934440033444330II997033444300I334430II69I9II903444300334439IIJJIJKJJKKKPPPPPQPMPPMLLMMMMMLRRRQQ
..RTTTRRQTLLLLTTMMTSTRQMPMPPJKK9I99979I3330099033444330I033444309I99903443356IIJ9I334430IJII0030IIIIJJKKKKKRRPPPQQMPMPPPPMMMMMTMRRQQQ
...PTTRRTLLLLLLTMLLLTSTTQMMRPRPJKIJ999I90I9I9I99003344333444309999IIII0334530II9I3344309IIIJIJIJJIIJKJKKRPPPPPQQMMMMPPMPRMTMMMMRRRQQ
...RTTSSRMMLLLPPMLLLTTSSSRQPRRRMPKKK9I9IIII99I999970334344330I9I9II9I9II03443IIIJ34339IIIIJJJJIKKKIKKKRRPMMPQQTPMPMMMMTPMPPLLQRRRRQQ
....PSTTRMMMMPPMMOLLLLLSTTTRQQPRPPPMJKK9IIJII9I999I99030330I99I99IIII9II90333IJII030IJIJIJJIJJKJKKKRRPRRPQQQPMMMMMMPMMMPRPLOQRRRRQQ
....RTTTRRMMMMMMLLLLLLLLTTSTTTQQMPRPPMMJKKKIIIJII9I9IIII09III99I9IIIIIIJIII0IIIJIIIJIIJIIIIKKKKKRRRRRRRQQTMMRPPMMMMPMMMPRLLRRRRRRQQ
.....RTTTRRRTLMMMLLLLLLSTTTTTSSTRQQMPPMMMTTKKKKJII9IJJIJIIIIII9II9IJIIIIIJ9I9IJJJIJJKKJJKKKKQRRRRRRRQQQMPMPPMMPMMMMMPMPRLLRRRRRRQQ
......RTTTRRTMRLLLMMLLLTTTMTTTTSTTTTQQTMMMTTTTTJKKKKKIJIKJIJIIIJIIJIJJJJIIJJJJJJJJKKKKKKQRRQQQQQRQQQMTMMMPMMPPPMMPPMPRRLLRRRRRRQQ
......RTTTTRRTTQLMMMMLTMTSSTTTTMMTTTTSQQQQSMMMMTTMMMMJKKKKKKKKKKKKKJKKKKKKKKKKKKKKRRRRQQQQQQQQQQQPPMMMTMMMPPMRRMLLLLPLLQPRRRRRRQQ
.......RTTTSRRRTTLMMLLSTTTMTSSSTTTTMTTTSSSRQQQQSMPMPPMMPPPPPPPPPPPPKRPPRPPPPPPPRRQQRQQQQQQQQQMMMPMMMMMMTMMPPPRMLLOLLLLPPRRRRRRQQ
........RTTTTRRRTTRLLLLMPMMMMMMTMTMTTMTSTTTTTTTQQQQQQTPPPRRRRRRRRRMMRRRRRRRRRRRRQQQQQQQQPMTTMTMMPPPPPTPTMPPPPPMLLLLLLPRRRRRRRQQ
.........PTTTTRRRTMMLLSLLLLLLMTMMMTTMTTSSTTTTTTTTTTMMMQQQQQQQQQQQQQPQQQQQQQQQQQQQQMTMTTTMTTTMMMPPPPMMMMMPLLSLPPMTOLLPPRRRRRRRQ
.........RTTTTTRRRTMTLLLSLLLLLMMMMTTMMMTSTTMSTTMMTTTTTTTTMTTMTTMMTTQMMTMMMMMMMTTTMMPPMPPMTTMPMPMPPRPPMPPLLLLLMMMMMSLPRRRRRRRQQ
..........RTMTTTTRRRTTSSLMLLLLLMMMMMMMMSSTSTMTTTTTMTTTTTTTMMMMMTMTTTSTMTMMMMMTTSSMTMPRRPMPTMTMMMPPPPPPPMLLLLLMMMMMMLRRPRRRQRQ
...........RQTTTMTRRRTTTMMMLOOMMMMMMMMMMTTTMTMMTMMMTSTTTMMMMTTMMMTTTMMMTPMMTMMMMTMMMPPPPRRPMMMMRPRPPPPRRPLLLLMTMMMRRRRRPMRQQ
.............RTTTTTRRRRMMMMRLLMMMMMMMMTTMTTMTTMMMMMMMTMTTMTMMMTMTMMTMTMMMTTMPMMMPMPMMMPMPMPMPMMMMRPTPPPMTMMMLLPPRRRRRRPRRQ
..............RTTTSTTRRRMMMSSTPMMMMMMMPTLSSMMTMTMMMTPPPMTMTMMPMMMMPPMMMTPMMPPMPMPTPMPPPMMPMPMPPPPMMRRLLTTMMMMLRRRRPPPPRRQ
...............QTMTTTTTRRRSTTSTTQLLLSSMMLLLMMMMTMMPPMMMMMTMTTTPMMPMTMMMMMPPPLLOMMLMPMPPPPPRMLLPPPPLLLLQMTMMMMRRRPPPPPRRQ
................RQTTMTTTRRRRRTTSSSTQLLLLLLLMMMMMPMPMMMMTPMTMMMPMMPPMMMMMMPPLLLMMMMLLTMPMMRRLLSPOLSLQMMMRRPRRRRRPPPPPRQQ
..................RTPPSTTTRRRRRTTTTSSTQQLLLLRMMLPMMPMPMPTPMTMMLLLLPPPMMMMPPPLLMMMMLLMPPMRRLLLLLQQMMMMMMMRRRRRPPPPPRRQ
...................QQTTTTTSTRRRRRTTSTTSTSSRQMMMMLLRPRMPPPTMMPMLLLLLRRLLLLPPPMRRMMLLPPLLLLLLLLLMMTTTMMMRRRRRPPPPRRRQQ
.....................QTTTTTTTTTRRRRRMMTTSTTTMMMMLLLLMLLLLPRRRPLLLLLLLLLLLLPPRPLLLLOLLSLLLLLLLLLLMMMRRRRRMPPPPRPPPQ
......................QQTTSTTMTTSRRRRRRTTTTTSMMLLSTMMMQQQLOLMMMLLLLLLLLLLLLLLLQQQQMTLLLOLLLLLLLLRRRRRRPMMPPPPMRQQ
........................QQTTTSTTTSMTRRRRRRRTTTSTMMTMMMTTTTSMMMMTTTMMLLLLMLLTTTTTTTMTLLLLLTTLOOLRRRRMMPMMMPPRPQQ
..........................QQTTMTTSTTTSTRRRRRRRRSTTTMMSTTTTTMMMMTTTTSSMMTOOLLTTTTTTTMTTMMRRRRRRRRMMMMMMPPPPMQQ
............................QQTTTTSTSTTTTTTRRRRRRRRRRTTTTTTTMTTTTTMTTTTTLLLLTTTTTTRRRRRRRRRRMMMMPMMMMPPPPQQ
..............................QQQSTTSTTTSTTSTTTTRRRRRRRRRRRRRRRTTTTTTTTTRLSRRRRRRRRRRRRMMMMTMMMMMMMPPPQQQ
.................................RQQSTTTTSLTTTTTTMMTTTRRRRRRRRRRRRRRRRRRRRRRRRRRRSMTMMTMMMTTMMMMPPPQQQ
....................................QQQSTTTSTTTTSTTTSSTTTTTTTTTTSTTTTTTTTSMTLTTTTMSSMTMMMMPMMPPPQQQ
.......................................QQQQTTTTTTMMTTTTTTTLTTTTMMTTTTTTTTTTTTTTTMMMMTMMMMMMMQQQQ
...........................................QQQQSTTTTTSTTTTTTTTTTTTTTTTTTTTTTTTTTTTMMMMMMQQQQ
...............................................QQQQQQTTTTTTMTMTMMMTTMMTMMMMMMMMMMMQQQQQQ
.....................................................QQQQQQQQQQQQQQTQQQQQQQQQQQQQQ
...................................................................Q
`);

  const flake = layer(-16, -10, 34, `
...............U
....V.........WXUVUV
....UU......WUYXYYYXVVUUU
....UXV...WUXXZXXXXZXYYXZUVVVV
...WYXXUWUYYaYYYYYYYXXXXXXXXXb
...WXXZYXXXXXXYXYYYYYXZZZZZZWWc
..UaYYYYYYYYYYYYYXYXYYXXXXXZZZb
..UXYYYYXXXXZXXXZZZZXZYYXZZZZZZV
.UaYYYYXYYXXXXXXZWZZZZZZYYZXZZZb
.UYXXXXXXXXXXZZZZZXZWZZZZYYZWWWWc
UZZZXZZZZZZZWZZYYYYZZZZZXZZZZZWUc
.VZXZXXXZZZZZZYYWWZYYYYYWWWWWWUUbb
..VWZZXZZZZXZYYWWWWUWWUUYYYUVVVb
..VWZXXXZZZYYWUWbbcbbbbWWUWUUbb
...VZZZZWYYWVVcb.......cbbbbb
...VZXZZYYUUbb
....VZWYYUbb
....cWUUbb
.....cbb
`);

  const curl = layer(-16, -23, 35, `
.................U
.................VVVVc
................VXXXXXVVc
...............UUUUVVVVZWcV
...........U.UUXXXXXZZWVVcZUc
..........UXUXXXXXYYYYZZZWVVVc
........VUVUXXXYYYYZZYYYYWWUUbc
.......WaYUXXYYYXXXXZZWWYYYUVcWc
......UYXUYYYXXXXXXZbbbbbbWUUVcWVb
.....UXZUXYYXXXXXXZbWZZWWZcbbbbUc
.....VXUYYYXXXXXXYYZWWWWZZZZWUUVb
....UXXUYYXXXXXYYYUUWWZWZZYUWUUVb
....UXUXYXXXYYYYbWUWUWWZWWYYWWUb
...UXZUYYXXYYXZbZWUUbbWUWWZYYUUc
...VZVYYXXYYXZbWZUUb..cWZWWWYYVb
..VYXYYXXYYXZbWWUVb...cWZWUUWYWWV
..UXYYZZZYXZbWUWWUc....cUWUUUUUVVb
..VXYZZZYYZZbWWWWb.....cWUUVVcbbbcb
.VZXVXZYYZZbWWZUVb......bbbbbb
.VYUZZZYZZWbWWWVc
.VXVZZWZZZWbUWWUb
.UZUWWWWZWbWWWWUb
.VUUUUWWWWbZWUVb
.VVUUUUUWUbWUUVb
.UVUVUVUUbUUUWVb
VWVVVVVVVbVWWUUb
.VbbbbbbbbbUVUVb
..cUUWUUb..cbVUb
...cUUVb.....cbb
....cbb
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

  const {sin, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    const phase=t*pi/30;
    place(pancake);
    const spots=[[45,60],[70,47],[99,55],[120,74],[96,93],[55,95]];
    for(let i=0;i<spots.length;i++){
     const [x,y]=spots[i],f=.5+.5*sin(phase-i),h=.34+.48*f;
     if(f<.77)place(flake,x,y,(i%3-1)*.27,0,0,.85-f*.25,h);
     else place(curl,x,y,.23*sin(3*phase-i)+(i%3-1)*.32,0,0);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return okonomiyaki_hi;
},
function(){
const glasslift_hi = (() => {
  // 塔の展望エレベーター　12fps・80コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "97a5c2 777d9e 171c37 526b90 101124 5d597d 23203b 2b3b60 394f75 202c4b 708daf 263a95 64beff 429dfb 2876df 2754be 202567 161441 f4fffa ffffff dbe7f2 e4faff b3c8dd 9fc3dd 423858 a95520 ce771e ffdc66 843728 ffffe3 ffc438 eca02b fff29a 532136 2683c6 8be4fc 39a7e5 152248 275c99 63c9f2 bbf6ff edffff 213f74 652d2b 863e29 be592a ffe8ad fdbd62 9a4126 72302b c17136 451d2b fff3c3 ef9b43 271226 ffd98b 481929 db7a2e a4afd1 8984a6 635476 e0ecfc 3e3652".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+";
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

  const tower = layer(19, 11, 122, `
....7111111111111111111111111115111111151511111111111111515515111115151111155111115511155111115511115551555155115551O9
..711IIIIIIIIIIIIIIIIIIIIIIIIIIIKIIIKIIIIIKKKKIKKIIKKKIIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKM5O2
.7L1JJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJ632
.71IIIIKIIIIILA2IIIIKKIIKKKKIIKIIKKKKKKKKKKKKKKKKKKKKKKKKKKKLA2KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMKMKMMKKKKKMLA2MKMKMMMM0O4
7L5KKKKKKMMK9AA34KKMKMMMMMKMMMMKMMKMKMMMMMMMMMMMMMMMMMMMMMM9AA84MMMMMMMMMMMMMMMMMMMMMMMMMMMM0MMMMM0MMMMM0M9A3340MMM0000632
9NN501001111123411111111111111111111111111111111111111111111234115115151551151111551111115155555555555555552845555555O6384
9AAO60111111114515111555515551515511551115555555555555555555545555555555555555555555555555555555555555555O5545555OO5566874
.9887O6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666669994
.987887777777777777777777777777777777777777777777777777777777779797797777779777779979779999999799999999999999999999999294
..2438888888888888888888888888888888888888888778878888888888788887887777887777778777777777777777777777777777777777777744
....244444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444
......9AABCDCCDE22388333ANN879.......................7AABCDCCDEEFGH382...................79NLLNA8992244BCCDCDEEFGH384
......7AABCDCCDEEF923778888AA879.....................7AABCCDDDDEFGH384.................77LLL337722944NABCDCCDEEFGH384
......7AABCDCCDEEFGH248997778AN399...................9AABCDDCDEEFGH384...............99LLLA87922244.7NABCDCDDDEFGH384
......9AABCDDCDEEFGH38244799888ANA99.................7AABCDDDDEEFGH384.............77LLLA87922444...7AABCDDCDEEFGH384
......7AABCDDDDEFFGH384..24797833NLA99...............7AABCDCDDEEFGH384...........97LLLA3792944......9AABCDDCDEEFGH384
......7AABCDDDDEEFGH384....2287833ALLA779............9NABCDCDDEFFGH384........999LLLA3792244........9AABCDCCDEEFGH384
......9AABCDDDDEEFGH384......22383AAALLLA99..........7AABCDCDDEEFGH384......77LLLLN3792944..........7AABCDCCDEEFGH384
......7AABCDDCDEEFGH384........24383AAAANLA99........7AABCDCCDEEFGH384....97LLLNA3792944............7NABCDDCDEEFGH374
......9AABCDCCDEEFGH384..........243883333NN399......7AABCDCCDEFFGH384..77LLLNA8899944..............7AABCDDDDEEFGH374
......7AABCDDDDEFFGH384............223878333NN399....9AABCDCCDEEFGH38497LLLN38799944................7AABCDCCDEEFGH384
......9AABCDDDDEEFGH384..............244878333NL399..9AABCDDDDEFFGH399LLLN38799444..................7AABCDCDDEFFGH384
......7AABCDDDDEEFGH384.................24878333NN3997AABCDCCDEEFG79LLLNA879744.....................7AABCDDCDEFFGH384
......7AABCDDCDEEFGH384...................24878338AN8999BCDCDDE997LLLNA879744.......................7AABCDDDDEEFGH384
......9AABCDDCDEEFGH384.....................248778883NA899DDD97NLLLN3877744.........................7AABCDCDDEEFGH384
......7AABCDDDDEEFGH384.......................2487777883A8995NLLAA3877744...........................9AABCDCCDEFFGH384
......7AABCDDDDEEFGH384.........................247929777911K5O37777744.............................7AABCDCDDEEFGH384
......7AABCDDCDEFFGH374...........................2449979A1JKM67974444..............................9AABCDDDDEEFGH374
......7AABCDDDDEEFGH384..............................79AL5KKMM0644H384..............................7AABCDDCDEFFGH384
......7AABCDDDDEEFGH384...........................799ANN385MM064LA9994..............................9AABCDDDDEFFGH374
......7AABCDDDDEEFGH384.........................97ANNA3879O616633NLL399.............................7AABCDDDDEEFGH384
......7AABCDDDDEEFGH384.......................99ANA88772294463883333NN399...........................9AABCDCDDEEFGH384
......7AABCDDDDEEFGH384.....................77ANA379222944DDD243778388AN899.........................7AABCDCDDEEFGH384
......9AABCDDDDEFFGH384...................97ANA379222444BCDDDDE244877888AA892.......................9AABCDCCDEEFGH374
......7AABCDDDDEFFGH374.................97ANA872242449AABCDDDDEEFG24899888AN892.....................9AABCDDDDEFFGH384
......7AABCDDDDEFFGH384..............797ANA87924244..7AABCDDDDEFFGH344799888AA8992..................7AABCDDDDEFFGH374
......9AABCDDDDEEBGH384............97NLNN37224244....9AABCDDDDEFFGH374247978883NA892................7AABCDDDDEFBGH384
......7AABCDDDDEFFGH384..........77NLN337944444......9AABCDDDDEFBGH384..24799788833792..............7AABCDDDDEFFGH374
......7AABCDDDDEFFGH384........77NLN389924444........9AABCDDDDEFFGH374....24799777733792............7AABCDDDDEFBGH374
......9AABCDDCDEFFGH374......77NLN389224444..........9AABCDDDDEEFGH384......2472227773A892..........7AABCDDDDEFBGH374
......9AABCDDDDEFFGH384....97NLLA89244444............9AABCDDDDEFFGH384........444922777AN392........7AABCDDDDEEFGH384
......7AABCDDDDEEBGH374..79NLLA8922244...............9AABCDDDDEFFGH374...........44999888NN392......7AABCDDDDEFBGH384
....711111111111111111111111111111111111515115151511155111151151515151551155155551511155551115555155151111111155555159
..711IIIIIIIIIIIIIIIIIIIIIIIIIIKIIIKIKIIIIKIKIKIIKKIKIKIKKIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKM5O2
.7N5JJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJ632
.75IIIIIIKIIILA9IKIKIIKIIKKKKKKIKKKIKKIKKKKKKKKKKKKKKKKKKKKKLA2KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMLA2MMKKKMMM0O4
7LOKKKKKKKMK9A384MMKKKKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM9A384MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM0M9AA84M00M0000632
9NN501111111128411111111111111111111111111111111111111111111234511111511111111511515151155155555555555555552845555555O6384
93AO6011111111411151155555555115111551555151555555555555555554555555555555555555555555555555555555555555555O455555O5O66874
.9888O6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666669994
.287778777777777777777777777777777777777777777777777777777777777779979777797799999999999799979999799799999999999999999924
..2438888888888888888888888888888888888888888887888887787788878788887787778888877777787777777777777777777777777777777744
....244444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444
......7AABCDDDDEFB923878888AA879.....................9AABCDDDDEFBGH374.................77NLL337792244AABCDDDDEFBGH874
......7AABCDDDDEFBGH228997888AA899...................9AABCDDDDEFFGH874...............77LLLA87922244.7AABCDDDDEFBGH874
......9AABCDDDEEFBGH87242799888AN399.................9AABCDDDEEFBGH884.............79LLLA87922444...7AABCDDDDEFBGH874
......9AABCDDDDEFBGH374..22797833NLA99...............9AABCDDDDEFBGH374...........77LLLA8792944......9AABCDDDDEFBGH374
......7AABCDDDDEFBGH874....2287833ALLN979............9AABCDDDDEFBGH874........797LLLA3792944........7AABCDDDDEFBGH874
......9AABCDDDEEFFGH374......22383AAALLLA99..........9AABCDDDDEFFGH374......77LLLLN3792244..........7AABCDDDDEFFGH374
......9AABCDDDDEFFGH884........22383AAAANL379........7AABCDDDDEFBGH874....77LLLNA3799944............7A3BCDDDEEFFGH874
......9AABCDDDDEFBGH374..........223883333NN399......9AAGCDDDDEFBGH374..97LLLN38899944..............7A3BCDDDDEFBGH874
......7AABCDDDDEFBGH374............243778333NN399....9AABCDDDEEFBGH37497LLLN38799944................9AABCDDDEEFBGH874
......9AABCDDDDEFBGH874..............244878333NL379..7AABCDDDDEFBGH879LLLNA8799444..................9A3BCDDDDEFFGH374
......7A3BCDDDEEFBGH874.................22877333NN3997AABCDDDEEFFG97LLLNA879744.....................9AABCDDDEEFBGH374
......7AABCDDDDEFBGH874...................24878333AN8999BCDDDEE997LLLNA879744.......................9AABCDDDDEFBGH374
......7AABCDDDDEFFGH874.....................248778883NA892DDD97NLLLN3877744.........................9AABCDDDDEFBGH874
......9A3BCDDDDEFBGH374.......................2487777773A8975NLLAA3877744...........................9A3BCDDDEEFBGH874
......9AABCDDDEEFBGH874.........................247929777711K5O38777744.............................7AABCDDDDEFBGH874
......7AABCDDDDEFBGH874...........................2447997A1JKM67974444..............................7AABCDDDEEFFGH374
......9AAGCDDDEEFBGH374..............................77AL5KKKM1644H874..............................7A3GCDDDEEFFGH374
......9AABCDDDEEFBGH374...........................997ANN385MM064LA9994..............................7AABCDDDEEFBGH874
......9AABCDDDDEFFGH874.........................99ANNA3879O616633NLLA92.............................9A3BCDDDEEFBGH874
......7AAGCDDDEEFBHH874.......................79ANA88799294463883333NN392...........................9AABCDDDEEFBHH374
......9AABCEDDEEFBGH874.....................77ANA879222944DDD243778388AN899.........................7AABCDDDEEFBGH874
......9A3BCDDDEEFBGH874...................79ANA879222444BCDDDEE244877888AA899.......................7AABCDDDDEFBGH874
......9AABCDDDDFFBGH874.................77ANA379242447AABCDDDDEFBG24777888AA899.....................9A3BCDDDDEFBGH374
......9AABCDDDEEFBGH874..............997ALA37244244..7A3BCDDDEFFBGH824799888AA8992..................9AABCDDDEFFBGH874
......9AABCDDDDEFBGH874............77NLNN37244244....7A3BCDDDEEFBGH87424797888ANA892................7A3BCDDDDEFBGH874
......7A3BCDDDEEFBHH874..........77NLN337924444......7AAGCDDDEEFBHH874..2479788883A792..............9AABCDDDEFFBGH874
......933GCDDDEEFBGH874........79NLN389924444........9A3BCDDDDEFBHH874....24799777733792............933BCDDDEEFBGH874
......9A3BCDDDEEFBHH874......97NLN389244444..........9A3BCDDDEEFBGH874......4472297773A892..........9AABCDDDEEFBGH874
......7AABCDDDEFFBHH874....79NLNA89244444............7AABCEDDEEFBGH874........444929777AN322........9A3BCDDDEEFBGH874
......9A3BCDDDEEFBHH874..97NLLA8922244...............7A3GCDDDEEFBGH874...........24999888AN322......9AABCDDDDEFBHH874
......9AABCDDDEEFBGH87797NLLA8722244.................7AAGCEDDEEFBGH874.............44797833NLA992...73ABCDDDEEFBGH874
......9AABCEDDDFFBGH97NLLNA8792244...................733GCDDDDEFBGH874...............44878333NLL392.93ABCDDDDFFBGH874
....711111111111111111111111111111111111111555111151115511111511111111551511111515151511111115151551551515511155555552
..711IIIIIIIIIIIIIIIIIIIIIIIIIIIKIIKIIIIKKIIIKIKKKIIKKKKKKIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKM5O9
.7N1JJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJ632
.95IIIIIIIKIILA9KKIKKIIIKIKKKIKKIKKKKKKKKKKKKKKKKKKKKKKKKKKKLA9KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMKKMKKMMKLA2KKMMKMMMMO4
7LOKKKKKKKMM9AA34KMKKKMMKMMKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM9AA84MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM0MMMMMMMMM09AA340MM00000632
9NA50101111112341111111111111111111111111111111111111111111128411111511511151111155115551515515555555555555234555555556384
933O601111151541551511151515151511511555555155555555555555555455555555555555555555555555555555555555555OOO554555O55OO66874
.9888O6666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666669924
.287777777777777777777777777777777777777777777777777777777777799777777997779999777979979999979999997999999999999999999224
..2438888888888888888888888888888888888888888888888888877787788877877777787788787777777777777777777777777777777777777744
....244444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444
......933GCEDDEF92388333ANN879.......................93ABCDDDEFFBHH874...................97NLLN38992944GCDDDEFFBGH874
......933BCEDDEEFB223778888AA879.....................9A3BCEDDEEFBHH874.................97LLN38779224433BCDDDEEFBHH874
......9A3BCDDDEEFBHH228997878AA379...................9AABCEDDEFFBHH874...............99LLLA89922244.9A3BCDDDEEFBHH874
......733GCDDEEFFBHH87244799888AN379.................9A3GCDDDEFFBHH874.............77LLLA87922444...933GCEDDEFFBHH874
......733BCDEDEEFBHH874..22797833NLA79...............7A3BCEDEEFFBGH874...........99LLLA8792244......9A3GCEDDEFFBHH874
......933GCEDDEFFBHH874....2487833ALLA779............933BCEDDEFFBHH874........797LLLA3792244........933BCEDDEFFBHH874
......9A3BCEEDEFFBHH874......24383AAALLLA79..........733GCEEDEEFBHH874......97LLLLN3792944..........933BCEDDEFFBHH874
......9A3BCEDDEFFBGH874........24383AAAANLA79........933BCEDDEFFBHH874....79LLLNA3799944............9A3BCDEDEFFBHH874
......933GCEDDEEFBGH874..........223883333NL399......933BCEDDEFFBGH874..77LLLN38899944..............9A3BCDDDEEFBGH874
......933BCEEDEFFBHH874............243878333NL399....9A3BCEDDEFFBHH87499LLLNA8799944................9A3GCEDDEFFBHH874
......933BCEDEEFFBHH874..............242878333NL399..933BCEDDEFFBHH897LLLN38799444..................9A3BCEDDEFFBHH874
......933GCEDDEFFBHH874.................24878333NN399933BCEDEEFFBH77LLLN3877744.....................933BCEEEEFFBHH874
......933GCEDEEFFBHH874...................24878338AN8979GCEEDEF797LLLN3877744.......................933GCEEEEFFBGH874
......933BCEEDEFFBGH874.....................248778883NA899DEE77NLLLN3877744.........................933BCEEDEFFBHH874
......933BCEDDEFFBHH874.......................2487777873A8995NLLAA3877744...........................9A3BCEDDEFFBHH874
......933BCEDDEFFBHH874.........................247929777911K5O38777744.............................9A3GCEDDEFBBHH874
......9A3BCEDDEFFBHH874...........................2449997A1JKM67974444..............................9A3GCEDEEFFBHH874
......933GCEEDEFFBHH874..............................99AL5MKKM1644H874..............................9A3BCEEEEFFBHH874
......9A3BCEDEEFFBHH874...........................797ANN385MM064LA9924..............................933BCEEDEFFBHH874
......933GCEDDEFFBHH874.........................97ANNA3899O60663ANLL392.............................933BCEEDEFBBHH874
......9A3BCEEDEFFBHH874.......................97ANA88779294463883333NN392...........................933GCEEEEFFBHH874
......933GCEEEEFFBHH874.....................97ANA879222944EED243878388AN892.........................933BCEDEEFFBHH874
......933GCEEDEFBBHH874...................97ANA879242444BCEEDEF244877888AA892.......................933BCEEEEFFBHH874
......933BCEEEEFFBHH874.................97ANA87924244933GCEEDEFBBH44897888AA892.....................933GCEEDEFBBHH874
......933BCEEDEFFBHH874..............997ANA87224244..9A3GCEEDEFFBHH824799888AA8992..................933BCEEEEFFBHH874
......933BCEEEEFFBHH874............79NLNN37924444....933GCEEEEFFBHH87424797888ANA892................933BCEDDEFBBHH894
......933BCEDEEFFBHH874..........77NLN387244444......933BCEEEEFBBHH874..24799878833792..............933GCEEEEFFBHH874
......933BCEEEEFFBHH874........97NLN389924444........933GCEEDEFFBHH874....24799977733792............933BCEEDEFFBHH874
......933GCEDDEFBBHH874......77NLN389244444..........933BCEEEEFFBHH874......4492227773A892..........933BCEEDEFFBHH874
......933GCEDEEFFBHH874....97NLNA89242444............933BCEEEEFFBHH874........444929777AA392........933BCEDEEFFBHH874
......933GCEEEFFBBHH874..77NLLA8924244...............933GCEEEEFBBHH874...........24999888AN392......933BCEDEEFFBHH894
......933BCEEFFFBBHH87797NLLA8722244.................933GCEEEEFBGHH894.............44797833NL3992...933BCEEEEFFBHH874
....7111111111111111111111111111111111111151511111111111111511515551551111151115155111111515111111511151551551551511O9
..711IIIIIIIIIIIIIIIIIIIIIKIIIIIIIIIIKIIIKIKIIKKKIKKKIIKIKKIKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKM5O9
.7N1JJJJJJJJJJ9JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ7JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ9JJJJJJJJJ632
.71IIIIIIIKIILA2IKIIIIIIKIKKIKIKKKKKKKKKIIKKKKKKKKKKKKKKKKKKLA2KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMKMKKLA2KMKKKMMMMO4
7L5KKKKKKKKK9AA34KKMMKMMMMMMKMMKKMMMMMMMMMMMMMMMMMMMMMMMMMM9A334MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM0M0M009AA840MM00000632
9NN511111111128411111111111111111111111111111111111111111111284115151111115555551515111515551155555555555552845555555O6384
9A3O601111111145111115111551115551555555555555555555555555555455555555555555555555555555555555555555O55555554555555O566874
.988866666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666669994
.987877777777777777777777777777777777777777777777777777777777777777777777777979777777779999979999997979999999999999999224
..2433888888888888888888888888888888888888888888888888788877877887787777778887877787777777777777777777777777777777777744
....244444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444
`);

  const car = layer(27, 56, 107, `
.....................................................P
......................................QQPPPPPQQPQQPQQPPQQPQQPQQQPQQPP
................................QQQPQQQPQQQQQQQQPPQQQRPPQQQQQPPQQPQQQPSQQPP
............................QQQQQQPTTTTTTTTTTTTTTTTTTTTTRRRRRRRUURUUUUUPQQPPPPS
........................QQQQQRTTTTTTRRRRRRRRRRURRURRURRRUUUUUUUUUUUUUUUUUUUUUVPPPPP
....................QQQQRRTTTTRRRRRRRRRRRRRTTTTTTTRRURURRRUURUUUUUUUUUUUUUUVVVUUUUVPQPP
.................QQQRRTTTTTRRRRRWWRWTTTTTTTRRRRRRRRRRRRURRRRUURUUUUUUUUUUUUUUUVUVVVUUVVPQP
..............QQQRRRTTTRRRRRRRWWWWWWWWWWWWWWWWWRRRRRRRRRRRRURRUUUUURUUUUUUUUUUVUVUVVVVVVVVPQS
............QQRRRTTTRRRRRWWWWWWWWTTTTTTTTTTWWWWWRRRRRRRRRRRRURRRRUUUUUUUUUUUUUUUUVVVVVVVVVVVQPP
..........QQRRUTTTRRRRRRRRWWWWTTTTTTTTTTTTTTWWWWRRRRRRRRRRRRRRRRRURUUUUUUUUUUUUUVUVVVVVVVVVQVQQPS
........QQURUTTTRRRRRRRRRRRWWWWTTTTTTTTTTTTWWWWWWWRRRRRRRRRRRRRUUUUUUUUUUUUUUUUUVUUVVVVVVVVVVQQQQSS
.......QQRUTTTRURRRRRRRRRRWRWWWWWTTTTTTTTTWWWWWWWWRRRRRRRRRRUURUUURUUUUUUUUUUUUUUUUUUVVVVVVVQQQQQQPP
......QUUUTTURUURRRRRRRRRRRRRWWWWWWWWWWWWWWWWWRRRRRRRRRRRRRURRRRRURUUUUUUUUUUUUUVUVVVUVVVVVVVQQQQQQQS
....QQUUUUUURURRRRRRRRRRRRRRRRWWWWWRRWWRWWRRRRRRRRRRRRRRRRRRRUUUURURUUUUUUUUUUUVUVUVVVVVVVVVVVQQQQQQPSS
....QPUUUUUUURURURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRURUUUUUUUUUUUUUUUUUUUVUVVUVVVVVVVVVVQQQQQQPPXX
...QQQPUUUUUURUURURURRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRURRUUUURRUUURUUUUUUUUUUUUUUUVVVUVVVVVVVVQVVQQQQQPQPPS
..QWWRRSUUUUUUURRRRURUURRRRRRRRRRRRRRRRRRRRRRRRRUURUUURRUUUUUUUUUUUUUUUUUUUUUUUVVUVVVVVVVVVQQVQQQQPPURUVS
..QWRRRSUUUUUUUURURURURRRRURRURRRRRRRRRRRRRURRRRUUUUUURUUUUUUUUUUUUUUUUUUUUUVVVVVVVVVVVVVVVQQQQQQQQPRUUUX
.PWWWWRRPUUUUUUUUUUUUUUUUURRUUUUURURURURRRUURRRRRURUUUUUUUUUUUUUUUUUUUUUUVVUUVVVVVVVVVVVVQQQQQQQQQQRRUUUVX
.PPTTTTWWPUUUUUUUUUUUUUUUUUURUURUURUUURUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVUVVVVVVVVVVVVVQVQQQQQQQQQQWWWRRUXX
..PTTTTTTTQPUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVUVVVVVVVVVVVVVVVVVQVQQQQQQQPQTTTTWWWX
..PPTTTTTTTTQPUVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVUUUUVVUVVVVVVVVVVVVQVQQVQQQQQQQPTTTTWRRRXX
..SSWRRWWWWWWWPPVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVUVUUVVUVVVVVVVVVVVVVVVQVQQQQQQQQQPPWWRRRUUUVUXX
..PSSXWRRRRWRWRRPQPVVVUUUUUVUUUUUUUUUUUUUUUUUUUUUVUUUUUUUVVVVVVVVVVVVVVVVVVVQQQVQQQQQQQQPPQRWRRRUUUUVXXXX
..QRPUSRRRRWRRWWWWRPQPVVVVUVUUUUVUUUUUVUUUVUUUVUUVVVVVVVVVVVVVVVVVVVVVVVVVQQQQQQQQQQQPPPRRRRRRUUUUVVXPXQX
..QRSXUSSRRRRRRRRRRWWRPQQPVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQVQQQQQQQQQQPPPPRRRRRRRUUUUUVXXPXXQX
..QRU7SUUPRUUUURURRRRRRWWRPPPQPPVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQVVVQQQQQQQQPPPPPPRRRRRUUUUUVVVVVVXQPX4VQX
..QRU7ASVQSXXUVUUUUUUUUUUURRRRRUPQQQPPQSVVVVVVQVVVVVQVQQVQQVVQQQQQQPPPPPPPPUUUUUUUUUUVVVVVVVQQXXXPPX24VQX
..PUU9A3SXVQQSSVQVVVVVVVVVUVVVVVUUUUUUUVPPPPPPPPPQPPPPPPPPPPPPPPQPQUUUVVUVUVVVVVVQVQQQQQQPPPXXQPPXX924QQX
..QRU7A3YZSXVQQSXSQQQPQQQQQVQVQQQVVVVVQVVVVVVVVVVVVVVVVVVVVVVVVVVVVQVVVVQQQQQQQQPPPPPPPPPXXXPPQXXab994VQX
..QUU7A3cZZZSXXVQPSXXXQPQPQQQQQQQQQQQQQQQQQVQVVVVVQQQVVQVQQQQVQQQQQQQQQQQQPQPQPPPPPPPXXXXPPPXXXZdab924QQX
..QRU7A3YZZZZZZSXXVPPPXXXXQQQPPQQQQQQQQQQQQVQQQQQQQQQQQQQQQQQQQQQQQQPQQQPPPPPPPPPXXXXPPPPXXXZZZZdab924QQX
..QUU7AAYZZZJZZZZZSXXQSSSPSXXXXXQQQPPPPPPPQQQQQQQQQQQQPQPQQQQQQPPPPPPPPPPPPXXXXXXSSPPPXXXZZZZZJZaYb924QQX
..QRU7A3cZZZJZZZZZZZZSXXXPSSSSPQX77777777777777797779779997979997779777979XSXXSSSSXXXXZZZZZZZZJZaab924VQX
..QRU7A3YZZZJZZZZZZZZZZZZSXXXXVQ7ANANNNNNNLNNNNNLLNNNLNNNNNNNAAAA3A33338879XSXXXXXZZZZZZZZZZZZJZdYb924QQX
..PRU7A3cZZZJZZZZZZZZZZZZZZZZQS7AAAAAAANNNNNNNNNNNNNNNNAAAAAAAAAA33388887792XXZZZZZZZZZZZZZZZZJZdYb924QQX
..PUU7A3YZZZJZZZZZZZZZZZZZZZZQT7AAAA1111111111111151151511151111115155O87994VXZZZZZZZZZZZZZZZZJZdYb924QQX
..QRU7AAYZZZJZZZZZZZZZZZZZZZZQT7AAA1KIIIIIIIIJIIIIIJIIIIIIIIKKKKMMMM001O7724VXZZZZZZZZZZZZZZZZJZdYb924QQX
..QUU7A3cZZZJZZZZZZZZZZZZZZZZPT7AA1KKKKKKIIIIIIIIIIIIIIIKKKKKKMMMM000111O994VXZZZZZZZZZZZZZZZZJZdab924QPX
..QUU9A3YZZZJZZZZZZZZZZZZZZZZQT7AA1KKKKKKKIIIIIIIIIIIIIKIKKKKMMMMM0001156924VXZZZZZZZZZZZZZZZZJZaYb924QQX
..QUU7A3cZZZJZZZZZZZZZZZZZZZZPT7AA1KMKKK7777779777777977777977997990011O6924VXZZZZZZZZZZZZZZZZJZaYb924QPX
..QRU7A3YZZZJZZZZZZZZZZZZZZZZPT7A31KKKK7ANNNNNNNNNLNNNNNNNNAAA333872115O6924VXZZZZZZZZZZZZZZZZJZaYb924QPX
..QRU9A3cZZZJZZZZZZZZZZZZZZZZPT7AA1KKK7AAAAANANNNNNNNNNAAAAA33388879215O6924VXZZZZZZZZZZZZZZZZJZaYb924QQX
..PRU7A3YZZZJZZZZZZZZZZZZZZZZPT7A35KKK7AAAAANNNNNNNNNNNNAAAA33388779415O6924VXZZZZZZZZZZZZZZZZJZaYb924QQX
..PUU9A3YZdZJZZZZZZZZZZZZZZZdQT7A35KMK9AAAANNNNNNNNNNNAAAAAA3333877941556924QXZZZZZZZZZZZZZZZZJZaYb924QPX
..PRU9A3YZZZJZZZZZZZZZZZZZZYdQT7A35KKK7AAAAAAANNNNNNNNNNAAA333387779415O6924VXZZZZZZZZZZZZZZZZJZaYb924QQX
..QUU9A3cZZZJZZZZZZZZZZZZZYYaQT7AA1KMK9A3AAANNNNNNNNAANAAAAA3388779241556924QXZZeZZZZZZZZZZZZZJZaYb924QQX
..PUU7A3YZZZJZZZZZZZZZZZZYYYdPT7AA5KMK9AAAAAAANNANNNNNNAAAA333887772415O6924QXZZefZZZZZZZZZZZZJZaYb924QPX
..PUU9A3YZdZJZZZZZZZZZZZYYYYdPT9A31KKK7A3AAAANNANNNNNAAAAAAA38877792455O6924VXZZeffZZZZZZZZZZZJZaYb924QPX
..QUU7A3cZdZJZZZZZZZZZZaYYYYdPT9A35KKK7A3AAAANAAAANAANAAAAA388877792415O6924QXdZeffeZZZZZZZZZZJZaYb224QPX
..PUU9A3YZdZJZZZZZZZZZaaYYYYaQT7331KMK7AAAAAAAANANNAAAAAAA3388877799455O6924VXZZeffeZZZZZZZZZZJZaYb924QPX
..PUU733YZdZJZZZZZZZZddaYYYYdQT7A35KMM9A3AAAAAANAANAAAAAA33888877792455O6924QXdZeffeeZZZZZZZZZJZaYb924QQX
..PUU933cZdZJZZZZZZZZddaYYYYdPT7A31KKK9A33AAAAAANAANAAAAA33888877792455O6924QXZZeffeZZZZZZZZZZJZaYb924QQX
..PUU733YZdZJZZZZZZZdddaYYYYdPT7A31MMM9A3AAAAAANAAAAAAAA333388877992455O6924QXZZeffeeZZZZZZZZZJZaYb224QPX
..PRU9A3cZdZZZZZZZZZddaYYYYYdPT7331KMM9A3AAAAAAAAANAAAA3333388777992455O6924VXZZZffeZZZddZZZZZZZaYb924QPX
..QUU933cddZZZZZZZZZddaYYYcYaPT7A35MMM7A3AAAAAAAAAAAAA33333888877992455O6924QXZZeffeZZZddaZZZZZZaYb924QPX
..QUU733YZdZZZZZeZZZddaaYcYYaPT7335KMM9A33AAAAAAAAAAAA33333888877992455O6924QXZZeffeZZZddaYZZZZZaYb224QPX
..PUU733cZdZZZZfeZZZddaaYcYcaPT7A31KMM933AAAAAAAAAAAAA33333888777992455O6924QXZZZffeZZZddaYYZZZZaYb924QQX
..QUU933YZdZZZffeZZZddaYYYcYaPT9335KMM7333AAAAAAAAAAA333333888777992455O6924VXZZeffeZZZddaaYcZZZaYb224QQX
..PUU933cddZZZffeZZZddaaYcYYaPT9A31KMM73333AAAAAAAAAA333338888777792455O6924QXdZZffeZZZddaaYcYZZaYb224QPX
..PUU933YZddZeffeZddddaYYYYYaPW9335MMM7A3A3AAAAAAAAA3333338888777992455O6924QXZZZffeZZddaaYYYcYaaYb224QPX
..PUU933cdddZeffeZddddaYYYcYaQT7335MMM9A333AAAAAAAA33333388888777992455O6924QXdZZffeZddddaYcYYYaaYb224QPX
..PUU933cZddZZefZZddddaYYccYaPT9335MMM9333A3AAAAAA333333338887779992455O6924QXZZZffeZdddaaYYcYYaaYb244QQX
..QQP933cddddZffZdddddaaYcYYaQT7A35MMM73333AAAAA33333333338887779992455O6924QXddZffedddddaYccccaaYb224QPP
.QTTRP33cZdddZefeddddaaaYcYYaPW9335MMM733333AAAA33333333388887779992455O6924QXddZffZdddaaaYccccaaYb24QWWVS
QTTWRUS8caaddZefZZddddaaYcYYaPW7335MMM9333A3AA3333333333388887779992455O6924QXdZZffZdddadaYYcccaYYb2QWWRVVS
QTWRVVS8gbbdaZefZdddddaYYcccaPT9335MMM933333333333333333388887779992455O6924QXdZZeeZdddadaYccccYbbb2PTRUQQX
QWRVVQS8838gbZefZdddddaaYcYcaPT9335MMM93333A333333333333888888779922455O6224QXdZZeeZddddaaYcgcbb2222PWRQPSX
PUUVVQVP83888gbfZdddddaaYcccaPW9335MMM93333333333333333838888777799245OO6944QXddZeeZdddaaaYcbb99222PWWUPSSX
.PWUVVVVP888833gbbddddaYYccYaPW9335MMM93333333333333338388888779999245OO6244QXddZeeZdddaabbb999922PWWRVPSX
.PUVQVVVVP78838383bbdaaYccccaPT9335MMM988383333333333338888877779992455O6224QXdddeeZdaabb99999922QWWRUSSSX
.PQQQVVVVUP838883333bbaYccYYaPW9335MMM28888833333333333338888777999245O66224QXdddeedabb999999922QWRUUSSSXX
..SQVVVUUUUQP833333333bbbYccaPW9335M0MM2888888888888888888877999922455O66224QXaadZbbb999999992PPRRUUSSSXX
...SVVUUURTTRPP8383383333bbcaPW93350M000244444444444444444444444444555O66224QXaabb7797799992PPRWRUVSSSXX
....SUUVURRWTTRPP8333333333bbPW93350000000MMMMMMMMMMMM0000000111111555O66244QXbb7777777999PPRWRUUQSXSXX
.....SUVUURRRRWTRPQP833333333PW9383O0000000000M000000000000111115555OOO62244QX777777779PPPRWRUUVPSXXSX
......SSUUUUUUURWTTUPQP833333PW98388O666666666666666666666666666666666699244QX777779PPPRWWRUVQPSXSSXX
........SUVVVVUUURRWTTUPQQP33PW288888838333333333333333838888888777779992244QX77PPPPRWWRUUVQSSSSSSX
.........SXVQQQVVUVURRWTTTUPQPPQQQQQQPQPQQPQQQPQPQPPQQQPQPPQPPQPPPPPPPPPPPPSPPPPRWWWRUUVQPSXSSSSXX
...........SXXVQQVQVUUVURURWWWWQRRRRRRRRRRRRRRRRRRRRURRRRURURUURUUUUUUUUUUUXWWWWRUUVVQPSSSSXSXXX
.............SSXVQQQQQQVVVQVUUUSXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXUUUUVQPPSSSSSSSXXX
..............SXSXXVPPPQPPPQQQQQQVUUURRRWTTTTTTTTTTTTTTTTTWWWWWWWTWRRRRUUUVVQQPPSSSXXSXSXXXXX
................SXXSXXXQSSSPPSSSPVVVVVUUURRWWWWWWWWRRRRRURUUUUUUUUUVVVQQQPSSSSSXXXXXXXXXXXX
...................SXXUSXXXPSSSSPQQQQQQVVURRUUUUUVVVVVVVVVVVVVVQQPPPPPSSSXXXXXXXXXXXPXXX
......................XXXRRSXXXXXVQQQQQQQQVVQQQPPPPPPPPPPPPPPPPPSSSSSSXXXXXXXXXXPSXXX
.........................SXXXXTWWSXXXXXXXXVQPPPPPSSSSSSSSSSSSSSSSXXXXXXXXXPPPXXXXX
..............................XXXXXXWUUUUVXXXXXXXXXXXXXXXXXXXXXXXQQQPPPXXXXXX
....................................XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
`);

  const leftDoor = layer(58, 87, 23, `
.QQQQQQQQQPPQQQPPQPPPS
QWWWWTTTTWWWWRRUUUURRUS
QRRRaYYYYYYYYYYYYccRUVX
PRRaefefffffeeeZZdaZUQX
QRaeeeeeeeeeeeZZZZJZgVX
QRYeeeeeeeeeeZZZJJZZbVX
QRYZZeeeeeZZZZJJJZZZbQX
QRYeeeeZZZZZJJJJZZZZgVX
QRYZZZZZZZJJJJJZZZZZbQX
PRYZZZZZJJJJJJJZZZZZbQX
QRYZZZJJJJJJJJZZZZZZbQX
QRYZJJJJJJJJJZZZZZZZbQX
QRYZJJJJJJJJZZZZZZZZbQX
QRYZJJJJJJJJZZZZZZZZbQX
QRcZJJJJJJJZZZZZZZZZbVX
QRYZJJJJJJZZZZZZZZZZbQX
QRYZJJJJJZZZZZZZZZZcbQX
PRYZJJJJZZZZZZZZZZYcbQX
PRYZJJJJZZZZZZZZZaYcbQX
QRYZJJJZZZZZZZZZaaYcbQX
QRcZJJZZZZZZZZZZaaYcbQX
QRcZJZZZZZZZZZZdaaYcbQX
QRYZZZZZZZZZZZddaaYcbQX
QRYZZZZZZZZZZdddaYYcbQX
QRYZZZZZZZZZZdddaaYcbQX
QUcZZZZZZZZZdddaaaYcbQX
PRYZZZZZZZZZZdddaYYcbQX
PRYZZZZZZZZZdddaaaYcbQX
PRYZZZZZZZZZZddaaYYcbQX
PRYZZZZZeZeZddddaYYcbQX
QUcZZZZZeZeZdddaaaYcbQX
PUYZZZZZZZZZdddaaYYcbQX
QRYZZZZZZZZZddddaYYcbQX
PUYZZZZZeeZZdddaaYYcbQX
QRYZZZZZZZZZdddaaYYgbQX
PUYZZZZZZZZZdddaaYYcbQX
PUcZdZZZZZZddddaaYYcbQX
PRcZZZZZZZZdddaaaYYgbQX
PUcZZZZZZZdddddaaYYgbQX
PUYZZZZZZdddddaaaYYgbQX
PUcZZZZZdddddddaaYcgbPX
PUcZdZZdZdddddaaaYYgbQX
PUcddddddZddddaaYYYgbQX
PUcdFFFFFFFFFFFFFFcgbQX
PUUgdaadddddaaaaYccbQQX
PUUUgbbbbbbbbbbbbbbVQPX
PVVVURWWUUUUVVQPPPPVQPX
SVVVVURWUVVVVVQPPSPQQPX
.SXXXXXXXXXXXXXXXXXXXX
`);

  const rightDoor = layer(80, 87, 23, `
.QQQQQQQQQQQQPPPQQQPPP
QRWWWTTTTTWWWWRUVUURRVS
QRRRYYYYYYYYYYYYYYcRUVX
QRRYefffffffeeeeZZaZUVX
QRYeeeeeeeeeeeZZZZJZgVX
PRYeeeeeeeeeeZZZJJZZbQX
QRYZeeeeeeZZZZJJJZZZgQX
QRYZZeeZZZZZJJJJZZZZbVX
QRYZZZZZZZJJJJJZZZZZgQX
PRYZZZZZJJJJJJJZZZZZbQX
QRYZZZJJJJJJJJZZZZZZbQX
QRYZJJJJJJJJJZZZZZZZbQX
QRYZJJJJJJJJZZZZZZZZbQX
QRcZJJJJJJJJZZZZZZZZbQX
QRYZJJJJJJJZZZZZZZZZbQX
PRYZJJJJJJZZZZZZZZZZbQX
QRYZJJJJJZZZZZZZZZZcbQX
PRcZJJJJZZZZZZZZZZYcbQX
QRYZJJJJZZZZZZZZZaYcbQX
PRYZJJJZZZZZZZZZaaYcbQX
PRYZJJZZZZZZZZZZaaYcbQX
PRYZJZZZZZZZZZZdaYYcbQX
QRcZZZZZZZZZZZddaYYcbQX
PRYZZZZZZZZZZdddaaYcbQX
PRYZZZZZZZZZdZddaYYcbQX
PRcZZZZZZZZZZddaaaYcbQX
PRYZZZZZZZZZdddaaaYcbQX
PUYZZZZZZZZZZdddaaYcbQX
PRYZZZZZZZZZZdddaYYcbQX
PUcZZZZZZZZZdddaaYYgbQX
QUYZZZZZeZZZdddaaYYgbQX
PUcZZZZZZZeZdddaaYYgbQX
QRYZZZZZZZZZdddaaaYcbQX
PUYZZZZZZZZZdddaaYYgbQX
PUYZZZZZZZZZddaaaYccbQX
PUcZdZZZZeZZdddaaYccbQX
PUcZdZZZZZZddddaaYcgbQX
PUcZdZZZZZZddddaaYYgbPX
PUYZdZZZZZdddddaaYYgbPX
PRcZZZZZZdZddddaYYYgbQX
PUcZdZZZddddddaaaYcgbQX
PUcZZZddddddddaaaYcgbQX
PUcddddddddddddaaYcgbQX
PUgdFFFFFFFFFFFFFFcgbPX
PUUgdaaddddaaaaYYccbVPX
PUUUgbbbbbbbbbbbbbbVQPX
PVVVURWWRUUUUVQQPPPVVPX
SVVVVUWRUUVVVVQPSSSQQPX
.SXXXXXXXXXXXXXXXXXXXX
`);

  const dark = layer(-5, -5, 11, `
.....h
..iiijhih
.ikjjlmnop
.ijqqlrrns
.imttlrrus
hmlllrrrjus
.hmrrrrvus
.hnrvrjjus
.pinujuups
..sssusss
.....s
`);

  const bright = layer(-5, -6, 11, `
.....Z
.....Z
..iiiZhih
.ikwwZxyop
.iwJfffzys
.ixfffff+s
ZZZfffffZZZ
.hxfffff+s
.hyzfffw+s
.piy+Z++ps
..sssZsss
.....Z
.....Z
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

  const {round} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 80;
    const up=pulse(t,6,27,55,76),h=-round(41*up*up*(3-2*up)),open=pulse(t,30,38,46,54);
    place(tower);place(car,0,h);
    if(open){
     line(68,98+h,92,98+h,5,0xffffffff);line(68,129+h,92,129+h,3,0xff9af2ff);
    }
    place(leftDoor,0,h,0,58,134,1-.78*open,1);
    place(rightDoor,0,h,0,102,134,1-.78*open,1);
    for(const x of [46,62,80,98,114])place(up===1?bright:dark,x,87-round((x-80)**2/254)+h);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return glasslift_hi;
},
function(){
const mossball_hi = (() => {
  // 水槽のマリモ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "5d597d dbe7f2 a4afd1 ffffff 2683c6 8be4fc bbf6ff edffff 63c9f2 39a7e5 152248 f8fcff e0ecfc 3e3652 777d9e 23203b b3c8dd 8984a6 275c99 213f74 c2d3e9 635476 97a5c2 423858 f4fffa 0e7d8e 0b5b73 a4f8da 62e4d2 10415a 0f223e e6fff5 159fa6 31c2be 68b933 8ed842 277e3a 439934 b9eb61 18633a 0c2836 11433b".split(" ").map(hex => {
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

  const vase = layer(16, 18, 129, `
................................................................2
...............................................K222222222222222232222222222222222H
........................................22222KK3333333333333333333333333333333333B222222H
...................................K2K2K333333333333333333333BB33B33B3B33B3BBBB3BB333333B2222H
................................22K3333333333333333GGGGGGGGGGGGGGGGGGGGGGGGGGG3BB3B3BBBBB3333B22H
............................222K33333333333GGGGGGGGG9944499499497944944994449GGGGGGGGGBB3B33BB33BH22H
..........................K2333333333GGGGGG4997777777777777777776776776676666666665449GGGGGGB333B333BHH
........................2K3333333GGGGG97777777667676776777777766666666666666666666566666554GGGGGB33B3B32H
......................2K333333GGGG9777766767776777767777766666767666666666666666666555555566584GGGG3333BB2H
....................E233333GGGG7777667767777777777777777777777766766676666666666666666555555555558GGGG3BB3BLN
...................2K33333GG6676666677777777777777777777766767766676666666666666666566565555558588558GG3BBBBHH
..................E23333GG66666666767777767777777777777777776677776667666666666666665555555555555888888GGBB3BDN
.................EK33339G6666666666666677777676777777767776776777766666666666666666566555555555585888889GJ3BBBLN
................E123333G666666666666677777766767677676666677767766666666666666666665655555555558888888999GBBBBLEN
................0233334G566666666666667666666666777766666667666666666666666666666655555555555585588888999GJBBBCLF
................01233334555566666666666666666666666766666666666666666666666655666555555555585888888889994ABBBCDEF
...............0GGH3333I585666566666666666666666666666666666666666666666665655555555555558588888888999944ABCCCDEEF
................0GG23B33IJ58555566666666666666666666666666666666665656655655555555555558888888888889994JACCCKDEEF
................0GGHLB3BBBIJ5855555556655566666656565666665655565655555555555555558888888888888999944AACCCCCDDEEF
................NMGGGHBBBBBBIJJ8888555555555555555555555555555555555555555585585888888888889989444AAACCCCKKDEEE0F
.................NMMGGHLBCBBBBBIJJJ88885555555555555555555555555555885588888888888888989999994AJAACCKKKKKDDEEE0F
..................NGGMGMHLBCBBCBBBBJJJJ888888855885558555855558888888888888888888989999944AJAAKCKKKKKKKDDEEEE0F
...................NMMMMGGLLBCCCCCCCCCCJJJJJJJ8998988899988898998999999999999999499JJJAAAAKKKKKKK2KK2DDMMEEEEF
...................ENFGMGGGGLDLLCKKCCCKCCCCKKKJJAJJAJJJJAJJJJJJJ9JAJJJAJJJJJAAAAAJAKKKKKKKKKKK222DDDDMMMMEEFFF
...................011NFGMMGGGGGLLLKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJKKKKKKKKKKKKKKKK2K2KKKK222222DDDE00MMMEEFFEEF
....................0O12NFGMMGGGGGGLLDDDK222222KK2K2KKKKKKK2KKKK22K22222222K222222H22222HDDDDDE00000EEEFFDEEF
....................0O1HCCNFFGMMGGGG111OLLDLDDDK222222222H22HH222HHHH222HHHHHHHHHHDDDDDDD00000000000FFF22DEEF
....................EOO2CC997NFFGGMG1111OOOO3OOLDDDDLDLDDDDDLDDLHDDDDDDDDDDDDDDDDDEE0000000000000FFF8442HDEEF
....................EOO2C9666666FFFF1G111OOOOOOOO111GGGGGGGGGGGGLGGGGGMMMMMMMEEEEE0E000000NN0FFFF555588IHDMEF
...................EOO2C966666666666NFFFFOOOOO1O1111GGGGGGGGGGGGGGGGMGMMMMMMEMEEE00000NNFFFFF55555555858I2HMEN
..................EO129976666666667767677NFFFFFO11GGGGMMMMMMMMMMGMMMMMMMMMMEEEEE00FFFFFF565655555555555584ILMMN
.................EO1296666666666667767667777767FFFFFFFFFFFFFFFFFMFFFFFFFFFFFFFFFFF6666656665555555555585888IHMMN
.................EO296666666666677776676777677666777677767666766F67666666666666666666665665655555555555558884LEF
................EO1966666666676677766677677676767676777777666767766677676666666666666666666565655555555588888IEGN
...............EO196666666667676766667767777776777777667766777767776766666666666666666666666656555555555555888IGGN
..............EO19666666666667677776777777767777777777777777777777777777777777777777666666565655555555558558888IGGN
..............EO966666666766777677677777777777777777777777777777777777777777777777777777777765556555555555558888IGF
.............EO96666666666667777777777777777777777777776767766766676667766666666666667777777677777655555555858888IGN
............EO196666666767777777777777777777777777777777776776776676666666666666666666666666677777677776555558888JGGN
............EO9666666777777777777777777777777777777666667667766666666666666666666666666666666666666777767776588888IGF
...........E1966667777777777777777777777777777667766666776666666666666666666666666666666666666666666666677766768888IGN
..........E196677777777777777777777777767677767666766666666666666666666666666666666666666666666666666666666677666588IGN
..........E197777777777777777777776667666777677666666666666666666666666666666666666666666666666666666666666666677665JGF
.........EO77777777777777767777767777766766676666666666666666666666666666666666666666666666666666666666666666666666665GN
.........E7777777777777777777766667766676666666666666666666666666666666666666666666666666666666666666666666666666666665F
........E777777776677667767666667666666666666666666666666666666666666666666666666666666666666666666666666666666666665665N
........77777776776667767677666666666666666666666666666666666666666666666666666666666666666666666666666666665666666665565
.......7777767766767677666666666666666666666666666666666666666666666666666666666666666666666666666666666666655665656555655
.......7766676766666666666666666666666666666666666666666666666666666666666666666666666666666666666656566566555555555555558
......PPP676666666666666666666666666666666666666666666666666666666666666666666666666666666666666656555655555556555555555QQQ
......PRQ666666666666666666666666666666666666666666666666666666666666666666666666666666666656556665555555555555555555555PST
.....EQRRQ3666666666666666666666666666666666666666666666666666666666666666666666666666666656566555555655555555555555555PSSUN
.....EPQVV336666666666666666666666666666666666666666666666666666666666666666666656665666656556555555555555555555555555PRRUTF
.....EPRQVV3366666666666666666666666666666666666666666666666666666666666666666665555555555555555555555555555555555555PVVUPTMN
....E1PRRQVVQ3366666666666666666666666666666666666666666666666666666666566655565555555555555555555555555555555555555PVVUWWWTF
....E1PRRRQRVP3336666666666666666666666666666666666666666666666666666666566555555555555555555555555555555555555555PQRSUWWWPTF
...E19PRRRRTTRRPP3336666666666666666666666666666666666666666666655565565565556555555555555555555555555555555555PQPSSUUWWPPPTMN
...E14PRRRRRRTTRRRP333366666666666666666666666666666666666666555555566555555555555555555555555555555555555333QPSSSUUWWPPPWPTEF
...014PRSRRRRRRTTRRSPPP33336666666666666666666666666566555655565555555555555555555555555555555555555553333QPQSSSUUWWWWWWPPPTEF
...E14PRSRRRRRRRRTTTSSSSQPP333336666666666666666666665565556656565555555555555555555555555555555333333QQPXXXXTUUWWWWWPWPWPQTMMN
..E196PRRRRRRRRRRRRRTTUTXXXXQPPP33333336666666555666565555655555555555555555555555555555553333333PPQQXWWWTUUUXXWWWWWWWPWWPPTIEF
..E196PRRRRRRRRRRRRRRRVRQUUTXWWWWQPPPP33333333333356555555555555555555555555555333333333333QPPPPWWWWPTUUUXXXXXXWXWWWWWWWPPWPTEF
..E146PSSSRRSRRRRRRRRRVVRVVVTUUTTXXWWWWQPPPPPPPPQ3333333333333333333333333333333PPPPPQPPQQWWWWWWUUUUUSSSSXXXXXXWWWWWWWWWPWPPTEF
.E1G46QSRSRRRRRRRRRRRRRRRRVRVVVVVTTTUTUTWXWWWWWWWQQQPPQPPQPPPPQQPPPPPPQPQQPQPQQQWWWWWWWWWTTUUUUUSSSSSSSSXXSXXWWWWWWWWWWWWPPPTMMN
.0GG465PRSRRRRRRRRRRRRRRRRRRVVVVVRVVVVVVTUUTTTUUTTTSSSSSXSSSSSXSXSXSSXXSXSXSXXTTTUUUUUUUURRSSSRSSSSSSSSXXXXXXXWWWWWWWWPPPPPQUEEF
.EGG465PRRRRRRRRRRRRRRRRRRRRRVVRVVVVVVVVVVVVVVVVVVVTTUUUUUUUUTUUUUUUUUUUUUUUUURRRRRRRRRRRSSSSRSSSSSSSSSSSXXXXWWWWWWWWWWPPPPQUEEF
.E1G965PRSRRRRRRRRRRRRRRRRRRVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVRVRVRRVRRRVRVRRRRRRRRRRRRRRSSSSSSSSSSSSSSXXXWXWWWWWWWPPWPPPPQTEEF
.E1G466PRSRRRRRRRRRRRRRRRRRRVRVVRVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVRVRRVVRRRRRRRRRRRRRRRRRRSSSSSSSSSSSSXXXXWWWWWWWWWWPPWPPPPTEEF
.E1G965PRSRRRRRRRRRRRRRRRRVRRVVVVVRVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVRVVRRRVRRRRRRRRRRRRRRRRRSSSSSSSSSSSSXXXWXXXXWWWWWWWWPPPPPPTEEF
E1G4565PRSRRRRRRRRRRRRRRRRRRVVVVVRVVVVVVVVVVVVVVVVVVVVVVVVVVVVRVRRVRVVRVRVVRRRRRRRRRRRRRSRRSSSSSSSSSSXXXXXXXWWWWWWWWWPWWPPPQTJMMF
EGGG465PRSSRRRRRRRRRRRRRRRRRRRRRVVVRVVVVVVVVVVVVVVVVVVVRVVVVVVVVRRVRVVVVRRRRRRRRRRRRRRRRRSSRSSSSSSSSXXXXWWXWWWWWWWWWPPWPPPPQUDEEF
0GGG465PSRSSSRRSRRRRRRRRRRRRRRRRRVVVVVVVVRVVVVVVVVVVVVVVVVVRVVVRVVRRRVRRRRRRRRRRRRRRRRRSRRRSSSSSSSXXXXXWWXWWWWWWWWPWWWPPPPPQUDE0F
EGGG965QSSSSSRRRRRRRRRRRRRRRRRRRRRVRVVVVVVRVVVVVVVVVVVVVVVVVVVVRVVRRRVRVRRRRRRRRRRRRRRRRSRSSSSSSSXXXXXXWWWWWWWWWWWWWPPPPPPQUADEEF
0GGG4655PRSSRRRSRRRRRRRRRRRRRRRRRRVRVVVVVVVRVVVVVVVVVVVVRVVVRVVVRVRRRRRRRRRRRRRRRRRRRRRRSRSSSSSSXXXXXXXXXXXWWWWWWWWWWPPPPPQTJDEEF
EGGG4656PRRRRSRRRRRRRRRRRRRRRRRRRVVVVVVVRVVVVVVVVVVVVVVVVVVVVRRVRVRRVVRVRRRRRRRRRRRRRRRSSRRSSSSXXXXXXXXXXXWWXWWWWWWWWPPPPPQTADE0F
0GGG4655PRSRRRRRRRRRRRRRRRRRRRRRVRVVVVRVRVVVVRVVVVVRVVVVVVRRRVVRRVVRRVRRRRRRRRRRRRRRRRRRRSSSSSXXXXXXXXXXXXWWWWWWWWWWWWWPPPQUJDE0F
0GGG4655PSSSRRRRRSRRRRRRRRRRRRRRRRRVVRVRRVVVVVVVVVVVVVVVVVVRVRVVRRRRRRRRRRRRRRRRRRRRRRRSSRSSSXXXXXXXXXXXWXWWWWWWWWPWPPPPPPQTJDEEF
01GG9555PSSSSRSSSRRRRRRRRRRRRRRRRRRRRRRRRRVRVVVVVVVVVVVVVRRRVVRRVVRVRRRRRRRRRRRRRRRRRSRSSSSSXXXXXXXXXXXXWXWWWWWWWPWPPWPPPPQUADEEF
0GGG45555PRRSRRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRVRRRVVVVVRVRVRRVRVVVRVRRVRRRRRRRRRRRRRRRRRSSSSSXXXXXXXXXXWXWWXWWWWWWWWPPPPPPPPQUJDEEF
EGGGG4655PRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVRVRRRVVVVRRRRVRRVRRVRRRRRRRRRRRRRRRRRSSXSSSXSXXXXXXXXXWXWWWWWWWWWWPWPPPPPQUAHDE0F
0GGGG4555PSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVVVVVRVRVVRVVVVRRRVRRRRRRRRRRRRSSSSSSSSXXXXXXXXXXXXXXWXWWWWWWWWWPPPPPPQTJLDE0F
NGGGG4555QSSSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRVRVRRVRVVRVRVRRRRRRRRRRRSSSSSXSXXXXSXXXXXXXXXXWXWWWWWWWWWWWPPPPPPPQTJDEE0F
.0GGGI5555PRSSSSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSSSSSSSSSSSXXXXXXXXXXXXXWXWWWWWWWWWWWPWPPPPPQUADEEF
.E1GGL4655PSSSRSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRSSSSSSSSSSSSXSSXXXXXXXXXXXXXXXXWWWWWWWWWWWPPPPPPTJLDEEF
.0GGGG9555QSSSSRSSRSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSRRSSRRSSSSSSSSSSSSSSSSXXXXXXXXXXXXXWXXWWWWWWWWWWWPPPPPPQTJLDEEF
.EGGGG45555PRSSSRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRSRRRSSRSSSSSSSSSSSSSSSSSXXXXXXXXXXXXXWXXWWWWWWWWWWPWPPPPPPQUALDE0F
.0GGGG24555PSSSRSRRRRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRRRRSSSSSSSSSSSSSSSSSSSSSXSXXSXXXXXXXXXXWWXWWWWWWWWWWWPWPPPQUAHLDEEF
.NMGGGL4555QSSSRSSSRRRRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRRSSRRRSSSSSSSSSSSSSSSSXSSSXXXXXXXXXXXXXWXXWWWWWWWWWWPPPPPPPUJLDEEF
..0GGGGI5555QSSSSSSSRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRSRRSSSSRSSSSSSSSSSSSSSSSSXSXXSXXXXXXXXXXXWWWWWWWWWWWWPWPPPPPPUALDE0F
..0GGGGH4855QSSRRSSSRSRRRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSSSSSSSSSSSSSSSSSSSSXSSSSXXXXXXXXXXXWXXXXWWWWWWWWPPPPPPQUJHLDEEF
..0GGGGHI8555QSSSSRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSRSSRSSSSSSSSSSSSSSSXSSXXXSXXXXXXXXXXXXXWXWWWWWWWWWWPPPPPQUALDEE0F
...0GGGLK4555QSSSSRRRSRSSSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSRRRRRRSRSSSSRSSSSSSSSSSSSXSSXSXXXXXXXXXXXXXXWWWWWWWWWWWWPPPPPUJHLDEEF
...EGGGGH48855PSSRSSSSRRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSRRSSSSSSSSSSSSSSSSSSSSSXSSSXXXXXXXXXXXWXWWXWWWWWWWWWPPPPPPUJHLDE0F
...0GGGGLK4555QSSSRRRSRSRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRSSRSSSRSSSSSSSSSSSSSSXXXSXXSXXXXXXXXXXXWXXXWWWWWWWWPWWPPPUAHLDEE0F
....0GGGGHI8855PSSSSSSSRRRRRRSRRRRRRRRRRRRRSRRRRRRRRSRRRSSRRSSSSSSSSSSSSSSSSSSSSSSXSXXXXXXXXXXXXXXXWXWWWWWWWWWWWPPPPPUAHLDE0F
....0GGGGHKI858QSSSRSSSSRRRSSSSRRSRRRRRRRRRRRRRRRRRRRRRSRRSSRSSSSSSSSSSSSSSSSSSSSSSSXSXSXXXXXXXXXXXXWWWWWWWWWWWPPPPQUAHHLDEEF
....NMGGGHKK4585PSSSSSSSRRRSSSRRRRRRRRRRSRRRRRRRRRRSRRSRRSRRSSSSSSRRSSSSSSSSSSSSSSSXXSXXXXXXXXXXXWXWWXWWWWWWWPWPPPPPUHHLDEEF
.....0GGGGHKI885QSSSSSSSRRRSRRRSSRRRRRRRRRRRRRRRRRRRRSRSSSSSRSSSSSRSSSSSSSSSSSSSSXXXXXXSXXXXXXXXXXXWXWWWWWWWWWWWWPPUAHLLDEEF
.....0MGGGL2KI888QSSSRRRSRSSRRSRSRRRRRRRRRRRRRRRRRRRRSSSSRRRSSRSSSSSSSSSSSSSSSSSSXXXXXXXXXXXXXXXXXXWWWWWWWWWWWWWPPUAHHLDEEF
......0MGGGLKKI885QSSSSRSRRSRRSRRSRRRSRRRRRRRRRRSRRSRSRRSSSRRRSSSSSSSSSSSSSSSSSSSSSXSXSXXXXXXXXXXXXXWWWWWWWWWWPPPPUHLHLDEEF
......0GGGGGH2K4888PSSSSRRSRSRRSRRRSRSRRSRRRRRRRRSRSSRSRSSSSSSSSSSSSSSSSSSSSSSSSSXXXSSXXXXXXXXXXXXXWWWWWWWWWWWPPPUHHLLDEEF
.......0GGMGL2KI888QSSSSSSRSSSSSRSRRRRRRRSRRRRRSSRRSSSRSRRRSRSSSSSSSSSSSSSSSSSSSXSXSSXXXXXXXXXXXWXWWWWWWWWWWWPPPUJHHLDDEEF
.......NGGGGGH22I888QSSSSSSSRRRSSSRSSRSSSRRRRSRSRRRRRSSRSSSSRRSSSSSSSSSSSSSSSXSSSSSXXXXXXXXXXXXXWXXWWWWWWWWWWPPUAHHLDDEEF
........NMGGGL22KI888TSSSSSRRSSRRSSSRSSRRRRRRSSSSRSRSRSSRSSRSSSSSSSSSSSSSSSSSSSSSSXXSXXXXXXXXXXXWWXXWWWWWWWWWWPUHHHLDEEEF
.........0GGGGL22KI888TSSSSSRSRSRSRRSRRRRSSSRRSSRSRSSSSSSSSSSRSSSSSSSSSSSSSSSXSSSSXSXXXXXXXXXXXXXWWWWWWWWWWWWPUHHLLDDMEF
.........NGGGGGH222I888TSSSSSSSSSRRSSRRSSSRRSRSRRSRSRSRSSSSSRSSSSSSSSSSSSSSSSXSSSSXXXXXXXXXXXXXXXWWXWWWWWWWWPUHHLHDDMEF
..........NGMGGL2222I888QSSSSSSSRSSSSSRSSRRRSSRSRRSSSSRRSSSSSSSSSSSSSSSSSSSSSSSSSXXXSXXXXXXXXXXXXWWWWWWWWWWPUHHHLDDMEF
...........NGGGGL222KI898TSSSSSRSSSSRSSSSSSRSRRRSSRSSSRRSSSSSSSSSSSSSSSSSSSSSSSXSXSXXXXXXXXXXXXXXWWWWWWWWWPUHHHLDDMMEF
............0GGGGL2222IJ88QSSSRRSSRRRRSRSSRSRSSRSSRSSSSSSRSSSSSSSSSSSSSSSSSSSSSSXSXXXXXXXXXXXWXXWWXWWWWWWPUHHLLLDDMEF
............NGGGGGL22222I98TTSRSSSSSSSSSSRSRSSRRSSSSSSSRSSSSSSSSSSSSSSSSSSSSSSSSXXXXXXXXXXXXXXXXWXWWWWWPUUHHLLLDDMEF
.............NGGGGGL22222I898QSSSRSSSRRSRSRSSSSSRSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXXSXXXXXXXXXXXXWWWWWWWUHHHHLLDDMEF
..............NGGGGGL22222IJ88QUSRSSSSRRSRSSSSSRSSSRSSSSSSSSRSSSSSSSSSSSSSSSSSSXSXXSXXXXXXXXXXXWWXWWWPUHHHHHLDDMEF
...............NGGGGGL22222KI898QSSSRSSSRSSSSRSSSRRSSSRSSSSSSSSSSSSSSSSSSSSSSSSSXXXXXXXXXXXXXXXWXXWWUUHHLLLLDD0EF
................NGGGGGL222222IJ89TUSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSXSSSXXXXXXXXXXXXXWXXWXWWUHHHHLLLDD0NF
.................NGGGGGLH222222IJ99TTSSSRSSSRSRRSSRSSRSSSSSSSSSSSSSSSSSSSSSSSSSXXXXSXXXXXXXXXXWWWUUHHHHHLDDD00F
..................NGMGGGLHH222222I999TTSSSSSSSSSSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSXSXXXXXXXXXXXXXWWUUHHHHLLLDD000F
...................NFGGGGLDH222222JJJ99TUSSSSSSSSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSXSXXXXXXXXXXXWWUUHHHHHLHLDD000F
.....................NGGGGGLH22222222IJ99TTUSSSSRSSSSSSSSSSSSSSSSSSSSSSSSSSXXXXXXXXXXXXXXWWUUHHHHLHHLDDD00FF
......................NGMGGGLHH22222222JJ994TUTRSSSSSSSSSSSSSSSSSSSSSSSSSSSSXXSXXXXXXXXXWUUHHHHHHLLLDDDN0F
.......................NFG1G1LDHHH2222222JJJ949TUTSSSSRSSSSSSSSSSSSSSSSSSSSSSXSSSXXXXXUUUHHHHHHLHLLDD0NFF
.........................NGG111DDHHHH2222222JAJJ94QTUUSSSXSXSSSSSSSSSSSSSSSSSXXXXXUTUUHHHHHHHLLLDDD0N0F
..........................NF111OOLDHHH2222222222JJJJJ9TTTTUTRSXXXXSXXXXXXXXXXXUUUUHHHHHHHHHHLLDDDDN0FF
............................NF1OOOOLDHHHH222222222222JJAJJAJTUTUUUUUUUUUTUUUUUHHHHHHHHHHHLLLDDDD0NFF
..............................NO1OOO3LDHL2HH2HH2H2222H2H2222H2HHJ22HH2H2HHHHHHHHHHHHHHHHLLDDDDNNNF
...............................NFFOOO3ODDHHHHHH2HHH2HHH2H2H22HHHHHHHHHHHHHHHHHHHHHHHLHLLLDD000FFF
..................................NF3OOOOLDDDHLLHHHHHHHHHHH2HHHHHHHHHHHHHHHHHHHHHLLLLLDDD0N0FF
....................................NFFOO1O11LDDHLLHLHHHHHHHHLLHHHHLLHLLLLLLLLLLLDDDDD000FFF
.......................................FFFO1GG11DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEE00FFF
..........................................FFFF1GGGGMMMMMMMMMMMMMMMMMMMMMMMMEEEEEEEFFFF
..............................................NFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF
`);

  const large = layer(-29, -32, 60, `
..............................b..b
.........................YZ.b.bZ.bZ
.......................Y.YZ.b.bYbbb..YY
..................Z....Y.YZ.bYbYb.bbZbY.b
................Y.ZYc.ZYYYZ.bYZYbZbbbbY.bbbba
..............b.YYZYcZZYYYZaZYZYbbYbbbbbbabYa
..............b.YYZYcZZYYZZZZYZYbbYZbbYbZZba.ba
............Z.b.bcZZcYZYYZZZZZZYbYZbbYYZZb.Y.baa
..........b.ZZZabcZZZYZYYZZbZZZYbYYbZYZbZZZYbaYaaY
..........bb.ZZZbcZZZYZYYZZbZZZYZYYYZYZZZZYbYaYaba
.........YbbZZcZbcZZZYZZYYZbcYZZYYYbZYZZZZYYYYYYbbY
.........Y.bZZZZccZZZYYYZYZcZYYZYYZZYZYZZbYYbYYYba
......a..YcbZYZZcYcZZcYZZYYcZcZZYYZbYZbZZbbYbbYbbbY.b
......Y..YZZZZYZcccZZZYYZYYcZYZZcZZbZYYZZZYYZYYbZYYbbY
......YadZYZZYYYZZZZYZYYZZYcYYcZZZbbYYYZYYZYbYYZbYYbYa
......YYcYZZYZcYZZYZYZYcZYbZYZYYZYZYYYYYYZZZYZYbYYYYa
......YZcYcZZcYcZZYZYZYYYYbZYZZZZZZYYYYYYZYYYZYYYYbaaaa
...Y.ZbZZYYZZbbcbZZZYYYYYZbYYZZZZZYYbYYYZZYYZYYYYbbaaaa
....YZYYbYZZZYbcbcZYYYYcYcbcZZZYZZZYYYYYYYYZYYYYabaaaaa
...bYZZZbYZZZZbZbZcZcbYYZZbcZZZbZZYYYYZYYYZYYYYabaaYaa
...bdYZZbbYZYZZZcZZZbbYYccZYYccYZZZYYZZYYZbbbYaaYbbYaad.d
....bZZZZbYZcYZYZZYZZbZYYYYYYYcYZZZZbZZYYZbbbYaYbbaaabedba
..ZaYYYYYYZYYcZZZYZZbbZYZZYYYZYYZZYYbbYYZbbbbZYbbbbYYYdbba
..ZbbYYYYYYYZZbZbcYYYbbYZZYcYZYYZZYbYbYbbYbbZYbYYbbYYdbbb.a
.YZYYbYYYYYYZYbZZcYYYZbbcZYcYbYYYZYZbYYbbYbbbYYbbbbYaabbaaa
.YZZYbbYYZYYZcZcYccZYZZYbZYYYZYZYcZYYYYbYYbZYYbYbbaabdaaadd
.YYZYbbbZYYYZZZZYYZZYZYYbccZcZYZYYYYYYbYYYZYYbYYYaabaaaadd
..YZZbbbbYZYYZYZcYYZYYZYYbbYYZYcYYZYYbYYYZZYYaYbaabbYabde
Z.dZYbbYbYZZYZZYcZYYYYYYYbbbYYYYYbbYYZYYZYYbZZbaaabYbbbdddaa
ZZdYYYbbZYYYYZZYcccYZYYYYYYbZYZYYbYYZZYYYYYZZYbaabbbbddddab
.ZYYYZYYYYZYYbbZYYYZZYYZbbYZZYYYbZYZbYYYZbYYaaaYYbbYaaddbba
..bYZYZYYYYZYYbbYYYZZZYYbbZZZZYbZYYbYYYbZZaaaaYbbYYaaabdaaa
.bbYbYYYZZYZYYYYYYYZZZZYYbZZZYYZbYYYZZZZZYYbYYbYabbbbbaaaaaa
.YbYbbbYZZYYYYZZYYYZYZZYZYZYYbbbYYZZZbabbbYYYYYYYaaYYaabbaa
b.YZbbbZbbYZZYYZZZZZZYbbZZYZbYbbbbZZZZZbYYYbbYbbbYYYbbbde
.babZZZYYYYbbYYYZZZZcZZZYYZZYbbYZZZZZZYbbYbbaabbbaaaadddefff
.YYbbZZZYYZYbbYZZZZbbYbbbbbZbbbbYbZYbbbYYYbYYabbbaabbbaaaaa
..YYbYYYYYZZZYYZYZZbYYbbbYbZYZYYZbYYYYZZZbYYYaaaYaaabbbba.f
..dYYbYYbbYYbZYYbYYYbbZZYbbYYZYYYZbbYYbaaaaaaaabbaaabddfddd
..fYYYZbbYYYZZbbZZYYbYYbbZYYYbbbYYbYbbbbbbYYYYYbaaabaaaaaa
.YYYbbbYYbbYaYZZYYbbYYYbbbYbYbYbYabYYYbbbbbbbaabaddddaffff
...daYYbbbbbaYZYYYYYYYbbbbYbYbYYYaabYYaaYbbbbaaaaaaaaade
...fbbbYYYYaaYbYYYYbbYaYbYYbZbYYYbaaYYYYaYbbbbaaaaaaddde
...YYaaYYbbbYbbYYabYbbaYZYYbbbYYYbbaabbaaabbbaabadddddd
....fbYYbbbbbbbbbYYZbbYYYaYYbbYYYabbYabYaabbbaddaaaaaaff
.....aabbYYYbbbbYbbZYbYbbaYYYaYYYbabbaaaaYYddaaddaddde
.....dabbYYYYYaYYbbbYbbbbaYYbbbbYbbaaaaaabbaadaaaadddddd
.....aaabbaabaYYYYYbbbabbaYbbbbbYYbaaaadabbabaabdbbbe
.......dbbaYbbbYYYYYYabbaaYbbbbbaaaaaaadbbbbbbaadddaa
.......abbYbbbbYbYbbbabbYabbbYbbYaababaabababbabadddd
......aaeabbbbYbbYYbbbbbYYbbbbabbbbbbabaddaaaddabbeaaa
........aababaYaYbYbYbbYYaYbbbYbbababbaaadddbddddff
........abdbbadbabdabbaYbbYYbbabbabaadaadaaddddda
.........d.aaadbabdaaabdbbbYbdbbbaadadddabddddddd
...........adababbdaaaddadabbdabbbadddddaaaddffd
..............fadaaabaddadaabbdaadbadadaaaaaadffd
...............edadababdabdadbabaffddbdfedae..d
................deadbdbaadadaaadaafdfdddfe
................d.adfddaadfdfffdddfdfdedff
..................aafdfaadeeadedddfaafd
.......................a....ad.d.dffaad
.............................d.d.ddafa
.............................f...d
`);

  const small = layer(-20, -22, 42, `
...................ZZ..YZ
..............Y..YZZZY.ZZYY
..............YZYYZZZYYZbY.b
............Y.ZZYYZZZYYZbYb.YZ
...........YYYZZYYZZZYZZYYbYYZZ..a
........Z.YYYYZZYYZZZYZZYYbYZYb..a
........Z.YYYYZZYYZZZYZZZYYYZYb.aYY
......Z.ZYYYYYYYYYZcYYZZYYZYZbbbYYYbb
......bcZYYYYYYYYZZYYZZYYYZZYbbbYY.b
....YYbYbYYYcYYYYZZYcZcYYYYZYbbYYYYaa
...Y.YbZbYccYYYZYZZYZcYYYYbZYbbbaYbaa
..bZYYZcbcZcYYYYcYZYZbYYYZZYYYbbbYaY.aa
..bbYYYZZbZZYYYYcYZYZYcYbZZYYbZbYaaYaY
..ZZZZYZYZZZcccYZcbYYYZYZZYYYbbYYbbaaabb
.Z.ZYZYYZZZcZZYYZcbZccYbZZbYbZbZZbaaabba
.bZZZZYYZcZZZZYYcYbZcbZbZYYYbZZZbbaYYadYd
.bZYYYYYbZYYZZYYZYcZYbYbYYYZZZZYZYYYadddd
.ZbbYYYYbbZYYYYbYbZcYbcYZYYZbbYbYYYbdbdaa
.ZZYbYZYYbZYYYcZZcccbYYYbbYYbbbbYYabbbadd
..ZZbZbbYcccYYYZZZbbccYbbZYYZbbYYaaYbadddd
aYbbZZZbZZYYZYYYYYbYbYYbZYYaZbbbbaYaabbdd
YaabYbbbbYZYYYYZZYZYbYYZZYaYbbbbaaaabbb
bYYYYYbbbYYZZZZbZZZZZYZZZYYbbbbbaaYbbbaa
bYYYbbbbZZZYZZYYYYbYYYZYYYbabbbYYaaaaaaaa
.ZZYbbYYbYZYYbbbZbbYZYYYYaabbbYbbbbbaadddd
bZZZbYYbbbZZbbZYYYYYYYYYYYYbYbbaaaaYbadaa
..dYbZZYYZbbbbYZZZabbYYbabYYbYaabbbddaaaff
.bbbaaaaYZZYYYZZbZabbYYYaabYYYbbbbbbddadd
.bbYZZaaaYYYYbabYababaaYabbbaaaabbbbdddd
..YYaYbbbbbYbaYYYYbYbYaYYYbbaaaaaaaaaddd
..YaaYYYYbZYbbYaYbYYbYaaYYYbabaaddaaaaa
....fYbbbbbbaYYaYbYYYbbbaYYbaaabbbbddd
...bbbaabbbaaaYabbYYYbbbaaYbbbbbbfffdd
....aaaabaabaabbbYYYYbbbaaYaaaaabbffff
......fababbbbbYbYYYYaYababbaaafaae
......aaaababbYabYbabaaadbabbaaadfd
......aaabababababbabaaabdaafadaaff
.......a.aaadbdbadbabadbbbaabfddfff
..........afdbdbbdbabaabbbfaafdedf
............dbbaddbabdabffdaaa.de
............d.bedaeafffbffdaa
..............b.da..fffdfff.a
................da...ffdd.d
........................f
`);

  const pearl = layer(-12, -12, 25, `
............0
........EEEEHEEE0
......EE22H2BHHHL00
.....E22BBBBBBBCCHLN
....E2B33BBBBCCCCKKL0
...E2B33333BBBBCCCKKLN
..EO23333333BBCBCCKKDMN
..E2333333333BCCCCKK2LF
.EOHB3333333BB4CCCCK2DEN
.E3HBB33333944644IKK2D0F
.032BBBB39976666654I2DNF
.EHCCBBB466666665558JHDF
0O3HBCCC466666665589JDN0F
.032CCCC466666655589ADNF
.03HCCC45566666555884J0F
.0OHKCCCI65555555889AD0F
.0GGHKKC455555558889A00F
..0GLKKKI88885588993ANF
..NGML22KJA89989933AN0F
...NMELD222JJA4AAADNNF
....NEEEDDDDHDADDFNNF
.....N0EMMEED00NFFNF
......FFGE000NNFFFF
........NFFF0FFFF
............F
`);

  const reflection = layer(23, 37, 116, `
.......................................................................................................33
...........33.........................................................................................333
............333.....................................................................................333
.............3333.................................................................................3333
...............33333...........................................................................33333
.................333333.....................................................................333333
....................3333333.............................................................3333333
.......................333333333...................................................333333333
...........................33333333333.......................................33333333333
................................33333333333333333333...........33333333333333333333
................3.......................33333333333333333333333333333333333
...............3
..............3
.............33......................................................................................333
............33.......................................................................................333
...........33........................................................................................3333
..........33..........................................................................................3333
..........33...........................................................................................333
.........33.............................................................................................333
........33..............................................................................................333
.......333...............................................................................................333
.......33.................................................................................................33
......333.................................................................................................333
......33.333...............................................................................................33
.....33333333..............................................................................................333
....333.33333...............................................................................................33
....333333333...............................................................................................333
...333.333333................................................................................................33
...3333333333................................................................................................333
...333333333..................................................................................................33
..333.333333..................................................................................................33
..333.33333....................................................................................................33
..333.33333....................................................................................................33
.333...333.....................................................................................................33
.333............................................................................................................3
.333............................................................................................................33
.333............................................................................................................33
3333............................................................................................................33
3333.............................................................................................................3
3333.............................................................................................................3
3333.............................................................................................................33
3333.............................................................................................................33
3333.............................................................................................................33
3333....3........................................................................................................33
3333....3.........................................................................................................3
3333....3.........................................................................................................3
3333.....3........................................................................................................3
3333.....3........................................................................................................3
3333.....3.......................................................................................................33
33333....3.......................................................................................................3
33333....33......................................................................................................3
33333....33......................................................................................................3
.3333....33......................................................................................................3
.33333...333.....................................................................................................3
.33333...333.....................................................................................................3
.33333...333....................................................................................................33
..333...........................................................................................................3
................................................................................................................3
................................................................................................................3
...............................................................................................................3
...............................................................................................................3
..............................................................................................................33
..............................................................................................................3
..............................................................................................................3
.............................................................................................................3
.............................................................................................................3
............................................................................................................3
............................................................................................................3
...........................................................................................................3
..........................................................................................................33.....EEN
..........................................................................................................3......EGF
................................................................................................................EGGF
................................................................................................................E1GF
...............................................................................................................E1GGF
...............................................................................................................E1MF
.............................................................................................................3E1GGF
............................................................................................................33EGGF
............................................................................................................331GN
...........................................................................................................331GMF
.....E0...................................................................................................3331GF
....E110..................................................................................................331GGF
....01110................................................................................................331GMF
.....01110..............................................................................................333GGF
.....01G1N.............................................................................................3331GF
......N1110...........................................................................................3331GGF
.......01110..........................................................................................3311GF
........01110........................................................................................331GGF
.........01110......................................................................................331GGF
..........N1110....................................................................................33MGGF
...........01110..................................................................................33MMGF
............011166..............................................................................333MMEF
.............N11166............................................................................333GMEF
..............0111E66.........................................................................333MMEF
...............N1111666.....................................................................3333MMEF
................01111066...................................................................333MMEEF
.................01111E066..............................................................66333MMEEF
..................NN11110666..........................................................66633MMMEFF
....................N11110066.......................................................666333MMEEF
.....................NN1OOOE066...................................................666333MMEEFF
.......................N1111O06666..............................................666333MMMEEF
........................NN1OOOO0066666........................................666333MMMEEFF
..........................NFOOO33E0..66666..................................666333MMMEEFF
............................NNO33330E0...66666...........................366633EMMMMEFF
..............................NFF3333300E0...66666...................3336663EGMMMEFFF
.................................NN333333300E333366633.......333333333666GGGGMMMFF
...................................NNN333OOOOO0333333366666666666666666GGGGMMFFF
......................................NFFFOOOOOOO11111EE00E0E11111111GGGGFFFF
..........................................NFFFF1111111111111111G1GGGFFFFF
...............................................NFFFFFFFFFFFFFFFFFFFF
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

  const {sin, round, max} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const lift=pulse(t,10,31,38,54),bubble=pulse(t,1,11,52,58),y=103-round(29*lift);
    place(vase);place(small,108,109);place(large,60+round(5*lift),y);
    if(bubble){
     const rise=max(0,t-38),h=rise?52-round(rise*1.8):y-22,x=70+round(5*lift+sin(rise/3)*7);
     place(pearl,x,h,0,0,0,bubble);
    }
    place(reflection);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mossball_hi;
},
function(){
const billiard_hi = (() => {
  // ビリヤードの一突き　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "64beff 263a95 be592a 9a4126 72302b 429dfb ef9b43 481929 451d2b b3c8dd 5d597d 202567 2876df 271226 dbe7f2 423858 2754be 97a5c2 777d9e 863e29 fff5d7 fdbd62 652d2b db7a2e ffd98b f5bf71 a95520 eca02b ffdc66 ffffe3 ffe8ad 843728 ffc438 e2984c a3502a ce771e c17136 532136 f4fffa ffffff 23203b 161441 8984a6 a4afd1 f8fcff c2d3e9 e0ecfc 635476 3e3652 d48e55 b56b46 ffe8b8 ffd895 efb76d 965040 6c3343 1c714d 145041 249459 32883c 3ab570 d5f97a 50ae3c 66d888 21643b 7bce43 102636 a6e958 ffffc2 0a1b2a 124337 10363a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]";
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

  const stick = layer(18, 99, 46, `
....................................GG1
....................................1001234
...............................IIIIA10551678
...............................Icdd9AB55CB7D
...............................IdcE99FBCG5BD
...............................IcE99HIFBG55B
...............................AE9HHIHEFB5CCB
..............................JKF99HI9EHFBCGGf
.............................JKKKFHIH99HHFf1Cf
............................2KKKL6FI99HHHIFfff
..........................J2KKKLL66F9HIHAAe
.........................J2KKKLL6667FHIAFAe
........................J2KKLL66667M8FIFFIe
......................J3KKKLL666N7J8D.eeeee
.....................J2KKKLL666N7JMD
....................J2KKKLL66667JMMD
...................J3KKKLL666N7JMMD
.................M32KKLOL666N7JJMD
................J2KKKLLL66667JJMD
...............J2KKKLLL666N7JJMD
.............JJ2KKKLLL666N7JJMD
............JP2KKKLL6666N7JJMD
.......ZTQ.J22KKLLL6666N7JJMD
.......ZWTQ2KKKLLL6666N7JJJD
.......QRSTQKKLL66666N7JJJD
......JUVSWTVLL66N6NN7JJJD
.....JUUXVWWTQ6NNNNN7JJJD
....JUUXXYVRZTVNNNN7JJJD
...JUUPPaYJVRWTVNN7MJMD
..JUUPPXaJYaVWRRV7MJMD
.MXPPXXXYJaXaVZRZVMMD
.J8XaaaaJYaXaYVZZRVJD
JP38aaaYJYXaYYYVZRbD
MU36MaaJJaaJJJMMbbb
MU3NMaJJYaYM888DDD
MX4228JJaXJ888DDD
8aa4238YXaM88DDD
.Maa777MXYM8DDD
.8aYJJM8aJM8DD
..8YJMM88MMDD
...8DJ88DDDD
.....8DDDD
`);

  const white = layer(-25, -25, 51, `
.........................A
..................IIIIIIgEIAIIIIA
................IIhhhhhhihhhhhg99AA
..............IhhjidiiiiiiiiiikhhgHAA
............IhhiddddiiiiiiiiikkikkhgHIA
..........IhhddddddiiiiiiiiiikkkkkkkhgHIF
.........HhiddddiiiiiiiiiiiiiiikkkkkkjgHHA
........IhiddddidiiiiiiiiiiiiiiikkkkkjklHHA
.......IhidddiiidiiiiiiiiiiiiiiikikkkkkjlHHA
......IhidddididdddddiiiiiiiiiiiikkkkkkkjgHHF
.....IhidddiiidddddddddidiiiiiiiiikikkkkjjlHHF
.....hidddiidddddddddddiiiiiiiiiikikkkkkkjjgHe
....IhdddiiidddddddddddddiiiiiiiiikkkkkkjjjmHIF
....hiddiddddddddddddddddiiiiiiiiiikkkkkjjjjgHF
...IhdddiiiddddddddddddiiiiiiiiiikkkkkkkkkjjlHIF
...hiddiiddddddddddddddidiiiiiiiiikkkkkkkkjjjlHe
..IhddiiiiddddddddddddididiiiiiiiikkkkkkjjjjjlHIF
..hiddiiidddddddddddddiiiiiiiiiiiiikkkkkkkjjjhlHe
.IhiddiidddddddddddddiiiiiiiiiiiiiikkkkkkjjjjhmIIF
.AhiiiiiiiddddddddddidiiiiiiiiiiiikkkkkkjkjjjhmHAe
.IhiiiiiiiddddddddiiiiiiiiiiiiiiikikkkkkkkjjjhmHAe
.AhiiiiiiiiiddddiiiiiiiiiiiiiiiiiikkkkkjkjjjjhmIIe
.IhiiiiiiiiiiddiidiiiiiiiiiiiiiikikkkkkkkjjjjhmIIe
.hkkiiiiiiiiiiiiiiiiiiiiiiiiiiiiikkkkkkkjjjjhhgmIe
.IhiiiiiiiiiiiiiiiiiiiiiiiiiikiikkkkkkkjjjjjjhmIAe
A9giiiiiiiiiiiiiiiiiiiiiiiiiiiikkkkkkkkjjjjjjhmIIAF
.AgiiikiiiiiiiiiiiiiiiiiiiiiikikkkkkkkkjjjjhhgmIAe
.IhikikiiiiiiiiiiiiiiiiiiiiikiikkkkkkjkjjjjjhgmIAe
.AhkkkkkiiiiiiiiiiiiiiiiiiiiikkkkkkkkkjjjjjhhgmIAe
.IgkkkkkiiiiiiiiiiiiiikikkkkkkkkkkkkjkjjjjjhhgmIAe
.A9gkkkkikiiiiiiiiiiiiiikkikkkkkkkkkkjjjjhhhgmIIIe
.A9gkkkkikkkkiiiiiiikkkkkkkkkkkkkjjnnnnnnnohgmIIIe
.FH9gkkkkkkkkkkkkkkkkkkkkkkkkkkkjkjnKpppqrrosIIHIe
..A9gkkkkkkkkkkkkkkkkkkkkkkkkkkkjjjnKpppqqnsmIIIe
..AH9gkkkkkkkkkkkkkkkkkkkkkkkkkjjjnKKppppqrtIIHIe
...A9gjjkkkkkkkkkkkkkkkkkkkkkjjkjjnKppppqqrtIIIe
...FHHljjjkkkkkkkkkkkkkkkjkkkjjjjnKpppppqrtIIHIe
....AHHljjjkkkkkkkkkkjkkkjjjjjjjnKpppppqqrs9HIe
....FHHHljjjkkkjjkkkjjkjjjjjjjjjnKpppppqqr99HIe
.....AHHHgjjjjjjkjjjjjjjjjjjjjjnKppppqqqrt9HIe
.....AHHHHljhjjjjjjjjjjjjjjjjhnKppqpqqqrt9HIIe
......FHHHHlmhhjjjjjjjjjjjjhhnpqqqqqqrrt99IIe
.......FIHHHHlmhhhhjjjjjhhhnnqqrrrrrrt99HIIe
........FHIHHHHlmmhhhhhoososssttstttt99HIIe
.........FIIHHHHHHlmmmmmgmmmmmmIIII999HIIe
..........FeIIIHHHHHHHHHmHIIIIIII999HIIee
............FeIIIIIIIHIIIIIIII9999HIIee
..............FeIIIIIII99999999HHIIee
................FeIAAAAAAIAAIIIIIee
..................FeeeeeeIeeeeeee
.........................e
`);

  const green = layer(-25, -25, 51, `
.........................A
..................IIIIIIIgIAIIIIA
................IIEhghhghkhhghgg9AA
..............IIhhhiiiiiikiikkkkghlAA
............IIhhiiikkkkkikkkkkkkkkjggIA
..........IIhhiiiikikkkiiikkkkkkkjjkjgluv
.........HEhiiiikkkkiiikikiikkkkkkkkkuuwxx
........IEhikiiiiiiiiiiiiiikkikkkkkuuyxzz+x
.......IEhikiiiiiiidddiiiiikkkkkkku-*zzzxxxx
......IEhiiiiiiidddddddiiiiiiiikuvyzzz++++xxx
.....IEhiikiiidddddddddiiiiiiivu-zzz///+++xxx:
.....Ihikiiiiddddddddddiiiiivv-zzz;///+/++++x*
....IEhiiiiidddddddddddiiivuzzz;;///////+++xx*:
....Ihikiiidddddddddddiiiuzzz;;;///////++++++xx
...IEhiiiidddddddddddiivzzzx;;;;;////////++++xx:
...Ihiiikdddddddddddivzzzx;;;;;;/////////++++xx*
..IEhikkddddddddddduzzzxzz;;;;/////////+++++++xx:
..Ihkkikdddddddddduzzxzz;;;;;;///;////////++++xx*
.IEhikkkdddddddddzzzxzz;;;;;;/;;////////++++++xxx:
.AEhiiiidddddd(vzzx(zz;;;;;;;//;///////+++++++xxxx
.IEhikkkiddduuzzxzzz;;;;;;;;;;;////////+//++++xx*:
.AEgkkkikiuu(zzzz;;;;;;;;;;;;;/////////+/+++++xxx:
.IEgikkkvu-(zxz;;;;;;;;;;;;//;///////////+++++xx:u
.Igkkkku--zzzz;;;;;;;;;;;;/;;///////////+++++xx*:u
.IEgkuu-zz;;;;;;;;;;;;/;;;/;/////////+/++++++xx:uu
A99vu-zzz;;;;;;;;;;;;/;;;//;/////////++++++++xuuuu)
.uu--zz;;/;;;/;;;;;;;/;////;/////////+++++++uuuuuv
.y-xzz;//////;/;;;//;;/;/;///////////+++++uuuu:wuv
.**///////////;;;/;//////////////////+++uuuux:uuuv
.y*////////////////////////////////+++uuuux:::uuuv
.v[+++/////////////////////////////+uuuux::wwwuuvv
.vy*+/////////////////////////+/++uuuux::wwwwuvv))
.]w*++////////////////////////+/uuuu+::wwwwwuu))Ie
..vy*/++/////////////////+/+/+uuuu+::wwwwuuu))IIe
..vw*+++++//+////////////+/uuuuux::wwwwwuu))mIHIe
...v*+++++++///+///+/+++/uuuuux::ywwwwuu))glmIII
...vw*x+++++++//++++//+uuuu++::wwwwwuu))hglmIHII
....w*xx+++++++++++++uuuux:::wwwwwuu))hgglmIHII
....vw*xxxx++++++++uuuux::wwwwwwwu))hhgggmIHHIe
.....w[xxxxx+x+++uuuux::wwwwwwuu))hhhgglmIHHII
.....vw*xxxxxxxuuuux::wwwwwwwu))hhghgllmIIHIIe
......u*****xuuuux::wwwwwwuu))hggggglmmIHHIIe
.......[:**uuuu*::wwwwwwuu))hhhhgglmmIIHHIIe
........uuuuux::wwwwwwuu))ggggglmmmIIIHHIIe
.........uII::wuwwwwuu))mgmmmmmmIIIIIHHIIe
..........vIIuuuuuuu))HHImIIIIIIIIIHHIIIe
............vIIuvv))IHIIIIIIIIIIIHHIIIe
..............]IIIIIIIIIIIIIIIIHHIIIe
................FIIIIAAAAIAAIIIIIIe
..................FeIIIIIIIIIIIee
.........................e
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
    const back=pulse(t,2,8,10,14),jab=pulse(t,10,14,16,25),move=pulse(t,14,20,50,58);
    const p=pulse(t,20,43,47,55),d=1-(1-p)**2,u=round(-5+4*jab-3*back);
    place(stick,u,-u);
    place(white,74+round(4*move-15*d),86-round(7*move+24*d));
    place(green,118+round(7*d),49-round(9*d),d*2.15,0,0);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return billiard_hi;
},
function(){
const dropattack_hi = (() => {
  // 急降下攻撃　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "746883 554966 3e3250 bfc9de a4adc9 88859e 251c32 f8ffff e0e9f6 202c4b 2b3b60 5d597d 777d9e b3c8dd 423858 dbe7f2 ffffff 97a5c2 708daf 394f75 526b90 171c37 101124 23203b f4fffa 9fc3dd e4faff 652d2b 451d2b f5bf71 e2984c a3502a 271226 c17136 863e29 dc5115 be3619 98222a fff4bf ffda76 ffbb39 ff9720 64182a f87817 ce771e ffffe3 a95520 fff29a ffc438 ffdc66 eca02b 843728 532136".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopq";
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

  const west = layer(22, 96, 65, `
......................01010111111101110122201112111221111121222
.....................03443333444543334444443444445554444554516
..............00000000000000110010110000100010011010100101112
..............07777777777877878788888888888888888888888884566
.............07838888888888888888888888888888888884444445066
............078888333444444434444444444444444444444444501616
...........078888333434444444444444444444444444444444401626
...........07888333444444444444444444444444444444444401626
..........078884444444444444444444444444444444444444000626
.........078884444444444444444444444444443444444444001626
........0888844444444444444444444444444445444455540516116
.......1888444444444444444444344444444555555554555016026
.......188443444444444444444444444454554544555555516126
......0834444444444444444445445454555555555555555506126
.....0888444444444444444544445555555555555555555555526
....18884344443444444444555555555555555550555555555552
....183444444445444544454555555545555555555555555550552
...083445544544555555555555555555555555555555555555500512
..04400010011000110001111111211111111111110111111111110012
01666666666666666666666666666666666666666666666666666666666
254444355544445444034434540445404505505501000050000001055016
14588888888888888888888888888888888788888888888888380500110112
135554544445555444440454411400455555105055500110055500110100016
05511011001110001011010221111501102000011210121102100111122001126
2440338333383333333333333011111344434334405333355444443306111126
045134343384434433345444411111111344444545444444533454011611126
055133333444433343445434311111111145555445455555454555006112266
15418334333333334534434441011111111144445555443440550550626226
1340445444334434433345444411101111211145453455504555001262226
1551333343455433344544434441111111111111345555454450011612166
255033435434343545453444445111112115453555555545501051161166
24513555443444445434544050431115055444055505555000000166266
15004544445555543444554444541114444550045545500555505262216
2551344455444444555553554055011445455555500005550011126266
145044554544354505554455555551110545555500054000011116126
255050444545555545505555445001115555511015540005000016266
10025544500555445000555405000111505510555401005550122626
05425555055504405055505050041111100000001010055011222626
15526005505000505050000100051111100011110015101110511666
25000665000001555110100015011111111011100101121101112666
21150006601050001211111111211111011111012111111121122626
26001120566012211101121211111122212211662221212626222626
..212105001666666666666666616666666666666666666666666666
...66001111101110221000011221101112221122222221011122226
.....210100111212110111211110121222111226122211226112126
......60111122210111122221112221112122262122226622222266
.......6611210111121121111222221222621121166222221626226
.........61112226612222262221126222222266662222266666226
..........6666666666666666666666666666666666666666666666
`);

  const east = layer(75, 96, 63, `
........1001011101100101111202001110111201212
........03000000000000000000100010000001101126
.......1440777777777777777777778888888888883202
.......03078333333333333343444434434444444444252
......1430773333333338888888888888888888884444202
......08078333333333334334444444444444444484444256
.....1307883444343443344444444444444444444484444211
.....03078344444444444444444444444444444444474444252
....1408844444444444444444444444444444444444484444252
....18078444444444444444444444444434444444454584344201
...1407844444444443444444444444444444444454535585554202
...10888444444454444444444444444444544555554555555445212
..1308844444444444443444444445444445555555555555555555252
..10834444444444344444444444455555554555555505555555555212
.1124444444444444444454454445555555555555555555555555555212
160525554444444444454455555555555555555515554555555555055212
..65526545454540555455505555555505555551555555555555555000206
...600525000000111001011211111111011111121111111111112211116012
....20542666666666666666666666666666616666666666666666666666616
.....2550505555555054455555544450541254555005504550005055011216
......600555555055454500005404505511445000504550510550011001016
.......25055150888888888888788888888888888888888888888810100126
........6000511010101011100001011111011011112111011222002211266
.........255514443388434333834111443344545433434445434344555616
..........15018444443443434441014435454444345544545455555550626
..........25033844454334334111144355504333555444444555544501626
.........245133354433335441111445554444445543345555544545101616
.........241345345433445411115544445445544444450444554450000626
........1550333333444441111110443445545444455444455550000551666
........1513334554434343411021144555445545450544550555550112626
.......14413455433334545541111112554445455440455055550501002616
.......13514454343344544444511111115504544550000455000000001626
......145034443445544355455541111111155555050034445005550112666
......155134445554445450554511111154555500054505500055501212616
.....0551455455454555055541111155545054005455101500510111002666
.....1441455443455555505112150455000050150000005550100011012626
....24504553445505550551100550050150550500005000110001111216626
....25023444550554500101050010000055501010000011000001121111626
....14413555005550000000500010500011010000012010011111211226666
....24145000500011100010011050001120111001111001012111122662266
....20140005001101051012100001212010012111011111221112226221226
...150000121121000211112111222212212226111222222211262662226266
...152666666666666666666666666666666666666666666666666212226666
...250151110111111111112211101112211111212211121261221222622666
...1500010121110111222211112222211121222221222622112226226266
..1005512112111112111201121122112166221222666222222262262666
..25012111111122121222122211112262222112662221226666222666
..1026121122222211212226621662662222626622226666662626666
..66666666666666666666666666666666666666666666666666666
`);

  const ball = layer(41, 12, 79, `
.......................................9
...............................AAAAA99ABA99AAAA9
...........................AAAACCBCCCBCDBCCCCBCE9999
........................AAACBCCFFGGGGGGDDDDDDDDHBCCE9A9
......................AAICCDDGGGGGDDDDDDDDDDDHHHHHDHBBJ99
....................AAICCDGGGGDDDDDDDDDDDDDDDDDDDHHHHHBEJ99
...................AKCCDGGGDDDDFFDFDDFDDDDDDDDDDDDDDHHHHBBJ9
.................AACCFGGGDDDDDDFDDFDDFDDDDDDDDDDDDDDDHHHHHBE99
................AICDGGGDDFFDFFFFFFFFFFDFFFFDDDDDDDDDDDHHHHHHEJ9
...............AICFGGFFDFDFFFFFFFFFFDDFFDFDDDDDDDDDDDHDHHHHHHEJ9
.............AACCGGGDFFFFFGGGGGGFFFGFGFFFFDFFFDDDDDDDDDDDHHHHHBB99
............AICDGGFDFFFFGGGGGGGGGFFFFFFFFDDFDDDDDDDDDDDDDDHHHHHHEJL
...........AICFGGFDFFFGGGGGGGGGGGGFFFFFFFDDDFDDDDDDDDDDDHDDHHHHHCEJL
..........AICFGGFFFFGGGGGGGGGGGGGGFFFFFFFFDFFDFDDDDDDDDDDDDHHHHHHCEAL
..........ACFGGDFFFGGGGGGGGGGGGGGGFFFFFFFFDDFDDDDDDDDDDDDDHHHHHHHHCEM
.........AIBGGDFFFGGGGGGGGGGGGGGGGFFFFFFFFDDFDDDDDDDDDDDDDHDDHHHHHCNAL
........AICFGDFFFGGGGGGGGGGGGGGGGFOFFFFFFFFDFFFFDDDDDDDDDDHDDHHHHHHHEAL
.......AKCFGFFFFGGGGGGGGGGGGGGGGGOOFFFFFFFDFFFFDFFDDDDDDDDDHHHHHHHHCCEAL
.......ACDGGDDFGGGGGGGGGGGGGGGGGOOOFFFFFFFFFFFDFDDDDDDDDDDDDDDHHHHHHCCEM
......AICGGDFFGGGGGGGGGGGGGGGGGOOOOOFFFFFFFFDFFFDFFDDDDDDDDDHHHHHHHHCCNAL
.....AKCFGDDFFGGGGGGGGGGGGGGGGGOOOOFOFFFFFFFFDFDDDDDDDDDDDDDDHHHHHHHHCCEAL
.....AICGGDFFGGGGGGGGGGGGGGGGGGGGOOOOFFFFFFFFDDDFDDDDDDDDDDDDDDHHHHHHHCNAM
....AKCFGDDFFGGGGGGGGGGGGGGGGGGGOOOOFFFFFFFFFFFFFDDDDDDDDDDDDDDHHHHHCHCCEAL
....AICGGFDFFGGGGGGGGGGGGGGGGGGGOOOOFFFFFFFFFFDDFFDDDDDDDDDDDDHHHHHHHHCCEAM
...AKCDGDDDFFGGGGGGGGGGGGGGGGGGGGOOFFFFFFFFFDFFFFFFDDDDDDDDDDHDHHHHHHCHCCEAL
...9KCGGDDFFFGGGGGGGGGGGGGGGGGGOOOOFFFFFFFFFFFDFDDDDDDDDDDDDDHHHHHHHHHHCCN9M
...ACFGDDDDFFFFGGGGGGOOOGGGGGGOOOOOFFFFFFFFDFFDDDDDDDDDDDDDDHHHHHHHHHHHHCCEM
..AKCDGDDFDFGFFFFFOOOOOOOGGGOOOOOOOOFFFFFFFDFFFDDDDDDDDDDDDHDDHHHHHHHCHHCBN9L
..9IBGGDDDFFFFFFFFFFOFOOOOOOOOOOOOOFFFFFFFFFFDFDDDFDDDDDDDDDDHHHHHHHHHCHCBN9M
..9KBGDDFDDFFFFFFFFFFFOOOOOOOOOOOFOFFFFFFFFFFDFFFDDDDDDDDDDDDDHHHHHHHCHHCBN9M
..ACDGDDDFDDFFFFFFFFFFFOFOOOOOOOFFFFFFFFFFFFFDDDDDDDDDDDDDDDDDDHHHHHCCCHHCCEM
.AKBFGDDDFFFFFFFFFFFFFOFFOFOOFFFFFFFFFFFFFDFDDDDDDDDDDDDDDDDDHHHHHHHHHHCHCBN9L
.AKCGGDDDFFFFFFFFFFFFFFOFOFFFFFFFFFFFFFFDFDDFFFDDDDDDDDDDDDHDHDHHHHHHHHCHCBN9M
.9ICGDDDDFFFFDFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFDFFDDDDDDDDDDDDDDDHHHHHHHHCCHCBN9M
.9KBGDDDDDFFDFFFFFFFFFFFFFFFFFFFFFFFFFFFDFFDFDDDDDDDDDDDDDDHHHHHHHHHHCCCHCBN9M
.9ICGDDDDFDDDDFFFFFFFFFFFFFFFFFFFFFFFFDFFDFDFDDDDDDDDDDDDHDDHHHHHHHHHCCCHCBN9M
.AIBGDDDDFFDFDFFFFFFFFFFFFFFFFFFFFFFFFFFFDDFDDDDDDDDDDDDDDDHHHHHHHHHCCCCHCBN9M
.9KCGDDDDFDDFDDFFFFFFFFFFFFFFFFFFFFFFFFFDFFDDDDDDDDDDDDDDDDDHHHHHHHHCCCCCCBN9M
.ABHDDDDDDDDDFDFFFFFFFFFFFFFFFFFFFFDFFDDDFDDDDDDDDDDDDDDDDDHHHHHHHHHCCCCCBCCNM
9KKBDDDDDDDDDFFDFFDFDFFFFFFFFFFFFFFDFFFFDDDDDDDDDDDDDDDDDHHHHHHHHHHHHHCCCCBNA9M
.9KCDDDDDDDDFDDFFFFFDDFFFFFFDFFFDDFFFFDDDDDDDDDDDDDDDDDDDHHHHHHHHHHHCCCCCCBL9M
.9KBDDDDDDDDFFFDDFDFDFDDFDFDFFFDDFFFDDFFDDDDDDDDDDDDDDDHHHHHHHHHHHHCCCCCC9LN9M
.9KBDDDDDDDDDDDDFFFFDFDFDFFDFFFFFFDDFDFDDDDDDDDDDDDDDDDHDHHHHHHHHHCCCC9AAJMN9M
.9KCDDDDDDDDDFDDDDFDDDDFFFDDFFDDDFFDDDDDDDDDDDDDDDDDDDHDHHDHHHHHHCAAA9IIKJMN9M
.AKBDHDDDDDDDDDDFDFDDDFDDFFFFFFFFDFFDDDDDDDDDDDDDDDDDDDHDHHHHHH99AIIIIKKJAMN9M
.9KBHDDDDDDDDDDDDDFDDFFDDFDDDDDFDDFDDDDDDDDDDDDDDDDDDHHHDHH9A9AJKIIIKKKJJAMN9M
.9JEHHHDDDDDDDDDDDDFDDDDFDDDDDFFDDDDDDDDDDDDDDDDDDDDDHDH9AAJKJKJJIIIKKJJAMBNLM
.LJLBDHDDDDDDDDDDDDDDFDDDDDDDDDDDDDDDDDDDDDDDDDDDHHA9999KJKJJJJJJIKIKJJJAMN9LM
..9KAA9DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD9A9AAKKKKJJJJJJJJJJIIKKJJJAMN9M
..9KAIK9AA9DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDA9999IIIIKKJJJJJJJJJJJJJIIKJJJAMCN9M
..9JAKKIIIIA9AAAAA9DDDDDDDDDDDD99A99A9A9APPPPPIKKKKJKJJJJJJJJJJJJIKJJJJAMBN9M
..LJ9KKIIIIIPPPPPPI9AA9A9AA9A9AQQPPPPPPPPIIIIIIIKKKJJJJJJJJJJJJJAKJJJJJAMN9LM
...9K9IKKKIIIIIIIIIQQQQQQQQQQQQPPPIPPIIIIIIIIIIKKKKKJJJJJJJJJJJJAKKJJJJAMNLM
...9JAKKKKKKIIIIIIPPPQQQQQQQPPPPPIIIIIIIIIIIIIIIKKKJJJJJJJJJJJAAAJJJJJAMN9LM
...LJLKKKIKIIIIIIIIPQQQQQQQQPPPPPIPPIIPIIIIIIIIKKKKJJJJJJJAJJAAAAKJJJJAMN9LM
....9J9KKKKIIIIIIIIPPQQQQQQQPPPPPPPPIIIIIIIIIIKKKKJJJJJJJAAJAAAAAJJJFFMN9LM
....9J9KKKKKKIIIIIPPQQQQQQQQPPPPIIIIIIIIIIIIIKIIKKKJJJJJJJAA9AAAAJJFFAMN9LM
.....9J9KKKKKIIIIIIPQQQQQQQQPPPPIIIIIIIIIIIIIIIKKKJKJJJJAAAAAAAAAJJFFMN9LM
.....LA9KKKKKIKIIIIPPQQQQQQQQPPPPIIIIIIIIIIIIIKKKKJJJJJAAA99AAAA9JFFJMN9LM
......LJLKKKKKIKIIIPPQQQQQQQPPPPPIIIIIIIIIIIIIKKKKJJJAAA9999A9AAAFFAMN9LM
.......9A9KKKFFKKIIIPPQQQQQQQPPIPIIIIIIIIIIIKIKKKKJJAAA99999AAAAFFFJM9LM
.......LJLKKKFFFIIIIPPQQQQQQPPPPPIIIIIIIIIIIIKKKKJJAAAA99999AA9FFFAM99LM
........LALKKKFFFIIIPPPQQQQPPIPIIIIIIIIIIIIKKKJJJAAAAAA9A9999AFFFJAM9LM
.........LALKKKFFFIIPPPQQQQPIIIIKIIIKKKKKKKKKJJJJJAAAA9999A99FFF9JM9LM
..........9ALKKKFFFIIPQQQQPPIIIKKIKKKKKKKKKKKJJJJAAAA9A99999FFF99M9LM
..........9AALKKKFFFIPPQQQPPIIIKKKKKKKKKKKKKKJJJJJAAAA9A999FFF999MLLM
...........LAALKKIKFFFPQQQQPIIIKKIKKKKKKKKKJKJJJJAAAAA999FFF9999M9LM
............LAALKKIIFFFFQPPPIIKIKKKKKKKKKKKKKJJJJAAAA99FFFF9999MLLM
.............LMALLIIIPFFFFPPIIIKKKKKKKKKKKKKKJJJAAAA9FFFF99999MLMM
...............LAALIIPPFFFFFIIIKKKKKKKKKKKKKKJJJAAAFFFFF999LMMLM
................LAALMPPQQPFFFFFKKKKKKKKKKKKKJJJJFFFFF99999LMLLM
.................LMAALMQPPPPFFFFFFFFFKKKKKFFFFFFFFFA99999MMLMM
...................LA9ALMMPIIIKKFFFFFFFFFFFFFFFJJAAAA99MMLLM
....................LMA9AALMMIKKJKKKKKKKKKJJJJJJAAA99MMLLMM
......................LMA99AALMMMKKJJJJJJJJJJJAAAAMMMLLMM
........................MMM9999A9MMMMMMMMMMMMMMMMMLLMMM
...........................MMMM99999999999L9999LMMMM
...............................LMMMMMMMLMMMMMMMM
.......................................M
`);

  const arrow = layer(48, 28, 65, `
................RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRS
................RTTTTTTTTTTTUUTTTTUUUTUUUUUUUUUVW
................RTXXXXXXXXXXXXXXXXVVXVXVXVVVVVVYW
................RTXZZZaaaaZZZZZZaZaaaaZZZZZZabVYW
................RTXZccccccccdcddddddddeeffffZgVYW
................RUXZccccccdddddddddeeeffffhhZgVYW
................RUXaccijjjjjjjjjjjjjjjjjjkhhagVYW
................RUXZccijllllllllmnmmmoooiphZZbVYW
................RUXaccijllllllllmmmmmoooiphhZgVYW
................RUXaccijllllllllmmmmmmooiqhZZgVYW
................RUXZcckjllllllllmmmmmmmooqZZZbVRW
................RUXZcckjllllllllnnmmmmmmoqZZZgVRW
................RUXZcckjllllllllmnmmmmmmoqhZZgVRW
................RUXacckjllllllllnnmmnmmmopZZagVRW
................RUVZcckjllllllllnmnmmmmmoqZZZbVRW
................RUXacckjllllllllnnnmmmmmoqZZZgVRW
................RUXacckjllllllllnnnmmmmmoqZZagVRW
................RUVaccijllllllllnnnnnmmmoqZZagVRW
................RUVZcckjllllllllnnnnmnmmmqZZagVRW
................RUVZcckjllllllllnnnnmmmmoqZZagVRW
................RUVZcckjllllllllnnnmnmmmoqZZZgVRW
................RUVacckjllllllllnmnnmmmmmqZZZgVRW
................RUVZcckjllllllllnnnnmmmmoqZZagVRW
................RUVaccijllllllllnnmnnmmmoqZZagVRW
................RUVacckjllllllllmnnnnmmmoqZZagVRW
................RUVacckjllllllllnmmmmmmmoqZZZgVRW
SRRRRRRRRRRRRRRRTUVZccijllllllllmnmmmmmmoqZZagVYVRRSRRRRRSRSRSSSW
.SXXUUUUUUUUUUUUUUVaccijllllllllmmmmmmmmoqZZagVVVXXXXXXXXXXXXYRW
..SVXXVVVVVVVVVVVVVZccijllllllllmmnmmmmmoqZZabVVYVYYYYYYYYYYRSW
...SVVaaaZaZaaZZaZZcccknllllllllmmmmmmmooqZZZZaaaaaaaaaabbgSSW
....SVVaffeeeeeeddccccknllllllllmmmmmmmmoqZZZZhhhhhefefhZgRSW
.....SVVafffefeeeedcccknllllllllmmmmmmmmoqZZZZZZZhZffhhZgSSW
......SVVbfffkkkkkikkknnllllllllmmmmmmooookkkkkkpqqfhhZgRSW
.......SVVbffffkmmmlllllllllllllmmmmmoooooooooikqZahhZgSSW
........SVVafffepmmmmmllllllllllmmmmmmoooooiiiiqZZZhhgRSW
.........SVVbfffepmmmmmmmlllllllmmmmoooooooiikqaaaahgSSW
..........SVVbfeeepmmmmmmmmmllllmmmooooooooiiqaaZaagRSW
...........SVVbffeepommmmmmmmmmmmmmmooooooiiqZaaaagSSW
............SVVbeeedpoommmmmmmomomooooooiiiqaaaaagSSW
.............WVVbeedcpooommmmmomoooooooiiiqaaaaagRSW
..............WVVbddccpqooooooooooooooiiiqZaaaagSSW
...............WVVbdcccdpoooooooooooooiiqZaaaagSSW
................SVVbdccddpooooooooooioiqZZZaagSSW
.................WVVbccddepooooooiiiiiqZZZZagSSW
..................WYYbcdeeepioiiiiiikqhZZZagSSW
...................SYYbddeefpiiiiiikqhhZZagSSW
....................WYYbdeeefpiiiikqhhhZagSSW
.....................WYYbeeeefpikkqhhhhZgSSW
......................WYYbeffffpqqfhhhZgSSW
.......................SYYbeeffffhhhhZgSSW
........................WYYbffffffhhZgSSW
.........................WYYgfffffhhgSSW
..........................SYYbfffhhgSSW
...........................SYYgfhhgSSW
............................WYYbggSSW
.............................WYYRSSW
..............................WYRSW
...............................WSW
................................W
`);

  const shard = layer(-5, -5, 12, `
........1
..0000102
..07888832
..88834886
.0778444052
.17835500026
18830001166
.180151166
.156102226
.26666666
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
    const t = frame % 56;
    const f=pulse(t,10,20,37,50),crack=pulse(t,19,25,36,47),h=round(f*f*35),gap=round(10*crack);
    place(west,-gap,0,.09*crack,30,132);
    place(east,gap,0,-.09*crack,131,132);
    place(ball,0,h);
    place(arrow,0,h+round(4*sin(t*pi/7)));
    if(t>=19&&t<36)for(let i=0;i<6;i++){
     const s=(t-19)/17,d=i%2?1:-1;
     const x=round(80+d*(27+(21+2*i)*s)),y=105-round((18+i*7)*sin(pi*s));
     place(shard,x,y,d*s*3,0,0);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return dropattack_hi;
},
function(){
const colorwheel_hi = (() => {
  // 配色を選ぶ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "ffaa85 ff795b fc5046 fff0d5 c52633 ffffff 9c1831 e8363b 420f2b 422162 6f1232 a95520 eac9ff ce9bff b479f7 fff29a ffffe3 ffdc66 ce771e 25163f ffc438 9458e5 5e2c94 eca02b 2b3b60 202c4b e4faff 526b90 9fc3dd 708daf 7c3ec0 394f75 101124 843728 171c37 532136 263a95 32883c 21643b d5f97a 124337 2754be 202567 a6e958 7bce43 50ae3c e6ffff 64beff 429dfb 9fddff 2876df 102636 161441 0e7d8e a4f8da 31c2be 10415a e6fff5 62e4d2 159fa6 0f223e 0b5b73 ffffc2 fdf8ff a4afd1 863e29 652d2b 8984a6 f8fcff 451d2b e0ecfc 635476 c2d3e9 3e3652 271226 c17136 a3502a".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&";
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

  const spectrum = layer(19, 18, 124, `
.............................................................6
..................................................6664664664406666446646A
..............................................644400000000000000000000012666A
..........................................44440003002222222224222222222111012666A
........................................440303002225555555551111111111112221110126A
.....................................444330022455555555555011111111111111111622112266A
...................................4430300255555551111111111111111122122211111112221126A
.................................44030025555551111111111111111111111112222222111111222226A
...............................643300255555111111111111111111111111111111222222711111722226A
.............................M96010255551111111101101100111111111111111222222227777111177748IB
............................UC9A215555111111111110100111011111111111112111222222727771166468BFX
..........................MUCDE9555511111111101011011111111111111111111122222222277777746AFFGHHBB
.........................MCCCD555512111111111111101111111111111111111112112222222227777448FIBHHHHX
........................UCCCE555J01111111111111010111111111111111111111112222222227777774FIHHHKHHHX
......................UUCCC5555EE96111111111111001111111111111111111112112222222222777748FHHHHHHKKKBB
.....................UCCCC555EEEE9021111111111110101111111111111111112111222222222277774FIHHHHHHHKHHHX
....................UCCCE555DDEEEE90111111111111111111111111111111111112122222227777774FFHHHHHHHHHKHKKX
...................UCCC555DDDDDEEEE9621111111111111111111111111111112212222222222777748FFHHHHHHHHHHHKKKX
..................MCCC555DDDEDEEEEE901111111111111111111111111111122221222222227777774FFFHHHHHHHHHHHHKKKX
.................UCCC555DDDDEEEEEEEE96211111111111111111111111112112222222222222777748FFHHHHHHHHHHHHHHKKKX
................UCCC555DDDDDDDEEEEEE9022111111111111111111112122222122222222277777774FFFHHHHHHHHHHHHHHHKKKX
...............UCCC555DDDDDDDDDDEEEEL90211111221112111211112212222222222222277777774FFFHHHHHFHHHHHHHHHHHKKKX
..............UCCC555DDDDDDDDDDEEEEEEJ0222122212111222111222222222222222222777777774FIHHHHHHHHHHFHHHHHHHHKKKX
.............UCCC555DDDDDDDDDDDEEEEEEEM02222222122221222222222222222222227777777774FFFHHHHHHFFHHHFHHHHHHHHKKNX
.............MCC555DDDDDDDDDDDDDEEEEELL96222222222222222222222222222772777777747448FFHHHHHHHHHFHHHHHHHHHHHHNNZ
............UCCE55DDDDDDDDDDDDEDEEEEEELJ022222222222222222222222727777777777774446FFFHHHHHHFFFFHFHHHHHHHHHHKNKX
...........UCCD55DCDDDDDDDDDDDDDEEEEEELL967722222222244444444444444444777774744468FHHHHHHFHFFHHFHHHHHHHHHHHHKKKX
..........MCCC55DCDCDDDDDDDDDDDDEEEEEELLJ0777777724444444448888844444444447444446FIFHHHHHFFHHHHHHHHHHHHHHHHHHKKNX
..........MCD555DDDCDDDDDDDDDEEEDEEEEELLL907777444444777777777777777774444444666FFHHHHHHHHHHHHHFHHHHHHHHHHKHHHNNZ
.........UCCE55DDDDDDDDDDDDDDDDDEEEEELLLLJ044444447766OOOOOOPOOOOPOOP4444444446AFIHHHHHHHHHHFHHFHHHHHHHHHKHKHHNNNX
........UCCC55DDDDDDDDDDDDDDDDDDDEEEEELLLL90444766OOOOQQQQRRRRRRRQSTRPOOP4444448FHHHHHHHFHHHHHHHHHHHHHHHHHHHKHHNNNX
........UCC555DDDDDDDDDDDDDDDDEDEEEEEELLLUUJ4746OOQQQTRVVVOWWWWWRVVOVVTRVOP66A4IIIHHHHHHHHHHHHHHHHHHHHHHHHKKKHHHNNZ
.......UCCE55DDDDDDDDDDDDDDDDDDDEEEELEELUUUJA7OOQQTRVVWWWWW.....YWWWWOOOOOVPP68IIIIHHHHHHHHHHHHHHHHHHHHHHHHKKKHHNNNZ
.......MCC55DDDDDDDDDDDDDDDDDDDEEEEEELLUUUUUOOQSRVWWWW...............YWWOOOVVPPHHIIIHHHHHHHHHHHHHHHHHHHHHHKKKKKHHNNZ
......UCCE55DDDDDDDDDDDDDDDDDDEEEEEELUUUJUOOQSRVWW......................YWWVVRTPPKXIIIHHHHHHHHHHHHHHHHHHHKKKKKKHHNNNZ
......MCD55DDDDDDDDDDDDDDDDDDDEEEEEEUUULMOSQVOWW...........................YWRTTTYNKIIIHHHHHHHHHHHHHHHHHHHKKKKKKHHNNZ
.....MCDE55DDDDDDDDDDDDDDDDDEEDEEEEUUUMMOSROOW...............................YRRRTPNKIIIHHHHHHHHHHHHHHHHHKKKKKKKHHNINX
.....MCDDDDDDDDDDDDDDDDDDDDDDEEEEEUUUMMOSVPWW.................................YWTTTPKKIIIHHHHHHHHHHHHHHKKHKKKKKKNHHNNZ
....MCDEDDDDDDDDDDDDDDDDDDEEEEEEEUUUMMOSVPW.....................................YRRRYNNIIIHHHHHHHHHHHHKKHKKKKKKNKHHNINZ
....MCDDDDDDDDDDDDDDDDDDDEDEEEEEEUUMMOSVPW.......................................YRRRYNNIIHHHHHHHHHHHHKKKKKKKKKKNNHHIIZ
....MDEDDDDDDDDDDDDDDDDDDEDEEEEEUULMOSVPW.........................................YVVVYKKIIHHHHHHHHHKHKKKKKKKKNKNNHHNBZ
...MCDDDEDDDDDDDDDDDDDEEEEEEEEEUUJMOSVPW...........................................YVVVYKBIIHHHHHHKKHKKKKKKKKKKNNNNHHIIX
...MCDDDEDEEEDDDDDDDEDEEEEEEEEUUUMOSVYW.............................................YVVVYNIIIKHHHHHKKKKKKKKKNNNNNNNHHIIZ
..UCDLDDEEEDDEDDDDDEDDDEEEEEEEUUMOTVYW...............................................YVVVYNIIHHHKHKKHKKKKKKKKKNNNNNHHNIIX
..MDDDDEEEDDDEEEDDDDEDEEEEEEEUULMOSPY.................................................PVVWKNIIKKHHKKKKKKKKKNKKNNNNINHHIBZ
..MDEDDEEEEEEEEEDEEEDDEEEEEEEUUMOTOPW.................................................YVOVYKIIKKKKKKKKKKKKKKKNNNNIIIHHNBZ
..MDEDDEEEEEEEEEEEDEEEEEEEEEUULMOTPW...................................................YOVWKNIIKKKKKKKKKKNKNNNNNNNIIHHIBZ
.MCDMDEEEEEEEEEEEEEEEEEEEEEEUUMOTOW.....................................................PVVYKIIKKKKKKKKKKNNNNNNNNIIIIHXIIX
.MDDDDLLEEEEEEEEEEEEEEEEEEEUULMOTPW.....................................................YVVWKNIIKKKKKKKKNNNNNNNIIIIIIHHIBZ
.MDLDDLELEEEEEEEEEEEEEEEEEEUUMOTOW.......................................................PVVYNIIKKKKKKKNNNNNNNNINIIBBHHIBZ
.MDLDDLLEEEEEEEEEEEEEEEELLEUUMOSPW.......................................................PVOWKIIKKKKKNNKNNNNNNNIIIBIBHHIBZ
MDDLDLULLLELEEEEEEEEEEELEEUULOTVPW.......................................................YVOOYNIIKKNKNNNNNNNNNIIIIIBXZHIIIX
MDDDDUULLLLELLEEEEELLELELLUULOSOW.........................................................POOWNIIKKNKNNNNNNIIIIIIIBBXXHHIBZ
MDLDDUUULLLLLLLLLLLLLELLLLUUMPRPY.........................................................POPWKIINNNNNNNNNNINIIIIBBXXXHHIXZ
MDLDDUUUULLLLLLLLLLLLLLLLUUUMOVPW.........................................................YOPWNNIINNNNNNNIIIIIIIBBXXXXHHIXZ
MDLDDUUUUUULLLLLLLLLLLLLLUUUOTVW...........................................................POOYNIINNNNNNIIIIIIBIBBXXXXHHIXZ
MDLDDUUUUUUULLLLLLLLLLLLLUUUOSOW...........................................................PROWNIINNNINIIIIIIBIBBXXXXXHHIXZ
MDLDDUUUUUUUUULULLLLLLLLUUULPTOW...........................................................PVPWNIINIIIIIIIIIIBBBXXXXXXHHIXZ
MDLDDUUUUUMMUUUUULLUUUUUUUUUPTOY...........................................................POOWNIINIIIIIIIIIBBBXXXXXXXZZIXZ
MDLDLUUUMMMUMMUUUUUUUUUUUUUUPVOW...........................................................YOOWNIIIIIIIIIIIBBXXXXXXXXXZZIXZ
MLMDUMMMMMMMMMMMMMMMMMMMMUJ9PVW.............................................................YOWBBIIBBBBBBXXXXZXZXZZZZZZZXXZ
9JJ9JJJJJJJJJJJJJJJJJJJJJUJJPVY.............................................................PVWZXIZZZZZZZZZZZZZZZZZZZZZZZZZ
PRCCCCCCCCCCCCCCCCCCCCCCCUaTORY.............................................................PVWbcbdddddddddddddddddddddddcep
ffffffffffffffffffffffffffgaPRY.............................................................PVWdcbhhhiiiiijjjjjjjjjjjjbedip
fkkflllllllllmmllllllllllfgnPRW.............................................................PVWibbiiiiiiiiijjjjbjbbbbbbhibp
fnlflmmmmmmmmmmmmmmmmllmmffmPTTY...........................................................PSVWibbhhihiiiiiijjjjbjjbbbbhibp
fklflmmmmmmmmmlllllllllllffmOSRW...........................................................PSVWibbhhhhhiiiiiiijbjbbbbbhhjbp
anlllmmmmmmmmllllllllllllffmPSRW...........................................................PTVWibbhhhhhhiiiiiijjjbbbbbhhibp
anlllmmmmmmmlllllllllllllffmOTRW...........................................................PTVWibbhhhhhhhiiiiijjjbbbbbhhibp
fnlllmmmmmlllllllllllllllffmPRRY...........................................................PROWibbhhhhhhhhiiiiiijjbbbbhhjbp
fnlllmmmmmlllllllllllllllffmoPTTY.........................................................PSVWdibbhhhhhhhhhiiiiijjbbbbhhjbp
anlllmmmmlllllllllllllllllffoPSRW.........................................................PQVWdbbhhhhhhhhhhiiiijjjjbbbhhjbp
allllmmmllllllllllllllllllffmPTRW.........................................................PQVWibbhhhhhhhhhhiiiiiijjjbbhhbcp
gllllmmmllllllllllllllllllffmYTRRY.......................................................PSROWibbhhhhhhhhhhiiiiiijjjbchjbcp
.anllllllllllnlllllllllllllffoPRRY.......................................................PQOWdbbhhhhhhhhhhiiiiiiijjjbhhjcp
.anmllmlllllnnlnlllllllllllffoYRRY.......................................................PROWdbbhhhhhhhhhhhhhiiiijjjbhhjbp
.allllmlllllnnlnnnnllllllllffmoPRRY.....................................................PSVWdibbhhhhhhhhhhhhiiiiijjjjhhbcp
.amlalllllllllnlnllnllllllllffoYVRW.....................................................PQOWdbbhdhhhhhhhhhhihiiiiiijjhpbcp
..anmlllllllllllllllllllllllffooPVRY...................................................PQVWdibbhhhhhhhhhhhhhhiiiijjjhhjcp
..anmllllllllnlnlnnllllllllllffoYRRVY.................................................PQROWdbbdhhhhhhhhhhhhihiiiiiijhhjbp
..allllllllnlllllllnnllllllllffooPVRY.................................................PQOWhibbdhhhhhhhhhhhhiiiiiijjjhhbcp
..gmlmlllllllnlnllllllllllllllffmYRVRY...............................................PQROWdbbhhhhhhhhhhhhhhhiiiiijjhhjccp
...ammllllllllllnlllllllllllllfffmYVVRY.............................................PQROWdbbbhhhhhhhhhhhhihiiiiiiijhhccp
...gmmllllllllllnllllllllllllmmffgoYVVVP...........................................PQROWdbbbhhhhhhhhhhhhhihiiiiiiijhhbcp
....almllllllllllllllllllllllmlmffooYVVVY.........................................PQROWhibbhhhhhhhhhhhhhhihhiiiijihhjcp
....amlllllllllllllllllllllllllmmffooYVVVY.......................................PSVPWdhbbhhhhhhhhhhhhhhhhhiiiiiijhhbcp
....gmlmlllllllllllllllllllmmlmmmfffooYOOOY.....................................PSVPWddbbbhhhhhhhhhhhhhihhiiiiiiihhjccp
.....ammlllllllllllllllllllllllmmmfffooYOOOPP.................................PPSVPWddbbbhhhhhhhhhhhhhhhhiiiiiiijhhccp
.....gmmmllllllllllllllllllmmllmmmmfffomYOOOVY...............................PTSVPWdhbbbhhhhhhhhhhhhhhhhhiiiiiiihhjccp
......ammllllllllllllllllllllmmmmmmmfffooYPOOOPY...........................PPTVPPWdibbbhhhhhhhhhhhhhhhiiihiiiiiihhccp
......gmmmlllllllllllllllllllmmmmmmmofffgoYWOVVRPY......................PPPRROPWWhbbbbhhhhhhhhhhhhhhhihhiiiiiiihhjccp
.......ammlllllllllllllllllmlmmmmmmoooofffaaYWVRRRPPPY...............PPPRTOPPWWihbbbhhhhhhhhhhhhhhhihhiiiiiiiiihhccp
.......gmmollllllllllllmmmmmmmmmmmmooooofffqrsYWRRTQSRPPPPY.....PPPPPRTTOYYWWtucbbbhhihhhhhhhhhhhhhhhihiiiiiiihhjccp
........ammlllllllllmllllllmmmmmmmooooooffffrvswYWRRVVRSSRVPPPPPTSTTOOPYYWWwwtrrbbiihihhhhhhhhhhhhhhiiiiiiiiihhhccp
........gmoollllllllllmlmlmmmmmmmmoooooofannrrrtwwYWWWVVOOOOVVVVOPPPYWWWWswtrrrrsiiihhhhhhhhhihhihhiiiiiiiiiihhcccp
.........gomolllllllmmllmmmmmmmmmmoooooffqnwtrrrrrttwwYWWWWWWWWWWWWWWswttrrrrrxxsciihhihhihiihhhhhiiiiiiiiiihhjcep
..........ammllllllmmlllmmmmmmmmoooooooffnnwwwwrrrrrrtttttttttttttttttrrrrrrtxtxssiiiiiiihihiiihiihhiiiiiiihhhccp
..........gooolllmlmmmmmmmmmmmmmoooooofaqnswwwwwwwrrrrrrrrrrrrrrrrrrrrrrrttttttxxsciiiiiihiihihiiiiiiiiiiiihhcccp
...........gooollmmmmmmmmmmmmomooooooffanrswwwwwwswwwrrrrrrrrrrrrrrrrrwtttttttttxysiiiiiiiiiiiiiiiiiiiiiijhhcccp
............gomollmmmmmmmmmmmmoooooooffnnwwwwwwswswwwwwwswwwwwwwwwwwwwttttttttttxtssiiiiiiiiiiiiiiiiiiiiihhjccp
.............aoolllmmmmmmmmmoomooooofffnrswwwwwwwwswwwwwwwwwwwwwwwwwwwwwtwttttttttusiiiiiiiiiiiiiiiiiiiihhhcep
.............gooolllmmmmmmooooooooofofnnswwwwwswwwwswwsswwwwwwwwwwwwwwttttttttttttxssjiiiiiiiiiiiiiiiiihhhcccp
..............gooolllmmmmmmmooooofofaqnwwwwwwwsssswwswwwwwswwwwwwwwwwwwtttttttttttxxscijiiiiiiiiiiiijjhhhcccp
...............qooolllmommoooooooofffnnswwwwwwwwwwswwswwwwwwwwwwwwwwwwwwttttttttttxxssjjjiiiiiiiiijijhhhcccp
................gooollloooooooooofffnnwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwttttttttttxxxssijjjiiiiiiijjhhhcccp
.................gooollloooooooffffanrwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwtwtttttttttxxxxysjjjjjjijjijjhhhccep
..................gooollloooooffffannwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwttttttttxtxxxxssjjjjjjjjjjhhhcccp
...................gooflllooofffffanrwwwwwwwwwwwwwwwwwwwwwwwwwwwwttwwtttttttttttxxxxxxysjjjjjjjjjhhhccep
....................goffolllfffffannwtwwwwwwwwwwwwwwwwwwwwwwwwwwwwwttttttttttxtxxxxxxxrssjjjjjjhhhjcccp
.....................qfafflllfffaqntttwwwtwwwwwwwwwwwwwwwwtwtwwwwttttttttttttxxxxxxxxxrrscbjjbhhhccecp
......................qqfffllllaanrwtttwttwttwwwtwwwwwwwwwwwwtttwtttttttttttxtxxxxxxxrrrysbbbbhhcccpp
........................gffffllaqnttttttttttwtttwwwttwwttwttttttttttttttxtxtxxxxxxxrrrrrzscbcpjccep
.........................gfafaqqnrtxttttttttttwwtttwtttttttttttttttttxttxxxxxxxxrxrrrrrzzysppbcecp
..........................qqfagqnuxrxxxttttttttttttttttttttttttttttttttxxxxxxxxrrrrrrzrwwyssjbepp
............................qaqzwwuuwwxxtttttttttttttttttttttttttxxtxxxxxxxxrxrrrrrrrwwwwrryecp
.............................qqztxxxwwwwxxxxtxtxtttttttxttxtxtxxxxxxxxxxxxxrrrrrrrzwwwwrzzzypp
...............................uyxrxxxwwwwwxxxtxxxxtttxxxxxxxxxxxxxxxxxxxrrrrrrzwwwwwrzuuuyy
.................................uyxrrrxwwwwwwxxxxxxxxxxxxxxxxxxxxxxxrrxrrrrrwwwwwwrzzuuyy
...................................uyxrrrxxwwwwwwwrxxxxxxxxxrrxxrrrrrrrrzwwwwwwwrzzuuuyy
.....................................yyyxrrrxxuwwwwwwwwwwwwrrrrzrwwwwwwwwwwwyrrzuuuyyy
........................................uyxrzzrrxxxwwwwwwwwwwwwwwwwwwwwwrrrzzuuuuyy
..........................................yyyyrzzzrrxxxxxxxrxxrxrrrxrrxzzuuuuyyyy
..............................................yyyyrzzzzzzzzzzzzzzzzuzzuuuyyyy
..................................................yyyyyyyyyyyyyyyyyyyyyyy
`);

  const sample0 = layer(54, 54, 53, `
..........................6
...................444664426466646
................444121111121122227646
..............4421122112222222222722766
.............41121111222111222222227777A
...........441122121111111122222222277776A
..........41111111111111121112222222227777A
.........4122111111111111112222222222227777A
........412111111011111111112122222222722777A
.......41211111111000111111111122222222727777A
......41211110000005555111111212222222272777746
.....412211111055555555551111111222222222777744A
.....4111111105555555555511112112122222227777748
....41121110555555555555511111211222222222777777A
...4112111155555555555550111111122122222277777744A
...41211115555555555555011111111122222222227777448
..412211155555555555550011111121222222222277777744A
..6122115555555555555000111111211222222222777774468
..4121215555555555530000111111221222222222777777448
.42221115555555550000001111111112222222222777777746A
.622221115555500000000111111112212222222227777744468
.422122111111111111111111111221122222222272777744468
.612221111111111111111111111111222222227727777774468
.622211111111111111111111111121222222222272777444468
.612222121111111111111111111212222222222227777744468
.412211111111111111111111111122222222222727777774468
62222211111211111111111111122222222222777777777444468
.622222122112111111111112222222222222727777777444468
.622222122111121112111112122222222222222777774444468
.622222222112211121212112222222222222777777777444468
.622222221222122222222112222222222222222777777444468
.622222222221222222222222222222222272277777774444448
.472222222222222221112222222222222272777777744444648
.A77222222222222222222222222222222722777777744414748
..6272222222222222222222222222222272777777444411648
..6727222222222222222222222222727277777777744416768
..6777227222222222222222222227727277777777444114448
...67722772222222222222222227777777777777444414748
...67772777222222222222722727727777777747444117468
....A77777272722222227722777777777777474444416748
.....6777727772722222727277777777777774444414748
.....A777777777272277772777777777744744444117448
......A7477777777777777777777777777444444147448
.......A77777777777777777777777774744444117468
........A477477777777777777774774444441177468
.........A4444477777777477777774444411174468
..........A44477777474477474444444111674468
...........A844444447444444444411116474488
.............A46444444444411111446444648
..............8846644444444446464446688
................888466666666444446888
...................A88888848888888
..........................8
`);

  const sample1 = layer(54, 54, 53, `
..........................B
...................IIIBBIIKBIBBBIB
................IIIHKHHHHHKHHKKKKNBIB
..............IIKHHKKHHKKKKKKKKKKNKKNBB
.............IHHKHHHHKKKHHHKKKKKKKKNNNNX
...........IIHHKKHKHHHHHHHHKKKKKKKKKNNNNBX
..........IHHHHHHHHHHHHHHKHHHKKKKKKKKKNNNNX
.........IHKKHHHHHHHHHHHHHHKKKKKKKKKKKKNNNNX
........IHKHHHHHHFHHHHHHHHHHKHKKKKKKKKNKKNNNX
.......IHKHHHHHHHHFFFHHHHHHHHHHKKKKKKKKNKNNNNX
......IHKHHHHFFFFFF5555HHHHHHKHKKKKKKKKNKNNNNIB
.....IHKKHHHHHF5555555555HHHHHHHKKKKKKKKKNNNNIIX
.....IHHHHHHHF55555555555HHHHKHHKHKKKKKKKNNNNNIZ
....IHHKHHHF5555555555555HHHHHKHHKKKKKKKKKNNNNNNX
...IHHKHHHH5555555555555FHHHHHHHKKHKKKKKKNNNNNNIIX
...IHKHHHH5555555555555FHHHHHHHHHKKKKKKKKKKNNNNIIZ
..IHKKHHH5555555555555FFHHHHHHKHKKKKKKKKKKNNNNNNIIX
..BHKKHH5555555555555FFFHHHHHHKHHKKKKKKKKKNNNNNIIBZ
..IHKHKH55555555555GFFFFHHHHHHKKHKKKKKKKKKNNNNNNIIZ
.IKKKHHH555555555FFFFFFHHHHHHHHHKKKKKKKKKKNNNNNNNIBX
.BKKKKHHH55555FFFFFFFFHHHHHHHHKKHKKKKKKKKKNNNNNIIIBZ
.IKKHKKHHHHHHHHHHHHHHHHHHHHHKKHHKKKKKKKKKNKNNNNIIIBZ
.BHKKKHHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKNNKNNNNNNIIBZ
.BKKKHHHHHHHHHHHHHHHHHHHHHHHHKHKKKKKKKKKKNKNNNIIIIBZ
.BHKKKKHKHHHHHHHHHHHHHHHHHHHKHKKKKKKKKKKKKNNNNNIIIBZ
.IHKKHHHHHHHHHHHHHHHHHHHHHHHHKKKKKKKKKKKNKNNNNNNIIBZ
BKKKKKHHHHHKHHHHHHHHHHHHHHHKKKKKKKKKKKNNNNNNNNNIIIIBZ
.BKKKKKHKKHHKHHHHHHHHHHHKKKKKKKKKKKKKNKNNNNNNNIIIIBZ
.BKKKKKHKKHHHHKHHHKHHHHHKHKKKKKKKKKKKKKKNNNNNIIIIIBZ
.BKKKKKKKKHHKKHHHKHKHKHHKKKKKKKKKKKKKNNNNNNNNNIIIIBZ
.BKKKKKKKHKKKHKKKKKKKKHHKKKKKKKKKKKKKKKKNNNNNNIIIIBZ
.BKKKKKKKKKKHKKKKKKKKKKKKKKKKKKKKKKNKKNNNNNNNIIIIIIZ
.INKKKKKKKKKKKKKKKHHHKKKKKKKKKKKKKKNKNNNNNNNIIIIIBIZ
.XNNKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKNKKNNNNNNNIIIHINIZ
..BKNKKKKKKKKKKKKKKKKKKKKKKKKKKKKKNKNNNNNNIIIIHHBIZ
..BNKNKKKKKKKKKKKKKKKKKKKKKKKKNKNKNNNNNNNNNIIIHBNBZ
..BNNNKKNKKKKKKKKKKKKKKKKKKKKNNKNKNNNNNNNNIIIHHIIIZ
...BNNKKNNKKKKKKKKKKKKKKKKKKNNNNNNNNNNNNNIIIIHINIZ
...BNNNKNNNKKKKKKKKKKKKNKKNKNNKNNNNNNNNINIIIHHNIBZ
....XNNNNNKNKNKKKKKKKNNKKNNNNNNNNNNNNINIIIIIHBNIZ
.....BNNNNKNNNKNKKKKKNKNKNNNNNNNNNNNNNIIIIIHINIZ
.....XNNNNNNNNNKNKKNNNNKNNNNNNNNNNIINIIIIIHHNIIZ
......XNINNNNNNNNNNNNNNNNNNNNNNNNNNIIIIIIHINIIZ
.......XNNNNNNNNNNNNNNNNNNNNNNNNNINIIIIIHHNIBZ
........XINNINNNNNNNNNNNNNNNNINNIIIIIIHHNNIBZ
.........XIIIIINNNNNNNNINNNNNNNIIIIIHHHNIIBZ
..........XIIINNNNNINIINNINIIIIIIIHHHBNIIBZ
...........XZIIIIIIINIIIIIIIIIIHHHHBINIIZZ
.............XIBIIIIIIIIIIHHHHHIIBIIIBIZ
..............ZZIBBIIIIIIIIIIBIBIIIBBZZ
................ZZZIBBBBBBBBIIIIIBZZZ
...................XZZZZZZIZZZZZZZ
..........................Z
`);

  const sample2 = layer(54, 54, 53, `
..........................c
...................bbbccbbicbcccbc
................bbbhihhhhhihhiiiijcbc
..............bbihhiihhiiiiiiiiiijiijcc
.............bhhihhhhiiihhhiiiiiiiijjjje
...........bbhhiihihhhhhhhhiiiiiiiiijjjjce
..........bhhhhhhhhhhhhhhihhhiiiiiiiiijjjje
.........bhiihhhhhhhhhhhhhhiiiiiiiiiiiijjjje
........bhihhhhhhdhhhhhhhhhhihiiiiiiiijiijjje
.......bhihhhhhhhhdddhhhhhhhhhhiiiiiiiijijjjje
......bhihhhhdddddd5555hhhhhhihiiiiiiiijijjjjbc
.....bhiihhhhhd5555555555hhhhhhhiiiiiiiiijjjjbbe
.....bhhhhhhhd55555555555hhhhihhihiiiiiiijjjjjbp
....bhhihhhd5555555555555hhhhhihhiiiiiiiiijjjjjje
...bhhihhhh5555555555555dhhhhhhhiihiiiiiijjjjjjbbe
...bhihhhh5555555555555dhhhhhhhhhiiiiiiiiiijjjjbbp
..bhiihhh5555555555555ddhhhhhhihiiiiiiiiiijjjjjjbbe
..chiihh5555555555555dddhhhhhhihhiiiiiiiiijjjjjbbcp
..bhihih55555555555+ddddhhhhhhiihiiiiiiiiijjjjjjbbp
.biiihhh555555555ddddddhhhhhhhhhiiiiiiiiiijjjjjjjbce
.ciiiihhh55555ddddddddhhhhhhhhiihiiiiiiiiijjjjjbbbcp
.biihiihhhhhhhhhhhhhhhhhhhhhiihhiiiiiiiiijijjjjbbbcp
.chiiihhhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiijjijjjjjjbbcp
.ciiihhhhhhhhhhhhhhhhhhhhhhhhihiiiiiiiiiijijjjbbbbcp
.chiiiihihhhhhhhhhhhhhhhhhhhihiiiiiiiiiiiijjjjjbbbcp
.bhiihhhhhhhhhhhhhhhhhhhhhhhhiiiiiiiiiiijijjjjjjbbcp
ciiiiihhhhhihhhhhhhhhhhhhhhiiiiiiiiiiijjjjjjjjjbbbbcp
.ciiiiihiihhihhhhhhhhhhhiiiiiiiiiiiiijijjjjjjjbbbbcp
.ciiiiihiihhhhihhhihhhhhihiiiiiiiiiiiiiijjjjjbbbbbcp
.ciiiiiiiihhiihhhihihihhiiiiiiiiiiiiijjjjjjjjjbbbbcp
.ciiiiiiihiiihiiiiiiiihhiiiiiiiiiiiiiiiijjjjjjbbbbcp
.ciiiiiiiiiihiiiiiiiiiiiiiiiiiiiiiijiijjjjjjjbbbbbbp
.bjiiiiiiiiiiiiiiihhhiiiiiiiiiiiiiijijjjjjjjbbbbbcbp
.ejjiiiiiiiiiiiiiiiiiiiiiiiiiiiiiijiijjjjjjjbbbhbjbp
..cijiiiiiiiiiiiiiiiiiiiiiiiiiiiiijijjjjjjbbbbhhcbp
..cjijiiiiiiiiiiiiiiiiiiiiiiiijijijjjjjjjjjbbbhcjcp
..cjjjiijiiiiiiiiiiiiiiiiiiiijjijijjjjjjjjbbbhhbbbp
...cjjiijjiiiiiiiiiiiiiiiiiijjjjjjjjjjjjjbbbbhbjbp
...cjjjijjjiiiiiiiiiiiijiijijjijjjjjjjjbjbbbhhjbcp
....ejjjjjijijiiiiiiijjiijjjjjjjjjjjjbjbbbbbhcjbp
.....cjjjjijjjijiiiiijijijjjjjjjjjjjjjbbbbbhbjbp
.....ejjjjjjjjjijiijjjjijjjjjjjjjjbbjbbbbbhhjbbp
......ejbjjjjjjjjjjjjjjjjjjjjjjjjjjbbbbbbhbjbbp
.......ejjjjjjjjjjjjjjjjjjjjjjjjjbjbbbbbhhjbcp
........ebjjbjjjjjjjjjjjjjjjjbjjbbbbbbhhjjbcp
.........ebbbbbjjjjjjjjbjjjjjjjbbbbbhhhjbbcp
..........ebbbjjjjjbjbbjjbjbbbbbbbhhhcjbbcp
...........epbbbbbbbjbbbbbbbbbbhhhhcbjbbpp
.............ebcbbbbbbbbbbhhhhhbbcbbbcbp
..............ppbccbbbbbbbbbbcbcbbbccpp
................pppbccccccccbbbbbcppp
...................eppppppbppppppp
..........................p
`);

  const sample3 = layer(54, 54, 53, `
..........................z
...................rrrzzrrtzrzzzrz
................rrrwtwwwwwtwwttttxzrz
..............rrtwwttwwttttttttttxttxzz
.............rwwtwwwwtttwwwttttttttxxxxu
...........rrwwttwtwwwwwwwwtttttttttxxxxzu
..........rwwwwwwwwwwwwwwtwwwtttttttttxxxxu
.........rwttwwwwwwwwwwwwwwttttttttttttxxxxu
........rwtwwwwwwswwwwwwwwwwtwttttttttxttxxxu
.......rwtwwwwwwwwssswwwwwwwwwwttttttttxtxxxxu
......rwtwwwwssssss5555wwwwwwtwttttttttxtxxxxrz
.....rwttwwwwws5555555555wwwwwwwtttttttttxxxxrru
.....rwwwwwwws55555555555wwwwtwwtwtttttttxxxxxry
....rwwtwwws5555555555555wwwwwtwwtttttttttxxxxxxu
...rwwtwwww5555555555555swwwwwwwttwttttttxxxxxxrru
...rwtwwww5555555555555swwwwwwwwwttttttttttxxxxrry
..rwttwww5555555555555sswwwwwwtwttttttttttxxxxxxrru
..zwttww5555555555555ssswwwwwwtwwtttttttttxxxxxrrzy
..rwtwtw55555555555vsssswwwwwwttwtttttttttxxxxxxrry
.rtttwww555555555sssssswwwwwwwwwttttttttttxxxxxxxrzu
.zttttwww55555sssssssswwwwwwwwttwtttttttttxxxxxrrrzy
.rttwttwwwwwwwwwwwwwwwwwwwwwttwwtttttttttxtxxxxrrrzy
.zwtttwwwwwwwwwwwwwwwwwwwwwwwwwttttttttxxtxxxxxxrrzy
.ztttwwwwwwwwwwwwwwwwwwwwwwwwtwttttttttttxtxxxrrrrzy
.zwttttwtwwwwwwwwwwwwwwwwwwwtwttttttttttttxxxxxrrrzy
.rwttwwwwwwwwwwwwwwwwwwwwwwwwtttttttttttxtxxxxxxrrzy
ztttttwwwwwtwwwwwwwwwwwwwwwtttttttttttxxxxxxxxxrrrrzy
.ztttttwttwwtwwwwwwwwwwwtttttttttttttxtxxxxxxxrrrrzy
.ztttttwttwwwwtwwwtwwwwwtwttttttttttttttxxxxxrrrrrzy
.zttttttttwwttwwwtwtwtwwtttttttttttttxxxxxxxxxrrrrzy
.ztttttttwtttwttttttttwwttttttttttttttttxxxxxxrrrrzy
.zttttttttttwttttttttttttttttttttttxttxxxxxxxrrrrrry
.rxtttttttttttttttwwwttttttttttttttxtxxxxxxxrrrrrzry
.uxxttttttttttttttttttttttttttttttxttxxxxxxxrrrwrxry
..ztxtttttttttttttttttttttttttttttxtxxxxxxrrrrwwzry
..zxtxttttttttttttttttttttttttxtxtxxxxxxxxxrrrwzxzy
..zxxxttxttttttttttttttttttttxxtxtxxxxxxxxrrrwwrrry
...zxxttxxttttttttttttttttttxxxxxxxxxxxxxrrrrwrxry
...zxxxtxxxttttttttttttxttxtxxtxxxxxxxxrxrrrwwxrzy
....uxxxxxtxtxtttttttxxttxxxxxxxxxxxxrxrrrrrwzxry
.....zxxxxtxxxtxtttttxtxtxxxxxxxxxxxxxrrrrrwrxry
.....uxxxxxxxxxtxttxxxxtxxxxxxxxxxrrxrrrrrwwxrry
......uxrxxxxxxxxxxxxxxxxxxxxxxxxxxrrrrrrwrxrry
.......uxxxxxxxxxxxxxxxxxxxxxxxxxrxrrrrrwwxrzy
........urxxrxxxxxxxxxxxxxxxxrxxrrrrrrwwxxrzy
.........urrrrrxxxxxxxxrxxxxxxxrrrrrwwwxrrzy
..........urrrxxxxxrxrrxxrxrrrrrrrwwwzxrrzy
...........uyrrrrrrrxrrrrrrrrrrwwwwzrxrryy
.............urzrrrrrrrrrrwwwwwrrzrrrzry
..............yyrzzrrrrrrrrrrzrzrrrzzyy
................yyyrzzzzzzzzrrrrrzyyy
...................uyyyyyyryyyyyyy
..........................y
`);

  const sample4 = layer(54, 54, 53, `
..........................a
...................fffaaffmafaaafa
................ffflmlllllmllmmmmoafa
..............ffmllmmllmmmmmmmmmmommoaa
.............fllmllllmmmlllmmmmmmmmoooog
...........ffllmmlmllllllllmmmmmmmmmooooag
..........fllllllllllllllmlllmmmmmmmmmoooog
.........flmmllllllllllllllmmmmmmmmmmmmoooog
........flmllllllnllllllllllmlmmmmmmmmommooog
.......flmllllllllnnnllllllllllmmmmmmmmomoooog
......flmllllnnnnnn5555llllllmlmmmmmmmmomoooofa
.....flmmllllln5555555555lllllllmmmmmmmmmooooffg
.....fllllllln55555555555llllmllmlmmmmmmmooooofq
....fllmllln5555555555555lllllmllmmmmmmmmmoooooog
...fllmllll5555555555555nlllllllmmlmmmmmmooooooffg
...flmllll5555555555555nlllllllllmmmmmmmmmmooooffq
..flmmlll5555555555555nnllllllmlmmmmmmmmmmooooooffg
..almmll5555555555555nnnllllllmllmmmmmmmmmoooooffaq
..flmlml55555555555knnnnllllllmmlmmmmmmmmmooooooffq
.fmmmlll555555555nnnnnnlllllllllmmmmmmmmmmooooooofag
.ammmmlll55555nnnnnnnnllllllllmmlmmmmmmmmmooooofffaq
.fmmlmmlllllllllllllllllllllmmllmmmmmmmmmomoooofffaq
.almmmlllllllllllllllllllllllllmmmmmmmmoomooooooffaq
.ammmllllllllllllllllllllllllmlmmmmmmmmmmomoooffffaq
.almmmmlmlllllllllllllllllllmlmmmmmmmmmmmmooooofffaq
.flmmllllllllllllllllllllllllmmmmmmmmmmmomooooooffaq
ammmmmlllllmlllllllllllllllmmmmmmmmmmmoooooooooffffaq
.ammmmmlmmllmlllllllllllmmmmmmmmmmmmmomoooooooffffaq
.ammmmmlmmllllmlllmlllllmlmmmmmmmmmmmmmmooooofffffaq
.ammmmmmmmllmmlllmlmlmllmmmmmmmmmmmmmoooooooooffffaq
.ammmmmmmlmmmlmmmmmmmmllmmmmmmmmmmmmmmmmooooooffffaq
.ammmmmmmmmmlmmmmmmmmmmmmmmmmmmmmmmommoooooooffffffq
.fommmmmmmmmmmmmmmlllmmmmmmmmmmmmmmomooooooofffffafq
.goommmmmmmmmmmmmmmmmmmmmmmmmmmmmmommoooooooffflfofq
..amommmmmmmmmmmmmmmmmmmmmmmmmmmmmomooooooffffllafq
..aomommmmmmmmmmmmmmmmmmmmmmmmomomoooooooooffflaoaq
..aooommommmmmmmmmmmmmmmmmmmmoomomoooooooofffllfffq
...aoommoommmmmmmmmmmmmmmmmmooooooooooooofffflfofq
...aooomooommmmmmmmmmmmommomoomoooooooofofffllofaq
....gooooomomommmmmmmoommoooooooooooofoffffflaofq
.....aoooomooomommmmmomomoooooooooooooffffflfofq
.....gooooooooomommoooomooooooooooffoffffflloffq
......gofoooooooooooooooooooooooooofffffflfoffq
.......gooooooooooooooooooooooooofofffffllofaq
........gfoofoooooooooooooooofoofffffflloofaq
.........gfffffoooooooofooooooofffffllloffaq
..........gfffooooofoffoofoffffffflllaoffaq
...........gqfffffffoffffffffffllllafoffqq
.............gfafffffffffflllllffafffafq
..............qqfaaffffffffffafafffaaqq
................qqqfaaaaaaaafffffaqqq
...................gqqqqqqfqqqqqqq
..........................q
`);

  const sample5 = layer(54, 54, 53, `
..........................M
...................UUUMMUUEMUMMMUM
................UUUDEDDDDDEDDEEEELMUM
..............UUEDDEEDDEEEEEEEEEELEELMM
.............UDDEDDDDEEEDDDEEEEEEEELLLL9
...........UUDDEEDEDDDDDDDDEEEEEEEEELLLLM9
..........UDDDDDDDDDDDDDDEDDDEEEEEEEEELLLL9
.........UDEEDDDDDDDDDDDDDDEEEEEEEEEEEELLLL9
........UDEDDDDDDCDDDDDDDDDDEDEEEEEEEELEELLL9
.......UDEDDDDDDDDCCCDDDDDDDDDDEEEEEEEELELLLL9
......UDEDDDDCCCCCC5555DDDDDDEDEEEEEEEELELLLLUM
.....UDEEDDDDDC5555555555DDDDDDDEEEEEEEEELLLLUU9
.....UDDDDDDDC55555555555DDDDEDDEDEEEEEEELLLLLUJ
....UDDEDDDC5555555555555DDDDDEDDEEEEEEEEELLLLLL9
...UDDEDDDD5555555555555CDDDDDDDEEDEEEEEELLLLLLUU9
...UDEDDDD5555555555555CDDDDDDDDDEEEEEEEEEELLLLUUJ
..UDEEDDD5555555555555CCDDDDDDEDEEEEEEEEEELLLLLLUU9
..MDEEDD5555555555555CCCDDDDDDEDDEEEEEEEEELLLLLUUMJ
..UDEDED55555555555-CCCCDDDDDDEEDEEEEEEEEELLLLLLUUJ
.UEEEDDD555555555CCCCCCDDDDDDDDDEEEEEEEEEELLLLLLLUM9
.MEEEEDDD55555CCCCCCCCDDDDDDDDEEDEEEEEEEEELLLLLUUUMJ
.UEEDEEDDDDDDDDDDDDDDDDDDDDDEEDDEEEEEEEEELELLLLUUUMJ
.MDEEEDDDDDDDDDDDDDDDDDDDDDDDDDEEEEEEEELLELLLLLLUUMJ
.MEEEDDDDDDDDDDDDDDDDDDDDDDDDEDEEEEEEEEEELELLLUUUUMJ
.MDEEEEDEDDDDDDDDDDDDDDDDDDDEDEEEEEEEEEEEELLLLLUUUMJ
.UDEEDDDDDDDDDDDDDDDDDDDDDDDDEEEEEEEEEEELELLLLLLUUMJ
MEEEEEDDDDDEDDDDDDDDDDDDDDDEEEEEEEEEEELLLLLLLLLUUUUMJ
.MEEEEEDEEDDEDDDDDDDDDDDEEEEEEEEEEEEELELLLLLLLUUUUMJ
.MEEEEEDEEDDDDEDDDEDDDDDEDEEEEEEEEEEEEEELLLLLUUUUUMJ
.MEEEEEEEEDDEEDDDEDEDEDDEEEEEEEEEEEEELLLLLLLLLUUUUMJ
.MEEEEEEEDEEEDEEEEEEEEDDEEEEEEEEEEEEEEEELLLLLLUUUUMJ
.MEEEEEEEEEEDEEEEEEEEEEEEEEEEEEEEEELEELLLLLLLUUUUUUJ
.ULEEEEEEEEEEEEEEEDDDEEEEEEEEEEEEEELELLLLLLLUUUUUMUJ
.9LLEEEEEEEEEEEEEEEEEEEEEEEEEEEEEELEELLLLLLLUUUDULUJ
..MELEEEEEEEEEEEEEEEEEEEEEEEEEEEEELELLLLLLUUUUDDMUJ
..MLELEEEEEEEEEEEEEEEEEEEEEEEELELELLLLLLLLLUUUDMLMJ
..MLLLEELEEEEEEEEEEEEEEEEEEEELLELELLLLLLLLUUUDDUUUJ
...MLLEELLEEEEEEEEEEEEEEEEEELLLLLLLLLLLLLUUUUDULUJ
...MLLLELLLEEEEEEEEEEEELEELELLELLLLLLLLULUUUDDLUMJ
....9LLLLLELELEEEEEEELLEELLLLLLLLLLLLULUUUUUDMLUJ
.....MLLLLELLLELEEEEELELELLLLLLLLLLLLLUUUUUDULUJ
.....9LLLLLLLLLELEELLLLELLLLLLLLLLUULUUUUUDDLUUJ
......9LULLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUDULUUJ
.......9LLLLLLLLLLLLLLLLLLLLLLLLLULUUUUUDDLUMJ
........9ULLULLLLLLLLLLLLLLLLULLUUUUUUDDLLUMJ
.........9UUUUULLLLLLLLULLLLLLLUUUUUDDDLUUMJ
..........9UUULLLLLULUULLULUUUUUUUDDDMLUUMJ
...........9JUUUUUUULUUUUUUUUUUDDDDMULUUJJ
.............9UMUUUUUUUUUUDDDDDUUMUUUMUJ
..............JJUMMUUUUUUUUUUMUMUUUMMJJ
................JJJUMMMMMMMMUUUUUMJJJ
...................9JJJJJJUJJJJJJJ
..........................J
`);

  const knob = layer(-16, -16, 33, `
................B
...........IIIIIFBIIIB
.........IIGGGGGFGGGHNBX
.......IIGGGGFFF*HHHNKHKBX
......IFGGG/555555555:KFGHX
.....IFGGG55555555555*;HHHKX
....IFGG/55555555((((((;)HKNX
...IHFF/555555555(5((([[;)KNNX
...IGF/55555555555((((([[;)INZ
..IHFF5555555555555(((([[[]IINX
..IGF/*5555555555555(((([[])NIZ
.IHF/!555555555555((((([[[!;)IIX
.BGH:*5555555555555(((([[[!%@IBZ
.BGF/*555555555555((((([[[!%@BXZ
.IGF/*55555555555(((((([[[!]@BXZ
.IGF;((5555555555(((((([[[!*%BXZ
BFG:_*5((55((555(((((([[[!!%)@BBZ
.BGF:*(((((((5(((((((([[!!*]@XXZ
.BGF:*(((((5((((((((([[[!!*%@BBZ
.BGF:;[((((((((((((([[[!!!*%@BBZ
.BFH:_*[[((((((((([[[[[[!*%)@BBZ
.XKH)_;[[(((((([[([[[!!!!!%:@BIZ
..BKK)_;[[[[[[[[[[[[[!!!!%:@BBZ
..XKKK:_][[[[[[[[[!!!!!!%:@XBIZ
...BKK)__]!![![[!!!!!*!%/:@BBZ
...XKNN)_&]]!!!!!!**!%%:/@XBBZ
....XNII)@__]%%]*%%%%&/@@XBBZ
.....XIIBB)__&&&%&&&//@ZZXXZ
......XBBII)@@@@&@@@@@ZZZXZ
.......XZNINNIBB@XBBXZZZZZ
.........ZZKIBBBBXXXZZZZ
...........ZZZZZBZZZZZ
................Z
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

  const {sin, cos, round, floor, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const a=t*pi/36-pi/2,n=floor((t+6)/12)%6;
    place(spectrum);
    place([sample0,sample1,sample2,sample3,sample4,sample5][n]);
    place(knob,80+round(52*cos(a)),80+round(52*sin(a)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return colorwheel_hi;
}
]);
