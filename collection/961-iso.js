window.pixelBatch("961-iso",[
function(){
const kitchenknife_iso = (() => {
  // 包丁　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
    // 厚い峰と、右上の切っ先に向かって反る刃
    poly("D",21,32,60,12,62,16,60,22,55,29,46,35,32,43,27,40);
    poly("S",21,30,59,11,62,12,60,20,56,26,50,31,32,41);
    poly("C",22,31,60,12,59,20,54,26,45,32,32,39);
    poly("A",29,32,55,19,58,15,53,24,34,35);
    poly("S",33,32,42,27,46,28,36,34);
    line("W",1,24,31,57,14);
    line("B",1,23,29,59,11);
    line("W",2,32,40,49,31,56,25,60,18);
    line("A",1,37,39,51,31,57,25);
    if(t>=5&&t<26){
      const k=41+Math.round((t-5)*1.46);
      for(let y=11;y<=42;y++)for(let x=21;x<=62;x++){
        const d=x+Math.round(y*.5)-k,c=at(x,y);
        if(c&&c!=="D"&&d>=0&&d<=2)dot(d===2?"C":"W",x,y);
      }
    }
    // 口金と二本の鋲
    rim("B","D",18,32,24,29,30,32,31,38,25,41,19,38);
    poly("A",18,32,23,29,30,33,24,36);
    line("W",1,20,32,24,30,27,32);
    poly("K",2,41,18,33,25,36,25,42,8,51,4,50,1,46);
    poly("D",1,41,18,32,24,36,23,40,7,48,2,47);
    poly("B",2,41,18,33,21,34,4,44);
    line("S",1,3,41,18,33);
    line("D",2,6,49,23,41);
    for(const [x,y] of [[7,43],[18,37]]){
      oval("K",x,y,2.45,1.9,-.35);
      oval("A",x,y-.45,1.7,1.25,-.35);
      line("W",1,x-1,y-1,x,y-1);
    }
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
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
return kitchenknife_iso;
},
function(){
const fryingpan_iso = (() => {
  // フライパン　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1d1729", D: "#302c41", B: "#454764", S: "#737fa4", A: "#9baac6",
    C: "#daeaff", W: "#fffefd"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const flip=pulse(t,3,11,13,21)-.42*pulse(t,17,23,24,31)+.25*pulse(t,27,32,33,39);
    const x=23,y=35-3.6*flip,r=12.7*(1-.19*flip);
    rim("B","D",32,25,56,10,60,10,62,13,62,17,58,21,39,31);
    poly("D",36,27,56,15,62,14,62,17,59,20,38,31);
    line("S",2,40,22,56,13);
    line("A",1,55,13,58,12);
    oval("K",58,15,2.4,1.65,-.4);
    line("W",1,57,15,59,14);
    poly("B",31,24,39,21,46,26,40,30);
    line("S",1,38,22,45,26);
    // あおると向こうの縁を支点に手前の側板が上がる
    const h=9-Math.round(flip);
    for(let i=h;i>0;i--){
      const w=21.5-3.5*(i/h)**2;
      oval(i>h-2?"D":"B",x,y+i,w,r-.7*i/h);
    }
    arc("S",1,x,y+4,20.5,r,1.8,2.85);
    arc("D",2,x,y+h-1,18.75,r-.3,.32,2.41);
    oval("S",x,y,21.5,r);
    oval("D",x,y,20.2,r-1.5);
    oval("B",x,y+2,17.7,r-4.2);
    oval("D",x,y+3.6,16.7,r-5.25);
    arc("A",1,x,y,21,r-.35,.63,3.25);
    arc("W",1,x,y,20.6,r-.35,3.5,4.35);
    arc("A",1,x,y,20.75,r-.4,4.66,5.77);
    arc("C",1,x,y,20.3,r,1.92,2.24);
    line("S",1,32,y-7,33,y-7);
    line("S",1,36,y-5,37,y-5);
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
return fryingpan_iso;
},
function(){
const saucepan_iso = (() => {
  // 両手鍋　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=Math.round(6*pulse(t,5,13,19,27)+2*pulse(t,27,31,32,37));
    function handle(x,y){
      line("D",5,x-6,y+3,x-10,y,x-9,y-3,x-2,y-6,x+5,y-5,x+9,y-2,x+7,y+1);
      line("B",2,x-9,y,x-9,y-3,x-2,y-6,x+5,y-5,x+8,y-2);
      line("S",1,x-7,y-4,x-2,y-6,x+2,y-5);
    }
    handle(52,25);
    // 手前は反射が縦に回り込む円筒
    disk("S","D",32,29,22.4,12.5,19);
    oval("B",32,47,22.3,12.3);
    for(let x=-22;x<=22;x++){
      const y=Math.round(12.3*Math.sqrt(1-(x/22.4)**2));
      const c=x< -20?"B":x< -17?"A":x< -14?"C":x< -8?"W":x< -3?"C":x<0?"A":x<4?"C":x<9?"A":x<16?"S":x<19?"A":"B";
      line(c,1,32+x,29+y,32+x,45+y);
    }
    arc("A",1,32,46,21.3,12,.33,2.96);
    arc("W",1,32,45,22,12,1.6,2.62);
    oval("B",32,29,22.65,12.75);
    oval("D",32,29,21.3,11.3);
    handle(13,41);
    poly("B",12,35,18,37,19,42,14,42);
    line("C",2,15,38,16,39);
    // ふたとつまみ
    const y=28-lift;
    oval("D",32,y,23.4,12.4);
    oval("A",32,y-1.6,23.45,12.1);
    ball("BSAACCW",32,y-4,21.8,12.85);
    poly("C",15,y-4,24,y-12,32,y-13,37,y-10,34,y+4,24,y+4);
    poly("W",15,y-3,24,y-10,27,y-8,21,y+1);
    poly("S",42,y-12,48,y-9,53,y-3,48,y,43,y-6);
    arc("C",1,32,y-1,22,11,.4,2.8);
    arc("W",1,32,y-1,22.5,11,1.88,2.78);
    oval("S",33,y-9,9.7,5.9);
    oval("D",32,y-11,7.4,4.7);
    disk("B","D",32,y-16,6.6,3.9,4);
    oval("S",31,y-17,4.5,2.2);
    line("A",1,28,y-17,31,y-18);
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
return saucepan_iso;
},
function(){
const spoon_iso = (() => {
  // スプーン　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9"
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
    const tilt=Math.sin(a);
    function coords(...p){
      return p.map((q,i)=>i%2?q:q+Math.round((32-p[i+1])*.075*tilt));
    }
    // 柄の表裏と首
    poly("B",...coords(4,44,14,39,26,34,34,30,38,33,30,37,21,43,12,50,6,51,2,49));
    poly("S",...coords(2,44,6,41,18,36,35,29,37,32,27,37,11,47,6,49,2,47));
    poly("C",...coords(3,44,12,39,33,30,34,32,19,39,10,46,5,47));
    line("W",2,...coords(4,44,11,40,21,36));
    line("A",1,...coords(5,48,11,47,23,39));
    // 掬う面のくぼみと手前の縁
    const x=46+Math.round(.83*tilt),y=23;
    const r=10.75+tilt*.6;
    oval("B",x,y+3,15.65,r-.4,-.31);
    oval("S",x,y+1,15.85,r,-.31);
    oval("C",x,y,15.8,r,-.31);
    oval("B",x,y,13.65,r-1.7,-.31);
    oval("S",x+1,y+.5,12.8,r-2.2,-.32);
    oval("A",x+1.6,y+.8,11.4,r-3.1,-.3);
    oval("C",x+2.2,y+1.8,10.3,r-4.05,-.31);
    arc("W",1,x,y,15.25,r-.4,3.28,4.9,-.31);
    arc("A",1,x,y,14.8,r-.5,.28,1.75,-.31);
    arc("W",1,x+1,y,12,r-2.5,.75,1.7,-.32);
    if(t<35){
      const u=t*.75-12,w=Math.round(2.1*Math.sin(t*Math.PI/35));
      const m=x+Math.round(u*.85),n=24-Math.round(u*.49);
      if(w)line("W",2,m-w,n-w,m+w,n+w);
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
return spoon_iso;
},
function(){
const fork_iso = (() => {
  // フォーク　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9"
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
  function draw(t,a) {
    const y=Math.round(-1.6*Math.sin(a));
    function point(u,v,z=0){return [5+u+v,46+y+(v-u)*.5+z];}
    function shape(c,z,...p){
      const q=[];
      for(let i=0;i<p.length;i+=2)q.push(...point(p[i],p[i+1],z));
      poly(c,...q);
    }
    // 丸い柄とくびれをつなぐ
    const grip=[-1,-2,2,-5,7,-5,17,-3,28,-2,32,-9,35,-10,35,9,32,9,28,2,18,3,5,5,1,4,-1,2];
    shape("B",2.5,...grip);
    shape("S",2,...grip);
    shape("A",0,...grip);
    shape("C",0,0,-2,4,-4,13,-3,25,-2,29,0,10,2,4,3,0,2);
    line("W",2,...point(2,-2),...point(15,-2),...point(25,-1));
    line("S",1,...point(17,2),...point(28,1),...point(31,4));
    // 四本の先は隙間を保ち、各先端に順番に反射を渡す
    shape("C",0,28,-1,32,-9,35,-10,35,9,33,8,30,2);
    for(let i=0;i<4;i++){
      const v=i*6-9;
      const [u,b]=point(34,v,-1);
      for(let j=0;j<15;j++){
        const h=Math.floor(b-Math.min(j,13)/2);
        dot(j<2?"A":"W",u+j,h);
        dot("C",u+j,h+1);
        if(j<14)dot("B",u+j,h+2);
      }
      if(t>=5&&t<32&&Math.floor((t-5)/6)===i){
        const s=(t-5)%6,r=s>0&&s<5?2:1;
        const [x,b]=point(48,v,-1);
        line("W",1,x-r,b,x+r,b);
        line("W",1,x,b-r,x,b+r);
      }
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
return fork_iso;
},
function(){
const plate_iso = (() => {
  // 皿　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#232034", B: "#535c82", S: "#8096b6", A: "#aec5df", C: "#d9eafa",
    W: "#fffffe", F: "#f2f8ff"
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
    // 白磁の底から立ち上がる丸い側面と、幅の広い縁
    disk("S","B",32,39,19.6,9.9,3);
    oval("S",32,38,25.8,13.2);
    oval("A",32,36,28.7,15.35);
    oval("C",32,33,30.5,16.9);
    arc("S",3,32,34,29,17.3,.3,2.89);
    arc("A",2,32,34,29,16.55,.27,2.88);
    oval("A",32,30,30.75,17.9);
    oval("C",32,29.5,30.35,17.85);
    oval("F",32,29,29.35,17.05);
    oval("C",32,30,26.55,15.75);
    oval("A",32,30,23.75,13.4);
    oval("S",32,30.5,22.65,12.8);
    oval("A",32,31.5,22.45,12.6);
    oval("C",32,33,21.4,11.6);
    oval("W",32,34,19.4,10.3);
    arc("C",2,32,33,22.3,12.4,.17,2.91);
    arc("W",2,32,29,29.4,16.9,3.46,4.48);
    arc("W",1,32,29,27.7,16.35,1.83,2.71);
    for(let i=11;i>=0;i--){
      const v=a-i*.48*Math.PI/32;
      const x=32+Math.round(26*Math.cos(v)),y=30+Math.round(15.3*Math.sin(v));
      if(i>=7)dot(i<9?"W":"A",x,y);
      else oval("W",x,y,1.45,1.1);
    }
    const x=32+Math.round(26*Math.cos(a)),y=30+Math.round(15.3*Math.sin(a));
    line("A",1,x-2,y,x+2,y);line("A",1,x,y-2,x,y+2);
    line("W",1,x-1,y,x+1,y);line("W",1,x,y-1,x,y+1);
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
return plate_iso;
},
function(){
const bucket_iso = (() => {
  // バケツ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 77, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", S: "#7182ad", W: "#fffefd", a: "#143478", b: "#1959be",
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const swing=Math.PI*pulse(t,6,20,32,48);
    // 口に向かって開く青い胴
    oval("a",31,52,18.5,9.2);
    for(let j=29;j>=0;j--){
      const w=22.25-j*.141;
      oval("b",31,22+j,w,w*.46);
    }
    for(let i=-22;i<=22;i++){
      const u=i/22.4,v=Math.sqrt(1-u*u);
      const c=u<-.86?"b":u<-.72?"c":u<-.45?"d":u<-.17?"c":u<-.04?"d":u<.51?"b":u<.75?"c":"a";
      line(c,1,31+i,22+10*v,31+18*u,50+8*v);
    }
    curve("W",2,17,33,17,41,20,49);
    line("n",1,19,51,21,53);
    arc("c",1,31,50,17.8,8.2,1.25,2.39);
    // 内壁を一段暗く、底を明るく
    disk("d","a",31,21,23.6,12.4,4);
    oval("n",31,21,23.15,11.95);
    oval("a",31,21,20.7,10.65);
    oval("b",31,22,20.2,9.1);
    oval("c",31,24.6,18.65,6.8);
    arc("d",2,31,21,22.4,11.65,.15,3.09);
    arc("W",1,31,21,22.5,11.7,3.55,4.85);
    arc("W",2,31,21,22.4,11.6,1.74,2.62);
    // 銀色の持ち手は両脇の鋲を軸に回る
    const p=[];
    for(let i=0;i<=36;i++){
      const k=i*Math.PI/36,dx=-20*Math.cos(k);
      p.push(31+dx+8*Math.sin(k)*Math.sin(swing),29-dx*.24+Math.sin(k)*(10*Math.sin(swing)-23*Math.cos(swing)));
    }
    line("K",5,...p);
    line("S",3,...p);
    line("W",1,...p);
    for(const dx of [-20,20]){
      oval("a",31+dx,29-dx*.24,3.6,3.95);
      ball("aSSnW",31+dx,28.5-dx*.24,2.8,3.1);
    }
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
return bucket_iso;
},
function(){
const broom_iso = (() => {
  // ほうき　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#6e321f", J: "#9e4d23", O: "#ca7825", T: "#ea9c36", G: "#ffc338",
    I: "#ffe484", F: "#fff8cb"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const sweep=Math.sin(a),lag=Math.sin((t-3)*Math.PI/24);
    const pivot=Math.round(-sweep*2),rise=-Math.round(1.7*lag);
    // 右上の柄と丸い木口
    tube("HJJOOT",24+pivot,35-Math.round(.8*sweep),3.75,57,17-Math.round(.8*sweep),3.8);
    line("I",1,27+pivot,31-Math.round(.8*sweep),56,15-Math.round(.8*sweep));
    oval("O",57,17-Math.round(.8*sweep),2.3,3.05,-.4);
    // 結束部を起点に、穂先ほど大きく遅れて返る
    function bristles(...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const k=Math.min(1,Math.max(0,(25-p[i])/19));
        q.push(p[i]+pivot-Math.round(k*1.75*lag),p[i+1]+Math.round(rise*(.5+.65*k)));
      }
      return q;
    }
    poly("H",...bristles(5,34,20,29,31,34,29,43,23,56,20,56,16,55,9,50,4,40));
    poly("O",...bristles(5,34,18,30,30,36,26,46,22,55,17,52,10,46));
    poly("G",...bristles(5,34,18,30,28,37,20,53,14,49,8,43));
    poly("I",...bristles(5,34,20,30,24,35,12,46,8,41));
    for(const [u,v,k] of [[6,39,18],[9,44,20],[12,48,22],[16,51,24],[20,54,26],[24,50,28]]){
      line("J",1,...bristles(u,v,k,34+(k-18)*.5));
      line(k<24?"F":"T",1,...bristles(u,v-2,k-1,33+(k-18)*.5));
    }
    line("F",2,...bristles(6,36,17,33));
    rim("E","M",...bristles(15,31,22,27,29,29,34,34,34,38,29,44,26,39,20,34));
    poly("R",...bristles(16,31,22,28,28,30,31,34,26,38,21,34));
    line("P",2,...bristles(18,31,22,29,26,31));
    line("M",1,...bristles(27,39,32,35));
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
return broom_iso;
},
function(){
const wrench_iso = (() => {
  // スパナ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffef9"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const twist=pulse(t,3,13,17,27)-.42*pulse(t,24,32,34,43);
    const angle=.034*Math.round(twist*4);
    const pt=(...p)=>turn(47,22,angle,...p);
    // 左下の丸い持ち手と、開いた二つのあご
    const face=pt(11,38,16,38,35,27,34,21,37,16,44,12,51,11,55,12,54,14,45,19,45,23,51,26,60,21,61,23,58,29,53,33,44,34,40,32,22,43,20,48,14,51,7,50,3,47,3,42,6,39);
    for(let z=4;z>=0;z--)poly(["A","S","S","B","B"][z],...face.map((v,i)=>v+z*(i%2)));
    line("C",2,...pt(4,44,9,40,16,39,36,28,36,21,40,16,47,13,53,13));
    line("W",1,...pt(8,40,15,39,35,28));
    line("W",1,...pt(37,20,42,15,50,12));
    line("B",1,...pt(45,19,45,23,51,26,60,21));
    poly("C",...pt(36,28,37,21,42,17,41,23,47,28,54,28,58,25,56,29,49,32,43,31));
    line("S",2,...pt(20,41,38,30));
    line("W",1,...pt(19,39,36,30));
    line("B",1,...pt(42,34,50,34,56,32));
    const [x,y]=pt(12,44);
    oval("C",x,y,9.4,6.3,-.15);
    oval("S",x,y,7.25,4.85,-.15);
    oval("B",x,y+.1,6.15,4.2,-.15);
    oval("",x,y+1,5.2,3.2,-.15);
    arc("W",1,x,y,8.55,5.8,3.56,4.85,-.15);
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
return wrench_iso;
},
function(){
const screwdriver_iso = (() => {
  // ドライバー　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#890e2d", E: "#c3132f", R: "#ff3443",
    P: "#ff9780"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const angle=2.45*pulse(t,3,17,21,39);
    // 中心軸に沿う金属の光
    line("B",6,25,37,54,22);
    line("A",4,25,36,54,21);
    line("W",1,26,35,54,20);
    // 先端の平たい面と小口
    if(Math.abs(Math.cos(angle))>.64){
      rim("A","B",49,21,51,18,58,14,62,19,55,23,52,23);
      poly("C",50,21,52,18,58,15,60,18,54,21);
      line("W",1,51,20,57,16);
      line("S",2,58,14,62,19);
    }else{
      poly("B",49,20,61,14,62,18,53,24,50,23);
      poly("S",50,20,61,15,61,17,53,22);
      line("C",1,51,20,61,15);
      line("W",1,61,15,62,17);
    }
    // 赤い握りの六本の溝を回す
    tube("MMEERRRP",10,44,8.05,18,40,8.25,26,36,7.45);
    for(let j=0;j<6;j++){
      const phase=angle+j*Math.PI/3;
      if(Math.cos(phase)<.23)continue;
      const delta=6.1*Math.sin(phase),u=Math.round(delta*.447),v=Math.round(delta*.894);
      const w=Math.cos(phase)>.74?3:2;
      for(let k=0;k<15;k++){
        const h=44+v-Math.floor(k/2);
        rect("M",8+u+k,h-1,1,w);
        dot(v<0?"P":"R",8+u+k,h+w-1);
      }
    }
    arc("E",1,10,44,6.45,7,1.42,3.43,-.35);
    rim("E","M",20,31,24,27,29,26,34,29,37,35,36,39,31,43,29,37,25,33);
    poly("R",21,31,25,27,29,27,34,31,35,35,31,38,28,34);
    line("P",2,23,30,26,28,30,29);
    line("M",1,30,38,32,41);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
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
return screwdriver_iso;
}
]);
