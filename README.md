<div align="center">

# Glass Box

See what Claude actually does under the hood, one clickable step at a time.

[![Live][badge-site]][url-site]
[![HTML5][badge-html]][url-html]
[![CSS3][badge-css]][url-css]
[![JavaScript][badge-js]][url-js]
[![Claude Code][badge-claude]][url-claude]
[![License][badge-license]](LICENSE)

[badge-site]:    https://img.shields.io/badge/live_site-0063e5?style=for-the-badge&logo=googlechrome&logoColor=white
[badge-html]:    https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white
[badge-css]:     https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white
[badge-js]:      https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black
[badge-claude]:  https://img.shields.io/badge/Claude_Code-CC785C?style=for-the-badge&logo=anthropic&logoColor=white
[badge-license]: https://img.shields.io/badge/license-MIT-404040?style=for-the-badge

[url-site]:   https://glassbox.neorgon.com/
[url-html]:   #
[url-css]:    #
[url-js]:     #
[url-claude]: https://claude.ai/code

</div>

---

## Overview

Glass Box turns the hidden inner workings of Claude into something you can click through. One line like "spin up subagents to review my writing" becomes a live diagram of the coordinator, the `Task` tool, and the isolated subagents underneath, replayed step by step with the raw API turns beside them.

It is study fuel for the Claude Certified Architect &mdash; Foundations exam: twelve labs that train the exam, with exam-accurate language, a level-by-level Agent SDK build, a playbook of the decision patterns that settle most questions, and a bank of **96 scenario questions** you can drill and score. Around them sit a five-lab **partner track** on rolling Claude Code out to a client, and a four-lab **FDE track** on how Anthropic's forward deployed engineers take an agent to production.

Every run is a hand-authored simulation, not a live API call, so it runs entirely in your browser with no keys and no setup.

**Live:** glassbox.neorgon.com

---

## Labs

**See how it works**

