# -*- coding: utf-8 -*-
"""为场景接入主题系统：给材质命名、扩展着色器 uniform、暴露可重着色对象。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, count)


# ---------- 1. 地面材质命名 ----------
rep("""  var ground = new Mesh(
    new CircleGeometry(90, 64),
    new MeshStandardMaterial({ color: 0x2a3a54, roughness: 0.96, metalness: 0.0 })
  );""",
    """  var groundMat = new MeshStandardMaterial({ color: 0x2a3a54, roughness: 0.96, metalness: 0.0 });
  var ground = new Mesh(new CircleGeometry(90, 64), groundMat);""")

# ---------- 2. 光池材质命名 ----------
rep("""  var pool = new Mesh(
    new PlaneGeometry(11, 11),
    new MeshBasicMaterial({
      map: glowTexture('rgba(255,236,206,0.85)', 'rgba(255,196,120,0)'),
      transparent: true,
      opacity: 0.17,
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );""",
    """  var poolMat = new MeshBasicMaterial({
    map: glowTexture('rgba(255,236,206,0.85)', 'rgba(255,196,120,0)'),
    transparent: true,
    opacity: 0.17,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  var pool = new Mesh(new PlaneGeometry(11, 11), poolMat);""")

# ---------- 3. 树干材质命名 ----------
rep("""  var trunk = new Mesh(
    new CylinderGeometry(0.2, 0.34, 1.5, 16),
    new MeshStandardMaterial({ color: 0x3b2417, roughness: 0.95, metalness: 0.02 })
  );""",
    """  var trunkMat = new MeshStandardMaterial({ color: 0x3b2417, roughness: 0.95, metalness: 0.02 });
  var trunk = new Mesh(new CylinderGeometry(0.2, 0.34, 1.5, 16), trunkMat);""")

# ---------- 4. 树层材质：可重着色 + 雪霜 uniform ----------
rep("""  layers.forEach(function (L, idx) {
    var col = new Color(0x0e3a29);
    col.offsetHSL(rnd(-0.012, 0.012), rnd(-0.04, 0.03), rnd(-0.02, 0.035));
    var mesh = new Mesh(
      branchCone(L.radius, L.height, L.seed),
      new MeshStandardMaterial({
        color: col,
        roughness: 0.86,
        metalness: 0.04,
        flatShading: true,
        side: DoubleSide,
        emissive: new Color(0x08251a),
        emissiveIntensity: 1.0
      })
    );

    // 朝上的面挂一层薄霜
    mesh.material.onBeforeCompile = function (shader) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        [
          '#include <normal_fragment_begin>',
          'float snowMaskTop = smoothstep(0.55, 0.98, normal.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.74, 0.90), snowMaskTop * 0.30);'
        ].join('\\n')
      );
    };""",
    """  var treeMats = [];        // 每层材质，主题切换时重着色
  var layerJitter = [];     // 每层轻微明暗差异，保留层次感
  var treeSnowUniforms = []; // 雪霜注入的 uniform，随主题变色

  layers.forEach(function (L, idx) {
    var mat = new MeshStandardMaterial({
      color: new Color(0x0e3a29),
      roughness: 0.86,
      metalness: 0.04,
      flatShading: true,
      side: DoubleSide,
      emissive: new Color(0x08251a),
      emissiveIntensity: 1.0
    });

    // 朝上的面挂一层薄霜（颜色由主题控制）
    mat.onBeforeCompile = function (shader) {
      shader.uniforms.uSnowTint = { value: new Color(0x9fb6dd) };
      shader.uniforms.uSnowAmount = { value: 0.30 };
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        '#include <common>\\nuniform vec3 uSnowTint;\\nuniform float uSnowAmount;'
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        [
          '#include <normal_fragment_begin>',
          'float snowMaskTop = smoothstep(0.55, 0.98, normal.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint, snowMaskTop * uSnowAmount);'
        ].join('\\n')
      );
      treeSnowUniforms.push(shader.uniforms);
    };
    mat.customProgramCacheKey = function () { return 'tree-snow'; };

    treeMats.push(mat);
    layerJitter.push(rnd(0.9, 1.1));

    var mesh = new Mesh(branchCone(L.radius, L.height, L.seed), mat);""")

# ---------- 5. 彩灯记录调色板索引 ----------
rep("""      bulbs.push({
        x: Math.cos(ang) * r,
        y: y,
        z: Math.sin(ang) * r,
        base: pick(BULB_PALETTE),""",
    """      var pal = (Math.random() * BULB_PALETTE.length) | 0;
      bulbs.push({
        x: Math.cos(ang) * r,
        y: y,
        z: Math.sin(ang) * r,
        pal: pal,
        base: BULB_PALETTE[pal].clone(),""")

# ---------- 6. 星星材质暴露 ----------
rep("""    var star = new Mesh(geo, mat);
    star.castShadow = true;
    starGroup.add(star);
    starGroup.userData.star = star;""",
    """    var star = new Mesh(geo, mat);
    star.castShadow = true;
    starGroup.add(star);
    starGroup.userData.star = star;
    starGroup.userData.mat = mat;
    starMat = mat;""")
rep("""  var starGroup = new Group();
  starGroup.position.y = 6.86;""",
    """  var starGroup = new Group();
  var starMat = null;
  starGroup.position.y = 6.86;""")

# ---------- 7. 装饰球材质登记 ----------
rep("""  var ORN_COLORS = [0xd62828, 0xf5c04e, 0xeef4ff, 0x2ec4b6];
  var threadMat = new MeshStandardMaterial({ color: 0xd9b25a, roughness: 0.5, metalness: 0.8 });
  var ornaments = [];""",
    """  var ORN_COLORS = [0xd62828, 0xf5c04e, 0xeef4ff, 0x2ec4b6];
  var threadMat = new MeshStandardMaterial({ color: 0xd9b25a, roughness: 0.5, metalness: 0.8 });
  var ornaments = [];
  var ornMats = [];   // {mat, idx} 主题切换时按新配色重着色
  var ringMats = [];  // 金色小环材质""")

rep("""      var ballR = rnd(0.11, 0.155);
      var color = new Color(pick(ORN_COLORS));
      var ballMat = new MeshStandardMaterial({
        color: color,
        metalness: 0.92,
        roughness: 0.16,
        envMap: envMap,
        envMapIntensity: 1.5,
        emissive: color.clone().multiplyScalar(0.18),
        emissiveIntensity: 0.6
      });""",
    """      var ballR = rnd(0.11, 0.155);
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
      ornMats.push({ mat: ballMat, idx: ornIdx });""")

rep("""        var ring = new Mesh(
          new TorusGeometry(ballR * 0.62, ballR * 0.16, 8, 18),
          new MeshStandardMaterial({ color: 0xf7cf7a, metalness: 1, roughness: 0.2, envMap: envMap, envMapIntensity: 1.6 })
        );""",
    """        var ringMat = new MeshStandardMaterial({ color: 0xf7cf7a, metalness: 1, roughness: 0.2, envMap: envMap, envMapIntensity: 1.6 });
        ringMats.push(ringMat);
        var ring = new Mesh(new TorusGeometry(ballR * 0.62, ballR * 0.16, 8, 18), ringMat);""")

# ---------- 8. 礼盒材质暴露 ----------
rep("""  /* ------------------------------------------------------------------ 12. 礼盒 */
  (function buildGifts() {
    var giftMat = [
      new MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.55, metalness: 0.08 }),
      new MeshStandardMaterial({ color: 0x1f5f4a, roughness: 0.6, metalness: 0.06 }),
      new MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.7, metalness: 0.04 })
    ];
    var ribbonMat = new MeshStandardMaterial({ color: 0xf3c667, roughness: 0.35, metalness: 0.75, envMap: envMap, envMapIntensity: 1.2 });
""",
    """  /* ------------------------------------------------------------------ 12. 礼盒 */
  var giftMats = [
    new MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.55, metalness: 0.08 }),
    new MeshStandardMaterial({ color: 0x1f5f4a, roughness: 0.6, metalness: 0.06 }),
    new MeshStandardMaterial({ color: 0xe8e2d0, roughness: 0.7, metalness: 0.04 })
  ];
  var giftRibbonMat = new MeshStandardMaterial({ color: 0xf3c667, roughness: 0.35, metalness: 0.75, envMap: envMap, envMapIntensity: 1.2 });
  (function buildGifts() {
    var giftMat = giftMats;
    var ribbonMat = giftRibbonMat;
""")

p.write_text(s, encoding="utf-8")
print("patch A ok")
