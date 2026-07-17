# FRAME.OS — 水印边框模板网站

## 目录

1. [项目概述](#项目概述)
2. [项目结构](#项目结构)
3. [路由](#路由)
4. [模板系统](#模板系统)
5. [状态管理](#状态管理-editorcontext)
6. [核心能力](#核心能力)
7. [导出流程](#导出流程-useexportjs)
8. [响应式断点](#响应式断点)
9. [项目通用规则](#项目通用规则)
10. [PaletteCard 模板规则](#palettecard-模板规则)
11. [SocialCanvas 模板规则](#socialcanvas-模板规则)

## 项目概述

Editorial Neo-Brutalism（杂志编辑感的新粗野主义）风格的摄影边框/水印模板编辑器。用户上传照片后选择模板进行边框编辑，支持色彩提取、自定义文字、机型外壳等，最终以可选画质导出。

- **技术栈**: React 19 + Vite 6 + React Router 7 + GSAP 3 + html2canvas + PWA
- **样式方案**: CSS Modules + CSS 自定义属性（无 Tailwind）
- **设计风格**: Editorial Magazine Workspace — 冷灰纸张底色、1px 精细分隔线、轻量纸张阴影、Cormorant Garamond 编辑标题、Inter 紧凑工具文字；主强调色为蓝色 `#305cff`，橙色 `#ff6a2c` 和青色 `#00a7bb` 只用于状态与局部标记
- **开发端口**: `npm run dev` → http://localhost:5173
- **构建**: `npm run build` → `dist/`

## 项目结构

```
src/
├── main.jsx                        # 入口: BrowserRouter + EditorProvider
├── App.jsx                         # Header + <Routes>
├── index.css                       # CSS 变量 (:root) + 全局样式 + 字体导入
│
├── context/EditorContext.jsx        # 全局状态 (useReducer)
├── hooks/useExport.js              # Canvas 专属导出 + html2canvas 旧模板兜底
├── utils/
│   ├── exifReader.js               # EXIF 解析 (exif-js Promise 封装)
│   ├── colorExtractor.js           # K-means 色彩提取 (Canvas 2D)
│   └── imageUtils.js               # 图片尺寸/blob URL 工具
│
├── components/ui/                  # 通用 UI 组件库
│   ├── Button.jsx + .module.css
│   ├── Input.jsx + .module.css
│   ├── ColorPicker.jsx + .module.css
│   ├── Dialog.jsx + .module.css     # 使用 createPortal 挂到 body
│   └── RangeSlider.jsx + .module.css
│
├── features/
│   └── crop/                       # 通用裁切能力: CropDialog + 标准裁切字段
│
├── pages/
│   ├── MarketPage/                 # 首页 — 可搜索的编辑杂志式模板市场
│   │   ├── MarketPage.jsx
│   │   ├── MarketTitle.jsx
│   │   ├── TemplateGrid.jsx
│   │   └── TemplateCard.jsx        # 点击 → navigate(/edit/:id)
│   │
│   └── WorkbenchPage/              # 编辑页 — 工具栏 + 实时画布 + 参数面板
│       ├── WorkbenchPage.jsx
│       ├── ControlPanel/
│       │   ├── ControlPanel.jsx     # 右侧参数面板（独立滚动）
│       │   ├── UploadButton.jsx     # 图片上传 + EXIF + 色彩提取
│       │   ├── SettingsGroup.jsx    # 可复用设置组 (label + 控件)
│       │   ├── ColorPalette.jsx     # 提取色板 → 点击切换边框色
│       │   ├── ExportButton.jsx
│       │   └── ExportDialog.jsx     # 画质选择 (原始/高清/标准)
│       └── CanvasPreview/
│           ├── CanvasPreview.jsx    # 右侧预览区
│           └── EmptyState.jsx       # 无图片时的占位提示
│
└── templates/                      # ⭐ 模板系统 — 加模板只需加一个文件夹
    ├── registry.js                 # 自动发现所有 config.js 并注册
    ├── ClassicWhite/               # 经典纯白画廊
    ├── CyberDark/                  # 工业极客暗黑
    ├── VintageFilm/                # 复古暖调胶片 (双线内边框)
    ├── StreetLeica/                # 德味硬核参数 (红点+分割线)
    ├── SplitColor/                 # 色彩分离 (上色块+下图片)
    ├── PaletteCard/                # 主色吸取卡片 (自动 4:3 / 3:4)
    ├── SocialCanvas/               # 社媒比例画布 (完整原图 + 纯色留白)
    └── DeviceFrame/                # 机型外壳 (手机/笔记本)
```

## 路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | MarketPage | 正式模板市场，只展示 `visibility: 'public'` 的已验收模板 |
| `/hide` | MarketPage | 隐藏模板测试区，展示 `visibility: 'hidden'` 的未发布模板 |
| `/edit/:templateId` | WorkbenchPage | 模板编辑器 |

EditorProvider 包裹在 Router 外层，但模板之间是独立工作流；进入不同模板会重新应用默认设置并清空照片、尺寸和提取色。

## 模板系统

### 每个模板文件夹至少包含 4 个文件：

```
templates/NewTemplate/
├── config.js              # 元数据和默认设置
├── NewTemplate.jsx        # React 组件 (forwardRef, data-template-root)
├── NewTemplate.module.css # 样式
├── NewTemplateControls.jsx # 特有控制面板 (可选, 无特有设置时返回 null)
└── export.js              # Canvas 专属导出 (新模板必须提供)
```

### config.js 格式：

```js
export default {
  id: 'kebab-case-id',       // 唯一 ID，对应路由 /edit/:id
  name: '显示名称',
  tag: '标签',
  visibility: 'public',       // 'public' 出现在 /；'hidden' 出现在 /hide
  description: '模板效果说明', // 市场卡片感叹号弹窗展示
  capabilities: ['能力 1'],    // 市场卡片感叹号弹窗展示
  thumbnailStyle: {           // 卡片缩略图的 CSS
    bgColor: '#ffffff',
    textColor: '#000000',
    borderStyle: 'solid',
  },
  defaultSettings: {          // 选中模板时的初始设置
    padding: 120,
    bgColor: '#ffffff',
    textColor: '#000000',
    textContent: '',
    fontSize: 'medium',
    fontFamily: 'Space Grotesk',
    // PaletteCard 专属: cardTitle,
    // paletteColor, paletteColorMode, cardTextColor, cardTextColorMode,
    // aspectPreset, photoPosition, fontPreset, titleFontSizePx,
    // autoFitText, showFrameBorder, frameBorderWidth,
    // frameBorderColor, showDivider, cropX, cropY, cropZoom
    // SocialCanvas 专属: aspectPreset, canvasColor, imageScale,
    // imageAlignX, imageAlignY, imageRadiusPx,
    // imageBorderWidthPx, imageBorderColor
  },
  hiddenBaseControls: ['padding'], // 可选: 隐藏无意义通用控件
  colorPaletteSetting: 'bgColor',  // 可选: 智能色板点击写入的 setting key
  fitPreview: true,                // 可选: 预览区完整显示模板，不出现滚动条
  exportStrategy: 'canvas',        // 新模板必须走 Canvas 专属导出
};
```

### 模板组件规范 (NewTemplate.jsx)：

```jsx
import { forwardRef } from 'react';
const MyTemplate = forwardRef(function MyTemplate({ imageSrc, settings }, ref) {
  return (
    <div ref={ref} data-template-root style={{ backgroundColor: settings.bgColor }}>
      <img src={imageSrc} alt="" />
      {settings.textContent && <p>{settings.textContent}</p>}
    </div>
  );
});
```

**关键约束**:
1. 必须 `forwardRef` — ref 传给根 div
2. 根 div 必须有 `data-template-root` 属性 — 导出时用此定位 DOM
3. 通过 `settings.xxx` 获取用户调整的参数
4. 预览组件保持纯 HTML/CSS 渲染，Canvas 绘制逻辑必须放在同目录 `export.js` 或其引用的导出模块里
5. 新模板必须提供 Canvas 专属导出，`html2canvas` 仅作为旧模板兜底路径，不作为新模板验收标准

### 添加新模板步骤：

1. 创建 `src/templates/NewName/` 文件夹
2. 写模板文件 (config.js + 组件 + CSS + Controls + export.js)
3. `registry.js` 自动发现，无需手动注册
4. 若模板有裁切需求，复用 `src/features/crop/CropDialog.jsx`，不要在模板控件内重写拖拽和缩放逻辑

## 状态管理 (EditorContext)

```js
{
  currentTemplateId: 'classic-white',  // 当前选中模板
  imageBlob: File,                     // 原始文件对象
  imageBlobUrl: 'blob:...',           // 用于 <img src>
  imageDimensions: { width, height },
  settings: {                          // 合并 template.defaultSettings + 用户修改
    padding, bgColor, textColor, textContent, fontSize, fontFamily,
    // + 各模板特有设置 (splitColor, deviceType 等)
  },
  extractedColors: ['#AABBCC', ...],   // 从图片提取的 5 个主色调
  exportQuality: 1.0,                  // 0.75 | 0.90 | 1.0
}
```

Dispatch actions: `SELECT_TEMPLATE`, `UPLOAD_IMAGE`, `SET_IMAGE_DIMENSIONS`, `SET_IMAGE_METADATA_TEXT`, `UPDATE_SETTING`, `SET_EXTRACTED_COLORS`, `SET_EXPORT_QUALITY`, `RESET_IMAGE`

`SELECT_TEMPLATE` 会重置 `imageBlob` / `imageBlobUrl` / `imageDimensions` / `extractedColors` / `exportQuality`，保证每个模板都需要重新上传照片，避免跨模板串图和串主色。

## 核心能力

### 裁切能力

- 通用裁切入口在 `src/features/crop/CropDialog.jsx`，样式在 `src/features/crop/CropDialog.module.css`。
- 裁切组件输出标准字段：`aspectPreset` / `cropX` / `cropY` / `cropZoom` / `layoutDirection`。
- `cropX` / `cropY` 是 0-100 的取景位置百分比，`cropZoom` 是 1-3 的额外放大倍数，`layoutDirection` 使用 `horizontal` / `vertical`。
- 模板只负责把自己的取景框比例计算函数传给 `CropDialog`，例如 PaletteCard 通过 `getPaletteCardLayout()` 计算照片面板比例。
- 后续模板需要裁切时必须复用 `CropDialog`，不要在 `TemplateControls.jsx` 内重写弹窗、拖拽、缩放或确认逻辑。

## 导出流程 (useExport.js)

1. 用户点"导出" → ExportDialog 弹窗（Portal 到 body，z-index: 10000）
2. 选择画质：原始(1.0 PNG) / 高清(0.9 JPEG) / 标准(0.75 JPEG)
3. `useExport.js` 优先调用当前模板的 `exportCanvas()`，由模板按原图像素、布局数学和质量档位直接绘制 Canvas
4. `registry.js` 会读取模板同目录 `export.js` 并暴露为 `template.exportCanvas`
5. 如果模板声明 `exportStrategy: 'canvas'` 却没有提供 `export.js`，导出应直接失败并暴露错误，不能静默退回低质量路径
6. `html2canvas` 只保留为旧模板兜底路径；新模板验收必须看 Canvas 导出是否与预览一致

## 响应式断点

- **Desktop** >1080px: 编辑器使用 `66px 工具栏 + 弹性画布 + 336px 参数面板` 三栏布局；模板市场使用双列编辑卡片
- **Compact Desktop / Tablet** 861-1080px: 保持三栏，参数面板收窄到 `306px`
- **Tablet / Mobile** ≤860px: 隐藏工具栏，编辑器切换为 `47% 预览 + 53% 参数面板` 的上下布局；预览始终在上，参数面板独立滚动
- **Small Mobile** ≤520px: 顶栏隐藏次要状态文字，画布和市场边距进一步压缩，按钮与输入仍须保持可触控尺寸
- 外层页面不得整体滚动导致编辑预览离开视口；模板自身必须读取稳定的 `[data-preview-bounds]` 等比适配

## PWA

- `vite-plugin-pwa` 自动生成 Service Worker
- `public/manifest.json` — standalone 模式，黑色主题，图标引用 `public/favicon.svg`
- 离线缓存 JS/CSS/HTML + Google Fonts

## 字体

- `src/index.css` 通过 Google Fonts CDN 引入项目字体
- 基础字体: Space Grotesk / Noto Sans SC / Share Tech Mono
- PaletteCard 艺术字预设: Bebas Neue / Playfair Display / Anton / DM Serif Display / Noto Serif SC
- 后续如需本地字体，优先放入 `public/fonts/` 并用 `@font-face` 替换 CDN，保持模板里的 `fontPreset` 语义不变

## 关键依赖

```
react / react-dom         ^19
react-router-dom          ^7
gsap                      ^3.12
html2canvas               ^1.4
exif-js                   ^2.3
@vitejs/plugin-react      ^4
vite                      ^6
vite-plugin-pwa           ^0.21
```

## 注意事项

### 项目通用规则

- **Dialog 必须用 Portal**: 控制面板有 `position: sticky` + `overflow: auto`，会截断普通 DOM 流中的弹窗
- **全站 UI 风格**: 站点 UI 必须保持 Editorial Magazine Workspace：冷灰白纸张、1px 细线、轻量纸张阴影、细密印刷网格、Cormorant Garamond 大标题和 Inter 小字；蓝色为主交互标记，橙色/青色为辅助状态；避免粗黑边框、黑色实体 offset 阴影、圆润 SaaS 卡片、渐变装饰和大面积柔和阴影
- **市场与编辑器骨架**: 市场页保留期刊信息条、搜索、编辑式双列模板卡和页脚；编辑器桌面端保留左工具栏、中间舞台、右参数面板，移动端必须转为上方预览、下方设置的单列工具台
- **UI 重构边界**: 页面壳、组件结构和 CSS 可以调整，但不得因为视觉改造改写上传、EXIF、色彩提取、裁切坐标、模板布局数学或 Canvas 导出算法；预览和导出仍以各模板共享布局模块为准
- **GSAP 动效边界**: 页面入场、卡片扫描/倾斜、弹窗和预览反馈统一使用 GSAP，并尊重 `prefers-reduced-motion`；预览动效只能作用于独立包装层的 `transform` / `opacity`，不得动画模板根节点宽高、`data-preview-bounds` 或任何参与导出尺寸计算的属性
- **UI 间距规范**: 网页端保持杂志版面的大标题和清晰栏目间距；移动端保持紧凑工具台布局，控件要有足够触控高度，文本不得挤出按钮、标签或卡片
- **模板根元素必须有 `data-template-root`**: 导出依赖此属性定位
- **html2canvas 限制**: 不支持 `backdrop-filter`、`mix-blend-mode` 等高级 CSS，模板样式需保持简单
- **新模板 Canvas 导出**: 后续新增或正式发布的模板必须提供同目录 `export.js`，并在 `config.js` 中声明 `exportStrategy: 'canvas'`；Canvas 导出要和 DOM 预览使用同一套布局、裁切和文字换行数学
- **通用裁切能力**: 所有模板裁切需求都应复用 `src/features/crop/CropDialog.jsx`，标准字段为 `aspectPreset` / `cropX` / `cropY` / `cropZoom` / `layoutDirection`
- **registry.js 使用 `import.meta.glob`**: Vite 静态分析，动态模板字符串 import 不生效
- **色彩提取为纯 JS 实现**: 未使用 color-thief 包，避免 Node Canvas 依赖问题
- **Blob URL 生命周期**: 图片上传生成的 `imageBlobUrl` 由 `EditorProvider` 在 URL 变更或卸载时统一 revoke
- **手机上传优先预览**: `UploadButton` 选中文件后必须先 `createBlobUrl` 并 dispatch `UPLOAD_IMAGE`，让预览立即出现；尺寸、EXIF、主色提取全部异步补齐，不得阻塞第一帧预览
- **图片尺寸读取**: 使用 `getImageDimensionsFromUrl(blobUrl)` 通过 object URL 解码，不要再用 `FileReader.readAsDataURL` 整张转 base64，避免手机大图内存压力
- **上传失败提示**: 手机 HEIC/HEIF 或浏览器不可解码图片要显示明确错误提示，并建议导出 JPG/PNG；不能静默无反应
- **移动端上传体验**: 手机布局中预览固定在上、设置面板在下方独立滚动；上传成功后不要把外层页面滚走，预览应保持可见
- **EXIF 解析**: `src/utils/exifReader.js` 直接 import `exif-js`，不要依赖全局 CDN 注入；无 EXIF 时返回空字符串，不要自动添加 `SHOT ON FRAME.OS` 等品牌文案
- **模板可接收图片上下文**: `CanvasPreview` 会向模板传入 `imageDimensions` 和 `extractedColors`，用于自动横竖屏和主色渲染；旧模板可忽略这些 prop
- **新模板移动端预览规范**: 新增模板必须适配 `config.fitPreview` 的预览容器，移动端要按当前预览框实际宽高等比缩小，保证完整成片始终可见；不要用 `window.innerHeight` / viewport 估算模板尺寸导致内容超出上方预览框
- **新模板尺寸计算**: 若模板需要动态计算预览尺寸，应读取实际预览容器尺寸（例如通过根节点父级或 `ResizeObserver`），用 `min(containerWidth, containerHeight * aspectRatio)` 之类的方式计算宽度；导出尺寸仍通过 `data-export-base-width` / `data-export-base-height` 或模板自己的导出逻辑控制
- **模板可隐藏通用控件**: `config.hiddenBaseControls` 支持隐藏 `padding` / `bgColor` / `textColor` / `textContent` / `fontSize`，用于保持模板独立控制面板
- **模板市场发布状态**: `config.visibility` 控制市场展示位置，`public` 只显示在 `/`，`hidden` 只显示在 `/hide`；当前正式市场包含 PaletteCard 和 SocialCanvas
- **模板说明弹窗**: `config.description` 和 `config.capabilities` 会显示在模板卡片右上角感叹号弹窗中；点击感叹号不能触发模板跳转
- **隐藏市场返回路径**: 从 `/hide` 进入模板编辑器会把返回路径写入 route state，控制面板返回按钮应回到 `/hide`
- **智能色板目标字段**: `config.colorPaletteSetting` 指定提取色板点击后写入的 setting key；PaletteCard 使用 `paletteColor`

### PaletteCard 模板规则

- **PaletteCard 比例系统**: `aspectPreset` 支持 `auto` / `4:3` / `16:9` / `20:9` / `5:4`；`auto` 不裁切，默认左右布局，照片在左、右侧生成与原图同像素尺寸的色卡；非 `auto` 比例按布局方向转置，左右布局必须保持用户选的横向比例（如 `20:9`），上下布局必须转置为竖向比例（如 `9:20`），不能再按原图横竖决定最终画幅
- **PaletteCard 裁切设置**: PaletteCard 复用 `src/features/crop/CropDialog.jsx`；`cropX` / `cropY` 是 0-100 的取景位置百分比，`cropZoom` 是 1-3 的额外放大倍数，`layoutDirection` 会映射到 `photoPosition`；这些设置只作用于非 `auto` 比例，裁切必须在弹窗里选择比例、触摸/拖拽取景、调整缩放，点击确认后才写回主预览；预览和导出必须使用同一套 cover + background-position 数学
- **PaletteCard 布局计算**: `src/templates/PaletteCard/paletteCardLayout.js` 负责横竖判断、比例解析、默认照片位置、边框/分割线尺寸、原始导出尺寸和质量档位等比例缩放；PaletteCard 的 DOM 预览和 Canvas 导出都必须从这里取尺寸
- **PaletteCard 布局控制**: 用户通过“左右/上下 + 反转”控制照片和色卡顺序，内部映射到 `photoPosition: left/right/top/bottom`；左右默认照片左色卡右，反转后色卡左照片右；上下默认照片上色卡下，反转后色卡上照片下
- **预览等比导出**: PaletteCard 使用 `src/templates/PaletteCard/export.js` 暴露的 Canvas 导出，并在 `config.js` 声明 `exportStrategy: 'canvas'`；根节点仍保留 `data-export-mode="scale-preview"`、`data-export-base-width`、`data-export-base-height` 作为旧兜底路径，避免导出重排
- **导出质量缩放**: PaletteCard 原始画质按原图可用像素推导最大成片尺寸，高清为原始尺寸 `0.8x`，标准为原始尺寸 `0.5x`，长宽必须同时按同一系数缩放
- **自动对比文字**: `src/utils/colorContrast.js` 提供 `getReadableTextColor(hex)`；PaletteCard 默认 `cardTextColorMode: 'auto'`，手动选色后切到 `custom`
- **PaletteCard 完整预览**: `config.fitPreview` 会让 `CanvasPreview` 隐藏滚动条并提供稳定的 `[data-preview-bounds]` 测量节点；PaletteCard 只能读取这个稳定预览框的宽高计算最大宽度，不能读取被模板自身撑开的高度，否则网页端会出现预览持续变小的反馈循环
- **PaletteCard 文字保护**: 色卡只渲染顶部色值标识和居中的 `cardTitle`；`cardTitle` 默认空白，由用户自填，不能再自动显示默认标题、副标题或备注；`titleFontSizePx` 是用户选择的目标 px 字号；`autoFitText` 开启时会根据画幅比例、字体预设、标题长度和色卡面板实际宽高缩放，防止文字溢出；移动端预览里字号、padding、gap 都必须按色卡面板比例缩小，顶部色值和居中文字都必须保留可见区域；Canvas 导出的中心文字必须按和 DOM 预览一致的多行换行逻辑绘制，不能导出成单行截断
- **PaletteCard 边框**: `showFrameBorder`、`frameBorderWidth`、`frameBorderColor` 控制外框；`showDivider` 控制照片和色卡之间的分割线，默认沿用外框颜色和粗细
- **PaletteCard 图片比例**: 照片必须通过 `.imageFrame` 的 `background-image` + `background-size: cover` 填充裁切，不允许拉伸变形；可见图像不要用 `<img object-fit>` 承载，因为 html2canvas 可能在导出时拉伸它；隐藏 `<img>` 仅用于预加载

### SocialCanvas 模板规则

- **用途与发布状态**: SocialCanvas 的模板 ID 为 `social-canvas`，当前已发布到正式市场 `/`；用于把原图完整放进指定社媒画幅，以纯色填充剩余区域
- **画布比例**: `aspectPreset` 支持 `original` / `3:4` / `4:5` / `1:1` / `9:16` / `16:9`，默认 `3:4`；切换比例不得进入裁切，也不得改变原图宽高比
- **完整图片布局**: 主图使用 contain 数学完整显示，`imageScale` 控制相对最大可容纳尺寸，`imageAlignX` / `imageAlignY` 控制剩余空间中的位置；DOM 预览和 Canvas 导出必须共同使用 `socialCanvasLayout.js`
- **原图像素导出**: 原始画质根据图片 `naturalWidth` / `naturalHeight` 推导画布尺寸，让完整主图至少一条边保持原始可用像素；导出尺寸不能读取手机或网页预览 DOM 的宽高
- **超大图保护**: 为控制移动浏览器内存，原始画质最长边上限为 6000px；高清为原始画布 `0.8x`，标准为 `0.5x`，长宽必须使用同一缩放系数
- **背景和装饰**: `canvasColor` 默认白色；`imageRadiusPx`、`imageBorderWidthPx`、`imageBorderColor` 必须按 1080px 参考画布等比例缩放，保证预览和导出一致
- **专属 Canvas 导出**: `config.js` 必须声明 `exportStrategy: 'canvas'`，`export.js` 必须直接读取原始图片并创建目标像素 Canvas，不允许截图预览 DOM 作为正式导出
