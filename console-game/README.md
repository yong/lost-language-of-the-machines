# CATVENTURE

You are the cat. Eat every fish. Don't get caught by the dogs.

Start it with `./play.sh` (you need Java 11 or newer).
On Windows, type `javac -d out *.java` and then `java -cp out Main`.
There, press Enter after each key. Every Enter plays one frame.

| Key | What it does |
| --- | --- |
| arrows or W A S D | steer |
| P | pause |
| `.` | play just one frame |
| `,` | go BACK one frame |
| R | start again |
| Q | quit |

## The one big idea

```
Animal              can walk around a maze
 ├── Cat            an Animal you steer
 └── Dog            an Animal that chases the cat
      ├── SneakyDog a Dog that cuts her off
      └── SillyDog  a Dog that runs anywhere
```

A cat **is an** animal. In Java you write that `class Cat extends Animal`.
Walking is written once, in `Animal`, and every animal gets it for free.
Each new kind only says **what is different about it**.

## Read the files in this order

1. `Main` - the loop: draw, read a key, play one frame, repeat
2. `Maze` - a picture made of letters
3. `Animal`, then `Cat`
4. `Dog`, then `SneakyDog` and `SillyDog`
5. `Game` - the rules

Skip `Screen`. It is the boring box.

## Your turn

Change one thing, then run it again.

1. Give the cat 9 lives. (`Game`)
2. Turn the cat green. Colours are numbers: try 46. (`Screen`)
3. Knock down a wall. Keep the outside ones! (`Maze`)
4. Make the dogs faster, if you dare. Find where they stop to pant. (`Dog`)
5. Add a second SillyDog. (`Game`)
6. **Invent a dog.** Copy `SillyDog.java` to `LazyDog.java`, rename it inside,
   and make it always head for the same corner. Then add one to `Game`.
7. **Hard:** add catnip that sends every dog home for a nap. Dogs already know
   how to `goHome()`.
