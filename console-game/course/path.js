'use strict';
// THE PATH: every step, from an empty world to a whole game. Each step is a small
// change to the code the student already has, and nothing is ever thrown away.
//
//   say      what to do and why, in a few words
//   edits    the change: which file, where (after, before, replace, end), which code
//   given    changes made for them when the step opens: the long or hard parts
//   picks    the code has a ? in it, and the student picks what goes there
//   answer   the pick that is right. No answer: every pick is fine
//   nope     what to say after a wrong pick
//   after    what to say when it works
//   plain    no goal picture, because it only shows once you play
//   free     nothing to check: their own ideas
//   main     whose draw() runs, if it is not the chapter's
const PATH = [
{ title: 'A cube', main: 'Cube', files: ['Cube'], steps: [
  { say: 'The world is empty. Put a box in it! The first three numbers say where it goes. The last three say how big it is.',
    edits: [{ file: 'Cube', after: 'static void draw() {', code: '        World.box(0, 0, 0,  4, 4, 4);' }],
    after: 'You made something out of nothing.' },
  { say: 'So tiny! It should fill one whole square of the paper. How wide must it be?',
    edits: [{ file: 'Cube', replace: '        World.box(0, 0, 0,  4, 4, 4);', code: '        World.box(0, 0, 0,  ?, 16, 16);' }],
    picks: ['8', '16', '40'], answer: '16', nope: 'Look at the blue squares on the paper. Does it fill exactly one?',
    after: 'One square is 16 wide. You will need that number a lot.' },
  { say: 'Now a color. Pick it up before you draw, like a crayon. The numbers are how much red, green and blue, from 0 to 255.',
    edits: [{ file: 'Cube', before: '        World.box(0, 0, 0,  16, 16, 16);', code: '        World.color(118, 132, 166);' }],
    after: 'Change a number and press Run again. Every color there is hides in those three numbers.' },
  { say: 'It looks like a toy block, not like a stone. Stones have cracks! Draw a thin dark box in the same place. The newest box wins.',
    edits: [{ file: 'Cube', after: '        World.box(0, 0, 0,  16, 16, 16);', code: '        World.color(68, 77, 100);\n        World.box(0, 4, 0,  16, 1, 16);' }],
    after: 'A crack! It is only a flat box, painted over the first one.' },
  { free: true, say: 'Your turn. Add another crack, higher up. Or make it a present, or a cheese. Then go on: one crack is not enough for a real stone.' },
] },

{ title: 'A stone', main: 'Stone', files: ['Stone'], steps: [
  { say: 'Here is your crack idea, used for lots of bricks. But half the stone is missing, and the top floats! Stone.row draws one row of bricks. Add the next one.',
    edits: [{ file: 'Stone', after: '        Stone.row(4, 5);', code: '        Stone.row(8, 1);' }],
    after: 'You wrote one line, and it did seven. That is what a name is for.' },
  { say: 'One more row. The rows start at 0, 4 and 8. Where does the last one start?',
    edits: [{ file: 'Stone', after: '        Stone.row(8, 1);', code: '        Stone.row(?, 5);' }],
    picks: ['9', '12', '20'], answer: '12', nope: 'Count on: 0, 4, 8, and then?',
    after: 'A real stone.' },
  { say: 'The color of every brick is in one place, brick(). Change it there, and all of them change. Which stone do you want in your game?',
    edits: [{ file: 'Stone', replace: '        World.color(118, 132, 166);', code: '        World.color(?);' }],
    picks: [['Gray', '118, 132, 166'], ['Red', '178, 96, 78'], ['Mossy', '104, 146, 108']],
    after: 'This is your stone now. The whole maze will be built from it.' },
] },

{ title: 'A wall', main: 'Wall', files: ['Wall'], steps: [
  { say: 'You need another stone, right beside the first. World.goTo says where to start drawing. How far to the right?',
    edits: [{ file: 'Wall', after: '        Stone.build();', code: '        World.goTo(?, 0, 0);\n        Stone.build();' }],
    picks: ['8', '16', '32'], answer: '16', nope: 'They should touch, with no gap. How wide is one stone?',
    after: 'Two stones, and you never had to draw the second one.' },
  { say: 'Now a third stone. This one is all yours to work out: where does it go?',
    edits: [{ file: 'Wall', after: '        World.goTo(16, 0, 0);\n        Stone.build();', code: '        World.goTo(?, 0, 0);\n        Stone.build();' }],
    picks: ['16', '32', '64'], answer: '32', nope: 'The first is at 0 and the second at 16. Add one more stone.',
    after: 'That works. But a hundred stones would be two hundred lines!' },
  { say: 'Let the computer do the boring part. A loop does the same thing again and again. x starts at 0, and grows by 16 each time.',
    edits: [{ file: 'Wall', body: 'draw', code: '        for (int x = 0; x < 80; x = x + 16) {\n            World.goTo(x, 0, 0);\n            Stone.build();\n        }\n\n        World.say("Five stones, one loop.");' }],
    after: 'Change 80 to 160. Ten stones, and not one more line.' },
  { say: 'A wall should be higher than one stone. Put a loop around your loop: for every y, do a whole row. How high do you want it?',
    edits: [{ file: 'Wall', body: 'draw', code: '        for (int y = 0; y < ?; y = y + 16) {\n            for (int x = 0; x < 80; x = x + 16) {\n                World.goTo(x, y, 0);\n                Stone.build();\n            }\n        }\n\n        World.say("That is a wall!");' }],
    picks: [['2 stones', '32'], ['3 stones', '48'], ['6 stones', '96']],
    after: 'Loops inside loops. That is how a whole maze gets built.' },
] },

{ title: 'A cat', main: 'Cat', files: ['Cat'], steps: [
  { say: 'Somebody is sitting here, but who? She has no eyes! The left eye is at 4. Where does the right eye go?',
    edits: [{ file: 'Cat', after: '        World.box(7, high + 2, near + 7,  2, 1, 1);  // nose', code: '\n        World.color(30, 30, 40);\n        World.box(4, high + 3, near + 6,  2, 3, 1);\n        World.box(?, high + 3, near + 6,  2, 3, 1);' }],
    picks: ['7', '10', '14'], answer: '10', nope: 'Her face goes from 3 to 13. Both eyes should be the same distance from the edge.',
    after: 'She can see you.' },
  { say: 'One tiny white box in each eye makes her look alive. Artists call it a catch light.',
    edits: [{ file: 'Cat', after: '        World.box(10, high + 3, near + 6,  2, 3, 1);', code: '\n        World.color(255, 255, 255);\n        World.box(5, high + 5, near + 6,  1, 1, 1);\n        World.box(11, high + 5, near + 6,  1, 1, 1);' }],
    after: 'Two small cubes, and there is somebody in there.' },
  { say: 'And no cat is a cat without ears.',
    edits: [{ file: 'Cat', after: '        World.box(11, high + 5, near + 6,  1, 1, 1);', code: '\n        Cat.orange();\n        World.box(3, high + 8, near + 3,  3, 3, 2);\n        World.box(10, high + 8, near + 3,  3, 3, 2);' }],
    after: 'Hello, cat.' },
  { say: 'She can stand and she can step, too. Draw both beside her. You know how: goTo first, then draw.',
    edits: [{ file: 'Cat', after: '        Cat.sit();', code: '\n        World.goTo(24, 0, 0);\n        Cat.stand();\n        World.goTo(48, 0, 0);\n        Cat.step();' }],
    after: 'You put the eyes and ears in head(), so all three cats got them.' },
  { say: 'She is your cat, so what does she look like? She keeps this color all the way to the end.',
    edits: [{ file: 'Cat', replace: '        World.color(255, 145, 30);', code: '        World.color(?);' }],
    picks: [['Orange', '255, 145, 30'], ['Gray', '150, 160, 178'], ['Pink', '255, 150, 190']],
    after: 'Or mix your own: change the numbers in orange(), and in brown() for her stripes.' },
] },

{ title: 'She walks', main: 'Garden', files: ['Garden'], steps: [
  { say: 'You have a wall and you have a cat. Put her inside the garden. The third number brings her nearer to you.',
    edits: [{ file: 'Garden', after: '        Garden.walls();', code: '\n        World.goTo(64, 0, 48);\n        Cat.stand();' }],
    after: 'But she only stands there.' },
  { plain: true, say: 'The world asks draw() what it looks like 20 times every second. So let x remember where she is, and make it a little bigger each time.',
    edits: [{ file: 'Garden', after: 'public class Garden {', code: '    static int x = 64;\n    static int z = 48;\n' },
            { file: 'Garden', after: '        Garden.walls();', code: '        x = x + 2;' },
            { file: 'Garden', replace: '        World.goTo(64, 0, 48);', code: '        World.goTo(x, 0, z);' }],
    after: 'She walks! Right through the wall, like a ghost. We will fix that.' },
  { plain: true, say: 'You should be the one who decides. if means: only do this when it is true.',
    edits: [{ file: 'Garden', replace: '        x = x + 2;', code: '        Garden.steer();' },
            { file: 'Garden', end: true, code: '    static void steer() {\n        if (World.right()) {\n            x = x + 4;\n        }\n    }' }],
    after: 'Now steer right. Slide your finger on the world, or use the arrow keys.' },
  { plain: true, say: 'She can never come back! Going right makes x bigger. So what does going left do?',
    edits: [{ file: 'Garden', after: '    static void steer() {', code: '        if (World.left()) {\n            x = x ? 4;\n        }' }],
    picks: ['+', '-'], answer: '-', nope: 'Try to steer left. That is not left!',
    after: 'Left and right both work.' },
  { plain: true, say: 'Up and down change z. Up goes away from you, so z gets smaller.',
    edits: [{ file: 'Garden', after: '    static void steer() {', code: '        if (World.up()) {\n            z = z - 4;\n        }\n        if (World.down()) {\n            z = z + 4;\n        }' }],
    after: 'You can take your cat for a walk.' },
  { plain: true, say: 'Time to stop the ghost. If x gets smaller than 16, she is in the left wall, so put her back.',
    edits: [{ file: 'Garden', after: '        Garden.steer();', code: '        Garden.stayIn();' },
            { file: 'Garden', end: true, code: '    static void stayIn() {\n        if (x < 16) {\n            x = 16;\n        }\n    }' }],
    after: 'The left wall is solid now. The others are still fog.' },
  { plain: true, say: 'Three more sides. The right wall starts at 128, and she is 16 wide. What is the biggest x she can have?',
    edits: [{ file: 'Garden', after: '    static void stayIn() {', code: '        if (x > ?) {\n            x = 112;\n        }\n        if (z < 16) {\n            z = 16;\n        }\n        if (z > 80) {\n            z = 80;\n        }' }],
    picks: ['80', '112', '200'], answer: '112', nope: 'Walk into the right wall and see. 128 take away 16 is...',
    after: 'A solid garden.' },
  { plain: true, say: 'Her legs do not move. Cat.walk swaps between stand and step. It only needs to know how far she has walked.',
    edits: [{ file: 'Garden', replace: '        Cat.stand();', code: '        Cat.walk(x + z);' }],
    after: 'Look at those feet go!' },
] },

{ title: 'Milk', main: 'Garden', files: ['Milk'], steps: [
  { main: 'Milk', say: 'She is thirsty. This bottle has no cap, and its neck ends at 13. How high does the cap go?',
    edits: [{ file: 'Milk', after: '        World.box(7, 5, 11,  1, 1, 1);', code: '\n        World.color(220, 40, 60);\n        World.box(6, ?, 6,  4, 2, 4);' }],
    picks: ['8', '13', '18'], answer: '13', nope: 'It should sit exactly on top of the neck.',
    after: 'Closed tight.' },
  { say: 'Put the bottle in the garden. It needs its own two numbers, so that it can be somewhere else later.',
    edits: [{ file: 'Garden', after: '    static int z = 48;', code: '    static int milkX = 96;\n    static int milkZ = 64;' },
            { file: 'Garden', before: '        World.goTo(x, 0, z);', code: '        World.goTo(milkX, 0, milkZ);\n        Milk.build();' }],
    after: 'She can walk over to it. But nothing happens.' },
  { plain: true, say: 'Count the milk. Garden.touch tells you if she is on a square: true or false.',
    given: [{ file: 'Garden', end: true, code: '    // Is she touching something at this spot?\n    static boolean touch(int otherX, int otherZ) {\n        return Math.abs(x - otherX) < 12\n            && Math.abs(z - otherZ) < 12;\n    }' }],
    edits: [{ file: 'Garden', after: '    static int milkZ = 64;', code: '    static int score = 0;' },
            { file: 'Garden', before: '        World.goTo(milkX, 0, milkZ);', code: '        if (Garden.touch(milkX, milkZ)) {\n            score = score + 1;\n        }\n' },
            { file: 'Garden', replace: '        World.say("A garden with a wall.");', code: '        World.say("Milk: " + score);' }],
    after: 'Go and drink it. Wait, a hundred bottles? She drinks the same one 20 times a second!' },
  { plain: true, say: 'So when she drinks, the bottle must go somewhere else. World.dice(7) throws a dice with 7 sides.',
    edits: [{ file: 'Garden', after: '            score = score + 1;', code: '            milkX = World.dice(7) * 16;\n            milkZ = World.dice(5) * 16;' }],
    after: 'One bottle, one point, and you never know where the next one is.' },
  { plain: true, say: 'A game needs a way to win. else means: if that was not true, do this.',
    edits: [{ file: 'Garden', replace: '        World.say("Milk: " + score);', code: '        if (score >= 10) {\n            World.say("Ten bottles! You win!");\n        } else {\n            World.say("Milk: " + score);\n        }' }],
    after: 'Get ten bottles. It is a game! But a very easy one.' },
] },

{ title: 'A dog', main: 'Garden', files: ['Dog'], steps: [
  { main: 'Dog', say: 'The game needs somebody to run from. He needs floppy ears. The left one is at 1, and his head goes from 3 to 13.',
    edits: [{ file: 'Dog', after: '        World.box(11, 12, 13,  1, 1, 1);', code: '\n        World.color(92, 54, 32);\n        World.box(1, 7, 8,  2, 8, 4);\n        World.box(?, 7, 8,  2, 8, 4);' }],
    picks: ['8', '13', '20'], answer: '13', nope: 'The left ear ends where his head starts. The right ear starts where his head ends.',
    after: 'Now he is a dog.' },
  { main: 'Dog', say: 'Give him a tongue. He is always hungry.',
    edits: [{ file: 'Dog', after: '        World.box(13, 7, 8,  2, 8, 4);', code: '\n        World.color(255, 110, 130);\n        World.box(7, 5, 15,  2, 3, 1);' }],
    after: 'He looks friendly. He is not.' },
  { say: 'Let him into the garden. He needs his own numbers, just like the milk did.',
    edits: [{ file: 'Garden', after: '    static int score = 0;', code: '    static int dogX = 16;\n    static int dogZ = 16;' },
            { file: 'Garden', before: '        World.goTo(x, 0, z);', code: '        World.goTo(dogX, 0, dogZ);\n        Dog.build();' }],
    after: 'He sits in the corner and waits.' },
  { plain: true, say: 'His whole brain is one idea: get closer to the cat. If he is left of her, he goes right. He sleeps until she has her first milk. That is only fair.',
    edits: [{ file: 'Garden', after: '        Garden.stayIn();', code: '        if (score > 0) {\n            Garden.chase();\n        }' },
            { file: 'Garden', end: true, code: '    static void chase() {\n        if (dogX < x) {\n            dogX = dogX + 2;\n        }\n        if (dogX > x) {\n            dogX = dogX - 2;\n        }\n    }' }],
    after: 'Drink one bottle, and he wakes up. But he only goes left and right.' },
  { plain: true, say: 'Teach him up and down. It is the same idea, with z.',
    edits: [{ file: 'Garden', after: '    static void chase() {', code: '        if (dogZ < z) {\n            dogZ = dogZ + 2;\n        }\n        if (dogZ > z) {\n            dogZ = dogZ ? 2;\n        }' }],
    picks: ['+', '-'], answer: '-', nope: 'If his z is too big, it has to get smaller.',
    after: 'Now he follows her everywhere. But he cannot catch her yet.' },
  { plain: true, say: 'If he touches her, the game is over. boolean is a box for just two words: true or false.',
    edits: [{ file: 'Garden', after: '    static int dogZ = 16;', code: '    static boolean caught = false;' },
            { file: 'Garden', before: '        World.goTo(dogX, 0, dogZ);', code: '\n        if (Garden.touch(dogX, dogZ)) {\n            caught = true;\n        }\n' },
            { file: 'Garden', replace: '        if (score >= 10) {', code: '        if (caught) {\n            World.say("Caught! Press Run to try again.");\n        } else if (score >= 10) {' }],
    after: 'Drink some milk and let him catch you. Caught! But they both keep running...' },
  { plain: true, say: 'When it is over, nobody should move any more. ! means not, and && means and.',
    edits: [{ file: 'Garden', replace: '        Garden.steer();', code: '        if (!caught && score < 10) {\n            Garden.steer();\n        }' },
            { file: 'Garden', replace: '        if (score > 0) {', code: '        if (score > 0 && score < 10 && !caught) {' }],
    after: 'You can win and you can lose. That is a whole game, and you wrote it!' },
  { free: true, say: 'Your turn. Make the dog faster, or the cat. Play until it is hard but not too hard. But an open garden has nowhere to hide. We need a maze!' },
] },

{ title: 'A maze', main: 'Maze', files: ['Maze'], steps: [
  { say: 'Somebody drew a maze with letters. The two loops visit every letter, but nothing is built yet. Every # should be one of your stones.',
    edits: [{ file: 'Maze', after: '                World.goTo(column * 16, 0, row * 16);', code: "                if (letter == '#') {\n                    Stone.build();\n                }" }],
    after: 'Your one stone, built 92 times.' },
  { say: 'And every m should be a bottle.',
    edits: [{ file: 'Maze', after: '                World.goTo(column * 16, 0, row * 16);', code: "                if (letter == ?) {\n                    Milk.build();\n                }" }],
    picks: ["'#'", "'m'", "'.'"], answer: "'m'", nope: 'Look at the letters at the top. Which one means milk?',
    after: 'Now the letters are a map.' },
  { free: true, say: 'Your turn. Change some letters in the map and press Run. Keep # all around the edge, and every path open, so that she can get to all the milk.' },
] },

{ title: 'In the maze', main: 'Game', files: ['Animal', 'Game'], steps: [
  { say: 'Soon there will be a cat and three dogs. Each needs an x and a z, and that is a lot of names! So there is an Animal now, and every animal has its own. Draw the cat with hers.',
    edits: [{ file: 'Game', after: '        Maze.build();', code: '\n        World.goTo(cat.x, 0, cat.z);\n        Cat.walk(cat.x + cat.z);' }],
    after: 'cat.x means: the x that belongs to the cat.' },
  { plain: true, say: 'An animal can also remember where it is going. goX is 1 for right and -1 for left. Then every animal moves in the same way.',
    edits: [{ file: 'Animal', after: '    int z;', code: '    int goX = 0;\n    int goZ = 0;\n    int speed = 4;' },
            { file: 'Animal', end: true, code: '    void move() {\n        x = x + goX * speed;\n        z = z + goZ * speed;\n    }' },
            { file: 'Game', after: '        Maze.build();', code: '        cat.goX = 1;\n        cat.move();' }],
    after: 'There goes the ghost again! Right out of the maze.' },
  { plain: true, say: 'Look before you walk. Maze.open tells you if there is a path. If the next square is not open, stop.',
    given: [{ file: 'Maze', end: true, code: "    // Which letter is at this spot?\n    static char letterAt(int x, int z) {\n        return rows[(z + 8) / 16].charAt((x + 8) / 16);\n    }\n\n    static boolean open(int x, int z) {\n        return letterAt(x, z) != '#';\n    }" },
            { file: 'Animal', end: true, code: '    // Is it exactly on a square, and not in between?\n    boolean onSquare() {\n        return x % 16 == 0 && z % 16 == 0;\n    }' }],
    edits: [{ file: 'Animal', after: '    void move() {', code: '        if (onSquare()\n            && !Maze.open(x + goX * 16, z + goZ * 16)) {\n            goX = 0;\n            goZ = 0;\n        }' }],
    after: 'She stops at the wall. And so will every dog.' },
  { plain: true, say: 'Now you steer. She remembers which way you want to go, and turns at the next open path.',
    given: [{ file: 'Animal', after: '    int speed = 4;', code: '    int wantX = 0;\n    int wantZ = 0;' },
            { file: 'Animal', end: true, code: '    void want(int right, int down) {\n        wantX = right;\n        wantZ = down;\n    }' },
            { file: 'Animal', after: '    void move() {', code: '        if (onSquare()\n            && Maze.open(x + wantX * 16, z + wantZ * 16)) {\n            goX = wantX;\n            goZ = wantZ;\n        }' }],
    edits: [{ file: 'Game', replace: '        cat.goX = 1;', code: '        cat.steer();' },
            { file: 'Animal', end: true, code: '    void steer() {\n        if (World.left()) {\n            want(-1, 0);\n        }\n        if (World.right()) {\n            want(1, 0);\n        }\n        if (World.up()) {\n            want(0, -1);\n        }\n        if (World.down()) {\n            want(0, 1);\n        }\n    }' },
            { file: 'Game', replace: '        World.say("Where is the cat?");', code: '        World.say("Run, cat, run!");' }],
    after: 'Your cat, in your maze, built from your stones.' },
] },

{ title: 'Drink it all', main: 'Game', files: [], steps: [
  { plain: true, say: 'If there is an m where she stands, she drinks it. And how does the bottle go away? Just erase the letter!',
    given: [{ file: 'Maze', end: true, code: "    // The m becomes a dot, and the bottle is gone.\n    static void erase(int x, int z) {\n        int row = (z + 8) / 16;\n        int column = (x + 8) / 16;\n        rows[row] = rows[row].substring(0, column) + \".\"\n            + rows[row].substring(column + 1);\n    }" }],
    edits: [{ file: 'Game', after: '    static Animal cat = new Animal(7, 9);', code: '    static int score = 0;' },
            { file: 'Game', after: '        cat.move();', code: "        if (Maze.letterAt(cat.x, cat.z) == 'm') {\n            Maze.erase(cat.x, cat.z);\n            score = score + 1;\n        }" },
            { file: 'Game', replace: '        World.say("Run, cat, run!");', code: '        World.say("Milk: " + score);' }],
    after: 'The map is the memory. No m, no milk.' },
  { plain: true, say: 'Maze.count counts a letter in the whole maze. How many bottles are left when you win?',
    given: [{ file: 'Maze', end: true, code: '    // How many of this letter are in the maze?\n    static int count(char wanted) {\n        int found = 0;\n        for (String row : rows) {\n            for (char letter : row.toCharArray()) {\n                if (letter == wanted) {\n                    found = found + 1;\n                }\n            }\n        }\n        return found;\n    }' }],
    edits: [{ file: 'Game', replace: '        World.say("Milk: " + score);', code: "        if (Maze.count('m') == ?) {\n            World.say(\"All the milk! You win!\");\n        } else {\n            World.say(\"Milk: \" + score);\n        }" }],
    picks: ['0', '1', '14'], answer: '0', nope: 'You win when there is no milk left at all.',
    after: 'This works even if you draw a maze with a hundred bottles.' },
] },

{ title: 'The hunter', main: 'Game', files: [], steps: [
  { say: 'A dog is an animal too. So he gets an x, a z and the walking for free. Just make a new one!',
    edits: [{ file: 'Game', after: '    static Animal cat = new Animal(7, 9);', code: '    static Animal dog = new Animal(1, 1);' },
            { file: 'Game', before: '        World.goTo(cat.x, 0, cat.z);', code: '        World.goTo(dog.x, 0, dog.z);\n        Dog.build();' }],
    after: 'One class, two animals. Tap "See it all": he is in the corner.' },
  { plain: true, say: 'Now give him something to think about. chase picks the path that gets him nearer to a spot. He still sleeps until the first milk.',
    given: [{ file: 'Animal', after: '    int wantZ = 0;', code: '    int goalX = 0;\n    int goalZ = 0;' },
            { file: 'Animal', end: true, code: '    // Try all four ways, and take the one that ends\n    // nearest to the goal.\n    void chase(int newGoalX, int newGoalZ) {\n        goalX = newGoalX;\n        goalZ = newGoalZ;\n        if (onSquare()) {\n            int left = far(-1, 0);\n            int right = far(1, 0);\n            int up = far(0, -1);\n            int down = far(0, 1);\n            int best = Math.min(Math.min(left, right),\n                                Math.min(up, down));\n            if (best == left) {\n                want(-1, 0);\n            } else if (best == right) {\n                want(1, 0);\n            } else if (best == up) {\n                want(0, -1);\n            } else {\n                want(0, 1);\n            }\n        }\n    }\n\n    // How far from the goal is the next square that way?\n    int far(int right, int down) {\n        int nextX = x + right * 16;\n        int nextZ = z + down * 16;\n        if (!Maze.open(nextX, nextZ)) {\n            return 9000;      // a wall: never\n        }\n        if (right == -goX && down == -goZ) {\n            return 5000;      // turning back: only if he must\n        }\n        return Math.abs(goalX - nextX)\n            + Math.abs(goalZ - nextZ);\n    }' }],
    edits: [{ file: 'Animal', end: true, code: '    void think() {\n        speed = 2;\n        chase(Game.cat.x, Game.cat.z);\n    }' },
            { file: 'Game', after: '        cat.move();', code: '        if (score > 0) {\n            dog.think();\n            dog.move();\n        }' }],
    after: 'He hunts her through the maze. She is twice as fast, but he never gets tired.' },
  { plain: true, say: 'If he catches her, she loses a life and both go home. How many lives should she have?',
    given: [{ file: 'Animal', after: '    int goalZ = 0;', code: '    int homeX;\n    int homeZ;' },
            { file: 'Animal', after: '        z = row * 16;', code: '        homeX = x;\n        homeZ = z;' },
            { file: 'Animal', end: true, code: '    boolean touches(Animal other) {\n        return Math.abs(x - other.x) < 12\n            && Math.abs(z - other.z) < 12;\n    }\n\n    void goHome() {\n        x = homeX;\n        z = homeZ;\n        goX = 0;\n        goZ = 0;\n        want(0, 0);\n    }' }],
    edits: [{ file: 'Game', after: '    static int score = 0;', code: '    static int lives = ?;' },
            { file: 'Game', before: '        World.goTo(dog.x, 0, dog.z);', code: '        if (dog.touches(cat)) {\n            lives = lives - 1;\n            cat.goHome();\n            dog.goHome();\n        }\n' },
            { file: 'Game', replace: '            World.say("Milk: " + score);', code: '            World.say("Milk: " + score + "  Lives: " + lives);' }],
    picks: ['3', '5', '9'],
    after: 'But what happens after her last life? Minus one?' },
  { plain: true, say: 'When she has no lives left, it is over. Only play while there are lives and milk.',
    edits: [{ file: 'Game', replace: '        cat.steer();\n        cat.move();', code: "        if (lives > 0 && Maze.count('m') > 0) {\n            cat.steer();\n            cat.move();\n        }" },
            { file: 'Game', replace: '        if (score > 0) {', code: "        if (score > 0 && lives > 0 && Maze.count('m') > 0) {" },
            { file: 'Game', replace: "        if (Maze.count('m') == 0) {", code: "        if (lives == 0) {\n            World.say(\"Oh no! Press Run to try again.\");\n        } else if (Maze.count('m') == 0) {" }],
    after: 'That is a real maze game. One dog is easy, though.' },
] },

{ title: 'Three dogs', main: 'Game', files: ['Sneaky', 'Dreamer'], steps: [
  { say: 'One name for many dogs: that is a list. Two new dogs are ready, Sneaky and Dreamer. The loop takes one dog at a time, and the code inside stays just as it was.',
    edits: [{ file: 'Game', replace: '    static Animal dog = new Animal(1, 1);', code: '    static Animal[] dogs = {\n        new Animal(1, 1),\n        new Sneaky(13, 1),\n        new Dreamer(13, 9),\n    };' },
            { file: 'Game', replace: '            dog.think();\n            dog.move();', code: '            for (Animal dog : dogs) {\n                dog.think();\n                dog.move();\n            }' },
            { file: 'Game', replace: '        if (dog.touches(cat)) {\n            lives = lives - 1;\n            cat.goHome();\n            dog.goHome();\n        }\n\n        World.goTo(dog.x, 0, dog.z);\n        Dog.build();', code: '        for (Animal dog : dogs) {\n            if (dog.touches(cat)) {\n                lives = lives - 1;\n                cat.goHome();\n                dog.goHome();\n            }\n            World.goTo(dog.x, 0, dog.z);\n            Dog.build();\n        }' }],
    given: [{ file: 'Dog', end: true, code: '    static void hat() {\n        World.box(3, 15, 7,  10, 1, 7);\n        World.box(5, 16, 8,  6, 3, 5);\n    }' }],
    after: 'Tap "See it all". Three dogs! But who is who?' },
  { say: 'Give them hats. Sneaky has his own hat(), and so has Dreamer. A plain animal needs one too.',
    edits: [{ file: 'Animal', end: true, code: '    void hat() {\n        World.color(230, 50, 60);\n        Dog.hat();\n    }' },
            { file: 'Game', after: '            Dog.build();', code: '            dog.hat();' }],
    after: 'You wrote dog.hat() once, and every dog put on his own.' },
  { plain: true, say: 'Sneaky is not sneaky yet: he only runs after her. Make him run to where she is going. How many squares ahead?',
    edits: [{ file: 'Sneaky', replace: '        chase(Game.cat.x, Game.cat.z);', code: '        int ahead = ?;\n        chase(Game.cat.x + Game.cat.goX * ahead,\n              Game.cat.z + Game.cat.goZ * ahead);' }],
    picks: [['2 squares', '32'], ['4 squares', '64'], ['6 squares', '96']],
    after: 'Now one dog is behind her and one is in front of her. Run!' },
  { free: true, last: true, say: 'You made a real game, and every line of it is yours to change. Draw a bigger maze. Invent a fourth dog. Give her nine lives. Then show it to a friend!' },
] },
];

