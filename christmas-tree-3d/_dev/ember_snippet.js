  /* ------------------------------------------------------------------ 13.5 上升光尘 */
  var emberMat;
  (function buildEmbers() {
    var n = isMobile ? 90 : 190;
    var pos = new Float32Array(n * 3);
    var size = new Float32Array(n);
    var phase = new Float32Array(n);
    var speed = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var r = Math.sqrt(Math.random()) * 4.4 + 0.3;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = rnd(0, 8);
      pos[i * 3 + 2] = Math.sin(a) * r;
      size[i] = rnd(0.35, 1.0);
      phase[i] = Math.random() * Math.PI * 2;
      speed[i] = rnd(0.35, 1.15);
    }
    var g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSize', new BufferAttribute(size, 1));
    g.setAttribute('aPhase', new BufferAttribute(phase, 1));
    g.setAttribute('aSpeed', new BufferAttribute(speed, 1));

    emberMat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 46.0 : 60.0 }
      },
      vertexShader: [
        'attribute float aSize;',
        'attribute float aPhase;',
        'attribute float aSpeed;',
        'uniform float uTime; uniform float uPixelRatio; uniform float uSize;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = position;',
        '  p.y = mod(p.y + uTime * aSpeed * 0.42, 8.4);',
        '  p.x += sin(uTime * 0.55 + aPhase) * 0.55;',
        '  p.z += cos(uTime * 0.47 + aPhase * 1.7) * 0.55;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float dist = max(-mv.z, 0.001);',
        '  gl_PointSize = min(aSize * uSize * uPixelRatio / dist, 14.0 * uPixelRatio);',
        '  float fade = smoothstep(8.4, 5.6, p.y) * smoothstep(0.0, 0.9, p.y);',
        '  vAlpha = fade * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.6 + aPhase * 4.0)));',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vAlpha;',
        'void main() {',
        '  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));',
        '  gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * 1.9, a * vAlpha * 0.75);',
        '}'
      ].join('\n')
    });

    var pts = new Points(g, emberMat);
    pts.frustumCulled = false;
    scene.add(pts);
  })();

