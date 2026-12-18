# 3D 圣诞树 · Merry Christmas

一个可以直接打开就看的 3D 圣诞树场景：分层树体、螺旋彩灯、顶部金星、悬挂装饰、飘雪与光尘、泛光与阴影，支持拖拽 / 滚轮 / 触控交互，点击（或空格）触发"许愿"爆发特效。

**四套可切换主题**（经典 / 中国风 / 动画风 / 水晶）在配色、装饰、光影、粒子和界面风格上全面差异化，并内置可配置的圣诞音乐播放器。

**最终产物：`index.html`（单文件，1.35 MB，零外部依赖）**
双击即可在浏览器打开；three.js 与后处理全部内联，不请求任何 CDN，断网也能跑。

## 四套主题

| 主题 | 视觉基调 | 专属元素 | 粒子 |
| --- | --- | --- | --- |
| **经典** | 深蓝夜空 + 墨绿松树 + 琥珀暖光 | 雪花、礼物盒、金色五角星 | 白色飘雪 |
| **中国风** | 夜空紫蓝 + **金边墨绿层叠叶片** | 金边描线、中国结 / 铜钱 / 金铃、宫灯、祥云与金色远山、月洞门光轮、叶面云纹暗纹 | 金色金屑 |
| **动画风** | 明亮黄昏天 + 糖果色 | 棉花糖云团、高饱和配色、圆润字体 | 三色纸屑（普通混合） |
| **水晶** | 深靛夜空 + 冰蓝**半透明晶体** | 虹彩与清漆反光、六角雪花结晶挂饰、地面冰雾、冰砖礼盒 | 冰晶雪（白蓝） |

切换是**连续插值**的：颜色、雾密度、光照强度、泛光参数、粒子参数在 ~0.6 秒内平滑过渡；主题专属道具用透明度淡入淡出，不会突兀地"闪"出来。

![经典](preview/theme-classic.png)
![中国风](preview/theme-chinese.png)
![动画风](preview/theme-cartoon.png)
![水晶](preview/theme-crystal.png)
![移动端](preview/mobile.png)

## 交互

| 操作 | 效果 |
| --- | --- |
| 拖拽 / 单指拖动 | 环绕旋转视角 |
| 滚轮 / 双指捏合 | 推近拉远（有阻尼） |
| 单击 / 轻点 | 许愿：粒子爆发 + 冲击波圆环 + 彩灯爆闪 + 泛光脉冲 + 雪地阵风 |
| 空格 / 回车 | 同上 |
| 右上主题胶囊 | 切换视觉主题 |
| 右下播放器 | 播放 / 暂停 / 音量；多曲目时点曲名切歌 |
| 静置 2.8 秒 | 相机自动缓慢环绕恢复 |

## 音乐播放

配置写在 `index.html` 顶部的 `<script>` 里（构建时来自 `src/template.html`）：

```js
window.CHRISTMAS_CONFIG = {
  defaultTheme: 'classic',          // classic | chinese | cartoon | crystal
  music: {
    autoplay: true,                 // 进页面即尝试播放；被拦截则等第一次交互
    volume: 0.45,
    tracks: [
      { title: 'Jingle Bells · 内置合成', url: '' },
      { title: 'We Wish You a Merry Christmas', url: 'https://your-cdn.com/xmas.mp3' }
    ]
  }
};
```

- `url` 留空 → 播放**内置合成**的《Jingle Bells》（WebAudio 实时合成，三角波主旋律 + 正弦泛音 + 低音，无需任何音频文件）。
- `url` 填在线直链（mp3 / m4a / ogg）→ 优先播放该音频。
- 链接 404、跨域被拦、或浏览器拒绝自动播放 → **自动回退**到内置旋律，界面上会提示，不会静默失败。
- 音量滑杆同时作用于音频元素与合成器的 master gain。
### 自动播放

- 进页面就尝试播放（`music.autoplay: true`）。浏览器允许时——例如用户常访问本站、已有媒体使用记录——会立刻出声。
- 被自动播放策略拦下时，**首次在页面任意位置点击 / 触摸 / 按键就会自动开始**，不需要去找播放按钮；此时播放器上方浮出「轻触页面即可播放」，播放键轻微呼吸提示。
- 手动暂停过之后不会再被手势自动唤起，尊重用户意图。
- 想彻底关掉：把 `music.autoplay` 设为 `false`。

也支持在页面加载前预设配置（`Object.assign` 合并），方便嵌入已有站点：

```html
<script>window.CHRISTMAS_CONFIG = { defaultTheme: 'tech', music: { tracks: [{ title: 'x', url: '/xmas.mp3' }] } };</script>
<script src="index.html 里的内容或直接引入页面"></script>
```

### 对外接口

```js
window.ChristmasTree.applyTheme('chinese');  // 切主题
window.ChristmasTree.play();
window.ChristmasTree.pause();
window.ChristmasTree.setVolume(0.7);
window.ChristmasTree.theme;    // 当前主题 id
window.ChristmasTree.playing;  // 是否在播放
```

## 场景构成

