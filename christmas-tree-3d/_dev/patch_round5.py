# -*- coding: utf-8 -*-
"""第五轮：星星全面收光，让五角星轮廓读得出来。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

subs = [
    ("    var pts = 5, outer = 0.66, inner = 0.27;", "    var pts = 5, outer = 0.80, inner = 0.32;"),
    ("      color: 0xffe9b0,\n      emissive: 0xffbe4d,\n      emissiveIntensity: 1.15,",
     "      color: 0xffd98a,\n      emissive: 0xffb843,\n      emissiveIntensity: 0.55,"),
    ("      star.material.emissiveIntensity = 1.0 + breath * 0.6 + pulse * 3.2;",
     "      star.material.emissiveIntensity = 0.52 + breath * 0.34 + pulse * 2.4;"),
    ("    opacity: 0.42,", "    opacity: 0.22,"),
    ("  starGlow.scale.set(2.3, 2.3, 1);", "  starGlow.scale.set(1.8, 1.8, 1);"),
    ("    starGlow.material.opacity = 0.32 + breath * 0.16 + pulse * 0.3;",
     "    starGlow.material.opacity = 0.22 + breath * 0.1 + pulse * 0.3;"),
    ("    var gs = 2.05 + breath * 0.28 + pulse * 0.7;", "    var gs = 1.7 + breath * 0.2 + pulse * 0.6;"),
    ("    opacity: 0.07,", "    opacity: 0.045,"),
    ("  starHalo.scale.set(4.4, 4.4, 1);", "  starHalo.scale.set(3.6, 3.6, 1);"),
    ("    starHalo.material.opacity = 0.08 + slowBreath * 0.06 + pulse * 0.22;",
     "    starHalo.material.opacity = 0.04 + slowBreath * 0.035 + pulse * 0.18;"),
    ("    opacity: 0.26,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starFlare.scale.set(2.8, 2.8, 1);",
     "    opacity: 0.12,\n    blending: AdditiveBlending,\n    depthWrite: false,\n    fog: false\n  }));\n  starFlare.scale.set(2.4, 2.4, 1);"),
    ("    starFlare.material.opacity = 0.2 + breath * 0.1 + pulse * 0.42;",
     "    starFlare.material.opacity = 0.1 + breath * 0.06 + pulse * 0.35;"),
    ("new Vector2(1280, 720), Q.bloom, 0.62, 0.8", "new Vector2(1280, 720), Q.bloom, 0.55, 0.86"),
    ("    : { dpr: 2.0, snow: 2100, stars: 420, bulbScale: 1.0, shadowMap: 2048, bloom: 0.92 };",
     "    : { dpr: 2.0, snow: 2100, stars: 420, bulbScale: 1.0, shadowMap: 2048, bloom: 0.78 };"),
    ("    ? { dpr: 1.75, snow: 850, stars: 200, bulbScale: 0.72, shadowMap: 1024, bloom: 0.72 }",
     "    ? { dpr: 1.75, snow: 850, stars: 200, bulbScale: 0.72, shadowMap: 1024, bloom: 0.62 }"),
]

for a, b in subs:
    if a not in s:
        raise SystemExit("miss: " + a[:70])
    s = s.replace(a, b)

p.write_text(s, encoding="utf-8")
print("ok")
