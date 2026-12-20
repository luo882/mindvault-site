# 第三方开源软件许可声明 / Third-Party Notices

**版本 1.0 · 2026-12-13**

MindVault 思维仓包含以下第三方开源组件。各组件的著作权归其各自作者所有，并依其许可条款使用。

MindVault includes the following third-party open-source components. Copyright in each component belongs to its respective authors and is used under the terms of its license.

---

## 一、组件清单 / Component List

| 组件 Component | 版本 Version | 许可 License | 著作权人 Copyright |
| --- | --- | --- | --- |
| Electron | 45.4.1 | MIT | Electron Community / OpenJS Foundation |
| Chromium | 随 Electron | BSD-3-Clause 等 | The Chromium Authors |
| React / React DOM | 19.3.1 | MIT | Meta Platforms, Inc. |
| TipTap（starter-kit、react、pm 及各扩展） | 3.35.0 | MIT | Tiptap GmbH |
| React Flow（@xyflow/react） | 13.0.3 | MIT | webkid GmbH |
| @tanstack/react-virtual | 3.14.28 | MIT | Tanner Linsley |
| framer-motion | 14.14.0 | MIT | Framer B.V. |
| zustand | 5.1.0 | MIT | Paul Henschel |
| clsx | 2.1.1 | MIT | Luke Edwards |
| marked | 18.3.0 | MIT | Christopher Jeffrey |
| turndown | 7.2.5 | MIT | Dom Christie |
| html-to-image | 1.11.13 | MIT | bubkooo |
| jsPDF | 4.2.1 | MIT | parallax / jsPDF contributors |
| pdfjs-dist | 6.5.438 | Apache-2.0 | Mozilla Foundation 及贡献者 |
| lucide-react | 1.79.0 | ISC | Eric Fennis |
| elkjs | 0.12.1 | EPL-2.0 或 GPL-3.0-or-later（本项目选择 EPL-2.0） | Ulf Rüegg |

> 开发期依赖（TypeScript、Vite、electron-builder、Vitest、Playwright 等）不随最终用户安装包分发，故未列入。

---

## 二、特别说明 / Specific Notices

### 2.1 elkjs（EPL-2.0）

本软件使用 elkjs 进行图布局计算，**未对 elkjs 源码进行修改**，仅以未修改的形式作为独立模块打包使用。依据 Eclipse Public License 2.0，本软件不以 EPL 许可发布，亦无义务公开自身源代码；如对 elkjs 作出修改，修改部分需依 EPL-2.0 公开。

elkjs is used unmodified as a separate module for graph layout. Under EPL-2.0, this software is not licensed under EPL and is not required to disclose its own source code. Any modifications to elkjs itself would have to be made available under EPL-2.0.

### 2.2 Electron / Chromium

安装包中已包含 `LICENSE.electron.txt` 与 `LICENSES.chromium.html`，其中载明 Electron 与 Chromium 所使用各组件的完整许可文本。

The installer bundles `LICENSE.electron.txt` and `LICENSES.chromium.html`, which contain the complete license texts for Electron and Chromium components.

### 2.3 Apache-2.0 组件（pdfjs-dist）

依 Apache License 2.0 第 4 条，随附本声明；如原组件包含 NOTICE 文件，其内容随安装包一并保留。许可证全文见 <https://www.apache.org/licenses/LICENSE-2.0>。

Distributed under Apache License 2.0, Section 4. Any NOTICE file shipped with the component is preserved in the installer. Full text: <https://www.apache.org/licenses/LICENSE-2.0>.

### 2.4 ISC 组件（lucide-react）

```
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of
Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

---

## 三、MIT 许可证全文 / MIT License Text

以下 MIT 许可适用于上表中标记为 MIT 的组件。各组件版权声明以其源文件为准。

The following MIT license applies to the components marked MIT above. Copyright notices for each component are as stated in their source files.

```
MIT License

Copyright (c) <year> <copyright holders>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 四、获取完整许可文本 / Obtaining Full License Texts

- Electron / Chromium：安装目录下的 `LICENSE.electron.txt`、`LICENSES.chromium.html`
- Apache-2.0：<https://www.apache.org/licenses/LICENSE-2.0>
- EPL-2.0：<https://www.eclipse.org/legal/epl-2.0/>
- ISC：见本文第 2.4 节
- MIT：见本文第三节

如您认为本声明遗漏了应署名的组件，请联系开发者，我们会在后续版本中补正。
