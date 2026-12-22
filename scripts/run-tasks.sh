#!/usr/bin/env bash
# Does the ready tasks in docs/tasks, with one new Claude session per task.
# Each finished task becomes one commit on agent/build, which is pushed.
# Its branch keeps the separate commits.
#
#   scripts/run-tasks.sh        do every task that can be done
#   scripts/run-tasks.sh 1      do one task, then stop
#
# To keep the Mac awake: caffeinate -i scripts/run-tasks.sh
#
# Each task file starts with these lines:
#   ---
#   id: TASK-00003
#   status: ready            (draft, ready, blocked or finished)
#   depends_on: [TASK-00001]
#   ---

set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

BUILD_BRANCH="agent/build"
TASKS_DIR="docs/tasks"
WORKLOG="docs/agent/worklog.md"
RUNS_DIR=".agent/runs"
MODEL="sonnet"
EFFORT="medium"
MAX_BUDGET_USD=20
MAX_BLOCKED_IN_A_ROW=2
# on or off. Off skips the task-reviewer subagent, to save tokens.
# Change it for one run with: REVIEW=off scripts/run-tasks.sh
# Its model and effort are in .claude/agents/task-reviewer.md
REVIEW="${REVIEW:-on}"

# Claude must not change these. A task that does is blocked.
PROTECTED_PATHS=(docs scripts/run-tasks.sh .claude AGENTS.md CLAUDE.md)

CLAUDE_SETTINGS='{"permissions":{"deny":[
  "Bash(git push *)", "Bash(git merge *)", "Bash(gh pr *)", "Edit(docs/**)"
]}}'

REPORT_SCHEMA='{
  "type": "object",
  "properties": {
    "status": {"type": "string", "enum": ["done", "blocked"]},
    "summary": {"type": "array", "items": {"type": "string"}},
    "decisions": {"type": "array", "items": {"type": "string"}},
    "manual_checks": {"type": "array", "items": {"type": "string"}},
    "blocker": {"type": "string"},
    "commit_message": {"type": "string"}
  },
  "required": ["status", "summary", "decisions", "manual_checks", "blocker", "commit_message"]
}'

STOP=0

die() {
  echo "Stopped: $1" >&2
  exit 1
}

# --- Task files ---

