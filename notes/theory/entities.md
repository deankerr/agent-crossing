# Entities

- What an entity is, where it is, and what it holds
- A place to start, to be changed as it is tried

## An entity

- An entity is an id, a prefab and the components that are its own
- Its own components are its state: where it is, its name, a timer that is running
- Every other component is read from its prefab: an apple tree grows three apples
- An edit may give one entity its own copy of a component, which is read in place of the prefab's
  - "This tree grows five"
- A change touches an entity's own components or which prefab it has, and never the prefab itself
- A new entity is two changes from nothing: its prefab and where it is
- An entity may change its prefab and stay the same entity
  - A sapling that grows into a tree keeps its id and its state
- Components are kept simple: to say more about an entity, add another component
- An old event reads with today's prefab: if a prefab's label changes, old sentences change with it

## Where an entity is

- Where an entity is, is one component on the entity itself
- It is at a cell, in another entity, or nowhere
- An entity cannot be in two places: the shape has no way to say it

## What an entity holds

- What an entity holds is worked out, and nothing is stored on the holder
  - Luna's pockets are the entities that are in Luna
- Whatever can come out of an entity is an entity in it
- Take this literally: it is only a few ids, and the literal reading is the powerful one

| Holder | Holds | How it got there |
| --- | --- | --- |
| Apple tree | Three apples | Its timer makes them |
| Oak | A beehive | Its timer makes one, by chance |
| Mushroom | A spore cloud | Made once, or by a timer |
| Fred | What is in his pockets | Fred took it |
| Toaster | Bread, then toast | Luna put it in, and the timer turns it to toast |
| Crack | What was buried | Luna buried it |

## Nowhere

- An entity that has left the world is nowhere, and there is no other mark for it
- Nothing has to check for it: seeing, reaching and drawing all work through a cell or a holder
- The state does not tell what was destroyed from what was set aside: the event that did it does
  - If the state must tell them apart one day, that is one more component
- Whether storage ever forgets an entity that is nowhere is a cleanup question for later

## The shape

```ts
type Entity = {
  id: Id;
  prefab: PrefabName;
  own: Components; // its state, and any component it overrides
};

type Components = {
  where?: Where; // absent is nowhere
  // and the rest: name, a timer, ...
};

type Where = { at: Cell } | { in: Id };

// a component is read from the entity, and then from its prefab
const read = (entity, name) => entity.own[name] ?? prefabOf(entity)[name];

// what an entity holds is worked out
const heldBy = (world, holder) =>
  world.entities.filter((e) => e.own.where?.in === holder.id);
```

## How it plays out

```mermaid
stateDiagram-v2
  nowhere --> cell: place (an edit)
  nowhere --> held: produce (a tree's new apple)
  cell --> held: take
  held --> cell: drop
  held --> held: give, bury
  cell --> nowhere: fill a hole
  held --> nowhere: lose, eat
```

- `cell` is at a cell, and `held` is in another entity
- The verbs are stand-ins: every arrow is one change to one component
