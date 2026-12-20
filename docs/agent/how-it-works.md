# How the task runner works

One script works through `docs/tasks`. Each task gets its own new Claude session, which closes when the task ends.

```mermaid
flowchart TD
    Script["run-tasks.sh<br>picks the next ready task"]
    Session["New Claude session<br>read, plan, code, test, commit"]
    Reviewer["task-reviewer<br>subagent"]
    Checks{"Run the checks<br>one last time"}
    Merge["Merge into<br>agent/build"]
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

- **The script is the boss.** It is plain shell, not AI. It picks tasks, checks, merges and writes the worklog.
- **The coding session is not a subagent.** It is a full Claude session that the script starts.
- **The reviewer is the only subagent.** It does not see how the code was written.

## Where to change things

| What | Where |
|---|---|
| Steps Claude follows | `.claude/skills/do-task/SKILL.md` |
| Coding model, effort and spending cap | Top of `scripts/run-tasks.sh` |
| Reviewer model, effort and instructions | `.claude/agents/task-reviewer.md` |
| Task status and order | Top of each file in `docs/tasks` |

## Run it

```bash
caffeinate -i scripts/run-tasks.sh 1   # one task, then stop
caffeinate -i scripts/run-tasks.sh     # every task that can be done
```

The terminal shows each step live. Results are in [worklog.md](worklog.md).

## Task status

`draft` → `ready` → `in_progress` → `finished` or `blocked`

You set `draft` and `ready`. The script sets the rest. To retry a blocked task, fix the cause and set it back to `ready`.
