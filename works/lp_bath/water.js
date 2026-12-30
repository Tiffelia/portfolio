/* お湯にエッセンスが溶ける。色は「光を吸う量」で持つので、混ざると濁らず重なる */
function Water(cv,opt){
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches,g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!g||!g.getExtension('EXT_color_buffer_float')){cv.classList.add('off');return{color(){},pour(){}}}
 g.getExtension('OES_texture_float_linear');
 const VS='#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}',H='#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D A,B;uniform vec2 t;uniform float dt,k,asp;uniform vec3 c;uniform vec4 s;',
 sh=(y,x)=>{const h=g.createShader(y);g.shaderSource(h,x);g.compileShader(h);if(!g.getShaderParameter(h,35713))throw g.getShaderInfoLog(h);return h},V=sh(35633,VS),
 P=f=>{const p=g.createProgram();g.attachShader(p,V);g.attachShader(p,sh(35632,H+f));g.bindAttribLocation(p,0,'p');g.linkProgram(p);const L={};return{p,l:n=>n in L?L[n]:L[n]=g.getUniformLocation(p,n)}},
 adv=P('void main(){vec2 v=texture(B,u).xy;o=texture(A,u-dt*v*vec2(1./asp,1.))*k;}'),
 spl=P('void main(){vec2 d=u-s.xy;d.x*=asp;o=texture(A,u)+vec4(c,0.)*exp(-dot(d,d)/s.z);}'),
 frc=P('float D(vec2 q){return dot(texture(B,q).rgb,vec3(.4));}void main(){vec2 v=texture(A,u).xy;float d=D(u);v.y-=dt*k*d;v.x+=dt*.05*sin(u.y*9.+s.x)*d;o=vec4(v,0,1);}'),
 crl=P('void main(){float a=texture(A,u+vec2(t.x,0)).y-texture(A,u-vec2(t.x,0)).y-texture(A,u+vec2(0,t.y)).x+texture(A,u-vec2(0,t.y)).x;o=vec4(a*.5,0,0,1);}'),
 vor=P('void main(){float L=abs(texture(B,u-vec2(t.x,0)).x),R=abs(texture(B,u+vec2(t.x,0)).x),T=abs(texture(B,u+vec2(0,t.y)).x),M=abs(texture(B,u-vec2(0,t.y)).x),C=texture(B,u).x;vec2 f=vec2(T-M,L-R);f/=length(f)+1e-4;o=vec4(texture(A,u).xy+f*C*k*dt,0,1);}'),
 div=P('void main(){float L=texture(A,u-vec2(t.x,0)).x,R=texture(A,u+vec2(t.x,0)).x,T=texture(A,u+vec2(0,t.y)).y,M=texture(A,u-vec2(0,t.y)).y;vec2 C=texture(A,u).xy;if(u.x<t.x)L=-C.x;if(u.x>1.-t.x)R=-C.x;if(u.y<t.y)M=-C.y;if(u.y>1.-t.y)T=-C.y;o=vec4(.5*(R-L+T-M),0,0,1);}'),
 prs=P('void main(){float s4=texture(A,u-vec2(t.x,0)).x+texture(A,u+vec2(t.x,0)).x+texture(A,u+vec2(0,t.y)).x+texture(A,u-vec2(0,t.y)).x;o=vec4((s4-texture(B,u).x)*.25,0,0,1);}'),
 grd=P('void main(){vec2 v=texture(A,u).xy;v-=.5*vec2(texture(B,u+vec2(t.x,0)).x-texture(B,u-vec2(t.x,0)).x,texture(B,u+vec2(0,t.y)).x-texture(B,u-vec2(0,t.y)).x);o=vec4(v,0,1);}'),
 shw=P('float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 d=texture(A,u).rgb;float e=dot(d,vec3(.33));vec2 n=vec2(dot(texture(A,u+vec2(t.x*2.,0)).rgb,vec3(.33))-dot(texture(A,u-vec2(t.x*2.,0)).rgb,vec3(.33)),dot(texture(A,u+vec2(0,t.y*2.)).rgb,vec3(.33))-dot(texture(A,u-vec2(0,t.y*2.)).rgb,vec3(.33)));vec3 w=mix(c,vec3(.985,.98,.965),smoothstep(-.1,1.1,u.y)*.75+.12);float r=u.x*asp+(1.-u.y)*.42;w+=.022*(sin(r*5.+s.x*.12)+sin(r*11.-s.x*.09)*.6)*smoothstep(.0,.9,u.y);vec3 z=w*exp(-d);z+=clamp(dot(n,vec2(-.5,.75)),-.25,.25)*.42*smoothstep(0.,.5,e);o=vec4(z+(h(gl_FragCoord.xy)-.5)*.012,1);}');
 const b=g.createBuffer();g.bindBuffer(34962,b);g.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,5126,false,0,0);
 let asp,sw,shh,dw,dh,vel,dye,pre,dv,cu;const T=(w,h,F,f)=>{const x=g.createTexture();g.bindTexture(3553,x);for(const[k,v]of[[10241,f],[10240,f],[10242,33071],[10243,33071]])g.texParameteri(3553,k,v);g.texImage2D(3553,0,F,w,h,0,6408,5131,null);const y=g.createFramebuffer();g.bindFramebuffer(36160,y);g.framebufferTexture2D(36160,36064,3553,x,0);g.viewport(0,0,w,h);g.clearColor(0,0,0,1);g.clear(16384);return{x,y,w,h}},D=(w,h)=>{let a=T(w,h,34842,9729),z=T(w,h,34842,9729);return{get r(){return a},get w(){return z},s(){[a,z]=[z,a]}}};
 function size(){const r=cv.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,1.5);cv.width=Math.max(2,r.width*q|0);cv.height=Math.max(2,r.height*q|0);const n=cv.width/cv.height;if(vel&&Math.abs(n-asp)<.03)return;asp=n;shh=144;sw=Math.round(144*Math.max(asp,.5));dh=560;dw=Math.round(560*Math.max(asp,.5));vel=D(sw,shh);dye=D(dw,dh);pre=D(sw,shh);dv=T(sw,shh,34842,9728);cu=T(sw,shh,34842,9728)}
 const run=(q,to,a,z,o={})=>{g.useProgram(q.p);g.activeTexture(33984);g.bindTexture(3553,a.x);g.uniform1i(q.l('A'),0);if(z){g.activeTexture(33985);g.bindTexture(3553,z.x);g.uniform1i(q.l('B'),1)}g.uniform1f(q.l('asp'),asp);g.uniform1f(q.l('dt'),o.dt||.016);g.uniform1f(q.l('k'),o.k??1);g.uniform2f(q.l('t'),1/a.w,1/a.h);if(o.c)g.uniform3fv(q.l('c'),o.c);if(o.s)g.uniform4fv(q.l('s'),o.s);g.bindFramebuffer(36160,to?to.y:null);g.viewport(0,0,to?to.w:cv.width,to?to.h:cv.height);g.drawArrays(4,0,3)};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),abs=h=>rgb(h).map(v=>-Math.log(Math.max(v,.04)));
 let ink=abs(opt.ink),gr=rgb(opt.ground),gt=gr,tm=0,burst=0,it=18,av=.016;
 const add=(x,y,fx,fy,r,d)=>{run(spl,vel.w,vel.r,0,{c:[fx,fy,0],s:[x,y,r,0]});vel.s();if(d){run(spl,dye.w,dye.r,0,{c:ink.map(v=>v*d),s:[x,y,r,0]});dye.s()}};
 function step(dt){tm+=dt;const e=opt.from(),x=e[0]+Math.sin(tm*.37)*.035,w=burst>0?1.9:1;burst-=dt;
  add(x,e[1],Math.sin(tm*1.3)*.012,-.03*w,.00055*w,.085*w*(dt/.016)*(.75+.25*Math.sin(tm*.9)));
  run(crl,cu,vel.r);run(vor,vel.w,vel.r,cu,{dt,k:9});vel.s();run(frc,vel.w,vel.r,dye.r,{dt,k:.42,s:[tm*.4,0,0,0]});vel.s();run(div,dv,vel.r);
  for(let i=0;i<it;i++){run(prs,pre.w,pre.r,dv);pre.s()}run(grd,vel.w,vel.r,pre.r);vel.s();
  run(adv,vel.w,vel.r,vel.r,{dt,k:.9965});vel.s();run(adv,dye.w,dye.r,vel.r,{dt,k:1-.17*dt});dye.s();gr=gr.map((v,i)=>v+(gt[i]-v)*.03)}
 const draw=()=>run(shw,null,dye.r,0,{c:gr,s:[tm,0,0,0]});
 size();for(let i=0;i<(still?420:110);i++)step(.022);draw();
 let on=true,last=0,id=0;const loop=n=>{id=0;if(!on)return;const dt=Math.min(.03,(n-last)/1000||.016);last=n;av+=(dt-av)*.03;it=av>.026?9:18;step(dt);draw();id=requestAnimationFrame(loop)},go=()=>{if(!still&&on&&!id)id=requestAnimationFrame(loop)};
 new IntersectionObserver(e=>{on=e[0].isIntersecting&&!document.hidden;go()}).observe(cv);document.addEventListener('visibilitychange',()=>{on=!document.hidden;go()});
 let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{size();if(still)for(let i=0;i<200;i++)step(.022);draw()},150)});
 let px,py;const mv=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;if(px!=null&&x>0&&x<1&&y>0&&y<1){const a=(x-px)*asp,b=y-py;if(a*a+b*b<.09&&!still)add(x,y,Math.max(-.5,Math.min(.5,a*5)),Math.max(-.5,Math.min(.5,b*5)),.0016,.035)}px=x;py=y};
 opt.area.addEventListener('pointermove',mv,{passive:true});opt.area.addEventListener('pointerleave',()=>px=null);
 return{color(i,gd){ink=abs(i);gt=rgb(gd);burst=2.2;if(still){gr=gt;for(let k=0;k<2;k++){run(adv,dye.w,dye.r,vel.r,{dt:0,k:0});dye.s()}for(let k=0;k<420;k++)step(.022);draw()}},pour(){burst=2.5}}
}
