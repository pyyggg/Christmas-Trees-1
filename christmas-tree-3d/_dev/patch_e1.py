# -*- coding: utf-8 -*-
"""E1：删除赛博朋克主题（配置 / 道具 / 动画 / 贴图表 / 光束工具）。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")


def cut(start_marker, end_marker, replacement=""):
    """删除 [start_marker 起点, end_marker 终点] 区间。"""
    global s
    i0 = s.index(start_marker)
    i1 = s.index(end_marker, i0) + len(end_marker)
    s = s[:i0] + replacement + s[i1:]


# ---------- 1. 主题配置：删掉 cyberpunk 条目 ----------
cn_tail = "      props: { crystal: 1 }\n    },"
i0 = s.index(cn_tail)
i1 = s.index("      props: { cyberpunk: 1 }\n    }", i0) + len("      props: { cyberpunk: 1 }\n    }")
s = s[:i0] + "      props: { crystal: 1 }\n    }" + s[i1:]

# ---------- 2. 贴图表 ----------
s = s.replace("    crystal: { map: whiteTex, emissive: blackTex },\n    cyberpunk: { map: whiteTex, emissive: circuitTex }\n",
              "    crystal: { map: whiteTex, emissive: blackTex }\n")

# ---------- 3. 道具块 ----------
cut("  /* ---- 赛博朋克：霓虹描边 + 扫描环 + 激光束 + 地面网格 ---- */",
    "    makeFadeUnit('cyberpunk', cbStar);\n  })();\n\n")

# ---------- 4. 动画段 ----------
old_anim = """    if (cbRings && cbTree.visible) {
      for (var j = 0; j < cbRings.children.length; j++) {
        var cm = cbRings.children[j];
        cm.rotation.z = elapsed * (0.28 + j * 0.12) * (j % 2 ? -1 : 1);
        cm.position.y = cm.userData.y + Math.sin(elapsed * 0.7 + j) * 0.06;
      }
    }
    if (cbGround.visible) {
      var gmat = cbGround.children[0].userData.mat;
      if (gmat) gmat.uniforms.uTime.value = elapsed;
    }
    if (cbStar.visible) {
      for (var k2 = 0; k2 < cbStar.children.length; k2++) {
        cbStar.children[k2].rotation.z = elapsed * (0.5 + k2 * 0.35);
      }
    }
"""
assert old_anim in s
s = s.replace(old_anim, "", 1)

# ---------- 5. 光束贴图工具（仅赛博朋克使用） ----------
cut("  // 竖向光束：赛博朋克背景的激光\n  function beamTexture() {", "    return t;\n  }\n\n")

p.write_text(s, encoding="utf-8")
print("E1 ok")
