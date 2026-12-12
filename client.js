window.__ModuleLoader__.load({
  id: '@local/dsh-session-capabilities',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sessionCapabilities'

    /** Delegation tools grouped under the Subagents heading. */
    const SUBAGENT_TOOLS = new Set([
      'subagent',
      'subagent_fork',
      'subagent_oar',
      'list_subagent_models',
      'list_agents',
      'send_message',
      'interrupt_agent',
      'wait_agent',
      'workflow',
      'ralph',
      'team_task_create',
      'team_task_get',
      'team_task_list',
      'team_task_update',
    ])

    /** 工具名 → 一句话中文提示，取自 DSH 工具目录。 */
    const TOOL_HINTS = {
      "plugin_manager": "列出当前 profile 中的插件或组合包，启用或禁用它们，安装组合包或移除已安装的组合包。",
      "plugin_market": "列出用户配置的插件市场索引、某个索引提供的可安装组合包（可选按搜索查询匹配），或某个组合包的版本。",
      "list_mcp_resource_templates": "列出 MCP 服务器提供的参数化资源 URI 模板。",
      "list_mcp_resources": "列出 MCP 服务器提供的资源。",
      "read_mcp_resource": "按 URI 从指定服务器读取 MCP 资源。",
      "stagehand_act": "使用配置的 Stagehand 模型执行一次自然语言浏览器操作。",
      "stagehand_extract": "使用配置的 Stagehand 模型与可选的 JSON Schema 提取页面数据。",
      "stagehand_navigate": "将 Stagehand 浏览器标签页导航至指定 URL。",
      "stagehand_observe": "使用配置的 Stagehand 模型查找符合指令的浏览器操作。",
      "stagehand_screenshot": "截取 Stagehand 标签页图像以供视觉检查。",
      "stagehand_tabs": "列出、创建、选择或关闭 Stagehand 浏览器标签页。",
      "propose_action": "在本次回答下方向用户展示一张可选操作卡片。",
      "ask_user_question": "继续操作前，如果需要确认、选择或缺失的信息，请向用户提出简明问题。",
      "run_code": "针对可用工具执行 TypeScript 程序。",
      "exit_plan_mode": "仅在规划模式下使用。",
      "bash": "执行 bash 命令（bash -c）并返回 stdout/stderr。",
      "office_convert": "将文档转换为另一种格式。",
      "office_recalculate": "重算电子表格公式。",
      "office_render": "将文档页面、幻灯片或工作表区域渲染为你可以查看的图片。",
      "present": "将已有文件声明为交付给用户的最终交付物。",
      "pwsh": "执行 PowerShell 命令（pwsh -Command）并返回 stdout/stderr。",
      "cordis_inspect_list": "列出 Host 当前已知的所有 Cordis Inspect Provider，包括本地 Host Provider 和 Client 同步的最新清单。",
      "cordis_inspect_query": "执行 Inspect Provider 声明的只读查询。",
      "str_replace_editor": "用于查看、创建和编辑文件的自定义编辑工具：",
      "apply_patch": "用一个补丁新增、更新、删除或移动 UTF-8 文本文件；变更跨越多个文件或分离区域时，优先于多次 edit 调用。",
      "edit": "通过替换字面量文本来编辑现有 UTF-8 文本文件。",
      "read": "读取 UTF-8 文本文件，并返回带行号的内容。",
      "read_image": "读取 PNG/JPEG/WebP/GIF 文件并返回图像本身。",
      "write": "创建或完全替换 UTF-8 文本文件。",
      "glob": "查找路径匹配 glob 模式的文件（不含目录），包括隐藏文件和被忽略的文件。",
      "grep": "使用 ripgrep 正则表达式搜索文件内容。",
      "terminal_close": "关闭一个持久终端，并等待其捕获且所有的进程树完全退出。",
      "terminal_list": "列出当前 agent 所有的持久终端会话。",
      "terminal_open": "通过已注册的后端类型创建按所有者隔离的持久终端会话。",
      "terminal_read": "从持久终端读取一页有界的保留输出，不发送输入。",
      "terminal_send": "向持久终端发送文本。",
      "terminal_signal": "向持久终端当前的前台进程组发送允许的信号。",
      "user_terminal_list": "列出用户在本对话旁侧栏中控制的终端，包括用户从你手中接管的终端：id、标题、起始目录，以及是否有命令正在运行（yes | no | unknown）。",
      "user_terminal_read": "读取用户控制的终端的渲染屏幕，例如用户提到刚看到的报错时。",
      "create_goal": "创建一个持久化目标，使当前会话跨自动延续 Round 持续工作。",
      "get_goal": "读取当前会话目标，包括 update_goal 所需的 id 和 revision。",
      "update_goal": "更新当前目标。",
      "schedule_create": "创建定时任务。",
      "schedule_edit": "按 id 更新、暂停、恢复或删除一个定时任务。",
      "schedule_list": "列出定时任务，包括从其他会话创建的任务。",
      "schedule_view": "按 id 查看一个定时任务。",
      "lsp": "查询语言服务器，以精确导航代码。",
      "ralph": "围绕一个不可变目标运行使用全新 agent 的前台 Ralph 循环。",
      "skill": "加载某项 skill（技能）的完整说明。",
      "session_event_read": "从一个已获授权的会话中读取一个完整且未删节的事件，以及可选的相邻原始事件概述。",
      "session_event_search": "在一个已获授权的会话中搜索先前事件；如果搜索当前会话，则排除执行此次调用的步骤。",
      "session_event_trace": "读取已获授权会话中某个事件的所有直接替换关系，以及该事件与其引用的来源事件之间的关系。",
      "session_search": "搜索调用方工作区中的先前会话，并从每个会话返回匹配度最高的事件。",
      "session_trace": "读取围绕一个会话的已授权会话谱系，包括完整可见的祖先和后代关系。",
      "subagent_oar": "将上下文完整的任务委派给已配置的外部 agent。",
      "list_subagent_models": "查询允许为 subagent 显式选择的路由。",
      "subagent": "将一项自包含任务委派给 subagent（在自身上下文中工作的独立 agent），用它卸载聚焦且独立的工作，例如研究、限定范围的实现或分析，以免消耗当前对话的上下文。",
      "interrupt_agent": "请求 subagent 停止当前工作。",
      "list_agents": "列出整棵 subagent 树：根代理和所有可达的可继续后代，包括调用方自身。",
      "send_message": "向代理发消息。",
      "wait_agent": "等待下一步可处理的输入，包括 Agent 消息、完成通知和用户引导。",
      "job_kill": "请求取消正在运行的后台任务。",
      "job_list": "列出你的后台任务（包括正在运行和已完成的任务）及其 id、种类和状态。",
      "job_output": "读取后台任务：流式任务返回自上次读取以来的输出，已完成的最终输出任务返回其结果。",
      "team_task_create": "在共享 Team 任务板上创建一个无 owner 的 pending task。",
      "team_task_get": "在修改或执行共享任务前，读取其完整的最新值。",
      "team_task_list": "列出共享任务，包括 readiness、owner、revision、blocker 与 write-scope warning。",
      "team_task_update": "使用 team_task_get 或 team_task_list 返回的最新 revision，对共享任务操作执行 compare-and-set。",
      "todo_write": "记录并更新任务列表，用于规划多步骤工作并展示进度；简单的单步骤任务无需使用。",
      "working_directory": "读取当前工作目录，或通过 cd 改变它。",
      "create_worktree": "从本地提交、分支或标签创建新的 Git 分支与工作树，再将本 Session 的工作目录切换到该位置。",
      "workflow": "运行用于大规模编排 subagent 的 JavaScript 工作流脚本。",
      "load_workspace_dependencies": "获取随包附带的 Python 和库目录的绝对路径，以及随包 Python 发行版的版本。",
      "web_fetch": "获取指定 HTTP(S) URL 的内容，并将其解码为文本后返回。",
      "web_search": "在 Web 上搜索最新信息。"
    }
    /** 随产品发布的技能名 → 一句话中文提示。 */
    const SKILL_HINTS = {
      "dsh-doc": "DSH 文档与插件开发指南",
      "office": "Office 文档处理总入口",
      "office-docx": "Word 文档创建、读取与编辑",
      "office-pptx": "PowerPoint 演示文稿",
      "office-xlsx": "Excel 工作簿与公式",
      "diagnose-windows-sandbox-acl": "诊断 Windows 沙箱权限问题"
    }

    const zh = {
      chip: '能力',
      'chip.title': '选择本对话启用的工具、技能与子代理',
      title: '本对话能力',
      tools: '工具',
      subagents: '子代理',
      skills: '技能',
      filter: '筛选工具…',
      apply: '应用',
      cancel: '取消',
      close: '关闭',
      enableAll: '全部启用',
      confirmEnableAll: '确认全部启用',
      refresh: '刷新',
      loading: '正在读取…',
      emptyTools: '还没有读到工具清单。发送一条消息后再打开本面板。',
      emptySkills: '本会话没有可切换的技能。',
      hint: '开关会自动应用，并从下一步生效；选择随本会话保存。',
      applying: '应用中…',
      pendingApply: '更改将自动应用',
      applied: '已应用',
      dismissed: '已忽略',
      crashed: '能力面板出错',
      'error.session': '会话尚未就绪，请稍后再试。',
      'error.command': '宿主没有提供 /capabilities 命令，插件可能未激活。',
      'error.apply': '应用失败：',
      'error.load': '读取失败：',
    }

    const en = {
      chip: 'Capabilities',
      'chip.title': 'Choose the tools, skills and subagents enabled in this conversation',
      title: 'Conversation capabilities',
      tools: 'Tools',
      subagents: 'Subagents',
      skills: 'Skills',
      filter: 'Filter tools…',
      apply: 'Apply',
      cancel: 'Cancel',
      close: 'Close',
      enableAll: 'Enable all',
      confirmEnableAll: 'Confirm enable all',
      refresh: 'Refresh',
      loading: 'Loading…',
      emptyTools: 'No tool catalog yet. Send one message, then open this panel again.',
      emptySkills: 'This session offers no switchable skills.',
      hint: 'Switches apply automatically from the next step and stay with this conversation.',
      applying: 'Applying…',
      pendingApply: 'Applying changes…',
      applied: 'Applied',
      dismissed: 'Dismissed',
      crashed: 'Capabilities panel failed',
      'error.session': 'The session is not ready yet.',
      'error.command': 'This host offers no /capabilities command; the plugin may be inactive.',
      'error.apply': 'Applying failed: ',
      'error.load': 'Reading failed: ',
    }

    const CSS = `
.dshcap-chip{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 6px;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-tertiary,#777);font-size:13px;line-height:22px;cursor:pointer;white-space:nowrap}
.dshcap-chip:hover,.dshcap-chip[aria-expanded='true']{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#111)}
.dshcap-badge{min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:var(--dsw-alias-brand-primary,#247bbf);color:var(--dsw-alias-label-primary-foreground,#fff);font-size:10px;line-height:15px;text-align:center}
.dshcap-overlay{position:fixed;inset:0;z-index:1100;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.32))}
.dshcap-card{width:min(560px,100%);max-height:min(70vh,640px);display:flex;flex-direction:column;border-radius:var(--dsw-radius-lg,12px);border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.12));background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#111);box-shadow:var(--dsw-elevation-prominent,0 18px 48px rgba(0,0,0,.18));overflow:hidden;outline:none}
.dshcap-head{display:flex;align-items:center;gap:8px;padding:14px 16px 10px;font-size:14px;font-weight:600}
.dshcap-body{padding:0 16px 8px;overflow-y:auto;flex:1}
.dshcap-toolbar{display:flex;align-items:center;gap:8px;margin:2px 0 8px}
.dshcap-toolbar .dshcap-filter{margin:0}
.dshcap-filter{width:100%;box-sizing:border-box;padding:6px 8px;border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.12));border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-base,transparent);color:inherit;font-size:13px;outline:none}
.dshcap-filter:focus{border-color:var(--dsw-alias-border-selected,#247bbf)}
.dshcap-sec{margin-top:12px}
.dshcap-sec-title{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-tertiary,#777)}
.dshcap-sec-title input{accent-color:var(--dsw-alias-brand-primary,#247bbf);margin:0;flex:none;cursor:pointer}
.dshcap-row{display:flex;align-items:flex-start;gap:8px;padding:4px 6px;border-radius:var(--dsw-radius-sm,6px);cursor:pointer;font-size:13px}
.dshcap-row:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.05))}
.dshcap-row input{accent-color:var(--dsw-alias-brand-primary,#247bbf);margin:2px 0 0;flex:none}
.dshcap-row-text{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.dshcap-row-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshcap-row-hint{font-size:11px;line-height:1.45;color:var(--dsw-alias-label-tertiary,#777);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshcap-hint{margin-top:10px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary,#777)}
.dshcap-status{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-tertiary,#777);white-space:nowrap}
.dshcap-error{margin:0 16px 8px;padding:8px 10px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover-danger,rgba(236,19,19,.08));color:var(--dsw-alias-label-primary,#111);font-size:12px;display:flex;gap:8px;align-items:flex-start}
.dshcap-error span{flex:1;white-space:pre-wrap}
.dshcap-foot{display:flex;align-items:center;gap:8px;padding:10px 16px 14px;border-top:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.08))}
.dshcap-btn{height:28px;padding:0 12px;border-radius:var(--dsw-radius-sm,6px);border:1px solid var(--dsw-alias-border-l2,rgba(0,0,0,.12));background:transparent;color:var(--dsw-alias-label-secondary,#4a4a4a);font-size:12px;cursor:pointer;white-space:nowrap}
.dshcap-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
.dshcap-btn:disabled{opacity:.55;cursor:default}
.dshcap-primary{height:28px;padding:0 14px;border-radius:var(--dsw-radius-sm,6px);border:0;background:var(--dsw-alias-button-primary-fill,#247bbf);color:var(--dsw-alias-label-primary-foreground,#fff);font-size:12px;cursor:pointer}
.dshcap-primary:hover{background:var(--dsw-alias-button-primary-hover,#1f6aa5)}
.dshcap-primary:disabled{opacity:.6;cursor:default}
.dshcap-x{border:0;background:transparent;color:var(--dsw-alias-label-tertiary,#777);font-size:16px;line-height:1;cursor:pointer;padding:2px 6px;border-radius:var(--dsw-radius-sm,6px)}
.dshcap-x:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06));color:var(--dsw-alias-label-primary,#111)}
`

    /** Minimal external store bridging the composer chip and the frame-wide panel. */
    function createRequestStore() {
      let value = null
      const listeners = new Set()
      return {
        get: () => value,
        set(next) {
          if (Object.is(next, value)) return
          value = next
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    return {
      inject: ['sessions', 'slots', 'locale', 'remote', 'remote.skills'],
      apply(ctx) {
        const sessions = ctx.sessions
        const store = createRequestStore()
        // One catalog handshake per Session per page load, even when the
        // projection frame has not arrived yet.
        const catalogRequested = new Set()

        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'session-capabilities: dictionaries',
        )
        const t = ctx.locale.bind(NS)

        /** Keep a crashing panel visible as an error card instead of blanking the slot. */
        class PanelBoundary extends React.Component {
          constructor(props) {
            super(props)
            this.state = { error: null }
          }
          static getDerivedStateFromError(error) { return { error } }
          componentDidCatch(error, info) {
            console.error('[session-capabilities] panel crashed', error, info)
          }
          render() {
            if (this.state.error === null) return this.props.children
            return h('div', { className: 'dshcap-overlay' },
              h('div', { className: 'dshcap-card' },
                h('div', { className: 'dshcap-head' }, t('crashed')),
                h('div', { className: 'dshcap-error', style: { marginTop: 0 } },
                  h('span', null, String(this.state.error && this.state.error.message || this.state.error)),
                ),
                h('div', { className: 'dshcap-foot' },
                  h('button', {
                    type: 'button',
                    className: 'dshcap-btn',
                    onClick: () => {
                      this.setState({ error: null })
                      this.props.onReset()
                    },
                  }, t('close')),
                ),
              ),
            )
          }
        }

        function toggle(set, name, on) {
          const next = new Set(set)
          if (on) next.delete(name)
          else next.add(name)
          return next
        }

        function Row({ item, checked, onToggle }) {
          const hint = item.hint ?? ''
          return h('label', { className: 'dshcap-row' },
            h('input', {
              type: 'checkbox',
              checked,
              onChange: event => onToggle(event.target.checked),
            }),
            h('span', { className: 'dshcap-row-text' },
              h('span', { className: 'dshcap-row-name' }, item.name),
              hint === ''
                ? null
                : h('span', { className: 'dshcap-row-hint', title: hint }, hint),
            ),
          )
        }

        function Section({ title, items, draft, onToggle, onToggleAll }) {
          if (items.length === 0) return null
          const enabled = items.filter(item => !draft.has(item.name)).length
          const allEnabled = enabled === items.length
          const mixed = enabled > 0 && enabled < items.length
          return h('div', { className: 'dshcap-sec' },
            h('div', { className: 'dshcap-sec-title' },
              h('input', {
                type: 'checkbox',
                checked: allEnabled,
                ref: element => { if (element !== null) element.indeterminate = mixed },
                onChange: () => onToggleAll(!allEnabled),
                'aria-label': `${title}: 全开 / 全关`,
              }),
              h('span', null, `${title} (${items.length})`),
            ),
            items.map(item => h(Row, {
              key: item.name,
              item,
              checked: !draft.has(item.name),
              onToggle: on => onToggle(item.name, on),
            })),
          )
        }

        function Panel({ sessionId, projection, onClose }) {
          const [catalogLoading, setCatalogLoading] = React.useState(false)
          const [skillsLoading, setSkillsLoading] = React.useState(false)
          const [skillItems, setSkillItems] = React.useState([])
          const [error, setError] = React.useState(null)
          const [query, setQuery] = React.useState('')
          const [confirmReset, setConfirmReset] = React.useState(false)
          const [draftTools, setDraftTools] = React.useState(() => new Set(projection?.disabled ?? []))
          const [draftSkills, setDraftSkills] = React.useState(() => new Set(projection?.skills ?? []))
          const [appliedTools, setAppliedTools] = React.useState(() => new Set(projection?.disabled ?? []))
          const [appliedSkills, setAppliedSkills] = React.useState(() => new Set(projection?.skills ?? []))
          const [sending, setSending] = React.useState(false)
          const sendSeq = React.useRef(0)
          const sendRef = React.useRef(null)
          const closeRef = React.useRef(onClose)

          // The catalog handshake: before any request the projection has no tool
          // names, so ask the host once. Its `tools:` answer is recorded in
          // `command/done` and folded into the projection we already receive.
          React.useEffect(() => {
            const tools = projection?.tools ?? []
            if (projection?.queried === true) return undefined
            if (tools.length > 0) return undefined
            if (sessionId === undefined) {
              setError(t('error.session'))
              return undefined
            }
            if (catalogRequested.has(sessionId)) return undefined
            catalogRequested.add(sessionId)
            const live = sessions.binding(sessionId)?.session
            if (live === undefined) {
              setError(t('error.session'))
              return undefined
            }
            let cancelled = false
            setCatalogLoading(true)
            void live.command('/capabilities catalog')
              .then(result => {
                if (cancelled) return
                if (!result.ok || !result.value.matched) setError(t('error.command'))
              })
              .catch(cause => { if (!cancelled) setError(t('error.load') + String(cause)) })
              .finally(() => { if (!cancelled) setCatalogLoading(false) })
            return () => { cancelled = true }
          }, [sessionId, projection?.queried, projection?.tools?.length])

          React.useEffect(() => {
            if (projection?.queried === true) setCatalogLoading(false)
          }, [projection?.queried])

          React.useEffect(() => {
            if (sessionId === undefined) {
              setError(t('error.session'))
              return undefined
            }
            const skillsRemote = ctx.remote ? ctx.remote.skills : undefined
            if (skillsRemote === undefined) {
              setSkillsLoading(false)
              return undefined
            }
            const controller = new AbortController()
            let cancelled = false
            setSkillsLoading(true)
            const run = async () => {
              try {
                const result = await sessions.using(
                  sessionId,
                  { source: 'sessionCapabilities', signal: controller.signal },
                  async reference => {
                    controller.signal.throwIfAborted()
                    const snapshot = reference.binding.session.getSnapshot()
                    if (snapshot.openState !== 'open') throw new Error('session is not open')
                    return skillsRemote.list({ sessionId }, controller.signal)
                  },
                )
                if (cancelled) return
                if (result.ok) {
                  setSkillItems(result.value.skills.map(skill => ({
                    name: skill.name,
                    description: skill.description,
                  })))
                } else {
                  setError(t('error.load') + result.error.message)
                }
              } catch (cause) {
                if (!cancelled && !controller.signal.aborted) setError(t('error.load') + String(cause))
              } finally {
                if (!cancelled) setSkillsLoading(false)
              }
            }
            void run()
            return () => {
              cancelled = true
              controller.abort()
            }
          }, [sessionId])

          React.useEffect(() => {
            const onKey = event => {
              if (event.key !== 'Escape') return
              event.stopPropagation()
              closeRef.current()
            }
            window.addEventListener('keydown', onKey)
            return () => window.removeEventListener('keydown', onKey)
          }, [])

          const sameSet = (left, right) => left.size === right.size && [...left].every(name => right.has(name))
          const dirty = !sameSet(draftTools, appliedTools) || !sameSet(draftSkills, appliedSkills)

          const sendSelection = async (toolsSet, skillsSet) => {
            const live = sessionId === undefined
              ? undefined
              : sessions.binding(sessionId)?.session
            if (live === undefined) {
              setError(t('error.session'))
              return false
            }
            const seq = ++sendSeq.current
            setSending(true)
            setError(null)
            try {
              const line = `/capabilities set tools=${[...toolsSet].sort().join(',')} skills=${[...skillsSet].sort().join(',')}`
              const result = await live.command(line)
              if (seq !== sendSeq.current) return false
              if (!result.ok) {
                setError(t('error.apply') + result.error.message)
                return false
              }
              if (!result.value.matched) {
                setError(t('error.command'))
                return false
              }
              setAppliedTools(new Set(toolsSet))
              setAppliedSkills(new Set(skillsSet))
              return true
            } catch (cause) {
              if (seq === sendSeq.current) setError(t('error.apply') + String(cause))
              return false
            } finally {
              if (seq === sendSeq.current) setSending(false)
            }
          }
          sendRef.current = sendSelection

          // Toggles apply themselves (debounced), so closing the panel never keeps
          // a selection the host has not recorded.
          React.useEffect(() => {
            if (!dirty) return undefined
            const timer = setTimeout(() => { void sendRef.current?.(draftTools, draftSkills) }, 400)
            return () => clearTimeout(timer)
          }, [draftTools, draftSkills, dirty])

          // Mirror external changes (another tab, a command) while this panel is clean.
          React.useEffect(() => {
            if (dirty || sending) return
            const nextTools = new Set(projection?.disabled ?? [])
            const nextSkills = new Set(projection?.skills ?? [])
            setAppliedTools(current => sameSet(current, nextTools) ? current : nextTools)
            setAppliedSkills(current => sameSet(current, nextSkills) ? current : nextSkills)
          }, [projection?.disabled, projection?.skills, dirty, sending])

          const close = async () => {
            if (dirty) {
              const ok = await sendRef.current(draftTools, draftSkills)
              if (!ok) return
            }
            onClose()
          }
          closeRef.current = () => { void close() }

          const tools = [...new Set([
            ...(projection?.tools ?? []),
            ...draftTools,
          ])].sort()
          const visible = query.trim() === ''
            ? tools
            : tools.filter(name => name.toLowerCase().includes(query.trim().toLowerCase()))
          const toolItems = visible
            .filter(name => !SUBAGENT_TOOLS.has(name))
            .map(name => ({ name, hint: TOOL_HINTS[name] ?? '' }))
          const subagentItems = visible
            .filter(name => SUBAGENT_TOOLS.has(name))
            .map(name => ({ name, hint: TOOL_HINTS[name] ?? '' }))
          const skillNames = [...new Set([...(skillItems ?? []).map(item => item.name), ...draftSkills])].sort()
          const skillRows = skillNames
            .map(name => {
              const found = skillItems.find(item => item.name === name)
              return { name, hint: SKILL_HINTS[name] ?? found?.description ?? '' }
            })
            .filter(item => query.trim() === '' || item.name.toLowerCase().includes(query.trim().toLowerCase()))

          /** 整组开关：勾选表头即把该组当前列出的条目全部启用或全部关闭。 */
          const toggleGroup = (setter, items) => enable => setter(current => {
            const next = new Set(current)
            for (const item of items) {
              if (enable) next.delete(item.name)
              else next.add(item.name)
            }
            return next
          })

          const refreshCatalog = async () => {
            const live = sessionId === undefined
              ? undefined
              : sessions.binding(sessionId)?.session
            if (live === undefined) {
              setError(t('error.session'))
              return
            }
            setCatalogLoading(true)
            setError(null)
            try {
              const result = await live.command('/capabilities catalog')
              if (!result.ok || !result.value.matched) setError(t('error.command'))
            } catch (cause) {
              setError(t('error.load') + String(cause))
            } finally {
              setCatalogLoading(false)
            }
          }

          return h('div', {
            className: 'dshcap-overlay',
            onMouseDown: event => { if (event.target === event.currentTarget) void close() },
          },
            h('div', {
              className: 'dshcap-card',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-label': t('title'),
            },
              h('div', { className: 'dshcap-head' },
                h('span', null, t('title')),
                h('span', { style: { flex: 1 } }),
                h('button', {
                  type: 'button',
                  className: 'dshcap-x',
                  onClick: () => { void close() },
                  'aria-label': t('close'),
                }, '\u00d7'),
              ),
              error !== null
                ? h('div', { className: 'dshcap-error' },
                  h('span', null, error),
                  h('button', {
                    type: 'button',
                    className: 'dshcap-x',
                    'aria-label': t('dismissed'),
                    onClick: () => setError(null),
                  }, '\u00d7'),
                )
                : null,
              h('div', { className: 'dshcap-body' },
                h('div', { className: 'dshcap-toolbar' },
                  h('input', {
                    className: 'dshcap-filter',
                    value: query,
                    placeholder: t('filter'),
                    onChange: event => setQuery(event.target.value),
                    'aria-label': t('filter'),
                  }),
                  h('button', {
                    type: 'button',
                    className: 'dshcap-btn',
                    disabled: catalogLoading || sending,
                    onClick: () => { void refreshCatalog() },
                  }, t('refresh')),
                ),
                catalogLoading
                  ? h('div', { className: 'dshcap-hint' }, t('loading'))
                  : null,
                h(Section, {
                  title: t('tools'),
                  items: toolItems,
                  draft: draftTools,
                  onToggle: (name, on) => setDraftTools(current => toggle(current, name, on)),
                  onToggleAll: toggleGroup(setDraftTools, toolItems),
                }),
                h(Section, {
                  title: t('subagents'),
                  items: subagentItems,
                  draft: draftTools,
                  onToggle: (name, on) => setDraftTools(current => toggle(current, name, on)),
                  onToggleAll: toggleGroup(setDraftTools, subagentItems),
                }),
                skillsLoading
                  ? h('div', { className: 'dshcap-hint' }, t('loading'))
                  : null,
                h(Section, {
                  title: t('skills'),
                  items: skillRows,
                  draft: draftSkills,
                  onToggle: (name, on) => setDraftSkills(current => toggle(current, name, on)),
                  onToggleAll: toggleGroup(setDraftSkills, skillRows),
                }),
                catalogLoading || tools.length > 0
                  ? null
                  : h('div', { className: 'dshcap-hint' }, t('emptyTools')),
                !skillsLoading && skillNames.length === 0
                  ? h('div', { className: 'dshcap-hint' }, t('emptySkills'))
                  : null,
                h('div', { className: 'dshcap-hint' }, t('hint')),
              ),
              h('div', { className: 'dshcap-foot' },
                h('button', {
                  type: 'button',
                  className: 'dshcap-btn',
                  onClick: () => {
                    if (!confirmReset) {
                      setConfirmReset(true)
                      return
                    }
                    setDraftTools(new Set())
                    setDraftSkills(new Set())
                    setConfirmReset(false)
                  },
                }, confirmReset ? t('confirmEnableAll') : t('enableAll')),
                h('span', { style: { flex: 1 } }),
                h('span', { className: 'dshcap-status' },
                  sending ? t('applying') : dirty ? t('pendingApply') : t('applied')),
                h('button', { type: 'button', className: 'dshcap-btn', onClick: () => { void close() } }, t('close')),
              ),
            ),
          )
        }

        /** Input-row chip: available in both the new-session hero and the composer. */
        function CapabilitiesDock(props) {
          const sessionId = props.sessionId
          const projection = props.useProjection('capabilities')
          const request = React.useSyncExternalStore(store.subscribe, store.get, store.get)
          const open = request !== null && sessionId !== undefined && request.sessionId === sessionId
          const count = projection
            ? (projection.disabled?.length ?? 0) + (projection.skills?.length ?? 0)
            : 0

          // Keep the panel's snapshot current while it is open for this Session.
          React.useEffect(() => {
            if (!open) return
            if (request.projection !== projection) store.set({ sessionId, projection })
          }, [open, projection, request, sessionId])

          // Leaving this Session (or unmounting the composer) closes the panel.
          React.useEffect(() => () => {
            const current = store.get()
            if (current !== null && current.sessionId === sessionId) store.set(null)
          }, [sessionId])

          if (sessionId === undefined) return null
          return h(React.Fragment, null,
            h('style', null, CSS),
            h('button', {
              type: 'button',
              className: 'dshcap-chip',
              title: t('chip.title'),
              'aria-haspopup': 'dialog',
              'aria-expanded': open,
              onClick: () => {
                if (open) store.set(null)
                else store.set({ sessionId, projection })
              },
            },
              h('span', null, t('chip')),
              count > 0 ? h('span', { className: 'dshcap-badge' }, String(count)) : null,
            ),
          )
        }

        /** Frame-wide panel entry: renders nothing unless a chip requested it. */
        function CapabilitiesOverlay() {
          const request = React.useSyncExternalStore(store.subscribe, store.get, store.get)
          if (request === null) return null
          return h(PanelBoundary, { onReset: () => store.set(null) },
            h(Panel, {
              sessionId: request.sessionId,
              projection: request.projection,
              onClose: () => store.set(null),
            }),
          )
        }

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'session-capabilities',
          order: 5,
          locale: NS,
        }, CapabilitiesDock))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'session-capabilities.panel',
          locale: NS,
        }, CapabilitiesOverlay))
      },
    }
  },
})