- **树体**：7 层圆锥，顶点用值噪声 + 径向正弦扰动做出"树枝裙边"，flatShading + 双面渲染。材质统一用 `MeshPhysicalMaterial`，靠主题切换 粗糙度 / 金属度 / 透明度 / 虹彩 / 清漆 / 环境反射，分别呈现"毛毡绿""描金叶片""冰晶玻璃""电路面板"；朝上的面用 `onBeforeCompile` 注入一层薄雪霜（颜色与厚度由主题控制）。
- **程序化贴图**：云纹水波（map）、描金纹样（emissiveMap）、祥云云朵全部用 Canvas 2D 现场绘制（不引外部图片）。纹理槽位常驻，换主题只替换贴图对象，不触发着色器重编译。
- **描边光**：中国风的"金边"来自一个"取层裙边顶点连成闭合线"的生成器，线材质颜色乘以增益 2.8 才越过泛光阈值真正发光。
- **彩灯**：沿每层锥面螺旋分布的 `InstancedMesh` 灯珠（300+ 颗），逐帧改 instanceColor 做独立相位闪烁，并叠加自下而上的流光。
- **星星**：五角星 `ExtrudeGeometry` 十字交叉两片（任意角度都能看出轮廓），配四芒眩光、柔光外晕、顶部点光源与呼吸脉冲。
- **装饰**：红 / 金 / 白 / 青四色金属球 + 金色吊线，少量金色圆环，每颗独立摆动。
- **粒子**：GPU 顶点位移的飘雪（1600-2100 颗）+ 上升金色光尘 + 许愿爆发粒子，颜色 / 速度 / 尺寸 / 旋绕均由主题 uniform 驱动。
- **氛围**：`UnrealBloomPass` 泛光 + `ACESFilmicToneMapping`；月光方向光带阴影（PCFSoft），地面雪地 + 树底暖光池；天空球自定义渐变并在地平线处压成雾色，与远处地面无缝相接。
- **构图**：按视口宽高比自动计算相机距离，竖屏放大 FOV 并重新取景，保证树完整入画。

## 性能

- 像素比上限：桌面 2.0 / 移动 1.75；
- 移动端自动减半粒子数、彩灯密度、阴影分辨率（2048 → 1024）；
- 运行中监测帧率，连续低于 42fps 自动降一档渲染分辨率（最多两档，只降不升）；
- 标签页隐藏时暂停渲染循环；
- 主题道具共享材质、灯珠与粒子全部实例化 / 单次绘制，切换主题只改 uniform 与颜色，不重建几何；
- 支持 `prefers-reduced-motion`：关闭自动旋转与提示动画。

## 目录结构

```
christmas-tree-3d/
├── index.html              # ★ 最终产物，双击即可查看（自包含）
├── build.py                # 打包脚本：three.js + addons + 场景 → 单文件
├── src/
│   ├── scene.js            # 场景 + 主题系统 + 音乐模块源码（主要改这里）
│   └── template.html       # 页面骨架、配置、UI 与样式
├── vendor/                 # three.js r161 源码（MIT），构建时内联
├── tools/                  # 开发期校验工具（截图 / 像素采样 / 帧率 / 交互回归）
├── preview/                # 四套主题与移动端效果图
└── _dev/                   # 调参过程中的临时产物，可忽略
```

## 二次修改

改 `src/scene.js` 或 `src/template.html` 后重新打包：

```bash
python build.py
```

常用可调参数：

| 参数 | 位置 | 说明 |
| --- | --- | --- |
| `THEMES` | scene.js「主题系统」段 | 每套主题的完整配置：天空 / 地面 / 树（含材质手感）/ 彩灯 / 装饰 / 星光 / 光照 / 泛光 / 粒子 |
| `Q` | scene.js 第 1 节 | 画质分级：dpr / 雪量 / 彩灯密度 / 阴影分辨率 / 泛光强度 |
| `LAYER_COUNT` | 第 8 节 | 树层数（默认 7） |
| `fitCamera()` | 第 16 节 | `needW` / `needH` 控制取景留白 |
| `SONG` / `BEAT` | 音乐段 | 内置旋律的音符与速度 |

新增主题：在 `THEMES` 里加一个键（结构照抄即可），在 `template.html` 加一个 `data-theme` 胶囊与对应 CSS 变量，再在 `src/scene.js` 的 `props` 中挂上专属道具（如有）。

> **两个踩过的坑**（直接拼接 three.js 源码时必然遇到）：
> 1. addons 与 three 内部有同名模块级变量（如 `_camera`），必须给每个 addon 包 IIFE 并通过注册表传导入导出，否则 `Identifier already declared`。
> 2. three.js 也导出了 `Audio` / `Path` / `Source` 这类与 DOM 同名的类，业务代码里 `new Audio()` 会命中 three 的类而报错——用 `document.createElement('audio')`。

## 验证

两套自动化回归用例，走 CDP 派发**真实鼠标 / 触摸事件**（`element.click()` 不算用户手势，测不了 WebAudio），跑在无头 Chrome 上：

| 用例 | 覆盖 | 断言数 |
| --- | --- | --- |
| 桌面 1440×900 | 四套主题逐个切换、快速连切 6 次、播放 / 暂停、音量滑杆、切主题不断音、在线链接失效回退 | 14 |
| 移动 390×844（触摸模拟） | 上述全部 + 无横向溢出、4 枚胶囊完整在视口内且触控高度 36px、播放器不越界不与标题重叠、触摸切主题 / 播放 / 暂停、触摸拖动音量条 | 26 |

```bash
node tools/interact-test.mjs file:///D:/.../index.html             # 桌面
node tools/interact-test.mjs file:///D:/.../index.html --mobile    # 移动端触摸
node tools/shoot.mjs <url> preview/x.png 1600 1000 0 4200 --theme=tech   # 截图
node tools/fps.mjs <url>                                           # 帧率采样
```

移动端触控尺寸：主题胶囊 ≥36px、音量条可点区 20px，均在 iOS/Android 的最小可点击尺寸之上。

## 兼容性

Chrome / Edge / Safari 15+ / Firefox 现代版本；需要 WebGL 与 WebAudio。不支持时会显示提示文案。three.js 采用 MIT 许可证。
