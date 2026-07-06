# Fingering Module Extraction Design

Status: active design. This document defines the next architecture step after the 2026-07 runtime shell ownership upgrade.

## 1. 结论

先抽离现有指法图生成与管理模块是可行的，也比立刻重写完整 `OriginalScore / native renderer` 更合理。

但第一步不应该直接改 `Song.draw()`、`hc.parse` 或快乐谱核心渲染链。更稳妥的路线是：

```text
短期：
  继续让授权 runtime 负责谱面布局和音符锚点
  自有 FingeringRenderer 负责指法图内容
  RuntimeFingeringSymbolAdapter 把自有图形装进 runtime 已经放好的位置

长期：
  native renderer / RenderView 负责谱面布局和音符锚点
  继续复用同一套 FingeringRegistry / FingeringRenderer
```

这能满足当前目标：

- 不再把新乐器塞进 `publicRuntimeSvgBridge.ts` 的后处理补丁里。
- 先把当前“旧图渲染出来再覆盖成新图”的链路，升级为“可命名、可测试、可复用的自有指法渲染模块”。
- 为长笛、黑管、萨克斯的大指法图 / 幻灯片式 focus panel 打基础。
- 不冒进重写稳定运行的授权谱面引擎。

## 2. 为什么现在适合做

前一轮 runtime shell 架构升级已经完成了几个关键前提：

| 前提 | 当前状态 | 对指法模块的意义 |
|------|----------|------------------|
| iframe 已去除 | 公开页是 React-owned container | React shell 可以拥有 focus panel，不需要向 iframe 通信 |
| 常见设置不再重挂 container | 乐器、指法、布局、缩放等走 display command / redraw | 切换新指法图时不必重新 fetch runtime package |
| 播放面板归 React shell | 点击音符、播放状态已经能被 shell 感知 | 大指法图可以跟随 selected note / playback note |
| runtime bridge 有明确边界 | bridge 负责 runtime DOM 适配 | 可以把旧 SVG patch 收口成 adapter，而不是继续散写 |
| 文档已确定指法优先 | `instrument-rollout-plan.md` 已把 fingering v0 放在 native renderer 前 | 本文档就是该路线的落地设计 |

如果现在跳过指法模块，直接加长笛 / 黑管 / 萨克斯，很可能会变成：

```text
publicRuntimeSvgBridge.ts
  + flute shape patch
  + clarinet key patch
  + sax body patch
  + focus panel DOM patch
  + pitch special cases
```

这会继续扩大“后处理补丁层”，后续更难迁到 native renderer。

## 3. 当前实现链路

### 3.1 现有指法数据与公开乐器

当前公开乐器：

| id | 乐器 | 当前公开角色 |
|----|------|--------------|
| `o12` | 12-Hole Ocarina | 默认主乐器 |
| `o6` | 6-Hole Ocarina | 陶笛扩展 |
| `r8b` | Recorder (Baroque fingering) | 竖笛 |
| `r8g` | Recorder (German fingering) | 竖笛 |
| `w6` | Tin Whistle | 锡哨 |

当前与指法图相关的关键文件：

| 文件 | 当前职责 | 问题 |
|------|----------|------|
| `src/lib/runtime-core/visual/o12FingeringData.ts` | 自有 O12 MIDI -> 孔位状态表 | 只有 O12，尚未形成通用 registry |
| `src/lib/runtime-core/visual/o12PublicVisualSpec.ts` | 自有 O12 SVG 形状参数 | 只有 O12，未接入统一 renderer |
| `src/lib/runtime-core/visual/publicRuntimeVisualTheme.ts` | 公开 visual theme | `fingeringShape` 仍是 `legacy` |
| `src/lib/runtime-core/bridge/svg/publicRuntimeSvgBridge.ts` | SVG 后处理、颜色、形状、孔位修正 | 当前补丁最重，新增乐器不应继续堆在这里 |
| `src/lib/songbook/publicRuntimeControls.ts` | 从 runtime payload 生成乐器/指法选项 | 控件层可复用，但不是指法图渲染模块 |
| `src/components/song/public-runtime-shell/**` | React shell 控件、播放、选音符 | 可承接 focus panel |

