# -*- coding: utf-8 -*-
"""补丁 C：宫灯挂到裙边、四套主题的光影配平。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


# ---------- 宫灯改成挂在每层裙边下沿 ----------
rep("""    var spots = [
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
    });""",
    """    // 挂在每层裙边的下沿，保证在轮廓外侧可见
    var spots = [];
    [0, 1, 2, 3, 4, 5].forEach(function (li, i) {
      var L = layers[li];
      spots.push({
        a: i * 1.12 + 0.45,
        r: L.radius * 0.94,
        y: L.baseY + 0.06,
        s: 1.05 - i * 0.07
      });
    });
    spots.forEach(function (p) {
      var g = new Group();
      g.position.set(Math.cos(p.a) * p.r, p.y, Math.sin(p.a) * p.r);
      g.rotation.y = -p.a;

      var line = new Mesh(new CylinderGeometry(0.005, 0.005, 0.26, 3), goldMat);
      line.position.y = -0.13;
      g.add(line);

      var capT = new Mesh(new CylinderGeometry(0.062, 0.062, 0.04, 10), goldMat);
      capT.position.y = -0.28;
      g.add(capT);

      var shell = new Mesh(new SphereGeometry(0.19, 16, 12), shellMat);
      shell.scale.set(1, 0.82, 1);
      shell.position.y = -0.46;
      shell.castShadow = true;
      g.add(shell);

      var capB = new Mesh(new CylinderGeometry(0.062, 0.062, 0.04, 10), goldMat);
      capB.position.y = -0.62;
      g.add(capB);

      var tassel = new Mesh(new CylinderGeometry(0.01, 0.028, 0.2, 6), goldMat);
      tassel.position.y = -0.74;
      g.add(tassel);

      g.scale.setScalar(p.s);
      cnLant.add(g);
    });""")

# ---------- 月洞门尺寸收敛 ----------
rep("""    [[11.5, 0.30, 0xffd27a], [13.6, 0.14, 0xff9a5a]].forEach(function (cfg) {""",
    """    [[9.6, 0.24, 0xffd27a], [11.6, 0.1, 0xff9a5a]].forEach(function (cfg) {""")

# ---------- 中国风配平：星星别爆、泛光收一点 ----------
rep("""      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.2, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.2, glowI: 1.15, glowScale: 1.05 },
      lights: { moon: C(0xffc9a0), moonI: 1.15, hemiSky: C(0xffb98a), hemiGround: C(0x1a0a08), hemiI: 0.5, key: C(0xff8a4a), keyI: 7.5, rim: C(0xffc06a), rimI: 7 },
      bloom: { strength: 0.95, radius: 0.6, threshold: 0.8, exposure: 1.1 },""",
    """      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 0.85, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 3.6, glowI: 0.95, glowScale: 1.0 },
      lights: { moon: C(0xffc9a0), moonI: 1.1, hemiSky: C(0xffb98a), hemiGround: C(0x1a0a08), hemiI: 0.46, key: C(0xff8a4a), keyI: 6.2, rim: C(0xffc06a), rimI: 5.5 },
      bloom: { strength: 0.82, radius: 0.58, threshold: 0.85, exposure: 1.06 },""")

# ---------- 动画风：加对比、粒子更明显 ----------
rep("""      ground: C(0xbfe0f7),
      trunk: C(0x7d5540),
      pool: C(0xfff2cf),
      tree: { color: C(0x26995a), emissive: C(0x0f4a26), emissiveI: 1.1, snowTint: C(0xffffff), snowAmount: 0.5 },""",
    """      ground: C(0xd6ecfb),
      trunk: C(0x7d5540),
      pool: C(0xfff2cf),
      tree: { color: C(0x1b7f47), emissive: C(0x0d3d20), emissiveI: 1.0, snowTint: C(0xffffff), snowAmount: 0.45 },""")
rep("""      star: { color: C(0xfff36b), emissive: C(0xffc400), emissiveI: 1.7, glow: C(0xfff7a8), halo: C(0xffd93d), flare: C(0xffffff), light: C(0xfff0b0), lightI: 5.5, glowI: 1.35, glowScale: 1.2 },
      lights: { moon: C(0xffffff), moonI: 2.5, hemiSky: C(0xcfeaff), hemiGround: C(0x9ec7e8), hemiI: 0.95, key: C(0xfff0c0), keyI: 9, rim: C(0x9fd8ff), rimI: 7.5 },
      bloom: { strength: 0.62, radius: 0.9, threshold: 0.8, exposure: 1.2 },
      snow: { a: C(0xff5c8a), b: C(0xffd93d), c: C(0x4ad4ff), speed: 0.55, size: 1.2, alpha: 1.15, swirl: 2.3, normal: true },""",
    """      star: { color: C(0xfff36b), emissive: C(0xffb400), emissiveI: 1.0, glow: C(0xfff7a8), halo: C(0xffd93d), flare: C(0xffffff), light: C(0xfff0b0), lightI: 4.5, glowI: 1.1, glowScale: 1.15 },
      lights: { moon: C(0xffffff), moonI: 2.6, hemiSky: C(0xcfeaff), hemiGround: C(0x7fa8c8), hemiI: 0.6, key: C(0xfff0c0), keyI: 6.5, rim: C(0x9fd8ff), rimI: 6 },
      bloom: { strength: 0.5, radius: 0.85, threshold: 0.86, exposure: 1.14 },
      snow: { a: C(0xff3d75), b: C(0xffcf1f), c: C(0x22c4ff), speed: 0.55, size: 1.75, alpha: 1.35, swirl: 2.3, normal: true },""")

# ---------- 科技：星星与泛光收敛、网格降亮 ----------
rep("""      star: { color: C(0xd6ffff), emissive: C(0x2ff0ff), emissiveI: 1.9, glow: C(0x7bf7ff), halo: C(0xff2bd6), flare: C(0xc8faff), light: C(0x66e8ff), lightI: 6, glowI: 1.5, glowScale: 1.15 },
      lights: { moon: C(0x66a8ff), moonI: 1.0, hemiSky: C(0x2a6fff), hemiGround: C(0x000000), hemiI: 0.34, key: C(0x00e5ff), keyI: 7, rim: C(0xff2bd6), rimI: 8.5 },
      bloom: { strength: 1.15, radius: 0.7, threshold: 0.62, exposure: 1.12 },""",
    """      star: { color: C(0xd6ffff), emissive: C(0x2ff0ff), emissiveI: 1.35, glow: C(0x7bf7ff), halo: C(0xff2bd6), flare: C(0xc8faff), light: C(0x66e8ff), lightI: 4.6, glowI: 1.15, glowScale: 1.1 },
      lights: { moon: C(0x66a8ff), moonI: 0.95, hemiSky: C(0x2a6fff), hemiGround: C(0x000000), hemiI: 0.3, key: C(0x00e5ff), keyI: 6.2, rim: C(0xff2bd6), rimI: 7.5 },
      bloom: { strength: 0.88, radius: 0.62, threshold: 0.76, exposure: 1.08 },""")
rep("""      bulbGain: 1.15,""", """      bulbGain: 0.95,""")
rep("""        '  float a = line * fade * 0.85;',""", """        '  float a = line * fade * 0.5;',""")

p.write_text(s, encoding="utf-8")
print("patch C ok")
