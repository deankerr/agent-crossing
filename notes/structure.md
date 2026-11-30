# Structure

- What keeps parallel work safe, and where the engine's edge is

## Lanes

- Prefabs and models are data an agent could produce for a theme
- The web app's local worlds can grow further in a worktree, and the gallery stays plain for now

## Suggestions

- A lane is safe because of its check, more than its directory
  - It is open when a mistake in it is caught without reading the engine
  - Tests earn their place as the contract of a lane, even while the engine stays lightly tested
  - Nothing yet checks what parallel prefab authors would collide on, such as two prefabs taking one glyph
- Left alone until a second case exists
  - Handing the prefabs to the engine, where today it imports them
  - One interface for generators, while there is one generator
- A scripted walk in the local world could come when UI work on movement needs it

## Questions

- Is a prefab's name part of the engine, since it is stored and can never change?
- Are the palette and the solids of a model open to a prefab author, or vocabulary to guard?
- Does a themed set of prefabs live beside the others, or as a set that can be swapped as a whole?
- Is `views` engine or lane, when its wording is what every agent reads?
