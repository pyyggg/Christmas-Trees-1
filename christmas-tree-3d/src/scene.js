/* ============================================================================
 * Merry Christmas 3D — 场景源码
 * ----------------------------------------------------------------------------
 * 本文件由 build.py 拼接进 index.html。three.js 的类（Mesh / Group / Vector3 …）
 * 已在同一模块作用域内可见，所以这里不写 import；整体用 IIFE 包裹，避免命名冲突。
 *
 * 场景构成：分层圣诞树（噪声扰动锥体） / 螺旋彩灯（InstancedMesh 闪烁）
 *          顶部星星 + 光晕 / 金属装饰球（摆动） / 飘雪粒子（GPU 位移）
 *          地面雪地 + 光池 / 礼盒 / 泛光后处理 / 点击许愿爆发
 * ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ 0. 环境检测 */
  var canvasEl = document.getElementById('scene');

  var isMobile = window.matchMedia('(max-width: 900px)').matches ||
    /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 画质分级：移动端降采样率、粒子数、阴影分辨率，保证 60fps 流畅
  var Q = isMobile
    ? { dpr: 1.75, snow: 850, stars: 200, bulbScale: 0.72, shadowMap: 1024, bloom: 0.62 }
    : { dpr: 2.0, snow: 2100, stars: 420, bulbScale: 1.0, shadowMap: 2048, bloom: 0.78 };

  /* ------------------------------------------------------------------ 1. 渲染器 */
  var renderer;
  try {
    renderer = new WebGLRenderer({
      canvas: canvasEl,
      antialias: !isMobile,
      alpha: false,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    document.body.classList.add('no-webgl');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.dpr));
  renderer.setClearColor(0x04070f, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  var scene = new Scene();
  scene.fog = new FogExp2(0x0c1a33, 0.022);

  var camera = new PerspectiveCamera(42, 1, 0.1, 260);
  camera.position.set(0, 4.4, 12.6);

  /* ------------------------------------------------------------------ 2. 控制器 */
  var controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 3.15, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 0.8;
  controls.minPolarAngle = 0.55;
  controls.maxPolarAngle = 1.56;
  controls.autoRotate = !reduceMotion;
  controls.autoRotateSpeed = 0.55;

  var autoResumeAt = 0;
  controls.addEventListener('start', function () {
    autoResumeAt = performance.now() + 2800;
    controls.autoRotate = false;
  });
  controls.addEventListener('end', function () {
    autoResumeAt = performance.now() + 2800;
  });

  /* ------------------------------------------------------------------ 3. 小工具 */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  // 二维值噪声，用于把锥体表面揉成"树枝"的不规则感
  function hash2(x, y) {
    var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function noise2(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y);
    var xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash2(xi, yi), b = hash2(xi + 1, yi);
    var c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }

  function canvasTex(w, h, draw) {
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    var t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    return t;
  }

  // 球形柔光（星星 / 光池 / 星星光晕）
  function glowTexture(core, edge) {
    return canvasTex(128, 128, function (ctx) {
      var g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, core || 'rgba(255,246,220,1)');
      g.addColorStop(0.18, 'rgba(255,226,150,0.86)');
      g.addColorStop(0.45, 'rgba(255,186,84,0.30)');
      g.addColorStop(1, edge || 'rgba(255,170,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    });
  }

  // 冲击波圆环
  function ringTexture() {
    return canvasTex(256, 256, function (ctx) {
      ctx.translate(128, 128);
      for (var i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 92 + i * 1.1, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,232,180,' + (0.42 * (1 - i / 16)) + ')';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    });
  }


  /* ---- 主题用程序化贴图（全部现场生成，不引外部素材） ---- */
  function pixelTex(r, g, b) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(0, 0, 1, 1);
    var t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    return t;
  }
  var whiteTex = pixelTex(255, 255, 255);
  var blackTex = pixelTex(0, 0, 0);

  // 云纹 + 水波：中国风叶面的暗纹
  function brocadeTexture() {
    var t = canvasTex(512, 512, function (ctx, w, h) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(0,44,32,0.17)';
      ctx.lineWidth = 3;
      for (var row = 0; row < 9; row++) {
        ctx.beginPath();
        for (var x = 0; x <= w; x += 8) {
          var y = row * 58 + 28 + Math.sin(x * 0.043 + row * 1.7) * 9 + Math.sin(x * 0.012 + row) * 6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(0,44,32,0.22)';
      ctx.lineWidth = 2.4;
      for (var i = 0; i < 28; i++) {
        var cx = Math.random() * w, cy = Math.random() * h;
        ctx.beginPath();
        ctx.arc(cx, cy, 12, Math.PI * 0.15, Math.PI * 1.28);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 13, cy + 3, 7, Math.PI * 0.9, Math.PI * 2.1);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(206,166,88,0.55)';
      for (var j = 0; j < 44; j++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.6, 2.6);
      }
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }


  // 描金纹样：中国风叶面的金线暗纹（走 emissiveMap，只让纹路发金光）
  function filigreeTexture() {
    var t = canvasTex(512, 512, function (ctx, w, h) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2.4;
      for (var row = 0; row < 7; row++) {
        ctx.beginPath();
        for (var x = 0; x <= w; x += 10) {
          var y = row * 74 + 38 + Math.sin(x * 0.038 + row * 1.9) * 12 + Math.sin(x * 0.011 + row) * 7;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.lineWidth = 2.2;
      for (var i = 0; i < 24; i++) {
        var cx = Math.random() * w, cy = Math.random() * h;
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, Math.PI * 0.1, Math.PI * 1.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 15, cy + 4, 8, Math.PI * 0.85, Math.PI * 2.05);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      for (var j = 0; j < 64; j++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.2, 2.2);
      }
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(1.7, 1.7);
    return t;
  }

  // 祥云：奶白填充 + 金边 + 卷纹的装饰云，用于中国风天幕
  function cloudTexture() {
    return canvasTex(512, 256, function (ctx, w, h) {
      ctx.translate(70, 120);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(20, 30);
      ctx.bezierCurveTo(10, -22, 62, -50, 100, -24);
      ctx.bezierCurveTo(118, -88, 208, -96, 232, -32);
      ctx.bezierCurveTo(280, -50, 320, -10, 306, 32);
      ctx.bezierCurveTo(346, 44, 350, 86, 300, 88);
      ctx.lineTo(50, 88);
      ctx.bezierCurveTo(-4, 88, -14, 44, 20, 30);
      ctx.closePath();
      ctx.fillStyle = 'rgba(249,240,218,0.96)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212,164,84,0.95)';
      ctx.lineWidth = 7;
      ctx.stroke();

      // 卷纹
      ctx.strokeStyle = 'rgba(198,150,72,0.8)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(226, 40, 32, Math.PI * 0.25, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(120, 44, 24, Math.PI * 0.2, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(272, 62, 15, Math.PI * 0.3, Math.PI * 1.9);
      ctx.stroke();

    });
  }

  var filigreeTex = filigreeTexture();
  var cloudTex = cloudTexture();

  var brocadeTex = brocadeTexture();

  /* ------------------------------------------------------------------ 4. 天空与星空 */
  var skyMat = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new Color(0x050a18) },
      uMid: { value: new Color(0x102444) },
      uBottom: { value: new Color(0x071022) },
      uFog: { value: new Color(0x0c1a33) }
    },
    vertexShader: [
      'varying vec3 vPos;',
      'void main() {',
      '  vPos = position;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom; uniform vec3 uFog;',
      'varying vec3 vPos;',
      'void main() {',
      '  float h = normalize(vPos).y;',
      '  vec3 c = mix(uBottom, uMid, smoothstep(-0.55, 0.08, h));',
      '  c = mix(c, uTop, smoothstep(0.02, 0.8, h));',
      '  c = mix(uFog, c, smoothstep(0.0, 0.17, h));',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  });
  scene.add(new Mesh(new SphereGeometry(90, 32, 20), skyMat));

  (function buildStars() {
    var n = Q.stars;
    var pos = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(rnd(-0.15, 1));
      var r = rnd(52, 74);
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r * 0.85 + 4;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    var g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    var m = new PointsMaterial({
      size: isMobile ? 0.7 : 0.55,
      color: 0xcfe2ff,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
      depthWrite: false,
      fog: false,
      blending: AdditiveBlending
    });
    var p = new Points(g, m);
    p.frustumCulled = false;
    scene.add(p);
  })();

  /* ------------------------------------------------------------------ 5. 灯光 */
  var hemi = new HemisphereLight(0x9dc0ff, 0x0d1a2b, 0.52);
  scene.add(hemi);

  var moon = new DirectionalLight(0xbfd6ff, 1.55);
  moon.position.set(6.5, 13, 7.5);
  moon.castShadow = true;
  moon.shadow.mapSize.set(Q.shadowMap, Q.shadowMap);
  moon.shadow.camera.near = 2;
  moon.shadow.camera.far = 40;
  moon.shadow.camera.left = -9;
  moon.shadow.camera.right = 9;
  moon.shadow.camera.top = 12;
  moon.shadow.camera.bottom = -4;
  moon.shadow.bias = -0.0007;
  moon.shadow.normalBias = 0.028;
  moon.shadow.radius = 2.2;
  scene.add(moon);

  var keyWarm = new PointLight(0xffa14a, 6.5, 16, 2);
  keyWarm.position.set(3.2, 3.6, 3.4);
  scene.add(keyWarm);

  var rimCool = new PointLight(0x5f9dff, 6, 18, 2);
  rimCool.position.set(-4.2, 5.4, -3.6);
  scene.add(rimCool);

  /* ------------------------------------------------------------------ 6. 环境反射（给金属装饰） */
  var envMap = (function buildEnv() {
    var tex = canvasTex(256, 128, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#22355f');
      g.addColorStop(0.48, '#0b1428');
      g.addColorStop(1, '#04070e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // 几块暖色高光，让金属面有反射层次
      var blobs = [[0.22, 0.34, 34, 'rgba(255,196,120,0.9)'], [0.62, 0.26, 26, 'rgba(255,240,210,0.75)'], [0.84, 0.42, 30, 'rgba(130,180,255,0.6)']];
      blobs.forEach(function (b) {
        var rg = ctx.createRadialGradient(w * b[0], h * b[1], 0, w * b[0], h * b[1], b[2]);
        rg.addColorStop(0, b[3]);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);
      });
    });
    tex.mapping = EquirectangularReflectionMapping;
    var pmrem = new PMREMGenerator(renderer);
    var env = pmrem.fromEquirectangular(tex).texture;
    pmrem.dispose();
    tex.dispose();
    return env;
  })();

  /* ------------------------------------------------------------------ 7. 雪地与光池 */
  var groundMat = new MeshStandardMaterial({ color: 0x2a3a54, roughness: 0.96, metalness: 0.0 });
  var ground = new Mesh(new CircleGeometry(90, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 树下雪地暖光池
  var poolMat = new MeshBasicMaterial({
    map: glowTexture('rgba(255,236,206,0.85)', 'rgba(255,196,120,0)'),
    transparent: true,
    opacity: 0.17,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  var pool = new Mesh(new PlaneGeometry(11, 11), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.02;
  scene.add(pool);

  /* ------------------------------------------------------------------ 8. 圣诞树主体 */
  var tree = new Group();
  scene.add(tree);

  // 树干
  var trunkMat = new MeshStandardMaterial({ color: 0x3b2417, roughness: 0.95, metalness: 0.02 });
  var trunk = new Mesh(new CylinderGeometry(0.2, 0.34, 1.5, 16), trunkMat);
  trunk.position.y = 0.55;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  var LAYER_COUNT = 7;
  var layers = [];
  for (var i = 0; i < LAYER_COUNT; i++) {
    var t = i / (LAYER_COUNT - 1);
    layers.push({
      t: t,
      radius: 3.05 * Math.pow(1 - t, 1.06) + 0.34,
      height: 2.08 * (1 - 0.40 * t),
      baseY: 0.5 + t * 5.0,
      seed: i * 1.73 + 0.6
    });
  }

  // 把圆锥揉成"树枝褶皱"：径向正弦起伏 + 噪声，边缘做成波浪裙边
  function branchCone(radius, height, seed) {
    var geo = new ConeGeometry(radius, height, 64, 9, true);
    var pos = geo.attributes.position;
    var v = new Vector3();
    for (var k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      var rad = Math.sqrt(v.x * v.x + v.z * v.z);
      if (rad > 0.02) {
        var ang = Math.atan2(v.z, v.x);
        var ruffle = 1 + 0.125 * Math.sin(ang * 8 + seed * 3.1) + 0.06 * Math.sin(ang * 15 - seed * 1.7);
        var n = noise2(ang * 1.7 + seed * 5.0, v.y * 1.5 + seed) - 0.5;
        var scale = ruffle + n * 0.2;
        v.x *= scale;
        v.z *= scale;
        v.y += n * height * 0.10;
      }
      pos.setXYZ(k, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  var treeMats = [];        // 每层材质，主题切换时重着色
  var layerJitter = [];     // 每层轻微明暗差异，保留层次感
  var treeSnowUniforms = []; // 雪霜注入的 uniform，随主题变色

  layers.forEach(function (L, idx) {
    // 用 Physical 材质统一承载玻璃感 / 虹彩 / 涂层，纹理槽位常驻，
    // 换主题只替换贴图对象，不触发着色器重编译
    var mat = new MeshPhysicalMaterial({
      color: new Color(0x0e3a29),
      roughness: 0.86,
      metalness: 0.04,
      flatShading: true,
      side: DoubleSide,
      emissive: new Color(0x08251a),
      emissiveIntensity: 1.0,
      map: whiteTex,
      emissiveMap: blackTex,
      envMap: envMap,
      envMapIntensity: 0.0,
      iridescence: 0.0,
      iridescenceIOR: 1.32,
      clearcoat: 0.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 1.0
    });

    // 朝上的面挂一层薄霜（颜色由主题控制）
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uSnowTint = { value: new Color(0x9fb6dd) };
      shader.uniforms.uSnowAmount = { value: 0.30 };
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        '#include <common>\nuniform vec3 uSnowTint;\nuniform float uSnowAmount;'
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        [
          '#include <normal_fragment_begin>',
          'float snowMaskTop = smoothstep(0.55, 0.98, normal.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint, snowMaskTop * uSnowAmount);'
        ].join('\n')
      );
      treeSnowUniforms.push(shader.uniforms);
    };
    mat.customProgramCacheKey = function () { return 'tree-snow'; };

    treeMats.push(mat);
    layerJitter.push(rnd(0.9, 1.1));

    var mesh = new Mesh(branchCone(L.radius, L.height, L.seed), mat);
    mesh.position.y = L.baseY + L.height / 2;
    mesh.rotation.y = idx * 0.7;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    tree.add(mesh);
    L.mesh = mesh;
  });

  /* ------------------------------------------------------------------ 9. 螺旋彩灯 */
  var BULB_PALETTE = [
    new Color(0xffb347), // 琥珀
    new Color(0xff5f52), // 暖红
    new Color(0xfff0c4), // 暖白
    new Color(0x7fd4ff), // 冰蓝
    new Color(0xffd166)  // 金
  ];

  var bulbs = [];
  layers.forEach(function (L, li) {
    var turns = 2.4 + L.t * 2.0;
    var count = Math.max(10, Math.round((24 + L.radius * 13) * Q.bulbScale));
    for (var k = 0; k < count; k++) {
      var u = k / count;
      var y = L.baseY + u * L.height * 0.93 + 0.05;
      var r = L.radius * (1 - u) * 0.985 + 0.03;
      var ang = u * turns * Math.PI * 2 + li * 1.94;
      var pal = (Math.random() * BULB_PALETTE.length) | 0;
      bulbs.push({
        x: Math.cos(ang) * r,
        y: y,
        z: Math.sin(ang) * r,
        pal: pal,
        base: BULB_PALETTE[pal].clone(),
        phase: Math.random() * Math.PI * 2,
        speed: rnd(0.9, 2.6),
        bias: rnd(0.35, 1.0)
      });
    }
  });

  var bulbMesh = new InstancedMesh(
    new IcosahedronGeometry(0.088, 1),
    new MeshBasicMaterial({ color: 0xffffff, toneMapped: true }),
    bulbs.length
  );
  bulbMesh.frustumCulled = false;
  var dummy = new Object3D();
  bulbs.forEach(function (b, i) {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    dummy.updateMatrix();
    bulbMesh.setMatrixAt(i, dummy.matrix);
    bulbMesh.setColorAt(i, b.base);
  });
  bulbMesh.instanceMatrix.needsUpdate = true;
  if (bulbMesh.instanceColor) bulbMesh.instanceColor.setUsage(DynamicDrawUsage);
  tree.add(bulbMesh);

  /* ------------------------------------------------------------------ 10. 星星 */
  var starGroup = new Group();
  var starMat = null;
  starGroup.position.y = 6.86;
  tree.add(starGroup);

  (function buildStar() {
    var shape = new Shape();
    var pts = 5, outer = 0.80, inner = 0.32;
    for (var i = 0; i < pts * 2; i++) {
      var rr = (i % 2 === 0) ? outer : inner;
      var a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      var x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    shape.closePath();

    var geo = new ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSize: 0.055,
      bevelThickness: 0.055,
      bevelSegments: 2,
      curveSegments: 1
    });
    geo.center();

    var mat = new MeshStandardMaterial({
      color: 0xffd98a,
      emissive: 0xffc65a,
      emissiveIntensity: 0.9,
      metalness: 0.62,
      roughness: 0.28,
      envMap: envMap,
      envMapIntensity: 1.3
    });
    var star = new Mesh(geo, mat);
    star.castShadow = true;
    starGroup.add(star);
    starGroup.userData.star = star;
    starGroup.userData.mat = mat;
    starMat = mat;

    // 交叉一片，绕 Y 转 90°：任何视角都能读出五角星轮廓
    var cross = new Mesh(geo, mat);
    cross.rotation.y = Math.PI / 2;
    cross.castShadow = true;
    starGroup.add(cross);
    starGroup.userData.cross = cross;
  })();

  var starGlowTex = glowTexture('rgba(255,250,232,1)', 'rgba(255,190,80,0)');

  // 四芒星眩光
  var flareTex = canvasTex(256, 256, function (ctx) {
    var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 46);
    g.addColorStop(0, 'rgba(255,250,236,1)');
    g.addColorStop(0.55, 'rgba(255,226,160,0.35)');
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.translate(128, 128);
    for (var i = 0; i < 2; i++) {
      var lg = ctx.createLinearGradient(-124, 0, 124, 0);
      lg.addColorStop(0, 'rgba(255,232,186,0)');
      lg.addColorStop(0.5, 'rgba(255,248,226,0.5)');
      lg.addColorStop(1, 'rgba(255,232,186,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(-124, -1.3, 248, 2.6);
      ctx.rotate(Math.PI / 2);
    }
  });
  var starGlow = new Sprite(new SpriteMaterial({
    map: starGlowTex,
    color: 0xffd98a,
    transparent: true,
    opacity: 0.3,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  }));
  starGlow.scale.set(1.8, 1.8, 1);
  starGroup.add(starGlow);

  var starHalo = new Sprite(new SpriteMaterial({
    map: starGlowTex,
    color: 0xffa855,
    transparent: true,
    opacity: 0.045,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  }));
  starHalo.scale.set(3.6, 3.6, 1);
  starGroup.add(starHalo);

  var starFlare = new Sprite(new SpriteMaterial({
    map: flareTex,
    color: 0xfff0cc,
    transparent: true,
    opacity: 0.12,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  }));
  starFlare.scale.set(2.4, 2.4, 1);
  starGroup.add(starFlare);

  // 注意：点光源不能放在星星几何体内部，否则衰减会把它自己照爆
  var starLight = new PointLight(0xffd39a, 3.6, 14, 2);
  starLight.position.set(0, -2.4, 0.7);
  starGroup.add(starLight);

  /* ------------------------------------------------------------------ 11. 悬挂装饰 */
  var ORN_COLORS = [0xd62828, 0xf5c04e, 0xeef4ff, 0x2ec4b6];
  var threadMat = new MeshStandardMaterial({ color: 0xd9b25a, roughness: 0.5, metalness: 0.8 });
  var ornaments = [];
  var ornMats = [];   // {mat, idx} 主题切换时按新配色重着色
  var ringMats = [];  // 金色小环材质

  layers.forEach(function (L, li) {
    if (L.t > 0.86) return;                 // 顶端太小，不放
    var n = li === 0 ? 7 : (li < 3 ? 6 : 4);
    for (var k = 0; k < n; k++) {
      var ang = (k / n) * Math.PI * 2 + li * 0.9 + rnd(-0.18, 0.18);
      var rr = L.radius * rnd(0.86, 0.99);
      var pivot = new Object3D();
      pivot.position.set(Math.cos(ang) * rr, L.baseY + 0.04, Math.sin(ang) * rr);
      pivot.rotation.y = -ang;

      var swing = new Object3D();
      pivot.add(swing);

      var threadLen = rnd(0.26, 0.42);
      var thread = new Mesh(new CylinderGeometry(0.0065, 0.0065, threadLen, 3), threadMat);
      thread.position.y = -threadLen / 2;
      swing.add(thread);

      var ballR = rnd(0.11, 0.155);
      var ornIdx = (Math.random() * ORN_COLORS.length) | 0;
      var color = new Color(ORN_COLORS[ornIdx]);
      var ballMat = new MeshStandardMaterial({
        color: color,
        metalness: 0.92,
        roughness: 0.16,
        envMap: envMap,
        envMapIntensity: 1.5,
        emissive: color.clone().multiplyScalar(0.18),
        emissiveIntensity: 0.6
      });
      ornMats.push({ mat: ballMat, idx: ornIdx });
      var ball = new Mesh(new SphereGeometry(ballR, 20, 14), ballMat);
      ball.position.y = -threadLen - ballR * 0.86;
      ball.castShadow = true;
      swing.add(ball);

      // 少量金色小环，丰富造型
      if (Math.random() < 0.22) {
        var ringMat = new MeshStandardMaterial({ color: 0xf7cf7a, metalness: 1, roughness: 0.2, envMap: envMap, envMapIntensity: 1.6 });
        ringMats.push(ringMat);
        var ring = new Mesh(new TorusGeometry(ballR * 0.62, ballR * 0.16, 8, 18), ringMat);
        ring.rotation.x = Math.PI / 2.2;
        ring.position.y = -threadLen - ballR * 1.9;
        swing.add(ring);
      }

      swing.userData.phase = Math.random() * Math.PI * 2;
      swing.userData.speed = rnd(0.55, 1.0);
      ornaments.push(swing);
      tree.add(pivot);
    }
  });

  /* ------------------------------------------------------------------ 12. 礼盒 */
  var giftMats = [
    new MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.55, metalness: 0.08 }),
    new MeshStandardMaterial({ color: 0x1f5f4a, roughness: 0.6, metalness: 0.06 }),
    new MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.7, metalness: 0.04 })
  ];
  var giftRibbonMat = new MeshStandardMaterial({ color: 0xf3c667, roughness: 0.35, metalness: 0.75, envMap: envMap, envMapIntensity: 1.2 });
  (function buildGifts() {
    var giftMat = giftMats;
    var ribbonMat = giftRibbonMat;

    var list = [
      { p: [-3.55, 1.45], s: 0.80, rot: 0.35, m: 0 },
      { p: [3.30, 1.95], s: 0.66, rot: -0.5, m: 1 },
      { p: [-1.75, 3.55], s: 0.56, rot: 0.9, m: 2 },
      { p: [3.85, -0.85], s: 0.46, rot: 0.2, m: 0 }
    ];

    list.forEach(function (g) {
      var s = g.s;
      var box = new Mesh(new BoxGeometry(s, s * 0.82, s), giftMat[g.m]);
      box.position.set(g.p[0], s * 0.41, g.p[1]);
      box.rotation.y = g.rot;
      box.castShadow = true;
      box.receiveShadow = true;
      scene.add(box);

      var r1 = new Mesh(new BoxGeometry(s * 1.02, s * 0.84, s * 0.16), ribbonMat);
      r1.position.copy(box.position);
      r1.rotation.y = g.rot;
      r1.castShadow = true;
      scene.add(r1);

      var r2 = new Mesh(new BoxGeometry(s * 0.16, s * 0.84, s * 1.02), ribbonMat);
      r2.position.copy(box.position);
      r2.rotation.y = g.rot;
      r2.castShadow = true;
      scene.add(r2);
    });
  })();

  /* ------------------------------------------------------------------ 13. 飘雪 */
  var snowMat;
  var snowGeo;
  (function buildSnow() {
    var n = Q.snow;
    var pos = new Float32Array(n * 3);
    var size = new Float32Array(n);
    var phase = new Float32Array(n);
    var speed = new Float32Array(n);

    for (var i = 0; i < n; i++) {
      pos[i * 3] = rnd(-17, 17);
      pos[i * 3 + 1] = rnd(0, 27);
      pos[i * 3 + 2] = rnd(-17, 17);
      size[i] = rnd(0.45, 1.5);
      phase[i] = Math.random() * Math.PI * 2;
      speed[i] = rnd(0.7, 1.9);
    }

    snowGeo = new BufferGeometry();
    snowGeo.setAttribute('position', new BufferAttribute(pos, 3));
    snowGeo.setAttribute('aSize', new BufferAttribute(size, 1));
    snowGeo.setAttribute('aPhase', new BufferAttribute(phase, 1));
    snowGeo.setAttribute('aSpeed', new BufferAttribute(speed, 1));

    snowMat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGust: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 74.0 : 96.0 },
        uColorA: { value: new Color(0xcfe6ff) },
        uColorB: { value: new Color(0xffffff) },
        uColorC: { value: new Color(0xdfeaff) },
        uSpeedMul: { value: 1.0 },
        uSizeMul: { value: 1.0 },
        uAlpha: { value: 1.0 },
        uSwirl: { value: 1.0 }
      },
      vertexShader: [
        'attribute float aSize;',
        'attribute float aPhase;',
        'attribute float aSpeed;',
        'uniform float uTime; uniform float uGust; uniform float uPixelRatio; uniform float uSize;',
        'uniform float uSpeedMul; uniform float uSizeMul; uniform float uSwirl;',
        'varying float vAlpha;',
        'varying float vTint;',
        'void main() {',
        '  vec3 p = position;',
        '  p.y = mod(p.y - uTime * aSpeed * 0.85 * uSpeedMul + 40.0, 27.0) - 4.0;',
        '  p.x += (sin(uTime * 0.30 + aPhase) * 1.15 + sin(uTime * 0.11 + aPhase * 2.3) * 0.55) * uSwirl + uGust * (0.4 + aPhase * 0.35);',
        '  p.z += cos(uTime * 0.24 + aPhase * 1.3) * 1.0 * uSwirl;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float dist = max(-mv.z, 0.001);',
        '  gl_PointSize = min(aSize * uSize * uSizeMul * uPixelRatio / dist, 22.0 * uPixelRatio);',
        '  vAlpha = (0.30 + 0.70 * (0.5 + 0.5 * sin(uTime * 1.7 + aPhase * 5.0))) * smoothstep(0.2, 3.0, dist);',
        '  vTint = aPhase;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform float uAlpha;',
        'varying float vAlpha;',
        'varying float vTint;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float d = length(uv);',
        '  float a = smoothstep(0.5, 0.03, d);',
        '  a *= a;',
        '  float k = fract(vTint * 1.7);',
        '  vec3 col = k < 0.5 ? mix(uColorA, uColorB, k * 2.0) : mix(uColorB, uColorC, (k - 0.5) * 2.0);',
        '  gl_FragColor = vec4(col * 1.05, a * vAlpha * 0.55 * uAlpha);',
        '}'
      ].join('\n')
    });

    var points = new Points(snowGeo, snowMat);
    points.frustumCulled = false;
    scene.add(points);
  })();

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
        uSize: { value: isMobile ? 46.0 : 60.0 },
        uColor: { value: new Color(0xffc76a) },
        uAlpha: { value: 1.0 },
        uSpeedMul: { value: 1.0 },
        uSizeMul: { value: 1.0 }
      },
      vertexShader: [
        'attribute float aSize;',
        'attribute float aPhase;',
        'attribute float aSpeed;',
        'uniform float uTime; uniform float uPixelRatio; uniform float uSize;',
        'uniform float uSpeedMul; uniform float uSizeMul;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = position;',
        '  p.y = mod(p.y + uTime * aSpeed * 0.42 * uSpeedMul, 8.4);',
        '  p.x += sin(uTime * 0.55 + aPhase) * 0.55;',
        '  p.z += cos(uTime * 0.47 + aPhase * 1.7) * 0.55;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float dist = max(-mv.z, 0.001);',
        '  gl_PointSize = min(aSize * uSize * uSizeMul * uPixelRatio / dist, 14.0 * uPixelRatio);',
        '  float fade = smoothstep(8.4, 5.6, p.y) * smoothstep(0.0, 0.9, p.y);',
        '  vAlpha = fade * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.6 + aPhase * 4.0)));',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor; uniform float uAlpha;',
        'varying float vAlpha;',
        'void main() {',
        '  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));',
        '  gl_FragColor = vec4(uColor * 1.9, a * vAlpha * 0.75 * uAlpha);',
        '}'
      ].join('\n')
    });

    var pts = new Points(g, emberMat);
    pts.frustumCulled = false;
    scene.add(pts);
  })();

  /* ------------------------------------------------------------------ 14. 许愿爆发 */
  var BURST_N = isMobile ? 180 : 340;
  var burstGeo = new BufferGeometry();
  var burstMat;
  var burstPts;
  var burstRing;
  var burstT = -1;      // -1 表示未激活
  var burstDur = 1.5;

  (function buildBurst() {
    var dir = new Float32Array(BURST_N * 3);
    var spd = new Float32Array(BURST_N);
    var seed = new Float32Array(BURST_N);
    for (var i = 0; i < BURST_N; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(rnd(-1, 1));
      var r = 0.35 + Math.pow(Math.random(), 0.6);
      dir[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      dir[i * 3 + 1] = Math.cos(phi) * r * 0.85 + 0.25;
      dir[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
      spd[i] = rnd(0.55, 2.2);
      seed[i] = Math.random();
    }
    burstGeo.setAttribute('position', new BufferAttribute(new Float32Array(BURST_N * 3), 3));
    burstGeo.setAttribute('aDir', new BufferAttribute(dir, 3));
    burstGeo.setAttribute('aSpeed', new BufferAttribute(spd, 1));
    burstGeo.setAttribute('aSeed', new BufferAttribute(seed, 1));

    burstMat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uProgress: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uSize: { value: isMobile ? 150.0 : 200.0 },
        uColor: { value: new Color(0xffd9a0) }
      },
      vertexShader: [
        'attribute vec3 aDir;',
        'attribute float aSpeed;',
        'attribute float aSeed;',
        'uniform float uProgress; uniform float uPixelRatio; uniform float uSize;',
        'varying float vAlpha;',
        'void main() {',
        '  float p = clamp(uProgress, 0.0, 1.0);',
        '  float ease = 1.0 - pow(1.0 - p, 2.6);',
        '  vec3 pos = aDir * (aSpeed * ease * 5.2);',
        '  pos.y -= p * p * 2.6;',
        '  vec4 mv = modelViewMatrix * vec4(pos, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float dist = max(-mv.z, 0.001);',
        '  gl_PointSize = (aSeed * 0.9 + 0.45) * uSize * uPixelRatio / dist;',
        '  vAlpha = pow(1.0 - p, 1.7) * (0.45 + 0.55 * aSeed);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor;',
        'varying float vAlpha;',
        'void main() {',
        '  vec2 uv = gl_PointCoord - 0.5;',
        '  float a = smoothstep(0.5, 0.02, length(uv));',
        '  gl_FragColor = vec4(uColor * 1.6, a * vAlpha);',
        '}'
      ].join('\n')
    });

    burstPts = new Points(burstGeo, burstMat);
    burstPts.frustumCulled = false;
    burstPts.visible = false;
    starGroup.add(burstPts);

    burstRing = new Sprite(new SpriteMaterial({
      map: ringTexture(),
      color: 0xffe0a8,
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false
    }));
    burstRing.scale.set(1, 1, 1);
    starGroup.add(burstRing);
  })();

  var pulse = 0;        // 0..1 的瞬时脉冲，用于泛光/灯光爆闪
  var gust = 0;

  function wish() {
    burstT = 0;
    pulse = 1;
    gust = 2.6;
    burstPts.visible = true;
  }

  // 区分"拖拽"与"点击"
  var downPos = { x: 0, y: 0 };
  var moved = false;
  renderer.domElement.addEventListener('pointerdown', function (e) {
    downPos.x = e.clientX; downPos.y = e.clientY; moved = false;
  });
  renderer.domElement.addEventListener('pointermove', function (e) {
    if (Math.abs(e.clientX - downPos.x) > 6 || Math.abs(e.clientY - downPos.y) > 6) moved = true;
  });
  renderer.domElement.addEventListener('pointerup', function () {
    if (!moved) wish();
  });
  window.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'BUTTON' || tag === 'INPUT') return;
    if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); wish(); }
  });

  /* ------------------------------------------------------------------ 15. 后期泛光 */
  var composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  var bloomPass = new UnrealBloomPass(new Vector2(1280, 720), Q.bloom, 0.55, 0.86);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  /* ------------------------------------------------------------------ 16. 尺寸自适应 */
  var lastAspect = 0;

  function fitCamera() {
    var vFov = MathUtils.degToRad(camera.fov);
    var hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    var narrow = camera.aspect < 0.85;
    var needW = narrow ? 8.4 : 10.6;   // 世界宽度需求（含留白）
    var needH = narrow ? 9.8 : 11.9;   // 世界高度需求
    var distH = (needW / 2) / Math.tan(hFov / 2);
    var distV = (needH / 2) / Math.tan(vFov / 2);
    var dist = Math.max(distH, distV, 13.5);

    var dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(dir, dist);
    controls.minDistance = Math.min(6.4, dist * 0.72);
    controls.maxDistance = dist * 1.75;
    controls.update();
  }

  var currentDpr = Math.min(window.devicePixelRatio || 1, Q.dpr);

  // 动态降采样：帧率不达标时按档位降低渲染分辨率（只降不升）
  function applyDpr(pr) {
    currentDpr = pr;
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    composer.setSize(window.innerWidth, window.innerHeight);
    if (snowMat) snowMat.uniforms.uPixelRatio.value = pr;
    if (burstMat) burstMat.uniforms.uPixelRatio.value = pr;
    if (emberMat) emberMat.uniforms.uPixelRatio.value = pr;
  }

  function resize(force) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    camera.aspect = w / h;
    // 竖屏时拉大视场角，避免树被裁切
    camera.fov = camera.aspect < 0.85 ? 52 : 42;
    camera.updateProjectionMatrix();

    applyDpr(currentDpr);

    if (force || Math.abs(camera.aspect - lastAspect) > 0.06) {
      lastAspect = camera.aspect;
      fitCamera();
    }
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(false); }, 120);
  });

  resize(true);

  /* ================================================================== 主题系统 */
  function C(hex) { return new Color(hex); }

  // 每套主题 = 配色 + 光照 + 泛光 + 粒子 + 专属道具
  var THEMES = {
    classic: {
      label: '经典',
      ui: { title: 'Merry Christmas', eyebrow: 'December · 25' },
      sky: { top: C(0x050a18), mid: C(0x102444), bottom: C(0x071022), fog: C(0x0c1a33), density: 0.022 },
      ground: C(0x2a3a54),
      trunk: C(0x3b2417),
      pool: C(0xffe6c4),
      tree: { color: C(0x0e3a29), emissive: C(0x08251a), emissiveI: 1.0, snowTint: C(0x9fb6dd), snowAmount: 0.30, roughness: 0.86, metalness: 0.04, opacity: 1.0, envI: 0.0, iridescence: 0.0, clearcoat: 0.0 },
      metal: C(0xe8c884),
      bulbs: [C(0xffb347), C(0xff5f52), C(0xfff0c4), C(0x7fd4ff), C(0xffd166)],
      bulbGain: 1.0,
      orn: [C(0xd62828), C(0xf5c04e), C(0xeef4ff), C(0x2ec4b6)],
      gift: [C(0x9e1b24), C(0x1f5f4a), C(0xe8e2d0)],
      star: { color: C(0xffd98a), emissive: C(0xffc65a), emissiveI: 0.78, glow: C(0xffd98a), halo: C(0xffa855), flare: C(0xfff0cc), light: C(0xffd39a), lightI: 3.2, glowI: 0.82, glowScale: 0.95 },
      lights: { moon: C(0xbfd6ff), moonI: 1.55, hemiSky: C(0x9dc0ff), hemiGround: C(0x0d1a2b), hemiI: 0.52, key: C(0xffa14a), keyI: 6.5, rim: C(0x5f9dff), rimI: 6 },
      bloom: { strength: 0.78, radius: 0.55, threshold: 0.86, exposure: 1.08 },
      snow: { a: C(0xbde4ff), b: C(0xffffff), c: C(0xdfeaff), speed: 1.0, size: 1.0, alpha: 1.0, swirl: 1.0, normal: false },
      ember: { color: C(0xffc76a), alpha: 1.0, speed: 1.0, size: 1.0 },
      burst: C(0xffd9a0),
      props: {}
    },

    chinese: {
      label: '中国风',
      ui: { title: '圣诞快乐', eyebrow: '祥云 · 金枝' },
      sky: { top: C(0x0e1a44), mid: C(0x2b2a5e), bottom: C(0x3a2a3a), fog: C(0x2e2240), density: 0.02 },
      ground: C(0x8f6b44),
      trunk: C(0x4a2a18),
      pool: C(0xffcf86),
      tree: { color: C(0x1f6b3e), emissive: C(0xd8a94e), emissiveI: 0.95, snowTint: C(0x9ad8a8), snowAmount: 0.2, roughness: 0.62, metalness: 0.1, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },
      metal: C(0xf0c96a),
      bulbs: [C(0xffcf6b), C(0xff3b30), C(0xfff1c9), C(0x3fbf8f), C(0xe8b64c)],
      bulbGain: 1.05,
      orn: [C(0xc8161d), C(0xe8b64c), C(0xf7e7c4), C(0x2f8f6b)],
      gift: [C(0xa8121a), C(0x0f5c46), C(0xf3dfb8)],
      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 0.9, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 3.8, glowI: 1.0, glowScale: 1.05 },
      lights: { moon: C(0xffe0b8), moonI: 1.25, hemiSky: C(0xffd2a6), hemiGround: C(0x22120c), hemiI: 0.5, key: C(0xff9a52), keyI: 6.6, rim: C(0x8fb0ff), rimI: 5.2 },
      bloom: { strength: 0.82, radius: 0.6, threshold: 0.86, exposure: 1.07 },
      snow: { a: C(0xffd98a), b: C(0xffb347), c: C(0xfff0c0), speed: 0.7, size: 0.9, alpha: 0.85, swirl: 1.35, normal: false },
      ember: { color: C(0xffb347), alpha: 1.3, speed: 0.8, size: 1.1 },
      burst: C(0xffcf6b),
      props: { chinese: 1 }
    },

    cartoon: {
      label: '动画风',
      ui: { title: 'Happy Christmas', eyebrow: 'Ho Ho Ho' },
      sky: { top: C(0x16305c), mid: C(0x3a6ea8), bottom: C(0x77a7cf), fog: C(0x4a7cae), density: 0.019 },
      ground: C(0xd6ecfb),
      trunk: C(0x7d5540),
      pool: C(0xfff2cf),
      tree: { color: C(0x15924c), emissive: C(0x0b3d1f), emissiveI: 0.95, snowTint: C(0xffffff), snowAmount: 0.4, roughness: 0.8, metalness: 0.05, opacity: 1.0, envI: 0.05, iridescence: 0.0, clearcoat: 0.0 },
      metal: C(0xffe066),
      bulbs: [C(0xff5c8a), C(0xffd93d), C(0x4ad4ff), C(0x8affc1), C(0xffffff)],
      bulbGain: 0.95,
      orn: [C(0xff4d6d), C(0xffd93d), C(0x4ad4ff), C(0x8affc1)],
      gift: [C(0xff5c8a), C(0x4ad4ff), C(0xffd93d)],
      star: { color: C(0xfff36b), emissive: C(0xffb400), emissiveI: 1.0, glow: C(0xfff7a8), halo: C(0xffd93d), flare: C(0xffffff), light: C(0xfff0b0), lightI: 4.5, glowI: 1.1, glowScale: 1.15 },
      lights: { moon: C(0xffffff), moonI: 2.3, hemiSky: C(0xcfeaff), hemiGround: C(0x6f9bc0), hemiI: 0.48, key: C(0xfff0c0), keyI: 6.8, rim: C(0x9fd8ff), rimI: 5.5 },
      bloom: { strength: 0.5, radius: 0.85, threshold: 0.86, exposure: 1.14 },
      snow: { a: C(0xff3d75), b: C(0xffcf1f), c: C(0x22c4ff), speed: 0.55, size: 1.75, alpha: 1.35, swirl: 2.3, normal: true },
      ember: { color: C(0x8affc1), alpha: 0.85, speed: 0.9, size: 0.9 },
      burst: C(0xfff0a8),
      props: { cartoon: 1 }
    },

    crystal: {
      label: '水晶',
      ui: { title: 'Crystal Christmas', eyebrow: 'Frozen · Prism' },
      sky: { top: C(0x03071a), mid: C(0x0a1c3f), bottom: C(0x050d1e), fog: C(0x081429), density: 0.02 },
      ground: C(0x2a4a68),
      trunk: C(0x3a5a72),
      pool: C(0xbfe9ff),
      tree: { color: C(0x2aa8d8), emissive: C(0x0a3550), emissiveI: 0.45, snowTint: C(0xe8faff), snowAmount: 0.1, roughness: 0.04, metalness: 0.18, opacity: 0.68, envI: 1.9, iridescence: 1.0, clearcoat: 1.0 },
      metal: C(0xe6f6ff),
      bulbs: [C(0xe8f6ff), C(0xffffff), C(0xa8e0ff), C(0xff6b8a), C(0xc9b4ff)],
      bulbGain: 0.95,
      orn: [C(0xdff4ff), C(0xffffff), C(0xa8d8ff), C(0xff7a9c)],
      gift: [C(0xcfe8f7), C(0xb9d9ee), C(0xe8f4ff)],
      star: { color: C(0xf6fdff), emissive: C(0xbfe6ff), emissiveI: 0.75, glow: C(0xd8f2ff), halo: C(0x9fd8ff), flare: C(0xffffff), light: C(0xdff2ff), lightI: 3.2, glowI: 0.62, glowScale: 0.9 },
      lights: { moon: C(0xdfefff), moonI: 1.7, hemiSky: C(0xbfe0ff), hemiGround: C(0x0e1c2e), hemiI: 0.34, key: C(0xd6f0ff), keyI: 7.5, rim: C(0x7fb6ff), rimI: 6.5 },
      bloom: { strength: 0.7, radius: 0.56, threshold: 0.87, exposure: 1.06 },
      snow: { a: C(0xdff4ff), b: C(0xffffff), c: C(0xbfe6ff), speed: 0.8, size: 0.9, alpha: 0.9, swirl: 1.2, normal: false },
      ember: { color: C(0xbfe6ff), alpha: 1.1, speed: 0.7, size: 1.05 },
      burst: C(0xd8f2ff),
      props: { crystal: 1 }
    }
  };

  function deepClone(v) {
    if (v instanceof Color) return v.clone();
    if (Array.isArray(v)) return v.map(deepClone);
    if (v && typeof v === 'object') {
      var o = {};
      for (var k in v) o[k] = deepClone(v[k]);
      return o;
    }
    return v;
  }

  // 树体贴图按主题切换（不进入插值，避免纹理对象被渐变）
  var TREE_TEX = {
    classic: { map: whiteTex, emissive: blackTex },
    chinese: { map: brocadeTex, emissive: filigreeTex },
    cartoon: { map: whiteTex, emissive: blackTex },
    crystal: { map: whiteTex, emissive: blackTex }
  };

  var themeId = 'classic';
  var themeTarget = THEMES.classic;
  var cur = deepClone(THEMES.classic);

  /* ---------------------------------------------------------- 主题专属道具 */
  // 统一做透明度淡入淡出的容器
  var fadeUnits = [];

  function makeFadeUnit(key, group) {
    var mats = [];
    group.traverse(function (o) {
      if (!o.material) return;
      var list = Array.isArray(o.material) ? o.material : [o.material];
      for (var i = 0; i < list.length; i++) {
        if (mats.indexOf(list[i]) === -1) mats.push(list[i]);
      }
    });
    var base = mats.map(function (m) { return m.opacity; });
    group.visible = false;
    var unit = { key: key, group: group, mats: mats, base: base, fade: 0, target: 0 };
    fadeUnits.push(unit);
    return unit;
  }

  function applyFade(u) {
    u.group.visible = u.fade > 0.004;
    if (!u.group.visible) return;
    for (var i = 0; i < u.mats.length; i++) {
      u.mats[i].transparent = true;
      u.mats[i].opacity = u.base[i] * u.fade;
    }
  }

  /* ---- 中国风：宫灯 + 月洞门 ---- */
  var cnLant = new Group();
  cnLant.visible = false;
  tree.add(cnLant);

  var lanternGlowTex = glowTexture('rgba(255,210,150,1)', 'rgba(255,80,40,0)');

  (function buildLanterns() {
    var shellMat = new MeshStandardMaterial({
      color: 0xd8121c, emissive: 0xff3b28, emissiveIntensity: 1.05,
      roughness: 0.55, metalness: 0.05, transparent: true
    });
    var goldMat = new MeshStandardMaterial({
      color: 0xf0c96a, emissive: 0x5a3a08, metalness: 0.9, roughness: 0.3,
      envMap: envMap, envMapIntensity: 1.3, transparent: true
    });
    // 挂在每层裙边的下沿，保证在轮廓外侧可见
    var spots = [];
    [0, 1, 2, 3, 4, 5].forEach(function (li, i) {
      var L = layers[li];
      spots.push({
        a: i * 1.12 + 0.45,
        r: L.radius * 1.16 + 0.05,
        y: L.baseY + 0.1,
        s: 1.08 - i * 0.06
      });
    });
    spots.forEach(function (p) {
      var g = new Group();
      g.position.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r);
      g.rotation.y = -p.a;

      var line = new Mesh(new CylinderGeometry(0.005, 0.005, 0.26, 3), goldMat);
      line.position.y = -0.13;
      g.add(line);

      var capT = new Mesh(new CylinderGeometry(0.085, 0.085, 0.05, 10), goldMat);
      capT.position.y = -0.24;
      g.add(capT);

      var shell = new Mesh(new SphereGeometry(0.245, 18, 14), shellMat);
      shell.scale.set(1, 0.82, 1);
      shell.position.y = -0.46;
      shell.castShadow = true;
      g.add(shell);

      var capB = new Mesh(new CylinderGeometry(0.085, 0.085, 0.05, 10), goldMat);
      capB.position.y = -0.68;
      g.add(capB);

      var tassel = new Mesh(new CylinderGeometry(0.012, 0.038, 0.24, 6), goldMat);
      tassel.position.y = -0.83;
      g.add(tassel);

      var halo = new Sprite(new SpriteMaterial({
        map: lanternGlowTex, color: 0xff6a3a, transparent: true, opacity: 0.34,
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      halo.scale.set(0.8, 0.8, 1);
      halo.position.y = -0.46;
      g.add(halo);

      g.scale.setScalar(p.s);
      cnLant.add(g);
    });
    makeFadeUnit('chinese', cnLant);
  })();

  // 月洞门：一圈柔和金光，始终贴在树的背后
  function softRingTexture() {
    return canvasTex(256, 256, function (ctx) {
      ctx.translate(128, 128);
      for (var i = 7; i >= 1; i--) {
        ctx.beginPath();
        ctx.arc(0, 0, 97, 0, Math.PI * 2);
        ctx.lineWidth = 1.6 + i * 3.4;
        ctx.strokeStyle = 'rgba(255,214,140,' + (0.05 * i) + ')';
        ctx.stroke();
      }
    });
  }

  var cnGate = new Group();
  cnGate.visible = false;
  scene.add(cnGate);
  (function buildGate() {
    var tex = softRingTexture();
    [[9.6, 0.08, 0xffd27a], [11.6, 0.04, 0xff9a5a]].forEach(function (cfg) {
      var sp = new Sprite(new SpriteMaterial({
        map: tex, color: cfg[2], transparent: true, opacity: cfg[1],
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.scale.set(cfg[0], cfg[0], 1);
      cnGate.add(sp);
    });
    makeFadeUnit('chinese', cnGate);
  })();

  /* ---- 动画风：棉花糖云团 ---- */
  var ctSky = new Group();
  ctSky.visible = false;
  scene.add(ctSky);
  (function buildClouds() {
    var puff = glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
    var clouds = [
      { p: [-7.5, 6.2, -6.0], s: 7.5, c: 0xffd6ea, o: 0.5 },
      { p: [7.0, 7.0, -7.5], s: 8.5, c: 0xbfe6ff, o: 0.45 },
      { p: [-5.0, 3.4, -9.0], s: 6.0, c: 0xfff3c4, o: 0.35 },
      { p: [6.2, 3.0, -6.5], s: 5.2, c: 0xd9ffe6, o: 0.32 },
      { p: [0.5, 8.6, -9.5], s: 9.5, c: 0xffffff, o: 0.28 }
    ];
    clouds.forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: puff, color: c.c, transparent: true, opacity: c.o,
        blending: NormalBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c.p[0], c.p[1], c.p[2]);
      sp.scale.set(c.s, c.s * 0.72, 1);
      ctSky.add(sp);
    });
    makeFadeUnit('cartoon', ctSky);
  })();

  /* ---- 从树层几何里取出裙边顶点，连成一条闭合发光线 ---- */
  function rimLine(L, color, opacity, scaleMul, gain) {
    var geo = L.mesh.geometry;
    var pos = geo.attributes.position;
    var minY = Infinity, i;
    for (i = 0; i < pos.count; i++) if (pos.getY(i) < minY) minY = pos.getY(i);

    var pts = [];
    for (i = 0; i < pos.count; i++) {
      var y = pos.getY(i);
      if (y < minY + 0.02) {
        var x = pos.getX(i), z = pos.getZ(i);
        pts.push({ a: Math.atan2(z, x), x: x, y: y, z: z });
      }
    }
    pts.sort(function (p1, q1) { return p1.a - q1.a; });

    var arr = new Float32Array(pts.length * 3);
    for (i = 0; i < pts.length; i++) {
      arr[i * 3] = pts[i].x;
      arr[i * 3 + 1] = pts[i].y;
      arr[i * 3 + 2] = pts[i].z;
    }
    var g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(arr, 3));
    var lineColor = new Color(color);
    if (gain) lineColor.multiplyScalar(gain);
    var line = new LineLoop(g, new LineBasicMaterial({
      color: lineColor, transparent: true, opacity: opacity,
      blending: AdditiveBlending, depthWrite: false
    }));
    line.position.copy(L.mesh.position);
    line.rotation.copy(L.mesh.rotation);
    line.scale.copy(L.mesh.scale).multiplyScalar(scaleMul || 1.004);
    return line;
  }

  /* ---- 水晶：雪花结晶挂饰 + 地面冰雾 ---- */
  var crTree = new Group();
  crTree.visible = false;
  tree.add(crTree);

  var crSky = new Group();
  crSky.visible = false;
  scene.add(crSky);

  var crFlakes = [];

  (function buildCrystal() {
    function flakeShape(r) {
      var sh = new Shape();
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * Math.PI * 2;
        var a2 = a + Math.PI / 6;
        var px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
        sh.lineTo(Math.cos(a2) * r * 0.42, Math.sin(a2) * r * 0.42);
      }
      sh.closePath();
      return sh;
    }
    var flakeGeo = new ExtrudeGeometry(flakeShape(0.24), { depth: 0.02, bevelEnabled: false, curveSegments: 1 });
    flakeGeo.center();

    var flakeMat = new MeshPhysicalMaterial({
      color: 0xeaf8ff, emissive: 0x9fd8ff, emissiveIntensity: 0.85,
      metalness: 0.12, roughness: 0.05, transparent: true, opacity: 0.9,
      envMap: envMap, envMapIntensity: 2.2, side: DoubleSide, flatShading: true
    });

    layers.forEach(function (L, li) {
      if (L.t > 0.9) return;
      var n = li < 2 ? 3 : 2;
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2 + li * 1.3;
        var r = L.radius * 1.06;
        var f = new Mesh(flakeGeo, flakeMat);
        f.position.set(Math.cos(ang) * r, L.baseY - 0.14, Math.sin(ang) * r);
        f.rotation.y = -ang;
        f.rotation.z = Math.random() * Math.PI;
        f.userData.spin = rnd(-0.35, 0.35);
        crFlakes.push(f);
        crTree.add(f);
      }
    });

    var mistTex = glowTexture('rgba(226,246,255,1)', 'rgba(150,200,255,0)');
    [[-4.6, 0.9, 2.4, 5.6], [4.2, 0.8, 2.8, 6.2], [0, 0.55, 4.2, 7.4], [-2.2, 1.3, -2.4, 4.8]].forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: mistTex, color: 0xdff2ff, transparent: true, opacity: 0.32,
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.5, 1);
      crSky.add(sp);
    });

    makeFadeUnit('crystal', crTree);
    makeFadeUnit('crystal', crSky);
  })();

  /* ---- 中国风：金边 + 中国结/铜钱/金铃 + 祥云与金色远山 ---- */
  var cnEdge = new Group();
  cnEdge.visible = false;
  tree.add(cnEdge);

  var cnOrn = new Group();
  cnOrn.visible = false;
  tree.add(cnOrn);

  var cnSky = new Group();
  cnSky.visible = false;
  scene.add(cnSky);

  (function buildChineseExtra() {
    layers.forEach(function (L) {
      if (!L.mesh) return;
      cnEdge.add(rimLine(L, 0xf3cf7a, 1.0, 1.008, 2.8));
      cnEdge.add(rimLine(L, 0xfff0c8, 0.4, 0.994, 1.4));
    });

    var knotMat = new MeshStandardMaterial({
      color: 0xc8161d, emissive: 0x8c1010, emissiveIntensity: 0.55,
      roughness: 0.6, metalness: 0.05, transparent: true
    });
    var goldMat = new MeshStandardMaterial({
      color: 0xf0c96a, emissive: 0x6a4a10, metalness: 0.92, roughness: 0.26,
      envMap: envMap, envMapIntensity: 1.4, transparent: true
    });

    layers.forEach(function (L, li) {
      if (L.t > 0.82) return;
      var n = li < 2 ? 5 : (li < 4 ? 4 : 3);
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2 + li * 0.9 + 0.62;
        var r = L.radius * 1.2 + 0.04;
        var base = new Group();
        base.position.set(Math.cos(ang) * r, L.baseY + 0.02, Math.sin(ang) * r);
        base.rotation.y = -ang;
        base.scale.setScalar(1.45);

        var kind = (li + k) % 3;
        if (kind === 0) {
          var kn = new Mesh(new BoxGeometry(0.15, 0.15, 0.03), knotMat);
          kn.rotation.z = Math.PI / 4;
          kn.position.y = -0.15;
          base.add(kn);
          var tsl = new Mesh(new CylinderGeometry(0.008, 0.022, 0.15, 5), goldMat);
          tsl.position.y = -0.29;
          base.add(tsl);
        } else if (kind === 1) {
          var coin = new Mesh(new TorusGeometry(0.085, 0.022, 8, 16), goldMat);
          coin.position.y = -0.17;
          coin.rotation.x = Math.PI / 2.1;
          base.add(coin);
        } else {
          var bell = new Mesh(new SphereGeometry(0.075, 12, 10), goldMat);
          bell.position.y = -0.15;
          base.add(bell);
          var cone = new Mesh(new ConeGeometry(0.078, 0.1, 12), goldMat);
          cone.position.y = -0.23;
          cone.rotation.x = Math.PI;
          base.add(cone);
        }
        cnOrn.add(base);
      }
    });

    // 祥云：奶白金边的装饰云，铺在天幕两侧
    var cloudDefs = [
      [-12.5, 8.2, -10, 15.0, 0.92, 0.05],
      [13.2, 8.8, -11, 16.0, 0.86, -0.04],
      [-8.0, 5.2, -12, 10.5, 0.55, 0.1],
      [9.0, 4.6, -13, 11.5, 0.5, -0.09]
    ];
    cloudDefs.forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: cloudTex, color: 0xfff6e2, transparent: true, opacity: c[4],
        blending: NormalBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.3, 1);
      sp.material.rotation = c[5];
      cnSky.add(sp);
    });

    // 云后一层暖光，把云托出来
    var halo = glowTexture('rgba(255,232,180,1)', 'rgba(255,190,110,0)');
    [[-12, 7.8, -15, 20, 0.15], [12.5, 8.2, -16, 22, 0.13]].forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: halo, color: 0xffc98a, transparent: true, opacity: c[4],
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.32, 1);
      cnSky.add(sp);
    });

    // 金色远山
    var mountMat = new MeshStandardMaterial({
      color: 0x5a4640, emissive: 0x3a2410, emissiveIntensity: 0.55,
      roughness: 0.92, metalness: 0.08, flatShading: true, transparent: true
    });
    [[-20, -32, 8, 5.2], [-12, -36, 10, 7], [-3, -33, 9, 5.8], [5, -38, 11, 7.6], [14, -34, 9, 6],
      [23, -36, 10, 6.6], [-27, -38, 9, 6], [31, -32, 7, 4.4], [-34, -34, 8, 5], [1, -44, 12, 8.4]].forEach(function (m) {
      var cone = new Mesh(new ConeGeometry(m[2], m[3], 6), mountMat);
      cone.position.set(m[0], m[3] / 2 - 0.3, m[1]);
      cone.rotation.y = Math.random() * Math.PI;
      cone.scale.set(1.5, 1, 0.8);
      cnSky.add(cone);
    });

    makeFadeUnit('chinese', cnEdge);
    makeFadeUnit('chinese', cnOrn);
    makeFadeUnit('chinese', cnSky);
  })();

  /* ---------------------------------------------------------- 主题应用 */
  function lerpTheme(a, b, k) {
    for (var key in b) {
      if (key === 'props' || key === 'ui' || key === 'label') continue;
      var bv = b[key], av = a[key];
      if (bv instanceof Color) {
        av.lerp(bv, k);
      } else if (Array.isArray(bv)) {
        for (var i = 0; i < bv.length; i++) if (bv[i] instanceof Color) av[i].lerp(bv[i], k);
      } else if (bv && typeof bv === 'object') {
        lerpTheme(av, bv, k);
      } else if (typeof bv === 'number') {
        a[key] = av + (bv - av) * k;
      }
    }
  }

  function pushTheme() {
    // 天空 / 雾
    skyMat.uniforms.uTop.value.copy(cur.sky.top);
    skyMat.uniforms.uMid.value.copy(cur.sky.mid);
    skyMat.uniforms.uBottom.value.copy(cur.sky.bottom);
    skyMat.uniforms.uFog.value.copy(cur.sky.fog);
    scene.fog.color.copy(cur.sky.fog);
    scene.fog.density = cur.sky.density;

    groundMat.color.copy(cur.ground);
    trunkMat.color.copy(cur.trunk);
    poolMat.color.copy(cur.pool);

    // 树
    var texSet = TREE_TEX[themeId] || TREE_TEX.classic;
    for (var i = 0; i < treeMats.length; i++) {
      var tm = treeMats[i];
      tm.color.copy(cur.tree.color).multiplyScalar(layerJitter[i]);
      tm.emissive.copy(cur.tree.emissive);
      tm.emissiveIntensity = cur.tree.emissiveI;
      tm.roughness = cur.tree.roughness;
      tm.metalness = cur.tree.metalness;
      tm.opacity = cur.tree.opacity;
      tm.envMapIntensity = cur.tree.envI;
      tm.iridescence = cur.tree.iridescence;
      tm.clearcoat = cur.tree.clearcoat;
      tm.map = texSet.map;
      tm.emissiveMap = texSet.emissive;
    }
    for (var s = 0; s < treeSnowUniforms.length; s++) {
      treeSnowUniforms[s].uSnowTint.value.copy(cur.tree.snowTint);
      treeSnowUniforms[s].uSnowAmount.value = cur.tree.snowAmount;
    }

    // 彩灯 / 装饰 / 金属件
    for (var b = 0; b < bulbs.length; b++) bulbs[b].base.copy(cur.bulbs[bulbs[b].pal]);
    for (var o = 0; o < ornMats.length; o++) {
      var om = ornMats[o].mat;
      om.color.copy(cur.orn[ornMats[o].idx]);
      om.emissive.copy(cur.orn[ornMats[o].idx]).multiplyScalar(0.2);
    }
    threadMat.color.copy(cur.metal);
    for (var r = 0; r < ringMats.length; r++) ringMats[r].color.copy(cur.metal);
    giftRibbonMat.color.copy(cur.metal);
    for (var g = 0; g < giftMats.length; g++) giftMats[g].color.copy(cur.gift[g]);

    // 星星
    if (starMat) {
      starMat.color.copy(cur.star.color);
      starMat.emissive.copy(cur.star.emissive);
    }
    starGlow.material.color.copy(cur.star.glow);
    starHalo.material.color.copy(cur.star.halo);
    starFlare.material.color.copy(cur.star.flare);
    starLight.color.copy(cur.star.light);

    // 灯
    moon.color.copy(cur.lights.moon);
    moon.intensity = cur.lights.moonI;
    hemi.color.copy(cur.lights.hemiSky);
    hemi.groundColor.copy(cur.lights.hemiGround);
    hemi.intensity = cur.lights.hemiI;
    keyWarm.color.copy(cur.lights.key);
    keyWarm.intensity = cur.lights.keyI * (1 + 0.12 * Math.sin((elapsed || 0) * 0.5));
    rimCool.color.copy(cur.lights.rim);
    rimCool.intensity = cur.lights.rimI * (1 + 0.1 * Math.cos((elapsed || 0) * 0.33));

    // 粒子
    snowMat.uniforms.uColorA.value.copy(cur.snow.a);
    snowMat.uniforms.uColorB.value.copy(cur.snow.b);
    snowMat.uniforms.uColorC.value.copy(cur.snow.c);
    snowMat.uniforms.uSpeedMul.value = cur.snow.speed;
    snowMat.uniforms.uSizeMul.value = cur.snow.size;
    snowMat.uniforms.uAlpha.value = cur.snow.alpha;
    snowMat.uniforms.uSwirl.value = cur.snow.swirl;
    snowMat.blending = cur.snow.normal > 0.5 ? NormalBlending : AdditiveBlending;

    if (emberMat) {
      emberMat.uniforms.uColor.value.copy(cur.ember.color);
      emberMat.uniforms.uAlpha.value = cur.ember.alpha;
      emberMat.uniforms.uSpeedMul.value = cur.ember.speed;
      emberMat.uniforms.uSizeMul.value = cur.ember.size;
    }
    if (burstMat) burstMat.uniforms.uColor.value.copy(cur.burst);

    // 后期
    bloomPass.radius = cur.bloom.radius;
    bloomPass.threshold = cur.bloom.threshold;
    bloomPass.strength = cur.bloom.strength;
    renderer.toneMappingExposure = cur.bloom.exposure;
  }

  var gateDir = new Vector3();
  function updateGatePosition() {
    gateDir.copy(camera.position).sub(controls.target);
    gateDir.y = 0;
    if (gateDir.lengthSq() < 1e-6) gateDir.set(0, 0, 1);
    gateDir.normalize();
    cnGate.position.copy(controls.target).addScaledVector(gateDir, -9.5);
    cnGate.position.y = controls.target.y + 0.2;
  }

  function updateThemeTransition(dt) {
    var k = 1 - Math.exp(-dt * 6);
    lerpTheme(cur, themeTarget, k);
    for (var i = 0; i < fadeUnits.length; i++) {
      var u = fadeUnits[i];
      u.fade += (u.target - u.fade) * (1 - Math.exp(-dt * 7));
      if (Math.abs(u.target - u.fade) < 0.003) u.fade = u.target;
      applyFade(u);
    }
    pushTheme();

    if (cnGate.visible) updateGatePosition();

    if (crTree.visible) {
      for (var f = 0; f < crFlakes.length; f++) {
        crFlakes[f].rotation.z += crFlakes[f].userData.spin * dt;
      }
    }
  }

  var wmTitle = document.getElementById('wmTitle');
  var wmEyebrow = document.getElementById('wmEyebrow');
  var pickerEl = document.getElementById('themePicker');
  var pickerBtns = pickerEl ? pickerEl.querySelectorAll('button') : [];

  function setPickerState(id) {
    for (var i = 0; i < pickerBtns.length; i++) {
      pickerBtns[i].setAttribute('aria-pressed', pickerBtns[i].getAttribute('data-theme') === id ? 'true' : 'false');
    }
  }

  function applyTheme(id, instant) {
    var t = THEMES[id] || THEMES.classic;
    themeId = THEMES[id] ? id : 'classic';
    themeTarget = t;

    document.body.setAttribute('data-theme', themeId);
    if (wmTitle) wmTitle.textContent = t.ui.title;
    if (wmEyebrow) wmEyebrow.textContent = t.ui.eyebrow;
    setPickerState(themeId);

    for (var i = 0; i < fadeUnits.length; i++) {
      fadeUnits[i].target = (t.props && t.props[fadeUnits[i].key]) ? 1 : 0;
    }

    if (instant) {
      cur = deepClone(t);
      for (var j = 0; j < fadeUnits.length; j++) {
        fadeUnits[j].fade = fadeUnits[j].target;
        applyFade(fadeUnits[j]);
      }
      pushTheme();
      if (cnGate.visible) updateGatePosition();
    }
  }

  for (var bi = 0; bi < pickerBtns.length; bi++) {
    pickerBtns[bi].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme'), false);
    });
  }

  /* ================================================================== 音乐播放 */
  var CFG = window.CHRISTMAS_CONFIG || {};
  var MUSIC = CFG.music || {};
  var TRACKS = (MUSIC.tracks || []).filter(function (t) { return t && (t.url || t.title); });
  if (!TRACKS.length) TRACKS = [{ title: 'Jingle Bells · 内置', url: '' }];

  var volume = typeof MUSIC.volume === 'number' ? MUSIC.volume : 0.45;
  volume = Math.min(1, Math.max(0, volume));
  var trackIdx = 0;
  var isPlaying = false;
  var audioEl = null;
  var synth = null;

  var playerEl = document.getElementById('player');
  var plBtn = document.getElementById('plBtn');
  var plTitle = document.getElementById('plTitle');
  var volInput = document.getElementById('vol');

  function trackLabel(t) {
    if (t.url) return t.title || '在线音乐';
    return t.title || 'Jingle Bells · 内置';
  }

  function syncPlayerUI() {
    if (playerEl) playerEl.classList.toggle('is-playing', isPlaying);
    if (plBtn) plBtn.setAttribute('aria-label', isPlaying ? '暂停音乐' : '播放音乐');
    if (plTitle) plTitle.textContent = trackLabel(TRACKS[trackIdx]);
    if (volInput) volInput.value = String(Math.round(volume * 100));
  }

  /* ---- 内置合成：铃儿响叮当（在线链接不可用时的兜底）---- */
  var NOTE = {
    G3: 196.00, A3: 220.00, C4: 261.63, D4: 293.66, E4: 329.63,
    F4: 349.23, G4: 392.00, A4: 440.00, C5: 523.25
  };
  var SONG = [
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
    ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
    ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
    ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['E4', 1], ['E4', 2],
    ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
    ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5],
    ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
    ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4]
  ];
  var BEAT = 0.22;

  function synthNote(freq, when, dur) {
    var ctx = synth.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.15, when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.95);
    osc.connect(gain).connect(synth.master);
    osc.start(when);
    osc.stop(when + dur + 0.02);

    var osc2 = ctx.createOscillator();
    var gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    gain2.gain.setValueAtTime(0.0001, when);
    gain2.gain.exponentialRampToValueAtTime(0.045, when + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.55);
    osc2.connect(gain2).connect(synth.master);
    osc2.start(when);
    osc2.stop(when + dur);
  }

  function synthBass(freq, when, dur) {
    var ctx = synth.ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.09, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.9);
    osc.connect(gain).connect(synth.master);
    osc.start(when);
    osc.stop(when + dur);
  }

  function tickSynth() {
    if (!synth) return;
    var ctx = synth.ctx;
    var horizon = ctx.currentTime + 0.4;
    while (synth.next < horizon) {
      var item = SONG[synth.step % SONG.length];
      var dur = item[1] * BEAT;
      synthNote(NOTE[item[0]] || 0, synth.next, dur);
      if (synth.step % 8 === 0) synthBass(NOTE.G3, synth.next, BEAT * 3);
      synth.next += dur;
      synth.step++;
    }
  }

  function startSynth(onBlocked) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      if (onBlocked) onBlocked();
      return;
    }
    if (!synth) {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = volume * 0.85;
      master.connect(ctx.destination);
      synth = { ctx: ctx, master: master, step: 0, next: 0, timer: 0 };
    }

    var begin = function () {
      synth.master.gain.setTargetAtTime(volume * 0.85, synth.ctx.currentTime, 0.05);
      synth.step = 0;
      synth.next = synth.ctx.currentTime + 0.12;
      clearInterval(synth.timer);
      synth.timer = setInterval(tickSynth, 80);
      tickSynth();
    };

    // 上下文被自动播放策略挂起时，resume() 会等到有用户手势才 resolve；
    // 没恢复成功就不要排期，否则恢复瞬间会把攒下的音符一次性倒出来
    if (synth.ctx.state === 'suspended') {
      var pr = synth.ctx.resume();
      if (pr && pr.then) {
        pr.then(function () {
          if (synth.ctx.state === 'running') begin();
          else if (onBlocked) onBlocked();
        }).catch(function () {
          if (onBlocked) onBlocked();
        });
      } else if (onBlocked) {
        onBlocked();
      }
    } else {
      begin();
    }
  }

  function stopSynth() {
    if (!synth) return;
    clearInterval(synth.timer);
    synth.timer = 0;
    synth.master.gain.setTargetAtTime(0.0001, synth.ctx.currentTime, 0.05);
  }

  function startPlay() {
    var t = TRACKS[trackIdx];
    if (t.url) {
      if (!audioEl || audioEl.getAttribute('data-src') !== t.url) {
        if (audioEl) audioEl.pause();
        // 注意：three.js 也导出了 Audio 类，这里必须用 DOM 的 audio 元素
        audioEl = document.createElement('audio');
        audioEl.loop = true;
        audioEl.preload = 'auto';
        audioEl.setAttribute('data-src', t.url);
        audioEl.src = t.url;
        audioEl.volume = volume;
        audioEl.addEventListener('error', function () {
          // 在线链接失效 / 跨域拦截 → 自动回落到内置旋律
          audioEl = null;
          startSynth();
          if (plTitle) plTitle.textContent = 'Jingle Bells · 内置';
        });
      }
      var p = audioEl.play();
      if (p && p.catch) {
        p.catch(function () {
          startSynth();
          if (plTitle) plTitle.textContent = 'Jingle Bells · 内置';
        });
      }
    } else {
      startSynth();
    }
    isPlaying = true;
    syncPlayerUI();
  }

  function stopPlay() {
    if (audioEl) audioEl.pause();
    stopSynth();
    isPlaying = false;
    syncPlayerUI();
  }

  /* ---- 自动播放：能放就放，放不了就等第一次交互 ---- */
  var autostartPending = false;
  var userPaused = false;

  function setPending(on) {
    autostartPending = on;
    // 只切 class：一旦改动文字会让播放器宽度变化，按钮在 mousedown/up 之间位移，点击会打空
    if (playerEl) playerEl.classList.toggle('is-armed', on);
    if (plBtn) plBtn.setAttribute('aria-label', on ? '轻触页面即播放音乐' : (isPlaying ? '暂停音乐' : '播放音乐'));
  }

  function markUserPaused() {
    userPaused = true;
    disarmGesture();
    setPending(false);
  }

  var gestureArmed = false;
  function disarmGesture() {
    if (!gestureArmed) return;
    gestureArmed = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('touchstart', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  function onFirstGesture(e) {
    // 点播放按钮本身交给它自己的 click 处理，避免"启动后又被切到暂停"
    if (plBtn && (e.target === plBtn || plBtn.contains(e.target))) {
      disarmGesture();
      setPending(false);
      return;
    }
    if (userPaused) {
      disarmGesture();
      return;
    }
    disarmGesture();
    setPending(false);
    startPlay();
  }

  function armGesture() {
    if (gestureArmed || userPaused) return;
    gestureArmed = true;
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('touchstart', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
  }

  function tryAutostart() {
    var t = TRACKS[trackIdx];
    if (t.url) {
      if (!audioEl || audioEl.getAttribute('data-src') !== t.url) {
        if (audioEl) audioEl.pause();
        audioEl = document.createElement('audio');
        audioEl.loop = true;
        audioEl.preload = 'auto';
        audioEl.setAttribute('data-src', t.url);
        audioEl.src = t.url;
        audioEl.volume = volume;
        audioEl.addEventListener('error', function () {
          audioEl = null;
          startSynth(function () { setPending(true); armGesture(); });
        });
      }
      var pr = audioEl.play();
      if (pr && pr.then) {
        pr.then(function () {
          isPlaying = true;
          setPending(false);
          syncPlayerUI();
        }).catch(function () {
          // 被自动播放策略拦住：等第一次交互
          setPending(true);
          armGesture();
        });
      } else {
        isPlaying = true;
        syncPlayerUI();
      }
    } else {
      startSynth(function () {
        setPending(true);
        armGesture();
      });
      isPlaying = true;
      setPending(false);
      syncPlayerUI();
      // 合成器是异步 resume 的，稍后再确认一次是否真的跑起来了
      setTimeout(function () {
        if (synth && synth.ctx.state !== 'running' && !userPaused) {
          isPlaying = false;
          syncPlayerUI();
          setPending(true);
          armGesture();
        }
      }, 320);
    }
  }

  if (plBtn) {
    plBtn.addEventListener('click', function () {
      if (isPlaying) {
        stopPlay();
        markUserPaused();
      } else {
        userPaused = false;
        setPending(false);
        startPlay();
      }
    });
  }
  if (volInput) {
    volInput.addEventListener('input', function () {
      volume = Math.min(1, Math.max(0, Number(this.value) / 100));
      if (audioEl) audioEl.volume = volume;
      if (synth) {
        synth.master.gain.setTargetAtTime(isPlaying ? volume * 0.85 : 0.0001, synth.ctx.currentTime, 0.05);
      }
    });
  }
  // 多曲目时点标题切歌
  var plMeta = document.querySelector('.pl-meta');
  if (plMeta) {
    plMeta.addEventListener('click', function () {
      if (TRACKS.length < 2) return;
      var wasPlaying = isPlaying;
      if (isPlaying) stopPlay();
      trackIdx = (trackIdx + 1) % TRACKS.length;
      if (audioEl) { audioEl.pause(); audioEl = null; }
      syncPlayerUI();
      if (wasPlaying) startPlay();
    });
  }

  syncPlayerUI();
  applyTheme(CFG.defaultTheme || 'classic', true);

  // 进页面就试着响；被拦则等第一次交互（点/触/按键任意位置）
  if (MUSIC.autoplay !== false) tryAutostart();

  // 暴露少量接口：便于二次开发、外部按钮控制或自动化测试
  window.ChristmasTree = {
    applyTheme: function (id) { applyTheme(id, false); },
    play: function () { userPaused = false; setPending(false); startPlay(); },
    pause: function () { stopPlay(); markUserPaused(); },
    setVolume: function (v) {
      volume = Math.min(1, Math.max(0, v));
      if (audioEl) audioEl.volume = volume;
      if (synth) synth.master.gain.setTargetAtTime(volume * 0.85, synth.ctx.currentTime, 0.05);
      syncPlayerUI();
    },
    get theme() { return themeId; },
    get playing() { return isPlaying; },
    get volume() { return volume; }
  };

  /* ------------------------------------------------------------------ 17. 主循环 */
  var clock = new Clock();
  var elapsed = 0;
  var running = true;
  var tmpColor = new Color();
  var perfTime = 0;
  var perfFrames = 0;
  var perfDown = 0;
  var paletteWarm = new Color(0xffc06a);
  var paletteIce = new Color(0x8fd8ff);

  function animate() {
    requestAnimationFrame(animate);
    if (!running) return;

    var dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // 呼吸节奏
    var breath = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
    var slowBreath = 0.5 + 0.5 * Math.sin(elapsed * 0.45);

    // 主题过渡 + 属性淡入淡出 + 全量同步到材质
    updateThemeTransition(dt);

    // 相机自动旋转（用户操作后暂停片刻）
    controls.autoRotate = !reduceMotion && performance.now() > autoResumeAt;
    controls.autoRotateSpeed = 0.42 + slowBreath * 0.28;
    controls.target.y = 3.15 + Math.sin(elapsed * 0.42) * 0.07;
    controls.update();

    // 树体轻微摆动
    tree.rotation.z = Math.sin(elapsed * 0.38) * 0.006;
    tree.rotation.x = Math.cos(elapsed * 0.31) * 0.005;

    // 星星旋转 + 呼吸发光
    var star = starGroup.userData.star;
    if (star) {
      star.rotation.y = Math.sin(elapsed * 0.45) * 0.55;
      star.rotation.z = Math.sin(elapsed * 0.7) * 0.07;
      star.material.emissiveIntensity = cur.star.emissiveI * (1 + breath * 0.55 + pulse * 2.6);
    }
    var cross = starGroup.userData.cross;
    if (cross) {
      cross.rotation.y = Math.PI / 2 + Math.cos(elapsed * 0.45) * 0.55;
      cross.rotation.z = -Math.sin(elapsed * 0.7) * 0.07;
    }
    var gI = cur.star.glowI;
    starFlare.material.opacity = (0.1 + breath * 0.06 + pulse * 0.35) * gI;
    starFlare.material.rotation = elapsed * 0.12;
    starGlow.material.opacity = (0.22 + breath * 0.1 + pulse * 0.3) * gI;
    var gs = (1.7 + breath * 0.2 + pulse * 0.6) * cur.star.glowScale;
    starGlow.scale.set(gs, gs, 1);
    starHalo.material.opacity = (0.04 + slowBreath * 0.035 + pulse * 0.18) * gI;
    starHalo.scale.setScalar(3.6 * cur.star.glowScale);
    starLight.intensity = cur.star.lightI * (0.7 + breath * 0.45 + pulse * 2.2);

    // 彩灯闪烁
    for (var i = 0; i < bulbs.length; i++) {
      var b = bulbs[i];
      var s = 0.5 + 0.5 * Math.sin(elapsed * b.speed + b.phase);
      var wave = Math.sin(elapsed * 0.8 + b.y * 0.9) * 0.5 + 0.5;  // 由下往上的流光
      var bright = (0.22 + Math.pow(s, 2.0) * 1.55 * b.bias + wave * 0.4 + pulse * 0.85) * cur.bulbGain;
      tmpColor.copy(b.base).multiplyScalar(bright);
      // 偶发白光爆点
      if (s > 0.985) tmpColor.lerp(paletteIce, 0.6);
      bulbMesh.setColorAt(i, tmpColor);
    }
    if (bulbMesh.instanceColor) bulbMesh.instanceColor.needsUpdate = true;


    // 装饰球摆动
    for (var j = 0; j < ornaments.length; j++) {
      var o = ornaments[j];
      var ph = o.userData.phase, sp = o.userData.speed;
      o.rotation.z = Math.sin(elapsed * sp + ph) * 0.16;
      o.rotation.x = Math.cos(elapsed * sp * 0.78 + ph) * 0.1;
    }

    // 环境灯游走，让树身明暗流动
    keyWarm.position.set(Math.cos(elapsed * 0.28) * 3.8, 3.4 + Math.sin(elapsed * 0.5) * 0.5, Math.sin(elapsed * 0.28) * 3.8);
    rimCool.position.set(Math.cos(elapsed * 0.19 + 2.4) * 5.0, 5.2 + Math.cos(elapsed * 0.33) * 0.8, Math.sin(elapsed * 0.19 + 2.4) * 5.0);

    // 雪 + 光尘
    snowMat.uniforms.uTime.value = elapsed;
    if (emberMat) emberMat.uniforms.uTime.value = elapsed;
    gust = Math.max(0, gust - dt * 2.2);
    snowMat.uniforms.uGust.value = gust;

    // 光池呼吸
    pool.material.opacity = 0.36 + slowBreath * 0.14;

    // 许愿爆发
    if (burstT >= 0) {
      burstT += dt;
      var p = Math.min(burstT / burstDur, 1);
      burstMat.uniforms.uProgress.value = p;
      var ringScale = 0.8 + p * 11.5;
      burstRing.scale.set(ringScale, ringScale, 1);
      burstRing.material.opacity = Math.pow(1 - p, 1.6) * 0.85;
      if (p >= 1) { burstT = -1; burstPts.visible = false; burstRing.material.opacity = 0; }
    }

    pulse = Math.max(0, pulse - dt * 1.7);

    // 帧率守卫：连续偏慢就降一档分辨率
    perfTime += dt;
    perfFrames++;
    if (perfTime > 1.8) {
      var measured = perfFrames / perfTime;
      if (measured < 42 && perfDown < 2 && currentDpr > 1.0) {
        perfDown++;
        applyDpr(Math.max(1.0, currentDpr * 0.72));
      }
      perfTime = 0;
      perfFrames = 0;
    }
    bloomPass.strength = cur.bloom.strength + pulse * 0.4;
    renderer.toneMappingExposure = cur.bloom.exposure + pulse * 0.05;

    composer.render();
  }

  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) clock.getDelta();
  });

  animate();

  /* ------------------------------------------------------------------ 18. 收起加载层 */
  var loader = document.getElementById('loader');
  if (loader) {
    setTimeout(function () {
      loader.classList.add('is-hidden');
      document.body.classList.add('is-ready');
      setTimeout(function () { loader.remove(); }, 900);
    }, 320);
  }
})();
