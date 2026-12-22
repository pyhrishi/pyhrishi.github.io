// The wet start straight. One fullscreen triangle, one fragment shader, no libraries.
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

const FS = `#version 300 es
precision highp float;
uniform vec2 R;uniform float T,HZ,W,GY,GS;uniform float L[5];uniform sampler2D N;uniform float A;
out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
const float F=.95;
vec3 sky(vec2 q){ // q = (azimuth, elevation) in screen slopes
 float v=max(q.y,0.);
 vec3 c=mix(vec3(.80,.60,.47),vec3(.47,.54,.66),smoothstep(0.,.16,v));
 c=mix(c,vec3(.17,.235,.345),smoothstep(.08,.62,v));
 float cl=fb(vec2(q.x*2.2+4.,v*9.+q.x*.6));
 c=mix(c,vec3(.62,.50,.50),smoothstep(.45,.85,cl)*.5*smoothstep(.5,.02,v));
 c=mix(c,vec3(.23,.27,.36),smoothstep(.5,.9,fb(vec2(q.x*1.3-3.,v*5.+7.)))*.55*smoothstep(.02,.3,v));
 float r1=.052+.062*fb(vec2(q.x*2.4+9.,1.))-.012,r2=.012+.05*fb(vec2(q.x*4.3+2.,5.));
 c=mix(c,vec3(.29,.33,.42),smoothstep(.003,-.003,v-r1));
 c=mix(c,vec3(.125,.15,.195),smoothstep(.003,-.003,v-r2));
 return c;}
vec3 lamps(vec2 q,float a,float b,float g){ // light seen in direction q, blurred by a,b
 vec3 s=vec3(0);
 for(int i=0;i<5;i++){vec2 d=q-vec2((float(i)-2.)*GS,GY);
  float e=exp(-(d.x*d.x)/(a*a)-(d.y*d.y)/(b*b));s+=L[i]*e*g*vec3(1.,.075,.035);}
 return s;}
float floodl(vec2 q,float w,float b){float s=0.;
 for(int i=0;i<5;i++){float z=9.+float(i)*float(i)*5.+float(i)*4.;float x=4.6/z*F,y=1.5/z*F;
  vec2 d=vec2(abs(q.x)-x,q.y-y);float k=w*(.35+4./z);s+=exp(-d.x*d.x/(k*k)-d.y*d.y/(k*k*b*b))*(.3+3./z);}
 return s;}
void main(){
 vec2 p=(gl_FragCoord.xy-vec2(R.x*.5,R.y*HZ))/R.y;
 vec3 c;
 if(p.y>0.){
  c=sky(p);
  c+=vec3(1.,.9,.74)*floodl(p,.012,1.)*1.1+vec3(.9,.72,.5)*floodl(p,.055,1.)*.16;
  // gantry: beam and five housings
  float hs=0.,yy=p.y-GY;
  float beam=step(abs(p.x),R.x)*smoothstep(.0016,0.,abs(yy-GS*.60)-GS*.075);
  c=mix(c,vec3(.055,.065,.085),beam);
  for(int i=0;i<5;i++){vec2 d=vec2(p.x-(float(i)-2.)*GS,yy);
   vec2 b=abs(d-vec2(0,GS*.05))-vec2(GS*.385,GS*.50);float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-GS*.05;
   float hm=smoothstep(.0016,0.,sd);hs=max(hs,hm);c=mix(c,vec3(.05,.058,.075)+vec3(.05,.004,.002)*L[i],hm);
   float r=length(d)/(GS*.31);
   vec2 g=fract(d/(GS*.31)*5.5)-.5;float led=smoothstep(.46,.2,length(g));
   vec3 lit=mix(vec3(.62,.02,.01),vec3(1.,.20,.11),led)+vec3(.55,.32,.25)*exp(-r*r*2.6)*led;
   c=mix(c,mix(vec3(.10,.035,.04)+led*vec3(.05,.01,.01),lit,L[i]),smoothstep(1.03,.97,r));
  }
  c+=(lamps(p,GS*.62,GS*.62,.20)*(1.-.75*hs)+lamps(p,GS*1.7,GS*1.5,.042)*(1.-.8*hs))*(1.-.7*beam);
 }else{
  float t=1./max(-p.y,.0015);vec2 G=vec2(p.x*t,F*t);
  float px=t*t/R.y; // footprint of a pixel along Z
  float near=exp(-px*9.);
  float grain=(mix(vn(G*vec2(300.,190.)),h1(gl_FragCoord.xy),.45)-.5)*near;
  float agg=fb(G*vec2(9.,6.))-.5;
  float tone=.5+.34*agg*smoothstep(.0,.35,-p.y)+.36*grain;
  vec3 al=mix(vec3(.050,.058,.071),vec3(.158,.172,.192),clamp(tone,0.,1.));
  // rubbered-in line
  float rub=smoothstep(.26,.05,abs(abs(G.x+.05*sin(G.y*.35))-.62));al*=1.-.42*rub;
  // edges: white line, then garnet and blue kerbs, then grass
  float ed=abs(G.x)-W,aa=t*1.6/R.y;
  float ln=smoothstep(aa,-aa,abs(ed+.10)-.045);
  float worn=smoothstep(.22,.55,fb(G*vec2(7.,4.))+.18);
  al=mix(al,vec3(.80,.82,.82),ln*worn);
  float kb=smoothstep(-aa,aa,ed)*smoothstep(aa,-aa,ed-.42);
  float st=smoothstep(-.06,.06,sin(G.y*2.6))*exp(-px*.6)+.5*(1.-exp(-px*.6));
  al=mix(al,mix(vec3(.03,.13,.46),vec3(.46,.02,.09),st),kb);
  float gr=smoothstep(-aa,aa,ed-.42);
  vec3 gc=mix(vec3(.060,.088,.068),vec3(.105,.135,.095),fb(G*vec2(3.,2.2))*exp(-px*2.));gc=mix(gc,vec3(.115,.128,.150),smoothstep(.10,.0,-p.y));al=mix(al,gc,gr);
  // name, painted on the road
  vec2 uv=vec2(.5+G.x/(2.*W*.86),0.);float zf=F/.078,zn=F/A;
  float yy=(-p.y-.078)/(A-.078);uv.y=yy;
  float ink=0.;
  if(uv.x>0.&&uv.x<1.&&yy>0.&&yy<1.){ink=texture(N,uv).r;}
  float wear=smoothstep(.20,.46,fb(G*vec2(11.,8.)+3.)+.12)*(1.-.16*step(.35,grain*2.));
  al=mix(al,vec3(.86,.88,.88),ink*wear);
  // water
  float wet=smoothstep(.40,.62,fb(G*vec2(.95,.42)+vec2(3.7,1.2)));
  wet=max(wet,.55*rub*smoothstep(.35,.6,fb(G*vec2(.7,.3)+9.)));
  {vec2 e=(G-vec2(.12,4.75))/vec2(1.35,.95);wet=max(wet,smoothstep(1.15,.35,length(e)+.55*(fb(G*vec2(1.7,1.1))-.5)));}
  wet*=1.-gr;
  vec2 nr=vec2(vn(G*vec2(26.,17.))-.5,vn(G*vec2(26.,17.)+31.)-.5)*.10*near;
  vec2 rp=vec2(0);
  {vec2 g=G*2.6;vec2 id=floor(g);float k=h1(id),ph=fract(T*.55+k*7.);vec2 ce=.5+.22*vec2(h1(id+3.)-.5,h1(id+9.)-.5);
   vec2 d=fract(g)-ce;float r=length(d);float w=sin((r-ph*.30)*70.)*smoothstep(.055,0.,abs(r-ph*.30))*(1.-ph)*step(.45,k);
   rp=d/(r+.001)*w*.055*exp(-px*7.);}
  vec2 n=mix(nr,nr*.10+rp+.006*vec2(vn(G*3.+T*.3)-.5,vn(G*3.-T*.25)-.5),wet);
  vec3 D=normalize(vec3(p,F));
  vec3 r=reflect(D,normalize(vec3(n.x,1.,n.y)));
  vec2 q=r.xy/max(r.z,.05);
  float cs=clamp(-D.y,0.,1.);float fr=.035+.965*pow(1.-cs,5.);
  float rf=mix(.16*fr+.012,.92*fr+.10,wet)*(1.-.93*gr);
  // shift for the finite distance of the gantry
  vec2 ql=q;ql.y=q.y+.02;
  vec3 S=mix(vec3(.37,.42,.52)*(1.-.35*smoothstep(.0,.5,q.y)),sky(q),wet);
  vec3 lt=mix(lamps(ql,GS*.9,GS*4.,.42),lamps(ql,GS*.30,GS*.42,3.4)+lamps(ql,GS*.5,GS*2.6,.42),wet);
  lt+=vec3(1.,.88,.7)*mix(floodl(q,.05,5.)*.35,floodl(q,.016,3.)*.9,wet);
  vec3 amb=vec3(.62,.70,.84);
  float redw=0.;for(int i=0;i<5;i++)redw+=L[i];
  c=al*(amb*(1.-.5*wet*(1.-ink*.55))+vec3(1.,.10,.05)*redw*.05*exp(-abs(G.x)*.35))+S*rf+lt*(rf*2.0+.05*(1.-gr*.7));
  c=mix(c,vec3(.135,.158,.205),smoothstep(.03,.0,-p.y)*.8*(1.-smoothstep(W+.6,W-.2,abs(G.x))));
 }
 float vg=smoothstep(1.25,.25,length((gl_FragCoord.xy/R-.5)*vec2(1.05,1.)));
 c*=mix(.72,1.,vg);
 c=1.-exp(-c*1.55);c=pow(c,vec3(.94));
 c+=(h1(gl_FragCoord.xy+fract(T))-.5)*.012;
 o=vec4(c,1);
}`;

