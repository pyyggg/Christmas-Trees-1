# -*- coding: utf-8 -*-
"""D2：道具块重写——赛博朋克（霓虹描边/激光/网格）、水晶（结晶/冰雾）、中国风（金边/结钱铃/祥云远山）。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

start = s.index("  /* ---- 科技：线框 + 扫描环 + 地面网格 + 全息笼 ---- */")
end_marker = "    makeFadeUnit('tech', tcStar);\n  })();\n"
end = s.index(end_marker) + len(end_marker)

NEW = r'''  /* ---- 从树层几何里取出裙边顶点，连成一条闭合发光线 ---- */
  function rimLine(L, color, opacity, scaleMul) {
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
    var line = new LineLoop(g, new LineBasicMaterial({
      color: color, transparent: true, opacity: opacity,
      blending: AdditiveBlending, depthWrite: false
    }));
    line.position.copy(L.mesh.position);
    line.rotation.copy(L.mesh.rotation);
    line.scale.copy(L.mesh.scale).multiplyScalar(scaleMul || 1.004);
    return line;
  }

  /* ---- 赛博朋克：霓虹描边 + 扫描环 + 激光束 + 地面网格 ---- */
  var cbTree = new Group();
  cbTree.visible = false;
  tree.add(cbTree);

  var cbSky = new Group();
  cbSky.visible = false;
  scene.add(cbSky);

  var cbGround = new Group();
  cbGround.visible = false;
  scene.add(cbGround);

  var cbStar = new Group();
  cbStar.visible = false;
  starGroup.add(cbStar);

  var cbRings = null;

  (function buildCyberpunk() {
    // 每层裙边的霓虹描边：青 / 品红 / 紫 交替
    var neon = [0x2ff0ff, 0xff2bd6, 0x9d7bff];
    layers.forEach(function (L, i) {
      if (!L.mesh) return;
      cbTree.add(rimLine(L, neon[i % 3], 0.9, 1.008));
      cbTree.add(rimLine(L, 0xffffff, 0.3, 0.996));
    });

    // 扫描环
    cbRings = new Group();
    [[1.15, 2.78, 0x00f0ff], [2.55, 2.08, 0xff2bd6], [3.85, 1.38, 0x00ffa3], [5.05, 0.8, 0x9d7bff]].forEach(function (d) {
      var m = new Mesh(
        new TorusGeometry(d[1], 0.013, 6, 64),
        new MeshBasicMaterial({ color: d[2], transparent: true, opacity: 0.6, blending: AdditiveBlending, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      m.position.y = d[0];
      m.userData.y = d[0];
      cbRings.add(m);
    });
    cbTree.add(cbRings);

    // 背景激光束
    var beamTex = beamTexture();
    var beamColors = [0x00e5ff, 0xff2bd6, 0x7b5cff, 0x00ffa3];
    var beams = [
      [-13, -9, -0.22], [-8.5, -12, -0.13], [-4, -13.5, -0.06],
      [4, -13.5, 0.06], [8.5, -12, 0.13], [13, -9, 0.22]
    ];
    beams.forEach(function (b, i) {
      var m = new Mesh(
        new PlaneGeometry(2.4, 34),
        new MeshBasicMaterial({
          map: beamTex, color: beamColors[i % 4], transparent: true, opacity: 0.42,
          blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false
        })
      );
      m.position.set(b[0], 9, b[1]);
      m.rotation.z = b[2];
      cbSky.add(m);
    });

    // 地面霓虹网格
    var gridMat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
      uniforms: { uColor: { value: new Color(0xff4fe0) }, uTime: { value: 0 } },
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
        '  vec2 q = abs(fract(vUv * 30.0) - 0.5);',
        '  float line = 1.0 - smoothstep(0.0, 0.04, min(q.x, q.y));',
        '  float d = length(vUv - 0.5) * 2.0;',
        '  float fade = smoothstep(1.0, 0.14, d);',
        '  float pulse = 0.7 + 0.3 * sin(uTime * 1.6 - d * 8.0);',
        '  gl_FragColor = vec4(uColor * (0.35 + line * 1.5) * pulse, line * fade * 0.3);',
        '}'
      ].join('\n')
    });
    var grid = new Mesh(new PlaneGeometry(64, 64), gridMat);
    grid.rotation.x = -Math.PI / 2;
    grid.position.y = 0.04;
    cbGround.add(grid);
    grid.userData.mat = gridMat;

    // 星星外圈霓虹环
    [[1.55, 0x2ff0ff, 0.6], [1.95, 0xff2bd6, 0.45]].forEach(function (d) {
      var m = new Mesh(
        new TorusGeometry(d[0], 0.012, 6, 56),
        new MeshBasicMaterial({ color: d[1], transparent: true, opacity: d[2], blending: AdditiveBlending, depthWrite: false })
      );
      m.rotation.x = Math.PI / 2;
      cbStar.add(m);
    });

    makeFadeUnit('cyberpunk', cbTree);
    makeFadeUnit('cyberpunk', cbSky);
    makeFadeUnit('cyberpunk', cbGround);
    makeFadeUnit('cyberpunk', cbStar);
  })();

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
      cnEdge.add(rimLine(L, 0xf3cf7a, 0.85, 1.006));
      cnEdge.add(rimLine(L, 0xfff0c8, 0.3, 0.994));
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
      var n = li < 2 ? 3 : 2;
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2 + li * 0.9 + 0.62;
        var r = L.radius * 1.09;
        var base = new Group();
        base.position.set(Math.cos(ang) * r, L.baseY + 0.02, Math.sin(ang) * r);
        base.rotation.y = -ang;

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

    // 祥云
    var puff = glowTexture('rgba(255,240,205,1)', 'rgba(255,200,120,0)');
    [[-8, 2.4, -10, 9, 0.3], [7.5, 3.2, -11, 10, 0.26], [-3.5, 1.5, -13, 11, 0.22], [4.5, 5.6, -12, 8, 0.2]].forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: puff, color: 0xffe0a8, transparent: true, opacity: c[4],
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.62, 1);
      cnSky.add(sp);
    });

    // 金色远山
    var mountMat = new MeshStandardMaterial({
      color: 0x54402e, emissive: 0x2a1c0c, emissiveIntensity: 0.5,
      roughness: 0.92, metalness: 0.08, flatShading: true, transparent: true
    });
    [[-16, -26, 7, 5.5], [-7, -30, 9, 7], [4, -28, 8, 6], [14, -25, 6.5, 4.6], [22, -30, 8, 5.5]].forEach(function (m) {
      var cone = new Mesh(new ConeGeometry(m[2], m[3], 5), mountMat);
      cone.position.set(m[0], m[3] / 2 - 0.3, m[1]);
      cone.rotation.y = Math.random() * Math.PI;
      cnSky.add(cone);
    });

    makeFadeUnit('chinese', cnEdge);
    makeFadeUnit('chinese', cnOrn);
    makeFadeUnit('chinese', cnSky);
  })();
'''

s = s[:start] + NEW + s[end:]

# ---------------------------------------------------------------- 动画：改名 + 结晶自转
old_anim = """    if (cnGate.visible) updateGatePosition();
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
    }"""
new_anim = """    if (cnGate.visible) updateGatePosition();

    if (cbRings && cbTree.visible) {
      for (var j = 0; j < cbRings.children.length; j++) {
        var cm = cbRings.children[j];
        cm.rotation.z = elapsed * (0.28 + j * 0.12) * (j % 2 ? -1 : 1);
        cm.position.y = cm.userData.y + Math.sin(elapsed * 0.7 + j) * 0.06;
      }
    }
    if (cbGround.visible) {
      var gmat = cbGround.children[0].userData.mat;
      if (gmat) gmat.uniforms.uTime.value = elapsed;
    }
    if (cbStar.visible) {
      for (var k2 = 0; k2 < cbStar.children.length; k2++) {
        cbStar.children[k2].rotation.z = elapsed * (0.5 + k2 * 0.35);
      }
    }
    if (crTree.visible) {
      for (var f = 0; f < crFlakes.length; f++) {
        crFlakes[f].rotation.z += crFlakes[f].userData.spin * dt;
      }
    }"""
if old_anim not in s:
    raise SystemExit("MISS anim")
s = s.replace(old_anim, new_anim, 1)

p.write_text(s, encoding="utf-8")
print("patch D2 ok")