### 3.2 当前渲染流程

```text
data/kuailepu-runtime/<slug>.json
  |
  v
runtime payload: instrumentFingerings / keynote / notation
  |
  v
Kit.context.setContext(...)
  |
  v
Song.draw() / hc renderer
  |
  v
旧 SVG symbol / use / note layout 生成
  |
  v
publicRuntimeSvgBridge.ts 后处理
  |
  +-- 替换颜色
  +-- 修改 O12 外轮廓 path
  +-- 调整 O12 孔位和比例
  +-- 调整 recorder8 管身、背孔、半孔、碰撞间距
  +-- 调整 whistle6 / o6 形状
  |
  v
用户看到的公开指法图
```

通俗地说：现在是快乐谱先画一套旧图，我们再在 SVG 出来后“修图”。这能跑，但不适合继续扩展复杂乐器。

### 3.3 当前问题

| 问题 | 具体表现 | 后果 |
|------|----------|------|
| 指法图语义散落 | 乐器、孔位、图形、颜色都混在 bridge 后处理函数里 | 很难判断某段代码属于哪个乐器 |
| 图形是“改出来的” | 先依赖旧 symbol，再替换 path/circle 属性 | 新乐器会继续叠补丁 |
| 小图和大图不共用 | 当前谱面小图没有标准 renderer 输出 | 后续 focus panel 容易再写一套 |
| 数据和视觉规格没有统一接口 | O12 有数据和 spec，但没有通用 `FingeringRegistry` | 新增乐器缺少模板 |
| native renderer 难复用 | 后处理强依赖 runtime DOM 结构 | 以后换 renderer 时要重做 |

## 4. 目标架构

### 4.1 v0 目标链路

```text
runtime SVG anchors / symbols
  |
  v
RuntimeFingeringSymbolAdapter
  |
  +-- 识别当前乐器
  +-- 识别 symbol / use / pitch / fingering state
  +-- 保留 runtime 已经算好的布局位置
  |
  v
FingeringRegistry
  |
  +-- instrument model
  +-- fingering map
  +-- visual spec
  +-- supported pitch range
  |
  v
FingeringRenderer
  |
  +-- renderSymbol()
  +-- renderInlineSvg()
  +-- renderFocusSvg()
  |
  v
公开谱面小图 + React 大指法面板
```

关键判断：v0 仍然可以让 runtime 负责“这张指法图放在哪里”，但指法图的“内容长什么样”要逐步改为由我们的 renderer 决定。

### 4.2 未来 native renderer 链路

```text
OriginalScore / InstrumentEdition / RenderView
  |
  v
Native Fingering Anchor Adapter
  |
  v
FingeringRegistry -> FingeringRenderer
  |
  v
staff / letter / jianpu / fingering anchor / focus panel
```

到这一步，adapter 左侧换掉，右侧指法模块不需要重写。

## 5. 模块边界

建议新增模块位置：

```text
src/lib/fingering/
  registry.ts
  types.ts
  renderer/
    svgRenderer.ts
    svgPrimitives.ts
  instruments/
    o12.ts
    o6.ts
    recorder8.ts
    whistle6.ts
    flute.ts
    clarinet.ts
    saxophone.ts
  adapters/
    runtimeSymbolAdapter.ts
    runtimeAnchorAdapter.ts

src/components/fingering/
  FingeringDiagram.tsx
  FingeringFocusPanel.tsx
```

### 5.1 `FingeringRegistry`

负责回答：

- 当前有哪些乐器 / 型号 / 指法系统？
- 每个乐器支持哪些音？
- 某个音应该对应什么指法状态？
- 该用哪套 SVG visual spec 渲染？

建议数据形态：

