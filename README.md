# DSH 插件一键安装包

我本机 DeepSeek Harness（desktop profile）里装的 **26 个插件**，整理成一个可以「一键安装」的合集：

- [网页版：`index.html`](index.html) — 每张卡片一个「一键安装」按钮，顶部「一键全装」
- [`install/install-all.cmd`](install/install-all.cmd) — 双击，全部装完
- [`install/install-<插件id>.cmd`](install) — 双击，只装这一个
- [`scripts/install.mjs`](scripts/install.mjs) — 真正的安装器（node 写的）

## 怎么用

**方式一：网页**

1. 打开 <https://luzi2333.github.io/dsh-plugin-pack/>（或本地 `index.html`）
2. 点「一键安装」→ 复制的是 **PowerShell 一行命令**：没拉过仓库会自动 clone 到 `%TEMP%\dsh-plugin-pack`，再调安装器 → 在 PowerShell 里粘贴回车
3. 或点卡片上的 `.cmd` 下载 → 双击运行（同样会自动拉取仓库）

> 首次拉取仓库约 18 MB（含 `local/dsh-bili-whale` 的 13 MB 表情素材），视网络可能需要几分钟；拉过一次后会缓存在 `%TEMP%\dsh-plugin-pack`，之后只需几秒。

**方式二：命令行**

```bash
# 装全部
node scripts/install.mjs --all

# 装指定的（可重复 --id）
node scripts/install.mjs --id dsh-context --id dsh-office

# 看清单
node scripts/install.mjs --list

# 装到别的 profile（默认 desktop）
node scripts/install.mjs --profile web --all

# 只看看会执行什么
node scripts/install.mjs --all --dry-run
```

**装完重启 DSH**（重新打开 dsh web / 桌面端）生效。

## 前置条件

- 本机有 `dsh` 命令（DSH CLI）和 `node`
- 目标 profile 已初始化（首次用 `dsh plugin` 会自动初始化；`desktop` profile 需要先打开过一次桌面端）
- 桌面端运行中也可以装，装完重启才生效

## 安装器做了什么

1. 调 `dsh plugin --profile <profile> add <包@版本>`（一次性把所有包传给 pnpm）
2. 把每个包写进 `<profile>/package.json` 的 `dsh.profile.bundles`（不然装成「纯依赖」，DSH 不会加载）
3. 第一次失败会带 `--dangerously-allow-all-builds` 重试（pnpm 10 默认拦依赖的安装脚本）

## 插件清单

| 插件 | 版本 | 说明 |
| --- | --- | --- |
| billion-context | 0.1.219 | 上下文压缩 |
| browser-skill-dsh-plugin | 0.5.0 | 浏览器自动化（bsk_* 工具） |
| dsh-better-sidebar | 0.33.0 | 侧边栏：文件树 / 编辑器 / 变更 / 任务 |
| dsh-bili-whale | 1.0.1 | B 站插件（本地打包） |
| dsh-client-ui-skin-maid-atelier | 0.1.12 | 女仆主题皮肤 |
| dsh-composer-quill | 0.31.53 | 输入框补全 / 改写 |
| dsh-context | 0.87.1 | 上下文洞察与管理 |
| dsh-cookie-cleaner | 0.7.1 | 修复 cookie 太多导致的启动失败 |
| dsh-guizang-design | 0.1.4 | 歸藏设计 skill 套件 |
| dsh-i-have-adhd | 1.0.2 | ADHD 友好的输出整理 |
| dsh-m | 0.12.24 | 插件市场（dshm CLI） |
| dsh-office | 1.2.2 | 在 Word/Excel/PPT 里改文档 |
| dsh-ops | 0.5.5 | 文件与 PTC 工具（Windows x64 等） |
| dsh-plugin-session-purge | 1.3.6 | 会话回收站删除 |
| dsh-pocket | 2.13.2 | 手机扫码访问电脑上的 DSH |
| dsh-posterflow-ai | 0.1.3 | PosterFlow 生图模式入口 |
| dsh-purge-community | 1.7.14 | 学习/实验向附加组件（本地打包） |
| dsh-qq-onebot | 1.4.0 | QQ 频道（OneBot 11 / NapCat） |
| dsh-qqbot | 0.5.5 | QQ 私聊/群聊对话 |
| dsh-thinking-lang | 1.0.9 | 设置推理语言 |
| dsh-tui | 0.20.2 | 终端界面 |
| dsh-univer-office | 0.6.1 | Univer 表格/文档集成 |
| dsh-whale-widget | 0.4.2 | 右下角 DeepSeek 余额小鲸鱼 |
| dsh-windows-mcp | 0.2.12 | Windows 桌面自动化 MCP |
| dshmarket | 1.84.1 | 可视化插件市场 |
| superpowers-dsh | 0.5.0 | TDD / 调试 / 规划等 skill |

> 本地插件 `dsh-bili-whale` 和 `dsh-purge-community` 已经打包进 `local/`，离线也能装。
> 其余插件按清单里的**精确版本**从 npm 安装。

## 目录结构

```
dsh-plugin-pack/
├─ index.html            网页：每个插件「一键安装」+「一键全装」
├─ dsh-pack.json         插件清单（安装器读这个）
├─ install/              每个插件一个 .cmd，另加 install-all.cmd
├─ scripts/install.mjs   安装器
├─ local/                两个本地插件（dsh-bili-whale 源码 + dsh-purge-community tgz）
└─ icons/                插件图标（有就用了）
```

## 出问题

- **提示找不到 profile**：先用 `dsh --profile <名字> --help` 或直接 `dsh plugin --profile <名字> list` 初始化，或者检查 profile 名写对没有（`desktop` 需要先打开过桌面端）。
- **pnpm 报 `ERR_PNPM_IGNORED_BUILD_SCRIPTS`**：安装器会自动带 `--dangerously-allow-all-builds` 重试；仍失败时按 pnpm 输出里的提示把包加进 `pnpm-workspace.yaml` 的 `allowBuilds`。
- **装了没生效**：检查 `<profile>/package.json` 的 `dsh.profile.bundles` 里有没有这个包名，然后重启 DSH。
