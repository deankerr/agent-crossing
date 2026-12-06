# Stories

Scenarios described as things that could happen in the world. Requirements from a user's view, not an implementation.

## Fruit trees (the original story)

Borrowed from Animal Crossing. Already refined into `notes/stories/fruit-trees.md`; the original wording:

- Fruit trees are trees with visible fruit growing on them.
- The types of fruit are: apple, pear, peach, orange, banana, cherry.
- The type of fruit is random per tree. The base model of the fruit tree always looks the same.
- The tree can be shaken, causing all of the fruit to fall off the tree into the cells around it.
- After three days, the same fruit will have grown back again.
- The fruit can be picked up into the character's pockets (inventory).
- By digging a hole with a shovel and burying a fruit, a sapling will appear in the cell.
- Over the course of 6 days, the sapling will grow into a new fruit tree, at which time it will spawn fruit of its own.
- Trees can be cut down by hitting a tree with an axe three times. This causes the tree to collapse with wood falling into the cells around it. If the tree had fruit, the fruit falls off also. A tree stump is left where the tree stood.
- A tree stump can be dug out of the ground with a shovel, causing it to disappear. A hole is left where the stump stood.
- A hole can be filled in with a shovel.
- A tree or sapling can be dug up into a character's pockets, leaving a hole behind.
- Trees/saplings can be replanted into holes.
- Any item can be buried in a hole. If it's not something that will grow into a sapling, it leaves a visible crack in the ground instead.
- A crack in the ground indicates that something is buried there, and can be dug up with the shovel.
- Non-fruit bearing trees may drop an acorn when shaken, which can also be planted and will grow into a new tree.
- Shaking a tree without visible fruit may cause a random item to fall out of the leaves.

Answers to follow-up questions:

- Durations are configurable values, reasonable to observe in demos. The concept of a "day" is deferred.
- Fruit could visibly grow, using scale to show it getting larger over time.
- A sapling only grows if planted in the ground, and it keeps its current growth value.
- The fruit tree is a very typical, generic tree with ample foliage to decorate with fruit models. Other trees could have specific seeds: a pine cone; for birch, a generic "birch seed" (a seed, distinct from the sapling).
- Falling: in AC, falling entities fall into a shared space, then "jump" into an adjacent cell with space. If there is no space within 1 hop, the item is lost, shrinking until invisible (with a slide-whistle sound?). Deferred: at first they just disappear.
- Chopping could be modelled as a tree with 3 hit points. Not observable by characters or the 3D view; they don't recover.
- Two logs, perhaps. A dug-up stump in AC fades away as it is flung out of the hole; deferred, it can go into pockets like anything else.
- No inventory limit for now; a list of held items. Stacking probably, for entities of the same prefab. Inventory needs more design when the feature is built.
- The only thing ruled out from being picked up is characters.
- Axe hits make the fruit fall off.
- Inventory is seen only through a "look at" character query; no item lists dumped into agent context each "frame". In the spectator, clicking a character could show its inventory in the sidebar.
- Digging: definitely not in water or an occupied cell. Otherwise terrain can be flagged as desired.
- Can a character "hop over" a hole? Deferred.
- You can only know what is buried if you buried it and remember, or observed another character burying it.
- Shaking an empty tree: the agent's message can say nothing could be found in the tree.
- What falls out of leaves: something invented that is only found in trees (in AC often bells, but no currency now; an abandoned beehive?), or something from existing entities: lanterns, mushrooms, signs. It doesn't have to make realistic sense. "The point is to enforce dynamic systems."
- The story isn't a strict requirements list; it is something to iterate towards. Deferred items are annotated, optionally with an initial variation. "I don't want concepts to be not recorded and lost because they're not ideal to approach with similar priority to thematically closely related points."

## Shakeable fruit trees (first slice)

- The fruit tree and fruit entities exist (apple), and can be placed in the world.
- For now the prefab is an "apple tree", but it has a component describing that it grows apples: "not a fact that is derived from its identity as an apple tree".
- Shaking involves a character and a fruit tree, with requirements. It resolves immediately, with one of two outcomes based on the tree's state.

## Luna shakes the tree, Fred perceives it

```
1. Luna (e123) shook the apple tree (e200) at 6,8, and then:
  a. An apple (e555) fell from the apple tree (e200) at 7,8.
  b. An apple (e556) fell from the apple tree (e200) at 8,8.
  c. An apple (e557) tried to fall but had no room and disappeared from the apple tree (e200) at 8,8.
```

