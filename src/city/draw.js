// The renderer: one sun with real shadows, a sky for every hour, and a few thousand small shapes.
import { world, KERB, SIGNS } from './world.js';

/* hour, sun, ambient, sky top, sky middle, sky bottom, how much of night it is */
const SKY = [
  [0, [.30, .38, .56], [.40, .47, .64], [.035, .115, .20], [.075, .27, .34], [.045, .17, .22], 1],
  [5.0, [.30, .38, .56], [.40, .47, .64], [.035, .115, .20], [.09, .27, .36], [.06, .18, .24], 1],
  [6.3, [.86, .50, .30], [.56, .53, .64], [.29, .43, .66], [.93, .66, .55], [.98, .80, .62], .55],
  [7.6, [.74, .60, .42], [.60, .64, .70], [.36, .66, .84], [.72, .87, .92], [.97, .91, .80], .08],
  [10, [.68, .63, .53], [.62, .67, .72], [.30, .66, .86], [.62, .85, .93], [.86, .94, .95], 0],
  [13, [.66, .64, .58], [.62, .68, .74], [.27, .62, .85], [.60, .84, .93], [.84, .93, .95], 0],
  [16.4, [.78, .62, .38], [.60, .61, .66], [.36, .62, .80], [.84, .85, .80], [.98, .86, .66], 0],
  [17.9, [.88, .48, .27], [.52, .48, .60], [.30, .34, .60], [.93, .55, .45], [.98, .72, .48], .5],
  [18.8, [.42, .36, .50], [.42, .42, .60], [.10, .17, .36], [.40, .32, .48], [.62, .40, .44], .92],
  [19.8, [.30, .38, .56], [.40, .47, .64], [.055, .185, .27], [.115, .355, .40], [.06, .205, .24], 1],
  [24, [.30, .38, .56], [.40, .47, .64], [.035, .115, .20], [.075, .27, .34], [.045, .17, .22], 1]];
const STORM = [0, [.20, .24, .28], [.55, .62, .69], [.19, .27, .33], [.40, .50, .56], [.50, .60, .63], .5];
export function skyAt(h, rain = 0) {
  h = ((h % 24) + 24) % 24; let i = 0; while (SKY[i + 1][0] <= h && i < SKY.length - 2) i++; const a = SKY[i], b = SKY[i + 1], t = (h - a[0]) / (b[0] - a[0]), m = (x, y, k) => (x.map ? x.map((v, j) => v + (y[j] - v) * k) : x + (y - x) * k);
  const s = a.slice(1).map((x, j) => m(m(x, b[j + 1], t), STORM[j + 1], rain)), up = Math.sin((h - 6) / 12.4 * Math.PI), az = Math.cos((h - 6) / 12.4 * Math.PI), day = h > 5.9 && h < 18.5;
  const v = day ? [az * .75 + .12, Math.max(.30, up * 1.05), .62] : [-.42, .92, .60], l = Math.hypot(...v); return { sun: s[0], amb: s[1], top: s[2], mid: s[3], bot: s[4], night: s[5], dir: v.map((x) => x / l) };
}
export const css = (c) => `rgb(${c.map((v) => Math.round(Math.min(1, v) * 255)).join(' ')})`;

