# -*- coding: utf-8 -*-
"""一次性补丁：礼盒位置调整 + 上升光尘粒子。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "src" / "scene.js"
s = p.read_text(encoding="utf-8")

old_gifts = """    var list = [
      { p: [-2.0, 1.55], s: 0.78, rot: 0.35, m: 0 },
      { p: [1.85, 1.95], s: 0.66, rot: -0.5, m: 1 },
      { p: [-0.35, 2.5], s: 0.5, rot: 0.9, m: 2 },
      { p: [2.55, 0.9], s: 0.42, rot: 0.2, m: 0 }
    ];"""
new_gifts = """    var list = [
      { p: [-3.55, 1.45], s: 0.80, rot: 0.35, m: 0 },
      { p: [3.30, 1.95], s: 0.66, rot: -0.5, m: 1 },
      { p: [-1.75, 3.55], s: 0.56, rot: 0.9, m: 2 },
      { p: [3.85, -0.85], s: 0.46, rot: 0.2, m: 0 }
    ];"""
assert old_gifts in s
s = s.replace(old_gifts, new_gifts)

anchor = "  /* ------------------------------------------------------------------ 14. 许愿爆发 */"
ember = open(pathlib.Path(__file__).resolve().parent / "ember_snippet.js", encoding="utf-8").read()
assert anchor in s
s = s.replace(anchor, ember + anchor)

old_tick = "    // 雪\n    snowMat.uniforms.uTime.value = elapsed;"
new_tick = ("    // 雪 + 光尘\n"
            "    snowMat.uniforms.uTime.value = elapsed;\n"
            "    if (emberMat) emberMat.uniforms.uTime.value = elapsed;")
assert old_tick in s
s = s.replace(old_tick, new_tick)

p.write_text(s, encoding="utf-8")
print("patched")
