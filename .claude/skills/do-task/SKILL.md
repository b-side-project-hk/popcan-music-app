---
name: do-task
description: Does one task file from docs/tasks from start to finish - read, plan, code, test, review and commit. Started by scripts/run-tasks.sh, or by hand with /do-task <file>.
argument-hint: <task file> [review=off]
disable-model-invocation: true
---

# Do one task

Arguments: `$ARGUMENTS`

The first argument is the task file. `review=off` after it means: skip step 5.

Nobody is watching this run, so do not ask questions. Do this one task only, then stop.

`scripts/run-tasks.sh` creates the branch, repeats the checks, pushes, squashes your commits into one commit on `agent/build`, sets the task status and writes the worklog. Do not do those yourself. Its branch is the right one, even though `CONTRIBUTING.md` says to branch from `main`.

## 1. Read

- Read the whole task file. If it names parts of the docs, start with those.
- Read the docs that match the task:

| Read | When |
|---|---|
| `docs/003-project-structure.md` | Always |
| `docs/001-business-needs.md`, matching page sections | The task changes a page or what users can do |
| `docs/002-tech-stack.md` | The task adds a package or a service |
| `docs/004-db-schema.md`, matching tables | The task reads or saves data |
| `docs/005-api-routes.md`, matching endpoints | The task adds, changes or calls an endpoint |
| `docs/adr/`, matching file names | The task touches the database, auth, endpoints or `packages/shared` |
| `design-system/components/`, matching folders | The task changes the UI |
| `CONTRIBUTING.md` | Before you commit |

- `docs/006-code-styles.md` is already loaded through `CLAUDE.md`, so do not read it again.
- In 001, 004 and 005, list the headings with `grep -n '^## ' <file>`, then read only the matching sections.
- Use the Read tool for files in `docs/`. Commands like `sed` are denied there, because they can also edit.
- Read the code you are about to change.

Stop and report `blocked` if the task needs work that does not exist yet, goes against the docs, or needs a decision only the user can make. Say exactly what is missing.

## 2. Plan

- List the files to change, and the test or check that proves each requirement in the task.
- Choose the smallest change that meets the task. Leave out anything the task does not ask for.

## 3. Code

- Follow the docs. If you have to do something different, keep a note of what and why for the report.
- Never edit anything in `docs/`, even if it looks wrong. Put the problem in the report.
- Only install packages that are named in the task or in `docs/002-tech-stack.md`. If you need another one, report `blocked`.
- Write tests along with the code.

**External services (API keys, email, storage):** write the real code, but never call the real service. Read keys from `.env`, add a placeholder to `.env.example`, and mock the service in tests. A missing key is not a blocker. Put what the user should try by hand in the report.

## 4. Check

Run these from the repo root and fix what fails:

- `pnpm format --force` (without `--force`, Turborepo can skip files)
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`, if the root `package.json` has it
- `pnpm build`

If `apps/etl/pyproject.toml` exists, also run these in `apps/etl`: `uv run ruff check .`, `uv run mypy .` and `uv run pytest`.

If the task changes a page, open it with the `playwright-cli` skill and check it works.

Fix the cause of a failure. Never delete a test, skip a test or loosen a rule to make a check pass. If the same check still fails after three different fixes, report `blocked`.

## 5. Review

Skip this step when the arguments say `review=off`.

Commit first, then start one `task-reviewer` subagent. Give it only the task file path and the command that shows the diff, not your reasoning.

Fix the real problems, then run the checks again. Do one round only.

## 6. Commit

- Follow the commit message rules in `CONTRIBUTING.md`, and put the task ID in the body.
- Commit everything. `git status` must be clean.
- Do not push, merge or switch branches.
- Stop every dev server, browser and container you started.

## 7. Report

Finish with these fields, in short and simple sentences:

- `status`: `done` only if every requirement is met and every check passed. Otherwise `blocked`.
- `summary`: what you built.
- `decisions`: anything that differs from the docs or the task, with the reason.
- `manual_checks`: what the user should try with real services, with the steps and the `.env` keys needed.
- `blocker`: what stopped you and what the user needs to do, in one to three short sentences. Empty if done.
- `commit_message`: the message for the one commit that this task becomes on `agent/build`. It covers the whole task, follows the rules in `CONTRIBUTING.md`, and has the task ID in the body.

Report what really happened. If something was not tested, say so.
