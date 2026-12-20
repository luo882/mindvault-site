# MindVault 隐私政策

**版本 1.0 · 2026-12-13**

MindVault 思维仓（“本软件”）是一款**本地优先**的文件系统思维导图管理器。本政策说明本软件如何处理您的信息。

---

## 一、核心原则

**本软件不上传、不收集、不分析您的任何个人数据。** 没有账号体系，没有使用统计，没有行为埋点，没有崩溃上报。您的仓库、备注、附件全部保存在您指定的本地文件夹中。

## 二、本软件在本地处理的信息

| 信息 | 存放位置 | 用途 | 是否外传 |
| --- | --- | --- | --- |
| 仓库文件与备注 | 您选择的仓库文件夹 | 软件核心功能 | 否 |
| 应用设置、界面偏好 | 本机用户数据目录 | 记住您的配置 | 否 |
| 元数据数据库（状态、标签、相关方、历史） | 仓库内 `.mindrepo` 文件夹 | 软件核心功能 | 否 |
| DeepSeek API Key | 本机用户数据目录，使用 Windows DPAPI 加密 | 调用您自行配置的 AI 服务 | 否（仅随您的 AI 请求发往 DeepSeek） |
| 机器码 | 本机用户数据目录 | 生成授权、绑定设备 | 仅在您主动购买并发送给销售方时外传 |
| 授权码 | 本机用户数据目录 + 本机注册表 | 校验授权状态 | 否 |

## 三、网络访问

3.1 本软件默认**不进行任何网络通信**。

3.2 仅在您主动配置 DeepSeek API Key 并使用 AI 功能时，本软件会将您选择发送的文本（当前节点、分支或仓库内容）**直接发送至 DeepSeek 官方 API**（`api.deepseek.com`）。该请求不经过开发者服务器。DeepSeek 对数据的处理适用其隐私政策与服务条款，请在配置前自行了解。

3.3 扫描件 OCR 使用 Windows 系统内置的离线 OCR 能力，**不上传图片**。

3.4 邮件、网页链接等外部跳转由系统默认浏览器打开，适用对应网站的政策。

## 四、数据存储与删除

4.1 卸载本软件不会删除您的仓库文件夹。如需彻底清除本机数据，请手动删除仓库文件夹及用户数据目录（可在「设置 → 关于」查看路径）。

4.2 授权相关文件删除后，您可重新输入原授权码恢复；试用记录与授权记录会依授权协议进行校验。

## 五、未成年人

本软件不面向未成年人单独提供服务。未成年人应在监护人指导下使用。

## 六、安全

6.1 API Key 使用 Windows DPAPI 加密存储，仅当前 Windows 用户可解密。

6.2 本软件不提供云端账户，因此不存在因云端泄露导致的数据风险；本地数据的安全取决于您的计算机与备份策略。

## 七、政策变更

本政策可能随软件功能调整而更新。更新后的政策会随新版本发布，或在本软件「关于」页与购买页面公示。继续使用即表示接受更新后的政策。

## 八、联系我们

如对本政策有疑问，请通过购买页面公示的联系方式与开发者联系。

---

# MindVault Privacy Policy

**Version 1.0 · December 13, 2026**

MindVault is a **local-first** mind-map manager built on your own folders. This policy explains how the software handles your information.

## 1. Core Principle

**The Software does not upload, collect or analyze any of your personal data.** There are no accounts, no usage analytics, no tracking, and no crash reporting. Your repositories, notes and attachments stay in the local folders you choose.

## 2. Information Processed Locally

| Information | Location | Purpose | Shared? |
| --- | --- | --- | --- |
| Repository files and notes | Your chosen repository folder | Core functionality | No |
| App settings and UI preferences | Local user data directory | Remember your configuration | No |
| Metadata database (status, tags, stakeholders, history) | `.mindrepo` folder inside the repository | Core functionality | No |
| DeepSeek API key | Local user data directory, encrypted with Windows DPAPI | Call the AI service you configure | No (sent to DeepSeek only with your AI request) |
| Machine code | Local user data directory | Issue and bind your license | Only when you choose to send it to the seller for purchase |
| License key | Local user data directory and local registry | Verify license status | No |

## 3. Network Access

3.1 By default the Software performs **no network communication**.

3.2 Only when you configure a DeepSeek API key and actively use AI features will the Software send the text you choose (current node, branch or repository content) **directly to DeepSeek's official API** (`api.deepseek.com`). Requests do not pass through the developer's servers. DeepSeek's handling of data is governed by its own privacy policy and terms; please review them before configuring.

3.3 OCR for scanned documents uses the offline OCR capability built into Windows; **images are not uploaded**.

3.4 External links open in your default browser and are governed by the destination site's policy.

## 4. Storage and Deletion

4.1 Uninstalling the Software does not delete your repository folders. To remove local data completely, delete the repository folders and the user data directory (the path is shown under Settings → About).

4.2 If license files are deleted, you can reactivate with your original key. Trial and license records are verified in accordance with the license terms.

## 5. Minors

The Software is not offered to minors independently. Minors should use it under the guidance of a guardian.

## 6. Security

6.1 The API key is encrypted with Windows DPAPI and can only be decrypted by the current Windows user.

6.2 There is no cloud account, so there is no cloud-side data exposure. The security of local data depends on your computer and backup practices.

## 7. Changes

This policy may be updated as the Software evolves. Updated versions will ship with new releases and/or be published in the About page and on the purchase page. Continued use constitutes acceptance.

## 8. Contact

For questions about this policy, please contact the developer through the channel published on the purchase page.
