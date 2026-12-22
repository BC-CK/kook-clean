# KOOK Clean

适用于 Windows 版 KOOK **0.113.0** 的非官方去广告补丁。隐藏发现页右下角浮窗、部分横幅和推广弹窗。仅调整本地显示，广告内容仍可能被下载。

## 使用方法

1. 安装 [Node.js 长期支持版](https://nodejs.org/zh-cn)。不需要安装额外的库。
2. 下载 [最新发布版](https://github.com/BC-CK/kook-clean/releases/latest) 中的 ZIP 压缩包，解压到普通文件夹。
3. 右键点击任务栏托盘里的 KOOK 图标，选择退出。
4. 双击 **KOOK.cmd**。输入包含 `app-0.113.0` 文件夹的安装目录，例如 `E:\Apps\KOOK`，按回车。
5. 推荐按 **1** 安装并保留自动更新。显示操作成功后，重新打开 KOOK。

按 **2** 可同时暂停当前版本的主程序更新检查，可能错过安全修复。重新选 **1** 即可恢复更新。按 **3** 校验补丁，按 **4** 恢复原版。更新客户端可能覆盖补丁，其他版本需要重新适配。

## 备份和故障处理

首次安装会在原文件旁生成 `app.asar.kook-clean.bak`，请保留。工具会核对原版文件内容，遇到不同版本、其他补丁或损坏的备份会停止。若无法启动，可退出客户端后选 4，或使用官方安装包重新安装。

命令行示例（在解压目录打开终端）

```powershell
node patch.cjs install "E:\Apps\KOOK"
node patch.cjs verify "E:\Apps\KOOK"
node patch.cjs restore "E:\Apps\KOOK"
```

## 开源许可

[The Unlicense](LICENSE) · 补丁可自由使用、复制、修改、商用和再发布，无需署名。仓库不包含 KOOK 客户端，许可不涉及第三方软件和商标。项目与 KOOK 官方无关联。