- **Foundations** -- the layer under every other lab, and the one the exam assumes you already have. Type a sentence and watch a tokenizer cut it up, then hover any chunk for what it cost and why -- with live figures measured off your own text -- tokens, characters per token, words in versus tokens out, and the word that split into the most pieces -- plus a legend that isolates one kind of chunk and reports how many tokens it cost you. That is how "rare words are the expensive ones" becomes something you can see rather than a rule to memorise. Watch the next-token distribution re-weight itself as you drag temperature, so *why* temperature cannot supply a guarantee stops being a slogan; then six prompt techniques compared on the same task.
- **Agent Loop** -- two halves. *In practice*: replay a run node by node, click a node to inspect its model, `allowed_tools`, `tool_choice` and context, drag it aside, toggle "what you see" vs "under the hood" API turns while a context-window meter fills. *In theory*: a clickable ledger of every concept in the exchange (hover for the meaning, click for what breaks without it), the hub-and-spoke model with the coordinator's six duties and the four isolated-context rules, a bad-vs-good `Task` prompt pair, parallel spawning, and the built-in toolset (`Glob`, `Grep`, `Read`, `Edit`, `Write`, `Bash`) walked through one incremental investigation.
- **Agent SDK** -- the loop lab shows what Claude Code already does; this is the part you write. Six levels, each adding exactly one layer: a bare stateless call, then tools and the `stop_reason` loop, `AgentDefinition`, hooks, subagents via `Task`, and sessions. Every level lists what it buys you, what still breaks if you stop there, and its caveats -- in Python, with the **TypeScript** variant shown at the four levels where the API genuinely differs. Defining a tool gets its own section, taught as the decorator it is: the plain async function, what `@tool` (or `tool()`) wraps around it, and the schema the SDK derives from the signature and docstring -- because that derivation is the part exam questions are built on. Sessions ends interactively: one investigation, then **resume** and **fork** side by side from the same trunk, one branch carrying a turn you would not want to keep. Then a **config bench**, in three steps: state the case (pick requirements from a dropdown -- issues refunds, must parse as JSON, reads third-party MCP tools -- each landing as a row with its own verdict and the setting it rides on), tune the settings (every knob badges the requirements riding on it, red until its value can actually guarantee them), and read the config, which reports which requirements are merely *requested* rather than *guaranteed* -- the config it judges is rendered live from the knobs, and every knob is badged with the level that introduced it.
- **MCP** -- what the protocol actually is (tools, resources, prompts, the N&times;M problem it removes), then the same task run two ways: improvise an integration (burns tokens on throwaway code) vs a defined MCP server (auto-discovered tools), metered side by side. Both transports with their caveats -- `stdio` for a local server the client launches, Streamable HTTP for a remote one -- then a deep dive into what `stdio` *is*, since naming a transport is not explaining one: the three streams the operating system opens before your code runs, each with the obligation the spec puts on it (the server **must not** write non-MCP to stdout, which is why one `print()` is fatal), the framing rule that makes a byte pipe carry messages, and the same `tools/list` answer written three ways -- correct, with a stray `print()`, and pretty-printed -- where the last two kill the connection for different reasons. Then the question you otherwise have to Google: how does the *model* find out a server's tools exist? Four steps, on a real published server (`crystaldba/postgres-mcp` under docker): spawn the subprocess, the JSON-RPC handshake that makes it a session, `tools/list`, and injection into the request. Each step shows its wire messages and where it breaks, and flips exactly one row of a state panel whose "what the model can call" row stays dark until the last one. Then a server you can read in Python or TypeScript with the shell commands to wire it up and verify it, why an `llms.txt` on a site is *not* an MCP server, and the four-stage anatomy of one tool call plus the structured vs generic `isError` contract.
- **Config Explorer** -- step a repo from bare to fully outfitted (`CLAUDE.md`, `AGENTS.md`, `.claude/rules/`, skills, hooks, `.mcp.json`) in a VS Code-style tree; each file is annotated with what it changes.
- **Plan vs Direct** -- a console that auto-decides planning mode vs direct execution from the guide's signals, with preset scenarios.
- **Context** -- the same conversation replayed under different memory strategies (sliding window, rolling digest, CASE FACTS + digest + recent, breakpoint reinforcement, prefill), split-screen: the chat both sides see vs the request the model actually receives. Watch a window drop the order number, a digest blur `$129.99` into "roughly $130", a persona drift and its catchphrase feed back &mdash; then a technique matrix, a gallery of **where a fact can actually live** between two requests (the messages array, a CASE FACTS block, a scratchpad file, per-agent state plus a manifest, `CLAUDE.md`, a subagent's summary, a semantic index, a resumable session) with what each one survives and what it costs, and a symptom&rarr;cause&rarr;fix gallery.

**Answer the questions**

- **Playbook** -- the exam brief (format, domain weights, what is explicitly out of scope) and the 21 recurring decision patterns. Each opens to the tell in the stem, the shape of the correct option, and the distractor shapes to reject, with the guide questions it decides.
- **Lexicon** -- the exam's operational vocabulary decoded: *synthesize* &ne; *aggregate* &ne; *consolidate*. 22 verb cards grouped by family (each with its stem-tell and the trap built on it), a ten-second test for the combination verbs, and the near-synonym pairs split by the one difference that decides the question.
- **Traps** -- three catalogues. *Distractor lures*: answer shapes that read as senior engineering and lose here, each with the case where it is genuinely right. *Near-miss pairs*: stems that look identical until one word moves the answer, with the discriminator stated. *Before you answer*: a pre-answer routine.
- **Anti-patterns** -- a flip-card gallery of the traps the exam loves, cross-referenced by the live flags in the other labs.
- **Drill** -- 96 questions in the exam's own format. Filter by scenario, weighted domain or difficulty; every answer returns the reasoning for the winner *and* for each option you rejected; the result screen gives a domain-weighted score estimate, groups your misses by the pattern behind them, and reopens any of them in full. It also remembers: the setup screen shows rolling per-domain accuracy across your last runs, with one button that drills your two weakest domains and one that retries the questions you have not got right yet. A run you walk away from is waiting where you left it. Nothing leaves the browser, and **Forget history** clears it.
- **Portable bank** -- the whole bank exports to [Proctor](https://proctor.neorgon.com/)'s format ([`proctor-drill.json`](proctor-drill.json), regenerated with `make proctor`) and runs embedded on the overview -- study mode, timed simulator, PDF export, notes.

**In between: the partner track**

- **Partner: Claude Code** -- deployment paths, install day, isolation layers and headless runs, worked as client scenarios, plus the course claims today's docs contradict.
- **Partner: Governance** -- configure, extend and secure: where a setting lives, which mechanism a need takes, allow / ask / deny, and the Day 0 managed-settings block.
- **Partner: Rollout** -- the admin pre-flight, five observability surfaces, a draggable adoption scorecard, and the 30-day delivery method through to a clean close.
- **Partner: Badge prep** -- the rules under the Partner Badge assessment: twelve patterns, testers for settings precedence and permission order, cheat sheets. It teaches the rules and never reproduces the assessment.
- **Tracks & badges** -- Foundations vs the Partner Badge vs Professional, what each covers, and the org-wide `CLAUDE.md`.

**Beyond Foundations: the FDE track**

- **FDE: Role** -- who forward deployed engineers are, what they are measured on, and how the exam carries over.
- **FDE: Method** -- idea to production in thirteen steps, three gates and a fit check. Its *For agents* section lists the same method as skills another agent can pull (see below).
- **FDE: Evals** -- eval anatomy, graders, the hillclimbing loop, pass@k vs pass^k.
- **FDE: Metrics** -- success criteria, where numbers come from, and comparing two models on twelve hand-authored cases.

Every FDE and partner claim carries a numbered source or an "Our reading" badge.

**About the site**

- **What's new** -- every reader-visible change, newest first. Labs changed in the last 60 days carry a *New* or *Updated* mark on the rail and the overview.

### For agents

[Cerebrotrust](https://github.com/LucianoAdonis/cerebrotrust)'s FDE skills are published at [`/.well-known/agent-skills/index.json`](https://glassbox.neorgon.com/.well-known/agent-skills/index.json) (Agent Skills discovery, one `SKILL.md` per skill with a `sha256` digest). The files are generated with `make skills`; don't edit them by hand.

### Getting around

The rail lists every lab, grouped as on the overview. Click into one and it swaps to *that lab's* sections, highlighting the one you are reading as you scroll, with a back step to the full list -- which is what makes the long labs (Loop, SDK, MCP, Context) navigable instead of a page you scroll and lose your place in.

### About the question bank

Q1&ndash;Q76 follow the official guide's practice test. The guide lists eight exam scenarios but only exercises five of them, so **Structured Data Extraction** and **Developer Productivity Tools** are written here in the same format from the guide's theory chapters &mdash; those chips are marked with a `+`. Every question carries its source, and no answer asserts behaviour the guide does not state.

---

## Keyboard shortcuts

- **0&ndash;9**, **F**, **C**, **V** -- jump to a lab (0 is the overview, F Foundations, C the Context lab, V the Lexicon)
- **P**, **G**, **R**, **B**, **T** -- the partner track; **E**, **M**, **H**, **X** -- the FDE track; **N** -- What's new (outside a running drill)
- **[** / **]** -- previous / next lab; **?** -- the shortcuts sheet
- **1&ndash;4** or **A&ndash;D** -- answer the current drill question (the drill claims the digits while running)
- **Enter** / **N** -- next question, once the answer is revealed
- **Esc** -- close the node inspector
- **Exam mode** (header) -- surface the precise certification terms with glossary tooltips, and expand every playbook pattern

---

## Running locally

ES modules require an HTTP server (not `file://`):

```bash
make serve   # http://localhost:8856
# or
python3 -m http.server 8856
```

---

## Architecture

![Architecture](docs/architecture.svg)

```
glassbox-site/
├── index.html              # App shell: header, lab rail, mount points, inspector, footer
├── css/
│   └── style.css           # Design tokens + all lab styles (clay accent)
├── js/
│   ├── app.js              # Entry point
│   ├── state.js            # LABS + HALVES (the groups) + exam mode (localStorage)
│   ├── render.js           # Shell render + lab router
│   ├── rail.js             # The rail's two views: every lab, or one lab's sections + scroll tracking
│   ├── chrome.js           # Prev / next pager, reading progress, "?" shortcuts sheet
│   ├── events.js           # Rail, exam toggle, keyboard, hash nav
│   ├── ui.js               # Inspector drawer + glossary tooltips
│   ├── tips.js             # Glossary definitions (hover tips)
│   ├── utils.js            # escHtml, highlightCode, toast, copy
│   ├── recency.js          # "New" / "Updated" marks, read from the changelog
│   ├── history.js          # Drill run log: rolling accuracy, weakest domains
│   ├── data/               # Hand-authored content (pure data, no DOM)
│   │   ├── foundations.js  #   tokenizer samples, next-token distributions, prompt techniques
│   │   ├── runs.js         #   agent-loop scenarios
│   │   ├── loop-*.js       #   steer vs enforce, the concept ledger, hub-and-spoke + built-in tools
│   │   ├── sdk*.js         #   L0→L5 build-up, config bench, tool definition, TypeScript variants, sessions demo
│   │   ├── mcp*.js         #   improvised vs defined, transports + server code, stdio, the connection lifecycle
│   │   ├── config.js       #   repo maturity levels + user scope
│   │   ├── planning.js     #   plan-vs-direct signals + cases
│   │   ├── context*.js     #   conversation-memory playouts + where a fact can live
│   │   ├── antipatterns.js #   anti-pattern gallery + inline flags
│   │   ├── exam-brief.js   #   format, scoring, domain weights, out of scope
│   │   ├── patterns.js     #   the 21 answer patterns + their groups
│   │   ├── traps/          #   lures, near-miss pairs, pre-answer checks
│   │   ├── vocab.js        #   the exam's verbs: mechanisms, tells, traps
│   │   ├── questions/      #   question bank, one file per exam scenario
│   │   ├── partner*.js     #   partner track: scenarios, install, governance, rollout, delivery, badge prep
│   │   ├── tracks.js       #   the three credentials + coverage map
│   │   ├── fde*.js         #   FDE track: role, method, evals, metrics (+ the source registry)
│   │   ├── agent-skills.js #   GENERATED by `make skills`: Cerebrotrust's skills for the Method lab
│   │   └── changelog.js    #   What's new, newest first
│   └── labs/               # One module per lab (mount(root)), plus partials
│       ├── overview.js     #   the landing map: labs by group + domain weights
│       ├── foundations.js  loop.js  sdk.js  mcp.js  config.js  planning.js  context.js
│       ├── patterns.js  vocab.js  traps.js  antipatterns.js  drill.js
│       ├── partner.js  governance.js  rollout.js  partner-prep.js  tracks.js
│       ├── fde.js  fde-method.js  fde-evals.js  fde-expect.js
│       ├── changelog.js    #   What's new
│       └── …               #   partials (loop-theory, sdk-tools, sdk-bench, sdk-sessions, mcp-stdio,
│                           #   mcp-lifecycle, context-stores, drill-recall, partner-common,
│                           #   partner-install, rollout-delivery, fde-common): HTML builders, not labs
├── .well-known/agent-skills/  # GENERATED by `make skills`: index.json + one SKILL.md per skill
├── proctor-drill.json      # GENERATED by `make proctor`: the bank in Proctor's format
├── scripts/                # export-skills.mjs, export-proctor.mjs
└── docs/architecture.mmd   # Mermaid source for the diagram above
```

---

<div align="center">
<sub>Part of <a href="https://neorgon.com/">Neorgon</a></sub>
</div>