export function paintName(font) {
  const c = document.createElement('canvas');
  const k = Math.min(1, Math.max(.5, innerWidth * Math.min(devicePixelRatio || 1, 2) / 1600));
  c.width = Math.round(2048 * k); c.height = Math.round(1024 * k);
  const x = c.getContext('2d', { willReadFrequently: false });
  x.scale(k, k);
  x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 1024);
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  // A road texture row covers more ground the further away it is, so the far line gets less height.
  const line = (txt, stretch, top, h, wd) => {
    x.font = `900 ${stretch} 300px ${font}`;
    const m = x.measureText(txt), cap = 208;
    x.save(); x.translate(1024 - wd / 2, top + h); x.scale(wd / m.width, h / cap); x.fillText(txt, 0, 0); x.restore();
  };
  line('HRISHIKESH', 'condensed', 24, 300, 1990);
  line('SARODE', 'expanded', 424, 560, 1990);
  return c;
}

const ATTRS = { antialias: false, alpha: false, powerPreference: 'low-power' };
// 'gpu', 'soft' (WebGL drawn by the CPU) or null
export function probe(canvas) {
  const gl = canvas.getContext('webgl2', ATTRS);
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '') ? 'soft' : 'gpu';
}
const rest = (ms = 0) => new Promise((r) => setTimeout(r, ms));

