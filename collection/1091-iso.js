window.pixelBatch("1091-iso",[
function(){
const like_iso = (() => {
  // いいね　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function draw(t,a) {
    const lift=pulse(t,5,12,14,22),settle=pulse(t,22,25,26,32);
    const y=-Math.round(3*lift-settle),z=Math.round(y*.72);
    function shape(c,...p){poly(c,...p.map((v,i)=>i%2?v+y:v));}
    // 奥からのびる親指と手の甲
    const hand=[12,30,22,24,29,16,30,8,33,5,37,6,41,9,41,14,38,23,51,20,59,23,61,28,56,48,48,55,35,59,22,59,14,56];
    for(let h=4;h>=0;h--)shape(h>2?"D":h?"B":"A",...hand.map((v,i)=>i%2?v+h:v-h));
    shape("C",14,31,25,23,31,17,32,9,35,7,39,10,39,14,36,25,54,22,57,28,50,48,40,54,28,58,18,55);
    shape("W",17,32,32,18,33,9,36,10,37,14,33,28,46,25,53,30,47,50,35,55,22,54);
    line("A",2,34,25+y,36,22+y,38,16+y);
    line("C",2,29,30+y,34,26+y);
    // 右へ曲げた指は小指から重ねる
    for(const [x,u,w] of [[48,49,11],[53,42,13],[55,34,14],[56,26,16]]){
      const v=u+y;
      line("B",13,x-w,v+5,x,v);
      line("A",12,x-w,v+4,x,v);
      line("C",11,x-w,v+4,x,v-1);
      line("W",9,x-w-3,v+5,x-1,v-1);
    }
    shape("W",21,34,37,26,42,26,40,50,29,54,20,51);
    line("C",1,32,28+y,37,24+y);
    line("C",2,19,53+y,25,56+y,36,55+y);
    // 袖は手より小さく弾む。銀の留めボタンは袖口の手前側。
    const cuff=[3,30,14,25,22,29,22,56,11,61,3,57];
    for(let h=2;h>=0;h--)poly(h?"a":"b",...cuff.map((v,i)=>i%2?v+h+z:v));
    panel("c",11,34+z,10,26);
    panel("b",11,57+z,10,3);
    panel("d",4,31+z,7,25,.5);
    poly("n",4,30+z,14,25+z,21,29+z,11,34+z);
    line("W",2,6,32+z,6,40+z);
    line("n",1,9,34+z,9,47+z);
    oval("a",16,50+z,3.5,4,-.35);
    ball("BACW",17,49+z,3.05,3.2,-.35);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return like_iso;
},
function(){
const bookmarkribbon_iso = (() => {
  // しおり　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", j: "#690f30", I: "#ffada0"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function draw(t,a) {
    const tail=v=>Math.round(Math.max(0,v-24)*.11*Math.sin(a-v/18));
    // 折り返しの断面、裏の影、明るい正面を奥から順に。
    for(let h=6;h>=0;h--){
      for(let u=0;u<=37;u++){
        const edge=Math.min(u,37-u);
        const top=edge<5?Math.round(5-Math.sqrt(25-(5-edge)**2)):0;
        const bottom=48-Math.round(Math.min(1,edge/18.5)*14);
        for(let v=top;v<=bottom;v++){
          const x=16+u+tail(v)-h,y=12+v-Math.round((u+tail(v))*.3)+Math.round(h*.57);
          let c;
          if(h)c=h>4?"j":h>1?"M":"E";
          else{
            c=edge<2||bottom-v<2?"M":u>28||bottom-v<4?"E":"R";
            if(edge>=2&&v-top<6&&u<33)c="P";
            if(u<6&&v<bottom-7&&v>=top+2&&u>=1)c="P";
            if(u===35&&v>6&&v<28)c="R";
            if(bottom-v===4&&u<26)c="P";
            if(v-top===2&&u>3&&u<30||u===3&&v>4&&v<19)c="I";
            if(v-top===3&&u>3&&u<15||u===3&&v>7&&v<12)c="W";
            const d=v+Math.floor(u/4)-(t-5)*2;
            if(d>=0&&d<=3&&(c==="R"||c==="P"))c=d?"P":"I";
          }
          dot(c,x,y);
        }
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return bookmarkribbon_iso;
},
function(){
const save_iso = (() => {
  // 保存　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#28263f", B: "#4c4c6d", S: "#7c85ab", A: "#9dbae5",
    C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const shift=Math.round(5*pulse(t,6,14,28,42));
    // 右上の角を切った樹脂のケース
    const body=[3,19,39,4,51,10,62,38,61,42,25,58,20,58,17,56,2,25];
    for(let h=5;h>=0;h--)poly(h>3?"a":h>1?"b":h?"a":"b",...body.map((v,i)=>i%2?v+h:v));
    poly("a",2,25,17,56,20,58,20,63,17,61,2,30);
    line("b",1,3,29,17,58,19,60);
    poly("c",4,20,39,5,50,11,61,39,23,56,19,55,3,24);
    poly("d",4,20,38,5,32,12,15,20,7,30,4,25);
    line("n",2,5,24,5,21,9,18,24,12);
    line("W",2,5,22,7,20,11,18);
    line("d",2,41,7,49,12,52,21);
    line("b",2,52,18,59,37);
    line("d",1,19,54,23,55,55,41);
    for(const [x,y] of [[21,51],[56,36]]){
      poly("a",x-3,y-3,x+1,y-5,x+3,y,x-1,y+2);
      poly("D",x-2,y-2,x+1,y-3,x+2,y,x-1,y+1);
    }
    // 白いラベルには文字や罫線を入れない。
    poly("a",16,36,17,32,44,20,48,21,55,41,25,55);
    poly("C",17,36,18,34,44,22,47,23,54,41,26,54);
    poly("W",18,36,20,34,44,23,47,24,53,39,26,51);
    line("A",1,27,54,54,42);
    // ガイド溝の上を銀色のシャッターだけが滑る
    poly("D",11,16,36,5,44,21,18,33);
    poly("B",14,16,34,7,40,20,20,29);
    function shutter(c,...p){
      poly(c,...p.map((v,i)=>v+(i%2?-Math.round(.44*shift):shift)));
    }
    shutter("D",11,15,31,6,38,22,18,31);
    shutter("S",12,15,30,7,36,21,18,29);
    shutter("A",12,15,30,7,35,20,17,28);
    shutter("C",12,15,29,7,31,12,17,26);
    shutter("W",12,15,26,9,15,22);
    shutter("S",23,13,29,10,34,20,28,23);
    shutter("D",25,13,29,11,33,20,29,22);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return save_iso;
},
function(){
const deletebin_iso = (() => {
  // 削除　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#313045", B: "#4b506a", S: "#76809d", A: "#a6b4ce",
    C: "#dce8fb", W: "#fffef9"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=Math.round(5*pulse(t,5,12,16,24)+1.7*pulse(t,24,27,28,33));
    // 丸めた底から口へ広がる本体
    for(let i=31;i>=0;i--){
      const r=21.45-i*.113;
      oval(i>29?"D":i>27?"B":i>25?"S":"A",31,20+i,r,r*.43);
    }
    for(let j=0;j<=25;j++){
      const r=21.4-j*.113;
      for(let i=-Math.floor(r);i<=r;i++){
        const v=i/r;
        const c=v<-.9?"S":v<-.75?"A":v<-.6?"C":v<-.3?"W":v<.2?"C":v<.55?"A":v<.81?"S":"B";
        const y=20+j+r*.43*Math.sqrt(1-v*v);
        rect(c,31+i,y,1,2);
      }
    }
    arc("A",1,31,45,18.6,8,.5,2.5);
    arc("S",1,31,46,18.7,8.2,.4,2.6);
    for(const [x,y] of [[19,28],[32,31],[45,27]]){
      const dx=(31-x)*.105;
      line("S",5,x,y,x+dx,y+18);
      line("B",3,x,y,x+dx,y+17);
      line("A",2,x+1,y+1,x+dx+1,y+16);
      line("C",1,x+2,y+2,x+2+dx,y+17);
      line("W",1,x+dx-2,y+20,x+dx+2,y+20);
    }
    disk("B","D",31,19,21.75,9.5,4);
    oval("K",31,19,19.1,8.3);
    // 持ち手を含めてふたを上げる。二度目は小さく跳ねる。
    const y=15-lift;
    disk("A","B",31,y,25.55,10.7,5);
    arc("D",1,31,y+5,25.1,10.3,.24,2.94);
    arc("S",3,31,y+2,24.2,10.1,.13,3.01);
    oval("C",30,y-1,24.1,9.65);
    oval("W",27,y-2,18.85,7.6);
    arc("C",2,31,y,22.6,9.25,.27,2.68);
    arc("A",1,31,y,24.6,10,.14,2.84);
    line("B",6,24,y+2,24,y-4,36,y-10,39,y-9,39,y-2);
    line("S",4,24,y+1,24,y-4,36,y-10,39,y-9,39,y-3);
    line("A",3,23,y,23,y-5,35,y-11,38,y-10,38,y-4);
    line("C",2,23,y-2,23,y-5,35,y-11,38,y-10);
    line("W",1,24,y-5,31,y-8.5);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return deletebin_iso;
},
function(){
const login_iso = (() => {
  // ログイン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", D: "#171c49", W: "#fffefd", Y: "#c8ff96", V: "#0a4533",
    N: "#0b753c", U: "#0faf4a", L: "#80f36b", X: "#31d65c", a: "#143478",
    b: "#1959be", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const step=Math.round(7*pulse(t,5,15,22,36)),dy=Math.round(step*.5);
    // 角を丸めた青い入口を奥に置く
    const door=[23,8,27,4,32,3,55,13,59,17,60,21,60,57,58,60,53,60,29,50,24,46,23,43,23,37,32,41,33,43,51,51,51,21,32,13,31,18,23,14];
    for(let h=3;h>=0;h--)poly(h>2?"D":h?"a":"b",...door.map((p,i)=>p+(i%2?h*.55:h)));
    poly("c",23,7,28,3,32,3,54,13,58,17,59,21,59,55,57,58,54,59,29,48,24,45,23,40,23,37,30,40,32,44,52,53,52,20,30,10,30,16,23,13);
    poly("d",23,8,27,4,32,3,54,13,56,16,31,8,27,10,27,14,23,13);
    line("n",2,24,12,24,8,28,5,32,5,45,11);
    line("W",1,24,10,25,7,28,5,33,5);
    line("d",2,27,44,32,47,53,56);
    line("b",1,56,20,56,49);
    // 立体の矢印が右下へ進み、入口の手前に重なる
    const arrow=[3,11,20,19,20,7,23,7,43,33,44,36,42,38,22,45,20,43,20,33,3,25,1,22,1,14];
    function pts(h,...p){return p.map((n,i)=>n+(i%2?dy+h:step));}
    for(let h=5;h>=0;h--)poly(h>3?"V":h?"N":"U",...pts(h,...arrow));
    line("K",1,...pts(0,20,7,23,7,43,33,44,36,44,41,42,43,22,50));
    poly("X",...pts(0,2,14,22,23,22,9,42,34,41,36,22,42,22,31,2,22));
    poly("L",...pts(0,2,13,22,22,22,9,37,28,26,22,25,28,2,18));
    line("Y",2,...pts(0,4,15,23,24,23,13,32,24));
    line("W",2,...pts(0,5,15,16,20));
    line("W",1,...pts(0,24,14,29,20));
    line("L",1,...pts(0,27,39,39,35));
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return login_iso;
},
function(){
const fullscreen_iso = (() => {
  // 全画面　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const d=Math.round(2*pulse(t,4,12,17,29));
    // 内側を空けて角ごとに独立させ、対角方向に広げる
    const hook=[-18,-23,-8,-23,-6,-21,-6,-17,-8,-15,-15,-15,-15,-8,-17,-6,-21,-6,-23,-8,-23,-18,-21,-21];
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2;
      function corners(h,...p){
        const q=turn(0,0,angle,...p.map(n=>n-d)),pts=[];
        for(let j=0;j<q.length;j+=2)pts.push(32+q[j]+q[j+1]*.17,27+q[j+1]*.88-q[j]*.27+h);
        return pts;
      }
      for(let h=5;h>=0;h--)poly(h>=3?"a":h?"b":"c",...corners(h,...hook));
      line("b",1,...corners(0,-21,-6,-17,-6,-15,-8,-15,-15,-8,-15,-6,-17));
      if(i===0){
        line("b",1,...corners(2,-15,-10,-15,-15,-8,-15));
        poly("d",...corners(0,-22,-8,-22,-18,-18,-22,-8,-22,-7,-17,-15,-17,-18,-15,-18,-10));
        line("n",3,...corners(0,-21,-13,-20,-18,-17,-21,-8,-21));
        line("W",2,...corners(0,-21,-16,-18,-20,-13,-20));
      }else if(i===1){
        line("d",4,...corners(0,-21,-9,-21,-17,-18,-21,-9,-21));
        line("n",2,...corners(0,-21,-8,-21,-17,-19,-20));
        line("W",2,...corners(0,-21,-9,-21,-13));
      }else if(i===2){
        poly("d",...corners(0,-20,-18,-15,-18,-15,-7,-18,-8));
        line("d",2,...corners(0,-19,-15,-8,-15));
        line("n",1,...corners(0,-16,-8,-16,-13));
      }else{
        line("d",4,...corners(0,-17,-8,-17,-16,-14,-20,-8,-21));
        line("n",2,...corners(0,-19,-10,-19,-17,-16,-21,-9,-21));
        line("W",1,...corners(0,-14,-21,-8,-21));
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return fullscreen_iso;
},
function(){
const record_iso = (() => {
  // 録画　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0", r: "#ff5155"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const f=Math.round(2*pulse(t,2,12,14,31));
    const r=25.55+f,h=22.4+f,s=-.23;
    // 赤い円形キーの厚みと丸い肩
    for(let i=8;i>=0;i--){
      const bevel=Math.max(0,i-5)*.5;
      oval(i>6?"M":"E",35-i*.66,28+i,r-bevel,h-bevel,s);
    }
    oval("E",35,28,r,h,s);
    oval(f===2?"r":"R",34,26,r-1.5,h-1.45,s);
    arc("P",3,34,26,r-4,h-4,3.13,4.91,s);
    arc("P",2,34,26,r-2,h-2,5.13,5.83,s);
    arc("P",2,35,27,r-3,h-3,.38,1.22,s);
    arc("R",2,34,30,r-2,h-2,.45,1.39,s);
    arc("I",5,34,26,r-6,h-6,3.68,4.64,s);
    arc("W",3,34,26,r-6,h-6,3.77,4.51,s);
    oval("W",15-f,29,2.25,2.03,-.4);
    arc("M",1,30,34,r-1,h-1,1.15,2.36,s);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return record_iso;
},
function(){
const fastforward_iso = (() => {
  // 早送り　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const step=Math.round(3*pulse(t,11,17,19,27));
    // 二つの三角形の縁をそれぞれ描き、前の一個だけ右下へ進める。
    for(let i=0;i<2;i++){
      const x=i?26+step:0,y=i?12+Math.round(step/2):0;
      const lit=i?t>=13&&t<23:t>=4&&t<13;
      function p(h,...q){return q.map((v,j)=>v+(j%2?y+h:x-h*.42));}
      const tri=[9,3,12,3,32,27,32,31,30,33,6,42,3,41,2,39,5,7];
      for(let h=7;h>=0;h--)poly(h>=5?"a":h>=2?"b":h?"a":"c",...p(h,...tri));
      poly(lit?"d":"c",...p(0,9,4,12,4,31,27,31,30,6,40,3,39,6,8));
      poly(lit?"n":"d",...p(0,6,8,9,4,12,4,29,25,13,15,8,28,4,37));
      poly(lit?"C":"n",...p(0,7,9,10,5,12,6,24,21,12,13,7,24));
      line("W",2,...p(0,8,17,10,8,18,17));
      line(lit?"n":"d",2,...p(0,14,35,25,31));
      line("b",1,...p(0,6,41,30,32));
      if(i)line("K",1,...p(5,5,8,2,38));
    }
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return fastforward_iso;
},
function(){
const shuffle_iso = (() => {
  // シャッフル　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    // 斜めの天面をもつ二本の矢印。右上へ向かう側を手前に重ねる。
    const lower=[5,3,8,2,18,6,23,10,27,17,33,34,37,39,42,43,42,39,44,39,61,51,61,53,43,59,41,58,41,53,34,50,28,45,24,38,18,21,15,17,5,13,3,11,3,5];
    const upper=[4,33,6,32,16,36,20,36,24,31,32,17,38,14,46,16,46,9,48,9,62,23,62,25,46,30,44,29,44,24,39,24,36,26,27,42,22,46,16,47,4,42,2,39,2,35];
    function depth(p,hmax){
      for(let h=hmax;h>=0;h--)poly(h>=hmax-1?"a":h?"b":"c",...p.map((n,i)=>i%2?n+h:n));
    }
    function gloss(time){
      if(time<0||time>34)return;
      const start=Math.round(1.8*time);
      for(let x=2;x<=62;x++)for(let y=2;y<=60;y++){
        const u=(x-3)*.93+(y-31)*.055,delta=u-start;
        if(delta>=0&&delta<=4&&["c","d","n"].includes(at(x,y)))dot(delta<2?"n":"W",x,y);
      }
    }
    depth(lower,5);
    poly("d",4,4,8,3,17,7,22,11,25,17,31,34,36,40,43,44,43,40,45,40,57,51,39,46,32,42,27,34,19,15,5,9);
    line("n",2,5,6,8,5,19,10,23,16,25,22);
    line("W",2,6,6,14,9);
    line("n",2,44,41,51,47);
    gloss(t);
    const behind=ink.slice();
    ink.fill("");
    line("K",4,21,35,24,31,32,17,37,15);
    depth(upper,4);
    line("K",1,20,50,23,49,27,46,36,30);
    poly("d",4,34,7,33,17,37,21,37,25,31,33,18,38,15,47,17,47,11,59,25,49,20,39,20,35,22,26,38,21,42,15,42,4,38);
    line("n",3,5,36,15,40,20,40,24,36,33,21,37,18,45,19);
    line("W",2,6,35,13,38);
    line("W",2,25,34,31,24);
    line("n",2,48,13,54,20);
    line("W",2,48,14,51,17);
    gloss(t-10);
    for(let i=0;i<ink.length;i++)if(!ink[i])ink[i]=behind[i];
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return shuffle_iso;
},
function(){
const repeat_iso = (() => {
  // リピート　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const front=Math.round((t%30)*2.3)-8;
    // 上側は右下へ、下側は左上へ戻る。内周と端面の曲率を分ける。
    const path=[2,18,3,11,6,6,11,3,17,2,23,3,44,11,44,5,46,4,61,19,61,22,43,28,41,26,41,21,22,14,17,13,14,14,12,17,12,21,10,23,4,22];
    for(let side=0;side<2;side++){
      function project(h,...p){
        const q=[];
        for(let i=0;i<p.length;i+=2)q.push(side?64-p[i]:p[i],h+(side?60-p[i+1]:p[i+1]));
        return q;
      }
      for(let h=6;h>=0;h--)poly(h>=4?"a":h?"b":"c",...project(h,...path));
      if(!side){
        poly("d",3,19,4,11,7,7,12,4,17,3,23,4,45,13,45,6,57,18,44,15,22,8,17,8,12,10,8,14,6,20);
        line("n",2,4,17,6,11,10,7,16,5,21,6,32,10);
        line("W",2,6,12,9,8,15,6,20,6);
        line("n",2,46,8,54,16);
        line("W",2,46,9,49,12);
        line("b",1,43,28,61,22);
      }else{
        poly("d",4,39,21,33,21,39,43,47,48,47,52,44,53,39,59,39,57,46,53,50,47,52,42,51,18,43,17,39);
        line("n",2,7,39,21,34,21,40,43,48,49,48,53,45);
        line("W",2,12,38,20,35);
        line("W",2,24,41,31,44);
        line("n",2,54,39,58,40);
      }
      if(side!==Math.floor(t/30))continue;
      for(let x=2;x<=62;x++)for(let y=2;y<=59;y++){
        const u=side?64-x:x,v=side?60-y:y;
        if(v>28||v>u*.38+16&&u>13||v>23&&u<=13)continue;
        const i=(u-3)*.92,j=v-(u-26)*.28;
        const along=i+(i<14?Math.max(0,22-i-j)*.4-Math.max(0,j-10)*.7:0);
        const d=Math.abs(along-front);
        if(d<4&&["c","d","n"].includes(at(x,y)))dot(d<2?"W":"n",x,y);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return repeat_iso;
}
]);
