# Time

- What takes time, and what the world does by itself
- The part we are least sure of: a position to try, and to judge once it is working
- Not everything that takes time has to work in the same way

## A timer

- A timer is a plain component on an entity that says when it is due
- Anyone may read it: when a toaster will pop is in the open
- While it runs, a reader works out progress from the timer and the clock
  - A toaster's glow, steam near the end, fruit getting larger
- When it is due, the world opens a moment itself
  - There is no command behind it, and no attempt
  - The subject is the entity, and the timer's law says what happens: "toaster pop toast"
- An event sets, changes or removes a timer as it does any other component
  - Digging up a sapling removes its timer, as one more change in that event
- There is no separate list of what is due: the world looks for the timer that is due next

## Stopping

- What must stop by itself is stopped by state, and not by tracing events back
  - Each new flame carries how much further the fire may spread, one less than its parent

## The shape

```ts
type Timer = {
  since: number; // when it began, so that progress can be worked out
  due: number; // when the world wakes for it
};

const progress = (timer, now) =>
  (now - timer.since) / (timer.due - timer.since);
```

## How it plays out

```mermaid
sequenceDiagram
  participant Luna
  participant World
  participant Reader as A reader

  Luna->>World: put bread in the toaster
  Note over World: moment: Luna put bread, toaster<br/>bread is in the toaster, and its timer is set
  Reader->>World: look
  World-->>Reader: the toaster, and its timer
  Note over Reader: works out the glow from the timer and the clock
  Note over World: the timer is due, and the world wakes
  Note over World: moment: toaster pop toast<br/>bread becomes toast, and the timer is removed
  World-->>Reader: the moment
```
