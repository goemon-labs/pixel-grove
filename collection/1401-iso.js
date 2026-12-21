window.pixelBatch("1401-iso",[
function(){
const vrheadset_iso = (() => {
  // VRヘッドセット　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const pull=pulse(t,4,14,23,37),dx=Math.round(3*pull),dy=Math.round(2*pull);
    // 後頭部を包むバンドと頭頂側の細い支え
    const u=6-dx,v=16-dy;
    for(let i=0;i<10;i++){
      curve(i>7?"D":i?"B":"S",5,47,20+i,36,-3+i-dy,u-5,7+i-dy,u,24+i);
      curve(i>7?"D":i?"B":"S",5,u,24+i,u+1,32+i,19,37+i,27,37+i);
    }
    curve("A",1,u,21,u+4,v-9,22,4-dy,30,7-dy);
    curve("S",2,u,24,u+3,31,13,33,21,36);
    curve("D",8,14-dx,23,17,1-dy,35,0-dy,42,22);
    curve("B",6,14-dx,22,18,0-dy,34,0-dy,42,20);
    curve("S",2,15-dx,19,19,2-dy,30,4-dy,35,8);
    line("A",1,22,6-dy,26,5-dy,30,6-dy);
    poly("",18-dx,23,21-dx,17-dy,26,13-dy,32,13-dy,36,18,26,23,21,26);
    // 白い外殻の上と側面
    const shape=[24,33,27,28,49,17,56,16,61,20,62,39,59,45,51,49,47,45,43,46,40,54,32,57,27,56,24,51];
    for(let h=11;h>=0;h--){
      const p=shape.map((n,i)=>n-h*(i%2?.5:1));
      poly(h>=9?"D":h>=6?"S":h?"A":"C",...p);
    }
    poly("W",16,28,20,23,44,11,49,11,57,16,50,18,28,29,25,33);
    line("C",1,23,23,45,12);
    poly("C",16,29,20,28,23,32,23,47,19,45,16,41);
    panel("B",17,31,4,8,.5);
    panel("W",19,29,3,3,.5);
    line("W",2,26,49,26,32,29,28,50,18,55,17);
    // 前面の黒いパネル。鼻の切り欠きに沿わせる
    rim("B","S",29,33,32,30,51,20,56,20,59,23,59,38,56,42,52,44,48,40,42,42,37,50,32,52,29,49);
    poly("D",30,41,58,26,58,38,55,41,52,43,48,39,41,41,36,49,32,50,30,48);
    poly("S",31,34,34,31,50,23,44,29,31,37);
    line("C",2,32,33,39,29);
    line("W",1,33,32,36,30);
    line("B",1,43,39,56,32);
    for(const [x,y,start] of [[34,43,8],[53,26,15],[54,37,22]]){
      const l=pulse(t,start,start+4,start+10,start+15);
      oval("a",x,y,2.35,2.45,-.25);
      oval(l>.5?"c":"b",x,y,1.45,1.6,-.25);
      if(l)rect(l===1?"W":"d",x,y-1,1,2);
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
return vrheadset_iso;
},
function(){
const arcadecabinet_iso = (() => {
  // アーケード筐体　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 14, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", C: "#dcf1ff",
    W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342", P: "#ff8478",
    J: "#aa5128", G: "#ffb91d", Y: "#ffec76", U: "#4db349", L: "#adec55",
    a: "#122545", b: "#125195", c: "#178ada", d: "#54c4f7"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const move=Math.round(3*(pulse(t,3,8,11,16)-pulse(t,19,23,27,33)));
    // 暗い台輪、赤い筐体の側板と斜めの帯
    block("B","D","D",26,39,17,23,3);
    block("E","E","M",26,2,16,23,39);
    poly("R",3,14,19,22,17,29,21,40,20,59,3,51);
    poly("E",4,49,20,38,20,59,4,51);
    poly("G",4,40,16,29,19,33,4,47);
    poly("M",15,25,20,21,24,37,27,46,20,54,20,42);
    line("P",1,5,16,5,38);
    panel("D",21,42,22,17);
    panel("B",23,45,17,12);
    panel("D",30,46,9,9);
    panel("S",31,47,6,7);
    panel("D",32,47,4,5);
    panel("R",33,48,2,3);
    if(t%16<6)line("Y",1,33,48,34,48);
    // 奥へ傾く青い画面
    poly("B",17,21,41,10,44,27,20,39);
    poly("D",18,22,41,11,43,27,20,38);
    for(let i=0;i<18;i++)for(let j=0;j<10;j++){
      const d=i+Math.round(j/2)+3-t;
      const c=t<23&&d>=0&&d<3?d===2?"C":"W":j===0||i===17?"a":j<3?"c":j<7?"b":"a";
      dot(c,21+i+Math.round(j*.25),25-Math.floor((i+Math.round(j*.25))*.5)+j);
    }
    line("d",1,25,33,33,29);
    // 張り出す天板と黄色いひさし
    block("R","E","M",26,0,16,23,6);
    line("P",1,4,12,26,1,41,9);
    panel("D",19,20,24,7);
    panel("G",20,21,21,4);
    panel("Y",21,21,11,3);
    panel("E",31,15,3,6);
    line("W",1,22,21,28,18);
    // 操作卓、右に二個のボタン
    block("B","E","M",43,26,9,23,5);
    block("R","R","E",43,26,9,23,3);
    poly("D",22,38,43,28,49,31,29,41);
    line("P",1,29,42,51,31);
    for(const [x,y,c,glow] of [[39,35,"U",move>1],[44,32,"G",move< -1]]){
      disk(c,c==="U"?"U":"J",x,y-1,2.5,1.7,1);
      line(glow?"W":c==="U"?"L":"Y",1,x-1,y-2,x+1,y-2);
    }
    oval("D",31,37,4.7,2.3);
    line("D",3,31,36,31+move,31);
    line("C",1,31,36,31+move,31);
    oval("M",31+move,30,4.35,4.45);
    ball("MERPP",31+move,29,3.85,3.9);
    rect("W",29+move,27,2,2);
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
return arcadecabinet_iso;
},
function(){
const marble_iso = (() => {
  // ビー玉　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    O: "#ca7026", G: "#ffbf2f", Y: "#fff28a", Z: "#008ba8", X: "#3fc5ff",
    z: "#9ef5fc", a: "#153b84", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    n: "#86e3ff"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
    const shine=Math.round(1.4*Math.sin(a));
    // 厚いガラスを通って下側へ回り込む青い光
    ball("abbccddnz",31,31,28.55);
    oval("d",31,31,24.6,24.95);
    oval("n",30,31,22.65,23.35);
    oval("z",29,33,20.25,21.3);
    arc("Z",2,31,31,26.55,26.55,1.25,2.8);
    arc("X",3,31,31,24.4,24.4,.45,2.51);
    arc("z",3,31,31,22.4,22.4,.7,2.05);
    arc("c",2,31,31,24.85,24.85,4.45,5.53);
    // 斜めに立つ三枚の羽根。手前に来た色で奥の羽根を覆う
    for(let j=-20;j<=20;j++){
      const radius=Math.sqrt(420-j*j)*.81,mid=31+.26*j;
      const vanes=[];
      for(let k=0;k<3;k++){
        const b=a+.075*j+k*Math.PI*2/3;
        vanes.push([Math.cos(b),Math.sin(b),["ERP","OGY","abc"][k]]);
      }
      for(const [u,v,colors] of vanes.sort((p,q)=>p[1]-q[1])){
        const w=Math.round(radius*u);
        for(let i=0;i<=Math.abs(w);i++){
          const f=i/(Math.abs(w)||1);
          const edge=i>Math.abs(w)-2&&i>1;
          const lit=v+.5*(1-f)-.019*j;
          let c=colors[lit>0?1:0];
          if(edge)c=colors[lit>-.35?2:1];
          dot(c,mid+i*Math.sign(w),31+j);
        }
      }
    }
    arc("W",4,31+shine,31,23.45,22.65,3.47,4.44);
    arc("W",2,31+shine,31,22.7,22.95,.24,1.1);
    oval("W",10+shine,28,2.45,3.45);
    oval("W",24+shine,11,3.45,2.55);
    spark("W",17+Math.round(2*Math.sin(a)),16,3);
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
return marble_iso;
},
function(){
const kendama_iso = (() => {
  // けん玉　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 13, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", H: "#773a1c", J: "#af5a23", O: "#c36b32", T: "#e99147",
    I: "#ffcd86", F: "#fff1bd"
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const hop=pulse(t,7,18,18,29);
    const dy=-Math.round(6*hop*(2-hop)+2*pulse(t,29,32,33,36));
    const dx=Math.round(1.3*Math.sin(a)*hop);
    // 剣先、くびれた柄と下皿
    disk("I","H",25,48,11.55,5.35,4);
    disk("F","T",25,47,11.25,5.3,3);
    arc("I",2,25,49,10.75,5.4,1.25,3);
    for(let j=47;j>=26;j--){
      const r=5.3+4.25*((j-36)/12)**2;
      oval("J",25,j,r,r*.44);
      oval("T",24,j,r*.8,r*.38);
      oval("I",22,j,r*.35,r*.31);
    }
    arc("H",2,25,44,7.6,3.8,0,Math.PI);
    arc("F",1,25,43,7.45,3.75,1.5,3);
    tube("HJOTI",25,9,1.45,25,25,5.4);
    line("F",1,24,12,23,23);
    // 左の小皿、右の大皿
    tube("HJOTIF",12,31,5.45,39,27,5.15);
    poly("J",3,26,7,34,13,37,20,34,20,26);
    poly("T",3,26,7,33,13,35,14,28);
    disk("F","O",11,25,8.45,4.15,2);
    oval("J",11,25,6.15,2.65);
    oval("T",12,26,4.85,1.55);
    disk("T","H",25,26,6.45,3.4,7);
    rect("I",20,27,7,7);
    line("F",1,20,27,25,28);
    poly("J",31,21,34,28,39,31,45,31,50,28,53,21);
    poly("I",32,23,36,29,41,30,44,23);
    disk("F","O",42,22,11.35,3.85,2);
    oval("H",42,22,8.45,2.85);
    // 玉と皿をつなぐたるんだ糸
    for(const c of ["K","F"]){
      const p=[];
      for(let i=0;i<=24;i++){
        const u=i/24,b=Math.sin(Math.PI*u);
        p.push(27+(22+dx)*u+b*(9+hop*2),31+(dy-20)*u+b*(15+dy)*(1.5-u));
      }
      line(c,c==="K"?3:1,...p);
    }
    const x=42+dx,y=12+dy;
    ball("MEERRP",x,y,10.85,10.85);
    line("W",2,x-7,y-4,x-4,y-7,x-1,y-8);
    arc("P",1,x,y,8.75,8.75,.14,.92);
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
return kendama_iso;
},
function(){
const teddybear_iso = (() => {
  // クマのぬいぐるみ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", B: "#605365", W: "#fffef8", H: "#733b29", J: "#9f5127",
    O: "#d57c3d", T: "#f6ac5e", I: "#ffda96", F: "#fff0c5"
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const sink=pulse(t,9,23,28,43),nod=pulse(t,17,30,38,55);
    const d=Math.round(2*sink),x=33,y=22+d;
    // 奥の腕と足を先に置く
    function foot(x,y,r){
      oval("H",x,y,r,r+.7,-.22);
      ball("HJOTT",x,y-1,r-.6,r-.55,-.25);
      oval("J",x+2,y+1,r*.72,r*.81,-.29);
      oval("I",x+2,y+1,r*.66,r*.74,-.29);
      oval("F",x+1,y,r*.54,r*.64,-.3);
    }
    tube("HJOTT",43,33+d,6.6,49,41,6.15);
    foot(48,48,10.45);
    ball("HJOTT",29,41+d,18.45+.8*sink,16.65-1.8*sink);
    ball("OIIFF",34,46+d,12.25,10.7-1.3*sink,-.24);
    const u=13-Math.round(sink);
    oval("H",u,40+d,8.6,10.15,.25);
    ball("HJOTT",u,39+d,7.95,9.55,.3);
    arc("I",1,u,40+d,6.65,8.8,3.6,4.69,.25);
    foot(23,53,10.3);
    // 頭の傾きに耳と縫い目を合わせる
    const head=(i,j)=>[x+i+Math.round((1-j)*nod*.16),y+j];
    for(const [i,j] of [[12,-12],[-16,-10]]){
      const [a,b]=head(i,j);
      ball("HJOT",a,b,8.45,8.7);
      oval("J",a+1,b,5.8,5.85);
      oval("I",a+2,b+1,5.15,5.3);
      arc("T",1,a,b,7.3,7.45,3.3,5.1);
    }
    ball("HJJOOTT",...head(-1,1),21.9,17.85,-.12);
    arc("I",2,...head(-1,1),18.85,15.55,3.75,4.65,-.15);
    line("O",2,...head(2,-14),...head(4,-12),...head(4,-8));
    line("J",1,...head(1,-13),...head(5,-12));
    for(const [i,j] of [[-3,2],[15,-1]]){
      const [a,b]=head(i,j);
      oval("K",a,b,2.9,3.2);
      rect("W",a-1,b-2,2,2);
      dot("B",a+1,b+1);
    }
    const [m,n]=head(8,8);
    oval("I",m,n,10.75,7.45,-.19);
    oval("F",m,n-1,9.95,6.5,-.18);
    line("H",1,m+1,n,m+1,n+2,m-1,n+4,m-4,n+3);
    line("H",1,m+1,n+2,m+3,n+3,m+5,n+2);
    oval("K",m+1,n-2,4.2,2.65,-.08);
    line("B",1,m-1,n-3,m+2,n-3);
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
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
return teddybear_iso;
},
function(){
const flyingdisc_iso = (() => {
  // フライングディスク　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371"
  };
  const ink = new Array(size*size);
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const pose=Math.round(2*Math.sin(a)),y=29-pose,s=pose*.058;
    // 巻き込んだ縁の下側は少し小さく
    disk("M","M",31,y+3,29.85,14.4,3,s);
    disk("E","E",31,y,30.65,14.95,4,s);
    oval("R",31,y-1,30.2,14.75,s);
    arc("P",2,31,y-1,29.1,14,2.8,5.93,s);
    arc("E",1,31,y,29.8,14.9,.32,2.88,s);
    arc("R",1,31,y+2,29.55,14.2,.15,2.65,s);
    oval("E",31,y-1,20.8,10.2,s);
    oval("P",31,y,20.2,9.75,s);
    oval("R",31,y,18.85,9.05,s);
    arc("E",1,31,y-1,18.85,9.15,3.3,5.82,s);
    // ひとつの明るい弧と反対側の照りが一緒に回る
    for(let i=-28;i<=28;i++)for(let j=-20;j<=20;j++){
      const v=(j-s*i)*2.12,r=Math.hypot(i,v);
      if(r<=21||r>=28.3)continue;
      const light=Math.cos(Math.atan2(v,i)-2*a+2.5);
      if(light>.92)dot("W",31+i,y+j-1);
      else if(Math.abs(light)>.79)dot("P",31+i,y+j-1);
    }
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return flyingdisc_iso;
},
function(){
const shuttlecock_iso = (() => {
  // シャトルコック　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#5a5886", S: "#8189b7", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa", V: "#12482e", N: "#18733a", L: "#91df38"
  };
  const ink = new Array(size*size);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const phase=Math.floor(t/2)%6;
    // コルクの奥から広がる円錐。羽弁の前後を軸の角度で決める
    function point(u,w,b){
      return [43-u*.73+w*(.74*Math.cos(b)-.25*Math.sin(b)),
              20+u*.72+w*(.73*Math.cos(b)+.25*Math.sin(b))];
    }
    const order=[];
    for(let i=0;i<12;i++){
      const b=(i+phase/6)*Math.PI/6;
      order.push([b,Math.sin(b)]);
    }
    for(const [b,depth] of order.sort((l,r)=>l[1]-r[1])){
      const f=35+1.8*Math.sin(phase*Math.PI/3+b*2);
      const edge=depth<0?"B":"S",feather=depth<0?"A":Math.cos(b)>.45?"C":"W";
      const base=point(1,9,b),mid=point(14,13,b),end=point(f,21.4,b);
      line("B",3,...base,...mid);
      line(depth<0?"A":"C",1,...base,...mid);
      rim(depth<0?"S":"A",edge,...point(13,13.7,b-.26),...point(f-3,22,b-.28),...end,...point(f-2,21,b+.28),...point(13,13.7,b+.26));
      if(depth>=0){
        poly(feather,...mid,...point(f-3,21.1,b-.23),...point(f-.5,20.75,b),...point(f-3,21.1,b+.15));
        line(Math.cos(b)>.45?"S":"C",1,...mid,...end);
      }
    }
    // 編み込みと緑のテープ
    for(const [u,w] of [[12,13.35],[8,12.05]]){
      const p=[];
      for(let i=0;i<=18;i++)p.push(...point(u,w,i*Math.PI/18));
      line("B",4,...p);
      line("C",2,...p);
    }
    ball("BSAACWW",49,14,12.4,12.6,.1);
    poly("A",37,11,41,6,50,9,60,19,56,25,49,29,34,17);
    poly("C",36,13,41,6,50,7,56,16,54,23,50,26);
    poly("W",38,12,43,5,49,5,54,11,54,19,51,23);
    line("V",7,36,13,51,28);
    line("N",5,36,13,51,28);
    line("L",2,35,12,42,20,50,27);
    line("W",1,37,10,44,17);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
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
return shuttlecock_iso;
},
function(){
const bowlingball_iso = (() => {
  // ボウリングの球　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21142e", D: "#32184a", C: "#efe5ff", W: "#fffefd", f: "#46136d",
    g: "#702ab4", h: "#9955e7", i: "#c895ff"
  };
  const ink = new Array(size*size);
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
    const dx=Math.round(1.3*Math.sin(a));
    // 厚い球の頂と下からの反射
    ball("DDffgggh",31,31,28.95);
    oval("g",30,29,25.7,25.35);
    oval("h",23,19,17.6,9.8,-.5);
    oval("i",21,17,12.9,5.85,-.59);
    arc("f",1,31,31,27.65,27.65,.36,2.44);
    arc("h",2,31,31,24.9,24.9,.11,1.38);
    arc("i",2,31,31,24.45,24.45,.53,1.05);
    // 上側の二つと親指の穴を球面上の緯線に沿わせる
    for(const [d,y,r] of [[-.34,20,22.3],[.34,20,22.3],[.02,34,22.9]]){
      const b=a+d,k=Math.cos(b);
      if(k<=0)continue;
      const x=31+Math.sin(b)*r,v=y-2.45*(1-k);
      const w=k*(y===20?4.8:5.3),h=y===20?4.65:5.55;
      const s=-.25*Math.sin(b);
      oval("h",x,v+1,w,h+.65,s);
      oval("f",x,v,w,h+.35,s);
      oval("K",x,v-.7,w*.94,h-.5,s);
      oval("D",x,v+.15,w*.77,h-1.6,s);
    }
    arc("C",3,30+dx,30,22.45,22.65,3.56,4.86);
    arc("W",2,30+dx,30,22.35,22.15,3.81,4.46);
    oval("W",12+dx,23,2.55,2.1);
    arc("C",1,31+dx,31,24.55,24.35,.58,.91);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return bowlingball_iso;
},
function(){
const golfclub_iso = (() => {
  // ゴルフクラブ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 12, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", C: "#daefff",
    W: "#fffef9"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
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
    const swing=Math.round(3*Math.sin(a))*.035;
    const p=(...q)=>turn(48,7,swing,...q);
    // 銀のシャフトと握りの刻み
    tube("DBSCCW",...p(14,48),3.85,...p(42,16),3.15);
    line("W",2,...p(15,44,33,23));
    tube("DDBB",...p(37,21),4.65,...p(49,6),5.75);
    for(let j=0;j<4;j++){
      const x=38+j*2.7,y=20-j*3.4;
      line("D",2,...p(x-3,y-3,x+2,y+3));
      line("S",1,...p(x-3,y-3,x-1,y-1));
    }
    oval("D",...p(49,6),5.45,3.85,.65);
    oval("S",...p(49,5),4.35,2.45,.65);
    line("B",1,...p(46,3,51,7));
    line("B",2,...p(32,22,37,26));
    line("C",1,...p(32,22,35,24));
    // 面とソールの境を右へ伸ばす
    poly("D",...p(14,38,20,42,32,39,38,42,40,49,37,53,15,58,8,55,7,50));
    poly("S",...p(14,38,20,42,33,40,38,43,39,48,34,51,15,55,8,52));
    poly("B",...p(13,51,37,45,39,50,34,52,16,56));
    poly("C",...p(12,49,21,44,33,41,37,46,16,52));
    line("W",2,...p(10,48,15,41,17,43,14,47,31,42));
    for(let i=0;i<3;i++)line(i===1?"W":"S",1,...p(18,48+2*i,36,44+2*i));
    if(t>=7&&t<=15){
      const x=16+(t-7)*2.35;
      spark("W",...p(x,49-(x-16)*.23),1);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return golfclub_iso;
},
function(){
const swimgoggles_iso = (() => {
  // 水泳ゴーグル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", D: "#35314b", B: "#4a537e", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", a: "#153b84", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    n: "#9af5ff"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
    const k=pulse(t,3,16,21,39),stretch=Math.round(5*k),wide=Math.round(k);
    // 奥へ丸く戻る水色のバンド
    for(let i=9;i>=0;i--){
      const c=i>7?"a":i>4?"b":i?"c":"d";
      curve(c,4,7,38+i,0-wide,4-stretch+i,34,7-stretch+i,52+wide,16+i);
    }
    curve("n",2,5,33,3,9-stretch,26,6-stretch,40,12-stretch);
    curve("W",1,6,23,10,15-stretch,16,13-stretch);
    line("a",3,34,10-stretch,35,18-stretch);
    line("b",2,36,11-stretch,37,18-stretch);
    // 鼻当てとラバーのふち
    line("D",9,24,41,33,36,41,35);
    line("b",6,25,40,33,34,41,33);
    line("A",2,26,37,32,33,39,32);
    panel("a",3,38,6,10,.5);
    panel("B",54,20,7,11,.5);
    panel("A",56,21,3,6,.5);
    for(const [x,y,r,h] of [[48,28,11.65,10.3],[17,43,13.8,11.4]]){
      const s=-.35;
      for(let z=5;z>=0;z--)oval(z>3?"D":"a",x-z+1,y-.45*z,r,h,s);
      arc("B",2,x-1,y-2,r-.35,h-.5,2.64,5.4,s);
      oval("b",x+1,y,r-1.5,h-1.55,s);
      oval("a",x+1,y,r-2.35,h-2.3,s);
      // 角度のついた二枚のレンズを光が横切る
      for(let i=-Math.floor(r);i<=r;i++)for(let j=-16;j<=16;j++){
        const u=i/(r-3.25),v=(j-i*s)/(h-3.2);
        if(u*u+v*v>1)continue;
        const d=x+i+Math.round((y+j)*.5)-14-t*2;
        let c=v>.54?"b":v<-.62?"n":v<-.22-u*.38?"d":"c";
        if(t<30&&d>=0&&d<3)c=d===2?"C":"W";
        dot(c,x+i+1,y+j);
      }
      line("W",2,x-6,y-1,x-2,y-4,x+2,y-5);
      arc("d",1,x+1,y,r-4,h-3.8,.15,1.05,s);
    }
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
return swimgoggles_iso;
}
]);
