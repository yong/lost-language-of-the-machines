# console-game — teaching Java by building a game

Separate from the book. The book's rules in the root `CLAUDE.md` (JavaScript,
chat chapters, Gate 0-2) do not apply in this folder; its taste rules do.

**The reader is a middle-school beginner** at a computer with Java, who has
never written a program. **The point:** a fun game can be built from simple
knowledge. If a file needs more than that, the file is wrong.

## The author's calls — do not change without asking

- **The engine is a black box as easy as `System.out.println`.** Building 3D
  from the ground is too much for a beginner, so a well designed API is a must.
- **The student describes every picture; the world does the asking.** `draw()`
  answers "what do you look like right now?", about twenty times a second, always
  from an empty world. (React's idea, on a steady beat.) There is no `show`,
  `erase`, `main` or game loop to learn. Pause and Next still step through the
  pictures, because frame by frame is a lesson.
- **Intuitive beats short, and beats what professionals are used to.** `show`
  was cut for that reason. Start from what a beginner already expects, and
  invent if you must. The author likes to be offered something creative.
- **No magic words as parameters.** Not `put("stone")`. The student builds a
  stone, and `Stone.build(...)` becomes a word they taught the computer.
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

Five commands and no more without a good reason: `color`, `box`, `turn`, `say`,
`key`. (`turn` spins one square, so nobody has to draw a cat four times.)

- **Everything reads "who, dot, does what"**: `World.box`, `Stone.build`,
  `Cat.step`. The prefix stays: it says who does it, and typing `World.` lists
  all it can do. `draw()` is the answer to the world; `build()` is a word of
  the student's own.
- **The engine hides how computers draw. It never hides how the game decides.**
  Score, winning, losing and chasing are the student's own code.
- **It knows nothing but coloured boxes.** No stone, cat or milk inside it.
- **Beauty belongs to the engine.** What is drawn after `World.turn` is a living
  thing: the page glides it, leans it back, turns its face to us and follows the
  last one. Programs that turn things get an island; the rest get squared paper,
  for counting. Student code never pays for looks.
- **High walls start with a fly-up**: the camera begins low beside the wall, as in
  `Wall`, then rises, so students see it is the wall they built. Once per visit
  to a lesson, and any key or touch hurries it. The game never waits for it.
- **A color is a crayon**: pick it up, and it stays until the next one.
- **Whole numbers only.** A square is 16 small cubes (8 looked like
  tartan; 16 is what it takes for a face). No decimals. In a `box`,
  a double space parts "where" from "how big".
- **`y` is height**; `x` goes right and `z` comes towards you. Every spot can be
  pointed at to read its numbers, and the page names the number being typed.
- **A later box paints over an earlier one.** The newest `say` wins.
- **`key()` gives one answer for a whole picture.** A tap counts once; a held
  key keeps counting.
- **Mistakes get a kind answer** in plain words, on the line they happened.
- Boring boxes (`World`, `Screen`, `Blocks`) are labelled so students skip them.
- **Keep what the author already likes.** The stone is the old game's wall: thin
  rows of small blue-gray bricks, the same on top as on the sides. Redraw a
  thing by matching its best version, not by inventing a new one.
- Learn from real games, never name them or copy their look in student files.

## The path (`lessons/*.java`, all built)

1. `Cube`, `Stone`: lines run in order, colors are numbers, methods
2. `Wall`: loops
3. `Cat`, `Walk`: shapes, variables, `if`
4. `Steer`, `Milk`, `Dog`: keys, answers, `else if`: a first whole game
5. `Maze`: letters, a loop in a loop
6. `Animal`, `Game`: classes, `new`, `extends`: the whole game

Each lesson uses the ones before it, and ends on what is still missing. Every
animal, bottle and stone fits in one 16 by 16 square and is drawn facing right.
The game must be winnable by a clumsy player: dogs move every second turn.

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
- `lessons/check.sh` plays with the real page: every lesson, the usual mistakes,
  steering, Pause and Stop. Run it after any change in `lessons`. One part
  alone: `node check.js lessons`, `mistakes` or `playing`.
- In the page's launcher, catching a crash and resting between pictures must
  stay in separate methods, or TeaVM loses the crash's line number.
- **Before every hand-over, `node look.js`** (in `lessons`), and look at what it
  saves in `out/look`: every lesson at the author's phone size, while it is being
  played, and the old game beside the new one. Ask of each: what is covered, what
  is too small, what is worse than the old game? The author kept finding things
  because we only looked at the one thing we had just changed.
- **Use what already won.** When the author likes something (the old 3D game's
  light, sand, bricks), copy its numbers from `../web/blocks.js`. Compare colors
  by measuring, not by eye. Never design a fresh one.
- Look at a picture of every change, **beside the best
  version we ever had** (`web/3d.html` for looks). Passing checks say it
  works, not that it is good. If it is worse in any way, fix it or say so
  first; the author should never be the one to notice.

## The course (`course/`): one game, built in small steps

The author's latest direction: **lessons build upon each other and progress to a
real game.** `course/` is that, and new teaching work goes there. `lessons/` is the
older version, where every program arrives finished; keep it until the author says.

- **The student builds one project.** 12 chapters, 55 steps, all in `path.js`. A step
  is a few lines added to the code they already have. Their stone is in the maze and
  their cat is in the game. Nothing they made is ever thrown away.
- **Every step ends on something that is not good enough yet**, and the next step
  fixes it: the ghost cat, the bottle she drinks 20 times a second, "Caught!" while
  everyone keeps running.
- **A step asks for thinking, not only typing.** Where a number can be worked out, it
  is a choice (`picks`), and a wrong one runs and looks wrong. On a phone "Type it for
  me" writes the lines.
- **Long or hard code is `given`** (chasing, erasing a letter). The student writes the
  idea that uses it. A step with more than three places to change is too big: split it.
- The commands are `color`, `goTo`, `box`, `say`, `left/right/up/down` and `dice`.
  `goTo` first, then draw from 0, so no `x + 2`. There is no turn: things look where
  they go. Draw every animal facing you (its face at the big z).
- The maze's letters are the game's memory: drink the milk and the `m` becomes a dot.
- The page shows what they have so far as soon as a step opens. The answer to a step
  goes at the top of the card, with Next beside it.
- `tell.js` checks that the steps fit together (one second, so run it after every
  change to `path.js`). `robot.sh` plays the finished game 300 times. `goals.js` does
  every step in the real page and takes the goal pictures. `mistakes.js` is a student
  getting it wrong. `look.js` takes phone pictures: look at them before handing over.
  `check.sh` runs the checks.
- `lessons/web/world.js`, `run.js` and `compile.js` are shared by both. After changing
  them, run the checks of both.
