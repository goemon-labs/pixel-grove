window.pixelBatch("731-hi",[
function(){
const doughspinner_hi = (() => {
  // ピザ回しの職人　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "202c4b 2b3b60 171c37 9fc3dd 708daf 526b90 101124 394f75 1c1729 652d2b 863e29 451d2b f5bf71 fdbd62 e2984c c17136 271226 ffe8ad a3502a 8984a6 a4afd1 e0ecfc c2d3e9 f8fcff 635476 c52633 9c1831 6f1232 ffaa85 ff795b fc5046 e8363b 420f2b ffffff 3e3652 b3c8dd 423858 97a5c2 dbe7f2 5d597d 23203b 777d9e f4fffa fff0d5 ffd19e aa4c43 ffb27a eb9262 d76d4e 4b1d32 7d3040 393047 292136 48445a 100e1c 625e72 ffe2b6 541842 862050 b73558 f66385 dd476a ff8e9f d48e55 b56b46 ffe8b8 ffd895 efb76d 965040 fffff4 fff5d7 6c3343".split(" ").map(hex => {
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

  const cook = layer(30, 94, 66, `
........0101011000000010000000000000000000002
........033333343344444444444444444444433356
........044444444445555555555555555454444716
........045444444444455555555555555555547106
........134444444444555555555555555555571106
.......0444444444544545555555577755555711106
.......0444554454555555555555777775771111106
.......0555555555555455555555577777710000006
.......0555555555555555555575557577100001106
.......1455555555555557577277557771000000006
......05511111100011000002777777710000002026
......04503333333334445706111111110000022226
......0570333333444455716111111710100022226
......0570343433444557716111117771100000026
......0550444343445577161111177777100000026
.....14550444444445777160111757771110000026
.....05554334444445571600117577771111000026
.....05514333334555571620175775777111000026
.....05544333435555771626777778877111100026
.....0454343344555577626.277777888811110026
....04440333344555571626.217777777888000006
....04550333444555776226..07777777718888026
....0555134344455577666...67777777771118826
....0451333444455576226....2777777471111106
...04440344444555576266....21777114471111116
...04440344445555776266.....0771177471111116
...0555134444555576226......61117774471117116
...0555034444455576026.......6111177411711116
...0555144444555576226........2111114471111176
...0551444444555576226........6111111471111116
...057144444455557626..........2111114411111176
...257144444455557626..........2100111418888116
...050444444455557626...........6011188881111116
...05044444455555766.............211111411111116
...07044488885557626.............6111104411111116
...01888885588857626..............211091411111116
..988844555555588626..............61009AAAAAAAA9AAAB
..9AAAAAAAA9AAAB766................601ACCDDDDDEEEEFG
..ACCDDDDDEEEEFG766.................219CEEEEEEDDDDDEB
..9CEEEEEEDDDDDEB66.................60ACEECEEEEEEEFFB
..ACEECEEEEEEEFFB66..................2ACCCEECEEEEEEEEB
..ACCCEECEEEEEEEEB...................ACCCCCCCECEEEEEEEB
.ACCCCCCCECEEEEEEEB..................9HCCCCCCCDDDDDDDEE99
.9HCCCCCCCDDDDDDDEE99................9CCCCCCCCEEEEEEDDDDF99B
.9CCCCCCCCEEEEEEDDDDF99B.............ACCECEEEEEFEEEEEEEDDDEE99B
.ACCECEEEEEFEEEEEEEDDDEE99B..........9CEEEEEEFFFEEEEEEEFEFDDEFG
.9CEEEEEEFFFEEEEEEEFEFDDEFG..........ACEEEEEFFFFFFFFFFFFFFFFFIG
.ACEEEEEFFFFFFFFFFFFFFFFFIG.........AEEEEEFFFFFFFIFFFIFFFFFFFIIB
AEEEEEFFFFFFFIFFFIFFFFFFFIIB........9EFEFFIIIIIIIIIIIIIIIIIIIIIG
9EFEFFIIIIIIIIIIIIIIIIIIIIIG........9EFFIIIIIIIIIIIIIIIIAAAAAAAIB
9EFFIIIIIIIIIIIIIIIIAAAAAAAIB.......9FIIIAAIAAAAAAAAAAAAAAAAA999G
9FIIIAAIAAAAAAAAAAAAAAAAA999G.......9IAA9999999999999999999BBGGGGG
9IAA9999999999999999999BBGGGGG......88888888888888888888888888888
88888888888888888888888888888
`);

  const apron = layer(15, 65, 74, `
................................J
..............................KKLKJJ
...........................KKKLLMLLLKKKJ
........................KKKLLLLMLLLLNNNLJKJ.......JKJJJJJJJO
......................KKLLLMLLLLLLNLLNLLNNLKKKKJJKLLLLLLLMMKJJO
...................KKKLLLLMLLLLLLNNLNLNNLNNNNNNNNNLLLMLMMMMKMMKJO
................KKKLLLLLLLMLLLLLNLNLNLNNNLNNLLLLLLLLLLLLMMMMKKKKKJ
................KLLLLLLLLLLLLNNLNLLNNLNNNLNNNLLLLLLLLLLLLMMMMKKKKKJJ
................JNLLMLLMLLLLNLNLNNNNNNNNNNNNNNNLNLLLLLLLLLLMMMKKKKKKO
..........PQQPPQPPQPPRMLLLNRNNNNNNJNNNNNNNNNLNLNLLLLLLLLLLLMMMMMKKKKKO
.......PPPSSSTTTSSSSSTQPPQPRNNNKJKONNNNNNNNNNLNLLLLLLLLLLLJMMMMMKKKJJKO
.....PPhSSSTTTUUUUTUQPPTUUVWKKMXNNNJNNNNNNNNNNNNNLLNLLLLLLOLMMMMMKKKKKY
....PSSSSSSSTTUUUVPPTTUTUUVWJNXXNXLONNNNNNNNNNNNLLLNLLLLLLOLLMMMMMKKJKJO
..PPTTUTTTTTTTUVPPTTUUUUUVPWJLNNXXNLONNNNNNNNNNLLLNLNLLLLLJJLMMMMMKKKJKJO
.PUVVVVUUUTUUVVQTUTTUTTTPVQWNKNNNLLLONNNNNNNNNNNNNNLLLLLLLJOLMMMMMKKKJJJJY
QRWWWPUVVVVPPPPTTTTTTUVVVQWRNJLLNNNNLONNNNNNNNNNNNLNLLLLLLJNJMMMMMMKKJKJY
.....QUVVVQPPPTSTUUUUVVVVWZaNNKNNNNNLONNNNNNNNNNNNLLLLLLLKNLJLLMMMMKKKJY
.....QTUVPQQVSTTTUUUVUUPWZbZaNKXNNLLLLONNNNNNNNNLNNLLLLLLJNMLOLMMMMKKJY
....PSTVPQQQPTTUUVVUVVQWZZcZZaKNLNLLLNJNNNNNNNNNNNNLLNLLLKLLLOLMMMMKKJY
...PSTVPQQQQPTUUTUUVVQWZZZcZZaNJNNNNNLLONNNNNNNLNNNLLLLLLJNLLLJMMMMMKY
..PVVQQQQWWPTTTTUUPPPWcZZZZZbZaJNLNLLNLJNNNNNNNNNNLNLLLLLJNMLMYMMMMKY
.RWWWWWWW..PSUTVVPVQWZZZZZZZZZaNKLLLNNLLKKKKKKKKKKKKKJKKJXNNLLKYMMMKY
...........PTUUUPVPWZZZZZbZZZZZdJLLXNLMLNNNXNNNNNNNXXNNNNNLMMKYMMMKY
...........QUVUVUPWZZZZZZbbZbZZZaKXNLNNNNXNNNNNNNNNNLLLLLXNMKKYMMKY
...........QUUVPQWdbZZbZbZZbZZZZeKNLNNNNXLLNLNNXNNLLNNXNNNMMJYMMMKY
...........QVPPWWLLdcZZZZZbZZZZbZJNNLNNNLNNNXNNLNLLNXNNLLKMMMOMMKY
...........QPPWKLLLdcZZZZbZZZZbZZZKNMLLLXNNNLNNLLXNNNNMLMMLMKYMMY
...........PPW.JLLLdcZZZZfZbZbZZbbJLLNNNNLNLLNXNNLLLNLNLMLKKOLMY
...........RW..KNLLfcZZZZffbbZZZZbZKXXNLNLNNNXLLLNLNLLMMKMKJYMMY
...............JNLLfccZZZZffZZbbbZbKXNLNLNXNNNLNNNLNMLKMMMMOMMY
...............JLLLdgcZZZZbffbbbZZbKLLNNXNNLLLLNNNLMMKLMLLJYMY
...............JLLLdccZZZZZZffbZZbZJNNNNNNNLNXNLMMLMLMMMKKJYMY
...............JLLLfcccZZZbbbffbbZKXLNLLLNNNNLLLLMLMMMMMKKYMY
...............KLLLdcccZZZZbbbfbZZKLLLNNNNNNNLNLLNLMLMMMMKOY
...............KLLLfcccZZZZbbbbfbMNLXNXNLLLLNLLLLMMMMffMLJOY
...............JLLLdgccZZZbbbbbffNNNNNNLLNNNNLLMMLMMMLffKKYY
...............KLLLdgccZZZbbfbbbffLNNLLNNNLNLMMMLNLMMMMffKYY
..............JMLPPPQQcZZbbfbfbKXffLNNLXXNLLLNNNLLMMKMLLffMJ
...............JMPUUVUPPQbbbfbJNNLffNNNLLLLNNNLLMMMLLMLMMffYY
...............OMQVVVVVUUQQQbbJLLXNffLLLNNXLNLLMNLNNMMKKMLMMO
................JMRWRVVPVVVUQPQQQQQQRfLNNNNLLLLNNLLLMLMLLLMJY
................OMMLLRWWPVPVVUUUUUUVWXfffLLNLNNNMLMLLMMMMKKKY
.................JLMLLabRWWPPPPPVVPWWNNLLfffLLMLMLMLLMKMKKMLMO
.................JMLMLLabbbRWWWWWWWNLNNNNNLNffLLNLMMMKLMMLMMMY
.................JMMLLMLabJNNXNNNLLLNLNLLLMLLNNLLMMMMLMLLKMMKKO
..................JMMMMLLaKNLLLLNNNNLNLLLLNNLNLMMMLLMLMMMMMKKKO
..................OMMMMLMKXNNNNNNNNLLLLNNNNNLLMMLLLLMMMMMLLMMJY
...................JMMMMKNLLLNNXLLLMNNLLNMLLMMLNLLMMMMLMMKKMKKKO
...................JMMMMJNNNNLLLNLLNNNNMMLLLNNLLMMMMLLLMKMKKKMKY
...................OMMMMJXNNLMLLNNNLLLLLLLNLLLMLLLLLMMMKMMMLMKJfO
....................JMMMJNLLLNNNLLLLLNNLNLfMMLLLLLLMMMMLMMMKKKffY
....................OKMMKLNLNNNLLMNLLNLLMMffLLLMMMMLMLMMKKMMMMfMKO
.....................JKKKNNNLLLMLLLNNLMLLMLffMMMMMLLMLMKMKMMLffKJY
.....................OKKJNNLLMLNLNNLKLMLMMLMfMMMLLMMKKMMLLMKKfKKJY
......................JKKMLLLLLLMLMLLLMLLMKLLfMMKKMMKMMLMMMMffMKKKO
......................JJKNLLLNLLLMLLMMMMKKLMMffMKMLLLLKKMMMMfMMJJKY
......................OKNLLMLLLLNLLMKMKMLMMMMMffKMMKMKMKMLMffKJKKKKO
.......................JNLLMLNLLMMKMMMLLMMKKKMMfffffffffffffKKMKMKJY
.......................KLNLLNLMMKMMMMMMKKKKMMMMKKKKMKMKKJKKKMMMKJJJKY
.......................JNNNLMMMMMMMMKKKMMMMMMJKKKMMKKKJKKKKKKKJJKKKJY
.......................JLLMMKMLMMKKKKMKMMKJJKJMMMKJKKJKMMMKKJJKKKKJJY
.......................KLLMLMMXXXXXXXXXXXXXXXXXXXXXXXXXXXXKKJKKKKJKJKO
.......................JLMKKKKKMKXXXXXXXXXXXXXXXXXXXXXXXXXXXXJOJOJKKKY
.......................KMKKJJKKKKJKOJJKKKKJJOOJJJKJJOOJJJJJJOOOJKJJJJJO
.......................OYYYYOYYOYYOYYYYOOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY
`);

  const face = layer(24, 20, 54, `
........................................B
......................................99G
........................99ABB.......999BBBG
.....................99AFFFFF999B999EIA999999BGG
...................BAIIEFEEII99999EEFF9EEFAAGG
.................A9IFFFEEFFIAEEIAEFFFG9FFFFG
................9FFFFFEFF999FFF9FFF9G9FFFG
......B........9FFEEFFIF9EE9FFF9FF9B9FFABG9A999BB9B
.......99A9A999EFFIFIIFAEF9FFA9EFAB9EFABBGFIFIFFIAG
.......9FFIEEEEFFIFI99AEF9EFAAEFI9AEFF9BGAIAAIIIABG
.......AFFEFEFIIIFF9EAFF9EFF9EFFI9EFFI9BGAAIIA99BBGG
.......9EFEIFFIFEF9E9FF9EFFI9FFFA9FFFA9BGIIAABGGGG
.......BFII9999999EF9EFBFFIA9FIA99FFA99BGAA9BBGG
......AFI99EFAEE9FF9EFI9IIA99AA999IAA99G9BB9GG
....AAIFAEEF9EF9EF9EFFI9AAA9B9BBB99999BGGGGGn
..99FEF9EFF9FFF9FF9FFIABAA9BBGGGGBG9BGGGkkkllo
BBFIIF9FFF99FFAEFI9IAA99B9BGGIABGkiGGGkkkklllo
..BBAI9FF9AEF9EFFI9A999BGGGGA9BGiiiikikkkkilllo
....99EFA9EFI9FFIAB9BBBBGAA99BGiiiiiikkiiiiklln
....9EFI9EFFI9IAA99GGGGGA9A9AAGiiiipqq88888kkllo
...9FFFI9FFIA9A999BGIAAA99B9A9Giipqrssiiiiiiklln
...BFFIA9IIIAB9BBBBG99A99GGGG99qptrsiiiiiGiikllln
...9IIA99AAA9BGGGGG9AAAAGiiiiBGqrrsiiiiXBBBillln
...9A999G9B9B9GIAAAIAIABGiiiiii8ssiiBBBBXGGiikln
...B9BBBBGGBGGAAIIIAA999GiiiiiiiiiiBBXXGGGGGkln
..9IGGGGGFIGIIFFAIjAA9BGiiiiiiiiiiBBXXXXGGGXkln
..9FIIIAAIIIIIIAmmijjA9GiiiiiiiiiiiiXXXXGGGilln
..BAAAIAIIFIAA9miiiikjGGiiiiiiiiiiiiiXXXXGiiiklo
...9IIIFFIAAA9miiiiikloiiiiiiiiiiiiiiiiXiiiiiiiljo
...9IIIIAIIAAAmiijjjjlniiiiikiiiiiiiiiiiiiiiiiiiXmjo
...9IAAIIIAIAAjijjiijlniiiiikiiiiiiiiiiiiiiiiiiiiiimon
...9AIIIIIIAAAmujiikjlniiiiiiiiiiiiiiiiiiiiiiiiiimmjn
....BIIAAAAA9jkiiikjklmnikkkiiiiiiiiiiiiiiiiiiiimmjn
....BAA9AAAII9jikkkjklniikikiiiiiiiiiiiiiiiiiiilmjn
.....GAAIIAA99jikkkjlmnkkikkiiiiiiiiiiiiiijjjjjmmjn
......BAI9AA99jkkkkllmnkkkkkiiiiiiiiiiiijjjiiijjjvn
......BA99AA9AolllllmjnkkkkiiiiiiiiiiiiiiiiiXXXXwjn
.......BAA9A9B9olmlmjnkkkkkkkiiiiiiiiixxxXXXXyyzvjn
........G99BGBB9onjnnkkkkkkkkkiiiiiiiiiw+++++yyvmjn
.........GGGGGGGGnnlllllkklkkkliiiiiiiiivy+yyyzvjon
...............jiionllllkklllllliiiiiiiiivyyzzvjjnn
...............miiiionllllllllllliiiiiiiiivvvvvjonn
..............Qjkiiiiiolmmllllllllllliiiiiiiiijjoonn
..............QQmiiiiiinnnlmmlllmllmmmmmmiiiijooonn
..............PUQiiiiiiiiinnnlmmmmmmmmmmmjjjjoonnn
..............PUTTiiiiiiiiikkonnmmmmmmjjjjoonnnnn
..............PUUTTiiiiiiiikkkkkonmjjjjooonnnnn
..............QTUUVTTiiiiikkkkkkklonnnnnnn
..............PTUUVVTTTiikikkkkkkllln
..............PTUUVUUUTTTiikkkkkkkkllo
..............QTTVUUUVVQTTkkkkkkkklllljo....R
..............PSTUVVVVUUVQTTkkkkkkklllmmjoPQW
..............PSUVVVVVVUUUUTTTTTTlklllQQQQTVW
..............QUPVVVVVVUVUUUTTTUTTTTTPSSTTTPW
..............QWWVPVVVVVTTVUUUUUTTSSSSSQPRUPVR
.................RRVPVVPVTTTTVVUUUTTTTPTTURVPW
...................RWVPPPVPPTTTVUUUUTPSTUUURQW
.....................RWVPPPPPPTTTTVUUPSTVVVWQW
.......................RWVPQPPPPPTTVPSTUPPPWQWW
.........................RWWPPPPPPPPPSTUPQWWW
............................WWPPPPPQPTTVQWW
..............................WWPQPQQTUVPW
................................RWPQPTUPW
..................................RWPTVPW
....................................QVPPW
....................................QVQW
....................................QVPW
....................................QVPW
....................................QVPW
.....................................QVW
.....................................QQR
......................................RVR
......................................RPW
.......................................RR
.......................................RW
`);

  const leftArm = layer(18, 68, 36, `
..............J
............KKLJJ
.........KKKNNLLLJKJ
........KNNNNLLLLLLLJ
......KKNLNNNNLNLLLLLJJ
.....KNNNNNXXLNLLLLLLLMO
....KNNNNNXXNNNLNLLLLLMMO
....KNNNXXXNNNNNLLLLLLMMMO
...KNNNXXNNNNNNNNLLLLLLMMO
..KNNNXXNNNNNNNNNLLLLLLMMKO
..KNNNXNNNNNNNNNNNLLLLLMMMKO
..KNNNXNNNNNNNNNNLLLLLLMMMMY
.KNNNNXNNNNNNNNNNNNLLLLLMMKKO
.JNNNXXNNNNNNNNNNNLLLLLLMMKKY
.KNNNXNNNNNNNNNNNLNLLLLMMMMKJY
.KNNNXNNNNNNNNNLNLLLLLLLMMKKY
.KNNNXNNNNNNNNNNLLXLLLLLMMKY
KNLNNXNNNNNNNNNLLXXLLLMLMMKY
KNNNNNNNNNNNNNNNLXLLLLLMMKY
KLLNNNNNNNNNNLNLXXLLLLMMMKY
OLLNLNNNNNNNNNNNXLLLLLMMMY
.JNNLNNNNNNNNLLXXLLLLMLMKY
.JNLLNNNLNLNNNLXLLLLLLMMKY
.JNLNLNNLLNNNLXXLLLLMMMMY
.JLLNNLNNNLLLLXLLLLLMMMMY
.JNLLLLLLLLLLLLLLLLMMMMKY
.KLLLLLLLLLLLLLLLLLLMMMKY
.JLLLLLLLLXXLLLLLLLMMMKY
..JLLLLXXXLLLLLLLJJJJJJY
..OMLXXLLLLLLLKJKXXXXXLO
...JLLLLLLLKKKXXNNLNNLMY
...JMMLKKJKXXXXNNLLMMKKY
...OKJKNNNXNNNNNLLMKKKJY
..KKNNNNLLLLLLLLMMKKJJJY
.KXXNLNLLMMMKKKKMKJJJYYY
.JXNNLLMMKKJJJJJJJYYYYYY
.JNLLMMKKKJOOOYYYYnYY
.JMMKKKKJJJYYYiiiko
.OKJJJJJYYYiiiiiiko
..OYYYYYkiiiiiiiiko
......mikiiiiiiiikn
......jiiiiiiiiiiin
......jikiiiiiiiikn
......jikiiiiiiiiko
......mikiiiiiiikkko
......mikkkikkiikikkjjo
......mkkkkikkikkmmmmjmmmjjjo
......okkkkkkkkkmikkllkkkkkklojo
.......okkkkkkkkjkkmmmjmjmmmjmon
........olkkkkkkolmikkkkkkkkkklojo
.........olllkkllojikmmmmmjjmjjmjn
..........olllmlmljlmikkklkkkkklljjo
...........onnnnnnmojiklmmmmmmnnokln
..................nnjllmmnnnnnn..nnn
.....................onnnnnnnnn
`);

  const arm = layer(70, 50, 57, `
...........................................j
...........................................jmmjo
.........................................jmmjon
.........................................miikno
.........................................muiknn
........................................muuiknn
........................................miuklnn
........................................jiukknn
........................................miukknn
..JKKKKKJ...............................jiuilnn
..KXXXXXNJKJ............................miuklno
..JXXXXXNXNLO...........................jiuklnn
..JXNNXXNNNLMJ..........................jiiklnn
..KXNNXXNNLLLLO......................jmomiiklnn
..JXNNNNNNNLLMLO...................mmikkjjimmjn
..JNNNNNNNLLLLLLO.................miiiiikkjmoiomjj
..JNNNNNNNLLLLLLMO...............miiiiiuukkklomiuiommj
..JNNNNNNNLLLLMMKY..............miiiiuuuokkklnjiiimuuio
..KNLLNNNNLLLLMMJO..............miiiuuikoonnnnoiiijiuio
..JNLLLLLLLLLMMMMMO............miiiinkkikkkkjikjiijiiiio
..KNKKKKKKKKJMMMMKY............miiiinkkkkkkkjikljikoiiiko
.KXNKLLLLNNNLJOMMKY............okkiinkkkkkkkjikljikljikln
.KXNJLMLLLLNNLLJJKMO............jkkikokkkkkjiiknjikljikln
.JXNKLLLNXXXXXLLLOKY............mkkkkkokkkkjikkmiilnjikln
.KXKLLLNXXNNNXXXXLJJ............jklkklnlkkljikljiklmiikn
.JNJLNXXNNNNNNNNLLLLO............ollllnlllloikljikljiikn
.JNJNXXNNNNNNNNNLLLLMO...........jjlllnlllllonnokkljikln
.KNKNNNNNNNNNNNNLLLLLMO..........jonnnnnnlmllmmmnnnokkkn
.JXKNNNNNNNNNNLNLLLLMMY.........muiiiukkknnmmmmmon..onn
.JKNNNNNNNNNNNNNLLLLMMMOKKJ....muiiiuukkklmnnmjjn
.JKNNNNNNNNNNNNNLLLLMMMKXXLO...juiiuukkkllmmmnnn
.JKNNNNNNNNNNNNNLLLLLMKNNNLLO.juiiuuikklmmmmmjjn
.JJNNNNNNNNNNNNLLLLLMMJXNLMMYjuiiuuiikkllmmmmjn
JOKNNNNNNNNNNNNLNLLLLMJNLMMKYmuiuuikkklllmmmmjn
..JNNNNNNNNNNLLNLLLLMMKXLMKJYuiuuiiikllllmmmjn
..JNLNNNNNNNNLNLLLLMMKXNLMJYuiuuiiiikllllmmmjn
..KNNNNNNNNNNNLLLLLLMJXNLKJYiuuiiiiklllllmmjn
..KNLNNNLNLLNLLLLLLLMJXNLKKYuuiiiikklllllmmn
..KNLLNLNNLLNLLLLLLLMJNNMKJuuiiiikklllllmmjn
..KLLLLNLLLLLLLLLLMMMKNNMKuuiiiikklkllllmmn
..OLLLLLLLNLLLLLLLMMKNNLMKYiiiiikkllllllmn
...JLLLLLLLLLLLLMMMMKNLLMKYiiiikkklllllmn
...JLLLLLLLLLLLLMMMMJLLMMKYiiikkklllllmn
...JMMLLLLLLLMLLMMMMJLLMMKYikkkkkklllmn
...JMMLLLLLLLMMMMMMKJNMKKKYkkkkkklllmn
....JMMLXXLLMLMMMMKJXLMKJYkkkkkllllln
....OMMMMXXMMMMMMMKJNLMKJYkkkkkklkmn
.....OMMMMXXMMMMMKKJNLMJJYkkkkkklln
......JMMMMMXXMMKKKJNLMJJYkkkkllnn
......OKMMMMMXXKKKKJNLMJOYkkkkln
.......OKKKKKKXXKJKNNLKJYkkklln
........OKJJKJJJJOJNLLMJYkklnn
.........YYYYYYYYYJMLMKJYkln
................nnOKKKKJYln
..................oOKJJYnn
...................nOYYn
....................nnn
`);

  const dough = layer(78, 30, 71, `
..............................-----------*
......................-**-----/////-/////:--*-*-*
.................---*--;------*;*;;--**-*-;;---;**;;(
.............---;-;-*--------------/*------)))))))))****
...........--;--/----))))))))))))))))))))))/////:(())*;*-;(
........*--;[----[))))///////:///////////////::/://::))--*:-*(
.......*-[)--[/))))[//[[/)[[/[[///[////[/////////::;::/));-*::-(
.....*;[[--/[)))/[[[[[/[/[[[[//[[//[////////////::/:::::)));**;--*
....-:/-;:/)))[[[[[/[//////[//[[[[::///////////://:[::::;:)));-*--(
...;//-[[/))////[/[/[[:)[[//[[/[/[/[[/:://////://::;::::::;;));-(;**
..-/:-//))///[[////[[[))//[/[/////::[///::/[[//:/::::::::::;;;-;-(--*
.-//:-/))///////////)))[///[[://///[///////:///::::::::::;;;;;;--];--(
.-/:*:)///////////))///[/[////[[////////////////:::;;;:;:/;;;:;--*(;-]
-/::/*:://///////[/////////////[[////////////::;::::::/:;;;;;;---]-;-((
-*/::*:::/::///////////////////////[////:;:::::/::://;:;;;;;;---*]-;*]
**::::*:;::::/://////////////////::::::;:::::::::::;;;;;;:;-;-**]---(]
*[*::::(]:;::::::/:::/::/:[;;;;;:::::::::::::::;;;;-;;;;;;--**]];;;*]]
*[/*:/;::((:;::::::::/:::::::::::::::::::::;:;;;:;-;;-;;--**]]---:-];]
*[//(;;;:::((;:;;:::::::::::::::::;::;;:;/;;;;;;;-------**]]-;-;**];;]
*//::((;;;::/((](;-;-;:;;;::;;;;;;;;;;;;;;;;;;;-----*-]]]]*;***((];;-]
(]:::::(];--:;-//(]]](;--*;-----;--;------;;---**]]]]];---;*(*]];;;--]
..(::::::*(]-;;)))))[[)]]]]]]]]]]]]-]]]]]]]]]]]]]--;-;-*-**]]];----**
...(::::;;;;(]]]:-;;*;))))))[[:::;;];;;:;;;::----(-****]]]]------*-]
....(;;;;;;;;;;;((]]]];*-;-----;;-*-*--*-;*-;---*](]]]]--------**]]
.....(;;;;------;-----*(((]]]]]]]](-]]]]]]](](]](------*----***]]
......(;;;-------------------------]---------*-**----*******]]]
.......(-**************---*****--******************((***]]]]
........(]]]]]]]]]]]]]]-**(**(*****(*((*((*((((((((]]]]]
.......................(]]]]]]]]]]]]]]]]]]]]]]]]]]]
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

  const {sin, cos, round, max, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 52;
    const a=t*pi/26,k=pulse(t,6,12,14,17)+pulse(t,33,36,37,44),toss=max(0,min(1,(t-15)/19));
    const rise=round(21*toss*(1-toss)*4),hand=round(6*k),y=hand-rise;
    place(cook);
    place(apron,0,-12,0,53,95,.9,.89);
    place(face,0,-10,0,55,68,.83,.83);
    place(leftArm,2,-12,0,34,98,.9,.9);
    place(arm,0,hand+2,0,91,77,.92,.92);
    place(dough,-1,y+1,.15*sin(4*a),113,43);
    const x=112+round(22*cos(4*a)),v=42+y+round(5*sin(4*a));
    oval(x,v,3,1,0xff439bef);oval(x-2,v-1,1,1,0xffd7f5ff);
    if(rise>13){
     line(77,46+y,74,53+y,1,0xff95d8ff);
     line(133,32+y,140,37+y,1,0xff95d8ff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return doughspinner_hi;
},
function(){
const accordionworm_hi = (() => {
  // 蛇腹のイモムシ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "dc5115 be3619 ffbb39 98222a ff9720 f87817 a95520 64182a ce771e ffdc66 843728 fff29a ffc438 eca02b ffffe3 532136 652d2b 10415a 0b5b73 31c2be 159fa6 0e7d8e 0f223e 62e4d2 a4f8da e6fff5 5e2c94 7c3ec0 b479f7 ce9bff 9458e5 422162 fdf8ff 25163f eac9ff a4afd1 8984a6 635476 f8fcff e0ecfc ffffff 100e1c c2d3e9 3e3652 ff8e9f 5e1849".split(" ").map(hex => {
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

  const foot = layer(-11, -9, 26, `
...........0
......00110211013
.....0222222224441
...00222222224444513
..0222222222244445553
..0222222222224644557
.0222222228886896668A3
.022222228BB9B99999CDA
.122222889BBBB9999CCCD6A
1444228999BEEEB99CCCCCD8A
.124446999BBBB999CCCCDD8F
.1444489999999999CCCCCD8F
.34446CC99999999CCCCCDD86F
..15446CC9CCCCCCCCCCDD88F
..35556CCCCCCCCCCCCDDDD6F
...375ADDCCCCCCCDDDD8868F
.....30AFDDCDDDDDD8D86FF
....GGGGGGGGGGGGGGGGGF
..........AFFFF6FFFFF
...............F
`);

  const fold = layer(-17, -24, 39, `
.....................I
..........LLILLILLLLIOH
..........LOONOOOOOOPNHH
.........LPNNNNNNIIOOMNNIH
........LPOOIIILOOOKMJJNNNH...H
........IPOOLOOOOJKLMJNNJJKIHIJIH
.......LPOOOOONNNJKMJJJKKKLMNJJKKIH
......LPOOOOONNNJKLMKLLLLKMLJJKKKKLIH
.....KOOOOOOOONNJKMLLLKLLMIIJJJKKKLIIHM
.....LPOOOOOOONJJKMLLLILLMIJJJKKKLLIHM
....LOOOOOOOONJJKMLIIIIIMIJJJJKKKLLIHM
...LONNOOOOOJNJJKMILLIIMNIJJJJKKLLIIHM
...LONNOOOOONJJKMLLIIIMNIJJJJJKLLIIIHM
..LONNOOOOONJJJKMLLIIIMIIJJJJKKLLLIIHM
.LONNOOOOONNJJJMLLIIHMNIJJJJKKLLLLIIHM
IJNJOOONOONNNJJMLLIIMNIIJJJJKKKLLLIIHM
.INJOONNONNNNJMLLLIMNNLNJJJKKKKLLLIIHM
.LNLJNNNNJNNJJMLLLIMNINNJJJKKKLLLIIIHM
.LNJINNNNJNJJJMJLLMJNIJNJJKKIKLLLIIIHM
.IOJLNNNNNONJJMKLLMNINJJJKKKKKLLLIIIHM
.LNNINNNNNNJNJMJKLMIIJJJKKKKKKLLLIIHM
.INNINNNNNNJJJMKKIMHJNJJKJKJKKLLLIIHM
.LONLNNNNNNJNJMKKLMIJJJJKKKKKLLLIIIHM
.INNINNNNNNNJMLLKLMNIJJJKKKKKLLLLIIHM
.LONINNNNNJJJMLLKLMJIJJKJKKKKLLLLIIHM
.IONINNNNNJJJMLLLLMJHJJJKKJKKLLLLIIHM
.IONINNNONJJJMLLLLMJIIJJKKKKKLLLLIIHM
.IONINNOONNJJMLLLLMJJIJKKKKKKLLLLIIHM
.INNINNNNOJJJMLKLIMJNIJJKKKKLLLLIIIHM
.IONINJNNOJJJMLLLIMJJILKKKKKKLLLLIIHM
.INNIJNNNONJJMLIIIMJJJIKKKKKLLLIIIIHM
.IONINJNNNONJJHLLLMKKJIKKKKKKLLLIIIHM
.INJIJJJNNOJKJMLLLKMJKHIKKKKLLLLIIHM
.INNHJJJNNOJNJJHLLKMJJKIKKKLKLLLLIHM
.INJJHJJJJNOJJJMLKLKHKLIKKKKLLLIIIHM
.IKJKJHJJJJONJKJHLKKKHJIKKKLLLLLIIHM
.IKKKKKHNNNJOJJJMKKLLMKKIKKLLLLIIIHM
..HKKKKKHNJNJOJJKMLLLKHJIKKKLLLLIIHM
...HKKKKKHJJJJOJKMLLLLMKKKLLLLLIIIHM
....HLKKKKHJJJJOKKHLLLKHKKLLLLLLIIHM
.....HKKKKLHJJJJOKMILKKKMKLLLLLIIIHM
......HKLKJKHJJJKKLMKKLKMKLLLLIIIIHM
.......HLJKKLHJJKLLMLLIIKMLLLLLIHHHM
........IKLKKLHKKKLIIHIILMKLIIIIMMMM
........HMKLLKLHMIIIMMIIIIMLMMMM
..........HMKLLIILIIHHHHHMMM
............MMKLLLIIHMHMM
..............MMLIHHHMM
................MMMMM
`);

  const head = layer(79, 60, 59, `
.............................Q
......................RQQRQRRSQQRRRRQ
...................RRRTTTTTTTSSSTSSSSRQQ
.................RRTTTSSSTSSSSSSSSSSSSSUQQ
...............RRTTSSTSSTTTSSSSSSSSSSSUUSURQ
.............RRTTSTSSSTSSTTSSSSSSSSSSSSUSUUUQV
............RTTSTTTTTTTTTTTTSTTSSSSSSSSSSUSUUUV
...........RTSTTTTTTTTTTTTTTSTTTTSSSSSSSSSSUUUUQ
..........RTSTTTTTTTTTTTTTTTTTSSSTSSSSSSSSSSUUUUQ
.........RTSSTTTTTTTTTTTTTTTTTTTSSSSSSSSSSSUSUUUUV
........RTSTTTTTTTTWWWWTTTTTTTTTTTSSTSSSSSSUUUUUUUV
.......RTSSTTTTTTWWWWWTTTTTTTTTTTTTSSSSSSSSSSUUUUURV
......RTSSTTTTTTWWWTTTTTTTTTTTTTTTSSSSSSSSSSSUUUUURRV
......RTTSTTTTWWWTTTTTTTTTTTTTTTTTTTSTSSSSSSSSSUUUUUX
.....RTTSTTTTTWWTTTTTTTTYYTTTTTTTSSSTSSSSSSSSSUUUUUURV
....RTSSSTTTTTTTTTTTTTTYYYTTTTTTTSSTSSSSSSSSSSUUUUUURRV
....RTSSTTTTTTTTTTTTTWWWYYYTTTTTTTSTSSSSSSSSSUUSUUUUURX
...RSSTTTTTTTTTTTTTWWWWWYYYTTTTTTTTTSSSSSSSSSSSSUUUUURRV
...QTSTSTTTTTTTTTWWWWWWWYYYTTTTTTTTTSSTSSSSSSUUSUUUUURRX
...RTSTTTTTTTYYYWWWWWWWWYQTYTTTTTTTTSSTSSSSSSSSQUUUUURRX
..RTSSTTTTTTTTYYYWWWWWYZZZaaTTTTTSSTSSSSSSSSSZZZZbUUUURRV
..RTSSTSTTTTTTYYYYWYWQZccccdaQTTTSTSSTSSSSSQZccccdbQURRQX
..RSSSSSTTTTTTYYYYYYYZecccdfgbTTSTTSTTSSSSSZccccdfdbURRQX
.RSSSSSTTTTTTTTTYYYYQZcccfefffQTTSTTTSSSSSQZeccfefffQURRRV
.QSSSSTSTTTTTTTTTYYYZcccfeeefffTTTSTSSSSSSZcccfeeefffRRRQX
.RTSSSSTTTTTTTTTTTYQZecceeeeeffQTTTTSSSSSQZecceeeeeffQRRQX
.RTSSSSTTTTTTTTTTTTQaecffeeeffffTTSSTSSSSQaccffeeeffffRVQX
.QSSSSTSTTTTTTTTTTTQaccfffefffffTSSSSSSSSQZccfffefffffVRQX
.QSSSTTTTTTTTTTTTTTadccfffffffffSSSSSSSSSadccfffffffffVRQX
.RSSSSSSTTTTTTTTTTTQacdfffffffffSSTSSSSSSQacdfffffffffXRQX
QSSSSVSSTSTTTTTTTTTQaccfffffffffSTSSSSSSSQacdfffffffffXRRRX
.QTSSSSSSTTTTSTTTTTQaddfffffffffSSSSSSSSSQaddfffffffffXRQX
.QSSSSRQTSTTTTTTSTTQbgdfffffffffSSSSSSSSSQbgdfffffffffXRQX
.QSSSSQTQSSTSTSTTTTQQagdfffTfffQSSSSSSSRQQQagdfffTfffQRRQX
.QSSSSSQYQSSTSTTTTTTQbggfffffffSSSRQQQQTYTQbggfffffffXRRRX
.RSSSSSRYTQRQTSSSSTTQQbZZfffffQQQRYYYYYTTTQQbZZfffffQXRQRX
.QSSSSSQYYYYYQRQTSTSSQQhhhhfQQYYYYTTTTTTTTTQQhhhhfQQUXRQRX
.QUUSSSSQYYYYYYTQRRiRQQQQQQQQQTTTTYTTTTTTTTQQQQQQQQiXRRURX
..QSUSSSQYTTYYTYiiiiiiiQQQQQTTTTTTYTTTTTTTTTTQQQiiiiiiiRX
..RUSSSSVTYTYYYiiiiiiiiiTQTYTTTTTTTTTjTTTTTTTSSiiiiiiiiiX
..VUSSSSSQYYTTYYiiiiiiiYYTTYTTTTTTjjjjjjjTTTSSSSiiiiiiiRX
...QSSSSUQTTYYTTYYYiYTTYYTTTTTTTTjjeeeeejjSSSSSSSSUiRURX
...QUUSSUUQTTTTTTYTYTTTYTTTTTTTTjjjjjjjjjjjSSSSSSSUXQURX
...VUUUUUSVTTTTTTTTTTTTTTTTTTTTTjjjjjjjjjjjSSSSSSUXQURQX
....QUUUUUUQTTTTTTTTTTTTTTTTTTTjjjjjjijjjjjjSSUSSUXRURX
....VUUUUUUVTTTTTTTTSTTTTTTTTTTTjjiiiiiiijjSSUUUUXQRRQX
.....VUUUUUUVTSTTTTSTSSSSTTTSSSSjiiiiiiiiijUUUUUUXURQX
......QUUUUUUVSTTSSSSSSSSSSSSUSUSjiiiiiiijUUUUUUXURRX
......VRUUUUUUQSSSSSSSSSSSSUSSUUUUjjjijjjUUUUUURXRRQX
.......VRUUUUUQSSSSUSSSSUUUUUUUUUUUUUjUUUUUUUURXRRQX
........VURUUUUVSUSUUSSUUUUUUUUUUUUUURRURRURRRXRRQX
.........VRUUUUUVURUUUUUUUUUUURUUURURURRRRRRQXRRQX
..........VRRRRURVXUUUUUUURURRRRRRRRRRRRRRRQXXRQX
...........VRRRURUUVURURURRRRRRRRRRRRRRRRQQXRRQX
............VRRRRRRRVXRQRRRRRRRRRQQRQQRRQQXRRQX
.............VXRRRRRRRVXRQQQQRQQQQQQQQVVXXQRXX
...............VXRQRRRRRXXXQQVVVVVVVVVXXRRXX
.................VXRQQRRRRRVXXXXXXXXXXQRXX
...................XXXRQQQQQQQRRRRRRRXXX
......................XXXXXXXRXXXXXXX
.............................X
`);

  const spark = layer(-12, -14, 25, `
............6
............A
............6
...........88A
...........86A
..........88BAA
..........689AF
.........68BB96A
.........98BBBAA
.....86689EBBB96686A
66688E888EBBB9B9866D6666A
.66688B9EEE9B999B9C686AF
..A69BBBBEBB999999CCDFF
...A6B9BB9999999C9CDFF
....AA99999999999CDFF
.....AA99999999CCCFF
......68B999999CCFF
......6699999CCCDFF
......689C9CCCCCDFF
......68CCCDFCDDDFF
.....68CDDFFFAFD88AA
.....66DFFFF.FFAF8AF
.....6AFFF.....FFAFF
.....66F.........AAF
.....AF...........AF
....A...............A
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

  const {sin, cos, round, min, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 48;
    const bunch=pulse(t,3,18,22,29),spring=pulse(t,22,29,32,46);
    const front=round(9*spring-9*bunch),back=round(28*bunch+6*spring),up=round(-7*spring+4*bunch);
    place(foot,32+back,116);
    place(foot,87+front,116+min(0,up*.5));
    for(let j=0;j<5;j++){
     const s=j/4,x=round(29+(1-s)*back+s*(57+front)),y=94-round(sin(pi*s)*(7+bunch*33))+round(up*s);
     place(fold,x,y,-.52*bunch*cos(s*pi),0,0);
    }
    for(const dir of [-1,1]){
     const x=108+front+dir*(17+round(4*sin(t*pi/8))),y=46+up+dir*5;
     line(108+dir*7+front,71+up,x,y,5,0xff3f1625);
     line(108+dir*7+front,71+up,x,y,3,0xfff779b4);
     place(spark,x,y);
    }
    place(head,front,up);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return accordionworm_hi;
},
function(){
const okapi_hi = (() => {
  // 縞脚のオカピ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "863e29 652d2b c17136 271226 a3502a 451d2b 10363a 0a1b2a 145041 e2984c fdbd62 1c714d 3ab570 66d888 7bce43 249459 dc9560 c07548 733833 542d34 a4afd1 21152a 382232 a65938 393047 292136 1c1729 a8aac0 807e93 625e72 48445a 100e1c 3e3652 635476 f8fcff 8984a6 89452f e0ecfc c2d3e9 777d9e 423858 b3c8dd dbe7f2 5d597d 23203b 97a5c2 ffffff f4fffa 526b90 541842 ffc685 f66385 862050 dd476a b73558 ffe8b8 ff8e9f ffaeb7 124337 21643b 32883c 50ae3c d5f97a 102636 a6e958".split(" ").map(hex => {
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

  const branch = layer(119, 42, 30, `
8.....................001
.BBBBBBB8.............023
.8CCCCDDCBB8..........023
..8CCCCDDDDD88........043
..8CCEEDDDDDDD88......145
...BDDEEDDDDDDDD8......125
...8DDDEEDDDDDDDD8.....145
....6DDDEEDDDDDCDC6....045
.....8DDDEEDDDDCDDC6...043
.....8DDDDEEEDDDCCCC6..145
......6DDDDDEEDDCCCCC6.0445
.......8DDDDDEEDCCCCCF61443
.......8DDDCCCEECCCCCF7.143
........6DDDCCCEECCFFFF7043
.........6CCCCCCEEEFFFB7145
..........6CCCCCCEEEFFBB645
...........6CFFFFFFEEBBB7245
............67FFFFFFEEB88643
..............6FBBBBBEE86743
...............67BB8B8EEE673
.................677867EE773
....................77777773
.........................143
.........................1245
.........................1243
.........................1203
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................1243
.........................19245
.........................19243
.........................12243
.........................19203
.........................12403
.........................12403
.........................12403
........................0A243
........................1A243
........................1A403
........................1A003
.......................0A403
.......................1A403
.......................0A413
......................02A013
......................12A13
......................12A13
......................0AA13
.....................09A013
.....................12A13
.....................12A03
....................192A03
....................122A13
....................12AA3
....................12A03
...................122A03
...................122A03
...................12403
..................122403
..................144003
..................140003
..................140113
..................10113
..................53333
`);

  const animal = layer(12, 12, 115, `
.....................................................................................................J
....................................................................................................IL
...................................................I..............................................IJaM
...................................................JIIIJ.........................................IHNaL
...................................................INNHNJIJ....................................IIHNNIL
...................................................JNNaNNHNIJ.................................IGGHNsIL
....................................................JNaNNHNHHIJ..............................IGHHHsnaIM
....................................................INasNNHHHHHJ............................IGHHssrnaIL
....................................................JNNHssHHHHHHJJ.........................IGHHsupsnaJL
....................................................JNNNrusHHHHHHNM.......................IGGrsuurnaIJL
....................................................IHHHrpursHHHHHHJ.....................IGGrvvuupnaIJL
....................................................JHHHrpttvsHHHHNNJ...................IGHsvuuuupnaIJL
....................................................IHNHruvttvqHHHNHNM.................IGGrvuuuuupnaIJL
....................................................JNHHsvvvttvqHHHNNNM...............IGHrvvuuuupnaaJL
.....................................................JHHHsvvvttvqNHNHNNM..............JGHsvvuuuupnaaJL
.....................................................JHHHqvvvvttvqHNNNNL.............JHHrvuuuuupnaaaIL
.....................................................JHHHHsvvvvttvqNNNNNM............IHHrvuuuuupnaaaJL
.....................................................MHHHHqvvvvvttuqNNNaaM..........IHHruuuuuupnaaaIJL
......................................................JHHHHsvvvvvtunNNNaaL..........JHHsuuupppnNNaaIL
......................................................JHHHHquuvvvutuqNNaaaM.........IHHspppppnNaaaaIL
.......................................................JHNHNsvuvuutunNaaaaL.........JHNsrrrnnNNNaaIL
.......................................................JNHHHquvuuuutpqNaaaIM.J......IHNqsnnHNNNaaaIL
........................................................JHNHNquuuuuttnaaaaILIaJ.IIJIJHNnnHHNNNNaaIL
........................................................JNNNNNquuppptrnaaaaIMIIINIIIJJIIIJHNNNNNaIL
.........................................................MNNNNNqprpprsnaaIIJLNNIINHHNIJJHNJIJNNNaL
..........................................................MNNNNNnnpprsnaaIIJLaINNNNHHHHHJIJHNMNaL
...........................................................MNNNNNNqrssqnIIIJJLNaNHHHHHHHHHNJMNJJL
............................................................MNNNNNannqqnIIIJMLNNHHHHHHHHHHHNLNNNM
.............................................................MNNaaaaaqnnIIJJLLNHHHHHHHHHHHNNNMNNL
...........................................................ML.MaaaaaaannIIJJLLNHHHHHHHHHIJHHNMNNNM
............................................................LMMMaIaaaIIIIJJMMLLHHHHHIJIJNNJJNNMNNNM
.............................................................MIIMLaIIIIJJJMMLLHHHIIINNNNaLLLLNLNNNL
.............................................................LJIJLMLIJJJJMMLLNHHJNNNNNaLLHVHNJMMHNM
..............................................................LJIJLJMJJMMMMLLNHHJNNNaLLVVVV0VVNLNNNM
...............................................................LJJLLLLLLMLLLHNHHMaaaLHVVV00kk0VaMNNL
...............................................................ILJMMLGJHLLLJNNNHHMLLHHVVV00kVVVNLNaL
...............................................................ILLLLLGJNNNHJLLHNNHHHHVVVV0VVVVVVaMaL
..............................................................IIGGGGGHJHNNHHHHMLMHHHHHVVV00VVVVaaLaL
.............................................................IIGHGGGHHIHNNNHHHHHHMHHHHVVV000V0VaaaMNM
.............................................................JIGHGGGKZKKKKKKKKZZHHMHNNNVVVV0VVaaaaLNL
............................................................IJGGGGGHHKbbbbbbYYYYZZHMNHtttNVNttaaaaILNM
...........................................................IHJGHHHHGGZbcbbbbYYYYYYZZMNNNttttNaaaIIILaaM
...........................................................JIGHHHGHGHGZbbbYYYYYYYYYYXMNNNNNNaaaaaIIJMaaM
..........................................................IHJHHHHHGHHHZbbYYYYYYYYYYYYZMNNNNaaaaaIIJOMLaaM
..........................................................IHIGHHHHGGHGIZbYYYYYYYYYYYYYYMNaaaaaaIIIUSOOOOPM
.........................................................JHJGHHHHHHHHHJZbYYYYYYYYYYYYYYYJaaaaaIIIORSRSRSSOOP
........................................................IHNIGHHHHHGGGHJNZYYYYYYYYYYYYYYYMaaaaIIIORSSSSSSSSSTOP
.......................IIJIIIJJJJJJJIIJIIIJJIJIJIJIJJJIJHNJHHHHHHGHGGHJNZYYYYYYYYYYYYYbYbMIIIIIORRSSSSSSSSSTTTP
....................IIIooGGGGHJJJGGGGGHHHGHHHHGGHGHHHHHHNNIHHHHHHHHHHGIaaZYYYYYYYYYYbbbYbMLIIIORSRRRSSSSSSTTTTUQ
..................IIGoGGIHHHHHHJJJHHHHHHHHHHHHHHHHHHHHNNHNIHNHHHHHHHHJMLLZbbbYYYYYYYbbbbbbbLLORRSSSRSSSSSSTVVVTUQ
.................IGoHHHHHHHHHNHHHHHHHHHHHHHHHHHHHNHHNHNNNIHHHHHHHHHHHHNNNXWWWYbbbYYYbbbbbbbbORSSSSSRSSSSSSVVVVVUV
...............IIGHHHIHHNNNNNNNNaaIMHHHHHHHHHHHHHHHNHNHNNJHNHHHHHHHHHHHNNNNNNXWWbbbbbbbbbcbcOSSSSSRSSSSSSSSVVVTUUQ
...............IGHGIHHHHHHHNHNNNNaaIMHHHHHHHHNHHHHHHHHHHNIHNNHHNHHHHHHHNNNNaaaaaXWWbcbbbbcccORSSSSSSSSSSSTTTTTUUOV
..............IIGGIHHHHHHHHNHNNNNNaaIMHHHHHHHHHHHHNNNHNNJNNNNNNNHNHHHHHNNNNNaaaaIILXWbccccccOSSSSSSSSSSSSSTTTTUUOV
.............JIGIIGHHHHHHHHHNHNNNNaaaIMHHNHHHNHNHHHNHNNNNMaNNNNHHHHHNHNNNNNNaaaaILIL.XcKcccOSSSSSSSSSSSTTTTTUUUOOPV
.............IIGJHHHHHHHHHHHHHNNNNaaaaLMHHNNHNHNHNHNNNNNNNMNNNNHHHHHHIIJNNNaaaaaILIL..WWcKcPSTTTSSSSTTTTTTTUUUOVVV
............IHIGIHHHHHHHHHHHHNNNNNaaaaIMNNHHHNHHNHNNNNNNNNNMNNNNHNIIIHHNIIMNNaaaILIIM...WWKPUTTTTTTTTTTTTVVVVVVPV
...........IHIGHIHHHHHHHHHHHHHNNNNNaaaILHNHNHHHHNHNNNNNNNNNNMNNHIINHHHHHHHNMaaaIILIJL.....PQOUUTTTTTTVVVVVUUUOOPV
..........JHHJGIGHHHPPPPPPPQHNHNNNNaaaILMHHNHHHNHNNNNNNNNNNNNJJJNNNNHHHHNNNNJMaILIIJL.......QVUUUTUUUUUUUUUUOOPV
..........IHKKKKKKZPSRSSSSSTPPQNNNNNaaIIMHHHNNNNNNNNNNNNNNNNNJNJNNNHHHHHNNNNaLaILIIJL.........QVUOOOOOOOOOPPPQV
.........JHHKkkkkkkZZKKKKKKKZTTPQNaNaaaILHNNNNNNNNNJJNNNNNNNNNMJNHHHHHHHNNNNaaJILIIJL...........QVVVVVVVVVVVVVV
.........IHLZXXWXWXXZkkYkkYYYZZZUQNNaaaILNNNNNNNNNNNJJNNNNNNNNNJHNHHHHHHHHNNaaIMLIJJJM
........IHHLIHPSSSSSSXWXWWWWXYYYZKXNaaIILNNNNNNNNNNNNJJNNNNNNNNIHHHHHHHHNNNNaaIJLIIJJL
........JHL.IHPSTSSSSSSSSSTTTXWXYYbZKXaILMNNNNNNNNNNNNJJNNNaaaaIHHHHHHHHHHNNaaILIJJJJL
.......IGHL.JOSSSSSSSSSSSSTTTTUUXWWccWaILLNNNNNNNNNNNNNJJNNaaaaJHHHHHHHHHHNNNaILJJJJML
.......JHL.KKKKKZSSSSSSSSTSTTTUUUUOXWWQLJLNNNNNNNNNNNNNNJJaNaaaIHHHHHHHHHHNNNaILIJJJML
......IGHL.KkkkkkZZKKKKKKKZTTUUUUUOOPPQVJLNNNNNNNNNNNNNNaJJJJJaIHHHHHHHHNHNNNaILMJJJML
......JHL..ZXXXXXXXkkkkYkYkZKZZUUOOPPQVLJLNNNNNNNNNNNNaNaNaaaJJJJHHHHHHHHNNNaaILLJJJLL
......JHL...PSTTTSSXWWWWWWXXYYYZZZPPPQVIJLNNNNNNNNNNNaNNNaaaaaaaJHHHHHHHNHNNNaILLJJMLL
......JHL...OTTTSSSSSSSSTTTTXWXYYYZZXQVIJLNNaNNNaNaaNaaaaaaaaaaaIHHHHHHHHNNNaaILLJJMLL
.....JHM...PTTTSSSSSSSSSSTTUUUUXWXYbbXZXLNaaNNNNNNaaaaaaaaaaaaaaJHHHHHNHNNNNaaILLJMMLL
.....IHM...PTTTTTSTSSTSSTUUUUUUOOOXWXccWLNNaNaNaNNaaaaaaaaaaaaaaJHHHHHNHNNNNaILIIMMMLL
.....JHM...KKKKKKKZSTSTTTTTUUUOOOOPPQXWWLJaaaaaaaaaaaaaaaaaaaaJaIHHNHNNNNNNaaILaILMLL
.....IHL..PKkkkkkkkZKZKKZKKZUUUOOOPPVIIJJJNaHHHaaaaaaaaaaaaaaIJJJHNNHHNNNNNNaILaJLMLL
....JHL....ZWWXXWXXXXkkYYYYYZZKZOOPPVIJLJaaaaaHHHHHaaaaaaaaIaaaJIHNNHNNNNNNaaILIJLMLL
....JHM....QUTTTTTTTTXWXWWWXXYYYZKZPVIIJJaaaaaaaaaHHHHHaIaaaaIIIJNNNNNNNNNaaaILIJLMLL
....JNL.....PUTTTTTTTSTTTUUUUXWWbbbZKZLJaaaaaaaaaaaaaaHHHIIIaIIIJNNNNNNNNNaaaILIJLLL
....JNM.....QTTTTTTTTTTTTUUUUUUOXWWccWJJaaaaaaaaaaaaaaIaaaIIIIIIIJNNNNNNaaaaIJLIJLLL
....JNL......KKKKKKKKKZTTUUUUUOOOOPXWWJaaaaaaaIaaaIaIIaaIIIIIIIIIJJNNNNaaaaaIILIJLLL
....JL.......KkkkkkYkYYZZZZUUUOOOPVaIJJIaaaaaIIIIIIIaIIIIIIIIIIIJIJJaNaaaaaIIJLILLL
....JM.......ZXXXWWWXXWXXYYZKZUOOPVILJaIIIIIIILLLLLLIIJIIIIIIIIIIJJMaaaaaaaaJLaILLL
....JM........QTTTTTTTTTUXWYYYZKXPVLJJILLLLLLL......MLLLLLIJJJJJJJIGMaaaaaIJLaaILL
....ML........JPSTTSTTTTTUUXWXbbWPVLJLLIL..............MNNMLLLJMJJIGHMaaaIJLaaaIL
....JM.........PSTTTTSTTUUUUUOXWWVLJJaIJL...............MHNHNaLLLJJHHHMaIIJLaaaIL
...OPQ.........KKKZTTTTUUUUUUUUOVLaJaIIJL...............JHNNNaaaJMJHHHMIIJLNaaIL
..ORRSP........KkkkZKKKZUUUUUOOVLaaaaaIL................JHNNNaaIJL.JGHHMJLNNNaIL
.ORSSTTQ.......ZXXXXkkYYZZUUUOVNNaaaaIL.................JHNHNNaaIL.JGHHHLHNNNaIL
.PSTUUUV.......PSTTTXWXXYYXUOVdeNaaaIL..................JHNHNNaIJL.JGHHHHNNNaaL
.PSTUOOV......PSTTTTTTUTXbYZXVfghhheIL..................JHHNNaaIJL.JGHHHHHNNaaL
.PSTUOV.......PSTTTTTTUTUXbcWiiijddiL...................JHNNNaaIJL.IHHHHHNNaNIL
.PRTOPV.......PTTTTTUUUUUUWWWNaNiiii....................JHHHNNaaJL.MHHHHHNNNaL
.PRTOPV.....KKKZTTTTTUUUUUVNNNNaNaL.....................MHNNNaaIJL..JGHHHNNNaL
.PRTPV......KkkkZZKZUUUUUVdhNaaNNaL.....................JHNNNaaIJL..JGHHHNNNaL
.PSUOV......ZWXXXkkkZUUUVdklhhhhaL......................JHNNNaaIL...IGHHHNNNaL
.OSUPV.......PTTTXWYYXUUVeiigggfhhe.....................MNNNNaaIL...JGHHHHNNaL
.PTUV........PTTTUUZYbZXNaNNeiiijdi.....................JNNNNaaIL...JGHHHNNaaL
.PTUV.......PTTTTUUUXbbWNNNNaNaLiii.....................MHNNNaaIL...JKZKKKZKZZ
.PTUV.......PTTTUUUUUXWWNNNaaaaL........................JNNNNaaIL...JGZYYYYYbW
.PTOV......KKKKZUUUUVL.JaNddhNaL........................MNNNNaaIL...JGZkYYYbbW
.OUV.......KkkYkZZUVL..MaNdkkhhL.........................JHNNNaIL...JGKYbbbbbW
PSOV.......XXXWXYYXVL...Jaeieggehe.......................JHNNaaIL...JGXWWWWWWW
PUPV.......PTTTUXYYZZ...MaNNNeejdi.......................JHNNaaIL...JGHHNNNaL
PUV........PTTTUUXbbW....JNNNNNiii.......................JNNNaaIL...JHHHHNNaL
PUV.......PUUUUUUUXWW....JNNNNNaL........................JNNNaaIL...JGHHHNNaL
PPV........QTUUUUUOV.....MNNNNNNNM.......................LNNNaaIL...JHHHHNNaL
QQ.........QKKKKKKZV......MHNNNaaL........................MHNaaIL...MHHZZKKZKX
PV.........PKkkkYYYZ......JNNNNNaL........................ZKKZZZZX...JHHKkkkYW
QV.........QZWWXWWYYZX....JHNNNaaaL.......................KYYYYbbW...JGHKkkYbW
Q..........QUUUUUUXbbW....JHNNNaNaL.......................XWWWWWWW...JGHZkYYbW
V...........QUUUUUUXWW....JNNNaNaIL.......................MNNaaIL....JHHZkYYcW
............PTUUUUUVL.....MHNNaaaIL.......................MNNaaIL....MHHZkYYbW
............PKKKKKKZL.....JNNNaNaaaL......................MaNaaIIL....JHZkYYbW
............PKkkYkYYZZ....MNNNNaaaaL.......................MNaaIJL....JHZkYYbW
............QXXXWWWYbW....JNNNNaaaIL.......................JNNaIJL....JHZYYYcW
.............PTUUUUXWW....JNNNNaaaaL.......................MNNaIJL....JHZkYYbcX
.............QTUUUUOVM....MNNNNNaaaaL......................JNaaIJL....MHZkYYbKW
.............PTUUKKZVL....JNNNNNaaaIL......................MNPPPPPPQ...JKkYbbKW
.............PKKZkYYZKX...MNNPPOPPPQL......................LaPSSRSTV...JZYYbbKW
.............QZYYWWWYYW...MNNPSRSSTVIL......................MPSTSTTUQ..JZYYbcKW
..............XWWUUOXWW...JNNPSSSTTTQ.......................MPSTTTmUUV.JZYbbcKW
..............QTUUUOVL....MNNPSSSTmUUV......................MPSTTTmmOV.MZbbccKW
..............QUOOOUVL....JNNPSTTTmmOV......................PTTSTUUmmOV.XWWWWWW
..............VVVVVVVNM...JNPTTTTUUmmOV.....................PTTTTUUUmmQVJHNaaIL
...............JPPOPPPQ...JaPTTTTUUUmmPV....................QTUUUUUOOmQVJPPPPPPQ
...............JPSSSSTV...LaPTUUUUUOOmVV....................PUOUUOOPPQQVMPSSRSTV
...............JPSSTTUUQ...LPUOUUOOOPQVV....................QVVVVVVVVVVV.PSSSSTTQ
...............JPSTTTmUOQ...QVVVVVVVVVVV.................................PSTSTmUUV
...............JPSTTTmmOV....LaaIL.......................................PSTTTmmOV
...............PTTTTTUmmPQ....LaL.......................................PSTTTTUmmOV
...............PTTTUUUOmmQV....LL.......................................PTTTUUUUmmPV
...............PTUUUUUOOmQV.............................................PTTUUUUOOmVV
...............PUUUUOOOPQVV.............................................PUOUUOOOPQQV
...............QVVVVVVVVVVV.............................................VVVVVVVVVVVV
`);

  const bite = layer(-26, 0, 27, `
..........................w
....................xxxyxw
................yxxxEzz++-
..............xy***Ezz++-
...........xyy***EEE++zy-
..........y++**EEE+++zz-
........yy******E++EEzy-
.......y++***EE++EEEEz-
......y*****E+++EEEzz-
.....y***EE*++EEEEEz-
....y*EEEE++EEEEEzz-
...yEEEE+++EEEEEz--
..yEzzE++EEzEzzz-
..xzy++zzzzyz---
.yyx++yy-----
x-w-----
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
    const t = frame % 64;
    const reach=pulse(t,6,20,31,49),curl=pulse(t,19,25,37,46);
    place(branch);
    place(animal);
    const x=119+round(23*reach),v=69+round(13*reach),y=v-round(20*curl);
    if(reach)for(const [w,c,d] of [[7,0xff622142,0],[5,0xffe55894,0],[3,0xffff9bce,-1]]){
     line(119,69+d,x,v+d,w,c);
     line(x,v+d,x,y+d,w,c);
    }
    if(t<32)place(bite,143,63);
    else if(t<48)place(bite,x,y,0,0,0,reach);
    else if(t>53)place(bite,143,63,0,0,0,(t-53)/11);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return okapi_hi;
},
function(){
const lionbangle_hi = (() => {
  // 獅子の腕輪　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "ffdc66 ffffe3 fff29a eca02b ce771e 532136 9c1831 6f1232 c52633 ffc438 fff0d5 fc5046 a95520 843728 ffaa85 ff795b e8363b 420f2b 271226 652d2b 451d2b 863e29 8984a6 b73558 635476 dd476a ffaeb7 ffd6d0 ff8e9f f66385 862050 a4afd1 ffffff f8fcff fff6e8 3e3652 e0ecfc c2d3e9 541842 f5bf71 e2984c c17136 a3502a 0e7d8e 0b5b73 100e1c a4f8da e6fff5 62e4d2 31c2be 159fa6 10415a 0f223e 9a4126 ffe8ad".split(" ").map(hex => {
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

  const left = layer(18, 15, 73, `
....................................................4C44CCC
..................................................441112293CD
..................................................42112203335
.................................................402112209449D
.................................................C00112003443566667
..............................................6684001122934435AAAAB66
..........................................8888CCCC001100934435DEEFEEB6
.......................................8884C4C21140011209344355667FBBG6
....................................888444022120040011009344355FBG66GGG7
..................................884442120933334C001100934445BBBBBB7GGH
................................84442112934CCCCCCC001100934435BBBBBGHG8G7
..............................8441111934CDDDDD555C001120944435FBBBGGG788H
............................8441110034CDDD5555EEE4001100934435BFBBGB8H86H
...........................441110934CDD555EEEEEFFC001100934435BBBBGG8H86H
.........................84111094CCCC55EEEEEFFFFFC00110093C435BBBGGG8H86H
........................44110944CC555EEEEFFFFFFFBC001100944435BBBGGG8H86H
......................84111934CC55FEEEEFFFFFBBBFFC002209944435BBBGGG8H66H
.....................44110944C55FEEEEFFFFFBBBBBBB400120094C445BGGGGG8H66H
....................411103CCC5FEEEEFFFFFFBBFBBBBB4001100944445GGGGG8H666H
...................4112934C55FEEEFFFFFFBBBBBBBBBBC002109944C45GGGG88H67H
.................8411094CC5FEEEFFFCFFFBFFBBBBBBBBC00110934CC45CD88HH667H
................4411094C55FEEEFFF10DFBBBBBBBBBCCCC90210034CC4535HH6767H
...............4111294C5FFEEEFFFFC95BBBBBBB4C4022C90220934CC45C566677H
..............411109445FFEEFFFFFBD55BBBB444211299C09229934CC45C5677HH
.............411103445FFEEFFFFFFFBBBBB44111109334C99229934CC45C5HHH
.............41103445FEEEFFFFFFBBBBB441112203CCCDD99229934CC455
............41103345FFEEFFFFFBBBBB441112293CDD5DDDC9229934CC5
...........41109345FFEEFFFFFFBBBB411120944CDDD5555D520934CC55
..........41109345FFEEFFFFBFFBB44112294CCCCD55......D555555
.........42109445FFEEFFFFFFBBB411120344CC555
.........4109445FFEEEFFFFFBBB4111294C4C55
........4219445FFFEE1CCBBBBB4111234CCC5
.......4229345FFFEEFC05BBB441110444C55
.......4103445FFEEFFD95FB41111044CC5
......4229445FFFEEFFF5BBB4111944C55
......4104C5EFFEEFFFBBBB4111944C5
.....4023445FFFEEFFFFFB4111944C5
.....4194C5EFFEEFFFFBB421104445
.C...419445EFFEEFFFBBB41223345
.C444C2345FFFEEFFFBBB42123345H
.41123C44CEFFEEFFFBB421204345
.C10901110444CCFFFBB41223345
.41922222111119C44C42129445H
.429902222220002209CCCC3345
.4299021200222222921119CCCCD
.42902222002009922222202135
.C29022200020999902222223C5
.42022220002693902220093CC5
.42022200888F6660220034CCD5
.41222208EEEFFFG72003CCCCD5
.C1222006EAAFBBGH294CCCCD55
.41222008EEAFBBGH34CCCCDD55
.4122006BFFFFBBG8HCCCCCD55
.41220936FBBBBG8H44CCCCDD5
.C1209346BBBBGG8H4CCCCCDD5
.C1034347GGGG886H4CCCCDDD5
.C9344444HHH8HHH44CCCDDDC5
CD534444CCC4H3344CCCDDDDC5
..CD553CCCC33344CCCCDDDDC5
..C109D5CCC3334444CDDDDC5
..C20935D55944444CCCDCC457
..C0093DBBBD554CCCCCDC445D
...C1099DBBBEE554CDDCC4455
...C10935FBBEEBB555CCC4459D
...C2093DBBBEEBBBBB5559453D7
...C00939DBBBEBBBBBBC955539D
....C09935BBBEEBBBBBD9339993D
....D0094DGBBEEBBBBBBD399933D7
.....C1939DFBBEEBBBBBGC993343D
.....C2993DBBBEEBBBBBBD9333334D
.....C99939DBBBEEBBBBBBD3333344D
......C9393DGBBEEBBBBBBGD3934444D
......D99939CGBBEEBBBBGBGC344C443CD
.......C93993DBBEEBB14DBBD4CC443020D
.......C939935GGBEEBC95BBGD544439990CC
........D39939DBGBEED55BBBGBD444339210D
.........C93999DGGEEEGGBBBBGBD433390099CD
.........D933333DGGEEBBBBBBBGGD3439099023CCD
..........D333333DGGEEBBBBGBBGGD599339390223CD
...........D333334DGGEEBGBBGGBGBGD9333344444444C4C4C
............D333344DBGEEBGGGGBBGGGD54442111111112220C4C
.............C334444DGEEEGBGBBBGGGG41112211222009902113DCCCCCCD
.............D3444443DGGEEGGGBBGBGG4190211222209990229451112204D667
..............D44C4433DGGEEGGGGGG194100111222009902294CD000994D5AAF67
...............DCDC4339DGGEEEGGGG04200211222209902203443D334CDD5EFEEB7
................D5443399CCGEEEGGG3419021122200990203444C54CDDD5567FFBG7
.................7D4339210DGEEEGGGC2902220220990203444CD5CDD5555G867GG87
...................D3399909CDGEEEG42022200200990934444CD5555558G8888788H
....................D33399219DGEEEC2022200009909334CCCCD5GGG8GGG8888H868H
.....................D59999993CDGE42022200099933344CCCCD5GGGGGG888868H67H
......................7D93399023CDC122200009994334CCCCDD5G8G88GGG8886H67H
........................D5993330034122000099933344CCCCDC58GGGGG888886H67H
.........................HD3443330412200009393334CCCCDCC588G888888667H77H
...........................D54CC33C1200009393334CCCCCDC45888888888867H77H
............................7D54CCC1000009344344CCCCDCC45888888888666H77H
..............................7D54C10000934C434CCCCCDC445EE8888888667H7HH
................................H5C1000994C434CCCCCDDC445CD686668667HH7HH
..................................C290994DC434CCCCDDDC4C504DCD666677HHHH
..................................C99994CC434CCCCDDDC44C5490045677HHHHHH
...................................C294CCC434CCCCD5DC4C5CCCCCD5HHH77HHH
...................................C03CCC434CCCCDDDD44C5DD555556677HHH
...................................D3CDC4434CCCCDDDCCCD55555556777HHH
....................................D554444CDDDD55DC555HHHHHHHHHHHH
.......................................D555555555555
`);

  const right = layer(70, 15, 73, `
.............4C44CCC
...........441122093CD
...........42112203335
..........422112203449D
......8888C001122034335
....88A444244C1229344358886
...8AA41111103D20934435444C6886
..8AA4112289390D09344352129444C686
.8AA421188F86903D9344353990111044C866
.8AA4118FEFBB793593444543390001110C4C86
8AA4218EEEFFBG743D344454CC49990002119C4C6
8AAC116EAAFBBGH4C544435D55D93339990921194C6
8AE4126EEEFFBGH4C544445EEEED55D934399992104C6
8AEC126EFFFBBGH4C534435FFFEEEEED5D9333999229CC
8AC216BBFFFBBG8HDC54445FFFFFFEEEEEDD3443999023C6
6AEC106FFFFBG8HD5534435FFFFFFFFFEEEED5D33393333CC
6AEC106FBBBBG8HDD534435FFFFFFFFFFFEEEEBDD34433003D6
8EFC006BBBBGG8HDD54C445FFFFFFFFFFFFFEEEEBDD3344443CC
6FFD997GGGGGG6HDC544445BFFFFBFFFFFFFFBEEEEBD4CC44909D
.6FBC937G8G86HD55944C45BBBFBFBFFFFFBFBBBEEEBD54444339D
.6BGD344HH6HHD5D5344445BBBBBBFFFFBBBF93FBBEEEBD4CC3399D6
..6GGD4334HDD5559344445444CBBBBBBFFF9104BBBEEEBD5433900CC
...7G6D34CCDD550934C445111044CBBBBBB399DFBBFEEEBBD3399110D
....7H8D55C55520934CC452121119CCCBBBB4DBBBBBBBEEBBD3900000D
......7HHC599229934CC450009002110CCBBBBBBFBBBBBEEBBD9900099D
..........D99229934CC45993399900229CCBBBBBBBBBBBEEEBD9999935
...........C9229934CC5593443399990023CCBBBBBBBBBBEEBGD999939D
...........D520334CC55.D55D333339999003DBBBBBBBBBBEEGBD993993D
.............5555555.......D534433333343CCBBBBBBBBBEEBBD999333D
.............................D553444343929DBBBBBBBBBEEBBD333333D
................................D534C443999DBBBBBBBBEEEGGD333345
..................................D4CC433900CBBBBB1CCEEGGGD39343D
...................................D544439000CCBBBC95BEEGGGC34333D
.....................................D443900119DBBD55BBEEBGD333345
......................................D599900935GBBBBBBEEGGGD39343D
........................................D9999939DBBBBBBBEEGGGC33345
.........................................D9993933DBBBBBBEEGGGD39343D
..........................................D9939333DBBBBBBEEGG8C334C5
...........................................D9933435BBBBBBEEGG8D334C5...C
...........................................7C934343DBBBBBBEEG8GC234CCC4D
............................................D3333333DBBBGBEEGGG44C411135
.............................................D3933345BBGBB4C4440111129C5
.............................................7C333344D4444111222222224C5
..............................................D39344C4111110922222204CC5
.............................................CC4441111122222220212234CC5
..............................................4221122222222099021294CCC5
..............................................C202222222220990211944C4C5
..............................................420211222220096021044CCCC5
..............................................C2021222220888F88734444CD5
..............................................C1022202228EAEFFBG74C4CCD5
..............................................C2020000008EAAFBBGHCCCCCD5
..............................................C9200099098FEAFFBGHCCCCDD5
...............................................C10000096BFFFBBBG8HCCCDD5
...............................................C120000996FFBBBB8HCCCDDD5
...............................................C100000936BBBBGG8HDCDDCC5
...............................................C1000099C6GGGG886HDDDDDC5
...............................................C1000094DDHHH8HHHDDD5DCC5
...............................................C000993DDC444HDCDDD55DC555
...............................................C99993CDCC444CDDCD555555
................................................C2993DDC444CCDDDD559445
...............................................6C109CDCC44CDDD555C294C5
...............................................CC194DDC44CC555886C234C5
...............................................CC24DDDC4455EE886C023C5
..............................................C0C0D5DC555GGEE886C29445
.............................................6C2CC5555GGGGGEE886C29445
.............................................C00D55D5BGGGG8E888C023CC5
............................................C9094DCC5GGGGGEE886C294C5
...........................................6C293DDD5BGGGG8EE886C23CC5
...........................................C009CDD5GGGGGGEE886C003C5
..........................................C009CDDC5GGGGGGEE886C294C5
.........................................C0094DDD5GGGGGGEE886C023CC5
........................................40093DD55GGGGGGGEE866C294C5
......................................CC2094D555GGGCGGGEE8864023CC5
.....................................401294555D5GG10DGGEE88C0034C5
...................................CC2209455555GGGC95GEE886C294CC5
..................................C01209CDD55BGGGGD55EE886C003CD5
................................CC22003DDD55GBGGGGGGEEE86C003CD5
.............................CCC21209CDD555GGGGGGG88EE86C0034DC5
...........................CC2112093CDD555GGGGGGGG8EE88C003CDD5
....................4444444444C4C3CDDDD5GGGGGGGGGGEE86C003CDD5
.................4442111111112220CCCD55GGGGGGGG8GEE88C0094D55
..........C4CCCC41122212222209902113DGGGGGGGGGG8EEE8C0094D55
......686C211122419021122220990022945GBGGGGGGGGEE86C00945DD5
....68EAAC1000094100111222209902294C514DGGGGG8EE88C003C5555
...8EAAEEC199334200211222209902293443D05GGG8EEE88C004C5555
..8AAEE88C934CC419021222200990203444C595GG8EEE8CC003C5555
.6EAE66BBD53CDD42902222220990203444CD55GG8EEE8C0123CD55H
.8AE8BBBBBGD555429022000009900344CCCD5GGEEE8CC2294CD55
6EEE6BBBBBBBBBB42022200009999334CCCCD5EEEE8C01234D555
6AF8BBBBBBBBBBBC2222000099933344CCCCD5EE8CC2294CD555
6AF6BBBBBBBBBBBC122200009994334CCCCDD58CC01234DDD5H
6AF6BGBBBBBBBBG412200009993334CCCCCDC5C01293CDD55
6AF6BBBBBBBGBGGC12200009993334CCCCDCC51293CDDD5H
6AF6BBGGBGGGGGGC12000093934344CCCCDC4593CDDD55
6AF6GGGBGGGGGGG41200009344344CCCCDDC45CDDD55H
6FB7GGGGGGGGGGGC10000934C434CCCCCDC445DD55H
7BBB6GGGG8GGGG4C1000994C434CCCCCDDC44555H
.6BB7G88888CC42C299934DC444CCCDDDD44C5H
.7BGG7H886C2112C99994DC434CCCCDD5C44C5
..7GG88HHHC19934C294CCC444CCCCD5DC4C5
...7G88667D34CCDC03CCC444CCCCDDDD44C5
....7H86777D5555D3CDC4434CCCCDDDCCCD5
......7HHHHHHHHHHD554444CDDDD5DDC555
....................D555555555555
`);

  const jaw = layer(51, 76, 59, `
CC444444444444444444444444444444444CCCCCCCCC4CCC444CCCCCCC5
.411111111122221111111111111111111111222222111111111111135
.4121122000999002221111122222222200009999990222211222003C5
.4122222000990002211111222222222200099999900222212220034C5
.C122220009990022211112222222222200099999900222112220344C5
.412IIJKJKKKKJKKKKKKKKKKJKKKKKKKKKKKKKKKKKKKKKKKKIKKKII4C5
.4122KLLLLLJJJJJJJJJJJJJLJLJJJJJJJJJJKKKKKKKKKKKKIKIIIC4C5
.4120KJJJJJJJJJKKJKKJJJJJJJJJJJJJJJJJKKKIIIIIIIIIIIIIICCC5
.4100KJJJJJJJJJKJKJJJJJJJLLJJJJJJJJJJKJKKKIIIIIIIIIIII44C5
.C009IJJJJJJJJKJJJJJLJJJLJJJJJLJJJJJJJKKKKKIIIIIIIIIIIC4C5
..C109KJJJJJJJJJJJLLJLLLLLJJJLLJJJJJJJJJKKKKIIIIIIIIII4CC5
..C109KJJJJJJJJJLJLLLLLLLLLLLJJJJJJJJJJJKKKKKIIIIIIIIC44C5
..4109KJJJJKJJJLLLLLLLLLLLLLLLJLJLLJJJJJJJKKKKIIIIIIICCCC5
..4299IJKJJJJLLLLLLLLLLLLLLLLLLJJJJJJJJJJJJKKKKIIIIIICCCD5
..42999IJJJJLJJLLLLLLLLLLLLLLLLLJJLJLJJJJJJJKKKKIIIIICCCD5
..42999KJJJJJLLLLLLLLLLLLLLLLLLLLLJJJJJJJJJKKKKKIIIIICCD5
..42999KKJLLLLLLLLLLLLLLLLLLLLLLLLLJLJJJJJJJKKKKKIIICCCC5
..49339IJJJJLLLLLLLLLLLLLLLLLLLLJLLLJJJJJJJJKKKKKIII4CCC5
..C33399KLLLLLLLLLLLLLLLLLLLLLLLJLJJJJJJJJJJKKKKKIIICCCD5
...C0990KLJLLLLLLLLLLLLLLLLLLLLLLLLLJJJJJJJJKKKKKKIICCCD5
...42900KLLJLLLLLLLLLLLLLLLLLLLLLLLJLJJJJJJJJKKKKIIICCCD5
...C2000IJLLLLLLLLLLLLLLLLLLLLLLLLLLJJJJJJJJKKKKKKIICCCD5
...C20022KLLLLLLLLLLLLLLLLLLLLLLJLLJJJJJJJJJKKKKKIICCCCD5
...C20022KLLLLLLLLLLLLLLLLLLLLLLLLJLJJJJJJJJKKKKKIICCCCD5
...C20222KLLLLLLLLLLLLLLLLLLLLLJLLLJJJJJJJJJJKKKKIICCCDD5
...C10022IJJLLLLLLLLLLLLLLLLLLLLJLLJJJJJJJJKKKKKKIICCCDD5
...4200222KLLLLLLLLLLLLLLLLLJJLLJJLLJJJJJJJKJKKKKIICDDDD5
...D900020KLJLLLLLLLLLLLLLLLLLLJJLJJJJJJJKJKKKKKIIDDDDD55
....C12222KJLLLLLLLLLLLLLLLLLJJJJJJJJJJJJJJKKKKKIIDDDDD55
....C12222ILLLLLLLLLLLLLLJLJJLLLJJJJJJJJJJKKKKKKIIDDDD55
....C122222KLLLLLJJJLLLLJLLJJJJLJJJJJJJJKJKJKKKKIICDDDD5
....C122220KLJJLJLJLJLLLLLLJJJJJJJJJJJJJJKJKKKKKIICDDDD5
....C122200KLJJJLJLLJLLLLJJLJJJJJJJJJJJJKKKKKKIIIIDDDDD5
....C122200IJJJJJLJLLJLLLJJJJJJJJJJJJJJKKKKKKKIIICDDDDD5
....C1220000ILJJJJJLLLLJJJJJJJJJJJJJJJKJKKKKKKKIICDDDCC5
....C1220000KLMJJJJJJLLJJJJJJNJJJJJJJJJKKKKMKKIIIDDDCCC5
....C2009999IJOJJJJJJJPPPNNPPQNNPNPNNKKKKKKMIIKIIDDDCCC5
....D0099999IJMOJJJJPPQQRRRQQQQQQQQSTNUKKKKMOKIIIDDCCCC5
.....C9999999VWXOJPPRRRRYRRRQQQQQSSSSTTNUKVWXOIIDDCCCCC5
.....C9999999VWXZPQQQRRYYYYRQQQQSQSSSSTTTUMWXOIIDDCCC445
......C99999VWXXaOSQQQRRYRRRQQQQSSSSSSTTTVWXXaOIDDDCC445
......D99999VWXXabOQQQQQQQQQQQSQSSSSTSTTTVWXXabO5DDC4445
.......C200VWXXaabMZQQQQQQQQSSSSSSSSTTTTMWXXaabMZDDCC445
.......C244MaaXabVZSSQQQSQQSSSSSSSSTTTTPMXXXabVZ35DCC445
.......D94MOZXaabVZSSSSSSSSSSSSSSSSTTTTMZZaaabVZC5CCCC5
........C4293OZabZTTSSSSSSSSSSTSTTTTTPPNC4OZabZCD5CCC5
........D434432OZZUcTTTTTTSTTTTTTPTPPNN42129ZZZD55CC5
.........DD4399000CCccTPPTPPPTPPPNNNN4C1293CCDD5DCC5
.........D3D33900219CCcccccccNcccccc411294CDD55DCC5
..........C2D599999219D3IIIIIcIIIIC41293CCD55DDCD5
..........C34CD94399999CD3IIIIIII411294DDD55DDDD5
..........D54DCD533333003D4IIIIC41103CDD5555DDD5
............D5CCCD34434443CD4C411194DDD5555DDD5
..............D54CD54CC43020C11103CDD555555D55
................5533D54439921103CDDD5D5555D55
..................D593D34300094DDD55DD555555
....................D53D59934CDD55DDDD55555
......................D53D3CDDD5DDDD555555
........................5555555CDDDD555
..........................D54CDDD555
............................55555
`);

  const lion = layer(34, 46, 93, `
.........................................................C
........................................................CD
........................C............C................440D..........C
.................4CC44440C...........CC..............42099C........41C44C44C
..........4444444111111194C.........4114C..........44209935.......4111111119C4444CD
..........41111111222C09343CD.......41112CC.......42200933D.....4411112C22021122235
..........411122244442CCCD929C.....41111222CCC..44200009933D...421144442CC4D00094D5
..........41222441112022034C90CC..411111222240C4222000093935.442144111222203CC93CC5
..........412241112222009333C110D.C111112224099C220000093333D01141111222009333DCCC5
..........4114211122220093333D209411111122409999C000009993345204211122200093333DCCD
.........411420111222J00934439D994111111240900999D0000993334D0422211222J00934449D39D
.........414002211LLLdJJJ344393D411111114009096999D2009933334D000211LJLdJJJ344499D35
.........C1C0002LLdddedefJK439341111111400000069999CC09933334D0022LLdddddefJJ4493545
.........41C000LddddddeeffgK494211111140000008F700999D99333444D00LddddddeeffgK433545
.........414000LdedeeeeefgLI442211111400000006F7009999C99334344CDLdeddeeeffgLI49353D
........C1C9000Jeeeddeeffg4422222111400000008EFB7999999C333334444CDeedeeeffgLI493453D
.........D9C09Jfeeeeeeffg4220202211400000068EFFFB6799999D3333333343CCeeeffggLJI34545
..........CC000Jeeeeeff4400000222140000066FFFBFBBG8HH9999D34344433343CCfffgLJI49355
..........CC999Jffeff4400000022224000000007HBBBBGHH9999999CD34343333399CDfgLJI43455
...........D990KfffCC000000000024000000000007BBGH00099999933D343344349999CDLJI4345
...........DD990KIff40090000002400000000000006GHD900999999333D3344343999933CD5C455
............CD9022IIC09900000040000000000000478HD0909999933333D34433399993335CC55
............C9D02209C0090000040000000000000042H03D0099999933334D4334399993345D545
.............C1D5294444444444C4C00000000000412093D0099999993344C4CC4CCCCD3345545
.............C100540C09001121119CC0000000004120934D099999994C2222211093453345435
............41104C02D5559343993303CC000000411209345999999C4210344334455553345390D
..........44114402222C09D55534443910CD0000C11209344D999441123CCD4555593333345CD00CC
........4411142102299409900KD54C300229CD0C211209344594421194D5C55I4443333344503D229CD
.......41112422922433C09990CJKD599099003C42110094444D21123CD555KI544493333452439D9023D
.....441122422322C4444090994KJJJD9333390C90110094CC511204DDD5JJKI54443333345C2399D9933CD
...44111222C1422CC455C09990CKggggD3343333C01100944C5229CDD55ggLJI54443333345DC2995933023CD
.CC111122242422555502C99900CJgggggD4CC44442110094CC504CD5D5gLLJKI54443333345559239D399939CD5
..C000000C232250990C4D99999CKgghhij554C44C01100944C54CD555jiiiJKI4444333334500D5233D444CDD5
...D999994322999904022C090049Khkljjjm5C44401100944C5CD55ljjjmopI5444433334450094D245CDDD55
....D99943229933442002C009049JikkWjjnn534401100944C5D55mkWjjnnqI544C43333445C34CCD23DDD55
.....D9432299334212220C099949inmjjjjjoh5540120934CC555nmjjjjjohq54CC433334503C4CCCD24DD5
......DC53999C41222333C090049KinnjjjohqKIC9120934CC5KLinnjjjohqI5CC44933345243CCCCCC555
......C53999421222C443C099049KpoojjjhiqKID9120934C59ILpnojjjhiqI5444433334522010DCCCD5D
........C199C1032DD444C9999C9IIpqqjqqqKI99C120934C593KLpqqjqqqII5CC44333345C23935CCD5
........410041425D5555C9999C9999IIqJCKII99C120K94C533IJKCKqII4C54C44C33334544233544C5
.......4110423D25521144C099C93944CC40C4C4DJKKJfKKJK44C4404C44DC5CC4CC333345D52933D444D
.......C120C2D20022C402C099C444200000KKKKJsdeeeeeLJKKKII000009CCCCCCC33334533323354445
......41120C35200042100C09940022200000KgeeeeefggLJJJJJI0009999993DCCC33345D3332C4544C4D
.....4212049C2994412922C094000212220000KgfdefgggLJKKII200099999933DCC334593CCC4243D4444D
.....41220C422441122290C940002111122000ILfefgggLJKIKII2000000999934DC34522203DC224534CC5
....411220C524411223443C4000022111220000KgefgLLLJKIII220009999993334D345332290CC25544CC4D
...421220C5D411102CCC43CC000002222200009IIegLLLLJIIII2000000999993345454CCC29119DCDDCC433D
...C122935DDC109425DC44C400000000000009999IIgJJJKII0000000999999333455CCDDD290945CD5DC4435
..412034CCDDC19C2D55555C9909000r00009r99999CIIIII000000r09999r993334C5555553233C5CDDDCC439D
.422944CCDDDC13C25099334C0909999999909999393C99999909999999999333344534444CD293C5CDDDDD4339D
.C94CCCCDDDDC0452009933CC999999999099999993349999099009999993933334C534444CC2C345DD55DDC4445
CD5555555555C9C520999334D399999999r999939333C3399999999999r93333344453344CCC2D335555555555555
............C35120999934CD3999999999399333444D39939999999333333444C5993444CC2DC45
............C4522009993CD5D3333393333333334444D333399933333333444459033344CCC2DC5
............CDC2200993CCDDMD44433333334444CC45CD34433333333434CC45Z9933344CCC25D5
............C5C200993CCCDDMWD5544444444CCC555D55D554444444C4CC555VZ333344CCCC25D5
............D.C120094DDCD5VWXXaD5555C5555539999993355555C55555XXabZ333334C44CC5.D
............5C112094DDDCDMaXXXabZ...5..D55593333335555..5...MWXXabMZ33444444444D5
.............C12004DDDDCD5MXXXabZ..........D555555..........MXXXbVZ334444CC444C5
.............C1004DDDDDDD5OaXXabZ...........................OXXabVZ33344CCCCCCD5
.............C103CDDCDDD555MXXbZ.............................MXabZ5934444CCCCCD5
............C123CDDDDD5555.MXaaZ.............................MXabZ.D5554CDCCCCC4D
............C13CDDD555......MXbZ.............................MabZ......D554CDDCC5
............C3C5555.........OabZ.............................OabZ.........5555CD5
............D55..............OZ...............................OZ..............D55
.............................OZ...............................MZ
..............................Z...............................Z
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
    const t = frame % 60;
    const roar=pulse(t,5,14,39,49),open=pulse(t,14,25,32,39);
    place(left,0,0,.15*open,80,27);place(right,0,0,-.15*open,80,27);
    place(jaw,0,round(11*roar));
    place(lion,0,-round(7*roar));
    if(t>=45&&t<54){
     const r=2*(5-abs(49-t));
     glint(48,93,r);glint(112,93,r);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lionbangle_hi;
},
function(){
const chawanmushi_hi = (() => {
  // 銀杏の茶わん蒸し　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "161441 e0ecfc 263a95 64beff 429dfb 2876df 2754be c2d3e9 9fddff 202567 f8fcff a4afd1 8984a6 635476 3e3652 5d597d 23203b 423858 b3c8dd 97a5c2 ffffff 777d9e dbe7f2 e6ffff f4fffa b56b46 d48e55 21643b a6e958 d5f97a 7bce43 50ae3c 102636 965040 32883c fff5d7 ffe8b8 ffd895 124337 efb76d dd476a b73558 fff6e8 ffd6d0 ff8e9f ffaeb7 862050 9c1831 fffff4 dc5115 420f2b fff4bf f66385 c52633 a95520 ffda76 541842 fc5046 ce771e ffdc66 ffbb39 ff795b e8363b fff29a eca02b 843728 1c714d be3619 ffffe3 ffc438 ff9720 6c3343 98222a f87817 64182a ffaa85 532136 213f74 152248 8be4fc bbf6ff 63c9f2 39a7e5 2683c6 275c99 edffff".split(" ").map(hex => {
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

  const cup = layer(15, 64, 107, `
.....................................................C
.....................................BBBBBBBBCBCCCBBBKCBCCBCCBCBCBBBBC
...............................BBBCBBKKKKKKKKKKKKKKKKKKKKKKKKKKAKAAA11CCBCCC
..........................BCBBBKKKKKKKKKKKKKKKKKKKKKKKAKKAKAAAAAAA1111111117CCBBC
......................BBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAAAAAAAAAA11117777711177CCCC
...................BBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAKLAKAAAAAAAAAA1111117777777771717CCC
................BBBKKKKKKKKKKKKKKKKKKLLLFLLLLLFLLLLLLOLLLLLFLFLLFLFFLH177777777777777717CBD
..............BBKKKKKKKKKKKKKKKLLLLFLOKKKOOOOOOOOOOOKMOOOOOOOOOOOOMMMIFLFFFF777777777777777CD
............BBKKKKKKKKKKKKLLLLLOKOOOOOOOOOOOOOOOOOOOOOOMOMOMMMMMMMMMMIMMMMMIFFFLF777777777711CD
..........BBAKKKKKKAAKLLLLOOOOOOOOOOOOOOOOOOOOOOOOOOOOOMMOOMMMMMMMMMMMMMMIIIMMMIIFFFF7777771111CC
........BBKAKKKKAAALLLOOOOOMOOOOOOOOOOOOOOOOOOOOMOOOOOMMOOMMMMMMMMMMMIIMIIIIIIIIIIIIJFFF777111111CD
.......BAKKKKKAAALLOOOMMMMOOOOOOOOOOOOOOOOOOOOOMMOOMOOMMMMMMMMMMMMMMIMMIIIIIIIIIIIIJJIJJFFB11111117D
......BAAKKKAAALLMOMMMOMMMMMOOOOMMOOOOOOMOOOOOOOOMMOMMMMMMMMMMMMMMMMMMMIIIIIIIIIIJIJJJJJJLFF11111171D
.....BAKKKAAALLOOMMMMMMOMMOMMMOOOOMOOOOOMOMOOOOMMMOOOMMMOMMMMMMMMMMMIMMMIIIIIIIIIIIJJJJJJJLLFF1117177D
....BAKKKAALLMMMMMMMMMMMMMMMMMMOOOOOOOOMMOOOMOOMMMOOOMMMMMMMMMMMMMMMMIMIIIIIIIIIIJJJJJJJJJLLLLFH771777D
...BAKKKAALMMMMMMMMMMMMMMMMMMOMMOMOOOOOMMOOOOOOOMOOMOMMMMMMMMMMMMMMMMIIIIIIIIIIIIJIJJJJJLLLLLLLLH177777D
...BKKK1ALMMMMMMMMMMMMMMMMOOMMMMOOOOMMOOOOOOMOOOMMMMOOMMMMMMMMMMMMMMMIMIIIIIIIIIIJJJJJJJJLLLLLLLLH77777E
..BAKK11LMIMMMMMMMMMMMMMMMMMMMOMMMOOOOOMMMOOOMOMMOMMMMMMMMMMMMMMMMMMMIIIIIIIIIIIIJJJJJJJJJLLLLLFFFH77777D
..CKK11FMIIIMMMMMMMMMMMMMMMMMMMOOMMMOMMMMOMMOOOMMMMMMMMMMMMMMMMMMMMIIIIIIIIIIIIIJJJJJJJJJLLLLLLLFFFH77BBE
.6BKK1AFMIIMMIMMMMMMMMMMMMMMMMOOMMMMMOOMMMMMMOOMMMMMMMMMMMMMMMMMMMIIIIIIIIIIIIIJJIJJJJJLLLLLLLLFFFHG7B7BE9
.C1KK11FMIIMMMMIMMMMMMMMMMMMMMMMOMMMOOOMMMMMMMMMOMMMMMMMMMMMMMMMIMIIIIIIIIIIIIIJJJJJJJJJJLLLLFFFFFHG7BBBBE
.2CK11FIIIIIIIIMIMIIMIMIMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMIIIMIIIIIIIIIIIIIJJJJJJJJJJJJLLLLLLFFFFFFFHGBBBE0
24CKK11FIIIIIIIIIIIIIIIIIIIMIIMMMIIIMIIIMMMMIIIIIMIIIIIIIIIIIIIIIIIJIJJJJJJJJJJJLLJLLLLLFLFFFFFFFFHG7BBCE90
.2DKK11FJIIIIIIIIIIIIIIIIIIIIIMMIIIMMMIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJJJJJJJJJJLLLLLLLLLLFFFFFFFFFFHGBBBCE0
.65KK11HJJJIIIIIIIIIIIIIIIIIIIIIIIIIIMMIIIIIMIMIIIIIIIIIIIIIIIIIIIJIJJJJJJJJJJJLLLLLLLFFFFFFFFFFHHHGBBBE90
.95CKK17HJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIMIIMIIIIIIIIIIIIIIIIIIIIJIIJJJJJJJJJJJJLLLLLLLLLFFFFFFFFHHGBBBBE90
..24KKK11HIJJJIIIIIIIIIIIIIIIIIIIIIIIMIIIIIIIIIIIIIIIIIIIIIIIIIIJIIJJJJJJJJJJLJLLLLLLLLFFFFFFFFFHGBBBBE90
..955KKK11HJJIIIJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJIJJJJJJJJJJLJLLLLLLLLLFFFFFFHHGBBBBE990
..C945KKK11HGIJIIIIIIIIIIIIIIIIIIIIIIMIIIIIIIIIIIIIIIIIIIIIIIIJJIJJJJJJJJJJJJJLLLLLLLLFFFFFFHHGG7BBBE990E
..CA944KKK711HGIJIIIIIIIIIIIIIIIIIIIIMIIIIIIIIIIIIIIIIIIIIIIJIIIJJJJJJJJJJJJLJLLLLLLLLFLFFHHGG7BBBBE990CE
..C1A945DKKK111HHIJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJIJIIJJJJJJJJJJJJLLLLLLLLLLFFFGG777BBEE990CDE
..C11A9044KKKK111GGIJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJIIJJIJJJJJJJJJJLJLLLLLLLFFFGGC77BBEE2900CCDE
...BAA1A9554KKKK111HGGIJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIJJIJIJJJJJJJJJJJLLJLLLLFLFFGGGCCCBBEE2990CCCCDE
...B5A1AA90454KKKKK111HGGGIJJJJIIIIIIIIIIIIIIIIIIIIIIIIIIIJJJJIJJJJJJJJJJJLJLLLLFGGGGCCCCCCEE22200BCCCCDE
...BA111AAA99455KKK1771AAAHGGGGIJJJJJIIIIIIIIIIIIIIIIIIIIJIJIIJJJJJJJJLLLLLLGGGGGCCCCCCCEEE22200BCBCCCDE
...B141AAAAAA900454DEE1111AKKKKHGGGGGIIJJJJJJJJJJJJJJIJJJJJJJJJJJJJJJJGGGGGGCCCCCDCCCEEE222000BBBBCCCCDE
...C1611111AAAAA904555DEEEAAKKKKKKKKAHGGGGGGGGGGGGGGGJGGGGGGGGGGGGGGGGBBCCCCCCCCCEEEE2222007BBBBBCCCCCDE
....CA41A1AAAAAAAA90004555DEEEEKKKAAAAAA1111111111111G11177177777777BBCCCCCCEEEEE666600007BBBBBBCBC2CCDE
....BA5A1AAAAAAAAAAAAA900045454DEEEEEK11117177717777717777777B77BBBBCCEEEEEE6666600001777BBBBBBBB229CCDE
....B16A11A62AAAAAAAAAAAKK90004545455EEEEEEEEEEEEEEEE7EEEEEEEEEEEEEEEE666666600001177177BBBBBBBB2350CDE
....C11A11A23662AAAAAAAKAAAAKK00000004555545555545555E5555555555556656000000011111111177BBBBBBBB2460CDE
.....CA51A1A2N83669AAAAAAAAAKKKKAKKAK000000000000000040000000000000000A11111111111117772BBBBBBB2350CCDE
.....B1611112333840AAAAAAAAKAAKAAKKAKKKKAKKKAKKKAKAKK0AAAAAAAAAAAAAAAAAA1111111116626229BBBBBBB2460CCDE
.....C1111112334350AAAAAAAAAA66662AKKKKKAKKKAAAKAAAAAAAAAAAAAAAAAAAAA1A1111111666NN88350BBBBBBB2460CDE
......CA5111A2844449AAAAAAAAK6NNN36666669KAKAAKAKAAAA6666666622669AAAAA1A111112NN884450BBBBBBB2450CCCE
......C161A1A2844450AAAAAAAAA238888888840AAKAKAAAAAAA6NNNNNNN88840AAAAAA1111116N3444450BBBBBBB2460CCDE
......C121A112334460AAAAAAAAAA28333344460AKKAKAAAAAAA6N33333444450AAAAAA111116N84444460BBBBBBB24606CCE
.......CA1A1A2434460AAAAAAAAAA68344444460KKKAKAAAAAAA6N33333444460AAAA11111112N84444560BBBBBBB2560CCE
.......B1111A1234460AAAAAAAAAA28444444460AKAAAAAAAAAA2N33444444460A1A111111772844444660BBBBBB24605CCE
.......C1111112344559AAAAAAAAA28344444460KAAKAAAAAAAA6834344444460AA11A111777284444460BBBBBBB95002CCE
........CA22A12455560AAAAAAAAA28444444460AAAAAAKAAAAA6843444444460AAA11117777284444460BBBBBBB90CCCDE
........C112629056660AAAAAAAAA23344444460AAAAAAAAAAAA684444444466011111777777684444620BBBBBBBBCC5CCE
........D1163391000601AAAAAAAA243444445601A1AAA1AAAA1684444444462011117777777684446620BBBBB9BCCC2CE
.........C124391A1A900AAAAAAAAA23444445559AA1111111A168444444452011117777777684666220BBB2229BBBCCCE
.........C1124011A11AA2AAAAAA1A24666655660111A11111112844444555601117777777724600000B2668350CBC5CDE
..........C16401A11AAA266662AAA900005622201AAA11111112466666222201117777777790077B7B72383520CCC2CE
..........C1244911A1AA68NN83262AAAAA000000A11A111111190000000000011117162669777777BBB235520CBCCCCE
...........C24401A11A12383838401AA111A111166666626626911111111111666666NN849777BB7BBB635620CCCCDE
...........D12401111A1A28334450AAA1111AA116NNNNN888840111111111116NNN8N835607777777B2835220BCC5CE
............C24491A1AA1683444549111111A1116N3334444460111111111112833444460777B7777B234520BBCC2E
............C95401A11AA28444455011111111116N33334444601111111171168334444607777777BB235520BCBCCE
.............C2501111A1633444460111111111128344444446011111111111683444446077777BBBB235620CCC6E
.............D9091A1111243444460111111A111684344444460111111111112844444460777777BBB235620CCCCE
...........62.C1991111A1234444601111111111633444444460111111177176844444460777777BB234690BBBCE29
...........236211011111A28444460111111111123344444446011111111111684444466077777B7B242220BCC2249
...........2NNN9111111A124554560111111111112344445556011111111776884444462077777BBB96000BCC68830
............99NN26211A119056666591111A11111234444555201111117111283444556077777BBBB90BBB6228800
..............998832621111900056011111111112344555552011111171772844662260777777BBBBB22234400
................9098332222111190011111111112466662222011111111172466620000777777B2222444000
.................D1909333326262111111111111900000000001111171777900000777777622224445000CE
..................D111900955555222622622111111111111111111117177171222222222556660000BBCE
..................BC1111119000005566666622222226222222222222222292266666662000000BBBBBCEE
.................C1D111111111111900000000956666666666666666666666000000000077BB7BBBBBCEBBE
..................C7C177111111111111111111000000000000000000000001777777777777BB7BBCCEBBE
..................DDDEEE177111111111111111111111111111111111771177777777777B7BBBBBCEEECEE
...................FD777EEE117171111111111111111111111111111117777777777777BBBBEEEEBBBEG
...................HIDEE177DEEEE117171111111111111111111711717777777777BBBBEEEE7BBBEEEHG
....................HJJIDEE17771DEEEE1117717111111111111711117777777BBBEEEECCCC7EEEFHHG
.....................HGIJIIDEEE111AAKEEEEEEE1177177777777777777EEEEEEEECDCCCEEEEFFHHGG
.......................HGIJJJIIDEEEEEKKKKAA1DEEEEEEEEEEEEEEEEEEBBCCCCCEEEEEELLFFFFGG
.........................HGGGIJJIIIIIDEEEEEEEEEEEEEEE7EEEEEEEEEEEEEEEEJLLLLFFFGGGG
.............................GGGIJJJJIIIIIIIIIIIIIIIIEIIIIIIJJJJJJJJJLLLLFFGGG
................................HGGGGGIIJJJJJJJJIJIJJIJJJJJJJJJJLLLLLGGGGGG
......................................HGGGGGGGGGGGGGGJGGGGGGGGGGGGGGG
.....................................................G
`);

  const custard = layer(22, 66, 93, `
.....................................YYYYc
....................................YSSSUW
...................................YTSSSUVc
..................................YTSSSSUUVc
..................................YTSSSUUUVW
..................................RTSSSSUUVW..P
..............................QQQQRSSSTUUUVWPQQQPQPQPPPQPPPQQQX
........................YYYYYYRQQYSSSSTSUUVWQQZQQQQQQQQQQQQQQQPPPQPQP
...................QPQQYSSSSSSSRRRSSSSTUUVVWZYYYRYYYYRaZaaaaaabPQQQQQPPQPP
...............QQQQQQQYSSSSSSSSSUYUSSSTUUVYYRSSSSSUUUVcaaaaaabaaaaaaabPPQQPPPP
............QPQdQQZZZZYSSSSSSSSSUcUSSUTUUYYSTSSSSUUUUVWaaaaaaeeeffbbbbbbbbdQQPPPP
..........QQQQQZZZaZaZRSSSSSSSSSSURSUUTUYSTSSSSSUSUUUVYWaaaeegZhhifbbabbbbbbbdPPPPX
........QdQQZZZaaaZZZZcUSSSSTTTSUURUUUTYSSSSSSSSTUUUUVWaaaehggZZjjikbabbbbbbbbbbdQQlP
......QQQaaZaaaaZaZZZZmRUSSSSSTTTUcUUUTYSSSSSTTTTUUUVVWaanehhghZZiikbbbbbbbbbbbbblloQXP
....QQQaZaaaaaZZZZZZZZZcUUSUUUUUTTTRUVYSUSSTTTSUUUUVVYWanpehjhjjjZiqkabbbbbbbbblrrrodQPPP
...QaQaaaaaaaZaaZZZZZsZmcUVUUUUUVVVcVVRSTTTUUUUUUUUVYWaantfjjjjjiiiqubbbbbbbbllvvrloddQPPX
..QbQaaaaaaaaaZZawsswxswwcWVVUVVVVVYcWTTUUUUUUUUUVYYWaanyyfjijjiiiqubabbbbbrrzvv++loddddPPX
.QbQaaaaaaaaaaaawx---xxxx*/cWVYYYRRRcW::VVUUVVVVVYWWaaa;yyfiqiiiiqeuabbbbbrzzzvv++loddddQXPX
.QbQaaaaaaaaaaaw-(((((xx))*/ZcWWWWWWWa::::VYYYWWWWaaaaae;[[kuqqqeuufbnbbbrzzvvvv++loddQdQXP]
.QPbbaaaaaaaaasx((((((()))**/ZZaZaZZaaaa::::WWaaaaaaaaaf![%[[kuuu@!ifyn;;_zzzvvv+roodQQQQdX]
PdbPaabaaaaaaawxx(((((xx))**&ZaaaZaaaaawww:::wssaaaaaaaki!@%nnn@@u%!ikyy[!zzvvv++oddddQQd]QX]
.PbPbbbaabaaas))xxxxxxx)))*ww&aaaaaaaaw----x:::*saaaaaaafii@@@@qeun@iik[[%!vvv++oddddQQdd]P]
.PddPbbbbaaaaas))x))x)))***w&aaaaaaaaw-(((((x::::/aaaaabkuqqqeeeu%n@iqu[[%@vvv+odddQQQdQ]PX]
.XdbbXbbbbbabb/*)))))))****w&aaaaaaawx(((((((x)::::aabaab!kuuuuu%n@ZiquZ[%@vv+oddQQQbKK]PPX]
..XdddXbdbbbbba/*)))))***ws&aaaaaaaasxx(((((x)))*::bbbbbbb!%%%nnn@@iiqu[Zn@v+oddQQdKKK]PPX]
...XdQdXXdddbbbb/*w*w*wwws&aababbaas))xxxxxxx))***s&bbbbbbb!@@@@@iiiqu%%%n@roQQQdKKK]]PXX]
....X]dQdXXXdddbb/&&&w&&&&bbbbbbbbbbs)xx)))))))**w&bbbbbbbdbddkiqqqeu%%nn@rrodKKK]]]PPX]]
......X]ddddP]]dddbbb&bbbbbbbbbbbbbb/))))))))***ws&bddddbddddddkuuuu@n@@@KKKKK]]]PPPX]]
........XXdQdddX]Xdddddddbbbbbbbbbbbb/)))))****ww&bbbdddddddddddddQQKKKKKKQ]]]PPPXX]]
..........]]QQQdddX]X]XdddddddddKKdddd/*ww**wwss&ddddddddddKKKKKKKKKdQ]]]]]QQPPXX]]
............X]]QQQQddddX]]X]]]dQQKKKKKKKKKKKKKKKKKKKKKKKKKKKddd]]]]]]]PQQPPPXX]]]
...............X]]]QQQQQQddddQX]]]]]]]]]]]]&]]Q]]]]]]]]]]]]]]]]QQQQPQPPXXX]]]]
...................X]]]]QQQQQQQQQQQQdQQQQQdQQdXQQQQQQQQQQQQQQPQPPPPXX]]]]]
........................X]]]]]QQPPPPPQPPPPPPPPQPPPPPPPPPPPPPPPP]]]]]]
..............................X]]]]]]]]]]]]]]]P]]]]]]]]]]]]]]]]
..............................................]
`);

  const lid = layer(12, 50, 113, `
........................................................>
................................................<><><>><#<<>><>>?
.............................................<<<||||||##B###,,~~^><?
..........................................<<<#||7BBBBBBBKBBBBBBBC^^^>>?
.........................................<###BB7KKKKKKKKAKKKKAAA1BBC^^~?
.......................................><,,,KKKKKKKKKKKKKKKAAAAA1A17C<~~>?
.......................................<,,BKKKKKKKKKKKKKKKKKAAAAA1117BC~^=
......................................<,~,BAKKKKKKKKKKKKKAAAAAAAA11177D~^^?
......................................<,,B1AAAAAKKKAKKAAAAAAAAA1111177BD^^?
.....................................>~~~,C1AAAAAAAAAAAAAAAA111111177BE^^^<=
..................................7BBB>~~~DD1AAAAAAAAAAAA1AA11117777BEE^^<=BBBC
.............................7BBBBKKKK>~~~~~C117A11A1111111117777BBCE>^^^<=AAA1BBBBC
.........................7BB7KKKKKAAAAK>~^~~~DED177777777777BBBBBEEE>>^^<=A11A1A1AA1BBBC
......................B7BAKKKAKAAAAAKKK?=~~~~,##DEEEEEEEBEEEEEEEE>>>>>^<==1AA11111111111BCC
...................BBBAKKAAAKKKKKKK,,,,63?~^^~,#|#,,~~~~E~~^^^<>>>>>>>^=9,,,,AAA11111111117BBC
.................B7AAKAAAKKAKK,,,,,,KKK233?K=,,###,~~~~~~^~^^^<>>?>>===60AAAA,,,,,,11111111117CC
...............BBAKAAAAAAA,,,,,KKKKKKKK2343K3===|#,~~~^^~^^^<<>>>===55560AAAAAAA11,,,,,111111177BC
.............B7AKAAAAK,,,,,KKKKKKKKKKKK2344K3388?=33333333333333=66655560AAAAAA11AAA1A1,,,,1111777BC
............7KAAAAA,,,,KKKKKKKKKKKKKKKK2444K3338NN833434=4445666626655560AAAAAAAAAA1111111,,,1171777C
..........BBKAAAA,,,KAAKKKKKKKKKKKKKKKK2344K3338NN83344444455666222255560AAAAAAAAAAAA11111111,,,77777BC
.........7AAAAA,,,KAAKKKKKKKKKKKKKKKKK62444K4433N88334444445566226225566029AAAAAAAAA11111111111,,,7777BC
........7AAAAA,,AKKAAKKKKKKKKKKKKKKKK632544K44438N83444444455662222256620449AAAAAAAA1111111111117,,7777BD
......BBAAAA,,,AAAKKAKKKKKKKKKKKKKKK23332444443388834444445566222222556044459AA11AA111111111111117,,777BBDD
.....BABAAA,,AAAAAAAKKAAKKKKKKKKKKKK23332554444388834444445556222222566044550AAAAA111111111111177177,77B7DBD
....BA7AAAA,AAAAAAAAKAKKAKKKKKAKKKL2444449055544883445555556622292296006555660HAAAA11A111111111777777,77BBDCD
...BAABA1AA,AAAAAAAKAKAAAKKKKKKKKLMM24444449003333300000000333333000022255560LFH11111111111117117777777BBBECCD
..BA11BAAAAAAAAAAAAAAAKAKKAAKKAKKLMI9444444438NNN8333333333355566222266255660FFG11111111111111177777777BBBECCCD
..BA1B11AAAAAAAAAAAAAAAAAAKKKKAAFIIII9454444338NN834444444445556622262225660LFFHG1111111111111777777777BBBCECCE
.BA111BA11AAAAAAAAAAAAAAAAAAAAAAAFIIII904554338N883444444445555662222222600FFFHG11111111111117777777777BBBECCCCD
.CA111B1162AAAAAAAAAAAAAAAKAAAAAKHJJIIII9004438N8834444444455566222222000LFFFHHG1111111111177717777777629BECCCDE
.BA111C12332AAAAAAAAAAAAAAAAAAAAAAHGIJIIIII900888344454445555662222000LLLLFFHGG111111111171777777777B2440CECCCDE
C111111C1289A1AAAAAAAAAAAAAAAAAAAAAAHGIJJIIIII900000000050000000000LLLLLFFFGG111111111117717777777B7B630CECCCCCDE
.C11111C12NN211AAAAAAAAAAAAAAAAAAAAAAAHGGIJJIIIIIIIIIIII0IIIJIJJJJJJLLFFGGG111111111111771777777777B6N80CECDD22E
.B662111D19NN2AA1A1AA1AAAAAAAAAAAAAAAAAAAHGGGIIJIIIJIIJJIJJJJJJJJJLLGGGG11111111111117717777777777B6880CECCC640E
2D2332111C793322111A1A1A1AAAAAAAAAAAAAAAAAAAAHGGGGGGGGGGJGGGGGGGGGGG111111111111117177777777777BB22340CECCD6440E0
.2C2882111DD90332211A11A1A1A1AA1A1AA1AAAAAA1AAA11A1AA1AAG11111111111111111111111177177777777777224400EECCC6330E0
.2D19NN21111D79933221111111111AAAAAAAA1A111AAAAAA1A1AA1111111111111111111111171777777777777B7224400CECCCC6880DE0
.95D19NN21771DD799332221111111111AA111AA11111111111111111111111111111111117171177777777BB72224400CEECCCC6880DE90
..24D7988221111DE199344229111111111111111111111111111111111111111111171711777777777777722255500CEECCCC62330DE90
..945D19983221111DD79095552262111111111111111111111111111111111711777777777777777772222566000CEECCCC264400DE990
...945DE19333291111DED79096566222622111111111111117177111171777777777777777772222226666000CEEEBCBC223440DEE990
....9555DE909332621111DEE79009955666222222221777117717111777777777777622222226662600000CEEEBBBB22244000EE9290
.....95554DD1993342221111DEED77900005566556692222222222222222222222296666666600000CCEEEEBBBB22244500DEE22990
......904554DE190944426211111DEEEE7B90000000044444444445454445555555000000000CCEEEEE7BBBB222555000CEE229900
........904554DEE19095552226911111DEEEED7BBBB90000000000000000000000CCCCCEEEEEE7B77722222666000CEEE222900
..........9045444DE179099556626229111111DEEEEEEEEEEEEEEECEEEEEEEEEEEEEEEE7777772222266660000CCEE2229200
............9045544EEEE179000555662262222221111111111111E1111771711771222222229666660000CCEEEE6222200
..............900454444DEEE170000095565666692222222222222222222222222266666666000000BBEEEE666622000
.................9045554444DEEEE1770000000000444445444544544545445550000000000BBBEEEEE6666222200
...................9000455544444DEEEEEE1117770000000000000000000000077777BEEEEEEE6566666220000
.......................9000445544444444EEEEEEEEEEEEEEEEE7EEEEEEEEEEEEEEEEE5555555666660000
...........................90000455555444444444444444444E44454455454555555665666600000
................................9000000445445555554555554555555555555556650000000
.......................................00000000000000000500000000000000000
........................................................0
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
    const t = frame % 72;
    const phase=(t+26)%72,rise=pulse(phase,5,21,45,63),wobble=sin(phase*pi/4)*pulse(phase,11,20,27,49);
    place(cup);
    place(custard,0,0,0,68,96,1-.025*wobble,1+.12*wobble);
    place(lid,round(20*rise),-round(36*rise),-.26*rise,68,81);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return chawanmushi_hi;
},
function(){
const seadome_hi = (() => {
  // 海底のドーム基地　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "97a5c2 777d9e 423858 5d597d ffffff f4fffa dbe7f2 23203b a4afd1 8984a6 b3c8dd f8fcff e0ecfc c2d3e9 3e3652 ffdc66 8be4fc 39a7e5 2683c6 213f74 a3502a 652d2b 271226 863e29 e2984c f5bf71 c17136 275c99 63c9f2 152248 ffc438 451d2b eca02b ce771e 9a4126 bbf6ff be592a fdbd62 ef9b43 db7a2e 481929 a95520 0e7d8e 0b5b73 62e4d2 ffffe3 843728 159fa6 532136 31c2be 10415a 72302b 0f223e 202c4b 101124 526b90 171c37 394f75 edffff 2b3b60 fff29a ffd98b c52633 fc5046 9c1831 ff795b ffaa85 6f1232 f87817 ff9720 fff4bf e8363b dc5115 ffda76 420f2b 9fc3dd e4faff 2754be 708daf 64beff 263a95 9fddff 429dfb 202567 e6ffff 2876df 161441".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-*/:;()[]!%@_&?=,#~^<>|{";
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

  const tubes = layer(11, 86, 139, `
......3.............................................................................................................................1
.....153...........................................................................................................................152
....146A2.........................................................................................................................15562
....15667.........................................................................................................................34667
...1456602.......................................................................................................................1456A02
...1456A02.......................................................................................................................1455602
..14456A01211111111111111111111111111111111111111111111311113111113113131113111111313133133333111131131331133333113311333333313314456A012
..34456601788888888888888888888888888888888889888898888898888888988898889888989898989889889888998889999998889989988888999988989934456A017
..34466A037BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBCBBBBBCBBBCBBBCBBCCBCCCCCCCBCCCCCCCBCCCCCCCCCCCCCCCCC14466A017
..14456A017BBBBBBBBBBBBBBBBBBBBBBBCBBBBBCBBCBBBBBBCCCBBCCCBBBBCCCCBCCBCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC34456A037
..14456A017BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBBCCBBBBBCBBBBBCBBCCBCCBBCBCCCCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC14456A012
.154456A01124BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBCCBCBBCBBBBCBBBCBBCCCBCCBCCCCCCCCCCCCCCCCCCCCC154456A0102
.154456A011744444B44BB4BBB4444BBB4BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBCBBBBBCCBBCCCBBBCC154456A0117
.164466A0137444444444444444444444444444444444444444B4444BB4B4B4BB4B4444444B4BBBB4BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB154456A0117
.154456A0137444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444B354456A0137
.354456A11374444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444154456A0117
.354466A01374444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444154456A0117
.164456A01374444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444BBB364466A0117
.364466A01174444444444444444444444444444444444444444444444444444444444BB444444BB444BBBBB44B4BB4BBBBB4BBBBBBBBBBBBBBBBBBBBBBBCCC364466A0137
.354456A0137444444444444444444444444444B4BB4B44B4BB444B4B44444BBBBBBB4B4BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCC364466A0137
.354466A0137444B4B44444444B4B444B44B444B4444BBB4B4B4B4B44BBBBBB4BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCC364456A0137
.364466A1117BBBB4BB444BBB4BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBCBCBBBCCBBBBBCCCBBBBCCCCCCCCCC364466A1137
.164456A0137B4BBB4BBBBBBBBBBBBBBBBBBBBBBBBBBBBCBBCBBBBCCBCBBCBCBBCCBCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC154466A0137
3A64466A11117BBBBBBBBBBBBBCCCCCCCBCCBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDCCCDCCCCCCDCCDCCCCDDCDDDCCCCC3A64466A03117
.36446AA1337BBBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCDCDCDDCCDDCCDCCCDDDCDDDCDDDDCDDCDDDDDDDDDDDDDDDDDDD36546AA1337
.354466A1137BCBCCCCCDCCCCCCCDCCCCCCCDDCDDDDCDCDCDCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD8DDDD365466A1337
.364466A1137CCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD8DD8DDD88DD8888D88D8D888D8888D88D8D88888888888888888888888888888888888888364466A1137
.35446AA1137DDDD88D88D88DD88888D8888D888888888888888888888888888888888888888888888888888888888888989888888888998889898889989988354466A1137
.35446AA1337DD8888888888888888888888888888888888888888888888888889988888888988999889898999899999999999999989999999999999999999936446AA1137
.36546AA13378888888888888888888888888888888888888888888888888889888888889889999988998899999989899999999999999999999999999999999365466A1337
.36546601337888888888888888888888888888888888888888888888888888888888888889888889889899999989899999998999999999999999999999999916446AA1337
.36546A01137888888888888888888888888888888888888888888888888888888888888888898998898988898989898888999989999989999999999999999936546AA1337
.16446AA1137CCCCCCCCCCCCCCCCCCCCCCCCDCCCDCDCDDCCCCDCCCDCDDCDCCDDDDDCDDDDDDDDDDDCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD165466A1337
.365466A1337DCCDCDDCCDCDCCCCCDDCDDDDDDDCCCDDCDDCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD8DDDD836446AA1337
.36546AA1337DDDDDCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD8DD88888DDDD8D8888D8D8D888DD88D888DD8888888888888883A546AA1337
.2A546A01337888888888D8888888888888888888888888888888888888888888888888888888888888988898888888999999998899998999999899999999992A546A01337
..3456AA137EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE3456A0137
..3456A0137AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0AA0A0AAAA0AA0A0A0A00000A00000000000A000000000000000000000000000000000000000000000000003456AA137
..3456A0137AAAAAA0A0AAA0AAA0AAAA0AAA0A000000000AA00A0A00000A000000000000000000000000000000000000000000000000000000000000000000013456A0137
..3556A013700A0AA000A000000000000000000000000000000000000000000000000000000000000000000000000000011100110001110011101110111101103556A0137
..255AA0127000000000000000000000000000000000000000000000000000001000000000011110000001011110011111111110111111111111111111111111255AA0137
...256A0371111111111111111111111111111111111111111111111111111111111111111111111311113133113111111313313333333333333333333333333325AA037
...256A03777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777256A037
....26A07.........................................................................................................................3AA07
....2AA07.........................................................................................................................2AA07
.....207...........................................................................................................................207
......7.............................................................................................................................7
`);

  const glass = layer(33, 35, 95, `
........................................IRIIRRIIIRIIIIRR
...................................IIIIIwZZZZZZZZZZZZZZGIIIRR
................................IIIwwwZIIIIIIIHIIHIIIIIRGGGGSRIR
.............................IIIwwwHIIIZZZZZZZZZGGGGZZGGIIIIIGSHRIR
...........................IIwwwIIHZZZZZGGZZGGGGZZZZZZZZZZGGGIIISSHRR
.........................IIwwIIIZZZZZGGGZZZZZZZZGGGGGGGGGGZZZZZSIRHHHRJ
.......................IIwwIHZZZZZGZZZZZZZZZZZZZZGGZZGGGGGGGGGZZZZIRHHHRR
.....................IIwwHHZZZGZGZZZZZZZZZZZZZZZGZGZZGGGGGGGGGGGSZZZIIHHHR
....................IwwwIZZZZZZZZZZZZZZZZZZZZZZZZZGZGGGGGGGGGGGGGGSZZZIRHIRJ
..................IIwZHHZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGGGGGGGGGGGGGGZZSRHHHJ
.................IZwZIZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGGZZGGGGGGGGGGGZZSIRHHJ
................IZZHIZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGZGZGGGGGGGGGGGGSGZZSRHHRR
...............IZZHZZGZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGZZGGGGZGGGGGGGGSGSZZSRHHHR
..............IZZHZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGGGGGGGGGGGSGSZZSRHHIR
.............IZGHZZGZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZGGGGGGGGGGGGSSZZSRHISJ
............IZGHZZZZZZ4444ZZZZZZZZZZZZZZZZZZZXXfZZZZZZZZZZGGZGZGGGGGGGGGGSSSZZSRHSJ
...........IZGHZZZZZ444444ZZZZZZZZZZZZZZZZZZXjjFkZZZZZZZZGZZZZGGGGGGGGGGGSSSSZZSRSSJ
..........IZGHZZGZ44444444ZZZZZZZZZZZZZZZZZXjUWWUfZZZZZZZZZZZZGGGGGGGGGGGGGGSSZSSRSSJ
.........IGGGIZZZ444444444ZZZZZZZZZZZZZZZZXjUXmUUUffZZZZZZZZGGZGGGGGGGGGGSGSSSSZSHRSSJ
.........IZGHZGZ444444444ZZZZZZZZZZZZZZZZXjUXm+kWUFWkZZZZZZZGZGGGGGGGGGGGGSSSSSZZSJSST
........IZGHZZZ444444444ZZZZZZZZZZZZwZZZXjUXm+-*kWWWWfZZZZZZZZGGGGGGGGGGGSGGGSSSZZSRSSR
.......IGGHZGGZ44444444ZZZZZZZZZZZZZZZZXjUXm+/--*kXXXXkZZZZZZZZGGGGGGGGGGGSSSGSSSZSHRSSJ
.......IZGIZZZZ444444ZZZZZZZZZZZZwZZZZXjUfm+//---*kXXXXfZZZZZGGGZGGGGGGGGGGGSSSSSZZHJSSJ
......IGGHZGZZ44444ZZZZZZZZZZZZZwZZZZXjUXm+//////-*kXXXWkZZZZZZGGGGGGGGGGGGGGSSSSSZSHRHSJ
......IGGIZGG4444ZZZZZZZZZZZZwZZZZZXXjUfm+://///-//*kmWWUkGZGZGGGGGGGGGGGGSGGSSSSSSZHJSHT
.....IGGIZGZ4444ZZZZZZZZZZZZwwZZZwXjjWXm+//********/;(kWUFkZGZZGGGGGGGGGGGGGGGGSSSSZZHJHHJ
.....IZGHZZZ444ZZZZZZZZZZZZwZZZZZXjyWXm+////////////-;)kUUFkGZGGGGGGGGGGGGGGGSSSSSSSZHJHHT
....IGGHZZZ4444ZZZZZZZZZZZZwZZwZXjyXXm+///////////////;)kUUFkZZZZGGGGGGGGGGSGSGSSSSSZZHJHHJ
....RGGIZZZ444ZZZZZZZZZZZZZZZZZXjyXfm+//////////////--/*[kUUUkGGGGGGGGGGGGSGSGSSSSSSHZHJHHT
....IGGHZZ444ZZZZZZZZZZZZZZZZZXjyXXm+://////////////-/--**kUUUfkGGGGGGGGGGGSSSSSSSSSHZZHRHT
...IGGIZGZ444ZZZZZZZZZZZZZZZZXjyXfm+/////////////////-----;kWUFWkGGGGGGGGGGGSSSSSSSSSHZIJHHJ
...RGSIZZ4444ZZZZZZZZZZZZZZZXjyXXm+///******************---;kWWWWkGGGGGGGGSGGSSSSSSSHHHHJHIT
...IGSIZZ444ZZZZZZZZZZZZZZZXjyXfm+//////////////-//-/-------;kWWWWkGGGGGGGSGGGSSSSSSSSHHHJIT
..IGGHZGG444ZZZZZZZZZZZZZZXjyXfm+/////////-/-/////-/---------;kXWWWkGGGGGGSGSSSSSSSSSHHHIJHHJ
..RGGIZG444ZZZZZZZZZZZZZZXjyXfm+/-//////--/-------------------;kXXXWkGGGGSGSGSSSSSSSSHHHITHIT
..IGSIZZ444ZZZZZZZZZZZZZXjyXfm+///--/-///---/-----------------];mmXXWkGGGGGSGSSSSSSSSHSHITIIT
..RGSIZG444ZZZZZZZZZZZZXjyXfm+/--//--/--/-----------------]]]]]];(kXXXkGGGGSGSSSSSSSSHHHIJHIT
.IGSHZGG444ZZZZZZZZZZZXjyXfm+/---****************************]]]];!kXXXkGGGGSSSSSSSSSHHHHHJIIJ
.RGSIGG444ZZZZZZZZZZZXjyXfm+/--------------------------]]]]]]]]]]]*;kXXXkGSSGSSSSSSSSHHHHITHIT
.IGSIZG444ZZZZZZZZZZXjUXXm*--------------------]]]-]]-]]]]]]]]]+]+++;kXXWkSSSSSSSSSHHHHHHIJHIT
.RSSIZG444GGZZZZZZZXjUfmm+-]-]]]-]---]]-----]]]]]]]]]]]]]]]]++++++++*;kXWWfkSSSSSSSSSHHHHIJHIT
.ISSIGG444ZZZZGZZZXjUfm[+]]]]]]]]-]]]]]]]]]]]]]]]]]]]]]]]+++++++++++**;kWUFUkSSSSSHSSHHHHIJIIT
.RSSIZG444GZZZZZZXjUfm%+++]]]]]]]]]]]]]]]]]]]]]]]]]]]]+]+++++++++****;;;kWUUUkSSSSHSHHHHHIJHIT
.IGSIGG44GGZGGZZXjUfm%*+++*+****************************************;;;;;kUUUUkSSSHHSHHHHITIIT
.RSSIG444GGZGGGXjUfm[*+++++*++++++++]++]]+]+]++]+++++++++********;;;;;;@@;mUUWWkSSSHHHHHHIJIIT
.IGHGG444GGGGGXjUfm%+++************+*+++*+++*++************;;;;@@@@@@@@@@@@kWWXXkSHHHHZHIIJHIT
.IGIGS444GGGZXjWfm(*;@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@mmXXXkHSHHZHIHIRIT
IGSIGS444GGGfNNNLNNNNLLNNNNNNLLNNNNLNNLLNLNNNLNLNLLLLLNLLLNLNNLNLLLLNLNLLLLLLNLLLVkHHHZIIIRJHHT
RSSISS444GGGfNOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOQOOQOOOOOOOOQQQQQOQQOQQQQQQQQQQQQQQMmHHHZHIIRJIIT
RSSISSSGZGGGkVMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMmHHZHHIIRJIIT
RSSISSSSZGGGGGGGGGGZGZGZXFUUFUFFFFFFFFyFFFyFFFFFFFFFFFFFUUUUWWWazbzzbccdYeSSSSSSHHHHHZHHIIRTIIT
ISSISSSGZGGGGGGGGGGGGGZZXFUUUFFFFFFFFFFyyyyyFFFFFFFFFFUFUUUUWWXYzbbzbccdYeSSSSSSHHHHHZHIIIRJIIT
RSSISSSSZGGGGGGGGGGGGGGGfFUUUFNNNNNLLNNNLLLFFFFFFFFFFUFUUUWWWXXabbbbbccdYeSSSSSHHHHHHZIIIRRJIRT
ISSISSSSZGSGGGGGGGGGGGGGfFUUFNOPIIIIIIRRQQNVFFFFFFFKNNNNNLLWWXXYbbbzbccdYeSHSHHHHHHHHZHIIIRJIIT
ISSISSSSZGSGGGGGGGGGGGGGfFUUUNOISGZ44GHIJKLMFFFFFLNOPOOOOOQLVXXabbzbbcddYeSSSHHHHHHHHZIIIRRJIRT
RSSISHSSZSGGGGGGGGGGGGGGfUUUFLORGG44GSS4TNLMUUUFUNOQOOOQOQQKVWXYbbbzbcdaYeSSHHHHHHHHZZIIRRRTIIT
RSSISHHHZSGGSGGGGGGGGGGGfUUUULOIG44ZGS44TNLMUUUUKPOPOOOOPOOQQVXabbbbbcdaYeHSHHHHHHHIZIIRRRRTIRT
ISSISHHSZSSSGGSGGGGGGGGIXUUUULOR44GGG44ITNLMUUUUNOOOOOOOOQQKNVXYbbbbbcdaYeSHHHHHHHIIZIRRRRRJIRT
RGSISHHHZSSSSSSGGGGGIIIGXUUUULOIGGSGS4HITNVMUUUUNPOPPOOOQQQQNMXabbbbbcddYeRHHHHHHHIIZIRRRRRTIIT
RSSISHHHZSSSSSGGGIIIZZZGXUUUUNOISSSS44HRTNVMUUUULOQQQQQQKKKNLMXYbbbbbcdaYeSRRJHHHIIIZRRRRRJTIIT
ISSISHHHHHSSSSSIIZZZGGZZfUUUULOIHHH44HIITNVMUUUUNOPOOOOQQQKQNMXYbbbbccdaYeSGGSRRHIIIZRRRRRJTIRT
RSSISHHHHHHSSIIZZGGGggggfUUUULQJIRI4RRRJTLVMUUUUNQQQQKQKKNKNNVXYbbbbbcdaYehGGGSSRJIZZRRRRRRTIIT
RSSISHHHHHHIIZZZZghgiiiifUUUULQQJTTTTTTTNLVMUUUUNOOQOQQQKjXkLMXYbbbbbcddYelhghSGGSRZRRRRRRJTIRT
RSSISHHHHIIwZZgggiiiiiiifUUUUVKKKKQQKKKNNLVMUUUUNOQOOOQOQfFmNMXabcbbccdaYelnllhhhGGZRJRRRRRTIRT
RSSISHHHIwZZggiiiniiiiiifUUUUUVMMMMMMMMMMMMUUUUUNOQQQQKKKkmmLMXYbbbbccdaYellllllghoZSGJRRRJTIIT
RSSISHHIZZggiinniiiiiiiifUUUUUUUUUUUUUUUUUUUUUUULOOOOOQQQQKNNMXabbbbccdapellllllggghoSSJRRJTIRT
ISSISHIwZgninnnnniiiiiiifUUUUUUUUUUUUUUUUUUUUUUUNOQQQKKQKNKNLMXYbbbbccdapellllllglgggoSSJRJTIRT
RSSIHIwZgnnnnniniiiiiiiifUUUUUWWWUUUUUUUUUUUUUUUNOQQQQKKKKNKLMXYcbbcccdaYellllllglggggoSSTJTIRT
RSHRJIwgnnnnnniiiiiiiiiifUUUWWWWWUUUUUUUUUUUUUUUNKKKKNNNLNLLLMXYcccccddaYellllllgggggggoSTJJIRT
RSSSIwZgnnnnnnniiiniiiiifUUWWWUWUUUUUUUUUUUUUUUUVKQKKKNKNNNNLMXYcccccdaYYellllllgggggghqSSJTIRT
RHSSIZhlnnnnnnniininniiifUWWWWUUUUUUUUUUUUUUUUUUULNNKNNNLNLLMXXYcccdddeeeellllllgggggghoqSTIIRT
JHHSRZZhnnnnnnnninniiinifWXWWWWWWWWWWWWWWUWWWWWWWLMNNNLNLLLMMXfYcddeeemllllllllgggggghhqSHTIIRT
.JHRGZZolnlnnnnnnnnninnikmmmmmmmmmmmmmmmmmmmmmmmmmmMMMMMMMMmmmmpeeemmmmllllglgggggggghhqSSHTRT
.3RSRZGGolnlnnnnnnnnnnnnnnnnnninnnnnnnnnnnnnnnnnnnnnnnnnnnlllnnlllllllllllllggggggghhhqHSHTRT7
..RSRGGGGollllnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnlllnllllllllllggggggggggghhoqSSHHTIT
..3RJGGGGGoqllllnnlnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnlnllllllllllllllgggggggggghohqqSHHHHTT7
..1RHRGGGGGGoqlglllllnnnnnnnllnnnnnnnnnnnnnllnlllnnlllllllllllllgggggggggggghhhhoqqHHHHHITRT7
..3AJJGGSGSGSGoqqlglllllllllllllllnlnlllllllllllllllllllllllglgglggggggggghhooqqqHHHHHHHITT37
..3AAJJSGGSSSSSSSoqqlgggglllllllllllllllllllllllllllllglggggggggggggghhhhhhqqqHHHHHHHHHITT137
...3AAJJSSSSSSSSSSSSoqqqqgggggglllgllglllllggllggllgggggggggggghhhhhhoqqqqqHHHHHHHIHHHITT117
...2A0ARJSHSSSSSSSSSSSSSHqqqqqqggggggghgghgggggggghghhhhhhhhhhhhqqqqqqHHHHIHHIHIHHIHIITT1117
....2AAJSJTSHHSHSSHHHSHHHHHHHHHoqqqqqqqqqqqqqqqhqqqqqqqqqqqqqqqqIIIIIHIHIIIIIIIIIIIITTIT137
.....3AAJTSJTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHqIHHIHHIHIIIIIIIHIIIIIIIIIIIIIIIIIITTITT017
.....3AA6AJSSJTHHHHHHHHHHHHHHHHHIHHHHIHHIIIIIHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIRRTTHIT06117
......2066AJSSSJTHIIH4444ZHHIIIIHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIRRIIIRRRTTRHIT06617
......r2A66AJSHSSJTTHI4444444ZIIIIIIIIIIIIIIIIIIIIIIIIIIIRRRRRIIIIRRRRRRRRRTTTRRRIT06617s
.......r20066TTSSSSSTTTIRR44444444IIIRIIIIIRRRIRRIIRRRRRRIRRRRRRRRRRRRRRTTTRRRRJTT66117s
.......rt27A66AJSHSSGGGJTTTIR44444444ZZRRRRRRRRRRRRRZZZZZZZZZZZZRJJJTTTTRRRRRRRT366177us
........uvt2A66AJTSHGGGGZZZJTTTTTIJ44RZZZZZZZZZZZZZZJJJJJJJJJJTTTTTTRRRRRRRJJTT36617rus
.........uvt27666AJTSSSGZZwZZZZZGTTTTTTTTTTTTTTJTTTTTTTTTTTTTTIIRRRRRRRRRRRTT366377rus
..........uttt27666ATTTGGGwZZwZGGGGSSSSSSSSSSSSTHSHHHSHHHHIIIIIIRRRRRJJJTTT366677rrus
...........utttt27666A6TTTZZZZZZGGGSSSSSSSSSSSSSSSSSSHHHHHHHIIIRIRRRRTTT3366677rrrus
............uttttt27666655JTTwZGGSGSSSSSSSSSSSSSSSSHHHHHHHIHIIIRRRTTT33366677xrrrus
.............utvtttt27666Xfk4TTTTTGSSSHHHHHHHHHHHHHHHHIIHIIIITTTTT3XXf66777xxxrurs
..............ustvttttt2XjFUk55566JTTTTTTTTTTTTTTTTTTTTTTTTTT11133XjFUk7xxxxrrrss
................usttttttfFUUm66666AAAAAAAAAAAAAA00A000000011116666fFUUmxxxxrrss
..................sstvttkUUWm77766666660A000000A000000006666666777kUUWmxxrrss
....................ustttmmmttttttt27776666666XXf66666666777vvvvvvvkmmxrrss
......................ustvvttttttttttttttttttXjFUkttttttvvvvvvvvvvxvxxxss
........................usstvvtttttttttttttttfFFUmttvtvvtvvvvvvvxxxxsss
...........................ssssttvvttttttttttkUUWmtvtvvvvvvvxxxxssss
...............................usssttvvvvvvvvvmmmvvvvvvvvvvxssss
...................................usssssssssssvssssssssssss
...............................................s
`);

  const off = layer(-8, -8, 17, `
........r
.....xrx_rxu
...xx&&_?_=vru
..x_&???,###vvu
..r_?~~~,,,^<xs
.x_?,~>~,,^^|<tu
.x=?~>>~,^^^|{vs
.x=?,>,,,^^^?{vs
rt#^^,,,^^^^|?{xs
.r=#,,^^^^^|?{vs
.rt?^^^^^^^|?{vs
.ut<|^^^||||#{xs
..r=<||?|??#{rs
..ut=<{{#{{{urs
...ss_tv{vxrss
.....ussvsss
........s
`);

  const on = layer(-8, -8, 17, `
........r
.....xrx_rxu
...xx&&_X_=vru
..x_&XXXFfffvvu
..r_XyyyFFFUkxs
.x_XFyjyFFUUWktu
.x=XyjjyFUUUWmvs
.x=XFjFFFUUUXmvs
rtfUUFFFUUUUWXmxs
.r=fFFUUUUUWXmvs
.rtXUUUUUUUWXmvs
.utkWUUUWWWWfmxs
..r=kWWXWXXfmrs
..ut=kmmfmmmurs
...ss_tvmvxrss
.....ussvsss
........s
`);

  const air = layer(-7, -7, 15, `
.......?
....?IIIIR#
...IIwwZZGIR
..IZ444ZGGGSJ
.?I44444ZGGST<
.#Hw444ZGGGSJ{
.RGZZZZZGGGSHJ
#^RZZZGGGGSHT?{
.#IGGGGGGGSHT{
.#RSSGGGSSHIT{
.<^JJSSHHHTT#{
..<,>JTTTT##{
...<>,|^|?#{
....<{{|{{{
.......{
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

  const {sin, round, min} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 60;
    place(tubes);place(glass);
    for(let j=0;j<4;j++){
     const x=[42,118,26,134][j],lit=pulse(t,j*6,5+j*6,32+j*6,39+j*6);
     place(lit>.5?on:off,x,109);
    }
    for(let i=0;i<3;i++){
     const f=((t+i*20)%60)/60,x=(i===1?38:119)+round(sin(12*f)*7),y=63-round(f*52);
     const s=(i===0?1:.7)*min(1,f*7,(1-f)*9);
     if(s>.16)place(air,x,y,0,0,0,s);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return seadome_hi;
},
function(){
const cattleyas_hi = (() => {
  // 温室のカトレア　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "1c714d 145041 a5efa0 66d888 0a1b2a 10363a 3ab570 249459 21643b 7bce43 a6e958 50ae3c 32883c 102636 124337 a360cb 612769 8442a2 e1bcfe f3d9ff d69ff6 b983e6 381948 fff4ff a81a56 c62b70 e4408d ffc1da f866a7 ff95c7 7c114a 490f39 ce771e ffdc66 dc5115 ffc438 eca02b 843728 98222a be3619 a95520 532136 64182a ffbb39 f87817 ff9720 fff29a ffffe3".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkl";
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

  const foliage = layer(12, 55, 134, `
....................................................001....................................................001
..................................................1022211..................................................034
..................................................0222234.................................................1264
.................................................022223335................................................1274
.................................................123223334................................................1374
.................................................022233364................................................1374
.................................................022233364................................................1374
.................................................122323364................................................1374
.................................................033233364................................................1374
.................................................133233365................................................1374
..................................................12323364................................................1274
..................................................022233335..............................................12604
..................................................023233364..............................................1274
..................................................122223364..............................................1374
..................................................122233364..............................................1674
..................................................022233664..............................................0374
..................................................122233665.............................................12674
..................................................123333364.............................................13704
..................................................023233364.............................................1604
..................................................023333364.............................................1374
..................................................133233364............................................12604
..................................................133333664............................................13714
...................................................12233364............................................1304
...................................................122233365..........................................13604
...................................................122336364..........................................13704
...................................................023233674..........................................16014
...................................................123333674.........................................03604
1..................................................123336674.........................................13714
.01001.............................................122333674.........................................13014...........................5
.1633600001........................................023336674........................................13604.......................01015
..136666666001.....................................023236674........................................13714..................0111000014
..06E666667667001..................................122236674.......................................136014..............0000777770554
..166858667766333001...............................033336674.......................................13714...........11107707000055514
...167858CE666633333001............................533336674......................................136014.......10006777000000555014
...1678559B8E336333333311...........................12333674......................................13714.....100666677700000855D0114
....066855BBB88E33333333301.........................123336665....................................126014..01166666677777788558D0014
....177EB55BB99B8E33333333315.......................022336674....................................12614.01336666666777888558ED00014
....17768B559999998E33333333301.....................123336674...................................133700033666666666788855588ED0014
.....166EBB5599999998E33333333315...................023336674...................................1211333636666666888B555888ED0114
.....5636EBB55999999998E33333333366.................023336674..................................01033336666666688BBB55C88EED70014
......1333E99559999999998E3333333666................023336674................................00333333333366688BBB555CCCC8D77704
......1333E999559999999999E3333336366...............123336674..............................0122333333363668899B555999CC8D777004
.......1333E9995599999999998E333366366..............123336674............................0032333333333688899BB55999BCC8D777704
.......5333389995599999999999E3333666665............023336674...........................022333333333338999BB5599BBBCCCD777704
........1333E999955999999999998E333636665...........123366774.........................00333333333333889BBB555BBBBBBCDD7777704
........13333E999955999999999999E336666666..........023336674.......................002333333333338899BB955BBBBBBBCD66766704
.........13333E9999559999999999BBE666666666.........163336774......................022333333333388999B9555BBBBBBBCD66667774
.........533333E9999559999999999BB8E66666666........163336674....................012333333333388AA999955BBBBBBBCCD66667774
..........533333E99999599999999B99BBE66666666.......163366674...................0223333333333899999955BBB9BBBBCDD666767774
...........133333D99999559999B99999BBE66666666......163366774..................02333333333388A9999955BBBBBBBBCD6666666774
...........5333333E99999559B9BBBBB99BBD66667666.....163336674................103333333333889966995599BBBBBBBDD6666666774
............5333333DB99B955B999BBBB99BBE66677775.....62366774...............0333333333338999669955B99B9BBBCD66666666774
.............1333333EBB99B555BBBBBBBB9BBE66777775....66336604..............033333333333899966955B9B9BBBBBBD66666666674
.............53333333D9B9BBB55BBBBBBBB9CCE6777774....16366604.............023333333338899666555999BBBBBBDD66666666674
..............53333333E99BBBB55BBBBBBCC99CD7777775...16336674............02333333333899966955BBBBBBBBBDD666666666674
...............13633636E99BBBB55BBBBBBCC9CCD7777775..163366775..........03333333338899966955BB9BBBBBBD6666666666674
...............133366633D99BBBBB55BBCCCCC9CCE7777005.163366704.........0333333333C999B665599BBBBBCBDD6666666666774
................5363366666D99BBBB55CCCCCCC9C8E700004.163367704........0363636366899B66655BBBBBBBBDD66666666666674
.................5663663666D99BCCCC55CCCCC998D7770005163367704.......0366336366899B66555BBBBBBBBD666666666666674
..................5666666666D99CCCCC55C8CC8998D700000563367704......033366636689BB6655BBBBBBCCDD666666666666674
...................56666666666DDCCCCC555C8889EED00000463367704.....036663666889B66655BBBBBCBDD6666666666666774
....................166666666666DDC88C855888E9EED0001163367704.....036666668BBB6655BBBBBCCDD66666666666666744
....................56666666666666DD88885558E99DD0001163367704....066666668BBB6655BBBBCCDD66666666666666674
.....................567666666667767DD8E8E55EE9DDD011165367704...166666668BCC6655BBBCCDD666666666666666774
......................5466667667777777DD8EEE55D9DDD11165466704...06666668BC6665CBBCCDD6666666666666666744
........................5666677767777777DDDDD5559DD11566467704..06776668CC6655CCCCDD6666666666666676774
.........................567777777777777700DDDD55DDD5556467704.06777778C86655CC8DD66666666666666667744
..........................56777777777777070000DDD55D5556467704.077777888665588DD66666666666666666744
...........................5777777777700000000011DD55556467704177777888955EDDD67666666666666766774
............................547777777000000000111155555646670417077788955DD7666666666766676667744
..............................570707000000001111555554564677007000788955D7677777666767677777744
...............................440000000001011155555555646770070008855D7777777666777777777744
.................................54000000011111555554446467700000ED557777777777777777777744
...................................54010111115555544545646001700ED55000777777777777770444
.....................................5411111555554554446406100000550100007077777707044
.......................................444544544554445564361000155000110000700000444
..........................................444544444444464671000501100111100000444
.............................................444454444464701010100110001111444
.................................................44444466111001011111111444
......................................................156151011111114444
......................................................13644111114444
......................................................1366754444
......................................................136660014
......................................................136677014
......................................................136677014
......................................................133670014
......................................................136670014
......................................................136677014
......................................................133670014
......................................................166677014
......................................................566670014
.......................................................1677014
.......................................................5467044
.........................................................444
`);

  const bloom = layer(14, 12, 99, `
...................................................FG
.............................................FFH..FIG
............................................FIJIHFIIKH
............................................FIIIJIIKKKFHFG
.........................................HJLIKIIIJIIIKIKJG
.........................................FJJIKIIIJIIIKKKJKG
........................................LIJIIKJIJJIIIKKKJLLG
.......................................FIIJIIKIJJJIIIKKKJLLM
.......................................FIIJIJKKJJJIIKKKKJKLFG
......................................FIIIJJIIKJJJIIKIIIJKLLM
......................................FIIIJJJJKIIJIIKIIKJKLLHG
.....................................FKIIIJJJJKJJJIIKIIKJKLLM
......................................GIIIJJJIKJIJJIKIIKJKLFM
.......................................HJJJJJJKJIJJIKIIIJKKLM
.......................................FJIJJIJKJIJIIIIJJJKKLM
......................................FJIIJNJJKJJJJIKIIJKKLLG
......................................FJIJJJJJKJIJIIKIIJKKKLM
.....................................FJIIJJJJJKIIJIIIIIJKKKLM
.....................................FIIIINJJJKIIJIKKIIJKKKLM
.....................................HIIIJJJJIKIIJHIKIJJKKLLG
......................................HJIKIIJIKIIJFIKIJKKKLLFG
......................................FJIIIJJKKKIJFKKIJIKKKLLM
......................................FJIIIIJIJKIJFKIKJKKKKLM
......................................FIIIIIJJIKIJFKIJIKKKLLM
......................................HJIIIIIIIKIJFKKJKKKKKLM
......................................FIIIIIIJIKIJFKIJKKKLLM
......................................FJIIIIIJJIIJFFJJKKKLLM
...................FH.................FIIIIIIJJKKJFFJJKKKKLM.....................FH
........FFH.......FIIFH...............FIIIIIIIJKKJFFJKKKKLFM...............HFFFFFKKH....H
........FIKFFFH.FFJIIIIFH.............HIJIIIIIJKKJFHJKKKKLM..............FFJIIIIIKKKG..FKH
.......LIKKIIIIHJJIIIIIIIFH............FIIIIIIJKKJFFJKKKLLM.............FIIIIIIIKKKKG.FKLFH
......FIKIIIIJIJIIIIIIIIIIIHH..........FIKIIIIJKKJFFJKKKLLM............FJIIIIIIIIIKKKFKKLLFH
.....FKKIIIIIIIIKIIIIIIIIIIIIFH........FIIIIIIJKKNFFFKLKLM............FJIIIIIIIIIIIKKIKKLKLKH
....FIKIIKIIIIIIJIIJIIIIIIIIIIIHH......FIKLIILJKKJFFFKKLLM..........FFJIIIIIIIIIIKIKKKKKKKLLFG
...FIIIIIIIIIIIIJIIIIIIIIIIIIKIIIH.....HIKIKIKKJKKFFFKLLLM.........FJNIJIIIIIIIIIIIIKKKKKKKLLM
...FIIIIIIJIIIIIJIJIJJIIIIIIIIIIKKH....HKKKKKIIJKIFFKKLLM.........LJIJIJIIIIIIIIIIIKKKKKKKKLLLG
..HKIIIIIJJIJJIIJJJIIIIIIIIIIIIIIIKH...FKKKKKKKJJKFFKKLLM........FJJIIJIIJIIIIIIIIIIIIKKKKLKLLM
...FJJJJJJJJIJIJJJIJJIIIJIIIIIIIIJIKH..FKKKKKKKJJKFFLLLM.......FFJJIJJJIIIIIIIIIIIIIIIIKJJJJJJJ
...FJIIIJJJJJJJJJJJJIIIIIIIIIIIIIIIIIH.GKKKKKKKJJFFFLLLM......FJJIIIJJJIKIIIIIIIIIJJJJJJJKKKLLM
...FIIIIJIJJJJJJJJJJJIJJIJIIIIIIIIIIKKG.GKKKKKKJJFFFLFM......FJJJJJJIJJJJJJIKIIIJJJIKKKKKKKKLLG
...FJIIIJJJJIJIJJIJJJJIJIIIIIIIIIIIKKKKH.GKKKKKJJFFFFM......FJJJJJIJJJJIIIIIIIJJJNIIKIKKKKKKLKLG
...FJIIIJJJIJIJJJIIJIJJIJIIIIIIIIIIKIKKKH.GLKLKLJFFFFM.....HJJJJIJJIJIJIJIJIJJIIIIIIIKIIKKKKLLLLG
..FJIIIJJJIJJJJIJJJJIIJJJJIIIIIIIIIIKKKKKG.GLKLLJFFFM....FFJJIIJJIJJJJJIIJJJJJIIIIIIIKIIKKKKKLLLLG
..FJIIIIIIIJIIJJIIJIJJKIJJJJIIIIIIIIIKKKKKG.GKLLFFFFM...LJJIJJIIJIJIJIIJJJJIIIIIIIIIKIKKKKKKLKLLLFG
.FJIKKKKKKKKKKKKKJJIJJIIIIJJJNJIIIKKIKKKKKLH.GLLFFFF...FJJJJIJJIJNJJJJJJJIIIIIIIIIKKKKKKKIKKKKKLLFM
FJIIJIIIIIIJJJJIJKIKKKIIIIIIIJJJJJJKKKKKILKKG.GLFFFF..FJIIJIIJJIJJNJJJIJJIIIIKKKKKIIIKKKKKKKKLLLFM
FIIIIIIJIJIIIJIIJJIIJKKKKKKKIIIIJJJJJJJKKKKLLH.GFFFF.FJIIJJIJJJJJNJIIIJKKKKKKIIIIIIIIKKKKKKKKLLLFM
FIIIIIIIIIJJIIIIJIIIIJJIIKKKKKKHFFFFFFFFFFLFFFFFFFFFLJIIIJJJJJKKKKKKKKKKKKIIIIIIIIKIKKKKKKKKLLLLFM
HIIIIIIIIIIJIIJIIIIIIIIIIIFFFFFFFFFFFFFFFFFFHFLFFFFLFFFKLKKKKKKKKKKKKIIIIIIIIJIIIIKKKIKKKKKKLLLLFM
.FIIIIIIIIIJJIIIJIIFFFFFFFIFIJJJJJLFFFFFFFFFFFFLFGFFFFFFFFFJJJJJJJNJJJIIIJIIIIIIIIKKKKKKKKKLLLLFM
.HIIIIIIIIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJFFFFFFFFFFFFFFFFFFFFFFFJJJJJJJJJJJJJJJJJJJJJJJKKKKLKLLFM
..HIJJJJJIJJIIIIIIIIIIIIIIIIIIIIKKKKKKKKKKJJLLFMFHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIKKKKKKJJJJJJJJFG
..FIIIIIIIIIIIIIIIIIIIIIIIIIKKKKKKKKKJJJJLLLLFMFMFFFHIIIFFFFFFFFFFFFFFFFIIIIIIIKIIKKKKKKKKKKLLLFFG
..HIIIIIIIKIIIIIIIIIIIIIIKKKKKKKKJJJJJLKLKLLFMJFM.FFHGIIIIIIIJJJJJIKKKKKKKIIIIKIIKKKKKKKKKILLLLFFG
..FIIIIIIIIIIIIIIKIIIIIKKKKIIKKJJJJJKKILKLLFMJFFG...FFGKJIIIIIIJIJJJIIIIKKKKIIKKKKKKKKKKKLLLLKLLFFG
..FIIIIIIIIIIIIIIIKKKKKIIIIIJJJJJKKKKLKKLLFMJFFHM...HFFGIIIIIIIIIIJJJJJIIIIIKKKKKKKKKKKKKLLLLLLFFHM
.FIKIKIIIIIIIIIKKKKKIIIIIIIJJJKKKKKKKLFLLFMJLFHM.....HFFHIIIIIIIKIIIIJJJKIIIIIKKKKKIKKKLKLLLLFLFFHM
.FIKKIIKKKKKKKKKIKIIIIIIINJJKKKKIKLKKLKLLMJKLLHG.....FIFHKIIIIKIIIIIIIIJIJIKKKKKKKKKKKKKKKKLLLFFHM
.HKKKKKKKIIIIIIIKIIIIIIJJJIKKKKKKKKKKLLLMJKKLLFM.....HIIIHJIKIIIIIIIIIKIKJJJKKKKKKKKKKLLLLLKKKFFM
.HKKKKIIKIKKIIIIIIKIIKJJKKKKKKKKKKKKLLLMJKKKLLFM......HIJIGIKKIKKIIKKKKKKKKJJKKKKKKKLLLLLLLLFFHM
..GKKKKKKIIKIKIKIIKIJJKIKKKKKKKKLKLLLLMJKKKLLLFM......HIIJIGKKKIKKKIIKKLKKKKKJJKKKKKKLLLLLLLFFLM
...HKKKKKKKKKKIKKKJJJKKKKKKKKKKKLKLLLMJKKKKKLLFM.......FJIJJGKKKKKKIKKKKIKKKKKJJJKLLLLLLLLFFFHM
....HLKKKKKKKKKKJJJKKKKKKKKKKKKKKLLFMJKLKKKLLFFM.......HIJJJJGKKKKKKKKKKKKKKKKKKJJJKLLLLLLFFFHM
.....HKKKKKKJNJJJKKKKKKKKKKKKKKKLLLMJJKKKKKLKLM.........HIIIIJHLKKKKKKKKKKKKKKKLLLJJJJJLLFFFFHM
.....HKJJJJJKKKKKKKLKKKKKKKKLKLKLFMJIIKKKKKKLFM.........HIIIIIGKLKKKKKKKKKKKLLLLLLLLLLLJJJJJFHM
.....JILKKKKKKKKKKKKKKKKKKKKLLLLLMJKKIKKKKKLLM...........FIIIJJGGKKKLKKKKKKLKKLLLLLLLLFFFFFFJJM
.....FLLLLKLKKKKKKKKKKLKLFLLLLFMMJIIKKKKKKKLM............HIIIIIIIGKLKKLKLKKLLLLLLLLLLLFFFFFHHGM
.....GLLLLLKLKKLLLLKKLLKKLLLLLMIJJKJKKKKKKLM..............HIIIIIIIGMLLLLLLLLKLLLLLLLFFFFLHHHHGM
......GLLLLLLLLLKLLLLLLLLLFLLMIJJIIIKKLKKLM................GIIIIIIIJGLLLLLLLLLLLLLFFFFFFHHHGGM
.......GFLLLLLLLLLLLLLLKLLLFMIJJKKKKKKKLLM..................FIIIIIIJJGMLFLLLLFLFLLFFFFHHHHGGM
........GFLLLFFFLLLKLLLLLLFMIKJIIKKKKKLMM...................GIIIIIIIJJIGMLLLFLFFFFFHFHHHGHGM
........GGFFLFMMLLLLLLFFFFMIIJJIKKKKKLM......................GIIIIIIKJJKIGFFFFHHHMMHHHHGGGM
.........HGHFMKIGLHFFMMMMMIIJJIKKKKLLM........................HIIKIKKKJKKKMMHFMMMLLGMMGGGM
..........HGMKKIIGMMMIKKKKKJJKKLKKKLM..........................HKKKIKKJJKKKKGMKLJJLLLLGMMG
..........FKKKKKJJKIKKKKKIKJKKKKKKLM...........................GKKIKKKKJJKKKKKLLLJJJFFFHHM
.........FFKKKKIJKKKKKKLKKJKKKKKKLM.............................GKLKKKKKJJKKKKKKLLLJJFFHGGM
.........HLLLKJJKKKKKKIKKJKKKKLLLM...............................GMKLKKKKJJKLLKKLLFFJFFGMM
.........HFFLLLKKLKKKKKKJKKKLLLLM..................................GMLLKLLJJLLLLKLFLFFGM
.........GMGFLLKLKKKKKJILKKLMMMM.....................................GLLLLLJJLFLFKIFFHGM
............GFLLKKLLLJJLLLLM..........................................GLLLLLJJFFFFKHHGGM
.............HFFFFLLJJLLLLLM...........................................GLLLLFFJFFHHMGGGM
.............HHHMGLJJFFFFFM.............................................GFFFFFFJJGM.MMMM
.............GMM..JJFMMMMMM..............................................GMMMFHGJGM
..................GMM........................................................GMMMM
`);

  const lip = layer(30, 53, 67, `
.............................O
...........................PQROOPU
.........................OOOOOOOOSOOOUUU
........................QOOTTTTSSSSSSSSQOU
......................OOOSTSSSSSSSSSSQQQPPOU
.....................POSSSSSSSSSSSSSQQQQPQPPU
....................OOSSSSSSSSSSSSQQSQQQPPPOPU
....................OSQSSSSSSSSSSSSQSQQQQPPOOOV
...................OSSSSSSSSSSSSSSQQQQQQQPPOOOOV
..................OQQSSQSSSSSSSSSSQSQQQQPPPOOOUUV
.................OOSQQQSSSSSSSSSSQQQQQQPPPPPOOOUV
.................OQQQQSSSSSSSSSSSSQQQQPPPPPPOUUUUV
................POQQQQQSSSSSSSSSQQQQQQPPPPOOOUUUVVO
...............PTOQQQQQQSSSSSSSSSQSQQQPPPPOOOUUUVVPO
..............QTSUQQQQQQQQSQSSSQSQQQQPPPPPOOOUUUVVPPO
..............ORSOQQQQQQQQSQSSSSQQQQQPPPPOOOUUUVVVSSSU
.............QRTUPPQQQQQQQQSSQQQQQQQPPPPPOOOUUUVVVVQQQO
...........OQTRTSUQQQQQQQQQQQQQPQPPPPPOPOOOOUUUUVVQQQQQO
.........PPTTTSTSOQQPQQQQQQQQQQQPPPPPPOOPOOOUUUVVVSQQQPQU
.......PPRTSTTTTSOQPQQQQQQQQQQQPPPPPPPPPOOOOUUUVVVQSSQPPQUU
.....OPRTSTTTRTTSOPPPQQPQQQQQQQQQPPPPPPOOOOOUUUVVVQQQQQSSQPOO
....PTTSTTTTSTSTSUPPPPPQQQQQQPQPQPPPPPPOOOOUUUVVVVPQQSPQQPPQPU
...PSSSTTTTTTSSTTTUPPPPPPQQQQQPQPPPPPPOOOOUUUUUVVQQQQPQQQQQQQPU
..OTTTRRTSSSSTTRSSVPPPPQPPQQQPPPPPPPPPOOOOUUUUVVVSQQQQSSQQQPPPPV
..ORTSSSTTTTSSSSSSTVPPQQQPPPQQPPPPPPPPOOOOUUUUVVSPQQSQSSQPQPQQQV
..PTTSSTSTTSSSSSSTROVPPQPPQPQPPPPPPPPPOOOOUUUVVUQSSSQSPQPQQQQQOOU
.OSTSSTTTSTQSTTTOOOTTVPPPPPQQQPPPPPPPPOOOUOUVVSQOOOQQQQQQQPQOOPOV
.PTSTTTSTTSTROOOTTTPPTVPPPPPQPPPPPPPPPOOOOUUVTTQSSQOOOQSQQPOPQPOV
.OSSSSQSSPOOPTTTSOOTTSSVVPPPPPPPPPPPOOOOUUVVQTTTQQQSSSOOOUPPQPPOPU
.OQSSSPPORRTTTSSPTTSSSPTSVVPPPPPOPOOOOOOVVPQPQTTTQQSQSTTTSOOUPPPPV
..OSPOTTTTTTTTOPRTTSSORTSTOVVVVVVOVVVVVVQUVQPPPTTPQQQSSSSSTTSUUPOV
..OPSTTTTTTTOPRRTTTSPRTTSOTSSORTSVTQUQQUQPPUVQPPTTPPPPQSSSSSSSSUOUV
..OOSSSSSSSPRRTTTTSPRTTSQORSSOTTSOSQQUQQUVQPPUVPOTTPPPQQQSSSSSPVUV
...OSQSQQQPTTTTTTSPRTTTSORTSSOTSSUSSQTOQQTUQQPTVVPTTPPPPPQQQQPPVV
...OSQQPPPSTSSTSQPRTTTSQORTSQOTSSTOSSTUQQPTUPOTTPVVTTOPPPPPPPPPV
...OQQPOOOSSSSQPOTTTTSSPRTTSTPTTSTOTSTTUQQTQVVPTTPPVTTOPPPPPPPOV
..PUPPOOOOQQQQPPOSSSSSPOTTTSTOTTSTOSQQTQOQQTPPUPTPPPPTTPOOOOOOOV
..PTUPOUUUPQPPOOOSSSSPPOTTTQTOTTSTUQSQTPUQPTQPQUTTPPOOTTVPUUUUV
.OTSQUVVVVOPOPOOOSQQQPPTSTSQTOTSSTPOTSTPPUPTTPPOUTOPOOOTVVVVVVV
OVSQPQQQQQUVPOUUOQPPPOOTSSQQTOTSSTPOTSTQPPOQTPOOOUTPUUUVVQPPPOV
..OQSQPPPQQQUVVVUPOOPOPQQQPQTOTSSTPOSQTPOOUPTOOUUOVVVVVQPOOOOOPV
...VQPPQPSQQPQPPPUVPOUOPPPPTPOSSSTPUQQPTOOOUVPUUVVOPPPOOUOOOOPUVU
....VUQQSQPOPOPPQQQUVVQUPOPPOOQQQTPOUQPPOUUVOVVVOPQPOPOOPOOOUUV
......UPPOPPPPPOPPQPPPQPUVOOVUQQPPOOUUVOUVVUUOOOOPOPOOPPOOOVVV
.......OPPOOPVVVPQQQSQPOOOUVPPUPPOOUVPOUVOOOOOUVVOOPOPOOOUUV
........UUVVV...UPQQPPOPOPOOPPPUVVVVOPPOOPOPOOV..UVPOUOOUVV
.................VPPPQPPOOOUUOOPPPPOOOOPOPOOVV.....UVPOUV
..................UQQPPOUUOVVVPPOOPPOOPPOOOUOV.......UVV
..................UPQPUUOVV...VOOPQPOOUOUUUOV
...................UOOOVV......UQPOUUUUOOVVVV
....................UVV.........UOUUOOVVV
.................................UVVVV
`);

  const heart = layer(49, 52, 28, `
........FFFFHHFFFHFFG
.......FIIIIIIIIIIIKKH
......FIIIIIIIIIKIIKKKG
....FFIIIIIIIIIIIIKKKKKG
...FIJIIIIIIIIIIKIKKKKKKG
..FKKKKKIIIIIIIKIIKKKKLKLG
HGGGMMMMIKIIIKKKKKLLLLLLFFG
......WXGMKKKKKKKLMMMMMMMMMM
.....YWXXXGKLKKKLMZZaabc
....YWXXXXXGMLLFMZZZaaabc
....deXXXXXXXGMMXZZZaaWfg
...YhWXXXXXXXXXXZZZZaaWfic
...YhWXZXXXXXXXXZZZZaaWfYg
...deZXXXXXXXZZZZZZaaaWefg
...YheXXZXZXXXZZZZZaaaWfYg
..djjeZZZZZXZZZZZZaaaWWfYdg
...djeZZZZZZZZZZZZaaWWefdg
...YjbaZZZZZZZZZaaaaWWefdg
...djjeaZZZZaZaaaaaWWefYdg
...cijeaaaaaaaaaaaaWeefYdg
....dijbWWaaaaaWWWWeefYdg
....ciiibfWWWWWeeeeffYYdg
.....ciiiiffffeffffYYYdg
......ciiiiiiifiiYYYYdg
.......ciYiiiiiYYYYddg
........ggYYYYYddddgR....R
..........ggggdgggg
R.............gR
.
.....R....R
`);

  const bud = layer(108, 34, 26, `
.............H
...........FFFG
.........FFFFKKFG
........FIFFKKKKKFG
......FFIIFIIKKKKKKH
.....FIIIFIIIIKKKKKLG
....FIIIIJJJIKKKKKKKLG
....FIIJJJJIIIIKKKKKKLH
...FIIJJJIIIIIIIIKKKKLLG
..FIIJJIFIIIIIIIIKKKKLLG
..FIIJJIFIIIIIIIKKKKKLLFG
.FIIIJJIFIIIIIIIKKKKKLLFM
.FIIJJIFFIIIIIIIKKKKKLLFM
.FIIJJIFIIIIIIIIKKKKLLLLFG
FIIIJJIFIIIIIIIKKKKKLLLLFM
HIKJJIIFIIIIIKIKKKKKKLLLFM
HIKJJIIFFIIIIKKKKKKKKLLLFM
FIIJJIIIFIIIKKKKKKKKLLLLFM
FIKJIIIIFIIIIKIKKKKLLLLFFM
HIKKKKKIFKIIKKKKKKKKLLLFHM
HKKKIKKKFKKKKKKKKKKLLLFHM
FKKKKKKKFKKKKKKKKLLLLLLHM
HKKKKKKKFFKKKKKKKLLLLFFFM
FLKKKKKKFFKKKKKLLLLLLLFM
GMLLLKKKFFKKKKLLLLLLFFFM
03GLLKKKKFKKLKKLLLLFFFHM
133GLLLKKFLLLLLLLLLFFHM4
1363GLLLKFFLLLLLLFFFHMM4
13633GLLLFFLLLLLFFHMM04
033333GLLFFLLFLFFHM7704
1363333GLFFFFLFFMM77704
16636363GFFFFFHM6777704
166666363MFFHMM6777704
1666666666GFM666777704
.16666666666666777704
.16666666666667777704
..166666666677777704
..57766776766777704
...577777777777704
....1777777777704
....547777770004
......500700044
.......500144
........544
`);

  const side = layer(-24, -24, 49, `
.........................F
......................FFFJH
....................JFKJJIKHJ
....................JJKJJIKIJG
...................FIJKJJIKJLM
...................FJJKJJIKJKM
...................FJJKJJIKJKG
...................FJJKIJIKJKM
...................HJJKKJKKJKM
...................FJJJKFKIJKM
...................FJJJKJFJJLM
...................FJJJKJFJILM
...................FIIJKJFJKKM
...................HIIJKJFJKLM
....FFH.FFFH.......HIIIKJFKLM.......FFFFFH.H
...LIIIFJJJIHH.....FIIIKJFKLM......FJJIIIKFKH
..LKIIIJIIIIIIHH...FIKKKJFKLM.....FJIIIIIIIKLG
..FIIIIJJJJIIIIIH..HKKKJKFLM.....LJIIIIIIKKKKLG
..JJJJJIJJIJIIIIIG.GKKKJKFLM...FFJIIIIIIIIJJJJJ
..FJIJJJJJIJIIIIIKG.GKKJFFM...FJJJIJJIIJJJJKKLG
..FJJJJIJJJJIIIIIIKH.GKLWFM..FJJJJJJJJJJIIIKKKLH
.FKKIJIIJIJJJJIIIIKKPWWWXeebOJIJJIJJJJIIIIKKKKKFM
FIIIKKKKKKKKIIJJJJPPWklkXXXabOOJJJJJIKKKKKKKKKLM
HIIIIIJJIIIIKKKFFPTRWkllXZZafSQUKKKKKIIIIKKKKKLM
.HIIIIIJJFFFFFFJPTTRekkXXZZafSQQUJJJJIIIIIIKKLLM
.HJJJJJJJJJJIIIIPTTeZXXXZZZaWfQQVFFFFFFFJJJJJJJM
.FJIIIIIIIIIKKKPTTTReXXZZZZWfSSQQUKKKIIIIKKKKLLM
.FIIIIIIKKKKIIJPTTTTeZZZZaaWfSQQPVJIIKKKKKKKLLLFM
.HKKKKKKKIIIJJKPTTTTbaaaaWWefSQQPVIJJIKKKKKKKKKM
.HKKKIIIIIJJKKOSSTTTTbffefffSQQQQOVIKJJKKKKLLFM
..GKIIIIJJJKKKKOTSSSSTSSfSSSSQQQOVKKKKJJJKLLLFM
...HJJJJJKKKKKKOSSSSSSSSSSSSSQQPPVKKKKKLJJJJJFM
..JJKKKKKKKKKLLUSSSSSSSSSSQQQQQPOVLKKKKLLLLFFJJ
...HLLLLLKKLLLMKOQSSSSSSQSQQQQPOVGMKLLLLLLFFFHM
....GLLMLLFLLMKJUQQQQQQSQQQQPPPPVJJGLFFFFFHFHM
....GGMKGFMMMKJJKUQQQQQQQQQQPOPVIKJKGMMMMMMHM
.....HKKJMKKKJJKLMUVPPPPPPOOOVVGIKJJKKKJJLKM
.....FKJJKKKJJLLM...UVVVOVVVV...GMKJJKKKLJHMM
.....GLLKKKJJLMM........V.........GLJJLKKHM
......GFKLJJLM.....................GLFJHKMM
.......GMJJMMM......................GMMJM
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

  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const f=pulse(t,5,24,48,67),budOpen=pulse(t,23,41,53,65);
    place(foliage);
    place(bloom);
    place(lip,0,0,0,63,59,.5+f*.5,.53+f*.47);
    place(heart,0,0,0,63,59,.43+.57*f,.31+.69*f);
    place(bud);
    if(budOpen)place(side,121,52,0,0,0,budOpen,.4+.6*budOpen);
    if(f>.6){
     oval(63,64,5,5,0xff9af2ff);oval(62,62,4,1,0xfff4ffff);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cattleyas_hi;
},
function(){
const butterchurn_hi = (() => {
  // バター作りの樽　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "652d2b f5bf71 e2984c 9a4126 db7a2e be592a 6c3343 efb76d d48e55 ffd895 271226 451d2b b56b46 965040 481929 c17136 a3502a ef9b43 72302b 863e29 ffe8ad 777d9e 5d597d f4fffa b3c8dd 97a5c2 23203b dbe7f2 e4faff 2b3b60 202c4b 171c37 708daf 526b90 ffffff 101124 9fc3dd 423858 fdbd62 ffd98b fff5d7 ffe8b8 fff3c3 1c1729 ce771e ffffe3 ffdc66 fff29a a95520 ffc438 eca02b 843728 532136 8984a6 a4afd1 f8fcff e0ecfc c2d3e9 635476 3e3652".split(" ").map(hex => {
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

  const barrel = layer(31, 46, 100, `
.................................................5
.................................5555553535555353c5353553553335533
..........................5535353dcccHcccHHHcccccCcHHccccccccccHc4555335I
.....................35335ddddcdCC8CC8CCCCCC888C8eCCCCCCCCC8C8CCCCDcdccc45553I
..................555ccccc8CCC8Ceeeeeeeeeeeeeeeeeffeefffffffffffff9CCCCCDHHHH433I
...............555gddcC88Ceefefefffffffffffffffffffffffffff9f999999999997CCCDHcc4333
............553cccCCCCeffefffffffffffffffffffffffBffffff9f9f99999997997777777CCCDHH4333
..........35cddc885555555555555555555555J00J0000JF00000000B5555555555555555555555DD4HH433
.........3ddcc88fff99ffffffffffffffff00J2222FF2F2hFFFFFFFFGB0B999997799777778888888CD4544I
........4cHH88ff999f999ffffffffffffJ0222hhhhhhhhhhhhhhhhhhhFFF0B997797777778888888CCCDD4443
.......5dcc89999999f9f9ffffffffff0012hhhhhhhhhhhhhhhhhhhhhhhhhFF0A9777777778888888CCCCCDHH4I
......3ccccC9999999999999ffffffff012hhhhhhhhhhhhhhhhhhhhhhhhhhhGGA9777777878888888CCCCC65455E
.....J3cdcC777977999999999999999B22hhhhhhhhhhhhhhhhhhhhhhhhhhhhhGJA777788888888CCCCCDDD66455EB
....J5HHcHHC777779555555555555555BFFhhhhhhhhhhhhhhhhhhhhhhhhhhhJJA555555555555555DCDDD6653553EB
....JK3cHcHD787777777797779999999BAFGhhhhhhhhhhhhhhhhhhhhhhhhh0JAA888888888CCCCCCDDDDDD65533EGA
....JKI4HHH4D6787777779979997999999AAGJJhhhhhhhhhhhhhhhhhhh000AA78888888C8CCCCCCCCDD6663533IEGA
...0111I444H44D6777777779799997999979AAAJ00000000h0B0BB0BBBAAA777888888888CCCCCCCDD66535333EFFGA
....012234444545667787997799779999799997AAAAAAAAABAAAAAAAAA7778788888888C8CCCCDDD665555533EFGGAB
....022223H4HHH4445555555555555555555555555555555A5555555555555555555555555555555533353I3EFGGGAA
....022222II4554444444D66697777777997779779777777777777777777877888CCCCCC66665555353333EEGGGGGAA
....0BF2FFFFIEE555543535556666667777777777777777777887787888888888866666655535553333EEEGGGGGJA0A
....JGBFFFFFFFFIEE455445555454546666666666666666676666666666666666655545355533333EEEGGGGGGJJAJJJB
...J2GJBAFGFFFFFFFIEE3333554454555545535553333333635355335355355335555353I3II3EEEGGGGJGGJJAABG00A
...JFJJ22BAFGFFFGGFFGIEEEE4455555445445555555553555555555555555555I333333EEEEEGGJJGJJJJJAA2FAGJ0A
...JGJJ2FGABAFGGGGFGGGGGGGIEEEEEE533II3I3IIIII3II3II3I333333I333IEEEEEEEEGJJJJGJJJJJJJAAJ22FAGJ0A
...JGJ02FGA01BAGGJGGGGGGGGGGGGGGGIEEEEEEEEEEEEEEE5EEEEEEEEEEEEEEEEJJJJJJJJJJJJJJJ000AAFAJ2FFAGJ0JB
...JGJJ2FGAJ112AAAGJJJGGJJJGGJJJJJJJJJJJJJJJJJJJJEJJJJJJJJJJJJJJJJJJJJJJJJJJJ0000AAA2FFA022FAG0J0A
...JGJJ2FGAJK22GGABAAAJJJ0JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ0JJ0JJ0000JJ00J00000AAAA02222FABFFFAGJ00A
..J2G0J2FAJ1122GJA0112BAAAAJ00000JJJJJ00JJJJJ0J00000J00J0000000000000BB0AAAAAFFGA0222FFFB02FAJJ00A
L.JFJJ12FAJK12FFJA01112FFJABAAAAA00B000BBBB000BBB0BBB00BBBBBBBBBBBAAAAAA02222FFGA0F222FGA0222BGJ0AM
MLLMJJ12FA0112FGJAJK122FGJAJ11111AAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAA22FFGA02222FFGA0F222FGA022FAGLLMb
LRNOMLLMFAJJ22FGAJ11112FGJAJK1112FFGJA0111112FGG0A222222FFGJA022222FFGJA022222FFGB0222FGA02MLLLONPQ
LRONNRROMLLM12FGAJ11122FGJAJ11122FFGJAJ111112FGG0022222FFFGJA022222FFFJA022222FFGA02J2FMMLLROONNPLQ
MROONNNRRNRRLLLMA01J122FGJAJK1112FFGJAJ111122FFG0J22222FFGGJA022222FFFGA022222FFGA0LMMLRRRRONNNPPLQ
LROORRNNNNRRRNRRLLLM122FFJAJ11112FFGJB0111112FGG0022222FFFGJA022222FFFJA022J2FFLLMMOPRROONNNNOOPPLQ
MOOOOOOORNNNNRRRNNNRLLLMGJAJ1J112FFGJA0111122FFJ0022222FFGGJA022J22FFMMMMMMMLMLPPPOPPRNNNNOOOOPPLLQ
LOOSTUOOOOORRNNNNNRRNNNNMLLLLLLMMLLMMAJ1JJ122FFJ002FJJ2FFFGMLMLMMLMMMPOPPPPPPPPPPNNNNNOOOOOOPSTTVLQ
MOOUWXVOOOOORRRRRNNNNNNNNYYYYYYYYYYYRLMLMLMMMLLMMMMMLMMLLMLRROOOOOOOOPPPLPLNNNNNNNPPPOOOOPPPPTWXZLQ
LOOUXXZOOOOOORRRRRRRNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNRNRRNRRRROOOOONNNNNNNNNNNPLLPPPPLPLPPPPPPPPUXZZLQB
MRPVZZOPOOOOOSUVRORRRNNNNYYYYYYYYYNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNPPPPPPLLPLPLLLLLLLLSTVPPPPPLLZLLLQA
LPPPPPPOOOOOOUaZOORRRRRNYYYYYYYYYYNNNRRRRRRRRRRRRRRRRRRROROROOOOPPPLLPLLLLLLLLLLLLMLTWXVPPLLLLQQQQQA
bQQQOPPPOPOOOUWZOOORRRRNNNYYYSTUYNNNNRRRRRRRRRRRRRURRRROROOOOPPPPPLLSUTVMMLLMLMLLMMLVWZZLLQQQQGAJJBA
.FJJbQQQOPPPOVZZOOOOORRRNNNYYTaXVNNRRRRRORRORRORRSXVOOOOOOOPPPPLLLLLUWXZMMMMLMMMMMMMMZQQQQA0FFGAG0BA
.GJ022FAbQQQOPPPOOOOORRRNNNYNUXXZNRRRRROOOOOOOOOUXXZOOOOOPPPPPPLLLLLUXXZMMMMMMMMMMQQQQJJGJA0FFGAG0BA
.GJ0122AJ1JJbQQQOPOOORRRRNNNYYVZNRRRROROOOOOOOOOOVZZOPOOOPPPPPPPLLLLMVZMMMMMMMQQQQA012JJGJA02FGAJ0BA
.FJ022FA01JJ2FGAbQQOOOOORRRNNNNRRRRRRROOOOOOOOOOOOOOOOPPPPPPPLLLLMMMQQQQQQQQQQJGGJA012FJGJA02FGAG0BA
JFJ022FA01JJ2FGA011bQQQQQQQQQQQQQQROOOOOPOPOOPPPPPPPPPPPPPPQQQQQQQQQFGGJA0222JJGGJA022FJGJA02FGAG0BA
JF0J12FA01JJ2FGA011JJ2FFGAJ121J2FFbQQQQQQQQQQQQQQQQQQQQQQQQJ0A0222JJFGGJA0222FJGGJA0F2FJGJA0FFGAJ0BA
JG02122AJ1J22FGAJ11JJ2FFJAJ121J22FGJAJ1111J2FFGG00FFF2JJFGGJ0A02222JFGGJA0F22FJGGJABFFFJGJABFFGJBJBA
0GJ222AJ11J2FFAJ111J2FFGGAJ111J2FFFJA01211JJFFGJ00FF222JFGGJ0A02222JFGGJABF22FJGGGJB02FJGJJA0FGJAJBA
0G0222A022J22FAJ112J2FFGAJ1211J2FFFJA02222JJFFGJ002F222JFGGJ0A02222JFGGJJA0222JFGJ0A02FJGG0A0FGJAJBA
JFG022B012J22FA0111J22FGAJ1222J22FFJA01222JJFFGJ00FF222JFFGJ0A02F22JFGGJ0A02F2JFGJ0A02FJGJ0A0FGAG0BA
0GJ022AJ12J22FA0221J2FFGA02211J2FFFJAJ1212J2FFGJ00FFF22JFFGJ0A02222JFGGJ0A0222JGGJ0A02FJGJ0A0FGAJ0BA
JFJJ22A02JJ2FFAJ222J2FFGA02222J2FFGJA01212J2FFGJ002F222JGGGJ0A02F22JFGGJ0A022FJGGJ0A02FJGJ0ABFGAG0BA
0GJJ22AJ1J222FAJ22JJ22FGAJ2222J2FFGJAJ1212J2FFGJ00FF222JGGGJ0A02222JFGGJ0A0222JGGJ0A02FJGJ0A0FGAG0BA
0GJ022A01J22FFA022J22FFGA0222J22FFGJA01222J2FGGJ00FFF2JFGFGJ0A02222JFGJJ0A0222JFGJ0A02FJGJ0A0FGAG0BA
JGJ022A01J222FA012J222FGAJ222J22FFGJA0121JJ2FGGJ002FFFJFGGGJ0A0222JFFGGJ0A022JFGGJ0A022JGJ0ABFGAJ0BA
0FJ022AJ2J22FFA012J22FFGA0221J22FFGJA0221J22FFGJ00FFF2JFGGGJ0A02F2JFGGGJ0A02FJFGGJ0A02JJGJ0A0FGAG0BA
JGJJ22A02J222FA022J22FFGA0122J2FFFFJA0222J22FGGJ00FFFFJFFGGJ0A02FFJFFGJJ0A022JFGGJ0A02JFGJ0A0FGAJ0BA
JGJ0222B0J222FA02JJ22FFGAJ22JJ22FFGJAJ121J22FGGJ00FFFFJFFGGJ0A0222JFGGGJ0A022JFGGJ0A02JFGJA02FGAG0BA
0GJ022FA0JH2FFA02J122FFGA022J122FFGJA0222J22FFGJ00FFFJ2FGGGJ0A0222JFFGGJ0A02FJFGGJ0A02JGHJA0FFGAJ0BA
JFJ022FA0JH2FFAJ2J2222FGAJ12J222FFGJA022JJ22FGGJ00FFFJ2FGGGJ0A022FJFGGGJ0A022JFGGJ0A02JFHJABFFGAG0A
BGJJ22FA0JH22GAJ1J2H2FFGA022J222FFGJA012J222FGGJ00FFFJ2FFGGJ0A022JJFFGJJ0A022JFHGJ0A02JFHJA0FFGAJ0A
.GJJ22FA0JH2FFA01JJH2FFGA022J2HFFFGJAJ22J222FGGJ00FFFJ2FGGGJ0A022JFFHGJJ0A02FJFHJJ0A02JGHJA0FFGAJ0A
.GJ022FAJJH2FGA022JHFFFGA022J2HFFFGJA022J22HFGGJ00FFFJ2FHGJJ0A02FJJFHGGJ0A02FJFHGJ0A02JFHJABFGJAJ0A
.GJJ22FA01H22FA022JH2FFGAJ22J2HFFFGJAJ12J22HFGGJB0FFFJFFHGGJ0A0222JFHGJJ0A022JFHGJ0A02JFHJABFGGAJ0A
.GJ022FAJ1H2FFAJ22JH2FFGA012JJH2FFGJA0122J2HFGGJ00FFFJFFHGGJ0A02FFJFHGJJ0A02FJFHJJ0AB2JGHJA0FGGAJ0A
.GJ022FA01HHFGA012JH2FFGAJ222JH2FFGJAJ222J2HFFGJ00FFFJ2HHGJJ0A02F2JFHGGJ0A022JFHJJ0A02JHH0A0FGJAJBA
.0J022FA01JHFGA022JHFFFGA0222JH2FFGJA0222J2HFGGJ00FFFJJHFGJJ0A02FFJFHGGJ0A02FJFHGJ0A02JHGJA0FFJAJBA
.0G022FA01JHFFA022JH2FFGAJ222JH2FFGJA0222J2HFFGJ00FFF2JHGGGJ0A02F2JFHGJJ0A02FJHHGJ0A02JHGJA0FFJAJBA
M0J02FFA02JHFFA0222HFFFGA0222JHFFFGJAJ222J2HFGGJ00FFFFJHGGGJ0A02FFJFHGJJBA02FJHGGJ0A02JHGJA0FGJAJAM
MLLM22FAJ1JHFFA0222H2FFGA0222JHFFGGJAJ222J2HFGGJ00FFFFJHGGJJ0A02FFJHHGJJ0A022JHGJJ0A02FHGJA0FGJMMMQ
LRNOLLLM012H2GA0F22HFFFGA0222JHFFFGJA0222JJHFGGJB0FFFFJHGGJJBA02FFJHGGGJ0A02FJHGJJBA02FHG0AMMMMONPQ
LRONNRROLLLMFFFB022H2FFGA02222HFFGGJA02222JHFGGJ00FFFFJHGGJJ0A02FFJHFGJJBA02FFHGJ0A02FFLLMMRRONNPLQ
MROONNNRNRRRMLLM022H2FFGA02222HFFFGJAJ2222JHFGGJB0FFFFJHGGGJBA0FFFFHGGJJBA02FFHGJ0ALMMLRRRRONNNPPLQ
LROORONNNNRRNNRRLLLMHFFGA0F222HFFFGJA02222JHFGGJB0FFFFJHGGGJBA0FFFFHGGJJBA02FFHMMMMOORROONNNNOOPPLQ
LROORORORNNNNRRRNNNRLLLMA0F222HFFFGJA02222HFFGGJ00FFFFFHGGGJBA02FFFHGMMLMMMLMMMPPPPPPRNNNNOOOOPPPLQ
LROSTUOOORRORNNNNNRRNNYNMLMLLMLMLLMLbJ2222HHFGGJB0FFFFFHGGJLMMMLLMLMMPPPPPPPPPPPPNNNNNOOOOOPPSTUVLQ
MROUWWVOOORORRRRRNNNNNNNNYYYYYYYYYYNRMMLLMMMLMMMLMMMMMMMMLLRRRROOOOOPPLPPPPNNNNNNNPPPOOOOPPPPUWXZLQ
LOOUXXZOOOOOORRRRRRRRNNNNNNNNNNNNNNNNNNNNNNNNNNNNNRNRRRNRRROOOOONNNNNNNNNNNPPLLPPPLLLOOPPPPPLVXZZMQ
LROVZZPOOOOOOSTURRRRRNNNYYYYYYYYYYNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNPPPPPPPPLLLLLLLLLLLSUUPPPPPLPZLLMQ
MOLPPOOPOPPOOTWZOORRRRNNNYYYYYYYYNNNRRRRRRRRRRRRRRRRRRRRROOOOOOOOPPPLLLLLLLLLLLLMMLMUWXVPPLLLLQQQQQ
bQQQPPPPOOOOOUXZOOOORRRNNYYYYSTVNNNNRRNRRRRRRRRRRRURRRRROOOOOPPPPPLLSTTVLLMMMMLLMMMMVWZZLLQQQQJA
...BbQQQOPPPOVZZOOOOORRRNNNNYUWWVNNRRRRRRRRRRROORSWVOOOOOOPPPPPPLLLLTaWZMMMMMLMLMMMMMZQQQQFFGA0A
....0G0FbQQQOPPPOOOOORRRNNNNNVWXZRNRROOOOOOOOOOOUXXZOOPPOPPPPPPPLLLLVXXZMMMMMMMMMMQQQQGJABFGAGA
....0J0FGA01bQQQOPPOOORRRNNNNNVZNNRRROOOOOOOOOOOOVZZOOOPOPPPPPPPLLLMMVZMMMMMMbQQQQ0FFFGGABFFAJA
....0J0FGA022FGJbQQOOOORRRRNNNNNRRRRRROOOOOOOOOOOOOOOPPOPPPPLLLLMMMMQQQQQQQQQQGGJA0FFFGJA0FFAJA
....0J0FGA02FFGJA02QQQQQQQQQQQQQQQNOOOOPOPPPOPPPPPPPPPPPPPLQQQQQQQQQGG0A0FFFFGGGJA02FGGJA0FGAJA
.....JBFGAB2FFGJA02F2FFGG0A02222FGbQQQQQQQQQQQQQQQQQQQQQQQQ0A0FFFFFGGGJA0FFFFGGGJA0FFGGJA0FGAJ
.....JJ0GJBB2FGJABF22FFGG0A02222FFGJ0A02222FFGJJB0FFFFFGGGJ0ABFFFFGGGG0A0FFFFGGGJA02FGGA0FFAF0
.....000GJA02FFGJA022FFGJ0A02222FFGJ0A02222FFGJJB0FFFFFFGGJ0A0FFFFFGGGJA0FFFFGGJA0FFFGGA0GGA0A
.....B0BGJA02FGG0A0222FGJ0A01222FGGJ0A02222FFGJJB0FGFFFFGGJ0A0FFFFFGGGJA0FFFFGGJA0FFFGGA0GGAAA
......BGAAA02FGG0A022FGGJ0A02222FGGJ0A02222FGGGJB0FGFFFGGGJ0A0FFFFGGGJ0A0FFFFGGJA0FFGGGABAABA
.......0GGA0FGGJ0A012FGGJ0A0222FFGGJ0A02222FFGJ0B0GFFFGGGJJ0A0FFFFGGGJ0A0FFFGGGJA0FGGGGAABBA
........BAFBAAAG0A01FFGGJ0A022FFFGGJ0A0222FFFGJJB0FGFFGGGGJ0A0FFFGGGGJ0A0FGGGGGJA0JGAAAABAA
..........BFGGGAAA0FGGGGJ0A02FFFFGGJ0A022FFFFGJ0B0FFGGGGGJJ0A0FFGGGGGJJA0GGGJGJJABAA0BBBA
...........BAAFGGFBAAAAAJ0A02FGFFGGJ0A02FFFFFGJJB0GGGGGGGJJ0A0FGGGGGJJJA0GJAAAAAAJ00BAAA
..............BAAFGGFFFFBAABAAAFGGJJ0A0FGGGGGJJ0B0GJJGGGJJ00A0GGGGGJAAAAAAAJJJ0000AAA
.................BAAFGGGGFFFFFFBAAAAAABAAAAAAAAAABAAAAAAAAAAABAAAAAAGJGJJJJJJ00AAA
....................BAAAAFGGGGGGFFFFFFFFFFFFFFFFFFFFFFFFFGGFGGGGGGGJJJJJJJAAAAA
.........................AAAAAAAFFFFGFGGGFGGGGFFGFGGGGGGGGGGGJGJJJJAAAAAAA
................................AAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAA
.................................................A
`);

  const stick = layer(53, 12, 55, `
......555555553553555555335353555533335533555335I
...555dcdccccccccccccccccccccccccccccccHcccccHccH35I
.35ddddccccccccccccccccccccccccccccHcHcccHHHcHcHHccH3I
.5gddcddeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeecHccHcHE
5ddddeeedcdcdddccdddcdddccccccccccccccccccccccccccccHHI
5gdeeddddddcdcdddcdcccccdccccccccccccccccccccccccccHH4E
3ddcddcdccdcccccccccccccccccccccccccccccccccccccHHHHH4E
5dccccccccccceeeeeeeeeeeeeeeeHHHHHHHHHHHHHHHHHHHHHHHH4E
3cccccHHHHHHHHHHHHHHHHHHHHHHHHHHHH4HH4HH4H4444H4444444E
3HcHHHHHHHHHH44HHH44H4H444H444444444444444444444444445E
.3H4H4H4444444444444444444444454445454555455555555553E
.IE4554554454555555555555555555555555555555555535333EE
...IEE5333333333333333333I333III3II3IIII3IIIIIIIIEEE
......IEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE
...................8fffefeff99H778C6
...................Cfffefefff9H778C6
...................8fffeeeff99H778C6
...................8fffefeeff9H778C6
...................8fffefefff9H778C6
...................Cfffefeeff9H788C6
...................Cfffeefff99H778C6
...................8fffeffff99H778C6
...................Cfffefeff99H778C6
...................Cfffeffff99H778D6
...................8f9feffff99H788C6
...................Cfffeffff99H788D6
...................Cfffeffff99H778D6
...................8fffeffff99H778C6
...................Cfffefff999H778C6
...................Cfffeffff99H77CD6
...................8f9feffff99H788D6
...................Cfffeffff99H788D6
...................C99feffff99H788D6
...................Cf9feffff99H788D6
...................8f9feffff99H78CD6
...................Cf9feffff99H78CD6
...................C99fefff997H78CD6
...................C99feffff99H78CD6
...................Cf99efff999H78CD6
...................C999effff97778CD6
...................C99fefff997778CD6
...................C999efff9977788D6
...................C999ef99997788CD6
...................C99f9999977788CD6
...................C9999999997788CD6
...................C7999999977788CD6
....................C999999977788C6
....................D69797777788C66
......................D6666666666
`);

  const butter = layer(60, 48, 45, `
..................j
...............jjjljjljl
.........iiijjjjjjkllllkllllk
....iiiiijjjjjjkkkkkkkkkllllkllllk
..iilljjjlljkkkkkkkkkkkkkkkkklllknkkknnn
mmllljljlkkkkkkkkkkkkkkkkkknknnkoojjjmmmpp
.mklllkkkkkkkkkkkkkkkkkknnnnnoojjjjnnnmmip
.ikljjjjjkkkkkkkkkknknnnnnojjjjonnnmmmkkoq
.mklmnnnjjjjjjjjjoooooojjjjookniiiilkknoiq
.mkkmiimimmmiimoojjjjjjjookkiiillllkkknoiq
.ikninnkkkklkkkmmmiiimmmiiiillllkkkkknnoiqp
.mnnmkkkkkkkkkkkkknnnoiqilllllkklkkknnooiqq
.mnnikkkjjjjjkkknnnnooiqmkkklkllkkkknoooiip
..mkikkkkkkkjjjjjnnoooiqmkkkklllkkkknoooimqq
..iikkkkkkkkkkknnnnnooiqmkkkklkkkkknnooiimqq
..mmknkkkkkkkkknnnnoooiqmkkkkkkknnnnoooiimqpq
..miknkkkkkknkknnnnoooiqikkkkknnnnnnoooiimqq
..mmnnnnnnknnnnnnoooooiikkkkkknnnnnmooiiimqq
..imnoonnnnnnnnnnoooiimmkkkknnnnnmikipimmmq
..mpqqqqnoooonnoooooimmmkknnnnnnnijknpiqqqqq
......pqpqqqqoiiiiiiimqmknnnnnnnijjknnpmmpq
..........pqqqqqqqmppqqmknnooooqillknoqmpq
..............qqqqqqqqqmoooqqqqiikkknoqppq
..................qqqqqpqqqqqqqqmknnnoqqqq
................................pnnnoiq
.................................mooiq
.................................pqiqq
...................................q
`);

  const milk = layer(-7, -5, 12, `
.......r
.....sstrr
....sYYtuvw
....sYYtuvx
....rYYtuvx
...rtttuuusx
....rtuuuvx
....ruuuvsx
....wvvvssx
.....wxsxx
..r....x
.stw
rtuvx
.wux
..x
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

  const {sin, cos, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 64;
    const k=t%16,deep=round(10*(1-cos(k*pi/8))/2),lift=pulse(t,40,48,51,57);
    place(barrel);
    place(stick,0,0,0,80,60,1,1-deep/22);
    if(lift)place(butter,0,-round(20*lift),0,80,58,.35+.65*lift,lift);
    if(k>=6)for(const dir of [-1,1]){
     const f=(k-6)/10,x=80+dir*round(12+f*38),y=58-round(sin(f*pi)*(dir<0?21:14));
     place(milk,x,y,0,0,0);
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return butterchurn_hi;
},
function(){
const turnskip_hi = (() => {
  // 手番を休む　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "50ae3c 7bce43 32883c 21643b a6e958 124337 102636 d5f97a ffffc2 ff9720 f87817 dc5115 be3619 ffbb39 98222a 64182a ffda76 fff4bf 100e1c ffffff 8be4fc 271226 e8363b 10363a 202567 2754be 263a95 213f74 161441 e6ffff 275c99 2683c6 63c9f2 9fddff 8984a6 152248 64beff a4afd1 635476 f8fcff c2d3e9 429dfb e0ecfc 2876df bbf6ff 3e3652 39a7e5 777d9e 5d597d fff29a 423858 dbe7f2 b3c8dd 23203b 97a5c2".split(" ").map(hex => {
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

  const green = layer(19, 63, 51, `
.........................3
..................222222212333233
................2244444441441111033
..............22441111111111111100023
............224411414441141111111110035
..........2244144444444111411111111000033
.........244444444444444444411111111000005
........24144444444777744444144111110110005
.......2414444444777777744414141111111100005
......241444447778777774444141111111110100025
.....24114444787777777744444414111111110000025
.....24114447877777777744444411111111110000026
....2414444477777777777744441411111111110000225
....2444444777777777777444441144411111110000026
...241144447777777888774444444114111111110000225
...244144444777788887774444444411111111100000226
..21114444447788888877444444444111111111100000025
..24114444477778888877774444444411111111000000226
.2411444444747777777744444444144111111111000002225
.3411444444444777777444444444411111111111000002236
.3411144444444474444444444441411111111110000002236
.2411114444444444474444444444411111111110000002236
.3114114444444444444444444144111111111100000002236
.2411114444444444444444444444111111111110000002236
.2411114444444444444444444441111111111000000022236
311111114444444444444444111111111111110000002222236
.3411144144414444414144414111111111110010000022236
.2111111114444444441444141111111111111000002022236
.3111111141414444111114141111111111010000002222236
.3111111111114411111144111111111111100000002222336
.3111111111144141111111111111111111010000022222226
.3011111111141111411111111111111110100000002222326
.3001122222111111111111111111111000000002222222026
..30222222222111111111111111110000000022222222226
..50102222211111111111111111111100000000222223026
...300111111111111111111111100000000000022222226
...300010111111111111111111101000000002222223426
....3000010110111111111111010000000020222222446
....3000000100111011111000000000000022222232426
.....30000001001000011100000000000200222220446
.....52000000000000000000000000002022222224436
......524400000000000000000000002222222304436
.....24524400000000000000000000202222222443605
.....24152442200000000000002200222223304426026
.....34145244422002000202200222222223444360026
.....24114662440202222220222222222204436600026
.....34114445624442222222222223224442662100026
.....34111444356244442222222224444266052000026
.....34144442744563344444444444226600005000226
.....24141427444446666666266666661000206000026
.....24111244444444444111611111111100022500026
.....24222444444444411111111111001100202253326
.....22773444444444111111111101001000022225033
...227742411444411111111111110100000020222621133
..24444241414111111111111111110000000222233511115
.2444421111111111111111111110110000022223335510005
.2441350100111111111111111110100000222223355661006
311111456101111111111111111100000002222355660000026
.3117111156100001001000000000000222223336633000226
.5017711111566666666666666666666666666663223000226
.2500777114477887744111111111000022233333327772265
.2456107777447887741111111111000222233337777226636
311115611017777777411111111110002277777733336633356
.3111115664147887777777777777777777335333666333356
.5111111115666877411100001000002233356666222233356
..51111111111156666666666066666666666000222333356
...511111111111111111111161111100000000222223356
....5100111111111111111111111100000000222223356
.....56611111111111111111111100000000222233666
........66110011111111111110110000002223366
..........5666611010010001000000002266666
...............666666666606666666666
.........................6
`);

  const orange = layer(90, 63, 51, `
.........................C
..................BCBBBCB9CCCBCBC
................BBDDDD9DD9DD9999ACE
..............BBDD9D9999999999999AACC
............BBDDD9DDDD999999999999AAACC
..........BBDD9DDDD9DDDDD9999999999AAAACC
.........BDDDDDDDDDDDDDD9DDD9D99999999AAAE
........BD9DDDDDDDDGGGGDDDDD9D999999AAAAABC
.......BD99DDDDDDGGGGGGGDDDD9DD9999999AAAABE
......BD9DDDDDGGGHGGGGGDDDDD99D99999999AAAABE
.....BD9DDDDGDHGGGGGGGGDDDDDD9999999999AAAAABE
.....BDDDDDDGHGGGGGGGGDDDDDDDD9D99999999AAAABE
....BDDDDDDDGGGGGGGGGGDDDDDD9D99999999AAAAAABBE
....BD9DDDDGGGGGGGGGHGGDDDDDD9DD99999999AAAAABF
...BD9DDDDDGGGGGGGHHHGGGDDDD9DD99999999999AAABBE
...BDDDDDDDDGGGGHHHHHGGGDDDDDDDDD9999999AAAAAABF
..BD9DDDDDDGGGHHHHHHHGGDDDDDDD99999999999AAAAABBE
..CD9DDDDDDDGGGHHHHGGGDDDDDDDDD99999999999AAAABBF
.C999D9DDDDDGGGGHHGGGGDDDDDDDD99D99999999AAAAAABBE
.BD9DDDDDDDDDGIIIGGGGDDDDDDDD999D9III999AAAAABBBCF
.C999DDDDDDDDIIIIIGGDDDDDDDDDDD99IIIII999AAAAABBCF
.BD99DDDDDDDIIIIIIIDDDDDDDDD9DDDIIIIIIIAAAAAABBBCF
.BD99DDDDDDDIJJJIIIDDDDDDDD9DDD9IJJJIII9AAAAAABBCF
.CD9999D9DDDIJJJIIIDDDDDDD9D9999IJJJIIIAAAAAAABBCF
.B9999DDD9DIIJJJIIIIDDDDDDD9999IIJJJIIIIAAAAAABBCF
C999999DDDDIIIIIIIIID99DDDDD9D9IIIIIIIIIAAAAABBBBCF
.C9999DDDDDIIIIIIIIIDD9D9999999IIIIIIIIIAAAAABBBCF
.B99999DDDDDIIIIIIIDDDDD9D999999IIIIIIIAAAABABBBCF
.B99999999DDIIIIIII9DD999D999999IIIIIIIAAAAABBBBCF
.C9999999999IIIKIII9999999999999IIIKIIIAAAAABBBBCF
.C9A99999999DIIIII999999999999999IIIIIAAAAAABBBCBF
.CA99999999999III9999LL999999L999AIIIAAAAABBBBBBBF
.EAA99MMMMM99999999999LL9999LL999AAAAAAAMMMMMBBBBF
..CAMMMMMMMMM9999999999LLLLLL999A9AAAAMMMMMMMMMBF
..EAAAMMMMM99999999999999999A9AAAAAAAAAAMMMMMCABF
...CAA9AA999999999999999999A9AAAAAAAAAAABBBBBBBF
...EAAA9A9A99999999999999A9A9AAAAAAAAABBBBBBCDCF
....CAAAAA9999999999A999AAAAAAAAAAAAAABBBBBCDDF
....EAAAAAAA999A99999A9A9AAAAAAAAAAABABBBBBADBF
.....CAAAAAAAAAAAA99A9AAAAAAAAAAAABAABBBBCADDF
.....EAAAAAAAAAAAAAAAAAAAAAAAAAABAABBBBBBCDDBF
......EBDDAAAAAAAAAAAAAAAAAAAAAABBBBBBBBBDDCF
.....BDEBDDAAAAAAAAAAAAAAAAAAABBABBBBBBBDDCFAE
.....BDDEBDDBAAAAAAAAAAAAABABABBBBBBBBBDDCFABF
.....BDDDEBDDDBBAABABAAABBBBABBBBBBBBDDDCFAABF
.....BD99DEFBDDBBAABBBBBBBBBBBBBBCBADDBFFAAABF
.....BD99DDDEFBDDDBBBBBBBBBBBBBCCDDDCFFBAAAABF
.....CD999DDDBFFBDDDDBBBBBBBBCDDDDBFFAEBAAAABF
.....BD999DDBGDDEFCCDDDDDDDDDDDBCFFAAAAE9AABBF
.....C999D9BGDDDDDEFFFFFFBFFFFFFFAA9AABFAAAABF
.....CD99DBGDDDDDDDDDD999F9999999AAAAABBEAAACF
.....C9BBCDDDDDDDDDDD99999999999999AABBBBECEBF
.....BBGGCDDDDDDDDD999999999999A9AAAAAABBBEACE
...BBGGDBD9DDDDD9999999999999999AAAAAABBBCFA99CC
..BDDDDBD9D9D999999999999999999AAAAABBBBBCCE999AE
.CD9DDB99999999999999999999999AAAAABBBBBBCCEE99AAE
.BD9DCF9A999999999999999999999AAAAABBBBBCCEEFFAAAF
C99999DEFAA999999999999999999AAAAAABBBBCCEFFAAAABBF
.C99G9999EF9AAAAAAAAAAAAAAAAAAAABBBBBBCCFFCCAAAABF
.EA9GG99999EFFFFFFFFFFFFFFFFFFFFFFFFFFFFCBCCAAABBF
.CEAAGGG999DDGHHGGD99999999999AABBBBCCCBCBBGGGBBFE
.BDEF9AGGGGDGGHHGGDD9999999999AAABBCCCCCGGGGBBFFCF
C9999EF99A9GGGGGGGD999999999AAAAABGGGGGGCCCCFFCCCEF
.C99999EFF99DGHGGGGGGGGGGGGGGGGGGGGCCCEECFFFCCCCEF
.E99999999EFFFHGGD999AA9A9AAAABBBBCCEFFFFBBBCCCCEF
..E99999999999EFFFFFFFFFFAFFFFFFFFFFFAAABBBCCCCEF
...E999999999999999999999F99999A9AAAAAABBBCBCCEF
....E9AA9999999999999999999999AAAAAAAABBBBBCCCF
.....EFF9A99999999999999999999AAAAAABAABBCCFFF
........FF9AA9A999999999999999AAAAAABBBCCFF
..........EFFFF999A99AAAA9AAAAAAAABBFFFFF
...............EFFFFFFFFFAFFFFFFFFFF
.........................F
`);

  const open = layer(30, 82, 29, `
...III.................III
..IIIII...............IIIII
.IIIIIII.............IIIIIII
.IJJJIII.............IJJJIII
.IJJJIII.............IJJJIII
IIJJJIIII...........IIJJJIIII
IIIIIIIII...........IIIIIIIII
IIIIIIIII...........IIIIIIIII
.IIIIIII.............IIIIIII
.IIIIIII.............IIIIIII
.IIIKIII.............IIIKIII
..IIIII...............IIIII
...III....LL......L....III
...........LL....LL
............LLLLLL
`);

  const closed = layer(28, 87, 33, `
III......II...........III......II
IIIII..IIII...........IIIII..IIII
..IIIIIII...............IIIIIII
..44...44...............44...44
....444...................444
.
.
.
................N
...............NNN
..............NNNNN
..............NNNNN
..............NNNNN
...............NNN
................N
`);

  const crescent = layer(54, 22, 54, `
...................O
.................PQ
...............PPRS
.............PPTUS
............PTTVRO
..........PPTVVWRS
.........PXTVWYZO
........PXXVKWWRS
.......PXXVKWYWZS
......PaXVKWKWWZS
......PTVKWKbWZS
.....PXXVKKKYWZO
....PaXVKWKbcWZO
....PXVKKKKbcWRO
...PaXVKKKbcKWZS
...PTVKKWbJcKWZO
..PaXVKWKbJcKWZS
..PXVKWKbJJcKKZS
..PXVKWKbJJcKKRS
.PaXVKWbJJJJYWRS
.PXVKKWbJJJdcKZS
.QXUKWeJJJJdcWRS
.PXVKbdddJJdcWRS
.PTVKWbdddJddYRS
PXVWWWYddddJdcZO
QTUKWWWYdddddcRfO
QTVWWWKYddddddcRS
QTVWWWWWcdddddcZS
PTUWWWWWWYgdddgchO
QTXiWWWWKcggggggYS...................................O
QTXiiWWWWWYcggggeYO.................................O
QTXUiWWWWWWWcgegeec................................QS
QTXUiWWWWWWWWcjeebbc..............................QfS
PTXUkiWWWWWWWWWcjjYYc............................QXRS
PTXUkiWWWWWWWWWWWWcjjc.........................QQXRS
QXaaUWiWWWWWWWWWWWWWWUU.......................QXTUZS
OaaaUkiWkWWWWWWWWWWWWWWUU...................QQXXUZPS
.QTaRkWiWkWWWWWWWWWWWWWWWUUR..............QQaUUUUZS
.QXaaUkiWWWWWWWWWWWWWWWWWWWWUUUUR......QQQUUUVVUZPS
.OfffRkiiWkWkkWWWWWWWWWWkkkkWWWWkUUUUUUUUUVVVUURZS
..QfffRkiikWkkkWWWkkWkkWkWkkkkkkkkkkkkkkkkVVUURZPS
..OffffUkiikkkkkkkWWWkWWkkkkkkkkkkkkVVVVVVVUURZQS
...QffhRkkiikkkkkkkWkkkkkkkkkkkkkVkVVVVVVVUiiRZPS
...OfhhhRVkkiikkkkkkkkkkkkkkkkkkkkVVVVVVVUiiRZQS
....OhhhhRkVkkiikkkkkkkkkkkkVVkkVkVVVVVUUiiRZQPS
.....OhhhPRZVVkiikkkkkkkkkkVkkVVVVVVVUUiiURZQQS
......OhPQQQRVVViikkVVkVkkkkkVVVVVVVViiUURZQQS
.......OPQQPPRZVVVVVVVVVVVVVVVVVVVVUiiURRZQQS
........OSPPQQQRZVVVVVVVVVVVVVVVVUUiiRRZZQQS
..........OQQQPPhZZZVUUUUVVVVVUUUURRRZZOOQS
...........OSPPPhhhhZZZZZUUUUURRUZZZZSSOSS
.............OSSfhhhPQQQQRZZZZZZZOSSSSSS
................SSfPQQOOOOOOOOOOOSSSSS
..................SSSSSSSSSSSSSSSSS
`);

  const halo = layer(-31, -15, 63, `
........................lllllllmllllmmm
..................llJJJnnnnnnnnnnnnnnnnJJJJmm
..............llJJnnnnnnJJJJJJJJJJJJJJJnnnJJJJJmm
...........llJJnnnnJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJlm
.........lJJnnnJJJJJJJJJJJJJdddddddJJJJJJJJJJJJJJJJJdo
.......lJJnnnJJJJJJJddddddddggddgggJdddddddJJJJJJJJJJJdm
.....llJnnnJJJJJddddgddddddgppppqppdgggggggJdgdJJJJJJJJdmo
....lJJnnJJJJdddgdddpppqqqqqqqqqqqqqqqqqqqqdgggddgdJJJJJJdm
...lJJJnJJJdddddppqqqqqrrrrrrrrrrrrrrrrrqssssqsdggddddJJJJdo
..lJJJJJJJdddqqqqqrrrrr.................orrrrqssssdgdddJJJddo
..lJJJJJdddqqqqrrr...........................rrrssssddgdJJJgr
.lJJJJJdddqqqrr.................................orslsdgddJJddo
.mJJJJddqqqrr.....................................orsllJdJJggr
lpJJJJddqsr.........................................olldddJggmo
mpJJJJdqsr...........................................ollJJJggor
mqJJJJJJr.............................................mJJJJgeor
lqJJJJJdqo...........................................msJJJJggor
oqJJJJJJJJo.........................................mJJJJJdgeor
.mqJJJJJJJdmo.....................................mmJJJJJdeeor
.oqdJJJJJJJJdmm.................................mmJJJJJJddgeor
..mqdddJJJJJJJJdmm...........................mmJJJJJJJddeeeor
..mssdgJJJJJJJJJJJJdmmm.................mmmJJJJJJJJJdddeeemor
...oqqqdddddJJJJJJJJJJJJJJJdmmmmmmmJJJJJJJJJJJJJJJdddeeemmor
....ossqdgddgdddJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJdddeeeeemomr
.....orqsqdggdggdddddJJJJJJJJJJJJJJJJJJJJJdddddeeeeeelmmrr
.......orqqqqdggdgggdddddddddddddddddddddddeeeeeeellmmrr
.........rrqssqqdgggdggggggggggggggggggeeeeeeeellllmrr
...........orrqqssqqdggggeeeeeeeeeeeeeeeeeessllllrrr
..............orrrqqqssqqqqqqqqqqqqqssslsssllrrrr
..................orrrrrqsqssssssssssssrrrrrr
........................rrrrrrrrrrrrrrr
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

  const {sin, round, PI:pi} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 72;
    const sleep=pulse(t,12,21,54,64),change=pulse(t,16,34,50,68),y=round(12*sleep),x=round(44+change*71);
    place(green,0,y);
    place(orange);
    place(sleep<.5?open:closed,0,y);
    place(crescent,0,-round(sleep*9));
    place(halo,x,48-round(22*sin(change*pi)));
    if(change===1)glint(134,44,6+round(2*sin(t*pi/4)));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return turnskip_hi;
},
function(){
const webhook_hi = (() => {
  // 外部サービスを連携　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 160;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = "202c4b 171c37 9fc3dd 708daf 526b90 e4faff 2754be 263a95 2b3b60 394f75 e6ffff 9fddff 64beff 2876df 429dfb 202567 101124 161441 32883c 21643b d5f97a ffffc2 a6e958 7bce43 124337 50ae3c 102636 a4afd1 8984a6 ffffff f8fcff 635476 e0ecfc b3c8dd 777d9e c2d3e9 97a5c2 dbe7f2 5d597d 3e3652 423858 145041 1c714d 3ab570 66d888 249459 0b5b73 0e7d8e 62e4d2 10415a 10363a 31c2be 159fa6 0a1b2a e6fff5 0f223e".split(" ").map(hex => {
    const n = parseInt(hex, 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  });
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrst";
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

  const wiring = layer(26, 29, 108, `
.................................................000000001
..............................................000222333340001
............................................0002524666678944901
.........................................0009022366AAABC7679439101
.......................................004430223DBAABBCCABC677322411
.....................................00434860536ABBBBBBCCBBBBC67432911
...................................004349660226BBBBBEEEBCBCBBCCC67433901
.................................00323777BB0536ABBCBBCEEEECCCCCBCC76743911
...............................0032376BBBBB026BBBBCCCBBBCEEEECCCCCBBE6743911
.............................0032366BBCCCBB027BCCECCCCCBBBCCEEECCCCCCCE7743911
............................032346BBCCCCCCB026BCCEECCCCCCCBBBCEEEECCCCCEE794391
..........................0033366BCBCCCCBBB027EEEEEEEECCCCCCBBBCEEEECCCCEE6798811
.........................032366BBCCCCCBBBCC027DEEEEEEEEEECCCCCBBBCEEEECEECEE67940G
.......................003336BBBBBCCBBBCCCC0396EEDEEEEEEEEECCCCCBBBCEEEECEECEE780011
......................032366ABBCCCBBBCCCCCE1997DDDDDEEEEEEEEECCCCCBBBCEEEECEEED7F8901
.....................02336AABBBBBBBCCCCCEEEE198FDDDDDDEEEEEEEEEECCCCBBBCEEEEEEEEE70000G
....................02236ABBBBCBBCCCCCEEEEEE1800FD666DDDDEEEEEEEEECCCCBBCEEEEEEEEE77948G
..................002277ABBBCBBBCCCCEEEEEEEEE1001FFD66DDDDDDEEEEEEECCCCCBBCEEEEEDEEEF8881
.................02526AABBBCBBCCCCEEEEEEEEEEE6G0111FFHDDDDDDDDEEEEEEECCCCBBCEEEEEEEED78991
................02236ABBBBBBBCCCEEEEEEEEEEE6777GG1GG10FFD66DDDDEEEEEEEECCCCBBCEEEEDDDDF999G
...............02236ABBBCBBCCCCEEEEEEEEEE76777F7HGGG0110FHFDDDDDDEEEEEEECCCCBBCEEEDDDDE7799G
..............02236ABBBCBBCCCEEEEEEEEEE67777F7HH11GGGGG8888FHDDDDDDEEEEEEECCCBBCEEEEDDEED799G
.............02236ABBBCBBCCCEEEEEEEEEE677777HH1111GG...GG9888FFDDDDEDDEEEEECCCBBCEEEEEEEDD799G
.............0536ABBBCBBCCCEEEEEEEEE6667F7HH1011GG.......GG8000FFDDDEDDEEEEECCCCBBEEEEEDDDDF98G
............0226BCBBCBBCCCEEEEEEEE666777HH1111GG...........GG8000FFDDDEEDEEEEECCCBCEEEEDDDDH888G
...........0226BCBBCBBCCEEEEEEEEE666677H1111GG...............GG8000FFEEDDDEEEEECCCBBEEEEDD6DF880G
..........0226BCCCCBBCCEEEEEEEEE66667HHGG1GG...................GG8000FEDDEEEEEEECCCBCEEEEDDDD700G
.........03236BCCCBBCCEEEEEEEE666677HGGGGG.......................GG800FFEEEEDEEEECCCBCEEEEDDDD7101
.........0536BCCCBBCCEEEEEEEE66667HHGGGG...........................GG880FEEDDDEEEECCCBCEEEEDDDDF00G
........0226BCCCBBCCCEEEEEEE6D667HGGGGG..............................G001FDDDEEEEEECCBBCEEEDDDDH00G
.......0326CCCCCBCCCEEEEEEE66667HGGGG.................................G011FHEEEEEEEECCBBCEEEDD6D700G
.......0536BCCCBBCCEEEEEEE66667HGGGG...................................GG011FEEEEEEECCCBCEEEE6DDDF00G
......0326BCCCBBCCEEEEEEE66667HGGG.......................................G111FEEEEEEECCBBCEEEEDDDH00G
......0536BCCCBCCEEEEEEE66667HGGG.........................................G111FEEEDEEECCBBCEEEDD6DF10G
.....0327BCCCBBCCEEEEEE66767HGGG...........................................G110FEDEEEEECCBCEEEE6D6H00G
.....0537BCCCBCCEEEEEEE6777HGGG.............................................G000FEEEEEECCBBCEEEDD6DF10G
....0336BCCCBBCCEEEEEE7777HGGG...............................................G0887EEDEEECCBCEEEE6D6H11G
....0237BCCCBCCEEEEEE6777HGGG.................................................G88FEEEEEECCBBCEEEE66DF11G
...0327BCCCBBCCEEEEEE777HGGG...................................................G89FECEEEECCBCEEEE666F1GG
...0237BCCCBCCEEEEEE7777HGGG....................................................199FEEEEECCBBCEEEDD6DFGG
...026BCCCCBCCEEEEE777FHGGG.....................................................G98FEDEEEECCBCEEEE6D6H11G
..0327BCCCBBCEEEEEE77FHGGG.......................................................G94FEEEEECCBCEEEEDD6DF1G
..0236BCCCBCCEEEEE7777HGGG........................................................1997EEEEECBBCEEEE666HG1G
..026BBBCCBCCEEEEE67FHGGG.........................................................G99FEEEEECCBCEEEE667HGGG
..027BBCCCBCEEEEEE77FFGGG..........................................................1987CCEECCBCEEEE667HGGG
.0327BCCCBCCEEEEE777FHGG...........................................................G897EECEECBCCEEEE66DFGG
.0237BCCCBCCEEEEE777HGGG............................................................14FEEEEECBBCEEEE667H10G
.026BBCCCBCCEEEEE677HGG.............................................................1987BEEECCBCEEEE667H11G
.127BCCCCBCEEEEE7777HGG.............................................................G087CEEECCBCEEEE667H1GG
.027CCCCCBCEEEEE667HGGG..............................................................14FEEEECCBCEEEEE66DHGG
0327CCCCBBCEEEEE667HGGG..............................................................1987CECECBCCEEEE666H1G
1237BCCCBCCEEEEE667HGG...............................................................G087CCCECBCCEEEE667H1G
0236BCCCBCCEEEEE677HGG................................................................147CCCECBCCEEEE667H08G
1246BCCCBCCEEEE667H1GG................................................................147BCCECBCCEEEE667H00G
027BCCECBCCEEEE667H1GG................................................................147CEEECCBCEEEE667H01G
027BCCECBCCEEEED67F1GG................................................................14FEEEECCBCEEEE667H01G
126CCCECBCCEEEED67FGGG................................................................149FCECCCBCEEEE667H01G
027CECECBCCEEEE666HGGG................................................................1497CCCCCBCEEEE667H01G
027CCEECBCCEEEED66HGGG................................................................1497BCCCCBCEEEE667H01G
127CEEECBCCEEEE6D7HGGG................................................................1497CCCCBCCEEEE667H01G
127CEEECBCCEEEED67HGGG................................................................1487CCCCBCCEEEE666H01G
127CEEECBBCEEEE666HGGG................................................................1487CCECBCCEEEE667H01G
127EEEECCBCEEEED66HGGG................................................................1487CCCCBCCEEEE667H01G
02FDDDECCBCEEEED66HGGG................................................................147CCCECBCCEEEE667H01G
1247EEECCBCEEEEDD6HGGG................................................................147CCCECBCCEEEED66H01G
0246CEECCBCEEEEEDDEFGG................................................................147CEEECBCEEEEE667H1GG
0247EEEECBCEEEEEDD6HGG................................................................137CEECCBCEEEEED67H1GG
1497EEEECBCCEEEEDD6HGG...............................................................144FCEECBBCEEEEE667H1G
G896EEEECCBCEEEE666H10G..............................................................1397CEECBCCEEEEE666H1G
.137DDDECCBCEEEE666H1GG..............................................................1487CEECBCCEEEEE667H1G
.13FDDDECC000000001HGGG..............................................................147CEEECBCCEEEE6677H1G
.1397EDD0025222233801GG..............................................................147CEECCBCEEEEE667H11G
.1497EE82523IIIIJ894018G............................................................1947EEECBBCEEEEE666H1GG
.G897E0223IIKLKKMIJ8001G............................................................1487CEECBCCEEEEE667HGGG
..1370223IKLKKKMMMMJJ0001..........................................................0147CEEECBCCEEEEE667HGG
..13F053IKMMKMMMMMMMNO4491........................................................03147EEECCBCEEEEE7677HGG
..14033IMKKMMNNNNMMMNNJ99911....................................................1021947EEDCBCCEEEEE677H1GG
..G8024IKMMMKMNNNNNNNNNIJ32401................................................002521487EEECBCCEEEEE667HGGG
...103IMMMMMMKKMNNNNNNMNNJ43241..............................................03523J147CEEECCCCEEEEE767HGG
...103JMMMNMMMKKMNNNNNNNNNIJ49911..........................................00223JIK14FEEEECCCEEEEE7777HGG
...103IMMMNNMMMMKKMNNNNPPNNNJJ339001....................................110352JJMKM14FEDEEEEEEEEEE77FHGGG
...G04JNNNNNNMMMMKKMNNNNNNNNNNJJ433911................................102552IIMKMMM147DDDEEEEEEEEE777HGGG
....04ONNNNNNNNMMMMKKMNNNNNNNNNNIJ9439101..........................0102523JJKKMMMMM14FDDD6EEEEEEEF77FHGG
....098JNNPNNNNNMMMMKKKMNNNNNNNNNPJJ943390101..................011025523JIKKMMMMMKK180FDD6EEEEEEE7FFHGGG
....G08JNNPPNNNNNNMMMMKKMNNNNPNNNNNNJIO943348100111......110110352523JIIKKMKMMMMKKMG10FD6667EEEF7FFFHGGG
.....188ONNNPPNNNNNMMMMMKKMNNNNNNNNNMMPJJO989444490100110422225233IJJKKKKKMMMMKKMMMM111H6676777FFFFHGGG
.....1808JNNPPPNNNNNNMMMMMKKMNNNNNNNNNNMMPJJIJJ88884443323444JJJJIKKKKKMKMMMKKMMMMMNG111F67777FFFFHGGGG
......G880OPPPPNPNNNNNNMMMMMKKKMNNNNNNNNNNMMMNNJIJJJIJJJJJJJIKKKKKKKKKMMMKKKMMMMMNNNNG11GHH6FFFFHHGGGG
.......1808OQNNNNPNNNNNNNMMMMMKKKMNNNNPNNNNNNNNMMMMMMMKMKKKKKMKMMMKMMMMKKKMMMMMNNNNNNNG1G11HHHHH1GGGG
........GG999ONNPPPPNNNNNNNMMMMMKKKKMMNNNNNNNNNNNNNNMNNMMMMMMMMMMMMMKKKKMMMMMNNNNNNNNNNGG11G1111GGGG
..........1998OPIPPPPNNNNNNNNMMMMMMKKKKKMMNNNNNNNNNNNNNNMNNNMNMMKKKKKMMMMMMNNNNNNNNNNNNIJGGGGGGGGG
...........G800OQPPPNPPNNNNNNNNMMMMMMMMKKKKKKMMMMNNNNNNMMMMKKKKKKMMMMMMMMNNNNNNNNNNNNIIIJJJQQGGGG
............GG800OQPPPPPPNNNNNNNNNMMMMMMMMMMMKKKKKKKKKKKKKKMMMMMMMMMMMNNNNNNNNNNNNNIIIJIJQQGGGGG
..............GG880OPIPPPPPNNNNNNNNNNNMMMMMMMMMMMMMMMMMMMMMMMMMMMMNNNNNNNNNNNNNNNIIIIIJJQGGGGG
................G010OQPIIPPPPNNNNNNNNNNNNNMMMMMMMMMMMMMMMMMMMMNNNNNNNNNNNNNNNNNIIIJJJJQQGGGG
.................GG800OQPIIPPIIPNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNJJJJJJJJQQGGGGG
...................GG011OQPIIIIIIPNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNJJJJJJOJQQGGGGG
.....................GG011OQPIJIIIPIINNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNJJJJJJOOOQQGGGGG
.......................GG1GGQQQPIJIIIPIIINNNNNNNNNNNNNNNNNNNNNNNNNNJJJOOOOOOOQQQGGGGG
.........................GG1GGGOQQIIJIIIIIIIIIINNNNNNNNNNNNNNJJJJJOJJJOOOOQQQGGGGGG
...........................GG1GGG1OQQPJJJIIIIIIIIIIIIIJIJIJJJJJJJJOOOOOQQQGGGGGGG
.............................GGG1GG00OQQQIJJJJJIIIIIIIIJJIJJJJOOJOOQQQQGGGGGGGG
................................GGG811000QQQQQQPIJJJJJJJJJJJJQQQQQQGGGGGGGGG
...................................GGG801110011QQQQQQQQQQQQQQGGGGGGGGGGGG
......................................GGGGG01GGGGGGGGGGGGGGGGGGGGGGGGG
...........................................GGGGGGGGGGGGGGGGGGGGGG
`);

  const socket = layer(-27, -27, 55, `
...........................0
....................888888820088080
.................888555555575555529000
...............8855567BBBBBBBBB777723900
.............885556BBBBCCECECEEEEED7742400
............8255BBBBCCEEEEEEEEEEEEEED772531
...........8256BBCECCECEEECEEEEEEEEDEDD67331
.........8826BBCCCCCCCCECCC8EEEEEEEEDEDDD6F300
........8356BBCCCCCCC8888082888800EEEEEDDDD7541
.......8326BBECCCCC88555525R22223401EEEDDDDD7491
.......856BECCCCC88555RSSSRTSSSSS49980EDDDDDDF9G
......826BBCCCC8855RRRTTTTTTTTTTUSRV9900EEDDD6F91
.....826BBCCCC8255RTTTTTTTTUUUUUUUUWV9991EDDDD6F91
....832BBECCC822RRTTTTTTTTTUUUUUUUWWWSV990DDDDDH991
....826BCCCC823RTTXYTTTTTTTTUTUUUUWWWWZV991DDDD6F9G
...832BCCCC823RTTabcTTTTTUT0UUUUUUWWWWZZV841DDD6H891
...82BBECCC82RTUUUYcTTT888828880UWUWWZZZZV41DDDD6F81
..8326CCCC823RTUUTTTT8855555553900WWWZTXYd441DD66H881
..826CECEC82RTUUUTTT855522223493231WWZXbcRV4GDDD66F0G
..826CECC83RUUUUTUT85555222144443330WZYccRRV41DD66H1G
.836CEECC82RUUUUUU8255500109101133491ZZZZRSd9GDD666F81
.027CEEC833RUUUUU825550499999998G34991ZZRRSd991D667H1G
.027CECE83RUUUUUU8555099999998888G989GZZRRRRV8GD667H1G
.027CEEC83SUUUUU825509999999998880G8881ZRRRSd8GD667H1G
.026EEEE03SUWUUU8520999999999988800G80GRRRRSd8GD667H1G
.056EEEE03RUUUUU0520999999999998801G01GRRRSVd8G6667H1G
.856CEEE03RUWUUU8550999999999988881G01GRRRSVd8G6667H0G
037EEEE04SWWWWU02520999999999988801G110GRRSSVd8G6667H0G
.057EEEE03SWWWUU0518999999999988800GG1GRRSSVd8G6667H0G
.856EEEE03RUWWWU0531989999998888801G10GRRRSVd8G6667H0G
.057EEEE03RWWWWW0231988898888888001G10GRRSSVd8G6667H0G
.857EEEE04SWWWWW0441888888888880001Gb0GRRSSVd8G6667H8G
.057EEEE04SWWWWWW04G88888888880011GbbGRRRSSVd8G6666H8G
.057DEEE044SWWWWW149G000808000001GGb0GRRSSVd98G6676H0G
.13FDEDEE04SWWWWWU198G0000000111GGb1GRRRRSVd8G66766H8G
..057DDEE14VWWTXYWW18bb111111GGGbb1GZRRRRSVd8G6676H8G
..027DDDEE04VWabeWUW10bbbGGGGGbbb1GZRRRRSVd8G66666H8G
..1437DEEE144SYcWWWWUGG4bbbbbbbGGGZZZRRRSd98G6676H88G
...04FDDDDD04VWWWWWWWWU1GGG0GGGGZZZTaRRSSd8G66666H0G
...1447DDDE044VWWWWWWWWWWWWGWZZZZZZXbYRSd08G67D6H88G
....04FDDDDD144VWZWUWWWWWWWWZWWZZZZYccSd00G66D67H0G
....1497DDDDD144VdWWWWWWWWWWWWZZZZZRRdd01G66DD6H88G
.....19F6DDDDD1442VWZZWWWWWWWWWZZZRRd000G667D67H0G
......19F66DDDD1G22VddWWZZZWZZZZZddd10GG67D667H0G
.......04F6D6DDDDGG233VddddZddddd800GG6666D67H0G
.......199F66DDDDDD1G344999d999880GG6666D667H88G
........180F6666D6DDD1GGGGG9GGGGGG666676667H00G
.........1G8FH6666666D6D666G666666667D666HH1GG
...........188FH6666666666666666667D667HH11G
............1808FH666666666666667D666HH111G
.............1G989HH777777777766667HHGG1GG
...............1G488FHHHHHH6HHHHHHHGGGGG
.................1GG9800110H11111GGGGG
....................GGGGGGG0GGGGGGG
...........................G
`);

  const lit = layer(-17, -17, 35, `
.................f
............ggffghggggf
.........gggiiiiihiiihjfgf
........giiiihhhikhhhhhhhjf
.......giiiilllllmkllknhhhjo
.....ggiiillmmmmmpmmppplnhjjfo
.....giiilmmmmmmmImpppppqnjjjr
....giiilmmmmIIIPKIIIJppqqnjjjo
...giiilmmmIPmKKKKKKKMIJpqqnjjjo
..giiilmmmPKLmKKKKKMMMNNJpqqnjjgo
..giilmmmPKKKmLKKRKKMMMMNJqqlnjgr
..giilmmIKKKsssRRURSSMMMNNOqqtjgr
.gihlmmmIKKsssssUUUUWSMMNNOqqlnggo
.giikmpPKmmsssssmmWUWZVMNNNOqltggr
.fiikmmIKKKsssssTUUWWWZVNNPOqltjgr
.giilmmIKKKSsssTTUWWWWZdNNPQqltjfr
.gihkmpIKKKSUmUUUUWWWZRdNNPQqktgfr
fhhkppIMMKSWWmUUUWWWWZZSdNPIOlktgfr
.fihkppIKMKSUmUWWWWWZZRdNPPQqktgfr
.fhhkppIKMMSWWWWWWWWZZRdNPPOlktgfr
.fhhkppIMMMVZWWWWWZZZZSdNPIOlktgfr
.fjhkqpJMMMMVZZWZZZZRSdNNPIQlktgfr
.ojhnqqpJNMMMVZRRRRRSdNPPIQllltggr
..fhjkqqJNNNNNVddSdddNPPPPQlltgfr
..gjjnqqqJNNNNNNNdNNNPPPPQllltggr
..fjjhnqqqONPNNNNPNPPPIPQllltgjgr
...ojjjnqqqOOPPPPPPIIPQQllltgfgr
....ojjjnlqqqOQQOIQQQQllkltgggr
.....fjjjnllqqlllQllllllltgfgr
.....orjjjntlkklllkkkllttgjgrr
.......ogjjjtttttktttttggggr
........ogffgggggtggggfggfr
.........rrrgffffgfffggrrr
............rrrrrgrrrrr
.................r
`);

  const pulseDot = layer(-10, -10, 21, `
..........l
......llllmkllk
....llmmmmRmmpqkk
...lmmmRRZTRRSppqn
..lmmRZTTTTTTUSSqqn
..lmRTTTTTTTUUUWVqt
.lmmRTTTTTTUTUUWVqqn
.kmRTTTTTTTTUUUWWVlt
.kmRTTTTTTTUUUUWZVlt
.lmRTTTTTTTUUUWWZVlt
kpRUUUUTTTUUUUUWZRVkt
.kmRTUUTUUUUUWWWZdkt
.kpSUUUUUUUUUWWWZdkt
.lpSWUUUUUUWWWWZRdkt
.nqpSWWWUWWWWWZRdlkt
..kqSWZWWWWWWZRZdkt
..kqqVdWZZZRZRddllt
...nqlqVddRdddlklt
....ntlllldlkkltt
......ntttktttt
..........t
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
  function glint(x,y,r=4){
   if(r<=0)return;
   oval(x,y,r,0,0xffbfffff);oval(x,y,0,r+1,0xffbfffff);
   oval(x,y,Math.ceil(r*.42),Math.ceil(r*.42),0xffffffff);
  }

  const {floor, abs} = Math;
  return function(frame = 0) {
    data.fill(0);
    const t = frame % 54;
    const points=[[79,39],[40,109],[119,109],[79,39]];
    place(wiring);
    const j=floor(t/18),[x,y]=points[j],[u,v]=points[j+1],f=(t%18)/18,k=4*f*(1-f);
    place(pulseDot,x+(u-x)*f+k*[-18,0,18][j],y+(v-y)*f+k*[-8,15,-8][j]);
    for(let i=0;i<3;i++){
     place(socket,...points[i]);
     if(abs(t-i*18)<=4||(i===2&&t>36))place(lit,...points[i]);
    }
    if(t>33&&t<44)glint(133,94,10-2*abs(t-38));
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return webhook_hi;
}
]);
