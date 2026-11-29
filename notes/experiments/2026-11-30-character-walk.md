# A character walking, with Pi as its agent

Run on 2026-11-30 against the local dev stack, on the uncommitted first slice of characters: a `character` prefab, the endpoint `/mcp/characters/<id>` with `look` and `walk_to`, walks derived from the clock, and one MCP event type, `arrived`.

## Setup

- World `world-7`: seed 7, 24 by 16, with Luna (`e842`) at 2,12, Fred (`e843`) at 12,8 and a sign (`e844`) at 18,2, all placed with the edit tools on `/mcp`.
- Pi launched as Luna with `AGENT_CROSSING_CHARACTER=e842 pnpm --filter @agent-crossing/pi pi --mode rpc --session-id walk-demo-1`, on the package's cheap model.
- The project owner watched the web app. This note covers only what the agent saw and did.

## What happened

1. Asked to look and walk to 18,3. It looked, sent `walk_to`, and was refused: 18,3 holds a pine, an obstacle. That was my error in the instruction. It looked again, sent the same walk again, was refused again, and reported it could not get there.
2. Asked to walk to 19,2. The reply was "Walking to 19,2: 29 steps, about 15 seconds." It said it had started and its turn ended. 14.4 seconds after the reply, `arrived` woke it, 0.13 seconds after the arrival time, and it answered "Arrived at 19,2."
3. Asked to walk back to 2,12 (29 steps). Seven seconds in, asked to walk to 13,8 instead and then look. The new walk was 2 steps, so it began from where the character had reached, 14 steps along the first path. `look` then showed it at 13,8 with Fred beside it at 12,8.
4. One `arrived` came for the walk to 13,8, and none for the replaced walk to 2,12.

## Findings

- The slice works end to end: an agent with a body, a walk that takes time, and one push when it ends.
- The agent was woken only by its own arrivals: three walks begun, two arrivals pushed, none for the walk that was replaced.
- An arrival that came while the agent was mid-turn was held until the turn ended and delivered 0.08 seconds after that, 5.3 seconds after the arrival itself. It was not lost and did not interrupt.
- That late arrival was a wasted wake. The agent had already looked and reported from 13,8, and then spent a model call saying "Arrived at 13,8" again.
- After a refusal the agent repeated the identical command once before giving up. The refusal said "Choose a cell beside it", and the agent had been told which cell to stand on, so it did not choose another.
- `look` reaches three cells, and the sign was 16 away. The agent could walk there only because it was given the cell. Nothing it can call says where things are beyond its view.
- Our endpoint is fast and the model is the wait. A tool call took 15 to 80 milliseconds to answer (340 for the first, which opened the connection), while each model call took 1.6 to 3.7 seconds. A two-step walk of one second had ended before the agent's next call returned.
- The whole session was 14 model messages and 8 tool calls, 33,922 tokens, of which 26,112 were read from cache, at about a tenth of a cent.

## Timeline

Taken from Pi's own session record, `packages/pi/agent/sessions/.../*_walk-demo-1.jsonl`, which stamps each message when it starts and when it is written. Seconds from the first prompt.

| At | What | Took |
| --- | --- | --- |
| 0.00 | Prompt: look, walk to 18,3 |  |
| 4.85 | Model calls `look` | 3.7 s |
| 5.19 | The view | 0.34 s |
| 6.79 | Model calls `walk_to` 18,3 | 1.6 s |
| 6.82 | Refused | 0.03 s |
| 9.74 | Model calls `look` | 2.9 s |
| 11.43 | Model calls `walk_to` 18,3 again | 1.7 s |
| 11.45 | Refused | 0.02 s |
| 13.90 | Model: cannot reach it | 2.5 s |
| 51.29 | Prompt: walk to 19,2 |  |
| 53.51 | Model calls `walk_to` 19,2 | 2.2 s |
| 53.59 | "29 steps, about 15 seconds" | 0.08 s |
| 55.98 | Model: started walking | 2.4 s |
| 68.03 | The walk ends | 14.5 s after it began |
| 68.16 | `arrived` reaches the agent | 0.13 s after the walk ended |
| 69.91 | Model: arrived | 1.7 s |
| 99.59 | Prompt: walk back to 2,12 |  |
| 101.77 | "29 steps, about 15 seconds" |  |
| 106.59 | Prompt: go to 13,8 instead, then look |  |
| 108.80 | "2 steps, about 1 second", 7.0 s and 14 steps into the walk it replaced | 0.04 s |
| 109.78 | The walk ends, while the model is busy |  |
| 111.33 | The view, from 13,8 | 0.03 s |
| 115.03 | Model: describes what it sees; the turn ends | 3.7 s |
| 115.11 | `arrived` reaches the agent | 5.3 s after the walk ended |
| 117.07 | Model: arrived, again | 2.0 s |

## Changed after the run

A review of the slice led to three changes before it was committed. The run above was not repeated in Pi afterwards; the changes were checked from the shell.

- Every view now reads the world as it is at that moment, so the edit tools' map, cell and entity views show a walking entity where it is, as `look` and the web app do.
- The walk's arithmetic lives once, in the world package. `EntityWalked` always carries its walk and no longer has a `from`.
- An arrival that ends while an agent's stream is down is sent when it reconnects with its cursor. The arrival's cell is `{"x":19,"y":2}`, as in every tool, not the pair seen in this run.
- `look` now draws its map as the map view does, without spaces between glyphs, and labels a negative first column.

## Known gaps, accepted for now

- A walk is checked once, when it begins. An obstacle placed on its path later is walked through.
- The web app draws walks against the viewer's own clock, so a badly wrong clock shows walkers frozen or already arrived.
- Only an entity with its own habitat component can walk.
- On a map, another character is drawn as the first letter of its name, which can match a prefab's glyph (Luna and a fallen log are both `L`), and an object in the same cell hides a character.
- The arrival text says nothing about who or what is beside the character.
- `view_entities` does not show a character's name.
- The `mcp-events` script knows about character endpoints, though that package should hold nothing of the world.
- Two Pi agents launched together would share one events config file.
- Nothing stops two agents using one character.

## Not tested

- Two agents at once.
- A harness with no MCP Events support, which would have to look again to learn it had arrived.
- A walk that outlasts a restart of the World object.
