# -*- coding: utf-8 -*-
"""D3：三套主题的光影配平 + 霓虹/金边增益 + 中国风远山与挂件调整。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:80])
    s = s.replace(old, new, 1)


rep("  function rimLine(L, color, opacity, scaleMul) {",
    "  function rimLine(L, color, opacity, scaleMul, gain) {")

rep("""    var line = new LineLoop(g, new LineBasicMaterial({
      color: color, transparent: true, opacity: opacity,
      blending: AdditiveBlending, depthWrite: false
    }));""",
    """    var lineColor = new Color(color);
    if (gain) lineColor.multiplyScalar(gain);
    var line = new LineLoop(g, new LineBasicMaterial({
      color: lineColor, transparent: true, opacity: opacity,
      blending: AdditiveBlending, depthWrite: false
    }));""")

rep("""      cbTree.add(rimLine(L, neon[i % 3], 0.9, 1.008));
      cbTree.add(rimLine(L, 0xffffff, 0.3, 0.996));""",
    """      cbTree.add(rimLine(L, neon[i % 3], 1.0, 1.01, 2.6));
      cbTree.add(rimLine(L, 0xffffff, 0.4, 0.996, 1.8));""")

rep("""      cnEdge.add(rimLine(L, 0xf3cf7a, 0.85, 1.006));
      cnEdge.add(rimLine(L, 0xfff0c8, 0.3, 0.994));""",
    """      cnEdge.add(rimLine(L, 0xf3cf7a, 0.95, 1.007, 1.9));
      cnEdge.add(rimLine(L, 0xfff0c8, 0.34, 0.994, 1.2));""")

# ---------- 水晶 ----------
rep("      tree: { color: C(0x9fe4ff), emissive: C(0x0d3a58), emissiveI: 0.5, snowTint: C(0xdff4ff), snowAmount: 0.12, roughness: 0.05, metalness: 0.0, opacity: 0.6, envI: 2.6, iridescence: 1.0, clearcoat: 1.0 },",
    "      tree: { color: C(0x63b6d8), emissive: C(0x0d3a58), emissiveI: 0.45, snowTint: C(0xdff4ff), snowAmount: 0.12, roughness: 0.045, metalness: 0.0, opacity: 0.72, envI: 1.6, iridescence: 1.0, clearcoat: 1.0 },")
rep("      star: { color: C(0xf6fdff), emissive: C(0xbfe6ff), emissiveI: 0.95, glow: C(0xd8f2ff), halo: C(0x9fd8ff), flare: C(0xffffff), light: C(0xdff2ff), lightI: 4.2, glowI: 1.05, glowScale: 1.0 },",
    "      star: { color: C(0xf6fdff), emissive: C(0xbfe6ff), emissiveI: 0.8, glow: C(0xd8f2ff), halo: C(0x9fd8ff), flare: C(0xffffff), light: C(0xdff2ff), lightI: 3.4, glowI: 0.7, glowScale: 0.95 },")
rep("      bloom: { strength: 0.92, radius: 0.7, threshold: 0.8, exposure: 1.1 },",
    "      bloom: { strength: 0.75, radius: 0.62, threshold: 0.87, exposure: 1.06 },")
rep("""      bulbGain: 1.05,
      orn: [C(0xdff4ff), C(0xffffff), C(0xa8d8ff), C(0xff7a9c)],""",
    """      bulbGain: 0.95,
      orn: [C(0xdff4ff), C(0xffffff), C(0xa8d8ff), C(0xff7a9c)],""")

# ---------- 赛博朋克 ----------
rep("      tree: { color: C(0x0a1830), emissive: C(0xffffff), emissiveI: 0.85, snowTint: C(0x5ce8ff), snowAmount: 0.1, roughness: 0.22, metalness: 0.55, opacity: 0.9, envI: 1.0, iridescence: 0.25, clearcoat: 0.55 },",
    "      tree: { color: C(0x122a4d), emissive: C(0xffffff), emissiveI: 1.5, snowTint: C(0x5ce8ff), snowAmount: 0.08, roughness: 0.3, metalness: 0.35, opacity: 0.92, envI: 0.8, iridescence: 0.2, clearcoat: 0.5 },")
rep("      star: { color: C(0xf2ffff), emissive: C(0x5ff0ff), emissiveI: 1.0, glow: C(0x9ff8ff), halo: C(0xff2bd6), flare: C(0xd8ffff), light: C(0x66e8ff), lightI: 4.6, glowI: 0.85, glowScale: 1.0 },",
    "      star: { color: C(0xf2ffff), emissive: C(0x5ff0ff), emissiveI: 0.85, glow: C(0x9ff8ff), halo: C(0xff2bd6), flare: C(0xd8ffff), light: C(0x66e8ff), lightI: 4.2, glowI: 0.7, glowScale: 0.95 },")
rep("      bloom: { strength: 0.95, radius: 0.66, threshold: 0.72, exposure: 1.1 },",
    "      bloom: { strength: 0.85, radius: 0.6, threshold: 0.86, exposure: 1.05 },")
rep("""      bulbGain: 1.1,
      orn: [C(0x00f0ff), C(0xff2bd6), C(0x9d7bff), C(0x00ffa3)],""",
    """      bulbGain: 0.95,
      orn: [C(0x00f0ff), C(0xff2bd6), C(0x9d7bff), C(0x00ffa3)],""")
rep("          map: beamTex, color: beamColors[i % 4], transparent: true, opacity: 0.42,",
    "          map: beamTex, color: beamColors[i % 4], transparent: true, opacity: 0.24,")

# ---------- 中国风 ----------
rep("      tree: { color: C(0x123c26), emissive: C(0x14260f), emissiveI: 0.95, snowTint: C(0xe8cf9a), snowAmount: 0.06, roughness: 0.58, metalness: 0.16, opacity: 1.0, envI: 0.45, iridescence: 0.0, clearcoat: 0.3 },",
    "      tree: { color: C(0x1a5233), emissive: C(0x122a0e), emissiveI: 0.9, snowTint: C(0xe8cf9a), snowAmount: 0.06, roughness: 0.62, metalness: 0.14, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },")
rep("      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 0.9, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 3.6, glowI: 1.0, glowScale: 1.05 },",
    "      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.5, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.0, glowI: 1.1, glowScale: 1.05 },")
rep("      bloom: { strength: 0.8, radius: 0.6, threshold: 0.84, exposure: 1.07 },",
    "      bloom: { strength: 0.82, radius: 0.6, threshold: 0.86, exposure: 1.07 },")

rep("""    [[-16, -26, 7, 5.5], [-7, -30, 9, 7], [4, -28, 8, 6], [14, -25, 6.5, 4.6], [22, -30, 8, 5.5]].forEach(function (m) {""",
    """    [[-22, -44, 9, 6.5], [-14, -50, 12, 9], [-4, -46, 10, 7.4], [6, -52, 13, 9.6], [16, -47, 10, 7],
      [26, -50, 11, 8], [-30, -52, 10, 7.4], [34, -44, 8, 5.4], [-38, -46, 9, 6.2], [2, -58, 14, 10]].forEach(function (m) {""")

rep("""      color: 0x54402e, emissive: 0x2a1c0c, emissiveIntensity: 0.5,
      roughness: 0.92, metalness: 0.08, flatShading: true, transparent: true""",
    """      color: 0x3a2c22, emissive: 0x1a1008, emissiveIntensity: 0.35,
      roughness: 0.92, metalness: 0.08, flatShading: true, transparent: true""")

rep("""        base.rotation.y = -ang;

        var kind = (li + k) % 3;""",
    """        base.rotation.y = -ang;
        base.scale.setScalar(1.45);

        var kind = (li + k) % 3;""")

rep("    [[9.6, 0.24, 0xffd27a], [11.6, 0.1, 0xff9a5a]].forEach(function (cfg) {",
    "    [[9.6, 0.18, 0xffd27a], [11.6, 0.08, 0xff9a5a]].forEach(function (cfg) {")

p.write_text(s, encoding="utf-8")
print("patch D3 ok")