export async function createTrack(canvas, nameCanvas, opts) {
  const gl = canvas.getContext('webgl2', ATTRS);
  let still = opts.still || opts.soft;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  const fs = sh(gl.FRAGMENT_SHADER, FS);
  gl.attachShader(pr, fs); gl.linkProgram(pr);
  // Compiling can take a while on phones. Let the page breathe instead of waiting for it.
  const pc = gl.getExtension('KHR_parallel_shader_compile');
  if (pc) while (!gl.getProgramParameter(pr, pc.COMPLETION_STATUS_KHR)) await rest(16);
  await rest();
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return null; }
  gl.useProgram(pr);
  gl.bindVertexArray(gl.createVertexArray());
  const u = (n) => gl.getUniformLocation(pr, n);
  const U = { R: u('R'), T: u('T'), HZ: u('HZ'), W: u('W'), GY: u('GY'), GS: u('GS'), L: u('L'), A: u('A') };
  const tx = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nameCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  await rest();
  const af = gl.getExtension('EXT_texture_filter_anisotropic');
  if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

  const lamps = new Float32Array(5), show = new Float32Array(5);
  let scale = 1; const layout = opts.layout; let t0 = performance.now(), slow = 0, raf = 0, on = false, last = 0;

  function size() {
    const r = canvas.getBoundingClientRect();
    const d = (still ? (opts.still || window.__poster ? Math.min(devicePixelRatio || 1, 2) : .55) : Math.min(devicePixelRatio || 1, 2)) * scale;
    const cap = Math.sqrt(Math.min(1, 1500000 / (r.width * r.height * d * d)));
    const w = Math.max(2, Math.round(r.width * d * cap)), h = Math.max(2, Math.round(r.height * d * cap));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw(now) {
    const g = layout(canvas.width / canvas.height);
    for (let i = 0; i < 5; i++) show[i] = still ? lamps[i] : (lamps[i] ? Math.min(1, show[i] + .34) : 0);
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, still ? 1.7 : (now - t0) / 1000);
    gl.uniform1f(U.HZ, g.horizon); gl.uniform1f(U.W, g.half);
    gl.uniform1f(U.GY, g.lampY); gl.uniform1f(U.GS, g.gap); gl.uniform1f(U.A, g.nameEnd);
    gl.uniform1fv(U.L, show);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    raf = 0;
    if (!on) return;
    const dt = now - last; last = now;
    // If the phone can't keep up, render fewer pixels before dropping frames.
    if (dt > 34 && dt < 400) { if (++slow > 12) { slow = 0; if (scale > .5) { scale *= .8; size(); } else { still = true; on = false; show.set(lamps); return draw(now); } } } else if (slow) slow--;
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  let queued = 0;
  const once = () => { if (!on && !queued) queued = requestAnimationFrame((t) => { queued = 0; draw(t); }); };
  size(); once();
  return {
    get still() { return still; },
    set(i, v) { lamps[i] = v; if (still || !on) { show[i] = v; once(); } },
    all(v) { lamps.fill(v); if (v === 0) show.fill(0); if (still || !on) { show.fill(v); once(); } },
    resize() { const w = canvas.width, h = canvas.height; size(); if (w !== canvas.width || h !== canvas.height) draw(performance.now()); else once(); },
    run(v) { if (still || v === on) return; on = v; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
  };
}
