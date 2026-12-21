window.pixelBatch("1461-iso",[
function(){
const orca_iso = (() => {
  // シャチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#161328", D: "#24203a", B: "#3c405d", S: "#747e9d", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const y=Math.round(.8*Math.sin(a-1)),beat=y+Math.round(3*Math.sin(a-.37))*1.35;
    // 左上に返る二股の尾びれ
    poly("D",20,26+y,10,26+beat,3,27+beat,1,26+beat,7,22+beat,10,20+beat,8,15+beat,7,10+beat,12,12+beat,17,18+beat,19,21+beat);
    poly("B",4,25+beat,11,20+beat,10,14+beat,15,18+beat,18,23+beat,12,22+beat);
    line("S",1,9,13+beat,13,16+beat);
    tube("DDB",13,22+beat,4.15,29,30+y,10.5);
    poly("D",44,37+y,57,35+y,61,39+y,57,44+y,47,47+y);
    // 白い腹を手前に回す
    tube("KDDBB",19,24+y,6.25,36,31+y,16.3,46,36+y,16.45);
    ball("DDBBB",44,34+y,18.2,17.2,.25);
    poly("A",17,29+y,27,33+y,31,40+y,46,43+y,61,40+y,59,46+y,52,51+y,42,52+y,27,45+y);
    poly("W",22,33+y,29,35+y,32,40+y,48,45+y,61,40+y,58,46+y,51,49+y,37,47+y);
    curve("K",2,45,43+y,54,44+y,61,40+y);
    curve("D",2,47,41+y,53,43+y,60,39+y);
    curve("D",6,23,26+y,42,31+y,41,38+y,56,39+y);
    // 高い背びれと目の後ろの斑紋
    poly("D",19,25+y,25,19+y,24,11+y,19,3+y,22,3+y,29,7+y,35,14+y,38,23+y,31,26+y);
    poly("B",25,21+y,28,17+y,25,8+y,31,13+y,36,21+y);
    line("S",1,24,5+y,30,10+y,35,17+y);
    oval("C",38,32+y,7.25,4.85,.08);
    oval("W",38,31+y,6.25,3.85,.15);
    line("S",2,41,21+y,46,21+y,51,23+y);
    line("A",1,44,21+y,47,21+y);
    eye(51,36+y,3.1);
    dot("K",59,37+y);
    dot("A",52,38+y);
    // 胸びれは付け根を残して前後に振る
    const sw=Math.round(4*Math.cos(a));
    tube("K",38,41+y,6.15,32+sw*.5,51+y,5,26+sw,55+y,3.45);
    tube("DDBB",38,41+y,5.65,32+sw*.5,50+y,4.35,26+sw,55+y,2.5);
    line("S",1,37,39+y,35+sw*.5,43+y,31+sw*.55,47+y);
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
return orca_iso;
},
function(){
const sealion_iso = (() => {
  // アシカ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", S: "#90849c", W: "#fffef8", j: "#3f2227", H: "#5d322a",
    J: "#874831", O: "#ae6944", T: "#de9860", I: "#ffd391", F: "#fff0c6"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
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
    const lift=pulse(t,8,20,27,43),h=-Math.round(lift*3.5);
    const p=(...q)=>turn(42,20,lift*-.134,...q).map((v,i)=>v+(i%2?h:0));
    // 奥の前びれ、二枚の後ろびれ
    tube("jHJ",36,38,7.1,48,48,5.5,53,49,4.35);
    line("H",2,43,46,49,50,54,50);
    poly("j",21,43,9,45,4,40,1,34,6,34,15,37,20,37);
    poly("H",18,42,10,43,5,38,3,35,13,39,18,39);
    poly("j",21,41,11,41,4,44,1,48,5,50,17,49,24,46);
    poly("J",17,43,11,42,4,46,3,48,14,46);
    tube("jHJO",19,40,8.35,28,40,11.65,36,32,10.5,40,19+h,10.15);
    ball("jHJOT",24,38,11.85,10.45,-.28);
    curve("T",3,16,38,20,33,27,32);
    tube("HJOT",34,38,7.25,42,22+h,8.5);
    tube("jHJO",33,39,7.5,27,52,6.4,36,57,5.8);
    line("J",1,29,52,34,56,39,57);
    line("j",1,32,57,37,60);
    line("T",2,31,38,27,46);
    // 頭を上げるのに合わせて目、鼻と口を回す
    ball("jHJOO",41,18+h,15.35,14.1,.14);
    ball("HJOT",30,21+h,4.35,4.35,.38);
    oval("H",30,21+h,1.8,2.25);
    curve("T",3,...p(33,11,39,6,46,9));
    line("I",1,...p(37,9,42,8));
    ball("JOTI",...p(51,24),10.3,7.35,.13-lift*.17);
    oval("I",...p(52,23),8.55,4.9,.12-lift*.22);
    eye(...p(41,17),3.5,t>=33&&t<=35);
    if(t<33||t>35)dot("I",...p(43,19));
    ball("KjH",...p(57,20),4.4,3.35,-.15);
    line("S",1,...p(55,18,58,18));
    curve("H",1,...p(51,26,55,28,57,24));
    const w=Math.round(Math.sin(4*a));
    for(let i=0;i<3;i++){
      dot("J",...p(50-i,23+i));
      line(i===1?"F":"I",1,...p(49-i,24+i+w,37-i,24+i*3+w));
      line("I",1,...p(57,24+i,62,23+i*3+w));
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
return sealion_iso;
},
function(){
const manatee_iso = (() => {
  // マナティー　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#585775", S: "#8d889d", A: "#bbbed0",
    C: "#e4e4ef", W: "#fffef9"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const y=Math.round(1.3*Math.cos(a)),b=y+Math.round(3*Math.sin(a-.49));
    const paddle=Math.round(5*Math.sin(a+.4)),rise=Math.round(1.25*Math.cos(a));
    // 先の丸い一枚の尾を背中へつなぐ
    ball("DBSSA",12,20+b,10.68,11.9,-.15);
    tube("DBSA",10,21+b,6.6,23,26+y,7.4);
    curve("B",2,5,20+b,8,26+b,14,26+b);
    line("A",2,7,14+b,11,13+b,14,15+b);
    ball("DBBSSA",35,32+y,20.8,17.95,.25);
    ball("DBSSAA",42,33+y,18.15,17.5,.22);
    oval("A",32,22+y,11,4.5,.13);
    curve("C",2,25,21+y,30,18+y,39,20+y);
    curve("B",1,20,39+y,26,45+y,34,44+y);
    line("A",1,22,24+y,25,22+y);
    ball("BSA",54,43+y,8.45,9.6,.21);
    // 厚く垂れる口元
    ball("DBSAC",53,45+y,9.22,8.9,.04);
    ball("BSAA",49,43+y,7.36,7.5,.2);
    oval("B",56,41+y,1.95,1.45,.15);
    oval("D",60,41+y,1.05,1.65,.18);
    line("C",1,48,39+y,53,38+y);
    line("A",1,58,44+y,58,47+y);
    curve("B",1,56,44+y,57,50+y,52,51+y);
    for(const [x,h] of [[46,42],[49,45],[47,47],[51,43],[59,45],[60,47]])dot("S",x,h+y);
    eye(44,33+y,3.05,t===42||t===43);
    line("S",1,38,34+y,40,37+y);
    dot("B",38,30+y);
    // 手前の胸びれ
    tube("DBBSA",31,40+y,6,28+paddle*.4,48+y+rise,6.8,23+paddle,54+y+rise,4.2);
    line("A",2,31,40+y,29+paddle*.4,45+y+rise,25+paddle*.9,50+y+rise);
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
return manatee_iso;
},
function(){
const sunfish_iso = (() => {
  // マンボウ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#41446d", S: "#697fa9", A: "#a6ccef",
    C: "#dcf5fc", W: "#fffef9", b: "#2a56ae"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const up=Math.round(Math.sin(a)*3),down=Math.round(3*Math.sin(a+.61));
    const g=Math.round(1.5*pulse(t%28,3,11,15,23));
    // 上下のひれは別の位相でなびく
    poly("B",17,21,20,14,19-up,3,22-up,0,27-up,2,33,10,38,24);
    poly("S",22,18,23-up,4,28-up,7,34,20);
    line("A",2,23-up,5,26,16);
    line("D",1,20-up,8,21,16);
    poly("B",18,39,37,44,31,51,24+down,59,17+down,62,14+down,60,18+down,55);
    poly("S",23,44,31,47,20+down,59,22+down,53);
    line("D",1,20,45,19+down,54);
    // 後ろの波打つ縁と薄い銀の胴
    for(const [x,y] of [[16,19],[12,26],[13,33],[17,39]]){
      oval("D",x,y,7.05,6.6,.27);
      ball("DBSSA",x+1,y,6.5,5.9,.32);
    }
    ball("DBSSAC",33,31,21.4,18.7,.24);
    ball("BSAAA",35,31,19.65,17.8,.25);
    oval("C",39,38,15.45,10.3,-.12);
    oval("W",41,38,11.3,7.75,-.21);
    curve("S",4,22,19,34,10,47,23);
    curve("C",2,25,22,31,17,37,19);
    line("A",2,45,27,51,31);
    eye(45,30,4.1);
    dot("b",47,32);
    curve("S",1,34,28,38,31,36,36);
    tube("BSAC",34,31,3.8,27,34,5.4,22,34,3);
    line("S",1,24,34,30,33);
    // 小さく開く口
    oval("D",54,38+g*.5,4.7,4.21+g*.5);
    ball("BSA",54,40+g,4.3,2.3,-.23);
    ball("ACW",54,36,4.25,2.8,-.18);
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
return sunfish_iso;
},
function(){
const swordfish_iso = (() => {
  // カジキ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 18;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#4a537e", S: "#6888b9", C: "#dbf1ff", W: "#fffef9",
    a: "#153b84", b: "#0b61bb", c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const beat=Math.cos(a),y=Math.round(.9*Math.sin(a));
    const h=.86+.14*Math.sin(a+.4);
    const p=(...q)=>q.map((v,i)=>i%2?Math.round(20+y+(v-20)*(.89+.1*beat)):Math.round(15+(v-15)*(.89+.078*beat)));
    // 三日月の尾
    poly("a",...p(20,22,13,24,6,31,0,33,5,27,8,20,7,14,2,4,8,7,13,14,15,18));
    poly("b",...p(14,20,9,23,6,29,12,24,17,22));
    line("c",2,...p(5,8,9,12,11,18,11,23,6,29));
    line("d",1,...p(6,9,9,13,11,17));
    // 背びれ
    const sail=(...q)=>q.map((v,i)=>i%2?23+y+Math.round((v-23)*h):v);
    poly("a",...sail(20,23,23,17,23,6,21,1,28,4,35,11,39,25));
    poly("b",...sail(24,20,26,6,32,10,37,23));
    line("c",2,...sail(25,5,30,9,36,19));
    line("b",1,...sail(25,7,29,18));
    // 長い上あご、濃紺の背と銀の腹
    const b=(...q)=>q.map((v,i)=>i%2?v+y:v);
    poly("a",...b(11,18,22,18,31,17,41,23,46,31,61,39,62,41,44,35,38,38,28,36,16,27,11,23));
    poly("B",...b(14,22,30,26,40,31,46,34,42,37,36,38,25,34));
    poly("C",...b(17,24,29,27,40,30,44,34,37,36,28,34));
    poly("W",...b(19,25,32,30,41,32,36,35,27,33));
    poly("b",...b(16,21,28,18,38,22,43,29,32,29,25,26));
    poly("c",...b(16,21,30,20,37,22,38,25,28,26));
    line("d",2,...b(19,22,31,22,35,23));
    line("n",1,...b(23,22,28,22));
    line("S",1,...b(44,32,61,40));
    line("C",1,...b(45,32,57,38));
    line("K",1,...b(40,34,45,34));
    eye(40,29+y,2.52);
    poly("a",...b(35,28,31,37,20,43,25,36,29,30));
    line("c",2,...b(30,30,27,36,23,40));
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
return swordfish_iso;
},
function(){
const seabream_iso = (() => {
  // タイ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", M: "#831933", E: "#cf3142", R: "#ff5c60",
    P: "#ff9582", J: "#ae4621", G: "#ffbb32", I: "#ffcaad", F: "#fff1d9",
    b: "#2a56ae", c: "#258ee8", n: "#bcf4ff"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const f=.88+.12*Math.cos(2*a),s=Math.round(Math.sin(2*a)),sw=Math.round(4*Math.sin(a));
    const p=(...q)=>q.map((v,i)=>i%2?v+s:Math.round(16+(v-16)*f));
    poly("M",...p(20,23,11,17,2,13,1,13,5,24,1,36,4,35,10,32,17,29));
    poly("E",...p(17,24,4,16,8,24,3,33,17,28));
    poly("P",...p(15,24,6,19,10,25,6,31,14,27));
    // 背びれの棘と腹びれ
    poly("M",21,32,38,40,42,51,35,52,25,44,20,45);
    line("R",2,26,42,33,47,39,48);
    for(const [x,y] of [[15,15],[21,10],[28,9],[36,8],[44,12]]){
      poly("M",x-1,y+13,x+2,y,x+9,y+14);
      poly("R",x+1,y+11,x+3,y+4,x+7,y+13);
      line("P",1,x+3,y+4,x+4,y+7);
    }
    tube("MERRP",18,25,7.5,35,30,17.1,46,35,14.8,54,38,8.9);
    oval("I",39,36,18.7,11.8,.25);
    oval("F",42,39,15.65,9.2,.2);
    oval("R",36,29,21.1,12.7,.26);
    oval("P",33,27,17.8,8.65,.25);
    line("I",2,22,23,31,21,37,22);
    for(const [x,y] of [[20,26],[26,25],[32,23],[37,26],[42,23],[29,30],[23,31]]){
      rect("c",x,y,2,2);
      dot("n",x,y-1);
    }
    curve("E",2,43,28,39,38,45,43);
    oval("J",51,34,5.35,5.35);
    oval("G",51,34,4.8);
    eye(51,34,3.85);
    dot("I",52,36);
    const g=Math.round(2*pulse(t,9,15,19,26));
    oval("M",57,42+g*.48,5.1,3.2+g*.48,-.21);
    oval("E",57,44+g,4.9,2.4,-.21);
    oval("I",57,44+g,4.1,1.25,-.21);
    oval("P",58,40,4.45,1.77,-.21);
    line("M",1,53,43,61,41);
    tube("MEERP",36,35,4.15,30+sw*.4,38,5.7,22+sw,40,3);
    line("P",2,34,34,29+sw*.4,35,24+sw,39);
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
return seabream_iso;
},
function(){
const salmon_iso = (() => {
  // サケ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 15;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#6e93a2", A: "#b4c6ce",
    C: "#daefff", W: "#fffef9", P: "#db817e", Q: "#183346", Z: "#226574",
    X: "#71c6bc", p: "#ffb5a0"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const b=Math.sin(a*2),dy=Math.round(Math.cos(a)),flow=(1-Math.cos(a*2))*.5;
    const tail=(...q)=>q.map((v,i)=>i%2?Math.round(17+(v-17)*(.91+.1*Math.cos(2*a))+b+dy):Math.round(14+(v-14)*(.9+.16*b)));
    poly("Q",...tail(20,22,9,11,3,7,2,14,4,20,2,28,9,28,18,25));
    poly("Z",...tail(16,22,5,11,7,20,4,26,13,24));
    poly("S",...tail(14,22,7,15,9,21,6,25));
    line("A",1,...tail(5,12,9,17,11,21));
    const p=(...q)=>q.map((v,i)=>i%2?v+dy:v);
    poly("Q",...p(15,22,14,11,18,13,22,20,26,20,34,8,37,24,47,28));
    poly("Z",...p(27,22,33,12,35,20,35,24));
    poly("S",...p(16,26,17,35,24,32,29,43,39,36));
    tube("QBSACC",16,23+dy,4.55,33,30+dy,11.7,46,34+dy,11.2,57,39+dy,5.85);
    poly("W",...p(19,26,33,32,48,34,60,39,57,44,43,44,30,39));
    poly("Q",...p(13,22,16,18,31,17,45,22,51,25,55,29,61,38,52,35,39,31,29,29));
    poly("Z",...p(14,22,25,19,34,20,45,23,53,30,48,31,39,29));
    poly("X",...p(15,23,27,21,35,22,46,27,41,31,27,28));
    line("C",2,...p(15,25,27,26,43,32));
    line("P",3,...p(16,25,32,30,43,35));
    line("p",1,...p(19,25,31,28,43,33));
    for(const [x,y] of [[22,21],[27,23],[30,20],[35,23],[39,25],[44,25],[42,28],[32,26]])rect("Q",x,y+dy,2,1);
    // 尾を打つたびにえらぶたが開く
    const g=Math.round(3.4*flow);
    oval("B",47-g,35+dy,4.3+g*.4,7.3,.09);
    oval("A",48-g*.8,34+dy,4.44+g*.45,6.5,.15);
    curve("C",2,...p(45-g,31,43-g,37,48,39));
    eye(53,34+dy,3.22);
    line("D",1,...p(55,40,58,41,62,40));
    line("C",1,...p(55,39,59,39));
    rim("S","B",...p(39,33,37,40,28,44,30,38));
    line("A",2,...p(36,35,30,41));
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
return salmon_iso;
},
function(){
const catfish_iso = (() => {
  // ナマズ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#2e2431", B: "#55414a", S: "#84656a", A: "#b69482",
    C: "#edd3b4", W: "#fffef8", T: "#f29c4f"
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const twist=Math.round(3*Math.sin(a)),w=Math.round(3*Math.sin(a*2));
    const p=(x,y)=>[x+Math.round(twist*(24-x)*.045),y+Math.round(twist*(31-y)*.098)];
    // くねる尾とその下を走る長い尻びれ
    tube("DBS",...p(10,11),5.45,...p(11,20),6.1,22,32,7.55,35,39,8.25);
    curve("D",5,...p(6,15),...p(4,31),20,45,35,46);
    curve("B",2,...p(6,14),...p(7,32),21,42,35,44);
    curve("A",2,...p(9,12),...p(10,24),20,30);
    poly("D",20,27,24,16,27,14,31,16,37,25);
    line("S",2,23,24,26,17,30,20);
    tube("DDBSS",22,31,8.75,34,33,13.6,43,37,13.65);
    ball("DDBBS",42,35,16.95,12.45,.2);
    oval("A",44,43,14.6,6.38,-.12);
    oval("C",46,43,10.8,4.62,-.12);
    oval("B",43,35,16.6,9.15,.16);
    oval("S",37,30,11.6,4.3,.21);
    line("A",2,31,28,36,28,41,29);
    curve("D",2,34,40,43,47,58,40);
    curve("S",1,38,40,48,44,57,39);
    for(const [x,y,r] of [[55,32,2.6],[39,35,3.55]]){
      oval("T",x,y+.3,r+.75,r+.68);
      eye(x,y,r);
    }
    tube("DDB",29,39,4,22,42,4.55,16,40,2.65);
    // 長いひげは根元を固定
    for(const [width,c] of [[3,"K"],[1,"S"]]){
      curve(c,width,38,41,23,42,16,49,15+w,58);
      curve(c,width,55,40,61,38,61,28+Math.round(2*Math.sin(a)));
      curve(c,width,46,44,55,45+Math.round(Math.sin(a+.4)),60+Math.round(2*Math.sin(a+.4)),54+Math.round(Math.sin(2*a)));
    }
    line("A",1,36,41,31,42);
    line("A",1,48,45,52,46);
    curve("D",1,40,42,46,46,54,42);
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
return catfish_iso;
},
function(){
const scallop_iso = (() => {
  // ホタテ　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", P: "#ff8980", H: "#752235", J: "#b43938", O: "#eb5b40",
    T: "#ff8960", I: "#ffbe87", F: "#ffeed0"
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
    const gape=pulse(t,5,18,25,33)+.39*pulse(t,33,37,38,42);
    // 蝶番と両耳
    rim("O","H",29,41,15,45,10,56,26,53,32,61,40,58,43,51,57,51,51,37);
    poly("T",28,44,16,48,13,53,31,50);
    poly("I",36,46,48,39,54,49,44,48);
    oval("J",33,53,9.5,5.45,-.25);
    arc("P",2,33,54,8,4.45,.33,2.67,-.25);
    // 扇状の放射肋と、開いたとき奥に見える殻
    const ends=[[10,42],[6,33],[8,23],[14,15],[22,9],[32,7],[42,8],[51,14],[56,22],[57,30],[53,38]];
    for(const [x,y] of ends){
      tube("H",31,48,6.5,x,y,5.3);
    }
    for(const [x,y] of ends){
      tube("HP",31,48,4.1,x,y+1,4.8);
    }
    const ribs=ends.map(([x,y],j)=>[Math.round(x+1.4),Math.round(y+3+(50-y)*.18*gape),j]);
    for(const [x,y] of ribs)tube("J",34,50,5.8,x,y,5.5);
    for(const [x,y,i] of ribs){
      const u=34+(i-5)*.85,v=50-Math.abs(i-5)*.42,r=4.26;
      tube("JOTTI",u,v,1.88,x,y,r);
      const h=(x-u)*.57,k=(y-v)*.57;
      line("I",2,u+h-1,v+k-1,x-1,y-1);
      line("F",2,x-2,y,x-1,y-2);
      if(i>0){
        const [l,m]=ribs[i-1];
        line("O",1,u,v,Math.round((x+l)*.5),Math.round((y+m)*.5));
      }
    }
    oval("T",34,50,6.6,3.7,-.22);
    line("I",2,31,50,34,51,37,49);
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
return scallop_iso;
},
function(){
const conch_iso = (() => {
  // 巻き貝　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#923039", E: "#de5f57", P: "#ffa891",
    H: "#773a21", J: "#9c5525", O: "#c47e3b", T: "#e9a656", I: "#ffd18e",
    F: "#fff3bc"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const swing=Math.sin(a),p=(...v)=>turn(32,52,.052*swing,...v);
    // 先端から螺旋が広がる
    poly("J",...p(4,5,11,5,25,11,12,27,5,16));
    poly("I",...p(5,6,10,6,21,11,10,20,6,14));
    line("F",2,...p(6,7,11,8));
    for(const [x,y,r,h] of [[18,18,10.6,10.1],[25,25,14.85,13.4],[35,35,20.5,18.25]]){
      const [cx,cy]=p(x,y);
      oval("H",cx,cy,r+.9,h+.9,-.46);
      ball("HJOTIF",cx,cy,r,h,-.46);
      arc("J",3,cx,cy+1,r*.91,h*.85,2.66,4.94,-.48);
      arc("T",2,cx,cy+1,r*.85,h*.72,2.75,5.04,-.46);
      arc("W",1,cx,cy+1,r*.73,h*.61,3.28,4.5,-.46);
    }
    curve("O",5,...p(23,47,28,33,42,23,50,24));
    curve("J",2,...p(27,48,33,33,45,24,51,26));
    curve("F",2,...p(25,47,29,38,36,33));
    // 厚く反った外唇と桃色の殻口
    poly("H",...p(30,46,44,29,54,26,60,34,60,42,52,51,60,60,50,59,39,55,29,55));
    poly("I",...p(31,47,46,30,54,27,59,34,58,42,49,50,57,58,48,56,39,53,30,53));
    poly("F",...p(32,49,43,33,51,28,56,30,58,36,55,42,47,49,55,56,41,51,31,52));
    poly("P",...p(34,50,42,37,51,32,55,34,55,41,46,49,50,54,41,50));
    oval("E",...p(45,42),8.65,5.2,-.65);
    oval("M",...p(44,42),6.75,3.9,-.64);
    line("W",2,...p(32,49,39,38,47,31,51,30));
    const d=Math.round(3*swing);
    line("I",2,48+d,46-d,50+d,43-d);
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
return conch_iso;
}
]);
