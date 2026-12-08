# MindVault 思维仓 · 官方站点

苹果设计语言的章节式产品页，纯静态（HTML + CSS + 原生 JavaScript），零依赖、零构建。

- 线上地址：https://luo882.github.io/mindvault-site/
- 仓库：https://github.com/luo882/mindvault-site
- 安装包：https://github.com/luo882/mindvault-site/releases/download/v1.14.2/MindVault-1.14.2-Setup.exe

## 使用声明

官方分发的安装包与本站内容**仅供个人使用，禁止任何商业用途**。源代码依据 MIT 许可提供，详见 [`NOTICE.md`](NOTICE.md) 与 [`LICENSE`](LICENSE)。如需商业授权，请先联系作者。

## 目录

```
.
├── index.html           # 页面结构与全部文案
├── styles.css           # 设计令牌、章节布局、交互演示样式
├── main.js              # 滚动叙事、拖拽、右键、搜索、检查器、主题
├── assets/              # 6 张 WebP 截图（约 490 KB）
├── downloads/
│   ├── release-notes.md # 产品版本说明
│   └── SHA256.txt       # 安装包校验值
├── .nojekyll            # 关闭 GitHub Pages 的 Jekyll 处理
├── LICENSE              # MIT（源代码）
├── NOTICE.md            # 个人使用 / 禁止商用声明
└── README.md
```

安装包体积 119 MB，超过仓库单文件 100 MB 限制，因此放在 **Releases** 中，页面按钮直接指向 Release 资产。

## 页面内容

13 个章节，含五个可交互演示：

1. 文件拖拽：拖到另一个文件夹，FLIP 动画 + 磁盘事件日志 + Toast，支持自动演示与触屏点按；
2. 右键菜单：右击打开，含新建 Word / PowerPoint / Excel / Markdown / TXT 子菜单；
3. 全局搜索：打字机循环查询，五档范围切换；
4. 右侧检查器：预览 / 快照 / 历史 / 概览四页签；
5. 主题背景：八套动态背景点击切换。

其余章节覆盖三栏工作台镜头、导图/看板/甘特、批量操作、AI、引用关系、导出与加密、本地优先、版本时间线。

## 本地预览

```bash
npx serve .
# 或
python -m http.server 4174
```

直接双击 `index.html` 也可打开；页面不请求任何外部资源。

## 修改与发布

1. 修改文案：`index.html`；配色与排版：`styles.css` 的 `:root`。
2. 替换截图：`assets/*.webp`，保持 1968 x 1235（AI 图为 2562 x 1393）。
3. 更新安装包：在 GitHub 新建 Release（如 `v1.14.3`），上传 exe，然后修改 `index.html` 中的下载链接与版本号。
4. 推送 `main` 后 GitHub Pages 会自动重新构建（约 1 分钟）。

## 兼容性

Chrome / Edge 100+；尊重 `prefers-reduced-motion`；已验证 1440 / 1280 / 1024 / 820 / 768 / 390 六档宽度。
