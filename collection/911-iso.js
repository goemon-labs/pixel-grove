window.pixelBatch("911-iso",[
function(){
const swallow_iso = (() => {
  // ツバメ　12fps・30コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#5495d2", C: "#daeaff",
    W: "#fffefd", E: "#952429", R: "#d64322", T: "#ea9647", G: "#ffbf2f",
    a: "#161e49", b: "#29469b"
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
    const f=t<18?Math.cos(t*Math.PI/3):1;
    const h=Math.round(1.5*Math.sin(a));
    // 両翼で付け根の前後と上下の振れ幅を変える
    const u=45-Math.round(6*f),v=16-Math.round(14*f)+h;
    rim("a","K",30,28+h,32,v+10,36,v+4,u,v,u+5,v+3,u+3,v+3,u+4,v+6,49,23+h,44,30+h);
    poly("b",35,24+h,37,v+6,u+1,v+2,u+2,v+4,43,24+h);
    line("S",1,37,23+h,39,v+7,u,v+3);
    // 二股の尾
    rim("a","K",30,30+h,17,25+h,10,20+h,3,8+h,13,17+h,22,21+h,27,25+h,25,31+h,12,33+h,1,39+h,9,30+h,17,27+h);
    line("b",2,7,33+h,15,29+h,24,28+h);
    line("S",1,13,30+h,16,29+h);
    line("b",1,10,17+h,15,21+h,19,23+h);
    // 白い腹と喉
    ball("BBCCWW",36,33+h,16.8,9.8,.35);
    poly("a",16,25+h,24,20+h,39,23+h,47,32+h,42,38+h,31,35+h,19,30+h);
    ball("aabbS",37,29+h,14.6,9.3,.32);
    ball("aaabb",48,32+h,10.4,9.2,.27);
    poly("E",39,34+h,50,33+h,56,36+h,50,42+h,46,43+h,40,39+h);
    poly("R",43,35+h,51,35+h,54,38+h,48,41+h,45,40+h);
    line("T",1,44,37+h,48,39+h);
    line("R",2,46,28+h,52,27+h,56,30+h);
    eye(47,32+h,2.45);
    rim("G","K",51,34+h,56,32+h,62,38+h,54,38+h);
    line("D",1,53,36+h,59,37+h);
    // 手前の鎌形の翼
    const x=7+Math.round(4*f),y=32-Math.round(24*f)+h;
    const j=26+h-Math.round(9*f),k=35+h-Math.round(4*f);
    if(f<0){
      rim("a","K",35,30+h,28,30+h,17,35+h,x,y,x+8,y+f*3,23,k+5,36,37+h);
      poly("b",33,32+h,24,33+h,16,39+h,x+3,y+f*4,20,k+3,32,36+h);
      line("S",1,31,33+h,22,35+h,15,41+h,x+5,y+f*6);
      return;
    }
    rim("a","K",37,30+h,30,j,20,j-2,x,y,x+3,y+4*f,x+1,y+3*f,15,k,22,k+3,33,37+h,38,34+h);
    poly("b",34,31+h,28,j+2,20,j+1,x+3,y+3*f,19,k-3,26,k,33,35+h);
    line("S",2,33,31+h,27,j+3,21,j+2,x+6,y+5*f);
    line("a",1,15,k-5,28,k,32,35+h);
  }
  return function(frame = 0) {
    const t = frame % 30;
    ink.fill("");
    draw(t, 2*Math.PI*t/30);
    
    ctx.clearRect(0, 0, size, size);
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
return swallow_iso;
},
function(){
const eagle_iso = (() => {
  // ワシ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", j: "#381d22", H: "#623329", J: "#904c2d",
    O: "#c37538", T: "#ef9714", G: "#ffbf2f", Y: "#fff28a"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const tense=pulse(t,8,16,24,38),lift=Math.round(3*tense);
    function claw(u,v){
      tube("HJOOG",u-1,v-8,4,u,v,3);
      for(const i of [-1,0,1]){
        const x=u+4*i,y=v-i;
        line("K",5,u,v,x+3,y+4);
        line("K",3,x+3,y+3,x+4,y+6,x+3,y+8);
        line("G",3,u,v,x+3,y+4);
        line("Y",1,u,v-1,x+2,y+2);
        line("B",1,x+3,y+5,x+3,y+6);
        dot("S",x+3,y+5);
      }
    }
    claw(42,45);claw(25,52);
    rim("C","B",4,23,15,20,23,32,15,35,6,32,3,29);
    ball("jHHJJO",28,32,20.7,17.7,.3);
    for(let i=0;i<3;i++){
      const x=26+i*5;
      line("J",2,x,39,x+2,43,x+4,40);
    }
    // 翼を肩ごと持ち上げる
    function wing(...p){return p.map((q,i)=>q-(i%2?lift:Math.round(tense)));}
    rim("H","j",...wing(3,26,10,19,20,17,27,21,31,31,28,37,20,39,8,35,3,31));
    poly("J",...wing(6,26,13,20,20,19,26,22,28,28,25,32,19,31,14,29));
    line("O",2,...wing(10,24,15,21,21,22));
    for(let i=0;i<3;i++){
      const x=5+i*5,y=28+i*3;
      line("j",1,...wing(x,y,x+6,y+3,x+8,y+1));
      line("J",1,...wing(x+3,y+2,x+5,y+3));
    }
    // 白い頭巾状の羽。眉、目、くちばしの順に隠れる
    rim("A","B",21,17,48,12,54,26,49,36,46,32,41,40,37,34,31,37,29,31,21,31,23,26,16,24);
    poly("C",25,15,48,19,49,30,45,29,41,36,39,30,32,34,32,29,24,29,26,25,20,24);
    ball("SACCWWW",37,16,16.7,14.8,.14);
    poly("W",23,21,32,12,43,14,44,24,39,31,36,27,30,31,32,26,25,27,28,23);
    if(tense>.74){
      poly("G",33,20,45,21,42,24,37,23);
      line("K",2,34,18,40,20,45,20);
    }else{
      oval("G",40,21,4.95,4.5);
      eye(40,21,3.3);
      line("H",1,39,24,41,24);
    }
    line("B",2,30,13,35,15,42,17,46,17);
    line("C",2,30,12,36,13,42,15);
    rim("T","H",45,23,51,21,57,27,53,30,47,29);
    rim("G","H",44,23,47,17,51,16,56,18,61,24,62,30,59,35,57,29,52,26,46,26);
    poly("T",45,24,53,24,58,26,60,30,59,34,57,28,53,26);
    line("Y",2,47,21,51,18,55,20,59,24);
    line("O",2,52,21,54,22);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return eagle_iso;
},
function(){
const penguin_plain_iso = (() => {
  // ペンギン　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#19172b", D: "#28253e", B: "#3e4364", S: "#667ba7", C: "#daeaf4",
    W: "#fffefd", P: "#ffb29e", H: "#733828", J: "#aa5128", O: "#ee7422",
    G: "#ffb624", Y: "#fff28a"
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
    const sway=Math.round(1.5*Math.sin(a));
    const flap=pulse(t,5,13,16,25)+pulse(t,25,31,32,40);
    const pose=Math.round(4*flap),x=33+sway;
    for(const [u,v] of [[41,49],[24,55]]){
      rim("O","H",u-5,v+3,u-4,v-3,u+4,v-3,u+12,v+1,u+10,v+2,u+11,v+4,u+7,v+5,u+5,v+7,u+1,v+6);
      line("G",2,u,v,u+6,v+4);
      line("G",1,u,v-1,u+9,v+2);
    }
    const u=x+20+pose,v=42-pose;
    rim("D","K",x+8,24,x+14,25,u,32-pose,u+3,v,u,v+1,x+11,37);
    line("B",2,x+14,27,u,34-pose);
    ball("KDDDBB",30+sway*.4,35,17.3,20.7,.26);
    ball("DBCCCWW",36+sway*.5,37,14.5,17.6,.06);
    ball("KDDBBBS",x,17,16.9,15.9,.18);
    ball("BCWWWW",x+6,23,12.7,12.45,.08);
    poly("W",x-3,25,x+8,27,x+13,34,x+13,40,x+8,44,x-1,43,x-4,36);
    curve("S",2,x-10,8,x-6,3,x+2,5);
    eye(x+5,20,3.25);
    oval("P",x-1,25,2.9,1.4);
    rim("O","H",x+11,23,x+16,20,x+23,25,x+20,29,x+13,28);
    poly("G",x+11,23,x+16,19,x+23,24,x+19,26,x+12,25);
    line("Y",2,x+14,22,x+17,21,x+20,23);
    line("H",1,x+12,26,x+18,27,x+22,25);
    const l=x-22-pose,r=50-pose;
    rim("D","K",x-13,26,x-9,30,x-11,40,l+5,r-1,l,r+1,l-2,r-2,l+1,38-pose,x-17-pose*.45,29);
    poly("B",x-14,27,x-10,31,x-14,39,l,r-2,l+1,39-pose,x-17-pose*.45,30);
    line("S",2,x-15,30,x-18-pose*.5,35,l+1,r-5);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return penguin_plain_iso;
},
function(){
const dolphin_iso = (() => {
  // イルカ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 16;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#242440", B: "#3e547d", S: "#528dcc", A: "#85c8ed",
    C: "#cceeff", W: "#fffefd", P: "#ffa29b", Q: "#0b5263"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    const y=Math.round(1.45*Math.sin(a)),wave=Math.sin(a-.58);
    const v=20+y+Math.round(-7*wave),f=Math.round(2*Math.sin(a+.6));
    // 水平な尾びれの左右と細い尾筒
    rim("S","D",13,v+2,7,v,5,v-7,10,v-12,14,v-13,12,v-8,14,v-4,16,v+3,12,v+8,5,v+8,0,v+5,6,v+4);
    poly("B",3,v+6,9,v+5,13,v,13,v-5,15,v+2,11,v+7,6,v+7);
    line("A",2,8,v-5,10,v-9,12,v-11);
    line("A",1,5,v+5,9,v+4,12,v+1);
    tube("DBBSSAA",12,v-1,3,17,v+1,4,23,22+y-Math.round(wave*2),6.2,32,25+y,9);
    rim("B","D",41,28+y,52,27+y,56,32+y,48,35+y);
    // 白い腹と前方の丸い額
    ball("BACCWW",37,33+y,16.7,10.9,.34);
    ball("DBSSSAA",36,27+y,19.9,12.9,.35);
    poly("C",21,32+y,28,35+y,39,36+y,46,38+y,51,37+y,51,42+y,43,45+y,33,43+y,23,37+y);
    poly("W",29,37+y,41,38+y,47,40+y,49,39+y,49,42+y,42,44+y,34,42+y);
    curve("C",2,23,21+y,27,17+y,36,17+y);
    rim("B","D",25,20+y,25,15+y,23,11+y,21,7+y,26,8+y,31,11+y,36,18+y);
    poly("S",26,19+y,26,13+y,23,8+y,29,11+y,35,18+y,32,20+y);
    line("A",1,24,10+y,28,11+y,33,16+y);
    line("S",2,26,21+y,33,20+y);
    // 口先と笑った口の境目
    tube("BACCW",48,40+y,3.8,58,45+y,3.2);
    tube("BSSAA",49,36+y,3.8,59,43+y,3);
    curve("D",1,44,39+y,50,39+y,54,48+y,61,44+y);
    curve("C",1,35,22+y,40,21+y,44,24+y);
    eye(44,31+y,2.85);
    oval("P",42,36+y,2.45,1.15);
    // 胸びれ
    rim("B","D",33,33+y,38,37+y,34+f,45+y,26+f,49+y,23+f,48+y,28+f,42+y,29,36+y);
    poly("S",32,34+y,35,37+y,31+f,44+y,25+f,47+y,30+f,41+y);
    line("A",1,31,36+y,30+f,41+y,27+f,44+y);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    draw(t, 2*Math.PI*t/36);
    
    ctx.clearRect(0, 0, size, size);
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
return dolphin_iso;
},
function(){
const goldfish_iso = (() => {
  // 金魚　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#84162d", E: "#ca2024", R: "#fb3c20",
    P: "#ff8980", H: "#733828", T: "#ff9b1f", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffda94", F: "#fff2ce", Z: "#ff9845a0", p: "#ff90b5", s: "#ffb060da",
    o: "#f9601c"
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
    const y=Math.round(Math.cos(a)),w=Math.sin(2*a),h=Math.cos(2*a);
    const open=t%14>=5&&t%14<9;
    // 透ける尾は薄い外縁と橙の筋を別に描く
    function tail(...p){
      return p.map((v,i)=>i%2?28+y+(v-28)*(1+.07*h):23+(v-23)*(.92+.13*w));
    }
    rim("Z","M",...tail(28,27,17,13,10,10,1,9,5,15,7,23,14,28,7,30,2,37,0,44,9,41,16,41,24,36,28,33));
    poly("s",...tail(25,27,14,18,6,12,9,21,16,27,22,29,11,32,5,41,16,38,27,33));
    line("o",2,...tail(26,30,15,26,9,22,6,15));
    line("T",2,...tail(26,32,15,33,7,38));
    line("I",1,...tail(21,24,12,17,6,14));
    line("I",1,...tail(21,34,14,36,9,39));
    line("E",1,...tail(21,31,12,30,8,32));
    // 背びれと腹
    rim("R","M",24,23+y,22,9+y,31,14+y,39,8+y,39,16+y,49,14+y,47,25+y);
    poly("o",25,14+y,31,17+y,37,12+y,35,21+y,28,21+y);
    line("T",1,27,15+y,29,20+y);
    ball("MEERRRoT",39,33+y,20.4,17.8,.18);
    arc("P",3,39,33+y,18,15,.4,2.32,.18);
    arc("I",2,39,33+y,16.4,14.8,.53,2.08,.18);
    arc("F",1,39,33+y,15,14.4,.72,1.85,.18);
    curve("Y",2,29,20+y,33,18+y,38,19+y);
    line("I",1,30,21+y,33,20+y);
    for(let j=0;j<3;j++) for(let i=0;i<3;i++){
      const u=23+6*i+2*j,v=26+j*4+y-i;
      if(j===2&&i===1)continue;
      line(j===0?"Y":"G",1,u,v-1,u+1,v+1,u+3,v+1,u+4,v);
    }
    const f=Math.round(2*Math.sin(3*a));
    rim("T","M",36,34+y,39,38+y,35,44+y+f,26,47+y+f,24,45+y+f,28,38+y);
    line("I",2,35,37+y,28,43+y+f);
    line("o",1,37,39+y,31,44+y+f);
    curve("E",1,45,36+y,41,41+y,46,44+y);
    arc("E",1,51,33+y,10,10,2.65,3.95);
    oval("F",47,30+y,6.1,6.7);
    eye(48,30+y,4.3);
    line("H",1,46,34+y,49,34+y);
    oval("M",57,40+y,4.2,open?5.2:3.4,-.28);
    oval(open?"P":"p",57,40+y,3.3,open?4.3:2.4,-.28);
    if(open) oval("M",58,40+y,1.95,2.7,-.28);
    else line("E",1,54,41+y,57,40+y,60,39+y);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    draw(t, 2*Math.PI*t/42);
    
    ctx.clearRect(0, 0, size, size);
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
return goldfish_iso;
},
function(){
const octopus_iso = (() => {
  // タコ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#731634", E: "#bd1530",
    R: "#ef3543", P: "#ff8187", I: "#ffdf9e", F: "#fff2ce", p: "#ffb198"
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
    const y=Math.round(1.6*Math.sin(a)),back=4-Math.round(.35*y);
    const left=y-Math.round(3*Math.sin(a)),right=y+Math.round(3*Math.sin(a-.6));
    const drift=Math.round(Math.sin(2*a)),b=Math.round(.5*y);
    // 後方の二本、左右で逆に曲がる二本
    tube("MMEER",28,32,5,16,26+back,4,9,20+back,3,11,16+back,1.5);
    tube("MMEER",39,31,5,50,24+back,4,55,18+back,3,51,14+back,1.5);
    const l=6+Math.min(0,y);
    tube("MMERRP",24,33+y,5.6,16,39+y,4.8,l+4,41+left,4.3,l,37+left*1.8,3,l+1,31+left*2.7,2.2,l+4,31+left*2.9,1);
    tube("MMERRP",42,29+y,5.2,53,36+y,5,59,34+right*.8,4,60,28+right,2.8,57,25+right,2,55,27+right,1.3);
    for(const [x,v] of [[l+4,42+left],[l+9,42+y],[56,38+right*.65],[60,35+right*.8]]){
      oval("p",x,v,1.9,1.9);dot("I",x,v);
    }
    // 手前に重なる四本
    tube("MMEER",25,36+y,5.1,20,44+b,4.3,10,52+b,3.2,6,50+b,1.6);
    tube("MMEER",34,36+y,5.2,34,48+b,4.3,39,56+b,3.4,36,60+b,1.4);
    tube("MERRP",29+drift,36+y,5,26+drift,48+b,5,20+drift,53+b,4.8,15+drift,51+b,3,16+drift,47+b,1.8);
    tube("MERRP",40+drift,35+y,5.4,44+drift,44+b,5,51+drift,48+b,4.6,56+drift,45+b,3,55+drift,41+b,1.5);
    curve("M",1,12,47+b,16,43+b,21,47+b);
    curve("M",1,24,43+b,22,48+b,18,49+b);
    curve("E",1,44,46+b,47,49+b,51,49+b);
    for(const [x,v] of [[17,53],[22,54],[26,50],[45,47],[50,50],[55,48]]){
      oval("p",x+drift,v+b,1.9,1.65);
      dot("I",x+drift,v+b);
    }
    oval("M",32,24+y,19.7,18.7,.07);
    ball("MEERRRRP",32,22+y,19.8,18.5,.08);
    curve("P",3,17,19+y,19,10+y,31,7+y);
    line("F",2,21,13+y,24,11+y,27,10+y);
    eye(30,27+y,3.25);
    eye(46,23+y,2.65);
    oval("p",26,33+y,3.1,1.25);
    tube("MRPPp",38,33+y,4.4,44,36+y,5.3);
    oval("E",45,36+y,5.55,6.05,-.25);
    oval("P",45,36+y,5.1,5.6,-.25);
    oval("M",46,36+y,3.25,3.8,-.25);
    line("p",1,42,33+y,44,31+y,46,31+y);
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    draw(t, 2*Math.PI*t/48);
    
    ctx.clearRect(0, 0, size, size);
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
return octopus_iso;
},
function(){
const butterfly_iso = (() => {
  // チョウ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#3a2836", B: "#59587b", S: "#8893b6", W: "#fffefd",
    H: "#8f321e", J: "#d04613", O: "#ca7026", T: "#ff9815", G: "#ffba24",
    Y: "#ffe674", F: "#fff2ce", o: "#ff6712"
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
    const fold=.5-.5*Math.cos(2*a),y=Math.round(1.5*Math.sin(a));
    // 翅の根元を中心に、奥は上方、手前は左側へ折れる
    function wing(far){
      function pt(x,v){
        const r=(x-33)*.45-(v-33);
        const w=fold*r;
        return far ? [x-.32*w,v+y-.04*w] : [x-.56*w,v+y+1.44*w];
      }
      function shape(c,...p){
        const q=[];
        for(let i=0;i<p.length;i+=2) q.push(...pt(p[i],p[i+1]));
        poly(c,...q);
      }
      function spot(x,v,r){
        if(!far&&fold>.35&&fold<.83&&v%2===0)return;
        const s=far?r:Math.max(.8,r-.35*fold);
        oval("W",...pt(x,v),s,s);
      }
      if(far){
        shape("K",31,33,20,28,15,19,16,11,21,6,30,5,38,10,41,19,38,34);
        shape("J",31,30,21,23,19,16,23,10,29,9,36,14,36,27);
        shape("T",31,28,23,21,22,14,30,12,34,17,34,27);
        shape("K",32,32,24,17,32,27);
        spot(19,15,1.3);spot(24,8,1.15);
        shape("K",33,34,36,19,42,9,50,4,57,5,60,10,59,17,54,26,45,33,37,36);
        shape("J",35,32,38,18,46,10,53,8,56,13,51,23,46,28);
        shape("T",36,30,42,15,51,10,52,18,45,26);
        shape("G",43,20,46,14,51,11,49,17);
        shape("K",36,32,49,15,44,24,54,20,51,23,43,26);
        for(const p of [[44,10],[51,7],[56,8],[57,14],[55,19]])spot(...p,1.18);
      }else{
        shape("K",34,34,24,29,12,27,5,30,2,36,3,42,8,47,17,48,27,44);
        shape("J",30,34,21,31,12,30,7,34,6,40,14,44,24,41);
        shape("o",29,34,13,31,9,35,13,41,24,40);
        shape("G",25,33,13,32,11,35,18,36);
        shape("K",30,34,11,38,22,37,27,38);
        spot(5,36,1.2);spot(6,42,1.3);spot(10,45,1.2);
        shape("K",33,33,37,39,35,52,30,58,21,62,15,61,11,55,13,48,18,42,26,36);
        shape("o",32,36,34,41,31,51,26,55,19,57,15,53,20,44,27,39);
        shape("T",30,37,32,43,28,51,19,55,17,52,20,46);
        shape("G",30,38,29,46,23,51,18,51,23,44);
        shape("K",34,34,26,45,19,52,28,46,30,52,31,46);
        shape("Y",23,45,20,49,24,48,27,42);
        for(const p of [[15,49],[14,54],[17,58],[22,59],[27,57],[33,51]]) spot(...p,1.3);
      }
    }
    wing(true);
    curve("D",2,44,39+y,53,29+y,61,32+y);
    curve("D",2,44,40+y,58,38+y,60,45+y);
    oval("B",61,32+y,1.5);oval("B",60,45+y,1.5);
    tube("KDDDB",14,24+y,1.4,25,30+y,3.4,37,35+y,4.2,44,40+y,3.6);
    line("S",1,18,25+y,28,30+y);
    line("D",2,37,38+y,40,44+y,45,46+y);
    ball("KDDDB",44,39+y,4.4,4.3);
    dot("W",45,38+y);dot("W",46,38+y);
    wing(false);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    draw(t, 2*Math.PI*t/36);
    
    ctx.clearRect(0, 0, size, size);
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
return butterfly_iso;
},
function(){
const bee_iso = (() => {
  // ミツバチ　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#302033", B: "#586687", A: "#87cff4ca", C: "#cdf4ffd9",
    W: "#fffefd", P: "#ff8980", H: "#8b3f16", O: "#df8312", T: "#ea9647",
    G: "#ffba12", Y: "#ffeb68"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
  function eye(x,y,r=2.5,blink=false) {
    if(blink){curve("K",1,x-r,y,x,y+2,x+r,y-1);return;}
    oval("K",x,y,r,r+.6);
    rect("W",x-1,y-Math.floor(r*.58),r>=3?2:1,r>=3?2:1);
  }
  function draw(t,a) {
    const buzz=.5-.5*Math.cos(t*Math.PI/2),y=Math.round(1.5*Math.sin(2*a));
    const x=39+Math.round(7*buzz),h=9+y+Math.round(10*buzz);
    oval("B",x,h+8,9.3,13.7-5*buzz,-.37);
    oval("A",x,h+8,8.2,12.5-5*buzz,-.37);
    oval("C",x,h+6,6.6,10.3-5*buzz,-.37);
    curve("W",2,x-4,h+5,x-2,h-4+5*buzz,x+4,h-3+5*buzz);
    // 針と脚
    poly("D",1,23+y,13,22+y,10,30+y);
    for(const [u,v] of [[18,38],[27,42],[37,44]]){
      line("D",3,u,v+y,u-3,v+6+y,u+1,v+8+y);
    }
    // 丸い腹の縞は背中の曲面に沿う
    ball("HOGGGYY",23,31+y,18.4,13.9,.4);
    for(let j=10;j<53;j++)for(let i=3;i<41;i++){
      const c=at(i,j+y);
      if(!c||!"HOGY".includes(c))continue;
      const v=j-31-.4*(i-23),k=i+.55*v-2*(v/12)**2;
      if((k>12&&k<18)||(k>23&&k<30))dot(v<-6?"B":"D",i,j+y);
    }
    curve("Y",1,9,24+y,11,19+y,15,18+y);
    const v=36+y;
    line("D",2,43,v-10,41,v-16,37,v-19);
    line("D",2,51,v-10,55,v-16,60,v-16);
    ball("DDB",37,v-19,2.2,2.3);
    ball("DDB",60,v-16,2.2,2.3);
    oval("H",46,v,14.45,14.5,.1);
    ball("HOGGGYY",46,v-1,14.4,14.3,.12);
    eye(44,v+1,2.7);
    eye(56,v-2,2.3);
    oval("P",41,v+6,2.6,1.6);
    oval("P",58,v+2,1.65,1.15);
    curve("H",1,48,v+6,52,v+10,56,v+4);
    line("W",1,41,v-9,45,v-11);
    // 手前の翅の縁を最後に重ねる
    const u=20-Math.round(2*buzz),r=15+y+Math.round(9*buzz),b=10.9-4*buzz;
    oval("B",u,r,13.3,b+1,.56-.35*buzz);
    oval("A",u,r,12.3,b,.56-.35*buzz);
    oval("C",u-1.2,r-1.1,10.5,b-1.8,.56-.35*buzz);
    curve("W",2,u-10,r-5+3*buzz,u-9,r-b-4+4*buzz,u-3,r-b-1+2*buzz);
    curve("A",1,u-3,r,u+6,r+10-6*buzz,29,26+y);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    draw(t, 2*Math.PI*t/36);
    
    ctx.clearRect(0, 0, size, size);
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
return bee_iso;
},
function(){
const ant_iso = (() => {
  // アリ　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211526", D: "#47303d", B: "#926260", S: "#ce9b86", A: "#efd2ac",
    W: "#fffefd", j: "#321e30", H: "#624045", J: "#aa5128", O: "#dc8762"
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
    const phase=2*a,lift=Math.round(.7*Math.cos(phase*2));
    // 六本の脚。前後の接地と関節の高さを左右で入れ替える
    function leg(hip,knee,toe,offset,far){
      const step=phase+offset;
      const dx=Math.round(2.4*Math.cos(step)),dh=Math.round(3*Math.max(0,Math.sin(step)));
      const x=toe[0]+dx,y=toe[1]-dh+Math.round(dx/2);
      const u=knee[0]+Math.round(Math.cos(step)),v=knee[1]-dh;
      line("K",4,hip[0],hip[1]+lift,u,v);
      line("K",3,u,v,x,y,x+3,y+1);
      if(far)line("j",1,hip[0],hip[1],u,v,x,y);
      if(!far){
        line("D",2,hip[0],hip[1]+lift,u,v);
        line("H",1,u,v,x,y,x+2,y+1);
        line("B",1,u-1,v-1,u+1,v-1);
      }
    }
    leg([28,27],[28,12],[35,20],Math.PI,true);
    leg([31,28],[46,13],[49,29],0,true);
    leg([35,31],[45,34],[46,48],Math.PI,true);
    tube("KjDH",17,22,4,25,27,2.8,38,33,3);
    ball("KjjDDHHB",14,19-lift,13.3,11.6,.33);
    curve("S",2,5,14-lift,9,8-lift,15,11-lift);
    line("A",1,8,12-lift,11,11-lift);
    curve("j",1,5,21-lift,10,27-lift,19,26-lift);
    ball("KjDDHHB",31,29+lift,8.4,7.1,.28);
    line("S",1,28,24+lift,31,24+lift);
    const x=48,h=33+lift;
    function feeler(x1,y1,x2,y2,x3,y3,c){
      line("D",3,x1,y1,x2,y2,x3,y3);
      line("H",1,x1,y1,x2,y2,x3,y3);
      ball("jDHB",x3,y3,2.5,2.6);
      if(c)line("S",1,x3-1,y3-1,x3,y3-1);
    }
    feeler(53,h-6,55,h-17,59+Math.round(1.7*Math.sin(phase+.8)),h-21,false);
    feeler(44,h-6,39,h-21,35+Math.round(2.2*Math.sin(phase)),h-26,true);
    ball("KjDDHHB",x,h,12.5,12.35,.13);
    curve("B",2,39,h-4,43,h-10,47,h-9);
    eye(47,h+2,2.7);
    eye(57,h-1,2.05);
    oval("O",44,h+6,2.2,1.3);
    curve("J",1,49,h+7,55,h+10,57,h+5);
    ball("KjDD",55,h+10,4.1,2.35,-.3);
    line("D",3,57,h+10,60,h+7);
    leg([26,29],[16,32],[7,43],0,false);
    leg([29,32],[25,38],[21,51],Math.PI,false);
    leg([34,34],[38,43],[41,55],0,false);
  }
  return function(frame = 0) {
    const t = frame % 32;
    ink.fill("");
    draw(t, 2*Math.PI*t/32);
    
    ctx.clearRect(0, 0, size, size);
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
return ant_iso;
},
function(){
const snail_iso = (() => {
  // カタツムリ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#fa967b", H: "#672732", J: "#9c4826",
    O: "#c86a31", T: "#eda24b", I: "#ffda87", F: "#fff0c0"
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
    const near=Math.round(5*pulse(t,6,13,15,24)),far=Math.round(4*pulse(t,12,18,21,30));
    // 足の縁は進行方向に小さく波打たせる
    const p=[2,29,18,29,40,35,57,45,54,51];
    for(let x=53;x>=2;x--){
      const v=53-((x-44)/42)**2*20;
      p.push(x,Math.round(v+Math.sin(x/5+2*a)*1.23));
    }
    poly("J",...p);
    poly("T",...p.map((q,i)=>i%2?q-2:q));
    curve("I",3,4,30,23,40,44,45);
    tube("JTTIIFF",35,43,7.8,44,44,9,49,38,9.4);
    // 殻の厚みと手前側の渦
    ball("HJJOOOT",23,24,18.4,18.1,.17);
    arc("H",2,22,23,17.5,17.1,-1.4,.69,.24);
    oval("H",19,26,16.3,18.4,.39);
    ball("HJJOOOTT",19,25,16.5,17.7,.39);
    const spiral=[];
    for(let i=0;i<=100;i++){
      const r=1+i*.14,k=i*.128-.4;
      spiral.push(19+r*Math.cos(k),26+1.03*r*Math.sin(k)+.37*r*Math.cos(k));
    }
    line("H",3,...spiral);
    line("J",1,...spiral);
    curve("I",2,6,18,7,8,18,11);
    line("F",1,10,12,13,11);
    // 角と目
    function stalk(x,y,base){
      line("J",6,base,38,x,y);
      line("T",4,base,38,x,y);
      line("I",2,base-1,38,x-1,y);
      oval("H",x,y,6.15,6.15);
      ball("JTIIFF",x,y-.5,5.85,5.7);
      eye(x+2,y+1,3.05);
      line("H",1,x,y+4,x+3,y+4);
    }
    stalk(57,16+far,52);
    stalk(43,21+near,45);
    ball("JTIIFF",49,40,10.4,9.1,.07);
    oval("P",44,41,2.3,1.35);
    curve("H",1,49,42,54,46,57,40);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    draw(t, 2*Math.PI*t/60);
    
    ctx.clearRect(0, 0, size, size);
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
return snail_iso;
}
]);
