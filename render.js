const solid = document.getElementById('solid');
const freeze = document.getElementById('pause'),
  wire = document.getElementById('wire');
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
let paused = reduced,
  mode = 0,
  drag = null,
  stamp = 0,
  clockTime = 0,
  px = 0,
  py = 0,
  vx = 0,
  vy = 0;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function initSolid() {
  const gl = solid.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) throw Error('WebGL 2 unavailable');
  const program = gl.createProgram();
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 precision highp float;
 layout(location=0) in vec3 vertex;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 attributes;
 uniform vec3 rotation;
 out vec3 N,P,obj;
 out vec2 attr;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 model(vec3 v){
   v.yz=turn(rotation.x)*v.yz;
   v.xz=turn(rotation.y)*v.xz;
   v.xy=turn(rotation.z)*v.xy;
   return v;
 }
 void main(){
  P=model(vertex); N=model(normal);obj=vertex;
  attr=attributes;
  float scale=1.-P.z*.035;
  gl_Position=vec4(P.xy*.234,-P.z*.144,scale);
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
 precision highp float;
 in vec3 N,P,obj;
 in vec2 attr;
 uniform float phase;
 uniform float gridMix;
 uniform int mode;
 uniform bool edgePass;
 out vec4 color;
 vec3 spectrum(float t){
  vec3 a=vec3(.035,.96,1.),b=vec3(.045,.22,1.),c=vec3(.47,.066,1.);
  vec3 d=vec3(1.,.12,.56),e=vec3(1.,.48,.105);
  vec3 rgb=mix(a,b,smoothstep(.02,.33,t));
  rgb=mix(rgb,c,smoothstep(.29,.55,t));
  rgb=mix(rgb,d,smoothstep(.53,.79,t));
  rgb=mix(rgb,e,smoothstep(.74,1.,t));
  return rgb;
 }
 float strip(float x,float width){return exp(-abs(x)/width);}
 void main(){
   vec3 n=normalize(N);
   vec3 view=normalize(vec3(0.,0.,28.57)-P);
   vec3 r=reflect(-view,n);
   float nv=max(0.,dot(n,view)),f=pow(1.-nv,3.);
   float ao=attr.x;
   float theta=.47+.078*P.x-.083*P.y+.04*P.z+.12*r.x-.095*r.y+.12*sin(phase+.65*P.x);
   vec3 pigment=spectrum(theta);
   if(mode==1||edgePass){
    color=vec4(edgePass?(.16+pigment*1.07)*(.74+nv*.24):vec3(.012,.021,.037)+pigment*.045,1.);
    return;
   }
   float side=dot(r,normalize(vec3(-.6,.87,.52)));
   float angle=dot(r,normalize(vec3(.93,.6,.35)));
   float key=max(0.,dot(n,normalize(vec3(-.32,.72,1.))));
   float panel=.13+.63*pow(key,1.7)+.45*pow(abs(side),3.);
   float sweep=r.x*.4+r.y*.8+.135*P.y+.1*P.x+.065*sin(phase*2.);
   float gloss=.34*strip(sweep-.3,.155)+.55*strip(sweep+.69,.07)+.30*strip(angle-.32,.18);
   float light=.21*strip(sweep-.28,.040)+.36*strip(sweep+.76,.023)+.29*strip(angle-.7,.04);
   float shadow=1.-.74*smoothstep(.29,.48,sweep)*(1.-smoothstep(.48,.68,sweep));
   vec3 metallic=pigment*(panel+gloss)*shadow*1.14;
   metallic+=light*mix(pigment,vec3(1.),.58)+vec3(.025,.026,.065);
   metallic+=f*(.32+pigment*.42);
   metallic+=attr.y*(.09+pow(abs(r.y),6.)*.8+pow(abs(r.x),12.)*.7)*mix(pigment,vec3(1),.64);
   metallic*=.10+.90*ao;
   metallic+=.018*(fract(sin(dot(gl_FragCoord.xy,vec2(9.123,89.32)))*3581.)-.5);
   color=vec4(mix(metallic,pigment*.045,gridMix),1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const { data, triangles, lines } = trefoil();
  const buffer = (kind, arr) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, arr, gl.STATIC_DRAW);
    return b;
  };
  buffer(gl.ARRAY_BUFFER, data);
  const body = buffer(gl.ELEMENT_ARRAY_BUFFER, triangles),
    grid = buffer(gl.ELEMENT_ARRAY_BUFFER, lines);
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 2 : 3, gl.FLOAT, false, 32, i * 12);
  }
  gl.enable(gl.DEPTH_TEST);
  const gridMix = gl.getUniformLocation(program, 'gridMix');
  const [rot, phase, view, pass] = ['rotation', 'phase', 'mode', 'edgePass'].map((k) =>
    gl.getUniformLocation(program, k),
  );
  return (x, y, z, t) => {
    gl.viewport(0, 0, solid.width, solid.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(rot, x, y, z);
    gl.uniform1f(phase, t);
    gl.uniform1i(view, mode);
    const blend = clamp((travel - 0.19) * 2.45, 0, 1);
    gl.uniform1f(gridMix, blend);
    gl.uniform1i(pass, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, body);
    if (mode || blend) {
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 3);
    }
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_INT, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    if (mode || blend) {
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, mode ? 1 : blend);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.uniform1i(pass, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid);
      gl.drawElements(gl.LINES, lines.length, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
    }
  };
}
let travel = 0,
  render;
