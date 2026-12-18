# -*- coding: utf-8 -*-
"""更新 README 为五套主题。"""
import pathlib

p = pathlib.Path(__file__).resolve().parent.parent / "README.md"
s = p.read_text(encoding="utf-8")


def rep(old, new):
    global s
    if old not in s:
        raise SystemExit("MISS >>> " + old[:80])
    s = s.replace(old, new, 1)


old_tbl = s[s.index("## 四套主题"):s.index("切换是**连续插值**的")]
new_tbl = """## 五套主题

| 主题 | 视觉基调 | 专属元素 | 粒子 |
| --- | --- | --- | --- |
| **经典** | 深蓝夜空 + 墨绿松树 + 琥珀暖光 | 雪花、礼物盒、金色五角星 | 白色飘雪 |
| **中国风** | 夜空紫蓝 + **金边墨绿层叠叶片** | 金边描线、中国结 / 铜钱 / 金铃、宫灯、祥云与金色远山、月洞门光轮、叶面云纹暗纹 | 金色金屑 |
| **动画风** | 明亮黄昏天 + 糖果色 | 棉花糖云团、高饱和配色、圆润字体 | 三色纸屑（普通混合） |
| **水晶** | 深靛夜空 + 冰蓝**半透明晶体** | 虹彩与清漆反光、六角雪花结晶挂饰、地面冰雾、冰砖礼盒 | 冰晶雪（白蓝） |
| **赛博朋克** | 近黑紫夜 + 霓虹 | 每层裙边青 / 品红**霓虹描边**、叶面**电路走线**、六道激光束、霓虹网格地面、黑盒粉带礼盒 | 青 / 紫 / 品红数据流 |

"""
s = s.replace(old_tbl, new_tbl)

rep("**四套可切换主题**（经典 / 中国风 / 动画风 / 科技）在配色、装饰、光影、粒子和界面风格上全面差异化，并内置可配置的圣诞音乐播放器。",
    "**五套可切换主题**（经典 / 中国风 / 动画风 / 水晶 / 赛博朋克）在配色、装饰、光影、粒子和界面风格上全面差异化，并内置可配置的圣诞音乐播放器。")

rep("""![经典](preview/theme-classic.png)
![中国风](preview/theme-chinese.png)
![动画风](preview/theme-cartoon.png)
![科技](preview/theme-tech.png)
![移动端](preview/mobile.png)""",
    """![经典](preview/theme-classic.png)
![中国风](preview/theme-chinese.png)
![动画风](preview/theme-cartoon.png)
![水晶](preview/theme-crystal.png)
![赛博朋克](preview/theme-cyberpunk.png)
![移动端](preview/mobile.png)""")

rep("  defaultTheme: 'classic',          // classic | chinese | cartoon | tech",
    "  defaultTheme: 'classic',          // classic | chinese | cartoon | crystal | cyberpunk")

rep("- **树体**：7 层圆锥，顶点用值噪声 + 径向正弦扰动做出\"树枝裙边\"，flatShading + 双面渲染；朝上的面用 `onBeforeCompile` 注入一层薄雪霜（颜色与厚度由主题控制）。",
    """- **树体**：7 层圆锥，顶点用值噪声 + 径向正弦扰动做出"树枝裙边"，flatShading + 双面渲染。材质统一用 `MeshPhysicalMaterial`，靠主题切换 粗糙度 / 金属度 / 透明度 / 虹彩 / 清漆 / 环境反射，分别呈现"毛毡绿""描金叶片""冰晶玻璃""电路面板"；朝上的面用 `onBeforeCompile` 注入一层薄雪霜（颜色与厚度由主题控制）。
- **程序化贴图**：电路走线、云纹水波、竖向光束全部用 Canvas 2D 现场绘制（不引外部图片）。纹理槽位常驻，换主题只替换贴图对象，不触发着色器重编译。
- **描边光**：赛博朋克与中国风复用同一个"取层裙边顶点连成闭合线"的生成器——前者青 / 品红增益 2.6 做霓虹，后者金色增益 2.8 做金边。""")

rep("""| 桌面 1440×900 | 四套主题逐个切换、快速连切 6 次、播放 / 暂停、音量滑杆、切主题不断音、在线链接失效回退 | 14 |
| 移动 390×844（触摸模拟） | 上述全部 + 无横向溢出、4 枚胶囊完整在视口内且触控高度 36px、播放器不越界不与标题重叠、触摸切主题 / 播放 / 暂停、触摸拖动音量条 | 23 |""",
    """| 桌面 1440×900 | 五套主题逐个切换、快速连切 6 次、播放 / 暂停、音量滑杆、切主题不断音、在线链接失效回退 | 15 |
| 移动 390×844（触摸模拟） | 上述全部 + 无横向溢出、5 枚胶囊完整在视口内且触控高度 36px、播放器不越界不与标题重叠、触摸切主题 / 播放 / 暂停、触摸拖动音量条 | 27 |""")

rep("| `THEMES` | scene.js「主题系统」段 | 每套主题的完整配置：天空 / 地面 / 树 / 彩灯 / 装饰 / 星光 / 光照 / 泛光 / 粒子 |",
    "| `THEMES` | scene.js「主题系统」段 | 每套主题的完整配置：天空 / 地面 / 树（含材质手感）/ 彩灯 / 装饰 / 星光 / 光照 / 泛光 / 粒子 |")

p.write_text(s, encoding="utf-8")
print("readme ok")