read_field() { # file, field
  awk -v key="$2:" '
    /^---[ \t]*$/ { if (++n == 2) exit; next }
    n == 1 && index($0, key) == 1 {
      sub(/^[^:]*:[ \t]*/, ""); sub(/[ \t]*(#.*)?$/, ""); print; exit
    }' "$1"
}

save_status() { # file, status, commit message
  local new_text
  new_text=$(awk -v status="$2" '
    /^---[ \t]*$/ { n++ }
    n == 1 && /^status:/ { $0 = "status: " status }
    { print }' "$1")
  printf '%s\n' "$new_text" >"$1"
  git add "$TASKS_DIR" "$WORKLOG"
  git commit -q -m "$3" || die "could not commit the status of $1."
}

is_finished() { # task id
  local file
  for file in "$TASKS_DIR"/*.md; do
    if [ "$(read_field "$file" id)" = "$1" ]; then
      [ "$(read_field "$file" status)" = "finished" ]
      return
    fi
  done
  return 1
}

find_next_task() {
  local file dep can_start
  for file in "$TASKS_DIR"/*.md; do
    [ "$(read_field "$file" status)" = "ready" ] || continue
    can_start=1
    for dep in $(read_field "$file" depends_on | tr '[],' '   '); do
      is_finished "$dep" || can_start=0
    done
    if [ "$can_start" -eq 1 ]; then
      echo "$file"
      return
    fi
  done
}

# --- Checks ---

run_check() { # name, command...
  local name="$1" result="PASS"
  shift
  echo "  $name"
  if ! "$@" >"$RUN_DIR/check-$name.log" 2>&1; then
    result="FAIL"
    FAILED_CHECKS="$FAILED_CHECKS $name"
  fi
  CHECKS="$CHECKS| $name | $result |"$'\n'
}

all_committed() {
  git status --porcelain
  [ -z "$(git status --porcelain)" ] && [ "$(git rev-parse HEAD)" != "$BASE" ]
}

protected_paths_unchanged() {
  git diff --name-only --exit-code "$BASE" HEAD -- "${PROTECTED_PATHS[@]}"
}

format_changes_nothing() {
  pnpm format --force && git diff --exit-code
}

check_etl() {
  (cd apps/etl && uv run ruff check . && uv run mypy . && uv run pytest)
}

run_checks() {
  CHECKS=""
  FAILED_CHECKS=""
  run_check Docs-unchanged protected_paths_unchanged
  run_check Install pnpm install --frozen-lockfile
  run_check Format format_changes_nothing
  run_check Lint pnpm lint
  run_check Typecheck pnpm typecheck
  if jq -e '.scripts.test' package.json >/dev/null; then
    run_check Tests pnpm test
  else
    CHECKS="$CHECKS| Tests | NOT RUN |"$'\n'
  fi
  if [ -f apps/etl/pyproject.toml ]; then
    run_check ETL check_etl
  else
    CHECKS="$CHECKS| ETL | NOT RUN |"$'\n'
  fi
  run_check Build pnpm build
  run_check Committed all_committed
}

# --- One task ---

read_result() { # jq filter
  jq -r "$1" "$RUN_DIR/result.json" 2>/dev/null
}

list_report() { # field
  local items
  items=$(read_result ".structured_output.$1 // [] | .[] | \"- \" + .")
  echo "${items:-- None}"
}

stop_with_children() { # process id
  local child
  for child in $(pgrep -P "$1"); do
    stop_with_children "$child"
  done
  kill "$1" 2>/dev/null
}

# Programs started by the session carry AGENT_RUN_ID, so nothing else is stopped.
# Next.js hides it in its server process, so children are stopped too.
stop_leftovers() {
  local pid
  for pid in $(ps -Eax -o pid=,command= | grep -F "AGENT_RUN_ID=$SESSION" | grep -v grep | awk '{print $1}'); do
    stop_with_children "$pid"
  done
}

# Prints one short line for each step Claude takes.
show_progress() {
  jq --unbuffered -r --arg root "$PWD/" '
    select(.type == "assistant")
    | (if .parent_tool_use_id then "subagent: " else "" end) as $who
    | .message.content[]
    | if .type == "text" then .text
      elif .type == "tool_use" and .name != "StructuredOutput" and .name != "SubagentHandback" then
        .name + ": " + (.input.description // .input.file_path // .input.command // "")
      else empty end
    | split($root) | join("") | gsub("\\s+"; " ")
    | "  " + (now | strflocaltime("%H:%M")) + "  " + $who + .[0:110]'
}

# Background tasks are off, because Claude waits for them before it closes.
# A forgotten dev server would keep the session open.
run_claude() {
  AGENT_RUN_ID="$SESSION" CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1 claude -p "/do-task $1 review=$REVIEW" \
    --session-id "$SESSION" \
    --model "$MODEL" \
    --effort "$EFFORT" \
    --permission-mode auto \
    --permission-prompts none \
    --settings "$CLAUDE_SETTINGS" \
    --max-budget-usd "$MAX_BUDGET_USD" \
    --json-schema "$REPORT_SCHEMA" \
    --output-format stream-json \
    --verbose \
    </dev/null 2>"$RUN_DIR/stderr.log" | tee "$RUN_DIR/session.jsonl" | show_progress
  jq -c 'select(.type == "result")' "$RUN_DIR/session.jsonl" 2>/dev/null | tail -n 1 >"$RUN_DIR/result.json"
  stop_leftovers
}

# Sets OUTCOME and REASON.
judge_result() {
  local subtype
  subtype=$(read_result .subtype)
  OUTCOME="BLOCKED"
  if [ "$STOP" -eq 1 ]; then
    OUTCOME="INTERRUPTED"
    REASON="Stopped by hand."
  elif [ -z "$subtype" ]; then
    OUTCOME="INTERRUPTED"
    REASON="Claude gave no result. $(tail -n 1 "$RUN_DIR/stderr.log")"
  elif [ "$subtype" = "success" ] && [ "$(read_result .is_error)" = "true" ]; then
    OUTCOME="INTERRUPTED"
    REASON=$(read_result .result | head -n 1)
  elif [ "$subtype" != "success" ]; then
    REASON="The session ended early: $subtype."
  elif [ "$(read_result .structured_output.status)" != "done" ]; then
    REASON=$(read_result '.structured_output.blocker // "Claude gave no report."')
  else
    echo "Checking $ID"
    run_checks
    if [ "$STOP" -eq 1 ]; then
      OUTCOME="INTERRUPTED"
      REASON="Stopped by hand."
    elif [ -n "$FAILED_CHECKS" ]; then
      REASON="Failed checks:$FAILED_CHECKS. Logs are in $RUN_DIR."
    else
      OUTCOME="FINISHED"
      REASON="All checks passed."
    fi
  fi
}

write_worklog() { # commits, merged
  cat >>"$WORKLOG" <<EOF


## [$(date -Iseconds)] $ID / Attempt $ATTEMPT

### Execution
- Task: $ID
- Attempt: $ATTEMPT
- Session ID: $SESSION
- Started: $STARTED
- Finished: $(date -Iseconds)
- Estimated cost: $(read_result '.total_cost_usd // 0 | . * 100 | round / 100') USD
- Review: $REVIEW

### Result
- Status: $OUTCOME
- Reason: $REASON

### Implementation summary
$(list_report summary)

### Decisions made (different from the plan)
$(list_report decisions)

### To try by hand with real services
$(list_report manual_checks)

### Verification
| Check | Result |
|---|---|
$CHECKS
### Git
- Branch: $BRANCH
- Commit(s) on the branch: ${1:-None}
- Pull request: None
- Merge: $2

### Blockers
$([ "$OUTCOME" = "FINISHED" ] && echo "None" || echo "$REASON")

---
EOF
}

# Claude writes the message of the task's one commit in its report.
commit_message() { # task file
  local message
  message=$(read_result '.structured_output.commit_message // ""')
  if [ -z "$message" ]; then
    message="task: $ID is finished"$'\n\n'$(sed -n 's/^# TASK-[0-9]*: //p' "$1" | head -n 1)
  fi
  grep -qF "$ID" <<<"$message" || message="$message"$'\n\n'"$ID"
  echo "$message"
}

run_task() { # task file
  local file="$1" name commits merged="No" status message
  name=$(basename "$file" .md)
  ID=$(read_field "$file" id)
  [ -n "$ID" ] || die "$file has no id."
  SESSION=$(uuidgen | tr '[:upper:]' '[:lower:]')
  STARTED=$(date -Iseconds)
  CHECKS="| All checks | NOT RUN |"$'\n'

  ATTEMPT=1
  BRANCH="feat/$name"
  while git show-ref --quiet --verify "refs/heads/$BRANCH" ||
    git show-ref --quiet --verify "refs/remotes/origin/$BRANCH"; do
    ATTEMPT=$((ATTEMPT + 1))
    BRANCH="feat/$name-attempt-$ATTEMPT"
  done
  RUN_DIR="$RUNS_DIR/$ID-attempt-$ATTEMPT"
  mkdir -p "$RUN_DIR"

  BASE=$(git rev-parse HEAD)
  git switch -q -c "$BRANCH" || die "could not create $BRANCH."

  echo "Working on $ID, attempt $ATTEMPT (session $SESSION)"
  run_claude "$file"
  if [ "$(git branch --show-current)" != "$BRANCH" ] || [ "$(git rev-parse "$BUILD_BRANCH")" != "$BASE" ]; then
    die "Claude left $BRANCH or changed $BUILD_BRANCH. Please check both before the next run."
  fi
  judge_result

  if [ -n "$(git status --porcelain)" ]; then
    git add -A
    git commit -q -m "wip: $ID is not finished" || die "could not save the unfinished work on $BRANCH."
  fi
  commits=$(git log --reverse --format=%h "$BASE..HEAD" | paste -sd ' ' -)

  git switch -q "$BUILD_BRANCH" || die "could not go back to $BUILD_BRANCH."
  # Ctrl-C must not stop these steps halfway, e.g. after the squash but before its commit.
  trap '' INT TERM
  case "$OUTCOME" in
    FINISHED)
      git merge -q --squash "$BRANCH" >/dev/null || die "could not squash $BRANCH."
      merged="Yes, as one commit on $BUILD_BRANCH"
      status="finished"
      message=$(commit_message "$file")
      ;;
    BLOCKED)
      status="blocked"
      message="docs: $ID is blocked after attempt $ATTEMPT"
      ;;
    INTERRUPTED)
      status="ready"
      message="docs: $ID stopped during attempt $ATTEMPT"
      ;;
  esac
  write_worklog "$commits" "$merged"
  save_status "$file" "$status" "$message"

  echo "$ID: $OUTCOME. $REASON"
  if [ "$OUTCOME" = "FINISHED" ]; then
    git push -q origin "$BRANCH" "$BUILD_BRANCH" || die "could not push. $ID is merged on this computer only."
  else
    git push -q origin "$BUILD_BRANCH" || die "could not push $BUILD_BRANCH."
  fi
  trap 'STOP=1' INT TERM
}

# --- All tasks ---

prepare() {
  local tool
  for tool in claude git jq pnpm uuidgen; do
    command -v "$tool" >/dev/null || die "$tool is not installed."
  done
  [ "$REVIEW" = "on" ] || [ "$REVIEW" = "off" ] || die "REVIEW must be on or off."
  [ -z "$(git status --porcelain)" ] || die "there are uncommitted changes. Commit or stash them first."
  git switch -q "$BUILD_BRANCH" || die "there is no $BUILD_BRANCH branch."
  git fetch -q origin || die "could not reach GitHub."
  if git show-ref --quiet --verify "refs/remotes/origin/$BUILD_BRANCH"; then
    git merge -q --ff-only "origin/$BUILD_BRANCH" || die "$BUILD_BRANCH differs from GitHub."
  fi
  ls "$TASKS_DIR"/*.md >/dev/null 2>&1 || die "there are no task files in $TASKS_DIR."
}

show_open_tasks() {
  local file status
  echo
  echo "Not finished:"
  for file in "$TASKS_DIR"/*.md; do
    status=$(read_field "$file" status)
    [ "$status" = "finished" ] || echo "  ${status:-no status}  $(basename "$file")"
  done
}

main() {
  local limit="${1:-0}" done_count=0 blocked_in_a_row=0 file
  prepare
  trap 'STOP=1' INT TERM

  while [ "$limit" -eq 0 ] || [ "$done_count" -lt "$limit" ]; do
    file=$(find_next_task)
    [ -n "$file" ] || break
    run_task "$file"
    done_count=$((done_count + 1))

    [ "$OUTCOME" != "INTERRUPTED" ] || break
    if [ "$OUTCOME" = "BLOCKED" ]; then
      blocked_in_a_row=$((blocked_in_a_row + 1))
    else
      blocked_in_a_row=0
    fi
    if [ "$blocked_in_a_row" -ge "$MAX_BLOCKED_IN_A_ROW" ]; then
      echo "Stopped: $blocked_in_a_row tasks in a row were blocked."
      break
    fi
  done
  show_open_tasks
}

# The exit keeps bash from reading this file again after a branch switch.
main "$@"
exit
