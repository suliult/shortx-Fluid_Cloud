# ShortX 流体云 · ExLink 规则版

下载 [ShortX-Fluid_Cloud-3.8net.txt](https://raw.githubusercontent.com/suliult/shortx-Fluid_Cloud/main/ShortX-Fluid_Cloud-3.8net.txt)，在 ShortX 中导入并启用。已有旧版时，先备份自定义规则并停用旧版。启用时需要能访问 GitHub。点指令顶部图标 →「执行动作」可进入设置。

本版从这个 fork 同步原有规则和 40 条 ExLink 规则，包括 B 站视频、抖音视频、小红书笔记、菜鸟查件等。由剪贴板、选中文本和微信或 QQ 的内置网页触发。浮窗和设置页使用 32 位颜色接口，以兼容 ColorOS。

转换后的规则位于 `rules/` 和 `nolinkrules/`。`00-exlink-` 开头的规则优先匹配具体跳转，`99-exlink-` 开头的规则在原有规则之后补充打开方式。淘宝短链、得物和网易云音乐的 ExLink 规则需要在线展开短链，当前版本暂未收录这三条。

规则数据来自 [ExLink 规则库](https://github.com/SoL01St/exlink-rules/tree/1e8af12e8fec156d9906d92542f66bba7c86e6e8)，以 CC0 1.0 提供。流体云原版由 [nyehueh](https://github.com/nyehueh/shortx-Fluid_Cloud) 制作。