```
2. Luna (e123) shook the apple tree (e400) at 6,8, and then:
  a. the apple tree (e400) does not have ripe fruit yet.
  OR a. the apple tree (e400) cannot drop anything.
  OR a. the apple tree (e400) didn't drop anything.
  OR a. (nothing happened - we don't add anything)
```

- What does Fred see, and what does the spectator see? The spectator probably needn't render that nothing fell: a human has the natural context of what was expected. Do we help Fred the LLM out more? An agent perception / interface design question.
- The spectator would eventually animate an apple falling. Until that's built, the apple just appears in its position.

## Shaking other things

- "Luna shook rock", "Luna shook mushroom", "Luna shook sign": nothing happens. In 3D some may look strange, but not so bad.
- "Luna shook Fred": some of Fred's held items drop. Funny, but could be annoying, so something like `noShakeInventoryDrop` or `lockedInventory` (applying generally to anything with a similar effect). Luna can still shake Fred, but nothing happens.
- Shaking a mushroom releases a spore cloud that hangs around on the same cell for a while, then dissipates. One-time only, or regenerating like fruit. Does the mushroom "hold" a spore cloud?

## Fire

- A flame is an entity on a cell. A fire-spreading component randomly spawns another flame in a random direction.
- If something is in that cell, like a tree, it "catches on fire" instead, gaining the same fire-spreading component. Then the two fiery things are independent.
- Fire spread should eventually stop on its own: a TTL on each new flame, or perhaps via events.

## The toaster

- A toaster has a duration where it is "processing" something: orange glow, perhaps steam or smoke near the end, and the toast pops up. The pop deserves an event, so it needs a wake-up time, and that time is public info.

## Luna chops down the apple tree (the chain)

- Luna chops an apple tree with an axe three times; each chop loses one hit point.
- At zero hit points, the tree has been chopped down; these happen at the same time.
  - The tree is replaced by a tree stump.
  - Entities fall onto the open (no obstacles) cells around the tree:
    - Two logs:
      - One falls into a cell with a mushroom: the mushroom is squashed (disappears).
      - One falls into the cell where Luna stood: it bounces off Luna's head.
        - Luna (automatically) shouts "Oww!"
        - Luna gains a visible welt on her head (reported if Luna's appearance is observed). After some time, it heals and is no longer visible.
        - The log moves into an open cell behind Luna.
    - Three apples that had been produced:
      - One falls onto an empty open cell.
      - One falls onto a cell with water: it disappears under the water with a splash.
      - One falls onto an open cell adjacent to a campfire: it is cooked by the campfire.
- Fred observes from a safe distance and witnesses everything; his agent is told in text statements. Simple, grammatically correct, verbose English, like a "turn" in an ASCII roguelike where all of this happened before your PC could accept input again. The welt healing happens later and is not part of this turn.
- Statements an agent would receive are written in code blocks. They should align with the data the 3D spectator uses to render updates.

Deliberately unsupported at first, and what happens instead:

- The log shares the cell with the mushroom, Luna with the other log, the apple with the water; the apple isn't cooked. "No one would question witnessing these outcomes ... Well perhaps the apple and the water, but only for a moment. Maybe 'it's floating' - we didn't even have to build a floating system, we have it for free."
- Open: how the dropped entities' cells are chosen (TBD, doesn't matter). How apples are produced (the tree is spawned with them). Whether apples move out of the tree's inventory when it's chopped (unsure; the requirement is seeing apples in adjacent cells).
- "When a tree is chopped down, some logs will appear in the adjacent cells." Any tree, not just apple trees.
- A variant: trees chopped down with one swing. Most of a character's impacts are immediate, e.g. digging a stump out with a shovel leaves a hole.

Variations raised:

- Does the apple sink because a system detected it sharing coords with water? Because it "moved" into the cell? Is moving into water a sinking action itself?
- The apple next to the campfire gets cooked. What if it had to sit there 10 seconds? Would it be observably "cooking"? What if it were a random chance at any moment?
- A dog NPC that might run towards a nearby character.
- "Apple cooks", "Welt heals", "Fruit grows back" involve time, an external force. The welt might be healed by a human clicking a "Heal" button in the UI after clicking Luna; "Welt heals" doesn't care why.

## Prototype slice: Luna's last chop

- The chain begins with Luna chopping a tree that has 1 of 3 hit points. Only this chain runs.
- Luna, an apple tree and water already in the world. Chop is something a character can do at any time (no axe).
- Apples and logs placed in a predictable pattern that suits the story.
- Later: hit points removed; the tree has no in-between state.

## Tools and simple rules

