# -*- coding: utf-8 -*-
"""D1：程序化贴图 + 树体材质升级 + 三套主题配置（水晶/赛博朋克/中国风重做）。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:90])
    s = s.replace(old, new, 1)


# ---------------------------------------------------------------- 1. 贴图工具
TEX = r"""
  /* ---- 主题用程序化贴图（全部现场生成，不引外部素材） ---- */
  function pixelTex(r, g, b) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(0, 0, 1, 1);
    var t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    return t;
  }
  var whiteTex = pixelTex(255, 255, 255);
  var blackTex = pixelTex(0, 0, 0);

  // 电路走线：赛博朋克树面的发光纹理
  function circuitTexture() {
    var t = canvasTex(512, 512, function (ctx, w, h) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      var palette = ['#8ff2ff', '#ff7ade', '#a98cff', '#7bffe4'];
      for (var i = 0; i < 44; i++) {
        var x = Math.random() * w, y = Math.random() * h;
        var col = palette[(Math.random() * palette.length) | 0];
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.random() < 0.22 ? 2.6 : 1.2;
        ctx.globalAlpha = 0.5 + Math.random() * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        var segs = 2 + Math.floor(Math.random() * 3);
        for (var seg = 0; seg < segs; seg++) {
          var len = 26 + Math.random() * 64;
          var dir = (Math.random() * 8) | 0;
          if (dir === 0) { x += len; }
          else if (dir === 1) { x -= len; }
          else if (dir === 2) { y += len; }
          else if (dir === 3) { y -= len; }
          else if (dir === 4) { x += len; y += len * 0.55; }
          else if (dir === 5) { x -= len; y += len * 0.55; }
          else if (dir === 6) { x += len; y -= len * 0.55; }
          else { x -= len; y -= len * 0.55; }
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = col;
        ctx.fillRect(x - 2.6, y - 2.6, 5.2, 5.2);
      }

      for (var c = 0; c < 9; c++) {
        var cx = 30 + Math.random() * (w - 90);
        var cy = 30 + Math.random() * (h - 80);
        var cw = 26 + Math.random() * 28, ch = 20 + Math.random() * 24;
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = '#9ff6ff';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(cx, cy, cw, ch);
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#0b3a4a';
        ctx.fillRect(cx, cy, cw, ch);
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = '#c8faff';
        for (var pin = 0; pin < 5; pin++) {
          var px = cx + 5 + pin * (cw - 10) / 4;
          ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, cy - 7); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(px, cy + ch); ctx.lineTo(px, cy + ch + 7); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }

  // 云纹 + 水波：中国风叶面的暗纹
  function brocadeTexture() {
    var t = canvasTex(512, 512, function (ctx, w, h) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(0,44,32,0.17)';
      ctx.lineWidth = 3;
      for (var row = 0; row < 9; row++) {
        ctx.beginPath();
        for (var x = 0; x <= w; x += 8) {
          var y = row * 58 + 28 + Math.sin(x * 0.043 + row * 1.7) * 9 + Math.sin(x * 0.012 + row) * 6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(0,44,32,0.22)';
      ctx.lineWidth = 2.4;
      for (var i = 0; i < 28; i++) {
        var cx = Math.random() * w, cy = Math.random() * h;
        ctx.beginPath();
        ctx.arc(cx, cy, 12, Math.PI * 0.15, Math.PI * 1.28);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx + 13, cy + 3, 7, Math.PI * 0.9, Math.PI * 2.1);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(206,166,88,0.55)';
      for (var j = 0; j < 44; j++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 2.6, 2.6);
      }
    });
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }

  // 竖向光束：赛博朋克背景的激光
  function beamTexture() {
    var t = canvasTex(32, 256, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.5)');
      g.addColorStop(1, 'rgba(255,255,255,1)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      var hg = ctx.createLinearGradient(0, 0, w, 0);
      hg.addColorStop(0, 'rgba(0,0,0,1)');
      hg.addColorStop(0.5, 'rgba(0,0,0,0)');
      hg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
    });
    return t;
  }

  var circuitTex = null;
  var brocadeTex = null;
"""

rep("""  /* ------------------------------------------------------------------ 4. 天空与星空 */""",
    TEX + """
  /* ------------------------------------------------------------------ 4. 天空与星空 */""")

# ---------------------------------------------------------------- 2. 树体材质
rep("""    var mat = new MeshStandardMaterial({
      color: new Color(0x0e3a29),
      roughness: 0.86,
      metalness: 0.04,
      flatShading: true,
      side: DoubleSide,
      emissive: new Color(0x08251a),
      emissiveIntensity: 1.0
    });""",
    """    // 用 Physical 材质统一承载玻璃感 / 虹彩 / 涂层，纹理槽位常驻，
    // 换主题只替换贴图对象，不触发着色器重编译
    var mat = new MeshPhysicalMaterial({
      color: new Color(0x0e3a29),
      roughness: 0.86,
      metalness: 0.04,
      flatShading: true,
      side: DoubleSide,
      emissive: new Color(0x08251a),
      emissiveIntensity: 1.0,
      map: whiteTex,
      emissiveMap: blackTex,
      envMap: envMap,
      envMapIntensity: 0.0,
      iridescence: 0.0,
      iridescenceIOR: 1.32,
      clearcoat: 0.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 1.0
    });""")

# ---------------------------------------------------------------- 3. pushTheme 树体段
rep("""    for (var i = 0; i < treeMats.length; i++) {
      treeMats[i].color.copy(cur.tree.color).multiplyScalar(layerJitter[i]);
      treeMats[i].emissive.copy(cur.tree.emissive);
      treeMats[i].emissiveIntensity = cur.tree.emissiveI;
    }""",
    """    var texSet = TREE_TEX[themeId] || TREE_TEX.classic;
    for (var i = 0; i < treeMats.length; i++) {
      var tm = treeMats[i];
      tm.color.copy(cur.tree.color).multiplyScalar(layerJitter[i]);
      tm.emissive.copy(cur.tree.emissive);
      tm.emissiveIntensity = cur.tree.emissiveI;
      tm.roughness = cur.tree.roughness;
      tm.metalness = cur.tree.metalness;
      tm.opacity = cur.tree.opacity;
      tm.envMapIntensity = cur.tree.envI;
      tm.iridescence = cur.tree.iridescence;
      tm.clearcoat = cur.tree.clearcoat;
      tm.map = texSet.map;
      tm.emissiveMap = texSet.emissive;
    }""")

# ---------------------------------------------------------------- 4. 主题配置
rep("      tree: { color: C(0x0e3a29), emissive: C(0x08251a), emissiveI: 1.0, snowTint: C(0x9fb6dd), snowAmount: 0.30 },",
    "      tree: { color: C(0x0e3a29), emissive: C(0x08251a), emissiveI: 1.0, snowTint: C(0x9fb6dd), snowAmount: 0.30, roughness: 0.86, metalness: 0.04, opacity: 1.0, envI: 0.0, iridescence: 0.0, clearcoat: 0.0 },")

rep("      tree: { color: C(0x15924c), emissive: C(0x0b3d1f), emissiveI: 0.95, snowTint: C(0xffffff), snowAmount: 0.4 },",
    "      tree: { color: C(0x15924c), emissive: C(0x0b3d1f), emissiveI: 0.95, snowTint: C(0xffffff), snowAmount: 0.4, roughness: 0.8, metalness: 0.05, opacity: 1.0, envI: 0.05, iridescence: 0.0, clearcoat: 0.0 },")

old_cn = s[s.index("    chinese: {"):s.index("    cartoon: {")]
new_cn = """    chinese: {
      label: '中国风',
      ui: { title: '圣诞快乐', eyebrow: '祥云 · 金枝' },
      sky: { top: C(0x0e1a44), mid: C(0x2b2a5e), bottom: C(0x3a2a3a), fog: C(0x2e2240), density: 0.02 },
      ground: C(0x7a5838),
      trunk: C(0x4a2a18),
      pool: C(0xffcf86),
      tree: { color: C(0x123c26), emissive: C(0x14260f), emissiveI: 0.95, snowTint: C(0xe8cf9a), snowAmount: 0.06, roughness: 0.58, metalness: 0.16, opacity: 1.0, envI: 0.45, iridescence: 0.0, clearcoat: 0.3 },
      metal: C(0xf0c96a),
      bulbs: [C(0xffcf6b), C(0xff3b30), C(0xfff1c9), C(0x3fbf8f), C(0xe8b64c)],
      bulbGain: 1.05,
      orn: [C(0xc8161d), C(0xe8b64c), C(0xf7e7c4), C(0x2f8f6b)],
      gift: [C(0xa8121a), C(0x0f5c46), C(0xf3dfb8)],
      star: { color: C(0xffe6a8), emissive: C(0xf5a623), emissiveI: 0.9, glow: C(0xffcf80), halo: C(0xff8a3d), flare: C(0xfff2d0), light: C(0xffc27a), lightI: 3.6, glowI: 1.0, glowScale: 1.05 },
      lights: { moon: C(0xffe0b8), moonI: 1.25, hemiSky: C(0xffd2a6), hemiGround: C(0x22120c), hemiI: 0.5, key: C(0xff9a52), keyI: 6.6, rim: C(0x8fb0ff), rimI: 5.2 },
      bloom: { strength: 0.8, radius: 0.6, threshold: 0.84, exposure: 1.07 },
      snow: { a: C(0xffd98a), b: C(0xffb347), c: C(0xfff0c0), speed: 0.7, size: 0.9, alpha: 0.85, swirl: 1.35, normal: false },
      ember: { color: C(0xffb347), alpha: 1.3, speed: 0.8, size: 1.1 },
      burst: C(0xffcf6b),
      props: { chinese: 1 }
    },

"""
s = s.replace(old_cn, new_cn, 1)

old_tech = s[s.index("    tech: {"):s.index("  };\n\n  function deepClone")]
new_tech = """    crystal: {
      label: '水晶',
      ui: { title: 'Crystal Christmas', eyebrow: 'Frozen · Prism' },
      sky: { top: C(0x050c26), mid: C(0x14306a), bottom: C(0x0a1832), fog: C(0x1b3a63), density: 0.021 },
      ground: C(0x7fa8c8),
      trunk: C(0x3a5a72),
      pool: C(0xbfe9ff),
      tree: { color: C(0x9fe4ff), emissive: C(0x0d3a58), emissiveI: 0.5, snowTint: C(0xdff4ff), snowAmount: 0.12, roughness: 0.05, metalness: 0.0, opacity: 0.6, envI: 2.6, iridescence: 1.0, clearcoat: 1.0 },
      metal: C(0xe6f6ff),
      bulbs: [C(0xe8f6ff), C(0xffffff), C(0xa8e0ff), C(0xff6b8a), C(0xc9b4ff)],
      bulbGain: 1.05,
      orn: [C(0xdff4ff), C(0xffffff), C(0xa8d8ff), C(0xff7a9c)],
      gift: [C(0xcfe8f7), C(0xb9d9ee), C(0xe8f4ff)],
      star: { color: C(0xf6fdff), emissive: C(0xbfe6ff), emissiveI: 0.95, glow: C(0xd8f2ff), halo: C(0x9fd8ff), flare: C(0xffffff), light: C(0xdff2ff), lightI: 4.2, glowI: 1.05, glowScale: 1.0 },
      lights: { moon: C(0xdfefff), moonI: 2.2, hemiSky: C(0xbfe0ff), hemiGround: C(0x2a4a6b), hemiI: 0.62, key: C(0x9fd8ff), keyI: 5.6, rim: C(0x7fb6ff), rimI: 6.2 },
      bloom: { strength: 0.92, radius: 0.7, threshold: 0.8, exposure: 1.1 },
      snow: { a: C(0xdff4ff), b: C(0xffffff), c: C(0xbfe6ff), speed: 0.8, size: 1.15, alpha: 1.1, swirl: 1.2, normal: false },
      ember: { color: C(0xbfe6ff), alpha: 1.1, speed: 0.7, size: 1.05 },
      burst: C(0xd8f2ff),
      props: { crystal: 1 }
    },

    cyberpunk: {
      label: '赛博朋克',
      ui: { title: 'NEON XMAS', eyebrow: 'NIGHT CITY · 2077' },
      sky: { top: C(0x05030f), mid: C(0x1a1038), bottom: C(0x0a0620), fog: C(0x120a24), density: 0.024 },
      ground: C(0x130a22),
      trunk: C(0x0a1020),
      pool: C(0xff2bd6),
      tree: { color: C(0x0a1830), emissive: C(0xffffff), emissiveI: 0.85, snowTint: C(0x5ce8ff), snowAmount: 0.1, roughness: 0.22, metalness: 0.55, opacity: 0.9, envI: 1.0, iridescence: 0.25, clearcoat: 0.55 },
      metal: C(0xff4fd8),
      bulbs: [C(0x00f0ff), C(0xff2bd6), C(0x9d7bff), C(0x00ffa3), C(0xffffff)],
      bulbGain: 1.1,
      orn: [C(0x00f0ff), C(0xff2bd6), C(0x9d7bff), C(0x00ffa3)],
      gift: [C(0x15101d), C(0x1c1226), C(0x0d0a16)],
      star: { color: C(0xf2ffff), emissive: C(0x5ff0ff), emissiveI: 1.0, glow: C(0x9ff8ff), halo: C(0xff2bd6), flare: C(0xd8ffff), light: C(0x66e8ff), lightI: 4.6, glowI: 0.85, glowScale: 1.0 },
      lights: { moon: C(0x7f8cff), moonI: 0.9, hemiSky: C(0x5b3cff), hemiGround: C(0x000000), hemiI: 0.32, key: C(0x00e5ff), keyI: 6.5, rim: C(0xff2bd6), rimI: 8.2 },
      bloom: { strength: 0.95, radius: 0.66, threshold: 0.72, exposure: 1.1 },
      snow: { a: C(0x00f0ff), b: C(0x7b5cff), c: C(0xff2bd6), speed: 2.6, size: 0.55, alpha: 0.85, swirl: 0.15, normal: false },
      ember: { color: C(0x00f0ff), alpha: 1.4, speed: 1.7, size: 0.75 },
      burst: C(0xa8f6ff),
      props: { cyberpunk: 1 }
    }
"""
s = s.replace(old_tech, new_tech, 1)

# 贴图与主题的绑定表（不参与插值）
rep("""  var themeId = 'classic';""",
    """  // 树体贴图按主题切换（不进入插值，避免纹理对象被渐变）
  var TREE_TEX = {
    classic: { map: whiteTex, emissive: blackTex },
    chinese: { map: brocadeTex, emissive: blackTex },
    cartoon: { map: whiteTex, emissive: blackTex },
    crystal: { map: whiteTex, emissive: blackTex },
    cyberpunk: { map: whiteTex, emissive: circuitTex }
  };

  var themeId = 'classic';""")

# 懒生成贴图，保证 TREE_TEX 引用完整
rep("""  var whiteTex = pixelTex(255, 255, 255);
  var blackTex = pixelTex(0, 0, 0);""",
    """  var whiteTex = pixelTex(255, 255, 255);
  var blackTex = pixelTex(0, 0, 0);""")

rep("""  var circuitTex = null;
  var brocadeTex = null;""",
    """  var circuitTex = circuitTexture();
  var brocadeTex = brocadeTexture();""")

p.write_text(s, encoding="utf-8")
print("patch D1 ok")
