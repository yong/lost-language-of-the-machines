# CATVENTURE

You are the cat. Drink all the milk. Don't get caught by the dogs.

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

## Start here: make your own game

`course/` is the newest version. You begin with an empty world and one small cube, and
55 small steps later you have your own 3D maze game: a cat you steer, milk to drink and
three dogs that each think in their own way. You write every step into your own code.

    cd course
    ./page.sh && python3 -m http.server -d out/page 8000

Then open http://localhost:8000.

| | You make | You learn |
|---|---|---|
| 1 | A cube | commands, numbers, colors |
| 2 | A stone | giving code a name (methods) |
| 3 | A wall | loops, and loops in loops |
| 4 | A cat | drawing with numbers |
| 5 | She walks | variables, `if`, frame by frame |
| 6 | Milk | score, chance, `else` |
| 7 | A dog | true and false: your first whole game |
| 8 | A maze | letters as a map |
| 9 | In the maze | classes and objects |
| 10 | Drink it all | changing the map, counting |
| 11 | The hunter | a second object, lives |
| 12 | Three dogs | lists, and `extends` |

## Never programmed before? Start here

The `lessons` folder builds up to a game from one gray cube. It is a web page:
write Java, press **Run**, and see the world beside your code. There is nothing
to install.

The world keeps asking one question: *what do you look like right now?* You
answer in `draw()`.

```java
public class Cube {
    static void draw() {
        World.color(140, 145, 155);
        World.box(0, 0, 0,  16, 16, 16);
    }
}
```

| Lesson | What happens | What you learn |
| --- | --- | --- |
| `Cube` | A gray cube. Is that a stone? | Lines run in order, colors are numbers |
| `Stone` | Now it is | Teaching the computer a new word (a method) |
| `Wall` | Lots of stones, not much typing | Loops |
| `Cat` | One cat, four shapes | Methods that use other methods |
| `Walk` | She walks! | Variables and `if` |
| `Steer` | You decide where she goes | Keys, `&&` |
| `Milk` | Something to want, and a score | Methods that answer back, random numbers |
| `Dog` | Something to fear: a whole small game | `else if`, winning and losing |
| `Maze` | A maze drawn with letters | Lists of words, a loop in a loop |
| `Animal` | Three dogs from one cookie cutter | Classes and `new` |
| `Game` | The whole game | `extends`: dogs that think differently |

To run the page yourself: `cd lessons`, then
`./page.sh && python3 -m http.server -d out/page 8000`, and open
http://localhost:8000.

## Now in 3D

```
./play3d.sh
```

This opens the same game in your web browser, built from blocks. The rules did
not change at all. `Game` has a second way to draw itself, called `draw3D`, and
it works like `System.out.println`: one line for each thing you want to see.

```java
Blocks.put(2, 0, "brick");        // a block at x 2, y 0
Blocks.put(2, 0, 1, "gold");      // another one on top of it
Blocks.cat(0, 2, 208, "^_^");     // x, y, colour, face
Blocks.say("Hello, world!");      // words at the top
Blocks.show();                    // done! show it all
```

That is nearly all of `HelloBlocks.java`. Run it with `./play3d.sh HelloBlocks`,
then change it and run it again. The page wakes up by itself.

Blocks you can use: `stone` `brick` `wood` `gold` `grass` `dirt` `sand` `leaves`
`snow` `water`, and `milk`. Spell one wrong and you get a pink checkerboard.

**Try this:** build a house. Then change `"stone"` to `"leaves"` in `draw3D`.

On a phone or tablet, slide your thumb anywhere to steer. Pause (or press space)
to get the buttons that step through time.

`Blocks` is a second boring box: use it, but you do not have to read it.

## On the web

There is also a web version: open `web/index.html` (or `web/3d.html`) in a browser. It is
the same game in JavaScript (`web/game.js`), so if you change a rule here, change it there too.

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

Skip `Screen` and `Blocks`. They are the boring boxes.

## Words you will meet

| Word | What it means |
| --- | --- |
| class | a plan for a kind of thing, like `Dog` |
| object | one real thing made from the plan. `new Dog(...)` makes one |
| method | something it can do, like `move` |
| `public` | anyone may use it |
| `private` | only the code in this file may use it |
| constructor | the method that sets up a new object. It has the class's name |
| `extends` | "is a kind of" |
| `super` | the class I extend |
| `@Override` | "I do this one my own way" |

## Your turn

Change one thing, then run it again. If Java prints an error, that is normal!
Read the **first** line: it names the file and the line number.

1. Give the cat 9 lives. (`Game`)
2. Turn the cat green. Colours are numbers: try 46. (`Game`)
   Then give her a new face with 3 letters. (`Cat`)
3. Knock down a wall. (`Maze`)
4. Make the dogs faster, if you dare. Find where they stop to pant. (`Dog`)
5. Add a second SillyDog. (`Game`)
6. **Invent a dog.** Give it a face with 3 letters, like `u.u`. Copy `SillyDog.java` to `LazyDog.java`, rename it inside,
   and make it always head for the same corner. Then add one to `Game`.
7. **Hard:** add catnip that sends every dog home for a nap. Dogs already know
   how to `goHome()`.
