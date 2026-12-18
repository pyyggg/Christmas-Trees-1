# -*- coding: utf-8 -*-
"""第四轮：收敛雪霜强度、压住星芒过曝、地面回冷。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

subs = [
    # 雪霜：只在真正朝上的面留一点点
    ("'float snowMaskTop = smoothstep(0.10, 0.85, normal.y);',",
     "'float snowMaskTop = smoothstep(0.55, 0.98, normal.y);',"),
    ("'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.58, 0.70, 0.86), snowMaskTop * 0.5);'",
     "'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.74, 0.90), snowMaskTop * 0.30);'"),
    # 星芒收敛
    ("    ctx.fillStyle = g;\n    ctx.fillRect(0, 0, 256, 256);\n    ctx.translate(128, 128);",
     "    ctx.fillStyle = g;\n    ctx.fillRect(0, 0, 256, 256);\n    ctx.translate(128, 128);"),
    ("      lg.addColorStop(0.5, 'rgba(255,248,226,0.72)');",
     "      lg.addColorStop(0.5, 'rgba(255,248,226,0.5)');"),
    ("      ctx.fillRect(-124, -2.0, 248, 4.0);", "      ctx.fillRect(-124, -1.3, 248, 2.6);"),
    ("    opacity: 0.5,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starFlare.scale.set(3.2, 3.2, 1);",
     "    opacity: 0.26,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starFlare.scale.set(2.8, 2.8, 1);"),
    ("    starFlare.material.opacity = 0.34 + breath * 0.16 + pulse * 0.5;",
     "    starFlare.material.opacity = 0.2 + breath * 0.1 + pulse * 0.42;"),
    # 外圈光晕再淡
    ("    opacity: 0.12,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starHalo.scale.set(5.4, 5.4, 1);",
     "    opacity: 0.07,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starHalo.scale.set(4.4, 4.4, 1);"),
    # 地面回冷、光池更克制
    ("new MeshStandardMaterial({ color: 0x23334d, roughness: 0.96, metalness: 0.0 })",
     "new MeshStandardMaterial({ color: 0x2a3a54, roughness: 0.96, metalness: 0.0 })"),
    ("      opacity: 0.24,\n      blending: AdditiveBlending,\n      depthWrite: false,\n      fog: false",
     "      opacity: 0.17,\n      blending: AdditiveBlending,\n      depthWrite: false,\n      fog: false"),
    ("map: glowTexture('rgba(255,225,175,0.9)', 'rgba(255,180,90,0)'),",
     "map: glowTexture('rgba(255,236,206,0.85)', 'rgba(255,196,120,0)'),"),
]

for a, b in subs:
    if a not in s:
        raise SystemExit("miss: " + a[:70])
    s = s.replace(a, b)

p.write_text(s, encoding="utf-8")
print("ok")
