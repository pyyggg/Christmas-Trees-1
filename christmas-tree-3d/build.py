#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 vendor/ 下的 three.js 模块 + src/scene.js 打包成一个自包含的 index.html。

思路：不依赖任何 CDN 与本地服务器。
  - three.module.js（非压缩版）在模块作用域内暴露了所有类名；
  - 每个 addon（控制器 / 后处理）用 IIFE 包起来，避免与 three 内部的
    同名临时变量（如 _camera）冲突；IIFE 的入参是它从其它 addon 引入的名字，
    出参是它自己导出的名字，统一登记到 __MOD 注册表。
这样用 file:// 双击打开也能跑（内联模块脚本，不发网络请求）。

用法：python build.py
"""

import re
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
VENDOR = ROOT / "vendor"
SRC = ROOT / "src"

# 依赖顺序：被依赖的放前面
ORDER = [
    "Pass.js",
    "CopyShader.js",
    "LuminosityHighPassShader.js",
    "OutputShader.js",
    "ShaderPass.js",
    "MaskPass.js",
    "RenderPass.js",
    "UnrealBloomPass.js",
    "OutputPass.js",
    "EffectComposer.js",
    "OrbitControls.js",
]

IMPORT_RE = re.compile(r"import\s*\{([^}]*)\}\s*from\s*['\"]([^'\"]+)['\"];", re.S)
EXPORT_RE = re.compile(r"export\s*\{([^}]*)\};", re.S)


def parse_imports(text: str):
    """返回 (three 导入名列表, {addon 导入名列表})"""
    three_names, local_names = [], []
    for names, src in IMPORT_RE.findall(text):
        cleaned = [n.strip().split(" as ")[-1].strip() for n in names.split(",") if n.strip()]
        if src.startswith("."):
            local_names.extend(cleaned)
        else:
            three_names.extend(cleaned)
    return three_names, local_names


def parse_exports(text: str):
    names = []
    for block in EXPORT_RE.findall(text):
        names.extend([n.strip().split(" as ")[-1].strip() for n in block.split(",") if n.strip()])
    return names


def strip_module_syntax(text: str) -> str:
    text = IMPORT_RE.sub("", text)
    text = EXPORT_RE.sub("", text)
    text = re.sub(r"^export\s+default\s+", "", text, flags=re.M)
    text = re.sub(r"^export\s+(?=(?:class|function|const|let|var)\s)", "", text, flags=re.M)
    return text


def wrap_addon(name: str, text: str) -> str:
    _, local = parse_imports(text)
    exports = parse_exports(text)
    body = strip_module_syntax(text)

    head = ["/* ===== addon: %s ===== */" % name, "(function () {"]
    if local:
        head.append("  var " + ", ".join("%s = __MOD.%s" % (n, n) for n in local) + ";")
    tail = ["  " + " ".join("__MOD.%s = %s;" % (n, n) for n in exports) if exports else "",
            "})();"]
    return "\n".join(head + [body] + [t for t in tail if t])


def main() -> None:
    parts = [
        "/* ============================================================",
        " * 由 build.py 自动生成，请勿直接编辑；改 src/ 后重新构建。",
        " * three.js r161 (MIT) + 场景代码",
        " * ========================================================== */",
        "var __MOD = {};",
        "/* ===== three.js r161 core ===== */",
        strip_module_syntax((VENDOR / "three.module.js").read_text(encoding="utf-8")),
    ]

    for name in ORDER:
        parts.append(wrap_addon(name, (VENDOR / name).read_text(encoding="utf-8")))

    scene_body = (SRC / "scene.js").read_text(encoding="utf-8")
    aliases = sorted({
        n for name in ORDER for n in parse_exports((VENDOR / name).read_text(encoding="utf-8"))
    })
    parts.append("/* ===== scene ===== */")
    parts.append("(function () {")
    parts.append("  var " + ", ".join("%s = __MOD.%s" % (n, n) for n in aliases) + ";")
    parts.append(scene_body)
    parts.append("})();")

    bundle = "\n".join(parts)

    for bad in ("</script", "<!--"):
        if bad in bundle:
            raise SystemExit("打包内容包含会破坏 HTML 的片段: %r" % bad)

    html = (SRC / "template.html").read_text(encoding="utf-8").replace("/* __BUNDLE__ */", bundle)
    out = ROOT / "index.html"
    # 用二进制写，避免 Windows 下把 LF 转成 CRLF（多出 50KB+）
    out.write_bytes(html.encode("utf-8"))
    print("已生成 %s  (%.2f MB)" % (out, len(html.encode()) / 1048576))


if __name__ == "__main__":
    main()