try {
  render = initSolid();
} catch (e) {
  console.warn(e);
  document.body.classList.add('fallback');
}
function paint() {
  if (!render) return;
  const t = clockTime + 1.72;
  render(
    px + 0.29 * Math.cos(0.58 * t) + travel * 0.72,
    py - 0.36 * Math.cos(0.68 * t) - travel * 0.82,
    -0.19 + 0.17 * t + travel * 1.6,
    t * 0.75,
  );
}
function togglePause(stop) {
  paused = stop;
  document.body.classList.toggle('paused', paused);
  freeze.title = paused ? 'Play rotation' : 'Pause rotation';
  freeze.setAttribute('aria-label', freeze.title);
  if (stop) {
    vx = 0;
    vy = 0;
  }
}
function reset() {
  vx = vy = px = py = clockTime = 0;
  paint();
}
freeze.onclick = () => togglePause(!paused);
wire.onclick = () => {
  mode = 1 - mode;
  wire.setAttribute('aria-pressed', String(!!mode));
  paint();
};
solid.onpointerdown = (e) => {
  if (e.button !== 0 || drag) return;
  solid.setPointerCapture(e.pointerId);
  vx = vy = 0;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
};
solid.onpointermove = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const scale = 4.2 / solid.clientWidth,
    dt = Math.max(e.timeStamp - drag.t, 8) * 0.001;
  const dx = (e.clientX - drag.x) * scale,
    dy = (e.clientY - drag.y) * scale;
  px += dy;
  py -= dx;
  vx = clamp(dy / dt, -3, 3);
  vy = clamp(-dx / dt, -3, 3);
  drag.x = e.clientX;
  drag.y = e.clientY;
  drag.t = e.timeStamp;
  paint();
};
solid.onlostpointercapture = (e) => {
  if (drag && drag.id === e.pointerId) {
    if (paused || e.timeStamp - drag.t > 90) vx = vy = 0;
    drag = null;
  }
};
solid.ondblclick = reset;
solid.onkeydown = (e) => {
  const offsets = {
    ArrowRight: [0, -0.13],
    ArrowLeft: [0, 0.13],
    ArrowUp: [-0.13, 0],
    ArrowDown: [0.13, 0],
  };
  if (e.key === ' ') {
    e.preventDefault();
    togglePause(!paused);
  }
  if (e.key === 'Home') {
    e.preventDefault();
    reset();
  }
  if (offsets[e.key]) {
    e.preventDefault();
    px += offsets[e.key][0];
    py += offsets[e.key][1];
    paint();
  }
};
const sizeObserver = new ResizeObserver(() => {
  if (!solid.clientWidth) return;
  const pixels = Math.min(1900, Math.ceil(solid.clientWidth * Math.max(1.5, devicePixelRatio)));
  solid.width = solid.height = pixels;
  paint();
});
sizeObserver.observe(solid);
togglePause(paused);
let drawingFrame = null;
function setSolidVisible(visible) {
  if (!render) return;
  if (!visible) {
    cancelAnimationFrame(drawingFrame);
    drawingFrame = null;
  } else if (drawingFrame === null) {
    drawingFrame = requestAnimationFrame(frame);
  }
}
function frame(now) {
  const dt = clamp((now - stamp) / 1000, 0, 0.06);
  stamp = now;
  if (!paused && !drag && !document.hidden && solid.clientWidth) {
    clockTime += dt;
    px += vx * dt;
    py += vy * dt;
    vx *= Math.exp(-dt * 5);
    vy *= Math.exp(-dt * 5);
    paint();
  }
  drawingFrame = requestAnimationFrame(frame);
}
setSolidVisible(true);