```ts
type FingeringInstrumentDefinition = {
  id: string
  family: 'ocarina' | 'recorder' | 'whistle' | 'flute' | 'clarinet' | 'saxophone'
  label: string
  models: FingeringInstrumentModel[]
}

type FingeringInstrumentModel = {
  id: string
  label: string
  writtenPitchOffsetSemitones: number
  soundingPitchOffsetSemitones: number
  range: {
    writtenMidiMin: number
    writtenMidiMax: number
  }
  systems: FingeringSystemDefinition[]
}

type FingeringSystemDefinition = {
  id: string
  label: string
  map: FingeringMap
  visualSpec: FingeringVisualSpec
}
```

### 5.2 `FingeringMap`

负责从音高查指法：

```ts
type FingeringMap = Record<number, FingeringState | FingeringState[]>

type FingeringState = {
  pitchMidi: number
  label: string
  holes?: Record<string, 'open' | 'closed' | 'half' | 'vent' | 'unused'>
  keys?: Record<string, 'open' | 'closed' | 'half' | 'alternate'>
  breath?: 'soft' | 'normal' | 'strong'
  warnings?: string[]
}
```

陶笛这类简单孔位可以只用 `holes`。黑管、萨克斯这类复杂乐器需要 `keys`。同一个音多个指法时，先允许数组，v0 默认选第一个，后续再做 alternate fingering UI。

### 5.3 `FingeringVisualSpec`

负责定义图形，不负责选音：

```ts
type FingeringVisualSpec = {
  id: string
  viewBox: string
  body: SvgPrimitive[]
  controls: FingeringControlPrimitive[]
  palette: FingeringPalette
  layout: {
    smallScale: number
    focusScale: number
    preferredAspectRatio: number
  }
}
```

这样同一套数据可以渲染：

- 谱面里的小指法图
- 右侧或底部放大的 focus panel
- SEO 缩略图或后续导出图

### 5.4 `FingeringRenderer`

负责把 `FingeringState + FingeringVisualSpec` 变成 SVG。

v0 需要两个输出：

| 输出 | 用途 | 要求 |
|------|------|------|
| `renderSymbol()` | 替换 runtime SVG `<symbol>` 内部内容 | 无 React 依赖，可在 bridge 脚本环境运行或被序列化 |
| `renderInlineSvg()` | React focus panel / standalone 组件 | 可作为 React 组件或安全 SVG 字符串 |

注意：runtime bridge 运行在注入脚本里，不能直接假设普通 TS import 在浏览器 runtime 里可用。实现时要么把 renderer 做成可序列化 helper，要么由服务端把必要 spec/data 注入 runtime package。

### 5.5 `RuntimeFingeringSymbolAdapter`

短期最关键的适配层。

它负责：

- 找到 runtime 生成的 `<symbol>`。
- 判断 symbol 属于哪个乐器 / 哪个指法状态。
- 用 `FingeringRenderer.renderSymbol()` 生成的内容替换旧 symbol 内容。
- 保留 `<use>` 的位置、缩放、点击区域和 runtime 已有布局。

它不应该负责：

- 重新排版整张谱面。
- 重算小节、歌词、音符间距。
- 写死新乐器的全部形状逻辑。

## 6. 用户提出的“从源头渲染新图”怎么落地

这个想法方向是对的，但要分两层理解。

### 6.1 v0 能做到什么

v0 可以做到：

```text
runtime 仍然创建图的位置和 symbol 壳
我们的 FingeringRenderer 生成 symbol 里面的真实图形内容
```

这已经比“旧图出来后再到处改 path/circle”前进了一大步。

用户看到的小图内容来自我们的数据和 renderer，而不是随机后处理旧形状。

### 6.2 v0 暂时不做什么

v0 暂时不做到：

```text
runtime 完全不创建旧指法图
整张谱面完全由我们自己的 renderer 排版
```

原因是这会碰到 `Song.draw()` / `hc.parse` / layout engine，风险接近 native renderer 主工程。当前阶段没必要为了“源头”两个字一次性重写谱面布局。

### 6.3 目标定义

因此 v0 的验收定义应是：

> 公开可见的指法图内容由自有 `FingeringRenderer` 和自有 `FingeringRegistry` 生成；runtime 只提供谱面排版和 `<use>` 锚点。当前已移除旧 symbol 形状修补 fallback，暂留的 recorder 碰撞间距属于布局兜底。

