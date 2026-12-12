# dsh-session-capabilities

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）提供的**按会话逐项开关能力**插件。

在输入框左侧点「能力」（新建会话、还没发第一条消息时也可以点），即可为**当前这个对话**单独启用或关闭工具、技能和子代理；选择会写进该会话的日志，重开会话、恢复或分叉都保留。

> 本仓库代码由 **DeepSeek V4.1 Flash**（`deepseek-v4-1-flash`）生成。

## 功能

- **工具 / 子代理 / 技能** 三组逐项复选框，每项带一句中文提示。
- 每组标题左侧有**整组开关**（全开 / 全关 / 半选）。
- 面板内可按名称筛选，也可手动刷新工具清单。
- 关闭的项从**下一步**起不再出现在模型的工具清单里；技能关闭后调用会被拒绝。
- 选择随会话日志持久化，不同会话互不影响。
- 跟随宿主主题（含深色模式）。

## 环境

- DSH `0.2.2-rc.5`（Desktop 或 Web profile）。
- 纯 JavaScript 客户端与 Host 插件，无构建步骤。

## 安装

任选其一：

1. **本地目录安装**：DSH → Settings → Plugins → Add plugin → 选择本仓库目录。
2. **让 agent 安装**：对 agent 说「用 plugin_manager 的 install_bundle 安装这个目录的绝对路径」。

安装后新建会话即可看到「能力」按钮；已打开的页面刷新一次。

> `package.json` 中的包名是 `@local/dsh-session-capabilities`，安装方式是链接本目录，修改源码后重启 DSH（Host 部分）或刷新页面（客户端部分）即可生效。

## 使用

1. 在输入框左侧点「能力」——新建会话、还没发第一条消息时也可以点。
2. 在「工具 / 子代理 / 技能」中取消勾选要关闭的项（或点分组标题的复选框整组开关）。
3. 开关会**自动应用**（停止操作约 0.4 秒后写入本会话），不需要再点按钮；下一次模型请求即生效。

面板中还有：

- 顶部筛选框：按名称过滤；
- 「刷新」：重新读取本会话的工具清单（例如中途接入了 MCP 服务之后）；
- 「全部启用」：清空所有关闭项（需点两次确认）；
- 底部显示「已应用 / 更改将自动应用」；关闭面板时若还有未写入的改动，会先写入再关闭。

## 命令

不打开面板也可以直接输入：

```
/capabilities show                         查看当前开关
/capabilities set tools=a,b skills=c,d     关闭列出的工具/技能（留空表示全部启用）
/capabilities reset                        全部启用
/capabilities catalog                      读取并记录本会话的工具名（JSON 由面板使用）
```

## 工作原理

- Host 插件（`index.js`）注册 `/capabilities` 命令和 `capabilities` 会话投影。
- 投影折叠三类会话事件：
  - `command/run` / `command/done`：记录用户的选择和一次性的工具清单握手；
  - `request/header`：累积本会话实际出现过的工具名。
- 每个 Agent 创建（或插件重新激活）时，Host 在该 Agent 作用域上调用 `ctx.tools.restrict()` 屏蔽关闭的工具，并注册 `skill` 工具守卫拒绝关闭的技能。
- 客户端（`client.js`）在 `conversation.composer.dock` 放按钮、在 `shell.overlay` 放面板，通过 `/capabilities` 命令写入选择，通过会话投影读取状态。

## 已知限制

- 关闭技能只拒绝 `skill` 工具调用，不会从模型看到的技能清单中隐藏；下次请求可能仍列出该技能。
- 通过 Agent 作用域直接注册的少数内部工具无法按名称屏蔽。
- 会话建立后新挂载的工具，需要点一次「刷新」或等下一次请求写入 `request/header` 才出现。
- 每个会话首次打开面板会留下一条 `/capabilities catalog` 命令记录。
- 本插件不改变沙箱、审批或权限模式，只减少模型可调用的能力。

## 文件

| 文件 | 说明 |
| --- | --- |
| `index.js` | Host 插件：命令、投影、工具限制与技能守卫 |
| `client.js` | Web 客户端：能力按钮与面板 |
| `cordis.patch.yml` | 插入 Host 插件行的补丁 |
| `package.json` | 包清单与 `dsh.bundle` / `dsh.client` 声明 |
| `locale/` | 插件管理页的标题与说明 |
| `icon.svg` | 插件图标 |
| `docs/DETAIL.md` | 更详细的使用与边界说明 |
| `LICENSE` | CC0 1.0 Universal 声明 |

## 许可

本仓库以 [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) 发布：在适用法律允许的范围内，作者已放弃全部著作权及相关权利，代码进入公有领域，不提供任何担保。详见 [LICENSE](LICENSE)。
