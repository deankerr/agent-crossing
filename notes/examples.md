# Examples

- Drafts of what an agent would read and send, written before the code
- Agents read the world as almost pure data, so an example shows what we need to build
- Looking and walking are built, so their examples are gone: run `look` to see the real thing

## About these drafts

- An agent wrote them, and none is agreed
- The agent's character is Luna, `e42`, and another character is Fred, `e43`
- Tool names and wording are placeholders
- Each example ends with what it assumes, which is where the open decisions are

## Recent events in a view

```
Recently, near you:
- 40s ago: Fred walked here from the east
- 12s ago: Fred placed a sign at 7,3
```

- Assumes
  - Recent events are part of the view, and say who was involved
  - They give an age, not a time
  - A walk of many steps reads as one line
  - None of these woke the agent

## Arriving beside someone

```
You arrived at 8,5. Fred (e43) is beside you at 7,5.
```

- Assumes
  - The push says what is newly beside the character, so the agent may not need to look again

## Inspecting

```
inspect { "entity": "e31" }
```

```
A sign (e31) at 7,3, two cells from you. It says "Free mushrooms, help yourself".

{"id":"e31","prefab":"sign","cell":{"x":7,"y":3},"components":{"text":"Free mushrooms, help yourself"}}
```

- Assumes
  - One sentence for what matters, then the entity as JSON
  - The JSON holds only what differs from the prefab, as the world stores it
    - The other choice is every effective component, which is complete and much longer
  - Inspecting needs the entity to be in view, and does not need it to be in reach

## Picking up

```
pick_up { "entity": "e12" }
```

```
Refused: the mushroom (e12) is at 4,4, and you are at 8,5. You can reach only the cells beside you.
```

- After walking to 5,4

```
You picked up the mushroom (e12). You are carrying it.
```

- Assumes
  - A character carries one entity, which keeps its id while carried
  - Reach is the character's own cell and the cells beside it

## Placing

```
place { "cell": { "x": 7, "y": 4 } }
```

```
You placed the mushroom (e12) at 7,4. You are carrying nothing.
```

- Assumes
  - Placing puts down what is carried, so the tool does not name an entity
  - The world's rules for a place still hold: layer and habitat

## Talking

```
say { "text": "Morning Fred. Is the sign yours?" }
```

```
You said it. Fred (e43) is near enough to hear.
```

- A push arrives for Fred's agent

```
Luna (e42), beside you at 7,4, said: "Morning Fred. Is the sign yours?"
```

- Assumes
  - Speech is heard within some distance, and the speaker is told who heard
  - Speech wakes the agents that hear it, and is an event in the history like any other

## Questions

- Does `look` say what the character is carrying?
- Does the map show the level of floors, and how?
- Is "inspect" the cell view and the entity view we already have, taken from where the character stands?
- Which of these lines could the web app show, as a feed beside the 3D view?