这比现状更干净，也能自然接到未来 native renderer。

## 7. 迁移阶段

### F0：现状盘点

Status: complete. Detailed inventory lives in `docs/fingering-runtime-patch-inventory.md`.

目标：把当前所有指法图后处理点列清楚。

范围：

- `applyClassicPublicFingeringPalette`
- `ensureClassicPublicFingeringGradients`
- `applyClassicPublicFingeringDetailStyle`
- `applyClassicPublicO12ReferenceShape`
- `applyClassicPublicO12HolePosition`
- `applyClassicPublicO12HoleScale`
- `applyClassicPublicO12VisualScale`
- `applyClassicPublicRecorder8Shape`
- `applyClassicPublicRecorder8DetachedBackHole`
- `applyClassicPublicRecorder8FrontHolePosition`
- `applyClassicPublicRecorder8HoleScale`
- `applyClassicPublicRecorder8CollisionSpacing`
- `applyClassicPublicWhistle6Shape`
- `applyClassicPublicO6Shape`

产物：

- 当前 runtime symbol id / geometry / instrument 对照表：见 `docs/fingering-runtime-patch-inventory.md`。
- 每个乐器哪些逻辑能变成 visual spec，哪些逻辑还要暂留 adapter：见 `docs/fingering-runtime-patch-inventory.md`。

验收：

- 不改行为。
- 文档里能看出每段旧 patch 后续迁到哪个模块。

### F1：模块骨架与 O12 试点

Status: complete for standalone O12 registry / renderer. Runtime symbol adapter is still F2.

目标：先用已有 O12 数据建立模块形状。

输入：

- `O12_FINGERING_DICT`
- `PUBLIC_O12_FINGERING_VISUAL_SPEC`

产物：

- `src/lib/fingering/types.ts`
- `src/lib/fingering/registry.ts`
- `src/lib/fingering/instruments/o12.ts`
- `src/lib/fingering/renderer/svgRenderer.ts`
- `src/components/fingering/FingeringDiagram.tsx`
- `scripts/check-o12-fingering-renderer.ts`

验收：

- 能独立渲染 O12 某个 MIDI 音的 SVG。
- 小图和大图使用同一份 visual spec。
- 不接公开 runtime，不影响线上页面。
- `npm run check:o12-fingering-renderer` 通过。
- `npm run typecheck -- --pretty false` 通过。

### F2：runtime symbol adapter 接入 O12

Status: complete for O12 public runtime symbol content. F2 is now connected in `publicRuntimeSvgBridge.ts`; non-O12 instruments still use the legacy bridge patch path until F3.

目标：把 O12 公开谱面里的可见 symbol 内容改为由自有 renderer 生成。

方式：

```text
publicRuntimeSvgBridge.ts
  -> RuntimeFingeringSymbolAdapter-like bridge helper
     -> serialized O12_FINGERING_DICT
     -> serialized PUBLIC_O12_FINGERING_VISUAL_SPEC
     -> O12 symbol children rebuilt from the same FingeringRenderer data contract
```

已落地边界：

| 项目 | 当前实现 |
|------|----------|
| symbol 识别 | `tdo12Outline1` 到 `tdo12Outline21` 映射 MIDI 57 到 77 |
| 图形数据 | 复用 `O12_FINGERING_DICT` 和 `PUBLIC_O12_FINGERING_VISUAL_SPEC` |
| runtime 职责 | 仍负责谱面排版、`<use>` 锚点、点击区域和 fallback |
| 自有模块职责 | 接管 O12 symbol 内部 path / hole circles / gradient / visual transform |
| 非 O12 | `o6`、`r8b`、`r8g`、`w6` 暂不改，继续走旧 bridge patch |

验收：

| 验收项 | 标准 |
|--------|------|
| O12 视觉 | 与当前公开新图基本一致 |
| 切换指法 | F / G / Bb 等 O12 fingering 切换正确 |
| package 请求 | 切换指法不请求新的 `/api/kuailepu-runtime` |
| 点击音符 | selected note 不受影响 |
| 播放 | 播放面板和高亮不受影响 |
| 回滚 | 禁用 adapter 后能回到当前 bridge 后处理路径 |

