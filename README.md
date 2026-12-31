# PopCan Social Music App

A social app where Hong Kong music fans explore songs through their credits, review them and share playlists.

![The PopCan home page, with new songs, popular artists and popular songs](docs/screenshot.png)

## Features

- **Explore by credits:** go from a song to its composer, lyricist, arranger or producer.
- **Rate and review:** give half-star ratings, and write reviews for songs and albums.
- **Playlists:** collect songs, and choose who can see each playlist.
- **Social feed:** see what the people you follow review, like and listen to.
- **Listen anywhere:** open a song in Spotify or Apple Music.
- **Two languages:** English and 繁體中文.

## Quick start

You need [pnpm](https://pnpm.io) and Docker. pnpm downloads the right Node.js version.

1. Install the packages and copy the settings file.

   ```bash
   pnpm install
   cp .env.example .env
   ```

2. Set `BETTER_AUTH_SECRET` in `.env`. This command makes one:

   ```bash
   openssl rand -base64 32
   ```

3. Ask the team for the song data and put it at `data/app_data.dump`. It is not in git. Then start the database and fill it.

   ```bash
   docker compose up -d --wait
   pnpm db:migrate
   pnpm db:seed
   ```

4. Start the app and open http://localhost:3000.

   ```bash
   pnpm dev
   ```

`pnpm db:seed` prints a demo account to sign in with. Google sign-in, email and picture uploads need your own keys in `.env`.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, shadcn |
| Backend | Next.js endpoints, Better Auth, Zod, Resend |
| Database | PostgreSQL, Drizzle |
| Data pipeline | Python, uv, psycopg |
| Tests | Vitest, Playwright, pytest |
| CI | GitHub Actions |

The reasons behind the main choices are in [docs/adr](docs/adr).

## How it was built

The backend was split into 42 small tasks for Claude Code. A shell script runs them one by one.

```mermaid
flowchart LR
    S[Script picks<br>the next task] --> C[New Claude session<br>plan, code, test]
    C <-. review .-> R[Reviewer<br>sub-agent]
    C --> K{Script runs<br>all checks}
    K -- pass --> M[Merge]
    K -- fail --> B[Blocked,<br>a person looks]
    M --> S
```

- **One session per task:** each task starts with an empty context window.
- **Separate reviewer:** a sub-agent that did not write the code checks it against the task.
- **The script decides:** code is merged only if every check passes, even if the agent says it is done.

See [how the task runner works](docs/agent/how-it-works.md), [the tasks](docs/tasks) and [the work log](docs/agent/worklog.md).

## Project structure

- `apps/web`: the Next.js app, frontend and backend.
- `apps/etl`: the Python pipeline that fetches songs, credits and charts.
- `packages/shared`: database, sign-in, email, translations and shared types.
- `packages/ui`: shadcn components and global styles.
- `docs`: business needs, database schema, API routes, decisions and tasks.
- `e2e`: browser tests.

## Technical details

### Loading data

- **Problem:** A page needs data when it opens, and again when you click.
- **Solution:** The server reads the first data straight from the database. After that, the browser calls endpoints. Both use the same queries and permission checks.

### One owner for the tables

- **Problem:** A TypeScript app and a Python pipeline share one database. If both change the tables, they can clash.
- **Solution:** Drizzle defines every table. Python only reads and writes rows.

### Safe sign-in

- **Passwords:** They are hashed with Argon2id. Passwords from known leaks are refused.
- **Email codes:** They are stored hashed, never as plain text.
- **Too many tries:** Tries are counted in the database. Vercel runs several copies of a server, and they do not share memory.

### Finding the right song link

- **Problem:** One song can have live, remix and karaoke versions.
- **Solution:** The pipeline scores each search result from Apple Music and Spotify. It saves a link only if the score is high enough.
- **Good to know:** With no saved link, "Play" opens the platform's search page.

### Building with an agent

- **Problem:** 42 tasks do not fit in one agent session. Old text also distracts the agent.
- **Solution:** Each task gets a new session. It reads only the task, the code and the docs it needs.
- **Result:** The largest session used about 18% of the context window. In three tasks, the reviewer found 7 bugs that the first checks had missed.

## Commands

| Command | What it does |
|---|---|
| `pnpm lint` and `pnpm typecheck` | Check the code |
| `pnpm test` | Run the unit tests |
| `pnpm test:e2e` | Run the browser tests |
| `pnpm reseed` | Delete the local database and fill it again |
| `cd apps/etl && uv run python -m pipeline` | Fetch new songs and charts |

The pipeline needs the `ETL` lines of `.env.example` in your `.env`. Without Spotify keys, it only finds Apple Music links.
Its matching rules and limits are in [apps/etl/config.toml](apps/etl/config.toml).

To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md).
