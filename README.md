# wumx 中文汉化补丁

这是一个用于将 Windows 版 `wumx` Electron 应用界面汉化的补丁项目。

本仓库只包含汉化脚本、残留检查脚本和说明文档，不包含 `wumx` 原始程序、`app.asar`、解包后的源码、备份包或第三方依赖。

## 内容

- `work/apply_zh_patch.js`：对解包后的 `app.asar` 内容应用中文替换。
- `work/check_residuals.js`：检查核心文件里的韩文和明显未汉化界面英文残留。
- `work/analyze_strings.js`、`work/extract_i18n_candidates.js`：辅助提取字符串清单。

## 使用方法

需要本机已安装 `wumx`，并确认你有权修改自己的本地安装文件。

默认安装路径示例：

```powershell
D:\Program Files (x86)\wumx
```

1. 备份原始包：

```powershell
Copy-Item 'D:\Program Files (x86)\wumx\resources\app.asar' '.\app.asar.original'
```

2. 解包：

```powershell
npx --yes @electron/asar extract 'D:\Program Files (x86)\wumx\resources\app.asar' '.\app_unpacked'
```

3. 应用汉化：

```powershell
node '.\work\apply_zh_patch.js' '.\app_unpacked'
```

4. 检查残留：

```powershell
node '.\work\check_residuals.js' '.\app_unpacked'
node --check '.\app_unpacked\dist\main\main.js'
node --check '.\app_unpacked\dist\renderer\renderer.js'
node --check '.\app_unpacked\dist\main\preload.js'
node --check '.\app_unpacked\dist\cli\wumx.js'
```

5. 重新打包：

```powershell
npx --yes @electron/asar pack '.\app_unpacked' '.\app.asar.zh-CN'
```

6. 替换安装目录：

```powershell
Copy-Item '.\app.asar.zh-CN' 'D:\Program Files (x86)\wumx\resources\app.asar' -Force
```

## 已验证范围

本地验证过的范围包括：

- 核心文件无韩文残留。
- 常见可见英文界面文案已替换。
- `main.js`、`renderer.js`、`preload.js`、`cli/wumx.js` 语法检查通过。
- 运行后主界面显示中文工作区和中文终端名称。

右侧终端中由 PowerShell、系统命令或外部工具输出的英文，不属于 `wumx` 软件界面文案。

## 回滚

如果启动失败或需要还原：

```powershell
Copy-Item '.\app.asar.original' 'D:\Program Files (x86)\wumx\resources\app.asar' -Force
```

如果迁移过本地会话名称，也请保留并按需恢复自己的会话备份。

## 版权说明

本项目不分发 `wumx` 原始程序或其打包内容。请仅在你合法拥有和使用的本地安装副本上应用补丁。

