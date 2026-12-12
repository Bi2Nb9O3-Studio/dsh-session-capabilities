/**
 * Host half of the session-capabilities bundle.
 *
 * One `/capabilities` command writes the per-session selection into the session
 * log (`command/run`), one `capabilities` projection folds those records plus
 * the request headers' tool catalogs, and the plugin enforces the selection by
 * registering `tools.restrict()` and a `skill` guard on each agent's scope.
 *
 * The catalog handshake: `/capabilities catalog` answers with a `tools:` line,
 * which the command lifecycle records in `command/done`; the projection folds
 * that text, so a client can learn the full tool catalog before the first model
 * request without a second transport.
 */

const COMMAND_NAME = 'capabilities'
const PROJECTION_KEY = 'capabilities'
const PLUGIN_LABEL = 'session-capabilities'
const CATALOG_PREFIX = 'tools: '

const NO_TOOLS_PROMPT = [
  'No tools are available in this conversation: the user disabled all of them in the Capabilities panel.',
  'Do not emit tool-call markup (including DSML or any special tokens), do not pretend to call a tool, and never invent a tool name.',
  'Answer in plain text; if the task needs a tool, ask the user to enable it in the Capabilities panel first.',
].join(' ')

const USAGE = [
  '用法：',
  '  /capabilities show                         查看当前开关',
  '  /capabilities set tools=a,b skills=c,d     关闭列出的工具/技能（留空表示全部启用）',
  '  /capabilities reset                        全部启用',
  '  /capabilities catalog                      读取本会话的工具名',
].join('\n')

/** Split a comma separated selection into trimmed, unique, non-empty names. */
function listOf(value) {
  if (typeof value !== 'string') return []
  const names = []
  for (const part of value.split(',')) {
    const name = part.trim()
    if (name !== '' && !names.includes(name)) names.push(name)
  }
  return names
}

/**
 * Parse the command's raw input into the complete next selection.
 * @returns {{ disabled: string[], skills: string[] } | { invalid: true } | undefined}
 *   `undefined` when the input changes no selection (empty, `show`, `catalog`, `help`).
 */
export function parseCapabilityArgs(raw) {
  const input = String(raw ?? '').trim()
  if (input === '' || input === 'show' || input === 'catalog' || input === 'help') return undefined
  if (input === 'reset') return { disabled: [], skills: [] }
  if (!input.startsWith('set')) return { invalid: true }
  const rest = input.slice(3).trim()
  if (rest === '') return { invalid: true }
  const values = new Map()
  let current = undefined
  for (const token of rest.split(/\s+/).filter(Boolean)) {
    const eq = token.indexOf('=')
    if (eq > 0) {
      current = token.slice(0, eq)
      values.set(current, [token.slice(eq + 1)])
    } else if (current !== undefined) {
      // `tools=bash, web` — a bare token continues the previous list.
      values.get(current).push(token)
    } else {
      return { invalid: true }
    }
  }
  const next = { disabled: [], skills: [] }
  for (const [key, parts] of values) {
    if (key === 'tools') next.disabled = listOf(parts.join(','))
    else if (key === 'skills') next.skills = listOf(parts.join(','))
    else return { invalid: true }
  }
  return values.size === 0 ? { invalid: true } : next
}

function emptyState() {
  return { tools: [], disabled: [], skills: [], pending: [], queried: false }
}

function sameNames(left, right) {
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) if (left[i] !== right[i]) return false
  return true
}

function withNames(list, name) {
  const next = list.slice()
  if (!next.includes(name)) next.push(name)
  return next
}

