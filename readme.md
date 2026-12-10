# ShortX 流体云 · ExLink 规则版

下载 [ShortX-Fluid_Cloud-3.8net.txt](https://raw.githubusercontent.com/suliult/shortx-Fluid_Cloud/main/ShortX-Fluid_Cloud-3.8net.txt)，在 ShortX 中导入并启用。已有旧版时，先备份自定义规则并停用旧版。修订 5 启用时会先用 ShortX 内置列表询问界面模式，然后从 GitHub 同步规则。点指令顶部图标 →「执行动作」→「切换界面模式」可随时改选，不需要重新同步。

- **兼容模式（ColorOS 推荐）**：启用说明、同步提示、设置和打开方式都不使用流体云自绘浮窗。复制可处理的链接后，点「流体云 · 选择打开方式」通知，再选目标应用或复制链接；通过选中文本菜单触发时直接显示列表。收不到通知时先检查 ShortX 的通知权限。配置和规则可用内置文本框编辑 JSON。在启用时直接返回也会选择此模式。
- **标准模式**：保留原有浮窗、手势和图形设置页。只有主动选择标准模式才会显示自绘界面。

运行记录会区分「待点通知」「命中规则 → 已请求打开某应用」「未命中规则 → 默认浏览器」以及取消、超时或启动失败。通知点选后的结果在对应的通知动作记录里；交给 Android 系统选择器时，流体云无法得知最终选了哪个应用。流体云生成的结果不包含剪贴板原文、完整链接或提取码。

本版从这个 fork 同步原有规则和 40 条 ExLink 规则，包括 B 站视频、抖音视频、小红书笔记、菜鸟查件等。由剪贴板、选中文本和微信或 QQ 的内置网页触发。浮窗和设置页使用 32 位颜色接口，以兼容 ColorOS。

转换后的规则位于 `rules/` 和 `nolinkrules/`。`00-exlink-` 开头的规则优先匹配具体跳转，`99-exlink-` 开头的规则在原有规则之后补充打开方式。淘宝短链、得物和网易云音乐的 ExLink 规则需要在线展开短链，当前版本暂未收录这三条。

规则数据来自 [ExLink 规则库](https://github.com/SoL01St/exlink-rules/tree/1e8af12e8fec156d9906d92542f66bba7c86e6e8)，以 CC0 1.0 提供。流体云原版由 [nyehueh](https://github.com/nyehueh/shortx-Fluid_Cloud) 制作。