const HEAD = '#version 300 es\nprecision highp float;precision highp int;';
const POP = `uniform float I;const float B=${KERB};float pop(float d){if(d<=0.)return 1.;float t=clamp((I-d)/.62,0.,1.);if(t<=0.)return 0.;t-=1.;return 1.+t*t*(2.5*t+1.5);}`;
const VMESH = `${HEAD}layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;layout(location=3)in vec4 a;uniform mat4 M,K;uniform vec4 G[16];${POP}
out vec3 P,N,Q;out vec4 S;out vec2 U;flat out float E;
void main(){vec3 q=p;float s=pop(a.w);int gi=int(a.z+.5);vec4 g=G[gi];float b=gi==1?.816:B;if(q.y>B-.001||a.z>.5)q.y=b+(q.y-b)*g.y*s+g.x;if(s<=.001||g.y<.01)q=vec3(0,-90,0);P=q;N=n;Q=c.rgb;E=c.a;U=a.xy;S=K*vec4(q+n*.022,1);gl_Position=M*vec4(q,1);}`;
const VINST = `${HEAD}layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 o;layout(location=3)in vec4 s;layout(location=4)in vec4 c;layout(location=5)in float d;uniform mat4 M,K;uniform float T;${POP}
out vec3 P,N,Q;out vec4 S;out vec2 U;flat out float E;
void main(){float k=pop(d);vec3 q=p*s.xyz*max(k,0.),m=normalize(n/max(s.xyz,vec3(1e-4)));float cs=cos(s.w),sn=sin(s.w);q=vec3(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs);m=vec3(m.x*cs+m.z*sn,m.y,-m.x*sn+m.z*cs);vec3 w=o;w.y=B+(o.y-B)*(k<=0.?0.:k);w+=q;if(c.a>.45&&c.a<.55){float h=max(0.,w.y-.2);w.x+=sin(T*1.3+o.x*2.1+o.z)*.035*h;w.z+=sin(T*1.1+o.z*2.7)*.025*h;}
if(k<=.001)w=vec3(0,-90,0);P=w;N=m;Q=c.rgb;E=c.a;U=vec2(0);S=K*vec4(w+m*.022,1);gl_Position=M*vec4(w,1);}`;
const FS = `${HEAD}precision highp sampler2DShadow;const float ROW=${(1 / SIGNS.length).toFixed(6)};in vec3 P,N,Q;in vec4 S;in vec2 U;flat in float E;out vec4 o;
uniform vec3 SD,SC,AM,SK;uniform float NT,T,RN,HR,EN;uniform vec4 AD;uniform vec2 AW;uniform sampler2D LM,AT;uniform sampler2DShadow SM;const float B=${KERB};
float seg(vec2 p,vec2 b,float w){float h=clamp(dot(p,b)/dot(b,b),0.,1.);return smoothstep(w+.012,w-.012,length(p-b*h));}
vec3 ad(vec2 u,float k,float id,float w){if(k<1.){vec3 c=vec3(.09,.17,.21);float b=step(abs(u.y-.30),.035)*step(abs(u.x-.5),.36);c=mix(c,vec3(.24,.36,.42),b);c=mix(c,vec3(1.,.82,.36),b*step(u.x,.14+.72*k));for(int i=0;i<5;i++){float x=.18+.16*float(i),h=.10+.26*fract(sin(float(i)*7.3+floor(k*9.+id)*3.1)*43.7);c=mix(c,i==int(mod(k*11.,5.))?vec3(.56,.82,.71):vec3(.28,.45,.55),step(abs(u.x-x),.05)*step(.44,u.y)*step(u.y,.44+h));}return c;}
 vec2 q=(u-vec2(.5,.60))*vec2(1.33,1.);float a=atan(q.y,q.x);vec3 A=w<.5?vec3(1.,.82,.36):w<1.5?vec3(.52,.76,.92):w<2.5?vec3(.55,.86,.73):vec3(.96,.86,.70),Z=w<.5?vec3(1.,.70,.24):w<1.5?vec3(.42,.68,.87):w<2.5?vec3(.44,.78,.64):vec3(.91,.77,.57);vec3 c=mix(A,Z,step(.5,fract(a*2.228+T*.12)));vec2 p=(u-vec2(.5,.62))*vec2(1.33,1.);
 if(w<.5){vec2 m=mat2(.91,.41,-.41,.91)*p;float e=length(m/vec2(.25,.19));c=mix(c,vec3(.95,.45,.16),smoothstep(1.03,.97,e));c=mix(c,vec3(1.,.66,.25),smoothstep(1.,.5,length((m-vec2(-.06,.05))/vec2(.13,.08))));vec2 lf=(u-vec2(.60,.87))*vec2(1.33,1.);c=mix(c,vec3(.24,.56,.33),smoothstep(1.05,.95,length(lf*mat2(.8,-.6,.6,.8)/vec2(.13,.045))));}
 else if(w<1.5){vec2 m=p-vec2(0.,-.02);c=mix(c,vec3(.30,.22,.20),step(abs(m.x),.010)*step(-.24,m.y)*step(m.y,.05));float r=length(m/vec2(.31,.27)),sc=.028*abs(sin(m.x*20.3));float on=smoothstep(1.02,.98,r)*step(sc,m.y);vec3 k=mix(vec3(.90,.32,.24),vec3(1.,.93,.82),step(.5,fract(m.x/(.02+.31*sqrt(max(.01,1.-m.y*m.y/.073)))*1.5+.25)));c=mix(c,k,on);}
 else if(w<2.5){vec2 m=mat2(.94,.34,-.34,.94)*(p-vec2(.03,.05));float e=abs(m.x)/.17+abs(m.y+max(0.,-m.y)*-.28)/.21;float tl=smoothstep(.014,.006,abs(p.x-.03+.05*sin(p.y*26.+T*2.)+p.y*.2+.04))*step(p.y,-.10)*step(-.33,p.y);c=mix(c,vec3(.55,.20,.35),tl);vec3 k=m.x*m.y>0.?vec3(.91,.33,.26):vec3(1.,.80,.30);c=mix(c,k,smoothstep(1.03,.97,e));}
 else{vec2 m=p-vec2(0.,-.04);float h=smoothstep(-.20,.12,m.y),wd=.10+.045*h;float cup=step(abs(m.x),wd)*step(-.20,m.y)*step(m.y,.10);c=mix(c,mix(vec3(.62,.66,.69),vec3(.90,.92,.93),smoothstep(wd,-wd*.2,abs(m.x-.03))),cup);float f=length((m-vec2(0.,.10))/vec2(.145,.055));c=mix(c,vec3(.98,.93,.84),smoothstep(1.04,.96,f));for(int i=-1;i<2;i++){float x=float(i)*.07;c=mix(c,vec3(1.),.75*smoothstep(.013,.006,abs(m.x-x-.014*sin(m.y*34.-T*3.)))*step(.17,m.y)*step(m.y,.27));}}
 float bd=step(u.y,.27),row=w<.5?12.:13.+w;c=mix(c,w<.5?vec3(.70,.23,.14):w<1.5?vec3(.12,.36,.53):w<2.5?vec3(.08,.44,.35):vec3(.42,.25,.14),bd);if(u.y<.27){vec4 x=textureLod(AT,vec2(u.x,(1.-u.y/.27)*-ROW+1.-row*ROW),1.);c=mix(c,x.rgb,x.a);}return c;}
void main(){vec3 n=normalize(N),c=Q;float e=E;vec4 L=texture(LM,(P.xz+n.xz*.10+1.)/16.);float gnd=step(P.y,B+.03)*step(.5,n.y);
 float nl=max(dot(n,SD),0.),sh=0.;vec3 s=S.xyz*.5+.5;vec2 t=vec2(1./2048.);if(nl>0.){sh=texture(SM,s+vec3(-.4,-1.1,0)*t.xyx*vec3(1,1,0))+texture(SM,s+vec3(1.1,-.4,0)*t.xyx*vec3(1,1,0))+texture(SM,s+vec3(.4,1.1,0)*t.xyx*vec3(1,1,0))+texture(SM,s+vec3(-1.1,.4,0)*t.xyx*vec3(1,1,0));sh*=.25;}
 float ao=mix(mix(.74,1.,smoothstep(0.,.55,P.y)),L.r,gnd);vec3 am=mix(AM*vec3(.70,.68,.74),AM,n.y*.5+.5)*(n.x>.5?.86:1.);
 vec3 li=SC*nl*sh*1.28+am*ao;float lamp=L.g*NT*exp(-max(P.y-B,0.)*1.5);li+=vec3(1.,.70,.34)*lamp*(gnd>.5?.85:.62);
 vec3 col=c*li;
 if(RN>.01&&P.y<B+.03&&n.y>.5){float pd=smoothstep(.52,.60,L.b*.6+.4*sin(P.x*3.1)*sin(P.z*2.7)+.25);col=mix(col*mix(1.,.72,RN),SK*.95,RN*(.16+.42*pd));col+=vec3(1.,.72,.36)*L.g*RN*.22;}
 if(e>0.&&e<1.&&!(e>.45&&e<.55)){float on=smoothstep(e-.02,e+.02,NT*.86);vec3 g=mix(c*li*.9,SK,.28+.16*n.z);vec3 w=mix(vec3(1.,.80,.45),vec3(1.,.90,.66),fract(e*37.));col=mix(g,w,on);}
 else if(e>1.5&&e<2.5){vec4 x=texture(AT,U);vec3 k=mix(c,x.rgb,x.a);col=k*li+k*NT*.55;}
 else if(e>2.5&&e<3.5)col=c*(.55+.55*NT);
 else if(e>3.5&&e<4.2){float r=length(P.xz-vec2(7.95,7.75));float w=sin(r*38.-T*3.4)*.5+.5;col=mix(c*li,SK,.35)+.10*w*smoothstep(.6,.1,r);}
 else if(e>4.2&&e<4.8){vec2 f=abs(fract(P.xz*vec2(9.5,7.))-.5);col=mix(col,SK,.22);col*=.88+.12*step(.07,.5-max(f.x,f.y));}
 else if(e>4.8&&e<5.5){vec2 q=U-.5;float r=length(q);vec3 k=mix(vec3(.15,.25,.29),vec3(1.,.98,.92),smoothstep(.475,.455,r));float a=atan(q.x,q.y);float tk=smoothstep(.035,.02,abs(fract(a*1.90986+.5)-.5))*step(.36,r)*step(r,.43);k=mix(k,vec3(.15,.25,.29),tk);float h=HR*.523599,m=fract(HR)*6.283185;k=mix(k,vec3(.10,.16,.19),max(seg(q,vec2(sin(h),cos(h))*.22,.034),seg(q,vec2(sin(m),cos(m))*.35,.022)));if(r>.475)k=c;col=k*max(li,vec3(NT*.95));}
 else if(e>5.5&&e<7.5){float id=e-6.;float k=id<.5?AD.x:AD.y;vec3 a=ad(U,k,id,id<.5?AW.x:AW.y);float fl=id<.5?AD.z:AD.w;col=a*(li*.55+.62)+fl*.6;}
 else if(e>19.){float k=e-20.,on=smoothstep(k-.012,k+.012,EN),f=smoothstep(.05,0.,abs(EN-k-.02))*step(.03,EN)*step(EN,.999);vec3 w=fract(k*7.3)<.55?vec3(1.,.84,.45):fract(k*7.3)<.8?vec3(.56,.93,.78):vec3(.60,.86,1.);col=mix(mix(c*li,SK,.20)*.82,w,on);col+=vec3(.5)*f;}
 else if(e>7.5)col=mix(col,c,.55);
 o=vec4(col,1);}`;