/** Fold one committed session event into the capability state. */
function fold(state, event) {
  if (event === undefined || event === null) return state
  if (event.type === 'request/header') {
    const header = event.data?.header
    // Session format v4 carries `header.tools`; older conversation projections
    // expose the same catalog as `header.prompt.tools`.
    const tools = Array.isArray(header?.tools) ? header.tools : header?.prompt?.tools
    if (!Array.isArray(tools)) return state
    const known = new Set(state.tools)
    let changed = false
    for (const tool of tools) {
      const name = tool?.name
      if (typeof name === 'string' && name !== '' && !known.has(name)) {
        known.add(name)
        changed = true
      }
    }
    if (!changed) return state
    return { ...state, tools: [...known].sort() }
  }
  if (event.type === 'command/run' && event.data?.name === COMMAND_NAME) {
    const args = String(event.data?.args ?? '').trim()
    const commandId = event.data?.commandId
    if (args === 'catalog') {
      const pending = typeof commandId === 'string' ? withNames(state.pending, commandId) : state.pending
      if (state.queried && pending === state.pending) return state
      return { ...state, pending, queried: true }
    }
    const parsed = parseCapabilityArgs(args)
    if (parsed === undefined || parsed.invalid === true) return state
    const disabled = parsed.disabled.slice().sort()
    const skills = parsed.skills.slice().sort()
    if (sameNames(disabled, state.disabled) && sameNames(skills, state.skills)) return state
    return { ...state, disabled, skills }
  }
  if (event.type === 'command/done' && Array.isArray(state.pending) && state.pending.length > 0) {
    const commandId = event.data?.commandId
    if (typeof commandId !== 'string' || !state.pending.includes(commandId)) return state
    const pending = state.pending.filter(id => id !== commandId)
    const next = { ...state, pending }
    const text = typeof event.data?.text === 'string' ? event.data.text : ''
    if (event.data?.kind === 'success' && text.startsWith(CATALOG_PREFIX)) {
      const known = new Set(state.tools)
      for (const name of listOf(text.slice(CATALOG_PREFIX.length))) known.add(name)
      next.tools = [...known].sort()
    }
    return next
  }
  return state
}

const stateSchema = {
  parse(value) {
    const source = value !== null && typeof value === 'object' ? value : {}
    return {
      tools: Array.isArray(source.tools) ? source.tools.filter(name => typeof name === 'string') : [],
      disabled: Array.isArray(source.disabled) ? source.disabled.filter(name => typeof name === 'string') : [],
      skills: Array.isArray(source.skills) ? source.skills.filter(name => typeof name === 'string') : [],
      pending: Array.isArray(source.pending) ? source.pending.filter(id => typeof id === 'string') : [],
      queried: source.queried === true,
    }
  },
}

const viewSchema = { parse(value) { return value } }

const viewCache = new WeakMap()

function viewOf(state) {
  const cached = viewCache.get(state)
  if (cached !== undefined) return cached
  const view = {
    tools: state.tools.slice(),
    disabled: state.disabled.slice(),
    skills: state.skills.slice(),
    queried: state.queried === true,
  }
  viewCache.set(state, view)
  return view
}

function describe(state) {
  const lines = []
  lines.push(state.disabled.length === 0
    ? '工具：全部启用'
    : `已关闭工具：${state.disabled.join(', ')}`)
  lines.push(state.skills.length === 0
    ? '技能：全部启用'
    : `已关闭技能：${state.skills.join(', ')}`)
  return lines.join('\n')
}

export const inject = ['agents', 'commands', 'tools', 'sessionProjections']

/**
 * Register the command, the projection, and the per-agent enforcement.
 * @param ctx - Host context supplying commands, tools and session projections.
 */