// ---- Changing code ----------------------------------------------------------

const Steps = (() => {
  const all = [];
  PATH.forEach((chapter, c) => chapter.steps.forEach((step, s) => all.push({ main: chapter.main, ...step, chapter: c, number: s })));

  // Code with nothing left but what matters: no comments, spaces, numbers or words.
  const bare = text => text.replace(/\/\/.*/g, '').replace(/\s+/g, '');
  const mask = text => bare(text.replace(/"[^"\n]*"/g, '""')).replace(/\b\d+\b/g, '#');
  const count = (text, part) => text.split(part).length - 1;
  const value = pick => (Array.isArray(pick) ? pick[1] : pick);
  const label = pick => (Array.isArray(pick) ? pick[0] : pick);
  const fillIn = (code, pick) => (pick === undefined ? code : code.replace('?', () => pick));

  // Where in the text are these lines? A student may have other numbers in them.
  function find(lines, wanted) {
    const want = wanted.split('\n').map(mask).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      let k = 0, j = i;
      while (k < want.length && j < lines.length) {
        const line = mask(lines[j]);
        if (line === want[k]) k++;
        else if (line || k === 0) break;     // empty lines and comments may be in between
        j++;
      }
      if (k === want.length) return [i, j];
    }
    return null;
  }
  // An exact match is better than one with other numbers.
  function exact(lines, wanted) {
    const want = bare(wanted);
    const i = wanted.includes('\n') ? -1 : lines.findIndex(line => bare(line) === want);
    return i < 0 ? find(lines, wanted) : [i, i + 1];
  }

  // The text with the edit in it, or null if its place cannot be found.
  function apply(text, edit, pick) {
    const lines = text.replace(/\s+$/, '').split('\n'), code = fillIn(edit.code, pick).split('\n');
    if (edit.end) {
      const last = lines.findLastIndex(line => line.trim() === '}');
      if (last < 0) return null;
      lines.splice(last, 0, '', ...code);
    } else if (edit.body) {
      const from = lines.findIndex(line => mask(line) === `staticvoid${edit.body}(){`);
      const to = lines.findIndex((line, i) => i > from && /^    \}/.test(line));
      if (from < 0 || to < 0) return null;
      lines.splice(from + 1, to - from - 1, ...code);
    } else {
      const at = exact(lines, edit.after ?? edit.before ?? edit.replace);
      if (!at) return null;
      if (edit.after) lines.splice(at[1], 0, ...code);
      else if (edit.before) lines.splice(at[0], 0, ...code);
      else lines.splice(at[0], at[1] - at[0], ...code);
    }
    return lines.join('\n') + '\n';
  }

  // Did they do it? Their own numbers and words are fine, unless there is an answer.
  function done(step, before, now) {
    if (step.free) return true;
    let fresh = false;
    const need = {};           // file -> line -> how often it should be there now
    for (const edit of step.edits) {
      const was = mask(before[edit.file] ?? '');
      if (mask(now[edit.file] ?? '') !== was) fresh = true;
      const wanted = need[edit.file] ??= {};
      const add = (code, times) => {
        for (const line of code.split('\n')) {
          const shape = mask(line);
          if (!/\w/.test(shape)) continue;
          wanted[shape] ??= count(was, shape);
          wanted[shape] += times;
        }
      };
      if (edit.replace) add(edit.replace, -1);
      if (edit.body) for (const line of fillIn(edit.code, step.picks && value(step.picks[0])).split('\n')) wanted[mask(line)] = 1;
      else if (step.answer === undefined || !edit.code.includes('?')) add(edit.code.replace('?', () => value(step.picks?.[0] ?? '')), 1);
      else {
        const hole = edit.code.split('\n').find(line => line.includes('?'));
        if (!bare(now[edit.file] ?? '').includes(bare(fillIn(hole, step.answer)))) return false;
        add(edit.code.split('\n').filter(line => line !== hole).join('\n'), 1);
      }
    }
    for (const file in need) {
      for (const shape in need[file]) {
        if (/\w/.test(shape) && count(mask(now[file] ?? ''), shape) < need[file][shape]) return false;
      }
    }
    // Only numbers were changed? That counts, if that is what the step is about.
    return fresh || step.edits.some(edit => before[edit.file] !== now[edit.file]);
  }

  // Changes the pick they made before, if there is one.
  function swap(text, step, edit, pick) {
    const hole = edit.code.split('\n').find(line => line.includes('?'));
    for (const other of step.picks.map(value)) {
      const lines = text.split('\n'), i = lines.findLastIndex(line => bare(line) === bare(hole.replace('?', () => other)));
      if (i < 0) continue;
      lines[i] = hole.replace('?', () => pick);
      return lines.join('\n');
    }
    return null;
  }

  return { all, apply, done, swap, value, label, mask, count: (text, line) => count(mask(text), mask(line)) };
})();
if (typeof module !== 'undefined') module.exports = { PATH, Steps };
