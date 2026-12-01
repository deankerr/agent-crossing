# Engine

How the engine works today, for the ideas that run through the design without one module to point at. This describes the current design, not rules: any of it may change, and when it does, this page changes with it. What one module can say for itself is left to that module.

The engine is the `world` package and the World object in `server`. `views` stands outside it: the World object answers only in data, and the Worker words it.

## Change

**Commands in, events out.** Nothing changes the world but a command. `Command.decide` reads the world and a command, and answers with events or a refusal. `World.apply` folds an event into the world. Both are pure functions, so the same code builds the live world in the World object and a local world in the web app.

**The World object holds the one live world.** It decides each command, stores the events and the entities, and sends each event to whoever is following the stream. Every other part of the server reaches the world through it.

**Nothing happens by itself.** The world changes only when someone sends a command. Nothing runs on a timer: no days, no weather. What grows back after a shake is worked out from the clock, as a walk is.

## Time

**What takes time is derived from the clock.** A walk is stored once, when it begins: its path, when it began and how long a step takes. The entity's stored cell is already where the walk ends. Where the entity is now is worked out from the time, and nothing is written as it moves.

**Readers ask for the world at a moment.** `World.at(world, now)` gives the world as it is at that time, with each walking entity on the cell it has reached. The World object answers a read with the moment it read at, and every view reads through `World.at` at that moment, so no view does its own arithmetic on a walk.

**A path is checked once.** `Walk.begin` finds a path through the world as it is when the walk begins. A walk under way is not stopped or turned by anything that changes later.

## Agents

**A character's entity id is its identity.** Each character has its own MCP endpoint, which carries the id, and whoever connects there acts as that character. This is not access control: anyone with the id can connect.

**Three operations.** Everything that reaches the world acts, views or follows: a command in, and its events or a refusal out; where to look and in what form, and an answer out; a cursor in, and the events after it out as they happen. Each MCP server is those three as tools and event types, and nothing reaches the world another way.

**Two ways in.** The edit tools change the world directly and are how a scenario is set up. A character's endpoint offers only what that character can do: each of its tools is one of the world's own views or commands with one field filled in by the character. They are separate MCP servers over the same world.

**An agent is woken for little.** Every MCP event costs a connected agent a model call, even to ignore it, so events of the world are not pushed as they happen. Today one thing is pushed: a character's own arrival at the end of a walk. It is a timer in the Worker, set from the walk, and not an event in the history. The world's own MCP server offers the whole history as the event type `happened`, for a program that keeps a copy of the world rather than for an agent.

**Three things share the word "event".** An event is a fact in the history. What is pushed to wake an agent is something else, and has no word of its own yet. MCP Events is the protocol extension that carries the push.

## Reading the world

**One world, read in different forms.** The spectator view follows a stream of events and draws them in 3D. An agent asks for a view and reads it as text. Both come from the same world and the same events, and `views` holds all the wording. A view says where it looks and in what form it answers: the Worker reads from the World object only the entities where the view looks, builds a world of them, and words it with `views`, so changing what an agent reads never rebuilds the World object.

**Derived, not stored.** Land, water and level are worked out from the entities in a cell, as a walking entity's place is worked out from the clock.