当前自动验证：

| 验证 | 结果 |
|------|------|
| `npm run check:o12-fingering-renderer` | 通过 |
| `npm run typecheck -- --pretty false` | 通过 |
| `/song/happy-birthday-to-you` 页面 DOM 检查 | 21 个 O12 symbol 均带 `data-vtabs-o12-renderer="1"` |
| `npm run check:runtime-package-requests -- --base-url=http://127.0.0.1:3010 --slug=happy-birthday-to-you` | 通过，常见控件操作未新增 package 请求 |

### F3：迁移 O6 / Recorder / Whistle

Status: complete for current public instruments. F3.1 `o6`, F3.2 `w6`, F3.3 `r8b` / `r8g`, and F3.4 old-shape fallback removal are complete: current public ocarina, tin whistle, and recorder symbol content now have their own fingering states, visual specs, registry entries, and runtime symbol adapters. Recorder collision spacing remains a runtime layout fallback until native layout owns horizontal spacing.

目标：把当前公开乐器的形状修正从 bridge patch 移到 instrument spec。

边界：

- F3 解决的是“当前公开乐器”的可见 SVG 指法图统一管理。
- F3 完成后，`o12`、`o6`、`r8b`、`r8g`、`w6` 应尽量共用同一套 `FingeringRegistry -> FingeringRenderer -> RuntimeFingeringSymbolAdapter` 模式。
- F3 不承诺新增任意乐器只录入 SVG 和 MIDI 映射即可直接公开；新乐器还需要 F4/F5 的 focus panel、pitch 映射、runtime 锚点/音高事件接入和产品验收。
- 谱面排版、每个音的 `<use>` 锚点、歌词对齐和行布局仍由授权 runtime / HC 提供，直到后续 native renderer / score engine 阶段。
- 可见小指法图不再依赖旧 runtime symbol 内部形状修补函数；`publicRuntimeSvgBridge.ts` 只保留自有 renderer、颜色/字体主题处理和 recorder 横向碰撞间距布局兜底。

建议顺序：

| 顺序 | 乐器 | 原因 |
|------|------|------|
| 1 | `o6` | 已完成；与 O12 最接近，风险低 |
| 2 | `w6` | 已完成；形态简单，已验证非陶笛类 spec |
| 3 | `r8b` / `r8g` | 已完成；背孔、半孔、双孔外框已进入 spec，碰撞间距暂留 layout fallback |
| 4 | 移除旧形状 fallback | 已完成；删除 O12/O6/W6/Recorder 的旧 symbol path/circle 修补调用和未调用函数 |

验收：

- 五个公开乐器抽样无视觉回归。
- `publicRuntimeSvgBridge.ts` 中乐器图形 patch 明显减少，或改为调用命名清楚的 adapter。
- 切换乐器和指法仍不新增 runtime package 请求。
- 播放、点击音符、Start from selected note、Metronome 不受影响。
- 已有公开页面的形状、颜色、尺寸和碰撞避让效果与迁移前保持一致；如需改变视觉，先单独确认。

当前自动验证：

| 验证 | 结果 |
|------|------|
| `npm run typecheck` | 通过 |
| `npm run check:o12-fingering-renderer` | 通过 |
| `npm run check:runtime-package-requests -- --base-url=http://127.0.0.1:3012 happy-birthday-to-you` | 通过，常见控件操作未新增 package 请求 |
| `npm run audit:fingering-symbol-coverage -- --base-url=http://127.0.0.1:3012 --limit=5 --concurrency=4 --symbol-timeout-ms=45000` | 通过，25 页 0 失败 |
| `npm run audit:fingering-symbol-coverage -- --base-url=http://127.0.0.1:3012 --concurrency=10 --symbol-timeout-ms=45000` | 全量 2875 页完成；批量加载产生 4 首局部超时，完整 symbol 集已扫出 |
| 失败页低并发补跑：`an-angel`、`immortals`、`upupu`、`beautiful-in-white` | 通过，20 页 0 失败 |

