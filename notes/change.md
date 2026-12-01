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

## Describing what happened

- The world cannot yet describe change in an accurate and general way, and the other awkward points follow from that
- The test: how does Fred perceive Luna shaking the tree, and what came of it?
  - If the engine can say it in plain English, we are on the right track
  - "Luna (e123) shook the apple tree (e200) at 6,8, and then: an apple (e555) fell from it at 7,8"
  - And: "an apple (e557) tried to fall, had no room and disappeared"
- Several entities are involved in one act, which is why "action" is being tried as a word
- A world edit command is like `setState`: it changes the world directly, as a level editor does
  - Nobody placed the mushroom: there is no entity for that outside force, and no slot for one
- A reducer needs an action it can hold a reference to
  - "Luna shook the tree" is that, and the rest is the state diff
- What followed may be read differently by each view
  - "Fell" is placing an apple behind the scenes, but Fred is not told it that way
  - The spectator view may animate the fall one day; until then the apple just appears, and the engine does not care
- When nothing falls, what is Fred told, and what does the spectator see?
  - A person watching knows what should have happened; an agent may need the negative said
- A command may be another name for an action, a part of one, or what creates one
  - It is a message to the world with an intention, and more than an MCP tool
- The text of one action belongs together, beside its definition
  - Not spread across the codebase, and not all event text in one place away from it
- Walking is like an order to a unit in a strategy game: it takes time, can be interrupted, and is seen in progress
  - A shake has always already happened, though it has a time
- Design this at a high level first, in branches that can each be filled out apart from the others
  - Much of the current code will be discarded, and the glossary is open to change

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

- One record for everything that happens: an event is a verb, the entities in its roles, a cause and its changes
  - The roles are who did it, what to, what with, from what and where to
  - Each entity in a role is kept as it was, so the sentence reads without the world
  - The cause is the event it followed from; an action has none, and has a command behind it instead
  - The changes come from a small closed set: an entity appeared, changed or is gone
- Every reader could have a fallback that knows no verb
  - The world and its storage read only the changes
  - Text reads the roles, as "who, verb, what", and the spectator view shows the changes
  - A verb's own wording or animation is an improvement, and never a requirement
- A command is a verb as a request, and an action is the same verb as a fact, with its time and what followed
  - Refused means it did not happen, and only the sender is told
  - Done to no effect is still an event, which others can see
  - An edit is a bare change, with no actor and no cause
- A rule and a law differ: a rule must always hold, and a law says what follows from an event
  - An edit obeys the rules only, and an action obeys both
- What takes time is a process: begun by an event, read from the clock while under way, and ended by an event
  - The world would keep its own appointments: an event may set a later one, such as fruit ripening
  - What is continuous is derived, and what is discrete is recorded
- One definition for each verb could hold its roles, its law and its words

## Questions

- What is the right grain for an event: one per entity, or one per command?
- Is "who" on the command, on the event, or on both?
- What sends the commands for what happens by itself, such as a tree growing?
- How far does deriving from the clock go before something has to run?
- What must last for the world to live long: the entities, the history, or both?
- How long is the history kept, and who reads the old part of it?
- Which game engine ideas carry over, and which assume a client that draws many frames a second?
