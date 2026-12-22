// WebGL2 scene for the Creation of Adam hero.
// Everything (sketch, spark, burn, cursor reveal, scroll exit) radiates from
// the gap between the two fingers, so that point is the origin throughout.

const IMAGE_ASPECT = 2000 / 907;
const GAP = [0.3785, 0.45];
const TRAIL = 20; // slot 0 follows the cursor, the rest fade behind it

// Seconds after the textures are ready.
export const SPARK_AT = 3.0; // light jumps the gap between the fingers, then the burn starts
export const BURNT_AT = 5.6; // the paint has finished burning in
const TOUCH_AT = 0.45; // scroll progress where the fingertips meet
const BURN_AWAY_AT = 0.58; // and where the painting starts to burn off the page
/** Brightness of the electric arc at a given second; its sound uses the same values. */
export const sparkFlicker = (t) => {
  const step = Math.floor(t * 22);
  const random = Math.abs(Math.sin(step * 127.1) * 43758.5453) % 1;
  return 0.4 + 0.6 * random;
};
export const INTRO_LENGTH = 6.8;
export const UI_REVEAL_AT = 5.2;

const VERT = `#version 300 es
in vec2 p;
out vec2 vUv;
void main() { vUv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uPaint, uLines, uPlate, uLayers;
uniform vec2 uAdam, uGod; // how far each figure is moved from its painted place
uniform vec2 uRes, uOrigin, uSpan, uGapScreen, uMouse;
uniform float uTime, uSketch, uSpark, uBurn, uExit, uDim, uZoomed;
uniform vec3 uTrail[${TRAIL}];

const vec3 BG = vec3(.102, .098, .090);
const vec3 CREAM = vec3(1., .93, .80);
const vec3 EMBER = vec3(.95, .42, .20);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 17.7)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.; a *= .5; } return v; }

float capsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  return 1. - smoothstep(r * .4, r, length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)));
}
// Rough depth: the two figures and their arms stand in front of the plaster.
float depth(vec2 q) {
  vec2 p = vec2(q.x * ${IMAGE_ASPECT.toFixed(4)}, q.y);
  float d = capsule(p, vec2(.22, .45), vec2(.30, .85), .42);
  d = max(d, capsule(p, vec2(.40, .52), vec2(.80, .44), .16));
  d = max(d, capsule(p, vec2(.88, .45), vec2(1.22, .38), .16));
  return max(d, capsule(p, vec2(1.35, .35), vec2(1.95, .50), .55));
}

// Broken filaments, like survey lines around the drawing.
float filaments(vec2 p) {
  vec2 n = floor(p), f = fract(p), mr = vec2(0.), mg = vec2(0.); float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), r = g + hash2(n + g) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.; float id = 0.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(i, j), r = g + hash2(n + g) - f;
    if (dot(mr - r, mr - r) > 1e-5) {
      float d = dot(.5 * (mr + r), normalize(r - mr));
      if (d < md) { md = d; id = hash(n + g + n + mg); }
    }
  }
  return (1. - smoothstep(.0, .022, md)) * step(.55, id);
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 sp = vec2((vUv.x - uGapScreen.x) * aspect, vUv.y - uGapScreen.y);
  float dist = length(sp);
  float grain = fbm(sp * 5. + 3.);
  float ragged = dist + (grain - .5) * .42 + (fbm(sp * 26.) - .5) * .07;
  float reach = length(vec2(max(uGapScreen.x, 1. - uGapScreen.x) * aspect, max(uGapScreen.y, 1. - uGapScreen.y))) + .35;

  vec2 q = uOrigin + vUv * uSpan;
  q -= uMouse * (depth(q) - .35) * .016 * uSpan.x;
  // Adam and God are cut out (uLayers: r Adam, g God, b area to clear) and glide,
  // rigid, over a plate of bare plaster (uPlate).
  float cleared = texture(uLayers, q).b;
  vec3 paint = mix(texture(uPaint, q).rgb, texture(uPlate, q).rgb, cleared);
  float line = texture(uLines, q).r * (1. - cleared);
  float glow = (texture(uLines, q, 3.5).r + texture(uLines, q, 5.).r) * (1. - smoothstep(0., .3, texture(uLayers, q, 4.).b));
  vec2 a = q - uAdam, g = q - uGod;
  float inA = texture(uLayers, a).r, inG = texture(uLayers, g).g;
  paint = mix(paint, texture(uPaint, g).rgb, smoothstep(.3, .7, inG));
  paint = mix(paint, texture(uPaint, a).rgb, smoothstep(.3, .7, inA));
  float onA = smoothstep(.02, .3, inA), onG = smoothstep(.02, .3, inG);
  line = max(line, max(texture(uLines, a).r * onA, texture(uLines, g).r * onG));
  glow = max(glow, max((texture(uLines, a, 3.5).r + texture(uLines, a, 5.).r) * onA, (texture(uLines, g, 3.5).r + texture(uLines, g, 5.).r) * onG));

  // Line drawing: arrives from the edges and converges on the fingers.
  float order = clamp(1. - dist / (reach - .35) + (grain - .5) * .3, 0., 1.);
  float drawn = smoothstep(order, order + .12, uSketch * 1.25);
  float tip = drawn * (1. - smoothstep(order + .12, order + .34, uSketch * 1.25));
  vec3 ink = mix(EMBER, CREAM, .55) * line * (.75 + tip * 2.) + EMBER * glow * (.35 + tip);
  vec3 col = BG + ink * drawn;

  if (uBurn < 1.) {
    float web = filaments(sp * 5. + vec2(uTime * .02, 0.));
    col += mix(EMBER, CREAM, .5) * web * .3 * drawn * smoothstep(.1, .5, dist);
  }

  // Grade the fresco: slightly richer, with only a light vignette so all of it stays visible.
  paint = mix(vec3(dot(paint, vec3(.3, .59, .11))), paint, 1.08);
  paint = pow(paint, vec3(1.12)) * vec3(1.03, .985, .93);
  float shade = smoothstep(.70, 1.1, vUv.y) * .45;
  shade = max(shade, (1. - smoothstep(.0, .15, vUv.y)) * .5);
  shade = max(shade, smoothstep(.45, 1.15, length((vUv - .5) * vec2(1.2, 1.))) * .4);
  vec3 lit = mix(paint * mix(1., .93, uDim), BG, shade * uDim);

  // Cursor wipes the pigment away and exposes the drawing.
  float wipe = 0.;
  vec2 mp = vec2(vUv.x * aspect, vUv.y);
  float wob = (fbm(mp * 9. + uTime * .15) - .5) * .09;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec3 t = uTrail[i];
    if (t.z > .01) wipe = max(wipe, 1. - smoothstep(.55, 1., (distance(mp, t.xy) + wob) / (.2 * t.z)));
  }
  float rim = wipe * (1. - wipe) * 4.;
  vec3 under = BG * .8 + mix(EMBER, CREAM, .6) * line * 1.5 + EMBER * glow * .8;
  lit = mix(lit, under, wipe) + EMBER * rim * .22;

  // Burn in: white-hot rim, ember halo.
  float front = uBurn * (reach + .3) - .12;
  float edge = ragged - front;
  col = mix(lit, col, smoothstep(-.012, .012, edge));
  float hot = uBurn > 0. && uBurn < 1. ? 1. : 0.;
  col += CREAM * exp(-abs(edge) * 42.) * 1.5 * hot + EMBER * exp(-abs(edge) * 9.) * .55 * hot;

  // The spark between the fingers.
  col += (CREAM * .0016 / (dist * dist + .0009) + EMBER * .02 / (dist + .06)) * uSpark;
  col += CREAM * exp(-abs(sp.y) * 220.) * exp(-abs(sp.x) * 7.) * uSpark * .6;

  // Scroll out: light swells in the gap, then burns through to the next section.
  col += CREAM * uZoomed * .5 * exp(-dist * 3.2);
  float alpha = 1.;
  if (uExit > 0.) {
    float e = ragged - (uExit * (reach + .3) - .12);
    alpha = smoothstep(-.012, .012, e);
    col += CREAM * exp(-abs(e) * 42.) * 1.4 + EMBER * exp(-abs(e) * 9.) * .5;
    alpha = max(alpha, exp(-max(-e, 0.) * 40.) * .8 * (1. - smoothstep(.9, 1., uExit)));
    if (uExit >= 1.) alpha = 0.;
  }
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .022;
  outColor = vec4(clamp(col, 0., 1.) * alpha, alpha);
}`;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const span = (v, a, b) => clamp((v - a) / (b - a));
const inOut = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });

