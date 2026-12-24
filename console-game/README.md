# CATVENTURE, the console game

A maze chase in plain Java: eat every fish, dodge four dogs, grab catnip to
turn the tables. No libraries. It exists to be **read and changed**.

```
./play.sh     # needs Java 21 or newer
./test.sh     # checks the rules
```

| Key | Does |
| --- | --- |
| arrows or WASD | steer |
| P or space | pause |
| `.` | play exactly one frame |
| `,` | go **back** one frame |
| R / Q | new game / quit |

Pause just before a dog catches you, press `,` a few times, steer somewhere
else, and press `.` to see what would have happened.

On Windows, without `sh`, run the two commands inside `play.sh` yourself.
Keys then need Enter, and each Enter plays one frame.

## One frame

```
Keyboard -> Command -> TimeMachine -> Game.tick() -> Renderer -> Terminal
 what was   what it     remembers     the rules     Game to     puts it on
 pressed    means       every press                 text        the screen
```

`Game` never prints and `Renderer` never changes anything. That split is what
makes pausing, testing and rewinding easy.

## Reading order

| Idea | Look at |
| --- | --- |
| A value that never changes (record) | `Position` |
| An enum that knows things | `Direction` |
| Encapsulation: private data, polite questions | `Maze` |
| Inheritance and abstract classes | `Actor`, then `Cat` |
| Interfaces and **polymorphism** | `Brain`, then `Brains` |
| Composition: a dog *has* a brain | `Dog` |
| Showing only what others need | `World` |
| Sealed types and pattern matching | `GameEvent`, then `Scoreboard` |
| Lambdas and streams | `Dog.chooseHeading` |
| Cleaning up after yourself (`AutoCloseable`) | `Terminal` |
| Same input, same result (determinism) | `TimeMachine` |

## Now change it

1. **Repaint the cat.** Find `ORANGE` in `Renderer` and try another number from
   0 to 255.
2. **Redraw the maze.** It is a picture made of letters at the top of `Maze`.
   Knock a wall out.
3. **Make dogs scared for longer.** One number in `Dog`.
4. **Swap two dogs' brains** in `Game`. Can you tell who is who by how they
   move?
5. **Write a brain.** In `Game`, replace `new Brains.Chaser()` with
   `(me, world) -> new Position(1, 1)`. Where does Rex go? Now write one that
   guards the catnip.
6. **Add an event.** Put `record TunnelUsed() implements GameEvent {}` in
   `GameEvent` and run it. The compiler tells you exactly what you forgot.
7. **Boss level:** add a mouse that runs away and is worth 500. What can it
   get for free by extending `Actor`?
