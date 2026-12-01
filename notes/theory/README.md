# Theory

- How the world describes what happens in it: the laws of the world, worked out before the engine is rebuilt on them
- A bubble: nothing outside this directory changes yet
- The glossary is where the words start, and any of them may be redefined here

## The test

- How does Fred perceive Luna shaking the tree, and what came of it?
- If the world can say it in plain English, the theory is on the right track

```
1. Luna (e123) shook the apple tree (e200) at 6,8, and then:
  a. An apple (e555) fell from the apple tree (e200) at 7,8.
  b. An apple (e556) fell from the apple tree (e200) at 8,8.
  c. An apple (e557) tried to fall but had no room and disappeared.
```

## How these pages are written

- One page to a major concept, written when enough of a branch is decided, and updated as we go
- A page holds what is decided: what is still open stays in the conversation
- Bullet points under headers, in simple and declarative language, with a law given as an imperative
- Not exhaustive: a page gives what an answer to "what happens when x and y while z" is derived from
- Mermaid charts show how the concepts relate and play out
- TypeScript describes a shape as pseudocode, and is not the implementation

## Pages

- [Events](events.md): moments, events, changes, and what a command leaves in history
- [Entities](entities.md): what an entity is, where it is, what it holds, and what nowhere means
- [Laws](laws.md): what a law is, what switches one on, and the cases it answers
- [Time](time.md): timers, and what the world does by itself
- [Fruit trees, in sentences](fruit-trees.md): the story written in that shape, as a trial of it

## Branches

- A working map of the questions, which may be redrawn: an arrow runs from a branch to one that hangs off it

```mermaid
flowchart TD
  sentence["The sentence<br/>what an event says"]
  changes["Changes<br/>what an event does to the world"]
  commands["Commands<br/>asking, refusing and doing"]
  laws["Laws<br/>what follows from an event"]
  perception["Perception<br/>who is told, when and in what words"]
  time["Time<br/>what takes time, and what happens later"]
  place["Where an entity is<br/>pockets and burying"]

  sentence --> commands
  sentence --> perception
  changes --> laws
  commands --> laws
  laws --> time
  changes --> place
```

- The sentence and changes came first, since every other branch hangs off the shape of an event

## Where we stopped

- The theory stops here until some of it has been built and tried
- Filled out enough to build on: the sentence, changes, and where an entity is
- A framework to start with: laws
- A position to try: time
- Not yet traveled: perception, and commands beyond the attempt. Both stay as they work today
- The first slice is the record and the entity, with no time in it
  - Moments, events and changes
  - An entity as an id, a prefab and its own components, with where it is
  - Trees placed with apples already in them, and a character that can shake, take and drop
- The second slice is timers, with fruit growing back as the first one