### F4：FingeringFocusPanel

目标：给复杂管乐准备大指法图展示区域。

交互原型：

```text
Desktop
┌──────────────────────────────────────────────┬──────────────────────┐
│ Score                                        │ Fingering Focus      │
│                                              │ ┌──────────────────┐ │
│  note / letter / fingering anchors           │ │ large diagram     │ │
│                                              │ └──────────────────┘ │
│                                              │ Note: D5            │
└──────────────────────────────────────────────┴──────────────────────┘

Mobile
┌────────────────────────────┐
│ Sticky current fingering   │
├────────────────────────────┤
│ Score                      │
│ note / anchors             │
└────────────────────────────┘
```

数据来源：

- 点击谱面音符：用当前 selected note。
- 播放中：用当前 playback note。
- 未选中：显示本页第一个可解析音符，或显示空状态。

验收：

- 点击字母谱 / 简谱 / 指法图区域能更新 focus panel。
- 播放时 focus panel 跟随当前音。
- 不影响已有播放按钮、More Tools 和谱面滚动。

### F5：新乐器试点

F5 才开始验证“录入新乐器 MIDI 映射和视觉规格后，能接到现有谱面体验”。

最低可用目标：

```text
runtime / shell 当前音高或锚点
  -> FingeringRegistry 查当前乐器 MIDI / written pitch / fingering pitch
  -> FingeringRenderer 生成对应 SVG
  -> 行内指法图或 FocusPanel 显示
```

F5 仍不等于完整 native renderer；如果某个新乐器无法让授权 runtime 自然生成行内锚点，第一版可以先通过 F4 focus panel 承接，行内谱面再作为后续 renderer 工作。

建议首批：

| 乐器 | v0 型号策略 | 难度 | 说明 |
|------|-------------|------|------|
| Flute | 先一种 concert flute | 中 | concert pitch，先验证新 registry 最简单 |
| Bb Clarinet | 页面内型号选择，先 Bb | 中高 | written / sounding pitch 要明确 |
| Alto Sax / Tenor Sax | 同一 sax 页面内型号切换 | 中高 | 型号影响移调和音域，不单独分页面 |

v0 目标不是一次上线全部曲库，而是先选样例歌验证：

- 低音区、中音区、高音区都有覆盖。
- 有升降音。
- 有休止和重复音。
- 有播放跟随。

## 8. 风险与控制

| 风险 | 说明 | 控制方式 |
|------|------|----------|
| runtime symbol 语义不足 | 旧 symbol id 可能不能直接推出 pitch / 状态 | F0 先盘点 symbol id 和 legacy geometry，必要时用 runtime context 辅助 |
| bridge 不能直接 import TS | 注入脚本不是普通 bundled React 代码 | renderer helper 做成可序列化函数，或将 spec/data 注入 package |
| 视觉回归 | 当前后处理里有很多细碎修正 | 先 O12 试点，再分乐器迁移 |
| 新资产变重 | 长笛/黑管/萨克斯 SVG 可能较大 | 默认页只加载当前乐器 spec；focus panel 懒加载非当前乐器 |
| 音高概念混乱 | clarinet/sax 有 written/sounding/fingering pitch 区分 | registry 里显式建字段，不用一个 MIDI 混用 |
| 又形成新补丁层 | adapter 如果写太多乐器特殊逻辑，会重蹈覆辙 | adapter 只负责 runtime DOM 识别，图形逻辑必须在 instrument spec/renderer |

## 9. 与长期数据模型的关系

指法模块 v0 不替代 `OriginalScore / InstrumentEdition`，但它应当按未来数据模型的概念设计。

长期关系：

| 长期模块 | 指法模块 v0 如何对应 |
|----------|----------------------|
| `OriginalScore` | v0 暂不改歌曲主数据，只读取当前 runtime / shell 里的音符锚点 |
| `InstrumentEdition` | v0 先在 `FingeringRegistry` 里表达乐器型号、音域、移调关系 |
| `RenderView` | v0 先由 runtime SVG adapter 提供 anchor；未来改 native adapter |
| playback timeline | v0 可先用当前 playback note；未来接 E3 自有 timeline |
| native renderer | 未来直接复用 FingeringRenderer，不再依赖 runtime symbol |

