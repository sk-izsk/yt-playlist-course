# Tubewise — common tasks. Run `make` (or `make help`) to list them.
# Package manager is bun; Next and the agent CLI run on Node.

.DEFAULT_GOAL := help
.PHONY: help install dev build start stop lint fmt fmt-check typecheck selfcheck check regression clean \
        list pending show add sync fill report transcripts demo db-generate db-migrate db-copy db-studio user mcp-add db-backup backup-install backup-uninstall

PORT ?= 3000

help: ## Show this list
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z_-]+:.*## / {printf "  \033[32m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ---------------------------------------------------------------- app
install: ## Install dependencies
	bun install

dev: ## Start the dev server on http://localhost:3000 (override: PORT=4000)
	bun run dev --port $(PORT)

build: ## Production build (also catches broken imports)
	bun run build

start: build ## Build, then serve the production build
	bun run start --port $(PORT)

stop: ## Stop whatever is listening on the dev port
	@lsof -ti tcp:$(PORT) | xargs kill 2>/dev/null && echo "stopped :$(PORT)" || echo "nothing on :$(PORT)"

# ---------------------------------------------------------------- quality
# oxlint + oxfmt (Oxc, Rust): no ESLint/Prettier. Config in .oxlintrc.json / .oxfmtrc.json.
SRC := src scripts mcp

lint: ## Lint with oxlint (warnings fail too, so they get fixed instead of piling up)
	bunx oxlint --deny-warnings $(SRC)

fmt: ## Format with oxfmt (writes files)
	bunx oxfmt $(SRC)

fmt-check: ## Fail if any file isn't formatted (run `make fmt` to fix)
	bunx oxfmt --check $(SRC)

typecheck: ## TypeScript, no emit
	bunx next typegen >/dev/null 2>&1; bunx tsc --noEmit

selfcheck: ## Run the small *.check.ts self-tests
	@for f in $$(find src -name '*.check.ts'); do bunx tsx $$f || exit 1; done

check: typecheck lint fmt-check selfcheck ## Everything an agent should run before saying "done"

regression: ## Isolated Postgres + backup regression tests (requires Postgres, Python 3 and age)
	bash scripts/check-regressions.sh

clean: ## Remove build caches (keeps your data)
	rm -rf .next tsconfig.tsbuildinfo

# ---------------------------------------------------------------- agent CLI
# Ids are full UUIDs (the app's copy buttons copy them). Examples:
#   make pending ID=a3450f88-54e6-4a03-adce-cbda5fb844e2
#   make add URL="https://www.youtube.com/playlist?list=..."
list: ## All courses with ids and progress
	bun run --silent agent list

pending: ## Lessons still needing notes (ID=course-id optional)
	bun run --silent agent pending $(ID)

show: ## Full context for a course or lesson (ID=…)
	@test -n "$(ID)" || (echo "usage: make show ID=<course-or-lesson-id>" && exit 1)
	bun run --silent agent show $(ID)

add: ## Import a video/playlist (URL="…")
	@test -n "$(URL)" || (echo 'usage: make add URL="https://youtube.com/..."' && exit 1)
	bun run --silent agent add "$(URL)"

sync: ## Add new videos from a playlist (ID=course-id)
	@test -n "$(ID)" || (echo "usage: make sync ID=<course-id>" && exit 1)
	bun run --silent agent sync $(ID)

fill: ## Fill all pending lessons, one fresh agent session each (ID=course-id AGENT=codex|claude|echo MAX=n)
	@test -n "$(ID)" || (echo "usage: make fill ID=<course-id> [AGENT=codex] [MAX=5]"; exit 1)
	scripts/fill-course.sh $(ID) $(or $(AGENT),codex) $(or $(MAX),1000)

demo: ## Show a course to logged-out visitors (ID=course-id; add OFF=1 to hide it again)
	@test -n "$(ID)" || (echo "usage: make demo ID=<course-id> [OFF=1]" && exit 1)
	bun run --silent agent demo $(ID) $(if $(OFF),off)

report: ## Per-lesson notes table for a course (ID=course-id)
	bun run --silent agent report $(ID)

transcripts: ## Retry missing/failed transcripts (ID=course-id)
	@test -n "$(ID)" || (echo "usage: make transcripts ID=<course-id>" && exit 1)
	bun run --silent agent transcripts $(ID)

# ---------------------------------------------------------------- data (Postgres via DATABASE_URL in .env.local; bun loads it)
db-generate: ## After editing schema.ts: write a new SQL migration into drizzle/
	bunx drizzle-kit generate

db-migrate: ## Apply pending migrations to DATABASE_URL
	bunx drizzle-kit migrate

db-copy: ## One-time copy of the old SQLite DB (~/.courseit/app.db) into an empty Postgres
	bunx tsx scripts/copy-sqlite-to-pg.ts

user: ## Create a login or reset its password (NAME=… ROLE=owner|demo); prompts for the password
	@test -n "$(NAME)" || (echo "usage: make user NAME=<username> [ROLE=owner|demo]"; exit 1)
	@read -s -p "Password for $(NAME): " P; echo; PASSWORD="$$P" bunx tsx scripts/user-create.ts $(NAME) $(or $(ROLE),owner)

mcp-add: ## Register the MCP server for Claude Code in every folder (URL=… TOKEN=tw_… from Settings)
	@test -n "$(URL)" -a -n "$(TOKEN)" || (echo "usage: make mcp-add URL=https://… TOKEN=tw_…  (see docs/mcp.md)"; exit 1)
	claude mcp add tubewise --scope user -e TUBEWISE_URL=$(URL) -e TUBEWISE_TOKEN=$(TOKEN) -- "$(CURDIR)/node_modules/.bin/tsx" "$(CURDIR)/mcp/server.ts"

db-studio: ## Browse the database in drizzle studio (read it; write through the CLI)
	bunx drizzle-kit studio

PLIST := $(HOME)/Library/LaunchAgents/com.tubewise.backup.plist

db-backup: ## Dump Neon to ~/.courseit/backups (keeps 14 days) and refresh the local mirror if LOCAL_DATABASE_URL is set
	scripts/backup.sh

backup-install: ## Run db-backup every 15 minutes with launchd
	@mkdir -p $(HOME)/.courseit/backups $(dir $(PLIST))
	sed -e 's|__REPO__|$(CURDIR)|g' -e 's|__HOME__|$(HOME)|g' scripts/launchd/com.tubewise.backup.plist > $(PLIST)
	launchctl bootout gui/$$(id -u) $(PLIST) 2>/dev/null || true
	launchctl bootstrap gui/$$(id -u) $(PLIST)
	@echo "installed; log: ~/.courseit/backups/backup.log"

backup-uninstall: ## Stop the 15-minute backups
	launchctl bootout gui/$$(id -u) $(PLIST) 2>/dev/null || true
	rm -f $(PLIST)