export const loadFresco = () =>
  Promise.all(["creation", "creation-lines", "creation-plate", "creation-layers"].map((name) => loadImage(`/art/${name}.webp`)));

// The fingertips' resting distance from the centre, as a fraction of the painting's width.
const HOLD = 0.021;

/**
 * @param getScroll returns 0..1 progress through the hero's scroll distance
 * Throws if WebGL2 is unavailable, so the caller can fall back to a still image.
 */
export function createFrescoScene(canvas, images, { getScroll, interactive, onFail, introTime, onTouch, onBurnAway }) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error("WebGL2 unavailable");

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "Shader error");
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const textures = images.map((img, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  });

  const u = (n) => gl.getUniformLocation(program, n);
  const U = Object.fromEntries(
    ["uPaint", "uLines", "uPlate", "uLayers", "uAdam", "uGod", "uRes", "uOrigin", "uSpan", "uGapScreen", "uMouse", "uTime", "uSketch", "uSpark", "uBurn", "uExit", "uDim", "uZoomed", "uTrail"].map((n) => [n, u(n)])
  );
  gl.uniform1i(U.uPaint, 0);
  gl.uniform1i(U.uLines, 1);
  gl.uniform1i(U.uPlate, 2);
  gl.uniform1i(U.uLayers, 3);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const target = [0, 0];
  const mouse = [0, 0];
  let cursor = null;
  const trail = new Float32Array(TRAIL * 3);
  let slot = 1;
  let last = null;
  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    target[0] = (e.clientX / window.innerWidth) * 2 - 1;
    target[1] = (e.clientY / window.innerHeight) * 2 - 1;
    cursor = [e.clientX / window.innerHeight, e.clientY / window.innerHeight];
  };
  if (interactive) window.addEventListener("pointermove", onMove, { passive: true });

  let raf = 0;
  let previous = 0;
  let clock = 0; // intro time; only advances on drawn frames, so hidden tabs pause it
  let time = 0;
  let scrolled = 1; // last frame's scroll; starts high so loading mid-page is silent
  let follow = 0; // scroll, smoothed so the figures glide between wheel ticks

  const draw = (now) => {
    raf = requestAnimationFrame(draw);
    const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 0;
    previous = now;
    clock += dt;
    // While the soundtrack runs, the picture follows what is being heard. It jumps
    // ahead to catch up but only ever slows down to wait, so it can never freeze.
    const heard = clock < INTRO_LENGTH ? introTime?.() : null;
    if (heard != null) clock = Math.max(heard, clock - dt * 0.5);
    time += dt;

    const scroll = clamp(getScroll());
    canvas.style.visibility = scroll >= 1 ? "hidden" : "visible";
    if (scroll >= 1) return;

    mouse[0] += (target[0] - mouse[0]) * Math.min(1, dt * 4);
    mouse[1] += (target[1] - mouse[1]) * Math.min(1, dt * 4);

    const wiping = cursor && clock > UI_REVEAL_AT && scroll < 0.08;
    for (let i = 1; i < TRAIL; i++) trail[i * 3 + 2] *= Math.exp(-dt * (wiping ? 1.7 : 9));
    trail[2] += ((wiping ? 0.8 : 0) - trail[2]) * Math.min(1, dt * 5);
    if (wiping) {
      trail[0] = cursor[0];
      trail[1] = cursor[1];
      if (!last) last = cursor;
      // Fill gaps so fast flicks still leave a continuous stroke.
      const steps = Math.min(TRAIL - 1, Math.floor(Math.hypot(cursor[0] - last[0], cursor[1] - last[1]) / 0.04));
      const from = last;
      for (let i = 1; i <= steps; i++) {
        last = [lerp(from[0], cursor[0], i / steps), lerp(from[1], cursor[1], i / steps)];
        trail.set([last[0], last[1], 1], slot * 3);
        slot = slot === TRAIL - 1 ? 1 : slot + 1;
      }
    }

    // Camera: open tight on the fingers, pull back to the resting frame, then dive in on scroll.
    const aspect = canvas.width / canvas.height;
    const rest = aspect < 1 ? 1.32 : 1.14;
    const settle = inOut(span(clock, 0.4, 6.2));
    const zoom = lerp(rest * 1.42, rest, settle) * Math.exp(0.35 * inOut(span(scroll, 0, 0.5)) + 0.5 * inOut(span(scroll, 0.5, 1)));
    const cover = aspect < IMAGE_ASPECT ? [aspect / IMAGE_ASPECT, 1] : [1, IMAGE_ASPECT / aspect];
    const size = [cover[0] / zoom, cover[1] / zoom];
    const restY = lerp(0.5, aspect < 1 ? 0.3 : 0.35, settle);
    const anchor = [0.5, restY - 0.05 * inOut(span(scroll, 0, 0.5))]; // the picture lifts a little
    const origin = [0, 1].map((i) => clamp(GAP[i] - anchor[i] * size[i], 0.006, 0.994 - size[i]));
    const gap = [0, 1].map((i) => (GAP[i] - origin[i]) / size[i]);

    const spark = span(clock, SPARK_AT - 0.6, SPARK_AT) * (1 - span(clock, SPARK_AT + 0.3, SPARK_AT + 1.5));
    const dim = inOut(span(clock, 3.5, 5.0)) * (1 - span(scroll, 0.05, 0.5));

    // The figures rest apart; scrolling simply brings the fingertips together.
    const followed = follow;
    follow += (scroll - follow) * Math.min(1, dt * 7);
    if (followed < TOUCH_AT && follow >= TOUCH_AT && scroll < 0.9) onTouch?.(clock);
    if (scrolled < BURN_AWAY_AT && scroll >= BURN_AWAY_AT) onBurnAway?.();
    scrolled = scroll;
    const touch = inOut(span(follow, 0.02, 0.45));
    const apart = HOLD * clamp(size[0] / 0.7, 0.45, 1) * (1 - touch);
    gl.uniform2f(U.uAdam, -apart + 0.002 * touch, 0.006 * (1 - touch) - 0.0033 * touch);
    gl.uniform2f(U.uGod, apart - 0.002 * touch, -0.006 * (1 - touch) + 0.0033 * touch);

    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform2f(U.uOrigin, ...origin);
    gl.uniform2f(U.uSpan, ...size);
    gl.uniform2f(U.uGapScreen, ...gap);
    gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform1f(U.uTime, time % 1000);
    gl.uniform1f(U.uSketch, span(clock, 0.0, 2.1));
    gl.uniform1f(U.uSpark, (spark * spark * 1.6 + 0.7 * inOut(span(follow, TOUCH_AT, 0.52))) * sparkFlicker(clock));
    gl.uniform1f(U.uBurn, Math.pow(span(clock, SPARK_AT, BURNT_AT), 1.5));
    gl.uniform1f(U.uDim, dim);
    gl.uniform1f(U.uZoomed, inOut(span(follow, 0.47, 0.68)));
    gl.uniform1f(U.uExit, Math.pow(span(scroll, BURN_AWAY_AT, 0.98), 1.2));
    gl.uniform3fv(U.uTrail, trail);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  raf = requestAnimationFrame(draw);

  const onLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    onFail();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    time: () => clock,
    skip: () => { clock = Math.max(clock, INTRO_LENGTH); },
    destroy: () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
