# -*- coding: utf-8 -*-
"""第二轮视觉调优：地平线融合 / 星星曝光 / 树体层次与自发光 / 构图。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

subs = [
    # 天空在地平线处压成雾色，和远处地面无缝相接
    ("""      uTop: { value: new Color(0x050a18) },
      uMid: { value: new Color(0x102444) },
      uBottom: { value: new Color(0x071022) }""",
     """      uTop: { value: new Color(0x050a18) },
      uMid: { value: new Color(0x102444) },
      uBottom: { value: new Color(0x071022) },
      uFog: { value: new Color(0x0c1a33) }"""),
    ("""      'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom;',""",
     """      'uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uBottom; uniform vec3 uFog;',"""),
    ("""      '  c = mix(c, uTop, smoothstep(0.02, 0.8, h));',""",
     """      '  c = mix(c, uTop, smoothstep(0.02, 0.8, h));',
      '  c = mix(uFog, c, smoothstep(0.0, 0.17, h));',"""),
    # 树体加重做层次，加一点自发光避免内部死黑
    ("""    var mesh = new Mesh(
      branchCone(L.radius, L.height, L.seed),
      new MeshStandardMaterial({
        color: col,
        roughness: 0.88,
        metalness: 0.04,
        flatShading: true,
        side: DoubleSide
      })
    );""",
     """    var mesh = new Mesh(
      branchCone(L.radius, L.height, L.seed),
      new MeshStandardMaterial({
        color: col,
        roughness: 0.86,
        metalness: 0.04,
        flatShading: true,
        side: DoubleSide,
        emissive: new Color(0x061b12),
        emissiveIntensity: 1.0
      })
    );"""),
    ("      height: 1.95 * (1 - 0.42 * t),", "      height: 2.08 * (1 - 0.40 * t),"),
    ("  starGroup.position.y = 6.68;", "  starGroup.position.y = 6.86;"),
    # 星星别过曝，保留五角形状
    ("""      color: 0xffe9b0,
      emissive: 0xffbe4d,
      emissiveIntensity: 2.2,""",
     """      color: 0xffe9b0,
      emissive: 0xffbe4d,
      emissiveIntensity: 1.15,"""),
    ("      star.material.emissiveIntensity = 1.9 + breath * 1.3 + pulse * 5.0;",
     "      star.material.emissiveIntensity = 1.05 + breath * 0.65 + pulse * 3.4;"),
    ("    starGlow.material.opacity = 0.45 + breath * 0.2 + pulse * 0.3;",
     "    starGlow.material.opacity = 0.32 + breath * 0.16 + pulse * 0.3;"),
    # 光池柔和一些
    ("      opacity: 0.34,\n      blending: AdditiveBlending,\n      depthWrite: false,\n      fog: false",
     "      opacity: 0.24,\n      blending: AdditiveBlending,\n      depthWrite: false,\n      fog: false"),
    # 泛光阈值提高，只有真正的光源发亮
    ("new Vector2(1280, 720), Q.bloom, 0.68, 0.62", "new Vector2(1280, 720), Q.bloom, 0.7, 0.72"),
    # 构图：树再占满一点
    ("var needH = 12.0;   // 世界高度需求", "var needH = 11.0;   // 世界高度需求"),
    ("  controls.target.set(0, 3.2, 0);", "  controls.target.set(0, 3.05, 0);"),
    ("    controls.target.y = 3.2 + Math.sin(elapsed * 0.42) * 0.07;",
     "    controls.target.y = 3.05 + Math.sin(elapsed * 0.42) * 0.07;"),
]

for a, b in subs:
    assert a in s, a[:60]
    s = s.replace(a, b)

p.write_text(s, encoding="utf-8")
print("ok")
