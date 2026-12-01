# Events

- How the world writes down what happens
- "Moment" is a working word, and the verbs in the examples are stand-ins

## A moment

- A moment is everything one cause did at one time
- It is the unit of record: one row of history, one sequence number, one cursor step and one notification
- No reader ever sees part of a moment
- Every event in a moment happened at the moment's time
- A moment is opened by a command, or by the world itself when a timer is due: see [Time](time.md)
- What happens later is a moment of its own, and it points back at nothing
  - A moment the world opens is explained by its subject and that subject's timer

## An event

- An event is one sentence inside a moment
- A sentence is a subject, a verb, then any objects in the verb's own order, then data
  - "Luna shake tree", "Luna use red axe, tree", "Luna throw egg, Fred", "Luna name rock: Rocky"
- Everything but the verb may be absent
  - No object: "Luna dance"
  - No subject is an edit: nobody placed the mushroom
- The subject is who or what did it, and need not be a character: "apple tree drop apple"
- Data is what the verb carries that is not an entity: what was said, a new name
- Beyond that, events need not all have one shape
- An event that followed from another says which one, and both are in the same moment
  - The first event of a moment followed from nothing
- An event carries each entity it names as it was, so it reads without the world
- Not every event changes the world: a conversation, an alarm
- The verbs are a short list, begun small and added to as the need shows

## Reading an event

- A reader that does not know a verb says the sentence in order, and knows every entity involved
- A verb's own wording supplies the "on" and the "at"
- The wording need not be perfect: its main reader is an LLM, which poor grammar does not trouble

## A change

- What an event changes in the world is part of the event
- A change is a change to a component of an entity: see [Entities](entities.md)
- Appearing and leaving are changes like any other: no event deletes an entity
- A change says what the component was and what it is now, where that makes sense
- An event may change many entities, or none

## A command

- Every command the world can understand opens a moment
- The first event of that moment is the attempt: who tried what, marked done or refused with the reason
- Nothing follows a refused attempt
- Input the world cannot understand leaves nothing
- An event with no changes may be cleaned out of history later, if we want that

## History and the world

- The world as it stands is the truth: it is not rebuilt from history
- The changes in history should still be enough to rebuild the world, in theory
  - That keeps stepping back and forth through time open

## The test, in this shape

```
moment 75
  0  Luna (e123)  shake  apple tree (e200)        done
  1  apple tree (e200)  drop  apple (e555)        after 0
       e555  where: in e200 → at 7,8
  2  apple tree (e200)  drop  apple (e556)        after 0
       e556  where: in e200 → at 8,8
  3  apple tree (e200)  lose  apple (e557)        after 0
       e557  where: in e200 → nowhere

moment 76
  0  Luna (e123)  shake  apple tree (e200)        refused: out of reach
```

## The shape

```ts
type Moment = {
  seq: number; // its place in history, and the cursor
  at: number; // when it happened
  events: Event[]; // the first is what set the moment off
};

type Event = {
  verb: string;
  subject?: Entity; // who or what did it: an edit has none
  objects: Entity[]; // in the verb's own order, and often empty
  data?: unknown; // what the verb carries that is not an entity
  after?: number; // the event in this moment that it followed from
  outcome?: "done" | { refused: Reason }; // on an attempt only
  changes: Change[]; // may be empty
};

type Change = {
  entity: Id;
  component: string;
  before?: unknown;
  after?: unknown;
};
```

## How it plays out

```mermaid
flowchart TD
  command(["command: Luna, shake the apple tree"])
  timer(["the apple tree's timer is due"])

  subgraph m75["moment 75"]
    a0["0: Luna shake apple tree<br/>done"]
    a1["1: apple tree drop apple e555"]
    a2["2: apple tree drop apple e556"]
    a3["3: apple tree lose apple e557"]
    a0 --> a1
    a0 --> a2
    a0 --> a3
  end

  subgraph m912["moment 912, later"]
    b0["0: apple tree produce three apples"]
  end

  command --> a0
  timer --> b0
```

- An arrow inside a moment runs from an event to one that followed from it
- Nothing joins the two moments: the later one is the tree's own
