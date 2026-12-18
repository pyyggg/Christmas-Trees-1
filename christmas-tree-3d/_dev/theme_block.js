  /* ================================================================== 18. 主题系统 */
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
      tree: { color: C(0x0e3a29), emissive: C(0x08251a), emissiveI: 1.0, snowTint: C(0x9fb6dd), snowAmount: 0.30 },
      metal: C(0xe8c884),
      bulbs: [C(0xffb347), C(0xff5f52), C(0xfff0c4), C(0x7fd4ff), C(0xffd166)],
      bulbGain: 1.0,
      orn: [C(0xd62828), C(0xf5c04e), C(0xeef4ff), C(0x2ec4b6)],
      gift: [C(0x9e1b24), C(0x1f5f4a), C(0xe8e2d0)],
      star: { color: C(0xffd98a), emissive: C(0xffc65a), emissiveI: 0.9, glow: C(0xffd98a), halo: C(0xffa855), flare: C(0xfff0cc), light: C(0xffd39a), lightI: 3.6, glowI: 1.0, glowScale: 1.0 },
      lights: { moon: C(0xbfd6ff), moonI: 1.55, hemiSky: C(0x9dc0ff), hemiGround: C(0x0d1a2b), hemiI: 0.52, key: C(0xffa14a), keyI: 6.5, rim: C(0x5f9dff), rimI: 6 },
      bloom: { strength: 0.78, radius: 0.55, threshold: 0.86, exposure: 1.08 },
      snow: { a: C(0xbde4ff), b: C(0xffffff), c: C(0xdfeaff), speed: 1.0, size: 1.0, alpha: 1.0, swirl: 1.0, normal: false },
      ember: { color: C(0xffc76a), alpha: 1.0, speed: 1.0, size: 1.0 },
      burst: C(0xffd9a0),
      props: {}
    },

    chinese: {
      label: '中国风',
      ui: { title: '圣诞快乐', eyebrow: '福 · 灯火可亲' },
      sky: { top: C(0x150309), mid: C(0x3d1017), bottom: C(0x0b0206), fog: C(0x1e0a0e), density: 0.023 },
      ground: C(0x37201e),
      trunk: C(0x4a2a18),
      pool: C(0xffcf86),
      tree: { color: C(0x0f3a28), emissive: C(0x1c2a12), emissiveI: 1.05, snowTint: C(0xe0c089), snowAmount: 0.20 },
      metal: C(0xf0c96a),
      bulbs: [C(0xffcf6b), C(0xff3b30), C(0xfff1c9), C(0xff9440), C(0xe8b64c)],
      bulbGain: 1.05,
      orn: [C(0xc8161d), C(0xe8b64c), C(0xf7e7c4), C(0x8c1c13)],
      gift: [C(0xa8121a), C(0x8c1c13), C(0xf3dfb8)],
      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.2, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.2, glowI: 1.15, glowScale: 1.05 },
      lights: { moon: C(0xffc9a0), moonI: 1.15, hemiSky: C(0xffb98a), hemiGround: C(0x1a0a08), hemiI: 0.5, key: C(0xff8a4a), keyI: 7.5, rim: C(0xffc06a), rimI: 7 },
      bloom: { strength: 0.95, radius: 0.6, threshold: 0.8, exposure: 1.1 },
      snow: { a: C(0xffd98a), b: C(0xffb347), c: C(0xfff0c0), speed: 0.72, size: 0.9, alpha: 0.85, swirl: 1.35, normal: false },
      ember: { color: C(0xffb347), alpha: 1.3, speed: 0.8, size: 1.1 },
      burst: C(0xffcf6b),
      props: { chinese: 1 }
    },

    cartoon: {
      label: '动画风',
      ui: { title: 'Happy Christmas', eyebrow: 'Ho Ho Ho' },
      sky: { top: C(0x16305c), mid: C(0x3a6ea8), bottom: C(0x77a7cf), fog: C(0x4a7cae), density: 0.019 },
      ground: C(0xbfe0f7),
      trunk: C(0x7d5540),
      pool: C(0xfff2cf),
      tree: { color: C(0x26995a), emissive: C(0x0f4a26), emissiveI: 1.1, snowTint: C(0xffffff), snowAmount: 0.5 },
      metal: C(0xffe066),
      bulbs: [C(0xff5c8a), C(0xffd93d), C(0x4ad4ff), C(0x8affc1), C(0xffffff)],
      bulbGain: 0.95,
      orn: [C(0xff4d6d), C(0xffd93d), C(0x4ad4ff), C(0x8affc1)],
      gift: [C(0xff5c8a), C(0x4ad4ff), C(0xffd93d)],
      star: { color: C(0xfff36b), emissive: C(0xffc400), emissiveI: 1.7, glow: C(0xfff7a8), halo: C(0xffd93d), flare: C(0xffffff), light: C(0xfff0b0), lightI: 5.5, glowI: 1.35, glowScale: 1.2 },
      lights: { moon: C(0xffffff), moonI: 2.5, hemiSky: C(0xcfeaff), hemiGround: C(0x9ec7e8), hemiI: 0.95, key: C(0xfff0c0), keyI: 9, rim: C(0x9fd8ff), rimI: 7.5 },
      bloom: { strength: 0.62, radius: 0.9, threshold: 0.8, exposure: 1.2 },
      snow: { a: C(0xff5c8a), b: C(0xffd93d), c: C(0x4ad4ff), speed: 0.55, size: 1.2, alpha: 1.15, swirl: 2.3, normal: true },
      ember: { color: C(0x8affc1), alpha: 0.85, speed: 0.9, size: 0.9 },
      burst: C(0xfff0a8),
      props: { cartoon: 1 }
    },

    tech: {
      label: '科技',
      ui: { title: 'MERRY XMAS', eyebrow: 'SYS.CHRISTMAS · v2.6' },
      sky: { top: C(0x01030a), mid: C(0x061a2b), bottom: C(0x020610), fog: C(0x041019), density: 0.027 },
      ground: C(0x061420),
      trunk: C(0x0a2028),
      pool: C(0x35e0ff),
      tree: { color: C(0x07222c), emissive: C(0x0a3a48), emissiveI: 1.15, snowTint: C(0x3ce6ff), snowAmount: 0.22 },
      metal: C(0x7bf7ff),
      bulbs: [C(0x00f0ff), C(0xff2bd6), C(0x7b5cff), C(0x00ffa3), C(0xffffff)],
      bulbGain: 1.15,
      orn: [C(0x00f0ff), C(0xff2bd6), C(0x7b5cff), C(0x00ffa3)],
      gift: [C(0x0a2b36), C(0x1a1030), C(0x08202a)],
      star: { color: C(0xd6ffff), emissive: C(0x2ff0ff), emissiveI: 1.9, glow: C(0x7bf7ff), halo: C(0xff2bd6), flare: C(0xc8faff), light: C(0x66e8ff), lightI: 6, glowI: 1.5, glowScale: 1.15 },
      lights: { moon: C(0x66a8ff), moonI: 1.0, hemiSky: C(0x2a6fff), hemiGround: C(0x000000), hemiI: 0.34, key: C(0x00e5ff), keyI: 7, rim: C(0xff2bd6), rimI: 8.5 },
      bloom: { strength: 1.15, radius: 0.7, threshold: 0.62, exposure: 1.12 },
      snow: { a: C(0x00f0ff), b: C(0x7b5cff), c: C(0xff2bd6), speed: 2.6, size: 0.55, alpha: 0.85, swirl: 0.15, normal: false },
      ember: { color: C(0x00f0ff), alpha: 1.4, speed: 1.7, size: 0.75 },
      burst: C(0x9ff8ff),
      props: { tech: 1 }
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

  var themeId = 'classic';
  var themeTarget = THEMES.classic;
  var cur = deepClone(THEMES.classic);

  /* ---------------------------------------------------------- 18.1 主题专属道具 */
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

  (function buildLanterns() {
    var shellMat = new MeshStandardMaterial({
      color: 0xd11b22, emissive: 0xff3b2f, emissiveIntensity: 1.2,
      roughness: 0.55, metalness: 0.05, transparent: true
    });
    var goldMat = new MeshStandardMaterial({
      color: 0xf0c96a, emissive: 0x5a3a08, metalness: 0.9, roughness: 0.3,
      envMap: envMap, envMapIntensity: 1.3, transparent: true
    });
    var spots = [
      { a: 0.4, r: 2.55, y: 1.05, s: 1.0 },
      { a: 2.2, r: 2.30, y: 1.55, s: 0.95 },
      { a: 3.7, r: 1.95, y: 2.25, s: 0.9 },
      { a: 5.1, r: 1.55, y: 2.95, s: 0.82 },
      { a: 1.0, r: 1.05, y: 3.95, s: 0.72 },
      { a: 4.3, r: 0.70, y: 4.85, s: 0.62 }
    ];
    spots.forEach(function (p) {
      var g = new Group();
      g.position.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r);

      var shell = new Mesh(new SphereGeometry(0.2, 16, 12), shellMat);
      shell.scale.set(1, 0.8, 1);
      shell.castShadow = true;
      g.add(shell);

      var capT = new Mesh(new CylinderGeometry(0.072, 0.072, 0.045, 10), goldMat);
      capT.position.y = 0.165;
      g.add(capT);
      var capB = new Mesh(new CylinderGeometry(0.072, 0.072, 0.045, 10), goldMat);
      capB.position.y = -0.165;
      g.add(capB);

      var line = new Mesh(new CylinderGeometry(0.005, 0.005, 0.42, 3), goldMat);
      line.position.y = 0.39;
      g.add(line);

      var tassel = new Mesh(new CylinderGeometry(0.012, 0.032, 0.26, 6), goldMat);
      tassel.position.y = -0.32;
      g.add(tassel);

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
    [[11.5, 0.30, 0xffd27a], [13.6, 0.14, 0xff9a5a]].forEach(function (cfg) {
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

  /* ---- 科技：线框 + 扫描环 + 地面网格 + 全息笼 ---- */
  var tcTree = new Group();
  tcTree.visible = false;
  tree.add(tcTree);

  var tcGround = new Group();
  tcGround.visible = false;
  scene.add(tcGround);

  var tcStar = new Group();
  tcStar.visible = false;
  starGroup.add(tcStar);

  var tcRingGroup = null;
  var tcHolo = null;

  (function buildTech() {
    // 线框叠加
    var wireMat = new MeshBasicMaterial({
      color: 0x2ff0ff, wireframe: true, transparent: true, opacity: 0.14,
      blending: AdditiveBlending, depthWrite: false
    });
    layers.forEach(function (L) {
      if (!L.mesh) return;
      var w = new Mesh(L.mesh.geometry, wireMat);
      w.position.copy(L.mesh.position);
      w.rotation.copy(L.mesh.rotation);
      w.scale.copy(L.mesh.scale).multiplyScalar(1.004);
      tcTree.add(w);
    });

    // 扫描环
    tcRingGroup = new Group();
    var ringDefs = [
      { y: 1.15, r: 2.75, c: 0x00f0ff },
      { y: 2.55, r: 2.05, c: 0xff2bd6 },
      { y: 3.85, r: 1.35, c: 0x00ffa3 },
      { y: 5.05, r: 0.78, c: 0x7b5cff }
    ];
    ringDefs.forEach(function (d) {
      var m = new Mesh(
        new TorusGeometry(d.r, 0.014, 6, 64),
        new MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      m.position.y = d.y;
      m.userData.y = d.y;
      tcRingGroup.add(m);
    });
    tcTree.add(tcRingGroup);

    // 地面网格
    var gridMat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
      uniforms: {
        uColor: { value: new Color(0x31e6ff) },
        uTime: { value: 0 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor; uniform float uTime;',
        'varying vec2 vUv;',
        'void main() {',
        '  vec2 q = abs(fract(vUv * 34.0) - 0.5);',
        '  float line = 1.0 - smoothstep(0.0, 0.035, min(q.x, q.y));',
        '  float d = length(vUv - 0.5) * 2.0;',
        '  float fade = smoothstep(1.0, 0.18, d);',
        '  float pulse = 0.72 + 0.28 * sin(uTime * 1.8 - d * 9.0);',
        '  float a = line * fade * 0.85;',
        '  gl_FragColor = vec4(uColor * (0.55 + line * 1.7) * pulse, a);',
        '}'
      ].join('\n')
    });
    var grid = new Mesh(new PlaneGeometry(64, 64), gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = 0.04;
    tcGround.add(grid);
    grid.userData.mat = gridMat;

    // 星星外圈全息笼
    var holoMat = new MeshBasicMaterial({ color: 0x8ff6ff, wireframe: true, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false });
    tcHolo = new Mesh(new OctahedronGeometry(1.15, 0), holoMat);
    tcStar.add(tcHolo);

    var ringM = [
      { r: 1.5, c: 0x2ff0ff, o: 0.6 },
      { r: 1.95, c: 0xff2bd6, o: 0.45 }
    ];
    ringM.forEach(function (d) {
      var m = new Mesh(
        new TorusGeometry(d.r, 0.012, 6, 56),
        new MeshBasicMaterial({ color: d.c, transparent: true, opacity: d.o, blending: AdditiveBlending, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      tcStar.add(m);
    });

    makeFadeUnit('tech', tcTree);
    makeFadeUnit('tech', tcGround);
    makeFadeUnit('tech', tcStar);
  })();

  /* ---------------------------------------------------------- 18.2 主题应用 */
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
    for (var i = 0; i < treeMats.length; i++) {
      treeMats[i].color.copy(cur.tree.color).multiplyScalar(layerJitter[i]);
      treeMats[i].emissive.copy(cur.tree.emissive);
      treeMats[i].emissiveIntensity = cur.tree.emissiveI;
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
    if (tcRingGroup && tcTree.visible) {
      for (var j = 0; j < tcRingGroup.children.length; j++) {
        var m = tcRingGroup.children[j];
        m.rotation.z = elapsed * (0.3 + j * 0.12) * (j % 2 ? -1 : 1);
        m.position.y = m.userData.y + Math.sin(elapsed * 0.7 + j) * 0.06;
      }
    }
    if (tcGround.visible) {
      var gm = tcGround.children[0].userData.mat;
      if (gm) gm.uniforms.uTime.value = elapsed;
    }
    if (tcHolo && tcStar.visible) {
      tcHolo.rotation.y = elapsed * 0.4;
      tcHolo.rotation.x = elapsed * 0.22;
      for (var k2 = 1; k2 < tcStar.children.length; k2++) {
        var rm = tcStar.children[k2];
        rm.rotation.z = elapsed * (0.5 + k2 * 0.3);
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

  /* ================================================================== 18.3 音乐播放 */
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

  function startSynth() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!synth) {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = volume * 0.85;
      master.connect(ctx.destination);
      synth = { ctx: ctx, master: master, step: 0, next: 0, timer: 0 };
    }
    if (synth.ctx.state === 'suspended') synth.ctx.resume();
    synth.master.gain.setTargetAtTime(volume * 0.85, synth.ctx.currentTime, 0.05);
    synth.step = 0;
    synth.next = synth.ctx.currentTime + 0.12;
    clearInterval(synth.timer);
    synth.timer = setInterval(tickSynth, 80);
    tickSynth();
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
        audioEl = new Audio();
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

  if (plBtn) {
    plBtn.addEventListener('click', function () {
      if (isPlaying) stopPlay(); else startPlay();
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
