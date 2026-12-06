# World properties

## The approach

- "The best way to design and develop this simulation is by declaring the properties of its world in English, which our code then implements. It may implement things that these properties do not describe, but it may not directly violate them."
- We don't have to describe every conceivable detail before building anything. The properties don't prescribe how anything is coded or how data is structured.
- As more properties are defined, implementations shift to accommodate them, and the external properties of the tools and platforms we build on.
- We don't have to write the properties out, but it's useful for discussion.
- Things like the "models" the spectator renders are not important to the world fundamentals being designed.
- Notes are simple, declarative, imperative bullets, not exhaustive: a framework to derive answers to "what happens when x and y while z" questions, rather than answering every possibility.

## Stated basics

- The world is a collection of entities.
- Entities may have a component that describes their location in the world, with coordinates that refer to a cell.
- Multiple entities may share the same cell.
- An entity's cell coordinates may be changed to refer to another cell.
- An entity's cell coordinates may be removed, so it has no location in the world.

## Purposefully not defined (at the time)

- An entity may prevent another entity's coordinates being changed to its own coordinates.
- An entity's coordinates being changed may have a side effect.

Leaving these out blocks branches of the chop story: the log can't squash the mushroom or bonk Luna, apples can't sink or cook. What can happen instead is "totally acceptable for our world to do right now ... Our data model isn't broken. Our frontends don't crash. There is no giant switch statement missing some implementations. There is no switch statement."

Later: "we want to block movement into a cell."

## Entities and inventory

- Inventory is the name for an entity's natural ability to "have something inside it": the same thing as a character's inventory. Closer to an intrinsic property of entities than a component, so engine-level. Can just be an array; intended to hold ids.
- When an apple goes into a pocket, its id is added to the character's inventory. That alone could disqualify it from rendering.
- Are an apple tree's apples in its inventory? Is a random item in a tree the same thing? Open.
- Components are only made up of primitives.