const VSH = VMESH.replace(/void main\(\)[\s\S]*$/, (m) => m), FSH = `${HEAD}out vec4 o;void main(){o=vec4(1);}`;
const VSKY = `${HEAD}void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.99999,1);}`;
const FSKY = `${HEAD}uniform vec2 R;uniform vec3 A,H,Z;uniform float NT,T,D;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){float v=gl_FragCoord.y/R.y;vec3 c=mix(Z,H,smoothstep(0.,.45,v));c=mix(c,A,smoothstep(.42,1.,v));vec2 g=floor(gl_FragCoord.xy/(2.*D));float k=h(g);c+=step(.9984,k)*NT*smoothstep(.45,.8,v)*(.35+.4*sin(T*1.7+k*4e3));c+=(h(gl_FragCoord.xy)-.5)*.008;o=vec4(c,1);}`;
const VDISC = `${HEAD}layout(location=0)in vec3 o;layout(location=1)in vec4 s;layout(location=2)in vec4 c;uniform mat4 M;out vec2 U;out vec4 C;flat out float K;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;U=q;C=c;K=s.w;vec2 w=q*s.xy;float a=cos(s.z),b=sin(s.z);gl_Position=M*vec4(o+vec3(w.x*a+w.y*b,0,-w.x*b+w.y*a),1);gl_Position.z-=.0004;}`;
const FDISC = `${HEAD}in vec2 U;in vec4 C;flat in float K;out vec4 o;void main(){float r=length(U);float a=K<.5?smoothstep(1.,.15,r):smoothstep(1.,.93,r)*smoothstep(.70,.86,r);o=C*a;}`;
const VGLOW = `${HEAD}layout(location=0)in vec4 p;layout(location=1)in vec4 c;uniform mat4 M;uniform float Z;out vec4 C;void main(){C=c;gl_Position=M*vec4(p.xyz,1);gl_Position.z-=.004;gl_PointSize=max(1.,p.w*Z);}`;
const FGLOW = `${HEAD}in vec4 C;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,2.2)+smoothstep(.22,.12,r)*.8;o=C*min(a,1.4);}`;
const VRAIN = `${HEAD}uniform mat4 M;uniform vec3 O,X;uniform float T,W;out float A;float h(float n){return fract(sin(n*91.7)*47453.5);}void main(){float i=float(gl_InstanceID);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);float y=mod(h(i)*7.-T*8.5,7.);vec3 p=vec3(O.x+(h(i+.31)-.5)*W,y,O.z+(h(i+.77)-.5)*W);p+=X*(q.x-.5)*.011;p.y+=q.y*.26;A=q.y;gl_Position=M*vec4(p,1);}`;
const FRAIN = `${HEAD}in float A;uniform float RN;out vec4 o;void main(){o=vec4(vec3(.86,.93,.97)*.5,.0)*A*RN;}`;

