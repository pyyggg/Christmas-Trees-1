# -*- coding: utf-8 -*-
"""第三轮：立体星星 + 星芒 + 树体雪霜 + 泛光配平。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

# 1) 星星改成两片十字交叉，从任意角度都能看出五角形
old_star = """    var star = new Mesh(geo, mat);
    star.castShadow = true;
    starGroup.add(star);
    starGroup.userData.star = star;"""
new_star = """    var star = new Mesh(geo, mat);
    star.castShadow = true;
    starGroup.add(star);
    starGroup.userData.star = star;

    // 交叉一片，绕 Y 转 90°：任何视角都能读出五角星轮廓
    var cross = new Mesh(geo, mat);
    cross.rotation.y = Math.PI / 2;
    cross.castShadow = true;
    starGroup.add(cross);
    starGroup.userData.cross = cross;"""
assert old_star in s
s = s.replace(old_star, new_star)

# 2) 星芒贴图 + 精灵
old_glowtex = "var starGlowTex = glowTexture('rgba(255,250,232,1)', 'rgba(255,190,80,0)');"
new_glowtex = """var starGlowTex = glowTexture('rgba(255,250,232,1)', 'rgba(255,190,80,0)');

  // 四芒星眩光
  var flareTex = canvasTex(256, 256, function (ctx) {
    var g = ctx.createRadialGradient(128, 128, 0, 128, 128, 46);
    g.addColorStop(0, 'rgba(255,250,236,1)');
    g.addColorStop(0.55, 'rgba(255,226,160,0.35)');
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.translate(128, 128);
    for (var i = 0; i < 2; i++) {
      var lg = ctx.createLinearGradient(-124, 0, 124, 0);
      lg.addColorStop(0, 'rgba(255,232,186,0)');
      lg.addColorStop(0.5, 'rgba(255,248,226,0.72)');
      lg.addColorStop(1, 'rgba(255,232,186,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(-124, -2.0, 248, 4.0);
      ctx.rotate(Math.PI / 2);
    }
  });"""
assert old_glowtex in s
s = s.replace(old_glowtex, new_glowtex)

old_halo = """  var starLight = new PointLight(0xffd39a, 6, 15, 2);"""
new_halo = """  var starFlare = new Sprite(new SpriteMaterial({
    map: flareTex,
    color: 0xfff0cc,
    transparent: true,
    opacity: 0.5,
    blending: AdditiveBlending,
    depthWrite: false,
    fog: false
  }));
  starFlare.scale.set(3.2, 3.2, 1);
  starGroup.add(starFlare);

  var starLight = new PointLight(0xffd39a, 6, 15, 2);"""
assert old_halo in s
s = s.replace(old_halo, new_halo)

# 3) 星星动态：摆动而不是全自转，同时带动交叉片
old_anim = """    var star = starGroup.userData.star;
    if (star) {
      star.rotation.y = elapsed * 0.65;
      star.rotation.z = Math.sin(elapsed * 0.7) * 0.09;
      star.material.emissiveIntensity = 1.05 + breath * 0.65 + pulse * 3.4;
    }"""
new_anim = """    var star = starGroup.userData.star;
    if (star) {
      star.rotation.y = Math.sin(elapsed * 0.45) * 0.55;
      star.rotation.z = Math.sin(elapsed * 0.7) * 0.07;
      star.material.emissiveIntensity = 1.0 + breath * 0.6 + pulse * 3.2;
    }
    var cross = starGroup.userData.cross;
    if (cross) {
      cross.rotation.y = Math.PI / 2 + Math.cos(elapsed * 0.45) * 0.55;
      cross.rotation.z = -Math.sin(elapsed * 0.7) * 0.07;
    }
    starFlare.material.opacity = 0.34 + breath * 0.16 + pulse * 0.5;
    starFlare.material.rotation = elapsed * 0.12;"""
assert old_anim in s
s = s.replace(old_anim, new_anim)

# 4) 树体顶面挂霜
old_mat_tail = """        emissive: new Color(0x061b12),
        emissiveIntensity: 1.0
      })
    );"""
new_mat_tail = """        emissive: new Color(0x061b12),
        emissiveIntensity: 1.0
      })
    );

    // 朝上的面挂一层薄霜
    mesh.material.onBeforeCompile = function (shader) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        [
          '#include <normal_fragment_begin>',
          'float __snowMask = smoothstep(0.10, 0.85, normal.y);',
          'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.58, 0.70, 0.86), __snowMask * 0.5);'
        ].join('\\n')
      );
    };"""
assert old_mat_tail in s
s = s.replace(old_mat_tail, new_mat_tail)

# 5) 泛光配平 + 彩灯提亮
old_bloom = "new Vector2(1280, 720), Q.bloom, 0.7, 0.72"
new_bloom = "new Vector2(1280, 720), Q.bloom, 0.62, 0.8"
assert old_bloom in s
s = s.replace(old_bloom, new_bloom)

old_bright = "      var bright = 0.24 + Math.pow(s, 2.2) * 1.05 * b.bias + wave * 0.35 + pulse * 1.5;"
new_bright = "      var bright = 0.22 + Math.pow(s, 2.0) * 1.55 * b.bias + wave * 0.4 + pulse * 1.8;"
assert old_bright in s
s = s.replace(old_bright, new_bright)

p.write_text(s, encoding="utf-8")
print("ok")
