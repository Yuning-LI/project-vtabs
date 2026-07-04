# Fingering Runtime Patch Inventory

Status: F0 inventory complete. F1 standalone O12 renderer, F2 O12 runtime symbol adapter, and F3 current public instrument migration are complete. O6, W6, and recorder symbol content now use runtime symbol adapters; recorder collision spacing remains a layout fallback.

This document maps the current public SVG fingering post-processing layer to the future `FingeringRegistry / FingeringRenderer / RuntimeFingeringSymbolAdapter` boundary.

## 1. 结论

当前公开指法图链路可以拆成两类：

| 类别 | 当前位置 | 后续归属 |
|------|----------|----------|
| runtime 原生指法语义 | HC / runtime 的 `parseFingerings`、`calcAvaiableFingerings`、`newFingering`、`graphList` | 短期保留 runtime 作为候选与锚点来源，未来由 `InstrumentEdition / FingeringRegistry` 接管 |
| 公开站视觉修正 | `src/lib/runtime-core/bridge/svg/publicRuntimeSvgBridge.ts` | 逐步迁到 `FingeringVisualSpec`、`FingeringRenderer`、`RuntimeFingeringSymbolAdapter` |

最关键的判断：

- 不要继续把新增乐器写进 `publicRuntimeSvgBridge.ts` 的大段 DOM patch。
- 第一段代码试点应选 `o12`，因为已有 `O12_FINGERING_DICT` 和 `PUBLIC_O12_FINGERING_VISUAL_SPEC`。
- v0 不重写 `Song.draw()`，只把“可见指法图内容”前移到自有 renderer。

## 2. 资料来源

### 2.1 当前代码

| 来源 | 用途 |
|------|------|
| `src/lib/runtime-core/bridge/svg/publicRuntimeSvgBridge.ts` | 当前所有公开 SVG 后处理逻辑 |
| `src/lib/runtime-core/visual/o12FingeringData.ts` | 自有 O12 MIDI -> 孔位状态表 |
| `src/lib/runtime-core/visual/o12PublicVisualSpec.ts` | 自有 O12 视觉规格 |
| `src/lib/runtime-core/visual/publicRuntimeVisualTheme.ts` | 当前 theme 仍把 `fingeringShape` 留在 `legacy` |
| `src/lib/songbook/publicRuntimeControls.ts` | 从 runtime payload 构建乐器/指法/graph 控件 |

### 2.2 reference 历史资料

| 来源 | 已确认价值 |
|------|------------|
| `reference/hc-history-investigation/2026-04-02/hc-engine-structure-map.md` | 已整理 HC 主链和指法/graph/乐器层 |
| `reference/hc-history-investigation/2026-04-02/hc-module-evidence-matrix.md` | 已比较 split main、kit、monolithic 的模块命中 |
| `reference/hc-history-investigation/2026-04-02/live-files/hc_22fbb28b2c.js` | 2025 split main，可辅助理解当前合包前的模块边界 |
| `reference/hc-history-investigation/2026-04-02/live-files/hc.kit_dd7d132ad7.js` | 2025 split kit，可辅助理解乐器/指法支撑层 |
| `reference/hc-history-investigation/2026-04-02/live-files/hc.min_02d898293e.js` | 当前 monolithic 版本的历史快照 |

### 2.3 2026-07-04 扩展联网搜索补充

本轮把搜索范围扩到 2024 年以前、中文搜索引擎、`happi123` 旧站入口、Wayback/CDX、Common Crawl 和当前可访问的网页 APP。

搜索结果：

