# Contributing

Setup and local commands are in the [README](README.md) — start there.

## Branching and review

- Branch from `main`. Short, descriptive branch names.
- Every change to `main` goes through a pull request. Nobody pushes to `main` directly, including admins.
- Rebase onto `main` rather than merging it in — keeps history linear.

## Secrets and access

Never commit .env. It is gitignored; keep it that way. .env.example is the restore point — when you add a variable, add it there too, or the next person's checkout will not boot.

## Commit messages

Lowercase area prefix, then a sentence that states what is now true rather than what you did.

The body is for the *why*, and for anything the diff cannot say — a constraint you discovered, a path you rejected, a consequence that will not be obvious in six months.