/* small shapes everything else is made of */
function shapes() {
  const box = [], F = [[[0, 0, 1], [1, 0, 0]], [[1, 0, 0], [0, 0, -1]], [[0, 0, -1], [-1, 0, 0]], [[-1, 0, 0], [0, 0, 1]]], put = (a, p, n) => a.push(...p, ...n);
  for (const [n, r] of F) { const c = (s, y) => [n[0] * .5 + r[0] * s, y, n[2] * .5 + r[2] * s]; for (const [s, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 0], [.5, 1], [-.5, 1]]) put(box, c(s, y), n); } for (const [x, z] of [[-.5, .5], [.5, .5], [.5, -.5], [-.5, .5], [.5, -.5], [-.5, -.5]]) put(box, [x, 1, z], [0, 1, 0]);
  const ball = [], t = (1 + Math.sqrt(5)) / 2, nm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nm); let T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map((f) => f.map((i) => P[i]));
  for (let k = 0; k < 2; k++) T = T.flatMap(([a, b, c]) => { const m = (p, q) => nm([p[0] + q[0], p[1] + q[1], p[2] + q[2]]), d = m(a, b), e = m(b, c), f = m(c, a); return [[a, d, f], [b, e, d], [c, f, e], [d, e, f]]; }); for (const f of T) for (const v of f) put(ball, v, v);
  const lathe = (R, n) => { const a = []; for (let i = 0; i < n; i++) { const p = i / n * 6.28319, q = (i + 1) / n * 6.28319; for (let j = 0; j < R.length - 1; j++) { const [r0, y0] = R[j], [r1, y1] = R[j + 1], ny = (r0 - r1) / Math.max(.001, Math.hypot(r0 - r1, y1 - y0)), nr = Math.sqrt(1 - ny * ny), v = (u, r, y) => put(a, [Math.cos(u) * r, y, Math.sin(u) * r], [Math.cos(u) * nr, ny, Math.sin(u) * nr]); v(q, r0, y0); v(p, r0, y0); v(p, r1, y1); v(q, r0, y0); v(p, r1, y1); v(q, r1, y1); } } return a; };
  return { box: new Float32Array(box), ball: new Float32Array(ball), cyl: new Float32Array(lathe([[1, 0], [1, 1], [0, 1.0001]], 12)), bod: new Float32Array(lathe([[1, 0], [.96, .35], [.62, .85], [.30, 1], [0, 1.001]], 10)) };
}

