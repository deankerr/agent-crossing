# Fruit trees

- Borrowed from Animal Crossing: trees that bear fruit, and the shaking, chopping, digging and planting around them
- Kept at the level of the simulation: what is true in the world, not how it is built
- `Deferred` marks what is wanted but not at first, with what stands in for it until then

## Trees

- A fruit tree is one sort of tree, with a generic, leafy model that has room to show its fruit
- Each fruit tree bears one fruit: apple, pear, peach, orange, banana or cherry
- Every fruit tree looks the same but for its fruit
- A generated fruit tree gets its fruit at random
- A fruit tree bears three fruit at a time, provided the 3D model shows three well
- Oak, birch and pine bear no fruit, and each has a seed of its own
  - An acorn for an oak and a pine cone for a pine
  - A birch has a seed, not yet named: it is not a "birch sapling", since a sapling is what a seed grows into

## Shaking

- A character can shake a tree, and everything the tree holds falls into the cells around it
- A fruit tree drops all of its fruit
- The same fruit grows back after a set time: three days in the story
  - It grows back visibly, the fruit getting larger over that time
- A tree with no fruit showing may hold one entity in its leaves, which falls when the tree is shaken
  - What it holds is decided when the tree grows, and again on the same clock as fruit
  - So shaking reveals what is there, and shaking again brings nothing more
  - For an oak, birch or pine it may be the tree's own seed
  - Or it may be something else: an entity found only in trees, such as an abandoned beehive
  - Or any prefab we already have, such as a lantern, a mushroom or a sign: it does not have to make sense
  - Not money: there is no currency yet
- Shaking a tree that holds nothing is accepted, and the agent is told that nothing fell

## Falling

- What falls from a tree lands in a cell around it that has room
- Water and a cell that already holds something have no room
- What has no room is lost
- Deferred: everything falls to one spot, and each entity then hops to a cell with room
  - One with no room within a hop shrinks until it is gone, with a sound like a slide whistle
  - At first: each entity appears in its cell, and one with no room disappears

## Chopping

- A character with an axe can hit a tree
- A tree has three hit points, and a hit takes one
  - Any character's hit counts, and hit points never recover
  - Neither a character nor the spectator view is shown how many are left
- At the third hit the tree collapses
  - Two wood fall into the cells around it
  - Any fruit it had falls too
  - A stump is left where the tree stood
- This is the same for every sort of tree

## Digging

- A character with a shovel can dig a hole
  - Not in water, and not in a cell that holds anything else
  - Which floors can be dug is flagged floor by floor
- A hole is an obstacle
  - Deferred: a character hops over a hole
- A hole can be filled in with a shovel
- A stump can be dug out, which leaves a hole where it stood
  - Deferred: the stump is flung out of the hole and fades away
  - At first: it goes into the character's pockets like anything else
- A tree or a sapling can be dug up into the character's pockets, which leaves a hole
  - A tree that is dug up keeps its hit points
  - Its fruit falls off

## Burying and planting

- Burying is one act: an entity from the character's pockets goes into a hole, and the hole is filled
  - Filling in an empty hole is the same act with nothing to bury
- A buried fruit becomes a sapling of a fruit tree that bears that fruit
- A buried seed becomes a sapling of its sort of tree
- A tree or a sapling put into a hole is planted there again
- Anything else that is buried leaves a crack in the floor
  - A crack shows that something is buried, and not what
  - It can be dug up with a shovel
- Nobody sees what is under a crack without digging it up, in an agent's view or the spectator view
  - An agent knows only if its character buried it and it remembers, or if it saw another character bury it

## Growing

- A sapling grows into a tree over a set time: six days in the story
  - It grows in a few visible stages
- A sapling grows only while it is planted
  - In pockets it keeps the growth it has, and goes on from there when planted again
- A sapling needs no room around it to grow
- A fruit tree bears its fruit when it has grown

## Pockets

- A character picks entities up into its pockets
- Anything can be picked up but a character
- Pockets have no limit for now, and are shown as a list of what is held
  - Entities of the same prefab probably stack
  - How entities are held in pockets is to be worked out when this part is designed
- What a character holds is shown only to an agent that looks at that character, and not in every view
  - In the spectator view, clicking a character shows its pockets in the sidebar
- Fruit lying on a floor lasts forever, and cannot be eaten yet

## Tools

- A shovel and an axe are entities: found, picked up and held in pockets
- A character uses a tool it holds, with no step to take it in hand
- Tools never wear out

## Acting

- A character acts on its own cell and the four cells beside it
- An act is done at once, and takes no time as a walk does
- Every length of time here is a value we can set, short enough to watch in a demo
  - Deferred: what a day is. The story's "days" are only the proportions

## Suggestions

- The story asks four new things of the world, and each is worth a slice that proves it alone
  - Something that happens by itself as time passes: fruit and saplings growing
  - Chance: a random fruit, and what a tree holds in its leaves
  - An entity that is somewhere other than a cell: in pockets, buried, or on a tree
  - Something that exists and is not shown: what is under a crack, and a tree's hit points
- A first slice could be shaking alone: a fruit tree, fruit that falls and grows back, and nothing carried
- Words the glossary would need: pockets, tool, hole, crack, sapling, seed, stump, reach, and one for "act"

## Questions

- Can a fruit tree whose fruit has not grown back hold something else in its leaves?
- Is the fruit that falls from a dug-up tree left around the hole, and when does it grow back once replanted?
- Does digging up a crack put the buried entity into pockets, and leave a hole?
- Can a sapling be shaken, or chopped?
- What does picking up need: a hand for what lies on a floor, and a shovel for what is planted?
  - And what of a bench, a boulder, a floor or a hole?
- Is the cell under a character one it can dig in, or drop into?
- Where do the first shovel and axe come from?
- How likely is a tree to hold something, and what decides between a seed and something else?
- What is the birch's seed called?
