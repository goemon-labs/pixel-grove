window.pixelBatch("1001-iso",[
function(){
const baby_iso = (() => {
  // 赤ちゃん　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", B: "#304478", S: "#5b8ccb", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", P: "#ff8473", H: "#913f2c", J: "#914625", O: "#ca7026",
    T: "#ea9647", I: "#ffbb83", F: "#ffebc1", c: "#369be4", d: "#6bcfff",
    n: "#b7f4ff", p: "#ff9a81", s: "#f19162", t: "#ffd19b"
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
    const wave=Math.sin(2*a),near=Math.round(2.8*wave),far=Math.round(-2.5*wave);
    const shut=t===10||t===11||t===35||t===36;
    // 奥の腕と、座って前に出した両足。
    tube("BScddn",36,34,6,49,34+far,4);
    ball("HsIttF",51,35+far,5.8,5.15);
    line("F",1,49,32+far,52,32+far);
    ball("BBScddnn",24,43,18.8,13.2,.17);
    tube("BSccddn",33,43,8,46,45,7);
    tube("BScddnn",19,49,7,32,54,7.9);
    function sole(x,y) {
      oval("H",x,y,7.3,8.4,-.2);
      ball("sIIttF",x+.3,y-.7,6.9,7.8,-.18);
      oval("I",x+1,y+1,3.3,3.6);
      for(let i=0;i<3;i++)oval("P",x-2+i*3,y-4-(i===1?1:0),.81,1.02);
    }
    sole(51,45);
    sole(36,54);
    ball("Scddnn",26,40,13.8,10.3);
    oval("C",33,37,10,6,-.22);
    arc("W",2,33,37,10,6,.9,2.97,-.22);
    // 一房の髪とふっくらした頬。
    ball("HssIttFFF",26,20,21.4,17.8,-.04);
    ball("ssIttFFFF",35,26,14.4,11.7,-.2);
    ball("sIttFF",13,27,5.3,4.8);
    oval("p",13,28,2.4,1.9);
    arc("H",1,26,21,21.4,17.7,.89,2.11);
    curve("J",4,23,11,24,2,34,1,35,6);
    curve("O",2,24,10,30,0,34,4,34,6);
    line("T",2,24,9,27,5,30,4);
    line("J",2,23,10,25,12,28,11);
    for(const [x,y,r] of [[29,25,3.3],[43,22,2.35]]){
      line("O",1,x-2,y-6,x,y-7,x+2,y-7);
      if(shut)curve("K",2,x-r,y+1,x,y-3,x+r,y+1);
      else eye(x,y,r);
    }
    oval("p",24,30,3.8,1.8);
    oval("p",46,26,2,1.2);
    dot("P",38,27);
    poly("M",34,29,41,28,40,31,38,33,36,32);
    oval("P",38,31.5,1.9,1.3);
    line("M",1,34,29,41,28);
    ball("Bccddnn",13,40+near,7.8,6.9,.2);
    ball("HsIttF",20,43+near,6.2,5.2,.12);
    ball("sIttF",22,40+near,3.1,2.7);
    line("I",1,18,44+near,20,45+near);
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
return baby_iso;
},
function(){
const man_iso = (() => {
  // 男性　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#302539", B: "#483b52", S: "#78687d", A: "#9bb5dc",
    C: "#d9e8fa", W: "#fffefb", P: "#ff8473", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", I: "#ffba80", F: "#ffebc1",
    a: "#1f2d59", b: "#25569b", c: "#3886dc", s: "#f19162", t: "#ffd19b"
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
    const b=Math.round(.85*Math.sin(2*a)),s=Math.round(.85*Math.sin(2*a-.6));
    const shut=t===16||t===17||t===49||t===50;
    function shoe(x,y) {
      oval("j",x,y+2,8.2,4.7,.23);
      ball("jHJJOO",x,y,8.1,4.6,.23);
      line("T",1,x-4,y-3,x+1,y-2,x+4,y);
    }
    tube("aabbc",37,40,6,38,50,5.4);
    shoe(41,51);
    tube("aabbbc",24,41,6.4,23,54,5.7);
    shoe(26,55);
    line("b",2,19,51,23,52,28,51);
    line("c",1,20,50,24,51);
    line("O",1,22,53,26,53,29,55);
    line("a",2,31,44,31,50);
    ball("HsIttF",46,39+b,4.8,7);
    ball("BACW",45,33+b,6.4,5.2);
    ball("BAACWW",30,36+b,13.4,10.3);
    poly("C",22,35+b,41,30+b,44,42+b,35,47+b,23,45+b);
    poly("W",24,34+b,39,33+b,40,42+b,33,44+b,26,43+b);
    line("A",1,21,45+b,34,47+b,43,44+b);
    ball("HsIttF",16,45+s,4.7,5.8);
    ball("BAACWW",17,38+s,7.1,6.1);
    line("B",1,11,40+s,16,43+s,22,42+s);
    // 丸くはねた髪の束。手前のこめかみに耳を重ねる。
    const y=19+b;
    ball("KDDDBB",29,y,20.6,16.7);
    ball("HssIttFF",35,y+5,15.25,12.65,-.09);
    oval("t",39,y+7,8.4,6.4,-.14);
    ball("sItF",21,y+8,4.1,4);
    oval("P",21,y+9,1.6,1.3);
    poly("D",14,y+5,9,y+2,7,y-7,11,y-7,17,y-16,24,y-15,32,y-16,40,y-16,44,y-17,48,y-10,51,y-5,48,y+4,43,y-2,36,y+2,37,y-1,26,y+6,27,y+2,23,y+7,19,y+4);
    for(const p of [[16,-6,6],[23,-10,6],[32,-11,5],[42,-9,5],[31,-5,6],[19,-1,6]])ball("DDDBBB",p[0],y+p[1],p[2]+2,p[2],-.35);
    curve("B",4,13,y,18,y-12,33,y-13,43,y-10);
    line("S",2,16,y-5,22,y-10,28,y-11);
    line("S",1,24,y-6,34,y-10,38,y-10);
    line("B",2,35,y-4,43,y-7);
    for(const [x,k,r] of [[32,7,2.8],[44,5,2.45]])eye(x,y+k,r,shut);
    oval("P",27,y+11,1.9,.85);
    curve("H",1,36,y+10,39,y+12,42,y+9);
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
return man_iso;
},
function(){
const woman_iso = (() => {
  // 女性　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", C: "#daeaff", W: "#fffefd", M: "#7e1933", j: "#47202b",
    H: "#712f21", J: "#9e4324", O: "#cb6933", T: "#f4a362", F: "#ffebc1",
    L: "#71d9ba", Q: "#134552", Z: "#06877a", X: "#21c7aa", z: "#99f4ce",
    p: "#ff9983", s: "#f19162", t: "#ffd19b", w: "#dec0a1", I: "#ffba80"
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
    const wind=Math.round(3*(.82*Math.sin(a)+.24*Math.sin(2*a))),h=Math.round(2.4*Math.sin(a-.85));
    const shut=t===19||t===20||t===53||t===54;
    poly("j",11,13,46,11,48,28,51+wind,35,47+wind,35,49+wind,41,18+wind,46,7+wind,39,10+wind,36,6+wind,35,10,27);
    tube("jHHJ",40,21,7,43+wind,37,5);
    tube("jHJJ",17,23,7,13+wind,37,6,10+wind,40,2);
    for(const [x,y] of [[39,50],[24,56]]){
      tube("HwtF",x,42,4.2,x,y,3.4);
      oval("j",x+2,y+2,7.2,3.65,.19);
      ball("jHHJOO",x+2,y+1,7.1,3.45,.19);
      oval("t",x-1,y,2.95,1.4,.19);
    }
    tube("HwtFF",43,31,3.9,47,39,3.9);
    ball("QZXXL",43,32,6.2,5.6);
    ball("QZZXXL",30,35,11,9.6);
    const x=31+h;
    oval("Q",x,48,17.8,6.8,-.16);
    poly("Z",21,36,40,35,x+17,45,x+12,49,x,53,x-9,53,x-17,49);
    poly("X",22,37,37,35,x+9,48,x+3,51,x-3,50,x-13,49);
    poly("L",23,40,29,40,x-6,49,x-13,48);
    line("Q",2,21,38,32,40,40,37);
    line("z",1,23,39,30,40,35,39);
    line("Z",1,32,42,x,50);
    line("Q",1,x-6,51,x-1,52,x+12,48);
    line("W",2,27,32,33,36,38,32);
    ball("HwtFF",15,44,4.3,5.4);
    ball("QZXXLz",16,36,6.5,6.5);
    arc("L",2,16,36,6,4,.34,2.76,.15);
    // 輪郭に沿って流れる前髪。
    ball("jHHJJOO",28,18,20,17.4);
    ball("HsIttFF",34.5,23,14.8,12.5,-.09);
    oval("t",39,25,8.6,6.5,-.19);
    poly("H",13,24,12,14,27,6,42,10,48,16,47,22,42,18,39,13,35,18,28,22,23,25,21+wind,36,14+wind,39);
    tube("HHJJO",15,19,5,17,27,5,17+wind,34,3,14+wind,37,1.6);
    curve("J",7,16,20,28,16,34,13,38,8);
    curve("O",5,14,17,24,8,34,7);
    line("T",2,14,15,21,9,27,7);
    line("T",1,20,15,29,10);
    curve("O",2,39,9,46,13,46,18);
    for(const [u,v,r] of [[31,24,2.8],[43,22,2.3]]){
      if(shut)curve("H",1,u-r,v,u,v+2,u+r,v);
      else {eye(u,v,r);line("K",1,u-r-1,v-3,u,v-3);}
    }
    oval("p",27,29,2.4,1.35);
    oval("p",46,26,1.7,1);
    curve("M",1,35,28,38,30,41,27);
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
return woman_iso;
},
function(){
const grandpa_iso = (() => {
  // おじいさん　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 10, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#343044", B: "#514f64", S: "#7a7c90", A: "#a4b0ce",
    C: "#d4e2f0", W: "#fffefd", P: "#ff8473", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#aa541c", T: "#dd8e20", G: "#f7b934", I: "#e5895a",
    F: "#ffebc1", s: "#f19162", t: "#ffd19b"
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
    const nod=pulse(t,5,13,16,25)+.6*pulse(t,24,30,31,39);
    for(const [x,y] of [[36,50],[22,56]]) {
      oval("j",x+3,y+2,8.2,4.5,.18);
      ball("jHJJJ",x+3,y,8.3,4,.18);
      line("O",1,x+1,y-2,x+5,y-1);
      tube("DBBS",x,40,7,x,y-4,5.7);
    }
    ball("DBBS",27,42,13,7);
    ball("sIttF",46,41,4.2,5.1);
    ball("BSACW",43,34,6,7);
    ball("HOOOTGG",28,36,15.4,12.2,.1);
    poly("T",20,34,38,32,40,43,32,46,21,44);
    poly("G",20,37,33,39,33,44,22,43);
    line("H",1,35,37,36,46);
    rect("H",31,40,2,2);
    rect("H",32,44,2,2);
    tube("HsIttF",14,39,4,16,46,4.6);
    ball("BSACW",14,36,7.6,7.6);
    arc("A",2,14,37,7.1,4.8,.48,2.73,.23);
    // 薄い頭頂を囲む白髪。うなずく顔より少し遅れて髭が上下する。
    const x=32+Math.round(nod),y=18+Math.round(2*nod);
    ball("BSAACCW",x-9,y,14.1,15.9);
    ball("HsIttFF",x,y+1,18.4,16.9);
    oval("t",x+6,y+5,13.3,10,-.15);
    oval("F",x+2,y-3,13.6,8.3,-.11);
    poly("A",x-17,y-9,x-10,y-12,x-14,y-6,x-12,y-5,x-14,y-2,x-10,y+4,x-11,y+9,x-18,y+6);
    curve("C",4,x-20,y-3,x-19,y-9,x-13,y-10);
    line("W",2,x-21,y-2,x-16,y-6);
    ball("sIttF",x-15,y+7,4.3,4.5);
    oval("P",x-15,y+7,1.6,1.7);
    line("I",1,x+2,y-5,x+9,y-6);
    line("s",1,x+3,y-3,x+8,y-4);
    for(const [u,v,r] of [[-1,7,2.6],[13,5,2.2]]){
      eye(x+u,y+v,r);
      curve("B",3,x+u-4,y+v-4,x+u,y+v-5,x+u+3,y+v-5);
      curve("W",2,x+u-4,y+v-5,x+u,y+v-6,x+u+3,y+v-6);
    }
    oval("P",x-6,y+10,3,1.5);
    const m=y+13+Math.round(.65*Math.sin(3*a));
    oval("j",x+6,m+2,5,2);
    oval("P",x+6,m+3,2.35,1.3);
    tube("BBAACW",x+7,m-3,2.8,x+12,m-1,3.4,x+18,m-3,1);
    tube("BBAACW",x+5,m-3,2.5,x-1,m+1,3.8,x-7,m+1,1.25);
    ball("JsstF",x+6,y+9,4.4,3.6);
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
return grandpa_iso;
},
function(){
const grandma_iso = (() => {
  // おばあさん　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 12, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", B: "#534e70", S: "#767998", A: "#acb3d0", C: "#e3e6fa",
    W: "#fffefd", M: "#7e1933", P: "#ff8473", j: "#482333", H: "#733828",
    J: "#aa5128", O: "#ca7026", G: "#ffbf2f", I: "#ffba80", F: "#ffebc1",
    a: "#272945", f: "#592957", g: "#7b4488", h: "#b568c5", i: "#e7ace7",
    s: "#f19162", t: "#ffd19b"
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
    const greet=pulse(t,3,12,28,39),bow=pulse(t,9,17,22,33);
    const join=Math.round(greet*4),x=Math.round(bow*3),y=Math.round(bow*2);
    for(const [u,v] of [[38,51],[23,56]]) {
      oval("j",u+2,v+2,7.5,4.2,.24);
      ball("jHJJJ",u+2,v,7.5,4,.24);
      line("O",1,u+2,v-1,u+5,v);
    }
    oval("a",30,50,16,7,-.18);
    poly("B",18,36,41,36,45,48,38,52,24,54,15,51);
    poly("S",22,38,29,39,27,51,19,50);
    line("a",2,37,46,38,52);
    ball("fggghhi",30+x,36+y,15.8,11.8);
    line("f",1,35+x,33+y,36,46);
    for(let i=0;i<3;i++)rect("G",33+x,37+y+i*4,2,2);
    // 両袖が中央へ寄り、重なる両手。
    const k=42+y-Math.round(greet);
    tube("fghhi",44+x,33+y,5,45+x,38+y,5,44+x-join,k-2,4.3);
    ball("AACW",44+x-join,k-2,4,4);
    ball("HsIttF",42+x-join,k-2,4.5,4.6);
    tube("fgghhi",18+x,34+y,6.5,19+x,42+y,5.8,25+x+join,k+2,4.7);
    ball("BACW",25+x+join,k+2,4.2,4.9,.22);
    ball("HssItF",30+x+join,k+2,4.9,4.6);
    ball("sItF",32+x+join,k,2.5,2.5);
    // 後頭部の小さな髷と、分け目に沿う白髪。
    const u=30+x,v=18+y;
    ball("BSAACW",u-17,v-7,9.7,8.4);
    arc("B",2,u-17,v-7,8.7,7.4,.46,1.86);
    ball("BSAACW",u,v,19.7,16.4);
    ball("HsIttF",u+5,v+5,14.7,12.2,-.11);
    oval("F",u+8,v+4,10.5,8.9,-.24);
    ball("sIttF",u-10,v+8,4.3,4.4);
    oval("P",u-9,v+9,1.8,1.7);
    poly("A",u-15,v+2,u-11,v-8,u+10,v-11,u+18,v-5,u+19,v+1,u+15,v,u+10,v-5,u+4,v+1,u-6,v+7,u-8,v+3);
    curve("C",6,u-12,v,u+3,v-6,u+7,v-14,u+16,v-3);
    curve("W",3,u-14,v-3,u-7,v-11,u+3,v-11);
    line("W",2,u-7,v-2,u+1,v-7);
    for(const [i,j] of [[3,7],[15,4]]){
      if(greet>.68)curve("K",2,u+i-2,v+j+1,u+i,v+j-3,u+i+2,v+j);
      else eye(u+i,v+j,2.3);
    }
    oval("P",u-2,v+10,3,1.4);
    oval("P",u+17,v+7,1.7,1.1);
    line("I",1,u+8,v+8,u+10,v+8);
    curve("M",1,u+6,v+11,u+10,v+14,u+14,v+10);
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
return grandma_iso;
},
function(){
const student_iso = (() => {
  // 学生　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#292139", B: "#393657", S: "#656283", A: "#9c9cca",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8473",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    F: "#ffebc1", a: "#162141", b: "#355299", p: "#ff9189", s: "#f19162",
    t: "#ffd19b"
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
    const rise=pulse(t,3,10,16,24)+.45*pulse(t,24,28,29,34);
    const h=-Math.round(3*rise);
    for(const [x,y] of [[38,51],[24,55]]){
      tube("HttF",x,44+h,3.8,x,y-3+h,3.6);
      tube("ACWW",x,y-4+h,3.4,x,y,3.5);
      oval("j",x+3,y+3,7.5,3.7,.17);
      ball("jHJJOO",x+3,y+1,7.3,3.55,.17);
      line("T",1,x+3,y-1,x+7,y);
    }
    function layer(c,...p){poly(c,...p.map((v,i)=>i%2?v+h:v));}
    layer("a",21,37,39,33,45,46,37,49,22,51,14,47);
    layer("B",22,38,37,36,43,44,32,49,20,48,16,46);
    for(const [x,y,u] of [[21,47,25],[27,49,29],[34,48,33],[41,45,37]]){
      line("a",2,u,39+h,x,y+h);
      line("b",1,u+1,40+h,x+1,y+h);
    }
    for(const [x,y] of [[44,36+h],[15,42+h]]){
      ball("HsttF",x,y+2,4.6,5.9);
      ball("BACWW",x,y-4,6.5,5.8);
      arc("a",2,x,y-4,6,4,.55,2.78);
    }
    ball("AACWW",30,33+h,12,8);
    const k=h-Math.round(2*pulse(t,19,23,24,28));
    poly("a",15,32+k,39,25+k,44,31+k,37,38+k,30,39+k,19,36+k);
    line("C",1,19,34+k,34,38+k,42,31+k);
    poly("M",30,34+k,38,33+k,41,41+k,36,39+k,30,43+k);
    poly("R",32,34+k,37,34+k,39,39+k,35,38+k,32,40+k);
    line("P",1,32,35+k,36,34+k);
    // 内巻きのボブと跳ねる毛先。
    ball("DDDBBS",29,18+h,20.4,16.9);
    layer("D",11,16,46,15,50,24,52,27,47,30,19,36,7,34,9,30);
    ball("HsttFF",35,22+h,14,11.9,-.15);
    oval("F",38,24+h,9.9,7.4,-.1);
    layer("D",17,19,20,10,41,9,48,17,46,20,43,16,41,20,30,22,29,19,26,24,22,30,25,33,14,32);
    layer("B",11,17,17,11,24,8,36,7,44,12,33,12,23,16,18,23,19,31,14,28);
    curve("S",2,14,18+h,24,5+h,40,10+h);
    line("A",1,17,15+h,21,12+h);
    line("A",1,27,10+h,32,9+h);
    for(const [x,v] of [[32,25],[43,22]]) {
      eye(x,v+h,2.75);
      line("D",1,x-3,v-3+h,x+2,v-3+h);
    }
    oval("p",28,29+h,2.7,1.25);
    oval("p",46,26+h,1.5,1.1);
    oval("M",38,29+h,2.6,1.8,-.15);
    line("P",1,37,29+h,39,29+h);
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
return student_iso;
},
function(){
const officeworker_iso = (() => {
  // 会社員　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#2c263c", B: "#3c4364", S: "#6b7e9a", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8473", H: "#733828", F: "#ffebc1",
    a: "#212743", c: "#268bef", d: "#74e2ff", s: "#f19162", t: "#ffd19b"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const bow=pulse(t,5,17,27,42),x=Math.round(6*bow),y=Math.round(3*bow);
    for(const [u,v] of [[37,50],[22,56]]) {
      tube("DaBB",u,41,6.5,u,v,5.9);
      oval("D",u+3,v+2,8.4,4.3,.23);
      ball("DaBBB",u+3,v,8.1,4.2,.23);
      line("S",1,u,v-2,u+6,v-1);
    }
    const b=Math.round(bow*4),k=Math.round(bow);
    tube("DaBB",42+b,32+k,5.8,45,41+k,5);
    ball("HsttF",46,42+k,3.9,4.5);
    ball("DaBBB",29+b,35+k,14,10);
    poly("a",17+b,35,40+b,30,44,43,35,47,30,45,24,48,16,45);
    poly("C",25+b,29+k,42+b,28+k,34+b,40+k);
    poly("W",29+b,30+k,40+b,29+k,35+b,37+k);
    poly("B",21+b,30+k,25+b,30+k,35,45,22,42);
    line("S",1,22+b,34,27+b,34,25+b,36,32,42);
    line("S",1,41+b,32,39+b,35,41+b,35,36,42);
    rect("A",32,43,2,2);
    const tip=35+b+Math.round(4*pulse(t,9,20,30,45));
    rim("c","a",31+b,32+k,37+b,31+k,37+b,34+k,tip+3,42,tip,45,tip-3,42,33+b,35+k);
    line("d",1,34+b,36,tip-1,42);
    line("d",1,33+b,33,36+b,32);
    ball("HstF",16,48,4.1,4.7);
    tube("DaBBS",15+b,35+k,6.3,15,43,5);
    line("C",2,11,45,15,46,19,46);
    // 腰の前傾に合わせて顔も軽く下を向く。
    const u=30+x,v=17+y;
    function head(...p){return turn(u,v,bow*.18,...p.map((q,i)=>q+(i%2?v:u)));}
    ball("KDDBB",u,v,19.8,15.9);
    ball("HssttFF",...head(5,5),14.2,11.75,-.11+.18*bow);
    oval("t",...head(8,6),9.6,7.6,-.12+.18*bow);
    ball("sttF",...head(-9,8),4,3.8);
    oval("P",...head(-9,8),1.6,1.2);
    poly("D",...head(-18,3,-16,-8,-8,-15,1,-17,10,-13,14,-15,20,-10,21,-4,19,3,14,0,9,-5,4,1,-6,6,-7,10,-11,5));
    poly("B",...head(-17,0,-10,-10,-1,-13,8,-10,-2,-6,-10,1));
    line("S",2,...head(-14,-3,-8,-8,-1,-10,3,-10));
    line("B",2,...head(11,-10,16,-7,18,-3));
    for(const [p,q] of [[2,7],[14,5]]) {
      const [i,j]=head(p,q);
      if(bow>.5)line("K",2,i-2,j,i+2,j+1);
      else eye(i,j,2.35);
    }
    line("H",1,...head(6,11,10,12,13,10));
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
return officeworker_iso;
},
function(){
const doctor_iso = (() => {
  // 医師　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#453049", B: "#505176", S: "#7d8ebc", A: "#9db5da",
    C: "#deecff", W: "#fffefd", M: "#7e1933", P: "#ff8473", j: "#3b1c25",
    H: "#562732", J: "#813627", O: "#af5733", T: "#de8853", F: "#ffebc1",
    Q: "#173850", Z: "#088394", X: "#1cc7bf", s: "#f19162", t: "#ffd19b"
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
    const lift=pulse(t,6,16,30,42),shut=t===15||t===16||t===45||t===46;
    for(const [x,y] of [[36,50],[22,56]]) {
      tube("QZZX",x,41,6.3,x,y-1,5.2);
      oval("B",x+2,y+3,7.9,3.95,.18);
      ball("BSACW",x+2,y+1,8,3.7,.18);
    }
    const [u,v]=turn(41,33,-1.35*lift,44,44);
    tube("BACWW",40,33,5.6,(41+u)/2,(33+v)/2+1,5.1,u,v,4.15);
    ball("HsttF",u,v,4.4,4.6);
    ball("stF",u+1,v-3,2.6,2.7);
    ball("QZZX",31,39,13,10);
    poly("X",28,30,40,29,40,45,29,47);
    poly("S",16,29,39,26,45,43,41,47,37,32,31,36,30,50,17,50,12,47);
    poly("W",38,30,42,31,44,43,40,44);
    poly("C",17,30,29,34,28,50,17,49,13,46);
    poly("W",20,33,29,35,28,48,22,46);
    line("A",2,24,32,28,37,25,38,30,43);
    ball("HstF",15,48,4.3,4.7);
    tube("BACWW",14,35,6.9,15,44,4.9);
    line("A",2,11,44,16,45,19,44);
    // 白衣の左右の襟に沿う聴診器。
    curve("D",2,24,30,19,43,32,45,31,33);
    line("D",2,39,30,41,38);
    oval("Q",40,39,3.7,3.8);
    ball("BSACW",40,38,3.1,3.05);
    dot("S",25,41);
    ball("jHHJJOO",29,17,19.9,16);
    ball("HssttFF",34,22,14.6,11.5,-.1);
    oval("t",38,24,9.5,6.8,-.16);
    ball("sttF",20,25,4,3.9);
    oval("P",20,25,1.7,1.5);
    poly("H",11,21,9,13,17,3,24,4,31,1,39,4,45,4,49,13,47,20,41,14,38,16,36,14,30,18,26,23,24,19,22,22,16,20);
    poly("J",10,16,15,9,23,6,30,3,39,6,43,6,47,15,39,11,34,13,32,10,27,15,20,13,14,19);
    curve("O",3,14,14,22,5,31,8);
    line("T",1,16,11,22,8,25,8);
    line("O",2,34,6,40,8,43,11);
    for(const [x,y] of [[31,24],[43,22]])eye(x,y,2.65,shut);
    oval("P",26,27,2.3,1.2);
    curve("M",1,35,28,39,30,42,27);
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
return doctor_iso;
},
function(){
const police_iso = (() => {
  // 警察官　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 13, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#262131", B: "#384169", S: "#596993", C: "#daeaff",
    W: "#fffefd", P: "#ff8473", H: "#733828", T: "#ea9647", G: "#ffbd25",
    Y: "#fff078", I: "#ffba80", F: "#ffebc1", a: "#182550", b: "#1e4196",
    c: "#3273d1", d: "#78b9ff", s: "#f19162", t: "#ffd19b"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const step=Math.round(5*pulse(t,4,12,25,35));
    for(const [x,y] of [[37,51],[22,56]]) {
      tube("aaBBS",x,41,6.4,x,y-2,6.2);
      oval("D",x+3,y+2,8.4,4.4,.16);
      ball("DDBBB",x+3,y,8.3,3.65,.16);
      line("S",1,x-1,y-2,x+5,y-1);
    }
    tube("abccd",42,32,5.6,46,38,5);
    ball("HsttF",47,43,4.5,4.2);
    ball("abccd",30,37,14.6,11.8);
    poly("c",22,34,39,31,42,41,33,45,22,43);
    poly("d",22,34,31,36,30,44,23,42);
    line("a",4,32,33,35,42);
    line("D",4,18,43,31,46,42,43);
    rect("G",31,44,6,4);
    rect("B",32,45,4,2);
    ball("DDDB",30,21,18,14.3);
    ball("HssttF",35,24,14.1,11.75,-.09);
    oval("F",39,26,9.55,7.2,-.17);
    ball("sttF",20,26,4,4);
    oval("P",20,27,1.5,1.1);
    eye(32,27,2.45);
    eye(44,25,2.35);
    line("H",1,36,30,38,31,40,31,42,29);
    oval("P",28,30,2.1,1.25);
    // 制帽は立ち上がり、つば、記章を分けて重ねる。
    disk("B","D",29,14,19,7.3,4,-.14);
    ball("aabbccd",29,12,22.1,10.7,-.11);
    arc("G",1,29,12,20,8,.98,2.6,-.11);
    poly("D",27,20,42,15,49,14,54,16,54,18,48,21,37,23,31,22);
    line("B",1,33,20,45,17,51,17);
    rim("G","H",34,13,39,10,44,12,43,17,39,20,35,18);
    poly("Y",35,13,39,11,42,13,39,18,36,17);
    line("W",2,37,13,39,12);
    // 肘を外に張ってから指先をつばに添える。
    const [ex,ey,wx,wy,fx,fy]=[[15,41,15,46,17,49],[12,41,12,45,13,48],[8,40,5,34,5,30],[8,37,10,29,14,23],[10,36,14,30,26,23],[11,35,15,29,27,22]][step];
    tube("aabccd",18,36,6.1,ex,ey,5.6,wx,wy,4.9);
    ball("abcd",wx,wy,4.85,4.75);
    const r=(fx-wx)*.24,s=(fy-wy)*.24;
    tube("HssttF",wx+r,wy+s,3.95,fx,fy,step>2?2.1:3.65);
    if(step<=1)line("G",2,wx-2,wy-3,wx+1,wy-2);
    else line("G",2,wx-2,wy+2,wx+1,wy+3);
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
return police_iso;
},
function(){
const builder_iso = (() => {
  // 作業員　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291927", D: "#31293b", B: "#555263", S: "#8c90a4", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8473", H: "#713120", J: "#b34b19",
    O: "#ee5f16", T: "#ff9422", G: "#ffbd20", Y: "#ffe961", I: "#ee835a",
    F: "#ffebc1", s: "#f19162", t: "#ffd19b"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const q=pulse(t,3,12,16,25),y=Math.round(3*q),x=Math.round(q);
    const lag=Math.round(3*pulse(t,6,15,17,28)-pulse(t,28,31,32,36));
    for(const [u,v] of [[38,50],[21,54]]) {
      tube("HJJOOT",u,40+y,6.6,u+y,v-5+y,6,u,v,5.3);
      oval("D",u+3,v+2,9,5.3,.21);
      ball("DDBBSS",u+3,v,8.8,4.8,.2);
      line("A",1,u+1,v-2,u+7,v);
      line("D",2,u-6,v,u-1,v+2);
    }
    tube("HJJOOT",42,31+y,6,45,37+y,5.7);
    ball("HsttF",46,41+y,4.8,5);
    ball("HJJOOTT",29,36+y,14.6,11.6);
    line("Y",3,19,38+y,32,40+y,41,37+y);
    line("J",2,33,34+y,34,44+y);
    line("D",4,18,43+y,31,46+y,42,43+y);
    rect("S",30,44+y,6,4);
    rect("C",31,44+y,4,2);
    ball("HsttF",15,45+y,4.8,5.2);
    tube("HJOTT",15,36+y,6.4,14,41+y,5.6);
    line("Y",2,10,40+y,15,42+y,19,41+y);
    const u=30+x,v=22+y;
    ball("DDDB",u,v,19.55,14.5);
    ball("HssttFF",u+5,v+2,15,11.9,-.13);
    oval("t",u+9,v+4,9.5,7.45,-.14);
    ball("sttF",u-11,v+5,4.4,4.2);
    oval("P",u-11,v+6,1.9,1.5);
    eye(u+1,v+5,2.6);
    eye(u+14,v+3,2.4);
    line("H",1,u+5,v+8,u+7,v+10,u+10,v+10,u+13,v+7);
    // かがんだあとでつばが沈み、伸びたあとにわずかに跳ねる。
    const h=17+lag;
    for(let i=-20;i<=20;i++) {
      const f=i/20.65;
      for(let j=-16;j<=0;j++){
        const g=j/16.2,z=1-f*f-g*g;
        if(z>=0)dot(shade("JTGGGYY",f,g,Math.sqrt(z)),u-1+i,h+j);
      }
    }
    disk("T","J",u+1,h,23.8,4.95,2,-.12);
    poly("G",u-22,h,u-13,h-6,u+11,h-8,u+21,h-2,u+24,h,u+23,h+2,u+3,h+4,u-12,h+5);
    curve("J",3,u-4,h-15,u+6,h-13,u+10,h-4);
    curve("G",5,u-1,h-15,u+7,h-13,u+12,h-4);
    curve("Y",2,u-2,h-15,u+6,h-13,u+10,h-6);
    curve("W",3,u-16,h-5,u-12,h-12,u-7,h-12);
    curve("Y",2,u-19,h+2,u-6,h-4,u+19,h-2);
    line("T",1,u-10,h+4,u+17,h+2);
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
return builder_iso;
}
]);