- Luna has `hasAxe`, `hasShovel`, `hasSledgehammer`. A subject must possess one to perform its action (Chop requires `hasAxe`) and be in an adjacent cell. Each action can target a specific entity, or a cell, applying to every entity in it.
- Sledgehammer on something `isSmall`: removed. The rock becomes pebbles.
- Shovel on something `isRooted`: removed.
- Axe on something `isFlora`: drops its products around it and is removed, UNLESS `isTree`: drops two logs around it and becomes a stump.
- Any entity sharing a tile with water sinks, unless `isCharacter` (Luna is).
- An entity can Move to an adjacent cell; nothing prevents movement. Move cannot target an entity.
- An entity can Read another entity with a `message` component.
- An entity can Look and get the entities within 2 rings.
- A flower patch can be trampled by an entity with `isCharacter`.
- Later: Move is one cell in the 4 cardinal directions; other movement patterns could exist.

## Moving into a blocked cell

- Fred can observe Luna move to an adjacent cell, and Luna try to move to a cell with a tree: no components changed.
- Not a simple binary outcome: "Luna failed to move because the cell is occupied by a tree", "...because this tree values its personal space", "...because this tree is on fire", "...because this cell contains toxic gas". Same resulting state, different colour.
- More than one entity may block; at first the event has an entry for every entity considered.
- Reading an event: "the actor is Luna, a move command, no update to components, but we can see 'tree' and 'isOnFire'". A comical uninformed reading: "Luna tried to move to 3,1 - but Luna didn't appear to do anything. By the way, it also says here that a tree is on fire in that same cell that Luna wanted to move to."

## Things that react to movement

- The destination cell's entities are notified when something arrives.
- The mover is notified too: a step counter in what makes up "Luna" might care.
- The cell left behind: a big button/switch Luna was standing on is no longer pressed.
- The apple moves to the water's cell; the water sinks it. Luna moves to the water's cell; she can't be sunk.
- The apple sinks AFTER it moved, not in the cell it started on: another "beat".
- A campfire cooks a nearby apple; a "third party" is better placed to detect this than Move.
- Trees drop things that can be sunk in water. Do they "move" to those cells? Unsure.

## Sinking

- The apple and water share a cell; the apple sinks. The event: the two entities involved, the apple disappeared, the apple sunk. "Sunk" is colour: text says "The apple sunk in the water." instead of "The apple disappeared."; the spectator plays a splash and a sound instead of just removing it.
- Characters are not sunk: we don't want to permanently remove them. If one is tested, nothing happens; it just shares the cell with water.
- Water may sink many things, so the water would own the effect. Things that aren't water could sink too: magma, beer, dirty water. `sinkable`/`sinker`, `canBeSunk`/`canSinkEntities`, any names.
- An idea: anything `liquid`/`deep` sinks entities, and the same property lets a character fish in that cell. Later named: water `IsDeepLiquid`.
- Starting with an apple and water in the same cell, they just coexist; a sink action could then sink it. But it should happen automatically, without someone watching.
- A spectator Sink tool: click an apple on the ground. Can it sink? "Well... yes, why not?" Text: "The apple sunk." or "The apple sunk into the grass." or "The apple disappeared." Whether Sink requires a sinker in the cell is a choice, and the tool could be configured either way.
- A spectator axe tool: click a tree to chop it. Does the tree require a character standing next to it to be felled? No.
- A sunk apple isn't destroyed: maybe it bobs up again somewhere else, or is fished out with a fishing rod.

## Two waters and an apple

- Two waters on one cell: one water would sink the other, and that would be the end of it. "`isWater` preventing sinking is a band aid that masks the real issue."
- Both waters intend to sink the apple. One removes it before the other resolves. Or a duck in an adjacent cell eats it first, and neither water gets to sink it. The sinking, the water and the duck need no code that knows about each other; it's decided outside them.
- A sink whose sinker and sinkee no longer share a cell fails, with a message saying so. "Would that look weird? Yes. But presumably it was caused on purpose because this should never 'naturally' happen by game rules."

## Arbitrary inputs

- An agent normally controls one character, but developers can issue any input: "apple move to X,Y", or "water chop Luna". The simulation has to resolve these.

## Prefabs asked for

- Glyph component; oak tree and acorn; berry bush and berries; rock; sign; campfire; flame; tall grass; axe; shovel; stump; flower patch; pebbles.
- Flora "produce" matching entities: their seed/fruit. Before time existed, each producer produced when it was the target of a Produce action, into its own inventory, not onto the ground.
