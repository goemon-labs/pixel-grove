window.pixelBatch("1671-iso",[
function(){
const moose_iso = (() => {
  // ヘラジカ　12fps・76コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", j: "#422031", H: "#692e25",
    J: "#98462b", O: "#c86e37", T: "#e5964e", I: "#ffda94", F: "#fff2cf",
    y: "#9c6143", w: "#db945f"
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
    const b=Math.round(3.6*pulse(t,6,23,29,51));
    const flick=pulse(t,46,52,54,61)-.45*pulse(t,59,64,66,70);
    function leg(x,y,far){
      tube(far?"KjHy":"jHywI",x-1,y-21,4.3,x,y-11,2.78,x,y-3,2.63);
      if(!far)line("I",2,x-1,y-14,x-1,y-7);
      oval("K",x+1,y,4.1,2.7,.21);
      oval(far?"j":"D",x+1,y-1,3.8,2.05,.21);
      line("K",1,x+3,y,x+3,y+2);
    }
    leg(20,49,true);leg(45,53,true);
    tube("jHJO",8,29,3,4,24,2.4,3,21,1.24);
    leg(11,53,false);leg(31,60,false);
    tube("jjHHJJO",16,29,11.76,32,34,12.2);
    ball("jHHJJOO",16,30,11.6,10.6,.15);
    curve("T",2,9,24,13,20,20,21);
    curve("H",2,11,35,16,36,17,41);line("J",1,8,37,10,41,10,44);
    tube("jjHHJ",31,34,12.34,38,24+b,11.52);
    line("j",2,32,29,30,37,33,41);
    line("O",1,27,41,29,43,29,47);
    line("H",1,34,43,33,46,33,49);
    poly("j",36,34+b,48,36+b,43,46+b,41,44+b,38,49+b);
    line("H",2,38,35+b,39,43+b);line("J",1,40,38+b,41,42+b);
    // 奥側の角と耳
    rim("T","H",43,20+b,46,12+b,43,5+b,49,9+b,52,2+b,55,10+b,61,6+b,59,13+b,48,19+b);
    poly("I",46,8+b,50,11+b,52,5+b,54,12+b,59,9+b,55,14+b,49,15+b);
    line("F",1,51,9+b,52,6+b);
    rim("J","j",45,19+b,56,14+b,54,20+b,46,23+b);
    ball("jHHJJO",43,26+b,12.8,11.8,.17);
    poly("J",37,23+b,43,18+b,51,20+b,56,27+b,47,32+b,36,30+b);
    line("O",2,42,20+b,47,20+b,51,22+b);
    oval("j",53,34+b,10.8,7.64,.26);
    ball("HywwI",54,32.8+b,9.26,6.06,.24);
    oval("H",54,33+b,2.05,1.24,.45);
    oval("j",61,34+b,1.55,1.21,-.32);
    line("y",1,50,36+b,53,38+b,58,38+b);
    line("I",2,53,29+b,58,30+b);
    line("O",2,38,29+b,41,30+b);
    eye(43,26+b,2.96,t>=22&&t<25);
    const ear=(...p)=>turn(36,24+b,.46*flick,...p);
    line("H",2,23,17+b,32,19+b);
    rim("J","j",...ear(37,21+b,27,15+b,18,15+b,22,21+b,28,24+b,36,25+b));
    line("T",1,...ear(21,16+b,28,17+b,34,21+b));
    line("H",2,...ear(24,19+b,31,22+b,33,23+b));
    // 手前の平たい角
    rim("T","H",38,21+b,32,17+b,21,16+b,13,12+b,8,5+b,11,5+b,17,9+b,16,1+b,19,2+b,24,8+b,26,0+b,29,1+b,31,8+b,36,4+b,36,10+b,34,14+b,40,19+b);
    poly("I",11,6+b,20,11+b,18,3+b,25,10+b,27,2+b,30,11+b,35,6+b,32,14+b,21,13+b);
    line("F",1,20,6+b,23,10+b,26,10+b,27,5+b);
    line("H",1,18,13+b,30,15+b,36,18+b);
  }
  return function(frame = 0) {
    const t = frame % 76;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/76);
    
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
return moose_iso;
},
function(){
const cockatoo_iso = (() => {
  // オウム　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#7485b7", A: "#8cc1e9",
    C: "#daefff", W: "#fffefb", O: "#d97a12", G: "#ffc523", Y: "#ffed76",
    F: "#fffbd0", Q: "#104967"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const lift=pulse(t,6,17,26,40);
    // 尾羽と奥の脚
    rim("A","B",24,31,32,45,15,56,4,56);
    poly("W",25,30,28,40,8,54,6,54);
    line("C",2,20,41,11,53);
    line("Y",1,18,45,12,52);
    function foot(x,y){
      line("K",4,x,y-6,x,y,x+5,y+3);
      line("B",3,x-1,y-6,x-1,y,x+5,y+2);
      line("D",3,x,y,x-4,y+2);
      line("S",2,x-3,y+1,x,y-1,x+6,y-1,x+7,y+1);
      line("C",1,x-2,y,x+1,y-2,x+4,y-2);
    }
    foot(44,53);
    ball("BSAACCWWW",32,39,16.91,15.31,.16);
    oval("A",39,38,11.6,6.65,-.13);
    curve("C",2,36,43,40,46,46,43);
    foot(30,58);
    // 尾を覆う風切羽
    rim("C","B",13,33,24,28,34,37,30,45,22,49,8,51,12,46,7,46);
    ball("SACCWWW",23,37,11.51,8.6,-.29);
    poly("W",16,34,24,39,12,45);
    line("A",1,13,46,19,44,22,42);
    line("W",2,16,47,24,44);
    line("Y",2,16,42,21,40);
    line("C",1,11,49,18,46);
    // 扇状に開く黄色い冠羽
    for(let j=0;j<4;j++){
      const angle=.02+j*.113+lift*(.26+j*.19);
      const p=(...q)=>turn(40,23,angle,...q);
      const u=[10,6,9,15][j]+lift*[0,3,6,6][j];
      rim("G","O",...p(44,25,u+7,24,u,19,u+8,18,34,19,43,22));
      poly("Y",...p(u+1,20,u+11,19,38,22,u+9,22));
      line("F",1,...p(u+3,20,u+7,20));
    }
    line("A",1,12,43,17,40);line("C",1,13,40,21,36);
    oval("B",39,28,15.77,13.89,.24);
    ball("SACCWWWW",39,26.5,15.72,13.38,.2);
    oval("Y",39,35,4.28,1.93);
    line("F",2,35,34,40,35);
    oval("A",45,26,5.94,6.05);
    oval("C",45,26,5.18,5.24);
    eye(45,26,3.23,t>=23&&t<26);
    if(t<23||t>=26)line("Q",1,44,29,47,29);
    rim("D","K",49,32,56,33,57,40,51,38);
    rim("B","K",49,30,53,26,58,28,61,32,61,37,57,42,56,37,54,35,49,35);
    poly("D",50,32,55,31,58,33,59,38,57,41,55,35,50,34);
    line("A",1,51,30,54,28,57,29);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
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
return cockatoo_iso;
},
function(){
const ricefish_iso = (() => {
  // メダカ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", P: "#ff7f7d", H: "#8e3920", J: "#b2501e",
    O: "#ef8129", T: "#ffa541", G: "#ffbb37", Y: "#ffe579", I: "#ffd77a",
    F: "#fff2c8"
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
    const dx=Math.round(1.52*Math.sin(a)),dy=Math.round(1.4*Math.sin(a+.65));
    const fin=Math.sin(2*a-1);
    const move=(...q)=>q.map((v,i)=>v+(i%2?dy:dx));
    const tail=(...q)=>move(...turn(17,26,.25*Math.sin(2*a),...q));
    const dorsal=(...q)=>move(...turn(26,23,.18*fin,...q));
    const anal=(...q)=>move(...turn(31,37,-.16*fin,...q));
    rim("G","H",...tail(18,24,8,13,4,11,5,19,3,25,3,30,11,28,17,29));
    poly("Y",...tail(16,24,5,14,6,20,5,28,16,26));
    line("F",2,...tail(6,18,14,24,5,23));
    line("I",1,...tail(5,28,8,26,13,26));
    rim("Y","J",...dorsal(18,26,18,13,20,13,26,16,35,27));
    line("F",2,...dorsal(20,15,22,21,27,24));
    line("G",1,...dorsal(24,17,29,24));
    rim("I","O",...anal(17,28,19,37,28,43,36,44,37,35));
    line("F",2,...anal(20,32,22,37,27,41));
    line("T",1,...anal(25,35,28,40,32,42));
    // 銀白の腹と、目の上から尾の付け根へ続く光の筋
    for(let j=0;j<45;j++){
      const f=j/44,h=3.28*(1-f)+10.15*Math.pow(Math.sin(Math.PI*f*.974),.77)*(.6+.74*f);
      const x=15+j+dx,mid=25+j*.346+dy;
      for(let k=Math.round(mid-h)-mid;k<=h+.49;k++){
        const z=k/h;
        const c=z<-.84?"J":z<-.62?"O":z<-.25?"T":z<.03?"I":z<.47?"F":z<.66?"I":z<.87?"O":"J";
        dot(c,x,mid+k);
      }
    }
    line("F",2,...move(24,26,33,26,40,28,46,31));
    line("W",1,...move(23,28,32,30,40,32,46,34));
    line("G",1,...move(28,33,37,36,39,37));
    rim("T","J",...move(53,35,60,34,59,39,55,44,52,45));
    poly("I",...move(49,32,55,35,57,39,54,43,48,45));
    line("H",1,...move(56,39,59,38,60,35));
    oval("F",48+dx,36+dy,6.1,6.4,.08);
    oval("P",48+dx,38+dy,4.82,4.92);
    eye(48+dx,36+dy,4.24);
    line("H",1,...move(42,38,41,41,42,43));
    const wing=(...q)=>move(...turn(40,37,-.35*Math.sin(2*a-.32),...q));
    rim("G","H",...wing(40,36,39,41,30,46,29,43,32,37,36,35));
    poly("I",...wing(39,36,37,40,31,44,33,38));
    line("F",1,...wing(32,41,36,37,38,37));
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
return ricefish_iso;
},
function(){
const loach_iso = (() => {
  // ドジョウ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", j: "#512535", H: "#502536",
    J: "#a64e29", O: "#cb7130", T: "#bc8a4a", I: "#ffe29f", F: "#fff2cf",
    y: "#a16238"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const y=x=>Math.round(17+.43*x+5.23*Math.max(0,49-x)/47*Math.sin((x-33)*.122+2.6+a));
    const v=y(16),u=y(23),wig=Math.round(Math.sin(a));
    const tail=(...q)=>q.map((n,j)=>j%2?n+y(q[j-1]):n);
    rim("H","D",...tail(17,-3,7,-8,3,-8,1,-3,1,4,4,9,11,6,17,3));
    poly("y",...tail(16,-1,6,-6,4,-4,4,5,8,5,15,1));
    line("T",1,...tail(4,-4,12,0,5,1));
    dot("I",7,y(7));
    rim("y","H",20,u-2,22,u-13,27,u-11,39,y(39)-4);
    line("I",1,23,u-11,27,u-8,30,u-4);
    line("T",2,24,u-9,26,u-5);
    // 背と腹の境目も一緒にうねる
    for(let x=14;x<=60;x++){
      const f=(x-14)/46;
      const h=3.52+6.43*Math.sin(Math.PI*f*.84)-5.7*Math.pow(f,13);
      for(let i=-Math.floor(h);i<=h;i++){
        const z=i/h;
        dot(z<-.8?"H":z<-.49?"y":z<.12?"T":z<.39?"I":z<.72?"F":z<.89?"I":"y",x,y(x)+i);
      }
    }
    for(const [x,z,r] of [[18,-1,1],[22,-1,2.1],[27,0,1.2],[32,-1,2.8],[37,-1,1.74],[42,-2,2.85],[46,-5,1.37],[29,-6,1.54],[37,-6,1.61],[24,2,1]]){
      oval("H",x,y(x)+z,r,r*.88,.28);
      dot("J",x-1,y(x)+z-1);
    }
    for(let x=15;x<45;x++)dot(x%5?"I":"F",x,y(x)-Math.round(1.5+(x-15)*.145));
    ball("yTTIIF",51,39,8.2,7.56,.21);
    eye(51,37,3.25);
    line("O",1,48,42,51,43,53,42);
    line("H",2,55,43,57,42,60,43);
    const f=(...q)=>turn(40,39,.33*Math.sin(a+2.2),...q).map((n,i)=>n+(i%2?Math.round(Math.sin(a+3.7)):0));
    rim("O","H",...f(41,37,43,41,38,47,32,48,31,43,36,38));
    poly("y",...f(42,40,37,46,33,47,36,43));
    line("I",2,...f(33,43,36,40,39,39));
    line("K",1,53,45,50+wig,49,47+wig,51);
    line("K",1,55,44,56,50,53-wig,54);
    line("K",1,58,43,61,47,61+wig,51);
    line("K",1,59,43,63,44+wig);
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
        const color = x===size ? "" : ink[i] || (y-oy>=48 && x-ox>=45) ? ink[i] :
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
return loach_iso;
},
function(){
const cricket_iso = (() => {
  // コオロギ　12fps・62コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#372536", B: "#634451", S: "#9f7871", A: "#b7c7e0",
    W: "#fffef6", H: "#663335", J: "#a64e29", T: "#ba7f55", I: "#ffdf95",
    k: "#875345"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const lift=pulse(t,4,10,28,35),brush=lift*Math.sin(t*Math.PI/2);
    const sw=Math.round(3.2*Math.sin(a));
    // 奥の三脚
    line("D",3,28,34,23,17,8,36,4,36);
    line("B",1,28,30,23,18,19,23);
    line("D",3,38,34,39,44,49,49,54,49);
    line("D",3,44,35,57,41,59,44,62,44);
    const far=(...q)=>turn(38,32,.34*lift-.06*brush,...q);
    rim("D","K",...far(41,35,26,29,7,17,12,15,30,17,38,24));
    line("B",2,...far(11,17,27,19,33,23));
    line("H",1,...far(15,20,31,24,37,29));
    // 腹の節と重なる前翅
    tube("KDDDBB",6,27,1.8,22,31,9.2,35,34,10.42,42,35,8);
    line("D",2,14,30,4,31);
    for(let j=0;j<4;j++)arc("H",1,19+j*5,29+j*1.41,4.25,7.6,.95,2.74,.25);
    const wing=(...q)=>turn(38,32,.22*lift+.08*brush,...q);
    rim("B","D",...wing(41,31,34,37,26,36,12,29,5,22,12,20,26,21,37,25));
    poly("k",...wing(6,22,16,21,28,23,36,27,38,30,21,27));
    line("S",1,...wing(8,22,21,23,34,26,37,29));
    line("T",1,...wing(14,23,20,23,24,24));
    line("H",1,...wing(9,24,20,27,32,33,38,33));
    for(let i=0;i<3;i++)line("D",1,...wing(16+i*5,26+i,20+i*5,30+i*2));
    // 手前の脚。後ろ脚は太く、膝から先を細く
    line("K",3,30,39,21,47,25,53,30,53);
    line("D",2,30,39,21,47,25,52,30,53);
    line("B",1,21,47,26,52,29,52);
    line("D",3,39,39,37,46,46,55,52,55);
    line("B",1,37,45,45,53,50,54);
    line("K",5,32,40,16,20,11,46,5,46);
    tube("KDBkS",33,39,3.24,21,23,4.84,16,20,3.32);
    line("B",3,17,22,11,45,6,46);
    line("T",1,17,22,14,31,13,36);
    line("D",1,18,24,27,37,31,40);
    line("S",1,19,21,24,26,28,32);
    line("H",1,6,46,12,45);
    for(let i=0;i<3;i++)line("D",1,14-i,32+i*4,12-i,31+i*4);
    curve("K",1,47,31,40+sw,8-sw,27+sw,3-sw,15,9-sw);
    curve("K",1,52,32,52-sw,17,59-sw,13,60-sw,13);
    line("D",2,48,31,45+sw*.4,23);
    line("D",2,52,31,53-sw*.5,23);
    ball("KDDDBB",47,35,12.55,11.78,.2);
    oval("k",52,38,6.7,6.19,.2);
    line("J",2,51,41,55,41,57,40);
    oval("I",49,33,6.04,6.21);
    eye(49,33,4.84);
    line("A",2,42,28,44,27);
    line("B",1,41,30,40,34);
  }
  return function(frame = 0) {
    const t = frame % 62;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/62);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] || (y-oy<25 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || ink[n]==="K")) ? ink[i] :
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
return cricket_iso;
},
function(){
const slug_iso = (() => {
  // ナメクジ　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", D: "#443047", W: "#fffef6", P: "#ff7f7d", H: "#783b28",
    J: "#9f492c", O: "#d57a31", T: "#ffa749", Y: "#ffe673", I: "#ffda94",
    F: "#fff2cf"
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
    const reach=Math.sin(a),tuck=pulse(t,9,16,18,23);
    const dx=Math.round(2*reach),tip=Math.round(Math.sin(a*2));
    function stalk(x,y,u,v,front){
      line("H",5,x,y,u,v);
      line("O",3,x-1,y-1,u-1,v);
      line("I",1,x-2,y-5,u-1,v+3);
      ball(front?"HJOTT":"HJOTI",u,v,6.42,6.86,.13);
      oval("I",u+1,v,5.3,5.49);
      eye(u+2,v-.25,4.27);
      line("T",1,u-2,v+4,u+2,v+5);
    }
    stalk(49+dx,37,55+dx,15+Math.round(5*tuck),false);
    // 傾いた背から腹足までつながる紋様
    for(let i=0;i<=56+dx;i++){
      const f=i/(56+dx),x=2+i;
      const base=30+.44*i+1.08*Math.sin(7.4*f-a*2)-9*f**13;
      const r=(Math.sin(Math.PI*f)**.52)*(5.2+6.56*f);
      const high=5.84*Math.exp(-((f-.49)**2)/.038)+9.83*Math.exp(-((f-.84)**2)/.016);
      const h=(1-.057*reach)*(r*1.74+high)+3*f**5;
      for(let j=Math.round(base-h);j<=base;j++){
        const d=(base-j)/h;
        const c=d>.94?"H":d>.82?"O":d>.75?"I":d>.64?"T":d>.48?"O":d>.37?"J":d>.26?"H":d>.17?"T":d>.07?"I":"O";
        dot(c,x,j);
      }
    }
    for(let i=0;i<6;i++){
      const x=13+6*i+Math.round(Math.sin(2*a-i));
      const y=28+.44*x+Math.sin(7.4*(x-2)/(56+dx)-a*2);
      line("T",1,x,y-1,x+2,y);
    }
    ball("HJJOT",47+dx,36,11.66,10.72,.12);
    oval("T",49+dx,36,8.62,7.22,.1);
    line("I",2,44+dx,32,49+dx,31,53+dx,33);
    oval("H",46+dx,38,1.48,1.25);dot("O",45+dx,37);
    line("H",1,51+dx,41,54+dx,40);
    line("P",2,41+dx,40,44+dx,41);
    stalk(42+dx,33,33+dx+Math.round(2.63*reach),13+Math.round(6*tuck),true);
    line("K",1,54+dx,37,60+dx,36+tip);
    line("K",1,55+dx,40,60+dx,43-tip);
  }
  return function(frame = 0) {
    const t = frame % 58;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/58);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] || (x-ox>=56 && y-oy>30 && y-oy<46 && [i-1,i+1,i-size,i+size].every(n=>!ink[n] || ink[n]==="K")) ? ink[i] :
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
return slug_iso;
},
function(){
const stomach_iso = (() => {
  // 胃　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", W: "#fffefa", M: "#8b1d47", r: "#dc415f", p: "#ff7b85",
    u: "#ffc3b0"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const tight=pulse(t,3,18,25,43);
    const wave=y=>tight*Math.exp(-(((y-16-(t-5)*1.1)/9.6)**2));
    // 食道から胃底・幽門へ。膨らみの中心と半径をつないで壁面を作る
    const path=[[21,5,6],[21,15,6.35],[23,20,6.65],[29,24,6.22],[37,25,8.74],[46,28,15.35],[47,33,15.85],[43,41,14.87],[36,48,11.92],[29,49,9.88],[24,47,7.67],[17,41,5.76],[13,41,5.96],[9,44,5.72],[8,48,5.61],[8,55,5.32]];
    for(let y=4;y<=60;y++){
      const f=wave(y),row=[];
      for(let n=1;n<path.length;n++){
        const [x0,y0,r0]=path[n-1], [x1,y1,r1]=path[n];
        for(let step=0;step<=10;step++){
          const s=step*.1,cx=x0+(x1-x0)*s,cy=y0+(y1-y0)*s;
          const r=r0+(r1-r0)*s,ry=r*(cy<11?.6:1);
          const rx=r*(1-.141*f),mid=cx-.108*f*(cx-31);
          const v=(y-cy)/ry,h=1-v*v;
          if(h<0)continue;
          for(let x=Math.ceil(mid-rx*Math.sqrt(h));x<=mid+rx*Math.sqrt(h);x++){
            const u=(x-mid)/rx,d=h-u*u,z=Math.sqrt(Math.max(0,d));
            if(row[x]&&row[x].z>z*r)continue;
            row[x]={z:z*r,light:.49*z-.33*u-.48*v-.095*f};
          }
        }
      }
      row.forEach(({light:l},x)=>dot(l<.02?"M":l<.31?"r":l<.648?"p":l<.746?"u":"W",x,y));
    }
    oval("r",21,5,6.34,3.43);
    oval("u",21,4,6.12,2.98);
    oval("M",21,4,4.76,1.96);
    line("p",1,19,5,23,5);
    line("W",1,17,3,19,2,21,2);
    line("u",2,18,10,18,16,20,20);
    oval("M",8,56,5.05,2.65);
    oval("r",8,56,3.85,1.42);
    curve("u",2,55-3*wave(32),32,54-3*wave(40),40,49-3*wave(45),45);
    dot("u",47-2*wave(47),47);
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
return stomach_iso;
},
function(){
const heartorgan_iso = (() => {
  // 心臓　12fps・30コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", C: "#deeeff", W: "#fffefa", M: "#751735",
    E: "#bb1634", R: "#f63d49", P: "#ff806b", Q: "#104967", b: "#1a54b2",
    c: "#198be8", d: "#55cdff"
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
    const up=pulse(t,1,4,5,9);
    const beat=pulse(t,5,9,10,14)+.62*pulse(t,13,16,17,23);
    // 奥の大血管。上面の楕円と側面の反射
    tube("Qbbcdd",16,26,6.38,15,10,5.85);
    line("C",1,12,11,12,17);
    oval("d",15,8,5.96,3.22);
    oval("b",15,8,4.36,1.8);
    line("C",1,10,7,14,5,17,5);
    tube("MMEERRP",24,23,7.1,29,15,7.7,37,13,8.42,44,15,7.26,48,24,5.7);
    for(const [x,y] of [[26,5],[36,4],[46,8]]){
      tube("MMERRP",x+1,y+9,4.16,x,y,3.73);
      oval("P",x,y,3.86,2.28);
      oval("M",x,y,2.32,1.32);
      line("R",1,x-1,y,x+1,y);
    }
    line("P",2,23,18,28,13,32,13);
    tube("Qbbccd",28,27,6.55,36,21,5.66,47,16,4.45,52,17,4.64,56,22,3.85);
    line("C",2,32,20,38,17,41,17);
    oval("Q",56,22,3.44,2.18,-.41);
    line("Q",1,40,22,49,20,53,22);
    arc("b",1,56,22,3.21,2,0,3.14,-.41);
    // 左右の心房
    const left=18+up*2.23,right=46-up*2;
    ball("MMEERRP",left,29+up,13.16-up*1.8,10.86-up*1.4,-.15);
    ball("MMEERR",right,30+up,12.28-up*1.68,10.75-up*1.52,.22);
    curve("W",2,left-8,25+up,left-5,21+up,left,22+up);
    line("P",2,right-4,25+up,right,23+up,right+4,25+up);
    tube("QQbbcc",26+up,25+up,4.4,33,28+up,5.25,44-up,26+up,2.44);
    // 心室と表面を巡る血管
    const p=(...q)=>q.map((n,j)=>j%2?28+(n-28)*(1-.12*beat):32+(n-32)*(1-.09*beat));
    const f=1-.09*beat;
    tube("MMEEERR",...p(21,37),13.82*f,...p(39,46),14.2*f,...p(46,55),7.27*f);
    oval("M",...p(20,38),15.24*f,12.4*f,.21);
    ball("MMEERRP",...p(20,39),14.44*f,11.7*f,.25);
    oval("M",...p(44,42),14.44*f,15.82*f,.16);
    ball("MMEERRR",...p(43,43),13.53*f,15.94*f,.16);
    poly("E",...p(23,47,27,37,37,36,48,51,44,59,37,56));
    poly("R",...p(19,43,26,35,32,34,42,33,49,39,46,52,42,54,30,48));
    curve("P",3,...p(11,37,16,29,24,35));
    line("W",2,...p(13,35,15,33,18,33));
    line("P",2,...p(38,35,44,33,48,34));
    line("P",1,...p(51,44,50,48,48,50));
    line("M",2,...p(31,37,26,41,20,43,17,46));
    line("E",1,...p(25,41,24,47));
    line("M",1,...p(33,40,39,47,45,54));
    line("Q",2,...p(29,31,33,37,33,43,37,49,39,51));
    line("c",1,...p(29,31,32,38,33,43,37,49));
    line("b",2,...p(32,36,38,39,45,39));
    line("d",1,...p(31,33,33,36,39,38));
    line("Q",1,...p(37,39,41,43,44,47));
    line("E",1,...p(43,44,45,47,46,50));
    curve("E",2,...p(28,50,37,57,45,58));
  }
  return function(frame = 0) {
    const t = frame % 30;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/30);
    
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
return heartorgan_iso;
},
function(){
const inhaler_iso = (() => {
  // 吸入器　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Q: "#104a64", a: "#15295e", b: "#1552af",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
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
    const drop=2+Math.round(4*pulse(t,7,13,21,28));
    // 筒の本体と吸い口へ曲がる部分
    disk("c","a",18,20,14.4,6.95,28);
    for(let x=4;x<=32;x++){
      const y=Math.round(47+6.86*Math.sqrt(1-((x-18)/14.38)**2));
      const color=x<=5?"b":x<7?"c":x<9?"d":x<11?"n":x<20?"d":x<26?"c":x<30?"b":"a";
      rect(color,x,18,1,y-18);
      rect(x<20?"b":"a",x,y-2,1,3);
    }
    rect("W",9,25,2,5);
    for(const y of [29,35]){
      arc("c",2,18,y,12,4.8,1.25,2.16);
      arc("n",1,18,y+1,12,4.84,1.25,2.16);
    }
    disk("d","Q",18,17,15.44,7.45,5);
    disk("d","c",18,17,15.46,7.13,3);
    arc("n",2,18,16,14,6.35,1.83,3.38);
    arc("b",2,18,18,14.36,6.88,-.57,1.29);
    oval("a",18,16,11.83,5.56);
    // 銀色の缶
    for(let i=-10;i<=10;i++){
      const h=Math.round(4.81*Math.sqrt(1-(i/10.47)**2));
      rect(i<-9?"B":i<-7?"S":i<-5?"W":i<-2?"C":i<2?"A":i<8?"S":"B",18+i,6+drop,1,11+h-drop);
    }
    oval("A",18,6+drop,10.69,4.83);
    oval("C",18,5+drop,10.15,4.23);
    oval("A",18,5+drop,7.98,3.07);
    arc("W",2,18,5+drop,8.69,3.76,2.17,4.68);
    arc("B",1,18,16,10.5,4.96,.33,2.82);
    block("c","b","a",29,34,14,16,13,"a");
    line("d",2,14,42,26,48);
    poly("c",13,42,26,48,26,52,13,46);
    line("a",2,13,52,26,58,42,50);
    block("W","C","A",39,39,11,16,12,"S");
    panel("A",23,56,11,3,.5);
    line("W",2,24,48,33,53);
    line("B",1,34,54,34,64,50,56);
    line("S",1,34,63,50,55);
    line("B",1,50,45,50,56);
    panel("S",37,54,11,8,-.5);
    panel("Q",38,54,9,5,-.5);
    panel("",34,65,17,1,-.5);
    panel("B",34,63,17,2,-.5);
    panel("S",34,62,16,2,-.5);
    panel("C",36,61,11,1,-.5);
    // 霧は吸い口から斜め右へ
    for(let i=0;i<4;i++){
      const age=t-11-i*2;
      if(age<0||age>8)continue;
      const x=47+Math.round(1.84*age),y=54+Math.round(age*(.45+(i%3-1)*.76));
      oval("A",x,y,age<7?2.48:1.31);
      oval("W",x,y,age<7?1.31:.35);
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
        const color = x===size ? "" : ink[i] || (x-ox>51) ? ink[i] :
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
return inhaler_iso;
},
function(){
const stretcher_iso = (() => {
  // ストレッチャー　12fps・58コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", O: "#d97a12", G: "#ffc523", Q: "#104967",
    Z: "#098d9d", d: "#55cdff", n: "#bdffff"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const fold=pulse(t,2,17,23,42),w=14+Math.round(fold*4),y=Math.round(9*fold)-1;
    function caster(x,v,front){
      line("B",3,x,v-6,x,v);
      oval("D",x+1,v,4.05,4.86,.37);
      oval("K",x,v+1,3.93,4.75,.27);
      oval(front?"B":"D",x-1,v+1,3.33,3.8,.34);
      oval("A",x-1,v+1,1.46,1.44);
      line("S",1,x-4,v-2,x-2,v-4,x+1,v-3);
      dot("W",x-2,v);
    }
    function cross(x,v,front){
      line("D",4,x-w,v-w/2,x+w,v+w/2);
      line("S",2,x-w,v-1-w/2,x+w,v-1+w/2);
      for(const s of [-1,1]){
        const u=x-s*w,k=v-23+y-s*w/2,h=x+s*w,l=v+s*w/2;
        line("D",5,u,k,h,l);
        line("O",3,u,k,h,l);
        line(front?"G":"O",1,u,k-1,h,l-1);
      }
      ball("DBSAW",x,v-11.5+y*.5,3.12,3.05);
      dot("W",x-1,v-12+y*.5);
      for(const side of [-1,1])caster(x+w*side,v+4+w*side/2,front);
    }
    cross(38,38,false);
    for(const s of [-1,1]){
      line("B",3,25+s*w,45+s*w*.5,38+s*w,38+s*w*.5);
      line("A",1,25+s*w,44+s*w*.5,38+s*w,37+s*w*.5);
    }
    cross(25,45,true);
    // 銀のフレームと水色の寝台
    block("A","B","D",20,5+y,42,18,4,"D");
    line("S",2,3,16+y,44,36+y,61,28+y);
    for(const i of [9,36])line("G",3,i,18+y+(i-3)/2,i+1,18+y+(i-3)/2);
    block("n","Z","Q",20,2+y,42,18,4,"Q");
    line("d",2,4,13+y,43,32.5+y);
    line("W",1,5,11+y,19,4+y,41,15+y);
    line("Z",1,31,26+y,49,17+y);
    // 右端の傾斜した背もたれ
    rim("d","Q",31,26+y,49,17+y,61,14+y,61,22+y,44,31+y,36,29+y);
    rim("n","Z",31,26+y,48,17+y,60,14+y,43,23+y);
    line("n",3,33,26+y,51,17+y,57,15+y);
    line("W",2,38,24+y,50,18+y,57,16+y);
    poly("Z",43,23+y,60,14+y,60,22+y,43,31+y);
    line("d",1,44,23+y,60,15+y);
    line("Q",2,44,32+y,61,23.5+y);
    line("Z",1,44,31+y,60,23+y);
    // 手前の柵
    for(let i=0;i<4;i++){
      const x=9+i*8,h=7+y+4*i;
      line("D",4,x,h,x,h+11);
      line("A",2,x,h,x,h+10);
      line("C",1,x-1,h,x-1,h+8);
    }
    for(const j of [0,7,10]){
      line("D",4,9,7+j+y,33,19+j+y);
      line(j?"S":"A",2,9,7+j+y,33,19+j+y);
      line(j?"A":"W",1,9,6+j+y,33,18+j+y);
    }
  }
  return function(frame = 0) {
    const t = frame % 58;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/58);
    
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
return stretcher_iso;
}
]);
