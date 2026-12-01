# Laws

- What follows from an event
- The framework to start with, kept simple until it has been tried

## A law

- A law says: when this verb happens to an entity with this component, these events follow
- Every law that matches fires
- What follows is in the same moment, and says which event it followed from
- An attempt that no law matches is still done, to no effect: "Luna shook the rock"
  - A missing effect never refuses a verb
- Laws are where an emergent world comes from, and they are also a large matrix of cases
  - Text forgives a strange case more readily than 3D does

## Switching a law on

- By convention a component switches a law on, and an entity without it is left alone
  - "Drops what it holds when shaken" is a component of a tree and a mushroom, and not of Fred
- A law then reads only the components that switch it on
- A component that switches a law off is not ruled out: use one when the convention does not serve
  - It would be general, such as "what it holds is locked in", and not a mark for one verb alone

## The cases, answered

- A tree's fruit, an item in its leaves and Fred's pockets are one thing: entities in an entity
  - See [Entities](entities.md)
- Luna shakes Fred: the attempt is done, and nothing follows, since Fred has no component that makes him drop things
- A mushroom lets out a spore cloud when shaken: it holds the cloud, and drops it on its own cell
  - The cloud has a timer, and goes nowhere when it is due
  - To grow another, the mushroom has a timer that makes one, as a tree does for fruit
- A flame spreads by a timer of its own: see [Time](time.md)
  - When it is due, by chance: "flame spawn flame" in a cell beside it
  - If a tree is there: "flame ignite tree", and the tree gains the component that spreads fire
  - After that the two burn on their own, and nothing ties them together
  - Fire stops by state: each new flame carries how much further it may spread, one less than its parent
- A toaster is a timer: see [Time](time.md)

```mermaid
flowchart LR
  attempt["Luna shake X<br/>done"]
  tree{"X drops what it<br/>holds when shaken?"}
  holds{"X holds<br/>anything?"}
  drop["X drop each thing"]
  nothing["nothing follows"]

  attempt --> tree
  tree -- "no: a rock, Fred" --> nothing
  tree -- "yes: a tree, a mushroom" --> holds
  holds -- "no: shaken too soon" --> nothing
  holds -- "yes" --> drop
```
