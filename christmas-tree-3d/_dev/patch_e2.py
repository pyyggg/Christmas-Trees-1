# -*- coding: utf-8 -*-
"""E2：中国风对齐参考图——祥云、叶面描金纹样、更多挂饰、暖调地面、更长的星芒。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


# ---------------------------------------------------------------- 1. 新增两张贴图
NEW_TEX = r'''
  // 描金纹样：中国风叶面的金线暗纹（走 emissiveMap，只让纹路发金光）
  function filigreeTexture() {
    var t = canvasTex(512, 512, function (ctx, w, h) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2.8;
      for (var row = 0; row < 7; row++) {
        ctx.beginPath();
        for (var x = 0; x <= w; x += 10) {
          var y = row * 74 + 38 + Math.sin(x * 0.038 + row * 1.9) * 12 + Math.sin(x * 0.011 + row) * 7;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.lineWidth = 2.2;
      for (var i = 0; i < 24; i++) {
        var cx = Math.random() * w, cy = Math.random() * h;
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, Math.PI * 0.1, Math.PI * 1.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 15, cy + 4, 8, Math.PI * 0.85, Math.PI * 2.05);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      for (var j = 0; j < 64; j++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.2, 2.2);
      }
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2.5, 2.5);
    return t;
  }

  // 祥云：奶白填充 + 金边 + 卷纹的装饰云，用于中国风天幕
  function cloudTexture() {
    return canvasTex(512, 256, function (ctx, w, h) {
      ctx.translate(70, 120);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(20, 30);
      ctx.bezierCurveTo(10, -22, 62, -50, 100, -24);
      ctx.bezierCurveTo(118, -88, 208, -96, 232, -32);
      ctx.bezierCurveTo(280, -50, 320, -10, 306, 32);
      ctx.bezierCurveTo(346, 44, 350, 86, 300, 88);
      ctx.lineTo(50, 88);
      ctx.bezierCurveTo(-4, 88, -14, 44, 20, 30);
      ctx.closePath();
      ctx.fillStyle = 'rgba(249,240,218,0.96)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212,164,84,0.95)';
      ctx.lineWidth = 7;
      ctx.stroke();

      // 卷纹
      ctx.strokeStyle = 'rgba(198,150,72,0.8)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(226, 40, 32, Math.PI * 0.25, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(120, 44, 24, Math.PI * 0.2, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(272, 62, 15, Math.PI * 0.3, Math.PI * 1.9);
      ctx.stroke();

      // 飘带尾巴
      ctx.strokeStyle = 'rgba(212,164,84,0.8)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(20, 42);
      ctx.bezierCurveTo(-24, 18, -56, 52, -62, 24);
      ctx.stroke();
    });
  }

  var filigreeTex = filigreeTexture();
  var cloudTex = cloudTexture();
'''

rep("  var brocadeTex = brocadeTexture();", NEW_TEX + "\n  var brocadeTex = brocadeTexture();")

# ---------------------------------------------------------------- 2. 贴图表绑定
rep("    chinese: { map: brocadeTex, emissive: blackTex },",
    "    chinese: { map: brocadeTex, emissive: filigreeTex },")

# ---------------------------------------------------------------- 3. 主题参数
rep("      ground: C(0x7a5838),", "      ground: C(0x8f6b44),")
rep("      tree: { color: C(0x1f6b3e), emissive: C(0x14300f), emissiveI: 0.95, snowTint: C(0xe8cf9a), snowAmount: 0.05, roughness: 0.6, metalness: 0.12, opacity: 1.0, envI: 0.45, iridescence: 0.0, clearcoat: 0.4 },",
    "      tree: { color: C(0x1f6b3e), emissive: C(0xd8a94e), emissiveI: 1.15, snowTint: C(0x9ad8a8), snowAmount: 0.22, roughness: 0.62, metalness: 0.1, opacity: 1.0, envI: 0.4, iridescence: 0.0, clearcoat: 0.35 },")
rep("      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.2, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.0, glowI: 0.95, glowScale: 1.0 },",
    "      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 1.2, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 4.0, glowI: 1.15, glowScale: 1.15 },")

# ---------------------------------------------------------------- 4. 天幕：祥云替换模糊光团
old_sky = """    // 祥云
    var puff = glowTexture('rgba(255,240,205,1)', 'rgba(255,200,120,0)');
    [[-8, 2.4, -10, 9, 0.3], [7.5, 3.2, -11, 10, 0.26], [-3.5, 1.5, -13, 11, 0.22], [4.5, 5.6, -12, 8, 0.2]].forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: puff, color: 0xffe0a8, transparent: true, opacity: c[4],
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.62, 1);
      cnSky.add(sp);
    });"""
new_sky = """    // 祥云：奶白金边的装饰云，铺在天幕两侧
    var cloudDefs = [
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
    });

    // 云后一层暖光，把云托出来
    var halo = glowTexture('rgba(255,232,180,1)', 'rgba(255,190,110,0)');
    [[-11, 7.0, -14, 16, 0.16], [11.5, 7.6, -15, 18, 0.14]].forEach(function (c) {
      var sp = new Sprite(new SpriteMaterial({
        map: halo, color: 0xffc98a, transparent: true, opacity: c[4],
        blending: AdditiveBlending, depthWrite: false, fog: false
      }));
      sp.position.set(c[0], c[1], c[2]);
      sp.scale.set(c[3], c[3] * 0.6, 1);
      cnSky.add(sp);
    });"""
rep(old_sky, new_sky)

# ---------------------------------------------------------------- 5. 挂饰更密
rep("""    layers.forEach(function (L, li) {
      if (L.t > 0.82) return;
      var n = li < 2 ? 3 : 2;
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2 + li * 0.9 + 0.62;""",
    """    layers.forEach(function (L, li) {
      if (L.t > 0.82) return;
      var n = li < 2 ? 5 : (li < 4 ? 4 : 3);
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2 + li * 0.9 + 0.62;""")

p.write_text(s, encoding="utf-8")
print("E2 ok")
