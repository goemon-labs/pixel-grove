window.pixelBatch("1221-iso",[
function(){
const protractor_iso = (() => {
  // 分度器　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 2;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#196da1",
    c: "#128fea", d: "#2d99db", n: "#9afaff", x: "#8addffce"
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
  function draw(t,a) {
    const sweep=Math.PI*pulse(t,3,42,52,53);
    // 薄い半円の側面と透ける天面
    for(let h=4;h>=0;h--)for(let x=1;x<=63;x++)for(let y=8;y<=60;y++){
      const v=(44-y-(x-33)*.5)/.9,u=x-33+v*.18;
      const radius=Math.hypot(u,v),theta=Math.atan2(v,-u);
      if(v<0||radius>30.6||(v>5&&radius<18.1))continue;
      let c=h>2?"a":h?"b":"x";
      if(!h){
        if(v<1.4||radius>29.2)c="d";
        if(v>3&&v<=5||v>5&&radius<19.2)c="C";
        if(v<4&&Math.abs(u)<1)c="c";
        if(v<4&&(u>24||u< -24))c="n";
        if(radius>20&&theta>.07&&theta<3.07){
          const index=Math.round(theta*24/Math.PI);
          const length=index%6===0?8:index%2===0?6:3;
          if(Math.abs(theta*24/Math.PI-index)<.19&&radius>29-length&&radius<29.4)c=index%2?"b":"a";
        }
        if(t>3&&t<43&&Math.abs(theta-sweep)<.16)c=Math.abs(theta-sweep)<.09?"W":"C";
      }
      dot(c,x,y+h);
    }
    line("n",1,5,57,62,28.5);
    line("W",1,12,54,25,47.5);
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
return protractor_iso;
},
function(){
const artpalette_iso = (() => {
  // 絵の具パレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", M: "#7e1933", E: "#bf1c39", R: "#f43c49",
    P: "#ff8980", H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    G: "#ffcf17", Y: "#fff27a", I: "#ffc779", F: "#ffe6a9", V: "#154336",
    N: "#237942", U: "#2ac953", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#0c70ed", d: "#64ceff", f: "#49266a", g: "#7241b1", h: "#9c6cfa",
    i: "#cbb7ff", r: "#de4180"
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
  function draw(t,a) {
    const wood=[2,30,4,23,10,16,19,10,29,6,42,5,51,8,58,13,62,21,61,29,57,36,51,41,44,44,39,43,34,40,31,41,30,48,26,52,19,53,12,51,6,46,3,40];
    // 木口と表面。手前にくぼみと指を通す穴を設ける
    for(let h=7;h>=0;h--)poly(h>5?"H":h>3?"J":h?"O":"T",...wood.map((n,i)=>i%2?n+h:n));
    line("I",2,4,27,8,20,17,13,29,8,42,7,50,9);
    line("F",1,7,21,14,15,21,12);
    line("I",2,6,39,11,46,18,50,25,49,27,46);
    line("O",2,31,39,35,38,41,42,48,40,57,33);
    line("O",1,21,28,28,25,33,25,37,23);
    line("I",2,23,31,31,28,36,28);
    line("O",1,29,34,35,32);
    oval("I",18,40,6,7.1,-.25);
    oval("H",18,39,5.5,6.7,-.25);
    oval("",18,40.5,4.4,5,-.25);
    arc("J",1,18,40,5.3,6.3,3.13,4.66,-.25);
    // 順に沈み、高く盛り上がる六色
    const paints=[[11,33,"MERP"],[18,21,"JOTIF"],[31,15,"OTGY"],[46,17,"VNUL"],[52,28,"abcd"],[43,37,"fghi"]];
    paints.forEach(([x,y,colors],i)=>{
      const t0=t-i*7;
      const k=pulse(t0,3,7,8,13)-.48*(pulse(t0,0,2,2,4)+pulse(t0,12,14,14,18));
      const w=(i<3?6.35:6.1)*(1-.13*k),h=(i%3===0?5.4:4.8)*(1+.29*k);
      oval("O",x,y,w+.5,3.9,-.2);
      oval(colors[0],x,y-1,w,3.7,-.16);
      ball(colors,x,y+2-h,w,h,-.17);
      const v=Math.round(y+3-1.8*h);
      line("W",2,x-3,v+1,x,v);
      dot("W",x+2,v+1);
    });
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
return artpalette_iso;
},
function(){
const crayon_iso = (() => {
  // クレヨン　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0"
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
    const d=Math.round(2*Math.sin(a)),seam=Math.round(3*Math.sin(a));
    // 平らなロウの端から右上の太い芯まで
    tube("MEERRPI",43+d,25+d,10,55+d,19+d,5.7);
    line("P",2,46+d,17+d,55+d,15+d);
    line("I",2,48+d,17+d,52+d,16+d);
    // 紙を巻いた筒の円周に沿って帯を回す
    for(let i=34;i>=0;i--){
      const x=12+i+d,y=43-i/2+d,ring=i===6||i===7||i===29||i===30||i===34;
      const r=i<5?8.5:9.7;
      for(let u=-Math.floor(r);u<=r;u++){
        const v=Math.sqrt(1-(u/r)**2)*9.7;
        for(let j=Math.ceil(y+u*.5-v);j<=y+u*.5+v;j++){
          const b=j-y+u*.5;
          const index=Math.min(6,Math.max(0,Math.floor((b+14)/4)));
          let c=(ring?"EEMMMMM":i<5?"PPRREEM":"PIPRREM")[index];
          if(i>=8&&i<=28){
            if(b<-6&&b>=-8)c="W";
            if(b>=seam&&b<seam+1)c="E";
            if(b>=seam+1&&b<seam+2)c="R";
          }
          dot(c,x+u,j);
        }
      }
    }
    oval("M",12+d,43+d,8.5,9.7,.5);
    oval("E",11+d,43+d,7.65,8.6,.5);
    oval("R",11+d,42+d,6.6,7.8,.5);
    arc("P",1,11+d,43+d,7.1,8,2.35,4.79,.5);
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
return crayon_iso;
},
function(){
const backpack_plain_iso = (() => {
  // リュックサック　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#0e2452", b: "#1646a0", c: "#1077d7",
    d: "#32b9ff", n: "#9afaff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const open=pulse(t,4,22,32,51);
    const swing=Math.sin(t*Math.PI/6)*Math.min(1,5*open,5-5*open);
    // 手前のベルトと隙間が見える奥の肩ひも
    curve("a",7,29,11,48,3,59,16,54,40);
    curve("S",2,32,10,51,4,57,18,54,34);
    curve("a",7,15,21,-1,19,2,36,5,49);
    curve("B",4,15,21,0,18,2,37,5,47);
    line("S",1,6,25,4,29,4,37);
    curve("a",6,17,17,16,2,29,-1,33,12);
    curve("B",3,17,15,16,2,29,-1,33,12);
    line("A",1,20,7,24,5,28,5);
    poly("a",8,25,15,16,28,10,38,9,47,13,53,21,54,45,49,53,30,61,18,60,9,55);
    poly("b",10,26,17,15,31,10,41,11,49,17,51,22,51,46,46,52,26,59,12,52);
    poly("c",11,26,18,16,28,11,39,11,48,16,47,43,27,54,18,50);
    poly("d",12,25,18,16,29,11,37,12,27,16,17,27);
    line("n",2,16,21,22,15,30,12);
    line("b",2,14,28,16,46);
    for(const [x,y] of [[4,39],[48,30]]){
      disk("b","a",x+6,y+12,6.5,3.7,3,-.3);
      disk("c","b",x+6,y,6.4,3.65,12,-.3);
      arc("d",1,x+6,y,5.6,3.1,2.94,5.16,-.3);
    }
    // 正面ポケットとファスナー
    poly("a",21,43,26,38,45,31,50,34,50,48,46,53,29,59,21,55);
    poly("b",22,43,28,38,45,32,49,35,49,47,45,51,28,57,22,54);
    poly("c",24,44,27,40,44,33,48,36,48,47,43,50,30,55,25,53);
    poly("d",23,44,27,39,44,33,48,36,44,39,27,46);
    line("n",2,25,42,31,39,39,36);
    line("a",2,25,48,48,39);
    line("C",1,25,47,47,38);
    ball("BSACW",41,43,2.15,3.42,-.32);
    // 引き手の背後にだけ口が開く
    const start=49-Math.round(22*open);
    const top=x=>Math.round(25-(x-32)*.4+Math.max(0,29-x, x-44)*1.2);
    for(let x=21;x<=51;x++){
      const y=top(x);
      const h=x<start?0:Math.round(5*open*Math.sin(Math.PI*(x-start)/(51-start)));
      rect("K",x,y,1,h+2);
      dot("S",x,y+h+2);
      dot("A",x,y-1);
    }
    const y=top(start),dx=Math.round(swing*2);
    line("a",6,start,y,start+dx,y+7);
    line("A",4,start,y,start+dx,y+6);
    line("W",2,start-1,y,start+dx-1,y+4);
    rect("B",start+dx-1,y+5,2,2);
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
return backpack_plain_iso;
},
function(){
const suitcase_iso = (() => {
  // スーツケース　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    W: "#fffef9", H: "#692125", J: "#af3919", O: "#e45e18", T: "#ff8b19",
    G: "#ffac27", I: "#ffcb63", F: "#fff3ba"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const h=Math.round(3*pulse(t,5,10,41,46)+2*pulse(t,14,19,32,37));
    // 小さな車輪と二段伸縮の持ち手
    for(const [x,y] of [[14,53],[28,57],[50,47]]){
      disk("B","D",x,y-3,4.45,3,4,-.32);
      oval("D",x+1,y+3,4,3.6,-.32);
      ball("DBS",x+2,y+3,2.8,3,-.32);
    }
    for(const [x,y] of [[19,17],[35,9]]){
      rect("D",x-2,y-h,5,18+h);
      rect("S",x-1,y-h,3,18+h);
      rect("A",x-1,y-h,1,14+h);
      rect("B",x-1,y+6,3,1);
    }
    line("D",7,17,19-h,37,9-h);
    line("B",5,17,18-h,37,8-h);
    line("S",2,18,17-h,36,8-h);
    line("A",1,18,17-h,29,11.5-h);
    // 旅行かばんの左側面と金具
    poly("J",9,28,38,13,43,13,54,18,56,21,56,46,52,49,26,60,20,60,9,54);
    poly("O",10,27,38,13,42,13,54,19,22,35,10,30);
    poly("T",13,27,40,14,53,19,25,33,20,33);
    line("H",2,16,30,16,56);
    line("G",1,14,27,41,14,48,17);
    panel("D",9,36,7,8,.5);
    panel("B",10,38,4,5,.5);
    panel("O",23,34,33,26);
    panel("T",24,34,29,24);
    panel("G",25,34,25,3);
    panel("I",27,32,19,2);
    panel("F",28,31.5,12,1);
    panel("O",23,56,31,3);
    panel("J",23,59,31,1);
    line("G",1,25,34,51,21);
    for(const x of [29,35,41,47]){
      const y=37-(x-29)/2;
      line("O",4,x,y,x,y+14);
      line("J",2,x-1,y,x-1,y+14);
      line("G",1,x+1,y,x+1,y+14);
    }
    // 四つの補強板
    poly("B",21,34,30,29,23,42,21,41);
    line("A",2,23,35,27,32);
    poly("D",48,21,53,18,56,20,56,27,52,26);
    poly("D",48,50,56,38,56,46,53,49);
    poly("D",21,50,29,58,25,60,21,60);
    line("B",2,22,53,26,57);
    poly("D",9,28,14,30,14,34,9,33);
    poly("D",9,48,14,51,14,56,9,54);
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
return suitcase_iso;
},
function(){
const desklamp_iso = (() => {
  // 電気スタンド　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", T: "#ff8c22", G: "#ffbd2b", Y: "#fff076",
    F: "#fffbd0", V: "#12482e", N: "#18733a", U: "#39ad32", L: "#91df38"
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
    const aim=pulse(t,5,17,39,52),dx=Math.round(2*aim),dy=Math.round(4*aim);
    const light=pulse(t,14,17,39,43);
    // 円い台座と二段の銀のアーム
    disk("N","D",20,52,18.1,7.75,4);
    arc("V",2,20,54,17.5,7.5,.14,3.02);
    ball("VNUU",20,51,17.45,7.3);
    arc("L",2,20,51,15.6,6.2,3.12,4.81);
    oval("V",21,52,6.4,3.4);
    line("D",10,21,50,7,26,31+dx,8+dy);
    line("B",8,20,50,7,26,31+dx,8+dy);
    line("A",5,19,50,6,25,31+dx,7+dy);
    line("W",2,16,47,6,29);
    line("C",2,7,24,29+dx,7+dy);
    oval("D",7,25,6.5,6.9,-.35);
    ball("BSAAC",8,25,5.45,5.55,-.35);
    line("B",1,6,23,10,26);
    const x=46+dx,y=32+dy;
    // 緑色のかさの奥側と、斜め下を向く開口部
    tube("VVNUUL",32+dx,10+dy,8.5,39+dx,16+dy,9.6);
    arc("V",2,x-8,y-17,8.4,5.45,2.3,5,-.6);
    poly("V",x-17,y-12,x-10,y-18,x-3,y-21,x+8,y-18,x+13,y-12,x+13,y-4,x+5,y+4,x-10,y+12,x-15,y+9,x-17,y+1);
    poly("U",x-16,y-11,x-9,y-17,x-3,y-19,x+7,y-17,x+11,y-11,x-9,y+5,x-14,y+7);
    poly("N",x-14,y-10,x-8,y-15,x-10,y+4,x-14,y+8);
    line("L",4,x-6,y-16,x,y-17,x+5,y-15);
    line("W",2,x-3,y-17,x,y-17);
    oval("V",x,y,15.15,9.2,-.58);
    oval("K",x+1,y+1,13.25,7.4,-.58);
    arc("L",2,x,y,12.1,7,3.38,5.52,-.58);
    oval(light>.28?"T":"S",x+4,y+4,7.2,7.05);
    ball(light>.28?(light>.8?"TGYFF":"TGGYF"):"SACWW",x+5,y+5,6.6,6.45);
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
return desklamp_iso;
},
function(){
const baseballcap_iso = (() => {
  // キャップ帽　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", W: "#fffefd", a: "#143478", b: "#1959be",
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
    const h=Math.round(3*pulse(t,4,11,13,21)-2*pulse(t,20,24,25,31)+pulse(t,30,34,34,39));
    // 縫い合わせたクラウン。天ボタンから放射状に線を入れる。
    disk("b","a",25,31,23.8,12.2,5);
    ball("abbccdd",25,27,23.65,20.45);
    oval("b",25,32,23.55,9.6);
    poly("c",5,31,9,19,19,11,30,11,43,19,47,31,35,36,23,39,10,36);
    curve("b",1,22,9,3,20,6,27,6,35);
    curve("b",2,23,9,12,19,11,31,15,38);
    curve("b",1,24,9,35,17,38,24,34,36);
    curve("b",1,26,10,42,12,45,21,47,28);
    curve("d",3,9,26,11,14,22,10);
    curve("n",2,12,20,15,14,21,11);
    curve("d",3,25,11,34,12,37,17);
    line("n",1,27,12,33,14);
    for(const [x,y] of [[9,27],[23,23],[40,22]]){
      oval("a",x,y,1.3,1.3);
      dot("d",x,y+1);
    }
    arc("a",2,25,30,22.9,11.6,.8,3.03);
    arc("c",1,25,31,22.8,11.6,1.31,2.9);
    ball("abcd",23,8,4.4,3.4);
    line("n",1,21,7,23,7);
    // つばの根元を固定し、前縁へ向けてしならせる
    function brim(c,z,...p){
      poly(c,...p.map((v,i)=>i%2?v+z+h*Math.min(1,Math.max(0,(v-31)/20)):v));
    }
    const edge=[18,41,24,37,37,32,46,30,51,32,58,38,62,44,62,48,59,51,51,53,40,52,23,46];
    for(let i=4;i>=0;i--)brim(i>=3?"a":i?"b":"c",i,...edge);
    brim("b",0,18,41,32,43,45,49,56,50,62,47,60,51,51,54,40,53,23,47);
    brim("d",0,18,41,24,37,38,32,46,31,53,35,44,34,26,41);
    brim("n",0,22,39,31,35,42,32,45,33,30,38);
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
return baseballcap_iso;
},
function(){
const necktie_iso = (() => {
  // ネクタイ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", M: "#9b1136", E: "#cd1737", R: "#fa3745", P: "#ff7371",
    I: "#ffada0"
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
    const sway=Math.round(5*Math.sin(a)+Math.sin(2*a));
    // 結び目の下から剣先へ、しなりを少しずつ増す
    function blade(c,depth,...p){
      const q=[];
      for(let i=0;i<p.length;i+=2){
        const x=p[i],v=p[i+1],u=(v-15)/46;
        q.push(x+sway*u*u+1.5*Math.sin(a)*u-depth,v-.34*(x-31)+depth*.6);
      }
      poly(c,...q);
    }
    const shape=[24,15,38,15,43,49,42,51,31,61,19,51,19,48];
    for(let i=4;i>=0;i--)blade(i===0?"E":"M",i,...shape);
    blade("R",0,25,19,36,19,39,48,31,58,21,50);
    blade("P",0,25,20,30,20,25,40,23,48,21,49);
    blade("I",0,26,23,27,22,26,30,25,33);
    blade("E",0,29,18,32,18,32,33);
    blade("M",0,34,17,37,16,37,29);
    blade("P",0,22,49,30,56,24,53);
    // 上を広く折った逆台形の結び目
    poly("M",14,9,37,1,45,4,46,8,39,18,24,24,17,19,13,14);
    poly("E",15,9,37,1,45,4,44,8,37,16,24,21,15,16);
    poly("R",20,11,44,4,42,9,37,15,26,19);
    poly("P",15,10,36,2,44,4,28,11,24,17);
    line("I",2,18,10,34,4);
    line("P",1,25,13,34,9);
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
return necktie_iso;
},
function(){
const sock_iso = (() => {
  // 靴下　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", S: "#8089a9", A: "#acbad3", C: "#dee8fc", W: "#fffef9"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,3,14,18,30)+.4*pulse(t,29,33,36,45);
    const rise=Math.round(3*f);
    function foot(...p){
      return p.map((v,i)=>i%2?v-Math.round(5*f*Math.min(1,Math.max(0,(p[i-1]-29)/28))):v);
    }
    // かかとからつま先へ編み目の向きを切り替える
    poly("S",...foot(8,12,32,10,32,28,35,31,54,40,61,46,62,52,59,58,51,63,42,62,15,50,6,45,3,39,7,29));
    poly("A",...foot(8,12,32,10,32,28,54,40,60,46,61,52,56,58,44,60,14,48,6,43,4,38,7,30));
    poly("C",...foot(9,14,29,11,31,29,51,39,58,44,60,50,55,55,43,57,17,46,7,40,5,34,9,29));
    poly("W",...foot(10,17,26,16,28,30,35,35,50,40,56,46,51,51,45,53,24,43,19,35,11,30));
    poly("C",5,33,11,30,17,33,22,40,22,46,16,45,7,40);
    line("A",1,9,30,16,32,21,37,23,43);
    line("C",2,26,35,31,38);
    curve("A",1,...foot(43,57,42,44,53,40));
    curve("C",2,...foot(46,53,48,44,55,44));
    line("W",2,...foot(52,43,55,45,56,47));
    // リブのある履き口を広げる
    const y=12-rise,r=14+Math.round(1.5*f);
    disk("C","S",19,y,r,6.4,11+rise,-.23);
    for(let i=-r+1;i<r;i++){
      const v=Math.sqrt(1-(i/r)**2);
      const x=19+i,j=y+Math.round(v*6.45-i*.23);
      const c=i< -r+3||i>8?"A":i<4?"W":"C";
      rect(c,x,j,1,10+rise);
      if(Math.round((i+r)*28/(2*r))%4===0)rect(i>6?"S":c==="W"?"C":"A",x,j+1,1,8+rise);
    }
    oval("W",19,y,r,6.5,-.23);
    oval("S",19,y,r-3.15,4.3,-.23);
    arc("A",2,19,y,r-4,3.4,.34,2.7,-.23);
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
return sock_iso;
},
function(){
const skirt_iso = (() => {
  // スカート　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#292e5a", S: "#5975b5", A: "#91ace1", a: "#181935",
    b: "#32457f", c: "#455fa2"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const phase=Math.round(t*12/54)%12*Math.PI/6;
    // 奥の裾を先に描き、ウエストから手前へひだを開く
    const bottom=i=>46+9*Math.sin(i*Math.PI/8)-.19*(i-4)*7+2.15*Math.sin(phase-i*.88);
    const side=i=>4+7*i+2.3*Math.sin(phase-i*.5);
    poly("a",side(0)+1,bottom(0)-4,15,12,48,8,side(8)-1,bottom(8)-1,34,50,18,51);
    for(let i=0;i<8;i++){
      const x=15+4.25*i,y=13+4*Math.sin(i*Math.PI/8)-(i-4)*.8;
      const u=side(i),v=bottom(i),e=side(i+1),w=bottom(i+1);
      const shine=Math.cos(a-u/9)>.73;
      const main=shine?"c":"b";
      poly("a",x,y,x+5,y-1,e,w,e-1,w+1,u,v+1);
      poly("B",x,y,x+4,y,e,w,u,v);
      poly(main,x+.6,y,x+3.2,y,e-2,w,u,v-1);
      poly(i<4?"c":main,x+.7,y,x+2.2,y,u+2,v-3,u+1,v-1);
      if(i===1||i===2||i===5)line("S",1,x+1,y+1,u+1,v-6);
      line("a",1,x,y+3,u,v);
      if(i%2===0)line("c",1,u+2,v-3,e-3,w-3);
    }
    // 光の当たる帯と内側の縁
    disk("c","B",32,9,17.9,6.6,8,-.21);
    oval("a",32,9,15.6,4.95,-.21);
    arc("b",2,32,12,17.25,6.15,.06,3.05,-.21);
    arc("S",1,32,9,17.1,6.45,.4,3.98,-.21);
    arc("A",1,32,9,16.7,5.94,1.8,3.46,-.21);
    arc("a",1,32,17,17.55,6.46,.08,3.03,-.21);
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
return skirt_iso;
}
]);