export async function apply(ctx) {
  const handle = await ctx.sessionProjections.register({
    key: PROJECTION_KEY,
    stateSchema,
    stateVersion: 2,
    init: () => emptyState(),
    apply: fold,
    wire: { viewSchema, view: viewOf, summary: false },
  })

  /** Per-agent enforcement registrations, replaced on every re-apply. */
  const enforced = new WeakMap()
  /** Whether each live Agent currently has zero tools, read by its prompt section. */
  const noTools = new Map()
  /** One agent-scoped prompt fiber per Agent, disposed with it or with this plugin. */
  const promptFibers = new Map()

  /**
   * Register the once-per-agent prompt section that tells the model not to emit
   * tool calls while the tool list is empty. Its text callback reads the live
   * flag, so later toggles need no re-registration.
   * @param agent - live Agent whose prompt receives the section.
   */
  function ensureNoToolsSection(agent) {
    if (promptFibers.has(agent)) return
    try {
      const fiber = agent.ctx.inject(['systemPrompt'], scope => {
        scope.systemPrompt.section({
          name: 'session-capabilities:no-tools',
          // After every built-in section (the fixed table ends at 10200) and
          // after the conversation system-prompt plugin's append section
          // (20000), so "no tools" is the last instruction the model reads.
          order: 30000,
          text: () => (noTools.get(agent) === true ? NO_TOOLS_PROMPT : ''),
        })
      })
      promptFibers.set(agent, fiber)
    } catch {
      // The prompt registry is optional in non-agent compositions.
    }
  }

  /**
   * Replace one agent's restrictions with the ones its recorded selection names.
   * @param agent - live Agent whose scope receives the restrictions.
   * @param state - current capability state of that agent's session.
   */
  function enforce(agent, state) {
    const previous = enforced.get(agent)
    if (previous !== undefined) {
      for (const dispose of previous) {
        try { dispose() } catch { /* the agent scope may already be disposed */ }
      }
    }
    const scoped = agent.ctx
    if (scoped === undefined) return
    const disposers = []
    let visible
    try {
      visible = new Set(ctx.tools.definitions(agent).map(definition => definition.name))
    } catch {
      visible = new Set()
    }
    for (const name of state.disabled) {
      if (!visible.has(name)) continue
      try {
        disposers.push(scoped.tools.restrict({ deny: [name] }))
      } catch {
        // A scope-local tool cannot be restricted by name; leave it enabled.
      }
    }
    const skills = new Set(state.skills)
    if (skills.size > 0) {
      try {
        disposers.push(scoped.tools.guard(execution => {
          if (execution.name !== 'skill') return undefined
          const target = execution.arguments?.name
          if (typeof target === 'string' && skills.has(target)) {
            return `skill "${target}" is disabled in this conversation; enable it from the Capabilities panel or /capabilities`
          }
          return undefined
        }))
      } catch {
        // Guards are unavailable only on a disposing scope.
      }
    }
    enforced.set(agent, disposers)
    let remaining = []
    try {
      remaining = ctx.tools.definitions(agent).map(definition => definition.name)
    } catch {
      remaining = []
    }
    noTools.set(agent, remaining.length === 0)
    ensureNoToolsSection(agent)
  }

  ctx.commands.register({
    name: COMMAND_NAME,
    description: 'Enable or disable tools, skills and delegated subagent tools for this conversation.',
    handler: invocation => {
      const raw = String(invocation.rawInput ?? '').trim()
      if (raw === 'help') return { kind: 'success', text: USAGE }
      if (raw === 'catalog') {
        let names = []
        try {
          names = ctx.tools.definitions(invocation.agent).map(definition => definition.name).sort()
        } catch {
          names = []
        }
        return { kind: 'success', text: CATALOG_PREFIX + names.join(', ') }
      }
      if (raw === '' || raw === 'show') {
        return { kind: 'success', text: describe(handle.stateOf(invocation.agent.session)) }
      }
      const parsed = parseCapabilityArgs(raw)
      if (parsed === undefined) return { kind: 'success', text: describe(handle.stateOf(invocation.agent.session)) }
      if (parsed.invalid === true) return { kind: 'error', text: USAGE }
      // Derive the next state from the command itself so enforcement does not
      // depend on when the projection folds this command record.
      const state = handle.stateOf(invocation.agent.session)
      const next = {
        ...state,
        disabled: parsed.disabled.slice().sort(),
        skills: parsed.skills.slice().sort(),
      }
      enforce(invocation.agent, next)
      return { kind: 'success', text: describe(next) }
    },
  })

  ctx.on('agent/created', payload => {
    const agent = payload?.agent
    if (agent === undefined) return
    let state
    try {
      state = handle.stateOf(agent.session)
    } catch {
      return
    }
    enforce(agent, state)
  }, { prepend: true })

  ctx.on('agent/disposed', payload => {
    const agent = payload?.agent
    if (agent === undefined) return
    noTools.delete(agent)
    const fiber = promptFibers.get(agent)
    promptFibers.delete(agent)
    if (fiber !== undefined) {
      try { void fiber.dispose() } catch { /* the scope may already be disposed */ }
    }
  })

  // Agents that already exist when this plugin (re)activates — a restored
  // session, or an HMR reload that dropped the previous instance's effects —
  // receive the recorded selection too.
  try {
    for (const agent of ctx.agents.list()) {
      let state
      try {
        state = handle.stateOf(agent.session)
      } catch {
        continue
      }
      enforce(agent, state)
    }
  } catch {
    // The agent registry is optional during early boot.
  }

  // Drop every prompt fiber this instance installed when the plugin unloads.
  ctx.effect(() => () => {
    for (const fiber of promptFibers.values()) {
      try { void fiber.dispose() } catch { /* the scope may already be disposed */ }
    }
    promptFibers.clear()
    noTools.clear()
  }, 'session-capabilities: prompt sections')

  ctx.logger?.info?.(`[${PLUGIN_LABEL}] ready`)
}

export { fold as __fold }
