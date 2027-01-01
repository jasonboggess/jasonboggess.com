const solid = document.getElementById('solid');
const freeze = document.getElementById('pause'),
  wire = document.getElementById('wire');
let reduced = viewing.reduced;
let paused = reduced,
  mode = 1,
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
  function shader(type, src, destination = program) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(destination, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
 precision highp float;
 layout(location=0) in vec3 vertex;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 attributes;
 layout(location=3) in vec4 section;
 layout(location=4) in vec3 origin;
 layout(location=5) in vec3 watchPoint;
 layout(location=6) in vec3 watchNormal;
 layout(location=7) in vec3 teamPoint;
 layout(location=8) in vec3 teamNormal;
 uniform vec2 weights;
 uniform vec3 rotation;
 uniform float phase;
 uniform float morph;
 uniform int profileWidth;
 uniform sampler2D route;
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
  float base=1.-weights.x-weights.y;
  obj=vertex*base+watchPoint*weights.x+teamPoint*weights.y;
  // Open up the bands as they change shape, keeping the paths visible in silhouette.
  float arc=4.*(base*weights.x+base*weights.y+weights.x*weights.y);
  obj*=1.+.27*arc;
  obj.x+=arc*(attributes.x-1.)*.52;
  obj.z+=arc*(1.-attributes.x)*.55;
  P=model(obj);
  N=model(normal*base+watchNormal*weights.x+teamNormal*weights.y)+vec3(.0001);
  attr=attributes;
  if(morph > .0001){
    // Each row of the real beveled mesh follows a point and tangent of the new contour.
    vec4 track=texelFetch(route,ivec2(gl_VertexID/profileWidth,0),0);
    vec3 side=vec3(track.zw,0.);
    vec3 up=vec3(0.,0.,1.);
    vec3 center=vec3(track.xy,0.);
    float u=float(gl_VertexID/profileWidth)/float(textureSize(route,0).x);
    float t=smoothstep(0.,1.,morph+.052*sin(6.283185*u)*sin(3.141593*morph));
    float stretch=sin(t*3.141593);
    vec3 dest=center+.052*(section.x*side+section.y*up);
    P=mix(model(origin)+(P-model(origin))*exp(-2.6*t),dest,t);
    P.z+=stretch*sin(u*18.84956)*.84;
    N=normalize(mix(N,section.z*side+section.w*up,t)+.0001);
  }
  float scale=1.-P.z*.035;
  float floatAmount=1.-smoothstep(0.,.55,morph);
  P.y+=floatAmount*.09*sin(phase);
  scale+=floatAmount*.022*cos(phase);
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

 uniform float morph;
 uniform vec2 weights;
 uniform vec3 accent;
 uniform int mode;
 uniform bool edgePass;
 out vec4 color;
 vec3 spectrum(float t){
   // Keep the two neon hues separate, even where the strokes meet.
   vec3 azure=mix(vec3(.012,.245,1.),vec3(.025,.69,1.),smoothstep(.01,.42,t));
   vec3 ember=mix(vec3(1.,.365,.012),vec3(1.,.126,.006),smoothstep(.56,.97,t));
   return mix(azure,ember,step(.5,t));
 }
 float strip(float x,float width){return exp(-abs(x)/width);}
 void main(){
   vec3 n=normalize(N);
   vec3 view=normalize(vec3(0.,0.,28.57)-P);
   vec3 r=reflect(-view,n);
   float nv=max(0.,dot(n,view)),f=pow(1.-nv,3.);
   float ao=1.;
   float dial=weights.x*step(1.5,attr.x)*(1.-smoothstep(1.83,2.18,abs(obj.y)));
   float glyph=weights.x*(1.-step(.5,abs(attr.x-1.)));
   float tint=.045*obj.x+.047*obj.y+.052*sin(phase+.5*obj.x);
   float theta=attr.x<.5?clamp(.31+tint,.02,.46):clamp(.69+tint,.54,.98);
   theta=mix(theta,abs(attr.x-1.)<.5?.77:.21-.044*obj.y,weights.x);
   theta=mix(theta,attr.x<.5?.70-.055*obj.y:.18-.05*obj.y,weights.y);
   vec3 pigment=mix(spectrum(theta),accent,smoothstep(.15,1.,morph));
   if(mode==1||edgePass){
    float glint=pow(.5+.5*cos(1.45*P.x+.95*P.y-1.7*phase),8.);
    float face=abs(dot(n,view));
    vec3 ink=pigment*(.98+.35*face+.38*glint)+.24*glint;
    ink+=.09*pow(1.-face,3.);
    vec3 body=vec3(.002,.006,.014)+pigment*(.092+.17*(1.-face)+.15*glint+.42*glyph);
    ink=mix(ink,body,.88*dial);
    vec2 axis=attr.x<.5?vec2(0.,.7):vec2(attr.x<1.5?-2.42:2.42,-.82);
    ink=mix(ink,body,weights.y*(1.-smoothstep(.02,.12,distance(obj.xz,axis))));
    color=vec4(edgePass?ink:body,1.);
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
   metallic=mix(metallic,accent+.19,smoothstep(.69,1.,morph)*.8);
   metallic+=.018*(fract(sin(dot(gl_FragCoord.xy,vec2(9.123,89.32)))*3581.)-.5);
   color=vec4(metallic,1.);
 }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const { data, triangles, lines, centers, profile, count, width, watch, team } = monogram();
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
  buffer(gl.ARRAY_BUFFER, profile);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);
  buffer(gl.ARRAY_BUFFER, centers);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 3, gl.FLOAT, false, 0, 0);
  for (const [slot, pose] of [
    [5, watch],
    [7, team],
  ]) {
    buffer(gl.ARRAY_BUFFER, pose);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(slot + i);
      gl.vertexAttribPointer(slot + i, 3, gl.FLOAT, false, 24, 12 * i);
    }
  }
  const weights = gl.getUniformLocation(program, 'weights');
  gl.uniform1i(gl.getUniformLocation(program, 'profileWidth'), width);
  const morph = gl.getUniformLocation(program, 'morph'),
    accent = gl.getUniformLocation(program, 'accent');
  const route = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, route);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, count, 1, 0, gl.RGBA, gl.FLOAT, null);
  let lastTarget;
  gl.enable(gl.DEPTH_TEST);

  const [rot, phase, view, pass] = ['rotation', 'phase', 'mode', 'edgePass'].map((k) =>
    gl.getUniformLocation(program, k),
  );
  // Bloom the actual antialiased edges. Sample a mip chain on the GPU so the
  // halo follows every rotation and scroll transition without a CPU readback.
  const bloom = gl.createProgram();
  shader(
    gl.VERTEX_SHADER,
    `#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,
    bloom,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `#version 300 es
    precision highp float;
    uniform sampler2D image;
    uniform float radius;
    in vec2 uv;
    out vec4 color;
    void main(){
      vec3 nearLight=textureLod(image,uv,radius).rgb;
      vec3 midLight=textureLod(image,uv,radius+1.8).rgb;
      vec3 farLight=textureLod(image,uv,radius+3.6).rgb;
      vec3 light=.67*nearLight+.59*midLight+.68*farLight;
      float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
      light*=smoothstep(0.,.075,border);
      color=vec4(light,max(light.r,max(light.g,light.b)));
    }`,
    bloom,
  );
  gl.linkProgram(bloom);
  if (!gl.getProgramParameter(bloom, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(bloom));
  gl.useProgram(bloom);
  gl.uniform1i(gl.getUniformLocation(bloom, 'image'), 1);
  const radius = gl.getUniformLocation(bloom, 'radius');
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(program);
  let bloomSize = 0;
  function glow() {
    gl.activeTexture(gl.TEXTURE1);
    gl.useProgram(bloom);
    const size = solid.width;
    if (bloomSize !== size) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.uniform1f(radius, Math.max(1.35, Math.log2(size / 195)));
      bloomSize = size;
    }
    gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, size, size);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(program);
  }
  return (x, y, z, t) => {
    gl.viewport(0, 0, solid.width, solid.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(rot, x, y, z);
    gl.uniform1f(phase, t);
    gl.uniform1i(view, mode);
    gl.uniform2f(weights, watchWeight, teamWeight);
    if (target && lastTarget !== target) {
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, count, 1, gl.RGBA, gl.FLOAT, target.sample(count));
      gl.uniform3fv(accent, target.rgb);
      lastTarget = target;
    }
    gl.uniform1f(morph, travel);

    gl.uniform1i(pass, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, body);
    if (mode) {
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2, 3);
    }
    gl.drawElements(gl.TRIANGLES, triangles.length, gl.UNSIGNED_INT, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    if (mode) {
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, 1);
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.uniform1i(pass, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid);
      gl.drawElements(gl.LINES, lines.length, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
      glow();
    }
  };
}
let target = null,
  spin = 0,
  watchWeight = 0,
  teamWeight = 0,
  travel = 0,
  render;
function prepareRenderer() {
  if (viewing.static || render || document.body.classList.contains('fallback')) return;
  try {
    render = initSolid();
  } catch (e) {
    console.warn(e);
    document.body.classList.add('fallback');
  }
}
prepareRenderer();
function paint() {
  if (!render || viewing.static) return;
  // Drift around a legible three-quarter view, then fold into the scroll path.
  const t = clockTime;
  const settle =
    reduced || paused || spin !== 0 || watchWeight || teamWeight ? 0 : Math.exp(-3.6 * t);
  const amplitude = 1 - 0.74 * teamWeight;
  render(
    px + amplitude * (0.22 + 0.15 * Math.sin(0.84 * t)) + 0.24 * spin - 0.4 * settle,
    py + amplitude * (-0.24 + 0.19 * Math.sin(0.68 * t)) - 0.31 * spin - 1.24 * settle,
    amplitude * (0.05 + 0.052 * Math.sin(0.62 * t)) +
      0.12 * spin +
      0.33 * settle -
      0.24 * watchWeight,
    0.8 * t + 1.4,
  );
}
function togglePause(stop) {
  paused = stop || reduced;
  syncAnimation();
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
  syncAnimation();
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
    syncAnimation();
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
const homeScene = solid.parentElement;
const sizeObserver = new ResizeObserver(() => {
  if (viewing.static || !homeScene.clientWidth) return;
  const pixels = Math.min(1900, Math.ceil(homeScene.clientWidth * Math.max(1.4, devicePixelRatio)));
  if (solid.width === pixels && solid.height === pixels) return;
  solid.width = solid.height = pixels;
  paint();
});
let drawingFrame = null;
let modelVisible = false;
function syncAnimation() {
  const run =
    render &&
    modelVisible &&
    !paused &&
    !drag &&
    !document.hidden &&
    !document.getElementById('topics').open &&
    !viewing.static;
  if (!run && drawingFrame !== null) {
    cancelAnimationFrame(drawingFrame);
    drawingFrame = null;
  } else if (run && drawingFrame === null) {
    stamp = performance.now();
    drawingFrame = requestAnimationFrame(frame);
  }
}
function setSolidVisible(visible) {
  modelVisible = visible;
  syncAnimation();
}
function frame(now) {
  const dt = clamp((now - stamp) / 1000, 0, 0.06);
  stamp = now;
  clockTime += dt;
  px = (px + vx * dt) * Math.exp(-dt * 1.9);
  py = (py + vy * dt) * Math.exp(-dt * 1.9);
  vx *= Math.exp(-dt * 5);
  vy *= Math.exp(-dt * 5);
  paint();
  drawingFrame = requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', syncAnimation);
sizeObserver.observe(homeScene);
togglePause(paused);
