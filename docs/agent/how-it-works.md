# How the task runner works

One script works through `docs/tasks`. Each task gets its own new Claude session, which closes when the task ends.

```mermaid
flowchart TD
    Script["run-tasks.sh<br>picks the next ready task"]
    Session["New Claude session<br>read, plan, code, test, commit"]
    Reviewer["task-reviewer<br>subagent, if on"]
    Checks{"Run the checks<br>one last time"}
    Merge["Squash into one<br>commit on agent/build"]
    Blocked["Mark as<br>blocked"]
    Log["Write the worklog<br>and push"]

    Script --> Session
    Session <-. review .-> Reviewer
    Session --> Checks
    Checks -- pass --> Merge --> Log
    Checks -- fail --> Blocked --> Log
    Log -. next task .-> Script

    classDef script fill:#dbeafe,stroke:#2563eb,color:#111
    classDef claude fill:#ffedd5,stroke:#ea580c,color:#111
    class Script,Checks,Merge,Blocked,Log script
    class Session,Reviewer claude
```

Blue is the script. Orange is Claude.

## Remember

- **The script is the boss.** It is plain shell, not AI. It picks tasks, checks, squashes each finished task into one commit on `agent/build` and writes the worklog. The task's branch keeps the separate commits.
- **The coding session is not a subagent.** It is a full Claude session that the script starts.
- **The reviewer is the only subagent.** It does not see how the code was written. It is on by default, and `REVIEW="off"` skips it to save tokens.

## Where to change things

| What | Where |
|---|---|
| Steps Claude follows | `.claude/skills/do-task/SKILL.md` |
| Coding model, effort and spending cap | Top of `scripts/run-tasks.sh` |
| Reviewer on or off | `REVIEW` at the top of `scripts/run-tasks.sh` |
| Reviewer model, effort and instructions | `.claude/agents/task-reviewer.md` |
| Task status and order | Top of each file in `docs/tasks` |
| Sections of a new task | [task-template.md](task-template.md) |

## Add a task

```bash
cp docs/agent/task-template.md docs/tasks/TASK-00001-song-list.md
```

1. Use the next free number, with 5 digits. Put the same ID in the file name, `id` and the title. Tasks run in file name order.
2. Replace every `<...>`. Nobody answers questions during a run, so write down every decision.
3. Keep it small enough for one session. Split it if it has more than one goal.
4. Set `status` to `ready` and commit. The script does not start with uncommitted changes.

Keep the template out of `docs/tasks`, because the script reads every `.md` file there as a task.

## Run it

```bash
caffeinate -i scripts/run-tasks.sh 1              # one task, then stop
caffeinate -i scripts/run-tasks.sh                # every task that can be done
REVIEW=off caffeinate -i scripts/run-tasks.sh 5   # five tasks, without the reviewer
```

The terminal shows each step live. Results are in [worklog.md](worklog.md).

## Task status

`draft` → `ready` → `finished` or `blocked`

You set `draft` and `ready`. The script sets the rest. To retry a blocked task, fix the cause and set it back to `ready`.
