# ADR-0004: Leave out two foreign keys

## Status
Accepted

## Context
Two columns look like they should be foreign keys, but their values do not always have a matching row:

- `song_id_903` in the chart item tables: a song can be on the chart before it is in our songs table.
- `batch_id` in the raw and curated tables: the old pipeline run IDs have gaps.

A foreign key would reject these rows.

## Decision
Do not make `song_id_903` or `batch_id` a foreign key.

## Consequences
- Do not add these foreign keys later as a "fix".
- The database will not check that these values match a real row.
- Code that shows a chart must handle songs we do not have yet.
- Code that looks up a pipeline run must handle a missing run.
