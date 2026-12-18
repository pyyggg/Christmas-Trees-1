# -*- coding: utf-8 -*-
"""E3：中国风收尾——祥云拉成带状、远山提亮、描金纹样减弱。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)

# 祥云：更宽更扁、数量减少、贴边分布
rep("""    var cloudDefs = [
      [-11.5, 7.4, -9, 9.5, 0.95, 0.06],
      [11.8, 8.0, -10, 10.5, 0.9, -0.05],
      [-6.2, 9.4, -12, 7.5, 0.8, 0.1],
      [6.6, 10.2, -13, 8.0, 0.75, -0.08],
      [-14.5, 4.6, -11, 7.0, 0.6, 0.12],
      [15.0, 5.2, -12, 7.6, 0.55, -0.1]
    ];
    cloudDefs.forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: cloudTex, color: 0xfff6e2, transparent: true, opacity: c[4],
        blending: NormalBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.5, 1);
      sp.material.rotation = c[5];
      cnSky.add(sp);
    });""",
    """    var cloudDefs = [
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
    });""")

# 云后暖光同步拉扁
rep("""    [[-11, 7.0, -14, 16, 0.16], [11.5, 7.6, -15, 18, 0.14]].forEach(function (c) {""",
    """    [[-12, 7.8, -15, 20, 0.15], [12.5, 8.2, -16, 22, 0.13]].forEach(function (c) {""")
rep("""      sp.scale.set(c[3], c[3] * 0.6, 1);
      cnSky.add(sp);
    });

    // 金色远山""",
    """      sp.scale.set(c[3], c[3] * 0.32, 1);
      cnSky.add(sp);
    });

    // 金色远山""")

# 远山：提亮并往前挪，读得出层次
rep("""      color: 0x241d2e, emissive: 0x140d12, emissiveIntensity: 0.4,""",
    """      color: 0x5a4640, emissive: 0x3a2410, emissiveIntensity: 0.55,""")
rep("""    [[-22, -44, 9, 6.5], [-14, -50, 12, 9], [-4, -46, 10, 7.4], [6, -52, 13, 9.6], [16, -47, 10, 7],
      [26, -50, 11, 8], [-30, -52, 10, 7.4], [34, -44, 8, 5.4], [-38, -46, 9, 6.2], [2, -58, 14, 10]].forEach(function (m) {""",
    """    [[-20, -32, 8, 5.2], [-12, -36, 10, 7], [-3, -33, 9, 5.8], [5, -38, 11, 7.6], [14, -34, 9, 6],
      [23, -36, 10, 6.6], [-27, -38, 9, 6], [31, -32, 7, 4.4], [-34, -34, 8, 5], [1, -44, 12, 8.4]].forEach(function (m) {""")

# 描金纹样减弱，避免"横条"感
rep("""      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2.8;""",
    """      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2.4;""")
rep("    t.repeat.set(2.5, 2.5);", "    t.repeat.set(1.7, 1.7);")
rep("      tree: { color: C(0x1f6b3e), emissive: C(0xd8a94e), emissiveI: 1.15, snowTint: C(0x9ad8a8), snowAmount: 0.22, roughness: 0.62, metalness: 0.1, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },",
    "      tree: { color: C(0x1f6b3e), emissive: C(0xd8a94e), emissiveI: 0.95, snowTint: C(0x9ad8a8), snowAmount: 0.2, roughness: 0.62, metalness: 0.1, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },")

p.write_text(s, encoding="utf-8")
print("E3 ok")