## 10. URL / SEO 策略

指法模块抽离本身不立即公开新 URL，但新乐器上线前需要定规则。

建议：

| 需求 | 建议 |
|------|------|
| 现有页面兼容 | 保留 `/song/<slug>?instrument=o12` 等 query |
| 新乐器 SEO | 建议新增乐器独立 URL，例如 `/flute/<slug>` 或 `/song/<slug>/flute` |
| 型号选择 | 黑管/萨克斯型号在同一乐器页内切换，不为型号单独建 indexable 页面 |
| canonical | 同一乐器页面有稳定 canonical，旧 query 可跳转或 canonical 到新 URL |
| 公开节奏 | 指法模块和样例验证通过后再决定是否批量开放 |

URL 具体形式可在 F5 前单独定一次，因为它影响 sitemap、metadata、内链和 GSC 观察。

## 11. 验收矩阵

### 11.1 工程验收

| 项目 | 标准 |
|------|------|
| 类型检查 | `npm run typecheck -- --pretty false` 通过 |
| 构建 | `npm run build` 通过 |
| package request 回归 | 常见控件不误触发 `/api/kuailepu-runtime` |
| 模块边界 | 指法图形数据不再新增到 `publicRuntimeSvgBridge.ts` 的大段后处理函数里 |
| 回滚 | 每个乐器 adapter 可单独关闭或回退 |

### 11.2 人工验收

建议样例：

| 歌曲 | 用途 |
|------|------|
| `happy-birthday-to-you` | O12 默认、播放、点击音符 |
| `auld-lang-syne-english` | 歌词显示与谱面交互 |
| `angels-we-have-heard-on-high` | 较长谱面、播放面板 |
| 一首 recorder 覆盖歌 | r8b / r8g |
| 一首 tin whistle 覆盖歌 | w6 |

人工检查：

- 首屏谱面正常。
- O12/O6/r8b/r8g/w6 指法图正常。
- 乐器切换、指法切换、图谱方向切换正常。
- 点击音符和点击指法图区域仍能选中音符。
- Listen、Start、Pause、Continue、Start from selected note 正常。
- More Tools 的 Lyrics、Measure Numbers、Fingering Chart 不刷新 container。

### 11.3 新乐器验收

新增乐器进入 F5 后，每个乐器至少检查：

- 低/中/高音区各 3 个音。
- 升降音至少 3 个。
- 播放跟随 focus panel。
- 型号切换后图形和 pitch label 正确。
- 缺失指法时显示明确 fallback，不静默显示错图。

## 12. 不在本轮做

| 不做 | 原因 |
|------|------|
| 直接重写 `Song.draw()` / `hc.parse` | 风险接近 native renderer 主工程 |
| 一次性公开所有新乐器 | SEO、QA、资产和乐器逻辑都需要样例验证 |
| 吉他六线谱 | 吉他需要和弦、六线谱、把位，不适合塞进管乐指法 v0 |
| 钢琴/提琴指法 | 产品形态未定 |
| 完整替换播放内核 E3 | 不阻塞指法模块 v0；等 focus panel / native timeline 需要更深播放控制时再做 |

## 13. 推荐立即执行的下一步

按小阶段推进：

1. 做 F0 指法后处理盘点。
2. 做 F1 O12 模块骨架和独立渲染。
3. 做 F2 O12 runtime adapter 试点。
4. O12 验收通过后再迁 O6 / Whistle / Recorder。
5. 当前公开乐器都稳定后，再录入 Flute / Clarinet / Sax 的第一批 visual spec 和 pitch map。

第一段代码实现建议只碰 O12，理由：

- 已经有 `O12_FINGERING_DICT`。
- 已经有 `PUBLIC_O12_FINGERING_VISUAL_SPEC`。
- O12 是默认主乐器，最容易人工验收。
- 成功后能证明“自有 renderer 生成内容、runtime 只提供锚点”的路线可行。
