# Fruit trees, in sentences

- The [fruit tree story](../stories/fruit-trees.md), written in the shape of [Events](events.md), [Entities](entities.md), [Laws](laws.md) and [Time](time.md)
- A trial of the shape, and not a design: the verbs and component names are stand-ins
- `?` marks a line that rests on something not yet decided
- A line under an event is one change: entity, component, what it was → what it is

## Who is here

- Luna `e123`, an apple tree `e200`, an oak `e300`, an axe `e40`, a shovel `e41`, a lantern `e90`

## An edit

```
0  place  mushroom (e900)                              done
     e900  prefab: none → mushroom
     e900  where: nowhere → at 3,4
```

## Fruit growing

- The tree's timer is due, and the world opens the moment itself

```
0  apple tree (e200)  produce  apple (e555), apple (e556), apple (e557)
     e555  prefab: none → apple
     e555  where: nowhere → in e200
     ...
     e200  fruit: due now → none
```

- Until then, how large the fruit looks is worked out from the timer and the clock

## Shaking

```
0  Luna (e123)  shake  apple tree (e200)               done
     e200  fruit: none → due in three days
1  apple tree (e200)  drop  apple (e555)               after 0
     e555  where: in e200 → at 7,8
2  apple tree (e200)  drop  apple (e556)               after 0
     e556  where: in e200 → at 8,8
3  apple tree (e200)  lose  apple (e557)               after 0
     e557  where: in e200 → nowhere
```

- Shaken again too soon: the attempt is done and nothing follows

```
0  Luna (e123)  shake  apple tree (e200)               done
```

- Why nothing fell is read from the tree as it was: it holds nothing, and its timer says when fruit is due

## What a tree holds in its leaves

```
0  oak (e300)  produce  beehive (e310)                 by itself, by chance
     e310  prefab: none → beehive
     e310  where: nowhere → in e300

0  Luna (e123)  shake  oak (e300)                      done
1  oak (e300)  drop  beehive (e310)                    after 0
     e310  where: in e300 → at 4,4
```

## Picking up and putting down

```
0  Luna (e123)  take  apple (e555)                     done
     e555  where: at 7,8 → in e123

0  Luna (e123)  drop  apple (e555)                     done
     e555  where: in e123 → at 6,8
```

## Chopping

```
0  Luna (e123)  use  axe (e40), apple tree (e200)      done
     e200  hits: 0 → 1
```

- The third hit:

```
0  Luna (e123)  use  axe (e40), apple tree (e200)      done
     e200  hits: 2 → 3
1  apple tree (e200)  drop  wood (e601)                after 0
     e601  prefab: none → wood
     e601  where: nowhere → at 7,8
2  apple tree (e200)  drop  wood (e602)                after 0
     ...
3  apple tree (e200)  drop  apple (e558)               after 0
     e558  where: in e200 → at 8,9
4  apple tree (e200)  collapse                         after 0
     e200  prefab: apple tree → stump
     e200  fruit: due in a day → none
```

## Digging

```
0  Luna (e123)  use  shovel (e41), grass (e77)         done
     e700  prefab: none → hole
     e700  where: nowhere → at 6,8

0  Luna (e123)  use  shovel (e41), hole (e700)         done
     e700  where: at 6,8 → nowhere

0  Luna (e123)  use  shovel (e41), stump (e200)        done
     e200  where: at 9,8 → in e123
     e701  prefab: none → hole
     e701  where: nowhere → at 9,8
```

- Digging up a tree is the last of these, and its fruit drops as it does when shaken

## Burying and planting

```
0  Luna (e123)  bury  apple (e555), hole (e700)        done
     e555  prefab: apple → sapling
     e555  becomes: none → apple tree
     e555  where: in e123 → at 6,8
     e555  growing: none → due in six days
     e700  where: at 6,8 → nowhere

0  Luna (e123)  bury  lantern (e90), hole (e700)       done
     e90   where: in e123 → in e700
     e700  prefab: hole → crack

?  0  Luna (e123)  use  shovel (e41), crack (e700)     done
        e90   where: in e700 → in e123
        e700  prefab: crack → hole
```

## Growing

- The sapling's timer is due, and the world opens the moment itself

```
0  sapling (e555)  grow
     e555  prefab: sapling → apple tree
     e555  growing: due now → none
     e555  fruit: none → due in three days
```

- Dug up before then, it keeps the growth it has:

```
0  Luna (e123)  use  shovel (e41), sapling (e555)      done
     e555  where: at 6,8 → in e123
     e555  growing: due in four days → none
     e555  grown: none → two days
     e702  prefab: none → hole
     e702  where: nowhere → at 6,8
```

## Walking

```
0  Luna (e123)  walk  [to 9,9]                         done
     e123  walk: none → the path, from now

?  0  Luna (e123)  arrive                              by itself, when the walk is done
        e123  where: at 6,8 → at 9,9
        e123  walk: the path → none
```

- Whether a walk is a timer like the others, or works in its own way, is not decided

## What the trial shows

- The whole story is said with twelve verbs
  - place, shake, drop, lose, produce, take, use, bury, collapse, grow, walk and arrive
- Two components carry most of the changes: `where` and `prefab`
- One event often changes more than one entity, and needs no second event to do it
- Once fruit is in the tree, a lost apple is a real change, and the shake law needs to know nothing about fruit
- Nothing in the shape yet says what is not shown: a tree's hits, or what is in a crack
