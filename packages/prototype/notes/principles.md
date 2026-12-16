# Principles

General and philosophical points behind the prototype. Where a point was made about a concept since dropped, the point is kept and the concept is not.

## Declaring the world

- "The best way to design and develop this simulation is by declaring the properties of its world in English, which our code then implements. It may implement things that these properties do not describe, but it may not directly violate them."
- The properties don't prescribe how anything is coded or how data is structured, and not every detail has to be described before anything is built.
- They are a framework to derive answers to "what happens when x and y while z" questions, rather than an answer to every possibility.
- A property left undefined on purpose is not a fault, as long as what happens instead is acceptable. The log shares a cell with the mushroom; the apple shares a cell with the water. "Our data model isn't broken. Our frontends don't crash. There is no giant switch statement missing some implementations. There is no switch statement." "Maybe 'it's floating' - we didn't even have to build a floating system, we have it for free."
- Things like the "models" the spectator renders are not important to the world fundamentals.

## Describing change

- The test: "How can Fred perceive the act and outcome of Luna shaking the tree?" Can we express it in written English? What are the components of the sentences? "If our engine can describe it in text, then we know that we are on the right track."
- Picture reading an event's data and deriving exactly what happened, even without a sentence builder yet. That holds when nothing changed too: the state that decided the outcome ("blocked", a tree on fire) is part of what happened.
- Every command leaves an event, even with no change: the attempt was computed from the world and is observable. "Luna reached for a tree that was too far" may help a spectator understand an agent acting strangely.
- Not every event changes the world: character conversation, a timer/alarm. A character speaking: anyone witnessing knows what was said, but it leaves nothing else.
- An emitter's own wording can mislead ("no deep liquid there"). What happened is stated in a standard language, not coloured by the verbs/nouns/grammar particular to the emitter.
- "Throwing away information that we might want is much worse than the output being verbose", because we're not good at predicting the optimal shape before adding features.
- Events should describe what happened so no extra logging is needed.
- There's no requirement that an event involves only one or two entities, or that all events share a data structure. "Not everything needs to work in the same way."

## Colour and fallback

- A view interprets a verb in its own way: the spectator might animate "fell"; until that's built, the fallback is the apple just appearing. "The engine doesn't care, we don't have to wait until the entire apple falling suite is ready."
- Declaring "disappeared" and "sunk" separately means a view needn't understand "sunk" to render the outcome. "'sunk' is like 'color' for this kind of change." Without specific handling, the basic fallback still works.

## Text and its place

Actions emit no words today. This functionality will come back, by a different path; the points still hold.

- All the text associated with shaking a tree should be together: not spread across the codebase, and not all event text in one spot away from the definition of the action.
- The primary consumer of views is LLMs. Text for them needs decent grammar: "doesn't have to be perfect, but no more grug".
- Event text should not come from giant switch statements hardcoding the combinations we have.
- Don't dump item lists into agent context every "frame".

## Where behaviour lives

- "We cannot have the key 'nouns' of our engine split and spread out." "What are the properties of a tree?" shouldn't need jumping around everywhere to answer.
- Anything we might create many types or variations of (actions, components) should not be defined in an engine file.
- Components are only made up of primitives, so they're fine to import anywhere.
- What a thing does should come from its components, not from its identity (the apple tree grows apples by a component).
- An Action describes how components are changed: like the verb in SVO, taking S and O plus world context, and looking for components it's interested in. The action adds the verb; components contribute text parts, possibly overriding it.
- An action needn't know what kind of thing it acts on. Shake needn't know about trees: it empties the target's inventory onto the ground. A chain of very thin elements, like a message applied to an entity and then related ones.
- An apple may be sunk, but water may sink many things, so the owner is the water.
- A thing being able to happen and it being allowed are separate. Requirements, and rules about who may do what, are "game design": a choice in code. "Does the tree actually require a character standing next to it to be felled? No. It has no interest in that." A Sink tool may or may not require a sinker present.

## Actions and reactions

- Move can't know about everything that might respond to it: "it just has to yeet that info into the world, and something else deals with it." Events have listeners: "familiar ground".
- A reaction may issue a command (e.g. sink the apple); checking the validity of that stays with the action, not the listener.
- A thing entering the world mid-simulation is a step of its own. A felled tree's log is not the tree: the mushroom is squashed by the log, so the record must not read as though the tree did it.
- A log falling is not a log moving. "We're trying to model the idea of a heavy log falling down and crushing whatever is under it"; the same thing hurts Luna if they are standing under it. "'Move' is not meant to have this effect": walking onto a mushroom does not squash it.
- What is in the cell reacts to the landing by what it is and what landed: "logs are heavy, apples are not. Some things that are small would be crushed, some may be harmed, others nothing."
- Time is another external force: "Apple cooks", "Welt heals", "Fruit grows back" are decoupled from the physical chain.
- Infinite loops (call stack and over time) are possible: "this is ultimately the nature of side-effects".

## Requests and resolution

- A request is an intention from an external party, carried in a message. Its shape can be validated at the boundary, but not that its ids are real entities before it enters the world.
- "At some point, the distinction between an external 'input' and an 'input' that originated from something in the world probably has to become something very similar."
- A successful chop doesn't mean the apple sunk: the chain is decoupled from what the external caller receives as a response.
- The results of a request are more requests, resolved until none remain.
- "We need to resolve everything that happened as a result of a command before moving on."
- The chain is linked: each command names the event it responds to, so what followed from what can be read back.
- The world supports parallel happenings but processes one at a time, so one can make another not make sense. Something wins: whichever was resolved first.
- Two entities having the "intent" for something is registered and observable, decoupled from the outcome. A conflict is just an outcome each action checks for.
- A missing entity id is an exception: outside the simulation, only from bad input or a bug. Not the same as an entity having left the world.
- Know what issued a command and why: who issued it, and the event it responds to.

## The record

- A record of everything that has happened, from which the world can be rebuilt, with "very cool time travel properties".
- Whether a purely event-sourced world is feasible beyond the prototype is open. Transport, storage, playback and cursors matter.
- Events that don't impact the world could, perhaps, be cleaned up.
- "Observer" isn't defined yet: reactions observe events, as could things outside the simulation; an agent controlling Fred sees events from Fred's perspective.

## Never delete

- "We shouldn't 'delete' entities." A sunk apple still has references to its id; it may bob up again or be fished out. "Why remove that possibility?"
- Leaving the world keeps everything else about the entity, including where it was. Standard tools may filter it out.
- "We're far, far, far away from being concerned about garbage collection."

## Perception and knowledge

- What's buried is known only by burying it or watching it buried.
- Luna's welt is reported if Luna's appearance is observed.

## What an entity holds

- Inventory is the name for an entity's natural ability to "have something inside it": the same thing as a character's inventory. It holds ids.
- Whatever can come out of an entity is an entity in it: a tree's three apples are three entities. "Leaning into literal interpretations around these issues can actually be surprisingly powerful. And - it's literally just three ids."
- It felt closer to an intrinsic property of entities than a component. It turned out to need nothing from the engine: it is a component on the holder, and a held entity is out of the world.
- Is a random item in a tree the same thing as its apples? Open.
- Deferred: a developed "inventory management" concept, such as naming one held thing to bury or drop.
