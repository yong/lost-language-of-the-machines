# console-game — teaching Java by building a game

Separate from the book. The book's rules in the root `CLAUDE.md` (JavaScript,
chat chapters, Gate 0-2) do not apply in this folder; its taste rules do.

**The reader is a middle-school beginner** at a computer with Java, who has
never written a program. **The point:** a fun game can be built from simple
knowledge. If a file needs more than that, the file is wrong.

## The author's calls — do not change without asking

- **The engine is a black box as easy as `System.out.println`.** Building 3D
  from the ground is too much for a beginner, so a well designed API is a must.
- **Drawing frame by frame is a lesson, not a cost.** A game is a flipbook:
  draw a picture, change a number, draw again. Never hide it.
- **No magic words as parameters.** Not `put("stone")`. The student builds a
  stone, and `Stone.draw(...)` becomes a word they taught the computer.
- **Build up, step by step, as a story.** Each program ends on something that
  is not good enough yet, and the next one fixes it: a cube → it does not look
  like a stone → build a stone → build a wall → a cat.
- **One thing can have several shapes.** A cat stands, steps, sits and sleeps.
  Swapping shapes between pictures is how it walks.
- **Simple ideas only.** Conditions, loops, methods, classes, `public` /
  `private` and "a cat is an animal" are fine. Hard abstract ideas are not: no
  interfaces, abstract classes, lambdas, streams or generics in files students
  read. Names are things a kid can picture (`Cat`, `Dog`; never `Actor`).
- **It has to look good.** Faces, colour, light. A thing must be recognised
  without being told what it is (the fish were not; the milk bottles are).
- **Controls feel like a phone game**, not like a keyboard drawn on glass.
- **The goal is a choice of route**: a few bottles, not one on every square.
- **Always give a link to try.** The author tests in a browser.
- **Java, in the browser.** Settled. Students never install anything: the editor,
  Run and an empty 3D world are already there, the way a terminal is.
- **Think before coding.** When asked for a design, give the design and wait.

## The lesson engine (`lessons/World.java`)

Agreed suggestions. Six commands and no more without a good reason:
`cube`, `box`, `rgb`, `say`, `key`, `show`.

- **The engine hides how computers draw. It never hides how the game decides.**
  Score, winning, losing and chasing are the student's own code.
- **It knows nothing but coloured boxes.** No stone, cat or milk inside it.
- **Whole numbers only.** A square is 8 small cubes. No decimals.
- **`y` is height**; `x` goes right and `z` comes towards you. Every spot can be
  pointed at to read its numbers.
- **A later box paints over an earlier one**, so details are added on top.
- **Mistakes get a kind answer** in plain words: a colour over 255, a box with
  no width, a forgotten `show()`.
- Boring boxes (`World`, `Screen`, `Blocks`) are labelled so students skip them.
- Learn from real games, never name them or copy their look in student files.

## The path

1. cube, stone: lines run in order, colours are numbers
2. their own `Stone.draw`: methods
3. a wall: loops
4. a cat with shapes, then walking: variables, `while`, `if`
5. *(next)* steering, then milk, a score and a dog: a full game
6. a maze drawn with letters: arrays
7. many dogs, then a sneaky one: classes, `extends`

The finished game (`Main`, `Game`, `Blocks`) is where this path ends up. It
still uses the older `Blocks` engine, which does take words like `"stone"`.

## The web page (`lessons/web`)

- `./page.sh` gathers it in `out/page`. `compile.js` turns Java into Wasm with
  TeaVM, `run.js` runs it, `app.js` is the page, `world.js` draws.
- Compiling and running each have their own worker, so the page never freezes
  and Stop always works.
- Every mistake gets one plain sentence, then Java's own words in small print.
  Show the first mistake only; the rest are usually its echoes.
- **The compiler is not in git.** This repository is public and TeaVM's compiler
  contains OpenJDK's (GPL). `get-compiler.sh` fetches it and checks it is the
  copy we tested. Settle the licence terms before the page goes public.

## Checking work

- The Java game and `web/game.js` hold the same rules. Change both, and compare
  them picture by picture before saying they match.
- `lessons/check.sh` runs every lesson in desktop Java and in the web page, and
  the pictures must match exactly. Run it after changing a lesson or either
  `World.java`: there are two, with the same commands and the same messages.
- Look at a picture of every change before handing it over.