| 渠道 | 结果 | 判断 |
|------|------|------|
| 百度 / 搜狗 / 360 | 能看到少量 `happi123`、应用商店、`hc.min_1fefdac49d.js` 表面命中，但未找到可用的新源码快照 | 不作为新增代码来源 |
| Wayback / Internet Archive | 多个通配查询返回 503 或 429；精确查询已知 JS 多数无可用快照 | 暂无新增历史版本 |
| Common Crawl | 多个 2024-2026 index 对 `kuaiyuepu.com/static/cdn/js/dist/hc*.js` 返回 no captures 或临时 503 | 暂无新增历史版本 |
| `happi123.com/web/jpeditor.php` | 当前仍可访问简谱快编网页 APP 外壳 | 有助于理解编辑器/预览页入口 |
| `happi123.com/web/jpeditor.php?action=edit` | 引用 `hc.min_1fefdac49d.js`、`hc.addon.jpwabc`、`hc.addon.midi_parser`、`song_edit_*` | 已在本项目收录相同 HC 版本，可作为当前相邻 runtime 参考 |
| `happi123.com/web/jpeditor.php?action=view` | 引用 `hc.min_1fefdac49d.js`、`song_5fafa92b05.js`、播放/节拍器相关脚本 | 有助于理解快乐谱原生 song 宿主逻辑 |
| `happi123.com/static/html/jpeditor_view.free.html` / `vip.html` | 引用 `hc.min_02d898293e.js`、`song_1f2ad3c3ba.js` | 说明静态免费/VIP模板和动态页使用过不同 HC hash |

额外确认：

- `hc.min_1cfae5fe62.js` 是当前项目公开 runtime 模板实际使用的核心版本。
- `hc.min_1fefdac49d.js` 和 `hc.min_02d898293e.js` 也已在 `public/k-static` / `vendor/kuailepu-static` 中收录。
- 三个 monolithic HC 版本都能命中同一组指法关键符号：`parseFingerings`、`calcAvaiableFingerings`、`newFingering`、`graphList`、`outputFingerings`、`handleFingering`、`recorder8Outline`、`tdo12Outline`、`whistle6Outline`。

对后续工作的新增价值：

- `song_1f2ad3c3ba.js` / `song_5fafa92b05.js` 展示了快乐谱原生 song 页如何在同一页内处理 `show-graph`、`fingerings-wrapper`、`cfingering`、`Song.compile()`、`Song.draw()` 和 `Kit.context`。
- 这能帮助判断哪些行为是快乐谱原生“同页 redraw”能力，哪些是我们之前 iframe/container 时代额外叠上的宿主补丁。
- 对指法模块抽离来说，新增搜索没有发现比本地 reference 更早、更清晰的 HC 源码；但确认了 `happi123` 当前网页 APP 可以作为宿主交互逻辑的辅助参考。

历史资料已确认：

```text
Kit.context.setContext(...)
  -> Song.draw / Song.compile
  -> hc.compile / hc.parser.parse
  -> handleGraphSheetScale
  -> outputFingerings / handleFingering
  -> sheet.renderSheet
  -> final SVG / graph / fingering blocks
```

指法/graph/乐器层的关键函数与字段：

| 名称 | 含义 |
|------|------|
| `parseFingerings` | 遍历谱面内容，收集当前 instrument 的可用指法组合 |
| `calcAvaiableFingerings` | 按音域、调号、instrument pitch 范围筛选指法 |
| `newFingering` | 生成 `fingering`、`fingeringName`、`tonalityName`、`match` |
| `graphList` | 生成当前乐器可用 graph 类别 |
| `instrumentHasGraph` | 判断乐器是否有图谱 |
| `instrument.use` | 读取乐器定义、音域、图形、命名等 |

这说明当前项目 payload 中的 `instrumentFingerings / fingeringSetList / graphList` 不是孤立字段，而是 HC 指法语义链路的公开结果。

## 3. 当前后处理总入口

`applyPublicRuntimeVisualTheme(svg)` 在 classic theme 下按顺序调用：

```text
ensureClassicPublicFingeringGradients
applyClassicPublicFingeringPalette
applyClassicPublicFingeringDetailStyle
applyClassicPublicRecorder8Shape
applyClassicPublicO12HoleScale
applyClassicPublicO12HolePosition
applyClassicPublicO12ReferenceShape
applyClassicPublicO12VisualScale
applyPublicO12FingeringRenderer
applyClassicPublicRecorder8CollisionSpacing
applyClassicPublicWhistle6Shape
applyClassicPublicO6Shape
```

这些调用有一个共同特征：它们都在 runtime 已经输出 SVG 后，再通过 DOM selector 去改 `<symbol>`、`<use>`、`path`、`circle`、`ellipse`。

