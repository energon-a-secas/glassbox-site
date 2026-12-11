.DEFAULT_GOAL := help

PORT = 8856  # glassbox-site (see scripts/repo-tools.sh)

# ── Help ──────────────────────────────────────────────────────────────────────
.PHONY: help
help:
	@echo ""
	@echo "  make serve    Start dev server → http://localhost:$(PORT)"
	@echo "  make kill     Kill this project's HTTP server"
	@echo ""

# ── Dev server ────────────────────────────────────────────────────────────────
.PHONY: serve
serve:
	@echo "Serving → http://localhost:$(PORT)"
	@if [ -f ../../scripts/serve.py ]; then python3 ../../scripts/serve.py $(PORT); else python3 -m http.server $(PORT); fi

# ── Kill ──────────────────────────────────────────────────────────────────────
.PHONY: kill
kill:
	@lsof -ti :$(PORT) | xargs kill 2>/dev/null && echo "Stopped server on port $(PORT)" || echo "No server running on port $(PORT)"

# ── Proctor export ────────────────────────────────────────────────────────────
# Regenerate proctor-drill.json (the bank in Proctor's format) after ANY edit
# to js/data/questions/ — the JSON is committed and drifts otherwise.
.PHONY: proctor
proctor:
	@node scripts/export-proctor.mjs

# ── Agent skills ──────────────────────────────────────────────────────────────
# Publish Cerebrotrust's skills/ at /.well-known/agent-skills/ (index + SKILL.md)
# and regenerate js/data/agent-skills.js. Re-run after any skill change there.
.PHONY: skills
skills:
	@node scripts/export-skills.mjs

# ── Architecture diagram ──────────────────────────────────────────────────────
# Re-render docs/architecture.svg after editing docs/architecture.mmd.
# Needs Chrome/Chromium for mermaid-cli (set PUPPETEER_EXECUTABLE_PATH if it
# cannot find one).
.PHONY: diagram
diagram:
	@npx -y @mermaid-js/mermaid-cli -i docs/architecture.mmd -o docs/architecture.svg -b transparent
