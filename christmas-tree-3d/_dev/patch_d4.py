# -*- coding: utf-8 -*-
"""D4：赛博朋克面板提亮、光束收细、星与泛光收敛；中国风细节。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:80])
    s = s.replace(old, new, 1)


# ---------- 赛博朋克 ----------
rep("      tree: { color: C(0x122a4d), emissive: C(0xffffff), emissiveI: 1.5, snowTint: C(0x5ce8ff), snowAmount: 0.08, roughness: 0.3, metalness: 0.35, opacity: 0.92, envI: 0.8, iridescence: 0.2, clearcoat: 0.5 },",
    "      tree: { color: C(0x1b3a63), emissive: C(0xffffff), emissiveI: 2.0, snowTint: C(0x5ce8ff), snowAmount: 0.08, roughness: 0.35, metalness: 0.22, opacity: 0.95, envI: 0.9, iridescence: 0.18, clearcoat: 0.5 },")
rep("      star: { color: C(0xf2ffff), emissive: C(0x5ff0ff), emissiveI: 0.85, glow: C(0x9ff8ff), halo: C(0xff2bd6), flare: C(0xd8ffff), light: C(0x66e8ff), lightI: 4.2, glowI: 0.7, glowScale: 0.95 },",
    "      star: { color: C(0xe6ffff), emissive: C(0x5ff0ff), emissiveI: 0.7, glow: C(0x9ff8ff), halo: C(0xff2bd6), flare: C(0xd8ffff), light: C(0x66e8ff), lightI: 3.8, glowI: 0.55, glowScale: 0.9 },")
rep("      bloom: { strength: 0.85, radius: 0.6, threshold: 0.86, exposure: 1.05 },",
    "      bloom: { strength: 0.8, radius: 0.58, threshold: 0.88, exposure: 1.05 },")
rep("        new PlaneGeometry(2.4, 34),", "        new PlaneGeometry(1.3, 34),")
rep("          map: beamTex, color: beamColors[i % 4], transparent: true, opacity: 0.24,",
    "          map: beamTex, color: beamColors[i % 4], transparent: true, opacity: 0.17,")
rep("        '  gl_FragColor = vec4(uColor * (0.35 + line * 1.5) * pulse, line * fade * 0.3);',",
    "        '  gl_FragColor = vec4(uColor * (0.35 + line * 1.5) * pulse, line * fade * 0.24);',")

# ---------- 中国风 ----------
rep("      tree: { color: C(0x1a5233), emissive: C(0x122a0e), emissiveI: 0.9, snowTint: C(0xe8cf9a), snowAmount: 0.06, roughness: 0.62, metalness: 0.14, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },",
    "      tree: { color: C(0x1f6b3e), emissive: C(0x14300f), emissiveI: 0.95, snowTint: C(0xe8cf9a), snowAmount: 0.05, roughness: 0.6, metalness: 0.12, opacity: 1.0, envI: 0.45, iridescence: 0.0, clearcoat: 0.4 },")
rep("      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.5, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.0, glowI: 1.1, glowScale: 1.05 },",
    "      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.2, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.0, glowI: 0.95, glowScale: 1.0 },")

p.write_text(s, encoding="utf-8")
print("patch D4 ok")