## 4. 后处理函数归属表

| 当前函数 | 当前作用 | 当前依赖 | 未来归属 | 迁移优先级 |
|----------|----------|----------|----------|------------|
| `ensureClassicPublicFingeringGradients` | 注入 sky/sage/rose/amber radial gradient | SVG `defs` | `FingeringPalette` / `FingeringRenderer` | F1 |
| `applyClassicPublicFingeringPalette` | 把 legacy fill 色映射成公开站渐变 | `use[fill]`、href 中 `Outline/Graph` | `FingeringPalette`；adapter 只做 legacy fallback | F1-F3 |
| `applyClassicPublicFingeringDetailStyle` | 统一 path/circle 描边、开闭孔颜色 | symbol id 正则和 legacy fill/stroke | `FingeringRenderer` 默认样式 | F1-F3 |
| `applyClassicPublicO12ReferenceShape` | 把 O12 外轮廓 path 替换成公开站版本 | O12 symbol id + legacy outline path | `o12` 的 `FingeringVisualSpec.bodyPath` | F1-F2 |
| `applyClassicPublicO12HolePosition` | 调整 O12 各孔坐标 | legacy circle 坐标近似匹配 | `o12` 的 `FingeringVisualSpec.holes` | F1-F2 |
| `applyClassicPublicO12HoleScale` | 调整 O12 拇指孔/小孔半径 | legacy circle 坐标近似匹配 | `o12` 的 `FingeringVisualSpec.holes` | F1-F2 |
| `applyClassicPublicO12VisualScale` | 给 O12 symbol 包一层缩放 transform | O12 symbol children | `o12` 的 `FingeringVisualSpec.visualTransform` | F1-F2 |
| `applyPublicO12FingeringRenderer` | 用自有 O12 数据和视觉规格重建 runtime O12 symbol 内容 | `tdo12Outline1..21` / `do12Outline1..21` / `o12Outline1..21` | `RuntimeFingeringSymbolAdapter` 试点 | F2 已完成 |
| `applyClassicPublicO6Shape` | 替换 O6 外轮廓，并移动外侧孔 | `tdOutline\d+` + legacy outline path | 已迁入 `o6` 的 `FingeringVisualSpec` 和 runtime symbol adapter；旧函数作为 fallback 保留 | F3.1 已完成 |
| `applyClassicPublicWhistle6Shape` | 调整 whistle 管身、孔位、半孔 path、尾部标记 | `whistle6Outline` + legacy geometry | 已迁入 `w6` 的 `FingeringVisualSpec`、半孔/marker primitive 和 runtime symbol adapter；旧函数作为 fallback 保留 | F3.2 已完成 |
| `applyClassicPublicRecorder8Shape` | 替换 recorder 管身、口部线、线条样式，并调用多个子修正 | `recorder8Outline` + legacy path/circle/ellipse | 已迁入 `recorder8` 的 `FingeringVisualSpec`、decorations、marker overlays 和 runtime symbol adapter；旧函数作为 fallback 保留 | F3.3 已完成 |
| `applyClassicPublicRecorder8DetachedBackHole` | 隐藏旧背孔并克隆/重建分离背孔 | legacy circle/path 位置与半孔 path | 已迁入 `recorder8` visual spec 的 BACK control 和 `backHalf` overlay；旧函数作为 fallback 保留 | F3.3 已完成 |
| `applyClassicPublicRecorder8FrontHolePosition` | 移动 recorder 正面孔和半孔 path | legacy y 坐标映射 | 已迁入 `recorder8` visual spec 控件坐标 | F3.3 已完成 |
| `applyClassicPublicRecorder8HoleScale` | 调整 recorder 主孔、小双孔、半孔弧大小 | legacy circle/ellipse/path 几何 | 已迁入 `recorder8` visual spec 控件尺寸、双孔 ellipse decorations 和 marker overlays | F3.3 已完成 |
| `applyClassicPublicRecorder8CollisionSpacing` | 同行 recorder 图形碰撞时移动 `<use>` | SVG layout / `getBBox()` | 短期留在 `RuntimeFingeringSymbolAdapter`；长期由 renderer/layout 解决 | F3 后 |
| `appendSvgTranslate` | 给碰撞避让添加平移 | `<use>` x/transform | adapter helper；未来 native renderer 不需要 | F3 后 |

