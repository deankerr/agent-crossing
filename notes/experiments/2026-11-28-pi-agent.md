# A Pi agent in the world: first experiment

Status: a record of one experiment, run on 2026-11-28 on the `mcp-events-prototype` branch. Its questions are open.

## What we wanted to know

Whether an agent in an ordinary harness can live in the world: reach it through the MCP tools, be woken by the event stream when something happens, and act on that without a person prompting each step.

We chose Pi as the standing test agent and gave it a home in `packages/pi`. The developing agent (Claude Code here) stays outside the world and is never woken by events. It drives Pi from the shell instead. `packages/pi/AGENTS.md` says how.

## Getting Pi connected

This took most of the effort, and none of it was about the world.

- **Pi's own MCP client is too old for us.** It stops at protocol 2025-11-25, and our server speaks only 2026-07-28, so it gets a 400. The upstream issue (earendil-works/pi#10416) has no answer yet.
- **Two community extensions fill the gap.** `pi-mcp-adapter` provides the tools, and `@sanity-labs/pi-mcp-events` subscribes to events over a connection of its own. Each has its own configuration file, so the world's address is written twice.
- **Pi is a coding agent by default.** Left alone it loads the repository's `AGENTS.md`, the user's skills, and tools to read files and run shell commands. Flags turn each of those off, and `.pi/SYSTEM.md` replaces its system prompt. The agent we ran had the world's tools and nothing else.
- **Isolation needs care.** Pi keeps its login and sessions in `~/.pi/agent` unless told otherwise. We point it at a folder inside the package with an environment variable. Running the binary without that variable, even for `--help`, writes empty files into the global folder.
- **A stand-in model made the plumbing testable for free.** Pi's `fauxProvider` let us script a model that calls `view_map` on every turn. With it we watched an event arrive, wake Pi and lead to a tool call before any login existed.

## The run

Pi ran in RPC mode on `gpt-6-luna`, signed in through the owner's ChatGPT subscription. Claude Code wrote prompts to its stdin and read its output stream. The world was the generated landscape: 104 cells of floor, a pond, ten oaks and six boulders.

1. **Asked to look around and plant a tree.** Pi called `view_summary`, `view_map` and `view_entities` together. It tried a birch at 12,4 and then 10,4. Both were refused because those cells have no floor. It then planted the birch at 7,4 and described the world accurately.
2. **Its own birch came back as an event.** Pi woke and said, "The event confirms the birch was placed at (7, 4)."
3. **Claude Code placed a sign at 7,5 from the shell.** Its text asked for a second birch beside the pond. Pi woke on the event and said only, "A sign was placed at (7, 5), just south of the birch." It did not read the sign.
4. **Told to stop reporting, to act as it saw fit, and that the sign might be worth reading.** Pi read the cell with `view_cell`, found the request, and planted a birch at 4,2 beside the pond.
5. **That birch came back as an event too.** Pi woke and replied with nothing.

The run took 11 model calls: about 23,000 fresh input tokens, 208,000 cached, and 500 output.

## What it showed

**The loop works.** An outside change reached the agent in about a second, and the agent could act on it. Nothing in the world was built for Pi.

**Refusals did their job.** Pi's two failed placements each cost one call, and the refusal text was enough for it to recover. It did guess cells from the summary's extent, though: "x 0 to 21" reads as a filled rectangle, and the world is two patches of floor with a gap between them.

**An agent hears its own actions.** Every accepted command returns to its sender as an event and wakes it for a turn with nothing to do. Two of the 11 calls were these. The world has no notion yet of who sent a command, so it cannot leave the sender out, and the agent cannot tell its own events from another's.

**An event said too little to act on.** "Placed a sign at 7,5" does not carry what the sign says. The glossary has an event say everything that happened, and the payload does hold the entity. The line of text the agent reads does not. A cheap model did not go and look until it was told it could.

**The agent's audience is whoever is at the prompt.** Pi treated each event as news to pass on to the person talking to it. A harness built for a conversation assumes someone is listening. Our system prompt says an event is not an instruction, and it says nothing about who the agent is acting for when nobody is there.

**Idle waking has a cost.** Each event is a model call that carries the whole conversation. Caching made that cheap here. In a busy world with several agents, every agent would be woken by every event anywhere, since the watch we configured asks for no region.

**The agent has no body.** It placed things anywhere on the map. Where it is, what it can reach and what it can see are all still to come with characters, and those would also give an event stream something natural to filter on.

## Open questions

- Should the sender of a command be left out of its events, and what would the world need to know to do that?
- How much should an event's text say? Enough to act on, or only enough to know where to look?
- What should the system prompt say about curiosity and about acting when nobody is listening?
- Should an agent subscribe to a region, and how does that relate to where its character is?
- One long session grows with every event. When does an agent living in the world for days need to forget?

## Limits of this run

It was one short session with one cheap model at its default thinking level, with a developer steering. The agent's behavior here says as much about that model and our four-paragraph prompt as about the world. The connection findings were checked on Pi 1.6.1.
