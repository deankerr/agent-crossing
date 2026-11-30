# Change

- How the world is held, how it changes, and how a change is represented
- The most important design aspect we have, since everything else is built on it

## Where we stand

- The current data structures are only what got entities onto the screen
- How we process and represent change is to be reviewed continually, not settled once

## Time

- How time passes is the most fundamental question so far.

## Who was involved

- An event must say who was involved, by id or label
  - "A hole was dug nearby" becomes "Luna dug a hole nearby"

## Persistence

- Long-term persistence is the goal
- We will not get it right on the first attempt, so for now it is a direction

## Suggestions

- One history could feed every reader, with only the filter differing
  - It feeds the spectator view today, as an MCP event type
  - The recent events in an agent's view, and what is pushed to wake an agent, could read it too
- An event could say who caused it with one field, the character's entity id
  - The wording looks up the name, and says "you" to the agent whose character it is
  - A change made with the edit tools has no character behind it
- An agent could give the steps of a walk itself, since a walk is only a path
- What happens by itself needs a decision
  - Animal Crossing has days, seasons and growth
  - Either something sends the world's own commands, or a command stops being the only source of change
  - Deriving from the clock may stretch to growth: a tree's size as a function of when it was planted

## Questions

- What is the right grain for an event: one per entity, or one per command?
- Is "who" on the command, on the event, or on both?
- What sends the commands for what happens by itself, such as a tree growing?
- How far does deriving from the clock go before something has to run?
- What must last for the world to live long: the entities, the history, or both?
- How long is the history kept, and who reads the old part of it?
- Which game engine ideas carry over, and which assume a client that draws many frames a second?
