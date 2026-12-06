# Principles

General and philosophical points. Some were made while sketching engine concepts later dropped (Check, Cause, Effect, Draft, laws); the point is kept, not the concept.

## Describing change

- The test: "How can Fred perceive the act and outcome of Luna shaking the tree?" Can we express it in written English? What are the components of the sentences? "If our engine can describe it in text, then we know that we are on the right track."
- World edit commands (painting the landscape, like a level editor) mutate directly: "Placed mushroom at 6,7". Who placed it? "No one", or "the hand of god": nothing in the world describes that external force.
- Not every event changes the world: character conversation, a timer/alarm. A character speaking: anyone witnessing knows what was said, but it leaves nothing else.
- There's no requirement that an event involves only one or two entities, or that all events share a data structure.
- "Leaning into literal interpretations around these issues can actually be surprisingly powerful. And - it's literally just three ids."
- "Not everything needs to work in the same way."

## Colour and fallback

- A view interprets a verb in its own way: the spectator might animate "fell"; until that's built, the fallback is the apple just appearing. "The engine doesn't care, we don't have to wait until the entire apple falling suite is ready."
- Declaring "disappeared" and "sunk" separately means a view needn't understand "sunk" to render the outcome. "'sunk' is like 'color' for this kind of change." Without specific handling, the basic fallback still works.
- An outcome can carry the state that was involved ("blocked", a tree on fire) even with no change. Picture reading the event data, without debug, and deriving exactly what happened, even without a sentence builder yet.
- "Reason" text can mislead ("no deep liquid there"). Establish a standard language not coloured by the verbs/nouns/grammar particular to the emitter.

## Text and its place

- All the text associated with shaking a tree should be together: not spread across the codebase, and not all event text in one spot away from the definition of the action.
- The primary consumer of views is LLMs; "they won't be offended by occasionally poor grammar". Grug speak is fine while it's coherently logical; later "no more grug".
- Event text should not come from giant switch statements hardcoding the combinations we have.
- Don't dump item lists into agent context every "frame".

## Where behaviour lives

- "We cannot have the key 'nouns' of our engine split and spread out." "What are the properties of a tree?" shouldn't need jumping around everywhere to answer.
- Anything we might create many types or variations of (actions, components) should not be defined in an engine file like Entity.ts.
- What a thing does should come from its components, not from its identity (the apple tree grows apples by a component).
- An Action describes how components are changed: like the verb in SVO, taking S and O plus world context, and looking for components it's interested in. It doesn't mutate what it receives; it produces outcomes/events. The action adds the verb; components contribute text parts, possibly overriding it.
- Shake needn't know about trees: it empties the target's inventory onto the ground. "Events and effects are, in the engine, the propagation of functions on data structures." A chain of very thin elements, like a message applied to an entity and then related ones.
- An apple may be sunk, but water may sink many things, so the owner is the water.
- A thing being able to happen and it being allowed are separate: requirements are "game design", a choice in code. "Does the tree actually require a character standing next to it to be felled? No. It has no interest in that."
- Rules about who may do what are choices, e.g. a Sink tool may or may not require a sinker present.

## Actions versus side effects

- Time is another external force: "Apple cooks", "Welt heals", "Fruit grows back" are decoupled from the physical chain.
- Move can't know about everything that might respond to it: "it just has to yeet that info into the world, and something else deals with it." Events have listeners: "familiar ground".
- A reaction may issue a command (e.g. sink the apple); checking the validity of that stays with the action, not the listener.

## Inputs and resolution

- An input is an intention from an external party, carried in a message. Its shape can be validated at the boundary, but not that its ids are real entities before it enters the world.
- "At some point, the distinction between an external 'input' and an 'input' that originated from something in the world probably has to become something very similar."
- A successful chop doesn't mean the apple sunk; decouple the chain from what the external input receives as a response.
- Results of an input are more inputs, resolved until none remain; then return what happened.
- The world supports parallel happenings but processes one at a time, so one can make another not make sense. Something wins: whichever came out of the queue first.
- Two entities having the "intent" for something is registered and observable, decoupled from the outcome. A conflict is just an outcome each action checks for.
- A missing entity id is an exception: outside the simulation, only from bad input or a bug. Not the same as an entity having left the world.
- Know what issued a command and why: an issuer field (external callers, systems with declared identifiers) and the event id it responds to.
- Infinite loops (call stack and over time) are possible: "this is ultimately the nature of side-effects".

## Events and observers

- Every action yields an event, even with no change, because the result is computed from components and is "observable". Perhaps events are part of world state.
- "Observer" isn't defined yet: systems could observe events, as could things outside the simulation; an agent controlling Fred sees events from Fred's perspective.
- Some events aren't tied to actions: "Luna reached for a tree that was too far" may help a spectator understand an agent acting strangely.
- "Throwing away information that we might want is much worse than the output being verbose", because we're not good at predicting the optimal shape before adding features.
- Events should describe what happened so no extra logging is needed.
- A record of everything that has happened: the simulation becoming event sourced. A purely event-sourced world isn't feasible as a strategy, but not ruled out; with event-sourced change, state could in theory be rebuilt, with "very cool time travel properties". Transport, storage, playback and cursors matter.
- Events that don't impact the world could be marked, and perhaps cleaned up.

## Never delete

- "We shouldn't 'delete' entities." A sunk apple still has references to its id; it may bob up again or be fished out. "Why remove that possibility?"
- Removing Where throws away where it was. Instead: a component marking it active/inactive in the world, or membership of the collection the standard world interface includes. Standard tools may filter it out.
- Something like `gone` (just an example name); add info with more simple components. A new entity "appears" by gaining coords, or losing `gone`.
- "We're far, far, far away from being concerned about garbage collection."

## Perception and knowledge

- What's buried is known only by burying it or watching it buried.
- Luna's welt is reported if Luna's appearance is observed.