export async function renderer(view, { soft, still }) {
  const canvas = soft ? document.createElement('canvas') : view, flat = soft && view.getContext('2d'), gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: soft || still }); if (!gl) return null;
  const pc = gl.getExtension('KHR_parallel_shader_compile'), rest = (ms) => new Promise((r) => setTimeout(r, ms)), progs = {};
  for (const [k, v, f] of [['mesh', VMESH, FS], ['inst', VINST, FS], ['sm', VSH, FSH], ['si', VINST, FSH], ['sky', VSKY, FSKY], ['disc', VDISC, FDISC], ['glow', VGLOW, FGLOW], ['rain', VRAIN, FRAIN]]) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); p['s' + t] = o; } gl.linkProgram(p); progs[k] = p; }
  await rest(0); const W = world(), S = shapes(); await rest(0);
  for (const p of Object.values(progs)) { if (pc) while (!gl.getProgramParameter(p, pc.COMPLETION_STATUS_KHR)) await rest(12); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]), gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER])); return null; } p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; p.u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } }
  const buf = (d, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, u); return b; }, at = (i, n, st, o, div = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st * 4, o * 4); if (div) gl.vertexAttribDivisor(i, div); };
  const vm = gl.createVertexArray(); gl.bindVertexArray(vm); buf(W.mesh); at(0, 3, 14, 0); at(1, 3, 14, 3); at(2, 4, 14, 6); at(3, 4, 14, 10); const nv = W.mesh.length / 14;
  // instances: fixed ones first, then room for the ones that move
  const batch = (kind, cap) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(S[kind]); at(0, 3, 6, 0); at(1, 3, 6, 3); const fix = W.inst[kind] || [], a = new Float32Array(fix.length + cap * 12); a.set(fix); const b = buf(a, gl.DYNAMIC_DRAW); at(2, 3, 12, 0, 1); at(3, 4, 12, 3, 1); at(4, 4, 12, 7, 1); at(5, 1, 12, 11, 1); return { v, b, a, fix: fix.length, n: fix.length, verts: S[kind].length / 6 }; };
  const BT = { box: batch('box', 2300), ball: batch('ball', 720), cyl: batch('cyl', 260), bod: batch('bod', 220) };
  const loose = (floats, cap, set) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const a = new Float32Array(cap * floats), b = buf(a, gl.DYNAMIC_DRAW); set(); return { v, b, a, n: 0, f: floats }; };
  const DI = loose(11, 400, () => { at(0, 3, 11, 0, 1); at(1, 4, 11, 3, 1); at(2, 4, 11, 7, 1); }), GL = loose(8, 3600, () => { at(0, 4, 8, 0); at(1, 4, 8, 4); }), none = gl.createVertexArray();
  // written straight into the buffers, so nothing is left behind for the garbage collector
  const twelve = (B, x, y, z, sx, sy, sz, r, c, e) => { const a = B.a; let n = B.n; if (n + 12 > a.length) return; a[n++] = x; a[n++] = y; a[n++] = z; a[n++] = sx; a[n++] = sy; a[n++] = sz; a[n++] = r; a[n++] = c[0]; a[n++] = c[1]; a[n++] = c[2]; a[n++] = e; a[n++] = 0; B.n = n; };
  const put = { box: (x, y, z, sx, sy, sz, r, c, e = 0) => twelve(BT.box, x, y, z, sx, sy, sz, r, c, e), ball: (x, y, z, sx, sy, sz, c, e = 0) => twelve(BT.ball, x, y, z, sx, sy, sz, 0, c, e), cyl: (x, y, z, rx, h, rz, c, e = 0) => twelve(BT.cyl, x, y, z, rx, h, rz, 0, c, e), bod: (x, y, z, r, h, c) => twelve(BT.bod, x, y, z, r, h, r, 0, c, 0),
    disc(x, y, z, sx, sz, r, c, al, ring = 0) { const a = DI.a; let n = DI.n; if (n + 11 > a.length) return; a[n++] = x; a[n++] = y; a[n++] = z; a[n++] = sx; a[n++] = sz; a[n++] = r; a[n++] = ring; a[n++] = c[0]; a[n++] = c[1]; a[n++] = c[2]; a[n++] = al; DI.n = n; },
    glow(x, y, z, s, c, al = 0) { const a = GL.a; let n = GL.n; if (n + 8 > a.length) return; a[n++] = x; a[n++] = y; a[n++] = z; a[n++] = s; a[n++] = c[0]; a[n++] = c[1]; a[n++] = c[2]; a[n++] = al; GL.n = n; } };
  const tex = (unit, w, h, d, mip) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); d.getContext ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (mip) gl.generateMipmap(gl.TEXTURE_2D); };
  tex(0, W.mapN, W.mapN, W.map); { const c = document.createElement('canvas'); c.width = 512; c.height = SIGNS.length * 154; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; // the five employers' signs carry their real logos
    const pics = await Promise.all(SIGNS.map(([, , , , p]) => p && new Promise((ok) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = document.body.dataset.base + 'logos/' + p + '.webp'; })));
    SIGNS.forEach(([t, col, bg, kn], i) => { const m = pics[i], y = i * 154; if (m && !t) { const w = 480, h = w * m.height / m.width; x.drawImage(m, 16, y + (154 - h) / 2, w, h); return; } x.font = kn ? '700 118px BalooKn' : m ? '800 100px Baloo' : '800 124px Baloo'; x.fillStyle = col; if (m) { const w = Math.min(356, x.measureText(t).width), l = (512 - w - 138) / 2; x.drawImage(m, l, y + 10, 134, 134); x.fillText(t, l + 140 + w / 2, y + 88, w); } else x.fillText(t, 256, y + (kn ? 80 : 88), 500); }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); tex(1, 0, 0, c, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  const SZ = 2048; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ); for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const M = new Float32Array(16), K = new Float32Array(16), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let shKey = '', dpr = 1, cw = 1, ch = 1;
  const basis = (m, r, u, f, t, sx, sy, sz, ox, oy) => { for (let i = 0; i < 3; i++) { m[i * 4] = r[i] * sx; m[i * 4 + 1] = u[i] * sy; m[i * 4 + 2] = -f[i] * sz; m[i * 4 + 3] = 0; } m[12] = -dot(r, t) * sx + ox; m[13] = -dot(u, t) * sy + oy; m[14] = dot(f, t) * sz; m[15] = 1; };
  let right = [1, 0, 0], upv = [0, 1, 0];
  return {
    put, glows: W.glows, canvas, begin() { for (const b of Object.values(BT)) b.n = b.fix; DI.n = GL.n = 0; },
    size(w, h, d) { dpr = d; cw = w; ch = h; const a = Math.max(2, Math.round(w * d)), b = Math.max(2, Math.round(h * d)); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; if (flat) { view.width = a; view.height = b; } } },
    // where a point in the city lands on the screen, in CSS pixels
    screen(x, y, z) { return [(M[0] * x + M[4] * y + M[8] * z + M[12] + 1) / 2 * cw, (1 - (M[1] * x + M[5] * y + M[9] * z + M[13])) / 2 * ch]; },
    camera(c) { const a = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180, f = [Math.cos(p) * Math.sin(a), Math.sin(p), Math.cos(p) * Math.cos(a)]; right = [Math.cos(a), 0, -Math.sin(a)]; upv = [-Math.sin(p) * Math.sin(a), Math.cos(p), -Math.sin(p) * Math.cos(a)]; basis(M, right, upv, f, c.t, c.zoom * 2 / cw, c.zoom * 2 / ch, 1 / 30, c.ax * 2 / cw - 1, 1 - c.ay * 2 / ch); },
    draw(s) {
      const L = s.light, u = (p) => p.u, D = L.dir; for (const b of [...Object.values(BT), DI, GL]) { const from = b.fix || 0; if (b.n > from) { gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.bufferSubData(gl.ARRAY_BUFFER, from * 4, b.a, from, b.n - from); } }
      const l = Math.hypot(D[2], D[0]), r = [D[2] / l, 0, -D[0] / l], up = [D[1] * r[2] - D[2] * r[1], D[2] * r[0] - D[0] * r[2], D[0] * r[1] - D[1] * r[0]]; basis(K, r, up, D, [7, 1.2, 7], 1 / 11.4, 1 / 9.6, 1 / 16, 0, 0);
      const common = (p) => { gl.uniformMatrix4fv(u(p).M, false, M); if (u(p).K) gl.uniformMatrix4fv(u(p).K, false, K); if (u(p).G) gl.uniform4fv(u(p).G, s.groups); if (u(p).I) gl.uniform1f(u(p).I, s.intro); if (u(p).T) gl.uniform1f(u(p).T, s.T % 1000); };
      const key = [...D.map((v) => v.toFixed(3)), s.intro < 4 ? s.intro : 9, ...[...s.groups].map((v) => v.toFixed(3))].join();
      if (key !== shKey) { shKey = key; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3);
        const sm = progs.sm, si = progs.si; gl.useProgram(sm); common(sm); gl.uniformMatrix4fv(u(sm).M, false, K); gl.bindVertexArray(vm); gl.drawArrays(gl.TRIANGLES, 0, nv); gl.useProgram(si); common(si); gl.uniformMatrix4fv(u(si).M, false, K); for (const b of [BT.ball, BT.box]) { gl.bindVertexArray(b.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, b.verts, b.fix / 12); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
      const lit = (p) => { gl.useProgram(p); common(p); const q = u(p); gl.uniform3fv(q.SD, D); gl.uniform3fv(q.SC, L.sun); gl.uniform3fv(q.AM, L.amb); gl.uniform3fv(q.SK, L.mid); gl.uniform1f(q.NT, L.night); gl.uniform1f(q.RN, s.rain); gl.uniform1f(q.HR, s.hour % 12); gl.uniform1f(q.EN, s.en); gl.uniform4fv(q.AD, s.ads); gl.uniform2fv(q.AW, s.brand); gl.uniform1i(q.LM, 0); gl.uniform1i(q.AT, 1); gl.uniform1i(q.SM, 2); };
      lit(progs.mesh); gl.bindVertexArray(vm); gl.drawArrays(gl.TRIANGLES, 0, nv); lit(progs.inst); for (const b of Object.values(BT)) if (b.n) { gl.bindVertexArray(b.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, b.verts, b.n / 12); }
      { const p = progs.sky; gl.useProgram(p); gl.uniform2f(u(p).R, canvas.width, canvas.height); gl.uniform3fv(u(p).A, L.top); gl.uniform3fv(u(p).H, L.mid); gl.uniform3fv(u(p).Z, L.bot); gl.uniform1f(u(p).NT, L.night * (1 - s.rain)); gl.uniform1f(u(p).T, s.T % 1000); gl.uniform1f(u(p).D, dpr); gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      if (DI.n) { gl.useProgram(progs.disc); common(progs.disc); gl.bindVertexArray(DI.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, DI.n / 11); }
      if (s.rain > .01) { const p = progs.rain; gl.useProgram(p); common(p); gl.uniform3fv(u(p).O, s.cam.t); gl.uniform3fv(u(p).X, right); gl.uniform1f(u(p).W, 9); gl.uniform1f(u(p).RN, s.rain); gl.bindVertexArray(none); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 900); }
      if (GL.n) { gl.useProgram(progs.glow); common(progs.glow); gl.uniform1f(u(progs.glow).Z, s.cam.zoom * dpr); gl.bindVertexArray(GL.v); gl.drawArrays(gl.POINTS, 0, GL.n / 8); }
      gl.depthMask(true); gl.disable(gl.BLEND); if (flat) flat.drawImage(canvas, 0, 0);
    },
  };
}
// 'gpu', 'soft' (drawn by the processor) or null
export function probe() { const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return null; const i = gl.getExtension('WEBGL_debug_renderer_info'), s = /swiftshader|llvmpipe|software|basic render/i.test(i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''); gl.getExtension('WEBGL_lose_context')?.loseContext(); return s ? 'soft' : 'gpu'; }