## 5. 按乐器拆解

### 5.1 O12

当前后处理：

| 逻辑 | 当前实现 | 未来实现 |
|------|----------|----------|
| 外轮廓 | 替换 legacy path 为 reference path | 已在 `PUBLIC_O12_FINGERING_VISUAL_SPEC.bodyPath` 中表达 |
| 孔顺序 | 依赖 legacy circle 位置 | 已在 `PUBLIC_O12_FINGERING_VISUAL_SPEC.holeOrder` 中表达 |
| 孔坐标 | DOM 后处理移动 circle | 已在 `PUBLIC_O12_FINGERING_VISUAL_SPEC.holes` 中表达 |
| 孔半径 | DOM 后处理改 r | 已在 `PUBLIC_O12_FINGERING_VISUAL_SPEC.holes` 中表达 |
| 缩放 | 给 symbol children 包 `g transform` | 已在 `PUBLIC_O12_FINGERING_VISUAL_SPEC.visualTransform` 中表达 |
| 指法状态 | 当前由 runtime legacy symbol 决定 | 已有 `O12_FINGERING_DICT` 可作为自有 source |

O12 已完成 F1/F2 试点：独立 renderer 可渲染 O12，runtime bridge 也已能用自有数据重建 O12 symbol 内容。

F2 验收定义：

```text
O12 visible symbol content = FingeringRenderer(O12_FINGERING_DICT + PUBLIC_O12_FINGERING_VISUAL_SPEC)
runtime legacy symbol/use = layout anchor only
```

当前实现说明：

| 项目 | 结果 |
|------|------|
| symbol 编号映射 | `tdo12Outline1` 到 `tdo12Outline21` 映射 MIDI 57 到 77 |
| 图形来源 | `O12_FINGERING_DICT` + `PUBLIC_O12_FINGERING_VISUAL_SPEC` 序列化进入 bridge |
| marker | 已替换的 symbol 带 `data-vtabs-o12-renderer="1"` |
| fallback | 不能识别 O12 编号或查不到状态时，不替换旧 symbol |

### 5.2 O6

当前后处理：

- 识别 `tdOutline\d+`。
- 替换外轮廓 path。
- 移动底部左右外侧孔。

迁移判断：

- 难度低于 recorder，高于 O12。
- 当前没有像 O12 那样的自有 `FingeringMap + VisualSpec` 文件。
- 适合作为 F3 第一项，用来证明非 O12 也能迁。

### 5.3 Whistle6

当前后处理：

- 识别 `whistle6Outline`。
- 修改 viewBox、管身 rect、边线 path。
- 用 yMap 调整 6 个孔位。
- 处理半孔弧线。
- 处理尾部三角/装饰 path 的描边。

迁移判断：

- 视觉结构简单，但半孔状态需要在 `FingeringState` 中明确。
- 适合作为 `holes` 体系的第二个验证乐器。

### 5.4 Recorder8

当前后处理最复杂：

- 替换管身 path。
- 新增 mouthpiece divider。
- 移动内部横线。
- 隐藏旧背孔线。
- 从旧 circle/path 克隆或重建分离背孔。
- 支持背孔半孔。
- 移动正面孔位。
- 调整主孔、小双孔、半孔弧大小。
- 同行多个 recorder 图形时做碰撞避让。

迁移判断：

- 这是现有公开乐器中最适合暴露 `FingeringVisualSpec` 设计不足的样例。
- 不应第一个迁移。
- 迁移时需要支持：
  - front holes
  - detached back hole
  - half hole rendering
  - paired small holes
  - optional collision adapter

## 6. runtime 语义与自有模块的边界

短期不要替代 runtime 的这些能力：

| runtime 能力 | 短期处理 | 原因 |
|--------------|----------|------|
| `parseFingerings` | 保留 | 它已经能从当前谱面和乐器组合算候选 |
| `calcAvaiableFingerings` | 保留 | 当前公开 payload 仍依赖这套候选逻辑 |
| `newFingering` | 保留 | 当前控件文案、`fingeringSetList` 仍来自这里 |
| `graphList` | 保留 | 当前图谱方向/可见性仍来自 runtime instrument 定义 |
| `Song.draw()` 放置 `<use>` | 保留 | v0 只替换 symbol 内容，不重排整张谱 |

