(() => {
  'use strict';

  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.scene');
  const canvas = document.getElementById('scene-webgl');
  const fallback = document.getElementById('scene-fallback');
  const trigger = document.querySelector('.scene-trigger');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const glyphs = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ+×=·:◇';
  const perspectiveDistance = 9.5;

  // 3 × 3 matrices use the column-major layout WebGL accepts directly.
  const transform = (m, [x, y, z]) => [
    m[0] * x + m[3] * y + m[6] * z,
    m[1] * x + m[4] * y + m[7] * z,
    m[2] * x + m[5] * y + m[8] * z,
  ];
  const multiply = (a, b) => [
    ...transform(a, b.slice(0, 3)),
    ...transform(a, b.slice(3, 6)),
    ...transform(a, b.slice(6, 9)),
  ];
  function rotation(x, y, z) {
    const [cx, cy, cz] = [Math.cos(x), Math.cos(y), Math.cos(z)];
    const [sx, sy, sz] = [Math.sin(x), Math.sin(y), Math.sin(z)];
    const rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx];
    const ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
    const rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1];
    return multiply(rz, multiply(rx, ry));
  }

  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const difference = (a, b) => a.map((value, i) => value - b[i]);
  const unit = v => {
    const length = Math.hypot(...v) || 1;
    return v.map(value => value / length);
  };

  // The rounded Enneper patch from v4, with the same coefficients and thickness.
  function patch(r, t, side) {
    const u = 1.22 * r * Math.cos(t), v = 1.22 * r * Math.sin(t);
    const point = [u - u * u * u / 3 + u * v * v, v - v * v * v / 3 + v * u * u, .77 * (u * u - v * v)];
    const normal = unit(cross([1 - u * u + v * v, 2 * u * v, 1.54 * u], [2 * u * v, 1 - v * v + u * u, -1.54 * v]));
    const thickness = .095 * Math.sqrt(Math.max(0, 1 - r ** 8));
    return point.map((value, i) => (value + normal[i] * thickness * side) * .72);
  }

  const rim = Array.from({ length: 150 }, (_, i) => patch(1, i / 150 * TAU, 1));

  function meshData() {
    const vertices = [], indices = [];
    const radial = 42, around = 132;
    for (const side of [1, -1]) {
      const offset = vertices.length / 6;
      for (let i = 0; i <= radial; i++) {
        for (let j = 0; j <= around; j++) {
          const r = i / radial, t = j / around * TAU;
          const p = patch(r, t, side);
          const dr = difference(patch(Math.min(.99999, r + .0001), t, side), patch(Math.max(.00001, r - .0001), t, side));
          const dt = difference(patch(Math.max(.00001, r), t + .0001, side), patch(Math.max(.00001, r), t - .0001, side));
          vertices.push(...p, ...unit(cross(dr, dt)).map(value => value * side));
          if (i < radial && j < around) {
            const a = offset + i * (around + 1) + j, b = a + around + 1;
            indices.push(a, b, a + 1, a + 1, b, b + 1);
          }
        }
      }
    }
    return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
  }

  const rings = [
    { radius: 1.19, tilt: [1.16, .22, -.40], speed: .073, count: 69, size: 16.5, color: [.94, .77, 1, .86] },
    { radius: 1.55, tilt: [-1.02, -.32, .47], speed: -.057, count: 82, size: 16, color: [1, .76, .70, .82] },
    { radius: 1.97, tilt: [.84, .41, -.24], speed: .039, count: 98, size: 15.5, color: [.76, .80, 1, .73] },
    { radius: 2.46, tilt: [-1.18, .09, .53], speed: -.033, count: 115, size: 15, color: [.89, .75, 1, .63] },
    { radius: 2.96, tilt: [1.05, -.24, -.48], speed: .023, count: 121, size: 14.5, color: [.77, .78, 1, .50] },
    { radius: 3.42, tilt: [-.80, .24, .31], speed: -.017, count: 119, size: 14, color: [.99, .74, .82, .41] },
  ].map(ring => ({ ...ring, basis: rotation(...ring.tilt) }));

  const stride = 12;
  const instances = new Float32Array(rings.reduce((count, ring) => count + ring.count, 0) * stride);
  function positionGlyphs(time, compact, view) {
    let index = 0;
    for (const [r, ring] of rings.entries()) {
      const count = compact ? Math.round(ring.count * .66) : ring.count;
      const step = TAU * ring.radius / count;
      const facing = Math.abs(transform(view, ring.basis.slice(6, 9))[2]);
      const edgeFade = .24 + .76 * Math.min(1, facing / .25);
      for (let i = 0; i < count; i++) {
        const angle = i / count * TAU + ring.speed * time + r * .37;
        const cx = Math.cos(angle), cy = Math.sin(angle);
        instances.set(transform(ring.basis, [cx * ring.radius, cy * ring.radius, 0]), index);
        instances.set(transform(ring.basis, [-cy * step, cx * step, 0]), index + 3);
        const sequence = (i * 13 + r * 9 + (i >>> 2) * 5) % glyphs.length;
        instances[index + 6] = i % 9 === 7 ? glyphs.indexOf('·') : sequence;
        instances[index + 7] = ring.size * (compact ? .79 : 1);
        instances.set(ring.color, index + 8);
        instances[index + 11] *= edgeFade;
        index += stride;
      }
    }
    return index / stride;
  }

  const projection = `
    uniform vec2 uViewport, uCenter;
    uniform float uUnit;
    vec2 pressToScreen(vec3 p) { return uCenter + (uUnit * (9.5 / (9.5 - p.z))) * p.xy * vec2(1., -1.); }
    vec4 clipAt(vec2 screen, float z) { return vec4(screen / uViewport * vec2(2., -2.) + vec2(-1., 1.), -z * .16, 1.); }
  `;
  const meshVertex = `
    layout(location=0) in vec3 aPosition;
    layout(location=1) in vec3 aNormal;
    uniform mat3 uModelView;
    uniform float uSurfaceScale;
    uniform vec2 uSurfaceShift;
    out vec3 vNormal, vPosition;
    ${projection}
    void main() {
      vPosition = (uModelView * aPosition) * uSurfaceScale;
      vNormal = uModelView * aNormal;
      gl_Position = clipAt(pressToScreen(vPosition) + uSurfaceShift, vPosition.z);
    }
  `;
  const meshFragment = `
    uniform sampler2D uDepth;
    in vec3 vNormal, vPosition;
    out vec4 color;
    vec3 environment(vec3 r) {
      vec3 col = mix(vec3(.12,.075,.21), vec3(.49,.43,.75), smoothstep(-.6,.9,r.y) * .72);
      float window = exp(-pow((r.x + .4*r.y - .22)*5.,2.));
      float strip = exp(-pow((r.x - .75*r.y + .45)*18.,2.));
      float dark = exp(-pow((r.x + .55*r.y + .65)*7.,2.));
      return col + window*.24 + strip*.51 - dark*.29;
    }
    void main() {
      float nearest = texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r;
      if (gl_FragCoord.z > nearest + .000004) discard;
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(vec3(0.,0.,9.5) - vPosition);
      if (dot(n, eye) < 0.) n = -n;
      float facing = clamp(dot(n, eye), 0., 1.);
      float fresnel = pow(1. - facing, 2.35);
      vec3 reflected = reflect(-eye,n);
      vec3 transmitted = refract(-eye,n,1./1.46);
      float phase = 5.1*facing + vPosition.x*.66 - vPosition.y*.34;
      vec3 film = .5 + .5*cos(6.28318*(vec3(.02,.39,.69) + phase*.52));
      vec3 base = mix(vec3(.06,.038,.11), environment(transmitted), .39);
      base = mix(base, environment(reflected), .14 + fresnel*.69);
      base += (film - .28)*(.155 + .40*fresnel);
      float band = exp(-pow((reflected.x + .45*reflected.y - .18)*19.,2.));
      float warm = exp(-pow((reflected.x - .65*reflected.y + .43)*27.,2.));
      base += vec3(.78,.74,1.)*band*(.27 + .39*fresnel);
      base += mix(vec3(.46,.72,1.),vec3(1.,.65,.45),facing)*warm*.46;
      base = mix(base,vec3(.94,.89,1.),pow(1.-facing,13.)*.62);
      float alpha = clamp(.43 + .45*fresnel + .09*band + .08*warm, .43, .91);
      color = vec4(clamp(base,0.,1.) * alpha, alpha);
    }
  `;
  const glyphVertex = `
    layout(location=0) in vec3 aPosition;
    layout(location=1) in vec3 aTangent;
    layout(location=2) in vec2 aGlyphSize;
    layout(location=3) in vec4 aTone;
    uniform mat3 uView;
    uniform float uPixelRatio, uGlyphCount;
    out vec2 vUV;
    out vec4 vTone;
    ${projection}
    void main() {
      vec3 p = uView * aPosition;
      vec2 center = pressToScreen(p);
      vec2 segment = pressToScreen(p + uView * aTangent) - center;
      vec2 tangent = normalize(segment + vec2(.0001,0.));
      float angle = .62 * (2. * tangent.x * tangent.y);
      tangent = vec2(cos(angle), sin(angle));
      vec2 corner = vec2(float(gl_VertexID & 1), float((gl_VertexID >> 1) & 1)) - .5;
      float size = aGlyphSize.y * uPixelRatio * clamp(1. + p.z*.058, .76, 1.22);
      vec2 screen = center + size * (tangent * corner.x + vec2(-tangent.y, tangent.x) * corner.y);
      gl_Position = clipAt(screen, p.z);
      vUV = vec2((aGlyphSize.x + .5 + corner.x) / uGlyphCount, .5 + corner.y);
      float distanceTone = smoothstep(-3.0, 2.3, p.z);
      float spacing = smoothstep(size * .41, size * .76, length(segment));
      vTone = vec4(aTone.rgb, aTone.a * mix(.60,1.,distanceTone) * spacing);
    }
  `;
  const glyphFragment = `
    uniform sampler2D uDepth, uAtlas;
    uniform bool uBehind;
    in vec2 vUV;
    in vec4 vTone;
    out vec4 color;
    void main() {
      float glassDepth = texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r;
      bool behind = gl_FragCoord.z > glassDepth + .00016;
      if (behind != uBehind) discard;
      float alpha = texture(uAtlas, vUV).a * vTone.a;
      if (alpha < .015) discard;
      color = vec4(vTone.rgb * alpha, alpha);
    }
  `;

  function createWebGL() {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    function program(vertex, fragment, names) {
      const result = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n' + source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(result, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(result);
      if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(result));
      const uniforms = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(result, name)]));
      return { result, uniforms };
    }
    const frameNames = ['uCenter', 'uViewport', 'uUnit'];
    const surfaceNames = [...frameNames, 'uModelView', 'uSurfaceScale', 'uSurfaceShift'];
    const depthProgram = program(meshVertex, 'void main() {}', surfaceNames);
    const glassProgram = program(meshVertex, meshFragment, [...surfaceNames, 'uDepth']);
    const textProgram = program(glyphVertex, glyphFragment, [...frameNames, 'uView', 'uPixelRatio', 'uGlyphCount', 'uAtlas', 'uDepth', 'uBehind']);

    const mesh = meshData();
    const meshVAO = gl.createVertexArray();
    gl.bindVertexArray(meshVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    const textVAO = gl.createVertexArray();
    const textBuffer = gl.createBuffer();
    gl.bindVertexArray(textVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, textBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, instances.byteLength, gl.DYNAMIC_DRAW);
    [[3, 0], [3, 3], [2, 6], [4, 8]].forEach(([size, offset], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
      gl.vertexAttribDivisor(i, 1);
    });

    const sheet = document.createElement('canvas');
    const tile = 44;
    sheet.width = glyphs.length * tile;
    sheet.height = tile;
    const pen = sheet.getContext('2d');
    pen.fillStyle = '#fff';
    pen.font = '500 34px ui-monospace, SFMono-Regular, Menlo, monospace';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    for (const [i, glyph] of [...glyphs].entries()) pen.fillText(glyph, (i + .5) * tile, tile * .53);

    const atlas = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const depth = gl.createTexture();
    const depthTarget = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let pixelWidth = 0, pixelHeight = 0;
    function resize(w, h) {
      if (pixelWidth === w && pixelHeight === h) return;
      pixelWidth = canvas.width = w;
      pixelHeight = canvas.height = h;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, depthTarget);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Depth buffer is incomplete');
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
    }

    function prepare(shader, frame) {
      gl.useProgram(shader.result);
      const u = shader.uniforms;
      gl.uniform2f(u.uViewport, pixelWidth, pixelHeight);
      gl.uniform2f(u.uCenter, frame.cx * frame.ratio, frame.cy * frame.ratio);
      gl.uniform1f(u.uUnit, frame.unit * frame.ratio);
      return u;
    }

    function prepareSurface(shader, frame) {
      const u = prepare(shader, frame);
      gl.uniformMatrix3fv(u.uModelView, false, frame.modelView);
      gl.uniform1f(u.uSurfaceScale, frame.surfaceScale);
      gl.uniform2f(u.uSurfaceShift, frame.surfaceShift[0] * frame.ratio, frame.surfaceShift[1] * frame.ratio);
      return u;
    }

    function paint(frame) {
      resize(frame.pixelWidth, frame.pixelHeight);
      gl.bindBuffer(gl.ARRAY_BUFFER, textBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, frame.count * stride);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, depthTarget);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(meshVAO);
      prepareSurface(depthProgram, frame);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      function drawGlyphs(behind) {
        gl.bindVertexArray(textVAO);
        const u = prepare(textProgram, frame);
        gl.uniformMatrix3fv(u.uView, false, frame.view);
        gl.uniform1f(u.uPixelRatio, frame.ratio);
        gl.uniform1f(u.uGlyphCount, glyphs.length);
        gl.uniform1i(u.uDepth, 0);
        gl.uniform1i(u.uAtlas, 1);
        gl.uniform1i(u.uBehind, Number(behind));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, frame.count);
      }

      // Only fragments physically behind glass go under the continuous glass layer.
      drawGlyphs(true);
      gl.bindVertexArray(meshVAO);
      const u = prepareSurface(glassProgram, frame);
      gl.uniform1i(u.uDepth, 0);
      gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
      drawGlyphs(false);
    }
    return { paint };
  }

  // Canvas 2D keeps the same curve boundary and ring positions when WebGL 2 is absent.
  function createFallback() {
    const pen = fallback.getContext('2d');
    if (!pen) return null;
    const crease = Array.from({ length: 101 }, (_, i) => patch(Math.abs(i - 50) / 50, i < 50 ? .55 + Math.PI : .55, 1));

    function project([x, y, z], frame) {
      const scale = frame.unit * perspectiveDistance / (perspectiveDistance - z);
      return [frame.cx + x * scale, frame.cy - y * scale];
    }
    function path(points, frame) {
      for (const [i, point] of points.entries()) {
        const cameraPoint = transform(frame.modelView, point).map(value => value * frame.surfaceScale);
        const screen = project(cameraPoint, frame).map((value, axis) => value + frame.surfaceShift[axis]);
        if (i === 0) pen.moveTo(...screen);
        else pen.lineTo(...screen);
      }
    }
    function symbols(frame, behind) {
      for (let i = 0; i < frame.count; i++) {
        const j = i * stride;
        const pos = transform(frame.view, instances.subarray(j, j + 3));
        if ((pos[2] < 0) !== behind) continue;
        const screen = project(pos, frame);
        const direction = transform(frame.view, instances.subarray(j + 3, j + 6));
        const angle = Math.atan2(-direction[1], direction[0]);
        const size = instances[j + 7] * .81;
        const rgb = Array.from(instances.subarray(j + 8, j + 11), value => Math.round(value * 255));
        pen.fillStyle = `rgba(${rgb.join(',')}, ${instances[j + 11] * (behind ? .68 : .94)})`;
        pen.font = `500 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        pen.save();
        pen.translate(...screen);
        pen.rotate(.62 * Math.sin(2 * angle));
        pen.fillText(glyphs[instances[j + 6]], 0, 0);
        pen.restore();
      }
    }
    return { paint(frame) {
      if (fallback.width !== frame.pixelWidth || fallback.height !== frame.pixelHeight) {
        fallback.width = frame.pixelWidth;
        fallback.height = frame.pixelHeight;
      }
      pen.setTransform(frame.ratio, 0, 0, frame.ratio, 0, 0);
      pen.clearRect(0, 0, frame.width, frame.height);
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      symbols(frame, true);

      const [dx, dy] = frame.surfaceShift;
      const cx = frame.cx + dx, cy = frame.cy + dy, spread = frame.unit * frame.surfaceScale;
      const film = pen.createLinearGradient(cx - spread, cy + spread, cx + spread, cy - spread);
      film.addColorStop(0, '#a36297ba');
      film.addColorStop(.24, '#493c9a90');
      film.addColorStop(.48, '#302d6b72');
      film.addColorStop(.66, '#9d64cda0');
      film.addColorStop(.83, '#5b85b7c0');
      film.addColorStop(1, '#efb7aeca');
      pen.beginPath();
      path(rim, frame);
      pen.closePath();
      pen.fillStyle = film;
      pen.fill();
      pen.strokeStyle = '#d9a9e5b8';
      pen.lineWidth = Math.max(1, spread * .011);
      pen.stroke();

      pen.beginPath();
      path(crease, frame);
      pen.strokeStyle = '#e7c1e88c';
      pen.lineWidth = Math.max(.8, spread * .006);
      pen.stroke();
      symbols(frame, false);
    } };
  }

  const poses = [
    { angles: [-.10, .08, -.04], center: [.61, .445], portrait: [.52, .38], size: 1 },
    { angles: [.32, -.43, .48], center: [.55, .417], portrait: [.46, .357], size: .96 },
    { angles: [-.36, .38, -.48], center: [.64, .484], portrait: [.55, .401], size: .99 },
  ];
  const interpolate = (a, b, t) => a + (b - a) * t;
  const vectorMix = (a, b, t) => a.map((value, i) => interpolate(value, b[i], t));

  let useWebGL = false;
  let painter;
  function enableFallback() {
    useWebGL = false;
    canvas.hidden = true;
    fallback.hidden = false;
    painter = createFallback();
    scene.dataset.renderer = painter ? 'canvas2d' : 'none';
  }

  try {
    painter = createWebGL();
    useWebGL = Boolean(painter);
  } catch (error) {
    console.warn('WebGL scene could not initialize:', error.message);
  }
  if (useWebGL) scene.dataset.renderer = 'webgl2';
  else enableFallback();
  if (!painter) return;
  trigger.hidden = false;

  let target = 0;
  let current = poses[0];
  let transition = null;
  let elapsed = 0;
  let visible = hero.getBoundingClientRect().bottom > 0;
  let raf = 0;
  let lastTick = 0;
  let dirty = true;
  scene.dataset.view = '1';
  scene.dataset.motion = 'idle';

  function setTarget() {
    target = (target + 1) % poses.length;
    scene.dataset.view = String(target + 1);
    if (reduced.matches) {
      current = poses[target];
      transition = null;
      scene.dataset.motion = 'idle';
    } else {
      // A rapid click starts with the last rendered pose, wherever the easing had reached.
      transition = { from: current, to: poses[target], started: elapsed };
      scene.dataset.motion = 'transitioning';
    }
    schedule(true);
  }

  function updatePose() {
    if (!transition) return;
    const { from, to, started } = transition;
    const linear = Math.min(1, (elapsed - started) / 1.02);
    const eased = linear * linear * (3 - 2 * linear);
    current = {
      angles: vectorMix(from.angles, to.angles, eased),
      center: vectorMix(from.center, to.center, eased),
      portrait: vectorMix(from.portrait, to.portrait, eased),
      size: interpolate(from.size, to.size, eased),
    };
    if (linear === 1) {
      current = to;
      transition = null;
      scene.dataset.motion = 'idle';
    }
  }

  function fitSurface(frame, portrait, shift) {
    const { width, height, cx, cy, unit, modelView } = frame;
    const left = width * (portrait ? .036 : .408), right = width * .961;
    const top = Math.min(76, height * .19), bottom = height * (portrait ? .735 : .925);
    const points = rim.map(point => transform(modelView, point));
    const measure = scale => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [x, y, z] of points) {
        const k = unit * scale * perspectiveDistance / (perspectiveDistance - z * scale);
        const px = cx + x * k, py = cy - y * k;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px);
        y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return { x0, x1, y0, y1 };
    };
    let surfaceScale = portrait ? 1.075 : 1.135;
    let bounds;
    for (let i = 0; i < 4; i++) {
      bounds = measure(surfaceScale);
      const fit = Math.min((right - left) / (bounds.x1 - bounds.x0), (bottom - top) / (bounds.y1 - bounds.y0));
      if (fit >= 1 || i === 3) break;
      surfaceScale *= fit * .992;
    }
    // 拟合完成后再整体放大一档：上/左仍贴住安全边界，增量向右下扩散，
    // 底部多出的部分落在首屏底部已淡出的暗部，不会被裁出硬边。
    surfaceScale *= portrait ? 1.12 : 1.15;
    bounds = measure(surfaceScale);
    const { x0, x1, y0, y1 } = bounds;
    const surfaceShift = [
      Math.max(left - x0, Math.min(right - x1, shift[0])),
      Math.max(top - y0, Math.min(bottom - y1, shift[1])),
    ];
    return { surfaceScale, surfaceShift };
  }

  function render() {
    const width = scene.clientWidth, height = scene.clientHeight;
    if (!width || !height) return;
    const compact = width < 650;
    const portrait = width / height < 1;
    const center = portrait ? current.portrait : current.center;
    const view = rotation(...current.angles);
    const phase = reduced.matches ? 0 : elapsed * TAU / 22;
    const sway = Math.sin(phase);
    const sweep = Math.sin(phase + .52) - Math.sin(.52);
    const roll = Math.sin(phase - .38) - Math.sin(-.38);
    const modelView = multiply(view, rotation(.78 + .15 * sway, .32 - .19 * sweep, -.44 + .11 * roll));
    const ratio = Math.min(devicePixelRatio || 1, 1.5, 1750 / width, 1120 / height, Math.sqrt(1600000 / (width * height)));
    const frame = {
      width, height, view, modelView, ratio,
      cx: width * center[0], cy: height * center[1],
      unit: Math.min(width, height) * (portrait ? .308 : .34) * current.size,
      count: positionGlyphs(elapsed, compact, view),
      pixelWidth: Math.round(width * ratio), pixelHeight: Math.round(height * ratio),
    };
    Object.assign(frame, fitSurface(frame, portrait, [frame.unit * .095 * roll, -frame.unit * .072 * sway]));
    try {
      painter.paint(frame);
    } catch (error) {
      if (!useWebGL) throw error;
      console.warn('WebGL scene switched to Canvas 2D:', error.message);
      enableFallback();
      painter?.paint(frame);
    }
    scene.dataset.ready = 'true';
  }

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden || !painter) return;
    if (!lastTick) lastTick = now;
    const delta = now - lastTick;
    const maxFPS = useWebGL ? (transition ? 48 : 24) : (transition ? 24 : 15);
    if (dirty || delta >= 1000 / maxFPS - 2) {
      if (!reduced.matches) elapsed += delta / 1000;
      lastTick = now;
      dirty = false;
      updatePose();
      render();
    }
    if (!reduced.matches) schedule();
  }

  function schedule(redraw = false) {
    if (redraw) dirty = true;
    if (!raf && visible && !document.hidden && painter) raf = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
    lastTick = 0;
  }

  trigger.addEventListener('click', setTarget);
  new ResizeObserver(() => schedule(true)).observe(scene);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule(true);
    else pause();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else schedule(true);
  });
  reduced.addEventListener('change', () => {
    pause();
    if (reduced.matches) {
      transition = null;
      current = poses[target];
      scene.dataset.motion = 'idle';
    }
    schedule(true);
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    enableFallback();
    schedule(true);
  });

  schedule(true);
})();
