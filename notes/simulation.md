# Simulation

- What characters can do and what follows, and the entities and components behind it
- Most of this is not about agents, change or events: it is models, components and rules

## Carrying

- A character that picks something up either holds it in an inventory or carries one entity at a time
  - A carried entity can be seen in the spectator view
- A carried entity loses its cell, and its id goes onto a "carrying" component of the character

## Activities

- Each activity in [Stories](stories/README.md) needs new entities, components and rules

## Suggestions

- Carrying one entity is the simpler shape, and an inventory can come later as a component on a bag
- A carried entity's place could be either a cell or a holder
  - This is the same question as whether an entity can hold other entities
- Picking up and placing are one entity changing its place, with none removed or made
  - The oak stays `e17` in a hand and on the grass, with its components
- Reach is the first rule to add: a character acts on its own cell and the cells beside it
- Each activity may be a component on the target, with the character only supplying the verb
  - A tree that can be shaken has something that says what falls
- Words the glossary still needs: carry, hold, reach, nearby
  - And one for what a character does, such as "activity", since "action" is avoided for command

## Questions

- Which component says an entity can be picked up, or can everything not fixed to its layer be?
- Can a character pick up a floor, or another character?
- Does placing from a character's hands obey the same rules as placing with the edit tools?
- Should an entity with no habitat component be able to walk?
- How do characters talk to each other?
- What is a rule of the world, and what is left to the agents?
