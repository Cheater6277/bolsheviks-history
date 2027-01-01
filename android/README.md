# 《布尔什维克》安卓离线读本

[下载签名 APK（约 414 MB）](https://github.com/Cheater6277/bolsheviks-history/releases/download/offline-aa1484b/bolsheviks-history-android-aa1484b.apk) · [定稿版附件与校验值](https://github.com/Cheater6277/bolsheviks-history/releases/tag/offline-aa1484b)

安装单个 APK 即可阅读，首次打开也可以断网。要求 Android 8.0 及以上，建议使用更新过的 Android System WebView。应用名为「布尔什维克」，包名为 `cn.history.bolsheviks`。若系统询问安装来源，请确认下载文件和发布页校验值一致。

- 更新到 1.0.2 时，在同一设备直接打开新版 APK 并选择更新。不要卸载旧版或清除数据。
- 点书架封面开始或继续阅读。下方可打开八卷、全书终章、长篇、人物、国际史、地图和唱片机。
- 正文页点卷名切卷。系统返回键优先关闭弹层。阅读进度和收藏保存在本机，卸载或清除应用数据会清空记录。
- 音乐可在阅读时播放，退到后台会暂停。文中链接到外部档案的部分需联网，应用会先询问，再交给浏览器。
- 安装包直接提供本地资源，未申请网络权限和全盘存储权限。用户主动选取或保存音频时使用系统文件选择器。

## 从源码构建

在完整 Git 仓库根目录操作。需 Python 3.11+、JDK、Android SDK Platform 36、Build Tools 36.0.0，设置 `ANDROID_HOME` 并将 Java 工具加到 PATH。本版在 Windows 上使用 JDK 23 构建。下载上方发布页内的 `bolsheviks-history-offline-aa1484b.zip` 原件，无需自行解压。

```sh
python android/build.py bolsheviks-history-offline-aa1484b.zip
```

输出为 `android/build/unsigned.apk`，需签名才能安装。要生成签名包，安全设置环境变量 `BOOK_KEY_PASSWORD` 后，在上述命令末尾加 `--keystore /path/to/your.p12`，使用同一密码的单密钥 PKCS12 文件。请在仓库外保管私钥。覆盖安装须使用同一签名并遵守系统版本号限制。

构建先核对定稿 ZIP 的 SHA-256。正文、目录、播放器和样式都取自这份 ZIP，手机选卷也直接使用网页组件。内置书架和小屏样式在 `android/web`。音频以不压缩方式存入 APK，由本地请求处理器提供分段读取，地图与正文使用相同的本地来源。

## 校验与回归

```sh
python android/verify.py bolsheviks-history-offline-aa1484b.zip android/build/bolsheviks-history-android-aa1484b.apk --smoke
```

如需核对安装包的签名，可用 Android SDK 的 `apksigner verify --verbose --min-sdk-version 23 --print-certs` 后接 APK 文件路径。指定 23 是为了把旧式 JAR 签名也纳入校验，应用的最低安装版本仍是 Android 8.0。正式版签名证书 SHA-256 为 `0d81ab5c0c66e4e5cc05b230454b27823f79803972ce3fe577d1d033ed5a147b`。安装包文件本身的 SHA-256 则随版本变化，可在对应发布页核对。

校验会逐个比较打包内容、长篇段落与音频存储方式。可选的 `--smoke` 需要项目的 Node 依赖和 Chrome，在离线浏览器中用包内文件检查书架、续读、终章、地图、唱片机和各别册。它只在测试环境将文件提取到临时目录。发布还需用 Android SDK 的 `apksigner verify --verbose --print-certs` 核实签名，在安卓设备或模拟器上断网检查首次启动、返回、重启续读、地图缩放与音乐跳转。