v0 要接管的是：

| 能力 | 新归属 |
|------|--------|
| O12/O6/Recorder/Whistle 的公开视觉形状 | `FingeringVisualSpec` |
| pitch/state 到 SVG 控件开闭状态 | `FingeringMap` + `FingeringRenderer` |
| 公开站调色和描边 | `FingeringPalette` |
| runtime symbol 内容替换 | `RuntimeFingeringSymbolAdapter` |
| 大指法图 | `FingeringFocusPanel` + `FingeringRenderer.renderInlineSvg()` |

## 7. F1/F2 代码试点前置清单

开始 O12 代码前，应先满足：

| 项目 | 状态 | 说明 |
|------|------|------|
| O12 指法状态表 | 已有 | `O12_FINGERING_DICT` |
| O12 pitch label | 已有 | `O12_MIDI_TO_NAME` |
| O12 visual spec | 已有 | `PUBLIC_O12_FINGERING_VISUAL_SPEC` |
| 通用 types | 已建 | `src/lib/fingering/types.ts` |
| renderer | 已建 | `src/lib/fingering/renderer/svgRenderer.ts` 可独立输出 SVG string / symbol |
| React diagram | 已建 | `src/components/fingering/FingeringDiagram.tsx` |
| runtime adapter | 已建 | O12 symbol 内容已接入，保留 runtime 布局和 `<use>` 锚点 |
| 回归脚本 | 已有 | `check:runtime-package-requests` 覆盖常见控件不触发 package fetch |

## 8. F1/F2 建议实施顺序

```text
F1.1 建 types 和 registry skeleton
F1.2 把 O12_FINGERING_DICT / PUBLIC_O12_FINGERING_VISUAL_SPEC 包成 o12 definition
F1.3 写 renderO12Symbol / renderFingeringSvg 的纯函数
F1.4 写一个不接 runtime 的轻量单元/脚本检查，确认 A3/C4/F5 可渲染
F1.5 写 FingeringDiagram 组件，为后续 focus panel 复用

F2.1 在 bridge 注入 O12 spec/data 的序列化副本
F2.2 RuntimeFingeringSymbolAdapter 找 O12 symbols
F2.3 用 renderer 内容替换 symbol children
F2.4 保留旧后处理作为 feature flag fallback
F2.5 人工验收 Happy Birthday O12 默认、切 G、切 Bb、播放、点击音符
```

## 9. 暂不处理的内容

| 暂不处理 | 原因 |
|----------|------|
| 完全绕过 runtime 生成 `<symbol>/<use>` | 这会进入 renderer/layout 替换，风险过高 |
| 直接迁 recorder8 | 复杂度最高，应等 O12/O6/whistle 验证后再做 |
| 新增长笛/黑管/萨克斯资产 | registry/renderer 未稳定前先不批量录入 |
| 修改歌曲数据模型 | 不阻塞当前指法模块 v0 |
| E3 自有 playback timeline | focus panel 可以先用现有 selected/playback note |

## 10. 人工验收入口

F1 文档/代码骨架验收：

- 已完成：能看到 O12 definition 只引用自有数据，不依赖 runtime DOM。
- 已完成：能独立渲染 3 个 O12 音高：A4、C5、F6。
- 已完成：`npm run check:o12-fingering-renderer` 和 `npm run typecheck -- --pretty false` 通过。

F2 runtime adapter 验收：

- `/song/happy-birthday-to-you` 默认 O12 指法图正常。
- 切 O12 fingering 到 G / Bb，图和 letter label 仍正确。
- More Tools 的 Fingering Chart 开关正常。
- 点击字母谱、简谱、指法图区域仍能选中音符。
- Listen / Start from selected note 不受影响。
- 检查 `window.__PUBLIC_RUNTIME_PACKAGE_REQUESTS__`，同页切指法没有新增 `/api/kuailepu-runtime` 请求。
