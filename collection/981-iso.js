window.pixelBatch("981-iso",[
function(){
const helmet_iso = (() => {
  // 鉄兜　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const lift=pulse(t,6,16,29,43),angle=-.042*Math.round(5*lift);
    // 丸い鉢、首の後ろの張り出し
    disk("B","D",29,42,25.85,13.9,5,.12);
    oval("S",28,43,25.2,13.4,.13);
    arc("A",2,28,42,25.15,12.55,1.44,3.2,.13);
    arc("B",2,29,46,24.7,12.8,.98,2.92,.13);
    ball("DBSSAAC",29,28,25.8,24.6,.04);
    curve("W",4,9,26,10,13,23,7,31,9);
    curve("A",2,6,34,6,42,12,45);
    curve("B",2,31,5,43,7,48,20);
    line("C",1,35,9,39,11,42,15);
    poly("K",21,29,50,18,55,22,56,41,49,51,37,54,25,46,21,38);
    // 面頬全体が耳の鋲を支点に持ち上がる
    function pt(...p){return turn(19,31,angle,...p);}
    rim("S","D",...pt(16,28,33,25,49,19,55,20,59,25,60,42,56,50,46,57,36,54,27,49,20,39));
    poly("K",...pt(21,32,43,30,58,25,59,34,45,41,24,40));
    poly("A",...pt(19,29,36,25,53,21,58,24,44,29,21,31));
    line("C",2,...pt(23,29,41,24,50,22));
    poly("B",...pt(22,39,45,41,60,33,59,44,54,51,46,56,34,52,27,47));
    poly("A",...pt(23,38,45,40,59,33,60,37,46,45,46,54,36,50,29,46));
    poly("S",...pt(46,42,59,35,58,43,54,49,46,54));
    line("C",2,...pt(24,38,45,40,59,33));
    line("W",1,...pt(26,38,38,39));
    line("C",1,...pt(45,42,45,53));
    for(const [u,v,h] of [[31,41,4],[36,42,5],[41,43,6],[50,41,6],[55,38,6]]){
      line(u<45?"C":"A",1,...pt(u-1,v,u-1,v+h));
      line("D",2,...pt(u,v,u,v+h));
    }
    oval("D",19,31,6.75,6.65);
    ball("BSSAAC",19,30.5,5.7,5.9);
    oval("B",19,31,3.95);
    ball("SAACW",19,31,2.9);
    rect("W",18,29,2,2);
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
return helmet_iso;
},
function(){
const breastplate_iso = (() => {
  // 鉄の鎧　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 7;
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
  function draw(t,a) {
    // 腰の二枚の重なり
    for(const v of [53,46]){
      oval("D",34,v,19.55,8.85,-.13);
      poly("B",15,v-6,47,v-10,53,v+1,41,v+9,24,v+8,15,v+3);
      poly("A",16,v-4,49,v-9,52,v-2,42,v+6,23,v+5,16,v+1);
      poly("S",42,v-7,50,v-8,52,v-2,42,v+6);
      line("C",1,17,v,26,v+4,41,v+5);
      line("D",1,17,v+3,23,v+6,41,v+8,52,v+1);
    }
    // 奥の肩当て
    function shoulder(x,y,front){
      oval("D",x,y+2,12.5,11.7,.13);
      ball("DBSAAC",x,y-1,12.1,11.7,.13);
      arc("B",3,x,y+1,11.8,7.35,.23,2.97,.18);
      arc("C",1,x,y,11.7,7.05,.42,3.02,.18);
      arc("A",1,x,y+4,10.45,7.35,.57,2.86,.18);
      curve("W",2,x-9,y-4,x-6,y-11,x+2,y-10);
      if(front)line("A",2,x+6,y-8,x+9,y-4);
    }
    shoulder(48,15,false);
    // 襟の内側と中央が立った胸板
    poly("D",13,18,19,10,33,6,45,8,53,18,55,33,50,42,42,51,28,50,16,45,11,32);
    poly("B",14,20,22,11,45,11,52,20,54,31,48,42,41,49,26,47,17,41);
    poly("A",17,22,25,14,41,20,44,27,42,47,29,44,18,39);
    poly("S",42,23,46,14,52,22,52,32,47,39,43,44);
    poly("C",20,20,28,16,40,24,41,39,30,37,21,31);
    poly("W",26,21,32,21,39,26,35,29,28,27);
    line("A",1,18,39,26,44,41,48,50,39);
    line("B",2,42,26,43,35,42,47);
    line("W",1,41,27,42,35,41,46);
    oval("S",30,14,13.8,7.8,-.25);
    oval("D",30,13,12.65,7.15,-.25);
    oval("K",30,13,10.2,5.4,-.25);
    arc("B",2,30,13,11.5,6.35,3.23,5.96,-.25);
    line("D",3,19,18,32,21,41,26,46,14);
    line("A",1,22,17,30,19,40,24,44,15);
    shoulder(14,27,true);
    // 反射は金属の上だけを横切る
    if(t>=6&&t<44){
      const stripe=2*(t-6)+4;
      for(let y=2;y<=62;y++)for(let x=1;x<=61;x++){
        const c=at(x,y),d=x+Math.round(y*.5)-stripe;
        if(c&&c!=="D"&&c!=="K"&&((d>=0&&d<3)||(d>=6&&d<9)))dot(d%6===2?"C":"W",x,y);
      }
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
return breastplate_iso;
},
function(){
const boot_iso = (() => {
  // 革のブーツ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#3a2730", B: "#655058", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", I: "#ffc779", F: "#ffe6a9"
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
    const lift=pulse(t,3,11,14,22)+.58*pulse(t,23,29,30,36);
    // つま先を接地したまま踵を浮かせる
    function pt(...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        q.push(p[i]+Math.round((51-p[i+1])*lift*.103),p[i+1]-Math.round(Math.max(0,43-p[i])*.107*lift));
      }
      return q;
    }
    poly("D",...pt(5,38,12,30,29,32,43,37,55,43,58,49,57,54,51,59,43,61,36,60,24,54,23,51,20,52,6,46));
    poly("K",...pt(6,41,20,47,20,51,6,45));
    line("B",2,...pt(8,42,19,47,27,50,38,57,46,58,54,54));
    // 靴筒と甲、丸いつま先
    poly("H",...pt(7,13,34,12,35,26,38,32,48,36,55,40,58,47,54,53,45,56,36,54,23,48,6,40,5,34,8,28));
    poly("J",...pt(8,15,29,15,32,28,37,34,48,37,52,47,43,53,34,51,23,45,8,38,10,30));
    poly("O",...pt(11,17,26,20,26,27,23,35,29,39,33,43,30,47,13,39,10,31));
    line("T",3,...pt(14,21,13,30,16,34));
    line("H",2,...pt(9,34,15,36,22,35,31,29));
    line("T",1,...pt(10,36,18,38,25,35));
    ball("HJJOOOT",...pt(43,44),14.45,9.65,.22);
    curve("T",2,...pt(30,40,34,34,43,36));
    curve("I",2,...pt(36,39,40,36,48,40));
    line("F",1,...pt(38,38,41,38));
    curve("H",1,...pt(27,46,24,40,34,35));
    // 厚い折り返しと暗い履き口
    const [x,y]=pt(20,12);
    disk("O","H",x,y,16.9,8.45,8,.15);
    arc("J",5,x,y+3,14.65,8.9,.11,3.02,.15);
    arc("O",4,x,y+3,14.4,8.9,1.07,2.97,.15);
    arc("T",2,x,y+2,15.75,8.5,1.95,2.93,.15);
    oval("T",x,y,16.55,8.3,.15);
    oval("J",x,y,14.25,6.6,.15);
    oval("D",x+1,y,12.85,5.8,.15);
    arc("I",1,x,y,15.6,7.45,1.73,3.7,.15);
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
return boot_iso;
},
function(){
const glove_iso = (() => {
  // 革の手袋　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779"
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
    // 手の甲から手首へ続く革。指先から順に関節を丸める。
      poly("H",4,29,35,18,40,23,41,41,34,52,13,58,7,49,4,42);
      poly("J",6,31,35,18,40,24,39,43,33,49,13,55,8,45);
      poly("O",9,31,35,19,39,25,37,36,28,44,15,49,10,44);
      poly("T",11,33,31,25,34,30,27,39,18,43,13,41);
      line("I",1,11,36,12,40,15,43);
      for(let i=0;i<4;i++) {
        const f=pulse(t,3+3*i,10+3*i,24+3*i,33+3*i);
        const x=8+i*9, b=33-3*i;
        const u=x+i-1+Math.round(2*f),v=[22,14,6,7][i]+Math.round([5,7,8,7][i]*f);
        const p=[x,b,4.2,x,b-6,4.4,u,v,4.2];
        tube("jjjHH",x,b-1,4.8,x,b-6,5.1,u,v,5.1);
        tube("HJJOOT",...p);
        line("J",1,x+3,b-1,x+3,b-5,u+3,v+1);
        line("T",2,u-1,v-2,u-2,v,x-2,b-5);
        line("I",1,u-2,v-2,u,v-3,u+1,v-3);
        if(f>.28) {
          const j=v+1+Math.round(2*f);
          line("H",2,u-3,j+1,u,j+2,u+3,j);
          line("T",1,u-3,j-1,u,j,u+3,j-2);
          line("O",1,u+1,v-1,u+2,v+1);
        }
      }
      // 親指の付け根と縫い目
      tube("HHH",36,38,7.5,46,29,6.5,52,22,6.2);
      tube("HJJOOOT",35,39,6.8,46,29,5.8,52,22,5.5);
      line("H",1,37,32,45,24);
      line("I",1,46,25,50,20,52,19);
      line("J",1,23,46,31,39,34,34,38,31);
      line("H",1,29,45,35,41,40,35);
      for(let i=0;i<3;i++) line("T",1,29+i*4,42-i*4,30+i*4,41-i*4);
      rim("H","j",9,48,36,39,43,42,43,54,18,63,9,59);
      poly("T",10,48,35,39,42,42,17,51);
      poly("J",16,52,42,43,42,53,17,62);
      poly("O",17,52,40,44,39,50,18,58);
      line("H",1,10,48,35,39,42,42);
      line("I",1,16,51,33,45);
      line("T",1,18,53,33,48);
      line("H",2,34,46,34,55);
      line("J",1,12,50,13,57,15,59);
      line("H",1,21,58,32,54);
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
return glove_iso;
},
function(){
const cloak_iso = (() => {
  // マント　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231426", W: "#fffefd", M: "#811028", E: "#bd142f", R: "#f53342",
    P: "#ff8880", j: "#4b0f28", H: "#85391f", G: "#ffbd22", Y: "#ffed79"
  };
  const ink = new Array(size*size);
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
  function draw(t,a) {
    // ひだごとに裾の奥行きを変え、首の位置を固定する。
      function cloth(c,...p) {
        for(let i=0;i<p.length;i+=2) {
          const x=p[i],y=p[i+1],f=Math.max(0,y-9)/46;
          p[i]+=Math.round(f*(3*Math.sin(a-y*.09)-3.5));
          p[i+1]+=Math.round(f*1.65*Math.sin(x*.17+a*2));
        }
        poly(c,...p);
      }
      cloth("j",25,8,49,7,54,14,56,27,60,38,63,44,57,48,49,49,36,58,23,56,15,54,6,47,14,40,20,24);
      cloth("M",26,9,51,10,54,22,60,39,63,43,52,47,47,44,41,52,29,54,17,52,7,47,18,34);
      cloth("E",48,11,52,14,53,25,57,37,61,43,54,44,48,40,46,32);
      cloth("R",49,15,51,19,52,30,56,41,52,38,49,31);
      cloth("P",50,19,51,22,51,28);
      cloth("j",40,13,47,15,47,29,48,43,53,47,49,51,42,55,36,59,32,56,39,38);
      cloth("M",33,13,44,14,45,25,45,39,48,49,43,54,36,59,24,56,18,53);
      cloth("E",36,15,43,14,42,35,44,48,40,53,35,56,26,53,24,50,31,32);
      cloth("R",39,15,42,16,40,29,39,41,34,52,28,51,26,48,34,31);
      cloth("P",39,19,38,29,33,41,35,32);
      cloth("j",31,13,39,15,34,23,29,39,27,49,22,55,12,52,6,47,17,40);
      cloth("M",25,11,37,14,31,27,26,41,20,53,11,50,6,47,13,38,19,24);
      cloth("E",25,11,35,14,29,26,23,42,17,50,7,47,17,33);
      cloth("R",27,11,33,16,26,27,21,38,12,46,18,32,22,21);
      cloth("P",27,15,29,16,24,24,20,33,22,23);
      // 首を囲む折り返しと金の留め具
      oval("j",37,9,16.5,8.3);
      oval("E",37,7,16.4,7.4);
      oval("M",38,7,11.4,5.3);
      oval("j",38,8,10.2,4.2);
      poly("R",21,7,27,2,34,0,41,0,31,3,28,7,34,10,40,12,42,16,33,14,22,11);
      line("P",2,23,7,28,3,34,2);
      line("E",2,22,10,32,13,39,14);
      poly("M",45,11,49,5,52,6,54,11,52,14,45,17);
      poly("R",44,11,49,4,52,6,52,10,46,14);
      line("P",1,46,11,51,7);
      ball("HGGYYW",43,14,5.3,5.6,-.18);
      arc("H",1,43,14,5,5,-1.8,4.65,-.18);
      rect("W",41,11,2,2);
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
return cloak_iso;
},
function(){
const belt_iso = (() => {
  // 革のベルト　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", G: "#ffbd26", Y: "#ffef7d", I: "#ffc779"
  };
  const ink = new Array(size*size);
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    // 輪の奥に見える革の内側と、厚みのある切り口。
      disk("T","H",29,22,28.4,14.4,14);
      oval("H",29,22,25.4,11.4);
      oval("J",29,24,24.4,11.4);
      arc("O",2,29,26,22.5,10.5,3.42,5.67);
      oval("",29,36,25.5,11.5);
      arc("j",1,29,36,25.5,11.6,Math.PI,Math.PI*2);
      arc("I",1,29,22,27.4,13.6,3.43,4.94);
      for(let i=0;i<=56;i++){
        const x=1+i,front=22+Math.round(14*Math.sqrt(1-((x-29)/28)**2));
        const c=i<4?"J":i<22?"O":i<35?"J":"H";
        rect("j",x,front,1,15);
        rect(c,x,front+1,1,12);
        rect(i<28?"T":"J",x,front,1,2);
        dot(i<30?"J":"H",x,front+10);
      }
      arc("I",1,29,22,28,14,1.93,2.86);
      const dy=Math.sin(a)*.13;
      function end(x,y){return y+Math.round(Math.max(0,x-43)*dy);}
      for(let x=32;x<=62;x++) {
        const cut=Math.max(0,x-56);
        const y=end(x,34-Math.round((x-32)*.32)),h=14-2*cut;
        rect("j",x,y+cut,1,h+2);
        rect("J",x,y+cut+1,1,h-1);
        rect("O",x,y+cut+1,1,Math.max(1,h-4));
        dot("T",x,y+cut+1);
      }
      for(const x of [45,51,57]){
        const y=end(x,41-Math.round((x-32)*.32));
        oval("T",x,y+1,1.5,2);
        oval("j",x,y,1.5,1.6);
        dot("K",x+1,y);
      }
      rim("J","j",34,33,39,31,43,32,43,50,37,52,34,50);
      poly("T",35,33,39,32,41,33,37,35);
      line("O",2,38,35,38,50);
      line("I",1,38,35,38,43);
      // 奥側の縁を先に置き、正面に金具の輪とピンを重ねる。
      const frame=[15,37,17,35,32,32,34,34,34,49,32,51,17,54,15,52,15,37];
      for(const [c,w,dx,dy] of [["K",6,-2,-1],["H",5,-2,-1],["Y",4,-1,-2],["H",5,0,0],["G",4,0,0]]) {
        line(c,w,...frame.map((v,i)=>v+(i%2?dy:dx)));
      }
      poly("Y",13,34,16,32,31,29,34,31,32,32,16,36);
      poly("G",16,36,18,34,32,31,34,33,34,35,17,38);
      line("Y",1,16,35,18,34,32,31);
      poly("G",16,52,18,51,32,48,34,50,32,52,17,55);
      line("Y",1,18,51,31,48);
      line("W",1,14,37,14,41);
      line("Y",1,16,52,18,53,31,50);
      line("O",1,33,36,33,48);
      line("j",5,17,46,26,44);
      line("G",4,15,45,26,43);
      line("Y",1,15,44,25,42);
      if(t>=12&&t<29) {
        const x=t+4,y=34-Math.round((x-17)/5);
        line("W",1,x-1,y,x+1,y);
        line("W",1,x,y-1,x,y+1);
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
return belt_iso;
},
function(){
const arrow_iso = (() => {
  // 矢　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#79381c", O: "#b16126", T: "#e79842",
    I: "#ffda80"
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
    const advance=Math.round(3*pulse(t,4,10,14,27));
      const f=(c,...p)=>poly(c,...p.map((v,i)=>v+(i%2?-advance:advance)));
      const s=(c,w,...p)=>line(c,w,...p.map((v,i)=>v+(i%2?-advance:advance)));
      // 軸の向こう側と手前側の矢羽は別々の面を持つ。
      f("D",4,46,6,35,21,27,23,36);
      f("A",5,44,7,35,20,28,19,37);
      f("W",7,40,8,35,19,29,17,34);
      s("C",1,10,41,11,34);
      s("S",1,15,39,16,31);
      f("B",6,46,24,37,28,45,13,53,7,51);
      f("A",7,46,24,38,28,43,12,51);
      f("C",8,46,23,39,25,41,11,48);
      s("W",1,10,47,24,40);
      s("S",1,15,44,20,47);
      s("S",1,19,42,24,45);
      f("H",1,44,46,21,50,26,4,50,1,49);
      f("O",1,44,46,21,49,24,3,48,1,47);
      f("T",1,44,47,21,48,22,3,46);
      s("I",1,6,42,36,27);
      s("H",1,1,46,3,48,4,49);
      f("H",37,23,43,20,51,26,44,30,41,29,37,26);
      f("O",38,23,44,20,49,25,44,28);
      s("T",2,39,23,43,26);
      s("I",1,39,23,42,22);
      // 矢じりの稜線と刃の下の厚み。
      f("D",33,19,60,12,60,15,51,33,47,32,33,22);
      f("S",33,19,60,12,51,30,48,31);
      f("A",33,19,60,12,43,25,40,25);
      f("C",33,19,60,12,42,24);
      f("W",35,19,54,14,40,22);
      f("B",43,25,60,12,51,30);
      f("S",44,25,59,13,51,27,49,28);
      s("C",1,42,25,60,12);
      s("A",1,44,27,49,30);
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
return arrow_iso;
},
function(){
const ring_iso = (() => {
  // 指輪　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd"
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
  function draw(t,a) {
    // 金の帯の外側と内側。手前の丸い縁で裏の縁を隠す。
      for(let x=-30;x<=30;x++) {
        const v=Math.round(16.9*Math.sqrt(1-(x/30.35)**2)),u=x+32;
        rect("H",u,26-v,1,11+v*2);
        rect("J",u,26-v,1,9+v*2);
        const front=x<-26?"O":x<-18?"T":x<-4?"G":x<8?"T":x<19?"O":x<25?"J":"H";
        rect(front,u,26+v,1,6);
        if(Math.abs(x)<=21) {
          const h=Math.round(11.29*Math.sqrt(1-(x/21.3)**2));
          rect("H",u,26-h,1,2*h+1);
          rect(x<-14?"J":x<5?"O":x<14?"J":"H",u,27-h,1,7);
          rect(x<4?"T":"O",u,32-h,1,2);
          rect("",u,35-h,1,Math.max(0,h*2-8));
        }
      }
      // 立ち上がりのある上面を重ねる。
      for(let i=-30;i<=30;i++) for(let j=-18;j<=18;j++) {
        const r=Math.hypot(i,j*1.78);
        if(r<20.3||r>30.5)continue;
        let c=r<22?"O":r<24?"G":r<28?"Y":"G";
        if(j<0&&r<23)c="J";
        if(i<-12&&j<=2)c=r<22?"T":r<25?"Y":r<29?"F":"I";
        if(j>1&&r<23.5)c=i<8?"F":"I";
        if(i>15&&j>1)c=r<23?"Y":r<28?"G":"T";
        dot(c,32+i,26+j);
      }
      arc("I",1,32,26,29,16,3.75,5.35);
      arc("W",2,32,26,26,14.5,3.13,3.96);
      arc("Y",1,32,28,29.5,16.5,1.76,2.73);
      arc("F",1,32,27,23,12.5,1.83,2.44);
      arc("O",1,32,33,29.5,16,1.08,2.63);
      const theta=a-2.4;
      for(let i=7;i>=0;i--) {
        const q=theta-.052*i;
        oval(i<5?"W":"Y",32+Math.round(26*Math.cos(q)),26+Math.round(14.5*Math.sin(q)),i<4?1.4:.45);
      }
      const r=Math.round(2.7*pulse(t,30,36,38,44));
      if(r) {
        const x=32+Math.round(26*Math.cos(theta)),y=26+Math.round(14.5*Math.sin(theta));
        line("W",1,x-r,y,x+r,y);
        line("W",1,x,y-r,x,y+r);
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
return ring_iso;
},
function(){
const necklace_iso = (() => {
  // ネックレス　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", G: "#ffbd19",
    Y: "#ffeb67", a: "#161f68", b: "#184bcc", c: "#148af0", d: "#3dcfff",
    n: "#9bfbff"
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
    const dx=Math.round(3*Math.sin(a)),dy=-Math.round(.6*Math.sin(a)**2);
      // 金の鎖。両端を留め、下の環に近いほど大きく揺らす。
      function chain(x,y,u,v,count) {
        const points=[];
        for(let i=0;i<=count;i++) {
          const g=i/count,f=1-g;
          points.push([Math.round(x*f*f+u*2*g*f+g*g*37+dx*g),Math.round(y*f*f+v*2*g*f+g*g*(34+dy))]);
        }
        for(let i=1;i<=count;i++){
          const [x,y]=points[i-1],[r,s]=points[i];
          line("H",4,x-1,y+1,r-1,s+1);
          line(i%2?"G":"J",3,x,y,r,s);
          line(i%2?"Y":"G",2,x,y,r,s-1);
          if(i%2)line("W",1,x-1,y-1,Math.round((x+r)/2)-1,Math.round((y+s)/2)-1);
          else dot("Y",x,y+1);
          dot("H",r,s+1);
        }
        ball("HGGYW",x,y,2.6,2.2);
      }
      chain(5,9,10,28,9);
      chain(55,3,56,20,9);
      const x=37+dx,y=34+dy;
      function face(c,...p){poly(c,...p.map((v,i)=>v+(i%2?y:x)));}
      function edge(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?y:x)));}
      // 吊り環と、斜め手前を向いた金の台座。
      ball("HJGGY",x-1,y+1,4.4,5.3);
      ball("HGYW",x,y,3.7,4.4);
      oval("H",x+1,y+1,1.65,2.1);
      edge("Y",2,-1,2,0,7);
      face("H",-2,4,-9,11,-13,18,-13,22,-9,27,-4,29,3,29,9,25,10,18,3,6);
      face("J",-2,4,-10,13,-12,18,-11,23,-8,26,-4,27,1,22,1,5);
      face("G",0,4,-2,6,-9,15,-10,21,-8,25,-4,28,2,28,8,25,11,20,10,15,3,5);
      edge("Y",2,-9,20,-8,16,-4,10,0,5,3,6,7,12);
      edge("W",1,-9,19,-8,16,-5,12);
      face("a",1,6,-7,16,-8,21,-4,26,2,26,8,23,9,18,7,14);
      face("b",1,8,-6,16,-7,20,-4,24,2,24,7,21,7,17);
      face("c",1,8,-6,17,-2,21,3,20,6,15);
      face("d",1,8,-6,17,-4,20,0,17,3,12);
      face("n",0,10,-5,17,-3,18,1,14);
      edge("W",2,-4,16,-2,13);
      edge("d",1,4,22,6,20,7,17);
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
return necklace_iso;
},
function(){
const key_plain_iso = (() => {
  // 鍵　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 8;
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const tilt=.077*Math.sin(a);
      const pt=(...p)=>turn(28,28,tilt,...p);
      function plate(c,h,...p){poly(c,...pt(...p).map((v,i)=>v+(i%2?h:0)));}
      function bevel(c,w,...p){line(c,w,...pt(...p));}
      // 台形に面を取った軸と二枚の歯。先に下の厚みを重ねる。
      const key=[13,34,49,16,60,22,55,25,48,22,44,24,50,27,44,30,38,27,19,37];
      for(let i=6;i>0;i--)plate(i>=5?"D":i>1?"B":"S",i,...key);
      const [x,y]=pt(13,37);
      disk("S","D",x,y,14.4,8.4,6,tilt);
      arc("B",3,x,y+3,13,8,.54,3.02,tilt);
      plate("A",0,...key);
      plate("C",0,13,34,49,16,51,17,15,35);
      bevel("W",2,21,31,47,18);
      bevel("C",1,51,18,59,22,55,24);
      bevel("S",1,48,21,55,25);
      bevel("C",2,40,23,48,27);
      bevel("S",1,38,26,44,29);
      bevel("S",1,20,36,38,27);
      plate("B",3,14,32,21,28,31,33,23,37);
      plate("C",0,13,31,20,27,31,33,24,37);
      plate("A",0,14,32,18,30,28,35,23,38);
      bevel("W",1,19,28,28,33);
      bevel("S",1,20,35,24,37,31,33);
      // 持ち手の開口部には反対側の内壁だけが見える。
      oval("A",x,y,14.3,8.3,tilt);
      arc("C",3,x,y,12.5,6.8,2.74,5.48,tilt);
      arc("W",1,x,y,13.5,7.6,3.27,4.78,tilt);
      arc("S",1,x,y,14,8,.17,2.54,tilt);
      oval("D",x,y,8,4.8,tilt);
      oval("B",x,y+1,7.7,4.5,tilt);
      oval("S",x,y+2,7.5,4,tilt);
      for(let i=-7;i<=7;i++) {
        const h=Math.round(4.38*Math.sqrt(1-(i/7.7)**2));
        rect("",x+i,y+3-h+Math.round(tilt*i),1,2*h-2);
      }
      arc("C",1,x,y,8.1,4.9,.13,2.76,tilt);
      for(const [u,v,start] of [[55,21,6],[44,26,16]]) {
        const r=Math.round(2.5*pulse(t,start,start+5,start+6,start+12));
        if(r) {
          const [p,q]=pt(u,v);
          line("W",1,p-r,q,p+r,q);
          line("W",1,p,q-r,p,q+r);
        }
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
return key_plain_iso;
}
]);
