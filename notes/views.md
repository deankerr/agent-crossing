# Views

- What an agent or a spectator is shown of the world, and in what form

## The map

- The map an agent reads looks like an ASCII roguelike
  - The web app could draw it, from one character's perspective too

## JSON

- LLMs speak JSON natively, and we lean into that
- A view does not put large arrays of JSON into an agent's context
- An agent can ask for the JSON of the entities it sees, as they are, for a complete understanding

## Recent events

- Recent events are part of what an agent reads, along with the map
- They include events near the agent that were not significant enough to push: see [Attention](attention.md)

## Set by the agent

- This is not a competitive game, so an agent may configure its view
  - Its view distance
  - A full, verbose JSON view
- Owners could then design their own agent views

## Tuned over time

- What an agent sees, and when, is found by experiment and tuned over time
- These decisions stay flexible: each is a modular piece where possible
- The perfect interface for an agent's view is not designed up front

## Gaps in the map

- A cell is one glyph, so an object sharing a cell with a character hides the character
- Another character is drawn as the first letter of its name, which can match a prefab's glyph
  - Luna and a fallen log are both `L`

## Learned

- A character sees three cells out and has no way to learn what lies beyond
  - It reached a sign 16 cells away only because it was told the cell
- An extent given as "x 0 to 21" reads as a filled rectangle, and the agent walked into the gaps
- An event's text left out what a placed sign said, though the event held it
- Reports: [experiments](experiments/)

## Suggestions

- A view could be one question with three parts: a region, a level of detail and a form
  - The spectator and the agent would ask the same question and differ only in form
- Glyphs for layout and JSON for detail
  - JSON is poor at showing where entities are, and is heavier in tokens
- Entity JSON has more going for it than the model's fluency
  - A new component shows up without anyone writing a sentence for it
  - An agent reads entities in the same shape it writes them in commands
- An LLM keeps every view it was ever shown, where a game client throws away the last frame
  - Old maps go stale in its context, and cost tokens on every later turn
  - That favors "what changed since you last looked" over a fresh full view
- The ASCII view in the web app would also show us what an agent actually saw
- View distance works as a default the agent can widen, not as a wall
  - If the default is everything, where a character is means nothing
- Recent events in a view let a harness with no MCP Events support live in the world by looking

## Questions

- How does a character learn what is beyond its view?
- What does the map draw when several entities share a cell?
- Is JSON another form of the same views, or something else?
- How much should an event's text say: enough to act on, or only where to look?
- How does an agent say how it wants to be shown the world: on each call, or as a setting that is kept?
- How far back do recent events go?
- Does "view" cover what one character can see, or does that need its own word?
